import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildOaklandJailLightAnchors,
  createDefaultJailOptions,
  getJailCameraPresetById,
  JAIL_CAMERA_PRESETS,
  JAIL_DIMS,
} from './oaklandJailSpecs';
import {
  buildOaklandJailUnityBakedLightScript,
  buildOaklandJailUnityGuideText,
  buildOaklandJailUnityManifest,
} from './exportOaklandJailUnity';

test('Oakland County Jail 1st Floor spatial dimensions maintain valid zone ordering & clearances', () => {
  assert.equal(JAIL_DIMS.width, JAIL_DIMS.halfWidth * 2);
  assert.equal(JAIL_DIMS.depth, JAIL_DIMS.halfDepth * 2);

  // South-to-North progression: Holding Cells (South) -> Booking Hall -> Check-In Desk -> Control Booth (North)
  assert.ok(JAIL_DIMS.southWallZ > JAIL_DIMS.southCellLineZ);
  assert.ok(JAIL_DIMS.southCellLineZ > JAIL_DIMS.bookingCounterZ);
  assert.ok(JAIL_DIMS.bookingCounterZ > JAIL_DIMS.northWallZ);

  // West-to-East zones: Clothing/Bathroom | Booking Hall | East Side Sally Port Entrance
  assert.ok(JAIL_DIMS.westWallX < JAIL_DIMS.westWingDividerX);
  assert.ok(JAIL_DIMS.westWingDividerX < JAIL_DIMS.sallyPortWestX);
  assert.ok(JAIL_DIMS.sallyPortWestX < JAIL_DIMS.eastWallX);

  // Ceiling headroom & parapet ordering
  assert.ok(JAIL_DIMS.ceilingY >= 3.2, 'Institutional ceiling >= 3.2m');
  assert.ok(JAIL_DIMS.parapetY > JAIL_DIMS.roofSlabY);
});

test('All 7 Oakland County Jail camera presets resolve cleanly', () => {
  assert.equal(JAIL_CAMERA_PRESETS.length, 7);
  for (const preset of JAIL_CAMERA_PRESETS) {
    const resolved = getJailCameraPresetById(preset.id);
    assert.equal(resolved.id, preset.id);
    assert.ok(preset.fov >= 40 && preset.fov <= 68);
    assert.ok(preset.position[1] > 1.0, `Camera height valid for ${preset.id}`);
  }
});

test('Unity 6 baked light anchors cover all 7 1st-floor zones and stay within bounds', () => {
  const anchors = buildOaklandJailLightAnchors(createDefaultJailOptions());
  assert.ok(anchors.length >= 28, `Expected >= 28 baked light anchors, got ${anchors.length}`);

  const ids = new Set<string>();
  const zones = new Set<string>();
  for (const a of anchors) {
    assert.ok(!ids.has(a.id), `Duplicate anchor ID ${a.id}`);
    ids.add(a.id);
    zones.add(a.zone);

    const [x, y, z] = a.position;
    assert.ok(Math.abs(x) <= JAIL_DIMS.halfWidth + 1.5, `X out of bounds for ${a.id}`);
    assert.ok(y > 0.5 && y <= JAIL_DIMS.parapetY, `Y out of bounds for ${a.id}`);
    assert.ok(z >= JAIL_DIMS.northWallZ - 1 && z <= JAIL_DIMS.southWallZ + 2, `Z out of bounds for ${a.id}`);
    assert.ok(a.intensity > 0 && a.range >= 5);
    assert.match(a.colorHex, /^#[0-9a-fA-F]{6}$/);
  }

  assert.ok(zones.has('SallyPort_Entry'));
  assert.ok(zones.has('Main_Booking_Hall'));
  assert.ok(zones.has('Holding_Cells'));
  assert.ok(zones.has('Control_Booth'));
  assert.ok(zones.has('Clothing_Property'));
  assert.ok(zones.has('Intake_Bathroom'));
  assert.ok(zones.has('Mugshot_Livescan'));
});

test('Unity 6 C# Baked Lighting script & manifest include Lightmap UV2, ContributeGI, and Reflection Probes', () => {
  const script = buildOaklandJailUnityBakedLightScript();
  assert.ok(script.includes('generateSecondaryUV = true'));
  assert.ok(script.includes('StaticEditorFlags.ContributeGI'));
  assert.ok(script.includes('MaterialGlobalIlluminationFlags.BakedEmissive'));
  assert.ok(script.includes('MeshCollider'));
  assert.ok(script.includes('OaklandCountyJail_1F_LightAnchors'));
  assert.ok(script.includes('ReflectionProbeMode.Baked'));

  const guide = buildOaklandJailUnityGuideText();
  assert.ok(guide.includes('1201 N. Telegraph Rd'));
  assert.ok(guide.includes('OaklandCountyJail_1F_Interior_Level.glb'));

  const manifest = buildOaklandJailUnityManifest(createDefaultJailOptions());
  assert.equal(manifest.address, '1201 N. Telegraph Rd., Pontiac, MI 48341 (Est. 1973)');
  assert.ok(Number(manifest.bakedLightAnchorsCount) >= 28);
});
