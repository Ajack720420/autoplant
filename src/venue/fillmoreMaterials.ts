import * as THREE from 'three';
import { FillmoreTextureSet } from './fillmoreTextures';

export interface FillmoreMaterials {
  terraCotta: THREE.MeshStandardMaterial;
  limestoneTrim: THREE.MeshStandardMaterial;
  detroitBrick: THREE.MeshStandardMaterial;
  crimsonDamask: THREE.MeshStandardMaterial;
  fillmoreCarpet: THREE.MeshStandardMaterial;
  lobbyTerrazzo: THREE.MeshPhysicalMaterial;
  creamMarble: THREE.MeshPhysicalMaterial;
  darkMarble: THREE.MeshPhysicalMaterial;
  stageWood: THREE.MeshStandardMaterial;
  ornatePlaster: THREE.MeshStandardMaterial;
  creamPlaster: THREE.MeshStandardMaterial;
  gildedGold: THREE.MeshPhysicalMaterial;
  antiqueBrass: THREE.MeshPhysicalMaterial;
  wroughtIron: THREE.MeshStandardMaterial;
  bronzeFrame: THREE.MeshStandardMaterial;
  mahoganyWood: THREE.MeshPhysicalMaterial;
  crimsonVelvet: THREE.MeshPhysicalMaterial;
  seatVelvet: THREE.MeshPhysicalMaterial;
  marqueeRedEnamel: THREE.MeshPhysicalMaterial;
  trussAluminum: THREE.MeshStandardMaterial;
  speakerCabinetBlack: THREE.MeshStandardMaterial;
  windowGlass: THREE.MeshPhysicalMaterial;
  chandelierCrystal: THREE.MeshPhysicalMaterial;
  warmBulbEmissive: THREE.MeshStandardMaterial;
  sconceGlowEmissive: THREE.MeshStandardMaterial;
  tableLampShadeMat: THREE.MeshStandardMaterial;
  milkGlassGlobeMat: THREE.MeshStandardMaterial;
  marqueeBoardEmissive: THREE.MeshStandardMaterial;
  bladeSignEmissive: THREE.MeshStandardMaterial;
  barBacklightEmissive: THREE.MeshStandardMaterial;
  stageFixtureEmissive: THREE.MeshStandardMaterial;
  stageBeamMat: THREE.ShaderMaterial;
  sidewalkConcrete: THREE.MeshStandardMaterial;
  asphaltRoad: THREE.MeshStandardMaterial;
  posterMatA: THREE.MeshStandardMaterial;
  posterMatB: THREE.MeshStandardMaterial;
  posterMatC: THREE.MeshStandardMaterial;
  consoleMixerMat: THREE.MeshStandardMaterial;
  amberBottleGlass: THREE.MeshPhysicalMaterial;
  clayBakeMat: THREE.MeshStandardMaterial;
  domeMuralMat: THREE.MeshStandardMaterial;
  friezeReliefMat: THREE.MeshStandardMaterial;
  friezeReliefShortMat: THREE.MeshStandardMaterial;
  stainedGlassMat: THREE.MeshStandardMaterial;
  speakerGrilleMat: THREE.MeshStandardMaterial;
  drumHeadMat: THREE.MeshStandardMaterial;
  marqueeCrestMat: THREE.MeshStandardMaterial;
  exitPortalSignMat: THREE.MeshStandardMaterial;
  terrazzoMedallionMat: THREE.MeshPhysicalMaterial;
  addressPlaqueMat: THREE.MeshStandardMaterial;
  boxOfficeSignMat: THREE.MeshStandardMaterial;
  prosceniumCrestMat: THREE.MeshStandardMaterial;
  mirrorGlassMat: THREE.MeshPhysicalMaterial;
  copperPatinaMat: THREE.MeshStandardMaterial;
  guitarSunburstMat: THREE.MeshPhysicalMaterial;
  stageBeamOuterMat: THREE.ShaderMaterial;
  evergreenFoliageMat: THREE.MeshStandardMaterial;
  stageVelourMat: THREE.MeshPhysicalMaterial;
  stageBannerMat: THREE.MeshStandardMaterial;
  brickGhostSignMat: THREE.MeshStandardMaterial;
  exitSignMat: THREE.MeshStandardMaterial;
  portalSignLeftMat: THREE.MeshStandardMaterial;
  portalSignRightMat: THREE.MeshStandardMaterial;
  woodwardSignMat: THREE.MeshStandardMaterial;
  bankerLampGreenMat: THREE.MeshStandardMaterial;
  chromeHardware: THREE.MeshStandardMaterial;
  brushedBrassCymbal: THREE.MeshStandardMaterial;
  velvetGoldTrim: THREE.MeshStandardMaterial;
  stepGlowEmissive: THREE.MeshStandardMaterial;
  aoStripMat: THREE.MeshBasicMaterial;
  aoCircleMat: THREE.MeshBasicMaterial;
  horizonGroundMat: THREE.MeshStandardMaterial;
  palladianWindowInteriorMat: THREE.MeshStandardMaterial;
  setWireframe: (enabled: boolean) => void;
  setStageAccentColor: (hex: string) => void;
  setWarmthIntensity: (mult: number) => void;
  dispose: () => void;
}

interface ArchShaderOptions {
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
 * anti-tiling macro variation, soffit/crevice GI attenuation, and roughness micro-variation
 * into Three.js MeshStandardMaterial / MeshPhysicalMaterial via onBeforeCompile.
 */
function applyArchitecturalShaderDetail<T extends THREE.MeshStandardMaterial>(
  mat: T,
  opts: ArchShaderOptions,
): T {
  const extPatina = opts.exteriorPatina ?? 0.0;
  const intAo = opts.interiorAo ?? 0.0;
  const wetPuddles = opts.wetPuddles ?? 0.0;

  mat.customProgramCacheKey = () => `fillmore_arch_v2_${opts.key}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uArchNoiseScale = { value: opts.noiseScale };
    shader.uniforms.uArchMacroVar = { value: opts.macroVar };
    shader.uniforms.uArchRoughVar = { value: opts.roughVar };
    shader.uniforms.uArchGroundAo = { value: opts.groundAo };
    shader.uniforms.uArchExtPatina = { value: extPatina };
    shader.uniforms.uArchIntAo = { value: intAo };
    shader.uniforms.uArchWetPuddles = { value: wetPuddles };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        varying vec3 vArchWorldPos;
        varying vec3 vArchWorldNormal;
        `,
      )
      .replace(
        '#include <worldpos_vertex>',
        /* glsl */ `
        #include <worldpos_vertex>
        vec4 archWp = vec4( transformed, 1.0 );
        vec3 archWn = objectNormal;
        #ifdef USE_INSTANCING
          archWp = instanceMatrix * archWp;
          archWn = mat3( instanceMatrix ) * archWn;
        #endif
        archWp = modelMatrix * archWp;
        vArchWorldPos = archWp.xyz;
        vArchWorldNormal = normalize( mat3( modelMatrix ) * archWn );
        `,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        /* glsl */ `
        #include <common>
        uniform float uArchNoiseScale;
        uniform float uArchMacroVar;
        uniform float uArchRoughVar;
        uniform float uArchGroundAo;
        uniform float uArchExtPatina;
        uniform float uArchIntAo;
        uniform float uArchWetPuddles;
        varying vec3 vArchWorldPos;
        varying vec3 vArchWorldNormal;

        float archHash31(vec3 p) {
          p = fract(p * 0.1031);
          p += dot(p, p.yzx + 33.33);
          return fract((p.x + p.y) * p.z);
        }
        float archNoise3(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(
              mix(archHash31(i + vec3(0.0, 0.0, 0.0)), archHash31(i + vec3(1.0, 0.0, 0.0)), f.x),
              mix(archHash31(i + vec3(0.0, 1.0, 0.0)), archHash31(i + vec3(1.0, 1.0, 0.0)), f.x),
              f.y
            ),
            mix(
              mix(archHash31(i + vec3(0.0, 0.0, 1.0)), archHash31(i + vec3(1.0, 0.0, 1.0)), f.x),
              mix(archHash31(i + vec3(0.0, 1.0, 1.0)), archHash31(i + vec3(1.0, 1.0, 1.0)), f.x),
              f.y
            ),
            f.z
          );
        }
        float archFbm(vec3 p) {
          return 0.62 * archNoise3(p) + 0.38 * archNoise3(p * 2.13 + vec3(17.1, 31.7, 11.3));
        }
        `,
      )
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
        #include <color_fragment>
        float archMacro = archFbm(vArchWorldPos * uArchNoiseScale);
        float archFine = archNoise3(vArchWorldPos * (uArchNoiseScale * 3.8) + vec3(4.2, 7.1, 2.9));
        float archTone = 1.0 + (archMacro - 0.5) * uArchMacroVar + (archFine - 0.5) * (uArchMacroVar * 0.42);

        // Directional bounce / soffit crevice occlusion
        float archSoffit = mix(1.0, 0.78, smoothstep(-0.12, -0.82, vArchWorldNormal.y));
        float archUpLift = 1.0 + 0.035 * smoothstep(0.35, 0.92, vArchWorldNormal.y);

        // Ground / floor-contact ambient occlusion
        float archAo = 1.0 - uArchGroundAo * (1.0 - smoothstep(-0.08, 0.85, vArchWorldPos.y));

        // Exterior rainwater soot streaks beneath cornice & street splash zone
        if (uArchExtPatina > 0.001) {
          float streak = archNoise3(vec3(vArchWorldPos.x * 1.45, vArchWorldPos.y * 0.18, vArchWorldPos.z * 1.45));
          float topBand = smoothstep(13.2, 16.5, vArchWorldPos.y) * smoothstep(18.5, 16.2, vArchWorldPos.y);
          float splashBand = 1.0 - smoothstep(0.0, 1.45, vArchWorldPos.y);
          float beltBand = exp(-pow((vArchWorldPos.y - 5.95) * 1.6, 2.0)) * 0.55;
          float grime = (topBand * 0.72 + splashBand * 0.68 + beltBand) * (0.45 + 0.55 * streak);
          archAo *= (1.0 - uArchExtPatina * grime);
        }

        // Interior baseboard, mezzanine soffit & ceiling cove GI transitions
        if (uArchIntAo > 0.001) {
          float mezzBand = exp(-pow((vArchWorldPos.y - 4.35) * 1.9, 2.0)) * 0.48;
          float ceilBand = smoothstep(13.6, 15.6, vArchWorldPos.y) * 0.42;
          archAo *= (1.0 - uArchIntAo * (mezzBand + ceilBand));
        }

        diffuseColor.rgb *= clamp(archTone * archSoffit * archUpLift * archAo, 0.56, 1.16);
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `
        #include <roughnessmap_fragment>
        float archRoughMod = (archFbm(vArchWorldPos * (uArchNoiseScale * 1.35) + vec3(9.3)) - 0.5) * uArchRoughVar;
        roughnessFactor = clamp(roughnessFactor + archRoughMod, 0.06, 0.99);
        if (uArchWetPuddles > 0.001 && vArchWorldNormal.y > 0.65) {
          float puddle = smoothstep(0.46, 0.74, archFbm(vec3(vArchWorldPos.x * 0.13, 0.0, vArchWorldPos.z * 0.13)));
          roughnessFactor = mix(roughnessFactor, 0.24, puddle * uArchWetPuddles);
          diffuseColor.rgb *= mix(1.0, 0.76, puddle * uArchWetPuddles);
        }
        `,
      );
  };
  return mat;
}

/**
 * Creates a soft-edged volumetric concert light-beam shader using view-space Fresnel edge falloff
 * and smooth vertical attenuation so stage haze beams dissolve naturally without hard cone edges.
 */
function createVolumetricBeamMaterial(
  name: string,
  colorHex: string,
  baseOpacity: number,
  edgePower: number,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    name,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: baseOpacity },
      uEdgePower: { value: edgePower },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormalView = normalize(normalMatrix * normal);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uEdgePower;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        // Smooth Fresnel silhouette fade (zero opacity at cone grazing edges)
        float ndv = abs(dot(normalize(vNormalView), viewDir));
        float edgeFade = pow(clamp(ndv, 0.0, 1.0), uEdgePower);
        // Smooth vertical cone falloff (bright near fixture lens at vUv.y = 1.0, misty fade at floor = 0.0)
        float topFade = smoothstep(1.0, 0.88, vUv.y);
        float bottomFade = smoothstep(0.0, 0.42, vUv.y);
        float verticalAtten = (0.35 + 0.65 * pow(vUv.y, 1.35)) * topFade * bottomFade;
        float alpha = uOpacity * edgeFade * verticalAtten;
        if (alpha < 0.002) discard;
        // Slightly warmer, hotter white core near the fixture lens
        vec3 coreTint = mix(uColor, vec3(1.0, 0.94, 0.82), pow(vUv.y, 2.4) * 0.45);
        gl_FragColor = vec4(coreTint * alpha, alpha);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

export function createFillmoreMaterials(
  tex: FillmoreTextureSet,
  isSoftwareGl: boolean,
): FillmoreMaterials {
  const allMats: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    allMats.push(m);
    return m;
  };

  // --- Exterior & Architectural Masonry ---
  const terraCotta = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_TerraCotta_Facade',
      color: 0xffffff,
      map: tex.terraCottaAlbedo,
      normalMap: tex.terraCottaNormal,
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughnessMap: tex.terraCottaRoughness,
      roughness: 0.72,
      metalness: 0.04,
      envMapIntensity: 1.05,
      dithering: true,
    }),
  );

  const limestoneTrim = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Limestone_Trim',
      color: 0xe2d6c2,
      map: tex.limestoneAlbedo,
      normalMap: tex.limestoneNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: tex.limestoneRoughness,
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.65,
      dithering: true,
    }),
  );

  const detroitBrick = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Detroit_Brick',
      color: 0xffffff,
      map: tex.detroitBrickAlbedo,
      normalMap: tex.detroitBrickNormal,
      normalScale: new THREE.Vector2(0.92, 0.92),
      roughnessMap: tex.detroitBrickRoughness,
      roughness: 0.98,
      metalness: 0.02,
      envMapIntensity: 0.65,
      dithering: true,
    }),
  );

  // --- Interior Damask, Carpets & Polished Stone ---
  const crimsonDamask = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Crimson_Damask',
      color: 0xffffff,
      map: tex.crimsonDamaskAlbedo,
      normalMap: tex.crimsonDamaskNormal,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: tex.crimsonDamaskRoughness,
      roughness: 0.94,
      metalness: 0.05,
      envMapIntensity: 0.85,
      dithering: true,
    }),
  );

  const fillmoreCarpet = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Ornate_Carpet',
      color: 0xffffff,
      map: tex.fillmoreCarpetAlbedo,
      normalMap: tex.fillmoreCarpetNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.95,
      metalness: 0.0,
      envMapIntensity: 0.55,
      dithering: true,
    }),
  );

  const lobbyTerrazzo = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'Fillmore_Lobby_Terrazzo',
      color: 0xffffff,
      map: tex.lobbyTerrazzoAlbedo,
      normalMap: tex.lobbyTerrazzoNormal,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughnessMap: tex.lobbyTerrazzoRoughness,
      roughness: 0.85,
      metalness: 0.06,
      clearcoat: isSoftwareGl ? 0.35 : 0.65,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.35,
      dithering: true,
    }),
  );

  const creamMarble = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'Fillmore_Cream_Marble',
      color: 0xe3d5be,
      map: tex.creamMarbleAlbedo,
      normalMap: tex.limestoneNormal,
      normalScale: new THREE.Vector2(0.22, 0.22),
      roughnessMap: tex.marbleRoughness,
      roughness: 0.88,
      metalness: 0.03,
      clearcoat: isSoftwareGl ? 0.16 : 0.35,
      clearcoatRoughness: 0.28,
      envMapIntensity: 0.92,
      dithering: true,
    }),
  );

  const darkMarble = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'Fillmore_Dark_Marble',
      color: 0xffffff,
      map: tex.darkMarbleAlbedo,
      normalMap: tex.limestoneNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughnessMap: tex.marbleRoughness,
      roughness: 0.78,
      metalness: 0.06,
      clearcoat: isSoftwareGl ? 0.35 : 0.75,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.35,
      dithering: true,
    }),
  );

  const stageWood = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Stage_Hardwood',
      color: 0xffffff,
      map: tex.stageWoodAlbedo,
      normalMap: tex.stageWoodNormal,
      normalScale: new THREE.Vector2(0.62, 0.62),
      roughnessMap: tex.stageWoodRoughness,
      roughness: 0.92,
      metalness: 0.04,
      envMapIntensity: 0.95,
      dithering: true,
    }),
  );

  const ornatePlaster = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Ornate_Plaster',
      color: 0xffffff,
      map: tex.ornatePlasterAlbedo,
      normalMap: tex.ornatePlasterNormal,
      normalScale: new THREE.Vector2(0.78, 0.78),
      roughness: 0.72,
      metalness: 0.12,
      envMapIntensity: 0.85,
      dithering: true,
    }),
  );

  const creamPlaster = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Cream_Plaster',
      color: 0xd4c1a1,
      map: tex.limestoneAlbedo,
      normalMap: tex.limestoneNormal,
      normalScale: new THREE.Vector2(0.38, 0.38),
      roughnessMap: tex.limestoneRoughness,
      roughness: 0.96,
      metalness: 0.02,
      envMapIntensity: 0.62,
      dithering: true,
    }),
  );

  // --- Antique Gilded Gold Leaf, Burnished Brass, Wrought Iron & Bronze ---
  const gildedGold = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'Fillmore_Gilded_GoldLeaf',
      color: 0xebd9b7,
      map: tex.gildedGoldAlbedo,
      normalMap: tex.gildedGoldNormal,
      normalScale: new THREE.Vector2(0.48, 0.48),
      roughnessMap: tex.gildedGoldRoughness,
      roughness: 0.96,
      metalness: 0.84,
      clearcoat: isSoftwareGl ? 0.0 : 0.15,
      clearcoatRoughness: 0.36,
      envMapIntensity: 1.32,
    }),
  );

  const antiqueBrass = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'Fillmore_Antique_Brass',
      color: 0xcab286,
      map: tex.gildedGoldAlbedo,
      normalMap: tex.gildedGoldNormal,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughnessMap: tex.gildedGoldRoughness,
      roughness: 0.98,
      metalness: 0.82,
      envMapIntensity: 1.2,
    }),
  );

  const wroughtIron = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Wrought_Iron',
      color: 0x1d2026,
      normalMap: tex.castMetalNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: tex.castMetalRoughness,
      roughness: 0.96,
      metalness: 0.78,
      envMapIntensity: 1.0,
    }),
  );

  const bronzeFrame = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Architectural_Bronze',
      color: 0x31261e,
      normalMap: tex.castMetalNormal,
      normalScale: new THREE.Vector2(0.36, 0.36),
      roughnessMap: tex.castMetalRoughness,
      roughness: 0.86,
      metalness: 0.82,
      envMapIntensity: 1.25,
    }),
  );

  const mahoganyWood = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'Fillmore_Mahogany_Millwork',
      color: 0xcab49e,
      map: tex.mahoganyWoodAlbedo,
      normalMap: tex.mahoganyWoodNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.62,
      metalness: 0.02,
      clearcoat: 0.0,
      envMapIntensity: 0.52,
      dithering: true,
    }),
  );

  // --- Plush Crushed Theater Velvet (Physical Fabric Sheen!) ---
  const crimsonVelvet = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'Fillmore_Crimson_Velvet',
      color: 0x560b13,
      normalMap: tex.velvetNormal,
      normalScale: new THREE.Vector2(1.08, 1.08),
      roughnessMap: tex.velvetRoughness,
      roughness: 0.96,
      metalness: 0.0,
      sheen: 0.86,
      sheenRoughness: 0.52,
      sheenColor: new THREE.Color(0xa22b37),
      envMapIntensity: 0.58,
      dithering: true,
    }),
  );

  const seatVelvet = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'Fillmore_TheaterSeat_Velvet',
      color: 0xffffff,
      map: tex.seatVelvetAlbedo,
      normalMap: tex.seatVelvetNormal,
      normalScale: new THREE.Vector2(0.92, 0.92),
      roughnessMap: tex.seatVelvetRoughness,
      roughness: 0.96,
      metalness: 0.0,
      sheen: 0.72,
      sheenRoughness: 0.58,
      sheenColor: new THREE.Color(0x8e242d),
      envMapIntensity: 0.55,
      dithering: true,
    }),
  );

  const marqueeRedEnamel = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'Fillmore_Marquee_CrimsonEnamel',
      color: 0x6f1115,
      normalMap: tex.castMetalNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughness: 0.28,
      metalness: 0.36,
      clearcoat: isSoftwareGl ? 0.35 : 0.85,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.3,
    }),
  );

  const trussAluminum = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_StageTruss_Aluminum',
      color: 0x9aa3ae,
      roughnessMap: tex.castMetalRoughness,
      roughness: 0.72,
      metalness: 0.88,
      envMapIntensity: 1.25,
    }),
  );

  const speakerCabinetBlack = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_PA_Cabinet_Black',
      color: 0x131519,
      normalMap: tex.castMetalNormal,
      normalScale: new THREE.Vector2(0.4, 0.4),
      roughness: 0.76,
      metalness: 0.14,
    }),
  );

  // Dark reflective historic architectural glass (catches twilight sky & marquee speculars while showing warm interior)
  const windowGlass = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'Fillmore_Architectural_Glass',
      color: 0x142032,
      emissive: 0x16120c,
      emissiveIntensity: 0.08,
      roughness: 0.05,
      metalness: 0.16,
      transparent: true,
      opacity: isSoftwareGl ? 0.38 : 0.32,
      clearcoat: isSoftwareGl ? 0.45 : 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false,
      envMapIntensity: 2.35,
    }),
  );

  const chandelierCrystal = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'Fillmore_Chandelier_Crystal',
      color: 0xfff5d6,
      emissive: 0xffc25c,
      emissiveIntensity: 1.25,
      roughness: 0.06,
      metalness: 0.18,
      transparent: true,
      opacity: 0.86,
      clearcoat: isSoftwareGl ? 0.3 : 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 2.2,
    }),
  );

  // --- Physically Calibrated Emissives (Triggers subtle optical bloom on GPU!) ---
  const warmBulbEmissive = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Emissive_MarqueeBulb',
      color: 0xfff3d0,
      emissive: 0xffb84d,
      emissiveIntensity: 1.65,
      roughness: 0.24,
      metalness: 0.0,
    }),
  );

  const sconceGlowEmissive = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Emissive_WallSconce',
      color: 0xfbe8c2,
      emissive: 0xf59a2e,
      emissiveIntensity: 1.18,
      roughness: 0.42,
      metalness: 0.0,
    }),
  );

  const tableLampShadeMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Lobby_TableLampShade',
      color: 0xf4dfb4,
      emissive: 0xe68b2e,
      emissiveIntensity: 0.62,
      roughness: 0.82,
      metalness: 0.0,
    }),
  );

  const milkGlassGlobeMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Woodward_MilkGlassGlobe',
      color: 0xfef2d8,
      emissive: 0xf5a63a,
      emissiveIntensity: 0.72,
      roughness: 0.36,
      metalness: 0.04,
    }),
  );

  const marqueeBoardEmissive = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Emissive_MarqueeBoard',
      color: 0xffffff,
      map: tex.marqueeBoardMap,
      emissive: 0xf3c97e,
      emissiveMap: tex.marqueeBoardMap,
      emissiveIntensity: 0.58,
      roughness: 0.42,
      metalness: 0.02,
    }),
  );

  const bladeSignEmissive = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Emissive_BladeSign',
      color: 0xffffff,
      map: tex.bladeSignFaceMap,
      emissive: 0xff9f52,
      emissiveMap: tex.bladeSignFaceMap,
      emissiveIntensity: 1.18,
      roughness: 0.22,
      metalness: 0.1,
    }),
  );

  const barBacklightEmissive = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Emissive_BarBacklight',
      color: 0xffe0a8,
      emissive: 0xffa030,
      emissiveIntensity: 1.35,
      roughness: 0.28,
      metalness: 0.0,
    }),
  );

  const stageFixtureEmissive = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Emissive_StageSpot',
      color: 0xffffff,
      emissive: new THREE.Color('#d97706'),
      emissiveIntensity: 2.8,
      roughness: 0.14,
      metalness: 0.1,
    }),
  );

  // Soft-edged volumetric stage haze shaders (replaces hard geometric cones!)
  const stageBeamMat = reg(
    createVolumetricBeamMaterial('Fillmore_Preview_StageBeam', '#d97706', 0.28, 1.85),
  );

  const stageBeamOuterMat = reg(
    createVolumetricBeamMaterial('Fillmore_Preview_StageBeamOuterHaze', '#d97706', 0.125, 2.25),
  );

  // --- Detroit Woodward Ave Sidewalk & Damp Night Asphalt ---
  const sidewalkConcrete = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Sidewalk_Concrete',
      color: 0xffffff,
      map: tex.sidewalkConcreteAlbedo,
      normalMap: tex.sidewalkConcreteNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughnessMap: tex.sidewalkConcreteRoughness,
      roughness: 0.98,
      metalness: 0.03,
      envMapIntensity: 0.95,
      dithering: true,
    }),
  );

  const asphaltRoad = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Woodward_Asphalt',
      color: 0xffffff,
      map: tex.asphaltAlbedo,
      normalMap: tex.asphaltNormal,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: tex.asphaltRoughness,
      roughness: 0.95,
      metalness: 0.04,
      envMapIntensity: 1.25,
      dithering: true,
    }),
  );

  const makePosterMat = (name: string, map: THREE.CanvasTexture) =>
    reg(
      new THREE.MeshStandardMaterial({
        name,
        color: 0xffffff,
        map,
        emissive: 0xffefd0,
        emissiveMap: map,
        emissiveIntensity: 0.36,
        roughness: 0.22,
        metalness: 0.02,
      }),
    );

  const posterMatA = makePosterMat('Fillmore_Poster_DetroitSoul', tex.posterMapA);
  const posterMatB = makePosterMat('Fillmore_Poster_MotorCity', tex.posterMapB);
  const posterMatC = makePosterMat('Fillmore_Poster_State1925', tex.posterMapC);

  const consoleMixerMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_FOH_ConsoleSurface',
      color: 0xffffff,
      map: tex.consoleMixerMap,
      emissive: 0xffffff,
      emissiveMap: tex.consoleMixerMap,
      emissiveIntensity: 0.62,
      roughness: 0.24,
      metalness: 0.24,
    }),
  );

  const amberBottleGlass = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'Fillmore_Bar_BottleGlass',
      color: 0x9a4208,
      roughness: 0.1,
      metalness: 0.06,
      transparent: true,
      opacity: 0.82,
      clearcoat: isSoftwareGl ? 0.3 : 1.0,
      envMapIntensity: 1.6,
    }),
  );

  const clayBakeMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Lightmap_ClayPreview',
      color: 0xd0d4da,
      roughness: 0.84,
      metalness: 0.0,
    }),
  );

  const domeMuralMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Ceiling_DomeMural',
      color: 0xffffff,
      map: tex.domeMuralMap,
      emissive: 0xffe0ad,
      emissiveMap: tex.domeMuralMap,
      emissiveIntensity: 0.22,
      roughness: 0.72,
      metalness: 0.12,
      side: THREE.DoubleSide,
      dithering: true,
    }),
  );

  const friezeReliefMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Frieze_Relief',
      color: 0xffffff,
      map: tex.friezeReliefAlbedo,
      normalMap: tex.friezeReliefNormal,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughness: 0.56,
      metalness: 0.28,
      envMapIntensity: 1.15,
      dithering: true,
    }),
  );

  const friezeReliefShortMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Frieze_ReliefShort',
      color: 0xffffff,
      map: tex.friezeReliefShortAlbedo,
      normalMap: tex.friezeReliefShortNormal,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughness: 0.56,
      metalness: 0.28,
      envMapIntensity: 1.15,
      dithering: true,
    }),
  );

  const stainedGlassMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Stained_Glass',
      color: 0xffffff,
      map: tex.stainedGlassMap,
      emissive: 0xffc864,
      emissiveMap: tex.stainedGlassMap,
      emissiveIntensity: 0.82,
      roughness: 0.16,
      metalness: 0.1,
      side: THREE.DoubleSide,
    }),
  );

  const speakerGrilleMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_PA_SpeakerGrille',
      color: 0xffffff,
      map: tex.speakerGrilleMap,
      roughness: 0.52,
      metalness: 0.56,
      envMapIntensity: 0.95,
    }),
  );

  const drumHeadMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_DrumKit_ResonantHead',
      color: 0xffffff,
      map: tex.drumHeadMap,
      roughness: 0.66,
      metalness: 0.02,
    }),
  );

  const marqueeCrestMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Emissive_MarqueeCrest',
      color: 0xffffff,
      map: tex.marqueeCrestMap,
      emissive: 0xffcc70,
      emissiveMap: tex.marqueeCrestMap,
      emissiveIntensity: 1.12,
      roughness: 0.22,
      metalness: 0.14,
    }),
  );

  const exitPortalSignMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Emissive_LobbyPortalSign',
      color: 0xffffff,
      map: tex.exitPortalSignMap,
      emissive: 0xffcf75,
      emissiveMap: tex.exitPortalSignMap,
      emissiveIntensity: 0.74,
      roughness: 0.68,
      metalness: 0.02,
    }),
  );

  const chromeHardware = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Chrome_StageHardware',
      color: 0xd4dae2,
      roughness: 0.14,
      metalness: 0.95,
      envMapIntensity: 1.65,
    }),
  );

  const brushedBrassCymbal = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Brass_Cymbal',
      color: 0xd9ad4e,
      roughnessMap: tex.gildedGoldRoughness,
      roughness: 0.55,
      metalness: 0.94,
      envMapIntensity: 1.65,
      side: THREE.DoubleSide,
    }),
  );

  const velvetGoldTrim = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Velvet_GoldBullionTrim',
      color: 0xc29336,
      roughnessMap: tex.gildedGoldRoughness,
      roughness: 0.82,
      metalness: 0.65,
      envMapIntensity: 1.1,
    }),
  );

  const stepGlowEmissive = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Emissive_AisleStepLight',
      color: 0xffecd0,
      emissive: 0xffa438,
      emissiveIntensity: 1.7,
      roughness: 0.28,
      metalness: 0.0,
    }),
  );

  const aoStripMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'Fillmore_AO_ContactStrip',
      map: tex.aoStripMap,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );

  const aoCircleMat = reg(
    new THREE.MeshBasicMaterial({
      name: 'Fillmore_AO_ContactCircle',
      map: tex.aoCircleMap,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );

  const terrazzoMedallionMat = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'Fillmore_Terrazzo_EntranceMedallion',
      color: 0xffffff,
      map: tex.terrazzoMedallionMap,
      roughnessMap: tex.marbleRoughness,
      roughness: 0.82,
      metalness: 0.18,
      clearcoat: isSoftwareGl ? 0.3 : 0.65,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.3,
    }),
  );

  const addressPlaqueMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Woodward_AddressPlaque',
      color: 0xffffff,
      map: tex.addressPlaqueMap,
      emissive: 0xffcd74,
      emissiveMap: tex.addressPlaqueMap,
      emissiveIntensity: 0.32,
      roughness: 0.34,
      metalness: 0.68,
    }),
  );

  const boxOfficeSignMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Emissive_BoxOfficeSign',
      color: 0xffffff,
      map: tex.boxOfficeSignMap,
      emissive: 0xffcf72,
      emissiveMap: tex.boxOfficeSignMap,
      emissiveIntensity: 0.96,
      roughness: 0.24,
      metalness: 0.08,
    }),
  );

  const prosceniumCrestMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Proscenium_1925Crest',
      color: 0xffffff,
      map: tex.prosceniumCrestMap,
      roughnessMap: tex.gildedGoldRoughness,
      roughness: 0.72,
      metalness: 0.56,
      envMapIntensity: 1.35,
    }),
  );

  const mirrorGlassMat = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'Fillmore_BeauxArts_MirrorGlass',
      color: 0xf4f7fa,
      map: tex.antiqueMirrorMap,
      emissive: 0xffe8c6,
      emissiveMap: tex.antiqueMirrorMap,
      emissiveIntensity: 0.54,
      roughness: 0.035,
      metalness: 0.72,
      clearcoat: isSoftwareGl ? 0.65 : 1.0,
      clearcoatRoughness: 0.025,
      envMapIntensity: 2.6,
    }),
  );

  const copperPatinaMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Weathered_CopperPatina',
      color: 0x3f6456,
      normalMap: tex.castMetalNormal,
      normalScale: new THREE.Vector2(0.4, 0.4),
      roughnessMap: tex.castMetalRoughness,
      roughness: 0.92,
      metalness: 0.48,
      envMapIntensity: 0.95,
    }),
  );

  const guitarSunburstMat = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'Fillmore_Stage_GuitarSunburst',
      color: 0x9a4208,
      roughness: 0.2,
      metalness: 0.14,
      clearcoat: isSoftwareGl ? 0.3 : 0.9,
      clearcoatRoughness: 0.1,
      envMapIntensity: 1.4,
    }),
  );

  const evergreenFoliageMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Woodward_BoxwoodFoliage',
      color: 0xffffff,
      map: tex.foliageAlbedo,
      normalMap: tex.foliageNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.55,
    }),
  );

  const stageVelourMat = reg(
    new THREE.MeshPhysicalMaterial({
      name: 'Fillmore_Stage_PleatedVelour',
      color: 0x101014,
      normalMap: tex.stageVelourNormal,
      normalScale: new THREE.Vector2(1.28, 1.28),
      roughness: 0.96,
      metalness: 0.0,
      sheen: 0.56,
      sheenRoughness: 0.68,
      sheenColor: new THREE.Color(0x353746),
      dithering: true,
    }),
  );

  const stageBannerMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Stage_CrestBanner',
      color: 0xeadac0,
      map: tex.stageBannerMap,
      emissive: 0xffd288,
      emissiveMap: tex.stageBannerMap,
      emissiveIntensity: 0.038,
      roughness: 0.86,
      metalness: 0.04,
    }),
  );

  const brickGhostSignMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Alley_BrickGhostSign',
      color: 0xffffff,
      map: tex.brickGhostSignMap,
      normalMap: tex.detroitBrickNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: tex.detroitBrickRoughness,
      roughness: 0.96,
      metalness: 0.02,
    }),
  );

  const exitSignMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Emissive_ExitSign',
      color: 0xffffff,
      map: tex.exitSignMap,
      emissive: 0xff4444,
      emissiveMap: tex.exitSignMap,
      emissiveIntensity: 1.35,
      roughness: 0.22,
      metalness: 0.06,
    }),
  );

  const portalSignLeftMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Emissive_PortalSignLeft',
      color: 0xffffff,
      map: tex.portalSignLeftMap,
      emissive: 0xffcf75,
      emissiveMap: tex.portalSignLeftMap,
      emissiveIntensity: 0.74,
      roughness: 0.68,
      metalness: 0.02,
    }),
  );

  const portalSignRightMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Emissive_PortalSignRight',
      color: 0xffffff,
      map: tex.portalSignRightMap,
      emissive: 0xffcf75,
      emissiveMap: tex.portalSignRightMap,
      emissiveIntensity: 0.74,
      roughness: 0.68,
      metalness: 0.02,
    }),
  );

  const woodwardSignMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Woodward_StreetSign',
      color: 0xffffff,
      map: tex.woodwardSignMap,
      roughness: 0.36,
      metalness: 0.22,
    }),
  );

  const bankerLampGreenMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_BoxOffice_BankerLamp',
      color: 0x15803d,
      emissive: 0x22c55e,
      emissiveIntensity: 1.15,
      roughness: 0.16,
      metalness: 0.08,
    }),
  );

  const horizonGroundMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Detroit_UrbanHorizonGround',
      color: 0x111622,
      map: tex.asphaltAlbedo,
      normalMap: tex.asphaltNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughnessMap: tex.asphaltRoughness,
      roughness: 0.92,
      metalness: 0.02,
      envMapIntensity: 0.65,
      dithering: true,
    }),
  );

  const palladianWindowInteriorMat = reg(
    new THREE.MeshStandardMaterial({
      name: 'Fillmore_Palladian_WindowInterior',
      color: 0xffffff,
      map: tex.palladianWindowMap,
      emissive: 0xffd699,
      emissiveMap: tex.palladianWindowMap,
      emissiveIntensity: 0.72,
      roughness: 0.42,
      metalness: 0.05,
      dithering: true,
    }),
  );

  // Inject world-space architectural weathering, anti-tiling macro variation & height-based crevice GI
  applyArchitecturalShaderDetail(terraCotta, {
    key: 'terracotta',
    noiseScale: 0.24,
    macroVar: 0.18,
    roughVar: 0.14,
    groundAo: 0.22,
    exteriorPatina: 0.26,
  });
  applyArchitecturalShaderDetail(limestoneTrim, {
    key: 'limestone',
    noiseScale: 0.28,
    macroVar: 0.16,
    roughVar: 0.12,
    groundAo: 0.2,
    exteriorPatina: 0.24,
  });
  applyArchitecturalShaderDetail(detroitBrick, {
    key: 'brick',
    noiseScale: 0.22,
    macroVar: 0.22,
    roughVar: 0.16,
    groundAo: 0.28,
    exteriorPatina: 0.32,
  });
  applyArchitecturalShaderDetail(crimsonDamask, {
    key: 'damask',
    noiseScale: 0.26,
    macroVar: 0.16,
    roughVar: 0.12,
    groundAo: 0.18,
    interiorAo: 0.22,
  });
  applyArchitecturalShaderDetail(fillmoreCarpet, {
    key: 'carpet',
    noiseScale: 0.22,
    macroVar: 0.14,
    roughVar: 0.1,
    groundAo: 0.08,
  });
  applyArchitecturalShaderDetail(lobbyTerrazzo, {
    key: 'terrazzo',
    noiseScale: 0.25,
    macroVar: 0.12,
    roughVar: 0.16,
    groundAo: 0.05,
  });
  applyArchitecturalShaderDetail(creamMarble, {
    key: 'cream_marble',
    noiseScale: 0.32,
    macroVar: 0.14,
    roughVar: 0.12,
    groundAo: 0.18,
    interiorAo: 0.16,
  });
  applyArchitecturalShaderDetail(darkMarble, {
    key: 'dark_marble',
    noiseScale: 0.34,
    macroVar: 0.12,
    roughVar: 0.14,
    groundAo: 0.14,
  });
  applyArchitecturalShaderDetail(stageWood, {
    key: 'stage_wood',
    noiseScale: 0.35,
    macroVar: 0.18,
    roughVar: 0.22,
    groundAo: 0.06,
  });
  applyArchitecturalShaderDetail(ornatePlaster, {
    key: 'ornate_plaster',
    noiseScale: 0.28,
    macroVar: 0.14,
    roughVar: 0.12,
    groundAo: 0.12,
    interiorAo: 0.2,
  });
  applyArchitecturalShaderDetail(creamPlaster, {
    key: 'cream_plaster',
    noiseScale: 0.26,
    macroVar: 0.15,
    roughVar: 0.12,
    groundAo: 0.16,
    interiorAo: 0.22,
  });
  applyArchitecturalShaderDetail(mahoganyWood, {
    key: 'mahogany',
    noiseScale: 0.42,
    macroVar: 0.14,
    roughVar: 0.12,
    groundAo: 0.16,
  });
  applyArchitecturalShaderDetail(sidewalkConcrete, {
    key: 'sidewalk',
    noiseScale: 0.19,
    macroVar: 0.22,
    roughVar: 0.22,
    groundAo: 0.08,
    wetPuddles: 0.38,
  });
  applyArchitecturalShaderDetail(asphaltRoad, {
    key: 'asphalt',
    noiseScale: 0.15,
    macroVar: 0.24,
    roughVar: 0.26,
    groundAo: 0.04,
    wetPuddles: 0.68,
  });
  applyArchitecturalShaderDetail(horizonGroundMat, {
    key: 'horizon_ground',
    noiseScale: 0.08,
    macroVar: 0.18,
    roughVar: 0.22,
    groundAo: 0.0,
    wetPuddles: 0.32,
  });
  applyArchitecturalShaderDetail(friezeReliefMat, {
    key: 'frieze',
    noiseScale: 0.38,
    macroVar: 0.14,
    roughVar: 0.1,
    groundAo: 0.08,
    exteriorPatina: 0.16,
    interiorAo: 0.14,
  });
  applyArchitecturalShaderDetail(friezeReliefShortMat, {
    key: 'frieze_short',
    noiseScale: 0.38,
    macroVar: 0.14,
    roughVar: 0.1,
    groundAo: 0.08,
    interiorAo: 0.14,
  });
  applyArchitecturalShaderDetail(gildedGold, {
    key: 'gilded_gold',
    noiseScale: 0.65,
    macroVar: 0.2,
    roughVar: 0.18,
    groundAo: 0.12,
    interiorAo: 0.16,
  });
  applyArchitecturalShaderDetail(antiqueBrass, {
    key: 'antique_brass',
    noiseScale: 0.72,
    macroVar: 0.18,
    roughVar: 0.16,
    groundAo: 0.14,
  });
  applyArchitecturalShaderDetail(crimsonVelvet, {
    key: 'crimson_velvet',
    noiseScale: 0.55,
    macroVar: 0.16,
    roughVar: 0.1,
    groundAo: 0.16,
  });
  applyArchitecturalShaderDetail(seatVelvet, {
    key: 'seat_velvet',
    noiseScale: 0.68,
    macroVar: 0.16,
    roughVar: 0.1,
    groundAo: 0.08,
  });

  return {
    terraCotta,
    limestoneTrim,
    detroitBrick,
    crimsonDamask,
    fillmoreCarpet,
    lobbyTerrazzo,
    creamMarble,
    darkMarble,
    stageWood,
    ornatePlaster,
    creamPlaster,
    gildedGold,
    antiqueBrass,
    wroughtIron,
    bronzeFrame,
    mahoganyWood,
    crimsonVelvet,
    seatVelvet,
    marqueeRedEnamel,
    trussAluminum,
    speakerCabinetBlack,
    windowGlass,
    chandelierCrystal,
    warmBulbEmissive,
    sconceGlowEmissive,
    tableLampShadeMat,
    milkGlassGlobeMat,
    marqueeBoardEmissive,
    bladeSignEmissive,
    barBacklightEmissive,
    stageFixtureEmissive,
    stageBeamMat,
    sidewalkConcrete,
    asphaltRoad,
    posterMatA,
    posterMatB,
    posterMatC,
    consoleMixerMat,
    amberBottleGlass,
    clayBakeMat,
    domeMuralMat,
    friezeReliefMat,
    friezeReliefShortMat,
    stainedGlassMat,
    speakerGrilleMat,
    drumHeadMat,
    marqueeCrestMat,
    exitPortalSignMat,
    terrazzoMedallionMat,
    addressPlaqueMat,
    boxOfficeSignMat,
    prosceniumCrestMat,
    mirrorGlassMat,
    copperPatinaMat,
    guitarSunburstMat,
    stageBeamOuterMat,
    evergreenFoliageMat,
    stageVelourMat,
    stageBannerMat,
    brickGhostSignMat,
    exitSignMat,
    portalSignLeftMat,
    portalSignRightMat,
    woodwardSignMat,
    bankerLampGreenMat,
    chromeHardware,
    brushedBrassCymbal,
    velvetGoldTrim,
    stepGlowEmissive,
    aoStripMat,
    aoCircleMat,
    horizonGroundMat,
    palladianWindowInteriorMat,
    setWireframe: (enabled: boolean) => {
      for (const m of allMats) {
        if ('wireframe' in m) {
          (m as THREE.MeshStandardMaterial).wireframe = enabled;
        }
      }
    },
    setStageAccentColor: (hex: string) => {
      stageFixtureEmissive.emissive.set(hex);
      stageBeamMat.uniforms.uColor.value.set(hex);
      stageBeamOuterMat.uniforms.uColor.value.set(hex);
    },
    setWarmthIntensity: (mult: number) => {
      const m = Math.max(0.35, Math.min(2.0, mult));
      warmBulbEmissive.emissiveIntensity = 1.65 * m;
      sconceGlowEmissive.emissiveIntensity = 1.18 * m;
      tableLampShadeMat.emissiveIntensity = 0.62 * m;
      milkGlassGlobeMat.emissiveIntensity = 0.72 * m;
      chandelierCrystal.emissiveIntensity = 1.25 * m;
      marqueeBoardEmissive.emissiveIntensity = 0.58 * m;
      bladeSignEmissive.emissiveIntensity = 1.18 * m;
      marqueeCrestMat.emissiveIntensity = 1.12 * m;
      exitPortalSignMat.emissiveIntensity = 0.74 * m;
      portalSignLeftMat.emissiveIntensity = 0.74 * m;
      portalSignRightMat.emissiveIntensity = 0.74 * m;
      exitSignMat.emissiveIntensity = 1.35 * m;
      stageBannerMat.emissiveIntensity = 0.045 * m;
      palladianWindowInteriorMat.emissiveIntensity = 0.72 * m;
      boxOfficeSignMat.emissiveIntensity = 0.96 * m;
      stainedGlassMat.emissiveIntensity = 0.82 * m;
      barBacklightEmissive.emissiveIntensity = 1.35 * m;
      stepGlowEmissive.emissiveIntensity = 1.7 * m;
    },
    dispose: () => {
      for (const m of allMats) {
        m.dispose();
      }
    },
  };
}
