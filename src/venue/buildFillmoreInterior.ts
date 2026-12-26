import * as THREE from 'three';
import { FILLMORE_DIMS, VenueVisibilityOptions } from './fillmoreSpecs';
import { FillmoreMaterials } from './fillmoreMaterials';

export interface InteriorHandles {
  interiorRoot: THREE.Group;
  ceilingGroup: THREE.Group;
  rightWallInteriorGroup: THREE.Group;
  chandeliersGroup: THREE.Group;
  stageBeamsGroup: THREE.Group;
  propsGroup: THREE.Group;
}

function addBox(
  parent: THREE.Object3D,
  name: string,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.name = name;
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

/**
 * Scales BoxGeometry UVs per face so sculpted frieze relief textures maintain exact 1:1
 * circular medallion proportions regardless of span length or panel thickness.
 */
function createProportionalFriezeBoxGeo(
  w: number,
  h: number,
  d: number,
  materialNaturalAspect: number,
): THREE.BoxGeometry {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const safeH = Math.max(0.05, h);
  const scaleSide = Math.max(0.25, d / safeH / materialNaturalAspect);
  const scaleFront = Math.max(0.25, w / safeH / materialNaturalAspect);
  const scaleTop = Math.max(0.25, w / Math.max(0.05, d) / materialNaturalAspect);
  for (let i = 0; i < uv.count; i++) {
    const faceIdx = Math.floor(i / 4);
    const mult = faceIdx < 2 ? scaleSide : faceIdx < 4 ? scaleTop : scaleFront;
    uv.setX(i, uv.getX(i) * mult);
  }
  uv.needsUpdate = true;
  return geo;
}

function addFriezeBox(
  parent: THREE.Object3D,
  name: string,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  naturalAspect: number,
  x: number,
  y: number,
  z: number,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(createProportionalFriezeBoxGeo(w, h, d, naturalAspect), mat);
  mesh.name = name;
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

/**
 * Scales BoxGeometry UVs proportionally to physical meter dimensions on every face so patterned
 * architectural wallcoverings (crimson silk damask, coffered plaster) never stretch on wide walls.
 */
function addWorldScaledBox(
  parent: THREE.Object3D,
  name: string,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  metersPerUvU: number,
  metersPerUvV: number,
  x: number,
  y: number,
  z: number,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    const faceIdx = Math.floor(i / 4);
    let uScale = w / metersPerUvU;
    let vScale = h / metersPerUvV;
    if (faceIdx < 2) {
      // +X / -X faces: width = d, height = h
      uScale = d / metersPerUvU;
      vScale = h / metersPerUvV;
    } else if (faceIdx < 4) {
      // +Y / -Y faces: width = w, depth = d
      uScale = w / metersPerUvU;
      vScale = d / metersPerUvV;
    }
    uv.setXY(i, uv.getX(i) * uScale, uv.getY(i) * vScale);
  }
  uv.needsUpdate = true;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = name;
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

/**
 * Cleanly merges multiple BufferGeometries into a single non-indexed BufferGeometry
 * with guaranteed `position`, `normal`, and `uv` attributes for InstancedMesh & Unity GLB export.
 */
function mergeNonIndexedGeos(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const normalized = geos.map((g) => {
    const ng = g.index ? g.toNonIndexed() : g.clone();
    if (!ng.getAttribute('normal')) ng.computeVertexNormals();
    if (!ng.getAttribute('uv')) {
      const count = ng.getAttribute('position').count;
      ng.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    return ng;
  });

  let totalVerts = 0;
  for (const g of normalized) totalVerts += g.getAttribute('position').count;

  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const uv = new Float32Array(totalVerts * 2);

  let offset = 0;
  for (const g of normalized) {
    const p = g.getAttribute('position') as THREE.BufferAttribute;
    const n = g.getAttribute('normal') as THREE.BufferAttribute;
    const u = g.getAttribute('uv') as THREE.BufferAttribute;
    pos.set(p.array as Float32Array, offset * 3);
    norm.set(n.array as Float32Array, offset * 3);
    uv.set(u.array as Float32Array, offset * 2);
    offset += p.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return merged;
}

/**
 * AAA 1925 American Seating Co. / Heywood-Wakefield Theater Seat Geometry Builders (8 InstancedMesh parts).
 * Local space convention: facing -Z (toward stage), +Y up, X width.
 */

/** 1. Compound-curved plush 5-channel tufted velvet seat cushion with waterfall front lip & normalized [0..1] UVs */
function createCompoundSeatCushionGeo(): THREE.BufferGeometry {
  const halfW = 0.265;
  const halfH = 0.072;
  const halfD = 0.225;
  const geo = new THREE.BoxGeometry(halfW * 2, halfH * 2, halfD * 2, 10, 2, 7);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const nx = x / halfW; // -1..1
    const ny = y / halfH; // -1..1
    const nz = z / halfD; // -1 (front) .. +1 (rear)

    // Soft superellipsoid edge pillowing so corners feel upholstered, never boxy
    const edgeRoundX = 1 - 0.14 * Math.pow(Math.abs(ny), 2.4) * Math.pow(Math.abs(nx), 1.8);
    const edgeRoundZ = 1 - 0.12 * Math.pow(Math.abs(ny), 2.2) * Math.pow(Math.abs(nz), 1.8);
    x *= edgeRoundX;
    z *= edgeRoundZ;

    // Slight gentle taper toward the rear where cushion nests between standards
    x *= 1 - 0.04 * Math.max(0, nz);

    // Top surface ergonomic dome, subtle sit-bone pocket, waterfall front bullnose & 5-channel tufting
    const topMask = Math.max(0, (ny + 0.15) / 1.15);
    const crown = (1 - nx * nx * 0.72) * (1 - nz * nz * 0.65) * 0.022;
    const saddleDip = -0.009 * Math.exp(-((nx * 1.4) ** 2 + ((nz - 0.12) * 1.7) ** 2));
    // Waterfall drop along the front knee roll (nz near -1)
    const frontRoll = nz < -0.55 ? -0.032 * Math.pow((-nz - 0.55) / 0.45, 2.0) : 0;

    // 5 sculpted vertical tufted velvet channels across width (synced 1:1 with seatVelvetAlbedo/Normal)
    const u = THREE.MathUtils.clamp((nx + 1) * 0.5, 0, 1);
    const v = THREE.MathUtils.clamp((nz + 1) * 0.5, 0, 1);
    const chPhase = (u * 5) % 1;
    const chCrown = Math.sin(chPhase * Math.PI);
    const endFade = Math.sin(v * Math.PI);
    const tuftBump = (chCrown - 0.35) * 0.0085 * endFade;

    // Perimeter French-seam piping welt bead around top cushion edge
    const edgeDist = Math.max(Math.abs(nx), Math.abs(nz));
    const weltBead = ny > 0.45 && edgeDist > 0.86 ? Math.sin(((edgeDist - 0.86) / 0.14) * Math.PI) * 0.005 : 0;

    y += topMask * (crown + saddleDip + frontRoll + tuftBump) + weltBead;

    // Taper underside gently upward near front & sides so cushion tucks cleanly into the mahogany underpan
    if (ny < 0) {
      const botMask = -ny;
      y += botMask * (0.012 * (nx * nx * 0.5 + nz * nz * 0.5));
    }

    pos.setXYZ(i, x, y, z);
    // Map normalized [0..1] UVs across width (u) and depth (v) so the 5 velvet channels run front-to-back
    uv.setXY(i, u, v);
  }

  pos.needsUpdate = true;
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** 2. Steam-bent molded mahogany under-seat pan hugging the underside of the velvet cushion */
function createSeatUnderPanGeo(): THREE.BufferGeometry {
  const halfW = 0.272;
  const halfH = 0.022;
  const halfD = 0.218;
  const geo = new THREE.BoxGeometry(halfW * 2, halfH * 2, halfD * 2, 6, 1, 5);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const nx = x / halfW;
    const ny = y / halfH;
    const nz = z / halfD;

    // Slightly dish-curved molded plywood pan wrapping up at the rim to cradle the velvet cushion
    const rimLift = (nx * nx * 0.55 + nz * nz * 0.45) * 0.018;
    const frontCurve = nz < -0.6 ? -0.012 * Math.pow((-nz - 0.6) / 0.4, 2) : 0;
    x *= 1 - 0.04 * Math.max(0, nz);
    if (ny < 0) {
      x *= 0.96;
      z *= 0.96;
    }
    y += rimLift + frontCurve;

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** 3. Compound-curved 1925 cathedral-shoulder 5-channel tufted velvet backrest cushion */
function createCompoundSeatBackVelvetGeo(): THREE.BufferGeometry {
  const halfW = 0.262;
  const halfH = 0.335;
  const halfD = 0.044;
  const geo = new THREE.BoxGeometry(halfW * 2, halfH * 2, halfD * 2, 10, 7, 2);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const nx = x / halfW; // -1..1
    const ny = y / halfH; // -1..1
    const nz = z / halfD; // -1 (front velvet facing stage) .. +1 (rear into mahogany shell)

    // Classic 1925 gently arched cathedral-shoulder top silhouette & rounded bottom waist
    const topBlend = Math.max(0, (ny - 0.55) / 0.45);
    const botBlend = Math.max(0, (-ny - 0.72) / 0.28);
    y -= 0.038 * nx * nx * topBlend;
    y += 0.016 * nx * nx * botBlend;

    // Slight upper shoulder widening & gentle edge softening
    const edgeRound = 1 - 0.07 * Math.pow(Math.abs(nz), 2.2) * Math.pow(Math.abs(nx), 2.0);
    x *= edgeRound;

    // Horizontal body-hugging wrap curve: center curves +Z, outer bolsters cup forward toward -Z
    const wrapZ = 0.042 * (1 - nx * nx);
    // Vertical ergonomic lumbar S-curve: gentle forward lumbar support at ny ~ -0.4, subtle shoulder cradle at ny ~ +0.5
    const lumbarZ = -0.022 * Math.exp(-(((ny + 0.42) * 1.9) ** 2)) + 0.014 * Math.max(0, ny - 0.25);

    // 5-channel sculpted tufted velvet bolsters on front face (nz < 0) synced 1:1 with seatVelvet texture
    const u = THREE.MathUtils.clamp((nx + 1) * 0.5, 0, 1);
    const v = THREE.MathUtils.clamp((ny + 1) * 0.5, 0, 1);
    const frontMask = Math.max(0, -nz);
    const chPhase = (u * 5) % 1;
    const chCrown = Math.sin(chPhase * Math.PI);
    const vertFade = Math.sin(v * Math.PI);
    const tuftForward = -0.013 * (chCrown - 0.3) * vertFade * frontMask;
    // Soft bolster pillowing overall on front face
    const pillowFront = -0.012 * (1 - nx * nx * 0.65) * Math.sin(v * Math.PI) * frontMask;

    z += wrapZ + lumbarZ + tuftForward + pillowFront;

    pos.setXYZ(i, x, y, z);
    uv.setXY(i, u, v);
  }

  pos.needsUpdate = true;
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** 4. Authentic 1925 steam-bent molded mahogany rear backshell + smooth rolled overhanging top crest rail */
function createCurvedMahoganyBackShellGeo(): THREE.BufferGeometry {
  const halfW = 0.286;
  const halfH = 0.356;
  const halfD = 0.022;
  const geo = new THREE.BoxGeometry(halfW * 2, halfH * 2, halfD * 2, 14, 9, 2);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const nx = x / halfW;
    const ny = y / halfH;
    const nz = z / halfD;

    // Smooth 1925 cathedral-arch crest silhouette with softly rounded upper corners
    const topBlend = Math.max(0, (ny - 0.35) / 0.65);
    const botBlend = Math.max(0, (-ny - 0.65) / 0.35);
    y -= 0.044 * nx * nx * topBlend * topBlend;
    y += 0.016 * nx * nx * botBlend;

    // Gently round outer corner bevels so no sharp boxy ear ever appears at close-up range
    const cornerTaper = 1 - 0.045 * Math.pow(Math.abs(nx), 3.0) * Math.pow(Math.abs(ny), 2.5);
    x *= cornerTaper;

    // Exact matching horizontal body-hugging wrap & vertical lumbar S-curve
    const wrapZ = 0.042 * (1 - nx * nx);
    const lumbarZ = -0.022 * Math.exp(-(((ny + 0.42) * 1.9) ** 2)) + 0.014 * Math.max(0, ny - 0.25);

    // Silky continuous rolled top mahogany crest rail gently cupping over the top velvet seam (-Z)
    const crestT = Math.max(0, (ny - 0.62) / 0.38);
    const crestSmooth = crestT * crestT * (3 - 2 * crestT);
    const crestLip = -0.032 * crestSmooth * (nz < 0.3 ? 1.0 : 0.45);

    // Subtle raised molded border frame + recessed veneer center panel on the visible +Z rear face
    let rearMoldingZ = 0;
    if (nz > 0.4) {
      const borderX = Math.abs(nx);
      const borderY = Math.abs(ny);
      const onRim = borderX > 0.84 || borderY > 0.86;
      const onInnerBead =
        (borderX > 0.76 && borderX <= 0.84 && borderY <= 0.86) ||
        (borderY > 0.78 && borderY <= 0.86 && borderX <= 0.84);
      if (onRim) rearMoldingZ = 0.006;
      else if (onInnerBead) rearMoldingZ = -0.0025;
      else rearMoldingZ = 0.002 * (1 - borderX * borderX * 0.4);
    }

    // Smoothly wrap side edges slightly forward to cradle the velvet cushion sides
    const sideT = Math.max(0, (Math.abs(nx) - 0.84) / 0.16);
    const sideWrap = nz < 0 ? -0.022 * sideT * sideT : 0;

    z += wrapZ + lumbarZ + crestLip + rearMoldingZ + sideWrap;

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** 5. Beveled oval antique-brass seat-number medallion pre-positioned flush on upper rear mahogany shell */
function createSeatBrassNumberPlaqueGeo(): THREE.BufferGeometry {
  // Base elliptical plaque with stepped chamfered rim
  const outer = new THREE.CylinderGeometry(0.036, 0.041, 0.011, 10);
  outer.rotateX(Math.PI * 0.5);
  outer.scale(1.18, 0.68, 1.0);
  // Subtle recessed inner face boss
  const inner = new THREE.CylinderGeometry(0.029, 0.031, 0.014, 10);
  inner.rotateX(Math.PI * 0.5);
  inner.scale(1.14, 0.64, 1.0);
  inner.translate(0, 0, 0.002);

  const plaque = mergeNonIndexedGeos([outer, inner]);
  outer.dispose();
  inner.dispose();
  // Exact flush position on rear center of mahogany backshell (nx=0, ny=0.62 -> wrapZ=0.042, lumbarZ=0.005, halfD=0.022)
  plaque.translate(0, 0.22, 0.071);
  return plaque;
}

/** 6. Ornate 1925 cast-iron theater seat side standard + floor-bolted foot + hinge trunnions + backrest bracket */
function createSculptedCastIronStandardGeo(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // A. Sculpted Art-Deco cast-iron vertical S-stanchion side profile (Y = 0.03..0.64, Z = -0.20..+0.22)
  const s = new THREE.Shape();
  s.moveTo(-0.18, 0.03);
  s.lineTo(0.2, 0.03);
  s.lineTo(0.17, 0.1);
  s.quadraticCurveTo(0.12, 0.26, 0.17, 0.52);
  s.lineTo(0.21, 0.63);
  s.quadraticCurveTo(0.21, 0.655, 0.14, 0.655);
  s.lineTo(-0.17, 0.65);
  s.quadraticCurveTo(-0.22, 0.64, -0.2, 0.6);
  s.lineTo(-0.11, 0.57);
  s.quadraticCurveTo(-0.07, 0.34, -0.14, 0.1);
  s.closePath();

  const mainFrame = new THREE.ExtrudeGeometry(s, {
    depth: 0.034,
    bevelEnabled: true,
    bevelThickness: 0.009,
    bevelSize: 0.008,
    bevelSegments: 1,
    curveSegments: 4,
  });
  // Center only X (extrusion depth) while keeping exact Y (floor=0) and Z profile (-Z front nose, +Z rear spine)!
  mainFrame.translate(0, 0, -0.017);
  mainFrame.rotateY(-Math.PI * 0.5);
  parts.push(mainFrame);

  // B. Flared cast-iron floor-bolted base flange resting solidly on Y = 0
  const floorFoot = new THREE.BoxGeometry(0.105, 0.036, 0.42);
  floorFoot.translate(0, 0.018, 0.01);
  parts.push(floorFoot);

  // Two cast-iron anchor bolt bosses on front & rear of base foot
  for (const bz of [-0.16, 0.17]) {
    const bolt = new THREE.CylinderGeometry(0.014, 0.018, 0.022, 6);
    bolt.translate(0, 0.042, bz);
    parts.push(bolt);
  }

  // C. Cast-iron horizontal seat-hinge pivot drum & steel trunnion axle plugging cleanly into adjacent underpans
  const hingeDrum = new THREE.CylinderGeometry(0.044, 0.044, 0.072, 10);
  hingeDrum.rotateZ(Math.PI * 0.5);
  hingeDrum.translate(0, 0.365, -0.035);
  parts.push(hingeDrum);

  const trunnionAxle = new THREE.CylinderGeometry(0.016, 0.016, 0.18, 8);
  trunnionAxle.rotateZ(Math.PI * 0.5);
  trunnionAxle.translate(0, 0.365, -0.035);
  parts.push(trunnionAxle);

  // D. Rear backrest mounting spine bracket rising to anchor the curved backrest shell
  const backBracket = new THREE.BoxGeometry(0.056, 0.34, 0.036);
  backBracket.rotateX(0.16);
  backBracket.translate(0, 0.54, 0.185);
  parts.push(backBracket);

  // E. Under-armrest iron cradle flange
  const armCradle = new THREE.BoxGeometry(0.068, 0.024, 0.36);
  armCradle.translate(0, 0.642, -0.01);
  parts.push(armCradle);

  const merged = mergeNonIndexedGeos(parts);
  parts.forEach((p) => p.dispose());
  return merged;
}

/** 7. Ergonomically sculpted solid mahogany armrest pad resting flush atop every cast-iron standard */
function createSculptedWoodArmrestGeo(): THREE.BufferGeometry {
  const halfW = 0.046;
  const halfH = 0.023;
  const halfD = 0.195;
  const geo = new THREE.BoxGeometry(halfW * 2, halfH * 2, halfD * 2, 6, 2, 8);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const nx = x / halfW;
    const ny = y / halfH;
    const nz = z / halfD; // -1 front bullnose, +1 rear tail

    // Gently wider palm-rest front nose tapering smoothly toward rear backrest
    const widthProfile = 1.0 + 0.13 * Math.max(0, -nz) - 0.14 * Math.max(0, nz);
    const roundSide = 1 - 0.24 * Math.pow(Math.abs(ny), 2.2) * Math.pow(Math.abs(nx), 1.6);
    x *= widthProfile * roundSide;

    // Softly crowned ergonomic top & downward curved front scroll bullnose
    const topCrown = ny > 0 ? 0.009 * (1 - nx * nx * 0.85) * (1 - nz * nz * 0.35) : 0;
    const frontDrop = nz < -0.55 ? -0.019 * Math.pow((-nz - 0.55) / 0.45, 2.0) : 0;
    const rearSlope = nz > 0.68 ? -0.008 * Math.pow((nz - 0.68) / 0.32, 1.8) : 0;
    y += topCrown + frontDrop + rearSlope;

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  // Pre-position flush atop cast-iron standard cradle (y = 0.642 + 0.022 = 0.664)
  geo.translate(0, 0.664, -0.022);
  return geo;
}

/** 8. Sculpted antique-brass aisle-end classical cartouche medallion & hooded aisle-light louver (Z-symmetric!) */
function createAisleEndMedallionGeo(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  // Oval Beaux-Arts cast-brass medallion frame mounted on +X outer face of aisle standard
  const rim = new THREE.TorusGeometry(0.072, 0.012, 8, 18);
  rim.rotateY(Math.PI * 0.5);
  rim.scale(1.0, 1.48, 0.76);
  rim.translate(0.032, 0.41, 0.0);
  parts.push(rim);

  // Raised fluted center emblem boss
  const core = new THREE.CylinderGeometry(0.044, 0.052, 0.016, 14);
  core.rotateZ(Math.PI * 0.5);
  core.scale(1.0, 1.42, 0.72);
  core.translate(0.034, 0.41, 0.0);
  parts.push(core);

  // Sculpted brass finial bars above & below cartouche
  for (const fy of [0.27, 0.55]) {
    const fin = new THREE.SphereGeometry(0.016, 8, 6);
    fin.scale(0.8, 1.25, 0.85);
    fin.translate(0.032, fy, 0.0);
    parts.push(fin);
  }

  // Hooded circular brass aisle-lamp louver shield at ankle height (y = 0.18)
  const lampHood = new THREE.CylinderGeometry(0.032, 0.036, 0.022, 12);
  lampHood.rotateZ(Math.PI * 0.5);
  lampHood.translate(0.034, 0.18, 0.0);
  parts.push(lampHood);

  const merged = mergeNonIndexedGeos(parts);
  parts.forEach((p) => p.dispose());
  return merged;
}

/**
 * AAA Sculpted 1925 Beaux-Arts Opera Box Armchair (facing -Z in local space, grounded on Y = 0).
 * Replaces raw boxes with fluted mahogany legs, brass sabots, gilded apron, compound tufted velvet cushion,
 * curved gilded-mahogany oval medallion backrest, and scrolled mahogany arms with velvet elbow pads.
 */
function buildOperaBoxArmchair(
  mats: FillmoreMaterials,
  seatCushionGeo: THREE.BufferGeometry,
  name: string,
): THREE.Group {
  const chair = new THREE.Group();
  chair.name = name;

  // 1. Four tapered fluted mahogany legs with antique-brass foot sabots & carved top rosette blocks
  const legGeo = new THREE.CylinderGeometry(0.023, 0.015, 0.36, 10);
  const sabotGeo = new THREE.CylinderGeometry(0.016, 0.014, 0.065, 10);
  const blockGeo = new THREE.BoxGeometry(0.056, 0.062, 0.056);
  const legCoords: Array<[number, number]> = [
    [-0.22, -0.21],
    [0.22, -0.21],
    [-0.21, 0.21],
    [0.21, 0.21],
  ];
  for (const [lx, lz] of legCoords) {
    const sabot = new THREE.Mesh(sabotGeo, mats.antiqueBrass);
    sabot.position.set(lx, 0.0325, lz);
    chair.add(sabot);

    const leg = new THREE.Mesh(legGeo, mats.mahoganyWood);
    leg.position.set(lx, 0.24, lz);
    chair.add(leg);

    const block = new THREE.Mesh(blockGeo, mats.gildedGold);
    block.position.set(lx, 0.425, lz);
    chair.add(block);
  }

  // 2. Molded mahogany & gilded-gold seat apron frame
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.064, 0.47), mats.mahoganyWood);
  apron.position.set(0, 0.425, 0);
  chair.add(apron);
  const apronTrim = new THREE.Mesh(new THREE.BoxGeometry(0.505, 0.018, 0.485), mats.gildedGold);
  apronTrim.position.set(0, 0.396, 0);
  chair.add(apronTrim);

  // 3. Compound-contoured plush tufted crimson velvet seat cushion
  const cushion = new THREE.Mesh(seatCushionGeo, mats.seatVelvet);
  cushion.scale.set(0.92, 0.82, 0.98);
  cushion.position.set(0, 0.495, -0.01);
  cushion.receiveShadow = true;
  chair.add(cushion);

  // 4. Twin curved rear uprights supporting an ornate gilded Beaux-Arts oval medallion backrest
  for (const sx of [-0.19, 0.19]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.26, 8), mats.mahoganyWood);
    post.position.set(sx, 0.56, 0.21);
    post.rotation.x = 0.14;
    chair.add(post);
  }

  const backGroup = new THREE.Group();
  backGroup.position.set(0, 0.82, 0.235);
  backGroup.rotation.x = 0.14;

  // Sculpted gilded oval medallion outer frame + mahogany inner bezel
  const ovalFrame = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.024, 10, 28), mats.gildedGold);
  ovalFrame.scale.set(0.96, 1.12, 0.9);
  backGroup.add(ovalFrame);

  const ovalWoodBezel = new THREE.Mesh(new THREE.TorusGeometry(0.222, 0.016, 8, 24), mats.mahoganyWood);
  ovalWoodBezel.scale.set(0.96, 1.12, 0.95);
  backGroup.add(ovalWoodBezel);

  // Carved gilded ribbon crest finial crowning the oval medallion
  const crestFinial = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), mats.gildedGold);
  crestFinial.scale.set(1.6, 0.85, 0.65);
  crestFinial.position.set(0, 0.295, 0);
  backGroup.add(crestFinial);

  // Domed plush crimson velvet oval cushion pad nestled cleanly inside the gilded frame
  const ovalPad = new THREE.Mesh(new THREE.SphereGeometry(0.222, 18, 14), mats.seatVelvet);
  ovalPad.scale.set(0.96, 1.12, 0.24);
  backGroup.add(ovalPad);

  // Rear curved mahogany backing cap behind the velvet medallion
  const ovalBackCap = new THREE.Mesh(new THREE.SphereGeometry(0.216, 16, 12), mats.mahoganyWood);
  ovalBackCap.scale.set(0.95, 1.1, 0.15);
  ovalBackCap.position.set(0, 0, 0.028);
  backGroup.add(ovalBackCap);

  chair.add(backGroup);

  // 5. Swept curved mahogany scrolled armrests + curved front arm stumps + velvet elbow pads
  for (const sx of [-1, 1]) {
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.22, 0.44, -0.19),
      new THREE.Vector3(sx * 0.255, 0.61, -0.18),
      new THREE.Vector3(sx * 0.255, 0.655, -0.02),
      new THREE.Vector3(sx * 0.235, 0.665, 0.19),
    ]);
    const armTube = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 14, 0.019, 8, false), mats.mahoganyWood);
    chair.add(armTube);

    // Upholstered velvet manchette (elbow pad) along top of each scrolled arm
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.21, 10), mats.seatVelvet);
    pad.rotation.x = Math.PI * 0.5;
    pad.scale.set(1.2, 1.0, 0.72);
    pad.position.set(sx * 0.255, 0.672, -0.02);
    chair.add(pad);
  }

  return chair;
}

/**
 * AAA 1925 Club Cocktail Barstool (grounded at Y = 0, low crescent backrest on +Z facing away from bar).
 */
function buildLobbyBarstool(mats: FillmoreMaterials, name: string): THREE.Group {
  const stool = new THREE.Group();
  stool.name = name;

  // 1. Four gracefully splayed curved mahogany legs tipped with antique-brass foot ferrules
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.235, 0.025, sa * 0.235),
      new THREE.Vector3(ca * 0.195, 0.28, sa * 0.195),
      new THREE.Vector3(ca * 0.155, 0.56, sa * 0.155),
      new THREE.Vector3(ca * 0.125, 0.72, sa * 0.125),
    ]);
    const leg = new THREE.Mesh(new THREE.TubeGeometry(legCurve, 10, 0.019, 8, false), mats.mahoganyWood);
    stool.add(leg);

    // Antique-brass foot ferrule grounded flush on Y = 0
    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.017, 0.055, 10), mats.antiqueBrass);
    ferrule.position.set(ca * 0.235, 0.0275, sa * 0.235);
    stool.add(ferrule);

    // Radial antique-brass stretcher spoke bracing the footrest ring
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.21, 8), mats.antiqueBrass);
    spoke.rotation.z = Math.PI * 0.5;
    spoke.rotation.y = -ang;
    spoke.position.set(ca * 0.105, 0.28, sa * 0.105);
    stool.add(spoke);
  }

  // 2. Turned mahogany central pedestal hub & brass swivel collar
  const hubPts = [
    new THREE.Vector2(0.036, 0.24),
    new THREE.Vector2(0.052, 0.28),
    new THREE.Vector2(0.032, 0.34),
    new THREE.Vector2(0.028, 0.56),
    new THREE.Vector2(0.044, 0.65),
    new THREE.Vector2(0.145, 0.715),
    new THREE.Vector2(0.195, 0.725),
    new THREE.Vector2(0.205, 0.745),
    new THREE.Vector2(0.0, 0.745),
  ];
  const hub = new THREE.Mesh(new THREE.LatheGeometry(hubPts, 18), mats.mahoganyWood);
  stool.add(hub);

  const swivelCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.045, 14), mats.antiqueBrass);
  swivelCollar.position.y = 0.68;
  stool.add(swivelCollar);

  // 3. Heavy twin-band antique-brass circular footrest hoop
  for (const fy of [0.27, 0.295]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.011, 8, 24), mats.antiqueBrass);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.y = fy;
    stool.add(ring);
  }

  // 4. Thick crowned circular crimson velvet swivel bolster cushion (LatheGeometry) + brass nailhead ring
  const cushionPts = [
    new THREE.Vector2(0.0, 0.742),
    new THREE.Vector2(0.205, 0.742),
    new THREE.Vector2(0.222, 0.768),
    new THREE.Vector2(0.224, 0.805),
    new THREE.Vector2(0.208, 0.832),
    new THREE.Vector2(0.155, 0.848),
    new THREE.Vector2(0.08, 0.856),
    new THREE.Vector2(0.0, 0.858),
  ];
  const cushion = new THREE.Mesh(new THREE.LatheGeometry(cushionPts, 24), mats.seatVelvet);
  cushion.receiveShadow = true;
  stool.add(cushion);

  const tackRing = new THREE.Mesh(new THREE.TorusGeometry(0.218, 0.008, 6, 24), mats.antiqueBrass);
  tackRing.rotation.x = Math.PI * 0.5;
  tackRing.position.y = 0.752;
  stool.add(tackRing);

  // 5. Low curved 1925 Art-Deco solid crescent mahogany backrest + centered crimson velvet lumbar bolster (+Z rear)
  for (const sx of [-0.125, 0.125]) {
    const upright = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.28, 8), mats.antiqueBrass);
    upright.position.set(sx, 0.88, 0.195);
    upright.rotation.x = 0.18;
    stool.add(upright);
  }
  const arcHalf = Math.PI * 0.34;
  const rOut = 0.236;
  const rIn = 0.214;
  const backArc = new THREE.Shape();
  backArc.absarc(0, 0, rOut, Math.PI * 0.5 - arcHalf, Math.PI * 0.5 + arcHalf, false);
  backArc.absarc(0, 0, rIn, Math.PI * 0.5 + arcHalf, Math.PI * 0.5 - arcHalf, true);
  backArc.closePath();
  const crescentWoodGeo = new THREE.ExtrudeGeometry(backArc, {
    depth: 0.135,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 16,
  });
  // Extrude depth along +Z -> rotateX(PI/2) makes +Y go to +Z (rear!) and extrude depth go along -Y
  crescentWoodGeo.rotateX(Math.PI * 0.5);
  const crescentWood = new THREE.Mesh(crescentWoodGeo, mats.mahoganyWood);
  crescentWood.position.set(0, 1.06, 0.01);
  stool.add(crescentWood);

  const velvetArc = Math.PI * 0.62;
  const crescentVelvetGeo = new THREE.TorusGeometry(0.204, 0.036, 10, 20, velvetArc);
  crescentVelvetGeo.rotateX(Math.PI * 0.5);
  crescentVelvetGeo.rotateY(velvetArc * 0.5 - Math.PI * 0.5);
  const crescentVelvet = new THREE.Mesh(crescentVelvetGeo, mats.seatVelvet);
  crescentVelvet.position.set(0, 0.992, 0.01);
  stool.add(crescentVelvet);

  return stool;
}

/**
 * AAA Stage Drummer Throne (grounded on drum riser surface ry):
 * Double-braced chrome tripod legs + rubber feet + threaded height spindle + stitched contoured round cushion.
 */
function buildDrummerThrone(mats: FillmoreMaterials, ry: number): THREE.Group {
  const throne = new THREE.Group();
  throne.name = 'Stage_DrummerThrone';
  throne.position.set(0, ry, -0.66);

  // Central chrome telescopic post + memory lock collar
  const lowerPost = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.34, 10), mats.chromeHardware);
  lowerPost.position.y = 0.25;
  throne.add(lowerPost);
  const lockCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 12), mats.wroughtIron);
  lockCollar.position.y = 0.42;
  throne.add(lockCollar);
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.16, 10), mats.chromeHardware);
  spindle.position.y = 0.5;
  throne.add(spindle);

  // Double-braced chrome tripod legs + matte-black rubber feet resting flush on ry
  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);

    const upperLeg = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.025, 0.3, sa * 0.025),
      new THREE.Vector3(ca * 0.24, 0.03, sa * 0.24),
    ]);
    throne.add(new THREE.Mesh(new THREE.TubeGeometry(upperLeg, 4, 0.011, 6, false), mats.chromeHardware));

    const lowerBrace = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.022, 0.12, sa * 0.022),
      new THREE.Vector3(ca * 0.16, 0.13, sa * 0.16),
    ]);
    throne.add(new THREE.Mesh(new THREE.TubeGeometry(lowerBrace, 4, 0.008, 6, false), mats.chromeHardware));

    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.035, 10), mats.speakerCabinetBlack);
    foot.position.set(ca * 0.24, 0.0175, sa * 0.24);
    throne.add(foot);
  }

  // Die-cast under-seat mount plate + thick contoured leather/vinyl padded round throne cushion
  const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.055, 0.035, 12), mats.chromeHardware);
  mount.position.y = 0.575;
  throne.add(mount);

  const seatPts = [
    new THREE.Vector2(0.0, 0.59),
    new THREE.Vector2(0.185, 0.59),
    new THREE.Vector2(0.205, 0.618),
    new THREE.Vector2(0.204, 0.665),
    new THREE.Vector2(0.184, 0.692),
    new THREE.Vector2(0.115, 0.704),
    new THREE.Vector2(0.0, 0.708),
  ];
  const seatPad = new THREE.Mesh(new THREE.LatheGeometry(seatPts, 24), mats.speakerCabinetBlack);
  throne.add(seatPad);

  // Subtle stitched piping welt seam around top shoulder of throne cushion
  const seam = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.006, 6, 24), mats.wroughtIron);
  seam.rotation.x = Math.PI * 0.5;
  seam.position.y = 0.684;
  throne.add(seam);

  return throne;
}

/** Shared LatheGeometry profiles for AAA classical interior craft */
function createAtticBaseGeo(radius: number): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(radius * 1.32, 0.0),
    new THREE.Vector2(radius * 1.32, 0.09),
    new THREE.Vector2(radius * 1.24, 0.14),
    new THREE.Vector2(radius * 1.12, 0.21),
    new THREE.Vector2(radius * 1.18, 0.28),
    new THREE.Vector2(radius * 1.02, 0.36),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

function createTurnedBalusterGeo(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.04, 0.0),
    new THREE.Vector2(0.04, 0.1),
    new THREE.Vector2(0.024, 0.18),
    new THREE.Vector2(0.046, 0.36),
    new THREE.Vector2(0.042, 0.54),
    new THREE.Vector2(0.022, 0.74),
    new THREE.Vector2(0.036, 0.88),
    new THREE.Vector2(0.038, 0.98),
  ];
  return new THREE.LatheGeometry(pts, 8);
}

function createSconceTulipGeo(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.042, 0.0),
    new THREE.Vector2(0.055, 0.06),
    new THREE.Vector2(0.092, 0.16),
    new THREE.Vector2(0.118, 0.26),
    new THREE.Vector2(0.105, 0.29),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

function createTiedCurtainGeo(height: number, topR: number, waistR: number, botR: number): THREE.BufferGeometry {
  const heightSegs = 26;
  const radialSegs = 40;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= heightSegs; iy++) {
    const t = iy / heightSegs; // 0 = bottom, 1 = top
    const y = t * height;
    const waistPos = 0.37;
    const dWaist = (t - waistPos) / 0.31;
    const pinch = Math.exp(-dWaist * dWaist * 2.1);
    const baseR = THREE.MathUtils.lerp(botR, topR, t);
    const hemFlare = t < 0.14 ? (1 - t / 0.14) * 0.032 : 0;
    const profileR = THREE.MathUtils.lerp(baseR, waistR, pinch * 0.68) + hemFlare;
    const topGather = t > 0.88 ? ((t - 0.88) / 0.12) * 0.045 : 0;
    // Deep crushed-velvet vertical folds (lush at hem & header, tautly gathered at tieback waist)
    const pleatDepth = THREE.MathUtils.lerp(0.28, 0.12, pinch * 0.68) + topGather;

    for (let ir = 0; ir <= radialSegs; ir++) {
      const u = ir / radialSegs;
      const theta = u * Math.PI * 2;
      const pleat =
        Math.cos(theta * 9 + t * 0.55) * pleatDepth +
        Math.cos(theta * 18 - t * 0.35) * (pleatDepth * 0.34);
      const r = profileR * (1 + pleat);
      positions.push(Math.cos(theta) * r, y, Math.sin(theta) * r);
      uvs.push(u * 2.0, t * 2.0);
    }
  }

  const stride = radialSegs + 1;
  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ir = 0; ir < radialSegs; ir++) {
      const a = iy * stride + ir;
      const b = a + 1;
      const c = (iy + 1) * stride + ir;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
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
 * Builds a closed, sculpted pleated theater swag valance with concentric draped festoon folds
 * and real cloth thickness so portal headers look like authentic gathered velvet, never rigid pipes.
 */
function createPleatedSwagValanceGeo(
  spanW: number,
  dropH: number,
  pleats = 4.5,
  halfThick = 0.015,
): { geo: THREE.BufferGeometry; hemCurve: THREE.CatmullRomCurve3 } {
  const uSegs = 32;
  const vSegs = 16;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const hemPoints: THREE.Vector3[] = [];

  const evalSurface = (u: number, v: number, zSign: number) => {
    const x = (u - 0.5) * spanW;
    const archSpan = Math.sin(u * Math.PI);
    const hemY = -dropH * Math.pow(archSpan, 0.86) - 0.05;
    const pleatWave = Math.sin(v * Math.PI * pleats * 2);
    const fluteWave = Math.cos(u * Math.PI * 12) * (1 - v * 0.55);
    const y = hemY * (1 - v) - 0.018 * archSpan * Math.abs(pleatWave);
    const zBase = 0.028 * archSpan * (0.45 + 0.55 * pleatWave) + 0.014 * archSpan * fluteWave;
    const z = zBase + zSign * halfThick * (0.55 + 0.45 * (1 - v));
    return { x, y, z };
  };

  for (let i = 0; i <= 16; i++) {
    const u = i / 16;
    const p = evalSurface(u, 0, 0);
    hemPoints.push(new THREE.Vector3(p.x, p.y - 0.008, p.z));
  }

  // Front face (offset = 0) & Back face (offset = strideU * strideV)
  const strideU = uSegs + 1;
  const strideV = vSegs + 1;
  const faceVerts = strideU * strideV;

  for (const zSign of [1, -1]) {
    for (let iv = 0; iv <= vSegs; iv++) {
      const v = iv / vSegs;
      for (let iu = 0; iu <= uSegs; iu++) {
        const u = iu / uSegs;
        const p = evalSurface(u, v, zSign);
        positions.push(p.x, p.y, p.z);
        uvs.push(u * 2.0, v);
      }
    }
  }

  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * strideU + iu;
      const b = a + 1;
      const c = (iv + 1) * strideU + iu;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);

      const ba = faceVerts + a;
      const bb = faceVerts + b;
      const bc = faceVerts + c;
      const bd = faceVerts + d;
      indices.push(ba, bd, bb, ba, bc, bd);
    }
  }

  // Stitch bottom scalloped hem so silhouette has smooth volume
  for (let iu = 0; iu < uSegs; iu++) {
    const f0 = iu;
    const f1 = iu + 1;
    const b0 = faceVerts + iu;
    const b1 = faceVerts + iu + 1;
    indices.push(f0, b1, f1, f0, b0, b1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return { geo, hemCurve: new THREE.CatmullRomCurve3(hemPoints) };
}

/**
 * Builds an authentic 1925 Beaux-Arts Fillmore Grand Crystal Chandelier with LatheGeometry gilded stem,
 * S-scroll brass candle arms, fluted candle sleeves, teardrop flame bulbs, draped crystal festoons,
 * and refined faceted crystal prism rings.
 */
function buildCrystalChandelier(
  mats: FillmoreMaterials,
  name: string,
  scale = 1.0,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Sculpted gilded ceiling medallion canopy & suspension rod
  const canopyPts = [
    new THREE.Vector2(0.06 * scale, 0.0),
    new THREE.Vector2(0.24 * scale, 0.12 * scale),
    new THREE.Vector2(0.46 * scale, 0.2 * scale),
    new THREE.Vector2(0.52 * scale, 0.28 * scale),
  ];
  const canopy = new THREE.Mesh(new THREE.LatheGeometry(canopyPts, 16), mats.gildedGold);
  canopy.position.y = 1.32 * scale;
  g.add(canopy);

  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.036 * scale, 0.036 * scale, 1.55 * scale, 8), mats.antiqueBrass);
  rod.position.y = 0.6 * scale;
  g.add(rod);

  // Sculpted LatheGeometry central gilded brass baluster column
  const stemPts = [
    new THREE.Vector2(0.04 * scale, -1.92 * scale),
    new THREE.Vector2(0.14 * scale, -1.78 * scale),
    new THREE.Vector2(0.22 * scale, -1.52 * scale),
    new THREE.Vector2(0.11 * scale, -1.26 * scale),
    new THREE.Vector2(0.26 * scale, -0.95 * scale),
    new THREE.Vector2(0.14 * scale, -0.62 * scale),
    new THREE.Vector2(0.24 * scale, -0.32 * scale),
    new THREE.Vector2(0.08 * scale, -0.1 * scale),
  ];
  const stem = new THREE.Mesh(new THREE.LatheGeometry(stemPts, 14), mats.gildedGold);
  g.add(stem);

  // Flame bulb & prism geometries
  const flamePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.048 * scale, 0.035 * scale),
    new THREE.Vector2(0.045 * scale, 0.085 * scale),
    new THREE.Vector2(0.018 * scale, 0.14 * scale),
    new THREE.Vector2(0.0, 0.17 * scale),
  ];
  const flameGeo = new THREE.LatheGeometry(flamePts, 8);
  const candleSleeveGeo = new THREE.CylinderGeometry(0.026 * scale, 0.028 * scale, 0.14 * scale, 8);
  const bobecheGeo = new THREE.CylinderGeometry(0.085 * scale, 0.04 * scale, 0.04 * scale, 10);
  const prismGeo = new THREE.OctahedronGeometry(0.068 * scale, 0);

  // Three concentric gilded brass hoops with S-scroll arms, candle sleeves, crystal curtains & draped festoons
  const tiers = [
    { y: -0.38 * scale, r: 1.52 * scale, dropH: 0.44 * scale, bulbs: 12 },
    { y: -0.96 * scale, r: 1.04 * scale, dropH: 0.4 * scale, bulbs: 8 },
    { y: -1.46 * scale, r: 0.58 * scale, dropH: 0.34 * scale, bulbs: 6 },
  ];

  tiers.forEach((tier, tIdx) => {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(tier.r, 0.046 * scale, 8, 28), mats.gildedGold);
    hoop.rotation.x = Math.PI * 0.5;
    hoop.position.y = tier.y;
    g.add(hoop);

    // Inner filigree crystal bead skirt
    const crystalSkirt = new THREE.Mesh(
      new THREE.CylinderGeometry(tier.r * 0.96, tier.r * 0.86, tier.dropH, 20, 1, true),
      mats.chandelierCrystal,
    );
    crystalSkirt.position.y = tier.y - tier.dropH * 0.5;
    g.add(crystalSkirt);

    // S-scroll arms, candles, flame bulbs & festoon swags
    for (let i = 0; i < tier.bulbs; i++) {
      const a = (i / tier.bulbs) * Math.PI * 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const bx = cosA * (tier.r + 0.14 * scale);
      const bz = sinA * (tier.r + 0.14 * scale);

      // Curved S-scroll radial brass arm from central stem out to candle holder (outer & mid tiers)
      if (tIdx < 2 && i % 2 === 0) {
        const armCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(cosA * 0.16 * scale, tier.y + 0.12 * scale, sinA * 0.16 * scale),
          new THREE.Vector3(cosA * tier.r * 0.55, tier.y - 0.18 * scale, sinA * tier.r * 0.55),
          new THREE.Vector3(bx, tier.y - 0.04 * scale, bz),
        ]);
        const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 8, 0.022 * scale, 6, false), mats.gildedGold);
        g.add(arm);
      }

      // Bobeche cup + fluted candle sleeve + glowing teardrop flame bulb
      const cup = new THREE.Mesh(bobecheGeo, mats.gildedGold);
      cup.position.set(bx, tier.y + 0.01 * scale, bz);
      g.add(cup);

      const sleeve = new THREE.Mesh(candleSleeveGeo, mats.creamPlaster);
      sleeve.position.set(bx, tier.y + 0.1 * scale, bz);
      g.add(sleeve);

      const bulb = new THREE.Mesh(flameGeo, mats.warmBulbEmissive);
      bulb.name = `${name}_Bulb_T${tIdx}_${i}`;
      bulb.position.set(bx, tier.y + 0.16 * scale, bz);
      g.add(bulb);

      // Sparkling crystal prism drop beneath hoop
      const prism = new THREE.Mesh(prismGeo, mats.chandelierCrystal);
      prism.position.set(cosA * tier.r * 0.9, tier.y - tier.dropH - 0.04 * scale, sinA * tier.r * 0.9);
      prism.scale.set(0.58, 1.55, 0.58);
      g.add(prism);

      // Crystal bead festoon swag between adjacent outer tier arms
      if (tIdx === 0) {
        const aNext = ((i + 1) / tier.bulbs) * Math.PI * 2;
        const aMid = (a + aNext) * 0.5;
        const swagCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(cosA * tier.r, tier.y, sinA * tier.r),
          new THREE.Vector3(Math.cos(aMid) * tier.r * 0.98, tier.y - 0.28 * scale, Math.sin(aMid) * tier.r * 0.98),
          new THREE.Vector3(Math.cos(aNext) * tier.r, tier.y, Math.sin(aNext) * tier.r),
        ]);
        const swag = new THREE.Mesh(new THREE.TubeGeometry(swagCurve, 6, 0.022 * scale, 5, false), mats.chandelierCrystal);
        g.add(swag);
      }
    }
  });

  // Refined LatheGeometry faceted crystal teardrop finial at bottom (eliminates bulky octahedron!)
  const finialPts = [
    new THREE.Vector2(0.0, -2.38 * scale),
    new THREE.Vector2(0.11 * scale, -2.22 * scale),
    new THREE.Vector2(0.16 * scale, -2.08 * scale),
    new THREE.Vector2(0.08 * scale, -1.94 * scale),
    new THREE.Vector2(0.14 * scale, -1.86 * scale),
    new THREE.Vector2(0.0, -1.82 * scale),
  ];
  const finial = new THREE.Mesh(new THREE.LatheGeometry(finialPts, 10), mats.chandelierCrystal);
  g.add(finial);

  return g;
}

/**
 * Builds a sculpted fluted Corinthian interior column with stepped pedestal, LatheGeometry Attic base,
 * fluted vertical shaft ribs, gilded astragal necking ring, multi-tier acanthus/volute capital, and abacus.
 */
function buildCorinthianColumn(
  mats: FillmoreMaterials,
  name: string,
  height: number,
  radius = 0.34,
  compactBase = false,
): THREE.Group {
  const col = new THREE.Group();
  col.name = name;

  const plinthH = compactBase ? 0.34 : 0.64;
  const plinthW = compactBase ? radius * 2.35 : radius * 2.65;

  // Stepped dark marble pedestal plinth + gilded cap trim
  addBox(col, `${name}_Plinth`, plinthW, plinthH, plinthW, mats.darkMarble, 0, plinthH * 0.5, 0);
  addBox(col, `${name}_PlinthTrim`, plinthW + 0.06, 0.08, plinthW + 0.06, mats.antiqueBrass, 0, plinthH + 0.02, 0);

  // Contact AO grounding shadow under floor columns
  if (!compactBase) {
    const ao = new THREE.Mesh(new THREE.PlaneGeometry(plinthW * 1.55, plinthW * 1.55), mats.aoCircleMat);
    ao.rotation.x = -Math.PI * 0.5;
    ao.position.y = 0.012;
    col.add(ao);
  }

  // LatheGeometry Attic torus-scotia-torus marble base
  const baseGeo = createAtticBaseGeo(radius);
  const base = new THREE.Mesh(baseGeo, mats.creamMarble);
  base.position.y = plinthH + 0.04;
  col.add(base);

  // Fluted architectural column shaft with subtle entasis taper
  const shaftStartY = plinthH + 0.38;
  const capH = 0.72;
  const shaftH = Math.max(1.0, height - shaftStartY - capH);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.9, radius, shaftH, 16), mats.creamPlaster);
  shaft.position.y = shaftStartY + shaftH * 0.5;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  col.add(shaft);

  // 10 crisp fluted architectural ribs around shaft perimeter
  const fluteCount = 10;
  for (let f = 0; f < fluteCount; f++) {
    const a = (f / fluteCount) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.09, radius * 0.1, shaftH - 0.12, 6), mats.creamMarble);
    rib.position.set(Math.cos(a) * radius * 0.94, shaftStartY + shaftH * 0.5, Math.sin(a) * radius * 0.94);
    col.add(rib);
  }

  // Gilded astragal necking torus ring
  const neckY = height - capH;
  const astragal = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.94, 0.04, 8, 16), mats.gildedGold);
  astragal.rotation.x = Math.PI * 0.5;
  astragal.position.y = neckY + 0.04;
  col.add(astragal);

  // Sculpted multi-tier Corinthian acanthus bell capital + 4 diagonal scroll volutes
  const capLower = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.18, radius * 0.94, 0.28, 12), mats.gildedGold);
  capLower.position.y = neckY + 0.2;
  col.add(capLower);
  const capUpper = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.38, radius * 1.14, 0.26, 12), mats.gildedGold);
  capUpper.position.y = neckY + 0.44;
  col.add(capUpper);

  for (let v = 0; v < 4; v++) {
    const va = (v / 4) * Math.PI * 2 + Math.PI * 0.25;
    const vol = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.24, radius * 0.08, 6, 10), mats.gildedGold);
    vol.position.set(Math.cos(va) * radius * 1.16, neckY + 0.52, Math.sin(va) * radius * 1.16);
    vol.rotation.y = -va;
    col.add(vol);
  }

  // Stepped gilded & cream abacus cap
  addBox(col, `${name}_Abacus`, radius * 2.72, 0.15, radius * 2.72, mats.gildedGold, 0, height - 0.075, 0);

  return col;
}

/**
 * Builds an ornate double-arm Beaux-Arts brass wall sconce with curved S-scroll arms & tulip glass shades.
 */
function buildWallSconce(
  mats: FillmoreMaterials,
  tulipGeo: THREE.LatheGeometry,
  name: string,
): THREE.Group {
  const sc = new THREE.Group();
  sc.name = name;

  // Sculpted cast-brass oval backplate with finial tips
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 12), mats.antiqueBrass);
  plate.rotation.x = Math.PI * 0.5;
  plate.scale.set(0.82, 1, 1.95);
  plate.position.set(0, 0, 0.03);
  sc.add(plate);

  for (const fy of [-0.31, 0.31]) {
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 8), mats.gildedGold);
    fin.position.set(0, fy, 0.04);
    if (fy < 0) fin.rotation.x = Math.PI;
    sc.add(fin);
  }

  for (const side of [-1, 1]) {
    // Graceful curved S-scroll brass arm
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.04, 0.06),
      new THREE.Vector3(side * 0.14, -0.14, 0.16),
      new THREE.Vector3(side * 0.24, -0.06, 0.23),
      new THREE.Vector3(side * 0.24, 0.03, 0.23),
    ]);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 10, 0.02, 6, false), mats.antiqueBrass);
    sc.add(arm);

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.035, 0.04, 10), mats.gildedGold);
    cup.position.set(side * 0.24, 0.04, 0.23);
    sc.add(cup);

    const shade = new THREE.Mesh(tulipGeo, mats.sconceGlowEmissive);
    shade.name = `${name}_Shade_${side}`;
    shade.position.set(side * 0.24, 0.05, 0.23);
    sc.add(shade);
  }
  return sc;
}

/**
 * Builds the Grand Lobby & Mezzanine Promenade (Z = +16.4 back to Z = +8.6) with arched gilded portals,
 * backlit "ORCHESTRA · MAIN FLOOR" signs, tied-back velvet drapery, closed-stringer grand marble stairs
 * with brass carpet rods, and an ornate mahogany lobby cocktail bar.
 */
function buildGrandLobby(
  mats: FillmoreMaterials,
  balusterGeo: THREE.LatheGeometry,
  chandeliersGroup: THREE.Group,
): THREE.Group {
  const lobby = new THREE.Group();
  lobby.name = 'Static_Interior_GrandLobby';

  const innerW = FILLMORE_DIMS.width - FILLMORE_DIMS.wallThickness * 2;
  const frontZ = FILLMORE_DIMS.vestibuleBackZ; // 16.4
  const backZ = FILLMORE_DIMS.lobbyBackZ; // 8.6
  const depth = frontZ - backZ; // 7.8m
  const centerZ = (frontZ + backZ) * 0.5; // 12.5
  const floorY = FILLMORE_DIMS.lobbyFloorY;
  const mezzY = FILLMORE_DIMS.mezzanineFloorY;

  // Main inlaid marble & terrazzo lobby floor + framed carpet runner with brass inlay border
  addBox(lobby, 'Lobby_TerrazzoFloor', innerW, 0.16, depth, mats.lobbyTerrazzo, 0, floorY - 0.08, centerZ, false, true);
  addBox(lobby, 'Lobby_CarpetBorder', 10.84, 0.018, depth - 0.96, mats.antiqueBrass, 0, floorY + 0.009, centerZ, false, true);
  addBox(lobby, 'Lobby_CarpetRunner', 10.6, 0.025, depth - 1.2, mats.fillmoreCarpet, 0, floorY + 0.015, centerZ, false, true);

  // Lobby dividing wall between Lobby and Main Auditorium (Z = 8.6) with 3 grand arched portals!
  const divWall = new THREE.Group();
  divWall.name = 'Static_Interior_LobbyDividerWall';
  // Solid damask piers meeting every portal jamb flush with zero vertical side gaps!
  const pierSpecs: Array<[number, number]> = [
    [-9.55, 4.2],
    [-3.0, 3.12],
    [3.0, 3.12],
    [9.55, 4.2],
  ];
  pierSpecs.forEach(([px, pw], idx) => {
    addWorldScaledBox(divWall, `LobbyDivider_Pier_${idx + 1}`, pw, mezzY, 0.55, mats.crimsonDamask, 8.5, 8.5, px, mezzY * 0.5, backZ);
    // Dark mahogany wainscoting & gilded dado rail along lower wall
    addBox(divWall, `LobbyDivider_Wainscot_${idx + 1}`, pw + 0.04, 1.15, 0.62, mats.mahoganyWood, px, 0.58, backZ);
    addBox(divWall, `LobbyDivider_DadoRail_${idx + 1}`, pw + 0.08, 0.07, 0.68, mats.gildedGold, px, 1.18, backZ);
  });
  // Solid spandrel beam above the 3 entry portals up to mezzanine ceiling (proportional 1:1 crimson damask scale!)
  addWorldScaledBox(divWall, 'LobbyDivider_UpperWall', innerW, 10.6, 0.55, mats.crimsonDamask, 8.5, 8.5, 0, mezzY + 5.3, backZ);

  // Sculpted Beaux-Arts Entry Portals with Solid Damask Transom Headers, Backlit Signs & Pleated Velvet Drapes
  const portalCurtainGeo = createTiedCurtainGeo(3.38, 0.165, 0.085, 0.205);
  const portalValance = createPleatedSwagValanceGeo(2.54, 0.44, 4.5, 0.016);
  const portalFringeGeo = new THREE.TubeGeometry(portalValance.hemCurve, 28, 0.015, 6, false);
  const portalXs = [-6.0, 0.0, 6.0];
  portalXs.forEach((px, idx) => {
    // Solid crimson damask transom spandrel wall above portal header up into mezzanine deck
    const transomH = mezzY - 3.5;
    addWorldScaledBox(
      divWall,
      `LobbyPortal_TransomWall_${idx + 1}`,
      2.96,
      transomH + 0.06,
      0.55,
      mats.crimsonDamask,
      8.5,
      8.5,
      px,
      3.5 + transomH * 0.5,
      backZ,
    );

    // Carved mahogany & gilded Beaux-Arts portal jamb pilasters + slim entablature header giving sign clean breathing room
    for (const side of [-1, 1]) {
      addBox(divWall, `LobbyPortal_JambWood_${idx + 1}_${side}`, 0.22, 3.5, 0.64, mats.mahoganyWood, px + side * 1.44, 1.75, backZ);
      addBox(divWall, `LobbyPortal_JambGold_${idx + 1}_${side}`, 0.1, 3.5, 0.7, mats.gildedGold, px + side * 1.42, 1.75, backZ);
      addBox(divWall, `LobbyPortal_JambPlinth_${idx + 1}_${side}`, 0.28, 0.26, 0.74, mats.darkMarble, px + side * 1.44, 0.13, backZ);
    }
    addBox(divWall, `LobbyPortal_Header_${idx + 1}`, 3.16, 0.14, 0.7, mats.gildedGold, px, 3.53, backZ);
    addBox(divWall, `LobbyPortal_CorniceCap_${idx + 1}`, 3.3, 0.06, 0.78, mats.limestoneTrim, px, 3.63, backZ);

    // Backlit historic glass directional plaque centered cleanly between cornice (3.66) and mezzanine soffit (4.14)
    const portalSignMat =
      idx === 1 ? mats.exitPortalSignMat : idx === 0 ? mats.portalSignLeftMat : mats.portalSignRightMat;
    addBox(divWall, `LobbyPortal_SignHousing_${idx + 1}`, 2.38, 0.25, 0.14, mats.bronzeFrame, px, 3.9, backZ + 0.34);
    addBox(divWall, `LobbyPortal_SignTrim_${idx + 1}`, 2.44, 0.29, 0.08, mats.gildedGold, px, 3.9, backZ + 0.31);
    const signFace = new THREE.Mesh(new THREE.PlaneGeometry(2.24, 0.195), portalSignMat);
    signFace.name = `LightFixture_Emissive_LobbyPortalSign_${idx + 1}`;
    signFace.position.set(px, 3.9, backZ + 0.415);
    divWall.add(signFace);

    // Polished brass drapery rod with mounting brackets & spherical finials inside upper doorway
    const drapeRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.64, 10), mats.antiqueBrass);
    drapeRod.rotation.z = Math.PI * 0.5;
    drapeRod.position.set(px, 3.43, backZ + 0.08);
    divWall.add(drapeRod);
    for (const side of [-1, 1]) {
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), mats.gildedGold);
      finial.position.set(px + side * 1.32, 3.43, backZ + 0.08);
      divWall.add(finial);
    }

    // Sculpted pleated crimson velvet festoon valance + contoured scalloped bullion fringe
    const swagMesh = new THREE.Mesh(portalValance.geo, mats.crimsonVelvet);
    swagMesh.name = `LobbyPortal_Valance_${idx + 1}`;
    swagMesh.position.set(px, 3.43, backZ + 0.08);
    divWall.add(swagMesh);

    const fringe = new THREE.Mesh(portalFringeGeo, mats.velvetGoldTrim);
    fringe.position.set(px, 3.43, backZ + 0.08);
    divWall.add(fringe);

    // Tied-back hourglass crushed velvet drapes with angled braided-cord sash anchored to portal jamb
    for (const side of [-1, 1]) {
      const drape = new THREE.Mesh(portalCurtainGeo, mats.crimsonVelvet);
      drape.name = `LobbyPortal_Drape_${idx + 1}_${side > 0 ? 'L' : 'R'}`;
      drape.position.set(px + side * 1.07, floorY, backZ + 0.06);
      divWall.add(drape);

      const cordCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(px + side * 1.28, floorY + 1.34, backZ + 0.03),
        new THREE.Vector3(px + side * 1.08, floorY + 1.22, backZ + 0.165),
        new THREE.Vector3(px + side * 0.95, floorY + 1.18, backZ + 0.06),
        new THREE.Vector3(px + side * 1.08, floorY + 1.24, backZ - 0.045),
        new THREE.Vector3(px + side * 1.28, floorY + 1.34, backZ + 0.03),
      ]);
      const tie = new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 20, 0.017, 7, false), mats.velvetGoldTrim);
      divWall.add(tie);

      const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.025, 10), mats.gildedGold);
      rosette.rotation.z = Math.PI * 0.5;
      rosette.position.set(px + side * 1.31, floorY + 1.34, backZ + 0.06);
      divWall.add(rosette);
    }
  });

  // True Full-Arch Sculpted Beaux-Arts Gilt Pier Mirrors (continuous arched silvered glass + extruded gilt molding) & Console Tables
  const mirInnerHalfW = 0.52;
  const mirRectH = 1.72;
  const mirOuterHalfW = 0.61;
  const mirGlassShape = new THREE.Shape();
  mirGlassShape.moveTo(-mirInnerHalfW, 0);
  mirGlassShape.lineTo(mirInnerHalfW, 0);
  mirGlassShape.lineTo(mirInnerHalfW, mirRectH);
  mirGlassShape.absarc(0, mirRectH, mirInnerHalfW, 0, Math.PI, false);
  mirGlassShape.closePath();

  const mirGlassGeo = new THREE.ShapeGeometry(mirGlassShape, 24);
  const mgPos = mirGlassGeo.attributes.position as THREE.BufferAttribute;
  const mgUv = mirGlassGeo.attributes.uv as THREE.BufferAttribute;
  const mirFullH = mirRectH + mirInnerHalfW;
  for (let i = 0; i < mgPos.count; i++) {
    const u = (mgPos.getX(i) + mirInnerHalfW) / (mirInnerHalfW * 2);
    const v = mgPos.getY(i) / mirFullH;
    mgUv.setXY(i, THREE.MathUtils.clamp(u, 0, 1), THREE.MathUtils.clamp(v, 0, 1));
  }
  mgUv.needsUpdate = true;

  const mirFrameShape = new THREE.Shape();
  mirFrameShape.moveTo(-mirOuterHalfW, -0.09);
  mirFrameShape.lineTo(mirOuterHalfW, -0.09);
  mirFrameShape.lineTo(mirOuterHalfW, mirRectH);
  mirFrameShape.absarc(0, mirRectH, mirOuterHalfW, 0, Math.PI, false);
  mirFrameShape.closePath();
  const mirHole = new THREE.Path();
  mirHole.moveTo(-mirInnerHalfW, 0);
  mirHole.lineTo(mirInnerHalfW, 0);
  mirHole.lineTo(mirInnerHalfW, mirRectH);
  mirHole.absarc(0, mirRectH, mirInnerHalfW, 0, Math.PI, false);
  mirHole.closePath();
  mirFrameShape.holes.push(mirHole);

  const mirFrameGeo = new THREE.ExtrudeGeometry(mirFrameShape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 24,
  });

  for (const px of [-3.0, 3.0]) {
    const pierGrp = new THREE.Group();
    pierGrp.name = `Lobby_PierMirrorEnsemble_${px > 0 ? 'L' : 'R'}`;
    pierGrp.position.set(px, floorY, backZ + 0.295);

    // Continuous arched gilded frame + luminous beveled silvered Venetian mirror glass seated cleanly above dado rail
    const mirY = 1.25;
    const mirrorFrame = new THREE.Mesh(mirFrameGeo, mats.gildedGold);
    mirrorFrame.name = 'Mirror_ArchedGiltFrame';
    mirrorFrame.position.set(0, mirY, 0);
    pierGrp.add(mirrorFrame);

    const mirrorFace = new THREE.Mesh(mirGlassGeo, mats.mirrorGlassMat);
    mirrorFace.name = 'Mirror_ArchedSilverGlass';
    mirrorFace.position.set(0, mirY, 0.048);
    pierGrp.add(mirrorFace);

    // Sculpted front-facing gilded Beaux-Arts cartouche cabochon & twin volute scrolls crowning the arch apex
    const crestMedallion = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.055, 16), mats.gildedGold);
    crestMedallion.rotation.x = Math.PI * 0.5;
    crestMedallion.scale.set(1.2, 1.0, 0.92);
    crestMedallion.position.set(0, mirY + mirRectH + mirOuterHalfW + 0.05, 0.048);
    pierGrp.add(crestMedallion);
    const crestCabochon = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), mats.antiqueBrass);
    crestCabochon.scale.set(1.15, 0.95, 0.45);
    crestCabochon.position.set(0, mirY + mirRectH + mirOuterHalfW + 0.05, 0.074);
    pierGrp.add(crestCabochon);
    for (const cSide of [-1, 1]) {
      const scroll = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.024, 6, 12), mats.gildedGold);
      scroll.position.set(cSide * 0.16, mirY + mirRectH + mirOuterHalfW + 0.02, 0.045);
      pierGrp.add(scroll);
    }

    // Sculpted mahogany console table with cream marble top & twin brass table lamps
    addBox(pierGrp, 'Console_MarbleTop', 1.38, 0.06, 0.44, mats.creamMarble, 0, 0.88, 0.25);
    addBox(pierGrp, 'Console_Apron', 1.28, 0.12, 0.38, mats.mahoganyWood, 0, 0.79, 0.25);
    addBox(pierGrp, 'Console_GoldTrim', 1.3, 0.03, 0.4, mats.gildedGold, 0, 0.74, 0.25);
    for (const lx of [-0.54, 0.54]) {
      for (const lz of [0.11, 0.39]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.022, 0.74, 8), mats.mahoganyWood);
        leg.position.set(lx, 0.37, lz);
        pierGrp.add(leg);
      }
      // Brass table lamp with glowing warm shade
      const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.26, 10), mats.antiqueBrass);
      lampBase.position.set(lx * 0.82, 1.04, 0.25);
      pierGrp.add(lampBase);
      const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.13, 0.18, 12), mats.tableLampShadeMat);
      lampShade.position.set(lx * 0.82, 1.24, 0.25);
      pierGrp.add(lampShade);
    }
    divWall.add(pierGrp);
  }
  // Vintage glowing red glass "EXIT" signs above both lobby stair landings (cleanly clear of mezzanine soffit)
  for (const side of [-1, 1]) {
    addBox(divWall, `Lobby_ExitSignBox_${side > 0 ? 'L' : 'R'}`, 0.72, 0.28, 0.12, mats.bronzeFrame, side * 9.5, 3.92, backZ + 0.34, false, false);
    const exFace = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.22), mats.exitSignMat);
    exFace.position.set(side * 9.5, 3.92, backZ + 0.405);
    divWall.add(exFace);
  }
  lobby.add(divWall);

  // Sculpted Beaux-Arts Circular Crimson Velvet Tufted Lobby Banquette Ottoman & Classical Bronze Urn
  const banq = new THREE.Group();
  banq.name = 'Props_Lobby_CenterBanquette';
  banq.position.set(2.4, floorY + 0.025, 13.0);
  const banqAo = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 2.75), mats.aoCircleMat);
  banqAo.rotation.x = -Math.PI * 0.5;
  banqAo.position.y = 0.01;
  banq.add(banqAo);

  // Molded dark mahogany stepped base plinth
  const plinthPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.02, 0.0),
    new THREE.Vector2(1.02, 0.05),
    new THREE.Vector2(0.96, 0.09),
    new THREE.Vector2(0.94, 0.16),
    new THREE.Vector2(0.98, 0.19),
    new THREE.Vector2(0.0, 0.19),
  ];
  const banqPlinth = new THREE.Mesh(new THREE.LatheGeometry(plinthPts, 32), mats.mahoganyWood);
  banqPlinth.castShadow = true;
  banqPlinth.receiveShadow = true;
  banq.add(banqPlinth);

  // Lower & upper braided gold bullion piping rings
  for (const [py, pr] of [
    [0.195, 0.99],
    [0.52, 0.96],
  ]) {
    const trim = new THREE.Mesh(new THREE.TorusGeometry(pr, 0.02, 8, 32), mats.gildedGold);
    trim.rotation.x = Math.PI * 0.5;
    trim.position.y = py;
    banq.add(trim);
  }

  // Pillowed circular velvet cushion ring with soft crowned bolster profile
  const seatPts = [
    new THREE.Vector2(0.46, 0.19),
    new THREE.Vector2(0.98, 0.19),
    new THREE.Vector2(1.03, 0.29),
    new THREE.Vector2(1.02, 0.44),
    new THREE.Vector2(0.96, 0.53),
    new THREE.Vector2(0.76, 0.565),
    new THREE.Vector2(0.53, 0.53),
    new THREE.Vector2(0.46, 0.48),
  ];
  const banqSeat = new THREE.Mesh(new THREE.LatheGeometry(seatPts, 32), mats.crimsonVelvet);
  banqSeat.castShadow = true;
  banqSeat.receiveShadow = true;
  banq.add(banqSeat);

  // Subtle vertical pleated upholstery ribs around the tufted velvet backrest column
  const backPts = [
    new THREE.Vector2(0.54, 0.5),
    new THREE.Vector2(0.56, 0.62),
    new THREE.Vector2(0.51, 0.8),
    new THREE.Vector2(0.45, 0.98),
    new THREE.Vector2(0.46, 1.07),
    new THREE.Vector2(0.0, 1.07),
  ];
  const banqBack = new THREE.Mesh(new THREE.LatheGeometry(backPts, 32), mats.crimsonVelvet);
  banqBack.castShadow = true;
  banq.add(banqBack);

  const tuftButtonGeo = new THREE.SphereGeometry(0.015, 8, 6);
  for (let t = 0; t < 12; t++) {
    const ang = (t / 12) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 0.52, 8), mats.crimsonVelvet);
    rib.position.set(Math.cos(ang) * 0.49, 0.78, Math.sin(ang) * 0.49);
    rib.rotation.z = Math.cos(ang) * 0.14;
    rib.rotation.x = -Math.sin(ang) * 0.14;
    banq.add(rib);

    // Antique-brass diamond-tuft buttons nestled in the upholstery valleys
    const midAng = ang + Math.PI / 12;
    for (const [by, br] of [
      [0.68, 0.535],
      [0.9, 0.472],
    ]) {
      const btn = new THREE.Mesh(tuftButtonGeo, mats.antiqueBrass);
      btn.position.set(Math.cos(midAng) * br, by, Math.sin(midAng) * br);
      banq.add(btn);
    }
  }

  // Bullnose cream marble plinth table cap + classical sculpted bronze Beaux-Arts urn
  const capPts = [
    new THREE.Vector2(0.0, 1.06),
    new THREE.Vector2(0.48, 1.06),
    new THREE.Vector2(0.51, 1.095),
    new THREE.Vector2(0.51, 1.13),
    new THREE.Vector2(0.47, 1.155),
    new THREE.Vector2(0.0, 1.155),
  ];
  const banqCap = new THREE.Mesh(new THREE.LatheGeometry(capPts, 28), mats.creamMarble);
  banq.add(banqCap);

  const urnPts = [
    new THREE.Vector2(0.0, 1.155),
    new THREE.Vector2(0.22, 1.155),
    new THREE.Vector2(0.19, 1.21),
    new THREE.Vector2(0.11, 1.29),
    new THREE.Vector2(0.15, 1.36),
    new THREE.Vector2(0.27, 1.49),
    new THREE.Vector2(0.28, 1.59),
    new THREE.Vector2(0.21, 1.67),
    new THREE.Vector2(0.29, 1.74),
    new THREE.Vector2(0.25, 1.76),
    new THREE.Vector2(0.18, 1.69),
  ];
  const banqUrn = new THREE.Mesh(new THREE.LatheGeometry(urnPts, 24), mats.antiqueBrass);
  banqUrn.castShadow = true;
  banq.add(banqUrn);

  // Sculpted classical bronze side handles on urn
  for (const hSide of [-1, 1]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.016, 8, 16, Math.PI * 1.15), mats.gildedGold);
    handle.position.set(hSide * 0.27, 1.54, 0);
    handle.rotation.z = hSide > 0 ? -Math.PI * 0.55 : Math.PI * 0.55;
    banq.add(handle);
  }

  // Organic multi-frond parlor palm & boxwood arrangement (replaces single low-poly ball)
  const frondGeo = new THREE.ConeGeometry(0.11, 0.62, 5);
  frondGeo.scale(1.35, 1.0, 0.22);
  frondGeo.translate(0, 0.28, 0);
  for (let f = 0; f < 11; f++) {
    const ang = (f / 11) * Math.PI * 2 + (f % 2) * 0.14;
    const isOuter = f % 2 === 0;
    const frond = new THREE.Mesh(frondGeo, mats.evergreenFoliageMat);
    frond.position.set(Math.cos(ang) * 0.05, 1.67, Math.sin(ang) * 0.05);
    frond.rotation.y = -ang + Math.PI * 0.5;
    frond.rotation.x = isOuter ? 0.78 : 0.42;
    frond.scale.setScalar(isOuter ? 1.05 : 0.82);
    banq.add(frond);
  }
  for (let c = 0; c < 5; c++) {
    const ang = (c / 5) * Math.PI * 2;
    const tuft = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 1), mats.evergreenFoliageMat);
    tuft.position.set(Math.cos(ang) * 0.14, 1.74 + (c % 2) * 0.05, Math.sin(ang) * 0.14);
    tuft.scale.set(1.15, 0.75, 1.15);
    banq.add(tuft);
  }
  lobby.add(banq);

  // Hero Mahogany Lobby Cocktail Bar tucked on Left Lobby Alcove (Z = 10.6, X = -7.6)
  const bar = new THREE.Group();
  bar.name = 'Static_Interior_LobbyBar';
  bar.position.set(-7.6, floorY, 10.6);
  bar.rotation.y = Math.PI * 0.5;

  // Contact AO strip under bar front
  const barAo = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.4), mats.aoStripMat);
  barAo.rotation.x = -Math.PI * 0.5;
  barAo.position.set(0, 0.012, 0.95);
  bar.add(barAo);

  // Dark marble plinth toe-kick, paneled mahogany bar body & molded brass trim panels
  addBox(bar, 'LobbyBar_ToeKick', 4.66, 0.14, 0.78, mats.darkMarble, 0, 0.07, 0.6);
  addBox(bar, 'LobbyBar_MahoganyFront', 4.6, 0.98, 0.72, mats.mahoganyWood, 0, 0.6, 0.6);
  for (const px of [-1.65, -0.55, 0.55, 1.65]) {
    addBox(bar, `LobbyBar_PanelMold_${px}`, 0.88, 0.66, 0.04, mats.antiqueBrass, px, 0.6, 0.97);
    addBox(bar, `LobbyBar_PanelInset_${px}`, 0.78, 0.56, 0.05, mats.mahoganyWood, px, 0.6, 0.975);
  }
  // Bullnose cream marble bartop with brass edge strip
  addBox(bar, 'LobbyBar_MarbleTop', 4.86, 0.09, 0.92, mats.creamMarble, 0, 1.135, 0.62);
  addBox(bar, 'LobbyBar_TopTrim', 4.9, 0.03, 0.94, mats.antiqueBrass, 0, 1.09, 0.62);

  // Brass footrail with mounting stanchion brackets
  const footrail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 4.65, 10), mats.antiqueBrass);
  footrail.rotation.z = Math.PI * 0.5;
  footrail.position.set(0, 0.22, 1.12);
  bar.add(footrail);
  for (const bx of [-2.1, -0.7, 0.7, 2.1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.22, 8), mats.antiqueBrass);
    post.position.set(bx, 0.11, 1.12);
    bar.add(post);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 8), mats.antiqueBrass);
    arm.rotation.x = Math.PI * 0.5;
    arm.position.set(bx, 0.22, 1.02);
    bar.add(arm);
  }

  // Polished 4-tap brass draft beer tower & stainless drip tray on bartop
  addBox(bar, 'LobbyBar_DripTray', 0.64, 0.02, 0.22, mats.chromeHardware, 0.9, 1.19, 0.56);
  const tapPost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.44, 10), mats.antiqueBrass);
  tapPost.position.set(0.9, 1.4, 0.52);
  bar.add(tapPost);
  const tapHeader = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.48, 10), mats.antiqueBrass);
  tapHeader.rotation.z = Math.PI * 0.5;
  tapHeader.position.set(0.9, 1.62, 0.52);
  bar.add(tapHeader);
  for (let t = 0; t < 4; t++) {
    const tx = 0.72 + t * 0.12;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.16, 6), mats.mahoganyWood);
    handle.position.set(tx, 1.72, 0.58);
    handle.rotation.x = 0.24;
    bar.add(handle);
  }

  // Overhead brass hanging stemware canopy rack above bar
  addBox(bar, 'LobbyBar_OverheadRackFrame', 4.2, 0.08, 0.62, mats.antiqueBrass, 0, 2.78, 0.55);
  for (const hx of [-1.95, 1.95]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.4, 8), mats.antiqueBrass);
    rod.position.set(hx, 3.48, 0.55);
    bar.add(rod);
  }

  // AAA 1925 club mahogany & crimson velvet cocktail barstools with splayed legs, brass ferrules, footrests & crescent backs
  [-1.6, -0.55, 0.55, 1.6].forEach((sx, idx) => {
    const stool = buildLobbyBarstool(mats, `LobbyBar_CocktailBarstool_${idx + 1}`);
    stool.position.set(sx, 0, 1.46);
    bar.add(stool);
  });

  // Vintage Brass Cash Register & Bartop Cocktail Glassware Clusters on Marble Bartop
  addBox(bar, 'LobbyBar_RegisterBase', 0.44, 0.14, 0.36, mats.antiqueBrass, -1.25, 1.25, 0.48);
  addBox(bar, 'LobbyBar_RegisterTop', 0.38, 0.22, 0.28, mats.gildedGold, -1.25, 1.42, 0.45);
  for (const [gx, gz] of [
    [-0.3, 0.76],
    [-0.14, 0.72],
    [0.2, 0.78],
    [1.65, 0.74],
    [1.82, 0.78],
  ] as const) {
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.12, 8), mats.chandelierCrystal);
    glass.position.set(gx, 1.24, gz);
    bar.add(glass);
  }

  // Backlit liquor bottle display shelving, gilded backbar mirror & carved mahogany crown
  addBox(bar, 'LobbyBar_BackCabinet', 4.65, 2.85, 0.48, mats.mahoganyWood, 0, 1.425, -0.75);
  addBox(bar, 'LobbyBar_BackCrown', 4.86, 0.18, 0.62, mats.gildedGold, 0, 2.9, -0.72);
  addBox(bar, 'LobbyBar_MirrorFrame', 4.24, 1.62, 0.06, mats.gildedGold, 0, 1.9, -0.52);
  const backbarMirror = new THREE.Mesh(new THREE.PlaneGeometry(4.06, 1.46), mats.mirrorGlassMat);
  backbarMirror.position.set(0, 1.9, -0.485);
  bar.add(backbarMirror);
  addBox(bar, 'LightFixture_Emissive_BarBackStripTop', 4.02, 0.06, 0.05, mats.barBacklightEmissive, 0, 2.6, -0.47, false, false);
  addBox(bar, 'LightFixture_Emissive_BarBackStripBot', 4.02, 0.08, 0.05, mats.barBacklightEmissive, 0, 1.24, -0.47, false, false);
  for (let row = 0; row < 2; row++) {
    const sy = 1.32 + row * 0.56;
    addBox(bar, `LobbyBar_Shelf_${row + 1}`, 4.15, 0.05, 0.28, mats.mahoganyWood, 0, sy, -0.58);
    for (let b = -6; b <= 6; b++) {
      const bh = 0.26 + ((Math.abs(b * 3 + row) % 3) * 0.045);
      const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.042, bh, 8), mats.amberBottleGlass);
      bottle.position.set(b * 0.28, sy + bh * 0.5 + 0.02, -0.58);
      bar.add(bottle);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.016, 0.07, 6), mats.gildedGold);
      neck.position.set(b * 0.28, sy + bh + 0.05, -0.58);
      bar.add(neck);
    }
  }
  lobby.add(bar);

  // Twin Sweeping Grand Marble Staircases arriving flush at the Mezzanine Stairwell Landing (Z = 10.6)
  for (const side of [-1, 1]) {
    const stair = new THREE.Group();
    stair.name = `Static_Interior_GrandStaircase_${side > 0 ? 'Left' : 'Right'}`;
    const stairX = side * 9.5;
    const stepCount = 18;
    const totalRun = 4.5;
    const riseTotal = mezzY - floorY;
    const stepRise = riseTotal / stepCount;
    const stepTread = totalRun / stepCount;
    const stairW = 2.45;
    const startZ = frontZ - 1.3; // 15.1
    const endZ = startZ - totalRun; // 10.6

    // Closed solid marble structural stringer & soffit block beneath steps
    const stringerShape = new THREE.Shape();
    stringerShape.moveTo(0, 0);
    stringerShape.lineTo(totalRun, 0);
    stringerShape.lineTo(totalRun, riseTotal - 0.14);
    stringerShape.lineTo(0, 0.12);
    stringerShape.closePath();
    const stringerGeo = new THREE.ExtrudeGeometry(stringerShape, {
      depth: stairW - 0.08,
      bevelEnabled: false,
    });
    stringerGeo.rotateY(Math.PI * 0.5);
    const stringerMesh = new THREE.Mesh(stringerGeo, mats.creamMarble);
    stringerMesh.name = `Stair_ClosedSoffit_${side > 0 ? 'L' : 'R'}`;
    stringerMesh.position.set(stairX - (stairW - 0.08) * 0.5, floorY, startZ);
    stringerMesh.castShadow = true;
    stringerMesh.receiveShadow = true;
    stair.add(stringerMesh);

    // Dark mahogany wainscot fascia panel along the exposed inner face of the staircase stringer
    const innerFaceX = stairX - side * (stairW * 0.5);
    const trimShape = new THREE.Shape();
    trimShape.moveTo(0, 0);
    trimShape.lineTo(totalRun, 0);
    trimShape.lineTo(totalRun, riseTotal - 0.1);
    trimShape.lineTo(0, 0.22);
    trimShape.closePath();
    const trimGeo = new THREE.ExtrudeGeometry(trimShape, { depth: 0.08, bevelEnabled: false });
    trimGeo.rotateY(Math.PI * 0.5);
    const trimMesh = new THREE.Mesh(trimGeo, mats.mahoganyWood);
    trimMesh.position.set(innerFaceX - 0.04, floorY, startZ);
    stair.add(trimMesh);

    // Individual marble treads, crimson carpet runner & polished brass stair carpet rods
    for (let s = 0; s < stepCount; s++) {
      const sy = floorY + (s + 0.5) * stepRise;
      const sz = startZ - (s + 0.5) * stepTread;
      addBox(stair, `Stair_Step_${s + 1}`, stairW, stepRise + 0.04, stepTread + 0.05, mats.creamMarble, stairX, sy, sz);
      addBox(stair, `Stair_Carpet_${s + 1}`, 1.56, 0.025, stepTread + 0.04, mats.fillmoreCarpet, stairX, sy + stepRise * 0.5 + 0.016, sz, false, true);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.66, 8), mats.gildedGold);
      rod.rotation.z = Math.PI * 0.5;
      rod.position.set(stairX, sy + stepRise * 0.5 + 0.024, sz - stepTread * 0.45);
      stair.add(rod);
    }

    // Sweeping mahogany handrail + turned brass balusters along inner edge
    const railLen = Math.hypot(totalRun, riseTotal);
    const railPitch = Math.atan2(riseTotal, totalRun);
    const innerX = stairX - side * 1.18;
    const midY = (floorY + mezzY) * 0.5;
    const midZ = (startZ + endZ) * 0.5;

    const handrail = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, railLen), mats.mahoganyWood);
    handrail.name = `Stair_Handrail_${side > 0 ? 'L' : 'R'}`;
    handrail.position.set(innerX, midY + 0.98, midZ);
    handrail.rotation.x = railPitch;
    stair.add(handrail);

    const railTrim = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, railLen), mats.antiqueBrass);
    railTrim.position.set(innerX, midY + 0.9, midZ);
    railTrim.rotation.x = railPitch;
    stair.add(railTrim);

    // Ornate dark marble & brass globe newel posts at bottom AND top stair landing
    for (const [ny, nz] of [
      [floorY, startZ + 0.08],
      [mezzY, endZ - 0.02],
    ] as const) {
      addBox(stair, `Stair_NewelBase_${side}_${nz.toFixed(1)}`, 0.3, 0.2, 0.3, mats.darkMarble, innerX, ny + 0.1, nz);
      const newel = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.94, 12), mats.antiqueBrass);
      newel.position.set(innerX, ny + 0.67, nz);
      stair.add(newel);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mats.gildedGold);
      orb.position.set(innerX, ny + 1.22, nz);
      stair.add(orb);
    }

    // Short side return guardrail connecting stair top landing (Z = 10.6) cleanly to mezzanine front corner (Z = 11.34)
    addBox(stair, `Stair_LandingReturnRail_${side}`, 0.16, 0.1, 0.78, mats.mahoganyWood, innerX, mezzY + 1.04, endZ + 0.38);
    for (const rz of [endZ + 0.22, endZ + 0.5]) {
      const rPost = new THREE.Mesh(balusterGeo, mats.antiqueBrass);
      rPost.position.set(innerX, mezzY + 0.04, rz);
      stair.add(rPost);
    }

    // Sculpted turned brass balusters along stair run
    for (let b = 0; b < 10; b++) {
      const frac = (b + 0.5) / 10;
      const post = new THREE.Mesh(balusterGeo, mats.antiqueBrass);
      post.position.set(
        innerX,
        THREE.MathUtils.lerp(floorY, mezzY, frac) + 0.02,
        THREE.MathUtils.lerp(startZ, endZ, frac),
      );
      stair.add(post);
    }

    lobby.add(stair);
  }

  // Open-Gallery Mezzanine Promenade Overlook notched cleanly around both Grand Stairwells (no stair collision!)
  const mezz = new THREE.Group();
  mezz.name = 'Static_Interior_LobbyMezzanine';
  // Full-width rear walkway behind stair landings (Z = 8.6..10.6)
  addBox(mezz, 'Mezzanine_RearDeck', innerW, 0.36, 2.0, mats.creamPlaster, 0, mezzY - 0.18, backZ + 1.0);
  addBox(mezz, 'Mezzanine_RearCarpet', innerW - 0.4, 0.03, 1.8, mats.fillmoreCarpet, 0, mezzY + 0.015, backZ + 1.0, false, true);
  // Center cantilevered mezzanine promenade overlook between stairwells (X = ±8.34, Z = 10.6..11.45)
  addBox(mezz, 'Mezzanine_OverlookDeck', 16.68, 0.36, 0.85, mats.creamPlaster, 0, mezzY - 0.18, backZ + 2.425);
  addBox(mezz, 'Mezzanine_OverlookCarpet', 16.4, 0.03, 0.72, mats.fillmoreCarpet, 0, mezzY + 0.015, backZ + 2.36, false, true);

  // Sculpted frieze relief & gilded fascia spanning cleanly between stair landings + returned side caps!
  addFriezeBox(mezz, 'Mezzanine_ReliefFascia', 16.68, 0.44, 0.22, mats.friezeReliefMat, 8.0, 0, mezzY - 0.14, backZ + 2.82);
  addBox(mezz, 'Mezzanine_GoldTopTrim', 16.74, 0.09, 0.3, mats.gildedGold, 0, mezzY + 0.09, backZ + 2.84);
  addBox(mezz, 'Mezzanine_GoldBotTrim', 16.74, 0.09, 0.3, mats.gildedGold, 0, mezzY - 0.37, backZ + 2.84);
  for (const side of [-1, 1]) {
    addBox(mezz, `Mezzanine_SideReturnFascia_${side > 0 ? 'L' : 'R'}`, 0.24, 0.44, 0.88, mats.creamPlaster, side * 8.34, mezzY - 0.14, backZ + 2.42);
    addBox(mezz, `Mezzanine_SideReturnGoldTop_${side > 0 ? 'L' : 'R'}`, 0.3, 0.09, 0.9, mats.gildedGold, side * 8.34, mezzY + 0.09, backZ + 2.42);
    addBox(mezz, `Mezzanine_SideReturnGoldBot_${side > 0 ? 'L' : 'R'}`, 0.3, 0.09, 0.9, mats.gildedGold, side * 8.34, mezzY - 0.37, backZ + 2.42);
  }

  // Overlook balustrade rail terminated cleanly at both grand staircase landings with turned brass newel posts
  addBox(mezz, 'Mezzanine_Handrail', 16.64, 0.1, 0.18, mats.mahoganyWood, 0, mezzY + 1.04, backZ + 2.74);
  for (const nx of [-8.32, 8.32]) {
    addBox(mezz, `Mezzanine_NewelBase_${nx > 0 ? 'L' : 'R'}`, 0.24, 0.18, 0.24, mats.darkMarble, nx, mezzY + 0.09, backZ + 2.74);
    const nPost = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.92, 10), mats.antiqueBrass);
    nPost.position.set(nx, mezzY + 0.62, backZ + 2.74);
    mezz.add(nPost);
    const nOrb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mats.gildedGold);
    nOrb.position.set(nx, mezzY + 1.15, backZ + 2.74);
    mezz.add(nOrb);
  }
  const mezzBalCount = 27;
  const mezzBalInst = new THREE.InstancedMesh(balusterGeo, mats.antiqueBrass, mezzBalCount);
  mezzBalInst.name = 'Mezzanine_TurnedBalusters';
  const dummy = new THREE.Object3D();
  for (let i = 0; i < mezzBalCount; i++) {
    const bx = -7.95 + (i / (mezzBalCount - 1)) * 15.9;
    dummy.position.set(bx, mezzY + 0.04, backZ + 2.74);
    dummy.updateMatrix();
    mezzBalInst.setMatrixAt(i, dummy.matrix);
  }
  mezzBalInst.instanceMatrix.needsUpdate = true;
  mezzBalInst.computeBoundingSphere();
  mezz.add(mezzBalInst);

  // Mezzanine fluted Corinthian columns seated cleanly BEHIND the balustrade with zero clipping (z = backZ + 2.24)
  for (const cx of [-6.4, -2.2, 2.2, 6.4]) {
    const col = buildCorinthianColumn(mats, `Mezzanine_Column_${cx}`, 5.4, 0.26, true);
    col.position.set(cx, mezzY, backZ + 2.24);
    mezz.add(col);
  }

  // Sculpted Mezzanine Promenade Brass High-Top Cocktail Tables with solid under-top apron & warm votives
  for (const tx of [-4.3, 0.0, 4.3]) {
    const tbl = new THREE.Group();
    tbl.name = `Mezzanine_CocktailTable_${tx}`;
    tbl.position.set(tx, mezzY + 0.03, backZ + 1.56);
    const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.05, 14), mats.darkMarble);
    tBase.position.y = 0.025;
    tbl.add(tBase);
    const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.052, 0.94, 10), mats.antiqueBrass);
    tStem.position.y = 0.51;
    tbl.add(tStem);
    const tCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.06, 0.08, 12), mats.mahoganyWood);
    tCollar.position.y = 0.96;
    tbl.add(tCollar);
    const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.36, 0.055, 16), mats.creamMarble);
    tTop.position.y = 1.02;
    tbl.add(tTop);
    const tRim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.018, 6, 18), mats.gildedGold);
    tRim.rotation.x = Math.PI * 0.5;
    tRim.position.y = 1.02;
    tbl.add(tRim);
    const votive = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.09, 8), mats.warmBulbEmissive);
    votive.position.y = 1.09;
    tbl.add(votive);
    mezz.add(tbl);
  }
  lobby.add(mezz);

  // Lobby Framed Historic Posters on Front Interior Wall
  const posters = [mats.posterMatA, mats.posterMatB, mats.posterMatC];
  [-5.2, 5.2].forEach((px, idx) => {
    addBox(lobby, `Lobby_PosterFrame_${idx + 1}`, 1.5, 2.04, 0.1, mats.gildedGold, px, 2.25, frontZ - 0.34);
    const pMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 1.82), posters[idx]);
    pMesh.position.set(px, 2.25, frontZ - 0.4);
    pMesh.rotation.y = Math.PI;
    lobby.add(pMesh);
  });

  // 3 Grand Crystal Lobby Chandeliers hanging from the coffered lobby ceiling
  [-4.2, 0, 4.2].forEach((cx, idx) => {
    const ch = buildCrystalChandelier(mats, `LightFixture_LobbyChandelier_${idx + 1}`, idx === 1 ? 0.8 : 0.6);
    ch.position.set(cx, 8.65, 12.8);
    chandeliersGroup.add(ch);
  });

  return lobby;
}

/**
 * Builds the Iconic Ornate Side Walls, Corinthian Colonnades, Venetian Arched Wall Niches,
 * S-Scroll Brass Wall Sconces, and Bowed Gilded Stepped Opera Boxes with Velvet Seating.
 */
function buildAuditoriumSideWall(
  mats: FillmoreMaterials,
  tulipGeo: THREE.LatheGeometry,
  side: -1 | 1,
): THREE.Group {
  const g = new THREE.Group();
  g.name = side > 0 ? 'Static_Interior_LeftAuditoriumWall' : 'Static_Interior_RightAuditoriumWall';

  const wallX = side * (FILLMORE_DIMS.halfWidth - FILLMORE_DIMS.wallThickness - 0.08);
  const inward = -side; // points toward auditorium center X = 0
  const audDepth = FILLMORE_DIMS.auditoriumFrontZ - FILLMORE_DIMS.prosceniumZ; // 18.0m
  const audCenterZ = (FILLMORE_DIMS.auditoriumFrontZ + FILLMORE_DIMS.prosceniumZ) * 0.5;

  // Grand Lobby interior side wall cladding (Z = 16.4 to 8.6)
  const lobbyDepth = FILLMORE_DIMS.vestibuleBackZ - FILLMORE_DIMS.lobbyBackZ;
  const lobbyCenterZ = (FILLMORE_DIMS.vestibuleBackZ + FILLMORE_DIMS.lobbyBackZ) * 0.5;
  addWorldScaledBox(g, `LobbyWall_DamaskPanel_${side > 0 ? 'L' : 'R'}`, 0.18, 12.2, lobbyDepth, mats.crimsonDamask, 8.5, 8.5, wallX, 6.1, lobbyCenterZ);
  addBox(g, `LobbyWall_Wainscot_${side > 0 ? 'L' : 'R'}`, 0.24, 1.4, lobbyDepth, mats.mahoganyWood, wallX + inward * 0.06, 0.7, lobbyCenterZ);
  addBox(g, `LobbyWall_DadoGold_${side > 0 ? 'L' : 'R'}`, 0.28, 0.08, lobbyDepth, mats.gildedGold, wallX + inward * 0.08, 1.42, lobbyCenterZ);
  addBox(g, `LobbyWall_GoldCornice_${side > 0 ? 'L' : 'R'}`, 0.45, 0.34, lobbyDepth, mats.gildedGold, wallX + inward * 0.2, 10.1, lobbyCenterZ);
  for (const lz of [14.2, 11.0]) {
    const lsc = buildWallSconce(mats, tulipGeo, `LightFixture_LobbySconce_${side > 0 ? 'L' : 'R'}_${lz}`);
    lsc.position.set(wallX + inward * 0.14, 4.4, lz);
    lsc.rotation.y = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    g.add(lsc);
  }

  // Inner acoustic crimson damask wall cladding for Main Auditorium (proportional 1:1 damask scale!)
  addWorldScaledBox(g, `AudWall_DamaskPanel_${side > 0 ? 'L' : 'R'}`, 0.16, FILLMORE_DIMS.auditoriumCeilingY, audDepth, mats.crimsonDamask, 8.5, 8.5, wallX, FILLMORE_DIMS.auditoriumCeilingY * 0.5, audCenterZ);
  // Dark mahogany wainscoting + gold dado rail
  addBox(g, `AudWall_Wainscot_${side > 0 ? 'L' : 'R'}`, 0.24, 1.45, audDepth, mats.mahoganyWood, wallX + inward * 0.06, 0.72, audCenterZ);
  addBox(g, `AudWall_DadoRail_${side > 0 ? 'L' : 'R'}`, 0.28, 0.08, audDepth, mats.gildedGold, wallX + inward * 0.08, 1.47, audCenterZ);
  // Upper sculpted frieze entablature & cornice band near ceiling (proportional 1:1 UVs)
  addFriezeBox(g, `AudWall_UpperFrieze_${side > 0 ? 'L' : 'R'}`, 0.62, 0.92, audDepth, mats.friezeReliefMat, 8.0, wallX + inward * 0.26, FILLMORE_DIMS.auditoriumCeilingY - 0.54, audCenterZ);
  addBox(g, `AudWall_GoldTrimBand_${side > 0 ? 'L' : 'R'}`, 0.78, 0.18, audDepth, mats.gildedGold, wallX + inward * 0.32, FILLMORE_DIMS.auditoriumCeilingY - 1.04, audCenterZ);

  // Full-Height Monumental Corinthian Column in the Clear Central Auditorium Bay (zero box or balcony collision!)
  const heroCol = buildCorinthianColumn(mats, `AudWall_Column_${side > 0 ? 'L' : 'R'}_Main`, FILLMORE_DIMS.auditoriumCeilingY - 1.12, 0.35);
  heroCol.position.set(wallX + inward * 0.38, FILLMORE_DIMS.auditoriumPitFloorY, -1.25);
  g.add(heroCol);

  // Split Balcony-Bay Columns: Lower Support Columns seated on Rear Terrace (0.84 -> 4.85) + Upper Gallery Pilasters above seating (8.4 -> 14.16)
  [3.65, 7.35].forEach((cz, idx) => {
    const lowCol = buildCorinthianColumn(mats, `AudWall_BalconySupportCol_${side > 0 ? 'L' : 'R'}_${idx + 1}`, FILLMORE_DIMS.balconyBaseY - FILLMORE_DIMS.auditoriumRearTierY, 0.32, true);
    lowCol.position.set(wallX + inward * 0.38, FILLMORE_DIMS.auditoriumRearTierY, cz);
    g.add(lowCol);

    const pilH = FILLMORE_DIMS.auditoriumCeilingY - 1.12 - 8.4;
    addBox(g, `AudWall_UpperPilaster_${side > 0 ? 'L' : 'R'}_${idx + 1}`, 0.28, pilH, 0.56, mats.creamPlaster, wallX + inward * 0.16, 8.4 + pilH * 0.5, cz);
    addBox(g, `AudWall_UpperPilasterCap_${side > 0 ? 'L' : 'R'}_${idx + 1}`, 0.36, 0.32, 0.68, mats.gildedGold, wallX + inward * 0.18, FILLMORE_DIMS.auditoriumCeilingY - 1.24, cz);
  });

  // Slender Gilded Divider Pilaster cleanly separating Opera Box 1 and Opera Box 2
  const divPilH = FILLMORE_DIMS.auditoriumCeilingY - 1.12 - 1.48;
  addBox(g, `AudWall_BoxDividerPilaster_${side > 0 ? 'L' : 'R'}`, 0.26, divPilH, 0.34, mats.creamPlaster, wallX + inward * 0.16, 1.48 + divPilH * 0.5, -5.7);
  addBox(g, `AudWall_BoxDividerCap_${side > 0 ? 'L' : 'R'}`, 0.34, 0.3, 0.44, mats.gildedGold, wallX + inward * 0.18, FILLMORE_DIMS.auditoriumCeilingY - 1.24, -5.7);

  // Recessed Venetian Arched Wall Niches in the Clear Upper Auditorium Bays (strictly clear of pilasters & Wurlitzer organ screens!)
  const nicheUrnPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.2, 0.0),
    new THREE.Vector2(0.16, 0.08),
    new THREE.Vector2(0.09, 0.2),
    new THREE.Vector2(0.28, 0.44),
    new THREE.Vector2(0.32, 0.66),
    new THREE.Vector2(0.18, 0.84),
    new THREE.Vector2(0.24, 0.94),
    new THREE.Vector2(0.15, 0.96),
  ];
  const nicheUrnGeo = new THREE.LatheGeometry(nicheUrnPts, 14);
  const nicheBackShape = new THREE.Shape();
  nicheBackShape.moveTo(-1.12, 0);
  nicheBackShape.lineTo(1.12, 0);
  nicheBackShape.lineTo(1.12, 1.08);
  nicheBackShape.absarc(0, 1.08, 1.12, 0, Math.PI, false);
  nicheBackShape.closePath();
  const nicheBackGeo = new THREE.ShapeGeometry(nicheBackShape, 20);

  const bayZs = [5.5, 1.35];
  bayZs.forEach((sz, idx) => {
    // Recessed dark marble arched backing panel inside the Venetian niche
    const backPanel = new THREE.Mesh(nicheBackGeo, mats.darkMarble);
    backPanel.position.set(wallX + inward * 0.105, 9.52, sz);
    backPanel.rotation.y = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    g.add(backPanel);

    // Gilded arched niche molding + vertical jambs descending cleanly to corbel shelf
    const archTrim = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.075, 8, 20, Math.PI), mats.gildedGold);
    archTrim.rotation.y = Math.PI * 0.5;
    archTrim.position.set(wallX + inward * 0.14, 10.6, sz);
    g.add(archTrim);
    for (const jSide of [-1, 1]) {
      addBox(g, `AudWall_NicheJamb_${side}_${idx}_${jSide}`, 0.14, 1.08, 0.15, mats.gildedGold, wallX + inward * 0.14, 10.06, sz + jSide * 1.14);
    }

    // Keystone rosette anchored ON top of the arch apex (eliminates floating mid-air disc!)
    const keystone = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.1, 12), mats.gildedGold);
    keystone.rotation.z = Math.PI * 0.5;
    keystone.position.set(wallX + inward * 0.16, 11.74, sz);
    g.add(keystone);

    // Full-width gilded corbel console shelf + center urn pedestal + sculpted classical cream-marble urn
    addBox(g, `AudWall_NicheShelf_${side}_${idx + 1}`, 0.42, 0.12, 2.48, mats.gildedGold, wallX + inward * 0.24, 9.52, sz);
    addBox(g, `AudWall_NicheUrnBase_${side}_${idx + 1}`, 0.46, 0.14, 0.68, mats.darkMarble, wallX + inward * 0.26, 9.64, sz);
    const urn = new THREE.Mesh(nicheUrnGeo, mats.creamMarble);
    urn.name = `AudWall_NicheUrn_${side}_${idx + 1}`;
    urn.position.set(wallX + inward * 0.28, 9.71, sz);
    g.add(urn);
  });

  // Double-arm S-Scroll Brass Wall Sconces in clear lower auditorium bays (matching Unity anchors 1:1)
  [5.5, 1.35, -2.0, -5.7].forEach((sz, idx) => {
    const sc = buildWallSconce(mats, tulipGeo, `LightFixture_WallSconce_${side > 0 ? 'L' : 'R'}_${idx + 1}`);
    sc.position.set(wallX + inward * 0.14, 3.35, sz);
    sc.rotation.y = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    g.add(sc);
  });

  // Signature Fillmore Bowed Gilded Stepped Side Opera Boxes flanking the Proscenium cleanly around divider pilaster (-5.7)
  const boxCurtainGeo = createTiedCurtainGeo(3.65, 0.22, 0.12, 0.28);
  const operaBoxSpecs = [
    { y: 4.55, z: -4.05, len: 2.85, proj: 1.52 },
    { y: 3.95, z: -7.25, len: 2.65, proj: 1.72 },
  ];
  operaBoxSpecs.forEach((box, bIdx) => {
    const ob = new THREE.Group();
    ob.name = `Static_Interior_OperaBox_${side > 0 ? 'L' : 'R'}_${bIdx + 1}`;
    const bx = wallX + inward * (box.proj * 0.5);

    // Cantilevered plaster floor + sculpted frieze relief bowed parapet front
    addBox(ob, `OperaBox_Floor_${bIdx}`, box.proj, 0.36, box.len, mats.creamPlaster, bx, box.y, box.z);
    addBox(ob, `OperaBox_ParapetFront_${bIdx}`, 0.26, 1.06, box.len, mats.friezeReliefShortMat, wallX + inward * box.proj, box.y + 0.62, box.z);
    // Bowed gilded center medallion bulge on front of opera box + matching curved top/bottom cornice & velvet armrest arcs!
    const bowR = box.len * 0.38;
    const bowCenterX = wallX + inward * (box.proj - 0.12);
    const bowRotY = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    const bowBulge = new THREE.Mesh(
      new THREE.CylinderGeometry(bowR, bowR * 0.9, 1.04, 16, 1, false, -Math.PI * 0.35, Math.PI * 0.7),
      mats.friezeReliefShortMat,
    );
    bowBulge.position.set(bowCenterX, box.y + 0.62, box.z);
    bowBulge.rotation.y = bowRotY;
    ob.add(bowBulge);

    // Matching curved gilded gold top lip, crimson velvet armrest bolster & bottom base trim wrapping cleanly around bowBulge
    const bowGoldTop = new THREE.Mesh(
      new THREE.CylinderGeometry(bowR + 0.08, bowR + 0.04, 0.16, 16, 1, false, -Math.PI * 0.36, Math.PI * 0.72),
      mats.gildedGold,
    );
    bowGoldTop.position.set(bowCenterX, box.y + 1.16, box.z);
    bowGoldTop.rotation.y = bowRotY;
    ob.add(bowGoldTop);

    const bowVelvetTop = new THREE.Mesh(
      new THREE.CylinderGeometry(bowR + 0.03, bowR + 0.03, 0.1, 16, 1, false, -Math.PI * 0.35, Math.PI * 0.7),
      mats.crimsonVelvet,
    );
    bowVelvetTop.position.set(bowCenterX, box.y + 1.28, box.z);
    bowVelvetTop.rotation.y = bowRotY;
    ob.add(bowVelvetTop);

    const bowGoldBot = new THREE.Mesh(
      new THREE.CylinderGeometry(bowR * 0.96, bowR * 0.9, 0.16, 16, 1, false, -Math.PI * 0.36, Math.PI * 0.72),
      mats.gildedGold,
    );
    bowGoldBot.position.set(bowCenterX, box.y + 0.04, box.z);
    bowGoldBot.rotation.y = bowRotY;
    ob.add(bowGoldBot);

    // Raised 3D gilded cartouche shield boss & laurel wreath on front of bowed parapet
    const bossX = bowCenterX + inward * bowR;
    const shieldWreath = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 8, 16), mats.gildedGold);
    shieldWreath.rotation.y = Math.PI * 0.5;
    shieldWreath.position.set(bossX, box.y + 0.62, box.z);
    ob.add(shieldWreath);
    const shieldCore = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.09, 14), mats.gildedGold);
    shieldCore.rotation.z = Math.PI * 0.5;
    shieldCore.position.set(bossX, box.y + 0.62, box.z);
    ob.add(shieldCore);

    // Straight flanking top & bottom parapet rails meeting the bowed center parapet cleanly
    addBox(ob, `OperaBox_GoldLip_${bIdx}`, 0.34, 0.16, box.len + 0.14, mats.gildedGold, wallX + inward * (box.proj + 0.04), box.y + 1.16, box.z);
    addBox(ob, `OperaBox_VelvetRail_${bIdx}`, 0.24, 0.1, box.len + 0.04, mats.crimsonVelvet, wallX + inward * (box.proj + 0.04), box.y + 1.28, box.z);
    addBox(ob, `OperaBox_GoldBaseTrim_${bIdx}`, 0.34, 0.16, box.len + 0.14, mats.gildedGold, wallX + inward * (box.proj + 0.04), box.y + 0.04, box.z);

    // Paired miniature gilded colonnettes supporting ornate arched box canopy
    for (const end of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 3.1, 10), mats.gildedGold);
      col.position.set(wallX + inward * (box.proj - 0.06), box.y + 2.7, box.z + end * (box.len * 0.46));
      ob.add(col);

      // Tied-back sculpted crimson velvet box curtains (LatheGeometry)
      const drape = new THREE.Mesh(boxCurtainGeo, mats.crimsonVelvet);
      drape.position.set(wallX + inward * (box.proj - 0.18), box.y + 0.62, box.z + end * (box.len * 0.39));
      ob.add(drape);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 6, 12), mats.velvetGoldTrim);
      tie.rotation.x = Math.PI * 0.5;
      tie.position.set(wallX + inward * (box.proj - 0.18), box.y + 1.94, box.z + end * (box.len * 0.39));
      ob.add(tie);
    }

    // Ornate gilded canopy cornice + draped swag valance above opera box
    addBox(ob, `OperaBox_Canopy_${bIdx}`, box.proj + 0.24, 0.38, box.len + 0.24, mats.gildedGold, bx, box.y + 4.32, box.z);
    const boxSwag = new THREE.CatmullRomCurve3([
      new THREE.Vector3(wallX + inward * (box.proj + 0.04), box.y + 4.14, box.z - box.len * 0.45),
      new THREE.Vector3(wallX + inward * (box.proj + 0.08), box.y + 3.74, box.z),
      new THREE.Vector3(wallX + inward * (box.proj + 0.04), box.y + 4.14, box.z + box.len * 0.45),
    ]);
    ob.add(new THREE.Mesh(new THREE.TubeGeometry(boxSwag, 12, 0.12, 8, false), mats.crimsonVelvet));

    // AAA Sculpted Beaux-Arts Gilded Mahogany & Crimson Velvet Opera Box Armchairs seated cleanly on box floor
    const operaCushionGeo = createCompoundSeatCushionGeo();
    const chairYaw = Math.atan2(-inward * 0.85, 0.52);
    [-0.58, 0.58].forEach((czOff, cIdx) => {
      const chair = buildOperaBoxArmchair(
        mats,
        operaCushionGeo,
        `OperaBox_Armchair_${side > 0 ? 'L' : 'R'}_${bIdx + 1}_${cIdx + 1}`,
      );
      chair.position.set(wallX + inward * (box.proj * 0.54), box.y + 0.18, box.z + czOff);
      chair.rotation.y = chairYaw;
      ob.add(chair);
    });

    // Iconic 1925 C. Howard Crane Gilded Wurlitzer Organ Screen Lattice Grille soaring above Opera Box canopy
    const ogY = box.y + 4.7;
    const ogH = 3.1;
    const ogW = box.len - 0.35;
    const ogArchR = ogW * 0.46;
    addBox(ob, `OperaBox_OrganBacking_${bIdx}`, 0.08, ogH, ogW, mats.darkMarble, wallX + inward * 0.12, ogY + ogH * 0.5, box.z, false, false);
    addBox(ob, `OperaBox_OrganFrameTop_${bIdx}`, 0.18, 0.16, ogW + 0.24, mats.gildedGold, wallX + inward * 0.18, ogY + ogH + 0.06, box.z);
    for (let p = 0; p < 7; p++) {
      const pz = box.z - ogW * 0.42 + (p / 6) * (ogW * 0.84);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, ogH - 0.12, 8), mats.gildedGold);
      pipe.position.set(wallX + inward * 0.19, ogY + ogH * 0.5, pz);
      ob.add(pipe);
    }
    // Nested decorative arch tucked cleanly INSIDE the organ screen bay directly below the cornice header!
    const ogArch = new THREE.Mesh(new THREE.TorusGeometry(ogArchR, 0.072, 8, 18, Math.PI), mats.gildedGold);
    ogArch.rotation.y = Math.PI * 0.5;
    ogArch.position.set(wallX + inward * 0.2, ogY + ogH - ogArchR - 0.06, box.z);
    ob.add(ogArch);

    g.add(ob);
  });

  // Vintage Glowing Red Glass "EXIT" Sign above Rear Auditorium Side Exit Doorway
  addBox(g, `AudWall_ExitSignBox_${side > 0 ? 'L' : 'R'}`, 0.12, 0.28, 0.72, mats.bronzeFrame, wallX + inward * 0.16, 2.95, 7.6, false, false);
  const audEx = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.22), mats.exitSignMat);
  audEx.rotation.y = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
  audEx.position.set(wallX + inward * 0.225, 2.95, 7.6);
  g.add(audEx);

  return g;
}

/**
 * Builds the Sweeping Curved Cantilevered Mezzanine & Upper Balcony + Contoured Theater Seating
 * + Glowing Aisle Step Lights + Rear Projection Booth + Dual-Console FOH Audio/Lighting Booth.
 */
function buildBalconyAndSeating(
  mats: FillmoreMaterials,
  tulipGeo: THREE.LatheGeometry,
  options: VenueVisibilityOptions,
): THREE.Group {
  const grp = new THREE.Group();
  grp.name = 'Static_Interior_BalconyAndSeating';

  const innerW = FILLMORE_DIMS.width - FILLMORE_DIMS.wallThickness * 2; // ~22.9m
  const backZ = FILLMORE_DIMS.auditoriumFrontZ - 0.28; // ~8.32
  const frontLipZ = FILLMORE_DIMS.balconyFrontEdgeZ; // ~0.4
  const baseY = FILLMORE_DIMS.balconyBaseY; // 4.85

  // 1. Curved Cantilevered Balcony Front Fascia & Deck (sculpted gentle parabolic sweep)
  const curveSegs = 18;
  const frontCurveZ = (x: number) => {
    const t = x / (innerW * 0.5);
    return frontLipZ - (1 - t * t) * 1.45;
  };

  const balcShape = new THREE.Shape();
  balcShape.moveTo(-innerW * 0.5, backZ);
  balcShape.lineTo(innerW * 0.5, backZ);
  for (let i = curveSegs; i >= 0; i--) {
    const x = -innerW * 0.5 + (i / curveSegs) * innerW;
    balcShape.lineTo(x, frontCurveZ(x));
  }
  balcShape.closePath();

  const balcSlabGeo = new THREE.ExtrudeGeometry(balcShape, {
    depth: 0.52,
    bevelEnabled: false,
  });
  balcSlabGeo.rotateX(Math.PI * 0.5);
  const balcSlab = new THREE.Mesh(balcSlabGeo, mats.creamPlaster);
  balcSlab.name = 'Balcony_StructuralDeck';
  balcSlab.position.y = baseY + 0.52;
  balcSlab.castShadow = true;
  balcSlab.receiveShadow = true;
  grp.add(balcSlab);

  // Ornate Fillmore carpet covering the top walkway surface of the curved balcony deck
  const balcCarpetGeo = new THREE.ExtrudeGeometry(balcShape, {
    depth: 0.03,
    bevelEnabled: false,
  });
  balcCarpetGeo.rotateX(Math.PI * 0.5);
  const balcCarpet = new THREE.Mesh(balcCarpetGeo, mats.fillmoreCarpet);
  balcCarpet.name = 'Balcony_WalkwayCarpet';
  balcCarpet.position.y = baseY + 0.55;
  balcCarpet.receiveShadow = true;
  grp.add(balcCarpet);

  // Curved gilded ornate balcony parapet & brass safety rail with stanchion posts
  const fasciaPts: THREE.Vector3[] = [];
  for (let i = 0; i <= curveSegs; i++) {
    const x = -innerW * 0.5 + (i / curveSegs) * innerW;
    fasciaPts.push(new THREE.Vector3(x, baseY + 0.95, frontCurveZ(x)));
  }
  const railCurve = new THREE.CatmullRomCurve3(fasciaPts);
  const railTube = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 36, 0.048, 8, false), mats.antiqueBrass);
  railTube.name = 'Balcony_FrontBrassRail';
  railTube.position.y = 0.58;
  grp.add(railTube);

  // Brass vertical safety stanchions supporting the curved front rail
  for (let i = 1; i < curveSegs; i++) {
    const p = fasciaPts[i];
    const stanchion = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.36, 8), mats.antiqueBrass);
    stanchion.position.set(p.x, baseY + 1.38, p.z);
    grp.add(stanchion);
  }

  // Segmented sculpted frieze relief, console scroll brackets covering every chord joint & continuous festoon garlands
  for (let i = 0; i < curveSegs; i++) {
    const p0 = fasciaPts[i];
    const p1 = fasciaPts[i + 1];
    const segLen = p0.distanceTo(p1);
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    const ang = Math.atan2(p1.z - p0.z, p1.x - p0.x);

    const panel = new THREE.Mesh(
      createProportionalFriezeBoxGeo(segLen + 0.05, 1.08, 0.28, 1.0),
      mats.friezeReliefShortMat,
    );
    panel.name = `Balcony_OrnateFascia_${i + 1}`;
    panel.position.set(mid.x, baseY + 0.65, mid.z);
    panel.rotation.y = -ang;
    grp.add(panel);

    const goldTop = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.07, 0.16, 0.36), mats.gildedGold);
    goldTop.position.set(mid.x, baseY + 1.2, mid.z);
    goldTop.rotation.y = -ang;
    grp.add(goldTop);

    const goldBot = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.07, 0.15, 0.34), mats.gildedGold);
    goldBot.position.set(mid.x, baseY + 0.08, mid.z);
    goldBot.rotation.y = -ang;
    grp.add(goldBot);

    const nx = Math.sin(ang);
    const nz = -Math.cos(ang);

    // Sculpted vertical gilded console bracket cleanly covering chord seam at p0
    if (i > 0) {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.06, 0.38), mats.gildedGold);
      bracket.position.set(p0.x, baseY + 0.64, p0.z);
      bracket.rotation.y = -ang;
      grp.add(bracket);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.08, 10), mats.gildedGold);
      pin.rotation.set(Math.PI * 0.5, 0, ang);
      pin.position.set(p0.x + nx * 0.18, baseY + 0.96, p0.z + nz * 0.18);
      grp.add(pin);
    }

    // Crisp gilded festoon garland swag cleanly anchored between adjacent brackets
    const q1 = p0.clone().lerp(p1, 0.25);
    const q3 = p0.clone().lerp(p1, 0.75);
    const swagCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(p0.x + nx * 0.17, baseY + 0.96, p0.z + nz * 0.17),
      new THREE.Vector3(q1.x + nx * 0.185, baseY + 0.66, q1.z + nz * 0.185),
      new THREE.Vector3(mid.x + nx * 0.19, baseY + 0.54, mid.z + nz * 0.19),
      new THREE.Vector3(q3.x + nx * 0.185, baseY + 0.66, q3.z + nz * 0.185),
      new THREE.Vector3(p1.x + nx * 0.17, baseY + 0.96, p1.z + nz * 0.17),
    ]);
    const swag = new THREE.Mesh(new THREE.TubeGeometry(swagCurve, 12, 0.03, 6, false), mats.gildedGold);
    grp.add(swag);
  }

  // Stepped Stadium Seating Risers climbing from balcony front up to rear wall + warm glowing aisle step lights!
  const riserCount = 7;
  const riserDepth = 1.04;
  const riserRise = 0.54;
  const seatPitch = 0.68;
  const halfPitch = seatPitch * 0.5;
  interface SeatInstance {
    x: number;
    y: number;
    z: number;
    yaw: number;
  }
  interface StandardInstance {
    x: number;
    y: number;
    z: number;
    yaw: number;
    aisleEndSide: -1 | 0 | 1; // -1 = left aisle outer face (-X), +1 = right aisle outer face (+X), 0 = shared interior
  }

  const seatPositions: SeatInstance[] = [];
  const standardPositions: StandardInstance[] = [];

  const addRowBank = (xs: number[], y: number, z: number, focusDist: number, yawScale: number) => {
    if (xs.length === 0) return;
    const bankSeats: SeatInstance[] = xs.map((sx) => ({
      x: sx,
      y,
      z,
      yaw: Math.atan2(-sx, focusDist) * yawScale,
    }));
    bankSeats.forEach((s) => seatPositions.push(s));

    // Left outer aisle-end standard (anchored cleanly at -halfPitch along rotated seat X axis)
    const first = bankSeats[0];
    standardPositions.push({
      x: first.x - halfPitch * Math.cos(first.yaw),
      y,
      z: first.z + halfPitch * Math.sin(first.yaw),
      yaw: first.yaw,
      aisleEndSide: -1,
    });

    // Shared standards cleanly between every pair of adjacent seats
    for (let i = 0; i < bankSeats.length - 1; i++) {
      const a = bankSeats[i];
      const b = bankSeats[i + 1];
      standardPositions.push({
        x: (a.x + b.x) * 0.5,
        y,
        z: (a.z + b.z) * 0.5,
        yaw: (a.yaw + b.yaw) * 0.5,
        aisleEndSide: 0,
      });
    }

    // Right outer aisle-end standard (anchored cleanly at +halfPitch along rotated seat X axis)
    const last = bankSeats[bankSeats.length - 1];
    standardPositions.push({
      x: last.x + halfPitch * Math.cos(last.yaw),
      y,
      z: last.z - halfPitch * Math.sin(last.yaw),
      yaw: last.yaw,
      aisleEndSide: 1,
    });
  };

  for (let r = 0; r < riserCount; r++) {
    const rz = frontLipZ + 0.95 + r * riserDepth;
    if (rz > backZ - 0.45) break;
    const ry = baseY + 0.52 + r * riserRise;
    const remainingDepth = backZ - rz + 0.45;
    addBox(grp, `Balcony_RiserStep_${r + 1}`, innerW - 1.32, riserRise, remainingDepth, mats.fillmoreCarpet, 0, ry + riserRise * 0.5, rz + remainingDepth * 0.5 - 0.45, false, true);

    // Warm recessed LED aisle step-strip lights on both balcony staircases
    for (const aisleX of [-4.25, 4.25]) {
      addBox(grp, `Balcony_AisleStepLight_${r + 1}_${aisleX}`, 1.15, 0.04, 0.04, mats.stepGlowEmissive, aisleX, ry + riserRise - 0.03, rz - 0.44, false, false);
    }

    // Populate 3 contiguous crimson velvet balcony seat banks separated by 2 walking aisles
    const leftBank: number[] = [];
    const centerBank: number[] = [];
    const rightBank: number[] = [];
    for (let sx = -9.52; sx <= 9.53; sx += seatPitch) {
      if (sx < -4.9) leftBank.push(sx);
      else if (Math.abs(sx) <= 3.6) centerBank.push(sx);
      else if (sx > 4.9) rightBank.push(sx);
    }
    addRowBank(leftBank, ry + riserRise, rz, 14.5, 0.45);
    addRowBank(centerBank, ry + riserRise, rz, 14.5, 0.45);
    addRowBank(rightBank, ry + riserRise, rz, 14.5, 0.45);
  }

  // Optional Full Seated Orchestra Floor Mode
  if (options.seatingMode === 'full_seated') {
    const floorRows = [
      { z: -5.8, y: FILLMORE_DIMS.auditoriumPitFloorY },
      { z: -4.7, y: FILLMORE_DIMS.auditoriumPitFloorY },
      { z: -3.6, y: FILLMORE_DIMS.auditoriumPitFloorY },
      { z: -2.5, y: FILLMORE_DIMS.auditoriumPitFloorY },
      { z: -1.4, y: FILLMORE_DIMS.auditoriumPitFloorY },
      { z: 0.2, y: FILLMORE_DIMS.auditoriumMidTierY },
      { z: 1.3, y: FILLMORE_DIMS.auditoriumMidTierY },
      { z: 2.4, y: FILLMORE_DIMS.auditoriumMidTierY },
      { z: 4.0, y: FILLMORE_DIMS.auditoriumRearTierY },
      { z: 5.1, y: FILLMORE_DIMS.auditoriumRearTierY },
    ];
    for (const row of floorRows) {
      const leftFloorBank: number[] = [];
      const rightFloorBank: number[] = [];
      const centerClear = row.z > 3.2 ? 2.6 : 0.88;
      for (let sx = -8.16; sx <= 8.17; sx += seatPitch) {
        if (sx <= -centerClear) leftFloorBank.push(sx);
        else if (sx >= centerClear) rightFloorBank.push(sx);
      }
      addRowBank(leftFloorBank, row.y, row.z, 16.0, 0.35);
      addRowBank(rightFloorBank, row.y, row.z, 16.0, 0.35);
    }
  }

  // AAA 8-Part Instanced 1925 Theater Seats:
  // 1. 5-Channel Tufted Velvet Waterfall Cushion  2. Molded Mahogany Under-Seat Pan
  // 3. Compound-Curved Tufted Velvet Backrest     4. Steam-Bent Mahogany Rear Backshell + Rolled Crest
  // 5. Oval Brass Seat-Number Plaque              6. Sculpted Cast-Iron Side Standards (N+1 per row bank!)
  // 7. Contoured Solid Mahogany Armrest Pads      8. Outer Aisle-End Brass Cartouche Medallions
  if (seatPositions.length > 0) {
    const seatCount = seatPositions.length;
    const stdCount = standardPositions.length;
    const aisleStandards = standardPositions.filter((st) => st.aisleEndSide !== 0);

    const cushionGeo = createCompoundSeatCushionGeo();
    const underPanGeo = createSeatUnderPanGeo();
    const backVelvetGeo = createCompoundSeatBackVelvetGeo();
    const backShellGeo = createCurvedMahoganyBackShellGeo();
    const brassPlaqueGeo = createSeatBrassNumberPlaqueGeo();
    const standardGeo = createSculptedCastIronStandardGeo();
    const woodArmGeo = createSculptedWoodArmrestGeo();
    const aisleMedallionGeo = createAisleEndMedallionGeo();

    const cushions = new THREE.InstancedMesh(cushionGeo, mats.seatVelvet, seatCount);
    cushions.name = 'Static_Interior_TheaterSeat_Cushions';
    const underPans = new THREE.InstancedMesh(underPanGeo, mats.mahoganyWood, seatCount);
    underPans.name = 'Static_Interior_TheaterSeat_UnderPans';
    const backs = new THREE.InstancedMesh(backVelvetGeo, mats.seatVelvet, seatCount);
    backs.name = 'Static_Interior_TheaterSeat_Backs';
    const backShells = new THREE.InstancedMesh(backShellGeo, mats.mahoganyWood, seatCount);
    backShells.name = 'Static_Interior_TheaterSeat_MahoganyShells';
    const brassPlaques = new THREE.InstancedMesh(brassPlaqueGeo, mats.antiqueBrass, seatCount);
    brassPlaques.name = 'Static_Interior_TheaterSeat_BrassPlaques';
    const standards = new THREE.InstancedMesh(standardGeo, mats.wroughtIron, stdCount);
    standards.name = 'Static_Interior_TheaterSeat_Frames';
    const woodArmrests = new THREE.InstancedMesh(woodArmGeo, mats.mahoganyWood, stdCount);
    woodArmrests.name = 'Static_Interior_TheaterSeat_WoodArmrests';
    const aisleMedallions = new THREE.InstancedMesh(aisleMedallionGeo, mats.antiqueBrass, aisleStandards.length);
    aisleMedallions.name = 'Static_Interior_TheaterSeat_AisleMedallions';

    const dummy = new THREE.Object3D();
    seatPositions.forEach((s, idx) => {
      const cy = Math.cos(s.yaw);
      const sy = Math.sin(s.yaw);

      // Local-to-world helper for rotated seat sub-components
      const placeSeatPart = (lx: number, ly: number, lz: number, tiltX: number) => {
        dummy.position.set(s.x + lx * cy + lz * sy, s.y + ly, s.z - lx * sy + lz * cy);
        dummy.rotation.set(tiltX, s.yaw, 0, 'YXZ');
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
      };

      // 1. Compound tufted velvet seat cushion
      placeSeatPart(0, 0.425, -0.04, 0);
      cushions.setMatrixAt(idx, dummy.matrix);

      // 2. Molded mahogany under-seat pan cradling the cushion underside
      placeSeatPart(0, 0.342, -0.04, 0);
      underPans.setMatrixAt(idx, dummy.matrix);

      // 3. Compound-curved reclined 5-channel tufted velvet backrest
      placeSeatPart(0, 0.77, 0.185, 0.16);
      backs.setMatrixAt(idx, dummy.matrix);

      // 4 & 5. Steam-bent mahogany rear backshell + inlaid oval antique-brass seat-number plaque
      placeSeatPart(0, 0.785, 0.232, 0.16);
      backShells.setMatrixAt(idx, dummy.matrix);
      brassPlaques.setMatrixAt(idx, dummy.matrix);
    });

    // 6 & 7. Shared + both left/right aisle-end cast-iron standards & contoured solid mahogany armrests
    standardPositions.forEach((st, idx) => {
      dummy.position.set(st.x, st.y, st.z);
      dummy.rotation.set(0, st.yaw, 0, 'YXZ');
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      standards.setMatrixAt(idx, dummy.matrix);
      woodArmrests.setMatrixAt(idx, dummy.matrix);
    });

    // 8. Sculpted brass classical cartouche medallions & aisle-light hoods on every outer aisle-end standard
    aisleStandards.forEach((st, idx) => {
      dummy.position.set(st.x, st.y, st.z);
      // Z-symmetric geometry faces +X at yaw; add PI for left-side aisle ends so it faces -X with positive normals!
      dummy.rotation.set(0, st.aisleEndSide > 0 ? st.yaw : st.yaw + Math.PI, 0, 'YXZ');
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      aisleMedallions.setMatrixAt(idx, dummy.matrix);
    });

    for (const im of [
      standards,
      woodArmrests,
      underPans,
      cushions,
      backs,
      backShells,
      brassPlaques,
      aisleMedallions,
    ]) {
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      im.castShadow = false;
      im.receiveShadow = true;
      grp.add(im);
    }
  }

  // Rear Upper Balcony Architectural Arched Damask Bays, Recessed Panels, Plinths & Projection Booth
  const rearBayShape = new THREE.Shape();
  rearBayShape.moveTo(-1.12, 0);
  rearBayShape.lineTo(1.12, 0);
  rearBayShape.lineTo(1.12, 3.4);
  rearBayShape.absarc(0, 3.4, 1.12, 0, Math.PI, false);
  rearBayShape.closePath();
  const rearBayGeo = new THREE.ShapeGeometry(rearBayShape, 20);

  const rearBayXs = [-8.6, -5.8, 5.8, 8.6];
  rearBayXs.forEach((rx, idx) => {
    const bayBack = new THREE.Mesh(rearBayGeo, mats.darkMarble);
    bayBack.position.set(rx, 9.2, backZ - 0.02);
    bayBack.rotation.y = Math.PI;
    grp.add(bayBack);
    addBox(grp, `Balcony_RearBayPlinth_${idx}`, 2.36, 0.42, 0.24, mats.darkMarble, rx, 9.16, backZ - 0.06);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.08, 8, 18, Math.PI), mats.gildedGold);
    arch.position.set(rx, 12.6, backZ - 0.04);
    grp.add(arch);
    for (const side of [-1, 1]) {
      addBox(grp, `Balcony_RearPilaster_${idx}_${side}`, 0.24, 3.45, 0.18, mats.creamPlaster, rx + side * 1.18, 11.08, backZ - 0.06);
      addBox(grp, `Balcony_RearPilasterCap_${idx}_${side}`, 0.32, 0.24, 0.24, mats.gildedGold, rx + side * 1.18, 12.75, backZ - 0.06);
    }
    const rearSc = buildWallSconce(mats, tulipGeo, `LightFixture_RearBalconySconce_${idx + 1}`);
    rearSc.position.set(rx, 11.45, backZ - 0.08);
    rearSc.rotation.y = Math.PI;
    grp.add(rearSc);
  });

  // Rear Upper Balcony Projection & Spotlight Booth with clean vertical cornice/frieze stacking
  addWorldScaledBox(grp, 'Balcony_ProjectionBooth', 7.4, 2.72, 1.5, mats.crimsonDamask, 8.5, 8.5, 0, 13.78, backZ - 0.65);
  addBox(grp, 'Balcony_ProjectionTopCornice', 7.64, 0.16, 1.68, mats.gildedGold, 0, 15.08, backZ - 0.65);
  addFriezeBox(grp, 'Balcony_ProjectionFrieze', 7.55, 0.36, 1.62, mats.friezeReliefMat, 8.0, 0, 12.22, backZ - 0.65);
  addBox(grp, 'Balcony_ProjectionGoldLip', 7.68, 0.12, 1.7, mats.gildedGold, 0, 11.98, backZ - 0.65);
  for (const pilX of [-3.35, -1.12, 1.12, 3.35]) {
    addBox(grp, `Balcony_ProjPilaster_${pilX}`, 0.2, 2.4, 0.16, mats.gildedGold, pilX, 13.68, backZ - 1.42);
  }
  for (const px of [-2.2, 0, 2.2]) {
    addBox(grp, `Balcony_SpotlightFrame_${px}`, 1.12, 0.68, 0.14, mats.gildedGold, px, FILLMORE_DIMS.auditoriumCeilingY - 1.7, backZ - 1.4, false, false);
    addBox(grp, `Balcony_SpotlightPort_${px}`, 0.96, 0.52, 0.15, mats.windowGlass, px, FILLMORE_DIMS.auditoriumCeilingY - 1.7, backZ - 1.42, false, false);
    // Warm follow-spot lens tucked inside projection port
    const spotLens = new THREE.Mesh(new THREE.CircleGeometry(0.14, 12), mats.warmBulbEmissive);
    spotLens.name = `LightFixture_FollowSpotLens_${px}`;
    spotLens.rotation.y = Math.PI;
    spotLens.position.set(px, FILLMORE_DIMS.auditoriumCeilingY - 1.7, backZ - 1.5);
    grp.add(spotLens);
  }

  // Hero Front-of-House (FOH) Dual-Console Audio & Lighting Booth at Rear Center of Main Floor
  const foh = new THREE.Group();
  foh.name = 'Props_FOH_MixingBooth';
  foh.position.set(0, FILLMORE_DIMS.auditoriumRearTierY, 4.9);

  // Soft contact AO around FOH enclosure
  const fohAo = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.8), mats.aoStripMat);
  fohAo.rotation.x = -Math.PI * 0.5;
  fohAo.position.set(0, 0.015, 0);
  foh.add(fohAo);

  // Paneled mahogany enclosure + inset antique brass architectural panel frames + brass top rail
  addBox(foh, 'FOH_EnclosureFront', 4.6, 1.15, 0.18, mats.mahoganyWood, 0, 0.575, -1.05);
  for (const fx of [-1.45, 0, 1.45]) {
    addBox(foh, `FOH_FrontGoldFrame_${fx}`, 1.12, 0.72, 0.04, mats.antiqueBrass, fx, 0.58, -1.14, false, false);
    addBox(foh, `FOH_FrontInset_${fx}`, 1.0, 0.6, 0.05, mats.mahoganyWood, fx, 0.58, -1.145, false, false);
  }
  addBox(foh, 'FOH_EnclosureLeft', 0.18, 1.15, 2.15, mats.mahoganyWood, -2.22, 0.575, 0);
  addBox(foh, 'FOH_EnclosureRight', 0.18, 1.15, 2.15, mats.mahoganyWood, 2.22, 0.575, 0);
  addBox(foh, 'FOH_BrassTopRail', 4.72, 0.08, 0.24, mats.antiqueBrass, 0, 1.19, -1.05);
  addBox(foh, 'FOH_BrassRailL', 0.24, 0.08, 2.2, mats.antiqueBrass, -2.22, 1.19, 0);
  addBox(foh, 'FOH_BrassRailR', 0.24, 0.08, 2.2, mats.antiqueBrass, 2.22, 1.19, 0);

  // Flanking 19" Outboard Audio/DMX Rackmount Gear Towers inside FOH Booth
  for (const side of [-1, 1]) {
    addBox(foh, `FOH_OutboardRack_${side > 0 ? 'L' : 'R'}`, 0.54, 0.88, 0.56, mats.speakerCabinetBlack, side * 1.92, 0.44, -0.58);
    const rackFace = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.72), mats.consoleMixerMat);
    rackFace.position.set(side * 1.92, 0.46, -0.295);
    foh.add(rackFace);
  }

  // Dual sloped consoles: FOH Audio Desk (Left) + GrandMA Lighting Desk (Right)
  for (const [cx, cw, label] of [
    [-0.95, 1.85, 'Audio'],
    [1.05, 1.55, 'Lighting'],
  ] as const) {
    addBox(foh, `FOH_${label}Body`, cw, 0.9, 0.88, mats.speakerCabinetBlack, cx, 0.45, -0.34);
    const deskFace = new THREE.Mesh(new THREE.PlaneGeometry(cw - 0.12, 0.78), mats.consoleMixerMat);
    deskFace.name = `FOH_${label}Display`;
    deskFace.position.set(cx, 0.95, -0.3);
    deskFace.rotation.x = -Math.PI * 0.4;
    foh.add(deskFace);

    // Raised angled touchscreen monitor + gooseneck console lamp
    addBox(foh, `FOH_${label}ScreenBezel`, 0.52, 0.34, 0.05, mats.wroughtIron, cx, 1.24, -0.66);
    const screenFace = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.28), mats.consoleMixerMat);
    screenFace.position.set(cx, 1.24, -0.625);
    foh.add(screenFace);

    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.32, 6), mats.chromeHardware);
    lampStem.position.set(cx + cw * 0.38, 1.1, -0.62);
    lampStem.rotation.x = 0.3;
    foh.add(lampStem);
    const lampGlow = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), mats.warmBulbEmissive);
    lampGlow.position.set(cx + cw * 0.38, 1.25, -0.57);
    foh.add(lampGlow);
  }
  grp.add(foh);

  return grp;
}

/**
 * Builds a triangulated diagonal-laced aluminum concert box-truss span.
 */
function buildTriangulatedBoxTruss(
  mats: FillmoreMaterials,
  name: string,
  width: number,
  y: number,
  z: number,
): THREE.Group {
  const tr = new THREE.Group();
  tr.name = name;
  tr.position.set(0, y, z);

  const halfS = 0.22;
  // 4 longitudinal main aluminum chords
  for (const dy of [-halfS, halfS]) {
    for (const dz of [-halfS, halfS]) {
      const chord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, width, 8), mats.trussAluminum);
      chord.rotation.z = Math.PI * 0.5;
      chord.position.set(0, dy, dz);
      tr.add(chord);
    }
  }

  // Diagonal web lacing bars along front, back & bottom faces (InstancedMesh for crisp realism!)
  const bays = Math.floor(width / 0.55);
  const bayW = width / bays;
  const diagLen = Math.hypot(bayW, halfS * 2);
  const diagAng = Math.atan2(halfS * 2, bayW);
  const strutGeo = new THREE.CylinderGeometry(0.014, 0.014, diagLen, 5);
  const strutInst = new THREE.InstancedMesh(strutGeo, mats.trussAluminum, bays * 2);
  strutInst.name = `${name}_DiagonalLacing`;
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let b = 0; b < bays; b++) {
    const bx = -width * 0.5 + (b + 0.5) * bayW;
    const sign = b % 2 === 0 ? 1 : -1;
    // Front face diagonal
    dummy.position.set(bx, 0, halfS);
    dummy.rotation.set(0, 0, Math.PI * 0.5 - sign * diagAng);
    dummy.updateMatrix();
    strutInst.setMatrixAt(idx++, dummy.matrix);
    // Rear face diagonal
    dummy.position.set(bx, 0, -halfS);
    dummy.rotation.set(0, 0, Math.PI * 0.5 + sign * diagAng);
    dummy.updateMatrix();
    strutInst.setMatrixAt(idx++, dummy.matrix);
  }
  strutInst.instanceMatrix.needsUpdate = true;
  strutInst.computeBoundingSphere();
  tr.add(strutInst);

  // Chain-motor hoist blocks & vertical hoist chains up to fly-tower grid
  for (const hx of [-width * 0.42, 0, width * 0.42]) {
    addBox(tr, `${name}_ChainMotor_${hx.toFixed(1)}`, 0.24, 0.34, 0.22, mats.wroughtIron, hx, 0.44, 0);
    const hoist = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 5.2, 6), mats.wroughtIron);
    hoist.position.set(hx, 3.1, 0);
    tr.add(hoist);
  }

  return tr;
}

/**
 * Builds a complete sculpted 5-piece Concert Drum Kit on carpeted drum riser with Fillmore 1925 bass head,
 * wood hoops, chrome stands, rack toms, floor tom, snare, brass cymbals & drummer throne.
 */
function buildConcertDrumKit(mats: FillmoreMaterials, stageY: number): THREE.Group {
  const dk = new THREE.Group();
  dk.name = 'Props_Concert_DrumKit';
  dk.position.set(0, stageY, -13.3);

  // Carpeted drum riser platform with brushed aluminum trim & black skirt
  addBox(dk, 'DrumRiser_Base', 3.6, 0.42, 2.6, mats.speakerCabinetBlack, 0, 0.21, 0);
  addBox(dk, 'DrumRiser_CarpetTop', 3.52, 0.03, 2.52, mats.fillmoreCarpet, 0, 0.435, 0, false, true);
  addBox(dk, 'DrumRiser_AluminumTrim', 3.64, 0.06, 2.64, mats.trussAluminum, 0, 0.41, 0);
  const ry = 0.45;

  // 22" Bass Drum with crimson shell, wood hoops, chrome spurs & custom "THE FILLMORE · DETROIT · 1925" resonant head!
  const kickShell = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.48, 20), mats.crimsonVelvet);
  kickShell.rotation.x = Math.PI * 0.5;
  kickShell.position.set(0, ry + 0.4, 0.18);
  kickShell.castShadow = true;
  dk.add(kickShell);

  for (const hz of [-0.25, 0.25]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.022, 8, 22), mats.mahoganyWood);
    hoop.position.set(0, ry + 0.4, 0.18 + hz);
    dk.add(hoop);
  }
  const frontHead = new THREE.Mesh(new THREE.CircleGeometry(0.37, 22), mats.drumHeadMat);
  frontHead.position.set(0, ry + 0.4, 0.435);
  dk.add(frontHead);

  // Chrome bass drum legs (spurs)
  for (const side of [-1, 1]) {
    const spur = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.44, 6), mats.chromeHardware);
    spur.position.set(side * 0.42, ry + 0.2, 0.24);
    spur.rotation.z = side * 0.42;
    dk.add(spur);
  }

  // Twin mounted rack toms atop chrome center post
  const tomPost = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.46, 8), mats.chromeHardware);
  tomPost.position.set(0, ry + 0.88, 0.14);
  dk.add(tomPost);
  for (const [tx, tr] of [
    [-0.22, 0.16],
    [0.24, 0.18],
  ] as const) {
    const tom = new THREE.Mesh(new THREE.CylinderGeometry(tr, tr, 0.22, 14), mats.crimsonVelvet);
    tom.position.set(tx, ry + 1.0, 0.06);
    tom.rotation.x = -0.35;
    dk.add(tom);
    const tomHead = new THREE.Mesh(new THREE.CircleGeometry(tr - 0.01, 14), mats.creamPlaster);
    tomHead.rotation.x = -Math.PI * 0.5 - 0.35;
    tomHead.position.set(tx, ry + 1.11, 0.02);
    dk.add(tomHead);
  }

  // 16" Floor Tom on 3 chrome legs (Stage Left side of kit)
  const fTom = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.42, 16), mats.crimsonVelvet);
  fTom.position.set(0.68, ry + 0.46, -0.18);
  dk.add(fTom);
  const fTomHead = new THREE.Mesh(new THREE.CircleGeometry(0.23, 16), mats.creamPlaster);
  fTomHead.rotation.x = -Math.PI * 0.5;
  fTomHead.position.set(0.68, ry + 0.675, -0.18);
  dk.add(fTomHead);
  for (let l = 0; l < 3; l++) {
    const a = (l / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.48, 6), mats.chromeHardware);
    leg.position.set(0.68 + Math.cos(a) * 0.24, ry + 0.24, -0.18 + Math.sin(a) * 0.24);
    dk.add(leg);
  }

  // Snare drum on chrome stand (Stage Right side of kit)
  const snareStand = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.64, 8), mats.chromeHardware);
  snareStand.position.set(-0.56, ry + 0.32, -0.16);
  dk.add(snareStand);
  const snare = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.14, 16), mats.chromeHardware);
  snare.position.set(-0.56, ry + 0.68, -0.16);
  dk.add(snare);

  // Brass Cymbal Stands (Hi-Hat, Left Crash, Right Ride)
  const cymbals: Array<{ x: number; z: number; h: number; r: number; tilt: number }> = [
    { x: -0.88, z: -0.04, h: 1.04, r: 0.2, tilt: 0.0 }, // Hi-hat
    { x: -0.78, z: 0.38, h: 1.48, r: 0.28, tilt: -0.22 }, // Crash L
    { x: 0.86, z: 0.32, h: 1.38, r: 0.33, tilt: -0.18 }, // Ride R
    { x: 0.42, z: 0.46, h: 1.56, r: 0.26, tilt: -0.24 }, // Crash R
  ];
  cymbals.forEach((c) => {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, c.h, 8), mats.chromeHardware);
    stand.position.set(c.x, ry + c.h * 0.5, c.z);
    dk.add(stand);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.04, c.r, 0.025, 16), mats.brushedBrassCymbal);
    disc.position.set(c.x, ry + c.h + 0.01, c.z);
    disc.rotation.x = c.tilt;
    dk.add(disc);
  });

  // AAA Double-Braced Chrome Drummer Throne behind kit
  dk.add(buildDrummerThrone(mats, ry));

  return dk;
}

/**
 * Builds the Magnificent Ornate Gilded Proscenium Arch, Sculpted Draped Velvet Valance & Grand Drapes,
 * Concert Stage, Triangulated Box-Truss Rig, J-Curve PA Stacks, Subwoofers, Full Backline & Mojo Barricade.
 */
function buildStageAndProscenium(
  mats: FillmoreMaterials,
  stageBeamsGroup: THREE.Group,
  propsGroup: THREE.Group,
): THREE.Group {
  const stageRoot = new THREE.Group();
  stageRoot.name = 'Static_Interior_StageAndProscenium';

  const innerW = FILLMORE_DIMS.width - FILLMORE_DIMS.wallThickness * 2;
  const stageY = FILLMORE_DIMS.stageDeckY; // 1.32m
  const apronZ = FILLMORE_DIMS.auditoriumStageEdgeZ; // -8.6
  const proscZ = FILLMORE_DIMS.prosceniumZ; // -9.4
  const backWallZ = FILLMORE_DIMS.stageBackWallZ; // -17.2
  const stageDepth = apronZ - backWallZ; // 8.6m
  const stageCenterZ = (apronZ + backWallZ) * 0.5;

  // 1. Raised Hardwood Concert Stage Deck with Molded Front Apron & Historic Hooded Brass Footlights
  addBox(stageRoot, 'Stage_MainHardwoodDeck', innerW, stageY, stageDepth, mats.stageWood, 0, stageY * 0.5, stageCenterZ, false, true);
  addBox(stageRoot, 'Stage_FrontApronFascia', innerW - 0.6, stageY, 0.28, mats.mahoganyWood, 0, stageY * 0.5, apronZ + 0.14);
  addBox(stageRoot, 'Stage_FrontGoldNosing', innerW - 0.4, 0.1, 0.36, mats.gildedGold, 0, stageY - 0.02, apronZ + 0.16);
  for (let fx = -6.4; fx <= 6.41; fx += 1.6) {
    const fl = new THREE.Group();
    fl.name = `LightFixture_StageFootlight_${fx.toFixed(1)}`;
    fl.position.set(fx, stageY + 0.01, apronZ + 0.06);
    const hood = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.28, 10, 1, false, 0, Math.PI),
      mats.antiqueBrass,
    );
    hood.rotation.z = Math.PI * 0.5;
    hood.position.set(0, 0.04, 0.02);
    fl.add(hood);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), mats.warmBulbEmissive);
    lamp.position.set(0, 0.055, -0.02);
    fl.add(lamp);
    stageRoot.add(fl);
  }

  // Side stage access stairs (Stage Left & Stage Right) with brass handrails
  for (const side of [-1, 1]) {
    for (let s = 0; s < 5; s++) {
      addBox(
        stageRoot,
        `Stage_AccessStep_${side > 0 ? 'L' : 'R'}_${s + 1}`,
        1.4,
        0.24,
        0.34,
        mats.mahoganyWood,
        side * 9.8,
        0.16 + s * 0.24,
        apronZ + 1.5 - s * 0.32,
      );
    }
  }

  // 2. Iconic Towering Gilded Italian Renaissance Proscenium Arch
  const prosc = new THREE.Group();
  prosc.name = 'Static_Interior_ProsceniumArch';
  const openW = 15.2;
  const openHalfW = openW * 0.5;
  const archSpringY = 8.4;
  const archCrownY = FILLMORE_DIMS.prosceniumArchTopY; // 11.4

  const pierW = innerW * 0.5 - openHalfW;
  for (const side of [-1, 1]) {
    const px = side * (openHalfW + pierW * 0.5);
    addWorldScaledBox(prosc, `Proscenium_Pier_${side > 0 ? 'L' : 'R'}`, pierW, FILLMORE_DIMS.auditoriumCeilingY, 1.35, mats.ornatePlaster, 6.9, 4.6, px, FILLMORE_DIMS.auditoriumCeilingY * 0.5, proscZ);

    // Paired towering fluted Corinthian columns framing each side of the proscenium opening
    const colA = buildCorinthianColumn(mats, `Proscenium_ColumnInner_${side > 0 ? 'L' : 'R'}`, archSpringY + 0.6, 0.42);
    colA.position.set(side * (openHalfW + 0.55), stageY, proscZ + 0.66);
    prosc.add(colA);

    const colB = buildCorinthianColumn(mats, `Proscenium_ColumnOuter_${side > 0 ? 'L' : 'R'}`, archSpringY + 0.6, 0.42);
    colB.position.set(side * (openHalfW + 2.05), stageY, proscZ + 0.66);
    prosc.add(colB);

    // Sculpted gilded entablature block capping each pair of proscenium columns (proportional 1:1 medallions)
    addFriezeBox(prosc, `Proscenium_Entablature_${side > 0 ? 'L' : 'R'}`, 3.1, 0.62, 1.15, mats.friezeReliefShortMat, 1.0, side * (openHalfW + 1.3), stageY + archSpringY + 0.92, proscZ + 0.66);
    addBox(prosc, `Proscenium_EntablatureCap_${side > 0 ? 'L' : 'R'}`, 3.3, 0.16, 1.28, mats.gildedGold, side * (openHalfW + 1.3), stageY + archSpringY + 1.28, proscZ + 0.66);
  }

  // Arched proscenium spandrel wall above opening
  const spandrelShape = new THREE.Shape();
  spandrelShape.moveTo(-innerW * 0.5, FILLMORE_DIMS.auditoriumCeilingY);
  spandrelShape.lineTo(innerW * 0.5, FILLMORE_DIMS.auditoriumCeilingY);
  spandrelShape.lineTo(innerW * 0.5, archSpringY);
  spandrelShape.lineTo(openHalfW, archSpringY);
  spandrelShape.absellipse(0, archSpringY, openHalfW, archCrownY - archSpringY, 0, Math.PI, false, 0);
  spandrelShape.lineTo(-innerW * 0.5, archSpringY);
  spandrelShape.closePath();

  const spandrelGeo = new THREE.ExtrudeGeometry(spandrelShape, {
    depth: 1.25,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.1,
    bevelSegments: 2,
    curveSegments: 32,
  });
  // Normalize raw meter ExtrudeGeometry UVs so proscenium spandrel coffers match monumental ceiling scale
  const spUv = spandrelGeo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < spUv.count; i++) {
    spUv.setXY(i, spUv.getX(i) * 0.145, spUv.getY(i) * 0.215);
  }
  spUv.needsUpdate = true;
  const spandrelMesh = new THREE.Mesh(spandrelGeo, mats.ornatePlaster);
  spandrelMesh.name = 'Proscenium_ArchSpandrel';
  spandrelMesh.position.set(0, 0, proscZ - 0.62);
  spandrelMesh.castShadow = true;
  spandrelMesh.receiveShadow = true;
  prosc.add(spandrelMesh);

  // Double-layered gilded gold arch ribs following the elliptical proscenium curve
  const buildArchRib = (radiusOff: number, tubeR: number, zOff: number, name: string) => {
    const ribPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 32; i++) {
      const theta = (i / 32) * Math.PI;
      ribPts.push(
        new THREE.Vector3(
          Math.cos(theta) * (openHalfW + radiusOff),
          archSpringY + Math.sin(theta) * (archCrownY - archSpringY + radiusOff),
          proscZ + zOff,
        ),
      );
    }
    const rib = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribPts), 40, tubeR, 10, false), mats.gildedGold);
    rib.name = name;
    prosc.add(rib);
  };
  buildArchRib(0.12, 0.26, 0.72, 'Proscenium_GildedArchRibInner');
  buildArchRib(0.68, 0.14, 0.76, 'Proscenium_GildedArchRibOuter');

  // 11 Radial Gilded Coffer Rosette Bosses set between the inner & outer elliptical proscenium arch ribs
  for (let r = 1; r <= 11; r++) {
    const theta = (r / 12) * Math.PI;
    if (Math.abs(theta - Math.PI * 0.5) < 0.12) continue; // reserve crown center for heraldic crest
    const rx = Math.cos(theta) * (openHalfW + 0.42);
    const ry = archSpringY + Math.sin(theta) * (archCrownY - archSpringY + 0.42);
    const ros = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.12, 12), mats.gildedGold);
    ros.rotation.x = Math.PI * 0.5;
    ros.position.set(rx, ry, proscZ + 0.74);
    prosc.add(ros);
  }

  // Sculpted Royal Gold-Leaf Crown Cartouche Medallion & "STATE · FILLMORE · 1925" Heraldic Crest at Proscenium Apex
  const cartouche = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 0.82, 0.42, 20), mats.gildedGold);
  cartouche.name = 'Proscenium_CrownCartouche';
  cartouche.rotation.x = Math.PI * 0.5;
  cartouche.scale.set(1.42, 1, 1.0);
  cartouche.position.set(0, archCrownY + 0.52, proscZ + 0.8);
  prosc.add(cartouche);
  const crestPlaque = new THREE.Mesh(new THREE.CircleGeometry(0.74, 24), mats.prosceniumCrestMat);
  crestPlaque.name = 'Proscenium_HeraldicCrest_1925';
  crestPlaque.scale.set(1.34, 0.94, 1);
  crestPlaque.position.set(0, archCrownY + 0.52, proscZ + 1.025);
  prosc.add(crestPlaque);

  // Sculpted Multi-Swag Draped Crimson Velvet Grand Valance with Golden Bullion Fringe (replaces blocky red drums!)
  const swagSpans = 5;
  for (let s = 0; s < swagSpans; s++) {
    const x0 = -openHalfW + 0.1 + (s / swagSpans) * (openW - 0.2);
    const x1 = -openHalfW + 0.1 + ((s + 1) / swagSpans) * (openW - 0.2);
    const xMid = (x0 + x1) * 0.5;
    const archY = (x: number) =>
      archSpringY + Math.sqrt(Math.max(0, 1 - Math.min(0.99, (x / openHalfW) ** 2))) * (archCrownY - archSpringY);

    const y0 = archY(x0) - 0.08;
    const y1 = archY(x1) - 0.08;
    const yMid = archY(xMid) - 1.18;

    // 3 overlapping layered catenary folds for authentic lush theater swag valance
    for (let layer = 0; layer < 3; layer++) {
      const dip = layer * 0.34;
      const swagCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x0, y0 - dip * 0.18, proscZ - 0.72 - layer * 0.04),
        new THREE.Vector3(xMid, yMid + 0.58 - dip, proscZ - 0.68 - layer * 0.04),
        new THREE.Vector3(x1, y1 - dip * 0.18, proscZ - 0.72 - layer * 0.04),
      ]);
      const swagMesh = new THREE.Mesh(
        new THREE.TubeGeometry(swagCurve, 14, 0.22 - layer * 0.02, 8, false),
        mats.crimsonVelvet,
      );
      swagMesh.name = `Proscenium_VelvetValance_${s + 1}_L${layer}`;
      prosc.add(swagMesh);

      if (layer === 2) {
        // Golden bullion fringe trim along bottom edge of each swag!
        const fringe = new THREE.Mesh(new THREE.TubeGeometry(swagCurve, 14, 0.055, 6, false), mats.velvetGoldTrim);
        fringe.position.y = -0.14;
        prosc.add(fringe);
      }
    }
  }

  // Dramatic Sweeping Tied-Back Grand Velvet Side Wing Curtains with Gold Tiebacks
  const stageCurtainGeo = createTiedCurtainGeo(8.8, 0.36, 0.19, 0.42);
  for (const side of [-1, 1]) {
    for (let fold = 0; fold < 4; fold++) {
      const fx = side * (openHalfW - 0.32 - fold * 0.36);
      const curtain = new THREE.Mesh(stageCurtainGeo, mats.crimsonVelvet);
      curtain.name = `Proscenium_SideCurtain_${side > 0 ? 'L' : 'R'}_${fold + 1}`;
      curtain.position.set(fx, stageY, proscZ - 0.85 - (fold % 2) * 0.08);
      curtain.scale.set(0.95, 1, 0.78);
      prosc.add(curtain);
    }
    // Contoured braided gold tieback cord sweeping organically around the 4 gathered grand stage drapes
    const sashCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * (openHalfW + 0.06), stageY + 3.42, proscZ - 0.88),
      new THREE.Vector3(side * (openHalfW - 0.62), stageY + 3.16, proscZ - 0.54),
      new THREE.Vector3(side * (openHalfW - 1.54), stageY + 3.04, proscZ - 0.87),
      new THREE.Vector3(side * (openHalfW - 0.62), stageY + 3.16, proscZ - 1.18),
      new THREE.Vector3(side * (openHalfW + 0.06), stageY + 3.42, proscZ - 0.88),
    ]);
    const tieBand = new THREE.Mesh(new THREE.TubeGeometry(sashCurve, 26, 0.036, 8, false), mats.velvetGoldTrim);
    prosc.add(tieBand);
  }
  stageRoot.add(prosc);

  // 3. Upstage Acoustic Brick Wall, Pleated Black Velour Cyclorama, Side Wing Tormentors & Backstage Corridor
  addWorldScaledBox(stageRoot, 'Stage_UpstageAcousticBrick', innerW, 14.5, 0.45, mats.detroitBrick, 2.2, 1.5, 0, 7.25, backWallZ);
  addBox(stageRoot, 'Stage_UpstageBlackDrape', 15.6, 9.4, 0.14, mats.stageVelourMat, 0, stageY + 4.7, backWallZ + 0.34);
  // Black acoustic velour side masking leg curtains (stage wing tormentors)
  for (const side of [-1, 1]) {
    for (const wz of [-12.2, -15.0]) {
      addBox(stageRoot, `Stage_WingMaskingLeg_${side}_${wz}`, 1.6, 8.8, 0.14, mats.stageVelourMat, side * 8.2, stageY + 4.4, wz);
    }
  }
  addBox(stageRoot, 'Backstage_CorridorFloor', innerW, 0.16, 1.8, mats.sidewalkConcrete, 0, 0.08, -18.1, false, true);

  // 4. Concert Production Rig: Triangulated Box-Trusses, Fillmore Stage Crest Banner, 4-Lite Blinders, Moving Heads, PA, Backline & Cables
  const rig = new THREE.Group();
  rig.name = 'Props_Stage_ProductionRig';

  // Front, Mid & Upstage Triangulated Diagonal-Laced Aluminum Box-Trusses
  rig.add(buildTriangulatedBoxTruss(mats, 'StageTruss_Front', 13.8, 9.8, -10.85));
  rig.add(buildTriangulatedBoxTruss(mats, 'StageTruss_Mid', 13.8, 9.9, -13.6));
  rig.add(buildTriangulatedBoxTruss(mats, 'StageTruss_Upstage', 13.4, 10.0, -16.1));

  // Iconic Truss-Hung Crimson & Gold "THE FILLMORE · DETROIT · EST. 1925" Stage Backdrop Crest Banner
  const banner = new THREE.Group();
  banner.name = 'Props_Stage_FillmoreCrestBanner';
  banner.position.set(0, 7.1, -16.1);
  addBox(banner, 'Banner_TopBatten', 9.2, 0.09, 0.09, mats.antiqueBrass, 0, 1.15, 0);
  addBox(banner, 'Banner_BotBatten', 9.2, 0.08, 0.08, mats.antiqueBrass, 0, -1.15, 0);
  for (const hx of [-4.2, 0, 4.2]) {
    const sling = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.65, 6), mats.wroughtIron);
    sling.position.set(hx, 2.0, 0);
    banner.add(sling);
  }
  const bannerFace = new THREE.Mesh(new THREE.PlaneGeometry(8.9, 2.22), mats.stageBannerMat);
  bannerFace.position.set(0, 0, 0.05);
  banner.add(bannerFace);
  rig.add(banner);

  // Four-Lite Warm Audience Blinder Banks (Molefay fixtures) mounted on Front Truss corners
  for (const side of [-1, 1]) {
    const blinder = new THREE.Group();
    blinder.name = `LightFixture_StageBlinder_${side > 0 ? 'L' : 'R'}`;
    blinder.position.set(side * 6.05, 9.42, -10.58);
    blinder.rotation.x = 0.28;
    addBox(blinder, 'Blinder_Frame', 0.62, 0.56, 0.16, mats.speakerCabinetBlack, 0, 0, 0);
    for (const bx of [-0.15, 0.15]) {
      for (const by of [-0.14, 0.14]) {
        const par = new THREE.Mesh(new THREE.CircleGeometry(0.105, 10), mats.warmBulbEmissive);
        par.position.set(bx, by, 0.085);
        blinder.add(par);
      }
    }
    rig.add(blinder);
  }

  // Multi-part Moving-Head Concert Spotlights & Volumetric Beams
  const spotXs = [-4.8, -1.6, 1.6, 4.8];
  spotXs.forEach((sx, idx) => {
    const fix = new THREE.Group();
    fix.name = `LightFixture_StageSpot_${idx + 1}`;
    fix.position.set(sx, 9.48, -10.85);
    // Clamp base box + twin yoke arms + cylindrical moving-head barrel + glowing glass lens
    addBox(fix, `Spot_Base_${idx + 1}`, 0.34, 0.14, 0.28, mats.speakerCabinetBlack, 0, 0.06, 0);
    for (const armSide of [-1, 1]) {
      addBox(fix, `Spot_YokeArm_${idx + 1}_${armSide}`, 0.05, 0.3, 0.08, mats.speakerCabinetBlack, armSide * 0.15, -0.14, 0);
    }
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.32, 12), mats.speakerCabinetBlack);
    barrel.position.set(0, -0.24, 0.03);
    barrel.rotation.x = 0.22;
    fix.add(barrel);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), mats.stageFixtureEmissive);
    lens.position.set(0, -0.39, 0.07);
    lens.rotation.x = Math.PI * 0.5 + 0.22;
    fix.add(lens);
    rig.add(fix);

    // Layered Dual-Cone Atmospheric Volumetric Haze Beams (soft outer halo + crisp inner core)
    const coneInner = new THREE.Mesh(new THREE.ConeGeometry(1.85, 8.6, 18, 1, true), mats.stageBeamMat);
    coneInner.name = `Preview_StageBeamCone_${idx + 1}`;
    coneInner.position.set(sx * 0.85, 5.2, -11.55);
    coneInner.rotation.z = sx * 0.04;
    coneInner.rotation.x = -0.14;
    stageBeamsGroup.add(coneInner);

    const coneOuter = new THREE.Mesh(new THREE.ConeGeometry(2.95, 9.1, 18, 1, true), mats.stageBeamOuterMat);
    coneOuter.name = `Preview_StageBeamHaze_${idx + 1}`;
    coneOuter.position.set(sx * 0.85, 5.05, -11.62);
    coneOuter.rotation.z = sx * 0.04;
    coneOuter.rotation.x = -0.14;
    stageBeamsGroup.add(coneOuter);
  });

  // Hanging Dual J-Curve Line-Array PA Speaker Stacks cleanly clear in front of Proscenium Arch
  for (const side of [-1, 1]) {
    const pa = new THREE.Group();
    pa.name = `Props_PA_LineArray_${side > 0 ? 'L' : 'R'}`;
    pa.position.set(side * 7.12, 7.65, -7.75);
    pa.rotation.y = side * -0.18;

    // Steel fly-bumper rigging frame + dual hoist chains up to ceiling
    addBox(pa, `PA_FlyBumper_${side}`, 1.28, 0.14, 0.78, mats.wroughtIron, 0, 0.32, 0);
    for (const cz of [-0.26, 0.26]) {
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 5.8, 6), mats.wroughtIron);
      chain.position.set(0, 3.22, cz);
      pa.add(chain);
    }

    for (let box = 0; box < 7; box++) {
      const boxGrp = new THREE.Group();
      boxGrp.position.set(0, -box * 0.38, box * 0.045);
      boxGrp.rotation.x = box * 0.058;
      addBox(boxGrp, `PA_Cabinet_${box + 1}`, 1.16, 0.33, 0.58, mats.speakerCabinetBlack, 0, 0, 0);
      // Perforated acoustic speaker grille on audience-facing front (+Z)
      const grille = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.28), mats.speakerGrilleMat);
      grille.position.set(0, 0, 0.295);
      boxGrp.add(grille);
      // Aluminum side rigging splay plates
      for (const sSide of [-1, 1]) {
        addBox(boxGrp, `PA_SplayBar_${box}_${sSide}`, 0.03, 0.32, 0.12, mats.trussAluminum, sSide * 0.59, 0, 0.14, false, false);
      }
      pa.add(boxGrp);
    }
    rig.add(pa);
  }

  // Ground-Stacked Dual-18" Concert Subwoofers tucked cleanly in front of stage apron flanks
  for (const sx of [-6.8, -5.3, 5.3, 6.8]) {
    addBox(rig, `Props_Subwoofer_${sx}`, 1.18, 0.88, 0.82, mats.speakerCabinetBlack, sx, FILLMORE_DIMS.auditoriumPitFloorY + 0.44, apronZ + 0.64);
    const subGrille = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.78), mats.speakerGrilleMat);
    subGrille.position.set(sx, FILLMORE_DIMS.auditoriumPitFloorY + 0.44, apronZ + 1.055);
    rig.add(subGrille);
  }

  // Multi-Part Angled Stage Wedge Monitors with Perforated Grilles & Carry Handles
  for (const mx of [-4.5, -1.8, 0, 1.8, 4.5]) {
    const wg = new THREE.Group();
    wg.name = `Props_StageMonitor_${mx}`;
    wg.position.set(mx, stageY + 0.16, apronZ - 0.52);
    wg.rotation.x = -0.48;
    addBox(wg, `Wedge_Cab_${mx}`, 0.64, 0.3, 0.42, mats.speakerCabinetBlack, 0, 0, 0);
    const wGrille = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.36), mats.speakerGrilleMat);
    wGrille.rotation.x = -Math.PI * 0.5;
    wGrille.position.set(0, 0.155, 0);
    wg.add(wGrille);
    rig.add(wg);
  }

  // Detailed Steel Mojo Crowd Barricade (angled security step-plate, vertical steel ribs & padded top rail)
  for (let bx = -7.2; bx <= 7.2; bx += 1.44) {
    const mb = new THREE.Group();
    mb.name = `Props_MojoBarrier_${bx.toFixed(1)}`;
    mb.position.set(bx, FILLMORE_DIMS.auditoriumPitFloorY, apronZ + 1.44);
    addBox(mb, 'Mojo_Footplate', 1.42, 0.035, 0.92, mats.wroughtIron, 0, 0.018, 0, false, true);
    addBox(mb, 'Mojo_FrontWall', 1.38, 1.12, 0.07, mats.wroughtIron, 0, 0.56, 0.08);
    // Rounded tubular top lean-bar
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.42, 8), mats.wroughtIron);
    topBar.rotation.z = Math.PI * 0.5;
    topBar.position.set(0, 1.14, 0.08);
    mb.add(topBar);
    // Rear security step-ledge & diagonal support struts
    addBox(mb, 'Mojo_StepLedge', 1.36, 0.05, 0.26, mats.trussAluminum, 0, 0.28, -0.18, false, true);
    for (const sx of [-0.52, 0.52]) {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.05, 0.05), mats.wroughtIron);
      brace.position.set(sx, 0.54, -0.18);
      brace.rotation.x = -0.36;
      mb.add(brace);
    }
    rig.add(mb);
  }

  // Hero 5-Piece Concert Drum Kit on Carpeted Drum Riser
  rig.add(buildConcertDrumKit(mats, stageY));

  // Classic Guitar & Bass Half-Stacks (Angled 4x12 Grille Cloth, Gold Piping & Amp Heads)
  for (const side of [-1, 1]) {
    const stack = new THREE.Group();
    stack.name = `Props_GuitarStack_${side > 0 ? 'L' : 'R'}`;
    stack.position.set(side * 4.3, stageY, -13.1);
    stack.rotation.y = side * -0.24;

    addBox(stack, 'Amp_4x12Cab', 0.96, 0.98, 0.48, mats.speakerCabinetBlack, 0, 0.49, 0);
    const cabGrille = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), mats.speakerGrilleMat);
    cabGrille.position.set(0, 0.49, 0.245);
    stack.add(cabGrille);
    addBox(stack, 'Amp_GoldPiping', 0.92, 0.03, 0.02, mats.gildedGold, 0, 0.94, 0.245, false, false);

    // Tube amplifier head with brushed brass control panel & power pilot jewel
    addBox(stack, 'Amp_Head', 0.86, 0.34, 0.36, mats.speakerCabinetBlack, 0, 1.15, -0.02);
    addBox(stack, 'Amp_ControlStrip', 0.78, 0.09, 0.02, mats.antiqueBrass, 0, 1.07, 0.165, false, false);
    const pilotLight = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), mats.stageFixtureEmissive);
    pilotLight.position.set(0.32, 1.07, 0.18);
    stack.add(pilotLight);
    rig.add(stack);
  }

  // Stage 88-Key Concert Keyboard / Synth Rig on Double-Braced X-Stand (Stage Right)
  const keys = new THREE.Group();
  keys.name = 'Props_StageKeyboardRig';
  keys.position.set(-3.2, stageY, -11.4);
  keys.rotation.y = 0.34;
  for (const tilt of [-0.55, 0.55]) {
    for (const kz of [-0.22, 0.22]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.05, 0.04), mats.wroughtIron);
      leg.position.set(0, 0.44, kz);
      leg.rotation.z = tilt;
      keys.add(leg);
    }
  }
  addBox(keys, 'Keyboard_Chassis', 1.42, 0.12, 0.44, mats.speakerCabinetBlack, 0, 0.92, 0);
  addBox(keys, 'Keyboard_WhiteKeys', 1.24, 0.03, 0.16, mats.creamPlaster, 0, 0.985, 0.12, false, false);
  addBox(keys, 'Keyboard_BlackKeys', 1.2, 0.035, 0.08, mats.wroughtIron, 0, 1.005, 0.08, false, false);
  rig.add(keys);

  // Three Boom Vocal Microphone Stands (Center Lead + Stage Left/Right Backing)
  for (const [mx, mz] of [
    [0, apronZ - 1.45],
    [-2.8, apronZ - 2.1],
    [2.8, apronZ - 2.1],
  ] as const) {
    const mic = new THREE.Group();
    mic.position.set(mx, stageY, mz);
    const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.04, 12), mats.wroughtIron);
    micBase.position.y = 0.02;
    mic.add(micBase);
    const micPole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 1.48, 8), mats.chromeHardware);
    micPole.position.y = 0.76;
    mic.add(micPole);
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.62, 6), mats.chromeHardware);
    boom.position.set(0, 1.54, 0.12);
    boom.rotation.x = 1.22;
    mic.add(boom);
    // SM58-style chrome mesh capsule head
    const micBody = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.14, 8), mats.wroughtIron);
    micBody.position.set(0, 1.63, 0.36);
    micBody.rotation.x = 0.5;
    mic.add(micBody);
    const micBall = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), mats.chromeHardware);
    micBall.position.set(0, 1.67, 0.42);
    mic.add(micBall);
    rig.add(mic);
  }

  // Sculpted Vintage Sunburst Electric Guitars on A-Frame Floor Stands flanking Guitar Half-Stacks
  for (const side of [-1, 1]) {
    const gtr = new THREE.Group();
    gtr.name = `Props_StageGuitar_${side > 0 ? 'L' : 'R'}`;
    gtr.position.set(side * 3.15, stageY, -12.65);
    gtr.rotation.y = side * -0.45;
    // Black A-frame guitar stand
    for (const sSide of [-1, 1]) {
      const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.56, 6), mats.wroughtIron);
      legF.position.set(sSide * 0.14, 0.26, 0.08);
      legF.rotation.x = -0.25;
      gtr.add(legF);
      const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.54, 6), mats.wroughtIron);
      legB.position.set(sSide * 0.14, 0.26, -0.12);
      legB.rotation.x = 0.25;
      gtr.add(legB);
    }
    // Tilted vintage sunburst guitar body, neck, chrome pickups & headstock
    const inst = new THREE.Group();
    inst.position.set(0, 0.42, 0.02);
    inst.rotation.x = -0.2;
    const lowerBout = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.055, 16), mats.guitarSunburstMat);
    lowerBout.rotation.x = Math.PI * 0.5;
    lowerBout.scale.set(1.0, 1.0, 0.92);
    inst.add(lowerBout);
    const upperBout = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.055, 14), mats.guitarSunburstMat);
    upperBout.rotation.x = Math.PI * 0.5;
    upperBout.position.y = 0.19;
    inst.add(upperBout);
    // Chrome bridge & humbucker pickups
    addBox(inst, 'Guitar_PickupA', 0.09, 0.04, 0.015, mats.chromeHardware, 0, 0.02, 0.032, false, false);
    addBox(inst, 'Guitar_PickupB', 0.09, 0.04, 0.015, mats.chromeHardware, 0, 0.12, 0.032, false, false);
    // Neck, fretboard & headstock
    addBox(inst, 'Guitar_Neck', 0.055, 0.54, 0.026, mats.mahoganyWood, 0, 0.54, -0.005, false, false);
    addBox(inst, 'Guitar_Headstock', 0.085, 0.15, 0.024, mats.guitarSunburstMat, 0.01, 0.87, -0.01, false, false);
    gtr.add(inst);
    rig.add(gtr);
  }

  // Upstage Floor LED Uplight Wash Bars illuminating the Black Acoustic Stage Backdrop
  for (const bx of [-4.8, -2.4, 0, 2.4, 4.8]) {
    addBox(rig, `LightFixture_UpstageWashBar_${bx}`, 1.12, 0.11, 0.14, mats.speakerCabinetBlack, bx, stageY + 0.055, backWallZ + 0.62);
    addBox(rig, `LightFixture_UpstageWashLens_${bx}`, 1.02, 0.025, 0.09, mats.stageFixtureEmissive, bx, stageY + 0.12, backWallZ + 0.62, false, false);
  }

  // Touring Road / Flight Cases with Brushed Aluminum Extrusion Edges in Stage Left & Right Wings
  for (const side of [-1, 1]) {
    const fc = new THREE.Group();
    fc.name = `Props_TouringFlightCases_${side > 0 ? 'L' : 'R'}`;
    fc.position.set(side * 6.35, stageY, -14.75);
    fc.rotation.y = side * -0.18;
    // Lower large amp/gear road case on caster wheels
    addBox(fc, 'FlightCase_MainBody', 1.24, 0.72, 0.78, mats.speakerCabinetBlack, 0, 0.46, 0);
    addBox(fc, 'FlightCase_AlumTop', 1.27, 0.045, 0.81, mats.trussAluminum, 0, 0.82, 0);
    addBox(fc, 'FlightCase_AlumBot', 1.27, 0.045, 0.81, mats.trussAluminum, 0, 0.1, 0);
    addBox(fc, 'FlightCase_LatchL', 0.11, 0.13, 0.03, mats.chromeHardware, -0.34, 0.62, 0.4, false, false);
    addBox(fc, 'FlightCase_LatchR', 0.11, 0.13, 0.03, mats.chromeHardware, 0.34, 0.62, 0.4, false, false);
    for (const cx of [-0.48, 0.48]) {
      for (const cz of [-0.28, 0.28]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 8), mats.wroughtIron);
        wheel.rotation.z = Math.PI * 0.5;
        wheel.position.set(cx, 0.05, cz);
        fc.add(wheel);
      }
    }
    // Stacked upper cable/rack case
    addBox(fc, 'FlightCase_UpperBody', 0.88, 0.48, 0.64, mats.speakerCabinetBlack, 0.05, 1.08, 0.02);
    addBox(fc, 'FlightCase_UpperTrim', 0.91, 0.04, 0.67, mats.trussAluminum, 0.05, 1.32, 0.02);
    rig.add(fc);
  }

  // Realistic Stage Floor Audio Snake & XLR Cable Runs connecting Drum Riser, Wedge Monitors & Stage Wing Box
  const cablePaths: THREE.Vector3[][] = [
    [
      new THREE.Vector3(0, stageY + 0.02, -12.0),
      new THREE.Vector3(-1.4, stageY + 0.02, -10.6),
      new THREE.Vector3(-1.8, stageY + 0.02, apronZ - 0.6),
    ],
    [
      new THREE.Vector3(0, stageY + 0.02, -12.0),
      new THREE.Vector3(1.6, stageY + 0.02, -10.5),
      new THREE.Vector3(1.8, stageY + 0.02, apronZ - 0.6),
    ],
    [
      new THREE.Vector3(1.8, stageY + 0.02, -13.4),
      new THREE.Vector3(4.1, stageY + 0.02, -13.8),
      new THREE.Vector3(5.8, stageY + 0.02, -14.5),
    ],
  ];
  cablePaths.forEach((pts, idx) => {
    const cable = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.018, 6, false),
      mats.wroughtIron,
    );
    cable.name = `Props_StageAudioCable_${idx + 1}`;
    rig.add(cable);
  });

  propsGroup.add(rig);

  return stageRoot;
}

/**
 * Builds the Grand Coffered Auditorium & Lobby Ceiling with a TRUE Recessed Circular Beaux-Arts Dome
 * lined with the restored 1925 painted ceiling dome mural, gilded radiating ribs, warm cove ring,
 * and the Famous Fillmore Grand Crystal Chandelier.
 */
function buildGrandCeiling(
  mats: FillmoreMaterials,
  chandeliersGroup: THREE.Group,
): THREE.Group {
  const ceil = new THREE.Group();
  ceil.name = 'Static_Interior_CofferedCeiling';

  const innerW = FILLMORE_DIMS.width - FILLMORE_DIMS.wallThickness * 2;
  const ceilY = FILLMORE_DIMS.auditoriumCeilingY; // 15.2
  const domeZ = -1.6;
  const domeR = 4.35;

  // Main ceiling slab with circular aperture cut cleanly around the central dome so the dome recesses genuinely upward!
  const ceilFrontZ = FILLMORE_DIMS.vestibuleBackZ;
  const ceilBackZ = FILLMORE_DIMS.prosceniumZ;
  const ceilDepth = ceilFrontZ - ceilBackZ;
  const ceilCenterZ = (ceilFrontZ + ceilBackZ) * 0.5;

  const slabShape = new THREE.Shape();
  slabShape.moveTo(-innerW * 0.5, -ceilDepth * 0.5);
  slabShape.lineTo(innerW * 0.5, -ceilDepth * 0.5);
  slabShape.lineTo(innerW * 0.5, ceilDepth * 0.5);
  slabShape.lineTo(-innerW * 0.5, ceilDepth * 0.5);
  slabShape.closePath();

  const domeHole = new THREE.Path();
  // Map world Z -> shape Y: after rotateX(Math.PI/2), shapeY maps to worldZ relative to ceilCenterZ
  domeHole.absarc(0, domeZ - ceilCenterZ, domeR, 0, Math.PI * 2, true);
  slabShape.holes.push(domeHole);

  const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
    depth: 0.34,
    bevelEnabled: false,
    curveSegments: 28,
  });
  // Normalize raw meter ExtrudeGeometry UVs so each coffer spans ~2.3m (ornatePlaster repeat is 3x2)
  const slabUv = slabGeo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < slabUv.count; i++) {
    slabUv.setXY(i, slabUv.getX(i) * 0.145, slabUv.getY(i) * 0.215);
  }
  slabUv.needsUpdate = true;
  slabGeo.rotateX(Math.PI * 0.5);
  const slabMesh = new THREE.Mesh(slabGeo, mats.ornatePlaster);
  slabMesh.name = 'Ceiling_MainOrnateSlab';
  slabMesh.position.set(0, ceilY + 0.34, ceilCenterZ);
  slabMesh.receiveShadow = true;
  ceil.add(slabMesh);

  // Recessed Concave Beaux-Arts Ceiling Dome Cap lined with restored 1925 Dome Mural Texture!
  const domeGeo = new THREE.SphereGeometry(domeR + 0.15, 32, 14, 0, Math.PI * 2, 0, Math.PI * 0.38);
  // Project crisp planar radial UVs so the 1024x1024 EverGreene ceiling mural maps seamlessly without polar pinch!
  const posAttr = domeGeo.attributes.position;
  const uvAttr = domeGeo.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    uvAttr.setXY(i, 0.5 + vx / (domeR * 2.06), 0.5 + vz / (domeR * 2.06));
  }
  uvAttr.needsUpdate = true;

  const domeCap = new THREE.Mesh(domeGeo, mats.domeMuralMat);
  domeCap.name = 'Ceiling_RecessedBeauxArtsDome';
  domeCap.scale.set(1, 0.42, 1);
  domeCap.position.set(0, ceilY - 0.15, domeZ);
  ceil.add(domeCap);

  // 16 Physical 3D Curved Gilded Plaster Ribs Radiating Inside the Concave Beaux-Arts Ceiling Dome
  const ribSphereR = domeR + 0.06;
  for (let r = 0; r < 16; r++) {
    const a = (r / 16) * Math.PI * 2;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 8; s++) {
      const phi = THREE.MathUtils.lerp(0.07 * Math.PI, 0.37 * Math.PI, s / 8);
      const rr = ribSphereR * Math.sin(phi);
      const yy = ceilY - 0.17 + ribSphereR * Math.cos(phi) * 0.42;
      pts.push(new THREE.Vector3(cosA * rr, yy, domeZ + sinA * rr));
    }
    const domeRib = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.052, 6, false),
      mats.gildedGold,
    );
    domeRib.name = `Ceiling_DomeGildedRib_${r + 1}`;
    ceil.add(domeRib);
  }

  // Sculpted Gilded Sunburst Oculus Medallion at Dome Apex anchoring the Grand Chandelier
  const oculusDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.12, 20), mats.gildedGold);
  oculusDisc.name = 'Ceiling_DomeApexOculus';
  oculusDisc.position.set(0, ceilY + 1.62, domeZ);
  ceil.add(oculusDisc);
  const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.09, 8, 24), mats.gildedGold);
  oculusRing.rotation.x = Math.PI * 0.5;
  oculusRing.position.set(0, ceilY + 1.56, domeZ);
  ceil.add(oculusRing);

  // Coffered structural transverse beams running across auditorium ceiling (clear of the central dome aperture)
  for (let z = 14.5; z >= -7.5; z -= 3.6) {
    if (Math.abs(z - domeZ) < domeR - 0.25) {
      // Split flanking beams left & right of central dome
      for (const side of [-1, 1]) {
        const segW = innerW * 0.5 - (domeR + 0.2);
        const segX = side * (domeR + 0.2 + segW * 0.5);
        addBox(ceil, `Ceiling_TransverseBeam_${z.toFixed(0)}_${side}`, segW, 0.56, 0.52, mats.creamPlaster, segX, ceilY - 0.26, z);
        addBox(ceil, `Ceiling_BeamGoldTrim_${z.toFixed(0)}_${side}`, segW - 0.1, 0.12, 0.6, mats.gildedGold, segX, ceilY - 0.54, z);
      }
    } else {
      addBox(ceil, `Ceiling_TransverseBeam_${z.toFixed(0)}`, innerW, 0.56, 0.52, mats.creamPlaster, 0, ceilY - 0.26, z);
      addBox(ceil, `Ceiling_BeamGoldTrim_${z.toFixed(0)}`, innerW - 0.4, 0.12, 0.6, mats.gildedGold, 0, ceilY - 0.54, z);
    }
  }
  // Longitudinal flanking coffer ribs + gilded ceiling coffer rosettes
  for (const bx of [-6.8, 6.8]) {
    addBox(ceil, `Ceiling_LongBeam_${bx > 0 ? 'L' : 'R'}`, 0.54, 0.56, ceilDepth, mats.creamPlaster, bx, ceilY - 0.26, ceilCenterZ);
    addBox(ceil, `Ceiling_LongGoldTrim_${bx > 0 ? 'L' : 'R'}`, 0.62, 0.12, ceilDepth - 0.4, mats.gildedGold, bx, ceilY - 0.54, ceilCenterZ);
  }
  for (const rx of [-9.0, 9.0]) {
    for (const rz of [5.5, 1.9, -1.7, -5.3]) {
      const coffRos = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.08, 6, 16), mats.gildedGold);
      coffRos.rotation.x = Math.PI * 0.5;
      coffRos.position.set(rx, ceilY - 0.06, rz);
      ceil.add(coffRos);
      const coffBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.1, 12), mats.gildedGold);
      coffBoss.position.set(rx, ceilY - 0.08, rz);
      ceil.add(coffBoss);
    }
  }

  // Central Gilded Dome Cornice Rings + Warm Recessed Cove Uplight Ring
  const domeRingOuter = new THREE.Mesh(new THREE.TorusGeometry(domeR + 0.08, 0.34, 12, 36), mats.gildedGold);
  domeRingOuter.name = 'Ceiling_CentralDomeOuterRing';
  domeRingOuter.rotation.x = Math.PI * 0.5;
  domeRingOuter.position.set(0, ceilY - 0.2, domeZ);
  ceil.add(domeRingOuter);

  const domeRingInner = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.18, 10, 28), mats.gildedGold);
  domeRingInner.name = 'Ceiling_CentralDomeInnerRing';
  domeRingInner.rotation.x = Math.PI * 0.5;
  domeRingInner.position.set(0, ceilY + 0.96, domeZ);
  ceil.add(domeRingInner);

  const coveGlow = new THREE.Mesh(new THREE.TorusGeometry(domeR - 0.12, 0.09, 8, 32), mats.sconceGlowEmissive);
  coveGlow.name = 'LightFixture_Emissive_DomeCoveRing';
  coveGlow.rotation.x = Math.PI * 0.5;
  coveGlow.position.set(0, ceilY + 0.06, domeZ);
  ceil.add(coveGlow);

  // Grand Lobby Coffered & Gilded Barrel-Vaulted Ceiling (Y = 10.1m above Grand Lobby)
  const lobbyDepth = FILLMORE_DIMS.vestibuleBackZ - FILLMORE_DIMS.lobbyBackZ;
  const lobbyCenterZ = (FILLMORE_DIMS.vestibuleBackZ + FILLMORE_DIMS.lobbyBackZ) * 0.5;
  addWorldScaledBox(ceil, 'Lobby_CofferedCeiling', innerW, 0.38, lobbyDepth, mats.ornatePlaster, 7.2, 4.8, 0, 10.1, lobbyCenterZ);
  for (const lx of [-6.4, -2.2, 2.2, 6.4]) {
    addBox(ceil, `Lobby_CeilingRib_${lx}`, 0.34, 0.36, lobbyDepth, mats.creamPlaster, lx, 9.8, lobbyCenterZ);
    addBox(ceil, `Lobby_CeilingRibGold_${lx}`, 0.4, 0.09, lobbyDepth, mats.gildedGold, lx, 9.6, lobbyCenterZ);
  }
  for (const cx of [-4.2, 0, 4.2]) {
    const ros = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.1, 8, 20), mats.gildedGold);
    ros.rotation.x = Math.PI * 0.5;
    ros.position.set(cx, 9.88, 12.8);
    ceil.add(ros);
  }

  // Famous Massive Fillmore Grand Crystal Chandelier + 2 Flanking Crystal Chandeliers
  const grandCh = buildCrystalChandelier(mats, 'LightFixture_Auditorium_GrandChandelier', 1.48);
  grandCh.position.set(0, ceilY - 1.55, domeZ);
  chandeliersGroup.add(grandCh);

  for (const side of [-1, 1]) {
    const flankCh = buildCrystalChandelier(
      mats,
      `LightFixture_Auditorium_Chandelier_${side > 0 ? 'Left' : 'Right'}`,
      0.84,
    );
    flankCh.position.set(side * 6.8, ceilY - 1.72, -2.0);
    chandeliersGroup.add(flankCh);
  }

  return ceil;
}

/**
 * Builds the complete walkable, Unity-exportable Interior of The Fillmore Detroit.
 */
export function buildFillmoreInterior(
  mats: FillmoreMaterials,
  options: VenueVisibilityOptions,
): InteriorHandles {
  const interiorRoot = new THREE.Group();
  interiorRoot.name = 'Static_Interior_FillmoreVenue';

  const chandeliersGroup = new THREE.Group();
  chandeliersGroup.name = 'LightFixture_Chandeliers_Group';

  const stageBeamsGroup = new THREE.Group();
  stageBeamsGroup.name = 'Preview_StageLightBeams';

  const propsGroup = new THREE.Group();
  propsGroup.name = 'Props_VenueProduction';

  const balusterGeo = createTurnedBalusterGeo();
  const tulipGeo = createSconceTulipGeo();

  // 1. Terraced Main Auditorium Floor (3 iconic Fillmore Detroit GA / Orchestra levels!)
  const floorGroup = new THREE.Group();
  floorGroup.name = 'Static_Interior_AuditoriumFloors';
  const innerW = FILLMORE_DIMS.width - FILLMORE_DIMS.wallThickness * 2;

  // Front GA Pit Floor (Z = -8.6 to -0.4) — dark satin theater hardwood (no glossy mirror-like sky reflection)
  addBox(floorGroup, 'Floor_GA_FrontPit', innerW, 0.16, 8.2, mats.stageWood, 0, FILLMORE_DIMS.auditoriumPitFloorY - 0.08, -4.5, false, true);

  // Mid Terraced Level (Z = -0.4 to +3.4) with brass step nosing, glowing step strip & center aisle intermediate step
  addBox(floorGroup, 'Floor_MidTerrace', innerW, 0.52, 3.8, mats.fillmoreCarpet, 0, FILLMORE_DIMS.auditoriumMidTierY - 0.26, 1.5, false, true);
  addBox(floorGroup, 'Floor_MidTerraceAisleStep', 2.36, 0.18, 0.42, mats.fillmoreCarpet, 0, FILLMORE_DIMS.auditoriumPitFloorY + 0.09, -0.58, false, true);
  addBox(floorGroup, 'Floor_MidTerraceAisleStepBrass', 2.36, 0.04, 0.07, mats.antiqueBrass, 0, FILLMORE_DIMS.auditoriumPitFloorY + 0.17, -0.77, false, true);
  addBox(floorGroup, 'Floor_MidTerraceBrassEdge', innerW - 0.4, 0.06, 0.1, mats.antiqueBrass, 0, FILLMORE_DIMS.auditoriumMidTierY - 0.02, -0.38, false, true);
  addBox(floorGroup, 'Floor_MidTerraceStepGlow', 2.2, 0.035, 0.05, mats.stepGlowEmissive, 0, FILLMORE_DIMS.auditoriumMidTierY - 0.02, -0.42, false, false);
  addBox(floorGroup, 'Floor_MidTierDividerRail', innerW - 3.6, 0.065, 0.065, mats.antiqueBrass, 0, FILLMORE_DIMS.auditoriumMidTierY + 1.02, -0.35);
  for (let rx = -9.0; rx <= 9.0; rx += 1.8) {
    if (Math.abs(rx) < 1.2) continue;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 1.04, 8), mats.antiqueBrass);
    post.position.set(rx, FILLMORE_DIMS.auditoriumMidTierY + 0.5, -0.35);
    floorGroup.add(post);
  }

  // Rear Terraced Level (Z = +3.4 to +8.6) with brass step nosing, flanking aisle steps & glowing step strips
  addBox(floorGroup, 'Floor_RearTerrace', innerW, 0.92, 5.2, mats.fillmoreCarpet, 0, FILLMORE_DIMS.auditoriumRearTierY - 0.46, 6.0, false, true);
  addBox(floorGroup, 'Floor_RearTerraceBrassEdge', innerW - 0.4, 0.06, 0.1, mats.antiqueBrass, 0, FILLMORE_DIMS.auditoriumRearTierY - 0.02, 3.42, false, true);
  for (const sx of [-3.2, 3.2]) {
    addBox(floorGroup, `Floor_RearTerraceAisleStep_${sx}`, 1.48, 0.2, 0.42, mats.fillmoreCarpet, sx, FILLMORE_DIMS.auditoriumMidTierY + 0.1, 3.2, false, true);
    addBox(floorGroup, `Floor_RearTerraceAisleStepBrass_${sx}`, 1.48, 0.04, 0.07, mats.antiqueBrass, sx, FILLMORE_DIMS.auditoriumMidTierY + 0.19, 3.01, false, true);
    addBox(floorGroup, `Floor_RearTerraceStepGlow_${sx}`, 1.4, 0.035, 0.05, mats.stepGlowEmissive, sx, FILLMORE_DIMS.auditoriumRearTierY - 0.02, 3.38, false, false);
  }
  addBox(floorGroup, 'Floor_RearTierDividerRail', innerW - 3.6, 0.065, 0.065, mats.antiqueBrass, 0, FILLMORE_DIMS.auditoriumRearTierY + 1.02, 3.45);
  for (let rx = -9.0; rx <= 9.0; rx += 1.8) {
    if (Math.abs(rx) < 2.6) continue;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 1.04, 8), mats.antiqueBrass);
    post.position.set(rx, FILLMORE_DIMS.auditoriumRearTierY + 0.5, 3.45);
    floorGroup.add(post);
  }
  interiorRoot.add(floorGroup);

  // 2. Grand Lobby & Mezzanine Promenade
  interiorRoot.add(buildGrandLobby(mats, balusterGeo, chandeliersGroup));

  // 3. Auditorium Ornate Side Walls, Colonnades & Bowed Opera Boxes (Left & Right)
  const leftWallInterior = buildAuditoriumSideWall(mats, tulipGeo, 1);
  const rightWallInteriorGroup = buildAuditoriumSideWall(mats, tulipGeo, -1);
  interiorRoot.add(leftWallInterior);
  interiorRoot.add(rightWallInteriorGroup);

  // 4. Sweeping Curved Balcony, Theater Seating, Projection Booth & Dual-Console FOH Booth
  interiorRoot.add(buildBalconyAndSeating(mats, tulipGeo, options));

  // 5. Proscenium Arch, Sculpted Draped Curtains, Stage & Full Concert Production Rig
  interiorRoot.add(buildStageAndProscenium(mats, stageBeamsGroup, propsGroup));

  // 6. Grand Coffered Ceiling, Recessed Beaux-Arts Dome Mural & Crystal Chandeliers
  const ceilingGroup = buildGrandCeiling(mats, chandeliersGroup);
  interiorRoot.add(ceilingGroup);

  interiorRoot.add(chandeliersGroup);
  interiorRoot.add(propsGroup);
  interiorRoot.add(stageBeamsGroup);

  return {
    interiorRoot,
    ceilingGroup,
    rightWallInteriorGroup,
    chandeliersGroup,
    stageBeamsGroup,
    propsGroup,
  };
}
