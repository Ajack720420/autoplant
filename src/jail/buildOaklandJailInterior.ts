import * as THREE from 'three';
import {
  buildOaklandJailLightAnchors,
  JAIL_DIMS,
  JailVisibilityOptions,
} from './oaklandJailSpecs';
import { OaklandJailMaterials } from './oaklandJailMaterials';
import {
  buildAdaGrabBar,
  buildBagHeatSealer,
  buildBallisticWindowHardware,
  buildBodyScannerKiosk,
  buildCenterIslandConcreteBench,
  buildClemisWorkstation,
  buildConvexSecurityMirror,
  buildCorrectionalMealTray,
  buildDeputyFigure,
  buildDetaineeFigure,
  buildDigitalPropertyScale,
  buildDrinkingFountain,
  buildEmergencyExitLamp,
  buildFirearmLockboxCabinet,
  buildFireExtinguisherCabinet,
  buildFoldedUniformKit,
  buildFramedSignPlacard,
  buildInstitutionalTrashReceptacle,
  buildJailWallPhone,
  buildJanitorMopStation,
  buildLavatorySinkUnit,
  buildLongFrontHoldingBench,
  buildMugshotSoftboxStand,
  buildPrisonCombiUnit,
  buildPropertyBasket,
  buildPropertySupplyBox,
  buildRestraintAndKeyLocker,
  buildRollingLaundryCart,
  buildSculptedHangingGarment,
  buildSculptedPropertyBag,
  buildSculptedPropertyToteBin,
  buildStainlessUrinal,
  buildStandingDeputyFigure,
  buildTapeDispenserGun,
  buildThermalLabelPrinter,
  buildUniformShelvingRack,
  buildWalkThroughMetalDetector,
  buildWallAedAndFirstAidStation,
} from './buildOaklandJailProps';

export interface JailInteriorHandles {
  interiorRoot: THREE.Group;
  ceilingGroup: THREE.Group;
  southWallGroup: THREE.Group;
  inmatesGroup: THREE.Group;
  propsGroup: THREE.Group;
  slidingCellDoors: Array<{ mesh: THREE.Object3D; axis: 'x' | 'z'; closedPos: number; openPos: number }>;
}

function applyWorldBoxUVs(
  geo: THREE.BoxGeometry,
  w: number,
  h: number,
  d: number,
  tileW: number,
  tileH: number,
): void {
  const uv = geo.attributes.uv;
  if (!uv) return;
  const faceDims: Array<[number, number]> = [
    [d, h], // +X
    [d, h], // -X
    [w, d], // +Y
    [w, d], // -Y
    [w, h], // +Z
    [w, h], // -Z
  ];
  for (let f = 0; f < 6; f++) {
    const [fw, fh] = faceDims[f];
    const sx = fw / tileW;
    const sy = fh / tileH;
    for (let v = 0; v < 4; v++) {
      const idx = f * 4 + v;
      uv.setXY(idx, uv.getX(idx) * sx, uv.getY(idx) * sy);
    }
  }
  uv.needsUpdate = true;
}

function getWorldTileScaleForMat(mat: THREE.Material): [number, number] | null {
  switch (mat.name) {
    case 'OCJail_CMU_BlockWall':
    case 'OCJail_CMU_InstitutionalStripe':
      return [3.25, 3.25];
    case 'OCJail_Ceramic_BathTile':
      return [2.4, 2.4];
    case 'OCJail_QuarryTile_WetFloor':
      return [1.6, 1.6];
    case 'OCJail_Epoxy_ConcreteFloor':
      return [9.76, 9.76];
    case 'OCJail_Acoustic_CeilingGrid':
      return [2.44, 2.44];
    case 'OCJail_MEP_HVACGalvanized':
      return [1.2, 1.2];
    default:
      return null;
  }
}

function addBox(
  parent: THREE.Object3D,
  name: string,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  const tileScale = getWorldTileScaleForMat(mat);
  if (tileScale) {
    applyWorldBoxUVs(geo, w, h, d, tileScale[0], tileScale[1]);
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = name;
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

/**
 * Places a feathered procedural AO contact grounding strip flat on the floor.
 * rotY = 0: dark edge at -Z (fades toward +Z)
 * rotY = PI: dark edge at +Z (fades toward -Z)
 * rotY = +PI/2: dark edge at -X (fades toward +X)
 * rotY = -PI/2: dark edge at +X (fades toward -X)
 */
function addAoStrip(
  parent: THREE.Object3D,
  name: string,
  x: number,
  z: number,
  len: number,
  width: number,
  rotY: number,
  mat: THREE.Material,
  y = 0.013,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(len, width), mat);
  m.name = name;
  m.rotation.order = 'YXZ';
  m.rotation.set(-Math.PI * 0.5, rotY, 0);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

/**
 * Places a bolted brushed-stainless vertical bullnose corner guard on an exposed CMU wall or doorway corner.
 */
function addCornerGuard(
  parent: THREE.Object3D,
  name: string,
  x: number,
  z: number,
  height: number,
  mats: OaklandJailMaterials,
): void {
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, height, 10), mats.stainlessSteel);
  col.name = `${name}_Bullnose`;
  col.position.set(x, 0.12 + height * 0.5, z);
  parent.add(col);
  const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.023, 8, 8), mats.chromeMirror);
  topCap.position.set(x, 0.12 + height, z);
  parent.add(topCap);
}

/**
 * Builds the 1:1 1st Floor Interior of the Oakland County Main Jail (Pontiac, MI):
 * - EAST SIDE Walk-In Sally Port Airlock Entrance (X = +8.4..+14.0) with Firearm Lockbox,
 *   Open Security Door & Walk-Through Magnetometer feeding straight into the Booking Hall
 * - NORTH Central Armored Check-In Desk & Control Booth (Z = -3.6) looking STRAIGHT ACROSS (+Z)
 *   into ALL 3 LARGE HOLDING TANKS
 * - SOUTH 3 Larger Holding Tanks directly across from the Booking Desk (Z = +4.2..+11.6), each with
 *   a double-sided concrete center island bench (two seating/sleeping sides), 2 enclosed stainless
 *   toilet areas per cell, armored wall phone, and detainees seated, leaning, sleeping on the center
 *   bench, and sleeping on the concrete floor when the bench is full
 * - NE Mugshot & Livescan Alcove with softboxes & standing footprint decal
 * - WEST Wing Clothing Change, Property Counter, Valuables Lockers, Uniform Racks, 3 Intake Showers,
 *   and Institutional Stainless-Steel Intake Bathroom
 */
export function buildOaklandJailInterior(
  mats: OaklandJailMaterials,
  _options: JailVisibilityOptions,
): JailInteriorHandles {
  const interiorRoot = new THREE.Group();
  interiorRoot.name = 'OaklandJail_Interior_Root';

  const ceilingGroup = new THREE.Group();
  ceilingGroup.name = 'Static_Interior_CeilingAndTroffers';

  const southWallGroup = new THREE.Group();
  southWallGroup.name = 'Static_Interior_SouthRearCellWall';

  const inmatesGroup = new THREE.Group();
  inmatesGroup.name = 'Props_Detainees_InCells';

  const propsGroup = new THREE.Group();
  propsGroup.name = 'Props_BookingEquipment_And_Gear';

  const slidingCellDoors: Array<{ mesh: THREE.Object3D; axis: 'x' | 'z'; closedPos: number; openPos: number }> = [];

  const W = JAIL_DIMS.width - JAIL_DIMS.extWallT * 2; // 27.16m inner width
  const D = JAIL_DIMS.depth - JAIL_DIMS.extWallT * 2; // 25.96m inner depth
  const midZ = (JAIL_DIMS.northWallZ + JAIL_DIMS.southWallZ) * 0.5; // +1.40m
  const ceilY = JAIL_DIMS.ceilingY; // 3.65m
  const wallT = JAIL_DIMS.intWallT; // 0.24m
  const westX = JAIL_DIMS.westWingDividerX; // -6.8
  const spX = JAIL_DIMS.sallyPortWestX; // +9.6
  const bkZ = JAIL_DIMS.bookingCounterZ; // -3.6
  const cellFrontZ = JAIL_DIMS.southCellLineZ; // +4.85 (pushed back to match Holding Tank 3 setback!)

  // ===================== 1. CONTINUOUS 1ST FLOOR SLAB, PERIMETER CMU & RUBBER COVE BASEBOARDS =====================
  const floorGroup = new THREE.Group();
  floorGroup.name = 'Static_Interior_FloorsAndWalls';

  // Main waxed terrazzo-epoxy concrete floor
  addBox(floorGroup, 'Floor_MainEpoxyConcrete', W, 0.12, D, mats.epoxyFloor, 0, -0.06, midZ, false, true);

  // Quarry wet-grip tile floor overlay inside NW Intake Bathroom (Z = -11.55..-5.25, north of the 2 Changing Rooms)
  addBox(floorGroup, 'Floor_IntakeBathroomTile', 6.8, 0.025, 6.3, mats.wetTileFloor, -10.2, 0.012, -8.4, false, true);

  // Interior painted CMU perimeter wall linings (overlapped cleanly at corners so exterior brick never leaks through)
  addBox(floorGroup, 'IntWall_WestCMU', 0.2, ceilY, D + 0.5, mats.cmuWall, -JAIL_DIMS.halfWidth + 0.28, ceilY * 0.5, midZ);
  addBox(floorGroup, 'IntWall_NorthCMU', W + 0.5, ceilY, 0.2, mats.cmuWall, 0, ceilY * 0.5, JAIL_DIMS.northWallZ + 0.28);
  // East wall interior CMU lining where solid (Mugshot alcove North segment + Sally Port South corner)
  addBox(floorGroup, 'IntWall_EastCMU_Mugshot', 0.2, ceilY, 8.4, mats.cmuWall, JAIL_DIMS.halfWidth - 0.28, ceilY * 0.5, -7.6);
  addBox(floorGroup, 'IntWall_EastCMU_SouthCorner', 0.2, ceilY, 7.2, mats.cmuWall, JAIL_DIMS.halfWidth - 0.28, ceilY * 0.5, 11.0);

  // South interior CMU wall behind the 3 Holding Tanks & Showers (toggled with frontWallCutaway for dollhouse view!)
  addBox(southWallGroup, 'IntWall_SouthCMU', W + 0.5, ceilY, 0.2, mats.cmuWall, 0, ceilY * 0.5, JAIL_DIMS.southWallZ - 0.28);
  addBox(southWallGroup, 'IntStripe_South', W, 0.24, 0.03, mats.cmuWallAccentStripe, 0, 1.24, JAIL_DIMS.southWallZ - 0.37, false, false);
  addBox(southWallGroup, 'CoveBase_South', W, 0.12, 0.04, mats.rubberBaseDark, 0, 0.06, JAIL_DIMS.southWallZ - 0.37, false, false);

  // Institutional slate-blue dado accent stripe & 12cm dark rubber cove base wrapping perimeter walls
  addBox(floorGroup, 'IntStripe_North', W, 0.24, 0.03, mats.cmuWallAccentStripe, 0, 1.24, JAIL_DIMS.northWallZ + 0.37, false, false);
  addBox(floorGroup, 'IntStripe_West', 0.03, 0.24, 17.2, mats.cmuWallAccentStripe, -JAIL_DIMS.halfWidth + 0.37, 1.24, 5.6, false, false);
  addBox(floorGroup, 'IntStripe_EastMug', 0.03, 0.24, 8.2, mats.cmuWallAccentStripe, JAIL_DIMS.halfWidth - 0.37, 1.24, -7.6, false, false);

  addBox(floorGroup, 'CoveBase_North', W, 0.12, 0.04, mats.rubberBaseDark, 0, 0.06, JAIL_DIMS.northWallZ + 0.37, false, false);
  addBox(floorGroup, 'CoveBase_West', 0.04, 0.12, D, mats.rubberBaseDark, -JAIL_DIMS.halfWidth + 0.37, 0.06, midZ, false, false);
  addBox(floorGroup, 'CoveBase_EastMug', 0.04, 0.12, 8.2, mats.rubberBaseDark, JAIL_DIMS.halfWidth - 0.37, 0.06, -7.6, false, false);

  interiorRoot.add(floorGroup);
  interiorRoot.add(southWallGroup);

  // ===================== 2. EAST SIDE SALLY PORT & WALK-IN AIRLOCK ENTRANCE (X = +9.6..+14.0) =====================
  const sallyGroup = new THREE.Group();
  sallyGroup.name = 'Static_Interior_EastSallyPortAirlock';

  // Divider wall along X = +9.6 separating East Sally Port from Main Booking Hall & Holding Tank 3
  // Walk-in security airlock doorway centered at Z = +0.4 (opening Z = -0.5..+1.3)
  addBox(sallyGroup, 'SallyWall_NorthSeg', wallT, ceilY, 3.1, mats.cmuWall, spX, ceilY * 0.5, -2.05);
  addBox(sallyGroup, 'SallyWall_DoorHeader', wallT, ceilY - 2.35, 1.8, mats.cmuWall, spX, 2.35 + (ceilY - 2.35) * 0.5, 0.4);
  addBox(sallyGroup, 'SallyWall_SouthSegHall', wallT, ceilY, 3.55, mats.cmuWall, spX, ceilY * 0.5, 3.075);
  // Solid CMU wall separating Holding Tank 3 from the East Sally Port vehicle bay (Z = +4.85..+14.55)
  addBox(sallyGroup, 'SallyWall_Tank3Divider', wallT, ceilY, 9.7, mats.cmuWall, spX, ceilY * 0.5, 9.68);
  // Rubber cove base & institutional blue dado stripe along Sally Port divider wall
  addBox(sallyGroup, 'SallyWall_BaseN', wallT + 0.05, 0.12, 3.1, mats.rubberBaseDark, spX, 0.06, -2.05, false, false);
  addBox(sallyGroup, 'SallyWall_BaseS', wallT + 0.05, 0.12, 13.2, mats.rubberBaseDark, spX, 0.06, 7.9, false, false);
  addBox(sallyGroup, 'SallyWall_StripeN', wallT + 0.03, 0.24, 3.1, mats.cmuWallAccentStripe, spX, 1.24, -2.05, false, false);
  addBox(sallyGroup, 'SallyWall_StripeS', wallT + 0.03, 0.24, 3.55, mats.cmuWallAccentStripe, spX, 1.24, 3.075, false, false);

  // Heavy gunmetal steel walk-in security airlock door frame + beveled trim casings + barrel hinges + magnetic interlock LED
  addBox(sallyGroup, 'SallyDoor_FrameN', 0.34, 2.35, 0.14, mats.securitySteelDark, spX, 1.175, -0.43);
  addBox(sallyGroup, 'SallyDoor_FrameS', 0.34, 2.35, 0.14, mats.securitySteelDark, spX, 1.175, 1.23);
  addBox(sallyGroup, 'SallyDoor_Header', 0.34, 0.14, 1.8, mats.securitySteelDark, spX, 2.32, 0.4);
  addCornerGuard(sallyGroup, 'SallyDoor_CornerGuardN', spX - 0.14, -0.52, 2.22, mats);
  addCornerGuard(sallyGroup, 'SallyDoor_CornerGuardS', spX - 0.14, 1.32, 2.22, mats);
  addBox(sallyGroup, 'SallyDoor_MagLockBox', 0.1, 0.09, 0.28, mats.securitySteelDark, spX - 0.14, 2.21, 0.4);
  addBox(sallyGroup, 'SallyDoor_InterlockLED', 0.03, 0.035, 0.07, mats.ledGreenEmissive, spX - 0.18, 1.65, 1.24, false, false);

  // Heavy steel security door swung open inward into East Sally Port with wired vision slit & panic push-bar
  const spDoorGrp = new THREE.Group();
  spDoorGrp.name = 'Dynamic_Door_SallyPortEntry';
  spDoorGrp.position.set(spX + 0.74, 0, -0.36);
  addBox(spDoorGrp, 'SallyDoor_Leaf', 1.32, 2.24, 0.09, mats.cellBarSteel, 0, 1.12, 0);
  addBox(spDoorGrp, 'SallyDoor_VisionBezel', 0.28, 0.66, 0.105, mats.securitySteelDark, 0.26, 1.54, 0);
  addBox(spDoorGrp, 'SallyDoor_VisionGlass', 0.24, 0.62, 0.11, mats.ballisticGlass, 0.26, 1.54, 0, false, false);
  addBox(spDoorGrp, 'SallyDoor_CrashBar', 0.92, 0.07, 0.08, mats.stainlessSteel, 0.04, 1.02, 0.06);
  addBox(spDoorGrp, 'SallyDoor_KickPlate', 1.28, 0.34, 0.1, mats.stainlessSteel, 0, 0.18, 0);
  sallyGroup.add(spDoorGrp);

  // Ribbed black rubber walk-in entrance mat inside the doorway
  addBox(sallyGroup, 'SallyPort_RubberMat', 1.35, 0.015, 1.85, mats.rubberBaseDark, spX - 0.85, 0.008, 0.4, false, true);

  // Glowing RED EXIT sign facing into Booking Hall (-X) & Beveled Framed "SECURITY AIRLOCK" placard facing into Sally Port (+X)
  addBox(sallyGroup, 'ExitSign_Housing', 0.12, 0.26, 0.56, mats.securitySteelDark, spX - 0.15, 2.68, 0.4, false, false);
  addBox(sallyGroup, 'LightFixture_Emissive_ExitSignEntry', 0.04, 0.18, 0.48, mats.exitRedEmissive, spX - 0.2, 2.68, 0.4, false, false);
  const spSign = buildFramedSignPlacard(mats, 'SallyPort_AirlockPlacard', 1.78, 0.44, mats.roomSignSallyPortMat);
  spSign.position.set(spX + 0.14, 3.12, 0.4);
  spSign.rotation.y = Math.PI * 0.5;
  sallyGroup.add(spSign);

  // AAA 12-compartment Officer Firearm Lockbox Cabinet + Wall Intercom inside East Sally Port + Walk-Through Magnetometer
  const gunLockbox = buildFirearmLockboxCabinet(mats, 'SallyPort_WeaponLockbox');
  gunLockbox.position.set(spX + 0.28, 1.48, -2.05);
  gunLockbox.rotation.y = Math.PI * 0.5;
  propsGroup.add(gunLockbox);
  addBox(propsGroup, 'SallyPort_IntercomBox', 0.09, 0.34, 0.22, mats.stainlessSteel, spX + 0.16, 1.38, 1.68);
  addBox(propsGroup, 'SallyPort_IntercomCallLED', 0.02, 0.04, 0.04, mats.exitRedEmissive, spX + 0.21, 1.32, 1.68, false, false);

  const metalDetector = buildWalkThroughMetalDetector(mats, 'BookingHall_WalkThroughMagnetometer');
  metalDetector.position.set(spX - 0.65, 0, 0.4);
  metalDetector.rotation.y = Math.PI * 0.5;
  propsGroup.add(metalDetector);

  // AAA Tek84 Intercept Whole-Body Contraband Security X-Ray Scanner Kiosk inside East Intake Screening Zone
  const bodyScanner = buildBodyScannerKiosk(mats, 'SallyPort_WholeBodyScanner');
  bodyScanner.position.set(spX + 1.15, 0, -2.05);
  propsGroup.add(bodyScanner);

  // Yellow vehicle parking bay guide lines inside East Sally Port (running East-West from roll-up gate)
  addBox(sallyGroup, 'SallyPort_InnerLaneN', 3.4, 0.015, 0.14, mats.yellowSafetyLine, 11.8, 0.008, 3.0, false, true);
  addBox(sallyGroup, 'SallyPort_InnerLaneS', 3.4, 0.015, 0.14, mats.yellowSafetyLine, 11.8, 0.008, 7.2, false, true);

  interiorRoot.add(sallyGroup);

  // ===================== 3. EXPANDED SOUTH HOLDING WING & MUGSHOT/LIVESCAN BAY (16-MAN HOLDING CELLS WITH LONG DOUBLE-SIDED CONCRETE BENCHES!) =====================
  const cellsGroup = new THREE.Group();
  cellsGroup.name = 'Static_Interior_HoldingCellsAndBars';

  const cellBackZ = JAIL_DIMS.southWallZ - 0.42; // +14.38 (deep 9.53m cells for 16-man capacity!)
  const tank3FrontZ = 4.85; // Unified setback line matching Holding Tanks 1 & 2!
  const preBookFrontZ = 2.05; // Front full-height glass wall of Pre-Booking Waiting Cell in front of Tank 3
  const mugshotEastX = -4.65; // Divider wall between Photo-Wait Hallway (X = -6.80..-4.65) and Holding Tank 1 (X = -4.65..-0.65 = 4.00m wide!)
  const tank12DivX = -0.65; // Divider wall between Holding Tank 1 (X = -4.65..-0.65) and Holding Tank 2 (X = -0.65..+2.75 = 3.40m wide!)
  const corridorWestX = 2.75; // East wall of Tank 2 / West wall of Inter-Cell Hallway
  const corridorEastX = 4.1; // West wall of Tank 3 & Pre-Booking Waiting Cell / East wall of Inter-Cell Hallway (Tank 3 X = +4.10..+9.60 = 5.50m wide!)
  const corridorMidX = (corridorWestX + corridorEastX) * 0.5; // +3.425 (1.35m wide corridor!)
  const corridorDoorZ = 5.95; // Side sliding steel doors from Tank 2 & Tank 3 into the small hallway

  // Helper to build an AAA heavy sliding tool-resistant steel bar cell door with beveled frame, gussets,
  // 2 horizontal punched flat-bar tie rails, welded bar collars, dual trolley roller hangers, armored cuff/food hatch & Folger Adam Mogul lock
  const buildSlidingBarDoor = (name: string): THREE.Group => {
    const dg = new THREE.Group();
    dg.name = `Dynamic_Door_${name}`;

    // Heavy welded steel perimeter tube frame + recessed inner chamfered edge flanges
    addBox(dg, `${name}_DoorTop`, 1.08, 0.14, 0.11, mats.securitySteelDark, 0, 2.26, 0);
    addBox(dg, `${name}_DoorTopLip`, 0.94, 0.03, 0.125, mats.cellBarWeldCollar, 0, 2.18, 0);
    addBox(dg, `${name}_DoorBot`, 1.08, 0.36, 0.11, mats.securitySteelDark, 0, 0.22, 0);
    addBox(dg, `${name}_DoorBotToe`, 1.04, 0.05, 0.085, mats.rubberBaseDark, 0, 0.025, 0);
    addBox(dg, `${name}_DoorBotSill`, 1.06, 0.034, 0.128, mats.stainlessSteel, 0, 0.405, 0);
    addBox(dg, `${name}_DoorKickSS`, 0.94, 0.28, 0.12, mats.stainlessSteel, 0, 0.22, 0);
    addBox(dg, `${name}_DoorEdgeL`, 0.11, 2.32, 0.11, mats.securitySteelDark, -0.5, 1.18, 0);
    addBox(dg, `${name}_DoorEdgeR`, 0.11, 2.32, 0.11, mats.securitySteelDark, 0.5, 1.18, 0);
    // Chamfered vertical inner stile weld beads & corner armor gusset plates
    for (const sx of [-0.445, 0.445]) {
      addBox(dg, `${name}_InnerStileLip_${sx}`, 0.022, 1.78, 0.122, mats.cellBarWeldCollar, sx, 1.3, 0);
    }
    for (const gx of [-0.46, 0.46]) {
      for (const gy of [0.44, 2.16]) {
        addBox(dg, `${name}_CornerGusset_${gx}_${gy}`, 0.12, 0.12, 0.126, mats.cellBarWeldCollar, gx, gy, 0);
      }
    }

    // Dual Heavy Horizontal Punched Flat-Bar Tie Rails matching the fixed cell bars (Y = 1.02 & 1.72)
    for (const [rTag, ry] of [
      ['Lower', 1.02],
      ['Upper', 1.72],
    ] as const) {
      addBox(dg, `${name}_DoorTieRail_${rTag}`, 0.92, 0.064, 0.095, mats.cellBarWeldCollar, 0, ry, 0);
      addBox(dg, `${name}_DoorTieBevelTop_${rTag}`, 0.92, 0.012, 0.106, mats.cellBarSteel, 0, ry + 0.032, 0);
      addBox(dg, `${name}_DoorTieBevelBot_${rTag}`, 0.92, 0.012, 0.106, mats.cellBarSteel, 0, ry - 0.032, 0);
    }

    // Upper heavy-duty Folger Adam twin roller-hanger trolley carriages riding into overhead track channel
    for (const rx of [-0.36, 0.36]) {
      addBox(dg, `${name}_HangerStrap_${rx}`, 0.09, 0.18, 0.125, mats.cellBarWeldCollar, rx, 2.34, 0);
      addBox(dg, `${name}_RollerClevis_${rx}`, 0.075, 0.12, 0.09, mats.stainlessSteel, rx, 2.42, 0);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.046, 14), mats.chromeMirror);
      wheel.rotation.x = Math.PI * 0.5;
      wheel.position.set(rx, 2.46, 0);
      dg.add(wheel);
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.096, 8), mats.securitySteelDark);
      axle.rotation.x = Math.PI * 0.5;
      axle.position.set(rx, 2.46, 0);
      dg.add(axle);
    }

    // 7 Smooth 14-segment Vertical Tool-Resistant Steel Door Bars + Forged Welded Collars at all 4 junctions
    const doorBarGeo = new THREE.CylinderGeometry(0.019, 0.019, 1.78, 14);
    const doorCollarGeo = new THREE.CylinderGeometry(0.029, 0.031, 0.042, 10);
    for (let db = -3; db <= 3; db++) {
      const bx = db * 0.124;
      const dbar = new THREE.Mesh(doorBarGeo, mats.cellBarSteel);
      dbar.position.set(bx, 1.3, 0);
      dbar.castShadow = true;
      dbar.receiveShadow = true;
      dg.add(dbar);
      for (const cy of [0.43, 1.02, 1.72, 2.16]) {
        const col = new THREE.Mesh(doorCollarGeo, mats.cellBarWeldCollar);
        col.position.set(bx, cy, 0);
        dg.add(col);
      }
    }

    // Armored Welded Stainless Cuff / Meal Pass-Through Hatch Box with dual barrel hinges, slide deadbolt, padlock hasp & tray shelf
    addBox(dg, `${name}_FoodSlotArmorBack`, 0.48, 0.34, 0.125, mats.securitySteelDark, 0, 1.09, 0);
    addBox(dg, `${name}_FoodSlotFrame`, 0.44, 0.3, 0.138, mats.cellBarWeldCollar, 0, 1.09, 0);
    addBox(dg, `${name}_FoodSlotDoor`, 0.35, 0.2, 0.15, mats.stainlessSteel, 0, 1.1, -0.008);
    // Dual chrome barrel hinges along bottom of hatch + top slide-bolt deadbolt & padlock staple
    for (const hx of [-0.11, 0.11]) {
      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.055, 8), mats.chromeMirror);
      hinge.rotation.z = Math.PI * 0.5;
      hinge.position.set(hx, 0.995, -0.088);
      dg.add(hinge);
    }
    addBox(dg, `${name}_FoodSlotBoltHousing`, 0.12, 0.042, 0.035, mats.securitySteelDark, 0.09, 1.15, -0.09);
    addBox(dg, `${name}_FoodSlotLatch`, 0.11, 0.022, 0.042, mats.chromeMirror, 0.12, 1.15, -0.095);
    addBox(dg, `${name}_FoodSlotShelf`, 0.4, 0.024, 0.19, mats.stainlessSteel, 0, 0.96, -0.075);
    const shelfBull = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.4, 8), mats.chromeMirror);
    shelfBull.rotation.z = Math.PI * 0.5;
    shelfBull.position.set(0, 0.96, -0.17);
    dg.add(shelfBull);
    for (const gx of [-0.15, 0.15]) {
      const gus = addBox(dg, `${name}_FoodShelfGusset_${gx}`, 0.02, 0.11, 0.13, mats.cellBarWeldCollar, gx, 0.91, -0.09);
      gus.rotation.x = 0.42;
    }

    // Folger Adam Armored Slam-Lock Mortise Pocket + Brass Mogul Detention Key Cylinder + Knurled Tubular U-Pull Handle
    addBox(dg, `${name}_LockPocket`, 0.135, 0.38, 0.138, mats.stainlessSteel, -0.5, 1.14, 0);
    addBox(dg, `${name}_LockBezel`, 0.085, 0.14, 0.15, mats.securitySteelDark, -0.5, 1.18, 0);
    const keyBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.156, 12), mats.chromeMirror);
    keyBezel.rotation.x = Math.PI * 0.5;
    keyBezel.position.set(-0.5, 1.19, 0);
    dg.add(keyBezel);
    const keyCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.162, 12), mats.brassGold);
    keyCyl.rotation.x = Math.PI * 0.5;
    keyCyl.position.set(-0.5, 1.19, 0);
    dg.add(keyCyl);

    // Welded heavy-duty tubular stainless U-pull handle on leading & trailing sides
    for (const hz of [-0.095, 0.095]) {
      const pullBar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.28, 10), mats.chromeMirror);
      pullBar.position.set(0.42, 1.14, hz);
      dg.add(pullBar);
      for (const py of [1.02, 1.26]) {
        const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.052, 8), mats.stainlessSteel);
        standoff.rotation.x = Math.PI * 0.5;
        standoff.position.set(0.42, py, hz * 0.72);
        dg.add(standoff);
      }
    }

    return dg;
  };

  // Collect all fixed vertical steel jail bars, forged weld collars, and chrome tamper-proof hex bolts into InstancedMeshes
  const barPositions: Array<[number, number, number, number]> = [];
  const collarPositions: Array<[number, number, number]> = [];
  const boltPositions: Array<[number, number, number]> = [];

  // Helper to build an AAA punched horizontal flat-bar detention tie rail with beveled top/bottom lips & bolted wall anchor flanges
  const addBeveledTieRail = (
    parent: THREE.Object3D,
    name: string,
    len: number,
    cx: number,
    cy: number,
    cz: number,
  ) => {
    addBox(parent, `${name}_Core`, len, 0.072, 0.125, mats.cellBarWeldCollar, cx, cy, cz);
    addBox(parent, `${name}_BevelTop`, len + 0.01, 0.014, 0.142, mats.cellBarSteel, cx, cy + 0.036, cz);
    addBox(parent, `${name}_BevelBot`, len + 0.01, 0.014, 0.142, mats.cellBarSteel, cx, cy - 0.036, cz);
    addBox(parent, `${name}_CenterReveal`, len - 0.04, 0.016, 0.132, mats.securitySteelDark, cx, cy, cz, false, false);
    // Heavy bolted steel end anchor plates securing the tie rail into adjacent CMU/steel posts
    for (const side of [-1, 1] as const) {
      const ax = cx + side * (len * 0.5 - 0.015);
      addBox(parent, `${name}_AnchorFlange_${side}`, 0.042, 0.145, 0.175, mats.securitySteelDark, ax, cy, cz);
      boltPositions.push([ax, cy + 0.046, cz - 0.092], [ax, cy - 0.046, cz - 0.092]);
    }
  };

  // Helper to build an AAA armored bottom kickplate wall with recessed toe-kick, bullnose stainless sill & floor-anchor gussets
  const addArmoredBarKickWall = (
    parent: THREE.Object3D,
    name: string,
    len: number,
    cx: number,
    cz: number,
  ) => {
    addBox(parent, `${name}_ToeKick`, len - 0.04, 0.06, 0.16, mats.rubberBaseDark, cx, 0.03, cz);
    addBox(parent, `${name}_KickPlate`, len, 0.3, 0.21, mats.securitySteelDark, cx, 0.21, cz);
    addBox(parent, `${name}_KickFaceArmor`, len - 0.06, 0.22, 0.222, mats.cellBarWeldCollar, cx, 0.21, cz);
    addBox(parent, `${name}_BottomKickCap`, len + 0.02, 0.034, 0.235, mats.stainlessSteel, cx, 0.372, cz);
    const sillBull = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len + 0.02, 10), mats.stainlessSteel);
    sillBull.rotation.z = Math.PI * 0.5;
    sillBull.position.set(cx, 0.372, cz - 0.118);
    parent.add(sillBull);

    // Welded vertical stiffening gussets & floor anchor shoe plates with hex bolts
    const gusCount = Math.max(2, Math.round(len / 0.85));
    for (let g = 0; g <= gusCount; g++) {
      const gx = cx - len * 0.5 + 0.08 + (g / gusCount) * (len - 0.16);
      addBox(parent, `${name}_KickGusset_${g}`, 0.055, 0.3, 0.238, mats.securitySteelDark, gx, 0.21, cz);
      addBox(parent, `${name}_FloorShoe_${g}`, 0.11, 0.022, 0.275, mats.cellBarWeldCollar, gx, 0.012, cz);
      boltPositions.push([gx, 0.14, cz - 0.122], [gx, 0.29, cz - 0.122]);
    }
  };

  // Helper to detail the overhead Folger Adam mechanical locking track box with bolted service hatches & slotted roller channel
  const addFolgerTrackHeaderDetails = (
    parent: THREE.Object3D,
    name: string,
    xStart: number,
    xEnd: number,
    cz: number,
  ) => {
    const xLen = xEnd - xStart;
    const xMid = (xStart + xEnd) * 0.5;
    // Main upper steel bulkhead + heavy Folger Adam locking mechanism housing
    addBox(parent, `${name}_TopHeader`, xLen, ceilY - 2.38, 0.28, mats.securitySteelDark, xMid, 2.38 + (ceilY - 2.38) * 0.5, cz);
    addBox(parent, `${name}_HeaderBottomTrim`, xLen, 0.03, 0.3, mats.cellBarWeldCollar, xMid, 2.61, cz);
    addBox(parent, `${name}_SlideTrackBox`, xLen - 0.02, 0.24, 0.34, mats.cellBarSteel, xMid, 2.48, cz - 0.04);
    addBox(parent, `${name}_SlideTrackTopCap`, xLen, 0.028, 0.365, mats.securitySteelDark, xMid, 2.6, cz - 0.04);
    // Dark recessed lower slotted roller guide channel + brushed stainless bullnose lower track lip
    addBox(parent, `${name}_SlideTrackSlot`, xLen - 0.04, 0.025, 0.12, mats.rubberBaseDark, xMid, 2.365, cz - 0.08, false, false);
    addBox(parent, `${name}_SlideTrackTrim`, xLen, 0.032, 0.365, mats.stainlessSteel, xMid, 2.368, cz - 0.04);
    const trackBull = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, xLen, 10), mats.stainlessSteel);
    trackBull.rotation.z = Math.PI * 0.5;
    trackBull.position.set(xMid, 2.368, cz - 0.222);
    parent.add(trackBull);

    // Removable bolted service access hatch panels along the front face of the Folger Adam track box
    const panelCount = Math.max(2, Math.round(xLen / 1.15));
    const panelStep = (xLen - 0.16) / panelCount;
    for (let p = 0; p < panelCount; p++) {
      const px = xStart + 0.08 + (p + 0.5) * panelStep;
      const pw = panelStep - 0.055;
      addBox(parent, `${name}_ServicePanelFrame_${p}`, pw + 0.02, 0.175, 0.018, mats.securitySteelDark, px, 2.48, cz - 0.208);
      addBox(parent, `${name}_ServicePanelLid_${p}`, pw, 0.155, 0.024, mats.cellBarWeldCollar, px, 2.48, cz - 0.214);
      // 4 chrome tamper-proof hex carriage bolts per inspection hatch
      for (const bxOff of [-pw * 0.42, pw * 0.42]) {
        for (const byOff of [-0.055, 0.055]) {
          boltPositions.push([px + bxOff, 2.48 + byOff, cz - 0.229]);
        }
      }
    }
  };

  // --- 3A. EXPANDED HOLDING TANKS 1 & 2 (X = -4.65..-0.65 [4.00m wide] and X = -0.65..+2.75 [3.40m wide], front bar line Z = +4.85, depth = 9.53m!) ---
  const smallTanks: Array<{
    name: string;
    xStart: number;
    xEnd: number;
    hasFrontDoor: boolean;
    signIdx: number;
  }> = [
    { name: 'HoldingTank_1', xStart: mugshotEastX, xEnd: tank12DivX, hasFrontDoor: true, signIdx: 0 },
    { name: 'HoldingTank_2', xStart: tank12DivX, xEnd: corridorWestX, hasFrontDoor: false, signIdx: 1 },
  ];

  const smallDepth = cellBackZ - cellFrontZ; // 9.53m deep!
  const smallCenterZ = (cellFrontZ + cellBackZ) * 0.5;

  smallTanks.forEach((cell) => {
    const xMid = (cell.xStart + cell.xEnd) * 0.5;
    const xLen = cell.xEnd - cell.xStart; // 4.00m (Tank 1) / 3.40m (Tank 2)

    // Solid CMU dividing wall on West side of Tank 1 (separating Tank 1 from Photo-Wait Hallway!) and between Tank 1 & Tank 2
    addBox(cellsGroup, `${cell.name}_DivWallW`, wallT, ceilY, smallDepth, mats.cmuWall, cell.xStart, ceilY * 0.5, smallCenterZ);
    addBox(cellsGroup, `${cell.name}_DivBaseW`, wallT + 0.04, 0.12, smallDepth, mats.rubberBaseDark, cell.xStart, 0.06, smallCenterZ, false, false);

    // AAA Overhead Folger Adam track header box with bolted inspection hatches & recessed track channel
    addFolgerTrackHeaderDetails(cellsGroup, cell.name, cell.xStart, cell.xEnd, cellFrontZ);

    // Heavy bolted vertical structural steel frame pilasters framing the East edge of each bar bay cleanly against the CMU walls
    addBox(cellsGroup, `${cell.name}_EastPilaster`, 0.13, 2.36, 0.24, mats.securitySteelDark, cell.xEnd - 0.08, 1.18, cellFrontZ);
    addCornerGuard(cellsGroup, `${cell.name}_EastPilasterGuard`, cell.xEnd - 0.14, cellFrontZ - 0.11, 2.22, mats);

    if (cell.hasFrontDoor) {
      // Tank 1 has front sliding steel bar door on its West side + vertical Folger Adam mechanical lock pillar; bars span the rest
      const doorX = cell.xStart + 0.68;
      const wallPartLen = xLen - 1.24;
      const wallPartX = cell.xEnd - wallPartLen * 0.5;
      // Vertical Folger Adam stainless control column with recessed Mogul keyswitch box & hooded status beacon
      addBox(cellsGroup, `${cell.name}_FolgerLockColumn`, 0.16, 2.36, 0.26, mats.stainlessSteel, cell.xStart + 0.12, 1.18, cellFrontZ - 0.04);
      addBox(cellsGroup, `${cell.name}_FolgerKeyPlate`, 0.11, 0.34, 0.02, mats.securitySteelDark, cell.xStart + 0.12, 1.26, cellFrontZ - 0.175);
      const colKey = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 10), mats.brassGold);
      colKey.rotation.x = Math.PI * 0.5;
      colKey.position.set(cell.xStart + 0.12, 1.32, cellFrontZ - 0.185);
      cellsGroup.add(colKey);
      addBox(cellsGroup, `${cell.name}_DoorStopPost`, 0.13, 2.36, 0.24, mats.securitySteelDark, cell.xStart + 1.24, 1.18, cellFrontZ);
      addBox(cellsGroup, `${cell.name}_LockLEDGuard`, 0.1, 0.1, 0.055, mats.securitySteelDark, doorX, 2.48, cellFrontZ - 0.215);
      addBox(cellsGroup, `${cell.name}_LockLED`, 0.06, 0.06, 0.04, mats.exitRedEmissive, doorX, 2.48, cellFrontZ - 0.23, false, false);

      addArmoredBarKickWall(cellsGroup, cell.name, wallPartLen, wallPartX, cellFrontZ);
      addBeveledTieRail(cellsGroup, `${cell.name}_MidRailLower`, wallPartLen, wallPartX, 1.02, cellFrontZ);
      addBeveledTieRail(cellsGroup, `${cell.name}_MidRailUpper`, wallPartLen, wallPartX, 1.72, cellFrontZ);

      const barCount = Math.max(10, Math.floor((wallPartLen - 0.18) / 0.132));
      for (let b = 0; b <= barCount; b++) {
        const bx = cell.xStart + 1.35 + (b / barCount) * (wallPartLen - 0.28);
        barPositions.push([bx, 1.37, cellFrontZ, 2.02]);
        collarPositions.push([bx, 0.395, cellFrontZ], [bx, 1.02, cellFrontZ], [bx, 1.72, cellFrontZ], [bx, 2.345, cellFrontZ]);
      }

      const doorGrp = buildSlidingBarDoor(cell.name);
      doorGrp.position.set(doorX, 0, cellFrontZ - 0.08);
      cellsGroup.add(doorGrp);
      slidingCellDoors.push({ mesh: doorGrp, axis: 'x', closedPos: doorX, openPos: doorX + 0.92 });
    } else {
      // Tank 2 has full-width front vertical steel bars facing Desk, and EXITS EAST into the Small Inter-Cell Hallway!
      addBox(cellsGroup, `${cell.name}_WestPilaster`, 0.13, 2.36, 0.24, mats.securitySteelDark, cell.xStart + 0.08, 1.18, cellFrontZ);
      addCornerGuard(cellsGroup, `${cell.name}_WestPilasterGuard`, cell.xStart + 0.14, cellFrontZ - 0.11, 2.22, mats);

      addArmoredBarKickWall(cellsGroup, cell.name, xLen - 0.14, xMid, cellFrontZ);
      addBeveledTieRail(cellsGroup, `${cell.name}_MidRailLower`, xLen - 0.14, xMid, 1.02, cellFrontZ);
      addBeveledTieRail(cellsGroup, `${cell.name}_MidRailUpper`, xLen - 0.14, xMid, 1.72, cellFrontZ);

      const barCount = Math.max(14, Math.floor((xLen - 0.28) / 0.132));
      for (let b = 0; b <= barCount; b++) {
        const bx = cell.xStart + 0.18 + (b / barCount) * (xLen - 0.36);
        barPositions.push([bx, 1.37, cellFrontZ, 2.02]);
        collarPositions.push([bx, 0.395, cellFrontZ], [bx, 1.02, cellFrontZ], [bx, 1.72, cellFrontZ], [bx, 2.345, cellFrontZ]);
      }

      // Tank 2 East CMU Corridor Wall (X = +2.75) with clean 1.24m doorway at Z = +5.95 opening INTO the small hallway!
      addBox(cellsGroup, 'HoldingTank_2_CorridorWallN', wallT, ceilY, 0.5, mats.cmuWall, corridorWestX, ceilY * 0.5, 5.1);
      addBox(cellsGroup, 'HoldingTank_2_CorridorHeader', wallT, ceilY - 2.36, 1.28, mats.cmuWall, corridorWestX, 2.36 + (ceilY - 2.36) * 0.5, corridorDoorZ);
      addBox(cellsGroup, 'HoldingTank_2_CorridorWallS', wallT, ceilY, cellBackZ - 6.57, mats.cmuWall, corridorWestX, ceilY * 0.5, (6.57 + cellBackZ) * 0.5);
      addBox(cellsGroup, 'HoldingTank_2_CorridorBaseS', wallT + 0.04, 0.12, cellBackZ - 6.57, mats.rubberBaseDark, corridorWestX, 0.06, (6.57 + cellBackZ) * 0.5, false, false);
      addBox(cellsGroup, 'HoldingTank_2_CorridorStripeS', wallT + 0.03, 0.24, cellBackZ - 6.57, mats.cmuWallAccentStripe, corridorWestX, 1.24, (6.57 + cellBackZ) * 0.5, false, false);
      // Heavy steel door jambs + Folger Adam lock column + corridor-side track box + green release LED
      addBox(cellsGroup, 'HoldingTank_2_DoorJambN', 0.3, 2.38, 0.14, mats.securitySteelDark, corridorWestX, 1.19, 5.34);
      addBox(cellsGroup, 'HoldingTank_2_FolgerColumn', 0.18, 2.36, 0.14, mats.stainlessSteel, corridorWestX + 0.08, 1.18, 5.22);
      addBox(cellsGroup, 'HoldingTank_2_DoorJambS', 0.3, 2.38, 0.14, mats.securitySteelDark, corridorWestX, 1.19, 6.56);
      addBox(cellsGroup, 'HoldingTank_2_SlideTrackSide', 0.16, 0.22, 2.4, mats.cellBarSteel, corridorWestX + 0.14, 2.44, corridorDoorZ + 0.45);
      addBox(cellsGroup, 'HoldingTank_2_SideLockLED', 0.04, 0.06, 0.06, mats.ledGreenEmissive, corridorWestX + 0.22, 2.44, corridorDoorZ, false, false);

      const tank2Door = buildSlidingBarDoor('HoldingTank_2_HallExit');
      tank2Door.rotation.y = Math.PI * 0.5;
      tank2Door.position.set(corridorWestX + 0.12, 0, corridorDoorZ);
      cellsGroup.add(tank2Door);
      slidingCellDoors.push({ mesh: tank2Door, axis: 'z', closedPos: corridorDoorZ, openPos: corridorDoorZ + 0.96 });
    }

    // Overhead Cell Number Placard with 2-tier beveled gunmetal & stainless frame facing straight North (-Z) toward the Booking Desk
    const signGrp = buildFramedSignPlacard(mats, `${cell.name}_Placard`, 1.36, 0.44, mats.cellNumberMats[cell.signIdx]);
    signGrp.position.set(xMid, 2.94, cellFrontZ - 0.145);
    signGrp.rotation.y = Math.PI;
    cellsGroup.add(signGrp);

    // 1:1 LONG DOUBLE-SIDED CONCRETE CENTER ISLAND BENCH (4.85m long for 16-man cell capacity!)
    const benchX = xMid + 0.42;
    const islandBench = buildCenterIslandConcreteBench(mats, `${cell.name}_CenterIslandBench`, 4.85);
    islandBench.position.set(benchX, 0, 9.45);
    cellsGroup.add(islandBench);

    const blanket = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.54, 10), mats.blanketGray);
    blanket.rotation.z = Math.PI * 0.5;
    blanket.position.set(benchX + 0.36, 0.58, 11.15);
    propsGroup.add(blanket);

    // TWO STAINLESS ACORN COMBI TOILET AREAS ON THE RIGHT-SIDE WALL (West wall = right side when looking in from desk!)
    const rightWallX = cell.xStart + 0.32;
    for (const [tIdx, tz] of [
      [1, 9.95],
      [2, 12.45],
    ] as const) {
      const combi = buildPrisonCombiUnit(mats, `${cell.name}_RightWallCombiToilet_${tIdx}`);
      combi.position.set(rightWallX, 0, tz);
      combi.rotation.y = Math.PI * 0.5; // faces East (+X) out from the right-side wall!
      cellsGroup.add(combi);
    }
    // Half-height CMU privacy walls with rounded stainless bullnose top caps, full-height leading-edge bullnose columns, and rubber cove base
    for (const [pIdx, pz] of [
      [1, 8.95],
      [2, 11.4],
    ] as const) {
      addBox(cellsGroup, `${cell.name}_ToiletPrivacyWall_${pIdx}`, 1.18, 1.24, 0.14, mats.cmuWall, cell.xStart + 0.68, 0.62, pz);
      addBox(cellsGroup, `${cell.name}_ToiletPrivacyBase_${pIdx}`, 1.2, 0.1, 0.16, mats.rubberBaseDark, cell.xStart + 0.68, 0.05, pz, false, false);
      addBox(cellsGroup, `${cell.name}_ToiletPrivacyCap_${pIdx}`, 1.2, 0.035, 0.16, mats.stainlessSteel, cell.xStart + 0.68, 1.25, pz, false, false);
      const capBull = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.21, 10), mats.stainlessSteel);
      capBull.rotation.z = Math.PI * 0.5;
      capBull.scale.set(0.35, 1.0, 1.0);
      capBull.position.set(cell.xStart + 0.68, 1.26, pz);
      cellsGroup.add(capBull);
      // Rounded vertical stainless bullnose guard on the exposed East leading edge of the privacy wall
      const leadEdge = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 1.24, 10), mats.stainlessSteel);
      leadEdge.scale.set(0.45, 1.0, 1.0);
      leadEdge.position.set(cell.xStart + 1.275, 0.62, pz);
      cellsGroup.add(leadEdge);
      const cornerSphere = new THREE.Mesh(new THREE.SphereGeometry(0.076, 10, 8), mats.chromeMirror);
      cornerSphere.scale.set(0.45, 0.38, 1.0);
      cornerSphere.position.set(cell.xStart + 1.275, 1.26, pz);
      cellsGroup.add(cornerSphere);
    }

    // Armored Stainless Wall Booking Phone mounted on right-side wall near front (North of toilets)
    const phone = buildJailWallPhone(mats, `${cell.name}_InmatePhone`);
    phone.position.set(cell.xStart + 0.18, 1.42, 6.35);
    phone.rotation.y = Math.PI * 0.5;
    cellsGroup.add(phone);

    // Exhaust grille, floor drains, convex blind-spot security mirror & anti-ligature stainless coat peg strip
    addBox(cellsGroup, `${cell.name}_IntercomGrille`, 0.34, 0.28, 0.04, mats.stainlessSteel, xMid, 2.25, cellBackZ - 0.02, false, false);
    addBox(cellsGroup, `${cell.name}_FloorDrainFront`, 0.24, 0.015, 0.24, mats.stainlessSteel, benchX, 0.008, 6.15, false, true);
    addBox(cellsGroup, `${cell.name}_FloorDrainRear`, 0.24, 0.015, 0.24, mats.stainlessSteel, benchX, 0.008, 12.9, false, true);
    const cellMirror = buildConvexSecurityMirror(mats, `${cell.name}_ConvexSecurityMirror`);
    cellMirror.position.set(cell.xStart + 0.32, 3.12, cellBackZ - 0.16);
    cellMirror.rotation.set(0.32, 0.38, 0);
    cellsGroup.add(cellMirror);
    addBox(cellsGroup, `${cell.name}_PegRailPlate`, 0.03, 0.09, 0.64, mats.stainlessSteel, cell.xStart + 0.14, 1.52, 7.35);
  });

  // TWO LONG FLOOR-BOLTED MEAL & RELEASE BENCHES DIRECTLY IN FRONT OF HOLDING TANKS 1 & 2 (Z = +2.85)
  // Sits cleanly inside the open Z = +2.05..+4.85 bay created by pushing Tanks 1 & 2 back to match Holding Tank 3's setback!
  const tank1FrontBench = buildLongFrontHoldingBench(mats, 'HoldingTank_1_FrontMealBench', 3.1);
  tank1FrontBench.position.set(-2.65, 0, 2.85);
  cellsGroup.add(tank1FrontBench);

  const tank2FrontBench = buildLongFrontHoldingBench(mats, 'HoldingTank_2_FrontMealBench', 2.9);
  tank2FrontBench.position.set(0.95, 0, 2.85);
  cellsGroup.add(tank2FrontBench);

  // Institutional 5-compartment breakfast meal trays resting on top of the two front holding benches (seat top Y = 0.48)
  for (const [idx, tx, tz, ry] of [
    [1, -3.78, 2.84, 0.06],
    [2, -2.52, 2.83, -0.05],
    [3, 0.88, 2.83, 0.04],
    [4, 2.08, 2.85, -0.08],
  ] as const) {
    const mealTray = buildCorrectionalMealTray(mats, `FrontMealBench_BreakfastTray_${idx}`);
    mealTray.position.set(tx, 0.48, tz);
    mealTray.rotation.y = ry;
    propsGroup.add(mealTray);
  }

  // --- 3B. SMALL INTER-CELL HALLWAY BETWEEN HOLDING TANK 2 & HOLDING TANK 3 (X = +2.75..+4.10, 1.35m wide!) ---
  // North Security Archway header & placard ("CELL CORRIDOR · TANKS 2 & 3 · TO FRONT DESK")
  addBox(cellsGroup, 'CellCorridor_NorthArchHeader', corridorEastX - corridorWestX + 0.16, ceilY - 2.42, 0.28, mats.securitySteelDark, corridorMidX, 2.42 + (ceilY - 2.42) * 0.5, cellFrontZ);
  addBox(cellsGroup, 'CellCorridor_ArchJambW', 0.12, 2.44, 0.28, mats.securitySteelDark, corridorWestX + 0.08, 1.22, cellFrontZ);
  addBox(cellsGroup, 'CellCorridor_ArchJambE', 0.12, 2.44, 0.28, mats.securitySteelDark, corridorEastX - 0.08, 1.22, cellFrontZ);
  const corrSign = buildFramedSignPlacard(mats, 'CellCorridor_Placard', 1.26, 0.42, mats.cellNumberMats[4]);
  corrSign.position.set(corridorMidX, 2.94, cellFrontZ - 0.145);
  corrSign.rotation.y = Math.PI;
  cellsGroup.add(corrSign);

  // Subtle yellow corridor pathway floor stripes guiding Tank 2 & 3 releases straight North to the Booking Desk
  addBox(cellsGroup, 'CellCorridor_PathLineW', 0.07, 0.014, 9.5, mats.yellowSafetyLine, corridorWestX + 0.24, 0.008, 9.6, false, true);
  addBox(cellsGroup, 'CellCorridor_PathLineE', 0.07, 0.014, 9.5, mats.yellowSafetyLine, corridorEastX - 0.24, 0.008, 9.6, false, true);

  // Rear heavy steel transfer door at South end of the small corridor (toggled with South cutaway so corridor opens cleanly!)
  addBox(southWallGroup, 'CellCorridor_RearTransferFrame', 1.18, 2.34, 0.18, mats.securitySteelDark, corridorMidX, 1.17, cellBackZ - 0.04);
  addBox(southWallGroup, 'CellCorridor_RearTransferDoor', 0.98, 2.2, 0.1, mats.cellBarSteel, corridorMidX, 1.1, cellBackZ - 0.08);
  addBox(southWallGroup, 'CellCorridor_RearVisionGlass', 0.24, 0.58, 0.12, mats.ballisticGlass, corridorMidX, 1.54, cellBackZ - 0.08, false, false);
  addBox(southWallGroup, 'CellCorridor_RearCrashBar', 0.76, 0.06, 0.08, mats.stainlessSteel, corridorMidX, 1.02, cellBackZ - 0.14);

  // --- 3C. FULLY ENCLOSED GLASS PRE-BOOKING WAITING CELL IN FRONT OF HOLDING TANK 3 (X = +4.10..+9.60, Z = +1.95..+4.15) ---
  const preBookW = spX - corridorEastX; // 5.50m (spans all the way from X = +4.10 to East wall X = +9.60 — no gap!)
  const preBookMidX = (corridorEastX + spX) * 0.5; // +6.85

  // 1) NORTH FRONT FULL-HEIGHT SEE-THROUGH GLASS WALL (Z = +1.95, X = +4.10..+9.60) facing the Booking Check-In Desk
  addBox(cellsGroup, 'PreBook_FrontCeilingBeam', preBookW, ceilY - 3.26, 0.24, mats.securitySteelDark, preBookMidX, 3.26 + (ceilY - 3.26) * 0.5, preBookFrontZ);
  addBox(cellsGroup, 'PreBook_FrontDoorHeaderBeam', preBookW, 0.24, 0.22, mats.securitySteelDark, preBookMidX, 2.45, preBookFrontZ);
  addBox(cellsGroup, 'PreBook_FrontUpperTransomGlass', preBookW - 0.12, 0.72, 0.05, mats.ballisticGlass, preBookMidX, 2.92, preBookFrontZ, false, false);
  addBox(cellsGroup, 'PreBook_FrontBottomKick', preBookW, 0.36, 0.18, mats.securitySteelDark, preBookMidX, 0.18, preBookFrontZ);
  addBox(cellsGroup, 'PreBook_FrontKickTrim', preBookW + 0.02, 0.04, 0.21, mats.stainlessSteel, preBookMidX, 0.37, preBookFrontZ);
  addBox(cellsGroup, 'PreBook_FrontFullGlass', preBookW - 0.12, 2.0, 0.05, mats.ballisticGlass, preBookMidX, 1.38, preBookFrontZ, false, false);
  // Floor-to-ceiling structural vertical steel mullions with rounded stainless bullnose faces & slim brushed-stainless transom rail across the front glass enclosure
  for (const mx of [corridorEastX + 0.06, 5.93, 7.77, spX - 0.06]) {
    addBox(cellsGroup, `PreBook_FrontMullion_${mx.toFixed(2)}`, 0.085, 3.26, 0.13, mats.securitySteelDark, mx, 1.63, preBookFrontZ);
    const mullionBull = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 3.26, 10), mats.stainlessSteel);
    mullionBull.position.set(mx, 1.63, preBookFrontZ - 0.065);
    cellsGroup.add(mullionBull);
    for (const py of [0.52, 1.88, 2.28]) {
      addBox(cellsGroup, `PreBook_GlassClamp_${mx.toFixed(2)}_${py}`, 0.11, 0.06, 0.145, mats.stainlessSteel, mx, py, preBookFrontZ);
    }
  }
  addBox(cellsGroup, 'PreBook_FrontTransomBar', preBookW - 0.08, 0.045, 0.11, mats.stainlessSteel, preBookMidX, 1.88, preBookFrontZ);
  const preBookHdrBull = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, preBookW, 12), mats.stainlessSteel);
  preBookHdrBull.rotation.z = Math.PI * 0.5;
  preBookHdrBull.position.set(preBookMidX, 2.33, preBookFrontZ - 0.11);
  cellsGroup.add(preBookHdrBull);

  // Overhead Placard on Front Header Beam ("INITIAL INTAKE WAIT · SIT HERE UNTIL CALLED TO DESK") + LED Queue Status Display
  const preBookSign = buildFramedSignPlacard(mats, 'PreBook_WaitPlacard', 1.6, 0.38, mats.cellNumberMats[3]);
  preBookSign.position.set(preBookMidX, 2.45, preBookFrontZ - 0.125);
  preBookSign.rotation.y = Math.PI;
  cellsGroup.add(preBookSign);
  addBox(cellsGroup, 'PreBook_QueueDisplayHousing', 0.68, 0.18, 0.06, mats.securitySteelDark, preBookMidX + 1.54, 2.45, preBookFrontZ - 0.12);
  addBox(cellsGroup, 'PreBook_QueueDisplayLED', 0.6, 0.11, 0.02, mats.exitRedEmissive, preBookMidX + 1.54, 2.45, preBookFrontZ - 0.145, false, false);

  // 2) WEST SIDE GLASS WALL WITH SIDE ENTRY/EXIT CELL DOOR (X = +4.10, Z = +2.05..+4.85) opening into the Corridor/Hall!
  const preBookDepth = tank3FrontZ - preBookFrontZ; // 2.80m
  const preBookMidZ = (preBookFrontZ + tank3FrontZ) * 0.5; // +3.45
  const preBookDoorZ = 2.85; // Side door center on West wall (Z = 2.29..3.41 = 1.12m doorway!)

  addBox(cellsGroup, 'PreBook_WestCeilingBeam', 0.24, ceilY - 3.26, preBookDepth, mats.securitySteelDark, corridorEastX, 3.26 + (ceilY - 3.26) * 0.5, preBookMidZ);
  addBox(cellsGroup, 'PreBook_WestDoorHeaderBeam', 0.22, 0.22, preBookDepth, mats.securitySteelDark, corridorEastX, 2.45, preBookMidZ);
  addBox(cellsGroup, 'PreBook_WestUpperTransomGlass', 0.05, 0.72, preBookDepth - 0.12, mats.ballisticGlass, corridorEastX, 2.92, preBookMidZ, false, false);
  // Fixed full-height glass sidelight panel South of the side door (Z = 3.45..4.85)
  addBox(cellsGroup, 'PreBook_WestSouthKick', 0.18, 0.36, 1.4, mats.securitySteelDark, corridorEastX, 0.18, 4.15);
  addBox(cellsGroup, 'PreBook_WestSouthKickTrim', 0.2, 0.035, 1.4, mats.stainlessSteel, corridorEastX, 0.37, 4.15);
  addBox(cellsGroup, 'PreBook_WestSouthGlass', 0.05, 2.0, 1.38, mats.ballisticGlass, corridorEastX, 1.38, 4.15, false, false);
  // Heavy steel door jambs + Folger Adam keyswitch column + overhead door closer & green magnetic interlock LED on the West Side Door
  addBox(cellsGroup, 'PreBook_SideDoorJambN', 0.22, 3.26, 0.12, mats.securitySteelDark, corridorEastX, 1.63, 2.25);
  addBox(cellsGroup, 'PreBook_SideDoorJambS', 0.22, 3.26, 0.12, mats.securitySteelDark, corridorEastX, 1.63, 3.45);
  addBox(cellsGroup, 'PreBook_SideKeySwitchPlate', 0.04, 0.22, 0.1, mats.stainlessSteel, corridorEastX - 0.11, 1.18, 2.25);
  addBox(cellsGroup, 'PreBook_SideDoorHeaderBar', 0.24, 0.1, 1.32, mats.cellBarSteel, corridorEastX, 2.36, preBookDoorZ);
  addBox(cellsGroup, 'PreBook_SideDoorTrack', 0.16, 0.2, 2.68, mats.cellBarSteel, corridorEastX - 0.11, 2.46, preBookMidZ);
  addBox(cellsGroup, 'PreBook_SideDoorLED', 0.04, 0.06, 0.06, mats.ledGreenEmissive, corridorEastX - 0.2, 2.46, preBookDoorZ, false, false);

  // Full-Height Glass-and-Steel Pre-Booking Side Cell Door on West wall (X = +4.10, slides along Z with cellDoorsOpen!)
  const preBookSideDoor = new THREE.Group();
  preBookSideDoor.name = 'Dynamic_Door_PreBookingWaitSide';
  preBookSideDoor.rotation.y = Math.PI * 0.5;
  preBookSideDoor.position.set(corridorEastX - 0.09, 0, preBookDoorZ);
  addBox(preBookSideDoor, 'PreBookDoor_TopRail', 1.12, 0.14, 0.09, mats.securitySteelDark, 0, 2.24, 0);
  addBox(preBookSideDoor, 'PreBookDoor_BottomKick', 1.12, 0.4, 0.09, mats.securitySteelDark, 0, 0.2, 0);
  addBox(preBookSideDoor, 'PreBookDoor_KickPlateSS', 1.06, 0.3, 0.1, mats.stainlessSteel, 0, 0.19, 0);
  addBox(preBookSideDoor, 'PreBookDoor_StileL', 0.11, 2.3, 0.09, mats.securitySteelDark, -0.51, 1.15, 0);
  addBox(preBookSideDoor, 'PreBookDoor_StileR', 0.11, 2.3, 0.09, mats.securitySteelDark, 0.51, 1.15, 0);
  addBox(preBookSideDoor, 'PreBookDoor_MidRail', 1.02, 0.08, 0.095, mats.cellBarSteel, 0, 1.05, 0);
  addBox(preBookSideDoor, 'PreBookDoor_MortiseLockPlate', 0.09, 0.26, 0.11, mats.stainlessSteel, -0.5, 1.12, 0);
  addBox(preBookSideDoor, 'PreBookDoor_CloserBody', 0.28, 0.08, 0.12, mats.stainlessSteel, 0.25, 2.22, 0);
  addBox(preBookSideDoor, 'PreBookDoor_ClearGlass', 0.92, 1.76, 0.04, mats.ballisticGlass, 0, 1.28, 0, false, false);
  for (const hz of [-0.07, 0.07]) {
    const pull = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.38, 12), mats.chromeMirror);
    pull.position.set(-0.38, 1.12, hz);
    preBookSideDoor.add(pull);
    for (const py of [0.97, 1.27]) {
      const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 8), mats.chromeMirror);
      standoff.rotation.x = Math.PI * 0.5;
      standoff.position.set(-0.38, py, hz * 0.65);
      preBookSideDoor.add(standoff);
    }
  }
  cellsGroup.add(preBookSideDoor);
  slidingCellDoors.push({
    mesh: preBookSideDoor,
    axis: 'z',
    closedPos: preBookDoorZ,
    openPos: preBookDoorZ + 0.88,
  });

  // Bolted Institutional Concrete & Rounded-Bullnose Stainless Pre-Booking Waiting Bench inside the enclosed glass cell
  const preBench = new THREE.Group();
  preBench.name = 'PreBook_WaitingBench';
  preBench.position.set(preBookMidX, 0, 4.24);
  addBox(preBench, 'PreBook_BenchToeKick', 3.62, 0.06, 0.36, mats.rubberBaseDark, 0, 0.03, 0);
  addBox(preBench, 'PreBook_BenchBase', 3.72, 0.35, 0.42, mats.securitySteelDark, 0, 0.21, 0);
  addBox(preBench, 'PreBook_BenchDeck', 4.0, 0.1, 0.54, mats.concreteBench, 0, 0.43, 0);
  for (const bz of [-0.27, 0.27]) {
    const preBenchBull = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 4.02, 12), mats.stainlessSteel);
    preBenchBull.rotation.z = Math.PI * 0.5;
    preBenchBull.position.set(0, 0.45, bz);
    preBench.add(preBenchBull);
  }
  for (const ex of [-2.0, 2.0]) {
    const endBull = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 10), mats.stainlessSteel);
    endBull.rotation.x = Math.PI * 0.5;
    endBull.position.set(ex, 0.45, 0);
    preBench.add(endBull);
    for (const bz of [-0.27, 0.27]) {
      const vertCorner = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 10), mats.stainlessSteel);
      vertCorner.position.set(ex, 0.43, bz);
      preBench.add(vertCorner);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), mats.chromeMirror);
      cap.position.set(ex, 0.45, bz);
      preBench.add(cap);
    }
  }
  for (const bx of [-1.5, 0, 1.5]) {
    addBox(preBench, `PreBook_FloorBracket_${bx}`, 0.18, 0.03, 0.56, mats.securitySteelDark, bx, 0.015, 0);
    for (const fz of [-0.24, 0.24]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.025, 6), mats.chromeMirror);
      bolt.position.set(bx, 0.032, fz);
      preBench.add(bolt);
    }
  }
  const preBenchAo = new THREE.Mesh(new THREE.PlaneGeometry(4.45, 1.12), mats.aoCircleMat);
  preBenchAo.rotation.x = -Math.PI * 0.5;
  preBenchAo.position.set(0, 0.013, 0);
  preBench.add(preBenchAo);
  cellsGroup.add(preBench);

  // --- 3D. BIGGER HOLDING TANK 3 — MAIN BULLPEN (X = +4.10..+9.60 = 5.50m wide x 10.23m deep — BIGGER than Tank 1 4.00m & Tank 2 3.40m!) ---
  const t3XStart = corridorEastX; // +4.10
  const t3XEnd = spX; // +9.60
  const t3XMid = (t3XStart + t3XEnd) * 0.5; // +6.85
  const t3Len = t3XEnd - t3XStart; // 5.50m

  // Full-width crystal-clear SEE-THROUGH BALLISTIC GLASS FRONT WALL at Z = +4.15 directly behind Pre-Booking Bench!
  addBox(cellsGroup, 'HoldingTank_3_TopHeader', t3Len, ceilY - 2.38, 0.28, mats.securitySteelDark, t3XMid, 2.38 + (ceilY - 2.38) * 0.5, tank3FrontZ);
  addBox(cellsGroup, 'HoldingTank_3_BottomKick', t3Len, 0.36, 0.2, mats.securitySteelDark, t3XMid, 0.18, tank3FrontZ);
  addBox(cellsGroup, 'HoldingTank_3_BottomKickCap', t3Len, 0.035, 0.22, mats.stainlessSteel, t3XMid, 0.37, tank3FrontZ);
  addBox(cellsGroup, 'HoldingTank_3_ClearGlassFull', t3Len - 0.14, 2.0, 0.055, mats.ballisticGlass, t3XMid, 1.38, tank3FrontZ, false, false);
  for (const mx of [5.93, 7.77]) {
    addBox(cellsGroup, `HoldingTank_3_Mullion_${mx}`, 0.08, 2.04, 0.11, mats.securitySteelDark, mx, 1.38, tank3FrontZ);
    const t3MullionBull = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.04, 10), mats.stainlessSteel);
    t3MullionBull.position.set(mx, 1.38, tank3FrontZ - 0.055);
    cellsGroup.add(t3MullionBull);
  }
  addBox(cellsGroup, 'HoldingTank_3_SlimMidBar', t3Len - 0.1, 0.045, 0.1, mats.cellBarSteel, t3XMid, 1.78, tank3FrontZ);

  // Prominent Holding Tank 3 Main Bullpen Placard with beveled 2-tier frame facing straight North over the Pre-Booking Waiting Bench!
  const t3Sign = buildFramedSignPlacard(mats, 'HoldingTank_3_Placard', 1.58, 0.48, mats.cellNumberMats[2]);
  t3Sign.position.set(t3XMid, 2.94, tank3FrontZ - 0.145);
  t3Sign.rotation.y = Math.PI;
  cellsGroup.add(t3Sign);

  // Tank 3 West CMU Corridor Wall (X = +4.10) with sliding steel door at Z = +5.95 opening INTO the small hallway!
  addBox(cellsGroup, 'HoldingTank_3_CorridorWallN', wallT, ceilY, 0.5, mats.cmuWall, t3XStart, ceilY * 0.5, 5.1);
  addBox(cellsGroup, 'HoldingTank_3_CorridorHeader', wallT, ceilY - 2.36, 1.28, mats.cmuWall, t3XStart, 2.36 + (ceilY - 2.36) * 0.5, corridorDoorZ);
  addBox(cellsGroup, 'HoldingTank_3_CorridorWallS', wallT, ceilY, cellBackZ - 6.57, mats.cmuWall, t3XStart, ceilY * 0.5, (6.57 + cellBackZ) * 0.5);
  addBox(cellsGroup, 'HoldingTank_3_CorridorBaseS', wallT + 0.04, 0.12, cellBackZ - 6.57, mats.rubberBaseDark, t3XStart, 0.06, (6.57 + cellBackZ) * 0.5, false, false);
  addBox(cellsGroup, 'HoldingTank_3_CorridorStripeS', wallT + 0.03, 0.24, cellBackZ - 6.57, mats.cmuWallAccentStripe, t3XStart, 1.24, (6.57 + cellBackZ) * 0.5, false, false);
  addBox(cellsGroup, 'HoldingTank_3_DoorJambN', 0.3, 2.38, 0.14, mats.securitySteelDark, t3XStart, 1.19, 5.34);
  addBox(cellsGroup, 'HoldingTank_3_FolgerColumn', 0.18, 2.36, 0.14, mats.stainlessSteel, t3XStart - 0.08, 1.18, 5.22);
  addBox(cellsGroup, 'HoldingTank_3_DoorJambS', 0.3, 2.38, 0.14, mats.securitySteelDark, t3XStart, 1.19, 6.56);
  addBox(cellsGroup, 'HoldingTank_3_SlideTrackSide', 0.16, 0.22, 2.4, mats.cellBarSteel, t3XStart - 0.14, 2.44, corridorDoorZ + 0.45);
  addBox(cellsGroup, 'HoldingTank_3_SideLockLED', 0.04, 0.06, 0.06, mats.exitRedEmissive, t3XStart - 0.22, 2.44, corridorDoorZ, false, false);

  const tank3Door = buildSlidingBarDoor('HoldingTank_3_HallExit');
  tank3Door.rotation.y = Math.PI * 0.5;
  tank3Door.position.set(t3XStart - 0.12, 0, corridorDoorZ);
  cellsGroup.add(tank3Door);
  slidingCellDoors.push({ mesh: tank3Door, axis: 'z', closedPos: corridorDoorZ, openPos: corridorDoorZ + 0.96 });

  // EXTRA-LONG 5.65m DOUBLE-SIDED CONCRETE CENTER ISLAND BENCH inside Bigger Holding Tank 3 (two seating/sleeping sides!)
  const t3BenchX = 7.22;
  const t3Bench = buildCenterIslandConcreteBench(mats, 'HoldingTank_3_CenterIslandBench', 5.65);
  t3Bench.position.set(t3BenchX, 0, 9.6);
  cellsGroup.add(t3Bench);

  const t3Blanket = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.56, 10), mats.blanketGray);
  t3Blanket.rotation.z = Math.PI * 0.5;
  t3Blanket.position.set(t3BenchX + 0.38, 0.58, 11.8);
  propsGroup.add(t3Blanket);
  const t3Cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.09, 10), mats.paperWhite);
  t3Cup.position.set(t3BenchX - 0.42, 0.525, 7.1);
  propsGroup.add(t3Cup);

  // TWO STAINLESS ACORN COMBI TOILET AREAS ON THE RIGHT-SIDE WALL OF TANK 3 (West wall X = +4.10 = right when looking in!)
  for (const [tIdx, tz] of [
    [1, 9.85],
    [2, 12.45],
  ] as const) {
    const combi = buildPrisonCombiUnit(mats, `HoldingTank_3_RightWallCombiToilet_${tIdx}`);
    combi.position.set(t3XStart + 0.34, 0, tz);
    combi.rotation.y = Math.PI * 0.5; // faces East (+X) out from the right-side wall!
    cellsGroup.add(combi);
  }
  for (const [pIdx, pz] of [
    [1, 8.85],
    [2, 11.4],
  ] as const) {
    addBox(cellsGroup, `HoldingTank_3_ToiletPrivacyWall_${pIdx}`, 1.24, 1.24, 0.14, mats.cmuWall, t3XStart + 0.72, 0.62, pz);
    addBox(cellsGroup, `HoldingTank_3_ToiletPrivacyBase_${pIdx}`, 1.26, 0.1, 0.16, mats.rubberBaseDark, t3XStart + 0.72, 0.05, pz, false, false);
    addBox(cellsGroup, `HoldingTank_3_ToiletPrivacyCap_${pIdx}`, 1.26, 0.035, 0.16, mats.stainlessSteel, t3XStart + 0.72, 1.25, pz, false, false);
    const capBull = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.27, 10), mats.stainlessSteel);
    capBull.rotation.z = Math.PI * 0.5;
    capBull.scale.set(0.35, 1.0, 1.0);
    capBull.position.set(t3XStart + 0.72, 1.26, pz);
    cellsGroup.add(capBull);
    const leadEdge = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 1.24, 10), mats.stainlessSteel);
    leadEdge.scale.set(0.45, 1.0, 1.0);
    leadEdge.position.set(t3XStart + 1.345, 0.62, pz);
    cellsGroup.add(leadEdge);
    const cornerSphere = new THREE.Mesh(new THREE.SphereGeometry(0.076, 10, 8), mats.chromeMirror);
    cornerSphere.scale.set(0.45, 0.38, 1.0);
    cornerSphere.position.set(t3XStart + 1.345, 1.26, pz);
    cellsGroup.add(cornerSphere);
  }

  // Armored Stainless Wall Booking Phone on Tank 3 East Wall + Convex Blind-Spot Mirror + spare vinyl mats stacked along rear wall + floor drains
  const t3Phone = buildJailWallPhone(mats, 'HoldingTank_3_InmatePhone');
  t3Phone.position.set(t3XEnd - 0.18, 1.42, 6.45);
  t3Phone.rotation.y = -Math.PI * 0.5;
  cellsGroup.add(t3Phone);
  const t3Mirror = buildConvexSecurityMirror(mats, 'HoldingTank_3_ConvexSecurityMirror');
  t3Mirror.position.set(t3XStart + 0.35, 3.12, cellBackZ - 0.16);
  t3Mirror.rotation.set(0.32, 0.38, 0);
  cellsGroup.add(t3Mirror);
  addBox(cellsGroup, 'HoldingTank_3_IntercomGrille', 0.34, 0.28, 0.04, mats.stainlessSteel, t3XMid, 2.25, cellBackZ - 0.02, false, false);
  addBox(cellsGroup, 'HoldingTank_3_FloorDrainFront', 0.24, 0.015, 0.24, mats.stainlessSteel, t3BenchX, 0.008, 6.15, false, true);
  addBox(cellsGroup, 'HoldingTank_3_FloorDrainRear', 0.24, 0.015, 0.24, mats.stainlessSteel, t3BenchX, 0.008, 13.15, false, true);

  for (let mt = 0; mt < 3; mt++) {
    const my = 0.04 + mt * 0.08;
    const mz = cellBackZ - 0.56;
    addBox(
      propsGroup,
      `HoldingTank_3_SpareFloorMat_${mt + 1}`,
      1.18,
      0.065,
      0.64,
      mats.mattressVinyl,
      8.55,
      my,
      mz,
    );
    for (const ez of [mz - 0.32, mz + 0.32]) {
      const matBullX = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.18, 8), mats.mattressVinyl);
      matBullX.rotation.z = Math.PI * 0.5;
      matBullX.position.set(8.55, my, ez);
      propsGroup.add(matBullX);
    }
    for (const ex of [8.55 - 0.59, 8.55 + 0.59]) {
      const matBullZ = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.64, 8), mats.mattressVinyl);
      matBullZ.rotation.x = Math.PI * 0.5;
      matBullZ.position.set(ex, my, mz);
      propsGroup.add(matBullZ);
    }
  }

  // Instanced AAA 16-segment vertical tool-resistant steel cell bars, forged welded collars & tamper-proof chrome hex bolts
  const barGeo = new THREE.CylinderGeometry(0.021, 0.021, 1.0, 16);
  const barInst = new THREE.InstancedMesh(barGeo, mats.cellBarSteel, barPositions.length);
  barInst.name = 'Static_Interior_CellBarsInstanced';
  barInst.castShadow = true;
  barInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  barPositions.forEach(([bx, by, bz, bh], idx) => {
    dummy.position.set(bx, by, bz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, bh, 1);
    dummy.updateMatrix();
    barInst.setMatrixAt(idx, dummy.matrix);
  });
  barInst.instanceMatrix.needsUpdate = true;
  barInst.computeBoundingSphere();
  cellsGroup.add(barInst);

  // Forged welded steel collars/ferrules gripping EVERY bar at sill, lower tie rail, upper tie rail & top header!
  const collarGeo = new THREE.CylinderGeometry(0.031, 0.034, 0.046, 12);
  const collarInst = new THREE.InstancedMesh(collarGeo, mats.cellBarWeldCollar, collarPositions.length);
  collarInst.name = 'Static_Interior_CellBarCollarsInstanced';
  collarPositions.forEach(([cx, cy, cz], idx) => {
    dummy.position.set(cx, cy, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    collarInst.setMatrixAt(idx, dummy.matrix);
  });
  collarInst.instanceMatrix.needsUpdate = true;
  collarInst.computeBoundingSphere();
  cellsGroup.add(collarInst);

  interiorRoot.add(cellsGroup);

  // ===================== 3E. POPULATE PRE-BOOKING BENCH, BIGGER TANK 3, TANK 2, TANK 1 & CORRIDOR ESCORT =====================
  const inmatePlacements: Array<{
    pos: [number, number, number];
    rotY: number;
    pose: 'seated' | 'standing' | 'leaning' | 'on_phone' | 'sleeping_bench' | 'sleeping_floor';
    outfit: 'orange' | 'civilian_hoodie' | 'civilian_jacket' | 'white_tee';
    skin: 0 | 1 | 2;
  }> = [
    // --- TWO LONG FRONT MEAL/RELEASE BENCHES IN FRONT OF HOLDING TANKS 1 & 2 (Z = +2.85, facing North toward Desk!) ---
    { pos: [-3.22, 0, 2.75], rotY: Math.PI, pose: 'seated', outfit: 'orange', skin: 1 },
    { pos: [-1.76, 0, 2.75], rotY: Math.PI, pose: 'seated', outfit: 'orange', skin: 0 },
    { pos: [0.22, 0, 2.75], rotY: Math.PI, pose: 'seated', outfit: 'orange', skin: 2 },
    { pos: [1.5, 0, 2.75], rotY: Math.PI, pose: 'seated', outfit: 'orange', skin: 1 },

    // --- PRE-BOOKING / INITIAL INTAKE WAITING CELL BENCH (inside enclosed glass cell in front of Tank 3, facing North toward Desk!) ---
    { pos: [5.55, 0, 4.14], rotY: Math.PI, pose: 'seated', outfit: 'civilian_hoodie', skin: 1 },
    { pos: [6.85, 0, 4.14], rotY: Math.PI, pose: 'seated', outfit: 'civilian_jacket', skin: 0 },
    { pos: [8.15, 0, 4.14], rotY: Math.PI, pose: 'seated', outfit: 'white_tee', skin: 2 },

    // --- HOLDING TANK 3 — BIGGER MAIN BULLPEN (X: +4.10..+9.60, 5.65m center bench at X = +7.22, right-wall toilets at X = +4.44) ---
    // Two orange-jumpsuit prisoners standing RIGHT BEHIND THE SEE-THROUGH GLASS watching the Pre-Booking bench & Desk!
    { pos: [6.25, 0, 5.45], rotY: Math.PI, pose: 'leaning', outfit: 'orange', skin: 1 },
    { pos: [7.85, 0, 5.52], rotY: Math.PI + 0.14, pose: 'standing', outfit: 'orange', skin: 2 },
    // Detainee on Tank 3 East Wall booking phone
    { pos: [8.88, 0, 6.45], rotY: Math.PI * 0.5, pose: 'on_phone', outfit: 'orange', skin: 0 },
    // Seated on BOTH sides of the extra-long 5.65m double-sided concrete center island bench
    { pos: [6.8, 0, 7.5], rotY: -Math.PI * 0.5, pose: 'seated', outfit: 'orange', skin: 2 },
    { pos: [6.8, 0, 9.1], rotY: -Math.PI * 0.5, pose: 'seated', outfit: 'civilian_hoodie', skin: 0 },
    { pos: [7.64, 0, 7.7], rotY: Math.PI * 0.5, pose: 'seated', outfit: 'orange', skin: 1 },
    // Stretched out sleeping ON both sides of Tank 3's long center concrete bench!
    { pos: [7.62, 0, 10.5], rotY: 0, pose: 'sleeping_bench', outfit: 'orange', skin: 0 },
    { pos: [6.82, 0, 11.4], rotY: Math.PI, pose: 'sleeping_bench', outfit: 'white_tee', skin: 1 },
    // Grown men laid out sleeping ON THE CONCRETE FLOOR across Tank 3's wide aisles & rear floor!
    { pos: [5.72, 0, 8.15], rotY: 0.06, pose: 'sleeping_floor', outfit: 'civilian_jacket', skin: 1 },
    { pos: [5.78, 0, 11.75], rotY: -0.05, pose: 'sleeping_floor', outfit: 'orange', skin: 0 },
    { pos: [8.68, 0, 9.85], rotY: Math.PI - 0.08, pose: 'sleeping_floor', outfit: 'orange', skin: 2 },

    // --- HOLDING TANK 2 (X: -0.65..+2.75 [3.40m wide x 9.53m deep], 4.85m center bench at X = +1.47, right-wall toilets at X = -0.33) ---
    { pos: [0.35, 0, 5.42], rotY: Math.PI, pose: 'leaning', outfit: 'orange', skin: 0 },
    { pos: [1.55, 0, 5.52], rotY: Math.PI - 0.18, pose: 'standing', outfit: 'civilian_jacket', skin: 2 },
    { pos: [-0.02, 0, 6.35], rotY: -Math.PI * 0.5, pose: 'on_phone', outfit: 'white_tee', skin: 1 },
    // Seated on West side + sleeping ON East side of the 4.85m center concrete bench
    { pos: [1.05, 0, 7.75], rotY: -Math.PI * 0.5, pose: 'seated', outfit: 'orange', skin: 1 },
    { pos: [1.05, 0, 9.35], rotY: -Math.PI * 0.5, pose: 'seated', outfit: 'orange', skin: 0 },
    { pos: [1.85, 0, 8.85], rotY: 0, pose: 'sleeping_bench', outfit: 'civilian_hoodie', skin: 2 },
    // Grown men laid out sleeping ON THE CONCRETE FLOOR in front, side, and behind the center bench
    { pos: [2.28, 0, 10.95], rotY: 0.04, pose: 'sleeping_floor', outfit: 'orange', skin: 1 },
    { pos: [1.25, 0, 13.05], rotY: Math.PI * 0.5, pose: 'sleeping_floor', outfit: 'orange', skin: 0 },

    // --- HOLDING TANK 1 (X: -4.65..-0.65 [4.00m wide x 9.53m deep], 4.85m center bench at X = -2.23, right-wall toilets at X = -4.33) ---
    { pos: [-2.75, 0, 5.44], rotY: Math.PI, pose: 'leaning', outfit: 'civilian_hoodie', skin: 1 },
    { pos: [-1.55, 0, 5.56], rotY: Math.PI + 0.15, pose: 'standing', outfit: 'orange', skin: 2 },
    { pos: [-3.98, 0, 6.35], rotY: -Math.PI * 0.5, pose: 'on_phone', outfit: 'orange', skin: 0 },
    // Seated on West side + sleeping ON East side of the 4.85m center concrete bench
    { pos: [-2.65, 0, 7.85], rotY: -Math.PI * 0.5, pose: 'seated', outfit: 'orange', skin: 2 },
    { pos: [-2.65, 0, 9.45], rotY: -Math.PI * 0.5, pose: 'seated', outfit: 'civilian_jacket', skin: 0 },
    { pos: [-1.85, 0, 8.95], rotY: Math.PI, pose: 'sleeping_bench', outfit: 'white_tee', skin: 1 },
    // Grown men laid out sleeping ON THE CONCRETE FLOOR alongside and behind the center bench
    { pos: [-1.25, 0, 10.95], rotY: -0.06, pose: 'sleeping_floor', outfit: 'orange', skin: 2 },
    { pos: [-2.25, 0, 13.05], rotY: Math.PI * 0.5 - 0.1, pose: 'sleeping_floor', outfit: 'orange', skin: 0 },

    // --- TANK 2/3 CORRIDOR RELEASE: Detainee walking North out of the small hallway toward the Booking Desk! ---
    { pos: [3.42, 0, 5.25], rotY: Math.PI, pose: 'standing', outfit: 'orange', skin: 1 },

    // --- PHOTO-WAIT HOLDING HALLWAY CELL NEXT TO TANK 1 (X: -6.80..-4.65): Detainees sitting on bench waiting to get their mugshot taken! ---
    { pos: [-5.18, 0, 6.75], rotY: -Math.PI * 0.5, pose: 'seated', outfit: 'civilian_hoodie', skin: 2 },
    { pos: [-5.18, 0, 8.35], rotY: -Math.PI * 0.5, pose: 'seated', outfit: 'orange', skin: 0 },

    // --- SEPARATE MUGSHOT & LIVESCAN ROOM (SW Wing X: -13.6..-6.8, Z: +5.0..+14.38): Detainee standing on footprints for mugshot photo! ---
    { pos: [-12.75, 0, 8.8], rotY: Math.PI * 0.5, pose: 'standing', outfit: 'orange', skin: 1 },

    // --- CLOTHING & PROPERTY COUNTER + CHANGING ROOM 1: Detainee taking street clothes off at counter & detainee changing in Changing Room 1! ---
    { pos: [-10.32, 0, 1.05], rotY: -Math.PI * 0.5, pose: 'standing', outfit: 'white_tee', skin: 0 },
    { pos: [-10.1, 0, -3.72], rotY: 0, pose: 'standing', outfit: 'orange', skin: 2 },
  ];

  inmatePlacements.forEach((p, idx) => {
    const fig = buildDetaineeFigure(mats, `Detainee_${idx + 1}`, p.pose, p.outfit, p.skin);
    fig.position.set(...p.pos);
    fig.rotation.y = p.rotY;
    inmatesGroup.add(fig);
  });

  // Live Storytelling Vignette 1: Newly arrested detainee at Window 1 + escorting Sheriff's Deputy
  const checkInArrestee = buildDetaineeFigure(mats, 'Detainee_CheckInWindow1', 'standing', 'civilian_jacket', 0);
  checkInArrestee.position.set(-4.1, 0, -1.82);
  checkInArrestee.rotation.y = Math.PI;
  inmatesGroup.add(checkInArrestee);

  const escortDeputy = buildStandingDeputyFigure(mats, 'Deputy_EscortWindow1');
  escortDeputy.position.set(-3.12, 0, -1.62);
  escortDeputy.rotation.y = -2.62;
  inmatesGroup.add(escortDeputy);

  // Live Storytelling Vignette 2: Escorting Deputy guiding Tank 2 detainee out of the small Tank 2/3 hallway toward Front Desk!
  const corridorDeputy = buildStandingDeputyFigure(mats, 'Deputy_CellCorridorEscort');
  corridorDeputy.position.set(3.25, 0, 3.85);
  corridorDeputy.rotation.y = Math.PI - 0.25;
  inmatesGroup.add(corridorDeputy);

  // Live Storytelling Vignette 3: Booking Deputy operating DSLR Camera & Livescan in the Separate Mugshot Room!
  const mugshotDeputy = buildStandingDeputyFigure(mats, 'Deputy_MugshotRoomOperator');
  mugshotDeputy.position.set(-9.65, 0, 8.2);
  mugshotDeputy.rotation.y = -Math.PI * 0.5;
  inmatesGroup.add(mugshotDeputy);

  interiorRoot.add(inmatesGroup);

  // ===================== 3F. MAIN BOOKING HALL FLOOR MARKINGS, PROPS & AO GROUNDING =====================
  const hallProps = new THREE.Group();
  hallProps.name = 'Static_Interior_BookingHallFeatures';

  // Soft Procedural AO Contact Strips along Booking Hall, Holding Cells, Corridor & Clothing Room wall bases
  addAoStrip(hallProps, 'AO_Strip_BookingCounterBase', -0.2, -3.02, 13.0, 0.72, 0, mats.aoStripMat);
  addAoStrip(hallProps, 'AO_Strip_Tanks12Base', -0.95, cellFrontZ - 0.42, 7.4, 0.72, Math.PI, mats.aoStripMat);
  addAoStrip(hallProps, 'AO_Strip_PhotoWaitFrontBase', -5.72, cellFrontZ - 0.4, 2.15, 0.68, Math.PI, mats.aoStripMat);
  addAoStrip(hallProps, 'AO_Strip_PreBookFrontBase', preBookMidX, preBookFrontZ - 0.4, preBookW, 0.72, Math.PI, mats.aoStripMat);
  addAoStrip(hallProps, 'AO_Strip_PreBookInsideBack', preBookMidX, tank3FrontZ - 0.34, preBookW - 0.15, 0.62, Math.PI, mats.aoStripMat);
  addAoStrip(hallProps, 'AO_Strip_WestDivHall', westX + 0.42, 0.62, 8.4, 0.68, Math.PI * 0.5, mats.aoStripMat);
  addAoStrip(hallProps, 'AO_Strip_EastEntryN', spX - 0.42, -2.05, 3.0, 0.68, -Math.PI * 0.5, mats.aoStripMat);
  addAoStrip(hallProps, 'AO_Strip_EastEntryS', spX - 0.42, 3.07, 3.55, 0.68, -Math.PI * 0.5, mats.aoStripMat);
  // Subtle contact strips inside Holding Tanks 1, 2, 3, Cell Corridor & Clothing Room
  addAoStrip(hallProps, 'AO_Strip_CorridorW', corridorWestX + 0.32, 9.6, 9.2, 0.55, Math.PI * 0.5, mats.aoStripMat);
  addAoStrip(hallProps, 'AO_Strip_CorridorE', corridorEastX - 0.32, 9.6, 9.2, 0.55, -Math.PI * 0.5, mats.aoStripMat);
  addAoStrip(hallProps, 'AO_Strip_Tank3InsideFront', t3XMid, tank3FrontZ + 0.34, t3Len - 0.2, 0.64, 0, mats.aoStripMat);
  addAoStrip(hallProps, 'AO_Strip_Tank3EastWall', spX - 0.38, 9.6, 9.2, 0.64, -Math.PI * 0.5, mats.aoStripMat);
  addAoStrip(hallProps, 'AO_Strip_ClothChangingFront', -9.0, -1.78, 4.4, 0.68, 0, mats.aoStripMat);
  // Subtle floor drain contact rings inside Holding Tanks & Photo-Wait Cell
  for (const [dx, dz] of [
    [-5.72, 12.85],
    [-2.23, 6.15],
    [-2.23, 12.9],
    [1.47, 6.15],
    [1.47, 12.9],
    [7.22, 6.15],
    [7.22, 13.15],
  ] as const) {
    const drainStain = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.64), mats.aoCircleMat);
    drainStain.rotation.x = -Math.PI * 0.5;
    drainStain.position.set(dx, 0.012, dz);
    hallProps.add(drainStain);
  }

  // Worn stenciled yellow/black hazard "STAND BEHIND LINE" floor strip in front of Check-In Windows
  const lineMesh = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 0.24), mats.hazardFloorStripMat);
  lineMesh.name = 'BookingHall_YellowStandLine';
  lineMesh.rotation.x = -Math.PI * 0.5;
  lineMesh.position.set(-0.2, 0.012, -2.18);
  lineMesh.receiveShadow = true;
  hallProps.add(lineMesh);

  // Heavy bolted brushed stainless steel intake waiting bench along East entry North wall (with rounded bullnose lips & corner spheres!)
  const waitBench = new THREE.Group();
  waitBench.name = 'BookingHall_WaitingBench';
  waitBench.position.set(spX - 0.52, 0, -2.05);
  waitBench.rotation.y = Math.PI * 0.5;
  addBox(waitBench, 'BookingHall_WaitingBenchTop', 2.4, 0.07, 0.52, mats.stainlessSteel, 0, 0.46, 0);
  addBox(waitBench, 'BookingHall_WaitingBenchLip', 2.4, 0.04, 0.55, mats.securitySteelDark, 0, 0.42, 0);
  for (const bz of [-0.265, 0.265]) {
    const bull = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 2.41, 10), mats.stainlessSteel);
    bull.rotation.z = Math.PI * 0.5;
    bull.position.set(0, 0.46, bz);
    waitBench.add(bull);
  }
  for (const ex of [-1.2, 1.2]) {
    const endBull = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.53, 8), mats.stainlessSteel);
    endBull.rotation.x = Math.PI * 0.5;
    endBull.position.set(ex, 0.46, 0);
    waitBench.add(endBull);
    for (const bz of [-0.265, 0.265]) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), mats.chromeMirror);
      cap.position.set(ex, 0.46, bz);
      waitBench.add(cap);
    }
  }
  for (const lx of [-0.95, 0, 0.95]) {
    addBox(waitBench, `BookingHall_BenchLeg_${lx}`, 0.1, 0.41, 0.38, mats.securitySteelDark, lx, 0.21, 0);
    addBox(waitBench, `BookingHall_BenchFoot_${lx}`, 0.2, 0.03, 0.48, mats.securitySteelDark, lx, 0.015, 0);
  }
  const benchAo = new THREE.Mesh(new THREE.PlaneGeometry(2.85, 1.1), mats.aoCircleMat);
  benchAo.rotation.x = -Math.PI * 0.5;
  benchAo.position.set(0, 0.013, 0);
  waitBench.add(benchAo);
  hallProps.add(waitBench);

  // Open booking hall armored wall payphones (one just outside Pre-Booking entry, one inside Pre-Booking Waiting Pen!)
  for (const pz of [1.72, 3.85]) {
    const ph = buildJailWallPhone(mats, `BookingHall_PublicPhone_${pz}`);
    ph.position.set(spX - 0.14, 1.42, pz);
    ph.rotation.y = -Math.PI * 0.5;
    hallProps.add(ph);
  }

  // Wall-hung Brushed Stainless Steel Drinking Fountain on West Booking Hall Wall
  const fountain = buildDrinkingFountain(mats, 'BookingHall_DrinkingFountain');
  fountain.position.set(westX + 0.12, 0, -0.15);
  fountain.rotation.y = Math.PI * 0.5;
  hallProps.add(fountain);

  // Recessed Red Fire Extinguisher Cabinet on West Booking Hall Wall
  const fireCab = buildFireExtinguisherCabinet(mats, 'BookingHall_FireExtinguisherCab');
  fireCab.position.set(westX + 0.12, 1.32, 3.45);
  fireCab.rotation.y = Math.PI * 0.5;
  propsGroup.add(fireCab);

  // Beveled Glass-Enclosed Institutional Intake Notices Bulletin Board on West Hall Wall (Z = -1.55) with stainless trim rails & document ledge
  addBox(hallProps, 'BookingHall_BulletinFrame', 0.065, 1.18, 1.56, mats.securitySteelDark, westX + 0.145, 1.62, -1.55);
  addBox(hallProps, 'BookingHall_BulletinTrimTop', 0.08, 0.038, 1.6, mats.stainlessSteel, westX + 0.155, 2.21, -1.55);
  addBox(hallProps, 'BookingHall_BulletinTrimBot', 0.1, 0.04, 1.62, mats.stainlessSteel, westX + 0.165, 1.03, -1.55);
  addBox(hallProps, 'BookingHall_BulletinTrimN', 0.08, 1.2, 0.038, mats.stainlessSteel, westX + 0.155, 1.62, -2.33);
  addBox(hallProps, 'BookingHall_BulletinTrimS', 0.08, 1.2, 0.038, mats.stainlessSteel, westX + 0.155, 1.62, -0.77);
  const bLedgeBull = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.63, 10), mats.chromeMirror);
  bLedgeBull.rotation.x = Math.PI * 0.5;
  bLedgeBull.position.set(westX + 0.215, 1.03, -1.55);
  hallProps.add(bLedgeBull);
  for (const bz of [-2.33, -0.77]) {
    for (const by of [1.03, 2.21]) {
      const bCorner = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), mats.chromeMirror);
      bCorner.position.set(westX + 0.19, by, bz);
      hallProps.add(bCorner);
    }
  }
  const bBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 1.08), mats.bulletinBoardMat);
  bBoard.position.set(westX + 0.182, 1.62, -1.55);
  bBoard.rotation.y = Math.PI * 0.5;
  hallProps.add(bBoard);
  addBox(hallProps, 'BookingHall_BulletinGlass', 0.015, 1.1, 1.48, mats.ballisticGlass, westX + 0.195, 1.62, -1.55, false, false);

  // Custodial "CAUTION WET FLOOR" A-Frame + Blue Rolling Mop Bucket tucked tight against East Booking Counter pier (completely out of Walk-In camera frustum)
  const mopStation = buildJanitorMopStation(mats, 'BookingHall_JanitorStation');
  mopStation.position.set(5.95, 0, -3.12);
  mopStation.rotation.y = -0.25;
  propsGroup.add(mopStation);

  // Institutional Twin-Head Battery-Backup Emergency Lights mounted high on Booking Hall West Wall
  const emLightHallW = buildEmergencyExitLamp(mats, 'BookingHall_EmergencyLampW');
  emLightHallW.position.set(westX + 0.12, 2.94, 3.25);
  emLightHallW.rotation.y = Math.PI * 0.5;
  hallProps.add(emLightHallW);

  // Beveled Red Wall-Mounted Fire Alarm Pull Station, AED Defibrillator + Trauma First-Aid Station & Sculpted Stainless Waste Receptacle
  addBox(propsGroup, 'BookingHall_FirePullFlange', 0.02, 0.19, 0.15, mats.securitySteelDark, westX + 0.13, 1.28, 2.55);
  addBox(propsGroup, 'BookingHall_FirePullBox', 0.06, 0.16, 0.12, mats.firePipeRed, westX + 0.16, 1.28, 2.55);
  addBox(propsGroup, 'BookingHall_FirePullTBar', 0.02, 0.04, 0.07, mats.paperWhite, westX + 0.195, 1.27, 2.55);
  addBox(propsGroup, 'BookingHall_FireStrobeFlange', 0.02, 0.19, 0.15, mats.securitySteelDark, westX + 0.13, 2.28, 2.55);
  addBox(propsGroup, 'BookingHall_FireStrobe', 0.06, 0.16, 0.12, mats.firePipeRed, westX + 0.16, 2.28, 2.55);
  addBox(propsGroup, 'BookingHall_FireStrobeLens', 0.03, 0.06, 0.06, mats.fluorescentEmissive, westX + 0.195, 2.28, 2.55, false, false);
  const aedStation = buildWallAedAndFirstAidStation(mats, 'BookingHall_AEDAndFirstAid');
  aedStation.position.set(westX + 0.12, 1.52, -2.72);
  aedStation.rotation.y = Math.PI * 0.5;
  propsGroup.add(aedStation);
  const hallTrash = buildInstitutionalTrashReceptacle(mats, 'BookingHall_TrashCan', 0.4, 0.7, 0.34);
  hallTrash.position.set(westX + 0.34, 0, 2.95);
  propsGroup.add(hallTrash);

  // Ceiling-mounted black CCTV security dome cameras with mounting collars
  for (const [cx, cz] of [
    [-3.2, 1.8],
    [4.4, 1.8],
    [0.8, -1.4],
    [-9.8, 1.5],
  ]) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 14), mats.uniformWhite);
    base.position.set(cx, ceilY - 0.025, cz);
    propsGroup.add(base);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 14, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
      mats.securitySteelDark,
    );
    dome.name = `Props_CCTV_Dome_${cx}_${cz}`;
    dome.position.set(cx, ceilY - 0.045, cz);
    propsGroup.add(dome);
  }
  interiorRoot.add(hallProps);

  // ===================== 4. CENTRAL CHECK-IN / BOOKING COUNTER & GLASS COMMAND BOOTH =====================
  const bookingGroup = new THREE.Group();
  bookingGroup.name = 'Static_Interior_BookingCheckInCounter';

  // Solid CMU knee wall under the 3 Check-In Windows (X = -6.8 .. +6.4 -> width 13.2m, center X = -0.2)
  addBox(bookingGroup, 'Booking_KneeWall', 13.2, 1.06, 0.42, mats.cmuWall, -0.2, 0.53, bkZ);
  addBox(bookingGroup, 'Booking_KneeCoveBase', 13.24, 0.12, 0.46, mats.rubberBaseDark, -0.2, 0.06, bkZ, false, false);
  addBox(bookingGroup, 'Booking_KneeDadoStripe', 13.22, 0.18, 0.44, mats.cmuWallAccentStripe, -0.2, 0.94, bkZ, false, false);
  addCornerGuard(bookingGroup, 'Booking_KneeCornerW', -6.78, bkZ + 0.21, 0.94, mats);
  addCornerGuard(bookingGroup, 'Booking_KneeCornerE', 6.38, bkZ + 0.21, 0.94, mats);
  addBox(bookingGroup, 'Booking_CounterSlab', 13.3, 0.08, 0.9, mats.counterLaminate, -0.2, 1.09, bkZ + 0.14);
  const counterBullnoseCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 13.34, 14), mats.stainlessSteel);
  counterBullnoseCyl.name = 'Booking_CounterBullnose';
  counterBullnoseCyl.rotation.z = Math.PI * 0.5;
  counterBullnoseCyl.position.set(-0.2, 1.09, bkZ + 0.59);
  bookingGroup.add(counterBullnoseCyl);
  for (const ex of [-6.85, 6.45]) {
    const endBull = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 10), mats.stainlessSteel);
    endBull.rotation.x = Math.PI * 0.5;
    endBull.position.set(ex, 1.09, bkZ + 0.14);
    bookingGroup.add(endBull);
    const cornerCap = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), mats.chromeMirror);
    cornerCap.position.set(ex, 1.09, bkZ + 0.59);
    bookingGroup.add(cornerCap);
  }
  addBox(bookingGroup, 'Booking_CounterUnderShadowLip', 13.26, 0.04, 0.08, mats.securitySteelDark, -0.2, 1.03, bkZ + 0.52, false, false);
  // Heavy steel under-counter support corbel brackets spaced along the Booking Counter front overhang
  for (let cx = -6.0; cx <= 5.8; cx += 1.68) {
    addBox(bookingGroup, `Booking_CounterCorbel_${cx.toFixed(1)}`, 0.08, 0.18, 0.34, mats.securitySteelDark, cx, 0.96, bkZ + 0.36);
  }
  // Continuous Chrome Stainless Prisoner Restraint / Cuffing Rail mounted below the Check-In Counter lip with 7 bolted standoffs
  const cuffRail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 12.4, 12), mats.chromeMirror);
  cuffRail.name = 'Booking_PrisonerRestraintBar';
  cuffRail.rotation.z = Math.PI * 0.5;
  cuffRail.position.set(-0.2, 0.86, bkZ + 0.34);
  bookingGroup.add(cuffRail);
  for (let rx = -6.2; rx <= 5.8; rx += 2.0) {
    addBox(bookingGroup, `Booking_RestraintBracket_${rx}`, 0.06, 0.08, 0.14, mats.securitySteelDark, rx, 0.86, bkZ + 0.26);
  }

  // Official Brass-Rimmed Oakland County Sheriff's Office Seals mounted on booking counter masonry
  for (const sx of [-2.2, 1.8]) {
    const plaque = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.025, 24), mats.brassGold);
    plaque.rotation.x = Math.PI * 0.5;
    plaque.position.set(sx, 0.56, bkZ + 0.22);
    bookingGroup.add(plaque);
    const bezelRing = new THREE.Mesh(new THREE.TorusGeometry(0.232, 0.012, 8, 24), mats.brassGold);
    bezelRing.position.set(sx, 0.56, bkZ + 0.234);
    bookingGroup.add(bezelRing);
    const seal = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), mats.sheriffSealMat);
    seal.position.set(sx, 0.56, bkZ + 0.238);
    bookingGroup.add(seal);
  }

  // Upper bulkhead header above ballistic glass windows (Y = 2.48 to ceiling)
  addBox(bookingGroup, 'Booking_UpperBulkhead', 13.3, ceilY - 2.48, 0.44, mats.cmuWall, -0.2, 2.48 + (ceilY - 2.48) * 0.5, bkZ);
  addBox(bookingGroup, 'Booking_BulkheadBottomTrim', 13.32, 0.045, 0.47, mats.stainlessSteel, -0.2, 2.48, bkZ);

  // Main wide overhead header sign with 2-tier beveled gunmetal & stainless frame + glowing Red LED Digital Wall Clock + Twin-Head Emergency Light!
  const mainSign = buildFramedSignPlacard(mats, 'Booking_MainHeaderSign', 6.8, 0.72, mats.bookingSignMainMat);
  mainSign.position.set(-0.2, 3.16, bkZ + 0.245);
  bookingGroup.add(mainSign);

  addBox(bookingGroup, 'Booking_DigitalClockCase', 0.94, 0.38, 0.09, mats.securitySteelDark, 4.65, 3.16, bkZ + 0.25);
  addBox(bookingGroup, 'Booking_DigitalClockBezel', 0.9, 0.35, 0.095, mats.stainlessSteel, 4.65, 3.16, bkZ + 0.255);
  const clockFace = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.32), mats.digitalClockMat);
  clockFace.name = 'LightFixture_Emissive_DigitalClock';
  clockFace.position.set(4.65, 3.16, bkZ + 0.305);
  bookingGroup.add(clockFace);

  const emLightBulkhead = buildEmergencyExitLamp(mats, 'Booking_EmergencyLampBulkhead');
  emLightBulkhead.position.set(-5.05, 3.08, bkZ + 0.22);
  bookingGroup.add(emLightBulkhead);

  // 3 Level-3 Armored Ballistic Glass Check-In Windows (X centers: -4.2, -0.2, +3.8) looking straight South into the Holding Tanks!
  const winCenters = [-4.2, -0.2, 3.8];
  winCenters.forEach((wx, idx) => {
    addBox(bookingGroup, `CheckInWin_FrameL_${idx + 1}`, 0.18, 1.4, 0.26, mats.securitySteelDark, wx - 1.92, 1.8, bkZ);
    addBox(bookingGroup, `CheckInWin_FrameR_${idx + 1}`, 0.18, 1.4, 0.26, mats.securitySteelDark, wx + 1.92, 1.8, bkZ);
    addBox(bookingGroup, `CheckInWin_FrameTop_${idx + 1}`, 3.98, 0.12, 0.26, mats.securitySteelDark, wx, 2.44, bkZ);
    addBox(bookingGroup, `CheckInWin_SillTrim_${idx + 1}`, 3.76, 0.04, 0.16, mats.stainlessSteel, wx, 1.14, bkZ);
    // Stainless vertical mullion edge beads on check-in window jambs
    for (const jx of [wx - 1.83, wx + 1.83]) {
      const jambBead = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.32, 8), mats.stainlessSteel);
      jambBead.position.set(jx, 1.79, bkZ + 0.12);
      bookingGroup.add(jambBead);
    }

    // Ballistic glass pane + lower-right yellow safety warning sticker decal
    addBox(bookingGroup, `CheckInWin_Glass_${idx + 1}`, 3.68, 1.3, 0.05, mats.ballisticGlass, wx, 1.79, bkZ, false, false);
    const sticker = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.19), mats.windowStickerMat);
    sticker.name = `CheckInWin_Sticker_${idx + 1}`;
    sticker.position.set(wx + 1.42, 1.34, bkZ + 0.032);
    bookingGroup.add(sticker);

    // AAA Concentric Speak-Thru Grille + Recessed Pass-Through Deal Tray + Clipboard + Counter Biometric Thumbprint Pad
    const hw = buildBallisticWindowHardware(mats, `CheckInWin_Hardware_${idx + 1}`, idx < 2);
    hw.position.set(wx, 0, bkZ);
    bookingGroup.add(hw);
    addBox(bookingGroup, `CheckInWin_ThumbScannerBase_${idx + 1}`, 0.11, 0.035, 0.14, mats.securitySteelDark, wx + 0.34, 1.145, bkZ + 0.34);
    addBox(bookingGroup, `CheckInWin_ThumbScannerGlass_${idx + 1}`, 0.06, 0.015, 0.075, mats.ledGreenEmissive, wx + 0.34, 1.164, bkZ + 0.34, false, false);

    // Black molded personal-property intake tray on Windows 1 & 2 counter ledges
    if (idx < 2) {
      const basket = buildPropertyBasket(mats, `CheckInWin_PropertyBasket_${idx + 1}`);
      basket.position.set(wx - 0.68, 1.13, bkZ + 0.36);
      basket.rotation.y = idx === 0 ? 0.18 : -0.14;
      propsGroup.add(basket);
    }

    // Individual Window Number Header Sign with 2-tier beveled gunmetal & stainless frame
    const wSign = buildFramedSignPlacard(mats, `CheckInWin_Sign_${idx + 1}`, 2.15, 0.36, mats.windowHeaderMats[idx]);
    wSign.position.set(wx, 2.66, bkZ + 0.24);
    bookingGroup.add(wSign);

    // AAA Dual-Monitor CLEMIS Workstation behind each window
    const ws = buildClemisWorkstation(mats, `CLEMIS_Workstation_${idx + 1}`);
    ws.position.set(wx, 0, bkZ - 0.88);
    propsGroup.add(ws);
  });

  // Authentic raised 0.22m deputy control-booth floor platform with beveled yellow/stainless safety nosing edge
  addBox(bookingGroup, 'ControlBooth_RaisedFloor', 13.0, 0.22, 7.6, mats.epoxyFloor, -0.2, 0.11, -7.6, false, true);
  addBox(bookingGroup, 'ControlBooth_StepNosing', 13.02, 0.035, 0.06, mats.stainlessSteel, -0.2, 0.21, -3.8);

  // Two AAA Articulated Seated Oakland County Sheriff's Deputies behind Window 1 & Window 2
  const dep1 = buildDeputyFigure(mats, 'Deputy_Window1');
  dep1.position.set(-4.2, 0.24, bkZ - 1.48);
  propsGroup.add(dep1);
  const dep2 = buildDeputyFigure(mats, 'Deputy_Window2');
  dep2.position.set(-0.2, 0.24, bkZ - 1.48);
  propsGroup.add(dep2);

  // Rear Elevated Control Console, Glowing Interlock Switch Matrix, 3D PTZ Joystick, Radio Base & 3-Screen 6-Feed CCTV Wall (Z = -9.6..-11.6)
  addBox(bookingGroup, 'ControlBooth_ConsoleBase', 6.4, 0.94, 0.95, mats.securitySteelDark, -0.2, 0.69, -8.8);
  for (const cx of [-3.4, 3.0]) {
    for (const cz of [-9.275, -8.325]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.94, 10), mats.stainlessSteel);
      col.position.set(cx, 0.69, cz);
      bookingGroup.add(col);
    }
  }
  addBox(bookingGroup, 'ControlBooth_ConsoleDeck', 6.5, 0.08, 1.05, mats.counterLaminate, -0.2, 1.18, -8.78);
  const consoleBullnose = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 6.52, 12), mats.stainlessSteel);
  consoleBullnose.rotation.z = Math.PI * 0.5;
  consoleBullnose.position.set(-0.2, 1.18, -8.25);
  bookingGroup.add(consoleBullnose);
  for (const ex of [-3.45, 3.05]) {
    const sideBull = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 1.05, 10), mats.stainlessSteel);
    sideBull.rotation.x = Math.PI * 0.5;
    sideBull.position.set(ex, 1.18, -8.78);
    bookingGroup.add(sideBull);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), mats.chromeMirror);
    cap.position.set(ex, 1.18, -8.25);
    bookingGroup.add(cap);
  }

  const interlockPanel = new THREE.Group();
  interlockPanel.position.set(-0.2, 1.32, -8.65);
  interlockPanel.rotation.x = 0.38;
  addBox(interlockPanel, 'Interlock_Housing', 2.4, 0.12, 0.45, mats.securitySteelDark, 0, 0, 0);
  addBox(interlockPanel, 'Interlock_StainlessFace', 2.28, 0.02, 0.38, mats.stainlessSteel, 0, 0.06, 0);
  for (let lb = 0; lb < 8; lb++) {
    addBox(
      interlockPanel,
      `Interlock_LED_${lb}`,
      0.06,
      0.025,
      0.06,
      lb % 3 === 0 ? mats.exitRedEmissive : mats.ledGreenEmissive,
      -0.88 + lb * 0.25,
      0.072,
      -0.06,
      false,
      false,
    );
    const toggle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.04, 8), mats.chromeMirror);
    toggle.position.set(-0.88 + lb * 0.25, 0.08, 0.08);
    interlockPanel.add(toggle);
  }
  propsGroup.add(interlockPanel);

  // PTZ CCTV Camera Joystick Controller & Sheriff Dispatch Radio Base Station on Rear Console
  addBox(propsGroup, 'ControlBooth_PTZDeck', 0.36, 0.07, 0.28, mats.rubberBaseDark, 1.45, 1.255, -8.65);
  const joyStick = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.11, 8), mats.chromeMirror);
  joyStick.position.set(1.52, 1.33, -8.65);
  propsGroup.add(joyStick);
  const joyKnob = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), mats.rubberBaseDark);
  joyKnob.position.set(1.52, 1.39, -8.65);
  propsGroup.add(joyKnob);
  addBox(propsGroup, 'ControlBooth_RadioBase', 0.42, 0.14, 0.32, mats.securitySteelDark, -1.85, 1.29, -8.72);
  const radioWhip = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.008, 0.52, 8), mats.chromeMirror);
  radioWhip.position.set(-2.0, 1.62, -8.82);
  propsGroup.add(radioWhip);
  // 6-Bay Motorola Tactical Walkie-Talkie Gang Charger Rack on Control Booth Rear Console + KeyWatcher Electronic Key & Restraint Locker on East Control Wall
  addBox(propsGroup, 'ControlBooth_RadioChargerRack', 0.54, 0.06, 0.18, mats.rubberBaseDark, -2.55, 1.25, -8.72);
  for (let rc = 0; rc < 5; rc++) {
    const rcx = -2.75 + rc * 0.1;
    addBox(propsGroup, `ControlBooth_ChargingRadio_${rc}`, 0.06, 0.15, 0.05, mats.securitySteelDark, rcx, 1.34, -8.72);
    addBox(propsGroup, `ControlBooth_RadioAnt_${rc}`, 0.01, 0.11, 0.01, mats.rubberBaseDark, rcx - 0.015, 1.45, -8.72);
    addBox(propsGroup, `ControlBooth_ChargeLED_${rc}`, 0.012, 0.012, 0.01, rc === 2 ? mats.exitRedEmissive : mats.ledGreenEmissive, rcx, 1.27, -8.625, false, false);
  }
  const keyWatcher = buildRestraintAndKeyLocker(mats, 'ControlBooth_KeyWatcherLocker');
  keyWatcher.position.set(JAIL_DIMS.mugshotDividerX - 0.12, 1.68, -6.4);
  keyWatcher.rotation.y = -Math.PI * 0.5;
  propsGroup.add(keyWatcher);

  for (const mx of [-2.2, -0.2, 1.8]) {
    addBox(propsGroup, `ControlBooth_CCTVBracket_${mx}`, 0.28, 0.32, 0.12, mats.cellBarSteel, mx, 2.22, -11.61);
    addBox(propsGroup, `ControlBooth_CCTVFrame_${mx}`, 1.74, 1.0, 0.09, mats.securitySteelDark, mx, 2.22, -11.55);
    addBox(propsGroup, `ControlBooth_CCTVBezel_${mx}`, 1.68, 0.94, 0.095, mats.stainlessSteel, mx, 2.22, -11.545);
    addBox(propsGroup, `ControlBooth_CCTVPowerLED_${mx}`, 0.018, 0.018, 0.01, mats.ledGreenEmissive, mx + 0.78, 1.76, -11.49, false, false);
    const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.88), mats.cctvMonitorMat);
    tv.position.set(mx, 2.22, -11.488);
    propsGroup.add(tv);
  }
  for (const fx of [-5.2, -4.5, 4.4, 5.1]) {
    addBox(propsGroup, `ControlBooth_FileCab_${fx}`, 0.56, 1.38, 0.68, mats.cellBarSteel, fx, 0.91, -11.15);
    for (const cx of [fx - 0.28, fx + 0.28]) {
      const cabCol = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.38, 8), mats.stainlessSteel);
      cabCol.position.set(cx, 0.91, -10.81);
      propsGroup.add(cabCol);
    }
    addBox(propsGroup, `ControlBooth_FileCabTop_${fx}`, 0.58, 0.03, 0.7, mats.stainlessSteel, fx, 1.61, -11.15);
    const cabTopBull = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.58, 8), mats.stainlessSteel);
    cabTopBull.rotation.z = Math.PI * 0.5;
    cabTopBull.position.set(fx, 1.61, -10.8);
    propsGroup.add(cabTopBull);
    for (let dr = 0; dr < 4; dr++) {
      addBox(propsGroup, `FileCab_DrawerPanel_${fx}_${dr}`, 0.5, 0.27, 0.015, mats.securitySteelDark, fx, 0.46 + dr * 0.31, -10.808);
      addBox(propsGroup, `FileCab_LabelCard_${fx}_${dr}`, 0.1, 0.045, 0.01, mats.paperWhite, fx, 0.51 + dr * 0.31, -10.798, false, false);
      addBox(propsGroup, `FileCab_Handle_${fx}_${dr}`, 0.14, 0.03, 0.03, mats.chromeMirror, fx, 0.44 + dr * 0.31, -10.795, false, false);
    }
  }

  // Solid East wall of Control Booth closing off NE administrative office corner
  addBox(bookingGroup, 'ControlBooth_EastDivider', wallT, ceilY, 8.0, mats.cmuWall, JAIL_DIMS.mugshotDividerX, ceilY * 0.5, -7.6);
  addBox(bookingGroup, 'ControlBooth_EastHallWall', 7.2, ceilY, wallT, mats.cmuWall, 10.0, ceilY * 0.5, bkZ);

  interiorRoot.add(bookingGroup);

  // ===================== 5A. PHOTO-WAIT HOLDING HALLWAY CELL NEXT TO HOLDING TANK 1 (X = -6.80..-4.65, Z = +3.75..+14.38) =====================
  // Narrow holding hallway cell with a closed front detention door, waiting bench along the East wall, a single prison toilet at the South end,
  // and a side security door on the West wall (X = -6.80, Z = +6.4) leading directly into the Separate Mugshot & Livescan Room!
  const mugGroup = new THREE.Group();
  mugGroup.name = 'Static_Interior_MugshotAndLivescan';

  const photoWaitMidX = (westX + mugshotEastX) * 0.5; // -5.725

  // Enclosed Front Detention Wall at Z = +4.85 with heavy AAA Folger Adam track header & sliding steel bar cell door!
  addFolgerTrackHeaderDetails(mugGroup, 'PhotoWait', westX, mugshotEastX, cellFrontZ);
  addBox(mugGroup, 'PhotoWait_FolgerLockColumn', 0.16, 2.36, 0.26, mats.stainlessSteel, westX + 0.12, 1.18, cellFrontZ - 0.04);
  addBox(mugGroup, 'PhotoWait_LockLEDGuard', 0.1, 0.1, 0.055, mats.securitySteelDark, photoWaitMidX, 2.48, cellFrontZ - 0.215);
  addBox(mugGroup, 'PhotoWait_LockLED', 0.06, 0.06, 0.04, mats.exitRedEmissive, photoWaitMidX, 2.48, cellFrontZ - 0.23, false, false);

  // West & East front sidelight walls flanking the central 1.08m sliding detention door (door spans X = -6.265..-5.185)
  const pwBarGeo = new THREE.CylinderGeometry(0.02, 0.02, 2.0, 16);
  const pwCollarGeo = new THREE.CylinderGeometry(0.03, 0.033, 0.044, 12);
  for (const [sideTag, sx] of [
    ['W', -6.54],
    ['E', -4.91],
  ] as const) {
    addBox(mugGroup, `PhotoWait_FrontKick_${sideTag}`, 0.51, 0.38, 0.2, mats.securitySteelDark, sx, 0.19, cellFrontZ);
    addBox(mugGroup, `PhotoWait_FrontKickCap_${sideTag}`, 0.53, 0.032, 0.23, mats.stainlessSteel, sx, 0.386, cellFrontZ);
    addBox(mugGroup, `PhotoWait_FrontGlass_${sideTag}`, 0.48, 1.96, 0.05, mats.ballisticGlass, sx, 1.38, cellFrontZ, false, false);
    addBeveledTieRail(mugGroup, `PhotoWait_FrontMidRailLow_${sideTag}`, 0.51, sx, 1.02, cellFrontZ);
    addBeveledTieRail(mugGroup, `PhotoWait_FrontMidRailHigh_${sideTag}`, 0.51, sx, 1.72, cellFrontZ);
    for (const bxOff of [-0.14, 0, 0.14]) {
      const bar = new THREE.Mesh(pwBarGeo, mats.cellBarSteel);
      bar.position.set(sx + bxOff, 1.38, cellFrontZ);
      bar.castShadow = true;
      bar.receiveShadow = true;
      mugGroup.add(bar);
      for (const cy of [0.4, 1.02, 1.72, 2.345]) {
        const col = new THREE.Mesh(pwCollarGeo, mats.cellBarWeldCollar);
        col.position.set(sx + bxOff, cy, cellFrontZ);
        mugGroup.add(col);
      }
    }
  }
  addBox(mugGroup, 'PhotoWait_DoorJambW', 0.12, 2.38, 0.24, mats.securitySteelDark, -6.28, 1.19, cellFrontZ);
  addBox(mugGroup, 'PhotoWait_DoorJambE', 0.12, 2.38, 0.24, mats.securitySteelDark, -5.17, 1.19, cellFrontZ);

  // Flush all Chrome tamper-proof hexagonal carriage bolts (Tanks 1, 2 & Photo-Wait) into a single InstancedMesh
  const boltGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.018, 6);
  boltGeo.rotateX(Math.PI * 0.5);
  const boltInst = new THREE.InstancedMesh(boltGeo, mats.chromeMirror, boltPositions.length);
  boltInst.name = 'Static_Interior_CellBarBoltsInstanced';
  boltPositions.forEach(([bx, by, bz], idx) => {
    dummy.position.set(bx, by, bz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    boltInst.setMatrixAt(idx, dummy.matrix);
  });
  boltInst.instanceMatrix.needsUpdate = true;
  boltInst.computeBoundingSphere();
  cellsGroup.add(boltInst);

  const photoWaitDoor = buildSlidingBarDoor('PhotoWait_HoldingCell');
  photoWaitDoor.position.set(photoWaitMidX, 0, cellFrontZ - 0.08);
  mugGroup.add(photoWaitDoor);
  slidingCellDoors.push({
    mesh: photoWaitDoor,
    axis: 'x',
    closedPos: photoWaitMidX,
    openPos: photoWaitMidX + 0.72,
  });

  // Overhead Placard facing the Booking Desk: "PHOTO WAIT CELL · WAIT HERE FOR MUGSHOT & LIVESCAN"
  const photoWaitSign = buildFramedSignPlacard(mats, 'PhotoWait_OverheadPlacard', 1.6, 0.44, mats.cellNumberMats[5]);
  photoWaitSign.position.set(photoWaitMidX, 2.94, cellFrontZ - 0.14);
  photoWaitSign.rotation.y = Math.PI; // faces straight North (-Z) toward the Booking Desk!
  mugGroup.add(photoWaitSign);

  // Bolted Concrete & Brushed-Stainless Waiting Bench along the East wall of the Photo-Wait Hallway (X = -5.06, Z = +5.78..+9.32)
  const pwBench = new THREE.Group();
  pwBench.name = 'PhotoWait_HoldingBench';
  pwBench.position.set(-5.06, 0, 7.55);
  addBox(pwBench, 'PhotoWait_BenchToeKick', 0.36, 0.06, 3.32, mats.rubberBaseDark, 0, 0.03, 0);
  addBox(pwBench, 'PhotoWait_BenchBase', 0.42, 0.35, 3.4, mats.securitySteelDark, 0, 0.21, 0);
  addBox(pwBench, 'PhotoWait_BenchDeck', 0.52, 0.09, 3.54, mats.concreteBench, 0, 0.43, 0);
  for (const bx of [-0.26, 0.26]) {
    const bull = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.56, 12), mats.stainlessSteel);
    bull.rotation.x = Math.PI * 0.5;
    bull.position.set(bx, 0.44, 0);
    pwBench.add(bull);
  }
  for (const ez of [-1.77, 1.77]) {
    const endBull = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.53, 10), mats.stainlessSteel);
    endBull.rotation.z = Math.PI * 0.5;
    endBull.position.set(0, 0.44, ez);
    pwBench.add(endBull);
    for (const bx of [-0.26, 0.26]) {
      const union = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), mats.chromeMirror);
      union.position.set(bx, 0.44, ez);
      pwBench.add(union);
    }
  }
  for (const az of [-1.2, 0, 1.2]) {
    addBox(pwBench, `PhotoWait_BenchAnchor_${az}`, 0.52, 0.025, 0.14, mats.securitySteelDark, 0, 0.014, az);
  }
  const pwBenchAo = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 3.85), mats.aoCircleMat);
  pwBenchAo.rotation.x = -Math.PI * 0.5;
  pwBenchAo.position.set(0, 0.013, 0);
  pwBench.add(pwBenchAo);
  mugGroup.add(pwBench);

  // Single Acorn Stainless Prison Combi-Toilet at the South end of the Photo-Wait Holding Hallway (X = -5.725, Z = +13.96) + Privacy Screen
  const pwToilet = buildPrisonCombiUnit(mats, 'PhotoWait_EndCombiToilet');
  pwToilet.position.set(photoWaitMidX, 0, cellBackZ - 0.42);
  pwToilet.rotation.y = Math.PI; // faces North (-Z) from the back end of the hallway!
  mugGroup.add(pwToilet);
  addBox(mugGroup, 'PhotoWait_ToiletPrivacyWall', 1.12, 1.24, 0.14, mats.cmuWall, -6.18, 0.62, cellBackZ - 1.36);
  addBox(mugGroup, 'PhotoWait_ToiletPrivacyCap', 1.14, 0.035, 0.16, mats.stainlessSteel, -6.18, 1.25, cellBackZ - 1.36, false, false);
  const pwPrivTopBull = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 1.15, 10), mats.stainlessSteel);
  pwPrivTopBull.rotation.z = Math.PI * 0.5;
  pwPrivTopBull.position.set(-6.18, 1.255, cellBackZ - 1.36);
  mugGroup.add(pwPrivTopBull);
  const pwPrivLeadBull = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 1.24, 10), mats.stainlessSteel);
  pwPrivLeadBull.position.set(-5.62, 0.62, cellBackZ - 1.36);
  mugGroup.add(pwPrivLeadBull);
  const pwPrivCorner = new THREE.Mesh(new THREE.SphereGeometry(0.084, 10, 8), mats.chromeMirror);
  pwPrivCorner.position.set(-5.62, 1.255, cellBackZ - 1.36);
  mugGroup.add(pwPrivCorner);
  addBox(mugGroup, 'PhotoWait_FloorDrain', 0.22, 0.015, 0.22, mats.stainlessSteel, photoWaitMidX, 0.008, cellBackZ - 1.53, false, true);

  // ===================== 5B. SEPARATE MUGSHOT & LIVESCAN ROOM IN SOUTH-WEST WING (X = -13.6..-6.8, Z = +5.0..+11.58) =====================
  const mugRoomNorthZ = 5.0; // Full-height CMU wall separating Clothing/Property Room (Z = -2.2..+5.0) from Separate Mugshot Room (Z = +5.0..+11.58)

  // East-West CMU Dividing Wall along Z = +5.0 with framed doorway at X = -8.4 (opening X = -9.1..-7.7)
  addBox(mugGroup, 'MugshotRoom_NorthWallW', 4.5, ceilY, wallT, mats.cmuWall, -11.35, ceilY * 0.5, mugRoomNorthZ);
  addBox(mugGroup, 'MugshotRoom_NorthDoorHdr', 1.4, ceilY - 2.35, wallT, mats.cmuWall, -8.4, 2.35 + (ceilY - 2.35) * 0.5, mugRoomNorthZ);
  addBox(mugGroup, 'MugshotRoom_NorthWallE', 0.9, ceilY, wallT, mats.cmuWall, -7.25, ceilY * 0.5, mugRoomNorthZ);
  addBox(mugGroup, 'MugshotRoom_NorthBaseW', 4.5, 0.12, wallT + 0.04, mats.rubberBaseDark, -11.35, 0.06, mugRoomNorthZ, false, false);
  addBox(mugGroup, 'MugshotRoom_NorthStripeW', 4.5, 0.24, wallT + 0.03, mats.cmuWallAccentStripe, -11.35, 1.24, mugRoomNorthZ, false, false);
  addBox(mugGroup, 'MugshotRoom_DoorFrameW', 0.1, 2.35, 0.3, mats.securitySteelDark, -9.05, 1.175, mugRoomNorthZ);
  addBox(mugGroup, 'MugshotRoom_DoorFrameE', 0.1, 2.35, 0.3, mats.securitySteelDark, -7.75, 1.175, mugRoomNorthZ);
  addBox(mugGroup, 'MugshotRoom_DoorFrameTop', 1.4, 0.1, 0.3, mats.securitySteelDark, -8.4, 2.32, mugRoomNorthZ);
  addCornerGuard(mugGroup, 'MugshotRoom_DoorJambGuardW', -9.11, mugRoomNorthZ, 2.32, mats);
  addCornerGuard(mugGroup, 'MugshotRoom_DoorJambGuardE', -7.69, mugRoomNorthZ, 2.32, mats);

  // Prominent "MUGSHOT & LIVESCAN · BOOKING PHOTO · DIGITAL FINGERPRINTING" Sign above the Mugshot Room entrance (facing Clothing Room -Z & inside +Z)
  const mugNorthSign = buildFramedSignPlacard(mats, 'MugshotRoom_NorthDoorSign', 1.75, 0.44, mats.roomSignMugshotMat);
  mugNorthSign.position.set(-8.4, 2.74, mugRoomNorthZ - 0.14);
  mugNorthSign.rotation.y = Math.PI;
  mugGroup.add(mugNorthSign);

  // Side Security Doorway at X = -6.80, Z = +6.4 connecting the Photo-Wait Holding Hallway directly into the Separate Mugshot Room!
  addBox(mugGroup, 'PhotoWait_SideMugDoorFrameN', 0.3, 2.35, 0.1, mats.securitySteelDark, westX, 1.175, 5.75);
  addBox(mugGroup, 'PhotoWait_SideMugDoorFrameS', 0.3, 2.35, 0.1, mats.securitySteelDark, westX, 1.175, 7.05);
  addBox(mugGroup, 'PhotoWait_SideMugDoorFrameTop', 0.3, 0.1, 1.4, mats.securitySteelDark, westX, 2.32, 6.4);
  addCornerGuard(mugGroup, 'PhotoWait_SideDoorJambGuardN', westX, 5.69, 2.32, mats);
  addCornerGuard(mugGroup, 'PhotoWait_SideDoorJambGuardS', westX, 7.11, 2.32, mats);
  // Heavy steel security door leaf with vision window between Photo-Wait Hallway and Separate Mugshot Room (partially open at 30 deg)
  const pwSideDoor = new THREE.Group();
  pwSideDoor.name = 'Dynamic_Door_PhotoWaitToMugshot';
  pwSideDoor.position.set(westX - 0.12, 0, 5.8);
  pwSideDoor.rotation.y = -0.45;
  addBox(pwSideDoor, 'PhotoWaitSideDoor_Leaf', 0.08, 2.24, 1.18, mats.cellBarSteel, 0, 1.12, 0.59);
  addBox(pwSideDoor, 'PhotoWaitSideDoor_VisionGlass', 0.1, 0.58, 0.24, mats.ballisticGlass, 0, 1.54, 0.78, false, false);
  addBox(pwSideDoor, 'PhotoWaitSideDoor_KickPlate', 0.095, 0.34, 1.12, mats.stainlessSteel, 0, 0.18, 0.59);
  addBox(pwSideDoor, 'PhotoWaitSideDoor_Handle', 0.12, 0.18, 0.04, mats.chromeMirror, 0, 1.06, 1.04);
  mugGroup.add(pwSideDoor);

  // Overhead "MUGSHOT & LIVESCAN" Sign above the side door inside the Photo-Wait Hallway (facing East +X)
  const mugSideSign = buildFramedSignPlacard(mats, 'PhotoWait_SideDoorSign', 1.5, 0.38, mats.roomSignMugshotMat);
  mugSideSign.position.set(westX + 0.14, 2.68, 6.4);
  mugSideSign.rotation.y = Math.PI * 0.5;
  mugGroup.add(mugSideSign);

  // Mugshot Height-Chart Backdrop Board with brushed stainless perimeter frame mounted on West wall of Separate Mugshot Room (X = -13.42, Z = +8.8)
  const mugWestWallX = -13.56;
  addBox(mugGroup, 'Mugshot_BackdropBoard', 0.08, 2.35, 1.65, mats.securitySteelDark, mugWestWallX + 0.14, 1.25, 8.8);
  addBox(mugGroup, 'Mugshot_BackdropTrimTop', 0.1, 0.04, 1.68, mats.stainlessSteel, mugWestWallX + 0.14, 2.43, 8.8);
  addBox(mugGroup, 'Mugshot_BackdropTrimBot', 0.1, 0.04, 1.68, mats.stainlessSteel, mugWestWallX + 0.14, 0.08, 8.8);
  addBox(mugGroup, 'Mugshot_BackdropTrimN', 0.1, 2.39, 0.04, mats.stainlessSteel, mugWestWallX + 0.14, 1.255, 7.98);
  addBox(mugGroup, 'Mugshot_BackdropTrimS', 0.1, 2.39, 0.04, mats.stainlessSteel, mugWestWallX + 0.14, 1.255, 9.62);
  const chart = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 2.28), mats.mugshotChartMat);
  chart.name = 'Mugshot_HeightChartGraphic';
  chart.position.set(mugWestWallX + 0.19, 1.25, 8.8);
  chart.rotation.y = Math.PI * 0.5; // faces East (+X) toward DSLR camera!
  mugGroup.add(chart);

  // Yellow "STAND HERE" footprint decal on floor in front of Mugshot Height Chart inside Separate Mugshot Room
  const fpDecal = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), mats.mugshotFootprintMat);
  fpDecal.name = 'Mugshot_FootprintDecal';
  fpDecal.rotation.order = 'YXZ';
  fpDecal.rotation.set(-Math.PI * 0.5, Math.PI * 0.5, 0);
  fpDecal.position.set(-12.75, 0.014, 8.8);
  mugGroup.add(fpDecal);

  // Twin Studio Strobe Softboxes angled toward the Height Chart inside Separate Mugshot Room
  const softboxN = buildMugshotSoftboxStand(mats, 'Mugshot_Softbox_North');
  softboxN.position.set(-10.35, 0, 7.45);
  softboxN.rotation.y = Math.PI - 0.35;
  propsGroup.add(softboxN);
  const softboxS = buildMugshotSoftboxStand(mats, 'Mugshot_Softbox_South');
  softboxS.position.set(-10.35, 0, 10.15);
  softboxS.rotation.y = Math.PI + 0.35;
  propsGroup.add(softboxS);

  // AAA Multi-Part DSLR Mugshot Camera on Geared Rolling Tripod with Telephoto Lens, 3-Way Pan Head & Glowing Ring Flash pointing West (-X)
  const camX = -10.25;
  const camZ = 8.8;
  const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.038, 1.5, 10), mats.securitySteelDark);
  tripod.position.set(camX, 0.75, camZ);
  propsGroup.add(tripod);
  const tripodCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.08, 10), mats.chromeMirror);
  tripodCollar.position.set(camX, 0.55, camZ);
  propsGroup.add(tripodCollar);
  for (let tl = 0; tl < 3; tl++) {
    const a = (tl * Math.PI * 2) / 3;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.75, 8), mats.securitySteelDark);
    leg.position.set(camX + Math.cos(a) * 0.16, 0.32, camZ + Math.sin(a) * 0.16);
    leg.rotation.z = Math.cos(a) * 0.38;
    leg.rotation.x = -Math.sin(a) * 0.38;
    propsGroup.add(leg);
    const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 8), mats.rubberBaseDark);
    caster.rotation.z = Math.PI * 0.5;
    caster.position.set(camX + Math.cos(a) * 0.29, 0.024, camZ + Math.sin(a) * 0.29);
    propsGroup.add(caster);
  }
  addBox(propsGroup, 'Mugshot_PanHead', 0.1, 0.09, 0.1, mats.chromeMirror, camX, 1.5, camZ);
  const panHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.24, 8), mats.rubberBaseDark);
  panHandle.rotation.z = -0.52;
  panHandle.position.set(camX + 0.12, 1.44, camZ);
  propsGroup.add(panHandle);
  addBox(propsGroup, 'Mugshot_DSLRBody', 0.16, 0.15, 0.22, mats.securitySteelDark, camX, 1.59, camZ);
  // Sculpted DSLR right-hand rubber grip cylinder + pentaprism viewfinder hump + top mode dial
  const dslrGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.15, 10), mats.rubberBaseDark);
  dslrGrip.position.set(camX - 0.05, 1.59, camZ - 0.095);
  propsGroup.add(dslrGrip);
  addBox(propsGroup, 'Mugshot_DSLRPrismHump', 0.11, 0.042, 0.09, mats.securitySteelDark, camX - 0.01, 1.675, camZ);
  const modeDial = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 10), mats.chromeMirror);
  modeDial.position.set(camX + 0.02, 1.672, camZ - 0.075);
  propsGroup.add(modeDial);
  addBox(propsGroup, 'Mugshot_HotShoeTrigger', 0.065, 0.045, 0.055, mats.rubberBaseDark, camX - 0.01, 1.71, camZ);
  const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.16, 14), mats.rubberBaseDark);
  lensBarrel.rotation.z = Math.PI * 0.5;
  lensBarrel.position.set(camX - 0.12, 1.58, camZ);
  propsGroup.add(lensBarrel);
  const lensGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.015, 14), mats.ballisticGlass);
  lensGlass.rotation.z = Math.PI * 0.5;
  lensGlass.position.set(camX - 0.2, 1.58, camZ);
  propsGroup.add(lensGlass);
  const ringFlash = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.024, 12, 24), mats.fluorescentEmissive);
  ringFlash.rotation.y = Math.PI * 0.5;
  ringFlash.position.set(camX - 0.16, 1.58, camZ);
  propsGroup.add(ringFlash);
  const tripodAo = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.78), mats.aoCircleMat);
  tripodAo.rotation.x = -Math.PI * 0.5;
  tripodAo.position.set(camX, 0.014, camZ);
  propsGroup.add(tripodAo);

  // AAA Crossmatch/HID Livescan Biometric Digital Fingerprinting Kiosk & Monitor inside the Separate Mugshot Room (X = -8.25, Z = +9.6)
  const lsX = -8.25;
  const lsZ = 9.6;
  addBox(propsGroup, 'Livescan_ToeKick', 0.72, 0.08, 0.56, mats.rubberBaseDark, lsX, 0.04, lsZ);
  addBox(propsGroup, 'Livescan_KioskCabinet', 0.78, 0.94, 0.62, mats.cellBarSteel, lsX, 0.54, lsZ);
  for (const cx of [lsX - 0.39, lsX + 0.39]) {
    for (const cz of [lsZ - 0.31, lsZ + 0.31]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.94, 8), mats.stainlessSteel);
      col.position.set(cx, 0.54, cz);
      propsGroup.add(col);
    }
  }
  addBox(propsGroup, 'Livescan_TopDeckSS', 0.82, 0.05, 0.66, mats.stainlessSteel, lsX, 1.02, lsZ);
  for (const lz of [lsZ - 0.33, lsZ + 0.33]) {
    const lsBullnose = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.83, 12), mats.stainlessSteel);
    lsBullnose.rotation.z = Math.PI * 0.5;
    lsBullnose.position.set(lsX, 1.025, lz);
    propsGroup.add(lsBullnose);
  }
  for (const lx of [lsX - 0.41, lsX + 0.41]) {
    const sideBull = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.66, 12), mats.stainlessSteel);
    sideBull.rotation.x = Math.PI * 0.5;
    sideBull.position.set(lx, 1.025, lsZ);
    propsGroup.add(sideBull);
    for (const lz of [lsZ - 0.33, lsZ + 0.33]) {
      const union = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), mats.chromeMirror);
      union.position.set(lx, 1.025, lz);
      propsGroup.add(union);
    }
  }
  addBox(propsGroup, 'Livescan_ServiceDoor', 0.58, 0.68, 0.02, mats.securitySteelDark, lsX, 0.52, lsZ - 0.315);
  addBox(propsGroup, 'Livescan_DoorHandle', 0.03, 0.12, 0.03, mats.chromeMirror, lsX + 0.21, 0.52, lsZ - 0.33);
  addBox(propsGroup, 'Livescan_OpticalHousing', 0.38, 0.06, 0.32, mats.securitySteelDark, lsX - 0.13, 1.06, lsZ - 0.07);
  const optWristBull = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.38, 10), mats.rubberBaseDark);
  optWristBull.rotation.z = Math.PI * 0.5;
  optWristBull.position.set(lsX - 0.13, 1.065, lsZ - 0.23);
  propsGroup.add(optWristBull);
  addBox(propsGroup, 'Livescan_ScannerGlass', 0.3, 0.025, 0.24, mats.ledGreenEmissive, lsX - 0.13, 1.085, lsZ - 0.07, false, false);
  addBox(propsGroup, 'Livescan_KeyboardDeck', 0.3, 0.025, 0.16, mats.rubberBaseDark, lsX + 0.23, 1.055, lsZ - 0.17);
  const trackball = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), mats.chromeMirror);
  trackball.position.set(lsX + 0.33, 1.07, lsZ - 0.17);
  propsGroup.add(trackball);
  const lsPole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.38, 10), mats.chromeMirror);
  lsPole.position.set(lsX + 0.1, 1.2, lsZ + 0.2);
  propsGroup.add(lsPole);
  addBox(propsGroup, 'Livescan_Monitor', 0.5, 0.36, 0.05, mats.securitySteelDark, lsX + 0.1, 1.38, lsZ + 0.18);
  addBox(propsGroup, 'Livescan_StatusBeacon', 0.04, 0.03, 0.03, mats.ledGreenEmissive, lsX + 0.1, 1.57, lsZ + 0.18, false, false);
  const lsScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.3), mats.terminalScreenMat);
  lsScreen.position.set(lsX + 0.1, 1.38, lsZ + 0.148);
  lsScreen.rotation.y = Math.PI;
  propsGroup.add(lsScreen);
  const lsAo = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.98), mats.aoCircleMat);
  lsAo.rotation.x = -Math.PI * 0.5;
  lsAo.position.set(lsX, 0.014, lsZ);
  propsGroup.add(lsAo);

  // Rolling Ergonomic Operator Stool in front of Livescan Kiosk + Wall-Mounted Hand-Sanitizer & Ink-Wipe Shelf
  const stoolX = lsX;
  const stoolZ = lsZ - 0.77;
  for (let sl = 0; sl < 5; sl++) {
    const sa = (sl * Math.PI * 2) / 5;
    const sLeg = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.025, 0.24), mats.securitySteelDark);
    sLeg.position.set(stoolX + Math.sin(sa) * 0.11, 0.045, stoolZ + Math.cos(sa) * 0.11);
    sLeg.rotation.y = sa;
    propsGroup.add(sLeg);
  }
  const stoolStem = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.48, 10), mats.chromeMirror);
  stoolStem.position.set(stoolX, 0.28, stoolZ);
  propsGroup.add(stoolStem);
  const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.01, 8, 18), mats.chromeMirror);
  footRing.rotation.x = Math.PI * 0.5;
  footRing.position.set(stoolX, 0.22, stoolZ);
  propsGroup.add(footRing);
  const stoolSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.07, 16), mats.rubberBaseDark);
  stoolSeat.position.set(stoolX, 0.54, stoolZ);
  propsGroup.add(stoolSeat);
  // Wall-mounted Fingerprint Wipe Canister on East wall of Mugshot Room & Booking ID Dry-Erase Board on West Mugshot Wall
  addBox(propsGroup, 'Livescan_WipeShelf', 0.16, 0.03, 0.34, mats.stainlessSteel, westX - 0.2, 1.18, lsZ);
  const wipeTub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 12), mats.uniformWhite);
  wipeTub.position.set(westX - 0.21, 1.28, lsZ - 0.07);
  propsGroup.add(wipeTub);
  addBox(propsGroup, 'Livescan_WipeLid', 0.115, 0.025, 0.115, mats.firePipeRed, westX - 0.21, 1.38, lsZ - 0.07);
  addBox(mugGroup, 'Mugshot_BookingSlateFrame', 0.04, 0.46, 0.64, mats.securitySteelDark, mugWestWallX + 0.14, 1.48, 7.1);
  addBox(mugGroup, 'Mugshot_BookingSlateBoard', 0.045, 0.4, 0.58, mats.paperWhite, mugWestWallX + 0.145, 1.48, 7.1);

  interiorRoot.add(mugGroup);

  // ===================== 6. WEST WING: CLOTHING & PROPERTY ROOM (COUNTER IN FRONT OF SHELFS) + TWO SMALL CHANGING ROOMS =====================
  const clothGroup = new THREE.Group();
  clothGroup.name = 'Static_Interior_ClothingAndPropertyRoom';

  // West Wing Divider Wall along X = -6.8 (with doorways at Z = +6.4 into Mugshot Room, Z = +1.4 into Clothing Room, and Z = -6.2 into NW Bathroom)
  addBox(clothGroup, 'WestDiv_SegSouthMug', wallT, ceilY, 7.5, mats.cmuWall, westX, ceilY * 0.5, 10.8);
  addBox(clothGroup, 'WestDiv_MugDoorHdr', wallT, ceilY - 2.35, 1.4, mats.cmuWall, westX, 2.35 + (ceilY - 2.35) * 0.5, 6.4);
  addBox(clothGroup, 'WestDiv_SegTank1North', wallT, ceilY, 3.5, mats.cmuWall, westX, ceilY * 0.5, 3.95);
  addBox(clothGroup, 'WestDiv_ClothDoorHdr', wallT, ceilY - 2.35, 1.6, mats.cmuWall, westX, 2.35 + (ceilY - 2.35) * 0.5, 1.4);
  addBox(clothGroup, 'WestDiv_SegMid', wallT, ceilY, 6.1, mats.cmuWall, westX, ceilY * 0.5, -2.45);
  addBox(clothGroup, 'WestDiv_BathDoorHdr', wallT, ceilY - 2.35, 1.4, mats.cmuWall, westX, 2.35 + (ceilY - 2.35) * 0.5, -6.2);
  addBox(clothGroup, 'WestDiv_SegNorth', wallT, ceilY, 4.9, mats.cmuWall, westX, ceilY * 0.5, -9.35);

  addBox(clothGroup, 'WestDiv_BaseS', wallT + 0.04, 0.12, 7.5, mats.rubberBaseDark, westX, 0.06, 10.8, false, false);
  addBox(clothGroup, 'WestDiv_BaseMidS', wallT + 0.04, 0.12, 3.5, mats.rubberBaseDark, westX, 0.06, 3.95, false, false);
  addBox(clothGroup, 'WestDiv_BaseM', wallT + 0.04, 0.12, 6.1, mats.rubberBaseDark, westX, 0.06, -2.45, false, false);
  addBox(clothGroup, 'WestDiv_StripeS', wallT + 0.03, 0.24, 2.65, mats.cmuWallAccentStripe, westX, 1.24, 3.525, false, false);
  addBox(clothGroup, 'WestDiv_StripeM', wallT + 0.03, 0.24, 6.1, mats.cmuWallAccentStripe, westX, 1.24, -2.45, false, false);

  // Heavy steel doorway frames into Clothing Room (Z = +1.4) & NW Intake Bathroom (Z = -6.2)
  for (const [dz, dw] of [
    [1.4, 1.6],
    [-6.2, 1.4],
  ] as const) {
    addBox(clothGroup, `WestDoor_FrameL_${dz}`, 0.3, 2.35, 0.1, mats.securitySteelDark, westX, 1.175, dz - dw * 0.5 + 0.05);
    addBox(clothGroup, `WestDoor_FrameR_${dz}`, 0.3, 2.35, 0.1, mats.securitySteelDark, westX, 1.175, dz + dw * 0.5 - 0.05);
    addBox(clothGroup, `WestDoor_FrameTop_${dz}`, 0.3, 0.1, dw, mats.securitySteelDark, westX, 2.32, dz);
    addCornerGuard(clothGroup, `WestDoor_JambGuardL_${dz}`, westX, dz - dw * 0.5 - 0.01, 2.32, mats);
    addCornerGuard(clothGroup, `WestDoor_JambGuardR_${dz}`, westX, dz + dw * 0.5 + 0.01, 2.32, mats);
  }

  // Room Signage facing into Booking Hall (+X)
  const clothSign = buildFramedSignPlacard(mats, 'ClothRoom_SignPlacard', 1.65, 0.42, mats.roomSignClothingMat);
  clothSign.position.set(westX + 0.12, 2.74, 1.4);
  clothSign.rotation.y = Math.PI * 0.5;
  clothGroup.add(clothSign);

  const bathSign = buildFramedSignPlacard(mats, 'BathRoom_SignPlacard', 1.5, 0.4, mats.roomSignBathroomMat);
  bathSign.position.set(westX + 0.12, 2.74, -6.2);
  bathSign.rotation.y = Math.PI * 0.5;
  clothGroup.add(bathSign);

  // --- 6A. SOLID CMU REAR WALL AT Z = -5.2 & TWO SMALL INMATE CHANGING ROOMS ON THE NORTH SIDE OF THE CLOTHING ROOM (Z = -5.2..-2.2) ---
  // Right where the old counter & open bathroom doorway were! The solid CMU wall at Z = -5.2 completely seals off the NW Intake Bathroom
  // so there is NO bathroom there — instead there are Two Small Changing Rooms side-by-side (Changing Room 1 at X = -11.2..-9.0, Changing Room 2 at X = -9.0..-6.8)!
  const chgBackZ = JAIL_DIMS.westRoomSplitZ; // -5.20 (solid full-width wall separating the 2 Changing Rooms from the NW Bathroom)
  const chgFrontZ = -2.2; // Front wall of the Two Small Changing Rooms facing South (+Z) into the Clothing Room
  const chgDepth = chgFrontZ - chgBackZ; // 3.0m deep
  const chgMidZ = (chgBackZ + chgFrontZ) * 0.5; // -3.70

  // Solid full-width floor-to-ceiling CMU wall at Z = -5.20 (X = -13.6..-6.8, completely closing off the NW Bathroom!)
  addBox(clothGroup, 'ChangingRooms_SolidRearWall', 6.8, ceilY, wallT, mats.cmuWall, -10.2, ceilY * 0.5, chgBackZ);
  addBox(clothGroup, 'ChangingRooms_RearWallBase', 6.8, 0.12, wallT + 0.04, mats.rubberBaseDark, -10.2, 0.06, chgBackZ, false, false);

  // Front CMU wall of the Two Small Changing Rooms along Z = -2.20 with two framed doorways at X = -10.1 (Room 1) and X = -7.9 (Room 2)
  // X segments along Z = -2.20:
  //   West wall behind counter/lockers: X = -13.6..-10.65 (width 2.95m, center -12.125)
  //   Doorway 1 (Changing Room 1):      X = -10.65..-9.55 (width 1.10m, center -10.10)
  //   Center pier between doorways:     X = -9.55..-8.45  (width 1.10m, center -9.00)
  //   Doorway 2 (Changing Room 2):      X = -8.45..-7.35  (width 1.10m, center -7.90)
  //   East pier to X = -6.80:           X = -7.35..-6.80  (width 0.55m, center -7.075)
  addBox(clothGroup, 'ChangingRooms_FrontWallW', 2.95, ceilY, wallT, mats.cmuWall, -12.125, ceilY * 0.5, chgFrontZ);
  addBox(clothGroup, 'ChangingRooms_Door1Header', 1.1, ceilY - 2.32, wallT, mats.cmuWall, -10.1, 2.32 + (ceilY - 2.32) * 0.5, chgFrontZ);
  addBox(clothGroup, 'ChangingRooms_FrontWallMid', 1.1, ceilY, wallT, mats.cmuWall, -9.0, ceilY * 0.5, chgFrontZ);
  addBox(clothGroup, 'ChangingRooms_Door2Header', 1.1, ceilY - 2.32, wallT, mats.cmuWall, -7.9, 2.32 + (ceilY - 2.32) * 0.5, chgFrontZ);
  addBox(clothGroup, 'ChangingRooms_FrontWallE', 0.55, ceilY, wallT, mats.cmuWall, -7.075, ceilY * 0.5, chgFrontZ);
  addBox(clothGroup, 'ChangingRooms_FrontBaseW', 2.95, 0.12, wallT + 0.04, mats.rubberBaseDark, -12.125, 0.06, chgFrontZ, false, false);
  addBox(clothGroup, 'ChangingRooms_FrontBaseMid', 1.1, 0.12, wallT + 0.04, mats.rubberBaseDark, -9.0, 0.06, chgFrontZ, false, false);
  addBox(clothGroup, 'ChangingRooms_FrontStripeW', 2.95, 0.24, wallT + 0.03, mats.cmuWallAccentStripe, -12.125, 1.24, chgFrontZ, false, false);
  addBox(clothGroup, 'ChangingRooms_FrontStripeMid', 1.1, 0.24, wallT + 0.03, mats.cmuWallAccentStripe, -9.0, 1.24, chgFrontZ, false, false);

  // Full-height CMU partition walls forming Changing Room 1 (X = -11.2..-9.0) & Changing Room 2 (X = -9.0..-6.8)
  addBox(clothGroup, 'ChangingRooms_WestSideWall', wallT, ceilY, chgDepth, mats.cmuWall, -11.2, ceilY * 0.5, chgMidZ);
  addBox(clothGroup, 'ChangingRooms_CenterDividerWall', wallT, ceilY, chgDepth, mats.cmuWall, -9.0, ceilY * 0.5, chgMidZ);
  addBox(clothGroup, 'ChangingRooms_CenterDividerBase', wallT + 0.04, 0.12, chgDepth, mats.rubberBaseDark, -9.0, 0.06, chgMidZ, false, false);

  // Build each of the Two Small Inmate Changing Rooms (Doorway frames, overhead signs, stainless bench, folded orange jumpsuit, coat hooks, mirror & privacy curtain)
  const changingRooms: Array<{ idx: number; centerX: number; signMatIdx: number }> = [
    { idx: 1, centerX: -10.1, signMatIdx: 6 },
    { idx: 2, centerX: -7.9, signMatIdx: 7 },
  ];
  changingRooms.forEach(({ idx, centerX, signMatIdx }) => {
    // Heavy steel door frames at Z = -2.20
    addBox(clothGroup, `ChangingRoom_${idx}_DoorJambL`, 0.1, 2.32, 0.3, mats.securitySteelDark, centerX - 0.52, 1.16, chgFrontZ);
    addBox(clothGroup, `ChangingRoom_${idx}_DoorJambR`, 0.1, 2.32, 0.3, mats.securitySteelDark, centerX + 0.52, 1.16, chgFrontZ);
    addBox(clothGroup, `ChangingRoom_${idx}_DoorHeader`, 1.14, 0.1, 0.3, mats.securitySteelDark, centerX, 2.3, chgFrontZ);
    addCornerGuard(clothGroup, `ChangingRoom_${idx}_DoorJambGuardL`, centerX - 0.57, chgFrontZ, 2.3, mats);
    addCornerGuard(clothGroup, `ChangingRoom_${idx}_DoorJambGuardR`, centerX + 0.57, chgFrontZ, 2.3, mats);

    // Overhead Placard above each changing room doorway facing South (+Z) into the Clothing Room: "CHANGING ROOM 1 / 2 · INMATE DRESS-IN BOOTH"
    const chgSign = buildFramedSignPlacard(mats, `ChangingRoom_${idx}_OverheadSign`, 1.12, 0.34, mats.cellNumberMats[signMatIdx]);
    chgSign.position.set(centerX, 2.66, chgFrontZ + 0.14);
    clothGroup.add(chgSign);

    // Chrome curtain rod with bolted wall flanges, chrome sliding rings & weighted pleated institutional privacy curtain
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.04, 10), mats.chromeMirror);
    rod.rotation.z = Math.PI * 0.5;
    rod.position.set(centerX, 2.08, chgFrontZ - 0.04);
    clothGroup.add(rod);
    for (const fx of [centerX - 0.5, centerX + 0.5]) {
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.018, 12), mats.stainlessSteel);
      flange.rotation.z = Math.PI * 0.5;
      flange.position.set(fx, 2.08, chgFrontZ - 0.04);
      clothGroup.add(flange);
    }
    for (let cr = 0; cr < 5; cr++) {
      const rx = centerX - 0.45 + cr * 0.095;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.004, 6, 12), mats.chromeMirror);
      ring.rotation.y = Math.PI * 0.5;
      ring.position.set(rx, 2.08, chgFrontZ - 0.04);
      clothGroup.add(ring);
      const pleat = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.52, 8), mats.showerCurtainVinyl);
      pleat.scale.set(1.0, 1.0, 0.55);
      pleat.position.set(rx, 1.3, chgFrontZ - 0.04 + (cr % 2 === 0 ? 0.008 : -0.008));
      clothGroup.add(pleat);
    }
    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 1.52), mats.showerCurtainVinyl);
    curtain.name = `ChangingRoom_${idx}_PrivacyCurtain`;
    curtain.position.set(centerX - 0.26, 1.3, chgFrontZ - 0.04);
    clothGroup.add(curtain);
    const curtainHem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.46, 8), mats.showerCurtainVinyl);
    curtainHem.rotation.z = Math.PI * 0.5;
    curtainHem.position.set(centerX - 0.26, 0.54, chgFrontZ - 0.04);
    clothGroup.add(curtainHem);

    // Bolted Brushed-Stainless Changing Bench along the rear wall (Z = -4.68) inside each Changing Room
    addBox(clothGroup, `ChangingRoom_${idx}_BenchTop`, 1.56, 0.06, 0.48, mats.stainlessSteel, centerX, 0.45, -4.68);
    const chgBull = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.58, 10), mats.stainlessSteel);
    chgBull.rotation.z = Math.PI * 0.5;
    chgBull.position.set(centerX, 0.45, -4.44);
    clothGroup.add(chgBull);
    for (const ex of [centerX - 0.78, centerX + 0.78]) {
      const endBull = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.48, 10), mats.stainlessSteel);
      endBull.rotation.x = Math.PI * 0.5;
      endBull.position.set(ex, 0.45, -4.68);
      clothGroup.add(endBull);
      const cornerCap = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), mats.chromeMirror);
      cornerCap.position.set(ex, 0.45, -4.44);
      clothGroup.add(cornerCap);
    }
    for (const lx of [centerX - 0.56, centerX + 0.56]) {
      addBox(clothGroup, `ChangingRoom_${idx}_BenchLeg_${lx.toFixed(2)}`, 0.09, 0.42, 0.36, mats.securitySteelDark, lx, 0.21, -4.68);
      addBox(clothGroup, `ChangingRoom_${idx}_BenchFoot_${lx.toFixed(2)}`, 0.16, 0.025, 0.44, mats.securitySteelDark, lx, 0.014, -4.68);
    }
    // AAA Pillowed Folded Inmate Dress-In Uniform Kit (jumpsuit + OCJ tag + thermal tee + rolled socks + sculpted county slides + empty street-clothes bag)
    const uniformKit = buildFoldedUniformKit(mats, `ChangingRoom_${idx}_UniformKit`);
    uniformKit.position.set(centerX, 0.48, -4.68);
    propsGroup.add(uniformKit);

    // Framed Chrome Security Mirror with 4 Torx rivets on East wall + Sculpted Chrome J-Hook Strip & hanging street garment on West wall
    addBox(clothGroup, `ChangingRoom_${idx}_MirrorFrame`, 0.04, 0.72, 0.48, mats.securitySteelDark, centerX + 0.94, 1.52, -3.55);
    addBox(clothGroup, `ChangingRoom_${idx}_MirrorBezelTop`, 0.055, 0.035, 0.48, mats.stainlessSteel, centerX + 0.935, 1.862, -3.55);
    addBox(clothGroup, `ChangingRoom_${idx}_MirrorBezelBot`, 0.055, 0.035, 0.48, mats.stainlessSteel, centerX + 0.935, 1.178, -3.55);
    addBox(clothGroup, `ChangingRoom_${idx}_MirrorBezelN`, 0.055, 0.72, 0.035, mats.stainlessSteel, centerX + 0.935, 1.52, -3.772);
    addBox(clothGroup, `ChangingRoom_${idx}_MirrorBezelS`, 0.055, 0.72, 0.035, mats.stainlessSteel, centerX + 0.935, 1.52, -3.328);
    addBox(clothGroup, `ChangingRoom_${idx}_MirrorFace`, 0.05, 0.64, 0.4, mats.chromeMirror, centerX + 0.93, 1.52, -3.55);
    for (const my of [1.86, 1.18]) {
      for (const mz of [-3.76, -3.34]) {
        const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 8), mats.chromeMirror);
        rivet.rotation.z = Math.PI * 0.5;
        rivet.position.set(centerX + 0.905, my, mz);
        clothGroup.add(rivet);
      }
    }
    addBox(clothGroup, `ChangingRoom_${idx}_HookBoard`, 0.036, 0.1, 0.68, mats.stainlessSteel, centerX - 0.94, 1.58, -3.55);
    for (const hz of [-3.78, -3.55, -3.32]) {
      // Sculpted curved institutional breakaway J-hook with ball tip & escutcheon plate
      addBox(clothGroup, `ChangingRoom_${idx}_HookBase_${hz}`, 0.016, 0.055, 0.036, mats.securitySteelDark, centerX - 0.916, 1.58, hz);
      const hookCurve = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 6, 12, Math.PI * 1.1), mats.chromeMirror);
      hookCurve.rotation.z = Math.PI * 0.85;
      hookCurve.position.set(centerX - 0.892, 1.57, hz);
      clothGroup.add(hookCurve);
      const hookTip = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), mats.chromeMirror);
      hookTip.position.set(centerX - 0.868, 1.585, hz);
      clothGroup.add(hookTip);
    }
    const chgHangingGarment = buildSculptedHangingGarment(
      mats,
      `ChangingRoom_${idx}_HangingStreetShirt`,
      idx === 1 ? mats.civilianDenim : mats.civilianJacketOlive,
      idx === 2,
    );
    chgHangingGarment.position.set(centerX - 0.86, 1.58, -3.55);
    propsGroup.add(chgHangingGarment);
  });

  // --- 6B. UNIFORM SHELVES BEHIND THE COUNTER (WEST WALL X = -13.22) & PROPERTY EXCHANGE COUNTER IN FRONT OF THE SHELVES (X = -11.15) ---
  // AAA Heavy Galvanized County Uniform Shelving Racks stocked with Pillowed Jumpsuits, Trustee Sets, Blankets, Sculpted County Slides & Socks
  const shelfZs = [2.25, 0.25];
  shelfZs.forEach((sz, rIdx) => {
    const rack = buildUniformShelvingRack(mats, `Static_UniformRack_${rIdx + 1}`, rIdx);
    rack.position.set(-13.22, 0, sz);
    clothGroup.add(rack);
  });

  // Wall-mounted 5-Door Brushed Steel Valuables Locker Bank (recessed door frames, piano hinges, brass cam locks & louvers) + Garment Hanging Rod
  addBox(clothGroup, 'Property_ValuablesLockerCase', 1.85, 0.85, 0.32, mats.securitySteelDark, -12.35, 2.45, chgFrontZ + 0.28);
  const valHood = addBox(clothGroup, 'Property_ValuablesSlopedHood', 1.87, 0.04, 0.34, mats.stainlessSteel, -12.35, 2.9, chgFrontZ + 0.28);
  valHood.rotation.x = 0.22;
  const valBotBull = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.87, 10), mats.stainlessSteel);
  valBotBull.rotation.z = Math.PI * 0.5;
  valBotBull.position.set(-12.35, 2.025, chgFrontZ + 0.44);
  clothGroup.add(valBotBull);
  for (const vx of [-13.275, -11.425]) {
    const valCol = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.86, 8), mats.stainlessSteel);
    valCol.position.set(vx, 2.45, chgFrontZ + 0.44);
    clothGroup.add(valCol);
  }
  for (let l = 0; l < 5; l++) {
    const lx = -13.07 + l * 0.36;
    addBox(clothGroup, `ValuablesLocker_DoorFrame_${l + 1}`, 0.335, 0.78, 0.02, mats.cellBarSteel, lx, 2.45, chgFrontZ + 0.444);
    addBox(clothGroup, `ValuablesLocker_Door_${l + 1}`, 0.31, 0.75, 0.026, mats.galvanizedRack, lx, 2.45, chgFrontZ + 0.452);
    // Continuous chrome vertical piano hinge along left side of each valuables locker door
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.72, 8), mats.chromeMirror);
    hinge.position.set(lx - 0.155, 2.45, chgFrontZ + 0.466);
    clothGroup.add(hinge);
    // Recessed chrome pull handle + brass keyed cylinder cam-lock + padlock hasp
    addBox(clothGroup, `ValuablesLocker_Handle_${l + 1}`, 0.024, 0.085, 0.026, mats.chromeMirror, lx + 0.105, 2.45, chgFrontZ + 0.472, false, false);
    const camLock = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 10), mats.brassGold);
    camLock.rotation.x = Math.PI * 0.5;
    camLock.position.set(lx + 0.105, 2.53, chgFrontZ + 0.47);
    clothGroup.add(camLock);
    addBox(clothGroup, `ValuablesLocker_NumTag_${l + 1}`, 0.068, 0.03, 0.01, mats.brassGold, lx, 2.75, chgFrontZ + 0.468, false, false);
    for (const vy of [2.14, 2.18, 2.22, 2.26]) {
      addBox(clothGroup, `ValuablesLocker_Vent_${l + 1}_${vy}`, 0.17, 0.012, 0.012, mats.securitySteelDark, lx, vy, chgFrontZ + 0.468, false, false);
    }
  }
  const hangBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.75, 12), mats.chromeMirror);
  hangBar.rotation.z = Math.PI * 0.5;
  hangBar.position.set(-12.35, 1.78, chgFrontZ + 0.42);
  propsGroup.add(hangBar);
  for (const bx of [-13.15, -11.55]) {
    addBox(propsGroup, `Property_HangBarBracket_${bx}`, 0.056, 0.085, 0.28, mats.stainlessSteel, bx, 1.78, chgFrontZ + 0.28);
    const socketFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.038, 0.024, 12), mats.securitySteelDark);
    socketFlange.rotation.z = Math.PI * 0.5;
    socketFlange.position.set(bx, 1.78, chgFrontZ + 0.42);
    propsGroup.add(socketFlange);
  }
  for (let h = 0; h < 4; h++) {
    const hx = -12.95 + h * 0.4;
    const garmentMat = h % 3 === 0 ? mats.civilianHoodieDark : h % 3 === 1 ? mats.civilianJacketOlive : mats.civilianDenim;
    const sculptedGarment = buildSculptedHangingGarment(mats, `Property_HangingGarment_${h + 1}`, garmentMat, h % 3 === 0);
    sculptedGarment.position.set(hx, 1.78, chgFrontZ + 0.42);
    sculptedGarment.rotation.y = Math.PI * 0.5 + (h % 2 === 0 ? 0.05 : -0.04);
    propsGroup.add(sculptedGarment);
  }

  // Wall-mounted "DRESS-IN & PROPERTY EXCHANGE" sign above the uniform shelves on the West wall + Twin-Head Emergency Light
  const dressSign = buildFramedSignPlacard(mats, 'Property_DressInSign', 1.68, 0.5, mats.dressInSignMat);
  dressSign.position.set(-13.48, 2.74, 1.25);
  dressSign.rotation.y = Math.PI * 0.5;
  clothGroup.add(dressSign);
  const emLightCloth = buildEmergencyExitLamp(mats, 'ClothRoom_EmergencyLamp');
  emLightCloth.position.set(westX - 0.12, 2.92, -0.4);
  emLightCloth.rotation.y = -Math.PI * 0.5;
  clothGroup.add(emLightCloth);

  // LONG STAINLESS-BULLNOSE PROPERTY & CLOTHING EXCHANGE COUNTER RUNNING NORTH-SOUTH (X = -11.15, Z = -1.15..+3.25) RIGHT IN FRONT OF THE UNIFORM SHELVES!
  const counterX = -11.15;
  const counterMidZ = 1.05;
  const counterLenZ = 4.4;
  addBox(clothGroup, 'Property_CounterToeKick', 0.68, 0.1, counterLenZ - 0.16, mats.rubberBaseDark, counterX, 0.05, counterMidZ);
  addBox(clothGroup, 'Property_CounterBase', 0.78, 0.94, counterLenZ - 0.08, mats.securitySteelDark, counterX, 0.55, counterMidZ);
  // Recessed steel cabinet door bays with continuous piano hinges, brass cam locks & bowed chrome pulls along East face
  for (let cb = 0; cb < 4; cb++) {
    const cbZ = -0.58 + cb * 1.08;
    addBox(clothGroup, `Property_CounterDoorFrameE_${cb + 1}`, 0.014, 0.8, 0.97, mats.securitySteelDark, counterX + 0.39, 0.56, cbZ);
    addBox(clothGroup, `Property_CounterDoorE_${cb + 1}`, 0.018, 0.76, 0.93, mats.cellBarSteel, counterX + 0.394, 0.56, cbZ);
    const doorHinge = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.72, 8), mats.chromeMirror);
    doorHinge.position.set(counterX + 0.404, 0.56, cbZ + 0.455);
    clothGroup.add(doorHinge);
    addBox(clothGroup, `Property_CounterPullE_${cb + 1}`, 0.028, 0.13, 0.022, mats.chromeMirror, counterX + 0.412, 0.64, cbZ - 0.36);
    const cabLock = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.018, 10), mats.brassGold);
    cabLock.rotation.z = Math.PI * 0.5;
    cabLock.position.set(counterX + 0.408, 0.78, cbZ - 0.36);
    clothGroup.add(cabLock);
  }
  // Inmate-side brushed stainless tubular foot-rail kick bar on 4 bolted stanchions along East counter face
  const footRail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, counterLenZ - 0.36, 12), mats.stainlessSteel);
  footRail.rotation.x = Math.PI * 0.5;
  footRail.position.set(counterX + 0.48, 0.17, counterMidZ);
  clothGroup.add(footRail);
  for (const fz of [-0.95, 0.38, 1.72, 3.05]) {
    const stanchion = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.17, 8), mats.securitySteelDark);
    stanchion.position.set(counterX + 0.48, 0.085, fz);
    clothGroup.add(stanchion);
    const tieArm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8), mats.stainlessSteel);
    tieArm.rotation.z = Math.PI * 0.5;
    tieArm.position.set(counterX + 0.42, 0.17, fz);
    clothGroup.add(tieArm);
  }
  for (const [cx, cz] of [
    [counterX - 0.39, counterMidZ - (counterLenZ - 0.08) * 0.5],
    [counterX + 0.39, counterMidZ - (counterLenZ - 0.08) * 0.5],
    [counterX - 0.39, counterMidZ + (counterLenZ - 0.08) * 0.5],
    [counterX + 0.39, counterMidZ + (counterLenZ - 0.08) * 0.5],
  ] as const) {
    const cornerGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.94, 8), mats.stainlessSteel);
    cornerGuard.position.set(cx, 0.55, cz);
    clothGroup.add(cornerGuard);
  }
  addBox(clothGroup, 'Property_CounterTop', 0.92, 0.08, counterLenZ, mats.stainlessSteel, counterX, 1.06, counterMidZ);
  for (const cx of [counterX - 0.46, counterX + 0.46]) {
    const propBullnose = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, counterLenZ + 0.02, 12), mats.stainlessSteel);
    propBullnose.rotation.x = Math.PI * 0.5;
    propBullnose.position.set(cx, 1.06, counterMidZ);
    clothGroup.add(propBullnose);
  }
  for (const ez of [counterMidZ - counterLenZ * 0.5, counterMidZ + counterLenZ * 0.5]) {
    const endBull = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.93, 12), mats.stainlessSteel);
    endBull.rotation.z = Math.PI * 0.5;
    endBull.position.set(counterX, 1.06, ez);
    clothGroup.add(endBull);
    for (const cx of [counterX - 0.46, counterX + 0.46]) {
      const cornerCap = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), mats.chromeMirror);
      cornerCap.position.set(cx, 1.06, ez);
      clothGroup.add(cornerCap);
    }
  }
  // Sculpted stainless under-counter support corbels along the East & West overhangs of the Property Counter
  for (const kz of [-0.85, 0.42, 1.68, 2.95]) {
    for (const side of [-1, 1] as const) {
      const corbel = addBox(clothGroup, `Property_CounterCorbel_${kz}_${side}`, 0.12, 0.14, 0.032, mats.stainlessSteel, counterX + side * 0.41, 0.96, kz);
      corbel.rotation.z = -side * 0.32;
    }
  }
  addAoStrip(clothGroup, 'AO_Strip_PropertyCounter', counterX + 0.58, counterMidZ, counterLenZ, 0.62, Math.PI * 0.5, mats.aoStripMat);
  addAoStrip(clothGroup, 'AO_Strip_UniformRacks', -12.56, 1.25, 4.4, 0.64, Math.PI * 0.5, mats.aoStripMat);
  // Ribbed Staff Anti-Fatigue Mat with high-visibility beveled safety yellow border in staff aisle behind the Property Counter
  addBox(clothGroup, 'Property_AntiFatigueMat', 0.78, 0.016, 3.4, mats.rubberBaseDark, -12.08, 0.008, counterMidZ, false, true);
  addBox(clothGroup, 'Property_AntiFatigueBorderE', 0.04, 0.014, 3.4, mats.yellowSafetyLine, -11.71, 0.009, counterMidZ, false, true);
  addBox(clothGroup, 'Property_AntiFatigueBorderW', 0.04, 0.014, 3.4, mats.yellowSafetyLine, -12.45, 0.009, counterMidZ, false, true);

  // AAA Countertop Equipment along the North-South Property Exchange Counter (Y = 1.10)
  const propScale = buildDigitalPropertyScale(mats, 'Property_DigitalScale');
  propScale.position.set(counterX + 0.04, 1.1, -0.78);
  propsGroup.add(propScale);

  const labelPrinter = buildThermalLabelPrinter(mats, 'Property_ThermalLabelPrinter');
  labelPrinter.position.set(counterX - 0.04, 1.1, -0.32);
  propsGroup.add(labelPrinter);

  const heatSealer = buildBagHeatSealer(mats, 'Property_BagHeatSealer');
  heatSealer.position.set(counterX + 0.08, 1.1, 0.18);
  propsGroup.add(heatSealer);

  const supplyBox = buildPropertySupplyBox(mats, 'Property_OpenSupplyCarton');
  supplyBox.position.set(counterX - 0.13, 1.1, 0.68);
  supplyBox.rotation.y = -0.07;
  propsGroup.add(supplyBox);

  const tapeGun = buildTapeDispenserGun(mats, 'Property_TapeDispenserGun');
  tapeGun.position.set(counterX + 0.16, 1.1, -1.03);
  tapeGun.rotation.y = 0.52;
  propsGroup.add(tapeGun);

  // Property Inventory Clipboard & Recessed Stainless Valuables Inspection Dish on inmate side of counter
  const propClip = new THREE.Group();
  propClip.position.set(counterX + 0.22, 1.106, 0.68);
  propClip.rotation.y = -0.26;
  addBox(propClip, 'Property_Clipboard', 0.22, 0.012, 0.31, mats.clipboardWood, 0, 0, 0);
  addBox(propClip, 'Property_ClipboardSheet', 0.19, 0.008, 0.27, mats.paperWhite, 0, 0.009, 0.01, false, false);
  addBox(propClip, 'Property_ClipboardClamp', 0.09, 0.02, 0.036, mats.chromeMirror, 0, 0.015, -0.125, false, false);
  const clipPen = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 8), mats.securitySteelDark);
  clipPen.rotation.z = 1.25;
  clipPen.rotation.y = 0.42;
  clipPen.position.set(0.05, 0.018, 0.03);
  propClip.add(clipPen);
  propsGroup.add(propClip);
  // Brushed stainless valuables inspection dish (for rings, watch, coins & keys during property intake)
  const valDish = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.024, 18), mats.chromeMirror);
  valDish.position.set(counterX + 0.24, 1.112, 0.22);
  propsGroup.add(valDish);
  const valDishInner = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.064, 0.018, 16), mats.stainlessSteel);
  valDishInner.position.set(counterX + 0.24, 1.116, 0.22);
  propsGroup.add(valDishInner);

  // 4 sculpted pillowed heat-sealed clear heavy plastic inmate property bags with barcode claim tags lined up along the Counter
  for (let pb = 0; pb < 4; pb++) {
    const pz = 1.22 + pb * 0.54;
    const bag = buildSculptedPropertyBag(mats, `Property_Bag_${pb + 1}`, pb % 2 === 0 ? mats.civilianDenim : mats.civilianHoodieDark);
    bag.position.set(counterX + (pb % 2 === 0 ? -0.02 : 0.02), 1.1, pz);
    bag.rotation.y = (pb % 2 === 0 ? 0.06 : -0.05);
    propsGroup.add(bag);
  }

  // AAA Hollow Rolling Correctional Soiled-Laundry Hamper Cart with Swivel Casters, Push-Handle & Heaped Soiled Jumpsuits
  const laundryCart = buildRollingLaundryCart(mats, 'DressIn_RollingLaundryCart');
  laundryCart.position.set(-12.35, 0, 4.15);
  laundryCart.rotation.y = 0.18;
  propsGroup.add(laundryCart);

  // AAA 3-Tier Chrome Tubular Rolling Detainee Property Tote Rack along East Wall of Clothing Room stocked with Barcode-Tagged Totes
  const toteRackX = -7.38;
  const toteRackZ = -0.65;
  for (const tx of [-0.26, 0.26]) {
    for (const tz of [-0.68, 0.68]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.72, 10), mats.chromeMirror);
      post.position.set(toteRackX + tx, 0.92, toteRackZ + tz);
      post.castShadow = true;
      clothGroup.add(post);
      // Swivel caster assembly + corner rubber donut bumper
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.026, 10), mats.rubberBaseDark);
      wheel.rotation.z = Math.PI * 0.5;
      wheel.position.set(toteRackX + tx, 0.034, toteRackZ + tz);
      clothGroup.add(wheel);
      addBox(clothGroup, `ToteRack_CasterFork_${tx}_${tz}`, 0.036, 0.052, 0.038, mats.stainlessSteel, toteRackX + tx, 0.056, toteRackZ + tz);
      const donut = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.012, 6, 12), mats.rubberBaseDark);
      donut.rotation.x = Math.PI * 0.5;
      donut.position.set(toteRackX + tx, 0.1, toteRackZ + tz);
      clothGroup.add(donut);
    }
  }
  // Top chrome push-handle crossbars on North & South ends of the rolling tote rack
  for (const tz of [-0.68, 0.68]) {
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.54, 10), mats.chromeMirror);
    topBar.rotation.z = Math.PI * 0.5;
    topBar.position.set(toteRackX, 1.78, toteRackZ + tz);
    clothGroup.add(topBar);
  }
  for (const [sIdx, sy] of [
    [0, 0.22],
    [1, 0.86],
    [2, 1.48],
  ] as const) {
    addBox(clothGroup, `ToteRack_Shelf_${sIdx}`, 0.56, 0.032, 1.42, mats.galvanizedRack, toteRackX, sy, toteRackZ);
    for (const sx of [-0.28, 0.28]) {
      const shelfLip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.42, 8), mats.chromeMirror);
      shelfLip.rotation.x = Math.PI * 0.5;
      shelfLip.position.set(toteRackX + sx, sy, toteRackZ);
      clothGroup.add(shelfLip);
    }
    // Tubular chrome end retaining guard rails so totes cannot slide off during cart transport
    for (const ez of [-0.68, 0.68]) {
      const endGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.52, 8), mats.chromeMirror);
      endGuard.rotation.z = Math.PI * 0.5;
      endGuard.position.set(toteRackX, sy + 0.09, toteRackZ + ez);
      clothGroup.add(endGuard);
    }
    for (const bz of [-0.36, 0.36]) {
      const toteBin = buildSculptedPropertyToteBin(mats, `ToteBin_${sIdx}_${bz}`);
      toteBin.position.set(toteRackX, sy + 0.018, toteRackZ + bz);
      propsGroup.add(toteBin);
    }
  }
  addAoStrip(clothGroup, 'AO_Strip_ToteRack', toteRackX - 0.18, toteRackZ, 1.56, 0.68, Math.PI * 0.5, mats.aoStripMat);

  interiorRoot.add(clothGroup);

  // ===================== 7. INSTITUTIONAL INTAKE BATHROOM (NW CORNER, X = -13.6..-6.8, Z = -11.58..-5.20) =====================
  const bathGroup = new THREE.Group();
  bathGroup.name = 'Static_Interior_IntakeBathroom';

  // Glazed 4x4 ceramic wall tile wainscot lining West, North & East walls north of Z = -5.20 + stainless top bullnose cap trim
  addBox(bathGroup, 'Bath_WestTileWall', 0.08, 2.18, 6.2, mats.bathWallTile, -13.52, 1.09, -8.4);
  addBox(bathGroup, 'Bath_NorthTileWall', 6.6, 2.18, 0.08, mats.bathWallTile, -10.2, 1.09, -11.52);
  addBox(bathGroup, 'Bath_EastTileWall', 0.08, 2.18, 4.4, mats.bathWallTile, -6.96, 1.09, -9.3);
  addBox(bathGroup, 'Bath_WestTileCap', 0.1, 0.04, 6.2, mats.stainlessSteel, -13.52, 2.19, -8.4, false, false);
  addBox(bathGroup, 'Bath_NorthTileCap', 6.6, 0.04, 0.1, mats.stainlessSteel, -10.2, 2.19, -11.52, false, false);
  addBox(bathGroup, 'Bath_EastTileCap', 0.1, 0.04, 4.4, mats.stainlessSteel, -6.96, 2.19, -9.3, false, false);

  // Soft AO Contact Grounding Strips lining Bathroom wet-tile wall edges
  addAoStrip(bathGroup, 'AO_Bath_WestWall', -13.14, -8.4, 6.1, 0.68, Math.PI * 0.5, mats.aoStripMat, 0.027);
  addAoStrip(bathGroup, 'AO_Bath_NorthWall', -10.2, -11.14, 6.4, 0.68, 0, mats.aoStripMat, 0.027);
  addAoStrip(bathGroup, 'AO_Bath_EastWall', -7.34, -9.3, 4.2, 0.68, -Math.PI * 0.5, mats.aoStripMat, 0.027);

  // 3 AAA Sculpted Acorn Stainless Prison Combi Toilets along West wall (north of Z = -5.20) + stainless dividers + ADA Grab Bars
  const toiletZs = [-6.2, -8.1, -10.0];
  toiletZs.forEach((tz, idx) => {
    const toilet = buildPrisonCombiUnit(mats, `Bath_StainlessToilet_${idx + 1}`);
    toilet.position.set(-13.25, 0, tz);
    toilet.rotation.y = Math.PI * 0.5;
    bathGroup.add(toilet);

    if (idx < 2) {
      addBox(bathGroup, `Bath_StallPartition_${idx + 1}`, 1.32, 1.24, 0.036, mats.stainlessSteel, -12.82, 0.98, tz - 0.95);
      const stallTopBull = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.34, 10), mats.stainlessSteel);
      stallTopBull.rotation.z = Math.PI * 0.5;
      stallTopBull.position.set(-12.82, 1.6, tz - 0.95);
      bathGroup.add(stallTopBull);
      const stallLeadBull = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.62, 10), mats.stainlessSteel);
      stallLeadBull.position.set(-12.16, 0.81, tz - 0.95);
      bathGroup.add(stallLeadBull);
      const stallCorner = new THREE.Mesh(new THREE.SphereGeometry(0.027, 8, 8), mats.chromeMirror);
      stallCorner.position.set(-12.16, 1.61, tz - 0.95);
      bathGroup.add(stallCorner);
      addBox(bathGroup, `Bath_StallShoe_${idx + 1}`, 0.09, 0.04, 0.09, mats.chromeMirror, -12.16, 0.035, tz - 0.95);
      for (const by of [0.54, 1.42]) {
        addBox(bathGroup, `Bath_StallWallBracket_${idx + 1}_${by}`, 0.06, 0.08, 0.065, mats.chromeMirror, -13.46, by, tz - 0.95);
      }
    }
    if (idx === 2) {
      const grabN = buildAdaGrabBar(mats, 'Bath_ADAGrabBar_North', 1.05);
      grabN.position.set(-12.75, 0.86, -11.46);
      bathGroup.add(grabN);
    } else if (idx === 0) {
      const grabDiv = buildAdaGrabBar(mats, 'Bath_ADAGrabBar_Stall1', 0.92);
      grabDiv.position.set(-12.75, 0.86, -7.1);
      bathGroup.add(grabDiv);
    }
  });

  // AAA Stainless Wall Urinal with Chrome Sloan Flushometer Valve + Privacy Screen + Emergency Lamp on North Wall
  const urinal = buildStainlessUrinal(mats, 'Bath_StainlessUrinal');
  urinal.position.set(-10.1, 0, -11.46);
  bathGroup.add(urinal);
  addBox(bathGroup, 'Bath_UrinalPrivacyScreen', 0.036, 1.24, 0.58, mats.stainlessSteel, -10.68, 1.04, -11.17);
  const urinalTopBull = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.59, 10), mats.stainlessSteel);
  urinalTopBull.rotation.x = Math.PI * 0.5;
  urinalTopBull.position.set(-10.68, 1.66, -11.17);
  bathGroup.add(urinalTopBull);
  const urinalLeadBull = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.24, 10), mats.stainlessSteel);
  urinalLeadBull.position.set(-10.68, 1.04, -10.88);
  bathGroup.add(urinalLeadBull);
  const urinalCorner = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), mats.chromeMirror);
  urinalCorner.position.set(-10.68, 1.66, -10.88);
  bathGroup.add(urinalCorner);

  const emLightBath = buildEmergencyExitLamp(mats, 'Bath_EmergencyLamp');
  emLightBath.position.set(-8.5, 2.86, -11.46);
  bathGroup.add(emLightBath);

  // 3 AAA Institutional Stainless Lavatory Sinks + Push-Button Faucets + Soap Dispensers + Framed Chrome Security Mirrors
  const sinkZs = [-7.8, -9.1, -10.4];
  sinkZs.forEach((sz, idx) => {
    const sink = buildLavatorySinkUnit(mats, `Bath_LavatorySink_${idx + 1}`);
    sink.position.set(-7.0, 0, sz);
    sink.rotation.y = -Math.PI * 0.5;
    bathGroup.add(sink);

    addBox(bathGroup, `Bath_SteelMirrorFrame_${idx + 1}`, 0.032, 0.72, 0.5, mats.securitySteelDark, -7.016, 1.58, sz);
    addBox(bathGroup, `Bath_SteelMirrorBezelTop_${idx + 1}`, 0.038, 0.022, 0.5, mats.stainlessSteel, -7.022, 1.929, sz);
    addBox(bathGroup, `Bath_SteelMirrorBezelBot_${idx + 1}`, 0.038, 0.022, 0.5, mats.stainlessSteel, -7.022, 1.231, sz);
    addBox(bathGroup, `Bath_SteelMirrorBezelN_${idx + 1}`, 0.038, 0.72, 0.022, mats.stainlessSteel, -7.022, 1.58, sz - 0.239);
    addBox(bathGroup, `Bath_SteelMirrorBezelS_${idx + 1}`, 0.038, 0.72, 0.022, mats.stainlessSteel, -7.022, 1.58, sz + 0.239);
    addBox(bathGroup, `Bath_SteelMirrorFace_${idx + 1}`, 0.036, 0.66, 0.44, mats.chromeMirror, -7.028, 1.58, sz);
  });

  // Institutional Enamel "WASH HANDS THOROUGHLY" signs above East sinks & on North tile wall
  const washSign = buildFramedSignPlacard(mats, 'Bath_WashHandsSign', 1.52, 0.44, mats.washHandsSignMat);
  washSign.position.set(-7.01, 2.46, -9.1);
  washSign.rotation.y = -Math.PI * 0.5;
  bathGroup.add(washSign);

  const washSignN = buildFramedSignPlacard(mats, 'Bath_WashHandsSignNorth', 1.32, 0.4, mats.washHandsSignMat);
  washSignN.position.set(-8.45, 1.62, -11.46);
  bathGroup.add(washSignN);

  // Propped-open heavy steel restroom entry door leaf with stainless kickplate at NW doorway (Z = -6.2)
  const bathDoor = new THREE.Group();
  bathDoor.name = 'Dynamic_Door_IntakeBathroom';
  bathDoor.position.set(-7.42, 0, -5.56);
  addBox(bathDoor, 'BathDoor_Leaf', 1.12, 2.22, 0.08, mats.cellBarSteel, 0, 1.11, 0);
  addBox(bathDoor, 'BathDoor_KickPlate', 1.08, 0.34, 0.09, mats.stainlessSteel, 0, 0.18, 0);
  addBox(bathDoor, 'BathDoor_PushPlate', 0.16, 0.38, 0.09, mats.stainlessSteel, -0.36, 1.08, 0);
  bathGroup.add(bathDoor);

  // Sculpted Recessed Paper Towel Dispenser (with paper sheet hanging out), High-Speed XLERATOR Hand Dryer & Rounded-Corner Stainless Waste Bin
  addBox(bathGroup, 'Bath_PaperTowelBezel', 0.06, 0.48, 0.34, mats.securitySteelDark, -7.01, 1.44, -7.02);
  addBox(bathGroup, 'Bath_PaperTowelDispenser', 0.16, 0.42, 0.3, mats.stainlessSteel, -7.08, 1.44, -7.02);
  for (const dz of [-7.17, -6.87]) {
    const ptCol = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8), mats.stainlessSteel);
    ptCol.position.set(-7.16, 1.44, dz);
    bathGroup.add(ptCol);
  }
  addBox(bathGroup, 'Bath_PaperTowelSheet', 0.12, 0.08, 0.22, mats.paperWhite, -7.11, 1.2, -7.02);
  addBox(bathGroup, 'Bath_HandDryer', 0.2, 0.24, 0.28, mats.stainlessSteel, -7.1, 0.98, -7.02);
  const dryerTopBull = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.28, 10), mats.stainlessSteel);
  dryerTopBull.rotation.x = Math.PI * 0.5;
  dryerTopBull.position.set(-7.2, 1.1, -7.02);
  bathGroup.add(dryerTopBull);
  const dryerNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.07, 12), mats.chromeMirror);
  dryerNozzle.rotation.z = -0.45;
  dryerNozzle.position.set(-7.19, 0.87, -7.02);
  bathGroup.add(dryerNozzle);
  addBox(bathGroup, 'Bath_HandDryerLED', 0.015, 0.02, 0.04, mats.ledGreenEmissive, -7.202, 0.94, -7.02, false, false);
  const bathTrash = buildInstitutionalTrashReceptacle(mats, 'Bath_TrashBin', 0.34, 0.62, 0.34);
  bathTrash.position.set(-7.22, 0, -7.02);
  bathTrash.rotation.y = -Math.PI * 0.5;
  bathGroup.add(bathTrash);
  addBox(bathGroup, 'Bath_FloorDrain', 0.28, 0.015, 0.28, mats.stainlessSteel, -9.8, 0.028, -8.4, false, true);

  interiorRoot.add(bathGroup);

  // ===================== 8. ACOUSTIC CEILING GRID, CAGED PRISMATIC TROFFERS & OVERHEAD MEP =====================
  addBox(ceilingGroup, 'Ceiling_DropGridPlane', W, 0.14, D, mats.ceilingGrid, 0, ceilY + 0.07, midZ, false, true);

  // Recessed caged fluorescent troffers aligned 1:1 to every Unity 6 Baked Area Light Anchor!
  const anchors = buildOaklandJailLightAnchors({ fluorescentIntensity: 1.0 });
  const areaAnchors = anchors.filter((a) => a.kind === 'Area');
  areaAnchors.forEach((a, idx) => {
    const [ax, ay, az] = a.position;
    const sw = a.areaSize?.[0] ?? 1.2;
    const sd = a.areaSize?.[1] ?? 0.55;
    addBox(ceilingGroup, `Troffer_OuterBezel_${idx + 1}`, sw + 0.16, 0.07, sd + 0.16, mats.securitySteelDark, ax, ceilY - 0.02, az, false, false);
    addBox(ceilingGroup, `Troffer_InnerTrim_${idx + 1}`, sw + 0.08, 0.055, sd + 0.08, mats.stainlessSteel, ax, ceilY - 0.026, az, false, false);
    addBox(ceilingGroup, `LightFixture_Emissive_Troffer_${idx + 1}`, sw, 0.035, sd, mats.fluorescentEmissive, ax, ay + 0.08, az, false, false);
    for (const bx of [-sw * 0.25, 0, sw * 0.25]) {
      addBox(ceilingGroup, `Troffer_LouverBaffle_${idx + 1}_${bx.toFixed(2)}`, 0.018, 0.04, sd + 0.02, mats.stainlessSteel, ax + bx, ceilY - 0.035, az, false, false);
    }
  });

  // Overhead Institutional MEP: Main East-West galvanized HVAC trunk tucked cleanly against ceiling above Booking Hall
  addBox(ceilingGroup, 'MEP_HVAC_MainTrunk', 18.5, 0.16, 0.62, mats.hvacDuctMetal, 1.4, ceilY - 0.08, 0.35, false, false);
  for (let dx = -6; dx <= 8; dx += 3.5) {
    addBox(ceilingGroup, `MEP_HVAC_Collar_${dx}`, 0.06, 0.2, 0.68, mats.securitySteelDark, dx, ceilY - 0.08, 0.35, false, false);
    for (const hz of [0.35 - 0.35, 0.35 + 0.35]) {
      const hangerRod = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.18, 6), mats.galvanizedRack);
      hangerRod.position.set(dx, ceilY - 0.07, hz);
      ceilingGroup.add(hangerRod);
    }
  }
  // Recessed square louvered HVAC ceiling supply diffusers
  for (const [vx, vz] of [
    [-1.4, -0.4],
    [3.2, 2.2],
    [-10.2, 0.6],
    [-10.2, -7.4],
    [-0.2, -6.4],
  ]) {
    addBox(ceilingGroup, `MEP_AirDiffuserFrame_${vx}_${vz}`, 0.58, 0.04, 0.58, mats.uniformWhite, vx, ceilY - 0.02, vz, false, false);
    addBox(ceilingGroup, `MEP_AirDiffuserCore_${vx}_${vz}`, 0.44, 0.045, 0.44, mats.securitySteelDark, vx, ceilY - 0.024, vz, false, false);
  }

  // Red Steel Fire Sprinkler Main Pipes + Chrome Sprinkler Heads (cleanly offset past diffusers & CCTV domes!)
  const pipeGeoEW = new THREE.CylinderGeometry(0.032, 0.032, 16.5, 8);
  pipeGeoEW.rotateZ(Math.PI * 0.5);
  for (const pz of [-2.55, 3.25]) {
    const mainPipe = new THREE.Mesh(pipeGeoEW, mats.firePipeRed);
    mainPipe.name = `MEP_FireSprinklerPipe_Hall_${pz}`;
    mainPipe.position.set(0.8, ceilY - 0.08, pz);
    ceilingGroup.add(mainPipe);
    for (let sx = -5; sx <= 7; sx += 4) {
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.07, 8), mats.chromeMirror);
      head.position.set(sx, ceilY - 0.12, pz);
      ceilingGroup.add(head);
    }
  }
  const pipeGeoWestNS = new THREE.CylinderGeometry(0.032, 0.032, 18.5, 8);
  pipeGeoWestNS.rotateX(Math.PI * 0.5);
  const westPipe = new THREE.Mesh(pipeGeoWestNS, mats.firePipeRed);
  westPipe.name = 'MEP_FireSprinklerPipe_WestWing';
  westPipe.position.set(-11.2, ceilY - 0.08, -0.5);
  ceilingGroup.add(westPipe);
  for (let sz = -8; sz <= 6; sz += 4) {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.07, 8), mats.chromeMirror);
    head.position.set(-11.2, ceilY - 0.12, sz);
    ceilingGroup.add(head);
  }

  // Steel EMT Security Conduit Pipe running above South Cell Bar Line feeding Lockboxes & CCTV
  const emtGeo = new THREE.CylinderGeometry(0.018, 0.018, 15.2, 8);
  emtGeo.rotateZ(Math.PI * 0.5);
  const emtRun = new THREE.Mesh(emtGeo, mats.galvanizedRack);
  emtRun.name = 'MEP_SecurityEMTConduit_Cells';
  emtRun.position.set(0.8, ceilY - 0.06, cellFrontZ - 0.18);
  ceilingGroup.add(emtRun);

  interiorRoot.add(ceilingGroup);
  interiorRoot.add(propsGroup);

  return {
    interiorRoot,
    ceilingGroup,
    southWallGroup,
    inmatesGroup,
    propsGroup,
    slidingCellDoors,
  };
}
