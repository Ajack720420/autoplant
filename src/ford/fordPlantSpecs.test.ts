import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFordPlantLightAnchors,
  createDefaultFordOptions,
  FORD_CAMERA_PRESETS,
  FORD_DIMS,
  getFordCameraPresetById,
} from './fordPlantSpecs';
import {
  buildFordPlantUnityBakedLightScript,
  buildFordPlantUnityManifest,
} from './exportFordPlantUnity';

test('FORD_DIMS preserves 2.5x Rouge Dearborn hall proportions and landmarks', () => {
  assert.equal(FORD_DIMS.scaleFactor, 2.5);
  assert.equal(FORD_DIMS.width, 110.0);
  assert.equal(FORD_DIMS.depth, 110.0);
  assert.ok(FORD_DIMS.sawtoothPeakY > FORD_DIMS.eaveY);
  assert.ok(FORD_DIMS.smokestackTopY >= 40.0);
  assert.ok(FORD_DIMS.line1X < 0 && FORD_DIMS.line2X > 0);
  assert.ok(FORD_DIMS.qualityTunnelStartZ < FORD_DIMS.qualityTunnelEndZ);
});

test('FORD_CAMERA_PRESETS includes all 7 distinct exterior and interior factory views', () => {
  assert.equal(FORD_CAMERA_PRESETS.length, 7);
  const ids = new Set(FORD_CAMERA_PRESETS.map((c) => c.id));
  assert.equal(ids.size, 7);
  assert.equal(getFordCameraPresetById('exterior_miller').id, 'exterior_miller');
  assert.equal(getFordCameraPresetById('cutaway_aerial').suggestedRoofCutaway, true);
  assert.equal(getFordCameraPresetById('cutaway_aerial').suggestedFrontCutaway, true);
});

test('buildFordPlantLightAnchors scales intensities and spans all factory zones across dual lines', () => {
  const baseAnchors = buildFordPlantLightAnchors({ highBayIntensity: 1.0 });
  const boostedAnchors = buildFordPlantLightAnchors({ highBayIntensity: 1.5 });
  assert.ok(baseAnchors.length >= 44);
  assert.equal(baseAnchors.length, boostedAnchors.length);

  const zones = new Set(baseAnchors.map((a) => a.zone));
  assert.ok(zones.has('Final_Assembly_Line'));
  assert.ok(zones.has('Quality_Light_Tunnel'));
  assert.ok(zones.has('Robotics_Glass_Cell'));
  assert.ok(zones.has('Powerhouse_Stacks'));
  assert.ok(boostedAnchors[0].intensity > baseAnchors[0].intensity);
});

test('Unity 6 export script and manifest reference 2.5x FordRouge assets cleanly', () => {
  const opts = createDefaultFordOptions();
  const manifest = buildFordPlantUnityManifest(opts, null);
  assert.equal(manifest.facility, 'Ford Rouge Complex / Dearborn Assembly Plant — Final Chassis & Trim Hall');
  assert.ok(Number(manifest.bakedLightAnchorsCount) >= 44);

  const cs = buildFordPlantUnityBakedLightScript();
  assert.ok(cs.includes('FordRougeUnityBakedLightSetup'));
  assert.ok(cs.includes('FordRouge_Dearborn_LightAnchors'));
  assert.ok(cs.includes('generateSecondaryUV = true'));
});
