// Dragon Trainer — save data + simulation.
//
// Save format notes (multiplayer-ready):
//  * Every save has a stable `id` (player UUID) and every dragon a stable `id`, so a future
//    server can key records on them and merge by `updatedAt`.
//  * `dragonSnapshot()` produces a self-contained, read-only battle card that could be
//    uploaded and fought by other players (async PvP like "ghost" battles).
//  * Storage goes through `storage` adapter — swap in a remote adapter later without touching
//    game code. Real-time is read through `now()` so it can later be replaced by server time.
import {
  DAY_MS, HOUR_MS, MIN_MS, EGG_SECONDS, LIFESPAN_DAYS, ELEMENT_INFO, STAGE_TABLE, stageForAge, UNLOCKS,
  ITEMS, MOVES, STARTER_MOVES, UPGRADES, HOARD_TIERS, HOARD_TAP_DAILY, QUEST_POOL, STREAK_REWARDS,
} from './data.js';

export const SCHEMA_VERSION = 1;
const KEY = 'dragon-trainer-save-v1';

const params = new URLSearchParams(location.search);
export const DEV = params.has('dev');
// Parent test mode: every timer finishes instantly (hatching, cooldowns, regrowth).
export function FAST() { try { return localStorage.getItem(KEY + '-fast') === '1'; } catch (e) { return false; } }
export function setFast(on) { try { localStorage.setItem(KEY + '-fast', on ? '1' : '0'); } catch (e) {} }
export function devUnlocked() { try { return DEV || localStorage.getItem(KEY + '-devtools') === '1'; } catch (e) { return DEV; } }
export function unlockDev() { try { localStorage.setItem(KEY + '-devtools', '1'); } catch (e) {} }
// a timestamp-based cooldown/regrow is ready? (always yes in test mode)
export function ready(at) { return FAST() || !at || at <= now(); }

let timeOffset = 0;
export function now() { return Date.now() + timeOffset; }
export function devSkip(ms) {
  timeOffset += ms;
  try { localStorage.setItem(KEY + '-offset', String(timeOffset)); } catch (e) {}
}
if (DEV) { try { timeOffset = Number(localStorage.getItem(KEY + '-offset')) || 0; } catch (e) {} }

export const storage = {
  load() { try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } },
  save(data) { try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch (e) { return false; } },
  clear() { try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '-offset'); } catch (e) {} },
};

function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16);
  });
}
export function dateKey(t = now()) {
  const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export let S = null; // the live save

export function newSave(player) {
  const t = now();
  S = {
    schema: SCHEMA_VERSION, id: uuid(), createdAt: t, updatedAt: t,
    player: { name: player.name, look: player.look, coins: 100, map: 'village', x: 0, y: 0,
      owned: { hat: ['none', 'helmet'], outfit: ['tunic', 'furvest'] } },
    dragon: null, legends: [],
    inventory: { apple: 3, fish: 2 },
    home: { upgrades: [] },
    hoard: { stored: 0, lastAt: t, tapsDate: '', taps: 0 },
    daily: { date: '', streak: 0, lastClaimDate: '', quests: [], sparDate: '' },
    forage: { bushes: {}, glintDate: '', glintsFound: [], rocks: {} },
    collection: { fish: {}, gems: {} },
    league: { beaten: [], badges: [] },
    stats: { fishCaught: 0, gemsMined: 0, coinsEarned: 0, battlesWon: 0, dragonsRaised: 0 },
    settings: { muted: false, joySide: 'left' },
    story: { gloves: 0 },
    world: {},
    seen: { unlocks: [] , tutorial: {} },
  };
  return S;
}

export function newEgg(element, opts = {}) {
  const shiny = opts.shiny ?? Math.random() < 1 / 16;
  S.dragon = {
    id: uuid(), name: '', element, shiny, generation: (S.legends.length + 1),
    eggStartedAt: now(), hatchedAt: null,
    egg: { progress: 0, lamp: false, pigUntil: 0, pigReadyAt: 0, rockReadyAt: 0, singReadyAt: 0, stonesUsed: 0, lastTick: now() },
    needs: { hunger: 80, fun: 80, energy: 90, clean: 90 }, sick: false, asleep: false, lastTick: now(),
    xp: 0, trained: { hp: 0, atk: 0, def: 0, spd: 0 },
    moves: [...STARTER_MOVES[element]], equipped: [...STARTER_MOVES[element]],
    bond: 0, bondDate: '', bondToday: 0, heirloom: opts.heirloom || 0,
    record: { wins: 0, losses: 0, steps: 0, meals: 0 },
  };
  save();
}

export function load() {
  const data = storage.load();
  if (!data) return null;
  S = migrate(data);
  return S;
}
function migrate(d) {
  // future schema migrations go here
  d.seen ??= { unlocks: [], tutorial: {} };
  d.seen.tutorial ??= {};
  d.forage.rocks ??= {};
  d.story ??= { gloves: 0 };
  d.world ??= {};
  d.settings.joySide ??= 'left';
  return d;
}
let saveTimer = 0;
export function save() {
  if (!S) return;
  S.updatedAt = now();
  storage.save(S);
}
export function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(save, 400); }

export function exportSave() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
export function importSave(code) {
  const d = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
  if (!d || !d.player || !d.id) throw new Error('bad save');
  S = migrate(d); save(); return S;
}

// ---------------- Derived dragon info ----------------
export function hatched() { return !!(S.dragon && S.dragon.hatchedAt); }
export function ageDays() {
  if (!hatched()) return 0;
  return (now() - S.dragon.hatchedAt) / DAY_MS;
}
export function stage() { return stageForAge(ageDays()); }
export function isUnlocked(id) {
  const u = UNLOCKS.find(u => u.id === id);
  if (!u) return true;
  if (u.needsHatch && !hatched()) return false;
  if (u.day === 0) return true;
  return hatched() && ageDays() >= u.day;
}
export function nextUnlock() {
  const age = ageDays();
  return UNLOCKS.filter(u => u.day > 0).find(u => !hatched() || age < u.day) || null;
}

export function levelForXp(xp) {
  let lvl = 1;
  while (lvl < 40 && xp >= xpForLevel(lvl + 1)) lvl++;
  return lvl;
}
export function xpForLevel(l) { return Math.round(40 * Math.pow(l - 1, 1.6)); }
export function level() { return S.dragon ? levelForXp(S.dragon.xp) : 1; }

export function calcStats(el, stageId, lvl, trained = { hp: 0, atk: 0, def: 0, spd: 0 }, heirloom = 0) {
  const base = ELEMENT_INFO[el].base;
  const st = STAGE_TABLE.find(s => s.id === stageId) || STAGE_TABLE[0];
  const m = st.mult * (1 + 0.06 * (lvl - 1)) * (1 + heirloom * 0.03);
  return {
    hp: Math.round((base.hp + trained.hp * 2) * m) + 10,
    atk: Math.max(1, Math.round((base.atk + trained.atk) * m)),
    def: Math.max(1, Math.round((base.def + trained.def) * m)),
    spd: Math.max(1, Math.round((base.spd + trained.spd) * m)),
  };
}
export function dragonStats() {
  const d = S.dragon; return calcStats(d.element, stage().id, level(), d.trained, d.heirloom);
}
export function dragonSnapshot() {
  const d = S.dragon;
  return {
    v: SCHEMA_VERSION, ownerId: S.id, ownerName: S.player.name, look: S.player.look,
    dragonId: d.id, name: d.name, element: d.element, shiny: d.shiny, stage: stage().id,
    level: level(), stats: dragonStats(), moves: d.equipped.slice(), bond: d.bond, at: now(),
  };
}
export function mood() {
  const d = S.dragon; if (!d || !hatched()) return 'neutral';
  if (d.sick) return 'sick';
  const n = d.needs; const avg = (n.hunger + n.fun + n.energy + n.clean) / 4;
  if (avg >= 65 && Math.min(n.hunger, n.fun) > 35) return 'happy';
  if (avg >= 38) return 'neutral';
  return 'sad';
}
export function hasUpgrade(id) { return S.home.upgrades.includes(id); }
export function hoardTier() {
  let t = 0; for (const [id, u] of Object.entries(UPGRADES)) if (u.hoard && hasUpgrade(id)) t = Math.max(t, u.hoard);
  return HOARD_TIERS[t];
}

// ---------------- Simulation tick ----------------
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
function isNight(t) { const h = new Date(t).getHours(); return h >= 21 || h < 7; }

export function eggRate() {
  const e = S.dragon.egg; let r = 1;
  if (e.lamp) r *= 1.5;
  if (e.pigUntil > now()) r *= 1.5;
  return r;
}

// advance simulation; `live` = true while the player is actively looking (vs offline catch-up)
export function tick(dtMs, live = true) {
  if (!S) return [];
  const events = [];
  const t = now();
  updateHoard(t);
  const d = S.dragon;
  if (!d) return events;
  if (!d.hatchedAt) {
    // egg: integrate in chunks so pig boost expiry is respected
    let from = d.egg.lastTick, remaining = t - from;
    while (remaining > 0) {
      const step = Math.min(remaining, 30000);
      const mid = from + step / 2;
      let r = 1; if (d.egg.lamp) r *= 1.5; if (d.egg.pigUntil > mid) r *= 1.5;
      d.egg.progress = Math.min(EGG_SECONDS, d.egg.progress + (step / 1000) * r);
      from += step; remaining -= step;
    }
    d.egg.lastTick = t;
    if (FAST()) d.egg.progress = EGG_SECONDS;
    return events;
  }
  let elapsed = t - d.lastTick;
  if (elapsed <= 0) { d.lastTick = t; return events; }
  // simulate in 5 minute chunks for offline accuracy (night sleep etc.)
  let cur = d.lastTick;
  const floor = live ? 0 : 12; // offline never drops below 12 — kind to kids who forget
  while (elapsed > 0) {
    const step = Math.min(elapsed, 5 * MIN_MS);
    const h = step / HOUR_MS;
    const sleeping = d.asleep || (!live && isNight(cur));
    const n = d.needs;
    const slow = sleeping ? 0.4 : 1;
    n.hunger = clamp(n.hunger - 5.5 * h * slow, Math.min(n.hunger, floor));
    n.fun = clamp(n.fun - 5 * h * slow * (hasUpgrade('fireplace') ? 0.75 : 1), Math.min(n.fun, floor));
    n.clean = clamp(n.clean - 3 * h, Math.min(n.clean, floor));
    if (sleeping) n.energy = clamp(n.energy + 22 * h * (hasUpgrade('nest') ? 1.5 : 1));
    else n.energy = clamp(n.energy - 3 * h, Math.min(n.energy, floor));
    if (!d.sick && (n.hunger < 8 || n.clean < 8) && Math.random() < h * 0.6) { d.sick = true; events.push('sick'); }
    cur += step; elapsed -= step;
  }
  if (d.asleep && d.needs.energy >= 100 && !isNight(t)) { d.asleep = false; events.push('woke'); }
  if (!live && isNight(t)) d.asleep = true;
  if (!live && !isNight(t) && d.asleep && d.needs.energy > 60) d.asleep = false;
  d.lastTick = t;
  if (ageDays() >= LIFESPAN_DAYS) events.push('legend');
  return events;
}

export function updateHoard(t = now()) {
  const h = S.hoard; const tier = hoardTier();
  const add = ((t - h.lastAt) / HOUR_MS) * tier.rate;
  h.stored = Math.min(tier.cap, h.stored + add);
  h.lastAt = t;
}

// ---------------- Actions ----------------
export function addCoins(n) {
  S.player.coins = Math.max(0, Math.round(S.player.coins + n));
  if (n > 0) S.stats.coinsEarned += n;
  saveSoon();
}
export function spend(n) {
  if (S.player.coins < n) return false;
  S.player.coins -= n; saveSoon(); return true;
}
export function addItem(id, n = 1) { S.inventory[id] = (S.inventory[id] || 0) + n; if (S.inventory[id] <= 0) delete S.inventory[id]; saveSoon(); }
export function hasItem(id) { return (S.inventory[id] || 0) > 0; }

export function addBond(n) {
  const d = S.dragon; if (!d) return;
  const k = dateKey(); if (d.bondDate !== k) { d.bondDate = k; d.bondToday = 0; }
  if (d.bondToday >= 12) return; // daily cap so it's about consistency, not spamming
  const add = Math.min(n, 12 - d.bondToday);
  d.bondToday += add; d.bond = Math.min(100, d.bond + add * 0.5);
}
export function addXp(n) {
  const d = S.dragon; if (!d) return false;
  const before = level();
  const mult = mood() === 'happy' ? 1.25 : mood() === 'sad' ? 0.75 : 1;
  d.xp += Math.round(n * mult);
  return level() > before;
}

export function feed(itemId) {
  const it = ITEMS[itemId]; const d = S.dragon;
  if (!it || !hasItem(itemId) || !it.effect) return null;
  const e = it.effect; const n = d.needs;
  if (e.hunger && n.hunger >= 98 && !e.fun && !e.energy && !e.cure && !e.xp) return { full: true };
  addItem(itemId, -1);
  const fav = ELEMENT_INFO[d.element].fav === itemId;
  if (e.hunger) n.hunger = clamp(n.hunger + e.hunger);
  if (e.fun) n.fun = clamp(n.fun + e.fun);
  if (e.energy) n.energy = clamp(n.energy + e.energy);
  if (e.cure) d.sick = false;
  if (fav) n.fun = clamp(n.fun + 15);
  let leveled = false;
  if (e.xp) leveled = addXp(e.xp);
  d.record.meals++;
  addBond(fav ? 3 : 1);
  questProgress('feed');
  save();
  return { fav, leveled };
}

// ---------------- Daily systems ----------------
function seededRand(seed) {
  let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function rollDaily() {
  const k = dateKey();
  if (S.daily.date === k) return false;
  S.daily.date = k;
  const r = seededRand(k + S.id);
  const pool = QUEST_POOL.filter(q => (!q.needsHatch || hatched()) && (!q.unlock || isUnlocked(q.unlock)));
  const picks = [];
  while (picks.length < 3 && pool.length) picks.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  S.daily.quests = picks.map(q => ({ id: q.id, n: q.n, p: 0, claimed: false }));
  save();
  return true;
}
export function questProgress(id, amt = 1) {
  if (!S.daily.quests) return;
  for (const q of S.daily.quests) if (q.id === id && q.p < q.n) { q.p = Math.min(q.n, q.p + amt); saveSoon(); }
}
export function questText(q) {
  const def = QUEST_POOL.find(p => p.id === q.id); return def.text.replace('{n}', q.n);
}
export function questReward(q) { return QUEST_POOL.find(p => p.id === q.id).reward; }

export function dailyGiftAvailable() { return S.daily.lastClaimDate !== dateKey(); }
export function claimDailyGift() {
  const k = dateKey();
  if (S.daily.lastClaimDate === k) return null;
  const y = dateKey(now() - DAY_MS);
  S.daily.streak = S.daily.lastClaimDate === y ? S.daily.streak + 1 : 1;
  S.daily.lastClaimDate = k;
  const idx = (S.daily.streak - 1) % 7;
  const coins = STREAK_REWARDS[idx];
  addCoins(coins);
  let bonus = null;
  if (idx === 6) { bonus = 'candy'; addItem('candy', 1); }
  save();
  return { coins, day: idx + 1, streak: S.daily.streak, bonus };
}

export function hoardTap() {
  const k = dateKey();
  if (S.hoard.tapsDate !== k) { S.hoard.tapsDate = k; S.hoard.taps = 0; }
  if (S.hoard.taps >= HOARD_TAP_DAILY) return 0;
  S.hoard.taps++;
  addCoins(1);
  return 1;
}
export function collectHoard() {
  updateHoard();
  const n = Math.floor(S.hoard.stored);
  if (n <= 0) return 0;
  S.hoard.stored -= n; addCoins(n); questProgress('hoard'); save();
  return n;
}

// Legacy: dragon reaches 30 years -> becomes a legend, leaves an egg.
export function retireDragon() {
  const d = S.dragon;
  S.legends.push({ id: d.id, name: d.name, element: d.element, shiny: d.shiny, level: level(),
    badges: S.league.badges.slice(), wins: d.record.wins, hatchedAt: d.hatchedAt, retiredAt: now(), bond: d.bond });
  S.stats.dragonsRaised++;
  S.dragon = null;
  save();
}
