// Wardrobe: costumes drawn in the pastel pencil style, layered onto the artist's own sprites
// (or onto the drawn turnaround). Costume parts are written in "head units":
// origin = top centre of the head, 1 unit = head width, y grows downwards.
import { kit, spline, ellipse, arcPts, xf, setSeed } from "./pastel.js";

// ---------- anchors for the artist's sprites (measured in px, see sprites/) ----------
export const px = (o) => { const u = o.hw, c = (x, y) => [(x - o.cx) / u, (y - o.top) / u]; return { ...o, eyes: o.eyes.map((p) => c(...p)), ears: o.ears.map((p) => c(...p)), mouth: c(...o.mouth), neck: (o.neck - o.top) / u, bot: (o.bot - o.top) / u, half: o.half / u }; };
export const BASES = {
  "g-butter": px({ hw: 140, cx: 80, top: 8, eyes: [[50, 48], [109, 48]], ears: [[14, 36], [150, 34]], mouth: [78, 74], neck: 100, bot: 182, half: 91, kind: "g" }),
  "g-tongue": px({ hw: 125, cx: 78, top: 7, eyes: [[44, 47], [112, 45]], ears: [[22, 30], [147, 35]], mouth: [85, 72], neck: 100, bot: 172, half: 94, kind: "g" }),
  "b-carrot-bunny": px({ hw: 135, cx: 96, top: 68, eyes: [[71, 105], [121, 105]], ears: [[70, 70], [116, 70]], mouth: [96, 150], neck: 165, bot: 245, half: 80, kind: "b", earsUp: true, carrot: true }),
  "bB-smile": px({ hw: 140, cx: 77, top: 6, eyes: [[38, 75], [115, 75]], ears: [[40, 10], [120, 10]], mouth: [82, 97], neck: 132, bot: 172, half: 77, kind: "b" }),
};

// ---------- drawing helpers ----------
const robe = (K, A, col, dy = 0.06) => { const n = A.neck + dy, top = [[-1.2, n + 0.12], [-0.45, n + 0.02], [0, n + 0.16], [0.45, n + 0.02], [1.2, n + 0.12]]; K.blob(spline(top, false).concat([[1.2, 3], [-1.2, 3]]), col); K.line(top, { w: 0.9 }); };
const FACE = (A) => (A.cos ?? 1) > 0.3, BACK = (A) => (A.cos ?? 1) < -0.2;
const fl = (K, pts, col, w = 1) => { K.blob(pts, col, { g: K.ink }); K.line(pts, { closed: true, w }); };
const flF = (K, pts, col, w = 1) => { K.blob(pts, col); K.line(pts, { closed: true, w }); };
const starPts = (x, y, r, n = 5, k = 0.45, rot = -Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => { const a = rot + (i * Math.PI) / n, rr = i % 2 ? r * k : r; return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]; });
const STAR = (K, x, y, r, col = "#ffe08a") => fl(K, spline(starPts(x, y, r), true, 3), col, 0.8);
const dots = (K, cx, cy, rx, ry, col, n = 5, s = 0.022) => { for (let i = 0; i < n; i++) { const a = i * 2.39; K.dot(cx + Math.cos(a) * rx * ((i % 3) / 3 + 0.3), cy + Math.sin(a) * ry * ((i % 2) / 2 + 0.3), s, s, col); } };
// a hat is split so a bunny's ears can poke out in front of the crown
const HAT_W = () => 0.62;
const hatY = (A) => (A.earsUp ? 0.06 : 0.1);

// each costume: { name, back(K,A), garment(K,A), front(K,A) }
export const COSTUMES = {
  wizard: {
    name: "Wizard",
    back(K, A) {
      if (!BACK(A)) wizardCape(K, A);
    },
    garment(K, A) { robe(K, A, "#d9ccf3"); for (const [x, y] of [[-0.22, A.neck + 0.3], [0.18, A.neck + 0.45], [-0.05, A.neck + 0.6]]) STAR(K, x, y, 0.035, "#fff2a8"); },
    front(K, A) {
      if (BACK(A)) wizardCape(K, A);
      hatT(K, A, () => { wizardCone(K, A); fl(K, ellipse(0, hatY(A), HAT_W(A) * 0.75, 0.07, 0, 30), "#8c7bc9"); });
      if (!FACE(A)) return;
      fl(K, ellipse(0, A.neck + 0.04, 0.05, 0.05, 0, 14), "#ffd977", 0.8);
      const wx = A.half * 0.85, wy = A.neck + 0.25;
      K.line([[wx, wy + 0.25], [wx + 0.12, wy - 0.12]], { w: 2.4, col: "#a8774f" });
      STAR(K, wx + 0.14, wy - 0.18, 0.1);
      for (const [dx, dy] of [[0.28, -0.32], [0.05, -0.36], [0.3, -0.05]]) sparkle(K, wx + dx, wy + dy, 0.035);
    },
  },
  chef: {
    name: "Chef",
    garment(K, A) { robe(K, A, "#e3f1f8", 0.1); K.line([[-0.3, A.neck + 0.12], [-0.25, A.bot]], { w: 0.8 }); K.line([[0.3, A.neck + 0.12], [0.25, A.bot]], { w: 0.8 }); flF(K, [[-0.13, A.neck + 0.35], [0.13, A.neck + 0.35], [0.12, A.neck + 0.5], [-0.12, A.neck + 0.5]], "#c4e1f1", 0.7); },
    front(K, A) {
      hatT(K, A, () => { for (const c of [K.ink, K.fill]) { c.save(); c.translate(0, hatY(A)); c.scale(0.8, 0.8); c.translate(0, -hatY(A)); } toquePuff(K, A); const w = HAT_W(A) * 0.72, y = hatY(A);
      fl(K, [[-w, y - 0.18], [w, y - 0.18], [w * 1.02, y + 0.02], [-w * 1.02, y + 0.02]], "#ffffff");
      for (const k of [-0.5, 0, 0.5]) K.line([[k * w, y - 0.16], [k * w, y]], { w: 0.6, alpha: 0.5 }); for (const c of [K.ink, K.fill]) c.restore(); });
      if (!FACE(A)) return;
      // red neckerchief
      fl(K, spline([[-0.3, A.neck - 0.02], [0, A.neck + 0.04], [0.3, A.neck - 0.02], [0.08, A.neck + 0.2], [0, A.neck + 0.24], [-0.08, A.neck + 0.2]]), "#f19a8e");
      // wooden spoon
      const x = A.half * 0.8, y2 = A.neck + 0.3; K.line([[x, y2 + 0.28], [x + 0.06, y2 - 0.05]], { w: 2.6, col: "#c9935f" }); fl(K, ellipse(x + 0.07, y2 - 0.12, 0.06, 0.09, 0.2, 16), "#e2b07c", 0.8);
    },
  },
  pirate: {
    name: "Pirate",
    garment(K, A) { robe(K, A, "#fff8f2", 0.04); for (let i = 1; i < 9; i++) K.blob([[-2, A.neck + 0.08 + i * 0.12], [2, A.neck + 0.08 + i * 0.12], [2, A.neck + 0.14 + i * 0.12], [-2, A.neck + 0.14 + i * 0.12]], "#f4a3a0"); },
    front(K, A) {
      hatT(K, A, () => { const w = HAT_W(A), y = hatY(A) + 0.02;
      fl(K, spline([[-w * 0.95, y + 0.06], [-w * 0.8, y - 0.12], [0, y - 0.2], [w * 0.8, y - 0.12], [w * 0.95, y + 0.06], [0, y + 0.02]]), "#ef7f79");
      dots(K, 0, y - 0.07, w * 0.7, 0.08, "#fff6f0", 7, 0.025);
      fl(K, ellipse(w * 0.98, y + 0.02, 0.05, 0.045, 0, 12), "#ef7f79", 0.8);
      fl(K, [[w * 1.0, y + 0.04], [w * 1.22, y + 0.2], [w * 1.12, y + 0.24], [w * 0.98, y + 0.08]], "#ef7f79", 0.8);
      fl(K, [[w * 1.0, y + 0.04], [w * 1.3, y + 0.08], [w * 1.26, y + 0.14], [w * 0.98, y + 0.07]], "#ef7f79", 0.8); });
      if (!FACE(A)) return;
      // eye patch over the right eye, strap across the head
      const [ex, ey] = A.eyes[1];
      K.line([[ex - 0.38, ey - 0.22], [ex, ey], [ex + 0.2, ey + 0.08]], { w: 1.5, col: "#4b3b3a" });
      fl(K, ellipse(ex, ey + 0.005, 0.075, 0.065, 0.1, 16), "#4b3b3a", 0.9);
      // gold hoop earring
      const [ax, ay] = A.ears[0]; K.line(ellipse(ax + 0.02, ay + 0.09, 0.035, 0.045, 0, 14), { closed: true, w: 1.6, col: "#e0b04a" });
    },
  },
  royal: {
    name: "Royal",
    back(K, A) { if (!BACK(A)) royalCape(K, A); },
    front(K, A) {
      if (BACK(A)) royalCape(K, A);
      hatT(K, A, () => { const w = 0.24, y = hatY(A) + 0.02;
      fl(K, [[-w, y], [-w, y - 0.16], [-w * 0.5, y - 0.07], [0, y - 0.2], [w * 0.5, y - 0.07], [w, y - 0.16], [w, y]], "#f6d26b");
      for (const x of [-w, 0, w]) K.dot(x, x ? y - 0.17 : y - 0.21, 0.025, 0.025, "#f19aa6");
      K.dot(0, y - 0.05, 0.03, 0.03, "#8fd0e8"); });
      // ermine collar
      if (!FACE(A)) return;
      const cn = A.neck + 0.02; // ribbon and medal
      for (const sx of [-1, 1]) fl(K, [[sx * 0.2, cn - 0.06], [sx * 0.26, cn - 0.03], [sx * 0.05, cn + 0.16], [0, cn + 0.12]], "#7fb6e0", 0.8);
      fl(K, ellipse(0, cn + 0.2, 0.07, 0.07, 0, 18), "#f6d26b"); STAR(K, 0, cn + 0.2, 0.035, "#fff2a8");

      if (!FACE(A)) return;
      // sceptre
      const x = -A.half * 0.85, y2 = A.neck + 0.3; K.line([[x, y2 + 0.3], [x - 0.04, y2 - 0.1]], { w: 2.6, col: "#e0b04a" }); fl(K, ellipse(x - 0.045, y2 - 0.15, 0.06, 0.06, 0, 14), "#f19aa6", 0.8);
    },
  },
  rain: {
    name: "Rainy day",
    garment(K, A) { robe(K, A, "#fbe18a"); for (const y of [0.25, 0.45, 0.65]) fl(K, ellipse(0.04, A.neck + y, 0.025, 0.025, 0, 10), "#f3c64e", 0.6); K.line([[0, A.neck + 0.1], [0.02, A.bot]], { w: 0.8 }); },
    front(K, A) {
      hatT(K, A, () => { rainCrown(K, A); const w = HAT_W(A), y = hatY(A) + 0.02;
      fl(K, spline([[-w * 0.95, y + 0.06], [-w * 0.7, y - 0.03], [0, y - 0.05], [w * 0.7, y - 0.03], [w * 0.95, y + 0.06], [w * 0.6, y + 0.12], [0, y + 0.06], [-w * 0.6, y + 0.12]]), "#f8cf5a"); });
      // little umbrella and drops
      const x = A.half + 0.05, y2 = A.neck - 0.4;
      K.line([[x, y2], [x, y2 + 0.55]], { w: 1.6 }); K.line(arcPts(x - 0.05, y2 + 0.55, 0.05, 0.05, 0, Math.PI, 8), { w: 1.6 });
      fl(K, spline([[x - 0.3, y2 + 0.02], [x - 0.15, y2 - 0.2], [x, y2 - 0.25], [x + 0.15, y2 - 0.2], [x + 0.3, y2 + 0.02], [x + 0.15, y2 - 0.03], [x, y2 + 0.02], [x - 0.15, y2 - 0.03]]), "#9fd0ee");
      for (const [dx, dy] of [[-0.6, -0.2], [-0.95, 0.15], [0.55, 0.1], [-0.4, 0.45]]) fl(K, [[dx, dy - 0.05], [dx + 0.025, dy + 0.01], [dx, dy + 0.035], [dx - 0.025, dy + 0.01]], "#bfe3f7", 0.6);
    },
  },
  winter: {
    name: "Snow day",
    front(K, A) {
      const w = HAT_W(A) * (A.earsUp ? 0.85 : 0.82), y = hatY(A) + 0.04;
      if (!A.earsUp) {
        fl(K, spline([[-w, y], [-w * 0.85, y - 0.2], [0, y - 0.3], [w * 0.85, y - 0.2], [w, y]], false).concat([[w, y]]), "#f3a7b8");
        for (const k of [-0.5, -0.17, 0.17, 0.5]) K.line([[k * w, y - 0.02], [k * w * 0.9, y - 0.2]], { w: 0.6, alpha: 0.6 });
        fl(K, ellipse(0, y - 0.32, 0.09, 0.08, 0, 16), "#fff3f3");
      } else { // earmuffs for long ears
        for (const [ex] of [[-0.3], [0.3]]) fl(K, ellipse(ex, 0.12, 0.09, 0.1, 0, 16), "#f3a7b8");
        K.line(arcPts(0, 0.12, 0.3, 0.22, Math.PI, Math.PI * 2, 14), { w: 2.4, col: "#e98aa0" });
      }
      if (!A.earsUp) fl(K, [[-w * 1.03, y], [w * 1.03, y], [w * 1.03, y + 0.08], [-w * 1.03, y + 0.08]], "#e98aa0");
      // striped scarf with a hanging tail
      const n = A.neck;
      fl(K, spline([[-0.5, n - 0.08], [0, n + 0.02], [0.5, n - 0.08], [0.5, n + 0.04], [0, n + 0.14], [-0.5, n + 0.04]]), "#9fd0ee");
      const tail = FACE(A) || BACK(A);
      if (tail) fl(K, [[0.18, n + 0.06], [0.32, n + 0.05], [0.36, n + 0.42], [0.22, n + 0.43]], "#9fd0ee");
      if (tail) { for (const t of [0.16, 0.28]) K.line([[0.19, n + t], [0.34, n + t]], { w: 2.4, col: "#fff6f0" }); for (const k of [0.22, 0.27, 0.32]) K.line([[k, n + 0.42], [k, n + 0.48]], { w: 0.8 }); }
      for (const [x, y2] of [[-0.8, -0.1], [0.75, -0.25], [-0.6, 0.5], [0.85, 0.6]]) snowflake(K, x, y2, 0.05);
    },
  },
  fairy: {
    name: "Flower fairy",
    back(K, A) {
      for (const s of [-1, 1]) {
        const x0 = s * 0.25, y0 = A.neck + 0.12;
        K.blob(spline([[x0, y0], [x0 + s * 0.55, y0 - 0.45], [x0 + s * 0.75, y0 - 0.2], [x0 + s * 0.4, y0 + 0.05]]), "#d9eef8", { alpha: 0.85 });
        K.line(spline([[x0, y0], [x0 + s * 0.55, y0 - 0.45], [x0 + s * 0.75, y0 - 0.2], [x0 + s * 0.4, y0 + 0.05]]), { closed: true, w: 0.9 });
        K.blob(spline([[x0, y0 + 0.05], [x0 + s * 0.45, y0 + 0.12], [x0 + s * 0.42, y0 + 0.32], [x0 + s * 0.15, y0 + 0.22]]), "#f7d6e6", { alpha: 0.85 });
        K.line(spline([[x0, y0 + 0.05], [x0 + s * 0.45, y0 + 0.12], [x0 + s * 0.42, y0 + 0.32], [x0 + s * 0.15, y0 + 0.22]]), { closed: true, w: 0.9 });
      }
    },
    front(K, A) {
      hatT(K, A, () => { const w = 0.46, y = hatY(A) + 0.03, C = ["#f6b6c8", "#ffe58a", "#cbb8ec", "#a9d7e8", "#f6b6c8", "#ffe58a", "#cbb8ec"];
      for (let i = 0; i < 7; i++) { const t = i / 6, x = -w + t * 2 * w, yy = y - Math.sin(t * Math.PI) * 0.07; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; fl(K, ellipse(x + Math.cos(a) * 0.032, yy + Math.sin(a) * 0.032, 0.03, 0.03, 0, 10), C[i], 0.5); } K.dot(x, yy, 0.018, 0.018, "#f5bb7f"); } });
      for (const [x, y2] of [[0.5, A.neck - 0.1], [-0.55, A.neck + 0.2]]) sparkle(K, x, y2, 0.04);
    },
  },
  detective: {
    name: "Detective",
    garment(K, A) { robe(K, A, "#e7cfa8"); for (const y of [0.28, 0.5]) for (const x of [-0.1, 0.1]) fl(K, ellipse(x, A.neck + y, 0.022, 0.022, 0, 10), "#a77d55", 0.5); },
    front(K, A) {
      hatT(K, A, () => { const w = HAT_W(A) * 0.82, y = hatY(A) + 0.03;
      fl(K, spline([[-w, y + 0.02], [-w * 0.85, y - 0.17], [0, y - 0.24], [w * 0.85, y - 0.17], [w, y + 0.02]], false).concat([[w, y + 0.02]]), "#d8b98c");
      for (const s of [-1, 1]) fl(K, ellipse(s * w * 1.05, y + 0.02, 0.14, 0.045, s * 0.2, 16), "#cfae80", 0.8);
      K.line([[0, y - 0.24], [0, y - 0.28]], { w: 1.4 });
      for (const k of [-0.4, 0.4]) K.line([[k * w, y - 0.02], [k * w * 0.9, y - 0.18]], { w: 0.5, alpha: 0.6 }); });
      if (!FACE(A)) return;
      // magnifying glass
      const x = A.half * 0.7, y2 = A.neck + 0.15;
      K.line([[x + 0.08, y2 + 0.32], [x - 0.02, y2 + 0.1]], { w: 3, col: "#a77d55" });
      fl(K, ellipse(x - 0.06, y2, 0.13, 0.13, 0, 22), "#e7f4fa"); K.line(ellipse(x - 0.06, y2, 0.13, 0.13, 0, 22), { closed: true, w: 2.2, col: "#a77d55" });
      K.line(arcPts(x - 0.09, y2 - 0.03, 0.06, 0.06, Math.PI * 1.1, Math.PI * 1.5, 6), { w: 1.2, col: "#ffffff" });
    },
  },
};
function hatT(K, A, fn) { // long ears: tilt the hat and tuck it between the ears
  if (!A.earsUp) return fn();
  for (const c of [K.ink, K.fill]) { c.save(); c.translate(-0.02, 0.05); c.rotate(-0.24); c.scale(0.72, 0.72); }
  fn(); for (const c of [K.ink, K.fill]) c.restore();
}
function royalCape(K, A) { const P = spline([[-0.4, A.neck], [-A.half - 0.1, A.bot - 0.3], [-A.half - 0.16, A.bot], [0, A.bot + 0.03], [A.half + 0.16, A.bot], [A.half + 0.1, A.bot - 0.3], [0.4, A.neck]]); if (BACK(A)) { const Q = spline([[-0.3, A.neck - 0.12], [-A.half - 0.02, A.bot - 0.3], [-A.half - 0.06, A.bot], [0, A.bot + 0.02], [A.half + 0.06, A.bot], [A.half + 0.02, A.bot - 0.3], [0.3, A.neck - 0.12], [0, A.neck - 0.08]]); K.blob(Q, "#e56f74", { g: K.ink }); K.line(Q, { closed: true }); K.line([[0, A.neck], [0.02, A.bot - 0.05]], { w: 0.7 }); } else flF(K, P, "#e56f74"); }
function wizardCape(K, A) { flF(K, spline([[-0.42, A.neck - 0.02], [-A.half - 0.12, A.bot - 0.25], [-A.half - 0.2, A.bot - 0.02], [0, A.bot + 0.02], [A.half + 0.2, A.bot - 0.02], [A.half + 0.12, A.bot - 0.25], [0.42, A.neck - 0.02]]), "#a796d6"); if (BACK(A)) { const Q = spline([[-0.3, A.neck - 0.12], [-A.half - 0.02, A.bot - 0.3], [-A.half - 0.06, A.bot], [0, A.bot + 0.02], [A.half + 0.06, A.bot], [A.half + 0.02, A.bot - 0.3], [0.3, A.neck - 0.12], [0, A.neck - 0.08]]); K.blob(Q, "#a796d6", { g: K.ink }); K.line(Q, { closed: true }); K.line([[-0.3, A.neck + 0.1], [-0.25, A.bot - 0.1]], { w: 0.7 }); K.line([[0.3, A.neck + 0.1], [0.25, A.bot - 0.1]], { w: 0.7 }); for (const [x, y] of [[-0.2, A.neck + 0.35], [0.15, A.neck + 0.55]]) STAR(K, x, y, 0.04, "#fff2a8"); } }
function wizardCone(K, A) {
  const w = HAT_W(A), y = hatY(A);
  fl(K, spline([[-w * 0.6, y], [-w * 0.3, y - 0.3], [0.02, y - 0.6], [0.2, y - 0.72], [0.12, y - 0.55], [w * 0.35, y - 0.25], [w * 0.6, y]], false).concat([[w * 0.6, y]]), "#9d8bd0");
  for (const [x, yy, r] of [[-0.1, y - 0.2, 0.04], [0.12, y - 0.38, 0.03], [0.17, y - 0.1, 0.028]]) STAR(K, x, yy, r);
  K.blob([[-w * 0.58, y - 0.07], [w * 0.58, y - 0.07], [w * 0.6, y - 0.01], [-w * 0.6, y - 0.01]], "#f6d26b", { g: K.ink });
}
function toquePuff(K, A) { const w = HAT_W(A) * 0.72, y = hatY(A) - 0.16; fl(K, spline([[-w, y], [-w * 1.3, y - 0.18], [-w * 0.7, y - 0.34], [0, y - 0.3], [w * 0.7, y - 0.36], [w * 1.3, y - 0.18], [w, y]]), "#ffffff"); }
function rainCrown(K, A) { const w = HAT_W(A) * 0.6, y = hatY(A) + 0.04; fl(K, spline([[-w, y], [-w * 0.8, y - 0.22], [0, y - 0.28], [w * 0.8, y - 0.22], [w, y]], false).concat([[w, y]]), "#f8cf5a"); }
function sparkle(K, x, y, r) { fl(K, spline(starPts(x, y, r, 4, 0.3), true, 2), "#fff3c2", 0.6); }
function snowflake(K, x, y, r) { for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3; K.line([[x - Math.cos(a) * r, y - Math.sin(a) * r], [x + Math.cos(a) * r, y + Math.sin(a) * r]], { w: 0.8, col: "#9fc6dc" }); } }

const LINES = new Map();
function lines(img) { // the dark pencil strokes of a sprite, on their own layer
  if (LINES.has(img)) return LINES.get(img);
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d"); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const l = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]; p[i + 3] = Math.round(p[i + 3] * Math.max(0, Math.min(1, (205 - l) / 70))); }
  g.putImageData(d, 0, 0); LINES.set(img, c); return c;
}
export function trim(c) { // crop to the drawn pixels
  const g = c.getContext("2d"), d = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const o = document.createElement("canvas"); o.width = x1 - x0 + 8; o.height = y1 - y0 + 8; o.getContext("2d").drawImage(c, -x0 + 4, -y0 + 4); return o;
}
// ---------- compose a costume onto one of the artist's sprites ----------
export function dress(img, baseKey, costumeKey, seedV = 5) {
  const A = typeof baseKey === "string" ? BASES[baseKey] : px(baseKey), C = COSTUMES[costumeKey] || {}, u = A.hw;
  const padX = Math.round(u * 1.0), padT = Math.round(u * 0.95), padB = Math.round(u * 0.12);
  const W = img.width + padX * 2, H = img.height + padT + padB, ox = padX + A.cx, oy = padT + A.top;
  const out = document.createElement("canvas"); out.width = W; out.height = H; const g = out.getContext("2d");
  const layer = (fn) => { setSeed(seedV); const K = kit(u, ox, oy, W, H); fn(K, A); return K.finish(); };
  if (C.back) g.drawImage(layer(C.back), 0, 0);
  g.drawImage(img, padX, padT);
  if (C.garment) {
    const gar = layer(C.garment), gg = gar.getContext("2d");
    gg.globalCompositeOperation = "destination-in"; gg.drawImage(img, padX, padT);
    if (A.carrot) { gg.globalCompositeOperation = "destination-out"; gg.fillRect(0, padT + 170, W, H); } // keep the carrot orange
    g.save(); g.globalAlpha = 0.92; g.drawImage(gar, 0, 0); g.restore();
    g.drawImage(lines(img), padX, padT);
  }
  if (C.front) g.drawImage(layer(C.front), 0, 0);
  out.anchor = { x: ox, y: padT + img.height }; // bottom centre-ish of the character
  out.footX = padX + img.width / 2;
  return out;
}
