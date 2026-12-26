import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampCarbonWeaveScale,
  computeTwillAnisotropySample,
  evaluateTwill2x2Cell,
  FORD_INTERIOR_TRIM_FINISHES,
  FORD_INTERIOR_TRIM_ORDER,
  FORD_TRIM_INSPECT_CAMERA,
  getFordInteriorTrimProfile,
} from './fordCarbonTrim';

test('FORD_INTERIOR_TRIM_FINISHES defines all 4 interior trim shader modes with valid PBR bounds', () => {
  assert.equal(FORD_INTERIOR_TRIM_ORDER.length, 4);
  for (const id of FORD_INTERIOR_TRIM_ORDER) {
    const p = getFordInteriorTrimProfile(id);
    assert.equal(p.id, id);
    assert.ok(p.metalness >= 0 && p.metalness <= 1, `${id}.metalness out of bounds`);
    assert.ok(p.roughness >= 0.05 && p.roughness <= 1, `${id}.roughness out of bounds`);
    assert.ok(p.clearcoat >= 0 && p.clearcoat <= 1, `${id}.clearcoat out of bounds`);
    assert.ok(p.clearcoatRoughness >= 0.01 && p.clearcoatRoughness <= 1, `${id}.clearcoatRoughness out of bounds`);
    assert.ok(p.anisotropy >= 0 && p.anisotropy <= 1, `${id}.anisotropy out of bounds`);
    assert.ok(p.envMapIntensity > 0, `${id}.envMapIntensity should be positive`);
  }

  // Gloss 2x2 twill carbon has stronger clearcoat & anisotropy than OEM graphite
  const gloss = FORD_INTERIOR_TRIM_FINISHES.carbon_twill_gloss;
  const satin = FORD_INTERIOR_TRIM_FINISHES.carbon_twill_satin;
  const forged = FORD_INTERIOR_TRIM_FINISHES.carbon_forged_gloss;
  const oem = FORD_INTERIOR_TRIM_FINISHES.oem_graphite;

  assert.equal(gloss.clearcoat, 1.0);
  assert.ok(gloss.clearcoatRoughness < satin.clearcoatRoughness);
  assert.ok(gloss.anisotropy >= 0.85);
  assert.ok(forged.clearcoat >= 0.95 && forged.anisotropy >= 0.75);
  assert.equal(oem.anisotropy, 0.0);
  assert.equal(oem.shaderMode, 0);
});

test('evaluateTwill2x2Cell produces true diagonal 2x2 over-under twill cadence and smooth tow crowns', () => {
  // Diagonal stepping along +x at y=0.5 should alternate 2 warp, 2 weft
  const c0 = evaluateTwill2x2Cell(0.5, 0.5);
  const c1 = evaluateTwill2x2Cell(1.5, 0.5);
  const c2 = evaluateTwill2x2Cell(2.5, 0.5);
  const c3 = evaluateTwill2x2Cell(3.5, 0.5);

  assert.equal(c0.isWarp, true);
  assert.equal(c1.isWarp, true);
  assert.equal(c2.isWarp, false);
  assert.equal(c3.isWarp, false);

  // Diagonal shift by (1, 1) advances phase by 2, flipping warp <-> weft cleanly
  const diag = evaluateTwill2x2Cell(1.5, 1.5);
  assert.equal(diag.isWarp, false);

  // Center of tow is higher than seam trough at edge
  const center = evaluateTwill2x2Cell(0.5, 0.95);
  const seam = evaluateTwill2x2Cell(0.02, 0.05);
  assert.ok(center.crownHeight > seam.crownHeight);
});

test('computeTwillAnisotropySample encodes orthogonal warp/weft RG directions and clamps weave scale', () => {
  const warp = computeTwillAnisotropySample(true, 0.9);
  const weft = computeTwillAnisotropySample(false, 0.9);

  // Weft = 0° => (dx=1, dy=0) => R~255, G~128; Warp = 90° => (dx=0, dy=1) => R~128, G~255
  assert.ok(weft.r >= 250 && Math.abs(weft.g - 128) <= 1);
  assert.ok(Math.abs(warp.r - 128) <= 1 && warp.g >= 250);
  assert.ok(warp.b > 200 && weft.b > 200);

  assert.equal(clampCarbonWeaveScale(0.1), 0.65);
  assert.equal(clampCarbonWeaveScale(5.0), 2.0);
  assert.equal(clampCarbonWeaveScale(Number.NaN), 1.0);
  assert.equal(FORD_TRIM_INSPECT_CAMERA.position.length, 3);
  assert.equal(FORD_TRIM_INSPECT_CAMERA.target.length, 3);
});
