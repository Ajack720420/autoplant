/**
 * Procedural PBR Carbon Fiber Weave & Interior Trim Finish Registry
 * for Ford Rouge Dearborn Assembly Plant dashboard & center console trim components.
 *
 * Pure data + deterministic math module (zero DOM/WebGL imports) so it is unit-testable via node:test.
 */

export type FordInteriorTrimFinishId =
  | 'carbon_twill_gloss'
  | 'carbon_twill_satin'
  | 'carbon_forged_gloss'
  | 'oem_graphite';

export interface FordInteriorTrimFinishProfile {
  id: FordInteriorTrimFinishId;
  label: string;
  shortDesc: string;
  /** GLSL shader mode: 0 = OEM graphite, 1 = 2x2 gloss twill, 2 = satin dry twill, 3 = forged composite */
  shaderMode: 0 | 1 | 2 | 3;
  /** Base sRGB hex color multiplier */
  baseHex: string;
  /** Base substrate PBR metalness (0..1) */
  metalness: number;
  /** Base substrate PBR roughness (0..1) */
  roughness: number;
  /** Physical clearcoat layer weight (0..1) */
  clearcoat: number;
  /** Physical clearcoat lacquer roughness (0..1) */
  clearcoatRoughness: number;
  /** Clearcoat normal perturbation scale (micro orange-peel + subtle weave print-through) */
  clearcoatNormalScale: number;
  /** Base weave tangent-space normal intensity */
  weaveNormalScale: number;
  /** Native MeshPhysicalMaterial anisotropy strength (0..1) */
  anisotropy: number;
  /** GLSL fiber-direction anisotropic specular contrast gain (0..1.5) */
  anisotropySheenGain: number;
  /** Environment reflection multiplier */
  envMapIntensity: number;
  /** Default weave UV repeat multiplier */
  defaultWeaveScale: number;
}

export const FORD_INTERIOR_TRIM_FINISHES: Record<
  FordInteriorTrimFinishId,
  FordInteriorTrimFinishProfile
> = {
  carbon_twill_gloss: {
    id: 'carbon_twill_gloss',
    label: '2×2 Gloss Carbon',
    shortDesc: 'Wet clearcoat 2×2 diagonal twill weave with orthogonal fiber anisotropy',
    shaderMode: 1,
    baseHex: '#ffffff',
    metalness: 0.22,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.035,
    clearcoatNormalScale: 0.18,
    weaveNormalScale: 0.78,
    anisotropy: 0.94,
    anisotropySheenGain: 1.15,
    envMapIntensity: 1.45,
    defaultWeaveScale: 1.0,
  },
  carbon_twill_satin: {
    id: 'carbon_twill_satin',
    label: 'Satin Dry Carbon',
    shortDesc: 'Autoclave satin-matte 2×2 twill with tactile weave relief & tight sheen',
    shaderMode: 2,
    baseHex: '#d8dde4',
    metalness: 0.18,
    roughness: 0.44,
    clearcoat: 0.14,
    clearcoatRoughness: 0.38,
    clearcoatNormalScale: 0.28,
    weaveNormalScale: 1.12,
    anisotropy: 0.86,
    anisotropySheenGain: 0.72,
    envMapIntensity: 0.88,
    defaultWeaveScale: 1.0,
  },
  carbon_forged_gloss: {
    id: 'carbon_forged_gloss',
    label: 'Forged Carbon',
    shortDesc: 'Chopped-tow marbled composite with multi-angle anisotropic flakes & gloss coat',
    shaderMode: 3,
    baseHex: '#eef2f6',
    metalness: 0.26,
    roughness: 0.24,
    clearcoat: 1.0,
    clearcoatRoughness: 0.042,
    clearcoatNormalScale: 0.22,
    weaveNormalScale: 0.65,
    anisotropy: 0.84,
    anisotropySheenGain: 1.2,
    envMapIntensity: 1.4,
    defaultWeaveScale: 1.0,
  },
  oem_graphite: {
    id: 'oem_graphite',
    label: 'OEM Graphite',
    shortDesc: 'Factory soft-touch dark slate polymer dashboard & center console trim',
    shaderMode: 0,
    baseHex: '#20242c',
    metalness: 0.08,
    roughness: 0.66,
    clearcoat: 0.06,
    clearcoatRoughness: 0.45,
    clearcoatNormalScale: 0.04,
    weaveNormalScale: 0.06,
    anisotropy: 0.0,
    anisotropySheenGain: 0.0,
    envMapIntensity: 0.58,
    defaultWeaveScale: 1.0,
  },
};

export const FORD_INTERIOR_TRIM_ORDER: readonly FordInteriorTrimFinishId[] = [
  'carbon_twill_gloss',
  'carbon_twill_satin',
  'carbon_forged_gloss',
  'oem_graphite',
] as const;

export const FORD_TRIM_WEAVE_SCALE_MIN = 0.65;
export const FORD_TRIM_WEAVE_SCALE_MAX = 2.0;

export function clampCarbonWeaveScale(scale: number): number {
  if (!Number.isFinite(scale)) return 1.0;
  return Math.max(FORD_TRIM_WEAVE_SCALE_MIN, Math.min(FORD_TRIM_WEAVE_SCALE_MAX, scale));
}

export function getFordInteriorTrimProfile(
  id: FordInteriorTrimFinishId,
): FordInteriorTrimFinishProfile {
  return FORD_INTERIOR_TRIM_FINISHES[id] ?? FORD_INTERIOR_TRIM_FINISHES.carbon_twill_gloss;
}

/**
 * Hero close-up inspection camera pose framing the sculpted Interior Dashboard & Center Console
 * Trim Sub-Assembly Station on the Rouge Tour Catwalk Showcase deck.
 */
export const FORD_TRIM_INSPECT_CAMERA = {
  position: [32.14, 7.15, 9.86] as [number, number, number],
  target: [31.54, 6.55, 8.38] as [number, number, number],
  fov: 36,
};

/**
 * Evaluates deterministic 2x2 diagonal twill weave cell topology at continuous cell coords (cx, cy).
 * Returns whether the surface tow is Warp (vertical fiber axis) or Weft (horizontal fiber axis),
 * local cross-tow coordinate `across` in [0,1], along-tow progress `along` in [0,1], and tow height crown.
 */
export function evaluateTwill2x2Cell(cx: number, cy: number): {
  isWarp: boolean;
  across: number;
  along: number;
  crownHeight: number;
  filamentRidge: number;
} {
  const ix = Math.floor(cx);
  const iy = Math.floor(cy);
  const fx = cx - ix;
  const fy = cy - iy;

  // True 2x2 diagonal twill: (ix + iy) mod 4 in {0, 1} => warp over weft; {2, 3} => weft over warp
  const phase = (((ix + iy) % 4) + 4) % 4;
  const isWarp = phase < 2;

  // Across-bundle coordinate (0..1 across width of exposed bundle) and along-bundle phase across its 2-cell span
  const across = isWarp ? fx : fy;
  const spanStep = isWarp ? phase : phase - 2; // 0 = rising half of 2-cell over-span, 1 = diving half
  const along = isWarp ? (spanStep + fy) * 0.5 : (spanStep + fx) * 0.5;

  // Smooth rounded cylindrical bundle profile across width + subtle arch along its 2-cell over-weave span
  const crossDome = Math.sin(across * Math.PI);
  const archWave = Math.sin(along * Math.PI);
  const crownHeight = Math.pow(Math.max(0, crossDome), 0.72) * (0.34 + 0.66 * Math.pow(Math.max(0, archWave), 0.55));

  // Fine parallel carbon micro-filaments running lengthwise along the bundle
  const filamentRidge = 0.5 + 0.5 * Math.sin(across * Math.PI * 14.0);

  return { isWarp, across, along, crownHeight, filamentRidge };
}

/**
 * Encodes tangent-space anisotropy direction & strength in Three.js `anisotropyMap` format:
 *   R = cos(angle) * 0.5 + 0.5
 *   G = sin(angle) * 0.5 + 0.5
 *   B = strength (0..1)
 * Warp (vertical) tows orient at 90° (0, 1); Weft (horizontal) tows orient at 0° (1, 0).
 */
export function computeTwillAnisotropySample(
  isWarp: boolean,
  crownHeight: number,
): { r: number; g: number; b: number } {
  const angle = isWarp ? Math.PI * 0.5 : 0.0;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const strength = Math.max(0.2, Math.min(1.0, 0.35 + crownHeight * 0.65));
  return {
    r: Math.round((dx * 0.5 + 0.5) * 255),
    g: Math.round((dy * 0.5 + 0.5) * 255),
    b: Math.round(strength * 255),
  };
}
