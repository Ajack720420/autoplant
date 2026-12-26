import * as THREE from 'three';

export interface OaklandJailTextureSet {
  cmuBlockAlbedo: THREE.CanvasTexture;
  cmuBlockNormal: THREE.CanvasTexture;
  cmuBlockRoughness: THREE.CanvasTexture;
  epoxyFloorAlbedo: THREE.CanvasTexture;
  epoxyFloorRoughness: THREE.CanvasTexture;
  epoxyFloorNormal: THREE.CanvasTexture;
  bathTileAlbedo: THREE.CanvasTexture;
  bathTileNormal: THREE.CanvasTexture;
  bathTileRoughness: THREE.CanvasTexture;
  quarryFloorAlbedo: THREE.CanvasTexture;
  quarryFloorNormal: THREE.CanvasTexture;
  quarryFloorRoughness: THREE.CanvasTexture;
  stainlessBrushedNormal: THREE.CanvasTexture;
  stainlessBrushedRoughness: THREE.CanvasTexture;
  weatheredSteelAlbedo: THREE.CanvasTexture;
  paintedBarSteelAlbedo: THREE.CanvasTexture;
  paintedBarSteelNormal: THREE.CanvasTexture;
  paintedBarSteelRoughness: THREE.CanvasTexture;
  clothTwillAlbedo: THREE.CanvasTexture;
  clothTwillNormal: THREE.CanvasTexture;
  clothTwillRoughness: THREE.CanvasTexture;
  inmateBackStencilMap: THREE.CanvasTexture;
  inmateChestTagMap: THREE.CanvasTexture;
  propertyScaleDisplayMap: THREE.CanvasTexture;
  propertyShelfSizeStripMap: THREE.CanvasTexture;
  propertyClaimTagMap: THREE.CanvasTexture;
  propertyCartonStencilMap: THREE.CanvasTexture;
  trofferLensAlbedo: THREE.CanvasTexture;
  pontiacBrickAlbedo: THREE.CanvasTexture;
  pontiacBrickNormal: THREE.CanvasTexture;
  pontiacBrickRoughness: THREE.CanvasTexture;
  precastConcreteAlbedo: THREE.CanvasTexture;
  asphaltAlbedo: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  ceilingGridAlbedo: THREE.CanvasTexture;
  ceilingGridNormal: THREE.CanvasTexture;
  hazardLineAlbedo: THREE.CanvasTexture;
  mugshotChartMap: THREE.CanvasTexture;
  bookingSignMainMap: THREE.CanvasTexture;
  windowHeader1Map: THREE.CanvasTexture;
  windowHeader2Map: THREE.CanvasTexture;
  windowHeader3Map: THREE.CanvasTexture;
  cctvMonitorWallMap: THREE.CanvasTexture;
  desktopTerminalMap: THREE.CanvasTexture;
  bulletinBoardMap: THREE.CanvasTexture;
  digitalClockMap: THREE.CanvasTexture;
  sheriffSealMap: THREE.CanvasTexture;
  phoneKeypadMap: THREE.CanvasTexture;
  exteriorSignMap: THREE.CanvasTexture;
  roomSignClothingMap: THREE.CanvasTexture;
  roomSignBathroomMap: THREE.CanvasTexture;
  roomSignSallyPortMap: THREE.CanvasTexture;
  roomSignMugshotMap: THREE.CanvasTexture;
  washHandsSignMap: THREE.CanvasTexture;
  dressInSignMap: THREE.CanvasTexture;
  wetFloorSignMap: THREE.CanvasTexture;
  windowStickerMap: THREE.CanvasTexture;
  mugshotFootprintMap: THREE.CanvasTexture;
  aoShadowStripMap: THREE.CanvasTexture;
  aoShadowCircleMap: THREE.CanvasTexture;
  cellNumberMaps: THREE.CanvasTexture[];
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTex(
  canvas: HTMLCanvasElement,
  aniso: number,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
  forceRepeatWrap = false,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  const shouldRepeat = forceRepeatWrap || repeatX !== 1 || repeatY !== 1;
  tex.wrapS = shouldRepeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = shouldRepeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = aniso;
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Generates high-resolution procedural PBR textures (albedo, normal, roughness)
 * modeled 1:1 after the 1973 Oakland County Main Jail (1201 N. Telegraph Rd., Pontiac, MI):
 * weathered painted CMU cinder blocks with vertical moisture/scuff variation, waxed scuffed
 * terrazzo-epoxy concrete, directional brushed stainless steel, glazed 4x4 bath tile,
 * prismatic caged fluorescent lenses, bulletin notices, CLEMIS terminals, and Sheriff insignia.
 */
export function createOaklandJailTextures(aniso: number): OaklandJailTextureSet {
  const all: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    all.push(t);
    return t;
  };

  // ===================== 1. 1024x1024 PAINTED WHITE INSTITUTIONAL CMU CINDER BLOCK (MOSTLY WHITE WITH SUBTLE WEAR & SCUFFS) =====================
  const [cmuC, cmuCtx] = makeCanvas(1024, 1024);
  const [cmuNC, cmuNCtx] = makeCanvas(1024, 1024);
  const [cmuRC, cmuRCtx] = makeCanvas(1024, 1024);
  const rng1 = seededRand(1973);

  cmuCtx.fillStyle = '#c8ccc9';
  cmuCtx.fillRect(0, 0, 1024, 1024);
  cmuNCtx.fillStyle = 'rgb(128,128,255)';
  cmuNCtx.fillRect(0, 0, 1024, 1024);
  cmuRCtx.fillStyle = 'rgb(154,154,154)';
  cmuRCtx.fillRect(0, 0, 1024, 1024);

  const rows = 16;
  const cols = 8;
  const bh = 1024 / rows;
  const bw = 1024 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    // Subtle institutional dirt at bottom kick zone (rows 13..15) & light shoulder lean zone (rows 7..9)
    const lowerKickGrime = r >= rows - 3 ? (r - (rows - 4)) * 3.8 : 0;
    const shoulderLeanGrime = r >= 7 && r <= 9 ? (1 - Math.abs(r - 8) / 2.0) * 4.5 : 0;
    for (let c = -1; c <= cols; c++) {
      const x = c * bw + offset;
      const y = r * bh;
      const isPatchPainted = rng1() > 0.85;
      const baseV = Math.min(248, Math.floor(238 - lowerKickGrime - shoulderLeanGrime + (rng1() - 0.5) * 10));
      const R = isPatchPainted ? baseV - 3 : baseV + 1;
      const G = isPatchPainted ? baseV - 1 : baseV + 1;
      const B = isPatchPainted ? baseV - 5 : baseV - 2; // mostly clean institutional off-white
      cmuCtx.fillStyle = `rgb(${R},${G},${B})`;
      cmuCtx.fillRect(x + 4, y + 4, bw - 8, bh - 8);

      // Roller-paint lap variation
      const roughBase = Math.floor(142 + (rng1() - 0.5) * 32);
      cmuRCtx.fillStyle = `rgb(${roughBase},${roughBase},${roughBase})`;
      cmuRCtx.fillRect(x + 4, y + 4, bw - 8, bh - 8);

      // Subtle painted concrete block pores & occasional small paint chip
      for (let p = 0; p < 42; p++) {
        const px = x + 6 + rng1() * (bw - 12);
        const py = y + 6 + rng1() * (bh - 12);
        const sz = 1.4 + rng1() * 3.2;
        const isPaintChip = rng1() > 0.93;
        const shade = isPaintChip ? 148 + Math.floor(rng1() * 24) : baseV - 14 - Math.floor(rng1() * 14);
        cmuCtx.fillStyle = `rgba(${shade},${shade},${shade - 2},${isPaintChip ? 0.28 : 0.16})`;
        cmuCtx.fillRect(px, py, isPaintChip ? sz * 1.6 : sz, sz);
        cmuNCtx.fillStyle = 'rgb(116,116,242)';
        cmuNCtx.fillRect(px, py, sz, sz);
      }

      // Light boot scuff marks along lower blocks & subtle hand smudges at mid-height
      if ((r >= rows - 3 || (r >= 7 && r <= 10)) && rng1() > 0.58) {
        cmuCtx.fillStyle = r >= rows - 3 ? 'rgba(64,68,66,0.16)' : 'rgba(84,82,76,0.09)';
        cmuCtx.fillRect(x + 10 + rng1() * 36, y + 10 + rng1() * 32, 20 + rng1() * 44, 2.5 + rng1() * 4);
      }

      // Recessed painted mortar joint grooves
      cmuCtx.strokeStyle = r >= rows - 3 ? '#9ca29f' : '#b2b7b4';
      cmuCtx.lineWidth = 5;
      cmuCtx.strokeRect(x + 1, y + 1, bw - 2, bh - 2);
      cmuCtx.strokeStyle = 'rgba(72,76,74,0.28)';
      cmuCtx.lineWidth = 2;
      cmuCtx.strokeRect(x + 2, y + 2, bw - 4, bh - 4);

      cmuNCtx.fillStyle = 'rgb(128,82,238)';
      cmuNCtx.fillRect(x, y, bw, 5);
      cmuNCtx.fillStyle = 'rgb(128,174,238)';
      cmuNCtx.fillRect(x, y + bh - 5, bw, 5);
      cmuNCtx.fillStyle = 'rgb(82,128,238)';
      cmuNCtx.fillRect(x, y, 5, bh);
      cmuNCtx.fillStyle = 'rgb(174,128,238)';
      cmuNCtx.fillRect(x + bw - 5, y, 5, bh);

      cmuRCtx.fillStyle = 'rgb(215,215,215)';
      cmuRCtx.fillRect(x, y, bw, 5);
      cmuRCtx.fillRect(x, y, 5, bh);
    }
  }

  // Subtle vertical water/grime streaks & light lower mop-splash wear on white CMU wall
  for (let d = 0; d < 12; d++) {
    const dx = rng1() * 1024;
    const dy = rng1() * 680;
    const dh = 75 + rng1() * 210;
    const dw = 5 + rng1() * 16;
    const isRust = rng1() > 0.65;
    const grad = cmuCtx.createLinearGradient(dx, dy, dx, dy + dh);
    grad.addColorStop(0, isRust ? 'rgba(124,96,68,0.11)' : 'rgba(84,88,86,0.09)');
    grad.addColorStop(0.6, isRust ? 'rgba(124,96,68,0.05)' : 'rgba(84,88,86,0.04)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    cmuCtx.fillStyle = grad;
    cmuCtx.fillRect(dx, dy, dw, dh);
  }
  // Very light shoulder/hand smudge band & subtle bottom kick-zone grime band
  const shoulderGrad = cmuCtx.createLinearGradient(0, 400, 0, 700);
  shoulderGrad.addColorStop(0, 'rgba(72,70,64,0)');
  shoulderGrad.addColorStop(0.5, 'rgba(72,70,64,0.06)');
  shoulderGrad.addColorStop(1, 'rgba(72,70,64,0)');
  cmuCtx.fillStyle = shoulderGrad;
  cmuCtx.fillRect(0, 400, 1024, 300);

  const baseGrimeGrad = cmuCtx.createLinearGradient(0, 840, 0, 1024);
  baseGrimeGrad.addColorStop(0, 'rgba(54,56,54,0)');
  baseGrimeGrad.addColorStop(0.65, 'rgba(54,56,54,0.07)');
  baseGrimeGrad.addColorStop(1, 'rgba(42,44,42,0.18)');
  cmuCtx.fillStyle = baseGrimeGrad;
  cmuCtx.fillRect(0, 840, 1024, 184);

  // Occasional subtle hairline settlement cracks
  cmuCtx.strokeStyle = 'rgba(76,80,78,0.24)';
  cmuCtx.lineWidth = 1.5;
  for (let cr = 0; cr < 4; cr++) {
    let cx = 80 + rng1() * 860;
    let cy = 100 + rng1() * 680;
    cmuCtx.beginPath();
    cmuCtx.moveTo(cx, cy);
    for (let seg = 0; seg < 5; seg++) {
      cx += (rng1() - 0.48) * 26;
      cy += 16 + rng1() * 24;
      cmuCtx.lineTo(cx, cy);
    }
    cmuCtx.stroke();
  }

  const cmuBlockAlbedo = track(finalizeTex(cmuC, aniso, true, 1, 1, true));
  const cmuBlockNormal = track(finalizeTex(cmuNC, aniso, false, 1, 1, true));
  const cmuBlockRoughness = track(finalizeTex(cmuRC, aniso, false, 1, 1, true));

  // ===================== 2. 1024x1024 LIGHT INSTITUTIONAL TERRAZZO / EPOXY FLOOR WITH SUBTLE SCUFFS =====================
  const [flC, flCtx] = makeCanvas(1024, 1024);
  const [flRC, flRCtx] = makeCanvas(1024, 1024);
  const [flNC, flNCtx] = makeCanvas(1024, 1024);
  const rng2 = seededRand(48341);

  flCtx.fillStyle = '#b4b9ba';
  flCtx.fillRect(0, 0, 1024, 1024);
  flRCtx.fillStyle = 'rgb(118,118,118)';
  flRCtx.fillRect(0, 0, 1024, 1024);
  flNCtx.fillStyle = 'rgb(128,128,255)';
  flNCtx.fillRect(0, 0, 1024, 1024);

  // Subtle floor traffic wear clouding & light mop-water variation
  for (let i = 0; i < 65; i++) {
    const cx = rng2() * 1024;
    const cy = rng2() * 1024;
    const rad = 50 + rng2() * 160;
    const g = flCtx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    const pick = rng2();
    if (pick < 0.4) {
      g.addColorStop(0, 'rgba(64,68,70,0.09)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
    } else if (pick < 0.65) {
      g.addColorStop(0, 'rgba(116,102,78,0.07)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      g.addColorStop(0, 'rgba(225,228,226,0.12)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
    }
    flCtx.fillStyle = g;
    flCtx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);

    const rg = flRCtx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    rg.addColorStop(0, pick < 0.65 ? 'rgba(176,176,176,0.28)' : 'rgba(82,82,82,0.24)');
    rg.addColorStop(1, 'rgba(118,118,118,0)');
    flRCtx.fillStyle = rg;
    flRCtx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }

  // Dense multi-tone epoxy terrazzo aggregate chips
  for (let i = 0; i < 6800; i++) {
    const x = rng2() * 1024;
    const y = rng2() * 1024;
    const w = 1.5 + rng2() * 4.6;
    const h = 1.5 + rng2() * 4.0;
    const pick = rng2();
    flCtx.fillStyle =
      pick < 0.34
        ? 'rgba(236,240,238,0.45)'
        : pick < 0.64
          ? 'rgba(58,64,68,0.34)'
          : pick < 0.86
            ? 'rgba(128,136,140,0.34)'
            : 'rgba(164,154,138,0.32)';
    flCtx.fillRect(x, y, w, h);
    const rv = Math.floor(96 + rng2() * 68);
    flRCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    flRCtx.fillRect(x, y, w + 1, h + 1);
  }

  // Realistic light rubber boot scuff arcs on high-traffic floor
  for (let s = 0; s < 75; s++) {
    const sx = rng2() * 1024;
    const sy = rng2() * 1024;
    const len = 14 + rng2() * 42;
    const ang = rng2() * Math.PI * 2;
    const isLightScratch = rng2() > 0.75;
    flCtx.strokeStyle = isLightScratch ? 'rgba(218,222,220,0.22)' : 'rgba(42,46,50,0.18)';
    flCtx.lineWidth = 1.8 + rng2() * 2.4;
    flCtx.beginPath();
    flCtx.moveTo(sx, sy);
    flCtx.quadraticCurveTo(
      sx + Math.cos(ang + 0.3) * len * 0.5,
      sy + Math.sin(ang + 0.3) * len * 0.5,
      sx + Math.cos(ang) * len,
      sy + Math.sin(ang) * len,
    );
    flCtx.stroke();
    flRCtx.strokeStyle = 'rgb(192,192,192)';
    flRCtx.lineWidth = 3;
    flRCtx.stroke();
  }

  // Concrete control/expansion joint cuts every 256px with subtle seam dirt
  for (let i = 0; i <= 1024; i += 256) {
    flCtx.fillStyle = 'rgba(64,68,68,0.11)';
    flCtx.fillRect(i - 6, 0, 12, 1024);
    flCtx.fillRect(0, i - 6, 1024, 12);
    flCtx.fillStyle = 'rgba(52,56,60,0.62)';
    flCtx.fillRect(i - 2, 0, 4, 1024);
    flCtx.fillRect(0, i - 2, 1024, 4);
    flNCtx.fillStyle = 'rgb(92,128,242)';
    flNCtx.fillRect(i - 2, 0, 4, 1024);
    flNCtx.fillStyle = 'rgb(128,92,242)';
    flNCtx.fillRect(0, i - 2, 1024, 4);
    flRCtx.fillStyle = 'rgb(210,210,210)';
    flRCtx.fillRect(i - 5, 0, 10, 1024);
    flRCtx.fillRect(0, i - 5, 1024, 10);
  }

  const epoxyFloorAlbedo = track(finalizeTex(flC, aniso, true, 1, 1, true));
  const epoxyFloorRoughness = track(finalizeTex(flRC, aniso, false, 1, 1, true));
  const epoxyFloorNormal = track(finalizeTex(flNC, aniso, false, 1, 1, true));

  // ===================== 3. 1024x1024 CLEAN INSTITUTIONAL 4x4 CERAMIC BATH TILE WITH SUBTLE GROUT WEAR =====================
  const [btC, btCtx] = makeCanvas(1024, 1024);
  const [btNC, btNCtx] = makeCanvas(1024, 1024);
  const [btRC, btRCtx] = makeCanvas(1024, 1024);
  btCtx.fillStyle = '#aeb8ba';
  btCtx.fillRect(0, 0, 1024, 1024);
  btNCtx.fillStyle = 'rgb(128,128,255)';
  btNCtx.fillRect(0, 0, 1024, 1024);
  btRCtx.fillStyle = 'rgb(76,76,76)';
  btRCtx.fillRect(0, 0, 1024, 1024);

  const tStep = 64;
  const rng3 = seededRand(8821);
  for (let y = 0; y < 1024; y += tStep) {
    const lowerGrime = y > 704 ? ((y - 704) / 320) * 12 : 0;
    for (let x = 0; x < 1024; x += tStep) {
      const d = Math.floor((rng3() - 0.5) * 14 - lowerGrime);
      btCtx.fillStyle = `rgb(${208 + d},${218 + d},${220 + d})`;
      btCtx.fillRect(x + 3, y + 3, tStep - 6, tStep - 6);
      if (rng3() > 0.65) {
        btCtx.fillStyle = 'rgba(112,120,118,0.12)';
        btCtx.fillRect(x + 4, y + tStep - 18, tStep - 8, 14);
        btRCtx.fillStyle = 'rgb(138,138,138)';
        btRCtx.fillRect(x + 4, y + tStep - 18, tStep - 8, 14);
      }

      btCtx.strokeStyle = y > 704 ? '#687274' : '#848e90';
      btCtx.lineWidth = 4;
      btCtx.strokeRect(x + 1, y + 1, tStep - 2, tStep - 2);

      btNCtx.fillStyle = 'rgb(128,92,240)';
      btNCtx.fillRect(x, y, tStep, 4);
      btNCtx.fillStyle = 'rgb(128,164,240)';
      btNCtx.fillRect(x, y + tStep - 4, tStep, 4);
      btNCtx.fillStyle = 'rgb(92,128,240)';
      btNCtx.fillRect(x, y, 4, tStep);
      btNCtx.fillStyle = 'rgb(164,128,240)';
      btNCtx.fillRect(x + tStep - 4, y, 4, tStep);

      btRCtx.fillStyle = 'rgb(198,198,198)';
      btRCtx.fillRect(x, y, tStep, 4);
      btRCtx.fillRect(x, y, 4, tStep);
    }
  }
  const bathTileAlbedo = track(finalizeTex(btC, aniso, true, 1, 1, true));
  const bathTileNormal = track(finalizeTex(btNC, aniso, false, 1, 1, true));
  const bathTileRoughness = track(finalizeTex(btRC, aniso, false, 1, 1, true));

  // ===================== 3B. CHARCOAL-SLATE 2x2 NON-SLIP INSTITUTIONAL QUARRY FLOOR TILE =====================
  const [qfC, qfCtx] = makeCanvas(512, 512);
  const [qfNC, qfNCtx] = makeCanvas(512, 512);
  const [qfRC, qfRCtx] = makeCanvas(512, 512);
  qfCtx.fillStyle = '#363c42';
  qfCtx.fillRect(0, 0, 512, 512);
  qfNCtx.fillStyle = 'rgb(128,128,255)';
  qfNCtx.fillRect(0, 0, 512, 512);
  qfRCtx.fillStyle = 'rgb(142,142,142)';
  qfRCtx.fillRect(0, 0, 512, 512);
  const qStep = 32;
  const rngQF = seededRand(9142);
  for (let y = 0; y < 512; y += qStep) {
    for (let x = 0; x < 512; x += qStep) {
      const d = Math.floor((rngQF() - 0.5) * 16);
      qfCtx.fillStyle = `rgb(${84 + d},${91 + d},${97 + d})`;
      qfCtx.fillRect(x + 2, y + 2, qStep - 4, qStep - 4);
      for (let sp = 0; sp < 10; sp++) {
        const sx = x + 3 + rngQF() * (qStep - 6);
        const sy = y + 3 + rngQF() * (qStep - 6);
        qfCtx.fillStyle = rngQF() > 0.5 ? 'rgba(170,178,184,0.22)' : 'rgba(34,38,42,0.24)';
        qfCtx.fillRect(sx, sy, 2, 2);
      }
      qfNCtx.fillStyle = 'rgb(128,98,242)';
      qfNCtx.fillRect(x, y, qStep, 2);
      qfNCtx.fillStyle = 'rgb(128,158,242)';
      qfNCtx.fillRect(x, y + qStep - 2, qStep, 2);
      qfNCtx.fillStyle = 'rgb(98,128,242)';
      qfNCtx.fillRect(x, y, 2, qStep);
      qfNCtx.fillStyle = 'rgb(158,128,242)';
      qfNCtx.fillRect(x + qStep - 2, y, 2, qStep);

      qfRCtx.fillStyle = 'rgb(208,208,208)';
      qfRCtx.fillRect(x, y, qStep, 2);
      qfRCtx.fillRect(x, y, 2, qStep);
    }
  }
  const quarryFloorAlbedo = track(finalizeTex(qfC, aniso, true, 1, 1, true));
  const quarryFloorNormal = track(finalizeTex(qfNC, aniso, false, 1, 1, true));
  const quarryFloorRoughness = track(finalizeTex(qfRC, aniso, false, 1, 1, true));

  // ===================== 4. BRUSHED STEEL ALBEDO, NORMAL & ROUGHNESS WITH SUBTLE CONTACT SMUDGES =====================
  const [ssAC, ssACtx] = makeCanvas(512, 512);
  const [ssNC, ssNCtx] = makeCanvas(512, 512);
  const [ssRC, ssRCtx] = makeCanvas(512, 512);
  const rngSS = seededRand(3044);
  ssACtx.fillStyle = '#e0e4e7';
  ssACtx.fillRect(0, 0, 512, 512);
  ssNCtx.fillStyle = 'rgb(128,128,255)';
  ssNCtx.fillRect(0, 0, 512, 512);
  ssRCtx.fillStyle = 'rgb(88,88,88)';
  ssRCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const streak = Math.floor((rngSS() - 0.5) * 32);
    const av = 224 + Math.floor(streak * 0.35);
    ssACtx.fillStyle = `rgb(${av},${av + 1},${av + 2})`;
    ssACtx.fillRect(0, y, 512, 1);
    ssRCtx.fillStyle = `rgb(${88 + streak},${88 + streak},${88 + streak})`;
    ssRCtx.fillRect(0, y, 512, 1);
    const ny = 128 + Math.floor((rngSS() - 0.5) * 24);
    ssNCtx.fillStyle = `rgb(128,${ny},248)`;
    ssNCtx.fillRect(0, y, 512, 1);
  }
  // Subtle fingerprint/hand wear on brushed stainless without oversized blotches
  for (let sm = 0; sm < 24; sm++) {
    const sx = rngSS() * 512;
    const sy = rngSS() * 512;
    const r = 10 + rngSS() * 18;
    const ag = ssACtx.createRadialGradient(sx, sy, 2, sx, sy, r);
    ag.addColorStop(0, 'rgba(96,102,106,0.045)');
    ag.addColorStop(1, 'rgba(0,0,0,0)');
    ssACtx.fillStyle = ag;
    ssACtx.fillRect(sx - r, sy - r, r * 2, r * 2);

    const g = ssRCtx.createRadialGradient(sx, sy, 2, sx, sy, r);
    g.addColorStop(0, 'rgba(140,140,140,0.22)');
    g.addColorStop(1, 'rgba(88,88,88,0)');
    ssRCtx.fillStyle = g;
    ssRCtx.fillRect(sx - r, sy - r, r * 2, r * 2);
  }
  const weatheredSteelAlbedo = track(finalizeTex(ssAC, aniso, true, 1, 1, true));
  const stainlessBrushedNormal = track(finalizeTex(ssNC, aniso, false, 1, 1, true));
  const stainlessBrushedRoughness = track(finalizeTex(ssRC, aniso, false, 1, 1, true));

  // ===================== 4B. AAA TOOL-RESISTANT PAINTED PRISON BAR STEEL (HAMMERED ENAMEL, HAND-WORN POLISH & BARE-STEEL SCRATCHES) =====================
  const [pbAC, pbACtx] = makeCanvas(512, 512);
  const [pbNC, pbNCtx] = makeCanvas(512, 512);
  const [pbRC, pbRCtx] = makeCanvas(512, 512);
  const rngPB = seededRand(9941);

  // Neutral-bright multi-coat detention enamel base so material .color cleanly governs gunmetal/slate values without crushing to black
  const pbGrad = pbACtx.createLinearGradient(0, 0, 0, 512);
  pbGrad.addColorStop(0.0, '#b9c3cd');
  pbGrad.addColorStop(0.18, '#c7d0d9');
  pbGrad.addColorStop(0.5, '#d5dde6'); // subtle hand-polished grab zone
  pbGrad.addColorStop(0.82, '#c5ced7');
  pbGrad.addColorStop(1.0, '#b3bdc7');
  pbACtx.fillStyle = pbGrad;
  pbACtx.fillRect(0, 0, 512, 512);

  pbNCtx.fillStyle = 'rgb(128,128,255)';
  pbNCtx.fillRect(0, 0, 512, 512);

  const pbRGrad = pbRCtx.createLinearGradient(0, 0, 0, 512);
  pbRGrad.addColorStop(0.0, 'rgb(132,132,132)');
  pbRGrad.addColorStop(0.25, 'rgb(108,108,108)');
  pbRGrad.addColorStop(0.5, 'rgb(82,82,82)'); // smoother hand-rubbed enamel in center
  pbRGrad.addColorStop(0.75, 'rgb(112,112,112)');
  pbRGrad.addColorStop(1.0, 'rgb(138,138,138)');
  pbRCtx.fillStyle = pbRGrad;
  pbRCtx.fillRect(0, 0, 512, 512);

  // Fine commercial powder-coat paint micro-stipple
  for (let d = 0; d < 2800; d++) {
    const dx = rngPB() * 512;
    const dy = rngPB() * 512;
    const dr = 1.0 + rngPB() * 2.6;
    const light = rngPB() > 0.5;
    pbACtx.fillStyle = light ? 'rgba(218,228,238,0.045)' : 'rgba(32,38,46,0.04)';
    pbACtx.beginPath();
    pbACtx.arc(dx, dy, dr, 0, Math.PI * 2);
    pbACtx.fill();

    const nx = 128 + (light ? 16 : -16);
    const ny = 128 + (light ? 12 : -12);
    pbNCtx.fillStyle = `rgb(${nx},${ny},246)`;
    pbNCtx.fillRect(dx, dy, dr * 1.1, dr * 1.1);

    const rv = light ? 96 : 144;
    pbRCtx.fillStyle = `rgba(${rv},${rv},${rv},0.28)`;
    pbRCtx.fillRect(dx, dy, dr * 1.4, dr * 1.4);
  }

  // Fine metallic wear scuffs, handcuff/key dings & bare-steel edge scratches
  for (let sc = 0; sc < 160; sc++) {
    const sx = rngPB() * 512;
    const sy = rngPB() * 512;
    const len = 8 + rngPB() * 36;
    const ang = (rngPB() - 0.5) * 1.4 + (rngPB() > 0.5 ? 0 : Math.PI * 0.5);
    const ex = sx + Math.cos(ang) * len;
    const ey = sy + Math.sin(ang) * len;
    const bareSteel = rngPB() > 0.42;

    pbACtx.strokeStyle = bareSteel ? 'rgba(224,234,244,0.34)' : 'rgba(36,42,50,0.28)';
    pbACtx.lineWidth = bareSteel ? 0.9 + rngPB() * 1.2 : 1.2 + rngPB() * 1.6;
    pbACtx.beginPath();
    pbACtx.moveTo(sx, sy);
    pbACtx.lineTo(ex, ey);
    pbACtx.stroke();

    pbRCtx.strokeStyle = bareSteel ? 'rgb(42,42,42)' : 'rgb(172,172,172)';
    pbRCtx.lineWidth = 1.6;
    pbRCtx.beginPath();
    pbRCtx.moveTo(sx, sy);
    pbRCtx.lineTo(ex, ey);
    pbRCtx.stroke();

    pbNCtx.strokeStyle = bareSteel ? 'rgb(154,112,240)' : 'rgb(108,144,240)';
    pbNCtx.lineWidth = 1.4;
    pbNCtx.beginPath();
    pbNCtx.moveTo(sx, sy);
    pbNCtx.lineTo(ex, ey);
    pbNCtx.stroke();
  }

  // Subtle dark grease/weld-seam grime bands near top & bottom collar joints
  for (const bandY of [0, 488]) {
    const wg = pbACtx.createLinearGradient(0, bandY, 0, bandY + 24);
    wg.addColorStop(0, bandY === 0 ? 'rgba(22,26,32,0.34)' : 'rgba(22,26,32,0)');
    wg.addColorStop(1, bandY === 0 ? 'rgba(22,26,32,0)' : 'rgba(22,26,32,0.34)');
    pbACtx.fillStyle = wg;
    pbACtx.fillRect(0, bandY, 512, 24);
  }

  const paintedBarSteelAlbedo = track(finalizeTex(pbAC, aniso, true, 1, 2));
  const paintedBarSteelNormal = track(finalizeTex(pbNC, aniso, false, 1, 2));
  const paintedBarSteelRoughness = track(finalizeTex(pbRC, aniso, false, 1, 2));

  // ===================== 5. PRISMATIC CAGED FLUORESCENT TROFFER DIFFUSER =====================
  const [trC, trCtx] = makeCanvas(512, 256);
  trCtx.fillStyle = '#e8fbf7';
  trCtx.fillRect(0, 0, 512, 256);
  // Two internal T8 fluorescent tubes glowing brightest along centerlines
  for (const ty of [78, 178]) {
    const lg = trCtx.createLinearGradient(0, ty - 48, 0, ty + 48);
    lg.addColorStop(0, 'rgba(205,232,226,0)');
    lg.addColorStop(0.5, 'rgba(255,255,255,0.95)');
    lg.addColorStop(1, 'rgba(205,232,226,0)');
    trCtx.fillStyle = lg;
    trCtx.fillRect(0, ty - 48, 512, 96);
  }
  // Prismatic acrylic diamond cell pattern + security wire mesh overlay
  trCtx.strokeStyle = 'rgba(140,168,164,0.32)';
  trCtx.lineWidth = 2;
  for (let x = 0; x < 512; x += 16) {
    trCtx.beginPath();
    trCtx.moveTo(x, 0);
    trCtx.lineTo(x, 256);
    trCtx.stroke();
  }
  for (let y = 0; y < 256; y += 16) {
    trCtx.beginPath();
    trCtx.moveTo(0, y);
    trCtx.lineTo(512, y);
    trCtx.stroke();
  }
  // Heavy institutional steel security baffle crossbars
  trCtx.fillStyle = 'rgba(42,50,58,0.78)';
  for (const bx of [128, 256, 384]) {
    trCtx.fillRect(bx - 4, 0, 8, 256);
  }
  trCtx.strokeStyle = '#2b333c';
  trCtx.lineWidth = 14;
  trCtx.strokeRect(7, 7, 498, 242);
  const trofferLensAlbedo = track(finalizeTex(trC, aniso, true, 1, 1));

  // ===================== 6. 1973 PONTIAC BUFF-BROWN EXTERIOR BRICK (WORLD-UV TILED) =====================
  const [brC, brCtx] = makeCanvas(512, 512);
  const [brNC, brNCtx] = makeCanvas(512, 512);
  const [brRC, brRCtx] = makeCanvas(512, 512);
  const rng4 = seededRand(1201);
  brCtx.fillStyle = '#6f6960';
  brCtx.fillRect(0, 0, 512, 512);
  brNCtx.fillStyle = 'rgb(128,128,255)';
  brNCtx.fillRect(0, 0, 512, 512);
  brRCtx.fillStyle = 'rgb(236,236,236)';
  brRCtx.fillRect(0, 0, 512, 512);

  // Sandy lime mortar grit
  for (let m = 0; m < 4500; m++) {
    const shade = Math.floor(94 + rng4() * 34);
    brCtx.fillStyle = `rgba(${shade + 6},${shade},${shade - 8},0.35)`;
    brCtx.fillRect(rng4() * 512, rng4() * 512, 2, 2);
  }

  const bRows = 16;
  const bCols = 8;
  const brH = 512 / bRows;
  const brW = 512 / bCols;
  for (let r = 0; r < bRows; r++) {
    const ox = (r % 2) * (brW * 0.5);
    for (let c = -1; c <= bCols; c++) {
      const x = c * brW + ox;
      const y = r * brH;
      const tone = rng4();
      const isClinker = rng4() > 0.84;
      const R = isClinker ? Math.floor(108 + tone * 24) : Math.floor(138 + tone * 34);
      const G = isClinker ? Math.floor(84 + tone * 20) : Math.floor(108 + tone * 26);
      const B = isClinker ? Math.floor(66 + tone * 16) : Math.floor(82 + tone * 22);

      // Subtle bevel edge gradient across brick face
      const bg = brCtx.createLinearGradient(x + 2, y + 2, x + 2, y + brH - 2);
      bg.addColorStop(0, `rgb(${Math.min(255, R + 10)},${Math.min(255, G + 8)},${Math.min(255, B + 6)})`);
      bg.addColorStop(0.55, `rgb(${R},${G},${B})`);
      bg.addColorStop(1, `rgb(${Math.max(0, R - 14)},${Math.max(0, G - 12)},${Math.max(0, B - 10)})`);
      brCtx.fillStyle = bg;
      brCtx.fillRect(x + 2, y + 2, brW - 4, brH - 4);

      // Sand-molded kiln pitting & aggregate speckles per brick
      for (let sp = 0; sp < 14; sp++) {
        const sx = x + 3 + rng4() * (brW - 7);
        const sy = y + 3 + rng4() * (brH - 7);
        brCtx.fillStyle = rng4() > 0.5 ? 'rgba(38,28,20,0.2)' : 'rgba(218,196,170,0.16)';
        brCtx.fillRect(sx, sy, 2 + rng4() * 3, 1.5);
      }

      const rgh = Math.floor(178 + (1 - tone) * 32);
      brRCtx.fillStyle = `rgb(${rgh},${rgh},${rgh})`;
      brRCtx.fillRect(x + 2, y + 2, brW - 4, brH - 4);

      // Crisp recessed mortar joints in normal map
      brNCtx.fillStyle = 'rgb(128,84,238)';
      brNCtx.fillRect(x, y, brW, 3);
      brNCtx.fillStyle = 'rgb(128,170,238)';
      brNCtx.fillRect(x, y + brH - 2, brW, 2);
      brNCtx.fillStyle = 'rgb(86,128,238)';
      brNCtx.fillRect(x, y, 3, brH);
      brNCtx.fillStyle = 'rgb(168,128,238)';
      brNCtx.fillRect(x + brW - 2, y, 2, brH);
    }
  }
  const pontiacBrickAlbedo = track(finalizeTex(brC, aniso, true, 1, 1, true));
  const pontiacBrickNormal = track(finalizeTex(brNC, aniso, false, 1, 1, true));
  const pontiacBrickRoughness = track(finalizeTex(brRC, aniso, false, 1, 1, true));

  // ===================== 7. LIGHTLY WORN PRECAST & CELL BENCH CONCRETE =====================
  const [pcC, pcCtx] = makeCanvas(512, 512);
  const rng5 = seededRand(9012);
  pcCtx.fillStyle = '#b9b7af';
  pcCtx.fillRect(0, 0, 512, 512);
  // Subtle weathered tonal blotches & broom-trowel variation
  for (let gIdx = 0; gIdx < 22; gIdx++) {
    const gx = rng5() * 512;
    const gy = rng5() * 512;
    const gr = 36 + rng5() * 88;
    const gg = pcCtx.createRadialGradient(gx, gy, 4, gx, gy, gr);
    gg.addColorStop(0, gIdx % 2 === 0 ? 'rgba(72,70,64,0.12)' : 'rgba(218,216,210,0.10)');
    gg.addColorStop(1, 'rgba(0,0,0,0)');
    pcCtx.fillStyle = gg;
    pcCtx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
  }
  for (let i = 0; i < 3600; i++) {
    const shade = Math.floor(150 + rng5() * 54);
    pcCtx.fillStyle = `rgba(${shade},${shade - 1},${shade - 4},0.22)`;
    pcCtx.fillRect(rng5() * 512, rng5() * 512, 2 + rng5() * 8, 1.5 + rng5() * 3);
  }
  // Fine brushed expansion joint border (tiling concrete slab panels)
  pcCtx.strokeStyle = 'rgba(74,74,70,0.34)';
  pcCtx.lineWidth = 3;
  pcCtx.strokeRect(1.5, 1.5, 509, 509);
  const precastConcreteAlbedo = track(finalizeTex(pcC, aniso, true, 1, 1, true));

  // ===================== 7B. WEATHERED MICHIGAN ASPHALT PAVEMENT & ROOF MEMBRANE =====================
  const [asC, asCtx] = makeCanvas(512, 512);
  const [asRC, asRCtx] = makeCanvas(512, 512);
  const rngAs = seededRand(4821);
  asCtx.fillStyle = '#23272d';
  asCtx.fillRect(0, 0, 512, 512);
  asRCtx.fillStyle = 'rgb(208,208,208)';
  asRCtx.fillRect(0, 0, 512, 512);
  for (let p = 0; p < 24; p++) {
    const px = rngAs() * 512;
    const py = rngAs() * 512;
    const pr = 40 + rngAs() * 96;
    const ag = asCtx.createRadialGradient(px, py, 6, px, py, pr);
    ag.addColorStop(0, p % 2 === 0 ? 'rgba(18,21,26,0.28)' : 'rgba(54,59,66,0.2)');
    ag.addColorStop(1, 'rgba(0,0,0,0)');
    asCtx.fillStyle = ag;
    asCtx.fillRect(px - pr, py - pr, pr * 2, pr * 2);

    const rg = asRCtx.createRadialGradient(px, py, 6, px, py, pr);
    rg.addColorStop(0, p % 3 === 0 ? 'rgba(132,132,132,0.36)' : 'rgba(228,228,228,0.3)');
    rg.addColorStop(1, 'rgba(208,208,208,0)');
    asRCtx.fillStyle = rg;
    asRCtx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
  }
  for (let i = 0; i < 9000; i++) {
    const ax = rngAs() * 512;
    const ay = rngAs() * 512;
    const gShade = Math.floor(24 + rngAs() * 44);
    asCtx.fillStyle = `rgba(${gShade},${gShade + 2},${gShade + 5},0.55)`;
    asCtx.fillRect(ax, ay, 2, 2);
    const rShade = Math.floor(160 + rngAs() * 82);
    asRCtx.fillStyle = `rgba(${rShade},${rShade},${rShade},0.45)`;
    asRCtx.fillRect(ax, ay, 2, 2);
  }
  const asphaltAlbedo = track(finalizeTex(asC, aniso, true, 1, 1, true));
  const asphaltRoughness = track(finalizeTex(asRC, aniso, false, 1, 1, true));

  // ===================== 8. MINERAL-FIBER 2x2 ACOUSTIC DROP-CEILING GRID (CRISP FISSURES & T-BARS) =====================
  const [cgC, cgCtx] = makeCanvas(512, 512);
  const [cgNC, cgNCtx] = makeCanvas(512, 512);
  const rngCG = seededRand(7741);
  cgCtx.fillStyle = '#e0e2dc';
  cgCtx.fillRect(0, 0, 512, 512);
  cgNCtx.fillStyle = 'rgb(128,128,255)';
  cgNCtx.fillRect(0, 0, 512, 512);
  // Individual 128x128 acoustic mineral-fiber ceiling panels with subtle per-tile variance (no fake polka-dot spots)
  for (let ty = 0; ty < 4; ty++) {
    for (let tx = 0; tx < 4; tx++) {
      const x0 = tx * 128;
      const y0 = ty * 128;
      const tileTone = Math.floor(226 + (rngCG() - 0.5) * 9);
      const warmShift = rngCG() > 0.6 ? 3 : 1;
      cgCtx.fillStyle = `rgb(${tileTone + 1},${tileTone + 1},${tileTone - warmShift})`;
      cgCtx.fillRect(x0 + 3, y0 + 3, 122, 122);

      // Authentic subtle perimeter reveal bevel shadow inside T-bar frame
      cgCtx.strokeStyle = 'rgba(84,88,86,0.12)';
      cgCtx.lineWidth = 3;
      cgCtx.strokeRect(x0 + 5, y0 + 5, 118, 118);
    }
  }
  // Fine acoustic mineral-fiber fissures & pinholes
  for (let i = 0; i < 4600; i++) {
    const x = rngCG() * 512;
    const y = rngCG() * 512;
    const isFissure = rngCG() > 0.84;
    cgCtx.fillStyle = rngCG() > 0.4 ? 'rgba(98,104,102,0.22)' : 'rgba(246,248,244,0.2)';
    cgCtx.fillRect(x, y, isFissure ? 4 + rngCG() * 5 : 1.5, 1.5);
  }
  // Clean painted aluminum T-bar drop-grid rails + recessed shadow
  for (let i = 0; i <= 512; i += 128) {
    cgCtx.fillStyle = '#9aa1a4';
    cgCtx.fillRect(i - 3, 0, 6, 512);
    cgCtx.fillRect(0, i - 3, 512, 6);
    cgCtx.fillStyle = '#cfd5d4';
    cgCtx.fillRect(i - 1, 0, 2, 512);
    cgCtx.fillRect(0, i - 1, 512, 2);

    cgNCtx.fillStyle = 'rgb(104,128,242)';
    cgNCtx.fillRect(i - 3, 0, 6, 512);
    cgNCtx.fillStyle = 'rgb(128,104,242)';
    cgNCtx.fillRect(0, i - 3, 512, 6);
  }
  const ceilingGridAlbedo = track(finalizeTex(cgC, aniso, true, 1, 1, true));
  const ceilingGridNormal = track(finalizeTex(cgNC, aniso, false, 1, 1, true));

  // ===================== 9. YELLOW FLOOR SAFETY LINE WITH CRISP REPEATING STENCIL & BOOT SCUFFS =====================
  const [hzC, hzCtx] = makeCanvas(1024, 128);
  hzCtx.fillStyle = '#c49624';
  hzCtx.fillRect(0, 0, 1024, 128);
  // Subtle dark border stripes top & bottom with diagonal caution ticks
  hzCtx.fillStyle = '#20242a';
  hzCtx.fillRect(0, 0, 1024, 14);
  hzCtx.fillRect(0, 114, 1024, 14);
  for (let x = -64; x < 1088; x += 64) {
    hzCtx.beginPath();
    hzCtx.moveTo(x, 14);
    hzCtx.lineTo(x + 20, 14);
    hzCtx.lineTo(x + 6, 30);
    hzCtx.lineTo(x - 14, 30);
    hzCtx.closePath();
    hzCtx.fill();
  }
  hzCtx.fillStyle = '#1b1f25';
  hzCtx.font = 'bold 34px monospace';
  hzCtx.textAlign = 'center';
  hzCtx.textBaseline = 'middle';
  hzCtx.fillText('STAND BEHIND LINE  ·  WAIT TO BE CALLED', 512, 72, 920);
  // Realistic floor wear & boot scuffs bleeding through yellow traffic paint
  const rngH = seededRand(612);
  for (let i = 0; i < 320; i++) {
    hzCtx.fillStyle = rngH() > 0.55 ? 'rgba(34,38,42,0.24)' : 'rgba(156,160,162,0.34)';
    hzCtx.fillRect(rngH() * 1024, rngH() * 128, 4 + rngH() * 18, 2 + rngH() * 5);
  }
  const hazardLineAlbedo = track(finalizeTex(hzC, aniso, true, 5, 1, true));

  // ===================== 10. AUTHENTIC OAKLAND COUNTY SHERIFF MUGSHOT HEIGHT CHART =====================
  const [msC, msCtx] = makeCanvas(512, 768);
  msCtx.fillStyle = '#cfd2d0';
  msCtx.fillRect(0, 0, 512, 768);
  // Subtle shoulder/head smudge grime down the center of the height chart where thousands of arrestees stood
  const chartGrime = msCtx.createRadialGradient(256, 380, 20, 256, 380, 220);
  chartGrime.addColorStop(0, 'rgba(64,62,54,0.24)');
  chartGrime.addColorStop(1, 'rgba(0,0,0,0)');
  msCtx.fillStyle = chartGrime;
  msCtx.fillRect(0, 82, 512, 686);
  msCtx.fillStyle = '#162338';
  msCtx.fillRect(0, 0, 512, 82);
  msCtx.fillStyle = '#e2e8f0';
  msCtx.font = 'bold 24px sans-serif';
  msCtx.textAlign = 'center';
  msCtx.fillText("OAKLAND COUNTY SHERIFF'S OFFICE", 256, 34, 480);
  msCtx.font = '600 15px monospace';
  msCtx.fillStyle = '#d4a017';
  msCtx.fillText('PONTIAC, MICHIGAN · BOOKING & IDENTIFICATION', 256, 60, 480);

  for (let inches = 54; inches <= 78; inches++) {
    const frac = (78 - inches) / 24;
    const y = 112 + frac * 612;
    const isFoot = inches % 12 === 0;
    const isHalf = inches % 6 === 0;
    msCtx.strokeStyle = isFoot ? '#0f172a' : isHalf ? '#334155' : '#64748b';
    msCtx.lineWidth = isFoot ? 4 : isHalf ? 2.5 : 1.2;
    msCtx.beginPath();
    msCtx.moveTo(24, y);
    msCtx.lineTo(488, y);
    msCtx.stroke();

    if (inches % 2 === 0) {
      const ft = Math.floor(inches / 12);
      const rem = inches % 12;
      msCtx.fillStyle = '#0f172a';
      msCtx.font = isFoot ? 'bold 20px monospace' : '15px monospace';
      msCtx.textAlign = 'left';
      msCtx.fillText(`${ft}'${rem}"`, 30, y - 5);
      msCtx.textAlign = 'right';
      msCtx.fillText(`${ft}'${rem}"`, 482, y - 5);
    }
  }
  const mugshotChartMap = track(finalizeTex(msC, aniso, true, 1, 1));

  // ===================== 11. WEATHERED INSTITUTIONAL SIGNAGE (CLAMPED ZERO-OVERFLOW) =====================
  const makeSignTex = (
    w: number,
    h: number,
    bg: string,
    border: string,
    title: string,
    sub: string,
    titleCol = '#e2e6ea',
    subCol = '#d4a017',
  ): THREE.CanvasTexture => {
    const [c, ctx] = makeCanvas(w, h);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // Aged grime border vignette & enamel scratches
    ctx.strokeStyle = 'rgba(12,14,16,0.45)';
    ctx.lineWidth = 18;
    ctx.strokeRect(0, 0, w, h);
    ctx.strokeStyle = border;
    ctx.lineWidth = 7;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    // Corner tamper-proof screw heads with rust drip streaks bleeding downward
    for (const [rx, ry] of [
      [22, 22],
      [w - 22, 22],
      [22, h - 22],
      [w - 22, h - 22],
    ]) {
      ctx.fillStyle = 'rgba(108,64,28,0.45)';
      ctx.fillRect(rx - 3, ry, 6, 22);
      ctx.fillStyle = '#8b95a1';
      ctx.beginPath();
      ctx.arc(rx, ry, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const maxW = w - 64;
    ctx.fillStyle = titleCol;
    ctx.font = `bold ${Math.round(h * 0.27)}px sans-serif`;
    ctx.fillText(title, w * 0.5, sub ? h * 0.37 : h * 0.52, maxW);
    if (sub) {
      ctx.fillStyle = subCol;
      ctx.font = `600 ${Math.round(h * 0.16)}px monospace`;
      ctx.fillText(sub, w * 0.5, h * 0.72, maxW);
    }
    return track(finalizeTex(c, aniso, true, 1, 1));
  };

  const bookingSignMainMap = makeSignTex(
    1024,
    192,
    '#1b283b',
    '#b89238',
    'OAKLAND COUNTY JAIL · BOOKING & RECEIVING',
    'CORRECTIVE SERVICES DIVISION · STAND BEHIND YELLOW LINE',
    '#d8dee4',
    '#c49d3b',
  );
  const windowHeader1Map = makeSignTex(512, 128, '#232e3e', '#637182', 'WINDOW 1 · CHECK-IN', 'NEW ARRESTS & INTAKE', '#d8dee4', '#b89438');
  const windowHeader2Map = makeSignTex(512, 128, '#232e3e', '#637182', 'WINDOW 2 · PROPERTY', 'ID · VALUABLES · INVENTORY', '#d8dee4', '#b89438');
  const windowHeader3Map = makeSignTex(
    512,
    128,
    '#232e3e',
    '#637182',
    'WINDOW 3 · BOND / CLASS',
    'MEDICAL CLEARANCE & RELEASE',
    '#d8dee4',
    '#b89438',
  );
  const exteriorSignMap = makeSignTex(
    1024,
    220,
    '#182334',
    '#b38c38',
    "OAKLAND COUNTY SHERIFF'S OFFICE",
    'MAIN JAIL · 1ST FLOOR INTAKE & SALLY PORT · 1201 N. TELEGRAPH RD',
    '#dce1e6',
    '#c49d3b',
  );
  const roomSignClothingMap = makeSignTex(
    512,
    128,
    '#222d3d',
    '#b38832',
    'PROPERTY & DRESS-IN',
    'CLOTHING COUNTER · 2 CHANGING ROOMS',
    '#d8dee4',
    '#c49d3b',
  );
  const roomSignBathroomMap = makeSignTex(
    512,
    128,
    '#222d3d',
    '#527f99',
    'INTAKE RESTROOM',
    'SUPERVISED ACCESS ONLY',
    '#d8dee4',
    '#8db4cc',
  );
  const roomSignSallyPortMap = makeSignTex(
    512,
    128,
    '#682022',
    '#b88c32',
    'SECURITY AIRLOCK',
    'SALLY PORT ENTRY · SECURE WEAPONS OUTSIDE',
    '#e4e2de',
    '#d1a947',
  );

  const cellLabels: Array<[string, string]> = [
    ['HOLDING TANK 1', 'MALE INTAKE · CAP 18'],
    ['HOLDING TANK 2', 'GENERAL STAGING · CAP 18'],
    ['HOLDING TANK 3', 'MAIN BULLPEN · CAP 28'],
    ['INITIAL INTAKE WAIT', 'SIT HERE UNTIL CALLED TO DESK'],
    ['CELL CORRIDOR', 'TANKS 2 & 3 · TO FRONT DESK'],
    ['PHOTO WAIT CELL', 'WAIT HERE FOR MUGSHOT & LIVESCAN'],
    ['CHANGING ROOM 1', 'INMATE DRESS-IN BOOTH'],
    ['CHANGING ROOM 2', 'INMATE DRESS-IN BOOTH'],
  ];
  const cellNumberMaps = cellLabels.map(([t, s]) =>
    makeSignTex(384, 128, '#1f2937', '#94a3b8', t, s, '#f8fafc', '#cbd5e1'),
  );

  // ===================== 12. CCTV SECURITY MONITOR WALL (6 LIVE CAMERA FEEDS) =====================
  const [tvC, tvCtx] = makeCanvas(512, 256);
  tvCtx.fillStyle = '#070a10';
  tvCtx.fillRect(0, 0, 512, 256);
  const camNames = [
    'CAM-01 SALLY PORT',
    'CAM-02 BOOKING HALL',
    'CAM-03 TANK 1',
    'CAM-04 TANK 2',
    'CAM-05 DRESS-IN',
    'CAM-06 CORRIDOR',
  ];
  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 8 + col * 168;
    const y = 8 + row * 124;
    tvCtx.fillStyle = '#142029';
    tvCtx.fillRect(x, y, 160, 114);
    tvCtx.strokeStyle = '#335266';
    tvCtx.lineWidth = 1.5;
    tvCtx.strokeRect(x + 2, y + 2, 156, 110);
    // Perspective room wireframe + subtle scanlines
    tvCtx.beginPath();
    tvCtx.moveTo(x + 2, y + 2);
    tvCtx.lineTo(x + 42, y + 36);
    tvCtx.moveTo(x + 158, y + 2);
    tvCtx.lineTo(x + 118, y + 36);
    tvCtx.moveTo(x + 2, y + 112);
    tvCtx.lineTo(x + 42, y + 82);
    tvCtx.moveTo(x + 158, y + 112);
    tvCtx.lineTo(x + 118, y + 82);
    tvCtx.strokeRect(x + 42, y + 36, 76, 46);
    tvCtx.stroke();
    tvCtx.fillStyle = 'rgba(255,255,255,0.04)';
    for (let sl = y + 4; sl < y + 110; sl += 4) {
      tvCtx.fillRect(x + 2, sl, 156, 1);
    }
    tvCtx.fillStyle = '#86efac';
    tvCtx.font = 'bold 10px monospace';
    tvCtx.fillText(camNames[i], x + 7, y + 15);
    tvCtx.fillStyle = '#f87171';
    tvCtx.fillText('REC ●', x + 120, y + 15);
    tvCtx.fillStyle = '#94a3b8';
    tvCtx.font = '9px monospace';
    tvCtx.fillText('02:47:18 AM', x + 7, y + 106);
  }
  const cctvMonitorWallMap = track(finalizeTex(tvC, aniso, true, 1, 1));

  // ===================== 13. CLEMIS / JAIL MANAGEMENT SYSTEM TERMINAL SCREEN =====================
  const [dtC, dtCtx] = makeCanvas(512, 384);
  dtCtx.fillStyle = '#0c1526';
  dtCtx.fillRect(0, 0, 512, 384);
  dtCtx.fillStyle = '#1e40af';
  dtCtx.fillRect(0, 0, 512, 42);
  dtCtx.fillStyle = '#ffffff';
  dtCtx.font = 'bold 18px monospace';
  dtCtx.fillText('CLEMIS · OAKLAND COUNTY JMS v6.4', 14, 27);
  dtCtx.fillStyle = '#172542';
  dtCtx.fillRect(14, 56, 232, 162);
  dtCtx.fillRect(262, 56, 236, 162);
  dtCtx.fillRect(14, 232, 484, 136);
  dtCtx.fillStyle = '#93c5fd';
  dtCtx.font = 'bold 14px monospace';
  dtCtx.fillText('ACTIVE INTAKE DOCKET', 24, 80);
  dtCtx.fillStyle = '#e2e8f0';
  dtCtx.font = '13px monospace';
  dtCtx.fillText('CASE #: OC-26-04182', 24, 108);
  dtCtx.fillText('HOLDING CAP: 68 / 109', 24, 132);
  dtCtx.fillText('TANK 1: 18   TANK 2: 21', 24, 156);
  dtCtx.fillText('TANK 3: 14   OBS 4: 02', 24, 180);
  dtCtx.fillStyle = '#4ade80';
  dtCtx.font = 'bold 13px monospace';
  dtCtx.fillText('LIVESCAN AFIS: ONLINE', 274, 86);
  dtCtx.fillText('SALLY PORT: INTERLOCKED', 274, 114);
  dtCtx.fillText('DOOR MATRIX: ALL SECURE', 274, 142);
  dtCtx.fillStyle = '#fbbf24';
  dtCtx.fillText('PROP BAG ID: OC-99412', 274, 178);
  dtCtx.fillStyle = '#cbd5e1';
  dtCtx.fillText('RECENT LOG: [02:44] ARRESTEE CHECK-IN WIN-1', 24, 262);
  dtCtx.fillText('RECENT LOG: [02:45] PROPERTY INVENTORY SEALED', 24, 288);
  dtCtx.fillText('RECENT LOG: [02:46] DRESS-IN ASSIGNED TANK 2', 24, 314);
  dtCtx.fillText('RECENT LOG: [02:47] LIVESCAN PRINTS VERIFIED', 24, 340);
  const desktopTerminalMap = track(finalizeTex(dtC, aniso, true, 1, 1));

  // ===================== 14. BOOKING HALL GLASS-ENCLOSED INSTITUTIONAL BULLETIN BOARD =====================
  const [bbC, bbCtx] = makeCanvas(512, 384);
  bbCtx.fillStyle = '#6f5c49'; // institutional cork backing
  bbCtx.fillRect(0, 0, 512, 384);
  bbCtx.fillStyle = '#152238';
  bbCtx.fillRect(14, 14, 484, 42);
  bbCtx.fillStyle = '#fbbf24';
  bbCtx.font = 'bold 18px sans-serif';
  bbCtx.textAlign = 'center';
  bbCtx.fillText('OAKLAND COUNTY JAIL · INMATE INTAKE NOTICES', 256, 41, 460);

  const sheets: Array<{ x: number; y: number; w: number; h: number; hdr: string; col: string }> = [
    { x: 22, y: 72, w: 142, h: 138, hdr: 'BOND & BAIL INFO', col: '#1e3a8a' },
    { x: 184, y: 72, w: 142, h: 138, hdr: '3-MIN PHONE RULES', col: '#065f46' },
    { x: 346, y: 72, w: 142, h: 138, hdr: 'CONTRABAND LAW', col: '#991b1b' },
    { x: 22, y: 226, w: 222, h: 138, hdr: 'PROPERTY RECEIPT NOTICE', col: '#334155' },
    { x: 264, y: 226, w: 224, h: 138, hdr: 'VIDEO ARRAIGNMENT RIGHTS', col: '#1e293b' },
  ];
  sheets.forEach((s) => {
    bbCtx.fillStyle = '#f1f5f9';
    bbCtx.fillRect(s.x, s.y, s.w, s.h);
    bbCtx.fillStyle = s.col;
    bbCtx.fillRect(s.x, s.y, s.w, 24);
    bbCtx.fillStyle = '#ffffff';
    bbCtx.font = 'bold 11px sans-serif';
    bbCtx.textAlign = 'center';
    bbCtx.fillText(s.hdr, s.x + s.w * 0.5, s.y + 16, s.w - 8);
    bbCtx.fillStyle = '#475569';
    for (let ly = s.y + 36; ly < s.y + s.h - 10; ly += 12) {
      bbCtx.fillRect(s.x + 10, ly, s.w - 20 - ((ly * 7) % 28), 4);
    }
  });
  const bulletinBoardMap = track(finalizeTex(bbC, aniso, true, 1, 1));

  // ===================== 15. RED LED DIGITAL WALL CLOCK =====================
  const [ckC, ckCtx] = makeCanvas(256, 96);
  ckCtx.fillStyle = '#090b10';
  ckCtx.fillRect(0, 0, 256, 96);
  ckCtx.strokeStyle = '#334155';
  ckCtx.lineWidth = 6;
  ckCtx.strokeRect(3, 3, 250, 90);
  ckCtx.fillStyle = '#ef4444';
  ckCtx.font = 'bold 52px monospace';
  ckCtx.textAlign = 'center';
  ckCtx.textBaseline = 'middle';
  ckCtx.fillText('02:47', 128, 44);
  ckCtx.fillStyle = '#fca5a5';
  ckCtx.font = 'bold 13px monospace';
  ckCtx.fillText('PONTIAC · EST', 128, 78);
  const digitalClockMap = track(finalizeTex(ckC, aniso, true, 1, 1));

  // ===================== 16. OAKLAND COUNTY SHERIFF INSIGNIA SEAL =====================
  const [slC, slCtx] = makeCanvas(256, 256);
  slCtx.fillStyle = '#152238';
  slCtx.fillRect(0, 0, 256, 256);
  slCtx.beginPath();
  slCtx.arc(128, 128, 114, 0, Math.PI * 2);
  slCtx.fillStyle = '#1b2b48';
  slCtx.fill();
  slCtx.lineWidth = 8;
  slCtx.strokeStyle = '#d4a017';
  slCtx.stroke();
  // 5-point gold Sheriff star
  slCtx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 74 : 30;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = 128 + Math.cos(a) * r;
    const py = 128 + Math.sin(a) * r;
    if (i === 0) slCtx.moveTo(px, py);
    else slCtx.lineTo(px, py);
  }
  slCtx.closePath();
  slCtx.fillStyle = '#eab308';
  slCtx.fill();
  slCtx.lineWidth = 3;
  slCtx.strokeStyle = '#fef08a';
  slCtx.stroke();
  slCtx.beginPath();
  slCtx.arc(128, 128, 22, 0, Math.PI * 2);
  slCtx.fillStyle = '#152238';
  slCtx.fill();
  slCtx.fillStyle = '#fef08a';
  slCtx.font = 'bold 13px sans-serif';
  slCtx.textAlign = 'center';
  slCtx.fillText('OCSO', 128, 132);
  const sheriffSealMap = track(finalizeTex(slC, aniso, true, 1, 1));

  // ===================== 17. ARMORED INMATE PHONE KEYPAD FACE =====================
  const [kpC, kpCtx] = makeCanvas(256, 320);
  kpCtx.fillStyle = '#9ca3af';
  kpCtx.fillRect(0, 0, 256, 320);
  kpCtx.fillStyle = '#1e293b';
  kpCtx.fillRect(14, 14, 228, 56);
  kpCtx.fillStyle = '#fbbf24';
  kpCtx.font = 'bold 15px monospace';
  kpCtx.textAlign = 'center';
  kpCtx.fillText('INMATE COLLECT CALLS', 128, 36);
  kpCtx.fillStyle = '#e2e8f0';
  kpCtx.font = '12px monospace';
  kpCtx.fillText('CALLS RECORDED & MONITORED', 128, 56, 210);
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  keys.forEach((k, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const kx = 36 + col * 64;
    const ky = 92 + row * 52;
    kpCtx.fillStyle = '#334155';
    kpCtx.fillRect(kx, ky, 50, 40);
    kpCtx.strokeStyle = '#cbd5e1';
    kpCtx.lineWidth = 2;
    kpCtx.strokeRect(kx, ky, 50, 40);
    kpCtx.fillStyle = '#f8fafc';
    kpCtx.font = 'bold 22px monospace';
    kpCtx.fillText(k, kx + 25, ky + 27);
  });
  const phoneKeypadMap = track(finalizeTex(kpC, aniso, true, 1, 1));

  // ===================== 18. ADDITIONAL 1:1 INSTITUTIONAL SIGNS & GLASS STICKERS =====================
  const roomSignMugshotMap = makeSignTex(
    512,
    128,
    '#1b283b',
    '#b89238',
    'MUGSHOT & LIVESCAN',
    'BOOKING PHOTO · DIGITAL FINGERPRINTING',
    '#d8dee4',
    '#c49d3b',
  );
  const washHandsSignMap = makeSignTex(
    512,
    128,
    '#172c42',
    '#527f99',
    'WASH HANDS THOROUGHLY',
    'REQUIRED BEFORE RETURNING TO HOLDING AREA',
    '#d8dee4',
    '#8db4cc',
  );
  const dressInSignMap = makeSignTex(
    512,
    160,
    '#222d3d',
    '#b38832',
    'DRESS-IN & PROPERTY EXCHANGE',
    'REMOVE ALL STREET CLOTHES · SEAL VALUABLES IN PROPERTY BAG',
    '#d8dee4',
    '#c49d3b',
  );
  const windowStickerMap = makeSignTex(
    384,
    160,
    '#fef3c7',
    '#b45309',
    'REMOVE BELTS & SHOELACES',
    'EMPTY ALL POCKETS · DO NOT TAP ON GLASS',
    '#1c1917',
    '#991b1b',
  );

  // Yellow "CAUTION WET FLOOR" A-Frame cone texture
  const [wfC, wfCtx] = makeCanvas(256, 384);
  wfCtx.fillStyle = '#eab308';
  wfCtx.fillRect(0, 0, 256, 384);
  wfCtx.strokeStyle = '#18181b';
  wfCtx.lineWidth = 8;
  wfCtx.strokeRect(10, 10, 236, 364);
  wfCtx.fillStyle = '#18181b';
  wfCtx.font = 'bold 34px sans-serif';
  wfCtx.textAlign = 'center';
  wfCtx.fillText('CAUTION', 128, 66);
  // Warning triangle icon
  wfCtx.beginPath();
  wfCtx.moveTo(128, 96);
  wfCtx.lineTo(192, 204);
  wfCtx.lineTo(64, 204);
  wfCtx.closePath();
  wfCtx.lineWidth = 10;
  wfCtx.stroke();
  wfCtx.fillStyle = '#b91c1c';
  wfCtx.font = 'bold 58px sans-serif';
  wfCtx.fillText('!', 128, 186);
  wfCtx.fillStyle = '#18181b';
  wfCtx.font = 'bold 28px sans-serif';
  wfCtx.fillText('WET FLOOR', 128, 260);
  wfCtx.font = '600 18px monospace';
  wfCtx.fillText('PISO MOJADO', 128, 300);
  const wetFloorSignMap = track(finalizeTex(wfC, aniso, true, 1, 1));

  // Mugshot yellow standing footprint decal
  const [fpC, fpCtx] = makeCanvas(256, 256);
  fpCtx.fillStyle = '#d4a110';
  fpCtx.fillRect(0, 0, 256, 256);
  fpCtx.strokeStyle = '#181c22';
  fpCtx.lineWidth = 8;
  fpCtx.strokeRect(8, 8, 240, 240);
  fpCtx.fillStyle = '#181c22';
  for (const fx of [88, 168]) {
    fpCtx.beginPath();
    fpCtx.ellipse(fx, 118, 22, 46, 0, 0, Math.PI * 2);
    fpCtx.fill();
    fpCtx.beginPath();
    fpCtx.ellipse(fx, 178, 16, 18, 0, 0, Math.PI * 2);
    fpCtx.fill();
  }
  fpCtx.font = 'bold 22px monospace';
  fpCtx.textAlign = 'center';
  fpCtx.fillText('FACE CAMERA', 128, 44);
  fpCtx.fillText('STAND HERE', 128, 226);
  const mugshotFootprintMap = track(finalizeTex(fpC, aniso, true, 1, 1));

  // ===================== 19. SUBTLE INSTITUTIONAL FLOOR CONTACT AO & CORNER WEAR MAPS =====================
  const [aoSC, aoSCtx] = makeCanvas(128, 256);
  const aoGrad = aoSCtx.createLinearGradient(0, 0, 0, 256);
  aoGrad.addColorStop(0.0, 'rgba(24,26,28,0.52)');
  aoGrad.addColorStop(0.35, 'rgba(32,34,36,0.22)');
  aoGrad.addColorStop(0.72, 'rgba(42,44,46,0.06)');
  aoGrad.addColorStop(1.0, 'rgba(24,26,28,0.0)');
  aoSCtx.fillStyle = aoGrad;
  aoSCtx.fillRect(0, 0, 128, 256);
  const aoShadowStripMap = track(finalizeTex(aoSC, aniso, true, 1, 1));

  const [aoCC, aoCCtx] = makeCanvas(128, 128);
  const radG = aoCCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  radG.addColorStop(0.0, 'rgba(24,26,28,0.48)');
  radG.addColorStop(0.5, 'rgba(34,36,38,0.22)');
  radG.addColorStop(0.8, 'rgba(44,46,48,0.06)');
  radG.addColorStop(1.0, 'rgba(24,26,28,0.0)');
  aoCCtx.fillStyle = radG;
  aoCCtx.fillRect(0, 0, 128, 128);
  const aoShadowCircleMap = track(finalizeTex(aoCC, aniso, true, 1, 1));

  // ===================== 20. WOVEN COTTON-TWILL FABRIC PBR TEXTURE SET + INMATE JUMPSUIT STENCILS =====================
  const [ctA, ctACtx] = makeCanvas(512, 512);
  const [ctN, ctNCtx] = makeCanvas(512, 512);
  const [ctR, ctRCtx] = makeCanvas(512, 512);
  const clothRand = seededRand(88421);

  // Neutral-light woven cotton twill base (tints cleanly with orange jumpsuit, navy uniform, denim, olive jacket, wool blanket)
  ctACtx.fillStyle = '#ecebe7';
  ctACtx.fillRect(0, 0, 512, 512);
  ctNCtx.fillStyle = 'rgb(128,128,255)';
  ctNCtx.fillRect(0, 0, 512, 512);
  ctRCtx.fillStyle = 'rgb(226,226,226)';
  ctRCtx.fillRect(0, 0, 512, 512);

  // Soft laundered cotton dye mottling & subtle organic fabric drape shadows
  for (let i = 0; i < 64; i++) {
    const x = clothRand() * 512;
    const y = clothRand() * 512;
    const rx = 28 + clothRand() * 76;
    const ry = 18 + clothRand() * 52;
    const g = ctACtx.createRadialGradient(x, y, 2, x, y, Math.max(rx, ry));
    const dark = clothRand() > 0.45;
    g.addColorStop(0, dark ? 'rgba(130,126,118,0.09)' : 'rgba(255,255,255,0.07)');
    g.addColorStop(1, 'rgba(180,180,180,0)');
    ctACtx.fillStyle = g;
    ctACtx.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  }

  // Diagonal 2/1 cotton twill weave ribs + warp/weft yarn crosshatch
  for (let y = 0; y < 512; y += 3) {
    ctACtx.fillStyle = y % 6 === 0 ? 'rgba(65,65,68,0.06)' : 'rgba(255,255,255,0.05)';
    ctACtx.fillRect(0, y, 512, 1);
    ctNCtx.fillStyle = y % 6 === 0 ? 'rgb(128,142,252)' : 'rgb(128,116,252)';
    ctNCtx.fillRect(0, y, 512, 1);
  }
  for (let x = 0; x < 512; x += 3) {
    ctACtx.fillStyle = x % 6 === 0 ? 'rgba(70,70,74,0.055)' : 'rgba(255,255,255,0.04)';
    ctACtx.fillRect(x, 0, 1, 512);
    ctNCtx.fillStyle = x % 6 === 0 ? 'rgb(142,128,252)' : 'rgb(114,128,252)';
    ctNCtx.fillRect(x, 0, 1, 512);
  }
  // Diagonal twill ridge lines across the cloth
  ctACtx.strokeStyle = 'rgba(72,70,66,0.065)';
  ctACtx.lineWidth = 1.5;
  ctNCtx.strokeStyle = 'rgb(146,142,250)';
  ctNCtx.lineWidth = 1.4;
  for (let d = -512; d < 1024; d += 7) {
    ctACtx.beginPath();
    ctACtx.moveTo(d, 0);
    ctACtx.lineTo(d + 512, 512);
    ctACtx.stroke();
    ctNCtx.beginPath();
    ctNCtx.moveTo(d, 0);
    ctNCtx.lineTo(d + 512, 512);
    ctNCtx.stroke();
  }
  // Soft organic fabric tension creases/wrinkles so jumpsuits and uniforms don't read like smooth plastic
  for (let w = 0; w < 22; w++) {
    const sy = clothRand() * 512;
    const amp = 8 + clothRand() * 18;
    const len = 120 + clothRand() * 240;
    const sx = clothRand() * (512 - len);
    ctACtx.strokeStyle = 'rgba(55,52,48,0.11)';
    ctACtx.lineWidth = 4 + clothRand() * 5;
    ctACtx.beginPath();
    ctACtx.moveTo(sx, sy);
    ctACtx.quadraticCurveTo(sx + len * 0.5, sy + (clothRand() - 0.5) * amp, sx + len, sy + (clothRand() - 0.5) * 10);
    ctACtx.stroke();

    ctNCtx.strokeStyle = 'rgb(128,158,242)';
    ctNCtx.lineWidth = 4.5;
    ctNCtx.beginPath();
    ctNCtx.moveTo(sx, sy - 1.5);
    ctNCtx.quadraticCurveTo(sx + len * 0.5, sy - 1.5 + (clothRand() - 0.5) * amp, sx + len, sy - 1.5);
    ctNCtx.stroke();

    ctRCtx.fillStyle = `rgb(${212 + Math.floor(clothRand() * 32)},${212 + Math.floor(clothRand() * 32)},${212 + Math.floor(clothRand() * 32)})`;
    ctRCtx.fillRect(sx, sy - 6, len, 12);
  }
  // Subtle micro-lint / fabric grain noise
  for (let i = 0; i < 2400; i++) {
    const x = clothRand() * 512;
    const y = clothRand() * 512;
    const v = clothRand() > 0.5 ? 245 : 196;
    ctRCtx.fillStyle = `rgb(${v},${v},${v})`;
    ctRCtx.fillRect(x, y, 2, 2);
  }
  const clothTwillAlbedo = track(finalizeTex(ctA, aniso, true, 3, 3));
  const clothTwillNormal = track(finalizeTex(ctN, aniso, false, 3, 3));
  const clothTwillRoughness = track(finalizeTex(ctR, aniso, false, 3, 3));

  // Crisp black screen-printed back stencil for Oakland County Jail orange inmate jumpsuits
  const [stC, stCtx] = makeCanvas(256, 160);
  stCtx.fillStyle = '#cf5214';
  stCtx.fillRect(0, 0, 256, 160);
  stCtx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let y = 0; y < 160; y += 3) stCtx.fillRect(0, y, 256, 1);
  stCtx.fillStyle = '#18181b';
  stCtx.textAlign = 'center';
  stCtx.font = 'bold 28px sans-serif';
  stCtx.fillText('OAKLAND CO.', 128, 52);
  stCtx.font = 'bold 42px sans-serif';
  stCtx.fillText('JAIL', 128, 102);
  stCtx.font = 'bold 18px monospace';
  stCtx.fillText('INMATE · PONTIAC MI', 128, 136);
  const inmateBackStencilMap = track(finalizeTex(stC, aniso, true, 1, 1));

  // Stitched white chest ID pocket tag for orange jumpsuits
  const [tgC, tgCtx] = makeCanvas(160, 80);
  tgCtx.fillStyle = '#f1efe8';
  tgCtx.fillRect(0, 0, 160, 80);
  tgCtx.strokeStyle = '#94a3b8';
  tgCtx.lineWidth = 4;
  tgCtx.strokeRect(4, 4, 152, 72);
  tgCtx.fillStyle = '#0f172a';
  tgCtx.textAlign = 'center';
  tgCtx.font = 'bold 22px monospace';
  tgCtx.fillText('OCJ INTAKE', 80, 34);
  tgCtx.fillStyle = '#334155';
  tgCtx.font = 'bold 16px monospace';
  tgCtx.fillText('ID #04182', 80, 60);
  const inmateChestTagMap = track(finalizeTex(tgC, aniso, true, 1, 1));

  // Backlit digital correctional property scale LCD readout ("12.45 LB · TARE · ZERO")
  const [scC, scCtx] = makeCanvas(256, 96);
  scCtx.fillStyle = '#0d1a14';
  scCtx.fillRect(0, 0, 256, 96);
  scCtx.fillStyle = '#183824';
  scCtx.fillRect(10, 10, 236, 76);
  scCtx.strokeStyle = '#334155';
  scCtx.lineWidth = 4;
  scCtx.strokeRect(6, 6, 244, 84);
  scCtx.fillStyle = 'rgba(134,239,172,0.12)';
  scCtx.font = 'bold 46px monospace';
  scCtx.textAlign = 'right';
  scCtx.fillText('88.88', 184, 62);
  scCtx.fillStyle = '#6ee7b7';
  scCtx.fillText('12.45', 184, 62);
  scCtx.fillStyle = '#a7f3d0';
  scCtx.font = 'bold 20px monospace';
  scCtx.textAlign = 'left';
  scCtx.fillText('LB', 194, 44);
  scCtx.font = 'bold 12px monospace';
  scCtx.fillStyle = '#34d399';
  scCtx.fillText('NET', 194, 64);
  scCtx.fillStyle = '#86efac';
  scCtx.font = 'bold 11px monospace';
  scCtx.fillText('● ZERO   ● TARE   ● HOLD', 18, 80);
  const propertyScaleDisplayMap = track(finalizeTex(scC, aniso, true, 1, 1));

  // High-contrast yellow/black shelf front channel size strip ("S | M | L | XL | 2XL | 3XL")
  const [szC, szCtx] = makeCanvas(512, 48);
  szCtx.fillStyle = '#e5b822';
  szCtx.fillRect(0, 0, 512, 48);
  szCtx.fillStyle = '#18181b';
  szCtx.fillRect(0, 0, 512, 5);
  szCtx.fillRect(0, 43, 512, 5);
  const sizes = ['S', 'M', 'L', 'XL', '2XL', '3XL'];
  const colW = 512 / sizes.length;
  szCtx.textAlign = 'center';
  sizes.forEach((lbl, i) => {
    const cx = colW * i + colW * 0.5;
    if (i > 0) {
      szCtx.fillStyle = '#18181b';
      szCtx.fillRect(Math.round(colW * i) - 1, 5, 3, 38);
    }
    szCtx.fillStyle = '#111827';
    szCtx.font = 'bold 24px sans-serif';
    szCtx.fillText(lbl, cx, 32);
    szCtx.fillStyle = 'rgba(17,24,39,0.55)';
    szCtx.fillRect(cx - 26, 36, 52, 3);
  });
  const propertyShelfSizeStripMap = track(finalizeTex(szC, aniso, true, 1, 1));

  // OCSO Yellow Barcode Property Claim Tag (used on bags, thermal printer output, hanging garments & tote bins)
  const [ptC, ptCtx] = makeCanvas(256, 160);
  ptCtx.fillStyle = '#eab308';
  ptCtx.fillRect(0, 0, 256, 160);
  ptCtx.fillStyle = '#18181b';
  ptCtx.fillRect(0, 0, 256, 30);
  ptCtx.fillStyle = '#fef08a';
  ptCtx.textAlign = 'center';
  ptCtx.font = 'bold 16px sans-serif';
  ptCtx.fillText('OAKLAND CO. PROPERTY', 128, 21);
  ptCtx.fillStyle = '#f8fafc';
  ptCtx.fillRect(16, 40, 224, 72);
  ptCtx.strokeStyle = '#18181b';
  ptCtx.lineWidth = 2;
  ptCtx.strokeRect(16, 40, 224, 72);
  // Crisp Code-128 style barcode bars
  ptCtx.fillStyle = '#0f172a';
  let bx = 28;
  const barWidths = [3, 2, 5, 2, 3, 6, 2, 4, 2, 3, 5, 2, 4, 3, 2, 6, 3, 2, 4, 2, 5, 3, 2, 4, 3, 5, 2, 3];
  for (let i = 0; i < barWidths.length && bx < 226; i++) {
    const bw = barWidths[i];
    if (i % 2 === 0) ptCtx.fillRect(bx, 48, bw, 42);
    bx += bw + 1;
  }
  ptCtx.font = 'bold 14px monospace';
  ptCtx.fillText('OCJ-PROP-04182-B', 128, 105);
  ptCtx.fillStyle = '#18181b';
  ptCtx.font = 'bold 15px monospace';
  ptCtx.fillText('SEALED · INTAKE BOOKING', 128, 134);
  ptCtx.font = 'bold 11px sans-serif';
  ptCtx.fillText('DO NOT BREAK HEAT SEAL', 128, 151);
  const propertyClaimTagMap = track(finalizeTex(ptC, aniso, true, 1, 1));

  // Corrugated kraft carton side stencil for Property Room bag supply box
  const [csC, csCtx] = makeCanvas(256, 160);
  csCtx.fillStyle = '#9c7853';
  csCtx.fillRect(0, 0, 256, 160);
  csCtx.fillStyle = 'rgba(60,38,18,0.12)';
  for (let y = 0; y < 160; y += 4) csCtx.fillRect(0, y, 256, 1);
  csCtx.strokeStyle = '#1e1b18';
  csCtx.lineWidth = 4;
  csCtx.strokeRect(14, 14, 228, 132);
  csCtx.fillStyle = '#1c1917';
  csCtx.textAlign = 'center';
  csCtx.font = 'bold 22px sans-serif';
  csCtx.fillText('OCSO PROPERTY', 128, 48);
  csCtx.font = 'bold 15px monospace';
  csCtx.fillText('16x24 POLY BAGS · 500 CT', 128, 76);
  csCtx.font = 'bold 14px monospace';
  csCtx.fillText('HEAT-SEAL · 4 MIL CLEAR', 128, 102);
  csCtx.fillRect(34, 114, 188, 3);
  csCtx.font = 'bold 13px monospace';
  csCtx.fillText('PONTIAC MI · LOT #OC-442', 128, 134);
  const propertyCartonStencilMap = track(finalizeTex(csC, aniso, true, 1, 1));

  return {
    cmuBlockAlbedo,
    cmuBlockNormal,
    cmuBlockRoughness,
    epoxyFloorAlbedo,
    epoxyFloorRoughness,
    epoxyFloorNormal,
    bathTileAlbedo,
    bathTileNormal,
    bathTileRoughness,
    quarryFloorAlbedo,
    quarryFloorNormal,
    quarryFloorRoughness,
    stainlessBrushedNormal,
    stainlessBrushedRoughness,
    weatheredSteelAlbedo,
    paintedBarSteelAlbedo,
    paintedBarSteelNormal,
    paintedBarSteelRoughness,
    clothTwillAlbedo,
    clothTwillNormal,
    clothTwillRoughness,
    inmateBackStencilMap,
    inmateChestTagMap,
    propertyScaleDisplayMap,
    propertyShelfSizeStripMap,
    propertyClaimTagMap,
    propertyCartonStencilMap,
    trofferLensAlbedo,
    pontiacBrickAlbedo,
    pontiacBrickNormal,
    pontiacBrickRoughness,
    precastConcreteAlbedo,
    asphaltAlbedo,
    asphaltRoughness,
    ceilingGridAlbedo,
    ceilingGridNormal,
    hazardLineAlbedo,
    mugshotChartMap,
    bookingSignMainMap,
    windowHeader1Map,
    windowHeader2Map,
    windowHeader3Map,
    cctvMonitorWallMap,
    desktopTerminalMap,
    bulletinBoardMap,
    digitalClockMap,
    sheriffSealMap,
    phoneKeypadMap,
    exteriorSignMap,
    roomSignClothingMap,
    roomSignBathroomMap,
    roomSignSallyPortMap,
    roomSignMugshotMap,
    washHandsSignMap,
    dressInSignMap,
    wetFloorSignMap,
    windowStickerMap,
    mugshotFootprintMap,
    aoShadowStripMap,
    aoShadowCircleMap,
    cellNumberMaps,
    dispose: () => {
      for (const t of all) t.dispose();
    },
  };
}
