export type JailSectionMode = 'full' | 'interior' | 'exterior';

export type JailLightingPreset =
  | 'fluorescent_24h'
  | 'night_lockdown'
  | 'work_lights'
  | 'daylight_pontiac'
  | 'bake_clay';

export type JailCameraId =
  | 'intake_entry'
  | 'checkin_window'
  | 'holding_cells'
  | 'clothing_room'
  | 'intake_bathroom'
  | 'cutaway_floorplan'
  | 'exterior_telegraph';

export interface JailCameraPreset {
  id: JailCameraId;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  suggestedRoofCutaway?: boolean;
  suggestedFrontCutaway?: boolean;
}

export interface JailVisibilityOptions {
  sectionMode: JailSectionMode;
  roofCutaway: boolean;
  frontWallCutaway: boolean;
  showInmates: boolean;
  showPropsAndGear: boolean;
  showExteriorContext: boolean;
  cellDoorsOpen: boolean;
  lightingPreset: JailLightingPreset;
  fluorescentIntensity: number; // 0.5 -> 1.6
}

export type JailUnityLightKind = 'Point' | 'Spot' | 'Area';

export interface JailUnityBakedLightAnchor {
  id: string;
  name: string;
  zone:
    | 'SallyPort_Entry'
    | 'Main_Booking_Hall'
    | 'Holding_Cells'
    | 'Control_Booth'
    | 'Clothing_Property'
    | 'Intake_Bathroom'
    | 'Mugshot_Livescan';
  kind: JailUnityLightKind;
  position: [number, number, number];
  direction?: [number, number, number];
  colorHex: string;
  intensity: number;
  range: number;
  spotAngleDeg?: number;
  areaSize?: [number, number];
  mode: 'Baked' | 'Mixed';
}

export interface JailVenueMetrics {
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
 * True-to-scale 1st Floor Intake, Booking & Holding dimensions (meters, Y-up)
 * modeled on the Oakland County Main Jail (1201 N. Telegraph Rd., Pontiac, MI — Est. 1973).
 *
 * Authentic 1:1 spatial layout:
 *   X: -14.0 (West: Intake Bathroom & Clothing/Property/Showers) -> +14.0 (East: Side Sally Port & Walk-In Entrance + Mugshot)
 *   Y:  0.0  (Sealed epoxy concrete 1st floor) -> 3.65 (Interior ceiling) -> 4.85 (1st-floor institutional parapet)
 *   Z: -12.0 (North: Booking Control Booth & Armored Check-In Desk) -> +12.0 (South: 3 Large Holding Tanks directly across from Desk!)
 */
export const JAIL_DIMS = {
  width: 28.0,
  halfWidth: 14.0,
  depth: 26.8,
  halfDepth: 13.4,
  southWallZ: 14.8,
  northWallZ: -12.0,
  westWallX: -14.0,
  eastWallX: 14.0,

  // Interior Floor & Ceiling Heights
  floorY: 0.0,
  ceilingY: 3.65,
  roofSlabY: 3.95,
  parapetY: 4.85,
  extWallT: 0.42,
  intWallT: 0.24,

  // Key Zone Boundaries (X & Z)
  sallyPortWestX: 9.6, // East-side Sally Port & Walk-In Security Airlock wall at X = +9.6 (door at Z = +0.4)
  southCellLineZ: 4.85, // Pushed-back front bar/glass line of Holding Tanks 1, 2 & 3 leaving front bay for 2 long meal benches & Initial Intake Wait!
  bookingCounterZ: -3.6, // Armored glass Check-In Windows line along Z = -3.6 (deputies look straight South into cells!)
  westWingDividerX: -6.8, // Divider wall separating Booking Hall from Clothing Room, Mugshot Room & Intake Bathroom
  westRoomSplitZ: -5.2, // Solid CMU wall separating NW Intake Bathroom (Z = -11.6..-5.2) from the 2 Changing Rooms (Z = -5.2..-2.2)
  mugshotDividerX: 6.4, // Divider between Central Control Booth and East Admin Corner (Z = -3.6..-11.6)
} as const;

export const JAIL_CAMERA_PRESETS: JailCameraPreset[] = [
  {
    id: 'intake_entry',
    label: 'Side Walk-In Intake Hall',
    shortLabel: 'Walk-In',
    position: [7.5, 1.76, 0.35],
    target: [-1.8, 1.42, 0.45],
    fov: 68,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'checkin_window',
    label: 'Booking Check-In Window',
    shortLabel: 'Check-In',
    position: [-0.2, 1.68, 1.85],
    target: [-0.2, 1.68, -4.4],
    fov: 62,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'holding_cells',
    label: 'Holding Cells & Front Meal Benches',
    shortLabel: 'Holding Cells',
    position: [1.55, 2.02, -2.15],
    target: [1.25, 1.08, 6.2],
    fov: 68,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'clothing_room',
    label: 'Clothing Change & Property',
    shortLabel: 'Clothing Room',
    position: [-7.75, 1.82, 4.15],
    target: [-10.65, 1.35, -1.35],
    fov: 68,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'intake_bathroom',
    label: 'Intake Bathroom',
    shortLabel: 'Bathroom',
    position: [-7.8, 1.86, -5.65],
    target: [-10.6, 1.05, -9.8],
    fov: 68,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
  {
    id: 'cutaway_floorplan',
    label: '1st Floor Cutaway Plan',
    shortLabel: 'Cutaway',
    position: [0.2, 26.4, 28.0],
    target: [0.2, 0.4, 2.2],
    fov: 46,
    suggestedRoofCutaway: true,
    suggestedFrontCutaway: true,
  },
  {
    id: 'exterior_telegraph',
    label: 'East Side Sally Port Exterior',
    shortLabel: 'Exterior',
    position: [28.5, 6.2, 11.5],
    target: [11.0, 2.35, 1.8],
    fov: 44,
    suggestedRoofCutaway: false,
    suggestedFrontCutaway: false,
  },
];

export function createDefaultJailOptions(): JailVisibilityOptions {
  return {
    sectionMode: 'full',
    roofCutaway: false,
    frontWallCutaway: false,
    showInmates: true,
    showPropsAndGear: true,
    showExteriorContext: true,
    cellDoorsOpen: false,
    lightingPreset: 'fluorescent_24h',
    fluorescentIntensity: 1.0,
  };
}

/**
 * Generates deterministic Unity 6 Baked-Lighting anchors aligned precisely to every
 * recessed caged fluorescent troffer, cell lamp, control console wash, and East side sally port light.
 */
export function buildOaklandJailLightAnchors(
  options: Pick<JailVisibilityOptions, 'fluorescentIntensity'> = { fluorescentIntensity: 1.0 },
): JailUnityBakedLightAnchor[] {
  const mult = Math.max(0.4, Math.min(2.0, options.fluorescentIntensity));
  const anchors: JailUnityBakedLightAnchor[] = [];
  const ceilLightY = JAIL_DIMS.ceilingY - 0.14;

  // 1. East Side Sally Port & Walk-In Entry Vestibule (6 lights)
  for (const sz of [-0.6, 3.6, 7.8]) {
    anchors.push({
      id: `sallyport_troffer_${sz}`,
      name: `BakedLight_SallyPort_Troffer_${sz < 0 ? 'N' : sz > 5 ? 'S' : 'C'}`,
      zone: 'SallyPort_Entry',
      kind: 'Area',
      position: [11.8, ceilLightY, sz],
      direction: [0, -1, 0],
      colorHex: '#e6f2ff',
      intensity: Number((2.4 * mult).toFixed(2)),
      range: 7.5,
      areaSize: [0.6, 1.2],
      mode: 'Baked',
    });
  }
  for (const ez of [-4.0, 2.2, 8.4]) {
    anchors.push({
      id: `ext_wallpack_${ez}`,
      name: `BakedLight_Exterior_WallPack_${ez < 0 ? 'N' : ez > 5 ? 'S' : 'C'}`,
      zone: 'SallyPort_Entry',
      kind: 'Spot',
      position: [JAIL_DIMS.eastWallX + 0.55, 3.85, ez],
      direction: [0.45, -0.88, 0],
      colorHex: '#ffb966',
      intensity: Number((3.4 * mult).toFixed(2)),
      range: 11.0,
      spotAngleDeg: 74,
      mode: 'Baked',
    });
  }

  // 2. Main Opening Booking Hall Ceiling Troffers (3 columns x 2 rows = 6 Area lights)
  const hallXs = [-3.8, 0.8, 5.4];
  const hallZs = [-1.4, 1.65];
  hallXs.forEach((hx, xi) => {
    hallZs.forEach((hz, zi) => {
      anchors.push({
        id: `booking_hall_troffer_${xi + 1}_${zi + 1}`,
        name: `BakedLight_BookingHall_Troffer_${xi + 1}_${zi + 1}`,
        zone: 'Main_Booking_Hall',
        kind: 'Area',
        position: [hx, ceilLightY, hz],
        direction: [0, -1, 0],
        colorHex: '#e8f4f8',
        intensity: Number((2.8 * mult).toFixed(2)),
        range: 8.5,
        areaSize: [1.25, 0.6],
        mode: 'Baked',
      });
    });
  });

  // 3. Expanded South Holding Tanks (Photo-Wait Hallway Cell, Pushed-Back 16-Man Tank 1 & Tank 2, Corridor, Larger Bullpen Tank 3 + Front Pre-Booking Wait)
  const tankCentersX = [-2.65, 1.05, 6.85];
  tankCentersX.forEach((tx, idx) => {
    anchors.push(
      {
        id: `holding_tank_light_${idx + 1}_front`,
        name: `BakedLight_HoldingTank_${idx + 1}_Bench`,
        zone: 'Holding_Cells',
        kind: 'Area',
        position: [tx, ceilLightY, idx === 2 ? 7.8 : 7.6],
        direction: [0, -1, 0],
        colorHex: '#dff0eb',
        intensity: Number(((idx === 2 ? 3.0 : 2.65) * mult).toFixed(2)),
        range: idx === 2 ? 8.8 : 7.8,
        areaSize: idx === 2 ? [1.4, 0.55] : [1.2, 0.55],
        mode: 'Baked',
      },
      {
        id: `holding_tank_light_${idx + 1}_rear`,
        name: `BakedLight_HoldingTank_${idx + 1}_Rear`,
        zone: 'Holding_Cells',
        kind: 'Area',
        position: [tx, ceilLightY, 12.0],
        direction: [0, -1, 0],
        colorHex: '#dff0eb',
        intensity: Number((2.5 * mult).toFixed(2)),
        range: 7.6,
        areaSize: [1.2, 0.5],
        mode: 'Baked',
      },
    );
  });
  // Dedicated troffers over Pre-Booking Waiting Bench (in front of Tank 3), Tank 2/3 Corridor, and Photo-Wait Holding Hallway next to Tank 1
  anchors.push(
    {
      id: 'prebooking_wait_light',
      name: 'BakedLight_PreBooking_WaitBench',
      zone: 'Holding_Cells',
      kind: 'Area',
      position: [6.85, ceilLightY, 3.45],
      direction: [0, -1, 0],
      colorHex: '#e8f4f8',
      intensity: Number((2.5 * mult).toFixed(2)),
      range: 6.8,
      areaSize: [1.25, 0.5],
      mode: 'Baked',
    },
    {
      id: 'cell_corridor_light',
      name: 'BakedLight_CellCorridor_Tank2_Tank3',
      zone: 'Holding_Cells',
      kind: 'Area',
      position: [3.42, ceilLightY, 8.6],
      direction: [0, -1, 0],
      colorHex: '#e2f1ec',
      intensity: Number((2.2 * mult).toFixed(2)),
      range: 7.0,
      areaSize: [0.65, 1.2],
      mode: 'Baked',
    },
    {
      id: 'photowait_hall_light',
      name: 'BakedLight_PhotoWait_HoldingHallway',
      zone: 'Holding_Cells',
      kind: 'Area',
      position: [-5.72, ceilLightY, 8.8],
      direction: [0, -1, 0],
      colorHex: '#e2f1ec',
      intensity: Number((2.4 * mult).toFixed(2)),
      range: 7.5,
      areaSize: [0.75, 1.25],
      mode: 'Baked',
    },
  );

  // 4. Central Check-In / Booking Control Booth (3 troffers + CCTV console bounce)
  for (const bx of [-4.0, -0.2, 3.6]) {
    anchors.push({
      id: `control_booth_troffer_${bx}`,
      name: `BakedLight_ControlBooth_Troffer_${bx < -1 ? 'W' : bx > 1 ? 'E' : 'C'}`,
      zone: 'Control_Booth',
      kind: 'Area',
      position: [bx, ceilLightY, -6.4],
      direction: [0, -1, 0],
      colorHex: '#ffedd5',
      intensity: Number((2.6 * mult).toFixed(2)),
      range: 8.0,
      areaSize: [1.2, 0.6],
      mode: 'Baked',
    });
  }
  anchors.push({
    id: 'control_booth_cctv_glow',
    name: 'BakedLight_ControlBooth_CCTVWall',
    zone: 'Control_Booth',
    kind: 'Point',
    position: [-0.2, 2.2, -9.8],
    colorHex: '#7dd3fc',
    intensity: Number((1.35 * mult).toFixed(2)),
    range: 5.5,
    mode: 'Baked',
  });

  // 5. Separate Mugshot & Livescan Room in South-West Wing (X = -13.6..-6.8, Z = +5.0..+11.58)
  anchors.push(
    {
      id: 'mugshot_ceiling',
      name: 'BakedLight_MugshotRoom_Ceiling',
      zone: 'Mugshot_Livescan',
      kind: 'Area',
      position: [-10.2, ceilLightY, 8.4],
      direction: [0, -1, 0],
      colorHex: '#f8fafc',
      intensity: Number((2.9 * mult).toFixed(2)),
      range: 8.0,
      areaSize: [1.25, 0.6],
      mode: 'Baked',
    },
    {
      id: 'mugshot_ring_flash',
      name: 'BakedLight_Mugshot_KeyFlash',
      zone: 'Mugshot_Livescan',
      kind: 'Spot',
      position: [-10.25, 1.85, 8.8],
      direction: [-1, 0, 0],
      colorHex: '#ffffff',
      intensity: Number((3.6 * mult).toFixed(2)),
      range: 5.5,
      spotAngleDeg: 54,
      mode: 'Mixed',
    },
  );

  // 6. Clothing Change, Property Counter, Uniform Shelves & 2 Changing Rooms (West Wing: X = -13.6..-6.8, Z = -5.2..+5.0)
  const clothCoords: Array<[number, number, string]> = [
    [-11.2, 1.0, 'PropertyCounter_Shelves'],
    [-8.6, 1.6, 'DressIn_Entry'],
    [-10.1, -3.6, 'ChangingRoom_1'],
    [-7.9, -3.6, 'ChangingRoom_2'],
  ];
  clothCoords.forEach(([cx, cz, label], idx) => {
    anchors.push({
      id: `clothing_room_light_${idx + 1}`,
      name: `BakedLight_Clothing_${label}`,
      zone: 'Clothing_Property',
      kind: 'Area',
      position: [cx, ceilLightY, cz],
      direction: [0, -1, 0],
      colorHex: '#e6f4f1',
      intensity: Number((2.5 * mult).toFixed(2)),
      range: 7.4,
      areaSize: [1.1, 0.55],
      mode: 'Baked',
    });
  });

  // 7. Institutional Intake Bathroom (NW Corner: X = -13.6..-6.8, Z = -11.6..-5.2)
  const bathCoords: Array<[number, number, string]> = [
    [-8.6, -6.6, 'Entry'],
    [-11.8, -6.6, 'Stalls_South'],
    [-8.6, -9.8, 'Lavatory_Sinks'],
    [-11.8, -9.8, 'Stalls_North'],
  ];
  bathCoords.forEach(([bx, bz, label], idx) => {
    anchors.push({
      id: `intake_bath_light_${idx + 1}`,
      name: `BakedLight_Bathroom_${label}`,
      zone: 'Intake_Bathroom',
      kind: 'Area',
      position: [bx, ceilLightY, bz],
      direction: [0, -1, 0],
      colorHex: '#e4f5f0',
      intensity: Number((2.6 * mult).toFixed(2)),
      range: 6.8,
      areaSize: [1.1, 0.45],
      mode: 'Baked',
    });
  });

  return anchors;
}

export function getJailCameraPresetById(id: JailCameraId): JailCameraPreset {
  return JAIL_CAMERA_PRESETS.find((p) => p.id === id) ?? JAIL_CAMERA_PRESETS[0];
}
