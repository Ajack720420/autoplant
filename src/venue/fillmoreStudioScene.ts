import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  getCameraPresetById,
  VenueCameraId,
  VenueLightingPreset,
  VenueMetrics,
  VenueSeatingMode,
  VenueVisibilityOptions,
} from './fillmoreSpecs';
import { createFillmoreTextures } from './fillmoreTextures';
import { createFillmoreMaterials } from './fillmoreMaterials';
import { buildFillmoreVenue, BuiltFillmoreVenue } from './buildFillmoreVenue';

export interface FillmoreStudioHandle {
  updateOptions: (options: VenueVisibilityOptions) => VenueMetrics;
  setCameraPreset: (cameraId: VenueCameraId) => void;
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
      if (/SwiftShader|llvmpipe|Software|ANGLE.*SwiftShader/i.test(ren)) {
        return true;
      }
    }
    const vendor = String(gl.getParameter(gl.RENDERER) || '');
    if (/SwiftShader|llvmpipe|Software/i.test(vendor)) {
      return true;
    }
  } catch {
    // Fallback safely
  }
  return false;
}

/**
 * Generates a custom warm-architectural & Detroit twilight PMREM environment map.
 * Unlike the stark-white RoomEnvironment studio box (which bleaches dark theaters & gold leaf),
 * this encloses dark indigo sky, warm tungsten chandelier/marquee reflection strips,
 * and grounded charcoal floor bounce so gold, marble, crystal, and damp asphalt glint authentically.
 */
function createFillmoreEnvironmentTexture(
  renderer: THREE.WebGLRenderer,
): { envTex: THREE.Texture; dispose: () => void } {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b101c);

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

  // Cool twilight sky dome bounce overhead
  addPanel(28, 28, 0x263b5e, 1.35, [0, 14, 0], [0, 0, 0]);
  // Dark warm street/carpet floor bounce underneath
  addPanel(28, 28, 0x1a120e, 0.8, [0, -10, 0], [0, 0, 0]);

  // Warm chandelier & marquee specular light cards (gives rich golden glint on brass, gold leaf & marble)
  addPanel(9, 3.2, 0xffc773, 4.2, [0, 8.5, 11], [0, 0, 0]);
  addPanel(7, 2.8, 0xffb352, 3.4, [-10, 6.5, 6], [0, 0, 0]);
  addPanel(7, 2.8, 0xffbe62, 3.4, [10, 6.5, 6], [0, 0, 0]);
  addPanel(10, 2.2, 0xffd28c, 3.0, [0, 10.5, -9], [0, 0, 0]);

  // Forward (+Z) lobby architectural reflection panorama so vertical Pier Mirrors reflect warm chandelier glow, gilded balcony soffits & terrazzo bounce across all view angles
  addPanel(16, 5.5, 0xffe5b8, 3.2, [0, 6.2, 13.5], [0, 2.0, 0]);
  addPanel(14, 4.5, 0xf2c278, 2.4, [0, 2.8, 14.2], [0, 2.2, 0]);
  addPanel(7, 5.5, 0xe8b26a, 2.2, [-9.5, 3.6, 12.5], [0, 2.0, 0]);
  addPanel(7, 5.5, 0xe8b26a, 2.2, [9.5, 3.6, 12.5], [0, 2.0, 0]);
  addPanel(16, 4.5, 0x8f4e3d, 1.5, [0, -1.2, 13.5], [0, 1.8, 0]);

  // Crisp cool moonlight & downtown skyline reflection strips for glass & wet asphalt contrast
  addPanel(12, 4, 0x6f96cc, 2.2, [12, 9, -8], [0, 0, 0]);
  addPanel(12, 4, 0x5677a8, 1.8, [-12, 8, -9], [0, 0, 0]);
  // Deep crimson interior drapery bounce panels
  addPanel(14, 8, 0x450d12, 1.1, [-13, 1, 0], [0, 0, 0]);
  addPanel(14, 8, 0x450d12, 1.1, [13, 1, 0], [0, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.045);
  for (const g of geos) g.dispose();
  for (const m of mats) m.dispose();
  pmrem.dispose();

  return {
    envTex: rt.texture,
    dispose: () => rt.dispose(),
  };
}

/**
 * Procedural atmospheric sky dome with vertical zenith -> mid-sky -> urban horizon glow gradient
 * so exterior views sit grounded in a realistic Detroit twilight/daylight sky instead of an empty void.
 */
function createAtmosphericSkyDome(): {
  mesh: THREE.Mesh;
  setPalette: (zenith: number, mid: number, horizon: number, ground: number) => void;
  dispose: () => void;
} {
  const geo = new THREE.SphereGeometry(135, 32, 20);
  const mat = new THREE.ShaderMaterial({
    name: 'Fillmore_SkyDome_Atmosphere',
    uniforms: {
      uZenith: { value: new THREE.Color(0x050811) },
      uMid: { value: new THREE.Color(0x0e182b) },
      uHorizon: { value: new THREE.Color(0x28212b) },
      uGround: { value: new THREE.Color(0x0c0e14) },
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
  mesh.name = 'Atmosphere_DetroitSkyDome';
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

/**
 * Builds three clean 1.75m architectural human scale figures (Entrance + Auditorium floor + Stage)
 * so Unity level designers can verify doorway, bar, balcony, and stage deck heights at a glance.
 */
function buildArchitecturalScaleFigures(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'ScaleRef_175cm_Figures';

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.45,
    metalness: 0.15,
    emissive: 0x78350f,
    emissiveIntensity: 0.35,
  });

  const makePerson = (x: number, y: number, z: number, label: string) => {
    const p = new THREE.Group();
    p.name = label;
    p.position.set(x, y, z);

    for (const lx of [-0.1, 0.1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.85, 8), bodyMat);
      leg.position.set(lx, 0.425, 0);
      p.add(leg);
    }
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.63, 10), bodyMat);
    torso.position.set(0, 1.165, 0);
    p.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), bodyMat);
    head.position.set(0, 1.635, 0);
    p.add(head);

    return p;
  };

  group.add(makePerson(3.4, 0.0, 21.4, 'ScaleFigure_Entrance'));
  group.add(makePerson(0.0, 0.08, 1.2, 'ScaleFigure_AuditoriumFloor'));
  group.add(makePerson(0.0, 1.32, -10.8, 'ScaleFigure_StageDeck'));
  group.visible = false;

  return group;
}

export function createFillmoreStudioScene(
  container: HTMLDivElement,
  initialOptions: VenueVisibilityOptions,
  initialCamera: VenueCameraId,
  onContextLost: () => void,
): FillmoreStudioHandle {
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
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.dataset.testid = 'fillmore-webgl-canvas';
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const handleContextLost = (ev: Event) => {
    ev.preventDefault();
    onContextLost();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b101b);
  scene.fog = new THREE.FogExp2(0x0e131f, 0.0086);

  const skyDome = createAtmosphericSkyDome();
  scene.add(skyDome.mesh);

  // Custom architectural PMREM reflection map (warm tungsten + Detroit twilight contrast)
  const customEnv = createFillmoreEnvironmentTexture(renderer);
  scene.environment = customEnv.envTex;
  scene.environmentIntensity = 0.72;

  const startPreset = getCameraPresetById(initialCamera);
  const camera = new THREE.PerspectiveCamera(startPreset.fov, width / height, 0.15, 240);
  camera.position.set(...startPreset.position);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...startPreset.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.07;
  controls.minDistance = 2.0;
  controls.maxDistance = 88.0;
  controls.maxPolarAngle = Math.PI * 0.52;
  controls.update();

  // --- GPU Post-Processing (Selective High-Threshold Warm Optical Bloom + ACES Output) ---
  let composer: EffectComposer | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  if (!isSoftwareGl) {
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    composer.setSize(width, height);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.26, // restrained halation around marquee bulbs, blade neon & chandeliers
      0.52,
      1.04, // high threshold so walls/stone never bloom
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  }

  // =========================================================================
  // PHOTOREALISTIC ARCHITECTURAL LIGHTING RIG
  // High contrast between cool twilight exterior & intimate warm-amber interior pools
  // =========================================================================
  const hemiLight = new THREE.HemisphereLight(0x5d7ca8, 0x1c120d, 0.34);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xaac7f0, 0.96);
  keyLight.position.set(24, 34, 34);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 6;
  keyLight.shadow.camera.far = 105;
  keyLight.shadow.camera.left = -25;
  keyLight.shadow.camera.right = 25;
  keyLight.shadow.camera.top = 25;
  keyLight.shadow.camera.bottom = -25;
  keyLight.shadow.bias = -0.00035;
  keyLight.shadow.normalBias = 0.025;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xd99b5e, 0.22);
  fillLight.position.set(-24, 14, 24);
  scene.add(fillLight);

  // Exterior Marquee Under-Canopy Pool + Warm Facade Grazing Uplights
  const marqueeGlowLight = new THREE.PointLight(0xffbd63, 46, 20, 1.7);
  marqueeGlowLight.position.set(0, 3.75, 21.1);
  scene.add(marqueeGlowLight);

  const facadeUplightLeft = new THREE.PointLight(0xffab4c, 34, 17, 1.8);
  facadeUplightLeft.position.set(-5.8, 6.4, 20.6);
  scene.add(facadeUplightLeft);

  const facadeUplightRight = new THREE.PointLight(0xffab4c, 30, 17, 1.8);
  facadeUplightRight.position.set(5.8, 6.4, 20.6);
  scene.add(facadeUplightRight);

  // Historic Detroit Twin-Globe Boulevard Streetlamp Pools (illuminates sidewalk, curb, planters & damp Woodward Ave)
  const streetLampLeft = new THREE.PointLight(0xffbe62, 26, 16, 1.75);
  streetLampLeft.position.set(-10.4, 4.45, 26.2);
  scene.add(streetLampLeft);

  const streetLampRight = new THREE.PointLight(0xffbe62, 26, 16, 1.75);
  streetLampRight.position.set(10.4, 4.45, 26.2);
  scene.add(streetLampRight);

  // Grand Lobby Chandelier Pool + Intimate Amber Bar Glow
  const lobbyChandelierLight = new THREE.PointLight(0xffc36e, 46, 18, 1.72);
  lobbyChandelierLight.position.set(0, 6.4, 12.6);
  scene.add(lobbyChandelierLight);

  const lobbyBarGlowLight = new THREE.PointLight(0xff9e38, 18, 9.5, 1.85);
  lobbyBarGlowLight.position.set(0, 2.55, 10.3);
  scene.add(lobbyBarGlowLight);

  // Auditorium Grand Chandelier Pool + Downward Shadow-Casting SpotLight (GPU)
  const auditoriumGrandLight = new THREE.PointLight(0xffc572, 68, 28, 1.68);
  auditoriumGrandLight.position.set(0, 11.4, -1.4);
  scene.add(auditoriumGrandLight);

  const auditoriumShadowSpot = new THREE.SpotLight(0xffcf82, 52, 28, Math.PI * 0.44, 0.82, 1.55);
  auditoriumShadowSpot.position.set(0, 13.8, -1.2);
  auditoriumShadowSpot.target.position.set(0, 0.5, -2.5);
  auditoriumShadowSpot.castShadow = !isSoftwareGl;
  auditoriumShadowSpot.shadow.mapSize.set(1024, 1024);
  auditoriumShadowSpot.shadow.camera.near = 1.5;
  auditoriumShadowSpot.shadow.camera.far = 26;
  auditoriumShadowSpot.shadow.bias = -0.0004;
  auditoriumShadowSpot.shadow.normalBias = 0.025;
  scene.add(auditoriumShadowSpot);
  scene.add(auditoriumShadowSpot.target);

  const underBalconyLight = new THREE.PointLight(0xffb860, 22, 14, 1.78);
  underBalconyLight.position.set(0, 3.65, 5.1);
  scene.add(underBalconyLight);

  const balconyUpperLight = new THREE.PointLight(0xffc476, 26, 17, 1.72);
  balconyUpperLight.position.set(0, 12.6, 5.0);
  scene.add(balconyUpperLight);

  const domeCoveLight = new THREE.PointLight(0xffbd66, 30, 15, 1.65);
  domeCoveLight.position.set(0, 14.3, -1.6);
  scene.add(domeCoveLight);

  // Concert Stage Theatrical Spotlights (Aimed Pools of Dramatic Concert Light)
  const stageWashLight = new THREE.PointLight(0xd97706, 36, 20, 1.75);
  stageWashLight.position.set(0, 7.8, -11.6);
  scene.add(stageWashLight);

  const stageSpotLeft = new THREE.SpotLight(0xd97706, 85, 22, 0.58, 0.72, 1.55);
  stageSpotLeft.position.set(-4.2, 9.6, -10.8);
  stageSpotLeft.target.position.set(-1.6, 1.35, -13.0);
  scene.add(stageSpotLeft);
  scene.add(stageSpotLeft.target);

  const stageSpotRight = new THREE.SpotLight(0xffe1b0, 80, 22, 0.58, 0.72, 1.55);
  stageSpotRight.position.set(4.2, 9.6, -10.8);
  stageSpotRight.target.position.set(1.6, 1.35, -13.0);
  scene.add(stageSpotRight);
  scene.add(stageSpotRight.target);

  // --- Build Procedural Textures, Materials, and The Fillmore Detroit Venue ---
  const maxAniso = isSoftwareGl ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const tex = createFillmoreTextures(maxAniso);
  const mats = createFillmoreMaterials(tex, isSoftwareGl);

  let builtVenue: BuiltFillmoreVenue = buildFillmoreVenue(mats, initialOptions);
  scene.add(builtVenue.root);

  const scaleFigures = buildArchitecturalScaleFigures();
  scene.add(scaleFigures);

  let currentOptions: VenueVisibilityOptions = { ...initialOptions };
  let builtSeatingMode: VenueSeatingMode = initialOptions.seatingMode;
  let activeCameraId: VenueCameraId = initialCamera;
  let wireframeActive = false;

  const applyLightingPreset = (preset: VenueLightingPreset, warmth: number, stageHex: string) => {
    const w = Math.max(0.4, Math.min(1.8, warmth));
    stageWashLight.color.set(stageHex);
    stageSpotLeft.color.set(stageHex);

    if (preset === 'concert_night') {
      scene.background = new THREE.Color(0x0f1522);
      scene.fog = new THREE.FogExp2(0x111622, 0.0082);
      skyDome.setPalette(0x0a1222, 0x182642, 0x3b2f3c, 0x0e121b);
      scene.environmentIntensity = 0.64;
      renderer.toneMappingExposure = 0.99;
      if (bloomPass) bloomPass.strength = 0.24;

      hemiLight.color.setHex(0x5c7aa8);
      hemiLight.groundColor.setHex(0x1c120c);
      hemiLight.intensity = 0.32;

      keyLight.color.setHex(0xa4c2ee);
      keyLight.intensity = 0.88;
      keyLight.position.set(24, 34, 34);

      fillLight.color.setHex(0xd49658);
      fillLight.intensity = 0.2;

      marqueeGlowLight.intensity = 42 * w;
      facadeUplightLeft.intensity = 30 * w;
      facadeUplightRight.intensity = 30 * w;
      streetLampLeft.intensity = 28 * w;
      streetLampRight.intensity = 28 * w;
      lobbyChandelierLight.intensity = 38 * w;
      lobbyBarGlowLight.intensity = 18 * w;
      auditoriumGrandLight.intensity = 64 * w;
      auditoriumShadowSpot.intensity = 52 * w;
      underBalconyLight.intensity = 21 * w;
      balconyUpperLight.intensity = 19 * w;
      domeCoveLight.intensity = 28 * w;
      stageWashLight.intensity = 36 * w;
      stageSpotLeft.intensity = 88 * w;
      stageSpotRight.color.setHex(0xffe1b0);
      stageSpotRight.intensity = 78 * w;
    } else if (preset === 'golden_gala') {
      scene.background = new THREE.Color(0x1a121b);
      scene.fog = new THREE.FogExp2(0x20151e, 0.0072);
      skyDome.setPalette(0x130e24, 0x3b2333, 0x7a482d, 0x161014);
      scene.environmentIntensity = 0.78;
      renderer.toneMappingExposure = 1.03;
      if (bloomPass) bloomPass.strength = 0.28;

      hemiLight.color.setHex(0xf2b785);
      hemiLight.groundColor.setHex(0x2d1810);
      hemiLight.intensity = 0.48;

      keyLight.color.setHex(0xffae66);
      keyLight.intensity = 1.32;
      keyLight.position.set(30, 19, 32);

      fillLight.color.setHex(0x7c98c8);
      fillLight.intensity = 0.3;

      marqueeGlowLight.intensity = 48 * w;
      facadeUplightLeft.intensity = 38 * w;
      facadeUplightRight.intensity = 38 * w;
      streetLampLeft.intensity = 24 * w;
      streetLampRight.intensity = 24 * w;
      lobbyChandelierLight.intensity = 48 * w;
      lobbyBarGlowLight.intensity = 22 * w;
      auditoriumGrandLight.intensity = 82 * w;
      auditoriumShadowSpot.intensity = 60 * w;
      underBalconyLight.intensity = 26 * w;
      balconyUpperLight.intensity = 26 * w;
      domeCoveLight.intensity = 34 * w;
      stageWashLight.intensity = 34 * w;
      stageSpotLeft.intensity = 76 * w;
      stageSpotRight.color.setHex(0xffe4b8);
      stageSpotRight.intensity = 72 * w;
    } else if (preset === 'work_lights') {
      scene.background = new THREE.Color(0x181d26);
      scene.fog = new THREE.FogExp2(0x1b212b, 0.0038);
      skyDome.setPalette(0x141a24, 0x222a38, 0x333c4a, 0x151820);
      scene.environmentIntensity = 1.02;
      renderer.toneMappingExposure = 1.1;
      if (bloomPass) bloomPass.strength = 0.14;

      hemiLight.color.setHex(0xe2e8f0);
      hemiLight.groundColor.setHex(0x3b4454);
      hemiLight.intensity = 1.08;

      keyLight.color.setHex(0xffffff);
      keyLight.intensity = 1.55;
      keyLight.position.set(22, 38, 28);

      fillLight.color.setHex(0xcbd5e1);
      fillLight.intensity = 0.65;

      marqueeGlowLight.intensity = 24 * w;
      facadeUplightLeft.intensity = 16 * w;
      facadeUplightRight.intensity = 16 * w;
      streetLampLeft.intensity = 10 * w;
      streetLampRight.intensity = 10 * w;
      lobbyChandelierLight.intensity = 56 * w;
      lobbyBarGlowLight.intensity = 18 * w;
      auditoriumGrandLight.intensity = 112 * w;
      auditoriumShadowSpot.intensity = 68 * w;
      underBalconyLight.intensity = 40 * w;
      balconyUpperLight.intensity = 46 * w;
      domeCoveLight.intensity = 48 * w;
      stageWashLight.color.setHex(0xf8fafc);
      stageWashLight.intensity = 64 * w;
      stageSpotLeft.color.setHex(0xf8fafc);
      stageSpotLeft.intensity = 82 * w;
      stageSpotRight.color.setHex(0xf8fafc);
      stageSpotRight.intensity = 82 * w;
    } else if (preset === 'daylight') {
      scene.background = new THREE.Color(0x7ca3ce);
      scene.fog = new THREE.FogExp2(0xb8cee4, 0.0034);
      skyDome.setPalette(0x3b6da8, 0x7eaad6, 0xd8e4ef, 0x5c5348);
      scene.environmentIntensity = 1.12;
      renderer.toneMappingExposure = 1.02;
      if (bloomPass) bloomPass.strength = 0.12;

      hemiLight.color.setHex(0xd4e6fa);
      hemiLight.groundColor.setHex(0x5c4f42);
      hemiLight.intensity = 0.96;

      keyLight.color.setHex(0xfff1d6);
      keyLight.intensity = 2.35;
      keyLight.position.set(26, 40, 34);

      fillLight.color.setHex(0xa8c8f0);
      fillLight.intensity = 0.56;

      marqueeGlowLight.intensity = 14 * w;
      facadeUplightLeft.intensity = 8 * w;
      facadeUplightRight.intensity = 8 * w;
      streetLampLeft.intensity = 0;
      streetLampRight.intensity = 0;
      lobbyChandelierLight.intensity = 34 * w;
      lobbyBarGlowLight.intensity = 14 * w;
      auditoriumGrandLight.intensity = 64 * w;
      auditoriumShadowSpot.intensity = 48 * w;
      underBalconyLight.intensity = 24 * w;
      balconyUpperLight.intensity = 24 * w;
      domeCoveLight.intensity = 24 * w;
      stageWashLight.intensity = 32 * w;
      stageSpotLeft.intensity = 64 * w;
      stageSpotRight.color.setHex(0xfff0d4);
      stageSpotRight.intensity = 64 * w;
    } else {
      // bake_clay: Unity Lightmap Bake Inspection Mode
      scene.background = new THREE.Color(0x161920);
      scene.fog = new THREE.FogExp2(0x161920, 0.0038);
      skyDome.setPalette(0x11141b, 0x1a1e28, 0x262b36, 0x12151c);
      scene.environmentIntensity = 0.44;
      renderer.toneMappingExposure = 1.02;
      if (bloomPass) bloomPass.strength = 0.14;

      hemiLight.color.setHex(0xe2e8f0);
      hemiLight.groundColor.setHex(0x334155);
      hemiLight.intensity = 0.72;

      keyLight.color.setHex(0xffffff);
      keyLight.intensity = 1.25;
      keyLight.position.set(26, 36, 26);

      fillLight.color.setHex(0xcbd5e1);
      fillLight.intensity = 0.42;

      marqueeGlowLight.intensity = 28 * w;
      facadeUplightLeft.intensity = 16 * w;
      facadeUplightRight.intensity = 16 * w;
      streetLampLeft.intensity = 12 * w;
      streetLampRight.intensity = 12 * w;
      lobbyChandelierLight.intensity = 48 * w;
      lobbyBarGlowLight.intensity = 14 * w;
      auditoriumGrandLight.intensity = 90 * w;
      auditoriumShadowSpot.intensity = 52 * w;
      underBalconyLight.intensity = 28 * w;
      balconyUpperLight.intensity = 36 * w;
      domeCoveLight.intensity = 32 * w;
      stageWashLight.intensity = 44 * w;
      stageSpotLeft.intensity = 70 * w;
      stageSpotRight.color.setHex(0xffe8c4);
      stageSpotRight.intensity = 70 * w;
    }
  };

  // --- Coalesced On-Demand Render Loop + Smooth Camera & WASD Walkthrough ---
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
      `${currentOptions.roofCutaway ? 'roof' : ''}${currentOptions.rightWallCutaway ? '+wall' : ''}` || 'none';
  };

  let lastFrameTime = performance.now();

  const performFrame = (now: number) => {
    renderPending = false;
    if (disposed) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    let needsAnotherFrame = false;

    // 1. Camera preset easing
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
          camera.position.distanceTo(targetCamPos) < 0.04 &&
          controls.target.distanceTo(targetLookAt) < 0.04 &&
          Math.abs(camera.fov - targetFov) < 0.08
        ) {
          camera.position.copy(targetCamPos);
          controls.target.copy(targetLookAt);
          camera.fov = targetFov;
          camera.updateProjectionMatrix();
          camTransitioning = false;
        } else {
          needsAnotherFrame = true;
        }
      }
    }

    // 2. WASD + Q/E Architectural Walkthrough
    if (pressedKeys.size > 0) {
      camTransitioning = false;
      const speed = (pressedKeys.has('shift') ? 13.5 : 6.2) * dt;
      camera.getWorldDirection(moveForward);
      moveForward.y = 0;
      if (moveForward.lengthSq() > 0.0001) moveForward.normalize();
      moveRight.crossVectors(moveForward, camera.up).normalize();
      moveDelta.set(0, 0, 0);

      if (pressedKeys.has('w')) moveDelta.addScaledVector(moveForward, speed);
      if (pressedKeys.has('s')) moveDelta.addScaledVector(moveForward, -speed);
      if (pressedKeys.has('d')) moveDelta.addScaledVector(moveRight, speed);
      if (pressedKeys.has('a')) moveDelta.addScaledVector(moveRight, -speed);
      if (pressedKeys.has('e')) moveDelta.y += speed * 0.75;
      if (pressedKeys.has('q')) moveDelta.y -= speed * 0.75;

      camera.position.add(moveDelta);
      controls.target.add(moveDelta);
      needsAnotherFrame = true;
    }

    if (controls.enableDamping) {
      const moved = controls.update();
      if (moved) needsAnotherFrame = true;
    } else {
      controls.update();
    }

    if (composer) {
      composer.render();
    } else {
      renderer.render(scene, camera);
      afterDraw();
    }
    syncCanvasMetadata();

    if (needsAnotherFrame) {
      requestRender();
    }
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
    const k = e.key.toLowerCase();
    if (pressedKeys.has(k)) {
      pressedKeys.delete(k);
    }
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
    if (composer) {
      composer.setSize(w, h);
    }
    if (bloomPass) {
      bloomPass.resolution.set(w, h);
    }
    requestRender();
  });
  resizeObserver.observe(container);

  // Initial sync
  builtVenue.applyVisibilityAndLook(initialOptions, mats, tex);
  applyLightingPreset(
    initialOptions.lightingPreset,
    initialOptions.warmthIntensity,
    initialOptions.stageAccentColor,
  );
  requestRender();

  const updateOptions = (next: VenueVisibilityOptions): VenueMetrics => {
    currentOptions = { ...next };

    if (next.seatingMode !== builtSeatingMode) {
      scene.remove(builtVenue.root);
      builtVenue.dispose();
      builtVenue = buildFillmoreVenue(mats, next);
      scene.add(builtVenue.root);
      builtSeatingMode = next.seatingMode;
      mats.setWireframe(wireframeActive);
    }

    builtVenue.applyVisibilityAndLook(next, mats, tex);
    applyLightingPreset(next.lightingPreset, next.warmthIntensity, next.stageAccentColor);
    const metrics = builtVenue.computeMetrics(next);
    requestRender();
    return metrics;
  };

  const setCameraPreset = (cameraId: VenueCameraId) => {
    const preset = getCameraPresetById(cameraId);
    activeCameraId = preset.id;
    targetCamPos.set(...preset.position);
    targetLookAt.set(...preset.target);
    targetFov = preset.fov;
    camTransitioning = true;
    requestRender();
  };

  const setWireframe = (enabled: boolean) => {
    wireframeActive = enabled;
    mats.setWireframe(enabled);
    requestRender();
  };

  const setShowScaleRef = (enabled: boolean) => {
    scaleFigures.visible = enabled;
    requestRender();
  };

  const dispose = () => {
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
    scene.remove(skyDome.mesh);
    skyDome.dispose();

    scaleFigures.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        (c as THREE.Mesh).geometry.dispose();
        const m = (c as THREE.Mesh).material;
        if (Array.isArray(m)) m.forEach((x) => x.dispose());
        else m.dispose();
      }
    });

    if (composer) {
      composer.dispose();
    }
    mats.dispose();
    tex.dispose();
    customEnv.dispose();
    renderer.dispose();
  };

  return {
    updateOptions,
    setCameraPreset,
    setWireframe,
    setShowScaleRef,
    getVenueRoot: () => builtVenue.root,
    dispose,
  };
}
