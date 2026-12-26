import * as THREE from 'three';
import { computeTwillAnisotropySample, evaluateTwill2x2Cell } from './fordCarbonTrim';

export interface FordPlantTextureSet {
  brickAlbedo: THREE.CanvasTexture;
  brickNormal: THREE.CanvasTexture;
  brickRoughness: THREE.CanvasTexture;
  limestoneAlbedo: THREE.CanvasTexture;
  limestoneNormal: THREE.CanvasTexture;
  epoxyFloorAlbedo: THREE.CanvasTexture;
  epoxyFloorNormal: THREE.CanvasTexture;
  epoxyFloorRoughness: THREE.CanvasTexture;
  corrugatedAlbedo: THREE.CanvasTexture;
  corrugatedNormal: THREE.CanvasTexture;
  corrugatedRoughness: THREE.CanvasTexture;
  diamondPlateAlbedo: THREE.CanvasTexture;
  diamondPlateNormal: THREE.CanvasTexture;
  diamondPlateRoughness: THREE.CanvasTexture;
  brushedMetalNormal: THREE.CanvasTexture;
  brushedMetalRoughness: THREE.CanvasTexture;
  asphaltAlbedo: THREE.CanvasTexture;
  asphaltNormal: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  livingRoofAlbedo: THREE.CanvasTexture;
  livingRoofNormal: THREE.CanvasTexture;
  safetyTapeMap: THREE.CanvasTexture;
  kahnGlassMap: THREE.CanvasTexture;
  fordPortalSignMap: THREE.CanvasTexture;
  andonBoardMap: THREE.CanvasTexture;
  safetyPosterMap: THREE.CanvasTexture;
  oeeMonitorMap: THREE.CanvasTexture;
  shippingBaySignMap: THREE.CanvasTexture;
  skilletWoodAlbedo: THREE.CanvasTexture;
  skilletWoodNormal: THREE.CanvasTexture;
  skilletWoodRoughness: THREE.CanvasTexture;
  wireMeshMap: THREE.CanvasTexture;
  floorGrateAlbedo: THREE.CanvasTexture;
  floorGrateNormal: THREE.CanvasTexture;
  qualityPortalSignMap: THREE.CanvasTexture;
  tourKioskMap: THREE.CanvasTexture;
  zoneSignMarriageMap: THREE.CanvasTexture;
  zoneSignGlassMap: THREE.CanvasTexture;
  zoneSignTrimMap: THREE.CanvasTexture;
  auditPassGateMap: THREE.CanvasTexture;
  catwalkBannerMap: THREE.CanvasTexture;
  greenWalkwayMap: THREE.CanvasTexture;
  floorStencilMap: THREE.CanvasTexture;
  columnBaySignMap: THREE.CanvasTexture;
  sqdcmBoardMap: THREE.CanvasTexture;
  rollOutDoorSignMap: THREE.CanvasTexture;
  palletWoodMap: THREE.CanvasTexture;
  aoRadialTex: THREE.CanvasTexture;
  kanbanLabelMap: THREE.CanvasTexture;
  warningPlacardMap: THREE.CanvasTexture;
  robotBrandingMap: THREE.CanvasTexture;
  pressureGaugeMap: THREE.CanvasTexture;
  craneCapacitySignMap: THREE.CanvasTexture;
  serverRackFrontMap: THREE.CanvasTexture;
  palletCrateCardboardMap: THREE.CanvasTexture;
  shrinkWrapNormal: THREE.CanvasTexture;
  tireTreadNormal: THREE.CanvasTexture;
  rubberRoughness: THREE.CanvasTexture;
  fabricWeaveNormal: THREE.CanvasTexture;
  powderCoatNormal: THREE.CanvasTexture;
  powderCoatRoughness: THREE.CanvasTexture;
  hdpeGrainNormal: THREE.CanvasTexture;
  reflectiveTapeMap: THREE.CanvasTexture;
  agvLidarSignMap: THREE.CanvasTexture;
  carbonWeaveAlbedo: THREE.CanvasTexture;
  carbonWeaveNormal: THREE.CanvasTexture;
  carbonWeaveRoughness: THREE.CanvasTexture;
  carbonAnisotropyMap: THREE.CanvasTexture;
  carbonClearcoatNormal: THREE.CanvasTexture;
  cockpitGaugeClusterMap: THREE.CanvasTexture;
  cockpitSyncScreenMap: THREE.CanvasTexture;
  campusLawnAlbedo: THREE.CanvasTexture;
  campusLawnNormal: THREE.CanvasTexture;
  treeBarkAlbedo: THREE.CanvasTexture;
  treeBarkNormal: THREE.CanvasTexture;
  treeFoliageAlbedo: THREE.CanvasTexture;
  treeFoliageNormal: THREE.CanvasTexture;
  gravelBallastAlbedo: THREE.CanvasTexture;
  gravelBallastNormal: THREE.CanvasTexture;
  flagUsMap: THREE.CanvasTexture;
  flagMichiganMap: THREE.CanvasTexture;
  flagFordMap: THREE.CanvasTexture;
  trailerLogisticsSideMap: THREE.CanvasTexture;
  gatehouseSignMap: THREE.CanvasTexture;
  steamPlumeMap: THREE.CanvasTexture;
  concreteApronAlbedo: THREE.CanvasTexture;
  concreteApronNormal: THREE.CanvasTexture;
  solarPanelAlbedo: THREE.CanvasTexture;
  solarPanelNormal: THREE.CanvasTexture;
  millerWayfindingSignMap: THREE.CanvasTexture;
  streetLightPoolMap: THREE.CanvasTexture;
  roadMarkingArrowMap: THREE.CanvasTexture;
  headlightBeamMap: THREE.CanvasTexture;
  horizonTreelineMap: THREE.CanvasTexture;
  fordOvalBadgeMap: THREE.CanvasTexture;
  truckHoneycombGrilleAlbedo: THREE.CanvasTexture;
  truckHoneycombGrilleNormal: THREE.CanvasTexture;
  truckLicensePlateMap: THREE.CanvasTexture;
  truckBedsideDecalMap: THREE.CanvasTexture;
  truckFenderBadgeMap: THREE.CanvasTexture;
  truckTailgateStampMap: THREE.CanvasTexture;
  truckBuildSheetMap: THREE.CanvasTexture;
  truckTireSidewallMap: THREE.CanvasTexture;
  truckBrakeRotorMap: THREE.CanvasTexture;
  truckBiwAluminumAlbedo: THREE.CanvasTexture;
  truckBiwAluminumNormal: THREE.CanvasTexture;
  truckBiwAluminumRoughness: THREE.CanvasTexture;
  truckEngineCoverMap: THREE.CanvasTexture;
  truckFenderCoverMap: THREE.CanvasTexture;
  truckLaserTargetMap: THREE.CanvasTexture;
  truckKeypadMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Failed to create 2D canvas context for Ford plant textures');
  return [c, ctx];
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function heightCanvasToNormalCanvas(src: HTMLCanvasElement, strength = 2.6): HTMLCanvasElement {
  const w = src.width;
  const h = src.height;
  const sCtx = src.getContext('2d')!;
  const sData = sCtx.getImageData(0, 0, w, h).data;
  const [dst, dCtx] = makeCanvas(w, h);
  const out = dCtx.createImageData(w, h);
  const d = out.data;

  const sample = (x: number, y: number) => {
    const xx = ((x % w) + w) % w;
    const yy = ((y % h) + h) % h;
    return sData[(yy * w + xx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      let nx = -dx;
      let ny = -dy;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;
      const idx = (y * w + x) * 4;
      d[idx] = clampByte((nx * 0.5 + 0.5) * 255);
      d[idx + 1] = clampByte((ny * 0.5 + 0.5) * 255);
      d[idx + 2] = clampByte((nz * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  dCtx.putImageData(out, 0, 0);
  return dst;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  aniso: number,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = aniso;
  tex.needsUpdate = true;
  return tex;
}

export function createFordPlantTextures(maxAniso = 4): FordPlantTextureSet {
  const aniso = Math.max(1, maxAniso);
  const tracked: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    tracked.push(t);
    return t;
  };

  // =========================================================================
  // 1. Historic Detroit Kiln Red Industrial Brick (1024px Aged Rouge Masonry)
  // =========================================================================
  const [brC, brCtx] = makeCanvas(1024, 1024);
  const [brHtC, brHt] = makeCanvas(1024, 1024);
  const [brRgC, brRg] = makeCanvas(1024, 1024);
  // Deep recessed weathered lime mortar
  brCtx.fillStyle = '#4e4a44';
  brCtx.fillRect(0, 0, 1024, 1024);
  brHt.fillStyle = 'rgb(42,42,42)';
  brHt.fillRect(0, 0, 1024, 1024);
  brRg.fillStyle = 'rgb(245,245,245)';
  brRg.fillRect(0, 0, 1024, 1024);

  const randBr = mulberry32(191701);
  // Subtle mortar grain & lime variation
  for (let i = 0; i < 4000; i++) {
    const mv = clampByte(66 + randBr() * 34);
    brCtx.fillStyle = `rgba(${mv + 4},${mv},${mv - 4},0.4)`;
    brCtx.fillRect(randBr() * 1024, randBr() * 1024, 3 + randBr() * 6, 3 + randBr() * 6);
  }
  const rows = 24;
  const cols = 12;
  const rowH = 1024 / rows;
  for (let r = 0; r < rows; r++) {
    const isHeaderRow = r % 6 === 0;
    const count = isHeaderRow ? cols * 2 : cols;
    const bw = 1024 / count;
    const offset = !isHeaderRow && r % 2 === 1 ? bw * 0.5 : 0;
    for (let c = -1; c <= count; c++) {
      const shade = randBr();
      const clinker = randBr() < 0.14 ? -34 : randBr() < 0.1 ? 16 : 0;
      const cr = clampByte(106 + shade * 46 + clinker);
      const cg = clampByte(46 + shade * 22 + clinker * 0.65);
      const cb = clampByte(35 + shade * 15 + clinker * 0.5);
      const jitterY = (randBr() - 0.5) * 1.6;
      const x = c * bw + offset + 3.5;
      const y = r * rowH + 3.5 + jitterY;
      const w = bw - 7;
      const h = rowH - 7;

      // Subtle inner brick gradient (slightly darker edges from firing)
      const bg = brCtx.createLinearGradient(x, y, x, y + h);
      bg.addColorStop(0, `rgb(${clampByte(cr - 14)},${clampByte(cg - 8)},${clampByte(cb - 6)})`);
      bg.addColorStop(0.25, `rgb(${cr},${cg},${cb})`);
      bg.addColorStop(0.8, `rgb(${clampByte(cr + 8)},${clampByte(cg + 5)},${clampByte(cb + 3)})`);
      bg.addColorStop(1, `rgb(${clampByte(cr - 18)},${clampByte(cg - 10)},${clampByte(cb - 8)})`);
      brCtx.fillStyle = bg;
      brCtx.fillRect(x, y, w, h);

      // Kiln pitting, soot smudges, and occasional subtle white mineral efflorescence
      for (let s = 0; s < 14; s++) {
        const sp =
          randBr() < 0.08
            ? 'rgba(196,192,182,0.14)'
            : randBr() > 0.45
              ? 'rgba(20,12,10,0.28)'
              : 'rgba(176,108,82,0.18)';
        brCtx.fillStyle = sp;
        brCtx.fillRect(x + randBr() * (w - 6), y + randBr() * (h - 4), 4 + randBr() * 10, 2 + randBr() * 5);
      }

      const hv = clampByte(172 + shade * 64 + (clinker < 0 ? -15 : 0));
      brHt.fillStyle = `rgb(${hv},${hv},${hv})`;
      brHt.fillRect(x + 1, y + 1, w - 2, h - 2);
      // Soft beveled brick shoulder in height map
      brHt.strokeStyle = `rgb(${clampByte(hv - 45)},${clampByte(hv - 45)},${clampByte(hv - 45)})`;
      brHt.lineWidth = 2;
      brHt.strokeRect(x + 1, y + 1, w - 2, h - 2);

      const rv = clampByte(188 + shade * 46);
      brRg.fillStyle = `rgb(${rv},${rv},${rv})`;
      brRg.fillRect(x, y, w, h);
    }
  }
  const brickAlbedo = track(finalizeTexture(brC, aniso, true, 3, 2));
  const brickNormal = track(finalizeTexture(heightCanvasToNormalCanvas(brHtC, 3.8), aniso, false, 3, 2));
  const brickRoughness = track(finalizeTexture(brRgC, aniso, false, 3, 2));

  // =========================================================================
  // 2. Architectural Limestone Coping & Art Deco Portal Trim
  // =========================================================================
  const [lmC, lmCtx] = makeCanvas(512, 512);
  const [lmHtC, lmHt] = makeCanvas(512, 512);
  lmCtx.fillStyle = '#c8c0b4';
  lmCtx.fillRect(0, 0, 512, 512);
  lmHt.fillStyle = 'rgb(185,185,185)';
  lmHt.fillRect(0, 0, 512, 512);
  const randLm = mulberry32(191702);
  for (let i = 0; i < 2400; i++) {
    const v = clampByte(178 + (randLm() - 0.5) * 34);
    lmCtx.fillStyle = `rgba(${v},${v - 5},${v - 12},0.35)`;
    lmCtx.fillRect(randLm() * 512, randLm() * 512, 3 + randLm() * 14, 2 + randLm() * 6);
    const hv = clampByte(170 + (randLm() - 0.5) * 40);
    lmHt.fillStyle = `rgb(${hv},${hv},${hv})`;
    lmHt.fillRect(randLm() * 512, randLm() * 512, 6, 6);
  }
  // Subtle ashlar stone block joints
  lmCtx.strokeStyle = 'rgba(72, 68, 62, 0.35)';
  lmCtx.lineWidth = 3;
  lmHt.strokeStyle = 'rgb(90,90,90)';
  lmHt.lineWidth = 4;
  for (let y = 0; y < 512; y += 128) {
    lmCtx.beginPath();
    lmCtx.moveTo(0, y);
    lmCtx.lineTo(512, y);
    lmCtx.stroke();
    lmHt.beginPath();
    lmHt.moveTo(0, y);
    lmHt.lineTo(512, y);
    lmHt.stroke();
  }
  const limestoneAlbedo = track(finalizeTexture(lmC, aniso, true));
  const limestoneNormal = track(finalizeTexture(heightCanvasToNormalCanvas(lmHtC, 2.2), aniso, false));

  // =========================================================================
  // 3. Sealed Assembly Plant Epoxy Concrete Floor (1024px Troweled Sealer, Saw-Cut Joints & Tire Scuffs)
  // =========================================================================
  const [epC, epCtx] = makeCanvas(1024, 1024);
  const [epHtC, epHt] = makeCanvas(1024, 1024);
  const [epRgC, epRg] = makeCanvas(1024, 1024);
  epCtx.fillStyle = '#626b76';
  epCtx.fillRect(0, 0, 1024, 1024);
  epHt.fillStyle = 'rgb(165,165,165)';
  epHt.fillRect(0, 0, 1024, 1024);
  epRg.fillStyle = 'rgb(74,74,74)';
  epRg.fillRect(0, 0, 1024, 1024);

  const randEp = mulberry32(191703);
  // Large-scale troweled concrete slab mottling & sealer sheen patches
  for (let i = 0; i < 180; i++) {
    const px = randEp() * 1024;
    const py = randEp() * 1024;
    const pr = 32 + randEp() * 96;
    const shade = randEp();
    const g = clampByte(86 + (shade - 0.5) * 28);
    const grd = epCtx.createRadialGradient(px, py, 4, px, py, pr);
    grd.addColorStop(0, `rgba(${g},${g + 4},${g + 9},0.22)`);
    grd.addColorStop(1, 'rgba(92,98,106,0)');
    epCtx.fillStyle = grd;
    epCtx.beginPath();
    epCtx.arc(px, py, pr, 0, Math.PI * 2);
    epCtx.fill();

    const rv = clampByte(42 + shade * 110);
    const rGrd = epRg.createRadialGradient(px, py, 4, px, py, pr);
    rGrd.addColorStop(0, `rgba(${rv},${rv},${rv},0.48)`);
    rGrd.addColorStop(1, 'rgba(74,74,74,0)');
    epRg.fillStyle = rGrd;
    epRg.beginPath();
    epRg.arc(px, py, pr, 0, Math.PI * 2);
    epRg.fill();
  }
  // Fine concrete aggregate speckle & troweled micro-pitting
  for (let i = 0; i < 11000; i++) {
    const x = randEp() * 1024;
    const y = randEp() * 1024;
    const shade = randEp();
    const g = clampByte(94 + (shade - 0.5) * 44);
    epCtx.fillStyle = `rgba(${g},${g + 4},${g + 9},0.28)`;
    epCtx.fillRect(x, y, 2 + randEp() * 8, 2 + randEp() * 8);

    const hv = clampByte(152 + (shade - 0.5) * 26);
    epHt.fillStyle = `rgb(${hv},${hv},${hv})`;
    epHt.fillRect(x, y, 3, 3);

    const rv = clampByte(50 + shade * 102);
    epRg.fillStyle = `rgba(${rv},${rv},${rv},0.36)`;
    epRg.fillRect(x, y, 4 + randEp() * 12, 4 + randEp() * 12);
  }
  // Rubber forklift & AGV tire scuff trails, subtle turning arcs, and oil micro-spots
  for (let s = 0; s < 64; s++) {
    const sx = randEp() * 1024;
    const sy = randEp() * 1024;
    const sw = 4 + randEp() * 10;
    const sh = 55 + randEp() * 165;
    epCtx.fillStyle = `rgba(24, 28, 34, ${0.1 + randEp() * 0.14})`;
    epCtx.fillRect(sx, sy, sw, sh);
    epRg.fillStyle = `rgba(182, 182, 182, ${0.26 + randEp() * 0.2})`;
    epRg.fillRect(sx, sy, sw + 2, sh);
  }
  for (let o = 0; o < 24; o++) {
    const ox = randEp() * 1024;
    const oy = randEp() * 1024;
    const orad = 8 + randEp() * 26;
    const oGrd = epCtx.createRadialGradient(ox, oy, 1, ox, oy, orad);
    oGrd.addColorStop(0, 'rgba(18, 22, 26, 0.24)');
    oGrd.addColorStop(1, 'rgba(18, 22, 26, 0)');
    epCtx.fillStyle = oGrd;
    epCtx.beginPath();
    epCtx.arc(ox, oy, orad, 0, Math.PI * 2);
    epCtx.fill();

    // Oil spot lowers roughness (glossy sheen!)
    const orGrd = epRg.createRadialGradient(ox, oy, 1, ox, oy, orad);
    orGrd.addColorStop(0, 'rgba(26, 26, 26, 0.72)');
    orGrd.addColorStop(1, 'rgba(26, 26, 26, 0)');
    epRg.fillStyle = orGrd;
    epRg.beginPath();
    epRg.arc(ox, oy, orad, 0, Math.PI * 2);
    epRg.fill();
  }
  // Authentic chamfered saw-cut expansion control-joint grid with dark elastomeric caulk & micro-chipped lips
  for (const pos of [0, 512]) {
    // Light concrete spall halo flanking joint
    epCtx.strokeStyle = 'rgba(138, 146, 154, 0.34)';
    epCtx.lineWidth = 10;
    epCtx.beginPath();
    epCtx.moveTo(pos, 0);
    epCtx.lineTo(pos, 1024);
    epCtx.moveTo(0, pos);
    epCtx.lineTo(1024, pos);
    epCtx.stroke();

    // Dark recessed elastomeric joint seal
    epCtx.strokeStyle = 'rgba(22, 26, 32, 0.88)';
    epCtx.lineWidth = 4.5;
    epCtx.beginPath();
    epCtx.moveTo(pos, 0);
    epCtx.lineTo(pos, 1024);
    epCtx.moveTo(0, pos);
    epCtx.lineTo(1024, pos);
    epCtx.stroke();

    epHt.strokeStyle = 'rgb(28,28,28)';
    epHt.lineWidth = 6;
    epHt.beginPath();
    epHt.moveTo(pos, 0);
    epHt.lineTo(pos, 1024);
    epHt.moveTo(0, pos);
    epHt.lineTo(1024, pos);
    epHt.stroke();

    epRg.strokeStyle = 'rgb(228,228,228)';
    epRg.lineWidth = 7;
    epRg.beginPath();
    epRg.moveTo(pos, 0);
    epRg.lineTo(pos, 1024);
    epRg.moveTo(0, pos);
    epRg.lineTo(1024, pos);
    epRg.stroke();
  }
  const epoxyFloorAlbedo = track(finalizeTexture(epC, aniso, true, 16, 16));
  const epoxyFloorNormal = track(finalizeTexture(heightCanvasToNormalCanvas(epHtC, 2.6), aniso, false, 16, 16));
  const epoxyFloorRoughness = track(finalizeTexture(epRgC, aniso, false, 16, 16));

  // =========================================================================
  // 4. Corrugated Galvalume Metal Cladding (Roof Decks & Rail Dock Siding)
  // =========================================================================
  const [cgC, cgCtx] = makeCanvas(256, 256);
  const [cgHtC, cgHt] = makeCanvas(256, 256);
  const [cgRgC, cgRg] = makeCanvas(256, 256);
  for (let x = 0; x < 256; x++) {
    const wave = Math.sin((x / 256) * Math.PI * 16) * 0.5 + 0.5;
    const al = clampByte(116 + wave * 44);
    const hv = clampByte(70 + wave * 150);
    const rv = clampByte(120 + (1 - wave) * 65);
    cgCtx.fillStyle = `rgb(${al},${al + 4},${al + 9})`;
    cgCtx.fillRect(x, 0, 1, 256);
    cgHt.fillStyle = `rgb(${hv},${hv},${hv})`;
    cgHt.fillRect(x, 0, 1, 256);
    cgRg.fillStyle = `rgb(${rv},${rv},${rv})`;
    cgRg.fillRect(x, 0, 1, 256);
  }
  const corrugatedAlbedo = track(finalizeTexture(cgC, aniso, true, 12, 3));
  const corrugatedNormal = track(finalizeTexture(heightCanvasToNormalCanvas(cgHtC, 3.0), aniso, false, 12, 3));
  const corrugatedRoughness = track(finalizeTexture(cgRgC, aniso, false, 12, 3));

  // =========================================================================
  // 5. Industrial Diamond-Plate Steel Catwalk & Skillet Decking
  // =========================================================================
  const [dpC, dpCtx] = makeCanvas(256, 256);
  const [dpHtC, dpHt] = makeCanvas(256, 256);
  const [dpRgC, dpRg] = makeCanvas(256, 256);
  dpCtx.fillStyle = '#4f5761';
  dpCtx.fillRect(0, 0, 256, 256);
  dpHt.fillStyle = 'rgb(95,95,95)';
  dpHt.fillRect(0, 0, 256, 256);
  dpRg.fillStyle = 'rgb(155,155,155)';
  dpRg.fillRect(0, 0, 256, 256);

  for (let gy = 0; gy < 8; gy++) {
    for (let gx = 0; gx < 8; gx++) {
      const cx = gx * 32 + 16;
      const cy = gy * 32 + 16;
      const ang = (gx + gy) % 2 === 0 ? Math.PI * 0.25 : -Math.PI * 0.25;
      for (const [ctx, col] of [
        [dpCtx, '#7b8591'],
        [dpHt, 'rgb(225,225,225)'],
        [dpRg, 'rgb(88,88,88)'],
      ] as const) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  const diamondPlateAlbedo = track(finalizeTexture(dpC, aniso, true, 10, 6));
  const diamondPlateNormal = track(finalizeTexture(heightCanvasToNormalCanvas(dpHtC, 2.8), aniso, false, 10, 6));
  const diamondPlateRoughness = track(finalizeTexture(dpRgC, aniso, false, 10, 6));

  // =========================================================================
  // 6. Directional Brushed Steel & Micro-Scratched Painted Machine Grain (512px)
  // =========================================================================
  const [bmHtC, bmHt] = makeCanvas(512, 512);
  const [bmRgC, bmRg] = makeCanvas(512, 512);
  const randBm = mulberry32(191706);
  bmHt.fillStyle = 'rgb(128,128,128)';
  bmHt.fillRect(0, 0, 512, 512);
  bmRg.fillStyle = 'rgb(96,96,96)';
  bmRg.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const v = clampByte(104 + randBm() * 48);
    const r = clampByte(68 + randBm() * 68);
    bmHt.fillStyle = `rgb(${v},${v},${v})`;
    bmHt.fillRect(0, y, 512, 1);
    bmRg.fillStyle = `rgb(${r},${r},${r})`;
    bmRg.fillRect(0, y, 512, 1);
  }
  // Subtle industrial shop handling micro-scratches & oily smudge roughness patches
  for (let p = 0; p < 60; p++) {
    const px = randBm() * 512;
    const py = randBm() * 512;
    const pr = 16 + randBm() * 46;
    const rv = randBm() > 0.5 ? 168 : 48;
    const g = bmRg.createRadialGradient(px, py, 2, px, py, pr);
    g.addColorStop(0, `rgba(${rv},${rv},${rv},0.38)`);
    g.addColorStop(1, `rgba(${rv},${rv},${rv},0)`);
    bmRg.fillStyle = g;
    bmRg.beginPath();
    bmRg.arc(px, py, pr, 0, Math.PI * 2);
    bmRg.fill();
  }
  // Multi-directional shop handling micro-scratches & bright exposed specular scratch grooves
  for (let s = 0; s < 140; s++) {
    const sx = randBm() * 512;
    const sy = randBm() * 512;
    const len = 14 + randBm() * 78;
    const ang = randBm() < 0.68 ? (randBm() - 0.5) * 0.42 : (randBm() - 0.5) * Math.PI;
    const ex = sx + Math.cos(ang) * len;
    const ey = sy + Math.sin(ang) * len;
    const depth = randBm() < 0.3 ? 44 : 74;
    bmHt.strokeStyle = `rgba(${depth},${depth},${depth},${0.36 + randBm() * 0.34})`;
    bmHt.lineWidth = 0.75 + randBm() * 0.95;
    bmHt.beginPath();
    bmHt.moveTo(sx, sy);
    bmHt.lineTo(ex, ey);
    bmHt.stroke();

    // Scratched metal edge glints sharply (lower roughness along scratch groove)
    bmRg.strokeStyle = `rgba(34,34,34,${0.35 + randBm() * 0.35})`;
    bmRg.lineWidth = 0.8 + randBm() * 0.85;
    bmRg.beginPath();
    bmRg.moveTo(sx, sy);
    bmRg.lineTo(ex, ey);
    bmRg.stroke();
  }
  // Micro-pitting & localized surface oxidation dimples (higher roughness specks)
  for (let k = 0; k < 220; k++) {
    const px = randBm() * 512;
    const py = randBm() * 512;
    const pr = 1.0 + randBm() * 2.6;
    bmHt.fillStyle = 'rgba(72,72,72,0.42)';
    bmHt.beginPath();
    bmHt.arc(px, py, pr, 0, Math.PI * 2);
    bmHt.fill();
    bmRg.fillStyle = 'rgba(208,208,208,0.45)';
    bmRg.beginPath();
    bmRg.arc(px, py, pr * 1.4, 0, Math.PI * 2);
    bmRg.fill();
  }
  const brushedMetalNormal = track(finalizeTexture(heightCanvasToNormalCanvas(bmHtC, 2.55), aniso, false));
  const brushedMetalRoughness = track(finalizeTexture(bmRgC, aniso, false));

  // =========================================================================
  // 7. Miller Rd Weathered Asphalt Lot & Campus Drive
  // =========================================================================
  const [asC, asCtx] = makeCanvas(512, 512);
  const [asHtC, asHt] = makeCanvas(512, 512);
  const [asRgC, asRg] = makeCanvas(512, 512);
  asCtx.fillStyle = '#262a31';
  asCtx.fillRect(0, 0, 512, 512);
  asHt.fillStyle = 'rgb(128,128,128)';
  asHt.fillRect(0, 0, 512, 512);
  asRg.fillStyle = 'rgb(198,198,198)';
  asRg.fillRect(0, 0, 512, 512);
  const randAs = mulberry32(191707);
  for (let i = 0; i < 6000; i++) {
    const x = randAs() * 512;
    const y = randAs() * 512;
    const v = clampByte(28 + randAs() * 34);
    asCtx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    asCtx.fillRect(x, y, 2 + randAs() * 3, 2 + randAs() * 3);
    const hv = clampByte(95 + randAs() * 75);
    asHt.fillStyle = `rgb(${hv},${hv},${hv})`;
    asHt.fillRect(x, y, 2, 2);
    const rv = clampByte(150 + randAs() * 75);
    asRg.fillStyle = `rgb(${rv},${rv},${rv})`;
    asRg.fillRect(x, y, 3, 3);
  }
  // Subtle Michigan black rubberized tar crack-sealant veins (characteristic of freeze-thaw industrial roads)
  asCtx.strokeStyle = 'rgba(14, 16, 20, 0.56)';
  asRg.strokeStyle = 'rgba(92, 92, 92, 0.52)';
  for (let c = 0; c < 6; c++) {
    let cx = randAs() * 512;
    let cy = randAs() * 512;
    asCtx.lineWidth = 1.6 + randAs() * 1.4;
    asRg.lineWidth = 2.4;
    asCtx.beginPath();
    asRg.beginPath();
    asCtx.moveTo(cx, cy);
    asRg.moveTo(cx, cy);
    for (let s = 0; s < 10; s++) {
      cx += (randAs() - 0.5) * 48;
      cy += (randAs() - 0.5) * 48;
      asCtx.lineTo(cx, cy);
      asRg.lineTo(cx, cy);
    }
    asCtx.stroke();
    asRg.stroke();
  }
  const asphaltAlbedo = track(finalizeTexture(asC, aniso, true, 44, 44));
  const asphaltNormal = track(finalizeTexture(heightCanvasToNormalCanvas(asHtC, 2.2), aniso, false, 44, 44));
  const asphaltRoughness = track(finalizeTexture(asRgC, aniso, false, 44, 44));

  // =========================================================================
  // 8. Dearborn Truck Plant Famous Living Green Sedum Roof Strip
  // =========================================================================
  const [lrC, lrCtx] = makeCanvas(512, 256);
  const [lrHtC, lrHt] = makeCanvas(512, 256);
  lrCtx.fillStyle = '#3c522d';
  lrCtx.fillRect(0, 0, 512, 256);
  lrHt.fillStyle = 'rgb(120,120,120)';
  lrHt.fillRect(0, 0, 512, 256);
  const randLr = mulberry32(191708);
  for (let i = 0; i < 3600; i++) {
    const x = randLr() * 512;
    const y = randLr() * 256;
    const r = 2 + randLr() * 6;
    const tone = randLr();
    const red = clampByte(52 + tone * 38);
    const green = clampByte(76 + tone * 52);
    const blue = clampByte(36 + tone * 20);
    lrCtx.fillStyle = `rgba(${red},${green},${blue},0.72)`;
    lrCtx.beginPath();
    lrCtx.arc(x, y, r, 0, Math.PI * 2);
    lrCtx.fill();

    const hv = clampByte(115 + tone * 110);
    lrHt.fillStyle = `rgb(${hv},${hv},${hv})`;
    lrHt.beginPath();
    lrHt.arc(x, y, r, 0, Math.PI * 2);
    lrHt.fill();
  }
  const livingRoofAlbedo = track(finalizeTexture(lrC, aniso, true, 12, 2));
  const livingRoofNormal = track(finalizeTexture(heightCanvasToNormalCanvas(lrHtC, 2.5), aniso, false, 12, 2));

  // =========================================================================
  // 9. OSHA Hazard Yellow/Black Safety Striping (with subtle shop wear)
  // =========================================================================
  const [stC, stCtx] = makeCanvas(256, 128);
  stCtx.fillStyle = '#c59416';
  stCtx.fillRect(0, 0, 256, 128);
  stCtx.fillStyle = '#181b21';
  for (let x = -128; x < 384; x += 48) {
    stCtx.beginPath();
    stCtx.moveTo(x, 128);
    stCtx.lineTo(x + 24, 128);
    stCtx.lineTo(x + 88, 0);
    stCtx.lineTo(x + 64, 0);
    stCtx.closePath();
    stCtx.fill();
  }
  const randSt = mulberry32(191709);
  for (let i = 0; i < 420; i++) {
    stCtx.fillStyle = randSt() > 0.45 ? 'rgba(30,32,36,0.18)' : 'rgba(120,126,134,0.22)';
    stCtx.fillRect(randSt() * 256, randSt() * 128, 2 + randSt() * 7, 1 + randSt() * 4);
  }
  const safetyTapeMap = track(finalizeTexture(stC, aniso, true, 30, 1));

  // =========================================================================
  // 10. Albert Kahn Industrial Steel-Sash Mullioned Wire-Glass (Overcast Daylight + Dust Grime)
  // =========================================================================
  const [kgC, kgCtx] = makeCanvas(512, 512);
  const kgGrad = kgCtx.createLinearGradient(0, 0, 0, 512);
  kgGrad.addColorStop(0.0, '#728da3');
  kgGrad.addColorStop(0.32, '#c8d9e6');
  kgGrad.addColorStop(0.62, '#dce7ef');
  kgGrad.addColorStop(0.86, '#96a5b0');
  kgGrad.addColorStop(1.0, '#5a656e');
  kgCtx.fillStyle = kgGrad;
  kgCtx.fillRect(0, 0, 512, 512);

  // Subtle ribbed industrial glass vertical fluting + faint diagonal chicken-wire mesh
  for (let x = 0; x < 512; x += 6) {
    kgCtx.fillStyle = x % 12 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(30,44,58,0.06)';
    kgCtx.fillRect(x, 0, 3, 512);
  }
  kgCtx.strokeStyle = 'rgba(42, 54, 66, 0.14)';
  kgCtx.lineWidth = 1;
  for (let d = -512; d < 1024; d += 22) {
    kgCtx.beginPath();
    kgCtx.moveTo(d, 0);
    kgCtx.lineTo(d + 512, 512);
    kgCtx.moveTo(d + 512, 0);
    kgCtx.lineTo(d, 512);
    kgCtx.stroke();
  }
  // Warm diffused Michigan afternoon daylight bloom near upper-middle panes
  const kgWarm = kgCtx.createRadialGradient(256, 210, 24, 256, 240, 270);
  kgWarm.addColorStop(0.0, 'rgba(255, 244, 224, 0.56)');
  kgWarm.addColorStop(0.55, 'rgba(220, 234, 246, 0.18)');
  kgWarm.addColorStop(1.0, 'rgba(32, 42, 52, 0.0)');
  kgCtx.fillStyle = kgWarm;
  kgCtx.fillRect(0, 0, 512, 512);

  // Subtle per-pane corner grime/dust accumulation inside each 5x5 steel sash lite
  const randKg = mulberry32(191710);
  const paneSize = 512 / 5;
  for (let py = 0; py < 5; py++) {
    for (let px = 0; px < 5; px++) {
      const x0 = px * paneSize;
      const y0 = py * paneSize;
      const toneTint = (randKg() - 0.5) * 0.12;
      kgCtx.fillStyle = toneTint > 0 ? `rgba(255,248,236,${toneTint})` : `rgba(38,48,58,${-toneTint})`;
      kgCtx.fillRect(x0, y0, paneSize, paneSize);

      // Grime settling at bottom sill of each pane
      const sillGrad = kgCtx.createLinearGradient(0, y0 + paneSize * 0.55, 0, y0 + paneSize);
      sillGrad.addColorStop(0, 'rgba(36, 42, 48, 0)');
      sillGrad.addColorStop(1, 'rgba(36, 42, 48, 0.34)');
      kgCtx.fillStyle = sillGrad;
      kgCtx.fillRect(x0, y0 + paneSize * 0.55, paneSize, paneSize * 0.45);
    }
  }
  // Crisp dark painted Albert Kahn steel-sash muntin grid (5x5 industrial lites) with highlight bevel
  kgCtx.strokeStyle = '#1b2129';
  kgCtx.lineWidth = 11;
  for (let i = 0; i <= 5; i++) {
    const p = (i / 5) * 512;
    kgCtx.beginPath();
    kgCtx.moveTo(p, 0);
    kgCtx.lineTo(p, 512);
    kgCtx.moveTo(0, p);
    kgCtx.lineTo(512, p);
    kgCtx.stroke();
  }
  kgCtx.strokeStyle = 'rgba(130, 146, 162, 0.25)';
  kgCtx.lineWidth = 2;
  for (let i = 0; i <= 5; i++) {
    const p = (i / 5) * 512 + 5;
    kgCtx.beginPath();
    kgCtx.moveTo(p, 0);
    kgCtx.lineTo(p, 512);
    kgCtx.moveTo(0, p);
    kgCtx.lineTo(512, p);
    kgCtx.stroke();
  }
  const kahnGlassMap = track(finalizeTexture(kgC, aniso, true));

  // =========================================================================
  // 11. Ford Rouge / Dearborn Assembly Plant Architectural Portal Signage
  // =========================================================================
  const [fpC, fpCtx] = makeCanvas(1024, 256);
  fpCtx.fillStyle = '#0c1f40';
  fpCtx.fillRect(0, 0, 1024, 256);
  fpCtx.strokeStyle = '#cbd5e1';
  fpCtx.lineWidth = 8;
  fpCtx.strokeRect(12, 12, 1000, 232);
  // Iconic Ford Blue Oval Emblem centered left
  fpCtx.save();
  fpCtx.translate(158, 128);
  fpCtx.fillStyle = '#e2e8f0';
  fpCtx.beginPath();
  fpCtx.ellipse(0, 0, 106, 52, 0, 0, Math.PI * 2);
  fpCtx.fill();
  fpCtx.fillStyle = '#003478';
  fpCtx.beginPath();
  fpCtx.ellipse(0, 0, 96, 44, 0, 0, Math.PI * 2);
  fpCtx.fill();
  fpCtx.strokeStyle = '#f8fafc';
  fpCtx.lineWidth = 3;
  fpCtx.beginPath();
  fpCtx.ellipse(0, 0, 88, 37, 0, 0, Math.PI * 2);
  fpCtx.stroke();
  fpCtx.fillStyle = '#ffffff';
  fpCtx.font = 'italic 700 48px Georgia, serif';
  fpCtx.textAlign = 'center';
  fpCtx.textBaseline = 'middle';
  fpCtx.fillText('Ford', 0, 2);
  fpCtx.restore();

  fpCtx.textAlign = 'left';
  fpCtx.textBaseline = 'middle';
  fpCtx.fillStyle = '#f8fafc';
  fpCtx.font = '800 44px "Outfit", sans-serif';
  fpCtx.fillText('ROUGE · DEARBORN ASSEMBLY', 298, 96);
  fpCtx.fillStyle = '#93c5fd';
  fpCtx.font = '700 24px "IBM Plex Mono", monospace';
  fpCtx.fillText('3001 MILLER RD · DETROIT / DEARBORN, MI · FINAL PLANT', 298, 162);
  const fordPortalSignMap = track(finalizeTexture(fpC, aniso, true));
  fordPortalSignMap.wrapS = THREE.ClampToEdgeWrapping;
  fordPortalSignMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 12. Overhead LED Andon Production Scoreboard
  // =========================================================================
  const [anC, anCtx] = makeCanvas(1024, 256);
  anCtx.fillStyle = '#090d14';
  anCtx.fillRect(0, 0, 1024, 256);
  anCtx.strokeStyle = '#334155';
  anCtx.lineWidth = 8;
  anCtx.strokeRect(8, 8, 1008, 240);
  anCtx.fillStyle = '#0f172a';
  anCtx.fillRect(20, 20, 984, 52);
  anCtx.fillStyle = '#38bdf8';
  anCtx.font = '700 24px "IBM Plex Mono", monospace';
  anCtx.textAlign = 'left';
  anCtx.textBaseline = 'middle';
  anCtx.fillText('FINAL ASSEMBLY LINE 1 · CHASSIS & TRIM · SHIFT A', 36, 46);
  anCtx.fillStyle = '#22c55e';
  anCtx.font = '700 50px "IBM Plex Mono", monospace';
  anCtx.fillText('TARGET: 420   ACTUAL: 418', 36, 132);
  anCtx.fillStyle = '#fbbf24';
  anCtx.font = '700 32px "IBM Plex Mono", monospace';
  anCtx.fillText('TAKT: 53.0s   LINE STATUS: RUNNING · ZERO DEFECTS', 36, 204);
  const andonBoardMap = track(finalizeTexture(anC, aniso, true));
  andonBoardMap.wrapS = THREE.ClampToEdgeWrapping;
  andonBoardMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 13. Factory Safety & Quality Standard Wall Poster
  // =========================================================================
  const [spC, spCtx] = makeCanvas(512, 384);
  spCtx.fillStyle = '#f1f5f9';
  spCtx.fillRect(0, 0, 512, 384);
  spCtx.fillStyle = '#003478';
  spCtx.fillRect(0, 0, 512, 76);
  spCtx.fillStyle = '#ffffff';
  spCtx.font = '800 30px "Outfit", sans-serif';
  spCtx.textAlign = 'center';
  spCtx.textBaseline = 'middle';
  spCtx.fillText('FORD PRODUCTION SYSTEM', 256, 38);
  spCtx.fillStyle = '#eab308';
  spCtx.fillRect(24, 96, 464, 56);
  spCtx.fillStyle = '#111827';
  spCtx.font = '800 26px "Outfit", sans-serif';
  spCtx.fillText('PPE REQUIRED · HARD HAT & SAFETY GLASSES', 256, 124);
  spCtx.fillStyle = '#1e293b';
  spCtx.textAlign = 'left';
  spCtx.font = '600 21px "Plus Jakarta Sans", sans-serif';
  spCtx.fillText('1. STAY IN MARKED PEDESTRIAN WALKWAYS', 32, 196);
  spCtx.fillText('2. PULL ANDON CORD ON TORQUE FAULT', 32, 240);
  spCtx.fillText('3. KEEP CLEAR OF ROBOT LIGHT CURTAINS', 32, 284);
  spCtx.fillStyle = '#15803d';
  spCtx.font = '800 24px "IBM Plex Mono", monospace';
  spCtx.fillText('SAFE WORK DAYS WITHOUT LTI: 412', 32, 338);
  const safetyPosterMap = track(finalizeTexture(spC, aniso, true));
  safetyPosterMap.wrapS = THREE.ClampToEdgeWrapping;
  safetyPosterMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 14. Catwalk Control Room SCADA / OEE Telemetry Screen
  // =========================================================================
  const [omC, omCtx] = makeCanvas(512, 256);
  omCtx.fillStyle = '#06111f';
  omCtx.fillRect(0, 0, 512, 256);
  omCtx.strokeStyle = '#1e3a5f';
  omCtx.lineWidth = 4;
  omCtx.strokeRect(8, 8, 496, 240);
  omCtx.fillStyle = '#38bdf8';
  omCtx.font = '700 20px "IBM Plex Mono", monospace';
  omCtx.fillText('ROUGE SCADA · LINE 1 SKILLET MONITOR', 24, 34);
  omCtx.fillStyle = '#22c55e';
  omCtx.fillRect(24, 58, 130, 52);
  omCtx.fillRect(172, 58, 130, 52);
  omCtx.fillStyle = '#0f172a';
  omCtx.font = '800 20px "IBM Plex Mono", monospace';
  omCtx.fillText('OEE 94.6%', 36, 90);
  omCtx.fillText('TORQUE OK', 184, 90);
  omCtx.fillStyle = '#f59e0b';
  omCtx.fillRect(320, 58, 166, 52);
  omCtx.fillStyle = '#0f172a';
  omCtx.fillText('GLASS CELL 100%', 330, 90);
  // Waveform bar chart
  for (let b = 0; b < 18; b++) {
    const bh = 32 + ((b * 37) % 68);
    omCtx.fillStyle = b % 5 === 0 ? '#38bdf8' : '#22c55e';
    omCtx.fillRect(28 + b * 25, 224 - bh, 16, bh);
  }
  const oeeMonitorMap = track(finalizeTexture(omC, aniso, true));
  oeeMonitorMap.wrapS = THREE.ClampToEdgeWrapping;
  oeeMonitorMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 15. Shipping & Rail Delivery Bay Signage
  // =========================================================================
  const [shC, shCtx] = makeCanvas(512, 128);
  shCtx.fillStyle = '#1e293b';
  shCtx.fillRect(0, 0, 512, 128);
  shCtx.fillStyle = '#eab308';
  shCtx.fillRect(8, 8, 496, 112);
  shCtx.fillStyle = '#0f172a';
  shCtx.font = '800 34px "Outfit", sans-serif';
  shCtx.textAlign = 'center';
  shCtx.textBaseline = 'middle';
  shCtx.fillText('BAY 04 · FINISHED ROLL-OUT', 256, 64);
  const shippingBaySignMap = track(finalizeTexture(shC, aniso, true));
  shippingBaySignMap.wrapS = THREE.ClampToEdgeWrapping;
  shippingBaySignMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 16. Dearborn Ergonomic Oak-Slat Skillet Conveyor Deck PBR (1024x512 Oil-Rubbed Oak & Wheel Wear)
  // =========================================================================
  const [swC, swCtx] = makeCanvas(1024, 512);
  const [swHtC, swHt] = makeCanvas(1024, 512);
  const [swRgC, swRg] = makeCanvas(1024, 512);
  swCtx.fillStyle = '#1b1612';
  swCtx.fillRect(0, 0, 1024, 512);
  swHt.fillStyle = 'rgb(28,28,28)';
  swHt.fillRect(0, 0, 1024, 512);
  swRg.fillStyle = 'rgb(235,235,235)';
  swRg.fillRect(0, 0, 1024, 512);

  const randSw = mulberry32(191716);
  const slatCount = 16;
  const slatH = 512 / slatCount;
  for (let s = 0; s < slatCount; s++) {
    const y = s * slatH + 2.5;
    const h = slatH - 5;
    const tone = randSw();
    const wornDark = randSw() < 0.22 ? -18 : 0;
    const r = clampByte(106 + tone * 42 + wornDark);
    const g = clampByte(78 + tone * 30 + wornDark * 0.75);
    const b = clampByte(48 + tone * 20 + wornDark * 0.55);
    swCtx.fillStyle = `rgb(${r},${g},${b})`;
    swCtx.fillRect(0, y, 1024, h);

    // Rich oak wood-grain streaks, knots & shop boot scuffs
    for (let gIdx = 0; gIdx < 24; gIdx++) {
      const gy = y + randSw() * (h - 2);
      swCtx.fillStyle = randSw() > 0.42 ? 'rgba(32,20,10,0.28)' : 'rgba(182,144,98,0.16)';
      swCtx.fillRect(0, gy, 1024, 1.2 + randSw() * 1.4);
    }
    const hv = clampByte(172 + tone * 52);
    swHt.fillStyle = `rgb(${hv},${hv},${hv})`;
    swHt.fillRect(0, y + 1, 1024, h - 2);

    const rv = clampByte(126 + tone * 62);
    swRg.fillStyle = `rgb(${rv},${rv},${rv})`;
    swRg.fillRect(0, y, 1024, h);

    // Recessed countersunk carriage bolts & steel tie-straps along outer & inner edges
    for (const bx of [44, 128, 896, 980]) {
      swCtx.fillStyle = '#2a313a';
      swCtx.beginPath();
      swCtx.arc(bx, y + h * 0.5, 5.5, 0, Math.PI * 2);
      swCtx.fill();
      swCtx.fillStyle = '#6c7785';
      swCtx.beginPath();
      swCtx.arc(bx - 1, y + h * 0.5 - 1, 2.5, 0, Math.PI * 2);
      swCtx.fill();
      swHt.fillStyle = 'rgb(92,92,92)';
      swHt.beginPath();
      swHt.arc(bx, y + h * 0.5, 5.5, 0, Math.PI * 2);
      swHt.fill();
    }
  }
  // Darker brushed steel center track plate (scissor lift cover) + subtle bolted edge flange
  swCtx.fillStyle = 'rgba(30, 36, 44, 0.82)';
  swCtx.fillRect(344, 0, 336, 512);
  swCtx.fillStyle = 'rgba(92, 104, 118, 0.45)';
  swCtx.fillRect(340, 0, 8, 512);
  swCtx.fillRect(676, 0, 8, 512);
  swRg.fillStyle = 'rgb(92,92,92)';
  swRg.fillRect(344, 0, 336, 512);

  // Authentic oil-rubbed rubber tire & boot-wear tracks flanking center steel cover
  for (const trackX of [224, 800]) {
    const trGrad = swCtx.createLinearGradient(trackX - 75, 0, trackX + 75, 0);
    trGrad.addColorStop(0, 'rgba(20, 15, 10, 0)');
    trGrad.addColorStop(0.5, 'rgba(20, 15, 10, 0.34)');
    trGrad.addColorStop(1, 'rgba(20, 15, 10, 0)');
    swCtx.fillStyle = trGrad;
    swCtx.fillRect(trackX - 75, 0, 150, 512);

    const trRg = swRg.createLinearGradient(trackX - 75, 0, trackX + 75, 0);
    trRg.addColorStop(0, 'rgba(72, 72, 72, 0)');
    trRg.addColorStop(0.5, 'rgba(72, 72, 72, 0.55)');
    trRg.addColorStop(1, 'rgba(72, 72, 72, 0)');
    swRg.fillStyle = trRg;
    swRg.fillRect(trackX - 75, 0, 150, 512);
  }

  const skilletWoodAlbedo = track(finalizeTexture(swC, aniso, true, 1, 22));
  const skilletWoodNormal = track(finalizeTexture(heightCanvasToNormalCanvas(swHtC, 3.2), aniso, false, 1, 22));
  const skilletWoodRoughness = track(finalizeTexture(swRgC, aniso, false, 1, 22));

  // =========================================================================
  // 17. Welded Steel Wire-Mesh Robotics Safety Cage (alphaTest transparent grid)
  // =========================================================================
  const [wmC, wmCtx] = makeCanvas(256, 256);
  wmCtx.clearRect(0, 0, 256, 256);
  wmCtx.strokeStyle = '#3b4758';
  wmCtx.lineWidth = 3.5;
  for (let p = 0; p <= 256; p += 32) {
    wmCtx.beginPath();
    wmCtx.moveTo(p, 0);
    wmCtx.lineTo(p, 256);
    wmCtx.stroke();
    wmCtx.beginPath();
    wmCtx.moveTo(0, p);
    wmCtx.lineTo(256, p);
    wmCtx.stroke();
  }
  const wireMeshMap = track(finalizeTexture(wmC, aniso, true, 18, 1.8));

  // =========================================================================
  // 18. Galvanized Industrial Floor Drainage Trench Grate PBR
  // =========================================================================
  const [fgC, fgCtx] = makeCanvas(256, 256);
  const [fgHtC, fgHt] = makeCanvas(256, 256);
  fgCtx.fillStyle = '#161a20';
  fgCtx.fillRect(0, 0, 256, 256);
  fgHt.fillStyle = 'rgb(30,30,30)';
  fgHt.fillRect(0, 0, 256, 256);
  fgCtx.fillStyle = '#737d88';
  fgHt.fillStyle = 'rgb(215,215,215)';
  for (let y = 0; y < 256; y += 16) {
    fgCtx.fillRect(0, y, 256, 6);
    fgHt.fillRect(0, y, 256, 6);
  }
  for (let x = 0; x < 256; x += 64) {
    fgCtx.fillRect(x, 0, 8, 256);
    fgHt.fillRect(x, 0, 8, 256);
  }
  const floorGrateAlbedo = track(finalizeTexture(fgC, aniso, true, 1, 36));
  const floorGrateNormal = track(finalizeTexture(heightCanvasToNormalCanvas(fgHtC, 3.0), aniso, false, 1, 36));

  // =========================================================================
  // 19. Illuminated Quality Light Tunnel Portal Header Sign
  // =========================================================================
  const [qpC, qpCtx] = makeCanvas(1024, 192);
  qpCtx.fillStyle = '#091529';
  qpCtx.fillRect(0, 0, 1024, 192);
  qpCtx.fillStyle = '#003478';
  qpCtx.fillRect(10, 10, 1004, 172);
  qpCtx.strokeStyle = '#38bdf8';
  qpCtx.lineWidth = 6;
  qpCtx.strokeRect(14, 14, 996, 164);
  qpCtx.fillStyle = '#f8fafc';
  qpCtx.font = '800 46px "Outfit", sans-serif';
  qpCtx.textAlign = 'center';
  qpCtx.textBaseline = 'middle';
  qpCtx.fillText('FINAL QUALITY AUDIT · LIGHT TUNNEL', 512, 74);
  qpCtx.fillStyle = '#7dd3fc';
  qpCtx.font = '700 26px "IBM Plex Mono", monospace';
  qpCtx.fillText('HIGH-CRI 5600K SURFACE & FIT VERIFICATION · ZERO DEFECTS', 512, 134);
  const qualityPortalSignMap = track(finalizeTexture(qpC, aniso, true));
  qualityPortalSignMap.wrapS = THREE.ClampToEdgeWrapping;
  qualityPortalSignMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 20. East Catwalk Ford Rouge Factory Tour Interpretive Display
  // =========================================================================
  const [tkC, tkCtx] = makeCanvas(512, 320);
  tkCtx.fillStyle = '#0c1624';
  tkCtx.fillRect(0, 0, 512, 320);
  tkCtx.fillStyle = '#003478';
  tkCtx.fillRect(0, 0, 512, 68);
  tkCtx.fillStyle = '#ffffff';
  tkCtx.font = '800 26px "Outfit", sans-serif';
  tkCtx.textAlign = 'left';
  tkCtx.textBaseline = 'middle';
  tkCtx.fillText('FORD ROUGE FACTORY TOUR', 24, 34);
  tkCtx.fillStyle = '#38bdf8';
  tkCtx.font = '700 18px "IBM Plex Mono", monospace';
  tkCtx.fillText('DEARBORN TRUCK PLANT · FINAL HALL', 24, 102);
  tkCtx.fillStyle = '#cbd5e1';
  tkCtx.font = '500 17px "Plus Jakarta Sans", sans-serif';
  tkCtx.fillText('• DUAL 102m ERGONOMIC OAK SKILLET LINES', 24, 146);
  tkCtx.fillText('• 14 F-SERIES TRUCKS IN LIVE SEQUENCE', 24, 180);
  tkCtx.fillText('• 6-AXIS GLASS & CHASSIS MARRIAGE ROBOTS', 24, 214);
  tkCtx.fillStyle = '#22c55e';
  tkCtx.fillRect(24, 248, 210, 44);
  tkCtx.fillStyle = '#052e16';
  tkCtx.font = '800 19px "IBM Plex Mono", monospace';
  tkCtx.fillText('TAKT TIME: 53 SEC', 36, 270);
  const tourKioskMap = track(finalizeTexture(tkC, aniso, true));
  tourKioskMap.wrapS = THREE.ClampToEdgeWrapping;
  tourKioskMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 21. Overhead Factory Zone Wayfinding Signs, Audit Pass Gate & Catwalk Banner
  // =========================================================================
  const makeZoneSign = (badge: string, title: string, accent: string): THREE.CanvasTexture => {
    const [zc, zctx] = makeCanvas(768, 160);
    zctx.fillStyle = '#0c1829';
    zctx.fillRect(0, 0, 768, 160);
    zctx.fillStyle = accent;
    zctx.fillRect(0, 0, 178, 160);
    zctx.fillStyle = '#0f172a';
    zctx.font = '800 42px "Outfit", sans-serif';
    zctx.textAlign = 'center';
    zctx.textBaseline = 'middle';
    zctx.fillText(badge, 89, 80);
    zctx.strokeStyle = accent;
    zctx.lineWidth = 6;
    zctx.strokeRect(4, 4, 760, 152);
    zctx.fillStyle = '#f8fafc';
    zctx.font = '800 36px "Outfit", sans-serif';
    zctx.textAlign = 'left';
    zctx.fillText(title, 204, 66);
    zctx.fillStyle = '#94a3b8';
    zctx.font = '600 22px "IBM Plex Mono", monospace';
    zctx.fillText('FORD DEARBORN TRUCK PLANT · FPS STANDARD', 204, 114);
    const tex = track(finalizeTexture(zc, aniso, true));
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  };

  const zoneSignMarriageMap = makeZoneSign('ZONE A', 'CHASSIS MARRIAGE & EV DECKING', '#eab308');
  const zoneSignGlassMap = makeZoneSign('ZONE B', 'ROBOTIC GLAZING & URETHANE', '#38bdf8');
  const zoneSignTrimMap = makeZoneSign('ZONE C', 'FINAL TRIM & TORQUE AUDIT', '#22c55e');

  const [apC, apCtx] = makeCanvas(768, 128);
  apCtx.fillStyle = '#07140d';
  apCtx.fillRect(0, 0, 768, 128);
  apCtx.strokeStyle = '#22c55e';
  apCtx.lineWidth = 6;
  apCtx.strokeRect(6, 6, 756, 116);
  apCtx.fillStyle = '#4ade80';
  apCtx.font = '800 40px "IBM Plex Mono", monospace';
  apCtx.textAlign = 'center';
  apCtx.textBaseline = 'middle';
  apCtx.fillText('● AUDIT PASS · ROLL-OUT READY ●', 384, 64);
  const auditPassGateMap = track(finalizeTexture(apC, aniso, true));
  auditPassGateMap.wrapS = THREE.ClampToEdgeWrapping;
  auditPassGateMap.wrapT = THREE.ClampToEdgeWrapping;

  const [cbC, cbCtx] = makeCanvas(1024, 144);
  cbCtx.fillStyle = '#00275e';
  cbCtx.fillRect(0, 0, 1024, 144);
  cbCtx.fillStyle = '#eab308';
  cbCtx.fillRect(0, 130, 1024, 14);
  cbCtx.fillStyle = '#ffffff';
  cbCtx.font = '800 44px "Outfit", sans-serif';
  cbCtx.textAlign = 'center';
  cbCtx.textBaseline = 'middle';
  cbCtx.fillText('FORD ROUGE FACTORY TOUR · FINAL ASSEMBLY OVERLOOK', 512, 66);
  const catwalkBannerMap = track(finalizeTexture(cbC, aniso, true));
  catwalkBannerMap.wrapS = THREE.ClampToEdgeWrapping;
  catwalkBannerMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 22. OSHA Green Pedestrian Walkway (512px Scuffed Industrial Epoxy & Aged Painted Borders)
  // =========================================================================
  const [gwC, gwCtx] = makeCanvas(512, 512);
  gwCtx.fillStyle = '#1f4f38';
  gwCtx.fillRect(0, 0, 512, 512);
  const randGw = mulberry32(191722);
  // Subtle concrete grain bleed & center foot-traffic wear path
  const walkWear = gwCtx.createLinearGradient(0, 0, 512, 0);
  walkWear.addColorStop(0.0, 'rgba(14, 28, 20, 0.22)');
  walkWear.addColorStop(0.35, 'rgba(128, 146, 134, 0.14)');
  walkWear.addColorStop(0.5, 'rgba(154, 168, 158, 0.22)');
  walkWear.addColorStop(0.65, 'rgba(128, 146, 134, 0.14)');
  walkWear.addColorStop(1.0, 'rgba(14, 28, 20, 0.22)');
  gwCtx.fillStyle = walkWear;
  gwCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3600; i++) {
    const v = randGw() > 0.5 ? 'rgba(220,235,226,0.08)' : 'rgba(10,24,16,0.16)';
    gwCtx.fillStyle = v;
    gwCtx.fillRect(randGw() * 512, randGw() * 512, 3 + randGw() * 6, 3 + randGw() * 6);
  }
  // Yellow/white painted lane borders with realistic micro-chipped wear
  gwCtx.fillStyle = '#cc9b18';
  gwCtx.fillRect(0, 0, 26, 512);
  gwCtx.fillRect(486, 0, 26, 512);
  gwCtx.fillStyle = 'rgba(226, 232, 238, 0.8)';
  gwCtx.fillRect(34, 0, 10, 512);
  gwCtx.fillRect(468, 0, 10, 512);
  gwCtx.strokeStyle = 'rgba(232, 240, 244, 0.44)';
  gwCtx.lineWidth = 16;
  gwCtx.beginPath();
  gwCtx.moveTo(176, 290);
  gwCtx.lineTo(256, 224);
  gwCtx.lineTo(336, 290);
  gwCtx.stroke();
  // Chipped paint & boot scuffs across borders and chevron
  for (let c = 0; c < 180; c++) {
    const cx = randGw() < 0.5 ? randGw() * 52 : 460 + randGw() * 52;
    gwCtx.fillStyle = 'rgba(72, 82, 90, 0.34)';
    gwCtx.fillRect(cx, randGw() * 512, 3 + randGw() * 9, 4 + randGw() * 14);
  }
  const greenWalkwayMap = track(finalizeTexture(gwC, aniso, true, 1, 16));

  const [fsC, fsCtx] = makeCanvas(512, 256);
  fsCtx.clearRect(0, 0, 512, 256);
  fsCtx.strokeStyle = 'rgba(234, 179, 8, 0.88)';
  fsCtx.lineWidth = 8;
  fsCtx.strokeRect(10, 10, 492, 236);
  fsCtx.fillStyle = 'rgba(234, 179, 8, 0.92)';
  fsCtx.font = '800 44px "Outfit", sans-serif';
  fsCtx.textAlign = 'center';
  fsCtx.textBaseline = 'middle';
  fsCtx.fillText('▲ AGV / FORKLIFT LANE ▲', 256, 94);
  fsCtx.fillStyle = 'rgba(248, 250, 252, 0.88)';
  fsCtx.font = '700 30px "IBM Plex Mono", monospace';
  fsCtx.fillText('KEEP CLEAR · 5 MPH MAX', 256, 172);
  const floorStencilMap = track(finalizeTexture(fsC, aniso, true));
  floorStencilMap.wrapS = THREE.ClampToEdgeWrapping;
  floorStencilMap.wrapT = THREE.ClampToEdgeWrapping;

  const [cpC, cpCtx] = makeCanvas(256, 256);
  cpCtx.fillStyle = '#003478';
  cpCtx.fillRect(0, 0, 256, 256);
  cpCtx.fillStyle = '#eab308';
  cpCtx.fillRect(0, 0, 256, 54);
  cpCtx.fillStyle = '#0f172a';
  cpCtx.font = '800 28px "Outfit", sans-serif';
  cpCtx.textAlign = 'center';
  cpCtx.textBaseline = 'middle';
  cpCtx.fillText('DEARBORN HALL', 128, 28);
  cpCtx.fillStyle = '#ffffff';
  cpCtx.font = '900 72px "IBM Plex Mono", monospace';
  cpCtx.fillText('B-04', 128, 134);
  cpCtx.fillStyle = '#bae6fd';
  cpCtx.font = '700 22px "IBM Plex Mono", monospace';
  cpCtx.fillText('FINAL ASSEMBLY', 128, 214);
  const columnBaySignMap = track(finalizeTexture(cpC, aniso, true));
  columnBaySignMap.wrapS = THREE.ClampToEdgeWrapping;
  columnBaySignMap.wrapT = THREE.ClampToEdgeWrapping;

  // Ford Production System SQDCM Lean Team Communication Whiteboard
  const [sqC, sqCtx] = makeCanvas(768, 448);
  sqCtx.fillStyle = '#e8eef5';
  sqCtx.fillRect(0, 0, 768, 448);
  sqCtx.fillStyle = '#003478';
  sqCtx.fillRect(0, 0, 768, 66);
  sqCtx.fillStyle = '#ffffff';
  sqCtx.font = '800 28px "Outfit", sans-serif';
  sqCtx.textAlign = 'left';
  sqCtx.textBaseline = 'middle';
  sqCtx.fillText('FPS TEAM BOARD · SHIFT A · SQDCM METRICS', 24, 34);
  const sqCols: Array<[string, string, string]> = [
    ['S', 'SAFETY', '#16a34a'],
    ['Q', 'QUALITY', '#2563eb'],
    ['D', 'DELIVERY', '#16a34a'],
    ['C', 'COST', '#d97706'],
    ['M', 'MORALE', '#16a34a'],
  ];
  sqCols.forEach(([ltr, lbl, col], idx) => {
    const x = 18 + idx * 148;
    sqCtx.fillStyle = col;
    sqCtx.fillRect(x, 82, 136, 46);
    sqCtx.fillStyle = '#ffffff';
    sqCtx.font = '800 22px "Outfit", sans-serif';
    sqCtx.textAlign = 'center';
    sqCtx.fillText(`${ltr} · ${lbl}`, x + 68, 106);
    // Monthly day-status KPI grid cells
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 4; c++) {
        sqCtx.fillStyle = (r + c + idx) % 7 === 0 ? '#f59e0b' : '#22c55e';
        sqCtx.fillRect(x + 6 + c * 31, 140 + r * 30, 26, 24);
      }
    }
    sqCtx.fillStyle = '#cbd5e1';
    sqCtx.fillRect(x, 304, 136, 122);
    sqCtx.fillStyle = '#1e293b';
    sqCtx.font = '700 16px "IBM Plex Mono", monospace';
    sqCtx.fillText('TARGET: 100%', x + 68, 336);
    sqCtx.fillStyle = '#15803d';
    sqCtx.font = '800 24px "IBM Plex Mono", monospace';
    sqCtx.fillText(idx === 3 ? '98.4%' : '99.7%', x + 68, 386);
  });
  const sqdcmBoardMap = track(finalizeTexture(sqC, aniso, true));
  sqdcmBoardMap.wrapS = THREE.ClampToEdgeWrapping;
  sqdcmBoardMap.wrapT = THREE.ClampToEdgeWrapping;

  const [rdC, rdCtx] = makeCanvas(768, 128);
  rdCtx.fillStyle = '#111827';
  rdCtx.fillRect(0, 0, 768, 128);
  rdCtx.fillStyle = '#eab308';
  rdCtx.fillRect(8, 8, 752, 112);
  rdCtx.fillStyle = '#0f172a';
  rdCtx.fillRect(16, 16, 736, 96);
  rdCtx.fillStyle = '#f8fafc';
  rdCtx.font = '800 34px "Outfit", sans-serif';
  rdCtx.textAlign = 'center';
  rdCtx.textBaseline = 'middle';
  rdCtx.fillText('ROLL-OUT GATE · FINISHED SHIPPING · 4.8m', 384, 64);
  const rollOutDoorSignMap = track(finalizeTexture(rdC, aniso, true));
  rollOutDoorSignMap.wrapS = THREE.ClampToEdgeWrapping;
  rollOutDoorSignMap.wrapT = THREE.ClampToEdgeWrapping;

  // Kiln-dried rough shipping pallet & timber crate slats
  const [pwC, pwCtx] = makeCanvas(256, 256);
  pwCtx.fillStyle = '#9c7852';
  pwCtx.fillRect(0, 0, 256, 256);
  const randPw = mulberry32(191725);
  for (let y = 0; y < 256; y += 32) {
    const shade = (randPw() - 0.5) * 28;
    pwCtx.fillStyle = `rgb(${clampByte(156 + shade)},${clampByte(120 + shade * 0.8)},${clampByte(82 + shade * 0.6)})`;
    pwCtx.fillRect(0, y + 2, 256, 28);
    pwCtx.fillStyle = 'rgba(42, 28, 16, 0.55)';
    pwCtx.fillRect(0, y, 256, 2);
  }
  const palletWoodMap = track(finalizeTexture(pwC, aniso, true, 1, 1));

  // =========================================================================
  // 23. Soft Radial Contact Shadow Texture
  // =========================================================================
  const [aoC, aoCtx] = makeCanvas(128, 128);
  const aoGrad = aoCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  aoGrad.addColorStop(0.0, 'rgba(6, 9, 14, 0.78)');
  aoGrad.addColorStop(0.55, 'rgba(6, 9, 14, 0.40)');
  aoGrad.addColorStop(1.0, 'rgba(6, 9, 14, 0.0)');
  aoCtx.fillStyle = aoGrad;
  aoCtx.fillRect(0, 0, 128, 128);
  const aoRadialTex = track(finalizeTexture(aoC, 1, true));
  aoRadialTex.wrapS = THREE.ClampToEdgeWrapping;
  aoRadialTex.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 24. Photorealistic Interior Equipment Labels, Gauges, Stencils & Surface Micro-Maps
  // =========================================================================

  // 24a. Automotive Returnable-Tote Kanban Shipping Barcode Label (256x192)
  const [kbC, kbCtx] = makeCanvas(256, 192);
  kbCtx.fillStyle = '#e7e5dc';
  kbCtx.fillRect(0, 0, 256, 192);
  kbCtx.strokeStyle = '#1f2937';
  kbCtx.lineWidth = 4;
  kbCtx.strokeRect(4, 4, 248, 184);
  kbCtx.fillStyle = '#0f172a';
  kbCtx.fillRect(4, 4, 248, 34);
  kbCtx.fillStyle = '#f8fafc';
  kbCtx.font = '800 17px "IBM Plex Mono", monospace';
  kbCtx.textAlign = 'left';
  kbCtx.textBaseline = 'middle';
  kbCtx.fillText('FORD DEARBORN · KANBAN', 14, 22);
  kbCtx.fillStyle = '#111827';
  kbCtx.font = '800 20px "IBM Plex Mono", monospace';
  kbCtx.fillText('ML3Z-16005-A', 14, 58);
  kbCtx.font = '700 14px "IBM Plex Mono", monospace';
  kbCtx.fillText('QTY: 24   LOC: L1-B04', 14, 82);
  // Crisp industrial vertical Code-128 style barcode bars
  const randKb = mulberry32(191724);
  let bx = 14;
  while (bx < 176) {
    const bw = randKb() > 0.62 ? 4 : randKb() > 0.32 ? 2.5 : 1.4;
    kbCtx.fillStyle = '#0b0f14';
    kbCtx.fillRect(bx, 98, bw, 58);
    bx += bw + (randKb() > 0.5 ? 2.8 : 1.6);
  }
  // 2D DataMatrix / QR square on bottom-right
  kbCtx.strokeStyle = '#0b0f14';
  kbCtx.lineWidth = 2;
  kbCtx.strokeRect(190, 98, 52, 52);
  for (let qy = 0; qy < 6; qy++) {
    for (let qx = 0; qx < 6; qx++) {
      if (randKb() > 0.44 || qx === 0 || qy === 5) {
        kbCtx.fillStyle = '#0b0f14';
        kbCtx.fillRect(194 + qx * 7.5, 102 + qy * 7.5, 6.2, 6.2);
      }
    }
  }
  kbCtx.fillStyle = '#334155';
  kbCtx.font = '600 11px "IBM Plex Mono", monospace';
  kbCtx.fillText('LOT 26A-0941  SHIFT A  FPS-OK', 14, 174);
  // Subtle shop handling grime
  for (let i = 0; i < 90; i++) {
    kbCtx.fillStyle = 'rgba(40,36,28,0.08)';
    kbCtx.fillRect(randKb() * 256, randKb() * 192, 3 + randKb() * 8, 2 + randKb() * 5);
  }
  const kanbanLabelMap = track(finalizeTexture(kbC, aniso, true));
  kanbanLabelMap.wrapS = THREE.ClampToEdgeWrapping;
  kanbanLabelMap.wrapT = THREE.ClampToEdgeWrapping;

  // 24b. ANSI/OSHA 480V / Robotic Cell Danger Warning Placard (256x192)
  const [wpC, wpCtx] = makeCanvas(256, 192);
  wpCtx.fillStyle = '#e8e4d8';
  wpCtx.fillRect(0, 0, 256, 192);
  wpCtx.strokeStyle = '#111827';
  wpCtx.lineWidth = 6;
  wpCtx.strokeRect(5, 5, 246, 182);
  // Classic ANSI black/red oval DANGER header
  wpCtx.fillStyle = '#111827';
  wpCtx.fillRect(10, 10, 236, 56);
  wpCtx.fillStyle = '#b91c1c';
  wpCtx.beginPath();
  wpCtx.ellipse(128, 38, 92, 22, 0, 0, Math.PI * 2);
  wpCtx.fill();
  wpCtx.strokeStyle = '#f8fafc';
  wpCtx.lineWidth = 2.5;
  wpCtx.stroke();
  wpCtx.fillStyle = '#ffffff';
  wpCtx.font = '900 26px "Outfit", sans-serif';
  wpCtx.textAlign = 'center';
  wpCtx.textBaseline = 'middle';
  wpCtx.fillText('DANGER', 128, 39);
  // Yellow hazard triangle with lightning bolt
  wpCtx.fillStyle = '#eab308';
  wpCtx.beginPath();
  wpCtx.moveTo(52, 82);
  wpCtx.lineTo(84, 140);
  wpCtx.lineTo(20, 140);
  wpCtx.closePath();
  wpCtx.fill();
  wpCtx.strokeStyle = '#111827';
  wpCtx.lineWidth = 3.5;
  wpCtx.stroke();
  wpCtx.fillStyle = '#111827';
  wpCtx.beginPath();
  wpCtx.moveTo(54, 96);
  wpCtx.lineTo(44, 117);
  wpCtx.lineTo(54, 117);
  wpCtx.lineTo(48, 134);
  wpCtx.lineTo(63, 112);
  wpCtx.lineTo(53, 112);
  wpCtx.closePath();
  wpCtx.fill();
  wpCtx.textAlign = 'left';
  wpCtx.fillStyle = '#0f172a';
  wpCtx.font = '900 22px "Outfit", sans-serif';
  wpCtx.fillText('480 VOLTS', 96, 98);
  wpCtx.font = '800 15px "IBM Plex Mono", monospace';
  wpCtx.fillText('ARC FLASH &', 96, 122);
  wpCtx.fillText('AUTO START', 96, 140);
  wpCtx.fillStyle = '#b91c1c';
  wpCtx.fillRect(14, 154, 228, 24);
  wpCtx.fillStyle = '#ffffff';
  wpCtx.font = '800 13px "IBM Plex Mono", monospace';
  wpCtx.textAlign = 'center';
  wpCtx.fillText('LOCKOUT / TAGOUT REQUIRED', 128, 167);
  const warningPlacardMap = track(finalizeTexture(wpC, aniso, true));
  warningPlacardMap.wrapS = THREE.ClampToEdgeWrapping;
  warningPlacardMap.wrapT = THREE.ClampToEdgeWrapping;

  // 24c. 6-Axis Industrial Robot Arm Side Stencil & Pinch-Point Caution Plate (512x128)
  const [rbC, rbCtx] = makeCanvas(512, 128);
  rbCtx.fillStyle = '#c87e0c';
  rbCtx.fillRect(0, 0, 512, 128);
  // Subtle dark brushed metallic edge border
  rbCtx.strokeStyle = '#181b20';
  rbCtx.lineWidth = 6;
  rbCtx.strokeRect(4, 4, 504, 120);
  // Left black hazard chevron badge
  rbCtx.fillStyle = '#14171c';
  rbCtx.fillRect(10, 10, 126, 108);
  rbCtx.fillStyle = '#e5a012';
  for (let cx = 14; cx < 130; cx += 24) {
    rbCtx.beginPath();
    rbCtx.moveTo(cx, 112);
    rbCtx.lineTo(cx + 12, 112);
    rbCtx.lineTo(cx + 28, 16);
    rbCtx.lineTo(cx + 16, 16);
    rbCtx.closePath();
    rbCtx.fill();
  }
  rbCtx.fillStyle = '#111418';
  rbCtx.font = '900 44px "Outfit", sans-serif';
  rbCtx.textAlign = 'left';
  rbCtx.textBaseline = 'middle';
  rbCtx.fillText('R-2000iC · 6X', 152, 50);
  rbCtx.fillStyle = '#1f242c';
  rbCtx.fillRect(152, 78, 342, 30);
  rbCtx.fillStyle = '#f8fafc';
  rbCtx.font = '700 18px "IBM Plex Mono", monospace';
  rbCtx.fillText('CAUTION · PINCH POINT · AUTO CELL', 162, 94);
  const robotBrandingMap = track(finalizeTexture(rbC, aniso, true));
  robotBrandingMap.wrapS = THREE.ClampToEdgeWrapping;
  robotBrandingMap.wrapT = THREE.ClampToEdgeWrapping;

  // 24d. Circular Stainless-Rimmed Analog Hydraulic/Pneumatic PSI Pressure Gauge (256x256)
  const [pgC, pgCtx] = makeCanvas(256, 256);
  pgCtx.fillStyle = '#181c22';
  pgCtx.fillRect(0, 0, 256, 256);
  // Outer brushed stainless bezel
  const bezelGrad = pgCtx.createLinearGradient(0, 0, 256, 256);
  bezelGrad.addColorStop(0, '#c8d2dc');
  bezelGrad.addColorStop(0.5, '#64707e');
  bezelGrad.addColorStop(1, '#dce4ec');
  pgCtx.fillStyle = bezelGrad;
  pgCtx.beginPath();
  pgCtx.arc(128, 128, 122, 0, Math.PI * 2);
  pgCtx.fill();
  // Warm off-white industrial dial face
  pgCtx.fillStyle = '#ece9df';
  pgCtx.beginPath();
  pgCtx.arc(128, 128, 106, 0, Math.PI * 2);
  pgCtx.fill();
  // Red high-pressure danger arc
  pgCtx.strokeStyle = '#dc2626';
  pgCtx.lineWidth = 10;
  pgCtx.beginPath();
  pgCtx.arc(128, 128, 86, -0.35, 0.72);
  pgCtx.stroke();
  // Major & minor graduation ticks
  for (let i = 0; i <= 24; i++) {
    const ang = Math.PI * 0.78 + (i / 24) * Math.PI * 1.44;
    const isMajor = i % 4 === 0;
    const r0 = isMajor ? 72 : 82;
    const r1 = 96;
    pgCtx.strokeStyle = i >= 19 ? '#b91c1c' : '#111827';
    pgCtx.lineWidth = isMajor ? 4 : 2;
    pgCtx.beginPath();
    pgCtx.moveTo(128 + Math.cos(ang) * r0, 128 + Math.sin(ang) * r0);
    pgCtx.lineTo(128 + Math.cos(ang) * r1, 128 + Math.sin(ang) * r1);
    pgCtx.stroke();
  }
  pgCtx.fillStyle = '#111827';
  pgCtx.font = '800 22px "IBM Plex Mono", monospace';
  pgCtx.textAlign = 'center';
  pgCtx.textBaseline = 'middle';
  pgCtx.fillText('PSI', 128, 178);
  pgCtx.font = '700 15px "IBM Plex Mono", monospace';
  pgCtx.fillStyle = '#475569';
  pgCtx.fillText('0 - 3000', 128, 200);
  // Crisp black pointer needle reading ~1950 PSI + brass center cap
  pgCtx.strokeStyle = '#0f172a';
  pgCtx.lineWidth = 6;
  pgCtx.beginPath();
  pgCtx.moveTo(128 - Math.cos(-0.62) * 24, 128 - Math.sin(-0.62) * 24);
  pgCtx.lineTo(128 + Math.cos(-0.62) * 82, 128 + Math.sin(-0.62) * 82);
  pgCtx.stroke();
  pgCtx.fillStyle = '#1f2937';
  pgCtx.beginPath();
  pgCtx.arc(128, 128, 13, 0, Math.PI * 2);
  pgCtx.fill();
  pgCtx.fillStyle = '#b45309';
  pgCtx.beginPath();
  pgCtx.arc(128, 128, 6, 0, Math.PI * 2);
  pgCtx.fill();
  const pressureGaugeMap = track(finalizeTexture(pgC, aniso, true));
  pressureGaugeMap.wrapS = THREE.ClampToEdgeWrapping;
  pressureGaugeMap.wrapT = THREE.ClampToEdgeWrapping;

  // 24e. Overhead 15-Ton Bridge Crane Girder Capacity Plaque (512x128)
  const [ccC, ccCtx] = makeCanvas(512, 128);
  ccCtx.fillStyle = '#c48610';
  ccCtx.fillRect(0, 0, 512, 128);
  ccCtx.strokeStyle = '#14171c';
  ccCtx.lineWidth = 8;
  ccCtx.strokeRect(6, 6, 500, 116);
  ccCtx.fillStyle = '#111418';
  ccCtx.font = '900 44px "Outfit", sans-serif';
  ccCtx.textAlign = 'center';
  ccCtx.textBaseline = 'middle';
  ccCtx.fillText('15 TON CAPACITY', 256, 50);
  ccCtx.fillStyle = '#1e242c';
  ccCtx.font = '700 22px "IBM Plex Mono", monospace';
  ccCtx.fillText('FORD ROUGE · OVERHEAD BRIDGE CRANE', 256, 94);
  const craneCapacitySignMap = track(finalizeTexture(ccC, aniso, true));
  craneCapacitySignMap.wrapS = THREE.ClampToEdgeWrapping;
  craneCapacitySignMap.wrapT = THREE.ClampToEdgeWrapping;

  // 24f. 42U Industrial SCADA Server Rack Front (Perforated Mesh, Blades, Patch Panels & Status LEDs)
  const [srC, srCtx] = makeCanvas(512, 768);
  srCtx.fillStyle = '#11161d';
  srCtx.fillRect(0, 0, 512, 768);
  srCtx.strokeStyle = '#2d3744';
  srCtx.lineWidth = 10;
  srCtx.strokeRect(8, 8, 496, 752);
  const randSr = mulberry32(191726);
  // 16 Horizontal rack-mount U-chassis units with brushed bevels, vent slots, Ethernet ports & status LEDs
  for (let u = 0; u < 16; u++) {
    const uy = 24 + u * 45;
    const isPatch = u === 2 || u === 9;
    srCtx.fillStyle = isPatch ? '#1d2633' : u % 3 === 0 ? '#273240' : '#1b222c';
    srCtx.fillRect(24, uy, 464, 38);
    srCtx.strokeStyle = '#090c10';
    srCtx.lineWidth = 2;
    srCtx.strokeRect(24, uy, 464, 38);
    // Rack-ear mounting screws
    for (const sx of [34, 478]) {
      srCtx.fillStyle = '#7e8b99';
      srCtx.beginPath();
      srCtx.arc(sx, uy + 19, 3.5, 0, Math.PI * 2);
      srCtx.fill();
    }
    if (isPatch) {
      // 24-port network switch / patch jack bank
      for (let p = 0; p < 18; p++) {
        const px = 52 + p * 22;
        srCtx.fillStyle = '#090d12';
        srCtx.fillRect(px, uy + 11, 15, 16);
        srCtx.fillStyle = randSr() > 0.25 ? '#22c55e' : '#f59e0b';
        srCtx.fillRect(px + 2, uy + 6, 4, 3);
      }
    } else {
      // Drive bays & perforated ventilation honeycomb slots
      for (let v = 0; v < 22; v++) {
        srCtx.fillStyle = '#0b0f15';
        srCtx.fillRect(54 + v * 14, uy + 8, 9, 22);
      }
      // Status indicator LEDs on right side of blade
      for (let l = 0; l < 4; l++) {
        const col = l === 0 ? '#38bdf8' : randSr() > 0.18 ? '#22c55e' : '#f59e0b';
        srCtx.fillStyle = col;
        srCtx.fillRect(392 + l * 16, uy + 15, 8, 8);
      }
    }
  }
  const serverRackFrontMap = track(finalizeTexture(srC, aniso, true));
  serverRackFrontMap.wrapS = THREE.ClampToEdgeWrapping;
  serverRackFrontMap.wrapT = THREE.ClampToEdgeWrapping;

  // 24g. Corrugated Kraft Shipping Carton with Packing Tape, Handling Icons & Ford Stencil (512x512)
  const [kcC, kcCtx] = makeCanvas(512, 512);
  kcCtx.fillStyle = '#9c7d58';
  kcCtx.fillRect(0, 0, 512, 512);
  const randKc = mulberry32(191727);
  // Corrugated kraft fiber streaks & subtle horizontal fluting
  for (let y = 0; y < 512; y += 4) {
    kcCtx.fillStyle = y % 8 === 0 ? 'rgba(66,46,24,0.12)' : 'rgba(202,172,130,0.08)';
    kcCtx.fillRect(0, y, 512, 2);
  }
  for (let i = 0; i < 2800; i++) {
    kcCtx.fillStyle = randKc() > 0.5 ? 'rgba(54,36,18,0.16)' : 'rgba(210,184,142,0.12)';
    kcCtx.fillRect(randKc() * 512, randKc() * 512, 2 + randKc() * 14, 1 + randKc() * 3);
  }
  // Center seam & reinforced translucent tan packing tape strip
  kcCtx.fillStyle = 'rgba(218, 194, 152, 0.44)';
  kcCtx.fillRect(0, 234, 512, 44);
  kcCtx.strokeStyle = 'rgba(48, 34, 18, 0.42)';
  kcCtx.lineWidth = 2;
  kcCtx.beginPath();
  kcCtx.moveTo(0, 256);
  kcCtx.lineTo(512, 256);
  kcCtx.stroke();
  // Dark ink Ford tier-1 supplier shipping stencil
  kcCtx.fillStyle = 'rgba(22, 20, 18, 0.78)';
  kcCtx.font = '800 32px "IBM Plex Mono", monospace';
  kcCtx.textAlign = 'left';
  kcCtx.textBaseline = 'middle';
  kcCtx.fillText('FORD DEARBORN · TIER 1', 34, 72);
  kcCtx.font = '700 22px "IBM Plex Mono", monospace';
  kcCtx.fillText('PART: ML3Z-17D957  WT: 148 KG', 34, 114);
  // Up-arrows & fragile handling box icons bottom-left
  kcCtx.strokeStyle = 'rgba(22, 20, 18, 0.72)';
  kcCtx.lineWidth = 4;
  kcCtx.strokeRect(34, 348, 116, 116);
  kcCtx.font = '800 42px "Outfit", sans-serif';
  kcCtx.fillText('▲ ▲', 50, 408);
  // Printed shipping manifest sticker bottom-right
  kcCtx.fillStyle = '#e7e4da';
  kcCtx.fillRect(298, 326, 178, 140);
  kcCtx.strokeStyle = '#18181b';
  kcCtx.lineWidth = 2;
  kcCtx.strokeRect(298, 326, 178, 140);
  kcCtx.fillStyle = '#0f172a';
  kcCtx.font = '800 15px "IBM Plex Mono", monospace';
  kcCtx.fillText('ROUGE DOCK 04', 310, 348);
  let kbx = 310;
  while (kbx < 462) {
    const w = randKc() > 0.55 ? 4 : 2;
    kcCtx.fillRect(kbx, 370, w, 58);
    kbx += w + (randKc() > 0.5 ? 3 : 2);
  }
  kcCtx.font = '700 13px "IBM Plex Mono", monospace';
  kcCtx.fillText('LOT 26A · F-150 TRIM', 310, 448);
  const palletCrateCardboardMap = track(finalizeTexture(kcC, aniso, true));

  // 24h. Crinkled Stretched Polyethylene Shrink-Wrap Normal Map (256x256)
  const [swHtWrapC, swHtWrap] = makeCanvas(256, 256);
  swHtWrap.fillStyle = 'rgb(128,128,128)';
  swHtWrap.fillRect(0, 0, 256, 256);
  const randSwWrap = mulberry32(191728);
  // Tight diagonal tension creases characteristic of pallet stretch-wrap film
  for (let i = 0; i < 42; i++) {
    const x0 = randSwWrap() * 256;
    const y0 = randSwWrap() * 256;
    const len = 60 + randSwWrap() * 140;
    const ang = (randSwWrap() > 0.5 ? 0.22 : -0.22) + (randSwWrap() - 0.5) * 0.25;
    const bright = randSwWrap() > 0.5 ? 215 : 42;
    swHtWrap.strokeStyle = `rgba(${bright},${bright},${bright},0.42)`;
    swHtWrap.lineWidth = 2 + randSwWrap() * 6;
    swHtWrap.beginPath();
    swHtWrap.moveTo(x0, y0);
    swHtWrap.lineTo(x0 + Math.cos(ang) * len, y0 + Math.sin(ang) * len);
    swHtWrap.stroke();
  }
  const shrinkWrapNormal = track(finalizeTexture(heightCanvasToNormalCanvas(swHtWrapC, 3.0), aniso, false, 2, 2));

  // 24i. Molded Automotive Tire Tread & Matte Rubber Grain Normal + Roughness Maps (256x256)
  const [ttHtC, ttHt] = makeCanvas(256, 256);
  const [ttRgC, ttRg] = makeCanvas(256, 256);
  ttHt.fillStyle = 'rgb(175,175,175)';
  ttHt.fillRect(0, 0, 256, 256);
  ttRg.fillStyle = 'rgb(212,212,212)';
  ttRg.fillRect(0, 0, 256, 256);
  const randTt = mulberry32(191729);
  // Circumferential rain grooves & shoulder tread sipes
  ttHt.fillStyle = 'rgb(44,44,44)';
  ttRg.fillStyle = 'rgb(240,240,240)';
  for (const gx of [48, 102, 154, 208]) {
    ttHt.fillRect(gx - 5, 0, 10, 256);
    ttRg.fillRect(gx - 5, 0, 10, 256);
  }
  for (let ty = 0; ty < 256; ty += 24) {
    ttHt.fillRect(0, ty, 42, 6);
    ttHt.fillRect(214, ty + 12, 42, 6);
    ttHt.fillRect(58, ty + 6, 38, 4);
    ttHt.fillRect(162, ty + 18, 38, 4);
  }
  for (let i = 0; i < 3500; i++) {
    const hv = clampByte(150 + (randTt() - 0.5) * 52);
    ttHt.fillStyle = `rgba(${hv},${hv},${hv},0.35)`;
    ttHt.fillRect(randTt() * 256, randTt() * 256, 2, 2);
    const rv = clampByte(188 + randTt() * 54);
    ttRg.fillStyle = `rgb(${rv},${rv},${rv})`;
    ttRg.fillRect(randTt() * 256, randTt() * 256, 3, 3);
  }
  const tireTreadNormal = track(finalizeTexture(heightCanvasToNormalCanvas(ttHtC, 3.2), aniso, false, 3, 3));
  const rubberRoughness = track(finalizeTexture(ttRgC, aniso, false, 3, 3));

  // 24j. Woven Workwear Twill & Breathable Safety Vest Mesh Normal Map (256x256)
  const [fwHtC, fwHt] = makeCanvas(256, 256);
  fwHt.fillStyle = 'rgb(128,128,128)';
  fwHt.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    for (let x = 0; x < 256; x += 4) {
      const diag = ((x + y) / 4) % 2 === 0;
      const v = diag ? 168 : 94;
      fwHt.fillStyle = `rgb(${v},${v},${v})`;
      fwHt.fillRect(x, y, 3, 3);
    }
  }
  const fabricWeaveNormal = track(finalizeTexture(heightCanvasToNormalCanvas(fwHtC, 1.8), aniso, false, 6, 6));

  // 24k. Industrial Powder-Coat / Cast-Steel Orange-Peel Micro-Stipple Normal & Roughness (256x256)
  const [pcHtC, pcHt] = makeCanvas(256, 256);
  const [pcRgC, pcRg] = makeCanvas(256, 256);
  pcHt.fillStyle = 'rgb(128,128,128)';
  pcHt.fillRect(0, 0, 256, 256);
  pcRg.fillStyle = 'rgb(104,104,104)';
  pcRg.fillRect(0, 0, 256, 256);
  const randPc = mulberry32(191731);
  // Soft hammered/orange-peel powder-coat stipple cells + subtle shop rub gloss patches
  for (let i = 0; i < 4800; i++) {
    const px = randPc() * 256;
    const py = randPc() * 256;
    const pr = 1.2 + randPc() * 2.8;
    const hv = clampByte(128 + (randPc() - 0.5) * 76);
    pcHt.fillStyle = `rgba(${hv},${hv},${hv},0.55)`;
    pcHt.beginPath();
    pcHt.arc(px, py, pr, 0, Math.PI * 2);
    pcHt.fill();
  }
  for (let p = 0; p < 55; p++) {
    const px = randPc() * 256;
    const py = randPc() * 256;
    const pr = 10 + randPc() * 28;
    const rv = randPc() > 0.5 ? 148 : 66;
    const g = pcRg.createRadialGradient(px, py, 2, px, py, pr);
    g.addColorStop(0, `rgba(${rv},${rv},${rv},0.42)`);
    g.addColorStop(1, `rgba(${rv},${rv},${rv},0)`);
    pcRg.fillStyle = g;
    pcRg.beginPath();
    pcRg.arc(px, py, pr, 0, Math.PI * 2);
    pcRg.fill();
  }
  // Fine tool scuffs, hairline micro-scratches & dust rub streaks across painted industrial metal
  for (let s = 0; s < 96; s++) {
    const sx = randPc() * 256;
    const sy = randPc() * 256;
    const len = 8 + randPc() * 36;
    const ang = randPc() * Math.PI * 2;
    const ex = sx + Math.cos(ang) * len;
    const ey = sy + Math.sin(ang) * len;
    pcHt.strokeStyle = `rgba(64,64,64,${0.32 + randPc() * 0.34})`;
    pcHt.lineWidth = 0.7 + randPc() * 0.75;
    pcHt.beginPath();
    pcHt.moveTo(sx, sy);
    pcHt.lineTo(ex, ey);
    pcHt.stroke();

    // Bare-metal scratch reveals crisper low-roughness gleam vs matte dust smudges
    const rgVal = randPc() < 0.72 ? 42 : 196;
    pcRg.strokeStyle = `rgba(${rgVal},${rgVal},${rgVal},${0.32 + randPc() * 0.34})`;
    pcRg.lineWidth = 0.8 + randPc() * 0.75;
    pcRg.beginPath();
    pcRg.moveTo(sx, sy);
    pcRg.lineTo(ex, ey);
    pcRg.stroke();
  }
  const powderCoatNormal = track(finalizeTexture(heightCanvasToNormalCanvas(pcHtC, 2.45), aniso, false, 3, 3));
  const powderCoatRoughness = track(finalizeTexture(pcRgC, aniso, false, 3, 3));

  // 24l. Injection-Molded HDPE Returnable Automotive Tote Polymer Grain Normal (256x256)
  const [hdHtC, hdHt] = makeCanvas(256, 256);
  hdHt.fillStyle = 'rgb(128,128,128)';
  hdHt.fillRect(0, 0, 256, 256);
  const randHd = mulberry32(191732);
  for (let i = 0; i < 6200; i++) {
    const hv = clampByte(128 + (randHd() - 0.5) * 68);
    hdHt.fillStyle = `rgba(${hv},${hv},${hv},0.5)`;
    hdHt.fillRect(randHd() * 256, randHd() * 256, 2, 2);
  }
  // Subtle plastic scuff scratches from tote stacking & conveyor guides
  hdHt.strokeStyle = 'rgba(62,62,62,0.45)';
  hdHt.lineWidth = 1.2;
  for (let s = 0; s < 32; s++) {
    const sx = randHd() * 256;
    const sy = randHd() * 256;
    const len = 14 + randHd() * 44;
    const ang = (randHd() - 0.5) * 0.8;
    hdHt.beginPath();
    hdHt.moveTo(sx, sy);
    hdHt.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
    hdHt.stroke();
  }
  const hdpeGrainNormal = track(finalizeTexture(heightCanvasToNormalCanvas(hdHtC, 2.0), aniso, false, 2, 2));

  // 24m. 3M Scotchlite Micro-Prismatic Silver Retro-Reflective Safety Vest Tape (128x128)
  const [rtC, rtCtx] = makeCanvas(128, 128);
  rtCtx.fillStyle = '#c8d2dc';
  rtCtx.fillRect(0, 0, 128, 128);
  rtCtx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  rtCtx.lineWidth = 1.5;
  for (let y = -128; y < 256; y += 16) {
    rtCtx.beginPath();
    rtCtx.moveTo(0, y);
    rtCtx.lineTo(128, y + 128);
    rtCtx.moveTo(128, y);
    rtCtx.lineTo(0, y + 128);
    rtCtx.stroke();
  }
  rtCtx.strokeStyle = 'rgba(92, 106, 122, 0.35)';
  rtCtx.lineWidth = 1;
  for (let p = 0; p < 128; p += 16) {
    rtCtx.strokeRect(p, 0, 16, 128);
  }
  const reflectiveTapeMap = track(finalizeTexture(rtC, aniso, true, 4, 1));

  // 24n. Autonomous AGV Tugger Unit Identification & LiDAR Safety Plaque (256x128)
  const [agC, agCtx] = makeCanvas(256, 128);
  agCtx.fillStyle = '#11161d';
  agCtx.fillRect(0, 0, 256, 128);
  agCtx.strokeStyle = '#eab308';
  agCtx.lineWidth = 6;
  agCtx.strokeRect(4, 4, 248, 120);
  agCtx.fillStyle = '#eab308';
  agCtx.fillRect(8, 8, 240, 34);
  agCtx.fillStyle = '#0f172a';
  agCtx.font = '900 20px "Outfit", sans-serif';
  agCtx.textAlign = 'center';
  agCtx.textBaseline = 'middle';
  agCtx.fillText('AUTONOMOUS AGV · 04', 128, 26);
  agCtx.fillStyle = '#38bdf8';
  agCtx.font = '800 18px "IBM Plex Mono", monospace';
  agCtx.fillText('LIDAR ACTIVE · 5 MPH', 128, 68);
  agCtx.fillStyle = '#e2e8f0';
  agCtx.font = '700 14px "IBM Plex Mono", monospace';
  agCtx.fillText('FORD DEARBORN LOGISTICS', 128, 100);
  const agvLidarSignMap = track(finalizeTexture(agC, aniso, true));
  agvLidarSignMap.wrapS = THREE.ClampToEdgeWrapping;
  agvLidarSignMap.wrapT = THREE.ClampToEdgeWrapping;

  // 25. High-Resolution 512x512 Procedural 2x2 Diagonal Twill Carbon Fiber PBR Texture Suite
  // (Albedo + Base Fiber Normal + Roughness + Orthogonal RG AnisotropyMap + Clearcoat Micro-Orange-Peel Normal)
  const cfSize = 512;
  const cfCells = 16; // 16x16 twill tows per tile (32x32 px per tow bundle => ultra-crisp filaments)
  const [cfAlbC, cfAlbCtx] = makeCanvas(cfSize, cfSize);
  const [cfHtC, cfHtCtx] = makeCanvas(cfSize, cfSize);
  const [cfRgC, cfRgCtx] = makeCanvas(cfSize, cfSize);
  const [cfAnisoC, cfAnisoCtx] = makeCanvas(cfSize, cfSize);
  const [cfCcHtC, cfCcHtCtx] = makeCanvas(cfSize, cfSize);

  const cfAlbImg = cfAlbCtx.createImageData(cfSize, cfSize);
  const cfHtImg = cfHtCtx.createImageData(cfSize, cfSize);
  const cfRgImg = cfRgCtx.createImageData(cfSize, cfSize);
  const cfAnisoImg = cfAnisoCtx.createImageData(cfSize, cfSize);
  const cfCcHtImg = cfCcHtCtx.createImageData(cfSize, cfSize);

  const aD = cfAlbImg.data;
  const hD = cfHtImg.data;
  const rD = cfRgImg.data;
  const anD = cfAnisoImg.data;
  const ccD = cfCcHtImg.data;

  for (let py = 0; py < cfSize; py++) {
    const cy = (py / cfSize) * cfCells;
    const vRad = (py / cfSize) * Math.PI * 2;
    for (let px = 0; px < cfSize; px++) {
      const cx = (px / cfSize) * cfCells;
      const uRad = (px / cfSize) * Math.PI * 2;
      const idx = (py * cfSize + px) * 4;

      const cell = evaluateTwill2x2Cell(cx, cy);
      // Subtle directional tone split between warp & weft bundles so diagonal twill reads crisply even in diffuse light
      const dirBias = cell.isWarp ? 1.14 : 0.78;
      const crownShade = 0.24 + 0.76 * cell.crownHeight;
      const filMod = 0.88 + 0.12 * cell.filamentRidge;
      const baseLuma = (16 + 52 * crownShade * dirBias) * filMod;

      // Cool gunmetal-obsidian carbon graphite albedo
      aD[idx] = clampByte(baseLuma * 0.96);
      aD[idx + 1] = clampByte(baseLuma * 1.0);
      aD[idx + 2] = clampByte(baseLuma * 1.07);
      aD[idx + 3] = 255;

      // Base tow heightfield for Sobel normal map (curved bundle dome + parallel micro-filament grooves)
      const towHt = clampByte(36 + cell.crownHeight * 194 + (cell.filamentRidge - 0.5) * 22);
      hD[idx] = towHt;
      hD[idx + 1] = towHt;
      hD[idx + 2] = towHt;
      hD[idx + 3] = 255;

      // Roughness: glossy curved tow peaks & filament ridges vs slightly rougher inter-tow crevices
      const roughByte = clampByte(142 - cell.crownHeight * 76 - (cell.filamentRidge - 0.5) * 14);
      rD[idx] = roughByte;
      rD[idx + 1] = roughByte;
      rD[idx + 2] = roughByte;
      rD[idx + 3] = 255;

      // Orthogonal Three.js anisotropyMap (R = cos(theta)*0.5+0.5, G = sin(theta)*0.5+0.5, B = strength)
      const anSample = computeTwillAnisotropySample(cell.isWarp, cell.crownHeight);
      anD[idx] = anSample.r;
      anD[idx + 1] = anSample.g;
      anD[idx + 2] = anSample.b;
      anD[idx + 3] = 255;

      // Automotive clearcoat lacquer heightfield: subtle 14% resin print-through + seamless multi-harmonic micro orange-peel
      const peelA =
        Math.sin(uRad * 3.0 + Math.cos(vRad * 2.0) * 1.2) * Math.cos(vRad * 3.0 - Math.sin(uRad * 2.0));
      const peelB =
        Math.sin(uRad * 7.0 + vRad * 5.0) * 0.5 + Math.cos(uRad * 6.0 - vRad * 8.0) * 0.5;
      const ccHt = clampByte(128 + (cell.crownHeight - 0.5) * 26 + peelA * 20 + peelB * 11);
      ccD[idx] = ccHt;
      ccD[idx + 1] = ccHt;
      ccD[idx + 2] = ccHt;
      ccD[idx + 3] = 255;
    }
  }

  cfAlbCtx.putImageData(cfAlbImg, 0, 0);
  cfHtCtx.putImageData(cfHtImg, 0, 0);
  cfRgCtx.putImageData(cfRgImg, 0, 0);
  cfAnisoCtx.putImageData(cfAnisoImg, 0, 0);
  cfCcHtCtx.putImageData(cfCcHtImg, 0, 0);

  const carbonWeaveAlbedo = track(finalizeTexture(cfAlbC, aniso, true, 3, 3));
  const carbonWeaveNormal = track(
    finalizeTexture(heightCanvasToNormalCanvas(cfHtC, 3.4), aniso, false, 3, 3),
  );
  const carbonWeaveRoughness = track(finalizeTexture(cfRgC, aniso, false, 3, 3));
  const carbonAnisotropyMap = track(finalizeTexture(cfAnisoC, aniso, false, 3, 3));
  const carbonClearcoatNormal = track(
    finalizeTexture(heightCanvasToNormalCanvas(cfCcHtC, 1.85), aniso, false, 3, 3),
  );

  // 26a. Cockpit 12-inch Digital Instrument Cluster Display (512x192)
  const [gcC, gcCtx] = makeCanvas(512, 192);
  const gcBg = gcCtx.createLinearGradient(0, 0, 0, 192);
  gcBg.addColorStop(0, '#070c16');
  gcBg.addColorStop(1, '#0c1626');
  gcCtx.fillStyle = gcBg;
  gcCtx.fillRect(0, 0, 512, 192);
  // Subtle horizon grid lines
  gcCtx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  gcCtx.lineWidth = 1;
  for (let y = 32; y < 192; y += 32) {
    gcCtx.beginPath();
    gcCtx.moveTo(0, y);
    gcCtx.lineTo(512, y);
    gcCtx.stroke();
  }
  // Left RPM Tachometer & Right Speedometer glowing cyan/amber arcs
  for (const [cx, label, val, unit, col] of [
    [104, 'RPM x1000', '2.4', 'ECO BOOST', '#38bdf8'],
    [408, 'MPH', '0', 'PARK · QC', '#f59e0b'],
  ] as const) {
    gcCtx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    gcCtx.lineWidth = 10;
    gcCtx.beginPath();
    gcCtx.arc(cx, 102, 66, Math.PI * 0.78, Math.PI * 2.22);
    gcCtx.stroke();

    gcCtx.strokeStyle = col;
    gcCtx.lineWidth = 10;
    gcCtx.beginPath();
    gcCtx.arc(cx, 102, 66, Math.PI * 0.78, Math.PI * 1.56);
    gcCtx.stroke();

    gcCtx.fillStyle = '#f8fafc';
    gcCtx.font = '800 34px "Outfit", sans-serif';
    gcCtx.textAlign = 'center';
    gcCtx.textBaseline = 'middle';
    gcCtx.fillText(val, cx, 96);
    gcCtx.fillStyle = '#94a3b8';
    gcCtx.font = '700 11px "IBM Plex Mono", monospace';
    gcCtx.fillText(label, cx, 124);
    gcCtx.fillStyle = col;
    gcCtx.font = '700 10px "IBM Plex Mono", monospace';
    gcCtx.fillText(unit, cx, 144);
  }
  // Center telemetry card
  gcCtx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  gcCtx.fillRect(194, 34, 124, 124);
  gcCtx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  gcCtx.lineWidth = 2;
  gcCtx.strokeRect(194, 34, 124, 124);
  gcCtx.fillStyle = '#38bdf8';
  gcCtx.font = '700 11px "IBM Plex Mono", monospace';
  gcCtx.fillText('F-150 · ROUGE', 256, 56);
  gcCtx.fillStyle = '#22c55e';
  gcCtx.font = '800 16px "Outfit", sans-serif';
  gcCtx.fillText('TRIM SPEC OK', 256, 90);
  gcCtx.fillStyle = '#cbd5e1';
  gcCtx.font = '600 11px "IBM Plex Mono", monospace';
  gcCtx.fillText('4X4 · SPORT', 256, 122);
  gcCtx.fillText('ODO 00001 MI', 256, 142);
  const cockpitGaugeClusterMap = track(finalizeTexture(gcC, aniso, true));
  cockpitGaugeClusterMap.wrapS = THREE.ClampToEdgeWrapping;
  cockpitGaugeClusterMap.wrapT = THREE.ClampToEdgeWrapping;

  // 26b. Cockpit 12-inch Center Stack SYNC 4 Infotainment Screen (512x320)
  const [syC, syCtx] = makeCanvas(512, 320);
  syCtx.fillStyle = '#09111e';
  syCtx.fillRect(0, 0, 512, 320);
  // Top status bar
  syCtx.fillStyle = '#111c2e';
  syCtx.fillRect(0, 0, 512, 38);
  syCtx.fillStyle = '#e2e8f0';
  syCtx.font = '700 14px "IBM Plex Mono", monospace';
  syCtx.textAlign = 'left';
  syCtx.textBaseline = 'middle';
  syCtx.fillText('SYNC 4 · DEARBORN TRIM BENCH', 16, 19);
  syCtx.fillStyle = '#38bdf8';
  syCtx.textAlign = 'right';
  syCtx.fillText('71°F · 5G', 496, 19);
  // Left stylized Rouge map card
  syCtx.fillStyle = '#0e1b2c';
  syCtx.fillRect(16, 52, 296, 206);
  syCtx.strokeStyle = '#1e3a5f';
  syCtx.lineWidth = 2;
  syCtx.strokeRect(16, 52, 296, 206);
  syCtx.strokeStyle = '#2563eb';
  syCtx.lineWidth = 5;
  syCtx.beginPath();
  syCtx.moveTo(34, 224);
  syCtx.lineTo(132, 166);
  syCtx.lineTo(208, 128);
  syCtx.lineTo(290, 74);
  syCtx.stroke();
  syCtx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  syCtx.lineWidth = 2;
  for (let gx = 64; gx < 300; gx += 46) {
    syCtx.beginPath();
    syCtx.moveTo(gx, 56);
    syCtx.lineTo(gx, 254);
    syCtx.stroke();
  }
  syCtx.fillStyle = '#38bdf8';
  syCtx.beginPath();
  syCtx.arc(166, 148, 9, 0, Math.PI * 2);
  syCtx.fill();
  syCtx.fillStyle = '#f8fafc';
  syCtx.font = '700 12px "IBM Plex Mono", monospace';
  syCtx.textAlign = 'left';
  syCtx.fillText('3001 MILLER RD · DEARBORN', 28, 240);
  // Right media & drive telemetry cards
  syCtx.fillStyle = '#132238';
  syCtx.fillRect(326, 52, 170, 96);
  syCtx.fillRect(326, 160, 170, 98);
  syCtx.fillStyle = '#f59e0b';
  syCtx.font = '800 13px "Outfit", sans-serif';
  syCtx.fillText('CARBON TRIM PKG', 340, 78);
  syCtx.fillStyle = '#cbd5e1';
  syCtx.font = '600 11px "IBM Plex Mono", monospace';
  syCtx.fillText('2X2 TWILL · GLOSS', 340, 102);
  syCtx.fillText('QA AUDIT: PASS', 340, 126);
  syCtx.fillStyle = '#38bdf8';
  syCtx.font = '800 13px "Outfit", sans-serif';
  syCtx.fillText('CLIMATE · DUAL', 340, 186);
  syCtx.fillStyle = '#f8fafc';
  syCtx.font = '800 24px "Outfit", sans-serif';
  syCtx.fillText('70°  |  72°', 340, 224);
  // Bottom soft-key dock
  syCtx.fillStyle = '#0f172a';
  syCtx.fillRect(0, 274, 512, 46);
  syCtx.fillStyle = '#94a3b8';
  syCtx.font = '700 12px "IBM Plex Mono", monospace';
  syCtx.textAlign = 'center';
  for (const [idx, lbl] of ['NAV', 'AUDIO', 'DRIVE', 'TRIM', 'CAM'].entries()) {
    syCtx.fillStyle = idx === 3 ? '#38bdf8' : '#94a3b8';
    syCtx.fillText(lbl, 52 + idx * 102, 297);
  }
  const cockpitSyncScreenMap = track(finalizeTexture(syC, aniso, true));
  cockpitSyncScreenMap.wrapS = THREE.ClampToEdgeWrapping;
  cockpitSyncScreenMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 27. EXTERIOR CAMPUS LANDSCAPING, FLAGS, LOGISTICS TRAILERS & VAPOR TEXTURES
  // =========================================================================

  // 27a. Natural Seamless Michigan Campus Lawn Turf (512x512 Albedo + Normal with toroidal organic variation)
  const [lnC, lnCtx] = makeCanvas(512, 512);
  const [lnHtC, lnHt] = makeCanvas(512, 512);
  lnCtx.fillStyle = '#3b5732';
  lnCtx.fillRect(0, 0, 512, 512);
  lnHt.fillStyle = 'rgb(128,128,128)';
  lnHt.fillRect(0, 0, 512, 512);
  const randLn = mulberry32(300190);
  // Seamless wrapped organic turf/moss/sunlit patches (drawn across 3x3 wrap offsets to eliminate tile seams)
  for (let p = 0; p < 72; p++) {
    const px = randLn() * 512;
    const py = randLn() * 512;
    const pr = 26 + randLn() * 78;
    const pick = randLn();
    const col =
      pick > 0.62
        ? 'rgba(82,114,56,0.16)'
        : pick > 0.28
          ? 'rgba(42,66,34,0.18)'
          : 'rgba(98,104,54,0.11)';
    for (const ox of [-512, 0, 512]) {
      for (const oy of [-512, 0, 512]) {
        const cx = px + ox;
        const cy = py + oy;
        if (cx + pr < 0 || cx - pr > 512 || cy + pr < 0 || cy - pr > 512) continue;
        const g = lnCtx.createRadialGradient(cx, cy, 3, cx, cy, pr);
        g.addColorStop(0, col);
        g.addColorStop(1, 'rgba(42,64,34,0)');
        lnCtx.fillStyle = g;
        lnCtx.beginPath();
        lnCtx.arc(cx, cy, pr, 0, Math.PI * 2);
        lnCtx.fill();
      }
    }
  }
  // Fine organic grass blade clusters & normal micro-relief
  for (let i = 0; i < 18000; i++) {
    const x = randLn() * 512;
    const y = randLn() * 512;
    const r = randLn();
    lnCtx.fillStyle =
      r < 0.34
        ? 'rgba(32,54,26,0.42)'
        : r < 0.74
          ? 'rgba(72,106,52,0.40)'
          : r < 0.96
            ? 'rgba(108,128,68,0.32)'
            : 'rgba(136,144,88,0.28)';
    lnCtx.fillRect(x, y, 1.4 + randLn() * 2.2, 2 + randLn() * 3.8);
    const hv = clampByte(96 + randLn() * 84);
    lnHt.fillStyle = `rgb(${hv},${hv},${hv})`;
    lnHt.fillRect(x, y, 2, 3);
  }
  const campusLawnAlbedo = track(finalizeTexture(lnC, aniso, true, 16, 16));
  const campusLawnNormal = track(finalizeTexture(heightCanvasToNormalCanvas(lnHtC, 2.0), aniso, false, 16, 16));

  // 27b. Michigan Oak / Maple Fissured Tree Bark (256x256 Albedo + Normal)
  const [bkC, bkCtx] = makeCanvas(256, 256);
  const [bkHtC, bkHt] = makeCanvas(256, 256);
  bkCtx.fillStyle = '#3f352c';
  bkCtx.fillRect(0, 0, 256, 256);
  bkHt.fillStyle = 'rgb(128,128,128)';
  bkHt.fillRect(0, 0, 256, 256);
  const randBk = mulberry32(300191);
  for (let i = 0; i < 420; i++) {
    const bx = randBk() * 256;
    const by = randBk() * 256;
    const bw = 2 + randBk() * 6;
    const bh = 22 + randBk() * 72;
    const dark = randBk() > 0.45;
    bkCtx.fillStyle = dark ? 'rgba(28,22,18,0.62)' : 'rgba(92,80,66,0.44)';
    bkCtx.fillRect(bx, by, bw, bh);
    const hv = dark ? 52 : 194;
    bkHt.fillStyle = `rgba(${hv},${hv},${hv},0.65)`;
    bkHt.fillRect(bx, by, bw, bh);
  }
  const treeBarkAlbedo = track(finalizeTexture(bkC, aniso, true, 2, 3));
  const treeBarkNormal = track(finalizeTexture(heightCanvasToNormalCanvas(bkHtC, 3.4), aniso, false, 2, 3));

  // 27b2. Layered Michigan Canopy Leaf-Cluster Albedo + Normal (high-key neutral for per-instance green tinting)
  const [lfC, lfCtx] = makeCanvas(256, 256);
  const [lfHtC, lfHt] = makeCanvas(256, 256);
  lfCtx.fillStyle = '#5a6354';
  lfCtx.fillRect(0, 0, 256, 256);
  lfHt.fillStyle = 'rgb(70,70,70)';
  lfHt.fillRect(0, 0, 256, 256);
  const randLf = mulberry32(300199);
  for (let i = 0; i < 1600; i++) {
    const lx = randLf() * 256;
    const ly = randLf() * 256;
    const rx = 4 + randLf() * 8.5;
    const ry = 2.5 + randLf() * 5.0;
    const ang = randLf() * Math.PI * 2;
    const depth = i / 1600;
    const luma = clampByte(72 + depth * 158 + (randLf() - 0.5) * 32);
    const warmR = clampByte(luma * 0.98);
    const leafG = clampByte(Math.min(255, luma * 1.06));
    const leafB = clampByte(luma * 0.88);
    for (const ox of [-256, 0, 256]) {
      for (const oy of [-256, 0, 256]) {
        const px = lx + ox;
        const py = ly + oy;
        if (px < -14 || px > 270 || py < -14 || py > 270) continue;
        lfCtx.save();
        lfCtx.translate(px, py);
        lfCtx.rotate(ang);
        lfCtx.fillStyle = `rgba(${warmR},${leafG},${leafB},0.88)`;
        lfCtx.beginPath();
        lfCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        lfCtx.fill();
        lfCtx.restore();

        lfHt.save();
        lfHt.translate(px, py);
        lfHt.rotate(ang);
        const hv = clampByte(90 + depth * 155);
        lfHt.fillStyle = `rgb(${hv},${hv},${hv})`;
        lfHt.beginPath();
        lfHt.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        lfHt.fill();
        lfHt.restore();
      }
    }
  }
  const treeFoliageAlbedo = track(finalizeTexture(lfC, aniso, true, 3, 3));
  const treeFoliageNormal = track(finalizeTexture(heightCanvasToNormalCanvas(lfHtC, 3.6), aniso, false, 3, 3));

  // 27c. Crushed Limestone Railroad Ballast & Substation Aggregate Gravel (256x256 Albedo + Normal)
  const [gvC, gvCtx] = makeCanvas(256, 256);
  const [gvHtC, gvHt] = makeCanvas(256, 256);
  gvCtx.fillStyle = '#5e5d58';
  gvCtx.fillRect(0, 0, 256, 256);
  gvHt.fillStyle = 'rgb(118,118,118)';
  gvHt.fillRect(0, 0, 256, 256);
  const randGv = mulberry32(300192);
  for (let i = 0; i < 3600; i++) {
    const gx = randGv() * 256;
    const gy = randGv() * 256;
    const gs = 2 + randGv() * 5.5;
    const tone = clampByte(72 + randGv() * 98);
    const warm = clampByte(tone - 3 + randGv() * 6);
    gvCtx.fillStyle = `rgb(${tone},${warm},${clampByte(tone - 6)})`;
    gvCtx.fillRect(gx, gy, gs, gs * (0.7 + randGv() * 0.5));
    const hv = clampByte(60 + randGv() * 165);
    gvHt.fillStyle = `rgb(${hv},${hv},${hv})`;
    gvHt.fillRect(gx, gy, gs, gs);
  }
  const gravelBallastAlbedo = track(finalizeTexture(gvC, aniso, true, 6, 24));
  const gravelBallastNormal = track(finalizeTexture(heightCanvasToNormalCanvas(gvHtC, 3.2), aniso, false, 6, 24));

  // 27d. Triple Entrance Plaza Flags (US Flag, Michigan State Navy Flag, Ford Rouge Blue Banner)
  const [fuC, fuCtx] = makeCanvas(256, 160);
  for (let s = 0; s < 13; s++) {
    fuCtx.fillStyle = s % 2 === 0 ? '#b91c1c' : '#f1f5f9';
    fuCtx.fillRect(0, (s * 160) / 13, 256, 160 / 13 + 1);
  }
  fuCtx.fillStyle = '#1e3a6e';
  fuCtx.fillRect(0, 0, 108, (7 * 160) / 13);
  fuCtx.fillStyle = '#f8fafc';
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 6; c++) {
      fuCtx.beginPath();
      fuCtx.arc(10 + c * 17.5 + (r % 2) * 5, 10 + r * 16.5, 2.2, 0, Math.PI * 2);
      fuCtx.fill();
    }
  }
  const flagUsMap = track(finalizeTexture(fuC, aniso, true));
  flagUsMap.wrapS = THREE.ClampToEdgeWrapping;
  flagUsMap.wrapT = THREE.ClampToEdgeWrapping;

  const [fmC, fmCtx] = makeCanvas(256, 160);
  fmCtx.fillStyle = '#142c5c';
  fmCtx.fillRect(0, 0, 256, 160);
  // Stylized Michigan coat-of-arms shield & golden crest emblem
  fmCtx.strokeStyle = '#d4a644';
  fmCtx.lineWidth = 4;
  fmCtx.beginPath();
  fmCtx.arc(128, 80, 40, 0, Math.PI * 2);
  fmCtx.stroke();
  fmCtx.fillStyle = '#24528a';
  fmCtx.beginPath();
  fmCtx.arc(128, 80, 34, 0, Math.PI * 2);
  fmCtx.fill();
  fmCtx.fillStyle = '#e5b84b';
  fmCtx.fillRect(108, 72, 40, 18);
  fmCtx.fillStyle = '#f8fafc';
  fmCtx.font = '800 13px "Outfit", sans-serif';
  fmCtx.textAlign = 'center';
  fmCtx.textBaseline = 'middle';
  fmCtx.fillText('TUEBOR', 128, 81);
  const flagMichiganMap = track(finalizeTexture(fmC, aniso, true));
  flagMichiganMap.wrapS = THREE.ClampToEdgeWrapping;
  flagMichiganMap.wrapT = THREE.ClampToEdgeWrapping;

  const [ffC, ffCtx] = makeCanvas(256, 160);
  ffCtx.fillStyle = '#0f3c78';
  ffCtx.fillRect(0, 0, 256, 160);
  ffCtx.strokeStyle = '#e2e8f0';
  ffCtx.lineWidth = 4;
  ffCtx.beginPath();
  ffCtx.ellipse(128, 80, 74, 34, 0, 0, Math.PI * 2);
  ffCtx.stroke();
  ffCtx.fillStyle = '#ffffff';
  ffCtx.font = 'italic 800 32px Georgia, serif';
  ffCtx.textAlign = 'center';
  ffCtx.textBaseline = 'middle';
  ffCtx.fillText('Ford', 128, 80);
  const flagFordMap = track(finalizeTexture(ffC, aniso, true));
  flagFordMap.wrapS = THREE.ClampToEdgeWrapping;
  flagFordMap.wrapT = THREE.ClampToEdgeWrapping;

  // 27e. 53ft Freight Trailer Side Livery ("FORD ROUGE LOGISTICS · DEARBORN ASSEMBLY")
  const [trC, trCtx] = makeCanvas(512, 192);
  trCtx.fillStyle = '#e4e8ee';
  trCtx.fillRect(0, 0, 512, 192);
  // Vertical aluminum trailer panel rivet ribs
  for (let x = 0; x < 512; x += 24) {
    trCtx.fillStyle = 'rgba(71,85,105,0.16)';
    trCtx.fillRect(x, 0, 2, 192);
    trCtx.fillStyle = 'rgba(255,255,255,0.35)';
    trCtx.fillRect(x + 2, 0, 1, 192);
  }
  // Royal Ford Blue horizontal livery band
  trCtx.fillStyle = '#113a73';
  trCtx.fillRect(0, 44, 512, 76);
  trCtx.fillStyle = '#38bdf8';
  trCtx.fillRect(0, 120, 512, 6);
  // Ford oval badge & bold Dearborn Logistics typography
  trCtx.strokeStyle = '#f8fafc';
  trCtx.lineWidth = 3;
  trCtx.beginPath();
  trCtx.ellipse(72, 82, 44, 22, 0, 0, Math.PI * 2);
  trCtx.stroke();
  trCtx.fillStyle = '#ffffff';
  trCtx.font = 'italic 800 24px Georgia, serif';
  trCtx.textAlign = 'center';
  trCtx.textBaseline = 'middle';
  trCtx.fillText('Ford', 72, 82);
  trCtx.textAlign = 'left';
  trCtx.font = '800 28px "Outfit", sans-serif';
  trCtx.fillText('ROUGE LOGISTICS', 136, 74);
  trCtx.fillStyle = '#cbd5e1';
  trCtx.font = '700 14px "IBM Plex Mono", monospace';
  trCtx.fillText('DEARBORN TRUCK PLANT · FLEET 3001', 136, 102);
  // DOT red/white reflective conspicuity safety stripe along bottom sill
  for (let x = 0; x < 512; x += 32) {
    trCtx.fillStyle = (x / 32) % 2 === 0 ? '#dc2626' : '#f8fafc';
    trCtx.fillRect(x, 174, 32, 10);
  }
  const trailerLogisticsSideMap = track(finalizeTexture(trC, aniso, true));
  trailerLogisticsSideMap.wrapS = THREE.ClampToEdgeWrapping;
  trailerLogisticsSideMap.wrapT = THREE.ClampToEdgeWrapping;

  // 27f. Miller Rd Security Gatehouse Illuminated Header Sign (512x128)
  const [ghC, ghCtx] = makeCanvas(512, 128);
  ghCtx.fillStyle = '#0d1f3c';
  ghCtx.fillRect(0, 0, 512, 128);
  ghCtx.strokeStyle = '#d97706';
  ghCtx.lineWidth = 6;
  ghCtx.strokeRect(6, 6, 500, 116);
  ghCtx.fillStyle = '#f8fafc';
  ghCtx.font = '800 32px "Outfit", sans-serif';
  ghCtx.textAlign = 'center';
  ghCtx.textBaseline = 'middle';
  ghCtx.fillText('FORD ROUGE · GATE 04', 256, 48);
  ghCtx.fillStyle = '#fbbf24';
  ghCtx.font = '700 18px "IBM Plex Mono", monospace';
  ghCtx.fillText('SHIPPING · RECEIVING · SECURITY CHECK', 256, 88);
  const gatehouseSignMap = track(finalizeTexture(ghC, aniso, true));
  gatehouseSignMap.wrapS = THREE.ClampToEdgeWrapping;
  gatehouseSignMap.wrapT = THREE.ClampToEdgeWrapping;

  // 27g. Multi-Lobed Wispy Atmospheric Vapor Plume Sprite Texture (128x128)
  const [steamC, steamCtx] = makeCanvas(128, 128);
  steamCtx.clearRect(0, 0, 128, 128);
  const steamLobes: Array<[number, number, number, number]> = [
    [64, 64, 52, 0.42],
    [48, 58, 38, 0.34],
    [80, 60, 36, 0.32],
    [60, 46, 34, 0.28],
    [70, 78, 34, 0.24],
    [42, 72, 28, 0.2],
  ];
  for (const [cx, cy, rad, alpha] of steamLobes) {
    const g = steamCtx.createRadialGradient(cx, cy, 2, cx, cy, rad);
    g.addColorStop(0.0, `rgba(246, 249, 253, ${alpha})`);
    g.addColorStop(0.45, `rgba(232, 238, 246, ${(alpha * 0.52).toFixed(3)})`);
    g.addColorStop(1.0, 'rgba(220, 228, 240, 0.0)');
    steamCtx.fillStyle = g;
    steamCtx.fillRect(0, 0, 128, 128);
  }
  const steamPlumeMap = track(finalizeTexture(steamC, aniso, true));
  steamPlumeMap.wrapS = THREE.ClampToEdgeWrapping;
  steamPlumeMap.wrapT = THREE.ClampToEdgeWrapping;

  // 27h. Poured Exterior Michigan Concrete Apron Slabs with Saw-Cut Expansion Joints (512x512 Albedo + Normal)
  const [caC, caCtx] = makeCanvas(512, 512);
  const [caHtC, caHt] = makeCanvas(512, 512);
  caCtx.fillStyle = '#a2a7ad';
  caCtx.fillRect(0, 0, 512, 512);
  caHt.fillStyle = 'rgb(142,142,142)';
  caHt.fillRect(0, 0, 512, 512);
  const randCa = mulberry32(300194);
  // Subtle per-slab pour tone variation across 4x4 concrete panels
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const shade = clampByte(156 + (randCa() - 0.5) * 16);
      caCtx.fillStyle = `rgb(${shade},${clampByte(shade + 1)},${clampByte(shade + 3)})`;
      caCtx.fillRect(c * 128, r * 128, 128, 128);
    }
  }
  // Fine brushed concrete broom grain & mineral aggregate speckles
  for (let i = 0; i < 6500; i++) {
    const x = randCa() * 512;
    const y = randCa() * 512;
    const tone = randCa() > 0.5 ? 'rgba(235,238,242,0.22)' : 'rgba(78,84,92,0.18)';
    caCtx.fillStyle = tone;
    caCtx.fillRect(x, y, 2 + randCa() * 4, 1.5);
    const hv = clampByte(126 + (randCa() - 0.5) * 44);
    caHt.fillStyle = `rgb(${hv},${hv},${hv})`;
    caHt.fillRect(x, y, 3, 2);
  }
  // Subtle industrial rainwater & tire dust mottling
  for (let p = 0; p < 28; p++) {
    const px = randCa() * 512;
    const py = randCa() * 512;
    const pr = 18 + randCa() * 48;
    const g = caCtx.createRadialGradient(px, py, 2, px, py, pr);
    g.addColorStop(0, 'rgba(72,76,82,0.14)');
    g.addColorStop(1, 'rgba(72,76,82,0)');
    caCtx.fillStyle = g;
    caCtx.beginPath();
    caCtx.arc(px, py, pr, 0, Math.PI * 2);
    caCtx.fill();
  }
  // Crisp saw-cut control / expansion joints every 128px
  for (let j = 0; j < 512; j += 128) {
    caCtx.fillStyle = 'rgba(54,58,64,0.68)';
    caCtx.fillRect(j, 0, 3, 512);
    caCtx.fillRect(0, j, 512, 3);
    caCtx.fillStyle = 'rgba(236,240,244,0.38)';
    caCtx.fillRect(j + 3, 0, 2, 512);
    caCtx.fillRect(0, j + 3, 512, 2);

    caHt.fillStyle = 'rgb(34,34,34)';
    caHt.fillRect(j, 0, 4, 512);
    caHt.fillRect(0, j, 512, 4);
  }
  const concreteApronAlbedo = track(finalizeTexture(caC, aniso, true, 6, 12));
  const concreteApronNormal = track(finalizeTexture(heightCanvasToNormalCanvas(caHtC, 2.8), aniso, false, 6, 12));

  // 27i. Monocrystalline Rooftop Photovoltaic Solar Panel Array (256x256 Albedo + Normal)
  const [pvC, pvCtx] = makeCanvas(256, 256);
  const [pvHtC, pvHt] = makeCanvas(256, 256);
  pvCtx.fillStyle = '#0f2342';
  pvCtx.fillRect(0, 0, 256, 256);
  pvHt.fillStyle = 'rgb(138,138,138)';
  pvHt.fillRect(0, 0, 256, 256);
  // Individual silicon wafer cells (4x8 grid per module tile) with diagonal shimmer + silver busbars
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 4; c++) {
      const x0 = c * 64;
      const y0 = r * 32;
      const grad = pvCtx.createLinearGradient(x0, y0, x0 + 64, y0 + 32);
      grad.addColorStop(0, '#122b52');
      grad.addColorStop(0.5, '#19396b');
      grad.addColorStop(1, '#0d203d');
      pvCtx.fillStyle = grad;
      pvCtx.fillRect(x0 + 2, y0 + 2, 60, 28);
      // Thin metallic collector busbars
      pvCtx.fillStyle = 'rgba(186, 208, 232, 0.32)';
      pvCtx.fillRect(x0 + 21, y0 + 2, 1, 28);
      pvCtx.fillRect(x0 + 42, y0 + 2, 1, 28);
      // Cell seam gap
      pvHt.fillStyle = 'rgb(74,74,74)';
      pvHt.strokeStyle = 'rgb(74,74,74)';
      pvHt.lineWidth = 2;
      pvHt.strokeRect(x0 + 1, y0 + 1, 62, 30);
    }
  }
  // Anodized silver aluminum outer module frame
  pvCtx.strokeStyle = '#9aa6b4';
  pvCtx.lineWidth = 5;
  pvCtx.strokeRect(2.5, 2.5, 251, 251);
  pvHt.strokeStyle = 'rgb(218,218,218)';
  pvHt.lineWidth = 5;
  pvHt.strokeRect(2.5, 2.5, 251, 251);
  const solarPanelAlbedo = track(finalizeTexture(pvC, aniso, true, 4, 2));
  const solarPanelNormal = track(finalizeTexture(heightCanvasToNormalCanvas(pvHtC, 2.4), aniso, false, 4, 2));

  // 27j. Michigan DOT Reflective Overhead Miller Rd Wayfinding Gantry Sign (512x192)
  const [wfC, wfCtx] = makeCanvas(512, 192);
  wfCtx.fillStyle = '#0d5438';
  wfCtx.fillRect(0, 0, 512, 192);
  wfCtx.strokeStyle = '#f8fafc';
  wfCtx.lineWidth = 7;
  wfCtx.strokeRect(10, 10, 492, 172);
  wfCtx.fillStyle = '#ffffff';
  wfCtx.font = '800 30px "Outfit", sans-serif';
  wfCtx.textAlign = 'center';
  wfCtx.textBaseline = 'middle';
  wfCtx.fillText('MILLER RD · ROUGE COMPLEX', 256, 56);
  wfCtx.fillStyle = '#fbbf24';
  wfCtx.fillRect(28, 92, 456, 4);
  wfCtx.fillStyle = '#f8fafc';
  wfCtx.font = '700 22px "IBM Plex Mono", monospace';
  wfCtx.fillText('← GATE 04 SHIPPING   |   PLANT VISITOR →', 256, 134);
  const millerWayfindingSignMap = track(finalizeTexture(wfC, aniso, true));
  millerWayfindingSignMap.wrapS = THREE.ClampToEdgeWrapping;
  millerWayfindingSignMap.wrapT = THREE.ClampToEdgeWrapping;

  // 27k. Soft Warm Radial Streetlamp & High-Mast Night Illumination Ground Spill Pool (128x128)
  const [lpC, lpCtx] = makeCanvas(128, 128);
  lpCtx.clearRect(0, 0, 128, 128);
  const lpGrad = lpCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
  lpGrad.addColorStop(0.0, 'rgba(255, 224, 168, 0.92)');
  lpGrad.addColorStop(0.32, 'rgba(255, 202, 132, 0.48)');
  lpGrad.addColorStop(0.68, 'rgba(245, 176, 98, 0.14)');
  lpGrad.addColorStop(1.0, 'rgba(245, 176, 98, 0.0)');
  lpCtx.fillStyle = lpGrad;
  lpCtx.fillRect(0, 0, 128, 128);
  const streetLightPoolMap = track(finalizeTexture(lpC, aniso, true));
  streetLightPoolMap.wrapS = THREE.ClampToEdgeWrapping;
  streetLightPoolMap.wrapT = THREE.ClampToEdgeWrapping;

  // 27l. Weathered White Painted Highway Directional Lane Arrow (256x256 Transparent)
  const [arC, arCtx] = makeCanvas(256, 256);
  arCtx.clearRect(0, 0, 256, 256);
  arCtx.fillStyle = 'rgba(232, 236, 240, 0.84)';
  arCtx.beginPath();
  // Arrow pointing toward +X (right on texture)
  arCtx.moveTo(28, 108);
  arCtx.lineTo(154, 108);
  arCtx.lineTo(154, 68);
  arCtx.lineTo(234, 128);
  arCtx.lineTo(154, 188);
  arCtx.lineTo(154, 148);
  arCtx.lineTo(28, 148);
  arCtx.closePath();
  arCtx.fill();
  // Authentic weathered tire-scuff speckles knocking tiny holes in road paint
  const randAr = mulberry32(300196);
  arCtx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 650; i++) {
    arCtx.fillStyle = `rgba(0,0,0,${0.15 + randAr() * 0.45})`;
    arCtx.fillRect(randAr() * 256, randAr() * 256, 2 + randAr() * 5, 1 + randAr() * 3);
  }
  arCtx.globalCompositeOperation = 'source-over';
  const roadMarkingArrowMap = track(finalizeTexture(arC, aniso, true));
  roadMarkingArrowMap.wrapS = THREE.ClampToEdgeWrapping;
  roadMarkingArrowMap.wrapT = THREE.ClampToEdgeWrapping;

  // 27m. Soft Fan-Shaped Automotive Headlight Beam Ground Projection (128x256)
  const [hbC, hbCtx] = makeCanvas(128, 256);
  hbCtx.clearRect(0, 0, 128, 256);
  const hbGrad = hbCtx.createRadialGradient(64, 242, 4, 64, 150, 155);
  hbGrad.addColorStop(0.0, 'rgba(244, 248, 255, 0.92)');
  hbGrad.addColorStop(0.28, 'rgba(224, 238, 255, 0.46)');
  hbGrad.addColorStop(0.68, 'rgba(204, 224, 252, 0.12)');
  hbGrad.addColorStop(1.0, 'rgba(186, 212, 248, 0.0)');
  hbCtx.save();
  hbCtx.beginPath();
  hbCtx.moveTo(52, 252);
  hbCtx.lineTo(76, 252);
  hbCtx.lineTo(126, 12);
  hbCtx.lineTo(2, 12);
  hbCtx.closePath();
  hbCtx.clip();
  hbCtx.fillStyle = hbGrad;
  hbCtx.fillRect(0, 0, 128, 256);
  hbCtx.restore();
  const headlightBeamMap = track(finalizeTexture(hbC, aniso, true));
  headlightBeamMap.wrapS = THREE.ClampToEdgeWrapping;
  headlightBeamMap.wrapT = THREE.ClampToEdgeWrapping;

  // 27n. Seamless 360° Distant Michigan Forest & Rouge Horizon Treeline Silhouette (1024x192)
  const [tlC, tlCtx] = makeCanvas(1024, 192);
  tlCtx.clearRect(0, 0, 1024, 192);
  const randTl = mulberry32(300197);
  // Continuous low rolling woodland base so zero bare horizon gaps ever peek through
  tlCtx.fillStyle = 'rgb(44,60,44)';
  tlCtx.fillRect(0, 146, 1024, 46);
  // Far misty background ridge of rounded Michigan oak, maple & cottonwood crowns
  for (let i = 0; i < 240; i++) {
    const cx = randTl() * 1024;
    const crownR = 12 + randTl() * 18;
    const topY = 74 + Math.sin((cx / 1024) * Math.PI * 6) * 14 + randTl() * 44;
    const gCol = clampByte(70 + randTl() * 22);
    tlCtx.fillStyle = `rgb(${clampByte(gCol * 0.78)},${gCol},${clampByte(gCol * 0.73)})`;
    for (const ox of [-1024, 0, 1024]) {
      const px = cx + ox;
      if (px < -40 || px > 1064) continue;
      // Organic 3-lobe rounded hardwood crown cluster
      tlCtx.beginPath();
      tlCtx.arc(px, topY + crownR * 0.7, crownR * 0.88, 0, Math.PI * 2);
      tlCtx.arc(px - crownR * 0.58, topY + crownR * 1.02, crownR * 0.68, 0, Math.PI * 2);
      tlCtx.arc(px + crownR * 0.56, topY + crownR * 0.98, crownR * 0.66, 0, Math.PI * 2);
      tlCtx.fill();
      tlCtx.fillRect(px - crownR * 1.05, topY + crownR * 1.05, crownR * 2.1, 192 - (topY + crownR * 1.05));
    }
  }
  // Darker foreground deciduous foliage & soft conifer accents for layered woodland depth
  for (let i = 0; i < 210; i++) {
    const cx = randTl() * 1024;
    const crownR = 10 + randTl() * 15;
    const topY = 98 + Math.cos((cx / 1024) * Math.PI * 8) * 10 + randTl() * 38;
    const gCol = clampByte(48 + randTl() * 18);
    tlCtx.fillStyle = `rgb(${clampByte(gCol * 0.76)},${gCol},${clampByte(gCol * 0.68)})`;
    for (const ox of [-1024, 0, 1024]) {
      const px = cx + ox;
      if (px < -36 || px > 1060) continue;
      tlCtx.beginPath();
      tlCtx.arc(px, topY + crownR * 0.68, crownR * 0.84, 0, Math.PI * 2);
      tlCtx.arc(px - crownR * 0.52, topY + crownR * 0.96, crownR * 0.62, 0, Math.PI * 2);
      tlCtx.arc(px + crownR * 0.5, topY + crownR * 0.94, crownR * 0.6, 0, Math.PI * 2);
      tlCtx.fill();
      tlCtx.fillRect(px - crownR * 0.95, topY + crownR * 0.95, crownR * 1.9, 192 - (topY + crownR * 0.95));
    }
  }
  const horizonTreelineMap = track(finalizeTexture(tlC, aniso, true, 6, 1));
  horizonTreelineMap.wrapT = THREE.ClampToEdgeWrapping;

  // 34. Photorealistic Automotive Ford Blue Oval Emblem Texture (512x256, metallic enamel + concentric chrome rings + Ford script)
  const [ovC, ovCtx] = makeCanvas(512, 256);
  ovCtx.fillStyle = '#072a66';
  ovCtx.fillRect(0, 0, 512, 256);
  // Deep royal Ford blue metallic dome gradient
  const ovGrad = ovCtx.createRadialGradient(256, 98, 22, 256, 128, 252);
  ovGrad.addColorStop(0, '#1e66d0');
  ovGrad.addColorStop(0.45, '#0b3e91');
  ovGrad.addColorStop(0.82, '#06255c');
  ovGrad.addColorStop(1, '#041638');
  ovCtx.fillStyle = ovGrad;
  ovCtx.beginPath();
  ovCtx.ellipse(256, 128, 244, 118, 0, 0, Math.PI * 2);
  ovCtx.fill();
  // Outer and inner concentric silver chrome oval rings
  ovCtx.strokeStyle = '#e2e8f0';
  ovCtx.lineWidth = 10;
  ovCtx.beginPath();
  ovCtx.ellipse(256, 128, 232, 108, 0, 0, Math.PI * 2);
  ovCtx.stroke();
  ovCtx.strokeStyle = '#94a3b8';
  ovCtx.lineWidth = 4;
  ovCtx.beginPath();
  ovCtx.ellipse(256, 128, 212, 92, 0, 0, Math.PI * 2);
  ovCtx.stroke();
  // Subtle upper glass enamel specular crescent
  const ovSpec = ovCtx.createLinearGradient(0, 26, 0, 128);
  ovSpec.addColorStop(0, 'rgba(255,255,255,0.34)');
  ovSpec.addColorStop(1, 'rgba(255,255,255,0.0)');
  ovCtx.fillStyle = ovSpec;
  ovCtx.beginPath();
  ovCtx.ellipse(256, 78, 190, 48, 0, 0, Math.PI * 2);
  ovCtx.fill();
  // Iconic italic silver-white script wordmark with soft bevel drop-shadow
  ovCtx.save();
  ovCtx.font = 'italic 700 108px Georgia, "Times New Roman", serif';
  ovCtx.textAlign = 'center';
  ovCtx.textBaseline = 'middle';
  ovCtx.fillStyle = 'rgba(2,12,32,0.55)';
  ovCtx.fillText('Ford', 260, 134);
  const txtGrad = ovCtx.createLinearGradient(0, 74, 0, 178);
  txtGrad.addColorStop(0, '#ffffff');
  txtGrad.addColorStop(0.55, '#e2e8f0');
  txtGrad.addColorStop(1, '#cbd5e1');
  ovCtx.fillStyle = txtGrad;
  ovCtx.fillText('Ford', 256, 130);
  ovCtx.restore();
  const fordOvalBadgeMap = track(finalizeTexture(ovC, aniso, true));
  fordOvalBadgeMap.wrapS = THREE.ClampToEdgeWrapping;
  fordOvalBadgeMap.wrapT = THREE.ClampToEdgeWrapping;

  // 35. Deep-Relief Chamfered Hexagonal Honeycomb Front Grille Albedo & Normal (256x256)
  const [hcAlbC, hcAlbCtx] = makeCanvas(256, 256);
  const [hcHtC, hcHtCtx] = makeCanvas(256, 256);
  hcAlbCtx.fillStyle = '#080a0e';
  hcAlbCtx.fillRect(0, 0, 256, 256);
  hcHtCtx.fillStyle = 'rgb(18,18,18)';
  hcHtCtx.fillRect(0, 0, 256, 256);
  const hexR = 16;
  const dxHex = hexR * 2.05;
  const dyHex = hexR * 1.48;
  const drawHexCell = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, stroke: string, lw: number) => {
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const hx = cx + Math.cos(a) * r * 1.15;
      const hy = cy + Math.sin(a) * r * 0.85;
      if (k === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  };
  for (let row = -1; row <= 12; row++) {
    for (let col = -1; col <= 9; col++) {
      const cx = col * dxHex + (row % 2 === 0 ? 0 : dxHex * 0.5);
      const cy = row * dyHex;
      drawHexCell(hcAlbCtx, cx, cy, hexR * 0.92, '#2a303a', 5.2);
      drawHexCell(hcAlbCtx, cx, cy, hexR * 0.92, '#434c5a', 2.0);
      drawHexCell(hcHtCtx, cx, cy, hexR * 0.92, 'rgb(210,210,210)', 5.6);
      drawHexCell(hcHtCtx, cx, cy, hexR * 0.92, 'rgb(252,252,252)', 2.4);
    }
  }
  const truckHoneycombGrilleAlbedo = track(finalizeTexture(hcAlbC, aniso, true, 5, 2));
  const truckHoneycombGrilleNormal = track(finalizeTexture(heightCanvasToNormalCanvas(hcHtC, 3.4), aniso, false, 5, 2));

  // 36. Michigan Manufacturer Dearborn License Plate Texture (512x256)
  const [plateC, plateCtx] = makeCanvas(512, 256);
  plateCtx.fillStyle = '#f1f5f9';
  plateCtx.fillRect(0, 0, 512, 256);
  // Subtle brushed aluminum horizontal sheen
  const plateGrad = plateCtx.createLinearGradient(0, 0, 0, 256);
  plateGrad.addColorStop(0, '#f8fafc');
  plateGrad.addColorStop(0.5, '#e2e8f0');
  plateGrad.addColorStop(1, '#f1f5f9');
  plateCtx.fillStyle = plateGrad;
  plateCtx.fillRect(10, 10, 492, 236);
  // Blue top Michigan wave band & outer embossed border
  plateCtx.fillStyle = '#0f3d8a';
  plateCtx.fillRect(10, 10, 492, 54);
  plateCtx.strokeStyle = '#0f3d8a';
  plateCtx.lineWidth = 8;
  plateCtx.strokeRect(10, 10, 492, 236);
  plateCtx.fillStyle = '#ffffff';
  plateCtx.font = '800 30px "Outfit", sans-serif';
  plateCtx.textAlign = 'center';
  plateCtx.textBaseline = 'middle';
  plateCtx.fillText('PURE MICHIGAN', 256, 38);
  // Manufacturer MFR tag + Dearborn F-150 plate number
  plateCtx.fillStyle = '#b91c1c';
  plateCtx.fillRect(36, 94, 62, 64);
  plateCtx.fillStyle = '#ffffff';
  plateCtx.font = '900 22px "IBM Plex Mono", monospace';
  plateCtx.fillText('MFR', 67, 126);
  plateCtx.fillStyle = '#0c234d';
  plateCtx.font = '900 84px "IBM Plex Mono", monospace';
  plateCtx.fillText('049·F15', 298, 134);
  plateCtx.fillStyle = '#1e3a5f';
  plateCtx.font = '700 22px "Outfit", sans-serif';
  plateCtx.fillText('DEARBORN · ROUGE ASSEMBLY', 256, 214);
  // Four corner mounting screw heads
  plateCtx.fillStyle = '#64748b';
  for (const [bx, by] of [[42, 34], [470, 34], [42, 222], [470, 222]]) {
    plateCtx.beginPath();
    plateCtx.arc(bx, by, 7, 0, Math.PI * 2);
    plateCtx.fill();
  }
  const truckLicensePlateMap = track(finalizeTexture(plateC, aniso, true));
  truckLicensePlateMap.wrapS = THREE.ClampToEdgeWrapping;
  truckLicensePlateMap.wrapT = THREE.ClampToEdgeWrapping;

  // 37. Authentic Ford F-150 FX4 OFF-ROAD Bedside Quarter Decal (512x192, transparent alpha)
  const [bdC, bdCtx] = makeCanvas(512, 192);
  bdCtx.clearRect(0, 0, 512, 192);
  // Bold red/silver slanted FX4 mark
  bdCtx.save();
  bdCtx.transform(1, 0, -0.22, 1, 24, 0);
  bdCtx.font = '900 104px "Outfit", sans-serif';
  bdCtx.textBaseline = 'middle';
  bdCtx.textAlign = 'left';
  // Drop outline for crisp legibility on Oxford White, Atlas Blue, Rapid Red & Carbonized Gray
  bdCtx.lineWidth = 10;
  bdCtx.strokeStyle = 'rgba(12,16,22,0.88)';
  bdCtx.strokeText('FX', 44, 78);
  bdCtx.fillStyle = '#e2e8f0';
  bdCtx.fillText('FX', 44, 78);
  bdCtx.strokeText('4', 194, 78);
  bdCtx.fillStyle = '#dc2626';
  bdCtx.fillText('4', 194, 78);
  // Horizontal racing accent bar + OFF-ROAD sub-text
  bdCtx.fillStyle = '#dc2626';
  bdCtx.fillRect(42, 128, 396, 8);
  bdCtx.fillStyle = 'rgba(12,16,22,0.82)';
  bdCtx.fillRect(42, 138, 396, 36);
  bdCtx.fillStyle = '#f1f5f9';
  bdCtx.font = '800 26px "IBM Plex Mono", monospace';
  bdCtx.textAlign = 'center';
  bdCtx.fillText('4×4  OFF-ROAD', 240, 157);
  bdCtx.restore();
  const truckBedsideDecalMap = track(finalizeTexture(bdC, aniso, true));
  truckBedsideDecalMap.wrapS = THREE.ClampToEdgeWrapping;
  truckBedsideDecalMap.wrapT = THREE.ClampToEdgeWrapping;

  // 38. Metallic F-150 LARIAT Front Fender Side-Vent Badge (256x128)
  const [fbC, fbCtx] = makeCanvas(256, 128);
  fbCtx.fillStyle = '#0e1218';
  fbCtx.fillRect(0, 0, 256, 128);
  const fbChrome = fbCtx.createLinearGradient(0, 8, 0, 120);
  fbChrome.addColorStop(0, '#f8fafc');
  fbChrome.addColorStop(0.45, '#94a3b8');
  fbChrome.addColorStop(0.65, '#e2e8f0');
  fbChrome.addColorStop(1, '#475569');
  fbCtx.strokeStyle = fbChrome;
  fbCtx.lineWidth = 7;
  fbCtx.strokeRect(8, 8, 240, 112);
  fbCtx.fillStyle = fbChrome;
  fbCtx.fillRect(14, 14, 228, 36);
  fbCtx.fillStyle = '#0c111a';
  fbCtx.font = '900 24px "Outfit", sans-serif';
  fbCtx.textAlign = 'center';
  fbCtx.textBaseline = 'middle';
  fbCtx.fillText('LARIAT · 4×4', 128, 33);
  fbCtx.fillStyle = '#f1f5f9';
  fbCtx.font = '900 44px "Outfit", sans-serif';
  fbCtx.fillText('F-150', 128, 84);
  const truckFenderBadgeMap = track(finalizeTexture(fbC, aniso, true));
  truckFenderBadgeMap.wrapS = THREE.ClampToEdgeWrapping;
  truckFenderBadgeMap.wrapT = THREE.ClampToEdgeWrapping;

  // 39. Satin-Chrome Embossed Tailgate Applique (`F - 1 5 0`) (1024x192)
  const [tgC, tgCtx] = makeCanvas(1024, 192);
  const tgBg = tgCtx.createLinearGradient(0, 0, 0, 192);
  tgBg.addColorStop(0, '#cbd5e1');
  tgBg.addColorStop(0.28, '#f1f5f9');
  tgBg.addColorStop(0.55, '#94a3b8');
  tgBg.addColorStop(0.85, '#cbd5e1');
  tgBg.addColorStop(1, '#64748b');
  tgCtx.fillStyle = tgBg;
  tgCtx.fillRect(0, 0, 1024, 192);
  tgCtx.strokeStyle = '#334155';
  tgCtx.lineWidth = 6;
  tgCtx.strokeRect(10, 10, 1004, 172);
  // Subtle horizontal brushed streaks
  for (let i = 0; i < 42; i++) {
    tgCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)';
    tgCtx.fillRect(14, 14 + i * 4, 996, 1.5);
  }
  tgCtx.font = '900 102px "Outfit", sans-serif';
  tgCtx.textAlign = 'center';
  tgCtx.textBaseline = 'middle';
  // Recessed shadow + bright top bevel for stamped aluminum look
  tgCtx.fillStyle = 'rgba(15,23,42,0.72)';
  tgCtx.fillText('F  -  1  5  0', 514, 102);
  tgCtx.fillStyle = '#e2e8f0';
  tgCtx.fillText('F  -  1  5  0', 512, 98);
  tgCtx.strokeStyle = '#1e293b';
  tgCtx.lineWidth = 3;
  tgCtx.strokeText('F  -  1  5  0', 512, 98);
  const truckTailgateStampMap = track(finalizeTexture(tgC, aniso, true));
  truckTailgateStampMap.wrapS = THREE.ClampToEdgeWrapping;
  truckTailgateStampMap.wrapT = THREE.ClampToEdgeWrapping;

  // 40. Dearborn Assembly Plant VIN Build Manifest / Traveler Sheet (256x384)
  const [bsC, bsCtx] = makeCanvas(256, 384);
  bsCtx.fillStyle = '#f8fafc';
  bsCtx.fillRect(0, 0, 256, 384);
  bsCtx.fillStyle = '#f59e0b';
  bsCtx.fillRect(0, 0, 256, 56);
  bsCtx.fillStyle = '#0f172a';
  bsCtx.font = '900 22px "IBM Plex Mono", monospace';
  bsCtx.textAlign = 'center';
  bsCtx.textBaseline = 'middle';
  bsCtx.fillText('ROUGE BUILD SHEET', 128, 28);
  bsCtx.textAlign = 'left';
  bsCtx.font = '800 20px "IBM Plex Mono", monospace';
  bsCtx.fillText('JOB # 4092-A', 16, 84);
  bsCtx.font = '700 15px "IBM Plex Mono", monospace';
  bsCtx.fillStyle = '#334155';
  bsCtx.fillText('MODEL: F-150 4x4 S/CREW', 16, 114);
  bsCtx.fillText('ENG:   3.5L ECOBOOST V6', 16, 138);
  bsCtx.fillText('TRANS: 10R80 AUTO 4WD', 16, 162);
  bsCtx.fillText('TRIM:  FX4 / CARBON PKG', 16, 186);
  bsCtx.fillText('VIN:   1FTFW1E89RFA4092', 16, 210);
  // Crisp industrial 1D barcode block
  bsCtx.fillStyle = '#090d14';
  let barX = 18;
  for (let b = 0; b < 38; b++) {
    const bw = (b * 7) % 3 === 0 ? 5 : (b % 2 === 0 ? 3 : 2);
    if (barX + bw < 238) {
      bsCtx.fillRect(barX, 236, bw, 76);
    }
    barX += bw + ((b % 4) === 0 ? 4 : 2);
  }
  bsCtx.fillStyle = '#003478';
  bsCtx.fillRect(16, 326, 224, 42);
  bsCtx.fillStyle = '#ffffff';
  bsCtx.font = '800 18px "Outfit", sans-serif';
  bsCtx.textAlign = 'center';
  bsCtx.fillText('DEARBORN · LINE 1 OK', 128, 348);
  const truckBuildSheetMap = track(finalizeTexture(bsC, aniso, true));
  truckBuildSheetMap.wrapS = THREE.ClampToEdgeWrapping;
  truckBuildSheetMap.wrapT = THREE.ClampToEdgeWrapping;

  // 41. Radial All-Terrain Tire Sidewall Lettering & Rib Relief Texture (512x512, alpha ring)
  const [tsC, tsCtx] = makeCanvas(512, 512);
  tsCtx.clearRect(0, 0, 512, 512);
  tsCtx.save();
  tsCtx.translate(256, 256);
  // Subtle dark rubber sidewall ring with concentric molded ribs
  tsCtx.beginPath();
  tsCtx.arc(0, 0, 246, 0, Math.PI * 2);
  tsCtx.arc(0, 0, 152, 0, Math.PI * 2, true);
  tsCtx.fillStyle = '#1b1e24';
  tsCtx.fill();
  // Molded concentric sidewall bead & scuff protector rings
  for (const [rr, col, lw] of [
    [238, '#2b303a', 4],
    [224, '#13161b', 3],
    [176, '#282d37', 3],
    [160, '#101318', 4],
  ] as const) {
    tsCtx.strokeStyle = col;
    tsCtx.lineWidth = lw;
    tsCtx.beginPath();
    tsCtx.arc(0, 0, rr, 0, Math.PI * 2);
    tsCtx.stroke();
  }
  // Radial sidewall tread shoulder notches
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    tsCtx.save();
    tsCtx.rotate(a);
    tsCtx.fillStyle = i % 2 === 0 ? '#272c35' : '#14171c';
    tsCtx.fillRect(-5, -246, 10, 18);
    tsCtx.restore();
  }
  // Raised silver-white outlined tire brand & spec arcs
  const drawArcText = (txt: string, radius: number, startAngle: number, stepAngle: number) => {
    tsCtx.font = '900 22px "Outfit", sans-serif';
    tsCtx.textAlign = 'center';
    tsCtx.textBaseline = 'middle';
    for (let i = 0; i < txt.length; i++) {
      const a = startAngle + i * stepAngle;
      tsCtx.save();
      tsCtx.rotate(a);
      tsCtx.translate(0, -radius);
      tsCtx.strokeStyle = '#cbd5e1';
      tsCtx.lineWidth = 2.6;
      tsCtx.strokeText(txt[i], 0, 0);
      tsCtx.fillStyle = '#475569';
      tsCtx.fillText(txt[i], 0, 0);
      tsCtx.restore();
    }
  };
  drawArcText('WRANGLER  TERRITORY  A/T', 200, -1.05, 0.088);
  drawArcText('275/60R20  M+S  4X4', 200, Math.PI - 0.82, 0.088);
  tsCtx.restore();
  const truckTireSidewallMap = track(finalizeTexture(tsC, aniso, true));
  truckTireSidewallMap.wrapS = THREE.ClampToEdgeWrapping;
  truckTireSidewallMap.wrapT = THREE.ClampToEdgeWrapping;

  // 42. Cross-Drilled & Slotted Machined Cast-Iron Brake Rotor Disc (256x256)
  const [rotorC, rotorCtx] = makeCanvas(256, 256);
  rotorCtx.fillStyle = '#333a44';
  rotorCtx.fillRect(0, 0, 256, 256);
  rotorCtx.save();
  rotorCtx.translate(128, 128);
  // Radial machined friction sweep rings
  const rotGrad = rotorCtx.createRadialGradient(0, 0, 48, 0, 0, 124);
  rotGrad.addColorStop(0, '#1e242c');
  rotGrad.addColorStop(0.35, '#9ca6b4');
  rotGrad.addColorStop(0.65, '#cfd6df');
  rotGrad.addColorStop(0.95, '#86909e');
  rotGrad.addColorStop(1, '#47505c');
  rotorCtx.fillStyle = rotGrad;
  rotorCtx.beginPath();
  rotorCtx.arc(0, 0, 124, 0, Math.PI * 2);
  rotorCtx.fill();
  for (let r = 60; r <= 118; r += 4) {
    rotorCtx.strokeStyle = r % 8 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(20,26,34,0.18)';
    rotorCtx.lineWidth = 1.2;
    rotorCtx.beginPath();
    rotorCtx.arc(0, 0, r, 0, Math.PI * 2);
    rotorCtx.stroke();
  }
  // 8 directional swept cooling slots + cross-drilled ventilation holes
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    rotorCtx.save();
    rotorCtx.rotate(a);
    rotorCtx.strokeStyle = '#181c22';
    rotorCtx.lineWidth = 3.5;
    rotorCtx.beginPath();
    rotorCtx.moveTo(64, -6);
    rotorCtx.lineTo(114, 14);
    rotorCtx.stroke();
    for (const [hr, ha] of [[72, 0.24], [88, 0.3], [104, 0.36]]) {
      rotorCtx.fillStyle = '#11151a';
      rotorCtx.beginPath();
      rotorCtx.arc(Math.cos(ha) * hr, Math.sin(ha) * hr, 3.2, 0, Math.PI * 2);
      rotorCtx.fill();
    }
    rotorCtx.restore();
  }
  // Dark anodized center rotor hat
  rotorCtx.fillStyle = '#1d222a';
  rotorCtx.beginPath();
  rotorCtx.arc(0, 0, 52, 0, Math.PI * 2);
  rotorCtx.fill();
  rotorCtx.restore();
  const truckBrakeRotorMap = track(finalizeTexture(rotorC, aniso, true));
  truckBrakeRotorMap.wrapS = THREE.ClampToEdgeWrapping;
  truckBrakeRotorMap.wrapT = THREE.ClampToEdgeWrapping;

  // 43. Stamped Military-Grade 6000-Series Aluminum BIW Sheet Metal PBR (512x512 Albedo + Normal + Roughness)
  const [biwAlbC, biwAlbCtx] = makeCanvas(512, 512);
  const [biwHtC, biwHtCtx] = makeCanvas(512, 512);
  const [biwRgC, biwRgCtx] = makeCanvas(512, 512);
  biwAlbCtx.fillStyle = '#aeb8c4';
  biwAlbCtx.fillRect(0, 0, 512, 512);
  biwHtCtx.fillStyle = 'rgb(142,142,142)';
  biwHtCtx.fillRect(0, 0, 512, 512);
  biwRgCtx.fillStyle = 'rgb(98,98,98)';
  biwRgCtx.fillRect(0, 0, 512, 512);
  const randBiw = mulberry32(191743);
  // Subtle brushed aluminum rolling mill grain & press-die tonal bands
  for (let y = 0; y < 512; y += 2) {
    const shade = Math.round(166 + (randBiw() - 0.5) * 22);
    biwAlbCtx.fillStyle = `rgb(${shade},${shade + 4},${shade + 10})`;
    biwAlbCtx.fillRect(0, y, 512, 2);
    const rg = Math.round(86 + randBiw() * 34);
    biwRgCtx.fillStyle = `rgb(${rg},${rg},${rg})`;
    biwRgCtx.fillRect(0, y, 512, 2);
  }
  // Stamped sheet-metal flange seam & robotic resistance spot-weld dimple rows
  for (const seamY of [48, 256, 464]) {
    biwAlbCtx.fillStyle = 'rgba(72,82,94,0.38)';
    biwAlbCtx.fillRect(0, seamY, 512, 4);
    biwHtCtx.fillStyle = 'rgb(84,84,84)';
    biwHtCtx.fillRect(0, seamY, 512, 4);
    for (let sx = 16; sx < 512; sx += 32) {
      biwAlbCtx.fillStyle = 'rgba(54,62,74,0.52)';
      biwAlbCtx.beginPath();
      biwAlbCtx.arc(sx, seamY + 14, 4.2, 0, Math.PI * 2);
      biwAlbCtx.fill();
      biwAlbCtx.fillStyle = 'rgba(226,232,240,0.45)';
      biwAlbCtx.beginPath();
      biwAlbCtx.arc(sx - 1, seamY + 13, 2.0, 0, Math.PI * 2);
      biwAlbCtx.fill();
      biwHtCtx.fillStyle = 'rgb(52,52,52)';
      biwHtCtx.beginPath();
      biwHtCtx.arc(sx, seamY + 14, 4.5, 0, Math.PI * 2);
      biwHtCtx.fill();
      biwRgCtx.fillStyle = 'rgb(156,156,156)';
      biwRgCtx.beginPath();
      biwRgCtx.arc(sx, seamY + 14, 5.2, 0, Math.PI * 2);
      biwRgCtx.fill();
    }
  }
  const truckBiwAluminumAlbedo = track(finalizeTexture(biwAlbC, aniso, true, 3, 2));
  const truckBiwAluminumNormal = track(finalizeTexture(heightCanvasToNormalCanvas(biwHtC, 2.2), aniso, false, 3, 2));
  const truckBiwAluminumRoughness = track(finalizeTexture(biwRgC, aniso, false, 3, 2));

  // 44. 3.5L EcoBoost V6 Twin-Turbo Top Engine Plenum Cover Graphic (512x512)
  const [ecC, ecCtx] = makeCanvas(512, 512);
  ecCtx.fillStyle = '#181c22';
  ecCtx.fillRect(0, 0, 512, 512);
  // Sculpted silver metallic intake runner ribs
  for (let i = 0; i < 6; i++) {
    const rx = 56 + i * 74;
    const ribGrad = ecCtx.createLinearGradient(rx, 0, rx + 36, 0);
    ribGrad.addColorStop(0, '#334155');
    ribGrad.addColorStop(0.5, '#cbd5e1');
    ribGrad.addColorStop(1, '#1e293b');
    ecCtx.fillStyle = ribGrad;
    ecCtx.fillRect(rx, 46, 30, 420);
  }
  // Center dark acoustic medallion plate with crisp Ford EcoBoost lettering
  ecCtx.fillStyle = '#0f131a';
  ecCtx.fillRect(72, 146, 368, 220);
  ecCtx.strokeStyle = '#94a3b8';
  ecCtx.lineWidth = 6;
  ecCtx.strokeRect(78, 152, 356, 208);
  ecCtx.fillStyle = '#003478';
  ecCtx.beginPath();
  ecCtx.ellipse(256, 212, 68, 30, 0, 0, Math.PI * 2);
  ecCtx.fill();
  ecCtx.strokeStyle = '#e2e8f0';
  ecCtx.lineWidth = 4;
  ecCtx.stroke();
  ecCtx.fillStyle = '#ffffff';
  ecCtx.font = 'italic 700 32px Georgia, serif';
  ecCtx.textAlign = 'center';
  ecCtx.textBaseline = 'middle';
  ecCtx.fillText('Ford', 256, 213);
  ecCtx.fillStyle = '#f8fafc';
  ecCtx.font = '900 38px "Outfit", sans-serif';
  ecCtx.fillText('3.5L ECOBOOST', 256, 282);
  ecCtx.fillStyle = '#38bdf8';
  ecCtx.font = '800 22px "IBM Plex Mono", monospace';
  ecCtx.fillText('TWIN-TURBO V6 · DEARBORN', 256, 326);
  const truckEngineCoverMap = track(finalizeTexture(ecC, aniso, true));
  truckEngineCoverMap.wrapS = THREE.ClampToEdgeWrapping;
  truckEngineCoverMap.wrapT = THREE.ClampToEdgeWrapping;

  // 45. Quilted Magnetic Mechanic Fender Protector Mat (`FORD QUALITY · FENDER GUARD`) (512x256)
  const [fMatC, fMatCtx] = makeCanvas(512, 256);
  fMatCtx.fillStyle = '#0c2d5e';
  fMatCtx.fillRect(0, 0, 512, 256);
  // Quilted diamond stitch grid
  fMatCtx.strokeStyle = 'rgba(255,255,255,0.12)';
  fMatCtx.lineWidth = 2;
  for (let d = -256; d < 768; d += 32) {
    fMatCtx.beginPath();
    fMatCtx.moveTo(d, 0);
    fMatCtx.lineTo(d + 256, 256);
    fMatCtx.stroke();
    fMatCtx.beginPath();
    fMatCtx.moveTo(d + 256, 0);
    fMatCtx.lineTo(d, 256);
    fMatCtx.stroke();
  }
  // Safety-yellow heavy stitched perimeter trim
  fMatCtx.strokeStyle = '#facc15';
  fMatCtx.lineWidth = 14;
  fMatCtx.strokeRect(10, 10, 492, 236);
  fMatCtx.fillStyle = '#facc15';
  fMatCtx.font = '900 36px "Outfit", sans-serif';
  fMatCtx.textAlign = 'center';
  fMatCtx.textBaseline = 'middle';
  fMatCtx.fillText('FORD QUALITY', 256, 106);
  fMatCtx.fillStyle = '#f8fafc';
  fMatCtx.font = '800 24px "IBM Plex Mono", monospace';
  fMatCtx.fillText('FENDER GUARD · LINE TRIM', 256, 156);
  const truckFenderCoverMap = track(finalizeTexture(fMatC, aniso, true));
  truckFenderCoverMap.wrapS = THREE.ClampToEdgeWrapping;
  truckFenderCoverMap.wrapT = THREE.ClampToEdgeWrapping;

  // 46. Optical CMM / Perceptron BIW Laser-Inspection Datum Target Fiducial (256x256)
  const [ltC, ltCtx] = makeCanvas(256, 256);
  ltCtx.fillStyle = '#facc15';
  ltCtx.fillRect(0, 0, 256, 256);
  ltCtx.strokeStyle = '#0f172a';
  ltCtx.lineWidth = 12;
  ltCtx.strokeRect(10, 10, 236, 236);
  // Black & yellow optical bow-tie quadrant crosshair target
  ltCtx.fillStyle = '#0f172a';
  ltCtx.beginPath();
  ltCtx.moveTo(128, 128);
  ltCtx.arc(128, 128, 72, 0, Math.PI * 0.5);
  ltCtx.closePath();
  ltCtx.fill();
  ltCtx.beginPath();
  ltCtx.moveTo(128, 128);
  ltCtx.arc(128, 128, 72, Math.PI, Math.PI * 1.5);
  ltCtx.closePath();
  ltCtx.fill();
  ltCtx.strokeStyle = '#0f172a';
  ltCtx.lineWidth = 6;
  ltCtx.beginPath();
  ltCtx.arc(128, 128, 72, 0, Math.PI * 2);
  ltCtx.stroke();
  ltCtx.fillStyle = '#0f172a';
  ltCtx.font = '900 22px "IBM Plex Mono", monospace';
  ltCtx.textAlign = 'center';
  ltCtx.fillText('DATUM A-04', 128, 226);
  const truckLaserTargetMap = track(finalizeTexture(ltC, aniso, true));
  truckLaserTargetMap.wrapS = THREE.ClampToEdgeWrapping;
  truckLaserTargetMap.wrapT = THREE.ClampToEdgeWrapping;

  // 47. Ford SecuriCode Backlit Driver B-Pillar Keyless-Entry Keypad (128x256)
  const [kpC, kpCtx] = makeCanvas(128, 256);
  kpCtx.fillStyle = '#090c11';
  kpCtx.fillRect(0, 0, 128, 256);
  kpCtx.strokeStyle = '#334155';
  kpCtx.lineWidth = 4;
  kpCtx.strokeRect(6, 6, 116, 244);
  const keyLabels = ['1 · 2', '3 · 4', '5 · 6', '7 · 8', '9 · 0'];
  kpCtx.font = '800 26px "IBM Plex Mono", monospace';
  kpCtx.textAlign = 'center';
  kpCtx.textBaseline = 'middle';
  for (let i = 0; i < keyLabels.length; i++) {
    const ky = 36 + i * 46;
    kpCtx.fillStyle = '#141a24';
    kpCtx.fillRect(18, ky - 16, 92, 32);
    kpCtx.fillStyle = '#fb7185';
    kpCtx.fillText(keyLabels[i], 64, ky);
  }
  const truckKeypadMap = track(finalizeTexture(kpC, aniso, true));
  truckKeypadMap.wrapS = THREE.ClampToEdgeWrapping;
  truckKeypadMap.wrapT = THREE.ClampToEdgeWrapping;

  return {
    brickAlbedo,
    brickNormal,
    brickRoughness,
    limestoneAlbedo,
    limestoneNormal,
    epoxyFloorAlbedo,
    epoxyFloorNormal,
    epoxyFloorRoughness,
    corrugatedAlbedo,
    corrugatedNormal,
    corrugatedRoughness,
    diamondPlateAlbedo,
    diamondPlateNormal,
    diamondPlateRoughness,
    brushedMetalNormal,
    brushedMetalRoughness,
    asphaltAlbedo,
    asphaltNormal,
    asphaltRoughness,
    livingRoofAlbedo,
    livingRoofNormal,
    safetyTapeMap,
    kahnGlassMap,
    fordPortalSignMap,
    andonBoardMap,
    safetyPosterMap,
    oeeMonitorMap,
    shippingBaySignMap,
    skilletWoodAlbedo,
    skilletWoodNormal,
    skilletWoodRoughness,
    wireMeshMap,
    floorGrateAlbedo,
    floorGrateNormal,
    qualityPortalSignMap,
    tourKioskMap,
    zoneSignMarriageMap,
    zoneSignGlassMap,
    zoneSignTrimMap,
    auditPassGateMap,
    catwalkBannerMap,
    greenWalkwayMap,
    floorStencilMap,
    columnBaySignMap,
    sqdcmBoardMap,
    rollOutDoorSignMap,
    palletWoodMap,
    aoRadialTex,
    kanbanLabelMap,
    warningPlacardMap,
    robotBrandingMap,
    pressureGaugeMap,
    craneCapacitySignMap,
    serverRackFrontMap,
    palletCrateCardboardMap,
    shrinkWrapNormal,
    tireTreadNormal,
    rubberRoughness,
    fabricWeaveNormal,
    powderCoatNormal,
    powderCoatRoughness,
    hdpeGrainNormal,
    reflectiveTapeMap,
    agvLidarSignMap,
    carbonWeaveAlbedo,
    carbonWeaveNormal,
    carbonWeaveRoughness,
    carbonAnisotropyMap,
    carbonClearcoatNormal,
    cockpitGaugeClusterMap,
    cockpitSyncScreenMap,
    campusLawnAlbedo,
    campusLawnNormal,
    treeBarkAlbedo,
    treeBarkNormal,
    treeFoliageAlbedo,
    treeFoliageNormal,
    gravelBallastAlbedo,
    gravelBallastNormal,
    flagUsMap,
    flagMichiganMap,
    flagFordMap,
    trailerLogisticsSideMap,
    gatehouseSignMap,
    steamPlumeMap,
    concreteApronAlbedo,
    concreteApronNormal,
    solarPanelAlbedo,
    solarPanelNormal,
    millerWayfindingSignMap,
    streetLightPoolMap,
    roadMarkingArrowMap,
    headlightBeamMap,
    horizonTreelineMap,
    fordOvalBadgeMap,
    truckHoneycombGrilleAlbedo,
    truckHoneycombGrilleNormal,
    truckLicensePlateMap,
    truckBedsideDecalMap,
    truckFenderBadgeMap,
    truckTailgateStampMap,
    truckBuildSheetMap,
    truckTireSidewallMap,
    truckBrakeRotorMap,
    truckBiwAluminumAlbedo,
    truckBiwAluminumNormal,
    truckBiwAluminumRoughness,
    truckEngineCoverMap,
    truckFenderCoverMap,
    truckLaserTargetMap,
    truckKeypadMap,
    dispose: () => {
      for (const t of tracked) t.dispose();
    },
  };
}
