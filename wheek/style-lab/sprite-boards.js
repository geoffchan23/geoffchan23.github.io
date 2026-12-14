// Style 2 boards built from the artist's own drawings (cut out of the reference sheets into sprites/).
import { item } from "./pastel.js";

const NAMES = ["g-specs", "g-napper", "g-butter", "g-walker", "g-peekers", "g-lineup", "g-angel", "g-pineapple", "g-devil", "g-mushroom", "g-fluff", "g-melon-pair", "g-tomato", "g-snowcap", "g-ball-love", "g-tongue", "g-toast", "g-stretch", "g-baby",
  "b-carrot-bunny", "bA-pink", "bA-love", "bA-shades", "bA-blanket", "bA-shock", "bA-sad", "bA-ghost", "bA-gift", "bA-cool-pair", "bA-wink-pair", "bA-sneeze-pair",
  "bB-peek", "bB-juice", "bB-stars", "bB-wide", "bB-wave", "bB-point", "bB-sideeye", "bB-cry", "bB-dots", "bB-carrot", "bB-blue", "bB-nervous", "bB-laugh", "bB-yell", "bB-smile", "bB-stare",
  "i-apple", "i-carrot", "i-carrot2", "s-sparkle", "s-star-blue", "s-star-blue2", "s-star-blue3", "s-star-green", "s-star-lilac", "s-star-pink", "s-star-pink2", "s-star-pink3", "s-star-yellow", "s-star-yellow2"];
export const SP = {};
export async function load() {
  await Promise.all(NAMES.map((n) => new Promise((res) => { const i = new Image(); i.onload = res; i.onerror = res; i.src = `sprites/${n}.png`; SP[n] = i; })));
}
// draw sprite with its bottom centre at x,y; k = scale; flip mirrors
function S(g, n, x, y, k = 1, { flip = false, shadow = 0 } = {}) {
  const i = SP[n]; if (!i || !i.width) return; const w = i.width * k, h = i.height * k;
  if (shadow) { g.save(); g.globalAlpha = shadow; g.fillStyle = "#b38f6a"; g.beginPath(); g.ellipse(x, y - 2, w * 0.4, 9 * k, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); g.imageSmoothingQuality = "high"; g.drawImage(i, -w / 2, -h, w, h); g.restore();
}
const paper = (g, w, h, c = "#fffdf9") => { g.fillStyle = c; g.fillRect(0, 0, w, h); };
function title(g, t, sub) { g.fillStyle = "#7a5a50"; g.font = "700 26px Fredoka, sans-serif"; g.textAlign = "left"; g.fillText(t, 28, 44); if (sub) { g.font = "400 15px Nunito, sans-serif"; g.fillStyle = "#a48a80"; g.fillText(sub, 28, 68); } }
function label(g, t, x, y, size = 14, col = "#9a7c72") { g.fillStyle = col; g.font = `700 ${size}px Fredoka, sans-serif`; g.textAlign = "center"; g.fillText(t, x, y); g.textAlign = "left"; }
// soft pencil-ish line for scenery
function pencil(g, pts, col = "#b07c66", w = 2.2, close = false) {
  g.save(); g.strokeStyle = col; g.lineCap = g.lineJoin = "round";
  for (let p = 0; p < 2; p++) { g.globalAlpha = p ? 0.4 : 0.9; g.lineWidth = p ? w * 0.6 : w; g.beginPath(); pts.forEach(([x, y], i) => { const j = p ? 0.8 : 0; i ? g.lineTo(x + j, y + j) : g.moveTo(x + j, y - j); }); if (close) g.closePath(); g.stroke(); }
  g.restore();
}
function rrect(g, x, y, w, h, r, fill, line = "#b07c66", lw = 2.2) { g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); g.restore(); const p = []; for (let i = 0; i <= 40; i++) { const t = i / 40; } pencil(g, roundPts(x, y, w, h, r), line, lw, true); }
function roundPts(x, y, w, h, r) { const P = []; const c = (cx, cy, a0) => { for (let i = 0; i <= 6; i++) { const a = a0 + (i / 6) * Math.PI / 2; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } }; c(x + w - r, y + r, -Math.PI / 2); c(x + w - r, y + h - r, 0); c(x + r, y + h - r, Math.PI / 2); c(x + r, y + r, Math.PI); return P.map(([a, b], i) => [a + Math.sin(i * 1.7) * 0.6, b + Math.cos(i * 2.3) * 0.6]); }
function grainOver(g, w, h, a = 0.05) { let r = 5; const R = () => ((r = (r * 16807) % 2147483647) / 2147483647); g.save(); g.fillStyle = "#8a6a50"; for (let i = 0; i < w * h / 90; i++) { g.globalAlpha = a * R(); g.fillRect(R() * w, R() * h, 1.2, 1.2); } g.restore(); }
function stars(g, list) { for (const [n, x, y, k] of list) S(g, n, x, y, k); }

export const BOARDS = {
  library(g, w, h) {
    paper(g, w, h); title(g, "Style 2 · your drawings, cut out as sprites", "Taken straight from your sheets: transparent PNGs, ready to drop into the game");
    const G = ["g-butter", "g-specs", "g-tongue", "g-walker", "g-fluff", "g-mushroom", "g-pineapple", "g-angel", "g-devil", "g-toast", "g-tomato", "g-snowcap", "g-napper", "g-stretch", "g-peekers", "g-melon-pair", "g-ball-love", "g-baby"];
    const cols = 6, cw = w / cols;
    G.forEach((n, i) => { const x = cw / 2 + (i % cols) * cw, y = 260 + Math.floor(i / cols) * 210; const im = SP[n]; const k = Math.min(1.05, 175 / im.width, 165 / im.height); S(g, n, x, y, k); label(g, n.slice(2), x, y + 24, 13); });
    stars(g, [["s-star-lilac", 1150, 60, 1.2], ["s-star-pink", 1080, 70, 1], ["s-star-yellow", 1010, 56, 0.9]]);
  },
  bunnies(g, w, h) {
    paper(g, w, h, "#fffaf6"); title(g, "The host bunny · one bunny, every job", "Your bunny drawings cast as the NPCs");
    const R = [["bA-love", "Host"], ["b-carrot-bunny", "Shopkeeper"], ["bA-shades", "Lucky Hollow dealer"], ["bA-blanket", "Innkeeper (off duty)"], ["bA-gift", "Gift-giver"], ["bA-shock", "Nosy neighbour"],
      ["bB-juice", "Café"], ["bB-point", "Quest giver"], ["bB-stars", "Prize winner"], ["bB-sideeye", "Suspicious buyer"], ["bB-carrot", "Farmer"], ["bB-cry", "Lost a bet"]];
    R.forEach(([n, job], i) => { const cols = 6, cw = w / cols, x = cw / 2 + (i % cols) * cw, y = 300 + Math.floor(i / cols) * 300; const im = SP[n]; const k = Math.min(1.25, 175 / im.width, 210 / im.height); S(g, n, x, y, k); label(g, job, x, y + 28, 14); });
  },
  shop(g, w, h) {
    // shop counter mock: bunny shopkeeper behind the counter, guineas shopping
    const wall = g.createLinearGradient(0, 0, 0, h); wall.addColorStop(0, "#fdeee4"); wall.addColorStop(1, "#f8e0d2"); g.fillStyle = wall; g.fillRect(0, 0, w, h);
    g.fillStyle = "#f6dccd"; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 28, h * 0.66);
    g.fillStyle = "#ecd2b6"; g.fillRect(0, h * 0.66, w, h); pencil(g, [[0, h * 0.66], [w, h * 0.66]], "#c79f86", 1.6);
    // window with sky
    rrect(g, 830, 70, 260, 190, 18, "#cfe8f2"); pencil(g, [[960, 72], [960, 258]], "#b07c66", 2); pencil(g, [[832, 165], [1088, 165]], "#b07c66", 2);
    g.save(); g.globalAlpha = 0.8; g.fillStyle = "#fff"; for (const [x, y, r] of [[880, 120, 18], [902, 112, 22], [925, 122, 16], [1020, 210, 16], [1040, 202, 20]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore();
    // shelf with items
    rrect(g, 70, 196, 640, 16, 6, "#e6bf9a");
    S(g, "i-carrot", 150, 196, 1.1); S(g, "i-apple", 260, 196, 0.9); item(g, "lettuce", 370, 190, 80); item(g, "hay", 480, 190, 90); S(g, "i-carrot2", 590, 196, 1.0); item(g, "coin", 670, 190, 55);
    // the shopkeeper and counter
    S(g, "b-carrot-bunny", 470, 470, 1.25);
    rrect(g, 170, 440, 600, 26, 10, "#f2d2a6");
    rrect(g, 196, 466, 548, 170, 6, "#e7bd8c");
    for (let x = 196 + 110; x < 744; x += 110) pencil(g, [[x, 470], [x + 1, 632]], "#c79f86", 1.3);
    g.save(); g.globalAlpha = 0.55; g.fillStyle = "#f7b0ab"; g.beginPath(); g.ellipse(470, 548, 86, 28, 0, 0, 7); g.fill(); g.restore();
    label(g, "Hay & Co.", 470, 558, 26, "#8d6555");
    item(g, "strawberry", 660, 438, 55);
    // customers
    S(g, "g-butter", 960, 690, 1.05, { shadow: 0.25 }); S(g, "g-specs", 120, 690, 0.85, { shadow: 0.25 }); S(g, "g-baby", 260, 690, 1.1, { shadow: 0.25 });
    // a speech bubble in the same line
    rrect(g, 830, 330, 230, 70, 30, "#ffffff"); pencil(g, [[900, 398], [910, 425], [925, 398]], "#b07c66", 2.2);
    g.fillStyle = "#fff"; g.fillRect(902, 394, 22, 6);
    label(g, "One carrot pls!", 945, 372, 20, "#8d6555");
    grainOver(g, w, h, 0.06);
  },
  meadow(g, w, h) {
    const sky = g.createLinearGradient(0, 0, 0, h * 0.6); sky.addColorStop(0, "#f9d7c4"); sky.addColorStop(1, "#fdeee0"); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.save(); g.fillStyle = "#fff"; g.globalAlpha = 0.85; for (const [cx, cy, s] of [[200, 110, 1], [640, 80, 0.8], [1000, 140, 1.1]]) for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(cx + (i - 3) * 30 * s, cy + Math.sin(i * 1.9) * 9, (28 + (i % 3) * 10) * s, 0, 7); g.fill(); } g.restore();
    g.fillStyle = "#cfe5b4"; g.beginPath(); g.moveTo(0, h * 0.5); for (let x = 0; x <= w; x += 20) g.lineTo(x, h * 0.47 + Math.sin(x / 160) * 16); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    pencil(g, Array.from({ length: 61 }, (_, i) => [i * 20, h * 0.47 + Math.sin((i * 20) / 160) * 16]), "#8fb47a", 1.8);
    g.fillStyle = "#bcdc9c"; g.beginPath(); g.moveTo(0, h * 0.68); for (let x = 0; x <= w; x += 20) g.lineTo(x, h * 0.66 + Math.sin(x / 230 + 2) * 12); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    for (let i = 0; i < 30; i++) { const x = (i * 397) % w, y = h * 0.6 + ((i * 131) % (h * 0.38)); pencil(g, [[x, y], [x - 3, y - 10]], "#8fb47a", 1.4); pencil(g, [[x + 6, y], [x + 7, y - 12]], "#8fb47a", 1.4); }
    for (const [x, y, c] of [[140, 520, "#f8c6d6"], [380, 600, "#fff3b0"], [760, 540, "#d9c9f2"], [1080, 600, "#f8c6d6"], [960, 470, "#fff3b0"]]) { g.fillStyle = c; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.26) * 6, y + Math.sin(k * 1.26) * 6, 5, 0, 7); g.fill(); } g.fillStyle = "#f5bb7f"; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
    S(g, "g-lineup", 330, 640, 1.25, { shadow: 0.18 });
    S(g, "g-walker", 900, 470, 0.85, { shadow: 0.18 }); S(g, "g-napper", 620, 430, 0.75, { shadow: 0.15 });
    S(g, "bA-love", 760, 690, 0.8); S(g, "g-melon-pair", 1050, 670, 0.95, { shadow: 0.15 });
    stars(g, [["s-star-pink", 480, 260, 1], ["s-star-yellow", 900, 250, 1], ["s-star-blue", 110, 260, 0.9]]);
    grainOver(g, w, h, 0.05);
  },
  ui(g, w, h) {
    paper(g, w, h, "#fbefe8"); title(g, "In-game UI with your sprites", "Pet card, inventory and a Lucky Hollow prompt in the same pencil and pastels");
    // pet card
    rrect(g, 40, 100, 360, 440, 26, "#fffdf8");
    g.save(); g.fillStyle = "#fde9c7"; g.beginPath(); g.roundRect(64, 124, 312, 220, 18); g.fill(); g.restore();
    S(g, "g-butter", 220, 336, 1.1);
    label(g, "Butter", 220, 384, 28, "#7a5a50"); label(g, "Happy · Level 4", 220, 410, 15);
    const bars = [["Hunger", 0.7, "#f8c19a"], ["Fun", 0.85, "#c9e6a8"], ["Clean", 0.5, "#bfe0ee"]];
    bars.forEach(([n, v, c], i) => { const y = 440 + i * 32; g.fillStyle = "#9a7c72"; g.font = "700 14px Fredoka"; g.fillText(n, 72, y + 14); rrect(g, 140, y, 230, 18, 9, "#f4ebe4", "#c9a596", 1.6); g.fillStyle = c; g.beginPath(); g.roundRect(142, y + 2, 226 * v, 14, 7); g.fill(); });
    // inventory
    rrect(g, 425, 100, 400, 300, 26, "#fffdf8"); label(g, "Backpack", 625, 140, 22, "#7a5a50");
    const inv = [["i-carrot", "sp", 3], ["i-apple", "sp", 2], ["lettuce", "it", 5], ["strawberry", "it", 1], ["hay", "it", 9], ["coin", "it", 42], ["melon", "it", 1], ["s-star-yellow", "sp", 7]];
    inv.forEach(([n, t, c], i) => { const x = 449 + (i % 4) * 88, y = 165 + Math.floor(i / 4) * 105; rrect(g, x, y, 76, 84, 14, "#fdf3e8", "#d7b6a6", 1.6); if (t === "sp") { const im = SP[n]; const k = Math.min(1, 56 / im.width, 50 / im.height); S(g, n, x + 38, y + 64, k); } else item(g, n, x + 38, y + 44, 50); label(g, "×" + c, x + 58, y + 80, 12); });
    // lucky hollow prompt with the dealer bunny
    rrect(g, 430, 420, 740, 160, 26, "#fffdf8");
    g.save(); g.beginPath(); g.roundRect(430, 420, 740, 160, 26); g.clip(); S(g, "bA-shades", 530, 582, 0.6); g.restore();
    label(g, "Psst… feeling lucky?", 800, 480, 26, "#7a5a50"); label(g, "Bet 5 coins on the carrot cups", 800, 510, 16);
    rrect(g, 660, 530, 140, 40, 20, "#c9e6a8"); label(g, "Play", 730, 557, 18, "#5c7a4a"); rrect(g, 820, 530, 140, 40, 20, "#f4ebe4"); label(g, "Not today", 890, 557, 18, "#9a7c72");
    // quest note from bunny B
    rrect(g, 850, 100, 320, 300, 26, "#fffdf8");
    const qb = SP["bB-point"]; S(g, "bB-point", 1005, 300, Math.min(1, 170 / qb.width));
    label(g, "New quest!", 1005, 340, 22, "#7a5a50"); label(g, "Find 3 strawberries", 1005, 366, 15);
  },
};
