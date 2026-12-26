import * as THREE from 'three';
import { JAIL_DIMS } from './oaklandJailSpecs';
import { OaklandJailMaterials } from './oaklandJailMaterials';

export interface JailExteriorHandles {
  exteriorRoot: THREE.Group;
  roofGroup: THREE.Group;
  frontWallGroup: THREE.Group;
  contextGroup: THREE.Group;
}

function applyWorldBoxUVs(
  geo: THREE.BoxGeometry,
  w: number,
  h: number,
  d: number,
  metersPerU: number,
  metersPerV: number,
): void {
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    const faceIdx = Math.floor(i / 4);
    let uScale = w / metersPerU;
    let vScale = h / metersPerV;
    if (faceIdx < 2) {
      // +X / -X faces: width = d, height = h
      uScale = d / metersPerU;
      vScale = h / metersPerV;
    } else if (faceIdx < 4) {
      // +Y / -Y faces: width = w, depth = d
      uScale = w / metersPerU;
      vScale = d / metersPerV;
    }
    uv.setXY(i, uv.getX(i) * uScale, uv.getY(i) * vScale);
  }
  uv.needsUpdate = true;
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
  if (mat.name === 'OCJail_Pontiac_1973Brick') {
    applyWorldBoxUVs(geo, w, h, d, 1.65, 1.08);
  } else if (mat.name === 'OCJail_Precast_Concrete') {
    if (name === 'Telegraph_ConcreteApron') {
      applyWorldBoxUVs(geo, w, h, d, 3.6, 3.6);
    } else {
      applyWorldBoxUVs(geo, w, h, d, 2.4, 1.2);
    }
  } else if (mat.name === 'OCJail_Telegraph_Asphalt') {
    applyWorldBoxUVs(geo, w, h, d, 5.5, 5.5);
  } else if (mat.name === 'OCJail_Galvanized_Shelving') {
    applyWorldBoxUVs(geo, w, h, d, 1.6, 1.6);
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
 * Builds the 1973 institutional exterior shell of the Oakland County Main Jail 1st Floor Intake
 * (1201 N. Telegraph Rd., Pontiac, MI):
 * - EAST SIDE Entrance Elevation (X = +14.0): Enclosed vehicular Sally Port roll-up gate, yellow
 *   bollards, officer/arrestee walk-in steel security door, precast canopy overhang, official
 *   Sheriff's Office signage, amber sodium security wall-packs & Telegraph Rd concrete drive apron.
 * - SOUTH Holding-Wing Facade (Z = +12.0, cutaway-able for dollhouse view): 1973 buff-brown brick
 *   masonry with high barred institutional clerestory slit windows & precast architectural banding.
 */
export function buildOaklandJailExterior(mats: OaklandJailMaterials): JailExteriorHandles {
  const exteriorRoot = new THREE.Group();
  exteriorRoot.name = 'Static_Exterior_OaklandJailShell';

  const W = JAIL_DIMS.width;
  const halfW = JAIL_DIMS.halfWidth;
  const D = JAIL_DIMS.depth;
  const southZ = JAIL_DIMS.southWallZ;
  const northZ = JAIL_DIMS.northWallZ;
  const midZ = (northZ + southZ) * 0.5;
  const wallT = JAIL_DIMS.extWallT;
  const H = JAIL_DIMS.parapetY;

  // ===================== 1. SOUTH HOLDING-WING BRICK FACADE (CUTAWAY-ABLE FOR DOLLHOUSE PLAN) =====================
  const frontWallGroup = new THREE.Group();
  frontWallGroup.name = 'Static_Exterior_SouthHoldingFacade';

  addBox(frontWallGroup, 'ExtSouth_FullBrickWall', W + wallT, H, wallT, mats.pontiacBrick, 0, H * 0.5, southZ);
  addBox(frontWallGroup, 'ExtSouth_PrecastBasePlinth', W + 0.2, 0.65, wallT + 0.12, mats.precastConcrete, 0, 0.325, southZ + 0.04);
  addBox(frontWallGroup, 'ExtSouth_PrecastFasciaBand', W + 0.36, 0.58, wallT + 0.24, mats.precastConcrete, 0, H - 0.26, southZ + 0.08);

  // High barred institutional holding-tank clerestory slit windows along South wall
  for (const wx of [-10.2, -2.65, 1.05, 6.85, 11.8]) {
    addBox(frontWallGroup, `ExtSouth_WinFrame_${wx}`, 2.4, 0.88, 0.46, mats.precastConcrete, wx, 2.95, southZ + 0.02);
    addBox(frontWallGroup, `ExtSouth_WinDark_${wx}`, 2.1, 0.62, 0.1, mats.securitySteelDark, wx, 2.95, southZ + 0.16);
    addBox(frontWallGroup, `ExtSouth_WinGlass_${wx}`, 2.1, 0.62, 0.05, mats.ballisticGlass, wx, 2.95, southZ + 0.22, false, false);
    for (let b = -3; b <= 3; b++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.64, 6), mats.securitySteelDark);
      bar.position.set(wx + b * 0.28, 2.95, southZ + 0.24);
      frontWallGroup.add(bar);
    }
  }
  exteriorRoot.add(frontWallGroup);

  // ===================== 2. EAST SIDE SALLY PORT & WALK-IN ENTRANCE FACADE (X = +14.0) =====================
  const perimeterGroup = new THREE.Group();
  perimeterGroup.name = 'Static_Exterior_PerimeterAndEastEntrance';

  // Solid West & North Brick Walls + Precast Coping
  addBox(perimeterGroup, 'ExtWest_BrickWall', wallT, H, D, mats.pontiacBrick, -halfW, H * 0.5, midZ);
  addBox(perimeterGroup, 'ExtNorth_BrickWall', W + wallT, H, wallT, mats.pontiacBrick, 0, H * 0.5, northZ);
  addBox(perimeterGroup, 'ExtWest_Coping', wallT + 0.22, 0.42, D + 0.2, mats.precastConcrete, -halfW, H - 0.18, midZ);
  addBox(perimeterGroup, 'ExtNorth_Coping', W + 0.4, 0.42, wallT + 0.22, mats.precastConcrete, 0, H - 0.18, northZ);

  // East Elevation Brick Segments framing the East Side Walk-In Security Door (Z = +0.4) & Vehicular Sally Port Gate (Z = +5.1)
  // North brick runs Z = -12.0..-0.34 (length 11.66, center -6.17) flush to Walk-In Door jamb
  addBox(perimeterGroup, 'ExtEast_NorthBrickWall', wallT, H, 11.66, mats.pontiacBrick, halfW, H * 0.5, -6.17);
  // South brick runs Z = +7.54..southZ (length southZ - 7.54, center (7.54 + southZ) * 0.5) flush to Sally Port Gate jamb
  const southBrickLen = southZ - 7.54;
  addBox(perimeterGroup, 'ExtEast_SouthBrickWall', wallT, H, southBrickLen, mats.pontiacBrick, halfW, H * 0.5, (7.54 + southZ) * 0.5);
  // Continuous top brick header above both openings (Z = -0.6..+7.8, Y = 3.45..4.8)
  addBox(perimeterGroup, 'ExtEast_EntryHeaderBrick', wallT, 1.35, 8.4, mats.pontiacBrick, halfW, H - 0.675, 3.6);
  // Brick infill pier between Walk-In Door (Z = +1.14) and Roll-Up Gate (Z = +2.66)
  addBox(perimeterGroup, 'ExtEast_DoorMidPier', wallT, 3.5, 1.54, mats.pontiacBrick, halfW, 1.75, 1.9);
  // Brick header infill directly above Walk-In Door (Z = -0.4..+1.2, Y = 2.35..3.55)
  addBox(perimeterGroup, 'ExtEast_DoorHeaderInfill', wallT, 1.2, 1.64, mats.pontiacBrick, halfW, 2.95, 0.4);

  // Precast horizontal fascia band, base plinth & East Side Sally Port concrete canopy overhang with crisp steel drip-edge flashing
  addBox(perimeterGroup, 'ExtEast_PrecastFasciaBand', wallT + 0.24, 0.58, D + 0.32, mats.precastConcrete, halfW + 0.08, H - 0.26, midZ);
  addBox(perimeterGroup, 'ExtEast_CanopyOverhang', 1.95, 0.32, 10.8, mats.precastConcrete, halfW + 0.88, 3.68, 3.0);
  addBox(perimeterGroup, 'ExtEast_CanopyFasciaTrim', 2.01, 0.07, 10.86, mats.securitySteelDark, halfW + 0.89, 3.82, 3.0, false, false);

  // Heavy Overhead Steel Sally Port Vehicular Roll-Up Gate on East Side (Z = +2.7..+7.5)
  addBox(perimeterGroup, 'SallyPort_GateFrameN', 0.52, 3.5, 0.28, mats.securitySteelDark, halfW, 1.75, 2.65);
  addBox(perimeterGroup, 'SallyPort_GateFrameS', 0.52, 3.5, 0.28, mats.securitySteelDark, halfW, 1.75, 7.55);
  addBox(perimeterGroup, 'SallyPort_RollupDoor', 0.14, 3.35, 4.85, mats.galvanizedRack, halfW - 0.05, 1.68, 5.1);
  addBox(perimeterGroup, 'SallyPort_BottomWeatherSeal', 0.17, 0.07, 4.86, mats.securitySteelDark, halfW - 0.04, 0.035, 5.1, false, false);
  for (let sy = 0.45; sy <= 3.15; sy += 0.38) {
    addBox(perimeterGroup, `SallyPort_Slat_${sy.toFixed(1)}`, 0.18, 0.045, 4.86, mats.securitySteelDark, halfW - 0.02, sy, 5.1);
  }
  // Yellow safety bollards protecting East Sally Port jambs (domed caps + dark reflective collar bands)
  for (const bz of [2.42, 7.78]) {
    const label = bz < 5 ? 'N' : 'S';
    const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.98, 12), mats.yellowSafetyLine);
    bol.name = `SallyPort_Bollard_${label}`;
    bol.position.set(halfW + 0.72, 0.49, bz);
    bol.castShadow = true;
    perimeterGroup.add(bol);

    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
      mats.yellowSafetyLine,
    );
    cap.position.set(halfW + 0.72, 0.98, bz);
    perimeterGroup.add(cap);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.113, 0.113, 0.11, 12), mats.securitySteelDark);
    collar.position.set(halfW + 0.72, 0.82, bz);
    perimeterGroup.add(collar);
  }

  // East Side Walk-In Deputy & Arrestee Steel Security Door (Z = +0.4)
  addBox(perimeterGroup, 'ExtEast_WalkInDoorFrame', 0.48, 2.38, 1.52, mats.securitySteelDark, halfW, 1.19, 0.4);
  addBox(perimeterGroup, 'ExtEast_WalkInSteelDoor', 0.12, 2.22, 1.24, mats.cellBarSteel, halfW + 0.06, 1.12, 0.4);
  addBox(perimeterGroup, 'ExtEast_WalkInThreshold', 0.54, 0.03, 1.48, mats.stainlessSteel, halfW + 0.04, 0.015, 0.4, false, true);
  addBox(perimeterGroup, 'ExtEast_WalkInVisionFrame', 0.14, 0.72, 0.34, mats.securitySteelDark, halfW + 0.068, 1.56, 0.4, false, false);
  addBox(perimeterGroup, 'ExtEast_WalkInVisionGlass', 0.15, 0.65, 0.28, mats.ballisticGlass, halfW + 0.075, 1.56, 0.4, false, false);
  addBox(perimeterGroup, 'ExtEast_WalkInPushPlate', 0.04, 0.32, 0.1, mats.stainlessSteel, halfW + 0.14, 1.04, 0.84, false, false);
  addBox(perimeterGroup, 'ExtEast_WalkInPullHandle', 0.08, 0.22, 0.03, mats.stainlessSteel, halfW + 0.16, 1.04, 0.84, false, false);
  addBox(perimeterGroup, 'ExtEast_WalkInIntercom', 0.08, 0.28, 0.18, mats.stainlessSteel, halfW + 0.24, 1.32, 1.48, false, false);

  // Official Oakland County Sheriff's Office Main Jail Intake Sign mounted on East Side Entrance Canopy
  addBox(perimeterGroup, 'ExtEast_MainSignBacking', 0.14, 1.38, 6.8, mats.securitySteelDark, halfW + 1.04, 4.18, 3.0);
  const extSign = new THREE.Mesh(new THREE.PlaneGeometry(6.55, 1.24), mats.exteriorSignMat);
  extSign.name = 'ExtEast_MainSignGraphic';
  extSign.position.set(halfW + 1.12, 4.18, 3.0);
  extSign.rotation.y = Math.PI * 0.5;
  perimeterGroup.add(extSign);

  // Exterior Amber Sodium Security Wall-Pack Fixtures with angled cutoff hoods along East Side Entrance
  for (const lz of [-4.0, 2.2, 8.4]) {
    addBox(perimeterGroup, `ExtWallPack_Housing_${lz}`, 0.26, 0.28, 0.42, mats.securitySteelDark, halfW + 0.34, 3.85, lz);
    addBox(perimeterGroup, `ExtWallPack_Hood_${lz}`, 0.3, 0.05, 0.46, mats.securitySteelDark, halfW + 0.38, 4.0, lz, false, false);
    addBox(perimeterGroup, `LightFixture_Emissive_WallPack_${lz}`, 0.12, 0.18, 0.34, mats.amberWallPackEmissive, halfW + 0.46, 3.82, lz, false, false);
  }

  // Precast concrete structural pilasters along West & North facades
  for (let z = -8; z <= 12; z += 4) {
    addBox(perimeterGroup, `ExtWest_Pilaster_${z}`, 0.28, H - 0.2, 0.62, mats.precastConcrete, -(halfW + 0.14), H * 0.5, z);
  }
  exteriorRoot.add(perimeterGroup);

  // ===================== 3. INSTITUTIONAL FLAT ROOF & HVAC (CUTAWAY-ABLE) =====================
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Static_Exterior_RoofDeck';
  addBox(roofGroup, 'ExtRoof_ConcreteSlab', W - 0.3, 0.36, D - 0.3, mats.asphaltLot, 0, JAIL_DIMS.roofSlabY + 0.18, midZ);
  for (const [hx, sideLabel] of [
    [-6.8, 'West'],
    [6.8, 'East'],
  ] as const) {
    addBox(roofGroup, `ExtRoof_HVAC_${sideLabel}Curb`, 3.52, 0.22, 2.52, mats.securitySteelDark, hx, JAIL_DIMS.roofSlabY + 0.46, -3.5);
    addBox(roofGroup, `ExtRoof_HVAC_${sideLabel}`, 3.4, 1.25, 2.4, mats.galvanizedRack, hx, JAIL_DIMS.roofSlabY + 1.18, -3.5);
    addBox(roofGroup, `ExtRoof_HVAC_${sideLabel}TopCap`, 3.46, 0.06, 2.46, mats.securitySteelDark, hx, JAIL_DIMS.roofSlabY + 1.82, -3.5, false, false);
    addBox(roofGroup, `ExtRoof_HVAC_${sideLabel}Louver`, 1.4, 0.68, 0.06, mats.securitySteelDark, hx + 0.5, JAIL_DIMS.roofSlabY + 1.15, -2.29, false, false);
  }
  addBox(roofGroup, 'ExtRoof_ExhaustFan1Curb', 1.32, 0.2, 1.32, mats.precastConcrete, 0, JAIL_DIMS.roofSlabY + 0.44, 3.2);
  addBox(roofGroup, 'ExtRoof_ExhaustFan1', 1.2, 0.65, 1.2, mats.securitySteelDark, 0, JAIL_DIMS.roofSlabY + 0.86, 3.2);
  addBox(roofGroup, 'ExtRoof_ExhaustFan1Cap', 1.28, 0.08, 1.28, mats.galvanizedRack, 0, JAIL_DIMS.roofSlabY + 1.21, 3.2, false, false);
  exteriorRoot.add(roofGroup);

  // ===================== 4. EAST SIDE TELEGRAPH RD DRIVE APRON & SECURITY CONTEXT =====================
  const contextGroup = new THREE.Group();
  contextGroup.name = 'Context_TelegraphRd_SallyPortApron';
  // Wide concrete sally port apron along the East side entrance seated cleanly above asphalt with curb edge
  addBox(contextGroup, 'Telegraph_ConcreteApron', 12.5, 0.12, D + 10.0, mats.precastConcrete, halfW + 6.2, -0.1, midZ, false, true);
  addBox(contextGroup, 'Telegraph_ConcreteApronCurb_E', 0.22, 0.15, D + 10.0, mats.precastConcrete, halfW + 12.42, -0.09, midZ, false, true);
  addBox(contextGroup, 'Telegraph_ConcreteApronCurb_N', 12.5, 0.15, 0.22, mats.precastConcrete, halfW + 6.2, -0.09, midZ - (D + 10.0) * 0.5 + 0.11, false, true);
  addBox(contextGroup, 'Telegraph_ConcreteApronCurb_S', 12.5, 0.15, 0.22, mats.precastConcrete, halfW + 6.2, -0.09, midZ + (D + 10.0) * 0.5 - 0.11, false, true);
  // Asphalt campus service drive extending smoothly into horizon distance fog
  addBox(contextGroup, 'Telegraph_CampusAsphalt', W + 150.0, 0.14, D + 150.0, mats.asphaltLot, 4.0, -0.18, midZ, false, true);
  // Painted yellow sally port drive-in guide stripes flush on the apron top (Y = -0.04)
  addBox(contextGroup, 'SallyPort_DriveStripeN', 8.5, 0.016, 0.16, mats.yellowSafetyLine, halfW + 4.4, -0.032, 3.0, false, true);
  addBox(contextGroup, 'SallyPort_DriveStripeS', 8.5, 0.016, 0.16, mats.yellowSafetyLine, halfW + 4.4, -0.032, 7.2, false, true);
  // Campus perimeter security light poles spaced cleanly outside East facade sightlines
  for (const pz of [-11.5, 16.2]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 6.2, 8), mats.securitySteelDark);
    pole.name = `Telegraph_LightPole_${pz < 0 ? 'N' : 'S'}`;
    pole.position.set(halfW + 9.2, 3.1, pz);
    contextGroup.add(pole);
    addBox(contextGroup, `Telegraph_LightHead_${pz < 0 ? 'N' : 'S'}`, 0.35, 0.18, 0.55, mats.amberWallPackEmissive, halfW + 9.0, 6.22, pz, false, false);
  }
  exteriorRoot.add(contextGroup);

  return {
    exteriorRoot,
    roofGroup,
    frontWallGroup,
    contextGroup,
  };
}
