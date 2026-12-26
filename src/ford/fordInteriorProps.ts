import * as THREE from 'three';
import { FordPlantMaterials } from './fordPlantMaterials';
import { buildSuspendedDcNutrunner } from './fordPlantTools';
import { createChamferedBoxGeo, createIBeamGeo, createSlopedCurbGeo } from './fordPlantProps';

/**
 * High-Precision Optical Laser Gap-&-Flush Metrology Arch spanning inside the LED Quality Light Tunnel.
 * Pivot at floor center (Y = 0). Inner clear opening 5.45m W x 3.65m H clears F-150 trucks with ample margin.
 */
export function buildQualityLaserScanArch(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const spanHalf = 2.48;
  const archTopY = 3.48;

  // Bolted steel baseplates & brushed-aluminum extruded upright columns with Ford Blue side inlay
  const baseGeo = createChamferedBoxGeo(0.32, 0.06, 0.5, 0.015, 2);
  const uprightGeo = createChamferedBoxGeo(0.18, archTopY, 0.3, 0.026, 2);
  const blueTrimGeo = createChamferedBoxGeo(0.2, archTopY - 0.55, 0.1, 0.012, 2);
  for (const side of [-1, 1]) {
    const base = new THREE.Mesh(baseGeo, mats.chassisFrameBlack);
    base.position.set(side * spanHalf, 0.03, 0);
    group.add(base);

    const col = new THREE.Mesh(uprightGeo, mats.conduitGalvanized);
    col.position.set(side * spanHalf, archTopY * 0.5, 0);
    col.castShadow = true;
    group.add(col);

    const accent = new THREE.Mesh(blueTrimGeo, mats.industrialBlue);
    accent.position.set(side * spanHalf, archTopY * 0.5 + 0.06, 0);
    group.add(accent);
  }

  // Overhead chamfered metrology gantry cross-beam + status LED strip
  const header = new THREE.Mesh(
    createChamferedBoxGeo(spanHalf * 2 + 0.2, 0.24, 0.34, 0.028, 2),
    mats.structuralSteel,
  );
  header.position.set(0, archTopY + 0.05, 0);
  header.castShadow = true;
  group.add(header);

  const statusBar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.06, 0.05), mats.andonGreenMat);
  statusBar.position.set(0, archTopY + 0.05, 0.18);
  group.add(statusBar);

  // 6 Angled Dual-Lens Optical Laser Line-Scan Camera Pods (2 per upright + 2 overhead aimed at hood/roof)
  const podBodyGeo = createChamferedBoxGeo(0.24, 0.22, 0.32, 0.025, 2);
  const lensBezelGeo = new THREE.CylinderGeometry(0.052, 0.058, 0.06, 12);
  const emitterGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.03, 12);

  const podSpecs: Array<[number, number, number, number]> = [
    [-spanHalf + 0.18, 1.35, 0, -Math.PI * 0.5],
    [-spanHalf + 0.18, 2.65, 0.32, -Math.PI * 0.5],
    [spanHalf - 0.18, 1.35, 0, Math.PI * 0.5],
    [spanHalf - 0.18, 2.65, -0.32, Math.PI * 0.5],
    [-1.15, archTopY - 0.14, 0.22, 0],
    [1.15, archTopY - 0.14, -0.22, 0],
  ];
  for (const [px, py, tiltZ, rotY] of podSpecs) {
    const pod = new THREE.Group();
    pod.position.set(px, py, 0);
    if (rotY !== 0) {
      pod.rotation.z = tiltZ;
      const body = new THREE.Mesh(podBodyGeo, mats.chassisFrameBlack);
      pod.add(body);
      const inward = px < 0 ? 1 : -1;
      for (const lz of [-0.07, 0.07]) {
        const bezel = new THREE.Mesh(lensBezelGeo, mats.chromeHardware);
        bezel.rotation.z = Math.PI * 0.5;
        bezel.position.set(inward * 0.13, 0, lz);
        pod.add(bezel);
        const glow = new THREE.Mesh(emitterGeo, mats.andonGreenMat);
        glow.rotation.z = Math.PI * 0.5;
        glow.position.set(inward * 0.16, 0, lz);
        pod.add(glow);
      }
    } else {
      pod.rotation.z = tiltZ;
      const body = new THREE.Mesh(podBodyGeo, mats.chassisFrameBlack);
      pod.add(body);
      for (const lx of [-0.06, 0.06]) {
        const bezel = new THREE.Mesh(lensBezelGeo, mats.chromeHardware);
        bezel.position.set(lx, -0.12, 0);
        pod.add(bezel);
        const glow = new THREE.Mesh(emitterGeo, mats.andonGreenMat);
        glow.position.set(lx, -0.15, 0);
        pod.add(glow);
      }
    }
    group.add(pod);
  }

  // Subtle green optical laser line-scan curtains projecting inward & downward toward truck panels
  const sideLaserCurtainGeo = new THREE.PlaneGeometry(1.75, 2.25);
  for (const side of [-1, 1]) {
    const curtain = new THREE.Mesh(sideLaserCurtainGeo, mats.laserScanSheetMat);
    curtain.position.set(side * (spanHalf - 0.85), 1.95, 0);
    curtain.rotation.z = side * 0.42;
    curtain.renderOrder = 4;
    group.add(curtain);
  }
  const topLaserCurtain = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.55), mats.laserScanSheetMat);
  topLaserCurtain.position.set(0, archTopY - 0.72, 0);
  topLaserCurtain.rotation.x = 0.24;
  topLaserCurtain.renderOrder = 4;
  group.add(topLaserCurtain);

  // Backlit "OPTICAL LASER METROLOGY" header trim fascia on gantry beam
  const metroTrim = new THREE.Mesh(createChamferedBoxGeo(2.85, 0.14, 0.06, 0.012, 2), mats.industrialBlue);
  metroTrim.position.set(0, archTopY + 0.22, 0.16);
  group.add(metroTrim);
  const metroLabel = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 0.095), mats.kanbanLabelMat);
  metroLabel.position.set(0, archTopY + 0.22, 0.194);
  group.add(metroLabel);

  return group;
}

/**
 * Quality Light Tunnel Left-Wall Paint-Defect Polish & Ultrasonic Inspection Workbench
 * with rotary DA polisher, compound bottles, microfiber cloths & articulated LED magnifier arm.
 */
export function buildTunnelPaintAuditBench(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  // Powder-coated industrial steel workstation cabinet (1.65m W x 0.96m H x 0.58m D)
  const body = new THREE.Mesh(createChamferedBoxGeo(1.65, 0.88, 0.56, 0.025, 2), mats.industrialBlue);
  body.position.set(0, 0.48, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const plinth = new THREE.Mesh(createChamferedBoxGeo(1.58, 0.08, 0.5, 0.012, 2), mats.chassisFrameBlack);
  plinth.position.set(0, 0.04, 0);
  group.add(plinth);

  const topMat = new THREE.Mesh(createChamferedBoxGeo(1.7, 0.055, 0.62, 0.015, 2), mats.chromeHardware);
  topMat.position.set(0, 0.945, 0);
  topMat.receiveShadow = true;
  group.add(topMat);

  // Recessed drawer faces with brushed aluminum pulls
  for (let d = 0; d < 3; d++) {
    const dy = 0.24 + d * 0.24;
    const pull = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.024, 0.03), mats.chromeHardware);
    pull.position.set(-0.36, dy, 0.295);
    group.add(pull);
  }
  // Right-side lockable cabinet door & handle
  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.18, 0.03), mats.chromeHardware);
  doorHandle.position.set(0.18, 0.52, 0.295);
  group.add(doorHandle);

  // Rotary Dual-Action Paint Buffer Polisher resting on foam pad + polish bottles + microfiber stack
  const bufferPad = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.045, 16), mats.safetyYellow);
  bufferPad.position.set(-0.48, 0.995, 0.04);
  group.add(bufferPad);
  const bufferHead = new THREE.Mesh(createChamferedBoxGeo(0.28, 0.11, 0.12, 0.022, 2), mats.toolChestRed);
  bufferHead.position.set(-0.42, 1.07, 0.04);
  group.add(bufferHead);

  for (const [bx, colMat] of [
    [0.08, mats.truckPaintWhite],
    [0.2, mats.truckPaintBlue],
    [0.32, mats.safetyYellow],
  ] as const) {
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.22, 12), colMat);
    bottle.position.set(bx, 1.08, -0.06);
    group.add(bottle);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.055, 10), mats.chassisFrameBlack);
    cap.position.set(bx, 1.21, -0.06);
    group.add(cap);
  }

  // Folded microfiber inspection cloth stack
  for (let m = 0; m < 3; m++) {
    const cloth = new THREE.Mesh(
      createChamferedBoxGeo(0.24, 0.032, 0.22, 0.01, 2),
      m === 1 ? mats.industrialBlue : mats.safetyYellow,
    );
    cloth.position.set(0.56, 0.99 + m * 0.032, 0.05);
    cloth.rotation.y = m * 0.08;
    group.add(cloth);
  }

  // Articulated counterbalanced LED paint-inspection task lamp mounted at rear corner
  const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.68, 10), mats.structuralSteel);
  lampPost.position.set(-0.68, 1.31, -0.2);
  group.add(lampPost);
  const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.56, 8), mats.chromeHardware);
  lampArm.position.set(-0.48, 1.72, -0.04);
  lampArm.rotation.z = -0.78;
  lampArm.rotation.x = 0.42;
  group.add(lampArm);
  const lampHead = new THREE.Mesh(createChamferedBoxGeo(0.32, 0.06, 0.16, 0.018, 2), mats.chassisFrameBlack);
  lampHead.position.set(-0.26, 1.88, 0.1);
  lampHead.rotation.x = 0.28;
  group.add(lampHead);
  const lampLens = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.11), mats.qualityTunnelLedMat);
  lampLens.rotation.x = Math.PI * 0.5 + 0.28;
  lampLens.position.set(-0.26, 1.845, 0.11);
  group.add(lampLens);

  return group;
}

/**
 * Recessed Industrial Steel Underbody Inspection Pit Grate & Twin Up-Lighting Strips
 * centered flush on the skillet deck inside the Quality Light Tunnel.
 */
export function buildTunnelUnderbodyInspectionPit(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const pitW = 1.66;
  const pitLen = 7.4;

  // Dark recessed underbody pit frame + heavy galvanized bar-grating inlay
  const pitFrame = new THREE.Mesh(createChamferedBoxGeo(pitW + 0.22, 0.022, pitLen + 0.22, 0.008, 2), mats.safetyYellow);
  pitFrame.position.set(0, 0.011, 0);
  group.add(pitFrame);

  const grate = new THREE.Mesh(new THREE.PlaneGeometry(pitW, pitLen), mats.floorGrateMat);
  grate.rotation.x = -Math.PI * 0.5;
  grate.position.set(0, 0.024, 0);
  group.add(grate);

  // Twin recessed angled underbody inspection LED uplight strips illuminating F-150 frame rails from below
  for (const sx of [-0.64, 0.64]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.016, pitLen - 0.6), mats.qualityTunnelLedMat);
    strip.position.set(sx, 0.022, 0);
    group.add(strip);
  }

  return group;
}

/**
 * Robotic Glass-Cell Stereo Machine-Vision Calibration Camera Pedestal with Dual Ring-LED Illuminators.
 */
export function buildRoboticsVisionCameraRig(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  // Heavy bolted cast-steel baseplate + safety-yellow tubular mast + junction enclosure
  const base = new THREE.Mesh(createChamferedBoxGeo(0.48, 0.05, 0.48, 0.012, 2), mats.chassisFrameBlack);
  base.position.y = 0.025;
  group.add(base);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 2.38, 12), mats.safetyYellow);
  mast.position.y = 1.24;
  mast.castShadow = true;
  group.add(mast);

  const jBox = new THREE.Mesh(createChamferedBoxGeo(0.24, 0.34, 0.18, 0.02, 2), mats.plcCabinetGray);
  jBox.position.set(0, 1.35, -0.11);
  group.add(jBox);

  // Crossbar T-mount carrying twin stereo machine-vision cameras with blue/cyan LED ring lights
  const tBar = new THREE.Mesh(createChamferedBoxGeo(0.76, 0.08, 0.09, 0.016, 2), mats.structuralSteel);
  tBar.position.set(0, 2.42, 0);
  group.add(tBar);

  const camBodyGeo = createChamferedBoxGeo(0.14, 0.12, 0.22, 0.018, 2);
  const ringLightGeo = new THREE.TorusGeometry(0.056, 0.014, 8, 16);
  const lensGeo = new THREE.CylinderGeometry(0.036, 0.04, 0.07, 12);
  lensGeo.rotateX(Math.PI * 0.5);
  for (const cx of [-0.28, 0.28]) {
    const cam = new THREE.Group();
    cam.position.set(cx, 2.46, 0.05);
    cam.rotation.x = 0.22;
    cam.add(new THREE.Mesh(camBodyGeo, mats.chassisFrameBlack));
    const lens = new THREE.Mesh(lensGeo, mats.chromeHardware);
    lens.position.set(0, 0, 0.13);
    cam.add(lens);
    const ring = new THREE.Mesh(ringLightGeo, mats.andonGreenMat);
    ring.position.set(0, 0, 0.165);
    cam.add(ring);
    group.add(cam);
  }

  return group;
}

/**
 * Industrial Tubular-Frame Weld-Cell Spark Shield Polycarbonate Curtain Screen.
 */
export function buildWeldSparkShieldScreen(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const w = 2.6;
  const h = 2.15;

  // Welded steel frame uprights + flanged feet + crossbars
  for (const sx of [-w * 0.5, w * 0.5]) {
    const foot = new THREE.Mesh(createChamferedBoxGeo(0.12, 0.05, 0.58, 0.012, 2), mats.chassisFrameBlack);
    foot.position.set(sx, 0.025, 0);
    group.add(foot);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, h, 10), mats.chassisFrameBlack);
    post.position.set(sx, h * 0.5 + 0.04, 0);
    post.castShadow = true;
    group.add(post);
  }
  for (const ry of [0.22, h + 0.02]) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, w, 10), mats.chassisFrameBlack);
    bar.rotation.z = Math.PI * 0.5;
    bar.position.set(0, ry, 0);
    group.add(bar);
  }

  // Translucent industrial polycarbonate safety shield pane + top amber weld-caution header strip
  const pane = new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, h - 0.42, 0.025), mats.controlRoomGlass);
  pane.position.set(0, 1.06, 0);
  group.add(pane);

  const headerBand = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.22, 0.036), mats.pneumaticOrange);
  headerBand.position.set(0, h - 0.14, 0);
  group.add(headerBand);

  const placard = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.22), mats.warningPlacardMat);
  placard.position.set(0, 1.48, 0.02);
  group.add(placard);

  return group;
}

/**
 * Heavy Corrugated Robotic Floor Dress-Pack Umbilical Conduit & Yellow/Black Floor Cable Protector Ramp
 * routing smoothly from a line-side PLC cabinet into an articulated robot pedestal.
 */
export function buildRobotDressPackUmbilical(
  mats: FordPlantMaterials,
  startX: number,
  startZ: number,
  endX: number,
  endZ: number,
  name: string,
): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const midX = (startX + endX) * 0.5;
  const midZ = (startZ + endZ) * 0.5;

  const powerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(startX, 0.48, startZ),
    new THREE.Vector3(startX + (endX - startX) * 0.22, 0.09, startZ + (endZ - startZ) * 0.25),
    new THREE.Vector3(midX, 0.08, midZ),
    new THREE.Vector3(endX - (endX - startX) * 0.16, 0.14, endZ - (endZ - startZ) * 0.12),
    new THREE.Vector3(endX, 0.62, endZ),
  ]);
  const mainTube = new THREE.Mesh(new THREE.TubeGeometry(powerCurve, 18, 0.058, 8, false), mats.chassisFrameBlack);
  group.add(mainTube);

  const airCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(startX, 0.42, startZ + 0.12),
    new THREE.Vector3(midX, 0.07, midZ + 0.12),
    new THREE.Vector3(endX, 0.56, endZ + 0.1),
  ]);
  const airTube = new THREE.Mesh(new THREE.TubeGeometry(airCurve, 14, 0.028, 6, false), mats.pneumaticOrange);
  group.add(airTube);

  // Heavy-duty OSHA yellow/black floor cable crossover protector ramp at midpoint
  const len = Math.hypot(endX - startX, endZ - startZ);
  const rampLen = Math.min(1.6, len * 0.52);
  const ramp = new THREE.Mesh(createSlopedCurbGeo(0.36, 0.075, rampLen), mats.safetyYellow);
  ramp.position.set(midX, 0.038, midZ);
  ramp.rotation.y = Math.atan2(endX - startX, endZ - startZ);
  group.add(ramp);

  return group;
}

/**
 * 5.2m Industrial 6-Blade HVLS ("Big Ass Fan" style) Overhead Warehouse Circulation Fan
 * with extruded anodized aluminum airfoil blades & safety-yellow aerodynamic winglets.
 */
export function buildHvlsCeilingFan(mats: FordPlantMaterials, diameter: number, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const bladeLen = diameter * 0.5 - 0.38;

  // Truss mounting yoke + vertical downrod + safety guy-wires + cylindrical AC gearbox hub
  const mountPlate = new THREE.Mesh(createChamferedBoxGeo(0.46, 0.08, 0.46, 0.015, 2), mats.structuralSteel);
  mountPlate.position.y = 1.62;
  group.add(mountPlate);

  const downrod = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 1.56, 12), mats.structuralSteel);
  downrod.position.y = 0.84;
  group.add(downrod);

  const motorHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.46, 18), mats.chassisFrameBlack);
  motorHousing.position.y = 0.08;
  motorHousing.castShadow = true;
  group.add(motorHousing);

  const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.14, 18), mats.safetyYellow);
  hubCap.position.y = -0.14;
  group.add(hubCap);

  // 6 Pitched Extruded Airfoil Blades with Yellow Winglets
  const bladeGeo = createChamferedBoxGeo(bladeLen, 0.036, 0.24, 0.01, 2);
  const wingletGeo = createChamferedBoxGeo(0.22, 0.12, 0.26, 0.016, 2);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const arm = new THREE.Group();
    arm.rotation.y = ang;

    const blade = new THREE.Mesh(bladeGeo, mats.conduitGalvanized);
    blade.position.set(0.34 + bladeLen * 0.5, -0.08, 0);
    blade.rotation.x = 0.14;
    blade.castShadow = false;
    arm.add(blade);

    const tip = new THREE.Mesh(wingletGeo, mats.safetyYellow);
    tip.position.set(0.36 + bladeLen, -0.04, 0);
    tip.rotation.z = 0.32;
    arm.add(tip);

    group.add(arm);
  }

  return group;
}

/**
 * Suspended Slim-Profile Assembly Station Takt-Time Gate Arch spanning between existing festoon rails
 * (Y = 5.25m clear overhead) with dual backlit status beacons, station number fins & pneumatic balancer reels.
 */
export function buildStationTaktHeaderArch(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const spanW = 6.72; // Links festoon rails at lineX ± 3.35 cleanly

  // Extruded steel cross-beam I-girder + chamfered Ford Blue architectural fascia panel
  const beam = new THREE.Mesh(createIBeamGeo(0.18, 0.24, spanW), mats.structuralSteel);
  beam.rotation.y = Math.PI * 0.5;
  beam.castShadow = true;
  group.add(beam);

  const fascia = new THREE.Mesh(createChamferedBoxGeo(4.8, 0.38, 0.14, 0.022, 2), mats.industrialBlue);
  fascia.position.set(0, 0.08, 0.14);
  group.add(fascia);

  // Twin backlit LED Takt-Time status strips (front & back) + flanking amber/green stack lamps
  const ledFaceF = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.24), mats.oeeMonitorMat);
  ledFaceF.position.set(0, 0.08, 0.22);
  group.add(ledFaceF);
  const ledFaceB = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.24), mats.oeeMonitorMat);
  ledFaceB.rotation.y = Math.PI;
  ledFaceB.position.set(0, 0.08, -0.14);
  group.add(ledFaceB);

  for (const sx of [-2.85, 2.85]) {
    const fin = new THREE.Mesh(createChamferedBoxGeo(0.28, 0.52, 0.22, 0.025, 2), mats.safetyYellow);
    fin.position.set(sx, 0.04, 0);
    group.add(fin);
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.16, 12), mats.andonGreenMat);
    beacon.position.set(sx, 0.36, 0);
    group.add(beacon);
    // Suspended zero-gravity spiral spring balancer + DC electric precision assembly nutrunner hanging below beam
    const toolDrop = buildSuspendedDcNutrunner(mats);
    toolDrop.position.set(sx * 0.85, -0.14, 0);
    toolDrop.rotation.y = sx < 0 ? Math.PI * 0.35 : -Math.PI * 0.35;
    group.add(toolDrop);
  }

  return group;
}

/**
 * Museum-Grade Brushed Stainless Ford Rouge Factory Tour Observation Binoculars
 * mounted cleanly on the Catwalk Promenade overlooking the assembly hall.
 */
export function buildCatwalkViewingBinoculars(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  // Lathed stainless pedestal column + circular deck flange
  const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.04, 18), mats.chassisFrameBlack);
  flange.position.y = 0.02;
  group.add(flange);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.072, 1.24, 16), mats.chromeHardware);
  post.position.y = 0.64;
  post.castShadow = true;
  group.add(post);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.076, 0.12, 14), mats.industrialBlue);
  collar.position.y = 1.26;
  group.add(collar);

  // Twin tapered brushed-chrome optical viewing barrels tilted slightly downward toward the skillet floor
  const head = new THREE.Group();
  head.position.set(0, 1.38, 0);
  head.rotation.x = 0.24;

  const bridge = new THREE.Mesh(createChamferedBoxGeo(0.24, 0.1, 0.16, 0.02, 2), mats.chassisFrameBlack);
  head.add(bridge);

  const barrelGeo = new THREE.CylinderGeometry(0.056, 0.04, 0.34, 16);
  barrelGeo.rotateX(Math.PI * 0.5);
  const eyeCupGeo = new THREE.CylinderGeometry(0.032, 0.034, 0.06, 12);
  eyeCupGeo.rotateX(Math.PI * 0.5);
  for (const bx of [-0.078, 0.078]) {
    const barrel = new THREE.Mesh(barrelGeo, mats.chromeHardware);
    barrel.position.set(bx, 0.02, 0.06);
    head.add(barrel);
    const eye = new THREE.Mesh(eyeCupGeo, mats.tireRubber);
    eye.position.set(bx, 0.02, -0.14);
    head.add(eye);
  }
  group.add(head);

  return group;
}

/**
 * Architectural Oak-Slat & Dark Powder-Coated Steel Ford Rouge Tour Gallery Bench
 * with companion stainless dual-stream waste/recycling receptacle.
 */
export function buildCatwalkTourBench(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const benchW = 2.25;
  // Warm slatted hardwood seat & angled backrest
  for (let s = 0; s < 4; s++) {
    const slat = new THREE.Mesh(createChamferedBoxGeo(benchW, 0.042, 0.11, 0.01, 2), mats.palletWoodMat);
    slat.position.set(0, 0.46, -0.18 + s * 0.125);
    slat.castShadow = true;
    slat.receiveShadow = true;
    group.add(slat);
  }
  for (let b = 0; b < 3; b++) {
    const backSlat = new THREE.Mesh(createChamferedBoxGeo(benchW, 0.09, 0.038, 0.01, 2), mats.palletWoodMat);
    backSlat.position.set(0, 0.62 + b * 0.115, -0.27 - b * 0.02);
    backSlat.rotation.x = -0.16;
    backSlat.castShadow = true;
    group.add(backSlat);
  }

  // Sculpted steel cantilever side frames & armrests
  for (const lx of [-0.95, 0.95]) {
    const leg = new THREE.Mesh(createChamferedBoxGeo(0.08, 0.46, 0.5, 0.015, 2), mats.structuralSteel);
    leg.position.set(lx, 0.23, 0);
    group.add(leg);
    const arm = new THREE.Mesh(createChamferedBoxGeo(0.065, 0.055, 0.48, 0.012, 2), mats.chromeHardware);
    arm.position.set(lx, 0.65, -0.02);
    group.add(arm);
    const backPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.06), mats.structuralSteel);
    backPost.position.set(lx, 0.7, -0.26);
    backPost.rotation.x = -0.16;
    group.add(backPost);
  }

  // Brushed stainless gallery waste/recycling bin beside bench
  const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.82, 16), mats.chromeHardware);
  bin.position.set(1.58, 0.41, -0.05);
  bin.castShadow = true;
  group.add(bin);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.06, 16), mats.industrialBlue);
  lid.position.set(1.58, 0.84, -0.05);
  group.add(lid);

  return group;
}

/**
 * Architectural Freestanding Ford Rouge Living-Roof & F-150 Heritage Display Vitrine
 * for the East Factory Tour Mezzanine Gallery.
 */
export function buildCatwalkHeritageDisplay(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  // Dark steel architectural plinth & glowing graphic display backwall
  const base = new THREE.Mesh(createChamferedBoxGeo(2.4, 0.92, 0.95, 0.035, 2), mats.structuralSteel);
  base.position.set(0, 0.46, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const blueInlay = new THREE.Mesh(createChamferedBoxGeo(2.12, 0.56, 0.04, 0.012, 2), mats.industrialBlue);
  blueInlay.position.set(0, 0.48, 0.48);
  group.add(blueInlay);

  // Miniature Dearborn Living Sedum Roof cutaway diorama tray encased under museum glass vitrine
  const sedumTray = new THREE.Mesh(createChamferedBoxGeo(1.96, 0.14, 0.68, 0.02, 2), mats.livingRoof);
  sedumTray.position.set(0, 0.98, 0);
  group.add(sedumTray);

  const glassCase = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.86, 0.82), mats.controlRoomGlass);
  glassCase.position.set(0, 1.35, 0);
  group.add(glassCase);

  const topFrame = new THREE.Mesh(createChamferedBoxGeo(2.24, 0.08, 0.88, 0.018, 2), mats.chassisFrameBlack);
  topFrame.position.set(0, 1.8, 0);
  group.add(topFrame);

  // Backlit interpretive story header mounted behind vitrine
  const backTower = new THREE.Mesh(createChamferedBoxGeo(2.26, 2.38, 0.16, 0.025, 2), mats.chassisFrameBlack);
  backTower.position.set(0, 1.19, -0.46);
  backTower.castShadow = true;
  group.add(backTower);

  const storyPanel = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 0.92), mats.tourKioskMat);
  storyPanel.position.set(0, 1.84, -0.37);
  group.add(storyPanel);

  return group;
}

/**
 * Column-Mounted Yellow Enclosed Retractable Compressed-Air Hose Reel & Dual Pressure Regulator Manifold.
 */
export function buildColumnAirHoseReelStation(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  // Steel backing plate + enclosed yellow retractable hose reel drum
  const plate = new THREE.Mesh(createChamferedBoxGeo(0.48, 0.88, 0.05, 0.012, 2), mats.structuralSteel);
  plate.position.set(0, 1.85, 0.025);
  group.add(plate);

  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.18, 16), mats.safetyYellow);
  drum.rotation.z = Math.PI * 0.5;
  drum.position.set(0, 2.02, 0.16);
  drum.castShadow = true;
  group.add(drum);

  // Dual FRL (Filter-Regulator-Lubricator) manifold + circular pressure dial + quick-connect coupler
  const manifold = new THREE.Mesh(createChamferedBoxGeo(0.28, 0.12, 0.1, 0.015, 2), mats.chromeHardware);
  manifold.position.set(0, 1.62, 0.1);
  group.add(manifold);

  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.035, 14), mats.pressureGaugeMat);
  gauge.rotation.x = Math.PI * 0.5;
  gauge.position.set(0, 1.72, 0.14);
  group.add(gauge);

  const whipCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, 1.56, 0.12),
    new THREE.Vector3(0.16, 1.32, 0.2),
    new THREE.Vector3(0.06, 1.15, 0.16),
    new THREE.Vector3(-0.08, 1.38, 0.18),
  ]);
  const whip = new THREE.Mesh(new THREE.TubeGeometry(whipCurve, 12, 0.016, 6, false), mats.pneumaticBlue);
  group.add(whip);

  return group;
}

/**
 * Wall-Mounted Red Industrial Fire-Hose Cabinet & Optional Illuminated Green LED "EXIT" Bulkhead Sign.
 */
export function buildWallFireHoseCabinetAndExit(
  mats: FordPlantMaterials,
  includeExitSign: boolean,
  name: string,
): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  // Recessed red steel fire-hose cabinet (Y = 0.95..1.95m) with glass pane & chrome latch
  const cab = new THREE.Mesh(createChamferedBoxGeo(0.76, 0.96, 0.24, 0.022, 2), mats.firePipeRed);
  cab.position.set(0, 1.48, 0.12);
  cab.castShadow = true;
  group.add(cab);

  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 0.03), mats.controlRoomGlass);
  glass.position.set(0, 1.5, 0.235);
  group.add(glass);

  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.04), mats.chromeHardware);
  latch.position.set(0.3, 1.48, 0.25);
  group.add(latch);

  const hoseCoil = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 8, 16), mats.truckPaintWhite);
  hoseCoil.position.set(0, 1.48, 0.18);
  group.add(hoseCoil);

  if (includeExitSign) {
    const exitBox = new THREE.Mesh(createChamferedBoxGeo(0.68, 0.28, 0.12, 0.016, 2), mats.chassisFrameBlack);
    exitBox.position.set(0, 3.25, 0.08);
    group.add(exitBox);
    const exitFace = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.2), mats.andonGreenMat);
    exitFace.position.set(0, 3.25, 0.145);
    group.add(exitFace);
  }

  return group;
}

/**
 * Ergonomic Steel-and-Rubber Moving Skillet Wheel-Positioning Cradle Set & End Hazard Bevel Ramps
 * grounding active F-150 stations cleanly onto the oak-slat assembly conveyor.
 */
export function buildSkilletWheelCradleSet(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const chockGeo = createSlopedCurbGeo(0.34, 0.075, 0.48);
  for (const wx of [-0.94, 0.94]) {
    for (const wz of [-2.28, 2.28]) {
      const chock = new THREE.Mesh(chockGeo, mats.safetyYellow);
      chock.position.set(wx, 0.038, wz);
      chock.rotation.y = Math.PI * 0.5;
      group.add(chock);
    }
    // Recessed steel floor scissor-lift inspection plate beside wheel track
    const plate = new THREE.Mesh(createChamferedBoxGeo(0.28, 0.018, 4.9, 0.006, 1), mats.diamondPlate);
    plate.position.set(wx * 1.48, 0.01, 0);
    group.add(plate);
  }

  return group;
}

/**
 * Center-spine aisle guardrail island with Kanban barcode check-in pedestal, illuminated station zone pylon,
 * domed corner bollards & convex overhead aisle safety mirror (strictly clear of AGV lane & skillets).
 */
export function buildCenterSpineStationIsland(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  // Heavy beveled black floor curb pad (0.56m W x 1.95m D)
  const pad = new THREE.Mesh(createChamferedBoxGeo(0.56, 0.05, 1.95, 0.015, 2), mats.chassisFrameBlack);
  pad.position.set(0, 0.025, 0);
  pad.receiveShadow = true;
  group.add(pad);

  // Corner OSHA yellow tubular safety bollards & horizontal guardrail loops
  const postGeo = new THREE.CylinderGeometry(0.044, 0.048, 1.04, 10);
  const capGeo = new THREE.SphereGeometry(0.048, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5);
  for (const bz of [-0.82, 0.82]) {
    for (const bx of [-0.2, 0.2]) {
      const post = new THREE.Mesh(postGeo, mats.safetyYellow);
      post.position.set(bx, 0.55, bz);
      post.castShadow = true;
      group.add(post);
      const cap = new THREE.Mesh(capGeo, mats.chassisFrameBlack);
      cap.position.set(bx, 1.07, bz);
      group.add(cap);
    }
    const crossRail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.4, 8), mats.safetyYellow);
    crossRail.rotation.z = Math.PI * 0.5;
    crossRail.position.set(0, 0.94, bz);
    group.add(crossRail);
  }
  const sideRailGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.64, 8);
  sideRailGeo.rotateX(Math.PI * 0.5);
  for (const bx of [-0.2, 0.2]) {
    for (const ry of [0.54, 0.94]) {
      const rail = new THREE.Mesh(sideRailGeo, mats.safetyYellow);
      rail.position.set(bx, ry, 0);
      group.add(rail);
    }
  }

  // Ford Blue Kanban terminal & illuminated zone pylon mast + convex intersection safety mirror
  const kioskStand = new THREE.Mesh(createChamferedBoxGeo(0.28, 1.24, 0.34, 0.02, 2), mats.industrialBlue);
  kioskStand.position.set(0, 0.65, 0.24);
  kioskStand.castShadow = true;
  group.add(kioskStand);

  const screenBezel = new THREE.Mesh(createChamferedBoxGeo(0.32, 0.28, 0.42, 0.018, 2), mats.chassisFrameBlack);
  screenBezel.position.set(0, 1.32, 0.24);
  screenBezel.rotation.x = 0.45;
  group.add(screenBezel);

  const screenFace = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.34), mats.oeeMonitorMat);
  screenFace.rotation.x = -Math.PI * 0.5 + 0.45;
  screenFace.position.set(0, 1.44, 0.28);
  group.add(screenFace);

  const pylonMast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 2.38, 12), mats.structuralSteel);
  pylonMast.position.set(0, 1.22, -0.34);
  pylonMast.castShadow = true;
  group.add(pylonMast);

  const pylonCube = new THREE.Mesh(createChamferedBoxGeo(0.26, 0.34, 0.26, 0.02, 2), mats.industrialBlue);
  pylonCube.position.set(0, 2.15, -0.34);
  group.add(pylonCube);
  const beaconDome = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.14, 12), mats.andonGreenMat);
  beaconDome.position.set(0, 2.39, -0.34);
  group.add(beaconDome);

  // Brushed-chrome wide-angle convex AGV intersection mirror angled toward center corridor
  const mirrorArm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 8), mats.chromeHardware);
  mirrorArm.rotation.z = Math.PI * 0.5;
  mirrorArm.position.set(0.14, 2.34, -0.34);
  group.add(mirrorArm);
  const mirrorRim = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 16), mats.safetyYellow);
  mirrorRim.rotation.z = Math.PI * 0.5;
  mirrorRim.rotation.y = 0.25;
  mirrorRim.position.set(0.26, 2.34, -0.34);
  group.add(mirrorRim);
  const mirrorGlass = new THREE.Mesh(new THREE.SphereGeometry(0.185, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.chromeHardware);
  mirrorGlass.rotation.z = -Math.PI * 0.5;
  mirrorGlass.rotation.y = 0.25;
  mirrorGlass.scale.set(1, 0.35, 1);
  mirrorGlass.position.set(0.28, 2.34, -0.34);
  group.add(mirrorGlass);

  return group;
}

/**
 * Architectural North Wall Focal KPI & Zero-Defect Quality Marquee positioned above the center fire-hose / exit bulkhead
 * (Y = 4.4..6.2m, clear of WallFireCabinet_NorthCenter at X=0, Y=0.95..3.45).
 */
export function buildNorthFocalWallMarquee(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  // Flanking full-height structural steel vertical architectural pilasters framing central KPI bay
  for (const px of [-2.45, 2.45]) {
    const pilaster = new THREE.Mesh(createIBeamGeo(0.28, 0.32, 10.6), mats.structuralSteel);
    pilaster.rotation.x = Math.PI * 0.5;
    pilaster.position.set(px, 5.3, 0.14);
    pilaster.castShadow = true;
    group.add(pilaster);
  }

  // Chamfered steel header cabinet + Ford Blue fascia border + dual glowing OEE/KPI & Rouge Portal telemetry boards
  const headerCab = new THREE.Mesh(createChamferedBoxGeo(5.36, 1.56, 0.28, 0.036, 2), mats.chassisFrameBlack);
  headerCab.position.set(0, 5.35, 0.16);
  headerCab.castShadow = true;
  group.add(headerCab);

  const blueTrim = new THREE.Mesh(createChamferedBoxGeo(5.16, 1.38, 0.06, 0.018, 2), mats.industrialBlue);
  blueTrim.position.set(0, 5.35, 0.29);
  group.add(blueTrim);

  const kpiFace = new THREE.Mesh(new THREE.PlaneGeometry(4.82, 1.12), mats.andonBoardMat);
  kpiFace.position.set(0, 5.35, 0.328);
  group.add(kpiFace);

  // Twin ANSI green/amber Zero-Defect status beacon pods flanking top corners of header
  for (const bx of [-2.42, 2.42]) {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.22, 12), mats.andonGreenMat);
    pod.position.set(bx, 6.22, 0.16);
    group.add(pod);
  }

  // Fire alarm manual pull station & strobe horn mounted on right pilaster (clear of center fire cabinet)
  const pullBox = new THREE.Mesh(createChamferedBoxGeo(0.18, 0.24, 0.1, 0.015, 2), mats.firePipeRed);
  pullBox.position.set(2.45, 1.48, 0.32);
  group.add(pullBox);
  const strobe = new THREE.Mesh(createChamferedBoxGeo(0.16, 0.22, 0.09, 0.014, 2), mats.firePipeRed);
  strobe.position.set(2.45, 2.42, 0.32);
  group.add(strobe);
  const strobeLens = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.04), mats.highBayLedMat);
  strobeLens.position.set(2.45, 2.46, 0.365);
  group.add(strobeLens);

  return group;
}

/**
 * Heavy Cast-Steel & Hazard-Collared Articulated Robot Riser Plinth (height = 0.32m)
 * elevating assembly & marriage robots for ergonomic cell reach and clear line-side inspection.
 */
export function buildRobotRiserPlinth(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const base = new THREE.Mesh(createChamferedBoxGeo(1.48, 0.08, 1.48, 0.02, 2), mats.chassisFrameBlack);
  base.position.set(0, 0.04, 0);
  base.receiveShadow = true;
  group.add(base);

  const collar = new THREE.Mesh(createChamferedBoxGeo(1.38, 0.14, 1.38, 0.024, 2), mats.safetyYellow);
  collar.position.set(0, 0.15, 0);
  collar.castShadow = true;
  group.add(collar);

  const topDeck = new THREE.Mesh(createChamferedBoxGeo(1.32, 0.1, 1.32, 0.02, 2), mats.structuralSteel);
  topDeck.position.set(0, 0.27, 0);
  topDeck.castShadow = true;
  topDeck.receiveShadow = true;
  group.add(topDeck);

  // Corner anchor bolts + recessed front/back hazard stripe labels
  const boltGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.04, 6);
  for (const bx of [-0.6, 0.6]) {
    for (const bz of [-0.6, 0.6]) {
      const bolt = new THREE.Mesh(boltGeo, mats.chromeHardware);
      bolt.position.set(bx, 0.09, bz);
      group.add(bolt);
    }
  }

  return group;
}

/**
 * Robotics End-of-Arm-Tooling (EOAT) Calibration & Quick-Change Docking Rack placed cleanly inside each cell.
 */
export function buildEoatCalibrationRack(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const base = new THREE.Mesh(createChamferedBoxGeo(0.76, 0.055, 1.68, 0.016, 2), mats.chassisFrameBlack);
  base.position.set(0, 0.028, 0);
  group.add(base);

  for (const uz of [-0.68, 0.68]) {
    const upright = new THREE.Mesh(createChamferedBoxGeo(0.1, 1.48, 0.1, 0.016, 2), mats.safetyYellow);
    upright.position.set(-0.22, 0.78, uz);
    upright.castShadow = true;
    group.add(upright);
  }
  const crossBeam = new THREE.Mesh(createChamferedBoxGeo(0.12, 0.12, 1.54, 0.018, 2), mats.structuralSteel);
  crossBeam.position.set(-0.22, 1.42, 0);
  group.add(crossBeam);

  // Dual docked spare robotic EOAT assemblies (vacuum suction head + servo weld gripper)
  for (const [ez, eMat] of [
    [-0.36, mats.industrialBlue],
    [0.36, mats.pneumaticOrange],
  ] as const) {
    const cradle = new THREE.Mesh(createChamferedBoxGeo(0.36, 0.12, 0.42, 0.018, 2), mats.conduitGalvanized);
    cradle.position.set(0.02, 0.96, ez);
    group.add(cradle);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 14), eMat);
    hub.position.set(0.08, 1.12, ez);
    group.add(hub);
    const jaw = new THREE.Mesh(createChamferedBoxGeo(0.28, 0.08, 0.34, 0.012, 2), mats.chromeHardware);
    jaw.position.set(0.14, 1.24, ez);
    group.add(jaw);
  }

  return group;
}

/**
 * Overhead Galvanized Weld-Cell Fume Extraction Canopy Hood suspended cleanly at Y = 5.65m above Marriage Lift motors.
 */
export function buildMarriageFumeExtractHood(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const skirt = new THREE.Mesh(createChamferedBoxGeo(5.6, 0.42, 4.4, 0.04, 2), mats.conduitGalvanized);
  skirt.position.set(0, 0.21, 0);
  skirt.castShadow = true;
  group.add(skirt);

  const upperPlenum = new THREE.Mesh(createChamferedBoxGeo(3.8, 0.56, 2.8, 0.04, 2), mats.structuralSteel);
  upperPlenum.position.set(0, 0.68, 0);
  group.add(upperPlenum);

  // Twin vertical spiral exhaust riser ducts ascending toward 11.4m roof trusses + 4 steel hanger rods
  for (const dx of [-1.05, 1.05]) {
    const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 4.95, 14), mats.hvacDuct);
    riser.position.set(dx, 3.35, 0);
    group.add(riser);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.14, 14), mats.chassisFrameBlack);
    collar.position.set(dx, 1.02, 0);
    group.add(collar);
  }
  const rodGeo = new THREE.CylinderGeometry(0.022, 0.022, 5.4, 8);
  for (const rx of [-2.4, 2.4]) {
    for (const rz of [-1.85, 1.85]) {
      const rod = new THREE.Mesh(rodGeo, mats.structuralSteel);
      rod.position.set(rx, 3.05, rz);
      group.add(rod);
    }
  }

  return group;
}

/**
 * Suspended Warm Oak-Slat & Matte-Steel Acoustic Ceiling Baffle Array + Gallery Track Spotlights
 * framing the East Rouge Factory Tour Catwalk ceiling (Y = 9.25m, clear of LED light bar & SCADA canopy).
 */
export function buildCatwalkGalleryBaffleCanopy(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const spineGeo = createChamferedBoxGeo(0.14, 0.12, 8.8, 0.02, 2);
  for (const sx of [-0.75, 0.75]) {
    const spine = new THREE.Mesh(spineGeo, mats.structuralSteel);
    spine.position.set(sx, 0.24, 0);
    group.add(spine);
    for (const hz of [-3.6, 0, 3.6]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.1, 8), mats.structuralSteel);
      rod.position.set(sx, 1.32, hz);
      group.add(rod);
    }
  }

  const slatGeo = createChamferedBoxGeo(2.35, 0.24, 0.065, 0.012, 2);
  for (let i = 0; i < 7; i++) {
    const bz = -3.9 + i * 1.3;
    const baffle = new THREE.Mesh(slatGeo, mats.palletWoodMat);
    baffle.position.set(0, 0.08, bz);
    baffle.castShadow = true;
    group.add(baffle);
  }

  // Brushed aluminum architectural gallery track lights illuminating Catwalk promenade
  for (const sz of [-2.6, 0, 2.6]) {
    const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.18, 12), mats.chassisFrameBlack);
    spot.rotation.z = 0.32;
    spot.position.set(-0.92, -0.02, sz);
    group.add(spot);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.048, 12), mats.highBayLedMat);
    lens.rotation.x = Math.PI * 0.5;
    lens.position.set(-0.95, -0.1, sz);
    group.add(lens);
  }

  return group;
}

/**
 * Interactive Ford Rouge Campus & Plant Flow Visitor Map Lectern positioned along the Catwalk Promenade.
 */
export function buildCatwalkVisitorMapLectern(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const base = new THREE.Mesh(createChamferedBoxGeo(1.18, 0.065, 0.66, 0.018, 2), mats.chassisFrameBlack);
  base.position.set(0, 0.032, 0);
  group.add(base);

  for (const lx of [-0.42, 0.42]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.96, 12), mats.chromeHardware);
    leg.position.set(lx, 0.51, 0);
    leg.castShadow = true;
    group.add(leg);
  }

  const hood = new THREE.Mesh(createChamferedBoxGeo(1.26, 0.085, 0.72, 0.02, 2), mats.industrialBlue);
  hood.position.set(0, 1.0, 0.04);
  hood.rotation.x = 0.52;
  hood.castShadow = true;
  group.add(hood);

  const mapFace = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.58), mats.sqdcmBoardMat);
  mapFace.rotation.x = -Math.PI * 0.5 + 0.52;
  mapFace.position.set(0, 1.045, 0.065);
  group.add(mapFace);

  return group;
}
