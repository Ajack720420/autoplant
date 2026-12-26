import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  buildEngineChargePipePoints,
  buildLoftedSurfaceGeometry,
  computeOpenDoorHingeTransform,
  computeOpenHoodHingeTransform,
  computeOpenTailgateTransform,
  createSculptedBodyFlankGeo,
  evaluateF150BodyHalfWidth,
  FORD_F150_SPECS,
  FORD_VEHICLE_INSPECT_CAMERA,
  sampleBodyFlankShutLine,
  sampleHoodFenderShutLine,
} from './fordPlantVehicles';
import { FORD_DIMS } from './fordPlantSpecs';

test('FORD_F150_SPECS enforces genuine greenhouse tumblehome and wheel-arch clearance', () => {
  assert.ok(
    FORD_F150_SPECS.roofHalfWidth < FORD_F150_SPECS.shoulderHalfWidth,
    'Roof cant rail must taper inward from door beltline shoulder for realistic automotive tumblehome',
  );
  assert.ok(
    FORD_F150_SPECS.wheelArchRadius > FORD_F150_SPECS.wheelRadius + 0.04,
    'Wheel-arch cutout radius must clear all-terrain tire outer radius',
  );
  assert.equal(
    Number((FORD_F150_SPECS.rearAxleZ - FORD_F150_SPECS.frontAxleZ).toFixed(2)),
    FORD_F150_SPECS.wheelbase,
  );
});

test('evaluateF150BodyHalfWidth models barrel-sided door curvature and nose taper', () => {
  const midDoor = evaluateF150BodyHalfWidth(0.96, -0.4);
  const lowerRocker = evaluateF150BodyHalfWidth(0.5, -0.4);
  const frontNose = evaluateF150BodyHalfWidth(0.96, -2.52);

  assert.ok(midDoor > lowerRocker, 'Mid-door beltline should bow outward relative to tucked lower rocker');
  assert.ok(midDoor > frontNose, 'Front grille fascia should taper smoothly relative to mid-body flank');
});

test('sampleBodyFlankShutLine hugs barrel-curved sheet-metal flank with monotonic height', () => {
  const pts = sampleBodyFlankShutLine(-0.34, 0.5, 1.32, 1, 0.003, 8);
  assert.equal(pts.length, 9);
  const [xBot, yBot] = pts[0];
  const [xMid, yMid] = pts[4];
  const [xTop, yTop] = pts[8];
  assert.ok(yBot < yMid && yMid < yTop, 'Shut-line samples must progress monotonically upward');
  assert.ok(xMid > xBot && xMid > xTop, 'Shut-line X must bow outward along mid-door barrel curvature');
});

test('computeOpenHoodHingeTransform lifts hood leading edge upward and preserves rigid distance', () => {
  const openXf = computeOpenHoodHingeTransform(0.72);
  const noseClosed: [number, number, number] = [0, 1.2, -2.56];
  const [nx, ny, nz] = openXf.transformPoint(noseClosed);

  assert.equal(nx, 0);
  assert.ok(ny > 2.0, `Expected open hood nose to lift above 2.0m, got ${ny}`);
  assert.ok(nz > noseClosed[2], 'Open hood nose should arc rearward toward cowl hinge');

  const dClosed = Math.hypot(noseClosed[1] - openXf.hingePos[1], noseClosed[2] - openXf.hingePos[2]);
  const dOpen = Math.hypot(ny - openXf.hingePos[1], nz - openXf.hingePos[2]);
  assert.ok(Math.abs(dClosed - dOpen) < 1e-6, 'Hinge rotation must preserve rigid hood length');
});

test('computeOpenTailgateTransform drops tailgate downward and rearward while preserving rigid hinge distance', () => {
  const tgXf = computeOpenTailgateTransform(1.24);
  const topClosed: [number, number, number] = [0, 1.35, 2.63];
  const [nx, ny, nz] = tgXf.transformPoint(topClosed);

  assert.equal(nx, 0);
  assert.ok(ny < topClosed[1] - 0.35 && ny > 0.74, `Expected lowered tailgate top cleanly above bumper, got ${ny}`);
  assert.ok(nz > topClosed[2] + 0.45, `Expected lowered tailgate top to extend rearward, got ${nz}`);

  const dClosed = Math.hypot(topClosed[1] - tgXf.hingePos[1], topClosed[2] - tgXf.hingePos[2]);
  const dOpen = Math.hypot(ny - tgXf.hingePos[1], nz - tgXf.hingePos[2]);
  assert.ok(Math.abs(dClosed - dOpen) < 1e-6, 'Tailgate hinge rotation must preserve rigid length');
});

test('computeOpenDoorHingeTransform swings both doors outward clear of assembly operators and preserves rigid length', () => {
  for (const [side, angle] of [
    [-1, 0.82],
    [1, 0.62],
  ] as const) {
    const xf = computeOpenDoorHingeTransform(side, angle);
    const trailingClosed: [number, number, number] = [side * 0.94, 0.96, -0.34];
    const [ox, oy, oz] = xf.transformPoint(trailingClosed);

    assert.equal(oy, trailingClosed[1]);
    assert.ok(
      side * ox > 1.25 && Math.abs(ox) < 1.65,
      `Expected side ${side} open door edge outward in [1.25, 1.65]m, got ${ox}`,
    );
    assert.ok(oz < trailingClosed[2], 'Swinging front door outward must pull trailing edge slightly forward');

    const dClosed = Math.hypot(trailingClosed[0] - xf.hingePos[0], trailingClosed[2] - xf.hingePos[2]);
    const dOpen = Math.hypot(ox - xf.hingePos[0], oz - xf.hingePos[2]);
    assert.ok(Math.abs(dClosed - dOpen) < 1e-6, 'Door hinge rotation must preserve rigid door length');
  }
});

test('createSculptedBodyFlankGeo builds valid indexed geometry with finite normals for closed, doors_off, and front_open modes', () => {
  for (const mode of ['closed', 'doors_off', 'front_open'] as const) {
    const geo = createSculptedBodyFlankGeo(-1, false, mode);
    const pos = geo.getAttribute('position');
    const norm = geo.getAttribute('normal');
    const idx = geo.getIndex();
    assert.ok(pos.count > 100 && idx && idx.count > 200, `Expected rich indexed mesh for flank mode ${mode}`);
    for (let i = 0; i < norm.count; i++) {
      const nx = norm.getX(i);
      const ny = norm.getY(i);
      const nz = norm.getZ(i);
      assert.ok(Number.isFinite(nx) && Number.isFinite(ny) && Number.isFinite(nz));
    }
    geo.dispose();
  }
});

test('sampleHoodFenderShutLine is symmetric across X and rises monotonically from nose to cowl', () => {
  const left = sampleHoodFenderShutLine(-1, 10);
  const right = sampleHoodFenderShutLine(1, 10);
  assert.equal(left.length, 11);
  assert.equal(right.length, 11);
  for (let i = 0; i < left.length; i++) {
    assert.ok(Math.abs(left[i][0] + right[i][0]) < 1e-6, 'Left and right hood shut-lines must mirror across X');
    assert.equal(left[i][1], right[i][1]);
    assert.equal(left[i][2], right[i][2]);
    if (i > 0) {
      assert.ok(left[i][2] > left[i - 1][2], 'Hood shut-line must progress monotonically rearward in Z');
      assert.ok(left[i][1] > left[i - 1][1], 'Hood shut-line must rise monotonically toward cowl');
    }
  }
});

test('buildEngineChargePipePoints routes symmetrically inside front engine bay envelope', () => {
  const left = buildEngineChargePipePoints(-1);
  const right = buildEngineChargePipePoints(1);
  assert.equal(left.length, right.length);
  for (let i = 0; i < left.length; i++) {
    assert.equal(left[i][0], -right[i][0]);
    assert.equal(left[i][1], right[i][1]);
    assert.equal(left[i][2], right[i][2]);
    assert.ok(Math.abs(left[i][0]) < 0.6 && left[i][2] < -1.3 && left[i][2] > -2.3);
  }
});

test('buildLoftedSurfaceGeometry generates valid indexed geometry with outward unit normals', () => {
  const sections: Array<Array<[number, number, number]>> = [
    [
      [-1, 1.0, -2],
      [0, 1.08, -2],
      [1, 1.0, -2],
    ],
    [
      [-1, 1.15, 0],
      [0, 1.24, 0],
      [1, 1.15, 0],
    ],
  ];
  const geo = buildLoftedSurfaceGeometry(sections);
  const pos = geo.getAttribute('position');
  const norm = geo.getAttribute('normal');
  const idx = geo.getIndex();

  assert.equal(pos.count, 6);
  assert.ok(idx && idx.count === 12);

  const n = new THREE.Vector3();
  for (let i = 0; i < norm.count; i++) {
    n.fromBufferAttribute(norm, i);
    assert.ok(Math.abs(n.length() - 1) < 0.02, 'Generated surface normal must be unit length');
    assert.ok(n.y > 0.7, 'Top-facing lofted surface normals must point upward (+Y)');
  }
  geo.dispose();
});

test('FORD_VEHICLE_INSPECT_CAMERA aims at Line 1 Pre-Audit F-150 inside facility hall', () => {
  const [px, py, pz] = FORD_VEHICLE_INSPECT_CAMERA.position;
  const [tx, ty, tz] = FORD_VEHICLE_INSPECT_CAMERA.target;

  assert.ok(Math.abs(px) < FORD_DIMS.width * 0.5);
  assert.ok(py > 1.2 && py < 3.5);
  assert.ok(Math.abs(pz) < FORD_DIMS.depth * 0.5);
  assert.equal(tx, FORD_DIMS.line1X);
  assert.ok(ty > 0.5 && ty < 1.8);
  assert.ok(Math.abs(tz - -22.0) < 0.6);
});
