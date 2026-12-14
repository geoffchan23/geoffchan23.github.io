// Boards for the 2D "Pastel sketch" style.
import { guinea, bunny, item, ROLES, COATS } from "./pastel.js";

const put = (g, c, x, y) => g.drawImage(c, Math.round(x - c.width / 2), Math.round(y - c.height * 0.84));
const G = (g, S, coat, view, expr, x, y, o) => put(g, guinea(S, coat, view, expr, o), x, y);
const Bn = (g, S, role, view, expr, x, y, o) => put(g, bunny(S, role, view, expr, o), x, y - S * 0.137);
function paper(g, w, h, col = "#fffdf9") { g.fillStyle = col; g.fillRect(0, 0, w, h); }
function title(g, t, sub) { g.fillStyle = "#7a5a50"; g.font = "700 26px Fredoka, sans-serif"; g.fillText(t, 28, 44); if (sub) { g.font = "400 15px Nunito, sans-serif"; g.fillStyle = "#a48a80"; g.fillText(sub, 28, 68); } }
function label(g, t, x, y, size = 14) { g.fillStyle = "#9a7c72"; g.font = `700 ${size}px Fredoka, sans-serif`; g.textAlign = "center"; g.fillText(t, x, y); g.textAlign = "left"; }
function shelf(w) { const c = document.createElement("canvas"); c.width = w; c.height = 60; const g = c.getContext("2d"); g.fillStyle = "#e6bf9a"; g.fillRect(40, 14, w - 80, 18); g.strokeStyle = "#b07c66"; g.lineWidth = 2; g.lineJoin = "round"; g.strokeRect(40, 14, w - 80, 18); for (const x of [120, w - 120]) { g.beginPath(); g.moveTo(x, 32); g.lineTo(x + 10, 50); g.lineTo(x + 30, 32); g.stroke(); } return c; }
function counter() { const c = document.createElement("canvas"); c.width = 760; c.height = 200; const g = c.getContext("2d"); g.lineJoin = "round"; g.strokeStyle = "#b07c66"; g.lineWidth = 2.2; g.fillStyle = "#f2d2a6"; g.beginPath(); g.roundRect(20, 20, 720, 26, 8); g.fill(); g.stroke(); g.fillStyle = "#e7bd8c"; g.beginPath(); g.rect(44, 46, 672, 150); g.fill(); g.stroke(); g.lineWidth = 1.3; for (let x = 44 + 112; x < 716; x += 112) { g.beginPath(); g.moveTo(x, 50); g.lineTo(x + 1, 192); g.stroke(); } g.fillStyle = "#f7a9a9"; g.globalAlpha = 0.5; g.beginPath(); g.ellipse(380, 120, 70, 26, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = "#9a6e5a"; g.font = "700 26px Fredoka, sans-serif"; g.textAlign = "center"; g.fillText("Hay & Co.", 380, 129); return c; }
const stars = (g, list) => { for (const [x, y, s, c] of list) item(g, "star", x, y, s * 1.7, c); };
const STARC = ["#d9c9f2", "#f8d0de", "#c6e4f2", "#fbe7a2", "#f3c9b5"];

export const BOARDS = {
  sheet(g, w, h) {
    paper(g, w, h);
    stars(g, [[60, 60, 34, STARC[0]], [420, 40, 26, STARC[1]], [1120, 60, 34, STARC[0]], [640, 230, 26, STARC[3]], [50, 330, 30, STARC[2]], [1150, 330, 28, STARC[2]], [330, 470, 26, STARC[3]], [780, 470, 30, STARC[1]], [60, 760, 26, STARC[4]], [1130, 740, 30, STARC[1]], [560, 780, 24, STARC[0]]]);
    G(g, 220, "butter", "front", "neutral", 180, 250, { prop: "specs", seed: 3 });
    G(g, 200, "ginger", "loaf", "sleep", 500, 210, { seed: 5 });
    G(g, 230, "peach", "front", "tongue", 870, 250, { seed: 9, shape: { w: 1.08, h: 1.02 } });
    item(g, "apple", 640, 330, 110);
    G(g, 200, "tri", "side", "neutral", 560, 470, { seed: 12 });
    Bn(g, 190, "host", "front", "neutral", 960, 520, { seed: 4 });
    item(g, "carrot", 960, 620, 120);
    G(g, 170, "cocoa", "q", "happy", 200, 470, { seed: 8, shape: { w: 0.95, h: 0.92 } });
    // a row of friends squashed together, like the reference line-up
    const row = [["dutch", "front", "neutral", 1, 1.02], ["ginger", "q", "happy", 0.95, 0.85], ["butter", "front", "wink", 1, 0.95], ["lilac", "front", "neutral", 0.92, 0.9], ["tri", "q", "neutral", 1, 1]];
    row.forEach(([c, v, e, sw, shh], i) => G(g, 170, c, v, e, 150 + i * 150, 740, { seed: 20 + i, shape: { w: sw, h: shh } }));
    item(g, "melon", 1000, 760, 170);
  },
  poses(g, w, h) {
    paper(g, w, h); title(g, "Pastel sketch · poses", "Each pose is its own drawing, like the reference sheets");
    const V = [["front", "Front"], ["q", "Three-quarter"], ["side", "Side"], ["loaf", "Napping"], ["back", "Back"]];
    V.forEach(([v, n], i) => { const x = 130 + i * 235; G(g, 190, "ginger", v, "neutral", x, 270, { seed: 30 }); label(g, n, x, 320); });
    const C = Object.keys(COATS);
    C.forEach((c, i) => { const x = 95 + i * 168; G(g, 150, c, "front", "neutral", x, 520, { seed: 40 + i }); label(g, COATS[c].name, x, 560, 13); });
  },
  faces(g, w, h) {
    paper(g, w, h); title(g, "Pastel sketch · faces", "Small dark eyes with a highlight, a 人 mouth and pale blush");
    const E = ["neutral", "happy", "wink", "sleep", "tongue", "munch", "wow", "sparkle", "love", "squint", "meh", "cry"];
    E.forEach((e, i) => { const x = 110 + (i % 6) * 196, y = 230 + Math.floor(i / 6) * 230; G(g, 170, i % 2 ? "butter" : "ginger", "front", e, x, y, { seed: 50 + i }); label(g, e, x, y + 34, 13); });
  },
  host(g, w, h) {
    paper(g, w, h, "#fffaf6"); title(g, "Pastel sketch · the host bunny", "One bunny plays every NPC: same face, different job");
    const R = Object.entries(ROLES), cols = 6;
    R.forEach(([k, r], i) => { const x = 110 + (i % cols) * 196, y = 300 + Math.floor(i / cols) * 320; Bn(g, 165, k, i % 3 === 1 ? "q" : "front", ["neutral", "happy", "neutral", "wink", "happy", "neutral"][i % 6], x, y, { seed: 60 + i }); label(g, r.job, x, y + 40, 15); });
  },
  scene(g, w, h) {
    // a shop corner: soft wall, shelf, counter, host bunny behind it and a customer in front
    const wall = g.createLinearGradient(0, 0, 0, h); wall.addColorStop(0, "#fbe9df"); wall.addColorStop(1, "#f7ddd0"); g.fillStyle = wall; g.fillRect(0, 0, w, h);
    g.fillStyle = "#f3d3c4"; for (let x = 0; x < w; x += 60) g.fillRect(x, 0, 26, h * 0.62);
    g.fillStyle = "#e9cdb0"; g.fillRect(0, h * 0.62, w, h);
    const S = 1; // shelf
    item(g, "hay", 200, 150, 110); item(g, "lettuce", 330, 150, 90); item(g, "carrot", 460, 160, 90); item(g, "apple", 860, 165, 80); item(g, "strawberry", 980, 160, 70); item(g, "coin", 1080, 165, 60);
    put(g, shelf(w), w / 2, 205);
    Bn(g, 230, "shop", "front", "happy", 600, 470, { seed: 70 });
    put(g, counter(), 600, 560);
    item(g, "melon", 470, 410, 110); item(g, "strawberry", 740, 400, 60); item(g, "heart", 820, 395, 40);
    G(g, 190, "butter", "q", "wow", 960, 650, { seed: 71 });
    G(g, 150, "tri", "front", "happy", 190, 660, { seed: 72, prop: "bow" });
  },
  items(g, w, h) {
    paper(g, w, h); title(g, "Pastel sketch · items", "Each item is outlined in a darker shade of its own colour");
    const L = [["carrot", 95], ["apple", 100], ["melon", 140], ["strawberry", 90], ["lettuce", 100], ["coin", 100], ["hay", 110], ["heart", 70], ["star", 80]];
    L.forEach(([k, s], i) => { const x = 85 + i * 128; item(g, k, x, 175, s); label(g, k, x, 260, 13); });
  },
};
