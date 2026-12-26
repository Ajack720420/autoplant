import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  FordCameraId,
  FordLightingPreset,
  FordVenueMetrics,
  FordVisibilityOptions,
  getFordCameraPresetById,
} from './fordPlantSpecs';
import { FORD_TRIM_INSPECT_CAMERA } from './fordCarbonTrim';
import { FORD_TOOL_INSPECT_CAMERA } from './fordPlantTools';
import { FORD_VEHICLE_INSPECT_CAMERA } from './fordPlantVehicles';
import { FORD_SKY_PRESETS, FordSkyPresetSpec } from './fordExteriorCampus';
import { createFordPlantTextures } from './fordPlantTextures';
import { createFordPlantMaterials } from './fordPlantMaterials';
import { buildFordPlantVenue, BuiltFordPlant } from './buildFordPlantVenue';

export interface FordPlantStudioHandle {
  updateOptions: (options: FordVisibilityOptions) => FordVenueMetrics;
  setCameraPreset: (cameraId: FordCameraId) => void;
  focusTrimStation: () => void;
  focusToolBench: () => void;
  focusVehicle: () => void;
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
    // ignore
  }
  return false;
}

/**
 * Generates a high-contrast Detroit Rouge assembly hall PMREM cubemap:
 * deep charcoal truss cavities punctuated by crisp 5000K linear high-bay LED reflection tubes,
 * north-light clerestory skylight ribbons, and warm kiln-brick horizon bounce.
 */
function createFordEnvironmentTexture(
  renderer: THREE.WebGLRenderer,
): { envTex: THREE.Texture; dispose: () => void } {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b1017);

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

  // Deep industrial roof cavity & grounded dark floor bounce for crisp metallic Fresnel falloff
  addPanel(58, 58, 0x263950, 0.72, [0, 30, 0], [0, 0, 0]);
  addPanel(58, 58, 0x10141a, 0.45, [0, -18, 0], [0, 0, 0]);

  // High-contrast 5000K linear high-bay LED reflection strips separated by dark truss voids
  for (const lx of [-20.0, -10.5, 0.0, 10.5, 20.0]) {
    addPanel(1.65, 42.0, 0xf2f8ff, 7.6, [lx, 17.2, 0], [lx, 0, 0]);
  }
  // North-light Albert Kahn sawtooth clerestory sky bands
  for (const lz of [-24.0, 0.0, 24.0]) {
    addPanel(46.0, 2.2, 0x8cc0f0, 3.4, [0, 18.8, lz], [0, 0, lz + 10]);
  }
  // Quality Light Tunnel intense high-CRI zebra strip reflection cards
  for (const lx of [-8.0, 8.0]) {
    addPanel(5.2, 16.0, 0xffffff, 8.2, [lx, 11.2, -36.0], [lx, 0, -36.0]);
  }

  // Warm Dearborn kiln-brick & golden catwalk industrial side bounce (subtle, never flat)
  addPanel(38, 10, 0xb8784c, 0.95, [-34, 4.5, 6.0], [0, 2.5, 0]);
  addPanel(38, 10, 0xd8b07c, 0.85, [34, 6.0, -4.0], [0, 2.5, 0]);
  addPanel(40, 11, 0x9bb8d4, 1.05, [0, 5.5, 36.0], [0, 2.5, 0]);

  const rt = pmrem.fromScene(envScene, 0.032);
  for (const g of geos) g.dispose();
  for (const m of mats) m.dispose();
  pmrem.dispose();

  return {
    envTex: rt.texture,
    dispose: () => rt.dispose(),
  };
}

function createFordSkyDome(): {
  mesh: THREE.Mesh;
  applyPreset: (spec: FordSkyPresetSpec, isNight: boolean) => void;
  dispose: () => void;
} {
  const geo = new THREE.SphereGeometry(480, 40, 24);
  const initial = FORD_SKY_PRESETS.shift_daylight;
  const mat = new THREE.ShaderMaterial({
    name: 'FordRouge_SkyDome_Atmosphere',
    uniforms: {
      uZenith: { value: new THREE.Color(initial.zenith) },
      uMid: { value: new THREE.Color(initial.mid) },
      uHorizon: { value: new THREE.Color(initial.horizon) },
      uGround: { value: new THREE.Color(initial.ground) },
      uSunDir: { value: new THREE.Vector3(...initial.sunDir).normalize() },
      uSunColor: { value: new THREE.Color(initial.sunColor) },
      uSunGlow: { value: initial.sunGlow },
      uCloudDensity: { value: initial.cloudDensity },
      uCloudLight: { value: new THREE.Color(initial.cloudLight) },
      uCloudShadow: { value: new THREE.Color(initial.cloudShadow) },
      uNightStrength: { value: 0.0 },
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
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunGlow;
      uniform float uCloudDensity;
      uniform vec3 uCloudLight;
      uniform vec3 uCloudShadow;
      uniform float uNightStrength;
      varying vec3 vWorldDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float valueNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float fbmClouds(vec2 p) {
        float v = 0.0;
        float a = 0.52;
        mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
        for (int i = 0; i < 4; i++) {
          v += a * valueNoise(p);
          p = rot * p * 2.07 + vec2(7.3, 13.1);
          a *= 0.48;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = dir.y;
        vec3 col;

        if (h < 0.0) {
          col = mix(uHorizon, uGround, smoothstep(0.0, -0.22, h));
        } else {
          // Rayleigh atmospheric sky gradient
          vec3 low = mix(uHorizon, uMid, smoothstep(0.0, 0.25, h));
          col = mix(low, uZenith, smoothstep(0.16, 0.78, h));

          // Mie solar scatter halo + crisp solar disk + warm horizon glow toward the sun
          vec3 sunDir = normalize(uSunDir);
          float sunDot = max(dot(dir, sunDir), 0.0);
          float horizonBand = exp(-h * 5.2);
          float mieWide = pow(sunDot, 5.0) * 0.34 * uSunGlow;
          float mieHalo = pow(sunDot, 36.0) * 0.48 * uSunGlow;
          float sunDisk = smoothstep(0.9965, 0.9993, sunDot) * 1.45 * uSunGlow;
          col += uSunColor * (mieWide * (0.55 + horizonBand * 0.75) + mieHalo + sunDisk);

          // Spherical-dome-projected 4-octave Michigan cumulus/cirrus cloud deck
          if (uCloudDensity > 0.01) {
            vec2 cloudUv = dir.xz / (h + 0.20) * 1.15 + vec2(1.4, -0.8);
            float n1 = fbmClouds(cloudUv);
            float n2 = fbmClouds(cloudUv * 2.25 + vec2(4.2, 2.7));
            float cloudRaw = n1 * 0.72 + n2 * 0.28;
            float threshold = 0.59 - uCloudDensity * 0.28;
            float coverage = smoothstep(threshold, threshold + 0.22, cloudRaw);
            // Soft atmospheric horizon fade so clouds blend into Dearborn haze seamlessly
            float horizonFade = smoothstep(0.025, 0.21, h);
            float alpha = coverage * horizonFade * clamp(uCloudDensity * 1.42, 0.0, 0.92);

            // Directional cloud lighting (bright tops + warm/silver forward scatter toward sun)
            float litSample = fbmClouds(cloudUv + sunDir.xz * 0.14);
            float bevelLit = clamp((cloudRaw - litSample) * 2.5 + 0.56, 0.0, 1.0);
            float silverLining = pow(sunDot, 8.0) * (1.0 - coverage * 0.45) * 0.6 * uSunGlow;
            vec3 cloudCol = mix(uCloudShadow, uCloudLight, clamp(bevelLit + silverLining, 0.0, 1.0));
            cloudCol += uSunColor * silverLining * 0.48;
            col = mix(col, cloudCol, alpha);
          }

          // Fine circular pinpoint stars rendered strictly in Night Shift mode
          if (uNightStrength > 0.01 && h > 0.12) {
            vec2 starUv = dir.xz / (h + 0.35) * 130.0;
            vec2 starCell = floor(starUv);
            vec2 starLocal = fract(starUv) - 0.5;
            float starRand = hash21(starCell);
            if (starRand > 0.986) {
              vec2 jitter = vec2(hash21(starCell + 11.3), hash21(starCell + 29.7)) - 0.5;
              float dist = length(starLocal - jitter * 0.55);
              float pinpoint = smoothstep(0.16, 0.02, dist);
              float starBright = pinpoint * smoothstep(0.986, 1.0, starRand) * uNightStrength * smoothstep(0.12, 0.36, h);
              col += vec3(0.78, 0.87, 1.0) * starBright * 0.72;
            }
          }
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Atmosphere_DetroitRougeSkyDome';
  mesh.frustumCulled = false;

  return {
    mesh,
    applyPreset: (spec: FordSkyPresetSpec, isNight: boolean) => {
      mat.uniforms.uZenith.value.setHex(spec.zenith);
      mat.uniforms.uMid.value.setHex(spec.mid);
      mat.uniforms.uHorizon.value.setHex(spec.horizon);
      mat.uniforms.uGround.value.setHex(spec.ground);
      mat.uniforms.uSunDir.value.set(...spec.sunDir).normalize();
      mat.uniforms.uSunColor.value.setHex(spec.sunColor);
      mat.uniforms.uSunGlow.value = spec.sunGlow;
      mat.uniforms.uCloudDensity.value = spec.cloudDensity;
      mat.uniforms.uCloudLight.value.setHex(spec.cloudLight);
      mat.uniforms.uCloudShadow.value.setHex(spec.cloudShadow);
      mat.uniforms.uNightStrength.value = isNight ? 1.0 : 0.0;
    },
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

function buildScaleFigures(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'ScaleRef_175cm_FordFigures';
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

  group.add(makePerson(9.5, 0.0, 62.5, 'ScaleFigure_MillerPortal'));
  group.add(makePerson(-4.4, 0.0, 12.5, 'ScaleFigure_AssemblyLine1'));
  group.add(makePerson(11.8, 0.0, -4.0, 'ScaleFigure_AssemblyLine2'));
  group.add(makePerson(27.5, 5.54, -2.0, 'ScaleFigure_CatwalkMezzanine'));
  group.add(makePerson(-57.5, 0.09, 16.0, 'ScaleFigure_WestRailSiding'));
  group.visible = false;
  return group;
}

export function createFordPlantStudioScene(
  container: HTMLDivElement,
  initialOptions: FordVisibilityOptions,
  initialCamera: FordCameraId,
  onContextLost: () => void,
): FordPlantStudioHandle {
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
  renderer.toneMappingExposure = 0.96;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.dataset.testid = 'ford-webgl-canvas';
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const handleContextLost = (ev: Event) => {
    ev.preventDefault();
    onContextLost();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9fb8ce);
  scene.fog = new THREE.FogExp2(0xc2d3e2, 0.0018);

  const skyDome = createFordSkyDome();
  scene.add(skyDome.mesh);

  const customEnv = createFordEnvironmentTexture(renderer);
  scene.environment = customEnv.envTex;
  scene.environmentIntensity = 0.72;

  const startPreset = getFordCameraPresetById(initialCamera);
  const camera = new THREE.PerspectiveCamera(startPreset.fov, width / height, 0.25, 650);
  camera.position.set(...startPreset.position);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...startPreset.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.07;
  controls.minDistance = 0.8;
  controls.maxDistance = 260.0;
  controls.maxPolarAngle = Math.PI * 0.52;
  controls.update();

  // --- Lighting Rig: Calibrated Filmic Detroit Sun Key + Interior High-Bay Shadow Key + Sculpted Zone Pools ---
  const hemiLight = new THREE.HemisphereLight(0xc2d8ee, 0x1e1c1a, 0.52);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffeed8, 1.35);
  keyLight.position.set(72, 92, 82);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 8;
  keyLight.shadow.camera.far = 310;
  keyLight.shadow.camera.left = -118;
  keyLight.shadow.camera.right = 118;
  keyLight.shadow.camera.top = 118;
  keyLight.shadow.camera.bottom = -118;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.03;
  scene.add(keyLight);

  // Dedicated high-bay interior shadow-casting directional key (projects crisp crane, robot, fence & mezzanine shadows onto epoxy floor)
  const interiorKeyLight = new THREE.DirectionalLight(0xeef5ff, 1.08);
  interiorKeyLight.position.set(9.5, 26.0, 11.5);
  interiorKeyLight.target.position.set(0, 0, -4.0);
  interiorKeyLight.castShadow = true;
  const intShadowRes = isSoftwareGl ? 1024 : 2048;
  interiorKeyLight.shadow.mapSize.set(intShadowRes, intShadowRes);
  interiorKeyLight.shadow.camera.near = 2.0;
  interiorKeyLight.shadow.camera.far = 78.0;
  interiorKeyLight.shadow.camera.left = -46;
  interiorKeyLight.shadow.camera.right = 46;
  interiorKeyLight.shadow.camera.top = 52;
  interiorKeyLight.shadow.camera.bottom = -52;
  interiorKeyLight.shadow.bias = -0.00045;
  interiorKeyLight.shadow.normalBias = 0.035;
  scene.add(interiorKeyLight);
  scene.add(interiorKeyLight.target);

  // Calibrated physically decaying interior zone PointLights across 110m x 110m hall (crisp pools, no flat wash)
  const assemblySouthLight = new THREE.PointLight(0xeef6ff, 88, 54, 1.68);
  assemblySouthLight.position.set(0.0, 8.4, 24.0);
  scene.add(assemblySouthLight);

  const assemblyMidLight = new THREE.PointLight(0xeef6ff, 88, 54, 1.68);
  assemblyMidLight.position.set(0.0, 8.4, -12.0);
  scene.add(assemblyMidLight);

  const qualityTunnelLight = new THREE.PointLight(0xffffff, 24, 24, 1.6);
  qualityTunnelLight.position.set(-8.0, 2.35, -40.5);
  scene.add(qualityTunnelLight);

  const westLogisticsLight = new THREE.PointLight(0xd9e8f8, 86, 54, 1.65);
  westLogisticsLight.position.set(-36.0, 8.6, 0.0);
  scene.add(westLogisticsLight);

  const eastCatwalkLight = new THREE.PointLight(0xffe0b8, 88, 52, 1.65);
  eastCatwalkLight.position.set(30.5, 8.4, 4.0);
  scene.add(eastCatwalkLight);

  const portalExteriorLight = new THREE.PointLight(0xffcb80, 62, 50, 1.55);
  portalExteriorLight.position.set(0.0, 8.2, 61.5);
  scene.add(portalExteriorLight);

  // Calibrated dusk/night exterior accent pools for SE Gate 04 Shipping Apron & West Powerhouse/Smokestack Yard
  const eastGateExteriorLight = new THREE.PointLight(0xffe2b6, 0, 58, 1.55);
  eastGateExteriorLight.position.set(62.0, 9.5, 48.0);
  scene.add(eastGateExteriorLight);

  const powerhouseExteriorLight = new THREE.PointLight(0xffcf94, 0, 64, 1.55);
  powerhouseExteriorLight.position.set(-74.0, 14.0, 8.0);
  scene.add(powerhouseExteriorLight);

  // Dedicated overhead CRI-98 inspection lamp for the Catwalk Dashboard & Center Console Trim Station
  const trimShowcaseLight = new THREE.PointLight(0xf6faff, 2.4, 6.8, 2.0);
  trimShowcaseLight.position.set(31.55, 7.75, 8.95);
  scene.add(trimShowcaseLight);

  // Dedicated overhead task lamp illuminating the Line 1 Master Mechanics Tool Chest & Suspended DC Nutrunner
  const toolBenchLight = new THREE.PointLight(0xfffaf0, 2.8, 5.8, 2.0);
  toolBenchLight.position.set(-4.35, 2.28, -2.55);
  scene.add(toolBenchLight);

  const gpuAreaLights: THREE.RectAreaLight[] = [];
  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const areaSpecs: Array<[number, number, number, number, number]> = [
      [-8.0, 10.8, 12.0, 6.0, 16.0],
      [8.0, 10.8, 12.0, 6.0, 16.0],
      [-8.0, 4.2, -42.5, 4.2, 11.0],
      [8.0, 4.2, -42.5, 4.2, 11.0],
    ];
    for (const [ax, ay, az, aw, ah] of areaSpecs) {
      const rl = new THREE.RectAreaLight(0xf1f7ff, 3.6, aw, ah);
      rl.position.set(ax, ay, az);
      rl.lookAt(ax, 0, az);
      scene.add(rl);
      gpuAreaLights.push(rl);
    }
  }

  const maxAniso = isSoftwareGl ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const tex = createFordPlantTextures(maxAniso);
  const mats = createFordPlantMaterials(tex, isSoftwareGl);

  const builtVenue: BuiltFordPlant = buildFordPlantVenue(mats, initialOptions);
  scene.add(builtVenue.root);

  const scaleFigures = buildScaleFigures();
  scene.add(scaleFigures);

  let currentOptions: FordVisibilityOptions = { ...initialOptions };
  let activeCameraId: FordCameraId | 'trim_station' | 'tool_bench' | 'vehicle_hero' = initialCamera;

  const applyLightingPreset = (preset: FordLightingPreset, mult: number) => {
    const f = Math.max(0.45, Math.min(1.8, mult));
    const skySpec = FORD_SKY_PRESETS[preset];
    skyDome.applyPreset(skySpec, preset === 'night_shift');
    const nightGlow = preset === 'night_shift' ? 1.0 : preset === 'golden_rouge' ? 0.38 : 0.0;
    mats.setExteriorNightGlow(nightGlow);
    mats.setExteriorAtmosphere({
      zenithHex: skySpec.zenith,
      horizonHex: skySpec.horizon,
      sunColorHex: skySpec.sunColor,
      sunDir: skySpec.sunDir,
      nightGlow,
      sunsetGlow: preset === 'golden_rouge' ? 1.0 : 0.0,
    });
    bloomPass.strength =
      preset === 'night_shift'
        ? 0.24
        : preset === 'golden_rouge'
          ? 0.16
          : preset === 'shift_daylight'
            ? 0.072
            : 0.07;
    filmicLensPass.uniforms.uWarmth.value =
      preset === 'golden_rouge' ? 0.42 : preset === 'night_shift' ? -0.24 : 0.0;

    if (preset === 'shift_daylight') {
      scene.background = new THREE.Color(0x95b2cc);
      scene.fog = new THREE.FogExp2(0x9fb5c9, 0.0021);
      scene.environmentIntensity = 0.96;
      renderer.toneMappingExposure = 0.94;

      hemiLight.color.setHex(0xc2d8ee);
      hemiLight.groundColor.setHex(0x1b1917);
      hemiLight.intensity = 0.46;

      keyLight.color.setHex(0xffeed8);
      keyLight.position.set(72, 92, 82);
      keyLight.intensity = 1.24;

      interiorKeyLight.color.setHex(0xeef5ff);
      interiorKeyLight.intensity = 1.05 * f;

      assemblySouthLight.intensity = 82 * f;
      assemblyMidLight.intensity = 82 * f;
      qualityTunnelLight.intensity = 24 * f;
      westLogisticsLight.intensity = 68 * f;
      eastCatwalkLight.intensity = 76 * f;
      portalExteriorLight.intensity = 34 * f;
      eastGateExteriorLight.intensity = 0;
      powerhouseExteriorLight.intensity = 0;
      trimShowcaseLight.intensity = 2.4 * f;
      for (const rl of gpuAreaLights) rl.intensity = 3.8 * f;
    } else if (preset === 'night_shift') {
      scene.background = new THREE.Color(0x090d14);
      scene.fog = new THREE.FogExp2(0x0e1522, 0.0026);
      scene.environmentIntensity = 0.48;
      renderer.toneMappingExposure = 0.96;

      hemiLight.color.setHex(0x64748b);
      hemiLight.groundColor.setHex(0x11151d);
      hemiLight.intensity = 0.22;

      keyLight.color.setHex(0x94a3b8);
      keyLight.position.set(-64, 78, 60);
      keyLight.intensity = 0.42;

      interiorKeyLight.color.setHex(0xdcebff);
      interiorKeyLight.intensity = 0.98 * f;

      assemblySouthLight.intensity = 88 * f;
      assemblyMidLight.intensity = 88 * f;
      qualityTunnelLight.intensity = 32 * f;
      westLogisticsLight.intensity = 70 * f;
      eastCatwalkLight.intensity = 68 * f;
      portalExteriorLight.intensity = 96 * f;
      eastGateExteriorLight.intensity = 86 * f;
      powerhouseExteriorLight.intensity = 78 * f;
      trimShowcaseLight.intensity = 3.2 * f;
      for (const rl of gpuAreaLights) rl.intensity = 4.2 * f;
    } else if (preset === 'golden_rouge') {
      scene.background = new THREE.Color(0xc48e66);
      scene.fog = new THREE.FogExp2(0xd6a580, 0.0019);
      scene.environmentIntensity = 0.82;
      renderer.toneMappingExposure = 1.0;

      hemiLight.color.setHex(0xfde6c8);
      hemiLight.groundColor.setHex(0x3a2d24);
      hemiLight.intensity = 0.72;

      keyLight.color.setHex(0xffc988);
      keyLight.position.set(-88, 38, 70);
      keyLight.intensity = 2.05;

      interiorKeyLight.color.setHex(0xffe7cc);
      interiorKeyLight.intensity = 0.88 * f;

      assemblySouthLight.intensity = 74 * f;
      assemblyMidLight.intensity = 74 * f;
      qualityTunnelLight.intensity = 28 * f;
      westLogisticsLight.intensity = 62 * f;
      eastCatwalkLight.intensity = 64 * f;
      portalExteriorLight.intensity = 58 * f;
      eastGateExteriorLight.intensity = 38 * f;
      powerhouseExteriorLight.intensity = 32 * f;
      trimShowcaseLight.intensity = 2.1 * f;
      for (const rl of gpuAreaLights) rl.intensity = 3.2 * f;
    } else if (preset === 'work_inspection') {
      scene.background = new THREE.Color(0x212834);
      scene.fog = new THREE.FogExp2(0x262e3c, 0.0012);
      scene.environmentIntensity = 0.94;
      renderer.toneMappingExposure = 1.06;

      hemiLight.color.setHex(0xf8fafc);
      hemiLight.groundColor.setHex(0x475569);
      hemiLight.intensity = 1.02;

      keyLight.color.setHex(0xffffff);
      keyLight.position.set(66, 94, 74);
      keyLight.intensity = 1.35;

      interiorKeyLight.color.setHex(0xffffff);
      interiorKeyLight.intensity = 1.0 * f;

      assemblySouthLight.intensity = 96 * f;
      assemblyMidLight.intensity = 96 * f;
      qualityTunnelLight.intensity = 36 * f;
      westLogisticsLight.intensity = 82 * f;
      eastCatwalkLight.intensity = 78 * f;
      portalExteriorLight.intensity = 42 * f;
      eastGateExteriorLight.intensity = 0;
      powerhouseExteriorLight.intensity = 0;
      trimShowcaseLight.intensity = 2.8 * f;
      for (const rl of gpuAreaLights) rl.intensity = 4.0 * f;
    } else {
      // bake_clay
      scene.background = new THREE.Color(0x161a22);
      scene.fog = new THREE.FogExp2(0x1a1f28, 0.0014);
      scene.environmentIntensity = 0.44;
      renderer.toneMappingExposure = 1.0;

      hemiLight.color.setHex(0xe2e8f0);
      hemiLight.groundColor.setHex(0x334155);
      hemiLight.intensity = 0.72;

      keyLight.color.setHex(0xffffff);
      keyLight.position.set(68, 90, 74);
      keyLight.intensity = 1.1;

      interiorKeyLight.color.setHex(0xffffff);
      interiorKeyLight.intensity = 0.85 * f;

      assemblySouthLight.intensity = 82 * f;
      assemblyMidLight.intensity = 82 * f;
      qualityTunnelLight.intensity = 30 * f;
      westLogisticsLight.intensity = 70 * f;
      eastCatwalkLight.intensity = 70 * f;
      portalExteriorLight.intensity = 36 * f;
      eastGateExteriorLight.intensity = 0;
      powerhouseExteriorLight.intensity = 0;
      trimShowcaseLight.intensity = 1.8 * f;
      for (const rl of gpuAreaLights) rl.intensity = 3.2 * f;
    }
  };

  // --- Photographic Post-Processing Pipeline: High-Threshold Optical Halation Bloom + ACES + DSLR Film Optics ---
  const composerTarget = new THREE.WebGLRenderTarget(width, height, {
    type: THREE.HalfFloatType,
    samples: isSoftwareGl ? 0 : 4,
  });
  const composer = new EffectComposer(renderer, composerTarget);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(width, height);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(Math.max(1, Math.floor(width / 2)), Math.max(1, Math.floor(height / 2))),
    0.09,
    0.3,
    1.74,
  );
  composer.addPass(bloomPass);

  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  const filmicLensPass = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      uTexelSize: { value: new THREE.Vector2(1 / width, 1 / height) },
      uVignette: { value: 0.22 },
      uClarity: { value: 0.11 },
      uGrain: { value: 0.014 },
      uWarmth: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDiffuse;
      uniform vec2 uTexelSize;
      uniform float uVignette;
      uniform float uClarity;
      uniform float uGrain;
      uniform float uWarmth;
      varying vec2 vUv;

      float hash12(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      void main() {
        // Ultra-subtle 24mm DSLR radial edge chromatic micro-dispersion (imperceptible in center, photographic at extreme corners)
        vec2 centered = (vUv - 0.5) * vec2(1.18, 1.0);
        float dist = dot(centered, centered);
        vec2 caOff = (vUv - 0.5) * (0.00065 * dist);
        vec4 base = texture2D(tDiffuse, vUv);
        vec3 col = vec3(
          texture2D(tDiffuse, clamp(vUv + caOff, 0.0, 1.0)).r,
          base.g,
          texture2D(tDiffuse, clamp(vUv - caOff, 0.0, 1.0)).b
        );

        // Subtle DSLR micro-clarity local contrast (brings out brick mortar, steel grain & epoxy seams)
        vec3 blur = (
          texture2D(tDiffuse, vUv + vec2(uTexelSize.x, 0.0)).rgb +
          texture2D(tDiffuse, vUv - vec2(uTexelSize.x, 0.0)).rgb +
          texture2D(tDiffuse, vUv + vec2(0.0, uTexelSize.y)).rgb +
          texture2D(tDiffuse, vUv - vec2(0.0, uTexelSize.y)).rgb
        ) * 0.25;
        vec3 detail = col - blur;
        col = clamp(col + detail * uClarity, 0.0, 1.0);

        // Architectural filmic contrast curve + preset-aware golden/midnight DSLR color temperature grade
        float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
        vec3 sCurve = col * col * (3.0 - 2.0 * col);
        col = mix(col, sCurve, 0.14);
        vec3 shadowTint = vec3(0.965, 0.985, 1.025);
        vec3 highTint = vec3(1.012, 1.004, 0.992);
        col *= mix(shadowTint, highTint, smoothstep(0.15, 0.85, luma));

        if (uWarmth > 0.01) {
          vec3 sunsetGrade = vec3(1.045, 0.995, 0.935);
          col *= mix(vec3(1.0), sunsetGrade, uWarmth * (0.55 + 0.45 * luma));
        } else if (uWarmth < -0.01) {
          vec3 nightGrade = vec3(0.94, 0.975, 1.055);
          col *= mix(vec3(1.0), nightGrade, (-uWarmth) * (1.0 - luma * 0.45));
        }

        // 24mm tilt-shift architectural optical lens vignette
        float vig = 1.0 - smoothstep(0.18, 0.95, dist) * uVignette;
        col *= vig;

        // Subtle luminance-weighted organic 35mm sensor grain
        float n = (hash12(vUv * 1247.3) - 0.5) * uGrain * (1.0 - luma * 0.45);
        col = clamp(col + vec3(n), 0.0, 1.0);

        gl_FragColor = vec4(col, base.a);
      }
    `,
  });
  composer.addPass(filmicLensPass);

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
    el.dataset.renderedTrim = currentOptions.interiorTrimFinish;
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
          needsAnother = true;
        }
      }
    }

    if (pressedKeys.size > 0) {
      camTransitioning = false;
      const speed = (pressedKeys.has('shift') ? 22.0 : 9.5) * dt;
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

    composer.render();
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
    composer.setSize(w, h);
    bloomPass.setSize(Math.max(1, Math.floor(w / 2)), Math.max(1, Math.floor(h / 2)));
    filmicLensPass.uniforms.uTexelSize.value.set(1 / w, 1 / h);
    requestRender();
  });
  resizeObserver.observe(container);

  builtVenue.applyVisibilityAndLook(initialOptions, mats);
  applyLightingPreset(initialOptions.lightingPreset, initialOptions.highBayIntensity);
  requestRender();

  return {
    updateOptions: (next) => {
      currentOptions = { ...next };
      builtVenue.applyVisibilityAndLook(next, mats);
      applyLightingPreset(next.lightingPreset, next.highBayIntensity);
      const metrics = builtVenue.computeMetrics(next);
      requestRender();
      return metrics;
    },
    setCameraPreset: (cameraId) => {
      const preset = getFordCameraPresetById(cameraId);
      activeCameraId = preset.id;
      targetCamPos.set(...preset.position);
      targetLookAt.set(...preset.target);
      targetFov = preset.fov;
      camTransitioning = true;
      requestRender();
    },
    focusTrimStation: () => {
      activeCameraId = 'trim_station';
      targetCamPos.set(...FORD_TRIM_INSPECT_CAMERA.position);
      targetLookAt.set(...FORD_TRIM_INSPECT_CAMERA.target);
      targetFov = FORD_TRIM_INSPECT_CAMERA.fov;
      camTransitioning = true;
      requestRender();
    },
    focusToolBench: () => {
      activeCameraId = 'tool_bench';
      targetCamPos.set(...FORD_TOOL_INSPECT_CAMERA.position);
      targetLookAt.set(...FORD_TOOL_INSPECT_CAMERA.target);
      targetFov = FORD_TOOL_INSPECT_CAMERA.fov;
      camTransitioning = true;
      requestRender();
    },
    focusVehicle: () => {
      activeCameraId = 'vehicle_hero';
      targetCamPos.set(...FORD_VEHICLE_INSPECT_CAMERA.position);
      targetLookAt.set(...FORD_VEHICLE_INSPECT_CAMERA.target);
      targetFov = FORD_VEHICLE_INSPECT_CAMERA.fov;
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
      filmicLensPass.dispose();
      outputPass.dispose();
      bloomPass.dispose();
      composer.dispose();
      composerTarget.dispose();
      renderer.dispose();
    },
  };
}
