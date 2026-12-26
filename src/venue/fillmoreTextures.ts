import * as THREE from 'three';

export interface FillmoreTextureSet {
  terraCottaAlbedo: THREE.CanvasTexture;
  terraCottaNormal: THREE.CanvasTexture;
  terraCottaRoughness: THREE.CanvasTexture;
  limestoneAlbedo: THREE.CanvasTexture;
  limestoneNormal: THREE.CanvasTexture;
  limestoneRoughness: THREE.CanvasTexture;
  detroitBrickAlbedo: THREE.CanvasTexture;
  detroitBrickNormal: THREE.CanvasTexture;
  detroitBrickRoughness: THREE.CanvasTexture;
  crimsonDamaskAlbedo: THREE.CanvasTexture;
  crimsonDamaskNormal: THREE.CanvasTexture;
  crimsonDamaskRoughness: THREE.CanvasTexture;
  fillmoreCarpetAlbedo: THREE.CanvasTexture;
  fillmoreCarpetNormal: THREE.CanvasTexture;
  lobbyTerrazzoAlbedo: THREE.CanvasTexture;
  lobbyTerrazzoNormal: THREE.CanvasTexture;
  lobbyTerrazzoRoughness: THREE.CanvasTexture;
  creamMarbleAlbedo: THREE.CanvasTexture;
  darkMarbleAlbedo: THREE.CanvasTexture;
  marbleRoughness: THREE.CanvasTexture;
  gildedGoldAlbedo: THREE.CanvasTexture;
  gildedGoldNormal: THREE.CanvasTexture;
  gildedGoldRoughness: THREE.CanvasTexture;
  castMetalNormal: THREE.CanvasTexture;
  castMetalRoughness: THREE.CanvasTexture;
  stageWoodAlbedo: THREE.CanvasTexture;
  stageWoodNormal: THREE.CanvasTexture;
  stageWoodRoughness: THREE.CanvasTexture;
  ornatePlasterAlbedo: THREE.CanvasTexture;
  ornatePlasterNormal: THREE.CanvasTexture;
  mahoganyWoodAlbedo: THREE.CanvasTexture;
  mahoganyWoodNormal: THREE.CanvasTexture;
  mahoganyWoodRoughness: THREE.CanvasTexture;
  velvetNormal: THREE.CanvasTexture;
  velvetRoughness: THREE.CanvasTexture;
  sidewalkConcreteAlbedo: THREE.CanvasTexture;
  sidewalkConcreteNormal: THREE.CanvasTexture;
  sidewalkConcreteRoughness: THREE.CanvasTexture;
  asphaltAlbedo: THREE.CanvasTexture;
  asphaltNormal: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  foliageAlbedo: THREE.CanvasTexture;
  foliageNormal: THREE.CanvasTexture;
  marqueeBoardMap: THREE.CanvasTexture;
  bladeSignFaceMap: THREE.CanvasTexture;
  posterMapA: THREE.CanvasTexture;
  posterMapB: THREE.CanvasTexture;
  posterMapC: THREE.CanvasTexture;
  consoleMixerMap: THREE.CanvasTexture;
  domeMuralMap: THREE.CanvasTexture;
  friezeReliefAlbedo: THREE.CanvasTexture;
  friezeReliefNormal: THREE.CanvasTexture;
  friezeReliefShortAlbedo: THREE.CanvasTexture;
  friezeReliefShortNormal: THREE.CanvasTexture;
  stainedGlassMap: THREE.CanvasTexture;
  speakerGrilleMap: THREE.CanvasTexture;
  drumHeadMap: THREE.CanvasTexture;
  marqueeCrestMap: THREE.CanvasTexture;
  exitPortalSignMap: THREE.CanvasTexture;
  terrazzoMedallionMap: THREE.CanvasTexture;
  addressPlaqueMap: THREE.CanvasTexture;
  boxOfficeSignMap: THREE.CanvasTexture;
  prosceniumCrestMap: THREE.CanvasTexture;
  stageBannerMap: THREE.CanvasTexture;
  brickGhostSignMap: THREE.CanvasTexture;
  exitSignMap: THREE.CanvasTexture;
  portalSignLeftMap: THREE.CanvasTexture;
  portalSignRightMap: THREE.CanvasTexture;
  woodwardSignMap: THREE.CanvasTexture;
  stageVelourNormal: THREE.CanvasTexture;
  aoStripMap: THREE.CanvasTexture;
  aoCircleMap: THREE.CanvasTexture;
  palladianWindowMap: THREE.CanvasTexture;
  seatVelvetAlbedo: THREE.CanvasTexture;
  seatVelvetNormal: THREE.CanvasTexture;
  seatVelvetRoughness: THREE.CanvasTexture;
  antiqueMirrorMap: THREE.CanvasTexture;
  updateMarqueeText: (headline: string, subline: string) => void;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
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

/** Deterministic PRNG for noise & micro-weathering */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tileable periodic 2D hash for seamless procedural fBm noise */
function hash2Tile(ix: number, iy: number, period: number, seed: number): number {
  const x = ((ix % period) + period) % period;
  const y = ((iy % period) + period) % period;
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** Smooth tileable value noise in [0, 1] */
function valueNoise2D(u: number, v: number, freq: number, seed: number): number {
  const fx = u * freq;
  const fy = v * freq;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const tx = fx - ix;
  const ty = fy - iy;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);

  const n00 = hash2Tile(ix, iy, freq, seed);
  const n10 = hash2Tile(ix + 1, iy, freq, seed);
  const n01 = hash2Tile(ix, iy + 1, freq, seed);
  const n11 = hash2Tile(ix + 1, iy + 1, freq, seed);

  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

/** Tileable multi-octave fBm in [0, 1] */
function fbmTile(u: number, v: number, baseFreq: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = baseFreq;
  for (let o = 0; o < octaves; o++) {
    sum += valueNoise2D(u, v, freq, seed + o * 97) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / (norm || 1);
}

/** Converts a grayscale height canvas into a tangent-space normal map canvas (Sobel 3x3) */
function heightCanvasToNormalCanvas(heightCanvas: HTMLCanvasElement, strength = 2.2): HTMLCanvasElement {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const hCtx = heightCanvas.getContext('2d')!;
  const src = hCtx.getImageData(0, 0, w, h).data;
  const [outCanvas, outCtx] = makeCanvas(w, h);
  const dst = outCtx.createImageData(w, h);

  const sample = (x: number, y: number) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * 0.25 * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * 0.25 * strength;
      let nx = -dx;
      let ny = -dy;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      nx /= len;
      ny /= len;
      nz /= len;
      const idx = (y * w + x) * 4;
      dst.data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      dst.data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      dst.data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      dst.data[idx + 3] = 255;
    }
  }
  outCtx.putImageData(dst, 0, 0);
  return outCanvas;
}

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function drawMarqueeCanvas(ctx: CanvasRenderingContext2D, w: number, h: number, headline: string, subline: string) {
  // Translucent warm opal milk-glass backlit marquee panel with realistic fluorescent tube falloff
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#dfc596');
  bg.addColorStop(0.18, '#efe0be');
  bg.addColorStop(0.5, '#f8eed5');
  bg.addColorStop(0.82, '#ecdab2');
  bg.addColorStop(1, '#d3ba8a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle internal bulb/tube hotspots behind opal plexiglass
  for (let i = 0; i < 6; i++) {
    const gx = (i + 0.5) * (w / 6);
    const rg = ctx.createRadialGradient(gx, h * 0.5, 8, gx, h * 0.5, w * 0.14);
    rg.addColorStop(0, 'rgba(255, 246, 218, 0.16)');
    rg.addColorStop(1, 'rgba(255, 240, 200, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
  }

  // Subtle translucent acrylic letter-track rails
  for (let y = 26; y < h - 18; y += 36) {
    ctx.fillStyle = 'rgba(92, 74, 52, 0.22)';
    ctx.fillRect(16, y, w - 32, 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.fillRect(16, y + 2, w - 32, 1);
  }

  // Recessed shadow along metal marquee cabinet lip
  const topShadow = ctx.createLinearGradient(0, 0, 0, 26);
  topShadow.addColorStop(0, 'rgba(35, 22, 14, 0.34)');
  topShadow.addColorStop(1, 'rgba(35, 22, 14, 0)');
  ctx.fillStyle = topShadow;
  ctx.fillRect(0, 0, w, 26);

  const botShadow = ctx.createLinearGradient(0, h - 22, 0, h);
  botShadow.addColorStop(0, 'rgba(35, 22, 14, 0)');
  botShadow.addColorStop(1, 'rgba(35, 22, 14, 0.28)');
  ctx.fillStyle = botShadow;
  ctx.fillRect(0, h - 22, w, 22);

  // Vintage crimson & brass decorative pinstripe inside readerboard
  ctx.strokeStyle = '#7c1414';
  ctx.lineWidth = 5;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.strokeStyle = '#a87d2e';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Headline text (authentic Wagner zip-change dark crimson & charcoal letters with subtle drop shadow)
  const cleanHead = (headline || 'THE FILLMORE DETROIT').trim().toUpperCase().slice(0, 34);
  const cleanSub = (subline || '2115 WOODWARD AVE · LIVE IN CONCERT').trim().toUpperCase().slice(0, 46);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(40, 10, 10, 0.24)';
  ctx.font = '800 56px "Outfit", "Arial Narrow", sans-serif';
  ctx.fillText(cleanHead, w / 2 + 2, h * 0.4 + 3, w - 76);
  ctx.fillStyle = '#7a1111';
  ctx.fillText(cleanHead, w / 2, h * 0.4, w - 76);

  ctx.fillStyle = '#1f1d1b';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(cleanSub, w / 2, h * 0.72, w - 76);
}

function createConcertPosterTexture(
  aniso: number,
  bgHex: string,
  accentHex: string,
  title: string,
  subtitle: string,
  dateLine: string,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 384);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 384);

  // Subtle paper vignette
  const vig = ctx.createRadialGradient(128, 170, 30, 128, 192, 230);
  vig.addColorStop(0, 'rgba(255,244,220,0.08)');
  vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 256, 384);

  // Art-Deco geometric rays
  ctx.save();
  ctx.translate(128, 170);
  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 180, Math.sin(a) * 180);
    ctx.stroke();
  }
  ctx.restore();

  // Ornate antique-gold border
  ctx.strokeStyle = '#b98b36';
  ctx.lineWidth = 5;
  ctx.strokeRect(12, 12, 232, 360);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 20, 216, 344);

  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.arc(128, 168, 52, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#efe2c2';
  ctx.textAlign = 'center';
  ctx.font = '700 13px "Outfit", sans-serif';
  ctx.fillText('THE FILLMORE DETROIT', 128, 52);

  ctx.fillStyle = '#faf5ea';
  ctx.font = '800 28px "Outfit", sans-serif';
  ctx.fillText(title, 128, 178, 194);

  ctx.fillStyle = '#ebd093';
  ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, 128, 268, 194);

  ctx.fillStyle = '#d1d5db';
  ctx.font = '500 12px "IBM Plex Mono", monospace';
  ctx.fillText(dateLine, 128, 326, 194);

  return finalizeTexture(canvas, aniso, true, 1, 1);
}

export function createFillmoreTextures(
  maxAniso: number,
  initialHeadline = 'THE FILLMORE DETROIT',
  initialSubline = 'LIVE ON WOODWARD AVE · DOORS 7PM',
): FillmoreTextureSet {
  const aniso = Math.max(1, Math.min(8, maxAniso));
  const allTextures: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    allTextures.push(t);
    return t;
  };

  // =========================================================================
  // 1. Aged 1925 Cream-Buff Glazed Architectural Terra Cotta Ashlar Blocks
  // =========================================================================
  const [tcAlbC, tcAlb] = makeCanvas(512, 512);
  const [tcHtC, tcHt] = makeCanvas(512, 512);
  const [tcRghC, tcRgh] = makeCanvas(512, 512);
  const tcAlbImg = tcAlb.createImageData(512, 512);
  const tcHtImg = tcHt.createImageData(512, 512);
  const tcRghImg = tcRgh.createImageData(512, 512);

  const tcRows = 8;
  const tcCols = 4;
  const tcBh = 512 / tcRows;
  const tcBw = 512 / tcCols;

  for (let y = 0; y < 512; y++) {
    const v = y / 512;
    const rIdx = Math.floor(y / tcBh);
    const localY = y - rIdx * tcBh;
    const rowOff = (rIdx % 2) * (tcBw * 0.5);

    for (let x = 0; x < 512; x++) {
      const u = x / 512;
      const sx = (x + rowOff) % 512;
      const cIdx = Math.floor(sx / tcBw);
      const localX = sx - cIdx * tcBw;

      // Per-block warm limestone-buff variation
      const blockSeed = hash2Tile(cIdx, rIdx, 16, 1925);
      const grain = fbmTile(u, v, 8, 4, 101);
      const fine = fbmTile(u, v, 32, 2, 202);
      const rainStreak = fbmTile(u, v * 0.25, 16, 3, 303);

      // Beveled mortar joint distance
      const edgeX = Math.min(localX, tcBw - localX);
      const edgeY = Math.min(localY, tcBh - localY);
      const edgeDist = Math.min(edgeX, edgeY);
      const isMortar = edgeDist < 2.2;
      const bevelFactor = Math.min(1, Math.max(0, (edgeDist - 2.0) / 4.0));

      // Subtle urban soot & rainwater patina accumulating along top/bottom joints
      const topGrime = Math.exp(-localY / 9.5) * (0.14 + rainStreak * 0.16);
      const botGrime = Math.exp(-(tcBh - localY) / 7.5) * 0.08;
      const patina = topGrime + botGrime;

      let r: number;
      let g: number;
      let b: number;
      let hVal: number;
      let rghVal: number;

      if (isMortar) {
        // Dark recessed weathered limestone mortar joint
        const mVar = (fine - 0.5) * 22;
        r = 104 + mVar;
        g = 96 + mVar;
        b = 84 + mVar;
        hVal = 42 + fine * 20;
        rghVal = 232 + (fine - 0.5) * 18;
      } else {
        // Authentic 1925 buff-cream glazed terra cotta (NOT blinding chalk white!)
        const blockShift = (blockSeed - 0.5) * 20;
        const micro = (grain - 0.5) * 22 + (fine - 0.5) * 12;
        const aoBevel = 0.84 + 0.16 * bevelFactor;
        const darken = (1 - patina) * aoBevel;

        r = (206 + blockShift + micro) * darken;
        g = (192 + blockShift * 0.92 + micro * 0.92) * darken;
        b = (166 + blockShift * 0.8 + micro * 0.82) * darken;

        // Subtle speckled stoneware mineral flecks
        if (fine > 0.78) {
          r -= 16;
          g -= 15;
          b -= 13;
        }

        hVal = 158 + bevelFactor * 52 + (grain - 0.5) * 26 + (fine - 0.5) * 14;
        // Satin ceramic glaze: smoother on clean centers, rougher in patina & bevels
        rghVal = 132 + patina * 75 + (1 - bevelFactor) * 48 + (grain - 0.5) * 34;
      }

      const idx = (y * 512 + x) * 4;
      tcAlbImg.data[idx] = clampByte(r);
      tcAlbImg.data[idx + 1] = clampByte(g);
      tcAlbImg.data[idx + 2] = clampByte(b);
      tcAlbImg.data[idx + 3] = 255;

      const hb = clampByte(hVal);
      tcHtImg.data[idx] = hb;
      tcHtImg.data[idx + 1] = hb;
      tcHtImg.data[idx + 2] = hb;
      tcHtImg.data[idx + 3] = 255;

      const rb = clampByte(rghVal);
      tcRghImg.data[idx] = rb;
      tcRghImg.data[idx + 1] = rb;
      tcRghImg.data[idx + 2] = rb;
      tcRghImg.data[idx + 3] = 255;
    }
  }
  tcAlb.putImageData(tcAlbImg, 0, 0);
  tcHt.putImageData(tcHtImg, 0, 0);
  tcRgh.putImageData(tcRghImg, 0, 0);

  const terraCottaAlbedo = track(finalizeTexture(tcAlbC, aniso, true, 3, 3));
  const terraCottaNormal = track(finalizeTexture(heightCanvasToNormalCanvas(tcHtC, 2.8), aniso, false, 3, 3));
  const terraCottaRoughness = track(finalizeTexture(tcRghC, aniso, false, 3, 3));

  // =========================================================================
  // 1B. Carved Limestone & Aged Architectural Plaster (Columns, Cornices, Arches)
  // =========================================================================
  const [lmAlbC, lmAlb] = makeCanvas(256, 256);
  const [lmHtC, lmHt] = makeCanvas(256, 256);
  const [lmRghC, lmRgh] = makeCanvas(256, 256);
  const lmAlbImg = lmAlb.createImageData(256, 256);
  const lmHtImg = lmHt.createImageData(256, 256);
  const lmRghImg = lmRgh.createImageData(256, 256);

  for (let y = 0; y < 256; y++) {
    const v = y / 256;
    for (let x = 0; x < 256; x++) {
      const u = x / 256;
      const n1 = fbmTile(u, v, 6, 4, 411);
      const n2 = fbmTile(u, v, 24, 3, 412);
      const streak = fbmTile(u, v * 0.5, 12, 3, 413);
      // Warm carved Indiana limestone / aged Beaux-Arts plaster tone
      const tone = (n1 - 0.5) * 24 + (n2 - 0.5) * 14 - Math.max(0, streak - 0.55) * 26;
      const r = 198 + tone;
      const g = 186 + tone * 0.94;
      const b = 163 + tone * 0.84;

      const hVal = 128 + (n1 - 0.5) * 54 + (n2 - 0.5) * 32;
      const rghVal = 168 + (n1 - 0.5) * 46 + (n2 - 0.5) * 24;

      const idx = (y * 256 + x) * 4;
      lmAlbImg.data[idx] = clampByte(r);
      lmAlbImg.data[idx + 1] = clampByte(g);
      lmAlbImg.data[idx + 2] = clampByte(b);
      lmAlbImg.data[idx + 3] = 255;

      const hb = clampByte(hVal);
      lmHtImg.data[idx] = hb;
      lmHtImg.data[idx + 1] = hb;
      lmHtImg.data[idx + 2] = hb;
      lmHtImg.data[idx + 3] = 255;

      const rb = clampByte(rghVal);
      lmRghImg.data[idx] = rb;
      lmRghImg.data[idx + 1] = rb;
      lmRghImg.data[idx + 2] = rb;
      lmRghImg.data[idx + 3] = 255;
    }
  }
  lmAlb.putImageData(lmAlbImg, 0, 0);
  lmHt.putImageData(lmHtImg, 0, 0);
  lmRgh.putImageData(lmRghImg, 0, 0);

  const limestoneAlbedo = track(finalizeTexture(lmAlbC, aniso, true, 2, 2));
  const limestoneNormal = track(finalizeTexture(heightCanvasToNormalCanvas(lmHtC, 1.9), aniso, false, 2, 2));
  const limestoneRoughness = track(finalizeTexture(lmRghC, aniso, false, 2, 2));

  // =========================================================================
  // 2. Authentic Detroit Pressed Heritage Red-Umber Clinker Brick
  // =========================================================================
  const [brAlbC, brAlb] = makeCanvas(512, 512);
  const [brHtC, brHt] = makeCanvas(512, 512);
  const [brRghC, brRgh] = makeCanvas(512, 512);
  const brAlbImg = brAlb.createImageData(512, 512);
  const brHtImg = brHt.createImageData(512, 512);
  const brRghImg = brRgh.createImageData(512, 512);

  const bRows = 16;
  const bCols = 8;
  const bH = 512 / bRows;
  const bW = 512 / bCols;

  for (let y = 0; y < 512; y++) {
    const v = y / 512;
    const rIdx = Math.floor(y / bH);
    const localY = y - rIdx * bH;
    const rowOff = (rIdx % 2) * (bW * 0.5);

    for (let x = 0; x < 512; x++) {
      const u = x / 512;
      const sx = (x + rowOff) % 512;
      const cIdx = Math.floor(sx / bW);
      const localX = sx - cIdx * bW;

      const brickSeed = hash2Tile(cIdx, rIdx, 32, 313);
      const brickWarm = hash2Tile(cIdx + 7, rIdx + 13, 32, 719);
      const macroWeather = fbmTile(u, v, 4, 3, 521);
      const grit = fbmTile(u, v, 24, 3, 522);

      // Irregular mortar line jitter for hand-laid 1925 masonry realism
      const edgeJitter = (grit - 0.5) * 1.6;
      const edgeX = Math.min(localX, bW - localX) + edgeJitter;
      const edgeY = Math.min(localY, bH - localY) + edgeJitter;
      const edgeDist = Math.min(edgeX, edgeY);
      const isMortar = edgeDist < 2.2;
      const bevel = Math.min(1, Math.max(0, (edgeDist - 2.0) / 3.0));

      let r: number;
      let g: number;
      let b: number;
      let hVal: number;
      let rghVal: number;

      if (isMortar) {
        // Aged Detroit lime-ash mortar (weathered soot-stained joints, readable in twilight shadow)
        const mv = (grit - 0.5) * 20 + (macroWeather - 0.5) * 16;
        r = 90 + mv;
        g = 82 + mv;
        b = 74 + mv;
        hVal = 30 + grit * 24;
        rghVal = 244;
      } else {
        // Authentic 1925 Detroit soot-weathered russet-umber & kiln-fired charcoal clinker bricks
        const isClinker = brickSeed < 0.22;
        const soot = 0.8 + macroWeather * 0.2;
        const chip = (grit - 0.5) * 24;
        const aoEdge = 0.78 + 0.22 * bevel;

        if (isClinker) {
          r = (68 + brickWarm * 22 + chip * 0.65) * soot * aoEdge;
          g = (48 + brickWarm * 16 + chip * 0.55) * soot * aoEdge;
          b = (42 + brickWarm * 14 + chip * 0.5) * soot * aoEdge;
        } else {
          r = (114 + brickSeed * 38 + chip) * soot * aoEdge;
          g = (58 + brickWarm * 22 + chip * 0.62) * soot * aoEdge;
          b = (46 + brickWarm * 16 + chip * 0.52) * soot * aoEdge;
        }

        hVal = 148 + bevel * 56 + (grit - 0.5) * 44;
        rghVal = 196 + (1 - brickWarm) * 34 + (grit - 0.5) * 24;
      }

      const idx = (y * 512 + x) * 4;
      brAlbImg.data[idx] = clampByte(r);
      brAlbImg.data[idx + 1] = clampByte(g);
      brAlbImg.data[idx + 2] = clampByte(b);
      brAlbImg.data[idx + 3] = 255;

      const hb = clampByte(hVal);
      brHtImg.data[idx] = hb;
      brHtImg.data[idx + 1] = hb;
      brHtImg.data[idx + 2] = hb;
      brHtImg.data[idx + 3] = 255;

      const rb = clampByte(rghVal);
      brRghImg.data[idx] = rb;
      brRghImg.data[idx + 1] = rb;
      brRghImg.data[idx + 2] = rb;
      brRghImg.data[idx + 3] = 255;
    }
  }
  brAlb.putImageData(brAlbImg, 0, 0);
  brHt.putImageData(brHtImg, 0, 0);
  brRgh.putImageData(brRghImg, 0, 0);

  const detroitBrickAlbedo = track(finalizeTexture(brAlbC, aniso, true, 5, 4));
  const detroitBrickNormal = track(finalizeTexture(heightCanvasToNormalCanvas(brHtC, 3.2), aniso, false, 5, 4));
  const detroitBrickRoughness = track(finalizeTexture(brRghC, aniso, false, 5, 4));

  // =========================================================================
  // 3. Museum-Grade Deep Crimson Silk Damask Wallcovering (+ Silk Roughness Map)
  // =========================================================================
  const [dmAlbC, dmAlb] = makeCanvas(512, 512);
  const [dmHtC, dmHt] = makeCanvas(512, 512);
  const [dmRghC, dmRgh] = makeCanvas(512, 512);
  const randDm = mulberry32(19253);

  // Rich oxblood/burgundy base
  dmAlb.fillStyle = '#38090e';
  dmAlb.fillRect(0, 0, 512, 512);
  dmHt.fillStyle = '#707070';
  dmHt.fillRect(0, 0, 512, 512);
  dmRgh.fillStyle = '#d4d4d4'; // Matte velvet background
  dmRgh.fillRect(0, 0, 512, 512);

  // Fine woven vertical jacquard silk stripes (subtle tonal shimmer)
  for (let x = 0; x < 512; x += 4) {
    const band = Math.floor(x / 16) % 2 === 0;
    dmAlb.fillStyle = band ? 'rgba(92, 18, 25, 0.34)' : 'rgba(26, 4, 7, 0.32)';
    dmAlb.fillRect(x, 0, 2, 512);
    dmRgh.fillStyle = band ? 'rgba(155, 155, 155, 0.45)' : 'rgba(220, 220, 220, 0.4)';
    dmRgh.fillRect(x, 0, 2, 512);
  }

  // Fine-scale ornate Renaissance ogee damask motif (tighter, authentic historic scale!)
  const drawDamaskOgee = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    strokeCol: string,
    fillCol: string,
    lw: number,
  ) => {
    ctx.strokeStyle = strokeCol;
    ctx.fillStyle = fillCol;
    ctx.lineWidth = lw;
    // S-curve acanthus ogee frame
    ctx.beginPath();
    ctx.moveTo(cx, cy - 30);
    ctx.bezierCurveTo(cx + 16, cy - 22, cx + 26, cy - 10, cx + 26, cy);
    ctx.bezierCurveTo(cx + 26, cy + 10, cx + 16, cy + 22, cx, cy + 30);
    ctx.bezierCurveTo(cx - 16, cy + 22, cx - 26, cy + 10, cx - 26, cy);
    ctx.bezierCurveTo(cx - 26, cy - 10, cx - 16, cy - 22, cx, cy - 30);
    ctx.stroke();

    // Inner scrolled fleur-de-lis blossom
    ctx.beginPath();
    ctx.ellipse(cx, cy, 7, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + d * 12, cy - 2, 6, 3.2, d * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + d * 10, cy + 9, 5, 2.6, -d * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy + d * 21, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  for (let gy = -1; gy <= 8; gy++) {
    for (let gx = -1; gx <= 8; gx++) {
      const cx = gx * 64 + (Math.abs(gy) % 2) * 32;
      const cy = gy * 64;
      // Subtle muted garnet & antique-gold thread woven into burgundy silk
      drawDamaskOgee(dmAlb, cx, cy, 'rgba(136, 86, 38, 0.24)', 'rgba(116, 26, 32, 0.48)', 2.0);
      drawDamaskOgee(dmHt, cx, cy, '#bcbcbc', '#d4d4d4', 2.4);
      // Satin silk highlights on the woven pattern (lower roughness catches sconce light!)
      drawDamaskOgee(dmRgh, cx, cy, '#8c8c8c', '#9a9a9a', 2.4);
    }
  }

  // Fine woven textile slub grain & subtle aged fabric patina
  for (let i = 0; i < 6500; i++) {
    const sx = randDm() * 512;
    const sy = randDm() * 512;
    dmAlb.fillStyle = randDm() > 0.5 ? 'rgba(255,220,180,0.035)' : 'rgba(0,0,0,0.12)';
    dmAlb.fillRect(sx, sy, 3, 1);
  }

  const crimsonDamaskAlbedo = track(finalizeTexture(dmAlbC, aniso, true, 2.5, 2.5));
  const crimsonDamaskNormal = track(finalizeTexture(heightCanvasToNormalCanvas(dmHtC, 1.45), aniso, false, 2.5, 2.5));
  const crimsonDamaskRoughness = track(finalizeTexture(dmRghC, aniso, false, 2.5, 2.5));

  // =========================================================================
  // 4. Plush Fillmore Axminster Wool Theater Carpet (Rich & Muted, No Neon Lines)
  // =========================================================================
  const [cpAlbC, cpAlb] = makeCanvas(512, 512);
  const [cpHtC, cpHt] = makeCanvas(512, 512);
  const randCp = mulberry32(771);
  cpAlb.fillStyle = '#2d090d';
  cpAlb.fillRect(0, 0, 512, 512);
  cpHt.fillStyle = '#787878';
  cpHt.fillRect(0, 0, 512, 512);

  // Subtle woven diamond trellis in muted antique bronze-gold (blends into wool!)
  cpAlb.strokeStyle = 'rgba(148, 106, 46, 0.42)';
  cpAlb.lineWidth = 3;
  cpHt.strokeStyle = '#a8a8a8';
  cpHt.lineWidth = 3;
  for (let i = -512; i <= 1024; i += 128) {
    for (const ctx of [cpAlb, cpHt]) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 512, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i + 512, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
    }
  }
  // Woven Renaissance floral rosettes
  for (let y = 64; y < 512; y += 128) {
    for (let x = 64; x < 512; x += 128) {
      cpAlb.fillStyle = '#191d2b';
      cpAlb.beginPath();
      cpAlb.arc(x, y, 28, 0, Math.PI * 2);
      cpAlb.fill();
      cpAlb.strokeStyle = 'rgba(166, 122, 54, 0.56)';
      cpAlb.lineWidth = 2.5;
      cpAlb.stroke();

      // 8-petal muted crimson-gold floral inner rosette
      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2;
        cpAlb.fillStyle = p % 2 === 0 ? '#5c141c' : '#8f642c';
        cpAlb.beginPath();
        cpAlb.ellipse(x + Math.cos(a) * 14, y + Math.sin(a) * 14, 7, 4, a, 0, Math.PI * 2);
        cpAlb.fill();
      }
      cpAlb.fillStyle = '#a87d39';
      cpAlb.beginPath();
      cpAlb.arc(x, y, 5, 0, Math.PI * 2);
      cpAlb.fill();
    }
  }
  // Dense wool carpet pile tuft grain & foot-traffic mottling
  for (let i = 0; i < 14000; i++) {
    const nx = randCp() * 512;
    const ny = randCp() * 512;
    cpAlb.fillStyle = randCp() > 0.5 ? 'rgba(210,170,120,0.045)' : 'rgba(0,0,0,0.16)';
    cpAlb.fillRect(nx, ny, 2, 2);
    const hv = randCp() > 0.5 ? 168 : 92;
    cpHt.fillStyle = `rgb(${hv},${hv},${hv})`;
    cpHt.fillRect(nx, ny, 2, 2);
  }
  const fillmoreCarpetAlbedo = track(finalizeTexture(cpAlbC, aniso, true, 6, 8));
  const fillmoreCarpetNormal = track(finalizeTexture(heightCanvasToNormalCanvas(cpHtC, 1.5), aniso, false, 6, 8));

  // =========================================================================
  // 5. Honed Veined Marble & Brass-Inlaid Grand Lobby Terrazzo Floor
  // =========================================================================
  const [tzAlbC, tzAlb] = makeCanvas(512, 512);
  const [tzHtC, tzHt] = makeCanvas(512, 512);
  const [tzRghC, tzRgh] = makeCanvas(512, 512);
  const tzAlbImg = tzAlb.createImageData(512, 512);
  const tzHtImg = tzHt.createImageData(512, 512);
  const tzRghImg = tzRgh.createImageData(512, 512);

  const tzTile = 128;
  for (let y = 0; y < 512; y++) {
    const v = y / 512;
    const ty = Math.floor(y / tzTile);
    const ly = y - ty * tzTile;
    for (let x = 0; x < 512; x++) {
      const u = x / 512;
      const tx = Math.floor(x / tzTile);
      const lx = x - tx * tzTile;
      const isDark = (tx + ty) % 2 === 1;
      const edge = Math.min(Math.min(lx, tzTile - lx), Math.min(ly, tzTile - ly));

      // Organic marble veining via domain-warped sine + fBm
      const warp = fbmTile(u, v, 6, 4, isDark ? 611 : 612);
      const fine = fbmTile(u, v, 24, 2, 613);
      const veinWave = Math.abs(Math.sin((u * 5 + v * 3.5 + warp * 2.8) * Math.PI));
      const vein = Math.pow(1 - veinWave, 7.0);
      const tileVar = (hash2Tile(tx, ty, 8, 614) - 0.5) * 14;

      let r: number;
      let g: number;
      let b: number;
      let hVal: number;
      let rghVal: number;

      if (edge < 2) {
        // Thin inlaid antique brass terrazzo divider strip with dark crevice
        r = 112;
        g = 88;
        b = 48;
        hVal = 104;
        rghVal = 118;
      } else if (isDark) {
        // Aged Nero Marquina / Dark Emperador marble (warm charcoal-brown slate, NOT pitch black)
        const base = 46 + tileVar * 0.55 + (warp - 0.5) * 18 + (fine - 0.5) * 9;
        r = base + vein * 64;
        g = base * 0.92 + vein * 54;
        b = base * 0.88 + vein * 42;
        hVal = 180 + (fine - 0.5) * 10;
        rghVal = 72 + (warp - 0.5) * 34 + vein * 24;
      } else {
        // Honed aged Crema Marfil / warm honey-travertine marble (soft vintage warmth, zero stark white)
        const base = 156 + tileVar + (warp - 0.5) * 22 + (fine - 0.5) * 10;
        r = base - vein * 38;
        g = base * 0.91 - vein * 35;
        b = base * 0.79 - vein * 30;
        hVal = 180 + (fine - 0.5) * 10;
        rghVal = 84 + (warp - 0.5) * 36 + vein * 22;
      }

      const idx = (y * 512 + x) * 4;
      tzAlbImg.data[idx] = clampByte(r);
      tzAlbImg.data[idx + 1] = clampByte(g);
      tzAlbImg.data[idx + 2] = clampByte(b);
      tzAlbImg.data[idx + 3] = 255;

      const hb = clampByte(hVal);
      tzHtImg.data[idx] = hb;
      tzHtImg.data[idx + 1] = hb;
      tzHtImg.data[idx + 2] = hb;
      tzHtImg.data[idx + 3] = 255;

      const rb = clampByte(rghVal);
      tzRghImg.data[idx] = rb;
      tzRghImg.data[idx + 1] = rb;
      tzRghImg.data[idx + 2] = rb;
      tzRghImg.data[idx + 3] = 255;
    }
  }
  tzAlb.putImageData(tzAlbImg, 0, 0);
  tzHt.putImageData(tzHtImg, 0, 0);
  tzRgh.putImageData(tzRghImg, 0, 0);

  const lobbyTerrazzoAlbedo = track(finalizeTexture(tzAlbC, aniso, true, 4, 2.5));
  const lobbyTerrazzoNormal = track(finalizeTexture(heightCanvasToNormalCanvas(tzHtC, 1.3), aniso, false, 4, 2.5));
  const lobbyTerrazzoRoughness = track(finalizeTexture(tzRghC, aniso, false, 4, 2.5));

  // =========================================================================
  // 5B. Architectural Veined Cream Marble & Dark Nero Marble (Wainscoting & Columns)
  // =========================================================================
  const [cmC, cmCtx] = makeCanvas(256, 256);
  const [dm2C, dm2Ctx] = makeCanvas(256, 256);
  const [mrC, mrCtx] = makeCanvas(256, 256);
  const cmImg = cmCtx.createImageData(256, 256);
  const dm2Img = dm2Ctx.createImageData(256, 256);
  const mrImg = mrCtx.createImageData(256, 256);

  for (let y = 0; y < 256; y++) {
    const v = y / 256;
    for (let x = 0; x < 256; x++) {
      const u = x / 256;
      const w1 = fbmTile(u, v, 4, 4, 701);
      const w2 = fbmTile(u, v, 12, 3, 702);
      const vein1 = Math.pow(1 - Math.abs(Math.sin((u * 3.0 + v * 2.0 + w1 * 2.6) * Math.PI)), 8.0);
      const vein2 = Math.pow(1 - Math.abs(Math.sin((u * 5.0 - v * 4.0 + w2 * 1.9) * Math.PI)), 10.0);
      const vein = Math.min(1, vein1 + vein2 * 0.6);

      // Cream veined travertine/marble
      const cr = 196 + (w1 - 0.5) * 18 - vein * 46;
      const cg = 184 + (w1 - 0.5) * 16 - vein * 44;
      const cb = 161 + (w1 - 0.5) * 14 - vein * 38;

      // Dark Rosso/Nero veined marble (subtle honed veining)
      const dr = 34 + (w1 - 0.5) * 10 + vein * 42;
      const dg = 29 + (w1 - 0.5) * 9 + vein * 36;
      const db = 28 + (w1 - 0.5) * 9 + vein * 28;

      const rgh = 58 + (w1 - 0.5) * 28 + vein * 28;

      const idx = (y * 256 + x) * 4;
      cmImg.data[idx] = clampByte(cr);
      cmImg.data[idx + 1] = clampByte(cg);
      cmImg.data[idx + 2] = clampByte(cb);
      cmImg.data[idx + 3] = 255;

      dm2Img.data[idx] = clampByte(dr);
      dm2Img.data[idx + 1] = clampByte(dg);
      dm2Img.data[idx + 2] = clampByte(db);
      dm2Img.data[idx + 3] = 255;

      const rb = clampByte(rgh);
      mrImg.data[idx] = rb;
      mrImg.data[idx + 1] = rb;
      mrImg.data[idx + 2] = rb;
      mrImg.data[idx + 3] = 255;
    }
  }
  cmCtx.putImageData(cmImg, 0, 0);
  dm2Ctx.putImageData(dm2Img, 0, 0);
  mrCtx.putImageData(mrImg, 0, 0);

  const creamMarbleAlbedo = track(finalizeTexture(cmC, aniso, true, 2, 2));
  const darkMarbleAlbedo = track(finalizeTexture(dm2C, aniso, true, 2, 2));
  const marbleRoughness = track(finalizeTexture(mrC, aniso, false, 2, 2));

  // =========================================================================
  // 5C. Hand-Laid Antique Patinated Gold Leaf & Cast Metal Micro-Grain
  // =========================================================================
  const [glAlbC, glAlb] = makeCanvas(256, 256);
  const [glHtC, glHt] = makeCanvas(256, 256);
  const [glRghC, glRgh] = makeCanvas(256, 256);
  const glAlbImg = glAlb.createImageData(256, 256);
  const glHtImg = glHt.createImageData(256, 256);
  const glRghImg = glRgh.createImageData(256, 256);

  for (let y = 0; y < 256; y++) {
    const v = y / 256;
    for (let x = 0; x < 256; x++) {
      const u = x / 256;
      const patina = fbmTile(u, v, 6, 4, 801);
      const brush = fbmTile(u * 4, v, 8, 3, 802);
      // Subtle 64px gold-leaf square lap seam
      const seamX = Math.min(x % 64, 64 - (x % 64)) < 1.5 ? 1 : 0;
      const seamY = Math.min(y % 64, 64 - (y % 64)) < 1.5 ? 1 : 0;
      const seam = Math.max(seamX, seamY);

      // Tarnished bronze-umber patina in recesses vs burnished warm 23k gold highlights
      const burnish = 0.72 + patina * 0.36 + (brush - 0.5) * 0.12 - seam * 0.1;
      const r = 198 * burnish;
      const g = 152 * burnish;
      const b = 68 * burnish;

      const hVal = 128 + (patina - 0.5) * 42 + (brush - 0.5) * 24 - seam * 18;
      // Burnished gold is glossy (~0.24), tarnished crevices are rougher (~0.56)
      const rgh = 72 + (1 - patina) * 82 + (brush - 0.5) * 20 + seam * 24;

      const idx = (y * 256 + x) * 4;
      glAlbImg.data[idx] = clampByte(r);
      glAlbImg.data[idx + 1] = clampByte(g);
      glAlbImg.data[idx + 2] = clampByte(b);
      glAlbImg.data[idx + 3] = 255;

      const hb = clampByte(hVal);
      glHtImg.data[idx] = hb;
      glHtImg.data[idx + 1] = hb;
      glHtImg.data[idx + 2] = hb;
      glHtImg.data[idx + 3] = 255;

      const rb = clampByte(rgh);
      glRghImg.data[idx] = rb;
      glRghImg.data[idx + 1] = rb;
      glRghImg.data[idx + 2] = rb;
      glRghImg.data[idx + 3] = 255;
    }
  }
  glAlb.putImageData(glAlbImg, 0, 0);
  glHt.putImageData(glHtImg, 0, 0);
  glRgh.putImageData(glRghImg, 0, 0);

  const gildedGoldAlbedo = track(finalizeTexture(glAlbC, aniso, true, 3, 3));
  const gildedGoldNormal = track(finalizeTexture(heightCanvasToNormalCanvas(glHtC, 1.4), aniso, false, 3, 3));
  const gildedGoldRoughness = track(finalizeTexture(glRghC, aniso, false, 3, 3));

  // Cast wrought iron / architectural bronze micro-grain
  const [cmHtC, cmHt] = makeCanvas(256, 256);
  const [cmRghC, cmRgh] = makeCanvas(256, 256);
  const cmHtImg = cmHt.createImageData(256, 256);
  const cmRghImg = cmRgh.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const n = fbmTile(x / 256, y / 256, 16, 4, 833);
      const h = clampByte(110 + n * 70);
      const r = clampByte(104 + n * 78);
      const idx = (y * 256 + x) * 4;
      cmHtImg.data[idx] = h;
      cmHtImg.data[idx + 1] = h;
      cmHtImg.data[idx + 2] = h;
      cmHtImg.data[idx + 3] = 255;
      cmRghImg.data[idx] = r;
      cmRghImg.data[idx + 1] = r;
      cmRghImg.data[idx + 2] = r;
      cmRghImg.data[idx + 3] = 255;
    }
  }
  cmHt.putImageData(cmHtImg, 0, 0);
  cmRgh.putImageData(cmRghImg, 0, 0);
  const castMetalNormal = track(finalizeTexture(heightCanvasToNormalCanvas(cmHtC, 1.6), aniso, false, 3, 3));
  const castMetalRoughness = track(finalizeTexture(cmRghC, aniso, false, 3, 3));

  // =========================================================================
  // 6. Dark Scuffed Concert Stage Maple Decking (Realistic Satin Wear)
  // =========================================================================
  const [stAlbC, stAlb] = makeCanvas(512, 512);
  const [stHtC, stHt] = makeCanvas(512, 512);
  const [stRghC, stRgh] = makeCanvas(512, 512);
  const randSt = mulberry32(909);
  const plankCount = 16;
  const pH = 512 / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const y = p * pH;
    const tone = randSt();
    // Authentic dark espresso-ebony scuffed concert stage deck
    const r = Math.round(38 + tone * 20);
    const g = Math.round(28 + tone * 14);
    const b = Math.round(22 + tone * 11);
    stAlb.fillStyle = `rgb(${r},${g},${b})`;
    stAlb.fillRect(0, y, 512, pH - 1.5);
    stAlb.fillStyle = '#0e0a08';
    stAlb.fillRect(0, y + pH - 1.5, 512, 1.5);

    // Staggered butt joint
    const buttX = Math.round(((p * 173 + 64) % 440) + 32);
    stAlb.fillStyle = '#0e0a08';
    stAlb.fillRect(buttX, y, 1.5, pH);

    stHt.fillStyle = '#b4b4b4';
    stHt.fillRect(0, y + 1, 512, pH - 2);
    stHt.fillStyle = '#242424';
    stHt.fillRect(0, y + pH - 1.5, 512, 1.5);
    stHt.fillRect(buttX, y, 1.5, pH);

    const rgh = Math.round(98 + (1 - tone) * 64);
    stRgh.fillStyle = `rgb(${rgh},${rgh},${rgh})`;
    stRgh.fillRect(0, y, 512, pH);

    // Fine directional maple wood grain streaks
    for (let s = 0; s < 18; s++) {
      stAlb.fillStyle = randSt() > 0.5 ? 'rgba(10,6,4,0.28)' : 'rgba(92,68,48,0.14)';
      stAlb.fillRect(0, y + randSt() * (pH - 2), 512, 1.1);
    }
  }
  // Concert stage scuffs, road-case drag marks & matte gaffer tape residue
  for (let i = 0; i < 110; i++) {
    const sx = randSt() * 512;
    const sy = randSt() * 512;
    const sw = 12 + randSt() * 34;
    stRgh.fillStyle = randSt() > 0.4 ? 'rgba(218,218,218,0.24)' : 'rgba(65,65,65,0.22)';
    stRgh.fillRect(sx, sy, sw, 2.5);
    stAlb.fillStyle = 'rgba(120,104,88,0.06)';
    stAlb.fillRect(sx, sy, sw, 2);
  }
  const stageWoodAlbedo = track(finalizeTexture(stAlbC, aniso, true, 4, 3));
  const stageWoodNormal = track(finalizeTexture(heightCanvasToNormalCanvas(stHtC, 2.1), aniso, false, 4, 3));
  const stageWoodRoughness = track(finalizeTexture(stRghC, aniso, false, 4, 3));

  // =========================================================================
  // 7. Ornate Aged Cream & Antique-Gold Coffered Architectural Plaster
  // =========================================================================
  const [plAlbC, plAlb] = makeCanvas(512, 512);
  const [plHtC, plHt] = makeCanvas(512, 512);
  const randPl = mulberry32(19257);

  // Deep aged architectural coffer recess with dramatic shadow pocket & antique bronze-gold moldings
  const plGrad = plAlb.createRadialGradient(256, 256, 28, 256, 256, 330);
  plGrad.addColorStop(0, '#b59d78');
  plGrad.addColorStop(0.55, '#8f7755');
  plGrad.addColorStop(0.84, '#5e4b34');
  plGrad.addColorStop(1, '#3d2f1f');
  plAlb.fillStyle = plGrad;
  plAlb.fillRect(0, 0, 512, 512);

  plHt.fillStyle = '#484848';
  plHt.fillRect(0, 0, 512, 512);

  // Outer raised structural rib & deep stepped shadow cavity
  plAlb.strokeStyle = '#9a8464';
  plAlb.lineWidth = 34;
  plAlb.strokeRect(12, 12, 488, 488);
  plAlb.strokeStyle = 'rgba(26, 17, 10, 0.58)';
  plAlb.lineWidth = 22;
  plAlb.strokeRect(36, 36, 440, 440);

  // Stepped antique-gold leaf molding frames
  plAlb.strokeStyle = '#8b6628';
  plAlb.lineWidth = 14;
  plAlb.strokeRect(48, 48, 416, 416);
  plAlb.strokeStyle = '#bc9240';
  plAlb.lineWidth = 4;
  plAlb.strokeRect(52, 52, 408, 408);

  plAlb.strokeStyle = 'rgba(24, 15, 8, 0.52)';
  plAlb.lineWidth = 14;
  plAlb.strokeRect(78, 78, 356, 356);
  plAlb.strokeStyle = '#946d2b';
  plAlb.lineWidth = 6;
  plAlb.strokeRect(86, 86, 340, 340);

  plHt.strokeStyle = '#f0f0f0';
  plHt.lineWidth = 34;
  plHt.strokeRect(12, 12, 488, 488);
  plHt.strokeStyle = '#cccccc';
  plHt.lineWidth = 14;
  plHt.strokeRect(48, 48, 416, 416);
  plHt.strokeStyle = '#a8a8a8';
  plHt.lineWidth = 10;
  plHt.strokeRect(86, 86, 340, 340);

  // Sculpted classical plaster rosette in center of coffer with deep ambient shadow
  plAlb.fillStyle = 'rgba(24, 16, 9, 0.42)';
  plAlb.beginPath();
  plAlb.arc(262, 262, 92, 0, Math.PI * 2);
  plAlb.fill();

  plAlb.strokeStyle = '#9e742e';
  plAlb.lineWidth = 8;
  plAlb.beginPath();
  plAlb.arc(256, 256, 88, 0, Math.PI * 2);
  plAlb.stroke();
  plHt.strokeStyle = '#f2f2f2';
  plHt.lineWidth = 14;
  plHt.beginPath();
  plHt.arc(256, 256, 88, 0, Math.PI * 2);
  plHt.stroke();

  // Radiating acanthus petals inside rosette
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    plAlb.fillStyle = '#b68a3b';
    plAlb.beginPath();
    plAlb.ellipse(256 + Math.cos(a) * 48, 256 + Math.sin(a) * 48, 23, 10, a, 0, Math.PI * 2);
    plAlb.fill();
    plHt.fillStyle = '#ececec';
    plHt.beginPath();
    plHt.ellipse(256 + Math.cos(a) * 48, 256 + Math.sin(a) * 48, 23, 10, a, 0, Math.PI * 2);
    plHt.fill();
  }
  plAlb.fillStyle = '#855f23';
  plAlb.beginPath();
  plAlb.arc(256, 256, 20, 0, Math.PI * 2);
  plAlb.fill();

  // Subtle plaster patina & ceiling soot speckles
  for (let i = 0; i < 4500; i++) {
    plAlb.fillStyle = randPl() > 0.45 ? 'rgba(32,22,14,0.1)' : 'rgba(240,222,190,0.045)';
    plAlb.fillRect(randPl() * 512, randPl() * 512, 2, 2);
  }

  const ornatePlasterAlbedo = track(finalizeTexture(plAlbC, aniso, true, 3, 2));
  const ornatePlasterNormal = track(finalizeTexture(heightCanvasToNormalCanvas(plHtC, 3.2), aniso, false, 3, 2));

  // =========================================================================
  // 8. Rich Lacquered Honduran Mahogany Millwork (Bar, FOH Booth, Doors)
  // =========================================================================
  const [mhAlbC, mhAlb] = makeCanvas(256, 256);
  const [mhHtC, mhHt] = makeCanvas(256, 256);
  const [mhRghC, mhRgh] = makeCanvas(256, 256);
  const mhAlbImg = mhAlb.createImageData(256, 256);
  const mhHtImg = mhHt.createImageData(256, 256);
  const mhRghImg = mhRgh.createImageData(256, 256);

  for (let y = 0; y < 256; y++) {
    const v = y / 256;
    for (let x = 0; x < 256; x++) {
      const u = x / 256;
      const warp = fbmTile(u, v, 4, 3, 551);
      const ring = Math.sin((v * 22 + warp * 4.5) * Math.PI) * 0.5 + 0.5;
      const pores = fbmTile(u * 2, v * 8, 8, 2, 552);

      const r = 46 + ring * 30 - (pores < 0.25 ? 14 : 0);
      const g = 21 + ring * 15 - (pores < 0.25 ? 8 : 0);
      const b = 13 + ring * 9 - (pores < 0.25 ? 5 : 0);

      const hVal = 128 + (ring - 0.5) * 32 - (pores < 0.25 ? 28 : 0);
      const rgh = 74 + (1 - ring) * 34 + (pores < 0.25 ? 52 : 0);

      const idx = (y * 256 + x) * 4;
      mhAlbImg.data[idx] = clampByte(r);
      mhAlbImg.data[idx + 1] = clampByte(g);
      mhAlbImg.data[idx + 2] = clampByte(b);
      mhAlbImg.data[idx + 3] = 255;

      const hb = clampByte(hVal);
      mhHtImg.data[idx] = hb;
      mhHtImg.data[idx + 1] = hb;
      mhHtImg.data[idx + 2] = hb;
      mhHtImg.data[idx + 3] = 255;

      const rb = clampByte(rgh);
      mhRghImg.data[idx] = rb;
      mhRghImg.data[idx + 1] = rb;
      mhRghImg.data[idx + 2] = rb;
      mhRghImg.data[idx + 3] = 255;
    }
  }
  mhAlb.putImageData(mhAlbImg, 0, 0);
  mhHt.putImageData(mhHtImg, 0, 0);
  mhRgh.putImageData(mhRghImg, 0, 0);

  const mahoganyWoodAlbedo = track(finalizeTexture(mhAlbC, aniso, true, 2, 2));
  const mahoganyWoodNormal = track(finalizeTexture(heightCanvasToNormalCanvas(mhHtC, 1.4), aniso, false, 2, 2));
  const mahoganyWoodRoughness = track(finalizeTexture(mhRghC, aniso, false, 2, 2));

  // =========================================================================
  // 9. Heavy Crushed Theater Velvet Normal + Nap Roughness
  // =========================================================================
  const [vlHtC, vlHt] = makeCanvas(256, 256);
  const [vlRghC, vlRgh] = makeCanvas(256, 256);
  const vlHtImg = vlHt.createImageData(256, 256);
  const vlRghImg = vlRgh.createImageData(256, 256);
  for (let y = 0; y < 256; y++) {
    const v = y / 256;
    for (let x = 0; x < 256; x++) {
      const u = x / 256;
      const nap = fbmTile(u, v, 8, 3, 221);
      const weave = fbmTile(u, v, 48, 2, 222);
      const fold = Math.sin(u * Math.PI * 6) * 0.5 + 0.5;
      const h = clampByte(90 + fold * 48 + (nap - 0.5) * 44 + (weave - 0.5) * 38);
      const rgh = clampByte(188 + (nap - 0.5) * 48 + (1 - fold) * 20);
      const idx = (y * 256 + x) * 4;
      vlHtImg.data[idx] = h;
      vlHtImg.data[idx + 1] = h;
      vlHtImg.data[idx + 2] = h;
      vlHtImg.data[idx + 3] = 255;
      vlRghImg.data[idx] = rgh;
      vlRghImg.data[idx + 1] = rgh;
      vlRghImg.data[idx + 2] = rgh;
      vlRghImg.data[idx + 3] = 255;
    }
  }
  vlHt.putImageData(vlHtImg, 0, 0);
  vlRgh.putImageData(vlRghImg, 0, 0);
  const velvetNormal = track(finalizeTexture(heightCanvasToNormalCanvas(vlHtC, 1.5), aniso, false, 4, 4));
  const velvetRoughness = track(finalizeTexture(vlRghC, aniso, false, 4, 4));

  // =========================================================================
  // 9B. AAA 1925 Channel-Tufted Mohair Plush Theater-Seat Upholstery (Albedo + Normal + Roughness)
  // =========================================================================
  const [svAlbC, svAlb] = makeCanvas(512, 512);
  const [svHMapC, svHMap] = makeCanvas(512, 512);
  const [svRghC, svRgh] = makeCanvas(512, 512);
  const svAlbImg = svAlb.createImageData(512, 512);
  const svHMapImg = svHMap.createImageData(512, 512);
  const svRghImg = svRgh.createImageData(512, 512);

  const channelCount = 5;
  for (let y = 0; y < 512; y++) {
    const v = y / 512;
    // Soft vertical pillow crown & top/bottom welt seam tuck
    const edgeV = Math.min(v, 1 - v);
    const vPillow = Math.sin(Math.min(1, edgeV / 0.14) * Math.PI * 0.5);
    const vBorderWelt = edgeV < 0.032 ? 0.52 + 0.48 * (edgeV / 0.032) : 1.0;

    for (let x = 0; x < 512; x++) {
      const u = x / 512;
      const edgeU = Math.min(u, 1 - u);
      const uBorderWelt = edgeU < 0.032 ? 0.52 + 0.48 * (edgeU / 0.032) : 1.0;

      // 5 tailored vertical upholstery channels (fades smoothly near top/bottom seams)
      const chPhase = (u * channelCount) % 1.0;
      const chArc = Math.sin(chPhase * Math.PI); // 0 in stitch valley, 1 at channel crown
      const chCrease = Math.pow(chArc, 0.42);
      const channelProfile = 1.0 - (1.0 - chCrease) * vPillow * 0.85;

      // Subtle micro-stitch ticks along each channel crease
      const distValley = Math.min(chPhase, 1.0 - chPhase);
      const stitchTick = distValley < 0.025 && (Math.floor(y / 6) % 2 === 0) ? 0.84 : 1.0;

      // Crushed mohair velvet nap & woven plush fiber micro-grain
      const nap = fbmTile(u, v, 6, 3, 291);
      const brush = fbmTile(u * 2.0, v * 0.5, 16, 2, 292);
      const weave = fbmTile(u, v, 64, 2, 293);

      // Gentle authentic center wear/sheen on high-contact cushion crown
      const distCenter = Math.hypot((u - 0.5) * 1.4, (v - 0.5) * 1.3);
      const wearHighlight = Math.max(0, 1.0 - distCenter) * 0.12;

      const ao = Math.min(vBorderWelt, uBorderWelt) * (0.48 + 0.52 * channelProfile) * stitchTick;
      const tone = (0.86 + (nap - 0.5) * 0.24 + (brush - 0.5) * 0.1 + wearHighlight) * ao;

      const r = clampByte(116 * tone + (weave - 0.5) * 12);
      const g = clampByte(17 * tone + (weave - 0.5) * 5);
      const b = clampByte(24 * tone + (weave - 0.5) * 6);

      const hVal = clampByte(
        38 +
          channelProfile * vPillow * 155 +
          Math.min(vBorderWelt, uBorderWelt) * 28 +
          (nap - 0.5) * 18 +
          (weave - 0.5) * 16,
      );
      const rghVal = clampByte(
        214 - channelProfile * 24 - wearHighlight * 70 + (nap - 0.5) * 34 + (1 - ao) * 26,
      );

      const idx = (y * 512 + x) * 4;
      svAlbImg.data[idx] = r;
      svAlbImg.data[idx + 1] = g;
      svAlbImg.data[idx + 2] = b;
      svAlbImg.data[idx + 3] = 255;

      svHMapImg.data[idx] = hVal;
      svHMapImg.data[idx + 1] = hVal;
      svHMapImg.data[idx + 2] = hVal;
      svHMapImg.data[idx + 3] = 255;

      svRghImg.data[idx] = rghVal;
      svRghImg.data[idx + 1] = rghVal;
      svRghImg.data[idx + 2] = rghVal;
      svRghImg.data[idx + 3] = 255;
    }
  }
  svAlb.putImageData(svAlbImg, 0, 0);
  svHMap.putImageData(svHMapImg, 0, 0);
  svRgh.putImageData(svRghImg, 0, 0);

  const seatVelvetAlbedo = track(finalizeTexture(svAlbC, aniso, true, 1, 1));
  seatVelvetAlbedo.wrapS = THREE.ClampToEdgeWrapping;
  seatVelvetAlbedo.wrapT = THREE.ClampToEdgeWrapping;
  const seatVelvetNormal = track(finalizeTexture(heightCanvasToNormalCanvas(svHMapC, 2.8), aniso, false, 1, 1));
  seatVelvetNormal.wrapS = THREE.ClampToEdgeWrapping;
  seatVelvetNormal.wrapT = THREE.ClampToEdgeWrapping;
  const seatVelvetRoughness = track(finalizeTexture(svRghC, aniso, false, 1, 1));
  seatVelvetRoughness.wrapS = THREE.ClampToEdgeWrapping;
  seatVelvetRoughness.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 10. Weathered Detroit Woodward Ave Sidewalk Concrete (+ Normal & Damp Roughness)
  // =========================================================================
  const [swAlbC, swAlb] = makeCanvas(512, 512);
  const [swHtC, swHt] = makeCanvas(512, 512);
  const [swRghC, swRgh] = makeCanvas(512, 512);
  const swAlbImg = swAlb.createImageData(512, 512);
  const swHtImg = swHt.createImageData(512, 512);
  const swRghImg = swRgh.createImageData(512, 512);

  const slab = 128;
  for (let y = 0; y < 512; y++) {
    const v = y / 512;
    const sy = y % slab;
    const ty = Math.floor(y / slab);
    for (let x = 0; x < 512; x++) {
      const u = x / 512;
      const sx = x % slab;
      const tx = Math.floor(x / slab);
      const edge = Math.min(Math.min(sx, slab - sx), Math.min(sy, slab - sy));

      const macro = fbmTile(u, v, 4, 4, 808);
      const agg = fbmTile(u, v, 32, 2, 809);
      const damp = fbmTile(u, v, 6, 3, 810);
      const slabShift = (hash2Tile(tx, ty, 8, 811) - 0.5) * 14;

      const isJoint = edge < 2;
      const jointShadow = Math.min(1, edge / 6);

      let r: number;
      let g: number;
      let b: number;
      let hVal: number;
      let rghVal: number;

      if (isJoint) {
        r = 52;
        g = 53;
        b = 56;
        hVal = 40;
        rghVal = 240;
      } else {
        // Realistic dark weathered urban gray concrete with warm grime & subtle damp patches
        const dampDark = damp > 0.62 ? (damp - 0.62) * 52 : 0;
        const base = (102 + slabShift + (macro - 0.5) * 26 + (agg - 0.5) * 18 - dampDark) * (0.86 + 0.14 * jointShadow);
        r = base * 1.01;
        g = base * 0.99;
        b = base * 0.96;
        hVal = 132 + (agg - 0.5) * 44 + (macro - 0.5) * 22;
        // Damp sidewalk areas catch soft marquee specular bounce!
        rghVal = damp > 0.62 ? 96 + (1 - damp) * 140 : 186 + (agg - 0.5) * 34;
      }

      const idx = (y * 512 + x) * 4;
      swAlbImg.data[idx] = clampByte(r);
      swAlbImg.data[idx + 1] = clampByte(g);
      swAlbImg.data[idx + 2] = clampByte(b);
      swAlbImg.data[idx + 3] = 255;

      const hb = clampByte(hVal);
      swHtImg.data[idx] = hb;
      swHtImg.data[idx + 1] = hb;
      swHtImg.data[idx + 2] = hb;
      swHtImg.data[idx + 3] = 255;

      const rb = clampByte(rghVal);
      swRghImg.data[idx] = rb;
      swRghImg.data[idx + 1] = rb;
      swRghImg.data[idx + 2] = rb;
      swRghImg.data[idx + 3] = 255;
    }
  }
  swAlb.putImageData(swAlbImg, 0, 0);
  swHt.putImageData(swHtImg, 0, 0);
  swRgh.putImageData(swRghImg, 0, 0);

  const sidewalkConcreteAlbedo = track(finalizeTexture(swAlbC, aniso, true, 6, 3));
  const sidewalkConcreteNormal = track(finalizeTexture(heightCanvasToNormalCanvas(swHtC, 2.0), aniso, false, 6, 3));
  const sidewalkConcreteRoughness = track(finalizeTexture(swRghC, aniso, false, 6, 3));

  // =========================================================================
  // 10B. Detroit Woodward Ave Damp Aggregate Asphalt (Catches Marquee Reflections!)
  // =========================================================================
  const [asAlbC, asAlb] = makeCanvas(512, 512);
  const [asHtC, asHt] = makeCanvas(512, 512);
  const [asRghC, asRgh] = makeCanvas(512, 512);
  const asAlbImg = asAlb.createImageData(512, 512);
  const asHtImg = asHt.createImageData(512, 512);
  const asRghImg = asRgh.createImageData(512, 512);

  for (let y = 0; y < 512; y++) {
    const v = y / 512;
    for (let x = 0; x < 512; x++) {
      const u = x / 512;
      const puddle = fbmTile(u, v, 4, 4, 911);
      const pebble = fbmTile(u, v, 48, 2, 912);
      const tireTrack = Math.sin(v * Math.PI * 4) * 0.5 + 0.5;
      const isWet = puddle > 0.56;
      const wetAmt = isWet ? Math.min(1, (puddle - 0.56) * 3.5) : 0;

      const base = (36 + (pebble - 0.5) * 18 + (puddle - 0.5) * 12) * (1 - wetAmt * 0.36);
      const r = base;
      const g = base * 1.02;
      const b = base * 1.07;

      const hVal = 128 + (pebble - 0.5) * 70 * (1 - wetAmt * 0.65);
      // Damp Detroit night street asphalt has slick glossy puddles & subtle tire-worn sheen
      const rghVal = isWet ? 44 + (1 - wetAmt) * 90 : 168 + (1 - tireTrack) * 36 + (pebble - 0.5) * 28;

      const idx = (y * 512 + x) * 4;
      asAlbImg.data[idx] = clampByte(r);
      asAlbImg.data[idx + 1] = clampByte(g);
      asAlbImg.data[idx + 2] = clampByte(b);
      asAlbImg.data[idx + 3] = 255;

      const hb = clampByte(hVal);
      asHtImg.data[idx] = hb;
      asHtImg.data[idx + 1] = hb;
      asHtImg.data[idx + 2] = hb;
      asHtImg.data[idx + 3] = 255;

      const rb = clampByte(rghVal);
      asRghImg.data[idx] = rb;
      asRghImg.data[idx + 1] = rb;
      asRghImg.data[idx + 2] = rb;
      asRghImg.data[idx + 3] = 255;
    }
  }
  asAlb.putImageData(asAlbImg, 0, 0);
  asHt.putImageData(asHtImg, 0, 0);
  asRgh.putImageData(asRghImg, 0, 0);

  const asphaltAlbedo = track(finalizeTexture(asAlbC, aniso, true, 6, 4));
  const asphaltNormal = track(finalizeTexture(heightCanvasToNormalCanvas(asHtC, 2.2), aniso, false, 6, 4));
  const asphaltRoughness = track(finalizeTexture(asRghC, aniso, false, 6, 4));

  // =========================================================================
  // 10C. Organic Dense Boxwood Evergreen Leaf-Cluster Texture
  // =========================================================================
  const [flAlbC, flAlb] = makeCanvas(256, 256);
  const [flHtC, flHt] = makeCanvas(256, 256);
  const randFl = mulberry32(4421);
  flAlb.fillStyle = '#122416';
  flAlb.fillRect(0, 0, 256, 256);
  flHt.fillStyle = '#383838';
  flHt.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 950; i++) {
    const lx = randFl() * 256;
    const ly = randFl() * 256;
    const ang = randFl() * Math.PI * 2;
    const rw = 4 + randFl() * 5;
    const rh = 2.2 + randFl() * 2.8;
    const shade = randFl();
    const r = Math.round(22 + shade * 24);
    const g = Math.round(44 + shade * 38);
    const b = Math.round(22 + shade * 18);
    flAlb.fillStyle = `rgb(${r},${g},${b})`;
    flAlb.beginPath();
    flAlb.ellipse(lx, ly, rw, rh, ang, 0, Math.PI * 2);
    flAlb.fill();

    const hv = Math.round(105 + shade * 135);
    flHt.fillStyle = `rgb(${hv},${hv},${hv})`;
    flHt.beginPath();
    flHt.ellipse(lx, ly, rw, rh, ang, 0, Math.PI * 2);
    flHt.fill();
  }
  const foliageAlbedo = track(finalizeTexture(flAlbC, aniso, true, 3, 3));
  const foliageNormal = track(finalizeTexture(heightCanvasToNormalCanvas(flHtC, 2.8), aniso, false, 3, 3));

  // =========================================================================
  // 11. Dynamic Marquee Readerboard Texture
  // =========================================================================
  const [mqC, mqCtx] = makeCanvas(1024, 256);
  drawMarqueeCanvas(mqCtx, 1024, 256, initialHeadline, initialSubline);
  const marqueeBoardMap = track(finalizeTexture(mqC, aniso, true, 1, 1));
  marqueeBoardMap.wrapS = THREE.ClampToEdgeWrapping;
  marqueeBoardMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 12. Iconic Vertical Blade Sign ("THE FILLMORE") — Deep Porcelain Enamel & Neon Glow
  // =========================================================================
  const [blC, blCtx] = makeCanvas(256, 1024);
  const blGrad = blCtx.createLinearGradient(0, 0, 256, 0);
  blGrad.addColorStop(0, '#4a070b');
  blGrad.addColorStop(0.5, '#7c1116');
  blGrad.addColorStop(1, '#4a070b');
  blCtx.fillStyle = blGrad;
  blCtx.fillRect(0, 0, 256, 1024);

  // Subtle metallic rivet panel seams along blade height
  blCtx.strokeStyle = 'rgba(20, 4, 6, 0.35)';
  blCtx.lineWidth = 2;
  for (let y = 128; y < 1024; y += 128) {
    blCtx.beginPath();
    blCtx.moveTo(20, y);
    blCtx.lineTo(236, y);
    blCtx.stroke();
  }

  // Gold Art-Deco vertical trim bars
  blCtx.strokeStyle = '#c89228';
  blCtx.lineWidth = 9;
  blCtx.strokeRect(14, 14, 228, 996);
  blCtx.strokeStyle = '#f8e4a8';
  blCtx.lineWidth = 2.5;
  blCtx.strokeRect(26, 26, 204, 972);

  // Top "THE" header badge
  blCtx.fillStyle = '#fde68a';
  blCtx.textAlign = 'center';
  blCtx.textBaseline = 'middle';
  blCtx.font = '800 38px "Outfit", sans-serif';
  blCtx.fillText('THE', 128, 76);

  // Vertical stacked glowing neon channel "FILLMORE" letters with realistic warm halo bounce onto red porcelain enamel
  const letters = ['F', 'I', 'L', 'L', 'M', 'O', 'R', 'E'];
  blCtx.font = '800 94px "Outfit", sans-serif';
  letters.forEach((ch, idx) => {
    const cy = 178 + idx * 102;
    const halo = blCtx.createRadialGradient(128, cy, 8, 128, cy, 74);
    halo.addColorStop(0, 'rgba(255, 196, 110, 0.34)');
    halo.addColorStop(0.55, 'rgba(220, 68, 36, 0.14)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    blCtx.fillStyle = halo;
    blCtx.fillRect(28, cy - 74, 200, 148);

    blCtx.fillStyle = 'rgba(26, 2, 4, 0.82)';
    blCtx.fillText(ch, 134, cy + 5);
    blCtx.fillStyle = '#fff5cf';
    blCtx.fillText(ch, 128, cy);
    blCtx.strokeStyle = '#e59c24';
    blCtx.lineWidth = 2.5;
    blCtx.strokeText(ch, 128, cy);
  });
  const bladeSignFaceMap = track(finalizeTexture(blC, aniso, true, 1, 1));
  bladeSignFaceMap.wrapS = THREE.ClampToEdgeWrapping;
  bladeSignFaceMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 13. Framed Historic Detroit Concert Posters (Shadowboxes & Lobby)
  // =========================================================================
  const posterMapA = track(
    createConcertPosterTexture(aniso, '#141020', '#a93b10', 'DETROIT SOUL', 'WOODWARD SESSIONS', 'FRI · OCT 18 · 8PM'),
  );
  const posterMapB = track(
    createConcertPosterTexture(aniso, '#0d1c22', '#bd6810', 'MOTOR CITY', 'SYMPHONY & ROCK', 'SAT · NOV 02 · 7:30PM'),
  );
  const posterMapC = track(
    createConcertPosterTexture(aniso, '#240b11', '#c6931e', 'STATE 1925', 'CENTENNIAL GALA', 'SUN · DEC 14 · 8PM'),
  );

  // =========================================================================
  // 14. FOH Audio & Lighting Mixing Console Texture
  // =========================================================================
  const [mxC, mxCtx] = makeCanvas(512, 256);
  mxCtx.fillStyle = '#11141a';
  mxCtx.fillRect(0, 0, 512, 256);
  mxCtx.fillStyle = '#091b29';
  mxCtx.fillRect(28, 18, 200, 74);
  mxCtx.fillRect(284, 18, 200, 74);
  for (let i = 0; i < 20; i++) {
    const bh2 = 12 + ((i * 19) % 46);
    mxCtx.fillStyle = i > 14 ? '#f59e0b' : '#38bdf8';
    mxCtx.fillRect(36 + i * 9, 84 - bh2, 6, bh2);
    mxCtx.fillStyle = i % 3 === 0 ? '#ef4444' : '#22c55e';
    mxCtx.fillRect(292 + i * 9, 84 - ((i * 23) % 44) - 8, 6, ((i * 23) % 44) + 8);
  }
  for (let f = 0; f < 24; f++) {
    const fx = 24 + f * 19.5;
    mxCtx.fillStyle = '#07090d';
    mxCtx.fillRect(fx, 118, 5, 114);
    mxCtx.fillStyle = f % 4 === 0 ? '#ef4444' : '#22c55e';
    mxCtx.fillRect(fx - 2, 102, 9, 6);
    mxCtx.fillStyle = '#b4b9c2';
    mxCtx.fillRect(fx - 3, 134 + ((f * 29) % 72), 11, 14);
  }
  const consoleMixerMap = track(finalizeTexture(mxC, aniso, true, 1, 1));
  consoleMixerMap.wrapS = THREE.ClampToEdgeWrapping;
  consoleMixerMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 15. Restored 1925 Beaux-Arts Auditorium Ceiling Dome Mural (Aged Chiaroscuro Fresco)
  // =========================================================================
  const [dmC, dmCtx] = makeCanvas(1024, 1024);
  const cx = 512;
  const cy = 512;
  const domeGrad = dmCtx.createRadialGradient(cx, cy, 36, cx, cy, 512);
  domeGrad.addColorStop(0, '#dfd0b0');
  domeGrad.addColorStop(0.28, '#c8b28a');
  domeGrad.addColorStop(0.55, '#9d825d');
  domeGrad.addColorStop(0.76, '#4d1419');
  domeGrad.addColorStop(0.9, '#2b0d10');
  domeGrad.addColorStop(1, '#1a0a0c');
  dmCtx.fillStyle = domeGrad;
  dmCtx.fillRect(0, 0, 1024, 1024);

  const randDome = mulberry32(192504);
  for (let i = 0; i < 110; i++) {
    const a = randDome() * Math.PI * 2;
    const rad = 40 + randDome() * 240;
    const rCloud = 24 + randDome() * 54;
    const cg = dmCtx.createRadialGradient(
      cx + Math.cos(a) * rad,
      cy + Math.sin(a) * rad,
      2,
      cx + Math.cos(a) * rad,
      cy + Math.sin(a) * rad,
      rCloud,
    );
    cg.addColorStop(0, 'rgba(245, 232, 202, 0.14)');
    cg.addColorStop(1, 'rgba(245, 232, 202, 0)');
    dmCtx.fillStyle = cg;
    dmCtx.beginPath();
    dmCtx.arc(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, rCloud, 0, Math.PI * 2);
    dmCtx.fill();
  }

  // Concentric antique gilded Beaux-Arts cornice rings with recessed shadow edges
  const ringRadii = [92, 168, 286, 362, 438, 486];
  ringRadii.forEach((r, idx) => {
    dmCtx.strokeStyle = 'rgba(24, 12, 8, 0.45)';
    dmCtx.lineWidth = (idx === 2 || idx === 4 ? 12 : 6) + 6;
    dmCtx.beginPath();
    dmCtx.arc(cx, cy, r, 0, Math.PI * 2);
    dmCtx.stroke();

    dmCtx.strokeStyle = idx % 2 === 0 ? '#b28636' : '#cfa44e';
    dmCtx.lineWidth = idx === 2 || idx === 4 ? 10 : 5;
    dmCtx.beginPath();
    dmCtx.arc(cx, cy, r, 0, Math.PI * 2);
    dmCtx.stroke();
  });

  const segments = 16;
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const aMid = ((i + 0.5) / segments) * Math.PI * 2;

    dmCtx.strokeStyle = 'rgba(28, 14, 10, 0.4)';
    dmCtx.lineWidth = 11;
    dmCtx.beginPath();
    dmCtx.moveTo(cx + Math.cos(a) * 92, cy + Math.sin(a) * 92);
    dmCtx.lineTo(cx + Math.cos(a) * 486, cy + Math.sin(a) * 486);
    dmCtx.stroke();

    dmCtx.strokeStyle = '#b48734';
    dmCtx.lineWidth = 6;
    dmCtx.beginPath();
    dmCtx.moveTo(cx + Math.cos(a) * 92, cy + Math.sin(a) * 92);
    dmCtx.lineTo(cx + Math.cos(a) * 486, cy + Math.sin(a) * 486);
    dmCtx.stroke();

    dmCtx.fillStyle = i % 2 === 0 ? '#65161c' : '#182232';
    dmCtx.beginPath();
    dmCtx.ellipse(
      cx + Math.cos(aMid) * 228,
      cy + Math.sin(aMid) * 228,
      26,
      14,
      aMid,
      0,
      Math.PI * 2,
    );
    dmCtx.fill();
    dmCtx.strokeStyle = '#be9342';
    dmCtx.lineWidth = 2.5;
    dmCtx.stroke();

    const mx = cx + Math.cos(aMid) * 400;
    const my = cy + Math.sin(aMid) * 400;
    dmCtx.fillStyle = '#5c1218';
    dmCtx.beginPath();
    dmCtx.arc(mx, my, 24, 0, Math.PI * 2);
    dmCtx.fill();
    dmCtx.strokeStyle = '#c49844';
    dmCtx.lineWidth = 3.5;
    dmCtx.stroke();

    dmCtx.fillStyle = '#d4aa58';
    dmCtx.beginPath();
    dmCtx.arc(mx, my, 8, 0, Math.PI * 2);
    dmCtx.fill();
  }

  dmCtx.fillStyle = '#9e7226';
  dmCtx.beginPath();
  dmCtx.arc(cx, cy, 74, 0, Math.PI * 2);
  dmCtx.fill();
  dmCtx.fillStyle = '#420e12';
  dmCtx.beginPath();
  dmCtx.arc(cx, cy, 52, 0, Math.PI * 2);
  dmCtx.fill();
  dmCtx.fillStyle = '#d4aa54';
  dmCtx.beginPath();
  dmCtx.arc(cx, cy, 22, 0, Math.PI * 2);
  dmCtx.fill();

  const domeMuralMap = track(finalizeTexture(dmC, aniso, true, 1, 1));
  domeMuralMap.wrapS = THREE.ClampToEdgeWrapping;
  domeMuralMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 16. Sculpted Classical Bas-Relief Frieze (Deep Undercut Shadows & Antique Gilding)
  // =========================================================================
  const [frAlbC, frAlb] = makeCanvas(512, 256);
  const [frHtC, frHt] = makeCanvas(512, 256);
  const randFr = mulberry32(192516);

  // Recessed Venetian crimson shadow bed with vertical ambient occlusion top & bottom
  const frBed = frAlb.createLinearGradient(0, 0, 0, 256);
  frBed.addColorStop(0, '#220608');
  frBed.addColorStop(0.22, '#3d0c11');
  frBed.addColorStop(0.5, '#4b1116');
  frBed.addColorStop(0.78, '#360a0e');
  frBed.addColorStop(1, '#1e0507');
  frAlb.fillStyle = frBed;
  frAlb.fillRect(0, 0, 512, 256);

  frHt.fillStyle = '#3c3c3c';
  frHt.fillRect(0, 0, 512, 256);

  // Top & bottom sculpted architectural dentil + egg-and-dart moldings
  for (const bandY of [20, 236]) {
    const mGrad = frAlb.createLinearGradient(0, bandY - 18, 0, bandY + 18);
    mGrad.addColorStop(0, '#6e5020');
    mGrad.addColorStop(0.35, '#c59c4a');
    mGrad.addColorStop(0.65, '#9d762f');
    mGrad.addColorStop(1, '#473112');
    frAlb.fillStyle = mGrad;
    frAlb.fillRect(0, bandY - 16, 512, 32);

    frHt.fillStyle = '#cfcfcf';
    frHt.fillRect(0, bandY - 16, 512, 32);

    for (let bx = 12; bx < 512; bx += 24) {
      // Cast drop shadow behind each egg-and-dart bead
      frAlb.fillStyle = 'rgba(20, 10, 4, 0.55)';
      frAlb.beginPath();
      frAlb.ellipse(bx + 2, bandY + 3, 6.5, 8.5, 0, 0, Math.PI * 2);
      frAlb.fill();

      const beadG = frAlb.createRadialGradient(bx - 2, bandY - 2, 1, bx, bandY, 8);
      beadG.addColorStop(0, '#e3be6e');
      beadG.addColorStop(0.65, '#a88035');
      beadG.addColorStop(1, '#5d4217');
      frAlb.fillStyle = beadG;
      frAlb.beginPath();
      frAlb.ellipse(bx, bandY, 6, 8, 0, 0, Math.PI * 2);
      frAlb.fill();

      frHt.fillStyle = '#ffffff';
      frHt.beginPath();
      frHt.ellipse(bx, bandY, 6, 8, 0, 0, Math.PI * 2);
      frHt.fill();
    }
  }

  // Carved bas-relief acanthus scrolls, laurel swags & shaded cartouche medallions
  for (let i = 0; i < 4; i++) {
    const fx = i * 128 + 64;
    const fy = 128;

    // Deep undercut drop shadow beneath swag garland
    frAlb.strokeStyle = 'rgba(12, 2, 4, 0.7)';
    frAlb.lineWidth = 14;
    frAlb.beginPath();
    frAlb.moveTo(fx - 64, 72);
    frAlb.quadraticCurveTo(fx, 186, fx + 64, 72);
    frAlb.stroke();

    // Sculpted laurel leaf clusters along the swag curve
    for (let s = 0; s <= 12; s++) {
      const t = s / 12;
      const omt = 1 - t;
      const px = omt * omt * (fx - 64) + 2 * omt * t * fx + t * t * (fx + 64);
      const py = omt * omt * 68 + 2 * omt * t * 180 + t * t * 68;
      const leafSize = 6 + Math.sin(t * Math.PI) * 5;

      const lg = frAlb.createRadialGradient(px - 2, py - 2, 1, px, py, leafSize + 2);
      lg.addColorStop(0, '#d8b25e');
      lg.addColorStop(0.6, '#9c752e');
      lg.addColorStop(1, '#4c3413');
      frAlb.fillStyle = lg;
      frAlb.beginPath();
      frAlb.ellipse(px, py, leafSize, leafSize * 0.65, (t - 0.5) * 1.1, 0, Math.PI * 2);
      frAlb.fill();

      frHt.fillStyle = '#dfdfdf';
      frHt.beginPath();
      frHt.ellipse(px, py, leafSize, leafSize * 0.65, (t - 0.5) * 1.1, 0, Math.PI * 2);
      frHt.fill();
    }

    // Cast shadow beneath oval gilded cartouche
    frAlb.fillStyle = 'rgba(10, 2, 3, 0.68)';
    frAlb.beginPath();
    frAlb.ellipse(fx + 3, fy + 4, 29, 39, 0, 0, Math.PI * 2);
    frAlb.fill();

    // Sculpted 3D-shaded gilded cartouche rim
    const cartG = frAlb.createRadialGradient(fx - 8, fy - 12, 4, fx, fy, 40);
    cartG.addColorStop(0, '#e2bc6b');
    cartG.addColorStop(0.55, '#a87f33');
    cartG.addColorStop(1, '#583e16');
    frAlb.fillStyle = cartG;
    frAlb.beginPath();
    frAlb.ellipse(fx, fy - 2, 27, 36, 0, 0, Math.PI * 2);
    frAlb.fill();

    // Deep recessed crimson oval jewel center
    const jewelG = frAlb.createRadialGradient(fx - 4, fy - 6, 2, fx, fy, 24);
    jewelG.addColorStop(0, '#781920');
    jewelG.addColorStop(0.75, '#470c11');
    jewelG.addColorStop(1, '#220507');
    frAlb.fillStyle = jewelG;
    frAlb.beginPath();
    frAlb.ellipse(fx, fy - 2, 16, 23, 0, 0, Math.PI * 2);
    frAlb.fill();

    frHt.fillStyle = '#f2f2f2';
    frHt.beginPath();
    frHt.ellipse(fx, fy - 2, 27, 36, 0, 0, Math.PI * 2);
    frHt.fill();
    frHt.fillStyle = '#9a9a9a';
    frHt.beginPath();
    frHt.ellipse(fx, fy - 2, 16, 23, 0, 0, Math.PI * 2);
    frHt.fill();

    // Rosette boss at swag tie nodes
    const rosG = frAlb.createRadialGradient(fx - 66, 66, 1, fx - 64, 68, 12);
    rosG.addColorStop(0, '#e5c172');
    rosG.addColorStop(0.6, '#a0782f');
    rosG.addColorStop(1, '#4c3413');
    frAlb.fillStyle = rosG;
    frAlb.beginPath();
    frAlb.arc(fx - 64, 68, 11, 0, Math.PI * 2);
    frAlb.fill();
    frHt.fillStyle = '#ffffff';
    frHt.beginPath();
    frHt.arc(fx - 64, 68, 11, 0, Math.PI * 2);
    frHt.fill();
  }

  // Aged plaster & gilding micro-patina
  for (let i = 0; i < 3200; i++) {
    frAlb.fillStyle = randFr() > 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,235,190,0.04)';
    frAlb.fillRect(randFr() * 512, randFr() * 256, 2, 2);
  }

  const friezeReliefNormalCanvas = heightCanvasToNormalCanvas(frHtC, 3.2);
  const friezeReliefAlbedo = track(finalizeTexture(frAlbC, aniso, true, 4, 1));
  const friezeReliefNormal = track(finalizeTexture(friezeReliefNormalCanvas, aniso, false, 4, 1));
  const friezeReliefShortAlbedo = track(finalizeTexture(frAlbC, aniso, true, 0.5, 1));
  const friezeReliefShortNormal = track(finalizeTexture(friezeReliefNormalCanvas, aniso, false, 0.5, 1));

  // =========================================================================
  // 17. Historic 1925 Leaded Stained-Glass Transom
  // =========================================================================
  const [sgC, sgCtx] = makeCanvas(256, 256);
  const sgBg = sgCtx.createLinearGradient(0, 0, 256, 256);
  sgBg.addColorStop(0, '#dba952');
  sgBg.addColorStop(0.5, '#c98028');
  sgBg.addColorStop(1, '#b55e1c');
  sgCtx.fillStyle = sgBg;
  sgCtx.fillRect(0, 0, 256, 256);

  sgCtx.fillStyle = '#781416';
  sgCtx.fillRect(0, 0, 256, 26);
  sgCtx.fillRect(0, 230, 256, 26);
  sgCtx.fillRect(0, 0, 26, 256);
  sgCtx.fillRect(230, 0, 26, 256);

  sgCtx.fillStyle = '#145840';
  for (const [jx, jy] of [
    [13, 13],
    [243, 13],
    [13, 243],
    [243, 243],
  ]) {
    sgCtx.fillRect(jx - 11, jy - 11, 22, 22);
  }

  sgCtx.strokeStyle = '#181412';
  sgCtx.lineWidth = 4;
  for (let i = -256; i <= 512; i += 42) {
    sgCtx.beginPath();
    sgCtx.moveTo(i, 26);
    sgCtx.lineTo(i + 204, 230);
    sgCtx.stroke();
    sgCtx.beginPath();
    sgCtx.moveTo(i + 204, 26);
    sgCtx.lineTo(i, 230);
    sgCtx.stroke();
  }
  sgCtx.fillStyle = '#8c1618';
  sgCtx.beginPath();
  sgCtx.arc(128, 128, 42, 0, Math.PI * 2);
  sgCtx.fill();
  sgCtx.stroke();
  sgCtx.fillStyle = '#f5d87a';
  sgCtx.beginPath();
  sgCtx.arc(128, 128, 18, 0, Math.PI * 2);
  sgCtx.fill();
  sgCtx.stroke();
  sgCtx.strokeRect(26, 26, 204, 204);
  const stainedGlassMap = track(finalizeTexture(sgC, aniso, true, 1, 1));

  // =========================================================================
  // 18. Perforated Concert PA & Amp Speaker Grille
  // =========================================================================
  const [spC, spCtx] = makeCanvas(256, 256);
  spCtx.fillStyle = '#14161a';
  spCtx.fillRect(0, 0, 256, 256);
  spCtx.fillStyle = '#060709';
  for (let y = 6; y < 252; y += 8) {
    const off = (Math.floor(y / 8) % 2) * 4;
    for (let x = 6; x < 252; x += 8) {
      spCtx.beginPath();
      spCtx.arc(x + off, y, 2.3, 0, Math.PI * 2);
      spCtx.fill();
    }
  }
  spCtx.strokeStyle = '#2b2f38';
  spCtx.lineWidth = 6;
  spCtx.strokeRect(3, 3, 250, 250);
  spCtx.strokeStyle = 'rgba(255,255,255,0.05)';
  spCtx.lineWidth = 2;
  spCtx.strokeRect(10, 10, 236, 236);
  const speakerGrilleMap = track(finalizeTexture(spC, aniso, true, 1, 1));

  // =========================================================================
  // 19. Vintage Fillmore Resonant Kick Drum Head
  // =========================================================================
  const [drC, drCtx] = makeCanvas(512, 512);
  const drGrad = drCtx.createRadialGradient(256, 256, 30, 256, 256, 256);
  drGrad.addColorStop(0, '#e5dac2');
  drGrad.addColorStop(0.75, '#cfc0a0');
  drGrad.addColorStop(1, '#a08c6a');
  drCtx.fillStyle = drGrad;
  drCtx.fillRect(0, 0, 512, 512);

  drCtx.strokeStyle = '#6c141a';
  drCtx.lineWidth = 10;
  drCtx.beginPath();
  drCtx.arc(256, 256, 218, 0, Math.PI * 2);
  drCtx.stroke();
  drCtx.strokeStyle = '#a27628';
  drCtx.lineWidth = 4;
  drCtx.beginPath();
  drCtx.arc(256, 256, 204, 0, Math.PI * 2);
  drCtx.stroke();

  drCtx.textAlign = 'center';
  drCtx.textBaseline = 'middle';
  drCtx.fillStyle = '#6c141a';
  drCtx.font = '800 44px "Outfit", sans-serif';
  drCtx.fillText('THE FILLMORE', 256, 214);
  drCtx.fillStyle = '#231815';
  drCtx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  drCtx.fillText('DETROIT · 1925', 256, 272);

  drCtx.fillStyle = '#0e1013';
  drCtx.beginPath();
  drCtx.arc(336, 344, 38, 0, Math.PI * 2);
  drCtx.fill();
  drCtx.strokeStyle = '#b48732';
  drCtx.lineWidth = 5;
  drCtx.stroke();
  const drumHeadMap = track(finalizeTexture(drC, aniso, true, 1, 1));
  drumHeadMap.wrapS = THREE.ClampToEdgeWrapping;
  drumHeadMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 20. Illuminated Rooftop Marquee Crest Sign ("THE FILLMORE")
  // =========================================================================
  const [mcC, mcCtx] = makeCanvas(512, 128);
  const mcGrad = mcCtx.createLinearGradient(0, 0, 0, 128);
  mcGrad.addColorStop(0, '#520a0e');
  mcGrad.addColorStop(0.5, '#7e1217');
  mcGrad.addColorStop(1, '#42070a');
  mcCtx.fillStyle = mcGrad;
  mcCtx.fillRect(0, 0, 512, 128);
  mcCtx.strokeStyle = '#cfa034';
  mcCtx.lineWidth = 6;
  mcCtx.strokeRect(8, 8, 496, 112);
  mcCtx.strokeStyle = '#f5e2a8';
  mcCtx.lineWidth = 2;
  mcCtx.strokeRect(16, 16, 480, 96);
  mcCtx.textAlign = 'center';
  mcCtx.textBaseline = 'middle';
  mcCtx.fillStyle = 'rgba(28, 3, 5, 0.55)';
  mcCtx.font = '800 50px "Outfit", sans-serif';
  mcCtx.fillText('THE FILLMORE', 259, 69);
  mcCtx.fillStyle = '#fff5d1';
  mcCtx.fillText('THE FILLMORE', 256, 66);
  const marqueeCrestMap = track(finalizeTexture(mcC, aniso, true, 1, 1));
  marqueeCrestMap.wrapS = THREE.ClampToEdgeWrapping;
  marqueeCrestMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 21. Backlit Historic Lobby Portal Signs (Rich Deep Glass & Warm Gold Lettering)
  // =========================================================================
  const makePortalSignTex = (label: string) => {
    const [c, ctx] = makeCanvas(512, 128);
    ctx.fillStyle = '#16080a';
    ctx.fillRect(0, 0, 512, 128);
    const g = ctx.createRadialGradient(256, 64, 16, 256, 64, 240);
    g.addColorStop(0, '#621319');
    g.addColorStop(0.7, '#3f0b10');
    g.addColorStop(1, '#240609');
    ctx.fillStyle = g;
    ctx.fillRect(12, 12, 488, 104);
    ctx.strokeStyle = '#c49634';
    ctx.lineWidth = 5;
    ctx.strokeRect(16, 16, 480, 96);
    ctx.strokeStyle = '#ebd08a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(24, 24, 464, 80);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#faeec4';
    ctx.font = '800 30px "Outfit", sans-serif';
    ctx.fillText(label, 256, 65);
    const t = track(finalizeTexture(c, aniso, true, 1, 1));
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  };
  const exitPortalSignMap = makePortalSignTex('ORCHESTRA · MAIN FLOOR');
  const portalSignLeftMap = makePortalSignTex('MAIN FLOOR · BAR');
  const portalSignRightMap = makePortalSignTex('BALCONY · MEZZANINE');

  // =========================================================================
  // 22. Soft Contact AO Grounding Strip & Radial Maps (Deeper, Realistic Grounding)
  // =========================================================================
  const [aoSC, aoSCtx] = makeCanvas(128, 128);
  const aoSGrad = aoSCtx.createLinearGradient(0, 0, 0, 128);
  aoSGrad.addColorStop(0, 'rgba(0,0,0,0)');
  aoSGrad.addColorStop(0.5, 'rgba(0,0,0,0.62)');
  aoSGrad.addColorStop(1, 'rgba(0,0,0,0)');
  aoSCtx.fillStyle = aoSGrad;
  aoSCtx.fillRect(0, 0, 128, 128);
  const aoStripMap = track(finalizeTexture(aoSC, 1, false, 1, 1));
  aoStripMap.wrapS = THREE.ClampToEdgeWrapping;
  aoStripMap.wrapT = THREE.ClampToEdgeWrapping;

  const [aoCC, aoCCtx] = makeCanvas(128, 128);
  const aoCGrad = aoCCtx.createRadialGradient(64, 64, 8, 64, 64, 62);
  aoCGrad.addColorStop(0, 'rgba(0,0,0,0.66)');
  aoCGrad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  aoCGrad.addColorStop(1, 'rgba(0,0,0,0)');
  aoCCtx.fillStyle = aoCGrad;
  aoCCtx.fillRect(0, 0, 128, 128);
  const aoCircleMap = track(finalizeTexture(aoCC, 1, false, 1, 1));
  aoCircleMap.wrapS = THREE.ClampToEdgeWrapping;
  aoCircleMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 23. Inlaid Terrazzo & Brass Entrance Medallion ("THE FILLMORE · 2115 WOODWARD · 1925")
  // =========================================================================
  const [tmC, tmCtx] = makeCanvas(512, 512);
  const randTm = mulberry32(2115);
  tmCtx.fillStyle = '#1f1a18';
  tmCtx.fillRect(0, 0, 512, 512);
  tmCtx.fillStyle = '#c9bca3';
  tmCtx.beginPath();
  tmCtx.arc(256, 256, 242, 0, Math.PI * 2);
  tmCtx.fill();
  tmCtx.strokeStyle = '#9f782e';
  tmCtx.lineWidth = 10;
  tmCtx.stroke();

  tmCtx.fillStyle = '#4c1015';
  tmCtx.beginPath();
  tmCtx.arc(256, 256, 198, 0, Math.PI * 2);
  tmCtx.fill();
  tmCtx.strokeStyle = '#bc9039';
  tmCtx.lineWidth = 6;
  tmCtx.stroke();

  tmCtx.fillStyle = '#be933b';
  tmCtx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI * 0.5;
    const rad = i % 2 === 0 ? 112 : 42;
    const x = 256 + Math.cos(a) * rad;
    const y = 256 + Math.sin(a) * rad;
    if (i === 0) tmCtx.moveTo(x, y);
    else tmCtx.lineTo(x, y);
  }
  tmCtx.closePath();
  tmCtx.fill();

  tmCtx.fillStyle = '#201715';
  tmCtx.beginPath();
  tmCtx.arc(256, 256, 56, 0, Math.PI * 2);
  tmCtx.fill();
  tmCtx.strokeStyle = '#cfa34a';
  tmCtx.lineWidth = 5;
  tmCtx.stroke();

  tmCtx.textAlign = 'center';
  tmCtx.textBaseline = 'middle';
  tmCtx.fillStyle = '#e8c46f';
  tmCtx.font = '800 32px "Outfit", sans-serif';
  tmCtx.fillText('1925', 256, 258);
  tmCtx.fillStyle = '#f2e1b6';
  tmCtx.font = '800 22px "Outfit", sans-serif';
  tmCtx.fillText('THE FILLMORE DETROIT', 256, 102);
  tmCtx.fillText('2115 WOODWARD AVE', 256, 412);
  // Subtle terrazzo stone aggregate grain over medallion
  for (let i = 0; i < 2200; i++) {
    tmCtx.fillStyle = randTm() > 0.5 ? 'rgba(255,250,235,0.06)' : 'rgba(15,10,8,0.1)';
    tmCtx.fillRect(randTm() * 512, randTm() * 512, 2, 2);
  }
  const terrazzoMedallionMap = track(finalizeTexture(tmC, aniso, true, 1, 1));
  terrazzoMedallionMap.wrapS = THREE.ClampToEdgeWrapping;
  terrazzoMedallionMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 24. Historic Bronze & Gold "2115 WOODWARD AVE" Architectural Address Plaque
  // =========================================================================
  const [apC, apCtx] = makeCanvas(512, 128);
  apCtx.fillStyle = '#1e1612';
  apCtx.fillRect(0, 0, 512, 128);
  apCtx.strokeStyle = '#b48734';
  apCtx.lineWidth = 7;
  apCtx.strokeRect(10, 10, 492, 108);
  apCtx.strokeStyle = '#dcba66';
  apCtx.lineWidth = 2;
  apCtx.strokeRect(20, 20, 472, 88);
  apCtx.textAlign = 'center';
  apCtx.textBaseline = 'middle';
  apCtx.fillStyle = '#e8cc88';
  apCtx.font = '800 38px "Outfit", sans-serif';
  apCtx.fillText('2115 WOODWARD AVE', 256, 65);
  const addressPlaqueMap = track(finalizeTexture(apC, aniso, true, 1, 1));
  addressPlaqueMap.wrapS = THREE.ClampToEdgeWrapping;
  addressPlaqueMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 25. Backlit Ticket Kiosk "BOX OFFICE" Sign
  // =========================================================================
  const [boC, boCtx] = makeCanvas(256, 64);
  boCtx.fillStyle = '#4c0b10';
  boCtx.fillRect(0, 0, 256, 64);
  boCtx.strokeStyle = '#c89832';
  boCtx.lineWidth = 4;
  boCtx.strokeRect(5, 5, 246, 54);
  boCtx.textAlign = 'center';
  boCtx.textBaseline = 'middle';
  boCtx.fillStyle = '#faf0c8';
  boCtx.font = '800 24px "Outfit", sans-serif';
  boCtx.fillText('BOX OFFICE', 128, 33);
  const boxOfficeSignMap = track(finalizeTexture(boC, aniso, true, 1, 1));
  boxOfficeSignMap.wrapS = THREE.ClampToEdgeWrapping;
  boxOfficeSignMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 26. Proscenium Crown "1925" Heraldic Gold & Crimson Cartouche Medallion
  // =========================================================================
  const [pcC, pcCtx] = makeCanvas(256, 256);
  const pcGrad = pcCtx.createRadialGradient(128, 128, 18, 128, 128, 126);
  pcGrad.addColorStop(0, '#6e141a');
  pcGrad.addColorStop(0.7, '#420a0e');
  pcGrad.addColorStop(1, '#220406');
  pcCtx.fillStyle = pcGrad;
  pcCtx.fillRect(0, 0, 256, 256);
  pcCtx.strokeStyle = '#c2943a';
  pcCtx.lineWidth = 10;
  pcCtx.beginPath();
  pcCtx.arc(128, 128, 108, 0, Math.PI * 2);
  pcCtx.stroke();
  pcCtx.strokeStyle = '#e2c06e';
  pcCtx.lineWidth = 3;
  pcCtx.beginPath();
  pcCtx.arc(128, 128, 92, 0, Math.PI * 2);
  pcCtx.stroke();
  pcCtx.textAlign = 'center';
  pcCtx.textBaseline = 'middle';
  pcCtx.fillStyle = '#ebd08a';
  pcCtx.font = '800 22px "Outfit", sans-serif';
  pcCtx.fillText('STATE · FILLMORE', 128, 86);
  pcCtx.font = '800 56px "Outfit", sans-serif';
  pcCtx.fillText('1925', 128, 146);
  const prosceniumCrestMap = track(finalizeTexture(pcC, aniso, true, 1, 1));
  prosceniumCrestMap.wrapS = THREE.ClampToEdgeWrapping;
  prosceniumCrestMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 27. Upstage Concert Backdrop Banner ("THE FILLMORE · DETROIT · 1925")
  // =========================================================================
  const [sbC, sbCtx] = makeCanvas(1024, 256);
  const sbGrad = sbCtx.createRadialGradient(512, 128, 40, 512, 128, 520);
  sbGrad.addColorStop(0, '#581016');
  sbGrad.addColorStop(0.65, '#39080c');
  sbGrad.addColorStop(1, '#1e0406');
  sbCtx.fillStyle = sbGrad;
  sbCtx.fillRect(0, 0, 1024, 256);
  sbCtx.strokeStyle = 'rgba(196, 148, 54, 0.12)';
  sbCtx.lineWidth = 2;
  for (let x = -256; x <= 1280; x += 64) {
    sbCtx.beginPath();
    sbCtx.moveTo(x, 0);
    sbCtx.lineTo(x + 256, 256);
    sbCtx.stroke();
    sbCtx.beginPath();
    sbCtx.moveTo(x + 256, 0);
    sbCtx.lineTo(x, 256);
    sbCtx.stroke();
  }
  sbCtx.strokeStyle = '#ba8b34';
  sbCtx.lineWidth = 7;
  sbCtx.strokeRect(14, 14, 996, 228);
  sbCtx.strokeStyle = '#dfbe70';
  sbCtx.lineWidth = 2;
  sbCtx.strokeRect(26, 26, 972, 204);
  sbCtx.fillStyle = '#cfa045';
  for (const sx of [106, 918]) {
    sbCtx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI * 0.5;
      const r = i % 2 === 0 ? 26 : 11;
      const px = sx + Math.cos(a) * r;
      const py = 128 + Math.sin(a) * r;
      if (i === 0) sbCtx.moveTo(px, py);
      else sbCtx.lineTo(px, py);
    }
    sbCtx.closePath();
    sbCtx.fill();
  }
  // Subtle woven canvas slub texture so backdrop reads as heavy painted theatrical scrim, not flat digital print
  sbCtx.fillStyle = 'rgba(255, 232, 188, 0.028)';
  for (let y = 0; y < 256; y += 3) {
    sbCtx.fillRect(0, y, 1024, 1);
  }
  sbCtx.fillStyle = 'rgba(18, 4, 6, 0.08)';
  for (let x = 0; x < 1024; x += 4) {
    sbCtx.fillRect(x, 0, 1, 256);
  }
  sbCtx.textAlign = 'center';
  sbCtx.textBaseline = 'middle';
  sbCtx.fillStyle = '#e9d8b2';
  sbCtx.font = '800 66px "Outfit", sans-serif';
  sbCtx.fillText('THE FILLMORE', 512, 108);
  sbCtx.fillStyle = '#c89a42';
  sbCtx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  sbCtx.fillText('DETROIT · 2115 WOODWARD AVE · EST. 1925', 512, 182);
  const stageBannerMap = track(finalizeTexture(sbC, aniso, true, 1, 1));
  stageBannerMap.wrapS = THREE.ClampToEdgeWrapping;
  stageBannerMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 28. Weathered Historic Painted Brick Ghost-Sign
  // =========================================================================
  const [gsC, gsCtx] = makeCanvas(512, 256);
  gsCtx.fillStyle = '#4e2720';
  gsCtx.fillRect(0, 0, 512, 256);
  const randGs = mulberry32(192599);
  for (let r = 0; r < 12; r++) {
    const off = (r % 2) * 28;
    for (let c = -1; c < 10; c++) {
      const v = randGs();
      gsCtx.fillStyle = `rgb(${Math.round(82 + v * 28)},${Math.round(40 + v * 15)},${Math.round(31 + v * 12)})`;
      gsCtx.fillRect(c * 56 + off + 2, r * 21.5 + 2, 52, 18);
    }
  }
  gsCtx.save();
  gsCtx.globalAlpha = 0.58;
  gsCtx.strokeStyle = '#d4c29e';
  gsCtx.lineWidth = 5;
  gsCtx.strokeRect(18, 18, 476, 220);
  gsCtx.textAlign = 'center';
  gsCtx.textBaseline = 'middle';
  gsCtx.fillStyle = '#dfd0b0';
  gsCtx.font = '800 44px "Outfit", sans-serif';
  gsCtx.fillText('THE FILLMORE', 256, 86);
  gsCtx.fillStyle = '#c8a358';
  gsCtx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  gsCtx.fillText('FORMERLY STATE THEATRE', 256, 144);
  gsCtx.fillStyle = '#d4c3a0';
  gsCtx.font = '700 22px "IBM Plex Mono", monospace';
  gsCtx.fillText('DETROIT · EST. 1925', 256, 192);
  gsCtx.restore();
  for (let i = 0; i < 850; i++) {
    gsCtx.fillStyle = `rgba(74, 36, 28, ${0.18 + randGs() * 0.3})`;
    gsCtx.fillRect(randGs() * 512, randGs() * 256, 4 + randGs() * 12, 3 + randGs() * 6);
  }
  const brickGhostSignMap = track(finalizeTexture(gsC, aniso, true, 1, 1));
  brickGhostSignMap.wrapS = THREE.ClampToEdgeWrapping;
  brickGhostSignMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 29. Vintage Glowing Red Glass "EXIT" Theater Sign
  // =========================================================================
  const [exC, exCtx] = makeCanvas(256, 96);
  exCtx.fillStyle = '#1c0507';
  exCtx.fillRect(0, 0, 256, 96);
  exCtx.fillStyle = '#6c0d12';
  exCtx.fillRect(10, 10, 236, 76);
  exCtx.strokeStyle = '#b48734';
  exCtx.lineWidth = 4;
  exCtx.strokeRect(10, 10, 236, 76);
  exCtx.textAlign = 'center';
  exCtx.textBaseline = 'middle';
  exCtx.fillStyle = '#ffe4e4';
  exCtx.font = '800 44px "Outfit", sans-serif';
  exCtx.fillText('EXIT', 128, 50);
  const exitSignMap = track(finalizeTexture(exC, aniso, true, 1, 1));
  exitSignMap.wrapS = THREE.ClampToEdgeWrapping;
  exitSignMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 30. Historic Detroit Boulevard Street Sign ("WOODWARD AVE · 2100")
  // =========================================================================
  const [wsC, wsCtx] = makeCanvas(512, 128);
  wsCtx.fillStyle = '#113a26';
  wsCtx.fillRect(0, 0, 512, 128);
  wsCtx.strokeStyle = '#dfd4ba';
  wsCtx.lineWidth = 6;
  wsCtx.strokeRect(8, 8, 496, 112);
  wsCtx.textAlign = 'center';
  wsCtx.textBaseline = 'middle';
  wsCtx.fillStyle = '#f5f5f4';
  wsCtx.font = '800 42px "Outfit", sans-serif';
  wsCtx.fillText('WOODWARD AVE', 256, 54);
  wsCtx.fillStyle = '#ead492';
  wsCtx.font = '700 22px "IBM Plex Mono", monospace';
  wsCtx.fillText('2100 BLOCK · DETROIT', 256, 96);
  const woodwardSignMap = track(finalizeTexture(wsC, aniso, true, 1, 1));
  woodwardSignMap.wrapS = THREE.ClampToEdgeWrapping;
  woodwardSignMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 31. Pleated Black Acoustic Stage Velour Cyclorama Normal Map
  // =========================================================================
  const [svHtC, svHt] = makeCanvas(256, 256);
  for (let x = 0; x < 256; x++) {
    const wave = Math.sin((x / 256) * Math.PI * 16) * 0.5 + 0.5;
    const micro = Math.sin((x / 256) * Math.PI * 48) * 0.12;
    const v = clampByte(68 + (wave + micro) * 150);
    svHt.fillStyle = `rgb(${v},${v},${v})`;
    svHt.fillRect(x, 0, 1, 256);
  }
  const stageVelourNormal = track(finalizeTexture(heightCanvasToNormalCanvas(svHtC, 3.4), aniso, false, 4, 1));

  // =========================================================================
  // 26. Warm Night-Time Palladian Upper-Lobby Window Interior Depth Map
  // =========================================================================
  const [pwC, pwCtx] = makeCanvas(256, 512);
  // Warm interior mezzanine darkness transitioning from deep ceiling shadow to warm chandelier pool
  const pwBg = pwCtx.createLinearGradient(0, 0, 0, 512);
  pwBg.addColorStop(0, '#19110d');
  pwBg.addColorStop(0.24, '#362112');
  pwBg.addColorStop(0.54, '#5a3619');
  pwBg.addColorStop(0.84, '#3c2110');
  pwBg.addColorStop(1, '#1d1009');
  pwCtx.fillStyle = pwBg;
  pwCtx.fillRect(0, 0, 256, 512);

  // Soft golden interior crystal chandelier haze glowing inside upper mezzanine room
  const chGlow = pwCtx.createRadialGradient(128, 210, 12, 128, 225, 165);
  chGlow.addColorStop(0, 'rgba(255, 224, 152, 0.82)');
  chGlow.addColorStop(0.32, 'rgba(235, 168, 78, 0.45)');
  chGlow.addColorStop(0.7, 'rgba(135, 72, 28, 0.16)');
  chGlow.addColorStop(1, 'rgba(25, 12, 8, 0)');
  pwCtx.fillStyle = chGlow;
  pwCtx.fillRect(0, 0, 256, 512);

  // Distant warm coffered interior ceiling ribs & cornice visible in silhouette
  pwCtx.fillStyle = 'rgba(24, 12, 8, 0.34)';
  pwCtx.fillRect(0, 0, 256, 92);
  pwCtx.strokeStyle = 'rgba(218, 166, 86, 0.22)';
  pwCtx.lineWidth = 4;
  pwCtx.beginPath();
  pwCtx.arc(128, 128, 102, Math.PI, Math.PI * 2);
  pwCtx.stroke();

  // Draped crimson theater velvet side curtains framing left & right edges inside the glass
  for (const side of [-1, 1]) {
    const startX = side < 0 ? 0 : 256;
    const drapeGrad = pwCtx.createLinearGradient(startX, 0, startX - side * 72, 0);
    drapeGrad.addColorStop(0, 'rgba(22, 4, 6, 0.92)');
    drapeGrad.addColorStop(0.55, 'rgba(54, 10, 14, 0.72)');
    drapeGrad.addColorStop(1, 'rgba(54, 10, 14, 0)');
    pwCtx.fillStyle = drapeGrad;
    pwCtx.beginPath();
    pwCtx.moveTo(startX, 0);
    pwCtx.lineTo(startX - side * 70, 0);
    pwCtx.quadraticCurveTo(startX - side * 46, 255, startX - side * 66, 512);
    pwCtx.lineTo(startX, 512);
    pwCtx.closePath();
    pwCtx.fill();
  }

  // Soft interior mezzanine balustrade silhouette along lower sill
  pwCtx.fillStyle = 'rgba(20, 10, 6, 0.58)';
  pwCtx.fillRect(0, 444, 256, 68);
  for (let bx = 18; bx < 245; bx += 22) {
    pwCtx.fillRect(bx, 412, 7, 36);
  }
  pwCtx.fillRect(0, 408, 256, 7);

  // Subtle diagonal night-sky reflection sheen across glass surface
  const refl = pwCtx.createLinearGradient(0, 0, 256, 360);
  refl.addColorStop(0, 'rgba(72, 104, 152, 0.22)');
  refl.addColorStop(0.35, 'rgba(42, 62, 98, 0.06)');
  refl.addColorStop(0.6, 'rgba(255, 255, 255, 0)');
  refl.addColorStop(1, 'rgba(28, 42, 70, 0.14)');
  pwCtx.fillStyle = refl;
  pwCtx.fillRect(0, 0, 256, 512);

  const palladianWindowMap = track(finalizeTexture(pwC, aniso, true, 1, 1));
  palladianWindowMap.wrapS = THREE.ClampToEdgeWrapping;
  palladianWindowMap.wrapT = THREE.ClampToEdgeWrapping;

  // =========================================================================
  // 34. Antique 1925 Silvered Beveled Venetian Mirror Glass (Grand Lobby & Backbar)
  // =========================================================================
  const [mirC, mirCtx] = makeCanvas(512, 1024);
  // Luminous champagne-silvered mercury mirror depth reflecting the grand gilded lobby across full height
  const mirBase = mirCtx.createLinearGradient(0, 0, 512, 1024);
  mirBase.addColorStop(0.0, '#aeb9c4');
  mirBase.addColorStop(0.16, '#dbe4ec');
  mirBase.addColorStop(0.36, '#f1f5f9');
  mirBase.addColorStop(0.58, '#cfd8e0');
  mirBase.addColorStop(0.8, '#b2bcc6');
  mirBase.addColorStop(1.0, '#96a1ac');
  mirCtx.fillStyle = mirBase;
  mirCtx.fillRect(0, 0, 512, 1024);

  // Reflected grand lobby architectural glow (warm gilded mezzanine arch above & soft terrazzo/crimson bounce below)
  mirCtx.fillStyle = 'rgba(92, 34, 34, 0.11)';
  mirCtx.fillRect(0, 620, 82, 404);
  mirCtx.fillRect(430, 620, 82, 404);

  const archGlow = mirCtx.createRadialGradient(256, 260, 22, 256, 330, 390);
  archGlow.addColorStop(0.0, 'rgba(255, 249, 226, 0.94)');
  archGlow.addColorStop(0.3, 'rgba(250, 222, 166, 0.64)');
  archGlow.addColorStop(0.65, 'rgba(218, 198, 174, 0.3)');
  archGlow.addColorStop(1.0, 'rgba(140, 152, 165, 0.0)');
  mirCtx.fillStyle = archGlow;
  mirCtx.fillRect(0, 0, 512, 1024);

  // Reflected lobby chandelier crystal bokeh & sconce reflections spanning upper & mid-lower glass
  const bokehPts: Array<[number, number, number, number]> = [
    [256, 200, 96, 0.62],
    [164, 248, 48, 0.48],
    [348, 248, 48, 0.48],
    [212, 290, 36, 0.38],
    [300, 290, 36, 0.38],
    [122, 470, 56, 0.3],
    [390, 470, 56, 0.3],
    [256, 690, 130, 0.34],
    [256, 870, 110, 0.24],
  ];
  for (const [bx, by, br, ba] of bokehPts) {
    const bg = mirCtx.createRadialGradient(bx, by, 2, bx, by, br);
    bg.addColorStop(0.0, `rgba(255, 252, 236, ${ba})`);
    bg.addColorStop(0.45, `rgba(250, 218, 156, ${ba * 0.52})`);
    bg.addColorStop(1.0, 'rgba(250, 218, 156, 0)');
    mirCtx.fillStyle = bg;
    mirCtx.beginPath();
    mirCtx.arc(bx, by, br, 0, Math.PI * 2);
    mirCtx.fill();
  }

  // Crisp diagonal silvered plate-glass specular streaks across full height
  mirCtx.save();
  const sheenGrad = mirCtx.createLinearGradient(0, 90, 512, 920);
  sheenGrad.addColorStop(0.0, 'rgba(245, 250, 255, 0.0)');
  sheenGrad.addColorStop(0.22, 'rgba(245, 250, 255, 0.28)');
  sheenGrad.addColorStop(0.3, 'rgba(255, 255, 255, 0.54)');
  sheenGrad.addColorStop(0.38, 'rgba(235, 242, 248, 0.1)');
  sheenGrad.addColorStop(0.62, 'rgba(255, 248, 232, 0.28)');
  sheenGrad.addColorStop(0.7, 'rgba(255, 252, 244, 0.4)');
  sheenGrad.addColorStop(0.8, 'rgba(255, 248, 232, 0.0)');
  mirCtx.fillStyle = sheenGrad;
  mirCtx.fillRect(0, 0, 512, 1024);
  mirCtx.restore();

  // Delicate 1925 silvered mercury-glass edge foxing strictly along outer perimeter
  const randMir = mulberry32(192577);
  for (let i = 0; i < 380; i++) {
    let mx = randMir() * 512;
    let my = randMir() * 1024;
    if (randMir() < 0.88) {
      if (randMir() < 0.5) mx = randMir() < 0.5 ? randMir() * 24 : 512 - randMir() * 24;
      else my = randMir() < 0.5 ? randMir() * 40 : 1024 - randMir() * 40;
    }
    const r = 1.0 + randMir() * 3.0;
    mirCtx.fillStyle = `rgba(54, 60, 68, ${0.08 + randMir() * 0.16})`;
    mirCtx.beginPath();
    mirCtx.arc(mx, my, r, 0, Math.PI * 2);
    mirCtx.fill();
  }

  // True arched double-beveled Venetian glass chamfer frame matching the 3D arched mirror silhouette (springline y ~ 238px)
  const drawArchedBevel = (inset: number, ryInset: number, stroke: string, lw: number) => {
    mirCtx.strokeStyle = stroke;
    mirCtx.lineWidth = lw;
    mirCtx.beginPath();
    mirCtx.moveTo(inset, 1024 - inset);
    mirCtx.lineTo(inset, 238);
    mirCtx.ellipse(256, 238, 256 - inset, 238 - ryInset, 0, Math.PI, 0, false);
    mirCtx.lineTo(512 - inset, 1024 - inset);
    mirCtx.closePath();
    mirCtx.stroke();
  };
  drawArchedBevel(14, 14, 'rgba(255, 255, 255, 0.72)', 7);
  drawArchedBevel(22, 22, 'rgba(64, 72, 84, 0.42)', 3);

  const antiqueMirrorMap = track(finalizeTexture(mirC, aniso, true, 1, 1));
  antiqueMirrorMap.wrapS = THREE.ClampToEdgeWrapping;
  antiqueMirrorMap.wrapT = THREE.ClampToEdgeWrapping;

  return {
    terraCottaAlbedo,
    terraCottaNormal,
    terraCottaRoughness,
    limestoneAlbedo,
    limestoneNormal,
    limestoneRoughness,
    detroitBrickAlbedo,
    detroitBrickNormal,
    detroitBrickRoughness,
    crimsonDamaskAlbedo,
    crimsonDamaskNormal,
    crimsonDamaskRoughness,
    fillmoreCarpetAlbedo,
    fillmoreCarpetNormal,
    lobbyTerrazzoAlbedo,
    lobbyTerrazzoNormal,
    lobbyTerrazzoRoughness,
    creamMarbleAlbedo,
    darkMarbleAlbedo,
    marbleRoughness,
    gildedGoldAlbedo,
    gildedGoldNormal,
    gildedGoldRoughness,
    castMetalNormal,
    castMetalRoughness,
    stageWoodAlbedo,
    stageWoodNormal,
    stageWoodRoughness,
    ornatePlasterAlbedo,
    ornatePlasterNormal,
    mahoganyWoodAlbedo,
    mahoganyWoodNormal,
    mahoganyWoodRoughness,
    velvetNormal,
    velvetRoughness,
    sidewalkConcreteAlbedo,
    sidewalkConcreteNormal,
    sidewalkConcreteRoughness,
    asphaltAlbedo,
    asphaltNormal,
    asphaltRoughness,
    foliageAlbedo,
    foliageNormal,
    marqueeBoardMap,
    bladeSignFaceMap,
    posterMapA,
    posterMapB,
    posterMapC,
    consoleMixerMap,
    domeMuralMap,
    friezeReliefAlbedo,
    friezeReliefNormal,
    friezeReliefShortAlbedo,
    friezeReliefShortNormal,
    stainedGlassMap,
    speakerGrilleMap,
    drumHeadMap,
    marqueeCrestMap,
    exitPortalSignMap,
    terrazzoMedallionMap,
    addressPlaqueMap,
    boxOfficeSignMap,
    prosceniumCrestMap,
    stageBannerMap,
    brickGhostSignMap,
    exitSignMap,
    portalSignLeftMap,
    portalSignRightMap,
    woodwardSignMap,
    stageVelourNormal,
    aoStripMap,
    aoCircleMap,
    palladianWindowMap,
    seatVelvetAlbedo,
    seatVelvetNormal,
    seatVelvetRoughness,
    antiqueMirrorMap,
    updateMarqueeText: (headline: string, subline: string) => {
      drawMarqueeCanvas(mqCtx, 1024, 256, headline, subline);
      marqueeBoardMap.needsUpdate = true;
    },
    dispose: () => {
      for (const t of allTextures) {
        t.dispose();
      }
    },
  };
}
