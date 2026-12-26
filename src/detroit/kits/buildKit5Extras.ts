import * as THREE from 'three';
import {
  addPart,
  buildCamLockAssembly,
  buildCompactPistolProp,
  buildHexBolt,
  buildPadlockAssembly,
  buildShotgunShellProp,
  ExplodablePartSpec,
  HingedPartSpec,
  PistolFinishVariant,
} from '../assetBuildHelpers';
import { DetroitStudioOptions } from '../detroitTypes';
import {
  createAkDustCoverGeometry,
  createAkFrontSightTowerGeometry,
  createAkGasBlockGeometry,
  createAkHandguardGeometry,
  createAkMuzzleBrakeGeometry,
  createAkReceiverGeometry,
  createAngledWedgeHousingGeometry,
  createArGripGeometry,
  createArHandguardOctagonGeometry,
  createArLowerReceiverGeometry,
  createArUpperCrownGeometry,
  createBallisticHelmetShellGeometry,
  createBeveledDecalCardGeometry,
  createBeveledSapiPlateGeometry,
  createCarbineStockGeometry,
  createChamferedBoxGeometry,
  createCurvedButtPadGeometry,
  createCurvedMagazineGeometry,
  createCurvedWireGeometry,
  createFirearmCurvedTriggerGeometry,
  createFlutedCylinderGeometry,
  createHollowBeveledFrameGeometry,
  createHollowLathedCylinder,
  createLathedBeveledCylinder,
  createMannequinTorsoGeometry,
  createPicatinnyRailBarGeometry,
  createPistolSightProfileGeometry,
  createPlateCarrierContourGeometry,
  createRevolverBarrelShroudGeometry,
  createRevolverFrameProfileGeometry,
  createRevolverGripGeometry,
  createRevolverHammerGeometry,
  createRevolverTriggerGuardGeometry,
  createScopeRingClampGeometry,
  createSculptedPistolCradleGeometry,
  createShotgunBarrelClampGeometry,
  createShotgunPumpForendGeometry,
  createShotgunReceiverGeometry,
  createShotgunStockGeometry,
  createSniperChassisForendGeometry,
  createSniperMuzzleBrakeGeometry,
  createSniperPrecisionStockGeometry,
  createSniperReceiverGeometry,
  createSweptBoltHandleGeometry,
  createTacticalBoltKnobGeometry,
  createTaperedAicsMagGeometry,
  createTubularHandleGeometry,
} from '../pbrGeometry';
import { DetroitMaterials } from '../pbrMaterials';
import { buildPreviewLongGun } from './buildKit5PawnGunStore';

/**
 * Heavy-frame 6-shot Python/686-style revolver (muzzle +Z, grip base y=0) with true concave fluted cylinder,
 * rounded recoil shield, contoured S-curve walnut grips w/ brass medallions, ventilated barrel rib,
 * full underlug + crane yoke + ejector rod, curved oval trigger guard & swept hammer spur.
 */
export function buildRevolverProp(
  mats: DetroitMaterials,
  name = 'Revolver_Prop',
  finish: 'stainless' | 'blued' = 'stainless',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  const frameMat = finish === 'stainless' ? mats.scuffedStainless : mats.gunNitrideBlack;
  const accentMat = finish === 'stainless' ? mats.darkAnodizedMetal : mats.chromeHardware;

  // 1. Forged Revolver Frame Chassis + Rounded Recoil Shield Collar + Adjustable Rear Sight Notch
  addPart(g, createRevolverFrameProfileGeometry(0.018), frameMat, `${name}_Frame`, [0, 0, 0]);
  const shieldGeo = createLathedBeveledCylinder(0.019, 0.01, 0.0025, 24);
  shieldGeo.rotateX(Math.PI * 0.5);
  addPart(g, shieldGeo, frameMat, `${name}_RecoilShield`, [0, 0.083, -0.022]);
  addPart(g, createChamferedBoxGeometry(0.011, 0.0045, 0.018, 0.0008, 1), mats.darkAnodizedMetal, `${name}_RearSightBlade`, [0, 0.105, -0.032]);

  // 2. Sculpted One-Piece Wraparound Ergonomic Walnut Grip + Brass Escutcheons
  addPart(g, createRevolverGripGeometry(0.03), mats.walnutWood, `${name}_WalnutGrip`, [0, 0, 0]);
  for (const sx of [-1, 1]) {
    addPart(
      g,
      createLathedBeveledCylinder(0.0028, 0.002, 0.0004, 12),
      mats.brassLock,
      `${name}_GripMedallion_${sx > 0 ? 'R' : 'L'}`,
      [sx * 0.0148, 0.038, -0.056],
      [0, 0, sx * -Math.PI * 0.5],
    );
  }

  // 3. True Scalloped 6-Shot Fluted Cylinder + Rear Brass Cartridge Rims + Crane Yoke + Ejector Rod
  const cylGeo = createFlutedCylinderGeometry(0.0192, 0.039, 6, 0.0032);
  cylGeo.rotateX(Math.PI * 0.5);
  addPart(g, cylGeo, frameMat, `${name}_Cylinder`, [0, 0.083, 0.004]);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rimGeo = createLathedBeveledCylinder(0.0045, 0.0035, 0.0004, 12);
    rimGeo.rotateX(Math.PI * 0.5);
    addPart(g, rimGeo, mats.brassCartridge, `${name}_RoundRim_${i}`, [Math.cos(a) * 0.0108, 0.083 + Math.sin(a) * 0.0108, -0.0155]);
  }
  // Cylinder swing-out crane yoke + forward knurled ejector rod
  const craneGeo = createLathedBeveledCylinder(0.0048, 0.028, 0.001, 14);
  craneGeo.rotateX(Math.PI * 0.5);
  addPart(g, craneGeo, frameMat, `${name}_CraneYoke`, [0.004, 0.066, 0.022]);
  const ejectorGeo = createLathedBeveledCylinder(0.0032, 0.054, 0.0008, 12);
  ejectorGeo.rotateX(Math.PI * 0.5);
  addPart(g, ejectorGeo, mats.chromeHardware, `${name}_EjectorRod`, [0, 0.072, 0.052]);

  // 4. Curved Oval Forged Trigger Guard + Crescent Curved Trigger + Swept Checkered Hammer Spur + Thumb Latch
  addPart(g, createRevolverTriggerGuardGeometry(0.009), frameMat, `${name}_TriggerGuard`, [0, 0, 0]);
  addPart(g, createFirearmCurvedTriggerGeometry(0.015, 0.0038), accentMat, `${name}_Trigger`, [0, 0.055, -0.004]);
  addPart(g, createRevolverHammerGeometry(0.0055), accentMat, `${name}_HammerSpur`, [0, 0.098, -0.044]);
  addPart(g, createChamferedBoxGeometry(0.0036, 0.0085, 0.014, 0.0015, 1), accentMat, `${name}_CylLatch`, [-0.0105, 0.088, -0.032]);

  // 5. Sculpted Arched-Vent Barrel Shroud (6" Python proportions) + Forcing Cone Collar + Tapered Underlug + Ramped Front Sight w/ Fiber Insert
  const bLen = 0.142;
  const coneGeo = createLathedBeveledCylinder(0.0092, 0.012, 0.0012, 18);
  coneGeo.rotateX(Math.PI * 0.5);
  addPart(g, coneGeo, frameMat, `${name}_ForcingCone`, [0, 0.0885, 0.025]);
  addPart(g, createRevolverBarrelShroudGeometry(bLen, 0.017), frameMat, `${name}_BarrelShroud`, [0, 0, 0]);
  const barrelGeo = createHollowLathedCylinder(0.0082, 0.0046, bLen + 0.004, 0.001, 20);
  barrelGeo.rotateX(Math.PI * 0.5);
  addPart(g, barrelGeo, frameMat, `${name}_BarrelSleeve`, [0, 0.0885, 0.032]);
  const boreGeo = createLathedBeveledCylinder(0.0044, 0.034, 0.0002, 12);
  boreGeo.rotateX(Math.PI * 0.5);
  addPart(g, boreGeo, mats.rubberGasket, `${name}_Bore`, [0, 0.0885, 0.032 + bLen - 0.032]);
  addPart(g, createPistolSightProfileGeometry(0.0036, 0.0072, 0.015, false), mats.darkAnodizedMetal, `${name}_FrontSightRamp`, [0, 0.1032, 0.032 + bLen - 0.014]);
  addPart(g, createLathedBeveledCylinder(0.0011, 0.0035, 0.0002, 8), mats.pushButtonRed, `${name}_FrontSightFiber`, [0, 0.1085, 0.032 + bLen - 0.017], [Math.PI * 0.5, 0, 0]);

  return g;
}

/**
 * Semi-auto pistol prop wrapper adding optional under-rail weapon light & suppressor.
 */
function buildEnhancedPistolBayProp(
  mats: DetroitMaterials,
  name: string,
  variant: PistolFinishVariant,
  withWeaponLight: boolean,
  withSuppressor = false,
): THREE.Group {
  const g = buildCompactPistolProp(mats, name, variant);
  if (withWeaponLight) {
    const wml = new THREE.Group();
    wml.name = `${name}_WeaponLight`;
    wml.position.set(0, 0.048, 0.074);
    addPart(wml, createChamferedBoxGeometry(0.024, 0.02, 0.048, 0.003, 2), mats.darkAnodizedMetal, `${name}_WmlBody`);
    const bezelGeo = createHollowLathedCylinder(0.011, 0.0085, 0.016, 0.001, 16);
    bezelGeo.rotateX(Math.PI * 0.5);
    addPart(wml, bezelGeo, mats.knurledSteelDark, `${name}_WmlBezel`, [0, 0, 0.018]);
    const lensGeo = createLathedBeveledCylinder(0.0082, 0.003, 0.0004, 14);
    lensGeo.rotateX(Math.PI * 0.5);
    addPart(wml, lensGeo, mats.temperedGlass, `${name}_WmlLens`, [0, 0, 0.031], [0, 0, 0], true, false);
    g.add(wml);
  }
  if (withSuppressor) {
    const canGeo = createHollowLathedCylinder(0.0145, 0.0055, 0.125, 0.0015, 20);
    canGeo.rotateX(Math.PI * 0.5);
    addPart(g, canGeo, mats.knurledSteelDark, `${name}_Suppressor`, [0, 0.0885, 0.104]);
  }
  return g;
}

/**
 * 12GA Tactical Combat Shotgun (vertical rack orientation: muzzle +Y, optics -Z, grip/mag +Z):
 * Collapsible stock, pistol grip, receiver Picatinny rail + ghost-ring sight, 6-shell side saddle,
 * M-LOK ribbed pump forend, perforated heatshield & breacher muzzle choke.
 */
export function buildTacticalShotgunProp(mats: DetroitMaterials, name = 'Tactical_Shotgun_12GA'): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  addPart(g, createCurvedButtPadGeometry(0.035, 0.106, 0.016), mats.rubberGasket, `${name}_RecoilPad`, [0, 0.002, 0.042]);
  addPart(g, createCarbineStockGeometry(0.034), mats.polymerBlack, `${name}_TacticalStock`, [0, 0, 0]);
  addPart(g, createLathedBeveledCylinder(0.014, 0.155, 0.002, 18), mats.parkerizedSteel, `${name}_BufferTube`, [0, 0.068, 0.002]);
  addPart(g, createArGripGeometry(0.028), mats.stippledGripPolymer, `${name}_PistolGrip`, [0, -0.02, 0.008]);

  // Unified Rounded-Crown Receiver + Exposed Chrome Bolt + Continuous 1913 Rail + Ghost Ring Sight
  addPart(g, createShotgunReceiverGeometry(0.205, 0.038, 0.056), mats.gunNitrideBlack, `${name}_Receiver`, [0, 0.235, 0.008]);
  addPart(g, createChamferedBoxGeometry(0.008, 0.058, 0.02, 0.002, 1), mats.chromeHardware, `${name}_ChromeBolt`, [0.016, 0.358, 0.002]);
  addPart(g, createChamferedBoxGeometry(0.022, 0.054, 0.004, 0.001, 1), mats.chromeHardware, `${name}_ShellLifter`, [0, 0.344, 0.034]);
  addPart(g, createRevolverTriggerGuardGeometry(0.012), mats.darkAnodizedMetal, `${name}_TriggerGuard`, [0, 0.264, -0.02], [Math.PI * 0.5, 0, 0]);
  addPart(g, createFirearmCurvedTriggerGeometry(0.016, 0.0044), mats.chromeHardware, `${name}_TriggerBlade`, [0, 0.262, 0.038], [-Math.PI * 0.5, 0, 0]);

  addPart(g, createPicatinnyRailBarGeometry(0.165, 0.021, 0.008, 0.0115), mats.darkAnodizedMetal, `${name}_ReceiverRail`, [0, 0.242, -0.025]);
  const ghostRingGeo = createHollowLathedCylinder(0.011, 0.007, 0.012, 0.001, 14);
  addPart(g, ghostRingGeo, mats.darkAnodizedMetal, `${name}_GhostRingSight`, [0, 0.246, -0.038]);

  // 5-shell Side Saddle Carrier on receiver flank (+X facing viewer when angled) with contoured shell loops
  addPart(g, createChamferedBoxGeometry(0.006, 0.142, 0.032, 0.0025, 2), mats.darkAnodizedMetal, `${name}_SideSaddlePlate`, [0.021, 0.34, 0.016]);
  for (let s = 0; s < 5; s++) {
    const sh = buildShotgunShellProp(mats, `${name}_SaddleShell_${s}`);
    sh.scale.setScalar(0.92);
    sh.rotation.z = Math.PI * 0.5;
    sh.position.set(0.027, 0.282 + s * 0.028, 0.016);
    g.add(sh);
    addPart(g, createHollowLathedCylinder(0.0102, 0.0086, 0.012, 0.0008, 12), mats.rubberGasket, `${name}_ShellLoop_${s}`, [0.027, 0.282 + s * 0.028, 0.016]);
  }

  // Single Lathed Ribbed Combat Pump Forend + Mag Tube + Heatshield Barrel + Breacher Choke + Figure-8 Clamp
  addPart(g, createShotgunPumpForendGeometry(0.165, 0.025), mats.polymerBlack, `${name}_CombatForend`, [0, 0.49, 0.03]);
  addPart(g, createHollowLathedCylinder(0.0135, 0.0094, 0.435, 0.0012, 18), mats.gunNitrideBlack, `${name}_Barrel`, [0, 0.435, 0.004]);
  addPart(g, createLathedBeveledCylinder(0.0092, 0.035, 0.0002, 14), mats.rubberGasket, `${name}_BarrelBore`, [0, 0.836, 0.004]);
  addPart(g, createHollowLathedCylinder(0.0165, 0.0138, 0.29, 0.001, 16), mats.parkerizedSteel, `${name}_BarrelHeatshield`, [0, 0.445, 0.004]);
  addPart(g, createHollowLathedCylinder(0.0148, 0.0102, 0.038, 0.0015, 16), mats.knurledSteelDark, `${name}_BreacherChoke`, [0, 0.865, 0.004]);
  addPart(g, createPistolSightProfileGeometry(0.0055, 0.012, 0.016, false), mats.pushButtonRed, `${name}_FrontPostSight`, [0, 0.848, -0.009], [-Math.PI * 0.5, 0, 0]);

  // Extended +2 Magazine Tube + Contoured Figure-8 Barrel Clamp + Sling Mount
  addPart(g, createLathedBeveledCylinder(0.0115, 0.405, 0.0015, 18), mats.gunNitrideBlack, `${name}_ExtMagTube`, [0, 0.435, 0.03]);
  addPart(g, createShotgunBarrelClampGeometry(0.026, 0.0135, 0.0118, 0.022), mats.darkAnodizedMetal, `${name}_BarrelClamp`, [0, 0.785, 0.017]);
  addPart(g, createLathedBeveledCylinder(0.0135, 0.018, 0.0015, 18), mats.knurledSteelDark, `${name}_MagCap`, [0, 0.832, 0.03]);

  return g;
}

/**
 * AK-Pattern 74 Tactical Rifle (vertical rack orientation: muzzle +Y, optics -Z, grip/mag +Z):
 * Walnut buttstock & contoured palmswell wood handguard, stamped steel receiver w/ magwell dimples,
 * ribbed stamped dust cover, curved steel 30rd AK banana mag, exposed chrome bolt carrier w/ upturned handle,
 * sloped gas block, hooded A-frame front sight tower & dual-chamber AK-74 muzzle brake.
 */
export function buildAkRifleProp(mats: DetroitMaterials, name = 'Tactical_AK_Rifle'): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Classic slanted walnut AK buttstock + contoured steel buttplate + stamped receiver w/ oval dimples + ribbed dust cover
  addPart(g, createCurvedButtPadGeometry(0.033, 0.102, 0.015), mats.parkerizedSteel, `${name}_Buttplate`, [0, 0.005, 0.040]);
  addPart(g, createShotgunStockGeometry(0.032), mats.walnutWood, `${name}_WoodStock`, [0, 0, 0]);
  addPart(g, createAkReceiverGeometry(0.215, 0.035, 0.044), mats.gunNitrideBlack, `${name}_StampedReceiver`, [0, 0.34, 0.01]);
  addPart(g, createAkDustCoverGeometry(0.205, 0.033, 0.024), mats.parkerizedSteel, `${name}_DustCover`, [0, 0.238, -0.008]);
  addPart(g, createChamferedBoxGeometry(0.014, 0.038, 0.012, 0.002, 2), mats.darkAnodizedMetal, `${name}_RearSightBlock`, [0, 0.448, -0.016]);
  addPart(g, createChamferedBoxGeometry(0.008, 0.058, 0.014, 0.002, 1), mats.chromeHardware, `${name}_ChargingBolt`, [0.0175, 0.355, -0.006]);
  addPart(g, createTacticalBoltKnobGeometry(0.0052, 0.018), mats.chromeHardware, `${name}_BoltHandleKnob`, [0.019, 0.362, -0.006], [0, 0, -Math.PI * 0.42]);
  addPart(g, createChamferedBoxGeometry(0.0035, 0.068, 0.011, 0.0015, 2), mats.darkAnodizedMetal, `${name}_SafetySelector`, [0.019, 0.315, 0.008]);

  // Ergonomic grip + curved trigger & oval guard + curved steel 30rd banana magazine
  addPart(g, createArGripGeometry(0.027), mats.stippledGripPolymer, `${name}_AkGrip`, [0, 0.005, 0.005]);
  addPart(g, createRevolverTriggerGuardGeometry(0.011), mats.darkAnodizedMetal, `${name}_TriggerGuard`, [0, 0.312, -0.018], [Math.PI * 0.5, 0, 0]);
  addPart(g, createFirearmCurvedTriggerGeometry(0.016, 0.0044), mats.chromeHardware, `${name}_Trigger`, [0, 0.308, 0.036], [-Math.PI * 0.5, 0, 0]);
  addPart(g, createCurvedMagazineGeometry(0.024), mats.gunRackCharcoalSteel, `${name}_BananaMag30`, [0, 0.018, -0.028]);

  // Contoured palmswell wood handguard + flush upper gas-tube wood cover + gas piston tube + dark steel cleaning rod + barrel + sloped gas block + hooded A-frame front sight + AK-74 brake
  addPart(g, createAkHandguardGeometry(0.145, 0.036, 0.034), mats.walnutWood, `${name}_WoodHandguard`, [0, 0.518, 0.008]);
  addPart(g, createArUpperCrownGeometry(0.132, 0.024, 0.018), mats.walnutWood, `${name}_UpperWoodGuard`, [0, 0.466, -0.006]);
  addPart(g, createLathedBeveledCylinder(0.0085, 0.165, 0.0015, 16), mats.parkerizedSteel, `${name}_GasTube`, [0, 0.445, -0.014]);
  addPart(g, createLathedBeveledCylinder(0.0024, 0.25, 0.0005, 8), mats.parkerizedSteel, `${name}_CleaningRod`, [0, 0.56, 0.014]);
  addPart(g, createHollowLathedCylinder(0.0092, 0.0042, 0.415, 0.001, 18), mats.gunNitrideBlack, `${name}_Barrel`, [0, 0.445, 0.002]);
  addPart(g, createLathedBeveledCylinder(0.004, 0.03, 0.0002, 12), mats.rubberGasket, `${name}_BarrelBore`, [0, 0.832, 0.002]);
  addPart(g, createAkGasBlockGeometry(0.015), mats.darkAnodizedMetal, `${name}_GasBlock`, [0, 0.618, -0.004]);
  addPart(g, createAkFrontSightTowerGeometry(0.015), mats.darkAnodizedMetal, `${name}_FrontSightTower`, [0, 0.818, -0.002]);
  addPart(g, createAkMuzzleBrakeGeometry(0.013, 0.066), mats.knurledSteelDark, `${name}_Ak74Brake`, [0, 0.848, 0.002]);

  return g;
}

/**
 * Precision Sniper Rifle (vertical local orientation: muzzle +Y, scope -Z, grip/bipod +Z):
 * Contoured cylindrical/faceted action + fluted stainless bolt + curved swept bolt handle & fluted knob +
 * full aluminum chassis forend w/ carved M-LOK recesses + fluted heavy barrel + 3-chamber angled baffle brake (or fluted suppressor) +
 * CNC split-ring tactical scope mount + throw lever + emerald glass + dual-spring notched bipod seated flush under chassis rail.
 */
export function buildPrecisionSniperRifleProp(
  mats: DetroitMaterials,
  name: string,
  style: 'bolt_chassis' | 'bolt_suppressed' | 'dmr_semi',
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const chassisMat =
    style === 'bolt_chassis'
      ? mats.odGreenPolymer
      : style === 'dmr_semi'
        ? mats.fdePolymer
        : mats.gunRackCharcoalSteel;

  // 1. Precision Stock / Chassis + Contoured Concave Rubber Buttpad + Adjustable Cheek Riser w/ Steel Guide Posts + Action
  addPart(g, createCurvedButtPadGeometry(0.038, 0.106, 0.017), mats.rubberGasket, `${name}_ButtPad`, [0, 0.003, 0.027]);
  addPart(g, createChamferedBoxGeometry(0.036, 0.007, 0.098, 0.002, 1), mats.darkAnodizedMetal, `${name}_ButtSpacer`, [0, 0.02, 0.027]);
  if (style === 'dmr_semi') {
    // Precision PRS Skeletonized Sniper Stock + Cheekpiece + Billet AR-10 Action + Full M-LOK Chassis Forend + Continuous Forend Rail
    addPart(g, createSniperPrecisionStockGeometry(0.036), chassisMat, `${name}_PrecisionStock`, [0, 0, 0]);
    for (const py of [0.048, 0.094]) {
      addPart(g, createLathedBeveledCylinder(0.0032, 0.032, 0.0005, 10), mats.chromeHardware, `${name}_CheekPost_${py}`, [0, py, -0.024], [Math.PI * 0.5, 0, 0]);
    }
    addPart(g, createChamferedBoxGeometry(0.032, 0.092, 0.02, 0.007, 3), mats.polymerBlack, `${name}_CheekRiser`, [0, 0.072, -0.034]);
    addPart(g, createArLowerReceiverGeometry(0.034), mats.gunNitrideBlack, `${name}_LowerReceiver`, [0, 0, 0]);
    addPart(g, createArGripGeometry(0.029), mats.stippledGripPolymer, `${name}_Grip`, [0, 0, 0]);
    addPart(g, createTaperedAicsMagGeometry(0.023, 0.102, 0.068), mats.darkAnodizedMetal, `${name}_Mag20Rd`, [0, 0.398, 0.108], [-0.08, 0, 0]);
    addPart(g, createChamferedBoxGeometry(0.026, 0.072, 0.012, 0.002, 1), mats.polymerBlack, `${name}_MagFloorplate`, [0, 0.402, 0.16], [-0.08, 0, 0]);
    addPart(g, createArUpperCrownGeometry(0.22, 0.036, 0.038), mats.gunNitrideBlack, `${name}_UpperReceiver`, [0, 0.222, 0]);
    addPart(g, createSniperChassisForendGeometry(0.325, 0.042, 0.036), chassisMat, `${name}_LongHandguard`, [0, 0.415, 0.004]);
    addPart(g, createPicatinnyRailBarGeometry(0.505, 0.021, 0.0085, 0.0115), mats.darkAnodizedMetal, `${name}_UpperRail`, [0, 0.232, -0.028]);
  } else {
    addPart(g, createSniperPrecisionStockGeometry(0.038), chassisMat, `${name}_SniperStock`, [0, 0, 0]);
    // Adjustable cheekpiece saddle + twin stainless guide posts + knurled lock wheel
    for (const py of [0.048, 0.094]) {
      addPart(g, createLathedBeveledCylinder(0.0035, 0.034, 0.0005, 10), mats.chromeHardware, `${name}_CheekPost_${py}`, [0, py, -0.026], [Math.PI * 0.5, 0, 0]);
    }
    addPart(g, createLathedBeveledCylinder(0.0095, 0.008, 0.001, 14), mats.knurledSteelDark, `${name}_CheekWheel`, [0.018, 0.072, -0.01], [0, 0, -Math.PI * 0.5]);
    addPart(g, createChamferedBoxGeometry(0.034, 0.098, 0.022, 0.008, 3), mats.polymerBlack, `${name}_CheekRiser`, [0, 0.072, -0.036]);

    // Contoured Cylindrical/Faceted Precision Action Receiver + Continuous Top Picatinny Rail + Barrel Nut
    addPart(g, createSniperReceiverGeometry(0.215, 0.0175), mats.gunNitrideBlack, `${name}_ActionReceiver`, [0, 0.23, 0.002]);
    addPart(g, createLathedBeveledCylinder(0.0185, 0.024, 0.002, 20), mats.knurledSteelDark, `${name}_BarrelNut`, [0, 0.438, 0.002]);
    addPart(g, createPicatinnyRailBarGeometry(0.195, 0.021, 0.0085, 0.0115), mats.darkAnodizedMetal, `${name}_ActionRail`, [0, 0.236, -0.022]);

    // Full-Length Machined Aluminum Chassis Forend with genuine carved M-LOK recesses extending cleanly to y=0.695 (seats bipod!)
    addPart(g, createSniperChassisForendGeometry(0.355, 0.042, 0.036), chassisMat, `${name}_ChassisForend`, [0, 0.34, 0.004]);

    // Exposed Fluted Stainless Bolt Body + Swept Curved Bolt Handle & Fluted Teardrop Bolt Knob (+X facing viewer)
    addPart(g, createFlutedCylinderGeometry(0.0108, 0.074, 6, 0.0016), mats.scuffedStainless, `${name}_FlutedBoltBody`, [0.007, 0.328, -0.002]);
    addPart(g, createSweptBoltHandleGeometry(), mats.parkerizedSteel, `${name}_BoltHandle`, [0, 0, 0]);
    addPart(g, createTacticalBoltKnobGeometry(0.0098, 0.025), mats.knurledSteelDark, `${name}_BoltKnob`, [0.049, 0.266, 0.010], [0.24, 0, -Math.PI * 0.72]);

    // Ribbed Detachable 10rd AICS Box Magazine + Curved Trigger Guard + Crescent Match Trigger
    addPart(g, createTaperedAicsMagGeometry(0.021, 0.088, 0.062), mats.darkAnodizedMetal, `${name}_BoxMag10Rd`, [0, 0.382, 0.076], [-0.07, 0, 0]);
    addPart(g, createChamferedBoxGeometry(0.024, 0.066, 0.012, 0.002, 1), mats.polymerBlack, `${name}_MagFloorplate`, [0, 0.385, 0.122], [-0.07, 0, 0]);
    addPart(g, createHollowBeveledFrameGeometry(0.012, 0.052, 0.022, 0.004, 0.001, 0.008), mats.darkAnodizedMetal, `${name}_TriggerGuard`, [0, 0.295, 0.036], [0, Math.PI * 0.5, 0]);
    addPart(g, createFirearmCurvedTriggerGeometry(0.016, 0.004), mats.chromeHardware, `${name}_MatchTrigger`, [0, 0.292, 0.032], [-Math.PI * 0.5, 0, 0]);
  }

  // 2. Heavy Fluted Precision Barrel + Sculpted 3-Chamber Angled Brake or Fluted QD Suppressor
  const barrelLen = style === 'bolt_suppressed' ? 0.56 : 0.64;
  const barrelMat = style === 'bolt_chassis' ? mats.scuffedStainless : mats.gunNitrideBlack;
  addPart(g, createHollowLathedCylinder(0.0124, 0.0045, barrelLen, 0.0012, 20), barrelMat, `${name}_HeavyBarrel`, [0, 0.43, 0]);
  addPart(g, createFlutedCylinderGeometry(0.0132, barrelLen * 0.56, 6, 0.0015), barrelMat, `${name}_FlutedBarrelSection`, [0, 0.43 + barrelLen * 0.68, 0]);

  if (style === 'bolt_suppressed') {
    addPart(g, createLathedBeveledCylinder(0.023, 0.022, 0.002, 20), mats.darkAnodizedMetal, `${name}_QdMountCollar`, [0, 0.43 + barrelLen - 0.035, 0]);
    addPart(g, createFlutedCylinderGeometry(0.0215, 0.205, 8, 0.0015), mats.knurledSteelDark, `${name}_SniperSuppressor`, [0, 0.43 + barrelLen + 0.072, 0]);
    addPart(g, createHollowLathedCylinder(0.0205, 0.0058, 0.024, 0.0015, 22), mats.parkerizedSteel, `${name}_SuppressorEndCap`, [0, 0.43 + barrelLen + 0.168, 0]);
    addPart(g, createLathedBeveledCylinder(0.0052, 0.03, 0.0002, 12), mats.rubberGasket, `${name}_Bore`, [0, 0.43 + barrelLen + 0.162, 0]);
  } else {
    // Machined 3-Chamber Angled-Baffle Precision Muzzle Brake with real open ports
    addPart(g, createSniperMuzzleBrakeGeometry(0.074, 0.032, 0.022), mats.parkerizedSteel, `${name}_MuzzleBrake`, [0, 0.43 + barrelLen - 0.002, 0]);
    addPart(g, createLathedBeveledCylinder(0.0044, 0.03, 0.0002, 12), mats.rubberGasket, `${name}_Bore`, [0, 0.43 + barrelLen + 0.042, 0]);
  }

  // 3. Pro High-Magnification Precision Scope + One-Piece Cantilever CNC Split-Ring Mounts + Throw Lever + Emerald Glass
  const scope = new THREE.Group();
  scope.name = `${name}_PrecisionScope`;
  scope.position.set(0, 0.34, -0.052);
  // One-piece CNC cantilever rail bridge + true cylindrical split-ring straps w/ side clamp bolts
  addPart(scope, createChamferedBoxGeometry(0.024, 0.158, 0.011, 0.0025, 2), mats.darkAnodizedMetal, `${name}_UnimountBase`, [0, 0.008, 0.026]);
  for (const ry of [-0.052, 0.068]) {
    addPart(scope, createScopeRingClampGeometry(0.0178, 0.022, 0.028), mats.darkAnodizedMetal, `${name}_ScopeRing_${ry}`, [0, ry, -0.006]);
    const boltGeo = createLathedBeveledCylinder(0.0022, 0.056, 0.0005, 8);
    boltGeo.rotateZ(Math.PI * 0.5);
    addPart(scope, boltGeo, mats.chromeHardware, `${name}_RingBolt_${ry}`, [0.028, ry, -0.006]);
  }
  addPart(scope, createLathedBeveledCylinder(0.0175, 0.23, 0.0015, 24), mats.gunNitrideBlack, `${name}_ScopeTube`, [0, -0.105, -0.006]);
  addPart(scope, createHollowLathedCylinder(0.0245, 0.019, 0.07, 0.0015, 24), mats.gunNitrideBlack, `${name}_OcularBell`, [0, -0.158, -0.006]);
  // Magnification ring + throw-lever pin
  addPart(scope, createLathedBeveledCylinder(0.021, 0.016, 0.0015, 20), mats.knurledSteelDark, `${name}_MagRing`, [0, -0.11, -0.006]);
  addPart(scope, createLathedBeveledCylinder(0.0032, 0.018, 0.0005, 10), mats.knurledSteelDark, `${name}_ThrowLever`, [0.024, -0.102, -0.006], [0, 0, -Math.PI * 0.45]);
  // Flared 56mm Objective + Extended Sunshade + Emerald Multi-Coated Lenses
  addPart(scope, createHollowLathedCylinder(0.0285, 0.0225, 0.12, 0.002, 24), mats.gunNitrideBlack, `${name}_ObjectiveSunshade`, [0, 0.095, -0.006]);
  addPart(scope, createLathedBeveledCylinder(0.022, 0.004, 0.0005, 20), mats.opticEmeraldLens, `${name}_ObjectiveLens`, [0, 0.19, -0.006]);
  addPart(scope, createLathedBeveledCylinder(0.0185, 0.004, 0.0005, 20), mats.opticEmeraldLens, `${name}_OcularLens`, [0, -0.15, -0.006]);
  // Tall knurled target turrets (Elevation, Windage, Side Parallax)
  addPart(scope, createLathedBeveledCylinder(0.012, 0.02, 0.0018, 18), mats.knurledSteelDark, `${name}_ElevTurret`, [0, 0.006, -0.023], [-Math.PI * 0.5, 0, 0]);
  addPart(scope, createLathedBeveledCylinder(0.011, 0.018, 0.0018, 18), mats.knurledSteelDark, `${name}_WindTurret`, [0.017, 0.006, -0.006], [0, 0, -Math.PI * 0.5]);
  addPart(scope, createLathedBeveledCylinder(0.0105, 0.015, 0.0018, 18), mats.knurledSteelDark, `${name}_ParallaxTurret`, [-0.017, 0.006, -0.006], [0, 0, Math.PI * 0.5]);
  g.add(scope);

  // 4. Dual-Spring Articulated Tactical Bipod canted forward cleanly beneath chassis rail (zero tier overlap!)
  const bipod = new THREE.Group();
  bipod.name = `${name}_FoldingBipod`;
  bipod.position.set(0, 0.655, 0.032);
  addPart(bipod, createChamferedBoxGeometry(0.038, 0.038, 0.022, 0.003, 2), mats.darkAnodizedMetal, `${name}_BipodClamp`, [0, 0, 0]);
  addPart(bipod, createLathedBeveledCylinder(0.007, 0.022, 0.001, 12), mats.knurledSteelDark, `${name}_BipodSwivelLock`, [0, -0.018, 0.016]);
  for (const sx of [-1, 1]) {
    const legGrp = new THREE.Group();
    legGrp.position.set(sx * 0.016, -0.005, 0.014);
    legGrp.rotation.set(-0.92, 0, sx * -0.22);
    const upperLeg = createLathedBeveledCylinder(0.0072, 0.082, 0.001, 14);
    addPart(legGrp, upperLeg, mats.parkerizedSteel, `${name}_BipodUpper_${sx > 0 ? 'R' : 'L'}`, [0, 0, 0], [Math.PI * 0.5, 0, 0]);
    const lowerLeg = createLathedBeveledCylinder(0.0052, 0.042, 0.001, 12);
    addPart(legGrp, lowerLeg, mats.scuffedStainless, `${name}_BipodLower_${sx > 0 ? 'R' : 'L'}`, [0, 0, 0.08], [Math.PI * 0.5, 0, 0]);
    addPart(legGrp, createLathedBeveledCylinder(0.003, 0.046, 0.0005, 10), mats.chromeHardware, `${name}_BipodSpring_${sx > 0 ? 'R' : 'L'}`, [sx * -0.007, -0.006, 0.018], [Math.PI * 0.5, 0, 0]);
    addPart(legGrp, createLathedBeveledCylinder(0.011, 0.016, 0.003, 14), mats.rubberGasket, `${name}_BipodFoot_${sx > 0 ? 'R' : 'L'}`, [0, 0, 0.12], [Math.PI * 0.5, 0, 0]);
    bipod.add(legGrp);
  }
  g.add(bipod);

  return g;
}

/**
 * Shared heavy steel slatwall backplate builder for Kit 5 gun store wall racks.
 */
function buildGunWallBackplate(
  mats: DetroitMaterials,
  W: number,
  H: number,
  headerMat: THREE.Material,
  slatCount: number,
): THREE.Group {
  const backplate = new THREE.Group();
  backplate.name = 'Slatwall_Backplate';

  addPart(backplate, createChamferedBoxGeometry(W, H, 0.026, 0.006, 2), mats.industrialSteelGray, 'Rack_BackPanel', [0, H * 0.5, 0.013]);
  addPart(backplate, createHollowBeveledFrameGeometry(W + 0.016, H + 0.016, 0.034, 0.026, 0.004, 0.006), mats.darkAnodizedMetal, 'Perimeter_Steel_Frame', [0, H * 0.5, 0.02]);

  // Top Header Valance Banner
  addPart(backplate, createChamferedBoxGeometry(W + 0.016, 0.115, 0.048, 0.005, 2), mats.gunRackCharcoalSteel, 'Header_Sign_Box', [0, H - 0.056, 0.03]);
  addPart(backplate, createBeveledDecalCardGeometry(W - 0.02, 0.095, 0.003, 0.002), headerMat, 'Header_Sign_Decal', [0, H - 0.056, 0.055]);

  const slatSpan = H - 0.22;
  for (let i = 0; i < slatCount; i++) {
    const sy = 0.095 + (i / Math.max(1, slatCount - 1)) * slatSpan;
    addPart(backplate, createChamferedBoxGeometry(W - 0.045, 0.017, 0.014, 0.0025, 2), mats.darkAnodizedMetal, `Slat_Channel_${i + 1}`, [0, sy, 0.03]);
  }
  for (const sx of [-1, 1]) {
    for (const sy of [0.07, H - 0.14]) {
      const bolt = buildHexBolt(mats, `Wall_Anchor_${sx}_${sy.toFixed(2)}`, 0.006, 0.005);
      bolt.rotation.x = Math.PI * 0.5;
      bolt.position.set(sx * (W * 0.5 - 0.014), sy, 0.038);
      backplate.add(bolt);
    }
  }
  return backplate;
}

/**
 * #49 — Pistol & Revolver Wall Display Rack (6 handguns across 2 rows + trigger locking rods + spare mags).
 */
export function buildPistolWallRack(
  mats: DetroitMaterials,
  options: DetroitStudioOptions,
  hingedParts: HingedPartSpec[],
  explodableParts: ExplodablePartSpec[],
  hingedSet: Set<THREE.Object3D>,
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'Kit5_49_Pistol_WallRack';

  const W = 1.06;
  const H = 0.88;
  const backplate = buildGunWallBackplate(mats, W, H, mats.gunStoreHeaderHandgunsMat, 6);
  root.add(backplate);

  // Bottom Padded Handgun & Magazine Display Ledge
  const magShelf = new THREE.Group();
  magShelf.name = 'Pistol_Mag_Shelf_Display';
  addPart(magShelf, createChamferedBoxGeometry(W - 0.06, 0.02, 0.145, 0.004, 2), mats.darkAnodizedMetal, 'Bottom_Shelf_Tray', [0, 0.085, 0.095]);
  addPart(magShelf, createChamferedBoxGeometry(W - 0.09, 0.006, 0.125, 0.002, 1), mats.velvetCharcoal, 'Shelf_Foam_Liner', [0, 0.097, 0.095]);
  for (let m = 0; m < 6; m++) {
    const mx = -0.36 + m * 0.144;
    addPart(magShelf, createChamferedBoxGeometry(0.022, 0.016, 0.092, 0.002, 1), mats.gunRackCharcoalSteel, `Spare_Mag_${m + 1}`, [mx, 0.108, 0.102], [0, 0.18, 0]);
    addPart(magShelf, createBeveledDecalCardGeometry(0.064, 0.018, 0.002, 0.001), mats.tacticalPlacardMat, `Bay_PriceTag_${m + 1}`, [mx, 0.085, 0.168]);
  }
  root.add(magShelf);

  // 2 Rows x 3 Bays = 6 Removable Angled Steel & Rubber Pistol Pegs
  const pegsGrp = new THREE.Group();
  pegsGrp.name = 'Removable_Pistol_Pegs';
  const colXs = [-0.31, 0.0, 0.31];
  const rowYs = [0.575, 0.315];

  for (const ry of rowYs) {
    for (const cx of colXs) {
      addPart(pegsGrp, createChamferedBoxGeometry(0.054, 0.042, 0.012, 0.003, 2), mats.darkAnodizedMetal, `Peg_Bracket_${cx}_${ry}`, [cx, ry, 0.04]);
      const armGeo = createLathedBeveledCylinder(0.0055, 0.105, 0.001, 12);
      armGeo.rotateX(Math.PI * 0.5);
      addPart(pegsGrp, armGeo, mats.rubberGasket, `Peg_Rod_${cx}_${ry}`, [cx - 0.008, ry + 0.008, 0.044], [-0.12, 0.78, 0]);
      addPart(pegsGrp, createSculptedPistolCradleGeometry(0.03, 0.04, 0.024), mats.rubberGasket, `Grip_Rest_${cx}_${ry}`, [cx - 0.044, ry - 0.056, 0.078], [0, 0.92, 0]);
      addPart(
        pegsGrp,
        createCurvedWireGeometry(
          [
            [cx - 0.014, ry - 0.004, 0.042],
            [cx - 0.030, ry - 0.028, 0.060],
            [cx - 0.044, ry - 0.052, 0.076],
          ],
          0.0045,
          8,
          6,
        ),
        mats.rubberGasket,
        `Grip_Stem_${cx}_${ry}`,
      );
    }
  }
  root.add(pegsGrp);

  // Hinged Dual-Row Trigger-Guard Locking Rods + Cam Lock + Padlock
  addPart(root, createChamferedBoxGeometry(0.028, 0.34, 0.095, 0.004, 2), mats.darkAnodizedMetal, 'Hinge_Left_Stile', [-W * 0.5 + 0.042, 0.43, 0.072]);
  addPart(root, createChamferedBoxGeometry(0.028, 0.34, 0.095, 0.004, 2), mats.darkAnodizedMetal, 'Lock_Right_Stile', [W * 0.5 - 0.042, 0.43, 0.072]);

  const lockRodHinge = new THREE.Group();
  lockRodHinge.name = 'Locking_Rod_Hinge';
  lockRodHinge.position.set(-W * 0.5 + 0.048, 0.43, 0.132);
  addPart(lockRodHinge, createLathedBeveledCylinder(0.009, 0.34, 0.0015, 16), mats.chromeHardware, 'TriggerLock_VertSpine', [0, -0.17, 0]);
  for (const offsetY of [-0.15, 0.11]) {
    const rod = createLathedBeveledCylinder(0.008, W - 0.104, 0.0015, 14);
    rod.rotateZ(-Math.PI * 0.5);
    addPart(lockRodHinge, rod, mats.brushedAluminum, `Trigger_LockRod_${offsetY}`, [0, offsetY, 0]);
  }
  const cam = buildCamLockAssembly(mats, 'Keyed_Lock_Hasps', 0.01, 0.016);
  cam.position.set(W - 0.11, 0.11, 0.01);
  lockRodHinge.add(cam);
  const padlock = buildPadlockAssembly(mats, 'Pistol_Rack_Padlock', 0.88);
  padlock.position.set(W - 0.11, 0.06, 0.012);
  lockRodHinge.add(padlock);

  root.add(lockRodHinge);
  hingedSet.add(lockRodHinge);
  hingedParts.push({
    group: lockRodHinge,
    axis: 'y',
    closedRad: 0,
    openRad: -1.35,
    closedPos: lockRodHinge.position.clone(),
  });
  if (options.doorOpen) {
    lockRodHinge.rotation.y = -1.35;
  }

  // 6 Distinct Removable Handguns on Display Pegs
  if (options.showReferenceContext) {
    const pistolsGrp = new THREE.Group();
    pistolsGrp.name = 'Pistol_Bay_1..6';
    const specs: Array<{
      kind: 'pistol' | 'revolver';
      variant?: PistolFinishVariant;
      wml?: boolean;
      supp?: boolean;
      revFinish?: 'stainless' | 'blued';
    }> = [
      { kind: 'pistol', variant: 'tactical', wml: true, supp: false },
      { kind: 'pistol', variant: 'two-tone', wml: false, supp: false },
      { kind: 'revolver', revFinish: 'stainless' },
      { kind: 'pistol', variant: 'nitride', wml: true, supp: true },
      { kind: 'pistol', variant: 'nitride', wml: false, supp: false },
      { kind: 'revolver', revFinish: 'blued' },
    ];

    let idx = 0;
    for (const ry of rowYs) {
      for (const cx of colXs) {
        const s = specs[idx];
        const gun =
          s.kind === 'revolver'
            ? buildRevolverProp(mats, `Pistol_Bay_${idx + 1}`, s.revFinish)
            : buildEnhancedPistolBayProp(mats, `Pistol_Bay_${idx + 1}`, s.variant!, Boolean(s.wml), Boolean(s.supp));
        gun.position.set(cx - 0.028, ry - 0.048, 0.095);
        gun.rotation.set(-0.12, 0.62, 0.04);
        gun.scale.setScalar(1.08);
        pistolsGrp.add(gun);
        idx++;
      }
    }
    root.add(pistolsGrp);
    explodableParts.push({ object: pistolsGrp, restPos: pistolsGrp.position.clone(), explodeOffset: new THREE.Vector3(0, 0, 0.2) });
  }

  explodableParts.push(
    { object: lockRodHinge, restPos: lockRodHinge.position.clone(), explodeOffset: new THREE.Vector3(0, 0, 0.28) },
    { object: pegsGrp, restPos: pegsGrp.position.clone(), explodeOffset: new THREE.Vector3(0, 0.04, 0.1) },
  );
  return root;
}

/**
 * #50 — Heavy 5-Bay Tactical Rifle & 12GA Shotgun Wall Rack.
 */
export function buildRifleShotgunWallRack(
  mats: DetroitMaterials,
  options: DetroitStudioOptions,
  hingedParts: HingedPartSpec[],
  explodableParts: ExplodablePartSpec[],
  hingedSet: Set<THREE.Object3D>,
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'Kit5_50_RifleShotgun_WallRack';

  const W = 1.38;
  const H = 1.18;
  const slots = [-0.51, -0.255, 0.0, 0.255, 0.51];
  root.add(buildGunWallBackplate(mats, W, H, mats.gunStoreHeaderRiflesMat, 7));

  const buttCradles = new THREE.Group();
  buttCradles.name = 'Removable_Butt_Cradles';
  const barrelHooks = new THREE.Group();
  barrelHooks.name = 'Removable_Barrel_Hooks';

  slots.forEach((sx, idx) => {
    addPart(buttCradles, createChamferedBoxGeometry(0.132, 0.052, 0.014, 0.004, 2), mats.darkAnodizedMetal, `Cradle_Clip_${idx + 1}`, [sx, 0.105, 0.04]);
    addPart(buttCradles, createSculptedPistolCradleGeometry(0.126, 0.042, 0.145), mats.rubberGasket, `Butt_Pad_${idx + 1}`, [sx, 0.104, 0.105]);
    addPart(buttCradles, createChamferedBoxGeometry(0.128, 0.04, 0.018, 0.005, 3), mats.gunRackCharcoalSteel, `Butt_FrontLip_${idx + 1}`, [sx, 0.115, 0.172]);

    addPart(barrelHooks, createChamferedBoxGeometry(0.072, 0.046, 0.014, 0.004, 2), mats.darkAnodizedMetal, `Hook_Bracket_${idx + 1}`, [sx, 0.84, 0.04]);
    addPart(barrelHooks, createTubularHandleGeometry(0.068, 0.132, 0.0085), mats.rubberGasket, `Barrel_Fork_${idx + 1}`, [sx, 0.84, 0.042]);
  });
  root.add(buttCradles, barrelHooks);

  // Hinged Steel Security Crossbar + Padlock
  addPart(root, createChamferedBoxGeometry(0.042, 0.068, 0.14, 0.004, 2), mats.darkAnodizedMetal, 'Hinge_Left_Bracket', [-W * 0.5 + 0.038, 0.64, 0.095]);
  addPart(root, createChamferedBoxGeometry(0.042, 0.068, 0.14, 0.004, 2), mats.darkAnodizedMetal, 'Lock_Right_Staple', [W * 0.5 - 0.038, 0.64, 0.095]);

  const lockBarHinge = new THREE.Group();
  lockBarHinge.name = 'Locking_Bar_Hinge';
  lockBarHinge.position.set(-W * 0.5 + 0.048, 0.64, 0.16);
  addPart(lockBarHinge, createLathedBeveledCylinder(0.009, 0.064, 0.0015, 16), mats.chromeHardware, 'Bar_Hinge_Pin', [0, -0.032, 0]);
  addPart(lockBarHinge, createChamferedBoxGeometry(W - 0.096, 0.032, 0.024, 0.005, 2), mats.brushedAluminum, 'Locking_Crossbar', [(W - 0.096) * 0.5, 0, 0]);
  slots.forEach((sx, idx) => {
    const localX = sx - (-W * 0.5 + 0.048);
    addPart(lockBarHinge, createChamferedBoxGeometry(0.082, 0.038, 0.032, 0.005, 2), mats.rubberGasket, `Bar_VinylSleeve_${idx + 1}`, [localX, 0, 0]);
  });
  const cam = buildCamLockAssembly(mats, 'Keyed_Lock_Hasps', 0.011, 0.018);
  cam.position.set(W - 0.105, 0.006, 0.01);
  lockBarHinge.add(cam);
  const padlock = buildPadlockAssembly(mats, 'Crossbar_Padlock', 0.95);
  padlock.position.set(W - 0.105, -0.046, 0.012);
  lockBarHinge.add(padlock);

  root.add(lockBarHinge);
  hingedSet.add(lockBarHinge);
  hingedParts.push({
    group: lockBarHinge,
    axis: 'y',
    closedRad: 0,
    openRad: -1.35,
    closedPos: lockBarHinge.position.clone(),
  });
  if (options.doorOpen) {
    lockBarHinge.rotation.y = -1.35;
  }

  // 5 Distinct Rifles & Shotguns
  if (options.showReferenceContext) {
    const gunsGrp = new THREE.Group();
    gunsGrp.name = 'Tactical_Rifle_Shotgun_1..5';

    const buildSlot = (slotIdx: number): THREE.Group => {
      if (slotIdx === 0) return buildPreviewLongGun(mats, false, 'Tactical_AR15_Black', false);
      if (slotIdx === 1) return buildTacticalShotgunProp(mats, 'Combat_Shotgun_12GA');
      if (slotIdx === 2) return buildPreviewLongGun(mats, false, 'Tactical_AR15_FDE', true);
      if (slotIdx === 3) return buildPreviewLongGun(mats, true, 'Classic_Pump_Shotgun', false);
      return buildAkRifleProp(mats, 'Tactical_AK74_Rifle');
    };

    slots.forEach((sx, idx) => {
      const gun = buildSlot(idx);
      gun.position.set(sx + 0.016, 0.108, 0.088);
      gun.rotation.y = -0.58;
      gunsGrp.add(gun);
    });
    root.add(gunsGrp);
    explodableParts.push({ object: gunsGrp, restPos: gunsGrp.position.clone(), explodeOffset: new THREE.Vector3(0, 0, 0.22) });
  }

  explodableParts.push(
    { object: lockBarHinge, restPos: lockBarHinge.position.clone(), explodeOffset: new THREE.Vector3(0, 0, 0.3) },
    { object: buttCradles, restPos: buttCradles.position.clone(), explodeOffset: new THREE.Vector3(0, -0.05, 0.1) },
    { object: barrelHooks, restPos: barrelHooks.position.clone(), explodeOffset: new THREE.Vector3(0, 0.05, 0.1) },
  );
  return root;
}

/**
 * #51 — Wide 3-Tier Horizontal Precision Sniper Rifle Wall Rack.
 */
export function buildSniperWallRack(
  mats: DetroitMaterials,
  options: DetroitStudioOptions,
  hingedParts: HingedPartSpec[],
  explodableParts: ExplodablePartSpec[],
  hingedSet: Set<THREE.Object3D>,
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'Kit5_51_Sniper_WallRack';

  const W = 1.44;
  const H = 0.98;
  const tierYs = [0.71, 0.45, 0.19];
  root.add(buildGunWallBackplate(mats, W, H, mats.gunStoreHeaderSnipersMat, 6));

  // Heavy Rubber-Coated Horizontal Rifle Support Forks (left stock hook + right forend hook per tier)
  const hooksGrp = new THREE.Group();
  hooksGrp.name = 'Removable_Sniper_Hooks';
  tierYs.forEach((ty, idx) => {
    for (const hx of [-0.08, 0.36]) {
      addPart(hooksGrp, createChamferedBoxGeometry(0.054, 0.068, 0.014, 0.004, 2), mats.darkAnodizedMetal, `Hook_Plate_${idx}_${hx}`, [hx, ty, 0.04]);
      const fork = createTubularHandleGeometry(0.042, 0.142, 0.0085);
      fork.rotateZ(Math.PI * 0.5);
      addPart(hooksGrp, fork, mats.rubberGasket, `Sniper_CradleHook_${idx}_${hx}`, [hx, ty - 0.014, 0.042]);
    }
  });
  root.add(hooksGrp);

  // Vertical Security Swing-Gate Bar across middle receivers + Padlock
  addPart(root, createChamferedBoxGeometry(0.064, 0.042, 0.158, 0.004, 2), mats.darkAnodizedMetal, 'Gate_Top_HingeBracket', [0.02, 0.835, 0.104]);
  addPart(root, createChamferedBoxGeometry(0.064, 0.042, 0.158, 0.004, 2), mats.darkAnodizedMetal, 'Gate_Bottom_Hasps', [0.02, 0.085, 0.104]);

  const gateHinge = new THREE.Group();
  gateHinge.name = 'Locking_Gate_Hinge';
  gateHinge.position.set(0.02, 0.835, 0.176);
  addPart(gateHinge, createLathedBeveledCylinder(0.009, 0.055, 0.0015, 16), mats.chromeHardware, 'Gate_Hinge_Pin', [-0.028, 0, 0], [0, 0, -Math.PI * 0.5]);
  addPart(gateHinge, createChamferedBoxGeometry(0.032, 0.74, 0.024, 0.005, 2), mats.brushedAluminum, 'Security_Swing_Bar', [0, -0.37, 0]);
  tierYs.forEach((ty, idx) => {
    addPart(gateHinge, createChamferedBoxGeometry(0.038, 0.078, 0.032, 0.005, 2), mats.rubberGasket, `Gate_Sleeve_${idx + 1}`, [0, ty - 0.835, 0]);
  });
  const padlock = buildPadlockAssembly(mats, 'Sniper_Gate_Padlock', 0.92);
  padlock.position.set(0.035, -0.76, 0.006);
  gateHinge.add(padlock);

  root.add(gateHinge);
  hingedSet.add(gateHinge);
  hingedParts.push({
    group: gateHinge,
    axis: 'y',
    closedRad: 0,
    openRad: -1.35,
    closedPos: gateHinge.position.clone(),
  });
  if (options.doorOpen) {
    gateHinge.rotation.y = -1.35;
  }

  // 3 Precision Long-Range Sniper Rifles mounted horizontally
  if (options.showReferenceContext) {
    const snipersGrp = new THREE.Group();
    snipersGrp.name = 'Precision_Sniper_Rifle_1..3';
    const styles: Array<'bolt_chassis' | 'bolt_suppressed' | 'dmr_semi'> = [
      'bolt_chassis',
      'bolt_suppressed',
      'dmr_semi',
    ];

    tierYs.forEach((ty, idx) => {
      const holder = new THREE.Group();
      holder.name = `Sniper_Tier_${idx + 1}`;
      // Rotate Y by +Math.PI/2? Wait: in inner space muzzle=+Y, top=-Z, bottom=+Z.
      // Rotate X by +PI/2 puts muzzle at +Z, top at +Y (UP), bottom at -Y (DOWN).
      // Then rotating outer holder Y by +PI/2 puts muzzle pointing +X (RIGHT!), top UP, bottom DOWN!
      // Or Y by -PI/2 puts muzzle pointing -X (LEFT!) and +X bolt handle facing +Z viewer!
      const sniper = buildPrecisionSniperRifleProp(mats, `Precision_Sniper_Rifle_${idx + 1}`, styles[idx]);
      sniper.rotation.x = Math.PI * 0.5;
      holder.add(sniper);
      holder.rotation.y = -Math.PI * 0.5;
      holder.position.set(0.56, ty + 0.024, 0.11);
      snipersGrp.add(holder);
    });
    root.add(snipersGrp);
    explodableParts.push({ object: snipersGrp, restPos: snipersGrp.position.clone(), explodeOffset: new THREE.Vector3(0, 0, 0.22) });
  }

  explodableParts.push(
    { object: gateHinge, restPos: gateHinge.position.clone(), explodeOffset: new THREE.Vector3(0, 0, 0.3) },
    { object: hooksGrp, restPos: hooksGrp.position.clone(), explodeOffset: new THREE.Vector3(0, 0.04, 0.1) },
  );
  return root;
}

/**
 * #52 — Retail Tactical Body Armor Display Mannequin:
 * Weighted brushed-steel stand + sculpted charcoal torso & head + FAST ballistic helmet +
 * wrap-around Level IV front/back plate carrier w/ triple AR mags & radio pouch + duty belt w/ holstered pistol.
 */
export function buildArmorDisplayMannequin(
  mats: DetroitMaterials,
  options: DetroitStudioOptions,
  explodableParts: ExplodablePartSpec[],
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'Kit5_52_Armor_Mannequin';

  // 1. Weighted Brushed Steel Retail Stand + Telescoping Chrome Pole + Price Placard
  const stand = new THREE.Group();
  stand.name = 'Weighted_Steel_Base_Pole';
  for (let f = 0; f < 4; f++) {
    const a = (f / 4) * Math.PI * 2 + Math.PI * 0.25;
    addPart(stand, createLathedBeveledCylinder(0.022, 0.008, 0.002, 12), mats.rubberGasket, `Stand_Foot_${f}`, [Math.cos(a) * 0.175, 0, Math.sin(a) * 0.175]);
  }
  addPart(stand, createLathedBeveledCylinder(0.215, 0.024, 0.005, 32), mats.brushedAluminum, 'Stand_BasePlate', [0, 0.006, 0]);
  addPart(stand, createLathedBeveledCylinder(0.048, 0.056, 0.005, 22), mats.darkAnodizedMetal, 'Stand_Collar', [0, 0.028, 0]);
  addPart(stand, createLathedBeveledCylinder(0.019, 0.82, 0.002, 18), mats.chromeHardware, 'Stand_UprightPole', [0, 0.06, 0]);
  addPart(stand, createChamferedBoxGeometry(0.064, 0.028, 0.064, 0.004, 2), mats.knurledSteelDark, 'Stand_HeightLock', [0, 0.54, 0]);
  // Retail placard stand angled cleanly at front edge of base
  addPart(stand, createAngledWedgeHousingGeometry(0.165, 0.082, 0.048, 0.012, 0.004), mats.darkAnodizedMetal, 'Base_Placard_Stand', [0, 0.065, 0.155]);
  addPart(stand, createBeveledDecalCardGeometry(0.145, 0.068, 0.002, 0.002), mats.armorMannequinPlacardMat, 'Base_Placard_Card', [0, 0.069, 0.172], [-0.4, 0, 0]);
  root.add(stand);

  // 2. Sculpted Anatomical Fiberglass Torso (hip at y=0.78 -> collar at y=1.40)
  const torso = new THREE.Group();
  torso.name = 'Mannequin_Torso_Sculpt';
  addPart(torso, createMannequinTorsoGeometry(0.45, 0.62, 0.225), mats.mannequinMatteCharcoal, 'Torso_Form', [0, 0.78, 0]);
  // Sculpted tapered deltoid shoulder sleeves angled cleanly down from the torso
  for (const sx of [-1, 1]) {
    const sleeveGeo = createLathedBeveledCylinder(0.052, 0.115, 0.022, 20);
    sleeveGeo.scale(0.84, 1.0, 0.96);
    addPart(torso, sleeveGeo, mats.mannequinMatteCharcoal, `Shoulder_Sleeve_${sx > 0 ? 'R' : 'L'}`, [sx * 0.172, 1.22, -0.004], [0, 0, sx * 0.22]);
  }
  root.add(torso);

  // 3. Sculpted Neck & Anatomical Head Form
  const headGrp = new THREE.Group();
  headGrp.name = 'Mannequin_Head_Neck';
  addPart(headGrp, createLathedBeveledCylinder(0.056, 0.11, 0.004, 22), mats.mannequinMatteCharcoal, 'Neck_Column', [0, 1.38, 0]);
  const craniumGeo = new THREE.SphereGeometry(0.098, 24, 18);
  craniumGeo.scale(0.86, 1.14, 1.02);
  addPart(headGrp, craniumGeo, mats.mannequinMatteCharcoal, 'Cranium_Sculpt', [0, 1.56, 0.012]);
  const jawGeo = new THREE.CylinderGeometry(0.072, 0.044, 0.088, 20);
  jawGeo.scale(0.88, 1.0, 1.04);
  addPart(headGrp, jawGeo, mats.mannequinMatteCharcoal, 'Jaw_Sculpt', [0, 1.495, 0.022], [0.14, 0, 0]);
  root.add(headGrp);

  // 4. Removable Body Armor Rig, Tactical Pouches/Belt & Ballistic FAST Helmet
  if (options.showReferenceContext) {
    // 4a. High-Cut FAST Ballistic Helmet w/ NVG Shroud & Side ARC Rails (seated snugly on brow)
    const helmet = new THREE.Group();
    helmet.name = 'Ballistic_Helmet_FAST';
    helmet.position.set(0, 1.555, 0.012);
    addPart(helmet, createBallisticHelmetShellGeometry(0.123), mats.odGreenPolymer, 'Helmet_KevlarShell');
    // CNC Aluminum NVG Shroud Mount on Brow
    addPart(helmet, createChamferedBoxGeometry(0.044, 0.048, 0.012, 0.002, 2), mats.darkAnodizedMetal, 'Helmet_NVG_Shroud', [0, 0.032, 0.13]);
    addPart(helmet, createChamferedBoxGeometry(0.028, 0.028, 0.008, 0.001, 1), mats.chromeHardware, 'Helmet_NVG_Insert', [0, 0.032, 0.135]);
    // Side ARC Accessory Rails & Rear Counterweight Pouch
    for (const sx of [-1, 1]) {
      addPart(helmet, createChamferedBoxGeometry(0.012, 0.024, 0.12, 0.002, 1), mats.polymerBlack, `Helmet_ArcRail_${sx > 0 ? 'R' : 'L'}`, [sx * 0.114, 0.028, 0.014], [0, sx * -0.1, 0]);
    }
    addPart(helmet, createChamferedBoxGeometry(0.084, 0.056, 0.024, 0.005, 2), mats.tacticalWebbing, 'Helmet_Counterweight', [0, 0.008, -0.132]);
    // Chinstrap loop around jawline
    addPart(helmet, createHollowBeveledFrameGeometry(0.172, 0.135, 0.014, 0.01, 0.002, 0.012), mats.tacticalWebbing, 'Helmet_Chinstrap', [0, -0.095, 0.018], [0.22, 0, 0]);
    root.add(helmet);

    // 4b. Front & Rear Level IV Shooter's-Cut Plate Carrier Wrapping the Torso
    const armorRig = new THREE.Group();
    armorRig.name = 'Removable_Body_Armor_Rig';
    armorRig.position.set(0, 1.145, 0.004);

    const frontCarrier = createPlateCarrierContourGeometry(0.285, 0.34, 0.038);
    frontCarrier.rotateX(Math.PI * 0.5);
    addPart(armorRig, frontCarrier, mats.tacticalCordura, 'Front_Carrier_Shell', [0, 0, 0.102], [-0.05, 0, 0]);

    const frontSapi = createBeveledSapiPlateGeometry(0.21, 0.245, 0.022);
    frontSapi.rotateX(Math.PI * 0.5);
    addPart(armorRig, frontSapi, mats.tacticalCordura, 'Front_Sapi_Pocket', [0, -0.02, 0.12], [-0.05, 0, 0]);

    // Rear Back Plate Carrier + Back SAPI Pocket + Drag Handle
    const rearCarrier = createPlateCarrierContourGeometry(0.285, 0.34, 0.038);
    rearCarrier.rotateX(-Math.PI * 0.5);
    addPart(armorRig, rearCarrier, mats.tacticalCordura, 'Rear_Carrier_Shell', [0, 0.006, -0.098], [0.05, 0, 0]);
    addPart(armorRig, createChamferedBoxGeometry(0.11, 0.016, 0.018, 0.003, 1), mats.tacticalWebbing, 'Rear_DragHandle', [0, 0.15, -0.116]);

    // NIJ IV Patch recessed flush onto upper front carrier
    addPart(armorRig, createChamferedBoxGeometry(0.11, 0.05, 0.007, 0.002, 1), mats.armorPatchMat, 'Chest_NIJ4_Patch', [0, 0.082, 0.121], [-0.05, 0, 0]);
    // Padded Shoulder Straps + Front/Rear Webbing Bridges hugging mannequin traps seamlessly
    for (const sx of [-1, 1]) {
      addPart(armorRig, createChamferedBoxGeometry(0.064, 0.042, 0.205, 0.01, 2), mats.tacticalWebbing, `Shoulder_StrapPad_${sx > 0 ? 'R' : 'L'}`, [sx * 0.084, 0.166, 0.002]);
      addPart(armorRig, createChamferedBoxGeometry(0.046, 0.045, 0.022, 0.003, 1), mats.tacticalWebbing, `Shoulder_FrontStrap_${sx > 0 ? 'R' : 'L'}`, [sx * 0.084, 0.148, 0.088], [0.28, 0, 0]);
      addPart(armorRig, createChamferedBoxGeometry(0.046, 0.045, 0.022, 0.003, 1), mats.tacticalWebbing, `Shoulder_RearStrap_${sx > 0 ? 'R' : 'L'}`, [sx * 0.084, 0.152, -0.084], [-0.28, 0, 0]);
      addPart(armorRig, createChamferedBoxGeometry(0.044, 0.018, 0.03, 0.002, 1), mats.darkAnodizedMetal, `Shoulder_Buckle_${sx > 0 ? 'R' : 'L'}`, [sx * 0.084, 0.172, 0.082]);
      // Side Cummerbund Panels + Quick-Release Cobra Buckles
      addPart(armorRig, createChamferedBoxGeometry(0.022, 0.125, 0.195, 0.005, 2), mats.tacticalWebbing, `Cummerbund_Side_${sx > 0 ? 'R' : 'L'}`, [sx * 0.158, -0.085, 0.002]);
      addPart(armorRig, createChamferedBoxGeometry(0.016, 0.038, 0.032, 0.002, 1), mats.brassLock, `Cobra_QR_${sx > 0 ? 'R' : 'L'}`, [sx * 0.148, -0.085, 0.095]);
    }
    root.add(armorRig);

    // 4c. Triple AR Mag Pouch Placard + Side Cummerbund Radio Pouch + Tactical Gun Belt w/ Holstered Pistol
    const pouchesBelt = new THREE.Group();
    pouchesBelt.name = 'Tactical_Mag_Pouches_Belt';
    // Triple 5.56 Rifle Magazine Placard across lower plate carrier
    for (let m = 0; m < 3; m++) {
      const mx = (m - 1) * 0.072;
      addPart(pouchesBelt, createChamferedBoxGeometry(0.064, 0.118, 0.036, 0.006, 2), mats.tacticalCordura, `AR_MagPouch_${m + 1}`, [mx, 1.045, 0.142]);
      addPart(pouchesBelt, createChamferedBoxGeometry(0.046, 0.055, 0.022, 0.003, 1), mats.fdePolymer, `Loaded_PMAG_${m + 1}`, [mx, 1.102, 0.142]);
    }
    // Chest Radio / Comms Pouch tucked cleanly onto left cummerbund
    addPart(pouchesBelt, createChamferedBoxGeometry(0.042, 0.092, 0.048, 0.005, 2), mats.tacticalWebbing, 'Comms_Radio_Pouch', [-0.162, 1.055, 0.038]);
    addPart(pouchesBelt, createLathedBeveledCylinder(0.004, 0.11, 0.001, 8), mats.polymerBlack, 'Radio_Antenna', [-0.168, 1.105, 0.038]);

    // Padded War Belt around mannequin waist (y=0.84) + Cobra Buckle + Holstered Pistol + Spare Mag Pouches
    addPart(pouchesBelt, createHollowBeveledFrameGeometry(0.325, 0.228, 0.054, 0.022, 0.006, 0.028), mats.polymerBlack, 'Tactical_Duty_Belt', [0, 0.845, 0], [Math.PI * 0.5, 0, 0]);
    addPart(pouchesBelt, createChamferedBoxGeometry(0.062, 0.044, 0.018, 0.003, 1), mats.brassLock, 'Belt_Cobra_Buckle', [0, 0.845, 0.118]);
    // Right-Hip Kydex Holster + Sidearm Pistol
    addPart(pouchesBelt, createChamferedBoxGeometry(0.044, 0.135, 0.075, 0.006, 2), mats.darkAnodizedMetal, 'Belt_Kydex_Holster', [0.184, 0.805, 0.02]);
    const beltGun = buildCompactPistolProp(mats, 'Holstered_Pistol', 'tactical');
    beltGun.position.set(0.184, 0.78, 0.015);
    beltGun.rotation.set(Math.PI * 0.42, 0, 0);
    beltGun.scale.setScalar(0.95);
    pouchesBelt.add(beltGun);
    // Left-Hip Dual Pistol Mag Pouches
    for (let pm = 0; pm < 2; pm++) {
      addPart(pouchesBelt, createChamferedBoxGeometry(0.028, 0.088, 0.038, 0.004, 2), mats.tacticalWebbing, `Pistol_MagPouch_${pm + 1}`, [-0.172, 0.85, -0.015 + pm * 0.046]);
    }
    root.add(pouchesBelt);

    explodableParts.push(
      { object: helmet, restPos: helmet.position.clone(), explodeOffset: new THREE.Vector3(0, 0.24, 0) },
      { object: armorRig, restPos: armorRig.position.clone(), explodeOffset: new THREE.Vector3(0, 0.08, 0.2) },
      { object: pouchesBelt, restPos: pouchesBelt.position.clone(), explodeOffset: new THREE.Vector3(0, -0.06, 0.28) },
    );
  }

  explodableParts.push({ object: headGrp, restPos: headGrp.position.clone(), explodeOffset: new THREE.Vector3(0, 0.1, 0) });
  return root;
}
