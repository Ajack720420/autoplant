/**
 * Pure deterministic layout specs and spatial placement math for the Ford Rouge /
 * Dearborn Assembly Plant exterior campus (Michigan landscaping, Miller Rd plaza,
 * semi-trailer logistics docks, Powerhouse substation & tank farm, distant Rouge skyline,
 * and procedural sky-dome cloud/sun presets).
 *
 * Zero DOM/WebGL imports so all spatial clearances and presets are unit-testable via node:test.
 */

import { FORD_DIMS, FordLightingPreset } from './fordPlantSpecs';

export type CampusTreeSpecies = 'maple' | 'oak' | 'pine';

export interface CampusTreeInstance {
  x: number;
  z: number;
  species: CampusTreeSpecies;
  scale: number;
  rotY: number;
  tintHex: string;
}

export interface DockedTrailerPlacement {
  id: string;
  bayZ: number;
  trailerCenterX: number;
  trailerLength: number;
  hasTractor: boolean;
  livery: 'ford_blue' | 'steel_silver';
}

export interface FordSkyPresetSpec {
  zenith: number;
  mid: number;
  horizon: number;
  ground: number;
  sunDir: [number, number, number];
  sunColor: number;
  sunGlow: number;
  cloudDensity: number;
  cloudLight: number;
  cloudShadow: number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Checks whether an exterior point (x, z) is safely clear of the main 110x110m assembly hall,
 * the West Powerhouse + twin smokestacks, the West rail spur, East/West concrete aprons,
 * and the Miller Rd South asphalt boulevard lanes.
 */
export function isClearForCampusTree(x: number, z: number): boolean {
  // Main 110x110m assembly hall + 4m building perimeter setback
  if (Math.abs(x) < FORD_DIMS.halfWidth + 4.5 && Math.abs(z) < FORD_DIMS.halfDepth + 4.5) {
    return false;
  }
  // West Powerhouse, smokestacks, substation & tank farm industrial apron
  if (x > -89.5 && x < -55.0 && z > -50.0 && z < 48.0) {
    return false;
  }
  // East concrete shipping & truck staging apron + gatehouse lane
  if (x > 55.0 && x < 76.0 && z > -57.0 && z < 65.5) {
    return false;
  }
  // Miller Rd South asphalt boulevard & front concrete sidewalk apron (Z = +55 -> +82)
  if (z > 54.5 && z < 82.8 && x > -128.0 && x < 128.0) {
    return false;
  }
  // West rail spur corridor
  if (x > -64.5 && x < -56.5 && z > -60.0 && z < 64.0) {
    return false;
  }
  return true;
}

const DECIDUOUS_TINTS = ['#3a5d36', '#456b3d', '#2d5434', '#4f7340', '#6b7236', '#2d4d2e', '#5d6b34'];
const PINE_TINTS = ['#24422c', '#1f3a27', '#2b4d32', '#1c3523'];

export function generateCampusTrees(): CampusTreeInstance[] {
  const rand = mulberry32(30011928);
  const trees: CampusTreeInstance[] = [];

  const tryPush = (x: number, z: number, species: CampusTreeSpecies, scaleMin: number, scaleMax: number) => {
    if (!isClearForCampusTree(x, z)) return;
    const palette = species === 'pine' ? PINE_TINTS : DECIDUOUS_TINTS;
    const tintHex = palette[Math.floor(rand() * palette.length)];
    trees.push({
      x: Number(x.toFixed(2)),
      z: Number(z.toFixed(2)),
      species,
      scale: Number((scaleMin + rand() * (scaleMax - scaleMin)).toFixed(3)),
      rotY: Number((rand() * Math.PI * 2).toFixed(3)),
      tintHex,
    });
  };

  // 1. South Miller Rd landscaped boulevard tree allee (across road at Z = 85.5 and deeper greenbelt Z = 93..108)
  for (let tx = -94; tx <= 98; tx += 12.5) {
    const jx = (rand() - 0.5) * 2.2;
    const jz = (rand() - 0.5) * 1.4;
    tryPush(tx + jx, 86.2 + jz, tx % 25 === 0 ? 'oak' : 'maple', 0.92, 1.22);
    if (rand() > 0.25) {
      tryPush(
        tx + (rand() - 0.5) * 6.0,
        96.5 + rand() * 11.5,
        rand() > 0.45 ? 'pine' : 'oak',
        0.95,
        1.32,
      );
    }
  }

  // 2. East shipping yard setback greenbelt (X = 79.5 -> 104, Z = -52 -> +54)
  for (let tz = -50; tz <= 52; tz += 11.5) {
    tryPush(80.2 + (rand() - 0.5) * 2.4, tz + (rand() - 0.5) * 2.2, rand() > 0.4 ? 'maple' : 'pine', 0.9, 1.24);
    if (rand() > 0.3) {
      tryPush(91.5 + rand() * 11.0, tz + (rand() - 0.5) * 5.0, rand() > 0.5 ? 'pine' : 'oak', 0.95, 1.3);
    }
  }

  // 3. West Powerhouse perimeter pine & oak windbreak (X = -93 -> -116, Z = -52 -> +46)
  for (let tz = -50; tz <= 44; tz += 11.5) {
    tryPush(-94.0 - rand() * 5.5, tz + (rand() - 0.5) * 2.8, rand() > 0.35 ? 'pine' : 'oak', 0.95, 1.32);
    if (rand() > 0.35) {
      tryPush(-105.0 - rand() * 10.0, tz + (rand() - 0.5) * 4.5, 'pine', 1.0, 1.38);
    }
  }

  // 4. North marshalling horizon tree screen (Z = -68 -> -88, X = -76 -> +82)
  for (let tx = -74; tx <= 80; tx += 13.0) {
    tryPush(tx + (rand() - 0.5) * 3.5, -69.5 - rand() * 6.0, rand() > 0.5 ? 'pine' : 'maple', 0.95, 1.32);
  }

  return trees;
}

export const FORD_CAMPUS_TREES: readonly CampusTreeInstance[] = generateCampusTrees();

/**
 * 53ft Freight Semi-Trailers docked at East Shipping Roll-Up Bays (strictly avoiding the
 * 4 staged Ford pickup trucks at Z = -26, -10, +6, +22).
 */
export const FORD_DOCKED_TRAILERS: readonly DockedTrailerPlacement[] = [
  {
    id: 'Exterior_DockedSemi_Bay1_North',
    bayZ: -42.0,
    trailerCenterX: FORD_DIMS.eastWallX + 0.31 + 0.28 + 7.2, // flush against dock bumpers
    trailerLength: 14.4,
    hasTractor: true,
    livery: 'ford_blue',
  },
  {
    id: 'Exterior_DockedTrailer_Bay6_South',
    bayZ: 38.0,
    trailerCenterX: FORD_DIMS.eastWallX + 0.31 + 0.28 + 7.2,
    trailerLength: 14.4,
    hasTractor: false,
    livery: 'steel_silver',
  },
] as const;

export const FORD_EXTERIOR_LANDMARKS = {
  flagpolePlaza: [22.2, 0.11, FORD_DIMS.southWallZ + 4.4] as [number, number, number],
  securityGatehouse: [FORD_DIMS.eastWallX + 14.2, 0.09, FORD_DIMS.southWallZ + 2.8] as [number, number, number],
  substationCenter: [-73.5, 0.02, 16.5] as [number, number, number],
  tankFarmCenter: [-76.5, 0.02, -37.5] as [number, number, number],
  waterTower: [-126.0, -0.05, -78.0] as [number, number, number],
  millerRoadRig: [26.0, -0.03, FORD_DIMS.southWallZ + 16.6] as [number, number, number],
  highMastTowers: [
    [FORD_DIMS.eastWallX + 16.4, 0.09, -32.0],
    [FORD_DIMS.eastWallX + 16.4, 0.09, 26.0],
    [-66.5, 0.02, 42.0],
    [-87.5, -0.05, -42.0],
  ] as readonly [number, number, number][],
} as const;

export const FORD_SKY_PRESETS: Record<FordLightingPreset, FordSkyPresetSpec> = {
  shift_daylight: {
    zenith: 0x26548f,
    mid: 0x6c9dc9,
    horizon: 0xd0dfec,
    ground: 0x272d36,
    sunDir: [0.46, 0.62, 0.63],
    sunColor: 0xfff5e0,
    sunGlow: 0.55,
    cloudDensity: 0.46,
    cloudLight: 0xffffff,
    cloudShadow: 0x8ea6be,
  },
  night_shift: {
    zenith: 0x04070e,
    mid: 0x0c1424,
    horizon: 0x1b2638,
    ground: 0x080b11,
    sunDir: [-0.52, 0.42, 0.74],
    sunColor: 0x8fb4dc,
    sunGlow: 0.22,
    cloudDensity: 0.34,
    cloudLight: 0x2b3c57,
    cloudShadow: 0x0b101b,
  },
  golden_rouge: {
    zenith: 0x2c436b,
    mid: 0x9c6556,
    horizon: 0xf4b67c,
    ground: 0x2c2522,
    sunDir: [-0.74, 0.24, 0.63],
    sunColor: 0xffd28a,
    sunGlow: 1.0,
    cloudDensity: 0.52,
    cloudLight: 0xffd79a,
    cloudShadow: 0x5c4252,
  },
  work_inspection: {
    zenith: 0x18202c,
    mid: 0x283447,
    horizon: 0x3b485d,
    ground: 0x181d26,
    sunDir: [0.45, 0.68, 0.58],
    sunColor: 0xeaf2fc,
    sunGlow: 0.25,
    cloudDensity: 0.28,
    cloudLight: 0x7688a1,
    cloudShadow: 0x2b3648,
  },
  bake_clay: {
    zenith: 0x12161f,
    mid: 0x1c222e,
    horizon: 0x28303e,
    ground: 0x13161e,
    sunDir: [0.48, 0.65, 0.59],
    sunColor: 0xdbe4f0,
    sunGlow: 0.12,
    cloudDensity: 0.0,
    cloudLight: 0x64748b,
    cloudShadow: 0x1e293b,
  },
};

export interface CampusShrubInstance {
  x: number;
  z: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  rotY: number;
  tintHex: string;
}

const SHRUB_TINTS = ['#33552d', '#3e6233', '#2a4a2a', '#4b6c39', '#2f5232', '#526f3c'];

export function generateCampusShrubs(): CampusShrubInstance[] {
  const rand = mulberry32(30012026);
  const shrubs: CampusShrubInstance[] = [];

  const tryPush = (x: number, z: number, minS = 0.72, maxS = 1.24) => {
    if (!isClearForCampusTree(x, z)) return;
    const base = minS + rand() * (maxS - minS);
    shrubs.push({
      x: Number(x.toFixed(2)),
      z: Number(z.toFixed(2)),
      scaleX: Number((base * (1.05 + rand() * 0.35)).toFixed(3)),
      scaleY: Number((base * (0.62 + rand() * 0.28)).toFixed(3)),
      scaleZ: Number((base * (0.95 + rand() * 0.35)).toFixed(3)),
      rotY: Number((rand() * Math.PI * 2).toFixed(3)),
      tintHex: SHRUB_TINTS[Math.floor(rand() * SHRUB_TINTS.length)],
    });
  };

  // South Miller Rd manicured boulevard curb hedge clusters (across road at Z = 84.5..87.2)
  for (let sx = -88; sx <= 90; sx += 5.2) {
    if (rand() > 0.22) {
      tryPush(sx + (rand() - 0.5) * 1.4, 84.6 + rand() * 1.6, 0.75, 1.25);
    }
  }
  // East perimeter fence ornamental shrub border (X = 79.0..81.0)
  for (let sz = -50; sz <= 48; sz += 6.2) {
    if (rand() > 0.28) {
      tryPush(79.1 + rand() * 1.4, sz + (rand() - 0.5) * 1.6, 0.7, 1.15);
    }
  }
  // West Powerhouse greenbelt ornamental edge (X = -90.5..-92.5)
  for (let sz = -46; sz <= 42; sz += 6.8) {
    if (rand() > 0.3) {
      tryPush(-90.4 - rand() * 1.8, sz + (rand() - 0.5) * 1.6, 0.75, 1.22);
    }
  }

  return shrubs;
}

export const FORD_EXTERIOR_SHRUBS: readonly CampusShrubInstance[] = generateCampusShrubs();

export interface RoofSolarArraySpec {
  bayIndex: number;
  centerX: number;
  panelWidth: number;
  panelSlopeDepth: number;
}

const ROOF_EQUIPMENT_OBSTACLES: readonly { x: number; z: number; halfW: number; halfD: number }[] = [
  { x: -34.0, z: 18.0, halfW: 5.5, halfD: 4.5 },
  { x: 34.0, z: -18.0, halfW: 5.5, halfD: 4.5 },
  { x: -24.0, z: -32.0, halfW: 5.5, halfD: 4.5 },
  { x: 24.0, z: 28.0, halfW: 5.5, halfD: 4.5 },
  { x: -32.0, z: -10.5, halfW: 7.0, halfD: 3.8 },
  { x: -28.8, z: -7.0, halfW: 2.2, halfD: 22.0 },
  { x: 28.8, z: 5.0, halfW: 2.2, halfD: 20.0 },
];

export function isClearForRoofSolar(x: number, z: number, halfW: number, halfD: number): boolean {
  if (Math.abs(x) + halfW > FORD_DIMS.halfWidth - 4.5) return false;
  if (Math.abs(z) + halfD > FORD_DIMS.halfDepth - 5.5) return false;
  for (const obs of ROOF_EQUIPMENT_OBSTACLES) {
    if (Math.abs(x - obs.x) < halfW + obs.halfW && Math.abs(z - obs.z) < halfD + obs.halfD) {
      return false;
    }
  }
  return true;
}

export function generateRoofSolarArrays(): RoofSolarArraySpec[] {
  const baySpanZ = FORD_DIMS.depth / 8; // 13.75m
  const arrays: RoofSolarArraySpec[] = [];
  const candidateXs = [-43.0, -10.5, 10.5, 43.0];

  for (let bay = 1; bay <= 6; bay++) {
    const zNorth = -FORD_DIMS.halfDepth + bay * baySpanZ;
    const zCenter = zNorth + baySpanZ * 0.54;
    for (const cx of candidateXs) {
      const pw = Math.abs(cx) > 30 ? 11.2 : 14.8;
      const pd = 6.2;
      if (isClearForRoofSolar(cx, zCenter, pw * 0.5, pd * 0.5)) {
        arrays.push({
          bayIndex: bay,
          centerX: cx,
          panelWidth: pw,
          panelSlopeDepth: pd,
        });
      }
    }
  }
  return arrays;
}

export const FORD_ROOF_SOLAR_ARRAYS: readonly RoofSolarArraySpec[] = generateRoofSolarArrays();

export const FORD_WEST_RAILCAR_ZS = [12.0, -13.0, -38.0] as const;
export const FORD_WEST_RAILCAR_HALF_LEN = 9.95;

/**
 * Verifies a rail vehicle centered at `z` with `halfLength` sits strictly inside the West rail spur
 * without colliding with any of the 3 staged auto-rack railcars or the South track bumper.
 */
export function isClearOnWestRailSpur(z: number, halfLength: number): boolean {
  if (z - halfLength < -50.5 || z + halfLength > 50.5) return false;
  for (const carZ of FORD_WEST_RAILCAR_ZS) {
    if (Math.abs(z - carZ) < halfLength + FORD_WEST_RAILCAR_HALF_LEN + 1.2) {
      return false;
    }
  }
  return true;
}

export const FORD_EXTERIOR_STREET_PROPS = {
  fireHydrants: [
    [-38.5, 0.11, FORD_DIMS.southWallZ + 7.5],
    [41.5, 0.11, FORD_DIMS.southWallZ + 7.5],
  ] as readonly [number, number, number][],
  stormDrainXs: [-42.0, -24.0, -6.0, 12.0, 30.0, 48.0] as readonly number[],
  manholeCoords: [
    [-32.0, FORD_DIMS.southWallZ + 19.5],
    [-8.0, FORD_DIMS.southWallZ + 19.5],
    [16.0, FORD_DIMS.southWallZ + 19.5],
    [44.0, FORD_DIMS.southWallZ + 19.5],
    [64.5, 30.0],
    [64.5, -18.0],
  ] as readonly [number, number][],
  eastboundShuttleTruck: [-18.0, -0.03, FORD_DIMS.southWallZ + 22.4] as [number, number, number],
  securityPatrolSuv: [63.8, 0.09, 51.8] as [number, number, number],
  overheadWayfindingGantry: [52.5, 0.09, FORD_DIMS.southWallZ + 8.3] as [number, number, number],
  railSwitchStand: [-63.3, 0.09, 39.5] as [number, number, number],
  yardSwitcherLocomotive: [-60.5, 0.22, 34.5] as [number, number, number],
  millerBusShelter: [-33.5, 0.11, FORD_DIMS.southWallZ + 5.6] as [number, number, number],
  eastEvCanopy: [FORD_DIMS.eastWallX + 12.8, 0.09, -51.5] as [number, number, number],
} as const;

export interface MillerRoadArrowSpec {
  x: number;
  z: number;
  dirX: 1 | -1;
}

export const FORD_MILLER_ROAD_MARKINGS = {
  tireTrackZs: [
    FORD_DIMS.southWallZ + 15.8,
    FORD_DIMS.southWallZ + 17.5,
    FORD_DIMS.southWallZ + 21.5,
    FORD_DIMS.southWallZ + 23.2,
  ] as readonly number[],
  laneArrows: [
    { x: -38.0, z: FORD_DIMS.southWallZ + 16.65, dirX: -1 },
    { x: 44.0, z: FORD_DIMS.southWallZ + 16.65, dirX: -1 },
    { x: -46.0, z: FORD_DIMS.southWallZ + 22.35, dirX: 1 },
    { x: 34.0, z: FORD_DIMS.southWallZ + 22.35, dirX: 1 },
  ] as readonly MillerRoadArrowSpec[],
  horizonTreelineRadius: 278.0,
} as const;
