import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FORD_METAL_WEATHERING_PROFILES,
  getFordMetalWeatheringProfile,
  isValidMetalWeatheringProfile,
  listFordMetallicMaterialKeys,
} from './fordMetalWeathering';

test('FORD_METAL_WEATHERING_PROFILES covers all 22 metallic interior surfaces with valid PBR bounds', () => {
  const keys = listFordMetallicMaterialKeys();
  assert.equal(keys.length, 22);

  for (const key of keys) {
    const profile = getFordMetalWeatheringProfile(key);
    assert.equal(isValidMetalWeatheringProfile(profile), true, `Invalid profile for ${key}`);
    assert.equal(profile.interiorOnly, true, `${key} should be scoped to interior metal weathering`);
    assert.ok(profile.edgeWear > 0.3, `${key} should show edge/corner wear`);
    assert.ok(profile.microScratch > 0.4, `${key} should include micro-scratches`);
    assert.ok(profile.dustAccumulation > 0.25, `${key} should include dust accumulation`);
    assert.ok(profile.rustWear > 0.1, `${key} should include rust/oxidation wear`);
  }
});

test('Weathering profiles preserve realistic material hierarchy (heavy steel vs precision chrome & copper patina)', () => {
  const steel = FORD_METAL_WEATHERING_PROFILES.structural_steel;
  const skillet = FORD_METAL_WEATHERING_PROFILES.skillet_steel_deck;
  const chrome = FORD_METAL_WEATHERING_PROFILES.chrome_hardware;
  const truss = FORD_METAL_WEATHERING_PROFILES.truss_steel;
  const copper = FORD_METAL_WEATHERING_PROFILES.copper_busbar;

  assert.ok(steel.rustWear > chrome.rustWear, 'Structural steel should oxidize more than chrome');
  assert.ok(skillet.edgeWear > chrome.edgeWear, 'High-traffic skillet steel should have heavier edge wear');
  assert.ok(truss.dustAccumulation > chrome.dustAccumulation, 'Overhead trusses should gather more settled dust');
  assert.ok(copper.rustTint[1] > copper.rustTint[0], 'Copper busbar oxidation should lean toward verdigris patina');
  assert.ok(steel.rustTint[0] > steel.rustTint[2] * 3, 'Steel rust tint should be warm ferric oxide');
});

test('Weathering profile registry intentionally excludes truck clearcoat body paints', () => {
  const keys = new Set<string>(listFordMetallicMaterialKeys());
  assert.equal(keys.has('truck_paint_blue'), false);
  assert.equal(keys.has('truck_paint_red'), false);
  assert.equal(keys.has('truck_paint_gray'), false);
  assert.equal(keys.has('truck_paint_white'), false);
  assert.equal(keys.has('alloy_rim'), false);
});
