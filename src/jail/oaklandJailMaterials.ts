import * as THREE from 'three';
import { OaklandJailTextureSet } from './oaklandJailTextures';

export interface OaklandJailMaterials {
  cmuWall: THREE.MeshStandardMaterial;
  cmuWallAccentStripe: THREE.MeshStandardMaterial;
  rubberBaseDark: THREE.MeshStandardMaterial;
  epoxyFloor: THREE.MeshPhysicalMaterial;
  wetTileFloor: THREE.MeshStandardMaterial;
  bathWallTile: THREE.MeshPhysicalMaterial;
  pontiacBrick: THREE.MeshStandardMaterial;
  precastConcrete: THREE.MeshStandardMaterial;
  asphaltLot: THREE.MeshStandardMaterial;
  ceilingGrid: THREE.MeshStandardMaterial;
  securitySteelDark: THREE.MeshStandardMaterial;
  cellBarSteel: THREE.MeshPhysicalMaterial;
  cellBarWeldCollar: THREE.MeshStandardMaterial;
  stainlessSteel: THREE.MeshPhysicalMaterial;
  chromeMirror: THREE.MeshStandardMaterial;
  galvanizedRack: THREE.MeshStandardMaterial;
  hvacDuctMetal: THREE.MeshStandardMaterial;
  firePipeRed: THREE.MeshStandardMaterial;
  counterLaminate: THREE.MeshPhysicalMaterial;
  concreteBench: THREE.MeshStandardMaterial;
  ballisticGlass: THREE.MeshPhysicalMaterial;
  fluorescentEmissive: THREE.MeshStandardMaterial;
  exitRedEmissive: THREE.MeshStandardMaterial;
  ledGreenEmissive: THREE.MeshStandardMaterial;
  amberWallPackEmissive: THREE.MeshStandardMaterial;
  yellowSafetyLine: THREE.MeshStandardMaterial;
  hazardFloorStripMat: THREE.MeshStandardMaterial;
  jumpsuitOrange: THREE.MeshStandardMaterial;
  jumpsuitOrangeTrim: THREE.MeshStandardMaterial;
  inmateBackStencilMat: THREE.MeshStandardMaterial;
  inmateChestTagMat: THREE.MeshStandardMaterial;
  trusteeGreen: THREE.MeshStandardMaterial;
  uniformWhite: THREE.MeshStandardMaterial;
  blanketGray: THREE.MeshStandardMaterial;
  propertyBagClear: THREE.MeshPhysicalMaterial;
  civilianDenim: THREE.MeshStandardMaterial;
  civilianHoodieDark: THREE.MeshStandardMaterial;
  civilianJacketOlive: THREE.MeshStandardMaterial;
  hairDark: THREE.MeshStandardMaterial;
  hairBrown: THREE.MeshStandardMaterial;
  skinToneA: THREE.MeshStandardMaterial;
  skinToneB: THREE.MeshStandardMaterial;
  skinToneC: THREE.MeshStandardMaterial;
  eyeSclera: THREE.MeshStandardMaterial;
  deputyNavy: THREE.MeshStandardMaterial;
  deputyLeather: THREE.MeshStandardMaterial;
  brassGold: THREE.MeshStandardMaterial;
  clipboardWood: THREE.MeshStandardMaterial;
  paperWhite: THREE.MeshStandardMaterial;
  mugshotChartMat: THREE.MeshStandardMaterial;
  bookingSignMainMat: THREE.MeshStandardMaterial;
  windowHeaderMats: THREE.MeshStandardMaterial[];
  exteriorSignMat: THREE.MeshStandardMaterial;
  roomSignClothingMat: THREE.MeshStandardMaterial;
  roomSignBathroomMat: THREE.MeshStandardMaterial;
  roomSignSallyPortMat: THREE.MeshStandardMaterial;
  cellNumberMats: THREE.MeshStandardMaterial[];
  cctvMonitorMat: THREE.MeshStandardMaterial;
  terminalScreenMat: THREE.MeshStandardMaterial;
  bulletinBoardMat: THREE.MeshStandardMaterial;
  digitalClockMat: THREE.MeshStandardMaterial;
  sheriffSealMat: THREE.MeshStandardMaterial;
  phoneKeypadMat: THREE.MeshStandardMaterial;
  roomSignMugshotMat: THREE.MeshStandardMaterial;
  washHandsSignMat: THREE.MeshStandardMaterial;
  dressInSignMat: THREE.MeshStandardMaterial;
  wetFloorSignMat: THREE.MeshStandardMaterial;
  windowStickerMat: THREE.MeshStandardMaterial;
  mugshotFootprintMat: THREE.MeshStandardMaterial;
  bucketBlue: THREE.MeshStandardMaterial;
  cardboardBrown: THREE.MeshStandardMaterial;
  propertyScaleDisplayMat: THREE.MeshStandardMaterial;
  propertyShelfSizeStripMat: THREE.MeshStandardMaterial;
  propertyClaimTagMat: THREE.MeshStandardMaterial;
  propertyCartonStencilMat: THREE.MeshStandardMaterial;
  mattressVinyl: THREE.MeshStandardMaterial;
  showerCurtainVinyl: THREE.MeshPhysicalMaterial;
  aoStripMat: THREE.MeshBasicMaterial;
  aoCircleMat: THREE.MeshBasicMaterial;
  clayBakeMat: THREE.MeshStandardMaterial;
  setWireframe: (enabled: boolean) => void;
  setFluorescentIntensity: (mult: number) => void;
  dispose: () => void;
}

interface JailArchShaderOptions {
  key: string;
  noiseScale: number;
  macroVar: number;
  roughVar: number;
  groundAo: number;
  exteriorPatina?: number;
  interiorAo?: number;
  wetPuddles?: number;
}

/**
 * Injects lightweight, GLTFExporter-safe world-space architectural weathering,
 * anti-tiling macro variation, ceiling-cove/baseboard AO, and roughness breakup
 * into Three.js MeshStandardMaterial / MeshPhysicalMaterial via onBeforeCompile.
 */
function applyJailArchitecturalShaderDetail<T extends THREE.MeshStandardMaterial>(
  mat: T,
  opts: JailArchShaderOptions,
): T {
  const extPatina = opts.exteriorPatina ?? 0.0;
  const intAo = opts.interiorAo ?? 0.0;
  const wetPuddles = opts.wetPuddles ?? 0.0;

  mat.customProgramCacheKey = () => `ocjail_arch_v1_${opts.key}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uJailNoiseScale = { value: opts.noiseScale };
    shader.uniforms.uJailMacroVar = { value: opts.macroVar };
    shader.uniforms.uJailRoughVar = { value: opts.roughVar };
    shader.uniforms.uJailGroundAo = { value: opts.groundAo };
    shader.uniforms.uJailExtPatina = { value: extPatina };
    shader.uniforms.uJailIntAo = { value: intAo };
    shader.uniforms.uJailWetPuddles = { value: wetPuddles };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vJailWorldPos;
        varying vec3 vJailWorldNormal;
        `,
      )
      .replace(
        '#include <worldpos_vertex>',
        /* glsl */ `
        #include <worldpos_vertex>
        vec4 jailWp = vec4( transformed, 1.0 );
        vec3 jailWn = objectNormal;
        #ifdef USE_INSTANCING
          jailWp = instanceMatrix * jailWp;
          jailWn = mat3( instanceMatrix ) * jailWn;
        #endif
        jailWp = modelMatrix * jailWp;
        vJailWorldPos = jailWp.xyz;
        vJailWorldNormal = normalize( mat3( modelMatrix ) * jailWn );
        `,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uJailNoiseScale;
        uniform float uJailMacroVar;
        uniform float uJailRoughVar;
        uniform float uJailGroundAo;
        uniform float uJailExtPatina;
        uniform float uJailIntAo;
        uniform float uJailWetPuddles;
        varying vec3 vJailWorldPos;
        varying vec3 vJailWorldNormal;

        float jailHash31(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.yzx + 33.33);
          return fract((p.x + p.y) * p.z);
        }
        float jailNoise3(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(
              mix(jailHash31(i + vec3(0.0, 0.0, 0.0)), jailHash31(i + vec3(1.0, 0.0, 0.0)), f.x),
              mix(jailHash31(i + vec3(0.0, 1.0, 0.0)), jailHash31(i + vec3(1.0, 1.0, 0.0)), f.x),
              f.y
            ),
            mix(
              mix(jailHash31(i + vec3(0.0, 0.0, 1.0)), jailHash31(i + vec3(1.0, 0.0, 1.0)), f.x),
              mix(jailHash31(i + vec3(0.0, 1.0, 1.0)), jailHash31(i + vec3(1.0, 1.0, 1.0)), f.x),
              f.y
            ),
            f.z
          );
        }
        float jailFbm(vec3 p) {
          return 0.62 * jailNoise3(p) + 0.38 * jailNoise3(p * 2.17 + vec3(13.7, 29.3, 7.9));
        }
        `,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
        #include <color_fragment>
        float jailMacro = jailFbm(vJailWorldPos * uJailNoiseScale);
        float jailFine = jailNoise3(vJailWorldPos * (uJailNoiseScale * 3.6) + vec3(3.1, 6.4, 1.8));
        float jailTone = 1.0 + (jailMacro - 0.5) * uJailMacroVar + (jailFine - 0.5) * (uJailMacroVar * 0.42);

        // Directional underside / soffit darkening & slight top bounce
        float jailSoffit = mix(1.0, 0.80, smoothstep(-0.12, -0.82, vJailWorldNormal.y));
        float jailUpLift = 1.0 + 0.03 * smoothstep(0.35, 0.92, vJailWorldNormal.y);

        // Baseboard & plinth floor-contact AO
        float jailAo = 1.0 - uJailGroundAo * (1.0 - smoothstep(-0.04, 0.62, vJailWorldPos.y));

        // Exterior cornice drip patina & ground splash
        if (uJailExtPatina > 0.001) {
          float streak = jailNoise3(vec3(vJailWorldPos.x * 1.5, vJailWorldPos.y * 0.22, vJailWorldPos.z * 1.5));
          float topBand = smoothstep(3.65, 4.55, vJailWorldPos.y) * smoothstep(5.1, 4.65, vJailWorldPos.y);
          float splashBand = 1.0 - smoothstep(0.0, 0.95, vJailWorldPos.y);
          float canopyBand = exp(-pow((vJailWorldPos.y - 3.55) * 2.4, 2.0)) * 0.48;
          float grime = (topBand * 0.68 + splashBand * 0.72 + canopyBand) * (0.45 + 0.55 * streak);
          jailAo *= (1.0 - uJailExtPatina * grime);
        }

        // Interior counter-underside & ceiling-cove GI shading
        if (uJailIntAo > 0.001) {
          float ceilBand = smoothstep(3.15, 3.65, vJailWorldPos.y) * 0.48;
          float dadoShadow = exp(-pow((vJailWorldPos.y - 1.08) * 3.2, 2.0)) * 0.16;
          jailAo *= (1.0 - uJailIntAo * (ceilBand + dadoShadow));
        }

        diffuseColor.rgb *= clamp(jailTone * jailSoffit * jailUpLift * jailAo, 0.58, 1.14);
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `
        #include <roughnessmap_fragment>
        float jailRoughMod = (jailFbm(vJailWorldPos * (uJailNoiseScale * 1.4) + vec3(8.7)) - 0.5) * uJailRoughVar;
        roughnessFactor = clamp(roughnessFactor + jailRoughMod, 0.08, 0.99);
        if (uJailWetPuddles > 0.001 && vJailWorldNormal.y > 0.65) {
          float puddle = smoothstep(0.48, 0.76, jailFbm(vec3(vJailWorldPos.x * 0.16, 0.0, vJailWorldPos.z * 0.16)));
          roughnessFactor = mix(roughnessFactor, 0.28, puddle * uJailWetPuddles);
          diffuseColor.rgb *= mix(1.0, 0.80, puddle * uJailWetPuddles);
        }
        `,
      );
  };
  return mat;
}

export function createOaklandJailMaterials(
  tex: OaklandJailTextureSet,
  isSoftwareGl: boolean,
): OaklandJailMaterials {
  const all: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    all.push(m);
    return m;
  };

  const cmuWall = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_CMU_BlockWall',
      color: 0xe2e4de,
      map: tex.cmuBlockAlbedo,
      normalMap: tex.cmuBlockNormal,
      normalScale: new THREE.Vector2(0.88, 0.88),
      roughnessMap: tex.cmuBlockRoughness,
      roughness: 0.85,
      metalness: 0.02,
      envMapIntensity: 0.55,
    }),
  );

  const cmuWallAccentStripe = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_CMU_InstitutionalStripe',
      color: 0x314558,
      normalMap: tex.cmuBlockNormal,
      normalScale: new THREE.Vector2(0.68, 0.68),
      roughnessMap: tex.cmuBlockRoughness,
      roughness: 0.54,
      metalness: 0.04,
      envMapIntensity: 0.65,
    }),
  );

  const rubberBaseDark = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_RubberCoveBase',
      color: 0x20242a,
      roughnessMap: tex.stainlessBrushedRoughness,
      roughness: 0.74,
      metalness: 0.04,
      envMapIntensity: 0.7,
    }),
  );

  const epoxyFloor = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_Epoxy_ConcreteFloor',
      color: 0xe3e6e3,
      map: tex.epoxyFloorAlbedo,
      roughnessMap: tex.epoxyFloorRoughness,
      normalMap: tex.epoxyFloorNormal,
      normalScale: new THREE.Vector2(0.48, 0.48),
      roughness: 0.43,
      metalness: 0.03,
      clearcoat: isSoftwareGl ? 0 : 0.28,
      clearcoatRoughness: 0.34,
      envMapIntensity: 0.72,
    }),
  );

  const wetTileFloor = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_QuarryTile_WetFloor',
      color: 0xc8cfd4,
      map: tex.quarryFloorAlbedo,
      normalMap: tex.quarryFloorNormal,
      normalScale: new THREE.Vector2(0.62, 0.62),
      roughnessMap: tex.quarryFloorRoughness,
      roughness: 0.58,
      metalness: 0.03,
      envMapIntensity: 0.68,
    }),
  );

  const bathWallTile = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_Ceramic_BathTile',
      color: 0xeef2f3,
      map: tex.bathTileAlbedo,
      normalMap: tex.bathTileNormal,
      normalScale: new THREE.Vector2(0.64, 0.64),
      roughnessMap: tex.bathTileRoughness,
      roughness: 0.26,
      metalness: 0.04,
      clearcoat: isSoftwareGl ? 0 : 0.44,
      clearcoatRoughness: 0.22,
      envMapIntensity: 0.78,
    }),
  );

  const pontiacBrick = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Pontiac_1973Brick',
      color: 0xf0eae1,
      map: tex.pontiacBrickAlbedo,
      normalMap: tex.pontiacBrickNormal,
      normalScale: new THREE.Vector2(1.02, 1.02),
      roughnessMap: tex.pontiacBrickRoughness,
      roughness: 0.92,
      metalness: 0.02,
      envMapIntensity: 0.48,
    }),
  );

  const precastConcrete = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Precast_Concrete',
      color: 0xd2cfc6,
      map: tex.precastConcreteAlbedo,
      normalMap: tex.cmuBlockNormal,
      normalScale: new THREE.Vector2(0.36, 0.36),
      roughnessMap: tex.cmuBlockRoughness,
      roughness: 0.86,
      metalness: 0.02,
      envMapIntensity: 0.56,
    }),
  );

  const asphaltLot = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Telegraph_Asphalt',
      color: 0xd8dce2,
      map: tex.asphaltAlbedo,
      normalMap: tex.epoxyFloorNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughnessMap: tex.asphaltRoughness,
      roughness: 0.9,
      metalness: 0.02,
      envMapIntensity: 0.72,
    }),
  );

  const ceilingGrid = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Acoustic_CeilingGrid',
      color: 0xdce0da,
      map: tex.ceilingGridAlbedo,
      normalMap: tex.ceilingGridNormal,
      normalScale: new THREE.Vector2(0.52, 0.52),
      roughness: 0.9,
      metalness: 0.03,
      envMapIntensity: 0.38,
    }),
  );

  const securitySteelDark = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_SecuritySteel_Frame',
      color: 0x4b5563,
      map: tex.paintedBarSteelAlbedo,
      normalMap: tex.paintedBarSteelNormal,
      normalScale: new THREE.Vector2(0.38, 0.38),
      roughnessMap: tex.paintedBarSteelRoughness,
      roughness: 0.52,
      metalness: 0.28,
      envMapIntensity: 0.72,
    }),
  );

  const cellBarSteel = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_CellBars_PaintedSteel',
      color: 0x778391,
      map: tex.paintedBarSteelAlbedo,
      normalMap: tex.paintedBarSteelNormal,
      normalScale: new THREE.Vector2(0.44, 0.44),
      roughnessMap: tex.paintedBarSteelRoughness,
      roughness: 0.44,
      metalness: 0.34,
      clearcoat: isSoftwareGl ? 0 : 0.14,
      clearcoatRoughness: 0.3,
      envMapIntensity: 0.82,
    }),
  );

  const cellBarWeldCollar = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_CellBars_ForgedCollar',
      color: 0x5c6774,
      map: tex.paintedBarSteelAlbedo,
      normalMap: tex.paintedBarSteelNormal,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughnessMap: tex.paintedBarSteelRoughness,
      roughness: 0.48,
      metalness: 0.38,
      envMapIntensity: 0.82,
    }),
  );

  const stainlessSteel = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_Brushed_StainlessSteel',
      color: 0xd8dfe5,
      map: tex.weatheredSteelAlbedo,
      normalMap: tex.stainlessBrushedNormal,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughnessMap: tex.stainlessBrushedRoughness,
      roughness: 0.34,
      metalness: 0.84,
      anisotropy: isSoftwareGl ? 0 : 0.6,
      clearcoat: isSoftwareGl ? 0 : 0.12,
      clearcoatRoughness: 0.3,
      envMapIntensity: 0.92,
    }),
  );

  const chromeMirror = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Polished_SecurityMirror',
      color: 0xe4ebf2,
      roughnessMap: tex.stainlessBrushedRoughness,
      roughness: 0.12,
      metalness: 0.88,
      envMapIntensity: 1.95,
    }),
  );

  const galvanizedRack = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Galvanized_Shelving',
      color: 0xa2acb6,
      map: tex.weatheredSteelAlbedo,
      normalMap: tex.stainlessBrushedNormal,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughnessMap: tex.stainlessBrushedRoughness,
      roughness: 0.44,
      metalness: 0.78,
      envMapIntensity: 1.05,
    }),
  );

  const hvacDuctMetal = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_MEP_HVACGalvanized',
      color: 0xa4aeb8,
      map: tex.weatheredSteelAlbedo,
      normalMap: tex.stainlessBrushedNormal,
      normalScale: new THREE.Vector2(0.24, 0.24),
      roughnessMap: tex.stainlessBrushedRoughness,
      roughness: 0.48,
      metalness: 0.62,
      envMapIntensity: 0.78,
    }),
  );

  const firePipeRed = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_MEP_FireSprinklerRed',
      color: 0x991b1b,
      roughnessMap: tex.stainlessBrushedRoughness,
      roughness: 0.4,
      metalness: 0.34,
      envMapIntensity: 0.92,
    }),
  );

  const counterLaminate = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_BookingCounter_Top',
      color: 0x454d56,
      map: tex.weatheredSteelAlbedo,
      normalMap: tex.stainlessBrushedNormal,
      normalScale: new THREE.Vector2(0.14, 0.14),
      roughnessMap: tex.stainlessBrushedRoughness,
      roughness: 0.42,
      metalness: 0.06,
      clearcoat: isSoftwareGl ? 0 : 0.24,
      clearcoatRoughness: 0.34,
      envMapIntensity: 0.72,
    }),
  );

  const concreteBench = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_CellBench_Concrete',
      color: 0xd2d3cc,
      map: tex.precastConcreteAlbedo,
      normalMap: tex.cmuBlockNormal,
      normalScale: new THREE.Vector2(0.52, 0.52),
      roughnessMap: tex.cmuBlockRoughness,
      roughness: 0.78,
      metalness: 0.04,
      envMapIntensity: 0.74,
    }),
  );

  const ballisticGlass = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_Ballistic_SecurityGlass',
      color: 0xa2c4bc,
      roughnessMap: tex.stainlessBrushedRoughness,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 0.28,
      clearcoat: isSoftwareGl ? 0 : 0.88,
      clearcoatRoughness: 0.08,
      depthWrite: false,
      envMapIntensity: 1.75,
    }),
  );

  const fluorescentEmissive = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Emissive_FluorescentTube',
      color: 0xf4f7f2,
      map: tex.trofferLensAlbedo,
      emissive: 0xd6efe7,
      emissiveMap: tex.trofferLensAlbedo,
      emissiveIntensity: 1.85,
      roughness: 0.32,
      metalness: 0.05,
    }),
  );

  const exitRedEmissive = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Emissive_ExitSignRed',
      color: 0xff3b3b,
      emissive: 0xef4444,
      emissiveIntensity: 2.25,
      roughness: 0.22,
      metalness: 0.0,
    }),
  );

  const ledGreenEmissive = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Emissive_InterlockGreen',
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 2.1,
      roughness: 0.2,
      metalness: 0.0,
    }),
  );

  const amberWallPackEmissive = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Emissive_AmberWallPack',
      color: 0xffb347,
      emissive: 0xe67e12,
      emissiveIntensity: 1.45,
      roughness: 0.32,
      metalness: 0.04,
    }),
  );

  const yellowSafetyLine = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Floor_YellowSafetyLine',
      color: 0xb88b1e,
      roughness: 0.68,
      metalness: 0.03,
      envMapIntensity: 0.45,
    }),
  );

  const hazardFloorStripMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Floor_HazardStandLine',
      color: 0xffffff,
      map: tex.hazardLineAlbedo,
      roughness: 0.58,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  const jumpsuitOrange = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_Uniform_OrangeJumpsuit',
      color: 0xc25120,
      map: tex.clothTwillAlbedo,
      normalMap: tex.clothTwillNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: tex.clothTwillRoughness,
      roughness: 0.94,
      metalness: 0.0,
      sheen: isSoftwareGl ? 0 : 0.38,
      sheenRoughness: 0.88,
      sheenColor: new THREE.Color(0xd9845a),
      envMapIntensity: 0.36,
    }),
  );

  const jumpsuitOrangeTrim = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_Uniform_OrangeJumpsuitSeam',
      color: 0x963912,
      map: tex.clothTwillAlbedo,
      normalMap: tex.clothTwillNormal,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughnessMap: tex.clothTwillRoughness,
      roughness: 0.96,
      metalness: 0.0,
      sheen: isSoftwareGl ? 0 : 0.3,
      sheenRoughness: 0.9,
      sheenColor: new THREE.Color(0xb86a46),
      envMapIntensity: 0.34,
    }),
  );

  const inmateBackStencilMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Uniform_BackStencil',
      color: 0xffffff,
      map: tex.inmateBackStencilMap,
      normalMap: tex.clothTwillNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.36,
    }),
  );

  const inmateChestTagMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Uniform_ChestIDTag',
      color: 0xffffff,
      map: tex.inmateChestTagMap,
      roughness: 0.88,
      metalness: 0.0,
    }),
  );

  const trusteeGreen = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_Uniform_TrusteeGreen',
      color: 0x2b5d3f,
      map: tex.clothTwillAlbedo,
      normalMap: tex.clothTwillNormal,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughnessMap: tex.clothTwillRoughness,
      roughness: 0.93,
      metalness: 0.0,
      sheen: isSoftwareGl ? 0 : 0.34,
      sheenRoughness: 0.88,
      sheenColor: new THREE.Color(0x528065),
      envMapIntensity: 0.36,
    }),
  );

  const uniformWhite = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_Uniform_WhiteThermal',
      color: 0xdfdcd5,
      map: tex.clothTwillAlbedo,
      normalMap: tex.clothTwillNormal,
      normalScale: new THREE.Vector2(0.38, 0.38),
      roughnessMap: tex.clothTwillRoughness,
      roughness: 0.92,
      metalness: 0.0,
      sheen: isSoftwareGl ? 0 : 0.32,
      sheenRoughness: 0.88,
      sheenColor: new THREE.Color(0xeae7e0),
      envMapIntensity: 0.38,
    }),
  );

  const blanketGray = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_Wool_BlanketGray',
      color: 0x5c636b,
      map: tex.clothTwillAlbedo,
      normalMap: tex.clothTwillNormal,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughnessMap: tex.clothTwillRoughness,
      roughness: 0.96,
      metalness: 0.0,
      sheen: isSoftwareGl ? 0 : 0.42,
      sheenRoughness: 0.92,
      sheenColor: new THREE.Color(0x7c838b),
      envMapIntensity: 0.34,
    }),
  );

  const propertyBagClear = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_PropertyBag_Plastic',
      color: 0xe6eef6,
      roughness: 0.16,
      metalness: 0.02,
      transparent: true,
      opacity: 0.5,
      clearcoat: isSoftwareGl ? 0 : 0.88,
      clearcoatRoughness: 0.1,
      depthWrite: false,
      envMapIntensity: 1.4,
    }),
  );

  const civilianDenim = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_Civilian_Denim',
      color: 0x354d6b,
      map: tex.clothTwillAlbedo,
      normalMap: tex.clothTwillNormal,
      normalScale: new THREE.Vector2(0.62, 0.62),
      roughnessMap: tex.clothTwillRoughness,
      roughness: 0.93,
      metalness: 0.0,
      sheen: isSoftwareGl ? 0 : 0.36,
      sheenRoughness: 0.9,
      sheenColor: new THREE.Color(0x5c728d),
      envMapIntensity: 0.36,
    }),
  );

  const civilianHoodieDark = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_Civilian_HoodieDark',
      color: 0x2a2f37,
      map: tex.clothTwillAlbedo,
      normalMap: tex.clothTwillNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: tex.clothTwillRoughness,
      roughness: 0.95,
      metalness: 0.0,
      sheen: isSoftwareGl ? 0 : 0.36,
      sheenRoughness: 0.9,
      sheenColor: new THREE.Color(0x4c525c),
      envMapIntensity: 0.34,
    }),
  );

  const civilianJacketOlive = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_Civilian_JacketOlive',
      color: 0x4b553d,
      map: tex.clothTwillAlbedo,
      normalMap: tex.clothTwillNormal,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughnessMap: tex.clothTwillRoughness,
      roughness: 0.88,
      metalness: 0.02,
      sheen: isSoftwareGl ? 0 : 0.28,
      sheenRoughness: 0.88,
      sheenColor: new THREE.Color(0x6d775d),
      envMapIntensity: 0.38,
    }),
  );

  const hairDark = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Figure_HairDark',
      color: 0x1b1918,
      normalMap: tex.clothTwillNormal,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughness: 0.86,
      metalness: 0.02,
      envMapIntensity: 0.36,
    }),
  );
  const hairBrown = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Figure_HairBrown',
      color: 0x4e3727,
      normalMap: tex.clothTwillNormal,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughness: 0.84,
      metalness: 0.02,
      envMapIntensity: 0.36,
    }),
  );

  const skinToneA = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Figure_SkinA',
      color: 0xcfa082,
      roughnessMap: tex.clothTwillRoughness,
      roughness: 0.72,
      metalness: 0.0,
      envMapIntensity: 0.28,
    }),
  );
  const skinToneB = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Figure_SkinB',
      color: 0x784c33,
      roughnessMap: tex.clothTwillRoughness,
      roughness: 0.71,
      metalness: 0.0,
      envMapIntensity: 0.28,
    }),
  );
  const skinToneC = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Figure_SkinC',
      color: 0xad7858,
      roughnessMap: tex.clothTwillRoughness,
      roughness: 0.72,
      metalness: 0.0,
      envMapIntensity: 0.28,
    }),
  );

  const eyeSclera = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Figure_EyeSclera',
      color: 0xd2d0ca,
      roughness: 0.52,
      metalness: 0.0,
    }),
  );

  const deputyNavy = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_Deputy_UniformNavy',
      color: 0x1c2b42,
      map: tex.clothTwillAlbedo,
      normalMap: tex.clothTwillNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: tex.clothTwillRoughness,
      roughness: 0.84,
      metalness: 0.02,
      sheen: isSoftwareGl ? 0 : 0.24,
      sheenRoughness: 0.86,
      sheenColor: new THREE.Color(0x3a4d68),
      envMapIntensity: 0.4,
    }),
  );

  const deputyLeather = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Deputy_DutyLeather',
      color: 0x191c20,
      normalMap: tex.paintedBarSteelNormal,
      normalScale: new THREE.Vector2(0.24, 0.24),
      roughness: 0.34,
      metalness: 0.14,
      envMapIntensity: 1.05,
    }),
  );

  const brassGold = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Sheriff_GoldBadge',
      color: 0xe8bc42,
      roughness: 0.2,
      metalness: 0.92,
      envMapIntensity: 1.4,
    }),
  );

  const clipboardWood = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Prop_ClipboardMasonite',
      color: 0x7b5436,
      roughness: 0.78,
      metalness: 0.02,
    }),
  );

  const paperWhite = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Prop_IntakeFormPaper',
      color: 0xf1f5f9,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );

  const makeSignMat = (name: string, map: THREE.CanvasTexture, emissive = 0.0) =>
    reg(
      new THREE.MeshStandardMaterial({
        name,
        color: 0xffffff,
        map,
        emissive: emissive > 0 ? 0xffffff : 0x000000,
        emissiveMap: emissive > 0 ? map : null,
        emissiveIntensity: emissive,
        roughness: 0.48,
        metalness: 0.08,
      }),
    );

  const mugshotChartMat = makeSignMat('OCJail_Mugshot_HeightChart', tex.mugshotChartMap, 0.0);
  const bookingSignMainMat = makeSignMat('OCJail_Sign_BookingHeader', tex.bookingSignMainMap, 0.0);
  const windowHeaderMats = [
    makeSignMat('OCJail_Sign_Window1', tex.windowHeader1Map, 0.0),
    makeSignMat('OCJail_Sign_Window2', tex.windowHeader2Map, 0.0),
    makeSignMat('OCJail_Sign_Window3', tex.windowHeader3Map, 0.0),
  ];
  const exteriorSignMat = makeSignMat('OCJail_Sign_ExteriorTelegraph', tex.exteriorSignMap, 0.0);
  const roomSignClothingMat = makeSignMat('OCJail_Sign_ClothingRoom', tex.roomSignClothingMap, 0.0);
  const roomSignBathroomMat = makeSignMat('OCJail_Sign_Bathroom', tex.roomSignBathroomMap, 0.0);
  const roomSignSallyPortMat = makeSignMat('OCJail_Sign_SallyPort', tex.roomSignSallyPortMap, 0.0);
  const cellNumberMats = tex.cellNumberMaps.map((m, i) =>
    makeSignMat(`OCJail_Sign_Cell_${i + 1}`, m, 0.0),
  );

  const cctvMonitorMat = makeSignMat('OCJail_Emissive_CCTVWall', tex.cctvMonitorWallMap, 0.92);
  const terminalScreenMat = makeSignMat('OCJail_Emissive_CLEMISTerminal', tex.desktopTerminalMap, 0.85);
  const bulletinBoardMat = makeSignMat('OCJail_Prop_BulletinBoard', tex.bulletinBoardMap, 0.0);
  const digitalClockMat = makeSignMat('OCJail_Emissive_DigitalClock', tex.digitalClockMap, 1.15);
  const sheriffSealMat = makeSignMat('OCJail_Decal_SheriffSeal', tex.sheriffSealMap, 0.0);
  const phoneKeypadMat = makeSignMat('OCJail_Prop_PhoneKeypad', tex.phoneKeypadMap, 0.0);
  const roomSignMugshotMat = makeSignMat('OCJail_Sign_Mugshot', tex.roomSignMugshotMap, 0.0);
  const washHandsSignMat = makeSignMat('OCJail_Sign_WashHands', tex.washHandsSignMap, 0.0);
  const dressInSignMat = makeSignMat('OCJail_Sign_DressIn', tex.dressInSignMap, 0.0);
  const wetFloorSignMat = makeSignMat('OCJail_Prop_WetFloorSign', tex.wetFloorSignMap, 0.0);
  const windowStickerMat = makeSignMat('OCJail_Decal_WindowSticker', tex.windowStickerMap, 0.0);
  const mugshotFootprintMat = makeSignMat('OCJail_Decal_MugshotFootprint', tex.mugshotFootprintMap, 0.0);

  const bucketBlue = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Prop_JanitorBucketBlue',
      color: 0x1d4ed8,
      roughness: 0.42,
      metalness: 0.04,
    }),
  );

  const cardboardBrown = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Prop_CardboardBox',
      color: 0x9c7b56,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );

  const mattressVinyl = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Prop_InmateMattress',
      color: 0x4b5c6e,
      roughness: 0.62,
      metalness: 0.04,
    }),
  );

  const showerCurtainVinyl = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'OCJail_Prop_ShowerVinylCurtain',
      color: 0xdbe6ea,
      roughness: 0.36,
      metalness: 0.0,
      transparent: true,
      opacity: 0.66,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );

  const aoStripMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'OCJail_AO_FloorContactStrip',
      map: tex.aoShadowStripMap,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const aoCircleMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'OCJail_AO_FloorContactCircle',
      map: tex.aoShadowCircleMap,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );

  const propertyScaleDisplayMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Property_ScaleLCD',
      map: tex.propertyScaleDisplayMap,
      emissive: 0x34d399,
      emissiveMap: tex.propertyScaleDisplayMap,
      emissiveIntensity: 0.72,
      roughness: 0.22,
      metalness: 0.08,
    }),
  );

  const propertyShelfSizeStripMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Property_ShelfSizeStrip',
      map: tex.propertyShelfSizeStripMap,
      roughness: 0.42,
      metalness: 0.05,
    }),
  );

  const propertyClaimTagMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Property_ClaimTag',
      map: tex.propertyClaimTagMap,
      roughness: 0.56,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
  );

  const propertyCartonStencilMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Property_CartonStencil',
      map: tex.propertyCartonStencilMap,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );

  const clayBakeMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'OCJail_Lightmap_ClayPreview',
      color: 0xd8dce2,
      roughness: 0.82,
      metalness: 0.0,
    }),
  );

  // Inject world-space architectural weathering, anti-tiling macro variation & baseboard/cove AO
  applyJailArchitecturalShaderDetail(cmuWall, {
    key: 'cmu_wall',
    noiseScale: 0.34,
    macroVar: 0.14,
    roughVar: 0.14,
    groundAo: 0.22,
    interiorAo: 0.24,
  });
  applyJailArchitecturalShaderDetail(cmuWallAccentStripe, {
    key: 'cmu_stripe',
    noiseScale: 0.34,
    macroVar: 0.12,
    roughVar: 0.12,
    groundAo: 0.06,
    interiorAo: 0.12,
  });
  applyJailArchitecturalShaderDetail(epoxyFloor, {
    key: 'epoxy_floor',
    noiseScale: 0.22,
    macroVar: 0.16,
    roughVar: 0.22,
    groundAo: 0.04,
  });
  applyJailArchitecturalShaderDetail(wetTileFloor, {
    key: 'wet_tile',
    noiseScale: 0.38,
    macroVar: 0.14,
    roughVar: 0.18,
    groundAo: 0.05,
  });
  applyJailArchitecturalShaderDetail(bathWallTile, {
    key: 'bath_tile',
    noiseScale: 0.42,
    macroVar: 0.1,
    roughVar: 0.12,
    groundAo: 0.16,
    interiorAo: 0.14,
  });
  applyJailArchitecturalShaderDetail(pontiacBrick, {
    key: 'pontiac_brick',
    noiseScale: 0.24,
    macroVar: 0.2,
    roughVar: 0.16,
    groundAo: 0.26,
    exteriorPatina: 0.32,
  });
  applyJailArchitecturalShaderDetail(precastConcrete, {
    key: 'precast_concrete',
    noiseScale: 0.26,
    macroVar: 0.18,
    roughVar: 0.16,
    groundAo: 0.22,
    exteriorPatina: 0.22,
  });
  applyJailArchitecturalShaderDetail(asphaltLot, {
    key: 'asphalt_lot',
    noiseScale: 0.14,
    macroVar: 0.24,
    roughVar: 0.24,
    groundAo: 0.04,
    wetPuddles: 0.45,
  });
  applyJailArchitecturalShaderDetail(ceilingGrid, {
    key: 'ceiling_grid',
    noiseScale: 0.36,
    macroVar: 0.12,
    roughVar: 0.1,
    groundAo: 0.0,
  });
  applyJailArchitecturalShaderDetail(hvacDuctMetal, {
    key: 'hvac_duct',
    noiseScale: 0.55,
    macroVar: 0.14,
    roughVar: 0.16,
    groundAo: 0.0,
    interiorAo: 0.18,
  });
  applyJailArchitecturalShaderDetail(concreteBench, {
    key: 'concrete_bench',
    noiseScale: 0.45,
    macroVar: 0.14,
    roughVar: 0.14,
    groundAo: 0.24,
  });
  applyJailArchitecturalShaderDetail(counterLaminate, {
    key: 'counter_laminate',
    noiseScale: 0.48,
    macroVar: 0.1,
    roughVar: 0.12,
    groundAo: 0.1,
  });

  return {
    cmuWall,
    cmuWallAccentStripe,
    rubberBaseDark,
    epoxyFloor,
    wetTileFloor,
    bathWallTile,
    pontiacBrick,
    precastConcrete,
    asphaltLot,
    ceilingGrid,
    securitySteelDark,
    cellBarSteel,
    cellBarWeldCollar,
    stainlessSteel,
    chromeMirror,
    galvanizedRack,
    hvacDuctMetal,
    firePipeRed,
    counterLaminate,
    concreteBench,
    ballisticGlass,
    fluorescentEmissive,
    exitRedEmissive,
    ledGreenEmissive,
    amberWallPackEmissive,
    yellowSafetyLine,
    hazardFloorStripMat,
    jumpsuitOrange,
    jumpsuitOrangeTrim,
    inmateBackStencilMat,
    inmateChestTagMat,
    trusteeGreen,
    uniformWhite,
    blanketGray,
    propertyBagClear,
    civilianDenim,
    civilianHoodieDark,
    civilianJacketOlive,
    hairDark,
    hairBrown,
    skinToneA,
    skinToneB,
    skinToneC,
    eyeSclera,
    deputyNavy,
    deputyLeather,
    brassGold,
    clipboardWood,
    paperWhite,
    mugshotChartMat,
    bookingSignMainMat,
    windowHeaderMats,
    exteriorSignMat,
    roomSignClothingMat,
    roomSignBathroomMat,
    roomSignSallyPortMat,
    cellNumberMats,
    cctvMonitorMat,
    terminalScreenMat,
    bulletinBoardMat,
    digitalClockMat,
    sheriffSealMat,
    phoneKeypadMat,
    roomSignMugshotMat,
    washHandsSignMat,
    dressInSignMat,
    wetFloorSignMat,
    windowStickerMat,
    mugshotFootprintMat,
    bucketBlue,
    cardboardBrown,
    propertyScaleDisplayMat,
    propertyShelfSizeStripMat,
    propertyClaimTagMat,
    propertyCartonStencilMat,
    mattressVinyl,
    showerCurtainVinyl,
    aoStripMat,
    aoCircleMat,
    clayBakeMat,
    setWireframe: (enabled: boolean) => {
      for (const m of all) {
        if ('wireframe' in m) {
          (m as THREE.MeshStandardMaterial).wireframe = enabled;
        }
      }
    },
    setFluorescentIntensity: (mult: number) => {
      const m = Math.max(0.35, Math.min(2.0, mult));
      fluorescentEmissive.emissiveIntensity = 2.15 * m;
      amberWallPackEmissive.emissiveIntensity = 2.1 * m;
      cctvMonitorMat.emissiveIntensity = 0.92 * Math.min(1.3, m);
      terminalScreenMat.emissiveIntensity = 0.85 * Math.min(1.3, m);
    },
    dispose: () => {
      for (const m of all) m.dispose();
    },
  };
}
