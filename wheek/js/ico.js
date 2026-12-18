/* Drawn icons: every emoji the game uses as art shows as Geoff's crayon icon (art/ico, cut by art/tools/cut_icons.py).
   In the page the emoji stays put (invisible) inside a same-size box, so text, layout, tap targets and textContent are
   unchanged. Canvas games are covered by fillText; SVG scenes by swapping <text> emoji for <image>. */
"use strict";
const ICON = { re: null, img: null, ready: false, urls: new Map(), busy: false, q: new Set() };
const ICON_SKIP = "svg, input, textarea, select, option, title, script, style, canvas, .ico, [data-noico], .noico";

function icoLoad() {
  if (typeof ICO === "undefined") return Promise.resolve();
  const keys = Object.keys(ICO.map).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  ICON.re = new RegExp("(?:" + keys.join("|") + ")\\uFE0F?", "gu");
  return new Promise(res => {
    const im = new Image();
    im.onload = () => { ICON.img = im; ICON.ready = true; document.documentElement.style.setProperty("--ico-c", ICO.cols); document.documentElement.style.setProperty("--ico-r", ICO.rows); res(); };
    im.onerror = () => res();
    im.src = "art/ico/icons.webp";
  });
}
const icoIndex = e => { if (!ICON.ready) return null; const k = ICO.map[e] ?? ICO.map[e.replace(/️/g, "")]; return k == null ? null : k; };
/* one icon as a stand-alone image URL (for SVG and <img>) */
function icoURL(e) {
  const k = icoIndex(e); if (k == null) return null;
  let u = ICON.urls.get(k); if (u) return u;
  const c = document.createElement("canvas"); c.width = c.height = ICO.cell;
  c.getContext("2d").drawImage(ICON.img, (k % ICO.cols) * ICO.cell, Math.floor(k / ICO.cols) * ICO.cell, ICO.cell, ICO.cell, 0, 0, ICO.cell, ICO.cell);
  u = c.toDataURL("image/webp", .9); if (u.length < 30) u = c.toDataURL();
  ICON.urls.set(k, u); return u;
}
function icoSpan(e) {
  const k = icoIndex(e);
  return `<span class="ico" style="background-position:calc(${-(k % ICO.cols)} * var(--ico-s)) calc(${-Math.floor(k / ICO.cols)} * var(--ico-s))"><i>${e}</i></span>`;
}
/* HTML string helper for code that builds markup (same as the observer would produce) */
function icoHTML(s) { return ICON.ready && s ? String(s).replace(ICON.re, m => icoSpan(m)) : s; }

function icoText(node) {
  const t = node.nodeValue; if (!t || !ICON.re) return;
  ICON.re.lastIndex = 0; if (!ICON.re.test(t)) return;
  const p = node.parentNode; if (!p || p.nodeType !== 1 || p.closest(ICON_SKIP)) return;
  ICON.re.lastIndex = 0;
  const frag = document.createDocumentFragment(); let last = 0, m;
  while ((m = ICON.re.exec(t))) {
    if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index)));
    const tpl = document.createElement("template"); tpl.innerHTML = icoSpan(m[0]); frag.appendChild(tpl.content.firstChild);
    last = m.index + m[0].length;
  }
  if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
  p.replaceChild(frag, node);
}
/* emoji drawn as SVG <text>: swap for the icon image at the same spot */
function icoSvgText(el) {
  const t = (el.textContent || "").trim(); if (!t || el.querySelector("tspan")) return;
  const u = icoURL(t); if (!u) return;
  const fs = parseFloat(el.getAttribute("font-size") || getComputedStyle(el).fontSize) || 16;
  const x = parseFloat(el.getAttribute("x") || 0), y = parseFloat(el.getAttribute("y") || 0), s = fs * 1.15;
  const anchor = el.getAttribute("text-anchor") || getComputedStyle(el).textAnchor, base = el.getAttribute("dominant-baseline") || getComputedStyle(el).dominantBaseline;
  const x0 = anchor === "middle" ? x - s / 2 : anchor === "end" ? x - s : x;
  const y0 = /central|middle/.test(base) ? y - s / 2 : /hanging|text-before/.test(base) ? y : y - s * .86;
  const im = document.createElementNS("http://www.w3.org/2000/svg", "image");
  im.setAttribute("href", u); im.setAttribute("x", x0); im.setAttribute("y", y0); im.setAttribute("width", s); im.setAttribute("height", s);
  for (const a of ["class", "transform", "opacity", "style"]) if (el.hasAttribute(a)) im.setAttribute(a, el.getAttribute(a));
  im.setAttribute("data-emoji", t);
  el.replaceWith(im);
}
function icoScan(root) {
  if (!ICON.ready || !root) return;
  if (root.nodeType === 3) { icoText(root); return; }
  if (root.nodeType !== 1 || root.closest?.(".ico")) return;
  if (root.matches?.("svg text") || root.tagName === "text") { icoSvgText(root); return; }
  root.querySelectorAll?.("svg text").forEach(icoSvgText);
  if (root.matches?.("svg[data-art]")) artApply(root);
  root.querySelectorAll?.("svg[data-art]").forEach(artApply);
  if (!ICON.re) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (ICON.re.lastIndex = 0, ICON.re.test(n.nodeValue)) ? 1 : 3 });
  const list = []; while (w.nextNode()) list.push(w.currentNode);
  list.forEach(icoText);
}
function icoWatch() {
  if (!ICON.ready || ICON.mo) return;
  const flush = () => { ICON.busy = false; const q = [...ICON.q]; ICON.q.clear(); q.forEach(n => n.isConnected && icoScan(n)); };
  ICON.mo = new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === "characterData") ICON.q.add(m.target);
      else m.addedNodes.forEach(n => ICON.q.add(n));
    }
    if (!ICON.busy) { ICON.busy = true; queueMicrotask(flush); }
  });
  ICON.mo.observe(document.body, { subtree: true, childList: true, characterData: true });
  icoScan(document.body);
}

/* canvas: a lone emoji drawn with fillText is drawn as its icon instead, same size and alignment */
(function hookCanvas() {
  const P = CanvasRenderingContext2D.prototype, fill = P.fillText, stroke = P.strokeText;
  const draw = (ctx, k, x, y) => {
    const fs = parseFloat((/(\d+(?:\.\d+)?)px/.exec(ctx.font) || [0, 16])[1]), s = fs * 1.18;
    const al = ctx.textAlign, bl = ctx.textBaseline;
    const x0 = al === "center" ? x - s / 2 : (al === "right" || al === "end") ? x - s : x;
    const y0 = bl === "middle" ? y - s / 2 : (bl === "top" || bl === "hanging") ? y : bl === "bottom" || bl === "ideographic" ? y - s : y - s * .86;
    ctx.drawImage(ICON.img, (k % ICO.cols) * ICO.cell, Math.floor(k / ICO.cols) * ICO.cell, ICO.cell, ICO.cell, x0, y0, s, s);
  };
  P.fillText = function (t, x, y) {
    if (ICON.ready && typeof t === "string" && t.length <= 12) { const k = icoIndex(t.trim()); if (k != null) { draw(this, k, x, y); return; } }
    return fill.apply(this, arguments);
  };
  P.strokeText = function (t) {
    if (ICON.ready && typeof t === "string" && t.length <= 12 && icoIndex(t.trim()) != null) return;  // the icon has its own outline
    return stroke.apply(this, arguments);
  };
})();

/* ---------- scene sprites (buildings, NPC portraits) and textures ---------- */
const SCENE = { img: null, ready: false, urls: new Map() };
function scnLoad() {
  if (typeof SCN === "undefined") return Promise.resolve();
  const tex = new Promise(res => { const t = new Image(); t.onload = () => { SCENE.tex = true; res(); }; t.onerror = () => res(); t.src = "art/ico/tex-grass.webp"; });
  const spr = new Promise(res => { const im = new Image(); im.onload = () => { SCENE.img = im; SCENE.ready = true; res(); }; im.onerror = () => res(); im.src = "art/ico/scenes.webp"; });
  return Promise.all([tex, spr]);
}
const scnHas = n => SCENE.ready && SCN.map[n] != null;
/* a scene sprite as an image URL: bottom-aligned in its square cell, or cropped tight to the drawing */
function scnURL(n, tight) {
  if (!scnHas(n)) return null;
  const key = n + (tight ? "|t" : "");
  let u = SCENE.urls.get(key); if (u) return u;
  const v = SCN.map[n], k = Array.isArray(v) ? v[0] : v, C = SCN.cell;
  const cw = tight && Array.isArray(v) ? v[1] : C, ch = tight && Array.isArray(v) ? v[2] : C;
  const sx = (k % SCN.cols) * C + (C - cw) / 2, sy = Math.floor(k / SCN.cols) * C + (tight ? C - 4 - ch : 0);
  const c = document.createElement("canvas"); c.width = cw; c.height = ch;
  c.getContext("2d").drawImage(SCENE.img, sx, sy, cw, ch, 0, 0, cw, ch);
  u = c.toDataURL("image/webp", .9); if (u.length < 30) u = c.toDataURL();
  SCENE.urls.set(key, u); return u;
}
/* swap a vector prop for its drawn version in the same box: artSwap("beach.sun", `<svg viewBox="...">...</svg>`).
   Art built before the sheets load is only marked (data-art) and swapped when it reaches the page (icoScan). */
function artSwap(name, svg) {
  if (typeof svg !== "string") return svg;
  const now = artSVG(name, svg);
  return now !== svg ? now : svg.replace(/^(\s*<svg)/, `$1 data-art="${name}"`);
}
function artSVG(name, svg) {
  const m = /^\s*<svg([^>]*)>/.exec(svg); if (!m) return svg;
  const vb = /viewBox="([^"]+)"/.exec(m[1]); if (!vb) return svg;
  const img = artImg(name, vb[1], /preserveAspectRatio="none"/.test(m[1])); if (!img) return svg;
  return `<svg${m[1].replace(/\sdata-art="[^"]*"/, "")} data-drawn="${name}">${img}</svg>`;
}
/* the <image> for a drawn prop (tight sprite) or painted backdrop (bd.<outing>, which starts 7.8% down) filling viewBox vb */
function artImg(name, vb, stretch) {
  const [x, y, w, h] = vb.trim().split(/[\s,]+/).map(Number);
  if (name.startsWith("bd.")) { const id = name.slice(3); if (typeof BD_ART === "undefined" || !BD_ART[id]) return null; return `<image href="art/ico/bd-${id}.webp" x="${x}" y="${y + h * .078}" width="${w}" height="${h * .922}" preserveAspectRatio="none"/>`; }
  const u = typeof scnURL === "function" && scnURL(name, true); if (!u) return null;
  return `<image href="${u}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${stretch ? "none" : "xMidYMax meet"}"/>`;
}
function artApply(svg) {
  const name = svg.getAttribute("data-art"), vb = svg.getAttribute("viewBox"); if (!name || !vb) return;
  const img = artImg(name, vb, svg.getAttribute("preserveAspectRatio") === "none"); if (!img) return;
  svg.removeAttribute("data-art"); svg.setAttribute("data-drawn", name); svg.innerHTML = img;
}
/* SVG <image> of a scene sprite standing on (x, y) */
function scnSVG(n, x, y, w, extra = "") { const u = scnURL(n); return u ? `<image href="${u}" x="${(x - w / 2).toFixed(1)}" y="${(y - w).toFixed(1)}" width="${w}" height="${w}"${extra}/>` : ""; }
/* SVG <image> of an icon centred on (x, y) */
function icoSVG(e, x, y, s, extra = "") { const u = icoURL(e); return u ? `<image href="${u}" x="${(x - s / 2).toFixed(1)}" y="${(y - s / 2).toFixed(1)}" width="${s}" height="${s}"${extra}/>` : ""; }
/* crayon texture <pattern>s for SVG scenes: fill="url(#tx-grass)" */
const TEX = ["grass", "water", "sand", "path", "wood", "soil"];
function texDefs(size = 128) { return TEX.map(t => `<pattern id="tx-${t}" patternUnits="userSpaceOnUse" width="${size}" height="${size}"><image href="art/ico/tex-${t}.webp" width="${size}" height="${size}"/></pattern>`).join(""); }

/* an NPC's face: the host bunny in costume when drawn, else its emoji */
function npcArt(id, fallback) { const u = typeof scnURL === "function" && scnURL("npcs." + id); return u ? `<img class="npc-art" src="${u}" alt="">` : fallback; }

/* painted outing backdrops that exist (art/ico/bd-<outing>.webp); checked at load */
const BD_ART = {}, BD_LIST = ["park", "beach", "cafe", "arcade"];  // add an outing here once art/ico/bd-<id>.webp exists
function bdLoad() {
  return Promise.all(BD_LIST.map(id => new Promise(res => { const im = new Image(); im.onload = () => { BD_ART[id] = true; res(); }; im.onerror = () => res(); im.src = `art/ico/bd-${id}.webp`; })));
}

/* painted mini-game backgrounds (art/ico/gbg-<game>.webp): gameBg("lettuce-catch") gives a loaded <img> or null.
   Each painting covers the whole game area (everything under the app's top bar). */
const GBG = {}, GBG_LIST = ["lettuce-catch", "hay-stack", "whack-a-wheek", "veggie-slice", "conga-line", "slime-drop", "hay-blocks", "cup-shuffle"];
function gbgLoad() {
  return Promise.all(GBG_LIST.map(id => new Promise(res => { const im = new Image(); im.onload = () => { GBG[id] = im; res(); }; im.onerror = () => res(); im.src = `art/ico/gbg-${id}.webp`; })));
}
function gameBg(id) { return GBG[id] || null; }
/* draw a game background to fill w x h, cropping (not stretching) when the shapes differ a lot */
function drawGameBg(ctx, id, x, y, w, h) {
  const im = GBG[id]; if (!im) return false;
  const r = Math.max(w / im.width, h / im.height), sw = w / r, sh = h / r;
  ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, w, h);
  return true;
}
