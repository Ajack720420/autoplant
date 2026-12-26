import * as THREE from 'three';
import { FORD_DIMS } from './fordPlantSpecs';
import { FordPlantMaterials } from './fordPlantMaterials';
import {
  buildAgvTugger,
  buildArticulatedRobot,
  buildCockpitModuleCarrierRack,
  buildCockpitTrimInspectionStation,
  buildColumnSafetyStation,
  buildDoorOffCarrierRack,
  buildElectricalSwitchboard,
  buildEvBatterySkidPallet,
  buildFordPickupTruck,
  buildHydraulicPowerPack,
  buildInspectionKioskCart,
  buildKittingCart,
  buildOperatorFloorMat,
  buildOpticalLightCurtain,
  buildOverheadBridgeCrane,
  buildOverheadCableBridge,
  buildOverheadMonorailCarrier,
  buildOverheadToolingFestoon,
  buildPalletCrateStack,
  buildPartsFlowRack,
  buildPedestalCoolingFan,
  buildPlantWorker,
  buildPlcControlCabinet,
  buildPowertrainDeckingLift,
  buildRollingToolChest,
  buildSafetyGateWithEstop,
  buildSqdcmTeamBoard,
  buildTireStackCarousel,
  buildTorqueArmStation,
  buildUrethaneDispenseUnit,
  buildWindshieldAFrameRack,
  createChamferedBoxGeo,
  createDomeBollardGeo,
  createIBeamGeo,
  createSlopedCurbGeo,
} from './fordPlantProps';
import {
  FORD_INTERIOR_CATWALK_EXHIBITS,
  FORD_INTERIOR_CEILING_FANS,
  FORD_INTERIOR_COLUMN_REELS,
  FORD_INTERIOR_DRESS_PACKS,
  FORD_INTERIOR_EOAT_RACKS,
  FORD_INTERIOR_FIRE_CABINETS,
  FORD_INTERIOR_SPINE_ISLANDS,
  FORD_INTERIOR_STATION_ARCHES,
  FORD_INTERIOR_TUNNEL_ARCHES,
  FORD_INTERIOR_TUNNEL_BENCHES,
  FORD_INTERIOR_TUNNEL_PITS,
  FORD_INTERIOR_VISION_RIGS,
  FORD_INTERIOR_WELD_SHIELDS,
} from './fordInteriorLayout';
import {
  buildCatwalkGalleryBaffleCanopy,
  buildCatwalkHeritageDisplay,
  buildCatwalkTourBench,
  buildCatwalkViewingBinoculars,
  buildCatwalkVisitorMapLectern,
  buildCenterSpineStationIsland,
  buildColumnAirHoseReelStation,
  buildEoatCalibrationRack,
  buildHvlsCeilingFan,
  buildMarriageFumeExtractHood,
  buildNorthFocalWallMarquee,
  buildQualityLaserScanArch,
  buildRobotDressPackUmbilical,
  buildRobotRiserPlinth,
  buildRoboticsVisionCameraRig,
  buildSkilletWheelCradleSet,
  buildStationTaktHeaderArch,
  buildTunnelPaintAuditBench,
  buildTunnelUnderbodyInspectionPit,
  buildWallFireHoseCabinetAndExit,
  buildWeldSparkShieldScreen,
} from './fordInteriorProps';

export interface BuiltFordInterior {
  interiorRoot: THREE.Group;
  highBayFixturesGroup: THREE.Group;
  vehiclesGroup: THREE.Group;
  robotsAndWorkersGroup: THREE.Group;
  mezzanineAndGearGroup: THREE.Group;
}

export function buildFordPlantInterior(mats: FordPlantMaterials): BuiltFordInterior {
  const interiorRoot = new THREE.Group();
  interiorRoot.name = 'FordPlant_Interior_Root';

  const highBayFixturesGroup = new THREE.Group();
  highBayFixturesGroup.name = 'Static_Interior_HighBayFixturesAndMEP';
  interiorRoot.add(highBayFixturesGroup);

  const vehiclesGroup = new THREE.Group();
  vehiclesGroup.name = 'Props_AssemblyLine_Vehicles';
  interiorRoot.add(vehiclesGroup);

  const robotsAndWorkersGroup = new THREE.Group();
  robotsAndWorkersGroup.name = 'Props_Robotics_And_PlantWorkers';
  interiorRoot.add(robotsAndWorkersGroup);

  const mezzanineAndGearGroup = new THREE.Group();
  mezzanineAndGearGroup.name = 'Props_CatwalkMezzanine_And_Logistics';
  interiorRoot.add(mezzanineAndGearGroup);

  const addBox = (
    parent: THREE.Group,
    bw: number,
    bh: number,
    bd: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    castShadow = true,
  ): THREE.Mesh => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // =========================================================================
  // 1. 110M SEALED EPOXY ASSEMBLY FLOOR + DUAL-LINE OSHA WALKWAY STRIPING
  // =========================================================================
  const floor = new THREE.Mesh(new THREE.BoxGeometry(109.6, 0.16, 109.6), mats.epoxyFloor);
  floor.position.set(0, -0.08, 0);
  floor.receiveShadow = true;
  floor.name = 'Interior_SealedEpoxyFloor';
  interiorRoot.add(floor);

  // Continuous OSHA Green Pedestrian Walkways flanking center AGV corridor & outer logistics lanes
  for (const [wx, wWidth] of [
    [-19.2, 1.25],
    [-2.15, 1.15],
    [2.15, 1.15],
    [19.2, 1.25],
  ] as const) {
    const walkway = new THREE.Mesh(new THREE.PlaneGeometry(wWidth, 98.0), mats.greenWalkwayMat);
    walkway.rotation.x = -Math.PI * 0.5;
    walkway.position.set(wx, 0.011, 0);
    walkway.receiveShadow = true;
    interiorRoot.add(walkway);
  }

  // Painted Floor AGV / Forklift Lane Warning Stencils on clean epoxy lanes
  for (const [sx, sz, sw, sd, rotZ] of [
    [-0.92, 10.0, 1.1, 0.56, 0],
    [0.92, 28.0, 1.1, 0.56, Math.PI],
    [0.92, -16.0, 1.1, 0.56, 0],
    [-0.92, -30.0, 1.1, 0.56, Math.PI],
    [-21.5, 22.0, 2.2, 1.1, 0],
    [-21.5, -4.0, 2.2, 1.1, Math.PI],
    [21.5, 26.0, 2.2, 1.1, 0],
    [21.5, -6.0, 2.2, 1.1, Math.PI],
  ] as const) {
    const stencil = new THREE.Mesh(new THREE.PlaneGeometry(sw, sd), mats.floorStencilMat);
    stencil.rotation.x = -Math.PI * 0.5;
    stencil.rotation.z = rotZ;
    stencil.position.set(sx, 0.015, sz);
    interiorRoot.add(stencil);
  }

  // Continuous OSHA Yellow/Black safety walkway ribbons flanking Line 1, Line 2 & Logistics aisles
  for (const tx of [-24.5, -11.4, -4.6, 4.6, 11.4, 24.5]) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 102.0), mats.safetyTape);
    strip.rotation.x = -Math.PI * 0.5;
    strip.position.set(tx, 0.012, 0);
    interiorRoot.add(strip);
  }
  // Recessed galvanized drainage & utility trench grates running down the center spine & flanking lines
  for (const gx of [-12.55, 0.0, 12.55]) {
    const grate = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 98.0), mats.floorGrateMat);
    grate.rotation.x = -Math.PI * 0.5;
    grate.position.set(gx, 0.01, 0);
    grate.receiveShadow = true;
    interiorRoot.add(grate);
  }
  // Cross-aisle pedestrian crossings across the 102m floor
  for (const cz of [-26.0, -6.0, 14.0, 34.0]) {
    for (const cx of [-18.0, 0.0, 18.0]) {
      const cross = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 0.26), mats.safetyTape);
      cross.rotation.x = -Math.PI * 0.5;
      cross.position.set(cx, 0.014, cz);
      interiorRoot.add(cross);
    }
  }

  // Continuous soft-feathered floor contact-shadow AO strips grounding skillet curbs, perimeter walls & East mezzanine
  const skilletAoStripGeo = new THREE.PlaneGeometry(1.05, FORD_DIMS.skilletLength + 0.6);
  skilletAoStripGeo.rotateX(-Math.PI * 0.5);
  for (const [ax, rotY] of [
    [-11.58, Math.PI],
    [-4.42, 0],
    [4.42, Math.PI],
    [11.58, 0],
  ] as const) {
    const aoStrip = new THREE.Mesh(skilletAoStripGeo, mats.contactAoStripMat);
    aoStrip.position.set(ax, 0.008, 0);
    aoStrip.rotation.y = rotY;
    interiorRoot.add(aoStrip);
  }
  const wallAoStripGeo = new THREE.PlaneGeometry(1.45, 108.4);
  wallAoStripGeo.rotateX(-Math.PI * 0.5);
  for (const [wx, wz, rotY] of [
    [-53.9, 0, 0],
    [53.9, 0, Math.PI],
    [0, -53.9, -Math.PI * 0.5],
    [0, 53.9, Math.PI * 0.5],
  ] as const) {
    const wallAo = new THREE.Mesh(wallAoStripGeo, mats.contactAoStripMat);
    wallAo.position.set(wx, 0.008, wz);
    wallAo.rotation.y = rotY;
    interiorRoot.add(wallAo);
  }
  const mezShadowGeo = new THREE.PlaneGeometry(16.2, 66.5);
  mezShadowGeo.rotateX(-Math.PI * 0.5);
  const mezShadowPad = new THREE.Mesh(mezShadowGeo, mats.mezzanineShadowMat);
  mezShadowPad.position.set(32.0, 0.007, 0);
  interiorRoot.add(mezShadowPad);

  // Interior Painted Industrial Dado Wainscot (1.5m Ford Slate + Rubber cove base + Beveled Yellow safety rail)
  const addWainscotSegment = (bw: number, bd: number, x: number, z: number) => {
    addBox(interiorRoot, bw, 1.48, bd, x, 0.74, z, mats.wainscotSlate, false);
    addBox(interiorRoot, bw + 0.02, 0.12, bd + 0.02, x, 0.06, z, mats.chassisFrameBlack, false);
    const cap = new THREE.Mesh(
      createChamferedBoxGeo(bw + 0.03, 0.11, bd + 0.03, 0.018, 2),
      mats.safetyYellow,
    );
    cap.position.set(x, 1.535, z);
    interiorRoot.add(cap);
  };
  // North interior wall segments flanking dual roll-out doors (X = -8 & +8)
  addWainscotSegment(43.2, 0.08, -33.1, -54.64);
  addWainscotSegment(9.6, 0.08, 0.0, -54.64);
  addWainscotSegment(43.2, 0.08, 33.1, -54.64);
  // Heavy-duty domed yellow crash bollards + galvanized coil-door tracks, hoods, hooded traffic lights & backlit headers
  const rollOutBollardGeo = createDomeBollardGeo(0.115, 1.15);
  const bollardRingGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.08, 16);
  const bollardBaseGeo = new THREE.CylinderGeometry(0.16, 0.175, 0.045, 16);
  const trafficBoxGeo = createChamferedBoxGeo(0.24, 0.58, 0.2, 0.022);
  const lampVisorGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.09, 14, 1, true, -Math.PI * 0.55, Math.PI * 1.1);
  const addInteriorBollard = (bx: number, bz: number) => {
    const baseFlange = new THREE.Mesh(bollardBaseGeo, mats.chassisFrameBlack);
    baseFlange.position.set(bx, 0.022, bz);
    interiorRoot.add(baseFlange);

    const bollard = new THREE.Mesh(rollOutBollardGeo, mats.safetyYellow);
    bollard.position.set(bx, 0, bz);
    bollard.castShadow = true;
    interiorRoot.add(bollard);

    for (const ry of [0.74, 0.92]) {
      const band = new THREE.Mesh(bollardRingGeo, mats.chassisFrameBlack);
      band.position.set(bx, ry, bz);
      interiorRoot.add(band);
    }
  };
  for (const bx of [-11.35, -4.65, 4.65, 11.35]) {
    addInteriorBollard(bx, -54.1);
  }
  const rollOutHeaderCabinetGeo = createChamferedBoxGeo(6.28, 0.82, 0.18, 0.025, 2);
  for (const lineX of [FORD_DIMS.line1X, FORD_DIMS.line2X]) {
    for (const side of [-1, 1]) {
      addBox(interiorRoot, 0.14, 4.82, 0.18, lineX + side * 3.07, 2.41, -54.56, mats.conduitGalvanized, false);
    }
    // Overhead galvanized coil-door hood box & chamfered backlit "ROLL-OUT GATE" header
    const hood = new THREE.Mesh(createChamferedBoxGeo(6.44, 0.56, 0.54, 0.03), mats.conduitGalvanized);
    hood.position.set(lineX, 5.08, -54.44);
    hood.castShadow = true;
    interiorRoot.add(hood);
    const headerCab = new THREE.Mesh(rollOutHeaderCabinetGeo, mats.chassisFrameBlack);
    headerCab.position.set(lineX, 5.8, -54.44);
    interiorRoot.add(headerCab);
    const doorHeader = new THREE.Mesh(new THREE.PlaneGeometry(6.08, 0.68), mats.rollOutDoorSignMat);
    doorHeader.position.set(lineX, 5.8, -54.34);
    interiorRoot.add(doorHeader);
    // Hooded Red/Green interior dock status traffic signal box
    const signalHousing = new THREE.Mesh(trafficBoxGeo, mats.chassisFrameBlack);
    signalHousing.position.set(lineX + 3.42, 3.25, -54.5);
    interiorRoot.add(signalHousing);
    for (const [ly, lMat] of [
      [3.11, mats.andonGreenMat],
      [3.39, mats.beaconRedMat],
    ] as const) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), lMat);
      lamp.scale.set(1, 1, 0.45);
      lamp.position.set(lineX + 3.42, ly, -54.4);
      interiorRoot.add(lamp);
      const visor = new THREE.Mesh(lampVisorGeo, mats.chassisFrameBlack);
      visor.rotation.x = Math.PI * 0.5;
      visor.position.set(lineX + 3.42, ly + 0.015, -54.37);
      interiorRoot.add(visor);
    }
  }

  // Architectural North Wall Center Focal KPI & Zero-Defect Quality Marquee (between dual roll-out doors)
  const northMarquee = buildNorthFocalWallMarquee(mats, 'Interior_NorthFocalWallMarquee');
  northMarquee.position.set(0, 0, -54.58);
  interiorRoot.add(northMarquee);

  // 4 Industrial 480V MCC Electrical Switchboard Cabinets with Vertical Conduit Risers along North & West Walls
  for (const [ex, ez, rotY, eName] of [
    [-21.5, -54.2, 0, 'Interior_MCCSwitchboard_NorthW'],
    [21.5, -54.2, 0, 'Interior_MCCSwitchboard_NorthE'],
    [-54.2, 14.0, Math.PI * 0.5, 'Interior_MCCSwitchboard_WestS'],
    [-54.2, -18.0, Math.PI * 0.5, 'Interior_MCCSwitchboard_WestN'],
  ] as const) {
    const mcc = buildElectricalSwitchboard(mats, eName);
    mcc.position.set(ex, 0, ez);
    mcc.rotation.y = rotY;
    interiorRoot.add(mcc);
  }
  // West & East interior dado bands between shipping docks
  for (const [sz, sd] of [
    [-46.0, 17.2],
    [-21.0, 19.2],
    [9.0, 27.2],
    [42.0, 25.2],
  ] as const) {
    addWainscotSegment(0.08, sd, -54.64, sz);
  }
  for (const [sz, sd] of [
    [-49.8, 9.8],
    [-34.0, 10.2],
    [-18.0, 10.2],
    [-2.0, 10.2],
    [14.0, 10.2],
    [30.0, 10.2],
    [47.8, 13.8],
  ] as const) {
    addWainscotSegment(0.08, sd, 54.64, sz);
  }

  // Interior Galvanized Coil-Door Tracks, Beveled Coil Hood Drums, Crash Bollards & Dock Signals on East & West Bays
  const eastHoodGeo = createChamferedBoxGeo(0.52, 0.54, 5.65, 0.03, 2);
  const westHoodGeo = createChamferedBoxGeo(0.52, 0.54, 6.45, 0.03, 2);
  const sideTrackGeo = createChamferedBoxGeo(0.16, 4.66, 0.14, 0.015, 2);
  const addInteriorSideBayHardware = (wallInnerX: number, inwardX: number, bayZ: number, bayW: number, hoodGeo: THREE.BufferGeometry) => {
    for (const side of [-1, 1]) {
      const track = new THREE.Mesh(sideTrackGeo, mats.conduitGalvanized);
      track.position.set(wallInnerX + inwardX * 0.06, 2.33, bayZ + side * (bayW * 0.5 + 0.07));
      interiorRoot.add(track);
      addInteriorBollard(wallInnerX + inwardX * 0.52, bayZ + side * (bayW * 0.5 + 0.34));
    }
    const hood = new THREE.Mesh(hoodGeo, mats.conduitGalvanized);
    hood.position.set(wallInnerX + inwardX * 0.24, 4.92, bayZ);
    hood.castShadow = true;
    interiorRoot.add(hood);
    // Interior Red/Green dock lock indicator panel
    const sigBox = new THREE.Mesh(trafficBoxGeo, mats.chassisFrameBlack);
    sigBox.rotation.y = inwardX < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    sigBox.position.set(wallInnerX + inwardX * 0.12, 3.15, bayZ + bayW * 0.5 + 0.45);
    interiorRoot.add(sigBox);
    for (const [ly, lMat] of [
      [3.01, mats.andonGreenMat],
      [3.29, mats.beaconRedMat],
    ] as const) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), lMat);
      lamp.position.set(wallInnerX + inwardX * 0.22, ly, bayZ + bayW * 0.5 + 0.45);
      interiorRoot.add(lamp);
    }
  };
  for (const bayZ of [-42.0, -26.0, -10.0, 6.0, 22.0, 38.0]) {
    addInteriorSideBayHardware(54.62, -1, bayZ, 5.2, eastHoodGeo);
  }
  for (const bayZ of [-34.0, -8.0, 26.0]) {
    addInteriorSideBayHardware(-54.62, 1, bayZ, 6.0, westHoodGeo);
  }

  // =========================================================================
  // 2. STRUCTURAL H-COLUMNS, WARREN STEEL ROOF TRUSSES, DUCTS & HIGH-BAY LEDS
  // =========================================================================
  const colTopY = FORD_DIMS.eaveY; // 13.0m
  const hColumnGeo = createIBeamGeo(0.46, 0.46, colTopY);
  hColumnGeo.rotateX(Math.PI * 0.5);
  const kneeBraceGeo = createChamferedBoxGeo(0.18, 2.34, 0.2, 0.024, 2);
  const gussetPlateGeo = createChamferedBoxGeo(0.42, 0.42, 0.26, 0.02, 2);
  const colGuardGeo = createChamferedBoxGeo(0.58, 1.32, 0.58, 0.085, 3);
  const colGuardCapGeo = createChamferedBoxGeo(0.52, 0.08, 0.52, 0.032, 2);
  const colGuardBandGeo = createChamferedBoxGeo(0.604, 0.065, 0.604, 0.022, 2);
  const colBaseGeo = createChamferedBoxGeo(0.82, 0.075, 0.82, 0.02, 2);
  const colNemaGeo = createChamferedBoxGeo(0.18, 0.44, 0.3, 0.022, 2);
  const colAoGeo = new THREE.PlaneGeometry(2.45, 2.45);
  colAoGeo.rotateX(-Math.PI * 0.5);
  for (const cx of FORD_DIMS.columnRowXs) {
    for (const cz of FORD_DIMS.columnRowZs) {
      const colAo = new THREE.Mesh(colAoGeo, mats.aoCircleMat);
      colAo.position.set(cx, 0.009, cz);
      interiorRoot.add(colAo);
      const hCol = new THREE.Mesh(hColumnGeo, mats.structuralSteel);
      hCol.position.set(cx, colTopY * 0.5, cz);
      hCol.castShadow = true;
      hCol.receiveShadow = true;
      interiorRoot.add(hCol);
      const colGuard = new THREE.Mesh(colGuardGeo, mats.safetyYellow);
      colGuard.position.set(cx, 0.66, cz);
      colGuard.castShadow = true;
      colGuard.receiveShadow = true;
      interiorRoot.add(colGuard);
      const colGuardCap = new THREE.Mesh(colGuardCapGeo, mats.safetyYellow);
      colGuardCap.position.set(cx, 1.34, cz);
      interiorRoot.add(colGuardCap);
      for (const by of [0.36, 0.96]) {
        const band = new THREE.Mesh(colGuardBandGeo, mats.chassisFrameBlack);
        band.position.set(cx, by, cz);
        interiorRoot.add(band);
      }
      // Bolted structural steel column baseplate & 4 corner anchor bolts
      const colBase = new THREE.Mesh(colBaseGeo, mats.chassisFrameBlack);
      colBase.position.set(cx, 0.038, cz);
      colBase.receiveShadow = true;
      interiorRoot.add(colBase);
      for (const bx of [-0.32, 0.32]) {
        for (const bz of [-0.32, 0.32]) {
          const anchor = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.12, 6), mats.chromeHardware);
          anchor.position.set(cx + bx, 0.07, cz + bz);
          interiorRoot.add(anchor);
        }
      }
      // Vertical galvanized conduit drop & chamfered NEMA column disconnect box on central hall columns
      if (Math.abs(cx) === 18.0) {
        const inward = cx < 0 ? 1 : -1;
        const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, colTopY - 1.8, 8), mats.conduitGalvanized);
        conduit.position.set(cx + inward * 0.24, (colTopY + 1.8) * 0.5, cz + 0.15);
        interiorRoot.add(conduit);
        const nemaBox = new THREE.Mesh(colNemaGeo, mats.plcCabinetGray);
        nemaBox.position.set(cx + inward * 0.25, 1.85, cz + 0.15);
        interiorRoot.add(nemaBox);
        const disconnectLever = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.03), mats.firePipeRed);
        disconnectLever.position.set(cx + inward * 0.35, 1.9, cz + 0.23);
        interiorRoot.add(disconnectLever);

        // Chamfered diagonal structural steel knee-brace & bolted gusset plates tying H-column to roof truss chord
        const gusset = new THREE.Mesh(kneeBraceGeo, mats.structuralSteel);
        gusset.position.set(cx + inward * 0.85, FORD_DIMS.trussBottomY - 0.85, cz);
        gusset.rotation.z = inward * Math.PI * 0.25;
        highBayFixturesGroup.add(gusset);
        const lowerPlate = new THREE.Mesh(gussetPlateGeo, mats.chassisFrameBlack);
        lowerPlate.position.set(cx + inward * 0.22, FORD_DIMS.trussBottomY - 1.52, cz);
        highBayFixturesGroup.add(lowerPlate);
        const upperPlate = new THREE.Mesh(gussetPlateGeo, mats.chassisFrameBlack);
        upperPlate.position.set(cx + inward * 1.52, FORD_DIMS.trussBottomY - 0.12, cz);
        highBayFixturesGroup.add(upperPlate);
      }
    }

    // Longitudinal Steel Crane & Truss Girders along 109m Z
    addBox(highBayFixturesGroup, 0.34, 0.54, 108.8, cx, FORD_DIMS.trussBottomY + 0.27, 0, mats.structuralSteel);
  }

  // Ford Dearborn Column Bay Numbering Plaques facing central assembly hall (X = ±17.71, Y = 3.35m)
  for (const cz of [-40.5, -13.5, 13.5, 40.5]) {
    for (const [px, rotY] of [
      [-17.71, Math.PI * 0.5],
      [17.71, -Math.PI * 0.5],
    ] as const) {
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.74), mats.columnBaySignMat);
      plaque.position.set(px, 3.35, cz);
      plaque.rotation.y = rotY;
      interiorRoot.add(plaque);
    }
  }

  // Mount Safety Standard Wall Posters & Fire/Eyewash Safety Stations onto aisle columns (clear of central 36m span)
  for (const [px, pz, rotY] of [
    [-17.71, 13.5, Math.PI * 0.5],
    [17.71, -13.5, -Math.PI * 0.5],
    [-17.71, 0.0, Math.PI * 0.5],
  ] as const) {
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.96), mats.safetyPosterMat);
    poster.position.set(px, 2.3, pz);
    poster.rotation.y = rotY;
    interiorRoot.add(poster);
  }
  for (const [sx, sz, rotY, sName] of [
    [-17.72, -27.0, Math.PI * 0.5, 'SafetyStation_W_N'],
    [-17.72, -13.5, Math.PI * 0.5, 'SafetyStation_W_Mid'],
    [-17.72, 27.0, Math.PI * 0.5, 'SafetyStation_W_S'],
    [17.72, -27.0, -Math.PI * 0.5, 'SafetyStation_E_N'],
    [17.72, 0.0, -Math.PI * 0.5, 'SafetyStation_E_Mid'],
    [17.72, 27.0, -Math.PI * 0.5, 'SafetyStation_E_S'],
  ] as const) {
    const station = buildColumnSafetyStation(mats, sName);
    station.position.set(sx, 0, sz);
    station.rotation.y = rotY;
    interiorRoot.add(station);
  }

  // Column-Mounted Retractable Compressed-Air Hose Reels & Regulator Manifolds + Perimeter Fire-Hose / EXIT Cabinets
  for (const reelSpec of FORD_INTERIOR_COLUMN_REELS) {
    const reel = buildColumnAirHoseReelStation(mats, reelSpec.label);
    reel.position.set(reelSpec.x, reelSpec.y, reelSpec.z);
    reel.rotation.y = reelSpec.rotY ?? 0;
    interiorRoot.add(reel);
  }
  for (const cabSpec of FORD_INTERIOR_FIRE_CABINETS) {
    const includeExit = cabSpec.z < -50.0;
    const cab = buildWallFireHoseCabinetAndExit(mats, includeExit, cabSpec.label);
    cab.position.set(cabSpec.x, cabSpec.y, cabSpec.z);
    cab.rotation.y = cabSpec.rotY ?? 0;
    interiorRoot.add(cab);
  }

  // Full-Span (108m) Warren Steel Roof Trusses across every Z column row
  const trussBottomY = FORD_DIMS.trussBottomY; // 11.4m
  const trussTopY = FORD_DIMS.eaveY - 0.15; // 12.85m
  for (const tz of FORD_DIMS.columnRowZs) {
    addBox(highBayFixturesGroup, 108.0, 0.2, 0.22, 0, trussBottomY, tz, mats.trussSteelLight);
    addBox(highBayFixturesGroup, 108.0, 0.2, 0.22, 0, trussTopY, tz, mats.trussSteelLight);
    for (let x = -50.4; x <= 50.4; x += 4.2) {
      addBox(highBayFixturesGroup, 0.11, trussTopY - trussBottomY, 0.12, x, (trussBottomY + trussTopY) * 0.5, tz, mats.trussSteelLight, false);
      const diag = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.7, 0.1), mats.trussSteelLight);
      diag.position.set(x + 2.1, (trussBottomY + trussTopY) * 0.5, tz);
      diag.rotation.z = Math.round(x) % 8 === 0 ? 0.96 : -0.96;
      highBayFixturesGroup.add(diag);
    }
  }

  // Exposed Spiral Galvanized HVAC Ducts (with Flanged Collars, Hanger Rods & Supply Air Diffusers) + Red Fire-Suppression Mains
  for (const dx of [-44.0, -22.0, 22.0, 44.0]) {
    const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 104.0, 14), mats.hvacDuct);
    duct.rotation.x = Math.PI * 0.5;
    duct.position.set(dx, 10.75, 0);
    highBayFixturesGroup.add(duct);

    for (const cz of FORD_DIMS.columnRowZs) {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.14, 14), mats.structuralSteel);
      collar.rotation.x = Math.PI * 0.5;
      collar.position.set(dx, 10.75, cz);
      highBayFixturesGroup.add(collar);
      for (const hx of [-0.48, 0.48]) {
        addBox(highBayFixturesGroup, 0.03, 1.85, 0.03, dx + hx, 11.82, cz, mats.structuralSteel, false);
      }
    }
    const diffuserNeckGeo = new THREE.CylinderGeometry(0.28, 0.32, 0.22, 14);
    const diffuserPlenumGeo = createChamferedBoxGeo(0.74, 0.28, 1.12, 0.028);
    const diffuserFlangeGeo = createChamferedBoxGeo(0.84, 0.05, 1.22, 0.014);
    const diffuserZs = dx === 22.0 ? [-40.5, -13.5, 2.5, 40.5] : [-40.5, -13.5, 13.5, 40.5];
    for (const dz of diffuserZs) {
      const neck = new THREE.Mesh(diffuserNeckGeo, mats.structuralSteel);
      neck.position.set(dx, 10.28, dz);
      highBayFixturesGroup.add(neck);

      const plenum = new THREE.Mesh(diffuserPlenumGeo, mats.conduitGalvanized);
      plenum.position.set(dx, 10.08, dz);
      highBayFixturesGroup.add(plenum);

      const flange = new THREE.Mesh(diffuserFlangeGeo, mats.structuralSteel);
      flange.position.set(dx, 9.91, dz);
      highBayFixturesGroup.add(flange);

      addBox(highBayFixturesGroup, 0.66, 0.03, 1.0, dx, 9.88, dz, mats.chassisFrameBlack, false);
      for (const lz of [-0.4, -0.2, 0, 0.2, 0.4]) {
        const vane = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.035, 0.024), mats.conduitGalvanized);
        vane.position.set(dx, 9.865, dz + lz);
        vane.rotation.x = 0.25;
        highBayFixturesGroup.add(vane);
      }
    }
  }
  const pipeCouplingGeo = new THREE.CylinderGeometry(0.118, 0.118, 0.16, 12);
  const pipeHangerGeo = new THREE.CylinderGeometry(0.016, 0.016, 1.9, 6);
  for (const fx of [-48.0, -29.0, -13.5, 0.0, 13.5, 29.0, 48.0]) {
    const firePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 105.0, 12), mats.firePipeRed);
    firePipe.rotation.x = Math.PI * 0.5;
    firePipe.position.set(fx, 10.95, 0);
    highBayFixturesGroup.add(firePipe);
    for (const cz of FORD_DIMS.columnRowZs) {
      const coupling = new THREE.Mesh(pipeCouplingGeo, mats.chassisFrameBlack);
      coupling.rotation.x = Math.PI * 0.5;
      coupling.position.set(fx, 10.95, cz);
      highBayFixturesGroup.add(coupling);
      const hanger = new THREE.Mesh(pipeHangerGeo, mats.structuralSteel);
      hanger.position.set(fx, 11.9, cz);
      highBayFixturesGroup.add(hanger);
    }
  }
  // Transverse red fire-sprinkler branch pipes & lathed brass/chrome pendant deflector rosettes across central hall
  const dropStemGeo = new THREE.CylinderGeometry(0.022, 0.026, 0.14, 10);
  const deflectorRosetteGeo = new THREE.CylinderGeometry(0.056, 0.048, 0.02, 12);
  for (const fz of [-34.0, -14.0, 6.0, 26.0]) {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 34.0, 10), mats.firePipeRed);
    branch.rotation.z = Math.PI * 0.5;
    branch.position.set(0, 10.82, fz);
    highBayFixturesGroup.add(branch);
    for (const sx of [-13.5, -6.75, 0.0, 6.75, 13.5]) {
      const tee = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.14, 10), mats.firePipeRed);
      tee.rotation.z = Math.PI * 0.5;
      tee.position.set(sx, 10.82, fz);
      highBayFixturesGroup.add(tee);
      const head = new THREE.Mesh(dropStemGeo, mats.chromeHardware);
      head.position.set(sx, 10.71, fz);
      highBayFixturesGroup.add(head);
      const rosette = new THREE.Mesh(deflectorRosetteGeo, mats.chromeHardware);
      rosette.position.set(sx, 10.63, fz);
      highBayFixturesGroup.add(rosette);
    }
  }

  // 28 Sculpted Die-Cast Aluminum LED High-Bay Fixtures with Chamfered Glare Shrouds, Cooling Fins & V-Sling Cables
  const highBayY = trussBottomY - 0.35;
  const hbShroudGeo = createChamferedBoxGeo(1.98, 0.22, 3.74, 0.045);
  const hbDriverGeo = createChamferedBoxGeo(0.62, 0.16, 3.32, 0.025);
  const hbFinGeo = createChamferedBoxGeo(0.06, 0.1, 3.24, 0.01);
  const hbCableGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.56, 6);
  const hbLensGeo = new THREE.PlaneGeometry(1.68, 3.38);
  const addHighBayFixture = (hx: number, hz: number) => {
    const shroud = new THREE.Mesh(hbShroudGeo, mats.chassisFrameBlack);
    shroud.position.set(hx, highBayY + 0.11, hz);
    shroud.name = `Fixture_HighBay_${Math.round(hx)}_${Math.round(hz)}`;
    highBayFixturesGroup.add(shroud);

    const driver = new THREE.Mesh(hbDriverGeo, mats.conduitGalvanized);
    driver.position.set(hx, highBayY + 0.26, hz);
    highBayFixturesGroup.add(driver);

    for (const fx of [-0.55, -0.28, 0.28, 0.55]) {
      const fin = new THREE.Mesh(hbFinGeo, mats.structuralSteel);
      fin.position.set(hx + fx, highBayY + 0.24, hz);
      highBayFixturesGroup.add(fin);
    }
    for (const sz of [-1.35, 1.35]) {
      for (const sx of [-0.24, 0.24]) {
        const cable = new THREE.Mesh(hbCableGeo, mats.chromeHardware);
        cable.position.set(hx + sx * 0.5, highBayY + 0.52, hz + sz);
        cable.rotation.z = sx > 0 ? 0.36 : -0.36;
        highBayFixturesGroup.add(cable);
      }
    }
    const lens = new THREE.Mesh(hbLensGeo, mats.highBayLedMat);
    lens.rotation.x = Math.PI * 0.5;
    lens.position.set(hx, highBayY - 0.005, hz);
    highBayFixturesGroup.add(lens);
  };
  for (const hx of [-11.5, 0.0, 11.5]) {
    for (const hz of [-42.0, -25.0, -8.0, 9.0, 26.0, 42.0]) {
      addHighBayFixture(hx, hz);
    }
  }
  for (const bx of [-36.0, 36.0]) {
    for (const bz of [-40.0, -20.0, 0.0, 20.0, 40.0]) {
      addHighBayFixture(bx, bz);
    }
  }

  // Subtle Fresnel-faded 5000K volumetric atmospheric light shafts descending from central & side high-bay LED fixtures
  const shaftGeo = new THREE.CylinderGeometry(1.15, 3.9, 8.6, 18, 1, true);
  for (const sx of [-11.5, 0.0, 11.5]) {
    for (const sz of [-25.0, -8.0, 9.0, 26.0]) {
      const shaft = new THREE.Mesh(shaftGeo, mats.highBayShaftMat);
      shaft.position.set(sx, highBayY - 4.38, sz);
      shaft.renderOrder = 4;
      highBayFixturesGroup.add(shaft);
    }
  }
  for (const sx of [-36.0, 36.0]) {
    for (const sz of [-20.0, 0.0, 20.0]) {
      const shaft = new THREE.Mesh(shaftGeo, mats.highBayShaftMat);
      shaft.position.set(sx, highBayY - 4.38, sz);
      shaft.renderOrder = 4;
      highBayFixturesGroup.add(shaft);
    }
  }

  // 3 Overhead Power-and-Free Monorail Carrier Extruded Wide-Flange I-Beam Tracks (Y = 7.4m)
  const monorailTrackGeo = createIBeamGeo(0.28, 0.4, 100.0);
  const monorailClampGeo = createChamferedBoxGeo(0.36, 0.14, 0.24, 0.02);
  const monorailDropGeo = new THREE.CylinderGeometry(0.048, 0.048, 3.85, 8);
  for (const mx of [-29.0, -15.2, 15.2]) {
    const track = new THREE.Mesh(monorailTrackGeo, mats.safetyYellow);
    track.position.set(mx, FORD_DIMS.monorailY, 0);
    track.castShadow = true;
    highBayFixturesGroup.add(track);
    for (let hz = -44.0; hz <= 44.0; hz += 11.0) {
      const clamp = new THREE.Mesh(monorailClampGeo, mats.structuralSteel);
      clamp.position.set(mx, FORD_DIMS.monorailY + 0.24, hz);
      highBayFixturesGroup.add(clamp);
      const hanger = new THREE.Mesh(monorailDropGeo, mats.structuralSteel);
      hanger.position.set(mx, FORD_DIMS.monorailY + 2.15, hz);
      highBayFixturesGroup.add(hanger);
    }
  }

  // Extruded Wide-Flange Crane Runway Girders along X = ±17.65m + Twin 15-Ton Yellow Overhead Bridge Cranes spanning 35.1m
  const runwayGirderGeo = createIBeamGeo(0.38, 0.5, 106.0);
  const runwayCorbelGeo = createChamferedBoxGeo(0.74, 0.42, 0.38, 0.03);
  for (const rx of [-17.65, 17.65]) {
    const girder = new THREE.Mesh(runwayGirderGeo, mats.structuralSteel);
    girder.position.set(rx, 8.95, 0);
    girder.castShadow = true;
    highBayFixturesGroup.add(girder);
    for (const cz of FORD_DIMS.columnRowZs) {
      const corbel = new THREE.Mesh(runwayCorbelGeo, mats.structuralSteel);
      corbel.position.set(rx > 0 ? 17.75 : -17.75, 8.58, cz);
      highBayFixturesGroup.add(corbel);
    }
  }
  const bridgeCraneSouth = buildOverheadBridgeCrane(mats, 35.1, 9.55, -7.8, 'Interior_OverheadBridgeCrane_South');
  bridgeCraneSouth.position.set(0, 0, 16.0);
  highBayFixturesGroup.add(bridgeCraneSouth);

  const bridgeCraneNorth = buildOverheadBridgeCrane(mats, 35.1, 9.55, 7.6, 'Interior_OverheadBridgeCrane_North');
  bridgeCraneNorth.position.set(0, 0, -25.0);
  highBayFixturesGroup.add(bridgeCraneNorth);

  // 4 Overhead Pneumatic & Power Tooling Festoon Rails with coiled air hoses & station monitors (clear south of Quality Tunnels)
  for (const [fx, fLabel] of [
    [-11.35, 'Festoon_L1_West'],
    [-4.65, 'Festoon_L1_East'],
    [4.65, 'Festoon_L2_West'],
    [11.35, 'Festoon_L2_East'],
  ] as const) {
    const festoon = buildOverheadToolingFestoon(mats, 66.0, 5.15, fLabel);
    festoon.position.set(fx, 0, 3.5);
    highBayFixturesGroup.add(festoon);
  }

  // 4 Suspended Assembly Station Takt-Time Gate Arches spanning across Line 1 & Line 2 festoons
  for (const archSpec of FORD_INTERIOR_STATION_ARCHES) {
    const arch = buildStationTaktHeaderArch(mats, archSpec.label);
    arch.position.set(archSpec.lineX, archSpec.y, archSpec.z);
    highBayFixturesGroup.add(arch);
  }

  // 4 Giant 5.2m 6-Blade Industrial HVLS Circulation Ceiling Fans in West & East Bays (clear of central cranes & trusses)
  for (const fanSpec of FORD_INTERIOR_CEILING_FANS) {
    const hvls = buildHvlsCeilingFan(mats, fanSpec.diameter, fanSpec.label);
    hvls.position.set(fanSpec.x, fanSpec.y, fanSpec.z);
    highBayFixturesGroup.add(hvls);
  }

  // Twin Open-Rung Galvanized Overhead Power Cable-Tray Ladders with Cylindrical HV/Feeder Cable Bundles (Y = 8.4m)
  const trayRailGeo = createIBeamGeo(0.06, 0.14, 98.0);
  const trayRungGeo = new THREE.BoxGeometry(0.6, 0.035, 0.06);
  const trayCableGeo = new THREE.CylinderGeometry(0.056, 0.056, 98.0, 10);
  const trayHangerGeo = new THREE.CylinderGeometry(0.016, 0.016, 2.95, 6);
  for (const tx of [-14.2, 14.2]) {
    for (const sx of [-0.31, 0.31]) {
      const sideRail = new THREE.Mesh(trayRailGeo, mats.conduitGalvanized);
      sideRail.position.set(tx + sx, 8.42, 0);
      highBayFixturesGroup.add(sideRail);
    }
    for (let rz = -48.0; rz <= 48.0; rz += 2.0) {
      const rung = new THREE.Mesh(trayRungGeo, mats.conduitGalvanized);
      rung.position.set(tx, 8.37, rz);
      highBayFixturesGroup.add(rung);
    }
    for (const cz of FORD_DIMS.columnRowZs) {
      for (const sx of [-0.33, 0.33]) {
        const rod = new THREE.Mesh(trayHangerGeo, mats.structuralSteel);
        rod.position.set(tx + sx, 9.88, cz);
        highBayFixturesGroup.add(rod);
      }
    }
    const hvCable = new THREE.Mesh(trayCableGeo, mats.pneumaticOrange);
    hvCable.rotation.x = Math.PI * 0.5;
    hvCable.position.set(tx - 0.14, 8.44, 0);
    highBayFixturesGroup.add(hvCable);

    const pwrCable = new THREE.Mesh(trayCableGeo, mats.chassisFrameBlack);
    pwrCable.rotation.x = Math.PI * 0.5;
    pwrCable.position.set(tx + 0.12, 8.44, 0);
    highBayFixturesGroup.add(pwrCable);
  }

  // Illuminated Overhead Factory Zone Wayfinding Signs in Chamfered Aluminum Cabinets with Suspension Rods (X = ±16.4, Y = 6.25m)
  const zoneSignSpecs: Array<[number, number, THREE.Material]> = [
    [-16.4, 22.0, mats.zoneSignMarriageMat],
    [16.4, 22.0, mats.zoneSignMarriageMat],
    [-16.4, 8.5, mats.zoneSignGlassMat],
    [16.4, 8.5, mats.zoneSignGlassMat],
    [-16.4, -18.0, mats.zoneSignTrimMat],
    [16.4, -18.0, mats.zoneSignTrimMat],
  ];
  const zoneCabGeo = createChamferedBoxGeo(0.15, 0.88, 3.9, 0.024);
  const zoneHangerGeo = new THREE.CylinderGeometry(0.022, 0.022, 2.55, 8);
  for (const [zx, zz, zMat] of zoneSignSpecs) {
    const cab = new THREE.Mesh(zoneCabGeo, mats.chassisFrameBlack);
    cab.position.set(zx, 6.25, zz);
    highBayFixturesGroup.add(cab);
    for (const sz of [-1.45, 1.45]) {
      const rod = new THREE.Mesh(zoneHangerGeo, mats.structuralSteel);
      rod.position.set(zx, 7.92, zz + sz);
      highBayFixturesGroup.add(rod);
    }
    const faceIn = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 0.74), zMat);
    faceIn.rotation.y = zx < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    faceIn.position.set(zx + (zx < 0 ? 0.08 : -0.08), 6.25, zz);
    highBayFixturesGroup.add(faceIn);
    const faceOut = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 0.74), zMat);
    faceOut.rotation.y = zx < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    faceOut.position.set(zx + (zx < 0 ? -0.08 : 0.08), 6.25, zz);
    highBayFixturesGroup.add(faceOut);
  }

  // Dual Illuminated LED Andon Production Scoreboard Gantry with Extruded I-Beam Bridge & Chamfered Cabinets (Z = -12.0, Y = 7.6m)
  const andonGantryGeo = createIBeamGeo(0.32, 0.34, 24.0);
  andonGantryGeo.rotateY(Math.PI * 0.5);
  const andonGantry = new THREE.Mesh(andonGantryGeo, mats.structuralSteel);
  andonGantry.position.set(0, 8.95, -12.0);
  andonGantry.castShadow = true;
  highBayFixturesGroup.add(andonGantry);
  for (const gx of [-11.4, 0.0, 11.4]) {
    const susp = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 2.55, 10), mats.structuralSteel);
    susp.position.set(gx, 10.2, -12.0);
    highBayFixturesGroup.add(susp);
  }
  const andonCabGeo = createChamferedBoxGeo(9.46, 2.24, 0.32, 0.045);
  for (const lineX of [FORD_DIMS.line1X, FORD_DIMS.line2X]) {
    const cab = new THREE.Mesh(andonCabGeo, mats.chassisFrameBlack);
    cab.position.set(lineX, 7.6, -12.0);
    cab.castShadow = true;
    highBayFixturesGroup.add(cab);
    for (const bx of [-3.4, 3.4]) {
      const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.38, 8), mats.chromeHardware);
      mount.position.set(lineX + bx, 8.82, -12.0);
      highBayFixturesGroup.add(mount);
    }
    const front = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 2.0), mats.andonBoardMat);
    front.position.set(lineX, 7.6, -11.83);
    highBayFixturesGroup.add(front);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 2.0), mats.andonBoardMat);
    back.rotation.y = Math.PI;
    back.position.set(lineX, 7.6, -12.17);
    highBayFixturesGroup.add(back);
  }

  // =========================================================================
  // 3. DUAL 102M MOVING SKILLET CONVEYOR LINES & DUAL LED QUALITY LIGHT TUNNELS
  // =========================================================================
  const skilletY = FORD_DIMS.skilletDeckY; // 0.16m
  const qtStart = FORD_DIMS.qualityTunnelStartZ; // -49.5
  const qtEnd = FORD_DIMS.qualityTunnelEndZ; // -35.5
  const qtLen = qtEnd - qtStart; // 14.0m
  const qtCenterZ = (qtStart + qtEnd) * 0.5; // -42.5
  const qtWidth = 6.4;
  const qtHeight = 4.4;

  const skilletCurbGeo = createSlopedCurbGeo(0.28, 0.2, FORD_DIMS.skilletLength);
  const tunnelColGeo = createChamferedBoxGeo(0.28, qtHeight, 0.28, 0.032);
  const tunnelColFootGeo = createChamferedBoxGeo(0.42, 0.06, 0.42, 0.014);
  const tunnelHeaderBeamGeo = createChamferedBoxGeo(qtWidth + 0.32, 0.3, 0.28, 0.03);
  const tunnelPortalSignGeo = createChamferedBoxGeo(qtWidth + 0.14, 1.16, 0.32, 0.04);
  const tunnelExitSignGeo = createChamferedBoxGeo(4.46, 0.72, 0.16, 0.024);
  const tunnelQcBoxGeo = createChamferedBoxGeo(0.1, 0.7, 1.36, 0.02);
  const tireGuideCurbGeo = createSlopedCurbGeo(0.11, 0.11, qtLen + 0.3);
  const sideLedHousingGeo = createChamferedBoxGeo(0.08, 0.38, qtLen - 0.32, 0.018);
  const topLedHousingGeo = createChamferedBoxGeo(0.46, 0.08, qtLen - 0.32, 0.018);

  for (const [idx, lineX] of [FORD_DIMS.line1X, FORD_DIMS.line2X].entries()) {
    // Authentic Dearborn ergonomic oak-slat & steel moving skillet conveyor deck
    const skilletDeck = addBox(
      interiorRoot,
      FORD_DIMS.skilletWidth,
      skilletY,
      FORD_DIMS.skilletLength,
      lineX,
      skilletY * 0.5,
      0,
      mats.skilletWoodDeck,
    );
    skilletDeck.name = `Interior_MovingSkilletConveyor_Line${idx + 1}`;

    // Brushed steel conveyor channel trim strips + extruded sloped safety-yellow curbs flanking each moving skillet deck
    for (const sx of [lineX - FORD_DIMS.skilletWidth * 0.5 + 0.08, lineX + FORD_DIMS.skilletWidth * 0.5 - 0.08]) {
      addBox(interiorRoot, 0.14, 0.025, FORD_DIMS.skilletLength, sx, skilletY + 0.008, 0, mats.structuralSteel, false);
    }
    for (const kx of [lineX - FORD_DIMS.skilletWidth * 0.5 - 0.13, lineX + FORD_DIMS.skilletWidth * 0.5 + 0.13]) {
      const curb = new THREE.Mesh(skilletCurbGeo, mats.safetyYellow);
      curb.position.set(kx, 0.1, 0);
      curb.castShadow = true;
      curb.receiveShadow = true;
      interiorRoot.add(curb);
    }
    // Sloped yellow steel end entry/exit transition hazard ramps capping both ends of each 102m skillet conveyor
    for (const endZ of [-FORD_DIMS.skilletLength * 0.5 - 0.18, FORD_DIMS.skilletLength * 0.5 + 0.18]) {
      const endRamp = new THREE.Mesh(
        createSlopedCurbGeo(0.36, skilletY, FORD_DIMS.skilletWidth + 0.24),
        mats.safetyYellow,
      );
      endRamp.rotation.y = Math.PI * 0.5;
      endRamp.position.set(lineX, skilletY * 0.5, endZ);
      interiorRoot.add(endRamp);
    }

    // Sculpted LED Quality Light Tunnel spanning Z = -49.5 -> -35.5 centered on each line
    for (let r = 0; r <= 5; r++) {
      const rz = qtStart + (r / 5) * qtLen;
      for (const rx of [lineX - qtWidth * 0.5, lineX + qtWidth * 0.5]) {
        const foot = new THREE.Mesh(tunnelColFootGeo, mats.chassisFrameBlack);
        foot.position.set(rx, 0.03, rz);
        interiorRoot.add(foot);
        const col = new THREE.Mesh(tunnelColGeo, mats.structuralSteel);
        col.position.set(rx, qtHeight * 0.5, rz);
        col.castShadow = true;
        interiorRoot.add(col);
      }
      const archBeam = new THREE.Mesh(tunnelHeaderBeamGeo, mats.structuralSteel);
      archBeam.position.set(lineX, qtHeight, rz);
      archBeam.castShadow = true;
      interiorRoot.add(archBeam);
    }
    addBox(interiorRoot, qtWidth + 0.3, 0.16, qtLen + 0.25, lineX, qtHeight + 0.15, qtCenterZ, mats.structuralSteel);
    for (const rx of [lineX - qtWidth * 0.5 - 0.08, lineX + qtWidth * 0.5 + 0.08]) {
      addBox(interiorRoot, 0.12, qtHeight - 0.2, qtLen + 0.15, rx, qtHeight * 0.5, qtCenterZ, mats.corrugatedMetal);
    }

    // Photorealistic Satin-White Modular Inner Acoustic Reflector Liner + Vertical Panel Seam Mullions + Zebra Baffles
    for (const wx of [lineX - 2.98, lineX + 2.98]) {
      const inward = wx < lineX ? 1 : -1;
      addBox(interiorRoot, 0.06, qtHeight - 0.3, qtLen - 0.2, wx, qtHeight * 0.5, qtCenterZ, mats.tunnelWhiteReflector, false);
      // Dark matte contrast shadow ribs between wall LED bars for paint orange-peel inspection
      for (const by of [1.62, 2.68]) {
        addBox(interiorRoot, 0.09, 0.14, qtLen - 0.45, wx + inward * 0.04, by, qtCenterZ, mats.chassisFrameBlack, false);
      }
      // Vertical dark-steel modular panel seam mullions subdividing white acoustic liner every 2.8m
      for (let m = 1; m <= 4; m++) {
        const mz = qtStart + (m / 5) * qtLen;
        addBox(interiorRoot, 0.06, qtHeight - 0.34, 0.07, wx + inward * 0.04, qtHeight * 0.5, mz, mats.structuralSteel, false);
      }
    }
    addBox(interiorRoot, qtWidth - 0.35, 0.06, qtLen - 0.2, lineX, qtHeight - 0.06, qtCenterZ, mats.tunnelWhiteReflector, false);
    for (let m = 1; m <= 4; m++) {
      const mz = qtStart + (m / 5) * qtLen;
      addBox(interiorRoot, qtWidth - 0.42, 0.06, 0.08, lineX, qtHeight - 0.09, mz, mats.structuralSteel, false);
    }
    // Sloped stainless-steel floor tire-guide curb rails, optical threshold chevron bar & recessed floor drainage grates
    for (const gx of [lineX - 1.48, lineX + 1.48]) {
      const guideRail = new THREE.Mesh(tireGuideCurbGeo, mats.chromeHardware);
      guideRail.position.set(gx, skilletY + 0.055, qtCenterZ);
      interiorRoot.add(guideRail);
    }
    const thresholdChevron = new THREE.Mesh(
      new THREE.PlaneGeometry(FORD_DIMS.skilletWidth - 0.35, 0.32),
      mats.safetyTape,
    );
    thresholdChevron.rotation.x = -Math.PI * 0.5;
    thresholdChevron.position.set(lineX, skilletY + 0.014, qtEnd);
    interiorRoot.add(thresholdChevron);
    for (const dgx of [lineX - 2.08, lineX + 2.08]) {
      const pitDrain = new THREE.Mesh(new THREE.PlaneGeometry(0.32, qtLen - 1.4), mats.floorGrateMat);
      pitDrain.rotation.x = -Math.PI * 0.5;
      pitDrain.position.set(dgx, skilletY + 0.012, qtCenterZ);
      interiorRoot.add(pitDrain);
    }
    const qcFrame = new THREE.Mesh(tunnelQcBoxGeo, mats.chassisFrameBlack);
    qcFrame.position.set(lineX - 2.91, 1.62, -38.8);
    interiorRoot.add(qcFrame);
    const tunnelQcDisplay = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.56), mats.oeeMonitorMat);
    tunnelQcDisplay.rotation.y = Math.PI * 0.5;
    tunnelQcDisplay.position.set(lineX - 2.855, 1.62, -38.8);
    interiorRoot.add(tunnelQcDisplay);

    // Chamfered Backlit "FINAL QUALITY AUDIT · LIGHT TUNNEL" portal header cabinet above tunnel entrance (facing +Z)
    const portalCab = new THREE.Mesh(tunnelPortalSignGeo, mats.chassisFrameBlack);
    portalCab.position.set(lineX, qtHeight + 0.66, qtEnd + 0.05);
    portalCab.castShadow = true;
    interiorRoot.add(portalCab);
    const portalSign = new THREE.Mesh(new THREE.PlaneGeometry(qtWidth - 0.2, 0.96), mats.qualityPortalSignMat);
    portalSign.position.set(lineX, qtHeight + 0.66, qtEnd + 0.215);
    interiorRoot.add(portalSign);

    // Chamfered green "AUDIT PASS · ROLL-OUT READY" LED Exit Gate Banner at far end of tunnel (facing +Z)
    const exitCab = new THREE.Mesh(tunnelExitSignGeo, mats.chassisFrameBlack);
    exitCab.position.set(lineX, qtHeight - 0.56, qtStart + 0.35);
    interiorRoot.add(exitCab);
    const exitPassSign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.56), mats.auditPassGateMat);
    exitPassSign.position.set(lineX, qtHeight - 0.56, qtStart + 0.435);
    interiorRoot.add(exitPassSign);

    // Side, angled 45° upper corner cove, and ceiling high-CRI zebra LED inspection strips in rounded aluminum troughs
    const sideLedEndCapGeo = createChamferedBoxGeo(0.145, 0.35, 0.085, 0.022, 2);
    const topLedEndCapGeo = createChamferedBoxGeo(0.43, 0.135, 0.085, 0.022, 2);
    const ledClampGeo = createChamferedBoxGeo(0.115, 0.36, 0.06, 0.014, 1);
    const sideStripGeo = createChamferedBoxGeo(0.082, 0.28, qtLen - 0.45, 0.024, 2);
    const coveStripGeo = createChamferedBoxGeo(0.38, 0.072, qtLen - 0.45, 0.022, 2);
    const topStripGeo = createChamferedBoxGeo(0.36, 0.072, qtLen - 0.45, 0.022, 2);
    const ledEndZs = [qtStart + 0.22, qtEnd - 0.22] as const;

    for (const sx of [lineX - 2.88, lineX + 2.88]) {
      const outward = sx < lineX ? -0.05 : 0.05;
      for (const sy of [1.1, 2.15, 3.2]) {
        const housing = new THREE.Mesh(sideLedHousingGeo, mats.conduitGalvanized);
        housing.position.set(sx + outward, sy, qtCenterZ);
        interiorRoot.add(housing);
        const strip = new THREE.Mesh(sideStripGeo, mats.qualityTunnelLedMat);
        strip.position.set(sx, sy, qtCenterZ);
        interiorRoot.add(strip);
        for (const ez of ledEndZs) {
          const cap = new THREE.Mesh(sideLedEndCapGeo, mats.chassisFrameBlack);
          cap.position.set(sx + outward * 0.5, sy, ez);
          interiorRoot.add(cap);
        }
        for (let m = 1; m <= 4; m++) {
          const mz = qtStart + (m / 5) * qtLen;
          const clamp = new THREE.Mesh(ledClampGeo, mats.chromeHardware);
          clamp.position.set(sx + outward * 0.8, sy, mz);
          interiorRoot.add(clamp);
        }
      }
    }
    for (const [cx, rotZ] of [
      [lineX - 2.52, -Math.PI * 0.25],
      [lineX + 2.52, Math.PI * 0.25],
    ] as const) {
      const coveHousing = new THREE.Mesh(topLedHousingGeo, mats.conduitGalvanized);
      coveHousing.position.set(cx + (rotZ < 0 ? -0.04 : 0.04), qtHeight - 0.48, qtCenterZ);
      coveHousing.rotation.z = rotZ;
      interiorRoot.add(coveHousing);
      const coveStrip = new THREE.Mesh(coveStripGeo, mats.qualityTunnelLedMat);
      coveStrip.position.set(cx, qtHeight - 0.52, qtCenterZ);
      coveStrip.rotation.z = rotZ;
      interiorRoot.add(coveStrip);
      for (const ez of ledEndZs) {
        const cap = new THREE.Mesh(topLedEndCapGeo, mats.chassisFrameBlack);
        cap.position.set(cx + (rotZ < 0 ? -0.02 : 0.02), qtHeight - 0.5, ez);
        cap.rotation.z = rotZ;
        interiorRoot.add(cap);
      }
    }
    for (const tx of [lineX - 1.55, lineX, lineX + 1.55]) {
      const topHousing = new THREE.Mesh(topLedHousingGeo, mats.conduitGalvanized);
      topHousing.position.set(tx, qtHeight - 0.13, qtCenterZ);
      interiorRoot.add(topHousing);
      const topStrip = new THREE.Mesh(topStripGeo, mats.qualityTunnelLedMat);
      topStrip.position.set(tx, qtHeight - 0.18, qtCenterZ);
      interiorRoot.add(topStrip);
      for (const ez of ledEndZs) {
        const cap = new THREE.Mesh(topLedEndCapGeo, mats.chassisFrameBlack);
        cap.position.set(tx, qtHeight - 0.155, ez);
        interiorRoot.add(cap);
      }
    }

    // Tunnel Entrance Column ANSI QC / High-CRI Laser Inspection Safety Placards (facing +Z)
    for (const rx of [lineX - qtWidth * 0.5, lineX + qtWidth * 0.5]) {
      addBox(interiorRoot, 0.26, 0.36, 0.024, rx, 1.72, qtEnd + 0.145, mats.chassisFrameBlack, false);
      const colSign = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.31), mats.warningPlacardMat);
      colSign.position.set(rx, 1.72, qtEnd + 0.16);
      interiorRoot.add(colSign);
    }

    // Overhead Industrial Air-Curtain Dust-Seal Blower Header at Quality Tunnel North Exit
    const airCurtain = new THREE.Mesh(
      createChamferedBoxGeo(qtWidth - 0.65, 0.34, 0.42, 0.03, 2),
      mats.conduitGalvanized,
    );
    airCurtain.position.set(lineX, qtHeight - 0.28, qtStart + 0.95);
    interiorRoot.add(airCurtain);
    addBox(interiorRoot, qtWidth - 0.95, 0.08, 0.16, lineX, qtHeight - 0.46, qtStart + 0.95, mats.chassisFrameBlack, false);
  }

  // Quality Light Tunnel Interior Optical Laser Gap-&-Flush Metrology Arches, Paint Audit Benches & Underbody Pits
  for (const archSpec of FORD_INTERIOR_TUNNEL_ARCHES) {
    const laserArch = buildQualityLaserScanArch(mats, archSpec.label);
    laserArch.position.set(archSpec.x, archSpec.y, archSpec.z);
    mezzanineAndGearGroup.add(laserArch);
  }
  for (const benchSpec of FORD_INTERIOR_TUNNEL_BENCHES) {
    const bench = buildTunnelPaintAuditBench(mats, benchSpec.label);
    bench.position.set(benchSpec.x, benchSpec.y, benchSpec.z);
    bench.rotation.y = benchSpec.rotY ?? 0;
    mezzanineAndGearGroup.add(bench);
  }
  for (const pitSpec of FORD_INTERIOR_TUNNEL_PITS) {
    const pit = buildTunnelUnderbodyInspectionPit(mats, pitSpec.label);
    pit.position.set(pitSpec.x, pitSpec.y, pitSpec.z);
    mezzanineAndGearGroup.add(pit);
  }

  // Ergonomic Skillet Wheel-Positioning Cradles & Inspection Floor Plates at Active Trim & Pre-Audit F-150 Stations
  for (const [cx, cz, cLabel] of [
    [FORD_DIMS.line1X, -4.5, 'SkilletCradle_L1_Trim'],
    [FORD_DIMS.line1X, -22.0, 'SkilletCradle_L1_PreAudit'],
    [FORD_DIMS.line2X, -6.5, 'SkilletCradle_L2_Trim'],
    [FORD_DIMS.line2X, -24.0, 'SkilletCradle_L2_PreAudit'],
  ] as const) {
    const cradle = buildSkilletWheelCradleSet(mats, cLabel);
    cradle.position.set(cx, skilletY, cz);
    interiorRoot.add(cradle);
  }

  // Center-spine aisle guardrail station islands with Kanban kiosks, zone pylons & convex AGV intersection mirrors
  for (const islandSpec of FORD_INTERIOR_SPINE_ISLANDS) {
    const island = buildCenterSpineStationIsland(mats, islandSpec.label);
    island.position.set(islandSpec.x, islandSpec.y, islandSpec.z);
    island.rotation.y = islandSpec.rotY ?? 0;
    mezzanineAndGearGroup.add(island);
  }

  // Mobile QA Audit & Paint-Gauge Diagnostic Carts + Laser Alignment Calibration Bollards at Quality Tunnels
  const qaCart1 = buildInspectionKioskCart(mats, 'Gear_QualityAuditCart_L1');
  qaCart1.position.set(-5.55, 0, -37.2);
  qaCart1.rotation.y = -Math.PI * 0.62;
  mezzanineAndGearGroup.add(qaCart1);

  const qaCart2 = buildInspectionKioskCart(mats, 'Gear_QualityAuditCart_L2');
  qaCart2.position.set(10.55, 0, -37.2);
  qaCart2.rotation.y = -Math.PI * 0.38;
  mezzanineAndGearGroup.add(qaCart2);

  const laserBaseGeo = createChamferedBoxGeo(0.46, 0.06, 0.46, 0.014);
  const laserMastGeo = createChamferedBoxGeo(0.32, 1.46, 0.32, 0.035);
  const laserHeadGeo = createChamferedBoxGeo(0.28, 0.3, 0.28, 0.025);
  const laserBoltGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.04, 6);
  for (const lineX of [FORD_DIMS.line1X, FORD_DIMS.line2X]) {
    for (const side of [-1, 1]) {
      const bx = lineX + side * 3.55;
      const bz = -48.6;
      const base = new THREE.Mesh(laserBaseGeo, mats.chassisFrameBlack);
      base.position.set(bx, 0.03, bz);
      mezzanineAndGearGroup.add(base);
      for (const ox of [-0.16, 0.16]) {
        for (const oz of [-0.16, 0.16]) {
          const bolt = new THREE.Mesh(laserBoltGeo, mats.chromeHardware);
          bolt.position.set(bx + ox, 0.068, bz + oz);
          mezzanineAndGearGroup.add(bolt);
        }
      }
      const mast = new THREE.Mesh(laserMastGeo, mats.safetyYellow);
      mast.position.set(bx, 0.79, bz);
      mast.castShadow = true;
      mezzanineAndGearGroup.add(mast);

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.08, 12), mats.structuralSteel);
      neck.position.set(bx, 1.54, bz);
      mezzanineAndGearGroup.add(neck);

      const head = new THREE.Mesh(laserHeadGeo, mats.chassisFrameBlack);
      head.position.set(bx, 1.72, bz);
      head.castShadow = true;
      mezzanineAndGearGroup.add(head);

      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.068, 0.05, 14), mats.chromeHardware);
      bezel.rotation.z = Math.PI * 0.5;
      bezel.position.set(bx - side * 0.15, 1.72, bz);
      mezzanineAndGearGroup.add(bezel);

      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 10), mats.andonGreenMat);
      lens.scale.set(0.45, 1, 1);
      lens.position.set(bx - side * 0.172, 1.72, bz);
      mezzanineAndGearGroup.add(lens);

      const topDome = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.andonGreenMat);
      topDome.position.set(bx, 1.87, bz);
      mezzanineAndGearGroup.add(topDome);
    }
  }

  // =========================================================================
  // 4. 14 MULTI-STAGE FORD F-SERIES TRUCKS & 6 OVERHEAD MONORAIL CARRIERS
  // =========================================================================
  const line1Trucks: Array<{ z: number; stage: 'biw_shell' | 'chassis_marriage' | 'trimmed' | 'finished'; paint: THREE.MeshPhysicalMaterial; label: string }> = [
    { z: 42.0, stage: 'biw_shell', paint: mats.truckPaintBlue, label: 'Vehicle_L1_S1_BIWShell' },
    { z: 32.0, stage: 'biw_shell', paint: mats.truckPaintGray, label: 'Vehicle_L1_S2_EcoatShell' },
    { z: 22.0, stage: 'chassis_marriage', paint: mats.truckPaintBlue, label: 'Vehicle_L1_S3_Marriage' },
    { z: 8.5, stage: 'trimmed', paint: mats.truckPaintRed, label: 'Vehicle_L1_S4_GlassCell' },
    { z: -4.5, stage: 'trimmed', paint: mats.truckPaintGray, label: 'Vehicle_L1_S5_FinalTrim' },
    { z: -22.0, stage: 'finished', paint: mats.truckPaintWhite, label: 'Vehicle_L1_S6_PreAudit' },
    { z: -42.5, stage: 'finished', paint: mats.truckPaintBlue, label: 'Vehicle_L1_S7_QualityTunnel' },
  ];
  for (const t of line1Trucks) {
    const truck = buildFordPickupTruck(mats, t.stage, t.paint, t.label);
    truck.position.set(FORD_DIMS.line1X, skilletY, t.z);
    vehiclesGroup.add(truck);
  }

  const line2Trucks: Array<{ z: number; stage: 'biw_shell' | 'chassis_marriage' | 'trimmed' | 'finished'; paint: THREE.MeshPhysicalMaterial; label: string }> = [
    { z: 40.5, stage: 'biw_shell', paint: mats.truckPaintRed, label: 'Vehicle_L2_S1_BIWShell' },
    { z: 31.0, stage: 'biw_shell', paint: mats.truckPaintWhite, label: 'Vehicle_L2_S2_EcoatShell' },
    { z: 22.0, stage: 'chassis_marriage', paint: mats.truckPaintRed, label: 'Vehicle_L2_S3_Marriage' },
    { z: 8.5, stage: 'trimmed', paint: mats.truckPaintBlue, label: 'Vehicle_L2_S4_GlassCell' },
    { z: -6.5, stage: 'trimmed', paint: mats.truckPaintWhite, label: 'Vehicle_L2_S5_FinalTrim' },
    { z: -24.0, stage: 'finished', paint: mats.truckPaintGray, label: 'Vehicle_L2_S6_PreAudit' },
    { z: -42.5, stage: 'finished', paint: mats.truckPaintRed, label: 'Vehicle_L2_S7_QualityTunnel' },
  ];
  for (const t of line2Trucks) {
    const truck = buildFordPickupTruck(mats, t.stage, t.paint, t.label);
    truck.position.set(FORD_DIMS.line2X, skilletY, t.z);
    vehiclesGroup.add(truck);
  }

  // 6 Overhead Monorail C-Hook Carriers carrying painted Crew Cabs along X = -15.2, +15.2, -29.0
  const carriers: Array<[number, number, THREE.MeshPhysicalMaterial, string]> = [
    [-15.2, 28.0, mats.truckPaintRed, 'Vehicle_Monorail_W1'],
    [-15.2, -6.0, mats.truckPaintWhite, 'Vehicle_Monorail_W2'],
    [15.2, 18.0, mats.truckPaintBlue, 'Vehicle_Monorail_E1'],
    [15.2, -16.0, mats.truckPaintGray, 'Vehicle_Monorail_E2'],
    [-29.0, 12.0, mats.truckPaintBlue, 'Vehicle_Monorail_Feed1'],
    [-29.0, -24.0, mats.truckPaintRed, 'Vehicle_Monorail_Feed2'],
  ];
  for (const [cx, cz, paint, label] of carriers) {
    const c = buildOverheadMonorailCarrier(mats, paint, FORD_DIMS.monorailY, label);
    c.position.set(cx, 0, cz);
    vehiclesGroup.add(c);
  }

  // =========================================================================
  // 5. DUAL ROBOTICS CELLS, MARRIAGE LIFTS, TORQUE ARMS & 14 PLANT WORKERS
  // =========================================================================
  for (const [idx, lineX] of [FORD_DIMS.line1X, FORD_DIMS.line2X].entries()) {
    // Hydraulic Powertrain Marriage Decking Lift straddling Z = +22.0 + Overhead Fume Extraction Hood (Y = 5.65m)
    const liftArch = buildPowertrainDeckingLift(mats, `RobotCell_MarriageLift_L${idx + 1}`);
    liftArch.position.set(lineX, skilletY, 22.0);
    robotsAndWorkersGroup.add(liftArch);

    const fumeHood = buildMarriageFumeExtractHood(mats, `RobotCell_FumeHood_L${idx + 1}`);
    fumeHood.position.set(lineX, 5.65, 22.0);
    robotsAndWorkersGroup.add(fumeHood);

    // 2 Glass-Suction Robots at Z = +8.5 + 2 Spot-Weld Robots at Z = +22.0 per line (8 robots total) mounted on 0.32m steel risers
    const robotPlacements: Array<{
      x: number;
      z: number;
      type: 'glass_suction' | 'weld_gun';
      angle: number;
      reach: number;
      name: string;
    }> = [
      { x: lineX + 3.55, z: 8.5, type: 'glass_suction', angle: -Math.PI * 0.55, reach: 0.32, name: `Robot_Glass_L${idx + 1}E` },
      { x: lineX - 3.55, z: 8.5, type: 'glass_suction', angle: Math.PI * 0.55, reach: 0.28, name: `Robot_Glass_L${idx + 1}W` },
      { x: lineX + 3.65, z: 22.2, type: 'weld_gun', angle: -Math.PI * 0.48, reach: 0.36, name: `Robot_Marriage_L${idx + 1}E` },
      { x: lineX - 3.65, z: 22.2, type: 'weld_gun', angle: Math.PI * 0.48, reach: 0.34, name: `Robot_Marriage_L${idx + 1}W` },
    ];
    for (const rp of robotPlacements) {
      const riser = buildRobotRiserPlinth(mats, `RobotRiser_${rp.name}`);
      riser.position.set(rp.x, 0, rp.z);
      robotsAndWorkersGroup.add(riser);

      const robot = buildArticulatedRobot(mats, rp.type, rp.angle, rp.reach, rp.name);
      robot.position.set(rp.x, 0.32, rp.z);
      const aoDisc = robot.getObjectByName(`${rp.name}_ContactAO`);
      if (aoDisc) aoDisc.position.y = -0.305;
      robotsAndWorkersGroup.add(robot);
    }

    // Sculpted Perimeter OSHA Safety Fencing: Bolted Baseplates, Chamfered Posts w/ Polymer Caps & Cylindrical Tubular Rails
    const fenceFootGeo = createChamferedBoxGeo(0.24, 0.04, 0.24, 0.01);
    const fencePostGeo = createChamferedBoxGeo(0.11, 1.74, 0.11, 0.022);
    const fenceCapGeo = createChamferedBoxGeo(0.125, 0.045, 0.125, 0.012);
    const fenceTubeRailGeo = new THREE.CylinderGeometry(0.044, 0.044, 19.6, 10);
    const wingRailGeo = new THREE.CylinderGeometry(0.044, 0.044, 1.38, 10);
    wingRailGeo.rotateZ(Math.PI * 0.5);
    for (const fx of [lineX - 4.7, lineX + 4.7]) {
      for (let fz = 5.5; fz <= 25.0; fz += 3.25) {
        const foot = new THREE.Mesh(fenceFootGeo, mats.chassisFrameBlack);
        foot.position.set(fx, 0.02, fz);
        robotsAndWorkersGroup.add(foot);
        const post = new THREE.Mesh(fencePostGeo, mats.safetyYellow);
        post.position.set(fx, 0.89, fz);
        post.castShadow = true;
        robotsAndWorkersGroup.add(post);
        const cap = new THREE.Mesh(fenceCapGeo, mats.chassisFrameBlack);
        cap.position.set(fx, 1.77, fz);
        robotsAndWorkersGroup.add(cap);
      }
      for (const ry of [1.65, 0.22]) {
        const rail = new THREE.Mesh(fenceTubeRailGeo, mats.safetyYellow);
        rail.rotation.x = Math.PI * 0.5;
        rail.position.set(fx, ry, 15.25);
        rail.castShadow = true;
        robotsAndWorkersGroup.add(rail);
      }

      const meshPanel = new THREE.Mesh(new THREE.PlaneGeometry(19.5, 1.42), mats.safetyMeshFence);
      meshPanel.rotation.y = Math.PI * 0.5;
      meshPanel.position.set(fx, 0.94, 15.25);
      robotsAndWorkersGroup.add(meshPanel);

      // Enclosed corner return safety fence wings tying main fence into optical light curtains at Z = 5.5 & 25.0
      const wingCenterX = fx < lineX ? lineX - 4.02 : lineX + 4.02;
      const curtainPostX = fx < lineX ? lineX - 3.35 : lineX + 3.35;
      for (const wz of [5.5, 25.0]) {
        const wFoot = new THREE.Mesh(fenceFootGeo, mats.chassisFrameBlack);
        wFoot.position.set(curtainPostX, 0.02, wz);
        robotsAndWorkersGroup.add(wFoot);
        const wPost = new THREE.Mesh(fencePostGeo, mats.safetyYellow);
        wPost.position.set(curtainPostX, 0.89, wz);
        wPost.castShadow = true;
        robotsAndWorkersGroup.add(wPost);
        for (const ry of [1.65, 0.22]) {
          const wRail = new THREE.Mesh(wingRailGeo, mats.safetyYellow);
          wRail.position.set(wingCenterX, ry, wz);
          robotsAndWorkersGroup.add(wRail);
        }
        const wMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 1.42), mats.safetyMeshFence);
        wMesh.position.set(wingCenterX, 0.94, wz);
        robotsAndWorkersGroup.add(wMesh);
      }
    }

    // Industrial NEMA PLC Control Cabinets with HMI screens & glowing Green/Amber Andon Stack Towers
    const sideSign = idx === 0 ? -1 : 1;
    const plcGlass = buildPlcControlCabinet(mats, 'green', `PLC_Cabinet_L${idx + 1}_Glass`);
    plcGlass.position.set(lineX + sideSign * 5.65, 0, 12.2);
    plcGlass.rotation.y = sideSign < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    robotsAndWorkersGroup.add(plcGlass);

    const plcMarriage = buildPlcControlCabinet(mats, idx === 0 ? 'amber' : 'green', `PLC_Cabinet_L${idx + 1}_Marriage`);
    plcMarriage.position.set(lineX + sideSign * 5.65, 0, 24.4);
    plcMarriage.rotation.y = sideSign < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    robotsAndWorkersGroup.add(plcMarriage);

    // Steel A-Frame Windshield Sequencing Racks stocked with laminated F-150 glass beside Glass Cell robots
    for (const [rIdx, wz] of [6.8, 9.9].entries()) {
      const glassRack = buildWindshieldAFrameRack(mats, `Gear_WindshieldRack_L${idx + 1}_${rIdx + 1}`);
      glassRack.position.set(lineX + sideSign * 5.85, 0, wz);
      robotsAndWorkersGroup.add(glassRack);
    }

    // Optical Safety Light-Curtain Towers flanking robotics cell conveyor entry & exit openings
    for (const lz of [5.6, 24.8]) {
      for (const side of [-1, 1]) {
        const curtain = buildOpticalLightCurtain(mats, `SafetyLightCurtain_L${idx + 1}_${Math.round(lz)}_${side > 0 ? 'E' : 'W'}`);
        curtain.position.set(lineX + side * 3.25, 0, lz);
        curtain.rotation.y = side > 0 ? Math.PI : 0;
        robotsAndWorkersGroup.add(curtain);
      }
    }

    // Robotic Glass-Cell Urethane Adhesive Dispensing Skid & Hydraulic Power Pack (HPU)
    const urethane = buildUrethaneDispenseUnit(mats, `Gear_UrethaneDispense_L${idx + 1}`);
    urethane.position.set(lineX + sideSign * 6.0, 0, 15.2);
    urethane.rotation.y = sideSign < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    robotsAndWorkersGroup.add(urethane);

    const hpu = buildHydraulicPowerPack(mats, `Gear_HydraulicPowerPack_L${idx + 1}`);
    hpu.position.set(lineX + sideSign * 6.1, 0, 21.4);
    hpu.rotation.y = sideSign < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    robotsAndWorkersGroup.add(hpu);

    // Safety-Cage Interlocked Access Gate Arches with E-Stop Pedestals (inner & outer robotics cage fences)
    const innerGate = buildSafetyGateWithEstop(mats, `SafetyGate_L${idx + 1}_Inner`);
    innerGate.position.set(lineX - sideSign * 4.7, 0, 15.2);
    innerGate.rotation.y = sideSign < 0 ? 0 : Math.PI;
    robotsAndWorkersGroup.add(innerGate);

    const outerGate = buildSafetyGateWithEstop(mats, `SafetyGate_L${idx + 1}_Outer`);
    outerGate.position.set(lineX + sideSign * 4.7, 0, 18.5);
    outerGate.rotation.y = sideSign < 0 ? Math.PI : 0;
    robotsAndWorkersGroup.add(outerGate);

    // Overhead Galvanized Robotic Cable-Tray Bridges spanning cleanly from PLC cabinets into robotics cells
    for (const [bIdx, bz] of [12.2, 24.4].entries()) {
      const bridge = buildOverheadCableBridge(mats, 2.35, 3.65, `RobotCableBridge_L${idx + 1}_${bIdx + 1}`);
      bridge.position.set(lineX + sideSign * 4.6, 0, bz);
      robotsAndWorkersGroup.add(bridge);
    }

    // ANSI Robotic Cell Hazard Warning Placards mounted onto foreground & mid-cell perimeter fence posts
    for (const fx of [lineX - 4.7, lineX + 4.7]) {
      for (const pz of [8.75, 21.75]) {
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.24), mats.warningPlacardMat);
        sign.rotation.y = fx < lineX ? -Math.PI * 0.5 : Math.PI * 0.5;
        sign.position.set(fx + (fx < lineX ? -0.07 : 0.07), 1.38, pz);
        robotsAndWorkersGroup.add(sign);
      }
    }
  }

  // Robotics End-of-Arm-Tooling (EOAT) Calibration & Quick-Change Tooling Racks inside cells
  for (const eoatSpec of FORD_INTERIOR_EOAT_RACKS) {
    const rack = buildEoatCalibrationRack(mats, eoatSpec.label);
    rack.position.set(eoatSpec.x, eoatSpec.y, eoatSpec.z);
    rack.rotation.y = eoatSpec.rotY ?? 0;
    robotsAndWorkersGroup.add(rack);
  }

  // Stereo Machine-Vision Calibration Camera Rigs, Weld-Cell Spark Shields & Robotic Floor Dress-Pack Umbilicals
  for (const rigSpec of FORD_INTERIOR_VISION_RIGS) {
    const rig = buildRoboticsVisionCameraRig(mats, rigSpec.label);
    rig.position.set(rigSpec.x, rigSpec.y, rigSpec.z);
    rig.rotation.y = rigSpec.rotY ?? 0;
    robotsAndWorkersGroup.add(rig);
  }
  for (const shieldSpec of FORD_INTERIOR_WELD_SHIELDS) {
    const shield = buildWeldSparkShieldScreen(mats, shieldSpec.label);
    shield.position.set(shieldSpec.x, shieldSpec.y, shieldSpec.z);
    shield.rotation.y = shieldSpec.rotY ?? 0;
    robotsAndWorkersGroup.add(shield);
  }
  for (const dp of FORD_INTERIOR_DRESS_PACKS) {
    robotsAndWorkersGroup.add(
      buildRobotDressPackUmbilical(mats, dp.startX, dp.startZ, dp.endX, dp.endZ, dp.label),
    );
  }

  // 4 High-Velocity Industrial Pedestal Cooling Fans flanking Final Trim workstations
  for (const [fx, fz, rotY, fName] of [
    [-4.15, -1.2, -Math.PI * 0.55, 'Gear_CoolingFan_L1E'],
    [4.15, -3.2, Math.PI * 0.55, 'Gear_CoolingFan_L2W'],
    [-11.85, -18.5, Math.PI * 0.45, 'Gear_CoolingFan_L1W'],
    [11.85, -20.5, -Math.PI * 0.45, 'Gear_CoolingFan_L2E'],
  ] as const) {
    const fan = buildPedestalCoolingFan(mats, fName);
    fan.position.set(fx, 0, fz);
    fan.rotation.y = rotY;
    robotsAndWorkersGroup.add(fan);
  }

  // 2 Standing FPS SQDCM Lean Team Communication Whiteboards in West & East Trim Huddle Zones
  for (const [bx, bz, rotY, bName] of [
    [-15.8, -10.5, Math.PI * 0.35, 'Gear_SQDCMBoard_West'],
    [15.8, -10.5, -Math.PI * 0.35, 'Gear_SQDCMBoard_East'],
  ] as const) {
    const sqdcm = buildSqdcmTeamBoard(mats, bName);
    sqdcm.position.set(bx, 0, bz);
    sqdcm.rotation.y = rotY;
    robotsAndWorkersGroup.add(sqdcm);
  }

  // 6 Ergonomic Jib Torque-Arm Stations flanking Final Trim & Pre-Audit + 6 Red Rolling Mechanics Tool Chests
  for (const [tx, tz, rotY] of [
    [FORD_DIMS.line1X + 3.65, -4.5, Math.PI],
    [FORD_DIMS.line1X - 3.65, -4.5, 0],
    [FORD_DIMS.line1X + 3.65, -22.0, Math.PI],
    [FORD_DIMS.line2X + 3.65, -6.5, Math.PI],
    [FORD_DIMS.line2X - 3.65, -6.5, 0],
    [FORD_DIMS.line2X - 3.65, -24.0, 0],
  ] as const) {
    const torque = buildTorqueArmStation(mats, `Station_TorqueArm_${Math.round(tx)}_${Math.round(tz)}`);
    torque.position.set(tx, 0, tz);
    torque.rotation.y = rotY;
    robotsAndWorkersGroup.add(torque);

    const chest = buildRollingToolChest(mats, `Gear_ToolChest_${Math.round(tx)}_${Math.round(tz)}`);
    chest.position.set(tx + (rotY === 0 ? -0.45 : 0.45), 0, tz + 1.85);
    chest.rotation.y = rotY === 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    robotsAndWorkersGroup.add(chest);
  }

  // 14 Articulated Assembly Operators, QA Tunnel Inspectors & Catwalk Supervisors + Anti-Fatigue Floor Mats
  const workerPlacements: Array<[number, number, number, number, 'operator' | 'supervisor' | 'qa_tech', string]> = [
    [-4.9, 0, -4.2, -Math.PI * 0.5, 'operator', 'Worker_L1_TrimE1'],
    [-11.1, 0, -4.8, Math.PI * 0.5, 'operator', 'Worker_L1_TrimW1'],
    [-4.9, 0, -21.5, -Math.PI * 0.5, 'operator', 'Worker_L1_TrimE2'],
    [-11.1, 0, -22.5, Math.PI * 0.5, 'operator', 'Worker_L1_TrimW2'],
    [11.1, 0, -6.2, -Math.PI * 0.5, 'operator', 'Worker_L2_TrimE1'],
    [4.9, 0, -6.8, Math.PI * 0.5, 'operator', 'Worker_L2_TrimW1'],
    [4.9, 0, -23.5, Math.PI * 0.5, 'operator', 'Worker_L2_TrimW2'],
    [11.1, 0, -24.5, -Math.PI * 0.5, 'operator', 'Worker_L2_TrimE2'],
    [-5.8, 0, -39.5, -Math.PI * 0.65, 'qa_tech', 'Worker_QualityTunnel_L1'],
    [-9.98, FORD_DIMS.skilletDeckY, -39.8, Math.PI * 0.38, 'qa_tech', 'Worker_QualityTunnel_L1_Left'],
    [10.2, 0, -40.5, -Math.PI * 0.35, 'qa_tech', 'Worker_QualityTunnel_L2'],
    [-28.5, 0, 12.0, 0.25, 'operator', 'Worker_WestLogistics_Handler1'],
    [-32.5, 0, -18.0, -0.4, 'operator', 'Worker_WestLogistics_Handler2'],
    [26.5, FORD_DIMS.mezzanineY + 0.14, 4.0, -Math.PI * 0.5, 'supervisor', 'Worker_Catwalk_Supervisor1'],
    [26.5, FORD_DIMS.mezzanineY + 0.14, -14.0, -Math.PI * 0.5, 'supervisor', 'Worker_Catwalk_Supervisor2'],
    ...FORD_INTERIOR_CATWALK_EXHIBITS.scadaCrew.map(
      (s): [number, number, number, number, 'supervisor', string] => [s.x, s.y, s.z, s.rotY ?? -Math.PI * 0.5, 'supervisor', s.label],
    ),
  ];
  for (const [wx, wy, wz, rotY, role, wName] of workerPlacements) {
    const worker = buildPlantWorker(mats, role, wName);
    worker.position.set(wx, wy, wz);
    worker.rotation.y = rotY;
    robotsAndWorkersGroup.add(worker);

    // Ergonomic black anti-fatigue rubber mat with yellow beveled border under line-side operators & QA techs
    if (wy === 0 && Math.abs(wx) < 13.0) {
      const mat = buildOperatorFloorMat(mats, 3.2, `FloorMat_${wName}`);
      mat.position.set(wx, 0, wz);
      robotsAndWorkersGroup.add(mat);
    }
  }

  // =========================================================================
  // 6. 64M EAST ROUGE TOUR CATWALK, SCADA CONTROL ROOM, WEST RACKS & 4 AGVS
  // =========================================================================
  const mezY = FORD_DIMS.mezzanineY; // 5.4m
  const catX = FORD_DIMS.catwalkX; // 25.5m
  const mezW = 14.0;
  const mezLen = 64.0;
  const mezCenterX = catX + mezW * 0.5 - 0.5; // 32.0m (X = 25.0 -> 39.0)

  // Diamond-plate mezzanine platform (64m long) + Extruded I-beam fascia girders + backlit "FORD ROUGE FACTORY TOUR" banners
  addBox(mezzanineAndGearGroup, mezW, 0.28, mezLen, mezCenterX, mezY, 0, mats.diamondPlate);
  const mezEdgeGirderGeo = createIBeamGeo(0.3, 0.54, mezLen);
  for (const gx of [25.0, 39.0]) {
    const girder = new THREE.Mesh(mezEdgeGirderGeo, mats.structuralSteel);
    girder.position.set(gx, mezY - 0.22, 0);
    girder.castShadow = true;
    mezzanineAndGearGroup.add(girder);
  }
  for (const bz of [-14.0, 14.0]) {
    const fascia = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 0.92), mats.catwalkBannerMat);
    fascia.rotation.y = -Math.PI * 0.5;
    fascia.position.set(24.84, mezY - 0.22, bz);
    mezzanineAndGearGroup.add(fascia);
  }
  for (const mz of [-26.0, 0.0, 26.0]) {
    const medal = new THREE.Mesh(createChamferedBoxGeo(0.08, 0.42, 3.6, 0.014), mats.industrialBlue);
    medal.position.set(24.84, mezY - 0.22, mz);
    mezzanineAndGearGroup.add(medal);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 3.2), mats.chromeHardware);
    bar.position.set(24.79, mezY - 0.22, mz);
    mezzanineAndGearGroup.add(bar);
  }
  // Overhead suspended chamfered Ford Rouge Factory Tour header cabinet above the catwalk promenade
  const catSignCab = new THREE.Mesh(createChamferedBoxGeo(5.46, 0.88, 0.2, 0.028), mats.chassisFrameBlack);
  catSignCab.position.set(27.6, mezY + 3.65, 3.0);
  mezzanineAndGearGroup.add(catSignCab);
  const catBannerFront = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.72), mats.catwalkBannerMat);
  catBannerFront.position.set(27.6, mezY + 3.65, 3.105);
  mezzanineAndGearGroup.add(catBannerFront);
  for (const rx of [25.6, 29.6]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.35, 8), mats.structuralSteel);
    rod.position.set(rx, mezY + 5.15, 3.0);
    mezzanineAndGearGroup.add(rod);
  }

  const mezColFootGeo = createChamferedBoxGeo(0.56, 0.06, 0.56, 0.015);
  const mezColGeo = createChamferedBoxGeo(0.34, mezY, 0.34, 0.03);
  for (const mz of [-31.0, -21.0, -10.5, 0.0, 10.5, 21.0, 31.0]) {
    for (const mx of [25.2, 38.8]) {
      const foot = new THREE.Mesh(mezColFootGeo, mats.chassisFrameBlack);
      foot.position.set(mx, 0.03, mz);
      mezzanineAndGearGroup.add(foot);
      const col = new THREE.Mesh(mezColGeo, mats.structuralSteel);
      col.position.set(mx, mezY * 0.5, mz);
      col.castShadow = true;
      mezzanineAndGearGroup.add(col);
    }
  }

  // Diagonal tubular structural X-bracing at North & South end bays of the East Catwalk Mezzanine
  const braceTubeGeo = new THREE.CylinderGeometry(0.055, 0.055, 11.4, 10);
  braceTubeGeo.rotateX(Math.PI * 0.5);
  for (const bz of [-26.0, 26.0]) {
    const braceA = new THREE.Mesh(braceTubeGeo, mats.structuralSteel);
    braceA.position.set(25.2, mezY * 0.5, bz);
    braceA.rotation.x = Math.atan2(mezY, 10.2);
    mezzanineAndGearGroup.add(braceA);

    const braceB = new THREE.Mesh(braceTubeGeo, mats.structuralSteel);
    braceB.position.set(25.2, mezY * 0.5, bz);
    braceB.rotation.x = -Math.atan2(mezY, 10.2);
    mezzanineAndGearGroup.add(braceB);
  }

  // Ford-Blue Non-Slip Visitor Walkway Runner + Yellow Edge Striping down the East Catwalk Promenade
  const blueRunner = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 61.0), mats.catwalkRunnerBlue);
  blueRunner.rotation.x = -Math.PI * 0.5;
  blueRunner.position.set(27.6, mezY + 0.15, 0);
  blueRunner.receiveShadow = true;
  mezzanineAndGearGroup.add(blueRunner);
  for (const rx of [26.52, 28.68]) {
    const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 61.0), mats.safetyYellow);
    edge.rotation.x = -Math.PI * 0.5;
    edge.position.set(rx, mezY + 0.154, 0);
    mezzanineAndGearGroup.add(edge);
  }

  // Overhead Sculpted Chamfered Linear LED Catwalk Promenade Accent Light Bar illuminating Tour Kiosks & Visitor Runner
  const catLedHousing = new THREE.Mesh(createChamferedBoxGeo(0.4, 0.1, 36.0, 0.022), mats.chassisFrameBlack);
  catLedHousing.position.set(27.6, mezY + 3.46, 2.0);
  mezzanineAndGearGroup.add(catLedHousing);
  const catwalkLedBar = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 35.6), mats.highBayLedMat);
  catwalkLedBar.rotation.x = Math.PI * 0.5;
  catwalkLedBar.position.set(27.6, mezY + 3.405, 2.0);
  mezzanineAndGearGroup.add(catwalkLedBar);
  for (const lz of [-14.0, -2.0, 10.0, 18.0]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.45, 6), mats.structuralSteel);
    rod.position.set(27.6, mezY + 4.7, lz);
    mezzanineAndGearGroup.add(rod);
  }

  // Catwalk Lean SQDCM Team Board beside the East Tour Promenade
  const catwalkSqdcm = buildSqdcmTeamBoard(mats, 'Catwalk_SQDCMBoard_Mezzanine');
  catwalkSqdcm.position.set(29.6, mezY + 0.14, 8.0);
  catwalkSqdcm.rotation.y = -Math.PI * 0.5;
  mezzanineAndGearGroup.add(catwalkSqdcm);

  // True Cylindrical Tubular Safety Handrails + Rounded Stainless Cap Rail + Sloped Toe-Board + Spider-Clamped Glass Balustrade
  const catTopTube = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, mezLen, 12), mats.safetyYellow);
  catTopTube.rotation.x = Math.PI * 0.5;
  catTopTube.position.set(25.12, mezY + 1.11, 0);
  catTopTube.castShadow = true;
  mezzanineAndGearGroup.add(catTopTube);

  const catCapTube = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, mezLen, 12), mats.chromeHardware);
  catCapTube.rotation.x = Math.PI * 0.5;
  catCapTube.position.set(25.12, mezY + 1.185, 0);
  mezzanineAndGearGroup.add(catCapTube);

  const catLowTube = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, mezLen, 10), mats.safetyYellow);
  catLowTube.rotation.x = Math.PI * 0.5;
  catLowTube.position.set(25.12, mezY + 0.25, 0);
  mezzanineAndGearGroup.add(catLowTube);

  // Beveled yellow steel safety kickplate / toe-board + warm continuous under-rail architectural LED cove strip
  const toeBoard = new THREE.Mesh(createSlopedCurbGeo(0.14, 0.14, mezLen), mats.safetyYellow);
  toeBoard.position.set(25.12, mezY + 0.16, 0);
  mezzanineAndGearGroup.add(toeBoard);

  const balustradeCoveLed = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.04, mezLen - 1.2), mats.exteriorWallPackLedMat);
  balustradeCoveLed.position.set(25.24, mezY + 0.23, 0);
  mezzanineAndGearGroup.add(balustradeCoveLed);

  const balustradeGlass = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.84, mezLen - 0.6), mats.controlRoomGlass);
  balustradeGlass.position.set(25.14, mezY + 0.68, 0);
  mezzanineAndGearGroup.add(balustradeGlass);

  const catPostFootGeo = createChamferedBoxGeo(0.16, 0.035, 0.16, 0.008);
  const catPostTubeGeo = new THREE.CylinderGeometry(0.04, 0.042, 1.12, 10);
  const glassClampGeo = createChamferedBoxGeo(0.09, 0.075, 0.11, 0.012);
  const glassMullionGeo = new THREE.BoxGeometry(0.055, 0.84, 0.05);
  for (let pz = -31.5; pz <= 31.5; pz += 3.0) {
    const pFoot = new THREE.Mesh(catPostFootGeo, mats.chassisFrameBlack);
    pFoot.position.set(25.12, mezY + 0.155, pz);
    mezzanineAndGearGroup.add(pFoot);
    const pTube = new THREE.Mesh(catPostTubeGeo, mats.safetyYellow);
    pTube.position.set(25.12, mezY + 0.69, pz);
    pTube.castShadow = true;
    mezzanineAndGearGroup.add(pTube);
    // Twin stainless steel balustrade glass spider clamps per stanchion
    for (const cy of [0.42, 0.94]) {
      const clamp = new THREE.Mesh(glassClampGeo, mats.chromeHardware);
      clamp.position.set(25.14, mezY + cy, pz);
      mezzanineAndGearGroup.add(clamp);
    }
    if (pz + 1.5 <= 31.2) {
      const mullion = new THREE.Mesh(glassMullionGeo, mats.chromeHardware);
      mullion.position.set(25.14, mezY + 0.68, pz + 1.5);
      mezzanineAndGearGroup.add(mullion);
    }
  }
  const endRailGeo = new THREE.CylinderGeometry(0.044, 0.044, mezW, 10);
  endRailGeo.rotateZ(Math.PI * 0.5);
  for (const ez of [31.9, -31.9]) {
    const endRail = new THREE.Mesh(endRailGeo, mats.safetyYellow);
    endRail.position.set(mezCenterX, mezY + 1.12, ez);
    mezzanineAndGearGroup.add(endRail);
  }

  // 4 Museum-Grade Sculpted Ford Rouge Factory Tour Interpretive Display Kiosks lining the East Catwalk Overlook
  const kioskPlinthGeo = createChamferedBoxGeo(1.48, 0.085, 0.62, 0.028, 3);
  const kioskFootGeo = new THREE.CylinderGeometry(0.036, 0.042, 0.03, 12);
  // Swept tapered architectural monolith pedestal profile (side X=world Z, Y=world Y) extruded along width
  const pedShape = new THREE.Shape();
  pedShape.moveTo(-0.22, 0.08);
  pedShape.lineTo(0.2, 0.08);
  pedShape.quadraticCurveTo(0.21, 0.34, 0.16, 0.88);
  pedShape.lineTo(-0.13, 0.94);
  pedShape.quadraticCurveTo(-0.2, 0.52, -0.22, 0.08);
  pedShape.closePath();
  const kioskPedestalGeo = new THREE.ExtrudeGeometry(pedShape, {
    depth: 1.16,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 4,
    curveSegments: 6,
  });
  kioskPedestalGeo.rotateY(-Math.PI * 0.5);
  kioskPedestalGeo.translate(0.58, 0, 0);

  const kioskFasciaGeo = createChamferedBoxGeo(0.96, 0.62, 0.042, 0.016, 2);
  const kioskLecternGeo = createChamferedBoxGeo(1.48, 0.105, 0.74, 0.032, 3);
  const kioskBezelGeo = createChamferedBoxGeo(1.38, 0.028, 0.64, 0.012, 2);
  for (const [kIdx, kz] of [-20.0, -5.0, 10.5, 23.0].entries()) {
    const kiosk = new THREE.Group();
    kiosk.name = `Catwalk_RougeTourKiosk_${kIdx + 1}`;
    kiosk.position.set(25.82, mezY + 0.14, kz);
    kiosk.rotation.y = Math.PI * 0.5;

    const plinth = new THREE.Mesh(kioskPlinthGeo, mats.chassisFrameBlack);
    plinth.position.set(0, 0.045, 0.02);
    plinth.castShadow = true;
    kiosk.add(plinth);
    for (const fx of [-0.64, 0.64]) {
      for (const fz of [-0.22, 0.26]) {
        const foot = new THREE.Mesh(kioskFootGeo, mats.chromeHardware);
        foot.position.set(fx, 0.015, fz);
        kiosk.add(foot);
      }
    }

    const pedestal = new THREE.Mesh(kioskPedestalGeo, mats.structuralSteel);
    pedestal.castShadow = true;
    kiosk.add(pedestal);

    // Satin powder-coated Ford-blue front architectural accent panel + brushed nameplate + twin stainless reveal posts
    const fascia = new THREE.Mesh(kioskFasciaGeo, mats.industrialBlue);
    fascia.position.set(0, 0.49, 0.216);
    fascia.rotation.x = -0.05;
    kiosk.add(fascia);
    const badgePlate = new THREE.Mesh(createChamferedBoxGeo(0.36, 0.14, 0.018, 0.006, 2), mats.chromeHardware);
    badgePlate.position.set(0, 0.67, 0.234);
    badgePlate.rotation.x = -0.05;
    kiosk.add(badgePlate);
    const badgeCard = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.1), mats.kanbanLabelMat);
    badgeCard.position.set(0, 0.67, 0.246);
    badgeCard.rotation.x = -0.05;
    kiosk.add(badgeCard);
    for (const sx of [-0.55, 0.55]) {
      const trimPost = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.82, 12), mats.chromeHardware);
      trimPost.position.set(sx, 0.49, 0.215);
      trimPost.rotation.x = -0.05;
      kiosk.add(trimPost);
    }

    const angledTop = new THREE.Mesh(kioskLecternGeo, mats.interiorTrimCarbon);
    angledTop.position.set(0, 0.96, 0.08);
    angledTop.rotation.x = 0.56;
    angledTop.castShadow = true;
    kiosk.add(angledTop);

    const bezelTrim = new THREE.Mesh(kioskBezelGeo, mats.chromeHardware);
    bezelTrim.position.set(0, 0.998, 0.102);
    bezelTrim.rotation.x = 0.56;
    kiosk.add(bezelTrim);

    const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.58), mats.tourKioskMat);
    panel.position.set(0, 1.016, 0.113);
    panel.rotation.x = -Math.PI * 0.5 + 0.56;
    kiosk.add(panel);

    // Tactile backlit audio-tour control strip & headphone jack escutcheon flush on angled lectern lip
    const lecternDeck = new THREE.Group();
    lecternDeck.position.set(0, 0.96, 0.08);
    lecternDeck.rotation.x = 0.56;
    const audioBar = new THREE.Mesh(createChamferedBoxGeo(0.46, 0.018, 0.055, 0.006, 2), mats.chromeHardware);
    audioBar.position.set(0, 0.058, 0.332);
    lecternDeck.add(audioBar);
    const btnMats = [mats.andonGreenMat, mats.industrialBlue, mats.safetyYellow] as const;
    for (let bi = 0; bi < 3; bi++) {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.014, 12), btnMats[bi]);
      btn.position.set(-0.11 + bi * 0.055, 0.071, 0.332);
      lecternDeck.add(btn);
    }
    const jackRing = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 12), mats.chassisFrameBlack);
    jackRing.position.set(0.15, 0.069, 0.332);
    lecternDeck.add(jackRing);
    kiosk.add(lecternDeck);

    // Side station specification placard on pedestal flank
    const sideCard = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.16), mats.kanbanLabelMat);
    sideCard.rotation.y = Math.PI * 0.5;
    sideCard.position.set(0.625, 0.56, -0.01);
    kiosk.add(sideCard);
    mezzanineAndGearGroup.add(kiosk);
  }

  // Ford Rouge Factory Tour Brushed-Stainless Viewing Binoculars, Gallery Oak Benches & Living-Roof Heritage Vitrines
  for (const scopeSpec of FORD_INTERIOR_CATWALK_EXHIBITS.binoculars) {
    const scope = buildCatwalkViewingBinoculars(mats, scopeSpec.label);
    scope.position.set(scopeSpec.x, scopeSpec.y, scopeSpec.z);
    scope.rotation.y = scopeSpec.rotY ?? -Math.PI * 0.5;
    mezzanineAndGearGroup.add(scope);
  }
  for (const benchSpec of FORD_INTERIOR_CATWALK_EXHIBITS.benches) {
    const bench = buildCatwalkTourBench(mats, benchSpec.label);
    bench.position.set(benchSpec.x, benchSpec.y, benchSpec.z);
    bench.rotation.y = benchSpec.rotY ?? -Math.PI * 0.5;
    mezzanineAndGearGroup.add(bench);
  }
  for (const exhibitSpec of FORD_INTERIOR_CATWALK_EXHIBITS.heritageDisplays) {
    const exhibit = buildCatwalkHeritageDisplay(mats, exhibitSpec.label);
    exhibit.position.set(exhibitSpec.x, exhibitSpec.y, exhibitSpec.z);
    exhibit.rotation.y = exhibitSpec.rotY ?? -Math.PI * 0.5;
    mezzanineAndGearGroup.add(exhibit);
  }
  for (const lecternSpec of FORD_INTERIOR_CATWALK_EXHIBITS.visitorMapLectern) {
    const lectern = buildCatwalkVisitorMapLectern(mats, lecternSpec.label);
    lectern.position.set(lecternSpec.x, lecternSpec.y, lecternSpec.z);
    lectern.rotation.y = lecternSpec.rotY ?? Math.PI * 0.5;
    mezzanineAndGearGroup.add(lectern);
  }
  const catwalkBaffles = buildCatwalkGalleryBaffleCanopy(mats, 'Catwalk_GalleryBaffleCanopy_South');
  catwalkBaffles.position.set(26.0, mezY + 3.85, 9.5);
  catwalkBaffles.scale.x = 0.78;
  mezzanineAndGearGroup.add(catwalkBaffles);

  // Twin Open-Riser Industrial Staircases with Chamfered Treads, Anti-Slip Nosings, I-Beam Stringers & Tubular Handrails
  const stepCount = 18;
  const stairTreadGeo = createChamferedBoxGeo(1.86, 0.085, 0.38, 0.014);
  const stairStringerGeo = createIBeamGeo(0.14, 0.3, 8.55);
  const stairHandrailGeo = new THREE.CylinderGeometry(0.036, 0.036, 8.6, 10);
  stairHandrailGeo.rotateX(Math.PI * 0.5);
  const stairPostGeo = new THREE.CylinderGeometry(0.03, 0.032, 1.08, 8);
  for (const dir of [1, -1] as const) {
    const slopeAngle = dir * Math.atan2(mezY, 6.5);
    for (let s = 0; s < stepCount; s++) {
      const frac = (s + 0.5) / stepCount;
      const sy = frac * mezY;
      const sz = dir * (38.5 - frac * 6.5);
      const tread = new THREE.Mesh(stairTreadGeo, mats.diamondPlate);
      tread.position.set(27.2, sy, sz);
      tread.castShadow = true;
      mezzanineAndGearGroup.add(tread);
      // High-visibility yellow anti-slip stair nosing lip
      addBox(mezzanineAndGearGroup, 1.82, 0.025, 0.05, 27.2, sy + 0.04, sz + dir * 0.16, mats.safetyYellow, false);
    }
    for (const sx of [26.22, 28.18]) {
      const stringer = new THREE.Mesh(stairStringerGeo, mats.safetyYellow);
      stringer.position.set(sx, mezY * 0.5, dir * 35.25);
      stringer.rotation.x = slopeAngle;
      stringer.castShadow = true;
      mezzanineAndGearGroup.add(stringer);

      // Inclined tubular yellow handrail + vertical stanchion posts
      const sRail = new THREE.Mesh(stairHandrailGeo, mats.safetyYellow);
      sRail.position.set(sx, mezY * 0.5 + 1.06, dir * 35.25);
      sRail.rotation.x = slopeAngle;
      mezzanineAndGearGroup.add(sRail);

      for (const f of [0.08, 0.36, 0.64, 0.92]) {
        const sPost = new THREE.Mesh(stairPostGeo, mats.safetyYellow);
        sPost.position.set(sx, f * mezY + 0.54, dir * (38.5 - f * 6.5));
        mezzanineAndGearGroup.add(sPost);
      }
    }
  }

  // Glass SCADA Engineering Control Room on Mezzanine (X = 30.8 -> 38.8, Z = -12.5 -> -1.5, clear of columns at Z = -13.5 & 0.0)
  const crY = mezY + 0.14;
  addBox(mezzanineAndGearGroup, 8.2, 0.24, 11.2, 34.8, crY + 3.4, -7.0, mats.structuralSteel);
  // Recessed interior LED ceiling light troffers inside the SCADA room
  for (const lz of [-9.6, -7.0, -4.4]) {
    const troffer = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.65), mats.highBayLedMat);
    troffer.rotation.x = Math.PI * 0.5;
    troffer.position.set(34.8, crY + 3.25, lz);
    mezzanineAndGearGroup.add(troffer);
  }
  addBox(mezzanineAndGearGroup, 0.14, 3.4, 11.0, 30.8, crY + 1.7, -7.0, mats.controlRoomGlass, false);
  addBox(mezzanineAndGearGroup, 0.14, 3.4, 11.0, 38.8, crY + 1.7, -7.0, mats.controlRoomGlass, false);
  addBox(mezzanineAndGearGroup, 8.0, 3.4, 0.14, 34.8, crY + 1.7, -12.5, mats.controlRoomGlass, false);
  addBox(mezzanineAndGearGroup, 8.0, 3.4, 0.14, 34.8, crY + 1.7, -1.5, mats.controlRoomGlass, false);
  for (const cz of [-12.5, -9.75, -7.0, -4.25, -1.5]) {
    addBox(mezzanineAndGearGroup, 0.18, 3.4, 0.18, 30.8, crY + 1.7, cz, mats.structuralSteel);
    addBox(mezzanineAndGearGroup, 0.18, 3.4, 0.18, 38.8, crY + 1.7, cz, mats.structuralSteel);
  }
  // SCADA Control Room Architectural Overhang Fascia, Ford-Blue Header Trim & Brushed Stainless Sliding Entry Door Handles
  const scadaCanopy = new THREE.Mesh(createChamferedBoxGeo(1.05, 0.18, 11.4, 0.025, 2), mats.structuralSteel);
  scadaCanopy.position.set(30.32, crY + 3.42, -7.0);
  mezzanineAndGearGroup.add(scadaCanopy);
  const scadaFasciaBand = new THREE.Mesh(createChamferedBoxGeo(0.08, 0.24, 11.2, 0.014, 2), mats.industrialBlue);
  scadaFasciaBand.position.set(29.8, crY + 3.42, -7.0);
  mezzanineAndGearGroup.add(scadaFasciaBand);
  const scadaSoffitLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 10.6), mats.highBayLedMat);
  scadaSoffitLed.position.set(30.28, crY + 3.31, -7.0);
  mezzanineAndGearGroup.add(scadaSoffitLed);
  for (const hz of [-2.45, -2.05]) {
    const pull = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.92, 10), mats.chromeHardware);
    pull.position.set(30.68, crY + 1.25, hz);
    mezzanineAndGearGroup.add(pull);
  }
  // Primary SCADA Operator Console (Cantilevered Beveled Desk), Articulated VESA Monitors & 5-Star Ergonomic Task Chairs
  const deskTopGeo = createChamferedBoxGeo(1.3, 0.08, 8.65, 0.02);
  const deskTop = new THREE.Mesh(deskTopGeo, mats.structuralSteel);
  deskTop.position.set(32.4, crY + 0.88, -7.0);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  mezzanineAndGearGroup.add(deskTop);

  // Flush Carbon Fiber Center Console Trim Inlay running down the SCADA operator desktop
  const deskCarbonInlay = new THREE.Mesh(
    createChamferedBoxGeo(0.42, 0.016, 8.32, 0.006, 2),
    mats.interiorTrimCarbon,
  );
  deskCarbonInlay.position.set(32.82, crY + 0.922, -7.0);
  mezzanineAndGearGroup.add(deskCarbonInlay);

  // Recessed front modesty panel + 4 heavy brushed-steel C-frame legs for realistic knee space
  addBox(mezzanineAndGearGroup, 0.08, 0.68, 8.2, 31.86, crY + 0.5, -7.0, mats.chassisFrameBlack);
  for (const lz of [-11.0, -8.3, -5.7, -3.0]) {
    addBox(mezzanineAndGearGroup, 0.1, 0.84, 0.1, 31.95, crY + 0.42, lz, mats.chromeHardware, false);
    addBox(mezzanineAndGearGroup, 1.05, 0.06, 0.1, 32.42, crY + 0.03, lz, mats.chassisFrameBlack, false);
  }

  const scadaMonGeo = createChamferedBoxGeo(0.11, 0.88, 1.66, 0.02);
  const chairSeatGeo = createChamferedBoxGeo(0.54, 0.09, 0.52, 0.034);
  const chairBackGeo = createChamferedBoxGeo(0.085, 0.58, 0.48, 0.032);
  const chairHeadGeo = createChamferedBoxGeo(0.075, 0.16, 0.28, 0.026);
  const chairArmPadGeo = createChamferedBoxGeo(0.32, 0.04, 0.07, 0.015);
  const casterWheelGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.03, 10);

  for (const mz of [-9.8, -7.0, -4.2]) {
    // Articulated VESA monitor stand post + chamfered display bezel + keyboard deck
    const vesaPost = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.58, 10), mats.chromeHardware);
    vesaPost.position.set(32.34, crY + 1.18, mz);
    mezzanineAndGearGroup.add(vesaPost);
    const monFrame = new THREE.Mesh(scadaMonGeo, mats.chassisFrameBlack);
    monFrame.position.set(32.5, crY + 1.48, mz);
    monFrame.rotation.y = 0.04;
    monFrame.castShadow = true;
    mezzanineAndGearGroup.add(monFrame);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.78), mats.oeeMonitorMat);
    screen.rotation.y = -Math.PI * 0.5;
    screen.position.set(32.435, crY + 1.48, mz);
    mezzanineAndGearGroup.add(screen);

    // Desk keyboard, mouse, operations binder & stainless coffee mug / two-way radio dock
    const kb = new THREE.Mesh(createChamferedBoxGeo(0.22, 0.025, 0.52, 0.008), mats.chassisFrameBlack);
    kb.position.set(32.82, crY + 0.935, mz);
    mezzanineAndGearGroup.add(kb);
    const mouse = new THREE.Mesh(createChamferedBoxGeo(0.11, 0.024, 0.075, 0.01), mats.chassisFrameBlack);
    mouse.position.set(32.84, crY + 0.934, mz + 0.38);
    mezzanineAndGearGroup.add(mouse);
    const binder = new THREE.Mesh(createChamferedBoxGeo(0.28, 0.022, 0.34, 0.004), mats.industrialBlue);
    binder.position.set(32.72, crY + 0.932, mz - 0.52);
    binder.rotation.y = 0.14;
    mezzanineAndGearGroup.add(binder);
    const binderPage = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.28), mats.kanbanLabelMat);
    binderPage.rotation.x = -Math.PI * 0.5;
    binderPage.rotation.z = -0.14;
    binderPage.position.set(32.72, crY + 0.945, mz - 0.52);
    mezzanineAndGearGroup.add(binderPage);
    if (mz === -7.0) {
      // Insulated stainless factory shift coffee mug + Motorola-style radio handset on center console
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.14, 12), mats.chromeHardware);
      mug.position.set(32.76, crY + 0.99, mz + 0.62);
      mezzanineAndGearGroup.add(mug);
      const mugLid = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.02, 12), mats.chassisFrameBlack);
      mugLid.position.set(32.76, crY + 1.07, mz + 0.62);
      mezzanineAndGearGroup.add(mugLid);
      const radioBody = new THREE.Mesh(createChamferedBoxGeo(0.06, 0.16, 0.08, 0.01), mats.chassisFrameBlack);
      radioBody.position.set(32.68, crY + 1.0, mz + 0.85);
      mezzanineAndGearGroup.add(radioBody);
      const radioAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.18, 6), mats.tireRubber);
      radioAnt.position.set(32.68, crY + 1.15, mz + 0.87);
      mezzanineAndGearGroup.add(radioAnt);
    }

    // Sculpted 5-Star Ergonomic Swivel Task Chair
    const chair = new THREE.Group();
    chair.position.set(33.78, crY, mz);
    for (let leg = 0; leg < 5; leg++) {
      const ang = (leg / 5) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.036, 0.045), mats.chromeHardware);
      spoke.position.set(Math.cos(ang) * 0.16, 0.08, Math.sin(ang) * 0.16);
      spoke.rotation.y = -ang;
      chair.add(spoke);
      const wheel = new THREE.Mesh(casterWheelGeo, mats.chassisFrameBlack);
      wheel.rotation.x = Math.PI * 0.5;
      wheel.position.set(Math.cos(ang) * 0.29, 0.034, Math.sin(ang) * 0.29);
      chair.add(wheel);
    }
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.046, 0.36, 12), mats.chromeHardware);
    piston.position.set(0, 0.26, 0);
    chair.add(piston);
    const seat = new THREE.Mesh(chairSeatGeo, mats.chassisFrameBlack);
    seat.position.set(0, 0.47, 0);
    seat.castShadow = true;
    chair.add(seat);
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.46, 0.07), mats.chromeHardware);
    spine.position.set(0.25, 0.68, 0);
    spine.rotation.z = -0.12;
    chair.add(spine);
    const back = new THREE.Mesh(chairBackGeo, mats.workerNavy);
    back.position.set(0.24, 0.82, 0);
    back.rotation.z = -0.1;
    back.castShadow = true;
    chair.add(back);
    const headrest = new THREE.Mesh(chairHeadGeo, mats.chassisFrameBlack);
    headrest.position.set(0.27, 1.2, 0);
    headrest.rotation.z = -0.06;
    chair.add(headrest);
    for (const sz of [-0.28, 0.28]) {
      const armPost = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.22, 8), mats.chromeHardware);
      armPost.position.set(0.04, 0.58, sz);
      chair.add(armPost);
      const armPad = new THREE.Mesh(chairArmPadGeo, mats.chassisFrameBlack);
      armPad.position.set(0.02, 0.7, sz);
      chair.add(armPad);
    }
    mezzanineAndGearGroup.add(chair);
  }

  // 3 Sculpted 42U Industrial SCADA & PLC Server Rack Cabinets with perforated blade fronts, patch panels & cable ducts
  const serverRackGeo = createChamferedBoxGeo(0.94, 2.36, 1.66, 0.03);
  const serverDoorFrameGeo = createChamferedBoxGeo(0.05, 2.16, 1.48, 0.015);
  for (const [sIdx, sz] of [-10.2, -7.4, -4.6].entries()) {
    const rackBody = new THREE.Mesh(serverRackGeo, mats.chassisFrameBlack);
    rackBody.position.set(37.85, crY + 1.18, sz);
    rackBody.castShadow = true;
    mezzanineAndGearGroup.add(rackBody);

    const doorFrame = new THREE.Mesh(serverDoorFrameGeo, mats.structuralSteel);
    doorFrame.position.set(37.39, crY + 1.18, sz);
    mezzanineAndGearGroup.add(doorFrame);

    // Perforated 42U server blade, Ethernet patch-panel & status LED faceplate + chrome swing handle
    const rackFace = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 2.02), mats.serverRackFrontMat);
    rackFace.rotation.y = -Math.PI * 0.5;
    rackFace.position.set(37.358, crY + 1.18, sz);
    mezzanineAndGearGroup.add(rackFace);

    addBox(mezzanineAndGearGroup, 0.04, 0.2, 0.04, 37.34, crY + 1.16, sz + 0.68, mats.chromeHardware, false);
    const rackWarn = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.16), mats.warningPlacardMat);
    rackWarn.rotation.y = -Math.PI * 0.5;
    rackWarn.position.set(37.352, crY + 2.1, sz - 0.52);
    mezzanineAndGearGroup.add(rackWarn);

    const topDuct = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.85, 10), mats.conduitGalvanized);
    topDuct.position.set(37.85, crY + 2.78, sz);
    mezzanineAndGearGroup.add(topDuct);

    const statusLed = new THREE.Mesh(
      new THREE.PlaneGeometry(0.055, 1.75),
      sIdx === 1 ? mats.andonAmberMat : mats.andonGreenMat,
    );
    statusLed.rotation.y = -Math.PI * 0.5;
    statusLed.position.set(37.35, crY + 1.18, sz - 0.64);
    mezzanineAndGearGroup.add(statusLed);
    const diagScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.38), mats.oeeMonitorMat);
    diagScreen.rotation.y = -Math.PI * 0.5;
    diagScreen.position.set(37.348, crY + 1.65, sz + 0.12);
    mezzanineAndGearGroup.add(diagScreen);
  }

  // 16 Heavy-Duty Parts Sequencing Flow Racks across West & East Logistics Bays
  for (const rz of [-38.0, -24.0, -10.0, 4.0, 18.0, 32.0]) {
    const rackWOuter = buildPartsFlowRack(mats, `Gear_WestFlowRackOuter_${Math.round(rz)}`);
    rackWOuter.position.set(-46.0, 0, rz);
    mezzanineAndGearGroup.add(rackWOuter);
  }
  for (const rz of [-32.0, -16.0, 0.0, 16.0, 32.0]) {
    const rackWInner = buildPartsFlowRack(mats, `Gear_WestFlowRackInner_${Math.round(rz)}`);
    rackWInner.position.set(-34.0, 0, rz);
    mezzanineAndGearGroup.add(rackWInner);
  }
  for (const rz of [-32.0, -16.0, 0.0, 16.0, 32.0]) {
    const rackE = buildPartsFlowRack(mats, `Gear_EastFlowRack_${Math.round(rz)}`);
    rackE.position.set(36.5, 0, rz);
    rackE.rotation.y = Math.PI;
    mezzanineAndGearGroup.add(rackE);
  }

  // 4 Tire & Wheel Subassembly Carousels flanking the Powertrain Marriage zone (offset clear of columns)
  for (const [tx, tz, label] of [
    [-16.2, 17.5, 'Gear_TireCarousel_L1S'],
    [-16.2, 26.5, 'Gear_TireCarousel_L1N'],
    [16.2, 17.5, 'Gear_TireCarousel_L2S'],
    [16.2, 26.5, 'Gear_TireCarousel_L2N'],
  ] as const) {
    const carousel = buildTireStackCarousel(mats, label);
    carousel.position.set(tx, 0, tz);
    mezzanineAndGearGroup.add(carousel);
  }

  // 8 Palletized F-150 Lightning EV Battery Pack Shipping Skids (West Marriage Staging + East Bay Under-Catwalk)
  for (const [bx, bz, bName] of [
    [-26.5, 18.0, 'Gear_EVBatterySkid_W1'],
    [-26.5, 22.5, 'Gear_EVBatterySkid_W2'],
    [-26.5, 27.0, 'Gear_EVBatterySkid_W3'],
    [-29.8, 18.0, 'Gear_EVBatterySkid_W4'],
    [-29.8, 22.5, 'Gear_EVBatterySkid_W5'],
    [-29.8, 27.0, 'Gear_EVBatterySkid_W6'],
    [31.0, 18.0, 'Gear_EVBatterySkid_E1'],
    [31.0, 23.0, 'Gear_EVBatterySkid_E2'],
  ] as const) {
    const skid = buildEvBatterySkidPallet(mats, bName);
    skid.position.set(bx, 0, bz);
    mezzanineAndGearGroup.add(skid);
  }

  // 8 Dearborn "Doors-Off" Painted Truck Door Subassembly Carrier Racks (West & East Trim Feed Bays)
  const doorSpecs: Array<[number, number, THREE.MeshPhysicalMaterial, string]> = [
    [-26.8, -24.0, mats.truckPaintBlue, 'Gear_DoorRack_W1'],
    [-26.8, -17.0, mats.truckPaintRed, 'Gear_DoorRack_W2'],
    [-26.8, -10.0, mats.truckPaintWhite, 'Gear_DoorRack_W3'],
    [-26.8, -3.0, mats.truckPaintGray, 'Gear_DoorRack_W4'],
    [-26.8, 4.0, mats.truckPaintBlue, 'Gear_DoorRack_W5'],
    [-26.8, 11.0, mats.truckPaintRed, 'Gear_DoorRack_W6'],
    [31.0, -24.0, mats.truckPaintWhite, 'Gear_DoorRack_E1'],
    [31.0, -16.0, mats.truckPaintBlue, 'Gear_DoorRack_E2'],
  ];
  for (const [dx, dz, paint, dName] of doorSpecs) {
    const doorRack = buildDoorOffCarrierRack(mats, paint, dName);
    doorRack.position.set(dx, 0, dz);
    mezzanineAndGearGroup.add(doorRack);
  }

  // 10 Stacked Rough Timber Shipping Pallets with Shrink-Wrapped Crates in West & East Logistics Bays
  for (const [px, pz, tall, rotY, pName] of [
    [-40.5, -34.0, true, 0.08, 'Gear_PalletStack_W1'],
    [-40.5, -20.0, false, -0.12, 'Gear_PalletStack_W2'],
    [-40.5, -6.0, true, 0.05, 'Gear_PalletStack_W3'],
    [-40.5, 10.0, true, -0.06, 'Gear_PalletStack_W4'],
    [-40.5, 24.0, false, 0.14, 'Gear_PalletStack_W5'],
    [-40.5, 36.0, true, -0.08, 'Gear_PalletStack_W6'],
    [43.5, -26.0, true, 0.1, 'Gear_PalletStack_E1'],
    [43.5, -8.0, false, -0.05, 'Gear_PalletStack_E2'],
    [43.5, 12.0, true, 0.06, 'Gear_PalletStack_E3'],
    [43.5, 28.0, true, -0.1, 'Gear_PalletStack_E4'],
  ] as const) {
    const stack = buildPalletCrateStack(mats, tall, pName);
    stack.position.set(px, 0, pz);
    stack.rotation.y = rotY;
    mezzanineAndGearGroup.add(stack);
  }

  // 4 Autonomous AGV Tuggers towing Kitting Parts Carts
  const agvSpecs: Array<[number, number, number, string, string]> = [
    [-21.5, 8.0, 0, 'Gear_AGV_West1', 'Gear_KittingCart_West1'],
    [-21.5, -18.0, Math.PI, 'Gear_AGV_West2', 'Gear_KittingCart_West2'],
    [21.5, 16.0, 0, 'Gear_AGV_East1', 'Gear_KittingCart_East1'],
    [21.5, -26.0, Math.PI, 'Gear_AGV_East2', 'Gear_KittingCart_East2'],
  ];
  for (const [ax, az, rotY, agvName, cartName] of agvSpecs) {
    const agv = buildAgvTugger(mats, agvName);
    agv.position.set(ax, 0, az);
    agv.rotation.y = rotY;
    mezzanineAndGearGroup.add(agv);

    const cart = buildKittingCart(mats, cartName);
    cart.position.set(ax, 0, az + (rotY === 0 ? 2.2 : -2.2));
    cart.rotation.y = rotY;
    mezzanineAndGearGroup.add(cart);
  }

  // Hero Cockpit Dashboard & Center Console Trim Inspection Stations (Catwalk Tour Showcase + Line 1 & 2 Final Trim)
  const catwalkTrimShowcase = buildCockpitTrimInspectionStation(
    mats,
    'Station_CockpitTrimShowcase_Catwalk',
  );
  catwalkTrimShowcase.position.set(31.55, FORD_DIMS.mezzanineY + 0.14, 8.2);
  catwalkTrimShowcase.rotation.y = 0;
  mezzanineAndGearGroup.add(catwalkTrimShowcase);

  const line1TrimBench = buildCockpitTrimInspectionStation(
    mats,
    'Station_CockpitTrimBench_Line1',
  );
  line1TrimBench.position.set(-14.2, 0, -4.5);
  line1TrimBench.rotation.y = Math.PI * 0.5;
  mezzanineAndGearGroup.add(line1TrimBench);

  const line2TrimBench = buildCockpitTrimInspectionStation(
    mats,
    'Station_CockpitTrimBench_Line2',
  );
  line2TrimBench.position.set(14.2, 0, -6.5);
  line2TrimBench.rotation.y = -Math.PI * 0.5;
  mezzanineAndGearGroup.add(line2TrimBench);

  // 4 Wheeled Tiered Dashboard & Center Console Sequencing Carrier Racks flanking Final Trim bays
  for (const [cx, cz, rotY, cName] of [
    [-14.6, -16.5, Math.PI * 0.5, 'Gear_CockpitCarrierRack_L1'],
    [14.6, -18.5, -Math.PI * 0.5, 'Gear_CockpitCarrierRack_L2'],
    [-21.2, -6.5, Math.PI * 0.35, 'Gear_CockpitCarrierRack_West'],
    [21.2, -10.5, -Math.PI * 0.35, 'Gear_CockpitCarrierRack_East'],
  ] as const) {
    const rack = buildCockpitModuleCarrierRack(mats, cName);
    rack.position.set(cx, 0, cz);
    rack.rotation.y = rotY;
    mezzanineAndGearGroup.add(rack);
  }

  return {
    interiorRoot,
    highBayFixturesGroup,
    vehiclesGroup,
    robotsAndWorkersGroup,
    mezzanineAndGearGroup,
  };
}
