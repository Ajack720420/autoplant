import * as THREE from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DETROIT_ASSETS,
  DETROIT_KITS,
  getAssetById,
  getAssetsByKit,
  getKitById,
  createDefaultDetroitOptions,
} from './detroitTypes';
import { buildKit5Asset } from './kits/buildKit5PawnGunStore';
import { buildKit6Asset } from './kits/buildKit6Pharmacy';
import { buildKit9Asset } from './kits/buildKit9BackOffice';
import { buildKit10Asset } from './kits/buildKit10ChaseBank';
import { buildKit11Asset } from './kits/buildKit11WesternBank';
import { buildKit12Asset } from './kits/buildKit12MetroTrustBank';
import { buildDetroitAsset } from './buildDetroitAsset';
import { finalizeBuiltDetroitAsset } from './detroitAnimations';
import {
  buildBodyArmorProp,
  buildCannabisJarProp,
  buildCompactPistolProp,
  buildGrenadeProp,
  HingedPartSpec,
} from './assetBuildHelpers';
import {
  buildArmoredAlarmControlHubProp,
  buildCobaltStrobeBeaconProp,
  buildExteriorArmoredSirenProp,
  buildInteriorPiezoSirenProp,
  buildRedStrobeBeaconProp,
  buildWallHornStrobeComboProp,
} from './kits/buildKit10AlarmSystem';
import type { DetroitMaterials } from './pbrMaterials';

test('all 10 requested robbery asset kits exist in order', () => {
  assert.deepEqual(
    DETROIT_KITS.map((k) => k.id),
    ['kit1', 'kit2', 'kit5', 'kit6', 'kit7', 'kit8', 'kit9', 'kit10', 'kit11', 'kit12'],
  );
});

test('all requested numbered items are cataloged with unique Unity filenames', () => {
  const expectedItemNumbers = [
    1, 2, 3, 4,
    5, 6, 7, 8, 53, 54, 55,
    21, 22, 23, 24, 25, 26, 49, 50, 51, 52, 56, 57, 58, 59, 60, 61, 62, 63,
    27, 28, 29, 30, 31, 32, 33, 34, 35, 43, 44, 45, 46, 47, 48, 106, 107, 108, 109,
    36, 37, 38, 39, 40,
    41, 42,
    64, 65, 66, 67, 68, 69, 70, 71, 72,
    73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90,
    91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105,
    110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123,
    124, 125, 126, 127, 128, 129, 130, 131, 132, 133,
    134, 135, 136, 137, 138, 139, 140, 141, 142,
  ];
  assert.deepEqual(
    DETROIT_ASSETS.map((a) => a.itemNumber),
    expectedItemNumbers,
  );

  const fileNames = new Set(DETROIT_ASSETS.map((a) => a.unityFileName));
  assert.equal(fileNames.size, DETROIT_ASSETS.length);

  for (const asset of DETROIT_ASSETS) {
    assert.ok(/^[A-Za-z0-9_]+$/.test(asset.unityFileName), `Clean Unity filename: ${asset.unityFileName}`);
    assert.ok(asset.separateParts.length >= 3, `Composite parts >= 3 for ${asset.id}`);
    assert.ok(
      asset.nominalMeters.every((v) => v > 0 && v < 5),
      `Real-world meter scale for ${asset.id}`,
    );
  }
});

test('kit and asset lookup helpers work deterministically', () => {
  assert.equal(getKitById('kit1').folderName, 'Kit1_Breakable_Display_Cases');
  assert.equal(getAssetsByKit('kit1').length, 4);
  assert.equal(getAssetsByKit('kit2').length, 7);
  assert.equal(getAssetsByKit('kit5').length, 18);
  assert.equal(getAssetsByKit('kit6').length, 19);
  assert.equal(getAssetsByKit('kit7').length, 5);
  assert.equal(getAssetsByKit('kit8').length, 2);
  assert.equal(getAssetsByKit('kit9').length, 42);
  assert.ok(getAssetsByKit('kit9').length >= 40);
  assert.equal(getKitById('kit9').folderName, 'Kit9_Back_Office');
  assert.equal(getAssetsByKit('kit10').length, 14);
  assert.equal(getKitById('kit10').folderName, 'Kit10_Modern_Chase_Bank');
  assert.equal(getAssetsByKit('kit11').length, 10);
  assert.equal(getKitById('kit11').folderName, 'Kit11_Western_Stage_Bank');
  assert.equal(getAssetsByKit('kit12').length, 9);
  assert.equal(getKitById('kit12').folderName, 'Kit12_Metropolitan_Trust_Bank');
  assert.equal(getAssetById('kit12_134_metro_main_teller_desk').itemNumber, 134);
  assert.equal(getAssetById('kit12_135_metro_security_gate').itemNumber, 135);
  assert.equal(getAssetById('kit12_136_metro_lobby_queue_barrier').itemNumber, 136);
  assert.equal(getAssetById('kit12_141_metro_armored_vault_cage_gate').itemNumber, 141);
  assert.equal(getAssetById('kit12_142_metro_security_camera').itemNumber, 142);
  assert.equal(getAssetById('kit11_124_western_twin_teller_counter').itemNumber, 124);
  assert.equal(getAssetById('kit11_127_pneumatic_drive_thru_terminal').itemNumber, 127);
  assert.equal(getAssetById('kit11_129_brass_vault_day_gate').itemNumber, 129);
  assert.equal(getAssetById('kit11_133_cit_armored_courier_locker').itemNumber, 133);
  assert.equal(getAssetById('kit10_110_chase_teller_pod_station').itemNumber, 110);
  assert.equal(getAssetById('kit10_111_bank_vault_main_door').itemNumber, 111);
  assert.equal(getAssetById('kit10_112_cobalt_atm_lobby_kiosk').itemNumber, 112);
  assert.equal(getAssetById('kit10_113_safe_deposit_box_wall').itemNumber, 113);
  assert.equal(getAssetById('kit10_117_vault_bullion_cash_cart').itemNumber, 117);
  assert.equal(getAssetById('kit10_121_night_drop_vault_chute').itemNumber, 121);
  assert.equal(getAssetById('kit10_122_walkin_safe_deposit_vault').itemNumber, 122);
  assert.equal(getAssetById('kit10_123_bank_alarm_system').itemNumber, 123);
  assert.equal(getAssetById('kit2_53_dome_security_camera').itemNumber, 53);
  assert.equal(getAssetById('kit2_54_bullet_security_camera').itemNumber, 54);
  assert.equal(getAssetById('kit2_55_alarm_keypad').itemNumber, 55);
  assert.equal(getAssetById('kit5_49_pistol_wall_rack').itemNumber, 49);
  assert.equal(getAssetById('kit5_52_body_armor_mannequin').itemNumber, 52);
  assert.equal(getAssetById('kit5_56_gaming_console_bundle').itemNumber, 56);
  assert.equal(getAssetById('kit5_57_gaming_pc_tower').itemNumber, 57);
  assert.equal(getAssetById('kit5_61_electronics_pawn_shelf').itemNumber, 61);
  assert.equal(getAssetById('kit5_62_tools_pawn_shelf').itemNumber, 62);
  assert.equal(getAssetById('kit5_63_music_street_pawn_shelf').itemNumber, 63);
  assert.equal(getAssetById('kit6_30_amber_prescription_vial').itemNumber, 30);
  assert.equal(getAssetById('kit6_43_narcotics_time_lock_safe').itemNumber, 43);
  assert.equal(getAssetById('kit6_48_codeine_syrup_crate_tote').itemNumber, 48);
  assert.equal(getAssetById('kit9_64_executive_office_desk').itemNumber, 64);
  assert.equal(getAssetById('kit9_69_cash_drop_depository_safe').itemNumber, 69);
  assert.equal(getAssetById('kit9_72_office_lounge_sofa').itemNumber, 72);
  assert.equal(getAssetById('kit9_73_l_shaped_manager_desk').itemNumber, 73);
  assert.equal(getAssetById('kit9_81_bill_counter_station').itemNumber, 81);
  assert.equal(getAssetById('kit9_88_wall_server_network_rack').itemNumber, 88);
  assert.equal(getAssetById('kit9_99_snack_beverage_vending').itemNumber, 99);
  assert.equal(getAssetById('kit9_105_backroom_utility_cart').itemNumber, 105);

  const def = createDefaultDetroitOptions();
  assert.equal(def.selectedKit, 'kit1');
  assert.equal(def.selectedAsset, 'kit1_01_dispensary_counter_case');
});

test('all 42 Kit 9 back-office and backroom builders generate valid grounded meshes', () => {
  const sharedMat = new THREE.MeshStandardMaterial();
  const mockMats = new Proxy(
    {},
    {
      get: (_target, prop) => {
        if (prop === 'setWireframe' || prop === 'dispose') return () => {};
        return sharedMat;
      },
    },
  ) as DetroitMaterials;

  const opts = createDefaultDetroitOptions();
  opts.selectedKit = 'kit9';
  opts.showReferenceContext = true;
  opts.switchesActive = true;

  for (const def of getAssetsByKit('kit9')) {
    const built = buildKit9Asset(def.id, mockMats, opts);
    assert.ok(built.metrics.triangleCount > 100, `${def.id} triangles (${built.metrics.triangleCount})`);
    assert.ok(built.metrics.partCount >= 2, `${def.id} parts (${built.metrics.partCount})`);
    const box = new THREE.Box3().setFromObject(built.root);
    assert.ok(
      box.min.y >= -0.015 && box.min.y <= 0.025,
      `${def.id} grounded at floor (min.y=${box.min.y.toFixed(4)})`,
    );
    built.dispose();
  }
  sharedMat.dispose();
});

test('Pawn shop shelves #62/#63 contain no boombox/subwoofer stereos and all Kit 6 Pharmacy assets build grounded meshes', () => {
  const sharedMat = new THREE.MeshStandardMaterial();
  const mockMats = new Proxy(
    {},
    {
      get: (_target, prop) => {
        if (prop === 'setWireframe' || prop === 'dispose') return () => {};
        return sharedMat;
      },
    },
  ) as DetroitMaterials;

  const opts = createDefaultDetroitOptions();
  opts.showReferenceContext = true;
  opts.switchesActive = true;

  for (const id of ['kit5_62_tools_pawn_shelf', 'kit5_63_music_street_pawn_shelf'] as const) {
    const built = buildKit5Asset(id, mockMats, opts);
    const names = built.metrics.nodes.map((n) => n.name.toLowerCase());
    assert.ok(!names.some((n) => n.includes('boombox') || n.includes('subwoofer')), `${id} must not include stereos`);
    assert.ok(built.metrics.triangleCount > 2000, `${id} rich geometry (${built.metrics.triangleCount})`);
    const box = new THREE.Box3().setFromObject(built.root);
    assert.ok(box.min.y >= -0.015 && box.min.y <= 0.025, `${id} grounded (min.y=${box.min.y.toFixed(4)})`);
    built.dispose();
  }

  for (const def of getAssetsByKit('kit6')) {
    const built = buildKit6Asset(def.id, mockMats, opts);
    assert.ok(built.metrics.triangleCount > 100, `${def.id} triangles (${built.metrics.triangleCount})`);
    assert.ok(built.metrics.partCount >= 2, `${def.id} parts (${built.metrics.partCount})`);
    const box = new THREE.Box3().setFromObject(built.root);
    assert.ok(
      box.min.y >= -0.015 && box.min.y <= 0.025,
      `${def.id} grounded at floor (min.y=${box.min.y.toFixed(4)})`,
    );
    built.dispose();
  }

  // Verify #106 Drive-Thru Drawer sliding tray + hinged guard open state
  const closed106 = buildKit6Asset('kit6_106_rx_drive_thru_drawer', mockMats, { ...opts, doorOpen: false });
  const open106 = buildKit6Asset('kit6_106_rx_drive_thru_drawer', mockMats, { ...opts, doorOpen: true });
  const closedDrawerSpec = closed106.hingedParts.find((h) => h.group.name === 'Sliding_Deal_Drawer_Hinge');
  const openDrawerSpec = open106.hingedParts.find((h) => h.group.name === 'Sliding_Deal_Drawer_Hinge');
  const openGuardSpec = open106.hingedParts.find((h) => h.group.name === 'DealDrawer_ClearGuard_Hinge');
  assert.ok(closedDrawerSpec?.openSlideOffset && closedDrawerSpec.openSlideOffset.z >= 0.20, '#106 drawer slides >= 20cm');
  assert.ok(openDrawerSpec && closedDrawerSpec, '#106 drawer hinged part exists');
  assert.ok(openDrawerSpec.group.position.z > closedDrawerSpec.group.position.z + 0.18, '#106 open drawer advances in +Z');
  assert.ok(openGuardSpec && openGuardSpec.group.rotation.x < -0.4, '#106 clear guard pivots open');
  closed106.dispose();
  open106.dispose();
  sharedMat.dispose();
});

test('all 14 Kit 10 Modern Chase Bank builders generate grounded meshes and working heist interactions', () => {
  const sharedMat = new THREE.MeshStandardMaterial();
  const mockMats = new Proxy(
    {},
    {
      get: (_target, prop) => {
        if (prop === 'setWireframe' || prop === 'dispose') return () => {};
        return sharedMat;
      },
    },
  ) as DetroitMaterials;

  const opts = createDefaultDetroitOptions();
  opts.selectedKit = 'kit10';
  opts.showReferenceContext = true;
  opts.switchesActive = true;

  for (const def of getAssetsByKit('kit10')) {
    const built = buildKit10Asset(def.id, mockMats, opts);
    assert.ok(built.metrics.triangleCount > 200, `${def.id} triangles (${built.metrics.triangleCount})`);
    assert.ok(built.metrics.partCount >= 3, `${def.id} parts (${built.metrics.partCount})`);
    const box = new THREE.Box3().setFromObject(built.root);
    assert.ok(
      box.min.y >= -0.015 && box.min.y <= 0.025,
      `${def.id} grounded at floor (min.y=${box.min.y.toFixed(4)})`,
    );
    built.dispose();
  }

  // Verify #110 sliding teller drawer
  const closed110 = buildKit10Asset('kit10_110_chase_teller_pod_station', mockMats, { ...opts, doorOpen: false });
  const open110 = buildKit10Asset('kit10_110_chase_teller_pod_station', mockMats, { ...opts, doorOpen: true });
  const c110Drawer = closed110.hingedParts.find((h) => h.group.name === 'Teller_CashDrawer_Hinge');
  const o110Drawer = open110.hingedParts.find((h) => h.group.name === 'Teller_CashDrawer_Hinge');
  assert.ok(c110Drawer && o110Drawer && o110Drawer.group.position.z < c110Drawer.group.position.z - 0.15, '#110 drawer slides toward teller (-Z)');
  closed110.dispose();
  open110.dispose();

  // Verify #111 vault door swing
  const open111 = buildKit10Asset('kit10_111_bank_vault_main_door', mockMats, { ...opts, doorOpen: true });
  const vaultDoor = open111.hingedParts.find((h) => h.group.name === 'Vault_Main_Door_Hinge');
  assert.ok(vaultDoor && Math.abs(vaultDoor.group.rotation.y) > 1.0, '#111 vault door swings open');
  open111.dispose();

  // Verify #112 ATM lower safe door opens
  const open112 = buildKit10Asset('kit10_112_cobalt_atm_lobby_kiosk', mockMats, { ...opts, doorOpen: true });
  const atmDoor = open112.hingedParts.find((h) => h.group.name === 'ATM_Vault_Door_Hinge');
  assert.ok(atmDoor && Math.abs(atmDoor.group.rotation.y) > 1.0, '#112 ATM vault door swings open');
  open112.dispose();

  // Verify #113 safe deposit locker door + sliding bond tray
  const closed113 = buildKit10Asset('kit10_113_safe_deposit_box_wall', mockMats, { ...opts, doorOpen: false });
  const open113 = buildKit10Asset('kit10_113_safe_deposit_box_wall', mockMats, { ...opts, doorOpen: true });
  const boxDoor = open113.hingedParts.find((h) => h.group.name === 'SafeDeposit_Door114_Hinge');
  const cTray = closed113.hingedParts.find((h) => h.group.name === 'SafeDeposit_BondBox_Loot');
  const oTray = open113.hingedParts.find((h) => h.group.name === 'SafeDeposit_BondBox_Loot');
  assert.ok(boxDoor && Math.abs(boxDoor.group.rotation.y) > 1.0, '#113 locker door #114 swings open');
  assert.ok(cTray && oTray && oTray.group.position.z > cTray.group.position.z + 0.15, '#113 bond tray slides out');
  closed113.dispose();
  open113.dispose();

  // Verify #114 TCR cassette, #117 bullion cart twin doors, #121 night drop drum
  const closed114 = buildKit10Asset('kit10_114_teller_cash_recycler_tcr', mockMats, { ...opts, doorOpen: false });
  const open114 = buildKit10Asset('kit10_114_teller_cash_recycler_tcr', mockMats, { ...opts, doorOpen: true });
  const c114 = closed114.hingedParts.find((h) => h.group.name === 'TCR_Cassette_Drawer_Hinge');
  const o114 = open114.hingedParts.find((h) => h.group.name === 'TCR_Cassette_Drawer_Hinge');
  assert.ok(c114 && o114 && o114.group.position.z > c114.group.position.z + 0.15, '#114 TCR cassette extends');
  closed114.dispose();
  open114.dispose();

  const open117 = buildKit10Asset('kit10_117_vault_bullion_cash_cart', mockMats, { ...opts, doorOpen: true });
  assert.equal(open117.hingedParts.length, 2, '#117 has twin cage doors');
  assert.ok(Math.abs(open117.hingedParts[0].group.rotation.y) > 1.0 && Math.abs(open117.hingedParts[1].group.rotation.y) > 1.0);
  open117.dispose();

  const open121 = buildKit10Asset('kit10_121_night_drop_vault_chute', mockMats, { ...opts, doorOpen: true });
  const drum = open121.hingedParts.find((h) => h.group.name === 'NightDrop_Hopper_Hinge');
  assert.ok(drum && Math.abs(drum.group.rotation.x) > 0.5, '#121 night drop drum tilts open');
  open121.dispose();

  // Verify #122 walk-in safe-deposit vault room: 5 hinged doors swing + 5 personal belongings trays slide out
  const closed122 = buildKit10Asset('kit10_122_walkin_safe_deposit_vault', mockMats, { ...opts, doorOpen: false });
  const open122 = buildKit10Asset('kit10_122_walkin_safe_deposit_vault', mockMats, { ...opts, doorOpen: true });
  assert.equal(open122.hingedParts.length, 10, '#122 has 5 hinged doors + 5 sliding trays');
  for (let i = 1; i <= 5; i++) {
    const d = open122.hingedParts.find((h) => h.group.name === `VaultBoxDoor_${i}_Hinge`);
    const ct = closed122.hingedParts.find((h) => h.group.name === `VaultBoxTray_${i}_Loot`);
    const ot = open122.hingedParts.find((h) => h.group.name === `VaultBoxTray_${i}_Loot`);
    assert.ok(d && Math.abs(d.group.rotation.y) > 1.0, `#122 door ${i} swings open`);
    assert.ok(ct && ot && ot.group.position.distanceTo(ct.group.position) > 0.20, `#122 tray ${i} slides into walk-in alcove`);
  }
  closed122.dispose();
  open122.dispose();

  // Verify #123 Chase Bank Alarm Siren & Strobe Suite: 6 standalone grounded props & openable covers
  const closed123 = buildKit10Asset('kit10_123_bank_alarm_system', mockMats, { ...opts, doorOpen: false });
  const open123 = buildKit10Asset('kit10_123_bank_alarm_system', mockMats, { ...opts, doorOpen: true });
  assert.equal(closed123.root.children.length, 6, '#123 contains 6 independently placeable alarm/strobe props');
  assert.equal(closed123.explodableParts.length, 6, '#123 explodes all 6 individual props cleanly');
  for (const child of closed123.root.children) {
    const childBox = new THREE.Box3().setFromObject(child);
    assert.ok(
      childBox.min.y >= -0.015 && childBox.min.y <= 0.025,
      `#123 child ${child.name} independently grounded at floor (min.y=${childBox.min.y.toFixed(4)})`,
    );
  }
  const sirenDoor = open123.hingedParts.find((h) => h.group.name === 'Siren_TamperCover_Hinge');
  const hubDoor = open123.hingedParts.find((h) => h.group.name === 'AlarmHub_Door_Hinge');
  assert.ok(sirenDoor && Math.abs(sirenDoor.group.rotation.y) > 1.0, '#123 exterior siren tamper cover swings open');
  assert.ok(hubDoor && Math.abs(hubDoor.group.rotation.y) > 1.0, '#123 armored alarm hub door swings open');
  closed123.dispose();
  open123.dispose();

  // Verify all 6 standalone Kit 10 alarm prop builders directly
  const standaloneAlarmProps = [
    buildExteriorArmoredSirenProp(mockMats, opts),
    buildInteriorPiezoSirenProp(mockMats, opts),
    buildRedStrobeBeaconProp(mockMats, opts),
    buildCobaltStrobeBeaconProp(mockMats, opts),
    buildWallHornStrobeComboProp(mockMats, opts),
    buildArmoredAlarmControlHubProp(mockMats, opts),
  ];
  for (const prop of standaloneAlarmProps) {
    const pBox = new THREE.Box3().setFromObject(prop);
    assert.ok(
      pBox.min.y >= -0.015 && pBox.min.y <= 0.025,
      `Standalone ${prop.name} grounded at y=0 (min.y=${pBox.min.y.toFixed(4)})`,
    );
    let meshCount = 0;
    prop.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        meshCount++;
        o.geometry.dispose();
      }
    });
    assert.ok(meshCount >= 5, `Standalone ${prop.name} has rich multi-part geometry (${meshCount} meshes)`);
  }

  sharedMat.dispose();
});

test('all 10 Kit 11 Western Stage Heritage Bank builders generate grounded meshes and distinct brand interactions', () => {
  const sharedMat = new THREE.MeshStandardMaterial();
  const mockMats = new Proxy(
    {},
    {
      get: (_target, prop) => {
        if (prop === 'setWireframe' || prop === 'dispose') return () => {};
        return sharedMat;
      },
    },
  ) as DetroitMaterials;

  const opts = createDefaultDetroitOptions();
  opts.selectedKit = 'kit11';
  opts.showReferenceContext = true;
  opts.switchesActive = true;

  for (const def of getAssetsByKit('kit11')) {
    const built = buildKit11Asset(def.id, mockMats, opts);
    assert.ok(built.metrics.triangleCount > 200, `${def.id} triangles (${built.metrics.triangleCount})`);
    assert.ok(built.metrics.partCount >= 3, `${def.id} parts (${built.metrics.partCount})`);
    const box = new THREE.Box3().setFromObject(built.root);
    assert.ok(
      box.min.y >= -0.015 && box.min.y <= 0.025,
      `${def.id} grounded at floor (min.y=${box.min.y.toFixed(4)})`,
    );
    built.dispose();
  }

  // Verify #124 Twin teller drawers slide open
  const closed124 = buildKit11Asset('kit11_124_western_twin_teller_counter', mockMats, { ...opts, doorOpen: false });
  const open124 = buildKit11Asset('kit11_124_western_twin_teller_counter', mockMats, { ...opts, doorOpen: true });
  assert.equal(open124.hingedParts.length, 2, '#124 has cash & bait drawers');
  assert.ok(open124.hingedParts[0].group.position.z < closed124.hingedParts[0].group.position.z - 0.15);
  closed124.dispose();
  open124.dispose();

  // Verify #126 Coin Counter vault door swings & rotary sorter drum animates
  const open126 = buildKit11Asset('kit11_126_lobby_coin_counter_kiosk', mockMats, { ...opts, doorOpen: true });
  const coinDoor = open126.hingedParts.find((h) => h.group.name === 'CoinVault_Door_Hinge');
  assert.ok(coinDoor && Math.abs(coinDoor.group.rotation.y) > 1.0, '#126 coin vault door swings open');
  assert.ok(open126.animations.some((c) => c.name === 'CoinSorter_Drum_Spin_Loop'), '#126 sorter drum spins');
  open126.dispose();

  // Verify #127 Pneumatic Drive-Thru animates carrier pods vertically
  const dt127 = buildKit11Asset('kit11_127_pneumatic_drive_thru_terminal', mockMats, opts);
  const podClip = dt127.animations.find((c) => c.name === 'PneumaticPods_SendReceive_Loop');
  assert.ok(podClip && podClip.tracks.some((t) => t.name === 'Pneumatic_Pod_Lane1.position'), '#127 pod lane 1 animates');
  dt127.dispose();

  // Verify #129 Brass Vault Day Gate swings & deadbolt animates
  const open129 = buildKit11Asset('kit11_129_brass_vault_day_gate', mockMats, { ...opts, doorOpen: true });
  const dayGate = open129.hingedParts.find((h) => h.group.name === 'Vault_DayGate_Hinge');
  assert.ok(dayGate && Math.abs(dayGate.group.rotation.y) > 1.0, '#129 brass day gate swings open');
  assert.ok(open129.animations.some((c) => c.name === 'DayGate_Unbolt_Open'), '#129 unbolt animation present');
  open129.dispose();

  // Verify #133 CIT Armored Courier Locker twin doors
  const open133 = buildKit11Asset('kit11_133_cit_armored_courier_locker', mockMats, { ...opts, doorOpen: true });
  assert.equal(open133.hingedParts.length, 2, '#133 has upper & lower armored courier doors');
  assert.ok(Math.abs(open133.hingedParts[0].group.rotation.y) > 1.0 && Math.abs(open133.hingedParts[1].group.rotation.y) > 1.0);
  open133.dispose();

  sharedMat.dispose();
});

test('all 9 Kit 12 Metropolitan Trust Bank builders generate grounded meshes and distinct interactions', () => {
  const sharedMat = new THREE.MeshStandardMaterial();
  const mockMats = new Proxy(
    {},
    {
      get: (_target, prop) => {
        if (prop === 'setWireframe' || prop === 'dispose') return () => {};
        return sharedMat;
      },
    },
  ) as DetroitMaterials;

  const opts = createDefaultDetroitOptions();
  opts.selectedKit = 'kit12';
  opts.showReferenceContext = true;
  opts.switchesActive = true;

  for (const def of getAssetsByKit('kit12')) {
    const built = buildKit12Asset(def.id, mockMats, opts);
    assert.ok(built.metrics.triangleCount > 200, `${def.id} triangles (${built.metrics.triangleCount})`);
    assert.ok(built.metrics.partCount >= 3, `${def.id} parts (${built.metrics.partCount})`);
    const box = new THREE.Box3().setFromObject(built.root);
    assert.ok(
      box.min.y >= -0.015 && box.min.y <= 0.025,
      `${def.id} grounded at floor (min.y=${box.min.y.toFixed(4)})`,
    );
    built.dispose();
  }

  // Verify #134 Main Teller Desk drawers slide open
  const closed134 = buildKit12Asset('kit12_134_metro_main_teller_desk', mockMats, { ...opts, doorOpen: false });
  const open134 = buildKit12Asset('kit12_134_metro_main_teller_desk', mockMats, { ...opts, doorOpen: true });
  assert.equal(open134.hingedParts.length, 2, '#134 has cash & bait drawers');
  assert.ok(open134.hingedParts[0].group.position.z < closed134.hingedParts[0].group.position.z - 0.15);
  closed134.dispose();
  open134.dispose();

  // Verify #135 Security Gate twin motorized wings swing open in opposite directions & pulse loop present
  const open135 = buildKit12Asset('kit12_135_metro_security_gate', mockMats, { ...opts, doorOpen: true });
  assert.equal(open135.hingedParts.length, 2, '#135 has twin motorized gate wings');
  assert.ok(open135.hingedParts[0].group.rotation.y < -1.0 && open135.hingedParts[1].group.rotation.y > 1.0);
  assert.ok(open135.animations.some((c) => c.name === 'SecurityGate_Beacon_Pulse_Loop'));
  open135.dispose();

  // Verify #136 Lobby Queue Barrier ropes retract smoothly
  const closed136 = buildKit12Asset('kit12_136_metro_lobby_queue_barrier', mockMats, { ...opts, doorOpen: false });
  const open136 = buildKit12Asset('kit12_136_metro_lobby_queue_barrier', mockMats, { ...opts, doorOpen: true });
  const s1Closed = closed136.root.getObjectByName('MT_Barrier_Span_1');
  const s1Open = open136.root.getObjectByName('MT_Barrier_Span_1');
  assert.ok(s1Closed && s1Open && s1Open.scale.x < 0.2 && s1Closed.scale.x === 1);
  assert.ok(closed136.animations.some((c) => c.name === 'QueueBarriers_Open'));
  closed136.dispose();
  open136.dispose();

  // Verify #141 Vault Cage Gate unbolt sequence & spinning capstan wheel
  const open141 = buildKit12Asset('kit12_141_metro_armored_vault_cage_gate', mockMats, { ...opts, doorOpen: true });
  assert.ok(open141.hingedParts[0] && Math.abs(open141.hingedParts[0].group.rotation.y) > 1.0);
  assert.ok(open141.animations.some((c) => c.name === 'VaultGate_Unbolt_Open'));
  assert.ok(open141.animations.some((c) => c.name === 'VaultGate_Wheel_Spin_Loop'));
  open141.dispose();

  // Verify #142 Metropolitan Trust Security Camera active vs disabled tilt park & patrol animations
  const camActive = buildKit12Asset('kit12_142_metro_security_camera', mockMats, { ...opts, switchesActive: true });
  const camDisabled = buildKit12Asset('kit12_142_metro_security_camera', mockMats, { ...opts, switchesActive: false });
  const tiltActive = camActive.root.getObjectByName('MT_Camera_TiltOptics_Pivot');
  const tiltDisabled = camDisabled.root.getObjectByName('MT_Camera_TiltOptics_Pivot');
  assert.ok(tiltActive && tiltDisabled && tiltDisabled.rotation.x > tiltActive.rotation.x + 0.5, '#142 parks downward when disabled');
  assert.ok(camActive.animations.some((c) => c.name === 'MetroCam_Patrol_Loop'));
  assert.ok(camActive.animations.some((c) => c.name === 'MetroCam_360_Spin_Loop'));
  assert.ok(camActive.animations.some((c) => c.name === 'MetroCam_Disable_Park'));
  camActive.dispose();
  camDisabled.dispose();

  sharedMat.dispose();
});

test('all 130 Detroit catalog assets and 13 standalone props generate valid GLTF-ready AnimationClips', () => {
  const sharedMat = new THREE.MeshStandardMaterial();
  const mockMats = new Proxy(
    {},
    {
      get: (_target, prop) => {
        if (prop === 'setWireframe' || prop === 'dispose') return () => {};
        return sharedMat;
      },
    },
  ) as DetroitMaterials;

  const opts = createDefaultDetroitOptions();
  opts.showReferenceContext = true;
  opts.switchesActive = true;

  const assertValidClips = (label: string, built: ReturnType<typeof buildDetroitAsset>) => {
    assert.ok(built.animations.length >= 1, `${label} must emit >= 1 animation clip`);
    assert.ok(
      built.metrics.animationClips && built.metrics.animationClips.length === built.animations.length,
      `${label} metrics.animationClips synced`,
    );

    const nodeNames = new Set<string>();
    built.root.traverse((o) => {
      if (o.name) nodeNames.add(o.name);
    });

    for (const clip of built.animations) {
      assert.ok(clip.duration > 0, `${label}.${clip.name} positive duration`);
      assert.ok(clip.tracks.length >= 1, `${label}.${clip.name} tracks >= 1`);
      for (const track of clip.tracks) {
        const dotIdx = track.name.lastIndexOf('.');
        assert.ok(dotIdx > 0, `${label}.${clip.name} track has property dot: ${track.name}`);
        const target = track.name.slice(0, dotIdx);
        const prop = track.name.slice(dotIdx + 1);
        assert.ok(['position', 'quaternion', 'scale'].includes(prop), `TRS property only (${track.name})`);
        assert.ok(nodeNames.has(target), `${label}.${clip.name} target exists in hierarchy: ${target}`);
        for (let i = 0; i < track.values.length; i++) {
          assert.ok(Number.isFinite(track.values[i]), `Finite track value in ${label}.${clip.name}`);
        }
        if (prop === 'quaternion' && track.times.length >= 5) {
          for (let k = 1; k < track.times.length; k++) {
            const pIdx = (k - 1) * 4;
            const cIdx = k * 4;
            const dot =
              track.values[pIdx] * track.values[cIdx] +
              track.values[pIdx + 1] * track.values[cIdx + 1] +
              track.values[pIdx + 2] * track.values[cIdx + 2] +
              track.values[pIdx + 3] * track.values[cIdx + 3];
            assert.ok(dot >= -1e-5, `${label}.${clip.name} quaternion hemisphere continuity on ${target}`);
          }
        }
      }
    }
  };

  for (const def of DETROIT_ASSETS) {
    const built = buildDetroitAsset(def.id, mockMats, { ...opts, selectedKit: def.kitId, selectedAsset: def.id });
    assertValidClips(def.id, built);
    built.dispose();
  }

  // Spot check iconic animations
  const vault = buildDetroitAsset('kit10_111_bank_vault_main_door', mockMats, opts);
  assert.ok(vault.animations.some((c) => c.name === 'Vault_Unlock_Open'));
  assert.ok(vault.animations.some((c) => c.name === 'CapstanWheel_Spin_Loop'));
  const unlockClip = vault.animations.find((c) => c.name === 'Vault_Unlock_Open')!;
  assert.ok(unlockClip.tracks.some((t) => t.name === 'Vault_CapstanWheel_Pivot.quaternion'));
  assert.ok(unlockClip.tracks.some((t) => t.name === 'VaultDoor_CenterGear.quaternion'));
  assert.ok(unlockClip.tracks.some((t) => t.name === 'Vault_Deadbolts_Right.position'));
  assert.ok(unlockClip.tracks.some((t) => t.name === 'Vault_Main_Door_Hinge.quaternion'));
  vault.dispose();

  const stanchions = buildDetroitAsset('kit10_119_retractable_queue_stanchions', mockMats, opts);
  const retractClip = stanchions.animations.find((c) => c.name === 'Belts_Retract_Open');
  assert.ok(retractClip && retractClip.tracks.some((t) => t.name === 'QueueBelt_ReelAnchor_1.scale'));
  stanchions.dispose();

  // All 13 standalone props
  const propIds = [
    'deli_jar_kush',
    'deli_jar_gelato',
    'deli_jar_runtz',
    'pistol_tactical',
    'body_armor',
    'frag_grenade',
    'flashbang_grenade',
    'alarm_exterior_siren',
    'alarm_interior_piezo_siren',
    'alarm_red_strobe_beacon',
    'alarm_cobalt_strobe_beacon',
    'alarm_wall_horn_strobe',
    'alarm_control_hub',
  ] as const;

  for (const pid of propIds) {
    const root = new THREE.Group();
    const hp: HingedPartSpec[] = [];
    const hs = new Set<THREE.Object3D>();
    if (pid.startsWith('deli_jar_')) {
      root.name = `Kit1_Prop_${pid}`;
      root.add(buildCannabisJarProp(mockMats, 'Deli_Weed_Jar', 0.165, 0.052, 0));
    } else if (pid === 'body_armor') {
      root.name = 'Kit1_Prop_BodyArmor_Carrier';
      root.add(buildBodyArmorProp(mockMats, 'Body_Armor_Carrier', 1.0));
    } else if (pid === 'frag_grenade' || pid === 'flashbang_grenade') {
      root.name = `Kit1_Prop_${pid}`;
      root.add(buildGrenadeProp(mockMats, `Tactical_${pid}`, pid === 'frag_grenade' ? 'frag' : 'flashbang'));
    } else if (pid === 'alarm_exterior_siren') {
      root.name = 'Kit10_Prop_Exterior_Armored_Siren';
      root.add(buildExteriorArmoredSirenProp(mockMats, opts, hp, hs));
    } else if (pid === 'alarm_interior_piezo_siren') {
      root.name = 'Kit10_Prop_Interior_Piezo_Siren';
      root.add(buildInteriorPiezoSirenProp(mockMats, opts));
    } else if (pid === 'alarm_red_strobe_beacon') {
      root.name = 'Kit10_Prop_Red_Strobe_Beacon';
      root.add(buildRedStrobeBeaconProp(mockMats, opts));
    } else if (pid === 'alarm_cobalt_strobe_beacon') {
      root.name = 'Kit10_Prop_Cobalt_Strobe_Beacon';
      root.add(buildCobaltStrobeBeaconProp(mockMats, opts));
    } else if (pid === 'alarm_wall_horn_strobe') {
      root.name = 'Kit10_Prop_Wall_HornStrobe_Combo';
      root.add(buildWallHornStrobeComboProp(mockMats, opts));
    } else if (pid === 'alarm_control_hub') {
      root.name = 'Kit10_Prop_Armored_Alarm_ControlHub';
      root.add(buildArmoredAlarmControlHubProp(mockMats, opts, hp, hs));
    } else {
      root.name = 'Kit1_Prop_CompactPistol_Tactical';
      root.add(buildCompactPistolProp(mockMats, 'Compact_Pistol', 'tactical'));
    }
    const builtProp = finalizeBuiltDetroitAsset(pid, root, hp, [], hs);
    assertValidClips(pid, builtProp);
    builtProp.dispose();
  }

  sharedMat.dispose();
});


