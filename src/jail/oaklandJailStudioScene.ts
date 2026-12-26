import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  getJailCameraPresetById,
  JailCameraId,
  JailLightingPreset,
  JailVenueMetrics,
  JailVisibilityOptions,
} from './oaklandJailSpecs';
import { createOaklandJailTextures } from './oaklandJailTextures';
import { createOaklandJailMaterials } from './oaklandJailMaterials';
import { buildOaklandJailVenue, BuiltOaklandJail } from './buildOaklandJailVenue';

export interface OaklandJailStudioHandle {
  updateOptions: (options: JailVisibilityOptions) => JailVenueMetrics;
  setCameraPreset: (cameraId: JailCameraId) => void;
  setWireframe: (enabled: boolean) => void;
  setShowScaleRef: (enabled: boolean) => void;
  getVenueRoot: () => THREE.Group | null;
  dispose: () => void;
}

function detectSoftwareWebGL(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      const ren = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      if (/SwiftShader|llvmpipe|Software|ANGLE.*SwiftShader/i.test(ren)) return true;
    }
    const vendor = String(gl.getParameter(gl.RENDERER) || '');
    if (/SwiftShader|llvmpipe|Software/i.test(vendor)) return true;
  } catch {
    // fallback
  }
  return false;
}

/**
 * Generates an institutional 4100K fluorescent + warm control booth + Pontiac exterior
 * PMREM reflection cubemap so brushed stainless steel, ballistic glass, epoxy flooring,
 * and galvanized HVAC catch realistic institutional specular contrast rather than white studio glare.
 */
function createJailEnvironmentTexture(
  renderer: THREE.WebGLRenderer,
): { envTex: THREE.Texture; dispose: () => void } {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x111722);

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const addPanel = (
    w: number,
    h: number,
    colorHex: number,
    intensity: number,
    pos: [number, number, number],
    lookAtTarget: [number, number, number] = [0, 0, 0],
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const col = new THREE.Color(colorHex).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
    geos.push(geo);
    mats.push(mat);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAtTarget);
    envScene.add(mesh);
  };

  // Cool Pontiac night sky bounce overhead & muted slate concrete floor bounce underneath
  addPanel(26, 26, 0x263854, 1.15, [0, 14, 0], [0, 0, 0]);
  addPanel(26, 26, 0x1b2028, 0.75, [0, -10, 0], [0, 0, 0]);

  // Overhead 4100K linear fluorescent troffer reflection strips (elongated speculars on epoxy & stainless)
  for (const lx of [-6.5, 0, 6.5]) {
    addPanel(2.4, 9.5, 0xdcf5ef, 3.2, [lx, 11.2, 1.5], [lx, 0, 1.5]);
  }
  addPanel(10, 2.2, 0xd6efe8, 2.6, [0, 10.5, 7.5], [0, 0, 0]);

  // Warm tungsten control-booth reflection card behind ballistic glass (-Z)
  addPanel(9, 4.2, 0xffdfb6, 2.4, [0, 3.2, -13], [0, 1.5, 0]);
  // Exterior East sally-port sodium security glow (+X) & muted CMU side wall bounces
  addPanel(7, 4.0, 0xffb866, 1.8, [13.5, 4.2, 2.5], [0, 1.5, 0]);
  addPanel(14, 7, 0x5c646c, 0.85, [-13.5, 2.0, 0], [0, 2.0, 0]);
  addPanel(14, 7, 0x4b5563, 0.8, [0, 2.0, 13.5], [0, 2.0, 0]);

  const rt = pmrem.fromScene(envScene, 0.04);
  for (const g of geos) g.dispose();
  for (const m of mats) m.dispose();
  pmrem.dispose();

  return {
    envTex: rt.texture,
    dispose: () => rt.dispose(),
  };
}

/**
 * Atmospheric sky gradient dome for Pontiac, MI exterior vistas (night/24h/daylight/work presets).
 */
function createJailSkyDome(): {
  mesh: THREE.Mesh;
  setPalette: (zenith: number, mid: number, horizon: number, ground: number) => void;
  dispose: () => void;
} {
  const geo = new THREE.SphereGeometry(120, 28, 18);
  const mat = new THREE.ShaderMaterial({
    name: 'OCJail_SkyDome_Atmosphere',
    uniforms: {
      uZenith: { value: new THREE.Color(0x0a101b) },
      uMid: { value: new THREE.Color(0x131d2d) },
      uHorizon: { value: new THREE.Color(0x212936) },
      uGround: { value: new THREE.Color(0x0d1118) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      varying vec3 vWorldDir;
      void main() {
        float h = vWorldDir.y;
        vec3 col;
        if (h < 0.0) {
          col = mix(uHorizon, uGround, smoothstep(0.0, -0.25, h));
        } else {
          vec3 low = mix(uHorizon, uMid, smoothstep(0.0, 0.24, h));
          col = mix(low, uZenith, smoothstep(0.18, 0.78, h));
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Atmosphere_PontiacSkyDome';
  mesh.frustumCulled = false;

  return {
    mesh,
    setPalette: (zenith: number, mid: number, horizon: number, ground: number) => {
      mat.uniforms.uZenith.value.setHex(zenith);
      mat.uniforms.uMid.value.setHex(mid);
      mat.uniforms.uHorizon.value.setHex(horizon);
      mat.uniforms.uGround.value.setHex(ground);
    },
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

function buildScaleFigures(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'ScaleRef_175cm_JailFigures';
  const mat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.45,
    metalness: 0.12,
    emissive: 0x075985,
    emissiveIntensity: 0.35,
  });

  const makePerson = (x: number, y: number, z: number, label: string) => {
    const p = new THREE.Group();
    p.name = label;
    p.position.set(x, y, z);
    for (const lx of [-0.1, 0.1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.85, 8), mat);
      leg.position.set(lx, 0.425, 0);
      p.add(leg);
    }
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.63, 10), mat);
    torso.position.set(0, 1.165, 0);
    p.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), mat);
    head.position.set(0, 1.635, 0);
    p.add(head);
    return p;
  };

  // Standing at Yellow Line in front of Check-In Window 2 + in Clothing Room + outside East Side Entrance
  group.add(makePerson(-0.2, 0.0, -2.1, 'ScaleFigure_CheckInLine'));
  group.add(makePerson(-9.9, 0.0, 3.2, 'ScaleFigure_ClothingRoom'));
  group.add(makePerson(15.8, 0.0, 0.4, 'ScaleFigure_EastSideEntry'));
  group.visible = false;
  return group;
}

export function createOaklandJailStudioScene(
  container: HTMLDivElement,
  initialOptions: JailVisibilityOptions,
  initialCamera: JailCameraId,
  onContextLost: () => void,
): OaklandJailStudioHandle {
  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 240);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
  const isSoftwareGl = detectSoftwareWebGL(renderer);

  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.dataset.testid = 'jail-webgl-canvas';
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const handleContextLost = (ev: Event) => {
    ev.preventDefault();
    onContextLost();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f141c);
  scene.fog = new THREE.FogExp2(0x161d28, 0.0085);

  const skyDome = createJailSkyDome();
  scene.add(skyDome.mesh);

  const customEnv = createJailEnvironmentTexture(renderer);
  scene.environment = customEnv.envTex;
  scene.environmentIntensity = 0.52;

  const startPreset = getJailCameraPresetById(initialCamera);
  const camera = new THREE.PerspectiveCamera(startPreset.fov, width / height, 0.12, 180);
  camera.position.set(...startPreset.position);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...startPreset.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.07;
  controls.minDistance = 1.2;
  controls.maxDistance = 68.0;
  controls.maxPolarAngle = Math.PI * 0.54;
  controls.update();

  // --- AAA Institutional Lighting Rig (Balanced Contrast + Optional GPU Fluorescent Area Panels) ---
  const hemiLight = new THREE.HemisphereLight(0xcbe2de, 0x1d232b, 0.54);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xdce8f8, 1.25);
  keyLight.position.set(18, 26, 24);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 4;
  keyLight.shadow.camera.far = 90;
  keyLight.shadow.camera.left = -22;
  keyLight.shadow.camera.right = 22;
  keyLight.shadow.camera.top = 22;
  keyLight.shadow.camera.bottom = -22;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  // Calibrated zone fluorescent point lights across all 7 1st-floor spaces (warm booth task glow vs cool 4100K booking hall!)
  const bookingHallLight = new THREE.PointLight(0xdcf5ef, 28, 19.0, 1.55);
  bookingHallLight.position.set(0.8, 3.25, 0.4);
  scene.add(bookingHallLight);

  // Two balanced holding-cell bay lights illuminating all 3 big South tanks (center benches + dual rear toilet areas!)
  const holdingCellsLight = new THREE.PointLight(0xd2eee7, 26, 17.5, 1.55);
  holdingCellsLight.position.set(0.8, 3.25, 7.6);
  scene.add(holdingCellsLight);

  // Subtle warm tungsten/task accent inside the Booking Control Booth behind the ballistic glass windows
  const controlBoothLight = new THREE.PointLight(0xffe8c6, 24, 15.0, 1.55);
  controlBoothLight.position.set(-0.2, 3.15, -5.8);
  scene.add(controlBoothLight);

  const clothingRoomLight = new THREE.PointLight(0xe4f5ee, 24, 15.0, 1.55);
  clothingRoomLight.position.set(-10.2, 3.25, 2.2);
  scene.add(clothingRoomLight);

  const bathroomLight = new THREE.PointLight(0xe2f6f0, 23, 13.0, 1.55);
  bathroomLight.position.set(-10.2, 3.25, -7.4);
  scene.add(bathroomLight);

  const mugshotLight = new THREE.PointLight(0xf8fafc, 18, 11.5, 1.6);
  mugshotLight.position.set(-5.55, 3.05, 6.85);
  scene.add(mugshotLight);

  // Exterior amber sodium glow outside East Side Sally Port entrance
  const sallyAmberLight = new THREE.PointLight(0xffb866, 24, 18, 1.55);
  sallyAmberLight.position.set(15.8, 3.5, 3.0);
  scene.add(sallyAmberLight);

  // Elongated fluorescent ceiling specular highlights across stainless fixtures, ballistic glass & waxed epoxy (GPU only)
  const gpuAreaLights: THREE.RectAreaLight[] = [];
  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const areaSpecs: Array<[number, number, number, number, number]> = [
      [-0.2, 3.45, -1.4, 2.6, 0.7],
      [0.8, 3.45, 7.2, 2.8, 0.7],
      [-10.2, 3.45, -7.4, 2.2, 0.65],
      [-10.2, 3.45, 2.2, 2.2, 0.65],
    ];
    for (const [ax, ay, az, aw, ah] of areaSpecs) {
      const rl = new THREE.RectAreaLight(0xe4f8f4, 2.8, aw, ah);
      rl.position.set(ax, ay, az);
      rl.lookAt(ax, 0, az);
      scene.add(rl);
      gpuAreaLights.push(rl);
    }
  }

  const maxAniso = isSoftwareGl ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const tex = createOaklandJailTextures(maxAniso);
  const mats = createOaklandJailMaterials(tex, isSoftwareGl);

  const builtVenue: BuiltOaklandJail = buildOaklandJailVenue(mats, initialOptions);
  scene.add(builtVenue.root);

  const scaleFigures = buildScaleFigures();
  scene.add(scaleFigures);

  let currentOptions: JailVisibilityOptions = { ...initialOptions };
  let activeCameraId: JailCameraId = initialCamera;

  const applyLightingPreset = (preset: JailLightingPreset, mult: number) => {
    const f = Math.max(0.4, Math.min(1.8, mult));

    if (preset === 'fluorescent_24h') {
      scene.background = new THREE.Color(0x0e141e);
      scene.fog = new THREE.FogExp2(0x161e2b, 0.0095);
      skyDome.setPalette(0x090f19, 0x131d2d, 0x222a38, 0x0d121a);
      scene.environmentIntensity = 0.48;
      renderer.toneMappingExposure = 1.0;

      hemiLight.color.setHex(0xc8deda);
      hemiLight.groundColor.setHex(0x141920);
      hemiLight.intensity = 0.28;

      keyLight.color.setHex(0xcfdff2);
      keyLight.intensity = 0.72;

      bookingHallLight.color.setHex(0xdcf5ef);
      bookingHallLight.intensity = 22 * f;
      holdingCellsLight.color.setHex(0xd2eee7);
      holdingCellsLight.intensity = 20 * f;
      controlBoothLight.color.setHex(0xffdfb6);
      controlBoothLight.intensity = 22 * f;
      clothingRoomLight.intensity = 20 * f;
      bathroomLight.intensity = 19 * f;
      mugshotLight.intensity = 18 * f;
      sallyAmberLight.position.set(15.4, 3.35, 3.0);
      sallyAmberLight.intensity = 26 * f;
      for (const rl of gpuAreaLights) rl.intensity = 3.4 * f;
    } else if (preset === 'night_lockdown') {
      scene.background = new THREE.Color(0x090d14);
      scene.fog = new THREE.FogExp2(0x0f1520, 0.0092);
      skyDome.setPalette(0x060910, 0x0d1421, 0x181f2b, 0x090c12);
      scene.environmentIntensity = 0.36;
      renderer.toneMappingExposure = 1.0;

      hemiLight.color.setHex(0x64748b);
      hemiLight.groundColor.setHex(0x141920);
      hemiLight.intensity = 0.38;

      keyLight.color.setHex(0x94a3b8);
      keyLight.intensity = 0.75;

      bookingHallLight.color.setHex(0xcbe8f0);
      bookingHallLight.intensity = 15 * f;
      holdingCellsLight.color.setHex(0xc0dfe8);
      holdingCellsLight.intensity = 12 * f;
      controlBoothLight.color.setHex(0xffdda8);
      controlBoothLight.intensity = 25 * f;
      clothingRoomLight.intensity = 13 * f;
      bathroomLight.intensity = 15 * f;
      mugshotLight.intensity = 10 * f;
      sallyAmberLight.intensity = 34 * f;
    } else if (preset === 'work_lights') {
      scene.background = new THREE.Color(0x1b212a);
      scene.fog = new THREE.FogExp2(0x1f2630, 0.004);
      skyDome.setPalette(0x131820, 0x1e2532, 0x2c3442, 0x161a22);
      scene.environmentIntensity = 0.88;
      renderer.toneMappingExposure = 1.1;

      hemiLight.color.setHex(0xf8fafc);
      hemiLight.groundColor.setHex(0x475569);
      hemiLight.intensity = 1.15;

      keyLight.color.setHex(0xffffff);
      keyLight.intensity = 1.55;

      bookingHallLight.intensity = 34 * f;
      holdingCellsLight.intensity = 32 * f;
      controlBoothLight.intensity = 30 * f;
      clothingRoomLight.intensity = 32 * f;
      bathroomLight.intensity = 30 * f;
      mugshotLight.intensity = 26 * f;
      sallyAmberLight.intensity = 20 * f;
    } else if (preset === 'daylight_pontiac') {
      scene.background = new THREE.Color(0x95b2cc);
      scene.fog = new THREE.FogExp2(0xc4d5e3, 0.0038);
      skyDome.setPalette(0x4274ae, 0x82add4, 0xd4e1ec, 0x5c5348);
      scene.environmentIntensity = 0.96;
      renderer.toneMappingExposure = 1.04;

      hemiLight.color.setHex(0xe0f2fe);
      hemiLight.groundColor.setHex(0x5c5348);
      hemiLight.intensity = 1.12;

      keyLight.color.setHex(0xfff5e4);
      keyLight.intensity = 2.25;

      bookingHallLight.intensity = 24 * f;
      holdingCellsLight.intensity = 22 * f;
      controlBoothLight.intensity = 22 * f;
      clothingRoomLight.intensity = 24 * f;
      bathroomLight.intensity = 22 * f;
      mugshotLight.intensity = 18 * f;
      sallyAmberLight.intensity = 10 * f;
    } else {
      // bake_clay: Unity Lightmap GI Bounce & Troffer Check
      scene.background = new THREE.Color(0x161920);
      scene.fog = new THREE.FogExp2(0x181c24, 0.004);
      skyDome.setPalette(0x11141b, 0x191e27, 0x242a35, 0x12151c);
      scene.environmentIntensity = 0.4;
      renderer.toneMappingExposure = 1.02;

      hemiLight.color.setHex(0xe2e8f0);
      hemiLight.groundColor.setHex(0x334155);
      hemiLight.intensity = 0.82;

      keyLight.color.setHex(0xffffff);
      keyLight.intensity = 1.25;

      bookingHallLight.intensity = 30 * f;
      holdingCellsLight.intensity = 26 * f;
      controlBoothLight.intensity = 24 * f;
      clothingRoomLight.intensity = 26 * f;
      bathroomLight.intensity = 24 * f;
      mugshotLight.intensity = 20 * f;
      sallyAmberLight.intensity = 18 * f;
    }
  };

  let disposed = false;
  let renderPending = false;
  let rafId = 0;

  let camTransitioning = false;
  const targetCamPos = new THREE.Vector3(...startPreset.position);
  const targetLookAt = new THREE.Vector3(...startPreset.target);
  let targetFov = startPreset.fov;

  const pressedKeys = new Set<string>();
  const moveForward = new THREE.Vector3();
  const moveRight = new THREE.Vector3();
  const moveDelta = new THREE.Vector3();

  const softwareFencePixel = new Uint8Array(4);
  const afterDraw = () => {
    if (!isSoftwareGl) return;
    const gl = renderer.getContext();
    try {
      gl.finish();
    } catch {
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, softwareFencePixel);
    }
  };

  const syncCanvasMetadata = () => {
    const el = renderer.domElement;
    el.dataset.renderedSection = currentOptions.sectionMode;
    el.dataset.renderedCamera = activeCameraId;
    el.dataset.renderedPreset = currentOptions.lightingPreset;
    el.dataset.renderedCutaway =
      `${currentOptions.roofCutaway ? 'roof' : ''}${currentOptions.frontWallCutaway ? '+front' : ''}` || 'none';
  };

  let lastFrameTime = performance.now();

  const performFrame = (now: number) => {
    renderPending = false;
    if (disposed) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    let needsAnother = false;

    if (camTransitioning) {
      if (isSoftwareGl) {
        camera.position.copy(targetCamPos);
        controls.target.copy(targetLookAt);
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
        camTransitioning = false;
      } else {
        const alpha = 1 - Math.exp(-8 * dt);
        camera.position.lerp(targetCamPos, alpha);
        controls.target.lerp(targetLookAt, alpha);
        camera.fov += (targetFov - camera.fov) * alpha;
        camera.updateProjectionMatrix();
        if (
          camera.position.distanceTo(targetCamPos) < 0.03 &&
          controls.target.distanceTo(targetLookAt) < 0.03 &&
          Math.abs(camera.fov - targetFov) < 0.08
        ) {
          camera.position.copy(targetCamPos);
          controls.target.copy(targetLookAt);
          camera.fov = targetFov;
          camera.updateProjectionMatrix();
          camTransitioning = false;
        } else {
          needsAnother = true;
        }
      }
    }

    if (pressedKeys.size > 0) {
      camTransitioning = false;
      const speed = (pressedKeys.has('shift') ? 8.5 : 4.2) * dt;
      camera.getWorldDirection(moveForward);
      moveForward.y = 0;
      if (moveForward.lengthSq() > 0.0001) moveForward.normalize();
      moveRight.crossVectors(moveForward, camera.up).normalize();
      moveDelta.set(0, 0, 0);

      if (pressedKeys.has('w')) moveDelta.addScaledVector(moveForward, speed);
      if (pressedKeys.has('s')) moveDelta.addScaledVector(moveForward, -speed);
      if (pressedKeys.has('d')) moveDelta.addScaledVector(moveRight, speed);
      if (pressedKeys.has('a')) moveDelta.addScaledVector(moveRight, -speed);
      if (pressedKeys.has('e')) moveDelta.y += speed * 0.7;
      if (pressedKeys.has('q')) moveDelta.y -= speed * 0.7;

      camera.position.add(moveDelta);
      controls.target.add(moveDelta);
      needsAnother = true;
    }

    if (controls.enableDamping) {
      if (controls.update()) needsAnother = true;
    } else {
      controls.update();
    }

    renderer.render(scene, camera);
    afterDraw();
    syncCanvasMetadata();

    if (needsAnother) requestRender();
  };

  const requestRender = () => {
    if (disposed || renderPending) return;
    renderPending = true;
    rafId = window.requestAnimationFrame(performFrame);
  };

  controls.addEventListener('start', () => {
    camTransitioning = false;
  });
  controls.addEventListener('change', () => {
    requestRender();
  });

  const WALK_KEYS = new Set(['w', 'a', 's', 'd', 'q', 'e', 'shift']);
  const onKeyDown = (e: KeyboardEvent) => {
    if (
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement ||
      e.target instanceof HTMLSelectElement
    ) {
      return;
    }
    const k = e.key.toLowerCase();
    if (WALK_KEYS.has(k)) {
      pressedKeys.add(k);
      requestRender();
    }
  };
  const onKeyUp = (e: KeyboardEvent) => {
    pressedKeys.delete(e.key.toLowerCase());
  };
  const onBlur = () => pressedKeys.clear();
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  const resizeObserver = new ResizeObserver(() => {
    if (disposed) return;
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    requestRender();
  });
  resizeObserver.observe(container);

  builtVenue.applyVisibilityAndLook(initialOptions, mats);
  applyLightingPreset(initialOptions.lightingPreset, initialOptions.fluorescentIntensity);
  requestRender();

  return {
    updateOptions: (next) => {
      currentOptions = { ...next };
      builtVenue.applyVisibilityAndLook(next, mats);
      applyLightingPreset(next.lightingPreset, next.fluorescentIntensity);
      const metrics = builtVenue.computeMetrics(next);
      requestRender();
      return metrics;
    },
    setCameraPreset: (cameraId) => {
      const preset = getJailCameraPresetById(cameraId);
      activeCameraId = preset.id;
      targetCamPos.set(...preset.position);
      targetLookAt.set(...preset.target);
      targetFov = preset.fov;
      camTransitioning = true;
      requestRender();
    },
    setWireframe: (enabled) => {
      mats.setWireframe(enabled);
      requestRender();
    },
    setShowScaleRef: (enabled) => {
      scaleFigures.visible = enabled;
      requestRender();
    },
    getVenueRoot: () => builtVenue.root,
    dispose: () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      scene.remove(builtVenue.root);
      builtVenue.dispose();
      scaleFigures.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          (c as THREE.Mesh).geometry.dispose();
          const m = (c as THREE.Mesh).material;
          if (Array.isArray(m)) m.forEach((x) => x.dispose());
          else m.dispose();
        }
      });
      mats.dispose();
      tex.dispose();
      skyDome.dispose();
      customEnv.dispose();
      renderer.dispose();
    },
  };
}
