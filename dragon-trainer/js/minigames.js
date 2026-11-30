// Dragon Trainer — minigames: fishing, training drills, gem mining.
// Each is a scene with update(dt), draw(ctx), tap(x,y) and calls onEnd(result).
import { drawDragon, drawEgg } from './sprites.js';
import { ITEMS, FISH_TABLE, GEM_TABLE } from './data.js';
import { sfx } from './audio.js';

const rand = (a, b) => a + Math.random() * (b - a);
function pickWeighted(table, filter = () => true) {
  const list = table.filter(filter); const tot = list.reduce((s, e) => s + e.w, 0);
  let r = Math.random() * tot; for (const e of list) { r -= e.w; if (r <= 0) return e.id; } return list[0].id;
}
function label(ctx, text, x, y, size = 22, color = '#fff') {
  ctx.font = `800 ${size}px Fredoka, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = size / 4; ctx.strokeStyle = 'rgba(40,20,5,0.85)'; ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y);
  ctx.textBaseline = 'alphabetic';
}
function emoji(ctx, e, x, y, size) { ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, x, y); ctx.textBaseline = 'alphabetic'; }

// ------------------------------------------------------------------ Fishing
export class Fishing {
  constructor(game, opts, onEnd) {
    this.game = game; this.onEnd = onEnd; this.night = opts.night; this.pond = opts.pond;
    this.state = 'ready'; this.t = 0; this.timer = 0; this.progress = 0; this.fish = null; this.splashes = [];
    this.dragon = opts.dragon;
  }
  tap() {
    if (this.state === 'ready') { this.state = 'wait'; this.timer = rand(1.8, 4.5); sfx.splash(); this.splash(); this.nibbles = Math.floor(rand(0, 3)); this.nibT = rand(0.6, 1.2); }
    else if (this.state === 'wait') { this.state = 'miss'; this.timer = 1.3; sfx.error(); this.msg = 'Too early! The fish swam away.'; }
    else if (this.state === 'bite') {
      this.fish = pickWeighted(FISH_TABLE, e => !e.night || this.night);
      this.pull = { boot: 0.05, minnow: 0.12, herring: 0.2, salmon: 0.28, eel: 0.33, goldcarp: 0.4 }[this.fish];
      this.state = 'reel'; this.progress = 0.3; this.timer = 6; sfx.bite();
    }
    else if (this.state === 'reel') { this.progress += 0.085; sfx.tap(); this.splash(0.3); }
    else if (this.state === 'done' || this.state === 'miss') { this.end(); }
  }
  end() { if (this.ended) return; this.ended = true; this.onEnd(this.result || null); }
  splash(k = 1) { for (let i = 0; i < 10 * k; i++) this.splashes.push({ x: rand(-14, 14), y: 0, vx: rand(-40, 40), vy: rand(-120, -50), life: rand(0.4, 0.8) }); }
  update(dt) {
    this.t += dt;
    for (const s of this.splashes) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 300 * dt; s.life -= dt; }
    this.splashes = this.splashes.filter(s => s.life > 0);
    if (this.state === 'wait') {
      this.nibT -= dt; if (this.nibT <= 0 && this.nibbles > 0) { this.nibbles--; this.nibT = rand(0.6, 1.2); this.nib = 0.25; sfx.tap(); }
      if (this.nib > 0) this.nib -= dt;
      this.timer -= dt; if (this.timer <= 0) { this.state = 'bite'; this.timer = 1.0; sfx.blip(); this.splash(0.6); }
    } else if (this.state === 'bite') {
      this.timer -= dt; if (this.timer <= 0) { this.state = 'miss'; this.timer = 1.4; this.msg = 'Too slow! It got away.'; sfx.error(); }
    } else if (this.state === 'reel') {
      this.progress -= this.pull * dt * 1.6; this.timer -= dt;
      if (this.progress >= 1) { this.state = 'done'; this.result = { item: this.fish }; sfx.happy(); this.splash(1.5); this.timer = 0; }
      else if (this.progress <= 0 || this.timer <= 0) { this.state = 'miss'; this.msg = 'The line snapped! So close!'; sfx.error(); }
    }
  }
  draw(ctx) {
    const g = this.game, W = g.vw, H = g.vh; ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
    // sky and sea
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.35);
    if (this.night) { sky.addColorStop(0, '#0f1f4a'); sky.addColorStop(1, '#2c4a8a'); } else { sky.addColorStop(0, '#7cc8ff'); sky.addColorStop(1, '#ffe2b8'); }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * 0.35);
    if (this.night) { ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(W * 0.8, H * 0.1, 22, 0, 7); ctx.fill(); for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${0.4 + (i % 3) * 0.2})`; ctx.fillRect((i * 97) % W, (i * 53) % (H * 0.3), 2, 2); } }
    else { ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(W * 0.8, H * 0.12, 26, 0, 7); ctx.fill(); }
    // distant island
    ctx.fillStyle = this.night ? '#1f3a4a' : '#5f9a6a'; ctx.beginPath(); ctx.ellipse(W * 0.25, H * 0.35, W * 0.22, 24, 0, Math.PI, 0); ctx.fill();
    const sea = ctx.createLinearGradient(0, H * 0.35, 0, H);
    if (this.pond) { sea.addColorStop(0, '#3f9fb0'); sea.addColorStop(1, '#2a6f7a'); }
    else if (this.night) { sea.addColorStop(0, '#1b3f73'); sea.addColorStop(1, '#0e2347'); } else { sea.addColorStop(0, '#4fb3e8'); sea.addColorStop(1, '#1f6fb0'); }
    ctx.fillStyle = sea; ctx.fillRect(0, H * 0.35, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 18; i++) { const y = H * 0.4 + (i * 37) % (H * 0.5), x = ((i * 131 + this.t * 20) % (W + 60)) - 30; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 10, y - 4, x + 20, y); ctx.stroke(); }
    // dock + dragon
    ctx.fillStyle = '#8a5a32'; ctx.fillRect(0, H * 0.82, W * 0.4, H * 0.2);
    ctx.fillStyle = '#a8713f'; for (let x = 0; x < W * 0.4; x += 24) ctx.fillRect(x + 1, H * 0.82, 22, 10);
    if (this.dragon) drawDragon(ctx, W * 0.12, H * 0.86, { ...this.dragon, facing: 1, pose: this.state === 'done' ? 'happy' : 'idle', mood: 'happy', t: this.t, scale: Math.min(1.2, W / 400) });
    // bobber
    const bx = W * 0.62, by = H * 0.6;
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(W * 0.3, H * 0.55); ctx.quadraticCurveTo(W * 0.5, H * 0.35, bx, by - 8); ctx.stroke();
    if (this.state !== 'ready') {
      let dy = Math.sin(this.t * 3) * 2;
      if (this.nib > 0) dy += 6; if (this.state === 'bite') dy += 10 + Math.sin(this.t * 30) * 4; if (this.state === 'reel') dy += Math.sin(this.t * 25) * 5;
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(bx, by + 6, 16, 4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by + dy, 9, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.arc(bx, by + dy, 9, Math.PI, 0); ctx.fill();
      for (const s of this.splashes) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(bx + s.x, by + s.y, 3, 0, 7); ctx.fill(); }
    }
    // UI
    const cx = W / 2;
    if (this.state === 'ready') label(ctx, 'Tap to cast your line!', cx, H * 0.2, 24);
    if (this.state === 'wait') label(ctx, 'Wait for it...', cx, H * 0.2, 22);
    if (this.state === 'bite') { label(ctx, '! TAP NOW !', cx, H * 0.2, 34 + Math.sin(this.t * 30) * 3, '#ffd34d'); }
    if (this.state === 'reel') {
      label(ctx, 'TAP TAP TAP to reel it in!', cx, H * 0.17, 24, '#ffd34d');
      const bw = Math.min(320, W * 0.8), bh = 22, bxx = cx - bw / 2, byy = H * 0.24;
      ctx.fillStyle = 'rgba(30,20,10,0.6)'; ctx.beginPath(); ctx.roundRect(bxx - 4, byy - 4, bw + 8, bh + 8, 14); ctx.fill();
      const grd = ctx.createLinearGradient(bxx, 0, bxx + bw, 0); grd.addColorStop(0, '#5ad1ff'); grd.addColorStop(1, '#7dff9a');
      ctx.fillStyle = grd; ctx.beginPath(); ctx.roundRect(bxx, byy, Math.max(0, Math.min(1, this.progress)) * bw, bh, 11); ctx.fill();
      emoji(ctx, '🐟', bxx + Math.min(1, Math.max(0, this.progress)) * bw, byy + bh / 2, 22);
    }
    if (this.state === 'done') {
      const it = ITEMS[this.fish];
      ctx.fillStyle = 'rgba(255,250,235,0.95)'; ctx.beginPath(); ctx.roundRect(cx - 130, H * 0.12, 260, 150, 20); ctx.fill();
      emoji(ctx, it.icon, cx, H * 0.12 + 55, 54);
      label(ctx, `You caught a ${it.name}!`, cx, H * 0.12 + 108, 20, '#ffd34d');
      label(ctx, 'Tap to continue', cx, H * 0.12 + 135, 14);
    }
    if (this.state === 'miss') { label(ctx, this.msg, cx, H * 0.2, 22, '#ffb3a1'); label(ctx, 'Tap to continue', cx, H * 0.27, 15); }
  }
}

// ------------------------------------------------------------------ Training drills
export const DRILLS = {
  atk: { name: 'Power Strikes', stat: 'atk', icon: '💥', desc: 'Tap the targets before they vanish!', target: '🎯', life: 1.3, every: 0.55, size: 46 },
  spd: { name: 'Speed Dash',    stat: 'spd', icon: '💨', desc: 'Catch the zippy flags. They move fast!', target: '🚩', life: 1.0, every: 0.5, size: 40, moving: true },
  def: { name: 'Boulder Block', stat: 'def', icon: '🛡️', desc: 'Tap the falling boulders to block them!', target: '🪨', life: 9, every: 0.8, size: 44, falling: true },
  hp:  { name: 'Stamina Orbs',  stat: 'hp',  icon: '❤️', desc: 'Grab as many glowing orbs as you can!', target: '🔮', life: 1.6, every: 0.42, size: 42 },
};
export class Training {
  constructor(game, drillId, dragon, onEnd) {
    this.game = game; this.d = DRILLS[drillId]; this.drill = drillId; this.dragon = dragon; this.onEnd = onEnd;
    this.t = 0; this.time = 15; this.spawn = 0.8; this.items = []; this.hits = 0; this.misses = 0; this.fx = []; this.countdown = 3; this.done = false; this.pose = 'idle'; this.poseT = 0;
  }
  tap(x, y) {
    if (this.done) { if (this.t > this.doneAt + 0.6) this.end(); return; }
    if (this.countdown > 0) return;
    for (const it of this.items) {
      if (it.dead) continue;
      if (Math.hypot(x - it.x, y - it.y) < this.d.size * 0.75) {
        it.dead = true; this.hits++; sfx.hit(); this.pose = 'attack'; this.poseT = 0.25;
        for (let i = 0; i < 10; i++) { const a = rand(0, 6.28), s = rand(60, 160); this.fx.push({ x: it.x, y: it.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5 }); }
        this.fx.push({ x: it.x, y: it.y - 20, vx: 0, vy: -50, life: 0.8, text: '+1' });
        return;
      }
    }
  }
  end() { if (this.ended) return; this.ended = true; this.onEnd({ hits: this.hits, stat: this.d.stat }); }
  update(dt) {
    this.t += dt;
    for (const f of this.fx) { f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt; }
    this.fx = this.fx.filter(f => f.life > 0);
    if (this.poseT > 0) { this.poseT -= dt; if (this.poseT <= 0) this.pose = 'idle'; }
    if (this.countdown > 0) { const before = Math.ceil(this.countdown); this.countdown -= dt; if (Math.ceil(this.countdown) !== before) sfx.blip(); return; }
    if (this.done) return;
    this.time -= dt;
    if (this.time <= 0) { this.done = true; this.doneAt = this.t; this.items = []; sfx.win(); return; }
    const W = this.game.vw, H = this.game.vh;
    this.spawn -= dt;
    if (this.spawn <= 0) {
      this.spawn = this.d.every * rand(0.8, 1.2);
      const it = { x: rand(50, W - 50), y: rand(H * 0.22, H * 0.62), life: this.d.life, max: this.d.life, vx: 0, vy: 0 };
      if (this.d.moving) { it.vx = rand(-160, 160); it.vy = rand(-60, 60); }
      if (this.d.falling) { it.y = -30; it.vy = rand(110, 170); it.x = rand(W * 0.2, W * 0.8); }
      this.items.push(it);
    }
    for (const it of this.items) {
      it.life -= dt; it.x += it.vx * dt; it.y += it.vy * dt;
      if (this.d.moving && (it.x < 30 || it.x > W - 30)) it.vx *= -1;
      if (this.d.falling && it.y > H * 0.72 && !it.dead) { it.dead = true; this.misses++; sfx.error(); this.pose = 'hurt'; this.poseT = 0.4; }
    }
    this.items = this.items.filter(it => it.life > 0 && !it.dead);
  }
  draw(ctx) {
    const g = this.game, W = g.vw, H = g.vh; ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
    const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#9fd8ff'); sky.addColorStop(0.55, '#e8f6ff'); sky.addColorStop(0.56, '#d9c08a'); sky.addColorStop(1, '#c4a46a');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    // fence line
    ctx.fillStyle = '#8a5a32'; for (let x = 0; x < W; x += 40) ctx.fillRect(x, H * 0.5, 6, H * 0.06); ctx.fillRect(0, H * 0.51, W, 5); ctx.fillRect(0, H * 0.535, W, 5);
    drawDragon(ctx, W / 2, H * 0.9, { ...this.dragon, facing: 1, pose: this.pose, mood: 'happy', t: this.t, scale: Math.min(1.8, W / 280) });
    for (const it of this.items) {
      const k = Math.min(1, it.life / it.max);
      const s = this.d.size * (this.d.falling ? 1 : (0.6 + 0.4 * Math.min(1, (it.max - it.life) * 6)));
      if (!this.d.falling) { ctx.strokeStyle = `rgba(255,255,255,0.8)`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(it.x, it.y, s * 0.7, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke(); }
      emoji(ctx, this.d.target, it.x, it.y, s);
    }
    for (const f of this.fx) { ctx.globalAlpha = Math.min(1, f.life * 2); if (f.text) label(ctx, f.text, f.x, f.y, 20, '#ffd34d'); else { ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(f.x, f.y, 4, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    label(ctx, `${this.d.icon} ${this.d.name}`, W / 2, 36, 22);
    label(ctx, `Hits: ${this.hits}`, 70, 74, 18, '#ffd34d');
    label(ctx, `⏱ ${Math.max(0, Math.ceil(this.time))}`, W - 60, 74, 18);
    if (this.countdown > 0) { label(ctx, this.d.desc, W / 2, H * 0.3, 18); label(ctx, String(Math.ceil(this.countdown)), W / 2, H * 0.42, 70, '#ffd34d'); }
    if (this.done) { label(ctx, 'Great training!', W / 2, H * 0.3, 32, '#ffd34d'); label(ctx, `${this.hits} hits`, W / 2, H * 0.38, 24); label(ctx, 'Tap to finish', W / 2, H * 0.45, 16); }
  }
}

// ------------------------------------------------------------------ Mining
export class Mining {
  constructor(game, dragon, onEnd) {
    this.game = game; this.dragon = dragon; this.onEnd = onEnd; this.t = 0; this.need = Math.floor(rand(6, 10)); this.taps = 0; this.shake = 0; this.debris = []; this.gem = null; this.pose = 'idle'; this.poseT = 0;
  }
  tap() {
    if (this.gem) { if (this.t > this.gemAt + 0.6) this.end(); return; }
    this.taps++; this.shake = 0.15; sfx.hit(); this.pose = 'attack'; this.poseT = 0.2;
    for (let i = 0; i < 8; i++) this.debris.push({ x: rand(-30, 30), y: rand(-40, 0), vx: rand(-150, 150), vy: rand(-250, -80), life: 0.8 });
    if (this.taps >= this.need) { this.gem = pickWeighted(GEM_TABLE); this.gemAt = this.t; sfx.levelup(); }
  }
  end() { if (this.ended) return; this.ended = true; this.onEnd({ item: this.gem }); }
  update(dt) {
    this.t += dt; if (this.shake > 0) this.shake -= dt;
    if (this.poseT > 0) { this.poseT -= dt; if (this.poseT <= 0) this.pose = 'idle'; }
    for (const d of this.debris) { d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 600 * dt; d.life -= dt; }
    this.debris = this.debris.filter(d => d.life > 0);
  }
  draw(ctx) {
    const g = this.game, W = g.vw, H = g.vh; ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
    const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#6a5a8a'); bg.addColorStop(1, '#3a2f4a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 20; i++) { ctx.fillStyle = ['#5ad1ff', '#ff5a8a', '#7dff9a', '#ffd34d'][i % 4]; ctx.globalAlpha = 0.3 + 0.3 * Math.sin(this.t * 2 + i); ctx.beginPath(); ctx.arc((i * 137) % W, (i * 71) % (H * 0.6), 3, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    const cx = W / 2 + (this.shake > 0 ? rand(-6, 6) : 0), cy = H * 0.5;
    const k = this.taps / this.need;
    if (!this.gem) {
      ctx.fillStyle = '#5c544a'; ctx.beginPath(); ctx.moveTo(cx - 90, cy + 60); ctx.lineTo(cx - 80, cy - 20); ctx.lineTo(cx - 30, cy - 70); ctx.lineTo(cx + 40, cy - 60); ctx.lineTo(cx + 85, cy - 10); ctx.lineTo(cx + 90, cy + 60); ctx.fill();
      const grd = ctx.createLinearGradient(0, cy - 70, 0, cy + 60); grd.addColorStop(0, '#b0a698'); grd.addColorStop(1, '#73695d');
      ctx.fillStyle = grd; ctx.beginPath(); ctx.moveTo(cx - 82, cy + 55); ctx.lineTo(cx - 74, cy - 16); ctx.lineTo(cx - 28, cy - 62); ctx.lineTo(cx + 36, cy - 54); ctx.lineTo(cx + 78, cy - 8); ctx.lineTo(cx + 82, cy + 55); ctx.fill();
      ctx.strokeStyle = '#2a241e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      const cracks = [[[0, -60], [-10, -20], [8, 10], [-4, 50]], [[-70, 0], [-30, 5], [-10, -20]], [[75, -5], [40, 10], [8, 10]], [[-40, 50], [-20, 20]], [[50, 50], [30, 25], [8, 10]]];
      cracks.slice(0, Math.ceil(k * cracks.length)).forEach(cr => { ctx.beginPath(); cr.forEach(([x, y], i) => i ? ctx.lineTo(cx + x, cy + y) : ctx.moveTo(cx + x, cy + y)); ctx.stroke(); });
      for (const [gx, gy, col] of [[-30, -10, '#5ad1ff'], [25, -25, '#ff5a8a'], [30, 25, '#7dff9a']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx + gx, cy + gy - 9); ctx.lineTo(cx + gx + 6, cy + gy); ctx.lineTo(cx + gx, cy + gy + 8); ctx.lineTo(cx + gx - 6, cy + gy); ctx.fill(); }
      label(ctx, 'Tap the rock to dig out a gem!', W / 2, H * 0.15, 22);
      label(ctx, `${'⛏️'.repeat(1)} ${this.taps} / ${this.need}`, W / 2, H * 0.22, 18, '#ffd34d');
    } else {
      const it = ITEMS[this.gem]; const p = Math.min(1, (this.t - this.gemAt) * 3);
      ctx.fillStyle = `rgba(255,250,200,${0.3 * p})`; ctx.beginPath(); ctx.arc(cx, cy, 120 * p, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(this.t); ctx.strokeStyle = 'rgba(255,240,150,0.5)'; ctx.lineWidth = 6;
      for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(90 * p, 0); ctx.stroke(); } ctx.restore();
      emoji(ctx, it.icon, cx, cy, 70 * p);
      label(ctx, `You found ${it.name}!`, W / 2, H * 0.2, 26, '#ffd34d');
      label(ctx, `Worth ${it.sell} coins`, W / 2, H * 0.27, 18);
      label(ctx, 'Tap to continue', W / 2, H * 0.78, 16);
    }
    for (const d of this.debris) { ctx.fillStyle = '#8a7f72'; ctx.beginPath(); ctx.arc(cx + d.x, cy + d.y, 5, 0, 7); ctx.fill(); }
    if (this.dragon) drawDragon(ctx, W * 0.18, H * 0.92, { ...this.dragon, facing: 1, pose: this.gem ? 'happy' : this.pose, mood: 'happy', t: this.t, scale: Math.min(1.2, W / 400) });
  }
}

// ------------------------------------------------------------------ Hatching
export class Hatching {
  constructor(game, egg, onEnd) { this.game = game; this.egg = egg; this.onEnd = onEnd; this.t = 0; this.taps = 0; this.need = 6; this.wob = 0; this.burst = -1; this.pieces = []; }
  tap() {
    if (this.burst >= 0) { if (this.t - this.burst > 1.5) this.end(); return; }
    this.taps++; this.wob = 1; sfx.crack();
    if (this.taps >= this.need) {
      this.burst = this.t; sfx.hatch();
      for (let i = 0; i < 40; i++) { const a = rand(0, 6.28), s = rand(100, 380); this.pieces.push({ x: 0, y: -40, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 150, life: rand(1, 2), r: rand(0, 6), shell: i < 12 }); }
    }
  }
  end() { if (this.ended) return; this.ended = true; this.onEnd(); }
  update(dt) {
    this.t += dt; this.wob = Math.max(0, this.wob - dt * 2);
    for (const p of this.pieces) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.life -= dt; p.r += dt * 5; }
    this.pieces = this.pieces.filter(p => p.life > 0);
  }
  draw(ctx) {
    const g = this.game, W = g.vw, H = g.vh; ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
    const bg = ctx.createRadialGradient(W / 2, H * 0.55, 20, W / 2, H * 0.55, Math.max(W, H) * 0.7);
    bg.addColorStop(0, '#fff3c4'); bg.addColorStop(0.5, '#ffb86b'); bg.addColorStop(1, '#7a3b5a');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.68, sc = Math.min(3.2, W / 140, H / 200);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(this.t * 0.2);
    for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.max(W, H), -40); ctx.lineTo(Math.max(W, H), 40); ctx.fill(); }
    ctx.restore();
    if (this.burst < 0) {
      drawEgg(ctx, cx, cy, { ...this.egg, progress: 0.75 + this.taps / this.need * 0.25, t: this.t, wobble: 0.3 + this.wob, scale: sc, glow: true });
      label(ctx, 'Your egg is hatching!', W / 2, H * 0.15, 30, '#fff');
      label(ctx, `Tap the egg! ${'🥚'.repeat(Math.max(0, this.need - this.taps))}`, W / 2, H * 0.23, 20, '#ffe066');
    } else {
      const p = Math.min(1, (this.t - this.burst) * 1.5);
      ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - (this.t - this.burst) * 2)})`; ctx.fillRect(0, 0, W, H);
      drawDragon(ctx, cx, cy, { element: this.egg.element, shiny: this.egg.shiny, stage: 'hatchling', facing: 1, pose: 'happy', mood: 'happy', t: this.t, scale: sc * 1.1 * (0.5 + 0.5 * p) });
      label(ctx, this.egg.shiny ? '✨ A SHINY dragon! ✨' : 'Your dragon hatched!', W / 2, H * 0.15, 30, '#fff');
      if (this.t - this.burst > 1.5) label(ctx, 'Tap to continue', W / 2, H * 0.23, 18, '#ffe066');
    }
    for (const p of this.pieces) {
      ctx.save(); ctx.translate(cx + p.x, cy + p.y * 1); ctx.rotate(p.r); ctx.globalAlpha = Math.min(1, p.life);
      if (p.shell) { ctx.fillStyle = '#fff6e6'; ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(8, -4); ctx.lineTo(4, 7); ctx.lineTo(-6, 5); ctx.fill(); }
      else { ctx.fillStyle = ['#ffe066', '#ff8fb1', '#7fd6ff', '#9dff8a'][Math.floor(p.r * 3) % 4]; ctx.fillRect(-3, -3, 6, 6); }
      ctx.restore();
    }
  }
}
