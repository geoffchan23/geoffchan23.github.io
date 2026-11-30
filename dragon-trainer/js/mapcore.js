// Dragon Trainer — core for layered painted maps: asset loading, collision grid, y-sorted rendering.
import { MAPS } from './maps.js';

export const BASE = new URL('../assets/', import.meta.url).href;
const imgCache = new Map();
export function loadImage(src) {
  if (!imgCache.has(src)) imgCache.set(src, new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('load ' + src)); i.src = src; }));
  return imgCache.get(src);
}
export const worldSprite = name => loadImage(`${BASE}world/${name}.webp`);
export const peekImage = src => imgCache.get(src);

export const CELL = 4; // collision grid resolution in map pixels

export async function loadMap(id) {
  const def = MAPS[id];
  const map = { ...def, def };
  map.groundImg = await loadImage(`${BASE}world/${def.ground}.webp`);
  const names = new Set(def.objects.map(o => o.s));
  for (const a of def.animals || []) for (let i = 0; i < 4; i++) names.add(`${a.kind}${i}`);
  const imgs = {};
  await Promise.all([...names].map(async n => { imgs[n] = await worldSprite(n); }));
  map.imgs = imgs;
  map.objects = def.objects.map(o => {
    const img = imgs[o.s]; const h = o.w * img.height / img.width;
    return { ...o, img, h };
  });
  buildCollision(map);
  return map;
}

function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
export function footRect(o) {
  if (!o.foot) return null;
  const [fw, fd] = o.foot;
  return { x0: o.x - fw / 2, y0: o.y - fd, x1: o.x + fw / 2, y1: o.y };
}
export function buildCollision(map) {
  const gw = Math.ceil(map.w / CELL), gh = Math.ceil(map.h / CELL);
  const g = new Uint8Array(gw * gh);
  for (let cy = 0; cy < gh; cy++) for (let cx = 0; cx < gw; cx++) {
    const x = (cx + 0.5) * CELL, y = (cy + 0.5) * CELL;
    for (const b of map.blocks || []) {
      if (b.poly && pointInPoly(x, y, b.poly)) { g[cy * gw + cx] = 1; break; }
      if (b.ellipse) { const [ex, ey, rx, ry] = b.ellipse; if (((x - ex) / rx) ** 2 + ((y - ey) / ry) ** 2 <= 1) { g[cy * gw + cx] = 1; break; } }
    }
  }
  for (const wv of map.walk || []) {
    for (let cy = 0; cy < gh; cy++) for (let cx = 0; cx < gw; cx++)
      if (pointInPoly((cx + 0.5) * CELL, (cy + 0.5) * CELL, wv.poly)) g[cy * gw + cx] = 0;
  }
  for (const o of map.objects) {
    const r = footRect(o); if (!r) continue;
    for (let cy = Math.floor(r.y0 / CELL); cy < Math.ceil(r.y1 / CELL); cy++) for (let cx = Math.floor(r.x0 / CELL); cx < Math.ceil(r.x1 / CELL); cx++)
      if (cx >= 0 && cy >= 0 && cx < gw && cy < gh) g[cy * gw + cx] = 1;
  }
  map.grid = g; map.gw = gw; map.gh = gh;
}
export function solidAt(map, x, y) {
  if (x < 0 || y < 0 || x >= map.w || y >= map.h) return true;
  return map.grid[Math.floor(y / CELL) * map.gw + Math.floor(x / CELL)] === 1;
}
// character body = small box around the feet
export const BODY = { hw: 9, h: 6 };
export function bodyHits(map, x, y) {
  for (const [px, py] of [[x - BODY.hw, y - BODY.h], [x + BODY.hw, y - BODY.h], [x - BODY.hw, y], [x + BODY.hw, y], [x, y - BODY.h], [x, y]])
    if (solidAt(map, px, py)) return true;
  return false;
}

// Draw ground + all sprites/actors sorted by ground line. `actors` = [{y, draw(ctx)}].
export function drawMap(ctx, map, view, actors, opts = {}) {
  const { x: vx, y: vy, w: vw, h: vh } = view;
  ctx.drawImage(map.groundImg, 0, 0, map.w, map.h);
  const items = [];
  map.objects.forEach((o, i) => {
    if (o.x + o.w / 2 < vx - 20 || o.x - o.w / 2 > vx + vw + 20 || o.y < vy - 20 || o.y - o.h > vy + vh + 20) return;
    if (o.z === 'ground') { drawObj(ctx, o, opts, i); return; }
    items.push({ y: o.y, o, i });
  });
  for (const a of actors) items.push(a);
  items.sort((a, b) => a.y - b.y);
  for (const it of items) { if (it.o) drawObj(ctx, it.o, opts, it.i); else it.draw(ctx); }
  if (opts.debug) drawDebug(ctx, map);
}
function drawObj(ctx, o, opts, i) {
  const r = opts.swap && opts.swap(o, i); let img = o.img, sy = 1;
  if (r && r.img) { img = r.img; sy = r.sy ?? 1; } else if (r) img = r;
  const h = o.h * sy;
  ctx.drawImage(img, o.x - o.w / 2, o.y - h, o.w, h);
}
export function drawDebug(ctx, map) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,0,0,0.28)';
  for (let cy = 0; cy < map.gh; cy++) for (let cx = 0; cx < map.gw; cx++) if (map.grid[cy * map.gw + cx]) ctx.fillRect(cx * CELL, cy * CELL, CELL, CELL);
  ctx.strokeStyle = 'yellow'; ctx.lineWidth = 1.5;
  for (const o of map.objects) { ctx.beginPath(); ctx.moveTo(o.x - o.w / 2, o.y); ctx.lineTo(o.x + o.w / 2, o.y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,255,0,0.45)';
  for (const e of map.exits || []) ctx.fillRect(e.x, e.y, e.w, e.h);
  ctx.fillStyle = 'cyan';
  for (const p of interactPoints(map)) { ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, 7); ctx.fill(); }
  ctx.restore();
}
// where the player should stand to use each interactable
export function interactPoints(map) {
  const pts = [];
  for (const o of map.objects) if (o.action) pts.push({ x: o.x + (o.door || 0), y: o.y + (o.front ?? 12), o, label: o.label, action: o.action });
  for (const f of map.fishing || []) pts.push({ x: f.x, y: f.y - 14, fish: f, label: f.label || 'Fishing Spot', action: 'fish' });
  return pts;
}

// BFS over walkable cells (used by tests and NPC wandering sanity)
export function reachable(map, sx, sy) {
  const seen = new Uint8Array(map.gw * map.gh); const q = [];
  const sc = Math.floor(sx / CELL), sr = Math.floor(sy / CELL);
  q.push(sr * map.gw + sc); seen[q[0]] = 1;
  while (q.length) {
    const i = q.pop(); const cx = i % map.gw, cy = (i / map.gw) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= map.gw || ny >= map.gh) continue;
      const j = ny * map.gw + nx; if (seen[j]) continue;
      if (bodyHits(map, (nx + 0.5) * CELL, (ny + 0.5) * CELL)) continue;
      seen[j] = 1; q.push(j);
    }
  }
  return (x, y) => seen[Math.floor(y / CELL) * map.gw + Math.floor(x / CELL)] === 1;
}
