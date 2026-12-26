export type VenueSectionMode = 'full' | 'interior' | 'exterior';

export type VenueLightingPreset = 'concert_night' | 'golden_gala' | 'work_lights' | 'daylight' | 'bake_clay';

export type VenueSeatingMode = 'ga_concert' | 'full_seated';

export type VenueCameraId =
  | 'exterior_hero'
  | 'marquee_closeup'
  | 'grand_lobby'
  | 'auditorium_main'
  | 'stage_perspective'
  | 'balcony_view'
  | 'cutaway_overview';

export interface VenueCameraPreset {
  id: VenueCameraId;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  suggestedRoofCutaway?: boolean;
  suggestedWallCutaway?: boolean;
}

export interface VenueVisibilityOptions {
  sectionMode: VenueSectionMode;
  roofCutaway: boolean;
  rightWallCutaway: boolean;
  showStreetContext: boolean;
  showStageBeams: boolean;
  showChandeliers: boolean;
  showPropsAndBackline: boolean;
  seatingMode: VenueSeatingMode;
  lightingPreset: VenueLightingPreset;
  marqueeHeadline: string;
  marqueeSubline: string;
  stageAccentColor: string;
  warmthIntensity: number; // 0.5 -> 1.6
}

export type UnityLightKind = 'Point' | 'Spot' | 'Area';

export interface UnityBakedLightAnchor {
  id: string;
  name: string;
  zone: 'Exterior_Marquee' | 'Grand_Lobby' | 'Auditorium_Main' | 'Balcony' | 'Stage_Rig' | 'Backstage';
  kind: UnityLightKind;
  position: [number, number, number];
  direction?: [number, number, number];
  colorHex: string;
  intensity: number;
  range: number;
  spotAngleDeg?: number;
  areaSize?: [number, number];
  mode: 'Baked' | 'Mixed';
}

export interface VenueMetrics {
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
 * True-to-scale architectural dimensions (meters, Y-up) for The Fillmore Detroit
 * (2115 Woodward Ave, Detroit, MI — C. Howard Crane 1925 Italian Renaissance Revival).
 *
 * Coordinate convention:
 *   X: -width/2 (Stage Right / South) to +width/2 (Stage Left / North)
 *   Y: 0.0 (Woodward Ave sidewalk & lobby threshold) upward
 *   Z: +19.0 (Woodward Ave front facade) -> 0.0 (Auditorium center) -> -19.0 (Rear stagehouse wall)
 */
export const FILLMORE_DIMS = {
  // Overall footprint
  width: 24.0, // 24m wide auditorium & Woodward Ave frontage
  halfWidth: 12.0,
  totalDepth: 38.0, // Z = +19.0 (front) to Z = -19.0 (rear stagehouse)
  frontFacadeZ: 19.0,
  rearWallZ: -19.0,

  // Key Z-axis architectural zones (Front to Back)
  vestibuleBackZ: 16.4, // Outer ticket lobby depth = 2.6m
  lobbyBackZ: 8.6, // Grand lobby depth = 7.8m
  auditoriumFrontZ: 8.6, // Rear wall of auditorium (entry portals from lobby)
  balconyFrontEdgeZ: 0.4, // Curved cantilevered balcony lip overhangs to ~Z=0.4
  auditoriumStageEdgeZ: -8.6, // Front apron of stage
  prosceniumZ: -9.4, // Ornate proscenium arch plane
  stageBackWallZ: -17.2, // Upstage acoustic brick wall
  backstageCorridorZ: -19.0, // Rear exterior wall

  // Key Y-axis elevations (meters above sidewalk = 0.0)
  sidewalkY: 0.0,
  lobbyFloorY: 0.08,
  mezzanineFloorY: 4.5, // Lobby mezzanine overlook & balcony access level
  auditoriumPitFloorY: 0.08, // Front GA standing pit level
  auditoriumMidTierY: 0.44, // First terraced GA / orchestra riser
  auditoriumRearTierY: 0.84, // Rear terraced orchestra riser
  stageDeckY: 1.32, // Classic Fillmore concert stage deck height
  prosceniumArchTopY: 11.4, // Crown of gilded proscenium arch
  balconyBaseY: 4.85, // Bottom soffit of cantilevered balcony at front lip
  balconyTopRiserY: 9.8, // Rear upper balcony seating elevation
  auditoriumCeilingY: 15.2, // Coffered main ceiling plane
  auditoriumDomeCrownY: 16.5, // Recessed central dome crown
  facadeParapetY: 17.6, // Woodward terracotta cornice & parapet height
  stagehouseRoofY: 21.8, // Tall rear fly tower height
  wallThickness: 0.55,

  // Marquee & Vertical Blade Sign
  marqueeBottomY: 4.15,
  marqueeHeight: 1.55,
  marqueeProjectionZ: 3.3, // Projects 3.3m out over Woodward sidewalk
  bladeBottomY: 6.2,
  bladeTopY: 19.4,
  bladeProjectionZ: 1.65,
} as const;

export const VENUE_CAMERA_PRESETS: VenueCameraPreset[] = [
  {
    id: 'exterior_hero',
    label: 'Woodward Exterior',
    shortLabel: 'Exterior',
    position: [25.5, 11.4, 45.5],
    target: [0, 8.8, 13.0],
    fov: 42,
    suggestedRoofCutaway: false,
    suggestedWallCutaway: false,
  },
  {
    id: 'marquee_closeup',
    label: 'Marquee & Blade',
    shortLabel: 'Marquee',
    position: [-10.8, 5.8, 33.8],
    target: [0, 6.8, 19.5],
    fov: 42,
    suggestedRoofCutaway: false,
    suggestedWallCutaway: false,
  },
  {
    id: 'grand_lobby',
    label: 'Grand Lobby',
    shortLabel: 'Lobby',
    position: [-6.4, 2.5, 15.6],
    target: [2.2, 3.8, 10.4],
    fov: 56,
    suggestedRoofCutaway: false,
    suggestedWallCutaway: false,
  },
  {
    id: 'auditorium_main',
    label: 'Auditorium Hall',
    shortLabel: 'Auditorium',
    position: [0.0, 3.2, -2.2],
    target: [0.0, 5.8, -11.5],
    fov: 62,
    suggestedRoofCutaway: false,
    suggestedWallCutaway: false,
  },
  {
    id: 'stage_perspective',
    label: 'From Stage',
    shortLabel: 'Stage',
    position: [0.0, 3.6, -11.4],
    target: [0.0, 6.5, 3.8],
    fov: 60,
    suggestedRoofCutaway: false,
    suggestedWallCutaway: false,
  },
  {
    id: 'balcony_view',
    label: 'Balcony Overlook',
    shortLabel: 'Balcony',
    position: [-5.2, 8.9, 4.8],
    target: [0.0, 4.6, -9.8],
    fov: 54,
    suggestedRoofCutaway: false,
    suggestedWallCutaway: false,
  },
  {
    id: 'cutaway_overview',
    label: '3D Cutaway Plan',
    shortLabel: 'Cutaway',
    position: [-30.0, 21.5, 21.0],
    target: [0.0, 4.6, 1.0],
    fov: 42,
    suggestedRoofCutaway: true,
    suggestedWallCutaway: true,
  },
];

export function createDefaultVenueOptions(): VenueVisibilityOptions {
  return {
    sectionMode: 'full',
    roofCutaway: false,
    rightWallCutaway: false,
    showStreetContext: true,
    showStageBeams: true,
    showChandeliers: true,
    showPropsAndBackline: true,
    seatingMode: 'ga_concert',
    lightingPreset: 'concert_night',
    marqueeHeadline: 'THE FILLMORE DETROIT',
    marqueeSubline: 'LIVE ON WOODWARD AVE · DOORS 7PM',
    stageAccentColor: '#d97706',
    warmthIntensity: 1.0,
  };
}

/**
 * Generates deterministic Unity 6 Baked-Lighting anchors aligned precisely to every physical
 * light fixture inside and outside The Fillmore Detroit.
 * These are exported in `FillmoreDetroit_LightAnchors.json` and auto-spawned by the Unity C# script.
 */
export function buildFillmoreLightAnchors(
  options: Pick<VenueVisibilityOptions, 'stageAccentColor' | 'warmthIntensity'> = {
    stageAccentColor: '#d97706',
    warmthIntensity: 1.0,
  },
): UnityBakedLightAnchor[] {
  const w = Math.max(0.4, Math.min(2.0, options.warmthIntensity));
  const anchors: UnityBakedLightAnchor[] = [];

  // 1. Exterior Marquee soffit downlights + vertical blade wash
  for (let i = -2; i <= 2; i++) {
    anchors.push({
      id: `ext_marquee_soffit_${i + 3}`,
      name: `BakedLight_Marquee_Soffit_${i + 3}`,
      zone: 'Exterior_Marquee',
      kind: 'Point',
      position: [i * 2.5, FILLMORE_DIMS.marqueeBottomY - 0.18, FILLMORE_DIMS.frontFacadeZ + 1.65],
      colorHex: '#ffd89b',
      intensity: Number((2.8 * w).toFixed(2)),
      range: 6.5,
      mode: 'Baked',
    });
  }
  anchors.push({
    id: 'ext_blade_sign_glow',
    name: 'BakedLight_BladeSign_Front',
    zone: 'Exterior_Marquee',
    kind: 'Area',
    position: [0, 12.6, FILLMORE_DIMS.frontFacadeZ + 1.9],
    direction: [0, 0, -1],
    colorHex: '#ff6b4a',
    intensity: Number((3.2 * w).toFixed(2)),
    range: 10.0,
    areaSize: [1.4, 10.5],
    mode: 'Baked',
  });

  // 2. Grand Lobby chandeliers, mezzanine coves, and bar uplights
  const lobbyChandelierXs = [-4.2, 0, 4.2];
  lobbyChandelierXs.forEach((x, idx) => {
    anchors.push({
      id: `lobby_chandelier_${idx + 1}`,
      name: `BakedLight_Lobby_Chandelier_${idx + 1}`,
      zone: 'Grand_Lobby',
      kind: 'Point',
      position: [x, 6.8, 12.6],
      colorHex: '#ffcf86',
      intensity: Number(((idx === 1 ? 4.2 : 2.8) * w).toFixed(2)),
      range: 11.5,
      mode: 'Baked',
    });
  });

  // Lobby bar & mezzanine sconces
  anchors.push(
    {
      id: 'lobby_bar_backlit',
      name: 'BakedLight_Lobby_Bar_Shelf',
      zone: 'Grand_Lobby',
      kind: 'Area',
      position: [0, 2.35, 9.25],
      direction: [0, 0, 1],
      colorHex: '#ffb85c',
      intensity: Number((2.4 * w).toFixed(2)),
      range: 5.5,
      areaSize: [5.4, 1.4],
      mode: 'Baked',
    },
    {
      id: 'lobby_stair_left',
      name: 'BakedLight_Lobby_Stair_Left',
      zone: 'Grand_Lobby',
      kind: 'Point',
      position: [-9.2, 4.2, 12.8],
      colorHex: '#ffd79a',
      intensity: Number((2.2 * w).toFixed(2)),
      range: 7.5,
      mode: 'Baked',
    },
    {
      id: 'lobby_stair_right',
      name: 'BakedLight_Lobby_Stair_Right',
      zone: 'Grand_Lobby',
      kind: 'Point',
      position: [9.2, 4.2, 12.8],
      colorHex: '#ffd79a',
      intensity: Number((2.2 * w).toFixed(2)),
      range: 7.5,
      mode: 'Baked',
    },
  );

  // 3. Auditorium Grand Crystal Chandelier + Flanking Chandeliers
  anchors.push(
    {
      id: 'aud_grand_chandelier',
      name: 'BakedLight_Auditorium_GrandChandelier',
      zone: 'Auditorium_Main',
      kind: 'Point',
      position: [0, 11.8, -1.6],
      colorHex: '#ffd48a',
      intensity: Number((7.5 * w).toFixed(2)),
      range: 22.0,
      mode: 'Baked',
    },
    {
      id: 'aud_chandelier_left',
      name: 'BakedLight_Auditorium_Chandelier_Left',
      zone: 'Auditorium_Main',
      kind: 'Point',
      position: [-6.8, 12.2, -2.0],
      colorHex: '#ffd48a',
      intensity: Number((3.6 * w).toFixed(2)),
      range: 14.0,
      mode: 'Baked',
    },
    {
      id: 'aud_chandelier_right',
      name: 'BakedLight_Auditorium_Chandelier_Right',
      zone: 'Auditorium_Main',
      kind: 'Point',
      position: [6.8, 12.2, -2.0],
      colorHex: '#ffd48a',
      intensity: Number((3.6 * w).toFixed(2)),
      range: 14.0,
      mode: 'Baked',
    },
  );

  // 4. Side Wall Opera Box & Colonnade Sconces (Left & Right)
  const sconceZs = [5.5, 1.35, -2.0, -5.7];
  sconceZs.forEach((z, idx) => {
    for (const side of [-1, 1] as const) {
      const sideLabel = side < 0 ? 'Right' : 'Left';
      anchors.push({
        id: `aud_sconce_${sideLabel.toLowerCase()}_${idx + 1}`,
        name: `BakedLight_Sconce_${sideLabel}_${idx + 1}`,
        zone: 'Auditorium_Main',
        kind: 'Point',
        position: [side * (FILLMORE_DIMS.halfWidth - 1.15), 3.35, z],
        colorHex: '#ffc570',
        intensity: Number((1.75 * w).toFixed(2)),
        range: 6.8,
        mode: 'Baked',
      });
    }
  });

  // 5. Under-Balcony Soffit Recessed Downlights (prevents dark pocket under balcony in Unity GI!)
  for (let i = -2; i <= 2; i++) {
    anchors.push({
      id: `balcony_under_downlight_${i + 3}`,
      name: `BakedLight_UnderBalcony_Downlight_${i + 3}`,
      zone: 'Balcony',
      kind: 'Spot',
      position: [i * 3.8, FILLMORE_DIMS.balconyBaseY - 0.15, 4.4],
      direction: [0, -1, 0],
      colorHex: '#ffd596',
      intensity: Number((2.6 * w).toFixed(2)),
      range: 7.5,
      spotAngleDeg: 78,
      mode: 'Baked',
    });
  }

  // Balcony ceiling cove & upper seating wash
  anchors.push(
    {
      id: 'balcony_upper_wash_left',
      name: 'BakedLight_Balcony_UpperWash_Left',
      zone: 'Balcony',
      kind: 'Point',
      position: [-5.5, 13.4, 5.2],
      colorHex: '#ffcf88',
      intensity: Number((3.2 * w).toFixed(2)),
      range: 13.0,
      mode: 'Baked',
    },
    {
      id: 'balcony_upper_wash_right',
      name: 'BakedLight_Balcony_UpperWash_Right',
      zone: 'Balcony',
      kind: 'Point',
      position: [5.5, 13.4, 5.2],
      colorHex: '#ffcf88',
      intensity: Number((3.2 * w).toFixed(2)),
      range: 13.0,
      mode: 'Baked',
    },
  );

  // 6. Stage Truss Concert Spots & Proscenium Uplights
  const stageSpotXs = [-4.8, -1.6, 1.6, 4.8];
  stageSpotXs.forEach((x, idx) => {
    anchors.push({
      id: `stage_truss_spot_${idx + 1}`,
      name: `BakedLight_StageTruss_Spot_${idx + 1}`,
      zone: 'Stage_Rig',
      kind: 'Spot',
      position: [x, 9.6, -11.6],
      direction: [x * -0.05, -0.92, -0.2],
      colorHex: idx % 2 === 0 ? options.stageAccentColor : '#fef3c7',
      intensity: Number((5.2 * w).toFixed(2)),
      range: 15.0,
      spotAngleDeg: 46,
      mode: 'Mixed',
    });
  });

  // Backstage work light
  anchors.push({
    id: 'backstage_work_light',
    name: 'BakedLight_Backstage_WorkBay',
    zone: 'Backstage',
    kind: 'Point',
    position: [0, 5.2, -17.9],
    colorHex: '#e2e8f0',
    intensity: 2.0,
    range: 9.0,
    mode: 'Baked',
  });

  return anchors;
}

export function getCameraPresetById(id: VenueCameraId): VenueCameraPreset {
  return VENUE_CAMERA_PRESETS.find((p) => p.id === id) ?? VENUE_CAMERA_PRESETS[0];
}
