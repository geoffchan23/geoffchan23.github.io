// Dragon Trainer — procedural character art (Canvas 2D, no assets).
// All draw functions take a ground point (x, y) = center-bottom under the feet,
// leave the context state exactly as they found it, and avoid filters/shadowBlur.

export const ELEMENTS = ['fire', 'water', 'nature', 'storm'];
export const STAGES = ['hatchling', 'youngling', 'teen', 'adult', 'elder'];

// ---------------------------------------------------------------------------
// Palettes
// ---------------------------------------------------------------------------
export const PALETTES = {
  fire: {
    body: '#ff8748', bodyDark: '#dd4a2c', belly: '#ffd76a', bellyDark: '#f0ad45',
    wing: '#ff6a46', membrane: '#ffb978', horn: '#fff1d2', hornDark: '#e7bf86',
    accent: '#ffd23f', accent2: '#ff4a2a', eye: '#d9501a', cheek: '#ff5f7e',
    spot: '#ffb35c', glow: '#ffd27a', egg: '#ff8a52', eggDark: '#e0472e',
  },
  water: {
    body: '#4cc6dc', bodyDark: '#2a87b8', belly: '#d4f8f2', bellyDark: '#9fe0dc',
    wing: '#38a3d2', membrane: '#a6ecf2', horn: '#f0fdff', hornDark: '#98d3e6',
    accent: '#8ff3e4', accent2: '#2f6fd6', eye: '#1c7ad4', cheek: '#ff86b0',
    spot: '#93e6f2', glow: '#a8f4ff', egg: '#5ac4ea', eggDark: '#2f7fc4',
  },
  nature: {
    body: '#7fd35c', bodyDark: '#45993a', belly: '#fff2c6', bellyDark: '#ecd58c',
    wing: '#5fbb4a', membrane: '#cdf292', horn: '#f6e8c6', hornDark: '#c9a573',
    accent: '#a8e85e', accent2: '#ff8fbe', eye: '#3c9a2a', cheek: '#ff8a9c',
    spot: '#5aad44', glow: '#dcff9e', egg: '#8ad868', eggDark: '#4a9a3c',
  },
  storm: {
    body: '#7d6ce4', bodyDark: '#4a3ba9', belly: '#e6dfff', bellyDark: '#c3b7f6',
    wing: '#6452cb', membrane: '#bcaeff', horn: '#fff6d8', hornDark: '#d8c78c',
    accent: '#ffe14a', accent2: '#7ff3ff', eye: '#8a4cff', cheek: '#ff8acb',
    spot: '#9b8ef2', glow: '#fff27a', egg: '#8a78e8', eggDark: '#4c3ca8',
  },
};

export const SHINY_PALETTES = {
  fire: { // molten gold with pink embers
    body: '#ffc93e', bodyDark: '#e08a1a', belly: '#fff3c6', bellyDark: '#f6d47e',
    wing: '#ffaa2e', membrane: '#ffe590', horn: '#ffffff', hornDark: '#f0cf96',
    accent: '#ff6f9c', accent2: '#ff3f74', eye: '#d0420e', cheek: '#ff5f8a',
    spot: '#ffe27a', glow: '#fff09a', egg: '#ffcc48', eggDark: '#e0901e',
  },
  water: { // coral pink sea dragon
    body: '#f79ad4', bodyDark: '#cf5fa8', belly: '#fff0fa', bellyDark: '#f8c6e6',
    wing: '#ec7cc4', membrane: '#ffd6f0', horn: '#ffffff', hornDark: '#f0b6d8',
    accent: '#b8f6ff', accent2: '#8a5cff', eye: '#c2338c', cheek: '#ff6fa0',
    spot: '#ffc2e8', glow: '#ffd8f4', egg: '#f7a2d8', eggDark: '#cc5ea8',
  },
  nature: { // autumn maple
    body: '#f59a4c', bodyDark: '#cf5f2a', belly: '#fff0c8', bellyDark: '#f2cf88',
    wing: '#e47e38', membrane: '#ffd28c', horn: '#fff2d6', hornDark: '#d6a46e',
    accent: '#ffcf47', accent2: '#e8463a', eye: '#b4501a', cheek: '#ff6f78',
    spot: '#e2742e', glow: '#ffe08a', egg: '#f6a258', eggDark: '#cf642c',
  },
  storm: { // silver thunder with cyan bolts
    body: '#e2e8f8', bodyDark: '#9ea9cf', belly: '#ffffff', bellyDark: '#d6dcf0',
    wing: '#c4cdef', membrane: '#eef4ff', horn: '#8a94c8', hornDark: '#5d679e',
    accent: '#3fdcff', accent2: '#ffe14a', eye: '#3a7bff', cheek: '#ff8acb',
    spot: '#c8d0ee', glow: '#b8f6ff', egg: '#dfe6f8', eggDark: '#9aa6cf',
  },
};

export const LOOK_OPTIONS = {
  skin: ['#ffe4d0', '#f9d0b0', '#eab38c', '#c98c63', '#9a6442', '#6b432d'],
  hairStyle: ['short', 'long', 'braids', 'spiky', 'bun', 'curly'],
  hairColor: ['#f6d26b', '#8a5a34', '#2e2430', '#d9662e', '#f1eee8', '#4f86e8', '#ff8fc2', '#5cbf6a'],
  outfit: ['tunic', 'furvest', 'armor', 'robe', 'cape', 'rider'],
  outfitColor: ['#d9473f', '#3e7bd6', '#4caa5a', '#8a5cd0', '#f0a92e', '#2fb3b0', '#e86fa8', '#6d5a4a'],
  hat: ['none', 'helmet', 'horned', 'furhat', 'hood', 'crown', 'flowers', 'goggles'],
};

const STAGE_P = {
  //            height head  bodyW bodyH neck tail wing hornUp snout leg  spikes horn
  hatchling: { h: 40, hr: 13.6, bw: 11, bh: 9.2, neck: 0, tail: 10, wing: 8.5, hornUp: 3, snout: 0, leg: 3.2, spikes: 0, horn: 0 },
  youngling: { h: 56, hr: 14.8, bw: 14.5, bh: 11.6, neck: 5, tail: 18, wing: 15, hornUp: 3.5, snout: 0.3, leg: 5, spikes: 0, horn: 1 },
  teen: { h: 72, hr: 15.2, bw: 18, bh: 14, neck: 12, tail: 27, wing: 25, hornUp: 8, snout: 0.6, leg: 7, spikes: 3, horn: 2 },
  adult: { h: 92, hr: 17, bw: 23, bh: 17.5, neck: 19, tail: 35, wing: 35, hornUp: 11, snout: 0.85, leg: 9, spikes: 4, horn: 3 },
  elder: { h: 96, hr: 17.4, bw: 24, bh: 18, neck: 19, tail: 37, wing: 37, hornUp: 13, snout: 0.95, leg: 9, spikes: 4, horn: 4 },
};

export function dragonHeight(stage) {
  return (STAGE_P[stage] || STAGE_P.hatchling).h;
}

// ---------------------------------------------------------------------------
// Color & path helpers
// ---------------------------------------------------------------------------
const TAU = Math.PI * 2;
const _rgb = new Map();
function rgb(hex) {
  let c = _rgb.get(hex);
  if (c) return c;
  let h = String(hex || '#888888').replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = parseInt(h.slice(0, 6), 16);
  c = isNaN(n) ? [136, 136, 136] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  _rgb.set(hex, c);
  return c;
}
const cl = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
const _mix = new Map();
function mix(a, b, t) {
  t = Math.round(t * 100) / 100;
  const k = a + b + t;
  let v = _mix.get(k);
  if (v) return v;
  const A = rgb(a), B = rgb(b);
  v = '#' + ((1 << 24) | (cl(A[0] + (B[0] - A[0]) * t) << 16) | (cl(A[1] + (B[1] - A[1]) * t) << 8) | cl(A[2] + (B[2] - A[2]) * t)).toString(16).slice(1);
  if (_mix.size > 4000) _mix.clear();
  _mix.set(k, v);
  return v;
}
const lighten = (c, t) => mix(c, '#ffffff', t);
const darken = (c, t) => mix(c, '#1c0f26', t);
const outlineOf = (c) => mix(c, '#2a1233', 0.62);
function rgba(hex, a) {
  const A = rgb(hex);
  return 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + a + ')';
}
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;

function ell(ctx, x, y, rx, ry, rot) {
  ctx.moveTo(x + Math.max(0.01, rx) * Math.cos(rot || 0), y + Math.max(0.01, rx) * Math.sin(rot || 0));
  ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU);
}
function circ(ctx, x, y, r) {
  ctx.moveTo(x + r, y);
  ctx.arc(x, y, Math.max(0.01, r), 0, TAU);
}

// light from upper-left
function bodyGrad(ctx, x, y, r, base, dark, lightAmt = 0.32) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.05, x - r * 0.1, y - r * 0.1, r * 1.25);
  g.addColorStop(0, lighten(base, lightAmt));
  g.addColorStop(0.5, base);
  g.addColorStop(1, dark);
  return g;
}

// Draw a set of shapes as one silhouette: thick outline pass, then fill pass.
function union(ctx, shapes, fill, stroke, lw) {
  ctx.beginPath();
  for (let i = 0; i < shapes.length; i++) shapes[i](ctx);
  ctx.lineWidth = lw * 2;
  ctx.strokeStyle = stroke;
  ctx.stroke();
  ctx.fillStyle = fill;
  for (let i = 0; i < shapes.length; i++) {
    ctx.beginPath();
    shapes[i](ctx);
    ctx.fill();
  }
}
function fillStroke(ctx, fill, stroke, lw) {
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function softShadow(ctx, x, y, rx, ry, alpha) {
  ctx.fillStyle = 'rgba(28,48,22,' + (alpha * 0.45).toFixed(3) + ')';
  ctx.beginPath();
  ell(ctx, x, y, rx * 1.18, ry * 1.25, 0);
  ctx.fill();
  ctx.fillStyle = 'rgba(28,48,22,' + (alpha * 0.75).toFixed(3) + ')';
  ctx.beginPath();
  ell(ctx, x, y, rx * 0.86, ry * 0.85, 0);
  ctx.fill();
}

// cubic bezier helpers
function cub(p0, p1, p2, p3, t, out) {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  out[0] = a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0];
  out[1] = a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1];
  const da = 3 * u * u, db = 6 * u * t, dc = 3 * t * t;
  out[2] = da * (p1[0] - p0[0]) + db * (p2[0] - p1[0]) + dc * (p3[0] - p2[0]);
  out[3] = da * (p1[1] - p0[1]) + db * (p2[1] - p1[1]) + dc * (p3[1] - p2[1]);
  return out;
}
const _cb = [0, 0, 0, 0];
// Smooth tapered tube along a cubic curve. Returns end tangent info in `info` if given.
function tubePath(ctx, p0, p1, p2, p3, w0, w1, n, info, pow = 1) {
  n = n || 12;
  const L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    cub(p0, p1, p2, p3, t, _cb);
    let dx = _cb[2], dy = _cb[3];
    const len = Math.hypot(dx, dy) || 1;
    dx /= len; dy /= len;
    const w = lerp(w0, w1, Math.pow(t, pow)) / 2;
    L.push(_cb[0] - dy * w, _cb[1] + dx * w);
    R.push(_cb[0] + dy * w, _cb[1] - dx * w);
    if (i === n && info) { info.x = _cb[0]; info.y = _cb[1]; info.dx = dx; info.dy = dy; }
  }
  smoothPoly(ctx, L, true);
  // round end cap
  cub(p0, p1, p2, p3, 1, _cb);
  const len = Math.hypot(_cb[2], _cb[3]) || 1;
  const ex = _cb[0] + (_cb[2] / len) * w1 * 0.5, ey = _cb[1] + (_cb[3] / len) * w1 * 0.5;
  ctx.quadraticCurveTo(ex + (L[L.length - 2] - _cb[0]) * 0.0, ey, R[R.length - 2], R[R.length - 1]);
  const Rr = [];
  for (let i = R.length - 2; i >= 0; i -= 2) Rr.push(R[i], R[i + 1]);
  smoothPoly(ctx, Rr, false);
  ctx.closePath();
}
function smoothPoly(ctx, pts, move) {
  const n = pts.length / 2;
  if (move) ctx.moveTo(pts[0], pts[1]); else ctx.lineTo(pts[0], pts[1]);
  for (let i = 1; i < n - 1; i++) {
    const mx = (pts[i * 2] + pts[i * 2 + 2]) / 2, my = (pts[i * 2 + 1] + pts[i * 2 + 3]) / 2;
    ctx.quadraticCurveTo(pts[i * 2], pts[i * 2 + 1], mx, my);
  }
  ctx.lineTo(pts[(n - 1) * 2], pts[(n - 1) * 2 + 1]);
}

function sparkle(ctx, x, y, r, color, alpha) {
  if (alpha <= 0.02) return;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.globalAlpha = 1;
}

// leaf: base at (x,y) pointing along angle a, length l, width w
function leafPath(ctx, x, y, a, l, w) {
  const ca = Math.cos(a), sa = Math.sin(a);
  const tx = x + ca * l, ty = y + sa * l;
  const nx = -sa * w, ny = ca * w;
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + ca * l * 0.45 + nx, y + sa * l * 0.45 + ny, tx, ty);
  ctx.quadraticCurveTo(x + ca * l * 0.45 - nx, y + sa * l * 0.45 - ny, x, y);
  ctx.closePath();
}
function drawLeaf(ctx, x, y, a, l, w, fill, ol, lw) {
  ctx.beginPath();
  leafPath(ctx, x, y, a, l, w);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = ol;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(a) * l * 0.75, y + Math.sin(a) * l * 0.75);
  ctx.lineWidth = lw * 0.6;
  ctx.strokeStyle = rgba(ol, 0.55);
  ctx.stroke();
}
function boltPath(ctx, x, y, s, a) {
  // lightning bolt centered at x,y, size s, rotation a
  const P = [[-0.15, -1], [0.45, -1], [0.1, -0.2], [0.5, -0.2], [-0.3, 1], [-0.05, 0.15], [-0.45, 0.15]];
  const ca = Math.cos(a || 0), sa = Math.sin(a || 0);
  for (let i = 0; i < P.length; i++) {
    const px = P[i][0] * s, py = P[i][1] * s;
    const X = x + px * ca - py * sa, Y = y + px * sa + py * ca;
    if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
  }
  ctx.closePath();
}
function flamePath(ctx, x, y, w, h, lean) {
  // base center x,y, flame grows upward
  ctx.moveTo(x, y + w * 0.5);
  ctx.bezierCurveTo(x - w * 1.05, y + w * 0.45, x - w * 0.95, y - h * 0.35, x + lean * 0.4 - w * 0.2, y - h * 0.62);
  ctx.quadraticCurveTo(x + lean * 0.7, y - h * 0.8, x + lean, y - h);
  ctx.quadraticCurveTo(x + w * 0.35 + lean * 0.3, y - h * 0.55, x + w * 0.55, y - h * 0.5);
  ctx.bezierCurveTo(x + w * 1.1, y - h * 0.2, x + w * 0.95, y + w * 0.45, x, y + w * 0.5);
  ctx.closePath();
}

// ---------------------------------------------------------------------------
// Palette resolution (elder = faded / wise)
// ---------------------------------------------------------------------------
const _palCache = {};
function getPal(el, shiny, elder) {
  const key = el + (shiny ? 'S' : '') + (elder ? 'E' : '');
  if (_palCache[key]) return _palCache[key];
  const src = (shiny ? SHINY_PALETTES : PALETTES)[el] || PALETTES.fire;
  const p = Object.assign({}, src);
  if (elder) {
    for (const k of ['body', 'bodyDark', 'wing', 'membrane', 'belly', 'bellyDark', 'spot']) p[k] = mix(src[k], '#efe8f4', 0.2);
    p.horn = mix(src.horn, '#fff8e8', 0.3);
  }
  p.outline = outlineOf(p.bodyDark);
  p.wingOutline = outlineOf(p.wing);
  p.hornOutline = mix(p.hornDark, '#4a2a2a', 0.62);
  _palCache[key] = p;
  return p;
}

// ---------------------------------------------------------------------------
// Dragon parts
// ---------------------------------------------------------------------------
const WING_C = [-0.42, -0.45];
const WING_PTS = [[-0.3, -1.0], [-0.92, -0.82], [-1.1, -0.42], [-0.76, -0.04], [-0.2, 0.14]];

function drawWing(ctx, sx, sy, size, ang, k, pal, ow, el, far, nub) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const T = (p) => {
    const X = p[0] * size, Y = p[1] * size * k;
    return [sx + X * ca - Y * sa, sy + X * sa + Y * ca];
  };
  const wingC = far ? darken(pal.wing, 0.22) : pal.wing;
  const memC = far ? darken(pal.membrane, 0.25) : pal.membrane;
  const ol = far ? darken(pal.wingOutline, 0.1) : pal.wingOutline;
  const depth = el === 'water' ? 0.2 : el === 'storm' ? 0.36 : 0.28;
  const pts = WING_PTS.map(T);
  const S = T([0, 0]);
  const C0 = T([0.2, -0.62]);
  ctx.beginPath();
  ctx.moveTo(S[0], S[1]);
  ctx.quadraticCurveTo(C0[0], C0[1], pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const a = WING_PTS[i - 1], b = WING_PTS[i];
    const mxu = (a[0] + b[0]) / 2, myu = (a[1] + b[1]) / 2;
    const d = i === pts.length - 1 ? depth * 0.4 : depth;
    const c = T([mxu + (WING_C[0] - mxu) * d, myu + (WING_C[1] - myu) * d]);
    if (el === 'storm' && !nub) {
      ctx.lineTo(c[0], c[1]);
      ctx.lineTo(pts[i][0], pts[i][1]);
    } else {
      ctx.quadraticCurveTo(c[0], c[1], pts[i][0], pts[i][1]);
    }
  }
  const Cb = T([-0.02, 0.12]);
  ctx.quadraticCurveTo(Cb[0], Cb[1], S[0], S[1]);
  ctx.closePath();
  const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[3][0], pts[3][1]);
  g.addColorStop(0, lighten(memC, 0.15));
  g.addColorStop(1, memC);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // finger bones
  if (!nub) {
    ctx.strokeStyle = rgba(wingC, 0.9);
    ctx.lineWidth = ow * 0.75;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 1; i < 4; i++) {
      ctx.moveTo(pts[0][0], pts[0][1]);
      const m = T([lerp(WING_PTS[0][0], WING_PTS[i][0], 0.5) + 0.04, lerp(WING_PTS[0][1], WING_PTS[i][1], 0.5) + 0.04]);
      ctx.quadraticCurveTo(m[0], m[1], pts[i][0], pts[i][1]);
    }
    ctx.stroke();
  }
  // leading-edge arm band
  ctx.beginPath();
  ctx.moveTo(S[0], S[1]);
  ctx.quadraticCurveTo(C0[0], C0[1], pts[0][0], pts[0][1]);
  ctx.lineWidth = nub ? size * 0.35 : Math.max(ow * 1.6, size * 0.12);
  ctx.strokeStyle = wingC;
  ctx.stroke();
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(S[0], S[1]);
  ctx.quadraticCurveTo(C0[0], C0[1], pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const a = WING_PTS[i - 1], b = WING_PTS[i];
    const mxu = (a[0] + b[0]) / 2, myu = (a[1] + b[1]) / 2;
    const d = i === pts.length - 1 ? depth * 0.4 : depth;
    const c = T([mxu + (WING_C[0] - mxu) * d, myu + (WING_C[1] - myu) * d]);
    if (el === 'storm' && !nub) { ctx.lineTo(c[0], c[1]); ctx.lineTo(pts[i][0], pts[i][1]); }
    else ctx.quadraticCurveTo(c[0], c[1], pts[i][0], pts[i][1]);
  }
  ctx.quadraticCurveTo(Cb[0], Cb[1], S[0], S[1]);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = ow;
  ctx.strokeStyle = ol;
  ctx.stroke();
  // little claw at wrist
  if (!nub && size > 12) {
    const p = pts[0];
    const up = T([-0.22, -1.16]);
    ctx.beginPath();
    ctx.moveTo(p[0] - 1.6, p[1] + 0.6);
    ctx.quadraticCurveTo(up[0], up[1] + 1, up[0], up[1]);
    ctx.quadraticCurveTo(p[0] + 1, p[1] - 0.5, p[0] + 1.6, p[1] + 0.6);
    ctx.closePath();
    fillStroke(ctx, pal.horn, pal.hornOutline, ow * 0.6);
  }
}

function drawSpike(ctx, x, y, nx, ny, s, style, fill, ol, ow) {
  const tx = -ny, ty = nx; // tangent
  const bw = s * 0.62;
  ctx.beginPath();
  if (style === 'leaf') {
    leafPath(ctx, x - nx * 1.5, y - ny * 1.5, Math.atan2(ny, nx) - 0.35, s * 1.25, s * 0.42);
  } else if (style === 'fin') {
    ctx.moveTo(x + tx * bw, y + ty * bw);
    ctx.quadraticCurveTo(x + tx * bw * 0.9 + nx * s * 0.9, y + ty * bw * 0.9 + ny * s * 0.9, x - tx * bw * 0.3 + nx * s, y - ty * bw * 0.3 + ny * s);
    ctx.quadraticCurveTo(x - tx * bw * 0.5 + nx * s * 0.4, y - ty * bw * 0.5 + ny * s * 0.4, x - tx * bw, y - ty * bw);
    ctx.closePath();
  } else {
    // fire / storm: curved horn-like spike leaning back (-tangent)
    const lean = style === 'storm' ? 0.15 : 0.35;
    ctx.moveTo(x + tx * bw, y + ty * bw);
    ctx.quadraticCurveTo(x + nx * s * 0.6 + tx * bw * 0.2, y + ny * s * 0.6 + ty * bw * 0.2, x + nx * s - tx * s * lean, y + ny * s - ty * s * lean);
    ctx.quadraticCurveTo(x + nx * s * 0.3 - tx * bw * 0.6, y + ny * s * 0.3 - ty * bw * 0.6, x - tx * bw, y - ty * bw);
    ctx.closePath();
  }
  fillStroke(ctx, fill, ol, ow);
}

function drawLeg(ctx, hip, foot, thick, fill, ol, ow, claw, clawOl, haunch, step) {
  const fx = foot[0], fy = foot[1];
  const shapes = [];
  const kx = lerp(hip[0], fx, 0.5) - thick * 0.15, ky = lerp(hip[1], fy, 0.5);
  shapes.push((c) => {
    tubePath(c, [hip[0], hip[1]], [kx, ky], [kx, ky], [fx - thick * 0.05, fy - thick * 0.25], thick * 1.05, thick * 0.8, 6);
  });
  if (haunch) shapes.push((c) => ell(c, hip[0], hip[1] + haunch * 0.1, haunch, haunch * 1.05, 0));
  shapes.push((c) => ell(c, fx + thick * 0.22, fy - thick * 0.3, thick * 0.66, thick * 0.38, step || 0));
  union(ctx, shapes, fill, ol, ow);
  // toe claws
  ctx.fillStyle = claw;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const cx = fx + thick * (0.48 + i * 0.2) - thick * 0.05, cy = fy - thick * 0.2 + i * 0.1;
    ell(ctx, cx, cy, thick * 0.12, thick * 0.1, 0);
  }
  ctx.fill();
}

function drawTailTip(ctx, el, info, s, pal, ow, t) {
  const { x, y, dx, dy } = info;
  const ang = Math.atan2(dy, dx);
  if (el === 'fire') {
    const fl = Math.sin(t * 13) * 0.5 + Math.sin(t * 7.3) * 0.5;
    const w = s * 0.55, h = s * (1.55 + fl * 0.12);
    const bx = x + dx * s * 0.15, by = y + dy * s * 0.15;
    ctx.beginPath(); flamePath(ctx, bx, by, w, h, fl * s * 0.25);
    fillStroke(ctx, pal.accent2, outlineOf(pal.accent2), ow * 0.8);
    ctx.beginPath(); flamePath(ctx, bx, by + w * 0.12, w * 0.68, h * 0.72, fl * s * 0.2);
    ctx.fillStyle = mix(pal.accent2, pal.accent, 0.55); ctx.fill();
    ctx.beginPath(); flamePath(ctx, bx, by + w * 0.2, w * 0.38, h * 0.45, fl * s * 0.12);
    ctx.fillStyle = lighten(pal.accent, 0.5); ctx.fill();
    // embers
    for (let i = 0; i < 2; i++) {
      const ph = (t * 0.9 + i * 0.5) % 1;
      const ex = bx + Math.sin(t * 3 + i * 2) * s * 0.4 + (i ? s * 0.3 : -s * 0.2);
      const ey = by - h - ph * s * 1.6;
      ctx.globalAlpha = (1 - ph) * 0.9;
      ctx.fillStyle = pal.accent;
      ctx.beginPath(); circ(ctx, ex, ey, s * 0.13 * (1 - ph * 0.5)); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (el === 'water') {
    const nx = -dy, ny = dx;
    const fill = pal.membrane, ol = pal.wingOutline;
    for (const sgn of [1, -1]) {
      ctx.beginPath();
      ctx.moveTo(x - dx * s * 0.2, y - dy * s * 0.2);
      const tx2 = x + dx * s * 0.6 + nx * s * 1.05 * sgn, ty2 = y + dy * s * 0.6 + ny * s * 1.05 * sgn;
      ctx.quadraticCurveTo(x + nx * s * 0.9 * sgn - dx * s * 0.2, y + ny * s * 0.9 * sgn - dy * s * 0.2, tx2, ty2);
      ctx.quadraticCurveTo(x + dx * s * 0.4 + nx * s * 0.3 * sgn, y + dy * s * 0.4 + ny * s * 0.3 * sgn, x + dx * s * 0.5, y + dy * s * 0.5);
      ctx.closePath();
      fillStroke(ctx, fill, ol, ow * 0.8);
    }
  } else if (el === 'nature') {
    const lc = pal.accent, lo = outlineOf(darken(pal.accent, 0.3));
    drawLeaf(ctx, x, y, ang - 0.7, s * 1.5, s * 0.5, darken(lc, 0.08), lo, ow * 0.75);
    drawLeaf(ctx, x, y, ang + 0.35, s * 1.7, s * 0.55, lc, lo, ow * 0.75);
  } else {
    ctx.beginPath();
    boltPath(ctx, x + dx * s * 0.9, y + dy * s * 0.9 - s * 0.5, s * 1.4, 0.35);
    fillStroke(ctx, pal.accent, mix(pal.accent, '#5a3a10', 0.6), ow * 0.6);
    const fl = (Math.sin(t * 9) + 1) / 2;
    sparkle(ctx, x + dx * s * 1.6, y + dy * s * 1.6 - s * 0.9, s * 0.45, lighten(pal.accent2, 0.3), fl);
  }
}

function drawDragonEye(ctx, ex, ey, rx, ry, st, pal, skin, ow, isNear, t) {
  const ol = '#2a1433';
  const state = st.state;
  if (state === 'closed' || state === 'happy' || state === 'squint') {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = ol;
    ctx.lineWidth = ow * 1.05;
    ctx.beginPath();
    if (state === 'closed') {
      ctx.moveTo(ex - rx * 1.0, ey + ry * 0.05);
      ctx.quadraticCurveTo(ex, ey + ry * 0.6, ex + rx * 1.0, ey + ry * 0.05);
      // lash
      ctx.moveTo(ex - rx * 0.95, ey + ry * 0.1);
      ctx.lineTo(ex - rx * 1.35, ey - ry * 0.12);
    } else if (state === 'happy') {
      ctx.moveTo(ex - rx * 1.0, ey + ry * 0.3);
      ctx.quadraticCurveTo(ex, ey - ry * 0.75, ex + rx * 1.0, ey + ry * 0.3);
    } else {
      const d = isNear ? 1 : -1;
      ctx.moveTo(ex - rx * 0.9 * d, ey - ry * 0.45);
      ctx.lineTo(ex + rx * 0.7 * d, ey);
      ctx.lineTo(ex - rx * 0.9 * d, ey + ry * 0.45);
    }
    ctx.stroke();
    return;
  }
  // open glossy eye
  ctx.beginPath();
  ell(ctx, ex, ey, rx + ow * 0.45, ry + ow * 0.45, 0);
  ctx.fillStyle = ol;
  ctx.fill();
  const lx = (st.look || 0) * rx * 0.12;
  const g = ctx.createLinearGradient(ex, ey - ry, ex, ey + ry);
  g.addColorStop(0, darken(pal.eye, 0.55));
  g.addColorStop(0.45, pal.eye);
  g.addColorStop(1, lighten(pal.eye, 0.5));
  ctx.beginPath();
  ell(ctx, ex + lx * 0.5, ey + ry * 0.03, rx * 0.93, ry * 0.94, 0);
  ctx.fillStyle = g;
  ctx.fill();
  // pupil
  ctx.beginPath();
  ell(ctx, ex + lx + rx * 0.08, ey + ry * 0.02, rx * 0.46, ry * 0.58, 0);
  ctx.fillStyle = '#1b0e24';
  ctx.fill();
  // lower glow arc
  ctx.beginPath();
  ctx.ellipse(ex + lx, ey + ry * 0.1, rx * 0.62, ry * 0.62, 0, 0.35, Math.PI - 0.35);
  ctx.strokeStyle = rgba(lighten(pal.eye, 0.75), 0.75);
  ctx.lineWidth = Math.max(0.6, rx * 0.16);
  ctx.lineCap = 'round';
  ctx.stroke();
  // highlights
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ell(ctx, ex + lx + rx * 0.22, ey - ry * 0.34, rx * 0.4, ry * 0.3, -0.35);
  ctx.fill();
  ctx.beginPath();
  circ(ctx, ex + lx - rx * 0.3, ey + ry * 0.36, rx * 0.17);
  ctx.fill();
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  circ(ctx, ex + lx + rx * 0.42, ey + ry * 0.12, rx * 0.08);
  ctx.fill();
  ctx.globalAlpha = 1;
  // lids (sad droop / sick heavy / angry)
  const li = st.lidIn || 0, lo = st.lidOut || 0;
  if (li > 0.01 || lo > 0.01) {
    const L = isNear ? lo : li, R = isNear ? li : lo; // outer side of near eye = left
    const yL = ey - ry - ow + (2 * ry + ow) * L, yR = ey - ry - ow + (2 * ry + ow) * R;
    ctx.save();
    ctx.beginPath();
    ell(ctx, ex, ey, rx + ow * 0.6, ry + ow * 0.6, 0);
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(ex - rx * 1.6, ey - ry * 2);
    ctx.lineTo(ex + rx * 1.6, ey - ry * 2);
    ctx.lineTo(ex + rx * 1.6, yR);
    ctx.quadraticCurveTo(ex, (yL + yR) / 2 + ry * 0.12, ex - rx * 1.6, yL);
    ctx.closePath();
    ctx.fillStyle = skin;
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    const ix = rx * 1.05;
    const yl2 = lerp(yR, yL, (ix + rx * 1.6) / (rx * 3.2)), yr2 = lerp(yL, yR, (ix + rx * 1.6) / (rx * 3.2));
    ctx.moveTo(ex - ix, yl2);
    ctx.quadraticCurveTo(ex, (yL + yR) / 2 + ry * 0.12, ex + ix, yr2);
    ctx.strokeStyle = ol;
    ctx.lineWidth = ow * 0.95;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

function drawBrow(ctx, x, y, w, tilt, color, lw, bushy) {
  // tilt > 0 : inner (right side for near eye) raised -> sad ; tilt < 0 angry
  ctx.beginPath();
  if (bushy) {
    ctx.moveTo(x - w, y + tilt * w * 0.4 + w * 0.15);
    ctx.quadraticCurveTo(x - w * 0.3, y - w * 0.45, x + w, y - tilt * w * 0.4);
    ctx.quadraticCurveTo(x, y - w * 0.05, x - w, y + tilt * w * 0.4 + w * 0.15);
    ctx.closePath();
    ctx.strokeStyle = 'rgba(120,100,90,0.55)';
    ctx.lineWidth = lw * 0.9;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fill();
  } else {
    ctx.moveTo(x - w, y + tilt * w * 0.45);
    ctx.quadraticCurveTo(x, y - w * 0.25, x + w, y - tilt * w * 0.45);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

// ---------------------------------------------------------------------------
// drawDragon
// ---------------------------------------------------------------------------
export function drawDragon(ctx, x, y, opts) {
  const o = opts || {};
  const el = PALETTES[o.element] ? o.element : 'fire';
  const stage = STAGE_P[o.stage] ? o.stage : 'hatchling';
  const P = STAGE_P[stage];
  const elder = stage === 'elder';
  const pal = getPal(el, !!o.shiny, elder);
  const t = +o.t || 0;
  const sc = o.scale > 0 ? o.scale : 1;
  const face = o.facing === -1 ? -1 : 1;
  const pose = o.pose || 'idle';
  const mood = o.mood || 'neutral';
  const S = P.h / 92; // size factor
  const ow = stage === 'hatchling' ? 1.9 : stage === 'youngling' ? 2.05 : 2.25;

  // ---- animation state ----
  let breath = Math.sin(t * 2.4);
  let ox = 0, rot = 0, hover = 0, bounce = 0;
  let headDX = 0, headDY = 0, headRot = 0, mouth = 0, mouthType = 'smile';
  let eyeState = 'open', lidIn = 0, lidOut = 0, brow = 0, showBrow = false, look = 0;
  let wingA = Math.sin(t * 2.6) * 0.05, wingK = 1, wingFold = 0;
  let tailSw = Math.sin(t * 1.7);
  let legMode = 'stand', walkPh = 0, lay = false;
  let blush = mood === 'happy' ? 0.85 : 0.55;
  let sweat = false, tear = false;
  const blinking = (t % 4.1) < 0.13 || ((t + 1.3) % 9.7) < 0.11;

  switch (pose) {
    case 'walk':
      walkPh = t * 9;
      bounce = Math.abs(Math.sin(walkPh)) * 2.4 * Math.max(0.6, S);
      legMode = 'walk';
      tailSw = Math.sin(t * 4.5);
      wingA = Math.sin(t * 9) * 0.06;
      rot = Math.sin(walkPh * 2) * 0.015;
      break;
    case 'sleep':
      breath = Math.sin(t * 1.5);
      lay = true;
      eyeState = 'closed';
      wingFold = 1;
      tailSw = Math.sin(t * 0.8) * 0.4;
      legMode = 'none';
      mouthType = 'sleep';
      break;
    case 'eat': {
      const chomp = Math.max(0, Math.sin(t * 13));
      mouth = 0.25 + chomp * 0.75;
      mouthType = 'open';
      headDY = (2 + chomp * 1.6) * S + 1;
      headDX = 1.5 * S;
      headRot = 0.08;
      look = 1;
      break;
    }
    case 'happy':
      bounce = Math.abs(Math.sin(t * 7)) * (4 + 3 * S);
      eyeState = 'happy';
      mouth = 0.65; mouthType = 'grin';
      wingA = Math.sin(t * 14) * 0.2 - 0.1;
      tailSw = Math.sin(t * 7);
      blush = 0.95;
      break;
    case 'attack': {
      const ph = (t * 1.6) % 1;
      const lunge = ph < 0.22 ? 1 - Math.pow(1 - ph / 0.22, 3) : Math.max(0, 1 - (ph - 0.22) / 0.6);
      ox = lunge * 7 * Math.max(0.6, S);
      rot = lunge * 0.07;
      headDX = lunge * 3 * S;
      headRot = -lunge * 0.06;
      mouth = 0.35 + lunge * 0.65; mouthType = 'roar';
      lidIn = 0.28; showBrow = true; brow = -1;
      wingA = -0.15 - lunge * 0.2;
      tailSw = Math.sin(t * 3) * 0.5 + lunge;
      break;
    }
    case 'hurt': {
      const shake = Math.sin(t * 42) * 0.9;
      ox = -3 * Math.max(0.6, S) + shake;
      rot = -0.09;
      headRot = -0.1;
      eyeState = 'squint';
      mouthType = 'wobble';
      wingA = 0.12;
      tear = true;
      break;
    }
    case 'fly':
      hover = (13 + 9 * S) + Math.sin(t * 3.2) * 3;
      wingK = Math.cos(t * 9.5);
      wingA = -0.15 + Math.sin(t * 9.5) * 0.12;
      legMode = 'dangle';
      rot = -0.05 + Math.sin(t * 3.2) * 0.02;
      tailSw = Math.sin(t * 2.2);
      break;
    default:
      break;
  }
  if (eyeState === 'open' && pose !== 'attack') {
    if (mood === 'sad') { lidOut = 0.38; lidIn = 0.08; showBrow = true; brow = 1; if (pose === 'idle' || pose === 'walk') mouthType = 'frown'; tear = tear || false; }
    else if (mood === 'sick') { lidIn = 0.45; lidOut = 0.5; if (pose === 'idle' || pose === 'walk') mouthType = 'wavy'; sweat = true; blush = 0.6; }
  }
  if (eyeState === 'open' && blinking) eyeState = 'closed';
  if (mood === 'sick' && pose === 'hurt') sweat = true;

  // ---- rig ----
  const hr = P.hr, bw = P.bw, bh = P.bh * (1 + 0.025 * breath);
  const sink = lay ? P.leg + P.bh * 0.12 : 0;
  const bx = -bw * 0.18;
  const by = -(P.leg + P.bh * 0.86) + sink - breath * 0.25;
  let hx = bx + bw * 0.5 + P.neck * 0.62 + hr * 0.25;
  let hy = -P.h + hr + P.hornUp - breath * 0.55;
  if (lay) {
    hx = bx + bw * 0.62 + hr * 0.62 + P.neck * 0.3;
    hy = -hr * 0.9 - (stage === 'hatchling' ? 0 : 1);
    headRot = 0.08;
  }
  hx += headDX; hy += headDY;

  ctx.save();
  ctx.translate(x, y);
  // ground shadow
  if (o.shadow !== false) {
    const k = 1 - Math.min(0.55, hover / 55);
    softShadow(ctx, -bw * 0.1 * face * sc, 0, (bw * 1.25 + P.tail * 0.3 + 4) * sc * k, (4 + bw * 0.18) * sc * k, 0.3 * (0.6 + 0.4 * k));
  }
  ctx.scale(face * sc, sc);
  ctx.translate(ox, -hover - bounce);
  if (rot) ctx.rotate(rot);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // elder aura
  if (elder) {
    const pr = 0.85 + 0.15 * Math.sin(t * 1.8);
    const ag = ctx.createRadialGradient(bx + 6, -P.h * 0.5, 4, bx + 6, -P.h * 0.5, P.h * 0.72 * pr);
    ag.addColorStop(0, rgba(pal.glow, 0.32));
    ag.addColorStop(0.6, rgba(pal.glow, 0.12));
    ag.addColorStop(1, rgba(pal.glow, 0));
    ctx.fillStyle = ag;
    ctx.beginPath();
    circ(ctx, bx + 6, -P.h * 0.5, P.h * 0.72 * pr);
    ctx.fill();
  }

  const nub = stage === 'hatchling';
  const wingSize = P.wing * (pose === 'fly' ? 1.05 : 1);
  const shoulderX = bx + bw * 0.12, shoulderY = by - bh * 0.62;
  const foldA = wingFold ? 0.55 : 0;
  const foldK = wingFold ? 0.55 : 1;

  // far wing
  drawWing(ctx, shoulderX + bw * 0.28, shoulderY - bh * 0.12, wingSize * 0.86, wingA * 1.1 + foldA - 0.12, wingK * foldK, pal, ow, el, true, nub);

  // legs geometry
  const thR = bw * 0.36 + 1, thF = bw * 0.28 + 1;
  const hipR = [bx - bw * 0.42, by + bh * 0.32];
  const hipF = [bx + bw * 0.46, by + bh * 0.42];
  const stride = 3 + bw * 0.12, lift = 1.5 + P.leg * 0.25;
  const footPos = (hip, phase, farOff) => {
    if (legMode === 'dangle') {
      const sw = Math.sin(t * 3.2 + phase) * 1.2;
      return [hip[0] - 1.5 + sw + farOff, hip[1] + P.leg * 0.95 + thR * 0.3];
    }
    let dx = 0, dy = 0;
    if (legMode === 'walk') {
      dx = Math.sin(walkPh + phase) * stride;
      dy = -Math.max(0, Math.cos(walkPh + phase)) * lift;
    }
    return [hip[0] + 0.5 + dx + farOff, dy + (farOff ? -1.2 : 0) + bounce * 0];
  };
  const legFill = pal.body, legFar = darken(pal.body, 0.2);
  const clawC = pal.horn;
  if (legMode !== 'none') {
    const fo = bw * 0.16;
    drawLeg(ctx, [hipR[0] + fo, hipR[1] - 1], footPos(hipR, Math.PI, fo), thR, legFar, darken(pal.outline, 0.1), ow, darken(clawC, 0.15), null, 0);
    drawLeg(ctx, [hipF[0] + fo, hipF[1] - 1], footPos(hipF, 0, fo), thF, legFar, darken(pal.outline, 0.1), ow, darken(clawC, 0.15), null, 0);
  }

  // tail geometry (behind body)
  const tb = [bx - bw * 0.62, by + bh * 0.3];
  const tl = P.tail;
  const sw = tailSw * (2 + tl * 0.12);
  let tp1, tp2, tp3;
  if (lay) {
    tp1 = [tb[0] - tl * 0.4, tb[1] + bh * 0.5];
    tp2 = [tb[0] - tl * 0.75, -bh * 0.1];
    tp3 = [tb[0] - tl * 0.95 + sw * 0.3, -bh * 0.35 - tl * 0.12 + sw * 0.2];
  } else {
    tp1 = [tb[0] - tl * 0.35, tb[1] + bh * 0.55];
    tp2 = [tb[0] - tl * 0.8, Math.min(-1.5, tb[1] + bh * 0.45) + sw * 0.25];
    tp3 = [tb[0] - tl * 1.0 + Math.abs(sw) * 0.2, tb[1] - bh * 0.15 - tl * 0.3 + sw];
  }
  const tailW0 = bh * 1.05, tailW1 = Math.max(1.6, bh * 0.16);
  const tailInfo = {};

  // spikes along back (behind body)
  const spikeStyle = el === 'water' ? 'fin' : el === 'nature' ? 'leaf' : el === 'storm' ? 'storm' : 'fire';
  const spikeFill = el === 'fire' ? pal.accent : el === 'water' ? pal.membrane : el === 'nature' ? pal.accent : pal.accent;
  const spikeOl = outlineOf(darken(spikeFill, 0.25));
  if (P.spikes) {
    const n = P.spikes + 1;
    for (let i = 0; i < n; i++) {
      const th = Math.PI * (0.52 + i * (0.42 / (n - 1)));
      const nx = Math.cos(th), ny = -Math.sin(th);
      const px = bx + bw * nx * 0.92, py = by + bh * ny * 0.95;
      const s = (3 + S * 6.5) * (i === 0 || i === n - 1 ? 0.75 : 1);
      drawSpike(ctx, px, py, nx * 0.6 - 0.25, ny, s, spikeStyle, spikeFill, spikeOl, ow * 0.85);
    }
    // a couple along tail
    for (let i = 0; i < 2; i++) {
      cub(tb, tp1, tp2, tp3, 0.22 + i * 0.22, _cb);
      const len = Math.hypot(_cb[2], _cb[3]) || 1;
      let nx = _cb[3] / len, ny = -_cb[2] / len;
      if (ny > 0) { nx = -nx; ny = -ny; }
      const wHere = lerp(tailW0, tailW1, 0.22 + i * 0.22) * 0.45;
      drawSpike(ctx, _cb[0] + nx * wHere, _cb[1] + ny * wHere, nx, ny, (2.5 + S * 5) * (1 - i * 0.25), spikeStyle, spikeFill, spikeOl, ow * 0.85);
    }
  }

  // neck geometry
  const n0 = [bx + bw * 0.42, by - bh * 0.35];
  const n3 = [hx - hr * 0.3, hy + hr * 0.45];
  const n1 = [n0[0] + bw * 0.25, lerp(n0[1], n3[1], 0.35)];
  const n2 = [n3[0] - hr * 0.1, lerp(n0[1], n3[1], 0.7)];
  const neckW0 = bw * 0.82, neckW1 = hr * 0.95;

  // body group (tail + body + neck) as one silhouette
  const bodyFill = bodyGrad(ctx, bx + bw * 0.1, by - bh * 0.2, Math.max(bw, bh) * 1.35, pal.body, pal.bodyDark);
  const bodyShapes = [
    (c) => tubePath(c, tb, tp1, tp2, tp3, tailW0, tailW1, 14, tailInfo, 0.8),
    (c) => ell(c, bx, by, bw, bh, -0.08),
  ];
  if (P.neck > 0 && !lay) bodyShapes.push((c) => tubePath(c, n0, n1, n2, n3, neckW0, neckW1, 8));
  union(ctx, bodyShapes, bodyFill, pal.outline, ow);

  // belly
  ctx.save();
  ctx.beginPath();
  ell(ctx, bx, by, bw, bh, -0.08);
  if (P.neck > 0 && !lay) tubePath(ctx, n0, n1, n2, n3, neckW0, neckW1, 8);
  ctx.clip();
  const bellyG = ctx.createLinearGradient(0, by - bh, 0, by + bh);
  bellyG.addColorStop(0, lighten(pal.belly, 0.25));
  bellyG.addColorStop(1, pal.belly);
  ctx.fillStyle = bellyG;
  ctx.beginPath();
  ell(ctx, bx + bw * 0.42, by + bh * 0.22, bw * 0.58, bh * 0.82, -0.35);
  if (P.neck > 0 && !lay) {
    // belly strip up the front of the neck
    tubePath(ctx, [n0[0] + bw * 0.25, n0[1] + bh * 0.4], [n1[0] + neckW0 * 0.32, n1[1]], [n2[0] + neckW1 * 0.3, n2[1]], [n3[0] + neckW1 * 0.3, n3[1]], neckW0 * 0.5, neckW1 * 0.45, 8);
  }
  ctx.fill();
  if (stage !== 'hatchling') {
    // belly plate stripes
    ctx.strokeStyle = rgba(pal.bellyDark, 0.9);
    ctx.lineWidth = ow * 0.6;
    ctx.beginPath();
    const cnt = stage === 'youngling' ? 2 : 3;
    for (let i = 0; i < cnt; i++) {
      const yy = by - bh * 0.15 + i * bh * 0.32;
      ctx.moveTo(bx + bw * 0.05 + i * 1.5, yy);
      ctx.quadraticCurveTo(bx + bw * 0.5, yy + bh * 0.16, bx + bw * 0.98, yy - bh * 0.12);
    }
    ctx.stroke();
  }
  // element markings on body
  if (el === 'storm') {
    ctx.beginPath();
    boltPath(ctx, bx - bw * 0.35, by - bh * 0.25, bh * 0.42, 0.4);
    ctx.fillStyle = pal.accent;
    ctx.fill();
    ctx.lineWidth = ow * 0.5;
    ctx.strokeStyle = outlineOf(darken(pal.accent, 0.3));
    ctx.stroke();
  } else if (el === 'water' || el === 'nature' || el === 'fire') {
    ctx.fillStyle = rgba(el === 'nature' ? darken(pal.body, 0.18) : lighten(pal.spot, 0.2), el === 'fire' ? 0.55 : 0.7);
    ctx.beginPath();
    ell(ctx, bx - bw * 0.45, by - bh * 0.35, bw * 0.13, bh * 0.1, 0.3);
    ell(ctx, bx - bw * 0.22, by - bh * 0.52, bw * 0.09, bh * 0.07, 0.2);
    ell(ctx, bx - bw * 0.62, by - bh * 0.05, bw * 0.08, bh * 0.07, 0.2);
    ctx.fill();
  }
  if (elder) {
    // glowing wisdom runes
    const gl = 0.55 + 0.35 * Math.sin(t * 2.2);
    ctx.fillStyle = rgba(lighten(pal.glow, 0.3), gl);
    ctx.beginPath();
    circ(ctx, bx - bw * 0.15, by - bh * 0.62, 1.6);
    circ(ctx, bx - bw * 0.38, by - bh * 0.48, 1.3);
    circ(ctx, bx - bw * 0.58, by - bh * 0.28, 1.1);
    ctx.fill();
  }
  // rim light on top of body
  ctx.beginPath();
  ctx.ellipse(bx, by, bw * 0.9, bh * 0.88, -0.08, Math.PI * 1.12, Math.PI * 1.6);
  ctx.strokeStyle = rgba('#ffffff', 0.35);
  ctx.lineWidth = ow * 0.9;
  ctx.stroke();
  ctx.restore();

  // tail tip
  drawTailTip(ctx, el, tailInfo, 3 + tl * 0.13, pal, ow, t);

  // near legs
  if (legMode !== 'none') {
    drawLeg(ctx, hipR, footPos(hipR, 0, 0), thR, legFill, pal.outline, ow, clawC, null, bw * 0.4, 0);
    drawLeg(ctx, hipF, footPos(hipF, Math.PI, 0), thF, legFill, pal.outline, ow, clawC, null, 0, 0);
  } else {
    // tucked paws while sleeping
    ctx.beginPath();
    ell(ctx, bx + bw * 0.55, -thF * 0.38, thF * 0.7, thF * 0.4, 0);
    fillStroke(ctx, pal.body, pal.outline, ow);
  }

  // near wing
  drawWing(ctx, shoulderX, shoulderY, wingSize, wingA + foldA, wingK * foldK, pal, ow, el, false, nub);

  // ---- head ----
  ctx.save();
  ctx.translate(hx, hy);
  if (headRot) ctx.rotate(headRot);
  const hX = 0, hY = 0;
  const sn = P.snout;
  const mrx = hr * (0.5 + 0.28 * sn), mry = hr * (0.44 + 0.04 * sn);
  const mx = hX + hr * (0.42 + 0.42 * sn), my = hY + hr * (0.36 + 0.04 * sn);

  // horns (behind head)
  const hornShape = (bx0, by0, L, w0, far) => {
    const p0 = [bx0, by0];
    const p1 = [bx0 + L * 0.02, by0 - L * 0.5];
    const p2 = [bx0 - L * 0.3, by0 - L * 0.98];
    const p3 = [bx0 - L * 0.92, by0 - L * 1.02];
    const fill = far ? darken(pal.horn, 0.12) : pal.horn;
    ctx.beginPath();
    tubePath(ctx, p0, p1, p2, p3, w0, Math.max(1.2, w0 * 0.18), 10);
    const hg = ctx.createLinearGradient(p0[0], p0[1], p3[0], p3[1]);
    hg.addColorStop(0, far ? darken(pal.hornDark, 0.1) : pal.hornDark);
    hg.addColorStop(0.55, fill);
    hg.addColorStop(1, lighten(fill, 0.4));
    fillStroke(ctx, hg, pal.hornOutline, ow * 0.9);
    if (P.horn >= 3) {
      ctx.save();
      ctx.beginPath();
      tubePath(ctx, p0, p1, p2, p3, w0, Math.max(1.2, w0 * 0.18), 10);
      ctx.clip();
      ctx.strokeStyle = rgba(pal.hornDark, 0.8);
      ctx.lineWidth = ow * 0.5;
      ctx.beginPath();
      for (let i = 1; i <= (P.horn >= 4 ? 4 : 2); i++) {
        cub(p0, p1, p2, p3, 0.12 + i * 0.13, _cb);
        const len = Math.hypot(_cb[2], _cb[3]) || 1;
        const nx = -_cb[3] / len, ny = _cb[2] / len;
        ctx.moveTo(_cb[0] - nx * w0, _cb[1] - ny * w0);
        ctx.lineTo(_cb[0] + nx * w0, _cb[1] + ny * w0);
      }
      ctx.stroke();
      ctx.restore();
    }
  };
  const hornL = [0, hr * 0.5, hr * 0.85, hr * 1.05, hr * 1.2][P.horn];
  const hornW = [0, hr * 0.42, hr * 0.42, hr * 0.44, hr * 0.46][P.horn];
  if (P.horn > 0) {
    hornShape(hX + hr * 0.3, hY - hr * 0.8, hornL * 0.78, hornW * 0.82, true);
    hornShape(hX - hr * 0.28, hY - hr * 0.66, hornL, hornW, false);
  }

  // ear frill / element ear (behind head)
  {
    const ex = hX - hr * 0.68, ey = hY - hr * 0.28;
    const es = hr * (stage === 'hatchling' ? 0.48 : 0.58);
    if (el === 'water') {
      // fin frill with spines
      ctx.beginPath();
      ctx.moveTo(ex + es * 0.3, ey - es * 0.6);
      ctx.quadraticCurveTo(ex - es * 0.6, ey - es * 1.4, ex - es * 1.25, ey - es * 0.85);
      ctx.quadraticCurveTo(ex - es * 0.9, ey - es * 0.55, ex - es * 1.35, ey - es * 0.15);
      ctx.quadraticCurveTo(ex - es * 0.9, ey + es * 0.05, ex - es * 1.1, ey + es * 0.55);
      ctx.quadraticCurveTo(ex - es * 0.3, ey + es * 0.5, ex + es * 0.2, ey + es * 0.45);
      ctx.closePath();
      fillStroke(ctx, pal.membrane, pal.wingOutline, ow * 0.85);
      ctx.beginPath();
      ctx.moveTo(ex, ey); ctx.lineTo(ex - es * 1.15, ey - es * 0.8);
      ctx.moveTo(ex, ey); ctx.lineTo(ex - es * 1.25, ey - es * 0.15);
      ctx.moveTo(ex, ey); ctx.lineTo(ex - es * 1.0, ey + es * 0.48);
      ctx.strokeStyle = rgba(pal.wing, 0.8);
      ctx.lineWidth = ow * 0.6;
      ctx.stroke();
    } else if (el === 'nature') {
      drawLeaf(ctx, ex + es * 0.3, ey, -Math.PI * 0.82, es * 1.65, es * 0.52, pal.accent, outlineOf(darken(pal.accent, 0.3)), ow * 0.85);
      if (stage !== 'hatchling') drawLeaf(ctx, ex + es * 0.3, ey + es * 0.2, -Math.PI * 0.98, es * 1.2, es * 0.4, darken(pal.accent, 0.1), outlineOf(darken(pal.accent, 0.3)), ow * 0.8);
    } else if (el === 'storm') {
      ctx.beginPath();
      ctx.moveTo(ex + es * 0.3, ey - es * 0.5);
      ctx.lineTo(ex - es * 0.55, ey - es * 1.15);
      ctx.lineTo(ex - es * 0.45, ey - es * 0.55);
      ctx.lineTo(ex - es * 1.25, ey - es * 0.6);
      ctx.lineTo(ex - es * 0.55, ey + es * 0.05);
      ctx.lineTo(ex + es * 0.3, ey + es * 0.4);
      ctx.closePath();
      fillStroke(ctx, pal.body, pal.outline, ow * 0.85);
      ctx.beginPath();
      ctx.moveTo(ex + es * 0.1, ey - es * 0.25);
      ctx.lineTo(ex - es * 0.4, ey - es * 0.6);
      ctx.lineTo(ex - es * 0.35, ey - es * 0.25);
      ctx.lineTo(ex - es * 0.8, ey - es * 0.3);
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = ow * 0.7;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(ex + es * 0.4, ey - es * 0.55);
      ctx.quadraticCurveTo(ex - es * 0.4, ey - es * 1.05, ex - es * 1.15, ey - es * 0.95);
      ctx.quadraticCurveTo(ex - es * 0.55, ey - es * 0.15, ex + es * 0.2, ey + es * 0.45);
      ctx.closePath();
      fillStroke(ctx, pal.body, pal.outline, ow * 0.85);
      ctx.beginPath();
      ctx.moveTo(ex + es * 0.15, ey - es * 0.4);
      ctx.quadraticCurveTo(ex - es * 0.35, ey - es * 0.75, ex - es * 0.85, ey - es * 0.8);
      ctx.quadraticCurveTo(ex - es * 0.4, ey - es * 0.2, ex + es * 0.05, ey + es * 0.15);
      ctx.closePath();
      ctx.fillStyle = mix(pal.cheek, pal.belly, 0.4);
      ctx.fill();
    }
  }

  // head silhouette
  const headFill = bodyGrad(ctx, hX + hr * 0.15, hY, hr * 1.25, pal.body, pal.bodyDark, 0.36);
  const headShape = (c) => { circ(c, hX, hY, hr); ell(c, mx, my, mrx, mry, -0.05); };
  union(ctx, [headShape], headFill, pal.outline, ow);
  // jaw/underside lighter + rim light
  ctx.save();
  ctx.beginPath();
  headShape(ctx);
  ctx.clip();
  ctx.fillStyle = rgba(pal.belly, 0.9);
  ctx.beginPath();
  ell(ctx, mx - hr * 0.15, my + mry * 0.95, mrx * 1.15, mry * 0.48, -0.08);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(hX, hY, hr * 0.84, Math.PI * 1.08, Math.PI * 1.55);
  ctx.strokeStyle = rgba('#ffffff', 0.45);
  ctx.lineWidth = ow * 1.1;
  ctx.stroke();
  // storm forehead bolt / nature freckles
  if (el === 'storm') {
    ctx.beginPath();
    boltPath(ctx, hX - hr * 0.35, hY - hr * 0.55, hr * 0.2, 0.25);
    ctx.fillStyle = pal.accent;
    ctx.fill();
  }
  ctx.restore();

  // near horn after head? no — near horn sits at back-top, draw over head edge for depth

  // hatchling eggshell cap
  if (stage === 'hatchling' && pose !== 'attack') {
    ctx.save();
    ctx.translate(hX - hr * 0.12, hY - hr * 0.78);
    ctx.rotate(-0.22);
    const w = hr * 0.78, h = hr * 0.55;
    ctx.beginPath();
    ctx.moveTo(-w, 0);
    ctx.bezierCurveTo(-w * 0.95, -h * 1.25, w * 0.95, -h * 1.25, w, 0);
    const zz = 6;
    for (let i = 1; i <= zz; i++) {
      const xx = w - (2 * w * i) / zz;
      ctx.lineTo(xx + w / zz, i % 2 ? h * 0.35 : -h * 0.05);
      ctx.lineTo(xx, i % 2 ? -h * 0.05 : h * 0.35);
    }
    ctx.closePath();
    const eg = ctx.createLinearGradient(-w, -h, w, h * 0.4);
    eg.addColorStop(0, lighten(pal.egg, 0.75));
    eg.addColorStop(1, lighten(pal.egg, 0.35));
    fillStroke(ctx, eg, outlineOf(pal.eggDark), ow * 0.85);
    ctx.fillStyle = rgba(pal.egg, 0.7);
    ctx.beginPath();
    circ(ctx, -w * 0.3, -h * 0.5, h * 0.18);
    circ(ctx, w * 0.35, -h * 0.35, h * 0.13);
    ctx.fill();
    ctx.restore();
  }

  // nature flower
  if (el === 'nature' && stage !== 'hatchling') {
    const fx = hX - hr * 0.42, fy = hY - hr * 0.62, fr = hr * 0.14;
    ctx.fillStyle = pal.accent2;
    ctx.strokeStyle = outlineOf(pal.accent2);
    ctx.lineWidth = ow * 0.5;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 + 0.3;
      circ(ctx, fx + Math.cos(a) * fr, fy + Math.sin(a) * fr, fr * 0.75);
    }
    ctx.stroke();
    ctx.fill();
    ctx.beginPath();
    circ(ctx, fx, fy, fr * 0.6);
    ctx.fillStyle = '#ffe36a';
    ctx.fill();
  }

  // ---- face ----
  const skin = pal.body;
  const eyeK = stage === 'hatchling' ? 1.12 : stage === 'youngling' ? 1.06 : 1;
  const erx = hr * 0.28 * eyeK, ery = hr * 0.37 * eyeK;
  const e1x = hX + hr * 0.04, e1y = hY - hr * 0.04;
  const e2x = hX + hr * (0.64 + 0.1 * sn), e2y = hY - hr * 0.08;
  const est = { state: eyeState, lidIn, lidOut, look };
  // blush
  if (blush > 0) {
    ctx.fillStyle = mood === 'sick' ? rgba('#9bd14f', 0.55) : rgba(pal.cheek, 0.38 * blush + 0.12);
    ctx.beginPath();
    ell(ctx, hX + hr * 0.02, hY + hr * 0.4, hr * 0.22, hr * 0.13, 0);
    ell(ctx, e2x + hr * 0.08, hY + hr * 0.34, hr * 0.13, hr * 0.1, 0);
    ctx.fill();
  }
  drawDragonEye(ctx, e2x, e2y, erx * 0.78, ery * 0.94, est, pal, skin, ow, false, t);
  drawDragonEye(ctx, e1x, e1y, erx, ery, est, pal, skin, ow, true, t);
  if (showBrow || elder) {
    const bc = elder ? '#fbf6ee' : outlineOf(pal.bodyDark);
    const bwid = erx * (elder ? 1.25 : 1.0);
    drawBrow(ctx, e1x, e1y - ery - hr * 0.12, bwid, brow * 0.8, bc, ow, elder);
    drawBrow(ctx, e2x, e2y - ery * 0.94 - hr * 0.1, bwid * 0.8, -brow * 0.8, bc, ow, elder);
  }
  // nostrils
  ctx.fillStyle = outlineOf(pal.bodyDark);
  ctx.beginPath();
  ell(ctx, mx + mrx * 0.62, my - mry * 0.22, hr * 0.045, hr * 0.06, 0.3);
  ell(ctx, mx + mrx * 0.3, my - mry * 0.32, hr * 0.035, hr * 0.05, 0.3);
  ctx.fill();
  // mouth
  const mol = outlineOf(pal.bodyDark);
  const m0x = mx - mrx * 0.35, m0y = my + mry * 0.32;
  const m1x = mx + mrx * 0.62, m1y = my + mry * 0.2;
  ctx.lineCap = 'round';
  if (mouthType === 'open' || mouthType === 'grin' || mouthType === 'roar') {
    const a = mouth;
    const depth = mry * (0.35 + a * 0.75);
    ctx.beginPath();
    ctx.moveTo(m0x, m0y);
    ctx.quadraticCurveTo((m0x + m1x) / 2, m0y + mry * 0.18, m1x, m1y);
    ctx.quadraticCurveTo(m1x - mrx * 0.15, m1y + depth * 0.9, (m0x + m1x) / 2, m0y + depth);
    ctx.quadraticCurveTo(m0x - mrx * 0.05, m0y + depth * 0.7, m0x, m0y);
    ctx.closePath();
    ctx.fillStyle = '#7a1f3a';
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#ff7f9c';
    ctx.beginPath();
    ell(ctx, (m0x + m1x) / 2 - mrx * 0.05, m0y + depth * 0.95, mrx * 0.42, depth * 0.45, 0);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = mol;
    ctx.lineWidth = ow * 0.85;
    ctx.stroke();
    if (mouthType === 'roar' || (P.horn >= 2 && mouthType !== 'grin')) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      const f1 = lerp(m0x, m1x, 0.28), f2 = lerp(m0x, m1x, 0.78);
      const fy1 = m0y + mry * 0.08, fy2 = lerp(m0y, m1y, 0.78) + mry * 0.06;
      const fs = hr * 0.09;
      ctx.moveTo(f1 - fs, fy1); ctx.lineTo(f1, fy1 + fs * 1.7); ctx.lineTo(f1 + fs, fy1);
      ctx.moveTo(f2 - fs, fy2); ctx.lineTo(f2, fy2 + fs * 1.6); ctx.lineTo(f2 + fs, fy2);
      ctx.fill();
    }
  } else {
    ctx.beginPath();
    ctx.strokeStyle = mol;
    ctx.lineWidth = ow * 0.85;
    if (mouthType === 'frown') {
      ctx.moveTo(m0x + mrx * 0.15, m0y + mry * 0.25);
      ctx.quadraticCurveTo((m0x + m1x) / 2, m0y - mry * 0.05, m1x - mrx * 0.1, m1y + mry * 0.25);
    } else if (mouthType === 'wavy' || mouthType === 'wobble') {
      const n = 4;
      ctx.moveTo(m0x + mrx * 0.1, m0y + mry * 0.12);
      for (let i = 1; i <= n; i++) {
        const xx = lerp(m0x + mrx * 0.1, m1x - mrx * 0.1, i / n);
        const yy = lerp(m0y, m1y, i / n) + mry * 0.12 + (i % 2 ? -1 : 1) * mry * 0.1;
        ctx.lineTo(xx, yy);
      }
    } else if (mouthType === 'sleep') {
      ctx.moveTo(m0x + mrx * 0.2, m0y + mry * 0.1);
      ctx.quadraticCurveTo((m0x + m1x) / 2, m0y + mry * 0.25, m1x - mrx * 0.15, m1y + mry * 0.08);
    } else {
      // cute smile with a tiny cheek curl
      const happyK = mood === 'happy' ? 1.4 : 1;
      ctx.moveTo(m0x - mrx * 0.08, m0y - mry * 0.08);
      ctx.quadraticCurveTo(m0x, m0y + mry * 0.08, m0x + mrx * 0.08, m0y + mry * 0.02);
      ctx.moveTo(m0x + mrx * 0.02, m0y + mry * 0.04);
      ctx.quadraticCurveTo((m0x + m1x) / 2, m0y + mry * 0.32 * happyK, m1x, m1y);
    }
    ctx.stroke();
  }

  // elder whiskers & beard
  if (elder) {
    const sway = Math.sin(t * 1.6) * 2;
    ctx.strokeStyle = '#fbf3e4';
    ctx.lineWidth = ow * 0.9;
    ctx.beginPath();
    ctx.moveTo(mx + mrx * 0.35, my - mry * 0.05);
    ctx.bezierCurveTo(mx + mrx * 0.9, my + mry * 0.2, mx + mrx * 0.3, my + mry * 1.6, mx + mrx * 0.9 + sway, my + mry * 2.4);
    ctx.moveTo(mx - mrx * 0.1, my - mry * 0.1);
    ctx.bezierCurveTo(mx - mrx * 0.7, my + mry * 0.2, mx - mrx * 0.2, my + mry * 1.4, mx - mrx * 0.8 + sway, my + mry * 2.1);
    ctx.stroke();
    // fluffy beard tufts under the chin
    const cx0 = mx - mrx * 0.2, cy0 = my + mry * 0.7;
    const bl = mry * 1.5, sw2 = sway * 0.05;
    union(ctx, [
      (c) => leafPath(c, cx0 - mrx * 0.3, cy0, Math.PI * 0.62 + sw2, bl * 0.85, bl * 0.3),
      (c) => leafPath(c, cx0 + mrx * 0.3, cy0, Math.PI * 0.42 + sw2, bl * 0.8, bl * 0.28),
      (c) => leafPath(c, cx0, cy0 - mry * 0.1, Math.PI * 0.52 + sw2, bl * 1.1, bl * 0.34),
      (c) => ell(c, cx0, cy0 + mry * 0.1, mrx * 0.5, mry * 0.3, 0),
    ], '#fbf3e4', '#b9a98e', ow * 0.7);
    ctx.strokeStyle = 'rgba(185,169,142,0.6)';
    ctx.lineWidth = ow * 0.45;
    ctx.beginPath();
    ctx.moveTo(cx0 - mrx * 0.12, cy0 + mry * 0.3); ctx.lineTo(cx0 - mrx * 0.2, cy0 + bl * 0.65);
    ctx.moveTo(cx0 + mrx * 0.15, cy0 + mry * 0.3); ctx.lineTo(cx0 + mrx * 0.22, cy0 + bl * 0.6);
    ctx.stroke();
  }

  // sweat / tear
  if (sweat) {
    const sx2 = hX - hr * 0.55, sy2 = hY - hr * 0.35 + ((t * 0.6) % 1) * hr * 0.2;
    ctx.beginPath();
    ctx.moveTo(sx2, sy2 - hr * 0.22);
    ctx.quadraticCurveTo(sx2 + hr * 0.14, sy2, sx2, sy2 + hr * 0.08);
    ctx.quadraticCurveTo(sx2 - hr * 0.14, sy2, sx2, sy2 - hr * 0.22);
    fillStroke(ctx, '#bfefff', '#4a9cc9', ow * 0.5);
  }
  if (tear || mood === 'sad') {
    const ph = (t * 0.7) % 1;
    const tx2 = e1x - erx * 0.2, ty2 = e1y + ery * 0.9 + ph * hr * 0.35;
    ctx.globalAlpha = 1 - ph * 0.6;
    ctx.beginPath();
    ctx.moveTo(tx2, ty2 - hr * 0.13);
    ctx.quadraticCurveTo(tx2 + hr * 0.1, ty2 + hr * 0.02, tx2, ty2 + hr * 0.07);
    ctx.quadraticCurveTo(tx2 - hr * 0.1, ty2 + hr * 0.02, tx2, ty2 - hr * 0.13);
    fillStroke(ctx, '#bfefff', '#4a9cc9', ow * 0.45);
    ctx.globalAlpha = 1;
  }
  ctx.restore(); // head

  // shiny sparkles
  if (o.shiny) {
    for (let i = 0; i < 3; i++) {
      const a = Math.max(0, Math.sin(t * 2.6 + i * 2.1));
      const px = [hx + hr * 1.1, bx - bw * 0.9, hx - hr * 1.1][i];
      const py = [hy - hr * 0.9, by - bh * 1.1, hy + hr * 0.2][i];
      sparkle(ctx, px, py, (2.2 + S * 2.5) * (0.6 + a * 0.5), '#ffffff', a);
      sparkle(ctx, px, py, (1.2 + S * 1.4) * (0.6 + a * 0.5), lighten(pal.accent, 0.3), a);
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// drawEgg
// ---------------------------------------------------------------------------
const EGG_H = 46, EGG_W = 35;
function eggPath(ctx, w, h) {
  const hw = w / 2;
  ctx.moveTo(0, -h);
  ctx.bezierCurveTo(hw * 0.62, -h, hw, -h * 0.58, hw, -h * 0.36);
  ctx.bezierCurveTo(hw, -h * 0.1, hw * 0.6, 0, 0, 0);
  ctx.bezierCurveTo(-hw * 0.6, 0, -hw, -h * 0.1, -hw, -h * 0.36);
  ctx.bezierCurveTo(-hw, -h * 0.58, -hw * 0.62, -h, 0, -h);
  ctx.closePath();
}
const CRACKS = [
  { th: 0, pts: [[0.05, -1.0], [0.12, -0.86], [-0.04, -0.76], [0.1, -0.64], [-0.02, -0.53], [0.08, -0.42]] },
  { th: 0.35, pts: [[0.1, -0.64], [0.28, -0.6], [0.36, -0.68], [0.48, -0.6]] },
  { th: 0.6, pts: [[-0.04, -0.76], [-0.22, -0.72], [-0.3, -0.82], [-0.47, -0.74]] },
  { th: 0.8, pts: [[-0.02, -0.53], [-0.2, -0.46], [-0.3, -0.38], [-0.46, -0.42]] },
];
export function drawEgg(ctx, x, y, opts) {
  const o = opts || {};
  const el = PALETTES[o.element] ? o.element : 'fire';
  const pal = getPal(el, !!o.shiny, false);
  const t = +o.t || 0;
  const sc = o.scale > 0 ? o.scale : 1;
  const prog = clamp01(+o.progress || 0);
  const wob = clamp01(+o.wobble || 0);
  const W = EGG_W, H = EGG_H;
  const ow = 2.3;

  ctx.save();
  ctx.translate(x, y);
  if (o.glow) {
    const pulse = 0.85 + 0.15 * Math.sin(t * 2.5);
    const R = 42 * sc * pulse;
    const g = ctx.createRadialGradient(0, -H * 0.45 * sc, 4 * sc, 0, -H * 0.45 * sc, R);
    g.addColorStop(0, 'rgba(255,214,120,0.55)');
    g.addColorStop(0.55, 'rgba(255,170,80,0.22)');
    g.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    circ(ctx, 0, -H * 0.45 * sc, R);
    ctx.fill();
  }
  const ang = wob * 0.22 * Math.sin(t * 11) * (0.55 + 0.45 * Math.sin(t * 2.7));
  softShadow(ctx, ang * 12 * sc, 0, (W * 0.55 - Math.abs(ang) * 6) * sc, 4.5 * sc, 0.3);
  ctx.scale(sc, sc);
  // rock around the contact point (it rolls slightly)
  ctx.translate(ang * 6, 0);
  ctx.translate(0, -3);
  ctx.rotate(ang);
  ctx.translate(0, 3);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const base = pal.egg, dark = pal.eggDark;
  const g = ctx.createRadialGradient(-W * 0.18, -H * 0.66, 2, -W * 0.05, -H * 0.45, H * 0.75);
  g.addColorStop(0, lighten(base, 0.5));
  g.addColorStop(0.5, base);
  g.addColorStop(1, dark);
  ctx.beginPath();
  eggPath(ctx, W, H);
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  eggPath(ctx, W, H);
  ctx.clip();
  // patterns
  if (el === 'fire') {
    const fc = pal.accent, fc2 = pal.accent2;
    const spots = [[-9, -14, 1.0], [7, -10, 0.8], [0, -26, 0.7], [-10, -32, 0.55], [10, -30, 0.6], [12, -18, 0.5]];
    for (const [sx, sy, s] of spots) {
      ctx.beginPath();
      flamePath(ctx, sx, sy, 4.2 * s, 10 * s, 1.2 * s);
      ctx.fillStyle = rgba(fc2, 0.55);
      ctx.fill();
      ctx.beginPath();
      flamePath(ctx, sx, sy + 0.8 * s, 2.4 * s, 6 * s, 0.8 * s);
      ctx.fillStyle = rgba(fc, 0.9);
      ctx.fill();
    }
  } else if (el === 'water') {
    for (let b = 0; b < 3; b++) {
      const yy = -10 - b * 11;
      ctx.beginPath();
      ctx.moveTo(-W, yy);
      for (let xx = -W; xx <= W; xx += 2) ctx.lineTo(xx, yy + Math.sin(xx * 0.45 + b * 1.7) * 2.2);
      for (let xx = W; xx >= -W; xx -= 2) ctx.lineTo(xx, yy + 3.6 + Math.sin(xx * 0.45 + b * 1.7 + 0.6) * 2.2);
      ctx.closePath();
      ctx.fillStyle = b === 1 ? rgba(pal.accent2, 0.45) : rgba(lighten(pal.belly, 0.2), 0.85);
      ctx.fill();
    }
  } else if (el === 'nature') {
    const lc = darken(pal.eggDark, 0.15), lc2 = lighten(pal.accent, 0.45);
    const leaves = [[-8, -12, -0.6, 9, lc], [6, -20, -2.4, 8, lc2], [-6, -30, -1.2, 7, lc2], [9, -9, -2.8, 6, lc], [2, -37, -1.9, 5, lc]];
    for (const [lx, ly, a, l, c] of leaves) {
      ctx.beginPath();
      leafPath(ctx, lx, ly, a, l * 1.7, l * 0.6);
      ctx.fillStyle = c;
      ctx.fill();
      ctx.strokeStyle = rgba(outlineOf(pal.eggDark), 0.35);
      ctx.lineWidth = 0.7;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + Math.cos(a) * l * 0.8, ly + Math.sin(a) * l * 0.8);
      ctx.strokeStyle = rgba('#ffffff', 0.35);
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  } else {
    ctx.beginPath();
    const zy = -22, amp = 3.5;
    ctx.moveTo(-W, zy);
    let k = 0;
    for (let xx = -W * 0.5 - 4; xx <= W * 0.5 + 4; xx += 5, k++) ctx.lineTo(xx, zy + (k % 2 ? -amp : amp));
    k--;
    for (let xx = W * 0.5 + 4 - 5 * 0; xx >= -W * 0.5 - 4; xx -= 5, k--) ctx.lineTo(xx, zy + 4.5 + (k % 2 ? -amp : amp));
    ctx.closePath();
    ctx.fillStyle = pal.accent;
    ctx.fill();
    ctx.strokeStyle = outlineOf(darken(pal.accent, 0.3));
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.beginPath();
    boltPath(ctx, -7, -9, 3.5, 0.3);
    boltPath(ctx, 8, -35, 3, 0.3);
    ctx.fillStyle = rgba(pal.accent, 0.85);
    ctx.fill();
  }
  // speckles
  ctx.fillStyle = rgba(lighten(base, 0.55), 0.7);
  ctx.beginPath();
  const sp = [[-12, -22], [11, -24], [-4, -6], [5, -33], [-6, -40], [13, -12], [-13, -10], [3, -16]];
  for (const [sx, sy] of sp) circ(ctx, sx, sy, 1.1);
  ctx.fill();
  // shading: darker underside
  const sh = ctx.createLinearGradient(0, -H, 0, 0);
  sh.addColorStop(0.55, 'rgba(0,0,0,0)');
  sh.addColorStop(1, rgba(darken(dark, 0.3), 0.35));
  ctx.fillStyle = sh;
  ctx.fillRect(-W, -H, W * 2, H);
  // rim light right edge
  ctx.beginPath();
  ctx.ellipse(0, -H * 0.4, W * 0.42, H * 0.5, 0, -0.5, 0.6);
  ctx.strokeStyle = rgba('#ffffff', 0.25);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // glossy highlight
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ell(ctx, -W * 0.2, -H * 0.7, W * 0.11, H * 0.12, -0.45);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  circ(ctx, -W * 0.3, -H * 0.53, 1.6);
  ctx.fill();

  // cracks
  if (prog > 0.5) {
    const c = (prog - 0.5) / 0.5;
    const near = prog > 0.88;
    for (const cr of CRACKS) {
      const f = clamp01((c - cr.th) / Math.max(0.2, 1 - cr.th) * 1.6);
      if (f <= 0) continue;
      const pts = cr.pts;
      const segs = (pts.length - 1) * f;
      const drawCrack = () => {
        ctx.beginPath();
        ctx.moveTo(pts[0][0] * W, pts[0][1] * H);
        for (let i = 1; i < pts.length; i++) {
          const local = segs - (i - 1);
          if (local <= 0) break;
          const q = Math.min(1, local);
          ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], q) * W, lerp(pts[i - 1][1], pts[i][1], q) * H);
        }
      };
      if (near) {
        drawCrack();
        ctx.strokeStyle = rgba('#fff3b0', 0.6 + 0.3 * Math.sin(t * 8));
        ctx.lineWidth = 3.6;
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(0.6, 0.7);
      drawCrack();
      ctx.strokeStyle = rgba('#ffffff', 0.55);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
      drawCrack();
      ctx.strokeStyle = outlineOf(dark);
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  ctx.restore();
  // outline
  ctx.beginPath();
  eggPath(ctx, W, H);
  ctx.strokeStyle = outlineOf(dark);
  ctx.lineWidth = ow;
  ctx.stroke();
  // hatching chip at top when very close
  if (prog > 0.96) {
    ctx.fillStyle = rgba('#fff7c8', 0.8);
    ctx.beginPath();
    circ(ctx, 0.05 * W, -H * 0.99, 2.2);
    ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Player / villagers
// ---------------------------------------------------------------------------
function normLook(look) {
  const L = look || {};
  const pick = (v, arr, d) => (arr.includes(v) ? v : d);
  const hex = (v, d) => (typeof v === 'string' && /^#?[0-9a-fA-F]{3,8}$/.test(v) ? (v[0] === '#' ? v : '#' + v) : d);
  return {
    skin: hex(L.skin, LOOK_OPTIONS.skin[1]),
    hairStyle: pick(L.hairStyle, LOOK_OPTIONS.hairStyle, 'short'),
    hairColor: hex(L.hairColor, LOOK_OPTIONS.hairColor[1]),
    outfit: pick(L.outfit, LOOK_OPTIONS.outfit, 'tunic'),
    outfitColor: hex(L.outfitColor, LOOK_OPTIONS.outfitColor[0]),
    hat: pick(L.hat, LOOK_OPTIONS.hat, 'none'),
    beard: !!L.beard,
    apron: !!L.apron,
  };
}

const PANTS = '#5d4a3c', BOOTS = '#5a3a28', LEATHER = '#9a6438', METAL = '#cdd3dc', BRONZE = '#d29a44', FUR = '#a87a52';

export function drawPlayer(ctx, x, y, look, opts) {
  const o = opts || {};
  const L = normLook(look);
  const t = +o.t || 0;
  const sc = o.scale > 0 ? o.scale : 1;
  const dir = ['down', 'up', 'left', 'right'].includes(o.dir) ? o.dir : 'down';
  const walking = !!o.walking;
  const side = dir === 'left' || dir === 'right';
  const ow = 1.7;
  const ph = t * 10;
  const bob = walking ? Math.abs(Math.sin(ph)) * 1.4 : Math.sin(t * 2.4) * 0.35;
  const skin = L.skin, skinOl = mix(skin, '#3a1a14', 0.55);
  const hair = L.hairColor, hairOl = mix(hair, '#2a1424', 0.6);
  const oc = L.outfitColor, ocOl = outlineOf(oc);
  const hy = -30.5 - bob;
  const blink = (t % 3.6) < 0.12;

  ctx.save();
  ctx.translate(x, y);
  softShadow(ctx, 0, 0, 11 * sc, 3.6 * sc, 0.3);
  ctx.scale(sc * (dir === 'left' ? -1 : 1), sc);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const hood = L.hat === 'hood';
  const view = side ? 'side' : dir;

  // --- helpers bound to this character ---
  const legSwing = walking ? Math.sin(ph) : 0;
  const drawLegs = () => {
    const robe = L.outfit === 'robe';
    if (view === 'side') {
      for (const s of [-1, 1]) {
        const sw = legSwing * s * 4;
        const lift = walking ? Math.max(0, Math.sin(ph) * s) * 1.4 : 0;
        const col = s < 0 ? darken(PANTS, 0.15) : PANTS;
        const bcol = s < 0 ? darken(BOOTS, 0.15) : BOOTS;
        ctx.beginPath();
        ctx.moveTo(-2.4, -9 - bob);
        ctx.lineTo(2.4, -9 - bob);
        ctx.lineTo(1.9 + sw, -2.5 - lift);
        ctx.lineTo(-2.1 + sw, -2.5 - lift);
        ctx.closePath();
        if (!robe) fillStroke(ctx, col, outlineOf(col), ow);
        ctx.beginPath();
        ell(ctx, 0.9 + sw, -1.9 - lift, 3.3, 2.1, 0);
        fillStroke(ctx, bcol, outlineOf(bcol), ow);
      }
    } else {
      for (const s of [-1, 1]) {
        const lift = walking ? Math.max(0, Math.sin(ph) * s) * 2 : 0;
        if (!robe) {
          ctx.beginPath();
          ctx.moveTo(s * 0.6, -9 - bob);
          ctx.lineTo(s * 5.4, -9 - bob);
          ctx.lineTo(s * 5.4, -2.6 - lift);
          ctx.lineTo(s * 1.0, -2.6 - lift);
          ctx.closePath();
          fillStroke(ctx, PANTS, outlineOf(PANTS), ow);
        }
        ctx.beginPath();
        ell(ctx, s * 3.3, -2.0 - lift, 3.0, 2.1, 0);
        fillStroke(ctx, BOOTS, outlineOf(BOOTS), ow);
        ctx.fillStyle = rgba('#ffffff', 0.25);
        ctx.beginPath();
        ell(ctx, s * 3.0 - 0.8, -2.8 - lift, 1.2, 0.6, 0);
        ctx.fill();
      }
    }
  };

  const torsoTop = -20.5 - bob, torsoBot = -7.5 - bob;
  const outfitMain = L.outfit === 'rider' ? LEATHER : L.outfit === 'armor' ? METAL : oc;
  const outfitOl = outlineOf(outfitMain);
  const torsoPath = (c, wTop, wBot, bot) => {
    c.moveTo(-wTop, torsoTop + 1.5);
    c.quadraticCurveTo(-wTop, torsoTop, -wTop + 2.5, torsoTop);
    c.lineTo(wTop - 2.5, torsoTop);
    c.quadraticCurveTo(wTop, torsoTop, wTop, torsoTop + 1.5);
    c.quadraticCurveTo(wBot + 0.3, (torsoTop + bot) / 2 + 2, wBot, bot);
    c.quadraticCurveTo(0, bot + 1.4, -wBot, bot);
    c.quadraticCurveTo(-wBot - 0.3, (torsoTop + bot) / 2 + 2, -wTop, torsoTop + 1.5);
    c.closePath();
  };

  const drawCapeBack = () => {
    if (L.outfit !== 'cape') return;
    const flut = walking ? Math.sin(ph * 0.5) * 1.5 : Math.sin(t * 2) * 0.5;
    ctx.beginPath();
    if (view === 'side') {
      ctx.moveTo(-2, torsoTop + 0.5);
      ctx.quadraticCurveTo(-9 - flut, torsoTop + 8, -11 - flut * 1.5, -3.5 - bob * 0.5);
      ctx.quadraticCurveTo(-6, -2.5, -1, -5 - bob);
      ctx.closePath();
    } else {
      ctx.moveTo(-6.5, torsoTop + 0.5);
      ctx.lineTo(6.5, torsoTop + 0.5);
      ctx.quadraticCurveTo(10 + flut * 0.4, -10, 9.5, -3.2 - bob * 0.4);
      ctx.quadraticCurveTo(0, -1.5, -9.5, -3.2 - bob * 0.4);
      ctx.quadraticCurveTo(-10 - flut * 0.4, -10, -6.5, torsoTop + 0.5);
      ctx.closePath();
    }
    const g = ctx.createLinearGradient(0, torsoTop, 0, -3);
    g.addColorStop(0, oc);
    g.addColorStop(1, darken(oc, 0.25));
    fillStroke(ctx, g, ocOl, ow);
  };

  const drawTorso = () => {
    const robe = L.outfit === 'robe';
    const wTop = view === 'side' ? 5.2 : 6.6, wBot = view === 'side' ? (robe ? 6.5 : 5.6) : (robe ? 8.8 : 7.4);
    const bot = robe ? -2.6 - bob * 0.3 : torsoBot;
    let main = outfitMain;
    if (L.outfit === 'cape') main = mix(oc, '#f2e6d0', 0.55);
    if (L.outfit === 'furvest') main = oc;
    const g = ctx.createLinearGradient(-wTop, torsoTop, wTop, bot);
    g.addColorStop(0, lighten(main, 0.22));
    g.addColorStop(1, darken(main, 0.12));
    ctx.beginPath();
    torsoPath(ctx, wTop, wBot, bot);
    fillStroke(ctx, g, outlineOf(main), ow);
    ctx.save();
    ctx.beginPath();
    torsoPath(ctx, wTop, wBot, bot);
    ctx.clip();
    const front = view !== 'up';
    const cx = view === 'side' ? 1.5 : 0;
    switch (L.outfit) {
      case 'tunic':
      case 'cape': {
        if (front) {
          ctx.beginPath();
          ctx.moveTo(cx - 3, torsoTop - 0.5);
          ctx.lineTo(cx, torsoTop + 3.5);
          ctx.lineTo(cx + 3, torsoTop - 0.5);
          ctx.strokeStyle = lighten(main, 0.45);
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.fillStyle = LEATHER;
        ctx.fillRect(-10, torsoBot - 3.6, 20, 2.4);
        ctx.fillStyle = BRONZE;
        if (front) ctx.fillRect(cx - 1.4, torsoBot - 3.9, 2.8, 3);
        // hem trim
        ctx.fillStyle = rgba(lighten(main, 0.4), 0.8);
        ctx.fillRect(-10, torsoBot - 0.6, 20, 1.6);
        break;
      }
      case 'furvest': {
        // fur vest panels over shirt
        ctx.fillStyle = FUR;
        if (view === 'down') {
          ctx.beginPath(); ctx.moveTo(-8, torsoTop); ctx.lineTo(-1.8, torsoTop); ctx.lineTo(-2.6, bot + 1); ctx.lineTo(-9, bot + 1); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(8, torsoTop); ctx.lineTo(1.8, torsoTop); ctx.lineTo(2.6, bot + 1); ctx.lineTo(9, bot + 1); ctx.closePath(); ctx.fill();
        } else if (view === 'up') {
          ctx.fillRect(-9, torsoTop, 18, 20);
        } else {
          ctx.beginPath(); ctx.moveTo(-7, torsoTop); ctx.lineTo(2.2, torsoTop); ctx.lineTo(1.5, bot + 1); ctx.lineTo(-7, bot + 1); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = lighten(FUR, 0.3);
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          const yy = torsoTop + 2 + i * 2.2;
          if (view === 'down') { circ(ctx, -2.4, yy, 1.4); circ(ctx, 2.4, yy, 1.4); }
          else if (view === 'side') circ(ctx, 1.8, yy, 1.4);
          else { circ(ctx, -4 + (i % 3) * 4, torsoTop + 3 + Math.floor(i / 3) * 6, 1.6); }
          ctx.fill();
        }
        ctx.fillStyle = LEATHER;
        ctx.fillRect(-10, torsoBot - 3, 20, 2);
        break;
      }
      case 'armor': {
        ctx.fillStyle = oc;
        if (front) {
          ctx.fillRect(cx - 1.6, torsoTop, 3.2, 20);
          ctx.fillStyle = rgba('#ffffff', 0.5);
          ctx.beginPath(); ell(ctx, cx - 3.5, torsoTop + 4, 1.6, 2.6, 0.3); ctx.fill();
        } else ctx.fillRect(-1.6, torsoTop, 3.2, 20);
        ctx.strokeStyle = darken(METAL, 0.3);
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(-10, torsoBot - 4.5); ctx.lineTo(10, torsoBot - 4.5);
        ctx.stroke();
        ctx.fillStyle = LEATHER;
        ctx.fillRect(-10, torsoBot - 2.4, 20, 2.2);
        ctx.fillStyle = darken(METAL, 0.25);
        for (const rx of [-4.5, 4.5]) { ctx.beginPath(); circ(ctx, rx, torsoTop + 2.5, 0.7); ctx.fill(); }
        break;
      }
      case 'robe': {
        ctx.fillStyle = lighten(oc, 0.5);
        if (front) {
          ctx.fillRect(cx - 1.3, torsoTop + 2, 2.6, 30);
        }
        ctx.fillStyle = BRONZE;
        ctx.fillRect(-12, torsoBot - 3.6, 24, 2.2);
        ctx.fillStyle = rgba(lighten(oc, 0.5), 0.9);
        ctx.fillRect(-12, bot - 2, 24, 2.2);
        break;
      }
      case 'rider': {
        // leather flight jacket with colored panels and cross straps
        ctx.fillStyle = oc;
        if (view === 'down') {
          ctx.fillRect(-10, torsoTop, 4, 20); ctx.fillRect(6, torsoTop, 4, 20);
        } else if (view === 'side') {
          ctx.fillRect(-8, torsoTop + 3, 16, 2.4);
        } else {
          ctx.fillRect(-10, torsoTop + 4, 20, 2.6);
        }
        ctx.strokeStyle = darken(LEATHER, 0.35);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        if (view === 'side') { ctx.moveTo(-4, torsoTop); ctx.lineTo(4, torsoBot - 2); }
        else { ctx.moveTo(-6, torsoTop); ctx.lineTo(5, torsoBot - 1); ctx.moveTo(6, torsoTop); ctx.lineTo(-5, torsoBot - 1); }
        ctx.stroke();
        ctx.fillStyle = BRONZE;
        if (view !== 'side') { ctx.beginPath(); circ(ctx, 0, (torsoTop + torsoBot) / 2 + 0.5, 1.4); ctx.fill(); }
        ctx.fillStyle = darken(LEATHER, 0.3);
        ctx.fillRect(-10, torsoBot - 2.6, 20, 2.2);
        break;
      }
    }
    // apron
    if (L.apron && view !== 'up') {
      const ax = view === 'side' ? 2.5 : 0, aw = view === 'side' ? 3.2 : 5;
      ctx.beginPath();
      ctx.moveTo(ax - aw * 0.8, torsoTop + 2.5);
      ctx.lineTo(ax + aw * 0.8, torsoTop + 2.5);
      ctx.lineTo(ax + aw + 0.6, bot + 0.6);
      ctx.lineTo(ax - aw - 0.6, bot + 0.6);
      ctx.closePath();
      fillStroke(ctx, '#f6eedc', '#b9a582', 1);
      ctx.fillStyle = '#e5d6b8';
      ctx.fillRect(ax - aw * 0.45, torsoTop + 8, aw * 0.9, 2.8);
    }
    // shading on torso sides
    const sh = ctx.createLinearGradient(-wBot, 0, wBot, 0);
    sh.addColorStop(0, 'rgba(255,255,255,0.12)');
    sh.addColorStop(0.6, 'rgba(0,0,0,0)');
    sh.addColorStop(1, 'rgba(30,10,40,0.18)');
    ctx.fillStyle = sh;
    ctx.fillRect(-12, torsoTop - 2, 24, 30);
    ctx.restore();
    // armor pauldrons (outside clip)
    if (L.outfit === 'armor') {
      const pg = (px) => { const g2 = ctx.createRadialGradient(px - 1, torsoTop, 0.5, px, torsoTop + 1, 5); g2.addColorStop(0, '#ffffff'); g2.addColorStop(1, METAL); return g2; };
      if (view === 'side') {
        ctx.beginPath(); ell(ctx, 0, torsoTop + 1.5, 4.6, 3.4, 0); fillStroke(ctx, pg(0), outlineOf(METAL), ow);
      } else {
        for (const s of [-1, 1]) { ctx.beginPath(); ell(ctx, s * 6.8, torsoTop + 1.6, 3.8, 3.2, 0); fillStroke(ctx, pg(s * 6.8), outlineOf(METAL), ow); }
      }
    }
    if (L.outfit === 'rider') {
      // scarf
      const fl = walking ? Math.sin(ph) * 1.2 : Math.sin(t * 2.5) * 0.4;
      ctx.beginPath();
      ell(ctx, view === 'side' ? 0.5 : 0, torsoTop + 0.6, view === 'side' ? 5 : 6.4, 2.4, 0);
      fillStroke(ctx, oc, ocOl, ow);
      if (view !== 'down') {
        const bx2 = view === 'side' ? -4 : 2;
        ctx.beginPath();
        ctx.moveTo(bx2, torsoTop + 0.5);
        ctx.quadraticCurveTo(bx2 - 3 - fl, torsoTop + 4, bx2 - 5 - fl * 1.5, torsoTop + 7);
        ctx.lineTo(bx2 - 2.5 - fl, torsoTop + 7.5);
        ctx.quadraticCurveTo(bx2 - 1, torsoTop + 4, bx2 + 1.5, torsoTop + 1.5);
        ctx.closePath();
        fillStroke(ctx, darken(oc, 0.1), ocOl, ow * 0.8);
      }
    }
    if (L.outfit === 'furvest') {
      // fur collar
      ctx.fillStyle = lighten(FUR, 0.35);
      ctx.strokeStyle = outlineOf(FUR);
      ctx.lineWidth = ow * 0.8;
      ctx.beginPath();
      const n = 5, w = view === 'side' ? 4.5 : 6.5;
      for (let i = 0; i < n; i++) circ(ctx, -w + (2 * w * i) / (n - 1), torsoTop + 0.6 + (i % 2) * 0.4, 1.9);
      ctx.stroke();
      ctx.fill();
    }
    if (L.outfit === 'cape' && view !== 'up') {
      // clasp + cape edges at shoulders
      ctx.fillStyle = oc;
      ctx.strokeStyle = ocOl;
      ctx.lineWidth = ow;
      ctx.beginPath();
      if (view === 'side') ell(ctx, -1.5, torsoTop + 1.2, 3.4, 2.4, 0);
      else { ell(ctx, -5.2, torsoTop + 1.2, 2.8, 2.3, 0); ell(ctx, 5.2, torsoTop + 1.2, 2.8, 2.3, 0); }
      ctx.stroke();
      ctx.fill();
      ctx.beginPath();
      circ(ctx, view === 'side' ? 2.5 : 0, torsoTop + 1.5, 1.6);
      fillStroke(ctx, '#ffd45a', '#a8742a', 0.8);
    }
  };

  const sleeveCol = L.outfit === 'armor' ? METAL : L.outfit === 'rider' ? LEATHER : L.outfit === 'cape' ? mix(oc, '#f2e6d0', 0.55) : L.outfit === 'furvest' ? oc : oc;
  const drawArm = (s, far) => {
    // s: -1 left, 1 right (front view) ; in side view s denotes near(1)/far(-1)
    let sx, sy = torsoTop + 2, hx2, hy2;
    if (view === 'side') {
      const a = (walking ? Math.sin(ph) * 0.7 : Math.sin(t * 2.4) * 0.05) * (s > 0 ? -1 : 1);
      sx = 0;
      hx2 = sx + Math.sin(a) * 9; hy2 = sy + Math.cos(a) * 9;
    } else {
      const sw = walking ? Math.sin(ph) * s * 1.6 : 0;
      sx = s * 6.6;
      hx2 = s * 8.6; hy2 = sy + 8.4 + sw;
    }
    const col = far ? darken(sleeveCol, 0.15) : sleeveCol;
    ctx.beginPath();
    tubePath(ctx, [sx, sy], [lerp(sx, hx2, 0.33), lerp(sy, hy2, 0.33)], [lerp(sx, hx2, 0.66), lerp(sy, hy2, 0.66)], [hx2, hy2], 4.6, 3.8, 4);
    fillStroke(ctx, col, outlineOf(col), ow);
    ctx.beginPath();
    circ(ctx, hx2, hy2 + 0.6, 2.25);
    fillStroke(ctx, far ? darken(skin, 0.1) : skin, skinOl, ow);
  };

  const headShape = (c) => ell(c, view === 'side' ? 0.6 : 0, hy, 11.6, 11, 0);
  const drawHead = () => {
    const g = ctx.createRadialGradient(-3, hy - 4, 1, 0, hy, 13);
    g.addColorStop(0, lighten(skin, 0.25));
    g.addColorStop(0.7, skin);
    g.addColorStop(1, darken(skin, 0.1));
    ctx.beginPath();
    headShape(ctx);
    fillStroke(ctx, g, skinOl, ow);
  };
  const drawEar = () => {
    if (view !== 'side' || hood) return;
    ctx.beginPath();
    ell(ctx, -1.6, hy + 2.4, 2.1, 2.7, 0);
    fillStroke(ctx, skin, skinOl, ow * 0.8);
    ctx.fillStyle = rgba('#ff8f8f', 0.4);
    ctx.beginPath(); ell(ctx, -1.6, hy + 2.4, 1, 1.5, 0); ctx.fill();
  };
  const drawFace = () => {
    const eyeC = '#2b1a2a';
    const drawEye = (ex, ey) => {
      if (blink) {
        ctx.beginPath();
        ctx.moveTo(ex - 1.9, ey + 0.4);
        ctx.quadraticCurveTo(ex, ey + 1.6, ex + 1.9, ey + 0.4);
        ctx.strokeStyle = eyeC;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        return;
      }
      ctx.beginPath();
      ell(ctx, ex, ey, 1.95, 2.7, 0);
      ctx.fillStyle = eyeC;
      ctx.fill();
      ctx.beginPath();
      ell(ctx, ex, ey + 1.2, 1.3, 1.1, 0);
      ctx.fillStyle = '#5a4a7a';
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      circ(ctx, ex + 0.6, ey - 1.0, 0.85);
      ctx.fill();
      ctx.beginPath();
      circ(ctx, ex - 0.6, ey + 1.2, 0.4);
      ctx.fill();
    };
    if (view === 'down') {
      ctx.fillStyle = rgba('#ff7a8a', 0.4);
      ctx.beginPath();
      ell(ctx, -6.6, hy + 4.8, 2.4, 1.5, 0); ell(ctx, 6.6, hy + 4.8, 2.4, 1.5, 0);
      ctx.fill();
      drawEye(-4.2, hy + 1.2);
      drawEye(4.2, hy + 1.2);
      if (!L.beard) {
        ctx.beginPath();
        ctx.moveTo(-1.5, hy + 5.8);
        ctx.quadraticCurveTo(0, hy + 7.2, 1.5, hy + 5.8);
        ctx.strokeStyle = skinOl;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    } else if (view === 'side') {
      ctx.fillStyle = rgba('#ff7a8a', 0.4);
      ctx.beginPath();
      ell(ctx, 6.4, hy + 4.8, 2.2, 1.4, 0);
      ctx.fill();
      drawEye(6.2, hy + 1.2);
      // nose bump
      ctx.beginPath();
      ctx.moveTo(11.8, hy + 1.8);
      ctx.quadraticCurveTo(13.2, hy + 3.2, 11.7, hy + 3.9);
      ctx.strokeStyle = skinOl;
      ctx.lineWidth = 1;
      ctx.stroke();
      if (!L.beard) {
        ctx.beginPath();
        ctx.moveTo(8.6, hy + 6.2);
        ctx.quadraticCurveTo(9.8, hy + 7, 10.8, hy + 6.1);
        ctx.stroke();
      }
    }
  };
  const drawBeard = () => {
    if (!L.beard || view === 'up') return;
    ctx.beginPath();
    if (view === 'down') {
      ctx.moveTo(-9, hy + 2.5);
      ctx.quadraticCurveTo(-9.5, hy + 10, -4, hy + 13);
      ctx.quadraticCurveTo(0, hy + 16.5, 4, hy + 13);
      ctx.quadraticCurveTo(9.5, hy + 10, 9, hy + 2.5);
      ctx.quadraticCurveTo(6, hy + 6.8, 2.2, hy + 5);
      ctx.quadraticCurveTo(0, hy + 4.4, -2.2, hy + 5);
      ctx.quadraticCurveTo(-6, hy + 6.8, -9, hy + 2.5);
    } else {
      ctx.moveTo(1, hy + 2.5);
      ctx.quadraticCurveTo(1, hy + 10, 5, hy + 13.5);
      ctx.quadraticCurveTo(9.5, hy + 13.5, 11.5, hy + 6.2);
      ctx.quadraticCurveTo(9, hy + 5, 7, hy + 5.8);
      ctx.quadraticCurveTo(4, hy + 5.5, 1, hy + 2.5);
    }
    ctx.closePath();
    fillStroke(ctx, hair, hairOl, ow);
    ctx.strokeStyle = rgba(lighten(hair, 0.35), 0.7);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    if (view === 'down') { ctx.moveTo(-3, hy + 9); ctx.lineTo(-2, hy + 12); ctx.moveTo(3, hy + 9); ctx.lineTo(2, hy + 12); }
    else { ctx.moveTo(5, hy + 8); ctx.lineTo(6, hy + 11); }
    ctx.stroke();
    // mouth hint
    if (view === 'down') {
      ctx.beginPath();
      ctx.moveTo(-1.3, hy + 7.4); ctx.quadraticCurveTo(0, hy + 8.4, 1.3, hy + 7.4);
      ctx.strokeStyle = hairOl; ctx.lineWidth = 1; ctx.stroke();
    }
  };

  // ---- hair ----
  const hairGrad = () => {
    const g = ctx.createLinearGradient(0, hy - 13, 0, hy + 12);
    g.addColorStop(0, lighten(hair, 0.22));
    g.addColorStop(1, darken(hair, 0.12));
    return g;
  };
  const braid = (c, x0, y0, len, dx) => {
    const n = 3;
    for (let i = 0; i < n; i++) ell(c, x0 + dx * i, y0 + i * (len / n), 2.4, 2.3, 0);
  };
  const drawHairBack = () => {
    if (hood) return;
    const st = L.hairStyle;
    const shapes = [];
    if (view === 'down') {
      if (st === 'long') shapes.push((c) => { c.moveTo(-12.8, hy - 2); c.lineTo(-13.4, hy + 13); c.quadraticCurveTo(0, hy + 16.5, 13.4, hy + 13); c.lineTo(12.8, hy - 2); c.closePath(); });
      if (st === 'braids') { shapes.push((c) => braid(c, -11.2, hy + 6, 11, -0.3)); shapes.push((c) => braid(c, 11.2, hy + 6, 11, 0.3)); }
      if (st === 'curly') for (let i = 0; i < 9; i++) { const a = Math.PI * (0.9 + i * 0.15); shapes.push((c) => circ(c, Math.cos(a) * 12.4, hy + 2 - Math.sin(a) * -1 + Math.sin(a) * 11 * -1 + 0, 4.4)); }
      if (st === 'bun') shapes.push((c) => circ(c, 0, hy - 12.5, 5));
    } else if (view === 'side') {
      if (st === 'long') shapes.push((c) => { c.moveTo(-6, hy - 4); c.quadraticCurveTo(-13.5, hy, -12.5, hy + 13); c.quadraticCurveTo(-7, hy + 15, -2, hy + 12); c.lineTo(-2, hy + 2); c.closePath(); });
      if (st === 'braids') shapes.push((c) => braid(c, -9, hy + 7, 11, -0.6));
      if (st === 'curly') for (let i = 0; i < 6; i++) { const a = Math.PI * (0.55 + i * 0.2); shapes.push((c) => circ(c, Math.cos(a) * 11.5 - 0.5, hy - Math.sin(a) * 10.5 + 1.5, 4.2)); }
      if (st === 'bun') shapes.push((c) => circ(c, -8.5, hy - 9.5, 4.8));
    }
    if (shapes.length) union(ctx, shapes, hairGrad(), hairOl, ow);
  };
  const capPath = (c, st) => {
    if (view === 'down') {
      c.moveTo(-12.4, hy + 3.5);
      if (st === 'spiky') {
        const pts = [[-13, hy - 4], [-14.5, hy - 9], [-10, hy - 10], [-10, hy - 15], [-5, hy - 12.5], [-2, hy - 17], [1.5, hy - 12.5], [6, hy - 16], [7.5, hy - 11], [12.5, hy - 12.5], [11.5, hy - 7], [14.5, hy - 4]];
        for (const p of pts) c.lineTo(p[0], p[1]);
        c.lineTo(12.4, hy + 3.5);
      } else {
        c.bezierCurveTo(-13.6, hy - 9.5, -7.5, hy - 13.6, 0, hy - 13.4);
        c.bezierCurveTo(7.5, hy - 13.6, 13.6, hy - 9.5, 12.4, hy + 3.5);
      }
      if (st === 'long' || st === 'braids') {
        c.lineTo(12.6, hy + 7); c.quadraticCurveTo(11, hy + 3, 10, hy - 2);
      }
      // bangs (right to left)
      c.quadraticCurveTo(10, hy - 3.5, 8, hy - 4.2);
      c.quadraticCurveTo(6.6, hy - 1.4, 3.8, hy - 4.6);
      c.quadraticCurveTo(1.8, hy - 1.8, -0.8, hy - 5);
      c.quadraticCurveTo(-3.6, hy - 1.6, -6.4, hy - 4.6);
      c.quadraticCurveTo(-9.4, hy - 2.4, -10, hy - 2);
      if (st === 'long' || st === 'braids') {
        c.quadraticCurveTo(-11, hy + 3, -12.6, hy + 7);
      }
      c.closePath();
    } else if (view === 'side') {
      // covers top + back, bangs at front-right
      c.moveTo(9.5, hy - 4.5);
      if (st === 'spiky') {
        const pts = [[11.5, hy - 9], [7, hy - 11], [8, hy - 16], [2.5, hy - 13], [0, hy - 17.5], [-3, hy - 13], [-8, hy - 15.5], [-8, hy - 10], [-13.5, hy - 9], [-11.5, hy - 5], [-14, hy - 1]];
        for (const p of pts) c.lineTo(p[0], p[1]);
        c.lineTo(-12, hy + 5);
      } else {
        c.bezierCurveTo(12.5, hy - 10, 7, hy - 13.8, 0.5, hy - 13.6);
        c.bezierCurveTo(-7.5, hy - 13.5, -13.2, hy - 8, -12.4, hy + 1);
        c.quadraticCurveTo(-12.2, hy + 5, -10.5, hy + 7.5);
      }
      c.quadraticCurveTo(-6, hy + 7.8, -4.6, hy + 4.5);
      c.quadraticCurveTo(-4.6, hy - 2.8, 1.5, hy - 3.2);
      c.quadraticCurveTo(3.5, hy - 1.2, 4.8, hy - 3.2);
      c.quadraticCurveTo(7, hy - 2.2, 9.5, hy - 4.5);
      c.closePath();
    } else {
      // back of head: full cover
      if (st === 'spiky') {
        c.moveTo(-12.4, hy + 6);
        const pts = [[-13.5, hy - 2], [-15, hy - 7], [-10.5, hy - 9], [-10.5, hy - 15], [-5, hy - 12.5], [-2, hy - 17], [1.5, hy - 12.5], [6, hy - 16], [7.5, hy - 11], [13, hy - 12.5], [11.6, hy - 6], [15, hy - 3], [12.4, hy + 6]];
        for (const p of pts) c.lineTo(p[0], p[1]);
      } else {
        c.moveTo(-12.4, hy + 6);
        c.bezierCurveTo(-14.2, hy - 9, -7.5, hy - 13.6, 0, hy - 13.4);
        c.bezierCurveTo(7.5, hy - 13.6, 14.2, hy - 9, 12.4, hy + 6);
      }
      if (st === 'long') { c.lineTo(13.2, hy + 14); c.quadraticCurveTo(0, hy + 17, -13.2, hy + 14); }
      else { c.quadraticCurveTo(6, hy + 10.5, 0, hy + 8.8); c.quadraticCurveTo(-6, hy + 10.5, -12.4, hy + 6); }
      c.closePath();
    }
  };
  const drawHairFront = () => {
    const st = hood ? 'short' : L.hairStyle;
    const shapes = [(c) => capPath(c, st)];
    if (!hood) {
      if (view === 'up') {
        if (st === 'braids') { shapes.push((c) => braid(c, -5, hy + 8, 12, -0.4)); shapes.push((c) => braid(c, 5, hy + 8, 12, 0.4)); }
        if (st === 'bun') shapes.push((c) => circ(c, 0, hy - 8.5, 5.6));
        if (st === 'curly') for (let i = 0; i < 11; i++) { const a = Math.PI * (0.85 + i * 0.13); shapes.push((c) => circ(c, Math.cos(a) * 12, hy + 1 + Math.sin(a) * 11.5, 4.2)); }
      }
      if (st === 'curly' && view !== 'up') {
        const n = view === 'down' ? 7 : 5;
        for (let i = 0; i < n; i++) {
          const a = view === 'down' ? Math.PI * (1.08 + i * 0.14) : Math.PI * (1.15 + i * 0.17);
          shapes.push((c) => circ(c, Math.cos(a) * 11 + (view === 'side' ? -1 : 0), hy - 1.5 + Math.sin(a) * 10.5, 3.6));
        }
      }
    }
    union(ctx, shapes, hairGrad(), hairOl, ow);
    // shine streak
    ctx.beginPath();
    if (view === 'side') ctx.ellipse(0, hy - 2, 9, 9.5, 0, Math.PI * 1.15, Math.PI * 1.55);
    else ctx.ellipse(0, hy - 1, 9.5, 9.5, 0, Math.PI * 1.15, Math.PI * 1.45);
    ctx.strokeStyle = rgba('#ffffff', 0.35);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    if (!hood && (st === 'braids' || st === 'bun')) {
      // hair ties
      ctx.fillStyle = oc;
      ctx.beginPath();
      if (st === 'braids') {
        if (view === 'down') { circ(ctx, -11.2 - 0.6, hy + 16.5, 1.3); circ(ctx, 11.2 + 0.6, hy + 16.5, 1.3); }
        else if (view === 'up') { circ(ctx, -5.8, hy + 19, 1.3); circ(ctx, 5.8, hy + 19, 1.3); }
        else circ(ctx, -10.2, hy + 17.5, 1.3);
      }
      ctx.fill();
    }
  };

  // ---- hats ----
  const helmetDome = (c) => {
    if (view === 'side') {
      c.moveTo(-13, hy - 2.5);
      c.bezierCurveTo(-13.5, hy - 14, -6, hy - 16.5, 0.6, hy - 16.3);
      c.bezierCurveTo(7.5, hy - 16.5, 14, hy - 12, 13.2, hy - 2.5);
      c.closePath();
    } else {
      c.moveTo(-13, hy - 2.5);
      c.bezierCurveTo(-13.6, hy - 14, -7, hy - 16.5, 0, hy - 16.3);
      c.bezierCurveTo(7, hy - 16.5, 13.6, hy - 14, 13, hy - 2.5);
      c.closePath();
    }
  };
  const drawHorn = (bx0, by0, s) => {
    ctx.beginPath();
    ctx.moveTo(bx0, by0 + 2.2);
    ctx.bezierCurveTo(bx0 + s * 5, by0 + 1.5, bx0 + s * 8, by0 - 3, bx0 + s * 7.5, by0 - 9.5);
    ctx.bezierCurveTo(bx0 + s * 6, by0 - 5, bx0 + s * 3, by0 - 2.5, bx0 - s * 0.5, by0 - 2.5);
    ctx.closePath();
    const g = ctx.createLinearGradient(bx0, by0, bx0 + s * 7.5, by0 - 9.5);
    g.addColorStop(0, '#d9c8a2');
    g.addColorStop(1, '#fffaf0');
    fillStroke(ctx, g, '#8a7552', ow);
  };
  const drawHat = () => {
    const h = L.hat;
    if (h === 'none' || h === 'hood') return;
    const mx = view === 'side' ? 0.6 : 0;
    if (h === 'helmet' || h === 'horned') {
      if (h === 'horned') {
        if (view === 'side') { drawHorn(-7, hy - 9, -0.75); drawHorn(7.5, hy - 9, 0.75); }
        else { drawHorn(-10.5, hy - 8, -1); drawHorn(10.5, hy - 8, 1); }
      }
      const g = ctx.createRadialGradient(mx - 4, hy - 12, 1, mx, hy - 8, 15);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.5, METAL);
      g.addColorStop(1, '#8b95a6');
      ctx.beginPath();
      helmetDome(ctx);
      fillStroke(ctx, g, '#4f5868', ow);
      // ridge
      if (view !== 'side') {
        ctx.strokeStyle = rgba('#5b6576', 0.6); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(mx, hy - 16); ctx.lineTo(mx, hy - 5); ctx.stroke();
      }
      // band
      ctx.beginPath();
      ctx.moveTo(-13.4 + mx, hy - 5.5);
      ctx.quadraticCurveTo(mx, hy - 7.2, 13.4 + mx, hy - 5.5);
      ctx.lineTo(13.6 + mx, hy - 1.8);
      ctx.quadraticCurveTo(mx, hy - 3.5, -13.6 + mx, hy - 1.8);
      ctx.closePath();
      fillStroke(ctx, BRONZE, '#7a5420', ow);
      ctx.fillStyle = '#fff1c2';
      ctx.beginPath();
      for (const rx of view === 'side' ? [-9, -3, 3] : [-9, -4.5, 0, 4.5, 9]) circ(ctx, rx + mx, hy - 4.1, 0.75);
      ctx.fill();
      if (view === 'down') {
        ctx.beginPath();
        ctx.moveTo(-1.4, hy - 3.5); ctx.lineTo(1.4, hy - 3.5); ctx.lineTo(1.1, hy + 2.5); ctx.quadraticCurveTo(0, hy + 3.4, -1.1, hy + 2.5); ctx.closePath();
        fillStroke(ctx, METAL, '#4f5868', ow * 0.8);
      } else if (view === 'side') {
        ctx.beginPath();
        ctx.moveTo(10.5, hy - 3.5); ctx.lineTo(13, hy - 3.2); ctx.lineTo(12.6, hy + 2.5); ctx.quadraticCurveTo(11.5, hy + 3, 10.8, hy + 2); ctx.closePath();
        fillStroke(ctx, METAL, '#4f5868', ow * 0.8);
      }
    } else if (h === 'furhat') {
      ctx.beginPath();
      helmetDome(ctx);
      const g = ctx.createLinearGradient(0, hy - 16, 0, hy - 3);
      g.addColorStop(0, lighten(oc, 0.15));
      g.addColorStop(1, darken(oc, 0.2));
      fillStroke(ctx, g, ocOl, ow);
      const shapes = [];
      const n = view === 'side' ? 8 : 9;
      for (let i = 0; i < n; i++) {
        const xx = -13 + (26 * i) / (n - 1) + mx;
        const yy = hy - 4 - Math.sin((i / (n - 1)) * Math.PI) * 1.8;
        shapes.push((c) => circ(c, xx, yy, 2.9));
      }
      union(ctx, shapes, lighten(FUR, 0.38), outlineOf(FUR), ow * 0.8);
      ctx.fillStyle = rgba('#ffffff', 0.35);
      ctx.beginPath();
      for (let i = 0; i < n; i += 2) circ(ctx, -13.6 + (26 * i) / (n - 1) + mx, hy - 5.2, 1);
      ctx.fill();
      // top pompom
      ctx.beginPath(); circ(ctx, mx + (view === 'side' ? -2 : 0), hy - 16.5, 2.8);
      fillStroke(ctx, lighten(FUR, 0.38), outlineOf(FUR), ow * 0.8);
    } else if (h === 'crown') {
      const cw = 7.5, cyb = hy - 10.5;
      ctx.beginPath();
      ctx.moveTo(mx - cw, cyb);
      ctx.lineTo(mx - cw - 0.8, cyb - 6.5);
      ctx.lineTo(mx - cw * 0.5, cyb - 3.5);
      ctx.lineTo(mx, cyb - 8);
      ctx.lineTo(mx + cw * 0.5, cyb - 3.5);
      ctx.lineTo(mx + cw + 0.8, cyb - 6.5);
      ctx.lineTo(mx + cw, cyb);
      ctx.quadraticCurveTo(mx, cyb + 1.5, mx - cw, cyb);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, cyb - 8, 0, cyb);
      g.addColorStop(0, '#fff2a0'); g.addColorStop(1, '#f2b324');
      fillStroke(ctx, g, '#9a6412', ow);
      ctx.fillStyle = '#ff5a7a';
      ctx.beginPath(); circ(ctx, mx, cyb - 2, 1.3); ctx.fill();
      ctx.fillStyle = '#59c6ff';
      ctx.beginPath(); circ(ctx, mx - 4.5, cyb - 1.6, 0.9); circ(ctx, mx + 4.5, cyb - 1.6, 0.9); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); circ(ctx, mx, cyb - 8, 0.9); circ(ctx, mx - cw - 0.8, cyb - 6.5, 0.8); circ(ctx, mx + cw + 0.8, cyb - 6.5, 0.8); ctx.fill();
    } else if (h === 'flowers') {
      const cols = ['#ff8fb8', '#fff27a', '#ffffff', '#b99cff', '#ff9f6b'];
      const n = view === 'side' ? 5 : 6;
      const pts = [];
      for (let i = 0; i < n; i++) {
        const a = view === 'side' ? Math.PI * (1.1 + i * 0.17) : Math.PI * (1.08 + i * (0.84 / (n - 1)));
        pts.push([mx + Math.cos(a) * 11.2, hy - 2.5 + Math.sin(a) * 9.8]);
      }
      // leaves
      for (let i = 0; i < n - 1; i++) {
        const p = pts[i], q = pts[i + 1];
        drawLeaf(ctx, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.atan2(q[1] - p[1], q[0] - p[0]) - 0.6, 3.6, 1.4, '#6cc35a', '#2f6a2a', 0.7);
      }
      for (let i = 0; i < n; i++) {
        const [fx, fy] = pts[i];
        const col = cols[i % cols.length];
        ctx.fillStyle = col;
        ctx.strokeStyle = outlineOf(col);
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        for (let k = 0; k < 5; k++) { const a = k * TAU / 5; circ(ctx, fx + Math.cos(a) * 1.7, fy + Math.sin(a) * 1.7, 1.45); }
        ctx.stroke(); ctx.fill();
        ctx.beginPath(); circ(ctx, fx, fy, 1.05); ctx.fillStyle = '#ffc93a'; ctx.fill();
      }
    } else if (h === 'goggles') {
      ctx.strokeStyle = '#4a3226';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      if (view === 'up') { ctx.moveTo(-12, hy - 6); ctx.quadraticCurveTo(0, hy - 3, 12, hy - 6); }
      else if (view === 'side') { ctx.moveTo(-12, hy - 4); ctx.quadraticCurveTo(-2, hy - 8.8, 8, hy - 8.8); }
      else { ctx.moveTo(-12.5, hy - 5); ctx.quadraticCurveTo(0, hy - 9.5, 12.5, hy - 5); }
      ctx.stroke();
      const lens = (lx, ly, r) => {
        ctx.beginPath(); circ(ctx, lx, ly, r + 1.2); fillStroke(ctx, BRONZE, '#6d4a18', ow * 0.8);
        const g = ctx.createRadialGradient(lx - r * 0.4, ly - r * 0.4, 0.3, lx, ly, r);
        g.addColorStop(0, '#e6fbff'); g.addColorStop(1, '#4fb2d8');
        ctx.beginPath(); circ(ctx, lx, ly, r); ctx.fillStyle = g; ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); circ(ctx, lx - r * 0.35, ly - r * 0.35, r * 0.3); ctx.fill();
      };
      if (view === 'down') { lens(-4.4, hy - 8, 3); lens(4.4, hy - 8, 3); }
      else if (view === 'side') lens(6.5, hy - 9, 3);
    }
  };
  const drawHoodBack = () => {
    if (!hood) return;
    const g = ctx.createLinearGradient(0, hy - 14, 0, torsoTop + 4);
    g.addColorStop(0, lighten(oc, 0.12));
    g.addColorStop(1, darken(oc, 0.2));
    ctx.beginPath();
    if (view === 'side') {
      ctx.moveTo(10, hy - 7);
      ctx.bezierCurveTo(9, hy - 16, -8, hy - 17, -13.5, hy - 5);
      ctx.quadraticCurveTo(-16, hy + 4, -12, torsoTop + 3);
      ctx.lineTo(4, torsoTop + 3);
      ctx.quadraticCurveTo(-1, hy + 4, 10, hy - 7);
    } else {
      ctx.moveTo(-14, hy + 2);
      ctx.bezierCurveTo(-15, hy - 15, 15, hy - 15, 14, hy + 2);
      ctx.quadraticCurveTo(14, hy + 8, 9.5, torsoTop + 3.5);
      ctx.lineTo(-9.5, torsoTop + 3.5);
      ctx.quadraticCurveTo(-14, hy + 8, -14, hy + 2);
    }
    ctx.closePath();
    fillStroke(ctx, g, ocOl, ow);
  };
  const drawHoodFront = () => {
    if (!hood) return;
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = darken(oc, 0.1);
    ctx.beginPath();
    if (view === 'down') ctx.ellipse(0, hy + 1, 12.4, 12.2, 0, Math.PI * 0.92, Math.PI * 2.08);
    else if (view === 'side') ctx.ellipse(1.5, hy + 0.5, 11.5, 12, 0, Math.PI * 1.25, Math.PI * 2.0);
    if (view !== 'up') {
      ctx.stroke();
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = ocOl;
      ctx.stroke();
    }
    if (view === 'up') {
      // hood fully covers head from behind; tip
      ctx.beginPath();
      ctx.moveTo(-13.5, hy + 4);
      ctx.bezierCurveTo(-15, hy - 15, 15, hy - 15, 13.5, hy + 4);
      ctx.quadraticCurveTo(13, hy + 9, 9, torsoTop + 3);
      ctx.lineTo(-9, torsoTop + 3);
      ctx.quadraticCurveTo(-13, hy + 9, -13.5, hy + 4);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, hy - 14, 0, torsoTop + 4);
      g.addColorStop(0, lighten(oc, 0.12));
      g.addColorStop(1, darken(oc, 0.2));
      fillStroke(ctx, g, ocOl, ow);
      ctx.strokeStyle = rgba(ocOl, 0.4); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, hy - 11); ctx.lineTo(0, hy + 8); ctx.stroke();
    }
  };

  // ---- compose by view ----
  if (view === 'down') {
    drawCapeBack();
    drawHoodBack();
    drawHairBack();
    drawLegs();
    drawTorso();
    drawArm(-1); drawArm(1);
    drawHead();
    drawFace();
    drawBeard();
    drawHairFront();
    drawHoodFront();
    drawHat();
  } else if (view === 'up') {
    drawLegs();
    drawArm(-1); drawArm(1);
    drawTorso();
    drawHead();
    drawHairFront();
    drawCapeBack();
    drawHoodFront();
    drawHat();
  } else {
    drawArm(-1, true);
    drawHoodBack();
    drawHairBack();
    drawLegs();
    drawCapeBack();
    drawTorso();
    drawHead();
    drawFace();
    drawBeard();
    drawHairFront();
    drawEar();
    drawHoodFront();
    drawHat();
    drawArm(1, false);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Animals
// ---------------------------------------------------------------------------
function tinyEye(ctx, x, y, rx, ry, blink, col) {
  if (blink) {
    ctx.beginPath();
    ctx.moveTo(x - rx, y);
    ctx.quadraticCurveTo(x, y + ry * 0.7, x + rx, y);
    ctx.strokeStyle = col || '#2b1a2a';
    ctx.lineWidth = Math.max(0.9, rx * 0.6);
    ctx.lineCap = 'round';
    ctx.stroke();
    return;
  }
  ctx.beginPath();
  ell(ctx, x, y, rx, ry, 0);
  ctx.fillStyle = col || '#2b1a2a';
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  circ(ctx, x + rx * 0.3, y - ry * 0.35, rx * 0.45);
  ctx.fill();
  ctx.beginPath();
  circ(ctx, x - rx * 0.3, y + ry * 0.4, rx * 0.2);
  ctx.fill();
}

export function drawPig(ctx, x, y, opts) {
  const o = opts || {};
  const t = +o.t || 0;
  const sc = o.scale > 0 ? o.scale : 1;
  const f = o.facing === -1 ? -1 : 1;
  const sit = !!o.sitting;
  const walk = !!o.walking && !sit;
  const C = { body: '#ffb5c6', dark: '#ec86a2', light: '#ffe0e8', snout: '#ff9db6', ol: '#a2475f', hoof: '#8a4a5a', inner: '#ff8aa8' };
  const ow = 1.8;
  const breath = Math.sin(t * (sit ? 1.8 : 2.4));
  const ph = t * 11;
  const bob = walk ? Math.abs(Math.sin(ph)) * 1.4 : 0;
  const blink = (t % 3.3) < 0.13;

  ctx.save();
  ctx.translate(x, y);
  softShadow(ctx, 0, 0, (sit ? 16 : 14) * sc, 4 * sc, 0.3);
  ctx.scale(f * sc, sc);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  let bx, by, brx, bry, hx, hy;
  if (sit) {
    brx = 14.5; bry = 10.6 * (1 + breath * 0.03);
    bx = -1.5; by = -bry;
    hx = 8.5; hy = -16 - breath * 0.4;
  } else {
    brx = 12.8; bry = 9.4 * (1 + breath * 0.02);
    bx = -2; by = -13.2 - bob;
    hx = 9; hy = -16.5 - bob;
  }
  const leg = (lx, far, phase) => {
    const sw = walk ? Math.sin(ph + phase) * 2.2 : 0;
    const lift = walk ? Math.max(0, Math.cos(ph + phase)) * 1.2 : 0;
    const col = far ? darken(C.body, 0.12) : C.body;
    ctx.beginPath();
    ctx.moveTo(lx - 2.3, by + 3);
    ctx.lineTo(lx + 2.3, by + 3);
    ctx.lineTo(lx + 2.1 + sw, -1.6 - lift);
    ctx.quadraticCurveTo(lx + sw, -0.4 - lift, lx - 2.1 + sw, -1.6 - lift);
    ctx.closePath();
    fillStroke(ctx, col, C.ol, ow);
    ctx.beginPath();
    ell(ctx, lx + sw, -1.4 - lift, 2.2, 1.2, 0);
    ctx.fillStyle = C.hoof;
    ctx.fill();
  };
  if (!sit) {
    leg(bx - 6.5, true, Math.PI);
    leg(bx + 7.5, true, 0);
  }
  // curly tail
  {
    const tx0 = bx - brx + 0.8, ty0 = by - bry * 0.25;
    const wag = Math.sin(t * (walk ? 10 : 3)) * 0.8;
    ctx.beginPath();
    ctx.moveTo(tx0, ty0);
    ctx.bezierCurveTo(tx0 - 4, ty0 - 1 + wag, tx0 - 5.5, ty0 - 5.5, tx0 - 2.8, ty0 - 5.6 + wag);
    ctx.bezierCurveTo(tx0 - 0.8, ty0 - 5.4, tx0 - 1.2, ty0 - 2.6, tx0 - 3.2, ty0 - 3.2);
    ctx.strokeStyle = C.ol;
    ctx.lineWidth = 2.9;
    ctx.stroke();
    ctx.strokeStyle = C.dark;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  // body
  ctx.beginPath();
  ell(ctx, bx, by, brx, bry, 0);
  fillStroke(ctx, bodyGrad(ctx, bx, by, brx, C.body, C.dark, 0.45), C.ol, ow);
  ctx.save();
  ctx.beginPath(); ell(ctx, bx, by, brx, bry, 0); ctx.clip();
  ctx.beginPath();
  ctx.ellipse(bx, by, brx * 0.82, bry * 0.75, 0, Math.PI * 1.1, Math.PI * 1.55);
  ctx.strokeStyle = rgba('#ffffff', 0.55);
  ctx.lineWidth = 1.8;
  ctx.stroke();
  // little spot
  ctx.fillStyle = rgba(C.dark, 0.35);
  ctx.beginPath(); ell(ctx, bx - 4, by - 3, 3, 2.2, 0.3); ctx.fill();
  ctx.restore();
  if (!sit) {
    leg(bx - 4.5, false, 0);
    leg(bx + 9, false, Math.PI);
  } else {
    // tucked front trotters + back haunch
    ctx.beginPath();
    ell(ctx, bx - 6, -4.2, 5.5, 4, 0);
    fillStroke(ctx, bodyGrad(ctx, bx - 6, -5, 6, C.body, C.dark, 0.3), C.ol, ow);
    for (const fx of [5.5, 10.5]) {
      ctx.beginPath();
      ell(ctx, fx, -1.8, 2.6, 1.9, 0);
      fillStroke(ctx, C.body, C.ol, ow);
      ctx.fillStyle = C.hoof;
      ctx.beginPath(); ell(ctx, fx + 1.4, -1.8, 1.0, 1.4, 0); ctx.fill();
    }
  }
  // ears (far behind head)
  const ear = (ex, ey, a, far) => {
    const flop = Math.sin(t * 2.2 + (far ? 1 : 0)) * 0.08 + (walk ? Math.sin(ph) * 0.12 : 0);
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(a + flop);
    ctx.beginPath();
    ctx.moveTo(-3.2, 1);
    ctx.quadraticCurveTo(-2.8, -5, 1.5, -6.8);
    ctx.quadraticCurveTo(3.5, -2.5, 3.2, 1);
    ctx.closePath();
    fillStroke(ctx, far ? darken(C.body, 0.1) : C.body, C.ol, ow);
    ctx.beginPath();
    ctx.moveTo(-1.6, 0.4);
    ctx.quadraticCurveTo(-1.3, -3.6, 1.2, -4.8);
    ctx.quadraticCurveTo(2.2, -2, 1.8, 0.4);
    ctx.closePath();
    ctx.fillStyle = C.inner;
    ctx.fill();
    ctx.restore();
  };
  ear(hx + 2.8, hy - 6.2, 0.45, true);
  // head
  ctx.beginPath();
  ell(ctx, hx, hy, 8.8, 8.2, 0);
  fillStroke(ctx, bodyGrad(ctx, hx, hy, 8.8, C.body, C.dark, 0.45), C.ol, ow);
  ear(hx - 3, hy - 5.8, -0.25, false);
  // cheeks
  ctx.fillStyle = rgba('#ff6f8f', 0.45);
  ctx.beginPath();
  ell(ctx, hx - 1.2, hy + 3.4, 2.2, 1.4, 0);
  ctx.fill();
  // snout
  ctx.beginPath();
  ell(ctx, hx + 6.6, hy + 1.6, 3.4, 3.9, 0);
  fillStroke(ctx, bodyGrad(ctx, hx + 6.6, hy + 1.6, 4, C.light, C.snout, 0.3), C.ol, ow);
  ctx.fillStyle = '#b24f69';
  ctx.beginPath();
  ell(ctx, hx + 5.6, hy + 1.8, 0.75, 1.25, 0);
  ell(ctx, hx + 7.8, hy + 1.6, 0.7, 1.2, 0);
  ctx.fill();
  // eyes
  const happyEyes = sit && ((t % 7) > 4.5);
  if (happyEyes) {
    ctx.strokeStyle = '#3a1f2a'; ctx.lineWidth = 1.3;
    for (const [ex, ey] of [[hx - 0.4, hy - 1.6], [hx + 4.2, hy - 2.2]]) {
      ctx.beginPath(); ctx.moveTo(ex - 1.4, ey + 0.6); ctx.quadraticCurveTo(ex, ey - 1.2, ex + 1.4, ey + 0.6); ctx.stroke();
    }
  } else {
    tinyEye(ctx, hx + 4.2, hy - 2.2, 1.15, 1.6, blink);
    tinyEye(ctx, hx - 0.4, hy - 1.6, 1.4, 1.9, blink);
  }
  // mouth
  ctx.beginPath();
  ctx.moveTo(hx + 2.6, hy + 4.9);
  ctx.quadraticCurveTo(hx + 3.8, hy + 6.1, hx + 4.8, hy + 5.3);
  ctx.strokeStyle = C.ol;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

export function drawSheep(ctx, x, y, opts) {
  const o = opts || {};
  const t = +o.t || 0;
  const sc = o.scale > 0 ? o.scale : 1;
  const f = o.facing === -1 ? -1 : 1;
  const walk = !!o.walking;
  const ow = 1.7;
  const ph = t * 10;
  const bob = walk ? Math.abs(Math.sin(ph)) * 1.2 : Math.sin(t * 2) * 0.3;
  const blink = (t % 3.8) < 0.13;
  const face = '#5a4648', faceOl = '#2e2024';
  const wool = '#fbf7ee', woolDark = '#ddd3c2', woolOl = '#9a8a78';
  const graze = !walk && ((t % 8) > 5.5);
  const g = graze ? Math.sin(((t % 8) - 5.5) / 2.5 * Math.PI) : 0;

  ctx.save();
  ctx.translate(x, y);
  softShadow(ctx, 0, 0, 14 * sc, 3.8 * sc, 0.3);
  ctx.scale(f * sc, sc);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const bx = -1.5, by = -15.5 - bob;
  const leg = (lx, far, phase) => {
    const sw = walk ? Math.sin(ph + phase) * 2 : 0;
    const lift = walk ? Math.max(0, Math.cos(ph + phase)) * 1.2 : 0;
    ctx.beginPath();
    ctx.moveTo(lx, by + 4);
    ctx.lineTo(lx + sw, -2 - lift);
    ctx.strokeStyle = faceOl;
    ctx.lineWidth = 4.4;
    ctx.stroke();
    ctx.strokeStyle = far ? darken(face, 0.2) : face;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.beginPath();
    ell(ctx, lx + sw + 0.3, -1.3 - lift, 1.9, 1.2, 0);
    ctx.fillStyle = '#2e2024';
    ctx.fill();
  };
  leg(bx - 6, true, Math.PI);
  leg(bx + 6.5, true, 0);
  leg(bx - 3.5, false, 0);
  leg(bx + 8.5, false, Math.PI);
  // wool body
  const puffs = [];
  const N = 11;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU;
    const px = bx + Math.cos(a) * 10.5, py = by + Math.sin(a) * 6.8;
    const r = 4.6 + ((i * 7) % 3) * 0.5;
    puffs.push((c) => circ(c, px, py, r));
  }
  puffs.push((c) => ell(c, bx, by, 11, 7.5, 0));
  const wg = ctx.createRadialGradient(bx - 4, by - 6, 1, bx, by, 16);
  wg.addColorStop(0, '#ffffff');
  wg.addColorStop(0.6, wool);
  wg.addColorStop(1, woolDark);
  union(ctx, puffs, wg, woolOl, ow);
  // wool texture curls
  ctx.strokeStyle = rgba(woolDark, 0.9);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (const [cx, cy] of [[bx - 5, by - 1], [bx + 2, by + 1.5], [bx - 1, by - 4], [bx + 5, by - 2.5], [bx - 7, by + 3]]) {
    ctx.moveTo(cx + 1.6, cy);
    ctx.arc(cx, cy, 1.6, 0, Math.PI * 1.3);
  }
  ctx.stroke();
  // head
  const hx = bx + 11.5, hy = by - 2.5 + g * 7;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(0.25 + g * 0.5);
  // ears
  for (const [ex, ey, a, far] of [[-1, -3.5, -0.9, true], [-3, -2, -2.4, false]]) {
    ctx.beginPath();
    ell(ctx, ex + Math.cos(a) * 3, ey + Math.sin(a) * 1.5, 3.2, 1.6, a * 0.25 + (far ? -0.5 : 0.4));
    fillStroke(ctx, far ? darken(face, 0.2) : face, faceOl, ow * 0.9);
  }
  ctx.beginPath();
  ell(ctx, 1.2, 0.5, 5.2, 6.4, -0.15);
  fillStroke(ctx, bodyGrad(ctx, 1.2, 0.5, 6, '#6e5a5c', '#3e2f32', 0.25), faceOl, ow);
  // wool tuft
  union(ctx, [(c) => circ(c, -1.2, -5.2, 2.6), (c) => circ(c, 1.6, -6.1, 2.8), (c) => circ(c, 4.2, -4.8, 2.3)], wool, woolOl, ow * 0.9);
  // eyes (white with dark pupils)
  for (const [ex, ey, r] of [[0.2, -0.8, 1.7], [3.8, -1.2, 1.4]]) {
    if (blink) {
      ctx.beginPath(); ctx.moveTo(ex - r, ey); ctx.quadraticCurveTo(ex, ey + r * 0.8, ex + r, ey);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke();
    } else {
      ctx.beginPath(); circ(ctx, ex, ey, r); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.beginPath(); ell(ctx, ex + r * 0.15, ey + r * 0.1, r * 0.62, r * 0.75, 0); ctx.fillStyle = '#1e1418'; ctx.fill();
      ctx.beginPath(); circ(ctx, ex + r * 0.4, ey - r * 0.3, r * 0.28); ctx.fillStyle = '#fff'; ctx.fill();
    }
  }
  ctx.fillStyle = rgba('#ff8fa8', 0.55);
  ctx.beginPath(); ell(ctx, -0.5, 2.6, 1.5, 0.9, 0); ctx.fill();
  ctx.fillStyle = '#2a1b1e';
  ctx.beginPath(); ell(ctx, 3.2, 4.3, 1.1, 0.7, 0); ctx.fill();
  ctx.restore();
  ctx.restore();
}

export function drawChicken(ctx, x, y, opts) {
  const o = opts || {};
  const t = +o.t || 0;
  const sc = o.scale > 0 ? o.scale : 1;
  const f = o.facing === -1 ? -1 : 1;
  const walk = !!o.walking;
  const ow = 1.5;
  const ph = t * 13;
  const bob = walk ? Math.abs(Math.sin(ph)) * 1.0 : 0;
  const peckT = (t % 3.4);
  const peck = !walk && peckT > 2.6 ? Math.sin((peckT - 2.6) / 0.8 * Math.PI) : 0;
  const blink = (t % 2.9) < 0.12;
  const body = '#fffaf0', bodyDark = '#ead9bb', ol = '#9a7d58';

  ctx.save();
  ctx.translate(x, y);
  softShadow(ctx, 0, 0, 8.5 * sc, 2.6 * sc, 0.3);
  ctx.scale(f * sc, sc);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const bx = -0.8, by = -8.6 - bob;
  // legs
  for (const [lx, phase] of [[-2.2, 0], [1.2, Math.PI]]) {
    const sw = walk ? Math.sin(ph + phase) * 1.6 : 0;
    const lift = walk ? Math.max(0, Math.cos(ph + phase)) * 1 : 0;
    ctx.strokeStyle = '#e8902a';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(lx, by + 4);
    ctx.lineTo(lx + sw, -0.6 - lift);
    ctx.moveTo(lx + sw - 1.2, -0.3 - lift); ctx.lineTo(lx + sw + 1.8, -0.3 - lift);
    ctx.stroke();
  }
  // tail feathers
  const tw = Math.sin(t * 3) * 0.1;
  const feathers = [];
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI * (0.62 + i * 0.12) + tw;
    feathers.push((c) => leafPath(c, bx - 5, by - 1, a, 7.5 - i * 0.6, 2.4));
  }
  // head position
  const hx = bx + 5.2 + peck * 2.5, hy = by - 6.2 + peck * 6;
  const shapes = feathers.concat([
    (c) => ell(c, bx, by, 7.4, 6.4, 0),
    (c) => circ(c, hx, hy, 4.3),
    (c) => { c.moveTo(bx + 2, by - 3.5); c.quadraticCurveTo(hx - 3, hy + 2, hx - 2.5, hy); c.lineTo(hx + 2.5, hy + 1.5); c.quadraticCurveTo(bx + 7, by - 1, bx + 6, by + 1); c.closePath(); },
  ]);
  // comb (behind head outline)
  ctx.save();
  ctx.translate(hx, hy);
  ctx.beginPath();
  circ(ctx, -1.4, -4, 1.7); circ(ctx, 0.6, -4.8, 1.9); circ(ctx, 2.4, -3.8, 1.5);
  fillStroke(ctx, '#ff4f5e', '#9c2232', ow * 0.9);
  ctx.restore();
  union(ctx, shapes, bodyGrad(ctx, bx, by - 3, 10, body, bodyDark, 0.6), ol, ow);
  // wing
  ctx.beginPath();
  ctx.moveTo(bx - 3.5, by - 1.5);
  ctx.quadraticCurveTo(bx + 1, by - 3.5, bx + 3.5, by - 0.5);
  ctx.quadraticCurveTo(bx + 2, by + 4, bx - 3.5, by + 2.5);
  ctx.quadraticCurveTo(bx - 4.8, by + 0.5, bx - 3.5, by - 1.5);
  fillStroke(ctx, lighten(bodyDark, 0.4), ol, ow * 0.8);
  ctx.strokeStyle = rgba(ol, 0.5); ctx.lineWidth = 0.6;
  ctx.beginPath(); ctx.moveTo(bx - 2.5, by + 0.5); ctx.lineTo(bx + 1.5, by + 1.5); ctx.stroke();
  // beak
  ctx.beginPath();
  ctx.moveTo(hx + 3.3, hy - 1.2);
  ctx.quadraticCurveTo(hx + 6.6, hy - 0.2, hx + 3.4, hy + 1.4);
  ctx.closePath();
  fillStroke(ctx, '#ffc23a', '#a8661a', ow * 0.8);
  // wattle
  ctx.beginPath();
  ell(ctx, hx + 3, hy + 2.6, 1.1, 1.6, 0);
  fillStroke(ctx, '#ff4f5e', '#9c2232', ow * 0.7);
  tinyEye(ctx, hx + 1.4, hy - 1.0, 0.95, 1.25, blink);
  ctx.fillStyle = rgba('#ff8fa8', 0.5);
  ctx.beginPath(); ell(ctx, hx + 0.2, hy + 1.6, 1.2, 0.7, 0); ctx.fill();
  ctx.restore();
}
