import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildHelixCoilPoints,
  FORD_COMBINATION_WRENCH_SET,
  FORD_METRIC_SOCKET_RAIL,
  FORD_TOOL_INSPECT_CAMERA,
} from './fordPlantTools';

test('FORD_METRIC_SOCKET_RAIL defines strictly graduated metric deep-well sockets with non-overlapping rail spacing', () => {
  assert.equal(FORD_METRIC_SOCKET_RAIL.length, 8);
  for (let i = 1; i < FORD_METRIC_SOCKET_RAIL.length; i++) {
    const prev = FORD_METRIC_SOCKET_RAIL[i - 1];
    const curr = FORD_METRIC_SOCKET_RAIL[i];
    assert.ok(curr.sizeMm > prev.sizeMm, 'Metric socket sizes must increase monotonically');
    assert.ok(curr.outerRadius > prev.outerRadius, 'Socket outer radius must increase with size');
    assert.ok(curr.height > prev.height, 'Deep-well socket height must increase smoothly');
    const centerSpacing = curr.offsetX - prev.offsetX;
    assert.ok(
      centerSpacing > curr.outerRadius + prev.outerRadius,
      `Sockets ${prev.sizeMm}mm and ${curr.sizeMm}mm must not intersect along rail`,
    );
  }
});

test('FORD_COMBINATION_WRENCH_SET increases cleanly in length, jaw width, and box-end ring radius', () => {
  assert.equal(FORD_COMBINATION_WRENCH_SET.length, 4);
  for (let i = 1; i < FORD_COMBINATION_WRENCH_SET.length; i++) {
    const prev = FORD_COMBINATION_WRENCH_SET[i - 1];
    const curr = FORD_COMBINATION_WRENCH_SET[i];
    assert.ok(curr.sizeMm > prev.sizeMm);
    assert.ok(curr.length > prev.length);
    assert.ok(curr.jawWidth > prev.jawWidth);
    assert.ok(curr.ringOuterRadius > prev.ringOuterRadius);
  }
});

test('buildHelixCoilPoints produces smooth tapered 3D coil curves anchored axially at both endpoints', () => {
  const top: [number, number, number] = [0.08, -0.26, 0.03];
  const bottom: [number, number, number] = [0.02, -1.25, 0.02];
  const pts = buildHelixCoilPoints(top, bottom, 0.048, 10, 8);
  assert.equal(pts.length, 81);
  // Endpoints sit exactly on mechanical fittings (radius tapered to 0)
  assert.ok(Math.abs(pts[0][0] - top[0]) < 1e-6);
  assert.ok(Math.abs(pts[0][1] - top[1]) < 1e-6);
  assert.ok(Math.abs(pts[pts.length - 1][0] - bottom[0]) < 1e-6);
  assert.ok(Math.abs(pts[pts.length - 1][1] - bottom[1]) < 1e-6);
  // Mid-coil expands outward near requested coilRadius
  const mid = pts[Math.floor(pts.length / 2)];
  const midAxisX = (top[0] + bottom[0]) * 0.5;
  const midAxisZ = (top[2] + bottom[2]) * 0.5;
  const midRadial = Math.hypot(mid[0] - midAxisX, mid[2] - midAxisZ);
  assert.ok(midRadial > 0.04 && midRadial <= 0.049, `Expected mid radial ~0.048, got ${midRadial}`);

  // Macro inspection camera sits safely inside main hall looking cleanly at tool chest height
  assert.ok(FORD_TOOL_INSPECT_CAMERA.fov >= 32 && FORD_TOOL_INSPECT_CAMERA.fov <= 50);
  assert.ok(FORD_TOOL_INSPECT_CAMERA.position[1] > 1.0 && FORD_TOOL_INSPECT_CAMERA.target[1] > 0.8);
});
