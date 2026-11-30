// Dragon Trainer — procedural environment art (ground prerender + cached object sprites).
import { TILE } from './maps.js';

export function season(t = Date.now()) {
  const m = new Date(t).getMonth();
  if (m === 11 || m <= 1) return 'winter';
  if (m >= 8 && m <= 10) return 'autumn';
  if (m >= 2 && m <= 4) return 'spring';
  return 'summer';
}

const PAL = {
  summer: { grass: '#7ccf5b', grass2: '#6abf4b', grassDark: '#55a63d', grassLight: '#9be06f', flower: ['#fff4f0', '#ffd34d', '#ff8fb1', '#b9a4ff'], leaf: ['#4fae49', '#3e9440', '#6ccc5a'], leafDark: '#2f7a35' },
  spring: { grass: '#86d665', grass2: '#74c655', grassDark: '#5aac44', grassLight: '#a8e57e', flower: ['#ffffff', '#ffb3d1', '#ffe36e', '#c6b3ff'], leaf: ['#5cbc54', '#49a64a', '#7fd668'], leafDark: '#357f3a' },
  autumn: { grass: '#9ccb5a', grass2: '#8bbd4c', grassDark: '#749f3c', grassLight: '#bfdc7a', flower: ['#ffd34d', '#ff9a4d', '#fff0c7'], leaf: ['#e8963a', '#d9712e', '#f2b84b'], leafDark: '#a64f24' },
  winter: { grass: '#d9ecef', grass2: '#c9e2e7', grassDark: '#a9c8cf', grassLight: '#f4fbfc', flower: ['#ffffff', '#cde8ff'], leaf: ['#4f9a6a', '#3f8a5c', '#62ab78'], leafDark: '#2e6b47' },
};
export function palette(t) { return PAL[season(t)]; }

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
  else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
export { shade };

// ---------------- Ground prerender ----------------
export function renderGround(map, scale, t) {
  const g = map.grid, P = palette(t);
  const W = g.w * TILE, H = g.h * TILE;
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(W * scale); cv.height = Math.ceil(H * scale);
  const c = cv.getContext('2d');
  c.scale(scale, scale);
  const r = rng(map.id.length * 977 + 13);
  const winter = season(t) === 'winter';

  // base
  if (map.ground === 'rock') {
    c.fillStyle = winter ? '#cfd6dc' : '#b9a58a'; c.fillRect(0, 0, W, H);
  } else {
    c.fillStyle = map.ground === 'forest' ? shade(P.grass, -0.12) : P.grass; c.fillRect(0, 0, W, H);
  }
  // soft large blotches for variation
  for (let i = 0; i < g.w * g.h / 6; i++) {
    const x = r() * W, y = r() * H, rad = 20 + r() * 50;
    c.fillStyle = map.ground === 'rock' ? (r() < 0.5 ? 'rgba(120,100,80,0.10)' : 'rgba(255,240,220,0.10)')
      : (r() < 0.5 ? 'rgba(40,110,40,0.08)' : 'rgba(255,255,200,0.08)');
    c.beginPath(); c.ellipse(x, y, rad, rad * 0.6, 0, 0, Math.PI * 2); c.fill();
  }

  const is = (x, y, set) => set.includes(g.get(x, y));
  const layer = (codes, fill, edge, inset = 0) => {
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (!codes.includes(g.t[y][x])) continue;
      const n = is(x, y - 1, codes), s = is(x, y + 1, codes), w = is(x - 1, y, codes), e = is(x + 1, y, codes);
      const R = 11;
      const radii = [(!n && !w) ? R : 0, (!n && !e) ? R : 0, (!s && !e) ? R : 0, (!s && !w) ? R : 0];
      const px = x * TILE, py = y * TILE;
      if (edge) {
        c.fillStyle = edge; c.beginPath();
        c.roundRect(px - (w ? 0 : 2), py - (n ? 0 : 2), TILE + (w ? 0 : 2) + (e ? 0 : 2), TILE + (n ? 0 : 2) + (s ? 0 : 3), radii.map(v => v ? v + 2 : 0)); c.fill();
      }
      c.fillStyle = fill; c.beginPath();
      c.roundRect(px + inset * !w, py + inset * !n, TILE - inset * (!w + !e), TILE - inset * (!n + !s), radii); c.fill();
    }
  };

  // grass detail (blades, flowers)
  if (map.ground !== 'rock') {
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      if (!'.TPow'.includes(g.t[y][x])) continue;
      for (let k = 0; k < 5; k++) {
        const bx = x * TILE + r() * TILE, by = y * TILE + r() * TILE;
        c.strokeStyle = r() < 0.5 ? P.grassDark : P.grassLight; c.lineWidth = 1.4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(bx, by); c.lineTo(bx - 1.5, by - 4); c.moveTo(bx + 2, by); c.lineTo(bx + 3, by - 5); c.stroke();
      }
      if (g.t[y][x] === '.' && r() < (map.ground === 'forest' ? 0.06 : 0.12)) {
        const fx = x * TILE + 6 + r() * 20, fy = y * TILE + 6 + r() * 20, col = P.flower[(r() * P.flower.length) | 0];
        for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2; c.fillStyle = col; c.beginPath(); c.arc(fx + Math.cos(a) * 2.6, fy + Math.sin(a) * 2.6, 2.1, 0, 7); c.fill(); }
        c.fillStyle = '#ffcf3a'; c.beginPath(); c.arc(fx, fy, 1.6, 0, 7); c.fill();
      }
      if (winter && r() < 0.25) { c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(x * TILE + r() * TILE, y * TILE + r() * TILE, 6 + r() * 6, 3 + r() * 2, 0, 0, 7); c.fill(); }
    }
  } else {
    for (let i = 0; i < g.w * g.h * 1.2; i++) {
      const x = r() * W, y = r() * H;
      c.fillStyle = r() < 0.5 ? 'rgba(90,70,50,0.25)' : 'rgba(255,245,230,0.3)';
      c.beginPath(); c.ellipse(x, y, 1.5 + r() * 3, 1 + r() * 2, 0, 0, 7); c.fill();
    }
    layer(['.', 'P'], winter ? '#e8f2f4' : '#8fc767', winter ? '#c7d9de' : '#77ad55', 0);
  }

  // sand & shore
  layer(['_', '~', 'D', 'l'], winter ? '#efe6d6' : '#f2dc9b', winter ? '#d8ccb4' : '#dcc07a');
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.t[y][x] === '_') {
    for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(160,120,60,0.25)'; c.beginPath(); c.arc(x * TILE + r() * TILE, y * TILE + r() * TILE, 1 + r(), 0, 7); c.fill(); }
    if (r() < 0.05) { c.fillStyle = '#ffb3a1'; c.beginPath(); c.ellipse(x * TILE + 16, y * TILE + 16, 4, 3, 0, 0, 7); c.fill(); }
  }
  // water
  layer(['~', 'l', 'D', 'B'], '#4fb3e8', '#e9f7ff', 3);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if ('~lDB'.includes(g.t[y][x])) {
    // deeper toward center
    let depth = 0; for (let d = 1; d <= 3; d++) if ('~lDB'.includes(g.get(x, y - d)) && '~lDB'.includes(g.get(x, y + d)) && '~lDB'.includes(g.get(x - d, y)) && '~lDB'.includes(g.get(x + d, y))) depth = d;
    if (depth) { c.fillStyle = `rgba(20,80,160,${0.08 * depth})`; c.fillRect(x * TILE, y * TILE, TILE, TILE); }
  }
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.t[y][x] === 'l') {
    const cx = x * TILE + 16, cy = y * TILE + 16;
    c.fillStyle = '#3c9a4a'; c.beginPath(); c.arc(cx, cy, 9, 0.3, Math.PI * 2 - 0.3); c.lineTo(cx, cy); c.fill();
    c.fillStyle = '#5cbc5c'; c.beginPath(); c.arc(cx - 1, cy - 1, 7, 0.3, Math.PI * 2 - 0.3); c.lineTo(cx, cy); c.fill();
    c.fillStyle = '#ff9ec4'; c.beginPath(); c.arc(cx + 3, cy - 3, 3, 0, 7); c.fill();
  }
  // paths
  layer(['=', 'B'], winter ? '#d9c7a8' : '#d9b77c', winter ? '#bba585' : '#b8925a');
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.t[y][x] === '=') {
    for (let k = 0; k < 3; k++) {
      c.fillStyle = r() < 0.5 ? 'rgba(130,95,55,0.35)' : 'rgba(255,240,210,0.5)';
      c.beginPath(); c.ellipse(x * TILE + 4 + r() * 24, y * TILE + 4 + r() * 24, 2 + r() * 2, 1.5 + r(), 0, 0, 7); c.fill();
    }
  }
  // plaza cobbles
  layer(['p'], '#b9b2a6', '#8f877b');
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.t[y][x] === 'p') {
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      const ox = x * TILE + i * 16 + (j % 2 ? 4 : 0) - 2 + r() * 2, oy = y * TILE + j * 16 + r() * 2;
      const tone = 0.85 + r() * 0.25;
      c.fillStyle = `rgb(${200 * tone | 0},${193 * tone | 0},${180 * tone | 0})`;
      c.beginPath(); c.roundRect(ox + 1.5, oy + 1.5, 13, 12, 4); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.roundRect(ox + 3, oy + 2.5, 8, 3, 2); c.fill();
    }
    if (winter && r() < 0.3) { c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(x * TILE + 16, y * TILE + 16, 8, 4, 0, 0, 7); c.fill(); }
  }
  // rocky arena floor (training grounds) when inside grass maps
  if (map.ground !== 'rock') {
    layer(['r'], '#d8c49a', '#b9a477');
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.t[y][x] === 'r' && r() < 0.6) {
      c.fillStyle = 'rgba(140,110,70,0.3)'; c.beginPath(); c.arc(x * TILE + r() * 32, y * TILE + r() * 32, 1.5, 0, 7); c.fill();
    }
  }
  // wheat
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.t[y][x] === 'w') {
    c.fillStyle = '#a8813f'; c.fillRect(x * TILE, y * TILE, TILE, TILE);
    for (let k = 0; k < 4; k++) {
      const bx = x * TILE + 4 + k * 8;
      for (let j = 0; j < 3; j++) {
        const by = y * TILE + 8 + j * 10;
        c.strokeStyle = '#c99a3b'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(bx, by + 6); c.lineTo(bx, by - 2); c.stroke();
        c.fillStyle = winter ? '#f2efe6' : '#f2c95a'; c.beginPath(); c.ellipse(bx, by - 3, 2, 4, 0, 0, 7); c.fill();
      }
    }
  }
  // docks / bridge planks
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if ('DB'.includes(g.t[y][x])) {
    const px = x * TILE, py = y * TILE;
    const vertical = g.t[y][x] === 'B' ? !('DB'.includes(g.get(x - 1, y)) && 'DB'.includes(g.get(x + 1, y)) && false) : ('DB'.includes(g.get(x, y - 1)) || 'DB'.includes(g.get(x, y + 1))) && !('D'.includes(g.get(x - 1, y)) && 'D'.includes(g.get(x + 1, y)));
    c.fillStyle = 'rgba(0,40,80,0.25)'; c.fillRect(px + 2, py + 4, TILE, TILE);
    for (let k = 0; k < 4; k++) {
      const tone = 0.9 + r() * 0.2;
      c.fillStyle = `rgb(${176 * tone | 0},${124 * tone | 0},${78 * tone | 0})`;
      if (vertical) c.fillRect(px, py + k * 8 + 0.5, TILE, 7); else c.fillRect(px + k * 8 + 0.5, py, 7, TILE);
    }
    c.fillStyle = '#5a3a22';
    c.beginPath(); c.arc(px + 4, py + 4, 1.4, 0, 7); c.arc(px + 28, py + 28, 1.4, 0, 7); c.fill();
  }
  // cliffs (raised rock with front face)
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.t[y][x] === '#') {
    const px = x * TILE, py = y * TILE;
    const top = winter ? '#e8eef2' : (map.ground === 'rock' ? '#9c8a74' : '#8fa86a');
    c.fillStyle = top; c.fillRect(px, py, TILE, TILE);
    c.fillStyle = 'rgba(0,0,0,0.06)'; c.beginPath(); c.arc(px + r() * 32, py + r() * 32, 6, 0, 7); c.fill();
    if (g.get(x, y + 1) !== '#') {
      const grd = c.createLinearGradient(0, py + 12, 0, py + TILE + 6);
      grd.addColorStop(0, '#8a7560'); grd.addColorStop(1, '#5e4c3c');
      c.fillStyle = grd; c.fillRect(px, py + 12, TILE, TILE - 6);
      c.strokeStyle = 'rgba(40,25,15,0.35)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(px + 6 + r() * 8, py + 14); c.lineTo(px + 8 + r() * 8, py + 32); c.moveTo(px + 20 + r() * 6, py + 16); c.lineTo(px + 18 + r() * 8, py + 34); c.stroke();
      c.fillStyle = winter ? '#ffffff' : (map.ground === 'rock' ? '#b19f88' : '#a5c47a');
      c.beginPath(); c.roundRect(px - 1, py + 8, TILE + 2, 6, 3); c.fill();
    }
  }
  return cv;
}

// ---------------- Cached sprites ----------------
const cache = new Map();
function sprite(key, w, h, ox, oy, scale, draw) {
  const k = key + '@' + scale;
  let s = cache.get(k);
  if (!s) {
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(w * scale); cv.height = Math.ceil(h * scale);
    const c = cv.getContext('2d'); c.scale(scale, scale); c.translate(ox, oy);
    draw(c);
    s = { cv, w, h, ox, oy }; cache.set(k, s);
  }
  return s;
}
export function clearSpriteCache() { cache.clear(); }
function blit(ctx, s, x, y) { ctx.drawImage(s.cv, x - s.ox, y - s.oy, s.w, s.h); }

function shadow(c, x, y, rx, ry, a = 0.22) { c.fillStyle = `rgba(30,40,20,${a})`; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }

export function drawTree(ctx, x, y, variant, scale, t) {
  const P = palette(t), sn = season(t);
  const s = sprite(`tree${variant % 3}${sn}`, 64, 84, 32, 76, scale, c => {
    shadow(c, 0, 0, 22, 7);
    c.fillStyle = '#7a5232'; c.beginPath(); c.moveTo(-5, 0); c.quadraticCurveTo(-4, -16, -3, -22); c.lineTo(3, -22); c.quadraticCurveTo(4, -16, 6, 0); c.closePath(); c.fill();
    c.fillStyle = '#5c3b22'; c.fillRect(1, -20, 2, 18);
    const leaf = sn === 'winter' ? ['#8aa89a', '#7b9a8c', '#9cb8aa'] : P.leaf;
    const blobs = [[-13, -30, 14], [12, -31, 14], [0, -44, 17], [-8, -50, 12], [9, -52, 11], [0, -28, 15]];
    const dark = sn === 'winter' ? '#5f7d70' : P.leafDark;
    c.fillStyle = dark; for (const [bx, by, br] of blobs) { c.beginPath(); c.arc(bx, by + 2, br + 2, 0, 7); c.fill(); }
    blobs.forEach(([bx, by, br], i) => {
      const grd = c.createRadialGradient(bx - br * 0.4, by - br * 0.5, 2, bx, by, br * 1.1);
      grd.addColorStop(0, shade(leaf[(i + variant) % 3], 0.25)); grd.addColorStop(1, leaf[(i + variant) % 3]);
      c.fillStyle = grd; c.beginPath(); c.arc(bx, by, br, 0, 7); c.fill();
    });
    if (sn === 'winter') { c.fillStyle = '#fff'; for (const [bx, by, br] of blobs) { c.beginPath(); c.ellipse(bx - 2, by - br * 0.6, br * 0.7, br * 0.35, 0, 0, 7); c.fill(); } }
    else if (variant % 3 === 1) { // apples / fruit
      c.fillStyle = sn === 'autumn' ? '#f7d14a' : '#ff5a5a';
      for (const [ax, ay] of [[-10, -34], [8, -40], [2, -54], [14, -28]]) { c.beginPath(); c.arc(ax, ay, 2.6, 0, 7); c.fill(); }
    }
  });
  blit(ctx, s, x, y);
}
export function drawPine(ctx, x, y, variant, scale, t) {
  const sn = season(t);
  const s = sprite(`pine${variant % 2}${sn}`, 56, 92, 28, 84, scale, c => {
    shadow(c, 0, 0, 17, 6);
    c.fillStyle = '#6b4528'; c.fillRect(-3, -14, 6, 14);
    const cols = variant % 2 ? ['#2f7f57', '#3c936a'] : ['#2b7350', '#37865f'];
    for (let i = 0; i < 4; i++) {
      const w = 22 - i * 4.5, yb = -10 - i * 15;
      c.fillStyle = '#1e5a3e'; c.beginPath(); c.moveTo(-w - 2, yb + 2); c.quadraticCurveTo(0, yb - 4, w + 2, yb + 2); c.lineTo(0, yb - 26); c.closePath(); c.fill();
      const grd = c.createLinearGradient(-w, 0, w, 0); grd.addColorStop(0, cols[1]); grd.addColorStop(1, cols[0]);
      c.fillStyle = grd; c.beginPath(); c.moveTo(-w, yb); c.quadraticCurveTo(0, yb - 5, w, yb); c.lineTo(0, yb - 25); c.closePath(); c.fill();
      if (sn === 'winter') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-w * 0.55, yb - 11); c.quadraticCurveTo(0, yb - 15, w * 0.55, yb - 11); c.lineTo(0, yb - 25); c.closePath(); c.fill(); }
    }
  });
  blit(ctx, s, x, y);
}
export function drawBoulder(ctx, x, y, variant, scale) {
  const s = sprite(`rock${variant % 2}`, 40, 34, 20, 26, scale, c => {
    shadow(c, 0, 0, 15, 5);
    const grd = c.createLinearGradient(0, -22, 0, 0); grd.addColorStop(0, '#bdb8ae'); grd.addColorStop(1, '#868075');
    c.fillStyle = '#6b665c'; c.beginPath(); c.moveTo(-15, 0); c.quadraticCurveTo(-17, -14, -6, -20); c.quadraticCurveTo(6, -24, 13, -14); c.quadraticCurveTo(17, -6, 14, 0); c.closePath(); c.fill();
    c.fillStyle = grd; c.beginPath(); c.moveTo(-13, -2); c.quadraticCurveTo(-15, -13, -6, -18); c.quadraticCurveTo(5, -22, 11, -13); c.quadraticCurveTo(14, -6, 12, -2); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-4, -14, 5, 2.5, -0.4, 0, 7); c.fill();
    if (variant % 2) { c.fillStyle = '#6aa84f'; c.beginPath(); c.ellipse(6, -16, 5, 2, 0.3, 0, 7); c.fill(); }
  });
  blit(ctx, s, x, y);
}
export function drawFence(ctx, x, y, conn, scale) {
  // conn: {e, w, n, s}
  const key = `fence${+conn.e}${+conn.w}${+conn.n}${+conn.s}`;
  const s = sprite(key, 36, 48, 18, 30, scale, c => {
    c.fillStyle = 'rgba(30,40,20,0.18)'; c.fillRect(-16, -2, 32, 5);
    const wood = '#b07a45', dark = '#7a5230';
    c.fillStyle = dark;
    if (conn.e) { c.fillRect(0, -18, 17, 5); c.fillRect(0, -9, 17, 5); }
    if (conn.w) { c.fillRect(-17, -18, 17, 5); c.fillRect(-17, -9, 17, 5); }
    if (conn.s) { c.fillRect(-2, -10, 4, 30); }
    c.fillStyle = wood;
    if (conn.e) { c.fillRect(0, -18, 17, 3.5); c.fillRect(0, -9, 17, 3.5); }
    if (conn.w) { c.fillRect(-17, -18, 17, 3.5); c.fillRect(-17, -9, 17, 3.5); }
    c.fillStyle = dark; c.beginPath(); c.roundRect(-4, -24, 8, 25, 2); c.fill();
    c.fillStyle = wood; c.beginPath(); c.roundRect(-3, -24, 6, 23, 2); c.fill();
    c.fillStyle = '#d9a46a'; c.fillRect(-3, -24, 6, 2);
  });
  blit(ctx, s, x, y);
}

// Buildings ------------------------------------------------
function planks(c, x, y, w, h, base) {
  const grd = c.createLinearGradient(0, y, 0, y + h); grd.addColorStop(0, shade(base, -0.15)); grd.addColorStop(1, base);
  c.fillStyle = grd; c.fillRect(x, y, w, h);
  c.strokeStyle = shade(base, -0.4); c.lineWidth = 1;
  for (let px = x + 7; px < x + w; px += 7) { c.beginPath(); c.moveTo(px, y); c.lineTo(px, y + h); c.stroke(); }
}
function shingleRoof(c, pts, color, rows) {
  // pts: polygon (roof face). Fill gradient + scallop rows clipped.
  c.save();
  c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.closePath();
  const ys = pts.map(p => p[1]); const top = Math.min(...ys), bot = Math.max(...ys);
  const xs = pts.map(p => p[0]); const lft = Math.min(...xs), rgt = Math.max(...xs);
  const grd = c.createLinearGradient(0, top, 0, bot); grd.addColorStop(0, shade(color, 0.15)); grd.addColorStop(1, shade(color, -0.2));
  c.fillStyle = grd; c.fill();
  c.clip();
  const rowH = (bot - top) / rows;
  for (let i = 0; i < rows; i++) {
    const yy = top + i * rowH + rowH;
    c.fillStyle = shade(color, -0.3 + (i / rows) * 0.05);
    for (let xx = lft - 6 + (i % 2) * 5; xx < rgt + 10; xx += 10) { c.beginPath(); c.arc(xx, yy, 5.5, 0, Math.PI); c.fill(); }
    c.fillStyle = shade(color, 0.05 + (1 - i / rows) * 0.15);
    for (let xx = lft - 6 + (i % 2) * 5; xx < rgt + 10; xx += 10) { c.beginPath(); c.arc(xx, yy - 1.5, 4.2, 0, Math.PI); c.fill(); }
  }
  c.restore();
  c.strokeStyle = shade(color, -0.5); c.lineWidth = 2; c.lineJoin = 'round';
  c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.closePath(); c.stroke();
}
function dragonHeadEnd(c, x, y, dir, col = '#6b4528') {
  c.save(); c.translate(x, y); c.scale(dir, 1);
  c.strokeStyle = col; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(6, -10, 2, -18); c.quadraticCurveTo(-1, -23, 5, -25); c.stroke();
  c.fillStyle = col; c.beginPath(); c.ellipse(7, -25, 5, 3.4, 0.3, 0, 7); c.fill();
  c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(7, -26, 1.2, 0, 7); c.fill();
  c.restore();
}
function door(c, x, y, w = 18, h = 24) {
  c.fillStyle = '#3e2716'; c.beginPath(); c.moveTo(x - w / 2 - 2, y); c.lineTo(x - w / 2 - 2, y - h + w / 2); c.arc(x, y - h + w / 2, w / 2 + 2, Math.PI, 0); c.lineTo(x + w / 2 + 2, y); c.fill();
  c.fillStyle = '#8a5a32'; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h + w / 2); c.arc(x, y - h + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, y); c.fill();
  c.strokeStyle = '#5e3b1f'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.moveTo(x - w / 4, y); c.lineTo(x - w / 4, y - h + 3); c.moveTo(x + w / 4, y); c.lineTo(x + w / 4, y - h + 3); c.stroke();
  c.fillStyle = '#c9b27a'; c.beginPath(); c.arc(x + w / 4 + 1, y - h / 2, 1.6, 0, 7); c.fill();
}
function windowGlow(c, x, y, w = 12, h = 12) {
  c.fillStyle = '#4a2f1a'; c.beginPath(); c.roundRect(x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4, 3); c.fill();
  const grd = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); grd.addColorStop(0, '#ffe9a8'); grd.addColorStop(1, '#ffb347');
  c.fillStyle = grd; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 2); c.fill();
  c.strokeStyle = '#4a2f1a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y - h / 2); c.lineTo(x, y + h / 2); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.stroke();
}
function hangingSign(c, x, y, emoji) {
  c.strokeStyle = '#4a2f1a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 10, y - 14); c.lineTo(x + 10, y - 14); c.stroke();
  c.lineWidth = 1; c.beginPath(); c.moveTo(x - 6, y - 14); c.lineTo(x - 6, y - 8); c.moveTo(x + 6, y - 14); c.lineTo(x + 6, y - 8); c.stroke();
  c.fillStyle = '#6b4528'; c.beginPath(); c.roundRect(x - 11, y - 9, 22, 18, 5); c.fill();
  c.fillStyle = '#e9cf9a'; c.beginPath(); c.roundRect(x - 9, y - 7, 18, 14, 4); c.fill();
  c.font = '11px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(emoji, x, y + 0.5);
}

export function buildingSprite(b, scale, t) {
  const sn = season(t);
  const W = b.w * TILE, H = b.h * TILE;
  const extra = b.style === 'arena' ? 40 : 54;
  return sprite(`b-${b.id}-${sn}`, W + 40, H + extra + 12, 20, H + extra, scale, c => {
    const snow = sn === 'winter';
    shadow(c, W / 2, 0, W / 2 + 6, 9, 0.25);
    const dx = (b.door.x - b.x) * TILE + TILE / 2;
    if (b.style === 'arena') {
      const cx = W / 2, top = -H - extra + 10;
      // stone colosseum
      const wallTop = -H + 6;
      c.fillStyle = '#7c7368'; c.beginPath(); c.ellipse(cx, wallTop + 2, W / 2 + 4, 22, 0, Math.PI, 0); c.lineTo(W + 4, 0); c.lineTo(-4, 0); c.closePath(); c.fill();
      const grd = c.createLinearGradient(0, wallTop, 0, 0); grd.addColorStop(0, '#d6cfc2'); grd.addColorStop(1, '#a39a8c');
      c.fillStyle = grd; c.beginPath(); c.ellipse(cx, wallTop + 4, W / 2, 20, 0, Math.PI, 0); c.lineTo(W, -2); c.lineTo(0, -2); c.closePath(); c.fill();
      // stone blocks
      c.strokeStyle = 'rgba(80,70,60,0.35)'; c.lineWidth = 1;
      for (let yy = wallTop + 10; yy < 0; yy += 10) { c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); }
      for (let yy = wallTop + 10, k = 0; yy < 0; yy += 10, k++) for (let xx = (k % 2) * 10; xx < W; xx += 20) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 10); c.stroke(); }
      // arches
      for (let i = 0; i < 6; i++) {
        const ax = 18 + i * (W - 36) / 5; if (Math.abs(ax - dx) < 30) continue;
        c.fillStyle = '#4a4038'; c.beginPath(); c.moveTo(ax - 8, -18); c.arc(ax, -36, 8, Math.PI, 0); c.lineTo(ax + 8, -18); c.fill();
        c.fillStyle = '#ffb347'; c.globalAlpha = 0.35; c.fillRect(ax - 6, -30, 12, 10); c.globalAlpha = 1;
      }
      // top rim + red trim
      c.fillStyle = b.roof; c.beginPath(); c.ellipse(cx, wallTop + 4, W / 2 + 2, 20, 0, Math.PI, 0); c.ellipse(cx, wallTop + 10, W / 2 - 6, 14, 0, 0, Math.PI, true); c.fill();
      if (snow) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(cx, wallTop + 1, W / 2, 16, 0, Math.PI, 0); c.ellipse(cx, wallTop + 6, W / 2 - 6, 12, 0, 0, Math.PI, true); c.fill(); }
      // big gate
      c.fillStyle = '#3e2716'; c.beginPath(); c.moveTo(dx - 20, 0); c.lineTo(dx - 20, -30); c.arc(dx, -30, 20, Math.PI, 0); c.lineTo(dx + 20, 0); c.fill();
      c.fillStyle = '#7a4d2a'; c.beginPath(); c.moveTo(dx - 16, 0); c.lineTo(dx - 16, -30); c.arc(dx, -30, 16, Math.PI, 0); c.lineTo(dx + 16, 0); c.fill();
      c.strokeStyle = '#3e2716'; c.lineWidth = 2; for (let k = -10; k <= 10; k += 7) { c.beginPath(); c.moveTo(dx + k, 0); c.lineTo(dx + k, -42); c.stroke(); }
      // crossed swords emblem
      c.font = '20px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⚔️', dx, -56);
      // flags
      for (const fx of [16, W / 2 - 40, W / 2 + 40, W - 16]) {
        const fy = wallTop + (Math.abs(fx - cx) < 50 ? -18 : -4);
        c.strokeStyle = '#4a3a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(fx, fy + 14); c.lineTo(fx, fy - 18); c.stroke();
        c.fillStyle = fx < cx ? '#d64545' : '#3f6fd6'; c.beginPath(); c.moveTo(fx, fy - 18); c.lineTo(fx + 14, fy - 13); c.lineTo(fx, fy - 8); c.fill();
      }
      return;
    }
    if (b.style === 'hut') {
      const wallH = 34;
      planks(c, 4, -wallH, W - 8, wallH, '#9c6b3f');
      c.fillStyle = '#6f6a62'; c.fillRect(2, -6, W - 4, 6);
      door(c, dx, -2, 16, 22);
      windowGlow(c, 16, -20, 10, 10); windowGlow(c, W - 16, -20, 10, 10);
      // conical thatch
      const cx = W / 2;
      const pts = [[-8, -wallH + 4], [cx, -H - extra + 6], [W + 8, -wallH + 4], [cx, -wallH + 12]];
      c.fillStyle = shade(b.roof, -0.35); c.beginPath(); c.moveTo(-10, -wallH + 6); c.lineTo(cx, -H - extra + 4); c.lineTo(W + 10, -wallH + 6); c.quadraticCurveTo(cx, -wallH + 18, -10, -wallH + 6); c.fill();
      const grd = c.createLinearGradient(0, -H - extra, 0, -wallH); grd.addColorStop(0, shade(b.roof, 0.2)); grd.addColorStop(1, b.roof);
      c.fillStyle = grd; c.beginPath(); c.moveTo(-6, -wallH + 3); c.lineTo(cx, -H - extra + 8); c.lineTo(W + 6, -wallH + 3); c.quadraticCurveTo(cx, -wallH + 14, -6, -wallH + 3); c.fill();
      c.strokeStyle = shade(b.roof, -0.3); c.lineWidth = 1.2;
      for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo(cx, -H - extra + 10); c.lineTo(-6 + (W + 12) * i / 9, -wallH + 3 + Math.sin(i / 9 * Math.PI) * 10); c.stroke(); }
      if (snow) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(cx - 22, -H - extra + 40); c.lineTo(cx, -H - extra + 8); c.lineTo(cx + 22, -H - extra + 40); c.quadraticCurveTo(cx, -H - extra + 46, cx - 22, -H - extra + 40); c.fill(); }
      // scroll emblem / crystal on top
      c.fillStyle = '#7fe0ff'; c.beginPath(); c.moveTo(cx, -H - extra - 4); c.lineTo(cx + 5, -H - extra + 6); c.lineTo(cx, -H - extra + 12); c.lineTo(cx - 5, -H - extra + 6); c.fill();
      hangingSign(c, dx + 18, -26, b.sign);
      return;
    }
    // longhouse styles: home, shop, workshop
    const wallH = 36;
    const wallCol = b.style === 'workshop' ? '#a07a50' : '#a8713f';
    planks(c, 2, -wallH, W - 4, wallH, wallCol);
    // corner posts
    c.fillStyle = '#5e3b1f'; c.fillRect(0, -wallH - 2, 6, wallH + 2); c.fillRect(W - 6, -wallH - 2, 6, wallH + 2);
    c.fillStyle = '#7a7368'; c.beginPath(); c.roundRect(-2, -7, W + 4, 7, 2); c.fill();
    c.fillStyle = '#9a9286'; for (let xx = 0; xx < W; xx += 12) { c.beginPath(); c.roundRect(xx, -7, 10, 5, 2); c.fill(); }
    // windows
    const winXs = [];
    for (let xx = 18; xx < W - 10; xx += 30) if (Math.abs(xx - dx) > 22) winXs.push(xx);
    for (const wx of winXs) windowGlow(c, wx, -wallH / 2 - 2);
    door(c, dx, -2);
    // roof
    const roofTop = -H - extra + 8, eave = -wallH + 6;
    shingleRoof(c, [[-10, eave], [8, roofTop], [W - 8, roofTop], [W + 10, eave]], b.roof, 6);
    // ridge beam + dragon heads
    c.fillStyle = '#5e3b1f'; c.beginPath(); c.roundRect(4, roofTop - 4, W - 8, 7, 3); c.fill();
    dragonHeadEnd(c, 6, roofTop, -1); dragonHeadEnd(c, W - 6, roofTop, 1);
    if (snow) {
      c.fillStyle = '#ffffff';
      c.beginPath(); c.moveTo(6, roofTop + 2); c.lineTo(W - 6, roofTop + 2); c.lineTo(W - 2, roofTop + 12);
      for (let xx = W - 2; xx > 0; xx -= 10) c.quadraticCurveTo(xx - 5, roofTop + 18, xx - 10, roofTop + 12);
      c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-10, eave); c.lineTo(W + 10, eave); c.lineTo(W + 10, eave - 4); c.lineTo(-10, eave - 4); c.fill();
    }
    if (b.style === 'home') {
      // chimney
      c.fillStyle = '#7c7368'; c.fillRect(W - 34, roofTop - 6, 12, 22); c.fillStyle = '#9a9286'; c.fillRect(W - 36, roofTop - 9, 16, 5);
      // flower boxes
      for (const wx of winXs) { c.fillStyle = '#6b4528'; c.fillRect(wx - 9, -wallH / 2 + 6, 18, 4); for (let k = -6; k <= 6; k += 4) { c.fillStyle = snow ? '#fff' : ['#ff6b8b', '#ffd34d', '#ff9a4d'][(k + 6) / 4 % 3]; c.beginPath(); c.arc(wx + k, -wallH / 2 + 5, 2.2, 0, 7); c.fill(); } }
    }
    if (b.style === 'shop') {
      // striped awning
      const aw = b.awning || '#e85d4a';
      const ay = -wallH - 2, ah = 12;
      for (let xx = 0, i = 0; xx < W; xx += 10, i++) {
        c.fillStyle = i % 2 ? '#fff6e6' : aw; c.beginPath(); c.moveTo(xx, ay); c.lineTo(xx + 10, ay); c.lineTo(xx + 10, ay + ah); c.arc(xx + 5, ay + ah, 5, 0, Math.PI); c.closePath(); c.fill();
      }
      c.strokeStyle = shade(aw, -0.35); c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, ay); c.lineTo(W, ay); c.stroke();
      // goods crates
      if (b.id === 'market') {
        for (const [gx, col] of [[10, '#ff5a5a'], [W - 22, '#ffb02e']]) {
          c.fillStyle = '#8a5a32'; c.fillRect(gx, -14, 14, 10);
          c.fillStyle = col; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(gx + 3 + k * 4, -15, 2.6, 0, 7); c.fill(); }
        }
      } else {
        // fabric rolls
        for (const [gx, col] of [[12, '#7fb3ff'], [W - 22, '#ff8fb1']]) { c.fillStyle = col; c.beginPath(); c.roundRect(gx, -18, 10, 14, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(gx + 2, -17, 2, 12); }
      }
    }
    if (b.style === 'workshop') {
      // log pile
      for (let k = 0; k < 3; k++) for (let j = 0; j < 3 - k; j++) {
        const lx = W - 18 + j * 8 + k * 4, ly = -6 - k * 7;
        c.fillStyle = '#7a5232'; c.beginPath(); c.arc(lx, ly, 4, 0, 7); c.fill(); c.fillStyle = '#d9b07a'; c.beginPath(); c.arc(lx, ly, 2.6, 0, 7); c.fill();
      }
    }
    hangingSign(c, dx + 20, -wallH + 10, b.sign);
  });
}
export function drawBuilding(ctx, b, scale, t) { blit(ctx, buildingSprite(b, scale, t), b.x * TILE, (b.y + b.h) * TILE); }

// Small props ----------------------------------------------
export function drawProp(ctx, o, scale, t, time) {
  const x = o.x * TILE, y = o.y * TILE;
  switch (o.kind) {
    case 'lamp': {
      const s = sprite('lamp', 20, 52, 10, 46, scale, c => {
        shadow(c, 0, 0, 6, 2.5);
        c.fillStyle = '#4a3322'; c.fillRect(-2, -34, 4, 34);
        c.fillStyle = '#2f2016'; c.fillRect(-6, -40, 12, 4);
        c.fillStyle = '#5e4330'; c.beginPath(); c.moveTo(-5, -40); c.lineTo(-7, -46); c.lineTo(7, -46); c.lineTo(5, -40); c.fill();
      });
      blit(ctx, s, x, y);
      const fl = Math.sin(time * 13 + o.x) * 1.2;
      ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.ellipse(x, y - 49 + fl * 0.3, 4, 6 + fl * 0.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff2a8'; ctx.beginPath(); ctx.ellipse(x, y - 48, 2, 3.4, 0, 0, 7); ctx.fill();
      break;
    }
    case 'barrel': {
      const s = sprite('barrel', 26, 32, 13, 28, scale, c => {
        shadow(c, 0, 0, 10, 3);
        c.fillStyle = '#8a5a32'; c.beginPath(); c.roundRect(-9, -22, 18, 22, 5); c.fill();
        c.fillStyle = '#a8713f'; c.beginPath(); c.roundRect(-7, -22, 10, 22, 4); c.fill();
        c.fillStyle = '#4a4a4a'; c.fillRect(-9, -18, 18, 2.5); c.fillRect(-9, -6, 18, 2.5);
        c.fillStyle = '#6b4528'; c.beginPath(); c.ellipse(0, -22, 9, 3, 0, 0, 7); c.fill();
      });
      blit(ctx, s, x, y); break;
    }
    case 'crate': {
      const s = sprite('crate', 28, 30, 14, 26, scale, c => {
        shadow(c, 0, 0, 12, 3);
        c.fillStyle = '#7a5232'; c.fillRect(-11, -20, 22, 20);
        c.fillStyle = '#b4834f'; c.fillRect(-9, -18, 18, 16);
        c.strokeStyle = '#7a5232'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-9, -18); c.lineTo(9, -2); c.moveTo(9, -18); c.lineTo(-9, -2); c.stroke();
      });
      blit(ctx, s, x, y); break;
    }
    case 'haystack': {
      const s = sprite('hay', 44, 36, 22, 30, scale, c => {
        shadow(c, 0, 0, 18, 4);
        c.fillStyle = '#c9952e'; c.beginPath(); c.ellipse(0, -10, 18, 14, 0, Math.PI, 0); c.lineTo(18, 0); c.lineTo(-18, 0); c.fill();
        c.fillStyle = '#f0c55a'; c.beginPath(); c.ellipse(-1, -12, 15, 12, 0, Math.PI, 0); c.lineTo(14, -2); c.lineTo(-16, -2); c.fill();
        c.strokeStyle = '#c9952e'; c.lineWidth = 1; for (let k = -12; k < 12; k += 4) { c.beginPath(); c.moveTo(k, -2); c.lineTo(k + 2, -18); c.stroke(); }
      });
      blit(ctx, s, x, y); break;
    }
    case 'boat': {
      const bob = Math.sin(time * 1.5 + o.x) * 1.5;
      const s = sprite('boat', 70, 34, 35, 22, scale, c => {
        c.fillStyle = 'rgba(0,40,90,0.25)'; c.beginPath(); c.ellipse(0, 4, 30, 6, 0, 0, 7); c.fill();
        c.fillStyle = '#5e3b1f'; c.beginPath(); c.moveTo(-30, -10); c.quadraticCurveTo(0, 8, 30, -10); c.lineTo(26, -14); c.lineTo(-26, -14); c.closePath(); c.fill();
        c.fillStyle = '#a8713f'; c.beginPath(); c.moveTo(-26, -12); c.quadraticCurveTo(0, 4, 26, -12); c.lineTo(22, -14); c.lineTo(-22, -14); c.closePath(); c.fill();
        c.fillStyle = '#d64545'; for (let k = -18; k <= 18; k += 9) { c.beginPath(); c.arc(k, -9, 3, 0, 7); c.fill(); }
        dragonHeadEnd(c, 28, -12, 1, '#5e3b1f');
      });
      blit(ctx, s, x, y + bob); break;
    }
    case 'banner': {
      const wave = Math.sin(time * 3 + o.x) * 2;
      ctx.fillStyle = 'rgba(30,40,20,0.2)'; ctx.beginPath(); ctx.ellipse(x, y, 5, 2, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#4a3322'; ctx.fillRect(x - 1.5, y - 56, 3, 56);
      ctx.fillStyle = o.color; ctx.beginPath(); ctx.moveTo(x + 1, y - 54); ctx.lineTo(x + 18, y - 54 + wave * 0.3); ctx.lineTo(x + 18 + wave * 0.5, y - 30); ctx.lineTo(x + 10, y - 34 + wave * 0.3); ctx.lineTo(x + 1, y - 30); ctx.fill();
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(x + 9, y - 44, 3, 0, 7); ctx.fill();
      break;
    }
    case 'well': {
      const s = sprite('well' + season(t), 48, 64, 24, 52, scale, c => {
        shadow(c, 0, 0, 20, 5);
        c.fillStyle = '#7c7368'; c.beginPath(); c.ellipse(0, -8, 18, 9, 0, 0, Math.PI); c.lineTo(-18, -18); c.ellipse(0, -18, 18, 7, 0, Math.PI, 0); c.lineTo(18, -8); c.fill();
        c.fillStyle = '#a39a8c'; c.beginPath(); c.ellipse(0, -18, 18, 7, 0, 0, 7); c.fill();
        c.fillStyle = '#2b5f8a'; c.beginPath(); c.ellipse(0, -18, 13, 4.5, 0, 0, 7); c.fill();
        c.fillStyle = '#5e3b1f'; c.fillRect(-17, -46, 3, 30); c.fillRect(14, -46, 3, 30);
        c.fillStyle = season(t) === 'winter' ? '#f4f8fb' : '#a8473a'; c.beginPath(); c.moveTo(-22, -42); c.lineTo(0, -54); c.lineTo(22, -42); c.fill();
        c.strokeStyle = '#4a3322'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -42); c.lineTo(0, -28); c.stroke();
        c.fillStyle = '#8a5a32'; c.fillRect(-4, -30, 8, 6);
      });
      blit(ctx, s, x, y); break;
    }
    case 'board': {
      const s = sprite('board', 44, 52, 22, 46, scale, c => {
        shadow(c, 0, 0, 16, 4);
        c.fillStyle = '#5e3b1f'; c.fillRect(-15, -30, 4, 30); c.fillRect(11, -30, 4, 30);
        c.fillStyle = '#7a5232'; c.beginPath(); c.roundRect(-19, -44, 38, 26, 3); c.fill();
        c.fillStyle = '#b4834f'; c.beginPath(); c.roundRect(-17, -42, 34, 22, 2); c.fill();
        const notes = [[-14, -40, '#fff8e1'], [-2, -39, '#ffe7c2'], [7, -41, '#e9f5ff']];
        for (const [nx, ny, col] of notes) { c.fillStyle = col; c.fillRect(nx, ny, 9, 11); c.fillStyle = '#d64545'; c.beginPath(); c.arc(nx + 4.5, ny + 1, 1.3, 0, 7); c.fill(); c.fillStyle = '#9a8a70'; c.fillRect(nx + 1.5, ny + 4, 6, 1); c.fillRect(nx + 1.5, ny + 7, 5, 1); }
      });
      blit(ctx, s, x, y); break;
    }
    case 'sign': {
      const s = sprite('sign', 32, 36, 16, 30, scale, c => {
        shadow(c, 0, 0, 8, 2.5);
        c.fillStyle = '#5e3b1f'; c.fillRect(-2, -18, 4, 18);
        c.fillStyle = '#7a5232'; c.beginPath(); c.roundRect(-13, -28, 26, 14, 3); c.fill();
        c.fillStyle = '#c9965a'; c.beginPath(); c.roundRect(-11, -26, 22, 10, 2); c.fill();
        c.fillStyle = '#7a5232'; c.fillRect(-7, -23, 14, 1.5); c.fillRect(-7, -20, 10, 1.5);
      });
      blit(ctx, s, x, y); break;
    }
    case 'dummy': {
      const s = sprite('dummy', 36, 56, 18, 50, scale, c => {
        shadow(c, 0, 0, 10, 3);
        c.fillStyle = '#6b4528'; c.fillRect(-2, -30, 4, 30); c.fillRect(-15, -30, 30, 4);
        c.fillStyle = '#e0bb6a'; c.beginPath(); c.ellipse(0, -26, 9, 12, 0, 0, 7); c.fill();
        c.strokeStyle = '#a8813f'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-9, -24); c.lineTo(9, -24); c.moveTo(-8, -18); c.lineTo(8, -18); c.stroke();
        c.fillStyle = '#e0bb6a'; c.beginPath(); c.arc(0, -42, 7, 0, 7); c.fill();
        c.fillStyle = '#d64545'; c.beginPath(); c.arc(0, -26, 4, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -26, 2, 0, 7); c.fill();
      });
      blit(ctx, s, x, y); break;
    }
    case 'target': {
      const s = sprite('target', 36, 44, 18, 40, scale, c => {
        shadow(c, 0, 0, 10, 3);
        c.fillStyle = '#6b4528'; c.fillRect(-8, -14, 3, 14); c.fillRect(5, -14, 3, 14);
        const rings = ['#ffffff', '#d64545', '#ffffff', '#d64545', '#ffd34d'];
        rings.forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(0, -24, 13 - i * 2.6, 0, 7); c.fill(); });
        c.strokeStyle = '#6b4528'; c.lineWidth = 2; c.beginPath(); c.arc(0, -24, 13, 0, 7); c.stroke();
      });
      blit(ctx, s, x, y); break;
    }
    case 'stump': {
      const s = sprite('stump', 36, 30, 18, 24, scale, c => {
        shadow(c, 0, 0, 14, 4);
        c.fillStyle = '#6b4528'; c.beginPath(); c.moveTo(-12, 0); c.lineTo(-10, -14); c.lineTo(10, -14); c.lineTo(12, 0); c.fill();
        c.fillStyle = '#d9b07a'; c.beginPath(); c.ellipse(0, -14, 10, 4, 0, 0, 7); c.fill();
        c.strokeStyle = '#a8813f'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, -14, 6, 2.4, 0, 0, 7); c.stroke();
      });
      blit(ctx, s, x, y); break;
    }
    case 'log': {
      const s = sprite('log', 64, 30, 32, 22, scale, c => {
        shadow(c, 0, 0, 26, 4);
        c.fillStyle = '#6b4528'; c.beginPath(); c.roundRect(-26, -16, 50, 15, 7); c.fill();
        c.fillStyle = '#8a5a32'; c.fillRect(-22, -14, 44, 4);
        c.fillStyle = '#d9b07a'; c.beginPath(); c.ellipse(23, -8.5, 4.5, 7, 0, 0, 7); c.fill();
        c.fillStyle = '#5aa84f'; c.beginPath(); c.ellipse(-10, -16, 7, 2.5, 0, 0, 7); c.fill();
      });
      blit(ctx, s, x, y); break;
    }
    case 'nest': {
      const s = sprite('nest', 56, 30, 28, 22, scale, c => {
        shadow(c, 0, 0, 22, 5);
        c.fillStyle = '#8a6a3a'; c.beginPath(); c.ellipse(0, -6, 22, 9, 0, 0, 7); c.fill();
        c.strokeStyle = '#5e4326'; c.lineWidth = 1.5; for (let k = -18; k < 18; k += 5) { c.beginPath(); c.moveTo(k, -12); c.lineTo(k + 6, -1); c.stroke(); }
        c.fillStyle = '#5e4326'; c.beginPath(); c.ellipse(0, -9, 15, 5, 0, 0, 7); c.fill();
        for (const [ex, col] of [[-6, '#ffd9a8'], [3, '#cfe8ff'], [9, '#ffd0e0']]) { c.fillStyle = col; c.beginPath(); c.ellipse(ex, -12, 4, 5, 0, 0, 7); c.fill(); }
      });
      blit(ctx, s, x, y); break;
    }
    case 'waterfall': {
      ctx.save();
      const wx = x - 20, wy = y - 70;
      ctx.fillStyle = '#7d6a58'; ctx.beginPath(); ctx.roundRect(wx - 10, wy - 10, 60, 30, 8); ctx.fill();
      const grd = ctx.createLinearGradient(0, wy, 0, y + 10); grd.addColorStop(0, '#9fdcff'); grd.addColorStop(1, '#4fb3e8');
      ctx.fillStyle = grd; ctx.fillRect(wx, wy, 40, 80);
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
      for (let k = 0; k < 5; k++) { const off = (time * 60 + k * 17) % 80; ctx.beginPath(); ctx.moveTo(wx + 5 + k * 8, wy + off); ctx.lineTo(wx + 5 + k * 8, wy + off + 12); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(wx + 4 + k * 7, y + 10 + Math.sin(time * 5 + k) * 2, 5, 0, 7); ctx.fill(); }
      ctx.restore(); break;
    }
    case 'pigpen': break; // drawn by animals
    case 'statue': break;
  }
}

export function drawBerryBush(ctx, x, y, ready, scale, t) {
  const sn = season(t);
  const s = sprite('bush' + (ready ? 1 : 0) + sn, 44, 40, 22, 32, scale, c => {
    shadow(c, 0, 0, 17, 5);
    const leaf = sn === 'winter' ? ['#5a8f6a', '#6aa27a'] : ['#3f9a47', '#56b55a'];
    c.fillStyle = '#2d6e35';
    for (const [bx, by, br] of [[-9, -10, 10], [9, -10, 10], [0, -17, 11]]) { c.beginPath(); c.arc(bx, by + 1, br + 1.5, 0, 7); c.fill(); }
    for (const [bx, by, br, i] of [[-9, -10, 10, 0], [9, -10, 10, 1], [0, -17, 11, 1]]) {
      const grd = c.createRadialGradient(bx - 3, by - 4, 1, bx, by, br); grd.addColorStop(0, shade(leaf[i], 0.2)); grd.addColorStop(1, leaf[i]);
      c.fillStyle = grd; c.beginPath(); c.arc(bx, by, br, 0, 7); c.fill();
    }
    if (sn === 'winter') { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -25, 9, 3.5, 0, 0, 7); c.fill(); }
    if (ready) for (const [bx, by] of [[-11, -12], [-4, -20], [5, -14], [11, -8], [2, -7], [-8, -5], [8, -22]]) {
      c.fillStyle = '#3d3fa8'; c.beginPath(); c.arc(bx, by, 3.3, 0, 7); c.fill();
      c.fillStyle = '#6a6cf0'; c.beginPath(); c.arc(bx, by, 2.6, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(bx - 1, by - 1, 0.9, 0, 7); c.fill();
    }
  });
  blit(ctx, s, x, y);
}
export function drawGemRock(ctx, x, y, ready, scale) {
  const s = sprite('gemrock' + (ready ? 1 : 0), 48, 44, 24, 36, scale, c => {
    shadow(c, 0, 0, 18, 5);
    c.fillStyle = '#5c544a'; c.beginPath(); c.moveTo(-18, 0); c.lineTo(-16, -16); c.lineTo(-6, -26); c.lineTo(8, -24); c.lineTo(17, -12); c.lineTo(18, 0); c.fill();
    const grd = c.createLinearGradient(0, -26, 0, 0); grd.addColorStop(0, '#a49a8c'); grd.addColorStop(1, '#73695d');
    c.fillStyle = grd; c.beginPath(); c.moveTo(-16, -2); c.lineTo(-14, -15); c.lineTo(-5, -23); c.lineTo(7, -21); c.lineTo(15, -11); c.lineTo(16, -2); c.fill();
    if (ready) for (const [gx, gy, col] of [[-7, -12, '#5ad1ff'], [5, -15, '#ff5a8a'], [9, -6, '#7dff9a'], [-2, -5, '#ffd34d']]) {
      c.fillStyle = col; c.beginPath(); c.moveTo(gx, gy - 5); c.lineTo(gx + 3.5, gy); c.lineTo(gx, gy + 4); c.lineTo(gx - 3.5, gy); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.moveTo(gx, gy - 4); c.lineTo(gx + 1.5, gy - 1); c.lineTo(gx - 1, gy); c.fill();
    }
  });
  blit(ctx, s, x, y);
}
export function drawMushroom(ctx, x, y, time) {
  const bob = Math.sin(time * 2 + x) * 0.5;
  ctx.fillStyle = 'rgba(30,40,20,0.2)'; ctx.beginPath(); ctx.ellipse(x, y, 7, 2.5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#f5ead6'; ctx.beginPath(); ctx.roundRect(x - 2.5, y - 8, 5, 8, 2); ctx.fill();
  ctx.fillStyle = '#e8453c'; ctx.beginPath(); ctx.ellipse(x, y - 9 + bob, 8, 6, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; for (const [dx, dy] of [[-4, -11], [2, -13], [4, -10]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy + bob, 1.4, 0, 7); ctx.fill(); }
}
export function drawGlint(ctx, x, y, time) {
  const a = (Math.sin(time * 4 + x) + 1) / 2;
  ctx.save(); ctx.translate(x, y - 6); ctx.rotate(time);
  ctx.fillStyle = `rgba(255,248,180,${0.5 + a * 0.5})`;
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 2 : 6 + a * 3; const ang = i / 8 * Math.PI * 2; ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r); } ctx.fill();
  ctx.restore();
}
