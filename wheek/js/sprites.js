/* Sprite guineas: Geoff's drawn sprite frames (art/gp, cut by art/tools), recoloured for every coat.
   guineaSVG() asks gpLayers() for the frames to show; the recolouring happens here, once per coat and frame. */
"use strict";

const GP = { img: {}, ready: false, cls: new Map(), url: new Map(), defs: null, idle: [], idleOn: false, cv: null };
const GP_VB = { w: 152, cx: 100, ground: 166 };   // a front-standing guinea is 152 viewBox units wide, feet on y=166
const GP_REF = { body: [.94, .88, .69], blaze: [.97, .96, .95], pink: [.95, .80, .80], line: [.44, .27, .20] };
const gpLum = (r, g, b) => r * .3 + g * .59 + b * .11;
const GP_LUM = Object.fromEntries(Object.entries(GP_REF).map(([k, c]) => [k, gpLum(...c)]));

function gpLoad() {
  if (typeof GP_ATLAS === "undefined") return Promise.resolve();
  const sets = Object.entries(GP_ATLAS.sets);
  return Promise.all(sets.map(([s, [file]]) => new Promise(res => {
    const im = new Image();
    im.onload = () => { GP.img[s] = im; res(); };
    im.onerror = () => res();
    im.src = "art/gp/" + file;
  }))).then(() => { GP.ready = !!GP.img.smooth; });
}
const gpHas = n => typeof GP_ATLAS !== "undefined" && !!GP_ATLAS.frames[n] && !!GP.img[GP_ATLAS.frames[n][0]];

/* ---------- which drawing set a guinea uses ---------- */
function gpSet(gn, stage) {
  const h = gn.h;
  if ((stage === "baby" || stage === "kid") && gpHas("baby/face.neutral")) return "baby";
  if (h !== "smooth" && gpHas(h + "/face.neutral")) return h;
  return "smooth";
}
/* frame name for a role in a set, or null. smooth names are bare, other sets are prefixed "set/". */
const GP_ROLES = {
  smooth: {
    neutral: ["idle.neutral"], blink: ["idle.blink"], happy: ["face.happy"], wow: ["face.wow"], sad: ["face.sad"], sleepy: ["face.sleepy"], love: ["face.love"], sick: ["face.sick"],
    side: ["turn.sider"], back: ["turnb.back"], fq3: ["turn.fq3r"],
    walkr: ["walk8a.0", "walk8a.1", "walk8a.2", "walk8a.3", "walk8b.0", "walk8b.1", "walk8b.2", "walk8b.3"],
    walkd: ["walkfront.0", "walkfront.1", "walkfront.2", "walkfront.3", "walkfront.4", "walkfront.5"],
    walku: ["walkback.0", "walkback.1", "walkback.2", "walkback.3", "walkback.4", "walkback.5"],
    hop: ["hop.0", "hop.1", "hop.2", "hop.3", "hop.4", "hop.5"],
    sleep: ["sleep.0", "sleep.1", "sleep.2", "sleep.3", "sleep.4", "sleep.5", "sleep.4", "sleep.3", "sleep.2", "sleep.1"],
    eat: ["eat.0", "eat.1", "eat.2", "eat.3", "eat.2", "eat.3", "eat.4", "eat.5"],
    groom: ["groom.0", "groom.1", "groom.2", "groom.3", "groom.4", "groom.5"],
    toot: ["toot.0", "toot.1", "toot.2", "toot.3", "toot.4", "toot.5"],
    zoom: ["zoom.0", "zoom.1", "zoom.2", "zoom.3", "zoom.4", "zoom.5"],
    sit: ["sit.0", "sit.1", "sit.2", "sit.3", "sit.4", "sit.5"],
    swim: ["swim.0", "swim.1", "swim.2", "swim.3", "swim.4", "swim.5"],
    yawn: ["pose.yawn"], sneeze: ["pose.sneeze"], shake: ["pose.shake"], petted: ["pose.petted"], sniff: ["pose.sniff"], booped: ["pose.booped"],
    beg: ["pose.beg"], wheek: ["pose.wheek"], jump: ["pose.jump"], land: ["pose.land"], hang: ["pose.hang"], ball: ["pose.ball"],
    messy: ["messy.front"], grumpy: ["messy.grumpy"],
    pneutral: ["preg.front"], pside: ["preg.side"], pback: ["preg.back"], pwalkr: ["preg.walk0", "preg.walk1", "preg.walk2", "preg.walk1"],
  },
};
/* the other sets share one layout: a core sheet (faces, hop, poses) and a walk sheet */
const GP_CORE = {
  neutral: ["face.neutral"], blink: ["face.blink"], happy: ["face.happy"], wow: ["face.wow"], sleepy: ["face.sleepy"], sad: ["face.sad"],
  hop: ["hop.0", "hop.1", "hop.2", "hop.3", "hop.4", "hop.5"], side: ["pose.sider"], back: ["pose.back"], sleep: ["pose.sleep"], sit: ["pose.sit"], fq3: ["pose.fq3r"], love: ["pose.love"],
  walkr: ["walkside.0", "walkside.1", "walkside.2", "walkside.3", "walkside.4", "walkside.5"],
  walkd: ["walkfront.0", "walkfront.1", "walkfront.2", "walkfront.3", "walkfront.4", "walkfront.5"],
  walku: ["walkback.0", "walkback.1", "walkback.2", "walkback.3", "walkback.4", "walkback.5"],
};
function gpRole(set, role) {
  const list = set === "smooth" ? GP_ROLES.smooth[role] : GP_CORE[role] && GP_CORE[role].map(n => set + "/" + n);
  if (!list || !list.every(gpHas)) return null;
  return list;
}

/* ---------- coat colours ---------- */
const hex3 = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const GP_WHITE = [.99, .98, .96];
function gpHash2(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
/* smooth value noise, 0..1 */
function gpNoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, sm = t => t * t * (3 - 2 * t);
  const a = gpHash2(xi, yi, s), b = gpHash2(xi + 1, yi, s), c = gpHash2(xi, yi + 1, s), d = gpHash2(xi + 1, yi + 1, s);
  const u = sm(xf), v = sm(yf); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function gpGrad(stops, t) { t = Math.max(0, Math.min(.9999, t)) * (stops.length - 1); const i = Math.floor(t); return mix3(stops[i], stops[i + 1], t - i); }

/* everything about how a guinea is coloured, plus a cache key */
function gpCoat(g, stage) {
  const gn = g.genes || g;
  const skinny = gn.h === "skinny";
  const dye = !gn.m && g.dye && DYES[g.dye] ? g.dye : null;
  const old = isOld(stage) && !gn.m && !skinny ? (stage === "ancient" ? .42 : .24) : 0;
  const seed = hashStr(g.id || JSON.stringify(gn)) % 9973;
  let base = hex3(FUR[gn.c].c), patch = hex3(FUR[gn.c2].c), pat = gn.m ? "" : gn.p;
  if (skinny) { base = hex3("#ffc9c2"); patch = hex3("#f5a8a0"); pat = ""; }
  if (dye) { base = hex3(DYES[dye].c); if (dye === "rainbow") pat = "dyebow"; else if (pat === "patches" || pat === "brindle" || pat === "roan") patch = mix3(base, GP_WHITE, .5); }
  const c = { key: "", base, patch, pat, m: gn.m, blaze: !skinny && !gn.m && gn.p !== "himi", eye: hex3(EYES[gn.e].c), eyeTint: gn.e !== "dark", old, seed, alpha: 1 };
  if (gn.m === "ghost") { c.base = hex3("#f1f0ff"); c.alpha = .82; c.line = hex3("#8f80c8"); }
  if (gn.m === "golden") c.blaze = true;
  if (pat === "himi") { c.base = hex3("#fffaf3"); c.line = mix3(patch, [0, 0, 0], .45); }
  if (old) { c.base = mix3(c.base, hex3("#e9e6ef"), old); c.patch = mix3(c.patch, hex3("#e9e6ef"), old); }
  c.key = [gn.c, gn.c2, pat, gn.m || "", gn.e, skinny ? 1 : 0, dye || "", old, pat === "patches" || pat === "roan" || pat === "brindle" ? seed : 0].join(",");
  return c;
}
/* body colour at a point (u, v in 0..1 across the frame) */
function gpBody(c, u, v, x, y) {
  switch (c.m) {
    case "golden": return gpGrad([[1, .95, .66], [1, .8, .2], [.88, .6, 0]], (u + v) / 2);
    case "rainbow": return gpGrad([[1, .35, .37], [1, .62, .26], [1, .83, .23], [.32, .81, .4], [.3, .67, .97], [.52, .37, .97]], u);
    case "disco": return gpGrad([[1, .56, .78], [.37, .83, 1], [1, .85, .3]], (u + v) / 2);
    case "slime": return gpGrad([[.78, 1, .66], [.48, .88, .29], [.25, .6, .1]], Math.hypot(u - .4, v - .35) * 1.4);
    case "galaxy": { const s = gpHash2(x >> 2, y >> 2, 7); if (s < .012) return [1, 1, 1]; return gpGrad([[.42, .31, .88], [.18, .12, .48], [.08, .05, .24]], Math.hypot(u - .35, v - .35) * 1.3); }
  }
  const p = c.pat;
  if (p === "dyebow") return gpGrad([[1, .62, .82], [1, .82, .54], [1, .94, .54], [.65, .94, .78], [.56, .83, 1], [.8, .71, 1]], (u + v) / 2);
  if (p === "patches") {
    const r = mulberry(c.seed); const blobs = [[.18 + r() * .2, .2 + r() * .25, .2 + r() * .1], [.62 + r() * .22, .5 + r() * .25, .17 + r() * .1], [.3 + r() * .4, .78 + r() * .15, .12 + r() * .08]];
    const wob = (gpNoise(u * 7, v * 7, c.seed) - .5) * .09;
    let col = c.base;
    for (let i = 0; i < blobs.length; i++) {
      const [bx, by, br] = blobs[i], t = Math.min(1, Math.max(0, (br + wob - Math.hypot(u - bx, (v - by) * 1.2)) / .018));
      if (t > 0) col = mix3(col, i === 1 ? mix3(c.patch, GP_WHITE, .55) : c.patch, t);
    }
    return col;
  }
  if (p === "dutch") return v > .64 || (Math.abs(u - .5) < .09 && v > .3) ? GP_WHITE : c.base;
  if (p === "roan") return gpHash2(x >> 1, y >> 1, c.seed) < .16 ? mix3(c.base, GP_WHITE, .8) : c.base;
  if (p === "brindle") return mix3(c.base, c.patch, Math.min(1, Math.max(0, (Math.sin(u * 26 + (gpNoise(u * 3, v * 5, c.seed) - .5) * 5) - .35) / .3)) * .85);
  return c.base;
}

/* ---------- pixel classes per frame (shared by every coat) ---------- */
function gpCanvas(w, h) { const cv = GP.cv || (GP.cv = document.createElement("canvas")); cv.width = w; cv.height = h; return cv; }
function gpClassify(name) {
  let k = GP.cls.get(name); if (k) { GP.cls.delete(name); GP.cls.set(name, k); return k; }
  const [s, x, y, w, h, cx, bot, eyes] = GP_ATLAS.frames[name];
  const cv = gpCanvas(w, h), ctx = cv.getContext("2d", { willReadFrequently: true });
  ctx.clearRect(0, 0, w, h); ctx.drawImage(GP.img[s], x, y, w, h, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h).data, n = w * h;
  const wb = new Float32Array(n), ww = new Float32Array(n), wp = new Float32Array(n), dk = new Float32Array(n), kp = new Float32Array(n), L = new Float32Array(n), eye = new Uint8Array(n);
  const er = GP_ATLAS.unit * .07;
  for (let i = 0; i < n; i++) {
    const a = d[i * 4 + 3]; if (!a) continue;
    const r = d[i * 4] / 255, g = d[i * 4 + 1] / 255, b = d[i * 4 + 2] / 255, l = gpLum(r, g, b);
    L[i] = l;
    const dark = Math.min(1, Math.max(0, (.8 - l) / .4)); dk[i] = dark;
    const dist = ref => (r - ref[0]) ** 2 + (g - ref[1]) ** 2 + (b - ref[2]) ** 2;
    const db = dist(GP_REF.body), dw = dist(GP_REF.blaze), dp = dist(GP_REF.pink);
    let eb = Math.exp(-db / .004), ew = Math.exp(-dw / .004), ep = Math.exp(-dp / .004); const s0 = eb + ew + ep + 1e-6;
    wb[i] = eb / s0; ww[i] = ew / s0; wp[i] = ep / s0;
    let keep = Math.min(1, Math.max(0, (Math.min(db, dw, dp) - .012) / .02)) * Math.min(1, Math.max(0, 1 - dark * 1.6));
    keep = Math.max(keep, Math.min(1, Math.max(0, (g - r + .01) / .04)), Math.min(1, Math.max(0, (b - r) / .04)));
    kp[i] = keep;
    if (eyes && dark > .4) { const px = i % w, py = (i / w) | 0; if (Math.hypot(px - eyes[0], py - eyes[1]) < er || Math.hypot(px - eyes[2], py - eyes[3]) < er) eye[i] = 1; }
  }
  k = { w, h, n, d: new Uint8ClampedArray(d), wb, ww, wp, dk, kp, L, eye };
  // keep only a few (each is ~1 MB of float arrays; recomputing is a couple of ms)
  GP.cls.set(name, k);
  if (GP.cls.size > 12) GP.cls.delete(GP.cls.keys().next().value);
  return k;
}

/* recolour one frame for one coat; returns a data: URL (cached) */
function gpFrameURL(name, c) {
  const key = c.key + "|" + name;
  let u = GP.url.get(key); if (u) return u;
  const k = gpClassify(name), { w, h, n, d } = k;
  const cv = gpCanvas(w, h), ctx = cv.getContext("2d", { willReadFrequently: true });
  const out = ctx.createImageData(w, h), o = out.data;
  const lineBase = c.line || null, white = [.98, .97, .96], pink = [.96, .78, .78];
  for (let i = 0; i < n; i++) {
    const a = d[i * 4 + 3]; if (!a) continue;
    const x = i % w, y = (i / w) | 0;
    const body = gpBody(c, x / w, y / h, x, y);
    const blaze = c.blaze ? mix3(body, white, .82) : body;
    const line = lineBase || [body[0] * .47, body[1] * .34, body[2] * .32];
    const l = k.L[i];
    const sb = l / GP_LUM.body, sw = l / GP_LUM.blaze, sp = l / GP_LUM.pink;
    let r = 0, g = 0, b = 0;
    for (let ch = 0; ch < 3; ch++) {
      let v = k.wb[i] * Math.min(1, body[ch] * sb) + k.ww[i] * Math.min(1, blaze[ch] * sw) + k.wp[i] * Math.min(1, pink[ch] * sp);
      const lc = (k.eye[i] && c.eyeTint ? c.eye : line)[ch] * Math.min(1.6, Math.max(.4, l / GP_LUM.line));
      v = v * (1 - k.dk[i]) + Math.min(1, lc) * k.dk[i];
      v = v * (1 - k.kp[i]) + (d[i * 4 + ch] / 255) * k.kp[i];
      if (ch === 0) r = v; else if (ch === 1) g = v; else b = v;
    }
    o[i * 4] = r * 255; o[i * 4 + 1] = g * 255; o[i * 4 + 2] = b * 255; o[i * 4 + 3] = a * c.alpha;
  }
  ctx.putImageData(out, 0, 0);
  u = cv.toDataURL("image/webp", .9);
  if (u.length < 30) u = cv.toDataURL();
  GP.url.set(key, u);
  return u;
}

/* in-page drawings share one hidden <defs> of <image>s; <use> points at them */
function gpDefs() {
  if (GP.defs && GP.defs.isConnected) return GP.defs;
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("id", "gp-defs"); s.setAttribute("aria-hidden", "true"); s.setAttribute("width", "0"); s.setAttribute("height", "0");
  s.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
  s.innerHTML = "<defs></defs>";
  document.body.appendChild(s);
  return (GP.defs = s.firstChild);
}
function gpId(key) { return "gpf" + hashStr(key).toString(36); }
/* make sure <image id> exists; fill it now (sync) or when the browser is idle */
function gpEnsure(name, c, now) {
  const key = c.key + "|" + name, id = gpId(key);
  if (!document.getElementById(id)) {
    const [, , , w, h] = GP_ATLAS.frames[name];
    const im = document.createElementNS("http://www.w3.org/2000/svg", "image");
    im.setAttribute("id", id); im.setAttribute("width", w); im.setAttribute("height", h);
    gpDefs().appendChild(im);
    if (now || GP.url.has(key)) im.setAttribute("href", gpFrameURL(name, c));
    else { GP.idle.push([im, name, c]); gpPump(); }
  }
  return id;
}
function gpPump() {
  if (GP.idleOn) return; GP.idleOn = true;
  const run = dl => {
    const t0 = performance.now();
    while (GP.idle.length && performance.now() - t0 < 12) { const [im, name, c] = GP.idle.shift(); if (!im.getAttribute("href")) im.setAttribute("href", gpFrameURL(name, c)); }
    if (GP.idle.length) (window.requestIdleCallback || setTimeout)(run, { timeout: 120 }); else GP.idleOn = false;
  };
  (window.requestIdleCallback || setTimeout)(run, { timeout: 120 });
}

/* where a frame goes in the guinea's 200-wide viewBox */
function gpPlace(name) {
  const [, , , w, h, cx, bot] = GP_ATLAS.frames[name], k = GP_VB.w / GP_ATLAS.unit;
  return { k, tx: GP_VB.cx - cx * k, ty: GP_VB.ground - bot * k, w: w * k, h: h * k };
}
/* eye-based transform that moves the old vector face parts (outfits, glasses, nose hit) onto a drawn face */
function gpFaceXf(name) {
  const f = GP_ATLAS.frames[name], p = gpPlace(name), e = f[7];
  if (!e) return { s: 1, x: 0, y: -40, str: "translate(0 -40)" };
  const x1 = p.tx + e[0] * p.k, y1 = p.ty + e[1] * p.k, x2 = p.tx + e[2] * p.k, y2 = p.ty + e[3] * p.k;
  const s = (x2 - x1) / 52, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return { s, mx, my, str: `translate(${mx.toFixed(1)} ${my.toFixed(1)}) scale(${s.toFixed(3)}) translate(-100 -92)` };
}

/* where outfits/face extras go on any frame: front frames use their eyes (or the neutral's eye height),
   side frames put the head at the front (right), back frames at the top middle. */
const GP_KIND = { walkr: "side", walkl: "side", side: "side", sidel: "side", hop: "side", toot: "side", zoom: "side", swim: "side", walku: "back", back: "back" };
function gpAnchorXf(name, kind, neutralXf, neutral) {
  if (kind === "front" && GP_ATLAS.frames[name][7]) return gpFaceXf(name);
  const p = gpPlace(name), n = gpPlace(neutral), s = neutralXf.s || 1;
  const fy = neutralXf.my != null ? (neutralXf.my - n.ty) / n.h : .36;
  const mx = kind === "side" ? p.tx + p.w * .74 : p.tx + GP_ATLAS.frames[name][5] * p.k;
  const my = p.ty + p.h * (kind === "front" ? fy : .34);
  return { s, mx, my, str: `translate(${mx.toFixed(1)} ${my.toFixed(1)}) scale(${s.toFixed(3)}) translate(-100 -92)` };
}
/* hats sit on the drawn head: the old vector head top (y GP_CROWN in face space) is moved onto the frame's measured fur top */
const GP_CROWN = 30;
/* spiky sets: the measured top is the tips of the spikes, so hats sink a little further into the fur */
const GP_SINK = { aby: 9, lion: 4 };
function gpHatDy(name, kind, xf) {
  const f = GP_ATLAS.frames[name], c = f[8];
  if (!c || xf.my == null) return 0;
  const p = gpPlace(name), top = p.ty + (kind === "side" ? c[1] : c[0]) * p.k;
  return (top - (xf.my + xf.s * (GP_CROWN - 92))) / xf.s + (GP_SINK[f[0]] || 0);
}
/* long-haired sets have close-set eyes, so the eye-based scale shrinks hats: grow them back toward a smooth head's size */
function gpHatK(neutral) { const e = GP_ATLAS.frames[neutral] && GP_ATLAS.frames[neutral][7]; return e ? Math.min(1.25, Math.max(.8, 55.6 / (e[2] - e[0]))) : 1; }
function gpHatWrap(hat, dy, k = 1) { return hat ? `<g class="hat-fit" transform="translate(100 ${(GP_CROWN + dy).toFixed(1)}) scale(${k.toFixed(3)}) translate(-100 ${-GP_CROWN})">${hat}</g>` : ""; }

/* animation timing for each looped role: seconds per full loop */
const GP_DUR = { walkr: .8, walkl: .8, walkd: .6, walku: .6, pwalkr: .9, pwalkl: .9, hop: .65, sleep: 3.2, eat: 1, groom: 1.3, toot: .95, zoom: .42, sit: 1.6, swim: .7 };

/* The drawn layers for a guinea. Returns { set, html, faceXf, bodyXf, cls } or null to fall back to the vector drawing.
   opts.standalone: one plain frame with its pixels inlined (for <img>/canvas use). opts.layers: "faces" | "walk" | "all". */
function gpLayers(g, opts, stage) {
  if (!GP.ready) return null;
  const gn = g.genes || g, set = gpSet(gn, stage), c = gpCoat(g, stage);
  const R = r => gpRole(set, r);
  const preg = g.preg && set === "smooth";
  const neutral = (preg && R("pneutral")) || (g.sick && R("sick")) || R("neutral");
  if (!neutral) return null;
  const faceXf = gpFaceXf(neutral[0]);
  faceXf.hatDy = gpHatDy(neutral[0], "front", faceXf); faceXf.hatK = gpHatK(neutral[0]);
  const use = (name, cls, extra = "") => {
    const p = gpPlace(name), xf = `translate(${p.tx.toFixed(1)} ${p.ty.toFixed(1)}) scale(${p.k.toFixed(4)})`;
    const el = opts.standalone ? `<image href="${gpFrameURL(name, c)}" width="${GP_ATLAS.frames[name][3]}" height="${GP_ATLAS.frames[name][4]}" transform="${xf}"/>` : `<use href="#${gpEnsure(name, c, opts._now)}" transform="${xf}"/>`;
    return `<g class="${cls}"${extra}>${el}</g>`;  // CSS may transform the <g> (look-l/r); the <use> keeps its placement
  };
  if (opts.standalone) {
    const m = opts.mood || "";
    const pick = (m === "happy" && R("happy")) || (m === "wow" && R("wow")) || ((m === "sad") && (g.sick ? R("sick") : R("sad"))) || (m === "sleepy" && R("blink")) || neutral;
    // opts.view: a role ("side") or role:frame ("hop:3") for games that show the guinea sideways
    const [vr, vi] = String(opts.view || "").split(":"), view = vr && R(vr) || null;
    return { set, faceXf, html: `<g class="spr">${use(view ? view[Math.min(+vi || 0, view.length - 1)] : pick[0], "eyes-n")}</g>`, cls: "spr" };
  }
  // base faces: the existing mood/blink CSS switches between these
  const sad = g.sick ? R("sick") : R("sad");
  opts._now = true;
  let html = `<g class="base">${use(neutral[0], "eyes-n")}${use((R("happy") || neutral)[0], "eyes-h")}${use((R("wow") || neutral)[0], "eyes-o")}${use((R("blink") || neutral)[0], "eyes-s")}${use((sad || neutral)[0], "eyes-sad")}</g>`;
  opts._now = false;
  const has = [];
  const anim = (role, frames, mirror) => {
    if (!frames) return "";
    has.push(role);
    const n = frames.length, d = GP_DUR[role] || .8;
    const kind = GP_KIND[role] || "front", ov = opts._overlay ? opts._overlay(kind) : null;
    let ovl = "";
    if (ov && (ov.o || ov.hat)) { const xf = gpAnchorXf(frames[0], kind, faceXf, neutral[0]); ovl = `<g class="ov"><g transform="${xf.str}">${ov.o}${gpHatWrap(ov.hat, gpHatDy(frames[0], kind, xf), faceXf.hatK)}</g></g>`; }
    const fr = (frames.length === 1 ? use(frames[0], "f1") : frames.map((f, i) => use(f, "f", ` style="animation:gpf${n} ${d}s linear ${(i * d / n).toFixed(3)}s infinite"`)).join("")) + ovl;
    return `<g class="sp sp-${role}" data-n="${n}"${mirror ? ' transform="translate(200 0) scale(-1 1)"' : ""}>${fr}</g>`;
  };
  const L = opts.layers || (/\bidle\b/.test(opts.cls || "") ? "all" : "faces");
  if (L === "walk" || L === "all") {
    const wr = preg ? R("pwalkr") || R("walkr") : R("walkr");
    html += anim("walkr", wr) + anim("walkl", wr, true) + anim("walkd", R("walkd")) + anim("walku", R("walku"));
    html += anim("side", (preg && R("pside")) || R("side")) + anim("sidel", (preg && R("pside")) || R("side"), true) + anim("back", (preg && R("pback")) || R("back"));
  }
  if (L === "all") {
    for (const r of ["hop", "sleep", "eat", "groom", "toot", "zoom", "yawn", "sneeze", "shake", "petted", "sniff", "booped", "beg", "wheek", "love", "sit"]) html += anim(r, R(r));
  }
  return { set, faceXf, html: `<g class="spr">${html}</g>`, cls: "spr " + has.map(r => "has-" + r).join(" ") };
}

/* which special layer shows, from the state classes pet-anim / outings / games put on .gp */
const GP_STATES = [
  ["napping", "sleep"], ["walking", "walk"], ["popcorn", "hop"], ["hop", "hop"], ["gassy", "toot"], ["yawn", "yawn"], ["sneeze", "sneeze"],
  ["shakedry", "shake"], ["groom", "groom"], ["lick", "groom"], ["munch", "eat"], ["chomp", "eat"], ["chew", "eat"], ["stuffed", "eat"],
  ["petting", "petted"], ["melt", "petted"], ["sniff", "sniff"], ["squish", "booped"], ["eager", "beg"], ["zoomies", "zoom"], ["wheek", "wheek"],
];
function gpShow(svg) {
  const cl = svg.classList; let show = "";
  const dir = cl.contains("dir-u") ? "u" : cl.contains("dir-r") ? "r" : cl.contains("dir-l") ? "l" : "d";
  for (const [c, r] of GP_STATES) {
    if (!cl.contains(c)) continue;
    const role = r === "walk" ? "walk" + dir : r;
    if (cl.contains("has-" + role)) { show = role; break; }
  }
  if (!show && dir !== "d") { const r = dir === "u" ? "back" : dir === "r" ? "side" : "sidel"; if (cl.contains("has-" + r)) show = r; }
  if ((svg.getAttribute("data-show") || "") !== show) { if (show) svg.setAttribute("data-show", show); else svg.removeAttribute("data-show"); }
}
function gpWatch() {
  if (GP.mo) return;
  GP.mo = new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === "attributes") { const t = m.target; if (t.classList && t.classList.contains("spr")) gpShow(t); }
      else for (const nd of m.addedNodes) if (nd.nodeType === 1) { if (nd.classList.contains("spr") && nd.tagName === "svg") gpShow(nd); else nd.querySelectorAll && nd.querySelectorAll("svg.spr").forEach(gpShow); }
    }
  });
  GP.mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  document.querySelectorAll("svg.spr").forEach(gpShow);
}

/* dir-r / dir-l / dir-u / dir-d for a move of (dx, dy) on screen (down the screen = toward the camera).
   flipped: the caller mirrors the whole guinea for left, so sideways is always dir-r. */
function walkDir(dx, dy, flipped) {
  if (Math.abs(dx) >= Math.abs(dy) * .8) return dx < 0 && !flipped ? "dir-l" : "dir-r";
  return dy > 0 ? "dir-d" : "dir-u";
}
