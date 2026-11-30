// Dragon Trainer — overworld scene on layered painted maps.
import { MAPS } from './maps.js';
import { loadMap, drawMap, bodyHits, interactPoints, worldSprite, peekImage, BASE } from './mapcore.js';
import { drawDragon, drawPlayer, drawPig, drawSheep, drawChicken, drawNPC } from './sprites.js';
import { S, now, hatched, stage, mood, isUnlocked, questProgress, addBond, dateKey, saveSoon } from './state.js';
import { UNLOCKS } from './data.js';
import { canPoke, pokeLabel, worldState, objKey } from './interact.js';
import { tinted } from './sprites.js';
import { input, readInput } from './input.js';

export { MAPS };
export const resolveLook = l => l; // kept for older callers
const DRAGON_SCALE = 0.42;
const rand = (a, b) => a + Math.random() * (b - a);
const unlockText = (label, uid) => { const u = UNLOCKS.find(u => u.id === uid); return `🔒 ${label} opens when your dragon is ${u.day} year${u.day > 1 ? 's' : ''} old${hatched() ? '' : ' (hatch your egg first!)'}.`; };

export class World {
  constructor(game) {
    this.game = game; this.map = null; this.time = 0;
    this.player = { x: 0, y: 0, dir: 'down', walking: false, dist: 0 };
    this.dragon = { x: 0, y: 0, facing: 1, walking: false, hop: 0 };
    this.trail = []; this.cam = { x: 0, y: 0 }; this.particles = []; this.prompt = null; this.snow = []; this.lockCd = 0; this.stepAcc = 0;
    this.maps = {};
  }
  async preload() {
    for (const id of Object.keys(MAPS)) this.maps[id] = await loadMap(id);
    this.bushEmpty = await worldSprite('bush'); this.rockEmpty = await worldSprite('rocks');
  }
  enter(mapId, tx, ty) {
    this.map = this.maps[mapId];
    this.player.x = tx ?? this.map.spawn.x; this.player.y = ty ?? this.map.spawn.y; this.player.dir = 'down';
    this.dragon.x = this.player.x - 24; this.dragon.y = this.player.y + 2; this.trail = [];
    this.npcs = (this.map.npcs || []).map(n => ({ ...n, hx: n.x, hy: n.y, tx: n.x, ty: n.y, wait: rand(0, 3), facing: 1, walking: false }));
    this.animals = (this.map.animals || []).map(a => ({ ...a, hx: a.x, hy: a.y, tx: a.x, ty: a.y, wait: rand(0, 3), facing: 1, walking: false }));
    this.snapCamera();
    S.player.map = mapId; S.player.x = this.player.x; S.player.y = this.player.y; saveSoon();
  }
  resize() { this.snapCamera(); }
  hit(x, y) { return bodyHits(this.map, x, y); }
  lockedExitAt(x, y) {
    for (const e of this.map.exits) if (e.unlock && !isUnlocked(e.unlock) && x >= e.x - 12 && x <= e.x + e.w + 12 && y >= e.y - 12 && y <= e.y + e.h + 12) return e;
    return null;
  }

  // ---------------------------------------------------------------- forage helpers
  forageState() { const f = S.forage, k = dateKey(); if (f.glintDate !== k) { f.glintDate = k; f.glintsFound = []; } return f; }
  mushrooms() {
    const spots = this.map.mushroomSpots; if (!spots) return [];
    const f = this.forageState(); let s = 0; for (const ch of dateKey()) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
    return spots.filter((_, i) => ((s >> i) & 1)).slice(0, 4).map(([x, y]) => ({ id: `m${x}-${y}`, x, y })).filter(m => !f.glintsFound.includes(m.id));
  }
  glints() {
    const f = this.forageState(); let s = 7; for (const ch of dateKey() + this.map.id) s = (s * 33 + ch.charCodeAt(0)) >>> 0;
    const out = []; let tries = 0;
    while (out.length < 2 && tries++ < 400) {
      s = (s * 1664525 + 1013904223) >>> 0; const x = 40 + s % (this.map.w - 80); s = (s * 1664525 + 1013904223) >>> 0; const y = 60 + s % (this.map.h - 120);
      if (!this.hit(x, y) && !this.hit(x, y + 10)) out.push({ id: `g${this.map.id}${x}-${y}`, x, y });
    }
    return out.filter(m => !f.glintsFound.includes(m.id));
  }

  snapCamera() { this.updateCamera(1); }
  updateCamera(lerp) {
    const g = this.game, vw = g.vw / g.zoom, vh = g.vh / g.zoom, m = this.map;
    let tx = this.player.x - vw / 2, ty = this.player.y - 24 - vh / 2;
    tx = m.w <= vw ? (m.w - vw) / 2 : Math.max(0, Math.min(m.w - vw, tx));
    ty = m.h <= vh ? (m.h - vh) / 2 : Math.max(0, Math.min(m.h - vh, ty));
    this.cam.x += (tx - this.cam.x) * lerp; this.cam.y += (ty - this.cam.y) * lerp; this.vw = vw; this.vh = vh;
  }

  // ---------------------------------------------------------------- update
  update(dt) {
    this.time += dt;
    const aPressed = readInput();
    const p = this.player, speed = 78;
    const mx = input.dx * speed * dt, my = input.dy * speed * dt;
    p.walking = !!(input.dx || input.dy);
    if (p.walking) {
      if (Math.abs(input.dx) > Math.abs(input.dy) * 0.9) p.dir = input.dx > 0 ? 'right' : 'left'; else p.dir = input.dy > 0 ? 'down' : 'up';
      const ox = p.x, oy = p.y;
      const hx = this.hit(p.x + mx, p.y); if (!hx) p.x += mx;
      const hy = this.hit(p.x, p.y + my); if (!hy) p.y += my;
      // slide around corners: if fully blocked, try nudging sideways
      if (hx && hy === false && !my) { for (const n of [3, -3]) if (!this.hit(p.x + mx, p.y + n)) { p.y += n * 0.5; break; } }
      if (hy && !mx) { for (const n of [3, -3]) if (!this.hit(p.x + n, p.y + my)) { p.x += n * 0.5; break; } }
      const locked = this.lockedExitAt(p.x + mx * 4, p.y + my * 4);
      if (locked && this.lockCd <= 0) { this.game.toast(unlockText(locked.label, locked.unlock)); this.lockCd = 3; }
      // walking up into a door enters it
      if (p.dir === 'up' && hy) {
        const d = this.map.objects.find(o => o.door !== undefined && Math.abs(p.x - (o.x + o.door)) < 16 && p.y - o.y < 14 && p.y - o.y > -4);
        if (d && !(this.doorCd > 0)) { this.doorCd = 1.5; this.activate({ type: 'obj', o: d }); }
      }
      const moved = Math.hypot(p.x - ox, p.y - oy);
      p.dist += moved;
      if (moved > 0) {
        this.trail.push({ x: p.x, y: p.y }); if (this.trail.length > 80) this.trail.shift();
        if (hatched()) {
          this.stepAcc += moved;
          if (this.stepAcc >= 16) {
            const steps = Math.floor(this.stepAcc / 16); this.stepAcc -= steps * 16;
            S.dragon.record.steps += steps; questProgress('walk', steps);
            S.dragon.needs.fun = Math.min(100, S.dragon.needs.fun + steps * 0.04);
            S.dragon.needs.energy = Math.max(0, S.dragon.needs.energy - steps * 0.01);
            if (S.dragon.record.steps % 150 < steps) addBond(1);
          }
        }
      }
      for (const e of this.map.exits) if ((!e.unlock || isUnlocked(e.unlock)) && p.x >= e.x && p.x <= e.x + e.w && p.y >= e.y && p.y <= e.y + e.h) { this.game.travel(e.to, e.tx, e.ty); return; }
    }
    this.lockCd -= dt; this.doorCd = (this.doorCd || 0) - dt;
    if (hatched()) this.updateDragon(dt);
    this.updateWanderers(this.npcs, dt, 32);
    this.updateWanderers(this.animals, dt, 20);
    this.updateCamera(Math.min(1, dt * 8));
    for (const q of this.particles) { q.x += q.vx * dt; q.y += q.vy * dt; if (q.g) q.vy += q.g * dt; q.life -= dt; }
    this.particles = this.particles.filter(q => q.life > 0);
    this.prompt = this.findInteractable();
    if (aPressed && this.prompt) this.activate(this.prompt);
    S.player.x = p.x; S.player.y = p.y;
  }
  updateDragon(dt) {
    const d = this.dragon, p = this.player;
    const target = this.trail.length > 18 ? this.trail[this.trail.length - 18] : { x: p.x - 24, y: p.y + 2 };
    const dx = target.x - d.x, dy = target.y - d.y, dist = Math.hypot(dx, dy);
    if (dist > 3) { const sp = Math.min(dist * 6, 120); d.x += dx / dist * sp * dt; d.y += dy / dist * sp * dt; if (Math.abs(dx) > 1.5) d.facing = dx > 0 ? 1 : -1; d.walking = true; }
    else { d.walking = false; if (Math.abs(p.x - d.x) > 6) d.facing = p.x > d.x ? 1 : -1; }
    if (dist > 200) { d.x = p.x - 24; d.y = p.y; }
    if (d.hop > 0) d.hop -= dt;
  }
  updateWanderers(list, dt, speed) {
    for (const n of list) {
      if (n.talking > 0) { n.talking -= dt; n.walking = false; continue; }
      const dx = n.tx - n.x, dy = n.ty - n.y, dist = Math.hypot(dx, dy);
      if (dist < 2) {
        n.walking = false; n.wait -= dt;
        if (n.wait <= 0) {
          n.wait = rand(2, 6);
          let tx, ty;
          if (n.pen) { tx = rand(n.pen[0], n.pen[2]); ty = rand(n.pen[1], n.pen[3]); }
          else { const r = n.wander ?? n.range ?? 40; tx = n.hx + rand(-r, r); ty = n.hy + rand(-r, r); }
          if (!this.hit(tx, ty)) { n.tx = tx; n.ty = ty; }
        }
      } else {
        const sp = speed * dt, nx = n.x + dx / dist * sp, ny = n.y + dy / dist * sp;
        if (!n.pen && this.hit(nx, ny)) { n.tx = n.x; n.ty = n.y; continue; }
        n.x = nx; n.y = ny; n.walking = true; if (Math.abs(dx) > 1) n.facing = dx > 0 ? 1 : -1;
      }
    }
  }

  findInteractable() {
    const p = this.player;
    const fx = p.x + (p.dir === 'left' ? -14 : p.dir === 'right' ? 14 : 0), fy = p.y + (p.dir === 'up' ? -14 : p.dir === 'down' ? 10 : 0);
    let best = null, bd = 34;
    const consider = (x, y, item, r = 34) => { const d = Math.hypot(x - fx, y - fy); if (d < Math.min(bd, r)) { bd = d; best = item; } };
    for (const pt of interactPoints(this.map)) consider(pt.x, pt.y, { type: pt.o ? 'obj' : 'fish', o: pt.o || pt.fish, label: pt.label, x: pt.x, y: pt.y - 54 }, pt.fish ? 40 : 34);
    for (const n of this.npcs) consider(n.x, n.y, { type: 'npc', n, label: n.name, x: n.x, y: n.y - 60 });
    for (const a of this.animals) if (a.action) {
      // pen animals can be called from anywhere along the fence
      const near = a.pen ? { x: Math.max(a.pen[0], Math.min(a.pen[2], fx)), y: Math.max(a.pen[1], Math.min(a.pen[3], fy)) } : a;
      consider(near.x, near.y, { type: 'obj', o: a, label: a.id === 'truffles' && S.dragon && !hatched() ? 'Ask Truffles to sit on egg!' : a.label, x: a.x, y: a.y - 40 }, a.pen ? 46 : 34);
    }
    if (!best) for (const o of this.map.objects) if (canPoke(o)) consider(o.x, o.y + 10, { type: 'poke', o, label: pokeLabel(o), x: o.x, y: o.y - Math.min(o.h, 70) - 6 }, 24);
    for (const m of this.mushrooms()) consider(m.x, m.y, { type: 'pickup', m, kind: 'mushroom', label: 'Mushroom', x: m.x, y: m.y - 26 }, 28);
    for (const m of this.glints()) consider(m.x, m.y, { type: 'pickup', m, kind: 'glint', label: 'Sparkle!', x: m.x, y: m.y - 26 }, 28);
    if (hatched() && !p.walking && !best) consider(this.dragon.x, this.dragon.y - 8, { type: 'dragon', label: 'Pet ' + S.dragon.name, x: this.dragon.x, y: this.dragon.y - 50 }, 16);
    return best;
  }
  // touch: tap the prompt bubble (or the thing itself) to use it
  tapAt(sx, sy) {
    const g = this.game, wx = this.cam.x + sx / g.zoom, wy = this.cam.y + sy / g.zoom;
    const pr = this.prompt;
    if (pr && Math.abs(wx - pr.x) < 70 && Math.abs(wy - pr.y) < 22) { this.activate(pr); return true; }
    if (pr && Math.hypot(wx - pr.x, wy - (pr.y + 40)) < 40) { this.activate(pr); return true; }
    if (hatched() && Math.hypot(wx - this.dragon.x, wy - (this.dragon.y - 18)) < 24) { this.activate({ type: 'dragon' }); return true; }
    return false;
  }
  activate(it) {
    if (it.type === 'obj' || it.type === 'fish') {
      const o = it.type === 'fish' ? { action: 'fish', label: it.label } : it.o;
      if (o.unlock && !isUnlocked(o.unlock)) { this.game.toast(unlockText(o.label, o.unlock)); return; }
      this.game.action(o.action, o);
    } else if (it.type === 'npc') {
      const n = it.n; n.talking = 3; n.facing = this.player.x > n.x ? 1 : -1;
      n.lineIdx = ((n.lineIdx ?? -1) + 1) % n.lines.length;
      this.game.talk(n);
    } else if (it.type === 'poke') { this.dragon.hop = 0.4; this.game.action('poke', it.o); }
    else if (it.type === 'pickup') { this.forageState().glintsFound.push(it.m.id); this.game.pickup(it.kind, it.m); }
    else if (it.type === 'dragon') { this.dragon.hop = 0.7; this.game.petDragon(); this.hearts(this.dragon.x, this.dragon.y - 40); }
  }

  hearts(x, y, n = 5, glyph = '❤️') { for (let i = 0; i < n; i++) this.particles.push({ x: x + rand(-12, 12), y, vx: rand(-15, 15), vy: rand(-60, -30), life: 1.2, glyph, size: rand(10, 15) }); }
  sparkle(x, y, n = 10, color = '#ffe066') { for (let i = 0; i < n; i++) { const a = rand(0, 6.28), s = rand(30, 90); this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: rand(0.5, 0.9), color, size: rand(1.5, 3.5), g: 120 }); } }
  floatText(x, y, text, color = '#ffd34d') { this.particles.push({ x, y, vx: 0, vy: -35, life: 1.4, text, color, size: 13 }); }

  // ---------------------------------------------------------------- draw
  draw(ctx) {
    const g = this.game, z = g.zoom * g.dpr, cam = this.cam, t = now(), time = this.time;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#2a3a22'; ctx.fillRect(0, 0, g.canvas.width, g.canvas.height);
    const shk = this.shake > 0 ? (this.shake -= 1 / 60, rand(-3, 3)) : 0;
    ctx.setTransform(z, 0, 0, z, -Math.round((cam.x + shk) * z), -Math.round(cam.y * z));
    ctx.imageSmoothingQuality = 'high';
    const f = this.forageState(), today = dateKey();
    const actors = [];
    const p = this.player;
    actors.push({ y: p.y, draw: c => drawPlayer(c, p.x, p.y, S.player.look, { dir: p.dir, walking: p.walking, frame: Math.floor(p.dist / 10), t: time }) });
    if (hatched()) {
      const d = this.dragon, dr = S.dragon;
      let pose = d.walking ? 'walk' : 'idle'; if (d.hop > 0) pose = 'happy';
      actors.push({ y: d.y, draw: c => drawDragon(c, d.x, d.y, { element: dr.element, stage: stage().id, shiny: dr.shiny, facing: d.facing, pose, mood: mood(), t: time, scale: DRAGON_SCALE }) });
    }
    for (const n of this.npcs) actors.push({ y: n.y, draw: c => drawNPC(c, n.id, n.x, n.y, { facing: n.facing, walking: n.walking, t: time + n.hx }) });
    for (const a of this.animals) {
      if (a.id === 'truffles' && S.dragon && !hatched() && S.dragon.egg.pigUntil > t) continue;
      const fn = a.kind === 'pig' ? drawPig : a.kind === 'sheep' ? drawSheep : drawChicken;
      actors.push({ y: a.y, draw: c => fn(c, a.x, a.y, { facing: a.facing, walking: a.walking, t: time + a.hx * 0.01 }) });
    }
    for (const m of this.mushrooms()) actors.push({ y: m.y, draw: c => this.drawMushroom(c, m.x, m.y) });
    for (const m of this.glints()) actors.push({ y: m.y - 0.5, draw: c => this.drawGlint(c, m.x, m.y, time) });
    const mapId = this.map.id;
    const swap = (o, i) => {
      if (o.s === 'berrybush' && (f.bushes[o.id] || 0) > t) return this.bushEmpty;
      if (o.s.startsWith('gemrock') && f.rocks[o.id] === today) return this.rockEmpty;
      const k = worldState(objKey(mapId, o, i));
      if (!k || k === 'lit') return null;
      if (k === 'rubble') return this.rockEmpty;
      return { img: tinted(o.img, k), sy: k === 'smashed' ? 0.45 : k === 'blown' ? 0.35 : 1 };
    };
    drawMap(ctx, this.map, { x: cam.x, y: cam.y, w: this.vw, h: this.vh }, actors, { swap, debug: this.game.debug });
    this.drawMarkers(ctx, time, t);
    // see-through silhouette when Levi is hidden behind something tall
    const hidden = this.map.objects.some(o => o.z !== 'ground' && o.foot && o.y > p.y && o.y - o.h < p.y - 30 && Math.abs(o.x - p.x) < o.w / 2 - 6);
    if (hidden) { ctx.save(); ctx.globalAlpha = 0.45; drawPlayer(ctx, p.x, p.y, S.player.look, { dir: p.dir, walking: p.walking, frame: Math.floor(p.dist / 10), t: time }); ctx.restore(); }
    this.drawFishSpots(ctx, time);
    for (const q of this.particles) {
      ctx.globalAlpha = Math.min(1, q.life * 2);
      if (q.glyph) { ctx.font = `${q.size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.fillText(q.glyph, q.x, q.y); }
      else if (q.text) { ctx.font = `700 ${q.size}px Fredoka, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(40,20,0,0.8)'; ctx.strokeText(q.text, q.x, q.y); ctx.fillStyle = q.color; ctx.fillText(q.text, q.x, q.y); }
      else { ctx.fillStyle = q.color; ctx.beginPath(); ctx.arc(q.x, q.y, q.size, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    if (this.map.wildDragons) this.drawWildDragons(ctx, time);
    this.drawLighting(ctx, t, time);
    if (this.prompt) this.drawPrompt(ctx, this.prompt, time);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.drawWeather(ctx, t, time);
  }
  drawMarkers(ctx, time, t) {
    const bob = Math.sin(time * 5) * 3;
    const mark = (x, y, txt = '!') => {
      ctx.fillStyle = '#ffd34d'; ctx.strokeStyle = '#6b4528'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y + bob, 9, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6b4528'; ctx.font = '800 13px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y + bob + 1); ctx.textBaseline = 'alphabetic';
    };
    for (const n of this.npcs) if (this.game.questTarget && this.game.questTarget(n.id)) mark(n.x, n.y - 60);
    const e = S.dragon && !hatched() && S.dragon.egg;
    if (e && e.pigUntil <= t && (e.pigReadyAt <= t)) for (const a of this.animals) if (a.id === 'truffles') { mark(a.x, a.y - 40); if (!this.prompt) { ctx.font = '700 9px Fredoka'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#4a2f1a'; ctx.lineWidth = 3; ctx.textAlign = 'center'; ctx.strokeText('Egg helper!', a.x, a.y - 54 + bob); ctx.fillText('Egg helper!', a.x, a.y - 54 + bob); } }
  }
  dragonFx(o, fx) {
    const x = o.x, y = o.y - Math.min(o.h, 60) * 0.5;
    const d = this.dragon; d.facing = x > d.x ? 1 : -1; d.hop = 0.6;
    const C = { fire: ['#ff6b2d', '#ffb02e', '#ffe066'], splash: ['#5ad1ff', '#bfefff', '#ffffff'], leaf: ['#5cc85a', '#9be06f', '#ff8fb1'], zap: ['#fff59d', '#ffe066', '#a77bff'], ice: ['#bfefff', '#ffffff', '#8fd8ff'], smash: ['#8a6a4a', '#b9a58a', '#5e4c3c'], wind: ['#ffffff', '#e8f6ff', '#d9b77c'], glow: ['#fffbe0', '#b9a4ff', '#ffe9a8'], sparkle: ['#ff8fb1', '#ffd34d', '#b57be0'], mud: ['#6b4a2a', '#8a6a3a', '#4a3a1a'] }[fx];
    if (fx === 'bonk') { for (let i = 0; i < 5; i++) this.particles.push({ x: d.x + rand(-10, 10), y: d.y - 36, vx: rand(-30, 30), vy: rand(-50, -20), life: 1.2, glyph: '💫', size: 11 }); return; }
    if (!C) return;
    for (let i = 0; i < 40; i++) { const a = rand(0, 6.28), sp = rand(30, 140); this.particles.push({ x: x + rand(-10, 10), y: y + rand(-10, 10), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: rand(0.6, 1.4), color: C[i % 3], size: rand(1.5, 4), g: fx === 'smash' || fx === 'mud' ? 260 : -20 }); }
    if (fx === 'fire' || fx === 'smash') for (let i = 0; i < 8; i++) this.particles.push({ x: x + rand(-14, 14), y: y - 10, vx: rand(-8, 8), vy: rand(-40, -20), life: rand(1.5, 2.5), color: 'rgba(90,80,70,0.5)', size: rand(4, 8) });
    if (fx === 'smash') this.shake = 0.35;
  }
  burpFx(emo, hurt) {
    const d = this.dragon, p = this.player;
    for (let i = 0; i < 6; i++) this.particles.push({ x: d.x + d.facing * 10, y: d.y - 24, vx: (p.x - d.x) * rand(1.2, 2) + rand(-20, 20), vy: rand(-50, -10), life: 1, glyph: emo, size: rand(9, 14) });
    if (hurt) for (let i = 0; i < 10; i++) this.particles.push({ x: p.x + rand(-8, 8), y: p.y - 30, vx: rand(-10, 10), vy: rand(-40, -15), life: rand(1, 2), color: 'rgba(70,60,50,0.55)', size: rand(3, 6) });
  }
  drawFishSpots(ctx, time) {
    for (const f of this.map.fishing || []) {
      for (let k = 0; k < 2; k++) { const ph = (time * 0.8 + k * 0.5) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - ph)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(f.x, f.y + 8, 5 + ph * 13, 2 + ph * 5, 0, 0, 7); ctx.stroke(); }
    }
  }
  drawMushroom(ctx, x, y) { const img = peekImage(`${BASE}world/mushrooms.webp`); if (!this.mushImg) worldSprite('mushrooms').then(i => this.mushImg = i); const im = this.mushImg; if (!im) return; const w = 20, h = w * im.height / im.width; ctx.drawImage(im, x - w / 2, y - h, w, h); }
  drawGlint(ctx, x, y, time) {
    const a = (Math.sin(time * 4 + x) + 1) / 2;
    ctx.save(); ctx.translate(x, y - 6); ctx.rotate(time);
    ctx.fillStyle = `rgba(255,248,180,${0.5 + a * 0.5})`;
    ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 2 : 6 + a * 3; const ang = i / 8 * Math.PI * 2; ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r); } ctx.fill(); ctx.restore();
  }
  drawWildDragons(ctx, time) {
    const els = ['storm', 'cloud', 'fire'];
    for (let i = 0; i < 3; i++) {
      const per = 16 + i * 5, ph = ((time + i * 6) % per) / per;
      const x = -100 + ph * (this.map.w + 200), y = 140 + i * 250 + Math.sin(time * 1.3 + i) * 30;
      drawDragon(ctx, x, y, { element: els[i], stage: 'adult', facing: 1, pose: 'fly', t: time + i, scale: 0.3, shadow: false });
    }
  }
  drawPrompt(ctx, p, time) {
    const y = p.y + Math.sin(time * 4) * 2;
    ctx.font = '600 11px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(p.label).width + 30;
    ctx.fillStyle = 'rgba(255,250,235,0.96)'; ctx.strokeStyle = '#6b4528'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(p.x - w / 2, y - 11, w, 22, 11); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x - 5, y + 11); ctx.lineTo(p.x, y + 17); ctx.lineTo(p.x + 5, y + 11); ctx.fill();
    ctx.fillStyle = '#e8743b'; ctx.beginPath(); ctx.arc(p.x - w / 2 + 11, y, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '700 9px Fredoka, sans-serif'; ctx.fillText('A', p.x - w / 2 + 11, y + 0.5);
    ctx.fillStyle = '#4a2f1a'; ctx.font = '600 11px Fredoka, sans-serif'; ctx.fillText(p.label, p.x + 7, y + 0.5);
    ctx.textBaseline = 'alphabetic';
  }
  darkness(t) {
    const d = new Date(t); const h = d.getHours() + d.getMinutes() / 60;
    if (h >= 7.5 && h < 18) return 0; if (h >= 18 && h < 21) return (h - 18) / 3 * 0.55; if (h >= 21 || h < 5) return 0.55; return (1 - (h - 5) / 2.5) * 0.55;
  }
  drawLighting(ctx, t, time) {
    const dk = this.darkness(t); const cam = this.cam;
    if (dk <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgb(${Math.round(255 - 200 * dk)},${Math.round(255 - 170 * dk)},${Math.round(255 - 60 * dk)})`;
    ctx.fillRect(cam.x - 2, cam.y - 2, this.vw + 4, this.vh + 4);
    ctx.globalCompositeOperation = 'lighter';
    const light = (x, y, r, col, a) => { const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
    const k = dk / 0.55;
    for (const o of this.map.objects) {
      if (o.s === 'lamppost') light(o.x + o.w * 0.2, o.y - o.h * 0.55, 70, '255,170,70', 0.55 * k);
      if (o.s === 'brazier') light(o.x, o.y - o.h * 0.9, 60 + Math.sin(time * 9 + o.x) * 3, '255,150,50', 0.6 * k);
      if (o.door !== undefined) light(o.x, o.y - o.h * 0.3, o.w * 0.5, '255,180,90', 0.3 * k);
      if (worldState(objKey(this.map.id, o, this.map.objects.indexOf(o))) === 'glowing') light(o.x, o.y - o.h * 0.5, 60, '190,170,255', 0.6 * k);
    }
    light(this.player.x, this.player.y - 20, 60, '255,220,160', 0.25 * k);
    if (this.map.fireflies) for (let i = 0; i < 26; i++) {
      const fx = (i * 197 + Math.sin(time * 0.4 + i) * 60) % this.map.w, fy = (i * 131 + Math.cos(time * 0.5 + i * 2) * 40) % this.map.h;
      light(fx, fy, 10, '200,255,120', 0.8 * ((Math.sin(time * 3 + i) + 1) / 2) * k);
    }
    ctx.restore();
  }
  drawWeather(ctx, t) {
    const m = new Date(t).getMonth(); const winter = m === 11 || m <= 1, autumn = m >= 8 && m <= 10;
    if (!winter && !autumn) return;
    const g = this.game, W = g.canvas.width, H = g.canvas.height, n = winter ? 60 : 14;
    while (this.snow.length < n) this.snow.push({ x: Math.random() * W, y: Math.random() * H, s: rand(1, 3) * g.dpr, v: rand(20, 50) * g.dpr, ph: rand(0, 6), c: Math.random() });
    for (const f of this.snow) {
      f.y += f.v / 60; f.x += Math.sin(this.time + f.ph) * 0.4 * g.dpr; if (f.y > H) { f.y = -5; f.x = Math.random() * W; }
      if (winter) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(f.x, f.y, f.s, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = f.c < 0.5 ? '#e8963a' : '#d9712e'; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(this.time + f.ph); ctx.beginPath(); ctx.ellipse(0, 0, f.s * 2, f.s, 0, 0, 7); ctx.fill(); ctx.restore(); }
    }
  }
}
