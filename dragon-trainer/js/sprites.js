// Dragon Trainer — illustrated sprite rendering (replaces the old code-drawn art.js).
// All images are preloaded at boot (preloadSprites) so drawing stays synchronous.
import { BASE, loadImage } from './mapcore.js';

export const SPECIES = ['fire', 'water', 'nature', 'storm', 'frost', 'stone', 'cloud', 'moth', 'pixie', 'swamp'];
export const ELEMENTS = SPECIES; // legacy name used around the game
export const STAGES = ['hatchling', 'youngling', 'teen', 'adult', 'elder'];
const REF_H = 420; // tallest stage of each species is normalised to this many source px

const IMG = {}; let META = null; let LEVI = null;
const get = k => IMG[k];

export let spritesReady = false;
export async function preloadSprites() {
  META = await (await fetch(`${BASE}sprites.json`)).json();
  LEVI = await (await fetch(`${BASE}player/levi.json`)).json();
  const jobs = [];
  for (const sp of SPECIES) {
    for (const st of STAGES) jobs.push(loadImage(`${BASE}dragons/${sp}-${st}.webp`).then(i => { IMG[`d:${sp}:${st}`] = i; }));
    jobs.push(loadImage(`${BASE}eggs/${sp}.webp`).then(i => { IMG[`e:${sp}`] = i; }));
  }
  for (const d of ['front', 'side', 'back']) for (let i = 0; i < 4; i++) jobs.push(loadImage(`${BASE}player/levi-${d}-${i}.webp`).then(im => { IMG[`p:${d}${i}`] = im; }));
  for (const a of ['pig', 'sheep', 'chicken']) for (let i = 0; i < 4; i++) jobs.push(loadImage(`${BASE}world/${a}${i}.webp`).then(im => { IMG[`a:${a}${i}`] = im; }));
  jobs.push(loadImage(`${BASE}world/pig_sit.webp`).then(im => { IMG['pigsit'] = im; }));
  for (const n of NPC_IDS) jobs.push(loadImage(`${BASE}world/npc_${n}.webp`).then(im => { IMG[`n:${n}`] = im; }));
  await Promise.all(jobs);
  spritesReady = true;
}
export const NPC_IDS = ['chief', 'gerta', 'knut', 'freya', 'ylva', 'hermit', 'miner', 'tailor', 'sage', 'arena'];

// shiny = hue-shifted copy, built once per sprite with pixel maths (works on every browser)
const shinyCache = new Map();
function shinyOf(img, key) {
  if (shinyCache.has(key)) return shinyCache.get(key);
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height); const p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    let r = p[i] / 255, gg = p[i + 1] / 255, b = p[i + 2] / 255;
    const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b); let h = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn) { const dd = mx - mn; s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn); h = mx === r ? (gg - b) / dd + (gg < b ? 6 : 0) : mx === gg ? (b - r) / dd + 2 : (r - gg) / dd + 4; h /= 6; }
    if (s < 0.18) continue; // keep outlines, whites and greys
    h = (h + 0.42) % 1;
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, pp = 2 * l - q;
    const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? pp + (q - pp) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? pp + (q - pp) * (2 / 3 - t) * 6 : pp; };
    p[i] = f(h + 1 / 3) * 255; p[i + 1] = f(h) * 255; p[i + 2] = f(h - 1 / 3) * 255;
  }
  g.putImageData(d, 0, 0); shinyCache.set(key, c); return c;
}

function shadow(ctx, x, y, rx, ry, a = 0.25) { ctx.fillStyle = `rgba(40,28,12,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }

export function dragonSize(species, stage, scale = 1) {
  const img = get(`d:${species}:${stage}`) || get(`d:fire:${stage}`);
  if (!img || !img.naturalHeight) return { w: 80 * scale, h: 80 * scale }; // not loaded yet
  const h = img.naturalHeight / REF_H * 100 * scale;
  return { w: h * img.naturalWidth / img.naturalHeight, h };
}
export function dragonHeight(stage) { return { hatchling: 57, youngling: 78, teen: 92, adult: 100, elder: 100 }[stage] || 80; }

// Animated illustrated dragon. (x,y) = ground point under its feet.
export function drawDragon(ctx, x, y, o = {}) {
  const sp = SPECIES.includes(o.element) ? o.element : 'fire';
  const st = STAGES.includes(o.stage) ? o.stage : 'hatchling';
  let img = get(`d:${sp}:${st}`); if (!img) return;
  if (o.shiny) img = shinyOf(img, `${sp}:${st}`);
  const t = o.t || 0, s = o.scale || 1, face = o.facing === -1 ? -1 : 1;
  const { w, h } = dragonSize(sp, st, s);
  const floaty = sp === 'cloud' || sp === 'pixie' || sp === 'moth';
  let dx = 0, dy = 0, sx = 1, sy = 1, rot = 0, alpha = 1;
  const pose = o.pose || 'idle';
  if (pose === 'idle') { sy = 1 + Math.sin(t * 2.6) * 0.025; sx = 1 - Math.sin(t * 2.6) * 0.012; rot = Math.sin(t * 1.3) * 0.02; }
  if (pose === 'walk') { const k = Math.abs(Math.sin(t * 9)); dy = -k * h * 0.1; sy = 0.92 + k * 0.1; sx = 1.06 - k * 0.07; rot = Math.sin(t * 9) * 0.06; }
  if (pose === 'happy') { const k = Math.abs(Math.sin(t * 7)); dy = -k * h * 0.18; sy = 0.9 + k * 0.14; sx = 1.08 - k * 0.1; rot = Math.sin(t * 7) * 0.08; }
  if (pose === 'eat') { const k = (Math.sin(t * 14) + 1) / 2; sy = 0.93 + k * 0.08; sx = 1.05 - k * 0.05; }
  if (pose === 'attack') { dx = Math.sin(Math.min(1, (t % 1)) * Math.PI) * 0; sx = 1.08; sy = 0.95; rot = 0.12; }
  if (pose === 'hurt') { dx = Math.sin(t * 60) * 3 * s; rot = -0.1; }
  if (pose === 'sleep') { sy = 0.88 + Math.sin(t * 1.6) * 0.03; sx = 1.08; rot = 0; alpha = 1; }
  if (pose === 'fly' || floaty) { dy -= (pose === 'fly' ? h * 0.25 : h * 0.06) + Math.sin(t * 3) * h * 0.04; }
  if (o.shadow !== false) shadow(ctx, x, y, w * 0.32 * (1 + dy / h * 0.4), Math.max(2, w * 0.08));
  ctx.save();
  ctx.translate(x + dx * face, y + dy);
  ctx.rotate(rot * face);
  ctx.scale(face * sx, sy);
  if (alpha !== 1) ctx.globalAlpha = alpha;
  if (o.mood === 'sick') ctx.filter = 'saturate(0.6) hue-rotate(40deg)';
  ctx.drawImage(img, -w / 2, -h, w, h);
  ctx.filter = 'none';
  if (pose === 'sleep') { ctx.fillStyle = 'rgba(20,20,60,0.25)'; ctx.globalCompositeOperation = 'source-atop'; ctx.fillRect(-w / 2, -h, w, h); }
  ctx.restore();
  if (o.mood === 'sad' && pose !== 'sleep') { ctx.font = `${Math.max(10, h * 0.16)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.fillText('💧', x + w * 0.3 * face, y - h * 0.85 + Math.sin(t * 3) * 2); }
  if (o.shiny && Math.sin(t * 3) > 0.6) { ctx.fillStyle = 'rgba(255,255,220,0.9)'; ctx.font = `${Math.max(10, h * 0.14)}px sans-serif`; ctx.fillText('✦', x - w * 0.35, y - h * 0.7); }
}

export function drawEgg(ctx, x, y, o = {}) {
  const sp = SPECIES.includes(o.element) ? o.element : 'fire';
  let img = get(`e:${sp}`); if (!img) return;
  if (o.shiny) img = shinyOf(img, `egg:${sp}`);
  const s = o.scale || 1, t = o.t || 0;
  const h = 46 * s, w = h * img.naturalWidth / img.naturalHeight;
  const wob = (o.wobble || 0) * Math.sin(t * 9) * 0.12;
  shadow(ctx, x, y, w * 0.42, Math.max(2, h * 0.08));
  if (o.glow) { const g = ctx.createRadialGradient(x, y - h / 2, 2, x, y - h / 2, h); g.addColorStop(0, 'rgba(255,200,90,0.45)'); g.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - h / 2, h, 0, 7); ctx.fill(); }
  ctx.save(); ctx.translate(x, y); ctx.rotate(wob); ctx.drawImage(img, -w / 2, -h, w, h);
  // cracks
  const p = o.progress || 0;
  if (p > 0.5) {
    const k = Math.min(1, (p - 0.5) / 0.5);
    ctx.strokeStyle = p > 0.88 ? '#fff6c0' : '#3a2216'; ctx.lineWidth = Math.max(1.5, 2.2 * s); ctx.lineJoin = 'round';
    const zz = [[-0.32, -0.55], [-0.18, -0.48], [-0.06, -0.6], [0.06, -0.5], [0.18, -0.62], [0.32, -0.52]];
    const n = Math.max(2, Math.round(zz.length * k));
    ctx.beginPath(); zz.slice(0, n).forEach(([cx, cy], i) => i ? ctx.lineTo(cx * w, cy * h) : ctx.moveTo(cx * w, cy * h)); ctx.stroke();
    if (k > 0.6) { ctx.beginPath(); ctx.moveTo(-0.06 * w, -0.6 * h); ctx.lineTo(-0.1 * w, -0.75 * h); ctx.lineTo(-0.02 * w, -0.82 * h); ctx.stroke(); }
  }
  ctx.restore();
}

// Levi: real hand-drawn walk frames. dir: down/up/left/right
export function drawPlayer(ctx, x, y, look, o = {}) {
  const dir = o.dir || 'down';
  const view = dir === 'up' ? 'back' : dir === 'down' ? 'front' : 'side';
  const t = o.t || 0;
  const i = o.walking ? (o.frame ?? Math.floor(t * 8)) % 4 : 0;
  const key = view + i, img = get('p:' + key), m = LEVI && LEVI[key];
  if (!img || !m) return;
  const s = (o.scale || 1) * 0.15;
  const breathe = o.walking ? 1 : 1 + Math.sin(t * 2.4) * 0.015;
  shadow(ctx, x, y, 15 * (o.scale || 1), 5 * (o.scale || 1), 0.3);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (dir === 'left' ? -1 : 1), s * breathe);
  ctx.drawImage(img, -m.ax, -m.ay); ctx.restore();
}
export function playerHeight(scale = 1) { return 300 * 0.15 * scale; }

// Villagers (single illustrated pose, gentle sway + step bob when walking)
export function drawNPC(ctx, id, x, y, o = {}) {
  const img = get('n:' + id); if (!img) return;
  const s = o.scale || 1, t = o.t || 0;
  const h = 46 * s, w = h * img.naturalWidth / img.naturalHeight;
  const bob = o.walking ? Math.abs(Math.sin(t * 8)) * 2.5 * s : 0;
  const sway = o.walking ? Math.sin(t * 8) * 0.04 : Math.sin(t * 1.7) * 0.015;
  shadow(ctx, x, y, w * 0.32, 4 * s, 0.28);
  ctx.save(); ctx.translate(x, y - bob); ctx.rotate(sway); ctx.scale(o.facing === -1 ? -1 : 1, o.walking ? 1 : 1 + Math.sin(t * 2.2) * 0.012);
  ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
}

function drawAnimal(kind, hgt) {
  return (ctx, x, y, o = {}) => {
    const i = o.walking ? Math.floor((o.t || 0) * 7) % 4 : 0;
    const img = get(`a:${kind}${i}`); if (!img) return;
    const s = o.scale || 1, h = hgt * s, w = h * img.naturalWidth / img.naturalHeight;
    const idle = o.walking ? 0 : Math.sin((o.t || 0) * 2) * 0.02;
    shadow(ctx, x, y, w * 0.36, 3.5 * s, 0.25);
    ctx.save(); ctx.translate(x, y); ctx.scale(o.facing === -1 ? -1 : 1, 1 + idle);
    if (o.sitting) ctx.scale(1.05, 0.85);
    ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
  };
}
export const drawPig = drawAnimal('pig', 26);
export const drawSheep = drawAnimal('sheep', 26);
export const drawChicken = drawAnimal('chicken', 17);

// Legacy customisation options (kept so old saves load; the illustrated wardrobe replaces these)
export const LOOK_OPTIONS = { skin: ['#f5d0b0'], hairStyle: ['short'], hairColor: ['#2b2420'], outfit: ['tunic'], outfitColor: ['#3b5fb0'], hat: ['none'] };

// Truffles in her egg-warming pose: huge, round, sitting facing forward. (x,y) = bottom centre.
export function drawPigSit(ctx, x, y, o = {}) {
  const img = get('pigsit'); if (!img) return;
  const h = o.h || 60, w = h * img.naturalWidth / img.naturalHeight, t = o.t || 0;
  const squish = 1 + Math.sin(t * 2.2) * 0.03;
  ctx.save(); ctx.translate(x, y); ctx.scale(1 / squish, squish); ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore();
}

// Tinted copies of world sprites for the "changed today" states (burnt, frozen, pranked...).
const TINTS = { burnt: [40, 30, 25, 0.72], smashed: [90, 65, 40, 0.45], frozen: [170, 225, 255, 0.5], pranked: [255, 120, 190, 0.45], muddy: [100, 72, 40, 0.6], grown: [90, 200, 90, 0.3], zapped: [255, 240, 120, 0.35], glowing: [200, 185, 255, 0.4], doused: [40, 70, 110, 0.35], blown: [210, 190, 140, 0.2] };
const tintCache = new Map();
export function tinted(img, kind) {
  const key = img.src + '|' + kind; if (tintCache.has(key)) return tintCache.get(key);
  const t = TINTS[kind] || [0, 0, 0, 0];
  const c = document.createElement('canvas'); c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; p[i] += (t[0] - p[i]) * t[3]; p[i + 1] += (t[1] - p[i + 1]) * t[3]; p[i + 2] += (t[2] - p[i + 2]) * t[3]; }
  g.putImageData(d, 0, 0); tintCache.set(key, c); return c;
}
