/* Wheek World: outings. Take your guinea out of the hutch to real places (park, café, arcade, beach...).
   You walk there together (a little street scene), then the place is a full scene with your guinea in it,
   things to do, and things to buy. Each place lives in outings/<id>.js and calls WW.registerOuting(). */
"use strict";
WW.outings = {};
WW.registerOuting = def => { WW.outings[def.id] = def; };

const OUT_ENERGY = 6;                       // a trip tires your guinea a little
const OUT_STATE = { live: 0 };

/* ---------- picking where to go ---------- */
function outingList() {
  const scenes = Object.values(WW.outings).sort((a, b) => (a.order || 9) - (b.order || 9)).map(o => ({ route: "out/" + o.id, ico: o.icon, name: o.name, blurb: o.blurb }));
  const places = [["carnival", "Skill games & prizes"], ["squeakmart", "Snacks & toys"], ["swamp", "Gross games"], ["lab", "Make slime"]]
    .filter(([id]) => PLACES[id]).map(([id, b]) => ({ route: "walk/" + id, ico: PLACES[id].ico, name: PLACES[id].name, blurb: b }));
  return scenes.concat(places);
}
function openOutings(g) {
  if (isAsleep(g)) { wakeUp(g, "action"); }
  const tired = (g.energy ?? 100) < 15;
  const m = openModal(`<h2>🚶 Go out with ${esc(g.name)}!</h2>
    <p class="muted center">${tired ? `${esc(g.name)} is pretty tired. A nap first might be nice!` : `Where should you two go?`}</p>
    <div class="out-list">${outingList().map(o => `<button class="out-pick card" data-out="${o.route}"><span class="op-ico">${o.ico}</span><span class="op-t"><b>${esc(o.name)}</b><small>${esc(o.blurb)}</small></span><span class="op-go">▶</span></button>`).join("")}</div>`, { cls: "out-modal" });
  $$("[data-out]", m.el).forEach(b => b.onclick = () => { play("click"); m.close(); setTimeout(() => go(b.dataset.out), 220); });
}

/* ---------- the walk there ---------- */
function walkScene(stage, g, dest, ms = 2600) {
  return new Promise(res => {
    const w = document.createElement("div"); w.className = "walk-scene";
    const houses = Array.from({ length: 8 }, (_, i) => `<span class="ws-b" style="--i:${i}">${["🏠", "🌳", "🏡", "🌲", "🏪", "🌳", "🏫", "🌷"][i]}</span>`).join("");
    w.innerHTML = `<div class="ws-sky"><span class="ws-sun">☀️</span><span class="ws-cloud c1">☁️</span><span class="ws-cloud c2">☁️</span></div>
      <div class="ws-far">${houses}${houses}</div><div class="ws-road"><div class="ws-dash"></div></div>
      <div class="ws-me">${guineaSVG(g, { size: 120, mood: "happy", layers: "walk" })}</div>
      <div class="ws-sign"><span>${dest.ico}</span><b>${esc(dest.name)}</b></div>
      <button class="ws-skip">Skip ▶▶</button>`;
    stage.appendChild(w);
    const gp = $(".ws-me .gp, .ws-me svg", w); if (gp) gp.classList.add("walking", "dir-r");
    play("whoosh");
    const steps = setInterval(() => play("tick"), 480);
    let done = false;
    const finish = () => { if (done) return; done = true; clearInterval(steps); clearTimeout(t); w.classList.add("arrive"); setTimeout(() => { w.remove(); res(); }, 380); };
    const t = setTimeout(finish, ms);
    $(".ws-skip", w).onclick = e => { e.stopPropagation(); play("click"); finish(); };
    OUT_STATE.cancelWalk = () => { done = true; clearInterval(steps); clearTimeout(t); };
  });
}

/* ---------- your guinea as an actor in a scene ---------- */
function makeActor(stage, g) {
  const el = document.createElement("div"); el.className = "out-actor";
  const bub = document.createElement("div"); bub.className = "out-bubble"; bub.hidden = true;
  let mood = "happy", flip = false, x = 50, y = 78, size = 120, bubT = 0;
  const draw = () => { el.innerHTML = guineaSVG(g, { size, mood, flip, layers: "walk" }); };
  const clampBub = () => { if (bub.hidden) return; const W = stage.clientWidth, w = bub.offsetWidth, c = W * x / 100; let dx = 0; if (c - w / 2 < 6) dx = 6 - (c - w / 2); else if (c + w / 2 > W - 6) dx = W - 6 - (c + w / 2); bub.style.marginLeft = dx + "px"; };
  const place = () => { el.style.left = x + "%"; el.style.top = y + "%"; bub.style.left = x + "%"; bub.style.top = y + "%"; clampBub(); };
  draw(); place(); stage.appendChild(el); stage.appendChild(bub);
  const gp = () => $("svg", el);
  const actor = {
    el,
    get x() { return x; }, get y() { return y; },
    setSize(s) { size = s; el.style.setProperty("--s", s + "px"); draw(); },
    mood(m) { mood = m || "happy"; draw(); },
    face(dir) { const f = dir === "left"; if (f !== flip) { flip = f; draw(); } },
    put(nx, ny) { x = nx; y = ny; el.style.transition = "none"; place(); void el.offsetWidth; el.style.transition = ""; },
    walkTo(nx, ny, ms) {
      if (nx !== x) actor.face(nx < x ? "left" : "right");
      const d = Math.hypot(nx - x, (ny - y) * 1.6); ms = ms ?? Math.max(350, d * 28);
      el.style.transition = `left ${ms}ms linear, top ${ms}ms linear`; bub.style.transition = el.style.transition;
      const s = gp(), dir = walkDir(nx - x, (ny - y) * 1.6, true); if (s) { s.classList.remove("dir-r", "dir-u", "dir-d"); s.classList.add("walking", dir); }
      x = nx; y = ny; place();
      return new Promise(r => setTimeout(() => { const s2 = gp(); if (s2) s2.classList.remove("walking", "dir-u", "dir-d", "dir-r"); r(); }, ms));
    },
    say(text, ms = 2600) { bub.textContent = text; bub.hidden = false; clampBub(); bub.classList.remove("pop"); void bub.offsetWidth; bub.classList.add("pop"); clearTimeout(bubT); bubT = setTimeout(() => { bub.hidden = true; }, ms); },
    anim(name, ms = 700) { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); return new Promise(r => setTimeout(() => { el.classList.remove(name); r(); }, ms)); },
    hop() { play("jump"); return actor.anim("a-hop", 600); },
    spin() { return actor.anim("a-spin", 800); },
    wiggle() { return actor.anim("a-wiggle", 700); },
    async eat(icon) {
      const r = el.getBoundingClientRect();
      const f = document.createElement("div"); f.className = "out-food"; f.innerHTML = icon; document.body.appendChild(f);
      f.style.left = r.left + r.width * (flip ? .25 : .75) + "px"; f.style.top = r.top + r.height * .45 + "px";
      actor.mood("happy"); const s = gp(); if (s) s.classList.add("munch");
      for (let i = 0; i < 4; i++) { play("nom"); await new Promise(q => setTimeout(q, 260)); f.style.transform = `translate(-50%,-50%) scale(${1 - (i + 1) * .22})`; }
      f.remove(); const s2 = gp(); if (s2) s2.classList.remove("munch");
      hearts(r.left + r.width / 2, r.top + r.height * .3, 4);
    },
  };
  return actor;
}

/* ---------- the api a place gets ---------- */
function outingApi(stage, def, g, live) {
  const alive = () => OUT_STATE.live === live;
  const bump = (k, n) => { if (k === "energy") g.energy = clamp((g.energy ?? 100) + n, 0, 100); else g[k] = clamp((g[k] ?? 50) + n, 0, 100); };
  const api = {
    guinea: g,
    actor: null,
    coins: () => G.coins,
    alive,
    sfx: play, confetti, floatText, haptic, hearts: (x, y, n) => hearts(x, y, n),
    toast: (m, ico) => toast(m, ico || def.icon),
    guineaSVG: (o = {}) => guineaSVG(g, Object.assign({ size: 100, mood: "happy" }, o)),
    randomGuineaSVG(seed, o = {}) { const r = mulberry(seed * 977 + 1); return guineaSVG({ id: "og" + seed, genes: randGenes(r, { mut: .05 }) }, Object.assign({ size: 90, mood: "happy" }, o)); },
    itemIcon: id => itemIcon(id),
    stats: () => ({ food: g.food, joy: g.joy, clean: g.clean, health: g.health, energy: g.energy ?? 100 }),
    /* free fun: small stat boosts, capped per visit so it can't be farmed */
    cheer(n = 3, from) {
      if (!alive()) return 0;
      OUT_STATE.cheer = (OUT_STATE.cheer || 0) + n; if (OUT_STATE.cheer > 40) return 0;
      bump("joy", n); if (typeof loveBoop === "function" && from) loveBoop(from[0], from[1], false);
      saveSoon(); return n;
    },
    /* pay coins for something used right here (a treat, a ride). Undo puts the coins and the stats back. */
    buy({ name, price, ico = def.icon, food = 0, joy = 0, clean = 0, energy = 0, health = 0 }, btn) {
      if (!alive()) return false;
      if (!spendCoins(price)) { if (btn) { btn.classList.add("nope"); setTimeout(() => btn.classList.remove("nope"), 400); } return false; }
      const before = { food: g.food, joy: g.joy, clean: g.clean, health: g.health, energy: g.energy ?? 100 };
      bump("food", food); bump("joy", joy); bump("clean", clean); bump("energy", energy); bump("health", health);
      const d = {}; for (const k in before) d[k] = (k === "energy" ? g.energy : g[k]) - before[k];
      play("coin"); if (btn) { const [x, y] = centerOf(btn); floatText(x, y - 20, `-${price}`, "#b0306a", 18); }
      if (food > 0) { G.stats.fed = (G.stats.fed || 0) + 1; questProgress("feed"); }
      recordBuy({ type: "treat", price, name, gid: g.id, d, ico });
      tutMark && tutMark("shop"); addXP(2); saveSoon(); checkAchievements();
      return true;
    },
    /* buy a real item that goes in the bag / closet (outfits, decor, food to take home) */
    buyItem(id, price, btn) {
      const it = ITEM[id]; if (!it || !alive()) return false;
      if (!spendCoins(price)) { if (btn) { btn.classList.add("nope"); setTimeout(() => btn.classList.remove("nope"), 400); } return false; }
      if (["outfit", "wall", "floor", "decor", "rug"].includes(it.cat)) { recordBuy({ type: it.cat === "decor" ? "decor" : "own", id, price, name: it.name }); own(id); }
      else { addItem(id, 1); recordBuy({ type: "item", id, n: 1, price, name: it.name }); }
      play("coin"); addXP(2); saveSoon(); checkAchievements(); return true;
    },
    owns: id => !!(G.owned[id] || G.inv[id]),
    /* one free find per place per day (a shell, an acorn, a coin...) */
    findToday() { const k = def.id + "|" + dayKey(); G.flags.outFind = G.flags.outFind || {}; if (G.flags.outFind[k]) return false; G.flags.outFind[k] = 1; saveSoon(); return true; },
    award(n, from) { if (!alive() || n <= 0) return 0; addCoins(n, from); return n; },
    award2(n) { return api.award(n); },
    later(fn, ms) { const t = setTimeout(() => { if (alive()) fn(); }, ms); OUT_STATE.timers.push(t); return t; },
    every(fn, ms) { const t = setInterval(() => { if (alive()) fn(); }, ms); OUT_STATE.timers.push(t); return t; },
    playGame(id) { if (WW.games[id]) go("play/" + id); },
    goHome() { go("home"); },
  };
  return api;
}

/* ---------- the outing view: #/out/<id> ---------- */
VIEWS.out = (el, id) => {
  const def = WW.outings[id]; if (!def) { go("home"); return; }
  const g = activeG(); const live = ++OUT_STATE.live; OUT_STATE.timers = []; OUT_STATE.cheer = 0;
  document.body.classList.add("in-outing");
  el.innerHTML = `<div class="out-stage" id="outStage"><div class="out-hd"><button class="btn small white out-home" data-outhome>🏠 Walk home</button><span class="out-name">${def.icon} ${esc(def.name)}</span></div><div class="out-root"></div></div>`;
  const stage = $(".out-root", el);
  $("[data-outhome]", el).onclick = () => { play("click"); go("home"); };
  let inst = null;
  const first = OUT_STATE.arrived !== id + "|" + g.id;   // coming back from a mini-game skips the walk
  (async () => {
    if (first) { if (isAsleep(g)) wakeUp(g, "action"); await walkScene(stage, g, { ico: def.icon, name: def.name }); }
    if (OUT_STATE.live !== live) return;
    if (first) { OUT_STATE.arrived = id + "|" + g.id; tireOut(g, OUT_ENERGY); G.stats.outings = (G.stats.outings || 0) + 1; questProgress("outing"); saveSoon(); }
    const api = outingApi(stage, def, g, live);
    try { inst = def.mount(stage, api, makeActor) || null; } catch (e) { console.error(e); stage.innerHTML = `<div class="pad center"><h2>Oops! This place is closed.</h2><p class="muted">${esc(e.message)}</p></div>`; }
  })();
  return () => {
    OUT_STATE.live++; if (OUT_STATE.cancelWalk) OUT_STATE.cancelWalk();
    OUT_STATE.timers.forEach(t => { clearTimeout(t); clearInterval(t); });
    try { inst && inst.destroy && inst.destroy(); } catch (e) { console.error(e); }
    document.body.classList.remove("in-outing");
  };
};

/* ---------- walking to an existing world place (Fun Fair, Squeakmart...) ---------- */
VIEWS.walk = (el, id) => {
  const p = PLACES[id]; if (!p) { go("map"); return; }
  const g = activeG(); const live = ++OUT_STATE.live;
  el.innerHTML = `<div class="out-stage"><div class="out-root"></div></div>`;
  walkScene($(".out-root", el), g, { ico: p.ico, name: p.name }).then(() => {
    if (OUT_STATE.live !== live) return;
    tireOut(g, OUT_ENERGY / 2); G.stats.outings = (G.stats.outings || 0) + 1; questProgress("outing"); OUT_STATE.companion = g.id; saveSoon();
    location.replace("#/place/" + id);
  });
  return () => { OUT_STATE.live++; if (OUT_STATE.cancelWalk) OUT_STATE.cancelWalk(); };
};
/* your guinea tags along at world places you walked to */
function companionHTML() {
  const g = OUT_STATE.companion && G.guineas.find(x => x.id === OUT_STATE.companion);
  return g ? `<div class="companion" aria-hidden="true">${guineaSVG(g, { size: 64, mood: "happy" })}</div>` : "";
}
