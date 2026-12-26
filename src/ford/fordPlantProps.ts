import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { FordPlantMaterials } from './fordPlantMaterials';
import {
  buildBarcodeScannerAssembly,
  buildCombinationWrench,
  buildCordlessImpactWrench,
  buildDigitalVernierCaliper,
  buildIndustrialHammer,
  buildMetricSocketRailSet,
  buildMicrometerTorqueWrench,
  buildNeedleNosePliers,
  buildPneumaticFestoonDrop,
  buildPrecisionScrewdriver,
  buildRobotGlassSuctionDetail,
  buildRobotSpotWeldGunDetail,
  buildSuspendedDcNutrunner,
  buildToolBatteryChargerAndTray,
  buildUltrasonicPaintGauge,
  FORD_COMBINATION_WRENCH_SET,
} from './fordPlantTools';
import {
  buildSculptedFordPickupTruck,
  buildSculptedMonorailCrewCab,
  type TruckBuildStage,
} from './fordPlantVehicles';

export type { TruckBuildStage };

/**
 * Shared geometry helpers ensuring bottom-center grounding & clean 3-12+ part composite silhouettes.
 */
function addShadowDisc(
  group: THREE.Group,
  mats: FordPlantMaterials,
  rx: number,
  rz: number,
  y = 0.015,
): void {
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 20), mats.aoCircleMat);
  disc.rotation.x = -Math.PI * 0.5;
  disc.scale.set(rx, rz, 1);
  disc.position.y = y;
  disc.name = `${group.name}_ContactAO`;
  group.add(disc);
}

/**
 * True 3D spherical-cornered rounded sheet-metal / molded housing geometry (smooth continuous bevel highlights
 * along all 12 edges and all 8 corners, with distortion-free box UVs).
 */
export function createChamferedBoxGeo(
  w: number,
  h: number,
  d: number,
  bevel = 0.024,
  segments = 2,
): THREE.BufferGeometry {
  const r = Math.max(0.002, Math.min(bevel, w * 0.34, h * 0.34, d * 0.34));
  return new RoundedBoxGeometry(w, h, d, segments, r);
}

/**
 * Extruded hot-rolled wide-flange structural steel I-beam along Z with realistic web-to-flange root fillets
 * and chamfered flange toes.
 */
export function createIBeamGeo(width: number, height: number, length: number): THREE.ExtrudeGeometry {
  const hw = width * 0.5;
  const hh = height * 0.5;
  const tf = Math.min(height * 0.16, 0.065);
  const tw = Math.min(width * 0.24, 0.07) * 0.5;
  const rf = Math.min((hw - tw) * 0.35, tf * 0.75, 0.024);
  const toe = Math.min(tf * 0.28, 0.01);

  const s = new THREE.Shape();
  s.moveTo(-hw + toe, -hh);
  s.lineTo(hw - toe, -hh);
  s.lineTo(hw, -hh + toe);
  s.lineTo(hw, -hh + tf - toe);
  s.lineTo(hw - toe, -hh + tf);
  s.lineTo(tw + rf, -hh + tf);
  s.quadraticCurveTo(tw, -hh + tf, tw, -hh + tf + rf);
  s.lineTo(tw, hh - tf - rf);
  s.quadraticCurveTo(tw, hh - tf, tw + rf, hh - tf);
  s.lineTo(hw - toe, hh - tf);
  s.lineTo(hw, hh - tf + toe);
  s.lineTo(hw, hh - toe);
  s.lineTo(hw - toe, hh);
  s.lineTo(-hw + toe, hh);
  s.lineTo(-hw, hh - toe);
  s.lineTo(-hw, hh - tf + toe);
  s.lineTo(-hw + toe, hh - tf);
  s.lineTo(-tw - rf, hh - tf);
  s.quadraticCurveTo(-tw, hh - tf, -tw, hh - tf - rf);
  s.lineTo(-tw, -hh + tf + rf);
  s.quadraticCurveTo(-tw, -hh + tf, -tw - rf, -hh + tf);
  s.lineTo(-hw + toe, -hh + tf);
  s.lineTo(-hw, -hh + tf - toe);
  s.lineTo(-hw, -hh + toe);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: length,
    bevelEnabled: false,
    curveSegments: 3,
    steps: 1,
  });
  geo.center();
  return geo;
}

/**
 * Extruded trapezoidal industrial safety edge curb along Z with smoothly rolled upper shoulders.
 */
export function createSlopedCurbGeo(width: number, height: number, length: number): THREE.ExtrudeGeometry {
  const hw = width * 0.5;
  const hh = height * 0.5;
  const topInset = Math.min(width * 0.24, 0.055);
  const r = Math.min(height * 0.28, (hw - topInset) * 0.5, 0.032);

  const s = new THREE.Shape();
  s.moveTo(-hw, -hh);
  s.lineTo(hw, -hh);
  s.lineTo(hw - topInset * 0.72, hh - r);
  s.quadraticCurveTo(hw - topInset, hh, hw - topInset - r, hh);
  s.lineTo(-hw + topInset + r, hh);
  s.quadraticCurveTo(-hw + topInset, hh, -hw + topInset * 0.72, hh - r);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: length,
    bevelEnabled: false,
    curveSegments: 4,
    steps: 1,
  });
  geo.center();
  return geo;
}

/**
 * Lathed contoured truck tire cross-section (flat tread crown, rounded shoulders, bulging convex sidewalls,
 * recessed rim bead) oriented around the Y axis for horizontal wheel stacks.
 */
function createContouredTireGeo(outerR = 0.365, innerR = 0.195, width = 0.25): THREE.LatheGeometry {
  const hw = width * 0.5;
  const bulgeR = outerR * 0.985;
  const shR = outerR * 0.935;
  const midR = (outerR + innerR) * 0.52;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(innerR, -hw * 0.78),
    new THREE.Vector2(innerR + 0.025, -hw * 0.92),
    new THREE.Vector2(midR, -hw * 1.04),
    new THREE.Vector2(shR, -hw * 0.98),
    new THREE.Vector2(bulgeR, -hw * 0.8),
    new THREE.Vector2(outerR, -hw * 0.55),
    new THREE.Vector2(outerR, hw * 0.55),
    new THREE.Vector2(bulgeR, hw * 0.8),
    new THREE.Vector2(shR, hw * 0.98),
    new THREE.Vector2(midR, hw * 1.04),
    new THREE.Vector2(innerR + 0.025, hw * 0.92),
    new THREE.Vector2(innerR, hw * 0.78),
    new THREE.Vector2(innerR, -hw * 0.78),
  ];
  return new THREE.LatheGeometry(pts, 20);
}

/**
 * Curved laminated automotive windshield pane extruded along a shallow convex arc with beveled edges.
 */
function createCurvedWindshieldGeo(
  lengthZ = 1.66,
  heightY = 0.88,
  thickness = 0.028,
  camber = 0.085,
): THREE.ExtrudeGeometry {
  const hz = lengthZ * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hz, 0);
  s.quadraticCurveTo(0, camber, hz, 0);
  s.lineTo(hz, thickness);
  s.quadraticCurveTo(0, camber + thickness, -hz, thickness);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: heightY,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 10,
  });
  // Extrude runs along Z (heightY), shape X is lengthZ, shape Y is camber X; rotate so shape X->Z, extrude->Y, camber->X
  geo.center();
  geo.rotateX(-Math.PI * 0.5);
  geo.rotateY(Math.PI * 0.5);
  return geo;
}

/**
 * Heavy-duty industrial swivel caster assembly (rounded top plate, swept bent-steel fork yoke, crowned polyurethane tire & axle hub).
 */
function createSwivelCaster(mats: FordPlantMaterials, radius = 0.065): THREE.Group {
  const c = new THREE.Group();
  const plate = new THREE.Mesh(
    createChamferedBoxGeo(radius * 1.58, 0.018, radius * 1.58, 0.006, 1),
    mats.conduitGalvanized,
  );
  plate.position.y = radius * 2 + 0.02;
  c.add(plate);

  // Swivel kingpin raceway collar beneath top plate
  const race = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.58, radius * 0.62, 0.018, 12), mats.structuralSteel);
  race.position.y = radius * 2 + 0.004;
  c.add(race);

  // Swept angled bent-steel caster fork yoke legs
  const forkShape = new THREE.Shape();
  forkShape.moveTo(-radius * 0.44, radius * 1.0);
  forkShape.lineTo(radius * 0.42, radius * 1.0);
  forkShape.lineTo(radius * 0.28, -radius * 0.12);
  forkShape.quadraticCurveTo(0, -radius * 0.34, -radius * 0.28, -radius * 0.12);
  forkShape.closePath();
  const forkGeo = new THREE.ExtrudeGeometry(forkShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 1,
    curveSegments: 4,
  });
  forkGeo.center();
  forkGeo.rotateY(Math.PI * 0.5);

  for (const fx of [-radius * 0.54, radius * 0.54]) {
    const fork = new THREE.Mesh(forkGeo, mats.conduitGalvanized);
    fork.position.set(fx, radius * 1.44, -radius * 0.06);
    c.add(fork);
  }

  // Lathed crowned heavy-duty polyurethane/rubber caster wheel with chamfered shoulders
  const wHalf = radius * 0.4;
  const wheelPts = [
    new THREE.Vector2(radius * 0.42, -wHalf),
    new THREE.Vector2(radius * 0.9, -wHalf),
    new THREE.Vector2(radius, -wHalf * 0.65),
    new THREE.Vector2(radius, wHalf * 0.65),
    new THREE.Vector2(radius * 0.9, wHalf),
    new THREE.Vector2(radius * 0.42, wHalf),
  ];
  const tire = new THREE.Mesh(new THREE.LatheGeometry(wheelPts, 14), mats.tireRubber);
  tire.rotation.z = Math.PI * 0.5;
  tire.position.y = radius;
  c.add(tire);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.46, radius * 0.46, radius * 0.9, 10), mats.alloyRim);
  hub.rotation.z = Math.PI * 0.5;
  hub.position.y = radius;
  c.add(hub);

  const axleCap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.18, radius * 0.18, radius * 1.24, 6),
    mats.chromeHardware,
  );
  axleCap.rotation.z = Math.PI * 0.5;
  axleCap.position.y = radius;
  c.add(axleCap);
  return c;
}

/**
 * Lathed 55-gallon ribbed industrial steel drum geometry with rolled chimes & twin rolling hoops.
 */
function create55GallonDrumGeo(radius = 0.29, height = 0.88): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(radius * 0.96, 0),
    new THREE.Vector2(radius * 1.02, 0.025),
    new THREE.Vector2(radius, 0.05),
    new THREE.Vector2(radius, height * 0.31),
    new THREE.Vector2(radius * 1.055, height * 0.34),
    new THREE.Vector2(radius, height * 0.37),
    new THREE.Vector2(radius, height * 0.63),
    new THREE.Vector2(radius * 1.055, height * 0.66),
    new THREE.Vector2(radius, height * 0.69),
    new THREE.Vector2(radius, height - 0.045),
    new THREE.Vector2(radius * 1.025, height - 0.02),
    new THREE.Vector2(radius * 0.94, height),
    new THREE.Vector2(radius * 0.92, height - 0.022),
    new THREE.Vector2(0.001, height - 0.022),
  ];
  return new THREE.LatheGeometry(pts, 18);
}

/**
 * Lathed dome-top safety crash bollard with bolted floor flange ring.
 */
export function createDomeBollardGeo(radius = 0.115, height = 1.15): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(radius * 1.65, 0),
    new THREE.Vector2(radius * 1.65, 0.035),
    new THREE.Vector2(radius * 1.15, 0.055),
    new THREE.Vector2(radius * 1.04, 0.14),
    new THREE.Vector2(radius, height - radius),
    new THREE.Vector2(radius * 0.88, height - radius * 0.45),
    new THREE.Vector2(radius * 0.56, height - radius * 0.14),
    new THREE.Vector2(0.001, height),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

/**
 * Molded ribbed automotive returnable dunnage tote bin with rounded base corners, overhanging stacking lip,
 * recessed ergonomic hand-grip cutouts & Kanban barcode card.
 */
function createMoldedTote(
  mats: FordPlantMaterials,
  w: number,
  h: number,
  d: number,
  bodyMat: THREE.Material,
): THREE.Group {
  const t = new THREE.Group();
  // Slightly stepped-in lower nestable base + rounded upper shell
  const lowerFoot = new THREE.Mesh(createChamferedBoxGeo(w * 0.88, h * 0.24, d * 0.88, 0.02, 2), bodyMat);
  lowerFoot.position.y = h * 0.12;
  t.add(lowerFoot);

  const body = new THREE.Mesh(createChamferedBoxGeo(w * 0.94, h * 0.72, d * 0.94, 0.024, 2), bodyMat);
  body.position.y = h * 0.52;
  body.castShadow = true;
  t.add(body);

  // Overhanging upper stacking collar rim with smooth rounded corners & recessed hollow lid bay
  const rim = new THREE.Mesh(createChamferedBoxGeo(w, h * 0.16, d, 0.016, 2), bodyMat);
  rim.position.y = h * 0.92;
  t.add(rim);

  const cavity = new THREE.Mesh(createChamferedBoxGeo(w * 0.86, 0.026, d * 0.86, 0.006, 1), mats.chassisFrameBlack);
  cavity.position.y = h * 0.995;
  t.add(cavity);
  // Stamped aluminum automotive brackets, coiled wiring loom & machined steel hardware visible inside open tote
  const partBracket = new THREE.Mesh(createChamferedBoxGeo(w * 0.34, h * 0.16, d * 0.42, 0.014, 2), mats.alloyRim);
  partBracket.position.set(-w * 0.16, h * 1.03, -d * 0.06);
  partBracket.rotation.y = 0.22;
  t.add(partBracket);
  const partCoil = new THREE.Mesh(new THREE.TorusGeometry(Math.min(w, d) * 0.18, 0.018, 8, 14), mats.pneumaticOrange);
  partCoil.rotation.x = Math.PI * 0.5;
  partCoil.position.set(w * 0.18, h * 1.025, d * 0.08);
  t.add(partCoil);

  // Molded rounded side vertical stiffening ribs + ergonomic recessed hand-grip slots on ends
  for (const rx of [-w * 0.28, 0, w * 0.28]) {
    const rib = new THREE.Mesh(createChamferedBoxGeo(0.024, h * 0.68, d * 0.97, 0.006, 1), bodyMat);
    rib.position.set(rx, h * 0.5, 0);
    t.add(rib);
  }
  for (const ex of [-w * 0.472, w * 0.472]) {
    const gripSlot = new THREE.Mesh(createChamferedBoxGeo(0.018, h * 0.14, d * 0.34, 0.006, 1), mats.chassisFrameBlack);
    gripSlot.position.set(ex, h * 0.72, 0);
    t.add(gripSlot);
  }
  // Printed Ford Dearborn Kanban shipping barcode placards in beveled card holders on front & back
  for (const side of [-1, 1]) {
    const cardHolder = new THREE.Mesh(
      createChamferedBoxGeo(w * 0.4, h * 0.42, 0.016, 0.004, 1),
      mats.chassisFrameBlack,
    );
    cardHolder.position.set(w * 0.14, h * 0.52, side * (d * 0.48));
    t.add(cardHolder);
    const label = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.36, h * 0.36), mats.kanbanLabelMat);
    label.position.set(w * 0.14, h * 0.52, side * (d * 0.49));
    if (side < 0) label.rotation.y = Math.PI;
    t.add(label);
  }
  return t;
}

/**
 * Multi-stage sculpted 2024–2025 Ford F-150 SuperCrew 4x4 pickup truck (5.44m long x 2.02m wide x 1.94m tall).
 * Delegates to the dedicated automotive geometry library with lofted hood/roof/bumpers, open wheel-arch cutouts,
 * hollow tumblehome A/B/C-pillar greenhouse, visible leather/carbon cabin, C-clamp LED headlamps & 6-split-spoke alloys.
 */
export function buildFordPickupTruck(
  mats: FordPlantMaterials,
  stage: TruckBuildStage,
  paintMat: THREE.MeshPhysicalMaterial,
  name: string,
): THREE.Group {
  return buildSculptedFordPickupTruck(mats, stage, paintMat, name);
}

/**
 * 6-axis articulated FANUC-yellow industrial assembly robot on a bolted floor riser.
 */
export function buildArticulatedRobot(
  mats: FordPlantMaterials,
  endEffector: 'glass_suction' | 'weld_gun',
  baseAngle: number,
  armReachAngle: number,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.9, 0.9, 0.015);

  // Sculpted lathed cast-steel flanged riser pedestal with 8 hex anchor bolts & radial gusset fins
  const pedPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.58, 0),
    new THREE.Vector2(0.58, 0.075),
    new THREE.Vector2(0.45, 0.095),
    new THREE.Vector2(0.42, 0.2),
    new THREE.Vector2(0.36, 0.56),
    new THREE.Vector2(0.43, 0.62),
    new THREE.Vector2(0.43, 0.7),
    new THREE.Vector2(0.001, 0.7),
  ];
  const pedestal = new THREE.Mesh(new THREE.LatheGeometry(pedPts, 18), mats.structuralSteel);
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  g.add(pedestal);

  // Machined black slewing-ring bearing, safety-yellow hazard skirt band & ANSI robot cell placard
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.445, 0.46, 0.09, 18), mats.safetyYellow);
  collar.position.y = 0.14;
  g.add(collar);
  const slewRing = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.39, 0.08, 18), mats.chassisFrameBlack);
  slewRing.position.y = 0.72;
  g.add(slewRing);
  // Ribbed black rubber dust-seal ring around waist slewing bearing
  const waistSeal = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.022, 8, 18), mats.tireRubber);
  waistSeal.rotation.x = Math.PI * 0.5;
  waistSeal.position.y = 0.755;
  g.add(waistSeal);
  // Front & rear ANSI 480V / Auto-Start warning plaques on cast pedestal column
  for (const pz of [-0.41, 0.41]) {
    const placard = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.18), mats.warningPlacardMat);
    placard.position.set(0, 0.42, pz);
    if (pz < 0) placard.rotation.y = Math.PI;
    g.add(placard);
  }

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.05, 6), mats.chromeHardware);
    bolt.position.set(Math.cos(ang) * 0.51, 0.09, Math.sin(ang) * 0.51);
    g.add(bolt);
    if (i % 2 === 0) {
      const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.16), mats.structuralSteel);
      gusset.position.set(Math.cos(ang) * 0.44, 0.2, Math.sin(ang) * 0.44);
      gusset.rotation.y = -ang + Math.PI * 0.5;
      g.add(gusset);
    }
  }

  // Rotating cast turret waist (Axis 1)
  const turret = new THREE.Group();
  turret.position.y = 0.76;
  turret.rotation.y = baseAngle;
  g.add(turret);

  const waistCasting = new THREE.Mesh(createChamferedBoxGeo(0.62, 0.44, 0.66, 0.06), mats.robotYellow);
  waistCasting.position.set(0, 0.22, -0.04);
  waistCasting.castShadow = true;
  turret.add(waistCasting);

  // Twin cheek clevis brackets supporting Axis 2 shoulder shaft
  for (const cx of [-0.26, 0.26]) {
    const cheek = new THREE.Mesh(createChamferedBoxGeo(0.12, 0.48, 0.42, 0.03), mats.robotYellow);
    cheek.position.set(cx, 0.38, 0.06);
    turret.add(cheek);
  }

  // Beveled cast-iron counterweight with cooling fins & rear servo terminal housing
  const counterweight = new THREE.Mesh(createChamferedBoxGeo(0.56, 0.44, 0.48, 0.05), mats.chassisFrameBlack);
  counterweight.position.set(0, 0.36, -0.44);
  counterweight.castShadow = true;
  turret.add(counterweight);
  for (const fy of [0.24, 0.36, 0.48]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.022, 0.38), mats.structuralSteel);
    fin.position.set(0, fy, -0.46);
    turret.add(fin);
  }

  // Pneumatic valve manifold & braided orange/blue dress-pack hoses into Axis 2
  const valveBlock = new THREE.Mesh(createChamferedBoxGeo(0.22, 0.2, 0.28, 0.022), mats.plcCabinetGray);
  valveBlock.position.set(0.36, 0.32, -0.2);
  turret.add(valveBlock);
  const baseDress = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.36, -0.05, -0.36),
    new THREE.Vector3(0.5, 0.36, -0.34),
    new THREE.Vector3(0.38, 0.66, -0.08),
  ]);
  turret.add(new THREE.Mesh(new THREE.TubeGeometry(baseDress, 12, 0.032, 8, false), mats.pneumaticOrange));

  // Shoulder clevis & extruded tapered lower-arm casting (Axis 2)
  const shoulder = new THREE.Group();
  shoulder.position.set(0, 0.48, 0.06);
  shoulder.rotation.x = armReachAngle;
  turret.add(shoulder);

  // Stepped AC servo motor + red/black encoder cap + gearbox drum
  const shoulderGear = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.64, 16), mats.chassisFrameBlack);
  shoulderGear.rotation.z = Math.PI * 0.5;
  shoulder.add(shoulderGear);
  const servoCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 14), mats.chassisFrameBlack);
  servoCap.rotation.z = Math.PI * 0.5;
  servoCap.position.set(-0.42, 0, 0);
  shoulder.add(servoCap);
  const servoPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.1, 8), mats.pneumaticOrange);
  servoPlug.position.set(-0.46, 0.14, 0);
  shoulder.add(servoPlug);

  // Sculpted extruded tapered cast J2 lower arm with flared bosses & recessed structural rib
  const armProfile = new THREE.Shape();
  armProfile.moveTo(-0.22, 0.0);
  armProfile.lineTo(0.22, 0.0);
  armProfile.lineTo(0.14, 1.48);
  armProfile.lineTo(-0.15, 1.48);
  armProfile.closePath();
  const armGeo = new THREE.ExtrudeGeometry(armProfile, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  armGeo.rotateY(Math.PI * 0.5);
  armGeo.translate(-0.11, 0, 0);
  const lowerArm = new THREE.Mesh(armGeo, mats.robotYellow);
  lowerArm.castShadow = true;
  shoulder.add(lowerArm);

  // Recessed cast-web pocket plates + industrial R-2000iC branding & pinch-point stencil decals on both flanks
  for (const sx of [-0.145, 0.145]) {
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.96, 0.14), mats.chassisFrameBlack);
    pocket.position.set(sx, 0.74, 0);
    shoulder.add(pocket);
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.19), mats.robotBrandingMat);
    decal.position.set(sx + (sx > 0 ? 0.014 : -0.014), 0.74, 0);
    decal.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    decal.rotation.z = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    shoulder.add(decal);
  }
  // Ribbed black rubber accordion joint collar rings flanking shoulder servo drum
  for (const bx of [-0.26, 0.26]) {
    const bootRing = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.02, 8, 16), mats.tireRubber);
    bootRing.rotation.y = Math.PI * 0.5;
    bootRing.position.set(bx, 0, 0);
    shoulder.add(bootRing);
  }

  // Twin-stage hydraulic nitrogen counterbalance cylinder with clevis mount
  const cylBody = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.1, 0.66, 12), mats.robotYellow);
  cylBody.position.set(0.22, 0.34, -0.18);
  shoulder.add(cylBody);
  const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.58, 10), mats.chromeHardware);
  piston.position.set(0.22, 0.84, -0.18);
  shoulder.add(piston);
  const clevis = new THREE.Mesh(createChamferedBoxGeo(0.12, 0.12, 0.16, 0.02), mats.chassisFrameBlack);
  clevis.position.set(0.22, 1.12, -0.16);
  shoulder.add(clevis);

  // Elbow & sculpted cast forearm (Axis 3 + Axis 4)
  const elbow = new THREE.Group();
  elbow.position.set(0, 1.48, 0);
  elbow.rotation.x = 1.15 - armReachAngle * 0.75;
  shoulder.add(elbow);

  const elbowHousing = new THREE.Mesh(createChamferedBoxGeo(0.36, 0.34, 0.54, 0.045), mats.robotYellow);
  elbowHousing.position.set(0, 0.06, -0.08);
  elbowHousing.castShadow = true;
  elbow.add(elbowHousing);

  const elbowDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.46, 16), mats.chassisFrameBlack);
  elbowDrum.rotation.z = Math.PI * 0.5;
  elbow.add(elbowDrum);

  // Twin rear wrist-drive AC servo motors projecting behind elbow casting
  for (const mx of [-0.1, 0.1]) {
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.38, 12), mats.chassisFrameBlack);
    motor.rotation.x = Math.PI * 0.5;
    motor.position.set(mx, 0.1, -0.48);
    elbow.add(motor);
  }

  // Stepped lathed tapered J4 forearm tube with mounting flange collar
  const forePts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.18, 0),
    new THREE.Vector2(0.17, 0.25),
    new THREE.Vector2(0.13, 0.98),
    new THREE.Vector2(0.145, 1.04),
    new THREE.Vector2(0.11, 1.38),
    new THREE.Vector2(0.001, 1.38),
  ];
  const forearm = new THREE.Mesh(new THREE.LatheGeometry(forePts, 14), mats.robotYellow);
  forearm.rotation.x = Math.PI * 0.5;
  forearm.position.set(0, 0.06, 0.0);
  forearm.castShadow = true;
  elbow.add(forearm);

  // Corrugated black robot dress-pack bellows hose + aluminum hose clamp brackets
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, -0.24, -0.14),
    new THREE.Vector3(-0.26, 0.36, 0.34),
    new THREE.Vector3(-0.15, 0.22, 0.92),
    new THREE.Vector3(-0.1, 0.12, 1.28),
  ]);
  elbow.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 14, 0.038, 8, false), mats.tireRubber));
  for (const cz of [0.35, 0.88]) {
    const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 6, 12), mats.alloyRim);
    clamp.position.set(0, 0.06, cz);
    elbow.add(clamp);
  }
  // Forearm side branding & pinch-point caution plaques + stainless hydraulic coupler ring
  for (const fx of [-0.162, 0.162]) {
    const armPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.14), mats.robotBrandingMat);
    armPlate.position.set(fx, 0.06, 0.56);
    armPlate.rotation.y = fx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    elbow.add(armPlate);
  }

  // End-of-arm tooling (Axis 5/6 wrist gearbox)
  const wrist = new THREE.Group();
  wrist.position.set(0, 0.06, 1.38);
  elbow.add(wrist);

  const wristYoke = new THREE.Mesh(createChamferedBoxGeo(0.22, 0.2, 0.18, 0.025), mats.chassisFrameBlack);
  wristYoke.position.z = 0.06;
  wrist.add(wristYoke);
  const wristFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.06, 14), mats.chromeHardware);
  wristFlange.rotation.x = Math.PI * 0.5;
  wristFlange.position.z = 0.16;
  wrist.add(wristFlange);

  if (endEffector === 'glass_suction') {
    wrist.add(buildRobotGlassSuctionDetail(mats));
  } else {
    wrist.add(buildRobotSpotWeldGunDetail(mats));
  }

  return g;
}

/**
 * Overhead Power-and-Free Monorail Carrier trolley with true curved tubular C-hooks, wheeled rail bogies & padded cradle.
 */
export function buildOverheadMonorailCarrier(
  mats: FordPlantMaterials,
  paintMat: THREE.MeshPhysicalMaterial,
  trackY: number,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Dual wheeled rail trolley bogies clamping the overhead I-beam flange
  const bogieBodyGeo = createChamferedBoxGeo(0.28, 0.18, 0.36, 0.02);
  const wheelGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12);
  for (const tz of [-0.88, 0.88]) {
    const trolley = new THREE.Mesh(bogieBodyGeo, mats.safetyYellow);
    trolley.position.set(0, trackY - 0.14, tz);
    g.add(trolley);
    for (const wx of [-0.14, 0.14]) {
      for (const wz of [-0.1, 0.1]) {
        const wheel = new THREE.Mesh(wheelGeo, mats.chromeHardware);
        wheel.rotation.z = Math.PI * 0.5;
        wheel.position.set(wx, trackY - 0.05, tz + wz);
        g.add(wheel);
      }
    }
    // Articulated swivel clevis pin dropping to load bar
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.18, 10), mats.chromeHardware);
    pin.position.set(0, trackY - 0.24, tz);
    g.add(pin);
  }

  // Extruded wide-flange steel load bar + central electrical collector shoe
  const loadBar = new THREE.Mesh(createIBeamGeo(0.18, 0.16, 2.24), mats.structuralSteel);
  loadBar.position.set(0, trackY - 0.34, 0);
  g.add(loadBar);

  const bumperGeo = createChamferedBoxGeo(0.22, 0.14, 0.08, 0.015);
  for (const ez of [-1.14, 1.14]) {
    const bumper = new THREE.Mesh(bumperGeo, mats.chassisFrameBlack);
    bumper.position.set(0, trackY - 0.34, ez);
    g.add(bumper);
  }

  // Twin true curved tubular C-hook arms (swept TubeGeometry along CatmullRomCurve3) + gusset collars & rubber cradles
  const cHookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, trackY - 0.36, 0),
    new THREE.Vector3(0.72, trackY - 0.38, 0),
    new THREE.Vector3(1.06, trackY - 0.62, 0),
    new THREE.Vector3(1.12, trackY - 1.32, 0),
    new THREE.Vector3(1.02, trackY - 2.08, 0),
    new THREE.Vector3(0.68, trackY - 2.28, 0),
    new THREE.Vector3(-0.78, trackY - 2.28, 0),
  ]);
  const cHookGeo = new THREE.TubeGeometry(cHookCurve, 28, 0.058, 10, false);
  const padGeo = createChamferedBoxGeo(0.22, 0.07, 0.24, 0.015);

  for (const hz of [-0.82, 0.82]) {
    const hook = new THREE.Mesh(cHookGeo, mats.robotYellow);
    hook.position.z = hz;
    hook.castShadow = true;
    g.add(hook);

    // Horizontal stabilizer tie-rod connecting the two C-hooks along the back spine
    for (const px of [-0.52, 0.45]) {
      const pad = new THREE.Mesh(padGeo, mats.chassisFrameBlack);
      pad.position.set(px, trackY - 2.22, hz);
      g.add(pad);
    }
  }
  const spineTie = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.66, 10), mats.structuralSteel);
  spineTie.rotation.x = Math.PI * 0.5;
  spineTie.position.set(1.1, trackY - 1.32, 0);
  g.add(spineTie);

  // Sculpted hollow Crew-Cab body shell suspended inside the curved C-hook cradle
  const sculptedCab = buildSculptedMonorailCrewCab(mats, paintMat);
  sculptedCab.position.set(0, trackY - 2.16, 0);
  g.add(sculptedCab);

  return g;
}

/**
 * Articulated 1.75m Assembly Plant Worker / Quality Inspector in Ford navy, hi-vis vest, hard hat & safety boots.
 */
export function buildPlantWorker(
  mats: FordPlantMaterials,
  role: 'operator' | 'supervisor' | 'qa_tech',
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.36, 0.36, 0.015);

  const skinMat = role === 'qa_tech' ? mats.skinToneB : mats.skinToneA;
  const hatMat = role === 'supervisor' ? mats.hardHatWhite : mats.hardHatYellow;

  // Sculpted steel-toe work boots + articulated thigh/knee/shin trousers + pelvis/belt
  for (const lx of [-0.105, 0.105]) {
    const sole = new THREE.Mesh(createChamferedBoxGeo(0.115, 0.032, 0.25, 0.01), mats.chassisFrameBlack);
    sole.position.set(lx, 0.016, 0.045);
    g.add(sole);
    const bootUpper = new THREE.Mesh(createChamferedBoxGeo(0.1, 0.095, 0.21, 0.025), mats.bootDark);
    bootUpper.position.set(lx, 0.075, 0.032);
    g.add(bootUpper);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.32, 4, 10), mats.workerDenim);
    shin.position.set(lx, 0.3, 0.0);
    shin.castShadow = true;
    g.add(shin);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.32, 4, 10), mats.workerDenim);
    thigh.position.set(lx, 0.67, 0.01);
    thigh.castShadow = true;
    g.add(thigh);
  }

  // Pelvis + utility leather belt, silver belt buckle & hip-mounted two-way radio handset
  const hips = new THREE.Mesh(createChamferedBoxGeo(0.34, 0.16, 0.21, 0.045), mats.workerDenim);
  hips.position.set(0, 0.87, 0);
  g.add(hips);
  const belt = new THREE.Mesh(createChamferedBoxGeo(0.355, 0.045, 0.225, 0.01), mats.chassisFrameBlack);
  belt.position.set(0, 0.94, 0);
  g.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.05, 0.025), mats.chromeHardware);
  buckle.position.set(0, 0.94, 0.115);
  g.add(buckle);
  const hipRadio = new THREE.Mesh(createChamferedBoxGeo(0.042, 0.12, 0.068, 0.008), mats.chassisFrameBlack);
  hipRadio.position.set(-0.195, 0.94, -0.02);
  g.add(hipRadio);
  const hipAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.006, 0.14, 6), mats.tireRubber);
  hipAnt.position.set(-0.2, 1.06, -0.03);
  g.add(hipAnt);

  // Sculpted torso in Ford navy shirt + hi-vis safety vest with 3M Scotchlite micro-prismatic reflective stripes
  const torso = new THREE.Mesh(createChamferedBoxGeo(0.39, 0.5, 0.23, 0.06), mats.workerNavy);
  torso.position.set(0, 1.19, 0);
  torso.castShadow = true;
  g.add(torso);

  const vest = new THREE.Mesh(createChamferedBoxGeo(0.405, 0.43, 0.245, 0.055), mats.vestHiVis);
  vest.position.set(0, 1.18, 0);
  g.add(vest);

  // Twin 3M Scotchlite ANSI silver retro-reflective horizontal waist bands + shoulder straps
  for (const ry of [1.05, 1.2]) {
    const band = new THREE.Mesh(createChamferedBoxGeo(0.418, 0.038, 0.258, 0.008), mats.vestReflectiveStripe);
    band.position.set(0, ry, 0);
    g.add(band);
  }
  for (const sx of [-0.11, 0.11]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.26), mats.vestReflectiveStripe);
    strap.position.set(sx, 1.3, 0);
    g.add(strap);
  }
  // Collared shirt neckband & laminated plant ID badge on lanyard
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.11, 10), skinMat);
  neck.position.set(0, 1.46, 0.01);
  g.add(neck);
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.082), mats.kanbanLabelMat);
  badge.position.set(0.08, 1.24, 0.132);
  g.add(badge);

  // Articulated shoulders, upper arms, forearms & gloved hands
  for (const side of [-1, 1]) {
    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), mats.workerNavy);
    deltoid.position.set(side * 0.23, 1.37, 0);
    g.add(deltoid);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.24, 4, 8), mats.workerNavy);
    upperArm.position.set(side * 0.245, 1.22, 0.05);
    upperArm.rotation.x = -0.35;
    g.add(upperArm);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.24, 4, 8), skinMat);
    forearm.position.set(side * 0.2, 1.07, 0.2);
    forearm.rotation.x = -1.12;
    forearm.rotation.z = side * 0.18;
    g.add(forearm);

    const glove = new THREE.Mesh(createChamferedBoxGeo(0.068, 0.058, 0.09, 0.018), mats.chassisFrameBlack);
    glove.position.set(side * 0.14, 1.04, 0.34);
    g.add(glove);
  }

  if (role === 'qa_tech' || role === 'supervisor') {
    // Ruggedized industrial audit tablet with rubber corner drop-bumpers, docked stylus & glowing screen
    const tablet = new THREE.Group();
    tablet.position.set(0, 1.045, 0.36);
    tablet.rotation.x = 0.38;
    const caseMesh = new THREE.Mesh(createChamferedBoxGeo(0.28, 0.028, 0.21, 0.01), mats.chassisFrameBlack);
    tablet.add(caseMesh);
    for (const cx of [-0.135, 0.135]) {
      for (const cz of [-0.098, 0.098]) {
        const corner = new THREE.Mesh(createChamferedBoxGeo(0.032, 0.034, 0.032, 0.008), mats.safetyYellow);
        corner.position.set(cx, 0, cz);
        tablet.add(corner);
      }
    }
    const stylus = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.14, 8), mats.chromeHardware);
    stylus.rotation.x = Math.PI * 0.5;
    stylus.position.set(0.148, 0.004, 0);
    tablet.add(stylus);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.16), mats.oeeMonitorMat);
    screen.position.set(0, 0.0155, 0);
    screen.rotation.x = -Math.PI * 0.5;
    tablet.add(screen);
    g.add(tablet);
  } else {
    // Sculpted cordless brushless 1/2" DC pistol-grip torque nutrunner held in gloved right hand
    const dcGun = buildCordlessImpactWrench(mats, {
      bodyMat: mats.industrialBlue,
      accentMat: mats.safetyYellow,
      withTorqueRing: true,
      withSocket: true,
    });
    dcGun.position.set(0.15, 0.915, 0.365);
    g.add(dcGun);
  }

  // Sculpted head + wraparound ANSI safety glasses with temple arms + ribbed industrial hard hat with rear suspension
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), skinMat);
  head.scale.set(0.94, 1.12, 1.0);
  head.position.set(0, 1.58, 0.01);
  head.castShadow = true;
  g.add(head);

  const glasses = new THREE.Mesh(createChamferedBoxGeo(0.165, 0.042, 0.06, 0.01), mats.truckGlass);
  glasses.position.set(0, 1.59, 0.095);
  g.add(glasses);
  for (const sx of [-0.088, 0.088]) {
    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.014, 0.11), mats.chassisFrameBlack);
    temple.position.set(sx, 1.595, 0.045);
    g.add(temple);
  }

  const hatDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.128, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hatMat,
  );
  hatDome.scale.set(0.98, 1.02, 1.08);
  hatDome.position.set(0, 1.62, 0.0);
  g.add(hatDome);

  // Authentic central structural hard-hat crown ridge, rear suspension ratchet strap, Ford front badge & forward brim
  const hatRidge = new THREE.Mesh(createChamferedBoxGeo(0.044, 0.036, 0.22, 0.012), hatMat);
  hatRidge.position.set(0, 1.74, -0.01);
  g.add(hatRidge);

  const rearRatchet = new THREE.Mesh(createChamferedBoxGeo(0.12, 0.032, 0.025, 0.008), mats.chassisFrameBlack);
  rearRatchet.position.set(0, 1.58, -0.105);
  g.add(rearRatchet);

  const hatLogo = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.03, 0.01), mats.industrialBlue);
  hatLogo.position.set(0, 1.665, 0.128);
  g.add(hatLogo);

  const peak = new THREE.Mesh(createChamferedBoxGeo(0.19, 0.018, 0.11, 0.008), hatMat);
  peak.position.set(0, 1.625, 0.12);
  peak.rotation.x = 0.12;
  g.add(peak);

  return g;
}

/**
 * Autonomous Guided Vehicle (AGV) Tugger with chamfered body, LIDAR dome, HMI console, tow hitch & safety projection.
 */
export function buildAgvTugger(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.68, 1.12, 0.015);

  // Projected blue floor safety warning spotlight ahead of AGV
  const blueSpot = new THREE.Mesh(new THREE.CircleGeometry(0.45, 16), mats.agvFloorSpotMat);
  blueSpot.rotation.x = -Math.PI * 0.5;
  blueSpot.position.set(0, 0.02, -1.55);
  g.add(blueSpot);

  // Sculpted sloped-nose extruded AGV steel chassis shell with smooth multi-segment rounded bevels
  const agvShape = new THREE.Shape();
  agvShape.moveTo(-0.84, 0.08);
  agvShape.lineTo(-0.84, 0.22);
  agvShape.quadraticCurveTo(-0.82, 0.28, -0.62, 0.36);
  agvShape.lineTo(0.74, 0.36);
  agvShape.quadraticCurveTo(0.84, 0.35, 0.84, 0.26);
  agvShape.lineTo(0.84, 0.08);
  agvShape.closePath();
  const agvGeo = new THREE.ExtrudeGeometry(agvShape, {
    depth: 0.86,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 4,
    curveSegments: 6,
  });
  agvGeo.rotateY(-Math.PI * 0.5);
  agvGeo.translate(0.43, 0, 0);
  const deck = new THREE.Mesh(agvGeo, mats.safetyYellow);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  // Wraparound rubber impact skirt, 4 rounded corner bumper pods, hazard chevron trim, AGV badges & laser bay
  const frontSkirt = new THREE.Mesh(createChamferedBoxGeo(0.98, 0.12, 0.2, 0.032, 2), mats.tireRubber);
  frontSkirt.position.set(0, 0.13, -0.84);
  g.add(frontSkirt);
  for (const bx of [-0.47, 0.47]) {
    for (const bz of [-0.84, 0.84]) {
      const cornerPod = new THREE.Mesh(createChamferedBoxGeo(0.11, 0.13, 0.11, 0.03, 2), mats.tireRubber);
      cornerPod.position.set(bx, 0.14, bz);
      g.add(cornerPod);
    }
  }
  const rearHazard = new THREE.Mesh(createChamferedBoxGeo(0.92, 0.085, 0.036, 0.008, 1), mats.safetyTape);
  rearHazard.position.set(0, 0.22, 0.87);
  g.add(rearHazard);
  for (const sx of [-0.476, 0.476]) {
    const sideBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.22), mats.agvLidarSignMat);
    sideBadge.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    sideBadge.position.set(sx, 0.24, 0.06);
    g.add(sideBadge);
  }
  const laserBay = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.075, 16), mats.truckGlass);
  laserBay.position.set(0, 0.22, -0.84);
  g.add(laserBay);
  const statusBar = new THREE.Mesh(createChamferedBoxGeo(0.66, 0.036, 0.044, 0.01, 1), mats.andonGreenMat);
  statusBar.position.set(0, 0.32, -0.78);
  g.add(statusBar);

  // Sloped ergonomic tow-mast console with HMI screen, AGV ID badge, tubular push handlebar & lathed LIDAR dome
  const mast = new THREE.Mesh(createChamferedBoxGeo(0.36, 0.82, 0.28, 0.035), mats.structuralSteel);
  mast.position.set(0, 0.74, -0.44);
  mast.rotation.x = 0.1;
  mast.castShadow = true;
  g.add(mast);
  const frontAgvSign = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.15), mats.agvLidarSignMat);
  frontAgvSign.rotation.y = Math.PI;
  frontAgvSign.position.set(0, 0.76, -0.585);
  g.add(frontAgvSign);

  const hmi = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.16), mats.oeeMonitorMat);
  hmi.position.set(0, 0.96, -0.27);
  hmi.rotation.x = -0.35;
  g.add(hmi);

  const estop = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.045, 10), mats.beaconRedMat);
  estop.position.set(0.1, 1.16, -0.42);
  g.add(estop);

  // Curved chrome manual override grab handlebar
  const barCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 0.86, -0.36),
    new THREE.Vector3(-0.26, 0.96, -0.18),
    new THREE.Vector3(0.26, 0.96, -0.18),
    new THREE.Vector3(0.22, 0.86, -0.36),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(barCurve, 14, 0.018, 8, false), mats.chromeHardware));

  // Multi-tier lathed optical LIDAR beacon tower
  const lidarPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.1, 0),
    new THREE.Vector2(0.1, 0.04),
    new THREE.Vector2(0.078, 0.05),
    new THREE.Vector2(0.078, 0.16),
    new THREE.Vector2(0.09, 0.175),
    new THREE.Vector2(0.05, 0.22),
    new THREE.Vector2(0.001, 0.23),
  ];
  const lidar = new THREE.Mesh(new THREE.LatheGeometry(lidarPts, 14), mats.beaconRedMat);
  lidar.position.set(-0.04, 1.14, -0.46);
  g.add(lidar);

  // Rear articulated steel tow-hitch tongue & pneumatic coupling pin
  const hitchTongue = new THREE.Mesh(createChamferedBoxGeo(0.14, 0.07, 0.42, 0.015), mats.structuralSteel);
  hitchTongue.position.set(0, 0.19, 1.0);
  g.add(hitchTongue);
  const towPin = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 8), mats.chromeHardware);
  towPin.position.set(0, 0.24, 1.15);
  g.add(towPin);

  // Recessed drive wheels with alloy hubs
  for (const wx of [-0.44, 0.44]) {
    for (const wz of [-0.52, 0.52]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.095, 14), mats.tireRubber);
      wheel.rotation.z = Math.PI * 0.5;
      wheel.position.set(wx, 0.115, wz);
      g.add(wheel);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.105, 10), mats.alloyRim);
      hub.rotation.z = Math.PI * 0.5;
      hub.position.set(wx, 0.115, wz);
      g.add(hub);
    }
  }

  return g;
}

/**
 * Rolling line-side kitting / subassembly parts cart with swivel casters, tubular handle & molded ribbed totes.
 */
export function buildKittingCart(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.68, 0.98, 0.015);

  const frame = new THREE.Mesh(createChamferedBoxGeo(1.04, 0.085, 1.5, 0.018), mats.structuralSteel);
  frame.position.set(0, 0.19, 0);
  frame.castShadow = true;
  g.add(frame);

  for (const cx of [-0.45, 0.45]) {
    for (const cz of [-0.66, 0.66]) {
      const caster = createSwivelCaster(mats, 0.068);
      caster.position.set(cx, 0, cz);
      g.add(caster);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.12, 8), mats.conduitGalvanized);
      post.position.set(cx, 0.77, cz);
      g.add(post);

      // Corner yellow rubber shock bumper
      const cornerBump = new THREE.Mesh(createChamferedBoxGeo(0.08, 0.1, 0.08, 0.015), mats.safetyYellow);
      cornerBump.position.set(cx * 1.1, 0.19, cz * 1.12);
      g.add(cornerBump);
    }
  }

  // Curved chrome ergonomic push handlebar at end of cart
  const pushCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.44, 0.95, 0.74),
    new THREE.Vector3(-0.44, 1.08, 0.9),
    new THREE.Vector3(0.44, 1.08, 0.9),
    new THREE.Vector3(0.44, 0.95, 0.74),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(pushCurve, 14, 0.02, 8, false), mats.chromeHardware));

  // Two angled lipped shelves loaded with molded ribbed returnable automotive totes
  for (const sy of [0.58, 1.06]) {
    const shelf = new THREE.Mesh(createChamferedBoxGeo(0.98, 0.042, 1.44, 0.01), mats.diamondPlate);
    shelf.position.set(0, sy, 0);
    g.add(shelf);

    for (const sx of [-0.49, 0.49]) {
      const lip = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.07, 1.42), mats.safetyYellow);
      lip.position.set(sx, sy + 0.04, 0);
      g.add(lip);
    }

    for (const bz of [-0.44, 0.0, 0.44]) {
      const tote = createMoldedTote(
        mats,
        0.78,
        0.29,
        0.38,
        bz === 0.0 ? mats.toteHdpeBlue : mats.toteHdpeGray,
      );
      tote.position.set(0, sy + 0.02, bz);
      g.add(tote);
    }
  }

  return g;
}

/**
 * Heavy-duty line-side gravity-flow rack with bolted footplates, X-braces, roller bars & molded ribbed totes.
 */
export function buildPartsFlowRack(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const rackW = 1.48;
  const rackH = 2.28;
  const rackD = 3.45;

  for (const px of [-rackW * 0.46, rackW * 0.46]) {
    for (const pz of [-rackD * 0.47, 0, rackD * 0.47]) {
      const upright = new THREE.Mesh(createChamferedBoxGeo(0.085, rackH, 0.085, 0.012), mats.safetyYellow);
      upright.position.set(px, rackH * 0.5, pz);
      upright.castShadow = true;
      g.add(upright);

      const foot = new THREE.Mesh(createChamferedBoxGeo(0.18, 0.032, 0.18, 0.008, 1), mats.chassisFrameBlack);
      foot.position.set(px, 0.016, pz);
      g.add(foot);
    }
    // Diagonal cylindrical side cross-braces on outer bays
    for (const bz of [-rackD * 0.24, rackD * 0.24]) {
      const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.9, 8), mats.structuralSteel);
      brace.position.set(px, 1.15, bz);
      brace.rotation.x = Math.PI * 0.5 + 0.65;
      g.add(brace);
    }
  }

  // Top beveled tie beam & rounded header Kanban aisle/station bay placard rail
  for (const pz of [-rackD * 0.47, rackD * 0.47]) {
    const tie = new THREE.Mesh(createChamferedBoxGeo(rackW, 0.08, 0.07, 0.014, 1), mats.safetyYellow);
    tie.position.set(0, rackH - 0.06, pz);
    g.add(tie);
  }
  const headerBar = new THREE.Mesh(createChamferedBoxGeo(0.048, 0.18, rackD - 0.18, 0.012, 1), mats.industrialBlue);
  headerBar.position.set(rackW * 0.49, rackH - 0.04, 0);
  g.add(headerBar);
  for (const lz of [-0.95, 0.95]) {
    const bayCard = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.14), mats.kanbanLabelMat);
    bayCard.rotation.y = Math.PI * 0.5;
    bayCard.position.set(rackW * 0.518, rackH - 0.04, lz);
    g.add(bayCard);
  }

  for (const sy of [0.38, 1.06, 1.74]) {
    // Tilted steel deck frame + galvanized flow-roller rails + beveled front stop lip
    const deck = new THREE.Mesh(createChamferedBoxGeo(rackW, 0.055, rackD, 0.014, 2), mats.conduitGalvanized);
    deck.position.set(0, sy, 0);
    deck.rotation.z = 0.065;
    g.add(deck);

    const frontLip = new THREE.Mesh(createChamferedBoxGeo(0.045, 0.11, rackD, 0.012, 1), mats.safetyYellow);
    frontLip.position.set(rackW * 0.49, sy + 0.075, 0);
    g.add(frontLip);

    for (let i = 0; i < 4; i++) {
      const bz = -1.2 + i * 0.8;
      const tote = createMoldedTote(
        mats,
        1.14,
        0.37,
        0.64,
        (i + Math.round(sy)) % 2 === 0 ? mats.toteHdpeGray : mats.toteHdpeBlue,
      );
      tote.position.set(0, sy + 0.03, bz);
      tote.rotation.z = 0.065;
      g.add(tote);
    }
  }

  return g;
}

/**
 * Overhead Jib Torque-Arm Ergonomic Station with flanged pedestal, trussed boom, spring balancer & DC nutrunner.
 */
export function buildTorqueArmStation(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.56, 0.56, 0.015);

  // Flanged lathed steel mast base + 6 anchor bolts + gusset plates
  const basePts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.32, 0),
    new THREE.Vector2(0.32, 0.055),
    new THREE.Vector2(0.16, 0.08),
    new THREE.Vector2(0.14, 0.42),
    new THREE.Vector2(0.115, 3.55),
    new THREE.Vector2(0.175, 3.62),
    new THREE.Vector2(0.175, 3.74),
    new THREE.Vector2(0.001, 3.74),
  ];
  const column = new THREE.Mesh(new THREE.LatheGeometry(basePts, 16), mats.safetyYellow);
  column.castShadow = true;
  g.add(column);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.04, 6), mats.chromeHardware);
    bolt.position.set(Math.cos(a) * 0.25, 0.065, Math.sin(a) * 0.25);
    g.add(bolt);
  }

  // Slew-bearing collar + filleted hot-rolled I-beam jib boom + end bumper cap + diagonal tension tie-rod
  const slewCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.28, 14), mats.chassisFrameBlack);
  slewCollar.position.y = 3.45;
  g.add(slewCollar);

  const jibBeamGeo = createIBeamGeo(0.15, 0.2, 2.05);
  jibBeamGeo.rotateY(Math.PI * 0.5);
  const jibBeam = new THREE.Mesh(jibBeamGeo, mats.robotYellow);
  jibBeam.position.set(0.98, 3.45, 0);
  jibBeam.castShadow = true;
  g.add(jibBeam);
  const boomEndCap = new THREE.Mesh(createChamferedBoxGeo(0.06, 0.22, 0.17, 0.014, 1), mats.chassisFrameBlack);
  boomEndCap.position.set(2.02, 3.45, 0);
  g.add(boomEndCap);
  const tieRod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.65, 8), mats.structuralSteel);
  tieRod.position.set(0.82, 3.74, 0);
  tieRod.rotation.z = 1.28;
  g.add(tieRod);

  // Rolling 4-wheel trolley carriage + suspended spiral spring balancer, helical cord & right-angle DC nutrunner
  const trolley = new THREE.Mesh(createChamferedBoxGeo(0.26, 0.12, 0.19, 0.015), mats.chassisFrameBlack);
  trolley.position.set(1.65, 3.31, 0);
  g.add(trolley);
  for (const wx of [-0.08, 0.08]) {
    for (const wz of [-0.085, 0.085]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.018, 10), mats.chromeHardware);
      wheel.rotation.x = Math.PI * 0.5;
      wheel.position.set(1.65 + wx, 3.36, wz);
      g.add(wheel);
    }
  }

  const suspendedNutrunner = buildSuspendedDcNutrunner(mats);
  suspendedNutrunner.position.set(1.65, 3.26, 0);
  g.add(suspendedNutrunner);

  // Beveled digital torque-controller cabinet + pneumatic FRL regulator gauge + coiled orange air whip hose
  const ctrlBox = new THREE.Mesh(createChamferedBoxGeo(0.32, 0.48, 0.24, 0.025), mats.plcCabinetGray);
  ctrlBox.position.set(0.22, 1.55, 0.12);
  g.add(ctrlBox);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.15), mats.oeeMonitorMat);
  screen.position.set(0.22, 1.63, 0.245);
  g.add(screen);
  const ctrlWarn = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.12), mats.warningPlacardMat);
  ctrlWarn.position.set(0.22, 1.44, 0.245);
  g.add(ctrlWarn);
  const frlBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.16, 10), mats.controlRoomGlass);
  frlBowl.position.set(0.42, 1.56, 0.12);
  g.add(frlBowl);
  const frlGauge = new THREE.Mesh(new THREE.CircleGeometry(0.036, 12), mats.pressureGaugeMat);
  frlGauge.position.set(0.42, 1.68, 0.165);
  g.add(frlGauge);
  const okLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 8), mats.andonGreenMat);
  okLamp.position.set(0.31, 1.82, 0.14);
  g.add(okLamp);
  const whipCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.42, 1.72, 0.12),
    new THREE.Vector3(0.52, 2.55, 0.08),
    new THREE.Vector3(1.15, 3.2, 0.04),
    new THREE.Vector3(1.62, 3.16, 0.0),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(whipCurve, 14, 0.016, 6, false), mats.pneumaticOrange));

  return g;
}

/**
 * Sculpted Hydraulic Powertrain Decking / Chassis-to-Body Marriage Lift Straddle Gantry.
 */
export function buildPowertrainDeckingLift(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const footPlateGeo = createChamferedBoxGeo(0.54, 0.07, 0.54, 0.015);
  const postGeo = createChamferedBoxGeo(0.3, 4.32, 0.3, 0.032);
  const collarGeo = createChamferedBoxGeo(0.36, 0.14, 0.36, 0.018);
  const driveMotorGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.42, 14);
  const anchorBoltGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.05, 6);

  // Four bolted chamfered hydraulic mast towers with chrome guide rods, drive motors & knee-brace gussets
  for (const px of [-2.85, 2.85]) {
    const inward = px < 0 ? 1 : -1;
    for (const pz of [-2.2, 2.2]) {
      const foot = new THREE.Mesh(footPlateGeo, mats.chassisFrameBlack);
      foot.position.set(px, 0.035, pz);
      g.add(foot);
      for (const ox of [-0.19, 0.19]) {
        for (const oz of [-0.19, 0.19]) {
          const bolt = new THREE.Mesh(anchorBoltGeo, mats.chromeHardware);
          bolt.position.set(px + ox, 0.08, pz + oz);
          g.add(bolt);
        }
      }

      const post = new THREE.Mesh(postGeo, mats.safetyYellow);
      post.position.set(px, 2.22, pz);
      post.castShadow = true;
      g.add(post);

      // Hazard chevron base collar, top mounting flange & ANSI pinch-point safety placard
      for (const cy of [0.22, 4.24]) {
        const collar = new THREE.Mesh(collarGeo, cy < 1.0 ? mats.safetyTape : mats.chassisFrameBlack);
        collar.position.set(px, cy, pz);
        g.add(collar);
      }
      if (pz > 0) {
        const liftWarn = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.18), mats.warningPlacardMat);
        liftWarn.position.set(px, 1.68, pz + 0.156);
        g.add(liftWarn);
      }

      // Vertical precision chrome hydraulic leadscrew / linear guide rod along inner mast face
      const guideRod = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 3.85, 10), mats.chromeHardware);
      guideRod.position.set(px + inward * 0.175, 2.15, pz);
      g.add(guideRod);

      // Top cylindrical servo/hydraulic lift motor drive pod
      const motor = new THREE.Mesh(driveMotorGeo, mats.structuralSteel);
      motor.position.set(px, 4.74, pz);
      g.add(motor);
      const motorCap = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.chassisFrameBlack);
      motorCap.position.set(px, 4.95, pz);
      g.add(motorCap);

      // Angled corner knee-brace gusset tying tower into overhead crossbeam
      const knee = new THREE.Mesh(createChamferedBoxGeo(0.14, 0.95, 0.16, 0.018), mats.structuralSteel);
      knee.position.set(px + inward * 0.42, 3.86, pz);
      knee.rotation.z = inward * Math.PI * 0.25;
      g.add(knee);
    }

    // Extruded I-beam side tie-girders connecting front & rear towers
    const sideBeam = new THREE.Mesh(createIBeamGeo(0.28, 0.34, 4.74), mats.structuralSteel);
    sideBeam.position.set(px, 4.38, 0);
    g.add(sideBeam);
  }

  // Twin extruded wide-flange I-beam bridge crossbeams spanning the assembly line
  const crossBeamGeo = createIBeamGeo(0.32, 0.38, 6.04);
  crossBeamGeo.rotateY(Math.PI * 0.5);
  for (const pz of [-2.2, 2.2]) {
    const crossBeam = new THREE.Mesh(crossBeamGeo, mats.structuralSteel);
    crossBeam.position.set(0, 4.38, pz);
    crossBeam.castShadow = true;
    g.add(crossBeam);

    // Center valve manifold + domed status beacon on front/rear bridge
    const manifold = new THREE.Mesh(createChamferedBoxGeo(0.68, 0.24, 0.28, 0.02), mats.plcCabinetGray);
    manifold.position.set(0, 4.68, pz);
    g.add(manifold);
  }

  // Curved orange hydraulic supply conduit arching cleanly from right mast to bridge manifold
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.72, 1.8, 2.2),
    new THREE.Vector3(2.58, 3.4, 2.2),
    new THREE.Vector3(1.9, 4.55, 2.2),
    new THREE.Vector3(0.35, 4.72, 2.2),
  ]);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 18, 0.028, 8, false), mats.pneumaticOrange);
  g.add(hose);

  // Twin telescoping hydraulic scissor decking cradles lifting powertrain under the body shell
  const cradlePadGeo = createChamferedBoxGeo(0.32, 0.08, 0.72, 0.016);
  for (const lx of [-0.62, 0.62]) {
    const outerSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.13, 0.34, 14), mats.safetyYellow);
    outerSleeve.position.set(lx, 0.17, 0);
    g.add(outerSleeve);
    const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.44, 12), mats.chromeHardware);
    ram.position.set(lx, 0.46, 0);
    g.add(ram);
    const pad = new THREE.Mesh(cradlePadGeo, mats.chassisFrameBlack);
    pad.position.set(lx, 0.7, 0);
    g.add(pad);
    // Angled scissor stabilizer struts
    for (const sDir of [-1, 1]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.68, 8), mats.structuralSteel);
      strut.position.set(lx, 0.36, sDir * 0.14);
      strut.rotation.x = sDir * 0.58;
      g.add(strut);
    }
  }

  return g;
}

/**
 * 19m Enclosed Ford Rouge Freight Auto-Rack Railcar on twin steel rail bogies for the West Rail Spur.
 */
export function buildAutoRackRailcar(
  mats: FordPlantMaterials,
  carMat: THREE.Material,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const carLen = 19.2;
  const carW = 3.12;
  const deckY = 1.08;

  // Heavy beveled underframe sill beam, side sill channels & underbody brake air reservoir
  const sill = new THREE.Mesh(createChamferedBoxGeo(2.86, 0.34, carLen + 0.56, 0.04, 2), mats.chassisFrameBlack);
  sill.position.y = deckY;
  sill.castShadow = true;
  sill.receiveShadow = true;
  g.add(sill);

  const centerSill = new THREE.Mesh(createChamferedBoxGeo(0.54, 0.42, carLen + 0.92, 0.03, 2), mats.structuralSteel);
  centerSill.position.y = deckY - 0.14;
  g.add(centerSill);

  const airTank = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.2, 14), mats.chassisFrameBlack);
  airTank.rotation.x = Math.PI * 0.5;
  airTank.position.set(0.75, 0.66, 0.6);
  g.add(airTank);

  // Cast-steel end draft-gear pockets & AAR knuckle couplers
  const draftPocketGeo = createChamferedBoxGeo(0.58, 0.36, 0.44, 0.03, 2);
  const couplerShankGeo = createChamferedBoxGeo(0.24, 0.22, 0.48, 0.025, 2);
  const couplerHeadGeo = createChamferedBoxGeo(0.36, 0.3, 0.3, 0.04, 2);
  for (const dir of [-1, 1]) {
    const endZ = dir * (carLen * 0.5 + 0.34);
    const pocket = new THREE.Mesh(draftPocketGeo, mats.chassisFrameBlack);
    pocket.position.set(0, deckY - 0.14, endZ);
    g.add(pocket);

    const shank = new THREE.Mesh(couplerShankGeo, mats.structuralSteel);
    shank.position.set(0, deckY - 0.16, endZ + dir * 0.36);
    g.add(shank);

    const knuckle = new THREE.Mesh(couplerHeadGeo, mats.chassisFrameBlack);
    knuckle.position.set(0.05 * dir, deckY - 0.16, endZ + dir * 0.62);
    g.add(knuckle);
  }

  // Lathed flanged steel railroad wheel profile (revolved around Y, rotated to X axis)
  const railWheelPts = [
    new THREE.Vector2(0.08, -0.075),
    new THREE.Vector2(0.46, -0.075), // Inner flange peak
    new THREE.Vector2(0.46, -0.045),
    new THREE.Vector2(0.425, -0.03), // Tread inner root
    new THREE.Vector2(0.41, 0.068), // Tapered steel tread outer rim
    new THREE.Vector2(0.36, 0.075),
    new THREE.Vector2(0.18, 0.055), // Concave wheel web
    new THREE.Vector2(0.15, 0.072), // Hub boss
    new THREE.Vector2(0.08, 0.072),
  ];
  const railWheelGeo = new THREE.LatheGeometry(railWheelPts, 18);
  const sideFrameGeo = createChamferedBoxGeo(0.18, 0.36, 2.65, 0.03, 2);
  const bolsterGeo = createChamferedBoxGeo(2.38, 0.3, 0.62, 0.03, 2);
  const axleGeo = new THREE.CylinderGeometry(0.075, 0.075, 2.08, 10);
  const springCoilGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.28, 10);

  // Twin steel railroad bogies (4 axles, 8 flanged lathed steel wheels, cast sideframes & spring nests)
  for (const bz of [-6.8, 6.8]) {
    const bolster = new THREE.Mesh(bolsterGeo, mats.chassisFrameBlack);
    bolster.position.set(0, 0.62, bz);
    g.add(bolster);

    for (const sx of [-1.08, 1.08]) {
      const sideFrame = new THREE.Mesh(sideFrameGeo, mats.chassisFrameBlack);
      sideFrame.position.set(sx, 0.56, bz);
      sideFrame.castShadow = true;
      g.add(sideFrame);

      // Coil suspension spring cluster in bogie bolster window
      for (const spZ of [-0.14, 0.14]) {
        const coil = new THREE.Mesh(springCoilGeo, mats.structuralSteel);
        coil.position.set(sx, 0.54, bz + spZ);
        g.add(coil);
      }
    }

    for (const wz of [-0.88, 0.88]) {
      const axle = new THREE.Mesh(axleGeo, mats.structuralSteel);
      axle.rotation.z = Math.PI * 0.5;
      axle.position.set(0, 0.42, bz + wz);
      g.add(axle);

      for (const side of [-1, 1]) {
        const wheel = new THREE.Mesh(railWheelGeo, mats.alloyRim);
        // Inner flange faces inward toward rail centerline
        wheel.rotation.z = side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        wheel.position.set(side * 0.78, 0.42, bz + wz);
        wheel.castShadow = true;
        g.add(wheel);
      }
    }
  }

  // Enclosed corrugated steel auto-rack body with beveled perimeter corners
  const body = new THREE.Mesh(createChamferedBoxGeo(carW, 4.05, carLen, 0.07, 2), carMat);
  body.position.y = deckY + 2.18;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Upper & lower horizontal steel rub-rail chords along both sides
  const sideChordGeo = createChamferedBoxGeo(0.08, 0.14, carLen + 0.04, 0.018, 2);
  for (const sx of [-carW * 0.5 - 0.02, carW * 0.5 + 0.02]) {
    for (const cy of [deckY + 0.24, deckY + 2.18, deckY + 4.08]) {
      const chord = new THREE.Mesh(sideChordGeo, mats.structuralSteel);
      chord.position.set(sx, cy, 0);
      g.add(chord);
    }
  }

  // Curved Arch-Top Extruded Railcar Roof Shell + Galvanized Transverse Roof Ribs
  const halfRW = (carW + 0.14) * 0.5;
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-halfRW, 0);
  roofShape.lineTo(halfRW, 0);
  roofShape.lineTo(halfRW, 0.12);
  roofShape.quadraticCurveTo(0, 0.48, -halfRW, 0.12);
  roofShape.closePath();
  const archRoofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: carLen + 0.14,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 12,
  });
  archRoofGeo.translate(0, 0, -(carLen + 0.14) * 0.5);
  const roofCap = new THREE.Mesh(archRoofGeo, mats.corrugatedMetal);
  roofCap.position.y = deckY + 4.18;
  roofCap.castShadow = true;
  roofCap.receiveShadow = true;
  g.add(roofCap);

  // Vertical exterior beveled steel stiffening ribs along both sides
  const ribGeo = createChamferedBoxGeo(0.09, 3.98, 0.13, 0.02, 2);
  for (let rz = -8.4; rz <= 8.4; rz += 2.1) {
    for (const rx of [-carW * 0.5 - 0.035, carW * 0.5 + 0.035]) {
      const rib = new THREE.Mesh(ribGeo, mats.structuralSteel);
      rib.position.set(rx, deckY + 2.18, rz);
      g.add(rib);
    }
  }

  // End Bi-Fold Auto-Rack Doors, Tubular Safety Ladders (stiles + 8 rungs) & B-End Hand Brake Wheel
  const endDoorPanelGeo = createChamferedBoxGeo(1.18, 3.65, 0.09, 0.025, 2);
  const stileGeo = new THREE.CylinderGeometry(0.022, 0.022, 3.72, 8);
  const rungGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.44, 8);
  for (const dir of [-1, 1]) {
    const ez = dir * (carLen * 0.5 + 0.04);
    for (const dx of [-0.64, 0.64]) {
      const doorLeaf = new THREE.Mesh(endDoorPanelGeo, mats.corrugatedMetal);
      doorLeaf.position.set(dx, deckY + 2.08, ez);
      g.add(doorLeaf);
    }
    // Tubular yellow grab-iron ladder on corner
    const lx = dir * 1.18;
    const lz = dir * (carLen * 0.5 + 0.12);
    for (const stX of [-0.21, 0.21]) {
      const stile = new THREE.Mesh(stileGeo, mats.safetyYellow);
      stile.position.set(lx + stX, deckY + 2.1, lz);
      g.add(stile);
    }
    for (let r = 0; r < 8; r++) {
      const rung = new THREE.Mesh(rungGeo, mats.safetyYellow);
      rung.rotation.z = Math.PI * 0.5;
      rung.position.set(lx, deckY + 0.42 + r * 0.46, lz);
      g.add(rung);
    }
    // Yellow corner sill step stirrup
    const stirrup = new THREE.Mesh(createChamferedBoxGeo(0.36, 0.04, 0.06, 0.01, 2), mats.safetyYellow);
    stirrup.position.set(lx, deckY - 0.34, lz);
    g.add(stirrup);
  }

  // Hand brake wheel on South end
  const brakeWheel = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.024, 8, 18), mats.safetyYellow);
  brakeWheel.position.set(-0.95, deckY + 1.42, carLen * 0.5 + 0.16);
  g.add(brakeWheel);

  return g;
}

/**
 * Automated Wheel & Tire Subassembly Carousel Rack beside the chassis zone.
 */
export function buildTireStackCarousel(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 1.32, 1.32, 0.015);

  // Stepped lathed rotary turntable base pedestal with radial gusset ribs
  const basePts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(1.26, 0),
    new THREE.Vector2(1.24, 0.14),
    new THREE.Vector2(1.12, 0.18),
    new THREE.Vector2(0.32, 0.2),
    new THREE.Vector2(0.24, 0.34),
    new THREE.Vector2(0.001, 0.34),
  ];
  const base = new THREE.Mesh(new THREE.LatheGeometry(basePts, 20), mats.structuralSteel);
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const centerPost = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.55, 14), mats.safetyYellow);
  centerPost.position.y = 1.4;
  centerPost.castShadow = true;
  g.add(centerPost);
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.12, 14), mats.chassisFrameBlack);
  topCap.position.y = 2.7;
  g.add(topCap);

  // Shared contoured automotive truck tire & sculpted concave 5-spoke alloy rim geometries
  const carouselTireGeo = createContouredTireGeo(0.355, 0.185, 0.23);
  const rimDishPts = [
    new THREE.Vector2(0.001, -0.05),
    new THREE.Vector2(0.19, -0.05),
    new THREE.Vector2(0.19, 0.085),
    new THREE.Vector2(0.168, 0.085),
    new THREE.Vector2(0.145, 0.045),
    new THREE.Vector2(0.075, 0.035),
    new THREE.Vector2(0.001, 0.035),
  ];
  const rimDishGeo = new THREE.LatheGeometry(rimDishPts, 16);
  const spokeGeo = createChamferedBoxGeo(0.038, 0.024, 0.14, 0.006, 1);
  const gussetShape = new THREE.Shape();
  gussetShape.moveTo(0, 0);
  gussetShape.lineTo(0.55, 0);
  gussetShape.lineTo(0, -0.24);
  gussetShape.closePath();
  const shelfGussetGeo = new THREE.ExtrudeGeometry(gussetShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 1,
  });
  shelfGussetGeo.translate(0, 0, -0.011);

  for (const sy of [0.55, 1.32, 2.08]) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.08, 0.065, 24), mats.diamondPlate);
    ring.position.y = sy;
    g.add(ring);
    const guardLip = new THREE.Mesh(new THREE.TorusGeometry(1.07, 0.024, 8, 24), mats.safetyYellow);
    guardLip.rotation.x = Math.PI * 0.5;
    guardLip.position.y = sy + 0.04;
    g.add(guardLip);

    // 6 welded triangular steel support gussets under each carousel deck
    for (let gi = 0; gi < 6; gi++) {
      const ga = (gi / 6) * Math.PI * 2;
      const gus = new THREE.Mesh(shelfGussetGeo, mats.structuralSteel);
      gus.position.set(Math.cos(ga) * 0.16, sy - 0.03, Math.sin(ga) * 0.16);
      gus.rotation.y = -ga;
      g.add(gus);
    }

    // 6 Contoured truck tires with concave 5-spoke machined alloy rims & chrome lug nuts
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const tx = Math.cos(ang) * 0.66;
      const tz = Math.sin(ang) * 0.66;

      const tireMesh = new THREE.Mesh(carouselTireGeo, mats.tireRubber);
      tireMesh.position.set(tx, sy + 0.15, tz);
      tireMesh.castShadow = true;
      g.add(tireMesh);

      const rimDisk = new THREE.Mesh(rimDishGeo, mats.alloyRim);
      rimDisk.position.set(tx, sy + 0.15, tz);
      g.add(rimDisk);
      for (let sp = 0; sp < 5; sp++) {
        const sa = (sp / 5) * Math.PI * 2 + ang;
        const spoke = new THREE.Mesh(spokeGeo, mats.alloyRim);
        spoke.position.set(tx + Math.cos(sa) * 0.105, sy + 0.215, tz + Math.sin(sa) * 0.105);
        spoke.rotation.y = -sa + Math.PI * 0.5;
        g.add(spoke);
      }
      const centerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.055, 0.055, 12), mats.chassisFrameBlack);
      centerCap.position.set(tx, sy + 0.205, tz);
      g.add(centerCap);
      // 6 Machined chrome lug nuts seated around each wheel hub
      for (let l = 0; l < 6; l++) {
        const la = (l / 6) * Math.PI * 2;
        const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.028, 6), mats.chromeHardware);
        lug.position.set(tx + Math.cos(la) * 0.085, sy + 0.215, tz + Math.sin(la) * 0.085);
        g.add(lug);
      }
    }
  }
  // Kanban barcode inventory card mounted on the yellow center carousel column
  const colLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.16), mats.kanbanLabelMat);
  colLabel.position.set(0, 1.72, 0.195);
  g.add(colLabel);

  return g;
}

/**
 * Industrial NEMA PLC Control Cabinet with chamfered doors, side enclosure AC chiller, HMI & lathed Andon stack light.
 */
export function buildPlcControlCabinet(
  mats: FordPlantMaterials,
  status: 'green' | 'amber',
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.9, 0.58, 0.015);

  // Recessed black channel plinth with leveling corner pads
  const plinth = new THREE.Mesh(createChamferedBoxGeo(1.38, 0.14, 0.68, 0.014), mats.chassisFrameBlack);
  plinth.position.y = 0.07;
  g.add(plinth);

  const body = new THREE.Mesh(createChamferedBoxGeo(1.36, 1.92, 0.64, 0.022), mats.plcCabinetGray);
  body.position.y = 1.1;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Twin recessed beveled front doors with stainless quarter-turn latch handles
  for (const dx of [-0.325, 0.325]) {
    const door = new THREE.Mesh(createChamferedBoxGeo(0.62, 1.82, 0.035, 0.01), mats.plcCabinetGray);
    door.position.set(dx, 1.1, 0.325);
    g.add(door);
    const latch = new THREE.Mesh(createChamferedBoxGeo(0.032, 0.14, 0.032, 0.008), mats.chromeHardware);
    latch.position.set(dx > 0 ? 0.06 : -0.06, 1.1, 0.35);
    g.add(latch);
  }

  // Side-mounted industrial NEMA enclosure air-conditioner heat exchanger with cooling louvers
  const acUnit = new THREE.Mesh(createChamferedBoxGeo(0.24, 0.86, 0.44, 0.022), mats.plcCabinetGray);
  acUnit.position.set(-0.78, 1.24, 0);
  acUnit.castShadow = true;
  g.add(acUnit);
  for (let ly = 0.96; ly <= 1.52; ly += 0.11) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.04, 0.34), mats.chassisFrameBlack);
    louver.position.set(-0.905, ly, 0);
    g.add(louver);
  }

  // Rotary main-power disconnect switch with safety-yellow lockout backing & red handle
  const discBase = new THREE.Mesh(createChamferedBoxGeo(0.11, 0.16, 0.04, 0.008), mats.safetyYellow);
  discBase.position.set(0.5, 1.54, 0.35);
  g.add(discBase);
  const discLever = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.09, 0.04), mats.firePipeRed);
  discLever.position.set(0.5, 1.54, 0.375);
  discLever.rotation.z = 0.4;
  g.add(discLever);
  // ANSI 480V Arc-Flash Warning Placard & riveted wiring-schematic print pocket on right cabinet door
  const arcPlacard = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.18), mats.warningPlacardMat);
  arcPlacard.position.set(0.28, 1.54, 0.347);
  g.add(arcPlacard);
  const docPocket = new THREE.Mesh(createChamferedBoxGeo(0.32, 0.24, 0.035, 0.006), mats.structuralSteel);
  docPocket.position.set(0.32, 0.72, 0.355);
  g.add(docPocket);
  const docCard = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.18), mats.kanbanLabelMat);
  docCard.position.set(0.32, 0.73, 0.376);
  g.add(docCard);

  // Embedded framed HMI touchscreen with tactile status buttons below
  const hmiBezel = new THREE.Mesh(createChamferedBoxGeo(0.48, 0.34, 0.055, 0.012), mats.chassisFrameBlack);
  hmiBezel.position.set(-0.28, 1.5, 0.35);
  g.add(hmiBezel);
  const hmiScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.41, 0.25), mats.oeeMonitorMat);
  hmiScreen.position.set(-0.28, 1.51, 0.382);
  g.add(hmiScreen);
  for (const [bIdx, bx] of [-0.38, -0.28, -0.18].entries()) {
    const btn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.03, 8),
      bIdx === 0 ? mats.andonGreenMat : bIdx === 1 ? mats.andonAmberMat : mats.beaconRedMat,
    );
    btn.rotation.x = Math.PI * 0.5;
    btn.position.set(bx, 1.24, 0.355);
    g.add(btn);
  }

  // Flanged chrome Andon Light Stack Tower with domed cap
  const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.05, 12), mats.chassisFrameBlack);
  mastBase.position.set(0.45, 2.08, 0);
  g.add(mastBase);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.52, 10), mats.chromeHardware);
  mast.position.set(0.45, 2.35, 0);
  g.add(mast);

  const tiers: Array<[number, THREE.Material]> = [
    [2.64, status === 'green' ? mats.andonGreenMat : mats.structuralSteel],
    [2.78, status === 'amber' ? mats.andonAmberMat : mats.structuralSteel],
    [2.92, mats.chassisFrameBlack],
  ];
  for (const [ty, mat] of tiers) {
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.115, 14), mat);
    lamp.position.set(0.45, ty, 0);
    g.add(lamp);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.057, 0.008, 6, 12), mats.chromeHardware);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(0.45, ty - 0.06, 0);
    g.add(ring);
  }
  const topDome = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.chassisFrameBlack);
  topDome.position.set(0.45, 2.98, 0);
  g.add(topDome);

  return g;
}

/**
 * 15-Ton Twin-Girder Yellow Overhead Bridge Crane spanning the 36m central assembly hall.
 */
export function buildOverheadBridgeCrane(
  mats: FordPlantMaterials,
  spanWidth: number,
  craneY: number,
  trolleyX: number,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Twin parallel beveled box girders with flanged steel top/bottom rails & chamfered web stiffener ribs
  const girderGeo = createChamferedBoxGeo(spanWidth, 0.92, 0.42, 0.045, 2);
  const topRailGeo = createChamferedBoxGeo(spanWidth, 0.12, 0.48, 0.02, 1);
  const stiffGeo = createChamferedBoxGeo(0.09, 0.88, 0.48, 0.016, 1);
  for (const gz of [-1.05, 1.05]) {
    const girder = new THREE.Mesh(girderGeo, mats.craneYellow);
    girder.position.set(0, craneY, gz);
    girder.castShadow = true;
    g.add(girder);

    const topRail = new THREE.Mesh(topRailGeo, mats.structuralSteel);
    topRail.position.set(0, craneY + 0.5, gz);
    g.add(topRail);

    for (let sx = -spanWidth * 0.42; sx <= spanWidth * 0.42; sx += 4.5) {
      const stiff = new THREE.Mesh(stiffGeo, mats.craneYellow);
      stiff.position.set(sx, craneY, gz);
      g.add(stiff);
    }
    // Crisp black-on-yellow 15 TON CAPACITY crane rating plaques on outer girder faces
    const capSign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.76), mats.craneCapacitySignMat);
    capSign.position.set(0, craneY, gz + (gz > 0 ? 0.22 : -0.22));
    if (gz < 0) capSign.rotation.y = Math.PI;
    g.add(capSign);
  }

  // Maintenance inspection walkway catwalk along girder + round tubular yellow handrail & stanchions
  const walk = new THREE.Mesh(createChamferedBoxGeo(spanWidth - 1.2, 0.08, 0.72, 0.015, 1), mats.diamondPlate);
  walk.position.set(0, craneY - 0.1, 1.62);
  g.add(walk);
  const railTube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, spanWidth - 1.2, 10), mats.safetyYellow);
  railTube.rotation.z = Math.PI * 0.5;
  railTube.position.set(0, craneY + 0.85, 1.94);
  g.add(railTube);
  const midRailTube = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, spanWidth - 1.2, 8), mats.safetyYellow);
  midRailTube.rotation.z = Math.PI * 0.5;
  midRailTube.position.set(0, craneY + 0.42, 1.94);
  g.add(midRailTube);
  const stanchionGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.95, 8);
  for (let rx = -spanWidth * 0.45; rx <= spanWidth * 0.45; rx += 3.5) {
    const post = new THREE.Mesh(stanchionGeo, mats.safetyYellow);
    post.position.set(rx, craneY + 0.38, 1.94);
    g.add(post);
  }

  // Heavy end trucks riding on runway girders with double-flanged lathed steel crane wheels
  const craneWheelPts = [
    new THREE.Vector2(0.001, -0.095),
    new THREE.Vector2(0.28, -0.095),
    new THREE.Vector2(0.28, -0.065),
    new THREE.Vector2(0.23, -0.055),
    new THREE.Vector2(0.23, 0.055),
    new THREE.Vector2(0.28, 0.065),
    new THREE.Vector2(0.28, 0.095),
    new THREE.Vector2(0.001, 0.095),
  ];
  const craneWheelGeo = new THREE.LatheGeometry(craneWheelPts, 16);
  for (const ex of [-spanWidth * 0.5, spanWidth * 0.5]) {
    const truck = new THREE.Mesh(createChamferedBoxGeo(0.68, 0.72, 3.6, 0.05, 2), mats.structuralSteel);
    truck.position.set(ex, craneY - 0.12, 0);
    g.add(truck);
    const bumper = new THREE.Mesh(createChamferedBoxGeo(0.72, 0.22, 3.82, 0.032, 2), mats.safetyYellow);
    bumper.position.set(ex, craneY - 0.12, 0);
    g.add(bumper);
    for (const wz of [-1.25, 1.25]) {
      const wheel = new THREE.Mesh(craneWheelGeo, mats.chassisFrameBlack);
      wheel.rotation.z = Math.PI * 0.5;
      wheel.position.set(ex, craneY - 0.38, wz);
      g.add(wheel);
    }
  }

  // Traversing Hoist Trolley + Grooved Wire Rope Drum + Finned Motor + Sculpted Hook Block
  const trolley = new THREE.Group();
  trolley.position.set(trolleyX, craneY + 0.75, 0);
  g.add(trolley);

  const frame = new THREE.Mesh(createChamferedBoxGeo(2.14, 0.36, 2.68, 0.035, 2), mats.structuralSteel);
  trolley.add(frame);

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.45, 16), mats.chassisFrameBlack);
  drum.rotation.z = Math.PI * 0.5;
  drum.position.set(0, 0.38, 0);
  trolley.add(drum);
  for (const fx of [-0.72, 0.72]) {
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 16), mats.craneYellow);
    flange.rotation.z = Math.PI * 0.5;
    flange.position.set(fx, 0.38, 0);
    trolley.add(flange);
  }

  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.82, 14), mats.industrialBlue);
  motor.rotation.z = Math.PI * 0.5;
  motor.position.set(-0.98, 0.38, 0.55);
  trolley.add(motor);

  // Dual steel hoist cables dropping down to beveled sheave hook block & forged hook with safety latch
  for (const cx of [-0.18, 0.18]) {
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.5, 6), mats.chromeHardware);
    cable.position.set(cx, -1.25, 0);
    trolley.add(cable);
  }
  const hookBlock = new THREE.Mesh(createChamferedBoxGeo(0.48, 0.54, 0.3, 0.065, 2), mats.craneYellow);
  hookBlock.position.set(0, -2.55, 0);
  trolley.add(hookBlock);
  // High-visibility black/yellow hazard chevron stripes wrapping the bottom of the crane sheave block
  const hookStripe = new THREE.Mesh(createChamferedBoxGeo(0.5, 0.14, 0.315, 0.015, 1), mats.safetyTape);
  hookStripe.position.set(0, -2.72, 0);
  trolley.add(hookStripe);
  const sheavePin = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.34, 12), mats.chassisFrameBlack);
  sheavePin.rotation.x = Math.PI * 0.5;
  sheavePin.position.set(0, -2.55, 0);
  trolley.add(sheavePin);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.042, 10, 18, Math.PI * 1.4), mats.chassisFrameBlack);
  hook.position.set(0, -2.96, 0);
  hook.rotation.z = Math.PI * 0.8;
  trolley.add(hook);
  const safetyLatch = new THREE.Mesh(createChamferedBoxGeo(0.14, 0.025, 0.025, 0.006, 1), mats.chromeHardware);
  safetyLatch.position.set(0.08, -2.87, 0);
  safetyLatch.rotation.z = -0.62;
  trolley.add(safetyLatch);

  return g;
}

/**
 * Steel A-Frame Glass Sequencing Rack with forklift pockets, rubber cushions & laminated windshields.
 */
export function buildWindshieldAFrameRack(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 1.05, 1.3, 0.015);

  const base = new THREE.Mesh(createChamferedBoxGeo(1.48, 0.11, 2.08, 0.024, 2), mats.industrialBlue);
  base.position.y = 0.08;
  base.castShadow = true;
  g.add(base);
  // Chamfered forklift entry skid runners + 4 rounded yellow corner bumper boots
  for (const rx of [-0.56, 0.56]) {
    const runner = new THREE.Mesh(createChamferedBoxGeo(0.14, 0.065, 2.06, 0.014, 1), mats.chassisFrameBlack);
    runner.position.set(rx, 0.032, 0);
    g.add(runner);
  }
  for (const bx of [-0.73, 0.73]) {
    for (const bz of [-1.02, 1.02]) {
      const boot = new THREE.Mesh(createChamferedBoxGeo(0.1, 0.13, 0.1, 0.022, 2), mats.safetyYellow);
      boot.position.set(bx, 0.085, bz);
      g.add(boot);
    }
  }

  for (const pz of [-0.92, 0, 0.92]) {
    for (const sign of [-1, 1]) {
      const leg = new THREE.Mesh(createChamferedBoxGeo(0.085, 1.72, 0.085, 0.016, 2), mats.industrialBlue);
      leg.position.set(sign * 0.32, 0.95, pz);
      leg.rotation.z = sign * 0.26;
      g.add(leg);
      // Molded rounded EPDM rubber bumper cushions facing the curved windshields
      const pad = new THREE.Mesh(createChamferedBoxGeo(0.038, 1.48, 0.065, 0.01, 1), mats.tireRubber);
      pad.position.set(sign * 0.36, 0.95, pz);
      pad.rotation.z = sign * 0.26;
      g.add(pad);
    }
    const topBar = new THREE.Mesh(createChamferedBoxGeo(0.24, 0.085, 0.085, 0.016, 2), mats.safetyYellow);
    topBar.position.set(0, 1.76, pz);
    g.add(topBar);
  }
  const ridge = new THREE.Mesh(createChamferedBoxGeo(0.12, 0.1, 1.96, 0.018, 2), mats.safetyYellow);
  ridge.position.set(0, 1.76, 0);
  g.add(ridge);

  // Stacked authentically curved convex laminated automotive windshields leaning against both padded faces
  const curvedGlassGeo = createCurvedWindshieldGeo(1.66, 0.88, 0.026, 0.085);
  for (const side of [-1, 1]) {
    for (let layer = 0; layer < 3; layer++) {
      const pane = new THREE.Mesh(curvedGlassGeo, mats.truckGlass);
      pane.position.set(side * (0.33 + layer * 0.062), 0.98, 0);
      pane.rotation.z = side * 0.24;
      if (side < 0) pane.rotation.y = Math.PI;
      g.add(pane);
    }
    const strap = new THREE.Mesh(createChamferedBoxGeo(0.028, 0.055, 1.88, 0.008, 1), mats.safetyYellow);
    strap.position.set(side * 0.5, 0.96, 0);
    g.add(strap);
  }
  // Kanban laminated windshield batch cards on both end faces of A-frame base
  for (const ez of [-1.045, 1.045]) {
    const rackCard = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.22), mats.kanbanLabelMat);
    rackCard.position.set(0, 0.42, ez);
    if (ez < 0) rackCard.rotation.y = Math.PI;
    g.add(rackCard);
  }

  return g;
}

/**
 * Palletized Ford F-150 Lightning Extruded Aluminum EV Battery Pack on Open Forklift Steel Shipping Skid.
 */
export function buildEvBatterySkidPallet(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 1.12, 1.68, 0.015);

  // Open forklift-pocket satin powder-coated steel frame skid with 4 corner stacking posts
  for (const sx of [-0.82, 0.82]) {
    const rail = new THREE.Mesh(createChamferedBoxGeo(0.12, 0.14, 2.75, 0.015), mats.industrialBlue);
    rail.position.set(sx, 0.12, 0);
    rail.castShadow = true;
    g.add(rail);
  }
  for (const sz of [-1.32, -0.44, 0.44, 1.32]) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.1, 0.12), mats.industrialBlue);
    cross.position.set(0, 0.12, sz);
    g.add(cross);
  }
  for (const cx of [-0.82, 0.82]) {
    for (const cz of [-1.3, 1.3]) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.16), mats.chassisFrameBlack);
      foot.position.set(cx, 0.035, cz);
      g.add(foot);
      const stackPin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.46, 8), mats.safetyYellow);
      stackPin.position.set(cx, 0.36, cz);
      g.add(stackPin);
    }
  }

  // Beveled extruded aluminum EV battery pack enclosure with bolted cooling ribs & HV junction box
  const tray = new THREE.Mesh(createChamferedBoxGeo(1.52, 0.28, 2.42, 0.035), mats.evBatterySilver);
  tray.position.y = 0.33;
  tray.castShadow = true;
  tray.receiveShadow = true;
  g.add(tray);

  const flange = new THREE.Mesh(createChamferedBoxGeo(1.6, 0.04, 2.5, 0.008), mats.structuralSteel);
  flange.position.y = 0.26;
  g.add(flange);

  for (let rz = -0.9; rz <= 0.9; rz += 0.45) {
    const rib = new THREE.Mesh(createChamferedBoxGeo(1.46, 0.055, 0.09, 0.01), mats.structuralSteel);
    rib.position.set(0, 0.49, rz);
    g.add(rib);
  }

  const hvBox = new THREE.Mesh(createChamferedBoxGeo(0.48, 0.18, 0.36, 0.022), mats.chassisFrameBlack);
  hvBox.position.set(0, 0.54, -0.94);
  g.add(hvBox);
  // Crisp ANSI High-Voltage warning decal on top of HV junction box + Kanban serial label on tray side
  const hvWarn = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.21), mats.warningPlacardMat);
  hvWarn.rotation.x = -Math.PI * 0.5;
  hvWarn.position.set(0, 0.635, -0.94);
  g.add(hvWarn);
  const battLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.18), mats.kanbanLabelMat);
  battLabel.position.set(0.42, 0.34, 1.215);
  g.add(battLabel);

  // Machined stainless perimeter flange bolts securing the extruded aluminum battery case
  for (const bx of [-0.77, 0.77]) {
    for (let bz = -1.12; bz <= 1.12; bz += 0.32) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.026, 6), mats.chromeHardware);
      bolt.position.set(bx, 0.292, bz);
      g.add(bolt);
    }
  }

  const hvCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.24, 0.54, -0.92),
    new THREE.Vector3(0.42, 0.58, -0.72),
    new THREE.Vector3(0.32, 0.48, -0.45),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(hvCurve, 10, 0.03, 8, false), mats.pneumaticOrange));

  const busbar = new THREE.Mesh(createChamferedBoxGeo(0.28, 0.055, 0.14, 0.008), mats.copperBusbar);
  busbar.position.set(-0.36, 0.52, -0.94);
  g.add(busbar);

  return g;
}

/**
 * Ford Dearborn "Doors-Off" Wheeled Sub-Assembly Carrier Rack holding 4 contoured crew-cab truck doors.
 */
export function buildDoorOffCarrierRack(
  mats: FordPlantMaterials,
  paintMat: THREE.MeshPhysicalMaterial,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.88, 1.42, 0.015);

  const frame = new THREE.Mesh(createChamferedBoxGeo(1.18, 0.1, 2.48, 0.018), mats.safetyYellow);
  frame.position.y = 0.2;
  frame.castShadow = true;
  g.add(frame);

  for (const cx of [-0.48, 0.48]) {
    for (const cz of [-1.06, 1.06]) {
      const caster = createSwivelCaster(mats, 0.068);
      caster.position.set(cx, 0, cz);
      g.add(caster);
    }
  }

  // Side protective tubular steel guard hoops separating doors
  for (const dz of [-1.18, -0.64, 0.0, 0.64, 1.18]) {
    const hoop = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.54, 0.24, dz),
      new THREE.Vector3(-0.54, 1.05, dz),
      new THREE.Vector3(0.54, 1.05, dz),
      new THREE.Vector3(0.54, 0.24, dz),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(hoop, 10, 0.02, 6, false), mats.structuralSteel));
  }

  for (const dz of [-0.95, -0.32, 0.32, 0.95]) {
    const doorLower = new THREE.Mesh(createChamferedBoxGeo(0.98, 0.78, 0.11, 0.022), paintMat);
    doorLower.position.set(0, 0.8, dz);
    doorLower.castShadow = true;
    g.add(doorLower);

    // Sculpted window frame rails surrounding tinted door glass
    const topArch = new THREE.Mesh(createChamferedBoxGeo(0.92, 0.055, 0.065, 0.01), paintMat);
    topArch.position.set(0, 1.62, dz);
    g.add(topArch);
    for (const px of [-0.44, 0.44]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.48, 0.06), paintMat);
      pillar.position.set(px, 1.38, dz);
      g.add(pillar);
    }
    const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.44, 0.036), mats.truckGlass);
    doorGlass.position.set(0, 1.38, dz);
    g.add(doorGlass);

    const handle = new THREE.Mesh(createChamferedBoxGeo(0.17, 0.045, 0.14, 0.01), mats.chromeHardware);
    handle.position.set(0.26, 0.98, dz);
    g.add(handle);
  }

  return g;
}

/**
 * Mobile Quality Audit & Paint-Gauge Metrology Cart (swivel casters, recessed drawers, scanner, keyboard & dual monitor).
 */
export function buildInspectionKioskCart(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.58, 0.48, 0.015);

  // 4 heavy-duty swivel casters supporting a raised steel base plinth
  for (const cx of [-0.36, 0.36]) {
    for (const cz of [-0.22, 0.22]) {
      const caster = createSwivelCaster(mats, 0.062);
      caster.position.set(cx, 0, cz);
      g.add(caster);
    }
  }
  const baseTray = new THREE.Mesh(createChamferedBoxGeo(0.88, 0.06, 0.6, 0.012), mats.chassisFrameBlack);
  baseTray.position.y = 0.16;
  g.add(baseTray);

  // Chamfered powder-coated Ford-blue metrology cabinet body with 3 recessed beveled tool drawers & chrome pulls
  const cabinet = new THREE.Mesh(createChamferedBoxGeo(0.84, 0.86, 0.56, 0.025), mats.industrialBlue);
  cabinet.position.y = 0.62;
  cabinet.castShadow = true;
  cabinet.receiveShadow = true;
  g.add(cabinet);

  for (let d = 0; d < 3; d++) {
    const dy = 0.35 + d * 0.22;
    const drawerFace = new THREE.Mesh(createChamferedBoxGeo(0.74, 0.18, 0.03, 0.008), mats.industrialBlue);
    drawerFace.position.set(0, dy, 0.285);
    g.add(drawerFace);
    const pull = new THREE.Mesh(createChamferedBoxGeo(0.56, 0.026, 0.035, 0.006), mats.chromeHardware);
    pull.position.set(0, dy + 0.03, 0.31);
    g.add(pull);
  }

  // Yellow corner rubber bumper strips & curved tubular chrome push handle
  for (const bx of [-0.42, 0.42]) {
    for (const bz of [-0.28, 0.28]) {
      const bump = new THREE.Mesh(createChamferedBoxGeo(0.05, 0.84, 0.05, 0.01), mats.chassisFrameBlack);
      bump.position.set(bx, 0.62, bz);
      g.add(bump);
    }
  }
  const pushCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.42, 0.94, -0.2),
    new THREE.Vector3(0.54, 1.04, -0.2),
    new THREE.Vector3(0.54, 1.04, 0.2),
    new THREE.Vector3(0.42, 0.94, 0.2),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(pushCurve, 14, 0.018, 8, false), mats.chromeHardware));

  // Stainless lipped worktop with 3-sided raised perimeter tool rim + keyboard + wireless barcode scanner gun & digital caliper
  const topDeck = new THREE.Mesh(createChamferedBoxGeo(0.9, 0.055, 0.62, 0.016, 2), mats.diamondPlate);
  topDeck.position.y = 1.08;
  g.add(topDeck);
  const rearLip = new THREE.Mesh(createChamferedBoxGeo(0.9, 0.048, 0.03, 0.008, 1), mats.structuralSteel);
  rearLip.position.set(0, 1.125, -0.295);
  g.add(rearLip);
  for (const sx of [-0.435, 0.435]) {
    const sideLip = new THREE.Mesh(createChamferedBoxGeo(0.03, 0.048, 0.61, 0.008, 1), mats.structuralSteel);
    sideLip.position.set(sx, 1.125, 0);
    g.add(sideLip);
  }
  const keyboard = new THREE.Mesh(createChamferedBoxGeo(0.44, 0.025, 0.18, 0.008, 2), mats.chassisFrameBlack);
  keyboard.position.set(-0.08, 1.12, 0.14);
  g.add(keyboard);
  // Sculpted wireless industrial barcode scanner & tilted charging cradle
  const scannerAssy = buildBarcodeScannerAssembly(mats);
  scannerAssy.position.set(0.3, 1.108, 0.1);
  scannerAssy.rotation.y = -0.35;
  g.add(scannerAssy);
  // Precision stainless digital vernier caliper with extruded inside/outside measuring jaws & LCD carriage
  const vernierCaliper = buildDigitalVernierCaliper(mats);
  vernierCaliper.position.set(-0.22, 1.108, -0.09);
  vernierCaliper.rotation.y = 0.24;
  g.add(vernierCaliper);
  // Handheld ultrasonic paint-thickness & panel-gap gauge resting beside keyboard
  const paintGauge = buildUltrasonicPaintGauge(mats);
  paintGauge.position.set(0.12, 1.108, -0.11);
  paintGauge.rotation.y = -0.42;
  g.add(paintGauge);
  // Metrology calibration certificate & QA audit sticker on cabinet side + recessed rear service door (-Z)
  const calLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.18), mats.kanbanLabelMat);
  calLabel.rotation.y = -Math.PI * 0.5;
  calLabel.position.set(-0.425, 0.72, 0);
  g.add(calLabel);

  // Rear service access panel with brushed steel frame, cooling louver bank, QA placard & coiled power cord
  const rearPanel = new THREE.Mesh(createChamferedBoxGeo(0.72, 0.72, 0.024, 0.006), mats.plcCabinetGray);
  rearPanel.position.set(0, 0.62, -0.282);
  g.add(rearPanel);
  for (let ly = 0.34; ly <= 0.54; ly += 0.065) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.022, 0.014), mats.chassisFrameBlack);
    louver.position.set(0, ly, -0.296);
    g.add(louver);
  }
  const rearQaLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.2), mats.kanbanLabelMat);
  rearQaLabel.rotation.y = Math.PI;
  rearQaLabel.position.set(-0.16, 0.78, -0.297);
  g.add(rearQaLabel);
  const rearWarn = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.16), mats.warningPlacardMat);
  rearWarn.rotation.y = Math.PI;
  rearWarn.position.set(0.18, 0.78, -0.297);
  g.add(rearWarn);
  const cordCoil = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 6, 14), mats.pneumaticOrange);
  cordCoil.position.set(0.22, 0.45, -0.31);
  g.add(cordCoil);

  // Articulated aluminum monitor mast + VESA bracket + beveled QA terminal display + green Pass beacon
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.56, 12), mats.alloyRim);
  post.position.set(0, 1.38, -0.18);
  g.add(post);
  const vesaArm = new THREE.Mesh(createChamferedBoxGeo(0.14, 0.12, 0.14, 0.015), mats.chassisFrameBlack);
  vesaArm.position.set(0, 1.56, -0.14);
  g.add(vesaArm);

  const mon = new THREE.Mesh(createChamferedBoxGeo(0.62, 0.4, 0.055, 0.014), mats.chassisFrameBlack);
  mon.position.set(0, 1.58, -0.07);
  mon.rotation.x = -0.18;
  mon.castShadow = true;
  g.add(mon);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.33), mats.oeeMonitorMat);
  screen.position.set(0, 1.58, -0.038);
  screen.rotation.x = -0.18;
  g.add(screen);

  const passBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.08, 10), mats.andonGreenMat);
  passBeacon.position.set(0, 1.71, -0.18);
  g.add(passBeacon);

  return g;
}

/**
 * Column-mounted Fire Extinguisher Cabinet (with internal lathed cylinder) & Sculpted Green Eyewash Basin Station.
 */
export function buildColumnSafetyStation(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Recessed beveled red fire cabinet frame + glass door + chrome handle + internal lathed extinguisher
  const fireBox = new THREE.Mesh(createChamferedBoxGeo(0.36, 0.78, 0.24, 0.018), mats.firePipeRed);
  fireBox.position.set(0, 1.5, 0.13);
  fireBox.castShadow = true;
  g.add(fireBox);

  const cavity = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.62, 0.06), mats.chassisFrameBlack);
  cavity.position.set(0, 1.5, 0.23);
  g.add(cavity);

  // Lathed internal fire extinguisher tank with brass valve
  const extPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.075, 0),
    new THREE.Vector2(0.075, 0.38),
    new THREE.Vector2(0.06, 0.45),
    new THREE.Vector2(0.025, 0.47),
    new THREE.Vector2(0.025, 0.52),
    new THREE.Vector2(0.001, 0.52),
  ];
  const ext = new THREE.Mesh(new THREE.LatheGeometry(extPts, 12), mats.firePipeRed);
  ext.position.set(0, 1.22, 0.2);
  g.add(ext);
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.14, 0.035), mats.chromeHardware);
  handle.position.set(0.14, 1.5, 0.265);
  g.add(handle);

  const glassWindow = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.52), mats.controlRoomGlass);
  glassWindow.position.set(0, 1.52, 0.262);
  g.add(glassWindow);

  // Lathed stainless/green emergency eyewash bowl + twin spray nozzles + illuminated sign above
  const bowlPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.04, 0),
    new THREE.Vector2(0.055, 0.04),
    new THREE.Vector2(0.16, 0.12),
    new THREE.Vector2(0.175, 0.14),
    new THREE.Vector2(0.155, 0.14),
    new THREE.Vector2(0.04, 0.06),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 14), mats.safetyYellow);
  bowl.position.set(0, 0.94, 0.26);
  g.add(bowl);
  const eyewashPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.96, 8), mats.conduitGalvanized);
  eyewashPipe.position.set(0, 0.48, 0.26);
  g.add(eyewashPipe);

  const eyewashSign = new THREE.Mesh(createChamferedBoxGeo(0.4, 0.24, 0.045, 0.01), mats.andonGreenMat);
  eyewashSign.position.set(0, 2.1, 0.06);
  g.add(eyewashSign);

  return g;
}

/**
 * Overhead Pneumatic & Power Tooling Festoon Rail with coiled orange/blue air hose drops & beveled station monitors.
 */
export function buildOverheadToolingFestoon(
  mats: FordPlantMaterials,
  length: number,
  railY: number,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Extruded C-track festoon rail profile (top flange + web + bottom lips)
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, length), mats.conduitGalvanized);
  railTop.position.y = railY + 0.08;
  g.add(railTop);
  const railWeb = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, length), mats.conduitGalvanized);
  railWeb.position.y = railY;
  g.add(railWeb);

  const dropStep = 14.0;
  for (let z = -length * 0.44; z <= length * 0.44; z += dropStep) {
    const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 4.6, 6), mats.structuralSteel);
    hanger.position.set(0, railY + 2.3, z);
    g.add(hanger);

    // Sliding festoon trolley carriage + true helical pneumatic air-hose drops with suspended air-ratchet tools
    const carriage = new THREE.Mesh(createChamferedBoxGeo(0.22, 0.12, 0.34, 0.015), mats.safetyYellow);
    carriage.position.set(0, railY - 0.08, z + 0.2);
    g.add(carriage);

    const orangeToolDrop = buildPneumaticFestoonDrop(mats, mats.pneumaticOrange, 2.28);
    orangeToolDrop.position.set(0, railY - 0.1, z);
    g.add(orangeToolDrop);

    const blueToolDrop = buildPneumaticFestoonDrop(mats, mats.pneumaticBlue, 2.05);
    blueToolDrop.position.set(0, railY - 0.1, z + 0.42);
    g.add(blueToolDrop);

    // Ruggedized industrial station torque/OEE display housing with anti-glare visor hood, twin drop pipes & status cap
    const monBox = new THREE.Mesh(createChamferedBoxGeo(0.16, 0.58, 0.92, 0.02), mats.chassisFrameBlack);
    monBox.position.set(0, railY - 0.55, z + 2.8);
    g.add(monBox);
    const monVisor = new THREE.Mesh(createChamferedBoxGeo(0.24, 0.035, 0.96, 0.008), mats.structuralSteel);
    monVisor.position.set(0, railY - 0.25, z + 2.8);
    g.add(monVisor);
    for (const dz of [-0.28, 0.28]) {
      const dropPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.32, 8), mats.conduitGalvanized);
      dropPipe.position.set(0, railY - 0.14, z + 2.8 + dz);
      g.add(dropPipe);
    }
    const monLed = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.06, 8), mats.andonGreenMat);
    monLed.position.set(0, railY - 0.2, z + 2.8);
    g.add(monLed);
    const screenL = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.48), mats.oeeMonitorMat);
    screenL.rotation.y = Math.PI * 0.5;
    screenL.position.set(0.085, railY - 0.55, z + 2.8);
    g.add(screenL);
    const screenR = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.48), mats.oeeMonitorMat);
    screenR.rotation.y = -Math.PI * 0.5;
    screenR.position.set(-0.085, railY - 0.55, z + 2.8);
    g.add(screenR);
  }

  return g;
}

/**
 * Gloss Red 5-Drawer Rolling Industrial Mechanics Tool Chest with recessed drawers, swivel casters & top tools.
 */
export function buildRollingToolChest(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.68, 0.48, 0.015);

  for (const cx of [-0.46, 0.46]) {
    for (const cz of [-0.21, 0.21]) {
      const caster = createSwivelCaster(mats, 0.06);
      caster.position.set(cx, 0, cz);
      g.add(caster);
    }
  }

  const body = new THREE.Mesh(createChamferedBoxGeo(1.14, 0.86, 0.58, 0.022), mats.toolChestRed);
  body.position.y = 0.58;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Protective vertical black rubber corner bumpers
  for (const bx of [-0.57, 0.57]) {
    for (const bz of [-0.29, 0.29]) {
      const guard = new THREE.Mesh(createChamferedBoxGeo(0.04, 0.84, 0.04, 0.008), mats.chassisFrameBlack);
      guard.position.set(bx, 0.58, bz);
      g.add(guard);
    }
  }

  // Textured anti-slip rubber top mat with raised tool rim holding a complete multi-part mechanics tool spread
  const topMat = new THREE.Mesh(createChamferedBoxGeo(1.16, 0.045, 0.6, 0.01), mats.tireRubber);
  topMat.position.y = 1.03;
  g.add(topMat);
  const deckY = 1.052;

  // Blue shop-towel roll on left corner with recessed cardboard inner spool core
  const ragRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.22, 16), mats.pneumaticBlue);
  ragRoll.position.set(-0.46, deckY + 0.11, -0.17);
  ragRoll.castShadow = true;
  g.add(ragRoll);
  const ragCoreTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.223, 14), mats.palletCrateMat);
  ragCoreTube.position.set(-0.46, deckY + 0.11, -0.17);
  g.add(ragCoreTube);
  const ragCoreHollow = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.226, 14), mats.chassisFrameBlack);
  ragCoreHollow.position.set(-0.46, deckY + 0.11, -0.17);
  g.add(ragCoreHollow);

  // Standing Cordless Brushless 1/2" Industrial Impact Wrench + 20V rapid charger dock & magnetic bolt bowl
  const impactGun = buildCordlessImpactWrench(mats, {
    bodyMat: mats.toolChestRed,
    accentMat: mats.safetyYellow,
    withTorqueRing: true,
    withSocket: true,
  });
  impactGun.position.set(-0.27, deckY, 0.06);
  impactGun.rotation.y = 0.62;
  g.add(impactGun);

  const chargerAndTray = buildToolBatteryChargerAndTray(mats);
  chargerAndTray.position.set(-0.18, deckY, -0.17);
  g.add(chargerAndTray);

  // Graduated 8-Piece Deep-Well Metric Chrome Socket Rail (10mm–22mm)
  const socketRail = buildMetricSocketRailSet(mats);
  socketRail.position.set(0.28, deckY, -0.18);
  socketRail.rotation.y = -0.06;
  g.add(socketRail);

  // Calibrated Micrometer-Click 1/2" Torque Wrench resting diagonally across front-right mat
  const torqueWrench = buildMicrometerTorqueWrench(mats);
  torqueWrench.position.set(0.23, deckY, 0.02);
  torqueWrench.rotation.y = 0.16;
  g.add(torqueWrench);

  // Forged Ball-Peen Shop Hammer & Precision Stainless Digital Vernier Caliper on front lip
  const shopHammer = buildIndustrialHammer(mats);
  shopHammer.position.set(0.26, deckY, 0.18);
  shopHammer.rotation.y = -0.22;
  g.add(shopHammer);

  const benchCaliper = buildDigitalVernierCaliper(mats);
  benchCaliper.position.set(-0.42, deckY, 0.18);
  benchCaliper.rotation.y = 1.48;
  g.add(benchCaliper);

  // 5 individually beveled drawers — bottom 4 closed, top drawer (#4) pulled open on ball-bearing slides
  // revealing an open-top steel tray with dark shadow-foam organizer packed with forged chrome wrenches, screwdrivers & pliers
  for (let d = 0; d < 5; d++) {
    const dy = 0.25 + d * 0.155;
    const isTopDrawer = d === 4;
    const pullOutZ = isTopDrawer ? 0.30 : 0;

    const drawerFace = new THREE.Mesh(createChamferedBoxGeo(1.02, 0.125, 0.028, 0.006), mats.toolChestRed);
    drawerFace.position.set(0, dy, 0.295 + pullOutZ);
    drawerFace.castShadow = true;
    g.add(drawerFace);

    const pull = new THREE.Mesh(createChamferedBoxGeo(0.96, 0.024, 0.032, 0.005), mats.chromeHardware);
    pull.position.set(0, dy + 0.025, 0.315 + pullOutZ);
    g.add(pull);

    const idxStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.018), mats.kanbanLabelMat);
    idxStrip.position.set(-0.28, dy + 0.025, 0.332 + pullOutZ);
    g.add(idxStrip);

    if (isTopDrawer) {
      // True open-top steel drawer box (thin floor plate + thin left/right/rear walls) so tools are 100% visible
      const trayDepth = 0.34;
      const trayZCenter = 0.295 + pullOutZ - 0.014 - trayDepth * 0.5; // 0.411 (spans z=0.241..0.581)
      const trayFloorY = dy - 0.054;

      const trayFloor = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.012, trayDepth), mats.chassisFrameBlack);
      trayFloor.position.set(0, trayFloorY, trayZCenter);
      trayFloor.receiveShadow = true;
      g.add(trayFloor);

      for (const wx of [-0.483, 0.483]) {
        const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.088, trayDepth), mats.chassisFrameBlack);
        sideWall.position.set(wx, dy - 0.016, trayZCenter);
        g.add(sideWall);
      }

      const rearWall = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.088, 0.014), mats.chassisFrameBlack);
      rearWall.position.set(0, dy - 0.016, trayZCenter - trayDepth * 0.5 + 0.007);
      g.add(rearWall);

      // Dark EVA shadow-foam organizer bed sitting cleanly inside the open drawer cavity
      const foamBed = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.016, 0.31), mats.tireRubber);
      foamBed.position.set(0, trayFloorY + 0.014, trayZCenter + 0.006);
      foamBed.receiveShadow = true;
      g.add(foamBed);

      // Dual chrome ball-bearing telescopic drawer rails on left & right flanks
      for (const rx of [-0.498, 0.498]) {
        const slideRail = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.032, 0.32), mats.chromeHardware);
        slideRail.position.set(rx, dy - 0.016, trayZCenter);
        g.add(slideRail);
      }

      const foamTopY = trayFloorY + 0.022;
      // Center tools in the exposed front half (z=0.31..0.57) completely clear of the top mat overhang (z=0.30)
      const drawerZCenter = 0.44;

      // 4 Graduated Forged Chrome-Vanadium Combination Wrenches neatly aligned in left shadow-foam bay
      FORD_COMBINATION_WRENCH_SET.forEach((wSpec, wi) => {
        const wrench = buildCombinationWrench(mats, wSpec);
        wrench.position.set(-0.22 + wi * 0.014, foamTopY, drawerZCenter - 0.075 + wi * 0.05);
        g.add(wrench);
      });

      // 2 Cushion-Grip Precision Screwdrivers (red Phillips & yellow flathead) + Needle-Nose Pliers in right bay
      const phillips = buildPrecisionScrewdriver(mats, mats.toolChestRed, 0.145);
      phillips.position.set(0.2, foamTopY, drawerZCenter - 0.07);
      g.add(phillips);

      const flathead = buildPrecisionScrewdriver(mats, mats.safetyYellow, 0.165);
      flathead.position.set(0.2, foamTopY, drawerZCenter - 0.005);
      g.add(flathead);

      const pliers = buildNeedleNosePliers(mats);
      pliers.position.set(0.24, foamTopY, drawerZCenter + 0.065);
      pliers.rotation.y = 0.08;
      g.add(pliers);
    }
  }
  const lockCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), mats.chromeHardware);
  lockCyl.rotation.x = Math.PI * 0.5;
  lockCyl.position.set(0.42, 0.96, 0.3);
  g.add(lockCyl);

  // Curved tubular chrome side push bar
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.57, 0.92, -0.22),
    new THREE.Vector3(0.68, 0.92, -0.2),
    new THREE.Vector3(0.68, 0.92, 0.2),
    new THREE.Vector3(0.57, 0.92, 0.22),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 12, 0.018, 8, false), mats.chromeHardware));

  return g;
}

/**
 * Industrial Safety Optical Light-Curtain Tower with flanged bolted base, extruded channel housing & LED beacon cap.
 */
export function buildOpticalLightCurtain(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const base = new THREE.Mesh(createChamferedBoxGeo(0.36, 0.055, 0.36, 0.012), mats.chassisFrameBlack);
  base.position.y = 0.028;
  g.add(base);
  for (const bx of [-0.13, 0.13]) {
    for (const bz of [-0.13, 0.13]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 6), mats.chromeHardware);
      bolt.position.set(bx, 0.065, bz);
      g.add(bolt);
    }
  }

  const mast = new THREE.Mesh(createChamferedBoxGeo(0.15, 1.85, 0.15, 0.022), mats.safetyYellow);
  mast.position.y = 0.97;
  mast.castShadow = true;
  g.add(mast);

  // Recessed smoked optical emitter bar + black mounting collars
  const opticLens = new THREE.Mesh(createChamferedBoxGeo(0.06, 1.56, 0.075, 0.01), mats.chassisFrameBlack);
  opticLens.position.set(0.065, 0.98, 0);
  g.add(opticLens);
  for (const cy of [0.24, 1.76]) {
    const collar = new THREE.Mesh(createChamferedBoxGeo(0.18, 0.06, 0.18, 0.01), mats.structuralSteel);
    collar.position.set(0, cy, 0);
    g.add(collar);
  }

  // Lathed domed green status indicator beacon on top
  const capPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.062, 0),
    new THREE.Vector2(0.055, 0.09),
    new THREE.Vector2(0.038, 0.12),
    new THREE.Vector2(0.001, 0.13),
  ];
  const statusCap = new THREE.Mesh(new THREE.LatheGeometry(capPts, 12), mats.andonGreenMat);
  statusCap.position.y = 1.9;
  g.add(statusCap);

  return g;
}

/**
 * Robotic Glass-Cell Urethane Adhesive Dispensing Skid with lathed ribbed 55-gallon steel drums & follower pump.
 */
export function buildUrethaneDispenseUnit(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.98, 0.68, 0.015);

  // Yellow beveled spill-containment pallet deck with dark recessed sump grate
  const spillDeck = new THREE.Mesh(createChamferedBoxGeo(1.64, 0.15, 0.98, 0.02), mats.safetyYellow);
  spillDeck.position.y = 0.075;
  spillDeck.castShadow = true;
  g.add(spillDeck);
  const grate = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.025, 0.82), mats.chassisFrameBlack);
  grate.position.y = 0.155;
  g.add(grate);

  const drumGeo = create55GallonDrumGeo(0.295, 0.88);
  for (const [idx, dx] of [-0.43, 0.43].entries()) {
    const drum = new THREE.Mesh(drumGeo, idx === 0 ? mats.industrialBlue : mats.structuralSteel);
    drum.position.set(dx, 0.16, 0);
    drum.castShadow = true;
    drum.receiveShadow = true;
    g.add(drum);

    // Chrome twin-post hydraulic follower ram columns + flanged collars
    for (const px of [-0.34, 0.34]) {
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.82, 10), mats.structuralSteel);
      sleeve.position.set(dx + px, 0.56, 0);
      g.add(sleeve);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.72, 8), mats.chromeHardware);
      rod.position.set(dx + px, 1.3, 0);
      g.add(rod);
    }

    // Beveled pneumatic follower pump crosshead + pressure gauge dial
    const pumpHead = new THREE.Mesh(createChamferedBoxGeo(0.8, 0.18, 0.26, 0.022), mats.plcCabinetGray);
    pumpHead.position.set(dx, 1.66, 0);
    pumpHead.castShadow = true;
    g.add(pumpHead);
    const motorTop = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.28, 12), mats.chassisFrameBlack);
    motorTop.position.set(dx, 1.88, 0);
    g.add(motorTop);
    // Stainless-bezeled analog PSI pressure gauge + warning placard on pump crosshead
    const gaugeHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.032, 14), mats.chromeHardware);
    gaugeHousing.rotation.x = Math.PI * 0.5;
    gaugeHousing.position.set(dx + 0.18, 1.66, 0.145);
    g.add(gaugeHousing);
    const gaugeFace = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), mats.pressureGaugeMat);
    gaugeFace.position.set(dx + 0.18, 1.66, 0.163);
    g.add(gaugeFace);
    const pumpWarn = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.12), mats.warningPlacardMat);
    pumpWarn.position.set(dx - 0.16, 1.66, 0.133);
    g.add(pumpWarn);
  }

  // Heated orange adhesive supply hoses looping cleanly into central manifold
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.43, 1.72, 0),
    new THREE.Vector3(0.0, 2.15, -0.22),
    new THREE.Vector3(0.43, 1.72, 0),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 14, 0.028, 8, false), mats.pneumaticOrange));

  return g;
}

/**
 * Ergonomic Black Anti-Fatigue Rubber Floor Mat with beveled safety yellow trip-free edging.
 */
export function buildOperatorFloorMat(
  mats: FordPlantMaterials,
  length: number,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const border = new THREE.Mesh(createChamferedBoxGeo(1.18, 0.02, length + 0.14, 0.008), mats.safetyYellow);
  border.position.y = 0.01;
  border.receiveShadow = true;
  g.add(border);

  const rubber = new THREE.Mesh(createChamferedBoxGeo(1.02, 0.026, length, 0.008), mats.tireRubber);
  rubber.position.y = 0.013;
  rubber.receiveShadow = true;
  g.add(rubber);

  return g;
}

/**
 * Industrial Hydraulic Power Unit (HPU) Skid with beveled reservoir, finned motor, oil cooler, gauges & tubular crash hoops.
 */
export function buildHydraulicPowerPack(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 1.18, 0.84, 0.015);

  // Raised steel I-beam drip skid runners + beveled hydraulic oil reservoir tank
  for (const sz of [-0.46, 0.46]) {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.1, 0.12), mats.chassisFrameBlack);
    runner.position.set(0, 0.05, sz);
    g.add(runner);
  }
  const tank = new THREE.Mesh(createChamferedBoxGeo(1.76, 0.84, 1.06, 0.03), mats.industrialBlue);
  tank.position.y = 0.52;
  tank.castShadow = true;
  tank.receiveShadow = true;
  g.add(tank);

  // Vertical sight-level glass gauge on front of oil reservoir
  const sightFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.04), mats.chromeHardware);
  sightFrame.position.set(-0.52, 0.52, 0.54);
  g.add(sightFrame);
  const sightTube = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.38, 8), mats.andonAmberMat);
  sightTube.position.set(-0.52, 0.52, 0.56);
  g.add(sightTube);

  // Finned cast-iron electric drive motor + bellhousing pump coupling
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.68, 16), mats.structuralSteel);
  motor.rotation.z = Math.PI * 0.5;
  motor.position.set(-0.36, 1.18, 0);
  motor.castShadow = true;
  g.add(motor);
  for (let fx = -0.62; fx <= -0.1; fx += 0.085) {
    const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.024, 16), mats.structuralSteel);
    fin.rotation.z = Math.PI * 0.5;
    fin.position.set(fx, 1.18, 0);
    g.add(fin);
  }
  const jBox = new THREE.Mesh(createChamferedBoxGeo(0.18, 0.14, 0.18, 0.018), mats.chassisFrameBlack);
  jBox.position.set(-0.36, 1.46, 0.08);
  g.add(jBox);

  // Louvered oil-cooler radiator shroud with circular fan grille + chrome pressure manifold & twin dial gauges
  const cooler = new THREE.Mesh(createChamferedBoxGeo(0.58, 0.58, 0.56, 0.025), mats.plcCabinetGray);
  cooler.position.set(0.48, 1.24, 0);
  cooler.castShadow = true;
  g.add(cooler);
  const fanShroud = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 8, 16), mats.chassisFrameBlack);
  fanShroud.position.set(0.48, 1.24, 0.29);
  g.add(fanShroud);

  // ANSI hydraulic pressure warning placard & chrome oil-fill breather cap on reservoir tank
  const hpuWarn = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.21), mats.warningPlacardMat);
  hpuWarn.position.set(0.28, 0.56, 0.535);
  g.add(hpuWarn);
  const breatherCap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.12, 12), mats.chromeHardware);
  breatherCap.position.set(-0.74, 1.0, 0.32);
  g.add(breatherCap);

  const manifold = new THREE.Mesh(createChamferedBoxGeo(0.32, 0.36, 0.18, 0.02), mats.alloyRim);
  manifold.position.set(0.02, 1.14, 0.38);
  g.add(manifold);
  for (const gx of [-0.07, 0.1]) {
    const dialCase = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.038, 14), mats.chromeHardware);
    dialCase.rotation.x = Math.PI * 0.5;
    dialCase.position.set(gx, 1.37, 0.42);
    g.add(dialCase);
    const dialFace = new THREE.Mesh(new THREE.CircleGeometry(0.052, 16), mats.pressureGaugeMat);
    dialFace.position.set(gx, 1.37, 0.441);
    g.add(dialFace);
  }

  // Bent tubular yellow steel U-bar crash guard hoops at both ends of HPU skid
  for (const ex of [-1.02, 1.02]) {
    const hoopCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ex, 0.0, -0.62),
      new THREE.Vector3(ex, 1.02, -0.62),
      new THREE.Vector3(ex, 1.06, 0.0),
      new THREE.Vector3(ex, 1.02, 0.62),
      new THREE.Vector3(ex, 0.0, 0.62),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(hoopCurve, 16, 0.042, 8, false), mats.safetyYellow));
  }

  return g;
}

/**
 * High-Velocity Industrial Floor Pedestal Cooling Fan with lathed dome base, motor nacelle, pitched blades & wire cage.
 */
export function buildPedestalCoolingFan(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.44, 0.44, 0.015);

  // Weighted lathed cast-iron domed pedestal base
  const basePts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.38, 0),
    new THREE.Vector2(0.37, 0.045),
    new THREE.Vector2(0.24, 0.095),
    new THREE.Vector2(0.08, 0.13),
    new THREE.Vector2(0.055, 0.18),
    new THREE.Vector2(0.001, 0.18),
  ];
  const base = new THREE.Mesh(new THREE.LatheGeometry(basePts, 18), mats.chassisFrameBlack);
  base.castShadow = true;
  g.add(base);

  // Two-stage telescoping pedestal column + knurled height-lock collar
  const lowerTube = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.72, 12), mats.chassisFrameBlack);
  lowerTube.position.y = 0.48;
  g.add(lowerTube);
  const lockCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.08, 12), mats.safetyYellow);
  lockCollar.position.y = 0.85;
  g.add(lockCollar);
  const upperTube = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.62, 10), mats.chromeHardware);
  upperTube.position.y = 1.15;
  g.add(upperTube);

  // U-shaped tilt yoke + sculpted lathed rear motor nacelle
  const yoke = new THREE.Mesh(createChamferedBoxGeo(0.24, 0.06, 0.08, 0.012), mats.structuralSteel);
  yoke.position.set(0, 1.44, 0);
  g.add(yoke);

  const motorPts = [
    new THREE.Vector2(0.001, -0.18),
    new THREE.Vector2(0.08, -0.17),
    new THREE.Vector2(0.115, -0.11),
    new THREE.Vector2(0.115, 0.08),
    new THREE.Vector2(0.06, 0.11),
    new THREE.Vector2(0.001, 0.12),
  ];
  const motor = new THREE.Mesh(new THREE.LatheGeometry(motorPts, 14), mats.chassisFrameBlack);
  motor.rotation.x = Math.PI * 0.5;
  motor.position.set(0, 1.62, -0.02);
  g.add(motor);

  // Concentric multi-ring safety guard shroud + 4 radial wire struts
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.026, 8, 24), mats.safetyYellow);
  outerRing.position.set(0, 1.62, 0.07);
  g.add(outerRing);
  const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.012, 6, 20), mats.chassisFrameBlack);
  midRing.position.set(0, 1.62, 0.095);
  g.add(midRing);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 6, 16), mats.chassisFrameBlack);
  innerRing.position.set(0, 1.62, 0.105);
  g.add(innerRing);

  const spinner = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.07, 12), mats.alloyRim);
  spinner.rotation.x = Math.PI * 0.5;
  spinner.position.set(0, 1.62, 0.08);
  g.add(spinner);

  // 3 Sculpted teardrop extruded pitched propeller blades
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.03, 0.04);
  bladeShape.quadraticCurveTo(-0.11, 0.22, -0.055, 0.34);
  bladeShape.quadraticCurveTo(0.0, 0.37, 0.075, 0.32);
  bladeShape.quadraticCurveTo(0.11, 0.18, 0.03, 0.04);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.012, bevelEnabled: false });

  for (let b = 0; b < 3; b++) {
    const ang = (b / 3) * Math.PI * 2;
    const bladeWrap = new THREE.Group();
    bladeWrap.position.set(0, 1.62, 0.065);
    bladeWrap.rotation.z = ang;
    const blade = new THREE.Mesh(bladeGeo, mats.alloyRim);
    blade.rotation.y = 0.26; // aerodynamic pitch angle
    bladeWrap.add(blade);
    g.add(bladeWrap);
  }

  return g;
}

/**
 * Standing Ford Production System (FPS) SQDCM Lean-Manufacturing Team Communication Board on Rolling Casters.
 */
export function buildSqdcmTeamBoard(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 1.15, 0.48, 0.015);

  for (const lx of [-1.08, 1.08]) {
    const foot = new THREE.Mesh(createChamferedBoxGeo(0.085, 0.065, 0.72, 0.012), mats.structuralSteel);
    foot.position.set(lx, 0.14, 0);
    g.add(foot);
    for (const cz of [-0.28, 0.28]) {
      const caster = createSwivelCaster(mats, 0.048);
      caster.position.set(lx, 0, cz);
      g.add(caster);
    }
    const post = new THREE.Mesh(createChamferedBoxGeo(0.065, 1.96, 0.065, 0.01), mats.structuralSteel);
    post.position.set(lx, 1.14, 0);
    post.castShadow = true;
    g.add(post);
  }

  // Beveled aluminum extrusion whiteboard cabinet + Ford-blue header valance bar
  const frame = new THREE.Mesh(createChamferedBoxGeo(2.2, 1.3, 0.085, 0.018), mats.alloyRim);
  frame.position.set(0, 1.46, 0);
  frame.castShadow = true;
  g.add(frame);

  const valance = new THREE.Mesh(createChamferedBoxGeo(2.22, 0.14, 0.11, 0.015), mats.industrialBlue);
  valance.position.set(0, 2.15, 0);
  g.add(valance);

  const boardFront = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 1.18), mats.sqdcmBoardMat);
  boardFront.position.set(0, 1.46, 0.046);
  g.add(boardFront);
  const boardBack = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 1.18), mats.sqdcmBoardMat);
  boardBack.rotation.y = Math.PI;
  boardBack.position.set(0, 1.46, -0.046);
  g.add(boardBack);

  const tray = new THREE.Mesh(createChamferedBoxGeo(2.06, 0.04, 0.14, 0.008), mats.chromeHardware);
  tray.position.set(0, 0.8, 0.09);
  g.add(tray);
  // Dry-erase marker & magnetic eraser resting on tray
  const eraser = new THREE.Mesh(createChamferedBoxGeo(0.14, 0.045, 0.06, 0.008), mats.chassisFrameBlack);
  eraser.position.set(-0.65, 0.84, 0.11);
  g.add(eraser);
  const marker = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.13, 8), mats.truckPaintBlue);
  marker.rotation.z = Math.PI * 0.5;
  marker.position.set(-0.42, 0.83, 0.12);
  g.add(marker);

  return g;
}

/**
 * Stacked Open-Slat Rough Timber Shipping Pallets (true forklift pockets) with Beveled Banded Component Crates.
 */
export function buildPalletCrateStack(
  mats: FordPlantMaterials,
  tall: boolean,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 0.88, 0.88, 0.015);

  const addTier = (baseY: number, crateMat: THREE.Material) => {
    // True slatted timber pallet with chamfered lumber edges: 3 bottom boards + 9 spacer blocks + 5 top slats
    const botBoardGeo = createChamferedBoxGeo(1.34, 0.026, 0.16, 0.005, 1);
    const blockGeo = createChamferedBoxGeo(0.16, 0.095, 0.16, 0.008, 1);
    const slatGeo = createChamferedBoxGeo(1.34, 0.028, 0.18, 0.006, 1);
    for (const rz of [-0.56, 0, 0.56]) {
      const botBoard = new THREE.Mesh(botBoardGeo, mats.palletWoodMat);
      botBoard.position.set(0, baseY + 0.013, rz);
      g.add(botBoard);
      for (const bx of [-0.56, 0, 0.56]) {
        const block = new THREE.Mesh(blockGeo, mats.palletWoodMat);
        block.position.set(bx, baseY + 0.072, rz);
        block.castShadow = true;
        g.add(block);
      }
    }
    for (const tz of [-0.56, -0.28, 0, 0.28, 0.56]) {
      const slat = new THREE.Mesh(slatGeo, mats.palletWoodMat);
      slat.position.set(0, baseY + 0.133, tz);
      slat.castShadow = true;
      slat.receiveShadow = true;
      g.add(slat);
    }

    // Chamfered shipping crate with rounded vertical edge-protector corner angles, beveled steel straps & shipping label
    const crate = new THREE.Mesh(createChamferedBoxGeo(1.18, 0.86, 1.18, 0.036, 2), crateMat);
    crate.position.y = baseY + 0.58;
    crate.castShadow = true;
    crate.receiveShadow = true;
    g.add(crate);

    // 4 Vertical protective corner angle-boards hugging each crate corner
    const cornerGuardGeo = createChamferedBoxGeo(0.065, 0.86, 0.065, 0.014, 1);
    for (const cx of [-0.575, 0.575]) {
      for (const cz of [-0.575, 0.575]) {
        const cGuard = new THREE.Mesh(cornerGuardGeo, mats.palletWoodMat);
        cGuard.position.set(cx, baseY + 0.58, cz);
        g.add(cGuard);
      }
    }

    // Top crate lid cap
    const lid = new THREE.Mesh(createChamferedBoxGeo(1.22, 0.06, 1.22, 0.016, 2), crateMat);
    lid.position.y = baseY + 1.01;
    g.add(lid);

    for (const sx of [-0.36, 0.36]) {
      const strap = new THREE.Mesh(createChamferedBoxGeo(0.038, 0.9, 1.215, 0.008, 1), mats.chassisFrameBlack);
      strap.position.set(sx, baseY + 0.59, 0);
      g.add(strap);
    }
    // Printed Ford Kanban barcoded shipping manifest placards on front & side
    const manifestFront = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.24), mats.kanbanLabelMat);
    manifestFront.position.set(0.0, baseY + 0.68, 0.598);
    g.add(manifestFront);
    const manifestSide = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.24), mats.kanbanLabelMat);
    manifestSide.rotation.y = Math.PI * 0.5;
    manifestSide.position.set(0.598, baseY + 0.68, 0.0);
    g.add(manifestSide);
  };

  addTier(0, mats.shrinkWrapCrate);
  if (tall) {
    addTier(1.04, mats.palletCrateMat);
  }

  return g;
}

/**
 * Robotics Safety-Cage Interlocked Access Gate Arch with Bolted Baseplates, Chrome Handle & Sculpted E-Stop Pedestal.
 */
export function buildSafetyGateWithEstop(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  for (const gz of [-0.65, 0.65]) {
    const foot = new THREE.Mesh(createChamferedBoxGeo(0.28, 0.04, 0.28, 0.008), mats.chassisFrameBlack);
    foot.position.set(0, 0.02, gz);
    g.add(foot);
    const post = new THREE.Mesh(createChamferedBoxGeo(0.14, 2.25, 0.14, 0.018), mats.safetyYellow);
    post.position.set(0, 1.14, gz);
    post.castShadow = true;
    g.add(post);
  }
  const lintel = new THREE.Mesh(createChamferedBoxGeo(0.16, 0.18, 1.48, 0.02), mats.safetyYellow);
  lintel.position.set(0, 2.24, 0);
  g.add(lintel);

  // Fortress safety interlock switch box + green locked indicator LED + chrome door pull handle
  const lockBox = new THREE.Mesh(createChamferedBoxGeo(0.13, 0.26, 0.14, 0.016), mats.chassisFrameBlack);
  lockBox.position.set(0.08, 1.26, 0.56);
  g.add(lockBox);
  const lockLed = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.03, 10), mats.andonGreenMat);
  lockLed.position.set(0.08, 1.41, 0.56);
  g.add(lockLed);
  const doorHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.26, 8), mats.chromeHardware);
  doorHandle.position.set(0.1, 1.15, 0.34);
  g.add(doorHandle);

  // Flanged E-Stop Pedestal with angled beveled yellow housing, yellow protective shroud collar & mushroom button
  const eBase = new THREE.Mesh(createChamferedBoxGeo(0.26, 0.04, 0.26, 0.008), mats.chassisFrameBlack);
  eBase.position.set(0.34, 0.02, 0.88);
  g.add(eBase);
  const estopPost = new THREE.Mesh(createChamferedBoxGeo(0.1, 1.02, 0.1, 0.015), mats.safetyYellow);
  estopPost.position.set(0.34, 0.54, 0.88);
  g.add(estopPost);
  const estopBox = new THREE.Mesh(createChamferedBoxGeo(0.2, 0.18, 0.2, 0.022), mats.safetyYellow);
  estopBox.position.set(0.34, 1.08, 0.88);
  g.add(estopBox);
  const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 8, 16), mats.safetyYellow);
  shroud.rotation.x = Math.PI * 0.5;
  shroud.position.set(0.34, 1.18, 0.88);
  g.add(shroud);
  const mushroomPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.022, 0),
    new THREE.Vector2(0.022, 0.035),
    new THREE.Vector2(0.056, 0.042),
    new THREE.Vector2(0.058, 0.068),
    new THREE.Vector2(0.035, 0.082),
    new THREE.Vector2(0.001, 0.085),
  ];
  const redButton = new THREE.Mesh(new THREE.LatheGeometry(mushroomPts, 14), mats.beaconRedMat);
  redButton.position.set(0.34, 1.16, 0.88);
  g.add(redButton);
  // Crisp ANSI Robotic Cell / Auto-Start danger placards on safety gate post & E-stop pedestal
  const gateWarn = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.2), mats.warningPlacardMat);
  gateWarn.rotation.y = Math.PI * 0.5;
  gateWarn.position.set(0.085, 1.66, 0.65);
  g.add(gateWarn);
  const estopWarn = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.12), mats.warningPlacardMat);
  estopWarn.rotation.y = Math.PI * 0.5;
  estopWarn.position.set(0.445, 0.82, 0.88);
  g.add(estopWarn);

  return g;
}

/**
 * Overhead Galvanized Robotic Power & Pneumatic Cable-Tray Ladder Bridge spanning from PLC to Robot Cell.
 */
export function buildOverheadCableBridge(
  mats: FordPlantMaterials,
  spanX: number,
  bridgeY: number,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Bolted baseplates + vertical steel portal columns + corner gussets
  for (const ex of [-spanX * 0.5, spanX * 0.5]) {
    const base = new THREE.Mesh(createChamferedBoxGeo(0.28, 0.05, 0.28, 0.008), mats.chassisFrameBlack);
    base.position.set(ex, 0.025, 0);
    g.add(base);
    const leg = new THREE.Mesh(createChamferedBoxGeo(0.14, bridgeY, 0.14, 0.016), mats.structuralSteel);
    leg.position.set(ex, bridgeY * 0.5, 0);
    leg.castShadow = true;
    g.add(leg);
  }
  // Open-rung galvanized steel cable-ladder side rails + transverse rungs
  for (const rz of [-0.2, 0.2]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(spanX + 0.18, 0.14, 0.04), mats.conduitGalvanized);
    rail.position.set(0, bridgeY, rz);
    g.add(rail);
  }
  for (let rx = -spanX * 0.45; rx <= spanX * 0.45; rx += 0.35) {
    const rung = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.38), mats.conduitGalvanized);
    rung.position.set(rx, bridgeY - 0.04, 0);
    g.add(rung);
  }

  // Round braided orange & blue power/pneumatic cable bundles with black tie-clamps
  const orangeBundle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, spanX, 10), mats.pneumaticOrange);
  orangeBundle.rotation.z = Math.PI * 0.5;
  orangeBundle.position.set(0, bridgeY + 0.02, -0.09);
  g.add(orangeBundle);

  const blueBundle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, spanX, 10), mats.pneumaticBlue);
  blueBundle.rotation.z = Math.PI * 0.5;
  blueBundle.position.set(0, bridgeY + 0.02, 0.09);
  g.add(blueBundle);

  return g;
}

/**
 * Industrial 480V MCC Electrical Switchboard with Recessed Bays, Cooling Louvers, Analog Meters & Flanged Conduit Risers.
 */
export function buildElectricalSwitchboard(mats: FordPlantMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 1.38, 0.58, 0.015);

  const plinth = new THREE.Mesh(createChamferedBoxGeo(2.5, 0.14, 0.76, 0.014), mats.chassisFrameBlack);
  plinth.position.y = 0.07;
  g.add(plinth);

  const body = new THREE.Mesh(createChamferedBoxGeo(2.46, 2.24, 0.72, 0.022), mats.plcCabinetGray);
  body.position.y = 1.24;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Top busway wiring trough hood
  const hood = new THREE.Mesh(createChamferedBoxGeo(2.42, 0.24, 0.62, 0.018), mats.structuralSteel);
  hood.position.y = 2.46;
  g.add(hood);

  // 3 Vertical recessed MCC switchgear cubicles with louvers, rotary breakers, dial meters & arc-flash placards
  for (const bx of [-0.78, 0.0, 0.78]) {
    const bayDoor = new THREE.Mesh(createChamferedBoxGeo(0.72, 2.1, 0.032, 0.008), mats.plcCabinetGray);
    bayDoor.position.set(bx, 1.24, 0.365);
    g.add(bayDoor);

    // Rotary breaker switch + red/yellow handle
    const handleBase = new THREE.Mesh(createChamferedBoxGeo(0.09, 0.22, 0.045, 0.008), mats.chassisFrameBlack);
    handleBase.position.set(bx + 0.24, 1.56, 0.39);
    g.add(handleBase);
    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.04), mats.firePipeRed);
    lever.position.set(bx + 0.24, 1.56, 0.42);
    g.add(lever);

    // Stainless-bezeled analog voltmeter/ammeter dial gauges + crisp ANSI 480V arc-flash danger placards
    const meterCase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.032, 14), mats.chromeHardware);
    meterCase.rotation.x = Math.PI * 0.5;
    meterCase.position.set(bx - 0.14, 1.98, 0.385);
    g.add(meterCase);
    const meterFace = new THREE.Mesh(new THREE.CircleGeometry(0.062, 16), mats.pressureGaugeMat);
    meterFace.position.set(bx - 0.14, 1.98, 0.403);
    g.add(meterFace);
    const hazard = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.21), mats.warningPlacardMat);
    hazard.position.set(bx - 0.12, 1.66, 0.386);
    g.add(hazard);

    // Lower cooling louver grille bank
    for (let ly = 0.42; ly <= 0.78; ly += 0.09) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.02), mats.chassisFrameBlack);
      vent.position.set(bx, ly, 0.385);
      g.add(vent);
    }
  }

  // 4 Vertical Galvanized Conduit Risers with flanged hub couplings shooting up to trusses
  for (const cx of [-0.88, -0.3, 0.3, 0.88]) {
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.085, 0.09, 10), mats.structuralSteel);
    hub.position.set(cx, 2.6, -0.05);
    g.add(hub);
    const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 8.75, 10), mats.conduitGalvanized);
    riser.position.set(cx, 6.95, -0.05);
    g.add(riser);
  }

  return g;
}

/**
 * Ensures any BufferGeometry assigned the anisotropic carbon fiber PBR material has valid tangent
 * attributes without triggering Three.js non-indexed computeTangents warnings.
 */
function ensureCarbonTangents<T extends THREE.BufferGeometry>(geo: T): T {
  const pos = geo.getAttribute('position');
  const norm = geo.getAttribute('normal');
  const uv = geo.getAttribute('uv');
  if (!pos || !norm || !uv) return geo;
  if (!geo.index) {
    const indices = new Uint32Array(pos.count);
    for (let i = 0; i < pos.count; i++) indices[i] = i;
    geo.setIndex(new THREE.BufferAttribute(indices, 1));
  }
  geo.computeTangents();
  return geo;
}

/**
 * Builds a realistic multi-part F-Series Automotive Interior Dashboard (Instrument Panel)
 * & Center Console Assembly with sculpted carbon fiber trim fascia bezels, curved visor trim,
 * digital gauge cluster, 12-inch SYNC 4 touchscreen, 3-spoke performance steering wheel,
 * and carbon-trimmed center console deck with shifter gate, rotary drive dial & cupholders.
 */
function buildCockpitDashboardAndConsoleAssembly(
  mats: FordPlantMaterials,
  includeScreens = true,
): THREE.Group {
  const cockpit = new THREE.Group();
  cockpit.name = 'Cockpit_DashboardAndConsole_Module';

  // --- 1. Sculpted Upper Soft-Touch Dashboard Pad (swept beveled profile along X) ---
  const dashProfile = new THREE.Shape();
  dashProfile.moveTo(-0.24, 0.0);
  dashProfile.lineTo(0.22, 0.0);
  dashProfile.lineTo(0.24, 0.16);
  dashProfile.quadraticCurveTo(0.22, 0.28, 0.08, 0.31);
  dashProfile.lineTo(-0.18, 0.29);
  dashProfile.quadraticCurveTo(-0.26, 0.25, -0.24, 0.0);
  dashProfile.closePath();

  const dashBodyGeo = new THREE.ExtrudeGeometry(dashProfile, {
    depth: 1.54,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 8,
  });
  dashBodyGeo.rotateY(Math.PI * 0.5);
  dashBodyGeo.translate(-0.77, 0.0, -0.18);
  const dashBody = new THREE.Mesh(dashBodyGeo, mats.cockpitSoftTouchLeather);
  dashBody.castShadow = true;
  dashBody.receiveShadow = true;
  cockpit.add(dashBody);

  // Subtle amber contrast-stitch seam across upper dashboard brow
  const dashStitch = new THREE.Mesh(
    createChamferedBoxGeo(1.52, 0.008, 0.01, 0.003, 1),
    mats.cockpitStitchAccent,
  );
  dashStitch.position.set(0, 0.314, -0.02);
  cockpit.add(dashStitch);

  // Driver-side double-hooded gauge binnacle cowl (left side: X = -0.44)
  const binnacleHood = new THREE.Mesh(
    createChamferedBoxGeo(0.46, 0.14, 0.28, 0.036, 3),
    mats.cockpitSoftTouchLeather,
  );
  binnacleHood.position.set(-0.44, 0.32, -0.12);
  binnacleHood.castShadow = true;
  cockpit.add(binnacleHood);

  // --- 2. HERO CARBON FIBER DASHBOARD TRIM COMPONENTS (with tangents + curved bevels) ---
  // 2a. Full-width sweeping lower dashboard carbon fiber inlay fascia bar
  const mainCarbonTrimGeo = ensureCarbonTangents(createChamferedBoxGeo(1.54, 0.11, 0.048, 0.016, 3));
  const mainCarbonTrim = new THREE.Mesh(mainCarbonTrimGeo, mats.interiorTrimCarbon);
  mainCarbonTrim.position.set(0, 0.145, 0.068);
  mainCarbonTrim.castShadow = true;
  mainCarbonTrim.receiveShadow = true;
  cockpit.add(mainCarbonTrim);

  // 2b. Sculpted Curved Passenger-Side Carbon Fiber Upper Dashboard Wing (curved cylinder arc for dramatic anisotropic glint!)
  const passengerWingGeo = ensureCarbonTangents(
    new THREE.CylinderGeometry(0.115, 0.115, 0.52, 24, 1, false, -Math.PI * 0.18, Math.PI * 0.62),
  );
  passengerWingGeo.rotateZ(Math.PI * 0.5);
  const passengerWing = new THREE.Mesh(passengerWingGeo, mats.interiorTrimCarbon);
  passengerWing.position.set(0.46, 0.215, -0.015);
  passengerWing.castShadow = true;
  cockpit.add(passengerWing);

  // 2c. Driver Instrument Cluster Carbon Fiber Surround Bezel & Curved Hood Rim
  const gaugeBezelGeo = ensureCarbonTangents(createChamferedBoxGeo(0.42, 0.185, 0.042, 0.014, 3));
  const gaugeBezel = new THREE.Mesh(gaugeBezelGeo, mats.interiorTrimCarbon);
  gaugeBezel.position.set(-0.44, 0.26, 0.046);
  gaugeBezel.rotation.x = -0.12;
  cockpit.add(gaugeBezel);

  // 2d. Center Stack 12-inch SYNC Infotainment Carbon Fiber Bezel Frame
  const syncBezelGeo = ensureCarbonTangents(createChamferedBoxGeo(0.36, 0.29, 0.046, 0.016, 3));
  const syncBezel = new THREE.Mesh(syncBezelGeo, mats.interiorTrimCarbon);
  syncBezel.position.set(0.0, 0.22, 0.068);
  syncBezel.rotation.x = -0.14;
  syncBezel.castShadow = true;
  cockpit.add(syncBezel);

  // 2e. Passenger Glovebox Lower Carbon Accent Bar + Brushed Chrome Latch
  const gloveDoor = new THREE.Mesh(
    createChamferedBoxGeo(0.46, 0.15, 0.04, 0.014, 2),
    mats.cockpitSoftTouchLeather,
  );
  gloveDoor.position.set(0.47, 0.025, 0.055);
  cockpit.add(gloveDoor);
  const gloveCarbonStrip = new THREE.Mesh(
    ensureCarbonTangents(createChamferedBoxGeo(0.42, 0.036, 0.024, 0.008, 2)),
    mats.interiorTrimCarbon,
  );
  gloveCarbonStrip.position.set(0.47, 0.072, 0.074);
  cockpit.add(gloveCarbonStrip);
  const gloveLatch = new THREE.Mesh(
    createChamferedBoxGeo(0.09, 0.018, 0.016, 0.004, 2),
    mats.chromeHardware,
  );
  gloveLatch.position.set(0.36, 0.072, 0.088);
  cockpit.add(gloveLatch);

  // --- 3. Emissive Digital Instrument Cluster & 12-inch SYNC 4 Touchscreen ---
  if (includeScreens) {
    const gaugeScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.35, 0.13),
      mats.cockpitGaugeClusterMat,
    );
    gaugeScreen.position.set(-0.44, 0.262, 0.07);
    gaugeScreen.rotation.x = -0.12;
    cockpit.add(gaugeScreen);

    const syncScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.285, 0.18),
      mats.cockpitSyncScreenMat,
    );
    syncScreen.position.set(0.0, 0.238, 0.095);
    syncScreen.rotation.x = -0.14;
    cockpit.add(syncScreen);
  }

  // Brushed chrome tactile HVAC knobs & 4 vertical air vent bezels flanking center stack & dash ends
  for (const vx of [-0.71, -0.21, 0.21, 0.71]) {
    const ventBezel = new THREE.Mesh(
      createChamferedBoxGeo(0.068, 0.155, 0.032, 0.008, 2),
      mats.chromeHardware,
    );
    ventBezel.position.set(vx, 0.22, 0.064);
    cockpit.add(ventBezel);
    const ventCore = new THREE.Mesh(
      new THREE.BoxGeometry(0.048, 0.132, 0.022),
      mats.chassisFrameBlack,
    );
    ventCore.position.set(vx, 0.22, 0.074);
    cockpit.add(ventCore);
    for (let ly = -0.045; ly <= 0.045; ly += 0.03) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.006, 0.014), mats.chromeHardware);
      louver.position.set(vx, 0.22 + ly, 0.084);
      cockpit.add(louver);
    }
  }
  for (const kx of [-0.075, 0.0, 0.075]) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.019, 0.024, 16), mats.chromeHardware);
    knob.rotation.x = Math.PI * 0.5 - 0.14;
    knob.position.set(kx, 0.112, 0.096);
    cockpit.add(knob);
  }

  // --- 4. Performance 3-Spoke Steering Wheel with Carbon Top Rim & Lower Spoke Inlay ---
  const steerGrp = new THREE.Group();
  steerGrp.position.set(-0.44, 0.175, 0.235);
  steerGrp.rotation.x = -0.26;

  const colShroud = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.068, 0.22, 16),
    mats.cockpitSoftTouchLeather,
  );
  colShroud.rotation.x = Math.PI * 0.5;
  colShroud.position.z = -0.11;
  steerGrp.add(colShroud);

  const rimGeo = new THREE.TorusGeometry(0.165, 0.019, 14, 32);
  const rim = new THREE.Mesh(rimGeo, mats.cockpitSoftTouchLeather);
  steerGrp.add(rim);

  // Gloss carbon fiber upper steering rim grip arc + racing amber 12-o'clock marker
  const carbonRimArcGeo = ensureCarbonTangents(
    new THREE.TorusGeometry(0.165, 0.0205, 14, 20, Math.PI * 0.44),
  );
  const carbonRimArc = new THREE.Mesh(carbonRimArcGeo, mats.interiorTrimCarbon);
  carbonRimArc.rotation.z = Math.PI * 0.28;
  steerGrp.add(carbonRimArc);

  const topMarker = new THREE.Mesh(
    new THREE.TorusGeometry(0.165, 0.0215, 10, 8, 0.09),
    mats.cockpitStitchAccent,
  );
  topMarker.rotation.z = Math.PI * 0.5 - 0.045;
  steerGrp.add(topMarker);

  // Center airbag hub + 3 spokes + lower carbon Y-spoke trim
  const wheelHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.062, 0.066, 0.044, 18),
    mats.cockpitSoftTouchLeather,
  );
  wheelHub.rotation.x = Math.PI * 0.5;
  steerGrp.add(wheelHub);
  const hubRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.042, 0.005, 8, 20),
    mats.chromeHardware,
  );
  hubRing.position.z = 0.023;
  steerGrp.add(hubRing);

  for (const sx of [-0.095, 0.095]) {
    const hSpoke = new THREE.Mesh(
      createChamferedBoxGeo(0.11, 0.032, 0.022, 0.007, 2),
      mats.chromeHardware,
    );
    hSpoke.position.set(sx, -0.008, -0.005);
    steerGrp.add(hSpoke);
  }
  const lowerCarbonSpoke = new THREE.Mesh(
    ensureCarbonTangents(createChamferedBoxGeo(0.058, 0.115, 0.026, 0.008, 2)),
    mats.interiorTrimCarbon,
  );
  lowerCarbonSpoke.position.set(0, -0.096, -0.004);
  steerGrp.add(lowerCarbonSpoke);
  cockpit.add(steerGrp);

  // --- 5. HERO SCULPTED AUTOMOTIVE CENTER CONSOLE WITH CARBON FIBER TOP DECK & SHIFTER BEZEL ---
  const consoleGrp = new THREE.Group();
  consoleGrp.name = 'CenterConsole_TrimAssembly';
  consoleGrp.position.set(0.0, -0.08, 0.44);

  // Tapered center console structural tunnel housing
  const tunnelBody = new THREE.Mesh(
    createChamferedBoxGeo(0.39, 0.24, 0.78, 0.036, 3),
    mats.cockpitSoftTouchLeather,
  );
  tunnelBody.castShadow = true;
  tunnelBody.receiveShadow = true;
  consoleGrp.add(tunnelBody);

  // Sculpted side knee bolsters + contrast amber stitching flanking the console bridge
  for (const side of [-1, 1]) {
    const bolster = new THREE.Mesh(
      createChamferedBoxGeo(0.055, 0.14, 0.46, 0.022, 3),
      mats.cockpitSoftTouchLeather,
    );
    bolster.position.set(side * 0.205, 0.055, -0.14);
    consoleGrp.add(bolster);

    const sideCarbonWing = new THREE.Mesh(
      ensureCarbonTangents(createChamferedBoxGeo(0.024, 0.075, 0.68, 0.008, 2)),
      mats.interiorTrimCarbon,
    );
    sideCarbonWing.position.set(side * 0.202, 0.092, 0.02);
    consoleGrp.add(sideCarbonWing);

    const railTrim = new THREE.Mesh(
      createChamferedBoxGeo(0.012, 0.012, 0.66, 0.004, 1),
      mats.chromeHardware,
    );
    railTrim.position.set(side * 0.194, 0.132, 0.02);
    consoleGrp.add(railTrim);
  }

  // HERO Center Console Sloped Forward Waterfall Carbon Bridge (connecting SYNC stack down into console deck)
  const waterfallCarbon = new THREE.Mesh(
    ensureCarbonTangents(createChamferedBoxGeo(0.33, 0.22, 0.042, 0.014, 3)),
    mats.interiorTrimCarbon,
  );
  waterfallCarbon.position.set(0, 0.14, -0.37);
  waterfallCarbon.rotation.x = -0.62;
  waterfallCarbon.castShadow = true;
  consoleGrp.add(waterfallCarbon);

  // HERO Center Console Main Carbon Fiber Top Deck Plate (large beveled horizontal surface catching overhead LEDs!)
  const consoleDeckCarbon = new THREE.Mesh(
    ensureCarbonTangents(createChamferedBoxGeo(0.355, 0.038, 0.56, 0.015, 3)),
    mats.interiorTrimCarbon,
  );
  consoleDeckCarbon.position.set(0, 0.125, -0.07);
  consoleDeckCarbon.castShadow = true;
  consoleDeckCarbon.receiveShadow = true;
  consoleGrp.add(consoleDeckCarbon);

  // Raised Beveled Carbon Fiber Shifter Gate Surround + Leather/Chrome Electronic Gear Selector
  const shifterBezel = new THREE.Mesh(
    ensureCarbonTangents(createChamferedBoxGeo(0.145, 0.024, 0.22, 0.008, 2)),
    mats.interiorTrimCarbon,
  );
  shifterBezel.position.set(-0.078, 0.148, -0.07);
  consoleGrp.add(shifterBezel);

  const shifterBoot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.044, 0.068, 12),
    mats.cockpitSoftTouchLeather,
  );
  shifterBoot.position.set(-0.078, 0.184, -0.07);
  consoleGrp.add(shifterBoot);

  const shifterHandle = new THREE.Mesh(
    createChamferedBoxGeo(0.088, 0.036, 0.046, 0.012, 2),
    mats.chromeHardware,
  );
  shifterHandle.position.set(-0.078, 0.23, -0.07);
  consoleGrp.add(shifterHandle);
  const shifterCapCarbon = new THREE.Mesh(
    ensureCarbonTangents(createChamferedBoxGeo(0.062, 0.012, 0.032, 0.004, 2)),
    mats.interiorTrimCarbon,
  );
  shifterCapCarbon.position.set(-0.078, 0.249, -0.07);
  consoleGrp.add(shifterCapCarbon);

  // Machined Chrome Rotary Drive-Mode Dial & Electronic Park Brake Switch
  const modeDialBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.04, 0.024, 20),
    mats.chromeHardware,
  );
  modeDialBase.position.set(-0.078, 0.152, -0.24);
  consoleGrp.add(modeDialBase);
  const modeDialCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.028, 20),
    mats.chassisFrameBlack,
  );
  modeDialCore.position.set(-0.078, 0.155, -0.24);
  consoleGrp.add(modeDialCore);

  // Dual Recessed Chrome-Trimmed Cupholder Wells on Right Side of Carbon Console Deck
  for (const cz of [-0.15, -0.01]) {
    const cupRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.044, 0.0065, 10, 22),
      mats.chromeHardware,
    );
    cupRing.rotation.x = Math.PI * 0.5;
    cupRing.position.set(0.085, 0.148, cz);
    consoleGrp.add(cupRing);

    const cupWell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.036, 0.02, 18),
      mats.chassisFrameBlack,
    );
    cupWell.position.set(0.085, 0.138, cz);
    consoleGrp.add(cupWell);
  }

  // Sliding Carbon Fiber Center Cubby Cover + Padded Leather Rear Center Armrest Lid
  const cubbyCover = new THREE.Mesh(
    ensureCarbonTangents(createChamferedBoxGeo(0.145, 0.018, 0.115, 0.006, 2)),
    mats.interiorTrimCarbon,
  );
  cubbyCover.position.set(0.085, 0.15, -0.265);
  consoleGrp.add(cubbyCover);

  const armrestLid = new THREE.Mesh(
    createChamferedBoxGeo(0.37, 0.072, 0.34, 0.028, 3),
    mats.cockpitSoftTouchLeather,
  );
  armrestLid.position.set(0, 0.155, 0.23);
  armrestLid.castShadow = true;
  consoleGrp.add(armrestLid);

  const armrestCarbonCap = new THREE.Mesh(
    ensureCarbonTangents(createChamferedBoxGeo(0.26, 0.016, 0.12, 0.006, 2)),
    mats.interiorTrimCarbon,
  );
  armrestCarbonCap.position.set(0, 0.193, 0.13);
  consoleGrp.add(armrestCarbonCap);

  cockpit.add(consoleGrp);
  return cockpit;
}

/**
 * Hero Ergonomic Cockpit Trim Inspection & Sub-Assembly Fixture Station.
 * Displays a full-scale composite F-Series interior dashboard & center console assembly
 * mounted on a wheeled steel inspection buck beneath a dedicated CRI-98 linear LED arch.
 */
export function buildCockpitTrimInspectionStation(
  mats: FordPlantMaterials,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 1.35, 0.92, 0.014);

  // Heavy-duty steel castered plinth & corner stanchions
  const basePlate = new THREE.Mesh(
    createChamferedBoxGeo(2.08, 0.075, 1.18, 0.016, 2),
    mats.chassisFrameBlack,
  );
  basePlate.position.y = 0.16;
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  g.add(basePlate);

  const wheelGeo = new THREE.CylinderGeometry(0.058, 0.058, 0.044, 14);
  wheelGeo.rotateZ(Math.PI * 0.5);
  for (const wx of [-0.9, 0.9]) {
    for (const wz of [-0.46, 0.46]) {
      const caster = new THREE.Mesh(wheelGeo, mats.tireRubber);
      caster.position.set(wx, 0.06, wz);
      g.add(caster);
      const fork = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.06), mats.chromeHardware);
      fork.position.set(wx, 0.11, wz);
      g.add(fork);
    }
  }

  // Ford-blue powder-coated lower tooling cabinet & stainless corner trim posts
  const underCab = new THREE.Mesh(
    createChamferedBoxGeo(1.88, 0.54, 0.96, 0.022, 2),
    mats.industrialBlue,
  );
  underCab.position.y = 0.47;
  underCab.castShadow = true;
  underCab.receiveShadow = true;
  g.add(underCab);

  // Chamfered brushed aluminum fixture tabletop
  const deckTop = new THREE.Mesh(
    createChamferedBoxGeo(2.12, 0.065, 1.24, 0.018, 2),
    mats.structuralSteel,
  );
  deckTop.position.y = 0.77;
  deckTop.castShadow = true;
  deckTop.receiveShadow = true;
  g.add(deckTop);

  // Yellow safety bumper corner pads & QA trim audit placard on front cabinet face
  const qaCard = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.28), mats.kanbanLabelMat);
  qaCard.position.set(0, 0.48, 0.486);
  g.add(qaCard);

  // Twin vertical jig cradle stanchions supporting the Dashboard & Center Console module
  for (const cx of [-0.58, 0.58]) {
    const cradle = new THREE.Mesh(
      createChamferedBoxGeo(0.08, 0.24, 0.16, 0.014, 2),
      mats.safetyYellow,
    );
    cradle.position.set(cx, 0.9, -0.22);
    g.add(cradle);
  }
  const consoleSupport = new THREE.Mesh(
    createChamferedBoxGeo(0.42, 0.14, 0.78, 0.018, 2),
    mats.chassisFrameBlack,
  );
  consoleSupport.position.set(0, 0.85, 0.24);
  g.add(consoleSupport);

  // Mount the Hero Dashboard & Center Console Assembly tilted slightly forward for optical trim inspection
  const cockpitModule = buildCockpitDashboardAndConsoleAssembly(mats, true);
  cockpitModule.position.set(0, 1.0, -0.14);
  cockpitModule.rotation.x = 0.08;
  g.add(cockpitModule);

  // Overhead Brushed-Steel Inspection Gantry Arch with 5600K CRI-98 Linear LED Bar
  for (const gx of [-1.0, 1.0]) {
    const upright = new THREE.Mesh(
      createChamferedBoxGeo(0.065, 1.38, 0.065, 0.012, 2),
      mats.structuralSteel,
    );
    upright.position.set(gx, 1.47, -0.44);
    upright.castShadow = true;
    g.add(upright);

    const arm = new THREE.Mesh(
      createChamferedBoxGeo(0.06, 0.06, 0.68, 0.01, 2),
      mats.structuralSteel,
    );
    arm.position.set(gx, 2.13, -0.12);
    g.add(arm);
  }
  const lightHood = new THREE.Mesh(
    createChamferedBoxGeo(2.06, 0.075, 0.18, 0.014, 2),
    mats.chassisFrameBlack,
  );
  lightHood.position.set(0, 2.13, 0.14);
  lightHood.rotation.x = 0.28;
  g.add(lightHood);

  const ledLens = new THREE.Mesh(
    new THREE.PlaneGeometry(1.88, 0.11),
    mats.qualityTunnelLedMat,
  );
  ledLens.rotation.x = Math.PI * 0.5 + 0.28;
  ledLens.position.set(0, 2.088, 0.154);
  g.add(ledLens);

  return g;
}

/**
 * Wheeled Line-Side Cockpit Dashboard & Center Console Sequencing Carrier Rack
 * holding two tiered F-Series cockpit trim assemblies ready for final trim installation.
 */
export function buildCockpitModuleCarrierRack(
  mats: FordPlantMaterials,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  addShadowDisc(g, mats, 1.12, 0.72, 0.014);

  const frame = new THREE.Mesh(
    createChamferedBoxGeo(1.94, 0.08, 1.12, 0.016, 2),
    mats.industrialBlue,
  );
  frame.position.y = 0.18;
  frame.castShadow = true;
  g.add(frame);

  const wheelGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.045, 12);
  wheelGeo.rotateZ(Math.PI * 0.5);
  for (const wx of [-0.82, 0.82]) {
    for (const wz of [-0.42, 0.42]) {
      const wheel = new THREE.Mesh(wheelGeo, mats.tireRubber);
      wheel.position.set(wx, 0.068, wz);
      g.add(wheel);
    }
    const post = new THREE.Mesh(
      createChamferedBoxGeo(0.07, 1.56, 0.07, 0.012, 2),
      mats.structuralSteel,
    );
    post.position.set(wx, 0.96, -0.44);
    post.castShadow = true;
    g.add(post);
  }

  for (const tierY of [0.56, 1.24]) {
    const crossbar = new THREE.Mesh(
      createChamferedBoxGeo(1.78, 0.06, 0.09, 0.012, 2),
      mats.safetyYellow,
    );
    crossbar.position.set(0, tierY - 0.08, -0.34);
    g.add(crossbar);

    const mod = buildCockpitDashboardAndConsoleAssembly(mats, false);
    mod.scale.setScalar(0.86);
    mod.position.set(0, tierY, -0.14);
    g.add(mod);
  }

  return g;
}


