import * as THREE from 'three';
import { OaklandJailMaterials } from './oaklandJailMaterials';

function box(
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
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.name = name;
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  parent.add(m);
  return m;
}

function buildHollowSinkDeckWithOvalBasin(
  parent: THREE.Object3D,
  name: string,
  mats: OaklandJailMaterials,
  deckW: number,
  deckH: number,
  deckD: number,
  deckTopY: number,
  deckCenterZ: number,
  basinCenterZ: number,
  rx: number,
  rz: number,
  basinDepth: number,
): void {
  // 1. Extruded stainless-steel countertop deck with an exact elliptical basin hole (zero corner gaps, zero intersecting walls)
  const deckShape = new THREE.Shape();
  const hw = deckW * 0.5;
  const zMin = deckCenterZ - deckD * 0.5;
  const zMax = deckCenterZ + deckD * 0.5;
  deckShape.moveTo(-hw, zMin);
  deckShape.lineTo(hw, zMin);
  deckShape.lineTo(hw, zMax);
  deckShape.lineTo(-hw, zMax);
  deckShape.closePath();

  const holePath = new THREE.Path();
  holePath.absellipse(0, basinCenterZ, rx, rz, 0, Math.PI * 2, false, 0);
  deckShape.holes.push(holePath);

  const deckGeo = new THREE.ExtrudeGeometry(deckShape, {
    depth: deckH,
    bevelEnabled: false,
    curveSegments: 28,
  });
  const deckMesh = new THREE.Mesh(deckGeo, mats.stainlessSteel);
  deckMesh.name = `${name}_HollowDeck`;
  deckMesh.rotation.x = Math.PI * 0.5;
  deckMesh.position.set(0, deckTopY, 0);
  deckMesh.castShadow = true;
  deckMesh.receiveShadow = true;
  parent.add(deckMesh);

  // 2. Concave LatheGeometry metallic sink basin tucked cleanly under the elliptical cutout
  const unitBowlProfile = [
    new THREE.Vector2(1.03, deckTopY - 0.005),
    new THREE.Vector2(0.96, deckTopY - basinDepth * 0.22),
    new THREE.Vector2(0.84, deckTopY - basinDepth * 0.55),
    new THREE.Vector2(0.62, deckTopY - basinDepth * 0.84),
    new THREE.Vector2(0.26, deckTopY - basinDepth * 0.97),
    new THREE.Vector2(0.0, deckTopY - basinDepth),
  ];
  const bowlGeo = new THREE.LatheGeometry(unitBowlProfile, 28);
  const bowlMesh = new THREE.Mesh(bowlGeo, mats.galvanizedRack);
  bowlMesh.name = `${name}_ConcaveSinkBasin`;
  bowlMesh.position.set(0, 0, basinCenterZ);
  bowlMesh.scale.set(rx, 1.0, rz);
  bowlMesh.castShadow = true;
  bowlMesh.receiveShadow = true;
  parent.add(bowlMesh);

  // Dark under-lip shadow ring & gleaming rolled chrome rim collar framing the elliptical basin opening
  const shadowRing = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.055, 10, 28), mats.securitySteelDark);
  shadowRing.rotation.x = Math.PI * 0.5;
  shadowRing.scale.set(rx, rz, 0.45);
  shadowRing.position.set(0, deckTopY - 0.014, basinCenterZ);
  parent.add(shadowRing);

  const rimCollar = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.068, 12, 28), mats.chromeMirror);
  rimCollar.name = `${name}_SinkBasinRim`;
  rimCollar.rotation.x = Math.PI * 0.5;
  rimCollar.scale.set(rx, rz, 0.65);
  rimCollar.position.set(0, deckTopY + 0.002, basinCenterZ);
  parent.add(rimCollar);

  // 3. Soft bottom AO shadow + perforated chrome drain strainer & dark drain throat at bottom of concave basin
  const bottomY = deckTopY - basinDepth;
  const drainAo = new THREE.Mesh(new THREE.CircleGeometry(0.058, 18), mats.aoCircleMat);
  drainAo.rotation.x = -Math.PI * 0.5;
  drainAo.position.set(0, bottomY + 0.003, basinCenterZ);
  parent.add(drainAo);

  const drainBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.01, 16), mats.chromeMirror);
  drainBezel.position.set(0, bottomY + 0.006, basinCenterZ);
  parent.add(drainBezel);
  const drainThroat = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 14), mats.securitySteelDark);
  drainThroat.position.set(0, bottomY + 0.007, basinCenterZ);
  parent.add(drainThroat);
  for (let dAngle = 0; dAngle < 3; dAngle++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.004, 0.005), mats.chromeMirror);
    spoke.rotation.y = (dAngle * Math.PI) / 3;
    spoke.position.set(0, bottomY + 0.012, basinCenterZ);
    parent.add(spoke);
  }
}

/**
 * AAA 1:1 Acorn/Bradley Institutional Stainless-Steel Prison Combi Toilet & Sink Unit.
 * Features sculpted LatheGeometry bowl, contoured chase shroud, recessed anti-ligature basin,
 * drinking bubbler, recessed TP holder, push-button flush controls, and floor bolt flange.
 */
export function buildPrisonCombiUnit(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // 1. Floor anchor flange + rubber sanitary gasket + 6 heavy chrome hex anchor bolts
  box(g, `${name}_FloorGasket`, 0.8, 0.014, 0.46, mats.rubberBaseDark, 0, 0.007, 0.02, false, false);
  box(g, `${name}_FloorFlange`, 0.78, 0.036, 0.44, mats.securitySteelDark, 0, 0.026, 0.02);
  for (const bx of [-0.33, 0, 0.33]) {
    for (const bz of [-0.16, 0.2]) {
      const washer = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.008, 10), mats.stainlessSteel);
      washer.position.set(bx, 0.046, bz);
      g.add(washer);
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.018, 6), mats.chromeMirror);
      bolt.position.set(bx, 0.054, bz);
      g.add(bolt);
    }
  }

  // 2. Lower vertical stainless chase cabinet (stops at y = 0.86 so the upper sink basin is a true hollow 3D cavity)
  box(g, `${name}_ChaseBody`, 0.72, 0.82, 0.36, mats.stainlessSteel, 0, 0.45, 0);
  // Tamper-proof beveled service access hatch on front of chase with 4 Torx security screws
  box(g, `${name}_ServicePanelBezel`, 0.44, 0.26, 0.012, mats.securitySteelDark, 0, 0.54, 0.181);
  box(g, `${name}_ServicePanel`, 0.41, 0.23, 0.016, mats.galvanizedRack, 0, 0.54, 0.184);
  for (const [sx, sy] of [
    [-0.18, 0.63],
    [0.18, 0.63],
    [-0.18, 0.45],
    [0.18, 0.45],
  ] as const) {
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.018, 6), mats.chromeMirror);
    screw.rotation.x = Math.PI * 0.5;
    screw.position.set(sx, sy, 0.188);
    g.add(screw);
  }

  // 3. Extruded Stainless Sink Deck with Exact Elliptical Cutout & Shaded Concave LatheGeometry Sink Basin
  buildHollowSinkDeckWithOvalBasin(g, name, mats, 0.74, 0.15, 0.44, 1.01, 0.04, 0.06, 0.185, 0.128, 0.14);

  // Rolled stainless bullnose edges around the sink deck & chase corners
  const deckBullnose = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.745, 14), mats.stainlessSteel);
  deckBullnose.rotation.z = Math.PI * 0.5;
  deckBullnose.position.set(0, 0.985, 0.258);
  g.add(deckBullnose);
  for (const sx of [-0.37, 0.37]) {
    const sideDeckBull = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.44, 12), mats.stainlessSteel);
    sideDeckBull.rotation.x = Math.PI * 0.5;
    sideDeckBull.position.set(sx, 0.985, 0.04);
    g.add(sideDeckBull);
    const frontCorner = new THREE.Mesh(new THREE.SphereGeometry(0.037, 12, 10), mats.chromeMirror);
    frontCorner.position.set(sx, 0.985, 0.258);
    g.add(frontCorner);
  }
  for (const cx of [-0.36, 0.36]) {
    const cornerBead = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.95, 10), mats.chromeMirror);
    cornerBead.position.set(cx, 0.49, 0.18);
    g.add(cornerBead);
  }

  // Rear wall anti-overflow drain slot inside the concave basin
  box(g, `${name}_SinkOverflowPlate`, 0.055, 0.022, 0.008, mats.chromeMirror, 0, 0.968, -0.058, false, false);
  for (const ox of [-0.015, 0, 0.015]) {
    box(g, `${name}_SinkOverflowSlot_${ox}`, 0.006, 0.014, 0.01, mats.securitySteelDark, ox, 0.968, -0.057, false, false);
  }

  // 5. Stamped oval soap dish depression with rolled rim & soap bar on left wing + cup indent on right wing
  const soapRim = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.007, 8, 18), mats.chromeMirror);
  soapRim.rotation.x = Math.PI * 0.5;
  soapRim.scale.set(1.15, 0.78, 1.0);
  soapRim.position.set(-0.28, 1.012, 0.06);
  g.add(soapRim);
  const soapWell = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.038, 0.012, 16), mats.securitySteelDark);
  soapWell.scale.set(1.15, 1.0, 0.78);
  soapWell.position.set(-0.28, 1.008, 0.06);
  g.add(soapWell);
  const soapBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.034, 6, 10), mats.paperWhite);
  soapBar.rotation.z = Math.PI * 0.5;
  soapBar.scale.set(1.0, 0.65, 1.15);
  soapBar.position.set(-0.28, 1.018, 0.06);
  g.add(soapBar);

  const cupRim = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.006, 8, 16), mats.chromeMirror);
  cupRim.rotation.x = Math.PI * 0.5;
  cupRim.position.set(0.28, 1.012, 0.06);
  g.add(cupRim);
  const cupIndent = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.012, 14), mats.securitySteelDark);
  cupIndent.position.set(0.28, 1.008, 0.06);
  g.add(cupIndent);

  // 6. Sculpted Acorn Penal-Ware Combination Filler Spout, Drinking Bubbler Nozzle & Pneumatic H/C Push-Buttons
  box(g, `${name}_FaucetBlock`, 0.16, 0.055, 0.065, mats.chromeMirror, 0, 1.032, -0.105);
  const faucetTopBull = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.16, 12), mats.chromeMirror);
  faucetTopBull.rotation.z = Math.PI * 0.5;
  faucetTopBull.position.set(0, 1.058, -0.105);
  g.add(faucetTopBull);
  // Angled chrome wash filler spout projecting out over the concave sink bowl
  const washSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.017, 0.095, 12), mats.chromeMirror);
  washSpout.rotation.x = Math.PI * 0.36;
  washSpout.position.set(0, 1.045, -0.055);
  g.add(washSpout);
  const aeratorTip = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.013, 0.018, 12), mats.chromeMirror);
  aeratorTip.position.set(0, 1.022, -0.016);
  g.add(aeratorTip);
  // Upward-angled drinking fountain bubbler nozzle + sanity mouth-guard hood on left of faucet block
  const bubblerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.032, 12), mats.chromeMirror);
  bubblerBase.position.set(-0.11, 1.024, -0.105);
  g.add(bubblerBase);
  const bubblerNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.048, 10), mats.chromeMirror);
  bubblerNozzle.rotation.x = 0.42;
  bubblerNozzle.rotation.z = -0.18;
  bubblerNozzle.position.set(-0.102, 1.052, -0.092);
  g.add(bubblerNozzle);
  const bubblerGuard = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0045, 8, 12, Math.PI), mats.chromeMirror);
  bubblerGuard.position.set(-0.11, 1.062, -0.102);
  g.add(bubblerGuard);
  // Hot & Cold pneumatic push buttons on the faucet deck
  for (const [bx, col] of [
    [-0.048, mats.firePipeRed],
    [0.048, mats.cmuWallAccentStripe],
  ] as const) {
    const btnCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.016, 12), mats.chromeMirror);
    btnCollar.rotation.x = Math.PI * 0.25;
    btnCollar.position.set(bx, 1.058, -0.082);
    g.add(btnCollar);
    const btnCap = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 10), col);
    btnCap.rotation.x = Math.PI * 0.25;
    btnCap.position.set(bx, 1.061, -0.079);
    g.add(btnCap);
  }

  // 7. Sloped 45-degree anti-ligature top backsplash hood + security mirror above combi-unit sink
  box(g, `${name}_Backsplash`, 0.74, 0.14, 0.06, mats.stainlessSteel, 0, 1.05, -0.15);
  const slopedSplashCap = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.065, 0.065), mats.stainlessSteel);
  slopedSplashCap.rotation.x = Math.PI * 0.25;
  slopedSplashCap.position.set(0, 1.12, -0.155);
  g.add(slopedSplashCap);
  const topCapBull = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.745, 12), mats.stainlessSteel);
  topCapBull.rotation.z = Math.PI * 0.5;
  topCapBull.position.set(0, 1.142, -0.165);
  g.add(topCapBull);
  for (const sx of [-0.37, 0.37]) {
    const splashCorner = new THREE.Mesh(new THREE.SphereGeometry(0.027, 8, 8), mats.chromeMirror);
    splashCorner.position.set(sx, 1.142, -0.165);
    g.add(splashCorner);
  }

  // Integrated wall-mounted anti-ligature brushed stainless security mirror above combi-unit sink with 2-tier beveled frame
  box(g, `${name}_MirrorBezel`, 0.44, 0.52, 0.024, mats.securitySteelDark, 0, 1.46, -0.168);
  box(g, `${name}_MirrorTrimTop`, 0.42, 0.022, 0.03, mats.stainlessSteel, 0, 1.705, -0.165);
  box(g, `${name}_MirrorTrimBot`, 0.42, 0.022, 0.03, mats.stainlessSteel, 0, 1.215, -0.165);
  box(g, `${name}_MirrorTrimL`, 0.022, 0.51, 0.03, mats.stainlessSteel, -0.2, 1.46, -0.165);
  box(g, `${name}_MirrorTrimR`, 0.022, 0.51, 0.03, mats.stainlessSteel, 0.2, 1.46, -0.165);
  box(g, `${name}_MirrorFace`, 0.38, 0.46, 0.028, mats.chromeMirror, 0, 1.46, -0.165);
  for (const [mx, my] of [
    [-0.19, 1.69],
    [0.19, 1.69],
    [-0.19, 1.23],
    [0.19, 1.23],
  ] as const) {
    const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.034, 6), mats.chromeMirror);
    rivet.rotation.x = Math.PI * 0.5;
    rivet.position.set(mx, my, -0.162);
    g.add(rivet);
  }

  // 8. Sculpted Two-Tone Double-Walled Hollow Elongated Stainless-Steel Toilet Bowl (Bright Outer Pedestal + Shaded Metallic Inner Cavity)
  const bowlOuterProfile = [
    new THREE.Vector2(0.135, 0.02),
    new THREE.Vector2(0.118, 0.045),
    new THREE.Vector2(0.128, 0.14),
    new THREE.Vector2(0.166, 0.26),
    new THREE.Vector2(0.198, 0.37),
    new THREE.Vector2(0.212, 0.442),
    new THREE.Vector2(0.206, 0.465),
    new THREE.Vector2(0.164, 0.468),
  ];
  const bowlOuter = new THREE.Mesh(new THREE.LatheGeometry(bowlOuterProfile, 28), mats.stainlessSteel);
  bowlOuter.name = `${name}_SculptedBowl`;
  bowlOuter.position.set(0, 0.0, 0.4);
  bowlOuter.scale.set(0.95, 1.0, 1.26);
  bowlOuter.castShadow = true;
  bowlOuter.receiveShadow = true;
  g.add(bowlOuter);

  const bowlInnerProfile = [
    new THREE.Vector2(0.168, 0.462),
    new THREE.Vector2(0.154, 0.35),
    new THREE.Vector2(0.118, 0.24),
    new THREE.Vector2(0.08, 0.175),
    new THREE.Vector2(0.052, 0.135),
    new THREE.Vector2(0.0, 0.13),
  ];
  const bowlInner = new THREE.Mesh(new THREE.LatheGeometry(bowlInnerProfile, 28), mats.galvanizedRack);
  bowlInner.name = `${name}_SculptedBowlInner`;
  bowlInner.position.set(0, 0.0, 0.4);
  bowlInner.scale.set(0.95, 1.0, 1.26);
  bowlInner.receiveShadow = true;
  g.add(bowlInner);

  // Dark under-rim flushing overhang shadow ring inside the top of the toilet bowl
  const underRimShadow = new THREE.Mesh(new THREE.TorusGeometry(0.162, 0.014, 10, 26), mats.securitySteelDark);
  underRimShadow.rotation.x = Math.PI * 0.5;
  underRimShadow.scale.set(0.95, 1.26, 0.65);
  underRimShadow.position.set(0, 0.448, 0.4);
  g.add(underRimShadow);

  // Bolted base floor flange ring around bottom of toilet pedestal
  const bowlBaseRing = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.016, 10, 24), mats.securitySteelDark);
  bowlBaseRing.rotation.x = Math.PI * 0.5;
  bowlBaseRing.scale.set(0.95, 1.26, 1.0);
  bowlBaseRing.position.set(0, 0.025, 0.4);
  g.add(bowlBaseRing);

  // Deep interior S-trap outlet opening + reflective standing water pool inside the hollow toilet bowl
  const trapOpening = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.035, 16), mats.securitySteelDark);
  trapOpening.rotation.x = -0.35;
  trapOpening.position.set(0, 0.155, 0.365);
  g.add(trapOpening);

  const waterSurface = new THREE.Mesh(new THREE.CircleGeometry(0.098, 22), mats.ballisticGlass);
  waterSurface.name = `${name}_BowlWaterPool`;
  waterSurface.rotation.x = -Math.PI * 0.5;
  waterSurface.scale.set(0.92, 1.22, 1.0);
  waterSurface.position.set(0, 0.205, 0.4);
  g.add(waterSurface);

  // Integral contoured stainless toilet seat rim + stamped ergonomic left/right seat rail pads
  const seatRim = new THREE.Mesh(new THREE.TorusGeometry(0.184, 0.025, 14, 28), mats.chromeMirror);
  seatRim.rotation.x = Math.PI * 0.5;
  seatRim.scale.set(0.95, 1.26, 0.78);
  seatRim.position.set(0, 0.466, 0.4);
  g.add(seatRim);
  for (const sx of [-0.158, 0.158]) {
    const seatPad = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.19, 8, 12), mats.stainlessSteel);
    seatPad.rotation.x = Math.PI * 0.5;
    seatPad.scale.set(1.15, 1.0, 0.52);
    seatPad.position.set(sx, 0.478, 0.41);
    g.add(seatPad);
  }

  // Contoured multi-part stainless transition neck & hydro-flush shroud welding the oval bowl into the chase wall
  box(g, `${name}_ToiletShroud`, 0.31, 0.39, 0.25, mats.stainlessSteel, 0, 0.23, 0.22);
  for (const tx of [-0.155, 0.155]) {
    const neckFillet = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.39, 12), mats.stainlessSteel);
    neckFillet.position.set(tx, 0.23, 0.24);
    g.add(neckFillet);
  }
  const shroudTopDeck = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.24), mats.stainlessSteel);
  shroudTopDeck.rotation.x = 0.16;
  shroudTopDeck.position.set(0, 0.435, 0.215);
  g.add(shroudTopDeck);
  const spudCap = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.038, 0.022, 14), mats.chromeMirror);
  spudCap.position.set(0, 0.462, 0.215);
  g.add(spudCap);

  // 9. Anti-ligature pneumatic flush-valve escutcheon plate on front of chase above toilet
  box(g, `${name}_ValvePlate`, 0.34, 0.12, 0.018, mats.securitySteelDark, 0, 0.76, 0.184);
  box(g, `${name}_ValvePlateTrim`, 0.31, 0.095, 0.022, mats.stainlessSteel, 0, 0.76, 0.186);
  const flushBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.024, 16), mats.chromeMirror);
  flushBezel.rotation.x = Math.PI * 0.5;
  flushBezel.position.set(0, 0.76, 0.196);
  g.add(flushBezel);
  const flushBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.034, 14), mats.chromeMirror);
  flushBtn.rotation.x = Math.PI * 0.5;
  flushBtn.position.set(0, 0.76, 0.204);
  g.add(flushBtn);
  for (const vx of [-0.12, 0.12]) {
    const vScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.026, 6), mats.chromeMirror);
    vScrew.rotation.x = Math.PI * 0.5;
    vScrew.position.set(vx, 0.76, 0.19);
    g.add(vScrew);
  }

  // 10. Recessed cylindrical stainless toilet-paper cubby on right side of chase with rolled bezel, cardboard core & paper tail
  const tpPocket = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.06, 16), mats.securitySteelDark);
  tpPocket.rotation.z = Math.PI * 0.5;
  tpPocket.position.set(0.345, 0.54, 0.02);
  g.add(tpPocket);
  const tpBezelRing = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.01, 10, 20), mats.chromeMirror);
  tpBezelRing.rotation.y = Math.PI * 0.5;
  tpBezelRing.position.set(0.364, 0.54, 0.02);
  g.add(tpBezelRing);
  const tpRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.105, 16), mats.paperWhite);
  tpRoll.rotation.x = Math.PI * 0.5;
  tpRoll.position.set(0.362, 0.54, 0.02);
  g.add(tpRoll);
  const tpCore = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.108, 12), mats.cardboardBrown);
  tpCore.rotation.x = Math.PI * 0.5;
  tpCore.position.set(0.362, 0.54, 0.02);
  g.add(tpCore);
  const tpTail = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.085, 0.098), mats.paperWhite);
  tpTail.rotation.z = 0.18;
  tpTail.position.set(0.395, 0.495, 0.02);
  g.add(tpTail);

  // Soft AO floor contact shadow grounding chase & toilet pedestal
  const aoDisc = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.05), mats.aoCircleMat);
  aoDisc.name = `${name}_AOFloorShadow`;
  aoDisc.rotation.x = -Math.PI * 0.5;
  aoDisc.position.set(0, 0.026, 0.25);
  g.add(aoDisc);

  return g;
}

/**
 * AAA 1:1 Institutional Stainless-Steel Wall Urinal with Sculpted Concave Trough Basin & Chrome Sloan Royal Flushometer Valve.
 */
export function buildStainlessUrinal(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // 1. Heavy stainless wall mounting flange & contoured outer shell with cylindrical vertical bullnose guards
  box(g, `${name}_BackPlate`, 0.48, 0.78, 0.045, mats.stainlessSteel, 0, 0.87, 0.022);
  box(g, `${name}_SideWingL`, 0.048, 0.68, 0.3, mats.stainlessSteel, -0.215, 0.85, 0.16);
  box(g, `${name}_SideWingR`, 0.048, 0.68, 0.3, mats.stainlessSteel, 0.215, 0.85, 0.16);
  for (const wx of [-0.215, 0.215]) {
    const wingBull = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.68, 12), mats.stainlessSteel);
    wingBull.position.set(wx, 0.85, 0.31);
    g.add(wingBull);
    const topSphere = new THREE.Mesh(new THREE.SphereGeometry(0.027, 10, 8), mats.chromeMirror);
    topSphere.position.set(wx, 1.19, 0.31);
    g.add(topSphere);
    const botSphere = new THREE.Mesh(new THREE.SphereGeometry(0.027, 10, 8), mats.chromeMirror);
    botSphere.position.set(wx, 0.51, 0.31);
    g.add(botSphere);
  }

  // Sloped anti-ligature top splash hood
  const topHood = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.08, 0.28), mats.stainlessSteel);
  topHood.rotation.x = 0.22;
  topHood.position.set(0, 1.21, 0.16);
  g.add(topHood);
  const topLipBull = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.47, 12), mats.stainlessSteel);
  topLipBull.rotation.z = Math.PI * 0.5;
  topLipBull.position.set(0, 1.18, 0.295);
  g.add(topLipBull);

  // 2. Sculpted concave half-lathe interior trough & deep lower sump basin
  const urinalBowlProfile = [
    new THREE.Vector2(0.0, 0.48),
    new THREE.Vector2(0.06, 0.485),
    new THREE.Vector2(0.14, 0.52),
    new THREE.Vector2(0.185, 0.58),
    new THREE.Vector2(0.175, 0.62),
    new THREE.Vector2(0.14, 0.62),
    new THREE.Vector2(0.11, 0.54),
    new THREE.Vector2(0.04, 0.51),
    new THREE.Vector2(0.0, 0.505),
  ];
  const urinalSumpGeo = new THREE.LatheGeometry(urinalBowlProfile, 22);
  const urinalSump = new THREE.Mesh(urinalSumpGeo, mats.stainlessSteel);
  urinalSump.name = `${name}_SculptedSumpBasin`;
  urinalSump.position.set(0, 0, 0.19);
  urinalSump.scale.set(1.18, 1.0, 1.02);
  g.add(urinalSump);

  // Rolled front lip collar around the urinal sump trough
  const lipBull = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.45, 12), mats.chromeMirror);
  lipBull.rotation.z = Math.PI * 0.5;
  lipBull.position.set(0, 0.59, 0.355);
  g.add(lipBull);

  // Concave dark inner splash back-wall (top-to-bottom LatheGeometry arc so front-face normals face +Z into the trough)
  const troughWallProfile = [
    new THREE.Vector2(0.165, 1.15),
    new THREE.Vector2(0.18, 0.92),
    new THREE.Vector2(0.17, 0.62),
    new THREE.Vector2(0.135, 0.54),
  ];
  const innerTrough = new THREE.Mesh(
    new THREE.LatheGeometry(troughWallProfile, 18, Math.PI * 0.58, Math.PI * 0.84),
    mats.securitySteelDark,
  );
  innerTrough.position.set(0, 0, 0.21);
  innerTrough.scale.set(1.12, 1.0, 0.82);
  g.add(innerTrough);

  const spreader = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.034, 0.055, 12), mats.chromeMirror);
  spreader.position.set(0, 1.13, 0.09);
  g.add(spreader);

  const drainDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    mats.chromeMirror,
  );
  drainDome.position.set(0, 0.505, 0.19);
  g.add(drainDome);

  // Tapered bottom P-trap shroud cone under urinal sump
  const trapShroud = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.055, 0.2, 14), mats.stainlessSteel);
  trapShroud.position.set(0, 0.39, 0.15);
  g.add(trapShroud);

  // 3. High-Detail Exposed Chrome Sloan Royal Flushometer Valve, Control Stop, Vacuum Breaker & Spud Nut
  const spudNut = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.028, 6), mats.chromeMirror);
  spudNut.position.set(0, 1.245, 0.12);
  g.add(spudNut);
  const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.25, 12), mats.chromeMirror);
  riser.position.set(0, 1.37, 0.12);
  g.add(riser);
  const vacBreaker = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.025, 0.065, 12), mats.chromeMirror);
  vacBreaker.position.set(0, 1.4, 0.12);
  g.add(vacBreaker);
  const valveBody = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.034, 0.095, 14), mats.chromeMirror);
  valveBody.position.set(0, 1.5, 0.12);
  g.add(valveBody);
  const valveHexCap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.025, 6), mats.chromeMirror);
  valveHexCap.position.set(0, 1.558, 0.12);
  g.add(valveHexCap);
  // Wall supply pipe, flared escutcheon & screwdriver control-stop valve
  const wallEscutcheon = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.022, 14), mats.chromeMirror);
  wallEscutcheon.rotation.x = Math.PI * 0.5;
  wallEscutcheon.position.set(-0.085, 1.5, 0.012);
  g.add(wallEscutcheon);
  const supplyArm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 10), mats.chromeMirror);
  supplyArm.rotation.x = Math.PI * 0.5;
  supplyArm.position.set(-0.085, 1.5, 0.06);
  g.add(supplyArm);
  const controlStop = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.045, 10), mats.chromeMirror);
  controlStop.position.set(-0.085, 1.5, 0.12);
  g.add(controlStop);
  const stopBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.085, 10), mats.chromeMirror);
  stopBridge.rotation.z = Math.PI * 0.5;
  stopBridge.position.set(-0.042, 1.5, 0.12);
  g.add(stopBridge);
  // Oscillating chrome flush handle with socket collar
  const handleSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.03, 10), mats.chromeMirror);
  handleSocket.rotation.z = Math.PI * 0.5;
  handleSocket.position.set(0.045, 1.48, 0.12);
  g.add(handleSocket);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.013, 0.115, 10), mats.chromeMirror);
  handle.rotation.z = Math.PI * 0.44;
  handle.position.set(0.105, 1.468, 0.12);
  g.add(handle);

  return g;
}

/**
 * AAA 1:1 Institutional Stainless Lavatory Sink with True Hollow 4-Sided Deck, Deep Concave LatheGeometry Basin,
 * Perforated Drain Strainer, Overflow Slot, Metering Push-Button Faucet, Sloped Pipe Shroud & P-Trap.
 */
export function buildLavatorySinkUnit(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // 1. Extruded Stainless Sink Counter Deck with Exact Elliptical Cutout & Shaded Concave LatheGeometry Sink Basin
  buildHollowSinkDeckWithOvalBasin(g, name, mats, 0.56, 0.16, 0.46, 0.94, 0.23, 0.24, 0.18, 0.132, 0.15);

  // Full cylindrical front & side bullnose rims + chrome corner spheres
  const sinkBullnose = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.564, 14), mats.stainlessSteel);
  sinkBullnose.rotation.z = Math.PI * 0.5;
  sinkBullnose.position.set(0, 0.9, 0.455);
  g.add(sinkBullnose);
  for (const sx of [-0.28, 0.28]) {
    const sideBull = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.45, 12), mats.stainlessSteel);
    sideBull.rotation.x = Math.PI * 0.5;
    sideBull.position.set(sx, 0.9, 0.23);
    g.add(sideBull);
    const cornerSphere = new THREE.Mesh(new THREE.SphereGeometry(0.039, 12, 10), mats.chromeMirror);
    cornerSphere.position.set(sx, 0.9, 0.455);
    g.add(cornerSphere);
  }

  // Rear backsplash with sloped anti-ligature top bullnose
  box(g, `${name}_Backsplash`, 0.56, 0.14, 0.05, mats.stainlessSteel, 0, 1.0, 0.025);
  const splashTopBull = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.564, 12), mats.stainlessSteel);
  splashTopBull.rotation.z = Math.PI * 0.5;
  splashTopBull.position.set(0, 1.07, 0.025);
  g.add(splashTopBull);

  // Rear wall anti-overflow drain slot inside the concave lavatory bowl
  box(g, `${name}_OverflowPlate`, 0.052, 0.02, 0.008, mats.chromeMirror, 0, 0.892, 0.114, false, false);
  for (const ox of [-0.014, 0, 0.014]) {
    box(g, `${name}_OverflowSlot_${ox}`, 0.006, 0.013, 0.01, mats.securitySteelDark, ox, 0.892, 0.115, false, false);
  }

  // 3. Sloped tamper-proof under-sink plumbing shroud + visible chrome P-trap waste bend & wall escutcheon
  box(g, `${name}_PipeShroud`, 0.32, 0.36, 0.24, mats.stainlessSteel, 0, 0.6, 0.13);
  const slopedShroudBottom = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.24), mats.stainlessSteel);
  slopedShroudBottom.rotation.x = -0.46;
  slopedShroudBottom.position.set(0, 0.41, 0.095);
  g.add(slopedShroudBottom);
  for (const px of [-0.16, 0.16]) {
    const shroudBead = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.36, 8), mats.chromeMirror);
    shroudBead.position.set(px, 0.6, 0.25);
    g.add(shroudBead);
  }
  box(g, `${name}_ShroudWallFlange`, 0.36, 0.48, 0.02, mats.securitySteelDark, 0, 0.56, 0.01);
  // Chrome P-trap tailpiece & wall drain arm below/inside shroud base
  const pTrapU = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.016, 10, 16, Math.PI), mats.chromeMirror);
  pTrapU.rotation.y = Math.PI * 0.5;
  pTrapU.rotation.z = Math.PI;
  pTrapU.position.set(0, 0.44, 0.18);
  g.add(pTrapU);
  const wasteWallPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 10), mats.chromeMirror);
  wasteWallPipe.rotation.x = Math.PI * 0.5;
  wasteWallPipe.position.set(0, 0.48, 0.08);
  g.add(wasteWallPipe);

  // 4. Sculpted Chrome Institutional Metering Faucet with Contoured Escutcheon, Gooseneck Spout, Aerator & H/C Push-Buttons
  box(g, `${name}_FaucetDeck`, 0.2, 0.022, 0.062, mats.chromeMirror, 0, 0.951, 0.075);
  for (const fx of [-0.1, 0.1]) {
    const deckEndCap = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.022, 12), mats.chromeMirror);
    deckEndCap.position.set(fx, 0.951, 0.075);
    g.add(deckEndCap);
  }
  const faucetBase = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.027, 0.078, 12), mats.chromeMirror);
  faucetBase.position.set(0, 0.985, 0.075);
  g.add(faucetBase);
  const spoutNeck = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), mats.chromeMirror);
  spoutNeck.position.set(0, 1.022, 0.078);
  g.add(spoutNeck);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.017, 0.145, 12), mats.chromeMirror);
  spout.rotation.x = Math.PI * 0.37;
  spout.position.set(0, 1.005, 0.142);
  g.add(spout);
  const spoutAerator = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.024, 12), mats.chromeMirror);
  spoutAerator.rotation.x = 0.12;
  spoutAerator.position.set(0, 0.972, 0.205);
  g.add(spoutAerator);
  for (const [fx, col] of [
    [-0.078, mats.firePipeRed],
    [0.078, mats.cmuWallAccentStripe],
  ] as const) {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.022, 0.018, 12), mats.chromeMirror);
    collar.position.set(fx, 0.968, 0.075);
    g.add(collar);
    const pushBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.016, 0.034, 12), mats.chromeMirror);
    pushBtn.position.set(fx, 0.978, 0.075);
    g.add(pushBtn);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.038, 10), col);
    cap.position.set(fx, 0.981, 0.075);
    g.add(cap);
  }

  // 5. Wall-mounted tamper-proof stainless steel liquid soap dispenser with rounded edges, sight-glass window & dispensing nozzle
  box(g, `${name}_SoapDispenser`, 0.11, 0.18, 0.09, mats.stainlessSteel, 0.24, 1.18, 0.05);
  for (const sx of [0.185, 0.295]) {
    const soapCorner = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), mats.stainlessSteel);
    soapCorner.position.set(sx, 1.18, 0.092);
    g.add(soapCorner);
  }
  const soapTopCap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.11, 10), mats.chromeMirror);
  soapTopCap.rotation.z = Math.PI * 0.5;
  soapTopCap.position.set(0.24, 1.27, 0.05);
  g.add(soapTopCap);
  box(g, `${name}_SoapSightGlass`, 0.018, 0.09, 0.015, mats.ballisticGlass, 0.24, 1.19, 0.093, false, false);
  box(g, `${name}_SoapPush`, 0.052, 0.038, 0.032, mats.chromeMirror, 0.24, 1.115, 0.096);
  const soapNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.028, 8), mats.chromeMirror);
  soapNozzle.rotation.x = 0.35;
  soapNozzle.position.set(0.24, 1.078, 0.088);
  g.add(soapNozzle);

  return g;
}

/**
 * AAA 1:1 Armored Stainless Inmate Wall Telephone with Keypad Graphics, Sculpted Handset & Coiled Armored Tube Cord.
 */
export function buildJailWallPhone(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Acoustic stainless steel privacy shroud / hood with cylindrical bullnose edge guards & EMT conduit feed pipe
  box(g, `${name}_BackMount`, 0.36, 0.56, 0.04, mats.securitySteelDark, 0, 0, 0.02);
  box(g, `${name}_HoodTop`, 0.38, 0.04, 0.26, mats.stainlessSteel, 0, 0.27, 0.13);
  const hoodTopBull = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.38, 10), mats.chromeMirror);
  hoodTopBull.rotation.z = Math.PI * 0.5;
  hoodTopBull.position.set(0, 0.27, 0.255);
  g.add(hoodTopBull);
  box(g, `${name}_HoodSideL`, 0.032, 0.44, 0.24, mats.stainlessSteel, -0.175, 0.06, 0.12);
  box(g, `${name}_HoodSideR`, 0.032, 0.44, 0.24, mats.stainlessSteel, 0.175, 0.06, 0.12);
  for (const hx of [-0.175, 0.175]) {
    const edgeBull = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 10), mats.chromeMirror);
    edgeBull.position.set(hx, 0.06, 0.245);
    g.add(edgeBull);
    const topUnion = new THREE.Mesh(new THREE.SphereGeometry(0.021, 8, 8), mats.chromeMirror);
    topUnion.position.set(hx, 0.27, 0.25);
    g.add(topUnion);
    const botUnion = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), mats.chromeMirror);
    botUnion.position.set(hx, -0.16, 0.245);
    g.add(botUnion);
  }
  const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 8), mats.galvanizedRack);
  conduit.position.set(0, 0.48, 0.03);
  g.add(conduit);

  // Heavy armored stainless telephone chassis with rounded vertical corner columns + textured keypad face
  box(g, `${name}_Chassis`, 0.26, 0.42, 0.12, mats.stainlessSteel, 0, -0.02, 0.08);
  for (const cx of [-0.13, 0.13]) {
    const chasCol = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 8), mats.stainlessSteel);
    chasCol.position.set(cx, -0.02, 0.135);
    g.add(chasCol);
  }
  box(g, `${name}_ChassisBezel`, 0.24, 0.36, 0.018, mats.securitySteelDark, 0.01, -0.01, 0.136);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.32), mats.phoneKeypadMat);
  face.position.set(0.01, -0.01, 0.147);
  g.add(face);

  // Left steel cradle hook + sculpted armored handset (earpiece + handle + mouthpiece)
  box(g, `${name}_Cradle`, 0.065, 0.08, 0.065, mats.chromeMirror, -0.095, 0.09, 0.15);
  const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.14, 6, 10), mats.securitySteelDark);
  handle.position.set(-0.095, 0.02, 0.178);
  g.add(handle);
  for (const hy of [0.1, -0.06]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.042, 12), mats.securitySteelDark);
    cup.rotation.x = Math.PI * 0.5;
    cup.position.set(-0.095, hy, 0.162);
    g.add(cup);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.01, 10), mats.chromeMirror);
    cap.rotation.x = Math.PI * 0.5;
    cap.position.set(-0.095, hy, 0.184);
    g.add(cap);
  }

  // Real curved TubeGeometry armored stainless steel cord looping from bottom of chassis to handset!
  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.04, -0.18, 0.13),
    new THREE.Vector3(-0.07, -0.35, 0.165),
    new THREE.Vector3(-0.125, -0.3, 0.185),
    new THREE.Vector3(-0.095, -0.08, 0.178),
  ]);
  const cordGeo = new THREE.TubeGeometry(cordCurve, 18, 0.009, 8, false);
  const cord = new THREE.Mesh(cordGeo, mats.chromeMirror);
  cord.name = `${name}_ArmoredCord`;
  g.add(cord);

  return g;
}

/**
 * AAA 1:1 Garrett-Style Walk-Through Security Magnetometer Arch inside Sally Port Intake.
 */
export function buildWalkThroughMetalDetector(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Heavy rubberized floor cable ramp threshold connecting the two sensor boots
  box(g, `${name}_CableRampThreshold`, 0.94, 0.02, 0.24, mats.rubberBaseDark, 0, 0.01, 0);
  box(g, `${name}_CableRampStripe`, 0.88, 0.022, 0.06, mats.yellowSafetyLine, 0, 0.011, 0);

  // Left & Right structural sensor columns with bolted floor boots & multi-zone LED pacing strips
  for (const sx of [-0.46, 0.46]) {
    box(g, `${name}_Foot_${sx}`, 0.14, 0.07, 0.64, mats.rubberBaseDark, sx, 0.035, 0);
    box(g, `${name}_Panel_${sx}`, 0.09, 2.08, 0.58, mats.galvanizedRack, sx, 1.07, 0);
    // Rounded bullnose front & rear edge bumpers on magnetometer columns
    for (const ez of [-0.29, 0.29]) {
      const bumper = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 2.08, 10), mats.securitySteelDark);
      bumper.position.set(sx, 1.07, ez);
      g.add(bumper);
    }
    // 5 vertical zone indicator LEDs along leading edge
    for (let zIdx = 0; zIdx < 5; zIdx++) {
      box(
        g,
        `${name}_ZoneLED_${sx}_${zIdx}`,
        0.028,
        0.16,
        0.018,
        mats.ledGreenEmissive,
        sx,
        0.48 + zIdx * 0.34,
        0.33,
        false,
        false,
      );
    }
  }
  // Top control bridge housing with rounded front/rear bullnose beams, corner spheres, recessed digital indicator screen & operator touchpad
  box(g, `${name}_HeaderBox`, 1.06, 0.24, 0.6, mats.securitySteelDark, 0, 2.16, 0);
  for (const ez of [-0.29, 0.29]) {
    const hdrBull = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1.06, 10), mats.securitySteelDark);
    hdrBull.rotation.z = Math.PI * 0.5;
    hdrBull.position.set(0, 2.26, ez);
    g.add(hdrBull);
    for (const sx of [-0.46, 0.46]) {
      const union = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), mats.chromeMirror);
      union.position.set(sx, 2.26, ez);
      g.add(union);
    }
  }
  box(g, `${name}_HeaderBevelTop`, 1.02, 0.04, 0.56, mats.galvanizedRack, 0, 2.29, 0);
  box(g, `${name}_ControlTouchpad`, 0.44, 0.14, 0.025, mats.cellBarSteel, 0, 2.16, 0.3);
  box(g, `${name}_StatusStrip`, 0.36, 0.065, 0.03, mats.ledGreenEmissive, 0, 2.17, 0.308, false, false);
  const magAo = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.92), mats.aoCircleMat);
  magAo.rotation.x = -Math.PI * 0.5;
  magAo.position.set(0, 0.013, 0);
  g.add(magAo);

  return g;
}

/**
 * AAA 1:1 12-Compartment Officer Firearm Lockbox Cabinet inside Sally Port Airlock.
 */
export function buildFirearmLockboxCabinet(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  box(g, `${name}_OuterCase`, 1.24, 0.96, 0.36, mats.securitySteelDark, 0, 0, 0);
  for (const cx of [-0.62, 0.62]) {
    const cornerPost = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.96, 10), mats.stainlessSteel);
    cornerPost.position.set(cx, 0, 0.18);
    g.add(cornerPost);
  }
  box(g, `${name}_TopHeader`, 1.26, 0.1, 0.38, mats.firePipeRed, 0, 0.45, 0.01);
  const topBull = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.27, 10), mats.stainlessSteel);
  topBull.rotation.z = Math.PI * 0.5;
  topBull.position.set(0, 0.5, 0.195);
  g.add(topBull);
  box(g, `${name}_BottomLedge`, 1.26, 0.04, 0.42, mats.stainlessSteel, 0, -0.48, 0.03);
  const botBull = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.27, 10), mats.chromeMirror);
  botBull.rotation.z = Math.PI * 0.5;
  botBull.position.set(0, -0.48, 0.24);
  g.add(botBull);
  // 4 columns x 3 rows of individual steel weapon locker doors with piano hinges, number plates & brass key cylinders
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      const dx = -0.43 + c * 0.285;
      const dy = -0.3 + r * 0.26;
      box(g, `${name}_Door_${r}_${c}`, 0.255, 0.23, 0.03, mats.stainlessSteel, dx, dy, 0.185);
      box(g, `${name}_Hinge_${r}_${c}`, 0.014, 0.22, 0.02, mats.chromeMirror, dx - 0.125, dy, 0.195);
      box(g, `${name}_NumTag_${r}_${c}`, 0.05, 0.025, 0.01, mats.securitySteelDark, dx - 0.07, dy + 0.07, 0.202);
      const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.022, 8), mats.brassGold);
      lock.rotation.x = Math.PI * 0.5;
      lock.position.set(dx + 0.08, dy, 0.205);
      g.add(lock);
      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.05, 0.025), mats.chromeMirror);
      pull.position.set(dx + 0.08, dy - 0.045, 0.21);
      g.add(pull);
    }
  }
  return g;
}

/**
 * AAA 1:1 Multi-Part CLEMIS Dual-Monitor Booking Desk Workstation behind each Check-In Window.
 */
export function buildClemisWorkstation(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Heavy steel booking desk slab with brushed stainless bullnose edges + corner union spheres + side drawer pedestals
  box(g, `${name}_DeskTop`, 2.45, 0.06, 0.88, mats.counterLaminate, 0, 0.94, 0);
  const deskBullnose = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.46, 12), mats.stainlessSteel);
  deskBullnose.rotation.z = Math.PI * 0.5;
  deskBullnose.position.set(0, 0.94, -0.44);
  g.add(deskBullnose);
  for (const sx of [-1.225, 1.225]) {
    const sideBull = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.88, 10), mats.stainlessSteel);
    sideBull.rotation.x = Math.PI * 0.5;
    sideBull.position.set(sx, 0.94, 0);
    g.add(sideBull);
    const cornerCap = new THREE.Mesh(new THREE.SphereGeometry(0.033, 10, 8), mats.chromeMirror);
    cornerCap.position.set(sx, 0.94, -0.44);
    g.add(cornerCap);
  }
  box(g, `${name}_PedestalL`, 0.48, 0.72, 0.76, mats.securitySteelDark, -0.94, 0.56, 0);
  box(g, `${name}_PedestalR`, 0.48, 0.72, 0.76, mats.securitySteelDark, 0.94, 0.56, 0);
  for (const px of [-0.94, 0.94]) {
    for (const cx of [px - 0.24, px + 0.24]) {
      const pedCol = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.72, 8), mats.stainlessSteel);
      pedCol.position.set(cx, 0.56, -0.38);
      g.add(pedCol);
    }
    for (const dy of [0.38, 0.6, 0.82]) {
      box(g, `${name}_DrawerFace_${px}_${dy}`, 0.44, 0.19, 0.014, mats.cellBarSteel, px, dy - 0.02, -0.382, false, false);
      box(g, `${name}_DrawerPull_${px}_${dy}`, 0.14, 0.022, 0.025, mats.chromeMirror, px, dy, -0.395, false, false);
    }
    const lockCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 8), mats.brassGold);
    lockCyl.rotation.x = Math.PI * 0.5;
    lockCyl.position.set(px + 0.16, 0.84, -0.386);
    g.add(lockCyl);
  }
  // Under-desk OptiPlex workstation PC tower with glowing green power indicator LED & front USB bezel
  box(g, `${name}_OptiPlexTower`, 0.18, 0.42, 0.44, mats.rubberBaseDark, 0.58, 0.43, 0.05);
  box(g, `${name}_TowerFrontVent`, 0.14, 0.24, 0.012, mats.cellBarSteel, 0.58, 0.38, -0.168, false, false);
  box(g, `${name}_TowerPowerLED`, 0.015, 0.015, 0.01, mats.ledGreenEmissive, 0.58, 0.58, -0.172, false, false);

  const deskAo = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 1.15), mats.aoCircleMat);
  deskAo.rotation.x = -Math.PI * 0.5;
  deskAo.position.set(0, 0.23, 0);
  g.add(deskAo);

  // Dual angled CLEMIS widescreen monitors on articulated dual-arm VESA desk riser stand
  box(g, `${name}_MonStandBase`, 0.38, 0.025, 0.24, mats.securitySteelDark, 0.52, 0.98, 0.08);
  const vesaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.36, 10), mats.chromeMirror);
  vesaPole.position.set(0.52, 1.15, 0.14);
  g.add(vesaPole);
  box(g, `${name}_VesaCrossbar`, 0.66, 0.035, 0.04, mats.securitySteelDark, 0.52, 1.24, 0.12);
  for (const [ox, rotY] of [
    [0.24, 0.18],
    [0.82, -0.18],
  ] as const) {
    const mon = new THREE.Group();
    mon.position.set(ox, 1.24, 0.08);
    mon.rotation.y = rotY;
    box(mon, `${name}_Bezel_${ox}`, 0.56, 0.36, 0.036, mats.securitySteelDark, 0, 0, 0);
    box(mon, `${name}_BezelTrim_${ox}`, 0.54, 0.34, 0.04, mats.cellBarSteel, 0, 0, -0.002, false, false);
    box(mon, `${name}_PowerDot_${ox}`, 0.012, 0.012, 0.01, mats.ledGreenEmissive, 0.24, -0.165, -0.022, false, false);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.51, 0.31), mats.terminalScreenMat);
    scr.position.set(0, 0, -0.024);
    scr.rotation.y = Math.PI;
    mon.add(scr);
    g.add(mon);
  }

  // Keyboard with sculpted keycap blocks, contoured ergonomic mouse with scroll wheel, mouse pad, rounded wristband printer, barcode scanner, Cisco IP phone, docket folder & mug
  box(g, `${name}_Keyboard`, 0.44, 0.022, 0.15, mats.securitySteelDark, 0.42, 0.982, -0.2);
  box(g, `${name}_KeycapsMain`, 0.31, 0.012, 0.11, mats.cellBarSteel, 0.37, 0.996, -0.195, false, false);
  box(g, `${name}_KeycapsNumpad`, 0.08, 0.012, 0.11, mats.cellBarSteel, 0.58, 0.996, -0.195, false, false);
  box(g, `${name}_MousePad`, 0.22, 0.008, 0.2, mats.rubberBaseDark, 0.8, 0.975, -0.2);
  const mouseDome = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), mats.securitySteelDark);
  mouseDome.scale.set(0.95, 0.55, 1.55);
  mouseDome.position.set(0.8, 0.988, -0.2);
  g.add(mouseDome);
  box(g, `${name}_MouseWheel`, 0.008, 0.012, 0.022, mats.chromeMirror, 0.8, 1.004, -0.175, false, false);
  box(g, `${name}_WristbandPrinter`, 0.25, 0.18, 0.28, mats.uniformWhite, -0.58, 1.06, 0.04);
  const printerFrontBull = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.25, 10), mats.securitySteelDark);
  printerFrontBull.rotation.z = Math.PI * 0.5;
  printerFrontBull.position.set(-0.58, 1.155, -0.06);
  g.add(printerFrontBull);
  box(g, `${name}_PrinterLid`, 0.23, 0.04, 0.22, mats.securitySteelDark, -0.58, 1.155, 0.05);
  box(g, `${name}_PrinterStatusLED`, 0.014, 0.014, 0.01, mats.ledGreenEmissive, -0.49, 1.12, -0.098, false, false);
  box(g, `${name}_PrinterSlot`, 0.16, 0.03, 0.04, mats.securitySteelDark, -0.58, 1.08, -0.1);
  box(g, `${name}_PrintedIDWristband`, 0.045, 0.006, 0.16, mats.paperWhite, -0.58, 1.06, -0.16);
  // Handheld barcode scanner in weighted desk cradle
  box(g, `${name}_ScannerBase`, 0.09, 0.04, 0.11, mats.rubberBaseDark, -0.34, 0.99, 0.04);
  const scannerGun = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 0.09), mats.securitySteelDark);
  scannerGun.rotation.x = 0.45;
  scannerGun.position.set(-0.34, 1.06, 0.02);
  g.add(scannerGun);
  // Cisco-style desktop IP phone on left corner of desk + sculpted capsule handset + coiled handset cord
  box(g, `${name}_DeskIPPhone`, 0.2, 0.07, 0.18, mats.securitySteelDark, -0.96, 1.0, 0.12);
  const ipHandset = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.15, 6, 8), mats.rubberBaseDark);
  ipHandset.rotation.x = Math.PI * 0.5;
  ipHandset.position.set(-0.92, 1.045, 0.12);
  g.add(ipHandset);
  const ipCordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.92, 1.03, 0.02),
    new THREE.Vector3(-0.96, 0.96, -0.04),
    new THREE.Vector3(-1.02, 0.99, 0.02),
  ]);
  const ipCord = new THREE.Mesh(new THREE.TubeGeometry(ipCordCurve, 10, 0.006, 6, false), mats.rubberBaseDark);
  g.add(ipCord);
  // Desktop multi-sheet arrest-report document scanner (Fujitsu ScanSnap style) with angled paper feed chute
  box(g, `${name}_DocScannerBase`, 0.28, 0.14, 0.16, mats.securitySteelDark, 0.96, 1.04, 0.12);
  const feedChute = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.02), mats.cellBarSteel);
  feedChute.rotation.x = -0.38;
  feedChute.position.set(0.96, 1.15, 0.17);
  g.add(feedChute);
  const scanSheet = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.18, 0.006), mats.paperWhite);
  scanSheet.rotation.x = -0.38;
  scanSheet.position.set(0.96, 1.17, 0.16);
  g.add(scanSheet);
  // Brass & black-enamel Deputy Nameplate on front edge of booking desk
  box(g, `${name}_DeputyNameplateBlock`, 0.24, 0.045, 0.04, mats.brassGold, -0.24, 0.99, 0.34);
  box(g, `${name}_DeputyNameplateFace`, 0.22, 0.035, 0.015, mats.securitySteelDark, -0.24, 0.99, 0.36);
  // Stack of yellow property intake envelopes & clipboard
  box(g, `${name}_DocketStack`, 0.26, 0.045, 0.34, mats.yellowSafetyLine, -0.12, 0.99, -0.14);
  box(g, `${name}_TopForm`, 0.22, 0.01, 0.3, mats.paperWhite, -0.12, 1.018, -0.14);
  // Desktop gooseneck intercom mic pointing toward check-in window
  const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.03, 10), mats.securitySteelDark);
  micBase.position.set(-0.24, 0.985, 0.24);
  g.add(micBase);
  const micStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 8), mats.chromeMirror);
  micStem.rotation.x = -0.35;
  micStem.position.set(-0.24, 1.11, 0.2);
  g.add(micStem);
  const micFoam = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), mats.rubberBaseDark);
  micFoam.position.set(-0.24, 1.24, 0.15);
  g.add(micFoam);
  // Coffee mug with curved Torus handle
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.04, 0.1, 12), mats.deputyNavy);
  mug.position.set(-0.88, 1.02, -0.18);
  g.add(mug);
  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 6, 10), mats.deputyNavy);
  mugHandle.position.set(-0.84, 1.02, -0.18);
  g.add(mugHandle);

  return g;
}

/**
 * AAA 1:1 Concentric-Ring Ballistic Speak-Thru Grille & Recessed Stainless Pass-Through Deal Tray
 * with Intake Clipboard & Tethered Security Pen on the Booking Counter.
 */
export function buildBallisticWindowHardware(
  mats: OaklandJailMaterials,
  name: string,
  includeClipboard: boolean,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Multi-ring brushed stainless steel voice speak-thru acoustic grille offset beside deputy sightline (X = -0.52, Y = 1.56)
  const sx = -0.52;
  const outerRing = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.038, 22), mats.stainlessSteel);
  outerRing.rotation.x = Math.PI * 0.5;
  outerRing.position.set(sx, 1.56, 0);
  g.add(outerRing);
  const outerBezel = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.006, 8, 22), mats.chromeMirror);
  outerBezel.position.set(sx, 1.56, 0.02);
  g.add(outerBezel);
  const baffleRing = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.005, 8, 18), mats.securitySteelDark);
  baffleRing.position.set(sx, 1.56, 0.021);
  g.add(baffleRing);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.0045, 8, 16), mats.securitySteelDark);
  innerRing.position.set(sx, 1.56, 0.022);
  g.add(innerRing);
  const centerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.044, 12), mats.chromeMirror);
  centerCap.rotation.x = Math.PI * 0.5;
  centerCap.position.set(sx, 1.56, 0);
  g.add(centerCap);
  // 8 perimeter tamper-proof fastener rivets around the ballistic speak-thru housing
  for (let b = 0; b < 8; b++) {
    const ang = (b * Math.PI * 2) / 8;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.042, 6), mats.securitySteelDark);
    bolt.rotation.x = Math.PI * 0.5;
    bolt.position.set(sx + Math.cos(ang) * 0.058, 1.56 + Math.sin(ang) * 0.058, 0);
    g.add(bolt);
  }

  // Sculpted stainless-steel recessed pass-through document & ID deal tray with cylindrical bullnose lips (at Y = 1.135)
  box(g, `${name}_TrayOuterLip`, 0.58, 0.026, 0.48, mats.stainlessSteel, 0, 1.135, 0.08);
  for (const tz of [-0.16, 0.32]) {
    const trayBull = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.585, 10), mats.chromeMirror);
    trayBull.rotation.z = Math.PI * 0.5;
    trayBull.position.set(0, 1.138, tz);
    g.add(trayBull);
  }
  box(g, `${name}_TrayRecess`, 0.46, 0.02, 0.36, mats.securitySteelDark, 0, 1.142, 0.08, false, false);
  box(g, `${name}_TrayDividerBar`, 0.5, 0.042, 0.04, mats.chromeMirror, 0, 1.155, 0.01);

  if (includeClipboard) {
    // Intake clipboard with booking sheet & tethered security pen sitting beside the tray
    const clip = new THREE.Group();
    clip.position.set(0.56, 1.14, 0.34);
    clip.rotation.y = -0.22;
    box(clip, `${name}_ClipBoard`, 0.24, 0.012, 0.33, mats.clipboardWood, 0, 0, 0);
    box(clip, `${name}_ClipPaper`, 0.21, 0.008, 0.29, mats.paperWhite, 0, 0.01, 0.01);
    box(clip, `${name}_ClipClamp`, 0.1, 0.022, 0.04, mats.chromeMirror, 0, 0.016, -0.13);
    // Security chain pen lying across clipboard + adhesive counter anchor base
    const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.005, 0.15, 8), mats.securitySteelDark);
    pen.rotation.z = 1.15;
    pen.rotation.y = 0.35;
    pen.position.set(0.06, 0.02, 0.04);
    clip.add(pen);
    const penBase = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.025, 10), mats.securitySteelDark);
    penBase.position.set(0.18, 0.008, -0.08);
    clip.add(penBase);
    g.add(clip);
  }

  return g;
}

// Shared reusable LatheGeometry profiles for AAA human characters (built once, zero per-instance geometry bloat)
const TORSO_LATHE_GEO = (() => {
  const pts = [
    new THREE.Vector2(0.0, -0.25),
    new THREE.Vector2(0.145, -0.245), // pelvis / hip hem
    new THREE.Vector2(0.142, -0.14), // lower waist
    new THREE.Vector2(0.136, -0.05), // tapered natural waist
    new THREE.Vector2(0.152, 0.06), // lower ribcage
    new THREE.Vector2(0.168, 0.16), // chest / pecs
    new THREE.Vector2(0.162, 0.225), // upper clavicles
    new THREE.Vector2(0.088, 0.258), // trapezius neck base
    new THREE.Vector2(0.0, 0.262),
  ];
  const geo = new THREE.LatheGeometry(pts, 16);
  geo.computeVertexNormals();
  return geo;
})();

const HEAD_LATHE_GEO = (() => {
  const pts = [
    new THREE.Vector2(0.0, -0.106), // chin bottom
    new THREE.Vector2(0.036, -0.098), // rounded chin
    new THREE.Vector2(0.068, -0.072), // tapered jawline
    new THREE.Vector2(0.086, -0.032), // cheeks
    new THREE.Vector2(0.096, 0.015), // temples
    new THREE.Vector2(0.099, 0.058), // upper cranium
    new THREE.Vector2(0.084, 0.095), // crown curve
    new THREE.Vector2(0.045, 0.114),
    new THREE.Vector2(0.0, 0.118), // top of skull
  ];
  const geo = new THREE.LatheGeometry(pts, 16);
  geo.computeVertexNormals();
  return geo;
})();

// Tightly tailored outer-offset hair cap matching HEAD_LATHE_GEO (+0.005m clearance so hair reads natural rather than helmet-thick)
const HAIR_CAP_LATHE_GEO = (() => {
  const pts = [
    new THREE.Vector2(0.0955, 0.034), // tapered hairline rim (sits cleanly above eyebrows when tilted back)
    new THREE.Vector2(0.1035, 0.058), // temple volume
    new THREE.Vector2(0.1015, 0.082), // upper sides
    new THREE.Vector2(0.0885, 0.102), // crown curve
    new THREE.Vector2(0.052, 0.119),
    new THREE.Vector2(0.0, 0.1235), // natural hair crown top
  ];
  const geo = new THREE.LatheGeometry(pts, 16);
  geo.computeVertexNormals();
  return geo;
})();

function hashNameSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Shared AAA anatomically sculpted human head with contoured jawline (LatheGeometry),
 * sloped nose bridge, natural-proportion recessed eyes & brows, subtle lips, sculpted ears,
 * tapered neck, and outer-fitted LatheGeometry hair caps or ribbed knit beanie.
 */
function buildSculptedCharacterHead(
  mats: OaklandJailMaterials,
  skinMat: THREE.Material,
  hairMat: THREE.Material,
  hairStyle: 0 | 1 | 2 | 3,
  beanieMat?: THREE.Material,
): THREE.Group {
  const headRoot = new THREE.Group();

  // Tapered anatomical neck + sternocleidomastoid collar base
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.064, 0.115, 12), skinMat);
  neck.position.set(0, -0.105, -0.004);
  neck.castShadow = true;
  headRoot.add(neck);

  // Smooth LatheGeometry cranium + tapered jawline & chin (scaled slightly deeper front-to-back)
  const skull = new THREE.Mesh(HEAD_LATHE_GEO, skinMat);
  skull.scale.set(0.95, 1.0, 1.07);
  skull.castShadow = true;
  skull.receiveShadow = true;
  headRoot.add(skull);

  // Subtle sculpted brow ridge
  const browBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.068, 4, 8), skinMat);
  browBridge.rotation.z = Math.PI * 0.5;
  browBridge.position.set(0, 0.026, 0.09);
  headRoot.add(browBridge);

  // Natural human-proportion eyes: subtle recessed sclera + dark iris + thin shaped eyebrows
  for (const ex of [-0.03, 0.03]) {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.0074, 10, 8), mats.eyeSclera);
    sclera.scale.set(1.18, 0.62, 0.48);
    sclera.position.set(ex, 0.011, 0.0925);
    headRoot.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0049, 8, 6), mats.hairDark);
    iris.scale.set(1.0, 0.95, 0.48);
    iris.position.set(ex, 0.011, 0.096);
    headRoot.add(iris);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.003, 0.021, 4, 6), hairMat);
    brow.rotation.z = Math.PI * 0.5 + (ex < 0 ? 0.06 : -0.06);
    brow.position.set(ex, 0.028, 0.096);
    headRoot.add(brow);
  }

  // Sculpted sloped nose bridge + rounded tip
  const noseBridge = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.042, 6), skinMat);
  noseBridge.rotation.x = 0.24;
  noseBridge.position.set(0, -0.007, 0.099);
  headRoot.add(noseBridge);
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 6), skinMat);
  noseTip.scale.set(1.16, 0.85, 0.95);
  noseTip.position.set(0, -0.021, 0.106);
  headRoot.add(noseTip);

  // Subtle natural mouth crease
  const mouthLine = new THREE.Mesh(new THREE.CapsuleGeometry(0.0032, 0.026, 4, 6), mats.hairBrown);
  mouthLine.rotation.z = Math.PI * 0.5;
  mouthLine.position.set(0, -0.048, 0.089);
  headRoot.add(mouthLine);

  // Anatomically angled ears on left & right temples
  for (const ex of [-0.091, 0.091]) {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.024, 5, 8), skinMat);
    ear.scale.set(0.48, 1.0, 0.78);
    ear.rotation.z = ex < 0 ? 0.16 : -0.16;
    ear.position.set(ex, -0.004, -0.006);
    headRoot.add(ear);
  }

  // Varied realistic hair silhouettes (strictly outer-fitted HAIR_CAP_LATHE_GEO tilted -0.22 rad so hairline sits high on forehead & covers nape)
  if (hairStyle === 3 && beanieMat) {
    const beanieCrown = new THREE.Mesh(HAIR_CAP_LATHE_GEO, beanieMat);
    beanieCrown.scale.set(0.98, 1.08, 1.1);
    beanieCrown.rotation.x = -0.22;
    beanieCrown.position.set(0, 0.004, -0.006);
    beanieCrown.castShadow = true;
    headRoot.add(beanieCrown);

    const beanieCuff = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.017, 8, 18), beanieMat);
    beanieCuff.rotation.x = Math.PI * 0.5 - 0.22;
    beanieCuff.scale.set(0.99, 1.1, 1.0);
    beanieCuff.position.set(0, 0.042, -0.006);
    headRoot.add(beanieCuff);
  } else {
    const hairBase = new THREE.Mesh(HAIR_CAP_LATHE_GEO, hairMat);
    hairBase.scale.set(0.96, 1.01, 1.09);
    hairBase.rotation.x = -0.22;
    hairBase.position.set(0, 0.002, -0.005);
    hairBase.castShadow = true;
    headRoot.add(hairBase);

    // Back-of-head tapered fade nape cover
    const backNape = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), hairMat);
    backNape.scale.set(0.95, 0.82, 0.75);
    backNape.position.set(0, 0.005, -0.044);
    headRoot.add(backNape);

    if (hairStyle === 1) {
      // Textured short curly / cropped top volume
      const crownTop = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.048, 6, 10), hairMat);
      crownTop.rotation.x = Math.PI * 0.5;
      crownTop.scale.set(1.26, 0.68, 0.85);
      crownTop.position.set(0, 0.105, -0.006);
      crownTop.castShadow = true;
      headRoot.add(crownTop);
    } else if (hairStyle === 2) {
      // Classic side-parted / swept-back top volume
      const sweep = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.086, 6, 10), hairMat);
      sweep.rotation.x = Math.PI * 0.46;
      sweep.rotation.z = 0.22;
      sweep.scale.set(1.38, 0.62, 1.0);
      sweep.position.set(0.015, 0.112, 0.012);
      headRoot.add(sweep);
    }
  }

  return headRoot;
}

/**
 * Shared sculpted human hand (palm + thumb + curled fingers) replacing oval sphere hands.
 */
function buildSculptedHand(skinMat: THREE.Material, side: -1 | 1): THREE.Group {
  const h = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.024, 0.068), skinMat);
  palm.castShadow = true;
  h.add(palm);
  const fingers = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.04, 4, 8), skinMat);
  fingers.rotation.z = Math.PI * 0.5;
  fingers.position.set(0, -0.008, 0.044);
  h.add(fingers);
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.032, 4, 6), skinMat);
  thumb.rotation.x = Math.PI * 0.42;
  thumb.rotation.y = side * -0.45;
  thumb.position.set(-side * 0.034, -0.004, 0.018);
  h.add(thumb);
  return h;
}

/**
 * Shared sculpted inmate footwear:
 * - Orange county inmates: Bob Barker orange foam slides over ribbed white institutional tube socks
 * - Civilian inmates: Layered street sneakers with white vulcanized midsole, stitched upper, tongue & laces
 */
function buildInmateFootwear(
  mats: OaklandJailMaterials,
  isCountySlide: boolean,
  side: -1 | 1,
): THREE.Group {
  const f = new THREE.Group();
  if (isCountySlide) {
    // Ribbed white institutional tube sock inside contoured orange rubber jail sandal
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.024, 0.235), mats.jumpsuitOrangeTrim);
    sole.position.set(0, 0.012, 0.03);
    sole.castShadow = true;
    f.add(sole);
    const soleToe = new THREE.Mesh(new THREE.CylinderGeometry(0.049, 0.049, 0.024, 12), mats.jumpsuitOrangeTrim);
    soleToe.position.set(0, 0.012, 0.145);
    f.add(soleToe);
    const soleHeel = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.024, 10), mats.jumpsuitOrangeTrim);
    soleHeel.position.set(0, 0.012, -0.082);
    f.add(soleHeel);

    // White tube sock foot & ankle rising smoothly into the trouser cuff
    const sockFoot = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.14, 6, 10), mats.uniformWhite);
    sockFoot.rotation.x = Math.PI * 0.5;
    sockFoot.scale.set(1.02, 1.0, 0.78);
    sockFoot.position.set(0, 0.046, 0.042);
    f.add(sockFoot);
    const sockAnkle = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.042, 0.09, 10), mats.uniformWhite);
    sockAnkle.position.set(0, 0.075, -0.025);
    f.add(sockAnkle);

    // Curved orange rubber slide vamp strap arching cleanly across the sock
    const strap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.052, 0.095, 12, 1, false, -Math.PI * 0.55, Math.PI * 1.1),
      mats.jumpsuitOrange,
    );
    strap.rotation.x = Math.PI * 0.5;
    strap.rotation.z = Math.PI * 0.5;
    strap.position.set(0, 0.044, 0.068);
    strap.castShadow = true;
    f.add(strap);
  } else {
    // Civilian low-top street sneaker with crisp white vulcanized midsole, contoured upper, toe box & lace vamp
    const midsole = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.028, 0.22), mats.paperWhite);
    midsole.position.set(0, 0.014, 0.03);
    midsole.castShadow = true;
    f.add(midsole);
    const midsoleToe = new THREE.Mesh(new THREE.CylinderGeometry(0.051, 0.051, 0.028, 12), mats.paperWhite);
    midsoleToe.position.set(0, 0.014, 0.138);
    f.add(midsoleToe);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.094, 0.058, 0.185), mats.rubberBaseDark);
    upper.position.set(0, 0.054, 0.015);
    upper.castShadow = true;
    f.add(upper);
    const toeBox = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 8), mats.rubberBaseDark);
    toeBox.scale.set(0.98, 0.68, 1.3);
    toeBox.position.set(0, 0.046, 0.125);
    f.add(toeBox);
    const collarPad = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.014, 8, 14), mats.cellBarSteel);
    collarPad.rotation.x = Math.PI * 0.5;
    collarPad.scale.set(0.92, 1.15, 1.0);
    collarPad.position.set(0, 0.088, -0.025);
    f.add(collarPad);
    // White lace bars on vamp
    for (let l = 0; l < 3; l++) {
      const lace = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.008, 0.01), mats.paperWhite);
      lace.position.set(0, 0.082 - l * 0.008, 0.038 + l * 0.022);
      f.add(lace);
    }
    const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.018, 0.095), mats.paperWhite);
    sideStripe.position.set(side * 0.048, 0.052, 0.025);
    f.add(sideStripe);
  }
  return f;
}

/**
 * Shared sculpted anatomical torso garment (Orange County Jail V-neck jumpsuit or civilian hoodie/jacket/tee).
 */
function buildInmateGarmentTorso(
  mats: OaklandJailMaterials,
  name: string,
  outfit: 'orange' | 'civilian_hoodie' | 'civilian_jacket' | 'white_tee',
  topMat: THREE.Material,
  pantMat: THREE.Material,
): THREE.Group {
  const t = new THREE.Group();

  // Anatomically contoured LatheGeometry chest/ribcage/waist torso (scaled for broad male shoulders)
  const core = new THREE.Mesh(TORSO_LATHE_GEO, topMat);
  core.scale.set(1.24, 1.04, 0.72);
  core.castShadow = true;
  core.receiveShadow = true;
  t.add(core);

  // Pelvis / seat transition block joining torso smoothly into the thighs
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.174, 0.12, 14), pantMat);
  pelvis.scale.set(1.16, 1.0, 0.72);
  pelvis.position.set(0, -0.26, 0);
  pelvis.castShadow = true;
  t.add(pelvis);

  // Rounded deltoid shoulder caps so arms attach cleanly with realistic tailored shoulder seams
  for (const sx of [-0.195, 0.195]) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), topMat);
    shoulder.scale.set(0.95, 1.05, 0.92);
    shoulder.position.set(sx, 0.19, 0);
    shoulder.castShadow = true;
    t.add(shoulder);
  }

  // White cotton crew-neck undershirt visible at collar
  const underCollar = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.011, 8, 16), mats.uniformWhite);
  underCollar.rotation.x = Math.PI * 0.5;
  underCollar.position.set(0, 0.252, 0.005);
  t.add(underCollar);

  if (outfit === 'orange') {
    // V-neck orange jumpsuit lapel trim revealing a tailored white undershirt collar
    const vTee = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.085, 4), mats.uniformWhite);
    vTee.rotation.x = Math.PI;
    vTee.rotation.y = Math.PI * 0.25;
    vTee.scale.set(0.92, 0.92, 0.18);
    vTee.position.set(0, 0.222, 0.102);
    t.add(vTee);

    for (const side of [-1, 1] as const) {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.105, 0.012), mats.jumpsuitOrangeTrim);
      lapel.rotation.z = side * 0.42;
      lapel.position.set(side * 0.028, 0.22, 0.111);
      t.add(lapel);
    }

    // Center velcro/button storm placket seam + elasticized waist band gathering seam
    box(t, `${name}_Placket`, 0.026, 0.36, 0.014, mats.jumpsuitOrangeTrim, 0, -0.02, 0.116, false, false);
    const waistSeam = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.16, 0.042, 14), mats.jumpsuitOrangeTrim);
    waistSeam.scale.set(1.18, 1.0, 0.74);
    waistSeam.position.set(0, -0.2, 0);
    t.add(waistSeam);

    // Stitched left breast pocket + printed "OCJ INTAKE ID #04182" tag
    box(t, `${name}_ChestPocket`, 0.088, 0.092, 0.016, mats.jumpsuitOrangeTrim, 0.092, 0.105, 0.114, false, false);
    const tagMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.072, 0.036), mats.inmateChestTagMat);
    tagMesh.position.set(0.092, 0.126, 0.124);
    t.add(tagMesh);

    // Back "OAKLAND CO. JAIL · INMATE" stencil decal across upper shoulder blades
    const backStencil = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.145), mats.inmateBackStencilMat);
    backStencil.rotation.y = Math.PI;
    backStencil.position.set(0, 0.115, -0.123);
    t.add(backStencil);
  } else if (outfit === 'civilian_hoodie') {
    // Draped hoodie collar/hood resting behind neck + white drawstring cords + front kangaroo pocket + ribbed hem
    const drapedHood = new THREE.Mesh(new THREE.TorusGeometry(0.096, 0.036, 8, 14), topMat);
    drapedHood.rotation.x = Math.PI * 0.38;
    drapedHood.position.set(0, 0.23, -0.045);
    t.add(drapedHood);
    for (const dx of [-0.032, 0.032]) {
      const string = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.15, 6), mats.paperWhite);
      string.position.set(dx, 0.15, 0.122);
      t.add(string);
    }
    box(t, `${name}_KangarooPocket`, 0.22, 0.12, 0.026, mats.securitySteelDark, 0, -0.09, 0.106, false, false);
    const hemRib = new THREE.Mesh(new THREE.CylinderGeometry(0.158, 0.156, 0.048, 14), mats.rubberBaseDark);
    hemRib.scale.set(1.18, 1.0, 0.74);
    hemRib.position.set(0, -0.21, 0);
    t.add(hemRib);
  } else if (outfit === 'civilian_jacket') {
    // Folded field-jacket collar + brass/chrome zipper track + dual flap chest pockets + waist hem
    const jCollar = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 8, 14), topMat);
    jCollar.rotation.x = Math.PI * 0.5;
    jCollar.position.set(0, 0.248, -0.005);
    t.add(jCollar);
    box(t, `${name}_ZipperTrack`, 0.014, 0.42, 0.014, mats.chromeMirror, 0, 0.01, 0.118, false, false);
    for (const px of [-0.092, 0.092]) {
      box(t, `${name}_JacketPocket_${px}`, 0.078, 0.088, 0.018, mats.securitySteelDark, px, 0.095, 0.112, false, false);
    }
  } else {
    // White tee tucked into denim waistband with dark leather belt
    const waistBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.038, 14), mats.rubberBaseDark);
    waistBelt.scale.set(1.18, 1.0, 0.74);
    waistBelt.position.set(0, -0.21, 0);
    t.add(waistBelt);
  }

  return t;
}

/**
 * AAA 1:1 Anatomically Sculpted Humanoid Detainee Figure with woven twill PBR clothing,
 * LatheGeometry torso & head, varied hairstyles, V-neck jumpsuit lapels, OCJ ID chest tag,
 * back stencil, articulated knees & sleeves, sculpted hands, and county slides over white tube socks.
 */
export function buildDetaineeFigure(
  mats: OaklandJailMaterials,
  name: string,
  pose: 'seated' | 'standing' | 'leaning' | 'on_phone' | 'sleeping_bench' | 'sleeping_floor',
  outfit: 'orange' | 'civilian_hoodie' | 'civilian_jacket' | 'white_tee',
  skinIndex: 0 | 1 | 2,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const seed = hashNameSeed(name);
  const skinMat = skinIndex === 0 ? mats.skinToneA : skinIndex === 1 ? mats.skinToneB : mats.skinToneC;
  const hairMat = skinIndex === 1 || skinIndex === 2 ? mats.hairDark : seed % 3 === 0 ? mats.hairDark : mats.hairBrown;
  const topMat =
    outfit === 'orange'
      ? mats.jumpsuitOrange
      : outfit === 'civilian_hoodie'
        ? mats.civilianHoodieDark
        : outfit === 'civilian_jacket'
          ? mats.civilianJacketOlive
          : mats.uniformWhite;
  const pantMat = outfit === 'orange' ? mats.jumpsuitOrange : mats.civilianDenim;
  const sleeveCuffMat = outfit === 'orange' ? mats.jumpsuitOrangeTrim : topMat;
  const isShortSleeve = outfit === 'orange' || outfit === 'white_tee';
  const hairStyle: 0 | 1 | 2 | 3 =
    outfit === 'civilian_hoodie' && seed % 2 === 0 ? 3 : ((seed % 3) as 0 | 1 | 2);
  const headYaw = (((seed >> 4) % 11) - 5) * 0.038; // subtle natural head-turn variety (-0.19..+0.19 rad)

  const mountHead = (hy: number, hz: number, tiltX = 0) => {
    const headGrp = buildSculptedCharacterHead(
      mats,
      skinMat,
      hairMat,
      hairStyle,
      outfit === 'civilian_hoodie' ? mats.civilianHoodieDark : mats.securitySteelDark,
    );
    headGrp.position.set(0, hy, hz);
    headGrp.rotation.set(tiltX, headYaw, 0);
    g.add(headGrp);
  };

  if (pose === 'sleeping_bench' || pose === 'sleeping_floor') {
    const baseY = pose === 'sleeping_bench' ? 0.48 : 0.0;
    const isFloor = pose === 'sleeping_floor';
    const bodyY = baseY + (isFloor ? 0.14 : 0.115);

    if (isFloor) {
      if (skinIndex !== 2) {
        box(g, `${name}_FloorVinylMat`, 0.66, 0.045, 1.82, mats.mattressVinyl, 0, 0.024, 0);
        for (const mx of [-0.33, 0.33]) {
          const matEdgeZ = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.82, 8), mats.mattressVinyl);
          matEdgeZ.rotation.x = Math.PI * 0.5;
          matEdgeZ.position.set(mx, 0.024, 0);
          g.add(matEdgeZ);
        }
        for (const mz of [-0.91, 0.91]) {
          const matEdgeX = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.66, 8), mats.mattressVinyl);
          matEdgeX.rotation.z = Math.PI * 0.5;
          matEdgeX.position.set(0, 0.024, mz);
          g.add(matEdgeX);
        }
      }
      const floorAo = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 2.05), mats.aoCircleMat);
      floorAo.name = `${name}_SleepAO`;
      floorAo.rotation.x = -Math.PI * 0.5;
      floorAo.position.set(0, 0.013, 0);
      g.add(floorAo);
    }

    // Articulated curled horizontal legs + hemmed cuffs + sculpted county slides/sneakers
    for (const [lx, kz] of [
      [-0.088, 0.44],
      [0.095, 0.4],
    ] as const) {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.064, 0.56, 6, 10), pantMat);
      leg.rotation.x = Math.PI * 0.5;
      leg.rotation.z = lx < 0 ? 0.1 : -0.06;
      leg.position.set(lx, bodyY, kz);
      leg.castShadow = true;
      g.add(leg);

      const foot = buildInmateFootwear(mats, outfit === 'orange', lx < 0 ? -1 : 1);
      foot.rotation.x = Math.PI * 0.5;
      foot.position.set(lx * 1.12, bodyY + 0.01, kz + 0.35);
      g.add(foot);
    }

    // Sculpted LatheGeometry torso lying horizontally
    const torsoGrp = buildInmateGarmentTorso(mats, name, outfit, topMat, pantMat);
    torsoGrp.rotation.x = -Math.PI * 0.5;
    torsoGrp.position.set(0, bodyY + 0.02, -0.16);
    g.add(torsoGrp);

    // Sculpted draped woven county wool blanket with folded top collar roll
    const blanketMain = new THREE.Mesh(new THREE.CapsuleGeometry(0.185, 0.58, 8, 12), mats.blanketGray);
    blanketMain.name = `${name}_CountyBlanket`;
    blanketMain.scale.set(1.32, 0.42, 1.0);
    blanketMain.rotation.x = Math.PI * 0.5;
    blanketMain.rotation.z = 0.05;
    blanketMain.position.set(0.01, bodyY + 0.075, 0.14);
    blanketMain.castShadow = true;
    g.add(blanketMain);
    const blanketFold = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.44, 10), mats.blanketGray);
    blanketFold.rotation.z = Math.PI * 0.5;
    blanketFold.position.set(0.01, bodyY + 0.11, -0.2);
    g.add(blanketFold);

    // Curled pillow arm + resting chest arm
    const pillowArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.24, 6, 8), topMat);
    pillowArm.rotation.z = Math.PI * 0.46;
    pillowArm.position.set(-0.12, bodyY - 0.01, -0.44);
    g.add(pillowArm);
    const otherArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.24, 6, 8), topMat);
    otherArm.rotation.x = Math.PI * 0.48;
    otherArm.rotation.z = 0.35;
    otherArm.position.set(0.18, bodyY + 0.05, -0.12);
    g.add(otherArm);

    // Sculpted head resting sideways on curled arm
    const sleepHead = buildSculptedCharacterHead(
      mats,
      skinMat,
      hairMat,
      hairStyle,
      outfit === 'civilian_hoodie' ? mats.civilianHoodieDark : mats.securitySteelDark,
    );
    sleepHead.rotation.set(-Math.PI * 0.5, 0, 0.42);
    sleepHead.position.set(0.01, bodyY + 0.045, -0.53);
    g.add(sleepHead);

    return g;
  }

  if (pose === 'seated') {
    const leanVar = (((seed >> 2) % 7) - 3) * 0.028; // natural hunch/upright posture variety (-0.08..+0.08 rad)
    const twistVar = (((seed >> 5) % 7) - 3) * 0.024; // subtle torso turn (-0.07..+0.07 rad)
    const kneeSplayVar = (((seed >> 8) % 5) - 2) * 0.012; // subtle relaxed knee separation variance

    // Anatomically grounded seated posture on 0.48m concrete/stainless holding bench
    for (const side of [-1, 1] as const) {
      const lx = side * (0.118 + kneeSplayVar);
      // Tapered trouser thigh extending from pelvis to sculpted bent knee
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.066, 0.37, 12), pantMat);
      thigh.rotation.x = Math.PI * 0.5;
      thigh.rotation.z = -side * (0.06 + kneeSplayVar * 0.7);
      thigh.position.set(lx, 0.525, 0.125);
      thigh.castShadow = true;
      thigh.receiveShadow = true;
      g.add(thigh);

      // Rounded articulated knee joint + subtle trouser crease (eliminates disconnected capsule gap!)
      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.066, 12, 10), pantMat);
      knee.scale.set(1.0, 0.96, 1.08);
      knee.position.set(lx * 1.08, 0.52, 0.305);
      knee.castShadow = true;
      g.add(knee);

      // Tapered lower trouser leg from knee down to hemmed ankle cuff
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.054, 0.39, 12), pantMat);
      shin.position.set(lx * 1.08, 0.325, 0.305);
      shin.rotation.x = 0.04;
      shin.castShadow = true;
      shin.receiveShadow = true;
      g.add(shin);

      // Rolled/hemmed trouser ankle cuff rim cleanly framing sock/shoe
      const ankleCuff = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.011, 8, 12), sleeveCuffMat);
      ankleCuff.rotation.x = Math.PI * 0.5;
      ankleCuff.position.set(lx * 1.08, 0.128, 0.298);
      g.add(ankleCuff);

      // Realistic county orange slide over white tube sock OR civilian street sneaker
      const foot = buildInmateFootwear(mats, outfit === 'orange', side);
      foot.position.set(lx * 1.08, 0.0, 0.305);
      foot.rotation.y = side * (0.08 + kneeSplayVar * 1.4);
      g.add(foot);
    }

    // Sculpted LatheGeometry torso with subtle individual slouch/lean variety
    const torsoGrp = buildInmateGarmentTorso(mats, name, outfit, topMat, pantMat);
    torsoGrp.position.set(0, 0.84, -0.04);
    torsoGrp.rotation.set(0.12 + leanVar, twistVar, 0);
    g.add(torsoGrp);

    // Articulated upper sleeves, sleeve cuff hems, elbows, tapered forearms & sculpted hands resting on thighs
    for (const side of [-1, 1] as const) {
      const ax = side * 0.198;
      const zShift = leanVar * 0.22 + side * twistVar * 0.18;
      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.049, 0.24, 10), topMat);
      upperArm.position.set(ax, 0.89, 0.025 + zShift * 0.45);
      upperArm.rotation.x = -0.34 - leanVar * 0.4;
      upperArm.rotation.z = side * 0.07;
      upperArm.castShadow = true;
      g.add(upperArm);

      if (isShortSleeve) {
        const sleeveHem = new THREE.Mesh(new THREE.TorusGeometry(0.049, 0.01, 6, 12), sleeveCuffMat);
        sleeveHem.rotation.x = Math.PI * 0.5 - 0.34 - leanVar * 0.4;
        sleeveHem.rotation.y = side * 0.09;
        sleeveHem.position.set(ax * 1.04, 0.79, 0.062 + zShift * 0.5);
        g.add(sleeveHem);
      }

      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), isShortSleeve ? skinMat : topMat);
      elbow.position.set(ax * 1.04, 0.765, 0.074 + zShift * 0.55);
      g.add(elbow);

      const foreArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.043, 0.034, 0.24, 10),
        isShortSleeve ? skinMat : topMat,
      );
      foreArm.position.set(ax * 0.89, 0.685, 0.172 + zShift * 0.4);
      foreArm.rotation.x = -1.12;
      foreArm.rotation.z = -side * 0.24;
      foreArm.castShadow = true;
      g.add(foreArm);

      if (side > 0 && outfit === 'orange') {
        const wristband = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.038, 0.024, 10), mats.paperWhite);
        wristband.rotation.x = -1.1;
        wristband.rotation.z = -0.24;
        wristband.position.set(ax * 0.78, 0.635, 0.238 + zShift * 0.4);
        g.add(wristband);
      }

      const hand = buildSculptedHand(skinMat, side);
      hand.position.set(ax * 0.74, 0.61, 0.282 + zShift * 0.35);
      hand.rotation.set(0.28, -side * 0.28, 0);
      g.add(hand);
    }

    mountHead(1.242 - Math.abs(leanVar) * 0.06, 0.015 + leanVar * 0.22, 0.09 + leanVar * 0.75);
  } else {
    const standTwist = (((seed >> 5) % 7) - 3) * 0.022;
    const standStep = (((seed >> 2) % 5) - 2) * 0.014;

    // Standing, leaning toward cell bars, or holding wall phone receiver
    for (const side of [-1, 1] as const) {
      const lx = side * 0.112;
      const lz = side * standStep;
      // Upper trouser thigh + sculpted knee + tapered lower trouser shin + ankle cuff
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.066, 0.4, 12), pantMat);
      thigh.position.set(lx, 0.69, lz * 0.45);
      thigh.castShadow = true;
      thigh.receiveShadow = true;
      g.add(thigh);

      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), pantMat);
      knee.position.set(lx, 0.49, 0.008 + lz * 0.75);
      g.add(knee);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.054, 0.37, 12), pantMat);
      shin.position.set(lx, 0.305, lz * 0.85);
      shin.castShadow = true;
      shin.receiveShadow = true;
      g.add(shin);

      const ankleCuff = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.011, 8, 12), sleeveCuffMat);
      ankleCuff.rotation.x = Math.PI * 0.5;
      ankleCuff.position.set(lx, 0.125, lz * 0.85);
      g.add(ankleCuff);

      const foot = buildInmateFootwear(mats, outfit === 'orange', side);
      foot.position.set(lx, 0.0, 0.005 + lz * 0.85);
      foot.rotation.y = side * 0.09 + standTwist * 0.6;
      g.add(foot);
    }

    // Sculpted LatheGeometry standing torso
    const torsoGrp = buildInmateGarmentTorso(mats, name, outfit, topMat, pantMat);
    torsoGrp.position.set(0, 1.15, 0);
    torsoGrp.rotation.set(pose === 'leaning' ? 0.08 : 0, standTwist, 0);
    g.add(torsoGrp);

    for (const side of [-1, 1] as const) {
      const ax = side * 0.208;
      const isPhoneArm = pose === 'on_phone' && side < 0;

      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.053, 0.047, 0.24, 10), topMat);
      upperArm.position.set(ax, 1.21, pose === 'leaning' ? 0.08 : isPhoneArm ? 0.075 : 0.01);
      upperArm.rotation.x = pose === 'leaning' ? -0.48 : isPhoneArm ? -0.92 : -0.04;
      upperArm.rotation.z = side * 0.06;
      upperArm.castShadow = true;
      g.add(upperArm);

      if (isShortSleeve && !isPhoneArm) {
        const sleeveHem = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.01, 6, 12), sleeveCuffMat);
        sleeveHem.rotation.x = Math.PI * 0.5 + (pose === 'leaning' ? -0.48 : 0);
        sleeveHem.position.set(ax * 1.03, 1.11, pose === 'leaning' ? 0.13 : 0.015);
        g.add(sleeveHem);
      }

      const foreArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.041, 0.034, 0.23, 10),
        isShortSleeve ? skinMat : topMat,
      );
      foreArm.castShadow = true;

      const hand = buildSculptedHand(skinMat, side);
      if (isPhoneArm) {
        foreArm.position.set(ax * 0.68, 1.42, 0.14);
        foreArm.rotation.x = -2.32;
        foreArm.rotation.z = -0.35;
        hand.position.set(ax * 0.52, 1.54, 0.09);
        hand.rotation.set(-1.2, 0, -0.4);
      } else {
        foreArm.position.set(ax * 1.02, 0.98, pose === 'leaning' ? 0.21 : 0.035);
        foreArm.rotation.x = pose === 'leaning' ? -0.82 : -0.12;
        hand.position.set(ax * 1.02, pose === 'leaning' ? 0.89 : 0.84, pose === 'leaning' ? 0.31 : 0.055);
        hand.rotation.set(pose === 'leaning' ? 0.2 : 1.35, 0, -side * 0.15);
      }
      g.add(foreArm);
      g.add(hand);

      if (side > 0 && outfit === 'orange') {
        const wristband = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.024, 10), mats.paperWhite);
        wristband.position.set(ax * 1.02, pose === 'leaning' ? 0.91 : 0.88, pose === 'leaning' ? 0.27 : 0.048);
        g.add(wristband);
      }
    }

    mountHead(1.565, pose === 'leaning' ? 0.045 : 0.005, pose === 'leaning' ? 0.07 : 0);

    const footAo = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), mats.aoCircleMat);
    footAo.name = `${name}_FootAO`;
    footAo.rotation.x = -Math.PI * 0.5;
    footAo.position.set(0, 0.014, 0.02);
    g.add(footAo);
  }

  return g;
}

/**
 * Shared tailored Oakland County Sheriff's Deputy uniform torso (pleated breast pockets, buttoned flaps,
 * folded collar, dark tie + Windsor knot + brass tie bar, 5-point Sheriff star medallion, brass nameplate,
 * brass-buttoned shoulder epaulets, shoulder lapel mic, and OCSO arm patches).
 */
function buildDeputyUniformTorso(mats: OaklandJailMaterials, name: string): THREE.Group {
  const t = new THREE.Group();

  // Tailored LatheGeometry navy shirt torso
  const core = new THREE.Mesh(TORSO_LATHE_GEO, mats.deputyNavy);
  core.scale.set(1.24, 1.05, 0.74);
  core.castShadow = true;
  core.receiveShadow = true;
  t.add(core);

  // Rounded shoulder caps with gold-buttoned uniform epaulets
  for (const sx of [-0.195, 0.195]) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), mats.deputyNavy);
    shoulder.scale.set(0.95, 1.05, 0.92);
    shoulder.position.set(sx, 0.195, 0);
    shoulder.castShadow = true;
    t.add(shoulder);

    box(t, `${name}_Epaulet_${sx}`, 0.105, 0.016, 0.048, mats.deputyNavy, sx * 0.85, 0.25, 0);
    const epBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.014, 8), mats.brassGold);
    epBtn.position.set(sx * 0.6, 0.258, 0);
    t.add(epBtn);
  }

  // Crisp folded dress collar + dark necktie with Windsor knot & brass tie bar
  const collarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.088, 0.055, 12), mats.paperWhite);
  collarBase.position.set(0, 0.255, 0.005);
  t.add(collarBase);
  for (const side of [-1, 1] as const) {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.048, 0.016), mats.deputyNavy);
    lapel.rotation.z = side * 0.28;
    lapel.rotation.y = side * -0.25;
    lapel.position.set(side * 0.048, 0.242, 0.075);
    t.add(lapel);
  }
  const tieKnot = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.038, 4), mats.deputyLeather);
  tieKnot.rotation.x = Math.PI;
  tieKnot.rotation.y = Math.PI * 0.25;
  tieKnot.position.set(0, 0.228, 0.115);
  t.add(tieKnot);
  box(t, `${name}_TieBlade`, 0.036, 0.27, 0.016, mats.deputyLeather, 0, 0.075, 0.124, false, false);
  box(t, `${name}_TieClip`, 0.042, 0.009, 0.02, mats.brassGold, 0, 0.098, 0.128, false, false);

  // Pleated dual uniform breast pockets with scalloped flaps & brass buttons
  for (const px of [-0.102, 0.102]) {
    box(t, `${name}_Pocket_${px}`, 0.086, 0.095, 0.016, mats.deputyNavy, px, 0.075, 0.118, false, false);
    box(t, `${name}_PocketFlap_${px}`, 0.09, 0.026, 0.02, mats.securitySteelDark, px, 0.115, 0.122, false, false);
    const pBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.012, 8), mats.brassGold);
    pBtn.rotation.x = Math.PI * 0.5;
    pBtn.position.set(px, 0.108, 0.132);
    t.add(pBtn);
  }

  // Gold 5-point Oakland County Sheriff Star medallion on left chest + brass nameplate on right chest
  const badgeBacking = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.014, 12), mats.brassGold);
  badgeBacking.rotation.x = Math.PI * 0.5;
  badgeBacking.position.set(0.104, 0.162, 0.122);
  t.add(badgeBacking);
  const badgeFace = new THREE.Mesh(new THREE.CircleGeometry(0.032, 16), mats.sheriffSealMat);
  badgeFace.position.set(0.104, 0.162, 0.131);
  t.add(badgeFace);
  box(t, `${name}_NameTag`, 0.068, 0.02, 0.012, mats.brassGold, -0.102, 0.15, 0.124, false, false);

  // Clipped Motorola shoulder lapel speaker-mic with red emergency button
  box(t, `${name}_ShoulderMic`, 0.046, 0.068, 0.032, mats.deputyLeather, -0.158, 0.195, 0.078);
  box(t, `${name}_MicEmergBtn`, 0.014, 0.014, 0.012, mats.firePipeRed, -0.158, 0.222, 0.094, false, false);

  return t;
}

/**
 * Shared polished black tactical Sheriff duty boot with lugged outsole, heel block & laced vamp.
 */
function buildTacticalDutyBoot(mats: OaklandJailMaterials): THREE.Group {
  const b = new THREE.Group();
  const sole = new THREE.Mesh(new THREE.BoxGeometry(0.108, 0.032, 0.24), mats.rubberBaseDark);
  sole.position.set(0, 0.016, 0.025);
  sole.castShadow = true;
  b.add(sole);
  const upper = new THREE.Mesh(new THREE.BoxGeometry(0.102, 0.11, 0.2), mats.deputyLeather);
  upper.position.set(0, 0.082, 0.01);
  upper.castShadow = true;
  b.add(upper);
  const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.051, 12, 10), mats.deputyLeather);
  toeCap.scale.set(0.98, 0.72, 1.32);
  toeCap.position.set(0, 0.056, 0.122);
  b.add(toeCap);
  const ankleShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.054, 0.11, 10), mats.deputyLeather);
  ankleShaft.position.set(0, 0.135, -0.025);
  b.add(ankleShaft);
  return b;
}

/**
 * AAA 1:1 Articulated Seated Oakland County Sheriff's Deputy behind Check-In Ballistic Glass.
 * Features ergonomic 5-star rolling task chair, tailored navy Sheriff uniform with gold star medallion,
 * OCSO sleeve patches, lapel radio mic, sculpted head/hands, and arms typing at the CLEMIS workstation.
 */
export function buildDeputyFigure(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // 5-star ergonomic task chair base + twin-wheel casters + pneumatic cylinder + padded waterfall seat & backrest
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.035, 0.3), mats.securitySteelDark);
    leg.position.set(Math.sin(a) * 0.14, 0.055, Math.cos(a) * 0.14);
    leg.rotation.y = a;
    g.add(leg);
    const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.03, 8), mats.rubberBaseDark);
    caster.rotation.z = Math.PI * 0.5;
    caster.position.set(Math.sin(a) * 0.27, 0.024, Math.cos(a) * 0.27);
    g.add(caster);
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.4, 10), mats.chromeMirror);
  stem.position.set(0, 0.25, 0);
  g.add(stem);
  box(g, `${name}_ChairHeightLever`, 0.14, 0.015, 0.02, mats.chromeMirror, 0.12, 0.41, 0.05);
  box(g, `${name}_ChairSeat`, 0.48, 0.08, 0.48, mats.rubberBaseDark, 0, 0.47, 0);
  for (const sz of [-0.24, 0.24]) {
    const seatBullX = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.48, 10), mats.rubberBaseDark);
    seatBullX.rotation.z = Math.PI * 0.5;
    seatBullX.position.set(0, 0.47, sz);
    g.add(seatBullX);
  }
  for (const sx of [-0.24, 0.24]) {
    const seatBullZ = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.48, 10), mats.rubberBaseDark);
    seatBullZ.rotation.x = Math.PI * 0.5;
    seatBullZ.position.set(sx, 0.47, 0);
    g.add(seatBullZ);
    for (const sz of [-0.24, 0.24]) {
      const seatCorner = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), mats.rubberBaseDark);
      seatCorner.position.set(sx, 0.47, sz);
      g.add(seatCorner);
    }
  }
  box(g, `${name}_ChairBackSpine`, 0.09, 0.36, 0.04, mats.securitySteelDark, 0, 0.62, -0.25);
  box(g, `${name}_ChairBack`, 0.45, 0.56, 0.08, mats.rubberBaseDark, 0, 0.78, -0.22);
  const backTopBull = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 10), mats.rubberBaseDark);
  backTopBull.rotation.z = Math.PI * 0.5;
  backTopBull.position.set(0, 1.06, -0.22);
  g.add(backTopBull);
  for (const bx of [-0.225, 0.225]) {
    const backSideBull = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.56, 10), mats.rubberBaseDark);
    backSideBull.position.set(bx, 0.78, -0.22);
    g.add(backSideBull);
    const backCorner = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), mats.rubberBaseDark);
    backCorner.position.set(bx, 1.06, -0.22);
    g.add(backCorner);
  }
  for (const ax of [-0.26, 0.26]) {
    box(g, `${name}_ArmRest_${ax}`, 0.045, 0.2, 0.26, mats.securitySteelDark, ax, 0.6, -0.04);
    const armPad = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.24, 6, 8), mats.rubberBaseDark);
    armPad.rotation.x = Math.PI * 0.5;
    armPad.position.set(ax, 0.71, -0.04);
    g.add(armPad);
  }

  // Tailored Sheriff uniform torso + Sam Browne leather belt + coiled lapel mic cord
  const torsoGrp = buildDeputyUniformTorso(mats, name);
  torsoGrp.position.set(0, 0.85, 0.02);
  g.add(torsoGrp);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 14), mats.deputyLeather);
  belt.scale.set(1.16, 1.0, 0.76);
  belt.position.set(0, 0.62, 0.02);
  g.add(belt);
  const micCord = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.158, 1.02, 0.1),
    new THREE.Vector3(-0.2, 0.88, 0.12),
    new THREE.Vector3(-0.19, 0.72, 0.05),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(micCord, 10, 0.006, 6, false), mats.deputyLeather));

  // Seated uniform thighs & boots under booking desk
  for (const side of [-1, 1] as const) {
    const lx = side * 0.115;
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.066, 0.36, 10), mats.deputyNavy);
    thigh.rotation.x = Math.PI * 0.5;
    thigh.position.set(lx, 0.54, 0.15);
    g.add(thigh);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.38, 10), mats.deputyNavy);
    shin.position.set(lx, 0.34, 0.32);
    g.add(shin);
    const boot = buildTacticalDutyBoot(mats);
    boot.position.set(lx, 0.0, 0.32);
    g.add(boot);
  }

  // Arms angled forward typing at CLEMIS keyboard + OCSO shoulder patches + sculpted hands
  for (const side of [-1, 1] as const) {
    const ax = side * 0.225;
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.22, 10), mats.deputyNavy);
    upper.position.set(ax, 0.91, 0.09);
    upper.rotation.x = -0.58;
    upper.castShadow = true;
    g.add(upper);

    const patch = new THREE.Mesh(new THREE.CircleGeometry(0.036, 12), mats.sheriffSealMat);
    patch.rotation.y = side * Math.PI * 0.5;
    patch.position.set(ax + side * 0.054, 0.95, 0.07);
    g.add(patch);

    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.035, 0.21, 10), mats.deputyNavy);
    fore.position.set(ax * 0.85, 0.775, 0.27);
    fore.rotation.x = -1.32;
    fore.castShadow = true;
    g.add(fore);

    const hand = buildSculptedHand(mats.skinToneA, side);
    hand.position.set(ax * 0.82, 0.735, 0.385);
    hand.rotation.set(0.18, 0, 0);
    g.add(hand);
  }

  // Sculpted Deputy Head with classic side-parted hair
  const headGrp = buildSculptedCharacterHead(mats, mats.skinToneA, mats.hairBrown, 2);
  headGrp.position.set(0, 1.255, 0.035);
  headGrp.rotation.x = 0.06;
  g.add(headGrp);

  return g;
}

/**
 * AAA 1:1 Articulated Standing Oakland County Sheriff's Deputy in full Sam Browne tactical duty belt,
 * polished duty boots, tailored navy uniform with gold 5-point Sheriff star & OCSO arm patches,
 * Motorola APX radio + coiled lapel mic, and booking clipboard.
 */
export function buildStandingDeputyFigure(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Tailored creased navy trousers + sculpted knees + polished tactical duty boots
  for (const side of [-1, 1] as const) {
    const lx = side * 0.115;
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.068, 0.42, 12), mats.deputyNavy);
    thigh.position.set(lx, 0.71, 0);
    thigh.castShadow = true;
    g.add(thigh);
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.066, 10, 8), mats.deputyNavy);
    knee.position.set(lx, 0.5, 0.008);
    g.add(knee);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.056, 0.36, 12), mats.deputyNavy);
    shin.position.set(lx, 0.32, 0);
    shin.castShadow = true;
    g.add(shin);
    const boot = buildTacticalDutyBoot(mats);
    boot.position.set(lx, 0.0, 0.01);
    boot.rotation.y = side * 0.08;
    g.add(boot);
  }

  // Pelvis + Sam Browne tactical leather duty belt with 4 brass-snap belt keepers, buckle, radio, cuffs, OC spray, keys & holster
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.176, 0.12, 14), mats.deputyNavy);
  pelvis.scale.set(1.16, 1.0, 0.74);
  pelvis.position.set(0, 0.91, 0);
  g.add(pelvis);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.184, 0.184, 0.065, 16), mats.deputyLeather);
  belt.scale.set(1.16, 1.0, 0.78);
  belt.position.set(0, 0.94, 0);
  g.add(belt);
  box(g, `${name}_BeltBuckle`, 0.062, 0.058, 0.022, mats.chromeMirror, 0, 0.94, 0.145);
  for (const kx of [-0.11, -0.055, 0.06, 0.115]) {
    box(g, `${name}_Keeper_${kx}`, 0.016, 0.072, 0.018, mats.deputyLeather, kx, 0.94, 0.136, false, false);
    const snap = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.012, 6), mats.brassGold);
    snap.rotation.x = Math.PI * 0.5;
    snap.position.set(kx, 0.94, 0.146);
    g.add(snap);
  }

  // Motorola APX tactical radio on left hip (with whip antenna, dual knobs & green power LED)
  box(g, `${name}_BeltRadio`, 0.062, 0.155, 0.048, mats.deputyLeather, -0.222, 0.95, -0.015);
  const radioAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.16, 8), mats.rubberBaseDark);
  radioAnt.position.set(-0.228, 1.095, -0.018);
  g.add(radioAnt);
  box(g, `${name}_RadioLED`, 0.012, 0.012, 0.01, mats.ledGreenEmissive, -0.222, 1.015, 0.012, false, false);
  // Molded double magazine pouch, rounded leather handcuff case, OC spray canister, brass jail key ring & duty holster
  box(g, `${name}_BeltMagPouch`, 0.075, 0.105, 0.04, mats.deputyLeather, -0.145, 0.94, 0.105);
  const cuffCase = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.035, 6, 10), mats.deputyLeather);
  cuffCase.scale.set(1.15, 1.0, 0.65);
  cuffCase.position.set(0.155, 0.94, 0.098);
  g.add(cuffCase);
  const keyRing = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.004, 6, 12), mats.brassGold);
  keyRing.rotation.y = Math.PI * 0.5;
  keyRing.position.set(0.11, 0.885, 0.132);
  g.add(keyRing);
  const ocSpray = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.115, 10), mats.deputyLeather);
  ocSpray.position.set(-0.195, 0.93, 0.065);
  g.add(ocSpray);
  box(g, `${name}_BeltHolster`, 0.068, 0.19, 0.082, mats.deputyLeather, 0.225, 0.87, -0.005);

  // Tailored Sheriff uniform torso + coiled radio mic cord down to belt Motorola radio
  const torsoGrp = buildDeputyUniformTorso(mats, name);
  torsoGrp.position.set(0, 1.185, 0);
  g.add(torsoGrp);
  const standMicCord = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.158, 1.35, 0.08),
    new THREE.Vector3(-0.228, 1.19, 0.05),
    new THREE.Vector3(-0.222, 1.03, -0.015),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(standMicCord, 12, 0.006, 6, false), mats.deputyLeather));

  // Right arm resting near utility belt; Left arm holding booking clipboard — with short-sleeve hems, OCSO patches & sculpted hands
  const rUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.048, 0.23, 10), mats.deputyNavy);
  rUpper.position.set(-0.235, 1.26, 0.01);
  rUpper.rotation.z = 0.09;
  rUpper.castShadow = true;
  g.add(rUpper);
  const rPatch = new THREE.Mesh(new THREE.CircleGeometry(0.036, 12), mats.sheriffSealMat);
  rPatch.rotation.y = -Math.PI * 0.5;
  rPatch.position.set(-0.289, 1.29, 0.01);
  g.add(rPatch);
  const rCuff = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.009, 6, 12), mats.deputyNavy);
  rCuff.rotation.x = Math.PI * 0.5;
  rCuff.position.set(-0.244, 1.148, 0.012);
  g.add(rCuff);
  const rFore = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.034, 0.23, 10), mats.skinToneC);
  rFore.position.set(-0.252, 1.01, 0.042);
  rFore.rotation.x = -0.18;
  rFore.castShadow = true;
  g.add(rFore);
  const rHand = buildSculptedHand(mats.skinToneC, -1);
  rHand.position.set(-0.255, 0.875, 0.072);
  rHand.rotation.set(1.25, 0, 0.15);
  g.add(rHand);

  const lUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.048, 0.23, 10), mats.deputyNavy);
  lUpper.position.set(0.235, 1.26, 0.05);
  lUpper.rotation.x = -0.42;
  lUpper.castShadow = true;
  g.add(lUpper);
  const lPatch = new THREE.Mesh(new THREE.CircleGeometry(0.036, 12), mats.sheriffSealMat);
  lPatch.rotation.y = Math.PI * 0.5;
  lPatch.position.set(0.289, 1.29, 0.035);
  g.add(lPatch);
  const lCuff = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.009, 6, 12), mats.deputyNavy);
  lCuff.rotation.x = Math.PI * 0.5 - 0.42;
  lCuff.position.set(0.235, 1.158, 0.095);
  g.add(lCuff);
  const lFore = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.034, 0.22, 10), mats.skinToneC);
  lFore.position.set(0.2, 1.1, 0.215);
  lFore.rotation.x = -1.24;
  lFore.rotation.z = 0.22;
  lFore.castShadow = true;
  g.add(lFore);
  const lHand = buildSculptedHand(mats.skinToneC, 1);
  lHand.position.set(0.168, 1.115, 0.318);
  lHand.rotation.set(-0.35, -0.25, 0.1);
  g.add(lHand);

  // Booking clipboard held naturally in left hand with brass clip & checklist sheet
  const clip = new THREE.Group();
  clip.position.set(0.14, 1.135, 0.34);
  clip.rotation.set(-0.42, -0.25, 0.08);
  box(clip, `${name}_ClipBoard`, 0.24, 0.012, 0.32, mats.clipboardWood, 0, 0, 0);
  box(clip, `${name}_ClipPaper`, 0.21, 0.008, 0.28, mats.paperWhite, 0, 0.01, 0.01);
  box(clip, `${name}_ClipClamp`, 0.09, 0.02, 0.035, mats.chromeMirror, 0, 0.016, -0.12);
  g.add(clip);

  // Sculpted standing Deputy head (short clean military fade)
  const headGrp = buildSculptedCharacterHead(mats, mats.skinToneC, mats.hairDark, 0);
  headGrp.position.set(0, 1.59, 0.008);
  headGrp.rotation.y = 0.08;
  g.add(headGrp);

  const footAo = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), mats.aoCircleMat);
  footAo.name = `${name}_FootAO`;
  footAo.rotation.x = -Math.PI * 0.5;
  footAo.position.set(0, 0.014, 0.02);
  g.add(footAo);

  return g;
}

/**
 * AAA 1:1 Institutional Wall-Hung Brushed Stainless Steel Drinking Fountain (Elkay/Halsey Taylor style).
 */
export function buildDrinkingFountain(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Wall-mounted stainless cooling shroud & lower cabinet (stops at y = 0.99 so top basin is a true hollow cavity)
  box(g, `${name}_BackMount`, 0.46, 0.62, 0.04, mats.securitySteelDark, 0, 0.78, 0.02);
  box(g, `${name}_BodyShroud`, 0.44, 0.46, 0.38, mats.stainlessSteel, 0, 0.75, 0.21);
  for (const cx of [-0.22, 0.22]) {
    const cornerBead = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.46, 8), mats.chromeMirror);
    cornerBead.position.set(cx, 0.75, 0.4);
    g.add(cornerBead);
  }
  // Louvered lower compressor vent grille
  for (let v = 0; v < 4; v++) {
    box(g, `${name}_Vent_${v}`, 0.34, 0.016, 0.02, mats.securitySteelDark, 0, 0.6 + v * 0.045, 0.405, false, false);
  }

  // Extruded hollow top deck with exact elliptical catch-basin hole & shaded concave LatheGeometry catch basin
  buildHollowSinkDeckWithOvalBasin(g, name, mats, 0.46, 0.11, 0.44, 1.09, 0.24, 0.26, 0.145, 0.118, 0.1);

  // Rounded front & side bullnose edges + corner union spheres
  const ftnBullnose = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.464, 12), mats.stainlessSteel);
  ftnBullnose.rotation.z = Math.PI * 0.5;
  ftnBullnose.position.set(0, 1.06, 0.46);
  g.add(ftnBullnose);
  const ftnBotBull = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 10), mats.chromeMirror);
  ftnBotBull.rotation.z = Math.PI * 0.5;
  ftnBotBull.position.set(0, 0.52, 0.4);
  g.add(ftnBotBull);
  for (const sx of [-0.23, 0.23]) {
    const sideBull = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.44, 10), mats.stainlessSteel);
    sideBull.rotation.x = Math.PI * 0.5;
    sideBull.position.set(sx, 1.06, 0.24);
    g.add(sideBull);
    const cornerSphere = new THREE.Mesh(new THREE.SphereGeometry(0.033, 10, 8), mats.chromeMirror);
    cornerSphere.position.set(sx, 1.06, 0.46);
    g.add(cornerSphere);
  }

  // Sculpted chrome bubbler nozzle & sanitary mouth guard on rear deck ledge
  const bubblerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.024, 12), mats.chromeMirror);
  bubblerBase.position.set(0, 1.1, 0.11);
  g.add(bubblerBase);
  const bubbler = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.065, 12), mats.chromeMirror);
  bubbler.rotation.x = 0.34;
  bubbler.position.set(0, 1.132, 0.122);
  g.add(bubbler);
  const mouthGuard = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0055, 8, 12, Math.PI), mats.chromeMirror);
  mouthGuard.position.set(0, 1.152, 0.112);
  g.add(mouthGuard);

  // Front & side ADA push-bar actuators with rounded edges
  box(g, `${name}_PushBarFront`, 0.28, 0.075, 0.03, mats.chromeMirror, 0, 0.97, 0.455);
  for (const sx of [-0.23, 0.23]) {
    box(g, `${name}_PushBarSide_${sx}`, 0.02, 0.07, 0.16, mats.chromeMirror, sx, 0.97, 0.32);
  }

  return g;
}

/**
 * AAA 1:1 Recessed Institutional Red Steel Fire Extinguisher Cabinet with Glass Door & Visible Cylinder.
 */
export function buildFireExtinguisherCabinet(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Outer red baked-enamel steel trim frame with rounded vertical corner bullnoses & recessed interior cavity
  box(g, `${name}_TrimFrame`, 0.38, 0.78, 0.14, mats.firePipeRed, 0, 0, 0.07);
  for (const cx of [-0.19, 0.19]) {
    const cornerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.78, 10), mats.stainlessSteel);
    cornerPipe.position.set(cx, 0, 0.14);
    g.add(cornerPipe);
  }
  for (const cy of [-0.39, 0.39]) {
    const hPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.38, 10), mats.stainlessSteel);
    hPipe.rotation.z = Math.PI * 0.5;
    hPipe.position.set(0, cy, 0.14);
    g.add(hPipe);
  }
  box(g, `${name}_InteriorBack`, 0.3, 0.68, 0.06, mats.securitySteelDark, 0, 0, 0.09, false, false);

  // Visible red ABC dry-chemical extinguisher cylinder + white instruction band + brass valve + pressure gauge + black discharge hose
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.44, 14), mats.firePipeRed);
  cyl.position.set(0, -0.06, 0.125);
  g.add(cyl);
  const labelBand = new THREE.Mesh(new THREE.CylinderGeometry(0.077, 0.077, 0.16, 14), mats.paperWhite);
  labelBand.position.set(0, -0.04, 0.125);
  g.add(labelBand);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.firePipeRed);
  dome.position.set(0, 0.16, 0.125);
  g.add(dome);
  const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.07, 10), mats.brassGold);
  valve.position.set(0, 0.25, 0.125);
  g.add(valve);
  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 10), mats.ledGreenEmissive);
  gauge.rotation.x = Math.PI * 0.5;
  gauge.position.set(0, 0.25, 0.145);
  g.add(gauge);
  box(g, `${name}_SqueezeLever`, 0.016, 0.014, 0.09, mats.chromeMirror, 0, 0.285, 0.1);
  box(g, `${name}_Hose`, 0.022, 0.34, 0.022, mats.rubberBaseDark, 0.08, 0.06, 0.145);

  // Inspection glass pane, piano hinge & chrome pull handle
  box(g, `${name}_GlassDoor`, 0.28, 0.64, 0.015, mats.ballisticGlass, 0, 0, 0.148, false, false);
  box(g, `${name}_Hinge`, 0.014, 0.66, 0.02, mats.chromeMirror, -0.155, 0, 0.148);
  box(g, `${name}_Handle`, 0.025, 0.12, 0.035, mats.chromeMirror, 0.15, 0, 0.155);

  return g;
}

/**
 * AAA 1:1 Institutional Twin-Head Battery-Backup Emergency Light Fixture mounted high on CMU walls.
 */
export function buildEmergencyExitLamp(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  box(g, `${name}_MountPlate`, 0.39, 0.19, 0.025, mats.securitySteelDark, 0, 0, 0.012);
  box(g, `${name}_BatteryBox`, 0.34, 0.14, 0.11, mats.uniformWhite, 0, 0, 0.062);
  box(g, `${name}_TestLED`, 0.018, 0.018, 0.015, mats.exitRedEmissive, 0, -0.02, 0.122, false, false);
  for (const sx of [-0.14, 0.14]) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.06, 8), mats.securitySteelDark);
    stem.position.set(sx, 0.09, 0.065);
    g.add(stem);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.036, 0.075, 12), mats.securitySteelDark);
    head.rotation.x = Math.PI * 0.58;
    head.rotation.z = sx < 0 ? 0.22 : -0.22;
    head.position.set(sx, 0.135, 0.075);
    g.add(head);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.042, 12), mats.fluorescentEmissive);
    lens.position.set(sx, 0.13, 0.113);
    g.add(lens);
  }
  return g;
}

/**
 * AAA 1:1 Correctional Custodial Station: Yellow A-Frame "CAUTION WET FLOOR" Sign + Blue Wheeled Mop Bucket & Mop.
 */
export function buildJanitorMopStation(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Yellow A-frame Caution Wet Floor folding stand (angled front + back faces with graphic)
  const coneGrp = new THREE.Group();
  coneGrp.name = `${name}_WetFloorAFrame`;
  coneGrp.position.set(-0.34, 0, 0.12);
  coneGrp.rotation.y = 0.28;
  for (const side of [-1, 1] as const) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.64, 0.018), mats.yellowSafetyLine);
    panel.position.set(0, 0.31, side * 0.1);
    panel.rotation.x = -side * 0.28;
    panel.castShadow = true;
    coneGrp.add(panel);

    const graphic = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.6), mats.wetFloorSignMat);
    graphic.position.set(0, 0.31, side * 0.112);
    graphic.rotation.x = -side * 0.28;
    if (side === -1) graphic.rotation.y = Math.PI;
    coneGrp.add(graphic);
  }
  const coneAo = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), mats.aoCircleMat);
  coneAo.rotation.x = -Math.PI * 0.5;
  coneAo.position.set(0, 0.015, 0);
  coneGrp.add(coneAo);
  g.add(coneGrp);

  // Commercial Blue Rolling Mop Bucket with Yellow Side-Press Wringer & Leaning Cotton Mop
  const bGrp = new THREE.Group();
  bGrp.name = `${name}_MopBucket`;
  bGrp.position.set(0.28, 0, -0.05);
  bGrp.rotation.y = -0.22;
  // 4 black swivel caster wheels + rounded vertical corner ribs on commercial blue mop bucket
  for (const cx of [-0.17, 0.17]) {
    for (const cz of [-0.15, 0.15]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.025, 10), mats.rubberBaseDark);
      wheel.rotation.z = Math.PI * 0.5;
      wheel.position.set(cx, 0.032, cz);
      bGrp.add(wheel);
      const bucketCorner = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.36, 8), mats.bucketBlue);
      bucketCorner.position.set(cx * 1.24, 0.24, cz * 1.22);
      bGrp.add(bucketCorner);
    }
  }
  box(bGrp, `${name}_BucketTub`, 0.44, 0.36, 0.38, mats.bucketBlue, 0, 0.24, 0);
  for (const rz of [-0.19, 0.19]) {
    const rimBull = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.45, 8), mats.bucketBlue);
    rimBull.rotation.z = Math.PI * 0.5;
    rimBull.position.set(0, 0.42, rz);
    bGrp.add(rimBull);
  }
  box(bGrp, `${name}_BucketWater`, 0.38, 0.04, 0.32, mats.securitySteelDark, 0, 0.36, 0, false, false);
  // Yellow side-press wringer hopper with rounded corner posts + metal crank lever with black rubber grip
  box(bGrp, `${name}_WringerBox`, 0.26, 0.24, 0.28, mats.yellowSafetyLine, -0.1, 0.5, 0);
  for (const wz of [-0.14, 0.14]) {
    const wringCol = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 8), mats.yellowSafetyLine);
    wringCol.position.set(-0.23, 0.5, wz);
    bGrp.add(wringCol);
  }
  const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8), mats.chromeMirror);
  lever.rotation.z = -0.42;
  lever.position.set(-0.22, 0.64, 0.11);
  bGrp.add(lever);
  const leverGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.11, 8), mats.rubberBaseDark);
  leverGrip.rotation.z = -0.42;
  leverGrip.position.set(-0.27, 0.75, 0.11);
  bGrp.add(leverGrip);
  // Leaning wooden mop handle + gray string mop head resting inside bucket
  const mopHead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mats.blanketGray);
  mopHead.scale.set(1.1, 0.75, 1.1);
  mopHead.position.set(0.06, 0.36, 0);
  bGrp.add(mopHead);
  const mopPole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.38, 8), mats.clipboardWood);
  mopPole.rotation.z = -0.18;
  mopPole.position.set(0.18, 1.0, 0);
  bGrp.add(mopPole);

  const bAo = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.78), mats.aoCircleMat);
  bAo.rotation.x = -Math.PI * 0.5;
  bAo.position.set(0, 0.015, 0);
  bGrp.add(bAo);
  g.add(bGrp);

  return g;
}

/**
 * AAA 1:1 Brushed Stainless Steel ADA Correctional Grab Bar with Bolted Escutcheon Flanges.
 */
export function buildAdaGrabBar(mats: OaklandJailMaterials, name: string, length = 0.96): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  const half = length * 0.5;

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-half, 0, 0),
    new THREE.Vector3(-half, 0, 0.09),
    new THREE.Vector3(half, 0, 0.09),
    new THREE.Vector3(half, 0, 0),
  ]);
  const bar = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.018, 10, false), mats.stainlessSteel);
  bar.name = `${name}_Tube`;
  g.add(bar);

  for (const fx of [-half, half]) {
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.014, 12), mats.stainlessSteel);
    flange.rotation.x = Math.PI * 0.5;
    flange.position.set(fx, 0, 0.007);
    g.add(flange);
  }
  return g;
}

/**
 * AAA 1:1 Booking Mugshot Studio Softbox Strobe Light on Rolling Tripod Stand.
 */
export function buildMugshotSoftboxStand(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 1.82, 8), mats.securitySteelDark);
  pole.position.set(0, 0.91, 0);
  g.add(pole);
  // Telescoping collar clamps with chrome wing-nuts
  for (const cy of [0.52, 1.18, 1.68]) {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.045, 8), mats.rubberBaseDark);
    collar.position.set(0, cy, 0);
    g.add(collar);
    box(g, `${name}_WingNut_${cy}`, 0.04, 0.018, 0.016, mats.chromeMirror, -0.025, cy, 0);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.65, 6), mats.securitySteelDark);
    leg.position.set(Math.cos(a) * 0.16, 0.24, Math.sin(a) * 0.16);
    leg.rotation.z = Math.cos(a) * 0.45;
    leg.rotation.x = -Math.sin(a) * 0.45;
    g.add(leg);
    // Rubber tip foot
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 6), mats.rubberBaseDark);
    foot.position.set(Math.cos(a) * 0.28, 0.015, Math.sin(a) * 0.28);
    g.add(foot);
  }
  // Rear strobe capacitor cylinder pack with green ready LED + stepped tapered studio strobe softbox + rounded reflector rim + glowing diffuser face pointing +X
  const strobeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.22, 12), mats.securitySteelDark);
  strobeBody.rotation.z = Math.PI * 0.5;
  strobeBody.position.set(-0.14, 1.88, 0);
  g.add(strobeBody);
  box(g, `${name}_StrobeReadyLED`, 0.012, 0.018, 0.018, mats.ledGreenEmissive, -0.252, 1.91, 0, false, false);
  box(g, `${name}_SoftboxRearCowl`, 0.12, 0.36, 0.28, mats.rubberBaseDark, -0.04, 1.88, 0);
  box(g, `${name}_SoftboxHousing`, 0.16, 0.54, 0.44, mats.rubberBaseDark, 0.07, 1.88, 0);
  box(g, `${name}_SoftboxSilverRim`, 0.04, 0.52, 0.42, mats.chromeMirror, 0.135, 1.88, 0);
  for (const sy of [1.61, 2.15]) {
    const rimBullZ = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.44, 8), mats.securitySteelDark);
    rimBullZ.rotation.x = Math.PI * 0.5;
    rimBullZ.position.set(0.145, sy, 0);
    g.add(rimBullZ);
  }
  for (const sz of [-0.22, 0.22]) {
    const rimBullY = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.54, 8), mats.securitySteelDark);
    rimBullY.position.set(0.145, 1.88, sz);
    g.add(rimBullY);
  }
  const diff = new THREE.Mesh(new THREE.PlaneGeometry(0.39, 0.49), mats.fluorescentEmissive);
  diff.rotation.y = Math.PI * 0.5;
  diff.position.set(0.158, 1.88, 0);
  g.add(diff);

  const ao = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.65), mats.aoCircleMat);
  ao.rotation.x = -Math.PI * 0.5;
  ao.position.set(0, 0.014, 0);
  g.add(ao);
  return g;
}

/**
 * AAA 1:1 Molded Black Personal-Property Intake Basket sitting on the Check-In Counter (wallet, keys, belt, phone).
 */
export function buildPropertyBasket(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Shallow ribbed black plastic intake tray with rounded vertical corners & tubular top rim bullnose
  box(g, `${name}_Base`, 0.34, 0.018, 0.24, mats.rubberBaseDark, 0, 0.009, 0);
  box(g, `${name}_WallN`, 0.34, 0.075, 0.016, mats.rubberBaseDark, 0, 0.045, -0.112);
  box(g, `${name}_WallS`, 0.34, 0.075, 0.016, mats.rubberBaseDark, 0, 0.045, 0.112);
  box(g, `${name}_WallW`, 0.016, 0.075, 0.24, mats.rubberBaseDark, -0.162, 0.045, 0);
  box(g, `${name}_WallE`, 0.016, 0.075, 0.24, mats.rubberBaseDark, 0.162, 0.045, 0);
  for (const bx of [-0.162, 0.162]) {
    for (const bz of [-0.112, 0.112]) {
      const cCol = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.078, 8), mats.rubberBaseDark);
      cCol.position.set(bx, 0.045, bz);
      g.add(cCol);
    }
  }
  for (const bz of [-0.112, 0.112]) {
    const rimX = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 8), mats.securitySteelDark);
    rimX.rotation.z = Math.PI * 0.5;
    rimX.position.set(0, 0.084, bz);
    g.add(rimX);
  }
  for (const bx of [-0.162, 0.162]) {
    const rimZ = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.24, 8), mats.securitySteelDark);
    rimZ.rotation.x = Math.PI * 0.5;
    rimZ.position.set(bx, 0.084, 0);
    g.add(rimZ);
  }

  // Confiscated pocket items inside basket: wallet, smartphone, coiled leather belt, brass key ring & yellow tag
  box(g, `${name}_Wallet`, 0.1, 0.022, 0.08, mats.clipboardWood, -0.07, 0.028, -0.03);
  box(g, `${name}_Phone`, 0.072, 0.012, 0.14, mats.securitySteelDark, 0.07, 0.024, 0.01);
  const beltCoil = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 8, 14), mats.hairDark);
  beltCoil.rotation.x = Math.PI * 0.5;
  beltCoil.position.set(-0.04, 0.032, 0.06);
  g.add(beltCoil);
  const keys = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.004, 6, 10), mats.brassGold);
  keys.rotation.x = Math.PI * 0.5;
  keys.position.set(0.09, 0.024, -0.06);
  g.add(keys);
  box(g, `${name}_IntakeTag`, 0.09, 0.04, 0.008, mats.yellowSafetyLine, 0, 0.046, 0.123, false, false);

  return g;
}

/**
 * AAA 1:1 Cast-In-Place Concrete Center Island Holding Cell Bench with Two Back-to-Back Seating/Sleeping Sides.
 * Local origin at bottom-center; extends along Z (-length/2..+length/2) with seating facing -X (West) and +X (East).
 * Features vertical rounded corner columns, chamfered under-seat concrete corbels, rounded backrest end caps,
 * and bolted stainless cuffing rings along the spine.
 */
export function buildCenterIslandConcreteBench(
  mats: OaklandJailMaterials,
  name: string,
  length = 3.1,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Recessed heavy floor-anchored concrete/steel base plinth with dark shadow reveal toe-kick
  box(g, `${name}_ToeKickCore`, 0.88, 0.07, length - 0.32, mats.rubberBaseDark, 0, 0.035, 0);
  box(g, `${name}_BasePlinth`, 0.96, 0.31, length - 0.24, mats.securitySteelDark, 0, 0.215, 0);
  // Vertical rounded steel corner columns on the 4 corners of the base plinth
  for (const px of [-0.48, 0.48]) {
    for (const pz of [-(length - 0.24) * 0.5, (length - 0.24) * 0.5]) {
      const plinthCorner = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.31, 10), mats.stainlessSteel);
      plinthCorner.position.set(px, 0.215, pz);
      g.add(plinthCorner);
    }
  }

  // Chamfered concrete & steel support corbel brackets under the seat deck overhang
  const corbelCount = Math.max(3, Math.floor(length / 1.15));
  for (let c = 0; c < corbelCount; c++) {
    const cz = -length * 0.4 + (c / Math.max(1, corbelCount - 1)) * (length * 0.8);
    box(g, `${name}_UnderSeatCorbel_${c}`, 1.18, 0.08, 0.09, mats.securitySteelDark, 0, 0.33, cz);
  }

  // Wide cast-in-place monolithic concrete bench slab (1.28m total width -> two 0.56m deep seating/sleeping decks!)
  box(g, `${name}_ConcreteSeatDeck`, 1.26, 0.12, length, mats.concreteBench, 0, 0.42, 0);
  // Rounded cylindrical stainless-steel bullnose edge guards running along both seating lips + end caps + vertical corner cylinders
  for (const sx of [-0.635, 0.635]) {
    const edgePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, length + 0.01, 12), mats.stainlessSteel);
    edgePipe.rotation.x = Math.PI * 0.5;
    edgePipe.position.set(sx, 0.452, 0);
    g.add(edgePipe);
    box(g, `${name}_UnderLip_${sx}`, 0.04, 0.05, length, mats.securitySteelDark, sx * 0.97, 0.39, 0, false, false);
  }
  for (const ez of [-length * 0.5, length * 0.5]) {
    const endBull = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.27, 10), mats.stainlessSteel);
    endBull.rotation.z = Math.PI * 0.5;
    endBull.position.set(0, 0.452, ez);
    g.add(endBull);
    for (const sx of [-0.635, 0.635]) {
      const vertCorner = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.12, 10), mats.stainlessSteel);
      vertCorner.position.set(sx, 0.42, ez);
      g.add(vertCorner);
      const cornerUnion = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), mats.chromeMirror);
      cornerUnion.position.set(sx, 0.452, ez);
      g.add(cornerUnion);
    }
  }
  // Recessed stainless expansion control-joint reveals across the concrete bench deck & spine
  for (const jz of [-length * 0.22, 0, length * 0.22]) {
    box(g, `${name}_DeckControlJoint_${jz.toFixed(2)}`, 1.25, 0.012, 0.014, mats.securitySteelDark, 0, 0.476, jz, false, false);
  }

  // Central concrete backrest spine splitting the island bench cleanly into two opposite seating/sleeping sides
  const spineLen = length - 0.14;
  box(g, `${name}_CenterSpineBaseTrim`, 0.22, 0.04, spineLen + 0.02, mats.securitySteelDark, 0, 0.49, 0);
  box(g, `${name}_CenterSpineWall`, 0.18, 0.36, spineLen, mats.concreteBench, 0, 0.68, 0);
  // Rounded vertical concrete & stainless end-cap columns on both ends of the central backrest spine
  for (const sz of [-spineLen * 0.5, spineLen * 0.5]) {
    const spineEndRound = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.36, 12), mats.concreteBench);
    spineEndRound.position.set(0, 0.68, sz);
    g.add(spineEndRound);
    const spineEndCap = new THREE.Mesh(new THREE.SphereGeometry(0.098, 12, 10), mats.stainlessSteel);
    spineEndCap.scale.set(1.0, 0.42, 1.0);
    spineEndCap.position.set(0, 0.87, sz);
    g.add(spineEndCap);
  }
  // Rounded cylindrical stainless anti-ligature top rail cap along the central backrest spine
  const spineTopBullnose = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, spineLen, 14), mats.stainlessSteel);
  spineTopBullnose.rotation.x = Math.PI * 0.5;
  spineTopBullnose.scale.set(1.0, 0.42, 1.0);
  spineTopBullnose.position.set(0, 0.87, 0);
  g.add(spineTopBullnose);

  // Bolted Stainless Prisoner Restraint / Cuffing U-Rings mounted along both sides of the concrete backrest spine
  for (const rz of [-length * 0.3, 0, length * 0.3]) {
    for (const rx of [-0.095, 0.095]) {
      box(g, `${name}_CuffBracket_${rx}_${rz.toFixed(1)}`, 0.015, 0.06, 0.08, mats.stainlessSteel, rx, 0.62, rz);
      const cuffLoop = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 8, 12), mats.chromeMirror);
      cuffLoop.rotation.y = Math.PI * 0.5;
      cuffLoop.position.set(rx + (rx > 0 ? 0.014 : -0.014), 0.62, rz);
      g.add(cuffLoop);
    }
  }

  // Floor bolt-down anchor brackets with hex bolts & soft AO contact shadow grounding the island bench into the cell slab
  for (const bz of [-length * 0.36, 0, length * 0.36]) {
    box(g, `${name}_AnchorBracket_${bz}`, 1.08, 0.03, 0.16, mats.securitySteelDark, 0, 0.015, bz);
    for (const bx of [-0.49, 0.49]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.025, 6), mats.chromeMirror);
      bolt.position.set(bx, 0.035, bz);
      g.add(bolt);
    }
  }
  const aoShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.05, length + 0.72), mats.aoCircleMat);
  aoShadow.name = `${name}_FloorAO`;
  aoShadow.rotation.x = -Math.PI * 0.5;
  aoShadow.position.set(0, 0.013, 0);
  g.add(aoShadow);

  return g;
}

/**
 * AAA 1:1 Wall-Mounted Automated External Defibrillator (AED) Cabinet + Trauma First-Aid / Narcan Emergency Kit.
 * Features beveled wall-return flanges, rounded vertical & horizontal corner bullnoses, corner union spheres,
 * recessed framed glass door with piano hinge, and sloped anti-ligature top headers.
 */
export function buildWallAedAndFirstAidStation(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // --- LEFT CABINET: Beveled & Rounded-Edge Recessed/Semi-Recessed AED Wall Cabinet (X = -0.22) ---
  const ax = -0.22;
  const aw = 0.42;
  const ah = 0.48;
  const ad = 0.15;
  // Dark gunmetal wall mounting flange + white baked-enamel cabinet body
  box(g, `${name}_AEDWallFlange`, aw + 0.05, ah + 0.05, 0.022, mats.securitySteelDark, ax, 0, 0.011);
  box(g, `${name}_AEDCabinetBody`, aw, ah, ad, mats.uniformWhite, ax, 0, ad * 0.5 + 0.01);
  // 4 rounded vertical bullnose corner posts + top/bottom horizontal front bullnose rails + corner spheres
  for (const cx of [ax - aw * 0.5, ax + aw * 0.5]) {
    const vCorner = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, ah, 10), mats.stainlessSteel);
    vCorner.position.set(cx, 0, ad + 0.01);
    g.add(vCorner);
  }
  for (const cy of [-ah * 0.5, ah * 0.5]) {
    const hRail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, aw, 10), mats.stainlessSteel);
    hRail.rotation.z = Math.PI * 0.5;
    hRail.position.set(ax, cy, ad + 0.01);
    g.add(hRail);
    for (const cx of [ax - aw * 0.5, ax + aw * 0.5]) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), mats.chromeMirror);
      cap.position.set(cx, cy, ad + 0.01);
      g.add(cap);
    }
  }
  // Sloped anti-ligature stainless top hood + red alarm strobe dome with chrome guard cage
  box(g, `${name}_AEDTopBevelCap`, aw + 0.02, 0.032, ad + 0.02, mats.stainlessSteel, ax, ah * 0.5 + 0.015, ad * 0.5 + 0.01);
  box(g, `${name}_AEDInnerCavity`, 0.34, 0.38, 0.08, mats.securitySteelDark, ax, 0, 0.1, false, false);
  // Sculpted Yellow/Red AED defibrillator carry case with rounded corners & handle inside the glass cabinet
  box(g, `${name}_AEDDeviceCase`, 0.23, 0.23, 0.085, mats.yellowSafetyLine, ax, -0.02, 0.11);
  for (const dx of [ax - 0.115, ax + 0.115]) {
    const caseEdge = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.23, 8), mats.yellowSafetyLine);
    caseEdge.position.set(dx, -0.02, 0.145);
    g.add(caseEdge);
  }
  box(g, `${name}_AEDCrossV`, 0.032, 0.095, 0.016, mats.firePipeRed, ax, -0.02, 0.156);
  box(g, `${name}_AEDCrossH`, 0.095, 0.032, 0.016, mats.firePipeRed, ax, -0.02, 0.156);
  box(g, `${name}_AEDHandle`, 0.11, 0.03, 0.035, mats.rubberBaseDark, ax, 0.115, 0.11);
  // Alarm strobe dome on top of AED cabinet + 4-piece brushed stainless door bezel + glass window + piano hinge + recessed chrome T-handle
  const strobeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.022, 12), mats.chromeMirror);
  strobeBase.position.set(ax, ah * 0.5 + 0.038, 0.09);
  g.add(strobeBase);
  const strobe = new THREE.Mesh(
    new THREE.SphereGeometry(0.038, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
    mats.exitRedEmissive,
  );
  strobe.position.set(ax, ah * 0.5 + 0.048, 0.09);
  g.add(strobe);
  box(g, `${name}_AEDDoorFrameL`, 0.028, 0.42, 0.022, mats.stainlessSteel, ax - 0.175, 0, ad + 0.012);
  box(g, `${name}_AEDDoorFrameR`, 0.028, 0.42, 0.022, mats.stainlessSteel, ax + 0.175, 0, ad + 0.012);
  box(g, `${name}_AEDDoorFrameT`, 0.38, 0.028, 0.022, mats.stainlessSteel, ax, 0.196, ad + 0.012);
  box(g, `${name}_AEDDoorFrameB`, 0.38, 0.028, 0.022, mats.stainlessSteel, ax, -0.196, ad + 0.012);
  box(g, `${name}_AEDGlassWindow`, 0.33, 0.365, 0.014, mats.ballisticGlass, ax, 0, ad + 0.012, false, false);
  box(g, `${name}_AEDPianoHinge`, 0.014, 0.41, 0.024, mats.chromeMirror, ax - 0.196, 0, ad + 0.014);
  const aedPull = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.11, 8), mats.chromeMirror);
  aedPull.position.set(ax + 0.175, 0, ad + 0.032);
  g.add(aedPull);

  // --- RIGHT CABINET: Beveled Correctional Trauma First-Aid & Narcan Emergency Wall Box (X = +0.25) ---
  const fx = 0.25;
  const fw = 0.34;
  const fh = 0.4;
  const fd = 0.125;
  box(g, `${name}_FirstAidWallFlange`, fw + 0.04, fh + 0.04, 0.02, mats.securitySteelDark, fx, 0, 0.01);
  box(g, `${name}_FirstAidBox`, fw, fh, fd, mats.uniformWhite, fx, 0, fd * 0.5 + 0.01);
  for (const cx of [fx - fw * 0.5, fx + fw * 0.5]) {
    const vCorner = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, fh, 10), mats.stainlessSteel);
    vCorner.position.set(cx, 0, fd + 0.01);
    g.add(vCorner);
  }
  for (const cy of [-fh * 0.5, fh * 0.5]) {
    const hRail = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, fw, 10), mats.stainlessSteel);
    hRail.rotation.z = Math.PI * 0.5;
    hRail.position.set(fx, cy, fd + 0.01);
    g.add(hRail);
  }
  box(g, `${name}_FirstAidRedHeader`, fw + 0.01, 0.065, fd + 0.012, mats.firePipeRed, fx, 0.135, fd * 0.5 + 0.01);
  box(g, `${name}_FirstAidDoorBezel`, fw - 0.04, fh - 0.05, 0.014, mats.stainlessSteel, fx, -0.01, fd + 0.008);
  box(g, `${name}_FirstAidDoorPanel`, fw - 0.07, fh - 0.08, 0.016, mats.uniformWhite, fx, -0.01, fd + 0.01);
  box(g, `${name}_FirstAidCrossV`, 0.036, 0.115, 0.016, mats.firePipeRed, fx, -0.025, fd + 0.016);
  box(g, `${name}_FirstAidCrossH`, 0.115, 0.036, 0.016, mats.firePipeRed, fx, -0.025, fd + 0.016);
  box(g, `${name}_FirstAidHinge`, 0.012, 0.34, 0.02, mats.chromeMirror, fx - fw * 0.5 + 0.01, 0, fd + 0.014);
  const faPull = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.09, 8), mats.chromeMirror);
  faPull.position.set(fx + fw * 0.5 - 0.025, 0, fd + 0.026);
  g.add(faPull);

  return g;
}

/**
 * AAA 1:1 Tek84 Intercept / Soter RS Whole-Body Contraband Security X-Ray Scanner Kiosk for Jail Intake.
 */
export function buildBodyScannerKiosk(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Heavy non-slip steel step-up inspection platform with beveled perimeter ramp bumpers & yellow foot stencils
  box(g, `${name}_ScannerPlatformBase`, 1.24, 0.12, 1.16, mats.securitySteelDark, 0, 0.06, 0);
  box(g, `${name}_ScannerPlatformDeck`, 1.18, 0.02, 1.1, mats.galvanizedRack, 0, 0.125, 0);
  for (const pz of [-0.58, 0.58]) {
    const rampEdge = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.24, 10), mats.stainlessSteel);
    rampEdge.rotation.z = Math.PI * 0.5;
    rampEdge.position.set(0, 0.11, pz);
    g.add(rampEdge);
  }
  for (const fx of [-0.16, 0.16]) {
    box(g, `${name}_FootStencil_${fx}`, 0.11, 0.012, 0.26, mats.yellowSafetyLine, fx, 0.136, 0.04, false, false);
  }
  // Tubular stainless detainee stability handrails on left & right sides of step-up platform
  for (const hx of [-0.52, 0.52]) {
    const railCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(hx, 0.12, -0.36),
      new THREE.Vector3(hx, 1.02, -0.36),
      new THREE.Vector3(hx, 1.02, 0.36),
      new THREE.Vector3(hx, 0.12, 0.36),
    ]);
    const rail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 18, 0.018, 8, false), mats.stainlessSteel);
    g.add(rail);
  }

  // Rear X-Ray generator tower & front detector tower with rounded bullnose columns and status beacons
  box(g, `${name}_RearGeneratorTower`, 0.64, 2.24, 0.32, mats.securitySteelDark, 0, 1.12, -0.44);
  box(g, `${name}_RearTowerFace`, 0.56, 2.1, 0.03, mats.stainlessSteel, 0, 1.12, -0.275);
  for (const cx of [-0.32, 0.32]) {
    const bull = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 2.24, 10), mats.stainlessSteel);
    bull.position.set(cx, 1.12, -0.28);
    g.add(bull);
  }
  box(g, `${name}_RadiationHazardStripe`, 0.48, 0.08, 0.035, mats.yellowSafetyLine, 0, 1.48, -0.274);
  box(g, `${name}_ScanActiveBeacon`, 0.38, 0.055, 0.04, mats.ledGreenEmissive, 0, 2.16, -0.272, false, false);

  // Overhead canopy bridge connecting generator tower to front sensor wing with rounded front bullnose
  box(g, `${name}_OverheadBridge`, 0.68, 0.14, 0.96, mats.securitySteelDark, 0, 2.28, -0.06);
  const bridgeBull = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.68, 12), mats.stainlessSteel);
  bridgeBull.rotation.z = Math.PI * 0.5;
  bridgeBull.position.set(0, 2.28, 0.42);
  g.add(bridgeBull);
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.48), mats.aoCircleMat);
  ao.rotation.x = -Math.PI * 0.5;
  ao.position.set(0, 0.014, 0);
  g.add(ao);

  return g;
}

/**
 * AAA 1:1 Electronic Key-Control Cabinet (KeyWatcher) & Tactical Handcuff / Belly-Chain Restraint Locker.
 */
export function buildRestraintAndKeyLocker(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Brushed stainless steel outer housing + rounded corner columns + recessed dark interior key board
  box(g, `${name}_CabinetShell`, 0.92, 0.76, 0.2, mats.stainlessSteel, 0, 0, 0.1);
  for (const cx of [-0.46, 0.46]) {
    const cornerPost = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.76, 10), mats.chromeMirror);
    cornerPost.position.set(cx, 0, 0.195);
    g.add(cornerPost);
  }
  box(g, `${name}_InteriorBackplate`, 0.6, 0.66, 0.04, mats.securitySteelDark, -0.11, 0, 0.08, false, false);

  // Right-side digital keypad & green biometric key-checkout display
  box(g, `${name}_ControlColumn`, 0.22, 0.68, 0.04, mats.securitySteelDark, 0.32, 0, 0.19);
  box(g, `${name}_LCDDisplay`, 0.16, 0.09, 0.015, mats.ledGreenEmissive, 0.32, 0.2, 0.21, false, false);
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.22), mats.phoneKeypadMat);
  pad.position.set(0.32, -0.02, 0.212);
  g.add(pad);

  // Rows of hanging Folger Adam brass cell keys & steel handcuff rings visible through clear ballistic door
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const kx = -0.32 + col * 0.14;
      const ky = 0.16 - row * 0.26;
      box(g, `${name}_KeySlot_${row}_${col}`, 0.04, 0.04, 0.03, mats.chromeMirror, kx, ky + 0.06, 0.11);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.005, 6, 10), row === 0 ? mats.brassGold : mats.chromeMirror);
      ring.position.set(kx, ky, 0.12);
      g.add(ring);
    }
  }

  // Clear polycarbonate inspection window & chrome T-handle latch
  box(g, `${name}_WindowPane`, 0.58, 0.64, 0.015, mats.ballisticGlass, -0.11, 0, 0.195, false, false);
  box(g, `${name}_LatchHandle`, 0.025, 0.11, 0.035, mats.chromeMirror, 0.16, 0, 0.205);

  return g;
}

/**
 * AAA 1:1 Hemispherical Chrome Convex Blind-Spot Security Mirror for Holding Cells & Corridors.
 */
export function buildConvexSecurityMirror(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 8, 20), mats.securitySteelDark);
  g.add(rim);
  const mirrorDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
    mats.chromeMirror,
  );
  mirrorDome.rotation.x = Math.PI * 0.5;
  mirrorDome.scale.set(1, 1, 0.48);
  g.add(mirrorDome);

  return g;
}

/**
 * AAA 1:1 Multi-Part Sculpted Hanging Civilian Garment (Jacket / Hoodie / Shirt on Wire Coat Hanger).
 * Replaces flat blocky boxes with curved hanger hook, angled shoulder bars, rounded shoulder domes,
 * contoured CapsuleGeometry torso, naturally draped left/right sleeves, and collar/hood detail.
 * Origin at top of hanger hook (Y = 0) so it hangs directly from a garment rod.
 */
export function buildSculptedHangingGarment(
  mats: OaklandJailMaterials,
  name: string,
  garmentMat: THREE.Material,
  hasHood = false,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Curved chrome coat hanger hook + angled shoulder bars (spanning along Z so garment hangs perpendicular to rod!)
  const hookRing = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.004, 6, 12, Math.PI * 1.35), mats.chromeMirror);
  hookRing.rotation.y = Math.PI * 0.5;
  hookRing.position.set(0, -0.01, 0);
  g.add(hookRing);
  const hookStem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.06, 6), mats.chromeMirror);
  hookStem.position.set(0, -0.05, 0);
  g.add(hookStem);
  for (const sz of [-1, 1] as const) {
    const hangerArm = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.21, 8), mats.clipboardWood);
    hangerArm.rotation.x = Math.PI * 0.5 + sz * 0.28;
    hangerArm.position.set(0, -0.095, sz * 0.092);
    g.add(hangerArm);
  }

  // Contoured garment torso (soft CapsuleGeometry scaled to realistic jacket/hoodie thickness)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.44, 8, 12), garmentMat);
  torso.scale.set(0.68, 1.0, 1.72);
  torso.position.set(0, -0.39, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  g.add(torso);

  // Rounded shoulder caps & naturally draped left/right sleeves (CapsuleGeometry)
  for (const sz of [-1, 1] as const) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), garmentMat);
    shoulder.scale.set(0.82, 0.92, 1.05);
    shoulder.position.set(0, -0.155, sz * 0.165);
    g.add(shoulder);

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.38, 6, 10), garmentMat);
    sleeve.rotation.x = -sz * 0.08;
    sleeve.rotation.z = 0.05;
    sleeve.position.set(0.008, -0.38, sz * 0.195);
    sleeve.castShadow = true;
    g.add(sleeve);

    // Ribbed wrist cuff at bottom of sleeve
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.034, 0.04, 8), mats.securitySteelDark);
    cuff.position.set(0.008, -0.59, sz * 0.21);
    g.add(cuff);
  }

  // Collar or draped hood + front zipper seam & bottom ribbed waistband hem
  if (hasHood) {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 8), garmentMat);
    hood.scale.set(0.85, 1.15, 0.95);
    hood.position.set(-0.025, -0.13, 0);
    g.add(hood);
  } else {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.018, 8, 12), garmentMat);
    collar.rotation.x = Math.PI * 0.5;
    collar.scale.set(0.82, 1.15, 1.0);
    collar.position.set(0, -0.125, 0);
    g.add(collar);
  }
  box(g, `${name}_ZipperSeam`, 0.012, 0.48, 0.014, mats.chromeMirror, 0.062, -0.38, 0, false, false);
  // Subtle front chest/waist pocket flaps + brass hanger collar claim tag
  for (const pz of [-0.085, 0.085]) {
    box(g, `${name}_Pocket_${pz}`, 0.016, 0.085, 0.078, garmentMat, 0.056, -0.49, pz, false, false);
  }
  const tagWire = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.07, 6), mats.chromeMirror);
  tagWire.position.set(0.05, -0.09, 0.02);
  tagWire.rotation.z = -0.35;
  g.add(tagWire);
  const collarTag = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.048), mats.propertyClaimTagMat);
  collarTag.position.set(0.072, -0.14, 0.02);
  collarTag.rotation.y = Math.PI * 0.5;
  collarTag.rotation.x = 0.08;
  g.add(collarTag);

  const bottomHem = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.082, 0.045, 12), garmentMat);
  bottomHem.scale.set(0.68, 1.0, 1.65);
  bottomHem.position.set(0, -0.64, 0);
  g.add(bottomHem);

  return g;
}

/**
 * AAA 1:1 Sculpted Pillowed Clear Heat-Sealed Inmate Property Bag sitting on the Property Exchange Counter.
 * Replaces sharp glass boxes with contoured rounded-edge clear vinyl pouch, organic folded clothing rolls
 * & sneakers inside, crimped white heat-seal header with brass hanging grommet, and yellow barcode evidence tag.
 */
export function buildSculptedPropertyBag(
  mats: OaklandJailMaterials,
  name: string,
  clothesMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Pillowed clear plastic outer pouch with gusseted base, rounded corner seams & tapered heat-seal neck
  const bw = 0.24;
  const bh = 0.37;
  const bd = 0.32;
  // Slightly wider base gusset so bag settles organically onto the stainless counter
  box(g, `${name}_GussetBase`, bw + 0.018, 0.045, bd + 0.012, mats.propertyBagClear, 0, 0.022, 0, false, false);
  box(g, `${name}_ClearPouchCore`, bw, bh - 0.04, bd, mats.propertyBagClear, 0, bh * 0.5 + 0.02, 0, false, false);
  // Tapered upper shoulder pinch transitioning up into the white heat-sealed crimp bar
  const upperPinch = new THREE.Mesh(new THREE.CylinderGeometry(0.022, bw * 0.48, 0.075, 8), mats.propertyBagClear);
  upperPinch.scale.set(1.0, 1.0, (bd / bw) * 0.98);
  upperPinch.position.set(0, bh + 0.002, 0);
  g.add(upperPinch);
  for (const cx of [-bw * 0.5, bw * 0.5]) {
    for (const cz of [-bd * 0.5, bd * 0.5]) {
      const seamCorner = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, bh - 0.02, 8), mats.propertyBagClear);
      seamCorner.position.set(cx, bh * 0.5 + 0.01, cz);
      g.add(seamCorner);
    }
  }
  // Sculpted folded civilian garment roll + secondary folded tee + layered sneakers + dark leather wallet inside pouch
  const garmentRoll = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.14, 8, 10), clothesMat);
  garmentRoll.rotation.x = Math.PI * 0.5;
  garmentRoll.scale.set(1.26, 1.0, 0.72);
  garmentRoll.position.set(-0.01, 0.095, 0);
  g.add(garmentRoll);

  const topFold = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.12, 8, 10), mats.uniformWhite);
  topFold.rotation.x = Math.PI * 0.5;
  topFold.scale.set(1.18, 1.0, 0.62);
  topFold.position.set(0.01, 0.185, -0.01);
  g.add(topFold);

  // Pair of layered street sneakers (dark upper + white rubber midsole) tucked inside top of pouch
  for (const sz of [-0.058, 0.058]) {
    const midsole = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.095, 6, 8), mats.paperWhite);
    midsole.rotation.z = Math.PI * 0.5;
    midsole.scale.set(0.7, 1.0, 1.15);
    midsole.position.set(0.01, 0.245, sz);
    g.add(midsole);
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.027, 0.09, 6, 8), mats.rubberBaseDark);
    shoe.rotation.z = Math.PI * 0.5;
    shoe.position.set(0.01, 0.268, sz);
    g.add(shoe);
  }
  // Confiscated dark leather wallet & silver belt buckle resting against side of bag
  box(g, `${name}_Wallet`, 0.026, 0.065, 0.085, mats.deputyLeather, 0.072, 0.13, 0.075, false, false);

  // Ribbed white heat-sealed crimp header at top of pouch + dual embossed seal ridges + brass grommet & hanger hook
  box(g, `${name}_HeatSealHeader`, 0.028, 0.052, bd + 0.024, mats.paperWhite, 0, bh + 0.048, 0);
  for (const ry of [bh + 0.036, bh + 0.06]) {
    const sealRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, bd + 0.024, 8), mats.stainlessSteel);
    sealRidge.rotation.x = Math.PI * 0.5;
    sealRidge.position.set(0, ry, 0);
    g.add(sealRidge);
  }
  const grommet = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.004, 6, 12), mats.brassGold);
  grommet.rotation.y = Math.PI * 0.5;
  grommet.position.set(0, bh + 0.05, 0);
  g.add(grommet);
  // Crisp yellow barcode property claim sticker mounted on both East (+X) and West (-X) faces
  for (const sx of [-1, 1] as const) {
    const tagBack = box(g, `${name}_ClaimTagBack_${sx}`, 0.006, 0.082, 0.132, mats.yellowSafetyLine, sx * (bw * 0.5 + 0.005), 0.275, 0.015, false, false);
    tagBack.rotation.z = sx * -0.02;
    const tagFace = new THREE.Mesh(new THREE.PlaneGeometry(0.128, 0.078), mats.propertyClaimTagMat);
    tagFace.position.set(sx * (bw * 0.5 + 0.01), 0.275, 0.015);
    tagFace.rotation.y = sx > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    g.add(tagFace);
  }

  return g;
}

/**
 * AAA 1:1 Brushed Stainless-Steel Institutional Waste Receptacle with Recessed Rubber Plinth,
 * 4 Rounded Vertical Corner Posts, Flared Bullnose Top Rim, and Angled Swing-Flap Push Door.
 */
export function buildInstitutionalTrashReceptacle(
  mats: OaklandJailMaterials,
  name: string,
  w = 0.38,
  h = 0.68,
  d = 0.34,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Recessed black rubber kick-base plinth
  box(g, `${name}_RubberPlinth`, w - 0.04, 0.05, d - 0.04, mats.rubberBaseDark, 0, 0.025, 0);
  // Main brushed stainless cabinet body with 4 rounded vertical corner bullnoses
  const bodyH = h - 0.15;
  box(g, `${name}_StainlessBody`, w - 0.03, bodyH, d, mats.stainlessSteel, 0, 0.05 + bodyH * 0.5, 0);
  box(g, `${name}_StainlessCross`, w, bodyH, d - 0.03, mats.stainlessSteel, 0, 0.05 + bodyH * 0.5, 0);
  for (const cx of [-(w - 0.03) * 0.5, (w - 0.03) * 0.5]) {
    for (const cz of [-(d - 0.03) * 0.5, (d - 0.03) * 0.5]) {
      const cornerCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, bodyH, 10), mats.stainlessSteel);
      cornerCyl.position.set(cx, 0.05 + bodyH * 0.5, cz);
      g.add(cornerCyl);
    }
  }
  // Flared dark security-steel & chrome collar band + pitched stainless hood top with swing-flap push door
  const rimY = 0.05 + bodyH;
  box(g, `${name}_TopCollar`, w + 0.015, 0.035, d + 0.015, mats.securitySteelDark, 0, rimY + 0.015, 0);
  for (const cz of [-(d + 0.015) * 0.5, (d + 0.015) * 0.5]) {
    const bull = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, w + 0.02, 10), mats.chromeMirror);
    bull.rotation.z = Math.PI * 0.5;
    bull.position.set(0, rimY + 0.018, cz);
    g.add(bull);
  }
  box(g, `${name}_TopHood`, w - 0.02, 0.09, d - 0.02, mats.stainlessSteel, 0, rimY + 0.07, 0);
  box(g, `${name}_SwingChuteRecess`, w - 0.08, 0.05, d - 0.1, mats.securitySteelDark, 0, rimY + 0.095, 0, false, false);
  const flapDoor = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.014, d - 0.12), mats.chromeMirror);
  flapDoor.rotation.x = 0.18;
  flapDoor.position.set(0, rimY + 0.105, 0);
  g.add(flapDoor);

  const ao = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.24, d + 0.24), mats.aoCircleMat);
  ao.rotation.x = -Math.PI * 0.5;
  ao.position.set(0, 0.013, 0);
  g.add(ao);

  return g;
}

/**
 * AAA 1:1 Heavy-Duty Molded Detainee Property Storage Tote Bin with Rounded Corner Ribs,
 * Snap-On Bullnose Lid, Chrome Cam-Lock Latches, and Framed Yellow ID Label Pocket.
 */
export function buildSculptedPropertyToteBin(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const w = 0.44;
  const h = 0.27;
  const d = 0.54;
  // Tapered bottom base + main molded tote body + 4 rounded vertical corner ribs
  box(g, `${name}_BottomFoot`, w - 0.04, 0.03, d - 0.04, mats.securitySteelDark, 0, 0.015, 0);
  box(g, `${name}_BinCoreW`, w - 0.03, h, d, mats.mattressVinyl, 0, 0.02 + h * 0.5, 0);
  box(g, `${name}_BinCoreD`, w, h, d - 0.03, mats.mattressVinyl, 0, 0.02 + h * 0.5, 0);
  for (const cx of [-(w - 0.03) * 0.5, (w - 0.03) * 0.5]) {
    for (const cz of [-(d - 0.03) * 0.5, (d - 0.03) * 0.5]) {
      const cornerRib = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, h, 8), mats.mattressVinyl);
      cornerRib.position.set(cx, 0.02 + h * 0.5, cz);
      g.add(cornerRib);
    }
  }
  // External molded reinforcing ribs along the side walls
  for (const rz of [-0.16, 0, 0.16]) {
    box(g, `${name}_SideRib_${rz}`, w + 0.012, h - 0.04, 0.018, mats.cellBarSteel, 0, 0.02 + h * 0.5, rz);
  }
  // Snap-on heavy dark polymer lid with 4 rounded bullnose perimeter rim tubes & corner spheres
  const lidY = 0.02 + h + 0.018;
  box(g, `${name}_LidDeck`, w + 0.02, 0.034, d + 0.02, mats.securitySteelDark, 0, lidY, 0);
  for (const lx of [-(w + 0.02) * 0.5, (w + 0.02) * 0.5]) {
    const bullZ = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, d + 0.02, 8), mats.securitySteelDark);
    bullZ.rotation.x = Math.PI * 0.5;
    bullZ.position.set(lx, lidY, 0);
    g.add(bullZ);
  }
  for (const lz of [-(d + 0.02) * 0.5, (d + 0.02) * 0.5]) {
    const bullX = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, w + 0.02, 8), mats.securitySteelDark);
    bullX.rotation.z = Math.PI * 0.5;
    bullX.position.set(0, lidY, lz);
    g.add(bullX);
  }
  // Dual-flap interlocking hinge seam & molded top stacking ribs on lid
  box(g, `${name}_LidSeamRidge`, 0.022, 0.008, d - 0.02, mats.cellBarSteel, 0, lidY + 0.018, 0, false, false);
  for (const lz of [-0.15, 0.15]) {
    box(g, `${name}_LidCrossRib_${lz}`, w - 0.06, 0.008, 0.022, mats.cellBarSteel, 0, lidY + 0.018, lz, false, false);
  }
  // Molded recessed grip handles on ends + chrome cam-lock security latches + padlock eyes
  for (const lx of [-(w * 0.5 + 0.014), w * 0.5 + 0.014]) {
    box(g, `${name}_CamLatch_${lx.toFixed(2)}`, 0.016, 0.062, 0.095, mats.chromeMirror, lx, lidY - 0.016, 0, false, false);
    box(g, `${name}_GripBar_${lx.toFixed(2)}`, 0.014, 0.024, 0.14, mats.securitySteelDark, lx, lidY - 0.056, 0, false, false);
    const lockEye = new THREE.Mesh(new THREE.TorusGeometry(0.009, 0.003, 6, 10), mats.brassGold);
    lockEye.position.set(lx, lidY - 0.012, 0.056);
    g.add(lockEye);
  }
  // Framed barcode property claim ID pocket on front (-X) face & South (+Z) end face so totes read crisply from every angle
  box(g, `${name}_TagFrame`, 0.016, 0.094, 0.152, mats.securitySteelDark, -w * 0.5 - 0.008, 0.155, 0, false, false);
  const toteTag = new THREE.Mesh(new THREE.PlaneGeometry(0.138, 0.084), mats.propertyClaimTagMat);
  toteTag.position.set(-w * 0.5 - 0.017, 0.155, 0);
  toteTag.rotation.y = -Math.PI * 0.5;
  g.add(toteTag);

  box(g, `${name}_EndGripRecess`, 0.16, 0.03, 0.016, mats.securitySteelDark, 0, lidY - 0.056, d * 0.5 + 0.005, false, false);
  box(g, `${name}_EndTagFrame`, 0.152, 0.088, 0.014, mats.securitySteelDark, 0, 0.145, d * 0.5 + 0.006, false, false);
  const endTag = new THREE.Mesh(new THREE.PlaneGeometry(0.138, 0.078), mats.propertyClaimTagMat);
  endTag.position.set(0, 0.145, d * 0.5 + 0.014);
  g.add(endTag);

  return g;
}

/**
 * AAA 1:1 Framed Institutional Sign Placard with 2-Tier Beveled Gunmetal & Brushed-Stainless Perimeter Bezel
 * and 4 Corner Chrome Allen Bolt Bosses. Oriented facing +Z in local space.
 */
export function buildFramedSignPlacard(
  mats: OaklandJailMaterials,
  name: string,
  w: number,
  h: number,
  signMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Outer gunmetal backing plate + beveled brushed-stainless perimeter frame rails + 4 corner bolt bosses
  box(g, `${name}_OuterBack`, w + 0.07, h + 0.07, 0.032, mats.securitySteelDark, 0, 0, 0);
  const railT = 0.024;
  box(g, `${name}_BezelTop`, w + 0.05, railT, 0.042, mats.stainlessSteel, 0, (h + railT) * 0.5, 0.004);
  box(g, `${name}_BezelBot`, w + 0.05, railT, 0.042, mats.stainlessSteel, 0, -(h + railT) * 0.5, 0.004);
  box(g, `${name}_BezelL`, railT, h + 0.05, 0.042, mats.stainlessSteel, -(w + railT) * 0.5, 0, 0.004);
  box(g, `${name}_BezelR`, railT, h + 0.05, 0.042, mats.stainlessSteel, (w + railT) * 0.5, 0, 0.004);
  for (const cx of [-(w + railT) * 0.5, (w + railT) * 0.5]) {
    for (const cy of [-(h + railT) * 0.5, (h + railT) * 0.5]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.048, 8), mats.chromeMirror);
      bolt.rotation.x = Math.PI * 0.5;
      bolt.position.set(cx, cy, 0.006);
      g.add(bolt);
    }
  }
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), signMat);
  face.name = `${name}_SignFace`;
  face.position.set(0, 0, 0.022);
  g.add(face);

  return g;
}

/**
 * AAA 1:1 Floor-Bolted Institutional Long Meal & Release Bench (for the open bay in front of Holding Tanks 1 & 2).
 * Features heavy dark gunmetal pedestal legs with floor anchor flanges & hex chrome bolts, slotted under-seat
 * stretcher rail, brushed stainless/concrete seat deck with continuous rounded bullnose front/back/end rims
 * and chrome corner sphere unions, plus feathered floor contact AO. Seat top sits at Y = 0.48m.
 */
export function buildLongFrontHoldingBench(
  mats: OaklandJailMaterials,
  name: string,
  length = 3.0,
): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const halfL = length * 0.5;
  const depth = 0.54;
  const halfD = depth * 0.5;

  // Heavy perforated stainless / sealed concrete top deck + under-deck dark steel channel apron
  box(g, `${name}_SeatApron`, length - 0.12, 0.055, depth - 0.06, mats.securitySteelDark, 0, 0.415, 0);
  box(g, `${name}_SeatDeck`, length, 0.068, depth, mats.stainlessSteel, 0, 0.446, 0);
  // Subtle recessed brushed concrete/grip top inlay strip so the long bench reads crisply under troffer lights
  box(g, `${name}_SeatInlay`, length - 0.14, 0.012, depth - 0.14, mats.concreteBench, 0, 0.48, 0);

  // Continuous rounded stainless bullnose perimeter tubing + 4 chrome corner sphere caps
  for (const bz of [-halfD, halfD]) {
    const bull = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, length + 0.01, 12), mats.stainlessSteel);
    bull.rotation.z = Math.PI * 0.5;
    bull.position.set(0, 0.448, bz);
    g.add(bull);
  }
  for (const ex of [-halfL, halfL]) {
    const endBull = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, depth + 0.01, 10), mats.stainlessSteel);
    endBull.rotation.x = Math.PI * 0.5;
    endBull.position.set(ex, 0.448, 0);
    g.add(endBull);
    for (const bz of [-halfD, halfD]) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), mats.chromeMirror);
      cap.position.set(ex, 0.448, bz);
      g.add(cap);
    }
  }

  // Heavy structural under-bench longitudinal stretcher tube + 3 floor-bolted gunmetal pedestal legs
  const stretcher = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, length - 0.58, 10), mats.cellBarSteel);
  stretcher.rotation.z = Math.PI * 0.5;
  stretcher.position.set(0, 0.19, 0);
  g.add(stretcher);

  const legXs = [-halfL + 0.34, 0, halfL - 0.34];
  for (const lx of legXs) {
    // Tapered I-pedestal leg column + top gusset bracket + bolted floor anchor flange plate
    box(g, `${name}_PedestalLeg_${lx.toFixed(2)}`, 0.095, 0.39, 0.36, mats.securitySteelDark, lx, 0.21, 0);
    box(g, `${name}_PedestalRib_${lx.toFixed(2)}`, 0.115, 0.34, 0.1, mats.cellBarSteel, lx, 0.21, 0);
    box(g, `${name}_PedestalGusset_${lx.toFixed(2)}`, 0.16, 0.06, 0.44, mats.securitySteelDark, lx, 0.38, 0);
    box(g, `${name}_FloorFlange_${lx.toFixed(2)}`, 0.22, 0.026, 0.5, mats.securitySteelDark, lx, 0.013, 0);
    for (const bx of [-0.075, 0.075]) {
      for (const bz of [-0.2, 0.2]) {
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.024, 6), mats.chromeMirror);
        bolt.position.set(lx + bx, 0.03, bz);
        g.add(bolt);
      }
    }
  }

  // Soft feathered floor AO contact shadow under the bench
  const ao = new THREE.Mesh(new THREE.PlaneGeometry(length + 0.52, depth + 0.62), mats.aoCircleMat);
  ao.rotation.x = -Math.PI * 0.5;
  ao.position.set(0, 0.013, 0);
  g.add(ao);

  return g;
}

/**
 * AAA 1:1 5-Compartment Insulated Correctional Breakfast Meal Tray (with raised molded perimeter lip,
 * compartmentalized breakfast food portions, institutional white paper drink cup & plastic spork).
 * Base rests cleanly at Y = 0.
 */
export function buildCorrectionalMealTray(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const tw = 0.38;
  const td = 0.28;
  const th = 0.032;

  // Heavy molded dark slate polypropylene insulated tray body + raised perimeter rim walls
  box(g, `${name}_TrayBase`, tw - 0.02, 0.014, td - 0.02, mats.securitySteelDark, 0, 0.007, 0);
  box(g, `${name}_RimN`, tw, th, 0.018, mats.cellBarSteel, 0, th * 0.5, -td * 0.5 + 0.009);
  box(g, `${name}_RimS`, tw, th, 0.018, mats.cellBarSteel, 0, th * 0.5, td * 0.5 - 0.009);
  box(g, `${name}_RimW`, 0.018, th, td - 0.036, mats.cellBarSteel, -tw * 0.5 + 0.009, th * 0.5, 0);
  box(g, `${name}_RimE`, 0.018, th, td - 0.036, mats.cellBarSteel, tw * 0.5 - 0.009, th * 0.5, 0);

  // Molded internal compartment dividers (creating 3 upper + 2 lower wells)
  box(g, `${name}_DivHoriz`, tw - 0.036, th - 0.006, 0.014, mats.cellBarSteel, 0, (th - 0.006) * 0.5, -0.01);
  box(g, `${name}_DivTopL`, 0.014, th - 0.006, 0.115, mats.cellBarSteel, -0.06, (th - 0.006) * 0.5, -0.075);
  box(g, `${name}_DivTopR`, 0.014, th - 0.006, 0.115, mats.cellBarSteel, 0.065, (th - 0.006) * 0.5, -0.075);
  box(g, `${name}_DivBot`, 0.014, th - 0.006, 0.125, mats.cellBarSteel, 0.04, (th - 0.006) * 0.5, 0.065);

  // Breakfast food portions inside compartments (oatmeal/grits, scrambled egg/toast, orange fruit slice, milk/juice cup & white spork)
  box(g, `${name}_MainBreakfast`, 0.175, 0.012, 0.105, mats.paperWhite, -0.072, 0.018, 0.065, false, false);
  box(g, `${name}_BreakfastToast`, 0.088, 0.016, 0.088, mats.cardboardBrown, -0.12, 0.02, -0.074, false, false);
  box(g, `${name}_BreakfastEggs`, 0.095, 0.014, 0.085, mats.yellowSafetyLine, 0.002, 0.019, -0.074, false, false);
  box(g, `${name}_BreakfastFruit`, 0.085, 0.014, 0.082, mats.jumpsuitOrange, 0.122, 0.019, -0.074, false, false);

  // Institutional waxed paper breakfast juice/water cup sitting in lower-right compartment
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.085, 12), mats.paperWhite);
  cup.position.set(0.118, 0.056, 0.068);
  g.add(cup);

  // Small white disposable correctional spork resting across the lower edge
  box(g, `${name}_SporkHandle`, 0.11, 0.005, 0.012, mats.paperWhite, -0.06, 0.034, 0.122, false, false);

  return g;
}

/**
 * AAA 1:1 Sculpted Pair of Institutional Orange County Jail EVA Slides (contoured footbed,
 * slight heel cup rim, and curved arched forefoot strap over an open toe tunnel).
 * Rests cleanly at Y = 0; slides point along +X.
 */
export function buildCountySlidePair(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  for (const [side, sz, yaw] of [
    ['L', -0.058, 0.05],
    ['R', 0.058, -0.05],
  ] as const) {
    const s = new THREE.Group();
    s.name = `${name}_${side}`;
    s.position.set(0, 0, sz);
    s.rotation.y = yaw;

    // Contoured foam EVA sole platform (rounded toe & heel via CapsuleGeometry)
    const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.165, 6, 10), mats.jumpsuitOrange);
    sole.rotation.z = Math.PI * 0.5;
    sole.scale.set(0.32, 1.0, 1.04);
    sole.position.set(0, 0.014, 0);
    sole.castShadow = true;
    sole.receiveShadow = true;
    s.add(sole);

    // Subtle dark textured anti-slip outsole tread layer underneath
    const outsole = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.16, 5, 8), mats.jumpsuitOrangeTrim);
    outsole.rotation.z = Math.PI * 0.5;
    outsole.scale.set(0.14, 1.0, 1.0);
    outsole.position.set(0, 0.005, 0);
    s.add(outsole);

    // Raised heel cradle rim around rear heel cup
    const heelRim = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 12, Math.PI), mats.jumpsuitOrange);
    heelRim.rotation.x = Math.PI * 0.5;
    heelRim.rotation.z = Math.PI * 0.5;
    heelRim.position.set(-0.08, 0.026, 0);
    s.add(heelRim);

    // Curved arched forefoot strap spanning over open toe cavity
    const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.095, 12, 1, true, 0, Math.PI), mats.jumpsuitOrange);
    strap.rotation.z = Math.PI * 0.5;
    strap.rotation.x = -Math.PI * 0.5;
    strap.scale.set(0.95, 1.0, 0.72);
    strap.position.set(0.028, 0.02, 0);
    strap.castShadow = true;
    s.add(strap);

    // Ribbed top accent band across the strap
    const strapBand = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.006, 6, 12, Math.PI), mats.jumpsuitOrangeTrim);
    strapBand.rotation.y = Math.PI * 0.5;
    strapBand.scale.set(1.0, 0.72, 1.0);
    strapBand.position.set(0.028, 0.022, 0);
    s.add(strapBand);

    g.add(s);
  }

  return g;
}

/**
 * AAA 1:1 Pillowed Folded Inmate Dress-In Uniform Kit (folded orange pants + top with stitched OCJ chest tag,
 * crisp white thermal tee, rolled white tube socks, sculpted orange county slides & flat clear street-clothes bag).
 * Rests cleanly at Y = 0; designed for Changing Room benches and counter staging.
 */
export function buildFoldedUniformKit(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const addFoldedLayer = (
    label: string,
    w: number,
    h: number,
    d: number,
    y: number,
    mat: THREE.Material,
    rotY = 0,
  ) => {
    const lg = new THREE.Group();
    lg.position.set(0.3, y, 0);
    lg.rotation.y = rotY;
    box(lg, `${name}_${label}_Core`, w, h, d, mat, 0, 0, 0);
    for (const sz of [-d * 0.5, d * 0.5]) {
      const lipZ = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.48, h * 0.48, w, 10), mat);
      lipZ.rotation.z = Math.PI * 0.5;
      lipZ.scale.set(1.0, 1.0, 0.65);
      lipZ.position.set(0, 0, sz);
      lg.add(lipZ);
    }
    for (const sx of [-w * 0.5, w * 0.5]) {
      const lipX = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.48, h * 0.48, d, 10), mat);
      lipX.rotation.x = Math.PI * 0.5;
      lipX.scale.set(0.65, 1.0, 1.0);
      lipX.position.set(sx, 0, 0);
      lg.add(lipX);
    }
    g.add(lg);
  };

  // Bottom folded jumpsuit pants + upper folded jumpsuit top + crisp white thermal shirt
  addFoldedLayer('Pants', 0.36, 0.052, 0.28, 0.026, mats.jumpsuitOrange, 0.02);
  addFoldedLayer('Top', 0.34, 0.048, 0.26, 0.075, mats.jumpsuitOrange, -0.03);
  addFoldedLayer('ThermalTee', 0.26, 0.024, 0.21, 0.112, mats.uniformWhite, 0.04);

  // Stitched white OCJ intake tag visible on front edge of folded orange top
  const tagMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.088, 0.044), mats.inmateChestTagMat);
  tagMesh.rotation.x = -Math.PI * 0.5;
  tagMesh.position.set(0.39, 0.1, 0.085);
  g.add(tagMesh);

  // Rolled pair of white institutional tube socks tucked beside the jumpsuit stack
  for (const [si, sz] of [
    [0, -0.055],
    [1, 0.055],
  ] as const) {
    const sock = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.065, 6, 10), mats.uniformWhite);
    sock.rotation.z = Math.PI * 0.5;
    sock.position.set(0.01, 0.028, sz);
    sock.rotation.y = si === 0 ? 0.14 : -0.1;
    sock.castShadow = true;
    g.add(sock);
  }

  // Sculpted orange county jail slides sitting on the left side of the kit
  const slides = buildCountySlidePair(mats, `${name}_Slides`);
  slides.position.set(-0.34, 0, 0.02);
  slides.rotation.y = -Math.PI * 0.5 + 0.12;
  g.add(slides);

  // Flat folded clear poly street-clothes property bag with yellow claim sticker ready for dress-in
  box(g, `${name}_EmptyBag`, 0.22, 0.008, 0.16, mats.propertyBagClear, -0.02, 0.004, -0.13, false, false);
  const bagTag = new THREE.Mesh(new THREE.PlaneGeometry(0.082, 0.05), mats.propertyClaimTagMat);
  bagTag.rotation.x = -Math.PI * 0.5;
  bagTag.position.set(-0.02, 0.01, -0.13);
  g.add(bagTag);

  return g;
}

/**
 * AAA 1:1 Correctional Stainless Digital Property Bench Scale with Rubber Leveling Feet,
 * Ribbed Brushed-Stainless Weighing Platter, and Angled Backlit LCD Readout Console ("12.45 LB · TARE").
 * Rests cleanly at Y = 0; console faces East (+X).
 */
export function buildDigitalPropertyScale(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // 4 rubber leveling feet
  for (const fx of [-0.14, 0.14]) {
    for (const fz of [-0.14, 0.14]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.014, 10), mats.rubberBaseDark);
      foot.position.set(fx, 0.007, fz);
      g.add(foot);
    }
  }
  // Beveled dark gunmetal lower scale chassis + rounded corner bumpers
  box(g, `${name}_LowerBody`, 0.34, 0.056, 0.34, mats.securitySteelDark, 0, 0.042, 0);
  for (const cx of [-0.165, 0.165]) {
    for (const cz of [-0.165, 0.165]) {
      const corner = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.056, 8), mats.cellBarSteel);
      corner.position.set(cx, 0.042, cz);
      g.add(corner);
    }
  }
  // Stainless weighing spider pedestal + brushed stainless platter with bullnose edges & anti-slip ribs
  box(g, `${name}_PlatterPedestal`, 0.24, 0.014, 0.24, mats.cellBarSteel, 0, 0.075, 0);
  box(g, `${name}_PlatterTop`, 0.31, 0.018, 0.31, mats.stainlessSteel, 0, 0.09, 0);
  for (const sz of [-0.155, 0.155]) {
    const bullX = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.31, 10), mats.chromeMirror);
    bullX.rotation.z = Math.PI * 0.5;
    bullX.position.set(0, 0.09, sz);
    g.add(bullX);
  }
  for (const sx of [-0.155, 0.155]) {
    const bullZ = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.31, 10), mats.chromeMirror);
    bullZ.rotation.x = Math.PI * 0.5;
    bullZ.position.set(sx, 0.09, 0);
    g.add(bullZ);
  }
  for (let r = -2; r <= 2; r++) {
    box(g, `${name}_PlatterRib_${r}`, 0.24, 0.004, 0.008, mats.chromeMirror, 0, 0.101, r * 0.052, false, false);
  }

  // Angled front-east backlit LCD console pod protruding cleanly toward +X
  const pod = new THREE.Group();
  pod.position.set(0.198, 0.052, 0);
  pod.rotation.z = 0.42;
  box(pod, `${name}_ConsoleHousing`, 0.068, 0.088, 0.26, mats.securitySteelDark, 0, 0, 0);
  box(pod, `${name}_ConsoleBezel`, 0.012, 0.076, 0.244, mats.cellBarSteel, 0.032, 0, 0, false, false);
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.145, 0.054), mats.propertyScaleDisplayMat);
  lcd.rotation.y = Math.PI * 0.5;
  lcd.position.set(0.04, 0.002, -0.036);
  pod.add(lcd);
  // 4 tactile membrane keys (ZERO / TARE / UNIT / HOLD) beside LCD
  for (let k = 0; k < 4; k++) {
    const kz = 0.056 + (k % 2) * 0.034;
    const ky = k < 2 ? 0.015 : -0.015;
    const keyMat = k === 0 ? mats.firePipeRed : k === 1 ? mats.yellowSafetyLine : mats.chromeMirror;
    box(pod, `${name}_Key_${k}`, 0.01, 0.02, 0.024, keyMat, 0.038, ky, kz, false, false);
  }
  g.add(pod);

  return g;
}

/**
 * AAA 1:1 Industrial Thermal Property Label Printer (Zebra GX-style) with Two-Tone Clamshell Lid,
 * Translucent Side Media Window revealing a Wound Yellow Barcode Roll inside, Chrome Tear-Off Bar,
 * Status LEDs, and Emerging Curved Printed Barcode Claim Label. Rests at Y = 0; outputs toward +X.
 */
export function buildThermalLabelPrinter(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Rubber foot pads + institutional off-white lower housing
  for (const fx of [-0.095, 0.095]) {
    for (const fz of [-0.085, 0.085]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.01, 8), mats.rubberBaseDark);
      foot.position.set(fx, 0.005, fz);
      g.add(foot);
    }
  }
  box(g, `${name}_LowerShell`, 0.26, 0.092, 0.22, mats.uniformWhite, 0, 0.054, 0);
  // Hinged dark-slate upper clamshell lid with rounded front & rear bullnose spines
  box(g, `${name}_UpperClamshell`, 0.24, 0.082, 0.214, mats.securitySteelDark, -0.008, 0.136, 0);
  for (const rx of [-0.128, 0.112]) {
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.214, 12), mats.securitySteelDark);
    spine.rotation.x = Math.PI * 0.5;
    spine.position.set(rx, 0.138, 0);
    g.add(spine);
  }
  // Translucent inspection window on both Z sides showing the wound yellow barcode label roll inside!
  const rollCore = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.165, 16), mats.yellowSafetyLine);
  rollCore.rotation.x = Math.PI * 0.5;
  rollCore.position.set(-0.025, 0.12, 0);
  g.add(rollCore);
  const rollHub = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.172, 12), mats.cardboardBrown);
  rollHub.rotation.x = Math.PI * 0.5;
  rollHub.position.set(-0.025, 0.12, 0);
  g.add(rollHub);
  for (const sz of [-0.109, 0.109]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.068), mats.propertyBagClear);
    win.position.set(-0.022, 0.128, sz);
    if (sz < 0) win.rotation.y = Math.PI;
    g.add(win);
  }
  // Yellow side clamshell release latches
  for (const sz of [-0.11, 0.11]) {
    box(g, `${name}_Latch_${sz}`, 0.034, 0.018, 0.01, mats.yellowSafetyLine, 0.052, 0.098, sz, false, false);
  }

  // Front (+X) media dispenser bezel, chrome serrated tear-off bar, Feed button & glowing status LED
  box(g, `${name}_FrontSlotRecess`, 0.018, 0.032, 0.165, mats.rubberBaseDark, 0.126, 0.096, 0, false, false);
  const tearBar = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.162, 8), mats.chromeMirror);
  tearBar.rotation.x = Math.PI * 0.5;
  tearBar.position.set(0.138, 0.112, 0);
  g.add(tearBar);
  box(g, `${name}_FeedButton`, 0.012, 0.024, 0.032, mats.cellBarSteel, 0.132, 0.145, 0.068, false, false);
  box(g, `${name}_PowerLED`, 0.01, 0.012, 0.012, mats.ledGreenEmissive, 0.134, 0.145, 0.038, false, false);

  // Curved emerging printed yellow barcode claim tag peeling smoothly out of the front slot
  const labelPivot = new THREE.Group();
  labelPivot.position.set(0.134, 0.094, 0);
  labelPivot.rotation.z = -0.34;
  const tagSheet = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.088), mats.propertyClaimTagMat);
  tagSheet.rotation.x = -Math.PI * 0.5;
  tagSheet.position.set(0.056, 0, 0);
  labelPivot.add(tagSheet);
  g.add(labelPivot);

  return g;
}

/**
 * AAA 1:1 Commercial 16-Inch Impulse Poly-Bag Heat Sealer with Cast Wedge Chassis, Cooling Vents,
 * PTFE Teflon Heating Strip, Hinged Red Anodized Pressure Arm with Ribbed Grip Knob, and Rotary Heat-Timer Dial.
 * Rests at Y = 0; aligned along Z (0.46m long).
 */
export function buildBagHeatSealer(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // 4 rubber leveling feet
  for (const fx of [-0.06, 0.06]) {
    for (const fz of [-0.19, 0.19]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.01, 8), mats.rubberBaseDark);
      foot.position.set(fx, 0.005, fz);
      g.add(foot);
    }
  }
  // Heavy cast wedge-style base housing + brushed stainless top work deck
  box(g, `${name}_BaseBody`, 0.155, 0.068, 0.44, mats.cellBarSteel, 0, 0.044, 0);
  box(g, `${name}_TopDeck`, 0.145, 0.012, 0.43, mats.stainlessSteel, 0, 0.082, 0);
  // Side cooling louver slots
  for (let v = 0; v < 5; v++) {
    box(g, `${name}_Vent_${v}`, 0.16, 0.008, 0.018, mats.securitySteelDark, 0, 0.042, -0.14 + v * 0.045, false, false);
  }
  // PTFE teflon heat-seal element strip + amber silicone pad running along the sealing bed
  box(g, `${name}_SiliconePad`, 0.036, 0.008, 0.37, mats.cardboardBrown, 0, 0.09, -0.01, false, false);
  box(g, `${name}_TeflonTapeStrip`, 0.022, 0.004, 0.365, mats.paperWhite, 0, 0.095, -0.01, false, false);

  // Rear stainless hinge clevis bracket + hinged red anodized compression arm angled slightly open
  box(g, `${name}_HingeBracket`, 0.064, 0.062, 0.058, mats.securitySteelDark, 0, 0.105, -0.2);
  const hingePin = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.072, 10), mats.chromeMirror);
  hingePin.rotation.z = Math.PI * 0.5;
  hingePin.position.set(0, 0.118, -0.2);
  g.add(hingePin);

  const armPivot = new THREE.Group();
  armPivot.position.set(0, 0.118, -0.2);
  armPivot.rotation.x = -0.15; // Slightly lifted ready for next inmate property bag
  box(armPivot, `${name}_RedArm`, 0.048, 0.032, 0.42, mats.firePipeRed, 0, 0.01, 0.21);
  // Under-arm dark rubber compression bar
  box(armPivot, `${name}_ArmRubberPad`, 0.032, 0.014, 0.35, mats.rubberBaseDark, 0, -0.012, 0.19);
  // Ergonomic ribbed handle stem & rounded black grip knob at front end (+Z)
  const knobStem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.042, 8), mats.chromeMirror);
  knobStem.rotation.x = Math.PI * 0.5;
  knobStem.position.set(0, 0.012, 0.435);
  armPivot.add(knobStem);
  const gripKnob = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), mats.rubberBaseDark);
  gripKnob.scale.set(1.0, 0.92, 1.35);
  gripKnob.position.set(0, 0.012, 0.468);
  gripKnob.castShadow = true;
  armPivot.add(gripKnob);
  g.add(armPivot);

  // Front-mounted rotary heat-timer dial (1–8), red illuminated power rocker switch & green indicator LED
  const dialBase = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.014, 14), mats.securitySteelDark);
  dialBase.rotation.x = Math.PI * 0.5;
  dialBase.position.set(0.034, 0.048, 0.224);
  g.add(dialBase);
  const dialKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.018, 12), mats.chromeMirror);
  dialKnob.rotation.x = Math.PI * 0.5;
  dialKnob.position.set(0.034, 0.048, 0.236);
  g.add(dialKnob);
  box(g, `${name}_PowerSwitch`, 0.016, 0.022, 0.014, mats.firePipeRed, -0.036, 0.048, 0.224, false, false);
  box(g, `${name}_ReadyLED`, 0.01, 0.01, 0.01, mats.ledGreenEmissive, -0.008, 0.052, 0.224, false, false);

  return g;
}

/**
 * AAA 1:1 Hollow Open Corrugated Property Supply Carton with Printed OCSO Warehouse Stencils,
 * Angled Open Top Flaps, and Dense Visible Stacks of Clear Poly Bags & Yellow Claim Labels Inside.
 * Rests cleanly at Y = 0.
 */
export function buildPropertySupplyBox(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const w = 0.3;
  const h = 0.22;
  const d = 0.36;
  const t = 0.012;

  // True 4-walled hollow corrugated carton + floor slab
  box(g, `${name}_Floor`, w, t, d, mats.cardboardBrown, 0, t * 0.5, 0);
  box(g, `${name}_WallW`, t, h, d, mats.cardboardBrown, -w * 0.5 + t * 0.5, h * 0.5, 0);
  box(g, `${name}_WallE`, t, h, d, mats.cardboardBrown, w * 0.5 - t * 0.5, h * 0.5, 0);
  box(g, `${name}_WallN`, w - t * 2, h, t, mats.cardboardBrown, 0, h * 0.5, -d * 0.5 + t * 0.5);
  box(g, `${name}_WallS`, w - t * 2, h, t, mats.cardboardBrown, 0, h * 0.5, d * 0.5 - t * 0.5);

  // Crisp black OCSO stencil panels on East (+X) and South (+Z) exterior faces
  const stencilE = new THREE.Mesh(new THREE.PlaneGeometry(d - 0.02, h - 0.02), mats.propertyCartonStencilMat);
  stencilE.rotation.y = Math.PI * 0.5;
  stencilE.position.set(w * 0.5 + 0.002, h * 0.5, 0);
  g.add(stencilE);
  const stencilS = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.02, h - 0.02), mats.propertyCartonStencilMat);
  stencilS.position.set(0, h * 0.5, d * 0.5 + 0.002);
  g.add(stencilS);

  // 4 realistic outward-angled open cardboard top flaps
  const flapW = new THREE.Group();
  flapW.position.set(-w * 0.5 + t * 0.5, h, 0);
  flapW.rotation.z = 1.92;
  box(flapW, `${name}_FlapW`, 0.135, 0.009, d - 0.01, mats.cardboardBrown, 0.068, 0, 0);
  g.add(flapW);

  const flapE = new THREE.Group();
  flapE.position.set(w * 0.5 - t * 0.5, h, 0);
  flapE.rotation.z = -1.78;
  box(flapE, `${name}_FlapE`, 0.135, 0.009, d - 0.01, mats.cardboardBrown, -0.068, 0, 0);
  // Torn yellow tape strip clinging to East flap
  box(flapE, `${name}_FlapTape`, 0.028, 0.011, d - 0.04, mats.yellowSafetyLine, -0.12, 0.002, 0, false, false);
  g.add(flapE);

  const flapN = new THREE.Group();
  flapN.position.set(0, h, -d * 0.5 + t * 0.5);
  flapN.rotation.x = -1.12;
  box(flapN, `${name}_FlapN`, w - 0.02, 0.009, 0.115, mats.cardboardBrown, 0, 0, 0.058);
  g.add(flapN);

  const flapS = new THREE.Group();
  flapS.position.set(0, h, d * 0.5 - t * 0.5);
  flapS.rotation.x = 1.05;
  box(flapS, `${name}_FlapS`, w - 0.02, 0.009, 0.115, mats.cardboardBrown, 0, 0, -0.058);
  g.add(flapS);

  // Visible contents inside the open carton: stacked clear folded poly bags + yellow claim tag bundles + spare label roll
  for (let b = 0; b < 5; b++) {
    box(
      g,
      `${name}_BagPack_${b}`,
      0.24,
      0.028,
      0.16,
      b % 2 === 0 ? mats.propertyBagClear : mats.paperWhite,
      0,
      0.032 + b * 0.032,
      -0.075,
      false,
      false,
    );
  }
  box(g, `${name}_YellowTagStack`, 0.22, 0.13, 0.13, mats.yellowSafetyLine, -0.01, 0.085, 0.09, false, false);
  const topLabel = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.09), mats.propertyClaimTagMat);
  topLabel.rotation.x = -Math.PI * 0.5;
  topLabel.position.set(-0.01, 0.152, 0.09);
  g.add(topLabel);

  return g;
}

/**
 * AAA 1:1 Handheld Heavy-Duty Packing Tape Dispenser Gun resting flat on the Property Counter,
 * complete with ergonomic pistol grip, stamped chrome twin side-frames, rubber feed roller,
 * serrated steel cutter edge, and loaded bright-yellow security tape roll. Rests at Y = 0.
 */
export function buildTapeDispenserGun(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  // Lay the tape gun on its side cleanly at Y = 0.036 so it rests naturally on the stainless countertop
  const gun = new THREE.Group();
  gun.position.set(0, 0.034, 0);
  gun.rotation.x = Math.PI * 0.5;

  // Stamped stainless/chrome twin side frame plates + serrated cutter blade + rubber wipe roller
  for (const sz of [-0.028, 0.028]) {
    box(gun, `${name}_SideFrame_${sz}`, 0.14, 0.078, 0.005, mats.stainlessSteel, 0.01, 0.01, sz);
  }
  // Pistol grip handle extending downward (-Y in gun local space)
  const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.085, 6, 8), mats.firePipeRed);
  grip.rotation.z = 0.22;
  grip.position.set(-0.048, -0.055, 0);
  gun.add(grip);

  // Loaded bright yellow packing tape roll + cardboard core hub
  const tapeRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.048, 18), mats.yellowSafetyLine);
  tapeRoll.rotation.x = Math.PI * 0.5;
  tapeRoll.position.set(-0.022, 0.026, 0);
  tapeRoll.castShadow = true;
  gun.add(tapeRoll);
  const coreHub = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.052, 14), mats.cardboardBrown);
  coreHub.rotation.x = Math.PI * 0.5;
  coreHub.position.set(-0.022, 0.026, 0);
  gun.add(coreHub);

  // Front rubber application roller + chrome serrated cutter plate + tape strip feeding forward
  const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 10), mats.rubberBaseDark);
  roller.rotation.x = Math.PI * 0.5;
  roller.position.set(0.078, 0.008, 0);
  gun.add(roller);
  box(gun, `${name}_CutterPlate`, 0.024, 0.006, 0.052, mats.chromeMirror, 0.076, 0.036, 0, false, false);
  box(gun, `${name}_TapeStrip`, 0.072, 0.003, 0.046, mats.yellowSafetyLine, 0.032, 0.042, 0, false, false);

  g.add(gun);
  return g;
}

/**
 * AAA 1:1 Industrial Galvanized County Uniform Shelving Rack with Slotted Angle-Iron Uprights,
 * Diagonal Steel X-Bracing, High-Contrast Size Label Channels ("S | M | L | XL | 2XL | 3XL"),
 * Real Sculpted Pairs of Orange County Slides & Tube Socks on Bottom Shelf, and Multi-Layer Pillowed
 * Folded Jumpsuits, Trustee Sets, Thermal Shirts & Stitched Wool Blankets above.
 */
export function buildUniformShelvingRack(
  mats: OaklandJailMaterials,
  name: string,
  rackIndex: number,
): THREE.Group {
  const rack = new THREE.Group();
  rack.name = name;

  // 4 heavy slotted angle-iron corner posts + bolted floor foot plates + hex anchor bolts
  for (const px of [-0.32, 0.32]) {
    for (const pz of [-0.88, 0.88]) {
      box(rack, `${name}_Post_${px}_${pz}`, 0.048, 2.28, 0.048, mats.galvanizedRack, px, 1.14, pz);
      box(rack, `${name}_FootPlate_${px}_${pz}`, 0.095, 0.022, 0.095, mats.securitySteelDark, px, 0.011, pz);
      // Corner gusset braces at top & bottom shelf
      box(rack, `${name}_TopGusset_${px}_${pz}`, 0.068, 0.085, 0.068, mats.cellBarSteel, px, 2.22, pz);
    }
  }

  // Diagonal galvanized steel back (-X) X-bracing & side (±Z) cross-braces
  for (const dir of [-1, 1] as const) {
    const backBrace = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.028, 2.48), mats.galvanizedRack);
    backBrace.position.set(-0.33, 1.14, 0);
    backBrace.rotation.x = dir * 0.78;
    rack.add(backBrace);
  }
  for (const sz of [-0.88, 0.88]) {
    for (const sy of [0.5, 1.08, 1.66]) {
      box(rack, `${name}_SideTie_${sz}_${sy}`, 0.64, 0.024, 0.016, mats.galvanizedRack, 0, sy, sz);
    }
  }

  const shelfYs = [0.22, 0.78, 1.36, 1.94];
  shelfYs.forEach((sy, sIdx) => {
    box(rack, `${name}_Shelf_${sIdx}`, 0.68, 0.036, 1.82, mats.galvanizedRack, 0, sy, 0);
    // Front (+X) dark steel C-channel + crisp high-contrast size strip ("S | M | L | XL | 2XL | 3XL")
    box(rack, `${name}_FrontChannel_${sIdx}`, 0.026, 0.056, 1.83, mats.securitySteelDark, 0.342, sy - 0.003, 0);
    const sizeStrip = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 0.044), mats.propertyShelfSizeStripMat);
    sizeStrip.rotation.y = Math.PI * 0.5;
    sizeStrip.position.set(0.357, sy - 0.002, 0);
    rack.add(sizeStrip);

    // Chrome vertical shelf divider wires separating folded uniform bays
    if (sIdx > 0) {
      for (const dz of [-0.43, 0, 0.43]) {
        const div = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.36, 6), mats.chromeMirror);
        div.position.set(0.18, sy + 0.2, dz);
        rack.add(div);
      }
    }

    if (sIdx === 0) {
      // Bottom shelf: 5 paired sculpted orange county slides + 2 stacked bundles of rolled white institutional tube socks
      for (let sh = 0; sh < 5; sh++) {
        const pair = buildCountySlidePair(mats, `${name}_ShelfSlides_${sh}`);
        pair.position.set(0.04, sy + 0.019, -0.7 + sh * 0.27);
        pair.rotation.y = ((sh + rackIndex) % 2 === 0 ? 0.06 : -0.05);
        rack.add(pair);
      }
      // Rolled white tube sock bundles at the South (+Z) end of the bottom shelf
      for (let b = 0; b < 2; b++) {
        for (let r = 0; r < 3; r++) {
          const sock = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.14, 6, 10), mats.uniformWhite);
          sock.rotation.z = Math.PI * 0.5;
          sock.position.set(0.02, sy + 0.05 + b * 0.062, 0.56 + r * 0.095);
          sock.castShadow = true;
          rack.add(sock);
        }
      }
    } else {
      const stackMat =
        sIdx === 1
          ? mats.jumpsuitOrange
          : sIdx === 2
            ? rackIndex === 0
              ? mats.trusteeGreen
              : mats.uniformWhite
            : mats.blanketGray;

      for (let p = 0; p < 4; p++) {
        const foldZ = -0.64 + p * 0.43;
        const layers = sIdx === 3 ? 3 : 4;
        const layerH = sIdx === 3 ? 0.096 : 0.072;
        for (let ly = 0; ly < layers; ly++) {
          const foldW = 0.44 - (ly % 2) * 0.018;
          const foldD = 0.35 - (ly % 3 === 1 ? 0.016 : 0);
          const foldY = sy + 0.02 + layerH * 0.5 + ly * (layerH + 0.008);
          const jitterYaw = (((p * 7 + ly * 3 + rackIndex * 5) % 5) - 2) * 0.018;

          const fGrp = new THREE.Group();
          fGrp.position.set(0.03, foldY, foldZ);
          fGrp.rotation.y = jitterYaw;
          box(fGrp, `${name}_Fold_${sIdx}_${p}_${ly}`, foldW, layerH, foldD, stackMat, 0, 0, 0);

          // Soft rounded front (+X) & side (±Z) fold bolsters so every stack reads like pillowed fabric
          const frontLip = new THREE.Mesh(new THREE.CylinderGeometry(layerH * 0.49, layerH * 0.49, foldD, 10), stackMat);
          frontLip.rotation.x = Math.PI * 0.5;
          frontLip.scale.set(0.68, 1.0, 1.0);
          frontLip.position.set(foldW * 0.5, 0, 0);
          fGrp.add(frontLip);

          for (const sideZ of [-foldD * 0.5, foldD * 0.5]) {
            const sideLip = new THREE.Mesh(new THREE.CylinderGeometry(layerH * 0.46, layerH * 0.46, foldW, 8), stackMat);
            sideLip.rotation.z = Math.PI * 0.5;
            sideLip.scale.set(1.0, 1.0, 0.62);
            sideLip.position.set(0, 0, sideZ);
            fGrp.add(sideLip);
          }

          // Top jumpsuit folds get crisp stitched white OCJ size/ID tags; wool blankets get stitched dark edge binding
          if (sIdx === 1 && ly === layers - 1) {
            const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.034), mats.inmateChestTagMat);
            tag.rotation.y = Math.PI * 0.5;
            tag.position.set(foldW * 0.5 + layerH * 0.34, 0, 0.04);
            fGrp.add(tag);
          } else if (sIdx === 3) {
            box(fGrp, `${name}_BlanketTrim_${p}_${ly}`, 0.012, 0.016, foldD + 0.01, mats.securitySteelDark, foldW * 0.5 + 0.018, 0, 0, false, false);
          }
          rack.add(fGrp);
        }
      }
    }
  });

  return rack;
}

/**
 * AAA 1:1 Hollow Rolling Correctional Soiled-Laundry Hamper Cart with Tubular Undercarriage Frame,
 * 4 Swivel Caster Assemblies, Corner Donut Bumpers, 4-Walled Ribbed Steel/Poly Hopper, Ergonomic
 * Stainless Tubular Push-Handle, and Organic Heaped Pile of Used Orange Jumpsuits, Tees & Blankets inside.
 * Rests cleanly at Y = 0.
 */
export function buildRollingLaundryCart(mats: OaklandJailMaterials, name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;

  const w = 0.88;
  const d = 0.64;
  const hopperBotY = 0.13;
  const hopperH = 0.66;
  const hopperTopY = hopperBotY + hopperH;
  const wallT = 0.032;

  // 4 swivel caster assemblies (rubber tread wheel + steel U-fork + top mounting plate) + corner donut bumpers
  for (const cx of [-0.34, 0.34]) {
    for (const cz of [-0.23, 0.23]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.032, 12), mats.rubberBaseDark);
      wheel.rotation.z = Math.PI * 0.5;
      wheel.position.set(cx, 0.046, cz);
      wheel.castShadow = true;
      g.add(wheel);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.038, 8), mats.chromeMirror);
      hub.rotation.z = Math.PI * 0.5;
      hub.position.set(cx, 0.046, cz);
      g.add(hub);
      box(g, `${name}_CasterFork_${cx}_${cz}`, 0.046, 0.068, 0.048, mats.stainlessSteel, cx, 0.072, cz);
      box(g, `${name}_CasterPlate_${cx}_${cz}`, 0.078, 0.012, 0.078, mats.securitySteelDark, cx, 0.11, cz);

      const donut = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.018, 8, 14), mats.rubberBaseDark);
      donut.rotation.x = Math.PI * 0.5;
      donut.position.set(cx * 1.28, 0.13, cz * 1.38);
      g.add(donut);
    }
  }

  // Heavy dark-steel chassis base frame + hollow 4-walled ribbed hopper body
  box(g, `${name}_ChassisBase`, w + 0.02, 0.042, d + 0.02, mats.securitySteelDark, 0, hopperBotY - 0.01, 0);
  // True hollow 4-walled hamper hopper so the heaped laundry sits authentically inside!
  box(g, `${name}_HopperFloor`, w - wallT * 2, 0.024, d - wallT * 2, mats.securitySteelDark, 0, hopperBotY + 0.012, 0);
  box(g, `${name}_HopperWallN`, w, hopperH, wallT, mats.galvanizedRack, 0, hopperBotY + hopperH * 0.5, -d * 0.5 + wallT * 0.5);
  box(g, `${name}_HopperWallS`, w, hopperH, wallT, mats.galvanizedRack, 0, hopperBotY + hopperH * 0.5, d * 0.5 - wallT * 0.5);
  box(g, `${name}_HopperWallW`, wallT, hopperH, d - wallT * 2, mats.galvanizedRack, -w * 0.5 + wallT * 0.5, hopperBotY + hopperH * 0.5, 0);
  box(g, `${name}_HopperWallE`, wallT, hopperH, d - wallT * 2, mats.galvanizedRack, w * 0.5 - wallT * 0.5, hopperBotY + hopperH * 0.5, 0);

  // Exterior horizontal reinforcing rib bands + dark vertical corner bumper strips
  for (const ry of [0.32, 0.56]) {
    box(g, `${name}_RibNS_${ry}`, w + 0.022, 0.026, d + 0.012, mats.cellBarSteel, 0, ry, 0);
  }
  for (const cx of [-w * 0.5, w * 0.5]) {
    for (const cz of [-d * 0.5, d * 0.5]) {
      const colBump = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, hopperH + 0.02, 10), mats.rubberBaseDark);
      colBump.position.set(cx, hopperBotY + hopperH * 0.5, cz);
      g.add(colBump);
    }
  }

  // Continuous brushed-stainless & dark-rubber perimeter top rim + corner chrome unions
  for (const rz of [-d * 0.5, d * 0.5]) {
    const rimEW = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, w + 0.01, 10), mats.rubberBaseDark);
    rimEW.rotation.z = Math.PI * 0.5;
    rimEW.position.set(0, hopperTopY + 0.01, rz);
    g.add(rimEW);
  }
  for (const rx of [-w * 0.5, w * 0.5]) {
    const rimNS = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, d + 0.01, 10), mats.rubberBaseDark);
    rimNS.rotation.x = Math.PI * 0.5;
    rimNS.position.set(rx, hopperTopY + 0.01, 0);
    g.add(rimNS);
    for (const rz of [-d * 0.5, d * 0.5]) {
      const cornerCap = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), mats.chromeMirror);
      cornerCap.position.set(rx, hopperTopY + 0.01, rz);
      g.add(cornerCap);
    }
  }

  // Ergonomic curved stainless tubular push-handle bar on the East (+X) end for deputies to wheel the cart
  for (const hz of [-0.22, 0.22]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.22, 10), mats.chromeMirror);
    post.rotation.z = -0.35;
    post.position.set(w * 0.5 + 0.04, hopperTopY + 0.075, hz);
    g.add(post);
  }
  const pushBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.48, 12), mats.chromeMirror);
  pushBar.rotation.x = Math.PI * 0.5;
  pushBar.position.set(w * 0.5 + 0.078, hopperTopY + 0.17, 0);
  g.add(pushBar);

  // Heaped organic mound of soiled orange jumpsuits, white thermal tees & a gray blanket inside the hollow hopper
  const fillMound = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), mats.jumpsuitOrange);
  fillMound.scale.set(1.02, 0.48, 0.72);
  fillMound.position.set(-0.02, hopperTopY - 0.1, 0);
  g.add(fillMound);

  const rumples: Array<[number, number, number, number, number, THREE.Material]> = [
    [-0.18, hopperTopY + 0.03, -0.1, 0.24, 0.18, mats.jumpsuitOrange],
    [0.14, hopperTopY + 0.04, 0.08, -0.38, -0.12, mats.jumpsuitOrange],
    [-0.04, hopperTopY + 0.06, 0.12, 0.85, 0.22, mats.uniformWhite],
    [0.18, hopperTopY + 0.02, -0.14, -0.62, 0.14, mats.blanketGray],
    [-0.22, hopperTopY + 0.01, 0.14, 0.42, -0.18, mats.jumpsuitOrange],
    [0.02, hopperTopY + 0.07, -0.04, 1.12, 0.08, mats.jumpsuitOrange],
  ];
  for (const [rx, ry, rz, yaw, tilt, mat] of rumples) {
    const fold = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.24, 6, 10), mat);
    fold.rotation.set(Math.PI * 0.5 + tilt, 0, yaw);
    fold.scale.set(1.18, 1.0, 0.7);
    fold.position.set(rx, ry, rz);
    fold.castShadow = true;
    fold.receiveShadow = true;
    g.add(fold);
  }
  // Draped orange jumpsuit sleeve hanging casually over the North (-Z) lip
  const drapedSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.19, 6, 8), mats.jumpsuitOrange);
  drapedSleeve.rotation.x = 0.25;
  drapedSleeve.rotation.z = 0.12;
  drapedSleeve.position.set(-0.14, hopperTopY - 0.07, -d * 0.5 - 0.025);
  drapedSleeve.castShadow = true;
  g.add(drapedSleeve);

  // Soft feathered floor AO contact shadow underneath
  const cartAo = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.98), mats.aoCircleMat);
  cartAo.rotation.x = -Math.PI * 0.5;
  cartAo.position.set(0, 0.014, 0);
  g.add(cartAo);

  return g;
}
