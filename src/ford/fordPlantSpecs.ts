import type { FordInteriorTrimFinishId } from './fordCarbonTrim';

export type FordSectionMode = 'full' | 'interior' | 'exterior';

export type FordLightingPreset =
  | 'shift_daylight'
  | 'night_shift'
  | 'golden_rouge'
  | 'work_inspection'
  | 'bake_clay';

export type FordCameraId =
  | 'exterior_miller'
  | 'assembly_line'
  | 'robotics_cell'
  | 'quality_tunnel'
  | 'catwalk_mezzanine'
  | 'powerhouse_west'
  | 'cutaway_aerial';

export interface FordCameraPreset {
  id: FordCameraId;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  suggestedRoofCutaway?: boolean;
  suggestedFrontCutaway?: boolean;
}

export interface FordVisibilityOptions {
  sectionMode: FordSectionMode;
  roofCutaway: boolean;
  frontWallCutaway: boolean;
  showVehicles: boolean;
  showRobotsAndWorkers: boolean;
  showMezzanineAndGear: boolean;
  showExteriorContext: boolean;
  lightingPreset: FordLightingPreset;
  highBayIntensity: number; // 0.5 -> 1.6
  interiorTrimFinish: FordInteriorTrimFinishId;
  carbonWeaveScale: number; // 0.65 -> 2.0
}

export type FordUnityLightKind = 'Point' | 'Spot' | 'Area';

export interface FordUnityBakedLightAnchor {
  id: string;
  name: string;
  zone:
    | 'Final_Assembly_Line'
    | 'Robotics_Glass_Cell'
    | 'Quality_Light_Tunnel'
    | 'West_Delivery_Bay'
    | 'East_Catwalk_Mezzanine'
    | 'Miller_Rd_Exterior'
    | 'Powerhouse_Stacks';
  kind: FordUnityLightKind;
  position: [number, number, number];
  direction?: [number, number, number];
  colorHex: string;
  intensity: number;
  range: number;
  spotAngleDeg?: number;
  areaSize?: [number, number];
  mode: 'Baked' | 'Mixed';
}

export interface FordVenueMetrics {
  triangleCount: number;
  vertexCount: number;
  meshCount: number;
  staticGroupCount: number;
  bakedLightCount: number;
  dimensionsMeters: [number, number, number];
  groups: Array<{
    name: string;
    category: 'Exterior' | 'Interior' | 'Fixtures' | 'Props';
    triangles: number;
    lightmapStatic: boolean;
  }>;
}

/**
 * 2.5x Scale Ford Rouge Complex / Dearborn Assembly Plant (3001 Miller Rd, Dearborn/Detroit, MI)
 * Combining Albert Kahn daylight sawtooth brick-and-steel architecture with a dual-line Final Assembly Hall.
 *
 * Coordinate convention (meters, Y-up):
 *   X: -55.0 (West Rail Siding & Powerhouse Complex) -> +55.0 (East Catwalk & Finished Shipping Bays)
 *   Y:   0.0 (Sealed epoxy assembly floor) -> 11.4 (Truss bottom chord) -> 16.0 (Sawtooth ridge)
 *   Z: -55.0 (North Final Roll-Out & Dual Quality Tunnels) -> +55.0 (South Miller Rd Curtain Facade)
 */
export const FORD_DIMS = {
  scaleFactor: 2.5,
  width: 110.0,
  halfWidth: 55.0,
  depth: 110.0,
  halfDepth: 55.0,
  southWallZ: 55.0,
  northWallZ: -55.0,
  westWallX: -55.0,
  eastWallX: 55.0,

  floorY: 0.0,
  mezzanineY: 5.4,
  trussBottomY: 11.4,
  eaveY: 13.0,
  sawtoothPeakY: 16.0,
  parapetY: 14.0,
  extWallT: 0.62,

  // Key Plant Zones across 110m x 110m footprint
  westBayCenterX: -36.0,
  line1X: -8.0, // Line 1: Main Truck Final Trim & Chassis
  line2X: 8.0, // Line 2: Parallel F-150 / Lightning Assembly
  eastBayCenterX: 36.0,
  columnRowXs: [-54.0, -36.0, -18.0, 18.0, 36.0, 54.0] as readonly number[],
  columnRowZs: [-54.0, -40.5, -27.0, -13.5, 0.0, 13.5, 27.0, 40.5, 54.0] as readonly number[],

  skilletWidth: 5.4,
  skilletLength: 102.0,
  skilletDeckY: 0.16,
  monorailY: 7.4,
  qualityTunnelStartZ: -49.5,
  qualityTunnelEndZ: -35.5,
  catwalkX: 25.5,
  powerhouseCenterX: -72.0,
  powerhouseCenterZ: -14.0,
  smokestackTopY: 42.0,
} as const;

export const FORD_CAMERA_PRESETS: FordCameraPreset[] = [
  {
    id: 'exterior_miller',
    label: 'Miller Rd Hero Exterior',
    shortLabel: 'Exterior',
    position: [92.0, 29.0, 134.0],
    target: [-10.0, 9.0, 6.0],
    fov: 44,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'assembly_line',
    label: 'Dual Final Assembly Skillet Lines',
    shortLabel: 'Assembly Line',
    position: [0.0, 4.6, 49.0],
    target: [0.0, 2.2, -24.0],
    fov: 62,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'robotics_cell',
    label: 'Glass & Chassis Robotics Cell',
    shortLabel: 'Robotics',
    position: [0.8, 3.2, 22.5],
    target: [-8.0, 2.0, 8.5],
    fov: 56,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'quality_tunnel',
    label: 'LED Quality Light Tunnels',
    shortLabel: 'Quality Tunnel',
    position: [-5.8, 2.15, -28.0],
    target: [-8.0, 1.6, -44.0],
    fov: 56,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'catwalk_mezzanine',
    label: 'Rouge Tour Catwalk Overlook',
    shortLabel: 'Catwalk',
    position: [27.8, 7.65, 16.5],
    target: [-6.5, 2.5, -4.5],
    fov: 64,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'powerhouse_west',
    label: 'West Powerhouse, Stacks & Rail Spur',
    shortLabel: 'Powerhouse',
    position: [-124.0, 31.0, 68.0],
    target: [-64.0, 18.0, -8.0],
    fov: 48,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'cutaway_aerial',
    label: 'Full 110m Factory Cutaway Plan',
    shortLabel: 'Cutaway',
    position: [84.0, 68.0, 96.0],
    target: [-2.0, 3.0, -2.0],
    fov: 44,
    suggestedRoofCutaway: true,
    suggestedFrontCutaway: true,
  },
];

export function getFordCameraPresetById(id: FordCameraId): FordCameraPreset {
  return FORD_CAMERA_PRESETS.find((c) => c.id === id) ?? FORD_CAMERA_PRESETS[0];
}

export function createDefaultFordOptions(): FordVisibilityOptions {
  return {
    sectionMode: 'full',
    roofCutaway: false,
    frontWallCutaway: false,
    showVehicles: true,
    showRobotsAndWorkers: true,
    showMezzanineAndGear: true,
    showExteriorContext: true,
    lightingPreset: 'shift_daylight',
    highBayIntensity: 1.0,
    interiorTrimFinish: 'carbon_twill_gloss',
    carbonWeaveScale: 1.0,
  };
}

/**
 * Generates deterministic Unity 6 Baked-Lighting anchors aligned to the 2.5x plant's
 * dual-line high-bay LED grids, dual Quality Light Tunnels, robotics cells, catwalk, and exterior floods.
 */
export function buildFordPlantLightAnchors(
  options: Pick<FordVisibilityOptions, 'highBayIntensity'> = { highBayIntensity: 1.0 },
): FordUnityBakedLightAnchor[] {
  const mult = Math.max(0.4, Math.min(2.0, options.highBayIntensity));
  const anchors: FordUnityBakedLightAnchor[] = [];
  const highBayY = FORD_DIMS.trussBottomY - 0.35;

  // 1. Central Dual-Line High-Bay LED Grid (3 columns x 6 rows = 18 Area lights)
  for (const hx of [-11.5, 0.0, 11.5]) {
    for (const hz of [-42.0, -25.0, -8.0, 9.0, 26.0, 42.0]) {
      anchors.push({
        id: `highbay_main_${hx}_${hz}`,
        name: `BakedLight_HighBay_Main_${Math.round(hx)}_${Math.round(hz)}`,
        zone: 'Final_Assembly_Line',
        kind: 'Area',
        position: [hx, highBayY, hz],
        direction: [0, -1, 0],
        colorHex: '#eff6ff',
        intensity: Number((4.4 * mult).toFixed(2)),
        range: 24.0,
        areaSize: [2.0, 4.2],
        mode: 'Baked',
      });
    }
  }

  // 2. West Logistics & East Catwalk High-Bay Fixtures (10 Area lights)
  for (const bx of [-36.0, 36.0]) {
    for (const bz of [-40.0, -20.0, 0.0, 20.0, 40.0]) {
      anchors.push({
        id: `highbay_side_${bx}_${bz}`,
        name: `BakedLight_HighBay_${bx < 0 ? 'West' : 'East'}_${Math.round(bz)}`,
        zone: bx < 0 ? 'West_Delivery_Bay' : 'East_Catwalk_Mezzanine',
        kind: 'Area',
        position: [bx, highBayY, bz],
        direction: [0, -1, 0],
        colorHex: '#e2e8f0',
        intensity: Number((3.8 * mult).toFixed(2)),
        range: 22.0,
        areaSize: [1.8, 3.6],
        mode: 'Baked',
      });
    }
  }

  // 3. Dual Quality Light Tunnel Inspection Strips (8 intense cool-white Area lights)
  for (const lineX of [FORD_DIMS.line1X, FORD_DIMS.line2X]) {
    for (const qz of [-46.0, -39.0]) {
      for (const ox of [-2.4, 2.4]) {
        anchors.push({
          id: `quality_tunnel_${lineX}_${ox}_${qz}`,
          name: `BakedLight_QualityTunnel_${lineX < 0 ? 'L1' : 'L2'}_${ox < 0 ? 'W' : 'E'}_${Math.abs(Math.round(qz))}`,
          zone: 'Quality_Light_Tunnel',
          kind: 'Area',
          position: [lineX + ox, 3.9, qz],
          direction: [ox < 0 ? 0.55 : -0.55, -0.82, 0],
          colorHex: '#f8fafc',
          intensity: Number((5.2 * mult).toFixed(2)),
          range: 11.0,
          areaSize: [0.65, 3.4],
          mode: 'Baked',
        });
      }
    }
  }

  // 4. Robotics Glass & Powertrain Marriage Task Spots (4 Spot lights)
  for (const lineX of [FORD_DIMS.line1X, FORD_DIMS.line2X]) {
    for (const rz of [8.5, 22.0]) {
      anchors.push({
        id: `robotics_spot_${lineX}_${rz}`,
        name: `BakedLight_RoboticsSpot_${lineX < 0 ? 'L1' : 'L2'}_${Math.round(rz)}`,
        zone: 'Robotics_Glass_Cell',
        kind: 'Spot',
        position: [lineX, 7.2, rz],
        direction: [0, -0.96, 0.25],
        colorHex: '#fff4d6',
        intensity: Number((4.8 * mult).toFixed(2)),
        range: 15.0,
        spotAngleDeg: 66,
        mode: 'Baked',
      });
    }
  }

  // 5. East Catwalk & SCADA Control Room (4 Point lights)
  for (const cz of [-22.0, 0.0, 22.0]) {
    anchors.push({
      id: `catwalk_lamp_${cz}`,
      name: `BakedLight_Catwalk_${Math.round(cz)}`,
      zone: 'East_Catwalk_Mezzanine',
      kind: 'Point',
      position: [FORD_DIMS.catwalkX, 8.8, cz],
      colorHex: '#fef3c7',
      intensity: Number((2.8 * mult).toFixed(2)),
      range: 16.0,
      mode: 'Baked',
    });
  }
  anchors.push({
    id: 'control_booth_lamp',
    name: 'BakedLight_ControlBooth_Interior',
    zone: 'East_Catwalk_Mezzanine',
    kind: 'Point',
    position: [33.5, 8.6, -4.0],
    colorHex: '#dbeafe',
    intensity: Number((3.2 * mult).toFixed(2)),
    range: 16.0,
    mode: 'Baked',
  });

  // 6. Miller Rd Architectural Floodlights & Powerhouse Smokestack Uplights (6 Spot lights)
  for (const mx of [-32.0, 0.0, 32.0]) {
    anchors.push({
      id: `miller_flood_${mx}`,
      name: `BakedLight_MillerFacade_${mx < 0 ? 'W' : mx > 0 ? 'E' : 'C'}`,
      zone: 'Miller_Rd_Exterior',
      kind: 'Spot',
      position: [mx, 1.8, FORD_DIMS.southWallZ + 6.8],
      direction: [0, 0.62, -0.78],
      colorHex: '#ffdca8',
      intensity: Number((4.8 * mult).toFixed(2)),
      range: 28.0,
      spotAngleDeg: 74,
      mode: 'Mixed',
    });
  }
  for (const sz of [-22.0, -6.0]) {
    anchors.push({
      id: `stack_uplight_${sz}`,
      name: `BakedLight_PowerhouseStack_${sz < -14 ? 'N' : 'S'}`,
      zone: 'Powerhouse_Stacks',
      kind: 'Spot',
      position: [FORD_DIMS.powerhouseCenterX - 9.0, 12.0, sz],
      direction: [-0.18, 0.98, 0],
      colorHex: '#ffcf86',
      intensity: Number((5.2 * mult).toFixed(2)),
      range: 34.0,
      spotAngleDeg: 60,
      mode: 'Mixed',
    });
  }

  return anchors;
}
