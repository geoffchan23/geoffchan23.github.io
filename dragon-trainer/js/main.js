// Dragon Trainer — main controller: scenes, HUD, home, shops, menus, progression.
import * as ST from './state.js';
import { S, now, hatched, ageDays, stage, level, mood, isUnlocked, hasUpgrade, addCoins, spend, addItem, hasItem, questProgress, addBond, addXp, save, saveSoon } from './state.js';
import { ITEMS, MOVES, UPGRADES, WARDROBE, LEAGUES, UNLOCKS, ELEMENT_INFO, STAGE_TABLE, MARKET_STOCK, EGG_SECONDS, LIFESPAN_DAYS, DAY_MS, HOUR_MS, MIN_MS, STREAK_REWARDS, TIPS, HOARD_TAP_DAILY } from './data.js';
import { drawDragon, drawEgg, drawPlayer, drawPig, drawPigSit, drawNPC, preloadSprites, ELEMENTS, dragonSize } from './sprites.js';
import { World, MAPS } from './world.js';
import { weakTo, STARTER_MOVES } from './data.js';
import { Battle } from './battle.js';
import { Fishing, Training, Mining, Hatching, DRILLS } from './minigames.js';
import { initInput, input } from './input.js';
import { canPoke, lookOption, dragonOptions, useDragon, objKey } from './interact.js';
import { npcLine } from './npcs.js';
import { loadImage, BASE } from './mapcore.js';
const BG = {}; const peekBg = k => BG[k];
export function loadBackgrounds() { return Promise.all(['home', 'arena', 'fishing', 'training', 'mine'].map(k => loadImage(`${BASE}bg/${k}.webp`).then(i => { BG[k] = i; }))); }
window.__bg = BG;
import { initAudio, sfx, playMusic, stopMusic, setMuted } from './audio.js';

const $ = (s, el = document) => el.querySelector(s);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const fmtTime = ms => { ms = Math.max(0, ms); const m = Math.ceil(ms / MIN_MS); if (m < 60) return `${m}m`; const hh = Math.floor(m / 60); if (hh < 24) return `${hh}h ${m % 60}m`; return `${Math.floor(hh / 24)}d ${hh % 24}h`; };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

// ======================================================================= Game
const game = {
  canvas: null, ctx: null, dpr: 1, vw: 0, vh: 0, zoom: 2,
  scene: 'title', world: null, sub: null, home: null, last: 0,
};
window.__game = game;

function resize() {
  const c = game.canvas;
  game.dpr = Math.min(window.devicePixelRatio || 1, 2);
  game.vw = innerWidth; game.vh = innerHeight;
  c.width = Math.round(game.vw * game.dpr); c.height = Math.round(game.vh * game.dpr);
  c.style.width = game.vw + 'px'; c.style.height = game.vh + 'px';
  const z = Math.max(1.2, Math.min(game.vw / 360, game.vh / 400, 2.6));
  const changed = Math.abs(z - game.zoom) > 0.05;
  game.zoom = z;
  if (changed && game.world) game.world.resize();
}

// ---------------------------------------------------------------- UI helpers
const recentToasts = new Map();
game.toast = (msg, ms = 2600) => {
  const nowMs = performance.now();
  if (recentToasts.has(msg) && nowMs - recentToasts.get(msg) < ms + 800) return; // same message already showing
  recentToasts.set(msg, nowMs);
  const box = $('#toasts'); while (box.children.length >= 3) box.firstChild.remove();
  const t = h(`<div class="toast">${msg}</div>`); box.appendChild(t);
  setTimeout(() => t.classList.add('out'), ms); setTimeout(() => t.remove(), ms + 400);
};
let speechTimer = 0;
game.say = (name, line, npc) => {
  const box = $('#speech'); box.classList.add('show');
  $('.sp-name', box).textContent = name; $('.sp-text', box).textContent = line;
  const cv = $('canvas', box); const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 60, 60);
  let has = true;
  if (npc === 'pig') drawPig(c, 30, 52, { scale: 1.3 });
  else if (npc) drawNPC(c, npc, 30, 58, { scale: 1.1 });
  else if (S && S.dragon && hatched() && name === S.dragon.name) { const sz = dragonSize(S.dragon.element, stage().id, 1); drawDragon(c, 30, 56, { element: S.dragon.element, shiny: S.dragon.shiny, stage: stage().id, pose: 'happy', mood: 'happy', t: 0.2, scale: Math.min(52 / sz.w, 50 / sz.h), shadow: false }); }
  else has = false;
  cv.style.display = has ? '' : 'none';
  sfx.blip(); clearTimeout(speechTimer); speechTimer = setTimeout(() => box.classList.remove('show'), 4200);
};
function closeSpeech() { $('#speech').classList.remove('show'); }

let panelStack = [];
function openPanel({ title, icon = '', body, cls = '', onClose, wide = false }) {
  input.enabled = false;
  const p = h(`<div class="panel-wrap"><div class="panel ${cls} ${wide ? 'wide' : ''}"><div class="panel-head"><span class="panel-icon">${icon}</span><h2>${title}</h2><button class="x" aria-label="Close">✕</button></div><div class="panel-body"></div></div></div>`);
  const b = $('.panel-body', p);
  if (typeof body === 'string') b.innerHTML = body; else if (body) b.appendChild(body);
  const close = () => { p.remove(); panelStack = panelStack.filter(x => x !== p); if (!panelStack.length) input.enabled = true; onClose && onClose(); sfx.tap(); };
  $('.x', p).onclick = close;
  p.addEventListener('pointerdown', e => { if (e.target === p) close(); });
  p.close = close; p.body = b;
  $('#overlay-root').appendChild(p); panelStack.push(p);
  sfx.blip();
  return p;
}
function closeAllPanels() { for (const p of [...panelStack]) p.close(); }

function celebrate({ title, text, icon = '🎉', dragon = false, button = 'Yay!', onClose }) {
  const body = h(`<div class="celebrate"><div class="cel-icon">${icon}</div>${dragon ? '<canvas class="cel-dragon" width="360" height="300"></canvas>' : ''}<p>${text}</p><button class="btn big primary">${button}</button></div>`);
  const p = openPanel({ title, icon: '', body, cls: 'cel-panel', onClose });
  const openedAt = performance.now();
  $('button', body).onclick = () => { if (performance.now() - openedAt > 600) p.close(); };
  if (dragon) {
    const cv = $('.cel-dragon', body), c = cv.getContext('2d'); let t = 0;
    const loop = () => { if (!cv.isConnected) return; t += 1 / 60; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 180, 150); drawDragon(c, 90, 138, { element: S.dragon.element, shiny: S.dragon.shiny, stage: stage().id, facing: 1, pose: 'happy', mood: 'happy', t, scale: 1.25 }); requestAnimationFrame(loop); };
    loop();
  }
  confetti();
  sfx.levelup();
  return p;
}
function confetti() {
  const root = $('#confetti');
  for (let i = 0; i < 60; i++) {
    const c = h(`<i style="left:${rand(0, 100)}%;background:${pick(['#ffd34d', '#ff6b8b', '#5ad1ff', '#7dff9a', '#b57be0'])};animation-delay:${rand(0, 0.5)}s;animation-duration:${rand(1.8, 3)}s;transform:rotate(${rand(0, 360)}deg)"></i>`);
    root.appendChild(c); setTimeout(() => c.remove(), 3600);
  }
}
function coinFly(n) { const el = $('#hud-coins'); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); if (n) game.toast(`🪙 +${n} coins`, 1400); sfx.coin(); }

function portrait(canvas, opts) {
  const c = canvas.getContext('2d'); const w = canvas.width, hh = canvas.height;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, hh);
  const sc = opts.fit || 1;
  if (!S.dragon) return;
  if (!hatched()) drawEgg(c, w / 2, hh * 0.92, { element: S.dragon.element, shiny: S.dragon.shiny, progress: S.dragon.egg.progress / EGG_SECONDS, t: opts.t || 0, wobble: 0.1, scale: sc });
  else {
    const sz = dragonSize(S.dragon.element, stage().id, 1);
    const fit = Math.min(w * 0.86 / sz.w, hh * 0.84 / sz.h) * (opts.zoom || 1);
    drawDragon(c, w / 2, hh * 0.94, { element: S.dragon.element, shiny: S.dragon.shiny, stage: stage().id, facing: 1, pose: opts.pose || 'idle', mood: mood(), t: opts.t || 0, scale: fit, shadow: false });
  }
}

// ---------------------------------------------------------------- HUD
function updateHUD() {
  if (!S) return;
  $('#hud-coins b').textContent = S.player.coins.toLocaleString();
  const ql = questLine(); const qe = $('#hud-quest'); qe.textContent = ql; qe.style.display = ql && (game.scene === 'world' || game.scene === 'home') ? '' : 'none';
  const d = S.dragon;
  const chip = $('#hud-dragon');
  if (!d) { chip.style.display = 'none'; return; }
  chip.style.display = '';
  if (!hatched()) {
    $('.hd-name', chip).textContent = 'Mystery Egg';
    $('.hd-sub', chip).textContent = `Hatching: ${Math.floor(d.egg.progress / EGG_SECONDS * 100)}%`;
    $('.hd-bars', chip).innerHTML = `<div class="bar egg"><i style="width:${d.egg.progress / EGG_SECONDS * 100}%"></i></div>`;
  } else {
    const age = ageDays();
    $('.hd-name', chip).innerHTML = `${d.name} <small>Lv ${level()}</small>`;
    $('.hd-sub', chip).textContent = `${stage().name} · ${Math.floor(age)} yr${Math.floor(age) === 1 ? '' : 's'}`;
    const n = d.needs;
    const bar = (k, ic) => `<div class="bar ${k} ${n[k] < 25 ? 'low' : ''}" title="${k}"><span>${ic}</span><i style="width:${n[k]}%"></i></div>`;
    $('.hd-bars', chip).innerHTML = bar('hunger', '🍖') + bar('fun', '😊') + bar('energy', '⚡') + bar('clean', '🫧');
  }
  const qn = (S.daily.quests || []).filter(q => q.p >= q.n && !q.claimed).length + (ST.dailyGiftAvailable() ? 1 : 0);
  $('#hud-bag .dot').style.display = qn ? '' : 'none';
}
let portraitT = 0;
function updatePortrait(dt) {
  portraitT += dt;
  const cv = $('#hud-dragon canvas');
  if (game.ready && S && S.dragon && cv) portrait(cv, { t: portraitT, fit: 1.05 });
}

// ======================================================================= Scenes
function setScene(name) {
  game.scene = name;
  document.body.dataset.scene = name;
  $('#controls').style.display = name === 'world' ? '' : 'none';
  $('#home-actions').style.display = name === 'home' ? '' : 'none';
  $('#hud').style.display = (name === 'world' || name === 'home') ? '' : 'none';
}

game.travel = (mapId, tx, ty) => {
  fade(() => {
    game.world.enter(mapId, tx, ty);
    playMusic(MAPS[mapId].music);
    showAreaName(MAPS[mapId].name);
  });
};
function fade(fn) {
  const f = $('#fade'); f.classList.add('on');
  setTimeout(() => { fn(); setTimeout(() => f.classList.remove('on'), 60); }, 260);
}
function showAreaName(name) {
  const el = $('#area-name'); el.textContent = name; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
}

function goOutside() {
  if (hatched() && S.dragon.asleep) { S.dragon.asleep = false; game.toast(`${S.dragon.name} wakes up, ready for a walk!`); }
  fade(() => {
    setScene('world');
    game.world.enter('village', 356, 694);
    game.world.player.dir = 'down';
    playMusic('village');
    showAreaName('Emberhold Village');
    if (!S.seen.tutorial.outside) {
      S.seen.tutorial.outside = true;
      if (!hatched() && !S.story.gloves) S.story.gloves = 1;
      setTimeout(() => game.say('Chief Halvard', hatched() ? `Welcome outside! Your dragon will follow you everywhere. Visit the Market to buy food!` : `Two jobs while your egg warms up! 1) Ask Truffles the pig (in the pen right here) to sit on your egg. 2) Baby dragons BURP FIRE! Get fire-proof gloves from Sunniva the Tailor.`, 'chief'), 700);
    }
  });
}
function goHome() {
  fade(() => { setScene('home'); playMusic('home'); game.home.enter(); });
}

// ======================================================================= Home scene
class Home {
  constructor() { this.t = 0; this.anim = null; this.fx = []; this.ball = null; this.wob = 0; this.petCd = 0; }
  enter() { this.anim = null; this.fx = []; renderHomeActions(); this.layout(); }
  layout() {
    // painted room (1536x864): nest at (760,640), hoard at (1250,505). Cover-fit, centred on the nest.
    const W = game.vw, H = game.vh, IW = 1536, IH = 864;
    const s = Math.max(W / IW, H / IH);
    let ox = W / 2 - 760 * s; ox = Math.min(0, Math.max(W - IW * s, ox));
    let oy = H * 0.7 - 650 * s; oy = Math.min(0, Math.max(H - IH * s, oy));
    this.bg = { s, ox, oy, w: IW * s, h: IH * s };
    const P = (x, y) => ({ x: ox + x * s, y: oy + y * s });
    this.floorY = P(0, 500).y;
    this.nest = P(760, 655);
    this.hoard = P(1250, 525);
    this.hoardOn = this.hoard.x > 30 && this.hoard.x < W - 30;
    if (!this.hoardOn) this.hoard = { x: W - 70, y: this.nest.y - 10 };
    this.sc = s * 2.6;
  }
  dragonPos() { return { x: this.nest.x, y: this.nest.y - 6 * this.sc }; }
  tap(x, y) {
    const d = S.dragon; if (!d) return;
    const sc = this.sc;
    // hoard
    if (Math.hypot(x - this.hoard.x, y - (this.hoard.y - 18 * sc)) < 40 * sc) return this.tapHoard();
    const dp = this.dragonPos();
    if (Math.hypot(x - dp.x, y - (dp.y - 25 * sc)) < 40 * sc) {
      if (!hatched()) {
        this.wob = 1; sfx.tap();
        const e = d.egg; e.tapBonus = e.tapBonus || 0;
        if (e.tapBonus < 45) { e.tapBonus += 1; e.progress = Math.min(EGG_SECONDS, e.progress + 1); }
        this.heart(dp.x + rand(-20, 20), dp.y - 50 * sc, pick(['💕', '✨', '💛']));
        return;
      }
      if (d.asleep) { game.toast('Shh... your dragon is sleeping. 💤'); return; }
      petDragon(); this.anim = { kind: 'pet', t: 0.8 };
      this.heart(dp.x, dp.y - 50 * sc);
    }
  }
  tapHoard() {
    const n = ST.collectHoard();
    const tapped = ST.hoardTap();
    if (n > 0) { coinFly(n); this.coinBurst(Math.min(30, n)); }
    else if (tapped) { coinFly(0); this.coinBurst(2); this.fx.push({ x: this.hoard.x, y: this.hoard.y - 50 * this.sc, vx: 0, vy: -50, life: 0.9, text: '+1' }); }
    else game.toast(`The hoard is resting. It refills over time! (${HOARD_TAP_DAILY} taps per day)`);
    updateHUD();
  }
  coinBurst(n) { for (let i = 0; i < n; i++) this.fx.push({ x: this.hoard.x, y: this.hoard.y - 20 * this.sc, vx: rand(-120, 120), vy: rand(-260, -120), g: 500, life: 1, coin: true }); }
  heart(x, y, g = '❤️') { for (let i = 0; i < 4; i++) this.fx.push({ x: x + rand(-15, 15), y, vx: rand(-20, 20), vy: rand(-80, -40), life: 1.2, glyph: g }); }
  play(kind) { this.anim = { kind, t: kind === 'sleep' ? 0 : 2.2, max: 2.2 }; if (kind === 'play') this.ball = { x: this.nest.x - 120 * this.sc / 2, y: this.nest.y - 60, vx: 140, vy: -200 }; }
  update(dt) {
    this.t += dt; this.wob = Math.max(0, this.wob - dt * 2); this.petCd -= dt;
    if (this.anim && this.anim.t > 0) { this.anim.t -= dt; if (this.anim.t <= 0) this.anim = null; }
    for (const f of this.fx) { f.x += f.vx * dt; f.y += f.vy * dt; if (f.g) f.vy += f.g * dt; f.life -= dt; }
    this.fx = this.fx.filter(f => f.life > 0);
    if (this.ball) {
      const b = this.ball; b.vy += 600 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y > this.nest.y) { b.y = this.nest.y; b.vy *= -0.75; }
      if (!this.anim) this.ball = null;
    }
    if (this.anim?.kind === 'bath' && Math.random() < 0.5) { const dp = this.dragonPos(); this.fx.push({ x: dp.x + rand(-40, 40) * this.sc / 2, y: dp.y - rand(0, 50) * this.sc / 2, vx: rand(-10, 10), vy: rand(-60, -20), life: 1, bubble: rand(3, 8) }); }
    // hatch check
    if (S.dragon && !hatched() && S.dragon.egg.progress >= EGG_SECONDS && !game.sub) startHatch();
  }
  draw(ctx) {
    const W = game.vw, H = game.vh, sc = this.sc, t = this.t;
    ctx.setTransform(game.dpr, 0, 0, game.dpr, 0, 0);
    const hour = new Date(now()).getHours();
    const night = hour >= 20 || hour < 7;
    const big = hasUpgrade('longhouse');
    if (!this.bgImg) { this.bgImg = peekBg('home'); }
    if (this.bgImg) ctx.drawImage(this.bgImg, this.bg.ox, this.bg.oy, this.bg.w, this.bg.h);
    else { ctx.fillStyle = '#8c5e3a'; ctx.fillRect(0, 0, W, H); }
    const n = this.nest;
    // badges hang on the wall
    ctx.font = `${Math.round(26 * this.bg.s * 1.6)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center';
    S.league.badges.forEach((b, i) => { const lg = LEAGUES.find(l => l.id === b); ctx.fillText(lg.badge.icon, this.bg.ox + (560 + i * 60) * this.bg.s, this.bg.oy + 460 * this.bg.s); });
    // toy box, bath, post
    ctx.font = `${30 * sc / 2}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    if (hasUpgrade('toybox')) ctx.fillText('🧸', W * 0.08 + 20, H * 0.9);
    if (hasUpgrade('bath')) ctx.fillText('♨️', W * 0.3, H * 0.94);
    if (hasUpgrade('post')) ctx.fillText('🪵', W * 0.68, H * 0.95);
    if (!this.hoardOn) this.drawHoard(ctx, this.hoard.x, this.hoard.y, sc);
    else this.drawHoardLabel(ctx, this.hoard.x, this.hoard.y, sc);
    // dragon / egg
    const d = S.dragon;
    if (d) {
      const dp = this.dragonPos();
      if (!hatched()) {
        if (d.egg.lamp) this.drawLamp(ctx, dp.x, dp.y, sc);
        const pigOn = d.egg.pigUntil > now();
        drawEgg(ctx, dp.x, dp.y, { element: d.element, shiny: d.shiny, progress: d.egg.progress / EGG_SECONDS, t, wobble: (d.egg.progress / EGG_SECONDS > 0.8 ? 0.4 : 0.08) + this.wob, scale: sc * 0.9, glow: d.egg.lamp });
        if (pigOn) { const eh = 46 * sc * 0.9; drawPigSit(ctx, dp.x, dp.y - eh * 0.42, { h: eh * 1.55, t }); ctx.font = `700 ${Math.round(13 * sc / 1.6)}px Fredoka`; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#4a2f1a'; ctx.fillStyle = '#ffe9a8'; const lbl = '🐷 Truffles is keeping your egg warm!'; ctx.strokeText(lbl, dp.x, dp.y - eh * 2.15); ctx.fillText(lbl, dp.x, dp.y - eh * 2.15); }
      } else {
        let pose = 'idle';
        if (d.asleep) pose = 'sleep';
        if (this.anim) pose = { eat: 'eat', play: 'happy', bath: 'happy', pet: 'happy', train: 'attack' }[this.anim.kind] || pose;
        let ox = 0;
        if (this.anim?.kind === 'play' && this.ball) ox = (this.ball.x - dp.x) * 0.5;
        const dsc = sc * 1.05;
        drawDragon(ctx, dp.x + ox, dp.y, { element: d.element, shiny: d.shiny, stage: stage().id, facing: this.ball && this.ball.x < dp.x ? -1 : 1, pose, mood: mood(), t, scale: dsc });
        if (d.asleep) { ctx.font = `700 ${14 * sc / 1.5}px Fredoka`; ctx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; ctx.globalAlpha = 1 - ph; ctx.fillText('z', dp.x + 30 * sc / 1.5 + ph * 30, dp.y - 60 * sc / 1.5 - ph * 50); } ctx.globalAlpha = 1; }
        if (this.anim?.kind === 'eat' && this.anim.food) { const k = 1 - this.anim.t / this.anim.max; ctx.font = `${26 * sc / 1.5}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.globalAlpha = Math.max(0, 1 - k * 1.3); ctx.fillText(ITEMS[this.anim.food].icon, dp.x + 40 * (1 - k), dp.y - 30 * sc / 1.5 - Math.sin(k * 3) * 20); ctx.globalAlpha = 1; }
        if (this.ball) { ctx.fillStyle = '#ff5a5a'; ctx.beginPath(); ctx.arc(this.ball.x, this.ball.y - 10, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(this.ball.x - 3, this.ball.y - 13, 3, 0, 7); ctx.fill(); }
        if (mood() === 'sick') { ctx.font = `${22 * sc / 1.5}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.fillText('🤒', dp.x + 50 * sc / 1.5, dp.y - 80 * sc / 1.5 + Math.sin(t * 3) * 3); }
      }
    }
    // night tint
    if (night) { ctx.fillStyle = 'rgba(20,20,70,0.35)'; ctx.fillRect(0, 0, W, H); const g = ctx.createRadialGradient(W * 0.17, this.floorY, 10, W * 0.17, this.floorY, hasUpgrade('fireplace') ? 260 : 0.1); g.addColorStop(0, 'rgba(255,150,60,0.35)'); g.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (d?.asleep) { ctx.fillStyle = 'rgba(10,10,40,0.35)'; ctx.fillRect(0, 0, W, H); }
    // fx
    for (const f of this.fx) {
      ctx.globalAlpha = Math.min(1, f.life * 2);
      if (f.glyph) { ctx.font = `${18 * sc / 1.5}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.fillText(f.glyph, f.x, f.y); }
      else if (f.coin) { ctx.fillStyle = '#ffd34d'; ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(f.x, f.y, 7, 7 * Math.abs(Math.cos(f.life * 10)), 0, 0, 7); ctx.fill(); ctx.stroke(); }
      else if (f.bubble) { ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.fillStyle = 'rgba(180,230,255,0.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(f.x, f.y, f.bubble, 0, 7); ctx.fill(); ctx.stroke(); }
      else if (f.text) { ctx.font = '800 18px Fredoka'; ctx.lineWidth = 4; ctx.strokeStyle = '#4a2f1a'; ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = '#ffd34d'; ctx.fillText(f.text, f.x, f.y); }
      ctx.globalAlpha = 1;
    }
  }
  drawHoardLabel(ctx, x, y, sc) {
    const s = sc / 1.5, st = S.hoard.stored, cap = ST.hoardTier().cap, full = st / cap;
    if (st >= 1) { const a = (Math.sin(this.t * 4) + 1) / 2; ctx.fillStyle = `rgba(255,255,200,${a})`; ctx.beginPath(); ctx.arc(x + 20 * s, y - 30 * s, 4 * s, 0, 7); ctx.fill(); }
    ctx.font = `700 ${Math.max(11, 11 * s)}px Fredoka`; ctx.textAlign = 'center';
    const txt = `🪙 ${Math.floor(st)} / ${cap}`; const w = ctx.measureText(txt).width + 16;
    ctx.fillStyle = full >= 1 ? 'rgba(200,60,40,0.92)' : 'rgba(40,25,10,0.8)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y + 10 * s, w, 20, 10); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(txt, x, y + 10 * s + 14);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = `600 ${Math.max(10, 9 * s)}px Fredoka`; ctx.fillText(full >= 1 ? 'Full! Tap to collect' : 'Dragon Hoard (tap!)', x, y + 10 * s + 34);
  }
  drawNest(ctx, x, y, sc) {
    const s = sc / 1.4, fancy = hasUpgrade('nest');
    ctx.fillStyle = 'rgba(40,20,5,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + 4, 70 * s, 18 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = fancy ? '#e8d6b0' : '#b88a3e'; ctx.beginPath(); ctx.ellipse(x, y - 4 * s, 66 * s, 20 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = fancy ? '#a35d8a' : '#7a5526'; ctx.beginPath(); ctx.ellipse(x, y - 8 * s, 50 * s, 12 * s, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = fancy ? '#fff' : '#e0b25a'; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; const r1 = 52 * s, r2 = 68 * s; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r1, y - 4 * s + Math.sin(a) * r1 * 0.3); ctx.lineTo(x + Math.cos(a + 0.2) * r2, y - 4 * s + Math.sin(a + 0.2) * r2 * 0.3); ctx.stroke(); }
    if (fancy) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; ctx.fillStyle = ['#ff8fb1', '#7fd6ff', '#ffe066'][i % 3]; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 60 * s, y - 4 * s + Math.sin(a) * 18 * s, 10 * s, 3 * s, a, 0, 7); ctx.fill(); }
  }
  drawHoard(ctx, x, y, sc) {
    const s = sc / 1.5; const tier = (['chest', 'vault', 'hoard'].filter(hasUpgrade).length);
    const st = S.hoard.stored, cap = ST.hoardTier().cap, full = st / cap;
    ctx.fillStyle = 'rgba(40,20,5,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 44 * s, 10 * s, 0, 0, 7); ctx.fill();
    // coin pile scales with stored
    const pile = 12 + full * 22 + tier * 6;
    ctx.fillStyle = '#c99a1e'; ctx.beginPath(); ctx.ellipse(x, y, (30 + tier * 6) * s, pile * 0.55 * s, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.ellipse(x, y - 2 * s, (27 + tier * 6) * s, pile * 0.5 * s, 0, Math.PI, 0); ctx.fill();
    for (let i = 0; i < 10 + tier * 4; i++) { const a = i * 2.4, r = (i * 7) % (24 + tier * 6); ctx.fillStyle = i % 3 ? '#ffe680' : '#f2b705'; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * s, y - 6 * s - Math.abs(Math.sin(a)) * pile * 0.35 * s, 5 * s, 3 * s, 0, 0, 7); ctx.fill(); }
    if (tier >= 1) { // chest
      ctx.fillStyle = '#7a4a22'; ctx.beginPath(); ctx.roundRect(x - 22 * s, y - 34 * s - pile * 0.3 * s, 44 * s, 26 * s, 5 * s); ctx.fill();
      ctx.fillStyle = '#c9952e'; ctx.fillRect(x - 22 * s, y - 26 * s - pile * 0.3 * s, 44 * s, 4 * s); ctx.fillRect(x - 3 * s, y - 34 * s - pile * 0.3 * s, 6 * s, 26 * s);
    }
    if (tier >= 2) { for (const [gx, col] of [[-30, '#5ad1ff'], [28, '#ff5a8a'], [-12, '#7dff9a']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + gx * s, y - 16 * s); ctx.lineTo(x + (gx + 6) * s, y - 8 * s); ctx.lineTo(x + gx * s, y); ctx.lineTo(x + (gx - 6) * s, y - 8 * s); ctx.fill(); } }
    if (tier >= 3) { ctx.font = `${22 * s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.fillText('👑', x, y - 44 * s - pile * 0.3 * s); }
    // sparkle when it has coins
    if (st >= 1) { const a = (Math.sin(this.t * 4) + 1) / 2; ctx.fillStyle = `rgba(255,255,220,${a})`; ctx.beginPath(); ctx.arc(x + 14 * s, y - pile * 0.5 * s, 3 * s, 0, 7); ctx.fill(); }
    // label
    ctx.font = `700 ${Math.max(11, 12 * s)}px Fredoka`; ctx.textAlign = 'center';
    const txt = `🪙 ${Math.floor(st)} / ${cap}`;
    const w = ctx.measureText(txt).width + 16;
    ctx.fillStyle = full >= 1 ? 'rgba(200,60,40,0.9)' : 'rgba(40,25,10,0.75)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y + 10 * s, w, 20, 10); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(txt, x, y + 10 * s + 14);
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = `600 ${Math.max(10, 10 * s)}px Fredoka`; ctx.fillText(full >= 1 ? 'Full! Tap to collect' : 'Dragon Hoard (tap!)', x, y + 10 * s + 34);
  }
  drawLamp(ctx, x, y, sc) {
    // standing heat lamp beside the nest, arm reaching over the egg
    const s = sc / 1.4, px = x + 95 * s, ly = y - 100 * s;
    ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px, y + 6 * s); ctx.lineTo(px, ly - 14 * s); ctx.quadraticCurveTo(px, ly - 28 * s, x + 20 * s, ly - 22 * s); ctx.lineTo(x, ly - 16 * s); ctx.stroke();
    ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.ellipse(px, y + 6 * s, 16 * s, 5 * s, 0, 0, 7); ctx.fill();
    const g = ctx.createRadialGradient(x, ly, 4, x, y - 20 * s, 110 * s); g.addColorStop(0, 'rgba(255,190,90,0.5)'); g.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 14 * s, ly); ctx.lineTo(x - 80 * s, y + 10 * s); ctx.lineTo(x + 80 * s, y + 10 * s); ctx.lineTo(x + 14 * s, ly); ctx.fill();
    ctx.fillStyle = '#5e4330'; ctx.beginPath(); ctx.moveTo(x - 18 * s, ly); ctx.lineTo(x - 8 * s, ly - 16 * s); ctx.lineTo(x + 8 * s, ly - 16 * s); ctx.lineTo(x + 18 * s, ly); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.ellipse(x, ly + 1, 9 * s, 4 * s, 0, 0, 7); ctx.fill();
  }
  drawFireplace(ctx, x, y, sc) {
    const s = sc / 1.6;
    ctx.fillStyle = '#7c7368'; ctx.beginPath(); ctx.roundRect(x - 50 * s, y - 90 * s, 100 * s, 92 * s, 8 * s); ctx.fill();
    ctx.fillStyle = '#5f574d'; ctx.fillRect(x - 58 * s, y - 96 * s, 116 * s, 12 * s);
    ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.moveTo(x - 32 * s, y); ctx.lineTo(x - 32 * s, y - 40 * s); ctx.arc(x, y - 40 * s, 32 * s, Math.PI, 0); ctx.lineTo(x + 32 * s, y); ctx.fill();
    for (let i = 0; i < 5; i++) { const fh = (30 + Math.sin(this.t * 10 + i * 2) * 8) * s; ctx.fillStyle = ['#ff6b2d', '#ffb02e', '#ffe066'][i % 3]; ctx.beginPath(); ctx.ellipse(x + (i - 2) * 9 * s, y - fh / 2 - 4 * s, 7 * s, fh / 2, 0, 0, 7); ctx.fill(); }
  }
}

// ---------------------------------------------------------------- Home action buttons
function renderHomeActions() {
  const bar = $('#home-actions'); bar.innerHTML = '';
  const d = S.dragon; if (!d) return;
  const btn = (icon, label, fn, opts = {}) => {
    const b = h(`<button class="act ${opts.cls || ''}" ${opts.disabled ? 'disabled' : ''}><span class="ai">${icon}</span><span class="al">${label}</span>${opts.sub ? `<span class="as">${opts.sub}</span>` : ''}</button>`);
    b.onclick = () => { initAudio(); fn(); };
    bar.appendChild(b);
  };
  const t = now();
  if (!hatched()) {
    const e = d.egg, R = ST.ready;
    btn('🤲', 'Rock', eggRock, { disabled: !R(e.rockReadyAt), sub: !R(e.rockReadyAt) ? fmtTime(e.rockReadyAt - t) : '+15s' });
    btn('🎵', 'Sing', eggSing, { disabled: !R(e.singReadyAt), sub: !R(e.singReadyAt) ? fmtTime(e.singReadyAt - t) : '+30s' });
    btn('💡', e.lamp ? 'Lamp On' : 'Heat Lamp', eggLamp, { disabled: e.lamp, sub: e.lamp ? '1.5× speed' : '30 🪙' });
    btn('🪨', 'Stones', eggStones, { disabled: e.stonesUsed >= 2, sub: `${S.inventory.stones || 0} owned` });
    const pigOn = e.pigUntil > t, pigReady = R(e.pigReadyAt);
    btn('🐷', pigOn ? 'Truffles' : 'Get Truffles!', () => game.toast(pigOn ? `🐷 Truffles is sitting on your egg! ${fmtTime(e.pigUntil - t)} left.` : !pigReady ? `🐷 Truffles is napping in her pen. Ready in ${fmtTime(e.pigReadyAt - t)}.` : '🐷 Go OUTSIDE: Truffles is in the pig pen right next to your house. Walk up to her and press A!'), { sub: pigOn ? 'Sitting!' : pigReady ? '1.5× faster!' : 'Napping', cls: pigOn || !pigReady ? '' : 'pulse' });
  } else {
    btn('🍖', 'Feed', openFeed, { disabled: d.asleep });
    btn('⚽', 'Play', doPlay, { disabled: d.asleep });
    btn('🛁', 'Bath', doBath, { disabled: d.asleep });
    btn(d.asleep ? '☀️' : '💤', d.asleep ? 'Wake' : 'Sleep', doSleep);
    btn('📊', 'Dragon', () => openBag('dragon'));
  }
  btn('🚪', 'Outside', goOutside, { cls: 'go' });
}
function eggRock() {
  const e = S.dragon.egg; if (!ST.ready(e.rockReadyAt)) return;
  e.progress = Math.min(EGG_SECONDS, e.progress + 15); e.rockReadyAt = now() + 30000;
  game.home.wob = 2; sfx.tap(); game.home.heart(game.home.nest.x, game.home.nest.y - 80, '✨');
  game.toast('🤲 You gently rock the egg. It wiggles happily!'); save(); renderHomeActions();
}
function eggSing() {
  const e = S.dragon.egg; if (!ST.ready(e.singReadyAt)) return;
  e.progress = Math.min(EGG_SECONDS, e.progress + 30); e.singReadyAt = now() + 90000;
  sfx.lullaby(); game.home.heart(game.home.nest.x, game.home.nest.y - 80, '🎵'); game.home.heart(game.home.nest.x, game.home.nest.y - 90, '🎶');
  game.toast('🎵 You sing a dragon lullaby. Something inside the egg is listening...'); save(); renderHomeActions();
}
function eggLamp() {
  const e = S.dragon.egg; if (e.lamp) return;
  if (!spend(30)) { sfx.error(); game.toast('You need 30 coins. Try fishing at the docks!'); return; }
  e.lamp = true; sfx.buy(); updateHUD(); game.toast('💡 Heat lamp on! Your egg will hatch 1.5× faster.'); save(); renderHomeActions();
}
function eggStones() {
  const e = S.dragon.egg;
  if (!hasItem('stones')) { game.toast('🪨 Buy Warm Stones at the Market (12 coins).'); return; }
  if (e.stonesUsed >= 2) return;
  addItem('stones', -1); e.stonesUsed++; e.progress = Math.min(EGG_SECONDS, e.progress + 60);
  sfx.buy(); game.toast('🪨 Toasty! The warm stones make the egg glow. (−1 minute)'); save(); renderHomeActions();
}

function petDragon() {
  const d = S.dragon; if (!d || !hatched()) return;
  sfx.pet();
  if (game.home.petCd > 0) return; game.home.petCd = 0.8;
  d.needs.fun = Math.min(100, d.needs.fun + 3); addBond(1); questProgress('pet'); saveSoon(); updateHUD();
  if (ageDays() < 4 && Math.random() < 0.18) setTimeout(dragonBurp, 500);
}
game.petDragon = petDragon;

function openFeed() {
  const foods = Object.entries(S.inventory).filter(([id, n]) => n > 0 && ITEMS[id]?.effect);
  const body = h(`<div><p class="hint">Tap a food to feed ${S.dragon.name}. Favorite foods give bonus fun! 💛</p><div class="grid items"></div></div>`);
  const grid = $('.grid', body);
  if (!foods.length) grid.innerHTML = `<p class="empty">No food! Visit the <b>Market</b> in the village, or catch fish at the docks. 🎣</p>`;
  for (const [id, n] of foods) {
    const it = ITEMS[id]; const e = it.effect;
    const eff = Object.entries(e).map(([k, v]) => ({ hunger: '🍖', fun: '😊', energy: '⚡', cure: '💊', xp: '⭐' }[k] + (k === 'cure' ? '' : '+' + v))).join(' ');
    const c = h(`<button class="item"><span class="ii">${it.icon}</span><b>${it.name}</b><small>${eff}</small><span class="cnt">×${n}</span></button>`);
    c.onclick = () => {
      const r = ST.feed(id);
      if (!r) return;
      if (r.full) { game.toast(`${S.dragon.name} is too full right now!`); return; }
      p.close(); sfx.chomp(); game.home.play('eat'); game.home.anim.food = id;
      if (r.fav) { setTimeout(() => { sfx.happy(); game.toast(`💛 ${S.dragon.name} LOVES ${it.name}! It's their favorite!`); game.home.heart(game.home.nest.x, game.home.nest.y - 80, '💛'); }, 900); }
      if (id === 'herbs') game.toast(`🌱 ${S.dragon.name} feels much better!`);
      if (r.leveled) onLevelUp();
      updateHUD();
    };
    grid.appendChild(c);
  }
  const p = openPanel({ title: 'Feed', icon: '🍖', body });
}
function doPlay() {
  const d = S.dragon;
  if (d.needs.energy < 10) { game.toast(`${d.name} is too tired to play. Time for a nap! 💤`); return; }
  const gain = hasUpgrade('toybox') ? 30 : 20;
  d.needs.fun = Math.min(100, d.needs.fun + gain); d.needs.energy = Math.max(0, d.needs.energy - 8); d.needs.hunger = Math.max(0, d.needs.hunger - 4);
  addBond(1); questProgress('play'); const lv = addXp(4); game.home.play('play'); sfx.happy(); save(); updateHUD();
  if (lv) onLevelUp();
}
function doBath() {
  const d = S.dragon;
  d.needs.clean = 100;
  if (hasUpgrade('bath')) d.needs.fun = Math.min(100, d.needs.fun + 20); else d.needs.fun = Math.max(0, d.needs.fun - 3);
  questProgress('bath'); addBond(1); game.home.play('bath'); sfx.splash(); save(); updateHUD();
  game.toast(hasUpgrade('bath') ? '♨️ Ahh, the hot spring! Squeaky clean and happy.' : `🫧 Scrub scrub! ${d.name} is sparkly clean (but not a fan of baths).`);
}
function doSleep() {
  const d = S.dragon; d.asleep = !d.asleep; save(); renderHomeActions(); updateHUD();
  game.toast(d.asleep ? `💤 Goodnight, ${d.name}. Energy refills while sleeping.` : `☀️ Good morning, ${d.name}!`);
}

function onLevelUp() {
  sfx.levelup();
  game.toast(`⭐ ${S.dragon.name} reached level ${level()}!`, 3200);
}

// ======================================================================= Actions from world
game.action = (id, obj) => {
  initAudio();
  closeSpeech();
  switch (id) {
    case 'home': goHome(); break;
    case 'market': openMarket(); break;
    case 'tailor': openTailor(); break;
    case 'sage': openSage(); break;
    case 'carpenter': openCarpenter(); break;
    case 'arena': openArena(); break;
    case 'jobs': openBag('jobs'); break;
    case 'training': openTraining(); break;
    case 'fish': startFishing(obj); break;
    case 'pig': pigAction(); break;
    case 'forage': forage(obj); break;
    case 'mine': mine(obj); break;
    case 'hermit': game.say('Mossbeard', npcLine('hermit'), 'hermit'); break;
    case 'poke': poke(obj); break;
  }
};
// ---------------------------------------------------------------- talking to villagers (+ story quests)
const FISH_IDS = ['fish', 'minnow', 'herring', 'salmon', 'eel', 'goldcarp'];
function fishCount() { return FISH_IDS.reduce((n, id) => n + (S.inventory[id] || 0), 0); }
game.talk = n => {
  const g = S.story;
  if (n.id === 'chief' && !g.gloves) { g.gloves = 1; save(); return game.say(n.name, 'Listen, little trainer: baby dragons BURP FIRE when they\'re excited! Ask Sunniva the Tailor for fire-proof gloves. She\'s outside her shop by the plaza.', n.id); }
  if (n.id === 'tailor' && g.gloves && g.gloves < 3) {
    if (g.gloves === 1) { g.gloves = 2; save(); return game.say(n.name, 'Fire-proof gloves? Smart! I line them with fish scales. Bring me 2 fish from the docks and I\'ll sew them right up!', n.id); }
    if (fishCount() >= 2) {
      let need = 2; for (const id of FISH_IDS) while (need && (S.inventory[id] || 0) > 0) { addItem(id, -1); need--; }
      g.gloves = 3; S.player.gloves = true; addCoins(20); save(); updateHUD();
      return celebrate({ title: 'Fire-Proof Gloves!', icon: '🧤', text: 'Sunniva stitches you a pair of shiny fish-scale gloves. Now when your baby dragon burps fire, your fingers stay safe! (+20 coins for being prepared)' });
    }
    return game.say(n.name, `Still need ${2 - fishCount()} more fish! Old Knut fishes at the end of the dock. Press A at the fishing spot!`, n.id);
  }
  game.say(n.name, npcLine(n.id, n.lines || []), n.id);
};
export function questLine() {
  const g = S.story;
  if (g.gloves === 1) return '🧤 Find Sunniva the Tailor near the plaza';
  if (g.gloves === 2) return `🧤 Bring Sunniva 2 fish (${Math.min(2, fishCount())}/2)`;
  return '';
}
game.questTarget = id => (id === 'chief' && !S.story.gloves) || (id === 'tailor' && (S.story.gloves === 1 || (S.story.gloves === 2 && fishCount() >= 2)));

// ---------------------------------------------------------------- poke anything
function poke(o) {
  const key = objKey(game.world.map.id, o, game.world.map.objects.indexOf(o));
  const look = lookOption(o), dopts = dragonOptions(o);
  const runLook = () => { const r = look.run(key); if (r) { game.say(r.who, r.text); if (r.coins) coinFly(r.coins); } updateHUD(); };
  const runDragon = opt => {
    const r = useDragon(o, key, opt);
    game.world.dragonFx(o, r.fx); game.say(r.who, r.text);
    if (r.fx && r.fx !== 'bonk') { const lv = addXp(3); if (lv) onLevelUp(); }
    updateHUD(); save();
  };
  if (!dopts.length) return look ? runLook() : null;
  const body = h(`<div class="poke-menu"></div>`);
  const p = openPanel({ title: 'What do you want to do?', icon: '❔', body });
  const add = (label, fn, cls = '') => { const b = h(`<button class="btn big wide ${cls}">${label}</button>`); b.onclick = () => { p.close(); fn(); }; body.appendChild(b); };
  if (look) add(look.label, runLook);
  for (const opt of dopts) add(opt.label, () => runDragon(opt), 'primary');
}

// ---------------------------------------------------------------- baby dragon burps
const BURPS = { fire: ['🔥', 'FWOOMP! A ball of fire'], water: ['💦', 'HIC-SPLOOSH! A jet of water'], nature: ['🍃', 'PFFT! A blast of leaves'], storm: ['⚡', 'BZZZT! A crackle of lightning'], frost: ['❄️', 'BRRRP! A puff of frost'], stone: ['🪨', 'HUP! A spray of pebbles'], cloud: ['💨', 'POOF! A gust of wind'], moth: ['✨', 'HIC! A cloud of moon dust'], pixie: ['🌸', 'TEE-HEE! A burst of glitter'], swamp: ['🟤', 'BLORP! A glob of mud'] };
game.burp = () => dragonBurp();
function dragonBurp() {
  const d = S.dragon; if (!d || !hatched() || d.asleep || ageDays() >= 4) return;
  const [emo, what] = BURPS[d.element] || BURPS.fire;
  if (game.scene === 'world') game.world.burpFx(emo, !S.player.gloves); else if (game.scene === 'home') game.home.heart(game.home.nest.x + 40, game.home.nest.y - 120, emo);
  sfx.roar();
  if (S.player.gloves) { addBond(1); game.toast(`${emo} ${what} shoots out of ${d.name}'s mouth! Your fire-proof gloves block it. Good catch! 🧤`, 3200); }
  else {
    const food = Object.keys(S.inventory).find(id => ITEMS[id]?.type === 'food' && S.inventory[id] > 0);
    if (food && Math.random() < 0.5) { addItem(food, -1); game.toast(`${emo} ${what} hits your bag! Your ${ITEMS[food].name} is ruined. (Fire-proof gloves would have helped...)`, 3800); }
    else { const n = Math.min(S.player.coins, 3); addCoins(-n); game.toast(`${emo} ${what} hits your hands! OUCH! You drop ${n} coins. (Sunniva the Tailor makes fire-proof gloves!)`, 3800); }
    updateHUD();
  }
  save();
}

game.pickup = (kind, m) => {
  if (kind === 'mushroom') { addItem('mushroom', 1); questProgress('forage'); game.world.sparkle(m.x, m.y - 10, 8, '#ff6b5a'); game.toast('🍄 You found a Mushroom!'); sfx.coin(); }
  else {
    if (Math.random() < 0.7) { const n = Math.floor(rand(10, 45)); addCoins(n); coinFly(n); game.world.floatText(m.x, m.y - 20, '+' + n); }
    else { const g = pick(['amber', 'amber', 'sapphire', 'emerald']); addItem(g, 1); game.toast(`✨ You found a ${ITEMS[g].name}!`); sfx.levelup(); }
    game.world.sparkle(m.x, m.y - 10, 14);
  }
  updateHUD(); save();
};

function pigAction() {
  const t = now(), d = S.dragon;
  if (d && !hatched()) {
    const e = d.egg;
    if (e.pigUntil > t) { game.toast(`🐷 Truffles is already at home keeping your egg warm! (${fmtTime(e.pigUntil - t)} left)`); return; }
    if (!ST.ready(e.pigReadyAt)) { game.say('Truffles', `Oink... zzz... (Truffles is napping. Ask again in ${fmtTime(e.pigReadyAt - t)}.)`, 'pig'); return; }
    e.pigUntil = t + 3 * MIN_MS; e.pigReadyAt = t + 6 * MIN_MS; save();
    sfx.happy(); game.world.hearts(500, 610, 6, '💕');
    game.say('Truffles', 'OINK OINK! 🐷 Truffles trots to your house and plops her big round bottom right on top of your egg. Hatching is 1.5× faster for 3 minutes! Go home and see!', 'pig');
    return;
  }
  sfx.pet(); game.world.hearts(game.world.player.x, game.world.player.y - 40, 4, '💕');
  const k = ST.dateKey();
  if (S.seen.tutorial.pigGift !== k && Math.random() < 0.5) {
    S.seen.tutorial.pigGift = k; addItem('mushroom', 1); game.say('Truffles', 'Oink oink! 🐷 (Truffles snuffles in the dirt... and finds you a Mushroom! 🍄)', 'pig'); save();
  } else game.say('Truffles', pick(['Oink! 🐷 (Truffles wiggles her curly tail.)', 'Snort snort! (Truffles loves belly rubs.)', 'Oink? (Truffles wants to know if the dragon wants to play.)']), 'pig');
};

function forage(o) {
  const f = S.forage; const t = now();
  if (!ST.ready(f.bushes[o.id])) { game.toast(`🫐 No berries yet. They'll grow back in ${fmtTime(f.bushes[o.id] - t)}.`); return; }
  const n = Math.floor(rand(2, 5));
  addItem('berry', n); questProgress('forage', n);
  f.bushes[o.id] = t + 2 * HOUR_MS;
  let extra = '';
  if (Math.random() < 0.15) { addItem('dragonnip', 1); extra = ' and some Dragon-nip 🌿'; }
  game.world.sparkle(o.x, o.y - 20, 12, '#6a6cf0');
  game.toast(`🫐 You picked ${n} Wild Berries${extra}!`); sfx.coin(); save();
}
function mine(o) {
  const f = S.forage, k = ST.dateKey();
  if (f.rocks[o.id] === k && !ST.FAST()) { game.toast('⛏️ This rock is all mined out. Gems sparkle again tomorrow!'); return; }
  startSub(new Mining(game, subDragon(), res => {
    endSub();
    if (res?.item) { f.rocks[o.id] = k; addItem(res.item, 1); S.collection.gems[res.item] = (S.collection.gems[res.item] || 0) + 1; S.stats.gemsMined++; questProgress('mine'); if (hatched()) addXp(6); save(); game.toast(`💎 ${ITEMS[res.item].name} added to your bag! Sell it at the Market.`); }
  }));
}
function subDragon() { return hatched() ? { element: S.dragon.element, shiny: S.dragon.shiny, stage: stage().id } : null; }

function startFishing(o) {
  const hr = new Date(now()).getHours();
  startSub(new Fishing(game, { night: hr >= 20 || hr < 6, pond: game.world.map.id === 'forest', dragon: subDragon() }, res => {
    endSub();
    if (res?.item) {
      addItem(res.item, 1); S.collection.fish[res.item] = (S.collection.fish[res.item] || 0) + 1; S.stats.fishCaught++;
      if (res.item !== 'boot') questProgress('fish');
      if (hatched()) addXp(3);
      save(); updateHUD();
    }
  }));
}

// ---------------------------------------------------------------- sub-scenes
function startSub(scene) { input.enabled = false; game.prevScene = game.scene; game.sub = scene; setScene('mini'); }
function endSub() { game.sub = null; input.enabled = true; setScene(game.prevScene || 'world'); if (game.scene === 'home') renderHomeActions(); updateHUD(); }

function startHatch() {
  const d = S.dragon;
  startSub(new Hatching(game, { element: d.element, shiny: d.shiny }, () => {
    endSub();
    d.hatchedAt = now(); d.lastTick = now(); d.lastStage = 'hatchling';
    save();
    askName();
  }));
  playMusic('home');
}
function askName() {
  const d = S.dragon;
  const sugg = { fire: ['Ember', 'Blaze', 'Cinder', 'Sparky', 'Toasty'], water: ['Splash', 'Puddle', 'Bubbles', 'Wave', 'Misty'], nature: ['Sprout', 'Clover', 'Mossy', 'Pebble', 'Fern'], storm: ['Zap', 'Bolt', 'Thunder', 'Zippy', 'Nimbus'] }[d.element];
  const body = h(`<div class="name-form"><canvas width="300" height="240"></canvas><p>What will you name your ${ELEMENT_INFO[d.element].name} dragon?</p><input maxlength="14" placeholder="Dragon name" value="${pick(sugg)}"><div class="chips">${sugg.map(s => `<button class="chip">${s}</button>`).join('')}</div><button class="btn big primary">That's the one!</button></div>`);
  const inp = $('input', body);
  body.querySelectorAll('.chip').forEach(c => c.onclick = () => { inp.value = c.textContent; sfx.tap(); });
  const cv = $('canvas', body), c = cv.getContext('2d'); let t = 0;
  const loop = () => { if (!cv.isConnected) return; t += 1 / 60; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 150, 120); drawDragon(c, 75, 112, { element: d.element, shiny: d.shiny, stage: 'hatchling', facing: 1, pose: 'happy', mood: 'happy', t, scale: 2 }); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  const p = openPanel({ title: 'Name Your Dragon', icon: '🐉', body });
  $('.x', p).style.display = 'none';
  const openedAt = performance.now();
  $('.btn', body).onclick = () => {
    if (performance.now() - openedAt < 900) return; // ignore leftover taps from the hatch
    const name = inp.value.trim().slice(0, 14) || sugg[0];
    d.name = name; ST.rollDaily(); S.daily.date = ''; ST.rollDaily(); save();
    p.remove(); panelStack = panelStack.filter(x => x !== p); input.enabled = true;
    renderHomeActions(); updateHUD();
    celebrate({ title: `Welcome, ${name}!`, icon: d.shiny ? '✨' : '🐣', dragon: true, text: `${name} is 0 years old. Dragons grow one year older every real day and live for ${LIFESPAN_DAYS} years. Feed, pet, bathe and walk ${name} every day! New places unlock as ${name} grows.`, button: "Let's go!" });
  };
}

// ======================================================================= Shops & menus
function shopHeader(npcName, npc, line) {
  const el = h(`<div class="shop-head"><canvas width="120" height="120"></canvas><div><b>${npcName}</b><p>${line}</p></div></div>`);
  const c = $('canvas', el).getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); drawNPC(c, npc, 30, 58, { scale: 1.15 });
  return el;
}
const SHOPKEEPERS = {
  market: { name: 'Gerta', look: 'gerta' },
  tailor: { name: 'Sven the Tailor', look: 'tailor' },
  sage: { name: 'Sage Runa', look: 'sage' },
  carpenter: { name: 'Hilda the Builder', look: 'miner' },
  arena: { name: 'Arena Master Bjorn', look: 'arena' },
  training: { name: 'Coach Ingrid', look: 'ylva' },
};

function openMarket(tab = 'buy') {
  const k = SHOPKEEPERS.market;
  const body = h(`<div></div>`);
  body.appendChild(shopHeader(k.name, k.look, hatched() ? `Hungry dragon? I've got just the thing!` : `Buying for an egg? Warm Stones help it hatch faster!`));
  const tabs = h(`<div class="tabs"><button data-t="buy">Buy</button><button data-t="sell">Sell</button></div>`); body.appendChild(tabs);
  const list = h(`<div class="grid items"></div>`); body.appendChild(list);
  const render = () => {
    tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    list.innerHTML = '';
    if (tab === 'buy') {
      for (const id of MARKET_STOCK) {
        const it = ITEMS[id]; const locked = it.day > 0 && (!hatched() || ageDays() < it.day);
        const eff = it.effect ? Object.entries(it.effect).map(([k, v]) => ({ hunger: '🍖', fun: '😊', energy: '⚡', cure: '💊 cure', xp: '⭐' }[k] + (k === 'cure' ? '' : '+' + v))).join(' ') : (it.desc || '');
        const c = h(`<button class="item ${locked ? 'locked' : ''}"><span class="ii">${locked ? '🔒' : it.icon}</span><b>${it.name}</b><small>${locked ? `Unlocks at age ${it.day}` : eff}</small><span class="price">🪙 ${it.price}</span>${S.inventory[id] ? `<span class="cnt">×${S.inventory[id]}</span>` : ''}</button>`);
        c.onclick = () => { if (locked) return sfx.error(); if (!spend(it.price)) { sfx.error(); game.toast('Not enough coins! Try fishing or foraging.'); return; } addItem(id, 1); sfx.buy(); updateHUD(); render(); };
        list.appendChild(c);
      }
    } else {
      const items = Object.entries(S.inventory).filter(([id, n]) => n > 0 && ITEMS[id]?.sell > 0);
      if (!items.length) list.innerHTML = `<p class="empty">Nothing to sell. Bring me fish 🐟, berries 🫐, mushrooms 🍄 and gems 💎!</p>`;
      for (const [id, n] of items) {
        const it = ITEMS[id];
        const c = h(`<div class="item sell"><span class="ii">${it.icon}</span><b>${it.name}</b><small>×${n} · 🪙 ${it.sell} each</small><div class="row"><button class="btn sm">Sell 1</button><button class="btn sm primary">Sell all</button></div></div>`);
        const [one, all] = c.querySelectorAll('button');
        const sell = q => { addItem(id, -q); addCoins(it.sell * q); questProgress('sell', q); coinFly(it.sell * q); updateHUD(); save(); render(); };
        one.onclick = () => sell(1); all.onclick = () => sell(S.inventory[id]);
        list.appendChild(c);
      }
    }
  };
  tabs.onclick = e => { if (e.target.dataset.t) { tab = e.target.dataset.t; sfx.tap(); render(); } };
  render();
  openPanel({ title: 'Market', icon: '🧺', body, wide: true });
}

function openTailor() {
  const k = SHOPKEEPERS.tailor;
  const body = h(`<div class="tailor"></div>`);
  body.appendChild(shopHeader(k.name, k.look, 'New costumes are being sewn right now: ninjas, knights, heroes, space suits and more. Come back soon!'));
  const wrap = h(`<div class="tailor-main"><canvas class="preview" width="240" height="280"></canvas><div class="opts"><p>Tap ${S.player.name} to spin around!</p></div></div>`); body.appendChild(wrap);
  const cv = $('.preview', wrap), c = cv.getContext('2d'); let t = 0; let dirI = 0; const dirs = ['down', 'right', 'up', 'left'];
  cv.onclick = () => { dirI = (dirI + 1) % 4; sfx.tap(); };
  const loop = () => { if (!cv.isConnected) return; t += 1 / 60; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 120, 140); drawPlayer(c, 60, 128, S.player.look, { dir: dirs[dirI], walking: true, t, scale: 2.3 }); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  openPanel({ title: 'Tailor', icon: '🧵', body, wide: true });
}
function swatchRow(label, colors, cur, onPick) {
  const row = h(`<div class="opt-row"><label>${label}</label><div class="swatches"></div></div>`);
  for (const col of colors) { const s = h(`<button class="sw ${col === cur ? 'on' : ''}" style="background:${col}"></button>`); s.onclick = () => { sfx.tap(); onPick(col); }; $('.swatches', row).appendChild(s); }
  return row;
}
function choiceRow(label, choices, cur, onPick) {
  const row = h(`<div class="opt-row"><label>${label}</label><div class="choices"></div></div>`);
  for (const ch of choices) { const s = h(`<button class="ch ${ch.id === cur ? 'on' : ''}">${ch.name}</button>`); s.onclick = () => { sfx.tap(); onPick(ch.id); }; $('.choices', row).appendChild(s); }
  return row;
}

function openSage() {
  const k = SHOPKEEPERS.sage; const d = S.dragon;
  const body = h(`<div></div>`);
  body.appendChild(shopHeader(k.name, k.look, `Every scroll holds a move. Your dragon may carry four into battle. Tap a learned move to equip it.`));
  const eq = h(`<div class="equipped"></div>`); body.appendChild(eq);
  const list = h(`<div class="grid moves"></div>`); body.appendChild(list);
  const render = () => {
    eq.innerHTML = `<label>Battle moves (${d.equipped.length}/4)</label><div class="eq-row">${d.equipped.map(id => `<span class="mv el-${MOVES[id].el}">${MOVES[id].name}</span>`).join('')}</div>`;
    list.innerHTML = '';
    const ids = Object.keys(MOVES).filter(id => MOVES[id].el === 'normal' || MOVES[id].el === d.element).sort((a, b) => MOVES[a].price - MOVES[b].price);
    for (const id of ids) {
      const m = MOVES[id]; const owned = d.moves.includes(id); const locked = ageDays() < m.day; const on = d.equipped.includes(id);
      const c = h(`<button class="move ${owned ? 'owned' : ''} ${on ? 'on' : ''} ${locked && !owned ? 'locked' : ''} el-${m.el}">
        <b>${m.name}</b><small>${m.el === 'normal' ? 'Normal' : ELEMENT_INFO[m.el].icon + ' ' + ELEMENT_INFO[m.el].name} · ${m.power ? 'Power ' + m.power : 'Effect'}${m.cd ? ' · rests ' + m.cd : ''}</small>
        <p>${m.desc}</p><span class="price">${owned ? (on ? '✅ Equipped' : 'Tap to equip') : locked ? `🔒 Age ${m.day}` : '🪙 ' + m.price}</span></button>`);
      c.onclick = () => {
        if (owned) {
          if (on) { if (d.equipped.length <= 1) return; d.equipped = d.equipped.filter(x => x !== id); }
          else { if (d.equipped.length >= 4) { game.toast('Only 4 moves at a time. Tap an equipped move to remove it first.'); return; } d.equipped.push(id); }
          sfx.tap(); save(); render(); return;
        }
        if (locked) return sfx.error();
        if (!spend(m.price)) { sfx.error(); game.toast('Not enough coins! Win battles or sell gems.'); return; }
        d.moves.push(id); if (d.equipped.length < 4) d.equipped.push(id);
        sfx.levelup(); game.toast(`📖 ${d.name} learned ${m.name}!`); updateHUD(); save(); render();
      };
      list.appendChild(c);
    }
  };
  render();
  openPanel({ title: "Sage's Scroll Hut", icon: '📖', body, wide: true });
}

function openCarpenter() {
  const k = SHOPKEEPERS.carpenter;
  const body = h(`<div></div>`);
  body.appendChild(shopHeader(k.name, k.look, 'A cozy home makes a happy dragon! Every upgrade shows up in your house.'));
  const list = h(`<div class="grid items"></div>`); body.appendChild(list);
  const render = () => {
    list.innerHTML = '';
    for (const [id, u] of Object.entries(UPGRADES)) {
      const owned = hasUpgrade(id); const locked = ageDays() < u.day || (u.requires && !hasUpgrade(u.requires));
      const c = h(`<button class="item up ${owned ? 'owned' : ''} ${locked && !owned ? 'locked' : ''}"><span class="ii">${u.icon}</span><b>${u.name}</b><small>${u.desc}</small><span class="price">${owned ? '✅ Built' : locked ? (u.requires && !hasUpgrade(u.requires) ? `🔒 Needs ${UPGRADES[u.requires].name}` : `🔒 Age ${u.day}`) : '🪙 ' + u.price.toLocaleString()}</span></button>`);
      c.onclick = () => {
        if (owned || locked) return;
        if (!spend(u.price)) { sfx.error(); game.toast(`You need ${(u.price - S.player.coins).toLocaleString()} more coins.`); return; }
        ST.updateHoard(); S.home.upgrades.push(id); sfx.buy(); confetti(); game.toast(`🔨 ${u.name} built! Go home to see it.`); updateHUD(); save(); render();
      };
      list.appendChild(c);
    }
  };
  render();
  openPanel({ title: 'Carpenter', icon: '🔨', body, wide: true });
}

// ---------------------------------------------------------------- Training
function trainCost() { return hasUpgrade('post') ? 8 : 15; }
function openTraining() {
  const k = SHOPKEEPERS.training; const d = S.dragon;
  const body = h(`<div></div>`);
  body.appendChild(shopHeader(k.name, k.look, `Training makes your dragon stronger! Each session uses ${trainCost()} energy. Stats can only grow so much at each age.`));
  const st = ST.dragonStats();
  const cap = statCap();
  const grid = h(`<div class="grid drills"></div>`);
  for (const [id, dr] of Object.entries(DRILLS)) {
    const c = h(`<button class="item"><span class="ii">${dr.icon}</span><b>${dr.name}</b><small>Trains ${dr.stat.toUpperCase()} (${st[dr.stat]}) · bonus ${d.trained[dr.stat]}/${cap}</small></button>`);
    c.onclick = () => { p.close(); startTraining(id); };
    grid.appendChild(c);
  }
  body.appendChild(grid);
  if (isUnlocked('spar')) {
    const sp = h(`<button class="btn big primary wide">🪵 Practice Spar with Coach Ingrid's dragon</button>`);
    sp.onclick = () => { p.close(); startPracticeSpar(); };
    body.appendChild(sp);
  } else body.appendChild(h(`<p class="hint">🔒 Practice battles unlock at age 3.</p>`));
  const p = openPanel({ title: 'Training Grounds', icon: '🎯', body, wide: true });
}
function statCap() { return Math.floor(4 + ageDays() * 1.5); }
function checkEnergy(cost) {
  const d = S.dragon;
  if (d.needs.energy < cost) { game.toast(`😴 ${d.name} is too tired (needs ${cost} energy). Rest at home or eat a Fire Pepper!`); sfx.error(); return false; }
  if (d.sick) { game.toast(`🤒 ${d.name} is sick! Feed it Healing Herbs first.`); sfx.error(); return false; }
  return true;
}
function startTraining(drillId) {
  const cost = trainCost(); if (!checkEnergy(cost)) return;
  const d = S.dragon;
  startSub(new Training(game, drillId, subDragon(), res => {
    endSub();
    d.needs.energy = Math.max(0, d.needs.energy - cost); d.needs.hunger = Math.max(0, d.needs.hunger - 5);
    const gain = res.hits >= 22 ? 3 : res.hits >= 14 ? 2 : res.hits >= 6 ? 1 : 0;
    const cap = statCap(); const before = d.trained[res.stat];
    d.trained[res.stat] = Math.min(cap, before + gain);
    const actual = d.trained[res.stat] - before;
    const lv = addXp(res.hits * 2 + 5); questProgress('train'); addBond(1); save(); updateHUD();
    game.toast(actual > 0 ? `💪 ${res.stat.toUpperCase()} +${actual}! (${res.hits} hits)` : before >= cap ? `${d.name} is at the training limit for this age. Come back tomorrow when they're older!` : `Keep practicing! Get 6+ hits to raise stats.`, 3200);
    if (lv) onLevelUp();
  }));
}

// ---------------------------------------------------------------- Battles
function myFighter() {
  const d = S.dragon;
  return { name: d.name, element: d.element, stage: stage().id, shiny: d.shiny, level: level(), stats: ST.dragonStats(), moves: d.equipped.slice(), bond: d.bond };
}
function trainerFighter(tr) {
  const trained = { hp: tr.lvl * 0.6, atk: tr.lvl * 0.5, def: tr.lvl * 0.5, spd: tr.lvl * 0.5 };
  return { name: tr.dragon, element: tr.el, stage: tr.stage, shiny: !!tr.shiny, level: tr.lvl, stats: ST.calcStats(tr.el, tr.stage, tr.lvl, trained), moves: tr.moves, look: tr.look || trainerLook(tr) };
}
function trainerLook(tr) {
  let s = 0; for (const ch of tr.id) s = s * 31 + ch.charCodeAt(0);
  return ['chief', 'knut', 'freya', 'ylva', 'miner', 'arena', 'hermit', 'sage'][Math.abs(s) % 8];
}
function startBattle(foe, opts, onResult) {
  const cost = 12; if (!checkEnergy(cost)) return;
  closeAllPanels();
  const d = S.dragon;
  game.prevScene = game.scene;
  input.enabled = false;
  fade(() => {
    setScene('battle');
    game.sub = new Battle(game, myFighter(), foe, opts, res => {
      game.sub = null; input.enabled = true;
      d.needs.energy = Math.max(0, d.needs.energy - cost); d.needs.hunger = Math.max(0, d.needs.hunger - 6);
      let xp = res.win ? 20 + foe.level * 6 : 8 + foe.level * 2;
      if (res.fled) xp = 0;
      if (res.win) { d.record.wins++; S.stats.battlesWon++; questProgress('battle'); addBond(2); } else if (!res.fled) d.record.losses++;
      const lv = addXp(xp);
      fade(() => {
        setScene(game.prevScene === 'battle' ? 'world' : game.prevScene); playMusic(game.world.map.music); updateHUD();
        const extra = onResult ? onResult(res) : null;
        if (!res.fled) {
          const body = h(`<div class="result"><div class="cel-icon">${res.win ? '🏆' : '💪'}</div><p>${res.win ? `${d.name} won the battle!` : `${d.name} fought bravely, but lost this time.`}</p><p class="reward">⭐ +${xp} XP ${extra?.coins ? ` · 🪙 +${extra.coins}` : ''}</p>${extra?.text ? `<p>${extra.text}</p>` : ''}${!res.win ? '<p class="hint">Tip: train stats, learn new moves at the Sage, and pick moves that are super effective!</p>' : ''}<button class="btn big primary">OK</button></div>`);
          const p = openPanel({ title: res.win ? 'Victory!' : 'Good try!', body });
          $('button', body).onclick = () => p.close();
          if (res.win) { sfx.win(); confetti(); }
          if (extra?.coins) coinFly(0);
        }
        if (lv) onLevelUp();
        save();
      });
    });
  });
}
function startPracticeSpar() {
  const lvl = Math.max(1, level());
  const els = ELEMENTS.filter(e => e !== S.dragon.element);
  const el = pick(els);
  const st = stage().id;
  const foe = { name: 'Sparky', element: el, stage: st, shiny: false, level: lvl, stats: ST.calcStats(el, st, lvl, { hp: 0, atk: 0, def: 0, spd: 0 }), moves: ['tackle', STARTER_MOVES[el][1]], look: SHOPKEEPERS.training.look };
  startBattle(foe, { trainer: 'Coach Ingrid', canFlee: true }, res => { if (res.win) { addCoins(15); return { coins: 15 }; } return null; });
}
function openArena() {
  const k = SHOPKEEPERS.arena;
  const body = h(`<div></div>`);
  body.appendChild(shopHeader(k.name, k.look, `Welcome, challenger! Beat every trainer in a league to earn its badge. Each battle uses 12 energy.`));
  // daily challenge
  const today = ST.dateKey();
  const daily = h(`<div class="daily-ch ${S.daily.sparDate === today ? 'done' : ''}"><b>⚔️ Daily Challenge</b><small>${S.daily.sparDate === today ? 'Done for today! Come back tomorrow.' : 'A surprise opponent at your level. Win for 🪙 80!'}</small></div>`);
  if (S.daily.sparDate !== today) { const b = h(`<button class="btn primary">Fight!</button>`); b.onclick = () => startDaily(); daily.appendChild(b); }
  body.appendChild(daily);
  for (const lg of LEAGUES) {
    const open = isUnlocked(lg.unlock) && (!lg.requires || S.league.badges.includes(lg.requires));
    const u = UNLOCKS.find(u => u.id === lg.unlock);
    const has = S.league.badges.includes(lg.badge.id);
    const sec = h(`<div class="league ${open ? '' : 'locked'}"><div class="lg-head"><span>${lg.badge.icon}</span><b>${lg.name}</b>${has ? '<em>Badge earned!</em>' : ''}</div><div class="trainers"></div></div>`);
    if (!open) $('.trainers', sec).innerHTML = `<p class="hint">🔒 ${lg.requires && !S.league.badges.includes(lg.requires) ? `Earn the ${LEAGUES.find(l => l.id === lg.requires).badge.name} first` : ''}${lg.requires && !S.league.badges.includes(lg.requires) && ageDays() < u.day ? ' and ' : ''}${ageDays() < u.day ? `Opens when your dragon is ${u.day} years old` : ''}.</p>`;
    else {
      let nextFound = false;
      for (const tr of lg.trainers) {
        const beaten = S.league.beaten.includes(tr.id);
        const isNext = !beaten && !nextFound; if (isNext) nextFound = true;
        const row = h(`<div class="trainer ${beaten ? 'beaten' : ''}"><span class="tr-el">${ELEMENT_INFO[tr.el].icon}</span><div><b>${tr.name}${tr.boss ? ' 👑' : ''}</b><small>${tr.dragon} · Lv ${tr.lvl} ${STAGE_TABLE.find(s => s.id === tr.stage).name}</small></div></div>`);
        if (beaten) { const b = h(`<button class="btn sm">Rematch 🪙${Math.round(tr.prize / 4)}</button>`); b.onclick = () => fightTrainer(lg, tr, true); row.appendChild(b); }
        else if (isNext) { const b = h(`<button class="btn sm primary">Battle! 🪙${tr.prize}</button>`); b.onclick = () => fightTrainer(lg, tr, false); row.appendChild(b); }
        else row.appendChild(h(`<span class="hint">Locked</span>`));
        $('.trainers', sec).appendChild(row);
      }
    }
    body.appendChild(sec);
  }
  openPanel({ title: 'Battle Arena', icon: '🏟️', body, wide: true });
}
function fightTrainer(lg, tr, rematch) {
  startBattle(trainerFighter(tr), { trainer: tr.name }, res => {
    if (!res.win) return null;
    const coins = rematch ? Math.round(tr.prize / 4) : tr.prize;
    addCoins(coins);
    let text = '';
    if (!rematch) {
      S.league.beaten.push(tr.id);
      if (lg.trainers.every(t => S.league.beaten.includes(t.id)) && !S.league.badges.includes(lg.badge.id)) {
        S.league.badges.push(lg.badge.id);
        if (lg.id === 'champion' && !S.player.owned.hat.includes('crown')) S.player.owned.hat.push('crown');
        setTimeout(() => celebrate({ title: lg.badge.name, icon: lg.badge.icon, dragon: true, text: `You earned the ${lg.badge.name} badge! ${lg.id === 'champion' ? 'You are the ISLAND CHAMPION! The Champion Crown is now in your wardrobe. 👑' : 'Its shine will hang on your wall at home.'}` }), 600);
      }
    }
    save();
    return { coins, text };
  });
}
function startDaily() {
  const lvl = level() + 1;
  const el = pick(ELEMENTS); const st = stage().id;
  const pool = Object.keys(MOVES).filter(id => (MOVES[id].el === el || MOVES[id].el === 'normal') && MOVES[id].day <= ageDays() && id !== 'growl');
  const moves = ['tackle', ...pool.filter(m => MOVES[m].power).sort(() => Math.random() - 0.5).slice(0, 3)];
  const names = ['Rascal', 'Pepper', 'Moonbeam', 'Gizmo', 'Biscuit', 'Shadow', 'Comet', 'Nugget'];
  const tr = { id: 'daily' + ST.dateKey(), name: pick(['Wandering Trainer Ivar', 'Traveler Saga', 'Mystery Rider', 'Sailor Rolf']), dragon: pick(names), el, stage: st, lvl, moves: [...new Set(moves)] };
  startBattle(trainerFighter(tr), { trainer: tr.name }, res => {
    S.daily.sparDate = ST.dateKey();
    if (res.win) { addCoins(80); save(); return { coins: 80 }; }
    save(); return { text: 'The daily challenge is done for today. Try again tomorrow!' };
  });
}

// ---------------------------------------------------------------- Bag (dragon / items / jobs / journal / settings)
function openBag(tab = 'dragon') {
  const body = h(`<div class="bag"><div class="tabs"><button data-t="dragon">🐉 Dragon</button><button data-t="jobs">📜 Jobs</button><button data-t="items">🎒 Bag</button><button data-t="journal">📔 Journal</button><button data-t="settings">⚙️</button></div><div class="bag-body"></div></div>`);
  const tabs = $('.tabs', body), bb = $('.bag-body', body);
  const render = () => {
    tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    bb.innerHTML = '';
    ({ dragon: bagDragon, jobs: bagJobs, items: bagItems, journal: bagJournal, settings: bagSettings })[tab](bb, render);
  };
  tabs.onclick = e => { const t = e.target.closest('button')?.dataset.t; if (t) { tab = t; sfx.tap(); render(); } };
  render();
  openPanel({ title: 'Trainer Book', icon: '📕', body, wide: true });
}
function bagDragon(el) {
  const d = S.dragon;
  if (!d) { el.innerHTML = '<p class="empty">No dragon yet.</p>'; return; }
  if (!hatched()) {
    const e = d.egg; const rate = ST.eggRate(); const left = (EGG_SECONDS - e.progress) / rate * 1000;
    el.appendChild(h(`<div class="dcard"><canvas width="240" height="240"></canvas><div><h3>Mystery ${ELEMENT_INFO[d.element].name} Egg ${ELEMENT_INFO[d.element].icon}</h3><p>Hatching: <b>${Math.floor(e.progress / EGG_SECONDS * 100)}%</b></p><p>About <b>${fmtTime(left)}</b> to go at the current speed (${rate.toFixed(2)}×).</p><p class="hint">Speed it up: heat lamp 💡, Truffles the pig 🐷, rocking 🤲, singing 🎵, warm stones 🪨, and gentle taps!</p></div></div>`));
    portrait($('canvas', el), { fit: 2.4 });
    return;
  }
  const st = ST.dragonStats(); const lv = level(); const xpA = ST.xpForLevel(lv), xpB = ST.xpForLevel(lv + 1);
  const age = ageDays(); const nextBday = (Math.floor(age) + 1) * DAY_MS - age * DAY_MS;
  const nu = ST.nextUnlock();
  const hearts = Math.round(d.bond / 10);
  const card = h(`<div class="dcard"><canvas width="240" height="240"></canvas><div>
    <h3>${d.name} ${d.shiny ? '✨' : ''}</h3>
    <p>${ELEMENT_INFO[d.element].icon} ${ELEMENT_INFO[d.element].name} · ${stage().name} · Level ${lv}</p>
    <p>Age: <b>${Math.floor(age)} year${Math.floor(age) === 1 ? '' : 's'}</b> · next birthday in ${fmtTime(nextBday)}</p>
    <div class="xpbar"><i style="width:${Math.min(100, (d.xp - xpA) / (xpB - xpA) * 100)}%"></i><span>XP ${d.xp - xpA} / ${xpB - xpA}</span></div>
    <p class="hearts" title="Bond">${'❤️'.repeat(hearts)}${'🤍'.repeat(10 - hearts)}</p>
    <p class="hint">Favorite food: ${ITEMS[ELEMENT_INFO[d.element].fav].icon} (shh, it's a secret!)</p>
  </div></div>`);
  el.appendChild(card);
  portrait($('canvas', card), { fit: 2.6, pose: 'happy' });
  el.appendChild(h(`<div class="stats">
    ${['hp', 'atk', 'def', 'spd'].map(k => `<div class="stat"><b>${{ hp: '❤️ HP', atk: '💥 Attack', def: '🛡️ Defense', spd: '💨 Speed' }[k]}</b><span>${st[k]}</span><small>+${d.trained[k]} trained</small></div>`).join('')}
  </div>`));
  el.appendChild(h(`<div class="equipped"><label>Battle moves</label><div class="eq-row">${d.equipped.map(id => `<span class="mv el-${MOVES[id].el}">${MOVES[id].name}</span>`).join('')}</div></div>`));
  el.appendChild(h(`<p>🏆 Wins ${d.record.wins} · Losses ${d.record.losses} · 🐾 ${d.record.steps.toLocaleString()} steps · 🍖 ${d.record.meals} meals</p>`));
  if (nu) el.appendChild(h(`<div class="next-unlock"><span>${nu.icon}</span><div><b>Next: ${nu.name}</b><small>${nu.desc} Unlocks in ${fmtTime((nu.day - age) * DAY_MS)}.</small></div></div>`));
  const lifeLeft = LIFESPAN_DAYS - age;
  el.appendChild(h(`<p class="hint">Life journey: year ${Math.floor(age)} of ${LIFESPAN_DAYS}. ${lifeLeft < 5 ? `${d.name} is a wise elder now. Soon they'll become a Legend!` : ''}</p>`));
}
function bagJobs(el, rerender) {
  // daily gift
  const avail = ST.dailyGiftAvailable();
  const streak = S.daily.streak;
  const day = avail ? (S.daily.lastClaimDate === ST.dateKey(now() - DAY_MS) ? streak % 7 : 0) : (streak - 1) % 7;
  const gift = h(`<div class="gift"><b>🎁 Daily Gift</b><div class="cal">${STREAK_REWARDS.map((r, i) => `<div class="cd ${i < day || (!avail && i === day) ? 'got' : ''} ${i === day && avail ? 'today' : ''}"><small>Day ${i + 1}</small><span>${i === 6 ? '🎁' : '🪙'}</span><b>${r}</b></div>`).join('')}</div></div>`);
  if (avail) { const b = h(`<button class="btn big primary">Claim today's gift!</button>`); b.onclick = () => { claimGift(); rerender(); }; gift.appendChild(b); }
  else gift.appendChild(h(`<p class="hint">Come back tomorrow for the next gift! 🔥 Streak: ${streak} day${streak === 1 ? '' : 's'}</p>`));
  el.appendChild(gift);
  ST.rollDaily();
  const list = h(`<div class="quests"><b>📜 Today's Jobs</b></div>`);
  for (const q of S.daily.quests) {
    const done = q.p >= q.n;
    const row = h(`<div class="quest ${q.claimed ? 'claimed' : done ? 'done' : ''}"><div><b>${ST.questText(q)}</b><div class="qbar"><i style="width:${q.p / q.n * 100}%"></i></div><small>${q.p}/${q.n}</small></div></div>`);
    if (q.claimed) row.appendChild(h(`<span class="hint">✅ Done</span>`));
    else if (done) { const b = h(`<button class="btn primary">🪙 ${ST.questReward(q)}</button>`); b.onclick = () => { q.claimed = true; const r = ST.questReward(q); addCoins(r); if (hatched()) addXp(15); coinFly(r); save(); updateHUD(); rerender(); }; row.appendChild(b); }
    else row.appendChild(h(`<span class="price">🪙 ${ST.questReward(q)}</span>`));
    list.appendChild(row);
  }
  el.appendChild(list);
  el.appendChild(h(`<p class="hint">New jobs every day. 💡 ${pick(TIPS)}</p>`));
}
function bagItems(el) {
  const items = Object.entries(S.inventory).filter(([, n]) => n > 0);
  const grid = h(`<div class="grid items"></div>`);
  if (!items.length) grid.innerHTML = '<p class="empty">Your bag is empty.</p>';
  for (const [id, n] of items) { const it = ITEMS[id]; grid.appendChild(h(`<div class="item"><span class="ii">${it.icon}</span><b>${it.name}</b><small>${it.sell ? 'Sells for 🪙' + it.sell : ''}</small><span class="cnt">×${n}</span></div>`)); }
  el.appendChild(grid);
  el.appendChild(h(`<p class="hint">Feed food to your dragon at home. Sell fish, berries and gems at the Market.</p>`));
}
function bagJournal(el) {
  const fish = ['minnow', 'herring', 'salmon', 'eel', 'goldcarp', 'boot'];
  const gems = ['amber', 'sapphire', 'emerald', 'ruby', 'stormglass'];
  const sec = (title, ids, store) => h(`<div class="journal"><b>${title} (${ids.filter(i => store[i]).length}/${ids.length})</b><div class="jgrid">${ids.map(i => `<div class="j ${store[i] ? '' : 'unk'}"><span>${store[i] ? ITEMS[i].icon : '❓'}</span><small>${store[i] ? ITEMS[i].name + ' ×' + store[i] : '???'}</small></div>`).join('')}</div></div>`);
  el.appendChild(sec('🐟 Fish', fish, S.collection.fish));
  el.appendChild(sec('💎 Gems', gems, S.collection.gems));
  el.appendChild(h(`<div class="journal"><b>🏅 Badges</b><div class="jgrid">${LEAGUES.map(l => `<div class="j ${S.league.badges.includes(l.badge.id) ? '' : 'unk'}"><span>${S.league.badges.includes(l.badge.id) ? l.badge.icon : '❓'}</span><small>${l.badge.name}</small></div>`).join('')}</div></div>`));
  el.appendChild(h(`<div class="journal"><b>🌟 Hall of Legends</b>${S.legends.length ? S.legends.map(l => `<p>${ELEMENT_INFO[l.element].icon} <b>${l.name}</b>${l.shiny ? ' ✨' : ''} · Level ${l.level} · ${l.wins} wins · ${l.badges.length} badges</p>`).join('') : '<p class="hint">Dragons who live a full 30-year life become Legends and are remembered here forever.</p>'}</div>`));
  el.appendChild(h(`<p class="hint">Trainer stats: 🐟 ${S.stats.fishCaught} fish · 💎 ${S.stats.gemsMined} gems · 🪙 ${S.stats.coinsEarned.toLocaleString()} coins earned · ⚔️ ${S.stats.battlesWon} wins</p>`));
}
let secretTaps = 0;
function applyJoySide() { document.body.classList.toggle('joy-right', S.settings.joySide === 'right'); }
function bagSettings(el) {
  el.appendChild(h(`<div class="settings">
    <button class="btn wide" data-a="sound">${S.settings.muted ? '🔇 Sound: Off' : '🔊 Sound: On'}</button>
    <button class="btn wide" data-a="joy">🕹️ Joystick on the: ${S.settings.joySide === 'right' ? 'RIGHT' : 'LEFT'} (tap to switch)</button>
    <button class="btn wide" data-a="export">💾 Copy save code (backup / move device)</button>
    <button class="btn wide" data-a="import">📥 Load a save code</button>
    <button class="btn wide danger" data-a="reset">🗑️ Start over</button>
    <p class="hint"><span data-a="secret">Trainer ID: ${S.id.slice(0, 8)}</span> · Your game saves automatically on this device and works offline. Add it to your Home Screen to play like an app!</p>
    ${ST.devUnlocked() ? `<div class="dev"><b>Parent / test tools</b><label class="fast"><input type="checkbox" data-a="fast" ${ST.FAST() ? 'checked' : ''}> ⚡ Instant timers (eggs hatch, cooldowns &amp; regrowth finish immediately)</label><div class="row"><button class="btn sm" data-a="h1">+1 hour</button><button class="btn sm" data-a="d1">+1 day</button><button class="btn sm" data-a="d7">+7 days</button><button class="btn sm" data-a="coins">+1000 coins</button><button class="btn sm" data-a="hatch">Hatch now</button><button class="btn sm" data-a="energy">Refill needs</button></div></div>` : ''}
  </div>`));
  el.onclick = async e => {
    const a = e.target.dataset.a; if (!a) return;
    if (a === 'sound') { S.settings.muted = !S.settings.muted; setMuted(S.settings.muted); save(); e.target.textContent = S.settings.muted ? '🔇 Sound: Off' : '🔊 Sound: On'; }
    if (a === 'export') { const code = ST.exportSave(); try { await navigator.clipboard.writeText(code); game.toast('Save code copied!'); } catch (err) { prompt('Copy this save code:', code); } }
    if (a === 'import') { const code = prompt('Paste a save code:'); if (code) { try { ST.importSave(code); location.reload(); } catch (err) { game.toast('That code didn\'t work.'); } } }
    if (a === 'reset') { if (confirm('Really start over? Your dragon and progress will be erased.')) { ST.storage.clear(); location.reload(); } }
    if (a === 'h1') { ST.devSkip(HOUR_MS); ST.tick(0, false); game.toast('+1 hour'); }
    if (a === 'd1') { ST.devSkip(DAY_MS); ST.tick(0, false); game.toast('+1 day'); }
    if (a === 'd7') { ST.devSkip(7 * DAY_MS); ST.tick(0, false); game.toast('+7 days'); }
    if (a === 'coins') { addCoins(1000); updateHUD(); }
    if (a === 'hatch' && S.dragon && !hatched()) { S.dragon.egg.progress = EGG_SECONDS; closeAllPanels(); if (game.scene !== 'home') goHome(); }
    if (a === 'joy') { S.settings.joySide = S.settings.joySide === 'right' ? 'left' : 'right'; applyJoySide(); e.target.textContent = `🕹️ Joystick on the: ${S.settings.joySide === 'right' ? 'RIGHT' : 'LEFT'} (tap to switch)`; }
    if (a === 'secret') { secretTaps = (secretTaps || 0) + 1; if (secretTaps >= 5) { ST.unlockDev(); game.toast('🛠️ Parent tools unlocked!'); closeAllPanels(); openBag('settings'); } }
    if (a === 'fast') { ST.setFast(e.target.checked); game.toast(e.target.checked ? '⚡ Instant timers ON' : 'Instant timers off'); if (game.scene === 'home') renderHomeActions(); }
    if (a === 'energy' && hatched()) { Object.assign(S.dragon.needs, { hunger: 100, fun: 100, energy: 100, clean: 100 }); S.dragon.sick = false; }
    save(); updateHUD();
  };
}
function claimGift() {
  const r = ST.claimDailyGift(); if (!r) return;
  coinFly(r.coins);
  celebrate({ title: `Day ${r.day} Gift!`, icon: r.bonus ? '🎁' : '🪙', text: `You got <b>🪙 ${r.coins} coins</b>${r.bonus ? ' and a <b>🍬 Sky Candy</b> (gives lots of XP)!' : '!'} 🔥 ${r.streak}-day streak. Come back tomorrow for more!${r.day === 6 ? ' Tomorrow is the BIG gift!' : ''}` });
  updateHUD();
}

// ======================================================================= Progression watchers
function checkProgress() {
  const d = S.dragon; if (!d || !hatched()) return;
  const st = stage().id;
  if (d.lastStage && d.lastStage !== st) {
    d.lastStage = st; save();
    celebrate({ title: 'Growing up!', icon: '🌟', dragon: true, text: `${d.name} grew into a <b>${stage().name}</b>! Look how big they're getting!` });
    return;
  }
  d.lastStage = st;
  const yrs = Math.min(LIFESPAN_DAYS, Math.floor(ageDays()));
  d.lastBirthday ??= 0;
  if (yrs > d.lastBirthday) {
    let xp = 0; for (let a = d.lastBirthday + 1; a <= yrs; a++) xp += 30 + 5 * a;
    const n = yrs - d.lastBirthday; d.lastBirthday = yrs;
    const before = level(); d.xp += xp; addCoins(20 * n); save();
    celebrate({ title: 'Happy Birthday! 🎂', icon: '🎂', dragon: true, text: `${d.name} is now <b>${yrs} year${yrs === 1 ? '' : 's'} old</b>! Birthday gifts: ⭐ ${xp} XP and 🪙 ${20 * n} coins.${level() > before ? ` ${d.name} is now level ${level()}!` : ''}` });
    return;
  }
  for (const u of UNLOCKS) {
    if (u.day > 0 && isUnlocked(u.id) && !S.seen.unlocks.includes(u.id)) {
      S.seen.unlocks.push(u.id); save();
      celebrate({ title: 'New unlock!', icon: u.icon, text: `<b>${u.name}</b> is now open! ${u.desc}` });
      return;
    }
  }
  if (ageDays() >= LIFESPAN_DAYS && !panelStack.length) legendCeremony();
}
function legendCeremony() {
  const d = S.dragon;
  const body = h(`<div class="celebrate"><div class="cel-icon">🌟</div><canvas class="cel-dragon" width="360" height="300"></canvas><p><b>${d.name}</b> has lived a full, happy life of ${LIFESPAN_DAYS} dragon years!</p><p>Now ${d.name} will fly to the Elder Peaks to join the great dragons in the sky, and will be remembered forever in the Hall of Legends.</p><p>Before leaving, ${d.name} gives you a gift: <b>a brand new egg</b>, with a little of ${d.name}'s strength inside. 🥚</p><button class="btn big primary">Goodbye, ${d.name}! 💛</button></div>`);
  const p = openPanel({ title: 'A Legend is Born', body, cls: 'cel-panel' });
  $('.x', p).style.display = 'none';
  const cv = $('canvas', body), c = cv.getContext('2d'); let t = 0;
  const loop = () => { if (!cv.isConnected) return; t += 1 / 60; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 180, 150); drawDragon(c, 90, 138 - Math.min(40, t * 6), { element: d.element, shiny: d.shiny, stage: 'elder', facing: 1, pose: 'fly', mood: 'happy', t, scale: 1.2 }); requestAnimationFrame(loop); };
  loop();
  $('button', body).onclick = () => {
    const heir = (d.heirloom || 0) + 1;
    ST.retireDragon();
    S.league = { beaten: [], badges: [] };
    S.seen.unlocks = [];
    p.remove(); panelStack = []; input.enabled = true;
    chooseEgg(heir);
  };
}

// ======================================================================= Title, creator, egg choice
function showScreen(html) { const root = $('#screen-root'); root.innerHTML = ''; const el = h(html); root.appendChild(el); return el; }
function clearScreen() { $('#screen-root').innerHTML = ''; }

function titleScreen() {
  setScene('title');
  const hasSave = !!S;
  const el = showScreen(`<div class="screen title-screen"><div class="logo"><span class="l1">Dragon</span><span class="l2">Trainer</span></div><p class="tag">Hatch it. Raise it. Become a legend.</p><div class="menu">${hasSave ? '<button class="btn big primary" data-a="continue">▶ Continue</button>' : ''}<button class="btn big ${hasSave ? '' : 'primary'}" data-a="new">${hasSave ? 'New Game' : '▶ Start Adventure'}</button></div><p class="foot">Made for Levi 💛</p></div>`);
  el.onclick = e => {
    const a = e.target.dataset.a; if (!a) return; initAudio(); sfx.buy();
    if (a === 'continue') { clearScreen(); resumeGame(); }
    if (a === 'new') { if (hasSave && !confirm('Start a brand new game? Your current dragon will be lost.')) return; creatorScreen(); }
  };
}
function creatorScreen() {
  const look = { id: 'levi', outfit: 'tunic' };
  const el = showScreen(`<div class="screen creator"><div class="card"><h1>Hello, Trainer!</h1><div class="creator-main"><canvas class="preview" width="260" height="300"></canvas><div class="opts"><div class="opt-row"><label>What's your name?</label><input class="name" maxlength="14" placeholder="Your name" value="Levi"></div><p class="hint">Tap yourself to spin around! You can unlock lots of costumes at the Tailor.</p></div></div><button class="btn big primary go">Next ➜</button></div></div>`);
  const cv = $('.preview', el), c = cv.getContext('2d'); let t = 0, dirI = 0; const dirs = ['down', 'right', 'up', 'left'];
  cv.onclick = () => { dirI = (dirI + 1) % 4; sfx.tap(); };
  const loop = () => { if (!cv.isConnected) return; t += 1 / 60; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 130, 150); drawPlayer(c, 65, 140, look, { dir: dirs[dirI], walking: Math.floor(t / 3) % 2 === 1, t, scale: 2.5 }); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  $('.go', el).onclick = () => {
    const name = $('.name', el).value.trim().slice(0, 14) || 'Trainer';
    ST.newSave({ name, look }); ST.save();
    sfx.buy(); chooseEgg(0);
  };
}
function chooseEgg(heirloom) {
  setScene('title');
  const intro = heirloom ? `This egg carries the strength of your Legend (+${heirloom * 3}% stats)! What kind of dragon is inside? Choose wisely...` : `Every trainer in Emberhold begins with an egg. Which one calls to you?`;
  const el = showScreen(`<div class="screen eggs"><div class="card"><h1>Choose your Egg</h1><p>${intro}</p><div class="egg-grid">${ELEMENTS.map(e => `<button class="egg-pick" data-e="${e}"><canvas width="200" height="220"></canvas><b>${ELEMENT_INFO[e].icon} ${ELEMENT_INFO[e].name}</b><small>${ELEMENT_INFO[e].desc}</small></button>`).join('')}</div><p class="hint">Each dragon type is strong against two other types. Choose the one you love most!</p></div></div>`);
  const cvs = [...el.querySelectorAll('canvas')]; let t = 0;
  const loop = () => { if (!el.isConnected) return; t += 1 / 60; cvs.forEach((cv, i) => { const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 100, 110); drawEgg(c, 50, 104, { element: ELEMENTS[i], progress: 0, t: t + i, wobble: 0.15 + (Math.sin(t * 2 + i * 1.5) > 0.9 ? 0.6 : 0), scale: 1.85 }); }); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  el.onclick = e => {
    const b = e.target.closest('.egg-pick'); if (!b) return;
    const elem = b.dataset.e;
    if (!confirm(`Take the ${ELEMENT_INFO[elem].name} egg home?`)) return;
    ST.newEgg(elem, { heirloom });
    ST.rollDaily();
    clearScreen(); sfx.hatch();
    startPlay(true);
  };
}

function startPlay(fresh) {
  game.world = game.world || new World(game);
  game.home = game.home || new Home();
  setMuted(S.settings.muted); applyJoySide();
  setScene('home'); game.home.enter(); playMusic('home'); updateHUD();
  if (fresh) {
    setTimeout(() => celebrate({ title: 'Your very own egg!', icon: '🥚', text: `It will hatch in about <b>1 hour</b>. You can make it hatch faster: tap it, rock it, sing to it, buy a heat lamp, or ask Truffles the pig to sit on it! While you wait, go <b>Outside</b> and explore Emberhold.`, button: 'Got it!' }), 500);
  }
}
function resumeGame() {
  const before = S.dragon ? { ...S.dragon.needs } : null;
  const away = now() - (S.updatedAt || now());
  const hoardBefore = S.hoard.stored;
  ST.tick(0, false);
  ST.rollDaily();
  if (!S.dragon) { chooseEgg(S.legends.length); return; }
  startPlay(false);
  const notes = [];
  if (away > 20 * MIN_MS) {
    if (!hatched()) notes.push(`🥚 Your egg is ${Math.floor(S.dragon.egg.progress / EGG_SECONDS * 100)}% ready to hatch!`);
    else {
      const n = S.dragon.needs;
      if (n.hunger < 40) notes.push(`🍖 ${S.dragon.name} is hungry!`);
      if (n.clean < 40) notes.push(`🫧 ${S.dragon.name} needs a bath.`);
      if (n.fun < 40) notes.push(`😢 ${S.dragon.name} missed you! Play together or go for a walk.`);
      if (S.dragon.sick) notes.push(`🤒 ${S.dragon.name} is sick. Buy Healing Herbs at the Market.`);
      if (!notes.length) notes.push(`😊 ${S.dragon.name} is doing great!`);
    }
    if (S.hoard.stored - hoardBefore >= 1 || S.hoard.stored >= 1) notes.push(`🪙 Your hoard has ${Math.floor(S.hoard.stored)} coins waiting. Tap it!`);
  }
  const showGift = () => { if (ST.dailyGiftAvailable()) setTimeout(() => openGiftPopup(), 300); };
  if (notes.length) {
    const body = h(`<div class="celebrate"><div class="cel-icon">👋</div><p>Welcome back, ${S.player.name}! You were away for ${fmtTime(away)}.</p>${notes.map(n => `<p>${n}</p>`).join('')}<button class="btn big primary">OK!</button></div>`);
    const p = openPanel({ title: 'Welcome back!', body, onClose: showGift });
    $('button', body).onclick = () => p.close();
  } else showGift();
}
function openGiftPopup() {
  const body = h(`<div></div>`);
  bagJobs(body, () => { p.close(); });
  const p = openPanel({ title: 'Daily Gift & Jobs', icon: '🎁', body, wide: true });
}

// ======================================================================= Title background
const titleBg = { t: 0 };
function drawTitle(ctx) {
  const W = game.vw, H = game.vh; titleBg.t += 1 / 60; const t = titleBg.t;
  ctx.setTransform(game.dpr, 0, 0, game.dpr, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ff9a6b'); g.addColorStop(0.45, '#ffd59a'); g.addColorStop(0.46, '#7cc8a8'); g.addColorStop(1, '#3f8a6a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(W * 0.75, H * 0.28, Math.min(W, H) * 0.12, 0, 7); ctx.fill();
  // mountains
  ctx.fillStyle = '#7a5a8a'; ctx.beginPath(); ctx.moveTo(0, H * 0.46); for (let i = 0; i <= 8; i++) ctx.lineTo(W * i / 8, H * (0.46 - (i % 2 ? 0.14 : 0.05))); ctx.lineTo(W, H * 0.46); ctx.fill();
  ctx.fillStyle = '#5a7a6a'; ctx.beginPath(); ctx.moveTo(0, H * 0.47); for (let i = 0; i <= 12; i++) ctx.lineTo(W * i / 12, H * (0.47 - (i % 2 ? 0.07 : 0.02))); ctx.lineTo(W, H * 0.47); ctx.fill();
  // flying dragons
  ['storm', 'cloud', 'fire', 'pixie'].forEach((e, i) => {
    const per = 12 + i * 3; const ph = ((t + i * 4) % per) / per;
    const x = -80 + ph * (W + 160), y = H * (0.12 + i * 0.07) + Math.sin(t * 1.5 + i) * 12;
    drawDragon(ctx, x, y, { element: e, stage: i % 2 ? 'teen' : 'adult', facing: 1, pose: 'fly', mood: 'happy', t: t + i, scale: Math.min(W, H) / 900 + 0.25, shadow: false });
  });
  // a cute hatchling on hill
  drawDragon(ctx, W * 0.5, H * 0.95, { element: ELEMENTS[Math.floor(t / 4) % ELEMENTS.length], stage: 'hatchling', facing: 1, pose: Math.floor(t) % 4 === 0 ? 'happy' : 'idle', mood: 'happy', t, scale: Math.min(W, H) / 220 });
}

// ======================================================================= Loop
let tickAcc = 0, hudAcc = 0, eggNotified = false;
let frameErrors = 0;
function showCrash(err) {
  if (document.getElementById('crash')) return;
  console.error(err);
  const el = h(`<div id="crash" class="screen"><div class="card"><h1>Oops! 🐉💨</h1><p>Something went wrong. Your dragon and progress are saved.</p><button class="btn big primary">Tap to reload</button><p class="hint" style="font-size:11px">${String(err && err.message || err).slice(0, 120)}</p></div></div>`);
  $('button', el).onclick = () => location.reload();
  document.body.appendChild(el);
}
function frame(ts) {
  try { frameInner(ts); frameErrors = 0; }
  catch (err) { console.error(err); if (game.ready && ++frameErrors > 90) showCrash(err); }
  requestAnimationFrame(frame);
}
function frameInner(ts) {
  if (!game.ready) { game.last = ts; if (game.ctx) drawTitle(game.ctx); return; }
  const dt = Math.min(0.05, (ts - (game.last || ts)) / 1000); game.last = ts;
  const ctx = game.ctx;
  if (S && S.dragon && game.scene !== 'title') {
    tickAcc += dt;
    if (tickAcc > 1) {
      tickAcc = 0;
      const ev = ST.tick(1000, true);
      if (ev.includes('sick')) game.toast(`🤒 ${S.dragon.name} doesn't feel well... Healing Herbs from the Market will help.`, 4000);
      if (ev.includes('woke') && game.scene === 'home') { renderHomeActions(); game.toast(`☀️ ${S.dragon.name} woke up full of energy!`); }
      if (S.dragon && !hatched() && S.dragon.egg.progress >= EGG_SECONDS && game.scene === 'world' && !eggNotified) { eggNotified = true; game.toast('🥚 Your egg is wiggling like crazy! Hurry HOME to hatch it!', 5000); }
      if (!game.sub && !panelStack.length) checkProgress();
      if (!game.sub && !panelStack.length && (game.scene === 'world' || game.scene === 'home') && hatched() && ageDays() < 4 && Math.random() < 1 / 75) dragonBurp();
      if (game.scene === 'home' && !game.sub) renderHomeActions();
      saveSoon();
    }
  }
  hudAcc += dt; if (hudAcc > 0.5) { hudAcc = 0; updateHUD(); }
  updatePortrait(dt);
  if (game.sub) { game.sub.update(dt); game.sub.draw(ctx); }
  else if (game.scene === 'world') { game.world.update(dt); game.world.draw(ctx); }
  else if (game.scene === 'home') { game.home.update(dt); game.home.draw(ctx); }
  else drawTitle(ctx);

}

// ======================================================================= Boot
function boot() {
  game.canvas = $('#game'); game.ctx = game.canvas.getContext('2d');
  resize(); addEventListener('resize', () => { resize(); if (game.home) game.home.layout(); });
  initInput($('#joy-zone'), $('#joy-knob'), $('#btn-a'));
  addEventListener('pointerdown', () => initAudio(), { once: false, passive: true });
  game.canvas.addEventListener('pointerdown', e => {
    initAudio();
    const target = game.sub || (game.scene === 'home' ? game.home : null);
    if (target && target.tap) target.tap(e.clientX, e.clientY);
    else if (game.scene === 'world' && input.enabled) game.world.tapAt(e.clientX, e.clientY);
  });
  $('#hud-bag').onclick = () => { initAudio(); openBag(ST.dailyGiftAvailable() || (S.daily.quests || []).some(q => q.p >= q.n && !q.claimed) ? 'jobs' : 'dragon'); };
  $('#hud-dragon').onclick = () => { initAudio(); openBag('dragon'); };
  $('#hud-home').onclick = () => { initAudio(); if (game.scene === 'world') { if (game.world.map.id === 'village') goHome(); else game.toast('🏠 Head back to Emberhold Village to go home.'); } };
  $('#speech').onclick = closeSpeech;
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  addEventListener('pagehide', save);
  ST.load();
  game.debug = new URLSearchParams(location.search).has('debugmap');
  $('#screen-root').innerHTML = '<div class="screen"><p class="loading">Loading Emberhold…</p></div>';
  Promise.all([preloadSprites(), loadBackgrounds(), (game.world = new World(game)).preload()]).then(() => { game.ready = true; titleScreen(); }).catch(err => { console.error(err); $('#screen-root').innerHTML = '<div class="screen"><p class="loading">Oops, the game could not load. Check your connection and try again.</p></div>'; });
  requestAnimationFrame(frame);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => {});
    // a new version took over: reload once so every file comes from the same version
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded) { reloaded = true; save(); location.reload(); } });
  }
}
boot();
