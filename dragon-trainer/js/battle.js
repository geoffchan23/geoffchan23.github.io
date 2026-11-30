// Dragon Trainer — turn-based battles (Pokemon-style, element triangle, cooldown moves).
import { drawDragon, drawPlayer } from './art.js';
import { MOVES, ELEMENT_INFO, typeMult } from './data.js';
import { sfx, playMusic } from './audio.js';
import { resolveLook } from './world.js';

const wait = ms => new Promise(r => setTimeout(r, ms));
const rand = (a, b) => a + Math.random() * (b - a);

export function makeFighter(f) {
  return { ...f, hp: f.stats.hp, maxHp: f.stats.hp, cds: {}, mods: { atk: 0, def: 0, spd: 0 }, burn: 0, stun: false, dispHp: f.stats.hp };
}

export class Battle {
  // me/foe: {name, element, stage, shiny, level, stats, moves, bond?, trainer?, look?}
  constructor(game, me, foe, opts, onEnd) {
    this.game = game; this.me = makeFighter(me); this.foe = makeFighter(foe); this.opts = opts; this.onEnd = onEnd;
    this.time = 0; this.fx = []; this.shake = 0;
    this.off = { me: { x: 0, y: 0, pose: 'idle', flash: 0 }, foe: { x: 0, y: 0, pose: 'idle', flash: 0 } };
    this.intro = 1;
    this.busy = true;
    this.buildUI();
    playMusic('battle');
    this.run();
  }

  buildUI() {
    const el = document.createElement('div'); el.className = 'battle-ui';
    el.innerHTML = `
      <div class="hpcard foe"><div class="hp-name"></div><div class="hp-bar"><i></i></div><div class="hp-num"></div><div class="hp-status"></div></div>
      <div class="hpcard me"><div class="hp-name"></div><div class="hp-bar"><i></i></div><div class="hp-num"></div><div class="hp-status"></div></div>
      <div class="battle-bottom">
        <div class="battle-msg"></div>
        <div class="battle-moves"></div>
      </div>`;
    document.getElementById('overlay-root').appendChild(el);
    this.ui = el;
    this.refreshCards();
  }
  refreshCards() {
    for (const side of ['me', 'foe']) {
      const f = this[side], card = this.ui.querySelector('.hpcard.' + side);
      card.querySelector('.hp-name').innerHTML = `${ELEMENT_INFO[f.element].icon} ${f.name} <small>Lv ${f.level}</small>`;
      const pct = Math.max(0, f.dispHp / f.maxHp);
      const bar = card.querySelector('.hp-bar i'); bar.style.width = (pct * 100) + '%';
      bar.style.background = pct > 0.5 ? 'linear-gradient(#7ee36b,#3fb64a)' : pct > 0.2 ? 'linear-gradient(#ffe066,#f2b024)' : 'linear-gradient(#ff7a6b,#e0413a)';
      card.querySelector('.hp-num').textContent = side === 'me' ? `${Math.ceil(f.dispHp)} / ${f.maxHp}` : '';
      const st = [];
      for (const k of ['atk', 'def', 'spd']) if (f.mods[k]) st.push(`<span class="${f.mods[k] > 0 ? 'up' : 'down'}">${k.toUpperCase()} ${f.mods[k] > 0 ? '▲' : '▼'}</span>`);
      if (f.burn) st.push('<span class="down">🔥 Burn</span>');
      if (f.stun) st.push('<span class="down">💫 Stun</span>');
      card.querySelector('.hp-status').innerHTML = st.join('');
    }
  }
  msg(text) { this.ui.querySelector('.battle-msg').textContent = text; }
  showMoves(show) {
    const box = this.ui.querySelector('.battle-moves');
    box.innerHTML = '';
    if (!show) { box.classList.remove('show'); return; }
    box.classList.add('show');
    for (const id of this.me.moves) {
      const m = MOVES[id]; const cd = this.me.cds[id] || 0;
      const b = document.createElement('button');
      const el = m.el === 'normal' ? 'normal' : m.el;
      b.className = 'move-btn el-' + el;
      const eff = typeMult(m.el, this.foe.element);
      b.innerHTML = `<b>${m.name}</b><small>${m.power ? 'Power ' + m.power : (m.effect === 'heal' ? 'Heal' : 'Boost')}${m.power && eff > 1 ? ' · <em>Super!</em>' : m.power && eff < 1 ? ' · weak' : ''}</small>${cd ? `<span class="cd">Ready in ${cd}</span>` : ''}`;
      b.disabled = cd > 0;
      b.onclick = () => { sfx.tap(); this.choose(id); };
      box.appendChild(b);
    }
    if (this.opts.canFlee) {
      const r = document.createElement('button'); r.className = 'move-btn flee'; r.innerHTML = '<b>Run</b><small>Leave battle</small>';
      r.onclick = () => this.finish(false, true); box.appendChild(r);
    }
  }

  async run() {
    const foe = this.foe;
    this.msg(this.opts.trainer ? `${this.opts.trainer} wants to battle!` : `A wild battle begins!`);
    await wait(1300);
    this.msg(`${this.opts.trainer ? this.opts.trainer + ' sends out ' : ''}${foe.name}!`); sfx.roar();
    await wait(1000);
    this.msg(`Go, ${this.me.name}!`);
    await wait(900);
    this.intro = 0;
    this.prompt();
  }
  prompt() { this.busy = false; this.msg(`What will ${this.me.name} do?`); this.showMoves(true); }

  spd(f) { return f.stats.spd * this.mult(f.mods.spd); }
  mult(stage) { return Math.max(0.5, 1 + 0.25 * stage); }

  async choose(moveId) {
    if (this.busy) return; this.busy = true; this.showMoves(false);
    const foeMove = this.aiMove();
    const order = this.spd(this.me) >= this.spd(this.foe) ? [['me', moveId], ['foe', foeMove]] : [['foe', foeMove], ['me', moveId]];
    for (const [side, mv] of order) {
      const att = this[side], def = this[side === 'me' ? 'foe' : 'me'];
      if (att.hp <= 0 || def.hp <= 0) continue;
      await this.doMove(side, mv);
      if (def.hp <= 0) break;
    }
    // end of turn effects
    for (const side of ['me', 'foe']) {
      const f = this[side];
      for (const k in f.cds) if (f.cds[k] > 0) f.cds[k]--;
      if (f.hp > 0 && f.burn) {
        f.burn--; const d = Math.max(1, Math.round(f.maxHp * 0.06)); f.hp = Math.max(0, f.hp - d);
        this.msg(`${f.name} is hurt by its burn!`); this.off[side].flash = 0.3; await this.animateHp(); await wait(500);
      }
    }
    if (this.foe.hp <= 0) return this.faint('foe');
    if (this.me.hp <= 0) return this.faint('me');
    this.prompt();
  }

  aiMove() {
    const f = this.foe, me = this.me;
    const avail = f.moves.filter(id => !(f.cds[id] > 0));
    if (f.hp < f.maxHp * 0.35) { const h = avail.find(id => MOVES[id].effect === 'heal'); if (h && Math.random() < 0.7) return h; }
    const scored = avail.map(id => {
      const m = MOVES[id]; let s = m.power * typeMult(m.el, me.element) * (m.el === f.element ? 1.2 : 1) * (m.acc / 100);
      if (!m.power) s = (m.effect === 'heal') ? (f.hp < f.maxHp * 0.6 ? 40 : 0) : (f.mods[m.effect?.replace('Up', '')] >= 1 ? 5 : 30);
      return { id, s: s * rand(0.7, 1.3) };
    }).sort((a, b) => b.s - a.s);
    return (scored[0] || { id: 'tackle' }).id;
  }

  async doMove(side, id) {
    const m = MOVES[id], att = this[side], defSide = side === 'me' ? 'foe' : 'me', def = this[defSide];
    if (att.stun) { att.stun = false; this.msg(`${att.name} is stunned and can't move!`); this.refreshCards(); await wait(1000); return; }
    this.msg(`${att.name} used ${m.name}!`);
    if (m.cd) att.cds[id] = m.cd + 1;
    await this.lunge(side, m, id);
    if (Math.random() * 100 > m.acc) { this.msg(`${att.name}'s attack missed!`); sfx.whoosh(); await wait(900); return; }
    if (m.power) {
      const A = att.stats.atk * this.mult(att.mods.atk), D = def.stats.def * this.mult(def.mods.def);
      const lf = 2 * att.level / 5 + 2;
      const tm = typeMult(m.el, def.element);
      const stab = m.el === att.element ? 1.2 : 1;
      const critChance = 0.06 + (att.bond || 0) / 100 * 0.08;
      const crit = Math.random() < critChance;
      const dmg = Math.max(1, Math.round(((lf * m.power * A / D) / 18 + 2) * tm * stab * rand(0.85, 1) * (crit ? 1.5 : 1)));
      await this.projectile(side, m.el);
      def.hp = Math.max(0, def.hp - dmg);
      this.off[defSide].flash = 0.35; this.off[defSide].pose = 'hurt'; this.shake = 0.3; sfx.hit();
      this.floatDmg(defSide, dmg, crit);
      await this.animateHp();
      setTimeout(() => { this.off[defSide].pose = 'idle'; }, 500);
      if (crit) { this.msg('A critical hit!'); await wait(700); }
      if (tm > 1) { this.msg("It's super effective!"); await wait(800); }
      else if (tm < 1) { this.msg("It's not very effective..."); await wait(800); }
      if (m.effect && def.hp > 0 && Math.random() * 100 < (m.chance || 100)) await this.applyEffect(m.effect, att, def, side, defSide);
    } else {
      await this.applyEffect(m.effect, att, def, side, defSide);
    }
    this.refreshCards();
    await wait(300);
  }

  async applyEffect(e, att, def, side, defSide) {
    const aura = (s, color) => { for (let i = 0; i < 18; i++) this.fx.push({ kind: 'aura', side: s, x: rand(-30, 30), y: rand(-10, 10), vy: rand(-80, -40), life: rand(0.6, 1), color }); };
    switch (e) {
      case 'atkUp': att.mods.atk = Math.min(2, att.mods.atk + 1); aura(side, '#ff6b5a'); sfx.roar(); this.msg(`${att.name}'s attack rose!`); break;
      case 'defUp': att.mods.def = Math.min(2, att.mods.def + 1); aura(side, '#5aa8ff'); sfx.heal(); this.msg(`${att.name}'s defense rose!`); break;
      case 'spdUp': att.mods.spd = Math.min(2, att.mods.spd + 1); aura(side, '#ffe066'); sfx.zap(); this.msg(`${att.name}'s speed rose!`); break;
      case 'atkDown': def.mods.atk = Math.max(-2, def.mods.atk - 1); aura(defSide, '#9a8cff'); sfx.pet(); this.msg(`${def.name}'s attack fell!`); break;
      case 'defDown': def.mods.def = Math.max(-2, def.mods.def - 1); aura(defSide, '#9a8cff'); this.msg(`${def.name}'s defense fell!`); break;
      case 'spdDown': def.mods.spd = Math.max(-2, def.mods.spd - 1); aura(defSide, '#9a8cff'); this.msg(`${def.name} slowed down!`); break;
      case 'heal': { const h = Math.round(att.maxHp * 0.35); att.hp = Math.min(att.maxHp, att.hp + h); aura(side, '#7dff9a'); sfx.heal(); this.msg(`${att.name} healed ${h} HP!`); await this.animateHp(); break; }
      case 'burn': def.burn = 3; this.msg(`${def.name} was burned!`); break;
      case 'stun': def.stun = true; this.msg(`${def.name} is stunned!`); break;
    }
    this.refreshCards();
    await wait(900);
  }

  async lunge(side, m, id) {
    const o = this.off[side]; const dir = side === 'me' ? 1 : -1;
    o.pose = 'attack';
    const t0 = performance.now();
    if (m.el === 'normal' && m.power) sfx.whoosh();
    await new Promise(res => {
      const step = () => {
        const p = Math.min(1, (performance.now() - t0) / 350);
        const k = Math.sin(p * Math.PI);
        o.x = dir * k * (m.power && m.el === 'normal' ? 60 : 22); o.y = -k * (id === 'skydive' ? 40 : 6);
        if (p < 1) requestAnimationFrame(step); else res();
      }; step();
    });
    o.x = 0; o.y = 0; o.pose = 'idle';
  }
  async projectile(side, el) {
    if (el === 'normal') return;
    ({ fire: sfx.fire, water: sfx.splash, nature: sfx.whoosh, storm: sfx.zap })[el]?.();
    const p = { kind: 'proj', el, from: side, t: 0, dur: 0.5, life: 0.5 };
    this.fx.push(p);
    await wait(500);
    for (let i = 0; i < 16; i++) { const a = rand(0, 6.28), s = rand(40, 140); this.fx.push({ kind: 'spark', side: side === 'me' ? 'foe' : 'me', x: 0, y: -30, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.3, 0.6), color: ELEMENT_INFO[el].color }); }
  }
  floatDmg(side, n, crit) { this.fx.push({ kind: 'num', side, text: '-' + n, life: 1.2, y: -70, crit }); }
  async animateHp() {
    await new Promise(res => {
      const step = () => {
        let done = true;
        for (const s of ['me', 'foe']) { const f = this[s]; const d = f.hp - f.dispHp; if (Math.abs(d) > 0.3) { f.dispHp += d * 0.15; done = false; } else f.dispHp = f.hp; }
        this.refreshCards();
        if (!done) requestAnimationFrame(step); else res();
      }; step();
    });
  }

  async faint(side) {
    const f = this[side];
    this.off[side].fainted = true;
    this.msg(`${f.name} fainted!`);
    sfx.lose();
    await wait(1400);
    this.finish(side === 'foe');
  }
  finish(win, fled = false) {
    this.ui.remove();
    this.onEnd({ win, fled, hpLeft: this.me.hp / this.me.maxHp });
  }

  update(dt) {
    this.time += dt;
    if (this.shake > 0) this.shake -= dt;
    for (const s of ['me', 'foe']) if (this.off[s].flash > 0) this.off[s].flash -= dt;
    for (const f of this.fx) {
      f.life -= dt;
      if (f.kind === 'proj') f.t += dt;
      if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 200 * dt; }
      if (f.kind === 'aura') f.y += f.vy * dt;
      if (f.kind === 'num') f.y -= 40 * dt;
    }
    this.fx = this.fx.filter(f => f.life > 0);
  }

  positions(W, H) {
    const portrait = H > W;
    return portrait
      ? { me: { x: W * 0.3, y: H * 0.62 }, foe: { x: W * 0.72, y: H * 0.36 }, s: Math.min(W / 300, H / 520) }
      : { me: { x: W * 0.28, y: H * 0.7 }, foe: { x: W * 0.72, y: H * 0.47 }, s: Math.min(W / 560, H / 380) };
  }

  draw(ctx) {
    const g = this.game, W = g.vw, H = g.vh;
    ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
    const sk = this.shake > 0 ? rand(-4, 4) : 0;
    ctx.translate(sk, 0);
    // sky
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.5);
    sky.addColorStop(0, '#8fd3ff'); sky.addColorStop(1, '#d9f1ff');
    ctx.fillStyle = sky; ctx.fillRect(-10, 0, W + 20, H);
    // clouds
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 5; i++) { const cx = ((this.time * 8 + i * 230) % (W + 200)) - 100, cy = 40 + i * 23 % 80; ctx.beginPath(); ctx.ellipse(cx, cy, 40, 13, 0, 0, 7); ctx.ellipse(cx + 25, cy - 8, 26, 14, 0, 0, 7); ctx.fill(); }
    // stands with crowd
    const standTop = H * 0.2, standBot = H * 0.42;
    ctx.fillStyle = '#8a7d6c'; ctx.fillRect(-10, standTop, W + 20, standBot - standTop);
    for (let row = 0; row < 4; row++) {
      const y = standTop + 10 + row * (standBot - standTop - 10) / 4;
      ctx.fillStyle = row % 2 ? '#a39684' : '#978a78'; ctx.fillRect(-10, y + 10, W + 20, 6);
      for (let x = 8 + (row % 2) * 9; x < W; x += 18) {
        const bob = Math.abs(Math.sin(this.time * 6 + x * 0.3 + row)) * 3;
        const cols = ['#e85d4a', '#4a8fe8', '#f2c94c', '#6fcf97', '#bb6bd9', '#f2994a'];
        ctx.fillStyle = cols[(x * 7 + row * 3) % cols.length]; ctx.beginPath(); ctx.roundRect(x - 5, y + 2 - bob, 10, 10, 4); ctx.fill();
        ctx.fillStyle = '#f5d0a9'; ctx.beginPath(); ctx.arc(x, y - 2 - bob, 4, 0, 7); ctx.fill();
      }
    }
    // banners on wall
    ctx.fillStyle = '#6b5a48'; ctx.fillRect(-10, standBot - 4, W + 20, 12);
    for (let x = 30; x < W; x += 120) { ctx.fillStyle = x % 240 < 120 ? '#c94040' : '#4062c9'; ctx.beginPath(); ctx.moveTo(x, standBot + 8); ctx.lineTo(x + 24, standBot + 8); ctx.lineTo(x + 24, standBot + 40); ctx.lineTo(x + 12, standBot + 32); ctx.lineTo(x, standBot + 40); ctx.fill(); }
    // floor
    const fl = ctx.createLinearGradient(0, standBot, 0, H);
    fl.addColorStop(0, '#e6cf9c'); fl.addColorStop(1, '#d2b47a');
    ctx.fillStyle = fl; ctx.fillRect(-10, standBot + 8, W + 20, H);
    const P = this.positions(W, H);
    // platforms
    for (const side of ['me', 'foe']) {
      const p = P[side]; const r = (side === 'me' ? 95 : 80) * P.s;
      ctx.fillStyle = 'rgba(120,90,50,0.35)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.3, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 0.85, r * 0.25, 0, 0, 7); ctx.stroke();
    }
    // dragons
    for (const side of ['foe', 'me']) {
      const f = this[side], o = this.off[side], p = P[side];
      if (o.fainted) continue;
      const introOff = this.intro ? (side === 'me' ? -W : W) * 0 : 0;
      const sc = (side === 'me' ? 1.5 : 1.3) * P.s;
      ctx.save();
      if (o.flash > 0 && Math.floor(o.flash * 20) % 2 === 0) ctx.globalAlpha = 0.4;
      drawDragon(ctx, p.x + o.x * P.s + introOff, p.y + o.y * P.s, { element: f.element, stage: f.stage, shiny: f.shiny, facing: side === 'me' ? 1 : -1, pose: o.pose, mood: f.hp < f.maxHp * 0.25 ? 'sad' : 'happy', t: this.time + (side === 'me' ? 0 : 1.3), scale: sc });
      ctx.restore();
    }
    // trainers (small, behind)
    if (this.foe.look) drawPlayer(ctx, P.foe.x + 90 * P.s, P.foe.y - 10 * P.s, resolveLook(this.foe.look), { dir: 'left', t: this.time, scale: 1.1 * P.s });
    // fx
    for (const f of this.fx) {
      if (f.kind === 'proj') {
        const a = P[f.from], b = P[f.from === 'me' ? 'foe' : 'me'];
        const k = Math.min(1, f.t / f.dur);
        const x = a.x + (b.x - a.x) * k, y = (a.y - 40 * P.s) + (b.y - a.y) * k - Math.sin(k * Math.PI) * 40 * P.s;
        this.drawProj(ctx, f.el, x, y, k, a, b, P.s);
      } else if (f.kind === 'spark') {
        const p = P[f.side]; ctx.globalAlpha = Math.min(1, f.life * 3); ctx.fillStyle = f.color; ctx.beginPath(); ctx.arc(p.x + f.x, p.y + f.y * P.s, 4 * P.s, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      } else if (f.kind === 'aura') {
        const p = P[f.side]; ctx.globalAlpha = Math.min(1, f.life * 2); ctx.fillStyle = f.color;
        ctx.beginPath(); ctx.arc(p.x + f.x * P.s, p.y - 20 * P.s + f.y * P.s, 3.5 * P.s, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      } else if (f.kind === 'num') {
        const p = P[f.side]; ctx.globalAlpha = Math.min(1, f.life * 2);
        ctx.font = `800 ${(f.crit ? 30 : 24) * Math.max(0.8, P.s)}px Fredoka, sans-serif`; ctx.textAlign = 'center';
        ctx.lineWidth = 5; ctx.strokeStyle = '#3a1d0a'; ctx.strokeText(f.text, p.x, p.y + f.y * P.s); ctx.fillStyle = f.crit ? '#ffd34d' : '#fff'; ctx.fillText(f.text, p.x, p.y + f.y * P.s);
        ctx.globalAlpha = 1;
      }
    }
  }
  drawProj(ctx, el, x, y, k, a, b, s) {
    const t = this.time;
    if (el === 'fire') {
      for (let i = 0; i < 6; i++) { const kk = Math.max(0, k - i * 0.04); ctx.fillStyle = i ? `rgba(255,${120 + i * 20},40,${0.7 - i * 0.1})` : '#fff3b0'; ctx.beginPath(); ctx.arc(x - (b.x - a.x) * i * 0.04, y + (i * 2), (14 - i * 1.6) * s, 0, 7); ctx.fill(); }
    } else if (el === 'water') {
      for (let i = 0; i < 7; i++) { ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.fillStyle = 'rgba(80,180,255,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + Math.sin(t * 10 + i) * 14 * s - i * 8 * s, y + Math.cos(t * 9 + i * 2) * 10 * s, (6 + i % 3 * 2) * s, 0, 7); ctx.fill(); ctx.stroke(); }
    } else if (el === 'nature') {
      for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(x + Math.sin(i * 1.7) * 18 * s - i * 6 * s, y + Math.cos(i * 2.3) * 14 * s); ctx.rotate(t * 12 + i); ctx.fillStyle = i % 2 ? '#5cc85a' : '#8ee06a'; ctx.beginPath(); ctx.ellipse(0, 0, 9 * s, 4 * s, 0, 0, 7); ctx.fill(); ctx.restore(); }
    } else if (el === 'storm') {
      ctx.strokeStyle = '#fff59d'; ctx.lineWidth = 4 * s; ctx.lineJoin = 'round'; ctx.beginPath();
      const sx = a.x, sy = a.y - 40 * s; ctx.moveTo(sx, sy);
      for (let i = 1; i <= 8; i++) { const kk = i / 8 * k; ctx.lineTo(sx + (b.x - sx) * kk + rand(-12, 12) * s, sy + (b.y - 40 * s - sy) * kk + rand(-12, 12) * s); }
      ctx.stroke(); ctx.strokeStyle = '#a77bff'; ctx.lineWidth = 1.5 * s; ctx.stroke();
    }
  }
}
