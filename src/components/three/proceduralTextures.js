import * as THREE from 'three';

const textureCache = new Map();

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

export function getCorrugatedRoofTextures() {
  if (textureCache.has('roof')) return textureCache.get('roof');

  const size = 256;
  const colorCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');

  const ribs = 24;
  for (let x = 0; x < size; x += 1) {
    const wave = 0.5 + 0.5 * Math.sin((x / size) * ribs * Math.PI * 2);
    const shade = Math.round(216 + wave * 24); // #D8..#F0 zinc off-white range
    cCtx.fillStyle = `rgb(${shade}, ${shade + 3}, ${shade + 1})`;
    cCtx.fillRect(x, 0, 1, size);

    const bumpVal = Math.round(60 + wave * 175);
    bCtx.fillStyle = `rgb(${bumpVal}, ${bumpVal}, ${bumpVal})`;
    bCtx.fillRect(x, 0, 1, size);
  }

  // Subtle horizontal sheet lap seams
  cCtx.fillStyle = 'rgba(130, 140, 136, 0.22)';
  cCtx.fillRect(0, 84, size, 2);
  cCtx.fillRect(0, 170, size, 2);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 1);

  const result = { map, bumpMap };
  textureCache.set('roof', result);
  return result;
}

export function getSolarPanelTexture() {
  if (textureCache.has('solar')) return textureCache.get('solar');

  const w = 256;
  const h = 256;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');

  // Deep silicon photovoltaic cell background (#14243B)
  ctx.fillStyle = '#14243B';
  ctx.fillRect(0, 0, w, h);

  // Subtle silicon wafer sheen per cell
  const cols = 6;
  const rows = 10;
  const cellW = w / cols;
  const cellH = h / rows;

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const tint = (r + c) % 2 === 0 ? '#162A45' : '#122238';
      ctx.fillStyle = tint;
      ctx.fillRect(c * cellW + 2, r * cellH + 2, cellW - 4, cellH - 4);
    }
  }

  // Thin silver cell grid lines (#9FB4C7)
  ctx.strokeStyle = '#9FB4C7';
  ctx.lineWidth = 2;
  for (let c = 1; c < cols; c += 1) {
    ctx.beginPath();
    ctx.moveTo(c * cellW, 0);
    ctx.lineTo(c * cellW, h);
    ctx.stroke();
  }
  ctx.lineWidth = 1.4;
  for (let r = 1; r < rows; r += 1) {
    ctx.beginPath();
    ctx.moveTo(0, r * cellH);
    ctx.lineTo(w, r * cellH);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  textureCache.set('solar', map);
  return map;
}

export function getShedVentMeshTexture() {
  if (textureCache.has('vent')) return textureCache.get('vent');

  const size = 128;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#3B423E';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#5B6560';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < size; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(6, 1);

  textureCache.set('vent', map);
  return map;
}

export function getMataleTerrainTexture() {
  if (textureCache.has('terrain')) return textureCache.get('terrain');

  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Rich Sri Lankan grassland gradient base (#4B6E43 -> #3A5936)
  const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 360);
  grad.addColorStop(0, '#537749');
  grad.addColorStop(0.55, '#4B6E43');
  grad.addColorStop(1, '#3A5936');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random organic moss & red-brown Sri Lankan earth patches
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 420; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 8 + rand() * 32;
    const toneRoll = rand();
    ctx.fillStyle =
      toneRoll < 0.42
        ? 'rgba(58, 89, 54, 0.24)'
        : toneRoll < 0.78
          ? 'rgba(84, 122, 72, 0.2)'
          : 'rgba(125, 100, 75, 0.2)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine grass blade texture specks
  for (let i = 0; i < 1600; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(62, 95, 55, 0.28)' : 'rgba(130, 158, 95, 0.18)';
    ctx.fillRect(x, y, 2, 2);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  textureCache.set('terrain', map);
  return map;
}

export function getGravelRoadTexture() {
  if (textureCache.has('gravel')) return textureCache.get('gravel');

  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#C4BCB0';
  ctx.fillRect(0, 0, size, size);

  let seed = 99;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 950; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 1 + rand() * 3;
    ctx.fillStyle =
      rand() > 0.5 ? 'rgba(155, 145, 132, 0.35)' : 'rgba(222, 215, 204, 0.45)';
    ctx.fillRect(x, y, s, s);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 1);

  textureCache.set('gravel', map);
  return map;
}

export function getSiloRibbedBumpTexture() {
  if (textureCache.has('silo')) return textureCache.get('silo');

  const w = 64;
  const h = 256;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');

  for (let y = 0; y < h; y += 1) {
    const ring = 0.5 + 0.5 * Math.sin((y / h) * 16 * Math.PI * 2);
    const v = Math.round(90 + ring * 145);
    ctx.fillStyle = `rgb(${v}, ${v}, ${v})`;
    ctx.fillRect(0, y, w, 1);
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  textureCache.set('silo', map);
  return map;
}

export function getReliefContourTexture() {
  if (textureCache.has('contour')) return textureCache.get('contour');

  const size = 512;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#E7EFE9';
  ctx.fillRect(0, 0, size, size);

  // Subtle architectural topographic contour loops (#B9CFC0)
  ctx.strokeStyle = '#B9CFC0';
  ctx.lineWidth = 1.6;
  const centerX = 270;
  const centerY = 235;
  for (let r = 34; r <= 240; r += 28) {
    ctx.beginPath();
    ctx.ellipse(
      centerX + Math.sin(r * 0.05) * 10,
      centerY + Math.cos(r * 0.04) * 8,
      r * 1.15,
      r * 0.85,
      0.22,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  // Faint map survey grid lines
  ctx.strokeStyle = 'rgba(185, 207, 192, 0.4)';
  ctx.lineWidth = 1;
  for (let p = 64; p < size; p += 64) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  textureCache.set('contour', map);
  return map;
}
