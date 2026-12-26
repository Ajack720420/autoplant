import * as THREE from 'three';
import { FILLMORE_DIMS } from './fillmoreSpecs';
import { FillmoreMaterials } from './fillmoreMaterials';

export interface ExteriorHandles {
  exteriorRoot: THREE.Group;
  roofGroup: THREE.Group;
  rightWallGroup: THREE.Group;
  streetGroup: THREE.Group;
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

/** Shared LatheGeometry profiles for classic 1925 Renaissance architectural elements */
function createStoneBalusterGeo(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.068, 0.0),
    new THREE.Vector2(0.068, 0.08),
    new THREE.Vector2(0.048, 0.14),
    new THREE.Vector2(0.072, 0.28),
    new THREE.Vector2(0.066, 0.42),
    new THREE.Vector2(0.036, 0.56),
    new THREE.Vector2(0.056, 0.65),
    new THREE.Vector2(0.064, 0.72),
  ];
  return new THREE.LatheGeometry(pts, 10);
}

function createStoneUrnGeo(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.22, 0.12),
    new THREE.Vector2(0.11, 0.24),
    new THREE.Vector2(0.15, 0.34),
    new THREE.Vector2(0.28, 0.58),
    new THREE.Vector2(0.26, 0.78),
    new THREE.Vector2(0.18, 0.92),
    new THREE.Vector2(0.23, 1.0),
    new THREE.Vector2(0.14, 1.08),
    new THREE.Vector2(0.0, 1.18),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

function createAcornFinialGeo(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.12, 0.0),
    new THREE.Vector2(0.09, 0.06),
    new THREE.Vector2(0.11, 0.14),
    new THREE.Vector2(0.085, 0.24),
    new THREE.Vector2(0.045, 0.32),
    new THREE.Vector2(0.0, 0.38),
  ];
  return new THREE.LatheGeometry(pts, 10);
}

function createAcornGlobeGeo(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.09, 0.0),
    new THREE.Vector2(0.18, 0.1),
    new THREE.Vector2(0.23, 0.26),
    new THREE.Vector2(0.22, 0.42),
    new THREE.Vector2(0.15, 0.54),
    new THREE.Vector2(0.05, 0.62),
    new THREE.Vector2(0.0, 0.66),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

function createCorbelGeo(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0.46, 0);
  s.lineTo(0.46, -0.12);
  s.quadraticCurveTo(0.36, -0.22, 0.26, -0.34);
  s.quadraticCurveTo(0.18, -0.46, 0.08, -0.52);
  s.lineTo(0, -0.52);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  geo.rotateY(-Math.PI * 0.5);
  geo.translate(0.11, 0, 0);
  return geo;
}

/**
 * Builds an Italian Renaissance arched Palladian facade window bay (5 across the Fillmore front)
 * with radial fanlight mullions, gilded spandrel medallions, sculpted corbels & urn balusters.
 */
function buildPalladianWindowBay(
  mats: FillmoreMaterials,
  balusterGeo: THREE.LatheGeometry,
  corbelGeo: THREE.ExtrudeGeometry,
  index: number,
  width = 2.65,
  height = 5.4,
): THREE.Group {
  const bay = new THREE.Group();
  bay.name = `Static_Exterior_PalladianWindow_${index}`;

  const archRadius = width * 0.5;
  const rectH = height - archRadius;

  // Recessed dark arched interior backing + warm subtle interior glow behind glazing
  const backingShape = new THREE.Shape();
  backingShape.moveTo(-(width - 0.16) * 0.5, 0);
  backingShape.lineTo((width - 0.16) * 0.5, 0);
  backingShape.lineTo((width - 0.16) * 0.5, rectH);
  backingShape.absarc(0, rectH, archRadius - 0.06, 0, Math.PI, false);
  backingShape.closePath();

  const backingGeo = new THREE.ShapeGeometry(backingShape, 20);
  // Normalize arched ShapeGeometry UVs to [0..1] so the warm interior mezzanine chandelier & velvet drapes fit the full arch cleanly
  const bPos = backingGeo.attributes.position as THREE.BufferAttribute;
  const bUv = backingGeo.attributes.uv as THREE.BufferAttribute;
  const halfInnerW = (width - 0.16) * 0.5;
  const fullArchH = rectH + archRadius - 0.06;
  for (let i = 0; i < bPos.count; i++) {
    const u = (bPos.getX(i) + halfInnerW) / Math.max(0.1, halfInnerW * 2);
    const v = bPos.getY(i) / Math.max(0.1, fullArchH);
    bUv.setXY(i, THREE.MathUtils.clamp(u, 0, 1), THREE.MathUtils.clamp(v, 0, 1));
  }
  bUv.needsUpdate = true;

  const backingMesh = new THREE.Mesh(backingGeo, mats.palladianWindowInteriorMat);
  backingMesh.name = `Window_InteriorDepth_${index}`;
  backingMesh.position.set(0, 0, 0.0);
  bay.add(backingMesh);

  // Translucent dark-tinted reflective architectural glass pane
  const glassMesh = new THREE.Mesh(backingGeo, mats.windowGlass);
  glassMesh.name = `Window_Glass_${index}`;
  glassMesh.position.set(0, 0, 0.045);
  bay.add(glassMesh);

  // Bronze vertical & horizontal window mullions (all vertical mullions terminate cleanly at springline transom bar!)
  for (const mx of [-width * 0.24, 0, width * 0.24]) {
    addBox(bay, `Window_MullionV_${index}`, 0.068, rectH, 0.08, mats.bronzeFrame, mx, rectH * 0.5, 0.075);
  }
  for (const my of [1.15, 2.3, 3.45, rectH]) {
    addBox(bay, `Window_MullionH_${index}`, width - 0.12, 0.08, 0.08, mats.bronzeFrame, 0, my, 0.075);
  }

  // Semicircular radial fanlight spokes + inner concentric bronze fanlight ring
  const innerFanRing = new THREE.Mesh(
    new THREE.TorusGeometry(archRadius * 0.52, 0.032, 8, 18, Math.PI),
    mats.bronzeFrame,
  );
  innerFanRing.position.set(0, rectH, 0.075);
  bay.add(innerFanRing);

  for (let sp = 1; sp <= 5; sp++) {
    const ang = (sp / 6) * Math.PI;
    const spoke = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, archRadius - 0.1, 6),
      mats.bronzeFrame,
    );
    spoke.position.set(
      Math.cos(ang) * (archRadius * 0.48),
      rectH + Math.sin(ang) * (archRadius * 0.48),
      0.075,
    );
    spoke.rotation.z = ang - Math.PI * 0.5;
    bay.add(spoke);
  }

  // Semicircular molded terracotta arch surround + stepped outer hood mold
  const archShape = new THREE.Shape();
  archShape.absarc(0, 0, archRadius + 0.26, 0, Math.PI, false);
  archShape.absarc(0, 0, archRadius - 0.04, Math.PI, 0, true);
  archShape.closePath();

  const archGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: 20,
  });
  const archMesh = new THREE.Mesh(archGeo, mats.limestoneTrim);
  archMesh.name = `Window_ArchMolding_${index}`;
  archMesh.position.set(0, rectH, 0.0);
  archMesh.castShadow = true;
  archMesh.receiveShadow = true;
  bay.add(archMesh);

  // Sculpted keystone & gilded cartouche medallion at arch crown
  addBox(bay, `Window_Keystone_${index}`, 0.36, 0.62, 0.34, mats.limestoneTrim, 0, rectH + archRadius + 0.14, 0.15);
  addBox(bay, `Window_KeystoneCap_${index}`, 0.44, 0.12, 0.4, mats.limestoneTrim, 0, rectH + archRadius + 0.44, 0.16);
  const crownRosette = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.08, 12), mats.gildedGold);
  crownRosette.rotation.x = Math.PI * 0.5;
  crownRosette.position.set(0, rectH + archRadius + 0.12, 0.33);
  bay.add(crownRosette);

  // Gilded circular spandrel rosettes flanking the upper arch corners
  for (const side of [-1, 1]) {
    const spandrel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.1, 14), mats.limestoneTrim);
    spandrel.rotation.x = Math.PI * 0.5;
    spandrel.position.set(side * (archRadius + 0.04), rectH + archRadius + 0.02, 0.08);
    bay.add(spandrel);
    const spGold = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.06, 12), mats.gildedGold);
    spGold.rotation.x = Math.PI * 0.5;
    spGold.position.set(side * (archRadius + 0.04), rectH + archRadius + 0.02, 0.14);
    bay.add(spGold);
  }

  // Side jamb casings + impost molding blocks at arch springline
  for (const side of [-1, 1]) {
    addBox(bay, `Window_Jamb_${index}_${side > 0 ? 'L' : 'R'}`, 0.24, rectH, 0.26, mats.limestoneTrim, side * (archRadius + 0.11), rectH * 0.5, 0.09);
    addBox(bay, `Window_Impost_${index}_${side > 0 ? 'L' : 'R'}`, 0.36, 0.16, 0.34, mats.limestoneTrim, side * (archRadius + 0.11), rectH + 0.02, 0.12);
  }

  // Decorative stone Juliette balustrade balcony at window sill with sculpted urn balusters
  addBox(bay, `Window_BalconySill_${index}`, width + 0.58, 0.24, 0.66, mats.limestoneTrim, 0, -0.1, 0.3);
  addBox(bay, `Window_BalconyPlinth_${index}`, width + 0.44, 0.12, 0.22, mats.limestoneTrim, 0, 0.07, 0.48);
  addBox(bay, `Window_BalconyRail_${index}`, width + 0.48, 0.12, 0.22, mats.limestoneTrim, 0, 0.84, 0.48);

  // Corner balustrade pedestals
  for (const side of [-1, 1]) {
    addBox(bay, `Window_BalconyEndPier_${index}_${side}`, 0.24, 0.82, 0.24, mats.limestoneTrim, side * (width * 0.5 + 0.1), 0.42, 0.48);
  }

  const balusterCount = 7;
  for (let b = 0; b < balusterCount; b++) {
    const bx = -width * 0.42 + (b / (balusterCount - 1)) * width * 0.84;
    const bal = new THREE.Mesh(balusterGeo, mats.limestoneTrim);
    bal.name = `Window_Baluster_${index}_${b}`;
    bal.position.set(bx, 0.12, 0.48);
    bal.castShadow = true;
    bay.add(bal);
  }

  // Sculpted S-curve corbel brackets under balcony sill
  for (const side of [-1, 1]) {
    const corbel = new THREE.Mesh(corbelGeo, mats.limestoneTrim);
    corbel.name = `Window_Corbel_${index}_${side}`;
    corbel.position.set(side * (width * 0.44), -0.18, 0.06);
    corbel.castShadow = true;
    bay.add(corbel);
  }

  return bay;
}

/**
 * Builds the iconic cantilevered wrapping marquee canopy + illuminated "THE FILLMORE" rooftop crest,
 * coffered bulb soffit, side chase lights, and forged steel suspension tie-rods.
 */
function buildFillmoreMarquee(mats: FillmoreMaterials, acornGeo: THREE.LatheGeometry): THREE.Group {
  const mq = new THREE.Group();
  mq.name = 'Static_Exterior_MarqueeCanopy';

  const baseY = FILLMORE_DIMS.marqueeBottomY;
  const H = FILLMORE_DIMS.marqueeHeight;
  const projZ = FILLMORE_DIMS.marqueeProjectionZ;
  const frontW = 13.6;
  const rearW = 15.8;

  // Trapezoidal marquee body using ExtrudeGeometry for a crisp faceted Art-Deco silhouette
  const shape = new THREE.Shape();
  shape.moveTo(-rearW * 0.5, 0);
  shape.lineTo(rearW * 0.5, 0);
  shape.lineTo(frontW * 0.5, projZ);
  shape.lineTo(-frontW * 0.5, projZ);
  shape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: H,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  bodyGeo.rotateX(-Math.PI * 0.5);
  const bodyMesh = new THREE.Mesh(bodyGeo, mats.marqueeRedEnamel);
  bodyMesh.name = 'Marquee_MainBody';
  bodyMesh.position.set(0, baseY, 0);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  mq.add(bodyMesh);

  // Upper & lower stepped gilded ornate cornice moldings wrapping the marquee
  for (const [trimY, thickness, scaleXZ] of [
    [baseY + 0.02, 0.14, 1.028],
    [baseY + 0.16, 0.08, 1.016],
    [baseY + H - 0.06, 0.08, 1.018],
    [baseY + H + 0.06, 0.16, 1.032],
  ] as const) {
    const trimGeo = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: false,
    });
    trimGeo.rotateX(-Math.PI * 0.5);
    const trim = new THREE.Mesh(trimGeo, mats.gildedGold);
    trim.name = trimY > baseY + 0.5 ? 'Marquee_UpperGoldCornice' : 'Marquee_LowerGoldCornice';
    trim.position.set(0, trimY - thickness * 0.5, 0);
    trim.scale.set(scaleXZ, 1, scaleXZ + 0.008);
    mq.add(trim);
  }

  // Beveled gold corner pilasters capping the faceted marquee front angles
  for (const side of [-1, 1]) {
    const cornerPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, H + 0.22, 8), mats.gildedGold);
    cornerPillar.position.set(side * (frontW * 0.5 + 0.02), baseY + H * 0.5, projZ + 0.02);
    mq.add(cornerPillar);
  }

  // Front backlit readerboard panel (customizable live text!) + recessed bronze frame trim
  addBox(mq, 'Marquee_FrontBoardFrame', frontW - 0.34, H - 0.24, 0.1, mats.antiqueBrass, 0, baseY + H * 0.5, projZ + 0.04);
  const frontBoard = new THREE.Mesh(new THREE.PlaneGeometry(frontW - 0.58, H - 0.36), mats.marqueeBoardEmissive);
  frontBoard.name = 'LightFixture_Emissive_MarqueeFrontBoard';
  frontBoard.position.set(0, baseY + H * 0.5, projZ + 0.1);
  mq.add(frontBoard);

  // Angled Left & Right side readerboards
  const sideDx = (rearW - frontW) * 0.5;
  const sideLen = Math.hypot(sideDx, projZ) - 0.45;
  const sideAngle = Math.atan2(sideDx, projZ);
  for (const side of [-1, 1]) {
    const sideBoard = new THREE.Mesh(new THREE.PlaneGeometry(sideLen, H - 0.38), mats.marqueeBoardEmissive);
    sideBoard.name = side > 0 ? 'LightFixture_Emissive_MarqueeSideLeft' : 'LightFixture_Emissive_MarqueeSideRight';
    sideBoard.position.set(
      side * ((frontW + rearW) * 0.25 + 0.09),
      baseY + H * 0.5,
      projZ * 0.5,
    );
    sideBoard.rotation.y = side * (Math.PI * 0.5 - sideAngle);
    mq.add(sideBoard);
  }

  // Hero Illuminated Rooftop Beaux-Arts Crest ("THE FILLMORE") + scrolled side wings + acorn finials
  const crestY = baseY + H + 0.14;
  addBox(mq, 'Marquee_TopCrestHousing', 8.6, 1.15, 0.34, mats.marqueeRedEnamel, 0, crestY + 0.56, projZ - 0.14);
  addBox(mq, 'Marquee_TopCrestGoldPediment', 8.95, 0.16, 0.42, mats.gildedGold, 0, crestY + 1.18, projZ - 0.14);
  addBox(mq, 'Marquee_TopCrestCenterArch', 3.4, 0.32, 0.38, mats.gildedGold, 0, crestY + 1.38, projZ - 0.14);

  const crestFace = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 0.96), mats.marqueeCrestMat);
  crestFace.name = 'LightFixture_Emissive_MarqueeCrestSign';
  crestFace.position.set(0, crestY + 0.56, projZ + 0.04);
  mq.add(crestFace);

  // Flanking scrolled Beaux-Arts decorative wing brackets on marquee roof (proper CCW winding on BOTH sides, no negative scale!)
  for (const side of [-1, 1]) {
    const wingShape = new THREE.Shape();
    if (side > 0) {
      wingShape.moveTo(0, 0);
      wingShape.lineTo(2.1, 0);
      wingShape.quadraticCurveTo(1.75, 0.34, 1.25, 0.52);
      wingShape.quadraticCurveTo(0.65, 0.72, 0, 1.04);
      wingShape.closePath();
    } else {
      wingShape.moveTo(-2.1, 0);
      wingShape.lineTo(0, 0);
      wingShape.lineTo(0, 1.04);
      wingShape.quadraticCurveTo(-0.65, 0.72, -1.25, 0.52);
      wingShape.quadraticCurveTo(-1.75, 0.34, -2.1, 0);
      wingShape.closePath();
    }
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    const wing = new THREE.Mesh(wingGeo, mats.gildedGold);
    wing.name = `Marquee_CrestWing_${side > 0 ? 'L' : 'R'}`;
    wing.position.set(side * 4.3, crestY, projZ - 0.22);
    mq.add(wing);
  }

  // Sculpted LatheGeometry gilded acorn finials along the marquee crown
  for (const fx of [-6.05, -4.45, -2.2, 0, 2.2, 4.45, 6.05]) {
    const yOff = Math.abs(fx) < 4.5 ? (fx === 0 ? 1.54 : 1.24) : 0.14;
    const fin = new THREE.Mesh(acornGeo, mats.gildedGold);
    fin.name = `Marquee_AcornFinial_${fx.toFixed(1)}`;
    fin.position.set(fx, crestY + yOff, projZ - 0.14);
    mq.add(fin);
  }

  // Coffered bronze/gold soffit grid underneath the marquee
  for (let row = 0; row <= 4; row++) {
    const bz = 0.2 + row * 0.76;
    const rowW = THREE.MathUtils.lerp(rearW - 0.7, frontW - 0.6, bz / projZ);
    addBox(mq, `Marquee_SoffitRibZ_${row}`, rowW, 0.06, 0.08, mats.antiqueBrass, 0, baseY - 0.01, bz, false, false);
  }
  for (let col = -5; col <= 5; col++) {
    addBox(mq, `Marquee_SoffitRibX_${col + 5}`, 0.08, 0.06, projZ - 0.3, mats.antiqueBrass, col * 1.22, baseY - 0.01, projZ * 0.5, false, false);
  }

  // Structural forged steel tie-rods anchored from behind the marquee crest cleanly onto the Corinthian column faces
  const rodStartZ = projZ - 1.05;
  const rodEndZ = 0.6;
  const rodStartY = baseY + H + 0.04;
  const rodEndY = baseY + H + 2.75;
  const rodLen = Math.hypot(rodStartZ - rodEndZ, rodEndY - rodStartY);
  const rodPitch = Math.atan2(rodStartZ - rodEndZ, rodEndY - rodStartY);
  for (const rx of [-5.8, -2.0, 2.0, 5.8]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, rodLen, 8), mats.wroughtIron);
    rod.name = `Marquee_SuspensionRod_${rx > 0 ? 'L' : 'R'}`;
    rod.position.set(rx, (rodStartY + rodEndY) * 0.5, (rodStartZ + rodEndZ) * 0.5);
    rod.rotation.x = -rodPitch;
    mq.add(rod);

    // Forged steel clevis shoe bolted to marquee roof deck
    addBox(mq, `Marquee_RodClevis_${rx.toFixed(0)}`, 0.14, 0.12, 0.16, mats.wroughtIron, rx, rodStartY + 0.03, rodStartZ);

    // Forged steel turnbuckle sleeve mid-rod
    const turnbuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.42, 8), mats.antiqueBrass);
    turnbuckle.position.set(rx, (rodStartY + rodEndY) * 0.5, (rodStartZ + rodEndZ) * 0.5);
    turnbuckle.rotation.x = -rodPitch;
    mq.add(turnbuckle);

    // Sculpted gilded rosette collar anchored cleanly onto Corinthian pilaster face
    const anchorPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.1, 12), mats.antiqueBrass);
    anchorPlate.rotation.x = Math.PI * 0.5;
    anchorPlate.position.set(rx, rodEndY, rodEndZ);
    mq.add(anchorPlate);
  }

  // Instanced warm incandescent marquee bulbs (front chase + side chases + soffit ceiling grid)
  const bulbPositions: Array<[number, number, number]> = [];
  // Front top & bottom chase rows
  for (let i = 0; i <= 28; i++) {
    const bx = -frontW * 0.485 + (i / 28) * frontW * 0.97;
    bulbPositions.push([bx, baseY + 0.1, projZ + 0.13]);
    bulbPositions.push([bx, baseY + H - 0.1, projZ + 0.13]);
  }
  // Angled side top & bottom chase rows
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const bx = side * THREE.MathUtils.lerp(rearW * 0.5 + 0.06, frontW * 0.5 + 0.06, t);
      const bz = THREE.MathUtils.lerp(0.2, projZ - 0.1, t);
      bulbPositions.push([bx, baseY + 0.1, bz]);
      bulbPositions.push([bx, baseY + H - 0.1, bz]);
    }
  }
  // Warm soffit ceiling bulb grid underneath marquee (signature historic theater glow!)
  for (let row = 0; row < 4; row++) {
    const bz = 0.58 + row * 0.76;
    const rowW = THREE.MathUtils.lerp(rearW - 1.5, frontW - 1.3, bz / projZ);
    const count = 13;
    for (let c = 0; c < count; c++) {
      const bx = -rowW * 0.5 + (c / (count - 1)) * rowW;
      bulbPositions.push([bx, baseY - 0.055, bz]);
    }
  }

  const bulbGeo = new THREE.SphereGeometry(0.052, 8, 6);
  const bulbsInst = new THREE.InstancedMesh(bulbGeo, mats.warmBulbEmissive, bulbPositions.length);
  bulbsInst.name = 'LightFixture_Emissive_MarqueeBulbs';
  const dummy = new THREE.Object3D();
  bulbPositions.forEach(([x, y, z], idx) => {
    dummy.position.set(x, y, z);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    bulbsInst.setMatrixAt(idx, dummy.matrix);
  });
  bulbsInst.instanceMatrix.needsUpdate = true;
  bulbsInst.computeBoundingSphere();
  mq.add(bulbsInst);

  return mq;
}

/**
 * Builds the towering vertical "THE FILLMORE" blade sign projecting from the Woodward facade
 * with stepped Art-Deco channels, perimeter chase bulbs, ornate iron scroll brackets & spire.
 */
function buildVerticalBladeSign(mats: FillmoreMaterials): THREE.Group {
  const blade = new THREE.Group();
  blade.name = 'Static_Exterior_VerticalBladeSign';

  const botY = FILLMORE_DIMS.bladeBottomY;
  const topY = FILLMORE_DIMS.bladeTopY;
  const bladeH = topY - botY;
  const centerY = botY + bladeH * 0.5;
  const projZ = FILLMORE_DIMS.bladeProjectionZ;

  // Main double-sided enameled steel sign box + stepped inner shadow channel
  addBox(blade, 'BladeSign_SteelChassis', 0.44, bladeH, 1.52, mats.marqueeRedEnamel, 0, centerY, projZ);
  addBox(blade, 'BladeSign_RearEdgeSpine', 0.52, bladeH + 0.14, 0.14, mats.gildedGold, 0, centerY, projZ - 0.78);
  addBox(blade, 'BladeSign_FrontNoseTrim', 0.52, bladeH + 0.18, 0.16, mats.gildedGold, 0, centerY, projZ + 0.78);

  // Decorative stepped bottom pendant cap
  addBox(blade, 'BladeSign_BottomCap1', 0.58, 0.24, 1.66, mats.gildedGold, 0, botY - 0.12, projZ);
  addBox(blade, 'BladeSign_BottomCap2', 0.38, 0.24, 1.24, mats.marqueeRedEnamel, 0, botY - 0.34, projZ);
  const botFinial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 8), mats.gildedGold);
  botFinial.rotation.x = Math.PI;
  botFinial.position.set(0, botY - 0.64, projZ);
  blade.add(botFinial);

  // Ornate multi-tiered Art-Deco crown cap & LatheGeometry spire
  addBox(blade, 'BladeSign_TopCrownBase1', 0.62, 0.3, 1.76, mats.gildedGold, 0, topY + 0.15, projZ);
  addBox(blade, 'BladeSign_TopCrownBase2', 0.48, 0.42, 1.38, mats.marqueeRedEnamel, 0, topY + 0.5, projZ);
  addBox(blade, 'BladeSign_TopCrownCap', 0.54, 0.14, 1.48, mats.gildedGold, 0, topY + 0.74, projZ);

  const spirePts = [
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.22, 0.22),
    new THREE.Vector2(0.26, 0.32),
    new THREE.Vector2(0.14, 0.58),
    new THREE.Vector2(0.17, 0.7),
    new THREE.Vector2(0.06, 1.2),
    new THREE.Vector2(0.0, 1.65),
  ];
  const spire = new THREE.Mesh(new THREE.LatheGeometry(spirePts, 12), mats.gildedGold);
  spire.name = 'BladeSign_CrownFinial';
  spire.position.set(0, topY + 0.8, projZ);
  blade.add(spire);

  // Glowing side faces showing vertical "THE FILLMORE" artwork on BOTH sides (+X and -X)
  const faceGeo = new THREE.PlaneGeometry(1.36, bladeH - 0.34);
  const leftFace = new THREE.Mesh(faceGeo, mats.bladeSignEmissive);
  leftFace.name = 'LightFixture_Emissive_BladeFaceLeft';
  leftFace.position.set(0.23, centerY, projZ);
  leftFace.rotation.y = Math.PI * 0.5;
  blade.add(leftFace);

  const rightFace = new THREE.Mesh(faceGeo, mats.bladeSignEmissive);
  rightFace.name = 'LightFixture_Emissive_BladeFaceRight';
  rightFace.position.set(-0.23, centerY, projZ);
  rightFace.rotation.y = -Math.PI * 0.5;
  blade.add(rightFace);

  // Full perimeter chase bulbs (front nose + left/right vertical border chases)
  const bulbPts: Array<[number, number, number]> = [];
  const noseCount = 28;
  for (let i = 0; i < noseCount; i++) {
    const by = botY + 0.22 + (i / (noseCount - 1)) * (bladeH - 0.44);
    bulbPts.push([0, by, projZ + 0.88]);
    if (i % 2 === 0) {
      bulbPts.push([0.27, by, projZ + 0.72]);
      bulbPts.push([-0.27, by, projZ + 0.72]);
      bulbPts.push([0.27, by, projZ - 0.72]);
      bulbPts.push([-0.27, by, projZ - 0.72]);
    }
  }
  const noseBulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.048, 8, 6), mats.warmBulbEmissive, bulbPts.length);
  noseBulbs.name = 'LightFixture_Emissive_BladeNoseBulbs';
  const dummy = new THREE.Object3D();
  bulbPts.forEach(([x, y, z], i) => {
    dummy.position.set(x, y, z);
    dummy.updateMatrix();
    noseBulbs.setMatrixAt(i, dummy.matrix);
  });
  noseBulbs.instanceMatrix.needsUpdate = true;
  noseBulbs.computeBoundingSphere();
  blade.add(noseBulbs);

  // Structural wall mounting struts + ornamental curved wrought-iron scroll brackets
  for (const sy of [botY + 1.4, centerY, topY - 2.05]) {
    const span = projZ - 0.75;
    addBox(blade, `BladeSign_WallStrut_${sy.toFixed(0)}`, 0.2, 0.22, span, mats.wroughtIron, 0, sy, span * 0.5);
    addBox(blade, `BladeSign_WallPlate_${sy.toFixed(0)}`, 0.74, 0.62, 0.08, mats.wroughtIron, 0, sy, 0.04);

    // Curved diagonal iron scroll brace underneath strut
    const scrollCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, sy - 0.72, 0.06),
      new THREE.Vector3(0, sy - 0.44, span * 0.48),
      new THREE.Vector3(0, sy - 0.08, span * 0.92),
    ]);
    const scrollMesh = new THREE.Mesh(new THREE.TubeGeometry(scrollCurve, 12, 0.042, 6, false), mats.wroughtIron);
    blade.add(scrollMesh);
  }

  return blade;
}

/**
 * Builds the recessed ground-floor Ticket Vestibule, hero octagonal brass & marble Box Office kiosk,
 * triple pairs of stained-glass transom doors, hanging vestibule lanterns, and velvet-rope stanchions.
 */
function buildGroundEntryVestibule(mats: FillmoreMaterials): THREE.Group {
  const vest = new THREE.Group();
  vest.name = 'Static_Exterior_EntryVestibule';

  const frontZ = FILLMORE_DIMS.frontFacadeZ;
  const backZ = FILLMORE_DIMS.vestibuleBackZ;
  const vestDepth = frontZ - backZ;

  // Continuous inlaid terrazzo entrance apron extending cleanly under marquee to frontZ + 2.75 (grounds medallion & stanchions!)
  const apronFrontZ = frontZ + 2.75;
  const apronDepth = apronFrontZ - backZ;
  const apronTopY = 0.04;
  addBox(vest, 'Vestibule_TerrazzoFloor', 14.4, 0.08, apronDepth, mats.lobbyTerrazzo, 0, apronTopY - 0.04, (apronFrontZ + backZ) * 0.5, false, true);
  addBox(vest, 'Vestibule_BrassThreshold', 14.44, 0.036, 0.16, mats.antiqueBrass, 0, apronTopY - 0.015, apronFrontZ - 0.06, false, true);

  const medallion = new THREE.Mesh(new THREE.CircleGeometry(1.18, 28), mats.terrazzoMedallionMat);
  medallion.name = 'Vestibule_TerrazzoStarMedallion';
  medallion.rotation.x = -Math.PI * 0.5;
  medallion.position.set(0, apronTopY + 0.005, frontZ + 1.45);
  medallion.receiveShadow = true;
  vest.add(medallion);
  const medBrassRing = new THREE.Mesh(new THREE.TorusGeometry(1.19, 0.022, 6, 28), mats.antiqueBrass);
  medBrassRing.rotation.x = Math.PI * 0.5;
  medBrassRing.position.set(0, apronTopY + 0.006, frontZ + 1.45);
  vest.add(medBrassRing);

  // Coffered vestibule ceiling soffit + 3 hanging antique brass lanterns
  addBox(vest, 'Vestibule_OrnateCeiling', 14.4, 0.24, vestDepth, mats.ornatePlaster, 0, FILLMORE_DIMS.marqueeBottomY - 0.1, (frontZ + backZ) * 0.5);
  for (const lx of [-4.4, 0, 4.4]) {
    const lantern = new THREE.Group();
    lantern.name = `Vestibule_BrassLantern_${lx}`;
    lantern.position.set(lx, FILLMORE_DIMS.marqueeBottomY - 0.22, (frontZ + backZ) * 0.5 - 0.15);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.45, 6), mats.antiqueBrass);
    chain.position.y = -0.22;
    lantern.add(chain);
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 6), mats.antiqueBrass);
    hood.position.y = -0.48;
    lantern.add(hood);
    const lampGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.34, 6), mats.sconceGlowEmissive);
    lampGlass.position.y = -0.74;
    lantern.add(lampGlass);
    const bottomCap = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.14, 6), mats.antiqueBrass);
    bottomCap.rotation.x = Math.PI;
    bottomCap.position.y = -0.96;
    lantern.add(bottomCap);
    vest.add(lantern);
  }

  // Recessed side flanking walls of vestibule with illuminated poster display boxes
  const posterMats = [mats.posterMatA, mats.posterMatB, mats.posterMatC];
  for (const side of [-1, 1]) {
    addBox(
      vest,
      `Vestibule_SideWall_${side > 0 ? 'L' : 'R'}`,
      0.32,
      FILLMORE_DIMS.marqueeBottomY,
      vestDepth,
      mats.darkMarble,
      side * 7.1,
      FILLMORE_DIMS.marqueeBottomY * 0.5,
      (frontZ + backZ) * 0.5,
    );
    // Framed illuminated concert poster inside vestibule
    addBox(
      vest,
      `Vestibule_PosterFrame_${side > 0 ? 'L' : 'R'}`,
      0.12,
      1.78,
      1.2,
      mats.antiqueBrass,
      side * 6.89,
      1.95,
      (frontZ + backZ) * 0.5,
    );
    const pPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.56), posterMats[side > 0 ? 0 : 1]);
    pPlane.name = `Vestibule_PosterArt_${side > 0 ? 'L' : 'R'}`;
    pPlane.position.set(side * 6.82, 1.95, (frontZ + backZ) * 0.5);
    pPlane.rotation.y = side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
    vest.add(pPlane);
  }

  // Hero Historic Octagonal Brass & Glass Ticket Box Office Kiosk grounded flush on terrazzo apron
  const boxOffice = new THREE.Group();
  boxOffice.name = 'Static_Exterior_TicketBoxOffice';
  boxOffice.position.set(0, apronTopY, frontZ - 0.85);

  // Soft contact AO circle beneath box office
  const boxAo = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), mats.aoCircleMat);
  boxAo.rotation.x = -Math.PI * 0.5;
  boxAo.position.y = 0.015;
  boxOffice.add(boxAo);

  // Stepped dark marble octagonal plinth & pedestal base with brass trim bands
  const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.18, 0.16, 8), mats.darkMarble);
  basePlinth.position.y = 0.08;
  boxOffice.add(basePlinth);
  const baseCyl = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.06, 0.94, 8), mats.darkMarble);
  baseCyl.name = 'BoxOffice_MarblePedestal';
  baseCyl.position.y = 0.62;
  baseCyl.castShadow = true;
  baseCyl.receiveShadow = true;
  boxOffice.add(baseCyl);
  // Decorative gilded brass waist molding
  const brassBand = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 0.06, 8), mats.antiqueBrass);
  brassBand.position.y = 0.22;
  boxOffice.add(brassBand);

  // Brass counter ledge + recessed deal tray shelf
  const ledge = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.08, 0.09, 8), mats.antiqueBrass);
  ledge.name = 'BoxOffice_BrassCounter';
  ledge.position.y = 1.12;
  boxOffice.add(ledge);

  // Interior mahogany ticket desk, vintage brass ticket dispenser, green banker's desk lamp & attendant stool
  const innerDesk = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.08, 8), mats.mahoganyWood);
  innerDesk.position.y = 1.02;
  boxOffice.add(innerDesk);
  // Vintage 3-slot brass ticket machine on right side of desk
  addBox(boxOffice, 'BoxOffice_TicketMachine', 0.28, 0.16, 0.22, mats.antiqueBrass, 0.24, 1.14, 0.22, false, false);
  addBox(boxOffice, 'BoxOffice_TicketSlots', 0.24, 0.03, 0.12, mats.chromeHardware, 0.24, 1.23, 0.24, false, false);
  // Classic emerald-green glass banker's lamp on left side of desk
  const bLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.04, 10), mats.antiqueBrass);
  bLampBase.position.set(-0.28, 1.08, 0.14);
  boxOffice.add(bLampBase);
  const bLampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.22, 8), mats.antiqueBrass);
  bLampStem.position.set(-0.28, 1.19, 0.14);
  boxOffice.add(bLampStem);
  const bLampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.18, 10, 1, false, 0, Math.PI), mats.bankerLampGreenMat);
  bLampShade.rotation.z = Math.PI * 0.5;
  bLampShade.position.set(-0.28, 1.3, 0.16);
  boxOffice.add(bLampShade);
  const stoolSeat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 12), mats.crimsonVelvet);
  stoolSeat.position.set(0, 0.78, -0.22);
  boxOffice.add(stoolSeat);
  const stoolLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.76, 8), mats.wroughtIron);
  stoolLeg.position.set(0, 0.39, -0.22);
  boxOffice.add(stoolLeg);

  // Octagonal glass enclosure + 8 fluted brass corner mullions + 3 circular ticket speaking grilles
  const glassCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 1.48, 8, 1, true), mats.windowGlass);
  glassCyl.name = 'BoxOffice_Glazing';
  glassCyl.position.y = 1.9;
  boxOffice.add(glassCyl);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.56, 8), mats.antiqueBrass);
    post.name = `BoxOffice_Mullion_${i + 1}`;
    post.position.set(Math.cos(a) * 0.97, 1.9, Math.sin(a) * 0.97);
    boxOffice.add(post);
  }

  // Three circular brass ticket speaking grilles on front & front-angled facets
  for (const faceAng of [Math.PI * 0.5, Math.PI * 0.25, Math.PI * 0.75]) {
    const grilleGrp = new THREE.Group();
    grilleGrp.position.set(Math.cos(faceAng) * 0.91, 1.72, Math.sin(faceAng) * 0.91);
    grilleGrp.rotation.y = Math.PI * 0.5 - faceAng;
    const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 8, 18), mats.gildedGold);
    grilleGrp.add(ringOuter);
    const ringInner = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 8, 14), mats.gildedGold);
    grilleGrp.add(ringInner);
    for (let sp = 0; sp < 4; sp++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.014, 0.014), mats.antiqueBrass);
      bar.rotation.z = (sp / 4) * Math.PI;
      grilleGrp.add(bar);
    }
    // Deal slot cutout trim right below speaking grille
    addBox(grilleGrp, 'BoxOffice_DealTray', 0.3, 0.04, 0.14, mats.gildedGold, 0, -0.54, 0.08, false, false);
    boxOffice.add(grilleGrp);
  }

  // LatheGeometry sculpted ribbed brass cupola dome crown + finial spire
  const domePts = [
    new THREE.Vector2(1.16, 0.0),
    new THREE.Vector2(1.14, 0.12),
    new THREE.Vector2(1.02, 0.18),
    new THREE.Vector2(0.88, 0.34),
    new THREE.Vector2(0.62, 0.52),
    new THREE.Vector2(0.32, 0.64),
    new THREE.Vector2(0.14, 0.72),
    new THREE.Vector2(0.06, 0.86),
    new THREE.Vector2(0.0, 0.98),
  ];
  const crown = new THREE.Mesh(new THREE.LatheGeometry(domePts, 8), mats.antiqueBrass);
  crown.name = 'BoxOffice_CrownCap';
  crown.position.y = 2.66;
  boxOffice.add(crown);

  // Illuminated crimson & gold "BOX OFFICE" sign plaque set neatly under front brass cupola edge
  addBox(boxOffice, 'BoxOffice_SignFrame', 0.72, 0.22, 0.08, mats.gildedGold, 0, 2.52, 0.96, false, false);
  const boSign = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.17), mats.boxOfficeSignMat);
  boSign.name = 'LightFixture_Emissive_BoxOfficeSign';
  boSign.position.set(0, 2.52, 1.005);
  boxOffice.add(boSign);

  const boxBulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), mats.warmBulbEmissive);
  boxBulb.name = 'LightFixture_Emissive_BoxOfficeLamp';
  boxBulb.position.y = 2.42;
  boxOffice.add(boxBulb);
  vest.add(boxOffice);

  // Velvet-rope brass stanchions grounded cleanly on the terrazzo entrance apron under the marquee
  for (const side of [-1, 1]) {
    const stanchionXs = [side * 2.2, side * 4.4];
    stanchionXs.forEach((sx, idx) => {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.05, 12), mats.antiqueBrass);
      base.position.set(sx, apronTopY + 0.025, frontZ + 1.45);
      vest.add(base);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.88, 8), mats.antiqueBrass);
      pole.position.set(sx, apronTopY + 0.47, frontZ + 1.45);
      vest.add(pole);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), mats.gildedGold);
      ball.position.set(sx, apronTopY + 0.93, frontZ + 1.45);
      vest.add(ball);
      if (idx === 0) {
        const ropeCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(stanchionXs[0], apronTopY + 0.83, frontZ + 1.45),
          new THREE.Vector3((stanchionXs[0] + stanchionXs[1]) * 0.5, apronTopY + 0.57, frontZ + 1.45),
          new THREE.Vector3(stanchionXs[1], apronTopY + 0.83, frontZ + 1.45),
        ]);
        const rope = new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 12, 0.024, 8, false), mats.crimsonVelvet);
        vest.add(rope);
      }
    });
  }

  // Triple Pairs of Mahogany, Brass-Grilled & Stained-Glass Entry Doors along back of vestibule
  const doorGroup = new THREE.Group();
  doorGroup.name = 'Dynamic_Doors_MainEntrance';
  const doorCenters = [-4.4, 0, 4.4];
  doorCenters.forEach((cx, idx) => {
    // Ornate bronze portal surround & pediment molding
    addBox(doorGroup, `EntryPortal_Header_${idx + 1}`, 2.58, 0.34, 0.38, mats.bronzeFrame, cx, 2.82, backZ);
    addBox(doorGroup, `EntryPortal_GoldTrim_${idx + 1}`, 2.66, 0.08, 0.42, mats.gildedGold, cx, 3.01, backZ);

    // Backlit 1925 Leaded Stained-Glass Transom above doors + bronze mullions
    const transom = new THREE.Mesh(new THREE.PlaneGeometry(2.28, 0.78), mats.stainedGlassMat);
    transom.name = `EntryPortal_Transom_${idx + 1}`;
    transom.position.set(cx, 3.45, backZ + 0.03);
    doorGroup.add(transom);
    addBox(doorGroup, `EntryPortal_TransomFrame_${idx + 1}`, 2.42, 0.08, 0.16, mats.bronzeFrame, cx, 3.86, backZ);
    for (const mx of [-0.76, 0, 0.76]) {
      addBox(doorGroup, `EntryPortal_TransomMul_${idx + 1}_${mx}`, 0.06, 0.8, 0.12, mats.bronzeFrame, cx + mx, 3.45, backZ + 0.02);
    }

    for (const side of [-1, 1]) {
      // Door leaf (mahogany + glass vision panel + decorative brass grille + kickplate + push bar)
      const leafX = cx + side * 0.56;
      addBox(doorGroup, `EntryDoor_Leaf_${idx + 1}_${side > 0 ? 'L' : 'R'}`, 1.06, 2.54, 0.09, mats.mahoganyWood, leafX, 1.37, backZ);
      addBox(doorGroup, `EntryDoor_Glass_${idx + 1}_${side > 0 ? 'L' : 'R'}`, 0.68, 1.38, 0.11, mats.windowGlass, leafX, 1.66, backZ, false, false);
      // Decorative brass diamond grille inside door glazing
      addBox(doorGroup, `EntryDoor_BrassGrilleV_${idx + 1}_${side}`, 0.025, 1.34, 0.125, mats.antiqueBrass, leafX, 1.66, backZ, false, false);
      addBox(doorGroup, `EntryDoor_BrassGrilleH_${idx + 1}_${side}`, 0.64, 0.025, 0.125, mats.antiqueBrass, leafX, 1.66, backZ, false, false);
      // Lower polished brass kickplate & tubular push bar
      addBox(doorGroup, `EntryDoor_Kickplate_${idx + 1}_${side}`, 0.96, 0.28, 0.105, mats.antiqueBrass, leafX, 0.24, backZ, false, false);
      addBox(doorGroup, `EntryDoor_PushBar_${idx + 1}_${side > 0 ? 'L' : 'R'}`, 0.76, 0.055, 0.18, mats.antiqueBrass, leafX, 1.08, backZ + 0.06);
    }
  });

  // Solid marble piers separating the 3 door bays with brass base plinths, vertical reveal strips & bronze wall plaques
  for (const px of [-6.3, -2.2, 2.2, 6.3]) {
    addBox(vest, `Vestibule_DoorPier_${px.toFixed(1)}`, 1.25, FILLMORE_DIMS.marqueeBottomY, 0.44, mats.darkMarble, px, FILLMORE_DIMS.marqueeBottomY * 0.5, backZ);
    addBox(vest, `Vestibule_PierBase_${px.toFixed(1)}`, 1.34, 0.26, 0.52, mats.antiqueBrass, px, 0.23, backZ);
    addBox(vest, `Vestibule_PierTrimL_${px.toFixed(1)}`, 0.04, 3.6, 0.04, mats.antiqueBrass, px - 0.56, 2.15, backZ + 0.23, false, false);
    addBox(vest, `Vestibule_PierTrimR_${px.toFixed(1)}`, 0.04, 3.6, 0.04, mats.antiqueBrass, px + 0.56, 2.15, backZ + 0.23, false, false);
    addBox(vest, `Vestibule_PierPlaque_${px.toFixed(1)}`, 0.56, 0.72, 0.05, mats.antiqueBrass, px, 2.0, backZ + 0.23, false, false);
    addBox(vest, `Vestibule_PierPlaqueInset_${px.toFixed(1)}`, 0.46, 0.62, 0.06, mats.bronzeFrame, px, 2.0, backZ + 0.235, false, false);
  }
  vest.add(doorGroup);

  // Outer Street-Front Display Windows & Framed Concert Poster Shadowboxes seated cleanly between vestibule (±7.26) & corner piers (±10.06)
  for (const side of [-1, 1]) {
    const outerX = side * 8.66;
    const bayW = 2.76;
    // Lower dark marble wainscot + brass dado molding
    addBox(vest, `Storefront_Wainscot_${side > 0 ? 'L' : 'R'}`, bayW, 1.05, 0.48, mats.darkMarble, outerX, 0.525, frontZ);
    addBox(vest, `Storefront_Dado_${side > 0 ? 'L' : 'R'}`, bayW + 0.06, 0.09, 0.54, mats.antiqueBrass, outerX, 1.07, frontZ);
    // Storefront bronze frame & shadowbox surround + "2115 WOODWARD AVE" bronze address transom plaque
    addBox(vest, `Storefront_Frame_${side > 0 ? 'L' : 'R'}`, bayW - 0.08, 3.1, 0.36, mats.bronzeFrame, outerX, 2.6, frontZ - 0.04);
    addBox(vest, `Storefront_CrestRail_${side > 0 ? 'L' : 'R'}`, bayW + 0.04, 0.14, 0.44, mats.gildedGold, outerX, 4.12, frontZ + 0.04);
    addBox(vest, `Storefront_AddressBacking_${side > 0 ? 'L' : 'R'}`, 2.36, 0.46, 0.1, mats.bronzeFrame, outerX, 3.82, frontZ + 0.14);
    const addrPlaque = new THREE.Mesh(new THREE.PlaneGeometry(2.22, 0.38), mats.addressPlaqueMat);
    addrPlaque.name = `Storefront_AddressPlaque_${side > 0 ? 'L' : 'R'}`;
    addrPlaque.position.set(outerX, 3.82, frontZ + 0.2);
    vest.add(addrPlaque);
    // Two backlit concert poster display cases per side cleanly clear of corner piers
    for (const offset of [-0.64, 0.64]) {
      addBox(vest, `Exterior_PosterCase_${side}_${offset > 0 ? 1 : 2}`, 1.08, 1.98, 0.14, mats.antiqueBrass, outerX + offset, 2.28, frontZ + 0.16);
      addBox(vest, `Exterior_PosterHood_${side}_${offset > 0 ? 1 : 2}`, 0.88, 0.08, 0.22, mats.gildedGold, outerX + offset, 3.3, frontZ + 0.22);
      const artMat = posterMats[(side > 0 ? 1 : 0) + (offset > 0 ? 1 : 0)];
      const art = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 1.78), artMat);
      art.name = `Exterior_PosterArt_${side}_${offset > 0 ? 1 : 2}`;
      art.position.set(outerX + offset, 2.28, frontZ + 0.24);
      vest.add(art);
    }
  }

  return vest;
}

/**
 * Builds an authentic Detroit wrought-iron open-slat alley fire escape with angle brackets,
 * picket railings, open stair treads & stringers, and alley exit doors.
 */
function buildAlleyFireEscape(mats: FillmoreMaterials, wallOuterX: number): THREE.Group {
  const fe = new THREE.Group();
  fe.name = 'Static_Exterior_AlleyFireEscape';

  const balconyZs = 3.2;
  const deckW = 1.24;
  const deckLen = 4.4;
  const centerX = wallOuterX + deckW * 0.5;

  for (const fy of [4.8, 9.4]) {
    // Perimeter steel channel frame of balcony
    addBox(fe, `FireEscape_EdgeFront_${fy}`, 0.08, 0.14, deckLen, mats.wroughtIron, wallOuterX + deckW, fy, balconyZs);
    addBox(fe, `FireEscape_EdgeRear_${fy}`, 0.08, 0.14, deckLen, mats.wroughtIron, wallOuterX + 0.04, fy, balconyZs);
    for (const endSide of [-1, 1]) {
      addBox(fe, `FireEscape_EdgeEnd_${fy}_${endSide}`, deckW, 0.14, 0.08, mats.wroughtIron, centerX, fy, balconyZs + endSide * (deckLen * 0.5));
    }

    // Open-slat iron grating bars along balcony floor
    for (let s = 0; s < 15; s++) {
      const sz = balconyZs - deckLen * 0.46 + (s / 14) * (deckLen * 0.92);
      addBox(fe, `FireEscape_Grate_${fy}_${s}`, deckW - 0.1, 0.035, 0.06, mats.wroughtIron, centerX, fy + 0.02, sz, false, true);
    }

    // Diagonal structural steel angle-iron wall brackets beneath balcony
    for (const bz of [balconyZs - 1.75, balconyZs, balconyZs + 1.75]) {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.48, 0.08), mats.wroughtIron);
      brace.position.set(centerX - 0.04, fy - 0.56, bz);
      brace.rotation.z = 0.72;
      fe.add(brace);
    }

    // Open vertical picket railing balustrade (front + both ends)
    addBox(fe, `FireEscape_TopRail_${fy}`, 0.06, 0.06, deckLen, mats.wroughtIron, wallOuterX + deckW, fy + 1.04, balconyZs);
    addBox(fe, `FireEscape_MidRail_${fy}`, 0.04, 0.04, deckLen, mats.wroughtIron, wallOuterX + deckW, fy + 0.52, balconyZs);
    for (let p = 0; p <= 16; p++) {
      const pz = balconyZs - deckLen * 0.5 + (p / 16) * deckLen;
      addBox(fe, `FireEscape_Picket_${fy}_${p}`, 0.03, 1.02, 0.03, mats.wroughtIron, wallOuterX + deckW, fy + 0.52, pz, false, false);
    }
    for (const endSide of [-1, 1]) {
      const ez = balconyZs + endSide * (deckLen * 0.5);
      addBox(fe, `FireEscape_EndTopRail_${fy}_${endSide}`, deckW, 0.06, 0.06, mats.wroughtIron, centerX, fy + 1.04, ez);
      for (let ep = 1; ep <= 4; ep++) {
        addBox(fe, `FireEscape_EndPicket_${fy}_${endSide}_${ep}`, 0.03, 1.02, 0.03, mats.wroughtIron, wallOuterX + (ep / 5) * deckW, fy + 0.52, ez, false, false);
      }
    }

    // Steel alley fire-exit double door set into brick wall at landing + caged wall sconce
    addBox(fe, `FireEscape_ExitDoor_${fy}`, 0.14, 2.24, 1.48, mats.wroughtIron, wallOuterX + 0.02, fy + 1.14, balconyZs + 0.9);
    const alleyBulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), mats.sconceGlowEmissive);
    alleyBulb.position.set(wallOuterX + 0.14, fy + 2.48, balconyZs + 0.9);
    fe.add(alleyBulb);
  }

  // Open-tread diagonal iron stair flight connecting upper (9.4m) & lower (4.8m) balconies
  const rise = 9.4 - 4.8;
  const run = 3.2;
  const stairLen = Math.hypot(rise, run);
  const stairPitch = Math.atan2(rise, run);
  const stairX = wallOuterX + deckW * 0.64;

  // Dual steel stair stringers + sloped handrail
  for (const sxOff of [-0.34, 0.34]) {
    const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, stairLen), mats.wroughtIron);
    stringer.position.set(stairX + sxOff, 4.8 + rise * 0.5, balconyZs - 0.2);
    stringer.rotation.x = stairPitch;
    fe.add(stringer);
  }
  const handrail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, stairLen, 6), mats.wroughtIron);
  handrail.position.set(stairX + 0.34, 4.8 + rise * 0.5 + 0.92, balconyZs - 0.2);
  handrail.rotation.x = Math.PI * 0.5 - stairPitch;
  fe.add(handrail);

  // 14 individual open steel stair treads
  const treadCount = 14;
  for (let t = 0; t < treadCount; t++) {
    const frac = (t + 0.5) / treadCount;
    const ty = 4.8 + frac * rise;
    const tz = balconyZs - 0.2 + (0.5 - frac) * run;
    addBox(fe, `FireEscape_Tread_${t}`, 0.66, 0.035, 0.22, mats.wroughtIron, stairX, ty, tz, false, true);
  }

  // Lower counterweighted drop-ladder hanging from lower balcony toward alley
  for (const sideZ of [-0.22, 0.22]) {
    addBox(fe, `FireEscape_DropLadderRail_${sideZ}`, 0.04, 3.4, 0.04, mats.wroughtIron, wallOuterX + deckW + 0.06, 3.1, balconyZs - 1.45 + sideZ);
  }
  for (let r = 0; r < 10; r++) {
    addBox(fe, `FireEscape_DropLadderRung_${r}`, 0.03, 0.03, 0.44, mats.wroughtIron, wallOuterX + deckW + 0.06, 1.6 + r * 0.32, balconyZs - 1.45, false, false);
  }

  return fe;
}

/**
 * Builds an ornate historic Detroit Woodward Ave fluted cast-iron twin-globe boulevard streetlamp.
 */
function buildDetroitBoulevardLamp(
  mats: FillmoreMaterials,
  globeGeo: THREE.LatheGeometry,
  name: string,
): THREE.Group {
  const lamp = new THREE.Group();
  lamp.name = name;

  // Stepped octagonal cast-iron pedestal base (LatheGeometry)
  const basePts = [
    new THREE.Vector2(0.32, 0.0),
    new THREE.Vector2(0.32, 0.14),
    new THREE.Vector2(0.26, 0.22),
    new THREE.Vector2(0.24, 0.72),
    new THREE.Vector2(0.28, 0.8),
    new THREE.Vector2(0.18, 0.96),
    new THREE.Vector2(0.13, 1.14),
  ];
  const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(basePts, 8), mats.wroughtIron);
  baseMesh.castShadow = true;
  lamp.add(baseMesh);

  // Tapered fluted column shaft + decorative brass capital collar
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.12, 3.55, 12), mats.wroughtIron);
  pole.position.y = 2.9;
  pole.castShadow = true;
  lamp.add(pole);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.22, 10), mats.antiqueBrass);
  collar.position.y = 4.66;
  lamp.add(collar);

  // Center finial spire
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.42, 8), mats.antiqueBrass);
  tip.position.y = 5.0;
  lamp.add(tip);

  // Twin graceful S-curve scrolled iron arms + milk-glass acorn globes
  for (const side of [-1, 1]) {
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 4.35, 0),
      new THREE.Vector3(side * 0.26, 4.42, 0),
      new THREE.Vector3(side * 0.56, 4.68, 0),
      new THREE.Vector3(side * 0.72, 4.58, 0),
    ]);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 12, 0.032, 8, false), mats.wroughtIron);
    lamp.add(arm);

    // Ornamental scroll curl under arm
    const scrollCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 4.02, 0),
      new THREE.Vector3(side * 0.24, 4.18, 0),
      new THREE.Vector3(side * 0.46, 4.46, 0),
    ]);
    const scroll = new THREE.Mesh(new THREE.TubeGeometry(scrollCurve, 10, 0.018, 6, false), mats.antiqueBrass);
    lamp.add(scroll);

    // Globe fitter cup + warm milk-glass acorn globe
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.06, 0.12, 10), mats.antiqueBrass);
    cup.position.set(side * 0.72, 4.56, 0);
    lamp.add(cup);

    const globe = new THREE.Mesh(globeGeo, mats.milkGlassGlobeMat);
    globe.position.set(side * 0.72, 4.6, 0);
    lamp.add(globe);
  }

  return lamp;
}

/**
 * Builds the complete exterior architecture of The Fillmore Detroit (Woodward Ave facade,
 * side brick elevations, stagehouse fly tower, roof & parapet, and grounded street apron).
 */
export function buildFillmoreExterior(mats: FillmoreMaterials): ExteriorHandles {
  const exteriorRoot = new THREE.Group();
  exteriorRoot.name = 'Static_Exterior_FillmoreShell';

  const W = FILLMORE_DIMS.width;
  const halfW = FILLMORE_DIMS.halfWidth;
  const frontZ = FILLMORE_DIMS.frontFacadeZ;
  const rearZ = FILLMORE_DIMS.rearWallZ;
  const wallT = FILLMORE_DIMS.wallThickness;
  const parapetY = FILLMORE_DIMS.facadeParapetY;
  const stageRoofY = FILLMORE_DIMS.stagehouseRoofY;

  const balusterGeo = createStoneBalusterGeo();
  const urnGeo = createStoneUrnGeo();
  const acornGeo = createAcornFinialGeo();
  const globeGeo = createAcornGlobeGeo();
  const corbelGeo = createCorbelGeo();

  // ===================== 1. FRONT WOODWARD AVE TERRA COTTA FACADE =====================
  const facadeGroup = new THREE.Group();
  facadeGroup.name = 'Static_Exterior_WoodwardFacade';

  // Left & right massive corner rusticated piers terminating cleanly beneath upper belt course & attic frieze (zero frieze z-fighting!)
  const cornerPierH = 14.12;
  for (const side of [-1, 1]) {
    addBox(facadeGroup, `Facade_CornerPier_${side > 0 ? 'L' : 'R'}`, 1.85, cornerPierH, 0.92, mats.terraCotta, side * (halfW - 0.92), cornerPierH * 0.5, frontZ);
    // Ground-level dark granite plinth at corner
    addBox(facadeGroup, `Facade_CornerPlinth_${side > 0 ? 'L' : 'R'}`, 2.04, 1.25, 1.06, mats.darkMarble, side * (halfW - 0.92), 0.625, frontZ + 0.04);
    // Rusticated limestone corner quoin blocks cleanly stacked up to upper belt course
    for (let q = 0; q < 11; q++) {
      const qy = 2.0 + q * 1.1;
      const wide = q % 2 === 0;
      addBox(
        facadeGroup,
        `Facade_Quoin_${side > 0 ? 'L' : 'R'}_${q}`,
        wide ? 1.98 : 1.72,
        0.52,
        1.04,
        mats.limestoneTrim,
        side * (halfW - 0.92),
        qy,
        frontZ + 0.04,
      );
    }
  }

  // Main upper facade wall plane sealed cleanly across full width behind corner piers up to belt course
  addBox(facadeGroup, 'Facade_UpperMainWall', W - 0.6, 10.0, 0.6, mats.terraCotta, 0, 9.15, frontZ - 0.14);
  // Structural attic backing core sealing the upper wall corners cleanly behind the frieze without overlapping dentils or parapet balusters
  addBox(facadeGroup, 'Facade_AtticWallCore', W - 0.4, 2.55, 0.32, mats.terraCotta, 0, 15.42, frontZ - 0.28);

  // Horizontal Renaissance limestone stringcourse & belt moldings
  addBox(facadeGroup, 'Facade_BeltCourse_Lower', W + 0.42, 0.44, 1.02, mats.limestoneTrim, 0, 5.95, frontZ + 0.09);
  addBox(facadeGroup, 'Facade_BeltCourse_Upper', W + 0.46, 0.48, 1.12, mats.limestoneTrim, 0, 14.32, frontZ + 0.14);

  // Sculpted Italian Renaissance Attic Frieze cleanly bounded between upper belt (14.56) and main cornice (16.04)
  const atticFrieze = new THREE.Mesh(createProportionalFriezeBoxGeo(W + 0.18, 1.44, 0.58, 8.0), mats.friezeReliefMat);
  atticFrieze.name = 'Facade_AtticFrieze';
  atticFrieze.position.set(0, 15.28, frontZ + 0.17);
  atticFrieze.castShadow = true;
  atticFrieze.receiveShadow = true;
  facadeGroup.add(atticFrieze);
  for (const mx of [-7.7, -3.9, 0.0, 3.9, 7.7]) {
    const medRing = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.12, 16), mats.limestoneTrim);
    medRing.rotation.x = Math.PI * 0.5;
    medRing.position.set(mx, 15.28, frontZ + 0.48);
    facadeGroup.add(medRing);
    const medGold = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.08, 16), mats.gildedGold);
    medGold.rotation.x = Math.PI * 0.5;
    medGold.position.set(mx, 15.28, frontZ + 0.54);
    facadeGroup.add(medGold);
  }

  // Deeply projecting bracketed Italian Renaissance cornice at roofline
  addBox(facadeGroup, 'Facade_MainCorniceLedge', W + 1.2, 0.68, 1.85, mats.limestoneTrim, 0, 16.38, frontZ + 0.46);
  addBox(facadeGroup, 'Facade_MainCorniceCrown', W + 1.38, 0.22, 1.98, mats.limestoneTrim, 0, 16.78, frontZ + 0.52);

  // Classical dentil molding course proudly clearing Attic Frieze front face (z = frontZ + 0.46)
  const dentilCount = 46;
  const dentilInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), mats.limestoneTrim, dentilCount);
  dentilInst.name = 'Facade_CorniceDentils';
  const dummy = new THREE.Object3D();
  for (let i = 0; i < dentilCount; i++) {
    dummy.position.set(-halfW + 0.4 + (i / (dentilCount - 1)) * (W - 0.8), 15.6, frontZ + 0.56);
    dummy.updateMatrix();
    dentilInst.setMatrixAt(i, dummy.matrix);
  }
  dentilInst.instanceMatrix.needsUpdate = true;
  dentilInst.computeBoundingSphere();
  facadeGroup.add(dentilInst);

  // Modillion brackets seated cleanly between Attic Frieze face (frontZ + 0.46) and underside of Main Cornice (16.04)
  const modCount = 28;
  const modInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.32, 0.66), mats.limestoneTrim, modCount);
  modInst.name = 'Facade_CorniceModillions';
  for (let i = 0; i < modCount; i++) {
    dummy.position.set(-halfW + 0.55 + (i / (modCount - 1)) * (W - 1.1), 15.88, frontZ + 0.8);
    dummy.updateMatrix();
    modInst.setMatrixAt(i, dummy.matrix);
  }
  modInst.instanceMatrix.needsUpdate = true;
  modInst.computeBoundingSphere();
  facadeGroup.add(modInst);

  // Classical Balustrade Parapet + Pier Pedestals + Carved Stone Urn Finials along Roofline
  addBox(facadeGroup, 'Facade_ParapetBasePlinth', W + 0.42, 0.28, 0.64, mats.limestoneTrim, 0, 17.02, frontZ + 0.08);
  addBox(facadeGroup, 'Facade_ParapetTopCoping', W + 0.54, 0.2, 0.74, mats.limestoneTrim, 0, 17.88, frontZ + 0.08);

  const parapetPierXs = [-11.2, -9.6, -5.8, -2.0, 2.0, 5.8, 9.6, 11.2];
  parapetPierXs.forEach((px, idx) => {
    addBox(facadeGroup, `Facade_ParapetPier_${idx + 1}`, 0.92, 0.96, 0.76, mats.terraCotta, px, 17.45, frontZ + 0.08);
    addBox(facadeGroup, `Facade_ParapetPierCap_${idx + 1}`, 1.06, 0.16, 0.86, mats.limestoneTrim, px, 17.98, frontZ + 0.08);
    // Classical Renaissance stone urn atop main piers
    if (idx === 0 || idx === parapetPierXs.length - 1 || idx === 2 || idx === 5) {
      const urn = new THREE.Mesh(urnGeo, mats.limestoneTrim);
      urn.name = `Facade_ParapetUrn_${idx + 1}`;
      urn.position.set(px, 18.06, frontZ + 0.08);
      urn.castShadow = true;
      facadeGroup.add(urn);
    }
  });

  // Grand Palms Building Center Rooftop Beaux-Arts Broken-Arch Pediment & "1925" Crest Shield
  const ped = new THREE.Group();
  ped.name = 'Facade_RoofCenterPediment';
  ped.position.set(0, 17.98, frontZ + 0.08);
  addBox(ped, 'Pediment_MainDie', 3.45, 1.15, 0.74, mats.terraCotta, 0, 0.58, 0);
  addBox(ped, 'Pediment_CorniceCap', 3.85, 0.22, 0.94, mats.limestoneTrim, 0, 1.24, 0.04);
  const pedArch = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.16, 8, 20, Math.PI), mats.limestoneTrim);
  pedArch.position.set(0, 1.28, 0.06);
  ped.add(pedArch);
  // Flanking scrolled stone volutes bracing pediment flanks
  for (const side of [-1, 1]) {
    const vol = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.13, 8, 14), mats.limestoneTrim);
    vol.position.set(side * 1.98, 0.42, 0.04);
    ped.add(vol);
  }
  const pedShield = new THREE.Mesh(new THREE.CircleGeometry(0.56, 20), mats.prosceniumCrestMat);
  pedShield.position.set(0, 0.66, 0.39);
  ped.add(pedShield);
  facadeGroup.add(ped);

  // Open balustrade stone balusters between parapet piers (InstancedMesh)
  const roofBalPts: number[] = [];
  for (let b = 0; b < parapetPierXs.length - 1; b++) {
    const xA = parapetPierXs[b] + 0.62;
    const xB = parapetPierXs[b + 1] - 0.62;
    const span = xB - xA;
    if (span < 0.35) continue;
    const count = Math.max(2, Math.floor(span / 0.36));
    for (let k = 0; k < count; k++) {
      roofBalPts.push(xA + ((k + 0.5) / count) * span);
    }
  }
  const roofBalInst = new THREE.InstancedMesh(balusterGeo, mats.limestoneTrim, roofBalPts.length);
  roofBalInst.name = 'Facade_ParapetBalusters';
  roofBalPts.forEach((bx, idx) => {
    dummy.position.set(bx, 17.12, frontZ + 0.08);
    dummy.scale.set(1.15, 0.95, 1.15);
    dummy.updateMatrix();
    roofBalInst.setMatrixAt(idx, dummy.matrix);
  });
  dummy.scale.setScalar(1);
  roofBalInst.instanceMatrix.needsUpdate = true;
  roofBalInst.computeBoundingSphere();
  facadeGroup.add(roofBalInst);

  // Six Grand Engaged Fluted Corinthian Pilasters framing the 5 arched Palladian windows
  const atticBasePts = [
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.46, 0.18),
    new THREE.Vector2(0.42, 0.24),
    new THREE.Vector2(0.36, 0.34),
    new THREE.Vector2(0.4, 0.44),
    new THREE.Vector2(0.34, 0.54),
  ];
  const atticBaseGeo = new THREE.LatheGeometry(atticBasePts, 14);

  const pilasterXs = [-9.6, -5.8, -2.0, 2.0, 5.8, 9.6];
  pilasterXs.forEach((px, idx) => {
    const pGroup = new THREE.Group();
    pGroup.name = `Facade_CorinthianPilaster_${idx + 1}`;

    // Back rectangular limestone pilaster backing
    addBox(pGroup, `Pilaster_Plinth_${idx + 1}`, 0.96, 0.72, 0.62, mats.limestoneTrim, px, 6.45, frontZ + 0.24);
    addBox(pGroup, `Pilaster_BackShaft_${idx + 1}`, 0.78, 6.68, 0.32, mats.terraCotta, px, 10.16, frontZ + 0.12);

    // Engaged fluted half-column projecting forward from the pilaster
    const baseMold = new THREE.Mesh(atticBaseGeo, mats.limestoneTrim);
    baseMold.position.set(px, 6.76, frontZ + 0.32);
    pGroup.add(baseMold);

    const colShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 6.22, 16), mats.limestoneTrim);
    colShaft.position.set(px, 10.36, frontZ + 0.32);
    colShaft.castShadow = true;
    pGroup.add(colShaft);

    // Fluted relief ribs on forward face of engaged column
    for (let fl = -2; fl <= 2; fl++) {
      const ang = fl * 0.38;
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 6.08, 6), mats.terraCotta);
      rib.position.set(px + Math.sin(ang) * 0.3, 10.36, frontZ + 0.32 + Math.cos(ang) * 0.3);
      pGroup.add(rib);
    }

    // Gilded astragal ring + multi-tier sculpted Corinthian capital & abacus
    const astragal = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.038, 8, 16), mats.gildedGold);
    astragal.rotation.x = Math.PI * 0.5;
    astragal.position.set(px, 13.48, frontZ + 0.32);
    pGroup.add(astragal);

    const capBell = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.29, 0.52, 12), mats.gildedGold);
    capBell.position.set(px, 13.76, frontZ + 0.32);
    pGroup.add(capBell);

    // Corner Corinthian volutes
    for (const vx of [-0.36, 0.36]) {
      const volute = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.036, 8, 12), mats.gildedGold);
      volute.position.set(px + vx, 13.94, frontZ + 0.52);
      pGroup.add(volute);
    }

    // Stepped limestone & gold abacus cap + warm architectural pilaster uplight hood at lower plinth
    addBox(pGroup, `Pilaster_Abacus_${idx + 1}`, 1.04, 0.16, 0.72, mats.limestoneTrim, px, 14.06, frontZ + 0.28);
    addBox(pGroup, `Pilaster_UplightHood_${idx + 1}`, 0.34, 0.14, 0.18, mats.bronzeFrame, px, 6.24, frontZ + 0.58, false, false);
    const upGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.1), mats.sconceGlowEmissive);
    upGlow.rotation.x = -Math.PI * 0.5;
    upGlow.position.set(px, 6.32, frontZ + 0.58);
    pGroup.add(upGlow);
    facadeGroup.add(pGroup);
  });

  // Five Arched Palladian Windows across the Piano Nobile (mounted flush in front of upper wall)
  const windowXs = [-7.7, -3.9, 0.0, 3.9, 7.7];
  windowXs.forEach((wx, idx) => {
    const winBay = buildPalladianWindowBay(mats, balusterGeo, corbelGeo, idx + 1, idx === 2 ? 2.85 : 2.55, 5.55);
    winBay.position.set(wx, 7.2, frontZ + 0.24);
    facadeGroup.add(winBay);
  });

  // Ground entry vestibule, box office, doors & poster boxes
  facadeGroup.add(buildGroundEntryVestibule(mats));

  // Wrapping Marquee & Vertical Blade Sign
  const marquee = buildFillmoreMarquee(mats, acornGeo);
  marquee.position.set(0, 0, frontZ);
  facadeGroup.add(marquee);

  const blade = buildVerticalBladeSign(mats);
  blade.position.set(0, 0, frontZ);
  facadeGroup.add(blade);

  exteriorRoot.add(facadeGroup);

  // ===================== 2. SIDE BRICK ELEVATIONS (LEFT & RIGHT CUTAWAY-ABLE) =====================
  const buildSideBrickWall = (side: -1 | 1): THREE.Group => {
    const wg = new THREE.Group();
    wg.name = side > 0 ? 'Static_Exterior_LeftBrickWall' : 'Static_Exterior_RightBrickWall';
    const wallX = side * (halfW - wallT * 0.5);
    // Terminate side brick wall cleanly behind the front terra-cotta corner piers & cornice back edge (frontZ - 0.48)
    const sideWallFrontZ = frontZ - 0.48;
    const audDepth = sideWallFrontZ - FILLMORE_DIMS.prosceniumZ;
    const audCenterZ = (sideWallFrontZ + FILLMORE_DIMS.prosceniumZ) * 0.5;

    // Main brick auditorium side wall
    addBox(wg, `SideWall_MainBrick_${side > 0 ? 'L' : 'R'}`, wallT, 16.4, audDepth, mats.detroitBrick, wallX, 8.2, audCenterZ);

    // Tall brick stagehouse fly-tower side wall (Z = prosceniumZ to rearZ)
    const stageDepth = FILLMORE_DIMS.prosceniumZ - rearZ;
    const stageCenterZ = (FILLMORE_DIMS.prosceniumZ + rearZ) * 0.5;
    addBox(wg, `SideWall_StagehouseBrick_${side > 0 ? 'L' : 'R'}`, wallT, stageRoofY, stageDepth, mats.detroitBrick, wallX, stageRoofY * 0.5, stageCenterZ);

    // Limestone coping, belt stone band, blind-arcade brick arches, copper downspouts & pilasters along flank
    addBox(wg, `SideWall_StoneCoping_${side > 0 ? 'L' : 'R'}`, wallT + 0.26, 0.36, audDepth, mats.limestoneTrim, wallX, 16.54, audCenterZ);
    addBox(wg, `SideWall_CopperFlashing_${side > 0 ? 'L' : 'R'}`, wallT + 0.32, 0.08, audDepth, mats.copperPatinaMat, wallX, 16.74, audCenterZ, false, true);
    addBox(wg, `SideWall_BeltBand_${side > 0 ? 'L' : 'R'}`, wallT + 0.16, 0.26, audDepth, mats.limestoneTrim, wallX, 5.95, audCenterZ);
    // Stagehouse brick cornice dentil coping
    addBox(wg, `SideWall_StageCoping_${side > 0 ? 'L' : 'R'}`, wallT + 0.28, 0.36, stageDepth, mats.limestoneTrim, wallX, stageRoofY + 0.14, stageCenterZ);

    for (let z = 14.5; z >= -7.5; z -= 4.4) {
      addBox(wg, `SideWall_Pilaster_${side > 0 ? 'L' : 'R'}_${z.toFixed(0)}`, 0.26, 16.2, 0.76, mats.detroitBrick, side * (halfW + 0.08), 8.1, z);
      addBox(wg, `SideWall_PilasterCap_${side > 0 ? 'L' : 'R'}_${z.toFixed(0)}`, 0.34, 0.22, 0.88, mats.limestoneTrim, side * (halfW + 0.1), 16.18, z);

      // Grounded blind-arcade arch molding with limestone jamb piers, continuous sill & proportioned dark iron louver infill
      if (z > -7.0) {
        const bayMidZ = z - 2.2;
        const archRib = new THREE.Mesh(
          new THREE.TorusGeometry(1.62, 0.11, 6, 18, Math.PI),
          mats.limestoneTrim,
        );
        archRib.rotation.y = Math.PI * 0.5;
        archRib.position.set(side * (halfW + 0.06), 13.86, bayMidZ);
        wg.add(archRib);

        // Vertical limestone arch jamb piers descending from arch springline down to stone sill
        for (const end of [-1, 1]) {
          addBox(wg, `SideWall_ArchJamb_${side}_${z.toFixed(0)}_${end}`, 0.18, 0.82, 0.22, mats.limestoneTrim, side * (halfW + 0.05), 13.48, bayMidZ + end * 1.62, false, true);
        }
        // Full-bay limestone sill tying the blind arcade together
        addBox(wg, `SideWall_VentSill_${side}_${z.toFixed(0)}`, 0.22, 0.14, 3.68, mats.limestoneTrim, side * (halfW + 0.06), 13.04, bayMidZ, false, true);

        // Recessed dark bronze backing + architectural steel-sash glazing + slim vertical/horizontal mullions
        addBox(wg, `SideWall_WinBack_${side}_${z.toFixed(0)}`, 0.04, 0.82, 2.74, mats.bronzeFrame, side * (halfW + 0.005), 13.52, bayMidZ, false, false);
        const archBack = new THREE.Mesh(
          new THREE.CylinderGeometry(1.37, 1.37, 0.04, 16, 1, false, 0, Math.PI),
          mats.bronzeFrame,
        );
        archBack.rotation.z = Math.PI * 0.5;
        archBack.rotation.x = side > 0 ? 0 : Math.PI;
        archBack.position.set(side * (halfW + 0.005), 13.9, bayMidZ);
        wg.add(archBack);

        addBox(wg, `SideWall_VentGrille_${side}_${z.toFixed(0)}`, 0.05, 0.82, 2.74, mats.windowGlass, side * (halfW + 0.03), 13.52, bayMidZ, false, false);
        const archInfill = new THREE.Mesh(
          new THREE.CylinderGeometry(1.37, 1.37, 0.05, 16, 1, false, 0, Math.PI),
          mats.windowGlass,
        );
        archInfill.rotation.z = Math.PI * 0.5;
        archInfill.rotation.x = side > 0 ? 0 : Math.PI;
        archInfill.position.set(side * (halfW + 0.03), 13.9, bayMidZ);
        wg.add(archInfill);

        // Steel-sash window transom & vertical mullions
        addBox(wg, `SideWall_WinTransom_${side}_${z.toFixed(0)}`, 0.07, 0.05, 2.74, mats.wroughtIron, side * (halfW + 0.045), 13.9, bayMidZ, false, false);
        for (const mz of [-0.68, 0, 0.68]) {
          const mulH = Math.abs(mz) < 0.1 ? 2.15 : 1.95;
          addBox(wg, `SideWall_WinMullion_${side}_${z.toFixed(0)}_${mz}`, 0.07, mulH, 0.045, mats.wroughtIron, side * (halfW + 0.045), 13.11 + mulH * 0.5, bayMidZ + mz, false, false);
        }
      }
    }

    // Weathered copper rainwater leader downspouts & ornate collector hoppers along brick alley flank
    for (const dz of [12.3, -5.3]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 15.6, 8), mats.copperPatinaMat);
      pipe.position.set(side * (halfW + 0.14), 7.9, dz);
      wg.add(pipe);
      const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.1, 0.42, 6), mats.copperPatinaMat);
      hopper.position.set(side * (halfW + 0.16), 15.75, dz);
      wg.add(hopper);
    }

    // Authentic open-slat wrought-iron Detroit theater alley fire escape + weathered painted brick stagehouse ghost-sign on left wall
    if (side > 0) {
      wg.add(buildAlleyFireEscape(mats, halfW));
      const ghostSign = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 3.1), mats.brickGhostSignMat);
      ghostSign.name = 'SideWall_HistoricBrickGhostSign';
      ghostSign.rotation.y = Math.PI * 0.5;
      ghostSign.position.set(halfW + 0.025, 16.9, stageCenterZ);
      wg.add(ghostSign);
    }

    return wg;
  };

  const leftWallGroup = buildSideBrickWall(1);
  const rightWallGroup = buildSideBrickWall(-1);
  exteriorRoot.add(leftWallGroup);
  exteriorRoot.add(rightWallGroup);

  // ===================== 3. REAR STAGEHOUSE FLY TOWER & LOAD-IN BAY =====================
  const rearGroup = new THREE.Group();
  rearGroup.name = 'Static_Exterior_RearStagehouse';
  // Inset rear brick width between side brick walls to prevent corner z-fighting
  addBox(rearGroup, 'RearWall_StagehouseBrick', W - wallT * 2, stageRoofY, wallT, mats.detroitBrick, 0, stageRoofY * 0.5, rearZ + wallT * 0.5);
  addBox(rearGroup, 'RearWall_LimestoneCoping', W + 0.3, 0.36, wallT + 0.24, mats.limestoneTrim, 0, stageRoofY + 0.16, rearZ + wallT * 0.5);
  // Load-in steel roll-up bay door, corrugated slats, dock canopy & stage door
  addBox(rearGroup, 'RearWall_LoadInDoorFrame', 3.8, 4.2, 0.24, mats.wroughtIron, -4.2, 2.1, rearZ - 0.08);
  addBox(rearGroup, 'RearWall_LoadInShutter', 3.4, 3.9, 0.12, mats.trussAluminum, -4.2, 2.0, rearZ - 0.12);
  addBox(rearGroup, 'RearWall_LoadInCanopy', 4.4, 0.14, 1.35, mats.wroughtIron, -4.2, 4.35, rearZ - 0.65);
  addBox(rearGroup, 'RearWall_StageDoor', 1.25, 2.35, 0.16, mats.wroughtIron, 4.8, 1.18, rearZ - 0.08);
  exteriorRoot.add(rearGroup);

  // ===================== 4. ROOF & FLY-TOWER CAP (TOGGLEABLE FOR CUTAWAY) =====================
  const roofGroup = new THREE.Group();
  roofGroup.name = 'Static_Exterior_RoofShell';
  const mainRoofDepth = frontZ - 0.48 - FILLMORE_DIMS.prosceniumZ;
  const mainRoofCenterZ = (frontZ - 0.48 + FILLMORE_DIMS.prosceniumZ) * 0.5;
  addBox(roofGroup, 'Roof_MainAuditoriumDeck', W - 0.55, 0.42, mainRoofDepth, mats.asphaltRoad, 0, 16.35, mainRoofCenterZ);

  const stageRoofDepth = FILLMORE_DIMS.prosceniumZ - rearZ;
  const stageRoofCenterZ = (FILLMORE_DIMS.prosceniumZ + rearZ) * 0.5;
  addBox(roofGroup, 'Roof_StagehouseFlyTowerDeck', W - 0.2, 0.48, stageRoofDepth, mats.asphaltRoad, 0, stageRoofY - 0.2, stageRoofCenterZ);
  // Fly-tower front transition wall rising above auditorium roof
  addBox(roofGroup, 'Roof_FlyTowerFrontWall', W, stageRoofY - 16.2, 0.55, mats.detroitBrick, 0, 16.2 + (stageRoofY - 16.2) * 0.5, FILLMORE_DIMS.prosceniumZ);
  // Rooftop HVAC & copper-clad stagehouse smoke skylight hatch
  addBox(roofGroup, 'Roof_SmokeHatch', 4.8, 1.05, 3.4, mats.copperPatinaMat, 0, stageRoofY + 0.52, stageRoofCenterZ);
  addBox(roofGroup, 'Roof_SmokeHatchGlass', 4.4, 0.12, 3.0, mats.windowGlass, 0, stageRoofY + 1.08, stageRoofCenterZ, false, false);
  addBox(roofGroup, 'Roof_HVAC_Unit1', 2.8, 1.35, 2.2, mats.trussAluminum, -5.4, 17.2, 4.5);
  addBox(roofGroup, 'Roof_HVAC_Unit2', 2.8, 1.35, 2.2, mats.trussAluminum, 5.4, 17.2, 4.5);
  exteriorRoot.add(roofGroup);

  // ===================== 5. WOODWARD AVE SIDEWALK & SEAMLESS URBAN STREET CONTEXT =====================
  const streetGroup = new THREE.Group();
  streetGroup.name = 'Context_WoodwardAve_Street';
  const scaleGeometryUVs = (geo: THREE.BufferGeometry, uMult: number, vMult: number) => {
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * uMult, uv.getY(i) * vMult);
    }
    uv.needsUpdate = true;
    return geo;
  };

  // Seamless Detroit urban ground horizon plane fading naturally into blue-hour twilight fog (1:1 square UV scale!)
  const horizonGroundGeo = scaleGeometryUVs(new THREE.PlaneGeometry(240, 240), 16.0, 16.0);
  const horizonGround = new THREE.Mesh(horizonGroundGeo, mats.horizonGroundMat);
  horizonGround.name = 'Detroit_UrbanHorizonGround';
  horizonGround.rotation.x = -Math.PI * 0.5;
  horizonGround.position.set(0, -0.25, 0);
  horizonGround.receiveShadow = true;
  streetGroup.add(horizonGround);

  // Continuous Woodward Ave concrete sidewalk apron extending seamlessly to horizon fog (1:1 paving scale)
  const sidewalkMesh = new THREE.Mesh(
    scaleGeometryUVs(new THREE.BoxGeometry(240.0, 0.18, 9.2), 6.66, 1.0),
    mats.sidewalkConcrete,
  );
  sidewalkMesh.name = 'Woodward_SidewalkApron';
  sidewalkMesh.position.set(0, -0.09, frontZ + 4.4);
  sidewalkMesh.receiveShadow = true;
  streetGroup.add(sidewalkMesh);

  // Detroit granite curb (proportional stone scale)
  const curbMesh = new THREE.Mesh(
    scaleGeometryUVs(new THREE.BoxGeometry(240.0, 0.22, 0.28), 6.66, 1.0),
    mats.limestoneTrim,
  );
  curbMesh.name = 'Woodward_GraniteCurb';
  curbMesh.position.set(0, -0.08, frontZ + 9.0);
  curbMesh.receiveShadow = true;
  streetGroup.add(curbMesh);

  // Wide damp Woodward Ave boulevard asphalt & building foundation apron extending into fog (1:1 asphalt aggregate scale)
  const streetMesh = new THREE.Mesh(
    scaleGeometryUVs(new THREE.BoxGeometry(240.0, 0.14, 70.0), 5.2, 5.0),
    mats.asphaltRoad,
  );
  streetMesh.name = 'Woodward_AsphaltStreet';
  streetMesh.position.set(0, -0.22, frontZ + 44.0);
  streetMesh.receiveShadow = true;
  streetGroup.add(streetMesh);

  addBox(streetGroup, 'Venue_FoundationPad', W + 16.0, 0.2, FILLMORE_DIMS.totalDepth + 12.0, mats.asphaltRoad, 0, -0.14, 0, false, true);

  // Detroit QLINE Streetcar Rail Tracks embedded in Woodward Ave asphalt
  for (const railZ of [frontZ + 11.15, frontZ + 12.58]) {
    addBox(streetGroup, `Woodward_QLINE_Flangeway_${railZ.toFixed(1)}`, 240.0, 0.012, 0.24, mats.sidewalkConcrete, 0, -0.146, railZ, false, true);
    addBox(streetGroup, `Woodward_QLINE_SteelRail_${railZ.toFixed(1)}`, 240.0, 0.022, 0.065, mats.chromeHardware, 0, -0.14, railZ, false, true);
  }

  // Subtle Woodward Ave painted lane dashes extending down the avenue
  for (let dx = -60; dx <= 60; dx += 6.0) {
    addBox(streetGroup, `Woodward_LaneDash_${dx}`, 2.6, 0.015, 0.16, mats.creamPlaster, dx, -0.142, frontZ + 15.8, false, true);
  }

  // Soft contact AO grounding strip along facade base
  const facadeAo = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.6, 0.85), mats.aoStripMat);
  facadeAo.rotation.x = -Math.PI * 0.5;
  facadeAo.position.set(0, 0.012, frontZ + 0.45);
  streetGroup.add(facadeAo);

  // Ornate Historic Detroit fluted cast-iron twin-globe boulevard streetlamps framing the Fillmore entrance
  for (const lx of [-10.4, 10.4]) {
    const lamp = buildDetroitBoulevardLamp(mats, globeGeo, `Woodward_StreetLamp_${lx > 0 ? 'L' : 'R'}`);
    lamp.position.set(lx, 0, frontZ + 7.2);
    streetGroup.add(lamp);
  }

  // Historic Detroit cast-iron boulevard waste receptacles flanking outer sidewalk lamps
  for (const side of [-1, 1]) {
    const bin = new THREE.Group();
    bin.name = `Woodward_TrashReceptacle_${side > 0 ? 'L' : 'R'}`;
    bin.position.set(side * 11.75, 0, frontZ + 7.35);
    const binBody = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.84, 12), mats.wroughtIron);
    binBody.position.y = 0.42;
    binBody.castShadow = true;
    bin.add(binBody);
    const binBand = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.022, 6, 14), mats.antiqueBrass);
    binBand.rotation.x = Math.PI * 0.5;
    binBand.position.y = 0.72;
    bin.add(binBand);
    const binDome = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.wroughtIron);
    binDome.position.y = 0.84;
    bin.add(binDome);
    streetGroup.add(bin);
  }

  // Historic Detroit Boulevard Street Sign Post ("WOODWARD AVE · 2100 BLOCK")
  const signPost = new THREE.Group();
  signPost.name = 'Woodward_StreetSignPost';
  signPost.position.set(13.2, 0, frontZ + 8.1);
  const spPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 3.45, 10), mats.wroughtIron);
  spPole.position.y = 1.725;
  spPole.castShadow = true;
  signPost.add(spPole);
  const spCap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), mats.antiqueBrass);
  spCap.position.y = 3.5;
  signPost.add(spCap);
  addBox(signPost, 'StreetSign_Backing', 1.24, 0.34, 0.04, mats.wroughtIron, 0, 3.15, 0);
  const signF = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.3), mats.woodwardSignMat);
  signF.position.set(0, 3.15, 0.025);
  signPost.add(signF);
  const signB = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.3), mats.woodwardSignMat);
  signB.rotation.y = Math.PI;
  signB.position.set(0, 3.15, -0.025);
  signPost.add(signB);
  streetGroup.add(signPost);

  // Historic Detroit cast-iron curb bollards guarding the marquee drop-off zone
  for (const bx of [-6.8, -3.4, 3.4, 6.8]) {
    const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.115, 0.92, 10), mats.wroughtIron);
    bol.position.set(bx, 0.46, frontZ + 8.35);
    bol.castShadow = true;
    streetGroup.add(bol);
    const bolCap = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), mats.antiqueBrass);
    bolCap.position.set(bx, 0.94, frontZ + 8.35);
    streetGroup.add(bolCap);
  }

  // Classical Woodward Ave molded limestone planters with organic multi-cluster trimmed evergreen boxwood
  const foliageClusterOffsets: Array<[number, number, number, number, number, number]> = [
    [0.0, 1.08, 0.0, 0.44, 0.36, 0.44],
    [0.24, 1.02, 0.2, 0.3, 0.26, 0.3],
    [-0.26, 1.04, 0.18, 0.32, 0.28, 0.28],
    [0.22, 1.01, -0.22, 0.28, 0.25, 0.31],
    [-0.24, 1.05, -0.2, 0.31, 0.27, 0.29],
    [0.02, 1.38, 0.04, 0.36, 0.32, 0.36],
    [0.18, 1.34, -0.14, 0.24, 0.22, 0.24],
    [-0.19, 1.36, 0.12, 0.25, 0.23, 0.23],
    [-0.14, 1.32, -0.16, 0.22, 0.21, 0.22],
    [0.15, 1.35, 0.16, 0.23, 0.22, 0.24],
    [0.0, 1.66, 0.0, 0.26, 0.28, 0.26],
    [0.1, 1.62, 0.08, 0.17, 0.18, 0.17],
    [-0.1, 1.64, -0.07, 0.18, 0.19, 0.18],
    [0.0, 1.9, 0.0, 0.15, 0.2, 0.15],
  ];
  const clusterGeo = new THREE.IcosahedronGeometry(1.0, 1);
  for (const side of [-1, 1]) {
    const px = side * 14.2;
    const pz = frontZ + 6.4;
    // Stepped limestone base plinth, paneled die, bronze medallion & overhanging bullnose coping
    addBox(streetGroup, `Woodward_PlanterPlinth_${side}`, 1.58, 0.14, 1.58, mats.limestoneTrim, px, 0.07, pz);
    addBox(streetGroup, `Woodward_PlanterBase_${side}`, 1.42, 0.58, 1.42, mats.limestoneTrim, px, 0.43, pz);
    addBox(streetGroup, `Woodward_PlanterMold_${side}`, 1.52, 0.08, 1.52, mats.limestoneTrim, px, 0.74, pz);
    addBox(streetGroup, `Woodward_PlanterRim_${side}`, 1.64, 0.12, 1.64, mats.limestoneTrim, px, 0.83, pz);
    addBox(streetGroup, `Woodward_PlanterPlaque_${side}`, 0.44, 0.34, 0.05, mats.antiqueBrass, px, 0.43, pz + 0.72, false, false);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.08, 1.26), mats.mahoganyWood);
    soil.position.set(px, 0.84, pz);
    streetGroup.add(soil);
    // Natural tapered multi-cluster trimmed boxwood evergreen silhouette
    foliageClusterOffsets.forEach(([ox, oy, oz, sx, sy, sz], idx) => {
      const tuft = new THREE.Mesh(clusterGeo, mats.evergreenFoliageMat);
      tuft.name = `Woodward_PlanterFoliage_${side}_${idx}`;
      tuft.position.set(px + ox * side, oy, pz + oz);
      tuft.rotation.set(idx * 0.7, idx * 1.15, idx * 0.45);
      tuft.scale.set(sx, sy, sz);
      tuft.castShadow = idx < 6;
      tuft.receiveShadow = true;
      streetGroup.add(tuft);
    });
  }

  // Iconic Detroit Red Cast-Iron Fire Hydrant near right curb corner
  const hydrant = new THREE.Group();
  hydrant.name = 'Woodward_DetroitFireHydrant';
  hydrant.position.set(-12.8, 0, frontZ + 8.1);
  const hBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.68, 10), mats.marqueeRedEnamel);
  hBody.position.y = 0.34;
  hydrant.add(hBody);
  const hDome = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mats.marqueeRedEnamel);
  hDome.position.y = 0.7;
  hydrant.add(hDome);
  const hNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.36, 8), mats.antiqueBrass);
  hNozzle.rotation.z = Math.PI * 0.5;
  hNozzle.position.y = 0.52;
  hydrant.add(hNozzle);
  streetGroup.add(hydrant);

  exteriorRoot.add(streetGroup);

  return {
    exteriorRoot,
    roofGroup,
    rightWallGroup,
    streetGroup,
  };
}
