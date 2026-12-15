// Wheek style lab, round 7b: "Pastel sketch", drawn in 2D by hand-built paths.
// Loaf-shaped guineas seen from the front, crayon fills, soft patches, light pencil line.
// No 3D: each pose is its own drawing, like a sticker sheet.

// ---------- small helpers ----------
let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const TAU = Math.PI * 2;
const mirror = (pts) => pts.concat(pts.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
function spline(P, closed = true, n = 10) { // Catmull-Rom through points
  const out = [], L = P.length, m = closed ? L : L - 1;
  for (let i = 0; i < m; i++) {
    const p0 = P[closed ? (i - 1 + L) % L : Math.max(i - 1, 0)], p1 = P[i], p2 = P[(i + 1) % L], p3 = P[closed ? (i + 2) % L : Math.min(i + 2, L - 1)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  if (!closed) out.push(P[L - 1]);
  return out;
}
const ellipse = (cx, cy, rx, ry, rot = 0, n = 28) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]; });
const arcPts = (cx, cy, rx, ry, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const xf = (pts, dx = 0, dy = 0, sx = 1, sy = 1, rot = 0) => pts.map(([x, y]) => { x *= sx; y *= sy; return [dx + x * Math.cos(rot) - y * Math.sin(rot), dy + x * Math.sin(rot) + y * Math.cos(rot)]; });
function wobble(pts, amp, freq = 1, closed = true) { // low-frequency hand wobble along the normal
  const ph = rnd() * 10, ph2 = rnd() * 10, n = pts.length;
  return pts.map((p, i) => {
    const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const t = i / n, d = amp * (Math.sin(t * 7 * freq + ph) * 0.6 + Math.sin(t * 19 * freq + ph2) * 0.4);
    return closed || (i > 0 && i < n - 1) ? [p[0] + nx * d, p[1] + ny * d] : p;
  });
}
function path(g, pts, closed = true) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); if (closed) g.closePath(); }

// ---------- paper grain (crayon / pencil tooth) ----------
let GRAIN = null;
function grain() {
  if (GRAIN) return GRAIN;
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"), im = g.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { const v = Math.random(); im.data[i * 4 + 3] = v > 0.55 ? (v - 0.55) * 380 : 0; }
  g.putImageData(im, 0, 0);
  // streaks, like a crayon dragged over paper tooth
  g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 1;
  for (let i = 0; i < 260; i++) { const x = Math.random() * 256, y = Math.random() * 256, l = 3 + Math.random() * 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * 0.8, y - l * 0.6); g.stroke(); }
  GRAIN = c; return c;
}
function rough(g, amount) { // erase speckles from whatever is on this layer
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-out"; g.globalAlpha = amount;
  g.fillStyle = g.createPattern(grain(), "repeat"); g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
}

// ---------- drawing kit bound to one character canvas ----------
// Coordinates are in "body units": the body is about 1 wide, origin at the bottom centre, y grows downwards.
function kit(S, ox, oy, W0, H0) {
  const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); g.setTransform(S, 0, 0, S, ox, oy); g.lineCap = "round"; g.lineJoin = "round"; return g; };
  const W = W0 || Math.ceil(S * 1.9), H = H0 || Math.ceil(S * 2.05);
  const fill = mk(), ink = mk(), px = 1 / S;
  const K = {
    S, px, fill, ink, W, H,
    LINE: "#b07c66", DARK: "#563a33",
    // crayon fill: a few slightly shifted passes give a soft, uneven edge that stops just short of the line
    blob(pts, col, { soft = 1, alpha = 1, g = fill } = {}) {
      g.save(); g.fillStyle = col;
      const passes = soft > 1 ? 4 : 1;
      for (let i = 0; i < passes; i++) { g.globalAlpha = alpha * (passes > 1 ? 0.38 : 1); path(g, wobble(pts, (soft > 1 ? 0.018 : 0.004) * soft, 2.5)); g.fill(); }
      g.restore();
    },
    // pencil line with tapered ends, two passes and a little overshoot
    line(pts, { w = 1, col = K.LINE, closed = false, smooth = true, alpha = 0.95, g = ink, taper = true } = {}) {
      let P = smooth ? spline(closed ? pts : pts, closed, 8) : pts.slice();
      if (closed) P.push(P[0], P[1]);
      P = wobble(P, 0.004, 1.3, closed);
      const base = 2.1 * w * px;
      g.save(); g.strokeStyle = col;
      for (let pass = 0; pass < 2; pass++) {
        const off = pass ? [(rnd() - 0.5) * 0.7 * px, (rnd() - 0.5) * 0.7 * px] : [0, 0];
        g.globalAlpha = pass ? alpha * 0.45 : alpha;
        for (let i = 0; i < P.length - 1; i++) {
          const t = i / (P.length - 1), k = taper && !closed ? Math.min(1, 0.45 + Math.sin(Math.PI * t) * 1.2) : 1;
          g.lineWidth = base * k * (pass ? 0.7 : 1);
          g.beginPath(); g.moveTo(P[i][0] + off[0], P[i][1] + off[1]); g.lineTo(P[i + 1][0] + off[0], P[i + 1][1] + off[1]); g.stroke();
        }
      }
      g.restore();
    },
    dot(x, y, rx, ry, col, rot = 0, g = ink) { g.save(); g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); g.restore(); },
    clip(pts, fn) { fill.save(); path(fill, pts); fill.clip(); fn(); fill.restore(); },
    finish() { // compose layers with grain into one canvas
      rough(fill, 0.4); rough(ink, 0.35);
      const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
      g.drawImage(fill.canvas, 0, 0); g.drawImage(ink.canvas, 0, 0); return c;
    },
  };
  return K;
}

// ---------- colours (sampled from the reference sheets) ----------
export const PAL = {
  white: "#fffdf8", cream: "#fdf3df", butter: "#f8db93", ginger: "#f5bb7f", peach: "#f8cfa8", caramel: "#e6a56c",
  grey: "#cfc6c4", slate: "#a99f9f", choc: "#b88a72", lilac: "#d9cde8", pink: "#f7c5c5", blush: "#f6a9a9",
  toe: "#fbe3dc", earPink: "#f2c3b4", line: "#b07c66",
};
// coats: base colour, ear colour, patches (ellipses in body units, clipped to the body), blaze
export const COATS = {
  ginger: { base: PAL.white, ear: PAL.caramel, patches: [[-0.28, -0.74, 0.34, 0.24], [0.3, -0.72, 0.32, 0.24], [0.44, -0.22, 0.2, 0.24]], blaze: PAL.white, name: "Biscuit" },
  butter: { base: PAL.butter, ear: PAL.caramel, patches: [], blaze: PAL.white, name: "Butter" },
  tri: { base: PAL.white, ear: PAL.choc, patches: [[-0.32, -0.7, 0.3, 0.26, PAL.slate], [0.34, -0.72, 0.26, 0.22, PAL.ginger], [-0.44, -0.18, 0.2, 0.22, PAL.ginger]], blaze: PAL.white, name: "Patches" },
  peach: { base: PAL.peach, ear: PAL.caramel, patches: [], blaze: PAL.white, belly: PAL.white, name: "Peach" },
  dutch: { base: PAL.white, ear: PAL.slate, patches: [[-0.3, -0.7, 0.3, 0.28, PAL.grey], [0.3, -0.7, 0.3, 0.28, PAL.grey]], blaze: PAL.white, name: "Mochi" },
  cocoa: { base: PAL.choc, ear: "#9a6e5a", patches: [], blaze: PAL.white, name: "Cocoa" },
  lilac: { base: PAL.white, ear: "#b9a9cf", patches: [[0, -0.7, 0.55, 0.16, PAL.lilac], [0.3, -0.2, 0.25, 0.2, PAL.lilac]], name: "Lilac" },
};

// ---------- the guinea ----------
// view: "front" | "q" (three-quarter) | "side" | "loaf" (lying) | "back"
// shape: w (width), h (height) tweak the loaf; expr: face; opt.hold etc. handled by props
function bodyPts(view, sh) {
  const h = sh.h || 1, w = sh.w || 1;
  if (view === "side" || view === "loaf") {
    const fl = view === "loaf" ? 0.78 : 1;
    const P = [[-0.44, 0], [-0.58, -0.07], [-0.63, -0.26], [-0.56, -0.48], [-0.38, -0.64], [-0.1, -0.72], [0.16, -0.74], [0.38, -0.66], [0.52, -0.5], [0.58, -0.33], [0.55, -0.16], [0.47, -0.04], [0.36, 0]];
    return xf(P, 0, 0, w, h * fl);
  }
  const half = [[0, -0.9], [0.16, -0.885], [0.29, -0.83], [0.385, -0.73], [0.44, -0.6], [0.48, -0.44], [0.5, -0.27], [0.5, -0.13], [0.47, -0.04], [0.39, 0], [0, 0]];
  let P = mirror(half);
  if (view === "q") P = P.map(([x, y]) => [x * (x > 0 ? 1.04 : 0.96) + 0.02, y]);
  return xf(P, 0, 0, w, h);
}

export function guinea(S, coatKey, view = "front", expr = "neutral", o = {}) {
  seed = o.seed || 7;
  const sh = o.shape || {}, coat = typeof coatKey === "string" ? COATS[coatKey] : coatKey;
  const K = kit(S, S * 0.95, S * 1.72);
  const B = bodyPts(view, sh), side = view === "side" || view === "loaf";
  const w = sh.w || 1, h = (sh.h || 1) * (view === "loaf" ? 0.78 : 1), fx = view === "q" ? 0.11 * w : 0; // face shift
  // feet first (they peek out under the body)
  const feet = side ? [[0.32 * w, 0], [-0.36 * w, 0]] : [[-0.18 * w, 0], [0.18 * w, 0]];
  if (view !== "loaf" && !o.noFeet) for (const [x] of feet) {
    const F = [[x - 0.075, -0.02], [x - 0.08, 0.015], [x - 0.03, 0.035], [x + 0.03, 0.035], [x + 0.08, 0.015], [x + 0.075, -0.02]];
    K.blob(F, PAL.toe);
    K.line(F.slice(0, 6), { w: 0.9 });
    for (const t of [-0.025, 0.025]) K.line([[x + t, 0.035], [x + t, 0.018]], { w: 0.6, smooth: false });
  }
  // body
  K.blob(B, coat.base);
  K.clip(B, () => {
    if (coat.belly && !side) K.blob(ellipse(0, -0.12 * h, 0.3 * w, 0.2 * h), coat.belly, { soft: 2 });
    for (const p of coat.patches || []) {
      let [px, py, rx, ry, col] = p; if (side) { px = px * 1.1 - 0.05; }
      if (view === "q") px += 0.06;
      K.blob(ellipse(px * w, py * h, rx * w, ry * h, 0, 26), col || coat.ear, { soft: 3 });
    }
    if (coat.blaze && !side && view !== "back") K.blob(spline([[fx, -0.78 * h], [fx + 0.06, -0.58 * h], [fx + 0.12, -0.4 * h], [fx, -0.32 * h], [fx - 0.12, -0.4 * h], [fx - 0.06, -0.58 * h]]), coat.blaze, { soft: 2 });
    if (coat.blaze && side) K.blob(ellipse(0.5 * w, -0.34 * h, 0.1, 0.13), coat.blaze, { soft: 2 });
    // warm shade along the bottom, like the soft pink on the reference loafs
    K.blob([[-0.8, -0.07], [0.8, -0.07], [0.8, 0.05], [-0.8, 0.05]], "#f3b8a8", { soft: 3, alpha: 0.35 });
  });
  // outline: drawn in two strokes so it has a natural break at the top, like a pencil sketch
  const n = B.length, cut = side ? 5 : Math.floor(n / 2);
  const ring = spline(B, true, 8);
  const m = Math.floor((cut / n) * ring.length);
  K.line(ring.slice(0, m + 2), { smooth: false, w: 1.05 });
  K.line(ring.slice(m - 1).concat([ring[0], ring[1]]), { smooth: false, w: 1.05 });
  // inner lines: cheek/arm curves and little hips
  if (!side && view !== "back") {
    for (const s of [-1, 1]) {
      const sx = s * (view === "q" && s < 0 ? 0.92 : 1);
      K.line([[sx * 0.45 * w + fx * 0.4, -0.5 * h], [sx * 0.4 * w + fx * 0.4, -0.42 * h], [sx * 0.385 * w + fx * 0.4, -0.34 * h]], { w: 0.85 });
      K.line([[sx * 0.26 * w + fx * 0.5, -0.17 * h], [sx * 0.22 * w + fx * 0.5, -0.09 * h], [sx * 0.24 * w + fx * 0.5, -0.04 * h]], { w: 0.75 });
    }
  } else if (side) {
    K.line([[0.2 * w, -0.6 * h], [0.14 * w, -0.44 * h], [0.17 * w, -0.24 * h], [0.24 * w, -0.08 * h]], { w: 0.85 });
    if (view !== "loaf") K.line([[-0.36 * w, -0.2 * h], [-0.3 * w, -0.08 * h], [-0.33 * w, -0.02 * h]], { w: 0.75 });
  }
  // ears: little drooping flaps
  const ears = side ? [[0.06 * w, -0.71 * h, 0.075, 0.056, 0.7]]
    : view === "back" ? [[-0.36 * w, -0.73 * h, 0.075, 0.056, -0.95], [0.36 * w, -0.73 * h, 0.075, 0.056, 0.95]]
    : [[-0.36 * w + fx * 0.3, -0.73 * h, 0.075, 0.056, -0.95], [0.37 * w + fx * 0.6, -0.73 * h, 0.075, 0.056, 0.95]];
  for (const [x, y, rx, ry, r] of ears) {
    const E = ellipse(x + Math.cos(r) * Math.sign(r) * 0.03, y + 0.01, rx, ry, r, 22);
    K.blob(E, coat.ear);
    K.line(E, { closed: true, w: 0.95 });
    K.line(xf(arcPts(0, 0, rx * 0.55, ry * 0.45, Math.PI * 0.15, Math.PI * 0.85, 8), x + 0.004, y + 0.012, 1, 1, r), { w: 0.6 });
  }
  if (view !== "back") face(K, side ? { x: 0.38 * w, y: -0.5 * h, side: 1, w: w * 0.85 } : { x: fx, y: -0.53 * h, q: view === "q", w }, view === "loaf" && expr === "neutral" ? "sleep" : expr, o);
  if (o.whisk) for (const s of [-1, 1]) for (const k of [0, 1]) K.line([[fx + s * 0.08, -0.36 * h + k * 0.03], [fx + s * 0.22, -0.39 * h + k * 0.05]], { w: 0.5, alpha: 0.6 });
  if (o.prop) PROPS[o.prop](K, { w, h, fx, view, side });
  return K.finish();
}

// ---------- faces ----------
function face(K, f, expr, o = {}) {
  const { DARK } = K, ex = f.side ? 0 : 0.155 * f.w, ey = f.y, cx = f.x;
  const eyes = f.side ? [[cx, ey, 1]] : [[cx - ex * (f.q ? 0.86 : 1), ey, f.q ? 0.9 : 1], [cx + ex * (f.q ? 1.02 : 1), ey, 1]];
  const eye = (x, y, s, kind) => {
    const rx = 0.027 * s, ry = 0.04 * s;
    if (kind === "dot") { K.dot(x, y, rx, ry, DARK); K.dot(x - rx * 0.25, y - ry * 0.45, rx * 0.36, rx * 0.36, "#fff"); }
    else if (kind === "happy") K.line(arcPts(x, y + 0.012, 0.03, 0.025, Math.PI * 1.1, Math.PI * 1.9, 8), { col: DARK, w: 1.1 });
    else if (kind === "closed") K.line(arcPts(x, y - 0.012, 0.03, 0.02, Math.PI * 0.1, Math.PI * 0.9, 8), { col: DARK, w: 1.1 });
    else if (kind === "line") K.line([[x - 0.03, y], [x + 0.03, y]], { col: DARK, w: 1.1 });
    else if (kind === "big") { K.dot(x, y, rx * 1.5, ry * 1.4, "#fff"); K.line(ellipse(x, y, rx * 1.5, ry * 1.4, 0, 16), { closed: true, col: DARK, w: 0.8 }); K.dot(x, y + 0.004, rx * 0.9, ry * 0.85, DARK); K.dot(x - 0.008, y - 0.012, 0.01, 0.01, "#fff"); }
    else if (kind === "star") { const p = []; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 - Math.PI / 2, r = i % 2 ? 0.012 : 0.042; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } K.blob(p, DARK, { g: K.ink }); }
    else if (kind === "gt") K.line([[x - 0.028 * kindSide(x, cx), y - 0.025], [x + 0.02 * kindSide(x, cx), y], [x - 0.028 * kindSide(x, cx), y + 0.025]], { col: DARK, w: 1.1, smooth: false });
    else if (kind === "heart") { const p = []; for (let i = 0; i < 24; i++) { const t = (i / 24) * TAU; p.push([x + 0.0028 * 16 * Math.sin(t) ** 3, y - 0.0028 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); } K.blob(p, "#e8737b", { g: K.ink }); }
  };
  const kindSide = (x, c) => (x < c ? 1 : -1);
  const kinds = { neutral: ["dot", "dot"], happy: ["happy", "happy"], sleep: ["closed", "closed"], wink: ["dot", "happy"], wow: ["big", "big"], sparkle: ["star", "star"], squint: ["gt", "gt"], love: ["heart", "heart"], meh: ["line", "line"], tongue: ["dot", "dot"], cry: ["closed", "closed"], munch: ["happy", "happy"] }[expr] || ["dot", "dot"];
  eyes.forEach(([x, y, s], i) => eye(x, y, s, kinds[f.side ? 0 : i]));
  // blush: small and pale, sat just outside and under the eyes
  const bl = o.blush ?? 0.55;
  if (bl) for (const [x, y, s] of eyes) K.dot(x + (f.side ? -0.06 : (x < cx ? -0.04 : 0.04)), y + 0.06, 0.045 * s, 0.024, `rgba(246,160,160,${bl})`, 0, K.fill);
  // mouth: short nose line splitting into a little 人
  const my = ey + 0.085, mx = f.side ? cx + 0.17 * f.w : cx + (f.q ? 0.012 : 0);
  if (f.side) {
    K.line([[mx - 0.005, my - 0.035], [mx - 0.02, my - 0.012], [mx - 0.045, my - 0.004]], { col: K.LINE, w: 0.8 });
  } else {
    K.line([[mx, my - 0.03], [mx, my - 0.006]], { col: K.LINE, w: 0.8, smooth: false });
    if (expr === "munch" || expr === "wow" || expr === "cry") { K.dot(mx, my + 0.012, 0.022, 0.018, "#e7837f"); K.line(ellipse(mx, my + 0.012, 0.022, 0.018, 0, 12), { closed: true, w: 0.7 }); }
    else K.line([[mx - 0.03, my + 0.012], [mx - 0.012, my + 0.006], [mx, my - 0.006], [mx + 0.012, my + 0.006], [mx + 0.03, my + 0.012]], { col: K.LINE, w: 0.8 });
    if (expr === "tongue") { K.dot(mx, my + 0.022, 0.012, 0.016, "#ee8f95"); }
  }
  if (expr === "cry") for (const [x, y] of eyes) K.blob([[x - 0.006, y + 0.02], [x + 0.006, y + 0.02], [x + 0.014, y + 0.1], [x, y + 0.115], [x - 0.012, y + 0.1]], "#a9d6ee", { g: K.ink, alpha: 0.85 });
  if (expr === "love") K.line([[cx + 0.3, ey - 0.3], [cx + 0.34, ey - 0.36]], { w: 0.7 });
}

// ---------- the host bunny (same build as the guinea, tall ears) ----------
export function bunny(S, role = "host", view = "front", expr = "neutral", o = {}) {
  seed = o.seed || 11;
  const R = ROLES[role] || ROLES.host;
  const K = kit(S, S * 0.95, S * 1.86);
  const q = view === "q", fx = q ? 0.1 : 0;
  const half = [[0, -0.9], [0.16, -0.885], [0.29, -0.83], [0.37, -0.73], [0.42, -0.6], [0.45, -0.44], [0.47, -0.27], [0.47, -0.13], [0.44, -0.04], [0.37, 0], [0, 0]];
  let B = mirror(half); if (q) B = B.map(([x, y]) => [x * (x > 0 ? 1.04 : 0.96) + 0.02, y]);
  const col = R.fur || PAL.cream;
  // ears behind the head
  const ears = [[-0.13 + fx * 0.5, -0.86, -0.12], [0.13 + fx * 1.2, -0.86, R.flop ? 0.9 : 0.14]];
  for (const [x, y, r] of ears) {
    const E = xf(spline([[0, 0.02], [-0.085, -0.12], [-0.08, -0.32], [-0.035, -0.44], [0.035, -0.44], [0.08, -0.32], [0.085, -0.12]]), x, y, 1, 1, r);
    K.blob(E, col); K.blob(xf(ellipse(0, -0.24, 0.035, 0.15), x, y, 1, 1, r), PAL.earPink, { soft: 2 });
    K.line(E.slice(2, E.length - 4), { w: 1, smooth: false });
  }
  for (const s of [-1, 1]) { const x = s * 0.18; const F = [[x - 0.075, -0.02], [x - 0.08, 0.015], [x - 0.03, 0.035], [x + 0.03, 0.035], [x + 0.08, 0.015], [x + 0.075, -0.02]]; K.blob(F, PAL.toe); K.line(F, { w: 0.9 }); }
  K.blob(B, col);
  K.clip(B, () => {
    if (R.outfit) R.outfit(K, B);
    K.blob([[-0.8, -0.07], [0.8, -0.07], [0.8, 0.05], [-0.8, 0.05]], "#f3b8a8", { soft: 3, alpha: 0.3 });
  });
  const ring = spline(B, true, 8), m = Math.floor(ring.length / 2);
  K.line(ring.slice(0, m + 2), { smooth: false, w: 1.05 });
  K.line(ring.slice(m - 1).concat([ring[0], ring[1]]), { smooth: false, w: 1.05 });
  for (const s of [-1, 1]) {
    K.line([[s * 0.41 + fx * 0.4, -0.5], [s * 0.36 + fx * 0.4, -0.42], [s * 0.345 + fx * 0.4, -0.34]], { w: 0.85 });
    if (!R.hands) K.line([[s * 0.24 + fx * 0.5, -0.17], [s * 0.2 + fx * 0.5, -0.09], [s * 0.22 + fx * 0.5, -0.04]], { w: 0.75 });
  }
  face(K, { x: fx, y: -0.55, q, w: 0.95 }, expr, o);
  if (R.wear) { for (const c of [K.ink, K.fill]) { c.save(); c.translate(0, -0.06); } R.wear(K, { fx, q }); for (const c of [K.ink, K.fill]) c.restore(); }
  return K.finish();
}

// ---------- outfits and props, all in the same line ----------
const fl = (K, pts, col, { w = 0.95, soft = 1, closed = true } = {}) => { K.blob(pts, col, { soft }); K.line(pts, { closed, w }); };
const flInk = (K, pts, col, w = 0.95) => { K.blob(pts, col, { g: K.ink }); K.line(pts, { closed: true, w }); };
const apron = (col) => (K) => { K.blob([[-0.5, -0.36], [0.5, -0.36], [0.6, 0.1], [-0.6, 0.1]], col); K.line([[-0.36, -0.36], [0.36, -0.36]], { w: 0.8 }); K.line([[-0.13, -0.22], [-0.13, -0.12], [0.13, -0.12], [0.13, -0.22]], { w: 0.7 }); };
const hat = {
  straw: (K, { fx }) => { flInk(K, ellipse(fx, -0.8, 0.36, 0.07, 0, 30), "#f6d99a"); flInk(K, spline([[fx - 0.2, -0.82], [fx - 0.17, -0.98], [fx, -1.02], [fx + 0.17, -0.98], [fx + 0.2, -0.82]], false).concat([[fx + 0.2, -0.82]]), "#f6d99a"); K.blob([[fx - 0.2, -0.86], [fx + 0.2, -0.86], [fx + 0.2, -0.82], [fx - 0.2, -0.82]], "#ee9a8c", { g: K.ink }); },
  beret: (K, { fx }) => { flInk(K, ellipse(fx + 0.03, -0.86, 0.24, 0.09, -0.12, 24), "#ef8f86"); K.line([[fx + 0.02, -0.95], [fx + 0.03, -1.0]], { w: 1.2 }); },
  cap: (K, { fx }) => { flInk(K, spline([[fx - 0.25, -0.78], [fx - 0.22, -0.92], [fx, -0.98], [fx + 0.22, -0.92], [fx + 0.25, -0.78]], false).concat([[fx + 0.25, -0.78]]), "#9cc3ea"); flInk(K, ellipse(fx + 0.3, -0.79, 0.15, 0.035, 0.05, 16), "#86b0dc"); },
  top: (K, { fx }) => { flInk(K, ellipse(fx, -0.82, 0.26, 0.05, 0, 24), "#6c6380"); flInk(K, [[fx - 0.16, -0.83], [fx - 0.16, -1.1], [fx + 0.16, -1.1], [fx + 0.16, -0.83]], "#6c6380"); K.blob([[fx - 0.16, -0.9], [fx + 0.16, -0.9], [fx + 0.16, -0.86], [fx - 0.16, -0.86]], "#ef8f86", { g: K.ink }); },
  wizard: (K, { fx }) => { flInk(K, ellipse(fx, -0.8, 0.3, 0.06, 0, 26), "#9d8bd0"); flInk(K, spline([[fx - 0.2, -0.82], [fx - 0.05, -1.05], [fx + 0.12, -1.25], [fx + 0.1, -1.05], [fx + 0.2, -0.82]], false).concat([[fx + 0.2, -0.82]]), "#9d8bd0"); for (const [a, b] of [[-0.06, -0.92], [0.08, -1.0]]) K.dot(fx + a, b, 0.016, 0.016, "#ffe58a"); },
  chef: (K, { fx }) => { flInk(K, spline([[fx - 0.16, -0.8], [fx - 0.24, -0.98], [fx - 0.1, -1.08], [fx, -1.04], [fx + 0.1, -1.08], [fx + 0.24, -0.98], [fx + 0.16, -0.8]]), "#ffffff"); },
  flower: (K, { fx }) => { for (let i = 0; i < 5; i++) { const x = fx - 0.24 + i * 0.12, y = -0.79 - Math.sin((i / 4) * Math.PI) * 0.04; flInk(K, ellipse(x, y, 0.045, 0.045, 0, 12), ["#f6b6c8", "#ffe58a", "#cbb8ec", "#a9d7e8", "#f6b6c8"][i], 0.7); K.dot(x, y, 0.012, 0.012, "#f5bb7f"); } },
};
const eyewear = {
  shades: (K, { fx }) => { for (const s of [-1, 1]) K.blob(spline([[fx + s * 0.1, -0.53], [fx + s * 0.27, -0.53], [fx + s * 0.25, -0.46], [fx + s * 0.12, -0.46]]), "#4b3b3a", { g: K.ink }); K.line([[fx - 0.1, -0.52], [fx + 0.1, -0.52]], { w: 1, col: "#4b3b3a" }); },
  specs: (K, { fx }) => { for (const s of [-1, 1]) K.line(ellipse(fx + s * 0.185, -0.5, 0.075, 0.06, 0, 18), { closed: true, w: 1.3, col: "#ef8a80" }); K.line([[fx - 0.11, -0.51], [fx + 0.11, -0.51]], { w: 1.2, col: "#ef8a80" }); },
};
export const ROLES = {
  host: { job: "Host", wear: (K, f) => { bowtie(K, f, "#ef8f86"); } },
  shop: { job: "Shopkeeper", outfit: apron("#a8d8b9"), wear: (K, f) => hat.straw(K, f) },
  buyer: { job: "Buyer", wear: (K, f) => { tote(K, 0.36 + f.fx, -0.12); } },
  boutique: { job: "Designer", wear: (K, f) => { hat.beret(K, f); scarf(K, f, "#f6b6c8"); } },
  vet: { job: "Vet", outfit: apron("#bfe0ee"), wear: (K, f) => { flInk(K, ellipse(f.fx, -0.8, 0.06, 0.06, 0, 14), "#e8eef2"); K.line([[f.fx - 0.06, -0.8], [f.fx - 0.25, -0.74]], { w: 0.8 }); } },
  baker: { job: "Baker", outfit: apron("#fff6ee"), wear: (K, f) => hat.chef(K, f) },
  fair: { job: "Ringmaster", wear: (K, f) => { hat.top(K, f); bowtie(K, f, "#ef8f86"); } },
  post: { job: "Postie", wear: (K, f) => { hat.cap(K, f); bag(K, f); } },
  farm: { job: "Farmer", outfit: (K) => { K.blob([[-0.6, -0.22], [0.6, -0.22], [0.6, 0.1], [-0.6, 0.1]], "#9fbfe6"); for (const s of [-1, 1]) K.line([[s * 0.22, -0.22], [s * 0.2, -0.38]], { w: 1 }); }, wear: (K, f) => hat.straw(K, f) },
  lucky: { job: "Dealer", wear: (K, f) => { eyewear.shades(K, f); bowtie(K, f, "#6c6380"); } },
  merchant: { job: "Merchant", outfit: (K) => K.blob([[-0.6, -0.4], [0.6, -0.4], [0.6, 0.1], [-0.6, 0.1]], "#cbb8ec"), wear: (K, f) => hat.wizard(K, f) },
  garden: { job: "Gardener", wear: (K, f) => { hat.flower(K, f); } },
};
function bowtie(K, { fx }, col) { const y = -0.33; for (const s of [-1, 1]) flInk(K, [[fx, y], [fx + s * 0.09, y - 0.04], [fx + s * 0.09, y + 0.04]], col, 0.8); flInk(K, ellipse(fx, y, 0.022, 0.022, 0, 10), col, 0.8); }
function scarf(K, { fx }, col) { flInk(K, spline([[fx - 0.36, -0.36], [fx, -0.3], [fx + 0.36, -0.36], [fx + 0.36, -0.29], [fx, -0.24], [fx - 0.36, -0.29]]), col, 0.85); flInk(K, [[fx + 0.18, -0.29], [fx + 0.26, -0.1], [fx + 0.16, -0.1], [fx + 0.12, -0.27]], col, 0.85); }
function tote(K, x, y) { K.line(arcPts(x, y - 0.02, 0.07, 0.09, Math.PI, TAU, 10), { w: 1 }); flInk(K, [[x - 0.12, y], [x + 0.12, y], [x + 0.1, y + 0.2], [x - 0.1, y + 0.2]], "#f8e3b0", 0.9); ITEM.carrot(K, x + 0.02, y + 0.07, 0.07, -0.5, true); }
function bag(K, { fx }) { K.line([[fx - 0.34, -0.62], [fx + 0.34, -0.12]], { w: 1.6, col: "#c08a5e" }); flInk(K, [[fx + 0.22, -0.18], [fx + 0.46, -0.18], [fx + 0.44, 0], [fx + 0.24, 0]], "#e6b88a", 0.9); K.line([[fx + 0.22, -0.18], [fx + 0.34, -0.1], [fx + 0.46, -0.18]], { w: 0.7, smooth: false }); }

// props for guineas
const PROPS = {
  bow: (K, { w, h, fx }) => { const x = -0.28 * w + fx, y = -0.84 * h; for (const s of [-1, 1]) flInk(K, xf([[0, 0], [s * 0.1, -0.05], [s * 0.1, 0.05]], x, y, 1, 1, -0.3), "#f6aebd", 0.8); flInk(K, ellipse(x, y, 0.025, 0.025, 0, 10), "#f6aebd", 0.8); },
  specs: (K, { w, h, fx }) => { for (const s of [-1, 1]) K.line(ellipse(fx + s * 0.155 * w, -0.53 * h, 0.075, 0.06, 0, 18), { closed: true, w: 1.4, col: "#ef8a80" }); K.line([[fx - 0.08, -0.54 * h], [fx + 0.08, -0.54 * h]], { w: 1.3, col: "#ef8a80" }); for (const s of [-1, 1]) K.line([[fx + s * 0.23 * w, -0.55 * h], [fx + s * 0.42 * w, -0.6 * h]], { w: 1.2, col: "#ef8a80" }); },
  berry: (K, { w, h, fx }) => { ITEM.strawberry(K, fx + 0.02, -0.92 * h, 0.13, true); },
  leaf: (K, { w, h, fx }) => { K.line([[fx + 0.1, -0.78 * h], [fx + 0.12, -1.0 * h]], { w: 1.1 }); flInk(K, xf(spline([[0, 0], [0.12, -0.08], [0.28, -0.02], [0.12, 0.05]]), fx + 0.12, -1.0 * h, 1, 1, -0.3), "#a9d88a"); },
  crown: (K, { w, h, fx }) => { hat.flower(K, { fx }); },
  carrot: (K, { w, h, fx }) => { ITEM.carrot(K, fx + 0.02, -0.14 * h, 0.2, 0.1, true); for (const s of [-1, 1]) flInk(K, ellipse(fx + s * 0.12, -0.15 * h, 0.06, 0.045, 0, 12), PAL.toe, 0.8); },
  sweater: (K, { w, h, fx }) => { },
};

// ---------- items (2D, same pencil) ----------
function itemKit(g, S, x, y) { // draw an item directly onto a board at x,y (pixel), size S
  const K = kit(S, S * 0.95, S * 1.1);
  return { K, done: () => { const c = K.finish(); g.drawImage(c, x - S * 0.95, y - S * 1.1); } };
}
const hue = (col, k) => { const n = parseInt(col.slice(1), 16); const r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255; const f = (v) => Math.round(v * k).toString(16).padStart(2, "0"); return "#" + f(r) + f(gg) + f(b); };
export const ITEM = {
  // inline=true means draw into an existing kit (props); else K is a kit
  carrot(K, x, y, s, rot = 0, onInk = false) {
    const g = onInk ? { g: K.ink } : {};
    const body = xf(spline([[-0.5, -0.12], [-0.2, -0.16], [0.4, -0.05], [0.55, 0], [0.4, 0.05], [-0.2, 0.16], [-0.5, 0.12]]), x, y, s, s, rot);
    for (const k of [-1, 0, 1]) { const L = xf(ellipse(-0.62, k * 0.1, 0.16, 0.06, k * 0.5), x, y, s, s, rot); K.blob(L, "#9fd07f", g); K.line(L, { closed: true, w: 0.7, col: "#79a865" }); }
    K.blob(body, "#f5a15f", g); K.line(body, { closed: true, w: 0.9, col: "#d47a3c" });
    for (const t of [-0.1, 0.15]) K.line(xf([[t, -0.1], [t + 0.03, -0.03]], x, y, s, s, rot), { w: 0.6, col: "#d47a3c" });
  },
  strawberry(K, x, y, s, onInk = false) {
    const g = onInk ? { g: K.ink } : {};
    const B = xf(spline([[0, -0.32], [0.3, -0.3], [0.36, -0.05], [0.18, 0.28], [0, 0.38], [-0.18, 0.28], [-0.36, -0.05], [-0.3, -0.3]]), x, y, s, s);
    K.blob(B, "#f2797a", g); K.line(B, { closed: true, w: 0.85, col: "#cf5560" });
    for (let i = 0; i < 6; i++) K.dot(x + Math.cos(i * 2.4) * s * 0.18, y + Math.sin(i * 2.4) * s * 0.15 + s * 0.02, s * 0.025, s * 0.035, "#ffe8a0");
    for (const k of [-1, 0, 1]) { const L = xf(ellipse(k * 0.14, -0.33, 0.12, 0.05, k * 0.5), x, y, s, s); K.blob(L, "#9fd07f", g); K.line(L, { closed: true, w: 0.6, col: "#79a865" }); }
  },
  apple(K, x, y, s) { // a wedge, like a slice offered as a treat
    const B = xf(spline([[-0.42, 0.12], [-0.3, -0.18], [0, -0.32], [0.3, -0.18], [0.42, 0.12]], false).concat([[0.42, 0.12]]), x, y, s, s);
    K.blob(B, "#ef6f6a"); K.blob(xf(spline([[-0.36, 0.12], [-0.25, -0.12], [0, -0.23], [0.25, -0.12], [0.36, 0.12]], false).concat([[0.36, 0.12]]), x, y, s, s), "#fff6e2");
    K.line(B.concat([B[0]]), { w: 0.9, col: "#cf5560", smooth: false }); K.dot(x, y + s * 0.02, s * 0.018, s * 0.03, "#9a6a50", 0.3);
  },
  melon(K, x, y, s) {
    const A = (r) => arcPts(x, y, r * s, r * s * 0.82, 0, Math.PI, 20);
    K.blob(A(0.5), "#9fd07f"); K.blob(A(0.44), "#f3fbe8"); K.blob(A(0.4), "#f59aa0");
    K.line(A(0.5).concat([[x - 0.5 * s, y], [x + 0.5 * s, y]]), { w: 0.9, col: "#79a865", smooth: false });
    for (let i = 0; i < 6; i++) { const a = 0.45 + i * 0.45; K.dot(x + Math.cos(a) * s * 0.24, y + Math.sin(a) * s * 0.18, s * 0.018, s * 0.03, "#5b3b35", a); }
  },
  lettuce(K, x, y, s) {
    for (const [dx, r, c] of [[-0.14, -0.45, "#a9d88a"], [0.14, 0.45, "#a9d88a"], [0, 0, "#c9eba6"]]) {
      const P = Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * TAU, rr = 1 + 0.08 * Math.sin(a * 9) * (Math.sin(a) < 0.3 ? 1 : 0.2); return [Math.cos(a) * 0.22 * rr, Math.sin(a) * 0.34 * rr]; });
      const L = xf(P, x + dx * s, y, s, s, r); K.blob(L, c); K.line(L, { closed: true, w: 0.8, col: "#79a865" });
    }
    K.line([[x, y + 0.3 * s], [x, y - 0.2 * s]], { w: 0.6, col: "#79a865" });
  },
  coin(K, x, y, s) { const C = ellipse(x, y, 0.34 * s, 0.34 * s, 0, 26); K.blob(C, "#f8d77a"); K.line(C, { closed: true, w: 0.9, col: "#d3a54a" }); K.line(ellipse(x, y, 0.23 * s, 0.23 * s, 0, 20), { closed: true, w: 0.6, col: "#d3a54a" }); K.dot(x - 0.12 * s, y - 0.12 * s, 0.04 * s, 0.07 * s, "#fff6d6", -0.6); },
  star(K, x, y, s, col = "#d9c9f2") { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? s * 0.2 : s * 0.42; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } const P = spline(p, true, 3); K.blob(P, col); K.line(P, { closed: true, w: 0.8, col: hue(col, 0.78), smooth: false }); },
  heart(K, x, y, s, col = "#f6b6c8") { const p = []; for (let i = 0; i < 30; i++) { const t = (i / 30) * TAU; p.push([x + s * 0.024 * 16 * Math.sin(t) ** 3, y - s * 0.024 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); } K.blob(p, col); K.line(p, { closed: true, w: 0.8, col: hue(col, 0.8), smooth: false }); },
  hay(K, x, y, s) { const B = xf(spline([[-0.42, -0.2], [0, -0.26], [0.42, -0.2], [0.46, 0.2], [0, 0.26], [-0.46, 0.2]]), x, y, s, s); K.blob(B, "#f3dc94"); K.line(B, { closed: true, w: 0.9, col: "#c9a453" }); for (let i = 0; i < 7; i++) { const t = -0.33 + i * 0.11; K.line([[x + t * s, y - 0.2 * s], [x + (t + 0.03) * s, y + 0.2 * s]], { w: 0.5, col: "#c9a453" }); } K.blob(xf([[-0.05, -0.27], [0.05, -0.27], [0.05, 0.27], [-0.05, 0.27]], x, y, s, s), "#ef9a8c"); },
  dot(K, x, y, s, col = "#f0dcd6") { K.line(ellipse(x, y, s * 0.12, s * 0.12, 0, 12), { closed: true, w: 0.8, col }); },
};
export function item(g, kind, x, y, S, ...a) { const { K, done } = itemKit(g, S, x, y); ITEM[kind](K, 0, -0.1, 1, ...a); done(); }

export { kit, spline, ellipse, arcPts, xf, mirror, wobble, TAU };
export const setSeed = (v) => { seed = v; };
