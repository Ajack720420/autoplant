import * as THREE from 'three';
import { FordPlantMaterials } from './fordPlantMaterials';
import { CampusShrubInstance, CampusTreeInstance } from './fordExteriorCampus';
import { createChamferedBoxGeo, createIBeamGeo } from './fordPlantProps';

function makeWavingFlagGeometry(width: number, height: number, phaseOffset: number): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(width, height, 12, 4);
  // Shift so left edge (hoist) is at X = 0 and flag flies out toward +X
  geo.translate(width * 0.5, 0, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = x / width; // 0 at pole, 1 at trailing fly edge
    const ripple =
      Math.sin(t * Math.PI * 2.4 + phaseOffset) * 0.14 * t +
      Math.sin(t * Math.PI * 4.5 + y * 1.6 + phaseOffset) * 0.045 * t;
    const droop = -0.09 * t * t;
    pos.setY(i, y + droop);
    pos.setZ(i, ripple);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Composite 53ft Freight Dry-Van Trailer + optional Class-8 Aerodynamic Sleeper Tractor Rig.
 * Local orientation: Trailer extends along +X (rear doors at X = -length/2, kingpin nose at X = +length/2,
 * tractor hood pointing toward +X). Pivot at bottom-center of trailer footprint (Y = 0).
 */
export function buildClass8SemiRig(
  mats: FordPlantMaterials,
  opts: {
    name: string;
    includeTractor: boolean;
    livery: 'ford_blue' | 'steel_silver';
    trailerLength?: number;
  },
): THREE.Group {
  const group = new THREE.Group();
  group.name = opts.name;

  const tLen = opts.trailerLength ?? 14.4;
  const tW = 2.58;
  const tH = 2.86;
  const deckY = 1.24;

  // Soft grounded contact shadow beneath trailer (+ tractor if attached)
  const shadowLen = opts.includeTractor ? tLen + 7.2 : tLen + 1.2;
  const shadowOffX = opts.includeTractor ? 3.2 : 0;
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(shadowLen, 3.6), mats.aoCircleMat);
  shadowPlane.rotation.x = -Math.PI * 0.5;
  shadowPlane.position.set(shadowOffX, 0.025, 0);
  group.add(shadowPlane);

  // Shared sculpted bulged heavy semi tire (LatheGeometry) + Alcoa polished alloy wheel hub
  const semiTirePts = [
    new THREE.Vector2(0.275, -0.155),
    new THREE.Vector2(0.38, -0.172),
    new THREE.Vector2(0.495, -0.15),
    new THREE.Vector2(0.515, -0.09),
    new THREE.Vector2(0.518, 0.0),
    new THREE.Vector2(0.515, 0.09),
    new THREE.Vector2(0.495, 0.15),
    new THREE.Vector2(0.38, 0.172),
    new THREE.Vector2(0.275, 0.155),
  ];
  const tireGeo = new THREE.LatheGeometry(semiTirePts, 18);
  tireGeo.rotateX(Math.PI * 0.5);
  const rimGeo = new THREE.CylinderGeometry(0.275, 0.275, 0.32, 16);
  rimGeo.rotateX(Math.PI * 0.5);
  const hubCapGeo = new THREE.CylinderGeometry(0.11, 0.125, 0.37, 12);
  hubCapGeo.rotateX(Math.PI * 0.5);
  const addAxle = (axX: number, dual: boolean) => {
    const axleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, tW - 0.32, 8), mats.chassisFrameBlack);
    axleBar.rotation.x = Math.PI * 0.5;
    axleBar.position.set(axX, 0.51, 0);
    group.add(axleBar);
    const zOffsets = dual ? [-1.12, -0.76, 0.76, 1.12] : [-1.06, 1.06];
    for (const wz of zOffsets) {
      const tire = new THREE.Mesh(tireGeo, mats.tireRubber);
      tire.position.set(axX, 0.51, wz);
      tire.castShadow = true;
      group.add(tire);
      if (Math.abs(wz) > 0.95) {
        const rim = new THREE.Mesh(rimGeo, mats.alloyRim);
        rim.position.set(axX, 0.51, wz);
        group.add(rim);
        const cap = new THREE.Mesh(hubCapGeo, mats.chromeHardware);
        cap.position.set(axX, 0.51, wz);
        group.add(cap);
      }
    }
  };

  // 1. Trailer Box Body (beveled corrugated aluminum shell + Ford Logistics side panels + aero skirts + DOT tape)
  const bodyMat = opts.livery === 'ford_blue' ? mats.corrugatedMetal : mats.hvacDuct;
  const box = new THREE.Mesh(createChamferedBoxGeo(tLen, tH, tW, 0.08, 2), bodyMat);
  box.position.set(0, deckY + tH * 0.5, 0);
  box.castShadow = true;
  box.receiveShadow = true;
  group.add(box);

  // Side livery graphics panels, aerodynamic under-trailer fuel-saver skirts & red/white DOT conspicuity tape
  for (const side of [-1, 1]) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(tLen - 0.5, tH - 0.38), mats.trailerLogisticsMat);
    panel.position.set(0, deckY + tH * 0.5 + 0.04, side * (tW * 0.5 + 0.014));
    if (side < 0) panel.rotation.y = Math.PI;
    group.add(panel);

    // Aerodynamic composite side skirt panel under trailer belly
    const skirt = new THREE.Mesh(createChamferedBoxGeo(7.6, 0.62, 0.06, 0.015, 2), mats.truckPaintWhite);
    skirt.position.set(-0.2, 0.86, side * (tW * 0.5 - 0.04));
    skirt.castShadow = true;
    group.add(skirt);

    // Alternating red/white reflective DOT conspicuity tape along trailer bottom rail
    const tapeCount = 12;
    const segL = (tLen - 0.8) / tapeCount;
    for (let ti = 0; ti < tapeCount; ti++) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(segL - 0.04, 0.065, 0.02),
        ti % 2 === 0 ? mats.firePipeRed : mats.truckPaintWhite,
      );
      strip.position.set(-tLen * 0.5 + 0.4 + (ti + 0.5) * segL, deckY + 0.06, side * (tW * 0.5 + 0.014));
      group.add(strip);
    }

    // Hanging rubber mudflap behind tandem rear wheels
    const mudflap = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.62, 0.68), mats.tireRubber);
    mudflap.position.set(-tLen * 0.5 + 1.15, 0.54, side * 0.94);
    group.add(mudflap);
  }

  // Brushed steel roof rail trim & rear frame surround with dual vertical stainless lock-rods
  const roofCap = new THREE.Mesh(createChamferedBoxGeo(tLen + 0.08, 0.1, tW + 0.08, 0.025, 2), mats.conduitGalvanized);
  roofCap.position.set(0, deckY + tH + 0.03, 0);
  group.add(roofCap);

  // Rear doors + stainless lock-rods + ICC underride bumper + taillights
  const rearX = -tLen * 0.5;
  for (const lz of [-0.42, 0.42]) {
    const lockRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, tH - 0.25, 8), mats.chromeHardware);
    lockRod.position.set(rearX - 0.04, deckY + tH * 0.5, lz);
    group.add(lockRod);
  }
  const iccBar = new THREE.Mesh(createChamferedBoxGeo(0.16, 0.18, tW - 0.2, 0.02, 2), mats.chassisFrameBlack);
  iccBar.position.set(rearX + 0.08, 0.54, 0);
  group.add(iccBar);
  for (const tz of [-0.92, -0.62, 0.62, 0.92]) {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.2), mats.taillightRed);
    tail.position.set(rearX - 0.02, deckY + 0.16, tz);
    group.add(tail);
  }

  // Chassis rails, tandem rear axles & front landing-gear legs
  for (const rz of [-0.55, 0.55]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(tLen - 0.6, 0.24, 0.14), mats.chassisFrameBlack);
    rail.position.set(0, deckY - 0.14, rz);
    group.add(rail);
  }
  addAxle(rearX + 1.85, true);
  addAxle(rearX + 3.25, true);

  // Landing gear legs (extended to ground when detached, tucked slightly when coupled)
  const legH = opts.includeTractor ? 0.68 : 1.12;
  const legY = opts.includeTractor ? deckY - 0.5 : legH * 0.5;
  for (const lz of [-0.72, 0.72]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, legH, 0.16), mats.chassisFrameBlack);
    leg.position.set(tLen * 0.5 - 2.65, legY, lz);
    group.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.32), mats.structuralSteel);
    foot.position.set(tLen * 0.5 - 2.65, legY - legH * 0.5 + 0.03, lz);
    group.add(foot);
  }

  // Amber top corner clearance lamps
  for (const sx of [rearX + 0.2, tLen * 0.5 - 0.2]) {
    for (const sz of [-tW * 0.46, tW * 0.46]) {
      const marker = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.08), mats.andonAmberMat);
      marker.position.set(sx, deckY + tH - 0.12, sz);
      group.add(marker);
    }
  }

  // 2. Optional Sculpted Class-8 Aerodynamic Sleeper Tractor Cab (coupled at front kingpin)
  if (opts.includeTractor) {
    const tractorOriginX = tLen * 0.5 + 0.25;
    const cabPaint = opts.livery === 'ford_blue' ? mats.truckPaintBlue : mats.structuralSteel;

    // Extended chassis frame rails & fifth-wheel deck plate
    for (const rz of [-0.48, 0.48]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.28, 0.14), mats.chassisFrameBlack);
      frame.position.set(tractorOriginX + 2.4, 0.92, rz);
      group.add(frame);
    }
    // Tandem drive axles + front steer axle
    addAxle(tractorOriginX - 0.35, true);
    addAxle(tractorOriginX + 1.05, true);
    addAxle(tractorOriginX + 4.85, false);

    // Coiled red/blue pneumatic gladhand air-brake lines bridging cab back to trailer nose
    for (const [gz, gMat] of [
      [-0.36, mats.firePipeRed],
      [0.36, mats.industrialBlue],
    ] as const) {
      const hoseCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(tractorOriginX + 1.15, 2.05, gz),
        new THREE.Vector3(tractorOriginX + 0.45, 1.48, gz * 0.95),
        new THREE.Vector3(tLen * 0.5 + 0.02, 1.85, gz * 0.85),
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 10, 0.028, 6, false), gMat));
    }

    // Sleeper cab body + extruded sculpted curved aerodynamic roof fairing (no tilted rectangle!)
    const cab = new THREE.Mesh(createChamferedBoxGeo(2.85, 2.25, 2.38, 0.14, 2), cabPaint);
    cab.position.set(tractorOriginX + 2.55, 2.18, 0);
    cab.castShadow = true;
    cab.receiveShadow = true;
    group.add(cab);

    const fairingShape = new THREE.Shape();
    fairingShape.moveTo(0, 0);
    fairingShape.lineTo(2.75, 0);
    fairingShape.quadraticCurveTo(1.75, 0.88, 0.15, 1.06);
    fairingShape.lineTo(0, 1.04);
    fairingShape.closePath();
    const fairingGeo = new THREE.ExtrudeGeometry(fairingShape, {
      depth: 2.12,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.08,
      bevelSegments: 2,
    });
    fairingGeo.translate(-1.38, 0, -1.06);
    const fairing = new THREE.Mesh(fairingGeo, cabPaint);
    fairing.position.set(tractorOriginX + 2.55, 3.18, 0);
    fairing.castShadow = true;
    group.add(fairing);

    // Sculpted extruded aerodynamic sloped Class-8 engine hood + swept front wheel-arch fenders
    const hoodShape = new THREE.Shape();
    hoodShape.moveTo(0, 0);
    hoodShape.lineTo(2.12, 0);
    hoodShape.quadraticCurveTo(2.26, 0.32, 2.14, 0.92);
    hoodShape.quadraticCurveTo(1.45, 1.18, 0, 1.32);
    hoodShape.closePath();
    const hoodGeo = new THREE.ExtrudeGeometry(hoodShape, {
      depth: 1.72,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.08,
      bevelSegments: 2,
    });
    hoodGeo.translate(0, 0, -0.86);
    const hood = new THREE.Mesh(hoodGeo, cabPaint);
    hood.position.set(tractorOriginX + 3.78, 1.04, 0);
    hood.castShadow = true;
    hood.receiveShadow = true;
    group.add(hood);

    // Swept sculpted front fenders wrapping steer tires cleanly
    for (const side of [-1, 1]) {
      const fender = new THREE.Mesh(createChamferedBoxGeo(1.36, 0.62, 0.42, 0.12, 2), cabPaint);
      fender.position.set(tractorOriginX + 4.86, 1.24, side * 1.04);
      fender.castShadow = true;
      group.add(fender);

      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.48, 0.44), mats.tireRubber);
      flap.position.set(tractorOriginX + 4.2, 0.68, side * 1.04);
      group.add(flap);
    }

    // Wrap-around raked windshield + chrome sun visor brow + dual wiper blades + side cab windows
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 2.16), mats.truckGlass);
    windshield.position.set(tractorOriginX + 3.92, 2.56, 0);
    windshield.rotation.z = 0.2;
    group.add(windshield);

    const visor = new THREE.Mesh(createChamferedBoxGeo(0.42, 0.14, 2.34, 0.025, 2), mats.chromeHardware);
    visor.position.set(tractorOriginX + 3.98, 3.04, 0);
    visor.rotation.z = -0.22;
    group.add(visor);

    for (const wz of [-0.52, 0.52]) {
      const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.54, 0.03), mats.chassisFrameBlack);
      wiper.position.set(tractorOriginX + 4.02, 2.42, wz);
      wiper.rotation.x = 0.32;
      wiper.rotation.z = 0.2;
      group.add(wiper);
    }

    // 5 Amber cab roof clearance marker lamps + twin chrome air horns
    for (const mz of [-0.88, -0.44, 0, 0.44, 0.88]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.08), mats.andonAmberMat);
      lamp.position.set(tractorOriginX + 3.85, 3.24, mz);
      group.add(lamp);
    }
    for (const hz of [-0.72, 0.72]) {
      const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.028, 0.52, 10), mats.chromeHardware);
      horn.rotation.z = -Math.PI * 0.5;
      horn.position.set(tractorOriginX + 3.45, 3.32, hz);
      group.add(horn);
    }

    for (const side of [-1, 1]) {
      const sideWin = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.72, 0.08), mats.truckGlass);
      sideWin.position.set(tractorOriginX + 3.16, 2.56, side * 1.18);
      group.add(sideWin);

      // Sleeper berth side porthole window
      const sleeperWin = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.08), mats.truckGlass);
      sleeperWin.position.set(tractorOriginX + 1.82, 2.42, side * 1.18);
      group.add(sleeperWin);

      // Chrome West-Coast wing mirror on tubular bracket + cab entry boarding steps & vertical grab handle
      const mirrorBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.46, 8), mats.chromeHardware);
      mirrorBar.rotation.x = Math.PI * 0.5;
      mirrorBar.position.set(tractorOriginX + 3.68, 2.56, side * 1.36);
      group.add(mirrorBar);
      const mirrorBox = new THREE.Mesh(createChamferedBoxGeo(0.12, 0.48, 0.22, 0.02, 2), mats.chromeHardware);
      mirrorBox.position.set(tractorOriginX + 3.68, 2.52, side * 1.54);
      group.add(mirrorBox);

      const stepBox = new THREE.Mesh(createChamferedBoxGeo(1.08, 0.12, 0.28, 0.02, 2), mats.chromeHardware);
      stepBox.position.set(tractorOriginX + 3.15, 0.64, side * 1.18);
      group.add(stepBox);
      const grabBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.05, 8), mats.chromeHardware);
      grabBar.position.set(tractorOriginX + 2.54, 1.72, side * 1.24);
      group.add(grabBar);
    }

    // Recessed slatted chrome radiator grille + Ford Blue Oval emblem, aero front bumper & twin LED headlamp clusters
    const grilleFrame = new THREE.Mesh(createChamferedBoxGeo(0.14, 1.08, 1.34, 0.035, 2), mats.chromeHardware);
    grilleFrame.position.set(tractorOriginX + 5.9, 1.62, 0);
    group.add(grilleFrame);
    const grilleMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.94, 1.18), mats.chassisFrameBlack);
    grilleMesh.position.set(tractorOriginX + 5.95, 1.62, 0);
    group.add(grilleMesh);
    for (let gy = -0.34; gy <= 0.34; gy += 0.17) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 1.18), mats.chromeHardware);
      slat.position.set(tractorOriginX + 5.98, 1.62 + gy, 0);
      group.add(slat);
    }
    const semiOval = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.14), mats.fordOvalBadgeMat);
    semiOval.rotation.y = Math.PI * 0.5;
    semiOval.position.set(tractorOriginX + 6.02, 1.78, 0);
    group.add(semiOval);

    const bumper = new THREE.Mesh(createChamferedBoxGeo(0.36, 0.44, 2.52, 0.06, 2), mats.chromeHardware);
    bumper.position.set(tractorOriginX + 6.02, 0.78, 0);
    bumper.castShadow = true;
    group.add(bumper);
    for (const hz of [-0.94, 0.94]) {
      const lampHousing = new THREE.Mesh(createChamferedBoxGeo(0.14, 0.28, 0.4, 0.025, 2), mats.truckGlossBlackTrim);
      lampHousing.position.set(tractorOriginX + 5.88, 1.24, hz);
      group.add(lampHousing);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.32), mats.headlampLed);
      lamp.position.set(tractorOriginX + 5.92, 1.24, hz);
      group.add(lamp);
      const fog = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.2), mats.andonAmberMat);
      fog.position.set(tractorOriginX + 6.18, 0.74, hz * 0.85);
      group.add(fog);
    }

    // Twin chrome vertical exhaust stacks with curved turn-out tips & polished saddle fuel tanks with straps
    for (const side of [-1, 1]) {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 2.95, 12), mats.chromeHardware);
      stack.position.set(tractorOriginX + 1.12, 2.7, side * 1.24);
      stack.castShadow = true;
      group.add(stack);

      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.78, 14), mats.chromeHardware);
      tank.rotation.z = Math.PI * 0.5;
      tank.position.set(tractorOriginX + 2.85, 0.78, side * 0.96);
      group.add(tank);
      for (const sx of [-0.55, 0.55]) {
        const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.365, 0.365, 0.08, 14), mats.chassisFrameBlack);
        strap.rotation.z = Math.PI * 0.5;
        strap.position.set(tractorOriginX + 2.85 + sx, 0.78, side * 0.96);
        group.add(strap);
      }
    }
  }

  return group;
}

/**
 * Monumental Triple Flagpole Plaza (US Flag, Michigan State Flag, Ford Royal Blue Banner)
 * on a stepped circular limestone plinth with recessed architectural uplights.
 */
export function buildFlagpolePlaza(mats: FordPlantMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Exterior_FordRouge_FlagpolePlaza';

  // Stepped circular limestone plaza base
  const outerPlinth = new THREE.Mesh(new THREE.CylinderGeometry(4.15, 4.35, 0.24, 32), mats.limestone);
  outerPlinth.position.y = 0.12;
  outerPlinth.receiveShadow = true;
  group.add(outerPlinth);

  const innerRing = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.55, 0.14, 32), mats.plazaGranitePaverMat);
  innerRing.position.y = 0.28;
  innerRing.receiveShadow = true;
  group.add(innerRing);

  const poleSpecs: Array<[number, number, number, THREE.Material, number]> = [
    [-2.15, 0, 10.2, mats.flagMichiganMat, 0.4],
    [0.0, -0.35, 11.8, mats.flagUsMat, 1.3],
    [2.15, 0, 10.2, mats.flagFordMat, 2.2],
  ];

  const collarGeo = new THREE.CylinderGeometry(0.14, 0.22, 0.32, 16);
  const finialGeo = new THREE.SphereGeometry(0.11, 12, 10);
  const uplightGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.08, 12);

  for (const [px, pz, poleH, flagMat, phase] of poleSpecs) {
    const collar = new THREE.Mesh(collarGeo, mats.structuralSteel);
    collar.position.set(px, 0.5, pz);
    group.add(collar);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.105, poleH, 14), mats.chromeHardware);
    pole.position.set(px, 0.35 + poleH * 0.5, pz);
    pole.castShadow = true;
    group.add(pole);

    const finial = new THREE.Mesh(finialGeo, mats.safetyYellow);
    finial.position.set(px, 0.35 + poleH + 0.09, pz);
    group.add(finial);

    // Sculpted billowing cloth flag catching the Dearborn breeze (+X/+Z diagonal)
    const flagGeo = makeWavingFlagGeometry(2.55, 1.52, phase);
    const flag = new THREE.Mesh(flagGeo, flagMat);
    flag.position.set(px + 0.06, 0.35 + poleH - 0.92, pz);
    flag.rotation.y = -0.28;
    flag.castShadow = true;
    group.add(flag);

    // Flush plinth architectural uplight puck
    const uplight = new THREE.Mesh(uplightGeo, mats.chassisFrameBlack);
    uplight.position.set(px, 0.36, pz + 0.52);
    group.add(uplight);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 10), mats.streetLampLedMat);
    lens.position.set(px, 0.41, pz + 0.52);
    group.add(lens);
  }

  return group;
}

/**
 * Miller Rd Shipping & Security Gatehouse (Gate 04) with brick plinth, wrap-around tinted corner glazing,
 * cantilevered fascia canopy, illuminated header sign, and dual striped vehicular barrier arms.
 */
export function buildMillerRdGatehouse(mats: FordPlantMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Exterior_MillerRd_SecurityGatehouse';

  // Ground contact shadow + raised concrete security island
  const island = new THREE.Mesh(createChamferedBoxGeo(5.8, 0.22, 9.6, 0.05, 2), mats.concreteSidewalk);
  island.position.set(0, 0.11, 0);
  island.receiveShadow = true;
  group.add(island);

  // Brick base plinth + beveled limestone sill
  const plinth = new THREE.Mesh(createChamferedBoxGeo(3.6, 1.12, 5.4, 0.04, 2), mats.kilnBrick);
  plinth.position.set(0, 0.78, 0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  const sill = new THREE.Mesh(createChamferedBoxGeo(3.84, 0.16, 5.64, 0.03, 2), mats.limestone);
  sill.position.set(0, 1.4, 0);
  group.add(sill);

  // Wrap-around guardroom glazing + 4 corner steel mullions
  const glassBox = new THREE.Mesh(new THREE.BoxGeometry(3.38, 1.65, 5.18), mats.controlRoomGlass);
  glassBox.position.set(0, 2.3, 0);
  group.add(glassBox);

  for (const cx of [-1.72, 1.72]) {
    for (const cz of [-2.62, 2.62]) {
      const mullion = new THREE.Mesh(createChamferedBoxGeo(0.2, 1.74, 0.2, 0.025, 2), mats.structuralSteel);
      mullion.position.set(cx, 2.32, cz);
      mullion.castShadow = true;
      group.add(mullion);
    }
  }

  // Cantilevered dark steel fascia roof overhang + limestone coping
  const roof = new THREE.Mesh(createChamferedBoxGeo(6.4, 0.52, 8.6, 0.06, 2), mats.structuralSteel);
  roof.position.set(0, 3.42, 0);
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  const roofTrim = new THREE.Mesh(createChamferedBoxGeo(6.58, 0.14, 8.78, 0.03, 2), mats.limestone);
  roofTrim.position.set(0, 3.74, 0);
  group.add(roofTrim);

  // Backlit "FORD ROUGE · GATE 04" fascia signs on South & East faces
  const signSouth = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.96), mats.gatehouseSignMat);
  signSouth.position.set(0, 3.42, 4.33);
  group.add(signSouth);

  const signWest = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 0.96), mats.gatehouseSignMat);
  signWest.rotation.y = -Math.PI * 0.5;
  signWest.position.set(-3.23, 3.42, 0);
  group.add(signWest);

  // Rooftop mini-split HVAC & amber security beacon
  const hvac = new THREE.Mesh(createChamferedBoxGeo(1.1, 0.62, 0.85, 0.04, 2), mats.hvacDuct);
  hvac.position.set(0, 4.12, -1.2);
  group.add(hvac);
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 12), mats.andonAmberMat);
  beacon.position.set(0, 3.94, 3.4);
  group.add(beacon);

  // Motorized Gate Pedestal & Red/White Striped Vehicular Barrier Arm spanning inbound truck lane (-X)
  const ped = new THREE.Mesh(createChamferedBoxGeo(0.46, 1.16, 0.46, 0.03, 2), mats.safetyYellow);
  ped.position.set(-2.25, 0.8, 2.4);
  ped.castShadow = true;
  group.add(ped);

  const armLen = 5.4;
  const segCount = 6;
  const segLen = armLen / segCount;
  for (let i = 0; i < segCount; i++) {
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(segLen - 0.01, 0.1, 0.06),
      i % 2 === 0 ? mats.firePipeRed : mats.truckPaintWhite,
    );
    seg.position.set(-2.45 - (i + 0.5) * segLen, 1.18, 2.4);
    seg.castShadow = true;
    group.add(seg);
  }

  return group;
}

/**
 * Industrial High-Voltage Electrical Substation Yard (crushed gravel pad, perimeter fence,
 * 3 finned power transformers with lathed ceramic porcelain bushings, H-frame steel gantries,
 * and catenary overhead conductors feeding the West Powerhouse).
 */
export function buildElectricalSubstation(mats: FordPlantMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Exterior_Powerhouse_ElectricalSubstation';

  const padW = 16.5;
  const padD = 18.0;

  // Concrete containment curb & crushed limestone aggregate gravel pad
  const curb = new THREE.Mesh(createChamferedBoxGeo(padW + 0.6, 0.24, padD + 0.6, 0.04, 2), mats.concreteSidewalk);
  curb.position.y = 0.12;
  curb.receiveShadow = true;
  group.add(curb);

  const gravel = new THREE.Mesh(new THREE.BoxGeometry(padW, 0.2, padD), mats.gravelBallastMat);
  gravel.position.y = 0.16;
  gravel.receiveShadow = true;
  group.add(gravel);

  // Lathed ribbed HV ceramic porcelain insulator bushing geometry
  const bushPts = [
    new THREE.Vector2(0.06, 0),
    new THREE.Vector2(0.14, 0.08),
    new THREE.Vector2(0.08, 0.22),
    new THREE.Vector2(0.16, 0.34),
    new THREE.Vector2(0.08, 0.48),
    new THREE.Vector2(0.15, 0.6),
    new THREE.Vector2(0.08, 0.74),
    new THREE.Vector2(0.14, 0.86),
    new THREE.Vector2(0.06, 1.02),
    new THREE.Vector2(0.04, 1.18),
  ];
  const bushingGeo = new THREE.LatheGeometry(bushPts, 12);

  // 3 Heavy Power Transformers on concrete equipment plinths
  for (const tz of [-5.2, 0.0, 5.2]) {
    const plinth = new THREE.Mesh(createChamferedBoxGeo(4.2, 0.3, 3.2, 0.03, 2), mats.concreteSidewalk);
    plinth.position.set(-1.5, 0.36, tz);
    group.add(plinth);

    // Main transformer steel oil tank
    const tank = new THREE.Mesh(createChamferedBoxGeo(2.8, 2.35, 1.85, 0.06, 2), mats.plcCabinetGray);
    tank.position.set(-1.5, 1.66, tz);
    tank.castShadow = true;
    tank.receiveShadow = true;
    group.add(tank);

    // Finned cooling radiator banks on both sides
    for (const side of [-1, 1]) {
      for (let f = -2; f <= 2; f++) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.75, 0.46), mats.structuralSteel);
        fin.position.set(-1.5 + f * 0.46, 1.68, tz + side * 1.14);
        group.add(fin);
      }
    }

    // Top cylindrical oil conservator expansion drum
    const conservator = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.75, 12), mats.plcCabinetGray);
    conservator.rotation.z = Math.PI * 0.5;
    conservator.position.set(-1.5, 3.28, tz - 0.55);
    conservator.castShadow = true;
    group.add(conservator);

    // 3 Ribbed porcelain HV ceramic insulator bushings on top of tank
    for (const bx of [-0.72, 0.0, 0.72]) {
      const bush = new THREE.Mesh(bushingGeo, mats.ceramicInsulatorMat);
      bush.position.set(-1.5 + bx, 2.82, tz + 0.35);
      group.add(bush);
    }
  }

  // Galvanized Steel H-Frame Portal Gantry Towers + Overhead Busbar Conductors
  const postGeo = createIBeamGeo(0.24, 0.24, 6.8);
  const beamGeo = createIBeamGeo(0.24, 0.26, 13.8);
  beamGeo.rotateX(Math.PI * 0.5);
  for (const gx of [-5.2, 3.8]) {
    for (const gz of [-6.4, 0.0, 6.4]) {
      const post = new THREE.Mesh(postGeo, mats.conduitGalvanized);
      post.position.set(gx, 3.6, gz);
      post.castShadow = true;
      group.add(post);
    }
    const crossBeam = new THREE.Mesh(beamGeo, mats.conduitGalvanized);
    crossBeam.position.set(gx, 6.72, 0);
    crossBeam.castShadow = true;
    group.add(crossBeam);
  }

  // 3 Overhead Catenary Conductor Cables spanning between H-frames
  for (const cz of [-4.2, 0.0, 4.2]) {
    const wireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-5.2, 6.6, cz),
      new THREE.Vector3(-0.7, 5.95, cz),
      new THREE.Vector3(3.8, 6.6, cz),
    ]);
    const wire = new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 12, 0.032, 6, false), mats.chassisFrameBlack);
    group.add(wire);
  }

  // Perimeter Galvanized Chain-Link Fence enclosing the substation pad
  const fenceH = 2.6;
  const fPostGeo = new THREE.CylinderGeometry(0.05, 0.05, fenceH, 8);
  const addFenceRun = (x1: number, z1: number, x2: number, z2: number) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const mx = (x1 + x2) * 0.5;
    const mz = (z1 + z2) * 0.5;
    const angle = Math.atan2(x2 - x1, z2 - z1);
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(len, fenceH - 0.18), mats.safetyMeshFence);
    panel.position.set(mx, 0.24 + fenceH * 0.5, mz);
    panel.rotation.y = angle + Math.PI * 0.5;
    group.add(panel);
    const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, len, 6), mats.conduitGalvanized);
    topRail.position.set(mx, 0.24 + fenceH, mz);
    topRail.rotation.z = Math.PI * 0.5;
    topRail.rotation.y = angle + Math.PI * 0.5;
    group.add(topRail);
    const steps = Math.max(2, Math.round(len / 3.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const post = new THREE.Mesh(fPostGeo, mats.conduitGalvanized);
      post.position.set(x1 + (x2 - x1) * t, 0.24 + fenceH * 0.5, z1 + (z2 - z1) * t);
      group.add(post);
    }
  };
  const hx = padW * 0.5;
  const hz = padD * 0.5;
  addFenceRun(-hx, -hz, hx, -hz);
  addFenceRun(hx, -hz, hx, hz);
  addFenceRun(hx, hz, -hx, hz);
  addFenceRun(-hx, hz, -hx, -hz);

  return group;
}

/**
 * Industrial Vertical Pressure Storage Tank Farm (Liquid Nitrogen, Process Air & Steam Condensate
 * domed silos on structural steel skirt legs with vertical caged ladder & insulated pipe manifold).
 */
export function buildIndustrialTankFarm(mats: FordPlantMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Exterior_Powerhouse_IndustrialTankFarm';

  // Containment concrete bund pad
  const pad = new THREE.Mesh(createChamferedBoxGeo(14.0, 0.34, 9.2, 0.05, 2), mats.concreteSidewalk);
  pad.position.y = 0.17;
  pad.receiveShadow = true;
  group.add(pad);

  const makeTankGeo = (radius: number, bodyH: number) => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(radius * 0.65, 0.08),
      new THREE.Vector2(radius * 0.94, 0.32),
      new THREE.Vector2(radius, 0.72),
      new THREE.Vector2(radius, bodyH),
      new THREE.Vector2(radius * 0.92, bodyH + 0.48),
      new THREE.Vector2(radius * 0.62, bodyH + 0.85),
      new THREE.Vector2(0.001, bodyH + 1.02),
    ];
    return new THREE.LatheGeometry(pts, 24);
  };

  const tankSpecs: Array<[number, number, number, number, THREE.Material]> = [
    [-4.2, 0.0, 1.75, 8.6, mats.truckPaintWhite],
    [0.0, 0.0, 1.55, 7.4, mats.hvacDuct],
    [4.0, 0.0, 1.45, 6.4, mats.conduitGalvanized],
  ];

  for (const [tx, tz, rad, bh, mat] of tankSpecs) {
    // 4 steel support legs anchored to concrete pad
    for (let a = 0; a < 4; a++) {
      const ang = (a * Math.PI) / 2 + Math.PI / 4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.75, 8), mats.structuralSteel);
      leg.position.set(tx + Math.cos(ang) * (rad * 0.78), 1.15, tz + Math.sin(ang) * (rad * 0.78));
      leg.castShadow = true;
      group.add(leg);
    }

    const vessel = new THREE.Mesh(makeTankGeo(rad, bh), mat);
    vessel.position.set(tx, 1.35, tz);
    vessel.castShadow = true;
    vessel.receiveShadow = true;
    group.add(vessel);

    // Blue/amber industrial identification band around tank waist
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(rad + 0.025, rad + 0.025, 0.42, 24),
      tx < -2 ? mats.industrialBlue : mats.safetyYellow,
    );
    band.position.set(tx, 1.35 + bh * 0.62, tz);
    group.add(band);

    // Vertical access ladder on south face
    for (const lx of [-0.22, 0.22]) {
      const stile = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, bh + 0.4, 6), mats.chassisFrameBlack);
      stile.position.set(tx + lx, 1.35 + bh * 0.5, tz + rad + 0.18);
      group.add(stile);
    }
  }

  // Horizontal insulated header manifold pipe connecting tanks
  const headerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 10.6, 12), mats.conduitGalvanized);
  headerPipe.rotation.z = Math.PI * 0.5;
  headerPipe.position.set(-0.2, 2.45, 2.55);
  headerPipe.castShadow = true;
  group.add(headerPipe);
  for (const sx of [-4.2, 0.0, 4.0]) {
    const stanchion = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.25, 8), mats.structuralSteel);
    stanchion.position.set(sx, 1.35, 2.55);
    group.add(stanchion);
  }

  return group;
}

/**
 * Heavy-duty steel Railroad Spur Wheel-Stop Bumper & Classic Michigan Crossbuck Flasher Signal.
 */
export function buildRailroadCrossingAndBumper(mats: FordPlantMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Exterior_WestRailSpur_BumperAndSignal';

  // Steel A-frame Railroad End-of-Track Wheel-Stop Bumper at local (0, 0, 0)
  const impactPlate = new THREE.Mesh(createChamferedBoxGeo(1.75, 0.58, 0.26, 0.03, 2), mats.safetyYellow);
  impactPlate.position.set(0, 0.92, 0);
  impactPlate.castShadow = true;
  group.add(impactPlate);
  for (const side of [-0.72, 0.72]) {
    const frontStrut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.28, 0.14), mats.chassisFrameBlack);
    frontStrut.position.set(side, 0.62, -0.42);
    frontStrut.rotation.x = 0.54;
    group.add(frontStrut);
    const backStrut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.28, 0.14), mats.chassisFrameBlack);
    backStrut.position.set(side, 0.62, 0.42);
    backStrut.rotation.x = -0.54;
    group.add(backStrut);
  }

  // Railroad Crossing Flasher Mast Signal beside track (+3.2m East, +1.8m South)
  const mastX = 3.25;
  const mastZ = 1.65;
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.48, 12), mats.concreteSidewalk);
  ped.position.set(mastX, 0.24, mastZ);
  group.add(ped);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 5.2, 10), mats.conduitGalvanized);
  mast.position.set(mastX, 2.85, mastZ);
  mast.castShadow = true;
  group.add(mast);

  // Classic White X-Crossbuck blades
  for (const ang of [0.68, -0.68]) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.22, 0.05), mats.truckPaintWhite);
    blade.position.set(mastX, 4.35, mastZ + 0.1);
    blade.rotation.z = ang;
    group.add(blade);
  }

  // Twin Flashing Red Railroad Signal Hoods on horizontal cross-arm
  const crossArm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.35, 8), mats.chassisFrameBlack);
  crossArm.rotation.z = Math.PI * 0.5;
  crossArm.position.set(mastX, 3.25, mastZ + 0.12);
  group.add(crossArm);
  for (const lx of [-0.52, 0.52]) {
    const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.18, 12), mats.chassisFrameBlack);
    hood.rotation.x = Math.PI * 0.5;
    hood.position.set(mastX + lx, 3.25, mastZ + 0.18);
    group.add(hood);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12), mats.beaconRedMat);
    lens.rotation.x = Math.PI * 0.5;
    lens.position.set(mastX + lx, 3.25, mastZ + 0.25);
    group.add(lens);
  }

  // Signal relay equipment cabinet behind mast
  const relayCab = new THREE.Mesh(createChamferedBoxGeo(1.1, 1.65, 0.85, 0.04, 2), mats.conduitGalvanized);
  relayCab.position.set(mastX + 1.35, 0.92, mastZ - 0.6);
  relayCab.castShadow = true;
  group.add(relayCab);

  return group;
}

/**
 * 18.5m High-Mast Industrial Yard Floodlight Stadium Tower (tapered galvanized shaft + 6-lamp LED ring).
 */
export function buildHighMastLightTower(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.85, 12), mats.concreteSidewalk);
  base.position.y = 0.42;
  group.add(base);

  const poleH = 18.2;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.28, poleH, 12), mats.conduitGalvanized);
  pole.position.y = 0.8 + poleH * 0.5;
  pole.castShadow = true;
  group.add(pole);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.055, 8, 18), mats.structuralSteel);
  ring.rotation.x = Math.PI * 0.5;
  ring.position.y = 0.8 + poleH - 0.35;
  group.add(ring);

  const fixtureGeo = createChamferedBoxGeo(0.56, 0.18, 0.44, 0.025, 2);
  const lensGeo = new THREE.PlaneGeometry(0.46, 0.34);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const fx = Math.cos(ang) * 0.82;
    const fz = Math.sin(ang) * 0.82;
    const head = new THREE.Mesh(fixtureGeo, mats.structuralSteel);
    head.position.set(fx, 0.8 + poleH - 0.28, fz);
    head.rotation.y = -ang;
    head.rotation.z = -0.45;
    group.add(head);

    const lens = new THREE.Mesh(lensGeo, mats.streetLampLedMat);
    lens.position.set(fx * 1.04, 0.8 + poleH - 0.38, fz * 1.04);
    lens.rotation.x = Math.PI * 0.5;
    group.add(lens);
  }

  return group;
}

/**
 * Multi-Cell Rooftop Evaporative Cooling Tower Bank (chamfered casing, intake louvers,
 * 3 lathed FRP exhaust fan shrouds, maintenance deck & supply risers).
 */
export function buildRooftopCoolingTowerBank(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  // Steel dunnage I-beam support frame
  for (const dz of [-2.2, 2.2]) {
    const beam = new THREE.Mesh(createChamferedBoxGeo(11.4, 0.34, 0.36, 0.03, 2), mats.structuralSteel);
    beam.position.set(0, 0.17, dz);
    group.add(beam);
  }

  // Main 3-cell galvanized casing
  const body = new THREE.Mesh(createChamferedBoxGeo(10.8, 3.15, 4.4, 0.08, 2), mats.conduitGalvanized);
  body.position.set(0, 1.92, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Dark angled intake louver strips on long sides
  for (const side of [-1, 1]) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(10.2, 1.18, 0.16), mats.chassisFrameBlack);
    louver.position.set(0, 1.25, side * 2.22);
    group.add(louver);
  }

  // 3 Lathed conical fiberglass exhaust fan stacks on top deck
  const fanShroudPts = [
    new THREE.Vector2(1.18, 0),
    new THREE.Vector2(1.06, 0.55),
    new THREE.Vector2(1.16, 1.18),
    new THREE.Vector2(1.24, 1.26),
    new THREE.Vector2(1.02, 1.26),
    new THREE.Vector2(0.95, 0.15),
  ];
  const shroudGeo = new THREE.LatheGeometry(fanShroudPts, 20);
  for (const cx of [-3.3, 0.0, 3.3]) {
    const shroud = new THREE.Mesh(shroudGeo, mats.hvacDuct);
    shroud.position.set(cx, 3.48, 0);
    shroud.castShadow = true;
    group.add(shroud);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.22, 10), mats.chassisFrameBlack);
    hub.position.set(cx, 3.85, 0);
    group.add(hub);
  }

  // Insulated chilled-water supply/return pipe headers on East flank
  for (const pz of [-0.85, 0.85]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.8, 12), mats.industrialBlue);
    pipe.position.set(5.75, 1.65, pz);
    group.add(pipe);
  }

  return group;
}

/**
 * High-Performance Instanced Multi-Part Michigan Campus Trees (Maple, Oak, Pine):
 * Each tree is composed from textured bark trunks + 3 asymmetric organic foliage crown clusters
 * (or 3 stacked evergreen conifer tiers) with per-instance scale, rotation, tint variation, and
 * soft grounded contact shadows.
 */
export function buildCampusTreesInstanced(
  mats: FordPlantMaterials,
  trees: readonly CampusTreeInstance[],
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Exterior_Campus_MichiganTrees';

  const deciduous = trees.filter((t) => t.species !== 'pine');
  const pines = trees.filter((t) => t.species === 'pine');

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  // 1. Shared Tapered Bark Trunks + Root Flare + Mulch Tree-Well Ring (InstancedMesh)
  const trunkPts = [
    new THREE.Vector2(0.42, 0.0),
    new THREE.Vector2(0.32, 0.38),
    new THREE.Vector2(0.25, 1.65),
    new THREE.Vector2(0.17, 3.55),
  ];
  const trunkGeo = new THREE.LatheGeometry(trunkPts, 9);
  const trunks = new THREE.InstancedMesh(trunkGeo, mats.treeBarkMat, trees.length);
  trunks.castShadow = true;
  trunks.receiveShadow = true;

  // Ground contact shadow discs + landscaped bark mulch rings beneath trunks
  const shadowGeo = new THREE.PlaneGeometry(7.2, 7.2);
  shadowGeo.rotateX(-Math.PI * 0.5);
  const shadows = new THREE.InstancedMesh(shadowGeo, mats.aoCircleMat, trees.length);

  const mulchGeo = new THREE.CylinderGeometry(0.88, 1.05, 0.09, 10);
  const mulchRings = new THREE.InstancedMesh(mulchGeo, mats.treeBarkMat, deciduous.length);

  trees.forEach((t, idx) => {
    const trunkHScale = t.species === 'pine' ? t.scale * 1.12 : t.scale * 1.02;
    dummy.position.set(t.x, -0.04, t.z);
    dummy.rotation.set(0, t.rotY, 0);
    dummy.scale.set(t.scale, trunkHScale, t.scale);
    dummy.updateMatrix();
    trunks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(t.x, 0.03, t.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(t.scale, 1, t.scale);
    dummy.updateMatrix();
    shadows.setMatrixAt(idx, dummy.matrix);
  });
  deciduous.forEach((t, idx) => {
    dummy.position.set(t.x, 0.015, t.z);
    dummy.rotation.set(0, t.rotY, 0);
    dummy.scale.set(t.scale, 1, t.scale);
    dummy.updateMatrix();
    mulchRings.setMatrixAt(idx, dummy.matrix);
  });
  trunks.instanceMatrix.needsUpdate = true;
  trunks.computeBoundingSphere();
  shadows.instanceMatrix.needsUpdate = true;
  shadows.computeBoundingSphere();
  mulchRings.instanceMatrix.needsUpdate = true;
  mulchRings.computeBoundingSphere();
  group.add(trunks, shadows, mulchRings);

  // 2. Deciduous Forked Primary Limbs + 7-Cluster Organic Bumpy Michigan Maple/Oak Crowns
  if (deciduous.length > 0) {
    const limbGeo = new THREE.CylinderGeometry(0.065, 0.135, 1.95, 7);
    limbGeo.translate(0, 0.95, 0);
    const limbs = new THREE.InstancedMesh(limbGeo, mats.treeBarkMat, deciduous.length * 3);
    limbs.castShadow = true;
    let lk = 0;
    for (const t of deciduous) {
      for (let b = 0; b < 3; b++) {
        const ang = t.rotY + b * ((Math.PI * 2) / 3) + 0.35;
        dummy.position.set(t.x, 2.75 * t.scale, t.z);
        dummy.rotation.set(Math.cos(ang) * 0.56, ang, Math.sin(ang) * 0.56);
        dummy.scale.setScalar(t.scale);
        dummy.updateMatrix();
        limbs.setMatrixAt(lk++, dummy.matrix);
      }
    }
    limbs.instanceMatrix.needsUpdate = true;
    limbs.computeBoundingSphere();
    group.add(limbs);

    const crownGeo = new THREE.IcosahedronGeometry(1.48, 2);
    const cPos = crownGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      const vx = cPos.getX(i);
      const vy = cPos.getY(i);
      const vz = cPos.getZ(i);
      const bump =
        1.0 +
        0.18 * Math.sin(vx * 3.3 + vy * 2.5) * Math.cos(vz * 3.0) +
        0.1 * Math.sin(vx * 6.4 - vz * 5.2 + vy * 4.3);
      cPos.setXYZ(i, vx * bump, vy * bump * 0.88, vz * bump);
    }
    crownGeo.computeVertexNormals();

    const lobeOffsets: Array<[number, number, number, number, number, number, number]> = [
      [0.0, 5.65, 0.0, 1.24, 0.92, 1.18, 1.18],
      [1.34, 4.5, 0.72, 1.02, 0.82, 0.96, 1.0],
      [-1.28, 4.7, -0.62, 1.04, 0.86, 0.92, 1.08],
      [0.36, 4.25, -1.24, 0.94, 0.78, 0.94, 0.92],
      [-0.72, 5.05, 1.12, 0.92, 0.8, 0.88, 1.16],
      [0.86, 5.25, -0.84, 0.86, 0.76, 0.84, 1.12],
      [-1.12, 4.15, 0.68, 0.88, 0.72, 0.86, 0.88],
    ];
    const totalLobes = deciduous.length * lobeOffsets.length;
    const crownMesh = new THREE.InstancedMesh(crownGeo, mats.treeFoliageMat, totalLobes);
    crownMesh.castShadow = true;
    crownMesh.receiveShadow = true;

    let k = 0;
    for (const t of deciduous) {
      const cosR = Math.cos(t.rotY);
      const sinR = Math.sin(t.rotY);
      const baseColor = new THREE.Color(t.tintHex).multiplyScalar(1.16);
      for (const [ox, oy, oz, sx, sy, sz, lumMult] of lobeOffsets) {
        const rx = ox * cosR - oz * sinR;
        const rz = ox * sinR + oz * cosR;
        dummy.position.set(t.x + rx * t.scale, oy * t.scale, t.z + rz * t.scale);
        dummy.rotation.set(0.24 * (k % 5), t.rotY + k * 0.87, 0.16 * (k % 3));
        dummy.scale.set(sx * t.scale, sy * t.scale, sz * t.scale);
        dummy.updateMatrix();
        crownMesh.setMatrixAt(k, dummy.matrix);
        color.copy(baseColor).multiplyScalar(lumMult);
        crownMesh.setColorAt(k, color);
        k += 1;
      }
    }
    crownMesh.instanceMatrix.needsUpdate = true;
    if (crownMesh.instanceColor) crownMesh.instanceColor.needsUpdate = true;
    crownMesh.computeBoundingSphere();
    group.add(crownMesh);
  }

  // 3. Michigan White Spruce / Pine Asymmetric Drooping Multi-Tier Boughs (5 irregular organic whorls per pine)
  if (pines.length > 0) {
    const coneGeo = new THREE.ConeGeometry(2.35, 2.75, 16, 4);
    const pPos = coneGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const vx = pPos.getX(i);
      const vy = pPos.getY(i);
      const vz = pPos.getZ(i);
      const rad = Math.hypot(vx, vz);
      if (rad > 0.14) {
        const ang = Math.atan2(vz, vx);
        const frond =
          1.0 +
          0.22 * Math.sin(ang * 6.0 + vy * 2.4) +
          0.11 * Math.cos(ang * 11.0 - vy * 1.5) +
          0.07 * Math.sin(ang * 3.0);
        const droop = vy < 0.2 ? -0.26 * (0.5 + 0.5 * Math.sin(ang * 6.0)) : 0;
        pPos.setXYZ(i, vx * frond, vy + droop, vz * frond);
      }
    }
    coneGeo.computeVertexNormals();

    const tierSpecs: Array<[number, number, number, number]> = [
      [2.15, 1.22, 0.88, 0.82],
      [3.65, 1.06, 0.9, 0.9],
      [5.1, 0.88, 0.88, 0.98],
      [6.45, 0.66, 0.84, 1.08],
      [7.7, 0.42, 0.78, 1.18],
    ];
    const totalTiers = pines.length * tierSpecs.length;
    const pineMesh = new THREE.InstancedMesh(coneGeo, mats.treeFoliageMat, totalTiers);
    pineMesh.castShadow = true;
    pineMesh.receiveShadow = true;

    let k = 0;
    for (const t of pines) {
      const baseColor = new THREE.Color(t.tintHex).multiplyScalar(1.2);
      for (const [ty, radScale, hScale, lumMult] of tierSpecs) {
        dummy.position.set(t.x, ty * t.scale, t.z);
        dummy.rotation.set(0.03 * ((k % 3) - 1), t.rotY + k * 0.78, 0.03 * (((k + 1) % 3) - 1));
        dummy.scale.set(radScale * t.scale, hScale * t.scale, radScale * t.scale);
        dummy.updateMatrix();
        pineMesh.setMatrixAt(k, dummy.matrix);
        color.copy(baseColor).multiplyScalar(lumMult);
        pineMesh.setColorAt(k, color);
        k += 1;
      }
    }
    pineMesh.instanceMatrix.needsUpdate = true;
    if (pineMesh.instanceColor) pineMesh.instanceColor.needsUpdate = true;
    pineMesh.computeBoundingSphere();
    group.add(pineMesh);
  }

  return group;
}

/**
 * Iconic Distant Rouge Complex Industrial Skyline Landmarks:
 * Elevated Steel Water Tower (lattice legs + ellipsoidal banded tank + balcony + conical roof)
 * and distant Dearborn Stamping/Coke-Oven silhouette halls with authentic Kahn sawtooth rooflines.
 */
export function buildDistantRougeSkyline(
  mats: FordPlantMaterials,
  waterTowerPos: [number, number, number],
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Exterior_DistantRouge_IndustrialSkyline';

  // 1. Classic Ford Rouge Elevated Steel Water Tower
  const tower = new THREE.Group();
  tower.name = 'Landmark_RougeElevatedWaterTower';
  tower.position.set(...waterTowerPos);

  const legSpreadBot = 5.4;
  const legSpreadTop = 3.2;
  const legH = 26.0;
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const bx = Math.cos(ang) * legSpreadBot;
    const bz = Math.sin(ang) * legSpreadBot;
    const tx = Math.cos(ang) * legSpreadTop;
    const tz = Math.sin(ang) * legSpreadTop;

    const foot = new THREE.Mesh(createChamferedBoxGeo(1.4, 0.9, 1.4, 0.06, 2), mats.concreteSidewalk);
    foot.position.set(bx, 0.45, bz);
    tower.add(foot);

    const p0 = new THREE.Vector3(bx, 0.8, bz);
    const p1 = new THREE.Vector3(tx, legH, tz);
    const dir = p1.clone().sub(p0);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, dir.length(), 8), mats.structuralSteel);
    leg.position.copy(p0).addScaledVector(dir, 0.5);
    leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    tower.add(leg);
  }
  // Horizontal steel lattice tie rings at 9m and 18m
  for (const [ry, spread] of [
    [9.2, 4.65],
    [18.0, 3.9],
  ] as const) {
    const tieRing = new THREE.Mesh(new THREE.TorusGeometry(spread, 0.14, 6, 4), mats.structuralSteel);
    tieRing.rotation.x = Math.PI * 0.5;
    tieRing.position.y = ry;
    tower.add(tieRing);
  }
  // Central insulated riser pipe
  const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, legH, 14), mats.hvacDuct);
  riser.position.y = legH * 0.5;
  tower.add(riser);

  // Lathed ellipsoidal steel water tank with conical roof & Ford blue belly band
  const tankPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(2.6, 0.4),
    new THREE.Vector2(4.4, 1.6),
    new THREE.Vector2(4.85, 3.2),
    new THREE.Vector2(4.85, 8.2),
    new THREE.Vector2(5.15, 8.35),
    new THREE.Vector2(2.2, 10.6),
    new THREE.Vector2(0.01, 11.8),
  ];
  const tankBody = new THREE.Mesh(new THREE.LatheGeometry(tankPts, 24), mats.hvacDuct);
  tankBody.position.y = legH - 1.2;
  tower.add(tankBody);

  const tankBand = new THREE.Mesh(new THREE.CylinderGeometry(4.92, 4.92, 2.2, 24), mats.industrialBlue);
  tankBand.position.y = legH + 4.4;
  tower.add(tankBand);

  const catwalk = new THREE.Mesh(new THREE.TorusGeometry(5.35, 0.16, 6, 24), mats.structuralSteel);
  catwalk.rotation.x = Math.PI * 0.5;
  catwalk.position.y = legH + 1.8;
  tower.add(catwalk);

  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 2.4, 6), mats.chromeHardware);
  finial.position.y = legH + 11.4;
  tower.add(finial);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), mats.beaconRedMat);
  beacon.position.y = legH + 12.6;
  tower.add(beacon);

  group.add(tower);

  // 2. Distant Dearborn Stamping & Steelworks Neighboring Plant Silhouettes (authentic Kahn pitched sawtooth rooflines)
  const addDistantKahnHall = (hx: number, hz: number, hw: number, hh: number, hd: number, monitors: number) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, hd), mats.kilnBrick);
    base.position.set(hx, hh * 0.5 - 0.05, hz);
    group.add(base);
    // Clerestory daylight ribbon & limestone parapet
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(hw + 0.3, hh * 0.34, hd + 0.3), mats.kahnWindowGlass);
    ribbon.position.set(hx, hh * 0.62, hz);
    group.add(ribbon);
    const coping = new THREE.Mesh(new THREE.BoxGeometry(hw + 0.65, 0.45, hd + 0.65), mats.limestone);
    coping.position.set(hx, hh + 0.12, hz);
    group.add(coping);
    // Corner brick pilasters for architectural rhythm
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(1.4, hh + 0.4, 1.4), mats.kilnBrick);
        pil.position.set(hx + sx * (hw * 0.5 - 0.3), hh * 0.5 + 0.1, hz + sz * (hd * 0.5 - 0.3));
        group.add(pil);
      }
    }
    // Pitched triangular sawtooth clerestory bays (replacing boxy rooftop blocks!)
    const bayD = hd / Math.max(1, monitors);
    const sawShape = new THREE.Shape();
    sawShape.moveTo(0, 0);
    sawShape.lineTo(bayD * 0.82, 0);
    sawShape.lineTo(0, 2.8);
    sawShape.closePath();
    const sawGeo = new THREE.ExtrudeGeometry(sawShape, { depth: hw - 3.6, bevelEnabled: false });
    sawGeo.rotateY(-Math.PI * 0.5);
    sawGeo.translate((hw - 3.6) * 0.5, 0, 0);
    for (let i = 0; i < monitors; i++) {
      const mz = hz - hd * 0.5 + i * bayD + bayD * 0.08;
      const mon = new THREE.Mesh(sawGeo, mats.corrugatedMetal);
      mon.position.set(hx, hh + 0.3, mz);
      group.add(mon);
    }
  };
  addDistantKahnHall(-196, -34, 46, 11.5, 86, 4);
  addDistantKahnHall(-26, -158, 104, 10.5, 36, 2);
  addDistantKahnHall(152, -108, 56, 11.0, 52, 3);

  // 3. Distant Rouge River Steel Blast-Furnace & Hot-Blast Stove Battery Silhouette (NW Industrial Horizon)
  const blastGroup = new THREE.Group();
  blastGroup.name = 'Landmark_DistantRouge_BlastFurnace';
  blastGroup.position.set(-168, -0.05, -156);
  const furnaceBody = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 6.4, 34, 14), mats.horizonSteelMat);
  furnaceBody.position.y = 17.0;
  blastGroup.add(furnaceBody);
  // Structural steel bustle-pipe & upper gallery catwalk rings around blast furnace stack
  for (const [ry, rad] of [
    [11.5, 6.4],
    [24.0, 5.4],
    [33.8, 5.2],
  ] as const) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.55, 6, 16), mats.horizonSteelMat);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = ry;
    blastGroup.add(ring);
  }
  const furnaceTop = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.6, 8.5, 12), mats.horizonSteelMat);
  furnaceTop.position.y = 37.5;
  blastGroup.add(furnaceTop);
  for (const bx of [-1.4, 1.4]) {
    const bleeder = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 7.5, 8), mats.horizonSteelMat);
    bleeder.position.set(bx, 44.0, 0);
    blastGroup.add(bleeder);
  }
  // Twin iconic curved tubular hot-blast downcomer pipes arcing from furnace crown to dust-catcher & stoves
  const downcomerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.8, 41.2, 0),
    new THREE.Vector3(7.2, 43.0, -0.8),
    new THREE.Vector3(10.6, 28.0, -1.6),
    new THREE.Vector3(11.8, 12.5, -2.0),
  ]);
  blastGroup.add(new THREE.Mesh(new THREE.TubeGeometry(downcomerCurve, 14, 0.95, 8, false), mats.horizonSteelMat));
  const furnaceBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.38, 8, 8), mats.beaconRedMat);
  furnaceBeacon.position.set(0, 48.0, 0);
  blastGroup.add(furnaceBeacon);
  // 3 Domed Cylindrical Hot-Blast Stoves flanking the blast furnace
  for (let i = 0; i < 3; i++) {
    const sx = 12.0 + i * 7.8;
    const stove = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.2, 26, 12), mats.horizonSteelMat);
    stove.position.set(sx, 13.0, -2.0);
    blastGroup.add(stove);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(3.1, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
      mats.horizonSteelMat,
    );
    dome.position.set(sx, 26.0, -2.0);
    blastGroup.add(dome);
  }
  // Sloped ore skip-hoist incline truss bridge
  const skipHoist = new THREE.Mesh(new THREE.BoxGeometry(28.0, 2.4, 3.0), mats.horizonSteelMat);
  skipHoist.position.set(-13.5, 16.5, 4.5);
  skipHoist.rotation.z = 0.62;
  blastGroup.add(skipHoist);
  group.add(blastGroup);

  // 4. Distant Rouge River Open-Steel Lattice Vertical-Lift Truss Bridge Towers (NE Industrial Horizon)
  const liftBridge = new THREE.Group();
  liftBridge.name = 'Landmark_DistantRouge_LiftBridge';
  liftBridge.position.set(162, -0.05, -166);
  for (const tx of [-18.0, 18.0]) {
    // 4 Open corner tower legs + horizontal struts + X-bracing bays (replaces solid gray slab!)
    for (const lx of [-2.1, 2.1]) {
      for (const lz of [-2.2, 2.2]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.65, 34.0, 0.65), mats.horizonSteelMat);
        leg.position.set(tx + lx, 17.0, lz);
        liftBridge.add(leg);
      }
    }
    for (let bayY = 5.5; bayY <= 33.0; bayY += 6.8) {
      const tieX = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.52, 4.8), mats.horizonSteelMat);
      tieX.position.set(tx, bayY, 0);
      liftBridge.add(tieX);
      for (const dSign of [-1, 1]) {
        const xBrace = new THREE.Mesh(new THREE.BoxGeometry(0.36, 7.6, 0.36), mats.horizonSteelMat);
        xBrace.position.set(tx, bayY - 3.4, 2.2);
        xBrace.rotation.z = dSign * 0.54;
        liftBridge.add(xBrace);
      }
    }
    // Top counterweight sheave wheel & operator housing
    const sheave = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.65, 14), mats.horizonSteelMat);
    sheave.rotation.x = Math.PI * 0.5;
    sheave.position.set(tx, 35.4, 0);
    liftBridge.add(sheave);
    const topBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), mats.beaconRedMat);
    topBeacon.position.set(tx, 38.0, 0);
    liftBridge.add(topBeacon);
  }
  // Open Warren-truss horizontal lift deck span (top/bottom chords + diagonal web)
  for (const cy of [10.4, 15.2]) {
    const chord = new THREE.Mesh(new THREE.BoxGeometry(42.0, 0.72, 4.2), mats.horizonSteelMat);
    chord.position.set(0, cy, 0);
    liftBridge.add(chord);
  }
  for (let i = -3; i <= 3; i++) {
    const diag = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.2, 0.45), mats.horizonSteelMat);
    diag.position.set(i * 5.2, 12.8, 1.9);
    diag.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.68;
    liftBridge.add(diag);
  }
  group.add(liftBridge);

  // 5. Seamless 360° Distant Michigan Forest & Rouge Treeline Ring (eliminates horizon edge cutoffs)
  const treelineCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(278.0, 278.0, 22.0, 52, 1, true),
    mats.distantTreelineMat,
  );
  treelineCyl.name = 'Exterior_Horizon_360TreelineRing';
  treelineCyl.position.set(0, 9.4, 0);
  group.add(treelineCyl);

  return group;
}

/**
 * Continuous, soft multi-layered rising vapor plumes drifting gently downwind from the twin 42m Rouge smokestacks.
 */
export function buildSmokestackSteamPlumes(
  mats: FordPlantMaterials,
  stackCenters: readonly [number, number][],
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Exterior_Powerhouse_SmokestackSteamPlumes';

  const puffGeo = new THREE.PlaneGeometry(1, 1);
  // 11 tightly overlapping billowing vapor steps forming one seamless atmospheric trail
  const puffSteps: Array<[number, number, number, number, number]> = [
    [0.2, 42.9, -0.1, 3.4, 0.2],
    [0.8, 44.0, -0.35, 4.3, 0.9],
    [1.6, 45.2, -0.7, 5.2, 1.7],
    [2.6, 46.5, -1.15, 6.2, 2.4],
    [3.8, 47.9, -1.65, 7.2, 3.1],
    [5.2, 49.4, -2.2, 8.3, 0.6],
    [6.8, 50.9, -2.85, 9.4, 1.5],
    [8.6, 52.4, -3.55, 10.5, 2.3],
    [10.6, 53.9, -4.3, 11.6, 3.2],
    [12.8, 55.4, -5.1, 12.6, 0.9],
    [15.2, 56.9, -5.95, 13.6, 1.8],
  ];

  for (const [sx, sz] of stackCenters) {
    for (const [dx, py, dz, size, rotZ] of puffSteps) {
      for (const rotY of [0.35, 1.92]) {
        const puff = new THREE.Mesh(puffGeo, mats.steamPlumeMat);
        puff.position.set(sx + dx, py, sz + dz);
        puff.scale.set(size * 1.18, size * 0.92, 1);
        puff.rotation.set(0, rotY, rotZ * 0.25);
        group.add(puff);
      }
    }
  }

  return group;
}

/**
 * Instanced organic Michigan ornamental landscaping shrubs lining campus curbs & perimeter fences.
 */
export function buildCampusShrubsInstanced(
  mats: FordPlantMaterials,
  shrubs: readonly CampusShrubInstance[],
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Exterior_Campus_OrnamentalShrubs';
  if (shrubs.length === 0) return group;

  const shrubGeo = new THREE.IcosahedronGeometry(0.88, 2);
  const pos = shrubGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const bump = 1.0 + 0.19 * Math.sin(vx * 4.4 + vz * 3.8) * Math.cos(vy * 4.1);
    pos.setXYZ(i, vx * bump, Math.max(-0.45, vy * bump), vz * bump);
  }
  shrubGeo.computeVertexNormals();

  const mesh = new THREE.InstancedMesh(shrubGeo, mats.treeFoliageMat, shrubs.length * 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const shadowGeo = new THREE.PlaneGeometry(2.6, 2.6);
  shadowGeo.rotateX(-Math.PI * 0.5);
  const shadows = new THREE.InstancedMesh(shadowGeo, mats.aoCircleMat, shrubs.length);

  const dummy = new THREE.Object3D();
  const col = new THREE.Color();

  let k = 0;
  shrubs.forEach((s, idx) => {
    const baseCol = new THREE.Color(s.tintHex).multiplyScalar(1.16);
    const cosR = Math.cos(s.rotY);
    const sinR = Math.sin(s.rotY);
    for (const [ox, oz, scaleM, lumM] of [
      [0, 0, 1.0, 1.0],
      [0.62, 0.28, 0.78, 0.92],
    ] as const) {
      const rx = ox * cosR - oz * sinR;
      const rz = ox * sinR + oz * cosR;
      dummy.position.set(s.x + rx * s.scaleX, 0.36 * s.scaleY * scaleM, s.z + rz * s.scaleZ);
      dummy.rotation.set(0.1 * (k % 3), s.rotY + k * 0.7, 0);
      dummy.scale.set(s.scaleX * scaleM, s.scaleY * scaleM, s.scaleZ * scaleM);
      dummy.updateMatrix();
      mesh.setMatrixAt(k, dummy.matrix);
      col.copy(baseCol).multiplyScalar(lumM);
      mesh.setColorAt(k, col);
      k += 1;
    }

    dummy.position.set(s.x, 0.028, s.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(s.scaleX, 1, s.scaleZ);
    dummy.updateMatrix();
    shadows.setMatrixAt(idx, dummy.matrix);
  });

  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  shadows.instanceMatrix.needsUpdate = true;
  shadows.computeBoundingSphere();

  group.add(mesh, shadows);
  return group;
}

/**
 * Classic Detroit Cast-Iron Fire Hydrant (lathed fluted barrel, domed bonnet, twin hose nozzles & steamer cap).
 */
export function buildFireHydrant(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const pts = [
    new THREE.Vector2(0.22, 0.0),
    new THREE.Vector2(0.22, 0.06),
    new THREE.Vector2(0.15, 0.09),
    new THREE.Vector2(0.145, 0.68),
    new THREE.Vector2(0.185, 0.72),
    new THREE.Vector2(0.175, 0.78),
    new THREE.Vector2(0.14, 0.88),
    new THREE.Vector2(0.065, 0.94),
    new THREE.Vector2(0.055, 1.01),
    new THREE.Vector2(0.001, 1.02),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 16), mats.firePipeRed);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Twin side 2.5" discharge nozzles + chrome caps
  const nozzleGeo = new THREE.CylinderGeometry(0.055, 0.06, 0.16, 10);
  nozzleGeo.rotateZ(Math.PI * 0.5);
  for (const side of [-1, 1]) {
    const noz = new THREE.Mesh(nozzleGeo, mats.firePipeRed);
    noz.position.set(side * 0.14, 0.58, 0);
    group.add(noz);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.04, 8), mats.chromeHardware);
    cap.rotation.z = Math.PI * 0.5;
    cap.position.set(side * 0.22, 0.58, 0);
    group.add(cap);
  }
  // Front 4.5" steamer port facing Miller Rd (+Z)
  const steamer = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.14, 12), mats.firePipeRed);
  steamer.rotation.x = Math.PI * 0.5;
  steamer.position.set(0, 0.52, 0.15);
  group.add(steamer);

  return group;
}

/**
 * Cantilevered Galvanized Steel Miller Rd Overhead DOT Wayfinding Sign Gantry.
 * Pivot at concrete foundation pedestal on North curb; truss boom cantilevers South (+Z) over westbound lane.
 */
export function buildMillerRdWayfindingGantry(mats: FordPlantMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Exterior_MillerRd_OverheadWayfindingGantry';

  // Concrete anchor pedestal & steel flange base
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.92, 12), mats.concreteSidewalk);
  ped.position.y = 0.46;
  ped.castShadow = true;
  group.add(ped);

  // Vertical tapered galvanized steel column
  const postH = 7.4;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, postH, 14), mats.conduitGalvanized);
  post.position.y = 0.85 + postH * 0.5;
  post.castShadow = true;
  group.add(post);

  // Dual horizontal truss boom chords cantilevering out toward +Z over westbound Miller Rd
  const boomLen = 10.6;
  const chordGeo = new THREE.CylinderGeometry(0.11, 0.11, boomLen, 10);
  chordGeo.rotateX(Math.PI * 0.5);
  for (const cy of [6.55, 7.65]) {
    const chord = new THREE.Mesh(chordGeo, mats.conduitGalvanized);
    chord.position.set(0, cy, boomLen * 0.5 - 0.2);
    chord.castShadow = true;
    group.add(chord);
  }
  // Vertical & diagonal lattice web struts between boom chords
  for (let i = 1; i <= 5; i++) {
    const bz = i * 1.9;
    const vert = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.12, 6), mats.conduitGalvanized);
    vert.position.set(0, 7.1, bz);
    group.add(vert);
  }

  // Double-sided reflective Michigan DOT overhead sign cabinet ("MILLER RD · ROUGE COMPLEX")
  const signBacking = new THREE.Mesh(createChamferedBoxGeo(0.24, 2.15, 6.2, 0.04, 2), mats.structuralSteel);
  signBacking.position.set(0, 7.1, 6.9);
  signBacking.castShadow = true;
  group.add(signBacking);

  for (const side of [-1, 1]) {
    const face = new THREE.Mesh(new THREE.PlaneGeometry(5.95, 1.95), mats.millerWayfindingSignMat);
    face.rotation.y = side * Math.PI * 0.5;
    face.position.set(side * 0.135, 7.1, 6.9);
    group.add(face);
  }

  return group;
}

/**
 * Composite Medium-Duty Dearborn Plant Parts Shuttle Box Truck (cruising eastbound along Miller Rd).
 * Local orientation: nose faces +X, bottom-center pivot at Y = 0.
 */
export function buildPartsShuttleBoxTruck(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 3.2), mats.aoCircleMat);
  shadow.rotation.x = -Math.PI * 0.5;
  shadow.position.set(0.3, 0.025, 0);
  group.add(shadow);

  // Chassis rails, side fuel tank & bulged heavy-duty wheels
  for (const rz of [-0.46, 0.46]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.22, 0.12), mats.chassisFrameBlack);
    rail.position.set(0.2, 0.78, rz);
    group.add(rail);
  }
  const fuelTank = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.08, 12), mats.conduitGalvanized);
  fuelTank.rotation.z = Math.PI * 0.5;
  fuelTank.position.set(1.15, 0.66, 0.88);
  group.add(fuelTank);

  const tirePts = [
    new THREE.Vector2(0.25, -0.13),
    new THREE.Vector2(0.36, -0.145),
    new THREE.Vector2(0.46, -0.115),
    new THREE.Vector2(0.465, 0),
    new THREE.Vector2(0.46, 0.115),
    new THREE.Vector2(0.36, 0.145),
    new THREE.Vector2(0.25, 0.13),
  ];
  const tireGeo = new THREE.LatheGeometry(tirePts, 16);
  tireGeo.rotateX(Math.PI * 0.5);
  const rimGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.27, 12);
  rimGeo.rotateX(Math.PI * 0.5);
  for (const ax of [-2.15, 2.75]) {
    for (const wz of [-1.02, 1.02]) {
      const tire = new THREE.Mesh(tireGeo, mats.tireRubber);
      tire.position.set(ax, 0.46, wz);
      tire.castShadow = true;
      group.add(tire);
      const rim = new THREE.Mesh(rimGeo, mats.alloyRim);
      rim.position.set(ax, 0.46, wz);
      group.add(rim);
    }
  }

  // Insulated white corrugated cargo van body + royal blue Rouge Logistics stripe + DOT tape + rear step
  const cargo = new THREE.Mesh(createChamferedBoxGeo(5.1, 2.42, 2.34, 0.08, 2), mats.truckPaintWhite);
  cargo.position.set(-1.1, 2.18, 0);
  cargo.castShadow = true;
  cargo.receiveShadow = true;
  group.add(cargo);

  const rearStep = new THREE.Mesh(createChamferedBoxGeo(0.32, 0.12, 2.28, 0.02, 2), mats.conduitGalvanized);
  rearStep.position.set(-3.76, 0.72, 0);
  group.add(rearStep);

  for (const side of [-1, 1]) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(4.65, 1.7), mats.trailerLogisticsMat);
    panel.position.set(-1.1, 2.24, side * 1.185);
    if (side < 0) panel.rotation.y = Math.PI;
    group.add(panel);

    for (let ti = 0; ti < 6; ti++) {
      const tape = new THREE.Mesh(
        new THREE.BoxGeometry(0.72, 0.055, 0.02),
        ti % 2 === 0 ? mats.firePipeRed : mats.truckPaintWhite,
      );
      tape.position.set(-3.2 + ti * 0.82, 1.08, side * 1.185);
      group.add(tape);
    }
  }

  // Sculpted Medium-Duty Ford F-650 Cab + Curved Aero Roof Wind Deflector + Sloped Hood
  const cab = new THREE.Mesh(createChamferedBoxGeo(2.05, 1.95, 2.18, 0.12, 2), mats.truckPaintWhite);
  cab.position.set(2.55, 1.88, 0);
  cab.castShadow = true;
  group.add(cab);

  const deflShape = new THREE.Shape();
  deflShape.moveTo(0, 0);
  deflShape.lineTo(1.75, 0);
  deflShape.quadraticCurveTo(0.95, 0.56, 0, 0.68);
  deflShape.closePath();
  const deflGeo = new THREE.ExtrudeGeometry(deflShape, {
    depth: 1.96,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  deflGeo.translate(-0.88, 0, -0.98);
  const deflector = new THREE.Mesh(deflGeo, mats.truckPaintWhite);
  deflector.position.set(2.42, 2.78, 0);
  group.add(deflector);

  const hood = new THREE.Mesh(createChamferedBoxGeo(1.12, 0.98, 1.96, 0.12, 2), mats.truckPaintWhite);
  hood.position.set(3.85, 1.36, 0);
  hood.rotation.z = -0.11;
  hood.castShadow = true;
  group.add(hood);

  // Windshield, side windows, West-Coast mirrors, cab entry steps, slatted chrome grille & LED lights
  const ws = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.78, 1.96), mats.truckGlass);
  ws.position.set(3.52, 2.25, 0);
  ws.rotation.z = 0.18;
  group.add(ws);
  for (const side of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.08), mats.truckGlass);
    sw.position.set(2.75, 2.24, side * 1.08);
    group.add(sw);
    const mirror = new THREE.Mesh(createChamferedBoxGeo(0.1, 0.38, 0.18, 0.015, 2), mats.chassisFrameBlack);
    mirror.position.set(3.32, 2.2, side * 1.32);
    group.add(mirror);
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 0.22), mats.conduitGalvanized);
    step.position.set(2.72, 0.66, side * 1.08);
    group.add(step);
  }
  const grille = new THREE.Mesh(createChamferedBoxGeo(0.12, 0.64, 1.18, 0.025, 2), mats.chromeHardware);
  grille.position.set(4.36, 1.32, 0);
  group.add(grille);
  const bumper = new THREE.Mesh(createChamferedBoxGeo(0.24, 0.3, 2.24, 0.04, 2), mats.chassisFrameBlack);
  bumper.position.set(4.44, 0.74, 0);
  group.add(bumper);
  for (const hz of [-0.76, 0.76]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.28), mats.headlampLed);
    hl.position.set(4.36, 1.18, hz);
    group.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.24), mats.taillightRed);
    tl.position.set(-3.66, 1.14, hz);
    group.add(tl);
  }

  return group;
}

/**
 * Sculpted Ford Explorer Police Interceptor / Plant Security Patrol SUV parked beside Gate 04.
 * Local orientation: nose faces +Z, bottom-center pivot at Y = 0.
 */
export function buildSecurityPatrolSuv(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.4), mats.aoCircleMat);
  shadow.rotation.x = -Math.PI * 0.5;
  shadow.position.y = 0.02;
  group.add(shadow);

  // Sculpted extruded full-length SUV side-profile silhouette (tapered hood, raked windshield & D-pillar)
  const suvShape = new THREE.Shape();
  suvShape.moveTo(-2.36, 0.36);
  suvShape.lineTo(2.38, 0.36);
  suvShape.quadraticCurveTo(2.46, 0.62, 2.34, 1.02);
  suvShape.lineTo(1.22, 1.16);
  suvShape.lineTo(0.46, 1.72);
  suvShape.lineTo(-1.74, 1.72);
  suvShape.lineTo(-2.22, 1.18);
  suvShape.quadraticCurveTo(-2.42, 0.84, -2.36, 0.36);
  suvShape.closePath();
  const suvBodyGeo = new THREE.ExtrudeGeometry(suvShape, {
    depth: 1.72,
    bevelEnabled: true,
    bevelThickness: 0.11,
    bevelSize: 0.09,
    bevelSegments: 2,
  });
  suvBodyGeo.rotateY(-Math.PI * 0.5);
  suvBodyGeo.translate(0.86, 0, 0);
  const body = new THREE.Mesh(suvBodyGeo, mats.truckGlossBlackTrim);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Contrasting Oxford White Ford Security doors & roof accent band + sculpted rear spoiler
  const doorWrap = new THREE.Mesh(createChamferedBoxGeo(1.96, 0.64, 2.15, 0.04, 2), mats.truckPaintWhite);
  doorWrap.position.set(0, 0.78, -0.14);
  group.add(doorWrap);

  const spoiler = new THREE.Mesh(createChamferedBoxGeo(1.62, 0.09, 0.28, 0.02, 2), mats.truckGlossBlackTrim);
  spoiler.position.set(0, 1.73, -1.86);
  group.add(spoiler);

  // Flush raked windshield, rear liftgate window & side greenhouse glazing + wing mirrors
  const ws = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.68, 0.08), mats.truckGlass);
  ws.position.set(0, 1.44, 0.85);
  ws.rotation.x = -0.84;
  group.add(ws);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.56, 0.08), mats.truckGlass);
  rearGlass.position.set(0, 1.45, -2.01);
  rearGlass.rotation.x = 0.64;
  group.add(rearGlass);

  for (const side of [-1, 1]) {
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 2.38), mats.truckGlass);
    sideGlass.position.set(side * 0.91, 1.42, -0.58);
    group.add(sideGlass);
    const mirror = new THREE.Mesh(createChamferedBoxGeo(0.22, 0.13, 0.15, 0.025, 2), mats.truckGlossBlackTrim);
    mirror.position.set(side * 1.06, 1.18, 0.68);
    group.add(mirror);
    const roofRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 2.05), mats.structuralSteel);
    roofRail.position.set(side * 0.64, 1.81, -0.62);
    group.add(roofRail);
  }

  // Heavy tactical steel front push-bumper guard with twin white LED takedown pods
  const pushBar = new THREE.Mesh(createChamferedBoxGeo(0.96, 0.56, 0.18, 0.025, 2), mats.chassisFrameBlack);
  pushBar.position.set(0, 0.72, 2.48);
  group.add(pushBar);
  for (const px of [-0.34, 0.34]) {
    const takedown = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.06), mats.headlampLed);
    takedown.position.set(px, 0.96, 2.57);
    group.add(takedown);
  }

  // Sleek low-profile amber/white/blue LED plant security lightbar
  const barBase = new THREE.Mesh(createChamferedBoxGeo(1.26, 0.06, 0.26, 0.02, 2), mats.structuralSteel);
  barBase.position.set(0, 1.83, -0.18);
  group.add(barBase);
  const leftPod = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.2), mats.andonAmberMat);
  leftPod.position.set(-0.38, 1.88, -0.18);
  group.add(leftPod);
  const midPod = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.2), mats.headlampLed);
  midPod.position.set(0, 1.88, -0.18);
  group.add(midPod);
  const rightPod = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.2), mats.industrialBlue);
  rightPod.position.set(0.38, 1.88, -0.18);
  group.add(rightPod);

  // 4 Sculpted Bulged Tires + Recessed Steel Pursuit Wheel Hubs + Black Fender Flares
  const suvTirePts = [
    new THREE.Vector2(0.21, -0.115),
    new THREE.Vector2(0.3, -0.13),
    new THREE.Vector2(0.38, -0.095),
    new THREE.Vector2(0.385, 0),
    new THREE.Vector2(0.38, 0.095),
    new THREE.Vector2(0.3, 0.13),
    new THREE.Vector2(0.21, 0.115),
  ];
  const tireGeo = new THREE.LatheGeometry(suvTirePts, 16);
  tireGeo.rotateZ(Math.PI * 0.5);
  const rimGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.23, 12);
  rimGeo.rotateZ(Math.PI * 0.5);
  const flareGeo = new THREE.TorusGeometry(0.43, 0.045, 6, 14, Math.PI);
  flareGeo.rotateY(Math.PI * 0.5);
  for (const wx of [-0.94, 0.94]) {
    for (const wz of [-1.45, 1.48]) {
      const t = new THREE.Mesh(tireGeo, mats.tireRubber);
      t.position.set(wx, 0.38, wz);
      t.castShadow = true;
      group.add(t);
      const r = new THREE.Mesh(rimGeo, mats.alloyRim);
      r.position.set(wx, 0.38, wz);
      group.add(r);
      const flare = new THREE.Mesh(flareGeo, mats.tireRubber);
      flare.position.set(wx * 1.02, 0.4, wz);
      group.add(flare);
    }
  }

  // Grille, headlamps, taillights & dual chrome exhaust tips
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.26, 0.08), mats.chromeHardware);
  grille.position.set(0, 0.86, 2.41);
  group.add(grille);
  for (const hx of [-0.68, 0.68]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.08), mats.headlampLed);
    hl.position.set(hx, 0.88, 2.42);
    group.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), mats.taillightRed);
    tl.position.set(hx, 0.92, -2.41);
    group.add(tl);
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.18, 10), mats.chromeHardware);
    exhaust.rotation.x = Math.PI * 0.5;
    exhaust.position.set(hx * 0.72, 0.34, -2.38);
    group.add(exhaust);
  }

  return group;
}

/**
 * Trackside Railroad Harp Switch-Stand Lever with Red/White Target Vane & Timber Tie Crib.
 */
export function buildRailSwitchStand(mats: FordPlantMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Exterior_WestRailSpur_SwitchStand';

  // Cast-iron harp base + weighted throw lever
  const base = new THREE.Mesh(createChamferedBoxGeo(0.55, 0.42, 0.55, 0.04, 2), mats.chassisFrameBlack);
  base.position.y = 0.21;
  group.add(base);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 2.35, 8), mats.chassisFrameBlack);
  mast.position.y = 1.25;
  mast.castShadow = true;
  group.add(mast);

  // Weighted handle bar angled out to the side
  const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 8), mats.safetyYellow);
  lever.position.set(-0.32, 0.62, 0);
  lever.rotation.z = 0.92;
  group.add(lever);

  // Classic red & white diamond target vanes at top of mast
  const redVane = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.04), mats.firePipeRed);
  redVane.position.set(0, 2.25, 0);
  redVane.rotation.z = Math.PI * 0.25;
  group.add(redVane);
  const whiteVane = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.42), mats.truckPaintWhite);
  whiteVane.position.set(0, 2.25, 0);
  whiteVane.rotation.x = Math.PI * 0.25;
  group.add(whiteVane);

  // Stacked spare creosote rail-tie maintenance crib beside switch stand
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 3; i++) {
      const tie = new THREE.Mesh(createChamferedBoxGeo(0.24, 0.18, 2.55, 0.02, 2), mats.skilletDeckMat);
      tie.position.set(-1.35 + i * 0.28, 0.09 + row * 0.19, -2.4);
      tie.castShadow = true;
      group.add(tie);
    }
  }

  return group;
}

/**
 * Physical Powerhouse Exterior Utility Links:
 * 1) 3 Overhead High-Voltage Catenary Conductors + Wall-Mounted Ceramic Bushings bridging
 *    the Electrical Substation East H-frame (X=-69.7, Z=16.5) directly into Powerhouse South wall (Z=0.0).
 * 2) Insulated Steam/Condensate Pipe Rack bridging the Industrial Tank Farm (Z=-35.0) into Powerhouse North wall (Z=-28.0).
 */
export function buildPowerhouseUtilityLinks(mats: FordPlantMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Exterior_Powerhouse_UtilityFeederLinks';

  // 1. HV Feeder Overhead Cables + Wall-Mounted Porcelain Bushings on Powerhouse South Wall (Z = 0.0)
  const bushGeo = new THREE.CylinderGeometry(0.08, 0.14, 0.92, 10);
  bushGeo.rotateX(Math.PI * 0.5);
  const feederXs = [-75.5, -72.0, -68.5];
  const subXs = [-78.7, -73.5, -69.7];
  for (let i = 0; i < 3; i++) {
    const px = feederXs[i];
    // Steel wall bracket + angled porcelain bushing on Powerhouse South wall (Z = 0.0)
    const bracket = new THREE.Mesh(createChamferedBoxGeo(0.45, 0.45, 0.55, 0.03, 2), mats.structuralSteel);
    bracket.position.set(px, 8.2, 0.25);
    group.add(bracket);
    const bush = new THREE.Mesh(bushGeo, mats.ceramicInsulatorMat);
    bush.position.set(px, 8.2, 0.85);
    group.add(bush);

    // Draped catenary HV cable connecting Substation H-frame (Z = 10.1, Y = 6.7) -> Powerhouse wall bushing (Z = 1.25, Y = 8.2)
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(subXs[i], 6.72, 10.1),
      new THREE.Vector3((subXs[i] + px) * 0.5, 6.45, 5.7),
      new THREE.Vector3(px, 8.2, 1.25),
    ]);
    const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.036, 6, false), mats.chassisFrameBlack);
    group.add(wire);
  }

  // 2. Insulated Process Steam & Condensate Pipe Rack linking Tank Farm (Z = -34.9) -> Powerhouse North Wall (Z = -28.0)
  const rackX = -75.0;
  for (const [pxOff, py, mat] of [
    [-0.42, 3.85, mats.conduitGalvanized],
    [0.0, 4.35, mats.industrialBlue],
    [0.42, 3.85, mats.conduitGalvanized],
  ] as const) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 7.6, 12), mat);
    pipe.rotation.x = Math.PI * 0.5;
    pipe.position.set(rackX + pxOff, py, -31.5);
    pipe.castShadow = true;
    group.add(pipe);
  }
  for (const sz of [-34.2, -31.5, -28.8]) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.16, 0.18), mats.structuralSteel);
    cross.position.set(rackX, 3.62, sz);
    group.add(cross);
    for (const lx of [-0.62, 0.62]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 3.65, 8), mats.structuralSteel);
      leg.position.set(rackX + lx, 1.82, sz);
      leg.castShadow = true;
      group.add(leg);
    }
  }

  return group;
}

/**
 * Historic Ford Rouge Plant EMD SW1500 Diesel-Electric Yard Switcher Locomotive (13.4m long)
 * stationed on the West Rail Spur alongside the Powerhouse. Local Z axis aligns with track.
 */
export function buildYardSwitcherLocomotive(mats: FordPlantMaterials, name: string): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const locoLen = 13.4;
  const deckY = 1.24;

  // Heavy cast-steel frame deck sill + diamond-plate perimeter walkways + safety-yellow frame stripe
  const deck = new THREE.Mesh(createChamferedBoxGeo(2.96, 0.32, locoLen, 0.04, 2), mats.chassisFrameBlack);
  deck.position.set(0, deckY, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  for (const sx of [-1.49, 1.49]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, locoLen - 0.3), mats.safetyYellow);
    stripe.position.set(sx, deckY + 0.04, 0);
    group.add(stripe);
  }

  // Underbody diesel fuel tank + dual compressed-air brake reservoirs
  const fuelTank = new THREE.Mesh(createChamferedBoxGeo(2.05, 0.72, 3.8, 0.06, 2), mats.chassisFrameBlack);
  fuelTank.position.set(0, 0.66, 0);
  group.add(fuelTank);
  for (const rx of [-1.18, 1.18]) {
    const airRes = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.4, 12), mats.structuralSteel);
    airRes.rotation.x = Math.PI * 0.5;
    airRes.position.set(rx, 0.88, 0);
    group.add(airRes);
  }

  // Twin AAR 2-Axle Blomberg Rail Bogies with flanged steel wheels, sideframes & coil spring nests
  const wheelGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.16, 18);
  wheelGeo.rotateZ(Math.PI * 0.5);
  const flangeGeo = new THREE.CylinderGeometry(0.53, 0.53, 0.04, 18);
  flangeGeo.rotateZ(Math.PI * 0.5);
  for (const bz of [-4.1, 4.1]) {
    const bolster = new THREE.Mesh(createChamferedBoxGeo(2.38, 0.32, 0.72, 0.03, 2), mats.chassisFrameBlack);
    bolster.position.set(0, 0.68, bz);
    group.add(bolster);
    for (const sx of [-1.06, 1.06]) {
      const sf = new THREE.Mesh(createChamferedBoxGeo(0.2, 0.4, 2.95, 0.03, 2), mats.chassisFrameBlack);
      sf.position.set(sx, 0.58, bz);
      sf.castShadow = true;
      group.add(sf);
    }
    for (const wz of [-1.05, 1.05]) {
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.1, 10), mats.structuralSteel);
      axle.rotation.z = Math.PI * 0.5;
      axle.position.set(0, 0.48, bz + wz);
      group.add(axle);
      for (const sx of [-0.74, 0.74]) {
        const w = new THREE.Mesh(wheelGeo, mats.structuralSteel);
        w.position.set(sx, 0.48, bz + wz);
        group.add(w);
        const fl = new THREE.Mesh(flangeGeo, mats.chromeHardware);
        fl.position.set(sx - Math.sign(sx) * 0.08, 0.48, bz + wz);
        group.add(fl);
      }
    }
  }

  // Front & rear angled steel switchman pilot plows, step-wells & AAR knuckle couplers
  for (const dir of [-1, 1]) {
    const endZ = dir * (locoLen * 0.5);
    const pilot = new THREE.Mesh(createChamferedBoxGeo(2.74, 0.62, 0.24, 0.03, 2), mats.safetyYellow);
    pilot.position.set(0, 0.78, endZ + dir * 0.04);
    group.add(pilot);
    const coupler = new THREE.Mesh(createChamferedBoxGeo(0.36, 0.28, 0.72, 0.03, 2), mats.chassisFrameBlack);
    coupler.position.set(0, 0.94, endZ + dir * 0.36);
    group.add(coupler);
  }

  // Long Ford Royal-Blue Louvered Diesel Engine Hood (Northward, Z = -4.8 -> +2.1)
  const hood = new THREE.Mesh(createChamferedBoxGeo(1.94, 2.18, 7.2, 0.1, 2), mats.truckPaintBlue);
  hood.position.set(0, deckY + 1.24, -1.35);
  hood.castShadow = true;
  hood.receiveShadow = true;
  group.add(hood);

  // Contrasting safety-yellow livery nose stripe + dark radiator intake grille louvers + twin exhaust stacks
  const noseStripe = new THREE.Mesh(createChamferedBoxGeo(1.98, 0.26, 7.26, 0.02, 2), mats.safetyYellow);
  noseStripe.position.set(0, deckY + 1.15, -1.35);
  group.add(noseStripe);

  for (const sx of [-0.98, 0.98]) {
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.35, 1.65), mats.chassisFrameBlack);
    grille.position.set(sx, deckY + 1.42, -3.85);
    group.add(grille);
  }
  const frontRadGrille = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.45, 0.08), mats.chassisFrameBlack);
  frontRadGrille.position.set(0, deckY + 1.44, -4.96);
  group.add(frontRadGrille);

  for (const ez of [-2.4, -0.35]) {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.56, 12), mats.chassisFrameBlack);
    stack.position.set(0, deckY + 2.52, ez);
    group.add(stack);
  }
  const fanHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.16, 16), mats.structuralSteel);
  fanHousing.position.set(0, deckY + 2.38, -3.85);
  group.add(fanHousing);

  // Offset End-Cab Operator House (South end, Z = +2.2 -> +5.2) with arched roof, windows, rotary beacon & horns
  const cab = new THREE.Mesh(createChamferedBoxGeo(2.82, 2.68, 2.95, 0.1, 2), mats.truckPaintBlue);
  cab.position.set(0, deckY + 1.48, 3.68);
  cab.castShadow = true;
  cab.receiveShadow = true;
  group.add(cab);

  const cabRoof = new THREE.Mesh(createChamferedBoxGeo(2.92, 0.22, 3.15, 0.08, 2), mats.truckPaintWhite);
  cabRoof.position.set(0, deckY + 2.86, 3.68);
  group.add(cabRoof);

  // Cab windows (front, rear, sides)
  const cabGlassFront = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.96, 0.08), mats.truckGlass);
  cabGlassFront.position.set(0, deckY + 2.1, 2.19);
  group.add(cabGlassFront);
  const cabGlassRear = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.96, 0.08), mats.truckGlass);
  cabGlassRear.position.set(0, deckY + 2.1, 5.16);
  group.add(cabGlassRear);
  for (const sx of [-1.42, 1.42]) {
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 2.18), mats.truckGlass);
    sideWin.position.set(sx, deckY + 2.1, 3.68);
    group.add(sideWin);
  }

  // Rooftop yellow rotary yard beacon + brass-tone multi-chime air horn + dual headlamps & ditch lights
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.26, 12), mats.andonAmberMat);
  beacon.position.set(0, deckY + 3.08, 3.68);
  group.add(beacon);

  for (const [hz, zDir] of [
    [-4.98, -1],
    [5.18, 1],
  ] as const) {
    const headHousing = new THREE.Mesh(createChamferedBoxGeo(0.46, 0.28, 0.18, 0.03, 2), mats.structuralSteel);
    headHousing.position.set(0, zDir < 0 ? deckY + 2.12 : deckY + 2.62, hz);
    group.add(headHousing);
    const headLens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), mats.headlampLed);
    headLens.rotation.x = Math.PI * 0.5;
    headLens.position.set(0, zDir < 0 ? deckY + 2.12 : deckY + 2.62, hz + zDir * 0.09);
    group.add(headLens);
    // Low deck-mounted railroad ditch lights
    for (const dx of [-0.88, 0.88]) {
      const ditch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.12), mats.headlampLed);
      ditch.position.set(dx, deckY + 0.34, zDir * (locoLen * 0.5 - 0.12));
      group.add(ditch);
    }
  }

  // Safety-yellow perimeter walkway handrail stanchions & top rails
  for (const sx of [-1.38, 1.38]) {
    const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 8.6, 8), mats.safetyYellow);
    topRail.rotation.x = Math.PI * 0.5;
    topRail.position.set(sx, deckY + 1.15, -2.1);
    group.add(topRail);
    for (let pz = -6.2; pz <= 1.8; pz += 1.6) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.08, 6), mats.safetyYellow);
      post.position.set(sx, deckY + 0.62, pz);
      group.add(post);
    }
  }

  return group;
}

/**
 * Modern Architectural Glass & Brushed-Steel Miller Rd Employee Shuttle Bus Shelter.
 * Pivot at bottom-center on sidewalk (Y = 0), open front facing South (+Z) toward Miller Rd.
 */
export function buildMillerRdBusShelter(mats: FordPlantMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Exterior_MillerRd_EmployeeShuttleShelter';

  // Cantilevered dark structural steel columns & sloped arched canopy roof
  for (const cx of [-2.45, 0, 2.45]) {
    const col = new THREE.Mesh(createChamferedBoxGeo(0.14, 2.68, 0.14, 0.02, 2), mats.structuralSteel);
    col.position.set(cx, 1.34, -0.82);
    col.castShadow = true;
    group.add(col);
  }
  const roof = new THREE.Mesh(createChamferedBoxGeo(5.6, 0.14, 2.28, 0.03, 2), mats.structuralSteel);
  roof.position.set(0, 2.74, 0.05);
  roof.rotation.x = 0.06;
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  // Recessed warm LED soffit light bar under shelter canopy
  const lightBar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.04, 0.16), mats.highBayLedMat);
  lightBar.position.set(0, 2.65, 0.05);
  group.add(lightBar);

  // Tempered glass rear & side windscreens with horizontal frosted safety mullions
  const backGlass = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.18, 0.04), mats.controlRoomGlass);
  backGlass.position.set(0, 1.36, -0.82);
  group.add(backGlass);
  const safetyStripe = new THREE.Mesh(new THREE.BoxGeometry(4.82, 0.14, 0.05), mats.truckTransitWrapMat);
  safetyStripe.position.set(0, 1.25, -0.82);
  group.add(safetyStripe);

  for (const sx of [-2.45, 2.45]) {
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.18, 1.48), mats.controlRoomGlass);
    sideGlass.position.set(sx, 1.36, -0.06);
    group.add(sideGlass);
  }

  // Oak-slat commuter bench + backlit Dearborn Plant Shuttle route timetable kiosk + steel trash bin
  const seat = new THREE.Mesh(createChamferedBoxGeo(2.8, 0.08, 0.46, 0.02, 2), mats.palletWoodMat);
  seat.position.set(-0.65, 0.52, -0.46);
  group.add(seat);
  for (const lx of [-1.75, 0.45]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.4), mats.structuralSteel);
    leg.position.set(lx, 0.26, -0.46);
    group.add(leg);
  }

  const kiosk = new THREE.Mesh(createChamferedBoxGeo(0.92, 1.62, 0.16, 0.025, 2), mats.structuralSteel);
  kiosk.position.set(1.55, 1.32, -0.74);
  group.add(kiosk);
  const mapScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.36), mats.cockpitSyncScreenMat);
  mapScreen.position.set(1.55, 1.32, -0.65);
  group.add(mapScreen);

  const trashBin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.88, 12), mats.structuralSteel);
  trashBin.position.set(3.25, 0.44, -0.55);
  trashBin.castShadow = true;
  group.add(trashBin);

  return group;
}

/**
 * Modern Ford Pro Commercial EV Pre-Delivery & Fleet DC Fast-Charging Solar Canopy
 * staged at the North-East Shipping Apron. Local pivot at bottom-center (Y = 0).
 */
export function buildEastEvChargingCanopy(mats: FordPlantMaterials): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Exterior_EastApron_FordProEVCanopy';

  // Raised concrete charger island curb
  const island = new THREE.Mesh(createChamferedBoxGeo(1.35, 0.18, 9.2, 0.03, 2), mats.concreteSidewalk);
  island.position.set(0, 0.09, 0);
  island.receiveShadow = true;
  group.add(island);

  // Twin V-braced architectural structural steel canopy columns + Ford Blue fascia header
  for (const cz of [-3.2, 3.2]) {
    const col = new THREE.Mesh(createChamferedBoxGeo(0.28, 3.85, 0.34, 0.03, 2), mats.structuralSteel);
    col.position.set(0, 2.02, cz);
    col.castShadow = true;
    group.add(col);
    for (const sx of [-1, 1]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 0.2), mats.structuralSteel);
      strut.position.set(sx * 0.82, 3.55, cz);
      strut.rotation.z = sx * 0.34;
      group.add(strut);
    }
  }

  // Cantilevered architectural solar canopy deck + Ford blue perimeter fascia trim + soffit LED strips
  const deck = new THREE.Mesh(createChamferedBoxGeo(6.4, 0.24, 10.6, 0.04, 2), mats.structuralSteel);
  deck.position.set(0, 4.02, 0);
  deck.rotation.z = 0.08;
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  const blueBand = new THREE.Mesh(createChamferedBoxGeo(6.48, 0.18, 10.68, 0.02, 2), mats.industrialBlue);
  blueBand.position.set(0, 4.04, 0);
  blueBand.rotation.z = 0.08;
  group.add(blueBand);

  const solarTop = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 10.1), mats.solarPanelMat);
  solarTop.rotation.x = -Math.PI * 0.5;
  solarTop.rotation.y = 0;
  solarTop.rotation.z = 0;
  const solarTilt = new THREE.Group();
  solarTilt.position.set(0, 4.16, 0);
  solarTilt.rotation.z = 0.08;
  solarTilt.add(solarTop);
  group.add(solarTilt);

  for (const lz of [-2.4, 2.4]) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.05, 0.18), mats.highBayLedMat);
    led.position.set(0, 3.88, lz);
    led.rotation.z = 0.08;
    group.add(led);
  }

  // 2 Sleek Ford Pro 150kW DC Fast-Charging Pedestals with glowing screens & coiled cables
  for (const pz of [-1.45, 1.45]) {
    const pedestal = new THREE.Mesh(createChamferedBoxGeo(0.46, 1.85, 0.62, 0.04, 2), mats.truckPaintWhite);
    pedestal.position.set(0, 1.1, pz);
    pedestal.castShadow = true;
    group.add(pedestal);

    const accent = new THREE.Mesh(createChamferedBoxGeo(0.48, 0.24, 0.64, 0.02, 2), mats.industrialBlue);
    accent.position.set(0, 1.86, pz);
    group.add(accent);

    for (const sx of [-0.24, 0.24]) {
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.26), mats.cockpitSyncScreenMat);
      screen.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      screen.position.set(sx, 1.38, pz);
      group.add(screen);
    }

    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.45, pz + 0.32),
      new THREE.Vector3(0.18, 0.92, pz + 0.58),
      new THREE.Vector3(0.06, 0.65, pz + 0.34),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 10, 0.022, 6, false), mats.tireRubber));
  }

  // Yellow protective corner bollards guarding EV island
  for (const bz of [-4.25, 4.25]) {
    const boll = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.95, 10), mats.safetyYellow);
    boll.position.set(0, 0.65, bz);
    group.add(boll);
  }

  return group;
}
