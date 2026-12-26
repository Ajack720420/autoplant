import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FORD_CAMPUS_TREES,
  FORD_DOCKED_TRAILERS,
  FORD_EXTERIOR_LANDMARKS,
  FORD_EXTERIOR_SHRUBS,
  FORD_EXTERIOR_STREET_PROPS,
  FORD_MILLER_ROAD_MARKINGS,
  FORD_ROOF_SOLAR_ARRAYS,
  FORD_SKY_PRESETS,
  isClearForCampusTree,
  isClearForRoofSolar,
  isClearOnWestRailSpur,
} from './fordExteriorCampus';
import { FORD_DIMS } from './fordPlantSpecs';

test('FORD_CAMPUS_TREES places a rich perimeter grove strictly clear of buildings, rail spur, and Miller Rd', () => {
  assert.ok(FORD_CAMPUS_TREES.length >= 45, `Expected >= 45 campus trees, got ${FORD_CAMPUS_TREES.length}`);
  const speciesSeen = new Set<string>();
  for (const t of FORD_CAMPUS_TREES) {
    assert.equal(
      isClearForCampusTree(t.x, t.z),
      true,
      `Tree at (${t.x}, ${t.z}) violates exterior campus clearance`,
    );
    assert.ok(t.scale >= 0.85 && t.scale <= 1.45, `Tree scale out of range: ${t.scale}`);
    speciesSeen.add(t.species);
  }
  assert.equal(speciesSeen.size, 3, 'Campus grove should include maple, oak, and pine species');
});

test('FORD_DOCKED_TRAILERS align to East shipping bays without colliding with staged Ford pickups', () => {
  const stagedTruckZs = [-26.0, -10.0, 6.0, 22.0];
  assert.equal(FORD_DOCKED_TRAILERS.length, 2);
  for (const tr of FORD_DOCKED_TRAILERS) {
    assert.ok(tr.trailerCenterX > FORD_DIMS.eastWallX + 5.0);
    for (const tz of stagedTruckZs) {
      assert.ok(
        Math.abs(tr.bayZ - tz) >= 8.0,
        `Docked trailer at Z=${tr.bayZ} too close to staged pickup at Z=${tz}`,
      );
    }
  }
});

test('FORD_EXTERIOR_LANDMARKS and FORD_SKY_PRESETS cover all lighting modes with valid geometry bounds', () => {
  assert.ok(FORD_EXTERIOR_LANDMARKS.flagpolePlaza[2] > FORD_DIMS.southWallZ);
  assert.ok(FORD_EXTERIOR_LANDMARKS.substationCenter[0] < FORD_DIMS.westWallX - 10);
  assert.ok(FORD_EXTERIOR_LANDMARKS.waterTower[0] < -100);
  assert.equal(FORD_EXTERIOR_LANDMARKS.highMastTowers.length, 4);

  for (const key of ['shift_daylight', 'night_shift', 'golden_rouge', 'work_inspection', 'bake_clay'] as const) {
    const spec = FORD_SKY_PRESETS[key];
    assert.ok(spec, `Missing sky preset for ${key}`);
    const dirLen = Math.hypot(...spec.sunDir);
    assert.ok(dirLen > 0.9 && dirLen < 1.1, `Sky sunDir for ${key} should be near unit length`);
    assert.ok(spec.cloudDensity >= 0 && spec.cloudDensity <= 1);
  }
});

test('FORD_EXTERIOR_SHRUBS and FORD_EXTERIOR_STREET_PROPS stay strictly clear of active lanes and collisions', () => {
  assert.ok(FORD_EXTERIOR_SHRUBS.length >= 25, `Expected >= 25 campus shrubs, got ${FORD_EXTERIOR_SHRUBS.length}`);
  for (const s of FORD_EXTERIOR_SHRUBS) {
    assert.equal(isClearForCampusTree(s.x, s.z), true, `Shrub at (${s.x}, ${s.z}) violates clearance`);
  }
  // Westbound semi rig and eastbound parts shuttle occupy opposite Miller Rd lanes
  const wbZ = FORD_EXTERIOR_LANDMARKS.millerRoadRig[2];
  const ebZ = FORD_EXTERIOR_STREET_PROPS.eastboundShuttleTruck[2];
  assert.ok(ebZ - wbZ >= 4.5, `Eastbound (${ebZ}) and westbound (${wbZ}) vehicles need >= 4.5m lane separation`);
  // Security patrol SUV sits clear of Bay 6 docked trailer (Z=38) and Gate 04 barrier arm (Z=60.2)
  const suvZ = FORD_EXTERIOR_STREET_PROPS.securityPatrolSuv[2];
  assert.ok(suvZ > 45.0 && suvZ < 56.0, `Security SUV Z=${suvZ} must sit cleanly between Bay 6 and Gate 04`);
});

test('FORD_ROOF_SOLAR_ARRAYS align to sawtooth bays strictly clear of AHUs and rooftop cooling tower', () => {
  assert.ok(FORD_ROOF_SOLAR_ARRAYS.length >= 16, `Expected >= 16 solar arrays, got ${FORD_ROOF_SOLAR_ARRAYS.length}`);
  const baySpanZ = FORD_DIMS.depth / 8;
  for (const arr of FORD_ROOF_SOLAR_ARRAYS) {
    const zCenter = -FORD_DIMS.halfDepth + arr.bayIndex * baySpanZ + baySpanZ * 0.54;
    assert.equal(
      isClearForRoofSolar(arr.centerX, zCenter, arr.panelWidth * 0.5, arr.panelSlopeDepth * 0.5),
      true,
      `Solar array at bay ${arr.bayIndex}, X=${arr.centerX} collides with rooftop mechanical equipment`,
    );
  }
});

test('FORD_MILLER_ROAD_MARKINGS align inside asphalt lanes and horizon ring encloses entire complex', () => {
  const minLaneZ = FORD_DIMS.southWallZ + 13.8;
  const maxLaneZ = FORD_DIMS.southWallZ + 25.2;
  assert.equal(FORD_MILLER_ROAD_MARKINGS.tireTrackZs.length, 4);
  for (const tz of FORD_MILLER_ROAD_MARKINGS.tireTrackZs) {
    assert.ok(tz > minLaneZ && tz < maxLaneZ, `Tire track Z=${tz} falls outside Miller Rd lanes`);
  }
  assert.ok(FORD_MILLER_ROAD_MARKINGS.laneArrows.length >= 4);
  for (const arrow of FORD_MILLER_ROAD_MARKINGS.laneArrows) {
    assert.ok(arrow.z > minLaneZ && arrow.z < maxLaneZ, `Lane arrow Z=${arrow.z} falls outside Miller Rd lanes`);
  }
  assert.ok(
    FORD_MILLER_ROAD_MARKINGS.horizonTreelineRadius > 200 &&
      FORD_MILLER_ROAD_MARKINGS.horizonTreelineRadius < 440,
    'Distant treeline ring must enclose all campus landmarks while staying inside sky dome',
  );
});

test('Yard Switcher Locomotive, Miller Rd Bus Shelter & East EV Canopy sit strictly clear of collisions', () => {
  const [locoX, , locoZ] = FORD_EXTERIOR_STREET_PROPS.yardSwitcherLocomotive;
  assert.equal(locoX, -60.5, 'Yard switcher locomotive must align directly on West rail spur centerline');
  assert.equal(
    isClearOnWestRailSpur(locoZ, 6.7),
    true,
    `Yard switcher locomotive at Z=${locoZ} collides with West auto-rack railcars`,
  );
  assert.equal(isClearOnWestRailSpur(12.0, 6.7), false, 'Overlap with mid railcar at Z=12 must be rejected');

  const [shelterX, , shelterZ] = FORD_EXTERIOR_STREET_PROPS.millerBusShelter;
  assert.ok(
    shelterZ > FORD_DIMS.southWallZ + 3.8 && shelterZ < FORD_DIMS.southWallZ + 7.5,
    `Bus shelter Z=${shelterZ} must sit cleanly on South sidewalk clear of planters and road curb`,
  );
  assert.ok(shelterX < -25.0 && shelterX > -44.0, `Bus shelter X=${shelterX} sits cleanly on West sidewalk wing`);

  const [evX, , evZ] = FORD_EXTERIOR_STREET_PROPS.eastEvCanopy;
  assert.ok(
    evX > FORD_DIMS.eastWallX + 8.0 && evX < FORD_DIMS.eastWallX + 18.0,
    `East EV canopy X=${evX} must sit squarely on East concrete apron`,
  );
  for (const tr of FORD_DOCKED_TRAILERS) {
    assert.ok(
      Math.abs(evZ - tr.bayZ) >= 7.0,
      `East EV canopy Z=${evZ} too close to docked trailer at bay Z=${tr.bayZ}`,
    );
  }
});

