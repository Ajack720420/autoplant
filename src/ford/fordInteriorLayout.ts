import { FORD_DIMS } from './fordPlantSpecs';

export interface InteriorPoint3 {
  x: number;
  y: number;
  z: number;
  rotY?: number;
  label: string;
}

export interface HvlsFanPlacement {
  x: number;
  y: number;
  z: number;
  diameter: number;
  label: string;
}

export interface StationTaktArchPlacement {
  lineX: number;
  z: number;
  y: number;
  label: string;
}

export interface DressPackLink {
  startX: number;
  startZ: number;
  endX: number;
  endZ: number;
  label: string;
}

/**
 * Deterministic spatial registry for upgraded Ford Rouge interior fixtures,
 * metrology arches, robotics accessories, HVLS ceiling fans, and Catwalk Tour exhibits.
 * Kept strictly clear of structural columns, skillet conveyor envelopes, AGV corridors,
 * bridge crane runways (Y = 8.95..9.85 in central hall), and existing equipment.
 */
export const FORD_INTERIOR_TUNNEL_ARCHES: readonly InteriorPoint3[] = [
  { x: FORD_DIMS.line1X, y: 0, z: -40.6, label: 'QualityTunnel_LaserArch_L1' },
  { x: FORD_DIMS.line2X, y: 0, z: -40.6, label: 'QualityTunnel_LaserArch_L2' },
];

export const FORD_INTERIOR_TUNNEL_BENCHES: readonly InteriorPoint3[] = [
  { x: FORD_DIMS.line1X - 2.62, y: 0, z: -38.8, rotY: Math.PI * 0.5, label: 'QualityTunnel_PaintBench_L1' },
  { x: FORD_DIMS.line2X - 2.62, y: 0, z: -38.8, rotY: Math.PI * 0.5, label: 'QualityTunnel_PaintBench_L2' },
];

export const FORD_INTERIOR_TUNNEL_PITS: readonly InteriorPoint3[] = [
  { x: FORD_DIMS.line1X, y: FORD_DIMS.skilletDeckY, z: -42.5, label: 'QualityTunnel_UnderbodyPit_L1' },
  { x: FORD_DIMS.line2X, y: FORD_DIMS.skilletDeckY, z: -42.5, label: 'QualityTunnel_UnderbodyPit_L2' },
];

export const FORD_INTERIOR_VISION_RIGS: readonly InteriorPoint3[] = [
  { x: FORD_DIMS.line1X + 3.35, y: 0, z: 11.4, rotY: -Math.PI * 0.72, label: 'RobotCell_VisionRig_L1E' },
  { x: FORD_DIMS.line1X - 3.35, y: 0, z: 11.4, rotY: Math.PI * 0.72, label: 'RobotCell_VisionRig_L1W' },
  { x: FORD_DIMS.line2X + 3.35, y: 0, z: 11.4, rotY: -Math.PI * 0.72, label: 'RobotCell_VisionRig_L2E' },
  { x: FORD_DIMS.line2X - 3.35, y: 0, z: 11.4, rotY: Math.PI * 0.72, label: 'RobotCell_VisionRig_L2W' },
];

export const FORD_INTERIOR_WELD_SHIELDS: readonly InteriorPoint3[] = [
  { x: FORD_DIMS.line1X - 4.35, y: 0, z: 22.0, rotY: Math.PI * 0.5, label: 'RobotCell_WeldShield_L1W' },
  { x: FORD_DIMS.line1X + 4.35, y: 0, z: 22.0, rotY: Math.PI * 0.5, label: 'RobotCell_WeldShield_L1E' },
  { x: FORD_DIMS.line2X - 4.35, y: 0, z: 22.0, rotY: Math.PI * 0.5, label: 'RobotCell_WeldShield_L2W' },
  { x: FORD_DIMS.line2X + 4.35, y: 0, z: 22.0, rotY: Math.PI * 0.5, label: 'RobotCell_WeldShield_L2E' },
];

export const FORD_INTERIOR_DRESS_PACKS: readonly DressPackLink[] = [
  { startX: FORD_DIMS.line1X - 5.4, startZ: 12.2, endX: FORD_DIMS.line1X - 3.65, endZ: 8.8, label: 'DressPack_L1_Glass' },
  { startX: FORD_DIMS.line1X - 5.4, startZ: 24.4, endX: FORD_DIMS.line1X - 3.75, endZ: 22.3, label: 'DressPack_L1_Marriage' },
  { startX: FORD_DIMS.line2X + 5.4, startZ: 12.2, endX: FORD_DIMS.line2X + 3.65, endZ: 8.8, label: 'DressPack_L2_Glass' },
  { startX: FORD_DIMS.line2X + 5.4, startZ: 24.4, endX: FORD_DIMS.line2X + 3.75, endZ: 22.3, label: 'DressPack_L2_Marriage' },
];

export const FORD_INTERIOR_STATION_ARCHES: readonly StationTaktArchPlacement[] = [
  { lineX: FORD_DIMS.line1X, z: 34.5, y: 5.25, label: 'StationTaktArch_L1_BIW' },
  { lineX: FORD_DIMS.line2X, z: 34.5, y: 5.25, label: 'StationTaktArch_L2_BIW' },
  { lineX: FORD_DIMS.line1X, z: 1.5, y: 5.25, label: 'StationTaktArch_L1_Trim' },
  { lineX: FORD_DIMS.line2X, z: 1.5, y: 5.25, label: 'StationTaktArch_L2_Trim' },
];

export const FORD_INTERIOR_CEILING_FANS: readonly HvlsFanPlacement[] = [
  { x: -32.0, y: 9.65, z: -20.25, diameter: 5.2, label: 'Interior_HVLSFan_WestN' },
  { x: -32.0, y: 9.65, z: 6.75, diameter: 5.2, label: 'Interior_HVLSFan_WestS' },
  { x: 32.0, y: 9.65, z: -20.25, diameter: 5.2, label: 'Interior_HVLSFan_EastN' },
  { x: 32.0, y: 9.65, z: 6.75, diameter: 5.2, label: 'Interior_HVLSFan_EastS' },
];

export const FORD_INTERIOR_SPINE_ISLANDS: readonly InteriorPoint3[] = [
  { x: -3.55, y: 0, z: 36.5, rotY: 0, label: 'SpineIsland_L1_BIW' },
  { x: 3.55, y: 0, z: 36.5, rotY: Math.PI, label: 'SpineIsland_L2_BIW' },
  { x: -3.55, y: 0, z: 0.5, rotY: 0, label: 'SpineIsland_L1_Trim' },
  { x: 3.55, y: 0, z: 0.5, rotY: Math.PI, label: 'SpineIsland_L2_Trim' },
  { x: -3.55, y: 0, z: -16.5, rotY: 0, label: 'SpineIsland_L1_PreAudit' },
  { x: 3.55, y: 0, z: -16.5, rotY: Math.PI, label: 'SpineIsland_L2_PreAudit' },
];

export const FORD_INTERIOR_EOAT_RACKS: readonly InteriorPoint3[] = [
  { x: FORD_DIMS.line1X - 3.85, y: 0, z: 13.8, rotY: Math.PI * 0.5, label: 'RobotCell_EoatRack_L1' },
  { x: FORD_DIMS.line2X + 3.85, y: 0, z: 13.8, rotY: -Math.PI * 0.5, label: 'RobotCell_EoatRack_L2' },
];

export const FORD_INTERIOR_CATWALK_EXHIBITS = {
  binoculars: [
    { x: 25.64, y: FORD_DIMS.mezzanineY + 0.14, z: 13.6, rotY: -Math.PI * 0.5, label: 'Catwalk_ViewingScope_South' },
    { x: 25.64, y: FORD_DIMS.mezzanineY + 0.14, z: -1.5, rotY: -Math.PI * 0.5, label: 'Catwalk_ViewingScope_Center' },
    { x: 25.64, y: FORD_DIMS.mezzanineY + 0.14, z: -16.5, rotY: -Math.PI * 0.5, label: 'Catwalk_ViewingScope_North' },
  ] as readonly InteriorPoint3[],
  benches: [
    { x: 29.55, y: FORD_DIMS.mezzanineY + 0.14, z: 18.5, rotY: -Math.PI * 0.5, label: 'Catwalk_TourBench_South' },
    { x: 29.55, y: FORD_DIMS.mezzanineY + 0.14, z: -18.5, rotY: -Math.PI * 0.5, label: 'Catwalk_TourBench_North' },
  ] as readonly InteriorPoint3[],
  heritageDisplays: [
    { x: 32.0, y: FORD_DIMS.mezzanineY + 0.14, z: 16.5, rotY: -Math.PI * 0.5, label: 'Catwalk_HeritageExhibit_South' },
    { x: 32.0, y: FORD_DIMS.mezzanineY + 0.14, z: -20.5, rotY: -Math.PI * 0.5, label: 'Catwalk_HeritageExhibit_North' },
  ] as readonly InteriorPoint3[],
  visitorMapLectern: [
    { x: 25.82, y: FORD_DIMS.mezzanineY + 0.14, z: 6.4, rotY: Math.PI * 0.5, label: 'Catwalk_VisitorMapLectern' },
  ] as readonly InteriorPoint3[],
  scadaCrew: [
    { x: 33.55, y: FORD_DIMS.mezzanineY + 0.14, z: -8.4, rotY: -Math.PI * 0.5, label: 'Worker_SCADA_Engineer1' },
    { x: 35.6, y: FORD_DIMS.mezzanineY + 0.14, z: -5.6, rotY: Math.PI * 0.5, label: 'Worker_SCADA_Engineer2' },
  ] as readonly InteriorPoint3[],
} as const;

export const FORD_INTERIOR_COLUMN_REELS: readonly InteriorPoint3[] = [
  { x: -17.65, y: 0, z: 40.5, rotY: Math.PI * 0.5, label: 'ColumnAirReel_W_S' },
  { x: -17.65, y: 0, z: 13.5, rotY: Math.PI * 0.5, label: 'ColumnAirReel_W_MidS' },
  { x: -17.65, y: 0, z: -13.5, rotY: Math.PI * 0.5, label: 'ColumnAirReel_W_MidN' },
  { x: 17.65, y: 0, z: 40.5, rotY: -Math.PI * 0.5, label: 'ColumnAirReel_E_S' },
  { x: 17.65, y: 0, z: 13.5, rotY: -Math.PI * 0.5, label: 'ColumnAirReel_E_MidS' },
  { x: 17.65, y: 0, z: -13.5, rotY: -Math.PI * 0.5, label: 'ColumnAirReel_E_MidN' },
];

export const FORD_INTERIOR_FIRE_CABINETS: readonly InteriorPoint3[] = [
  { x: -14.8, y: 0, z: -54.55, rotY: 0, label: 'WallFireCabinet_NorthW' },
  { x: 0.0, y: 0, z: -54.55, rotY: 0, label: 'WallFireCabinet_NorthCenter' },
  { x: 14.8, y: 0, z: -54.55, rotY: 0, label: 'WallFireCabinet_NorthE' },
  { x: -54.55, y: 0, z: -22.0, rotY: Math.PI * 0.5, label: 'WallFireCabinet_WestN' },
  { x: 54.55, y: 0, z: -18.0, rotY: -Math.PI * 0.5, label: 'WallFireCabinet_EastN' },
];

/**
 * Returns true if (x, z) is strictly clear of both Line 1 & Line 2 moving skillet envelopes.
 */
export function isClearOfSkilletTracks(x: number, z: number, margin = 0.25): boolean {
  const halfSkillet = FORD_DIMS.skilletWidth * 0.5 + margin;
  const halfLen = FORD_DIMS.skilletLength * 0.5 + margin;
  if (Math.abs(z) > halfLen) return true;
  const nearLine1 = Math.abs(x - FORD_DIMS.line1X) < halfSkillet;
  const nearLine2 = Math.abs(x - FORD_DIMS.line2X) < halfSkillet;
  return !nearLine1 && !nearLine2;
}

/**
 * Returns true if (x, z) does not obstruct the central spine AGV / pedestrian corridor (|x| < 3.2m).
 */
export function isClearOfCenterAgvCorridor(x: number, z: number): boolean {
  if (Math.abs(z) > 51.0) return true;
  return Math.abs(x) >= 3.2;
}

/**
 * Returns true if a mezzanine prop sits strictly inside the East Catwalk deck bounds (X ∈ [25.2, 38.6], Z ∈ [-31.0, 31.0]).
 */
export function isInsideCatwalkPromenade(x: number, z: number): boolean {
  return x >= 25.2 && x <= 38.6 && z >= -31.0 && z <= 31.0;
}

/**
 * Returns true if a ceiling-hung HVLS fan sits safely below the roof truss bottom chord (11.4m)
 * and well above the mezzanine / truck clearance envelope (6.8m).
 */
export function isClearOfTrussAndCrane(y: number, x: number): boolean {
  if (y < 7.2 || y > FORD_DIMS.trussBottomY - 0.85) return false;
  // Side bays (|x| > 24) have no central bridge crane runway
  if (Math.abs(x) <= 18.5 && y >= 8.4 && y <= 10.2) return false;
  return true;
}
