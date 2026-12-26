import * as THREE from 'three';
import { FordPlantTextureSet } from './fordPlantTextures';
import {
  FORD_METAL_WEATHERING_PROFILES,
  FordMetalWeatheringProfile,
} from './fordMetalWeathering';
import {
  clampCarbonWeaveScale,
  FordInteriorTrimFinishId,
  getFordInteriorTrimProfile,
} from './fordCarbonTrim';

export interface FordPlantMaterials {
  kilnBrick: THREE.MeshStandardMaterial;
  limestone: THREE.MeshStandardMaterial;
  epoxyFloor: THREE.MeshPhysicalMaterial;
  corrugatedMetal: THREE.MeshStandardMaterial;
  diamondPlate: THREE.MeshStandardMaterial;
  structuralSteel: THREE.MeshStandardMaterial;
  trussSteelLight: THREE.MeshStandardMaterial;
  conduitGalvanized: THREE.MeshStandardMaterial;
  firePipeRed: THREE.MeshStandardMaterial;
  hvacDuct: THREE.MeshStandardMaterial;
  chromeHardware: THREE.MeshStandardMaterial;
  robotYellow: THREE.MeshPhysicalMaterial;
  safetyYellow: THREE.MeshStandardMaterial;
  kahnWindowGlass: THREE.MeshStandardMaterial;
  controlRoomGlass: THREE.MeshPhysicalMaterial;
  livingRoof: THREE.MeshStandardMaterial;
  asphaltDrive: THREE.MeshStandardMaterial;
  concreteSidewalk: THREE.MeshStandardMaterial;
  safetyTape: THREE.MeshStandardMaterial;
  skilletDeckMat: THREE.MeshStandardMaterial;
  skilletWoodDeck: THREE.MeshStandardMaterial;
  safetyMeshFence: THREE.MeshStandardMaterial;
  plcCabinetGray: THREE.MeshStandardMaterial;
  craneYellow: THREE.MeshStandardMaterial;
  pneumaticOrange: THREE.MeshStandardMaterial;
  pneumaticBlue: THREE.MeshStandardMaterial;
  copperBusbar: THREE.MeshStandardMaterial;
  evBatterySilver: THREE.MeshStandardMaterial;
  brakeDiscSteel: THREE.MeshStandardMaterial;
  floorGrateMat: THREE.MeshStandardMaterial;
  rollDoorMetal: THREE.MeshStandardMaterial;

  // Automotive & Robot clearcoat paints / trims
  truckPaintBlue: THREE.MeshPhysicalMaterial;
  truckPaintRed: THREE.MeshPhysicalMaterial;
  truckPaintGray: THREE.MeshPhysicalMaterial;
  truckPaintWhite: THREE.MeshPhysicalMaterial;
  truckPrimerEcoat: THREE.MeshStandardMaterial;
  truckGlass: THREE.MeshPhysicalMaterial;
  tireRubber: THREE.MeshStandardMaterial;
  alloyRim: THREE.MeshStandardMaterial;
  chassisFrameBlack: THREE.MeshStandardMaterial;
  headlampLed: THREE.MeshStandardMaterial;
  taillightRed: THREE.MeshStandardMaterial;
  truckGlossBlackTrim: THREE.MeshPhysicalMaterial;
  fordOvalBadgeMat: THREE.MeshPhysicalMaterial;
  truckHoneycombGrilleMat: THREE.MeshStandardMaterial;
  truckLicensePlateMat: THREE.MeshStandardMaterial;
  truckBedsideDecalMat: THREE.MeshStandardMaterial;
  truckFenderBadgeMat: THREE.MeshStandardMaterial;
  truckTailgateStampMat: THREE.MeshStandardMaterial;
  truckBuildSheetMat: THREE.MeshStandardMaterial;
  truckTireSidewallMat: THREE.MeshStandardMaterial;
  truckBrakeRotorFaceMat: THREE.MeshStandardMaterial;
  truckSiliconeBlueMat: THREE.MeshPhysicalMaterial;
  truckFenderCoverMat: THREE.MeshStandardMaterial;
  truckTransitWrapMat: THREE.MeshStandardMaterial;
  truckHeadlampProjectorMat: THREE.MeshPhysicalMaterial;
  truckPrivacyGlass: THREE.MeshPhysicalMaterial;
  truckEngineCoverMat: THREE.MeshStandardMaterial;
  truckLaserTargetMat: THREE.MeshStandardMaterial;
  truckKeypadMat: THREE.MeshStandardMaterial;

  // Workers & Safety Apparel
  vestHiVis: THREE.MeshStandardMaterial;
  hardHatWhite: THREE.MeshStandardMaterial;
  hardHatYellow: THREE.MeshStandardMaterial;
  workerNavy: THREE.MeshStandardMaterial;
  workerDenim: THREE.MeshStandardMaterial;
  skinToneA: THREE.MeshStandardMaterial;
  skinToneB: THREE.MeshStandardMaterial;
  hairDark: THREE.MeshStandardMaterial;
  bootDark: THREE.MeshStandardMaterial;

  // Signage & Lighting Emissives
  fordPortalSignMat: THREE.MeshStandardMaterial;
  andonBoardMat: THREE.MeshStandardMaterial;
  safetyPosterMat: THREE.MeshStandardMaterial;
  oeeMonitorMat: THREE.MeshStandardMaterial;
  shippingBaySignMat: THREE.MeshStandardMaterial;
  qualityPortalSignMat: THREE.MeshStandardMaterial;
  tourKioskMat: THREE.MeshStandardMaterial;
  zoneSignMarriageMat: THREE.MeshStandardMaterial;
  zoneSignGlassMat: THREE.MeshStandardMaterial;
  zoneSignTrimMat: THREE.MeshStandardMaterial;
  auditPassGateMat: THREE.MeshStandardMaterial;
  catwalkBannerMat: THREE.MeshStandardMaterial;
  tunnelWhiteReflector: THREE.MeshStandardMaterial;
  wainscotSlate: THREE.MeshStandardMaterial;
  toolChestRed: THREE.MeshPhysicalMaterial;
  greenWalkwayMat: THREE.MeshStandardMaterial;
  floorStencilMat: THREE.MeshStandardMaterial;
  columnBaySignMat: THREE.MeshStandardMaterial;
  sqdcmBoardMat: THREE.MeshStandardMaterial;
  rollOutDoorSignMat: THREE.MeshStandardMaterial;
  palletWoodMat: THREE.MeshStandardMaterial;
  catwalkRunnerBlue: THREE.MeshStandardMaterial;
  shrinkWrapCrate: THREE.MeshPhysicalMaterial;
  kanbanLabelMat: THREE.MeshStandardMaterial;
  warningPlacardMat: THREE.MeshStandardMaterial;
  robotBrandingMat: THREE.MeshStandardMaterial;
  pressureGaugeMat: THREE.MeshStandardMaterial;
  craneCapacitySignMat: THREE.MeshStandardMaterial;
  serverRackFrontMat: THREE.MeshStandardMaterial;
  palletCrateMat: THREE.MeshStandardMaterial;
  industrialBlue: THREE.MeshStandardMaterial;
  toteHdpeBlue: THREE.MeshStandardMaterial;
  toteHdpeGray: THREE.MeshStandardMaterial;
  vestReflectiveStripe: THREE.MeshStandardMaterial;
  agvLidarSignMat: THREE.MeshStandardMaterial;
  highBayLedMat: THREE.MeshStandardMaterial;
  qualityTunnelLedMat: THREE.MeshStandardMaterial;
  beaconRedMat: THREE.MeshStandardMaterial;
  andonGreenMat: THREE.MeshStandardMaterial;
  andonAmberMat: THREE.MeshStandardMaterial;
  streetLampLedMat: THREE.MeshStandardMaterial;
  agvFloorSpotMat: THREE.MeshBasicMaterial;
  aoCircleMat: THREE.MeshBasicMaterial;
  contactAoStripMat: THREE.ShaderMaterial;
  mezzanineShadowMat: THREE.ShaderMaterial;
  highBayShaftMat: THREE.ShaderMaterial;
  laserScanSheetMat: THREE.MeshBasicMaterial;
  clayBakeMat: THREE.MeshStandardMaterial;

  // Interior Dashboard & Center Console Trim Carbon Fiber PBR Shader & Cockpit Companion Materials
  interiorTrimCarbon: THREE.MeshPhysicalMaterial;
  cockpitSoftTouchLeather: THREE.MeshStandardMaterial;
  cockpitStitchAccent: THREE.MeshStandardMaterial;
  cockpitGaugeClusterMat: THREE.MeshStandardMaterial;
  cockpitSyncScreenMat: THREE.MeshStandardMaterial;

  // Exterior Campus Landscaping, Flags, Logistics Trailers & Utility Yard Materials
  campusLawnMat: THREE.MeshStandardMaterial;
  treeBarkMat: THREE.MeshStandardMaterial;
  treeFoliageMat: THREE.MeshStandardMaterial;
  gravelBallastMat: THREE.MeshStandardMaterial;
  flagUsMat: THREE.MeshStandardMaterial;
  flagMichiganMat: THREE.MeshStandardMaterial;
  flagFordMat: THREE.MeshStandardMaterial;
  trailerLogisticsMat: THREE.MeshStandardMaterial;
  gatehouseSignMat: THREE.MeshStandardMaterial;
  steamPlumeMat: THREE.MeshBasicMaterial;
  ceramicInsulatorMat: THREE.MeshStandardMaterial;
  plazaGranitePaverMat: THREE.MeshStandardMaterial;
  solarPanelMat: THREE.MeshPhysicalMaterial;
  millerWayfindingSignMat: THREE.MeshStandardMaterial;
  streetLightPoolMat: THREE.MeshBasicMaterial;
  exteriorWallPackLedMat: THREE.MeshStandardMaterial;
  roadMarkingArrowMat: THREE.MeshStandardMaterial;
  roadTireTrackMat: THREE.MeshBasicMaterial;
  vehicleHeadlightBeamMat: THREE.MeshBasicMaterial;
  distantTreelineMat: THREE.MeshStandardMaterial;
  horizonSteelMat: THREE.MeshStandardMaterial;

  setWireframe: (enabled: boolean) => void;
  setHighBayIntensity: (mult: number) => void;
  setInteriorTrimFinish: (finishId: FordInteriorTrimFinishId, weaveScale: number) => void;
  setExteriorNightGlow: (strength: number) => void;
  setExteriorAtmosphere: (spec: {
    zenithHex: number;
    horizonHex: number;
    sunColorHex: number;
    sunDir: [number, number, number];
    nightGlow: number;
    sunsetGlow: number;
  }) => void;
  dispose: () => void;
}

interface FordShaderDetailOptions {
  key: string;
  noiseScale: number;
  macroVar: number;
  roughVar: number;
  groundAo: number;
  exteriorPatina?: number;
  sootHeight?: number;
  oilPuddles?: number;
  interiorAo?: number;
  highBayPools?: number;
  metalWeathering?: FordMetalWeatheringProfile;
}

/**
 * Injects world-space anti-tiling macro patina, oil/tire sheen variation on epoxy & asphalt,
 * brick soot/drip streaks around powerhouse stacks, interior architectural crevice/mezzanine AO,
 * ceiling truss cavity falloff, overhead 5000K high-bay light pools, and real-time procedural
 * metallic edge/corner PBR weathering (chipped bare metal, anisotropic micro-scratches, settled
 * dust accumulation, and ferric-oxide rust wear mapping across albedo, roughness, and metalness).
 */
function applyFordIndustrialShaderDetail<T extends THREE.MeshStandardMaterial>(
  mat: T,
  opts: FordShaderDetailOptions,
): T {
  const extPatina = opts.exteriorPatina ?? 0.0;
  const sootHeight = opts.sootHeight ?? 0.0;
  const oilPuddles = opts.oilPuddles ?? 0.0;
  const interiorAo = opts.interiorAo ?? 0.0;
  const highBayPools = opts.highBayPools ?? 0.0;
  const mw = opts.metalWeathering;
  const hasMetalWear = Boolean(mw);
  const metalWearVec = mw
    ? new THREE.Vector4(mw.edgeWear, mw.microScratch, mw.dustAccumulation, mw.rustWear)
    : new THREE.Vector4(0, 0, 0, 0);
  const scratchScale = mw ? mw.scratchScale : 2.0;
  const bareMetalTint = mw
    ? new THREE.Color(mw.bareMetalTint[0], mw.bareMetalTint[1], mw.bareMetalTint[2])
    : new THREE.Color(0.68, 0.72, 0.77);
  const rustTint = mw
    ? new THREE.Color(mw.rustTint[0], mw.rustTint[1], mw.rustTint[2])
    : new THREE.Color(0.46, 0.19, 0.08);
  const metalInteriorOnly = mw && mw.interiorOnly ? 1.0 : 0.0;

  mat.customProgramCacheKey = () => (hasMetalWear ? 'ford_rouge_v5_metal' : 'ford_rouge_v5_base');
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uFordNoiseScale = { value: opts.noiseScale };
    shader.uniforms.uFordMacroVar = { value: opts.macroVar };
    shader.uniforms.uFordRoughVar = { value: opts.roughVar };
    shader.uniforms.uFordGroundAo = { value: opts.groundAo };
    shader.uniforms.uFordExtPatina = { value: extPatina };
    shader.uniforms.uFordSootHeight = { value: sootHeight };
    shader.uniforms.uFordOilPuddles = { value: oilPuddles };
    shader.uniforms.uFordInteriorAo = { value: interiorAo };
    shader.uniforms.uFordHighBayPools = { value: highBayPools };
    if (hasMetalWear) {
      shader.uniforms.uFordMetalWear = { value: metalWearVec };
      shader.uniforms.uFordScratchScale = { value: scratchScale };
      shader.uniforms.uFordBareMetalTint = { value: bareMetalTint };
      shader.uniforms.uFordRustTint = { value: rustTint };
      shader.uniforms.uFordMetalInteriorOnly = { value: metalInteriorOnly };
    }

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vFordWorldPos;
        varying vec3 vFordWorldNormal;
        `,
      )
      .replace(
        '#include <worldpos_vertex>',
        /* glsl */ `
        #include <worldpos_vertex>
        vec4 fordWp = vec4( transformed, 1.0 );
        vec3 fordWn = objectNormal;
        #ifdef USE_INSTANCING
          fordWp = instanceMatrix * fordWp;
          fordWn = mat3( instanceMatrix ) * fordWn;
        #endif
        fordWp = modelMatrix * fordWp;
        vFordWorldPos = fordWp.xyz;
        vFordWorldNormal = normalize( mat3( modelMatrix ) * fordWn );
        `,
      );

    const metalCommonGlsl = hasMetalWear
      ? /* glsl */ `
        uniform vec4 uFordMetalWear;
        uniform float uFordScratchScale;
        uniform vec3 uFordBareMetalTint;
        uniform vec3 uFordRustTint;
        uniform float uFordMetalInteriorOnly;
        float fordScratchField(vec3 p) {
          float s1 = fordNoise3(vec3(p.x * 3.8 + p.z * 1.15, p.y * 0.44, p.z * 3.8 - p.x * 1.15));
          float s2 = fordNoise3(vec3(p.x * 0.46, p.y * 4.1 + p.x * 1.35, p.z * 4.1));
          float s3 = fordNoise3(vec3(p.x * 4.4 - p.y * 1.55, p.y * 4.4 + p.z * 1.25, p.z * 0.48));
          float r1 = pow(clamp(1.0 - abs(s1 * 2.0 - 1.0), 0.0, 1.0), 6.2);
          float r2 = pow(clamp(1.0 - abs(s2 * 2.0 - 1.0), 0.0, 1.0), 6.2);
          float r3 = pow(clamp(1.0 - abs(s3 * 2.0 - 1.0), 0.0, 1.0), 7.2);
          return clamp(max(max(r1, r2 * 0.92), r3 * 0.86), 0.0, 1.0);
        }
        `
      : '';

    const metalColorGlsl = hasMetalWear
      ? /* glsl */ `
        // Procedural Metallic Interior Edge & Corner PBR Weathering (Micro-Scratches, Dust & Rust Wear)
        float fordEdgeMask = 0.0;
        float fordScratchMask = 0.0;
        float fordDustMask = 0.0;
        float fordRustMask = 0.0;
        float inInteriorEnv = step(abs(vFordWorldPos.x), 55.4) * step(abs(vFordWorldPos.z), 55.4) * step(vFordWorldPos.y, 13.8);
        float wearEnvMask = mix(1.0, inInteriorEnv, uFordMetalInteriorOnly);
        if (wearEnvMask > 0.5) {
          vec3 dNdx = dFdx(fordNW);
          vec3 dNdy = dFdy(fordNW);
          vec3 dPdx = dFdx(vFordWorldPos);
          vec3 dPdy = dFdy(vFordWorldPos);
          float dpLen = max(length(dPdx) + length(dPdy), 0.004);
          float absCurv = clamp((length(dNdx) + length(dNdy)) / dpLen, 0.0, 18.0);
          float signedCurv = clamp(
            dot(dNdx, dPdx) / max(dot(dPdx, dPdx), 0.00004) +
            dot(dNdy, dPdy) / max(dot(dPdy, dPdy), 0.00004),
            -18.0, 18.0
          );

          // Detect beveled chamfers, rounded edges & 3-way corners without washing out smooth cylinders
          vec3 absN = abs(fordNW);
          float maxAxis = max(absN.x, max(absN.y, absN.z));
          float bevelBand = smoothstep(0.95, 0.72, maxAxis);
          float cornerPeak = smoothstep(0.84, 0.54, maxAxis);

          // Dampen uniform high-curvature saturation on thin pipes/handrails while preserving sharp bevels
          float curvBand = smoothstep(0.85, 5.2, max(signedCurv, 0.0)) * (1.0 - 0.58 * smoothstep(9.0, 16.5, absCurv));
          float convexEdge = clamp(
            curvBand * 0.78 +
            smoothstep(1.4, 6.2, absCurv) * (1.0 - 0.52 * smoothstep(9.0, 16.5, absCurv)) * 0.34 +
            bevelBand * 0.32 +
            cornerPeak * 0.34,
            0.0, 1.0
          );
          float concaveCorner = clamp(
            smoothstep(0.45, 4.8, max(-signedCurv, 0.0)) * 0.92 +
            smoothstep(1.3, 6.0, absCurv) * (1.0 - smoothstep(0.25, 1.8, signedCurv)) * 0.44,
            0.0, 1.0
          );

          // 1. Organic patchy bare-metal edge chipping along beveled rims & corners
          float chipMacro = fordFbm(vFordWorldPos * (uFordScratchScale * 1.15) + vec3(4.2, 1.7, 8.9));
          float chipMicro = fordNoise3(vFordWorldPos * (uFordScratchScale * 4.6) + vec3(1.1, 8.3, 2.7));
          float chipMask = smoothstep(0.42, 0.78, chipMacro * 0.65 + chipMicro * 0.35);
          fordEdgeMask = clamp(
            smoothstep(0.28, 0.74, convexEdge * (0.38 + 0.92 * chipMask)) * uFordMetalWear.x,
            0.0, 0.85
          );

          // 2. Anisotropic hairline micro-scratches concentrated on edges & high-touch zones
          float reachBias = 0.56 + 0.44 * (1.0 - smoothstep(0.35, 3.2, vFordWorldPos.y));
          float scratchVal = fordScratchField(vFordWorldPos * (uFordScratchScale * 1.85));
          float scratchPatch = fordFbm(vFordWorldPos * (uFordScratchScale * 0.72) + vec3(13.1, 2.7, 5.4));
          fordScratchMask = clamp(
            scratchVal * smoothstep(0.30, 0.72, scratchPatch) * (0.36 + 0.86 * convexEdge) * reachBias * uFordMetalWear.y,
            0.0, 0.88
          );

          // 3. Settled industrial shop dust in concave corners, upward ledges & vertical lower splash bands
          float dustMacro = fordFbm(vFordWorldPos * 1.35 + vec3(7.4, 2.2, 11.8));
          float dustFine = fordNoise3(vFordWorldPos * 5.6 + vec3(1.9, 6.3, 3.1));
          float upCatch = smoothstep(0.32, 0.94, fordNW.y) * (0.28 + 0.72 * smoothstep(0.65, 4.4, vFordWorldPos.y));
          float lowSplash = (1.0 - smoothstep(0.0, 0.92, vFordWorldPos.y)) * (0.22 + 0.78 * (1.0 - abs(fordNW.y)));
          float dustGeo = clamp(upCatch * 0.72 + concaveCorner * 0.74 + cornerPeak * 0.22 + lowSplash * 0.52, 0.0, 1.0);
          fordDustMask = clamp(
            dustGeo * smoothstep(0.28, 0.76, dustMacro * 0.72 + dustFine * 0.28) * uFordMetalWear.z,
            0.0, 0.72
          );

          // 4. Ferric-oxide / patina rust wear concentrated in crevices, lower vertical joints & chipped edges
          float rustMacro = fordFbm(vec3(vFordWorldPos.x * 1.8, vFordWorldPos.y * 0.95, vFordWorldPos.z * 1.8) + vec3(19.3, 4.1, 8.2));
          float rustMicro = fordNoise3(vFordWorldPos * 7.8 + vec3(3.3, 9.1, 2.4));
          float rustField = rustMacro * 0.66 + rustMicro * 0.34;
          float lowerMoisture = (1.0 - smoothstep(0.04, 1.55, vFordWorldPos.y)) * (0.26 + 0.74 * (1.0 - abs(fordNW.y)));
          float rustGeo = clamp(concaveCorner * 0.88 + convexEdge * 0.48 + cornerPeak * 0.34 + lowerMoisture * 0.64, 0.0, 1.0);
          fordRustMask = clamp(
            smoothstep(0.45, 0.82, rustGeo * (0.50 + 0.86 * rustField)) * uFordMetalWear.w,
            0.0, 0.82
          );

          // Albedo blending: exposed edge alloy -> bright micro-scratches -> multi-tone rust oxide -> settled shop dust
          diffuseColor.rgb = mix(diffuseColor.rgb, uFordBareMetalTint, fordEdgeMask * 0.54);
          diffuseColor.rgb = mix(diffuseColor.rgb, uFordBareMetalTint * 1.15, fordScratchMask * 0.66);
          vec3 rustColor = mix(uFordRustTint * 1.22, uFordRustTint * 0.54, smoothstep(0.22, 0.74, fordRustMask));
          diffuseColor.rgb = mix(diffuseColor.rgb, rustColor, fordRustMask * 0.82);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.45, 0.44, 0.41), fordDustMask * 0.46);
        }
        `
      : '';

    const metalRoughGlsl = hasMetalWear
      ? /* glsl */ `
        roughnessFactor = mix(roughnessFactor, 0.24, fordEdgeMask * 0.74);
        roughnessFactor = mix(roughnessFactor, 0.14, fordScratchMask * 0.84);
        roughnessFactor = mix(roughnessFactor, 0.91, fordRustMask * 0.88);
        roughnessFactor = mix(roughnessFactor, 0.92, fordDustMask * 0.82);
        roughnessFactor = clamp(roughnessFactor, 0.08, 0.98);
        `
      : '';

    const metalMetalnessGlsl = hasMetalWear
      ? /* glsl */ `
        float exposedMetal = clamp(fordEdgeMask * 0.74 + fordScratchMask * 0.86, 0.0, 1.0);
        metalnessFactor = mix(metalnessFactor, 0.92, exposedMetal);
        metalnessFactor = mix(metalnessFactor, 0.06, fordRustMask * 0.92);
        metalnessFactor = mix(metalnessFactor, 0.08, fordDustMask * 0.84);
        metalnessFactor = clamp(metalnessFactor, 0.02, 0.98);
        `
      : '';

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uFordNoiseScale;
        uniform float uFordMacroVar;
        uniform float uFordRoughVar;
        uniform float uFordGroundAo;
        uniform float uFordExtPatina;
        uniform float uFordSootHeight;
        uniform float uFordOilPuddles;
        uniform float uFordInteriorAo;
        uniform float uFordHighBayPools;
        varying vec3 vFordWorldPos;
        varying vec3 vFordWorldNormal;

        float fordHash31(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.yzx + 33.33);
          return fract((p.x + p.y) * p.z);
        }
        float fordNoise3(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(
              mix(fordHash31(i + vec3(0.0, 0.0, 0.0)), fordHash31(i + vec3(1.0, 0.0, 0.0)), f.x),
              mix(fordHash31(i + vec3(0.0, 1.0, 0.0)), fordHash31(i + vec3(1.0, 1.0, 0.0)), f.x),
              f.y
            ),
            mix(
              mix(fordHash31(i + vec3(0.0, 0.0, 1.0)), fordHash31(i + vec3(1.0, 0.0, 1.0)), f.x),
              mix(fordHash31(i + vec3(0.0, 1.0, 1.0)), fordHash31(i + vec3(1.0, 1.0, 1.0)), f.x),
              f.y
            ),
            f.z
          );
        }
        float fordFbm(vec3 p) {
          return 0.62 * fordNoise3(p) + 0.38 * fordNoise3(p * 2.13 + vec3(11.3, 27.1, 5.7));
        }
        ${metalCommonGlsl}
        `,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
        #include <color_fragment>
        vec3 fordNW = normalize(vFordWorldNormal);
        float fordMacro = fordFbm(vFordWorldPos * uFordNoiseScale);
        float fordFine = fordNoise3(vFordWorldPos * (uFordNoiseScale * 3.8) + vec3(2.4, 5.1, 1.3));
        float fordTone = 1.0 + (fordMacro - 0.5) * uFordMacroVar + (fordFine - 0.5) * (uFordMacroVar * 0.42);

        float fordSoffit = mix(1.0, 0.74, smoothstep(-0.10, -0.82, fordNW.y));
        float fordUpLift = 1.0 + 0.04 * smoothstep(0.35, 0.92, fordNW.y);
        float fordAo = 1.0 - uFordGroundAo * (1.0 - smoothstep(-0.04, 0.95, vFordWorldPos.y));

        if (uFordExtPatina > 0.001) {
          float streak = fordNoise3(vec3(vFordWorldPos.x * 1.15, vFordWorldPos.y * 0.16, vFordWorldPos.z * 1.15));
          float topWeather = smoothstep(9.5, 11.4, vFordWorldPos.y) * smoothstep(13.8, 11.8, vFordWorldPos.y);
          float splashBand = 1.0 - smoothstep(0.0, 1.35, vFordWorldPos.y);
          float soot = uFordSootHeight > 0.1 ? smoothstep(15.0, uFordSootHeight, vFordWorldPos.y) * 0.45 : 0.0;
          float grime = (topWeather * 0.58 + splashBand * 0.62 + soot) * (0.45 + 0.55 * streak);
          fordAo *= (1.0 - uFordExtPatina * grime);
        }

        if (uFordInteriorAo > 0.001) {
          float inPlant = step(abs(vFordWorldPos.x), 55.4) * step(abs(vFordWorldPos.z), 55.4) * step(vFordWorldPos.y, 13.6);
          if (inPlant > 0.5) {
            // East Catwalk Mezzanine underside ambient shadow pocket (X = 24.4..39.8, |Z| < 32.5, Y < 5.35)
            float mezX = smoothstep(23.2, 26.2, vFordWorldPos.x) * smoothstep(41.2, 38.2, vFordWorldPos.x);
            float mezZ = smoothstep(34.5, 30.8, abs(vFordWorldPos.z));
            float mezY = smoothstep(5.55, 4.4, vFordWorldPos.y);
            float mezShadow = mezX * mezZ * mezY;
            fordAo *= (1.0 - uFordInteriorAo * 0.34 * mezShadow);

            // Moving Skillet curb & conveyor flank contact crevice AO (|X| around 8.0 +/- 3.05)
            float dSkilletEdge = abs(abs(abs(vFordWorldPos.x) - 8.0) - 3.05);
            float skilletCrevice = (1.0 - smoothstep(0.0, 0.95, dSkilletEdge)) *
                                   (1.0 - smoothstep(0.0, 0.45, vFordWorldPos.y)) *
                                   smoothstep(52.5, 50.5, abs(vFordWorldPos.z));
            fordAo *= (1.0 - uFordInteriorAo * 0.24 * skilletCrevice);

            // Interior perimeter wall-to-floor dado corner contact AO
            float wallProx = max(smoothstep(51.8, 54.6, abs(vFordWorldPos.x)), smoothstep(51.8, 54.6, abs(vFordWorldPos.z)));
            float wallCorner = wallProx * (1.0 - smoothstep(0.0, 0.85, vFordWorldPos.y));
            fordAo *= (1.0 - uFordInteriorAo * 0.26 * wallCorner);

            // Ceiling truss cavity ambient depth above 9.8m so high-bay LEDs read with punchy contrast
            float ceilingCavity = smoothstep(9.8, 12.9, vFordWorldPos.y);
            fordAo *= (1.0 - uFordInteriorAo * 0.24 * ceilingCavity);

            // Authentic Detroit factory floor-level kick-scuff & dust patina on vertical surfaces (Y < 0.72m)
            float isVert = 1.0 - abs(fordNW.y);
            float kickBand = (1.0 - smoothstep(0.02, 0.72, vFordWorldPos.y)) * isVert;
            float scuffNoise = fordFbm(vFordWorldPos * 2.4 + vec3(3.1, 0.0, 7.4));
            float kickGrime = kickBand * (0.45 + 0.55 * scuffNoise);
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.76, 0.74, 0.71), uFordInteriorAo * 0.42 * kickGrime);

            // Subtle settled factory dust on upward-facing overhead steel beams & HVAC ducts (Y > 2.2m)
            float topDust = smoothstep(0.65, 0.96, fordNW.y) * smoothstep(2.0, 5.2, vFordWorldPos.y);
            float dustPatch = fordFbm(vFordWorldPos * 0.65 + vec3(9.2, 1.4, 4.3));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.32, 0.34, 0.36), uFordInteriorAo * 0.16 * topDust * dustPatch);
          }
        }

        float fordPoolMult = 1.0;
        if (uFordHighBayPools > 0.001 && fordNW.y > 0.62 && vFordWorldPos.y < 0.35) {
          float inHall = step(abs(vFordWorldPos.x), 54.8) * step(abs(vFordWorldPos.z), 54.8);
          if (inHall > 0.5) {
            // 3 central high-bay LED rows (X = -11.5, 0, +11.5) & outer bays (+/-36) spaced along Z
            float dRowC = min(abs(vFordWorldPos.x), abs(abs(vFordWorldPos.x) - 11.5));
            float dRowO = abs(abs(vFordWorldPos.x) - 36.0);
            float zCycleC = abs(mod(vFordWorldPos.z + 8.5, 17.0) - 8.5);
            float zCycleO = abs(mod(vFordWorldPos.z + 10.0, 20.0) - 10.0);
            float poolC = exp(-(dRowC * dRowC * 0.022 + zCycleC * zCycleC * 0.014));
            float poolO = exp(-(dRowO * dRowO * 0.018 + zCycleO * zCycleO * 0.012)) * 0.82;
            // Bright high-CRI Quality Light Tunnel spill inside Z = -49.5..-35.5
            float qtZ = smoothstep(-50.5, -48.5, vFordWorldPos.z) * smoothstep(-34.2, -36.5, vFordWorldPos.z);
            float qtX = smoothstep(3.5, 2.4, abs(abs(vFordWorldPos.x) - 8.0));
            float poolQt = qtZ * qtX;
            float pool = clamp(max(max(poolC, poolO), poolQt * 1.15), 0.0, 1.15);
            fordPoolMult = mix(1.0, mix(0.88, 1.16, pool), uFordHighBayPools);
          }
        }

        diffuseColor.rgb *= clamp(fordTone * fordSoffit * fordUpLift * fordAo * fordPoolMult, 0.42, 1.18);
        ${metalColorGlsl}
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `
        #include <roughnessmap_fragment>
        float fordRoughMod = (fordFbm(vFordWorldPos * (uFordNoiseScale * 1.35) + vec3(6.2)) - 0.5) * uFordRoughVar;
        roughnessFactor = clamp(roughnessFactor + fordRoughMod, 0.08, 0.98);
        if (uFordInteriorAo > 0.001 && fordNW.y > 0.65 && vFordWorldPos.y > 2.0) {
          // Dust on top of beams/ducts slightly raises roughness
          float dustR = smoothstep(2.0, 5.2, vFordWorldPos.y) * fordFbm(vFordWorldPos * 0.65 + vec3(9.2, 1.4, 4.3));
          roughnessFactor = clamp(roughnessFactor + uFordInteriorAo * 0.14 * dustR, 0.08, 0.98);
        }
        ${metalRoughGlsl}
        if (uFordOilPuddles > 0.001 && fordNW.y > 0.65) {
          float aisleLane = exp(-pow(abs(vFordWorldPos.x) * 0.48, 2.0)) * 0.52 +
                            exp(-pow((abs(vFordWorldPos.x) - 21.5) * 0.55, 2.0)) * 0.48 +
                            exp(-pow((abs(vFordWorldPos.x) - 15.2) * 0.65, 2.0)) * 0.36;
          float trackBand = aisleLane + fordFbm(vec3(vFordWorldPos.x * 0.14, 0.0, vFordWorldPos.z * 0.08)) * 0.85;
          float sheen = smoothstep(0.46, 0.88, trackBand);
          roughnessFactor = mix(roughnessFactor, 0.13, sheen * uFordOilPuddles);
          diffuseColor.rgb *= mix(1.0, 0.88, sheen * uFordOilPuddles * 0.55);
        }
        `,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        /* glsl */ `
        #include <metalnessmap_fragment>
        ${metalMetalnessGlsl}
        `,
      );
  };
  return mat;
}

export function createFordPlantMaterials(
  tex: FordPlantTextureSet,
  isSoftwareGl: boolean,
): FordPlantMaterials {
  const all: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    all.push(m);
    return m;
  };

  const kilnBrick = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_KilnBrick',
      color: 0xc9bdb3,
      map: tex.brickAlbedo,
      normalMap: tex.brickNormal,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughnessMap: tex.brickRoughness,
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.42,
    }),
  );

  const limestone = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_LimestoneTrim',
      color: 0xd8d0c4,
      map: tex.limestoneAlbedo,
      normalMap: tex.limestoneNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.86,
      metalness: 0.02,
      envMapIntensity: 0.5,
    }),
  );

  const epoxyFloor = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_EpoxyAssemblyFloor',
      color: 0xb6bec8,
      map: tex.epoxyFloorAlbedo,
      normalMap: tex.epoxyFloorNormal,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: tex.epoxyFloorRoughness,
      roughness: 0.24,
      metalness: 0.08,
      clearcoat: isSoftwareGl ? 0.14 : 0.62,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1.42,
    }),
  );

  const corrugatedMetal = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_CorrugatedGalvalume',
      color: 0xb8c2cd,
      map: tex.corrugatedAlbedo,
      normalMap: tex.corrugatedNormal,
      normalScale: new THREE.Vector2(0.98, 0.98),
      roughnessMap: tex.corrugatedRoughness,
      roughness: 0.58,
      metalness: 0.65,
      envMapIntensity: 1.05,
    }),
  );

  const diamondPlate = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_DiamondPlateSteel',
      color: 0x9ea8b4,
      map: tex.diamondPlateAlbedo,
      normalMap: tex.diamondPlateNormal,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: tex.diamondPlateRoughness,
      roughness: 0.38,
      metalness: 0.82,
      envMapIntensity: 1.25,
    }),
  );

  // Classic Ford Dearborn slate-blue/charcoal structural I-beam paint
  const structuralSteel = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_KahnStructuralSteel',
      color: 0x223040,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughnessMap: tex.brushedMetalRoughness,
      roughness: 0.42,
      metalness: 0.74,
      envMapIntensity: 1.15,
    }),
  );

  const trussSteelLight = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_CeilingTrussSteel',
      color: 0x3b4a5c,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.36, 0.36),
      roughnessMap: tex.brushedMetalRoughness,
      roughness: 0.46,
      metalness: 0.68,
      envMapIntensity: 1.04,
    }),
  );

  const conduitGalvanized = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_MEP_ConduitGalvanized',
      color: 0x98a2ac,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.34, 0.34),
      roughnessMap: tex.brushedMetalRoughness,
      roughness: 0.32,
      metalness: 0.86,
      envMapIntensity: 1.32,
    }),
  );

  const firePipeRed = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_FireSuppressionMain',
      color: 0x8d1818,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughnessMap: tex.brushedMetalRoughness,
      roughness: 0.28,
      metalness: 0.42,
      envMapIntensity: 1.15,
    }),
  );

  const hvacDuct = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_SpiralHVACDuct',
      color: 0xa6b0ba,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.34, 0.34),
      roughnessMap: tex.brushedMetalRoughness,
      roughness: 0.34,
      metalness: 0.84,
      envMapIntensity: 1.3,
    }),
  );

  const chromeHardware = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_ChromeHardware',
      color: 0xe2eaf2,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.14, 0.14),
      roughnessMap: tex.brushedMetalRoughness,
      roughness: 0.16,
      metalness: 0.94,
      envMapIntensity: 1.5,
    }),
  );

  const robotYellow = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_FANUCRobotYellow',
      color: 0xd4850c,
      normalMap: tex.powderCoatNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughnessMap: tex.powderCoatRoughness,
      roughness: 0.28,
      metalness: 0.3,
      clearcoat: isSoftwareGl ? 0.14 : 0.72,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.24,
    }),
  );

  const safetyYellow = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_SafetyRailYellow',
      color: 0xc49014,
      normalMap: tex.powderCoatNormal,
      normalScale: new THREE.Vector2(0.34, 0.34),
      roughnessMap: tex.powderCoatRoughness,
      roughness: 0.4,
      metalness: 0.24,
      envMapIntensity: 0.96,
    }),
  );

  const kahnGlassUniforms = {
    uKgSkyZenith: { value: new THREE.Color(0x26548f) },
    uKgSkyHorizon: { value: new THREE.Color(0xd0dfec) },
    uKgSunColor: { value: new THREE.Color(0xfff5e0) },
    uKgSunDir: { value: new THREE.Vector3(0.46, 0.62, 0.63).normalize() },
    uKgNightGlow: { value: 0.0 },
    uKgSunsetGlow: { value: 0.0 },
    uKgHighBayMult: { value: 1.0 },
  };

  const kahnWindowGlass = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_KahnCurtainGlass',
      color: 0xeaf0f6,
      map: tex.kahnGlassMap,
      emissive: 0xd8e8f8,
      emissiveMap: tex.kahnGlassMap,
      emissiveIntensity: 0.68,
      roughness: 0.14,
      metalness: 0.34,
      envMapIntensity: 1.38,
    }),
  );
  kahnWindowGlass.customProgramCacheKey = () => 'ford_rouge_kahn_glass_v2';
  kahnWindowGlass.onBeforeCompile = (shader) => {
    shader.uniforms.uKgSkyZenith = kahnGlassUniforms.uKgSkyZenith;
    shader.uniforms.uKgSkyHorizon = kahnGlassUniforms.uKgSkyHorizon;
    shader.uniforms.uKgSunColor = kahnGlassUniforms.uKgSunColor;
    shader.uniforms.uKgSunDir = kahnGlassUniforms.uKgSunDir;
    shader.uniforms.uKgNightGlow = kahnGlassUniforms.uKgNightGlow;
    shader.uniforms.uKgSunsetGlow = kahnGlassUniforms.uKgSunsetGlow;
    shader.uniforms.uKgHighBayMult = kahnGlassUniforms.uKgHighBayMult;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vKgWorldPos;
        varying vec3 vKgWorldNormal;
        `,
      )
      .replace(
        '#include <worldpos_vertex>',
        /* glsl */ `
        #include <worldpos_vertex>
        vec4 kgWp = vec4( transformed, 1.0 );
        vec3 kgWn = objectNormal;
        #ifdef USE_INSTANCING
          kgWp = instanceMatrix * kgWp;
          kgWn = mat3( instanceMatrix ) * kgWn;
        #endif
        kgWp = modelMatrix * kgWp;
        vKgWorldPos = kgWp.xyz;
        vKgWorldNormal = normalize( mat3( modelMatrix ) * kgWn );
        `,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform vec3 uKgSkyZenith;
        uniform vec3 uKgSkyHorizon;
        uniform vec3 uKgSunColor;
        uniform vec3 uKgSunDir;
        uniform float uKgNightGlow;
        uniform float uKgSunsetGlow;
        uniform float uKgHighBayMult;
        varying vec3 vKgWorldPos;
        varying vec3 vKgWorldNormal;
        `,
      )
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `
        #include <emissivemap_fragment>
        float kgIsPane = smoothstep(0.08, 0.22, dot(diffuseColor.rgb, vec3(0.3333)));
        vec3 kgN = normalize(vKgWorldNormal);
        if (!gl_FrontFacing) kgN = -kgN;
        vec3 kgV = normalize(cameraPosition - vKgWorldPos);
        float kgNdotV = clamp(abs(dot(kgN, kgV)), 0.0, 1.0);
        float kgFresnel = 0.16 + 0.80 * pow(1.0 - kgNdotV, 2.75);

        bool kgCamInside = abs(cameraPosition.x) < 54.2 && abs(cameraPosition.z) < 54.2 && cameraPosition.y < 15.6;

        if (kgIsPane > 0.02) {
          if (kgCamInside) {
            float hFrac = clamp((vKgWorldPos.y - 1.5) / 14.0, 0.0, 1.0);
            vec3 skyOut = mix(uKgSkyHorizon, uKgSkyZenith, hFrac * 0.72);
            // Soft exterior Michigan cumulus cloud streaks visible through clear daylight clerestories
            float cWave = sin(vKgWorldPos.x * 0.14 + vKgWorldPos.z * 0.11 + hFrac * 3.2)
              * cos(vKgWorldPos.z * 0.13 - vKgWorldPos.x * 0.09);
            float cMask = smoothstep(0.18, 0.78, cWave * 0.5 + 0.5) * smoothstep(0.24, 0.58, hFrac);
            vec3 cloudCol = mix(vec3(0.86, 0.91, 0.97), uKgSunColor * 0.92, uKgSunsetGlow);
            cloudCol = mix(cloudCol, vec3(0.10, 0.14, 0.22), uKgNightGlow);
            skyOut = mix(skyOut, cloudCol, cMask * 0.34);
            // Subtle distant campus treeline / industrial horizon band along lower window sash
            float horizonSil = 1.0 - smoothstep(0.08, 0.22, hFrac);
            vec3 silCol = mix(vec3(0.18, 0.24, 0.29), vec3(0.04, 0.06, 0.09), uKgNightGlow);
            skyOut = mix(skyOut, silCol, horizonSil * 0.45);
            float dayGain = mix(0.46, 0.10, uKgNightGlow);
            totalEmissiveRadiance = skyOut * dayGain * kgIsPane * mix(0.88, 1.12, uKgSunsetGlow);
            diffuseColor.rgb *= mix(0.28, 0.14, uKgNightGlow);
          } else {
            vec3 kgR = reflect(-kgV, kgN);
            float rY = clamp(kgR.y, -0.35, 1.0);
            vec3 reflSky = rY >= 0.0
              ? mix(uKgSkyHorizon, uKgSkyZenith, smoothstep(0.0, 0.62, rY))
              : mix(uKgSkyHorizon * 0.62, vec3(0.06, 0.08, 0.10), smoothstep(0.0, -0.35, rY));

            // Reflected Michigan cumulus cloud streaks across the steel-sash curtain glass
            vec2 cUv = kgR.xz / (max(kgR.y, 0.08) + 0.25) * 1.45 + vKgWorldPos.xz * 0.004;
            float cloudW = sin(cUv.x * 2.1 + sin(cUv.y * 1.7)) * cos(cUv.y * 2.4 - cos(cUv.x * 1.5));
            float cloudMask = smoothstep(0.15, 0.78, cloudW * 0.5 + 0.5) * smoothstep(0.02, 0.28, rY);
            vec3 cloudCol = mix(vec3(0.95, 0.97, 1.0), uKgSunColor * 1.12, uKgSunsetGlow);
            cloudCol = mix(cloudCol, vec3(0.10, 0.14, 0.22), uKgNightGlow);
            reflSky = mix(reflSky, cloudCol, cloudMask * 0.42);

            // Warm solar reflection glint across glass planes
            float sunRefl = pow(max(dot(kgR, normalize(uKgSunDir)), 0.0), 26.0);
            reflSky += uKgSunColor * sunRefl * mix(0.55, 1.15, uKgSunsetGlow) * (1.0 - uKgNightGlow * 0.85);

            // Procedural 3D parallax interior factory room depth (columns, trusses, glowing high-bay LED rows)
            vec3 intPos = vKgWorldPos - kgV * 6.5;
            float colBay = abs(fract((intPos.x + intPos.z) * 0.108) - 0.5);
            float colSilhouette = smoothstep(0.04, 0.09, colBay);
            float trussBand = 1.0 - 0.58 * smoothstep(9.6, 10.6, vKgWorldPos.y) * smoothstep(12.8, 11.8, vKgWorldPos.y);
            float ledRows = smoothstep(0.72, 0.96, sin(intPos.x * 0.68) * sin(intPos.z * 0.52) * 0.5 + 0.5)
              * smoothstep(7.2, 11.2, vKgWorldPos.y);
            float floorBounce = smoothstep(5.8, 1.8, vKgWorldPos.y);

            vec3 interiorCool = vec3(0.54, 0.72, 0.92) * (0.42 + 0.85 * ledRows);
            vec3 interiorWarm = vec3(0.96, 0.68, 0.38) * (0.28 + 0.55 * floorBounce);
            vec3 interiorCol = (interiorCool + interiorWarm) * colSilhouette * trussBand;

            float interiorStrength = (0.15 + 0.38 * uKgSunsetGlow + 0.98 * uKgNightGlow) * clamp(uKgHighBayMult, 0.5, 1.5);
            float skyReflGain = mix(0.84, 0.32, uKgNightGlow);

            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.09, 0.13), 0.82 * kgIsPane);
            vec3 glassRadiance = reflSky * kgFresnel * skyReflGain + interiorCol * (1.0 - kgFresnel * 0.56) * interiorStrength;
            totalEmissiveRadiance = glassRadiance * kgIsPane;
          }
        } else {
          totalEmissiveRadiance = vec3(0.0);
          diffuseColor.rgb *= 0.72;
        }
        `,
      );
  };

  const controlRoomGlass = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_ControlBoothGlass',
      color: 0x9ec5dc,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 0.26,
      clearcoat: isSoftwareGl ? 0 : 0.9,
      clearcoatRoughness: 0.08,
      depthWrite: false,
      envMapIntensity: 1.6,
    }),
  );

  const livingRoof = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_LivingSedumRoof',
      color: 0xdce8d5,
      map: tex.livingRoofAlbedo,
      normalMap: tex.livingRoofNormal,
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.45,
    }),
  );

  const asphaltDrive = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_MillerRdAsphalt',
      color: 0xd9dee5,
      map: tex.asphaltAlbedo,
      normalMap: tex.asphaltNormal,
      normalScale: new THREE.Vector2(0.52, 0.52),
      roughnessMap: tex.asphaltRoughness,
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.72,
    }),
  );

  const concreteSidewalk = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_ConcreteApron',
      color: 0xffffff,
      map: tex.concreteApronAlbedo,
      normalMap: tex.concreteApronNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.86,
      metalness: 0.02,
      envMapIntensity: 0.56,
    }),
  );

  const safetyTape = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_OSHATape',
      color: 0xdad6cc,
      map: tex.safetyTapeMap,
      roughness: 0.44,
      metalness: 0.06,
      envMapIntensity: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  const skilletDeckMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_SkilletWoodSteelDeck',
      color: 0x323942,
      map: tex.diamondPlateAlbedo,
      normalMap: tex.diamondPlateNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: tex.diamondPlateRoughness,
      roughness: 0.46,
      metalness: 0.56,
      envMapIntensity: 0.98,
    }),
  );

  const skilletWoodDeck = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_DearbornOakSkilletDeck',
      color: 0xd4c6b2,
      map: tex.skilletWoodAlbedo,
      normalMap: tex.skilletWoodNormal,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughnessMap: tex.skilletWoodRoughness,
      roughness: 0.54,
      metalness: 0.1,
      envMapIntensity: 0.8,
    }),
  );

  const safetyMeshFence = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_SafetyWireMesh',
      color: 0xd0d7e0,
      map: tex.wireMeshMap,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.44,
      metalness: 0.68,
      envMapIntensity: 0.92,
    }),
  );

  const plcCabinetGray = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_PLC_NEMACabinet',
      color: 0x9aa4af,
      normalMap: tex.powderCoatNormal,
      normalScale: new THREE.Vector2(0.38, 0.38),
      roughnessMap: tex.powderCoatRoughness,
      roughness: 0.42,
      metalness: 0.36,
      envMapIntensity: 1.02,
    }),
  );

  const craneYellow = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_BridgeCraneYellow',
      color: 0xb4780d,
      normalMap: tex.powderCoatNormal,
      normalScale: new THREE.Vector2(0.36, 0.36),
      roughnessMap: tex.powderCoatRoughness,
      roughness: 0.4,
      metalness: 0.34,
      envMapIntensity: 1.0,
    }),
  );

  const pneumaticOrange = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_PneumaticHoseOrange',
      color: 0xd94e0c,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.24, 0.24),
      roughnessMap: tex.rubberRoughness,
      roughness: 0.48,
      metalness: 0.08,
      envMapIntensity: 0.82,
    }),
  );

  const pneumaticBlue = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_PneumaticHoseBlue',
      color: 0x0374b5,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.24, 0.24),
      roughnessMap: tex.rubberRoughness,
      roughness: 0.48,
      metalness: 0.08,
      envMapIntensity: 0.82,
    }),
  );

  const copperBusbar = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_CopperBusbar',
      color: 0xc8743c,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughnessMap: tex.brushedMetalRoughness,
      roughness: 0.28,
      metalness: 0.88,
      envMapIntensity: 1.28,
    }),
  );

  const evBatterySilver = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_EVBatteryTrayAluminum',
      color: 0x9aa6b4,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.36, 0.36),
      roughnessMap: tex.brushedMetalRoughness,
      roughness: 0.34,
      metalness: 0.8,
      envMapIntensity: 1.18,
    }),
  );

  const brakeDiscSteel = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_MachinedBrakeRotor',
      color: 0x8a929c,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.38, 0.38),
      roughnessMap: tex.brushedMetalRoughness,
      roughness: 0.32,
      metalness: 0.86,
      envMapIntensity: 1.18,
    }),
  );

  const floorGrateMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_FloorDrainageGrate',
      color: 0xffffff,
      map: tex.floorGrateAlbedo,
      normalMap: tex.floorGrateNormal,
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughness: 0.46,
      metalness: 0.74,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      envMapIntensity: 0.92,
    }),
  );

  const rollDoorMetal = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_ShippingRollDoor',
      color: 0x8c97a6,
      map: tex.corrugatedAlbedo,
      normalMap: tex.corrugatedNormal,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughness: 0.46,
      metalness: 0.56,
      envMapIntensity: 0.88,
    }),
  );

  // --- Automotive Truck Paints & Trim (Showroom Wet Clearcoat Lacquer & Micro-Flake Sheen) ---
  const makeTruckPaint = (name: string, hex: number, metalness = 0.5) =>
    reg(
      new THREE.MeshPhysicalMaterial({
        name,
        color: hex,
        roughness: 0.16,
        metalness,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        clearcoatNormalMap: tex.carbonClearcoatNormal,
        clearcoatNormalScale: new THREE.Vector2(0.045, 0.045),
        envMapIntensity: 1.72,
      }),
    );

  const truckPaintBlue = makeTruckPaint('FordRouge_Truck_AtlasBlue', 0x144b96, 0.54);
  const truckPaintRed = makeTruckPaint('FordRouge_Truck_RapidRed', 0x991820, 0.52);
  const truckPaintGray = makeTruckPaint('FordRouge_Truck_CarbonizedGray', 0x4b5563, 0.58);
  const truckPaintWhite = makeTruckPaint('FordRouge_Truck_OxfordWhite', 0xedf1f6, 0.28);

  const truckPrimerEcoat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_BiwStampedAluminum',
      color: 0xffffff,
      map: tex.truckBiwAluminumAlbedo,
      normalMap: tex.truckBiwAluminumNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: tex.truckBiwAluminumRoughness,
      roughness: 0.42,
      metalness: 0.66,
      envMapIntensity: 1.28,
    }),
  );

  const truckGlass = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_Truck_TemperedGlass',
      color: 0x0b1824,
      roughness: 0.04,
      metalness: 0.22,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      side: THREE.DoubleSide,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 2.05,
    }),
  );

  const truckPrivacyGlass = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_Truck_RearPrivacyGlass',
      color: 0x040910,
      roughness: 0.035,
      metalness: 0.26,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      side: THREE.DoubleSide,
      clearcoat: 1.0,
      clearcoatRoughness: 0.025,
      envMapIntensity: 2.15,
    }),
  );

  const truckGlossBlackTrim = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_Truck_GlossBlackTrim',
      color: 0x0c0f15,
      roughness: 0.14,
      metalness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.65,
    }),
  );

  const fordOvalBadgeMat = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_Truck_FordOvalBadge',
      color: 0xffffff,
      map: tex.fordOvalBadgeMap,
      roughness: 0.14,
      metalness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.55,
    }),
  );

  const truckHoneycombGrilleMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_HoneycombGrille',
      color: 0xffffff,
      map: tex.truckHoneycombGrilleAlbedo,
      normalMap: tex.truckHoneycombGrilleNormal,
      normalScale: new THREE.Vector2(1.4, 1.4),
      roughness: 0.44,
      metalness: 0.34,
      envMapIntensity: 0.92,
    }),
  );

  const truckLicensePlateMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_LicensePlate',
      color: 0xffffff,
      map: tex.truckLicensePlateMap,
      roughness: 0.32,
      metalness: 0.22,
      envMapIntensity: 0.9,
    }),
  );

  const truckBedsideDecalMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_BedsideDecal',
      color: 0xffffff,
      map: tex.truckBedsideDecalMap,
      transparent: true,
      depthWrite: false,
      roughness: 0.3,
      metalness: 0.18,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const truckFenderBadgeMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_FenderBadge',
      color: 0xffffff,
      map: tex.truckFenderBadgeMap,
      roughness: 0.24,
      metalness: 0.72,
      envMapIntensity: 1.35,
    }),
  );

  const truckTailgateStampMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_TailgateStamp',
      color: 0xffffff,
      map: tex.truckTailgateStampMap,
      roughness: 0.26,
      metalness: 0.76,
      envMapIntensity: 1.38,
    }),
  );

  const truckBuildSheetMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_BuildSheet',
      color: 0xffffff,
      map: tex.truckBuildSheetMap,
      roughness: 0.76,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );

  const truckTireSidewallMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_TireSidewall',
      color: 0xffffff,
      map: tex.truckTireSidewallMap,
      transparent: true,
      alphaTest: 0.2,
      roughness: 0.84,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const truckBrakeRotorFaceMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_BrakeRotorFace',
      color: 0xffffff,
      map: tex.truckBrakeRotorMap,
      roughness: 0.3,
      metalness: 0.88,
      envMapIntensity: 1.25,
    }),
  );

  const truckSiliconeBlueMat = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_Truck_SiliconeCouplerBlue',
      color: 0x0d59b8,
      roughness: 0.24,
      metalness: 0.04,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
    }),
  );

  const truckFenderCoverMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_MechanicFenderCover',
      color: 0xffffff,
      map: tex.truckFenderCoverMap,
      normalMap: tex.fabricWeaveNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.72,
      metalness: 0.04,
    }),
  );

  const truckEngineCoverMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_EcoBoostEngineCover',
      color: 0xffffff,
      map: tex.truckEngineCoverMap,
      roughness: 0.34,
      metalness: 0.36,
      envMapIntensity: 1.15,
    }),
  );

  const truckLaserTargetMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_PerceptronLaserTarget',
      color: 0xffffff,
      map: tex.truckLaserTargetMap,
      roughness: 0.52,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const truckKeypadMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_SecuriCodeKeypad',
      color: 0xffffff,
      map: tex.truckKeypadMap,
      emissive: 0x9f1239,
      emissiveMap: tex.truckKeypadMap,
      emissiveIntensity: 0.55,
      roughness: 0.2,
      metalness: 0.12,
    }),
  );

  const truckTransitWrapMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_ProtectiveTransitWrap',
      color: 0xf4f7fb,
      roughness: 0.42,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  const truckHeadlampProjectorMat = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_Truck_HeadlampProjectorOptic',
      color: 0xdbeafe,
      emissive: 0x93c5fd,
      emissiveIntensity: 1.05,
      roughness: 0.05,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 2.2,
    }),
  );

  const tireRubber = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_TireRubber',
      color: 0x1d2026,
      normalMap: tex.tireTreadNormal,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: tex.rubberRoughness,
      roughness: 0.86,
      metalness: 0.04,
      envMapIntensity: 0.48,
    }),
  );

  const alloyRim = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_AlloyWheel',
      color: 0xcbd5e1,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.24, 0.24),
      roughnessMap: tex.brushedMetalRoughness,
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.38,
    }),
  );

  const chassisFrameBlack = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Truck_LadderFrame',
      color: 0x1d222b,
      normalMap: tex.powderCoatNormal,
      normalScale: new THREE.Vector2(0.38, 0.38),
      roughnessMap: tex.powderCoatRoughness,
      roughness: 0.54,
      metalness: 0.48,
      envMapIntensity: 0.82,
    }),
  );

  const headlampLed = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_TruckHeadlamp',
      color: 0xf8fafc,
      emissive: 0xe0f2fe,
      emissiveIntensity: 2.2,
      roughness: 0.14,
      metalness: 0.1,
    }),
  );

  const taillightRed = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_TruckTaillight',
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.6,
      roughness: 0.2,
      metalness: 0.08,
    }),
  );

  // --- Workers ---
  const vestHiVis = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_HiVisVest',
      color: 0x9cd82d,
      normalMap: tex.fabricWeaveNormal,
      normalScale: new THREE.Vector2(0.42, 0.42),
      emissive: 0x365314,
      emissiveIntensity: 0.14,
      roughness: 0.82,
      metalness: 0.0,
      envMapIntensity: 0.58,
    }),
  );
  const hardHatWhite = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_HardHatWhite',
      color: 0xe8edf2,
      roughness: 0.22,
      metalness: 0.06,
      envMapIntensity: 1.15,
    }),
  );
  const hardHatYellow = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_HardHatYellow',
      color: 0xe8b915,
      roughness: 0.22,
      metalness: 0.06,
      envMapIntensity: 1.15,
    }),
  );
  const workerNavy = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_FordNavy',
      color: 0x1c2f4d,
      normalMap: tex.fabricWeaveNormal,
      normalScale: new THREE.Vector2(0.38, 0.38),
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.5,
    }),
  );
  const workerDenim = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_WorkPants',
      color: 0x283647,
      normalMap: tex.fabricWeaveNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.44,
    }),
  );
  const skinToneA = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_SkinA',
      color: 0xc99678,
      roughness: 0.72,
      metalness: 0.0,
    }),
  );
  const skinToneB = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_SkinB',
      color: 0x7b4c34,
      roughness: 0.72,
      metalness: 0.0,
    }),
  );
  const hairDark = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_HairDark',
      color: 0x1e1a18,
      roughness: 0.88,
      metalness: 0.0,
    }),
  );
  const bootDark = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_SafetyBoots',
      color: 0x201d1b,
      normalMap: tex.rubberRoughness,
      normalScale: new THREE.Vector2(0.3, 0.3),
      roughnessMap: tex.rubberRoughness,
      roughness: 0.68,
      metalness: 0.08,
      envMapIntensity: 0.62,
    }),
  );

  // --- Signage & Emissives ---
  const makeSign = (name: string, map: THREE.CanvasTexture, emissive = 0.0) =>
    reg(
      new THREE.MeshStandardMaterial({
        name,
        color: 0xffffff,
        map,
        emissive: emissive > 0 ? 0xffffff : 0x000000,
        emissiveMap: emissive > 0 ? map : null,
        emissiveIntensity: emissive,
        roughness: 0.42,
        metalness: 0.08,
      }),
    );

  const fordPortalSignMat = makeSign('FordRouge_Emissive_PortalSign', tex.fordPortalSignMap, 0.95);
  const andonBoardMat = makeSign('FordRouge_Emissive_AndonBoard', tex.andonBoardMap, 1.35);
  const safetyPosterMat = makeSign('FordRouge_Sign_SafetyPoster', tex.safetyPosterMap, 0.0);
  const oeeMonitorMat = makeSign('FordRouge_Emissive_OEEMonitor', tex.oeeMonitorMap, 1.05);
  const shippingBaySignMat = makeSign('FordRouge_Sign_ShippingBay', tex.shippingBaySignMap, 0.0);
  const qualityPortalSignMat = makeSign('FordRouge_Emissive_QualityPortalSign', tex.qualityPortalSignMap, 1.15);
  const tourKioskMat = makeSign('FordRouge_Emissive_TourKiosk', tex.tourKioskMap, 0.72);
  const zoneSignMarriageMat = makeSign('FordRouge_Emissive_ZoneMarriage', tex.zoneSignMarriageMap, 0.82);
  const zoneSignGlassMat = makeSign('FordRouge_Emissive_ZoneGlass', tex.zoneSignGlassMap, 0.82);
  const zoneSignTrimMat = makeSign('FordRouge_Emissive_ZoneTrim', tex.zoneSignTrimMap, 0.82);
  const auditPassGateMat = makeSign('FordRouge_Emissive_AuditPassGate', tex.auditPassGateMap, 1.35);
  const catwalkBannerMat = makeSign('FordRouge_Emissive_CatwalkBanner', tex.catwalkBannerMap, 0.75);

  const tunnelWhiteReflector = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_QualityTunnelWhiteLiner',
      color: 0xd6dee8,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.12, 0.12),
      roughness: 0.58,
      metalness: 0.08,
      envMapIntensity: 0.96,
    }),
  );

  const wainscotSlate = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_InteriorWainscotSlate',
      color: 0x2f3c4c,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.24, 0.24),
      roughness: 0.48,
      metalness: 0.18,
      envMapIntensity: 0.82,
    }),
  );

  const toolChestRed = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_MechanicsToolChestRed',
      color: 0x99191b,
      normalMap: tex.brushedMetalNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughnessMap: tex.brushedMetalRoughness,
      roughness: 0.24,
      metalness: 0.42,
      clearcoat: isSoftwareGl ? 0.15 : 0.82,
      clearcoatRoughness: 0.11,
      envMapIntensity: 1.32,
    }),
  );

  const greenWalkwayMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_OSHA_GreenWalkway',
      color: 0xadb9b0,
      map: tex.greenWalkwayMap,
      normalMap: tex.epoxyFloorNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.32,
      metalness: 0.06,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      envMapIntensity: 1.08,
    }),
  );

  const floorStencilMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_FloorLaneStencil',
      color: 0xd8dde4,
      map: tex.floorStencilMap,
      transparent: true,
      alphaTest: 0.15,
      roughness: 0.48,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const columnBaySignMat = makeSign('FordRouge_Sign_ColumnBayPlaque', tex.columnBaySignMap, 0.18);
  const sqdcmBoardMat = makeSign('FordRouge_Sign_SQDCMTeamBoard', tex.sqdcmBoardMap, 0.12);
  const rollOutDoorSignMat = makeSign('FordRouge_Emissive_RollOutDoorSign', tex.rollOutDoorSignMap, 0.9);

  const palletWoodMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_ShippingPalletWood',
      color: 0xcbb8a2,
      map: tex.palletWoodMap,
      normalMap: tex.skilletWoodNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.88,
      metalness: 0.0,
      envMapIntensity: 0.42,
    }),
  );

  const catwalkRunnerBlue = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_CatwalkTourRunner',
      color: 0x14335c,
      normalMap: tex.fabricWeaveNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.64,
      metalness: 0.06,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      envMapIntensity: 0.72,
    }),
  );

  const shrinkWrapCrate = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_ShrinkWrappedPartsCrate',
      color: 0xd9d4ca,
      map: tex.palletCrateCardboardMap,
      normalMap: tex.shrinkWrapNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      clearcoatNormalMap: tex.shrinkWrapNormal,
      clearcoatNormalScale: new THREE.Vector2(0.95, 0.95),
      roughness: 0.24,
      metalness: 0.05,
      clearcoat: isSoftwareGl ? 0.18 : 0.92,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.38,
    }),
  );

  // Photorealistic Interior Prop Decals, Gauges, Stencils & Equipment Faceplates
  const kanbanLabelMat = makeSign('FordRouge_Prop_KanbanBarcodeLabel', tex.kanbanLabelMap, 0.0);
  kanbanLabelMat.roughness = 0.62;
  const warningPlacardMat = makeSign('FordRouge_Prop_DangerWarningPlacard', tex.warningPlacardMap, 0.0);
  warningPlacardMat.roughness = 0.36;
  const robotBrandingMat = makeSign('FordRouge_Prop_RobotArmStencil', tex.robotBrandingMap, 0.0);
  robotBrandingMat.roughness = 0.28;
  robotBrandingMat.metalness = 0.25;
  const pressureGaugeMat = makeSign('FordRouge_Prop_AnalogPressureGauge', tex.pressureGaugeMap, 0.0);
  pressureGaugeMat.roughness = 0.14;
  pressureGaugeMat.metalness = 0.18;
  const craneCapacitySignMat = makeSign('FordRouge_Prop_CraneCapacitySign', tex.craneCapacitySignMap, 0.0);
  craneCapacitySignMat.roughness = 0.38;
  craneCapacitySignMat.metalness = 0.28;
  const serverRackFrontMat = makeSign('FordRouge_Prop_SCADAServerRackFront', tex.serverRackFrontMap, 0.22);
  serverRackFrontMat.roughness = 0.34;
  serverRackFrontMat.metalness = 0.62;
  const palletCrateMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Prop_CorrugatedShippingCarton',
      color: 0xd0c4b4,
      map: tex.palletCrateCardboardMap,
      normalMap: tex.fabricWeaveNormal,
      normalScale: new THREE.Vector2(0.25, 0.25),
      roughness: 0.86,
      metalness: 0.0,
      envMapIntensity: 0.46,
    }),
  );
  // Authentic satin powder-coated Ford factory equipment blue (distinct from glossy vehicle clearcoat)
  const industrialBlue = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Prop_IndustrialEquipmentBlue',
      color: 0x194275,
      normalMap: tex.powderCoatNormal,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughnessMap: tex.powderCoatRoughness,
      roughness: 0.4,
      metalness: 0.36,
      envMapIntensity: 0.98,
    }),
  );
  // Injection-molded HDPE returnable automotive dunnage tote polymers (blue & charcoal-slate)
  const toteHdpeBlue = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Prop_HDPE_ToteBlue',
      color: 0x204d7d,
      normalMap: tex.hdpeGrainNormal,
      normalScale: new THREE.Vector2(0.48, 0.48),
      roughnessMap: tex.powderCoatRoughness,
      roughness: 0.56,
      metalness: 0.04,
      envMapIntensity: 0.68,
    }),
  );
  const toteHdpeGray = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Prop_HDPE_ToteSlate',
      color: 0x3b444f,
      normalMap: tex.hdpeGrainNormal,
      normalScale: new THREE.Vector2(0.48, 0.48),
      roughnessMap: tex.powderCoatRoughness,
      roughness: 0.58,
      metalness: 0.05,
      envMapIntensity: 0.64,
    }),
  );
  // Authentic 3M Scotchlite micro-prismatic silver retro-reflective safety vest tape
  const vestReflectiveStripe = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Worker_3MReflectiveStripe',
      color: 0xdde5ee,
      map: tex.reflectiveTapeMap,
      emissive: 0x9fb2c7,
      emissiveMap: tex.reflectiveTapeMap,
      emissiveIntensity: 0.28,
      roughness: 0.24,
      metalness: 0.65,
      envMapIntensity: 1.38,
    }),
  );
  const agvLidarSignMat = makeSign('FordRouge_Prop_AGVLidarPlaque', tex.agvLidarSignMap, 0.14);
  agvLidarSignMat.roughness = 0.32;

  const highBayLedMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_HighBayLED',
      color: 0xf8fafc,
      emissive: 0xe6f4ff,
      emissiveIntensity: 1.82,
      roughness: 0.22,
      metalness: 0.04,
    }),
  );

  const qualityTunnelLedMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_QualityTunnelLED',
      color: 0xffffff,
      emissive: 0xf4f8fc,
      emissiveIntensity: 1.38,
      roughness: 0.16,
      metalness: 0.04,
    }),
  );

  const laserScanSheetMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'FordRouge_QualityTunnel_LaserScanSheet',
      color: 0x22c55e,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );

  const beaconRedMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_StackBeacon',
      color: 0xff3333,
      emissive: 0xef4444,
      emissiveIntensity: 2.6,
      roughness: 0.2,
      metalness: 0.0,
    }),
  );

  const andonGreenMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_AndonGreen',
      color: 0x22c55e,
      emissive: 0x16a34a,
      emissiveIntensity: 2.1,
      roughness: 0.22,
      metalness: 0.0,
    }),
  );

  const andonAmberMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_AndonAmber',
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 2.1,
      roughness: 0.22,
      metalness: 0.0,
    }),
  );

  const streetLampLedMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_MillerStreetLamp',
      color: 0xfff2d6,
      emissive: 0xffcf78,
      emissiveIntensity: 1.9,
      roughness: 0.25,
      metalness: 0.05,
    }),
  );

  const agvFloorSpotMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'FordRouge_AGV_BlueSafetySpot',
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const aoCircleMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'FordRouge_AO_FloorContact',
      map: tex.aoRadialTex,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  // Soft-feathered directional contact-shadow AO strip flanking skillet curbs & interior perimeter walls
  const contactAoStripMat = reg(
    new THREE.ShaderMaterial({
      name: 'FordRouge_AO_ContactStrip',
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      uniforms: {
        uColor: { value: new THREE.Color(0x070b11) },
        uOpacity: { value: 0.44 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float edgeFalloff = pow(clamp(1.0 - vUv.x, 0.0, 1.0), 2.15);
          float endFade = smoothstep(0.0, 0.02, vUv.y) * smoothstep(1.0, 0.98, vUv.y);
          gl_FragColor = vec4(uColor, edgeFalloff * endFade * uOpacity);
        }
      `,
    }),
  );

  // Feathered rectangular ambient shadow pad under the 64m East Catwalk Mezzanine
  const mezzanineShadowMat = reg(
    new THREE.ShaderMaterial({
      name: 'FordRouge_AO_MezzanineShadow',
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      uniforms: {
        uColor: { value: new THREE.Color(0x080d14) },
        uOpacity: { value: 0.34 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float fx = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
          float fy = smoothstep(0.0, 0.07, vUv.y) * smoothstep(1.0, 0.93, vUv.y);
          gl_FragColor = vec4(uColor, fx * fy * uOpacity);
        }
      `,
    }),
  );

  // Subtle 5000K volumetric atmospheric light shafts descending from high-bay LED fixtures
  const highBayShaftMat = reg(
    new THREE.ShaderMaterial({
      name: 'FordRouge_Volumetric_HighBayShaft',
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uColor: { value: new THREE.Color(0xd6ebff) },
        uOpacity: { value: 0.044 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          // Soft fade near bottom floor and right beneath LED housing
          float vFade = smoothstep(0.0, 0.42, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
          float fresnel = pow(abs(dot(normalize(vNormalView), normalize(vViewPos))), 1.45);
          float alpha = vFade * fresnel * uOpacity;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    }),
  );

  const clayBakeMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Lightmap_ClayPreview',
      color: 0xdce1e8,
      roughness: 0.82,
      metalness: 0.0,
    }),
  );

  // =========================================================================
  // HIGH-RESOLUTION PROCEDURAL CARBON FIBER WEAVE PBR SHADER MATERIAL
  // (Clearcoat Normal Mapping + Orthogonal Warp/Weft Anisotropic Reflections)
  // =========================================================================
  const defaultCarbonProfile = getFordInteriorTrimProfile('carbon_twill_gloss');
  const carbonUniforms = {
    uCfMode: { value: defaultCarbonProfile.shaderMode as number },
    uCfScale: { value: defaultCarbonProfile.defaultWeaveScale },
    uCfAnisoGain: { value: defaultCarbonProfile.anisotropySheenGain },
    uCfCoatDepth: { value: defaultCarbonProfile.clearcoat },
  };

  const interiorTrimCarbon = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_InteriorTrim_CarbonFiberPBR',
      color: new THREE.Color(defaultCarbonProfile.baseHex),
      map: tex.carbonWeaveAlbedo,
      normalMap: tex.carbonWeaveNormal,
      normalScale: new THREE.Vector2(
        defaultCarbonProfile.weaveNormalScale,
        defaultCarbonProfile.weaveNormalScale,
      ),
      roughnessMap: tex.carbonWeaveRoughness,
      roughness: defaultCarbonProfile.roughness,
      metalness: defaultCarbonProfile.metalness,
      clearcoat: defaultCarbonProfile.clearcoat,
      clearcoatRoughness: defaultCarbonProfile.clearcoatRoughness,
      clearcoatNormalMap: tex.carbonClearcoatNormal,
      clearcoatNormalScale: new THREE.Vector2(
        defaultCarbonProfile.clearcoatNormalScale,
        defaultCarbonProfile.clearcoatNormalScale,
      ),
      anisotropy: defaultCarbonProfile.anisotropy,
      anisotropyMap: tex.carbonAnisotropyMap,
      ior: 1.54,
      specularIntensity: 1.0,
      specularColor: new THREE.Color(0xe6f0ff),
      envMapIntensity: defaultCarbonProfile.envMapIntensity,
    }),
  );

  interiorTrimCarbon.customProgramCacheKey = () => 'ford_rouge_carbon_trim_v1';
  interiorTrimCarbon.onBeforeCompile = (shader) => {
    shader.uniforms.uCfMode = carbonUniforms.uCfMode;
    shader.uniforms.uCfScale = carbonUniforms.uCfScale;
    shader.uniforms.uCfAnisoGain = carbonUniforms.uCfAnisoGain;
    shader.uniforms.uCfCoatDepth = carbonUniforms.uCfCoatDepth;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vCfLocalPos;
        varying vec3 vCfWorldPos;
        varying vec3 vCfWorldNormal;
        varying vec3 vCfLocalNormal;
        `,
      )
      .replace(
        '#include <worldpos_vertex>',
        /* glsl */ `
        #include <worldpos_vertex>
        vCfLocalPos = transformed;
        vCfLocalNormal = normalize( objectNormal );
        vec4 cfWp = vec4( transformed, 1.0 );
        vec3 cfWn = objectNormal;
        #ifdef USE_INSTANCING
          cfWp = instanceMatrix * cfWp;
          cfWn = mat3( instanceMatrix ) * cfWn;
        #endif
        cfWp = modelMatrix * cfWp;
        vCfWorldPos = cfWp.xyz;
        vCfWorldNormal = normalize( mat3( modelMatrix ) * cfWn );
        `,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uCfMode;
        uniform float uCfScale;
        uniform float uCfAnisoGain;
        uniform float uCfCoatDepth;
        varying vec3 vCfLocalPos;
        varying vec3 vCfWorldPos;
        varying vec3 vCfWorldNormal;
        varying vec3 vCfLocalNormal;

        float cfHash21(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        // High-res analytic 2x2 diagonal twill weave evaluator
        // Returns vec4(isWarp, crownHeight, filamentRidge, valleyDepth)
        vec4 cfEvalTwill2x2(vec2 uv) {
          vec2 i = floor(uv);
          vec2 f = fract(uv);
          float phase = mod(i.x + i.y, 4.0);
          if (phase < 0.0) phase += 4.0;
          float isWarp = step(phase, 1.5);

          float across = mix(f.y, f.x, isWarp);
          float spanStep = mix(phase - 2.0, phase, isWarp);
          float along = (spanStep + mix(f.x, f.y, isWarp)) * 0.5;

          float crossDome = sin(clamp(across, 0.0, 1.0) * 3.14159265);
          float archWave = sin(clamp(along, 0.0, 1.0) * 3.14159265);
          float crown = pow(max(crossDome, 0.0), 0.72) * (0.32 + 0.68 * pow(max(archWave, 0.0), 0.55));
          float fil = 0.5 + 0.5 * sin(across * 43.982297); // 14-filament striation per tow
          float valley = smoothstep(0.36, 0.02, crown);
          return vec4(isWarp, crown, fil, valley);
        }

        // Procedural Voronoi chopped-tow marbled Forged Carbon field
        // Returns vec3(flakeAngleRad, flakeShade, seamMask)
        vec3 cfEvalForged(vec2 p) {
          vec2 n = floor(p);
          vec2 f = fract(p);
          float md = 8.0;
          float md2 = 8.0;
          vec2 bestId = vec2(0.0);
          for (int j = -1; j <= 1; j++) {
            for (int i = -1; i <= 1; i++) {
              vec2 g = vec2(float(i), float(j));
              vec2 id = n + g;
              vec2 o = vec2(cfHash21(id), cfHash21(id + vec2(17.3, 31.7)));
              vec2 r = g + o * 0.86 - f;
              float d = dot(r, r);
              if (d < md) {
                md2 = md;
                md = d;
                bestId = id;
              } else if (d < md2) {
                md2 = d;
              }
            }
          }
          float angle = cfHash21(bestId + vec2(5.1, 9.7)) * 3.14159265;
          float shade = cfHash21(bestId + vec2(23.4, 11.2));
          float seam = smoothstep(0.08, 0.0, sqrt(md2) - sqrt(md));
          return vec3(angle, shade, seam);
        }
        `,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
        #include <color_fragment>
        vec3 cfN = normalize(vCfWorldNormal);
        vec3 cfLN = abs(normalize(vCfLocalNormal));
        // Triplanar object-space projection prevents UV stretching on chamfered & extruded trim bezels
        vec2 cfTriUv = (cfLN.y >= cfLN.x && cfLN.y >= cfLN.z)
          ? vCfLocalPos.xz
          : (cfLN.x >= cfLN.z ? vCfLocalPos.zy : vCfLocalPos.xy);
        float cfFreq = 112.0 * uCfScale;
        vec2 cfWeaveUv = cfTriUv * cfFreq;

        float cfAnisoPhase = 0.0;
        float cfAnisoMask = 0.0;
        float cfRoughBoost = 0.0;

        if (uCfMode < 0.5) {
          // Mode 0: OEM Soft-Touch Graphite Polymer Trim (deep charcoal slate with fine micro-grain)
          float grain = cfHash21(floor(cfTriUv * 320.0)) * 0.012 - 0.006;
          diffuseColor.rgb = vec3(0.022, 0.025, 0.030) + vec3(grain);
          cfRoughBoost = 0.28;
        } else if (uCfMode < 2.5) {
          // Modes 1 & 2: High-Resolution 3K 2x2 Diagonal Twill Carbon Fiber (Gloss Wet or Satin Dry)
          vec4 cfTwill = cfEvalTwill2x2(cfWeaveUv);
          float isWarp = cfTwill.x;
          float crown = cfTwill.y;
          float fil = cfTwill.z;
          float valley = cfTwill.w;

          bool isSatin = uCfMode > 1.5;
          // Rich obsidian-graphite linear albedo with directional warp/weft contrast & dark resin troughs
          float dirTone = mix(0.54, 1.32, isWarp);
          float baseFloor = isSatin ? 0.011 : 0.0055;
          float crownAmp = isSatin ? 0.034 : 0.027;
          float luma = (baseFloor + crownAmp * crown * dirTone) * (0.84 + 0.16 * fil);
          luma *= (1.0 - valley * 0.68);
          vec3 carbonRgb = vec3(luma * 0.94, luma * 0.99, luma * 1.08);

          // Blend subtly with mip-filtered texture for crisp far-distance anti-aliasing
          diffuseColor.rgb = mix(diffuseColor.rgb * 0.14, carbonRgb, 0.86);
          cfAnisoPhase = isWarp * 1.5707963;
          cfAnisoMask = 0.30 + 0.70 * crown;
          cfRoughBoost = isSatin
            ? (0.16 + valley * 0.26 + (1.0 - crown) * 0.12)
            : (valley * 0.22 + (1.0 - crown) * 0.08);
        } else {
          // Mode 3: Chopped-Tow Forged Carbon Composite (fine dark marbled multi-angle carbon platelets)
          vec3 cfForged = cfEvalForged(cfTriUv * 54.0 * uCfScale);
          float ang = cfForged.x;
          float fShade = cfForged.y;
          float seam = cfForged.z;
          vec2 dir = vec2(cos(ang), sin(ang));
          float fiberLines = 0.5 + 0.5 * sin(dot(cfTriUv * 520.0 * uCfScale, dir) + fShade * 12.0);
          // Deep obsidian resin pockets contrasted with silvery-graphite angled chopped carbon tows
          float flakeTone = pow(fShade, 1.35);
          float luma = (0.0055 + 0.038 * flakeTone) * (0.80 + 0.20 * fiberLines) * (1.0 - seam * 0.65);
          diffuseColor.rgb = vec3(luma * 0.95, luma * 1.0, luma * 1.09);
          cfAnisoPhase = ang;
          cfAnisoMask = 0.35 + 0.65 * flakeTone;
          cfRoughBoost = seam * 0.26;
        }
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `
        #include <roughnessmap_fragment>
        if (uCfMode < 0.5) {
          roughnessFactor = clamp(0.64 + cfRoughBoost * 0.16, 0.52, 0.84);
        } else if (uCfMode > 1.5 && uCfMode < 2.5) {
          // Satin Dry Carbon keeps higher diffused roughness across fiber crowns
          roughnessFactor = clamp(roughnessFactor + cfRoughBoost * 0.72, 0.32, 0.78);
        } else {
          roughnessFactor = clamp(roughnessFactor + cfRoughBoost * 0.55, 0.12, 0.62);
        }
        `,
      )
      .replace(
        '#include <lights_fragment_end>',
        /* glsl */ `
        #include <lights_fragment_end>
        if (uCfMode >= 0.5 && uCfAnisoGain > 0.01) {
          // Build world-space orthonormal tangent frame aligned to triplanar weave axes
          vec3 cfViewDir = normalize(cameraPosition - vCfWorldPos);
          vec3 cfUpRef = abs(cfN.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
          vec3 cfT0 = normalize(cross(cfUpRef, cfN));
          vec3 cfB0 = normalize(cross(cfN, cfT0));

          // Rotate fiber tangent to Warp (90°), Weft (0°), or Forged platelet angle
          vec3 cfFiberT = normalize(cfT0 * cos(cfAnisoPhase) + cfB0 * sin(cfAnisoPhase));

          // Evaluate dual studio CRI-98 & overhead high-bay anisotropic Kajiya-Kay specular bands
          vec3 cfL1 = normalize(vec3(0.32, 0.86, 0.39));
          vec3 cfL2 = normalize(vec3(-0.48, 0.76, -0.44));
          vec3 cfH1 = normalize(cfL1 + cfViewDir);
          vec3 cfH2 = normalize(cfL2 + cfViewDir);

          float tDotH1 = dot(cfFiberT, cfH1);
          float tDotH2 = dot(cfFiberT, cfH2);
          float sinTH1 = sqrt(max(1.0 - tDotH1 * tDotH1, 0.0));
          float sinTH2 = sqrt(max(1.0 - tDotH2 * tDotH2, 0.0));

          float nDotL1 = max(dot(cfN, cfL1), 0.0);
          float nDotL2 = max(dot(cfN, cfL2), 0.0);
          bool isSatinLobe = uCfMode > 1.5 && uCfMode < 2.5;
          float exp1 = isSatinLobe ? 9.0 : 24.0;
          float exp2 = isSatinLobe ? 7.0 : 18.0;
          float anisoSpec1 = pow(sinTH1, exp1) * nDotL1;
          float anisoSpec2 = pow(sinTH2, exp2) * nDotL2 * 0.62;

          // Clearcoat grazing Fresnel optical depth rim (prominent on Gloss & Forged, restrained on Satin)
          float nDotV = max(dot(cfN, cfViewDir), 0.0);
          float cfFresnel = pow(1.0 - nDotV, 3.8);
          float coatShimmer = (0.025 + 0.14 * cfFresnel) * uCfCoatDepth;

          vec3 anisoTint = isSatinLobe ? vec3(0.76, 0.81, 0.88) : vec3(0.86, 0.92, 1.0);
          float directScale = isSatinLobe ? 0.16 : 0.28;
          reflectedLight.directSpecular += anisoTint * (anisoSpec1 + anisoSpec2) * cfAnisoMask * uCfAnisoGain * directScale;
          reflectedLight.indirectSpecular += anisoTint * coatShimmer * (0.35 + 0.65 * cfAnisoMask) * uCfAnisoGain * 0.22;
        }
        `,
      );
  };

  // Companion Cockpit Trim Materials (Soft-Touch Charcoal Leather, Accent Stitch & Emissive Displays)
  const cockpitSoftTouchLeather = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Cockpit_SoftTouchLeather',
      color: 0x1e2229,
      roughness: 0.76,
      metalness: 0.04,
      normalMap: tex.fabricWeaveNormal,
      normalScale: new THREE.Vector2(0.24, 0.24),
      envMapIntensity: 0.65,
    }),
  );

  const cockpitStitchAccent = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Cockpit_ContrastStitch',
      color: 0xd97706,
      roughness: 0.62,
      metalness: 0.08,
    }),
  );

  const cockpitGaugeClusterMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_CockpitGaugeCluster',
      color: 0xffffff,
      map: tex.cockpitGaugeClusterMap,
      emissive: 0xffffff,
      emissiveMap: tex.cockpitGaugeClusterMap,
      emissiveIntensity: 1.08,
      roughness: 0.16,
      metalness: 0.08,
    }),
  );

  const cockpitSyncScreenMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_CockpitSyncScreen',
      color: 0xffffff,
      map: tex.cockpitSyncScreenMap,
      emissive: 0xffffff,
      emissiveMap: tex.cockpitSyncScreenMap,
      emissiveIntensity: 1.02,
      roughness: 0.14,
      metalness: 0.08,
    }),
  );

  // Exterior Campus Landscaping, Flags, Logistics Trailers & Utility Yard Materials
  const campusLawnMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Exterior_CampusLawn',
      color: 0xffffff,
      map: tex.campusLawnAlbedo,
      normalMap: tex.campusLawnNormal,
      normalScale: new THREE.Vector2(0.72, 0.72),
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.35,
    }),
  );

  const treeBarkMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Exterior_TreeBark',
      color: 0xffffff,
      map: tex.treeBarkAlbedo,
      normalMap: tex.treeBarkNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.25,
    }),
  );

  const treeFoliageMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Exterior_TreeFoliage',
      color: 0xffffff,
      map: tex.treeFoliageAlbedo,
      normalMap: tex.treeFoliageNormal,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughness: 0.9,
      metalness: 0.0,
      envMapIntensity: 0.28,
    }),
  );

  const gravelBallastMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Exterior_GravelBallast',
      color: 0xffffff,
      map: tex.gravelBallastAlbedo,
      normalMap: tex.gravelBallastNormal,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughness: 0.94,
      metalness: 0.04,
      envMapIntensity: 0.28,
    }),
  );

  const makeFlagMat = (name: string, map: THREE.CanvasTexture) =>
    reg(
      new THREE.MeshStandardMaterial({
        name,
        color: 0xffffff,
        map,
        normalMap: tex.fabricWeaveNormal,
        normalScale: new THREE.Vector2(0.28, 0.28),
        roughness: 0.82,
        metalness: 0.0,
        side: THREE.DoubleSide,
      }),
    );

  const flagUsMat = makeFlagMat('FordRouge_Exterior_FlagUS', tex.flagUsMap);
  const flagMichiganMat = makeFlagMat('FordRouge_Exterior_FlagMichigan', tex.flagMichiganMap);
  const flagFordMat = makeFlagMat('FordRouge_Exterior_FlagFord', tex.flagFordMap);

  const trailerLogisticsMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Exterior_TrailerLogisticsLivery',
      color: 0xffffff,
      map: tex.trailerLogisticsSideMap,
      normalMap: tex.corrugatedNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughness: 0.42,
      metalness: 0.24,
      envMapIntensity: 0.92,
    }),
  );

  const gatehouseSignMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Sign_GatehouseHeader',
      color: 0xffffff,
      map: tex.gatehouseSignMap,
      emissive: 0xffffff,
      emissiveMap: tex.gatehouseSignMap,
      emissiveIntensity: 0.82,
      roughness: 0.32,
      metalness: 0.12,
    }),
  );

  const steamPlumeMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'FordRouge_AO_SteamPlumeVapor',
      color: 0xeef3f8,
      map: tex.steamPlumeMap,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const ceramicInsulatorMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Exterior_CeramicInsulator',
      color: 0x5c3624,
      roughness: 0.18,
      metalness: 0.06,
      envMapIntensity: 1.25,
    }),
  );

  const plazaGranitePaverMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Exterior_PlazaGranitePaver',
      color: 0x8a8782,
      map: tex.limestoneAlbedo,
      normalMap: tex.limestoneNormal,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughness: 0.72,
      metalness: 0.05,
      envMapIntensity: 0.48,
    }),
  );

  const solarPanelMat = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'FordRouge_Exterior_RooftopSolarPV',
      color: 0xffffff,
      map: tex.solarPanelAlbedo,
      normalMap: tex.solarPanelNormal,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughness: 0.16,
      metalness: 0.28,
      clearcoat: isSoftwareGl ? 0.12 : 0.86,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.55,
    }),
  );

  const millerWayfindingSignMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Sign_MillerRdWayfinding',
      color: 0xffffff,
      map: tex.millerWayfindingSignMap,
      emissive: 0x224433,
      emissiveMap: tex.millerWayfindingSignMap,
      emissiveIntensity: 0.25,
      roughness: 0.34,
      metalness: 0.14,
      envMapIntensity: 0.85,
    }),
  );

  const streetLightPoolMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'FordRouge_FX_StreetLightPool',
      color: 0xffd79a,
      map: tex.streetLightPoolMap,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const exteriorWallPackLedMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Emissive_ExteriorWallPack',
      color: 0xfff0d4,
      emissive: 0xffca7a,
      emissiveIntensity: 0.55,
      roughness: 0.22,
      metalness: 0.05,
    }),
  );

  const roadMarkingArrowMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Exterior_RoadArrowPaint',
      color: 0xffffff,
      map: tex.roadMarkingArrowMap,
      transparent: true,
      alphaTest: 0.08,
      roughness: 0.76,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const roadTireTrackMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'FordRouge_Exterior_TireWearTrack',
      color: 0x0b0d11,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  const vehicleHeadlightBeamMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'FordRouge_FX_VehicleHeadlightBeam',
      color: 0xf4f8ff,
      map: tex.headlightBeamMap,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    }),
  );

  const distantTreelineMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Exterior_DistantTreelineRing',
      color: 0xffffff,
      map: tex.horizonTreelineMap,
      transparent: true,
      alphaTest: 0.42,
      roughness: 0.96,
      metalness: 0.0,
      side: THREE.DoubleSide,
      envMapIntensity: 0.22,
    }),
  );

  const horizonSteelMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'FordRouge_Exterior_HorizonIndustrialSteel',
      color: 0x3b4450,
      roughness: 0.84,
      metalness: 0.35,
      envMapIntensity: 0.4,
    }),
  );

  // Apply industrial weathering, interior crevice/mezzanine AO, high-bay floor pools & world-space patina
  applyFordIndustrialShaderDetail(kilnBrick, {
    key: 'kiln_brick',
    noiseScale: 0.11,
    macroVar: 0.24,
    roughVar: 0.18,
    groundAo: 0.28,
    exteriorPatina: 0.34,
    sootHeight: 42.0,
    interiorAo: 0.85,
  });
  applyFordIndustrialShaderDetail(limestone, {
    key: 'limestone',
    noiseScale: 0.15,
    macroVar: 0.18,
    roughVar: 0.14,
    groundAo: 0.22,
    exteriorPatina: 0.22,
    interiorAo: 0.65,
  });
  applyFordIndustrialShaderDetail(epoxyFloor, {
    key: 'epoxy_floor',
    noiseScale: 0.08,
    macroVar: 0.18,
    roughVar: 0.24,
    groundAo: 0.04,
    oilPuddles: 0.56,
    interiorAo: 1.0,
    highBayPools: 1.0,
  });
  applyFordIndustrialShaderDetail(corrugatedMetal, {
    key: 'corrugated_metal',
    noiseScale: 0.1,
    macroVar: 0.16,
    roughVar: 0.18,
    groundAo: 0.14,
    exteriorPatina: 0.18,
    interiorAo: 0.8,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.corrugated_metal,
  });
  applyFordIndustrialShaderDetail(asphaltDrive, {
    key: 'asphalt_drive',
    noiseScale: 0.05,
    macroVar: 0.24,
    roughVar: 0.22,
    groundAo: 0.04,
    oilPuddles: 0.48,
  });
  applyFordIndustrialShaderDetail(structuralSteel, {
    key: 'structural_steel',
    noiseScale: 0.24,
    macroVar: 0.16,
    roughVar: 0.18,
    groundAo: 0.22,
    interiorAo: 0.85,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.structural_steel,
  });
  applyFordIndustrialShaderDetail(trussSteelLight, {
    key: 'truss_steel',
    noiseScale: 0.2,
    macroVar: 0.14,
    roughVar: 0.16,
    groundAo: 0.08,
    interiorAo: 0.9,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.truss_steel,
  });
  applyFordIndustrialShaderDetail(skilletWoodDeck, {
    key: 'skillet_wood',
    noiseScale: 0.14,
    macroVar: 0.18,
    roughVar: 0.2,
    groundAo: 0.06,
    oilPuddles: 0.38,
    interiorAo: 0.7,
    highBayPools: 0.78,
  });
  applyFordIndustrialShaderDetail(diamondPlate, {
    key: 'diamond_plate',
    noiseScale: 0.22,
    macroVar: 0.16,
    roughVar: 0.18,
    groundAo: 0.12,
    interiorAo: 0.75,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.diamond_plate,
  });
  applyFordIndustrialShaderDetail(safetyYellow, {
    key: 'safety_yellow',
    noiseScale: 0.26,
    macroVar: 0.14,
    roughVar: 0.16,
    groundAo: 0.18,
    interiorAo: 0.72,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.safety_yellow,
  });
  applyFordIndustrialShaderDetail(robotYellow, {
    key: 'robot_yellow',
    noiseScale: 0.35,
    macroVar: 0.1,
    roughVar: 0.12,
    groundAo: 0.14,
    interiorAo: 0.55,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.robot_yellow,
  });
  applyFordIndustrialShaderDetail(craneYellow, {
    key: 'crane_yellow',
    noiseScale: 0.18,
    macroVar: 0.16,
    roughVar: 0.18,
    groundAo: 0.06,
    interiorAo: 0.8,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.crane_yellow,
  });
  applyFordIndustrialShaderDetail(wainscotSlate, {
    key: 'wainscot_slate',
    noiseScale: 0.16,
    macroVar: 0.16,
    roughVar: 0.16,
    groundAo: 0.26,
    interiorAo: 0.9,
  });
  applyFordIndustrialShaderDetail(greenWalkwayMat, {
    key: 'green_walkway',
    noiseScale: 0.1,
    macroVar: 0.14,
    roughVar: 0.2,
    groundAo: 0.04,
    oilPuddles: 0.42,
    interiorAo: 0.9,
    highBayPools: 0.9,
  });
  applyFordIndustrialShaderDetail(tunnelWhiteReflector, {
    key: 'tunnel_white',
    noiseScale: 0.2,
    macroVar: 0.09,
    roughVar: 0.12,
    groundAo: 0.16,
    interiorAo: 0.65,
  });
  applyFordIndustrialShaderDetail(conduitGalvanized, {
    key: 'conduit_galv',
    noiseScale: 0.28,
    macroVar: 0.14,
    roughVar: 0.16,
    groundAo: 0.12,
    interiorAo: 0.8,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.conduit_galv,
  });
  applyFordIndustrialShaderDetail(hvacDuct, {
    key: 'hvac_duct',
    noiseScale: 0.14,
    macroVar: 0.14,
    roughVar: 0.16,
    groundAo: 0.06,
    interiorAo: 0.85,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.hvac_duct,
  });
  applyFordIndustrialShaderDetail(plcCabinetGray, {
    key: 'plc_cabinet',
    noiseScale: 0.3,
    macroVar: 0.12,
    roughVar: 0.14,
    groundAo: 0.18,
    interiorAo: 0.72,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.plc_cabinet,
  });
  applyFordIndustrialShaderDetail(firePipeRed, {
    key: 'fire_pipe',
    noiseScale: 0.25,
    macroVar: 0.12,
    roughVar: 0.14,
    groundAo: 0.08,
    interiorAo: 0.8,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.fire_pipe,
  });
  // World-space industrial wear, edge/corner micro-scratches, dust & rust on interior machinery/metals
  applyFordIndustrialShaderDetail(chassisFrameBlack, {
    key: 'chassis_black',
    noiseScale: 0.34,
    macroVar: 0.14,
    roughVar: 0.18,
    groundAo: 0.16,
    interiorAo: 0.68,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.chassis_black,
  });
  applyFordIndustrialShaderDetail(tireRubber, {
    key: 'tire_rubber',
    noiseScale: 0.45,
    macroVar: 0.12,
    roughVar: 0.14,
    groundAo: 0.18,
    interiorAo: 0.55,
  });
  applyFordIndustrialShaderDetail(toolChestRed, {
    key: 'tool_chest_red',
    noiseScale: 0.42,
    macroVar: 0.1,
    roughVar: 0.14,
    groundAo: 0.18,
    interiorAo: 0.62,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.tool_chest_red,
  });
  applyFordIndustrialShaderDetail(evBatterySilver, {
    key: 'ev_battery_silver',
    noiseScale: 0.36,
    macroVar: 0.12,
    roughVar: 0.16,
    groundAo: 0.15,
    interiorAo: 0.65,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.ev_battery_silver,
  });
  applyFordIndustrialShaderDetail(pneumaticOrange, {
    key: 'pneumatic_orange',
    noiseScale: 0.38,
    macroVar: 0.12,
    roughVar: 0.16,
    groundAo: 0.12,
    interiorAo: 0.58,
  });
  applyFordIndustrialShaderDetail(pneumaticBlue, {
    key: 'pneumatic_blue',
    noiseScale: 0.38,
    macroVar: 0.12,
    roughVar: 0.16,
    groundAo: 0.12,
    interiorAo: 0.58,
  });
  applyFordIndustrialShaderDetail(palletWoodMat, {
    key: 'pallet_wood',
    noiseScale: 0.32,
    macroVar: 0.18,
    roughVar: 0.14,
    groundAo: 0.24,
    interiorAo: 0.72,
  });
  applyFordIndustrialShaderDetail(palletCrateMat, {
    key: 'pallet_crate',
    noiseScale: 0.28,
    macroVar: 0.16,
    roughVar: 0.12,
    groundAo: 0.18,
    interiorAo: 0.68,
  });
  applyFordIndustrialShaderDetail(shrinkWrapCrate, {
    key: 'shrink_wrap_crate',
    noiseScale: 0.28,
    macroVar: 0.12,
    roughVar: 0.14,
    groundAo: 0.18,
    interiorAo: 0.64,
  });
  applyFordIndustrialShaderDetail(skilletDeckMat, {
    key: 'skillet_steel_deck',
    noiseScale: 0.2,
    macroVar: 0.16,
    roughVar: 0.18,
    groundAo: 0.12,
    interiorAo: 0.76,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.skillet_steel_deck,
  });
  applyFordIndustrialShaderDetail(industrialBlue, {
    key: 'industrial_blue',
    noiseScale: 0.36,
    macroVar: 0.14,
    roughVar: 0.18,
    groundAo: 0.18,
    interiorAo: 0.68,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.industrial_blue,
  });
  applyFordIndustrialShaderDetail(toteHdpeBlue, {
    key: 'tote_hdpe_blue',
    noiseScale: 0.48,
    macroVar: 0.14,
    roughVar: 0.16,
    groundAo: 0.16,
    interiorAo: 0.62,
  });
  applyFordIndustrialShaderDetail(toteHdpeGray, {
    key: 'tote_hdpe_gray',
    noiseScale: 0.48,
    macroVar: 0.14,
    roughVar: 0.16,
    groundAo: 0.16,
    interiorAo: 0.62,
  });
  applyFordIndustrialShaderDetail(chromeHardware, {
    key: 'chrome_hardware',
    noiseScale: 0.42,
    macroVar: 0.08,
    roughVar: 0.12,
    groundAo: 0.08,
    interiorAo: 0.52,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.chrome_hardware,
  });
  applyFordIndustrialShaderDetail(copperBusbar, {
    key: 'copper_busbar',
    noiseScale: 0.36,
    macroVar: 0.14,
    roughVar: 0.16,
    groundAo: 0.1,
    interiorAo: 0.62,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.copper_busbar,
  });
  applyFordIndustrialShaderDetail(brakeDiscSteel, {
    key: 'brake_disc_steel',
    noiseScale: 0.44,
    macroVar: 0.12,
    roughVar: 0.16,
    groundAo: 0.14,
    interiorAo: 0.64,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.brake_disc_steel,
  });
  applyFordIndustrialShaderDetail(floorGrateMat, {
    key: 'floor_grate',
    noiseScale: 0.24,
    macroVar: 0.18,
    roughVar: 0.2,
    groundAo: 0.18,
    interiorAo: 0.82,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.floor_grate,
  });
  applyFordIndustrialShaderDetail(rollDoorMetal, {
    key: 'roll_door_metal',
    noiseScale: 0.18,
    macroVar: 0.16,
    roughVar: 0.18,
    groundAo: 0.22,
    interiorAo: 0.78,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.roll_door_metal,
  });
  applyFordIndustrialShaderDetail(safetyMeshFence, {
    key: 'safety_mesh_fence',
    noiseScale: 0.32,
    macroVar: 0.14,
    roughVar: 0.16,
    groundAo: 0.16,
    interiorAo: 0.68,
    metalWeathering: FORD_METAL_WEATHERING_PROFILES.safety_mesh_fence,
  });
  applyFordIndustrialShaderDetail(campusLawnMat, {
    key: 'campus_lawn',
    noiseScale: 0.045,
    macroVar: 0.22,
    roughVar: 0.08,
    groundAo: 0.0,
  });
  applyFordIndustrialShaderDetail(gravelBallastMat, {
    key: 'gravel_ballast',
    noiseScale: 0.12,
    macroVar: 0.2,
    roughVar: 0.12,
    groundAo: 0.0,
  });
  applyFordIndustrialShaderDetail(concreteSidewalk, {
    key: 'concrete_sidewalk',
    noiseScale: 0.055,
    macroVar: 0.16,
    roughVar: 0.14,
    groundAo: 0.0,
  });
  applyFordIndustrialShaderDetail(asphaltDrive, {
    key: 'asphalt_drive',
    noiseScale: 0.04,
    macroVar: 0.18,
    roughVar: 0.22,
    groundAo: 0.0,
  });

  return {
    kilnBrick,
    limestone,
    epoxyFloor,
    corrugatedMetal,
    diamondPlate,
    structuralSteel,
    trussSteelLight,
    conduitGalvanized,
    firePipeRed,
    hvacDuct,
    chromeHardware,
    robotYellow,
    safetyYellow,
    kahnWindowGlass,
    controlRoomGlass,
    livingRoof,
    asphaltDrive,
    concreteSidewalk,
    safetyTape,
    skilletDeckMat,
    skilletWoodDeck,
    safetyMeshFence,
    plcCabinetGray,
    craneYellow,
    pneumaticOrange,
    pneumaticBlue,
    copperBusbar,
    evBatterySilver,
    brakeDiscSteel,
    floorGrateMat,
    rollDoorMetal,
    truckPaintBlue,
    truckPaintRed,
    truckPaintGray,
    truckPaintWhite,
    truckPrimerEcoat,
    truckGlass,
    tireRubber,
    alloyRim,
    chassisFrameBlack,
    headlampLed,
    taillightRed,
    truckGlossBlackTrim,
    fordOvalBadgeMat,
    truckHoneycombGrilleMat,
    truckLicensePlateMat,
    truckBedsideDecalMat,
    truckFenderBadgeMat,
    truckTailgateStampMat,
    truckBuildSheetMat,
    truckTireSidewallMat,
    truckBrakeRotorFaceMat,
    truckSiliconeBlueMat,
    truckFenderCoverMat,
    truckTransitWrapMat,
    truckHeadlampProjectorMat,
    truckPrivacyGlass,
    truckEngineCoverMat,
    truckLaserTargetMat,
    truckKeypadMat,
    vestHiVis,
    hardHatWhite,
    hardHatYellow,
    workerNavy,
    workerDenim,
    skinToneA,
    skinToneB,
    hairDark,
    bootDark,
    fordPortalSignMat,
    andonBoardMat,
    safetyPosterMat,
    oeeMonitorMat,
    shippingBaySignMat,
    qualityPortalSignMat,
    tourKioskMat,
    zoneSignMarriageMat,
    zoneSignGlassMat,
    zoneSignTrimMat,
    auditPassGateMat,
    catwalkBannerMat,
    tunnelWhiteReflector,
    wainscotSlate,
    toolChestRed,
    greenWalkwayMat,
    floorStencilMat,
    columnBaySignMat,
    sqdcmBoardMat,
    rollOutDoorSignMat,
    palletWoodMat,
    catwalkRunnerBlue,
    shrinkWrapCrate,
    kanbanLabelMat,
    warningPlacardMat,
    robotBrandingMat,
    pressureGaugeMat,
    craneCapacitySignMat,
    serverRackFrontMat,
    palletCrateMat,
    industrialBlue,
    toteHdpeBlue,
    toteHdpeGray,
    vestReflectiveStripe,
    agvLidarSignMat,
    highBayLedMat,
    qualityTunnelLedMat,
    beaconRedMat,
    andonGreenMat,
    andonAmberMat,
    streetLampLedMat,
    agvFloorSpotMat,
    aoCircleMat,
    contactAoStripMat,
    mezzanineShadowMat,
    highBayShaftMat,
    laserScanSheetMat,
    clayBakeMat,
    interiorTrimCarbon,
    cockpitSoftTouchLeather,
    cockpitStitchAccent,
    cockpitGaugeClusterMat,
    cockpitSyncScreenMat,
    campusLawnMat,
    treeBarkMat,
    treeFoliageMat,
    gravelBallastMat,
    flagUsMat,
    flagMichiganMat,
    flagFordMat,
    trailerLogisticsMat,
    gatehouseSignMat,
    steamPlumeMat,
    ceramicInsulatorMat,
    plazaGranitePaverMat,
    solarPanelMat,
    millerWayfindingSignMat,
    streetLightPoolMat,
    exteriorWallPackLedMat,
    roadMarkingArrowMat,
    roadTireTrackMat,
    vehicleHeadlightBeamMat,
    distantTreelineMat,
    horizonSteelMat,
    setWireframe: (enabled: boolean) => {
      for (const m of all) {
        if ('wireframe' in m && !(m instanceof THREE.ShaderMaterial)) {
          (m as THREE.MeshStandardMaterial).wireframe = enabled;
        }
      }
    },
    setHighBayIntensity: (mult: number) => {
      const m = Math.max(0.35, Math.min(2.0, mult));
      highBayLedMat.emissiveIntensity = 1.82 * m;
      qualityTunnelLedMat.emissiveIntensity = 1.38 * m;
      andonBoardMat.emissiveIntensity = 1.45 * Math.min(1.4, m);
      qualityPortalSignMat.emissiveIntensity = 1.2 * Math.min(1.4, m);
      auditPassGateMat.emissiveIntensity = 1.45 * Math.min(1.4, m);
      zoneSignMarriageMat.emissiveIntensity = 0.86 * Math.min(1.3, m);
      zoneSignGlassMat.emissiveIntensity = 0.86 * Math.min(1.3, m);
      zoneSignTrimMat.emissiveIntensity = 0.86 * Math.min(1.3, m);
      catwalkBannerMat.emissiveIntensity = 0.78 * Math.min(1.3, m);
      oeeMonitorMat.emissiveIntensity = 1.1 * Math.min(1.4, m);
      tourKioskMat.emissiveIntensity = 0.74 * Math.min(1.3, m);
      fordPortalSignMat.emissiveIntensity = 1.0 * Math.min(1.4, m);
      kahnWindowGlass.emissiveIntensity = 0.68 * Math.min(1.5, m);
      kahnGlassUniforms.uKgHighBayMult.value = m;
      highBayShaftMat.uniforms.uOpacity.value = 0.036 * Math.min(1.45, m);
    },
    setInteriorTrimFinish: (finishId: FordInteriorTrimFinishId, weaveScale: number) => {
      const p = getFordInteriorTrimProfile(finishId);
      const scale = clampCarbonWeaveScale(weaveScale);

      interiorTrimCarbon.color.set(p.baseHex);
      interiorTrimCarbon.metalness = p.metalness;
      interiorTrimCarbon.roughness = p.roughness;
      interiorTrimCarbon.clearcoat = p.clearcoat;
      interiorTrimCarbon.clearcoatRoughness = p.clearcoatRoughness;
      interiorTrimCarbon.clearcoatNormalScale.set(p.clearcoatNormalScale, p.clearcoatNormalScale);
      interiorTrimCarbon.normalScale.set(p.weaveNormalScale, p.weaveNormalScale);
      interiorTrimCarbon.anisotropy = p.anisotropy;
      interiorTrimCarbon.envMapIntensity = p.envMapIntensity;

      const rep = 3.0 * scale;
      tex.carbonWeaveAlbedo.repeat.set(rep, rep);
      tex.carbonWeaveNormal.repeat.set(rep, rep);
      tex.carbonWeaveRoughness.repeat.set(rep, rep);
      tex.carbonAnisotropyMap.repeat.set(rep, rep);
      tex.carbonClearcoatNormal.repeat.set(rep, rep);

      carbonUniforms.uCfMode.value = p.shaderMode;
      carbonUniforms.uCfScale.value = scale;
      carbonUniforms.uCfAnisoGain.value = p.anisotropySheenGain;
      carbonUniforms.uCfCoatDepth.value = p.clearcoat;
    },
    setExteriorNightGlow: (strength: number) => {
      const s = Math.max(0, Math.min(1.2, strength));
      streetLightPoolMat.opacity = 0.44 * s;
      vehicleHeadlightBeamMat.opacity = 0.72 * s;
      exteriorWallPackLedMat.emissiveIntensity = 0.45 + 2.4 * s;
      streetLampLedMat.emissiveIntensity = 1.2 + 2.6 * s;
      gatehouseSignMat.emissiveIntensity = 0.72 + 0.85 * s;
      millerWayfindingSignMat.emissiveIntensity = 0.18 + 0.48 * s;
    },
    setExteriorAtmosphere: (spec) => {
      kahnGlassUniforms.uKgSkyZenith.value.setHex(spec.zenithHex);
      kahnGlassUniforms.uKgSkyHorizon.value.setHex(spec.horizonHex);
      kahnGlassUniforms.uKgSunColor.value.setHex(spec.sunColorHex);
      kahnGlassUniforms.uKgSunDir.value.set(...spec.sunDir).normalize();
      kahnGlassUniforms.uKgNightGlow.value = spec.nightGlow;
      kahnGlassUniforms.uKgSunsetGlow.value = spec.sunsetGlow;
    },
    dispose: () => {
      for (const m of all) m.dispose();
    },
  };
}
