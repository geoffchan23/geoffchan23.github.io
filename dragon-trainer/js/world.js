// Dragon Trainer — overworld scene: movement, follower dragon, NPCs, interaction, lighting.
import { TILE, SOLID, buildMaps } from './maps.js';
import * as WA from './worldart.js';
import { drawDragon, drawPlayer, drawPig, drawSheep, drawChicken, LOOK_OPTIONS } from './art.js';
import { S, now, hatched, stage, mood, isUnlocked, questProgress, addBond, dateKey, saveSoon } from './state.js';
import { UNLOCKS } from './data.js';
import { input, readInput } from './input.js';

export const MAPS = buildMaps();
const DRAGON_WORLD_SCALE = 0.62;

export function resolveLook(l) {
  const pick = (arr, v) => typeof v === 'number' ? arr[v % arr.length] : v;
  return { ...l, skin: pick(LOOK_OPTIONS.skin, l.skin), hairColor: pick(LOOK_OPTIONS.hairColor, l.hairColor), outfitColor: pick(LOOK_OPTIONS.outfitColor, l.outfitColor) };
}
function rand(a, b) { return a + Math.random() * (b - a); }

export class World {
  constructor(game) {
    this.game = game;
    this.map = null; this.ground = null; this.rs = 1;
    this.player = { x: 0, y: 0, dir: 'down', walking: false };
    this.dragon = { x: 0, y: 0, facing: 1, walking: false, hop: 0 };
    this.trail = [];
    this.cam = { x: 0, y: 0 };
    this.particles = [];
    this.prompt = null;
    this.time = 0;
    this.stepAcc = 0;
    this.snow = [];
    this.wild = [];
    this.lockCooldown = 0;
  }

  enter(mapId, tx, ty) {
    this.map = MAPS[mapId];
    const sp = this.map.spawn;
    this.player.x = (tx ?? sp.x) * TILE; this.player.y = (ty ?? sp.y) * TILE;
    this.player.dir = 'down';
    this.dragon.x = this.player.x - 20; this.dragon.y = this.player.y + 4;
    this.trail = [];
    this.buildCollision();
    this.buildDrawables();
    this.npcs = (this.map.npcs || []).map(n => ({ ...n, look: resolveLook(n.look), hx: n.x * TILE, hy: n.y * TILE, x: n.x * TILE, y: n.y * TILE, tx: n.x * TILE, ty: n.y * TILE, wait: rand(0, 3), dir: 'down', walking: false }));
    this.animals = (this.map.animals || []).map(a => ({ ...a, hx: a.x * TILE, hy: a.y * TILE, x: a.x * TILE, y: a.y * TILE, tx: a.x * TILE, ty: a.y * TILE, wait: rand(0, 3), facing: 1, walking: false }));
    this.renderGround();
    this.snapCamera();
    S.player.map = mapId; S.player.x = this.player.x / TILE; S.player.y = this.player.y / TILE;
    saveSoon();
  }

  renderGround() {
    const g = this.game;
    this.rs = Math.min(2.5, Math.max(1, g.zoom * g.dpr));
    this.groundSeason = WA.season(now());
    this.ground = WA.renderGround(this.map, this.rs, now());
  }
  resize() { if (this.map) { WA.clearSpriteCache(); this.renderGround(); } }

  buildCollision() {
    const g = this.map.grid;
    this.solid = Array.from({ length: g.h }, (_, y) => Array.from({ length: g.w }, (_, x) => SOLID.has(g.t[y][x])));
    this.doors = [];
    for (const o of this.map.objects) {
      if (o.kind === 'building') {
        for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) this.solid[y][x] = true;
        this.doors.push(o);
      } else if (['barrel', 'crate', 'well', 'board', 'dummy', 'target', 'berrybush', 'gemrock', 'stump', 'haystack', 'nest', 'sign', 'lamp'].includes(o.kind)) {
        const tx = Math.floor(o.x), ty = Math.floor(o.y - 0.3);
        if (this.solid[ty]) this.solid[ty][tx] = true;
      } else if (o.kind === 'statue') {
        for (let x = Math.floor(o.x - 1); x <= Math.floor(o.x); x++) this.solid[Math.floor(o.y) - 1][x] = true;
      } else if (o.kind === 'log') {
        const ty = Math.floor(o.y - 0.3); this.solid[ty][Math.floor(o.x)] = true; this.solid[ty][Math.floor(o.x) - 1] = true;
      } else if (o.kind === 'waterfall') {
        // decorative
      }
    }
  }
  isSolidAt(px, py) {
    const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
    if (tx < 0 || ty < 0 || ty >= this.solid.length || tx >= this.solid[0].length) return true;
    if (this.solid[ty][tx]) return true;
    // locked exits behave like walls
    for (const o of this.map.objects) if (o.kind === 'exit' && o.unlock && !isUnlocked(o.unlock) && tx >= o.x && tx < o.x + o.w && ty >= o.y && ty < o.y + o.h) return 'locked:' + o.label + ':' + o.unlock;
    return false;
  }
  boxHit(x, y) {
    const hw = 7, h = 8;
    for (const [px, py] of [[x - hw, y - h], [x + hw, y - h], [x - hw, y], [x + hw, y]]) { const s = this.isSolidAt(px, py); if (s) return s; }
    return false;
  }

  buildDrawables() {
    const g = this.map.grid; const list = [];
    let v = 0;
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      const c = g.t[y][x];
      if (c === 'T') list.push({ t: 'tree', x: x * TILE + 16, y: y * TILE + 28, v: (x * 7 + y * 13) % 5 });
      else if (c === 'P') list.push({ t: 'pine', x: x * TILE + 16, y: y * TILE + 28, v: (x * 3 + y) % 2 });
      else if (c === 'o') list.push({ t: 'rock', x: x * TILE + 16, y: y * TILE + 26, v: (x + y) % 2 });
      else if (c === 'f') list.push({ t: 'fence', x: x * TILE + 16, y: y * TILE + 24, conn: { e: g.get(x + 1, y) === 'f', w: g.get(x - 1, y) === 'f', n: g.get(x, y - 1) === 'f', s: g.get(x, y + 1) === 'f' } });
    }
    for (const o of this.map.objects) {
      if (o.kind === 'building') list.push({ t: 'building', o, x: o.x * TILE, y: (o.y + o.h) * TILE });
      else if (o.kind === 'exit') continue;
      else if (o.kind === 'fish') continue;
      else if (o.kind === 'gate') list.push({ t: 'gate', o, x: o.x * TILE + 16, y: (o.y + o.h) * TILE });
      else list.push({ t: 'prop', o, x: o.x * TILE, y: o.y * TILE });
    }
    this.statics = list;
  }

  // dynamic forage spawns
  forageState() {
    const f = S.forage, k = dateKey();
    if (f.glintDate !== k) { f.glintDate = k; f.glintsFound = []; }
    return f;
  }
  mushrooms() {
    if (!this.map.mushroomSpots) return [];
    const f = this.forageState(); const k = dateKey();
    let s = 0; for (const ch of k) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
    const spots = this.map.mushroomSpots.filter((_, i) => ((s >> (i % 16)) & 1) || i % 3 === s % 3).slice(0, 4);
    return spots.map(([x, y]) => ({ id: `m${x}-${y}`, x: x * TILE + 16, y: y * TILE + 20 })).filter(m => !f.glintsFound.includes(m.id));
  }
  glints() {
    const f = this.forageState(); const k = dateKey();
    let s = 7; for (const ch of k + this.map.id) s = (s * 33 + ch.charCodeAt(0)) >>> 0;
    const g = this.map.grid; const out = [];
    let tries = 0;
    while (out.length < 2 && tries++ < 200) {
      s = (s * 1664525 + 1013904223) >>> 0; const x = s % g.w; s = (s * 1664525 + 1013904223) >>> 0; const y = s % g.h;
      if ('.=pr_'.includes(g.t[y][x]) && !this.solid[y][x]) out.push({ id: `g${this.map.id}${x}-${y}`, x: x * TILE + 16, y: y * TILE + 20 });
    }
    return out.filter(m => !f.glintsFound.includes(m.id));
  }

  snapCamera() { this.updateCamera(1); }
  updateCamera(lerp) {
    const g = this.game; const vw = g.vw / g.zoom, vh = g.vh / g.zoom;
    const mw = this.map.grid.w * TILE, mh = this.map.grid.h * TILE;
    let tx = this.player.x - vw / 2, ty = this.player.y - 20 - vh / 2;
    tx = mw <= vw ? (mw - vw) / 2 : Math.max(0, Math.min(mw - vw, tx));
    ty = mh <= vh ? (mh - vh) / 2 : Math.max(0, Math.min(mh - vh, ty));
    this.cam.x += (tx - this.cam.x) * lerp; this.cam.y += (ty - this.cam.y) * lerp;
    this.vw = vw; this.vh = vh;
  }

  // ---------------------------------------------------------------- update
  update(dt) {
    this.time += dt;
    if (WA.season(now()) !== this.groundSeason) this.resize();
    const aPressed = readInput();
    const p = this.player;
    const speed = 92;
    let mx = input.dx * speed * dt, my = input.dy * speed * dt;
    p.walking = !!(input.dx || input.dy);
    if (p.walking) {
      if (Math.abs(input.dx) > Math.abs(input.dy)) p.dir = input.dx > 0 ? 'right' : 'left'; else p.dir = input.dy > 0 ? 'down' : 'up';
      const ox = p.x, oy = p.y;
      let hx = this.boxHit(p.x + mx, p.y), hy;
      if (!hx) p.x += mx;
      hy = this.boxHit(p.x, p.y + my);
      if (!hy) p.y += my;
      const blocked = hx || hy;
      if (typeof blocked === 'string' && blocked.startsWith('locked:') && this.lockCooldown <= 0) {
        const [, label, uid] = blocked.split(':');
        const u = UNLOCKS.find(u => u.id === uid);
        this.game.toast(`🔒 ${label} opens when your dragon is ${u.day} year${u.day > 1 ? 's' : ''} old${hatched() ? '' : ' (hatch your egg first!)'}.`);
        this.lockCooldown = 3;
      }
      // door auto-enter: walking up into a door
      if (p.dir === 'up' && hy) {
        const tx = Math.floor(p.x / TILE), ty = Math.floor((p.y - 10) / TILE);
        const d = this.doors.find(b => b.door.x === tx && b.door.y === ty);
        if (d) this.activate({ type: 'door', o: d });
      }
      const moved = Math.hypot(p.x - ox, p.y - oy);
      if (moved > 0) {
        this.trail.push({ x: p.x, y: p.y });
        if (this.trail.length > 60) this.trail.shift();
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
      // exits
      const tx = Math.floor(p.x / TILE), ty = Math.floor((p.y - 4) / TILE);
      for (const o of this.map.objects) if (o.kind === 'exit' && tx >= o.x && tx < o.x + o.w && ty >= o.y && ty < o.y + o.h && (!o.unlock || isUnlocked(o.unlock))) {
        this.game.travel(o.to, o.tx, o.ty); return;
      }
    }
    this.lockCooldown -= dt;

    // dragon follower
    if (hatched()) this.updateDragon(dt);
    this.updateNPCs(dt);
    this.updateAnimals(dt);
    this.updateCamera(Math.min(1, dt * 8));
    this.updateParticles(dt);

    // interaction prompt
    this.prompt = this.findInteractable();
    if (aPressed && this.prompt) this.activate(this.prompt);
    S.player.x = p.x / TILE; S.player.y = p.y / TILE;
  }

  updateDragon(dt) {
    const d = this.dragon, p = this.player;
    const target = this.trail.length > 14 ? this.trail[this.trail.length - 14] : { x: p.x - 22, y: p.y + 2 };
    const dx = target.x - d.x, dy = target.y - d.y; const dist = Math.hypot(dx, dy);
    const st = stage().id;
    if (dist > 4) {
      const sp = Math.min(dist * 6, 130);
      d.x += dx / dist * sp * dt; d.y += dy / dist * sp * dt;
      if (Math.abs(dx) > 2) d.facing = dx > 0 ? 1 : -1;
      d.walking = true;
    } else { d.walking = false; if (Math.abs(p.x - d.x) > 6) d.facing = p.x > d.x ? 1 : -1; }
    if (dist > 220) { d.x = p.x - 20; d.y = p.y; }
    d.flying = (st === 'adult' || st === 'elder' || st === 'teen') && this.map.id === 'cliffs';
    if (d.hop > 0) d.hop -= dt;
  }

  updateNPCs(dt) {
    for (const n of this.npcs) {
      if (n.talking > 0) { n.talking -= dt; n.walking = false; continue; }
      const dx = n.tx - n.x, dy = n.ty - n.y, dist = Math.hypot(dx, dy);
      if (dist < 2) {
        n.walking = false; n.wait -= dt;
        if (n.wait <= 0) {
          n.wait = rand(2, 6);
          const r = (n.wander || 1) * TILE;
          const tx = n.hx + rand(-r, r), ty = n.hy + rand(-r, r);
          if (!this.boxHit(tx, ty)) { n.tx = tx; n.ty = ty; }
        }
      } else {
        const sp = 40 * dt; const nx = n.x + dx / dist * sp, ny = n.y + dy / dist * sp;
        if (this.boxHit(nx, ny)) { n.tx = n.x; n.ty = n.y; continue; }
        n.x = nx; n.y = ny; n.walking = true;
        n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      }
    }
  }
  updateAnimals(dt) {
    for (const a of this.animals) {
      const dx = a.tx - a.x, dy = a.ty - a.y, dist = Math.hypot(dx, dy);
      if (dist < 2) {
        a.walking = false; a.wait -= dt;
        if (a.wait <= 0) {
          a.wait = rand(1.5, 5);
          let tx, ty;
          if (a.pen) { tx = rand(a.pen[0], a.pen[2]) * TILE; ty = rand(a.pen[1], a.pen[3]) * TILE; }
          else { const r = (a.range || 2) * TILE; tx = a.hx + rand(-r, r); ty = a.hy + rand(-r, r); if (this.boxHit(tx, ty)) continue; }
          a.tx = tx; a.ty = ty;
        }
      } else {
        const sp = (a.kind === 'chicken' ? 34 : 22) * dt;
        a.x += dx / dist * sp; a.y += dy / dist * sp; a.walking = true;
        if (Math.abs(dx) > 1) a.facing = dx > 0 ? 1 : -1;
      }
    }
  }

  findInteractable() {
    const p = this.player;
    const fx = p.x + (p.dir === 'left' ? -14 : p.dir === 'right' ? 14 : 0);
    const fy = p.y - 6 + (p.dir === 'up' ? -16 : p.dir === 'down' ? 12 : 0);
    let best = null, bd = 40;
    const consider = (x, y, item, r = 40) => { const d = Math.hypot(x - fx, y - fy); if (d < Math.min(bd, r)) { bd = d; best = item; } };
    for (const b of this.doors) consider((b.door.x + 0.5) * TILE, (b.door.y + 1) * TILE, { type: 'door', o: b, label: b.label, x: (b.door.x + 0.5) * TILE, y: (b.door.y + 1) * TILE - 40 });
    for (const o of this.map.objects) {
      if (!o.action || o.kind === 'building') continue;
      const ox = o.kind === 'gate' ? (o.x + 0.5) * TILE : o.x * TILE, oy = o.kind === 'gate' ? (o.y + 1) * TILE : o.y * TILE;
      consider(ox, oy, { type: 'obj', o, label: o.label, x: ox, y: oy - 40 }, o.kind === 'fish' ? 44 : 40);
    }
    for (const o of this.map.objects) if (o.kind === 'sign') consider(o.x * TILE, o.y * TILE, { type: 'sign', o, label: 'Read', x: o.x * TILE, y: o.y * TILE - 36 });
    for (const n of this.npcs) consider(n.x, n.y, { type: 'npc', n, label: n.name, x: n.x, y: n.y - 56 });
    for (const m of this.mushrooms()) consider(m.x, m.y, { type: 'pickup', m, kind: 'mushroom', label: 'Mushroom', x: m.x, y: m.y - 24 }, 30);
    for (const m of this.glints()) consider(m.x, m.y, { type: 'pickup', m, kind: 'glint', label: 'Sparkle!', x: m.x, y: m.y - 24 }, 30);
    if (hatched()) consider(this.dragon.x, this.dragon.y, { type: 'dragon', label: 'Pet ' + S.dragon.name, x: this.dragon.x, y: this.dragon.y - 50 }, 30);
    return best;
  }

  activate(it) {
    if (it.type === 'door') {
      const b = it.o;
      if (b.unlock && !isUnlocked(b.unlock)) { const u = UNLOCKS.find(u => u.id === b.unlock); this.game.toast(`🔒 The ${b.label} opens when your dragon is ${u.day} year${u.day > 1 ? 's' : ''} old.`); return; }
      this.game.action(b.action, b);
    } else if (it.type === 'obj') {
      const o = it.o;
      if (o.unlock && !isUnlocked(o.unlock)) { const u = UNLOCKS.find(u => u.id === o.unlock); this.game.toast(`🔒 ${o.label} opens when your dragon is ${u.day} year${u.day > 1 ? 's' : ''} old.`); return; }
      this.game.action(o.action, o);
    } else if (it.type === 'npc') {
      const n = it.n; n.talking = 3; n.dir = { left: 'right', right: 'left', up: 'down', down: 'up' }[this.player.dir];
      n.lineIdx = ((n.lineIdx ?? -1) + 1) % n.lines.length;
      this.game.say(n.name, n.lines[n.lineIdx], n.look);
    } else if (it.type === 'sign') {
      this.game.toast('🪧 ' + it.o.text);
    } else if (it.type === 'pickup') {
      this.forageState().glintsFound.push(it.m.id);
      this.game.pickup(it.kind, it.m);
    } else if (it.type === 'dragon') {
      this.dragon.hop = 0.6; this.game.petDragon(); this.hearts(this.dragon.x, this.dragon.y - 40);
    }
  }

  // ---------------------------------------------------------------- particles
  hearts(x, y, n = 5, glyph = '❤️') { for (let i = 0; i < n; i++) this.particles.push({ x: x + rand(-12, 12), y, vx: rand(-15, 15), vy: rand(-60, -30), life: 1.2, glyph, size: rand(10, 16) }); }
  sparkle(x, y, n = 10, color = '#ffe066') { for (let i = 0; i < n; i++) { const a = rand(0, 6.28), s = rand(30, 90); this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: rand(0.5, 0.9), color, size: rand(2, 4), g: 120 }); } }
  floatText(x, y, text, color = '#ffd34d') { this.particles.push({ x, y, vx: 0, vy: -35, life: 1.4, text, color, size: 14 }); }
  updateParticles(dt) {
    for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; p.life -= dt; }
    this.particles = this.particles.filter(p => p.life > 0);
  }

  // ---------------------------------------------------------------- draw
  draw(ctx) {
    const g = this.game, z = g.zoom * g.dpr;
    const cam = this.cam;
    const t = now(), time = this.time;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#1b3a2a'; ctx.fillRect(0, 0, g.canvas.width, g.canvas.height);
    ctx.setTransform(z, 0, 0, z, -Math.round(cam.x * z), -Math.round(cam.y * z));
    // ground
    const sx = Math.max(0, cam.x * this.rs), sy = Math.max(0, cam.y * this.rs);
    const sw = Math.min(this.ground.width - sx, this.vw * this.rs + 2), sh = Math.min(this.ground.height - sy, this.vh * this.rs + 2);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.ground, sx, sy, sw, sh, sx / this.rs, sy / this.rs, sw / this.rs, sh / this.rs);
    this.drawWater(ctx, time);

    // fishing spot ripples
    for (const o of this.map.objects) if (o.kind === 'fish') {
      const x = o.x * TILE, y = o.y * TILE + 10;
      for (let k = 0; k < 2; k++) { const ph = (time * 0.8 + k * 0.5) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - ph)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, 6 + ph * 14, 3 + ph * 6, 0, 0, 7); ctx.stroke(); }
      ctx.fillStyle = '#ff5a5a'; ctx.beginPath(); ctx.arc(x, y - 1 + Math.sin(time * 3) * 1.2, 2.5, 0, 7); ctx.fill();
    }

    // y-sorted drawables
    const L = cam.x - 80, R = cam.x + this.vw + 80, T = cam.y - 60, B = cam.y + this.vh + 140;
    const items = [];
    for (const s of this.statics) if (s.x > L - 300 && s.x < R && s.y > T && s.y < B + 40) items.push(s);
    const f = this.forageState();
    for (const m of this.mushrooms()) items.push({ t: 'mush', x: m.x, y: m.y });
    for (const m of this.glints()) items.push({ t: 'glint', x: m.x, y: m.y });
    for (const n of this.npcs) items.push({ t: 'npc', n, x: n.x, y: n.y });
    for (const a of this.animals) {
      if (a.id === 'truffles' && S.dragon?.egg && S.dragon.egg.pigUntil > t && !hatched()) continue;
      items.push({ t: 'animal', a, x: a.x, y: a.y });
    }
    items.push({ t: 'player', x: this.player.x, y: this.player.y });
    if (hatched()) items.push({ t: 'dragon', x: this.dragon.x, y: this.dragon.y + 0.1 });
    items.sort((a, b) => a.y - b.y);
    const rs = this.rs;
    for (const it of items) {
      switch (it.t) {
        case 'tree': WA.drawTree(ctx, it.x, it.y, it.v, rs, t); break;
        case 'pine': WA.drawPine(ctx, it.x, it.y, it.v, rs, t); break;
        case 'rock': WA.drawBoulder(ctx, it.x, it.y, it.v, rs); break;
        case 'fence': WA.drawFence(ctx, it.x, it.y, it.conn, rs); break;
        case 'building': this.drawBuildingItem(ctx, it.o, rs, t); break;
        case 'gate': this.drawGate(ctx, it.o, time); break;
        case 'prop': this.drawPropItem(ctx, it.o, rs, t, time, f); break;
        case 'mush': WA.drawMushroom(ctx, it.x, it.y, time); break;
        case 'glint': WA.drawGlint(ctx, it.x, it.y, time); break;
        case 'npc': drawPlayer(ctx, it.x, it.y, it.n.look, { dir: it.n.dir, walking: it.n.walking, t: time + it.n.hx, scale: it.n.small ? 0.8 : 1 }); break;
        case 'animal': this.drawAnimal(ctx, it.a, time); break;
        case 'player': drawPlayer(ctx, it.x, it.y, S.player.look, { dir: this.player.dir, walking: this.player.walking, t: time, scale: 1 }); break;
        case 'dragon': this.drawFollower(ctx, time); break;
      }
    }
    // particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.min(1, p.life * 2);
      if (p.glyph) { ctx.font = `${p.size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.fillText(p.glyph, p.x, p.y); }
      else if (p.text) { ctx.font = `700 ${p.size}px Fredoka, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(40,20,0,0.8)'; ctx.strokeText(p.text, p.x, p.y); ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y); }
      else { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;

    if (this.map.wildDragons) this.drawWildDragons(ctx, time);
    this.drawLighting(ctx, t, time);
    // prompt bubble (drawn in world space after lighting so it's bright)
    if (this.prompt) this.drawPrompt(ctx, this.prompt, time);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.drawWeather(ctx, t, time);
  }

  drawWater(ctx, time) {
    const g = this.map.grid; const cam = this.cam;
    const x0 = Math.max(0, Math.floor(cam.x / TILE)), x1 = Math.min(g.w - 1, Math.ceil((cam.x + this.vw) / TILE));
    const y0 = Math.max(0, Math.floor(cam.y / TILE)), y1 = Math.min(g.h - 1, Math.ceil((cam.y + this.vh) / TILE));
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (g.t[y][x] !== '~') continue;
      const ph = Math.sin(time * 1.6 + x * 1.3 + y * 0.7);
      if (((x * 7 + y * 3) % 3) !== 0) continue;
      const px = x * TILE + 8 + ph * 3, py = y * TILE + 14 + ((x + y) % 2) * 8;
      ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 4, py - 3, px + 8, py); ctx.quadraticCurveTo(px + 12, py + 3, px + 16, py);
    }
    ctx.stroke();
  }

  drawBuildingItem(ctx, b, rs, t) {
    WA.drawBuilding(ctx, b, rs, t);
    const locked = b.unlock && !isUnlocked(b.unlock);
    const dx = (b.door.x + 0.5) * TILE, dy = (b.door.y + 1) * TILE;
    if (locked) {
      ctx.fillStyle = 'rgba(40,25,10,0.85)'; ctx.beginPath(); ctx.roundRect(dx - 11, dy - 30, 22, 20, 6); ctx.fill();
      ctx.font = '12px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🔒', dx, dy - 20);
      ctx.textBaseline = 'alphabetic';
    }
    // chimney smoke from home
    if (b.style === 'home') {
      const cx = (b.x + b.w) * TILE - 28, cy = (b.y + b.h) * TILE - b.h * TILE - 54 + 2;
      for (let k = 0; k < 4; k++) {
        const ph = (this.time * 0.35 + k / 4) % 1;
        ctx.fillStyle = `rgba(240,240,240,${0.5 * (1 - ph)})`;
        ctx.beginPath(); ctx.arc(cx + Math.sin(ph * 6 + k) * 5 + ph * 10, cy - ph * 40, 4 + ph * 7, 0, 7); ctx.fill();
      }
    }
    if (b.id === 'home' && hatched() && S.dragon.sick) { /* nothing */ }
  }
  drawGate(ctx, o, time) {
    const x = o.x * TILE + 16, y = (o.y + o.h) * TILE;
    const locked = o.unlock && !isUnlocked(o.unlock);
    ctx.fillStyle = '#5e3b1f'; ctx.fillRect(x - 4, y - 2 * TILE - 26, 8, 2 * TILE + 26);
    ctx.fillRect(x - 4, y - 2 * TILE - 30, 8, 6);
    // arch sign
    ctx.fillStyle = '#7a5232'; ctx.beginPath(); ctx.roundRect(x - 22, y - 2 * TILE - 44, 44, 18, 4); ctx.fill();
    ctx.fillStyle = '#e9cf9a'; ctx.beginPath(); ctx.roundRect(x - 20, y - 2 * TILE - 42, 40, 14, 3); ctx.fill();
    ctx.font = '11px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(locked ? '🔒' : '🎯', x, y - 2 * TILE - 35); ctx.textBaseline = 'alphabetic';
  }
  drawPropItem(ctx, o, rs, t, time, f) {
    if (o.kind === 'berrybush') { WA.drawBerryBush(ctx, o.x * TILE, o.y * TILE, (f.bushes[o.id] || 0) <= now(), rs, t); return; }
    if (o.kind === 'gemrock') { WA.drawGemRock(ctx, o.x * TILE, o.y * TILE, (f.rocks[o.id] || '') !== dateKey(), rs); return; }
    if (o.kind === 'statue') { this.drawStatue(ctx, o.x * TILE, o.y * TILE, time); return; }
    WA.drawProp(ctx, o, rs, t, time);
  }
  drawStatue(ctx, x, y, time) {
    // pedestal
    ctx.fillStyle = 'rgba(30,40,20,0.25)'; ctx.beginPath(); ctx.ellipse(x, y, 30, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7c7368'; ctx.beginPath(); ctx.roundRect(x - 26, y - 22, 52, 22, 4); ctx.fill();
    ctx.fillStyle = '#a39a8c'; ctx.beginPath(); ctx.roundRect(x - 24, y - 22, 48, 8, 3); ctx.fill();
    ctx.fillStyle = '#c4bcae'; ctx.beginPath(); ctx.roundRect(x - 28, y - 28, 56, 8, 3); ctx.fill();
    if (!this.statueCanvas || this.statueRs !== this.rs) {
      const s = this.rs, cv = document.createElement('canvas'); cv.width = 120 * s; cv.height = 110 * s;
      const c = cv.getContext('2d'); c.scale(s, s);
      const opts = { element: 'storm', stage: 'adult', facing: 1, pose: 'idle', mood: 'happy', t: 0, scale: 1, shadow: false };
      drawDragon(c, 60, 104, opts);
      const mask = document.createElement('canvas'); mask.width = cv.width; mask.height = cv.height;
      const mc = mask.getContext('2d'); mc.scale(s, s); drawDragon(mc, 60, 104, opts);
      c.globalCompositeOperation = 'saturation'; c.fillStyle = '#888'; c.fillRect(0, 0, 120, 110);
      c.globalCompositeOperation = 'multiply'; c.fillStyle = '#d8cfbf'; c.fillRect(0, 0, 120, 110);
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in'; c.drawImage(mask, 0, 0);
      this.statueCanvas = cv; this.statueRs = s;
    }
    ctx.drawImage(this.statueCanvas, x - 60, y - 28 - 104, 120, 110);
  }
  drawAnimal(ctx, a, time) {
    const o = { t: time + a.hx * 0.01, scale: 1, facing: a.facing, walking: a.walking };
    if (a.kind === 'pig') drawPig(ctx, a.x, a.y, o);
    else if (a.kind === 'sheep') drawSheep(ctx, a.x, a.y, o);
    else drawChicken(ctx, a.x, a.y, o);
  }
  drawFollower(ctx, time) {
    const d = this.dragon, dr = S.dragon;
    let pose = d.walking ? 'walk' : 'idle';
    if (d.hop > 0) pose = 'happy';
    if (d.flying) pose = 'fly';
    const m = mood();
    if (!d.walking && d.hop <= 0 && m === 'sad') pose = 'idle';
    drawDragon(ctx, d.x, d.y, { element: dr.element, stage: stage().id, shiny: dr.shiny, facing: d.facing, pose, mood: m, t: time, scale: DRAGON_WORLD_SCALE });
    if (m === 'sick') { ctx.font = '12px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🤒', d.x + 14, d.y - 50 + Math.sin(time * 3) * 2); }
    else if (dr.needs.hunger < 25) { ctx.font = '12px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🍖', d.x + 14, d.y - 50 + Math.sin(time * 3) * 2); }
  }
  drawWildDragons(ctx, time) {
    const g = this.map.grid;
    for (let i = 0; i < 3; i++) {
      const per = 14 + i * 5, ph = ((time + i * 6) % per) / per;
      const x = -100 + ph * (g.w * TILE + 200), y = 120 + i * 260 + Math.sin(time * 1.3 + i) * 30;
      const els = ['storm', 'fire', 'water'];
      ctx.fillStyle = 'rgba(20,30,20,0.15)'; ctx.beginPath(); ctx.ellipse(x, y + 120, 18, 6, 0, 0, 7); ctx.fill();
      drawDragon(ctx, x, y, { element: els[i], stage: 'adult', facing: 1, pose: 'fly', mood: 'happy', t: time + i, scale: 0.45, shadow: false });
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
    // 0 at day, up to 0.6 at night with smooth dusk/dawn
    if (h >= 7.5 && h < 18) return 0;
    if (h >= 18 && h < 21) return (h - 18) / 3 * 0.6;
    if (h >= 21 || h < 5) return 0.6;
    return (1 - (h - 5) / 2.5) * 0.6;
  }
  drawLighting(ctx, t, time) {
    const dk = this.darkness(t);
    const h = new Date(t).getHours();
    const dusk = h >= 17 && h < 20;
    if (dusk) { ctx.fillStyle = 'rgba(255,140,60,0.08)'; ctx.fillRect(this.cam.x, this.cam.y, this.vw, this.vh); }
    if (this.map.ground === 'forest') { ctx.fillStyle = 'rgba(20,60,30,0.10)'; ctx.fillRect(this.cam.x, this.cam.y, this.vw, this.vh); }
    if (dk <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgba(${Math.round(255 - 200 * dk)},${Math.round(255 - 170 * dk)},${Math.round(255 - 60 * dk)},1)`;
    ctx.fillRect(this.cam.x - 2, this.cam.y - 2, this.vw + 4, this.vh + 4);
    ctx.globalCompositeOperation = 'lighter';
    const light = (x, y, r, col, a) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    };
    for (const o of this.map.objects) {
      if (o.kind === 'lamp') light(o.x * TILE, o.y * TILE - 46, 70 + Math.sin(time * 9 + o.x) * 3, '255,170,70', 0.55 * dk / 0.6);
      if (o.kind === 'building' && o.style !== 'arena') { light((o.x + o.w / 2) * TILE, (o.y + o.h) * TILE - 20, o.w * 14, '255,180,90', 0.35 * dk / 0.6); }
    }
    light(this.player.x, this.player.y - 20, 60, '255,220,160', 0.25 * dk / 0.6);
    if (hatched() && S.dragon.element === 'fire') light(this.dragon.x, this.dragon.y - 20, 50, '255,120,40', 0.3 * dk / 0.6);
    if (hatched() && S.dragon.element === 'storm') light(this.dragon.x, this.dragon.y - 20, 45, '180,140,255', 0.3 * dk / 0.6);
    if (this.map.fireflies) {
      for (let i = 0; i < 26; i++) {
        const fx = (i * 197 + Math.sin(time * 0.4 + i) * 60) % (this.map.grid.w * TILE), fy = (i * 131 + Math.cos(time * 0.5 + i * 2) * 40) % (this.map.grid.h * TILE);
        const a = (Math.sin(time * 3 + i) + 1) / 2;
        light(fx, fy, 10, '200,255,120', 0.8 * a * dk / 0.6);
      }
    }
    ctx.restore();
  }
  drawWeather(ctx, t, time) {
    if (WA.season(t) !== 'winter' && WA.season(t) !== 'autumn') return;
    const g = this.game; const W = g.canvas.width, H = g.canvas.height;
    const winter = WA.season(t) === 'winter';
    const n = winter ? 70 : 18;
    while (this.snow.length < n) this.snow.push({ x: Math.random() * W, y: Math.random() * H, s: rand(1, 3) * g.dpr, v: rand(20, 50) * g.dpr, ph: rand(0, 6), c: Math.random() });
    for (const f of this.snow) {
      f.y += f.v / 60; f.x += Math.sin(time + f.ph) * 0.4 * g.dpr;
      if (f.y > H) { f.y = -5; f.x = Math.random() * W; }
      if (winter) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(f.x, f.y, f.s, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = f.c < 0.5 ? '#e8963a' : '#d9712e'; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(time + f.ph); ctx.beginPath(); ctx.ellipse(0, 0, f.s * 2, f.s, 0, 0, 7); ctx.fill(); ctx.restore(); }
    }
  }
}
