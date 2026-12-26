import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildFillmoreLightAnchors,
  createDefaultVenueOptions,
  FILLMORE_DIMS,
  getCameraPresetById,
  VENUE_CAMERA_PRESETS,
} from './fillmoreSpecs';
import {
  buildFillmoreUnityBakedLightScript,
  buildFillmoreUnityGuideText,
  buildFillmoreUnityManifest,
} from './exportFillmoreUnity';

test('Fillmore Detroit architectural dimensions maintain valid spatial ordering & clearances', () => {
  // Z-axis progression from Woodward Ave front facade to backstage rear wall
  assert.ok(FILLMORE_DIMS.frontFacadeZ > FILLMORE_DIMS.vestibuleBackZ);
  assert.ok(FILLMORE_DIMS.vestibuleBackZ > FILLMORE_DIMS.lobbyBackZ);
  assert.ok(FILLMORE_DIMS.lobbyBackZ > FILLMORE_DIMS.balconyFrontEdgeZ);
  assert.ok(FILLMORE_DIMS.balconyFrontEdgeZ > FILLMORE_DIMS.auditoriumStageEdgeZ);
  assert.ok(FILLMORE_DIMS.auditoriumStageEdgeZ > FILLMORE_DIMS.prosceniumZ);
  assert.ok(FILLMORE_DIMS.prosceniumZ > FILLMORE_DIMS.stageBackWallZ);
  assert.ok(FILLMORE_DIMS.stageBackWallZ > FILLMORE_DIMS.rearWallZ);

  // Y-axis elevations and headroom clearances
  assert.ok(FILLMORE_DIMS.mezzanineFloorY - FILLMORE_DIMS.lobbyFloorY >= 4.0, 'Lobby ceiling clearance >= 4m');
  assert.ok(FILLMORE_DIMS.balconyBaseY - FILLMORE_DIMS.auditoriumRearTierY >= 3.8, 'Under-balcony headroom >= 3.8m');
  assert.ok(FILLMORE_DIMS.auditoriumCeilingY - FILLMORE_DIMS.balconyTopRiserY >= 5.0, 'Upper balcony headroom >= 5m');
  assert.ok(FILLMORE_DIMS.stagehouseRoofY > FILLMORE_DIMS.facadeParapetY, 'Fly tower taller than street parapet');
  assert.equal(FILLMORE_DIMS.width, FILLMORE_DIMS.halfWidth * 2);
  assert.equal(FILLMORE_DIMS.totalDepth, FILLMORE_DIMS.frontFacadeZ - FILLMORE_DIMS.rearWallZ);
});

test('All 7 Fillmore camera presets resolve cleanly and look at valid targets', () => {
  assert.equal(VENUE_CAMERA_PRESETS.length, 7);
  for (const preset of VENUE_CAMERA_PRESETS) {
    const resolved = getCameraPresetById(preset.id);
    assert.equal(resolved.id, preset.id);
    assert.ok(preset.fov >= 35 && preset.fov <= 65, `FOV sane for ${preset.id}`);
    assert.ok(preset.position[1] > 0.5, `Camera above ground for ${preset.id}`);
  }
});

test('Unity 6 baked light anchors sit within valid venue bounds and have valid intensity/range', () => {
  const opts = createDefaultVenueOptions();
  const anchors = buildFillmoreLightAnchors(opts);

  assert.ok(anchors.length >= 25, `Expected at least 25 baked light anchors, got ${anchors.length}`);

  const ids = new Set<string>();
  const zones = new Set<string>();

  for (const a of anchors) {
    assert.ok(!ids.has(a.id), `Duplicate light anchor id: ${a.id}`);
    ids.add(a.id);
    zones.add(a.zone);

    const [x, y, z] = a.position;
    assert.ok(Math.abs(x) <= FILLMORE_DIMS.halfWidth + 2, `X out of bounds for ${a.id}`);
    assert.ok(y >= 0.5 && y <= FILLMORE_DIMS.stagehouseRoofY, `Y out of bounds for ${a.id}`);
    assert.ok(
      z >= FILLMORE_DIMS.rearWallZ - 1 && z <= FILLMORE_DIMS.frontFacadeZ + FILLMORE_DIMS.marqueeProjectionZ + 1,
      `Z out of bounds for ${a.id}: ${z}`,
    );
    assert.ok(a.intensity > 0 && a.range >= 5, `Invalid light parameters for ${a.id}`);
    assert.match(a.colorHex, /^#[0-9a-fA-F]{6}$/, `Valid hex color for ${a.id}`);
  }

  assert.ok(zones.has('Exterior_Marquee'));
  assert.ok(zones.has('Grand_Lobby'));
  assert.ok(zones.has('Auditorium_Main'));
  assert.ok(zones.has('Balcony'));
  assert.ok(zones.has('Stage_Rig'));
  assert.ok(zones.has('Backstage'));
});

test('Unity 6 C# Baked Lighting script & manifest include required Lightmap UV2 and GI automation', () => {
  const script = buildFillmoreUnityBakedLightScript();
  assert.ok(script.includes('generateSecondaryUV = true'), 'Enables Lightmap UV2 generation');
  assert.ok(script.includes('StaticEditorFlags.ContributeGI'), 'Marks Static meshes ContributeGI');
  assert.ok(script.includes('MaterialGlobalIlluminationFlags.BakedEmissive'), 'Enables BakedEmissive GI');
  assert.ok(script.includes('MeshCollider'), 'Adds walkable MeshColliders');
  assert.ok(script.includes('FillmoreDetroit_LightAnchors'), 'Loads light anchors JSON');
  assert.ok(script.includes('ReflectionProbeMode.Baked'), 'Spawns Baked Reflection Probes');

  const guide = buildFillmoreUnityGuideText();
  assert.ok(guide.includes('Progressive GPU Lightmapper'));
  assert.ok(guide.includes('FillmoreDetroit_Interior_Level.glb'));

  const manifest = buildFillmoreUnityManifest(createDefaultVenueOptions());
  assert.equal(manifest.venue, 'The Fillmore Detroit');
  assert.ok(Number(manifest.bakedLightAnchorsCount) >= 25);
});
