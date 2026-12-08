import * as THREE from 'three';

export interface ParquetTextureSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

export interface TapestryTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

export interface AnimatedCanvasTexture {
  texture: THREE.CanvasTexture;
  update: (timeSec: number) => void;
}

/**
 * Ornate Geometric Honey-Oak & Walnut Octagonal/Quatrefoil Star Parquet Floor
 * Tuned for warm antique museum patina under dramatic spotlighting.
 */
export function createOrnateParquetTextures(maxAnisotropy = 8): ParquetTextureSet {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  // Richer antique honey-walnut base
  ctx.fillStyle = '#996c3d';
  ctx.fillRect(0, 0, size, size);

  rctx.fillStyle = '#525252';
  rctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const wave = Math.sin(y * 0.14) * 0.5 + 0.5;
    ctx.fillStyle =
      y % 4 === 0
        ? `rgba(48, 26, 10, ${0.05 + wave * 0.05})`
        : `rgba(222, 182, 128, ${0.03 + (1 - wave) * 0.04})`;
    ctx.fillRect(0, y, size, 1.5);

    rctx.fillStyle = y % 6 === 0 ? 'rgba(115,115,115,0.18)' : 'rgba(42,42,42,0.15)';
    rctx.fillRect(0, y, size, 1.5);
  }

  const cells = 4;
  const step = size / cells;

  for (let gx = 0; gx < cells; gx++) {
    for (let gy = 0; gy < cells; gy++) {
      const cx = (gx + 0.5) * step;
      const cy = (gy + 0.5) * step;
      const rOuter = step * 0.465;
      const rInner = step * 0.34;

      [ctx, rctx, bctx].forEach((c) => {
        c.save();
        c.translate(cx, cy);
      });

      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        const px = Math.cos(a) * rOuter;
        const py = Math.sin(a) * rOuter;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#ad7e4b';
      ctx.fill();
      ctx.strokeStyle = '#3b210e';
      ctx.lineWidth = 4;
      ctx.stroke();

      bctx.strokeStyle = '#383838';
      bctx.lineWidth = 4;
      bctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        const px = Math.cos(a) * rOuter;
        const py = Math.sin(a) * rOuter;
        if (i === 0) bctx.moveTo(px, py);
        else bctx.lineTo(px, py);
      }
      bctx.closePath();
      bctx.stroke();

      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        const px = Math.cos(a) * rInner;
        const py = Math.sin(a) * rInner;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#7e5126';
      ctx.fill();
      ctx.strokeStyle = '#472811';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#522f14';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? step * 0.165 : step * 0.055;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      rctx.fillStyle = '#686868';
      rctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? step * 0.165 : step * 0.055;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) rctx.moveTo(px, py);
        else rctx.lineTo(px, py);
      }
      rctx.closePath();
      rctx.fill();

      [ctx, rctx, bctx].forEach((c) => c.restore());
    }
  }

  for (let gx = 0; gx <= cells; gx++) {
    for (let gy = 0; gy <= cells; gy++) {
      const ix = gx * step;
      const iy = gy * step;
      ctx.save();
      ctx.translate(ix, iy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#583316';
      ctx.strokeStyle = '#bd925c';
      ctx.lineWidth = 2.5;
      const d = step * 0.11;
      ctx.fillRect(-d, -d, d * 2, d * 2);
      ctx.strokeRect(-d, -d, d * 2, d * 2);
      ctx.restore();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(5.2, 4.4);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(5.2, 4.4);
  roughnessMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(5.2, 4.4);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, roughnessMap, bumpMap };
}

/**
 * Two-Part Historical Tbilisi Street Mural Texture (Teal Typography + Sepia 19th-C Facade)
 */
export function createHistoricalMuralTexture(maxAnisotropy = 8): THREE.CanvasTexture {
  const w = 1600;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const splitX = Math.floor(w * 0.31);

  ctx.fillStyle = '#12595e';
  ctx.fillRect(0, 0, splitX, h);

  ctx.fillStyle = 'rgba(224, 242, 241, 0.58)';
  let ly = 135;
  for (let line = 0; line < 46; line++) {
    if (line % 9 === 0) ly += 14;
    const lineLen = 90 + ((line * 37) % 150);
    ctx.fillRect(46, ly, lineLen, 2.2);
    ly += 13.5;
  }

  const rightW = w - splitX;
  const bgGrad = ctx.createLinearGradient(splitX, 0, w, h);
  bgGrad.addColorStop(0, '#4e413e');
  bgGrad.addColorStop(0.45, '#6b5750');
  bgGrad.addColorStop(1, '#3b3332');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(splitX, 0, rightW, h);

  ctx.fillStyle = '#26292b';
  ctx.beginPath();
  ctx.moveTo(splitX, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, 260);
  ctx.quadraticCurveTo(splitX + rightW * 0.55, 190, splitX, 290);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#8b7367';
  ctx.beginPath();
  ctx.moveTo(splitX + 260, 240);
  ctx.lineTo(w - 50, 140);
  ctx.lineTo(w - 50, 860);
  ctx.lineTo(splitX + 260, 740);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#3f322d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(splitX + 255, 240);
  ctx.lineTo(w - 45, 140);
  ctx.moveTo(splitX + 260, 495);
  ctx.lineTo(w - 50, 480);
  ctx.stroke();

  for (let col = 0; col < 7; col++) {
    const t = col / 6.5;
    const wx = splitX + 310 + t * (rightW - 410);
    const topY1 = 285 - t * 85;
    const winW = 46 + t * 24;
    const winH = 135 + t * 32;

    ctx.fillStyle = '#2d2523';
    ctx.fillRect(wx, topY1, winW, winH);
    ctx.strokeStyle = '#b99f91';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(wx - 3, topY1 - 3, winW + 6, winH + 6);

    const topY2 = 535 - t * 12;
    ctx.fillStyle = '#26201e';
    ctx.fillRect(wx, topY2, winW, winH + 25);
    ctx.strokeRect(wx - 3, topY2 - 3, winW + 6, winH + 28);
  }

  const streetGrad = ctx.createLinearGradient(0, 720, 0, h);
  streetGrad.addColorStop(0, '#5a4b46');
  streetGrad.addColorStop(1, '#312b2a');
  ctx.fillStyle = streetGrad;
  ctx.beginPath();
  ctx.moveTo(splitX, 740);
  ctx.lineTo(w, 855);
  ctx.lineTo(w, h);
  ctx.lineTo(splitX, h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1e2120';
  ctx.fillRect(w - 68, 0, 68, h);

  const textBlocks = [
    { x: splitX + 45, y: 150, w: 250, rows: 7 },
    { x: splitX + 45, y: 310, w: 250, rows: 8 },
    { x: splitX + 340, y: 150, w: 260, rows: 6 },
    { x: splitX + 340, y: 495, w: 260, rows: 7 },
    { x: splitX + 640, y: 150, w: 270, rows: 7 },
    { x: splitX + 640, y: 425, w: 270, rows: 7 },
  ];

  for (const blk of textBlocks) {
    ctx.fillStyle = 'rgba(22, 26, 28, 0.34)';
    ctx.fillRect(blk.x - 10, blk.y - 14, blk.w + 20, blk.rows * 15 + 24);

    ctx.fillStyle = 'rgba(245, 240, 230, 0.85)';
    ctx.fillRect(blk.x, blk.y, blk.w * 0.72, 4);

    ctx.fillStyle = 'rgba(235, 230, 220, 0.65)';
    for (let r = 1; r <= blk.rows; r++) {
      const rw = blk.w * (0.65 + ((r * 19) % 35) / 100);
      ctx.fillRect(blk.x, blk.y + r * 14, rw, 2.2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * 1024x1024 Painterly Antique Aubusson Sage-Ivory Floral Tapestry Texture + Bump Map
 */
export function createAubussonTapestryTextures(maxAnisotropy = 8): TapestryTextureSet {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  // Soft muted antique cream-sage ground (not bright white)
  ctx.fillStyle = '#c8c0aa';
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Subtle woven linen grain
  for (let i = 0; i < size; i += 3) {
    ctx.fillStyle = i % 6 === 0 ? 'rgba(90, 84, 66, 0.08)' : 'rgba(235, 228, 206, 0.06)';
    ctx.fillRect(i, 0, 1.5, size);
    ctx.fillRect(0, i, size, 1.5);

    bctx.fillStyle = i % 6 === 0 ? 'rgba(195,195,195,0.22)' : 'rgba(70,70,70,0.22)';
    bctx.fillRect(i, 0, 1.5, size);
    bctx.fillRect(0, i, size, 1.5);
  }

  // Organic scattered painterly botanical foliage & faded floral motifs
  const step = 256;
  for (let gx = 0; gx < 4; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      const cx = (gx + 0.5) * step;
      const cy = (gy + 0.5) * step;

      ctx.save();
      ctx.translate(cx, cy);
      bctx.save();
      bctx.translate(cx, cy);

      // Soft botanical olive-sage vine scrolls
      ctx.strokeStyle = 'rgba(72, 92, 68, 0.65)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 92, 74, (gx + gy) * 0.25, 0, Math.PI * 2);
      ctx.stroke();

      // Rich muted moss & sage leaves
      const leafAngles = [-2.5, -1.8, -1.1, -0.4, 0.3, 1.1, 1.9, 2.7];
      leafAngles.forEach((la, idx) => {
        const dist = 36 + (idx % 3) * 18;
        const lx = Math.cos(la) * dist;
        const ly = Math.sin(la) * dist;
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(66, 86, 61, 0.78)' : 'rgba(92, 114, 83, 0.72)';
        ctx.beginPath();
        ctx.ellipse(lx, ly, 24, 9, la, 0, Math.PI * 2);
        ctx.fill();

        bctx.fillStyle = '#b4b4b4';
        bctx.beginPath();
        bctx.ellipse(lx, ly, 24, 9, la, 0, Math.PI * 2);
        bctx.fill();
      });

      // Faded antique ivory/rose/ochre blossoms (subtle, blended)
      const blossoms = [
        { x: 0, y: 0, r: 22, c1: 'rgba(138, 94, 82, 0.68)', c2: 'rgba(209, 189, 162, 0.72)' },
        { x: -32, y: -20, r: 15, c1: 'rgba(116, 130, 102, 0.72)', c2: 'rgba(196, 202, 178, 0.72)' },
        { x: 34, y: -18, r: 14, c1: 'rgba(154, 128, 86, 0.65)', c2: 'rgba(216, 198, 158, 0.7)' },
        { x: -24, y: 26, r: 13, c1: 'rgba(84, 106, 86, 0.72)', c2: 'rgba(176, 192, 174, 0.68)' },
        { x: 26, y: 24, r: 16, c1: 'rgba(134, 92, 82, 0.65)', c2: 'rgba(208, 185, 164, 0.7)' },
      ];
      blossoms.forEach((b) => {
        ctx.fillStyle = b.c1;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = b.c2;
        ctx.beginPath();
        ctx.arc(b.x - 2, b.y - 2, b.r * 0.54, 0, Math.PI * 2);
        ctx.fill();

        bctx.fillStyle = '#d4d4d4';
        bctx.beginPath();
        bctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        bctx.fill();
      });

      ctx.restore();
      bctx.restore();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.2, 2.2);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.2, 2.2);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

/**
 * Caucasian Tapestry Shawl Texture
 */
export function createTapestryShawlTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#5c2421';
  ctx.fillRect(0, 0, size, size);

  const palette = ['#21343e', '#b58848', '#cabba4', '#7e332b'];
  for (let y = 0; y < size; y += 32) {
    for (let x = 0; x < size; x += 32) {
      ctx.fillStyle = palette[((x + y) / 32) % palette.length];
      ctx.beginPath();
      ctx.moveTo(x + 16, y + 2);
      ctx.lineTo(x + 30, y + 16);
      ctx.lineTo(x + 16, y + 30);
      ctx.lineTo(x + 2, y + 16);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(235, 218, 184, 0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Embroidered Lace Doily Texture
 */
export function createLaceDoilyTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#efe9dc';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 2;
  for (let x = 16; x < size; x += 28) {
    for (let y = 16; y < size; y += 28) {
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Porcelain Decorative Wall Plate Texture
 */
export function createPorcelainPlateTexture(styleIndex: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f4f2ec';
  ctx.beginPath();
  ctx.arc(128, 128, 126, 0, Math.PI * 2);
  ctx.fill();

  const rimColor = styleIndex % 2 === 0 ? '#1f3a60' : '#6b2d38';
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(128, 128, 110, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#c8a256';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(128, 128, 96, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.fillStyle = rimColor;
    ctx.beginPath();
    ctx.ellipse(128 + Math.cos(a) * 34, 128 + Math.sin(a) * 34, 16, 7, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c8a256';
  ctx.beginPath();
  ctx.arc(128, 128, 14, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Antique Portrait / Manuscript Texture for Gallery Wall Frames
 */
export function createSalonFrameArtworkTexture(type: 'portrait' | 'manuscript', seed: number): THREE.CanvasTexture {
  const w = 256;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  if (type === 'manuscript') {
    ctx.fillStyle = '#e6dbc4';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#b8a686';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    ctx.fillStyle = '#6f2e28';
    ctx.fillRect(36, 34, 96, 4);

    ctx.fillStyle = '#3d332a';
    for (let y = 52; y < h - 38; y += 12) {
      const len = 85 + ((y * seed) % 95);
      ctx.fillRect(36, y, len, 2);
    }
  } else {
    const bgColors = ['#2a241f', '#362c24', '#1f2926', '#3d2a26'];
    ctx.fillStyle = bgColors[seed % bgColors.length];
    ctx.fillRect(0, 0, w, h);

    const grad = ctx.createRadialGradient(w / 2, h * 0.42, 15, w / 2, h * 0.45, 130);
    grad.addColorStop(0, 'rgba(214, 178, 128, 0.45)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#171514';
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.86, 74, 68, 0, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = '#e5dccb';
    ctx.beginPath();
    ctx.moveTo(w / 2 - 22, h * 0.62);
    ctx.lineTo(w / 2 + 22, h * 0.62);
    ctx.lineTo(w / 2, h * 0.72);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#d9b38c';
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.44, 30, 38, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#241a14';
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.4, 33, Math.PI, 0);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Weinbach Gold Fallboard Decal Texture
 */
export function createWeinbachLogoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 96);
  ctx.font = 'bold 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#e5be67';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('W E I N B A C H', 256, 48);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Sheet Music Texture
 */
export function createSheetMusicTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f2ead6';
  ctx.fillRect(0, 0, 512, 360);

  ctx.fillStyle = '#c8bda4';
  ctx.fillRect(255, 0, 2, 360);

  [26, 280].forEach((px) => {
    ctx.fillStyle = '#332b22';
    ctx.fillRect(px + 40, 26, 120, 5);
    for (let s = 0; s < 5; s++) {
      const sy = 56 + s * 56;
      for (let line = 0; line < 5; line++) {
        ctx.fillStyle = 'rgba(48,40,32,0.55)';
        ctx.fillRect(px, sy + line * 5, 206, 1);
      }
      for (let n = 0; n < 9; n++) {
        ctx.fillStyle = '#1f1a16';
        ctx.beginPath();
        ctx.ellipse(px + 14 + n * 22, sy + ((n * 7 + s * 3) % 20), 4, 2.8, -0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Dark-Emerald Archival Typography Panels
 */
export function createArchivalWritingsPanelTexture(
  variant: 'sofa-chronicle' | 'samovar-chronicle',
  maxAnisotropy = 8
): THREE.CanvasTexture {
  const w = 1024;
  const h = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  if (variant === 'sofa-chronicle') {
    grad.addColorStop(0, '#0a3326');
    grad.addColorStop(0.5, '#0e4232');
    grad.addColorStop(1, '#08291e');
  } else {
    grad.addColorStop(0, '#082c21');
    grad.addColorStop(0.5, '#0c3b2c');
    grad.addColorStop(1, '#07241a');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(218, 192, 136, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(34, 34, w - 68, h - 68);
  ctx.strokeStyle = 'rgba(218, 192, 136, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(46, 46, w - 92, h - 92);

  ctx.fillStyle = 'rgba(240, 228, 196, 0.85)';
  ctx.fillRect(82, 92, variant === 'sofa-chronicle' ? 520 : 420, 8);
  ctx.fillStyle = 'rgba(214, 189, 132, 0.58)';
  ctx.fillRect(82, 114, 310, 4);

  const cols = [82, 530];
  cols.forEach((cx, colIdx) => {
    let y = 172;
    for (let block = 0; block < 5; block++) {
      ctx.fillStyle = 'rgba(232, 218, 180, 0.76)';
      ctx.fillRect(cx, y, 215 + (block % 2) * 65, 4.5);
      y += 20;

      ctx.fillStyle = 'rgba(218, 228, 208, 0.56)';
      const rowCount = 7 + ((block + colIdx) % 3);
      for (let r = 0; r < rowCount; r++) {
        const lineW = 265 + ((r * 31 + block * 17) % 120);
        ctx.fillRect(cx, y, lineW, 2.6);
        y += 14;
      }
      y += 28;
    }
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Brass Doorway Plaque Texture ("HALL II · BARATASHVILI WING")
 */
export function createDoorPlaqueTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0a2b21';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#d4af64';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.fillStyle = '#f1dfb4';
  ctx.font = '600 38px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HALL II', 256, 78);

  ctx.fillStyle = '#c8b282';
  ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MERANI & MIRROR WING →', 256, 130);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft Radial Contact Shadow Texture
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(5, 7, 6, 0.58)');
  grad.addColorStop(0.55, 'rgba(5, 7, 6, 0.24)');
  grad.addColorStop(1, 'rgba(5, 7, 6, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

/**
 * Soft Circular Glowing Particle Texture for Atmospheric Dust Motes (eliminates square pixels)
 */
export function createDustMoteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 248, 224, 1)');
  grad.addColorStop(0.35, 'rgba(255, 240, 200, 0.55)');
  grad.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

/**
 * Soft Atmospheric Window Daylight Glass Gradient (replaces harsh flat white rectangle)
 */
export function createWindowDaylightTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#c8dceb');
  grad.addColorStop(0.45, '#e8f1f7');
  grad.addColorStop(1, '#d9e3e8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle exterior courtyard / window frame mullions
  ctx.strokeStyle = 'rgba(130, 145, 152, 0.35)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h);
  ctx.moveTo(0, h * 0.33);
  ctx.lineTo(w, h * 0.33);
  ctx.moveTo(0, h * 0.66);
  ctx.lineTo(w, h * 0.66);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft Translucent Light Shaft / Beam Texture for Museum Spotlights & Sunbeams
 */
export function createLightBeamTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  vGrad.addColorStop(0, 'rgba(255, 242, 212, 0.28)');
  vGrad.addColorStop(0.55, 'rgba(255, 242, 212, 0.09)');
  vGrad.addColorStop(1, 'rgba(255, 242, 212, 0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'destination-in';
  const hGrad = ctx.createLinearGradient(0, 0, w, 0);
  hGrad.addColorStop(0, 'rgba(0,0,0,0)');
  hGrad.addColorStop(0.5, 'rgba(0,0,0,1)');
  hGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, w, h);

  return new THREE.CanvasTexture(canvas);
}

// =============================================================================
// HALL II ANIMATED HOLOGRAM & VIDEO MONITOR TEXTURES
// =============================================================================

function drawGlowingHorseSilhouette(ctx: CanvasRenderingContext2D, phase: number, scale = 1): void {
  ctx.save();
  ctx.scale(scale, scale);

  const bob = Math.sin(phase * 2) * 3;
  ctx.translate(0, bob);

  ctx.strokeStyle = '#9efcff';
  ctx.fillStyle = 'rgba(72, 236, 255, 0.32)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = '#28e6ff';
  ctx.shadowBlur = 14;

  // Torso & chest
  ctx.beginPath();
  ctx.moveTo(-24, -2);
  ctx.quadraticCurveTo(-4, -12, 20, -4);
  ctx.quadraticCurveTo(32, 0, 26, 12);
  ctx.quadraticCurveTo(4, 14, -20, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Arched neck & head
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.quadraticCurveTo(26, -26, 36, -32);
  ctx.lineTo(48, -24);
  ctx.lineTo(42, -17);
  ctx.quadraticCurveTo(30, -16, 24, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flowing holographic mane
  for (let m = 0; m < 4; m++) {
    const wave = Math.sin(phase * 2 + m * 0.8) * 4;
    ctx.beginPath();
    ctx.moveTo(28 - m * 4, -28 + m * 4);
    ctx.quadraticCurveTo(10 - m * 5, -34 + wave, -6 - m * 6, -26 + wave);
    ctx.stroke();
  }

  // Flowing tail
  for (let t = 0; t < 3; t++) {
    const tWave = Math.cos(phase * 2 + t * 0.7) * 5;
    ctx.beginPath();
    ctx.moveTo(-23, -1 + t * 2);
    ctx.quadraticCurveTo(-42, -8 + tWave, -56, 2 + tWave);
    ctx.stroke();
  }

  // Four galloping legs
  const fl1 = Math.sin(phase) * 14;
  const fl2 = Math.sin(phase + 1.1) * 14;
  const bl1 = Math.sin(phase + Math.PI) * 14;
  const bl2 = Math.sin(phase + Math.PI + 0.9) * 14;

  const drawLeg = (sx: number, sy: number, kneeX: number, kneeY: number, hoofX: number, hoofY: number) => {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(hoofX, hoofY);
    ctx.stroke();
  };

  drawLeg(18, 9, 25 + fl1 * 0.6, 22, 34 + fl1, 32);
  drawLeg(14, 10, 18 + fl2 * 0.5, 24, 24 + fl2, 34);
  drawLeg(-16, 9, -22 + bl1 * 0.6, 22, -30 + bl1, 33);
  drawLeg(-20, 9, -27 + bl2 * 0.5, 24, -36 + bl2, 34);

  ctx.restore();
}

/**
 * Animated 4-way Holographic Reflection Base under the Inverted Glass Pyramid (Image 2)
 */
export function createMeraniBaseUpdater(): AnimatedCanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const update = (timeSec: number) => {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 18, size / 2, size / 2, size * 0.55);
    grad.addColorStop(0, '#071b2d');
    grad.addColorStop(0.55, '#0b2c52');
    grad.addColorStop(1, '#040a14');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Pyramid X-frame diagonal reflection lines
    ctx.strokeStyle = 'rgba(92, 218, 255, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(size, size);
    ctx.moveTo(size, 0);
    ctx.lineTo(0, size);
    ctx.stroke();

    const phase = timeSec * 5.2;
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(size / 2, size / 2);
      ctx.rotate((i * Math.PI) / 2);
      ctx.translate(0, 145);
      drawGlowingHorseSilhouette(ctx, phase + i * 0.15, 1.38);
      ctx.restore();
    }

    texture.needsUpdate = true;
  };

  update(0);
  return { texture, update };
}

/**
 * Animated Wall Monitor Canvas Textures (Image 3: 19th-Century Tbilisi Street Video & Baratashvili Chronicle)
 */
export function createStreetMonitorUpdater(screenIndex: 0 | 1): AnimatedCanvasTexture {
  const w = 512;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const update = (timeSec: number) => {
    if (screenIndex === 0) {
      // Moody foggy olive-sepia 19th-century street scene (matching Image 3)
      const skyGrad = ctx.createLinearGradient(0, 0, w, 0);
      skyGrad.addColorStop(0, '#7c9072');
      skyGrad.addColorStop(0.45, '#9ab08e');
      skyGrad.addColorStop(1, '#2d3532');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Perspective 19th-century facades on the right
      ctx.fillStyle = '#333b3b';
      ctx.beginPath();
      ctx.moveTo(190, 20);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, 290);
      ctx.lineTo(190, 175);
      ctx.closePath();
      ctx.fill();

      // Multi-story shuttered windows along the street facade
      for (let col = 0; col < 6; col++) {
        const t = col / 5.5;
        const wx = 215 + t * 245;
        const wy = 46 - t * 22;
        const ww = 18 + t * 14;
        const wh = 42 + t * 22;
        ctx.fillStyle = '#202628';
        ctx.fillRect(wx, wy, ww, wh);
        ctx.fillRect(wx, wy + 72 + t * 14, ww, wh + 8);
      }

      // Cobblestone street wedge
      ctx.fillStyle = '#4e594c';
      ctx.beginPath();
      ctx.moveTo(0, 320);
      ctx.lineTo(185, 175);
      ctx.lineTo(w, 295);
      ctx.lineTo(w, 320);
      ctx.closePath();
      ctx.fill();

      // Animated ghostly carriage & pedestrians walking up/down the misty street
      const cProg = (timeSec * 0.08) % 1;
      const cx = 130 - cProg * 40;
      const cy = 180 + cProg * 45;
      const cs = 0.55 + cProg * 0.45;
      ctx.fillStyle = 'rgba(210, 232, 224, 0.52)';
      ctx.fillRect(cx - 18 * cs, cy - 22 * cs, 36 * cs, 20 * cs);

      // Two foreground pedestrians with soft cyan-ivory archival glow
      const p1Y = 232 + Math.sin(timeSec * 1.4) * 8;
      const p2Y = 248 + Math.cos(timeSec * 1.1) * 10;
      [
        { x: 64, y: p1Y, s: 1.0 },
        { x: 96, y: p2Y, s: 1.15 },
      ].forEach((p) => {
        ctx.fillStyle = 'rgba(130, 188, 202, 0.85)';
        ctx.beginPath();
        ctx.arc(p.x, p.y - 26 * p.s, 6 * p.s, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(p.x - 10 * p.s, p.y + 18 * p.s);
        ctx.lineTo(p.x - 5 * p.s, p.y - 18 * p.s);
        ctx.lineTo(p.x + 5 * p.s, p.y - 18 * p.s);
        ctx.lineTo(p.x + 10 * p.s, p.y + 18 * p.s);
        ctx.closePath();
        ctx.fill();
      });

      // Subtle gas streetlamp flicker
      const flicker = 0.65 + Math.sin(timeSec * 6.5) * 0.15;
      ctx.fillStyle = `rgba(255, 224, 155, ${flicker * 0.45})`;
      ctx.beginPath();
      ctx.arc(386, 178, 12, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Screen 2: Moody archival portrait & animated scrolling verse of Nikoloz Baratashvili
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#161b1e');
      bgGrad.addColorStop(1, '#26302d');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Subtle portrait silhouette on left
      ctx.fillStyle = 'rgba(170, 214, 218, 0.22)';
      ctx.beginPath();
      ctx.arc(140, 125, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(140, 255, 72, 92, 0, Math.PI, 0);
      ctx.fill();

      // Crisp cravat highlight
      ctx.fillStyle = 'rgba(195, 245, 250, 0.72)';
      ctx.beginPath();
      ctx.moveTo(128, 172);
      ctx.lineTo(152, 172);
      ctx.lineTo(140, 205);
      ctx.closePath();
      ctx.fill();

      // Animated poetic stanza bars scrolling gently on the right
      ctx.fillStyle = 'rgba(225, 212, 178, 0.85)';
      ctx.font = '600 22px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('NIKOLOZ BARATASHVILI', 238, 66);
      ctx.fillStyle = 'rgba(150, 215, 220, 0.65)';
      ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('1817 – 1845 · MERANI ARCHIVE', 238, 92);

      const scrollOffset = (timeSec * 14) % 90;
      ctx.save();
      ctx.beginPath();
      ctx.rect(235, 114, 250, 175);
      ctx.clip();
      ctx.fillStyle = 'rgba(220, 226, 218, 0.56)';
      for (let i = 0; i < 14; i++) {
        const ly = 130 + i * 20 - scrollOffset;
        const lw = 140 + ((i * 29) % 85);
        ctx.fillRect(238, ly, lw, 3);
      }
      ctx.restore();
    }

    texture.needsUpdate = true;
  };

  update(0);
  return { texture, update };
}

/**
 * Ghostly Holographic Figure of Nikoloz Baratashvili inside the Arched Mirror Screen (Image 4)
 */
export function createBaratashviliMirrorTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);

  // Soft ghostly cyan-silver aura behind figure
  const aura = ctx.createRadialGradient(w * 0.48, h * 0.44, 15, w * 0.48, h * 0.48, 220);
  aura.addColorStop(0, 'rgba(145, 232, 236, 0.28)');
  aura.addColorStop(0.5, 'rgba(110, 185, 195, 0.10)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, w, h);

  // 19th-century frock coat silhouette
  ctx.fillStyle = 'rgba(34, 42, 46, 0.72)';
  ctx.beginPath();
  ctx.moveTo(w * 0.36, h * 0.92);
  ctx.lineTo(w * 0.38, h * 0.43);
  ctx.quadraticCurveTo(w * 0.48, h * 0.37, w * 0.58, h * 0.43);
  ctx.lineTo(w * 0.6, h * 0.92);
  ctx.closePath();
  ctx.fill();

  // Luminous white-cyan romantic cravat & collar (matching Image 4)
  ctx.fillStyle = 'rgba(178, 245, 248, 0.92)';
  ctx.shadowColor = '#7cf2ff';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(w * 0.44, h * 0.38);
  ctx.lineTo(w * 0.52, h * 0.38);
  ctx.lineTo(w * 0.5, h * 0.48);
  ctx.lineTo(w * 0.46, h * 0.48);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  // Poet's face & dark romantic hair
  ctx.fillStyle = 'rgba(205, 228, 226, 0.85)';
  ctx.beginPath();
  ctx.ellipse(w * 0.48, h * 0.31, 24, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(28, 32, 34, 0.88)';
  ctx.beginPath();
  ctx.arc(w * 0.48, h * 0.285, 26, Math.PI * 0.92, Math.PI * 0.08);
  ctx.fill();

  // Open notebook held in his left hand
  ctx.fillStyle = 'rgba(218, 232, 220, 0.75)';
  ctx.save();
  ctx.translate(w * 0.59, h * 0.48);
  ctx.rotate(-0.22);
  ctx.fillRect(-16, -12, 32, 24);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Aged Cream Exhibition Placard leaning against the Room II Arch Parapet (Image 1)
 */
export function createParchmentPlacardTexture(): THREE.CanvasTexture {
  const w = 384;
  const h = 480;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#ddd2ad';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(92, 78, 48, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 16, w - 32, h - 32);

  ctx.fillStyle = '#3b3326';
  ctx.fillRect(38, 46, 160, 6);
  ctx.fillStyle = 'rgba(59, 51, 38, 0.65)';
  for (let y = 82; y < h - 42; y += 16) {
    const rw = 210 + ((y * 17) % 90);
    ctx.fillRect(38, y, rw, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
