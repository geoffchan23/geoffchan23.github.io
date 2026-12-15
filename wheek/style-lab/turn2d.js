// 8-angle turnaround in the pastel pencil style.
// Each character is a tiny "2.5D" model: a silhouette that blends from front to side,
// and features (eyes, ears, patches, feet, tail) placed by longitude on the head/body,
// so they slide round consistently as the character turns. Drawn flat with the same pencil kit.
import { kit, spline, ellipse, arcPts, xf, setSeed } from "./pastel.js";

const N = 48, CX = 0, CY = -0.4;
const lerp = (a, b, t) => a + (b - a) * t;
const mirrorX = (P) => P.map(([x, y]) => [-x, y]);
function polar(P) { // resample a closed shape by angle around (CX, CY) so two shapes can be blended point by point
  const S = spline(P, true, 10), out = [];
  for (let i = 0; i < N; i++) {
    const a = Math.PI / 2 + (i / N) * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a); let best = 0;
    for (let j = 0; j < S.length; j++) {
      const [x1, y1] = S[j], [x2, y2] = S[(j + 1) % S.length], ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
      const t = ((x1 - CX) * ey - (y1 - CY) * ex) / den, u = ((x1 - CX) * dy - (y1 - CY) * dx) / den;
      if (t > 0 && u >= 0 && u <= 1 && t > best) best = t;
    }
    out.push([CX + dx * best, CY + dy * best]);
  }
  return out;
}
// shapes (body width about 1, origin bottom centre, y down)
const half = (pts) => pts.concat(pts.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
const SHAPES = {
  guinea: {
    front: polar(half([[0, -0.9], [0.16, -0.885], [0.29, -0.83], [0.385, -0.73], [0.44, -0.6], [0.48, -0.44], [0.5, -0.27], [0.5, -0.13], [0.47, -0.04], [0.39, 0], [0, 0]])),
    back: polar(half([[0, -0.86], [0.18, -0.85], [0.32, -0.79], [0.42, -0.67], [0.48, -0.5], [0.51, -0.32], [0.52, -0.15], [0.48, -0.04], [0.39, 0], [0, 0]])),
    side: polar([[-0.44, 0], [-0.58, -0.07], [-0.63, -0.26], [-0.56, -0.48], [-0.38, -0.64], [-0.1, -0.72], [0.16, -0.74], [0.38, -0.66], [0.52, -0.5], [0.58, -0.33], [0.55, -0.16], [0.47, -0.04], [0.36, 0]]),
    head: { R: 0.33, y: -0.52, top: [-0.9, -0.74, -0.86], d: 0.24 }, ears: { lon: 74, y: -0.72 }, eye: { lon: 29, y: -0.53 },
  },
  bunny: {
    front: polar(half([[0, -0.9], [0.16, -0.885], [0.29, -0.83], [0.37, -0.73], [0.42, -0.6], [0.45, -0.44], [0.47, -0.27], [0.47, -0.13], [0.44, -0.04], [0.37, 0], [0, 0]])),
    back: polar(half([[0, -0.88], [0.17, -0.87], [0.3, -0.8], [0.39, -0.69], [0.45, -0.52], [0.48, -0.32], [0.49, -0.15], [0.46, -0.04], [0.37, 0], [0, 0]])),
    side: polar([[-0.38, 0], [-0.5, -0.07], [-0.55, -0.28], [-0.48, -0.5], [-0.3, -0.7], [-0.04, -0.82], [0.18, -0.86], [0.36, -0.78], [0.46, -0.6], [0.5, -0.42], [0.47, -0.22], [0.42, -0.06], [0.32, 0]]),
    head: { R: 0.32, y: -0.56, top: [-0.9, -0.86, -0.88], d: 0.2 }, ears: { lon: 22, y: -0.86 }, eye: { lon: 29, y: -0.56 },
  },
};
export const LOOKS = {
  butter: { kind: "guinea", base: "#f8db93", ear: "#e6a56c", blaze: "#fffdf8", muzzle: true, patches: [] },
  biscuit: { kind: "guinea", base: "#fffdf8", ear: "#e6a56c", blaze: null, patches: [[-50, -0.7, 0.3, 0.24, "#f5bb7f"], [55, -0.7, 0.3, 0.24, "#f5bb7f"], [150, -0.35, 0.34, 0.3, "#f5bb7f"]] },
  host: { kind: "bunny", base: "#fdf3df", ear: "#fdf3df", blaze: null, patches: [] },
};

// the visible shape and feature positions at angle th (degrees; 0 = facing us, 90 = facing right)
export function pose(look, th) {
  const M = SHAPES[look.kind], r = (th * Math.PI) / 180, s = Math.sin(r), c = Math.cos(r), t = Math.abs(s);
  const sideP = s >= 0 ? M.side : M.side.map((_, i) => { const p = M.side[(N - i) % N]; return [-p[0], p[1]]; });
  const fb = c >= 0 ? M.front : M.back;
  const ease = Math.pow(t, 1.4);
  const body = fb.map((p, i) => [lerp(p[0], sideP[i][0], ease), lerp(p[1], sideP[i][1], ease)]);
  const H = M.head, hx = H.d * s, top = c >= 0 ? lerp(H.top[0], H.top[1], ease) : lerp(H.top[2], H.top[1], ease);
  // a point on an oval (Rx across, Rz deep) centred at cx, seen after turning by th
  const at = (lon, Rx = H.R, Rz = Rx * 0.64, cx = hx) => { const a = (lon * Math.PI) / 180; return { x: cx + Rx * Math.sin(a) * c + Rz * Math.cos(a) * s, c: Math.cos(a + r) }; };
  const atB = (lon, Rx, Rz) => at(lon, Rx, Rz, 0); // on the body
  return { body, s, c, hx, top, at, atB, M };
}

// draw one angle; returns { canvas, A } where A are costume anchors in px (see wardrobe.js)
export function drawTurn(S, lookKey, th, o = {}) {
  const look = LOOKS[lookKey], P = pose(look, th), M = P.M, K = kit(S, S * 0.95, S * 1.72, Math.ceil(S * 1.9), Math.ceil(S * 2.05));
  setSeed(o.seed || 9);
  const LINE = 1.05;
  // feet, drawn before the body so they peek out underneath
  for (const lon of [-40, 40, -140, 140]) {
    const f = P.atB(lon, 0.3, 0.4); if (f.c < -0.75) continue;
    const x = f.x, w = 0.07 * (0.6 + 0.4 * Math.abs(f.c));
    const F = [[x - w, -0.02], [x - w * 1.05, 0.015], [x - w * 0.4, 0.035], [x + w * 0.4, 0.035], [x + w * 1.05, 0.015], [x + w, -0.02]];
    K.blob(F, "#fbe3dc"); K.line(F, { w: 0.9 }); for (const tt of [-0.33, 0.33]) K.line([[x + tt * w, 0.035], [x + tt * w, 0.018]], { w: 0.6, smooth: false });
  }
  const ears = earList(look, P);
  for (const e of ears) if (e.behind && look.kind === "bunny") e.draw(K);
  const tail = P.atB(180, 0.4, look.kind === "bunny" ? 0.46 : 0.5);
  // body
  K.blob(P.body, look.base);
  K.clip(P.body, () => {
    for (const [lon, y, rx, ry, col] of look.patches) { const p = P.atB(lon, 0.42, 0.55); if (p.c < -0.35) continue; K.blob(ellipse(p.x, y, rx * (0.55 + 0.45 * Math.max(0, p.c)), ry, 0, 26), col, { soft: 3 }); }
    const f = P.at(0);
    if (look.blaze && f.c > 0.05) { const k = f.c; K.blob(spline([[f.x, -0.8], [f.x + 0.06 * k, -0.6], [f.x + 0.1 * k, -0.45], [f.x, -0.34], [f.x - 0.1 * k, -0.45], [f.x - 0.06 * k, -0.6]]), look.blaze, { soft: 2 }); }
    if (look.muzzle && f.c > 0.05) K.blob(ellipse(f.x, -0.42, 0.13 * (0.5 + 0.5 * f.c), 0.1, 0, 20), look.blaze, { soft: 2 });
    K.blob([[-0.9, -0.07], [0.9, -0.07], [0.9, 0.05], [-0.9, 0.05]], "#f3b8a8", { soft: 3, alpha: 0.35 });
  });
  const ring = spline(P.body, true, 4), m = Math.floor(ring.length * 0.5);
  K.line(ring.slice(0, m + 2), { smooth: false, w: LINE }); K.line(ring.slice(m - 1).concat([ring[0], ring[1]]), { smooth: false, w: LINE });
  if (look.kind === "bunny" && tail.c > -0.3) drawTail(K, P, tail); // hidden behind the body when facing us
  // cheek and arm lines on the side facing us
  for (const lon of [-80, 80]) { const p = P.at(lon, 0.45, 0.3); if (p.c < -0.25 || p.c > 0.85) continue; const sx = Math.sign(p.x - P.hx) || 1; K.line([[p.x, -0.5], [p.x - sx * 0.04, -0.42], [p.x - sx * 0.055, -0.34]], { w: 0.85 }); }
  for (const lon of [-55, 55]) { const p = P.atB(lon, 0.3, 0.42); if (p.c < 0.25) continue; const x = p.x; K.line([[x, -0.17], [x - 0.03 * Math.sign(lon), -0.09], [x - 0.01 * Math.sign(lon), -0.04]], { w: 0.75 }); }
  // side view: the line where the head meets the body
  if (Math.abs(P.s) > 0.6) { const k = Math.sign(P.s), x = P.hx + k * 0.0; K.line([[x - k * 0.04, -0.62], [x - k * 0.1, -0.44], [x - k * 0.08, -0.24], [x - k * 0.02, -0.08]], { w: 0.85, alpha: Math.min(1, (Math.abs(P.s) - 0.6) * 3) }); }
  for (const e of ears) if (!e.behind) e.draw(K);
  // face
  const eyes = [];
  for (const lon of [-M.eye.lon, M.eye.lon]) { const p = P.at(lon); eyes.push([p.x, M.eye.y]); if (p.c < 0.08) continue; const k = 0.45 + 0.55 * p.c; K.dot(p.x, M.eye.y, 0.027 * k, 0.04, "#563a33"); K.dot(p.x - 0.006 * k, M.eye.y - 0.018, 0.01 * k, 0.01, "#fff"); K.dot(p.x + 0.04 * Math.sign(p.x - P.hx || 1) * k, M.eye.y + 0.06, 0.045 * k, 0.024, "rgba(246,160,160,.55)", 0, K.fill); }
  const mo = P.at(0);
  if (mo.c > 0.1) { const my = M.eye.y + 0.085, mx = mo.x, k = 0.5 + 0.5 * mo.c; K.line([[mx, my - 0.03], [mx, my - 0.006]], { w: 0.8, smooth: false }); K.line([[mx - 0.03 * k, my + 0.012], [mx - 0.012 * k, my + 0.006], [mx, my - 0.006], [mx + 0.012 * k, my + 0.006], [mx + 0.03 * k, my + 0.012]], { w: 0.8 }); }
  else if (mo.c > -0.4 && Math.abs(P.s) > 0.7) { const k = Math.sign(P.s), mx = P.at(0, M.head.R, M.head.R * 0.72).x, my = M.eye.y + 0.08; K.line([[mx, my - 0.03], [mx - k * 0.015, my - 0.008], [mx - k * 0.04, my]], { w: 0.8 }); }
  const canvas = K.finish();
  // anchors for costumes, in px
  const X = (x) => S * 0.95 + x * S, Y = (y) => S * 1.72 + y * S;
  const A = { hw: 0.75 * S, cx: X(P.hx * 0.75), top: Y(P.top) + 0.02 * S, eyes: eyes.map(([x, y]) => [X(x), Y(y)]), ears: earPos(look, P).map(([x, y]) => [X(x), Y(y)]), mouth: [X(mo.x), Y(M.eye.y + 0.085)], neck: Y(M.eye.y + 0.16), bot: Y(0), half: S * (0.5 + 0.1 * Math.abs(P.s)), kind: look.kind === "bunny" ? "b" : "g", earsUp: false, cos: P.c, sin: P.s };
  return { canvas, A };
}
function earPos(look, P) { const M = P.M; return [-M.ears.lon, M.ears.lon].map((lon) => [P.at(lon).x, M.ears.y]); }
function earList(look, P) {
  const M = P.M;
  return [-M.ears.lon, M.ears.lon].map((lon) => {
    const p = P.at(lon), side = Math.sign(p.x - P.hx) || (lon > 0 ? 1 : -1);
    if (look.kind === "bunny") {
      const x = p.x * 0.85 + P.hx * 0.15, y = M.ears.y + 0.04, tilt = side * 0.14 * (0.4 + 0.6 * Math.abs(P.c)), show = p.c > 0.15, wid = 0.04 + 0.045 * Math.max(Math.abs(p.c), 0.35);
      return { behind: p.c < -0.1, draw: (K) => { const E = xf(spline([[0, 0.05], [-wid, -0.12], [-wid * 0.95, -0.32], [-wid * 0.4, -0.45], [wid * 0.4, -0.45], [wid * 0.95, -0.32], [wid, -0.12]]), x, y, 1, 1, tilt); K.blob(E, look.ear); if (show) K.blob(xf(ellipse(0, -0.24, wid * 0.42, 0.15), x, y, 1, 1, tilt), "#f2c3b4", { soft: 2 }); K.line(E.slice(1, E.length - 2), { w: 1, smooth: false }); } };
    }
    const x = p.x + side * 0.02, y = M.ears.y, rot = side * (0.95 - 0.35 * Math.abs(P.s)), rx = 0.075 * (0.65 + 0.35 * Math.max(Math.abs(p.c), Math.abs(Math.sin((lon * Math.PI) / 180)))), ry = 0.056;
    return { behind: p.c < -0.55, draw: (K) => { const E = ellipse(x + Math.cos(rot) * side * 0.03, y + 0.01, rx, ry, rot, 22); K.blob(E, look.ear); K.line(E, { closed: true, w: 0.95 }); K.line(xf(arcPts(0, 0, rx * 0.55, ry * 0.45, Math.PI * 0.15, Math.PI * 0.85, 8), x + 0.004, y + 0.012, 1, 1, rot), { w: 0.6 }); } };
  });
}
function drawTail(K, P, t) { const x = t.x, y = -0.16, r = 0.075; const T = spline(Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2, rr = r * (1 + 0.12 * Math.sin(i * 2.3)); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]; })); K.blob(T, "#ffffff"); K.line(T, { closed: true, w: 0.9 }); }

export const ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
export const ANGLE_NAMES = ["Front", "Front ¾", "Side", "Back ¾", "Back", "Back ¾", "Side", "Front ¾"];
