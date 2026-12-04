/* Wheek World: FAMILIES. Family trees, ducklings that follow mom on the farm, named family homes,
   family resemblance + heirlooms, weekly family reunions, elders teaching tricks, and the Family Album.
   Every guinea that ever lived is remembered in G.fam (so trees still work after a guinea is rehomed).
   pids = parent ids, gpids = grandparent ids (set at birth, see giveBirth + famFix in systems.js). */
"use strict";

/* ---------- the family registry ---------- */
function famReg(g, extra) {
  if (!g || !g.id) return;
  if (!G.fam) G.fam = {};
  const o = G.fam[g.id] || {};
  Object.assign(o, { n: g.name, s: g.sex, genes: g.genes, outfit: Object.assign({}, g.outfit || {}), pids: g.pids || null, gpids: g.gpids || null, born: g.born, gen: g.gen || 1, pers: g.pers }, extra || {});
  G.fam[g.id] = o;
}
function famSync() { famFix(); [...G.guineas, ...(G.nursery || [])].forEach(g => famReg(g)); }
/* a guinea, alive or remembered, by id: the real one if we still have it */
function famGet(id) { return G.guineas.find(x => x.id === id) || (G.nursery || []).find(x => x.id === id) || (G.fam && G.fam[id] ? Object.assign({ id, name: G.fam[id].n, sex: G.fam[id].s, gone: G.fam[id].gone, remembered: true }, G.fam[id], { name: G.fam[id].n, sex: G.fam[id].s }) : null); }
const famAll = () => Object.keys(G.fam || {});
const kidsOf = id => famAll().filter(k => (G.fam[k].pids || []).includes(id));
const parentsOf = g => (g.pids || []).filter(p => p && !String(p).startsWith("name:"));
function siblingsOf(g) { const ps = parentsOf(g); if (!ps.length) return []; return famAll().filter(k => k !== g.id && (G.fam[k].pids || []).some(p => ps.includes(p))); }
function partnersOf(id) { const out = new Set(); kidsOf(id).forEach(k => (G.fam[k].pids || []).forEach(p => { if (p !== id) out.add(p); })); return [...out]; }
const famSnap = g => ({ genes: g.genes, outfit: g.outfit || {}, born: g.born, sex: g.sex, name: g.name || g.n });
function famSVG(g, size, mood = "happy") { try { return guineaSVG(Object.assign({ outfit: {}, born: now() }, g), { size, mood }); } catch { return `<span style="font-size:${size * .5}px">🐹</span>`; } }

/* ---------- 7. the family album ---------- */
function albumAdd(ico, text, ids) {
  if (!G.album) G.album = [];
  G.album.unshift({ t: now(), ico, text, ids: (ids || []).slice(0, 8) });
  if (G.album.length > 300) G.album.length = 300;
  saveSoon();
}
function albumHTML() {
  const A = G.album || [];
  if (!A.length) return `<div class="card note center">📖 Your family album is empty. Births, birthdays, family reunions, heirlooms and tricks will all be saved here as pages!</div>`;
  const best = Math.max(1, ...G.guineas.map(g => g.gen || 1));
  return `<div class="card note center">👑 Oldest family line: <b>Generation ${best}</b>${best < 5 ? `. Reach Generation 5 for the Dynasty trophy!` : `. A real Dynasty!`}</div>
    <div class="album">${A.map(p => `<div class="album-pg card"><div class="ap-hd"><span class="ap-ico">${p.ico}</span><small>${new Date(p.t).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</small></div><p>${esc(p.text)}</p>${p.ids && p.ids.length ? `<div class="ap-row">${p.ids.map(id => { const g = famGet(id); return g ? `<span class="ap-g">${famSVG(g, 54)}</span>` : ""; }).join("")}</div>` : ""}</div>`).join("")}</div>`;
}

/* ---------- 1. family tree ---------- */
function relWord(g, who) {
  const girl = (g.sex || g.s) === "sow";
  return { gp: girl ? "Grandma" : "Grandpa", p: girl ? "Mom" : "Dad", sib: girl ? "Sister" : "Brother", kid: girl ? "Daughter" : "Son", gk: girl ? "Granddaughter" : "Grandson", mate: "Partner" }[who];
}
function treeNode(id, who) {
  const g = famGet(id); if (!g) return "";
  const here = G.guineas.find(x => x.id === id);
  return `<button class="tn ${who === "me" ? "tn-me" : ""} ${here ? "" : "gone"}" ${here ? `data-tree="${id}"` : "disabled"}>${famSVG(g, who === "me" ? 96 : 62, "happy")}<b>${esc(g.name)}</b><small>${who === "me" ? `Generation ${g.gen || 1}` : esc(relWord(g, who))}${here ? "" : " · 💌 rehomed"}</small></button>`;
}
VIEWS.tree = (el, id) => {
  famSync();
  const g = G.guineas.find(x => x.id === id) || G.guineas.find(x => x.id === G.active);
  const ps = parentsOf(g), gps = (g.gpids || []).filter(x => !String(x).startsWith("name:"));
  const sibs = siblingsOf(g), kids = kidsOf(g.id), gks = kids.flatMap(k => kidsOf(k)), mates = partnersOf(g.id);
  const row = (title, ids, who) => ids.length ? `<h2 class="sec">${title}</h2><div class="tree-row">${ids.map(x => treeNode(x, who)).join("")}</div>` : "";
  const lonely = !ps.length && !kids.length && !sibs.length;
  el.innerHTML = `<div class="pad">
    <button class="back" data-back>◀ Back</button>
    <h1 class="page-t">🌳 ${esc(g.name)}'s Family</h1>
    ${row("👵 Grandparents", gps, "gp")}
    ${row("💞 Parents", ps, "p")}
    <div class="tree-row center-row">${treeNode(g.id, "me")}${mates.map(x => treeNode(x, "mate")).join("")}</div>
    ${row("👫 Brothers & sisters", sibs, "sib")}
    ${row("🍼 Babies", kids, "kid")}
    ${row("🐣 Grandbabies", gks, "gk")}
    ${lonely ? `<div class="card note center">${esc(g.name)} is the very first of their family line! Go on a 💕 Guinea Date to start a family. Babies, grandbabies and great-grandbabies will all show up here.</div>` : ""}
    ${g.looksLike ? `<div class="card note">🪞 ${esc(g.name)} has ${esc(g.looksLike.from)}'s ${esc(g.looksLike.what)}!</div>` : ""}
    <p class="muted center">Tap a guinea to see their family tree. Generation ${g.gen || 1} means ${g.gen > 1 ? `${g.gen - 1} ${g.gen > 2 ? "generations" : "generation"} came before ${esc(g.name)}` : "the start of a family line"}.</p>
  </div>`;
  $("[data-back]", el).onclick = () => { play("click"); back(); };
  $$("[data-tree]", el).forEach(b => b.onclick = () => { play("wheek"); if (b.dataset.tree !== g.id) go("tree/" + b.dataset.tree); });
};

/* ---------- 2 + 3. families on the farm ---------- */
/* who looks after a farm baby: mom first, then dad, then a grandparent, all on the farm */
function farmGuardian(g, herd) {
  const st = stageOf(g); if (st !== "baby" && st !== "kid") return null;
  for (const id of [...parentsOf(g), ...(g.gpids || [])]) { const p = herd.find(x => x.id === id); if (p && stageOf(p) !== "baby" && stageOf(p) !== "kid") return p; }
  return null;
}
/* a named farm home and the family that lives there */
function familyHomeOf(g) {
  const homes = (G.farm.grid || []).filter(s => s.fam);
  for (const s of homes) if (s.fam === g.id || famOf(g).has(s.fam) || partnersOf(s.fam).includes(g.id)) return s;
  return null;
}
function familyOnFarm(g, herd) {
  const f = famOf(g);
  return herd.filter(x => x !== g && (famOf(x).has(g.id) || f.has(x.id) || [...famOf(x)].some(id => f.has(id) && id !== x.id) || partnersOf(g.id).includes(x.id)));
}
function farmHomeNameSheet(s, done) {
  const b = FB[s.t], herd = farmList();
  const heads = herd.filter(g => stageOf(g) !== "baby" && stageOf(g) !== "kid");
  const m = openModal(`<div class="center"><div class="big-emoji">${b.ico}</div><h2>${s.name ? esc(s.name) : "Make it a family home"}</h2>
    <p class="mtext">Name this home and pick a family to live in it. That family will hang out around it on the farm!</p>
    <button class="btn white" data-name>🏷️ ${s.name ? "Rename it" : "Give it a name"}</button>
    <h2 class="sec">👪 Which family lives here?</h2>
    <div class="fam-pick">${heads.map(g => `<button class="fp ${s.fam === g.id ? "on" : ""}" data-head="${g.id}">${famSVG(g, 54)}<b>${esc(g.name)}</b><small>${esc(familyName(g))}</small></button>`).join("") || `<p class="muted">Grown-up guineas on the farm can be the head of a family.</p>`}</div>
    <div class="mrow">${s.fam ? `<button class="btn white small" data-nofam>No family</button>` : ""}<button class="btn green" data-ok>Done</button></div></div>`, { onClose: done });
  $("[data-ok]", m.el).onclick = () => m.close();
  $("[data-name]", m.el).onclick = async () => {
    const head = s.fam && famGet(s.fam);
    const n = await promptBox("Name this home", s.name || (head ? `The ${head.name} Family ${pick(["Burrow", "Hideout", "Cottage", "Nest", "Hutch"])}` : ""), 28);
    if (n) { s.name = n; play("pop"); albumAdd(b.ico, `A home got a name: ${n}!`, head ? [head.id] : []); saveSoon(); m.close(); }
  };
  $$("[data-head]", m.el).forEach(x => x.onclick = () => { s.fam = x.dataset.head; const h = famGet(s.fam); if (!s.name && h) s.name = `The ${h.name} Family Home`; play("wheek"); saveSoon(); m.close(); });
  const nf = $("[data-nofam]", m.el); if (nf) nf.onclick = () => { s.fam = null; play("pop"); saveSoon(); m.close(); };
}
const familyName = g => { const r = rootOf(g); return r && r.id !== g.id ? `${r.name}'s family` : (kidsOf(g.id).length ? "Head of a family" : "No babies yet"); };
function rootOf(g) { let cur = g; for (let i = 0; i < 6; i++) { const p = parentsOf(cur).map(famGet).filter(Boolean)[0]; if (!p) break; cur = p; } return cur; }

/* ---------- 4. resemblance (at birth) + heirlooms ---------- */
function famResemble(b, mom, dadId) {
  const gps = [...parentsOf(mom), ...(G.fam && G.fam[dadId] ? (G.fam[dadId].pids || []) : [])].map(famGet).filter(x => x && x.genes);
  if (!gps.length || Math.random() > .4) return;
  const gp = pick(gps), what = pick([["e", "eyes"], ["p", "pattern"], ["c", "fur colour"], ["h", "hair"]]);
  b.genes[what[0]] = gp.genes[what[0]];
  b.looksLike = { from: gp.name, what: what[0] === "e" ? `${EYES[gp.genes.e].n.toLowerCase()} eyes` : what[1], id: gp.id };
}
function heirloomSheet(g) {
  const worn = Object.entries(g.outfit || {}).filter(([, id]) => ITEM[id]);
  const young = G.guineas.filter(x => x !== g && famOf(x).has(g.id));
  if (!worn.length || !young.length) { toast(!worn.length ? `${g.name} isn't wearing anything to pass down. Dress them up first!` : `${g.name} needs kids or grandkids to pass an heirloom to.`, "🎁"); return; }
  let item = worn[0][1], to = young[0].id;
  const draw = () => {
    const m = openModal(`<div class="center"><h2>🎁 Pass down an heirloom</h2><p class="mtext">${esc(g.name)} gives something they wear to a kid or grandkid to keep forever.</p>
      <h2 class="sec">What?</h2><div class="fam-pick">${worn.map(([, id]) => `<button class="fp ${item === id ? "on" : ""}" data-it="${id}"><span class="big-emoji sm">${ITEM[id].ico}</span><b>${esc(ITEM[id].name)}</b></button>`).join("")}</div>
      <h2 class="sec">To who?</h2><div class="fam-pick">${young.map(x => `<button class="fp ${to === x.id ? "on" : ""}" data-to="${x.id}">${famSVG(x, 54)}<b>${esc(x.name)}</b><small>${esc(relLabel(x, g) || "family")}</small></button>`).join("")}</div>
      <div class="mrow"><button class="btn white" data-no>Not now</button><button class="btn green" data-give>Give it! 🎁</button></div></div>`);
    $$("[data-it]", m.el).forEach(b => b.onclick = () => { item = b.dataset.it; m.close(); setTimeout(draw, 230); });
    $$("[data-to]", m.el).forEach(b => b.onclick = () => { to = b.dataset.to; m.close(); setTimeout(draw, 230); });
    $("[data-no]", m.el).onclick = () => m.close();
    $("[data-give]", m.el).onclick = () => {
      const kid = G.guineas.find(x => x.id === to), slot = ITEM[item].slot || Object.keys(g.outfit).find(k => g.outfit[k] === item);
      delete g.outfit[slot]; kid.outfit = kid.outfit || {}; kid.outfit[slot] = item; kid.heirloom = { id: item, from: g.name, fromId: g.id };
      play("fanfare"); confetti(innerWidth / 2, innerHeight / 3, 40);
      albumAdd("🎁", `${g.name} passed down the ${ITEM[item].name} to ${kid.name}. A family heirloom!`, [g.id, kid.id]);
      famReg(g); famReg(kid); saveSoon(); m.close(); setTimeout(render, 250);
    };
  };
  draw();
}

/* ---------- 6. grandparents and elders teach tricks ---------- */
const canPassDown = g => (isOld(stageOf(g)) || G.guineas.some(x => (x.gpids || []).includes(g.id))) && Object.keys(g.outfit || {}).length && G.guineas.some(x => x !== g && famOf(x).has(g.id));
const FAM_TRICKS = {
  whiz: { n: "Game Whiz", ico: "🎮", d: "+10% coins from games while it's your buddy." },
  tidy: { n: "Tidy Paws", ico: "🧼", d: "Gets dirty 30% slower." },
  saver: { n: "Snack Saver", ico: "🥕", d: "Gets hungry 25% slower." },
  party: { n: "Party Starter", ico: "🎉", d: "Gets bored 25% slower." },
  snuggle: { n: "Snuggle Pro", ico: "🤗", d: "+25% Love from every boop while it's your buddy." },
};
const LESSONS_NEEDED = 2;
const hasTrick = (g, k) => !!g && g.trick === k;
function elderTeacherOf(g, herd) {
  const st = stageOf(g); if (st !== "baby" && st !== "kid") return null;
  const grown = e => !["baby", "kid"].includes(stageOf(e));
  return herd.find(e => e !== g && grown(e) && (g.gpids || []).includes(e.id)) || herd.find(e => e !== g && isOld(stageOf(e)) && famOf(g).has(e.id)) || null;
}
function famTick() {
  if (!G.flags || !G.flags.intro) return;
  const day = dayKey(), herd = farmList ? farmList() : [];
  for (const g of herd) {
    if (g.trick) continue;
    const t = elderTeacherOf(g, herd); if (!t || g.lessonDay === day) continue;
    g.lessonDay = day; g.lessons = (g.lessons || 0) + 1; g.teacher = t.name;
    if (g.lessons >= LESSONS_NEEDED) {
      g.trick = pick(Object.keys(FAM_TRICKS));
      albumAdd(FAM_TRICKS[g.trick].ico, `${t.name} taught ${g.name} a trick: ${FAM_TRICKS[g.trick].n}!`, [t.id, g.id]);
      queueEvent({ type: "trick", id: g.id, by: t.id });
    }
  }
  // 5. a family reunion once a week when 3 generations are together
  const wk = Math.floor(now() / (7 * DAY));
  if (G.reunionWk !== wk) {
    const fam = reunionFamily();
    if (fam) { G.reunionWk = wk; queueEvent({ type: "reunion", ids: fam.map(x => x.id) }); }
  }
}
function reunionFamily() {
  for (const kid of G.guineas) {
    const gp = (kid.gpids || []).map(id => G.guineas.find(x => x.id === id)).find(Boolean);
    const p = parentsOf(kid).map(id => G.guineas.find(x => x.id === id)).find(Boolean);
    if (gp && p) {
      const head = rootOf(gp), blood = [head, ...G.guineas.filter(x => x !== head && famOf(x).has(head.id))];
      const mates = blood.flatMap(x => partnersOf(x.id)).map(id => G.guineas.find(y => y.id === id)).filter(y => y && !blood.includes(y));
      return [...blood, ...new Set(mates)].sort((a, b) => (a.gen || 1) - (b.gen || 1) || a.born - b.born).slice(0, 10);
    }
  }
  return null;
}
EVENT_VIEWS.reunion = (e, done) => {
  const fam = e.ids.map(id => G.guineas.find(x => x.id === id)).filter(Boolean);
  if (fam.length < 3) return done();
  const gens = new Set(fam.map(g => g.gen || 1)).size, coins = 60 + 30 * fam.length;
  fam.forEach(g => { g.joy = clamp(g.joy + 25, 0, 100); });
  play("fanfare"); setTimeout(() => play("wheek"), 500);
  const m = openModal(`<div class="center"><p class="kicker">📸 Family Reunion!</p><h2>The ${esc(fam[0].name)} family got together!</h2>
    <div class="reunion"><div class="picnic">${fam.map((g, i) => `<span class="rg" style="--i:${i}">${famSVG(g, fam.length > 6 ? 56 : 70)}</span>`).join("")}</div></div>
    <p class="mtext">${gens} generations had a picnic and took a family photo! Everyone got +25 fun. The photo is in your 📖 Family Album.</p>
    <div class="earned">${COIN} +${coins}</div><div class="mrow"><button class="btn green" data-ok>Say cheese! 🧀</button></div></div>`, { onClose: () => { done(); if (ROUTE.name === "home") render(); } });
  addCoins(coins, [innerWidth / 2, innerHeight / 2]); confetti(innerWidth / 2, innerHeight / 3, 60);
  albumAdd("📸", `Family Reunion! ${gens} generations of the ${fam[0].name} family had a picnic.`, fam.map(g => g.id));
  $("[data-ok]", m.el).onclick = () => m.close();
};
EVENT_VIEWS.trick = (e, done) => {
  const g = G.guineas.find(x => x.id === e.id), t = G.guineas.find(x => x.id === e.by);
  if (!g || !g.trick) return done();
  const T = FAM_TRICKS[g.trick]; play("fanfare");
  const m = openModal(`<div class="center"><p class="kicker">📚 Lesson complete!</p><div class="teach">${t ? famSVG(t, 90) : ""}<span class="big-emoji sm">➜</span>${famSVG(g, 80)}</div>
    <h2>${t ? esc(t.name) : "Grandma"} taught ${esc(g.name)} a trick!</h2><p class="mtext"><b>${T.ico} ${esc(T.n)}</b><br>${esc(T.d)}</p><div class="mrow"><button class="btn green" data-ok>So smart!</button></div></div>`, { onClose: done });
  $("[data-ok]", m.el).onclick = () => m.close();
};

/* pet page extras: family button rows, trick + lessons + heirloom */
function famFactsHTML(g) {
  const herd = farmList(), t = !g.trick && elderTeacherOf(g, herd);
  return `${g.trick ? `<div><span>Trick</span><b>${FAM_TRICKS[g.trick].ico} ${esc(FAM_TRICKS[g.trick].n)}</b><small>${esc(FAM_TRICKS[g.trick].d)}${g.teacher ? ` Taught by ${esc(g.teacher)}.` : ""}</small></div>` : ""}
    ${!g.trick && (g.lessons || t) ? `<div><span>Lessons</span><b>📚 ${g.lessons || 0}/${LESSONS_NEEDED}</b><small>${t ? `${esc(t.name)} teaches ${esc(g.name)} once a day on the farm.` : "A grandparent or elder in the family on the farm can teach a trick."}</small></div>` : ""}
    ${g.heirloom && ITEM[g.heirloom.id] ? `<div><span>Heirloom</span><b>🎁 ${ITEM[g.heirloom.id].ico} ${esc(ITEM[g.heirloom.id].name)}</b><small>From ${esc(g.heirloom.from)}</small></div>` : ""}
    ${g.looksLike ? `<div><span>Looks like</span><b>🪞 ${esc(g.looksLike.from)}</b><small>Has their ${esc(g.looksLike.what)}</small></div>` : ""}`;
}
