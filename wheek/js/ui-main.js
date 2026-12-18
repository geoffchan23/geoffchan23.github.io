/* Wheek World UI shell: router, top bar, nav, home hutch, event popups. */
"use strict";

const ROUTE = { name: "home", arg: null, inGame: false };
const VIEWS = {};
let viewCleanup = null;

function go(path) { if (location.hash !== "#/" + path) location.hash = "#/" + path; else render(); }
function back() { if (history.length > 1) history.back(); else go("map"); }
function parseHash() { const h = location.hash.replace(/^#\/?/, "") || "home"; const [name, ...rest] = h.split("/"); return { name, arg: rest.join("/") || null }; }
addEventListener("hashchange", () => {
  if (closeTopModal()) { /* back button closes popups first */ }
  render();
});
let lastRouteKey = "";
function render() {
  const r = parseHash();
  const key = r.name + "/" + (r.arg || ""), same = key === lastRouteKey; lastRouteKey = key;
  const keepY = same ? scrollY : 0;
  const keepX = same ? $$(".tabs.scroll").map(t => t.scrollLeft) : [];
  if (viewCleanup) { try { viewCleanup(); } catch (e) { console.error(e); } viewCleanup = null; }
  ROUTE.name = r.name; ROUTE.arg = r.arg; ROUTE.inGame = r.name === "play"; if (typeof CARE !== "undefined" && CARE && !CARE_OK.includes(r.name)) careEnd(false); if (typeof OUT_STATE !== "undefined") { if (r.name === "home") OUT_STATE.companion = null; if (r.name !== "out" && r.name !== "play") OUT_STATE.arrived = null; }
  document.body.dataset.route = r.name;
  const view = $("#view");
  const fn = VIEWS[r.name] || VIEWS.home;
  view.className = "view v-" + r.name;
  try { viewCleanup = fn(view, r.arg) || null; } catch (e) { console.error(e); view.innerHTML = `<div class="pad"><h2>Oops!</h2><p>Something went squelch. <button class="btn" onclick="go('home')">Go home</button></p></div>`; }
  renderTop(); renderNav();
  // stay where you were when the same screen redraws (e.g. switching Bag tabs)
  scrollTo(0, keepY);
  $$(".tabs.scroll").forEach((t, i) => { t.scrollLeft = keepX[i] || 0; const on = $(".tab.on", t); if (on) { const l = on.offsetLeft - t.offsetLeft, w = on.offsetWidth; if (l < t.scrollLeft || l + w > t.scrollLeft + t.clientWidth) t.scrollLeft = l - (t.clientWidth - w) / 2; } });
  setTimeout(pumpEvents, 300);
}

/* ---------- top bar & nav ---------- */
function renderTop() {
  const ev = currentEvent();
  const top = $("#top"); if (!top) return;
  const inGame = ROUTE.inGame;
  const lvPct = Math.round(G.xp / xpFor(G.level) * 100);
  top.innerHTML = `
    ${inGame ? `<button class="tb-back" id="leaveGame" aria-label="Leave game">◀</button>` : `<button class="tb-level" id="tbLevel" aria-label="Keeper level ${G.level}"><span class="lv">${G.level}</span><span class="lvbar"><i style="width:${lvPct}%"></i></span></button>`}
    <button class="tb-event" id="tbEvent" style="--ev:${evColor(ev.id)}"><span class="ei">${ev.ico}</span><span class="et">${esc(ev.name)}</span><span class="em">${minsLeftInHour()}m</span></button>
    <button class="coin-pill" id="coinPill" aria-label="Coins">${COIN}<b id="coinNum">${fmt(shownCoins || G.coins)}</b></button>
    ${inGame ? "" : `<button class="tb-quest" id="tbQuest" aria-label="Daily quests">📋${questBadge()}</button>`}`;
  shownCoins = shownCoins || G.coins; renderCoins();
  const lg = $("#leaveGame"); if (lg) lg.onclick = () => { play("click"); back(); };
  $("#tbEvent").onclick = () => { play("click"); showWorldEvent(); };
  const tq = $("#tbQuest"); if (tq) tq.onclick = () => { play("click"); showQuests(); };
  const tl = $("#tbLevel"); if (tl) tl.onclick = () => { play("click"); toast(`Keeper level ${G.level}. ${xpFor(G.level) - G.xp} XP to level ${G.level + 1}!`, "⭐"); };
}
const evColor = id => ({ golden: "#ffd84d", sale: "#ff8fc7", love: "#ff8fc7", slimetide: "#7be04a", fartstorm: "#b6e36a", babyboom: "#9fd8ff", merchant: "#c7b3ff", squishyrain: "#5fd3ff", parade: "#ffb36b", tips: "#ffd84d" }[id] || "#fff");
function questBadge() { const n = (G.daily.quests || []).filter(q => !q.done).length; return n ? `<span class="badge">${n}</span>` : ""; }
function renderNav() {
  const nav = $("#nav"); if (!nav) return;
  const pk = G.packages.length, needy = G.guineas.filter(g => g.sick || g.food < 25).length;
  const items = [["home", "🏠", "Home", pk], ["map", "🗺️", "World", 0], ["pets", "🐹", "Guineas", needy], ["bag", "🎒", "Bag", 0], ["book", "📖", "Book", 0]];
  const cur = ROUTE.name === "pet" || ROUTE.name === "date" ? "pets" : ROUTE.name === "place" || ROUTE.name === "shop" ? "map" : ROUTE.name;
  nav.innerHTML = items.map(([id, ico, label, b]) => `<button class="nv ${cur === id ? "on" : ""}" data-nav="${id}"><span class="ni">${ico}</span><span class="nl">${label}</span>${b ? `<span class="badge">${b}</span>` : ""}</button>`).join("");
  $$("[data-nav]", nav).forEach(b => b.onclick = () => { play("click"); go(b.dataset.nav); });
}
function refreshBadges() { if (!G) return; renderNav(); const tq = $("#tbQuest"); if (tq) tq.innerHTML = "📋" + questBadge(); }

/* ---------- shared bits ---------- */
function bar(label, v, ico) {
  const c = v > 60 ? "#7be04a" : v > 30 ? "#ffd84d" : "#ff5a5f";
  return `<div class="stat"><span class="si">${ico}</span><div class="sb"><i style="width:${Math.round(v)}%;background:${c}"></i></div><span class="sl">${label}</span></div>`;
}
function npcBox(id, line) {
  const n = NPCS[id];
  return `<div class="npc"><div class="npc-face">${npcArt(id, n.ico)}</div><div class="npc-talk"><b>${esc(n.name)}</b><span class="npc-role">${esc(n.role)}</span><p>${esc(line || pick(n.lines))}</p></div></div>`;
}
function itemIcon(id, big) {
  const it = ITEM[id]; if (!it) return "❓";
  if (it.art) { const a = SNACK_ART.find(s => s.id === it.art); if (a) return `<span class="ii art">${a.svg}</span>`; }
  if (it.cat === "outfit") return `<span class="ii outfit">${outfitPreview(it)}</span>`;
  if (it.cat === "squishy") return `<span class="ii sqi">${squishySVG(SQUISHIES.find(s => s.id === it.sq))}</span>`;
  if (it.cat === "wall" || it.cat === "floor") return `<span class="ii swatch" style="background:${it.css}"></span>`;
  return `<span class="ii">${it.ico}</span>`;
}
function outfitPreview(it) {
  return guineaSVG({ id: "preview", genes: { c: "cream", c2: "ginger", p: "solid", h: "smooth", e: "dark", m: null }, outfit: { [it.slot]: it.id } }, { size: 64, stage: "adult" });
}
function tierChip(g) { const t = TIERS[tierOf(g)]; return `<span class="tier" style="--tc:${t.c}">${t.n}</span>`; }
function sexIco(g) { const s = SEX[g.sex]; return `<span class="sex" style="color:${s.c}" aria-label="${s.n}">${s.ico}</span>`; }

/* ---------- HOME (the hutch) ---------- */
let boopState = { last: 0, combo: 0 };
/* ---------- caring for any guinea (farm guineas too) on the home screen ----------
   Taking care of a guinea brings it home for a visit as your buddy. Done (or leaving for
   the farm, guinea list, map...) puts your real buddy back. */
let CARE = null;
const CARE_OK = ["home", "play", "out", "walk", "shop"];
function careFor(g, then) {
  if (!g) return;
  if (G.active !== g.id) CARE = { id: g.id, prev: CARE ? CARE.prev : G.active, back: location.hash.replace(/^#\/?/, "") || "pets" };
  G.active = g.id; saveSoon(); play("wheek"); go("home");
  if (then) setTimeout(then, 380);
}
function careEnd(goBack) {
  const c = CARE; CARE = null; if (!c) return;
  if (G.guineas.find(x => x.id === c.prev)) G.active = c.prev; saveSoon();
  if (goBack) go(c.back);
}
function needList(g) {
  return [g.sick && ["🤒", "Sick"], isAsleep(g) && ["💤", "Sleeping"], g.food < 35 && ["🍽️", "Hungry"], g.clean < 35 && ["🫧", "Dirty"], tuftCount(g) >= 5 && ["🪮", "Messy fur"], g.joy < 35 && ["🎈", "Bored"]].filter(Boolean);
}
const needIcons = g => needList(g).filter(n => n[1] !== "Sleeping").map(n => n[0]).join("");
const needText = g => needList(g).map(n => n.join(" ")).join(" · ");
function careStripHTML(g) {
  if (!CARE || CARE.id !== g.id) { CARE = null; return ""; }
  return `<div class="care-strip"><span>${g.home === "farm" ? "🌾" : "🏠"} <b>${esc(g.name)}</b> is visiting</span><button class="btn small green" data-caredone>✓ Done</button></div>`;
}
VIEWS.home = (el) => {
  const g = activeG();
  const others = hutchList().filter(x => x.id !== g.id);
  const wall = ITEM[G.home.wall] || WALLS[0], floor = ITEM[G.home.floor] || FLOORS[0];
  const pk = G.packages[0];
  const courier = pk ? COURIERS.find(c => c.id === pk.courier) : null;
  const need = { food: g.food < 40, toy: g.joy < 40, care: g.clean < 40 || g.sick || tuftCount(g) >= 5 };
  const act = (k, ico, label, attr) => `<button class="act ${need[k] ? "need" : ""}" ${attr}><span>${ico}</span>${label}${need[k] ? `<i class="badge">!</i>` : ""}</button>`;
  el.innerHTML = `${careStripHTML(g)}
    <section class="room has-shelf" style="--wall:${wall.css};--floor:${floor.css}">
      <div class="wall"></div><div class="floor"></div>
      ${G.home.rug && ITEM[G.home.rug] ? `<div class="rug" style="background:${ITEM[G.home.rug].css}"></div>` : ""}
      ${G.home.decor.map((d, i) => d && ITEM[d] ? `<div class="decor d${i}">${ITEM[d].ico}</div>` : "").join("")}
      <button class="deco-btn" data-deco aria-label="Decorate your hutch">✏️</button>
      ${others.map(o => `<button class="pal" data-pal="${o.id}" aria-label="Switch to ${esc(o.name)}">${guineaSVG(o, { size: 84, mood: mood(o) })}<span class="pal-n">${esc(o.name)}</span></button>`).join("")}
      <div class="pet-name" ${powersOf(g).length ? "data-powers" : ""}><span>${esc(g.name)}</span> ${sexIco(g)}${powersOf(g).length ? `<span class="pw-chips"><span class="pw-chip">⚡${powersOf(g).length > 1 ? powersOf(g).length : ""}</span></span>` : ""}</div>
      <div class="bubble" id="bubble">${esc(needLine(g))}</div>
      <button class="pet-main ${hasPower(g, "floaty") ? "floaty" : ""}" id="pet" aria-label="Boop ${esc(g.name)}">${auraHTML(g)}${guineaSVG(g, { size: 210, mood: mood(g), cls: "idle" + (isAsleep(g) ? " napping" : "") })}</button>
      ${G.stats.boops < 15 || (G.stats.pets || 0) < 10 ? `<div class="tap-tip">👆 Tap: boop · 🤚 Swipe: pet</div>` : ""}
      ${shelfHTML()}
      ${courier ? `<button class="courier" id="courier" aria-label="Open package"><span class="c-ico">${courier.ico}</span><span class="c-box">📦</span><span class="c-tip">Tap to open!</span></button>` : ""}
      ${G.settings.sitter > now() ? `<div class="sitter">👵 Granny sitting: ${dur(G.settings.sitter - now())}</div>` : ""}
    </section>
    <div id="suggest"></div>
    <section class="stats card mini">
      ${bar("Food", g.food, "🍽️")}${bar("Fun", g.joy, "🎈")}${bar("Clean", g.clean, "🫧")}${bar("Health", g.health, "❤️")}${bar("Energy", g.energy ?? 80, "⚡")}
    </section>
    <section class="actions">
      ${act("food", "🥕", "Feed", 'data-tray="food"')}
      ${act("care", "🪮", "Groom", 'data-tray="care"')}
      ${act("toy", "🧸", "Play", 'data-tray="toy"')}
      <button class="act games" data-homegames><span>🎮</span>Games</button>
      ${Object.keys(WW.outings || {}).length ? `<button class="act out" data-goout><span>🚶</span>Go out</button>` : ""}
      <button class="act" id="dress"><span>👒</span>Dress</button>
    </section>
    <div class="sheet" id="tray" hidden></div>`;
  const petBtn = $("#pet", el);
  $$("[data-pal]", el).forEach(b => b.onclick = () => { G.active = b.dataset.pal; play("wheek"); saveSoon(); render(); });
  $$("[data-tray]", el).forEach(b => b.onclick = () => { play("click"); openTray(b.dataset.tray, g); });
  $$("[data-go]", el).forEach(b => b.onclick = () => { play("click"); go(b.dataset.go); });
  $("#dress", el).onclick = () => { play("click"); openWardrobe(g); };
  const pn = $("[data-powers]", el); if (pn) pn.onclick = () => { play("sparkle"); powerToast(g); };
  $("[data-deco]", el).onclick = () => { play("click"); bagTab = "decor"; go("bag"); };
  const cd = $("[data-caredone]", el); if (cd) cd.onclick = () => { play("click"); careEnd(true); };
  const gout = $("[data-goout]", el); if (gout) gout.onclick = () => { play("click"); openOutings(g); };
  $("[data-homegames]", el).onclick = () => { play("click"); if (isAsleep(g)) { wakeUp(g, "action"); setTimeout(() => openHomeGames(g), 900); return; } openHomeGames(g); };
  const cr = $("#courier", el); if (cr) cr.onclick = () => openPackage(G.packages[0]);
  renderSuggest();
  paInit(g);
  const loveStop = loveHomeInit();
  const sleepStop = sleepHomeInit(g);
  sqShelfInit(g, $(".room", el));
  const iv = setInterval(() => { const b = $("#bubble"); if (b && !isAsleep(g) && Math.random() < .5) { b.textContent = needLine(g); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); } if (g.pers === "gassy" && Math.random() < .15) toot(g, petBtn); }, 9000);
  const statIv = setInterval(() => { tick(); refreshStatBars(g); renderSuggest(); }, 30000);
  return () => { clearInterval(iv); clearInterval(statIv); hgStop(); paStop(); loveStop(); sleepStop(); };
};

/* ---------- "what should I do next?" helper ---------- */
const TUT = [
  { id: "boop", t: g => `Tap ${g.name} to give a boop!`, ico: "👆", act: () => { const p = $("#pet"); if (p) { p.classList.remove("nudge"); void p.offsetWidth; p.classList.add("nudge"); } } },
  { id: "pet", t: g => `Pet ${g.name}: swipe your finger across them`, ico: "🤚", act: () => TUT[0].act() },
  { id: "feed", t: g => `Feed ${g.name} a snack`, ico: "🥕", act: g => openTray("food", g) },
  { id: "package", t: () => "Open your package!", ico: "📦", act: () => openPackage(G.packages[0]), skip: () => !G.packages.length },
  { id: "map", t: () => "Go out and explore the World", ico: "🗺️", go: "map" },
  { id: "game", t: () => "Play a game at the Arcade", ico: "🕹️", go: "place/arcade" },
  { id: "shop", t: () => "Buy something at Squeakmart", ico: "🛒", go: "shop/squeakmart" },
  { id: "comb", t: g => `Comb ${g.name}'s messy fur`, ico: "🪮", act: g => openTray("care", g) },
  { id: "bath", t: g => `Give ${g.name} a bubble bath`, ico: "🛁", act: g => openTray("care", g) },
  { id: "slime", t: () => "Make a slime at the Slime Lab", ico: "🧪", go: "place/lab" },
];
function tutMark(id) {
  G.tut = G.tut || {};
  if (G.tut[id] || G.tut.all) return;
  G.tut[id] = 1;
  setTimeout(() => {
    const left = TUT.filter(s => !G.tut[s.id]).length;
    if (!left) { G.tut.all = 1; addCoins(100, [innerWidth / 2, innerHeight / 3]); play("fanfare"); confetti(innerWidth / 2, innerHeight / 3, 120); toast("You finished First Steps! +100 coins", "🏆"); }
    else { addCoins(20, [innerWidth / 2, innerHeight / 3]); toast(`First step done! +20 coins (${TUT.length - left}/${TUT.length})`, "⭐"); }
    saveSoon(); renderSuggest();
  }, 600);
}
const QUEST_GO = { outing: "home:out", squishhome: "home", comb: "home:care", homegame: "home:games", collect: "place/farm", build: "place/farm", squishy: "shop/boxes", pet: "home", play: "place/arcade", luck: "place/carnival", boop: "home", feed: "home:food", bath: "home:care", toy: "home:toy", earn: "place/arcade", package: "place/post", slime: "place/lab", box: "shop/boxes", poop: "place/farm", harvest: "place/farm" };
function goQuest(k) {
  const r = QUEST_GO[k] || "map";
  if (r.startsWith("home")) { const t = r.split(":")[1]; if (ROUTE.name !== "home") go("home"); if (t === "games") setTimeout(() => openHomeGames(activeG()), 400); else if (t === "out") setTimeout(() => openOutings(activeG()), 400); else if (t) setTimeout(() => openTray(t, activeG()), ROUTE.name === "home" ? 50 : 350); else setTimeout(() => TUT[0].act(), 400); }
  else go(r);
}
function suggestion() {
  const g = activeG();
  if (g.sick) return { ico: "🤒", t: `${g.name} is sick! Take them to the Vet`, go: "place/vet", hot: true };
  if (isAsleep(g)) return { ico: "💤", label: g.sleep.why === "tired" ? `Tired out! Sleeping · ${dur(sleepLeft(g))}` : `Napping · ${dur(sleepLeft(g))}`, t: `Shh! ${g.name} is asleep. Boops are OK!`, act: () => wakeUp(g, "button"), btn: "☀️ Wake", sleep: true };
  G.tut = G.tut || {};
  if (!G.tut.all) { const s = TUT.find(s => !G.tut[s.id] && !(s.skip && s.skip())); if (s) return { ico: s.ico, t: s.t(g), go: s.go, act: s.act, label: "First steps" }; }
  if (G.packages.length) return { ico: "📦", t: "A package arrived! Open it!", act: () => openPackage(G.packages[0]) };
  if (g.food < 40) return { ico: "🥕", t: `${g.name} is hungry! Feed them`, act: () => openTray("food", g), hot: true };
  if (g.clean < 40) return { ico: "🛁", t: `${g.name} is stinky! Bath time`, act: () => openTray("care", g), hot: true };
  if (g.joy < 40) return { ico: "🧸", t: `${g.name} is bored! Play together`, act: () => openTray("toy", g), hot: true };
  if (tuftCount(g) >= 5) return { ico: "🪮", t: `${g.name}'s fur is super messy! Comb it`, act: () => openTray("care", g) };
  const hungryOthers = G.guineas.filter(x => x !== g && (x.food < 30 || x.sick));
  if (hungryOthers.length) return { ico: "🐹", t: `${hungryOthers[0].name} needs you!`, go: "pet/" + hungryOthers[0].id };
  if (G.farm.level && G.farm.grid && farmReadyCoins() >= 25) return { ico: "💰", t: `Your farm shops made ${fmt(farmReadyCoins())} coins! Collect them`, go: "place/farm" };
  if (G.nursery.length) return { ico: "🍼", t: "Babies are waiting at the Adoption Center", go: "place/adopt" };
  const q = (G.daily.quests || []).find(q => !q.done);
  if (q) return { ico: "📋", t: `Quest: ${q.t}`, act: () => goQuest(q.k), label: `${q.have}/${q.n}` };
  if (!G.farm.level && G.coins >= FARM_PRICE) return { ico: "🌾", t: "You can afford the Guinea Farm! Go buy it", go: "place/farm" };
  if ((G.stats.homeGames || 0) < 3) return { ico: "🎮", t: `Play a game with ${g.name}!`, act: () => openHomeGames(g) };
  return { ico: "🗺️", t: "Go out and play games for coins!", go: "map" };
}
function renderSuggest() {
  const box = $("#suggest"); if (!box) return;
  const s = suggestion();
  box.innerHTML = `<button class="suggest ${s.hot ? "hot" : ""} ${s.sleep ? "sleepy" : ""}"><span class="sg-ico">${s.ico}</span><span class="sg-t">${s.label ? `<small>${esc(s.label)}</small>` : ""}${esc(s.t)}</span><span class="sg-go">${s.btn || "GO ▶"}</span></button>`;
  $("button", box).onclick = () => { play("click"); if (s.go) go(s.go); else if (s.act) s.act(activeG()); };
}
function petAnim(btn, cls, ms = 700) { const s = btn && btn.querySelector("svg"); if (!s) return; s.classList.remove("squish", "spin", "sneeze", "munch", "happy", "gassy", "hop"); void s.getBoundingClientRect(); s.classList.add(cls); clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove(cls), ms); }
function say(text) { const b = $("#bubble"); if (!b) return; b.textContent = text; b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
function toot(g, btn) {
  play("fart"); G.stats.toots++; const r = btn.getBoundingClientRect(); gas(r.left + r.width * .5, r.top + r.height * .8, 18);
  petAnim(btn, "gassy", 900); say(pick(["*TOOT* ...excuse me.", "PFFRRT! That one had a melody.", "*toot* It wasn't me. It was the floor.", "Pardon my wheek-squeak."]));
  checkAchievements();
}
function boop(g, btn, e) {
  getAC();
  const svg = btn.querySelector("svg"), r = svg.getBoundingClientRect();
  const x = e.clientX, y = e.clientY;
  const nh = svg.querySelector(".nose-hit"), nr = nh && nh.getBoundingClientRect();
  // the nose is wherever the (drawn or vector) face put it, with a fingertip of slack
  const nose = nr && nr.width > 0 ? Math.hypot(x - (nr.left + nr.width / 2), y - (nr.top + nr.height / 2)) < Math.max(nr.width * .65, r.width * .09) : Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height * (132 / 198))) < r.width * .09;
  const t = performance.now();
  boopState.combo = t - boopState.last < 700 ? boopState.combo + 1 : 1; boopState.last = t;
  g.boops = (g.boops || 0) + 1; G.stats.boops++; questProgress("boop");
  if (isAsleep(g)) { haptic(5); sleepBoop(g, btn, x, y); loveBoop(x, y, false); saveSoon(); checkAchievements(); tutMark("boop"); return; }
  const joyGain = eventOn("parade") ? 3 : 1.5; g.joy = clamp(g.joy + joyGain, 0, 100);
  haptic(8);
  if (nose && hasPower(g, "coinsneeze") && Math.random() < .6) { setTimeout(() => { addCoins(rint(2, 6), [x, y]); floatText(x, y - 56, "COIN SNEEZE!", "#e0a800", 22); play("coin"); }, 250); }
  if (nose) { play("sneeze"); petAnim(btn, "sneeze", 900); floatText(x, y - 30, "ACHOO!", "#5fd3ff", 26); say(pick(["ACHOO! Hey, that's my nose!", "*sneeze* Bless me.", "My nose is VERY boopable and VERY sneezy."])); confetti(x, y, 10, false); }
  else { play("boop"); petAnim(btn, boopState.combo % 5 === 0 ? "spin" : "squish", 500); }
  loveBoop(x, y, nose);
  if (boopState.combo === 10) { play("giggle"); say("Hehehe! STOP! Okay don't stop!"); }
  if (boopState.combo === 25) { play("wheek"); confetti(x, y, 40); say("BOOP MANIA!!! I LOVE IT!"); }
  const coinChance = eventOn("parade") ? .12 : .035;
  if (g.joy > 60 && Math.random() < coinChance) { addCoins(rint(1, 5), [x, y]); }
  if (g.pers === "gassy" && Math.random() < .04) setTimeout(() => toot(g, btn), 300);
  refreshStatBars(g); saveSoon(); checkAchievements(); tutMark("boop");
  const tip = $(".tap-tip"); if (tip && G.stats.boops >= 15 && (G.stats.pets || 0) >= 10) tip.remove();
}
function refreshStatBars(g) {
  const s = $(".stats"); if (!s) return;
  const bars = $$(".stat", s); const vals = [g.food, g.joy, g.clean, g.health, g.energy ?? 80];
  bars.forEach((b, i) => { const v = vals[i], c = v > 60 ? "#7be04a" : v > 30 ? "#ffd84d" : "#ff5a5f"; const iEl = $("i", b); iEl.style.width = Math.round(v) + "%"; iEl.style.background = c; });
}
function openTray(cat, g) {
  const tray = $("#tray"); if (!tray) return;
  if (!tray.hidden && tray.dataset.cat === cat) { tray.hidden = true; return; }
  tray.dataset.cat = cat; tray.hidden = false;
  const title = { food: `Feed ${g.name}`, toy: `Play with ${g.name}`, care: `Groom ${g.name}` }[cat];
  const how = { food: `Drag a snack to ${g.name}'s mouth!`, toy: "Tap a toy to play!", care: "Drag the comb or sponge onto your guinea!" }[cat];
  const ids = Object.keys(G.inv).filter(id => ITEM[id] && ITEM[id].cat === cat && G.inv[id] > 0 && id !== "soap");
  const soapN = G.inv.soap || 0;
  const brush = cat === "care" ? `<button class="tray-it drag" data-drag="comb"><span class="ii">🪮</span><b>Comb</b><small>${tuftCount(g) ? tuftCount(g) + " messy bits" : "free"}</small></button><button class="tray-it drag ${soapN ? "" : "out"}" data-drag="soap"><span class="ii">🧽</span><b>Bubble Bath</b><small>x${soapN}</small></button>` : "";
  const pet = cat === "toy" ? `<button class="tray-it" data-tickle><span class="ii">🪶</span><b>Tickle</b><small>free</small></button>` : "";
  tray.innerHTML = `<div class="sheet-hd"><b>${esc(title)}</b><span class="muted">${esc(how)}</span><button class="sheet-x" aria-label="Close">✕</button></div><div class="tray-wrap"><button class="tray-arr l" data-tarr="-1" aria-label="Scroll left" hidden>◀</button><button class="tray-arr r" data-tarr="1" aria-label="Scroll right" hidden>▶</button><div class="tray-in">${brush}${pet}${ids.map(id => `<button class="tray-it ${dragKind(id) ? "drag" : ""}" ${dragKind(id) ? `data-drag="${id}"` : `data-use="${id}"`}>${itemIcon(id)}<b>${esc(ITEM[id].name)}</b><small>x${G.inv[id]}</small></button>`).join("")}
    ${!ids.length && cat !== "care" ? `<div class="tray-empty">No ${cat === "food" ? "food" : cat === "toy" ? "toys" : "care stuff"} in your bag! <button class="btn small" data-go="shop/squeakmart">Go shopping</button></div>` : ""}</div></div>`;
  const row = $(".tray-in", tray), arrL = $(".tray-arr.l", tray), arrR = $(".tray-arr.r", tray);
  const arrows = () => { const max = row.scrollWidth - row.clientWidth; row.parentNode.classList.toggle("has-arr", max > 6 || row.parentNode.classList.contains("has-arr")); arrL.hidden = row.scrollLeft < 6; arrR.hidden = max < 6 || row.scrollLeft > max - 6; };
  row.addEventListener("scroll", arrows, { passive: true }); requestAnimationFrame(arrows);
  $$("[data-tarr]", tray).forEach(b => b.onclick = () => { play("click"); row.scrollBy({ left: +b.dataset.tarr * Math.max(110, row.clientWidth * .7), behavior: "smooth" }); });
  $$("[data-go]", tray).forEach(b => b.onclick = () => go(b.dataset.go));
  $(".sheet-x", tray).onclick = () => { play("click"); tray.hidden = true; };
  $$("[data-use]", tray).forEach(b => b.onclick = () => useItem(g, b.dataset.use, b));
  $$("[data-drag]", tray).forEach(b => { b.addEventListener("touchstart", e => e.preventDefault(), { passive: false }); b.addEventListener("pointerdown", e => trayDragStart(e, b.dataset.drag, b)); });
  const tk = $("[data-tickle]", tray); if (tk) tk.onclick = () => {
    const last = g.tickled || 0; if (now() - last < 10 * MIN) { say("Hehe... I'm all tickled out. Later!"); play("buzz"); return; }
    g.tickled = now(); g.joy = clamp(g.joy + 8, 0, 100); tray.hidden = true; say("HEHEHEHE! STOP! NO DON'T STOP!"); animPlay("tickle"); refreshStatBars(g); saveSoon();
  };
}
function useItem(g, id, btn, dropVP) {
  const it = ITEM[id];
  const res = useOn(g, id);
  const pet = $("#pet"); const [x, y] = centerOf(pet);
  if (!res) return;
  if (res.full) { say(pick(["I'm SO full. My tummy is a balloon.", "No more! I'll pop!", "*burp* ...no thank you."])); play("burp"); return; }
  if (res.pointless) { say("I feel great! I don't need medicine."); play("buzz"); return; }
  if (res.maxed) { say("I've had all the vitamins I can have!"); play("buzz"); return; }
  const fromVP = dropVP || (btn && btn.getBoundingClientRect ? centerOf(btn) : null);
  const tr = $("#tray"); if (tr && !dropVP) tr.hidden = true;
  if (tr && dropVP && !tr.hidden) { const c = tr.dataset.cat; tr.hidden = true; openTray(c, g); }
  if (it.cat === "food") {
    say(res.fav ? `${it.name.toUpperCase()}!!! MY FAVOURITE!!!` : pick(["Nom nom nom!", "*crunch crunch*", "Mmm! More please!", `${it.name}? Yes please!`, "SNACK TIME!", "Gimme gimme gimme!"]));
    animEat(id, fromVP);
    if (id === "goldlettuce" || id === "rainbowcarrot") setTimeout(() => confetti(x, y, 60), 1500);
    const toots = Math.floor(res.toot) + (Math.random() < res.toot % 1 ? 1 : 0);
    for (let i = 0; i < toots; i++) setTimeout(() => toot(g, $("#pet") || pet), 3200 + i * 900);
  } else if (it.cat === "care") {
    say(id === "soap" ? pick(["Splish splash! Bath time!", "Bubbles! I LOVE bubbles!", "Scrub behind my ears!"]) : (res.text || "I feel SO much better!"));
    animCare(id, fromVP);
  } else if (it.cat === "toy") { say(pick(["WHEEEE!", "This is the BEST toy EVER!", "Again! Again!", "Play with me! PLAY WITH ME!"])); animPlay(id); }
  if (res.care) { addCoins(res.care, [x, y]); }
  if (res.text && it.cat !== "care") toast(res.text);
  refreshStatBars(g);
  
  if (it.cat === "food") tutMark("feed"); if (id === "soap") tutMark("bath");
  renderSuggest();
  checkAchievements();
}
let wardTab = "hat";
function openWardrobe(g) {
  const tabs = [["hat", "🎩 Hats"], ["face", "😎 Face"], ["neck", "🎀 Neck"], ["back", "🪽 Back"], ["feet", "👟 Feet"], ["fur", "🎨 Fur"]];
  const m = openModal(`<h2>${esc(g.name)}'s Wardrobe</h2>
    <div class="ward-prev" id="wprev"></div>
    <div class="tabs scroll ward-tabs">${tabs.map(([k, n]) => `<button class="tab" data-wtab="${k}">${n}</button>`).join("")}</div>
    <div id="wbody"></div>
    <div class="mrow"><button class="btn white" data-off>Take everything off</button><button class="btn pink" data-shop>🎀 Boutique</button></div>`, { onClose: () => { if (ROUTE.name === "home") render(); } });
  const draw = () => {
    $("#wprev", m.el).innerHTML = guineaSVG(g, { size: 150, mood: "happy" });
    $$("[data-wtab]", m.el).forEach(b => b.classList.toggle("on", b.dataset.wtab === wardTab));
    const body = $("#wbody", m.el);
    if (wardTab === "fur") {
      const dyes = Object.keys(DYES).filter(k => has("dye_" + k));
      body.innerHTML = g.genes.m ? `<p class="muted center">${esc(g.name)} has magic ${esc(MUTANTS[g.genes.m].n)} fur. It can't be dyed, but glitter works!</p>` : "";
      body.innerHTML += `<div class="ward-grid">
        ${g.genes.m ? "" : `<button class="ward-it ${!g.dye ? "on" : ""}" data-dye=""><span class="dye-dot" style="background:${FUR[g.genes.c].c}"></span><b>Natural</b><small>free</small></button>`}
        ${g.genes.m ? "" : Object.entries(DYES).map(([k, d]) => `<button class="ward-it ${g.dye === k ? "on" : ""} ${has("dye_" + k) || g.dye === k ? "" : "locked"}" data-dye="${k}"><span class="dye-dot" style="background:${k === "rainbow" ? "linear-gradient(135deg,#ff9fd0,#fff08a,#a6f0c6,#8fd3ff,#cdb6ff)" : d.c}"></span><b>${esc(d.n)}</b><small>${g.dye === k ? "wearing" : has("dye_" + k) ? "x" + G.inv["dye_" + k] : "buy at Salon"}</small></button>`).join("")}
        <button class="ward-it ${g.glitter ? "on" : ""} ${has("glitter") || g.glitter ? "" : "locked"}" data-glitter><span class="dye-dot" style="background:radial-gradient(#fff 1px,transparent 2px) 0 0/6px 6px,#ffd1ec">✨</span><b>Glitter</b><small>${g.glitter ? "tap to remove" : has("glitter") ? "x" + G.inv.glitter : "buy at Salon"}</small></button>
      </div><p class="muted center">Dye and glitter come from the <b>Salon</b> tab in Fluff Boutique.</p>`;
    } else {
      const items = OUTFITS.filter(o => o.slot === wardTab && G.owned[o.id]);
      body.innerHTML = items.length ? `<div class="ward-grid">${items.map(o => `<button class="ward-it ${g.outfit[o.slot] === o.id ? "on" : ""}" data-wear="${o.id}"><span class="ward-ico">${itemIcon(o.id)}</span><b>${esc(o.name)}</b></button>`).join("")}</div>` : `<div class="empty"><b>Nothing here yet!</b><p>Buy some at Fluff Boutique.</p></div>`;
    }
    $$("[data-wear]", m.el).forEach(b => b.onclick = () => { const o = ITEM[b.dataset.wear]; if (g.outfit[o.slot] === o.id) delete g.outfit[o.slot]; else g.outfit[o.slot] = o.id; play("pop"); saveSoon(); draw(); });
    $$("[data-dye]", m.el).forEach(b => b.onclick = () => {
      const k = b.dataset.dye;
      if (!k) { g.dye = null; play("squish"); saveSoon(); draw(); return; }
      if (g.dye === k) return;
      if (!has("dye_" + k)) { play("buzz"); toast("Buy this dye at the Salon in Fluff Boutique!", "🧴"); return; }
      addItem("dye_" + k, -1); g.dye = k; play("sparkle"); const [x, y] = centerOf($("#wprev", m.el)); confetti(x, y, 30, false); saveSoon(); draw();
    });
    const gl = $("[data-glitter]", m.el); if (gl) gl.onclick = () => {
      if (g.glitter) { g.glitter = false; play("squish"); saveSoon(); draw(); return; }
      if (!has("glitter")) { play("buzz"); toast("Buy Glitter Fur Spray at the Salon!", "✨"); return; }
      addItem("glitter", -1); g.glitter = true; play("sparkle"); const [x, y] = centerOf($("#wprev", m.el)); confetti(x, y, 40, true); saveSoon(); draw();
    };
  };
  $$("[data-wtab]", m.el).forEach(b => b.onclick = () => { wardTab = b.dataset.wtab; play("click"); draw(); });
  $("[data-off]", m.el).onclick = () => { g.outfit = {}; play("squish"); saveSoon(); draw(); };
  $("[data-shop]", m.el).onclick = () => { m.close(); go("shop/boutique"); };
  draw();
}

/* ---------- packages & reveal ---------- */
function openPackage(pk) {
  if (!pk) return;
  const c = COURIERS.find(x => x.id === pk.courier) || COURIERS[0];
  const rewards = packageRewards(pk);
  G.packages = G.packages.filter(p => p !== pk);
  G.stats.packages++; questProgress("package"); addXP(10); tutMark("package");
  rewards.forEach(grant); saveSoon(); refreshBadges();
  if (pk.courier === "toot") { play("fart"); gas(innerWidth / 2, innerHeight * .6, 26); }
  revealSequence({ title: pk.welcome ? "Welcome to Wheek World!" : c.name, ico: c.ico, line: pk.welcome ? "Welcome to Wheek World, dear! Here's a little something to get you started. Grandma loves you!" : c.line, box: "📦", rewards }, () => { if (ROUTE.name === "home") render(); checkAchievements(); });
}
function rewardCard(rw) {
  const rar = RARITY[rarityOfReward(rw)];
  let art = "", name = "", sub = "";
  if (rw.coins) { art = `<span class="ii big">${COIN}</span>`; name = `${fmt(rw.coins)} coins`; }
  else if (rw.squishy) { const s = SQUISHIES.find(x => x.id === rw.squishy); art = squishySVG(s); name = s.name; sub = rw.dupe ? "Duplicate! +15 coins" : "NEW for your collection!"; }
  else if (rw.guinea) { art = guineaSVG({ genes: rw.guinea.genes, born: now() - 4 * DAY, life: 20 }, { size: 120, mood: "happy" }); name = `${rw.guinea.name} the ${coatName(rw.guinea.genes)}`; sub = rw.where === "nursery" ? "No room! Waiting at the Adoption Center nursery." : `A new guinea! Lives in your ${rw.where}.`; }
  else { const it = ITEM[rw.item]; art = itemIcon(rw.item, true); name = (rw.n > 1 ? rw.n + "x " : "") + it.name; sub = rw.dupe ? `Already owned! +${rw.refund} coins instead` : it.cat === "outfit" ? "New outfit! Try it on." : it.cat === "decor" ? "New decor! Place it from your Bag." : ""; }
  return `<div class="rw" style="--rc:${rar.c}"><div class="rw-art">${art}</div><div class="rw-txt"><span class="rw-rar">${rar.n}</span><b>${esc(name)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}</div></div>`;
}
function revealSequence(o, after) {
  const best = o.rewards.reduce((b, rw) => Math.max(b, Object.keys(RARITY).indexOf(rarityOfReward(rw))), 0);
  const rarKey = Object.keys(RARITY)[best];
  const m = openModal(`<div class="reveal">
      <div class="rv-who">${o.ico ? `<span class="rv-ico">${o.ico}</span>` : ""}<div><b>${esc(o.title)}</b><p>${esc(o.line || "")}</p></div></div>
      <button class="rv-box" id="rvBox" style="--rc:${RARITY[rarKey].c}"><span class="rv-glow"></span><span class="rv-b">${o.box || "🎁"}</span><span class="rv-tap">Tap to open!</span></button>
      <div class="rv-items" id="rvItems" hidden>${o.rewards.map(rewardCard).join("")}</div>
      <div class="mrow" id="rvDone" hidden><button class="btn green" data-ok>Yay!</button></div>
    </div>`, { sticky: true, noClose: true, onClose: after });
  const box = $("#rvBox", m.el); let taps = 0;
  box.onclick = () => {
    taps++; play("shake"); haptic(20); box.classList.remove("shk"); void box.offsetWidth; box.classList.add("shk");
    box.style.setProperty("--k", taps);
    if (taps >= 3) {
      box.onclick = null; box.classList.add("boom"); play("open");
      const [x, y] = centerOf(box);
      setTimeout(() => {
        confetti(x, y, 50 + best * 30);
        if (best >= 3) { play("bigwin"); document.body.classList.add("flash"); setTimeout(() => document.body.classList.remove("flash"), 500); } else if (best >= 1) play("win"); else play("pop");
        box.hidden = true; $("#rvItems", m.el).hidden = false; $("#rvDone", m.el).hidden = false;
        $$(".rw", m.el).forEach((r, i) => { r.style.animationDelay = (i * .15) + "s"; });
      }, 350);
    }
  };
  $("[data-ok]", m.el).onclick = () => { play("click"); m.close(); };
}

/* ---------- event popups ---------- */
EVENT_VIEWS.level = (e, done) => {
  const gift = LEVEL_GIFTS[e.level];
  if (gift) addItem(gift[0], gift[1]);
  addCoins(50 + e.level * 10);
  play("levelup"); confetti(innerWidth / 2, innerHeight / 3, 120);
  const m = openModal(`<div class="center"><div class="big-emoji">⭐</div><h2>Level ${e.level}!</h2><p class="mtext">You're a level ${e.level} Guinea Keeper! +${50 + e.level * 10} coins${gift ? ` and <b>${gift[1]}x ${esc(ITEM[gift[0]].name)}</b>` : ""}!</p><div class="mrow"><button class="btn green" data-ok>Woohoo!</button></div></div>`, { onClose: done });
  $("[data-ok]", m.el).onclick = () => m.close();
};
EVENT_VIEWS.achievement = (e, done) => {
  const a = ACHIEVEMENTS.find(x => x.id === e.id);
  addCoins(a.r); play("fanfare"); confetti(innerWidth / 2, innerHeight / 3, 80);
  const m = openModal(`<div class="center"><div class="big-emoji">${a.ico}</div><p class="kicker">Trophy unlocked!</p><h2>${esc(a.n)}</h2><p class="mtext">${esc(a.d)}. +${a.r} coins${a.give ? ` and a special prize: <b>${esc(ITEM[a.give].name)}</b>!` : "!"}</p><div class="mrow"><button class="btn green" data-ok>Awesome!</button></div></div>`, { onClose: done });
  $("[data-ok]", m.el).onclick = () => m.close();
};
EVENT_VIEWS.worldEvent = (e, done) => { showWorldEvent(done); };
function showWorldEvent(done) {
  const ev = currentEvent();
  const m = openModal(`<div class="center"><p class="kicker">This hour in Wheek World</p><div class="big-emoji">${ev.ico}</div><h2>${esc(ev.name)}</h2><p class="mtext">${esc(ev.desc)}</p><p class="muted">Ends in ${minsLeftInHour()} minutes. Something new happens every hour!</p><div class="mrow">${ev.id === "merchant" ? `<button class="btn lilac" data-go="shop/merchant">Visit the Merchant</button>` : ev.id === "squishyrain" ? `<button class="btn sky" data-go="map">Go to the Map</button>` : ""}<button class="btn green" data-ok>Cool!</button></div></div>`, { onClose: done });
  $("[data-ok]", m.el).onclick = () => m.close();
  const g = $("[data-go]", m.el); if (g) g.onclick = () => { m.close(); go(g.dataset.go); };
  play("sparkle");
}
EVENT_VIEWS.daily = (e, done) => {
  const day = ((G.daily.streak - 1) % 7);
  const gift = STREAK_GIFTS[day];
  addCoins(gift.coins); if (gift.item) addItem(gift.item[0], gift.item[1]);
  play("fanfare");
  const m = openModal(`<div class="center"><p class="kicker">Daily visit bonus</p><h2>Day ${G.daily.streak} streak!</h2>
    <div class="streak">${STREAK_GIFTS.map((s, i) => `<div class="sd ${i < day ? "got" : i === day ? "today" : ""}"><small>Day ${i + 1}</small><span>${s.item ? ITEM[s.item[0]].ico : "🪙"}</span><b>${s.coins}</b></div>`).join("")}</div>
    <p class="mtext">+${gift.coins} coins${gift.item ? ` and ${gift.item[1]}x ${esc(ITEM[gift.item[0]].name)}` : ""}! Come back tomorrow for more.</p>
    <h3 class="sub">Today's quests</h3>${questList()}
    <div class="mrow"><button class="btn green" data-ok>Let's go!</button></div></div>`, { onClose: done });
  $("[data-ok]", m.el).onclick = () => m.close(); wireQuests(m);
};
function questList() { return `<div class="quests">${G.daily.quests.map(q => `<div class="q ${q.done ? "done" : ""}"><span class="qc">${q.done ? "✅" : "⬜"}</span><span class="qt">${esc(q.t)}<small>${Math.min(q.have, q.n)}/${q.n} · ${COIN}${q.r}</small></span>${q.done ? `<span class="qr">Done!</span>` : `<button class="btn small green qgo" data-qgo="${q.k}">Go ▶</button>`}</div>`).join("")}</div>`; }
function wireQuests(m) { $$("[data-qgo]", m.el).forEach(b => b.onclick = () => { play("click"); const k = b.dataset.qgo; m.close(); setTimeout(() => goQuest(k), 250); }); }
function showQuests() {
  const m = openModal(`<h2>Daily Quests</h2><p class="muted center">Do these for bonus coins! Tap Go to start one. New quests every day. Streak: ${G.daily.streak} day${G.daily.streak === 1 ? "" : "s"} 🔥</p>${questList()}<div class="mrow"><button class="btn green" data-ok>OK</button></div>`);
  $("[data-ok]", m.el).onclick = () => m.close(); wireQuests(m);
}
EVENT_VIEWS.birth = (e, done) => {
  const babies = e.ids.map(id => G.guineas.find(g => g.id === id) || G.nursery.find(g => g.id === id)).filter(Boolean);
  play("fanfare"); setTimeout(() => play("wheek"), 600);
  const m = openModal(`<div class="center"><p class="kicker">It's a litter!</p><h2>${esc(e.mom)} had ${babies.length} ${babies.length === 1 ? "baby" : "babies"}!</h2><p class="muted">Dad is ${esc(e.dad)}. Tap each blanket to meet them!</p>
    <div class="babies">${babies.map((b, i) => `<button class="baby" data-b="${i}" style="--tc:${TIERS[tierOf(b)].c}"><span class="blanket">🧺</span><span class="bb" hidden>${guineaSVG(b, { size: 96, mood: "happy" })}<b>${esc(b.name)}</b> ${sexIco(b)}<small>${esc(coatName(b.genes))}</small>${tierChip(b)}${b.looksLike ? `<small class="looks">🪞 Has ${esc(b.looksLike.from)}'s ${esc(b.looksLike.what)}!</small>` : ""}</span></button>`).join("")}</div>
    <div class="mrow"><button class="btn green" data-ok>So cute!</button></div></div>`, { onClose: () => { done(); if (ROUTE.name === "home" || ROUTE.name === "pets") render(); } });
  $$("[data-b]", m.el).forEach(b => b.onclick = () => {
    if (b.classList.contains("open")) return; b.classList.add("open"); $(".blanket", b).hidden = true; $(".bb", b).hidden = false;
    const bb = babies[+b.dataset.b], t = tierOf(bb); const [x, y] = centerOf(b);
    if (t >= 3) { play("bigwin"); confetti(x, y, 100); } else if (t >= 1) { play("win"); confetti(x, y, 40); } else { play("wheek"); hearts(x, y, 6); }
  });
  $("[data-ok]", m.el).onclick = () => m.close();
};
EVENT_VIEWS.passed = (e, done) => {
  play("sad");
  const m = openModal(`<div class="center passed"><p class="kicker">Rainbow Meadow</p>
    <div class="ghost-pet">${guineaSVG({ genes: e.genes, outfit: e.outfit, born: now() - 10 * DAY, life: 100 }, { size: 140, mood: "sleepy" })}<span class="rainbow-arc"></span></div>
    <h2>${esc(e.name)} has gone to Rainbow Meadow</h2>
    <p class="mtext">${esc(e.name)} lived ${e.days} wonderful days${e.kids ? `, had ${e.kids} ${e.kids === 1 ? "baby" : "babies"}` : ""} and got ${fmt(e.boops)} boops. ${esc(e.name)} was very, very loved. 🌈</p>
    <p class="muted">${esc(e.name)} left you a Rainbow Keepsake. You can visit anytime in Rainbow Meadow.</p>
    <div class="mrow"><button class="btn lilac" data-ok>Goodbye, ${esc(e.name)} 💜</button></div></div>`, { onClose: done });
  $("[data-ok]", m.el).onclick = () => m.close();
};
EVENT_VIEWS.rescue = (e, done) => {
  const g = G.guineas.find(x => x.id === e.id);
  const m = openModal(`<div class="center"><div class="big-emoji">${npcArt("grandma", "👵")}</div><h2>Grandma Wheek is here!</h2><p class="mtext">"Oh sweetie, your hutch is so quiet. I brought you someone special who needs a friend."</p>${g ? guineaSVG(g, { size: 140, mood: "happy" }) : ""}<p class="mtext">Meet <b>${g ? esc(g.name) : "your new friend"}</b>!</p><div class="mrow"><button class="btn green" data-ok>Hello!</button></div></div>`, { onClose: () => { done(); render(); } });
  $("[data-ok]", m.el).onclick = () => m.close();
};
EVENT_VIEWS.elder = (e, done) => done();
const GREW_TEXT = {
  kid: n => `${n} isn't a tiny baby any more! Kids are bigger, zoomier and VERY curious.`,
  adult: n => `${n} is all grown up! Grown-ups can go on Guinea Dates and have babies of their own.`,
  elder: n => `${n} is a Golden Oldie now! Silver fur, sleepy eyes and lots of stories. Old guineas nap more and love gentle boops. They'll be with you forever.`,
  ancient: n => `${n} is a Wise Old Legend! Fancy spectacles, a fluffy white beard and the best stories in Wheek World.`,
};
EVENT_VIEWS.grew = (e, done) => {
  const g = G.guineas.find(x => x.id === e.id); if (!g || !GREW_TEXT[e.to]) return done();
  play("fanfare");
  const before = guineaSVG(Object.assign({}, g, { born: now() - ({ kid: .5, adult: 2, elder: 10, ancient: 30 }[e.to]) * DAY }), { size: 92, mood: "happy" });
  const m = openModal(`<div class="center grew"><p class="kicker">Happy birthday!</p><div class="grew-row"><span class="grew-a">${before}</span><span class="grew-arrow">➜</span><span class="grew-b">${guineaSVG(g, { size: 130, mood: "happy" })}</span></div><h2>${esc(g.name)} grew into a ${STAGES[e.to]}!</h2><p class="mtext">${GREW_TEXT[e.to](esc(g.name))}</p><div class="mrow"><button class="btn green" data-ok>Yay, ${esc(g.name)}! 🎂</button></div></div>`, { onClose: () => { done(); if (ROUTE.name === "home") render(); } });
  setTimeout(() => confetti(innerWidth / 2, innerHeight * .35, 90), 250);
  $("[data-ok]", m.el).onclick = () => m.close();
};
EVENT_VIEWS.sick = (e, done) => {
  const g = G.guineas.find(x => x.id === e.id); if (!g || !g.sick) return done();
  play("sad");
  const m = openModal(`<div class="center">${guineaSVG(g, { size: 130, mood: "sad" })}<h2>${esc(g.name)} is sick!</h2><p class="mtext">Being hungry, dirty or bored for too long made ${esc(g.name)} poorly. Sick guineas feel awful, so get them better fast! Use Get-Well Gummies or visit Dr. Hootsworth at the Vet.</p><div class="mrow"><button class="btn white" data-ok>Later</button><button class="btn green" data-vet>To the Vet!</button></div></div>`, { onClose: done });
  $("[data-ok]", m.el).onclick = () => m.close();
  $("[data-vet]", m.el).onclick = () => { m.close(); go("place/vet"); };
};
