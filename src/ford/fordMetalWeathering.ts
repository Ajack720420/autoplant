export type FordMetallicMaterialKey =
  | 'structural_steel'
  | 'truss_steel'
  | 'corrugated_metal'
  | 'diamond_plate'
  | 'skillet_steel_deck'
  | 'floor_grate'
  | 'roll_door_metal'
  | 'conduit_galv'
  | 'hvac_duct'
  | 'chrome_hardware'
  | 'safety_yellow'
  | 'crane_yellow'
  | 'robot_yellow'
  | 'plc_cabinet'
  | 'industrial_blue'
  | 'tool_chest_red'
  | 'fire_pipe'
  | 'copper_busbar'
  | 'ev_battery_silver'
  | 'brake_disc_steel'
  | 'safety_mesh_fence'
  | 'chassis_black';

export interface FordMetalWeatheringProfile {
  /** Exposed bare-metal chipping and polished wear along beveled edges and convex corners [0..1]. */
  edgeWear: number;
  /** Anisotropic micro-scratch density and specular glint strength [0..1]. */
  microScratch: number;
  /** Settled industrial shop dust on upward-facing ledges, beams, and concave corners [0..1]. */
  dustAccumulation: number;
  /** Ferric-oxide / mill-scale rust wear concentrated in crevices, lower joints, and chipped edges [0..1]. */
  rustWear: number;
  /** World-space frequency multiplier for fine directional micro-scratches. */
  scratchScale: number;
  /** Linear-ish RGB tint of exposed bare substrate revealed under chipped paint/coating. */
  bareMetalTint: readonly [number, number, number];
  /** RGB tint of oxidation / rust bloom (warm ferric oxide, dark copper patina, or dull zinc oxide). */
  rustTint: readonly [number, number, number];
  /** Limit weathering strictly to the interior plant envelope (|X|<55.4, |Z|<55.4, Y<13.8). */
  interiorOnly: boolean;
}

const COLD_STEEL_TINT: readonly [number, number, number] = [0.68, 0.72, 0.77];
const BRIGHT_ALUM_TINT: readonly [number, number, number] = [0.78, 0.82, 0.86];
const ZINC_GALV_TINT: readonly [number, number, number] = [0.73, 0.77, 0.81];
const DARK_IRON_TINT: readonly [number, number, number] = [0.54, 0.57, 0.62];
const COPPER_BARE_TINT: readonly [number, number, number] = [0.88, 0.56, 0.34];

const FERRIC_RUST_TINT: readonly [number, number, number] = [0.46, 0.19, 0.08];
const DEEP_OXIDE_TINT: readonly [number, number, number] = [0.38, 0.16, 0.07];
const ZINC_OXIDE_TINT: readonly [number, number, number] = [0.49, 0.36, 0.24];
const COPPER_PATINA_TINT: readonly [number, number, number] = [0.24, 0.42, 0.35];

/**
 * Calibrated physical PBR weathering profiles for every metallic interior material
 * across the 2.5x Ford Rouge Dearborn Assembly Plant (truck paints remain untouched).
 */
export const FORD_METAL_WEATHERING_PROFILES: Record<FordMetallicMaterialKey, FordMetalWeatheringProfile> = {
  structural_steel: {
    edgeWear: 0.76,
    microScratch: 0.64,
    dustAccumulation: 0.68,
    rustWear: 0.58,
    scratchScale: 1.65,
    bareMetalTint: COLD_STEEL_TINT,
    rustTint: FERRIC_RUST_TINT,
    interiorOnly: true,
  },
  truss_steel: {
    edgeWear: 0.62,
    microScratch: 0.48,
    dustAccumulation: 0.82,
    rustWear: 0.46,
    scratchScale: 1.45,
    bareMetalTint: COLD_STEEL_TINT,
    rustTint: FERRIC_RUST_TINT,
    interiorOnly: true,
  },
  corrugated_metal: {
    edgeWear: 0.52,
    microScratch: 0.56,
    dustAccumulation: 0.58,
    rustWear: 0.42,
    scratchScale: 1.85,
    bareMetalTint: ZINC_GALV_TINT,
    rustTint: ZINC_OXIDE_TINT,
    interiorOnly: true,
  },
  diamond_plate: {
    edgeWear: 0.84,
    microScratch: 0.82,
    dustAccumulation: 0.52,
    rustWear: 0.44,
    scratchScale: 2.65,
    bareMetalTint: BRIGHT_ALUM_TINT,
    rustTint: DEEP_OXIDE_TINT,
    interiorOnly: true,
  },
  skillet_steel_deck: {
    edgeWear: 0.88,
    microScratch: 0.86,
    dustAccumulation: 0.54,
    rustWear: 0.62,
    scratchScale: 2.35,
    bareMetalTint: COLD_STEEL_TINT,
    rustTint: FERRIC_RUST_TINT,
    interiorOnly: true,
  },
  floor_grate: {
    edgeWear: 0.72,
    microScratch: 0.78,
    dustAccumulation: 0.46,
    rustWear: 0.34,
    scratchScale: 3.1,
    bareMetalTint: DARK_IRON_TINT,
    rustTint: FERRIC_RUST_TINT,
    interiorOnly: true,
  },
  roll_door_metal: {
    edgeWear: 0.68,
    microScratch: 0.72,
    dustAccumulation: 0.58,
    rustWear: 0.48,
    scratchScale: 2.1,
    bareMetalTint: ZINC_GALV_TINT,
    rustTint: FERRIC_RUST_TINT,
    interiorOnly: true,
  },
  conduit_galv: {
    edgeWear: 0.54,
    microScratch: 0.66,
    dustAccumulation: 0.56,
    rustWear: 0.32,
    scratchScale: 2.8,
    bareMetalTint: ZINC_GALV_TINT,
    rustTint: ZINC_OXIDE_TINT,
    interiorOnly: true,
  },
  hvac_duct: {
    edgeWear: 0.48,
    microScratch: 0.58,
    dustAccumulation: 0.72,
    rustWear: 0.28,
    scratchScale: 2.0,
    bareMetalTint: BRIGHT_ALUM_TINT,
    rustTint: ZINC_OXIDE_TINT,
    interiorOnly: true,
  },
  chrome_hardware: {
    edgeWear: 0.34,
    microScratch: 0.68,
    dustAccumulation: 0.28,
    rustWear: 0.14,
    scratchScale: 4.2,
    bareMetalTint: BRIGHT_ALUM_TINT,
    rustTint: ZINC_OXIDE_TINT,
    interiorOnly: true,
  },
  safety_yellow: {
    edgeWear: 0.68,
    microScratch: 0.7,
    dustAccumulation: 0.48,
    rustWear: 0.42,
    scratchScale: 2.6,
    bareMetalTint: COLD_STEEL_TINT,
    rustTint: FERRIC_RUST_TINT,
    interiorOnly: true,
  },
  crane_yellow: {
    edgeWear: 0.78,
    microScratch: 0.62,
    dustAccumulation: 0.74,
    rustWear: 0.52,
    scratchScale: 1.75,
    bareMetalTint: COLD_STEEL_TINT,
    rustTint: FERRIC_RUST_TINT,
    interiorOnly: true,
  },
  robot_yellow: {
    edgeWear: 0.54,
    microScratch: 0.58,
    dustAccumulation: 0.38,
    rustWear: 0.22,
    scratchScale: 3.2,
    bareMetalTint: COLD_STEEL_TINT,
    rustTint: DEEP_OXIDE_TINT,
    interiorOnly: true,
  },
  plc_cabinet: {
    edgeWear: 0.66,
    microScratch: 0.64,
    dustAccumulation: 0.54,
    rustWear: 0.34,
    scratchScale: 2.9,
    bareMetalTint: COLD_STEEL_TINT,
    rustTint: FERRIC_RUST_TINT,
    interiorOnly: true,
  },
  industrial_blue: {
    edgeWear: 0.74,
    microScratch: 0.68,
    dustAccumulation: 0.52,
    rustWear: 0.48,
    scratchScale: 2.6,
    bareMetalTint: COLD_STEEL_TINT,
    rustTint: FERRIC_RUST_TINT,
    interiorOnly: true,
  },
  tool_chest_red: {
    edgeWear: 0.72,
    microScratch: 0.76,
    dustAccumulation: 0.42,
    rustWear: 0.32,
    scratchScale: 3.4,
    bareMetalTint: BRIGHT_ALUM_TINT,
    rustTint: DEEP_OXIDE_TINT,
    interiorOnly: true,
  },
  fire_pipe: {
    edgeWear: 0.54,
    microScratch: 0.48,
    dustAccumulation: 0.72,
    rustWear: 0.44,
    scratchScale: 2.4,
    bareMetalTint: DARK_IRON_TINT,
    rustTint: FERRIC_RUST_TINT,
    interiorOnly: true,
  },
  copper_busbar: {
    edgeWear: 0.64,
    microScratch: 0.7,
    dustAccumulation: 0.4,
    rustWear: 0.38,
    scratchScale: 3.5,
    bareMetalTint: COPPER_BARE_TINT,
    rustTint: COPPER_PATINA_TINT,
    interiorOnly: true,
  },
  ev_battery_silver: {
    edgeWear: 0.62,
    microScratch: 0.74,
    dustAccumulation: 0.36,
    rustWear: 0.18,
    scratchScale: 3.1,
    bareMetalTint: BRIGHT_ALUM_TINT,
    rustTint: ZINC_OXIDE_TINT,
    interiorOnly: true,
  },
  brake_disc_steel: {
    edgeWear: 0.72,
    microScratch: 0.84,
    dustAccumulation: 0.44,
    rustWear: 0.52,
    scratchScale: 3.8,
    bareMetalTint: COLD_STEEL_TINT,
    rustTint: FERRIC_RUST_TINT,
    interiorOnly: true,
  },
  safety_mesh_fence: {
    edgeWear: 0.68,
    microScratch: 0.6,
    dustAccumulation: 0.58,
    rustWear: 0.46,
    scratchScale: 2.9,
    bareMetalTint: DARK_IRON_TINT,
    rustTint: FERRIC_RUST_TINT,
    interiorOnly: true,
  },
  chassis_black: {
    edgeWear: 0.58,
    microScratch: 0.54,
    dustAccumulation: 0.44,
    rustWear: 0.28,
    scratchScale: 2.75,
    bareMetalTint: DARK_IRON_TINT,
    rustTint: DEEP_OXIDE_TINT,
    interiorOnly: true,
  },
};

export function getFordMetalWeatheringProfile(
  key: FordMetallicMaterialKey,
): FordMetalWeatheringProfile {
  return FORD_METAL_WEATHERING_PROFILES[key];
}

export function isValidMetalWeatheringProfile(profile: FordMetalWeatheringProfile): boolean {
  const unitWeights = [
    profile.edgeWear,
    profile.microScratch,
    profile.dustAccumulation,
    profile.rustWear,
  ];
  if (unitWeights.some((w) => !Number.isFinite(w) || w < 0 || w > 1)) {
    return false;
  }
  if (!Number.isFinite(profile.scratchScale) || profile.scratchScale <= 0) {
    return false;
  }
  const colors = [...profile.bareMetalTint, ...profile.rustTint];
  return colors.every((c) => Number.isFinite(c) && c >= 0 && c <= 1);
}

export function listFordMetallicMaterialKeys(): FordMetallicMaterialKey[] {
  return Object.keys(FORD_METAL_WEATHERING_PROFILES) as FordMetallicMaterialKey[];
}
