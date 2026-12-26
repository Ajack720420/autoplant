import * as THREE from 'three';
import type { FordPlantMaterials } from './fordPlantMaterials';

export type TruckBuildStage = 'biw_shell' | 'chassis_marriage' | 'trimmed' | 'finished';

export interface FordVehicleSpecs {
  readonly overallLength: number;
  readonly bodyWidth: number;
  readonly roofHalfWidth: number;
  readonly shoulderHalfWidth: number;
  readonly overallHeight: number;
  readonly wheelbase: number;
  readonly frontAxleZ: number;
  readonly rearAxleZ: number;
  readonly trackHalfWidth: number;
  readonly wheelRadius: number;
  readonly tireWidth: number;
  readonly wheelArchRadius: number;
  readonly rimRadius: number;
}

/**
 * Calibrated 2024–2025 Ford F-150 SuperCrew 4x4 physical dimensions (1 unit = 1 meter).
 * Maintains exact assembly-line skillet & decking-lift envelope clearance while delivering
 * authentic automotive proportions, tumblehome, and wheel-arch clearance.
 */
export const FORD_F150_SPECS: FordVehicleSpecs = {
  overallLength: 5.44,
  bodyWidth: 2.02,
  roofHalfWidth: 0.77,
  shoulderHalfWidth: 0.96,
  overallHeight: 1.94,
  wheelbase: 3.3,
  frontAxleZ: -1.62,
  rearAxleZ: 1.68,
  trackHalfWidth: 0.87,
  wheelRadius: 0.42,
  tireWidth: 0.29,
  wheelArchRadius: 0.488,
  rimRadius: 0.255,
};

/**
 * Front 3/4 hero automotive inspection camera framing finished F-150 Pre-Audit truck on Line 1.
 * Clear of overhead stanchions and Quality Tunnel walls with optimal light-strip clearcoat highlights.
 */
export const FORD_VEHICLE_INSPECT_CAMERA = {
  position: [-5.55, 1.82, -28.25] as [number, number, number],
  target: [-8.0, 1.04, -22.1] as [number, number, number],
  fov: 38,
};

/**
 * Builds a smooth indexed quad-strip surface lofted through ordered 3D cross-section rings.
 * Section order: front (-Z) to rear (+Z). Point order within each section: left (-X) over top (+Y) to right (+X)
 * so cross product (T_z x T_ring) consistently yields outward-facing unit normals.
 */
export function buildLoftedSurfaceGeometry(
  sections: ReadonlyArray<ReadonlyArray<[number, number, number]>>,
  options?: { closeRing?: boolean; capStart?: boolean; capEnd?: boolean },
): THREE.BufferGeometry {
  const numSections = sections.length;
  if (numSections < 2) {
    throw new Error('buildLoftedSurfaceGeometry requires at least 2 cross-sections');
  }
  const ringLen = sections[0].length;
  if (ringLen < 2) {
    throw new Error('Each cross-section must contain at least 2 points');
  }

  const closeRing = options?.closeRing ?? false;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < numSections; i++) {
    const sec = sections[i];
    const v = i / (numSections - 1);
    for (let j = 0; j < ringLen; j++) {
      const [x, y, z] = sec[j];
      positions.push(x, y, z);
      uvs.push(j / Math.max(1, ringLen - 1), v);
    }
  }

  const segsPerRing = closeRing ? ringLen : ringLen - 1;
  for (let i = 0; i < numSections - 1; i++) {
    for (let j = 0; j < segsPerRing; j++) {
      const jNext = (j + 1) % ringLen;
      const a = i * ringLen + j;
      const b = (i + 1) * ringLen + j;
      const c = (i + 1) * ringLen + jNext;
      const d = i * ringLen + jNext;
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  // Optional planar fan end caps for closed cross-sections
  if (options?.capStart && ringLen >= 3) {
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (const [x, y, z] of sections[0]) {
      cx += x;
      cy += y;
      cz += z;
    }
    const centerIdx = positions.length / 3;
    positions.push(cx / ringLen, cy / ringLen, cz / ringLen);
    uvs.push(0.5, 0.5);
    for (let j = 0; j < segsPerRing; j++) {
      const jNext = (j + 1) % ringLen;
      indices.push(centerIdx, j, jNext);
    }
  }

  if (options?.capEnd && ringLen >= 3) {
    const lastSec = sections[numSections - 1];
    const base = (numSections - 1) * ringLen;
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (const [x, y, z] of lastSec) {
      cx += x;
      cy += y;
      cz += z;
    }
    const centerIdx = positions.length / 3;
    positions.push(cx / ringLen, cy / ringLen, cz / ringLen);
    uvs.push(0.5, 0.5);
    for (let j = 0; j < segsPerRing; j++) {
      const jNext = (j + 1) % ringLen;
      indices.push(centerIdx, base + jNext, base + j);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Evaluates the sculpted outer half-width of the Ford F-150 body flank at a given (y, z),
 * producing authentic barrel-sided door curvature, lower rocker tuck-in, muscular shoulder line,
 * and plan-view front/rear corner rounding.
 */
export function evaluateF150BodyHalfWidth(y: number, z: number): number {
  const baseHalfW = FORD_F150_SPECS.shoulderHalfWidth; // 0.96m at beltline shoulder

  // Vertical barrel curvature: peaks slightly around y = 0.98m, tucks in gracefully at lower rocker & upper shoulder
  const dy = (y - 0.96) / 0.44;
  const verticalBarrel = 1.0 - 0.055 * Math.min(1.6, dy * dy);

  // Plan-view front nose taper (smooth S-curve starting gently aft of front axle) & rear tailgate corner bevel
  let planTaper = 1.0;
  if (z < -1.55) {
    const t = Math.min(1, (-1.55 - z) / 1.02);
    const smoothT = t * t * (3 - 2 * t);
    planTaper -= 0.088 * smoothT;
  } else if (z > 2.15) {
    const t = Math.min(1, (z - 2.15) / 0.5);
    const smoothT = t * t * (3 - 2 * t);
    planTaper -= 0.044 * smoothT;
  }

  // Subtle muscular fender blister swell over front (-1.62) and rear (+1.68) wheel arches
  const dFront = (z - FORD_F150_SPECS.frontAxleZ) / 0.62;
  const dRear = (z - FORD_F150_SPECS.rearAxleZ) / 0.65;
  const archSwell =
    0.02 * Math.exp(-dFront * dFront * 1.4) + 0.024 * Math.exp(-dRear * dRear * 1.4);

  return baseHalfW * verticalBarrel * planTaper + archSwell;
}

/**
 * Samples 3D points along a vertical body-panel shut-line (e.g. door seams, cab-to-bed gap)
 * conforming strictly to the barrel-curved F-150 sheet-metal skin `evaluateF150BodyHalfWidth(y, z)`.
 */
export function sampleBodyFlankShutLine(
  z: number,
  yStart: number,
  yEnd: number,
  side: -1 | 1,
  offsetOut = 0.004,
  steps = 8,
): Array<[number, number, number]> {
  const pts: Array<[number, number, number]> = [];
  const count = Math.max(2, steps);
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const y = THREE.MathUtils.lerp(yStart, yEnd, t);
    const x = side * (evaluateF150BodyHalfWidth(y, z) + offsetOut);
    pts.push([x, y, z]);
  }
  return pts;
}

export interface OpenHoodTransform {
  readonly hingePos: [number, number, number];
  readonly rotationX: number;
  readonly transformPoint: (worldPointClosed: [number, number, number]) => [number, number, number];
}

/**
 * Computes the exact cowl-hinge pivot transform for a propped-open Ford F-150 hood
 * so gas struts and hood-underside acoustic liners anchor accurately at any opening angle.
 */
export function computeOpenHoodHingeTransform(openAngleRad: number): OpenHoodTransform {
  const clamped = Math.max(0, Math.min(Math.PI * 0.42, openAngleRad));
  const hingePos: [number, number, number] = [0, 1.345, -1.255];
  const cosA = Math.cos(clamped);
  const sinA = Math.sin(clamped);
  return {
    hingePos,
    rotationX: clamped,
    transformPoint: ([wx, wy, wz]: [number, number, number]): [number, number, number] => {
      const ly = wy - hingePos[1];
      const lz = wz - hingePos[2];
      const ry = ly * cosA - lz * sinA;
      const rz = ly * sinA + lz * cosA;
      return [wx, hingePos[1] + ry, hingePos[2] + rz];
    },
  };
}

export interface OpenTailgateTransform {
  readonly hingePos: [number, number, number];
  readonly rotationX: number;
  readonly transformPoint: (worldPointClosed: [number, number, number]) => [number, number, number];
}

/**
 * Computes the exact lower-hinge pivot transform for a lowered Ford F-150 tailgate during
 * Final Trim assembly so steel support cables anchor cleanly to the opened tailgate edge.
 */
export function computeOpenTailgateTransform(openAngleRad: number): OpenTailgateTransform {
  const clamped = Math.max(0, Math.min(Math.PI * 0.5, openAngleRad));
  const hingePos: [number, number, number] = [0, 0.71, 2.58];
  const cosA = Math.cos(clamped);
  const sinA = Math.sin(clamped);
  return {
    hingePos,
    rotationX: clamped,
    transformPoint: ([wx, wy, wz]: [number, number, number]): [number, number, number] => {
      const ly = wy - hingePos[1];
      const lz = wz - hingePos[2];
      const ry = ly * cosA - lz * sinA;
      const rz = ly * sinA + lz * cosA;
      return [wx, hingePos[1] + ry, hingePos[2] + rz];
    },
  };
}

/**
 * Samples 3D points along the curved hood-to-fender shut-line seam from front nose (-2.52) to cowl (-1.27)
 * hugging the sculpted F-150 fender shoulder crown cleanly with zero protrusion.
 */
export function sampleHoodFenderShutLine(
  side: -1 | 1,
  steps = 10,
): Array<[number, number, number]> {
  const pts: Array<[number, number, number]> = [];
  const count = Math.max(2, steps);
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const z = THREE.MathUtils.lerp(-2.52, -1.27, t);
    const y = 1.336 - 0.128 * Math.pow(1 - t, 1.85);
    const cornerTuck = 0.016 + 0.03 * Math.pow(1 - t, 2.3);
    const x = side * (evaluateF150BodyHalfWidth(y, z) - cornerTuck);
    pts.push([x, y + 0.004, z]);
  }
  return pts;
}

export interface OpenDoorTransform {
  readonly hingePos: [number, number, number];
  readonly rotationY: number;
  readonly transformPoint: (worldPointClosed: [number, number, number]) => [number, number, number];
}

/**
 * Computes the exact A-pillar vertical hinge transform for a swung-open Ford F-150 front door
 * during Final Trim assembly so left (-1) and right (+1) doors swing outward cleanly clear of line operators.
 */
export function computeOpenDoorHingeTransform(side: -1 | 1, openAngleRad: number): OpenDoorTransform {
  const clamped = Math.max(0, Math.min(Math.PI * 0.42, openAngleRad));
  const hingePos: [number, number, number] = [side * 0.915, 0.96, -1.09];
  const rotY = side * clamped;
  const cosA = Math.cos(rotY);
  const sinA = Math.sin(rotY);
  return {
    hingePos,
    rotationY: rotY,
    transformPoint: ([wx, wy, wz]: [number, number, number]): [number, number, number] => {
      const lx = wx - hingePos[0];
      const lz = wz - hingePos[2];
      const rx = lx * cosA + lz * sinA;
      const rz = -lx * sinA + lz * cosA;
      return [hingePos[0] + rx, wy, hingePos[2] + rz];
    },
  };
}

/**
 * Generates smooth 3D routing spline points for left/right 3.5L EcoBoost twin-turbo intercooler charge pipes.
 */
export function buildEngineChargePipePoints(side: -1 | 1): Array<[number, number, number]> {
  const s = side;
  return [
    [s * 0.31, 0.34, -1.56],
    [s * 0.36, 0.44, -1.78],
    [s * 0.28, 0.56, -2.02],
    [s * 0.14, 0.58, -1.96],
    [s * 0.08, 0.56, -1.72],
  ];
}

/**
 * Merges multiple indexed BufferGeometries sharing identical (position, normal, uv) attributes into one draw call.
 */
function mergeIndexedGeometries(geos: ReadonlyArray<THREE.BufferGeometry>): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let vOffset = 0;

  for (const g of geos) {
    const pos = g.getAttribute('position');
    const norm = g.getAttribute('normal');
    const uv = g.getAttribute('uv');
    const idx = g.getIndex();
    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      normals.push(norm.getX(i), norm.getY(i), norm.getZ(i));
      uvs.push(uv.getX(i), uv.getY(i));
    }
    if (idx) {
      for (let i = 0; i < idx.count; i++) {
        indices.push(vOffset + idx.getX(i));
      }
    } else {
      for (let i = 0; i < pos.count; i++) {
        indices.push(vOffset + i);
      }
    }
    vOffset += pos.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  merged.setIndex(indices);
  return merged;
}

export type FlankDoorMode = 'closed' | 'doors_off' | 'front_open';

/**
 * Builds a single contiguous Z-slice of the sculpted barrel-curved Ford F-150 lower body flank
 * using identical surface math so doors-off openings, open front doors, and closed panels match to 0.000mm.
 */
function createSculptedBodyFlankSegmentGeo(
  side: -1 | 1,
  zMin: number,
  zMax: number,
  cabOnly = false,
  topOverrideY?: number,
  bottomOverrideY?: number,
): THREE.BufferGeometry {
  const s = side;
  const frontZ = -2.565;
  const rearZ = cabOnly ? 0.44 : 2.585;
  const archR = FORD_F150_SPECS.wheelArchRadius; // 0.488
  const archY = 0.44;
  const fz = FORD_F150_SPECS.frontAxleZ; // -1.62
  const rz = FORD_F150_SPECS.rearAxleZ; // +1.68

  const rawZ: number[] = [
    frontZ,
    -2.54,
    -2.49,
    -2.41,
    -2.3,
    -2.18,
  ];
  const archStart = fz - archR + 0.008;
  const archEnd = fz + archR - 0.008;
  for (let i = 0; i <= 12; i++) {
    const theta = THREE.MathUtils.lerp(Math.PI - 0.04, 0.04, i / 12);
    rawZ.push(fz + Math.cos(theta) * archR);
  }
  rawZ.push(archStart, archEnd);
  rawZ.push(-1.09, -1.05, -0.94, -0.82, -0.6, -0.4, -0.34, -0.28, -0.05, 0.24, 0.42, 0.44);

  if (!cabOnly) {
    rawZ.push(0.49, 0.72, 0.98, 1.15);
    for (let i = 0; i <= 12; i++) {
      const theta = THREE.MathUtils.lerp(Math.PI - 0.04, 0.04, i / 12);
      rawZ.push(rz + Math.cos(theta) * archR);
    }
    rawZ.push(2.22, 2.38, 2.49, 2.555, rearZ);
  }

  rawZ.push(zMin, zMax);
  rawZ.sort((a, b) => a - b);
  const zStations: number[] = [];
  for (const z of rawZ) {
    if (z < zMin - 1e-4 || z > zMax + 1e-4) continue;
    const clampedZ = Math.max(zMin, Math.min(zMax, z));
    if (zStations.length === 0 || clampedZ - zStations[zStations.length - 1] > 0.01) {
      zStations.push(clampedZ);
    }
  }
  if (zStations.length < 2 || zMax - zStations[zStations.length - 1] > 0.002) {
    zStations.push(zMax);
  }

  const evalBeltY = (z: number): number => {
    if (topOverrideY !== undefined) return topOverrideY;
    if (z < -1.26) {
      const t = Math.max(0, Math.min(1, (-1.26 - z) / (-1.26 - frontZ)));
      return 1.33 - 0.145 * Math.pow(t, 1.85);
    }
    if (z <= -1.14) {
      const t = (z + 1.26) / 0.12;
      return THREE.MathUtils.lerp(1.33, 1.28, t * t * (3 - 2 * t));
    }
    if (z <= -0.92) return 1.28;
    if (z <= -0.78) {
      const t = (z + 0.92) / 0.14;
      return THREE.MathUtils.lerp(1.28, 1.33, t * t * (3 - 2 * t));
    }
    if (z >= 0.43 && z <= 0.49 && !cabOnly) {
      return 1.32;
    }
    return z > 0.48 ? 1.34 : 1.33;
  };

  const evalBottomY = (z: number): number => {
    if (bottomOverrideY !== undefined) return bottomOverrideY;
    let rocker = 0.46;
    if (z < -2.1) {
      const t = Math.min(1, (-2.1 - z) / 0.465);
      rocker = THREE.MathUtils.lerp(0.48, 0.62, t * t);
    } else if (z > 2.18) {
      const t = Math.min(1, (z - 2.18) / 0.405);
      rocker = THREE.MathUtils.lerp(0.5, 0.63, t * t);
    }
    let archClip = 0;
    const df = Math.abs(z - fz);
    if (df < archR) {
      archClip = Math.max(archClip, archY + Math.sqrt(Math.max(0, archR * archR - df * df)));
    }
    if (!cabOnly) {
      const dr = Math.abs(z - rz);
      if (dr < archR) {
        archClip = Math.max(archClip, archY + Math.sqrt(Math.max(0, archR * archR - dr * dr)));
      }
    }
    return Math.max(rocker, archClip);
  };

  const sections: Array<Array<[number, number, number]>> = zStations.map((z) => {
    const yBot = evalBottomY(z);
    const yTop = evalBeltY(z);

    let cornerInset = 0;
    if (z < -2.42) {
      const t = Math.min(1, (-2.42 - z) / (-2.42 - frontZ));
      cornerInset = 0.115 * Math.pow(t, 2.2);
    } else if (!cabOnly && z > 2.44) {
      const t = Math.min(1, (z - 2.44) / (rearZ - 2.44));
      cornerInset = 0.085 * Math.pow(t, 2.2);
    }

    const vFractions = [0.0, 0.16, 0.38, 0.62, 0.82, 0.94, 1.0];
    const outerAt = (t: number): number => {
      const y = THREE.MathUtils.lerp(yBot, yTop, t);
      const baseX = evaluateF150BodyHalfWidth(y, z) - cornerInset;
      const shoulderRidge = topOverrideY !== undefined ? 0 : 0.014 * Math.exp(-Math.pow((t - 0.8) / 0.14, 2));
      const lowerKick = bottomOverrideY !== undefined ? 0 : -0.01 * Math.exp(-Math.pow((t - 0.14) / 0.12, 2));
      const topRoll = t >= 0.98 ? -0.022 : t >= 0.92 ? -0.006 : 0;
      return baseX + shoulderRidge + lowerKick + topRoll;
    };

    const innerLipX = Math.max(0.56, outerAt(0.0) - 0.075);
    const innerTopX = Math.max(0.56, outerAt(1.0) - 0.12);

    const ring: Array<[number, number, number]> = [
      [s * innerLipX, yBot - 0.004, z],
      ...vFractions.map((t): [number, number, number] => [
        s * outerAt(t),
        THREE.MathUtils.lerp(yBot, yTop, t),
        z,
      ]),
      [s * innerTopX, yTop - 0.014, z],
    ];

    return s > 0 ? [...ring].reverse() : ring;
  });

  return buildLoftedSurfaceGeometry(sections);
}

/**
 * Builds a single side's NURBS-style sculpted lower body flank in 3 authentic assembly configurations:
 * - `closed`: continuous finished flank (front fender + crew-cab doors + pickup bed)
 * - `doors_off`: true hollow door openings for BIW & Chassis Marriage (fender + threshold sill + lower B-pillar + bed)
 * - `front_open`: front door opening cut out for active Final Trim with swung-open front door
 */
export function createSculptedBodyFlankGeo(
  side: -1 | 1,
  cabOnly = false,
  doorMode: FlankDoorMode = 'closed',
): THREE.BufferGeometry {
  const frontZ = -2.565;
  const rearZ = cabOnly ? 0.44 : 2.585;

  if (doorMode === 'closed') {
    return createSculptedBodyFlankSegmentGeo(side, frontZ, rearZ, cabOnly);
  }

  if (doorMode === 'doors_off') {
    const parts: THREE.BufferGeometry[] = [
      createSculptedBodyFlankSegmentGeo(side, frontZ, -1.08, cabOnly),
      createSculptedBodyFlankSegmentGeo(side, -1.09, 0.44, cabOnly, 0.635),
      createSculptedBodyFlankSegmentGeo(side, -0.395, -0.285, cabOnly, undefined, 0.61),
    ];
    if (!cabOnly) {
      parts.push(createSculptedBodyFlankSegmentGeo(side, 0.43, rearZ, false));
    }
    return mergeIndexedGeometries(parts);
  }

  // `front_open`: front fender + lower front sill + closed rear crew-cab door & pickup bed
  const parts: THREE.BufferGeometry[] = [
    createSculptedBodyFlankSegmentGeo(side, frontZ, -1.08, cabOnly),
    createSculptedBodyFlankSegmentGeo(side, -1.09, -0.33, cabOnly, 0.635),
    createSculptedBodyFlankSegmentGeo(side, -0.34, rearZ, cabOnly),
  ];
  return mergeIndexedGeometries(parts);
}

/**
 * Builds a standalone sculpted curved F-150 front door outer sheet-metal skin (`z ∈ [-1.09, -0.34]`)
 * matching the exact barrel curvature and stepped front window beltline of the main body flank.
 */
function createSculptedFrontDoorSkinGeo(side: -1 | 1): THREE.BufferGeometry {
  return createSculptedBodyFlankSegmentGeo(side, -1.085, -0.345, true, undefined, 0.625);
}

/**
 * Builds the sculpted multi-station lofted Ford F-150 Hood with plan-view rounded leading edge,
 * center power-dome crown, twin stamped F-150 hood character ribs, and curved fender roll-downs.
 */
function createSculptedHoodGeo(): THREE.BufferGeometry {
  const stations: Array<{ z: number; baseY: number; crown: number; noseLead: number }> = [
    { z: -2.58, baseY: 1.188, crown: 0.024, noseLead: 0.088 },
    { z: -2.51, baseY: 1.228, crown: 0.036, noseLead: 0.08 },
    { z: -2.38, baseY: 1.258, crown: 0.048, noseLead: 0.062 },
    { z: -2.2, baseY: 1.278, crown: 0.054, noseLead: 0.044 },
    { z: -1.96, baseY: 1.296, crown: 0.058, noseLead: 0.028 },
    { z: -1.7, baseY: 1.314, crown: 0.056, noseLead: 0.016 },
    { z: -1.45, baseY: 1.329, crown: 0.05, noseLead: 0.006 },
    { z: -1.25, baseY: 1.34, crown: 0.042, noseLead: 0.0 },
  ];

  // Cross-section normalized x offsets from left (-1) over twin power-dome ridges to right (+1)
  const uProfile: Array<{ u: number; dy: number; domeWeight: number }> = [
    { u: -1.0, dy: -0.028, domeWeight: 0.0 },
    { u: -0.86, dy: 0.008, domeWeight: 0.25 },
    { u: -0.58, dy: 0.016, domeWeight: 0.65 },
    { u: -0.44, dy: 0.035, domeWeight: 1.0 }, // Left F-150 power-dome crease
    { u: -0.22, dy: 0.025, domeWeight: 0.9 },
    { u: 0.0, dy: 0.03, domeWeight: 0.95 }, // Subtle center hood crown
    { u: 0.22, dy: 0.025, domeWeight: 0.9 },
    { u: 0.44, dy: 0.035, domeWeight: 1.0 }, // Right F-150 power-dome crease
    { u: 0.58, dy: 0.016, domeWeight: 0.65 },
    { u: 0.86, dy: 0.008, domeWeight: 0.25 },
    { u: 1.0, dy: -0.028, domeWeight: 0.0 },
  ];

  const sections: Array<Array<[number, number, number]>> = stations.map((st, si) => {
    const domeFactor = si === 0 ? 0.32 : si === stations.length - 1 ? 0.55 : 1.0;
    const cornerTuck = si === 0 ? 0.065 : si === 1 ? 0.025 : 0.006;
    const halfW = evaluateF150BodyHalfWidth(st.baseY, st.z) - cornerTuck;
    return uProfile.map((p) => {
      const x = p.u * halfW;
      const zCurve = st.z - st.noseLead * (1 - p.u * p.u);
      const y = st.baseY + p.dy * domeFactor + st.crown * (1 - p.u * p.u) * 0.45;
      return [x, y, zCurve];
    });
  });

  return buildLoftedSurfaceGeometry(sections);
}

/**
 * Builds the smoothly crowned, rain-channeled Crew-Cab Roof Panel with down-turned windshield/rear brows
 * and curved cant-rail drip edges (zero protruding boxy header bars).
 */
function createSculptedRoofGeo(): THREE.BufferGeometry {
  const zStations = [
    { z: -0.715, yEdge: 1.848, crown: 0.03, halfW: 0.755, lead: 0.044 },
    { z: -0.68, yEdge: 1.882, crown: 0.036, halfW: 0.772, lead: 0.038 },
    { z: -0.45, yEdge: 1.906, crown: 0.044, halfW: 0.785, lead: 0.02 },
    { z: -0.1, yEdge: 1.914, crown: 0.044, halfW: 0.786, lead: 0.008 },
    { z: 0.24, yEdge: 1.906, crown: 0.04, halfW: 0.778, lead: 0.004 },
    { z: 0.41, yEdge: 1.884, crown: 0.032, halfW: 0.768, lead: 0.0 },
    { z: 0.445, yEdge: 1.852, crown: 0.026, halfW: 0.748, lead: -0.008 },
  ];
  const uPts = [-1.0, -0.94, -0.82, -0.58, -0.25, 0.0, 0.25, 0.58, 0.82, 0.94, 1.0];

  const sections = zStations.map((st) =>
    uPts.map((u): [number, number, number] => {
      const absU = Math.abs(u);
      const x = u * st.halfW;
      const arch = Math.max(0, 1 - u * u);
      const sideRoll = absU > 0.94 ? -0.024 * ((absU - 0.94) / 0.06) : 0;
      const channel = Math.abs(absU - 0.82) < 0.04 ? -0.007 : 0;
      const y = st.yEdge + st.crown * Math.pow(arch, 0.75) + channel + sideRoll;
      const z = st.z - st.lead * arch;
      return [x, y, z];
    }),
  );

  return buildLoftedSurfaceGeometry(sections);
}

/**
 * Builds a sleek, tapered lofted D-section cabin pillar connecting beltline shoulder cleanly into the roof cant rail.
 */
function createLoftedPillarGeo(
  pStart: THREE.Vector3,
  pEnd: THREE.Vector3,
  rxStart: number,
  rzStart: number,
  rxEnd: number,
  rzEnd: number,
  bow = new THREE.Vector3(0, 0, 0),
): THREE.BufferGeometry {
  const steps = 5;
  const ringSegs = 10;
  const tangent = new THREE.Vector3().subVectors(pEnd, pStart).normalize();
  const sideAxis = new THREE.Vector3(1, 0, 0);
  const fwdAxis = new THREE.Vector3().crossVectors(sideAxis, tangent).normalize();
  const realSide = new THREE.Vector3().crossVectors(tangent, fwdAxis).normalize();

  const sections: Array<Array<[number, number, number]>> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const center = new THREE.Vector3()
      .lerpVectors(pStart, pEnd, t)
      .addScaledVector(bow, Math.sin(t * Math.PI));
    const rx = THREE.MathUtils.lerp(rxStart, rxEnd, t);
    const rz = THREE.MathUtils.lerp(rzStart, rzEnd, t);
    const ring: Array<[number, number, number]> = [];
    for (let j = 0; j < ringSegs; j++) {
      const ang = (j / ringSegs) * Math.PI * 2;
      const pt = center
        .clone()
        .addScaledVector(realSide, Math.cos(ang) * rx)
        .addScaledVector(fwdAxis, Math.sin(ang) * rz);
      ring.push([pt.x, pt.y, pt.z]);
    }
    sections.push(ring);
  }
  return buildLoftedSurfaceGeometry(sections, { closeRing: true, capStart: true, capEnd: true });
}

/**
 * Builds a smoothly curved automotive windshield panel fitting precisely between the raked A-pillars.
 */
function createCurvedWindshieldGeo(): THREE.BufferGeometry {
  const rows = 5;
  const cols = 7;
  const sections: Array<Array<[number, number, number]>> = [];

  for (let r = 0; r <= rows; r++) {
    const t = r / rows; // 0 = cowl base, 1 = roof header
    const zBase = THREE.MathUtils.lerp(-1.255, -0.685, t);
    const yBase = THREE.MathUtils.lerp(1.335, 1.885, t) + Math.sin(t * Math.PI) * 0.022;
    const halfW = THREE.MathUtils.lerp(0.86, 0.735, t);
    const bulgeZ = THREE.MathUtils.lerp(0.055, 0.036, t);

    const ring: Array<[number, number, number]> = [];
    for (let c = 0; c <= cols; c++) {
      const u = (c / cols) * 2 - 1;
      const arch = 1 - u * u;
      ring.push([u * halfW, yBase + arch * 0.024, zBase - bulgeZ * arch]);
    }
    sections.push(ring);
  }
  return buildLoftedSurfaceGeometry(sections);
}

/**
 * Builds a curved wrap-around contoured bumper (front or rear) that sweeps seamlessly into the fenders.
 */
function createWrapAroundBumperGeo(isFront: boolean): THREE.BufferGeometry {
  const uAngles = [-1.0, -0.88, -0.72, -0.45, 0.0, 0.45, 0.72, 0.88, 1.0];
  const halfW = 0.995;
  const baseZ = isFront ? -2.54 : 2.55;
  const dir = isFront ? -1 : 1; // -1 projects forward (-Z), +1 projects rearward (+Z)

  // Profile rows from bottom lip -> outer crease -> upper step ledge -> inner tuck
  const rows = isFront
    ? [
        { y: 0.48, proj: 0.06, wScale: 0.96 },
        { y: 0.54, proj: 0.145, wScale: 1.0 },
        { y: 0.67, proj: 0.148, wScale: 1.0 },
        { y: 0.72, proj: 0.095, wScale: 0.99 },
        { y: 0.725, proj: 0.01, wScale: 0.95 },
      ]
    : [
        { y: 0.5, proj: 0.06, wScale: 0.96 },
        { y: 0.54, proj: 0.16, wScale: 1.0 },
        { y: 0.68, proj: 0.165, wScale: 1.0 },
        { y: 0.715, proj: 0.125, wScale: 0.99 },
        { y: 0.715, proj: 0.0, wScale: 0.95 },
      ];

  // Front bumper faces -Z: T_section = +Y (bottom-to-top rows) x T_ring (+X) -> -Z (outward).
  // Rear bumper faces +Z: T_section = -Y (reversed top-to-bottom rows) x T_ring (+X) -> +Z (outward).
  const orderedRows = isFront ? rows : [...rows].reverse();

  const sections = orderedRows.map((row) =>
    uAngles.map((u): [number, number, number] => {
      const absU = Math.abs(u);
      // Graceful corner wrap-around sweeping back toward the wheel arch
      const cornerSweep = absU > 0.7 ? Math.pow((absU - 0.7) / 0.3, 1.8) * 0.24 : 0;
      const centerCurve = (1 - u * u) * 0.055;
      const x = u * halfW * row.wScale;
      const z = baseZ + dir * (row.proj + centerCurve - cornerSweep);
      return [x, row.y, z];
    }),
  );

  return buildLoftedSurfaceGeometry(sections);
}

/**
 * Builds a true bulged all-terrain truck tire via LatheGeometry rotated around the wheel axle (X-axis),
 * featuring rounded tread shoulders, bulging sidewalls, and a stepped alloy rim-guard bead.
 */
function createBulgedTireGeo(): THREE.BufferGeometry {
  const rOut = FORD_F150_SPECS.wheelRadius; // 0.42
  const rRim = FORD_F150_SPECS.rimRadius; // 0.255
  const hw = FORD_F150_SPECS.tireWidth * 0.5; // 0.145

  // LatheGeometry revolves around Y axis: Vector2(radius, axialOffset)
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(rRim - 0.008, -hw + 0.014),
    new THREE.Vector2(rRim + 0.022, -hw + 0.002),
    new THREE.Vector2(rRim + 0.085, -hw - 0.008), // sidewall bulge
    new THREE.Vector2(rOut - 0.028, -hw + 0.004), // shoulder bevel
    new THREE.Vector2(rOut - 0.006, -hw + 0.026),
    new THREE.Vector2(rOut, -hw * 0.42),
    new THREE.Vector2(rOut + 0.004, 0), // subtle tread crown
    new THREE.Vector2(rOut, hw * 0.42),
    new THREE.Vector2(rOut - 0.006, hw - 0.026),
    new THREE.Vector2(rOut - 0.028, hw - 0.004),
    new THREE.Vector2(rRim + 0.085, hw + 0.008), // outer sidewall bulge
    new THREE.Vector2(rRim + 0.022, hw - 0.002),
    new THREE.Vector2(rRim - 0.008, hw - 0.014),
  ];

  const geo = new THREE.LatheGeometry(pts, 24);
  geo.rotateZ(Math.PI * 0.5);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a stepped concave outer alloy wheel rim flange via LatheGeometry.
 */
function createAlloyRimLipGeo(): THREE.BufferGeometry {
  const rRim = FORD_F150_SPECS.rimRadius;
  const hw = FORD_F150_SPECS.tireWidth * 0.5 - 0.012;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(rRim - 0.04, -hw),
    new THREE.Vector2(rRim, -hw),
    new THREE.Vector2(rRim, hw - 0.018),
    new THREE.Vector2(rRim + 0.006, hw),
    new THREE.Vector2(rRim - 0.022, hw + 0.005),
    new THREE.Vector2(rRim - 0.036, hw - 0.018),
    new THREE.Vector2(rRim - 0.042, hw - 0.065),
  ];
  const geo = new THREE.LatheGeometry(pts, 22);
  geo.rotateZ(Math.PI * 0.5);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a single shared BufferGeometry containing 28 sculpted 3D all-terrain tire shoulder tread lug blocks
 * around both outer and inner shoulders of the tire so wheels read crisply even in hero close-ups.
 */
function createTireShoulderLugsGeo(): THREE.BufferGeometry {
  const rOut = FORD_F150_SPECS.wheelRadius - 0.004;
  const hw = FORD_F150_SPECS.tireWidth * 0.5;
  const lugCount = 26;
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let vOffset = 0;

  const baseLug = new THREE.BoxGeometry(0.066, 0.014, 0.058);
  const posAttr = baseLug.getAttribute('position');
  const normAttr = baseLug.getAttribute('normal');
  const uvAttr = baseLug.getAttribute('uv');
  const idxAttr = baseLug.getIndex()!;
  const tmpV = new THREE.Vector3();
  const tmpN = new THREE.Vector3();
  const mat = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const pos = new THREE.Vector3();
  const scale = new THREE.Vector3(1, 1, 1);

  for (const xSide of [-1, 1] as const) {
    for (let i = 0; i < lugCount; i++) {
      const ang = ((i + (xSide > 0 ? 0.5 : 0)) / lugCount) * Math.PI * 2;
      const r = rOut - 0.011;
      pos.set(xSide * (hw - 0.038), Math.cos(ang) * r, Math.sin(ang) * r);
      euler.set(-ang, 0, xSide * 0.22, 'XYZ');
      quat.setFromEuler(euler);
      mat.compose(pos, quat, scale);

      for (let k = 0; k < posAttr.count; k++) {
        tmpV.fromBufferAttribute(posAttr, k).applyMatrix4(mat);
        positions.push(tmpV.x, tmpV.y, tmpV.z);
        tmpN.fromBufferAttribute(normAttr, k).applyQuaternion(quat).normalize();
        normals.push(tmpN.x, tmpN.y, tmpN.z);
        uvs.push(uvAttr.getX(k), uvAttr.getY(k));
      }
      for (let k = 0; k < idxAttr.count; k++) {
        indices.push(vOffset + idxAttr.getX(k));
      }
      vOffset += posAttr.count;
    }
  }
  baseLug.dispose();

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  merged.setIndex(indices);
  return merged;
}

/**
 * Builds a sleek beveled tapered 3D machined alloy Y-spoke for 20-inch Ford F-150 Lariat wheels.
 */
function createMachinedWheelSpokeGeo(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.018, -0.095);
  s.lineTo(0.018, -0.095);
  s.lineTo(0.012, 0.095);
  s.lineTo(-0.012, 0.095);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.009);
  geo.rotateY(Math.PI * 0.5);
  return geo;
}

/**
 * Builds a sculpted 3D chamfered automotive wheel-arch fender flare eyebrow with flush inner lip return
 * and angled outer flat molding hugging the semicircular wheel cutout cleanly.
 */
function createWheelArchFlareGeo(side: -1 | 1): THREE.BufferGeometry {
  const s = side;
  const rInner = FORD_F150_SPECS.wheelArchRadius - 0.012;
  const rOuter = FORD_F150_SPECS.wheelArchRadius + 0.068;
  const steps = 22;

  // Cross-section profile from inner wheel-well return -> outer chamfered face -> body sheet-metal tuck
  const sections: Array<Array<[number, number, number]>> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const theta = THREE.MathUtils.lerp(0.05, Math.PI - 0.05, t);
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    // Taper flare thickness smoothly into lower rocker mud-flap ends
    const endTaper = 0.72 + 0.28 * Math.sin(t * Math.PI);
    const flareOut = 0.044 * endTaper;
    const ring: Array<[number, number, number]> = [
      [s * -0.032, sinT * rInner, -cosT * rInner],
      [s * (flareOut * 0.85), sinT * (rInner + 0.01), -cosT * (rInner + 0.01)],
      [s * flareOut, sinT * (rInner + 0.034), -cosT * (rInner + 0.034)],
      [s * (flareOut * 0.72), sinT * (rOuter - 0.012), -cosT * (rOuter - 0.012)],
      [s * -0.008, sinT * rOuter, -cosT * rOuter],
    ];
    // On left (-X), T_section(+Z arc) x T_ring(radially out) -> -X (outward); reverse on right (+X) for +X outward normals!
    sections.push(s < 0 ? ring : [...ring].reverse());
  }
  return buildLoftedSurfaceGeometry(sections);
}

/**
 * Builds an inward/downward-facing wheel-well arch liner tunnel centered at (0,0,0) in (X-width, +Y-arch, Z).
 * Section +X x Ring(-Z -> +Y -> +Z) produces normals pointing directly toward the tire tread with zero protrusion.
 */
function createArchLinerGeo(): THREE.BufferGeometry {
  const r = FORD_F150_SPECS.wheelArchRadius - 0.012;
  const xEnds = [-0.23, 0.23];
  const steps = 18;
  const sections: Array<Array<[number, number, number]>> = xEnds.map((x) => {
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i <= steps; i++) {
      const theta = THREE.MathUtils.lerp(-0.1, Math.PI + 0.1, i / steps);
      const z = -Math.cos(theta) * r;
      const y = Math.sin(theta) * r;
      pts.push([x, y, z]);
    }
    return pts;
  });
  return buildLoftedSurfaceGeometry(sections);
}

/**
 * Builds a sleek beveled rounded rectangle housing (for tow-mirror caps) centered at origin.
 */
function createRoundedHousingGeo(w: number, h: number, d: number, r: number): THREE.BufferGeometry {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const cr = Math.min(r, hw * 0.45, hh * 0.45);
  const s = new THREE.Shape();
  s.moveTo(-hw + cr, -hh);
  s.lineTo(hw - cr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  s.lineTo(hw, hh - cr);
  s.quadraticCurveTo(hw, hh, hw - cr, hh);
  s.lineTo(-hw + cr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  s.lineTo(-hw, -hh + cr);
  s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -d * 0.5);
  return geo;
}

/**
 * Builds a swept curved front grille plate/bar hugging the plan-view nose crown.
 */
function createCurvedNoseBarGeo(
  halfW: number,
  height: number,
  depth: number,
  crownZ: number,
): THREE.BufferGeometry {
  const uPts = [-1.0, -0.75, -0.45, 0.0, 0.45, 0.75, 1.0];
  const hh = height * 0.5;
  const rows = [
    { y: -hh * 0.78, zOff: depth * 0.4 },
    { y: -hh, zOff: 0.0 },
    { y: 0.0, zOff: -depth * 0.18 },
    { y: hh, zOff: 0.0 },
    { y: hh * 0.78, zOff: depth * 0.4 },
  ];
  const sections = rows.map((row) =>
    uPts.map((u): [number, number, number] => {
      const arch = 1 - u * u;
      const z = -crownZ * arch + row.zOff;
      return [u * halfW, row.y, z];
    }),
  );
  return buildLoftedSurfaceGeometry(sections);
}

/**
 * Builds a swept corner-wrapping curved headlamp housing/lens conforming to the F-150 fender nose radius.
 */
function createSweptHeadlampGeo(side: -1 | 1, depthBias: number, radiusScale = 1.0): THREE.BufferGeometry {
  const s = side;
  const uPts = [0.0, 0.25, 0.55, 0.82, 1.0]; // inner -> outer fender corner
  const yPts = [-0.164, -0.128, 0.0, 0.128, 0.164];
  const rows = yPts.map((y) => {
    const ring = uPts.map((u): [number, number, number] => {
      const localX = s * THREE.MathUtils.lerp(-0.104, 0.122, u) * radiusScale;
      const cornerSweep = Math.pow(u, 1.8) * 0.098;
      const yCurv = Math.pow(Math.abs(y) / 0.164, 2) * 0.012;
      const yTaper = y * (1 - 0.12 * u);
      return [localX, yTaper, cornerSweep + yCurv + depthBias];
    });
    return s < 0 ? [...ring].reverse() : ring;
  });
  return buildLoftedSurfaceGeometry(rows);
}

/**
 * Builds a draped quilted mechanic fender-protector mat hugging the top & outer flank of the front fender
 * during active Final Trim assembly so technicians' tools and belt buckles never scratch fresh clearcoat.
 */
function createMechanicFenderMatGeo(side: -1 | 1): THREE.BufferGeometry {
  const s = side;
  const zStations = [-2.06, -1.86, -1.62, -1.38, -1.24];
  const sections: Array<Array<[number, number, number]>> = zStations.map((z) => {
    const xTop = evaluateF150BodyHalfWidth(1.31, z);
    const xMid = evaluateF150BodyHalfWidth(1.12, z);
    const xLow = evaluateF150BodyHalfWidth(0.95, z);
    const ring: Array<[number, number, number]> = [
      [s * (xTop - 0.18), 1.335, z],
      [s * (xTop - 0.04), 1.33, z],
      [s * (xTop + 0.014), 1.29, z],
      [s * (xMid + 0.016), 1.12, z],
      [s * (xLow + 0.015), 0.96, z],
    ];
    return s < 0 ? [...ring].reverse() : ring;
  });
  return buildLoftedSurfaceGeometry(sections);
}

/**
 * Builds a contoured matte-black underside hood acoustic pad facing downward (-Y) when the hood is open.
 */
function createHoodUndersidePadGeo(): THREE.BufferGeometry {
  const zStations = [-2.46, -2.14, -1.78, -1.38];
  const uPts = [-0.72, -0.38, 0.0, 0.38, 0.72];
  // Reversed section order (+Z -> -Z) gives downward-facing (-Y) normals visible from below an open hood
  const sections = [...zStations].reverse().map((z) => {
    const hw = evaluateF150BodyHalfWidth(1.26, z) * 0.86;
    const baseY = THREE.MathUtils.lerp(1.23, 1.315, (z + 2.46) / 1.08);
    return uPts.map((u): [number, number, number] => [
      u * hw,
      baseY - 0.016 + (1 - u * u) * 0.022,
      z,
    ]);
  });
  return buildLoftedSurfaceGeometry(sections);
}

/**
 * Builds the body-colored painted lower front fascia valance cheek bar sitting directly under
 * the F-150 headlamps & grille, bridging seamlessly from the curved fenders into the chrome bumper.
 */
function createLowerFasciaValanceGeo(): THREE.BufferGeometry {
  const uPts = [-1.0, -0.88, -0.72, -0.45, 0.0, 0.45, 0.72, 0.88, 1.0];
  const halfW = 0.905;
  const rows = [
    { y: 0.715, proj: 0.015, wScale: 0.97 },
    { y: 0.735, proj: 0.075, wScale: 1.0 },
    { y: 0.778, proj: 0.082, wScale: 1.0 },
    { y: 0.802, proj: 0.04, wScale: 0.985 },
  ];
  const sections = rows.map((row) =>
    uPts.map((u): [number, number, number] => {
      const absU = Math.abs(u);
      const cornerSweep = absU > 0.68 ? Math.pow((absU - 0.68) / 0.32, 1.85) * 0.165 : 0;
      const centerCurve = (1 - u * u) * 0.052;
      return [u * halfW * row.wScale, row.y, -2.535 - (row.proj + centerCurve - cornerSweep)];
    }),
  );
  return buildLoftedSurfaceGeometry(sections);
}

/**
 * Builds a swept curved aerodynamic front chin air-dam spoiler conforming to the wrap-around bumper curve.
 */
function createCurvedAirDamGeo(): THREE.BufferGeometry {
  const uPts = [-1.0, -0.84, -0.62, -0.32, 0.0, 0.32, 0.62, 0.84, 1.0];
  const halfW = 0.88;
  const rows = [
    { y: 0.395, proj: 0.06, wScale: 0.95 },
    { y: 0.435, proj: 0.085, wScale: 0.98 },
    { y: 0.495, proj: 0.07, wScale: 1.0 },
  ];
  const sections = rows.map((row) =>
    uPts.map((u): [number, number, number] => {
      const absU = Math.abs(u);
      const cornerSweep = absU > 0.65 ? Math.pow((absU - 0.65) / 0.35, 1.8) * 0.21 : 0;
      const centerCurve = (1 - u * u) * 0.045;
      return [u * halfW * row.wScale, row.y, -2.51 - (row.proj + centerCurve - cornerSweep)];
    }),
  );
  return buildLoftedSurfaceGeometry(sections);
}

/**
 * Builds a swept corner-wrapping curved 3D taillight housing or smoked polycarbonate outer lens.
 */
function createSweptTaillightGeo(side: -1 | 1, depthBias: number, scaleXY = 1.0): THREE.BufferGeometry {
  const s = side;
  const uPts = [0.0, 0.32, 0.65, 0.88, 1.0]; // inner tailgate edge -> outer bed quarter wrap
  const yPts = [-0.21, -0.15, 0.0, 0.15, 0.21];
  const rows = [...yPts].reverse().map((y) => {
    const ring = uPts.map((u): [number, number, number] => {
      const localX = s * THREE.MathUtils.lerp(-0.085, 0.088, u) * scaleXY;
      const cornerWrap = -Math.pow(u, 1.9) * 0.088;
      const yTaper = y * (1 - 0.08 * u) * scaleXY;
      return [localX, yTaper, cornerWrap + depthBias];
    });
    return s < 0 ? [...ring].reverse() : ring;
  });
  return buildLoftedSurfaceGeometry(rows);
}

/**
 * Builds a stepped curved window-sill beltline weatherstrip molding hugging the F-150 dropped front window line.
 */
function createSteppedBeltlineTrimGeo(side: -1 | 1, yOffset = 0, radius = 0.012): THREE.BufferGeometry {
  const s = side;
  const zPts = [-1.24, -1.16, -1.08, -0.92, -0.82, -0.74, -0.34, 0.05, 0.39];
  const beltAt = (z: number): number => {
    if (z <= -1.14) {
      const t = Math.max(0, Math.min(1, (z + 1.26) / 0.12));
      return THREE.MathUtils.lerp(1.335, 1.285, t * t * (3 - 2 * t));
    }
    if (z <= -0.92) return 1.285;
    if (z <= -0.78) {
      const t = (z + 0.92) / 0.14;
      return THREE.MathUtils.lerp(1.285, 1.335, t * t * (3 - 2 * t));
    }
    return 1.335;
  };
  const curvePts = zPts.map((z) => {
    const y = beltAt(z) + yOffset;
    const x = s * (evaluateF150BodyHalfWidth(y, z) - 0.012);
    return new THREE.Vector3(x, y, z);
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePts), 24, radius, 6, false);
}

/**
 * Builds a smooth panel shut-line tube conforming strictly to the barrel-curved body flank skin.
 */
function createPanelShutLineGeo(z: number, yStart: number, yEnd: number, side: -1 | 1): THREE.BufferGeometry {
  const pts = sampleBodyFlankShutLine(z, yStart, yEnd, side, 0.003, 9).map(
    ([x, y, pz]) => new THREE.Vector3(x, y, pz),
  );
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.0045, 5, false);
}

/**
 * Builds a contoured lofted pickup tailgate with upper aero lip spoiler and smooth corner transitions.
 */
function createSculptedTailgateGeo(): THREE.BufferGeometry {
  const uPts = [-1.0, -0.82, -0.5, 0.0, 0.5, 0.82, 1.0];
  const rows = [
    { y: 0.71, z: 2.58, w: 0.83 },
    { y: 0.82, z: 2.61, w: 0.85 },
    { y: 1.05, z: 2.605, w: 0.855 },
    { y: 1.28, z: 2.615, w: 0.85 },
    { y: 1.355, z: 2.635, w: 0.845 }, // integrated tailgate upper lip spoiler
    { y: 1.35, z: 2.52, w: 0.84 },
  ];
  const ordered = [...rows].reverse();
  const sections = ordered.map((r) =>
    uPts.map((u): [number, number, number] => {
      const crown = (1 - u * u) * 0.025;
      return [u * r.w, r.y, r.z + crown];
    }),
  );
  return buildLoftedSurfaceGeometry(sections);
}

/**
 * Builds a conformal curved bedside decal strip hugging `evaluateF150BodyHalfWidth(y, z)` smoothly
 * across the rear bed quarter so `FX4 4x4 OFF-ROAD` lettering never clips into the curved flank.
 */
function createConformalBedDecalGeo(side: -1 | 1): THREE.BufferGeometry {
  const segsU = 10;
  const segsV = 3;
  const zLeft = side < 0 ? 1.94 : 2.4;
  const zRight = side < 0 ? 2.4 : 1.94;
  const yBot = 1.075;
  const yTop = 1.245;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segsV; iv++) {
    const v = iv / segsV;
    const y = THREE.MathUtils.lerp(yBot, yTop, v);
    for (let iu = 0; iu <= segsU; iu++) {
      const u = iu / segsU;
      const z = THREE.MathUtils.lerp(zLeft, zRight, u);
      const x = side * (evaluateF150BodyHalfWidth(y, z) + 0.012);
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const rowStride = segsU + 1;
  for (let iv = 0; iv < segsV; iv++) {
    for (let iu = 0; iu < segsU; iu++) {
      const a = iv * rowStride + iu;
      const b = a + 1;
      const d = (iv + 1) * rowStride + iu;
      const c = d + 1;
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an iconic Ford F-150 C-Clamp LED DRL light tube sweeping backward around the front fender corner.
 */
function createCClampDrlGeo(side: -1 | 1): THREE.BufferGeometry {
  const s = side;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-s * 0.075, 0.132, -0.014),
    new THREE.Vector3(s * 0.038, 0.128, 0.008),
    new THREE.Vector3(s * 0.09, 0.104, 0.046),
    new THREE.Vector3(s * 0.096, 0.0, 0.064),
    new THREE.Vector3(s * 0.09, -0.104, 0.046),
    new THREE.Vector3(s * 0.038, -0.126, 0.008),
    new THREE.Vector3(-s * 0.075, -0.13, -0.014),
  ]);
  return new THREE.TubeGeometry(curve, 24, 0.014, 8, false);
}

/**
 * Builds a 3D wrap-around C-blade LED taillight light-guide projecting cleanly rearward (+Z).
 */
function createTaillightCBladeGeo(side: -1 | 1): THREE.BufferGeometry {
  const s = side;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-s * 0.06, 0.18, 0.028),
    new THREE.Vector3(s * 0.052, 0.18, 0.024),
    new THREE.Vector3(s * 0.075, 0.0, -0.008),
    new THREE.Vector3(s * 0.052, -0.18, 0.024),
    new THREE.Vector3(-s * 0.06, -0.18, 0.028),
  ]);
  return new THREE.TubeGeometry(curve, 18, 0.017, 7, false);
}

/**
 * Builds a true helical front coil-over suspension spring visible behind the front wheel arches.
 */
function createCoilSpringGeo(): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const turns = 5.5;
  const segs = 36;
  const height = 0.34;
  const radius = 0.052;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const ang = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(ang) * radius, t * height, Math.sin(ang) * radius));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 0.011, 5, false);
}

/**
 * Builds a sculpted aerodynamic shark-fin roof antenna.
 */
function createSharkFinGeo(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.095, 0);
  s.quadraticCurveTo(-0.02, 0.058, 0.075, 0.078);
  s.quadraticCurveTo(0.088, 0.045, 0.078, 0);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  geo.rotateY(-Math.PI * 0.5);
  geo.translate(0.011, 0, 0);
  return geo;
}

/**
 * Builds a contoured automotive captain's chair bucket seat backrest.
 */
function createSeatBackShapeGeo(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.22, 0);
  s.quadraticCurveTo(-0.25, 0.28, -0.19, 0.54);
  s.quadraticCurveTo(0, 0.59, 0.19, 0.54);
  s.quadraticCurveTo(0.25, 0.28, 0.22, 0);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.022,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.045);
  return geo;
}

/**
 * Shared per-material-instance geometry cache so all 24 vehicles (18 pickup trucks + 6 monorail cabs)
 * share heavy sculpted BufferGeometries with zero duplication and 100% leak-free disposal.
 */
interface FordVehicleGeoCache {
  flankLeft: THREE.BufferGeometry;
  flankRight: THREE.BufferGeometry;
  cabOnlyLeft: THREE.BufferGeometry;
  cabOnlyRight: THREE.BufferGeometry;
  hood: THREE.BufferGeometry;
  roof: THREE.BufferGeometry;
  windshield: THREE.BufferGeometry;
  frontBumper: THREE.BufferGeometry;
  rearBumper: THREE.BufferGeometry;
  lowerFasciaValance: THREE.BufferGeometry;
  curvedAirDam: THREE.BufferGeometry;
  tailgate: THREE.BufferGeometry;
  grilleBacking: THREE.BufferGeometry;
  grilleBar: THREE.BufferGeometry;
  grilleFrameBar: THREE.BufferGeometry;
  lampLensLeft: THREE.BufferGeometry;
  lampLensRight: THREE.BufferGeometry;
  lampBucketLeft: THREE.BufferGeometry;
  lampBucketRight: THREE.BufferGeometry;
  tailHousingLeft: THREE.BufferGeometry;
  tailHousingRight: THREE.BufferGeometry;
  tailLensLeft: THREE.BufferGeometry;
  tailLensRight: THREE.BufferGeometry;
  aPillarLeft: THREE.BufferGeometry;
  aPillarRight: THREE.BufferGeometry;
  bPillarLeft: THREE.BufferGeometry;
  bPillarRight: THREE.BufferGeometry;
  cPillarLeft: THREE.BufferGeometry;
  cPillarRight: THREE.BufferGeometry;
  beltlineLeft: THREE.BufferGeometry;
  beltlineRight: THREE.BufferGeometry;
  beltlineChromeLeft: THREE.BufferGeometry;
  beltlineChromeRight: THREE.BufferGeometry;
  shutFrontLeft: THREE.BufferGeometry;
  shutFrontRight: THREE.BufferGeometry;
  shutMidLeft: THREE.BufferGeometry;
  shutMidRight: THREE.BufferGeometry;
  shutRearLeft: THREE.BufferGeometry;
  shutRearRight: THREE.BufferGeometry;
  tire: THREE.BufferGeometry;
  tireLugs: THREE.BufferGeometry;
  rimLip: THREE.BufferGeometry;
  archFlareLeft: THREE.BufferGeometry;
  archFlareRight: THREE.BufferGeometry;
  archLiner: THREE.BufferGeometry;
  drlLeft: THREE.BufferGeometry;
  drlRight: THREE.BufferGeometry;
  tailBladeLeft: THREE.BufferGeometry;
  tailBladeRight: THREE.BufferGeometry;
  coilSpring: THREE.BufferGeometry;
  sharkFin: THREE.BufferGeometry;
  seatBack: THREE.BufferGeometry;
  seatCushion: THREE.BufferGeometry;
  seatHeadrest: THREE.BufferGeometry;
  rearBenchBase: THREE.BufferGeometry;
  rearBenchBack: THREE.BufferGeometry;
  dashUpper: THREE.BufferGeometry;
  wheelSpoke: THREE.BufferGeometry;
  lugNut: THREE.BufferGeometry;
  brakeRotor: THREE.BufferGeometry;
  brakeCaliper: THREE.BufferGeometry;
  mirrorLowerCap: THREE.BufferGeometry;
  mirrorUpperCap: THREE.BufferGeometry;
  runningBoardDeck: THREE.BufferGeometry;
  runningBoardChrome: THREE.BufferGeometry;
  doorHandleGrip: THREE.BufferGeometry;
  doorHandleCup: THREE.BufferGeometry;
  ovalEmblemDisc: THREE.BufferGeometry;
  fogBezel: THREE.BufferGeometry;
  fogLed: THREE.BufferGeometry;
  tailgateHandle: THREE.BufferGeometry;
  mirrorSail: THREE.BufferGeometry;
  mirrorArm: THREE.BufferGeometry;
  fenderVent: THREE.BufferGeometry;
  intakeCover: THREE.BufferGeometry;
  hoodUndersidePad: THREE.BufferGeometry;
  fenderMatLeft: THREE.BufferGeometry;
  fenderMatRight: THREE.BufferGeometry;
  chargePipeLeft: THREE.BufferGeometry;
  chargePipeRight: THREE.BufferGeometry;
  exhaustPipe: THREE.BufferGeometry;
  tireSidewallDisc: THREE.BufferGeometry;
  rotorFaceDisc: THREE.BufferGeometry;
  shockTowerDome: THREE.BufferGeometry;
  fuelDoorSeam: THREE.BufferGeometry;
  shutHoodLeft: THREE.BufferGeometry;
  shutHoodRight: THREE.BufferGeometry;
  mudflap: THREE.BufferGeometry;
  bumperGuard: THREE.BufferGeometry;
  acHardLine: THREE.BufferGeometry;
  radiatorHose: THREE.BufferGeometry;
  fx4DecalLeft: THREE.BufferGeometry;
  fx4DecalRight: THREE.BufferGeometry;
  flankDoorsOffLeft: THREE.BufferGeometry;
  flankDoorsOffRight: THREE.BufferGeometry;
  flankFrontOpenLeft: THREE.BufferGeometry;
  flankFrontOpenRight: THREE.BufferGeometry;
  cabOnlyDoorsOffLeft: THREE.BufferGeometry;
  cabOnlyDoorsOffRight: THREE.BufferGeometry;
  frontDoorSkinLeft: THREE.BufferGeometry;
  frontDoorSkinRight: THREE.BufferGeometry;
}

const vehicleGeoCacheMap = new WeakMap<FordPlantMaterials, FordVehicleGeoCache>();

function getVehicleGeoCache(mats: FordPlantMaterials): FordVehicleGeoCache {
  let cached = vehicleGeoCacheMap.get(mats);
  if (cached) return cached;

  const archLiner = createArchLinerGeo();

  const wheelSpoke = createMachinedWheelSpokeGeo();
  const lugNut = new THREE.CylinderGeometry(0.011, 0.011, 0.024, 6);
  lugNut.rotateZ(Math.PI * 0.5);

  const brakeRotor = new THREE.CylinderGeometry(0.198, 0.198, 0.032, 20);
  brakeRotor.rotateZ(Math.PI * 0.5);

  const brakeCaliper = createRoundedHousingGeo(0.068, 0.155, 0.088, 0.022);
  const mirrorLowerCap = createRoundedHousingGeo(0.165, 0.072, 0.105, 0.034);
  const mirrorUpperCap = createRoundedHousingGeo(0.172, 0.068, 0.108, 0.034);
  const runningBoardDeck = createRoundedHousingGeo(0.17, 0.044, 1.98, 0.02);
  const runningBoardChrome = createRoundedHousingGeo(0.024, 0.032, 1.94, 0.008);
  const doorHandleGrip = createRoundedHousingGeo(0.026, 0.028, 0.158, 0.012);
  const doorHandleCup = createRoundedHousingGeo(0.018, 0.058, 0.18, 0.018);
  const fogBezel = createRoundedHousingGeo(0.21, 0.105, 0.042, 0.022);
  const fogLed = createRoundedHousingGeo(0.145, 0.042, 0.022, 0.01);
  const tailgateHandle = createRoundedHousingGeo(0.24, 0.068, 0.044, 0.014);
  const mirrorSail = createRoundedHousingGeo(0.045, 0.135, 0.14, 0.015);
  const mirrorArm = createRoundedHousingGeo(0.155, 0.036, 0.048, 0.012);
  const fenderVent = createRoundedHousingGeo(0.022, 0.115, 0.17, 0.014);
  const intakeCover = createRoundedHousingGeo(0.56, 0.14, 0.66, 0.03);
  const ovalEmblemDisc = new THREE.CircleGeometry(0.105, 24);
  ovalEmblemDisc.scale(1.48, 0.72, 1.0);

  const shX = 0.91;
  const rfX = FORD_F150_SPECS.roofHalfWidth;

  cached = {
    flankLeft: createSculptedBodyFlankGeo(-1, false),
    flankRight: createSculptedBodyFlankGeo(1, false),
    cabOnlyLeft: createSculptedBodyFlankGeo(-1, true),
    cabOnlyRight: createSculptedBodyFlankGeo(1, true),
    hood: createSculptedHoodGeo(),
    roof: createSculptedRoofGeo(),
    windshield: createCurvedWindshieldGeo(),
    frontBumper: createWrapAroundBumperGeo(true),
    rearBumper: createWrapAroundBumperGeo(false),
    lowerFasciaValance: createLowerFasciaValanceGeo(),
    curvedAirDam: createCurvedAirDamGeo(),
    tailgate: createSculptedTailgateGeo(),
    grilleBacking: createCurvedNoseBarGeo(0.66, 0.39, 0.055, 0.065),
    grilleBar: createCurvedNoseBarGeo(0.68, 0.046, 0.052, 0.072),
    grilleFrameBar: createCurvedNoseBarGeo(0.68, 0.036, 0.055, 0.065),
    lampLensLeft: createSweptHeadlampGeo(-1, -0.022, 1.0),
    lampLensRight: createSweptHeadlampGeo(1, -0.022, 1.0),
    lampBucketLeft: createSweptHeadlampGeo(-1, 0.015, 0.99),
    lampBucketRight: createSweptHeadlampGeo(1, 0.015, 0.99),
    tailHousingLeft: createSweptTaillightGeo(-1, -0.012, 0.98),
    tailHousingRight: createSweptTaillightGeo(1, -0.012, 0.98),
    tailLensLeft: createSweptTaillightGeo(-1, 0.036, 1.01),
    tailLensRight: createSweptTaillightGeo(1, 0.036, 1.01),
    aPillarLeft: createLoftedPillarGeo(
      new THREE.Vector3(-shX, 1.3, -1.25),
      new THREE.Vector3(-rfX, 1.875, -0.68),
      0.046,
      0.052,
      0.038,
      0.042,
      new THREE.Vector3(-0.015, 0.025, 0),
    ),
    aPillarRight: createLoftedPillarGeo(
      new THREE.Vector3(shX, 1.3, -1.25),
      new THREE.Vector3(rfX, 1.875, -0.68),
      0.046,
      0.052,
      0.038,
      0.042,
      new THREE.Vector3(0.015, 0.025, 0),
    ),
    bPillarLeft: createLoftedPillarGeo(
      new THREE.Vector3(-(shX + 0.005), 1.31, -0.34),
      new THREE.Vector3(-(rfX + 0.004), 1.88, -0.32),
      0.034,
      0.066,
      0.03,
      0.058,
    ),
    bPillarRight: createLoftedPillarGeo(
      new THREE.Vector3(shX + 0.005, 1.31, -0.34),
      new THREE.Vector3(rfX + 0.004, 1.88, -0.32),
      0.034,
      0.066,
      0.03,
      0.058,
    ),
    cPillarLeft: createLoftedPillarGeo(
      new THREE.Vector3(-shX, 1.31, 0.38),
      new THREE.Vector3(-rfX, 1.87, 0.38),
      0.056,
      0.088,
      0.048,
      0.075,
    ),
    cPillarRight: createLoftedPillarGeo(
      new THREE.Vector3(shX, 1.31, 0.38),
      new THREE.Vector3(rfX, 1.87, 0.38),
      0.056,
      0.088,
      0.048,
      0.075,
    ),
    beltlineLeft: createSteppedBeltlineTrimGeo(-1, 0.006, 0.013),
    beltlineRight: createSteppedBeltlineTrimGeo(1, 0.006, 0.013),
    beltlineChromeLeft: createSteppedBeltlineTrimGeo(-1, -0.012, 0.0065),
    beltlineChromeRight: createSteppedBeltlineTrimGeo(1, -0.012, 0.0065),
    shutFrontLeft: createPanelShutLineGeo(-1.09, 0.5, 1.29, -1),
    shutFrontRight: createPanelShutLineGeo(-1.09, 0.5, 1.29, 1),
    shutMidLeft: createPanelShutLineGeo(-0.34, 0.5, 1.32, -1),
    shutMidRight: createPanelShutLineGeo(-0.34, 0.5, 1.32, 1),
    shutRearLeft: createPanelShutLineGeo(0.435, 0.5, 1.33, -1),
    shutRearRight: createPanelShutLineGeo(0.435, 0.5, 1.33, 1),
    tire: createBulgedTireGeo(),
    tireLugs: createTireShoulderLugsGeo(),
    rimLip: createAlloyRimLipGeo(),
    archFlareLeft: createWheelArchFlareGeo(-1),
    archFlareRight: createWheelArchFlareGeo(1),
    archLiner,
    drlLeft: createCClampDrlGeo(-1),
    drlRight: createCClampDrlGeo(1),
    tailBladeLeft: createTaillightCBladeGeo(-1),
    tailBladeRight: createTaillightCBladeGeo(1),
    coilSpring: createCoilSpringGeo(),
    sharkFin: createSharkFinGeo(),
    seatBack: createSeatBackShapeGeo(),
    seatCushion: createRoundedHousingGeo(0.46, 0.11, 0.44, 0.04),
    seatHeadrest: createRoundedHousingGeo(0.21, 0.13, 0.08, 0.035),
    rearBenchBase: createRoundedHousingGeo(1.42, 0.12, 0.44, 0.04),
    rearBenchBack: createRoundedHousingGeo(1.42, 0.5, 0.1, 0.04),
    dashUpper: createRoundedHousingGeo(1.56, 0.2, 0.4, 0.045),
    wheelSpoke,
    lugNut,
    brakeRotor,
    brakeCaliper,
    mirrorLowerCap,
    mirrorUpperCap,
    runningBoardDeck,
    runningBoardChrome,
    doorHandleGrip,
    doorHandleCup,
    ovalEmblemDisc,
    fogBezel,
    fogLed,
    tailgateHandle,
    mirrorSail,
    mirrorArm,
    fenderVent,
    intakeCover,
    hoodUndersidePad: createHoodUndersidePadGeo(),
    fenderMatLeft: createMechanicFenderMatGeo(-1),
    fenderMatRight: createMechanicFenderMatGeo(1),
    chargePipeLeft: new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(buildEngineChargePipePoints(-1).map(([x, y, z]) => new THREE.Vector3(x, y, z))),
      16,
      0.026,
      8,
      false,
    ),
    chargePipeRight: new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(buildEngineChargePipePoints(1).map(([x, y, z]) => new THREE.Vector3(x, y, z))),
      16,
      0.026,
      8,
      false,
    ),
    exhaustPipe: new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.32, 0.24, -1.25),
        new THREE.Vector3(0.46, 0.08, -0.55),
        new THREE.Vector3(0.54, 0.03, 0.35),
        new THREE.Vector3(0.56, 0.04, 1.32),
        new THREE.Vector3(0.6, 0.14, 1.72),
        new THREE.Vector3(0.64, 0.03, 2.38),
      ]),
      22,
      0.032,
      8,
      false,
    ),
    tireSidewallDisc: new THREE.CircleGeometry(FORD_F150_SPECS.wheelRadius - 0.014, 24),
    rotorFaceDisc: new THREE.CircleGeometry(0.194, 22),
    shockTowerDome: new THREE.CylinderGeometry(0.14, 0.19, 0.26, 14),
    fuelDoorSeam: createRoundedHousingGeo(0.008, 0.185, 0.175, 0.02),
    shutHoodLeft: new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(sampleHoodFenderShutLine(-1, 10).map(([x, y, z]) => new THREE.Vector3(x, y, z))),
      16,
      0.0042,
      5,
      false,
    ),
    shutHoodRight: new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(sampleHoodFenderShutLine(1, 10).map(([x, y, z]) => new THREE.Vector3(x, y, z))),
      16,
      0.0042,
      5,
      false,
    ),
    mudflap: createRoundedHousingGeo(0.24, 0.22, 0.018, 0.022),
    bumperGuard: createRoundedHousingGeo(0.082, 0.168, 0.052, 0.014),
    acHardLine: new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.42, 0.62, -1.26),
        new THREE.Vector3(0.56, 0.66, -1.55),
        new THREE.Vector3(0.61, 0.63, -1.92),
        new THREE.Vector3(0.46, 0.56, -2.22),
      ]),
      14,
      0.009,
      6,
      false,
    ),
    radiatorHose: new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.08, 0.64, -1.86),
        new THREE.Vector3(-0.22, 0.67, -2.04),
        new THREE.Vector3(-0.36, 0.63, -2.2),
        new THREE.Vector3(-0.44, 0.56, -2.25),
      ]),
      14,
      0.021,
      8,
      false,
    ),
    fx4DecalLeft: createConformalBedDecalGeo(-1),
    fx4DecalRight: createConformalBedDecalGeo(1),
    flankDoorsOffLeft: createSculptedBodyFlankGeo(-1, false, 'doors_off'),
    flankDoorsOffRight: createSculptedBodyFlankGeo(1, false, 'doors_off'),
    flankFrontOpenLeft: createSculptedBodyFlankGeo(-1, false, 'front_open'),
    flankFrontOpenRight: createSculptedBodyFlankGeo(1, false, 'front_open'),
    cabOnlyDoorsOffLeft: createSculptedBodyFlankGeo(-1, true, 'doors_off'),
    cabOnlyDoorsOffRight: createSculptedBodyFlankGeo(1, true, 'doors_off'),
    frontDoorSkinLeft: createSculptedFrontDoorSkinGeo(-1),
    frontDoorSkinRight: createSculptedFrontDoorSkinGeo(1),
  };
  vehicleGeoCacheMap.set(mats, cached);
  return cached;
}


/**
 * Builds a realistic Ford F-150 6-split-spoke concave alloy wheel with bulged all-terrain tire,
 * machined brake rotor, painted red multi-piston caliper, 6 chrome lug nuts & Blue Oval center cap.
 */
function buildSculptedTruckWheel(
  mats: FordPlantMaterials,
  geo: FordVehicleGeoCache,
  outSign: -1 | 1,
): THREE.Group {
  const wheelGrp = new THREE.Group();

  // 1. Bulged All-Terrain Tire (LatheGeometry with rounded sidewalls) + 3D Sculpted Shoulder Tread Lugs
  const tire = new THREE.Mesh(geo.tire, mats.tireRubber);
  tire.castShadow = true;
  tire.receiveShadow = true;
  wheelGrp.add(tire);

  const treadLugs = new THREE.Mesh(geo.tireLugs, mats.tireRubber);
  wheelGrp.add(treadLugs);

  // Outer radial tire sidewall lettering ring (`WRANGLER TERRITORY A/T · 275/60R20`)
  const sidewallFace = new THREE.Mesh(geo.tireSidewallDisc, mats.truckTireSidewallMat);
  sidewallFace.rotation.y = outSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
  sidewallFace.position.x = outSign * (FORD_F150_SPECS.tireWidth * 0.5 + 0.009);
  wheelGrp.add(sidewallFace);

  // 2. Stepped Machined Outer Alloy Rim Lip + Gloss-Black Spoke Pocket Barrel
  const rimLip = new THREE.Mesh(geo.rimLip, mats.alloyRim);
  if (outSign < 0) rimLip.rotation.y = Math.PI;
  wheelGrp.add(rimLip);

  const innerBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.228, 0.228, 0.23, 20),
    mats.truckGlossBlackTrim,
  );
  innerBarrel.rotation.z = Math.PI * 0.5;
  innerBarrel.position.x = -outSign * 0.018;
  wheelGrp.add(innerBarrel);

  // 3. Cross-Drilled & Slotted Vented Steel Brake Rotor + Sculpted Red Multi-Piston Caliper with Dual Silver Pins
  const rotor = new THREE.Mesh(geo.brakeRotor, mats.brakeDiscSteel);
  rotor.position.x = outSign * 0.044;
  wheelGrp.add(rotor);

  const rotorFace = new THREE.Mesh(geo.rotorFaceDisc, mats.truckBrakeRotorFaceMat);
  rotorFace.rotation.y = outSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
  rotorFace.position.x = outSign * 0.062;
  wheelGrp.add(rotorFace);

  const caliper = new THREE.Mesh(geo.brakeCaliper, mats.toolChestRed);
  caliper.position.set(outSign * 0.058, 0.082, -0.125);
  caliper.rotation.x = 0.52;
  wheelGrp.add(caliper);

  for (const py of [-0.032, 0.032]) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.022, 6), mats.chromeHardware);
    pin.rotation.z = Math.PI * 0.5;
    pin.position.set(outSign * 0.095, 0.082 + py, -0.125);
    wheelGrp.add(pin);
  }

  // 4. Concave 6-Split-Spoke (12 Machined Beveled Y-Spokes) Alloy Wheel Face
  for (let sp = 0; sp < 6; sp++) {
    const baseAng = (sp / 6) * Math.PI * 2;
    for (const pairOff of [-0.155, 0.155]) {
      const ang = baseAng + pairOff;
      const spoke = new THREE.Mesh(geo.wheelSpoke, mats.alloyRim);
      const rMid = 0.148;
      spoke.position.set(outSign * 0.114, Math.cos(ang) * rMid, Math.sin(ang) * rMid);
      spoke.rotation.order = 'XYZ';
      spoke.rotation.x = ang - pairOff * 0.36;
      spoke.rotation.z = outSign * 0.13;
      wheelGrp.add(spoke);
    }

    // 6 Chrome Hex Lug Nuts around concave hub dish
    const lugAng = baseAng + Math.PI / 6;
    const lug = new THREE.Mesh(geo.lugNut, mats.chromeHardware);
    lug.position.set(outSign * 0.106, Math.cos(lugAng) * 0.056, Math.sin(lugAng) * 0.056);
    wheelGrp.add(lug);
  }

  // 5. Machined Center Hub Dish + Textured Ford Blue Oval Center Cap
  const hubDish = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.088, 0.05, 16), mats.alloyRim);
  hubDish.rotation.z = Math.PI * 0.5;
  hubDish.position.x = outSign * 0.095;
  wheelGrp.add(hubDish);

  const capRing = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.016, 14), mats.chromeHardware);
  capRing.rotation.z = Math.PI * 0.5;
  capRing.position.x = outSign * 0.121;
  wheelGrp.add(capRing);

  const centerCap = new THREE.Mesh(geo.ovalEmblemDisc, mats.fordOvalBadgeMat);
  centerCap.scale.setScalar(0.24);
  centerCap.rotation.y = outSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
  centerCap.position.x = outSign * 0.131;
  wheelGrp.add(centerCap);

  // 6. Chrome & Rubber TPMS Tire Valve Stem protruding cleanly from inner rim lip
  const valveStem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.028, 6), mats.chromeHardware);
  valveStem.position.set(outSign * 0.106, -0.224, 0);
  wheelGrp.add(valveStem);

  return wheelGrp;
}

/**
 * Builds a complete sculpted pivoted F-150 front door assembly swung open during Final Trim:
 * outer barrel-curved sheet metal, inner structural door shell, upper window frame + half-lowered glass,
 * 3D inner door trim card (armrest, window switches, chrome latch, B&O speaker grille, red safety lamp),
 * attached exterior tow mirror & chrome handle, blue shop foam door-edge guard, and A-pillar door hinges.
 */
function buildSculptedOpenFrontDoor(
  mats: FordPlantMaterials,
  geo: FordVehicleGeoCache,
  bodyMat: THREE.Material,
  side: -1 | 1,
  openAngleRad: number,
): THREE.Group {
  const s = side;
  const doorXf = computeOpenDoorHingeTransform(side, openAngleRad);
  const [hx, hy, hz] = doorXf.hingePos;

  const root = new THREE.Group();

  // Twin galvanized steel A-pillar door hinges & black rubber door-wiring accordion boot bridging jamb
  for (const hyOff of [-0.19, 0.15]) {
    const hingePin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.068, 8), mats.conduitGalvanized);
    hingePin.position.set(hx, hy + hyOff, hz);
    root.add(hingePin);
  }
  const wireBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.085, 8), mats.tireRubber);
  wireBoot.rotation.z = Math.PI * 0.5;
  wireBoot.position.set(hx - s * 0.01, hy - 0.02, hz + 0.03);
  root.add(wireBoot);

  const pivot = new THREE.Group();
  pivot.position.set(hx, hy, hz);
  pivot.rotation.y = doorXf.rotationY;
  root.add(pivot);

  const local = new THREE.Group();
  local.position.set(-hx, -hy, -hz);
  pivot.add(local);

  // 1. Barrel-curved outer door sheet-metal skin + solid inner painted structural steel jamb shell
  const outerSkin = new THREE.Mesh(s < 0 ? geo.frontDoorSkinLeft : geo.frontDoorSkinRight, bodyMat);
  outerSkin.castShadow = true;
  outerSkin.receiveShadow = true;
  local.add(outerSkin);

  const innerShell = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.62, 0.71), bodyMat);
  innerShell.position.set(s * 0.892, 0.955, -0.715);
  local.add(innerShell);

  // 2. Sculpted 3D Inner Door Trim Card (Leather Bolster, Carbon Spear, Armrest, Map Pocket, Chrome Latch & B&O Woofer)
  const trimCard = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.56, 0.68), mats.cockpitSoftTouchLeather);
  trimCard.position.set(s * 0.862, 0.965, -0.715);
  local.add(trimCard);

  const carbonSpear = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.048, 0.56), mats.interiorTrimCarbon);
  carbonSpear.position.set(s * 0.835, 1.155, -0.715);
  local.add(carbonSpear);

  const armrest = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.056, 0.44), mats.tireRubber);
  armrest.position.set(s * 0.818, 0.985, -0.7);
  local.add(armrest);

  const mapPocket = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.145, 0.36), mats.truckGlossBlackTrim);
  mapPocket.position.set(s * 0.832, 0.785, -0.57);
  local.add(mapPocket);

  const switchBezel = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.018, 0.14), mats.truckGlossBlackTrim);
  switchBezel.position.set(s * 0.814, 1.018, -0.82);
  local.add(switchBezel);

  const innerPull = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.032, 0.12), mats.chromeHardware);
  innerPull.position.set(s * 0.828, 1.11, -0.84);
  local.add(innerPull);

  // Circular B&O lower door woofer grille + polished chrome accent ring
  const speakerMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.086, 0.014, 16), mats.truckGlossBlackTrim);
  speakerMesh.rotation.z = Math.PI * 0.5;
  speakerMesh.position.set(s * 0.834, 0.79, -0.88);
  local.add(speakerMesh);

  const speakerRing = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.008, 6, 16), mats.chromeHardware);
  speakerRing.rotation.y = Math.PI * 0.5;
  speakerRing.position.set(s * 0.828, 0.79, -0.88);
  local.add(speakerRing);

  // Exposed brushed-steel door striker U-bolt mounted on the fixed B-pillar jamb face
  const strikerLoop = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.005, 6, 10), mats.chromeHardware);
  strikerLoop.position.set(s * 0.872, 1.075, -0.352);
  root.add(strikerLoop);

  // Red door-edge safety reflector lamp & bright blue protective shop foam bumper clipped to open door edge
  const edgeLamp = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.068, 0.018), mats.taillightRed);
  edgeLamp.position.set(s * 0.892, 0.82, -0.352);
  local.add(edgeLamp);

  const foamGuard = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.42, 0.038), mats.truckSiliconeBlueMat);
  foamGuard.position.set(s * 0.935, 0.98, -0.342);
  local.add(foamGuard);

  // 3. Upper Door Window Frame Arch (matching 14° tumblehome) + Half-Lowered Door Window Glass
  const shX = 0.91;
  const rfX = FORD_F150_SPECS.roofHalfWidth;
  const tumbleTilt = Math.atan2(shX - rfX, 1.89 - 1.32);

  // Rear vertical black B-pillar door frame rail + raked front A-pillar upper frame bar + top cant bar
  const frameB = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.58, 0.036), mats.truckGlossBlackTrim);
  frameB.position.set(s * ((shX + rfX) * 0.5), 1.6, -0.355);
  frameB.rotation.z = s * tumbleTilt;
  local.add(frameB);

  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.34), bodyMat);
  frameTop.position.set(s * (rfX + 0.005), 1.872, -0.52);
  local.add(frameTop);

  const aFrameCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(s * shX, 1.31, -1.08),
    new THREE.Vector3(s * rfX, 1.87, -0.68),
  ]);
  local.add(new THREE.Mesh(new THREE.TubeGeometry(aFrameCurve, 6, 0.018, 6, false), bodyMat));

  // Half-rolled-down front door window glass (lowered ~18cm inside door pocket during trim work!)
  const halfGlassGeo = new THREE.PlaneGeometry(0.62, 0.34);
  halfGlassGeo.rotateY(s > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
  const halfGlass = new THREE.Mesh(halfGlassGeo, mats.truckGlass);
  halfGlass.position.set(s * (shX - 0.038), 1.445, -0.68);
  halfGlass.rotation.z = s * tumbleTilt;
  halfGlass.renderOrder = 2;
  local.add(halfGlass);

  // 4. Exterior Door Pull-Grip Handle & Attached Two-Tone Aerodynamic Tow Mirror swinging with the door
  const xSkin = evaluateF150BodyHalfWidth(1.15, -0.54);
  const pocket = new THREE.Mesh(geo.doorHandleCup, mats.truckGlossBlackTrim);
  pocket.position.set(s * (xSkin - 0.002), 1.15, -0.54);
  local.add(pocket);

  const handleBar = new THREE.Mesh(geo.doorHandleGrip, mats.chromeHardware);
  handleBar.position.set(s * (xSkin + 0.018), 1.154, -0.54);
  local.add(handleBar);

  const mirrorGrp = new THREE.Group();
  mirrorGrp.position.set(s * 0.915, 1.335, -0.96);
  local.add(mirrorGrp);

  const sailMount = new THREE.Mesh(geo.mirrorSail, mats.truckGlossBlackTrim);
  sailMount.rotation.z = s * 0.22;
  mirrorGrp.add(sailMount);

  const arm = new THREE.Mesh(geo.mirrorArm, mats.truckGlossBlackTrim);
  arm.position.set(s * 0.085, 0.012, 0.02);
  arm.rotation.y = -s * 0.18;
  mirrorGrp.add(arm);

  const mirrorHead = new THREE.Group();
  mirrorHead.position.set(s * 0.185, 0.045, 0.042);
  mirrorHead.rotation.y = -s * 0.14;
  mirrorGrp.add(mirrorHead);

  const lowerCap = new THREE.Mesh(geo.mirrorLowerCap, mats.truckGlossBlackTrim);
  lowerCap.position.set(0, -0.024, 0);
  mirrorHead.add(lowerCap);

  const upperCap = new THREE.Mesh(geo.mirrorUpperCap, bodyMat);
  upperCap.position.set(0, 0.042, 0.002);
  mirrorHead.add(upperCap);

  const amberStrip = new THREE.Mesh(new THREE.BoxGeometry(0.148, 0.012, 0.014), mats.andonAmberMat);
  amberStrip.position.set(0, 0.01, -0.058);
  mirrorHead.add(amberStrip);

  const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.13), mats.chromeHardware);
  mirrorGlass.position.set(0, 0.008, 0.068);
  mirrorHead.add(mirrorGlass);

  return root;
}

/**
 * Adds the complete visible interior cabin (floorpan, seats, dashboard with carbon fiber trim,
 * glowing SYNC screen, gauge cluster, steering wheel, center console & headliner).
 */
function addVehicleInteriorCabin(
  parent: THREE.Group,
  mats: FordPlantMaterials,
  geo: FordVehicleGeoCache,
  stage: TruckBuildStage,
  bodyOffsetY: number,
): void {
  const cabin = new THREE.Group();
  cabin.position.y = bodyOffsetY;
  parent.add(cabin);

  const hasTrimmedCockpit = stage !== 'biw_shell';
  const baseMat = hasTrimmedCockpit ? mats.cockpitSoftTouchLeather : mats.truckPrimerEcoat;

  // Cab floorpan + center transmission tunnel + front firewall + rear cab wall
  const floorPan = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.08, 1.72), baseMat);
  floorPan.position.set(0, 0.62, -0.42);
  cabin.add(floorPan);

  const firewall = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.68, 0.07), baseMat);
  firewall.position.set(0, 0.96, -1.24);
  cabin.add(firewall);

  const rearBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.72, 0.08), baseMat);
  rearBulkhead.position.set(0, 0.98, 0.42);
  cabin.add(rearBulkhead);

  if (!hasTrimmedCockpit) {
    // Bare BIW stamped structural cabin interior: center transmission tunnel hump, stamped floor cross-ribs,
    // cross-car tubular steel IP steering beam, HVAC bulkhead opening & B-pillar boron-steel reinforcement brackets
    const tunnel = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 1.62), mats.truckPrimerEcoat);
    tunnel.position.set(0, 0.72, -0.44);
    cabin.add(tunnel);

    for (const rz of [-0.92, -0.46, 0.06]) {
      const seatRiser = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.065, 0.1), mats.conduitGalvanized);
      seatRiser.position.set(0, 0.69, rz);
      cabin.add(seatRiser);
    }

    const ccBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 1.62, 10),
      mats.conduitGalvanized,
    );
    ccBeam.rotation.z = Math.PI * 0.5;
    ccBeam.position.set(0, 1.12, -1.04);
    cabin.add(ccBeam);

    const steerBracket = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.16), mats.structuralSteel);
    steerBracket.position.set(-0.44, 1.12, -1.0);
    cabin.add(steerBracket);

    // Exposed BIW steering column intermediate stub shaft + rubber firewall pass-through grommet
    const steerStub = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.44, 8), mats.chromeHardware);
    steerStub.rotation.x = Math.PI * 0.38;
    steerStub.position.set(-0.44, 1.07, -1.14);
    cabin.add(steerStub);

    const fwGrommet = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 6, 12), mats.tireRubber);
    fwGrommet.position.set(-0.44, 1.02, -1.275);
    cabin.add(fwGrommet);

    // Exposed boron-steel inner B-pillar reinforcement webs & door-hinge mounting bosses visible through doors-off shell
    for (const s of [-1, 1] as const) {
      const bWeb = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.68, 0.12), mats.structuralSteel);
      bWeb.position.set(s * 0.85, 0.96, -0.34);
      cabin.add(bWeb);

      for (const hz of [-1.09, -0.34]) {
        for (const hy of [0.78, 1.12]) {
          const boss = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.065, 0.055), mats.conduitGalvanized);
          boss.position.set(s * 0.885, hy, hz);
          cabin.add(boss);
        }
      }
    }

    const hvacOpening = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.12), mats.chassisFrameBlack);
    hvacOpening.position.set(0.18, 0.96, -1.18);
    cabin.add(hvacOpening);
    return;
  }

  // Sculpted Dark Soft-Touch Dashboard Upper Pad + Instrument Binnacle + Carbon Fiber Trim Strip + HVAC Bezels
  const dashUpper = new THREE.Mesh(geo.dashUpper, mats.cockpitSoftTouchLeather);
  dashUpper.position.set(0, 1.19, -1.04);
  cabin.add(dashUpper);

  const dashCarbon = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.075, 0.05), mats.interiorTrimCarbon);
  dashCarbon.position.set(0, 1.18, -0.82);
  cabin.add(dashCarbon);

  for (const vx of [-0.66, -0.22, 0.22, 0.66]) {
    const ventBezel = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.12, 0.03), mats.alloyRim);
    ventBezel.position.set(vx, 1.17, -0.8);
    cabin.add(ventBezel);
  }

  // Driver gauge hood + glowing digital cluster
  const binnacle = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.24), mats.cockpitSoftTouchLeather);
  binnacle.position.set(-0.44, 1.32, -0.96);
  cabin.add(binnacle);

  const clusterScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.1), mats.cockpitGaugeClusterMat);
  clusterScreen.position.set(-0.44, 1.28, -0.835);
  cabin.add(clusterScreen);

  // Center 12-inch SYNC Infotainment Screen + Carbon Console Waterfall + Folding Shifter, Cupholders & Armrest
  const syncScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.21), mats.cockpitSyncScreenMat);
  syncScreen.position.set(0, 1.18, -0.79);
  cabin.add(syncScreen);

  const centerConsole = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.92), mats.cockpitSoftTouchLeather);
  centerConsole.position.set(0, 0.84, -0.48);
  cabin.add(centerConsole);

  const consoleTopCarbon = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.62), mats.interiorTrimCarbon);
  consoleTopCarbon.position.set(0, 1.02, -0.58);
  cabin.add(consoleTopCarbon);

  // Folding console gear shifter + rotary 4WD dial + twin chrome-ring cupholders + stitched armrest lid
  const shifterStalk = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.12, 8), mats.chromeHardware);
  shifterStalk.position.set(-0.075, 1.08, -0.64);
  shifterStalk.rotation.x = -0.18;
  cabin.add(shifterStalk);

  const shifterKnob = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.038, 0.045), mats.cockpitSoftTouchLeather);
  shifterKnob.position.set(-0.075, 1.145, -0.655);
  cabin.add(shifterKnob);

  for (const cz of [-0.67, -0.55]) {
    const cupRing = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.006, 6, 14), mats.chromeHardware);
    cupRing.rotation.x = Math.PI * 0.5;
    cupRing.position.set(0.068, 1.04, cz);
    cabin.add(cupRing);
  }

  const armrestLid = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.36), mats.cockpitSoftTouchLeather);
  armrestLid.position.set(0, 1.05, -0.22);
  cabin.add(armrestLid);

  // Sculpted 3-Spoke Steering Wheel with Silver Spokes, Ford Blue Oval Horn Pad & Optional White Shop Wrap
  const steerGrp = new THREE.Group();
  steerGrp.position.set(-0.44, 1.21, -0.74);
  steerGrp.rotation.x = 0.38;
  const wheelRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.175, 0.022, 8, 18),
    stage === 'trimmed' ? mats.truckTransitWrapMat : mats.cockpitSoftTouchLeather,
  );
  steerGrp.add(wheelRim);
  const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.05, 12), mats.tireRubber);
  wheelHub.rotation.x = Math.PI * 0.5;
  steerGrp.add(wheelHub);
  for (const [sx, sy, rz] of [[-0.09, -0.01, 0.15], [0.09, -0.01, -0.15], [0, -0.095, Math.PI * 0.5]]) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.024, 0.018), mats.alloyRim);
    sp.position.set(sx, sy, 0.005);
    sp.rotation.z = rz;
    steerGrp.add(sp);
  }
  const steerBadge = new THREE.Mesh(geo.ovalEmblemDisc, mats.fordOvalBadgeMat);
  steerBadge.scale.setScalar(0.18);
  steerBadge.position.set(0, 0, 0.028);
  steerGrp.add(steerBadge);
  cabin.add(steerGrp);

  // Rearview Mirror, Co-Pilot360 ADAS Windshield Camera Shroud, Overhead Console, Visors & A-Pillar Assist Grab Handles
  const adasShroud = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.095, 0.08), mats.truckGlossBlackTrim);
  adasShroud.position.set(0, 1.82, -0.77);
  adasShroud.rotation.x = 0.65;
  cabin.add(adasShroud);

  const mirrorStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.09, 6), mats.tireRubber);
  mirrorStem.position.set(0, 1.81, -0.75);
  cabin.add(mirrorStem);
  const intMirror = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.058, 0.032), mats.tireRubber);
  intMirror.position.set(0, 1.76, -0.75);
  cabin.add(intMirror);

  const overheadPod = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.045, 0.24), mats.tireRubber);
  overheadPod.position.set(0, 1.855, -0.58);
  cabin.add(overheadPod);

  for (const vx of [-0.42, 0.42]) {
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.024, 0.13), mats.cockpitSoftTouchLeather);
    visor.position.set(vx, 1.835, -0.72);
    visor.rotation.x = 0.22;
    cabin.add(visor);
  }

  for (const s of [-1, 1] as const) {
    // Charcoal interior A-pillar assist grab handle visible through windshield and open doorways
    const grabHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 8), mats.tireRubber);
    grabHandle.position.set(s * 0.785, 1.56, -0.95);
    grabHandle.rotation.x = 0.76;
    grabHandle.rotation.z = s * 0.22;
    cabin.add(grabHandle);
  }

  // Static Inner Door Trim Cards (full cabin on Finished; rear-only on Trimmed since front doors swing open; omitted on Doors-Off Marriage!)
  if (stage === 'finished') {
    for (const s of [-1, 1] as const) {
      const doorCard = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 1.48), mats.cockpitSoftTouchLeather);
      doorCard.position.set(s * 0.82, 1.02, -0.4);
      cabin.add(doorCard);
      const doorArmrest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.65), mats.tireRubber);
      doorArmrest.position.set(s * 0.78, 1.04, -0.52);
      cabin.add(doorArmrest);
    }
  } else if (stage === 'trimmed') {
    for (const s of [-1, 1] as const) {
      const rearCard = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 0.72), mats.cockpitSoftTouchLeather);
      rearCard.position.set(s * 0.82, 1.02, 0.04);
      cabin.add(rearCard);

      // Brushed aluminum FORD front door-sill scuff plate visible inside open front doorway
      const scuffPlate = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.012, 0.62), mats.chromeHardware);
      scuffPlate.position.set(s * 0.855, 0.642, -0.71);
      cabin.add(scuffPlate);
    }
  } else if (stage === 'chassis_marriage') {
    // Doors-Off Chassis Marriage: color-coded body wiring harness looms along both rocker sills + exposed door hinge receivers
    for (const s of [-1, 1] as const) {
      const orangeLoom = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.46, 6), mats.safetyYellow);
      orangeLoom.rotation.x = Math.PI * 0.5;
      orangeLoom.position.set(s * 0.78, 0.665, -0.36);
      cabin.add(orangeLoom);

      const blueLoom = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1.44, 6), mats.truckSiliconeBlueMat);
      blueLoom.rotation.x = Math.PI * 0.5;
      blueLoom.position.set(s * 0.75, 0.662, -0.36);
      cabin.add(blueLoom);

      for (const hz of [-1.09, -0.34]) {
        for (const hy of [0.78, 1.12]) {
          const hingePlate = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.065, 0.055), mats.conduitGalvanized);
          hingePlate.position.set(s * 0.885, hy, hz);
          cabin.add(hingePlate);
        }
      }
    }
  }

  // Front Sculpted Leather Captain's Chairs (Driver chair wears factory white plastic shop protector on Trimmed!)
  for (const sx of [-0.46, 0.46]) {
    const seatGrp = new THREE.Group();
    seatGrp.position.set(sx, 0.72, -0.45);
    const seatMat = stage === 'trimmed' && sx < 0 ? mats.truckTransitWrapMat : mats.cockpitSoftTouchLeather;

    const cushion = new THREE.Mesh(geo.seatCushion, seatMat);
    cushion.position.set(0, 0.07, 0);
    cushion.rotation.x = Math.PI * 0.5;
    seatGrp.add(cushion);

    const backrest = new THREE.Mesh(geo.seatBack, seatMat);
    backrest.position.set(0, 0.12, 0.2);
    backrest.rotation.x = -0.22;
    seatGrp.add(backrest);

    // Twin chrome headrest posts + contoured headrest cushion
    for (const px of [-0.06, 0.06]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 6), mats.chromeHardware);
      post.position.set(px, 0.72, 0.31);
      seatGrp.add(post);
    }
    const headrest = new THREE.Mesh(geo.seatHeadrest, seatMat);
    headrest.position.set(0, 0.81, 0.32);
    seatGrp.add(headrest);

    cabin.add(seatGrp);
  }

  // Rear SuperCrew 60/40 Sculpted Bench Seat with 3 Adjustable Headrests
  const rearBenchBase = new THREE.Mesh(geo.rearBenchBase, mats.cockpitSoftTouchLeather);
  rearBenchBase.position.set(0, 0.79, 0.08);
  rearBenchBase.rotation.x = Math.PI * 0.5;
  cabin.add(rearBenchBase);

  const rearBenchBack = new THREE.Mesh(geo.rearBenchBack, mats.cockpitSoftTouchLeather);
  rearBenchBack.position.set(0, 1.12, 0.31);
  rearBenchBack.rotation.x = -0.15;
  cabin.add(rearBenchBack);

  for (const hx of [-0.46, 0.0, 0.46]) {
    const rHead = new THREE.Mesh(geo.seatHeadrest, mats.cockpitSoftTouchLeather);
    rHead.position.set(hx, 1.48, 0.35);
    cabin.add(rHead);
  }
}

/**
 * Adds the sculpted hollow SuperCrew Cab Greenhouse (lofted tapered A/B/C pillars with genuine tumblehome,
 * smooth curved roof panel with down-turned brow lips, optional curved glazing, moonroof & shark-fin antenna).
 */
function addSculptedCrewCabGreenhouse(
  parent: THREE.Group,
  mats: FordPlantMaterials,
  geo: FordVehicleGeoCache,
  bodyMat: THREE.Material,
  withGlass: boolean,
  bodyOffsetY: number,
  frontDoorsOpen = false,
): void {
  const gh = new THREE.Group();
  gh.position.y = bodyOffsetY;
  parent.add(gh);

  const shX = 0.91;
  const rfX = FORD_F150_SPECS.roofHalfWidth;

  // 1. Crowned Curved Crew-Cab Roof Panel (includes seamless front & rear windshield brows)
  const roofMesh = new THREE.Mesh(geo.roof, bodyMat);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  gh.add(roofMesh);

  // Dark inner roof headliner underside so looking up through windows looks solid & tailored
  const headliner = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.028, 0.98), mats.tireRubber);
  headliner.position.set(0, 1.878, -0.14);
  gh.add(headliner);

  // 2. Sculpted Lofted Swept A-Pillars, Gloss-Black B-Pillars & Muscular C-Pillars (zero rectangular stick boxes!)
  const aLeft = new THREE.Mesh(geo.aPillarLeft, bodyMat);
  aLeft.castShadow = true;
  aLeft.receiveShadow = true;
  gh.add(aLeft);

  const aRight = new THREE.Mesh(geo.aPillarRight, bodyMat);
  aRight.castShadow = true;
  aRight.receiveShadow = true;
  gh.add(aRight);

  const bMat = withGlass ? mats.truckGlossBlackTrim : bodyMat;
  const bLeft = new THREE.Mesh(geo.bPillarLeft, bMat);
  bLeft.castShadow = true;
  gh.add(bLeft);
  const bRight = new THREE.Mesh(geo.bPillarRight, bMat);
  bRight.castShadow = true;
  gh.add(bRight);

  const cLeft = new THREE.Mesh(geo.cPillarLeft, bodyMat);
  cLeft.castShadow = true;
  cLeft.receiveShadow = true;
  gh.add(cLeft);
  const cRight = new THREE.Mesh(geo.cPillarRight, bodyMat);
  cRight.castShadow = true;
  cRight.receiveShadow = true;
  gh.add(cRight);

  // Subtle curved rear cab lower beltline sill tie behind rear window
  const rearLowerTie = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 0.08), bodyMat);
  rearLowerTie.position.set(0, 1.33, 0.4);
  gh.add(rearLowerTie);

  // Bare BIW Copper-Silicon Laser-Braze Roof Cant-Rail Seams & Optical Perceptron CMM Datum Targets
  if (!withGlass && bodyMat === mats.truckPrimerEcoat) {
    for (const s of [-1, 1] as const) {
      const brazeSeam = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.008, 1.06), mats.copperBusbar);
      brazeSeam.position.set(s * 0.642, 1.918, -0.14);
      gh.add(brazeSeam);

      const cDatum = new THREE.Mesh(new THREE.PlaneGeometry(0.095, 0.095), mats.truckLaserTargetMat);
      cDatum.rotation.order = 'ZYX';
      cDatum.rotation.y = s > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      cDatum.rotation.z = s * 0.24;
      cDatum.position.set(s * 0.892, 1.56, 0.38);
      gh.add(cDatum);
    }
  }

  // 3. Curved Semi-Transparent Automotive Glazing, Panoramic Moonroof, Wipers & Antenna
  if (withGlass) {
    // Curved raked laminated windshield + top black ceramic frit sunband strip
    const windshield = new THREE.Mesh(geo.windshield, mats.truckGlass);
    windshield.renderOrder = 2;
    gh.add(windshield);

    const fritBand = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.055, 0.045), mats.truckGlossBlackTrim);
    fritBand.position.set(0, 1.855, -0.715);
    fritBand.rotation.x = 0.72;
    gh.add(fritBand);

    // Black textured cowl grille panel + twin articulated windshield wiper arms
    const cowlPanel = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.052, 0.15), mats.tireRubber);
    cowlPanel.position.set(0, 1.33, -1.265);
    gh.add(cowlPanel);

    for (const [wx, rotZ] of [
      [-0.36, 0.08],
      [0.24, 0.04],
    ]) {
      const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.015, 0.018), mats.truckGlossBlackTrim);
      wiper.position.set(wx, 1.362, -1.245);
      wiper.rotation.z = rotZ;
      gh.add(wiper);
    }

    // Flush Tumblehome Side Door Windows (tilted at exact 14° inward tumblehome angle with tight pillar gaskets!)
    const tumbleTilt = Math.atan2(shX - rfX, 1.89 - 1.32); // ~0.248 rad
    for (const s of [-1, 1] as const) {
      if (!frontDoorsOpen) {
        // Front door window (omitted here when front doors are swung open on Final Trim!)
        const fWinShape = new THREE.Shape();
        fWinShape.moveTo(-1.24, -0.02);
        fWinShape.lineTo(-0.34, 0.02);
        fWinShape.lineTo(-0.34, 0.58);
        fWinShape.lineTo(-0.67, 0.58);
        fWinShape.closePath();

        const fWinGeo = new THREE.ShapeGeometry(fWinShape);
        fWinGeo.rotateY(s > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
        if (s > 0) {
          fWinGeo.scale(1, 1, -1);
        }
        const fWin = new THREE.Mesh(fWinGeo, mats.truckGlass);
        fWin.position.set(s * (shX - 0.006), 1.305, 0);
        fWin.rotation.z = s * tumbleTilt;
        fWin.renderOrder = 2;
        gh.add(fWin);

        // Contoured stepped F-150 window-sill beltline weatherstrip + polished chrome lower accent trim
        const beltTrim = new THREE.Mesh(
          s < 0 ? geo.beltlineLeft : geo.beltlineRight,
          mats.truckGlossBlackTrim,
        );
        gh.add(beltTrim);
        const beltChrome = new THREE.Mesh(
          s < 0 ? geo.beltlineChromeLeft : geo.beltlineChromeRight,
          mats.chromeHardware,
        );
        gh.add(beltChrome);
      } else {
        // Rear-door-only beltline trim when front doors are swung open
        const rearBelt = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, 0.74), mats.truckGlossBlackTrim);
        rearBelt.position.set(s * (shX + 0.015), 1.34, 0.03);
        gh.add(rearBelt);
      }

      // Rear SuperCrew door window hugging B-pillar and C-pillar flush (OEM deep smoked privacy glass)
      const rWinGeo = new THREE.PlaneGeometry(0.76, 0.56);
      rWinGeo.rotateY(s > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
      const rWin = new THREE.Mesh(rWinGeo, mats.truckPrivacyGlass);
      rWin.position.set(s * ((shX + rfX) * 0.5 - 0.004), 1.605, 0.035);
      rWin.rotation.z = s * tumbleTilt;
      rWin.renderOrder = 2;
      gh.add(rWin);

      // Upper gloss-black cant-rail window header weatherstrip gasket
      const topGasket = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.026, 1.08), mats.truckGlossBlackTrim);
      topGasket.position.set(s * (rfX + 0.005), 1.882, -0.14);
      gh.add(topGasket);
    }

    // Authentic Ford SecuriCode Backlit B-Pillar Keyless Entry Keypad (driver side -X flush on gloss-black B-pillar)
    const keypad = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 0.145), mats.truckKeypadMat);
    keypad.rotation.order = 'ZYX';
    keypad.rotation.y = -Math.PI * 0.5;
    keypad.rotation.z = -tumbleTilt;
    keypad.position.set(-0.903, 1.54, -0.332);
    gh.add(keypad);

    // Rear power-sliding cab backlight privacy glass + black perimeter slider tracks
    const rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.52), mats.truckPrivacyGlass);
    rearGlass.position.set(0, 1.61, 0.415);
    rearGlass.renderOrder = 2;
    gh.add(rearGlass);

    for (const sx of [-0.24, 0.24]) {
      const sliderTrack = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.5, 0.014), mats.tireRubber);
      sliderTrack.position.set(sx, 1.61, 0.428);
      gh.add(sliderTrack);
    }

    // Twin-panel panoramic smoked moonroof glass inset on crowned roof
    const moonroof = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.016, 0.78), mats.truckGlass);
    moonroof.position.set(0, 1.942, -0.14);
    gh.add(moonroof);

    // Aerodynamic shark-fin satellite antenna & LED CHMSL 3rd brake light + cargo lamps
    const fin = new THREE.Mesh(geo.sharkFin, mats.tireRubber);
    fin.position.set(0, 1.938, 0.28);
    gh.add(fin);

    const chmslHousing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.062, 0.045), mats.tireRubber);
    chmslHousing.position.set(0, 1.888, 0.445);
    gh.add(chmslHousing);
    const chmslRed = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.038, 0.02), mats.taillightRed);
    chmslRed.position.set(0, 1.888, 0.462);
    gh.add(chmslRed);
    for (const cx of [-0.145, 0.145]) {
      const cargoLamp = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.036, 0.02), mats.headlampLed);
      cargoLamp.position.set(cx, 1.888, 0.462);
      gh.add(cargoLamp);
    }
  }
}

/**
 * Builds the unmistakable 2024–2025 Ford F-150 Front Fascia:
 * recessed honeycomb grille, chrome perimeter frame, signature twin horizontal billet bars,
 * beveled Blue Oval emblem, C-Clamp LED DRL headlamps with twin stacked bi-LED projectors,
 * contoured wrap-around front bumper, LED fog lamps, forged recovery tow hooks & lower air dam.
 */
function addFordF150FrontFascia(
  parent: THREE.Group,
  mats: FordPlantMaterials,
  geo: FordVehicleGeoCache,
  bodyMat: THREE.Material,
  stage: TruckBuildStage,
  bodyOffsetY: number,
): void {
  const fascia = new THREE.Group();
  fascia.position.y = bodyOffsetY;
  parent.add(fascia);

  // Dark recessed radiator core backing tucked cleanly behind grille & headlamp buckets
  const coreSupport = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.44, 0.14), mats.tireRubber);
  coreSupport.position.set(0, 0.9, -2.455);
  fascia.add(coreSupport);

  if (stage === 'biw_shell' || stage === 'chassis_marriage') {
    // Bare front radiator core support & aluminum crash beam before fascia installation
    const crashBar = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.14, 0.12), mats.evBatterySilver);
    crashBar.position.set(0, 0.62, -2.54);
    fascia.add(crashBar);
    return;
  }

  // 0. Body-Colored Sculpted Lower Front Fascia Valance Cheek bridging smoothly under headlamps & grille into chrome bumper
  const lowerValance = new THREE.Mesh(geo.lowerFasciaValance, bodyMat);
  lowerValance.castShadow = true;
  lowerValance.receiveShadow = true;
  fascia.add(lowerValance);

  // 1. Multi-Layer Curved Ford 3D Honeycomb Grille + Gloss-Black Surround + Interlocking Twin Chrome Billet Bars
  const grilleMeshBack = new THREE.Mesh(geo.grilleBacking, mats.truckHoneycombGrilleMat);
  grilleMeshBack.position.set(0, 0.985, -2.558);
  fascia.add(grilleMeshBack);

  // Gloss-black sculpted outer grille perimeter surround (tightened flush to hood leading brow with zero shadow slot)
  const topSurround = new THREE.Mesh(geo.grilleFrameBar, mats.truckGlossBlackTrim);
  topSurround.scale.set(1.01, 1.32, 1.16);
  topSurround.position.set(0, 1.188, -2.584);
  fascia.add(topSurround);

  const botSurround = new THREE.Mesh(geo.grilleFrameBar, mats.truckGlossBlackTrim);
  botSurround.scale.set(0.99, 0.85, 0.9);
  botSurround.position.set(0, 0.805, -2.558);
  fascia.add(botSurround);

  // Fine bright chrome upper accent trim hugging hood leading brow
  const topChromeLip = new THREE.Mesh(geo.grilleFrameBar, mats.chromeHardware);
  topChromeLip.scale.set(0.98, 0.55, 0.76);
  topChromeLip.position.set(0, 1.16, -2.592);
  fascia.add(topChromeLip);

  // Signature twin full-width curved chamfered chrome F-150 Lariat grille bars + vertical interlocking C-endcaps
  for (const barY of [0.915, 1.055]) {
    const bar = new THREE.Mesh(geo.grilleBar, mats.chromeHardware);
    bar.position.set(0, barY, -2.584);
    fascia.add(bar);
  }
  for (const s of [-1, 1] as const) {
    const endCap = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.185, 0.042), mats.chromeHardware);
    endCap.position.set(s * 0.655, 0.985, -2.575);
    endCap.rotation.y = -s * 0.18;
    fascia.add(endCap);
  }

  // Sculpted Center Ford Blue Oval Emblem (Gloss Enamel Script Texture + Chrome Bezel + 360° Front Camera)
  const ovalBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.116, 0.122, 0.032, 22), mats.chromeHardware);
  ovalBezel.rotation.x = Math.PI * 0.5;
  ovalBezel.scale.set(1.52, 1.0, 0.74);
  ovalBezel.position.set(0, 0.985, -2.652);
  fascia.add(ovalBezel);

  const ovalFace = new THREE.Mesh(geo.ovalEmblemDisc, mats.fordOvalBadgeMat);
  ovalFace.rotation.y = Math.PI;
  ovalFace.position.set(0, 0.985, -2.67);
  fascia.add(ovalFace);

  const frontCamPod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.022, 10), mats.truckGlossBlackTrim);
  frontCamPod.rotation.x = Math.PI * 0.5;
  frontCamPod.position.set(0, 0.902, -2.658);
  fascia.add(frontCamPod);

  // 2. Iconic Ford F-150 Swept Corner-Wrap C-Clamp LED Headlamps with Optical Sapphire Bi-LED Projectors
  const isLit = stage === 'finished';
  const drlMat = isLit ? mats.headlampLed : mats.chromeHardware;
  const projectorOpticMat = isLit ? mats.truckHeadlampProjectorMat : mats.truckGlass;
  const amberMat = isLit || stage === 'trimmed' ? mats.andonAmberMat : mats.chromeHardware;

  for (const s of [-1, 1] as const) {
    const lampGrp = new THREE.Group();
    lampGrp.position.set(s * 0.725, 0.978, -2.555);
    fascia.add(lampGrp);

    // Sealed smoked gloss-black swept reflector bowl hugging the fender corner & grille cheek with zero gap
    const bucket = new THREE.Mesh(s < 0 ? geo.lampBucketLeft : geo.lampBucketRight, mats.truckGlossBlackTrim);
    lampGrp.add(bucket);

    // Illuminated swept corner-wrapping C-Clamp LED DRL tube
    const drl = new THREE.Mesh(s < 0 ? geo.drlLeft : geo.drlRight, drlMat);
    lampGrp.add(drl);

    // Dual Stacked Optical Bi-LED Projector Modules (Smoked Bezel + Chrome Halo + Sapphire Optic Lens + Core)
    for (const py of [-0.056, 0.056]) {
      const darkBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.058, 0.032, 16), mats.truckGlossBlackTrim);
      darkBezel.rotation.x = Math.PI * 0.5;
      darkBezel.scale.set(1.16, 1.0, 0.88);
      darkBezel.position.set(-s * 0.008, py, 0.015);
      lampGrp.add(darkBezel);

      const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.049, 0.034, 16), mats.chromeHardware);
      shroud.rotation.x = Math.PI * 0.5;
      shroud.scale.set(1.12, 1.0, 0.84);
      shroud.position.set(-s * 0.008, py, 0.008);
      lampGrp.add(shroud);

      const opticLens = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), projectorOpticMat);
      opticLens.scale.set(1.08, 0.86, 0.55);
      opticLens.position.set(-s * 0.008, py, -0.006);
      lampGrp.add(opticLens);

      if (isLit) {
        const innerCore = new THREE.Mesh(new THREE.CircleGeometry(0.018, 12), mats.headlampLed);
        innerCore.rotation.y = Math.PI;
        innerCore.position.set(-s * 0.008, py, -0.027);
        lampGrp.add(innerCore);
      }
    }

    // Sleek corner wrap-around Amber LED Side-Marker accent tucked behind the outer C-Clamp leg
    const amberMarker = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.16, 8), amberMat);
    amberMarker.scale.set(0.85, 1.0, 1.35);
    amberMarker.position.set(s * 0.109, 0.0, 0.082);
    lampGrp.add(amberMarker);

    // Clear swept curved polycarbonate outer headlamp cover lens wrapping cleanly around the fender
    const outerCover = new THREE.Mesh(s < 0 ? geo.lampLensLeft : geo.lampLensRight, mats.truckGlass);
    outerCover.renderOrder = 3;
    lampGrp.add(outerCover);
  }

  // 3. Sculpted Wrap-Around Contoured Front Chrome Bumper + Honeycomb Intercooler Intake + Recessed Fog Pods + Swept Chin Air Dam
  const frontBumper = new THREE.Mesh(geo.frontBumper, mats.chromeHardware);
  frontBumper.castShadow = true;
  frontBumper.receiveShadow = true;
  fascia.add(frontBumper);

  // Center recessed intercooler intake pocket with honeycomb radiator mesh & Michigan plate bracket
  const intakeRecess = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.135, 0.055), mats.truckHoneycombGrilleMat);
  intakeRecess.position.set(0, 0.598, -2.724);
  fascia.add(intakeRecess);

  const frontPlateFrame = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.16, 0.018), mats.truckGlossBlackTrim);
  frontPlateFrame.position.set(0, 0.598, -2.752);
  fascia.add(frontPlateFrame);

  const frontPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.285, 0.142), mats.truckLicensePlateMat);
  frontPlate.rotation.y = Math.PI;
  frontPlate.position.set(0, 0.598, -2.763);
  fascia.add(frontPlate);

  // Twin vertical gloss-black F-150 front bumper over-rider guard pads + 4 ultrasonic front parking sensors
  for (const s of [-1, 1] as const) {
    const overRider = new THREE.Mesh(geo.bumperGuard, mats.truckGlossBlackTrim);
    overRider.position.set(s * 0.265, 0.605, -2.735);
    fascia.add(overRider);

    for (const [sx, sz] of [
      [s * 0.37, -2.742],
      [s * 0.61, -2.705],
    ]) {
      const sensor = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.016, 8), mats.truckGlossBlackTrim);
      sensor.rotation.x = Math.PI * 0.5;
      sensor.position.set(sx, 0.605, sz);
      fascia.add(sensor);
    }
  }

  // Swept curved aerodynamic lower chin air dam + front aluminum skid plate
  const airDam = new THREE.Mesh(geo.curvedAirDam, mats.tireRubber);
  fascia.add(airDam);

  const skidPlate = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.04, 0.36), mats.evBatterySilver);
  skidPlate.position.set(0, 0.38, -2.35);
  skidPlate.rotation.x = 0.28;
  fascia.add(skidPlate);

  // Forged front recovery tow hooks + sculpted recessed gloss-black fog-lamp pockets with clean horizontal LED bars
  for (const s of [-1, 1] as const) {
    const towLoop = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.015, 8, 14), mats.truckGlossBlackTrim);
    towLoop.rotation.x = Math.PI * 0.5;
    towLoop.position.set(s * 0.47, 0.535, -2.715);
    fascia.add(towLoop);

    const fogGrp = new THREE.Group();
    fogGrp.position.set(s * 0.725, 0.598, -2.648);
    fogGrp.rotation.y = -s * 0.24;
    fascia.add(fogGrp);

    const fogBezel = new THREE.Mesh(geo.fogBezel, mats.truckGlossBlackTrim);
    fogGrp.add(fogBezel);

    const fogLed = new THREE.Mesh(geo.fogLed, drlMat);
    fogLed.position.set(0, 0, -0.018);
    fogGrp.add(fogLed);

    const fogGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.082), mats.truckGlass);
    fogGlass.rotation.y = Math.PI;
    fogGlass.position.set(0, 0, -0.034);
    fogGlass.renderOrder = 3;
    fogGrp.add(fogGlass);
  }
}

/**
 * Builds the Sculpted Pickup Bed Interior, Stamped Contoured Tailgate, Swept 3D C-Blade LED Taillights,
 * FX4 Bedside Decals, Michigan Plate, Wrap-Around Step Bumper, Class IV Tow Hitch & Rolled-Edge Exhaust Tip.
 */
function addFordF150RearBedAndTailgate(
  parent: THREE.Group,
  mats: FordPlantMaterials,
  geo: FordVehicleGeoCache,
  bodyMat: THREE.Material,
  stage: TruckBuildStage,
  bodyOffsetY: number,
): void {
  const rear = new THREE.Group();
  rear.position.y = bodyOffsetY;
  parent.add(rear);

  // 1. Corrugated Recessed Pickup Bed Floor + Inner Wheel-House Humps + Front Bed Bulkhead
  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.1, 2.08), mats.tireRubber);
  bedFloor.position.set(0, 0.69, 1.52);
  bedFloor.receiveShadow = true;
  rear.add(bedFloor);

  for (let rx = -0.6; rx <= 0.601; rx += 0.24) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.024, 1.98), mats.tireRubber);
    rib.position.set(rx, 0.752, 1.52);
    rear.add(rib);
  }

  const bedFrontWall = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.62, 0.08), mats.tireRubber);
  bedFrontWall.position.set(0, 1.02, 0.5);
  rear.add(bedFrontWall);

  // Sculpted inner bed wheel-house humps + black molded bed-rail caps
  for (const s of [-1, 1] as const) {
    const wheelHouse = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.26, 14, 1, false, 0, Math.PI),
      mats.tireRubber,
    );
    wheelHouse.rotation.z = Math.PI * 0.5;
    wheelHouse.position.set(s * 0.74, 0.72, FORD_F150_SPECS.rearAxleZ);
    rear.add(wheelHouse);

    const railCap = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.036, 2.1), mats.tireRubber);
    railCap.position.set(s * 0.87, 1.355, 1.53);
    rear.add(railCap);
  }

  // 2. Sculpted Lofted Contoured Tailgate (lowered on twin braided steel cables during Final Trim, closed on Finished!)
  const isTailgateOpen = stage === 'trimmed';
  const tgXf = computeOpenTailgateTransform(isTailgateOpen ? 1.24 : 0);
  const [tgHx, tgHy, tgHz] = tgXf.hingePos;

  const tailgatePivot = new THREE.Group();
  tailgatePivot.position.set(tgHx, tgHy, tgHz);
  tailgatePivot.rotation.x = tgXf.rotationX;
  rear.add(tailgatePivot);

  const tailgateLocal = new THREE.Group();
  tailgateLocal.position.set(-tgHx, -tgHy, -tgHz);
  tailgatePivot.add(tailgateLocal);

  const tailgateMain = new THREE.Mesh(geo.tailgate, bodyMat);
  tailgateMain.castShadow = true;
  tailgateMain.receiveShadow = true;
  tailgateLocal.add(tailgateMain);

  const tailgateLip = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.042, 0.135), mats.tireRubber);
  tailgateLip.position.set(0, 1.358, 2.585);
  tailgateLocal.add(tailgateLip);

  if (isTailgateOpen) {
    // Sprayed inner tailgate work-surface liner + rugged Ford FDRS OBD-II diagnostic tablet + twin steel support cables
    const innerWorkPad = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.54, 0.026), mats.tireRubber);
    innerWorkPad.position.set(0, 1.03, 2.555);
    tailgateLocal.add(innerWorkPad);

    const tabletGrp = new THREE.Group();
    tabletGrp.position.set(0.28, 1.05, 2.522);
    tabletGrp.rotation.set(0.18, 0, -0.14);
    tailgateLocal.add(tabletGrp);

    const tabletBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.21, 0.026), mats.safetyYellow);
    tabletGrp.add(tabletBody);

    const tabletScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.165), mats.cockpitSyncScreenMat);
    tabletScreen.rotation.y = Math.PI;
    tabletScreen.position.set(0, 0, -0.015);
    tabletGrp.add(tabletScreen);

    for (const s of [-1, 1] as const) {
      const pBed = new THREE.Vector3(s * 0.815, 1.18, 2.48);
      const [cx, cy, cz] = tgXf.transformPoint([s * 0.815, 1.16, 2.56]);
      const pGate = new THREE.Vector3(cx, cy, cz);
      const delta = new THREE.Vector3().subVectors(pGate, pBed);
      const cable = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0055, 0.0055, delta.length(), 6),
        mats.conduitGalvanized,
      );
      cable.position.copy(pBed).addScaledVector(delta, 0.5);
      cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
      rear.add(cable);
    }
  }

  if (stage === 'trimmed' || stage === 'finished') {
    // Embossed Satin-Chrome `F - 1 5 0` Tailgate Applique, Handle + Backup Camera & Ford Blue Oval Emblem
    const applique = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.175, 0.032), mats.truckTailgateStampMat);
    applique.position.set(0, 1.05, 2.608);
    tailgateLocal.add(applique);

    const handle = new THREE.Mesh(geo.tailgateHandle, mats.truckGlossBlackTrim);
    handle.position.set(0, 1.255, 2.615);
    tailgateLocal.add(handle);

    const rearCam = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.02, 8), mats.chromeHardware);
    rearCam.rotation.x = Math.PI * 0.5;
    rearCam.position.set(0, 1.242, 2.642);
    tailgateLocal.add(rearCam);

    const rearOvalBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.092, 0.028, 20), mats.chromeHardware);
    rearOvalBezel.rotation.x = Math.PI * 0.5;
    rearOvalBezel.scale.set(1.5, 1.0, 0.72);
    rearOvalBezel.position.set(0, 1.18, 2.626);
    tailgateLocal.add(rearOvalBezel);

    const rearOval = new THREE.Mesh(geo.ovalEmblemDisc, mats.fordOvalBadgeMat);
    rearOval.scale.setScalar(0.74);
    rearOval.position.set(0, 1.18, 2.644);
    tailgateLocal.add(rearOval);

    // Interior BoxLink steel tie-down cleats, LED corner bed lamps, stake-pocket caps & Pro-Power Onboard panel
    for (const s of [-1, 1] as const) {
      for (const cz of [0.85, 2.15]) {
        const cleat = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.068, 0.095), mats.chassisFrameBlack);
        cleat.position.set(s * 0.785, 1.12, cz);
        rear.add(cleat);
      }
      const bedLed = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.082, 0.038), mats.headlampLed);
      bedLed.position.set(s * 0.79, 1.23, 2.38);
      rear.add(bedLed);

      for (const pz of [0.64, 2.42]) {
        const stakeCap = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.014, 0.085), mats.truckGlossBlackTrim);
        stakeCap.position.set(s * 0.87, 1.376, pz);
        rear.add(stakeCap);
      }
    }
    const proPowerPanel = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.16, 0.18), mats.truckGlossBlackTrim);
    proPowerPanel.position.set(-0.79, 1.04, 2.34);
    rear.add(proPowerPanel);

    const proPowerLed = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.016), mats.andonGreenMat);
    proPowerLed.position.set(-0.775, 1.085, 2.31);
    rear.add(proPowerLed);

    // Flush body-colored driver-side fuel filler door with subtle dark hairline perimeter shut-line seam
    const fuelX = -(evaluateF150BodyHalfWidth(1.06, 0.94) - 0.002);
    const fuelSeam = new THREE.Mesh(geo.fuelDoorSeam, mats.truckGlossBlackTrim);
    fuelSeam.position.set(fuelX, 1.06, 0.94);
    rear.add(fuelSeam);

    const fuelCap = new THREE.Mesh(geo.fuelDoorSeam, bodyMat);
    fuelCap.scale.set(1.05, 0.93, 0.93);
    fuelCap.position.set(fuelX - 0.004, 1.06, 0.94);
    rear.add(fuelCap);

    // Authentic FX4 4x4 OFF-ROAD conformal curved bedside quarter decals hugging the outer bed panels
    for (const s of [-1, 1] as const) {
      const fx4Decal = new THREE.Mesh(
        s < 0 ? geo.fx4DecalLeft : geo.fx4DecalRight,
        mats.truckBedsideDecalMat,
      );
      rear.add(fx4Decal);
    }

    // Swept Corner-Wrap 3D C-Blade LED Taillight Assemblies (zero boxy blocks!)
    const tailMat = stage === 'finished' ? mats.taillightRed : mats.toolChestRed;
    for (const s of [-1, 1] as const) {
      const tlGrp = new THREE.Group();
      tlGrp.position.set(s * 0.85, 1.055, 2.578);
      rear.add(tlGrp);

      const housing = new THREE.Mesh(
        s < 0 ? geo.tailHousingLeft : geo.tailHousingRight,
        mats.truckGlossBlackTrim,
      );
      tlGrp.add(housing);

      // Sculpted ruby-red C-Blade LED light guide
      const blade = new THREE.Mesh(s < 0 ? geo.tailBladeLeft : geo.tailBladeRight, tailMat);
      tlGrp.add(blade);

      // White reverse lamp center bar
      const revLamp = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.05, 0.022), mats.headlampLed);
      revLamp.position.set(-s * 0.01, -0.02, 0.015);
      tlGrp.add(revLamp);

      // Curved corner-wrapping smoked polycarbonate outer taillight lens
      const outerLens = new THREE.Mesh(
        s < 0 ? geo.tailLensLeft : geo.tailLensRight,
        mats.truckGlass,
      );
      outerLens.renderOrder = 3;
      tlGrp.add(outerLens);
    }

    // Wrap-Around Rear Step Bumper, Step Pad, Michigan Manufacturer Plate, Class IV Hitch & Rolled-Edge Chrome Exhaust Tip
    const rearBumper = new THREE.Mesh(geo.rearBumper, mats.chromeHardware);
    rearBumper.castShadow = true;
    rearBumper.receiveShadow = true;
    rear.add(rearBumper);

    const stepPad = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.036, 0.155), mats.tireRubber);
    stepPad.position.set(0, 0.725, 2.63);
    rear.add(stepPad);

    const plateRecess = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.165, 0.05), mats.truckGlossBlackTrim);
    plateRecess.position.set(0, 0.6, 2.71);
    rear.add(plateRecess);

    const rearPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.15), mats.truckLicensePlateMat);
    rearPlate.position.set(0, 0.6, 2.738);
    rear.add(rearPlate);

    // 4 recessed rear ultrasonic backup parking-sensor rings across chrome step bumper
    for (const s of [-1, 1] as const) {
      for (const [sx, sz] of [
        [s * 0.34, 2.752],
        [s * 0.71, 2.705],
      ]) {
        const rSensor = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.016, 8), mats.truckGlossBlackTrim);
        rSensor.rotation.x = Math.PI * 0.5;
        rSensor.position.set(sx, 0.612, sz);
        rear.add(rSensor);
      }
    }

    const hitchTube = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.18), mats.chassisFrameBlack);
    hitchTube.position.set(0, 0.44, 2.6);
    rear.add(hitchTube);

    // 7-Pin / 4-Pin hinged trailer tow wiring connector plug + twin safety-chain tow loops
    const towPlug = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.064, 0.032), mats.truckGlossBlackTrim);
    towPlug.position.set(-0.245, 0.6, 2.734);
    rear.add(towPlug);

    for (const sx of [-0.11, 0.11]) {
      const chainLoop = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 6, 12), mats.chassisFrameBlack);
      chainLoop.position.set(sx, 0.44, 2.67);
      rear.add(chainLoop);
    }

    const exhaustTip = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.05, 0.28, 16), mats.chromeHardware);
    exhaustTip.rotation.x = Math.PI * 0.46;
    exhaustTip.rotation.z = -0.18;
    exhaustTip.scale.set(1.22, 1.0, 0.85);
    exhaustTip.position.set(0.66, 0.42, 2.54);
    rear.add(exhaustTip);

    const exhaustBore = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.29, 12), mats.truckGlossBlackTrim);
    exhaustBore.rotation.x = Math.PI * 0.46;
    exhaustBore.rotation.z = -0.18;
    exhaustBore.scale.set(1.2, 1.0, 0.83);
    exhaustBore.position.set(0.662, 0.419, 2.546);
    rear.add(exhaustBore);
  } else {
    // Bare BIW taillight pocket cavities, wiring grommets, stamped inner bed stiffening ribs & CMM datum targets
    for (const s of [-1, 1] as const) {
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.4, 0.05), mats.tireRubber);
      pocket.position.set(s * 0.87, 1.06, 2.58);
      rear.add(pocket);

      const grommet = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 10), mats.chassisFrameBlack);
      grommet.rotation.x = Math.PI * 0.5;
      grommet.position.set(s * 0.87, 0.96, 2.6);
      rear.add(grommet);

      for (const rz of [0.92, 1.52, 2.14]) {
        const innerRib = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.52, 0.06), mats.truckPrimerEcoat);
        innerRib.position.set(s * 0.79, 1.04, rz);
        rear.add(innerRib);
      }

      if (stage === 'biw_shell') {
        const bedDatum = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.12), mats.truckLaserTargetMat);
        bedDatum.rotation.y = s > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        bedDatum.position.set(s * (evaluateF150BodyHalfWidth(1.16, 2.05) + 0.008), 1.16, 2.05);
        rear.add(bedDatum);
      }
    }
  }
}

/**
 * Adds aerodynamic sculpted side tow mirrors, beveled chrome pull-grip door handles, louvered fender vent badges,
 * sculpted beveled running boards with grip treads, and barrel-curved surface-conforming door panel shut-lines.
 */
function addExteriorSideDetails(
  parent: THREE.Group,
  mats: FordPlantMaterials,
  geo: FordVehicleGeoCache,
  bodyMat: THREE.Material,
  bodyOffsetY: number,
  frontDoorsOpen = false,
): void {
  const details = new THREE.Group();
  details.position.y = bodyOffsetY;
  parent.add(details);

  for (const s of [-1, 1] as const) {
    // 1. Sleek Swept-Back Aerodynamic Two-Tone Power-Fold Tow Mirror (swings with open front doors on Trimmed)
    if (!frontDoorsOpen) {
      const mirrorGrp = new THREE.Group();
      mirrorGrp.position.set(s * 0.915, 1.335, -0.96);
      details.add(mirrorGrp);

      const sailMount = new THREE.Mesh(geo.mirrorSail, mats.truckGlossBlackTrim);
      sailMount.rotation.z = s * 0.22;
      mirrorGrp.add(sailMount);

      const arm = new THREE.Mesh(geo.mirrorArm, mats.truckGlossBlackTrim);
      arm.position.set(s * 0.085, 0.012, 0.02);
      arm.rotation.y = -s * 0.18;
      mirrorGrp.add(arm);

      const mirrorHead = new THREE.Group();
      mirrorHead.position.set(s * 0.185, 0.045, 0.042);
      mirrorHead.rotation.y = -s * 0.14;
      mirrorGrp.add(mirrorHead);

      const lowerCap = new THREE.Mesh(geo.mirrorLowerCap, mats.truckGlossBlackTrim);
      lowerCap.position.set(0, -0.024, 0);
      mirrorHead.add(lowerCap);

      const upperCap = new THREE.Mesh(geo.mirrorUpperCap, bodyMat);
      upperCap.position.set(0, 0.042, 0.002);
      mirrorHead.add(upperCap);

      const amberStrip = new THREE.Mesh(new THREE.BoxGeometry(0.148, 0.012, 0.014), mats.andonAmberMat);
      amberStrip.position.set(0, 0.01, -0.058);
      mirrorHead.add(amberStrip);

      const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.13), mats.chromeHardware);
      mirrorGlass.position.set(0, 0.008, 0.068);
      mirrorHead.add(mirrorGlass);
    }

    // 2. Sculpted Chrome & Gloss-Black Crew-Cab Pull-Grip Door Handles (rear-only here when front doors are swung open)
    const handleZs = frontDoorsOpen ? [0.12] : [-0.54, 0.12];
    for (const hz of handleZs) {
      const xSkin = evaluateF150BodyHalfWidth(1.15, hz);
      const pocket = new THREE.Mesh(geo.doorHandleCup, mats.truckGlossBlackTrim);
      pocket.position.set(s * (xSkin - 0.002), 1.15, hz);
      details.add(pocket);

      const handleBar = new THREE.Mesh(geo.doorHandleGrip, mats.chromeHardware);
      handleBar.position.set(s * (xSkin + 0.018), 1.154, hz);
      details.add(handleBar);
    }

    // 3. F-150 Signature Louvered Front Fender Side Vent Badge (`F-150 LARIAT 4x4`) behind front wheel arch
    const ventX = evaluateF150BodyHalfWidth(1.17, -1.24);
    const ventBadge = new THREE.Mesh(geo.fenderVent, mats.truckGlossBlackTrim);
    ventBadge.position.set(s * (ventX - 0.002), 1.17, -1.24);
    details.add(ventBadge);
    const ventFace = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.095), mats.truckFenderBadgeMat);
    ventFace.rotation.y = s > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    ventFace.position.set(s * (ventX + 0.024), 1.17, -1.24);
    details.add(ventFace);

    // 4. Barrel-Curved Surface-Conforming Crew-Cab Door & Cab-to-Bed Panel Shut-Lines
    if (!frontDoorsOpen) {
      details.add(new THREE.Mesh(s < 0 ? geo.shutFrontLeft : geo.shutFrontRight, mats.truckGlossBlackTrim));
    }
    details.add(new THREE.Mesh(s < 0 ? geo.shutMidLeft : geo.shutMidRight, mats.truckGlossBlackTrim));
    details.add(new THREE.Mesh(s < 0 ? geo.shutRearLeft : geo.shutRearRight, mats.truckGlossBlackTrim));

    // 5. Sculpted Beveled Oval-Profile Step Running Boards with Rubber Grip Treads & Chrome Bullnose Edge
    const stepDeck = new THREE.Mesh(geo.runningBoardDeck, mats.tireRubber);
    stepDeck.position.set(s * 0.985, 0.432, -0.18);
    stepDeck.castShadow = true;
    details.add(stepDeck);

    const stepChrome = new THREE.Mesh(geo.runningBoardChrome, mats.chromeHardware);
    stepChrome.position.set(s * 1.072, 0.432, -0.18);
    details.add(stepChrome);

    for (const bz of [-0.95, 0.0, 0.65]) {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.042, 0.072), mats.chassisFrameBlack);
      bracket.position.set(s * 0.84, 0.45, bz);
      details.add(bracket);
    }

    // 6. Contoured Molded Matte-Black Splash Mudflaps behind all 4 wheel arches
    for (const wz of [FORD_F150_SPECS.frontAxleZ, FORD_F150_SPECS.rearAxleZ]) {
      const flap = new THREE.Mesh(geo.mudflap, mats.tireRubber);
      flap.position.set(s * 0.86, 0.36, wz + 0.49);
      details.add(flap);
    }
  }
}

/**
 * Builds the detailed boxed ladder frame, front independent coil-over suspension,
 * rear live axle + leaf springs + differential, driveshaft, EcoBoost V6 / EV powertrain & exhaust system.
 */
function addChassisAndSuspension(
  parent: THREE.Group,
  mats: FordPlantMaterials,
  geo: FordVehicleGeoCache,
  stage: TruckBuildStage,
  axleY: number,
): void {
  const chassis = new THREE.Group();
  parent.add(chassis);

  // Boxed high-strength steel ladder frame rails & tubular crossmembers
  for (const fx of [-0.45, 0.45]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 4.92), mats.chassisFrameBlack);
    rail.position.set(fx, axleY + 0.09, 0.02);
    rail.castShadow = true;
    rail.receiveShadow = true;
    chassis.add(rail);
  }
  for (const cz of [-2.28, -1.62, -0.55, 0.55, 1.68, 2.34]) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.11, 0.13), mats.chassisFrameBlack);
    cross.position.set(0, axleY + 0.09, cz);
    chassis.add(cross);
  }

  // Front double-wishbone independent suspension arms + red FX4 coil-over struts
  for (const s of [-1, 1] as const) {
    const lowerArm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.055, 0.14), mats.alloyRim);
    lowerArm.position.set(s * 0.62, axleY - 0.02, FORD_F150_SPECS.frontAxleZ);
    chassis.add(lowerArm);

    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.042, 0.1), mats.chassisFrameBlack);
    upperArm.position.set(s * 0.6, axleY + 0.22, FORD_F150_SPECS.frontAxleZ);
    chassis.add(upperArm);

    const coil = new THREE.Mesh(geo.coilSpring, mats.conduitGalvanized);
    coil.position.set(s * 0.64, axleY + 0.02, FORD_F150_SPECS.frontAxleZ);
    chassis.add(coil);

    const strutDamper = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.38, 8), mats.toolChestRed);
    strutDamper.position.set(s * 0.64, axleY + 0.2, FORD_F150_SPECS.frontAxleZ);
    chassis.add(strutDamper);
  }

  // Rear solid live axle tube, finned differential housing, driveshaft, leaf springs & red FX4 monotube shocks
  const rearAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 1.62, 12), mats.chassisFrameBlack);
  rearAxle.rotation.z = Math.PI * 0.5;
  rearAxle.position.set(0, axleY, FORD_F150_SPECS.rearAxleZ);
  chassis.add(rearAxle);

  const diffHousing = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), mats.chassisFrameBlack);
  diffHousing.position.set(0.06, axleY, FORD_F150_SPECS.rearAxleZ);
  chassis.add(diffHousing);

  const driveshaft = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 2.05, 10), mats.alloyRim);
  driveshaft.rotation.x = Math.PI * 0.5;
  driveshaft.position.set(0.03, axleY + 0.06, 0.62);
  chassis.add(driveshaft);

  for (const s of [-1, 1] as const) {
    const leafPack = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.055, 1.18), mats.chassisFrameBlack);
    leafPack.position.set(s * 0.56, axleY + 0.08, FORD_F150_SPECS.rearAxleZ);
    chassis.add(leafPack);

    // Angled red FOX / FX4 monotube off-road shock absorber behind rear axle
    const rearShock = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.44, 8), mats.toolChestRed);
    rearShock.position.set(s * 0.52, axleY + 0.22, FORD_F150_SPECS.rearAxleZ + 0.14);
    rearShock.rotation.x = -0.34;
    chassis.add(rearShock);
  }

  // 10R80 Cast-Aluminum 10-Speed Transmission + 4x4 Transfer Case + 36-Gal Fuel Tank w/ Straps
  const transCase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.78, 10), mats.evBatterySilver);
  transCase.rotation.x = Math.PI * 0.5;
  transCase.position.set(0, axleY + 0.14, -0.78);
  chassis.add(transCase);

  const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 1.38), mats.tireRubber);
  fuelTank.position.set(-0.24, axleY + 0.09, 0.42);
  chassis.add(fuelTank);

  for (const sz of [0.02, 0.82]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.24, 0.045), mats.conduitGalvanized);
    strap.position.set(-0.24, axleY + 0.09, sz);
    chassis.add(strap);
  }

  // Detailed 3.5L EcoBoost V6 Twin-Turbo Engine Bay (visible on Chassis Marriage & Open-Hood Trimmed trucks!)
  if (stage !== 'biw_shell') {
    const engineGrp = new THREE.Group();
    engineGrp.position.y = axleY;
    chassis.add(engineGrp);

    // Cast aluminum V6 short-block + ribbed front timing cover & serpentine accessory pulleys
    const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.4, 0.72), mats.evBatterySilver);
    engineBlock.position.set(0, 0.34, -1.58);
    engineGrp.add(engineBlock);

    for (const [px, py, pr] of [[0, 0.26, 0.07], [-0.14, 0.42, 0.045], [0.15, 0.38, 0.05]]) {
      const pulley = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr, 0.032, 12), mats.chassisFrameBlack);
      pulley.rotation.x = Math.PI * 0.5;
      pulley.position.set(px, py, -1.96);
      engineGrp.add(pulley);
    }

    // Dual-bank 60° V6 composite valve covers + 6 ignition coil packs + twin silver turbocharger scrolls
    for (const s of [-1, 1] as const) {
      const valveCover = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.62), mats.truckGlossBlackTrim);
      valveCover.position.set(s * 0.24, 0.52, -1.58);
      valveCover.rotation.z = -s * 0.45;
      engineGrp.add(valveCover);

      const turboScroll = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.14, 12), mats.alloyRim);
      turboScroll.rotation.x = Math.PI * 0.5;
      turboScroll.position.set(s * 0.34, 0.34, -1.56);
      engineGrp.add(turboScroll);

      // Curved aluminum intercooler charge pipe + cobalt-blue silicone coupler boot
      const chargePipe = new THREE.Mesh(s < 0 ? geo.chargePipeLeft : geo.chargePipeRight, mats.alloyRim);
      engineGrp.add(chargePipe);

      const siliconeBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.09, 10), mats.truckSiliconeBlueMat);
      siliconeBoot.rotation.x = Math.PI * 0.5;
      siliconeBoot.position.set(s * 0.27, 0.56, -1.96);
      engineGrp.add(siliconeBoot);
    }

    // Sculpted Ford 3.5L EcoBoost Twin-Turbo V6 Intake Cover with Graphic Top Plate & Brushed Chrome Rails
    const intakeCover = new THREE.Mesh(geo.intakeCover, mats.truckGlossBlackTrim);
    intakeCover.position.set(0, 0.68, -1.56);
    engineGrp.add(intakeCover);

    const coverGraphic = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.56), mats.truckEngineCoverMat);
    coverGraphic.rotation.x = -Math.PI * 0.5;
    coverGraphic.position.set(0, 0.768, -1.56);
    engineGrp.add(coverGraphic);

    for (const sx of [-0.24, 0.24]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.018, 0.54), mats.chromeHardware);
      rib.position.set(sx, 0.765, -1.56);
      engineGrp.add(rib);
    }

    // Yellow oil dipstick pull-loop, 5W-30 yellow oil filler cap, aluminum A/C hard line & upper coolant hose
    const dipstickLoop = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 12), mats.safetyYellow);
    dipstickLoop.position.set(-0.32, 0.72, -1.72);
    engineGrp.add(dipstickLoop);

    const dipstickTube = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.2, 6), mats.chassisFrameBlack);
    dipstickTube.position.set(-0.32, 0.61, -1.72);
    engineGrp.add(dipstickTube);

    const oilCap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.024, 10), mats.safetyYellow);
    oilCap.position.set(0.25, 0.63, -1.79);
    engineGrp.add(oilCap);

    engineGrp.add(new THREE.Mesh(geo.acHardLine, mats.chromeHardware));
    engineGrp.add(new THREE.Mesh(geo.radiatorHose, mats.tireRubber));

    for (const [cx, cy, cz] of [
      [-0.12, 0.65, -1.91],
      [-0.4, 0.6, -2.23],
    ]) {
      const hoseClamp = new THREE.Mesh(new THREE.TorusGeometry(0.023, 0.004, 6, 12), mats.chromeHardware);
      hoseClamp.position.set(cx, cy, cz);
      engineGrp.add(hoseClamp);
    }

    // Upper firewall braided wire-loom harness conduit
    const wireLoom = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.24, 8), mats.tireRubber);
    wireLoom.rotation.z = Math.PI * 0.5;
    wireLoom.position.set(0, 0.74, -1.24);
    engineGrp.add(wireLoom);

    // Front aluminum radiator core + twin cooling fan shrouds + top core-support emissions label
    const radiator = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.46, 0.09), mats.conduitGalvanized);
    radiator.position.set(0, 0.44, -2.26);
    engineGrp.add(radiator);

    const coreLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.075), mats.truckBuildSheetMat);
    coreLabel.rotation.x = -Math.PI * 0.5;
    coreLabel.position.set(0.24, 0.68, -2.26);
    engineGrp.add(coreLabel);

    for (const fx of [-0.26, 0.26]) {
      const fanRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 6, 14), mats.tireRubber);
      fanRing.position.set(fx, 0.44, -2.2);
      engineGrp.add(fanRing);
    }

    // 12V AGM Battery with bright red positive terminal cap (driver corner) + Cold-Air Intake Box (passenger corner)
    const battery = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.22), mats.tireRubber);
    battery.position.set(-0.56, 0.56, -2.02);
    engineGrp.add(battery);
    const battRedCap = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.04, 0.06), mats.toolChestRed);
    battRedCap.position.set(-0.48, 0.67, -1.97);
    engineGrp.add(battRedCap);

    const airBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.34), mats.truckGlossBlackTrim);
    airBox.position.set(0.56, 0.56, -1.96);
    engineGrp.add(airBox);

    // Translucent coolant expansion degas tank + blue washer fluid cap + driver firewall brake booster
    const coolantTank = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), mats.truckTransitWrapMat);
    coolantTank.scale.set(1.1, 0.85, 1.35);
    coolantTank.position.set(-0.54, 0.64, -1.48);
    engineGrp.add(coolantTank);

    const washerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.025, 8), mats.truckSiliconeBlueMat);
    washerCap.position.set(0.58, 0.66, -2.2);
    engineGrp.add(washerCap);

    const brakeBooster = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 14), mats.chassisFrameBlack);
    brakeBooster.rotation.x = Math.PI * 0.5;
    brakeBooster.position.set(-0.46, 0.64, -1.24);
    engineGrp.add(brakeBooster);
  }

  const underTray = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.09, 1.85), mats.evBatterySilver);
  underTray.position.set(0, axleY + 0.02, -0.02);
  chassis.add(underTray);

  // Curved Stainless Exhaust Pipe + Catalytic Converter + Muffler
  const exhaustMesh = new THREE.Mesh(geo.exhaustPipe, mats.conduitGalvanized);
  exhaustMesh.position.y = axleY;
  chassis.add(exhaustMesh);

  const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.62, 10), mats.conduitGalvanized);
  muffler.rotation.x = Math.PI * 0.5;
  muffler.position.set(0.55, axleY + 0.03, 0.72);
  chassis.add(muffler);

  // Ergonomic skillet scissor-lift cradle pads & hydraulic marriage alignment pins on BIW & Marriage stages
  if (stage === 'biw_shell' || stage === 'chassis_marriage') {
    for (const lz of [-1.25, 1.25]) {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.11, 0.24), mats.safetyYellow);
      pad.position.set(0, axleY - 0.04, lz);
      chassis.add(pad);
      for (const lx of [-0.42, 0.42]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, Math.max(0.08, axleY - 0.04), 0.14), mats.structuralSteel);
        strut.position.set(lx, (axleY - 0.04) * 0.5, lz);
        chassis.add(strut);
      }
    }
    if (stage === 'chassis_marriage') {
      // Bright yellow precision vertical body-drop alignment pins bridging chassis mounts to elevated body
      for (const px of [-0.52, 0.52]) {
        for (const pz of [-1.1, 0.35, 1.55]) {
          const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.34, 8), mats.safetyYellow);
          pin.position.set(px, axleY + 0.22, pz);
          chassis.add(pin);
        }
      }
    }
  }
}

/**
 * Photorealistic Sculpted 2024–2025 Ford F-150 SuperCrew 4x4 Pickup Truck across all 4 assembly stages:
 * - `biw_shell`: E-coat primed sculpted body-in-white with open hoodless engine bay, stamped shock towers & VIN traveler
 * - `chassis_marriage`: Elevated painted body being married onto full rolling EcoBoost V6 chassis w/ open hood & transit film
 * - `trimmed`: Active Final Trim truck with propped-open hood on gas struts, full 3.5L EcoBoost V6 bay, quilted fender mats & build sheet
 * - `finished`: Quality-audit ready showroom truck with flush closed hood, optical Matrix LED headlamps, radial tires & embossed tailgate
 */
export function buildSculptedFordPickupTruck(
  mats: FordPlantMaterials,
  stage: TruckBuildStage,
  paintMat: THREE.MeshPhysicalMaterial,
  name: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const geo = getVehicleGeoCache(mats);
  const bodyMat: THREE.Material = stage === 'biw_shell' ? mats.truckPrimerEcoat : paintMat;
  const wheelR = FORD_F150_SPECS.wheelRadius;
  const axleY = stage === 'biw_shell' ? 0.58 : wheelR;
  const bodyOffsetY = stage === 'biw_shell' ? 0.16 : stage === 'chassis_marriage' ? 0.2 : 0.0;
  const isTrimmedOrFinished = stage === 'trimmed' || stage === 'finished';

  // Ground contact shadow disc
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 20), mats.aoCircleMat);
  shadow.rotation.x = -Math.PI * 0.5;
  shadow.scale.set(1.38, 3.12, 1);
  shadow.position.y = 0.018;
  shadow.name = `${name}_ContactAO`;
  g.add(shadow);

  // 1. Boxed Ladder Frame, Independent Front Coil-Over Struts, Live Rear Axle, EcoBoost V6 & Exhaust
  addChassisAndSuspension(g, mats, geo, stage, axleY);

  // 2. Sculpted Barrel-Curved Body Flanks WITH True Open Wheel-Arch Cutouts & Stage-Authentic Door Apertures
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = bodyOffsetY;
  g.add(bodyGroup);

  const isDoorsOff = stage === 'biw_shell' || stage === 'chassis_marriage';
  const isFrontDoorsOpen = stage === 'trimmed';

  const leftFlankGeo = isDoorsOff
    ? geo.flankDoorsOffLeft
    : isFrontDoorsOpen
      ? geo.flankFrontOpenLeft
      : geo.flankLeft;
  const rightFlankGeo = isDoorsOff
    ? geo.flankDoorsOffRight
    : isFrontDoorsOpen
      ? geo.flankFrontOpenRight
      : geo.flankRight;

  const flankL = new THREE.Mesh(leftFlankGeo, bodyMat);
  flankL.castShadow = true;
  flankL.receiveShadow = true;
  bodyGroup.add(flankL);

  const flankR = new THREE.Mesh(rightFlankGeo, bodyMat);
  flankR.castShadow = true;
  flankR.receiveShadow = true;
  bodyGroup.add(flankR);

  // Active Final Trim: Sculpted Pivoted Front Doors Swung Open at Realistic Asymmetric Shop Angles (driver 49°, passenger 54°)
  if (isFrontDoorsOpen) {
    bodyGroup.add(buildSculptedOpenFrontDoor(mats, geo, bodyMat, -1, 0.86));
    bodyGroup.add(buildSculptedOpenFrontDoor(mats, geo, bodyMat, 1, 0.94));
  }

  // Stamped inner engine-bay fender apron rails & domed shock towers (exposed on BIW, Marriage & Open-Hood Trimmed!)
  if (stage !== 'finished') {
    for (const s of [-1, 1] as const) {
      const apronRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 1.18), bodyMat);
      apronRail.position.set(s * 0.72, 1.08, -1.86);
      bodyGroup.add(apronRail);

      const tower = new THREE.Mesh(geo.shockTowerDome, bodyMat);
      tower.position.set(s * 0.64, 0.94, FORD_F150_SPECS.frontAxleZ);
      bodyGroup.add(tower);

      if (stage === 'biw_shell') {
        // Hydroformed front frame horn crush cans visible in bare hoodless BIW bay
        const crushCan = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.28), mats.evBatterySilver);
        crushCan.position.set(s * 0.46, 0.68, -2.38);
        bodyGroup.add(crushCan);
      }
    }
  }

  // Sculpted Lofted Power-Dome Hood: omitted on BIW, propped open on gas struts during Marriage & Trimmed, flush closed on Finished!
  if (stage === 'finished') {
    const hoodMesh = new THREE.Mesh(geo.hood, bodyMat);
    hoodMesh.castShadow = true;
    hoodMesh.receiveShadow = true;
    bodyGroup.add(hoodMesh);

    // Crisp curved hood-to-fender panel shut-lines framing the front fenders seamlessly
    bodyGroup.add(new THREE.Mesh(geo.shutHoodLeft, mats.truckGlossBlackTrim));
    bodyGroup.add(new THREE.Mesh(geo.shutHoodRight, mats.truckGlossBlackTrim));
  } else if (stage === 'trimmed' || stage === 'chassis_marriage') {
    const openAngle = stage === 'trimmed' ? 0.72 : 0.56;
    const hoodXf = computeOpenHoodHingeTransform(openAngle);
    const [hx, hy, hz] = hoodXf.hingePos;

    const hoodPivot = new THREE.Group();
    hoodPivot.position.set(hx, hy, hz);
    hoodPivot.rotation.x = hoodXf.rotationX;
    bodyGroup.add(hoodPivot);

    const hoodLocal = new THREE.Group();
    hoodLocal.position.set(-hx, -hy, -hz);
    hoodPivot.add(hoodLocal);

    const hoodMesh = new THREE.Mesh(geo.hood, bodyMat);
    hoodMesh.castShadow = true;
    hoodMesh.receiveShadow = true;
    hoodLocal.add(hoodMesh);

    // Matte-black acoustic hood underside insulation pad, stamped structural X-ribs & chrome front latch striker loop
    const undersidePad = new THREE.Mesh(geo.hoodUndersidePad, mats.tireRubber);
    hoodLocal.add(undersidePad);

    for (const rotY of [-0.62, 0.62]) {
      const innerRib = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.02, 1.05), bodyMat);
      innerRib.position.set(0, 1.268, -1.9);
      innerRib.rotation.y = rotY;
      hoodLocal.add(innerRib);
    }

    const latchLoop = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.006, 6, 12), mats.chromeHardware);
    latchLoop.position.set(0, 1.19, -2.49);
    hoodLocal.add(latchLoop);

    // Twin hydraulic hood gas struts accurately bridging fender apron anchors to open hood underside
    for (const s of [-1, 1] as const) {
      const pBase = new THREE.Vector3(s * 0.68, 1.2, -1.78);
      const [tx, ty, tz] = hoodXf.transformPoint([s * 0.66, 1.26, -1.96]);
      const pTop = new THREE.Vector3(tx, ty, tz);
      const delta = new THREE.Vector3().subVectors(pTop, pBase);
      const len = delta.length();
      const strutCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, len, 6), mats.truckGlossBlackTrim);
      strutCyl.position.copy(pBase).addScaledVector(delta, 0.5);
      strutCyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
      bodyGroup.add(strutCyl);
    }

    // Active Final-Trim Shop Protection: Quilted Ford-Blue Magnetic Mechanic Fender Mats & Safety-Yellow Trim Edges
    if (stage === 'trimmed') {
      const matL = new THREE.Mesh(geo.fenderMatLeft, mats.truckFenderCoverMat);
      bodyGroup.add(matL);
      const matR = new THREE.Mesh(geo.fenderMatRight, mats.truckFenderCoverMat);
      bodyGroup.add(matR);
    }

    // Protective factory white transit wrap strips along fresh painted roof brow & rocker sills
    const browWrap = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.018, 0.14), mats.truckTransitWrapMat);
    browWrap.position.set(0, 1.912, -0.58);
    bodyGroup.add(browWrap);
  }

  // Dearborn Rouge VIN Build-Sheet Traveler Card (clipped to A-pillar on BIW/Marriage, inside passenger windshield on Trimmed!)
  if (stage === 'biw_shell' || stage === 'chassis_marriage') {
    const buildSheet = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.32), mats.truckBuildSheetMat);
    buildSheet.position.set(-0.88, 1.48, -1.04);
    buildSheet.rotation.y = -Math.PI * 0.42;
    bodyGroup.add(buildSheet);
  } else if (stage === 'trimmed') {
    const buildSheet = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.3), mats.truckBuildSheetMat);
    buildSheet.position.set(0.46, 1.56, -0.98);
    buildSheet.rotation.x = -0.68;
    buildSheet.rotation.y = Math.PI;
    bodyGroup.add(buildSheet);
  }

  // Recessed Dark Inner Wheel-Well Liners + Sculpted Chamfered Matte-Black Wheel-Arch Fender Flares
  for (const s of [-1, 1] as const) {
    for (const wz of [FORD_F150_SPECS.frontAxleZ, FORD_F150_SPECS.rearAxleZ]) {
      const liner = new THREE.Mesh(geo.archLiner, mats.tireRubber);
      liner.position.set(s * 0.72, 0.44, wz);
      bodyGroup.add(liner);

      const linerBackWall = new THREE.Mesh(
        new THREE.CircleGeometry(FORD_F150_SPECS.wheelArchRadius - 0.01, 18, 0, Math.PI),
        mats.tireRubber,
      );
      linerBackWall.rotation.y = s > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      linerBackWall.position.set(s * 0.49, 0.44, wz);
      bodyGroup.add(linerBackWall);

      if (isTrimmedOrFinished) {
        const flare = new THREE.Mesh(
          s < 0 ? geo.archFlareLeft : geo.archFlareRight,
          mats.tireRubber,
        );
        flare.position.set(s * 0.945, 0.435, wz);
        bodyGroup.add(flare);
      }
    }
  }

  // Articulated Pneumatic Framing-Buck Toggle Clamps gripping the aluminum BIW rocker flanges
  if (stage === 'biw_shell') {
    for (const s of [-1, 1] as const) {
      for (const cz of [-1.05, 0.95]) {
        const clampGrp = new THREE.Group();
        clampGrp.position.set(s * 1.03, 0.52, cz);
        g.add(clampGrp);

        const basePost = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.26, 0.13), mats.structuralSteel);
        basePost.position.set(s * 0.04, 0, 0);
        clampGrp.add(basePost);

        const pneuCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 10), mats.safetyYellow);
        pneuCyl.position.set(s * 0.09, 0.12, 0);
        pneuCyl.rotation.z = s * 0.42;
        clampGrp.add(pneuCyl);

        const pistonRod = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.14, 8), mats.chromeHardware);
        pistonRod.position.set(s * 0.02, 0.21, 0);
        pistonRod.rotation.z = s * 0.42;
        clampGrp.add(pistonRod);

        const jawPad = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.055, 0.095), mats.toolChestRed);
        jawPad.position.set(-s * 0.055, 0.23, 0);
        clampGrp.add(jawPad);
      }
    }
  }

  // 3. Sculpted Hollow Crew-Cab Greenhouse (Open Windows + Tumblehome A/B/C Pillars + Curved Glass)
  addSculptedCrewCabGreenhouse(g, mats, geo, bodyMat, isTrimmedOrFinished, bodyOffsetY, isFrontDoorsOpen);

  // 4. Visible Sculpted Interior Cabin (Dashboard, Carbon Console, SYNC Screen, Steering Wheel, Wiring & Seats)
  addVehicleInteriorCabin(g, mats, geo, stage, bodyOffsetY);

  // 5. Unmistakable Ford F-150 Front Fascia (Honeycomb Grille, Twin Chrome Bars, C-Clamp LED Headlights, Painted Valance, Bumper)
  addFordF150FrontFascia(g, mats, geo, bodyMat, stage, bodyOffsetY);

  // 6. Sculpted Pickup Bed, Contoured Tailgate, 3D C-Blade LED Taillights & Rear Step Bumper
  addFordF150RearBedAndTailgate(g, mats, geo, bodyMat, stage, bodyOffsetY);

  // 7. Aerodynamic Two-Tone Tow Mirrors, Flush Door Handles, Fender Vent Badges & Step Running Boards
  if (isTrimmedOrFinished) {
    addExteriorSideDetails(g, mats, geo, bodyMat, bodyOffsetY, isFrontDoorsOpen);
  }

  // 8. Four Sculpted Bulged All-Terrain Tires + 6-Split-Spoke Concave Alloy Wheels + Red Brake Calipers
  if (stage === 'chassis_marriage' || isTrimmedOrFinished) {
    const wheelCoords: Array<[-1 | 1, number]> = [
      [-1, FORD_F150_SPECS.frontAxleZ],
      [1, FORD_F150_SPECS.frontAxleZ],
      [-1, FORD_F150_SPECS.rearAxleZ],
      [1, FORD_F150_SPECS.rearAxleZ],
    ];
    for (const [side, wz] of wheelCoords) {
      const wheel = buildSculptedTruckWheel(mats, geo, side);
      wheel.position.set(side * FORD_F150_SPECS.trackHalfWidth, wheelR, wz);
      g.add(wheel);
    }
  }

  return g;
}

/**
 * Builds the matching sculpted hollow Crew-Cab painted body shell (doors-off) suspended inside
 * the overhead Power-and-Free Monorail C-hook carriers with inner shock towers & VIN traveler tag.
 */
export function buildSculptedMonorailCrewCab(
  mats: FordPlantMaterials,
  paintMat: THREE.MeshPhysicalMaterial,
): THREE.Group {
  const cab = new THREE.Group();
  const geo = getVehicleGeoCache(mats);

  // Offset so cab bottom sill sits cleanly on the C-hook rubber cradle pads (local y = 0)
  const localBodyOffsetY = -0.46;
  const innerGroup = new THREE.Group();
  // Shift Z slightly forward so the crew-cab + front clip balances symmetrically inside the C-hooks
  innerGroup.position.set(0, localBodyOffsetY, 0.92);
  cab.add(innerGroup);

  const flankL = new THREE.Mesh(geo.cabOnlyDoorsOffLeft, paintMat);
  flankL.castShadow = true;
  innerGroup.add(flankL);

  const flankR = new THREE.Mesh(geo.cabOnlyDoorsOffRight, paintMat);
  flankR.castShadow = true;
  innerGroup.add(flankR);

  const hoodMesh = new THREE.Mesh(geo.hood, paintMat);
  hoodMesh.castShadow = true;
  innerGroup.add(hoodMesh);

  for (const s of [-1, 1] as const) {
    const tower = new THREE.Mesh(geo.shockTowerDome, paintMat);
    tower.position.set(s * 0.64, 0.94, FORD_F150_SPECS.frontAxleZ);
    innerGroup.add(tower);
  }

  const carrierTag = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.32), mats.truckBuildSheetMat);
  carrierTag.position.set(-0.88, 1.48, -1.02);
  carrierTag.rotation.y = -Math.PI * 0.45;
  innerGroup.add(carrierTag);

  addSculptedCrewCabGreenhouse(innerGroup, mats, geo, paintMat, false, 0);
  addVehicleInteriorCabin(innerGroup, mats, geo, 'biw_shell', 0);

  return cab;
}
