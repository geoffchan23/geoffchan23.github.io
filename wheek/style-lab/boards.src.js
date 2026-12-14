// Wheek style lab, round 7: boards for the second style ("Pastel sketch").
// Build: esbuild boards.src.js --bundle --format=esm --minify --legal-comments=eof --outfile=boards.js
import { build, makeChar, SKETCH, G2COATS, ROLES, VIEWS, VIEW_NAMES, strokePath, line2, arc, ell } from "./drawn.src.js";

const st = SKETCH;
const cache = {};
const ch = (kind, key) => cache[kind + key] || (cache[kind + key] = build(makeChar(kind, key)));
const tmp = document.createElement("canvas"), tg = tmp.getContext("2d");
function place(g, kind, key, x, y, w, h, ang, opt = {}) { // draw a character centred at x,y
  tmp.width = w; tmp.height = h; tg.clearRect(0, 0, w, h);
  ch(kind, key).draw(tg, ang, w, h, st, { noBg: 1, ...opt });
  if (opt.sticker) sticker(g, tmp, x - w / 2, y - h / 2, opt.sticker); else g.drawImage(tmp, x - w / 2, y - h / 2);
}
function sticker(g, src, x, y, r) {
  const s = document.createElement("canvas"); s.width = src.width; s.height = src.height; const sg = s.getContext("2d");
  sg.drawImage(src, 0, 0); sg.globalCompositeOperation = "source-in"; sg.fillStyle = "#ffffff"; sg.fillRect(0, 0, s.width, s.height);
  g.save(); g.shadowColor = "rgba(120,90,80,.18)"; g.shadowBlur = 6; g.shadowOffsetY = 2;
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.drawImage(s, x + Math.cos(a) * r, y + Math.sin(a) * r); }
  g.restore(); g.drawImage(src, x, y);
}

// ---------- 2D items in the same line ----------
function chaikinC(p, it = 2) { for (let k = 0; k < it; k++) { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } p = o; } return p; }
let seedN = 3;
function shape(g, pts, fill, w = 1, round = true) {
  if (round) pts = chaikinC(pts);
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  if (fill) { g.fillStyle = fill; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts) g.lineTo(...p); g.closePath(); g.fill(); }
  const P = pts.concat([pts[0]]).map(([x, y]) => { const ox = x - cx, oy = y - cy, l = Math.hypot(ox, oy) || 1; return { x, y, ox: ox / l, oy: oy / l, ext: true }; });
  strokePath(g, P, st, SC, (seedN += 1.7), { w, noGap: false });
}
let SC = 1;
const ellPts = (cx, cy, rx, ry, n = 24, rot = 0, j = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, r = 1 + j * Math.sin(a * 3 + cx); const x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r; return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]; });
const rotP = (pts, cx, cy, a) => pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
export const ITEMS = {
  star: (g, x, y, s, col = "#cdb8ec") => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? s * 0.48 : s; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } shape(g, p, col, 0.8); },
  sparkle: (g, x, y, s, col = "#f6dd8a") => { const p = []; for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 4, r = i % 2 ? s * 0.25 : s; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } shape(g, p, col, 0.7, false); },
  heart: (g, x, y, s, col = "#f6aebd") => { const p = []; for (let i = 0; i < 28; i++) { const t = (i / 28) * Math.PI * 2; p.push([x + s * 0.06 * 16 * Math.sin(t) ** 3, y - s * 0.06 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); } shape(g, p, col, 0.9, false); },
  carrot: (g, x, y, s, a = 0.5) => {
    for (const k of [-1, 0, 1]) shape(g, rotP(ellPts(x + k * s * 0.18, y - s * 0.62, s * 0.11, s * 0.28, 14), x, y, a + k * 0.35), "#9ccf84", 0.7);
    shape(g, rotP([[x - s * 0.3, y - s * 0.42], [x + s * 0.3, y - s * 0.42], [x + s * 0.12, y + s * 0.5], [x, y + s * 0.78], [x - s * 0.12, y + s * 0.5]], x, y, a), "#f59a5c", 1);
    for (const t of [-0.1, 0.18]) line2(g, st, SC, rotP([[x - s * 0.12, y + t * s], [x + s * 0.02, y + t * s + s * 0.02]], x, y, a), 0.6);
  },
  apple: (g, x, y, s) => { const p = []; for (let i = 0; i < 30; i++) { const t = (i / 30) * Math.PI * 2, c = Math.cos(t), sn = Math.sin(t); const r = s * (0.78 - 0.1 * Math.max(0, -sn) * Math.exp(-c * c * 18) + 0.04 * sn); p.push([x + c * r * 1.05, y + sn * r * 0.95]); } shape(g, p, "#ef7a72", 1); line2(g, st, SC, [[x, y - s * 0.62], [x + s * 0.08, y - s * 0.98]], 0.9); shape(g, rotP(ellPts(x + s * 0.3, y - s * 0.86, s * 0.22, s * 0.1, 12), x + s * 0.3, y - s * 0.86, -0.4), "#9ccf84", 0.6); ell(g, x - s * 0.38, y - s * 0.22, s * 0.09, s * 0.17, "#ffd9cf", 0.5); },
  melon: (g, x, y, s) => { shape(g, arc(x, y, s, s, 0, Math.PI, 20), "#8fc87b", 1, false); shape(g, arc(x, y + 0.01 * s, s * 0.88, s * 0.88, 0.02, Math.PI - 0.02, 20), "#f3fbe8", 0.5, false); shape(g, arc(x, y + 0.01 * s, s * 0.78, s * 0.78, 0.02, Math.PI - 0.02, 20), "#f59aa0", 0.5, false); for (let i = 0; i < 5; i++) { const a = 0.4 + i * 0.58; ell(g, x + Math.cos(a) * s * 0.48, y + Math.sin(a) * s * 0.42, s * 0.04, s * 0.07, "#4d3a36", a - Math.PI / 2); } },
  strawberry: (g, x, y, s) => { const p = []; for (let i = 0; i < 24; i++) { const t = (i / 24) * Math.PI * 2; const r = s * (0.62 + 0.12 * Math.cos(t)); p.push([x + Math.cos(t) * r * 0.95, y + Math.sin(t) * r * (Math.sin(t) > 0 ? 1.25 : 0.8)]); } shape(g, p, "#f2706f", 1); for (let i = 0; i < 7; i++) ell(g, x + Math.cos(i * 2.4) * s * 0.35, y + Math.sin(i * 2.4) * s * 0.3 + s * 0.1, s * 0.035, s * 0.05, "#ffe58a"); for (const k of [-1, 0, 1]) shape(g, rotP(ellPts(x + k * s * 0.22, y - s * 0.52, s * 0.18, s * 0.08, 12), x + k * s * 0.22, y - s * 0.52, k * 0.5), "#9ccf84", 0.6); },
  lettuce: (g, x, y, s) => { const leaf = (cx, cy, rx, ry, rot, col) => { const p = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, r = 1 + 0.07 * Math.sin(a * 11) * (Math.sin(a) < 0.2 ? 1 : 0.3); p.push([Math.cos(a) * rx * r, Math.sin(a) * ry * r]); } shape(g, p.map(([u, v]) => [cx + u * Math.cos(rot) - v * Math.sin(rot), cy + u * Math.sin(rot) + v * Math.cos(rot)]), col, 0.9); }; leaf(x - s * 0.25, y + s * 0.05, s * 0.42, s * 0.62, -0.5, "#a9d88a"); leaf(x + s * 0.25, y + s * 0.05, s * 0.42, s * 0.62, 0.5, "#a9d88a"); leaf(x, y - s * 0.05, s * 0.45, s * 0.7, 0, "#c9eba6"); line2(g, st, SC, [[x, y + s * 0.6], [x, y - s * 0.4]], 0.6); for (const k of [-1, 1]) for (const t of [0, 0.3]) line2(g, st, SC, [[x, y + t * s], [x + k * s * 0.2, y + t * s - s * 0.2]], 0.45); },
  coin: (g, x, y, s) => { shape(g, ellPts(x, y, s, s, 26), "#f8d77a", 1); shape(g, ellPts(x, y, s * 0.68, s * 0.68, 22), null, 0.5); ell(g, x - s * 0.35, y - s * 0.35, s * 0.12, s * 0.2, "#fff6d6", -0.6); },
  hay: (g, x, y, s) => { const p = []; for (let i = 0; i <= 12; i++) { const t = i / 12; p.push([x - s * (0.55 + 0.25 * Math.abs(t - 0.5) * 2 - 0.0), y - s * 0.7 + t * s * 1.4]); } const P = p.map(([u, v]) => [u, v + Math.sin(v) * 2]).concat(p.slice().reverse().map(([u, v]) => [2 * x - u, v])).map(([u, v], i) => [u + Math.sin(i * 2.7) * s * 0.04, v]); shape(g, P, "#f0dc8e", 1); for (let i = 0; i < 9; i++) { const ox = (i - 4) * s * 0.13; line2(g, st, SC, [[x + ox * 1.25, y - s * 0.62], [x + ox * 0.75, y - s * 0.12]], 0.4); line2(g, st, SC, [[x + ox * 0.75, y + s * 0.12], [x + ox * 1.25, y + s * 0.62]], 0.4); } shape(g, [[x - s * 0.6, y - s * 0.11], [x + s * 0.6, y - s * 0.11], [x + s * 0.6, y + s * 0.11], [x - s * 0.6, y + s * 0.11]], "#e58f7f", 0.8); },
};

// ---------- boards ----------
function paper(g, w, h, col = st.paper) { g.fillStyle = col; g.fillRect(0, 0, w, h); }
function title(g, t, sub) { g.fillStyle = "#6b4f47"; g.font = "700 26px Fredoka, sans-serif"; g.fillText(t, 28, 44); if (sub) { g.font = "400 15px Nunito, sans-serif"; g.fillStyle = "#9a8178"; g.fillText(sub, 28, 68); } }
function label(g, t, x, y, size = 14) { g.fillStyle = "#8a6d64"; g.font = `700 ${size}px Fredoka, sans-serif`; g.textAlign = "center"; g.fillText(t, x, y); g.textAlign = "left"; }

export const BOARDS = {
  cast(g, w, h) {
    paper(g, w, h); title(g, "Pastel sketch · the cast", "Five coats, standing guineas with cheek and leg lines");
    SC = 1.2;
    ITEMS.star(g, 110, 130, 16); ITEMS.star(g, 1080, 110, 14, "#f6dd8a"); ITEMS.star(g, 620, 410, 12, "#a9d7e8"); ITEMS.sparkle(g, 900, 420, 12); ITEMS.star(g, 70, 600, 12, "#f6b6c8"); ITEMS.star(g, 1130, 560, 15, "#cdb8ec");
    ITEMS.apple(g, 560, 230, 34); ITEMS.carrot(g, 980, 300, 40, 0.9); ITEMS.melon(g, 160, 700, 52); ITEMS.strawberry(g, 1060, 700, 30);
    const C = [["peach", -0.95, "neutral", 230, 220, 330, 300, {}], ["tri", -1.7, "neutral", 830, 210, 330, 300, { prop: "bow" }], ["cream", -1.57, "tongue", 1010, 470, 300, 280, {}],
      ["grey", -0.6, "happy", 420, 520, 360, 310, {}], ["heart", 0.2, "closed", 720, 560, 340, 300, {}]];
    for (const [k, a, e, x, y, cw, chh, o] of C) place(g, "g2", k, x, y, cw, chh, a, { expr: e, ...o });
  },
  turn(g, w, h) {
    paper(g, w, h); title(g, "Pastel sketch · 360° turnaround", "Same drawing rules from every side: the cheek line, legs and toes come from the hidden 3D model");
    const cw = 145;
    VIEWS.forEach((a, i) => { place(g, "g2", "peach", 40 + cw / 2 + i * cw, 190, 150, 150, a); label(g, VIEW_NAMES[i], 40 + cw / 2 + i * cw, 285, 12); });
    VIEWS.forEach((a, i) => { place(g, "bunny", "plain", 40 + cw / 2 + i * cw, 410, 150, 190, a); label(g, VIEW_NAMES[i], 40 + cw / 2 + i * cw, 525, 12); });
  },
  faces(g, w, h) {
    paper(g, w, h); title(g, "Pastel sketch · faces", "Eyes, mouth and blush are drawn marks pinned to the face");
    const E = ["neutral", "happy", "sparkle", "tongue", "closed", "wink", "wide", "squint"];
    E.forEach((e, i) => { place(g, "g2", "peach", 80 + i * 148, 180, 160, 150, -1.38, { expr: e }); label(g, e, 80 + i * 148, 270, 12); });
    E.forEach((e, i) => { place(g, "bunny", "plain", 80 + i * 148, 380, 150, 170, -Math.PI / 2 + 0.3, { expr: e === "tongue" ? "open" : e }); });
  },
  host(g, w, h) {
    paper(g, w, h, "#fbf3ef"); title(g, "Pastel sketch · the host bunny", "One bunny plays every NPC: sticker sheet");
    const R = Object.entries(ROLES); const cols = 6;
    ITEMS.sparkle(g, 1150, 60, 12); ITEMS.heart(g, 1100, 90, 12);
    R.forEach(([k, r], i) => { const x = 110 + (i % cols) * 196, y = 210 + Math.floor(i / cols) * 300; place(g, "bunny", k, x, y, 180, 230, -Math.PI / 2 + 0.38, { sticker: 5 }); label(g, r.job, x, y + 135, 15); });
  },
  items(g, w, h) {
    paper(g, w, h); title(g, "Pastel sketch · items", "Food, coins and treats drawn with the same line");
    SC = 1.5;
    const L = [["carrot", 46], ["apple", 46], ["melon", 64], ["strawberry", 44], ["lettuce", 56], ["coin", 42], ["hay", 56], ["heart", 40], ["star", 42]];
    L.forEach(([k, s], i) => { const x = 80 + i * 130, y = 170; ITEMS[k](g, x, y, s); label(g, k, x, 260, 13); });
    SC = 1;
  },
  scene(g, w, h) {
    // painted sky
    const sky = g.createLinearGradient(0, 0, 0, h * 0.6); sky.addColorStop(0, "#efa08a"); sky.addColorStop(1, "#f6c7a2"); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const blob = (x, y, r, col, a) => { const gr = g.createRadialGradient(x, y, r * 0.2, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(255,230,200,0)"); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; };
    for (const [cx, cy, s] of [[190, 110, 1], [560, 70, 0.8], [960, 140, 1.1]]) for (let i = 0; i < 9; i++) blob(cx + (i - 4) * 34 * s, cy + Math.sin(i * 1.7) * 12, (40 + (i % 3) * 14) * s, "rgba(255,236,206,.95)", 0.75);
    g.fillStyle = "#e48d7c"; g.beginPath(); g.moveTo(0, h * 0.5); for (let x = 0; x <= w; x += 20) g.lineTo(x, h * 0.47 + Math.sin(x / 140) * 18 + Math.sin(x / 47) * 6); g.lineTo(w, h * 0.62); g.lineTo(0, h * 0.62); g.fill();
    const fld = g.createLinearGradient(0, h * 0.52, 0, h); fld.addColorStop(0, "#cdbf78"); fld.addColorStop(1, "#b3a560"); g.fillStyle = fld; g.beginPath(); g.moveTo(0, h * 0.56); for (let x = 0; x <= w; x += 30) g.lineTo(x, h * 0.55 + Math.sin(x / 210) * 10); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    let r = 11; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 700; i++) { const x = rnd() * w, y = h * 0.57 + rnd() * h * 0.43; g.globalAlpha = 0.09; g.fillStyle = rnd() > 0.5 ? "#958848" : "#e0d28a"; g.beginPath(); g.ellipse(x, y, 18 + rnd() * 30, 4 + rnd() * 6, (rnd() - 0.5) * 0.3, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;
    const grassSt = { ...st, line: "#7d6c34" };
    for (let i = 0; i < 26; i++) { const x = rnd() * w, y = h * 0.7 + rnd() * h * 0.28; for (let k = 0; k < 4; k++) line2(g, grassSt, 1.2, [[x + k * 6, y], [x + k * 6 + (k - 1.5) * 2, y - 10 - rnd() * 8]], 0.8); }
    // guinea friends
    const row = [["g2", "tri", -1.25, "neutral", { prop: "straw" }], ["bunny", "buyer", -1.2, "happy", {}], ["g2", "cream", -1.57, "happy", { prop: "net" }], ["g2", "peach", -1.9, "tongue", {}], ["g2", "grey", -2.0, "closed", {}]];
    row.forEach(([k, key, a, e, o], i) => {
      const x = 150 + i * 225, y = h * 0.69;
      g.globalAlpha = 0.25; ell(g, x, y + 62, 80, 14, "#6f6430"); g.globalAlpha = 1;
      place(g, k, key, x, y, 240, 240, a, { expr: e, ...o });
    });
    // dragonflies with dotted paths
    for (const [x, y] of [[330, 250], [870, 230]]) { g.setLineDash([4, 6]); g.strokeStyle = "#ffffffaa"; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 20, y); g.bezierCurveTo(x + 80, y - 30, x + 120, y + 20, x + 180, y - 10); g.stroke(); g.setLineDash([]); ITEMS.sparkle(g, x, y, 9, "#fff3d6"); }
  },
};
export { VIEWS };
