import * as THREE from 'three';
import { FordPlantMaterials } from './fordPlantMaterials';

export interface MetricSocketSpec {
  readonly sizeMm: number;
  readonly outerRadius: number;
  readonly height: number;
  readonly offsetX: number;
}

export interface CombinationWrenchSpec {
  readonly sizeMm: number;
  readonly length: number;
  readonly jawWidth: number;
  readonly ringOuterRadius: number;
}

/**
 * Pure dimensional specification for the 8-piece deep-well metric impact/chrome socket rail (10mm–22mm).
 */
export const FORD_METRIC_SOCKET_RAIL: readonly MetricSocketSpec[] = [
  { sizeMm: 10, outerRadius: 0.0095, height: 0.052, offsetX: -0.14 },
  { sizeMm: 12, outerRadius: 0.011, height: 0.055, offsetX: -0.1 },
  { sizeMm: 13, outerRadius: 0.012, height: 0.058, offsetX: -0.06 },
  { sizeMm: 14, outerRadius: 0.013, height: 0.061, offsetX: -0.02 },
  { sizeMm: 15, outerRadius: 0.014, height: 0.064, offsetX: 0.02 },
  { sizeMm: 17, outerRadius: 0.0155, height: 0.068, offsetX: 0.06 },
  { sizeMm: 19, outerRadius: 0.017, height: 0.072, offsetX: 0.1 },
  { sizeMm: 22, outerRadius: 0.019, height: 0.076, offsetX: 0.145 },
];

/**
 * Pure dimensional specification for the 4-piece graduated forged chrome-vanadium combination wrench set.
 */
export const FORD_COMBINATION_WRENCH_SET: readonly CombinationWrenchSpec[] = [
  { sizeMm: 10, length: 0.175, jawWidth: 0.024, ringOuterRadius: 0.012 },
  { sizeMm: 13, length: 0.215, jawWidth: 0.029, ringOuterRadius: 0.0145 },
  { sizeMm: 17, length: 0.265, jawWidth: 0.036, ringOuterRadius: 0.018 },
  { sizeMm: 19, length: 0.305, jawWidth: 0.041, ringOuterRadius: 0.0205 },
];

/**
 * Macro inspection camera preset framing the Line 1 Master Mechanics Tool Chest,
 * open shadow-foam drawer, top cordless impact gun, socket rail, micrometer torque wrench,
 * and suspended right-angle DC nutrunner station.
 */
export const FORD_TOOL_INSPECT_CAMERA = {
  position: [-5.32, 1.56, -1.52] as [number, number, number],
  target: [-3.92, 1.08, -2.72] as [number, number, number],
  fov: 40,
};

/**
 * Pure mathematical 3D helix generator for realistic coiled pneumatic air hoses & DC tool umbilical cables.
 */
export function buildHelixCoilPoints(
  top: [number, number, number],
  bottom: [number, number, number],
  coilRadius: number,
  turns: number,
  samplesPerTurn = 10,
): Array<[number, number, number]> {
  const safeTurns = Math.max(1, turns);
  const safeSamples = Math.max(4, samplesPerTurn);
  const totalSteps = Math.round(safeTurns * safeSamples);
  const pts: Array<[number, number, number]> = [];
  for (let i = 0; i <= totalSteps; i++) {
    const t = i / totalSteps;
    // Smoothly taper coil radius to 0 at both mechanical couplings so hose enters fittings axially
    const env = Math.sin(Math.min(1, t * 5.0) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - t) * 5.0) * Math.PI * 0.5);
    const r = coilRadius * env;
    const angle = t * safeTurns * Math.PI * 2;
    const cx = top[0] + (bottom[0] - top[0]) * t + Math.cos(angle) * r;
    const cy = top[1] + (bottom[1] - top[1]) * t;
    const cz = top[2] + (bottom[2] - top[2]) * t + Math.sin(angle) * r;
    pts.push([cx, cy, cz]);
  }
  return pts;
}

function createRoundedBoxGeo(
  w: number,
  h: number,
  d: number,
  bevel: number,
  bevelSegments = 2,
): THREE.ExtrudeGeometry {
  const b = Math.min(bevel, w * 0.28, h * 0.28, d * 0.28);
  const iw = Math.max(0.002, w - b * 2);
  const ih = Math.max(0.002, h - b * 2);
  const id = Math.max(0.002, d - b * 2);
  const s = new THREE.Shape();
  s.moveTo(-iw * 0.5, -ih * 0.5);
  s.lineTo(iw * 0.5, -ih * 0.5);
  s.lineTo(iw * 0.5, ih * 0.5);
  s.lineTo(-iw * 0.5, ih * 0.5);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: id,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments,
    curveSegments: 4,
  });
  geo.center();
  return geo;
}

/**
 * 1. Sculpted Cordless Brushless 1/2" Industrial Impact Wrench / DC Pistol Nutrunner
 *    (overmolded grip, curved trigger, F/R shuttle, 20V slide battery with LED fuel gauge,
 *    lathed aluminum hammer-case nose cone, 1/2" anvil + deep impact socket, 360° OK torque ring).
 *    Origin sits at the bottom center of the battery base, barrel facing +Z.
 */
export function buildCordlessImpactWrench(
  mats: FordPlantMaterials,
  opts: {
    bodyMat?: THREE.Material;
    accentMat?: THREE.Material;
    withTorqueRing?: boolean;
    withSocket?: boolean;
  } = {},
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = opts.bodyMat ?? mats.industrialBlue;
  const accentMat = opts.accentMat ?? mats.safetyYellow;

  // Slide-in 20V lithium battery pack with rubberized foot bumper, release latch & 4-bar LED charge indicator
  const battFoot = new THREE.Mesh(createRoundedBoxGeo(0.082, 0.016, 0.122, 0.004), mats.tireRubber);
  battFoot.position.set(0, 0.008, -0.005);
  g.add(battFoot);

  const battCore = new THREE.Mesh(createRoundedBoxGeo(0.078, 0.048, 0.116, 0.007), mats.chassisFrameBlack);
  battCore.position.set(0, 0.036, -0.005);
  battCore.castShadow = true;
  g.add(battCore);

  const battAccent = new THREE.Mesh(createRoundedBoxGeo(0.081, 0.014, 0.095, 0.003), accentMat);
  battAccent.position.set(0, 0.056, -0.005);
  g.add(battAccent);

  const battReleaseBtn = new THREE.Mesh(createRoundedBoxGeo(0.028, 0.016, 0.014, 0.003), mats.toolChestRed);
  battReleaseBtn.position.set(0, 0.054, 0.054);
  g.add(battReleaseBtn);

  // 3-LED battery fuel gauge on front face of battery
  for (const lx of [-0.014, 0, 0.014]) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.005, 0.006), mats.andonGreenMat);
    led.position.set(lx, 0.032, 0.054);
    g.add(led);
  }

  // Ergonomic angled pistol grip with soft black rubber overmold & rear lanyard loop
  const gripGroup = new THREE.Group();
  gripGroup.position.set(0, 0.06, -0.005);
  gripGroup.rotation.x = 0.22;
  g.add(gripGroup);

  const gripCore = new THREE.Mesh(createRoundedBoxGeo(0.042, 0.132, 0.056, 0.012), bodyMat);
  gripCore.position.set(0, 0.064, 0);
  gripCore.castShadow = true;
  gripGroup.add(gripCore);

  const gripOvermold = new THREE.Mesh(createRoundedBoxGeo(0.046, 0.102, 0.044, 0.011), mats.tireRubber);
  gripOvermold.position.set(0, 0.062, -0.006);
  gripGroup.add(gripOvermold);

  // Curved variable-speed trigger + red F/R selector shuttle
  const trigger = new THREE.Mesh(createRoundedBoxGeo(0.016, 0.036, 0.024, 0.005), mats.toolChestRed);
  trigger.position.set(0, 0.096, 0.032);
  trigger.rotation.x = -0.35;
  gripGroup.add(trigger);

  const frShuttle = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.054, 8), mats.toolChestRed);
  frShuttle.rotation.z = Math.PI * 0.5;
  frShuttle.position.set(0, 0.118, 0.018);
  gripGroup.add(frShuttle);

  // Under-barrel worklight LED lens above battery front
  const workLed = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.009, 0.01, 10), mats.headlampLed);
  workLed.rotation.x = Math.PI * 0.5 - 0.35;
  workLed.position.set(0, 0.072, 0.05);
  g.add(workLed);

  // Upper brushless motor housing with rear vent louvers & side rubber drop-guards
  const motorY = 0.205;
  const motorHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.043, 0.125, 16), bodyMat);
  motorHousing.rotation.x = Math.PI * 0.5;
  motorHousing.position.set(0, motorY, 0.0);
  motorHousing.castShadow = true;
  g.add(motorHousing);

  // Rear ventilated end-cap with cooling ribs
  const rearCap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.041, 0.026, 16), mats.chassisFrameBlack);
  rearCap.rotation.x = Math.PI * 0.5;
  rearCap.position.set(0, motorY, -0.072);
  g.add(rearCap);

  // Side protective rubber bumper ribs along motor shell
  for (const sx of [-0.041, 0.041]) {
    const bumper = new THREE.Mesh(createRoundedBoxGeo(0.008, 0.024, 0.082, 0.003), mats.tireRubber);
    bumper.position.set(sx, motorY, 0.0);
    g.add(bumper);
  }

  // Optional 360-degree illuminated green/amber torque-verification LED ring (Assembly Line DC gun)
  if (opts.withTorqueRing !== false) {
    const torqueRing = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.0055, 8, 18), mats.andonGreenMat);
    torqueRing.position.set(0, motorY, 0.062);
    g.add(torqueRing);
  }

  // Lathed cast-aluminum hammer-case nose cone tapering toward the 1/2" square anvil
  const nosePts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.041, 0),
    new THREE.Vector2(0.04, 0.018),
    new THREE.Vector2(0.034, 0.042),
    new THREE.Vector2(0.028, 0.068),
    new THREE.Vector2(0.022, 0.088),
    new THREE.Vector2(0.001, 0.088),
  ];
  const hammerNose = new THREE.Mesh(new THREE.LatheGeometry(nosePts, 16), mats.alloyRim);
  hammerNose.rotation.x = Math.PI * 0.5;
  hammerNose.position.set(0, motorY, 0.064);
  hammerNose.castShadow = true;
  g.add(hammerNose);

  // 1/2" forged chrome square drive anvil with friction hog-ring
  const anvil = new THREE.Mesh(createRoundedBoxGeo(0.017, 0.017, 0.026, 0.002), mats.chromeHardware);
  anvil.position.set(0, motorY, 0.16);
  g.add(anvil);

  // Deep black chrome-moly impact socket mounted on anvil
  if (opts.withSocket !== false) {
    const sockPts = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(0.018, 0),
      new THREE.Vector2(0.018, 0.022),
      new THREE.Vector2(0.0155, 0.028),
      new THREE.Vector2(0.0155, 0.064),
      new THREE.Vector2(0.011, 0.064),
      new THREE.Vector2(0.011, 0.042),
      new THREE.Vector2(0.001, 0.042),
    ];
    const sock = new THREE.Mesh(new THREE.LatheGeometry(sockPts, 14), mats.chassisFrameBlack);
    sock.rotation.x = Math.PI * 0.5;
    sock.position.set(0, motorY, 0.155);
    g.add(sock);
    const sockBand = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0018, 6, 14), mats.chromeHardware);
    sockBand.position.set(0, motorY, 0.195);
    g.add(sockBand);
  }

  return g;
}

/**
 * 2. Forged Chrome-Vanadium Combination Open-End & 12-Point Box-End Wrench
 *    (true ExtrudeGeometry 15° C-jaw head, recessed I-beam shank, chamfered ring box-end).
 *    Lies flat in the XZ plane with length along X and bottom resting on Y = 0.
 */
export function buildCombinationWrench(
  mats: FordPlantMaterials,
  spec: CombinationWrenchSpec,
): THREE.Group {
  const g = new THREE.Group();
  const halfLen = spec.length * 0.5;
  const thick = Math.max(0.0055, spec.jawWidth * 0.22);
  const shankW = Math.max(0.009, spec.jawWidth * 0.36);

  // Beveled central recessed I-beam shank
  const shankLen = spec.length - spec.jawWidth * 1.4 - spec.ringOuterRadius * 1.8;
  const shank = new THREE.Mesh(
    createRoundedBoxGeo(Math.max(0.04, shankLen), thick, shankW, thick * 0.22, 1),
    mats.chromeHardware,
  );
  shank.position.set(0, thick * 0.5, 0);
  shank.castShadow = true;
  g.add(shank);

  // Subtle dark stamped size-recess channel along both top/bottom shank faces
  const channel = new THREE.Mesh(
    new THREE.BoxGeometry(Math.max(0.03, shankLen * 0.68), thick + 0.0008, shankW * 0.42),
    mats.alloyRim,
  );
  channel.position.set(0, thick * 0.5, 0);
  g.add(channel);

  // True 15°-angled forged C-jaw open-end head (+X end) using ExtrudeGeometry
  const jawR = spec.jawWidth * 0.54;
  const slotHalf = spec.jawWidth * 0.24;
  const jawShape = new THREE.Shape();
  jawShape.moveTo(-jawR * 0.65, -shankW * 0.58);
  jawShape.quadraticCurveTo(0, -jawR, jawR * 0.92, -jawR * 0.62);
  jawShape.lineTo(jawR * 0.92, -slotHalf);
  jawShape.lineTo(jawR * 0.08, -slotHalf);
  jawShape.lineTo(-jawR * 0.08, 0);
  jawShape.lineTo(jawR * 0.08, slotHalf);
  jawShape.lineTo(jawR * 0.92, slotHalf);
  jawShape.lineTo(jawR * 0.92, jawR * 0.62);
  jawShape.quadraticCurveTo(0, jawR, -jawR * 0.65, shankW * 0.58);
  jawShape.closePath();

  const jawGeo = new THREE.ExtrudeGeometry(jawShape, {
    depth: thick * 0.88,
    bevelEnabled: true,
    bevelThickness: thick * 0.14,
    bevelSize: thick * 0.14,
    bevelSegments: 2,
    curveSegments: 8,
  });
  jawGeo.rotateX(-Math.PI * 0.5);
  jawGeo.center();
  const jawMesh = new THREE.Mesh(jawGeo, mats.chromeHardware);
  jawMesh.position.set(halfLen - jawR * 0.6, thick * 0.52, 0);
  jawMesh.rotation.y = 0.26; // Authentic 15° open-end jaw offset
  jawMesh.castShadow = true;
  g.add(jawMesh);

  // Chamfered 12-point ring box-end (-X end) with true hollow through-bore
  const ringR = spec.ringOuterRadius;
  const ringShape = new THREE.Shape();
  ringShape.absarc(0, 0, ringR, 0, Math.PI * 2, false);
  const boreHole = new THREE.Path();
  boreHole.absarc(0, 0, ringR * 0.58, 0, Math.PI * 2, true);
  ringShape.holes.push(boreHole);

  const ringGeo = new THREE.ExtrudeGeometry(ringShape, {
    depth: thick * 1.12,
    bevelEnabled: true,
    bevelThickness: thick * 0.14,
    bevelSize: thick * 0.12,
    bevelSegments: 2,
    curveSegments: 12,
  });
  ringGeo.rotateX(-Math.PI * 0.5);
  ringGeo.center();
  const ringMesh = new THREE.Mesh(ringGeo, mats.chromeHardware);
  ringMesh.position.set(-halfLen + ringR, thick * 0.62, 0);
  ringMesh.castShadow = true;
  g.add(ringMesh);

  return g;
}

/**
 * 3. Calibrated Micrometer-Click Precision 1/2" Torque Wrench
 *    (knurled handle, black anodized torque lock collar, chrome calibrated barrel,
 *    extruded teardrop ratcheting head with directional pawl lever & square drive anvil).
 *    Lies flat along X with bottom resting at Y = 0.
 */
export function buildMicrometerTorqueWrench(mats: FordPlantMaterials): THREE.Group {
  const g = new THREE.Group();
  const centerY = 0.018;

  // Lathed stepped chrome barrel + scale sleeve + knurled rotating torque grip
  const shaftPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.0155, 0),
    new THREE.Vector2(0.0165, 0.018),
    new THREE.Vector2(0.0165, 0.145),
    new THREE.Vector2(0.0135, 0.155),
    new THREE.Vector2(0.0115, 0.165),
    new THREE.Vector2(0.0108, 0.415),
    new THREE.Vector2(0.001, 0.415),
  ];
  const barrel = new THREE.Mesh(new THREE.LatheGeometry(shaftPts, 14), mats.chromeHardware);
  barrel.rotation.z = -Math.PI * 0.5;
  barrel.position.set(-0.22, centerY, 0);
  barrel.castShadow = true;
  g.add(barrel);

  // Black anodized diamond-knurl handle overmold & torque lock ring collar
  const gripSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.0175, 0.0172, 0.125, 14), mats.chassisFrameBlack);
  gripSleeve.rotation.z = Math.PI * 0.5;
  gripSleeve.position.set(-0.14, centerY, 0);
  g.add(gripSleeve);

  const lockRing = new THREE.Mesh(new THREE.CylinderGeometry(0.0185, 0.0185, 0.02, 14), mats.toolChestRed);
  lockRing.rotation.z = Math.PI * 0.5;
  lockRing.position.set(-0.212, centerY, 0);
  g.add(lockRing);

  const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.018, 12), mats.alloyRim);
  endCap.rotation.z = Math.PI * 0.5;
  endCap.position.set(-0.228, centerY, 0);
  g.add(endCap);

  // Teardrop extruded ratcheting head (+X end) with directional selector lever & square drive anvil
  const headShape = new THREE.Shape();
  headShape.absarc(0.022, 0, 0.022, -Math.PI * 0.65, Math.PI * 0.65, false);
  headShape.lineTo(-0.024, 0.011);
  headShape.lineTo(-0.024, -0.011);
  headShape.closePath();

  const headGeo = new THREE.ExtrudeGeometry(headShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
    curveSegments: 12,
  });
  headGeo.rotateX(-Math.PI * 0.5);
  headGeo.center();
  const head = new THREE.Mesh(headGeo, mats.chromeHardware);
  head.position.set(0.215, centerY, 0);
  head.castShadow = true;
  g.add(head);

  // Reversible ratchet switch pawl on top face + 1/2" square drive tang underneath
  const pawl = new THREE.Mesh(createRoundedBoxGeo(0.018, 0.007, 0.012, 0.002), mats.chassisFrameBlack);
  pawl.position.set(0.22, centerY + 0.014, 0);
  g.add(pawl);

  const driveSquare = new THREE.Mesh(createRoundedBoxGeo(0.014, 0.018, 0.014, 0.002), mats.structuralSteel);
  driveSquare.position.set(0.228, centerY - 0.014, 0);
  g.add(driveSquare);

  return g;
}

/**
 * 4. Graduated 8-Piece Deep-Well Metric Chrome Socket Rail + Teardrop Ratchet Driver.
 *    Origin sits at bottom-center of the anodized aluminum clip rail.
 */
export function buildMetricSocketRailSet(mats: FordPlantMaterials): THREE.Group {
  const g = new THREE.Group();

  // Extruded anodized aluminum rail with end caps
  const rail = new THREE.Mesh(createRoundedBoxGeo(0.35, 0.012, 0.044, 0.003), mats.industrialBlue);
  rail.position.set(0, 0.006, 0);
  rail.castShadow = true;
  g.add(rail);

  for (const spec of FORD_METRIC_SOCKET_RAIL) {
    const r = spec.outerRadius;
    const h = spec.height;
    // Lathed deep-well socket with knurled drive collar, chamfered nose & dark recessed hex bore
    const pts = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(r * 1.04, 0),
      new THREE.Vector2(r * 1.04, h * 0.34),
      new THREE.Vector2(r * 0.94, h * 0.42),
      new THREE.Vector2(r * 0.94, h * 0.94),
      new THREE.Vector2(r * 0.84, h),
      new THREE.Vector2(r * 0.56, h),
      new THREE.Vector2(r * 0.56, h * 0.58),
      new THREE.Vector2(0.001, h * 0.58),
    ];
    const sock = new THREE.Mesh(new THREE.LatheGeometry(pts, 12), mats.chromeHardware);
    sock.position.set(spec.offsetX, 0.012, 0);
    sock.castShadow = true;
    g.add(sock);

    // Subtle colored metric stripe ring around mid-socket
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.96, 0.0012, 6, 12), mats.industrialBlue);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(spec.offsetX, 0.012 + h * 0.38, 0);
    g.add(ring);
  }

  return g;
}

/**
 * 5. Ergonomic Cushion-Grip Industrial Screwdriver (fluted handle, bolster collar, chrome shaft, machined blade).
 *    Lies flat along X with bottom resting near Y = 0.
 */
export function buildPrecisionScrewdriver(
  mats: FordPlantMaterials,
  handleMat: THREE.Material,
  bladeLength = 0.145,
): THREE.Group {
  const g = new THREE.Group();
  const cy = 0.014;

  // Lathed contoured ergonomic handle
  const hPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.01, 0.004),
    new THREE.Vector2(0.0145, 0.022),
    new THREE.Vector2(0.014, 0.068),
    new THREE.Vector2(0.0105, 0.088),
    new THREE.Vector2(0.0135, 0.104),
    new THREE.Vector2(0.009, 0.114),
    new THREE.Vector2(0.001, 0.114),
  ];
  const handle = new THREE.Mesh(new THREE.LatheGeometry(hPts, 10), handleMat);
  handle.rotation.z = -Math.PI * 0.5;
  handle.position.set(-0.114, cy, 0);
  handle.castShadow = true;
  g.add(handle);

  // Black rubberized thumb-grip ribs along the handle waist
  const gripBand = new THREE.Mesh(new THREE.CylinderGeometry(0.0148, 0.0148, 0.044, 10), mats.tireRubber);
  gripBand.rotation.z = Math.PI * 0.5;
  gripBand.position.set(-0.068, cy, 0);
  g.add(gripBand);

  // Hex wrench-assist bolster + chrome shaft + flattened black-oxide precision tip
  const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.012, 6), mats.chromeHardware);
  bolster.rotation.z = Math.PI * 0.5;
  bolster.position.set(0.004, cy, 0);
  g.add(bolster);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, bladeLength, 8), mats.chromeHardware);
  shaft.rotation.z = Math.PI * 0.5;
  shaft.position.set(bladeLength * 0.5 + 0.006, cy, 0);
  g.add(shaft);

  const tip = new THREE.Mesh(createRoundedBoxGeo(0.016, 0.0022, 0.0075, 0.0006, 1), mats.chassisFrameBlack);
  tip.position.set(bladeLength + 0.012, cy, 0);
  g.add(tip);

  return g;
}

/**
 * 6. Forged Steel & Fiberglass Industrial Ball-Peen / Dead-Blow Shop Hammer.
 *    Lies flat in XZ with handle along X, bottom at Y = 0.
 */
export function buildIndustrialHammer(mats: FordPlantMaterials): THREE.Group {
  const g = new THREE.Group();
  const cy = 0.019;

  // Ergonomic contoured orange fiberglass handle with black textured rubber grip
  const handle = new THREE.Mesh(createRoundedBoxGeo(0.28, 0.022, 0.032, 0.006), mats.pneumaticOrange);
  handle.position.set(-0.04, cy, 0);
  handle.castShadow = true;
  g.add(handle);

  const rubberGrip = new THREE.Mesh(createRoundedBoxGeo(0.135, 0.026, 0.036, 0.007), mats.tireRubber);
  rubberGrip.position.set(-0.115, cy, 0);
  g.add(rubberGrip);

  // Forged machined steel head with octagonal poll, chamfered striking face & spherical ball peen
  const headCenter = new THREE.Mesh(createRoundedBoxGeo(0.042, 0.036, 0.046, 0.005), mats.structuralSteel);
  headCenter.position.set(0.11, cy, 0);
  headCenter.castShadow = true;
  g.add(headCenter);

  const faceNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.032, 12), mats.chromeHardware);
  faceNeck.rotation.x = Math.PI * 0.5;
  faceNeck.position.set(0.11, cy, 0.036);
  g.add(faceNeck);

  const ballPeen = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), mats.chromeHardware);
  ballPeen.position.set(0.11, cy, -0.032);
  g.add(ballPeen);

  return g;
}

/**
 * 7. Cushion-Grip Needle-Nose Mechanics Pliers (twin curved dipped handles, riveted box joint, tapered jaws).
 *    Lies flat in XZ along X with bottom at Y = 0.
 */
export function buildNeedleNosePliers(mats: FordPlantMaterials): THREE.Group {
  const g = new THREE.Group();
  const cy = 0.009;

  for (const side of [-1, 1]) {
    // Curved cushion-dipped grip handle
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.105, cy, side * 0.016),
      new THREE.Vector3(-0.052, cy, side * 0.018),
      new THREE.Vector3(0.0, cy, side * 0.007),
    ]);
    const hMesh = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 10, 0.0058, 8, false), mats.toolChestRed);
    g.add(hMesh);

    // Tapered machined steel needle jaw
    const jaw = new THREE.Mesh(createRoundedBoxGeo(0.068, 0.009, 0.0065, 0.0018, 1), mats.chromeHardware);
    jaw.position.set(0.042, cy, side * 0.0045);
    jaw.rotation.y = -side * 0.09;
    g.add(jaw);
  }

  // Riveted box-joint pivot boss
  const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0105, 0.011, 12), mats.structuralSteel);
  pivot.position.set(0.006, cy, 0);
  g.add(pivot);

  return g;
}

/**
 * 8. Suspended Right-Angle Precision DC Electric Assembly Torque Nutrunner
 *    (Atlas Copco / Cleco style: zero-gravity spiral spring balancer drum, braided cable,
 *    recoil bumper stop, true 3D helical umbilical cord, brushed-aluminum finned servo barrel,
 *    ergonomic grip with start lever, 360° illuminated OK/NOK LED ring, angled bevel gearhead,
 *    torque reaction bar, quick-change chuck & deep hex runner socket).
 *    Origin sits at the jib trolley suspension pivot (Y = 0 at trolley hook, drops down to ~ -1.62m).
 */
export function buildSuspendedDcNutrunner(mats: FordPlantMaterials): THREE.Group {
  const g = new THREE.Group();

  // Heavy-duty steel suspension shackle + cast zero-gravity spiral spring balancer drum
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 8, 14), mats.chromeHardware);
  shackle.position.set(0, -0.04, 0);
  g.add(shackle);

  const balancerPts = [
    new THREE.Vector2(0.001, -0.062),
    new THREE.Vector2(0.092, -0.062),
    new THREE.Vector2(0.128, -0.044),
    new THREE.Vector2(0.132, 0.044),
    new THREE.Vector2(0.092, 0.062),
    new THREE.Vector2(0.001, 0.062),
  ];
  const drum = new THREE.Mesh(new THREE.LatheGeometry(balancerPts, 18), mats.industrialBlue);
  drum.rotation.x = Math.PI * 0.5;
  drum.position.set(0, -0.19, 0);
  drum.castShadow = true;
  g.add(drum);

  // Side tension-adjustment ratchet knob + chrome center arbor
  for (const sz of [-0.066, 0.066]) {
    const arbor = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.016, 12), mats.chromeHardware);
    arbor.rotation.x = Math.PI * 0.5;
    arbor.position.set(0, -0.19, sz);
    g.add(arbor);
  }

  // Braided steel balancer wire cable + yellow conical rubber recoil bumper + swivel carabiner
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.94, 8), mats.chromeHardware);
  cable.position.set(0, -0.78, 0);
  g.add(cable);

  const bumper = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.016, 0.055, 10), mats.safetyYellow);
  bumper.position.set(0, -1.16, 0);
  g.add(bumper);

  const bailRing = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0055, 6, 12), mats.chromeHardware);
  bailRing.position.set(0, -1.24, 0);
  g.add(bailRing);

  // True 3D helical coiled orange DC power/torque umbilical cable spiralling alongside balancer cable
  const coilPts = buildHelixCoilPoints([0.08, -0.26, 0.03], [0.02, -1.25, 0.02], 0.048, 11, 8).map(
    ([x, y, z]) => new THREE.Vector3(x, y, z),
  );
  const coilCurve = new THREE.CatmullRomCurve3(coilPts);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(coilCurve, 84, 0.01, 6, false), mats.pneumaticOrange));

  // Precision Right-Angle DC Nutrunner Body (top cable strain-relief -> grip -> servo barrel -> LED ring -> gearhead)
  const strainBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.024, 0.065, 10), mats.tireRubber);
  strainBoot.position.set(0, -1.29, 0);
  g.add(strainBoot);

  // Contoured black composite operator grip with brushed-metal deadman start paddle lever
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.029, 0.19, 14), mats.tireRubber);
  grip.position.set(0, -1.41, 0);
  grip.castShadow = true;
  g.add(grip);

  const startLever = new THREE.Mesh(createRoundedBoxGeo(0.014, 0.13, 0.018, 0.004), mats.safetyYellow);
  startLever.position.set(-0.032, -1.41, 0);
  startLever.rotation.z = -0.08;
  g.add(startLever);

  // 360-degree high-visibility LED OK/NOK torque-status indicator ring
  const statusLedRing = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.024, 16), mats.andonGreenMat);
  statusLedRing.position.set(0, -1.52, 0);
  g.add(statusLedRing);

  // Brushed-aluminum finned brushless servo motor + planetary gearbox barrel
  const servoPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.031, 0),
    new THREE.Vector2(0.035, 0.018),
    new THREE.Vector2(0.035, 0.145),
    new THREE.Vector2(0.03, 0.158),
    new THREE.Vector2(0.03, 0.215),
    new THREE.Vector2(0.024, 0.232),
    new THREE.Vector2(0.001, 0.232),
  ];
  const servoBarrel = new THREE.Mesh(new THREE.LatheGeometry(servoPts, 16), mats.alloyRim);
  servoBarrel.rotation.x = Math.PI;
  servoBarrel.position.set(0, -1.535, 0);
  servoBarrel.castShadow = true;
  g.add(servoBarrel);

  // Machined cooling collar fins around the DC servo housing
  for (let fy = 0; fy < 4; fy++) {
    const fin = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.0028, 6, 16), mats.structuralSteel);
    fin.rotation.x = Math.PI * 0.5;
    fin.position.set(0, -1.57 - fy * 0.026, 0);
    g.add(fin);
  }

  // Cast-steel right-angle bevel gearhead + bolted reaction bar + quick-change chrome collet & hex socket
  const gearY = -1.785;
  const bevelHead = new THREE.Mesh(createRoundedBoxGeo(0.115, 0.068, 0.068, 0.014), mats.chassisFrameBlack);
  bevelHead.position.set(0.032, gearY, 0);
  bevelHead.castShadow = true;
  g.add(bevelHead);

  const reactionBar = new THREE.Mesh(createRoundedBoxGeo(0.024, 0.11, 0.018, 0.004), mats.structuralSteel);
  reactionBar.position.set(-0.038, gearY - 0.025, 0);
  g.add(reactionBar);

  const chuckCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.036, 12), mats.industrialBlue);
  chuckCollar.rotation.z = Math.PI * 0.5;
  chuckCollar.position.set(0.104, gearY, 0);
  g.add(chuckCollar);

  const runnerSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.088, 12), mats.chromeHardware);
  runnerSocket.rotation.z = Math.PI * 0.5;
  runnerSocket.position.set(0.162, gearY, 0);
  g.add(runnerSocket);

  return g;
}

/**
 * 9. Sculpted Wireless Industrial Barcode Scanner & Tilted Charging Cradle
 *    (replaces two-box placeholder on Quality Audit & Metrology Carts).
 */
export function buildBarcodeScannerAssembly(mats: FordPlantMaterials): THREE.Group {
  const g = new THREE.Group();

  // Weighted chamfered charging cradle base with side walls & gold charging pins
  const cradleBase = new THREE.Mesh(createRoundedBoxGeo(0.115, 0.032, 0.135, 0.008), mats.chassisFrameBlack);
  cradleBase.position.set(0, 0.016, 0);
  g.add(cradleBase);

  const cradlePocket = new THREE.Mesh(createRoundedBoxGeo(0.082, 0.056, 0.075, 0.01), mats.structuralSteel);
  cradlePocket.position.set(0, 0.05, -0.012);
  cradlePocket.rotation.x = -0.22;
  g.add(cradlePocket);

  const cradleLed = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.008, 8), mats.andonGreenMat);
  cradleLed.position.set(0, 0.033, 0.056);
  g.add(cradleLed);

  // Pistol-grip industrial laser scanner seated in cradle
  const gun = new THREE.Group();
  gun.position.set(0, 0.058, -0.008);
  gun.rotation.x = 0.24;
  g.add(gun);

  const handle = new THREE.Mesh(createRoundedBoxGeo(0.038, 0.125, 0.044, 0.01), mats.tireRubber);
  handle.position.set(0, 0.052, 0);
  gun.add(handle);

  const scanTrigger = new THREE.Mesh(createRoundedBoxGeo(0.014, 0.032, 0.018, 0.004), mats.safetyYellow);
  scanTrigger.position.set(0, 0.082, 0.025);
  gun.add(scanTrigger);

  // Yellow shock-absorbing overmold scanner head hood + recessed dark laser window + glowing red beam line
  const headHood = new THREE.Mesh(createRoundedBoxGeo(0.074, 0.062, 0.118, 0.014), mats.safetyYellow);
  headHood.position.set(0, 0.128, 0.034);
  headHood.castShadow = true;
  gun.add(headHood);

  const headCore = new THREE.Mesh(createRoundedBoxGeo(0.062, 0.048, 0.098, 0.01), mats.chassisFrameBlack);
  headCore.position.set(0, 0.126, 0.042);
  gun.add(headCore);

  const laserLine = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.006, 0.006), mats.beaconRedMat);
  laserLine.position.set(0, 0.128, 0.094);
  gun.add(laserLine);

  return g;
}

/**
 * 10. Precision Stainless Digital Vernier Caliper
 *     (machined beam with extruded inside-measuring upper jaws, outside-measuring lower beak jaws,
 *     digital LCD readout carriage, knurled thumb roller & top locking screw).
 *     Lies flat in XZ plane along X with bottom at Y = 0.
 */
export function buildDigitalVernierCaliper(mats: FordPlantMaterials): THREE.Group {
  const g = new THREE.Group();
  const h = 0.0055;

  // Main stainless graduated ruler beam
  const beam = new THREE.Mesh(createRoundedBoxGeo(0.245, h, 0.018, 0.0012, 1), mats.chromeHardware);
  beam.position.set(0, h * 0.5, 0);
  g.add(beam);

  // Subtle etched dark metric scale stripe
  const scaleStripe = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.001, 0.008), mats.chassisFrameBlack);
  scaleStripe.position.set(0.012, h + 0.0004, 0);
  g.add(scaleStripe);

  // Fixed left jaw + sliding right jaw (authentic upper inside-knife + lower outside-beak ExtrudeGeometry profile)
  const jawShape = new THREE.Shape();
  jawShape.moveTo(0, -0.028); // upper inside tip
  jawShape.lineTo(0.006, -0.028);
  jawShape.lineTo(0.018, -0.008);
  jawShape.lineTo(0.018, 0.014);
  jawShape.lineTo(0.014, 0.046);
  jawShape.lineTo(0, 0.056); // lower outside beak tip
  jawShape.closePath();

  const jawGeo = new THREE.ExtrudeGeometry(jawShape, {
    depth: h,
    bevelEnabled: true,
    bevelThickness: 0.0008,
    bevelSize: 0.0008,
    bevelSegments: 1,
  });
  jawGeo.rotateX(Math.PI * 0.5);

  const fixedJaw = new THREE.Mesh(jawGeo, mats.chromeHardware);
  fixedJaw.position.set(-0.122, h, 0);
  fixedJaw.scale.x = -1; // mirror so beak flats face inward toward sliding jaw
  g.add(fixedJaw);

  const slidingJaw = new THREE.Mesh(jawGeo, mats.chromeHardware);
  slidingJaw.position.set(-0.072, h, 0);
  g.add(slidingJaw);

  // Digital LCD readout housing carriage + glowing readout display + thumbwheel + brass lock screw
  const lcdCase = new THREE.Mesh(createRoundedBoxGeo(0.078, 0.014, 0.036, 0.003, 1), mats.chassisFrameBlack);
  lcdCase.position.set(-0.036, 0.009, 0.002);
  g.add(lcdCase);

  const lcdScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.048, 0.017), mats.oeeMonitorMat);
  lcdScreen.rotation.x = -Math.PI * 0.5;
  lcdScreen.position.set(-0.038, 0.0165, 0.002);
  g.add(lcdScreen);

  const thumbWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.007, 10), mats.chromeHardware);
  thumbWheel.position.set(0.008, 0.006, 0.016);
  g.add(thumbWheel);

  const lockScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.011, 8), mats.copperBusbar);
  lockScrew.rotation.x = Math.PI * 0.5;
  lockScrew.position.set(-0.036, 0.009, -0.02);
  g.add(lockScrew);

  return g;
}

/**
 * 11. Handheld Ultrasonic Paint-Thickness & Gap-Flushness Metrology Gauge.
 *     Lies flat in XZ plane with bottom at Y = 0.
 */
export function buildUltrasonicPaintGauge(mats: FordPlantMaterials): THREE.Group {
  const g = new THREE.Group();

  const body = new THREE.Mesh(createRoundedBoxGeo(0.064, 0.028, 0.128, 0.007), mats.safetyYellow);
  body.position.set(0, 0.014, 0);
  body.castShadow = true;
  g.add(body);

  const bumper = new THREE.Mesh(createRoundedBoxGeo(0.068, 0.022, 0.088, 0.006), mats.tireRubber);
  bumper.position.set(0, 0.014, 0.006);
  g.add(bumper);

  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.044, 0.036), mats.oeeMonitorMat);
  lcd.rotation.x = -Math.PI * 0.5;
  lcd.position.set(0, 0.029, -0.022);
  g.add(lcd);

  for (const bx of [-0.014, 0, 0.014]) {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.005, 8), mats.chassisFrameBlack);
    btn.position.set(bx, 0.029, 0.022);
    g.add(btn);
  }

  // Spring-loaded chrome probe nose tip
  const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.011, 0.026, 10), mats.chromeHardware);
  probe.rotation.x = Math.PI * 0.5;
  probe.position.set(0, 0.014, -0.074);
  g.add(probe);

  return g;
}

/**
 * 12. Suspended Overhead Festoon Pneumatic Tool Drop
 *     (compact spring balancer, true helical coiled air hose, brass quick-disconnect air coupler,
 *     ergonomic inline pneumatic air-ratchet / die-grinder tool body with paddle trigger & collet nose).
 *     Origin sits at the festoon rail trolley (Y = 0), hanging down to ~ -2.35m.
 */
export function buildPneumaticFestoonDrop(
  mats: FordPlantMaterials,
  hoseMat: THREE.Material,
  dropLength = 2.15,
): THREE.Group {
  const g = new THREE.Group();

  // Mini overhead spring balancer reel
  const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.056, 14), mats.safetyYellow);
  reel.rotation.x = Math.PI * 0.5;
  reel.position.set(0, -0.09, 0);
  g.add(reel);

  const hoseEndY = -dropLength + 0.34;
  // True 3D helical coiled pneumatic supply hose descending cleanly from festoon trolley
  const pts = buildHelixCoilPoints([0, -0.14, 0], [0, hoseEndY, 0], 0.072, 13, 8).map(
    ([x, y, z]) => new THREE.Vector3(x, y, z),
  );
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.014, 6, false), hoseMat));

  // Brass Milton-style quick-disconnect air coupling + swivel collar
  const coupler = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.068, 10), mats.copperBusbar);
  coupler.position.set(0, hoseEndY - 0.034, 0);
  g.add(coupler);

  // Suspended pneumatic inline air-ratchet / nutrunner body
  const toolY = hoseEndY - 0.19;
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.22, 12), mats.tireRubber);
  handle.position.set(0, toolY, 0);
  g.add(handle);

  const paddle = new THREE.Mesh(createRoundedBoxGeo(0.014, 0.12, 0.02, 0.004), mats.chromeHardware);
  paddle.position.set(0.028, toolY, 0);
  g.add(paddle);

  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.075, 12), mats.alloyRim);
  head.position.set(0, toolY - 0.145, 0);
  g.add(head);

  const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.055, 10), mats.chromeHardware);
  nose.position.set(0, toolY - 0.21, 0);
  g.add(nose);

  return g;
}

/**
 * 13. Detailed FANUC Robot End-of-Arm Servo Spot-Weld C-Gun Assembly
 *     (heavy extruded C-frame yoke, finned ball-screw servo actuator + rear encoder cap,
 *     weld transformer pack, twin laminated copper shunt straps, water-cooling manifold + hoses,
 *     machined brass electrode holders & tapered domed copper spot-weld caps).
 *     Mounted on robot Axis-6 wrist flange facing +Z.
 */
export function buildRobotSpotWeldGunDetail(mats: FordPlantMaterials): THREE.Group {
  const g = new THREE.Group();

  // Heavy cast-steel C-gun yoke frame
  const cShape = new THREE.Shape();
  cShape.moveTo(0, -0.28);
  cShape.lineTo(0.48, -0.28);
  cShape.lineTo(0.48, -0.15);
  cShape.lineTo(0.15, -0.15);
  cShape.lineTo(0.15, 0.15);
  cShape.lineTo(0.48, 0.15);
  cShape.lineTo(0.48, 0.28);
  cShape.lineTo(0, 0.28);
  cShape.closePath();
  const cGeo = new THREE.ExtrudeGeometry(cShape, {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.016,
    bevelSegments: 2,
  });
  cGeo.rotateY(-Math.PI * 0.5);
  cGeo.translate(0.065, 0, 0.18);
  const yoke = new THREE.Mesh(cGeo, mats.structuralSteel);
  yoke.castShadow = true;
  g.add(yoke);

  // Compact MFDC high-current weld transformer pack mounted behind the C-yoke spine
  const transformer = new THREE.Mesh(createRoundedBoxGeo(0.22, 0.28, 0.18, 0.02), mats.chassisFrameBlack);
  transformer.position.set(0, 0, 0.22);
  g.add(transformer);

  // Twin laminated braided copper high-current shunt busbars curving from transformer to upper/lower electrodes
  for (const side of [-1, 1]) {
    const shuntCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.11, side * 0.06, 0.24),
      new THREE.Vector3(side * 0.13, side * 0.2, 0.38),
      new THREE.Vector3(side * 0.06, side * 0.16, 0.52),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(shuntCurve, 12, 0.016, 6, false), mats.copperBusbar));
  }

  // Finned ball-screw electric servo clamping actuator + rear black servo encoder cap
  const actuatorBody = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.072, 0.36, 14), mats.industrialBlue);
  actuatorBody.position.set(0, 0.38, 0.45);
  actuatorBody.castShadow = true;
  g.add(actuatorBody);

  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.006, 6, 14), mats.alloyRim);
    fin.rotation.x = Math.PI * 0.5;
    fin.position.set(0, 0.27 + i * 0.06, 0.45);
    g.add(fin);
  }

  const encoderCap = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.09, 12), mats.chassisFrameBlack);
  encoderCap.position.set(0, 0.6, 0.45);
  g.add(encoderCap);

  // Chrome guide rod & upper/lower machined copper-chromium electrode shanks + domed weld tips
  const pistonRod = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.14, 10), mats.chromeHardware);
  pistonRod.position.set(0, 0.17, 0.55);
  g.add(pistonRod);

  for (const sy of [-1, 1]) {
    const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.11, 12), mats.copperBusbar);
    holder.position.set(0, sy * 0.125, 0.55);
    g.add(holder);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.052, 10), mats.copperBusbar);
    cap.position.set(0, sy * 0.052, 0.55);
    if (sy > 0) cap.rotation.x = Math.PI;
    g.add(cap);
  }

  // Blue & red closed-loop electrode water-cooling manifold tubes
  for (const [side, mat] of [
    [-1, mats.pneumaticBlue],
    [1, mats.firePipeRed],
  ] as const) {
    const coolCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.095, -0.08, 0.16),
      new THREE.Vector3(side * 0.12, -0.22, 0.34),
      new THREE.Vector3(side * 0.05, -0.18, 0.52),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(coolCurve, 10, 0.009, 6, false), mat));
  }

  return g;
}

/**
 * 14. Detailed FANUC Glass-Suction Vacuum End-Effector Spider
 *     (extruded aluminum X-frame, Venturi vacuum manifold block with digital vacuum gauge,
 *     4 routed blue vacuum hoses, 4 lathed bellows suction cups + laminated windshield pane).
 */
export function buildRobotGlassSuctionDetail(mats: FordPlantMaterials): THREE.Group {
  const g = new THREE.Group();

  // Central anodized vacuum distribution manifold + twin Venturi ejector barrels + digital vacuum gauge
  const manifold = new THREE.Mesh(createRoundedBoxGeo(0.34, 0.19, 0.13, 0.02), mats.industrialBlue);
  manifold.position.set(0, 0, 0.22);
  g.add(manifold);

  for (const vy of [-0.045, 0.045]) {
    const venturi = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 10), mats.alloyRim);
    venturi.rotation.z = Math.PI * 0.5;
    venturi.position.set(0, vy, 0.16);
    g.add(venturi);
  }

  const vacGauge = new THREE.Mesh(new THREE.CircleGeometry(0.036, 12), mats.pressureGaugeMat);
  vacGauge.position.set(0, 0.115, 0.22);
  vacGauge.rotation.x = -Math.PI * 0.5;
  g.add(vacGauge);

  // Extruded aluminum structural spider spars
  for (const ang of [0.36, -0.36]) {
    const spar = new THREE.Mesh(createRoundedBoxGeo(1.28, 0.052, 0.052, 0.008), mats.alloyRim);
    spar.position.set(0, 0, 0.22);
    spar.rotation.z = ang;
    g.add(spar);
  }

  const cupPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.024, 0),
    new THREE.Vector2(0.036, 0.028),
    new THREE.Vector2(0.026, 0.054),
    new THREE.Vector2(0.078, 0.098),
    new THREE.Vector2(0.068, 0.098),
  ];
  const cupGeo = new THREE.LatheGeometry(cupPts, 14);

  for (const sx of [-0.52, 0.52]) {
    for (const sy of [-0.2, 0.2]) {
      // Machined aluminum spring-compensated stem + bellows suction cup
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.06, 8), mats.chromeHardware);
      stem.rotation.x = Math.PI * 0.5;
      stem.position.set(sx, sy, 0.2);
      g.add(stem);

      const cup = new THREE.Mesh(cupGeo, mats.tireRubber);
      cup.rotation.x = Math.PI * 0.5;
      cup.position.set(sx, sy, 0.22);
      g.add(cup);

      // Blue pneumatic vacuum line routed cleanly from central manifold to each cup
      const vacLine = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.sign(sx) * 0.14, Math.sign(sy) * 0.05, 0.18),
        new THREE.Vector3(sx * 0.58, sy * 0.85, 0.14),
        new THREE.Vector3(sx, sy, 0.19),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(vacLine, 10, 0.009, 6, false), mats.pneumaticBlue));
    }
  }

  const windshieldPane = new THREE.Mesh(createRoundedBoxGeo(1.52, 0.66, 0.036, 0.012), mats.truckGlass);
  windshieldPane.position.set(0, 0, 0.33);
  g.add(windshieldPane);

  return g;
}

/**
 * 15. Compact 20V Dual-Bay Lithium Tool Battery Charger Dock + Magnetic Stainless Fastener Parts Bowl
 *     for the top surface of Rolling Mechanics Tool Chests.
 */
export function buildToolBatteryChargerAndTray(mats: FordPlantMaterials): THREE.Group {
  const g = new THREE.Group();

  // Sloped black/yellow rapid battery charger deck with cooling slots & status LED
  const charger = new THREE.Mesh(createRoundedBoxGeo(0.19, 0.058, 0.145, 0.01), mats.chassisFrameBlack);
  charger.position.set(0, 0.029, 0);
  charger.castShadow = true;
  g.add(charger);

  const chargeRail = new THREE.Mesh(createRoundedBoxGeo(0.14, 0.016, 0.09, 0.004), mats.safetyYellow);
  chargeRail.position.set(0, 0.06, -0.01);
  g.add(chargeRail);

  // Spare 20V battery pack docked on charger
  const spareBatt = new THREE.Mesh(createRoundedBoxGeo(0.076, 0.044, 0.105, 0.006), mats.chassisFrameBlack);
  spareBatt.position.set(0, 0.085, -0.01);
  g.add(spareBatt);
  const spareCap = new THREE.Mesh(createRoundedBoxGeo(0.078, 0.012, 0.088, 0.003), mats.safetyYellow);
  spareCap.position.set(0, 0.068, -0.01);
  g.add(spareCap);

  const chargeLed = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 8), mats.andonGreenMat);
  chargeLed.position.set(0.065, 0.06, 0.048);
  g.add(chargeLed);

  // Lathed stainless magnetic fastener tray holding hex bolts
  const bowlPts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.048, 0),
    new THREE.Vector2(0.074, 0.026),
    new THREE.Vector2(0.068, 0.026),
    new THREE.Vector2(0.044, 0.005),
    new THREE.Vector2(0.001, 0.005),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 18), mats.chromeHardware);
  bowl.position.set(0.19, 0, 0.01);
  g.add(bowl);

  for (const [bx, bz, rot] of [
    [-0.02, -0.012, 0.4],
    [0.014, 0.012, 1.3],
    [0.024, -0.014, 2.2],
    [-0.006, 0.022, 0.9],
  ] as const) {
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.022, 6), mats.structuralSteel);
    bolt.rotation.z = Math.PI * 0.5;
    bolt.rotation.y = rot;
    bolt.position.set(0.19 + bx, 0.011, 0.01 + bz);
    g.add(bolt);
  }

  return g;
}
