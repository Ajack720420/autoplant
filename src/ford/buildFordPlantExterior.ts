import * as THREE from 'three';
import { FORD_DIMS } from './fordPlantSpecs';
import { FordPlantMaterials } from './fordPlantMaterials';
import {
  buildAutoRackRailcar,
  buildFordPickupTruck,
  createChamferedBoxGeo,
  createDomeBollardGeo,
  createIBeamGeo,
} from './fordPlantProps';
import {
  FORD_CAMPUS_TREES,
  FORD_DOCKED_TRAILERS,
  FORD_EXTERIOR_LANDMARKS,
  FORD_EXTERIOR_SHRUBS,
  FORD_EXTERIOR_STREET_PROPS,
  FORD_MILLER_ROAD_MARKINGS,
  FORD_ROOF_SOLAR_ARRAYS,
} from './fordExteriorCampus';
import {
  buildCampusShrubsInstanced,
  buildCampusTreesInstanced,
  buildClass8SemiRig,
  buildDistantRougeSkyline,
  buildEastEvChargingCanopy,
  buildElectricalSubstation,
  buildFireHydrant,
  buildFlagpolePlaza,
  buildHighMastLightTower,
  buildIndustrialTankFarm,
  buildMillerRdBusShelter,
  buildMillerRdGatehouse,
  buildMillerRdWayfindingGantry,
  buildPartsShuttleBoxTruck,
  buildPowerhouseUtilityLinks,
  buildRailroadCrossingAndBumper,
  buildRailSwitchStand,
  buildRooftopCoolingTowerBank,
  buildSecurityPatrolSuv,
  buildSmokestackSteamPlumes,
  buildYardSwitcherLocomotive,
} from './fordExteriorProps';

export interface BuiltFordExterior {
  exteriorRoot: THREE.Group;
  frontWallGroup: THREE.Group;
  roofGroup: THREE.Group;
  contextGroup: THREE.Group;
}

export function buildFordPlantExterior(mats: FordPlantMaterials): BuiltFordExterior {
  const exteriorRoot = new THREE.Group();
  exteriorRoot.name = 'Static_Exterior_FordRougeShell';

  const frontWallGroup = new THREE.Group();
  frontWallGroup.name = 'Static_Exterior_MillerRdFrontWall';
  exteriorRoot.add(frontWallGroup);

  const roofGroup = new THREE.Group();
  roofGroup.name = 'Static_Exterior_SawtoothRoof';
  exteriorRoot.add(roofGroup);

  const contextGroup = new THREE.Group();
  contextGroup.name = 'Context_MillerRd_And_Powerhouse';

  const w = FORD_DIMS.width; // 110.0
  const d = FORD_DIMS.depth; // 110.0
  const hd = FORD_DIMS.halfDepth; // 55.0
  const eaveY = FORD_DIMS.eaveY; // 13.0
  const parapetY = FORD_DIMS.parapetY; // 14.0
  const wallT = FORD_DIMS.extWallT; // 0.62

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

  const addChamfered = (
    parent: THREE.Group,
    bw: number,
    bh: number,
    bd: number,
    bevel: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    castShadow = true,
  ): THREE.Mesh => {
    const m = new THREE.Mesh(createChamferedBoxGeo(bw, bh, bd, bevel, 2), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // Shared exterior hardware geometries
  const extBollardGeo = createDomeBollardGeo(0.135, 1.22);
  const extBollardBaseGeo = new THREE.CylinderGeometry(0.185, 0.2, 0.05, 16);
  const extBollardBandGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.085, 16);
  const addExteriorBollard = (parent: THREE.Group, bx: number, by: number, bz: number) => {
    const base = new THREE.Mesh(extBollardBaseGeo, mats.chassisFrameBlack);
    base.position.set(bx, by + 0.025, bz);
    parent.add(base);
    const post = new THREE.Mesh(extBollardGeo, mats.safetyYellow);
    post.position.set(bx, by, bz);
    post.castShadow = true;
    post.receiveShadow = true;
    parent.add(post);
    for (const ry of [0.76, 0.96]) {
      const ring = new THREE.Mesh(extBollardBandGeo, mats.chassisFrameBlack);
      ring.position.set(bx, by + ry, bz);
      parent.add(ring);
    }
  };

  // Shared dock seal, bumper, rain canopy & traffic signal builder for exterior shipping/rail bays
  const dockBumperGeo = createChamferedBoxGeo(0.22, 0.56, 0.34, 0.035, 2);
  const dockSignalBoxGeo = createChamferedBoxGeo(0.24, 0.54, 0.22, 0.025, 2);
  const dockLampGeo = new THREE.SphereGeometry(0.052, 10, 8);
  const addExteriorDockHardware = (
    parent: THREE.Group,
    wallX: number,
    outDirX: number,
    bayZ: number,
    bayWidth: number,
    doorH: number,
  ) => {
    const padX = wallX + outDirX * (wallT * 0.5 + 0.12);
    // Compressed black foam dock seal pads (vertical jambs + header pad)
    for (const side of [-1, 1]) {
      addChamfered(
        parent,
        0.28,
        doorH + 0.12,
        0.34,
        0.045,
        padX,
        doorH * 0.5 + 0.06,
        bayZ + side * (bayWidth * 0.5 + 0.12),
        mats.tireRubber,
        false,
      );
      // Molded heavy rubber truck dock bumpers near bottom corners
      const bumper = new THREE.Mesh(dockBumperGeo, mats.tireRubber);
      bumper.position.set(
        wallX + outDirX * (wallT * 0.5 + 0.15),
        0.52,
        bayZ + side * (bayWidth * 0.5 + 0.42),
      );
      bumper.castShadow = true;
      parent.add(bumper);
    }
    addChamfered(
      parent,
      0.3,
      0.34,
      bayWidth + 0.56,
      0.045,
      padX,
      doorH + 0.18,
      bayZ,
      mats.tireRubber,
      false,
    );

    // Projecting galvanized steel rain-hood canopy with angled steel wall brackets
    const canopyX = wallX + outDirX * (wallT * 0.5 + 0.72);
    const canopy = new THREE.Mesh(
      createChamferedBoxGeo(1.45, 0.14, bayWidth + 0.9, 0.025, 2),
      mats.conduitGalvanized,
    );
    canopy.position.set(canopyX, doorH + 0.62, bayZ);
    canopy.rotation.z = -outDirX * 0.14;
    canopy.castShadow = true;
    canopy.receiveShadow = true;
    parent.add(canopy);
    for (const side of [-1, 1]) {
      const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.32, 8), mats.structuralSteel);
      brace.position.set(
        wallX + outDirX * (wallT * 0.5 + 0.55),
        doorH + 1.05,
        bayZ + side * (bayWidth * 0.5 + 0.28),
      );
      brace.rotation.z = outDirX * 0.88;
      parent.add(brace);
    }

    // Exterior red/green dock status signal light beside jamb
    const sigX = wallX + outDirX * (wallT * 0.5 + 0.14);
    const sigZ = bayZ + bayWidth * 0.5 + 0.56;
    const sigBox = new THREE.Mesh(dockSignalBoxGeo, mats.chassisFrameBlack);
    sigBox.position.set(sigX, 3.45, sigZ);
    parent.add(sigBox);
    for (const [ly, lMat] of [
      [3.32, mats.andonGreenMat],
      [3.58, mats.beaconRedMat],
    ] as const) {
      const lamp = new THREE.Mesh(dockLampGeo, lMat);
      lamp.position.set(sigX + outDirX * 0.11, ly, sigZ);
      parent.add(lamp);
    }
  };

  // =========================================================================
  // 1. SOUTH MILLER RD FRONT FACADE (110m Albert Kahn Brick Piers + Steel-Sash Curtain Windows)
  // =========================================================================
  const fz = FORD_DIMS.southWallZ; // +55.0

  // Continuous brick lower plinth + beveled limestone water-table sill on left & right wings
  for (const [sx, sw] of [
    [-33.25, 43.5],
    [33.25, 43.5],
  ] as const) {
    // Brick base plinth (0 -> 1.7m) + lower granite kick curb
    addBox(frontWallGroup, sw, 1.7, wallT, sx, 0.85, fz, mats.kilnBrick);
    addChamfered(frontWallGroup, sw + 0.08, 0.24, wallT + 0.12, 0.025, sx, 0.12, fz + 0.03, mats.limestone, false);
    // Beveled limestone water-table sill
    addChamfered(frontWallGroup, sw + 0.18, 0.3, wallT + 0.22, 0.035, sx, 1.82, fz + 0.02, mats.limestone);
    // Floor-to-eave Kahn steel-sash industrial curtain glass (1.96 -> 12.1m)
    addBox(frontWallGroup, sw - 1.4, 10.14, 0.16, sx, 7.03, fz, mats.kahnWindowGlass, false);
    // Brick frieze + stepped Art-Deco limestone belt course & beveled coping parapet
    addBox(frontWallGroup, sw, 1.8, wallT, sx, 13.0, fz, mats.kilnBrick);
    addChamfered(frontWallGroup, sw + 0.12, 0.2, wallT + 0.16, 0.025, sx, 12.15, fz + 0.02, mats.limestone, false);
    addChamfered(frontWallGroup, sw + 0.2, 0.32, wallT + 0.28, 0.04, sx, parapetY, fz + 0.02, mats.limestone);
  }

  // Central Portal Surround (X = -11.5 -> +11.5): Monumental Art-Deco Entrance Frame & Stepped Attic Crown Pediment
  addBox(frontWallGroup, 23.0, 1.8, wallT, 0, 13.0, fz, mats.kilnBrick);
  addChamfered(frontWallGroup, 23.16, 0.22, wallT + 0.18, 0.03, 0, 12.15, fz + 0.02, mats.limestone, false);
  addChamfered(frontWallGroup, 23.4, 0.34, wallT + 0.3, 0.04, 0, parapetY + 0.02, fz + 0.02, mats.limestone);

  // Monumental Stepped Art-Deco Attic Crown Pediment rising above central portal (Y = 14.15 -> 16.45)
  addChamfered(frontWallGroup, 20.6, 0.92, wallT + 0.22, 0.04, 0, parapetY + 0.62, fz + 0.04, mats.kilnBrick);
  addChamfered(frontWallGroup, 21.0, 0.24, wallT + 0.36, 0.035, 0, parapetY + 1.15, fz + 0.05, mats.limestone);
  addChamfered(frontWallGroup, 14.4, 0.78, wallT + 0.28, 0.04, 0, parapetY + 1.62, fz + 0.06, mats.limestone);
  addChamfered(frontWallGroup, 14.8, 0.22, wallT + 0.4, 0.035, 0, parapetY + 2.08, fz + 0.07, mats.structuralSteel);
  addChamfered(frontWallGroup, 8.8, 0.34, wallT + 0.34, 0.035, 0, parapetY + 2.32, fz + 0.07, mats.limestone);
  // Subtle Ford Royal Blue ceramic architectural frieze inlay & Art-Deco fluted limestone ribs
  addChamfered(frontWallGroup, 13.2, 0.22, 0.1, 0.02, 0, parapetY + 1.64, fz + wallT * 0.5 + 0.19, mats.industrialBlue, false);
  for (const rx of [-8.8, -6.2, -3.6, 0, 3.6, 6.2, 8.8]) {
    const ribH = Math.abs(rx) > 6.5 ? 0.94 : 1.72;
    addChamfered(
      frontWallGroup,
      0.34,
      ribH,
      0.16,
      0.02,
      rx,
      parapetY + 0.18 + ribH * 0.5,
      fz + wallT * 0.5 + 0.2,
      mats.limestone,
      false,
    );
  }

  // Monumental Vertical Kahn Brick Pilasters with stepped limestone plinths, Art-Deco flutes & capitals
  const pilasterShaftGeo = createChamferedBoxGeo(1.16, parapetY, wallT + 0.36, 0.04, 2);
  const pilasterPlinthGeo = createChamferedBoxGeo(1.36, 1.92, wallT + 0.48, 0.045, 2);
  const pilasterFluteGeo = createChamferedBoxGeo(0.24, 9.6, 0.12, 0.025, 2);
  const pilasterCapSubGeo = createChamferedBoxGeo(1.32, 0.24, wallT + 0.48, 0.035, 2);
  const pilasterCapTopGeo = createChamferedBoxGeo(1.46, 0.36, wallT + 0.62, 0.045, 2);
  for (const px of [-54.2, -45.2, -36.0, -26.8, -17.6, -11.4, 11.4, 17.6, 26.8, 36.0, 45.2, 54.2]) {
    const shaft = new THREE.Mesh(pilasterShaftGeo, mats.kilnBrick);
    shaft.position.set(px, parapetY * 0.5, fz + 0.07);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    frontWallGroup.add(shaft);

    const plinth = new THREE.Mesh(pilasterPlinthGeo, mats.limestone);
    plinth.position.set(px, 0.96, fz + 0.08);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    frontWallGroup.add(plinth);

    const flute = new THREE.Mesh(pilasterFluteGeo, mats.limestone);
    flute.position.set(px, 7.1, fz + wallT * 0.5 + 0.23);
    frontWallGroup.add(flute);

    const capSub = new THREE.Mesh(pilasterCapSubGeo, mats.limestone);
    capSub.position.set(px, parapetY - 0.16, fz + 0.08);
    frontWallGroup.add(capSub);

    const capTop = new THREE.Mesh(pilasterCapTopGeo, mats.limestone);
    capTop.position.set(px, parapetY + 0.14, fz + 0.09);
    capTop.castShadow = true;
    frontWallGroup.add(capTop);
  }

  // Downward Architectural LED Wall-Pack Sconces mounted on South Brick Pilasters (glow warmly at dusk/night)
  const wallPackHoodGeo = createChamferedBoxGeo(0.42, 0.28, 0.24, 0.025, 2);
  const wallPackLensGeo = new THREE.BoxGeometry(0.32, 0.06, 0.16);
  for (const px of [-45.2, -36.0, -26.8, -17.6, 17.6, 26.8, 36.0, 45.2]) {
    const hood = new THREE.Mesh(wallPackHoodGeo, mats.structuralSteel);
    hood.position.set(px, 4.65, fz + wallT * 0.5 + 0.34);
    frontWallGroup.add(hood);
    const lens = new THREE.Mesh(wallPackLensGeo, mats.exteriorWallPackLedMat);
    lens.position.set(px, 4.49, fz + wallT * 0.5 + 0.34);
    frontWallGroup.add(lens);
  }

  // Red Fire Department Siamese Standpipe Connections (FDC) flanking South Facade wings
  const fdcPipeGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.72, 10);
  const fdcCapGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.08, 10);
  fdcCapGeo.rotateX(Math.PI * 0.5);
  for (const fx of [-51.8, 51.8]) {
    addChamfered(frontWallGroup, 0.44, 0.44, 0.08, 0.015, fx, 0.92, fz + wallT * 0.5 + 0.05, mats.firePipeRed, false);
    const stem = new THREE.Mesh(fdcPipeGeo, mats.firePipeRed);
    stem.position.set(fx, 0.56, fz + wallT * 0.5 + 0.26);
    frontWallGroup.add(stem);
    for (const cx of [-0.12, 0.12]) {
      const cap = new THREE.Mesh(fdcCapGeo, mats.chromeHardware);
      cap.position.set(fx + cx, 0.92, fz + wallT * 0.5 + 0.34);
      frontWallGroup.add(cap);
    }
  }

  // Galvanized Roof-Drain Downspouts & Collector Leader Boxes tucked beside outer South pilasters
  const downspoutGeo = new THREE.CylinderGeometry(0.085, 0.085, 12.6, 10);
  const leaderBoxGeo = createChamferedBoxGeo(0.42, 0.44, 0.34, 0.03, 2);
  for (const dx of [-45.95, -27.55, 27.55, 45.95]) {
    const pipe = new THREE.Mesh(downspoutGeo, mats.conduitGalvanized);
    pipe.position.set(dx, 6.45, fz + wallT * 0.5 + 0.14);
    frontWallGroup.add(pipe);
    const box = new THREE.Mesh(leaderBoxGeo, mats.conduitGalvanized);
    box.position.set(dx, 12.85, fz + wallT * 0.5 + 0.16);
    frontWallGroup.add(box);
  }

  // Secondary vertical steel mullions dividing the wide curtain glass bays
  const mullionGeo = createChamferedBoxGeo(0.2, 10.22, 0.28, 0.025, 2);
  for (const mx of [-49.7, -40.6, -31.4, -22.2, -14.5, 14.5, 22.2, 31.4, 40.6, 49.7]) {
    const mullion = new THREE.Mesh(mullionGeo, mats.structuralSteel);
    mullion.position.set(mx, 7.04, fz + 0.06);
    mullion.castShadow = true;
    frontWallGroup.add(mullion);
  }
  // Horizontal steel transom rails across the 110m curtain glass
  for (const ty of [4.5, 7.3, 10.1]) {
    addChamfered(frontWallGroup, 108.4, 0.22, 0.3, 0.025, 0, ty, fz + 0.07, mats.structuralSteel, false);
  }

  // Center Vestibule Portal Canopy & Iconic Backlit Ford Rouge Architectural Sign
  addBox(frontWallGroup, 21.6, 6.0, 0.18, 0, 9.1, fz, mats.kahnWindowGlass, false);
  for (const vx of [-6.8, 6.8]) {
    addChamfered(frontWallGroup, 4.2, 6.0, wallT + 0.28, 0.04, vx, 3.0, fz + 0.02, mats.kilnBrick);
    addChamfered(frontWallGroup, 4.46, 0.38, wallT + 0.42, 0.04, vx, 6.1, fz + 0.04, mats.limestone);
    // Exterior Art-Deco brushed-steel architectural wall-wash sconce on entrance piers
    addChamfered(frontWallGroup, 0.34, 0.78, 0.24, 0.03, vx, 3.45, fz + wallT * 0.5 + 0.24, mats.structuralSteel, false);
    const sconceGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.52, 10), mats.highBayLedMat);
    sconceGlow.position.set(vx, 3.45, fz + wallT * 0.5 + 0.32);
    frontWallGroup.add(sconceGlow);
  }

  // Grand double-height glass entrance vestibule with warm recessed foyer ceiling glow & stainless doors
  addBox(frontWallGroup, 9.4, 4.8, 0.18, 0, 2.4, fz + 0.12, mats.controlRoomGlass, false);
  // Recessed interior foyer depth box & warm architectural ceiling light strip behind entrance glazing
  addBox(frontWallGroup, 9.0, 0.08, 1.85, 0, 4.56, fz - 0.88, mats.exteriorWallPackLedMat, false);
  for (const jx of [-4.65, 4.65]) {
    addBox(frontWallGroup, 0.24, 4.75, 1.85, jx, 2.38, fz - 0.88, mats.wainscotSlate, false);
  }
  addChamfered(frontWallGroup, 9.56, 0.18, 0.32, 0.025, 0, 2.65, fz + 0.16, mats.chromeHardware, false);
  addChamfered(frontWallGroup, 9.56, 0.22, 0.34, 0.025, 0, 4.84, fz + 0.16, mats.chromeHardware, false);
  for (const dx of [-4.6, -2.3, 0.0, 2.3, 4.6]) {
    addChamfered(frontWallGroup, 0.15, 4.84, 0.28, 0.02, dx, 2.42, fz + 0.14, mats.chromeHardware, false);
  }
  const doorHandleGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.92, 10);
  const doorPushBarGeo = new THREE.CylinderGeometry(0.018, 0.018, 1.75, 10);
  for (const doorCenterX of [-3.45, -1.15, 1.15, 3.45]) {
    const pushBar = new THREE.Mesh(doorPushBarGeo, mats.chromeHardware);
    pushBar.rotation.z = Math.PI * 0.5;
    pushBar.position.set(doorCenterX, 1.18, fz + 0.28);
    frontWallGroup.add(pushBar);
    const pullSign = doorCenterX < 0 ? 1 : -1;
    const pull = new THREE.Mesh(doorHandleGeo, mats.chromeHardware);
    pull.position.set(doorCenterX + pullSign * 0.85, 1.32, fz + 0.32);
    frontWallGroup.add(pull);
  }

  // Projecting Sculpted Steel Canopy Marquee at Y = 6.2m (23.0m wide x 5.4m deep) with soffit downlights
  addChamfered(frontWallGroup, 23.0, 0.48, 5.42, 0.055, 0, 6.22, fz + 2.62, mats.structuralSteel);
  addChamfered(frontWallGroup, 23.28, 0.18, 5.62, 0.035, 0, 6.52, fz + 2.62, mats.limestone);
  addChamfered(frontWallGroup, 22.5, 0.1, 4.9, 0.02, 0, 5.95, fz + 2.55, mats.corrugatedMetal, false);
  // Recessed canopy soffit downlights
  const soffitTrimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.06, 14);
  const soffitLensGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.04, 14);
  for (let lx = -9.6; lx <= 9.6; lx += 2.4) {
    const trim = new THREE.Mesh(soffitTrimGeo, mats.chassisFrameBlack);
    trim.position.set(lx, 5.92, fz + 2.75);
    frontWallGroup.add(trim);
    const lens = new THREE.Mesh(soffitLensGeo, mats.highBayLedMat);
    lens.position.set(lx, 5.9, fz + 2.75);
    frontWallGroup.add(lens);
  }
  // Tension tie-rods with wall clevis plates & stainless turnbuckles supporting canopy outboard of sign cabinet
  const clevisGeo = createChamferedBoxGeo(0.28, 0.42, 0.24, 0.03, 2);
  const turnbuckleGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.56, 10);
  for (const rx of [-10.6, 10.6]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 5.8, 12), mats.chromeHardware);
    rod.position.set(rx, 8.35, fz + 2.35);
    rod.rotation.x = 0.78;
    rod.castShadow = true;
    frontWallGroup.add(rod);

    const turnbuckle = new THREE.Mesh(turnbuckleGeo, mats.structuralSteel);
    turnbuckle.position.set(rx, 8.35, fz + 2.35);
    turnbuckle.rotation.x = 0.78;
    frontWallGroup.add(turnbuckle);

    const wallClevis = new THREE.Mesh(clevisGeo, mats.structuralSteel);
    wallClevis.position.set(rx, 10.35, fz + 0.36);
    frontWallGroup.add(wallClevis);

    const deckClevis = new THREE.Mesh(clevisGeo, mats.structuralSteel);
    deckClevis.position.set(rx, 6.62, fz + 4.4);
    frontWallGroup.add(deckClevis);
  }

  // Iconic Backlit "FORD ROUGE · DEARBORN ASSEMBLY" Facade Sign (18.4m x 4.2m) with beveled frame & 5 gooseneck lamps
  const signBacking = addChamfered(frontWallGroup, 18.95, 4.45, 0.42, 0.06, 0, 9.25, fz + 0.36, mats.structuralSteel);
  signBacking.name = 'Exterior_FordPortalSignBacking';
  // Brushed stainless perimeter trim bezel framing the illuminated sign face
  addChamfered(frontWallGroup, 18.6, 0.12, 0.14, 0.02, 0, 11.34, fz + 0.56, mats.chromeHardware, false);
  addChamfered(frontWallGroup, 18.6, 0.12, 0.14, 0.02, 0, 7.16, fz + 0.56, mats.chromeHardware, false);
  for (const sx of [-9.24, 9.24]) {
    addChamfered(frontWallGroup, 0.12, 4.3, 0.14, 0.02, sx, 9.25, fz + 0.56, mats.chromeHardware, false);
  }
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(18.2, 4.0), mats.fordPortalSignMat);
  signFace.position.set(0, 9.25, fz + 0.58);
  signFace.name = 'Exterior_FordPortalSignFace';
  frontWallGroup.add(signFace);

  // 5 Overhead Gooseneck Sign-Wash Luminaire Arms illuminating the Ford Rouge sign
  const gooseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.35, 0.55),
    new THREE.Vector3(0, 0.38, 1.15),
    new THREE.Vector3(0, 0.08, 1.48),
  ]);
  const gooseArmGeo = new THREE.TubeGeometry(gooseCurve, 14, 0.036, 8, false);
  const gooseShadeGeo = new THREE.ConeGeometry(0.24, 0.22, 14, 1, true);
  const gooseBulbGeo = new THREE.SphereGeometry(0.08, 10, 8);
  for (const gx of [-7.4, -3.7, 0.0, 3.7, 7.4]) {
    const arm = new THREE.Mesh(gooseArmGeo, mats.chassisFrameBlack);
    arm.position.set(gx, 11.42, fz + 0.36);
    frontWallGroup.add(arm);
    const shade = new THREE.Mesh(gooseShadeGeo, mats.chassisFrameBlack);
    shade.position.set(gx, 11.42, fz + 1.84);
    frontWallGroup.add(shade);
    const bulb = new THREE.Mesh(gooseBulbGeo, mats.highBayLedMat);
    bulb.position.set(gx, 11.34, fz + 1.84);
    frontWallGroup.add(bulb);
  }

  // Famous Dearborn Truck Plant Living Green Sedum Roof Edge Band along South Roof
  addChamfered(frontWallGroup, 108.5, 0.55, 4.2, 0.06, 0, parapetY + 0.18, fz - 1.65, mats.livingRoof);

  // =========================================================================
  // 2. EAST, NORTH & WEST PERIMETER WALLS (110m Brick + Ribbon Glass + Shipping Bays)
  // =========================================================================
  // --- EAST WALL (X = +55.0): Brick piers + Kahn ribbon glass + 6 Shipping Roll-Up Bays ---
  const ex = FORD_DIMS.eastWallX; // +55.0
  addBox(exteriorRoot, wallT, 1.8, d, ex, 13.0, 0, mats.kilnBrick);
  addChamfered(exteriorRoot, wallT + 0.28, 0.32, d + 0.24, 0.04, ex, parapetY, 0, mats.limestone);
  addBox(exteriorRoot, 0.16, 5.9, d - 2.0, ex, 9.15, 0, mats.kahnWindowGlass, false);

  // Lower wall masonry segments framing 6 East Shipping Bays (bays at Z = -42, -26, -10, +6, +22, +38; width 5.2m)
  for (const [sz, sd] of [
    [-49.8, 10.4],
    [-34.0, 10.8],
    [-18.0, 10.8],
    [-2.0, 10.8],
    [14.0, 10.8],
    [30.0, 10.8],
    [47.8, 14.4],
  ] as const) {
    addBox(exteriorRoot, wallT, 6.2, sd, ex, 3.1, sz, mats.kilnBrick);
    addChamfered(exteriorRoot, wallT + 0.2, 0.3, sd + 0.06, 0.03, ex, 6.2, sz, mats.limestone);
  }
  for (const [idx, bayZ] of [-42.0, -26.0, -10.0, 6.0, 22.0, 38.0].entries()) {
    addBox(exteriorRoot, 0.2, 4.6, 5.2, ex - 0.06, 2.3, bayZ, mats.rollDoorMetal);
    addChamfered(exteriorRoot, wallT + 0.24, 0.36, 5.75, 0.035, ex, 4.78, bayZ, mats.limestone);
    addExteriorDockHardware(exteriorRoot, ex, 1, bayZ, 5.2, 4.6);
    if (idx === 2 || idx === 4) {
      addChamfered(exteriorRoot, 0.14, 1.32, 5.18, 0.025, ex + 0.4, 5.82, bayZ, mats.structuralSteel, false);
      const baySign = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 1.2), mats.shippingBaySignMat);
      baySign.rotation.y = Math.PI * 0.5;
      baySign.position.set(ex + 0.49, 5.82, bayZ);
      exteriorRoot.add(baySign);
    } else {
      // Compact Ford Blue & Steel Bay-ID header plate over every other shipping bay
      addChamfered(exteriorRoot, 0.1, 0.62, 1.85, 0.02, ex + 0.38, 5.75, bayZ, mats.structuralSteel, false);
      addChamfered(exteriorRoot, 0.06, 0.46, 1.62, 0.015, ex + 0.44, 5.75, bayZ, mats.industrialBlue, false);
    }
  }
  const sidePilasterGeo = createChamferedBoxGeo(wallT + 0.36, parapetY, 1.12, 0.04, 2);
  const sidePilasterCapGeo = createChamferedBoxGeo(wallT + 0.54, 0.36, 1.36, 0.04, 2);
  for (const pz of [-54.2, -45.5, -34.0, -22.0, -10.0, 0.0, 10.0, 22.0, 34.0, 45.5, 54.2]) {
    const pil = new THREE.Mesh(sidePilasterGeo, mats.kilnBrick);
    pil.position.set(ex + 0.06, parapetY * 0.5, pz);
    pil.castShadow = true;
    pil.receiveShadow = true;
    exteriorRoot.add(pil);
    const cap = new THREE.Mesh(sidePilasterCapGeo, mats.limestone);
    cap.position.set(ex + 0.08, parapetY + 0.12, pz);
    exteriorRoot.add(cap);
  }

  // Downward Architectural LED Wall-Pack Sconces on East Pilasters + Caged Steel Roof-Access Ladder
  for (const pz of [-45.5, -22.0, 0.0, 22.0, 45.5]) {
    const hood = new THREE.Mesh(wallPackHoodGeo, mats.structuralSteel);
    hood.rotation.y = Math.PI * 0.5;
    hood.position.set(ex + wallT * 0.5 + 0.34, 4.65, pz);
    exteriorRoot.add(hood);
    const lens = new THREE.Mesh(wallPackLensGeo, mats.exteriorWallPackLedMat);
    lens.rotation.y = Math.PI * 0.5;
    lens.position.set(ex + wallT * 0.5 + 0.34, 4.49, pz);
    exteriorRoot.add(lens);
  }
  const eastLadderZ = -49.5;
  for (const dz of [-0.22, 0.22]) {
    const stile = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 11.6, 8), mats.conduitGalvanized);
    stile.position.set(ex + wallT * 0.5 + 0.18, 8.2, eastLadderZ + dz);
    exteriorRoot.add(stile);
  }
  const eastLadderCageGeo = new THREE.TorusGeometry(0.36, 0.02, 6, 12, Math.PI * 1.15);
  for (let hy = 3.8; hy <= 13.4; hy += 1.6) {
    const hoop = new THREE.Mesh(eastLadderCageGeo, mats.conduitGalvanized);
    hoop.rotation.x = Math.PI * 0.5;
    hoop.rotation.z = -Math.PI * 0.57;
    hoop.position.set(ex + wallT * 0.5 + 0.42, hy, eastLadderZ);
    exteriorRoot.add(hoop);
  }

  // --- NORTH WALL (Z = -55.0): Dual Final Truck Roll-Out Portal Gates aligned to Line 1 & Line 2 ---
  const nz = FORD_DIMS.northWallZ; // -55.0
  addBox(exteriorRoot, w, 1.8, wallT, 0, 13.0, nz, mats.kilnBrick);
  addChamfered(exteriorRoot, w + 0.24, 0.32, wallT + 0.28, 0.04, 0, parapetY, nz, mats.limestone);
  addBox(exteriorRoot, w - 2.0, 5.9, 0.16, 0, 9.15, nz, mats.kahnWindowGlass, false);

  // Lower masonry segments framing dual roll-out doors at X = -8.0 and X = +8.0 (6.0m wide each)
  for (const [wxSeg, wdSeg] of [
    [-33.0, 44.0],
    [0.0, 10.0],
    [33.0, 44.0],
  ] as const) {
    addBox(exteriorRoot, wdSeg, 6.2, wallT, wxSeg, 3.1, nz, mats.kilnBrick);
    addChamfered(exteriorRoot, wdSeg + 0.06, 0.3, wallT + 0.2, 0.03, wxSeg, 6.2, nz, mats.limestone);
  }
  for (const gateX of [FORD_DIMS.line1X, FORD_DIMS.line2X]) {
    addBox(exteriorRoot, 6.0, 4.8, 0.2, gateX, 2.4, nz + 0.06, mats.rollDoorMetal);
    addChamfered(exteriorRoot, 6.65, 0.4, wallT + 0.28, 0.035, gateX, 4.98, nz, mats.limestone);
    // Exterior projecting roll-out portal rain canopy & black jamb seals
    addChamfered(exteriorRoot, 6.9, 0.16, 1.45, 0.025, gateX, 5.48, nz - 1.02, mats.conduitGalvanized);
    for (const side of [-1, 1]) {
      addChamfered(exteriorRoot, 0.32, 4.85, 0.28, 0.04, gateX + side * 3.14, 2.42, nz - 0.42, mats.tireRubber, false);
    }
  }
  const northPilasterGeo = createChamferedBoxGeo(1.12, parapetY, wallT + 0.36, 0.04, 2);
  const northPilasterCapGeo = createChamferedBoxGeo(1.36, 0.36, wallT + 0.54, 0.04, 2);
  for (const px of [-54.2, -45.2, -36.0, -26.8, -17.6, -11.5, -4.5, 4.5, 11.5, 17.6, 26.8, 36.0, 45.2, 54.2]) {
    const pil = new THREE.Mesh(northPilasterGeo, mats.kilnBrick);
    pil.position.set(px, parapetY * 0.5, nz - 0.06);
    pil.castShadow = true;
    pil.receiveShadow = true;
    exteriorRoot.add(pil);
    const cap = new THREE.Mesh(northPilasterCapGeo, mats.limestone);
    cap.position.set(px, parapetY + 0.12, nz - 0.08);
    exteriorRoot.add(cap);
  }

  // --- WEST WALL (X = -55.0): Rail Receiving Docks + Brick & Kahn Glazing ---
  const wx = FORD_DIMS.westWallX; // -55.0
  addBox(exteriorRoot, wallT, 1.8, d, wx, 13.0, 0, mats.kilnBrick);
  addChamfered(exteriorRoot, wallT + 0.28, 0.32, d + 0.24, 0.04, wx, parapetY, 0, mats.limestone);
  addBox(exteriorRoot, 0.16, 5.9, d - 2.0, wx, 9.15, 0, mats.kahnWindowGlass, false);

  for (const [sz, sd] of [
    [-46.0, 18.0],
    [-21.0, 20.0],
    [9.0, 28.0],
    [42.0, 26.0],
  ] as const) {
    addBox(exteriorRoot, wallT, 6.2, sd, wx, 3.1, sz, mats.kilnBrick);
    addChamfered(exteriorRoot, wallT + 0.2, 0.3, sd + 0.06, 0.03, wx, 6.2, sz, mats.limestone);
  }
  for (const bayZ of [-34.0, -8.0, 26.0]) {
    addBox(exteriorRoot, 0.2, 4.6, 6.0, wx + 0.06, 2.3, bayZ, mats.rollDoorMetal);
    addChamfered(exteriorRoot, wallT + 0.24, 0.36, 6.55, 0.035, wx, 4.78, bayZ, mats.limestone);
    addExteriorDockHardware(exteriorRoot, wx, -1, bayZ, 6.0, 4.6);
  }
  for (const pz of [-54.2, -40.5, -27.0, -13.5, 0.0, 13.5, 27.0, 40.5, 54.2]) {
    const pil = new THREE.Mesh(sidePilasterGeo, mats.kilnBrick);
    pil.position.set(wx - 0.06, parapetY * 0.5, pz);
    pil.castShadow = true;
    pil.receiveShadow = true;
    exteriorRoot.add(pil);
    const cap = new THREE.Mesh(sidePilasterCapGeo, mats.limestone);
    cap.position.set(wx - 0.08, parapetY + 0.12, pz);
    exteriorRoot.add(cap);
  }

  // =========================================================================
  // 3. ALBERT KAHN NORTH-FACING SAWTOOTH MONITOR ROOF (8 Bays across 110m Z)
  // =========================================================================
  const bayCount = 8;
  const baySpanZ = d / bayCount; // 13.75m per sawtooth bay
  const slopeRunZ = baySpanZ - 0.7;
  const riseY = FORD_DIMS.sawtoothPeakY - eaveY; // 3.0m
  const slopeLen = Math.hypot(slopeRunZ, riseY);
  const slopeAngle = Math.atan2(riseY, slopeRunZ);

  // True triangular sloped sawtooth end-wall gable geometry (flush under the pitched sawtooth deck!)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(0, 0);
  gableShape.lineTo(baySpanZ - 0.35, 0);
  gableShape.lineTo(0.35, riseY);
  gableShape.lineTo(0, riseY);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  // Rotate so shape X runs along +Z and extrusion depth runs along X
  gableGeo.rotateY(-Math.PI * 0.5);
  gableGeo.translate(0.21, 0, 0);

  const ridgeCapGeo = createChamferedBoxGeo(109.4, 0.22, 0.56, 0.045, 2);
  const gutterGeo = createChamferedBoxGeo(109.2, 0.24, 0.46, 0.03, 2);

  for (let i = 0; i < bayCount; i++) {
    const zNorth = -hd + i * baySpanZ;
    const zSouth = zNorth + baySpanZ;

    // Vertical North-facing clerestory daylight glass monitor
    addBox(
      roofGroup,
      108.5,
      riseY,
      0.16,
      0,
      eaveY + riseY * 0.5,
      zNorth + 0.35,
      mats.kahnWindowGlass,
      false,
    );
    // Steel monitor mullions aligned along X
    for (const mx of [-53.5, -36.0, -18.0, 0.0, 18.0, 36.0, 53.5]) {
      addBox(roofGroup, 0.22, riseY + 0.14, 0.3, mx, eaveY + riseY * 0.5, zNorth + 0.35, mats.structuralSteel, false);
    }

    // Sloped corrugated Galvalume sawtooth deck (no downward shadow block so interior high-bay shadows project cleanly)
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(109.0, 0.26, slopeLen),
      mats.corrugatedMetal,
    );
    deck.position.set(0, eaveY + riseY * 0.5, (zNorth + 0.35 + zSouth) * 0.5);
    deck.rotation.x = slopeAngle;
    deck.castShadow = false;
    deck.receiveShadow = true;
    roofGroup.add(deck);

    // Beveled Ridge Flashing Cap along the sawtooth peak & galvanized valley gutter
    const ridgeCap = new THREE.Mesh(ridgeCapGeo, mats.structuralSteel);
    ridgeCap.position.set(0, eaveY + riseY + 0.06, zNorth + 0.36);
    roofGroup.add(ridgeCap);

    const gutter = new THREE.Mesh(gutterGeo, mats.conduitGalvanized);
    gutter.position.set(0, eaveY + 0.08, zSouth - 0.15);
    roofGroup.add(gutter);

    // Flush triangular sloped East/West sawtooth end-wall gables (zero protruding rectangle!)
    for (const sideX of [-54.68, 54.68]) {
      const gable = new THREE.Mesh(gableGeo, mats.structuralSteel);
      gable.position.set(sideX, eaveY, zNorth);
      gable.receiveShadow = true;
      roofGroup.add(gable);
    }
  }

  // Eco-Campus Flush-Mounted Monocrystalline Photovoltaic Solar Arrays on South-Facing Sawtooth Decks
  for (const spec of FORD_ROOF_SOLAR_ARRAYS) {
    const zNorth = -hd + spec.bayIndex * baySpanZ;
    const zSouth = zNorth + baySpanZ;
    const solarGroup = new THREE.Group();
    solarGroup.name = `Roof_SolarPVArray_Bay${spec.bayIndex}_${spec.centerX > 0 ? 'E' : 'W'}`;
    solarGroup.position.set(spec.centerX, eaveY + riseY * 0.5, (zNorth + 0.35 + zSouth) * 0.5);
    solarGroup.rotation.x = slopeAngle;

    // Anodized aluminum mounting rack rails seated cleanly on the corrugated deck (deck top at local Y = +0.13)
    for (const rz of [-spec.panelSlopeDepth * 0.34, spec.panelSlopeDepth * 0.34]) {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(spec.panelWidth + 0.25, 0.07, 0.09),
        mats.conduitGalvanized,
      );
      rail.position.set(0, 0.165, rz);
      solarGroup.add(rail);
    }
    // Chamfered aluminum collector bezel frame + monocrystalline silicon solar face
    const frame = new THREE.Mesh(
      createChamferedBoxGeo(spec.panelWidth, 0.085, spec.panelSlopeDepth, 0.02, 2),
      mats.conduitGalvanized,
    );
    frame.position.set(0, 0.235, 0);
    frame.receiveShadow = true;
    solarGroup.add(frame);

    const pvFace = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.panelWidth - 0.18, spec.panelSlopeDepth - 0.18),
      mats.solarPanelMat,
    );
    pvFace.rotation.x = -Math.PI * 0.5;
    pvFace.position.set(0, 0.282, 0);
    solarGroup.add(pvFace);

    roofGroup.add(solarGroup);
  }

  // Famous Dearborn Truck Plant Living Green Sedum Roof Perimeter Trays (South, North & East/West edges)
  addChamfered(roofGroup, 107.6, 0.24, 5.2, 0.04, 0, eaveY + 0.52, fz - 2.8, mats.livingRoof, false);
  addChamfered(roofGroup, 107.6, 0.24, 4.4, 0.04, 0, eaveY + 0.52, nz + 2.5, mats.livingRoof, false);
  for (const sx of [-52.3, 52.3]) {
    addChamfered(roofGroup, 3.6, 0.22, 98.0, 0.04, sx, eaveY + 0.48, 0, mats.livingRoof, false);
    addChamfered(roofGroup, 0.16, 0.3, 98.4, 0.02, sx + (sx < 0 ? 1.85 : -1.85), eaveY + 0.52, 0, mats.conduitGalvanized, false);
  }

  // Multi-cell Rooftop Evaporative Cooling Tower Bank (NW mechanical deck)
  const roofCoolingTower = buildRooftopCoolingTowerBank(mats, 'Roof_CoolingTowerBank_NW');
  roofCoolingTower.position.set(-32.0, eaveY + 1.45, -10.5);
  roofGroup.add(roofCoolingTower);

  // Insulated Galvanized Rooftop Main Duct & Chilled-Water Pipe Bridges linking AHU Penthouses
  for (const [rx, zStart, zEnd] of [
    [-28.8, -28.0, 14.0],
    [28.8, -14.0, 24.0],
  ] as const) {
    const runLen = zEnd - zStart;
    const midZ = (zStart + zEnd) * 0.5;
    addChamfered(roofGroup, 1.15, 0.85, runLen, 0.05, rx, eaveY + 3.45, midZ, mats.hvacDuct, false);
    for (const pxOff of [-0.95, 0.95]) {
      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, runLen, 10),
        pxOff < 0 ? mats.conduitGalvanized : mats.industrialBlue,
      );
      pipe.rotation.x = Math.PI * 0.5;
      pipe.position.set(rx + pxOff, eaveY + 3.32, midZ);
      roofGroup.add(pipe);
    }
    // Steel pipe sleeper supports every 8m
    for (let sz = zStart + 2.0; sz <= zEnd - 2.0; sz += 8.0) {
      addBox(roofGroup, 2.5, 0.18, 0.24, rx, eaveY + 2.94, sz, mats.structuralSteel, false);
      for (const lx of [-1.0, 1.0]) {
        addBox(roofGroup, 0.14, 1.55, 0.14, rx + lx, eaveY + 2.15, sz, mats.structuralSteel, false);
      }
    }
  }

  // Rooftop Industrial Air-Handler Penthouses with curb rails, intake louvers, lathed exhaust caps & OSHA railings
  const exhaustCapPts = [
    new THREE.Vector2(0.58, 0),
    new THREE.Vector2(0.68, 0),
    new THREE.Vector2(0.64, 0.18),
    new THREE.Vector2(0.56, 1.38),
    new THREE.Vector2(0.84, 1.5),
    new THREE.Vector2(0.84, 1.62),
    new THREE.Vector2(0.18, 1.84),
    new THREE.Vector2(0.001, 1.86),
  ];
  const exhaustStackGeo = new THREE.LatheGeometry(exhaustCapPts, 18);
  const ahuCurbGeo = createChamferedBoxGeo(7.6, 0.36, 6.0, 0.04, 2);
  const ahuBodyGeo = createChamferedBoxGeo(7.2, 2.35, 5.6, 0.08, 2);
  const ahuCapGeo = createChamferedBoxGeo(7.54, 0.24, 5.94, 0.045, 2);
  const ahuLouverGeo = createChamferedBoxGeo(2.3, 1.32, 0.16, 0.025, 2);

  for (const [ax, az] of [
    [-34.0, 18.0],
    [34.0, -18.0],
    [-24.0, -32.0],
    [24.0, 28.0],
  ] as const) {
    const curb = new THREE.Mesh(ahuCurbGeo, mats.chassisFrameBlack);
    curb.position.set(ax, eaveY + 1.56, az);
    roofGroup.add(curb);

    const ahuBody = new THREE.Mesh(ahuBodyGeo, mats.corrugatedMetal);
    ahuBody.position.set(ax, eaveY + 2.86, az);
    ahuBody.castShadow = true;
    ahuBody.receiveShadow = true;
    roofGroup.add(ahuBody);

    const ahuCap = new THREE.Mesh(ahuCapGeo, mats.structuralSteel);
    ahuCap.position.set(ax, eaveY + 4.1, az);
    ahuCap.castShadow = true;
    roofGroup.add(ahuCap);

    // Intake louver bank panels on South & North penthouse faces
    for (const lz of [-2.78, 2.78]) {
      for (const lx of [-1.7, 1.7]) {
        const louver = new THREE.Mesh(ahuLouverGeo, mats.chassisFrameBlack);
        louver.position.set(ax + lx, eaveY + 2.95, az + lz);
        roofGroup.add(louver);
      }
    }

    // Twin lathed galvanized exhaust stacks with flared rain caps
    for (const fx of [-1.85, 1.85]) {
      const fanStack = new THREE.Mesh(exhaustStackGeo, mats.hvacDuct);
      fanStack.position.set(ax + fx, eaveY + 4.18, az);
      fanStack.castShadow = true;
      roofGroup.add(fanStack);
    }

    // Galvanized supply plenum duct elbow dropping from penthouse side into sawtooth roof
    addChamfered(roofGroup, 1.2, 1.05, 2.2, 0.04, ax + 4.15, eaveY + 2.45, az, mats.hvacDuct, false);
    addChamfered(roofGroup, 1.15, 1.45, 1.15, 0.04, ax + 4.15, eaveY + 1.5, az, mats.hvacDuct, false);

    // Perimeter yellow rooftop safety rail along penthouse service edge
    for (const rx of [-3.4, 0, 3.4]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.05, 8), mats.safetyYellow);
      post.position.set(ax + rx, eaveY + 4.72, az + 2.72);
      roofGroup.add(post);
    }
    for (const ry of [4.82, 5.22]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 6.84, 8), mats.safetyYellow);
      rail.rotation.z = Math.PI * 0.5;
      rail.position.set(ax, eaveY + ry, az + 2.72);
      roofGroup.add(rail);
    }
  }

  // Rooftop corner chrome lightning arrester masts perched on the 4 main building parapet piers
  const parapetRodGeo = new THREE.CylinderGeometry(0.014, 0.028, 1.65, 6);
  const parapetRodBaseGeo = new THREE.CylinderGeometry(0.075, 0.095, 0.14, 8);
  for (const cx of [-54.4, 54.4]) {
    for (const cz of [-54.4, 54.4]) {
      const base = new THREE.Mesh(parapetRodBaseGeo, mats.structuralSteel);
      base.position.set(cx, parapetY + 0.12, cz);
      roofGroup.add(base);
      const rod = new THREE.Mesh(parapetRodGeo, mats.chromeHardware);
      rod.position.set(cx, parapetY + 1.0, cz);
      roofGroup.add(rod);
    }
  }

  // =========================================================================
  // 4. EXTERIOR CONTEXT: POWERHOUSE ANNEX, 42m SMOKESTACKS, RAIL SPUR & MILLER RD CAMPUS
  // =========================================================================
  // Grounded 650m Miller Rd Asphalt Horizon (y = -0.05)
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(650, 650), mats.asphaltDrive);
  yard.rotation.x = -Math.PI * 0.5;
  yard.position.y = -0.05;
  yard.receiveShadow = true;
  yard.name = 'Exterior_MillerRd_AsphaltHorizon';
  contextGroup.add(yard);

  // Concrete Miller Rd Curb & Pedestrian Sidewalk Apron seamlessly meeting widened East & West aprons (-88.5 -> +77.5)
  addChamfered(contextGroup, 166.0, 0.16, 8.6, 0.03, -5.5, 0.03, fz + 4.3, mats.concreteSidewalk, false);
  // Raised limestone curb stone edge along the Miller Rd South apron
  addChamfered(contextGroup, 166.1, 0.2, 0.28, 0.03, -5.5, 0.08, fz + 8.58, mats.limestone, false);
  // Concrete shipping & rail loading aprons along East (+55 -> +77.5) & West (-88.5 -> -55) walls
  addBox(contextGroup, 22.5, 0.14, 120.6, ex + 11.25, 0.02, 3.3, mats.concreteSidewalk, false);
  addBox(contextGroup, 33.5, 0.14, 120.6, wx - 16.75, 0.02, 3.3, mats.concreteSidewalk, false);

  // Architectural Flamed-Granite Entrance Forecourt Paver Carpet + Limestone Border framing Miller Rd Portal
  addBox(contextGroup, 26.0, 0.014, 8.2, 0, 0.114, fz + 4.2, mats.plazaGranitePaverMat, false);
  for (const bx of [-13.15, 13.15]) {
    addChamfered(contextGroup, 0.3, 0.04, 8.25, 0.01, bx, 0.12, fz + 4.2, mats.limestone, false);
  }

  // 4 Composite Oak-Slat & Brushed-Steel Visitor Plaza Benches flanking the Miller Rd Entrance
  for (const bx of [-15.4, -12.6, 12.6, 15.4]) {
    const bz = fz + 3.2;
    addChamfered(contextGroup, 2.05, 0.09, 0.56, 0.02, bx, 0.56, bz, mats.palletWoodMat);
    addChamfered(contextGroup, 2.05, 0.34, 0.07, 0.015, bx, 0.84, bz - 0.24, mats.palletWoodMat);
    for (const lx of [-0.78, 0.78]) {
      addChamfered(contextGroup, 0.09, 0.44, 0.48, 0.015, bx + lx, 0.33, bz, mats.structuralSteel);
    }
  }

  // Curbed Manicured Michigan Campus Lawns surrounding the industrial aprons & Miller Rd boulevard
  const addCurbedCampusLawn = (
    lx: number,
    lz: number,
    lw: number,
    ld: number,
    curbSides: Array<'north' | 'south' | 'east' | 'west'>,
  ) => {
    const turf = new THREE.Mesh(new THREE.BoxGeometry(lw, 0.08, ld), mats.campusLawnMat);
    turf.position.set(lx, -0.025, lz);
    turf.receiveShadow = true;
    contextGroup.add(turf);
    for (const side of curbSides) {
      if (side === 'north') {
        addChamfered(contextGroup, lw + 0.2, 0.16, 0.28, 0.03, lx, 0.02, lz - ld * 0.5, mats.limestone, false);
      } else if (side === 'south') {
        addChamfered(contextGroup, lw + 0.2, 0.16, 0.28, 0.03, lx, 0.02, lz + ld * 0.5, mats.limestone, false);
      } else if (side === 'west') {
        addChamfered(contextGroup, 0.28, 0.16, ld + 0.2, 0.03, lx - lw * 0.5, 0.02, lz, mats.limestone, false);
      } else if (side === 'east') {
        addChamfered(contextGroup, 0.28, 0.16, ld + 0.2, 0.03, lx + lw * 0.5, 0.02, lz, mats.limestone, false);
      }
    }
  };
  // South Boulevard Greenbelt (across Miller Rd, seamlessly reaching 300m past 360° horizon treeline)
  addCurbedCampusLawn(0, 191.6, 620.0, 216.8, ['north']);
  // East Shipping Yard Setback Greenbelt (X = +77.8 -> +300.0, Z = -64.0 -> +66.0 keeping Miller Rd open)
  addCurbedCampusLawn(188.9, 1.0, 222.2, 130.0, ['west', 'south']);
  // West Powerhouse Perimeter Greenbelt (X = -300.0 -> -88.8, Z = -64.0 -> +66.0 keeping Miller Rd open)
  addCurbedCampusLawn(-194.4, 1.0, 211.2, 130.0, ['east', 'south']);
  // North Horizon Campus Greenbelt (Z = -300.0 -> -62.0)
  addCurbedCampusLawn(0, -181.0, 620.0, 238.0, ['south']);

  // Architectural Dark-Steel Campus Perimeter Security Fence with Brick Piers (East yard edge + West utility frontage)
  const addCampusFenceSegment = (x1: number, z1: number, x2: number, z2: number, pierStep: number) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const mx = (x1 + x2) * 0.5;
    const mz = (z1 + z2) * 0.5;
    const ang = Math.atan2(x2 - x1, z2 - z1);
    const fenceH = 2.45;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(len, fenceH - 0.28), mats.safetyMeshFence);
    panel.position.set(mx, 0.1 + fenceH * 0.5, mz);
    panel.rotation.y = ang + Math.PI * 0.5;
    contextGroup.add(panel);
    for (const ry of [0.35, 2.45]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, 0.07), mats.chassisFrameBlack);
      rail.position.set(mx, ry, mz);
      rail.rotation.y = ang + Math.PI * 0.5;
      contextGroup.add(rail);
    }
    const piers = Math.max(1, Math.round(len / pierStep));
    for (let i = 0; i <= piers; i++) {
      const t = i / piers;
      const px = x1 + (x2 - x1) * t;
      const pz = z1 + (z2 - z1) * t;
      addChamfered(contextGroup, 0.62, 2.65, 0.62, 0.03, px, 1.38, pz, mats.kilnBrick);
      addChamfered(contextGroup, 0.76, 0.16, 0.76, 0.025, px, 2.76, pz, mats.limestone, false);
    }
  };
  addCampusFenceSegment(77.6, -56.0, 77.6, 52.0, 18.0);
  addCampusFenceSegment(-88.6, 55.2, -65.0, 55.2, 11.8);

  // Miller Rd Boulevard Lane Markings along South Asphalt Drive (Z = +69m -> +81m, continuous to horizon)
  for (const rz of [fz + 13.8, fz + 25.2]) {
    addBox(contextGroup, 560.0, 0.02, 0.22, 0, -0.035, rz, mats.limestone, false);
  }
  for (const dz of [-0.22, 0.22]) {
    addBox(contextGroup, 560.0, 0.02, 0.16, 0, -0.035, fz + 19.5 + dz, mats.safetyYellow, false);
  }
  // Dual-wheel semi-truck asphalt tire-wear tracks along both Miller Rd travel lanes
  const tireTrackGeo = new THREE.PlaneGeometry(540.0, 0.88);
  tireTrackGeo.rotateX(-Math.PI * 0.5);
  for (const tz of FORD_MILLER_ROAD_MARKINGS.tireTrackZs) {
    const track = new THREE.Mesh(tireTrackGeo, mats.roadTireTrackMat);
    track.position.set(0, -0.041, tz);
    contextGroup.add(track);
  }
  // Weathered painted white highway directional arrows & entrance stop-bars on Miller Rd
  const laneArrowGeo = new THREE.PlaneGeometry(4.6, 2.3);
  laneArrowGeo.rotateX(-Math.PI * 0.5);
  for (const arrow of FORD_MILLER_ROAD_MARKINGS.laneArrows) {
    const decal = new THREE.Mesh(laneArrowGeo, mats.roadMarkingArrowMat);
    decal.position.set(arrow.x, -0.028, arrow.z);
    decal.rotation.y = arrow.dirX < 0 ? Math.PI : 0;
    contextGroup.add(decal);
  }
  addBox(contextGroup, 0.48, 0.018, 4.6, 14.5, -0.034, fz + 16.65, mats.limestone, false);
  addBox(contextGroup, 0.48, 0.018, 4.6, -14.5, -0.034, fz + 22.35, mats.limestone, false);
  // East Shipping Apron Painted Bay Staging Lines flanking each finished-truck roll-out lane
  for (const lz of [-46.0, -38.0, -30.0, -22.0, -14.0, -6.0, 2.0, 10.0, 18.0, 26.0, 34.0, 42.0]) {
    addBox(contextGroup, 17.5, 0.02, 0.16, ex + 10.4, 0.095, lz, mats.safetyYellow, false);
  }

  // Crosswalk yellow safety stripes at Miller Rd entrance (cleanly above granite forecourt paver carpet)
  for (let i = -5; i <= 5; i++) {
    addBox(contextGroup, 0.72, 0.018, 3.2, i * 1.45, 0.128, fz + 6.4, mats.safetyYellow, false);
  }

  // Architectural Art-Deco Brick & Limestone Entrance Planters with Layered Multi-Species Landscaping
  const planterBarkGeo = new THREE.BoxGeometry(4.05, 0.1, 1.48);
  const planterHedgeGeo = new THREE.DodecahedronGeometry(0.46, 1);
  const planterGrassBladeGeo = new THREE.ConeGeometry(0.11, 0.68, 5);
  for (const [px, pz] of [
    [-32.0, fz + 2.45],
    [-9.4, fz + 3.15],
    [9.4, fz + 3.15],
    [32.0, fz + 2.45],
  ] as const) {
    addChamfered(contextGroup, 4.4, 0.74, 1.85, 0.04, px, 0.48, pz, mats.kilnBrick);
    addChamfered(contextGroup, 4.66, 0.14, 2.08, 0.03, px, 0.9, pz, mats.limestone);
    const mulch = new THREE.Mesh(planterBarkGeo, mats.treeBarkMat);
    mulch.position.set(px, 0.87, pz);
    contextGroup.add(mulch);

    // Layered multi-tone evergreen boxwoods, ornamental fountain grasses & lush foliage accents
    for (const [ox, oz, sx, sy, sz, mat] of [
      [-1.48, -0.18, 1.15, 0.95, 1.05, mats.treeFoliageMat],
      [-0.78, 0.14, 1.25, 1.28, 1.08, mats.livingRoof],
      [0.0, -0.06, 1.42, 1.56, 1.12, mats.treeFoliageMat],
      [0.82, 0.16, 1.22, 1.22, 1.04, mats.livingRoof],
      [1.48, -0.14, 1.12, 0.92, 1.02, mats.treeFoliageMat],
      [-1.12, 0.34, 0.72, 0.62, 0.7, mats.campusLawnMat],
      [1.12, 0.32, 0.74, 0.65, 0.7, mats.campusLawnMat],
    ] as const) {
      const bush = new THREE.Mesh(planterHedgeGeo, mat);
      bush.scale.set(sx, sy, sz);
      bush.position.set(px + ox, 0.92 + sy * 0.28, pz + oz);
      bush.rotation.y = ox * 1.4;
      bush.castShadow = true;
      bush.receiveShadow = true;
      contextGroup.add(bush);
    }
    // Ornamental spiky grass tufts along front planter edge
    for (const gx of [-1.62, -0.42, 0.42, 1.62]) {
      for (const tilt of [-0.26, 0, 0.26]) {
        const blade = new THREE.Mesh(planterGrassBladeGeo, mats.livingRoof);
        blade.position.set(px + gx + tilt * 0.25, 1.18, pz + 0.46);
        blade.rotation.z = tilt;
        blade.rotation.x = 0.18;
        contextGroup.add(blade);
      }
    }
  }

  // Monumental Triple Flagpole Plaza (US, Michigan & Ford Blue banners) balancing the West Pylon Monument
  const flagpolePlaza = buildFlagpolePlaza(mats);
  flagpolePlaza.position.set(...FORD_EXTERIOR_LANDMARKS.flagpolePlaza);
  contextGroup.add(flagpolePlaza);

  // Miller Rd Shipping & Security Gatehouse (Gate 04) with vehicular barrier arm at SE Shipping Entry
  const gatehouse = buildMillerRdGatehouse(mats);
  gatehouse.position.set(...FORD_EXTERIOR_LANDMARKS.securityGatehouse);
  contextGroup.add(gatehouse);

  // Monumental Ford Rouge Miller Rd Sidewalk Pylon Monument (West of entrance drive)
  const pylonX = -20.8;
  const pylonZ = fz + 6.6;
  addChamfered(contextGroup, 4.8, 0.55, 1.15, 0.05, pylonX, 0.38, pylonZ, mats.limestone);
  addChamfered(contextGroup, 4.3, 2.25, 0.86, 0.05, pylonX, 1.72, pylonZ, mats.kilnBrick);
  addChamfered(contextGroup, 4.58, 0.24, 1.04, 0.035, pylonX, 2.94, pylonZ, mats.limestone);
  const pylonFace = new THREE.Mesh(new THREE.PlaneGeometry(3.85, 1.02), mats.fordPortalSignMat);
  pylonFace.position.set(pylonX, 1.85, pylonZ + 0.44);
  contextGroup.add(pylonFace);

  // Heavy-Duty Domed Yellow Steel Security Bollards framing Portal & East Shipping Bays
  for (const bx of [-6.0, -4.6, 4.6, 6.0]) {
    addExteriorBollard(contextGroup, bx, 0.11, fz + 5.8);
  }
  for (const bz of [-45.5, -38.5, -29.5, -22.5, -13.5, -6.5, 2.5, 9.5, 18.5, 25.5, 34.5, 41.5]) {
    addExteriorBollard(contextGroup, ex + 0.95, 0.09, bz);
  }

  // Sculpted Twin-Arm Curved Cobra-Head LED Streetlamps along Miller Rd South Drive
  const lampBaseGeo = new THREE.CylinderGeometry(0.24, 0.3, 0.72, 10);
  const lampPoleGeo = new THREE.CylinderGeometry(0.095, 0.165, 8.2, 10);
  const lampHeadGeo = createChamferedBoxGeo(0.66, 0.13, 0.32, 0.03, 2);
  const lampLensGeo = createChamferedBoxGeo(0.52, 0.04, 0.22, 0.012, 2);
  const makeLampArmGeo = (dir: number) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(dir * 0.45, 0.42, 0),
      new THREE.Vector3(dir * 1.1, 0.56, 0),
      new THREE.Vector3(dir * 1.45, 0.52, 0),
    ]);
    return new THREE.TubeGeometry(curve, 12, 0.042, 8, false);
  };
  const leftLampArmGeo = makeLampArmGeo(-1);
  const rightLampArmGeo = makeLampArmGeo(1);

  for (const lx of [-46.0, -28.0, -15.0, 15.0, 28.0, 46.0]) {
    const ped = new THREE.Mesh(lampBaseGeo, mats.concreteSidewalk);
    ped.position.set(lx, 0.36, fz + 10.5);
    ped.castShadow = true;
    contextGroup.add(ped);

    const pole = new THREE.Mesh(lampPoleGeo, mats.structuralSteel);
    pole.position.set(lx, 4.78, fz + 10.5);
    pole.castShadow = true;
    contextGroup.add(pole);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mats.structuralSteel);
    finial.position.set(lx, 8.92, fz + 10.5);
    contextGroup.add(finial);

    for (const [dir, armGeo] of [
      [-1, leftLampArmGeo],
      [1, rightLampArmGeo],
    ] as const) {
      const arm = new THREE.Mesh(armGeo, mats.structuralSteel);
      arm.position.set(lx, 8.45, fz + 10.5);
      contextGroup.add(arm);

      const head = new THREE.Mesh(lampHeadGeo, mats.structuralSteel);
      head.position.set(lx + dir * 1.62, 8.96, fz + 10.5);
      head.castShadow = true;
      contextGroup.add(head);

      const lens = new THREE.Mesh(lampLensGeo, mats.streetLampLedMat);
      lens.position.set(lx + dir * 1.62, 8.89, fz + 10.5);
      contextGroup.add(lens);
    }
  }

  // --- WEST FREIGHT RAIL SIDING SPUR (X = -60.5) & 3 ENCLOSED AUTO-RACK RAILCARS ---
  const railX = -60.5;
  // Crushed granite railroad ballast embankment bed (replaces flat black strip)
  addChamfered(contextGroup, 4.85, 0.14, 108.0, 0.06, railX, 0.11, 0, mats.gravelBallastMat, false);
  for (let tz = -51.0; tz <= 51.0; tz += 1.65) {
    addBox(contextGroup, 2.6, 0.08, 0.24, railX, 0.18, tz, mats.skilletDeckMat, false);
  }
  for (const rx of [railX - 0.72, railX + 0.72]) {
    addBox(contextGroup, 0.11, 0.14, 106.0, rx, 0.26, 0, mats.chromeHardware, false);
  }
  // Railroad Wheel-Stop Bumper & Michigan Crossbuck Flasher Signal at South end of West rail spur
  const railBumperSignal = buildRailroadCrossingAndBumper(mats);
  railBumperSignal.position.set(railX, 0.14, 52.8);
  contextGroup.add(railBumperSignal);

  for (const [cz, mat, label] of [
    [12.0, mats.safetyYellow, 'Context_AutoRackRailcar_MidYellow'],
    [-13.0, mats.truckPaintBlue, 'Context_AutoRackRailcar_NorthBlue'],
    [-38.0, mats.corrugatedMetal, 'Context_AutoRackRailcar_SouthSilver'],
  ] as const) {
    const railcar = buildAutoRackRailcar(mats, mat, label);
    railcar.position.set(railX, 0.22, cz);
    contextGroup.add(railcar);
  }

  // Ford Rouge Plant EMD SW1500 Diesel-Electric Yard Switcher Locomotive leading the West rail consist Southward
  const yardSwitcher = buildYardSwitcherLocomotive(mats, 'Context_FordRouge_YardSwitcherLoco');
  yardSwitcher.position.set(...FORD_EXTERIOR_STREET_PROPS.yardSwitcherLocomotive);
  yardSwitcher.rotation.y = Math.PI;
  contextGroup.add(yardSwitcher);

  // --- HISTORIC FORD ROUGE POWERHOUSE ANNEX (X = -72.0, Z = -14.0) ---
  const phX = FORD_DIMS.powerhouseCenterX; // -72.0
  const phZ = FORD_DIMS.powerhouseCenterZ; // -14.0
  const phW = 15.0;
  const phH = 18.5;
  const phD = 28.0;

  addBox(contextGroup, phW, phH, phD, phX, phH * 0.5, phZ, mats.kilnBrick);
  // Stepped limestone base water-table & multi-tier Art-Deco cornice parapet
  addChamfered(contextGroup, phW + 0.44, 1.45, phD + 0.44, 0.05, phX, 0.72, phZ, mats.limestone);
  addChamfered(contextGroup, phW + 0.48, 0.34, phD + 0.48, 0.04, phX, phH - 0.45, phZ, mats.limestone);
  addChamfered(contextGroup, phW + 0.82, 0.54, phD + 0.82, 0.055, phX, phH + 0.18, phZ, mats.limestone);

  // Monumental Corner & Bay Brick Pilasters with limestone capitals on Powerhouse Annex
  const phPilasterGeo = createChamferedBoxGeo(1.15, phH + 0.2, 1.15, 0.04, 2);
  const phPilasterCapGeo = createChamferedBoxGeo(1.42, 0.42, 1.42, 0.045, 2);
  for (const px of [phX - phW * 0.5, phX + phW * 0.5]) {
    for (const pz of [-13.4, -7.2, -2.4, 2.4, 7.2, 13.4]) {
      const pil = new THREE.Mesh(phPilasterGeo, mats.kilnBrick);
      pil.position.set(px, phH * 0.5, phZ + pz);
      pil.castShadow = true;
      contextGroup.add(pil);
      const cap = new THREE.Mesh(phPilasterCapGeo, mats.limestone);
      cap.position.set(px, phH + 0.22, phZ + pz);
      contextGroup.add(cap);
    }
  }

  // Glazed Rooftop Clerestory Turbine Monitor + 3 Lathed Turbine Exhaust Ventilators
  addChamfered(contextGroup, phW - 2.6, 2.4, phD - 4.0, 0.08, phX, phH + 1.55, phZ, mats.corrugatedMetal);
  addBox(contextGroup, phW - 2.4, 1.25, phD - 5.2, phX, phH + 1.65, phZ, mats.kahnWindowGlass, false);
  addChamfered(contextGroup, phW - 2.1, 0.32, phD - 3.5, 0.05, phX, phH + 2.86, phZ, mats.structuralSteel);
  for (const vz of [-7.5, 0.0, 7.5]) {
    const vent = new THREE.Mesh(exhaustStackGeo, mats.hvacDuct);
    vent.position.set(phX, phH + 2.98, phZ + vz);
    vent.castShadow = true;
    contextGroup.add(vent);
  }

  // Tall Albert Kahn Turbine-Hall Vertical Glazed Windows with Limestone Sills, Muntin Grids & Exterior Pilaster Sconces
  for (const wOffsetZ of [-9.5, -4.8, 0.0, 4.8, 9.5]) {
    const winX = phX - phW * 0.5 - 0.06;
    const winZ = phZ + wOffsetZ;
    addBox(contextGroup, 0.24, 12.2, 3.1, winX, 9.1, winZ, mats.kahnWindowGlass, false);
    addChamfered(contextGroup, 0.42, 0.34, 3.46, 0.035, winX - 0.05, 2.95, winZ, mats.limestone, false);
    addChamfered(contextGroup, 0.42, 0.34, 3.46, 0.035, winX - 0.05, 15.32, winZ, mats.limestone, false);
    // Horizontal steel window transom bars
    for (const ty of [5.8, 8.9, 12.1]) {
      addBox(contextGroup, 0.32, 0.14, 3.16, winX - 0.02, ty, winZ, mats.structuralSteel, false);
    }
    addBox(contextGroup, 0.32, 12.2, 0.14, winX - 0.02, 9.1, winZ, mats.structuralSteel, false);
  }
  for (const wOffsetX of [-4.0, 4.0]) {
    const winX = phX + wOffsetX;
    const winZ = phZ + phD * 0.5 + 0.06;
    addBox(contextGroup, 3.1, 12.2, 0.24, winX, 9.1, winZ, mats.kahnWindowGlass, false);
    addChamfered(contextGroup, 3.46, 0.34, 0.42, 0.035, winX, 2.95, winZ + 0.05, mats.limestone, false);
    addChamfered(contextGroup, 3.46, 0.34, 0.42, 0.035, winX, 15.32, winZ + 0.05, mats.limestone, false);
    for (const ty of [5.8, 8.9, 12.1]) {
      addBox(contextGroup, 3.16, 0.14, 0.32, winX, ty, winZ + 0.02, mats.structuralSteel, false);
    }
    addBox(contextGroup, 0.14, 12.2, 0.32, winX, 9.1, winZ + 0.02, mats.structuralSteel, false);
  }
  // Downward Architectural LED Wall-Pack Sconces mounted on Powerhouse South & West brick pilasters
  for (const sx of [phX - 7.1, phX, phX + 7.1]) {
    const hood = new THREE.Mesh(wallPackHoodGeo, mats.structuralSteel);
    hood.position.set(sx, 4.65, phZ + phD * 0.5 + 0.36);
    contextGroup.add(hood);
    const lens = new THREE.Mesh(wallPackLensGeo, mats.exteriorWallPackLedMat);
    lens.position.set(sx, 4.49, phZ + phD * 0.5 + 0.36);
    contextGroup.add(lens);
  }
  for (const pz of [-7.2, 0.0, 7.2]) {
    const hood = new THREE.Mesh(wallPackHoodGeo, mats.structuralSteel);
    hood.rotation.y = -Math.PI * 0.5;
    hood.position.set(phX - phW * 0.5 - 0.56, 4.65, phZ + pz);
    contextGroup.add(hood);
    const lens = new THREE.Mesh(wallPackLensGeo, mats.exteriorWallPackLedMat);
    lens.rotation.y = -Math.PI * 0.5;
    lens.position.set(phX - phW * 0.5 - 0.56, 4.49, phZ + pz);
    contextGroup.add(lens);
  }

  // Powerhouse Rooftop Cylindrical Steam Receiver Drum & Muffler Relief Valve (South roof terrace)
  const steamDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 5.2, 18), mats.conduitGalvanized);
  steamDrum.rotation.z = Math.PI * 0.5;
  steamDrum.position.set(phX, phH + 1.38, phZ + 12.3);
  steamDrum.castShadow = true;
  contextGroup.add(steamDrum);
  for (const sx of [-1.8, 1.8]) {
    addChamfered(contextGroup, 0.28, 1.05, 1.35, 0.03, phX + sx, phH + 0.65, phZ + 12.3, mats.structuralSteel, false);
    const domeCap = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 10), mats.conduitGalvanized);
    domeCap.scale.set(0.45, 1.0, 1.0);
    domeCap.position.set(phX + Math.sign(sx) * 2.6, phH + 1.38, phZ + 12.3);
    contextGroup.add(domeCap);
  }

  // Powerhouse Exterior Steel Turbine-Access Staircase, Guarded Landing & Doorway on East Lower Wall (clear of rail spur)
  const phStairX = phX + phW * 0.5 + 0.62;
  const phLandZ = phZ + 9.4;
  addChamfered(contextGroup, 1.24, 0.14, 2.2, 0.02, phStairX, 2.45, phLandZ, mats.diamondPlate);
  addBox(contextGroup, 0.14, 2.35, 1.15, phX + phW * 0.5 + 0.05, 3.62, phLandZ, mats.structuralSteel, false);
  for (const lz of [-0.95, 0.95]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.45, 0.1), mats.structuralSteel);
    col.position.set(phStairX + 0.54, 1.22, phLandZ + lz);
    contextGroup.add(col);
  }
  // Safety-yellow OSHA stair railing around landing & angled stringer steps down to concrete apron
  for (const ry of [3.0, 3.48]) {
    addBox(contextGroup, 0.05, 0.05, 2.2, phStairX + 0.56, ry, phLandZ, mats.safetyYellow, false);
  }
  for (let s = 0; s < 10; s++) {
    const t = s / 9;
    addBox(contextGroup, 1.08, 0.06, 0.28, phStairX, 0.28 + t * 2.15, phLandZ + 1.15 + (1 - t) * 2.85, mats.diamondPlate, false);
  }
  const stringerRail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 3.85, 8), mats.safetyYellow);
  stringerRail.rotation.x = 0.64;
  stringerRail.position.set(phStairX + 0.56, 2.22, phLandZ + 2.55);
  contextGroup.add(stringerRail);

  // Open Steel Warren-Truss Utility Steam & Conduit Pipe Bridge linking Powerhouse (-64.5) -> Main Plant (-55.0)
  const bridgeLen = 10.0;
  const bridgeCenterX = -59.75;
  const bridgeBotY = 8.75;
  const bridgeTopY = 10.65;
  const chordGeo = createIBeamGeo(0.22, 0.24, bridgeLen);
  chordGeo.rotateY(Math.PI * 0.5);
  for (const sideZ of [-1.28, 1.28]) {
    for (const cy of [bridgeBotY, bridgeTopY]) {
      const chord = new THREE.Mesh(chordGeo, mats.structuralSteel);
      chord.position.set(bridgeCenterX, cy, phZ + sideZ);
      chord.castShadow = true;
      contextGroup.add(chord);
    }
    // Vertical & diagonal Warren-truss web members across 5 bays
    for (let i = 0; i <= 5; i++) {
      const vx = bridgeCenterX - bridgeLen * 0.5 + i * 2.0;
      const vert = new THREE.Mesh(new THREE.BoxGeometry(0.12, bridgeTopY - bridgeBotY, 0.12), mats.structuralSteel);
      vert.position.set(vx, (bridgeBotY + bridgeTopY) * 0.5, phZ + sideZ);
      contextGroup.add(vert);
      if (i < 5) {
        const diag = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.75, 0.1), mats.structuralSteel);
        diag.position.set(vx + 1.0, (bridgeBotY + bridgeTopY) * 0.5, phZ + sideZ);
        diag.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.81;
        contextGroup.add(diag);
      }
    }
  }
  // Bridge steel deck grating + 4 insulated galvanized steam pipes with bolted expansion flanges
  addChamfered(contextGroup, bridgeLen, 0.12, 2.52, 0.02, bridgeCenterX, bridgeBotY + 0.14, phZ, mats.diamondPlate, false);
  const pipeFlangeGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.09, 14);
  for (const py of [9.32, 10.12]) {
    for (const pz of [-0.62, 0.62]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 10.8, 14), mats.conduitGalvanized);
      pipe.rotation.z = Math.PI * 0.5;
      pipe.position.set(bridgeCenterX, py, phZ + pz);
      pipe.castShadow = true;
      contextGroup.add(pipe);
      for (const fx of [-63.2, -59.75, -56.3]) {
        const flange = new THREE.Mesh(pipeFlangeGeo, mats.structuralSteel);
        flange.rotation.z = Math.PI * 0.5;
        flange.position.set(fx, py, phZ + pz);
        contextGroup.add(flange);
      }
    }
  }

  // --- TWIN 42.0M TAPERED KILN-BRICK ROUGE SMOKESTACKS (grounded beside Powerhouse West wall) ---
  // Lathed multi-tier corbelled brick & limestone crown capital profile
  const crownPts = [
    new THREE.Vector2(1.46, 0),
    new THREE.Vector2(1.62, 0.16),
    new THREE.Vector2(1.56, 0.34),
    new THREE.Vector2(1.78, 0.58),
    new THREE.Vector2(1.94, 0.82),
    new THREE.Vector2(1.98, 1.06),
    new THREE.Vector2(1.86, 1.24),
    new THREE.Vector2(1.38, 1.24),
    new THREE.Vector2(1.26, 0.92),
  ];
  const crownGeo = new THREE.LatheGeometry(crownPts, 28);
  const cageHoopGeo = new THREE.TorusGeometry(0.38, 0.022, 6, 14);

  for (const [idx, stackZ] of [-22.0, -6.0].entries()) {
    const sx = phX - phW * 0.5 - 3.8; // -83.3m, visibly grounded beside Powerhouse
    // Stepped Art-Deco brick pedestal with beveled limestone base, water-table & octagonal shaft transition
    addChamfered(contextGroup, 6.2, 0.85, 6.2, 0.06, sx, 0.42, stackZ, mats.limestone);
    const basePedestal = addChamfered(contextGroup, 5.5, 6.8, 5.5, 0.06, sx, 4.15, stackZ, mats.kilnBrick);
    basePedestal.name = `Exterior_PowerhouseStackPedestal_${idx + 1}`;
    addChamfered(contextGroup, 5.95, 0.48, 5.95, 0.055, sx, 7.65, stackZ, mats.limestone);

    // Octagonal limestone transition plinth seating the circular brick shaft
    const octCap = new THREE.Mesh(new THREE.CylinderGeometry(2.58, 2.86, 0.95, 8), mats.limestone);
    octCap.position.set(sx, 8.32, stackZ);
    octCap.castShadow = true;
    contextGroup.add(octCap);

    // Horizontal beveled steel flue breeching duct + support saddles linking boiler hall into stack pedestal
    addChamfered(contextGroup, 4.4, 2.45, 2.45, 0.06, sx + 3.4, 5.6, stackZ, mats.structuralSteel);
    for (const bx of [sx + 2.6, sx + 4.4]) {
      addChamfered(contextGroup, 0.24, 2.62, 2.62, 0.03, bx, 5.6, stackZ, mats.chassisFrameBlack, false);
    }

    // Tapered brick shaft rising from Y = 8.4m to 41.0m (height 32.6m)
    const shaftBaseY = 8.4;
    const stackH = 32.6;
    const rBot = 2.45;
    const rTop = 1.48;
    const stackShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, stackH, 28),
      mats.kilnBrick,
    );
    stackShaft.position.set(sx, shaftBaseY + stackH * 0.5, stackZ);
    stackShaft.castShadow = true;
    stackShaft.receiveShadow = true;
    stackShaft.name = `Exterior_PowerhouseSmokestack_${idx + 1}`;
    contextGroup.add(stackShaft);

    // Cast-iron structural tension bands every 4.5m
    for (let by = 11.0; by <= 39.0; by += 4.5) {
      const frac = (by - shaftBaseY) / stackH;
      const r = rBot + (rTop - rBot) * frac + 0.048;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.22, 28), mats.chassisFrameBlack);
      band.position.set(sx, by, stackZ);
      contextGroup.add(band);
    }

    // Vertical steel maintenance access ladder + safety cage hoops climbing East face of stack
    const ladderBotY = 12.0;
    const ladderTopY = 39.6;
    const ladderMidY = (ladderBotY + ladderTopY) * 0.5;
    const ladderLen = ladderTopY - ladderBotY;
    const ladderTilt = Math.atan2(rBot - rTop, stackH);
    const ladderMidR = rBot + (rTop - rBot) * ((ladderMidY - shaftBaseY) / stackH) + 0.24;
    for (const lz of [-0.22, 0.22]) {
      const stile = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, ladderLen, 8), mats.chassisFrameBlack);
      stile.position.set(sx + ladderMidR, ladderMidY, stackZ + lz);
      stile.rotation.z = ladderTilt;
      contextGroup.add(stile);
    }
    for (let hy = ladderBotY + 2.0; hy <= ladderTopY - 1.0; hy += 2.6) {
      const frac = (hy - shaftBaseY) / stackH;
      const r = rBot + (rTop - rBot) * frac + 0.48;
      const hoop = new THREE.Mesh(cageHoopGeo, mats.chassisFrameBlack);
      hoop.rotation.x = Math.PI * 0.5;
      hoop.position.set(sx + r, hy, stackZ);
      contextGroup.add(hoop);
    }

    // Lathed corbelled limestone crown capital at 41.0m -> 42.24m
    const crown = new THREE.Mesh(crownGeo, mats.limestone);
    crown.position.set(sx, 40.88, stackZ);
    crown.castShadow = true;
    contextGroup.add(crown);

    const flueHole = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.24, 0.2, 20), mats.chassisFrameBlack);
    flueHole.position.set(sx, 41.98, stackZ);
    contextGroup.add(flueHole);

    // Dual opposing cantilevered aviation obstruction beacon brackets + lightning arrester spikes
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.56, 8), mats.chassisFrameBlack);
      arm.rotation.z = Math.PI * 0.5;
      arm.position.set(sx + side * 1.92, 41.88, stackZ);
      contextGroup.add(arm);

      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), mats.beaconRedMat);
      beacon.position.set(sx + side * 2.18, 42.06, stackZ);
      contextGroup.add(beacon);

      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, 1.35, 6), mats.chromeHardware);
      rod.position.set(sx, 42.65, stackZ + side * 1.55);
      contextGroup.add(rod);
    }
  }

  // 4 Finished Ford Pickups staged outside the East Shipping Roll-Out Apron (untouched!)
  const stagedTrucks: Array<[number, THREE.MeshPhysicalMaterial, string]> = [
    [-26.0, mats.truckPaintBlue, 'Exterior_FinishedTruck_Apron1'],
    [-10.0, mats.truckPaintRed, 'Exterior_FinishedTruck_Apron2'],
    [6.0, mats.truckPaintWhite, 'Exterior_FinishedTruck_Apron3'],
    [22.0, mats.truckPaintGray, 'Exterior_FinishedTruck_Apron4'],
  ];
  const safetyConeGeo = new THREE.ConeGeometry(0.14, 0.54, 10);
  const safetyConeBaseGeo = new THREE.BoxGeometry(0.32, 0.04, 0.32);
  const safetyConeBandGeo = new THREE.CylinderGeometry(0.065, 0.09, 0.11, 10);
  const wheelStopGeo = createChamferedBoxGeo(0.28, 0.14, 2.1, 0.03, 2);
  for (const [tz, paint, label] of stagedTrucks) {
    const parked = buildFordPickupTruck(mats, 'finished', paint, label);
    parked.position.set(ex + 9.2, 0.09, tz);
    parked.rotation.y = Math.PI;
    contextGroup.add(parked);

    // Concrete precast wheel stop & OSHA orange safety cone beside each staged pickup lane
    const stop = new THREE.Mesh(wheelStopGeo, mats.limestone);
    stop.position.set(ex + 13.4, 0.16, tz);
    contextGroup.add(stop);

    const coneBase = new THREE.Mesh(safetyConeBaseGeo, mats.chassisFrameBlack);
    coneBase.position.set(ex + 13.7, 0.11, tz + 2.35);
    contextGroup.add(coneBase);
    const cone = new THREE.Mesh(safetyConeGeo, mats.pneumaticOrange);
    cone.position.set(ex + 13.7, 0.38, tz + 2.35);
    cone.castShadow = true;
    contextGroup.add(cone);
    const coneBand = new THREE.Mesh(safetyConeBandGeo, mats.truckPaintWhite);
    coneBand.position.set(ex + 13.7, 0.44, tz + 2.35);
    contextGroup.add(coneBand);
  }

  // 2 Docked 53ft Ford Logistics Semi-Trailers at East Shipping Bays 1 (-42) & 6 (+38)
  for (const tr of FORD_DOCKED_TRAILERS) {
    const dockedRig = buildClass8SemiRig(mats, {
      name: tr.id,
      includeTractor: tr.hasTractor,
      livery: tr.livery,
      trailerLength: tr.trailerLength,
    });
    dockedRig.position.set(tr.trailerCenterX, 0.09, tr.bayZ);
    contextGroup.add(dockedRig);
  }

  // Full Class-8 Tractor-Trailer Rig cruising westbound along Miller Rd Boulevard
  const millerRig = buildClass8SemiRig(mats, {
    name: 'Exterior_MillerRd_CruisingSemiRig',
    includeTractor: true,
    livery: 'ford_blue',
  });
  millerRig.position.set(...FORD_EXTERIOR_LANDMARKS.millerRoadRig);
  millerRig.rotation.y = Math.PI;
  contextGroup.add(millerRig);

  // 4 High-Mast 18.5m Industrial Yard Stadium Floodlight Towers
  FORD_EXTERIOR_LANDMARKS.highMastTowers.forEach((pos, idx) => {
    const tower = buildHighMastLightTower(mats, `Exterior_HighMastFloodlight_${idx + 1}`);
    tower.position.set(...pos);
    contextGroup.add(tower);
  });

  // West Powerhouse High-Voltage Electrical Substation & Vertical Industrial Pressure Tank Farm
  const substation = buildElectricalSubstation(mats);
  substation.position.set(...FORD_EXTERIOR_LANDMARKS.substationCenter);
  contextGroup.add(substation);

  const tankFarm = buildIndustrialTankFarm(mats);
  tankFarm.position.set(...FORD_EXTERIOR_LANDMARKS.tankFarmCenter);
  contextGroup.add(tankFarm);

  // Soft Translucent Rising Vapor Plumes from Twin 42m Powerhouse Smokestacks
  const steamPlumes = buildSmokestackSteamPlumes(mats, [
    [phX - phW * 0.5 - 3.8, -22.0],
    [phX - phW * 0.5 - 3.8, -6.0],
  ]);
  contextGroup.add(steamPlumes);

  // High-Performance Instanced Multi-Part Michigan Campus Trees (Maple, Oak, Pine) & Ornamental Shrubs
  const campusTrees = buildCampusTreesInstanced(mats, FORD_CAMPUS_TREES);
  contextGroup.add(campusTrees);

  const campusShrubs = buildCampusShrubsInstanced(mats, FORD_EXTERIOR_SHRUBS);
  contextGroup.add(campusShrubs);

  // Architectural Ground-Contact Foundation AO Strips anchoring main plant & Powerhouse cleanly into concrete aprons
  const addExteriorContactAo = (
    depth: number,
    length: number,
    cx: number,
    cy: number,
    cz: number,
    rotY: number,
  ) => {
    const geo = new THREE.PlaneGeometry(depth, length);
    geo.rotateX(-Math.PI * 0.5);
    const strip = new THREE.Mesh(geo, mats.contactAoStripMat);
    strip.position.set(cx, cy, cz);
    strip.rotation.y = rotY;
    contextGroup.add(strip);
  };
  // South Main Facade base (vUv.x=0 at wall fz+0.31, fades smoothly toward +Z)
  addExteriorContactAo(1.8, 110.0, 0, 0.122, fz + 1.21, -Math.PI * 0.5);
  // East Wall base (fades toward +X) & West Wall base (fades toward -X)
  addExteriorContactAo(1.8, 110.0, ex + 1.21, 0.102, 0, 0);
  addExteriorContactAo(1.8, 110.0, wx - 1.21, 0.102, 0, Math.PI);
  // Powerhouse South & West limestone plinth grounding
  addExteriorContactAo(1.6, phW + 0.8, phX, 0.102, phZ + phD * 0.5 + 1.05, -Math.PI * 0.5);
  addExteriorContactAo(1.6, phD + 0.8, phX - phW * 0.5 - 1.05, 0.102, phZ, Math.PI);

  // Miller Rd Street Furniture: Cast-Iron Fire Hydrants, Curbside Storm Drains, Utility Manholes & DOT Gantry
  FORD_EXTERIOR_STREET_PROPS.fireHydrants.forEach((pos, idx) => {
    const hydrant = buildFireHydrant(mats, `Exterior_MillerRd_FireHydrant_${idx + 1}`);
    hydrant.position.set(...pos);
    contextGroup.add(hydrant);
  });

  const stormDrainFrameGeo = createChamferedBoxGeo(1.18, 0.04, 0.62, 0.01, 2);
  const stormDrainGrateGeo = new THREE.PlaneGeometry(1.04, 0.48);
  stormDrainGrateGeo.rotateX(-Math.PI * 0.5);
  for (const sdx of FORD_EXTERIOR_STREET_PROPS.stormDrainXs) {
    const frame = new THREE.Mesh(stormDrainFrameGeo, mats.chassisFrameBlack);
    frame.position.set(sdx, -0.04, fz + 9.02);
    contextGroup.add(frame);
    const grate = new THREE.Mesh(stormDrainGrateGeo, mats.floorGrateMat);
    grate.position.set(sdx, -0.018, fz + 9.02);
    contextGroup.add(grate);
  }

  const manholeRingGeo = new THREE.CylinderGeometry(0.48, 0.5, 0.025, 18);
  const manholeLidGeo = new THREE.CylinderGeometry(0.41, 0.41, 0.03, 18);
  for (const [mx, mz] of FORD_EXTERIOR_STREET_PROPS.manholeCoords) {
    const onApron = mz < fz + 8.5;
    const my = onApron ? 0.088 : -0.042;
    const ring = new THREE.Mesh(manholeRingGeo, mats.chassisFrameBlack);
    ring.position.set(mx, my, mz);
    contextGroup.add(ring);
    const lid = new THREE.Mesh(manholeLidGeo, mats.structuralSteel);
    lid.position.set(mx, my + 0.005, mz);
    contextGroup.add(lid);
  }

  const wayfindingGantry = buildMillerRdWayfindingGantry(mats);
  wayfindingGantry.position.set(...FORD_EXTERIOR_STREET_PROPS.overheadWayfindingGantry);
  contextGroup.add(wayfindingGantry);

  // Opposite-Lane Eastbound Dearborn Parts Shuttle Box Truck & Gate 04 Security Patrol SUV
  const eastboundShuttle = buildPartsShuttleBoxTruck(mats, 'Exterior_MillerRd_EastboundPartsShuttle');
  eastboundShuttle.position.set(...FORD_EXTERIOR_STREET_PROPS.eastboundShuttleTruck);
  contextGroup.add(eastboundShuttle);

  const securitySuv = buildSecurityPatrolSuv(mats, 'Exterior_Gate04_SecurityPatrolSUV');
  securitySuv.position.set(...FORD_EXTERIOR_STREET_PROPS.securityPatrolSuv);
  securitySuv.rotation.y = -0.25;
  contextGroup.add(securitySuv);

  // Miller Rd Employee Shuttle Glass Bus Shelter & North-East Ford Pro EV Solar Fast-Charging Canopy
  const millerBusShelter = buildMillerRdBusShelter(mats);
  millerBusShelter.position.set(...FORD_EXTERIOR_STREET_PROPS.millerBusShelter);
  contextGroup.add(millerBusShelter);

  const eastEvCanopy = buildEastEvChargingCanopy(mats);
  eastEvCanopy.position.set(...FORD_EXTERIOR_STREET_PROPS.eastEvCanopy);
  contextGroup.add(eastEvCanopy);

  // Finished Oxford White Ford F-150 Lightning staged in active EV fast-charging bay beneath East solar canopy
  const evChargingTruck = buildFordPickupTruck(
    mats,
    'finished',
    mats.truckPaintWhite,
    'Exterior_EastEVCanopy_F150Lightning',
  );
  evChargingTruck.position.set(
    FORD_EXTERIOR_STREET_PROPS.eastEvCanopy[0] - 2.0,
    0.09,
    FORD_EXTERIOR_STREET_PROPS.eastEvCanopy[2],
  );
  evChargingTruck.rotation.y = Math.PI * 0.5;
  contextGroup.add(evChargingTruck);

  // West Rail Spur Harp Switch-Stand Lever & Physical Powerhouse Overhead HV / Steam Utility Links
  const railSwitch = buildRailSwitchStand(mats);
  railSwitch.position.set(...FORD_EXTERIOR_STREET_PROPS.railSwitchStand);
  contextGroup.add(railSwitch);

  const powerhouseLinks = buildPowerhouseUtilityLinks(mats);
  contextGroup.add(powerhouseLinks);

  // Soft Additive Ground Light-Spill Pools under Miller Rd Streetlamps & High-Mast Towers (driven by Night/Sunset presets)
  const streetPoolGeo = new THREE.PlaneGeometry(16.8, 16.8);
  streetPoolGeo.rotateX(-Math.PI * 0.5);
  for (const lx of [-46.0, -28.0, -15.0, 15.0, 28.0, 46.0]) {
    const pool = new THREE.Mesh(streetPoolGeo, mats.streetLightPoolMat);
    pool.position.set(lx, -0.016, fz + 12.6);
    contextGroup.add(pool);
  }
  const mastPoolGeo = new THREE.PlaneGeometry(26.0, 26.0);
  mastPoolGeo.rotateX(-Math.PI * 0.5);
  for (const pos of FORD_EXTERIOR_LANDMARKS.highMastTowers) {
    const pool = new THREE.Mesh(mastPoolGeo, mats.streetLightPoolMat);
    pool.position.set(pos[0], pos[1] + 0.035, pos[2]);
    contextGroup.add(pool);
  }
  // Architectural warm ground uplight pools at Triple Flagpole Plaza & Ford Rouge Sidewalk Pylon Monument
  const landmarkPoolGeo = new THREE.PlaneGeometry(10.5, 10.5);
  landmarkPoolGeo.rotateX(-Math.PI * 0.5);
  const flagPool = new THREE.Mesh(landmarkPoolGeo, mats.streetLightPoolMat);
  flagPool.position.set(
    FORD_EXTERIOR_LANDMARKS.flagpolePlaza[0],
    0.126,
    FORD_EXTERIOR_LANDMARKS.flagpolePlaza[2],
  );
  contextGroup.add(flagPool);
  const pylonPool = new THREE.Mesh(landmarkPoolGeo, mats.streetLightPoolMat);
  pylonPool.position.set(-20.8, 0.126, fz + 6.6);
  contextGroup.add(pylonPool);
  const shelterPool = new THREE.Mesh(landmarkPoolGeo, mats.streetLightPoolMat);
  shelterPool.position.set(
    FORD_EXTERIOR_STREET_PROPS.millerBusShelter[0],
    0.126,
    FORD_EXTERIOR_STREET_PROPS.millerBusShelter[2] + 0.5,
  );
  contextGroup.add(shelterPool);
  const evPool = new THREE.Mesh(landmarkPoolGeo, mats.streetLightPoolMat);
  evPool.position.set(
    FORD_EXTERIOR_STREET_PROPS.eastEvCanopy[0],
    0.115,
    FORD_EXTERIOR_STREET_PROPS.eastEvCanopy[2],
  );
  contextGroup.add(evPool);

  // Additive fan-shaped ground headlight beams projecting ahead of cruising Miller Rd vehicles (Sunset & Night Shift A)
  const semiBeamGeo = new THREE.PlaneGeometry(3.8, 11.2);
  semiBeamGeo.rotateX(-Math.PI * 0.5);
  const semiHeadlightBeam = new THREE.Mesh(semiBeamGeo, mats.vehicleHeadlightBeamMat);
  semiHeadlightBeam.position.set(9.4, -0.012, fz + 16.6);
  semiHeadlightBeam.rotation.y = Math.PI * 0.5;
  contextGroup.add(semiHeadlightBeam);

  const shuttleBeamGeo = new THREE.PlaneGeometry(3.6, 10.8);
  shuttleBeamGeo.rotateX(-Math.PI * 0.5);
  const shuttleHeadlightBeam = new THREE.Mesh(shuttleBeamGeo, mats.vehicleHeadlightBeamMat);
  shuttleHeadlightBeam.position.set(-8.2, -0.012, fz + 22.4);
  shuttleHeadlightBeam.rotation.y = -Math.PI * 0.5;
  contextGroup.add(shuttleHeadlightBeam);

  // Iconic Distant Rouge Complex Elevated Water Tower & Neighboring Industrial Horizon Silhouettes
  const distantSkyline = buildDistantRougeSkyline(mats, FORD_EXTERIOR_LANDMARKS.waterTower);
  contextGroup.add(distantSkyline);

  exteriorRoot.add(contextGroup);

  return {
    exteriorRoot,
    frontWallGroup,
    roofGroup,
    contextGroup,
  };
}
