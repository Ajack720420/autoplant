import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FORD_INTERIOR_CATWALK_EXHIBITS,
  FORD_INTERIOR_CEILING_FANS,
  FORD_INTERIOR_COLUMN_REELS,
  FORD_INTERIOR_DRESS_PACKS,
  FORD_INTERIOR_EOAT_RACKS,
  FORD_INTERIOR_FIRE_CABINETS,
  FORD_INTERIOR_SPINE_ISLANDS,
  FORD_INTERIOR_STATION_ARCHES,
  FORD_INTERIOR_TUNNEL_ARCHES,
  FORD_INTERIOR_TUNNEL_BENCHES,
  FORD_INTERIOR_TUNNEL_PITS,
  FORD_INTERIOR_VISION_RIGS,
  FORD_INTERIOR_WELD_SHIELDS,
  isClearOfCenterAgvCorridor,
  isClearOfSkilletTracks,
  isClearOfTrussAndCrane,
  isInsideCatwalkPromenade,
} from './fordInteriorLayout';
import { FORD_DIMS } from './fordPlantSpecs';

test('Quality Light Tunnel metrology arches, paint benches & underbody pits fit strictly inside both tunnels', () => {
  assert.equal(FORD_INTERIOR_TUNNEL_ARCHES.length, 2);
  assert.equal(FORD_INTERIOR_TUNNEL_BENCHES.length, 2);
  assert.equal(FORD_INTERIOR_TUNNEL_PITS.length, 2);

  for (const arch of FORD_INTERIOR_TUNNEL_ARCHES) {
    assert.ok(
      arch.z > FORD_DIMS.qualityTunnelStartZ + 1.0 && arch.z < FORD_DIMS.qualityTunnelEndZ - 1.0,
      `Laser arch ${arch.label} Z=${arch.z} outside Quality Tunnel bounds`,
    );
  }
  for (const bench of FORD_INTERIOR_TUNNEL_BENCHES) {
    assert.ok(
      bench.z > FORD_DIMS.qualityTunnelStartZ + 1.0 && bench.z < FORD_DIMS.qualityTunnelEndZ - 1.0,
      `Paint bench ${bench.label} Z=${bench.z} outside Quality Tunnel bounds`,
    );
    const lineX = bench.x < 0 ? FORD_DIMS.line1X : FORD_DIMS.line2X;
    assert.ok(
      Math.abs(bench.x - lineX) >= 2.2 && Math.abs(bench.x - lineX) <= 2.85,
      `Paint bench ${bench.label} X=${bench.x} must sit against inner tunnel wall clear of truck`,
    );
  }
  for (const pit of FORD_INTERIOR_TUNNEL_PITS) {
    assert.equal(pit.y, FORD_DIMS.skilletDeckY);
    assert.equal(pit.z, -42.5);
  }
});

test('Robotics vision rigs, weld shields, column air reels & fire cabinets stay clear of skillets and center AGV corridor', () => {
  assert.equal(FORD_INTERIOR_VISION_RIGS.length, 4);
  assert.equal(FORD_INTERIOR_WELD_SHIELDS.length, 4);
  assert.equal(FORD_INTERIOR_DRESS_PACKS.length, 4);
  assert.equal(FORD_INTERIOR_SPINE_ISLANDS.length, 6);
  assert.equal(FORD_INTERIOR_EOAT_RACKS.length, 2);

  for (const item of [
    ...FORD_INTERIOR_VISION_RIGS,
    ...FORD_INTERIOR_WELD_SHIELDS,
    ...FORD_INTERIOR_COLUMN_REELS,
    ...FORD_INTERIOR_SPINE_ISLANDS,
    ...FORD_INTERIOR_EOAT_RACKS,
  ]) {
    assert.equal(
      isClearOfSkilletTracks(item.x, item.z),
      true,
      `Interior prop ${item.label} at (${item.x}, ${item.z}) encroaches on moving skillet deck`,
    );
    assert.equal(
      isClearOfCenterAgvCorridor(item.x, item.z),
      true,
      `Interior prop ${item.label} at (${item.x}, ${item.z}) blocks central AGV corridor`,
    );
  }
  for (const island of FORD_INTERIOR_SPINE_ISLANDS) {
    assert.ok(
      island.z < 5.0 || island.z > 25.5,
      `Spine island ${island.label} at Z=${island.z} overlaps robotics perimeter safety fence`,
    );
  }

  assert.equal(isClearOfSkilletTracks(FORD_DIMS.line1X, 0), false, 'Line 1 skillet center must fail clearance');
  assert.equal(isClearOfCenterAgvCorridor(0, 0), false, 'Center spine AGV lane must fail clearance');
  assert.ok(FORD_INTERIOR_FIRE_CABINETS.length >= 4);
});

test('HVLS ceiling fans and Station Takt arches maintain safe overhead clearances from trusses and cranes', () => {
  assert.equal(FORD_INTERIOR_CEILING_FANS.length, 4);
  for (const fan of FORD_INTERIOR_CEILING_FANS) {
    assert.equal(
      isClearOfTrussAndCrane(fan.y, fan.x),
      true,
      `HVLS fan ${fan.label} at (${fan.x}, ${fan.y}) violates truss/crane clearance`,
    );
    assert.ok(fan.diameter >= 4.0 && fan.diameter <= 6.0);
  }
  assert.equal(isClearOfTrussAndCrane(9.5, 0), false, 'Central bridge crane envelope must be rejected');

  assert.equal(FORD_INTERIOR_STATION_ARCHES.length, 4);
  for (const arch of FORD_INTERIOR_STATION_ARCHES) {
    assert.ok(arch.y >= 5.0 && arch.y <= 6.5, `Station arch ${arch.label} height ${arch.y} out of range`);
  }
});

test('Catwalk Tour binoculars, benches, heritage displays & SCADA engineers sit cleanly inside mezzanine deck', () => {
  const allCatwalk = [
    ...FORD_INTERIOR_CATWALK_EXHIBITS.binoculars,
    ...FORD_INTERIOR_CATWALK_EXHIBITS.benches,
    ...FORD_INTERIOR_CATWALK_EXHIBITS.heritageDisplays,
    ...FORD_INTERIOR_CATWALK_EXHIBITS.visitorMapLectern,
    ...FORD_INTERIOR_CATWALK_EXHIBITS.scadaCrew,
  ];
  assert.ok(allCatwalk.length >= 10);
  const tourKioskZs = [-20.0, -5.0, 10.5, 23.0];

  for (const prop of allCatwalk) {
    assert.equal(
      isInsideCatwalkPromenade(prop.x, prop.z),
      true,
      `Catwalk prop ${prop.label} at (${prop.x}, ${prop.z}) falls outside mezzanine deck`,
    );
  }
  for (const scope of [
    ...FORD_INTERIOR_CATWALK_EXHIBITS.binoculars,
    ...FORD_INTERIOR_CATWALK_EXHIBITS.visitorMapLectern,
  ]) {
    for (const kz of tourKioskZs) {
      assert.ok(
        Math.abs(scope.z - kz) >= 2.2,
        `Viewing prop ${scope.label} at Z=${scope.z} too close to tour kiosk at Z=${kz}`,
      );
    }
  }
  const scadaChairCoords: ReadonlyArray<[number, number]> = [
    [33.78, -9.8],
    [33.78, -7.0],
    [33.78, -4.2],
  ];
  for (const eng of FORD_INTERIOR_CATWALK_EXHIBITS.scadaCrew) {
    assert.ok(
      eng.x > 31.0 && eng.x < 38.0 && eng.z > -12.0 && eng.z < -2.0,
      `SCADA engineer ${eng.label} must stand inside SCADA control room`,
    );
    for (const [cx, cz] of scadaChairCoords) {
      assert.ok(
        Math.hypot(eng.x - cx, eng.z - cz) >= 0.9,
        `SCADA engineer ${eng.label} too close to swivel task chair at (${cx}, ${cz})`,
      );
    }
  }
});
