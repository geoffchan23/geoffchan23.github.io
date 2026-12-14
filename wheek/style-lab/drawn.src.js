// Wheek style lab, round 6: hand-drawn look over hidden 3D.
// A 3D model gives the fill (flat colour, painted patches) and an ID/depth buffer.
// Outlines are traced from that buffer and drawn as real 2D strokes (gaps, wobble, taper,
// fur tufts). Faces, toes and costume props are 2D marks pinned to 3D anchor points,
// so every character still turns all the way round.
// Build: esbuild drawn.src.js --bundle --format=esm --minify --legal-comments=eof --outfile=drawn.js
import * as THREE from "three";
import { R, smin, smax, hex, vnoise, rotInv, prim, sampleGrid, grad, surfaceNets, orient, GL_NOISE } from "./turntable.src.js";

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const nrm3 = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const add3 = (a, b, s = 1) => a.map((v, i) => v + b[i] * s);
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const n1 = (x) => vnoise(x, 0.37, 0.71); // 1D noise 0..1

// ---------------- characters ----------------
function march(sdf, o, dir) { let t = 0; for (let i = 0; i < 400; i++) { const d = sdf(add3(o, dir, t)); if (d > -1e-4) break; t += Math.max(-d, 0.002); } return add3(o, dir, t); }
function anchor(sdf, o, dir) { const p = march(sdf, o, nrm3(dir)); return { p, n: grad({ sdf }, p, 0.01) }; }

const GUINEA_BODY = (() => {
  const P = {
    main: { c: [-0.08, 0.55, 0], r: [0.72, 0.55, 0.62] },
    head: { c: [0.3, 0.62, 0], r: [0.5, 0.5, 0.56] },
    base: { c: [-0.05, 0.27, 0], r: [0.8, 0.28, 0.7] },
    muz: { c: [0.7, 0.56, 0], r: [0.15, 0.14, 0.2] },
    ear: { c: [0.26, 1.0, 0.5], r: [0.15, 0.045, 0.13], m: 1, R: rotInv(1.05, 0, 0.35) },
    ff: { c: [0.5, 0.055, 0.2], r: [0.11, 0.06, 0.09], m: 1 },
    bf: { c: [-0.45, 0.055, 0.4], r: [0.13, 0.06, 0.1], m: 1 },
  };
  const body = (p) => { let d = prim(p, P.main); d = smin(d, prim(p, P.head), 0.35); d = smin(d, prim(p, P.base), 0.25); d = smin(d, prim(p, P.muz), 0.1); return smax(d, 0.02 - p[1], 0.1); };
  return { P, body };
})();

const GCOATS = {
  tri: { name: "Tri-colour", base: "#fffdf8", cols: ["#6f6764", "#eaa77c", "#f3b9ae"], f: (p, part) => [0.3 - dist3(p, [0.42, 0.84, 0.42]), Math.max(part === 1 && p[2] < 0 ? 1 : -1, 0.2 - dist3(p, [-0.55, 0.6, -0.5])), part === 2 ? 1 : -1], tuft: 0.6 },
  aby: { name: "Abyssinian", base: "#fffdf8", cols: ["#ec9f6f", "#f3b9ae", "#000000"], f: (p, part) => [Math.max(0.3 - dist3(p, [0.42, 0.78, 0.36]), 0.3 - dist3(p, [0.42, 0.78, -0.36]), 0.28 - dist3(p, [-0.5, 0.45, 0.45]), part === 1 ? 1 : -1), part === 2 ? 1 : -1, -1], tuft: 1.6, spiky: 1 },
  dal: { name: "Himalayan", base: "#fffdf8", cols: ["#6b5f5c", "#6b5f5c", "#000000"], f: (p, part) => [Math.max(0.12 - Math.hypot((p[0] - 0.84) * 0.8, p[1] - 0.6, p[2] * 1.1), part === 1 ? 1 : -1), part === 2 ? 1 : -1, -1], tuft: 0.8 },
  buff: { name: "Buff", base: "#f2dfaf", cols: ["#b9a093", "#f3c2b2", "#000000"], f: (p, part) => [part === 1 ? 1 : -1, part === 2 ? 1 : -1, -1], tuft: 0.7 },
  dutch: { name: "Ginger and white", base: "#fffdf8", cols: ["#f0ae74", "#f3c2b2", "#000000"], f: (p, part) => [Math.max(0.32 - dist3(p, [0.4, 0.8, 0.38]), 0.32 - dist3(p, [0.4, 0.8, -0.38]), -0.12 - p[0], part === 1 ? 1 : -1), part === 2 ? 1 : -1, -1], tuft: 0.5 },
};

function guinea(coatKey) {
  const { P, body } = GUINEA_BODY, coat = GCOATS[coatKey];
  const ear = (p) => prim(p, P.ear);
  const feet = (p) => Math.min(prim(p, P.ff), prim(p, P.bf));
  const hc = [0.32, 0.66, 0];
  const eyeR = anchor(body, hc, [0.6, 0.16, 0.78]), bl = anchor(body, hc, [0.6, -0.12, 0.8]);
  return {
    kind: "guinea", coat, base: coat.base, cols: coat.cols,
    parts: [
      { id: 1, sdf: body, bmin: [-0.95, -0.05, -0.8], bmax: [0.95, 1.2, 0.8], h: 0.02, body: 1 },
      { id: 2, sdf: ear, bmin: [0.02, 0.85, -0.72], bmax: [0.5, 1.17, 0.72], h: 0.012 },
      { id: 3, sdf: feet, bmin: [-0.62, -0.02, -0.55], bmax: [0.66, 0.14, 0.55], h: 0.014 },
    ],
    fields: (p, id) => coat.f(p, id === 2 ? 1 : id === 3 ? 2 : 0),
    eyes: [eyeR, { p: [eyeR.p[0], eyeR.p[1], -eyeR.p[2]], n: [eyeR.n[0], eyeR.n[1], -eyeR.n[2]] }],
    blush: [bl, { p: [bl.p[0], bl.p[1], -bl.p[2]], n: [bl.n[0], bl.n[1], -bl.n[2]] }],
    nose: anchor(body, [0.7, 0.6, 0], [1, 0, 0]),
    toes: [[0.6, 0.05, 0.2], [0.6, 0.05, -0.2]].map((p) => ({ p, n: [1, 0, 0] })),
    top: { p: [0.2, 1.12, 0], n: [0, 1, 0] },
    bbox: [[-0.95, 0, -0.8], [0.95, 1.18, 0.8]],
    tuft: coat.tuft, spiky: coat.spiky || 0, eyeSize: 0.045, eyeTall: 1.3,
  };
}

function bunny(role) {
  const P = {
    main: { c: [0, 0.72, 0], r: [0.46, 0.68, 0.5] },
    base: { c: [0, 0.3, 0], r: [0.55, 0.3, 0.56] },
    ear: { c: [-0.04, 1.62, 0.19], r: [0.07, 0.36, 0.14], m: 1, R: rotInv(-0.22, 0, 0.12) },
    arm: { c: [0.3, 0.62, 0.36], r: [0.13, 0.11, 0.1], m: 1, R: rotInv(0, 0, 0.5) },
    ft: { c: [0.28, 0.045, 0.22], r: [0.13, 0.055, 0.1], m: 1 },
    tail: { c: [-0.48, 0.32, 0], r: [0.14, 0.14, 0.14] },
  };
  const body = (p) => smax(smin(prim(p, P.main), prim(p, P.base), 0.22), 0.02 - p[1], 0.1);
  const ear = (p) => prim(p, P.ear);
  const limbs = (p) => Math.min(prim(p, P.arm), prim(p, P.ft), prim(p, P.tail));
  const hc = [0, 0.95, 0];
  const e = anchor(body, hc, [0.86, -0.02, 0.5]), bl = anchor(body, hc, [0.76, -0.2, 0.62]);
  const R0 = ROLES[role] || ROLES.plain;
  return {
    kind: "bunny", role: R0, base: "#fffbf3", cols: [R0.cloth || "#000000", "#f6c3c3", "#000000"],
    parts: [
      { id: 1, sdf: body, bmin: [-0.65, -0.05, -0.65], bmax: [0.65, 1.45, 0.65], h: 0.02, body: 1 },
      { id: 2, sdf: ear, bmin: [-0.25, 1.15, -0.45], bmax: [0.2, 2.05, 0.45], h: 0.013 },
      { id: 3, sdf: limbs, bmin: [-0.7, -0.03, -0.55], bmax: [0.5, 0.8, 0.55], h: 0.014 },
    ],
    fields: (p, id) => {
      const inner = id === 2 && p[0] > P.ear.c[0] ? 0.55 - Math.hypot((p[1] - 1.6) / 0.3, (Math.abs(p[2]) - 0.19) / 0.09) : -1;
      const cloth = R0.clothF ? R0.clothF(p, id) : -1;
      return [cloth, inner, -1];
    },
    eyes: [e, { p: [e.p[0], e.p[1], -e.p[2]], n: [e.n[0], e.n[1], -e.n[2]] }],
    blush: [bl, { p: [bl.p[0], bl.p[1], -bl.p[2]], n: [bl.n[0], bl.n[1], -bl.n[2]] }],
    nose: anchor(body, [0.2, 0.86, 0], [1, 0, 0]),
    toes: [[0.4, 0.04, 0.22], [0.4, 0.04, -0.22]].map((p) => ({ p, n: [1, 0, 0] })),
    top: { p: [0.05, 1.38, 0], n: [0, 1, 0] },
    bbox: [[-0.66, 0, -0.66], [0.66, 2.0, 0.66]],
    tuft: 0.25, spiky: 0, eyeSize: 0.04, eyeTall: 1.2, bigBlush: 1,
  };
}

// costume roles for the host bunny: colour field painted on the 3D body + a 2D prop
const apron = (p, id) => (id === 1 && p[0] > 0.18 && p[1] < 0.78 && p[1] > 0.08 ? 0.05 : -1);
export const ROLES = {
  plain: { name: "Just the bunny", job: "Host", prop: null, expr: "neutral" },
  shop: { name: "Squeakmart", job: "Shopkeeper", cloth: "#9fd3b6", clothF: apron, prop: "kerchief", expr: "happy" },
  buyer: { name: "Out shopping", job: "Buyer", prop: "tote", expr: "sparkle" },
  boutique: { name: "Fluff Boutique", job: "Designer", prop: "beret", expr: "wink" },
  vet: { name: "Guinea Vet", job: "Vet", cloth: "#cfe6f2", clothF: (p, id) => (id === 1 && p[0] > -0.1 && p[1] < 0.95 ? 0.05 : -1), prop: "mirror", expr: "neutral" },
  slime: { name: "Slime Lab", job: "Scientist", cloth: "#d8f2b8", clothF: (p, id) => (id === 1 && p[1] < 0.95 ? 0.05 : -1), prop: "goggles", expr: "wide" },
  fair: { name: "Fun Fair", job: "Ringmaster", prop: "tophat", expr: "open" },
  post: { name: "Post Office", job: "Postie", prop: "cap", expr: "happy" },
  farm: { name: "Guinea Farm", job: "Farmer", cloth: "#9cb7dd", clothF: (p, id) => (id === 1 && p[1] < 0.6 && p[1] > 0.06 ? 0.05 : -1), prop: "straw", expr: "happy" },
  lucky: { name: "Lucky Hollow", job: "Dealer", prop: "shades", expr: "smug" },
  merchant: { name: "Wandering Merchant", job: "Merchant", cloth: "#b6a4d8", clothF: (p, id) => (id === 1 && p[1] < 0.9 ? 0.05 : -1), prop: "wizard", expr: "closed" },
};

// ---------------- meshes ----------------
function partGeo(part, fields) {
  const S = { sdf: part.sdf, bmin: part.bmin, bmax: part.bmax };
  const G = sampleGrid(S, part.h);
  const { pos, idx } = surfaceNets(G); orient(S, pos, idx);
  const N = pos.length / 3, nor = new Float32Array(N * 3), f = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
    nor.set(grad(S, p, 0.01), i * 3);
    const v = fields(p, part.id); f[i * 4] = v[0]; f[i * 4 + 1] = v[1]; f[i * 4 + 2] = v[2]; f[i * 4 + 3] = 0;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("f", new THREE.BufferAttribute(f, 4)); g.setIndex(idx);
  return g;
}

// ---------------- styles ----------------
export const STYLES = [
  { key: "ink", name: "A · Chunky ink", how: "Thick dark line with little gaps where the light hits, flat white fur, soft painted patches, dot eyes, a Y nose, toe marks and zigzag fur tufts.",
    paper: "#f7f1d2", line: "#4b403e", lw: 2.6, gaps: 1, wob: 0.7, eye: "#3b3130", hi: 0, blush: 0.0, mouth: "y", shade: 0, grain: 0, pencil: 0, furStroke: 0 },
  { key: "pastel", name: "B · Pastel pencil", how: "Thin warm-brown pencil line, pastel colour with soft shading, shiny eyes, pink blush and a little ω mouth.",
    paper: "#fdfaf5", line: "#9a6a55", lw: 1.5, gaps: 0.25, wob: 0.5, eye: "#5a3a32", hi: 1, blush: 0.55, mouth: "w", shade: 1, grain: 0, pencil: 1, furStroke: 0 },
  { key: "crayon", name: "C · Crayon fluff", how: "Crayon-textured colour, fur drawn as short strokes around the edge, soft broken outline.",
    paper: "#ecebe8", line: "#7b5545", lw: 1.3, gaps: 0.6, wob: 0.9, eye: "#2a2226", hi: 1, blush: 0.5, mouth: "y", shade: 1, grain: 1, pencil: 1, furStroke: 1 },
];

const fillMat = (C) => new THREE.ShaderMaterial({
  uniforms: { base: { value: new THREE.Vector3(...hex(C.base)) }, c1: { value: new THREE.Vector3(...hex(C.cols[0])) }, c2: { value: new THREE.Vector3(...hex(C.cols[1])) }, c3: { value: new THREE.Vector3(...hex(C.cols[2])) }, shade: { value: 0 }, grain: { value: 0 }, bot: { value: 0 }, L: { value: new THREE.Vector3() } },
  vertexShader: `attribute vec4 f; varying vec4 vF; varying vec3 vP; varying vec3 vN; varying vec3 vV;
    void main(){ vF=f; vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 base,c1,c2,c3,L; uniform float shade,grain,bot; varying vec4 vF; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${GL_NOISE}
    void main(){ float nz=(vn3(vP*7.)-.5)+(vn3(vP*19.)-.5)*.55;
      vec3 c=base;
      c=mix(c,c1,smoothstep(-.012,.012,vF.x+nz*.07));
      c=mix(c,c2,smoothstep(-.012,.012,vF.y+nz*.05));
      c=mix(c,c3,smoothstep(-.012,.012,vF.z+nz*.05));
      vec3 n=normalize(vN);
      if(bot>.5){ c=mix(c,vec3(.965,.8,.77),smoothstep(.15,.0,vP.y+nz*.03)*.85); }
      if(shade>.5){ float face=max(dot(n,vV),0.); float w=dot(n,L)*.5+.5;
        c=mix(c*vec3(.9,.86,.86),c,smoothstep(.15,.75,face)*.6+smoothstep(.25,.7,w)*.4); c=mix(c,vec3(1.),.06); }
      if(grain>.5){ float g=vn2(gl_FragCoord.xy*.9)*.6+vn2(gl_FragCoord.xy*.23)*.4; c*=.9+.13*g; c=mix(c,vec3(1.),step(.78,vn2(gl_FragCoord.xy*1.7))*.35); }
      gl_FragColor=vec4(c,1.); }`,
});
const idMat = (id) => new THREE.ShaderMaterial({ uniforms: { id: { value: id } },
  vertexShader: `void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float id; void main(){ float d=gl_FragCoord.z*65535.; float hi=floor(d/256.); float lo=d-hi*256.; gl_FragColor=vec4(id/255.,hi/255.,lo/255.,1.); }` });

// ---------------- contour tracing ----------------
function trace(ids, dep, W, H, k) {
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : ids[y * W + x]);
  const dAt = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 1 : dep[y * W + x]);
  const inM = (x, y) => at(x, y) === k;
  const pts = new Map(), adj = new Map();
  const key = (t, x, y) => t + "," + x + "," + y;
  const mk = (t, x, y) => {
    const kk = key(t, x, y); if (pts.has(kk)) return kk;
    const a = t === "h" ? [x, y] : [x, y], b = t === "h" ? [x + 1, y] : [x, y + 1];
    const ia = inM(a[0], a[1]); const inn = ia ? a : b, out = ia ? b : a;
    const oid = at(out[0], out[1]);
    const keep = oid === 0 || dAt(inn[0], inn[1]) < dAt(out[0], out[1]) - 2e-4;
    const px = t === "h" ? x + 1 : x + 0.5, py = t === "h" ? y + 0.5 : y + 1;
    pts.set(kk, { x: px, y: py, keep, ext: oid === 0, ox: out[0] - inn[0], oy: out[1] - inn[1] });
    return kk;
  };
  const seg = (a, b) => { (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); };
  for (let y = -1; y < H; y++) for (let x = -1; x < W; x++) {
    const tl = inM(x, y), tr = inM(x + 1, y), br = inM(x + 1, y + 1), bl = inM(x, y + 1);
    const c = (tl ? 8 : 0) | (tr ? 4 : 0) | (br ? 2 : 0) | (bl ? 1 : 0);
    if (c === 0 || c === 15) continue;
    const T = () => mk("h", x, y), B = () => mk("h", x, y + 1), L = () => mk("v", x, y), Rr = () => mk("v", x + 1, y);
    switch (c) {
      case 1: case 14: seg(L(), B()); break;
      case 2: case 13: seg(B(), Rr()); break;
      case 3: case 12: seg(L(), Rr()); break;
      case 4: case 11: seg(T(), Rr()); break;
      case 6: case 9: seg(T(), B()); break;
      case 7: case 8: seg(L(), T()); break;
      case 5: seg(L(), B()); seg(T(), Rr()); break;
      case 10: seg(L(), T()); seg(B(), Rr()); break;
    }
  }
  const seen = new Set(), loops = [];
  for (const s of adj.keys()) {
    if (seen.has(s)) continue;
    const loop = []; let cur = s, prev = null;
    while (cur && !seen.has(cur)) { seen.add(cur); loop.push(pts.get(cur)); const nb = adj.get(cur).filter((q) => q !== prev && !seen.has(q)); prev = cur; cur = nb[0]; }
    if (loop.length > 6) loops.push(loop);
  }
  return loops;
}
function runs(loop) { // split a closed loop into drawable runs
  const n = loop.length; let start = loop.findIndex((p) => !p.keep);
  if (start < 0) return [{ pts: loop.concat([loop[0]]), closed: true }];
  const out = []; let cur = [];
  for (let i = 1; i <= n; i++) { const p = loop[(start + i) % n]; if (p.keep) cur.push(p); else { if (cur.length > 3) out.push({ pts: cur }); cur = []; } }
  if (cur.length > 3) out.push({ pts: cur });
  return out;
}
function chaikin(pts, it = 2) {
  for (let k = 0; k < it; k++) {
    const o = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const lerp = (t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, ext: a.ext && b.ext, ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t });
      o.push(lerp(0.25), lerp(0.75));
    }
    o.push(pts[pts.length - 1]); pts = o;
  }
  return pts;
}

// ---------------- 2D drawing ----------------
export function strokePath(g, pts, st, sc, seed, opts = {}) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const tot = L[L.length - 1]; if (tot < 3 * sc) return;
  const lw = st.lw * sc * (opts.w || 1);
  const passes = st.pencil === 2 ? [[0.8, 0.8, 0.25], [0.5, 0.55, -0.35], [0.35, 0.45, 0.55]] : st.pencil ? [[0.85, 0.8, 0.35], [0.55, 0.55, -0.4]] : [[1, 1, 0]];
  for (const [wm, al, jit] of passes) {
    g.globalAlpha = al * (opts.alpha || 1); g.strokeStyle = opts.color || st.line; g.lineCap = "round"; g.lineJoin = "round";
    let prev = null;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], s = L[i];
      // gaps where the light hits (outer edge facing up-left) and a few random ones
      const on = Math.hypot(p.ox, p.oy) || 1, ox = p.ox / on, oy = p.oy / on;
      const light = -0.55 * ox - 0.83 * oy;
      const gap = st.gaps && !opts.noGap && ((light > 0.6 && n1(s / (sc * 22) + seed) > 1 - 0.4 * st.gaps) || n1(s / (sc * 40) + seed * 3.1) > 1 - 0.12 * st.gaps);
      if (gap) { prev = null; continue; }
      const wob = st.wob * sc * (n1(s / (sc * 18) + seed * 1.7) - 0.5) * 2 + jit * sc;
      const q = { x: p.x + ox * (wob + (opts.off ? opts.off(s, p) : 0)), y: p.y + oy * (wob + (opts.off ? opts.off(s, p) : 0)) };
      if (prev) {
        const taper = Math.min(1, Math.sqrt(Math.min(s, tot - s) / (7 * sc) + 0.15));
        g.lineWidth = lw * wm * taper * (0.85 + 0.3 * n1(s / (sc * 30) + seed * 2.3));
        if (st.pencil === 2) g.globalAlpha = al * (opts.alpha || 1) * (0.55 + 0.45 * n1(s / (sc * 3.5) + seed * 7 + wm * 13));
        g.beginPath(); g.moveTo(prev.x, prev.y); g.lineTo(q.x, q.y); g.stroke();
      }
      prev = q;
    }
  }
  g.globalAlpha = 1;
}
export function line2(g, st, sc, pts, w = 1, color, alpha = 1) { // simple hand line for faces/props
  g.strokeStyle = color || st.line; g.lineCap = "round"; g.lineJoin = "round"; g.globalAlpha = alpha;
  g.lineWidth = st.lw * sc * w; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.stroke(); g.globalAlpha = 1;
}
export function arc(cx, cy, rx, ry, a0, a1, n = 10) { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * (i / n); o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return o; }
export function ell(g, cx, cy, rx, ry, fill, rot = 0) { g.fillStyle = fill; g.beginPath(); g.ellipse(cx, cy, Math.max(rx, 0.3), Math.max(ry, 0.3), rot, 0, Math.PI * 2); g.fill(); }

function drawEye(g, st, sc, x, y, rx, ry, expr, side) {
  const w = 0.9;
  if (expr === "wink" && side < 0) expr = "happy";
  if (expr === "happy") return line2(g, st, sc, arc(x, y + ry * 0.3, rx * 1.4, ry * 0.8, Math.PI * 1.05, Math.PI * 1.95), w);
  if (expr === "closed") return line2(g, st, sc, arc(x, y - ry * 0.2, rx * 1.4, ry * 0.6, Math.PI * 0.1, Math.PI * 0.9), w);
  if (expr === "squint") { const d = side; return line2(g, st, sc, [[x - rx * 1.2 * d, y - ry * 0.7], [x + rx * 1.1 * d, y], [x - rx * 1.2 * d, y + ry * 0.7]], w); }
  if (expr === "smug") return line2(g, st, sc, [[x - rx * 1.3, y], [x + rx * 1.3, y]], w * 1.1);
  if (expr === "sparkle") { g.fillStyle = st.eye; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 - Math.PI / 2, r = i % 2 ? rx * 0.55 : rx * 1.7; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * (ry / rx) * 0.85); } g.fill(); return; }
  if (expr === "wide") { ell(g, x, y, rx * 1.9, ry * 1.6, "#ffffff"); g.strokeStyle = st.line; g.lineWidth = st.lw * sc * 0.6; g.beginPath(); g.ellipse(x, y, rx * 1.9, ry * 1.6, 0, 0, Math.PI * 2); g.stroke(); ell(g, x, y + ry * 0.2, rx * 0.8, ry * 0.75, st.eye); return; }
  ell(g, x, y, rx, ry, st.eye);
  if (st.hi === 2) { ell(g, x - rx * 0.28, y - ry * 0.25, rx * 0.22, ry * 0.42, "#fff8f2", -0.25); }
  else if (st.hi) { ell(g, x - rx * 0.3, y - ry * 0.38, rx * 0.38, rx * 0.38, "#ffffff"); }
}

// ---------------- renderer ----------------
const cam = new THREE.PerspectiveCamera(18, 1.2, 0.1, 60);
const LW = new THREE.Vector3(-0.5, 0.8, 0.5).normalize();
let idRT = null;
function idTarget(W, H) { if (!idRT || idRT.width !== W || idRT.height !== H) { idRT && idRT.dispose(); idRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.UnsignedByteType }); } return idRT; }

export function build(C) {
  const scene = new THREE.Scene(), pivot = new THREE.Group(), inner = new THREE.Group(); scene.add(pivot); pivot.add(inner);
  const [bmin, bmax] = C.bbox;
  inner.position.x = -(bmin[0] + bmax[0]) / 2;
  const fm = fillMat(C);
  const meshes = C.parts.map((pt) => { const m = new THREE.Mesh(partGeo(pt, C.fields), fm); m.userData.id = pt.id; m.userData.idm = idMat(pt.id); inner.add(m); return m; });
  const hgt = bmax[1] - bmin[1], wid = Math.max(bmax[0] - bmin[0], bmax[2] - bmin[2]);
  const cy = hgt * 0.47, tf = Math.tan((18 / 2) * Math.PI / 180);
  const fill = document.createElement("canvas"), fg = fill.getContext("2d", { willReadFrequently: true });

  function draw(ctx, ang, w, h, st, opt = {}) {
    const ss = 2, W = w * ss, H = h * ss, sc = Math.min(w, h) / 200; // sc: stroke scale
    cam.aspect = w / h; const dist = Math.max((hgt * 0.66) / tf, (wid * 0.52) / (tf * cam.aspect)) + 0.4; cam.position.set(0, cy + dist * 0.14, dist); cam.lookAt(0, cy, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    pivot.rotation.y = ang; scene.updateMatrixWorld();
    fm.uniforms.shade.value = st.shade; fm.uniforms.grain.value = st.grain; fm.uniforms.bot.value = st.bot || 0; fm.uniforms.L.value.copy(LW).transformDirection(cam.matrixWorldInverse);
    // 1. fill
    R.setSize(W, H, false); R.setRenderTarget(null); R.setClearColor(0, 0); R.clear(); R.render(scene, cam);
    fill.width = w; fill.height = h; fg.clearRect(0, 0, w, h); fg.drawImage(R.domElement, 0, 0, w, h);
    // 2. ids + depth
    const T = idTarget(W, H); meshes.forEach((m) => { m.userData.fm = m.material; m.material = m.userData.idm; });
    R.setRenderTarget(T); R.setClearColor(0, 0); R.clear(); R.render(scene, cam); R.setRenderTarget(null);
    meshes.forEach((m) => (m.material = m.userData.fm));
    const buf = new Uint8Array(W * H * 4); R.readRenderTargetPixels(T, 0, 0, W, H, buf);
    const ids = new Uint8Array(W * H), dep = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((H - 1 - y) * W + x) * 4, o = y * W + x; ids[o] = buf[i + 3] ? buf[i] : 0; dep[o] = buf[i + 3] ? (buf[i + 1] * 256 + buf[i + 2]) / 65535 : 1; }
    const idAt = (x, y) => { const X = Math.round(x * ss), Y = Math.round(y * ss); return X < 0 || Y < 0 || X >= W || Y >= H ? 0 : ids[Y * W + X]; };
    // 3. compose
    const g = ctx;
    if (!opt.noBg) { g.fillStyle = st.paper; g.fillRect(0, 0, w, h); }
    // floor shadow
    const proj = (p) => { const v = new THREE.Vector3(...p).applyMatrix4(inner.matrixWorld).project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h, v.z]; };
    const fl = [proj([bmin[0] * 0.8, 0, 0]), proj([bmax[0] * 0.8, 0, 0]), proj([0, 0, bmin[2] * 0.85]), proj([0, 0, bmax[2] * 0.85]), proj([(bmin[0] + bmax[0]) / 2, 0, 0])];
    if (st.shade) { const xs = fl.map((p) => p[0]), ys = fl.map((p) => p[1]); g.globalAlpha = 0.14; ell(g, fl[4][0], fl[4][1] - 0.01 * h, (Math.max(...xs) - Math.min(...xs)) / 2 * 1.05, Math.max(6 * sc, (Math.max(...ys) - Math.min(...ys)) / 2), "#6b5a50"); g.globalAlpha = 1; }
    g.drawImage(fill, 0, 0);
    const fdata = fg.getImageData(0, 0, w, h).data;
    const fillAt = (x, y) => { const X = clamp(Math.round(x), 0, w - 1), Y = clamp(Math.round(y), 0, h - 1), i = (Y * w + X) * 4; return `rgb(${fdata[i]},${fdata[i + 1]},${fdata[i + 2]})`; };
    // contours
    const order = [...C.parts].sort((a, b) => b.id - a.id);
    let seed = 1;
    for (const pt of order) {
      const loops = trace(ids, dep, W, H, pt.id);
      for (const loop of loops) for (const r of runs(loop)) {
        let pts = r.pts.map((p) => ({ x: p.x / ss, y: p.y / ss, ext: p.ext, ox: p.ox, oy: p.oy }));
        pts = chaikin(pts, 2); seed += 1.37;
        // fur tufts on the outer edge of the body
        let off = null;
        if (pt.body && C.tuft > 0 && !st.furStroke) {
          const spike = C.spiky; const per = (st.bumps ? 6 : 9) * sc;
          off = (s, p) => {
            if (!p.ext) return 0;
            const z = n1(s / (sc * 26) + seed * 4.1); const top = p.oy < -0.5;
            const thr = spike && top ? 0.45 : 1 - 0.16 * C.tuft;
            if (z < thr) return 0;
            const k = clamp((z - thr) / (1 - thr) * 3, 0, 1);
            const t = (s % per) / per; const tri = 1 - Math.abs(t * 2 - 1);
            return (st.bumps ? Math.sqrt(tri) * 1.6 : tri * tri * (spike && top ? 7 : 3.6)) * sc * k;
          };
          // fill the tuft spikes with the local fur colour
          let L0 = 0; g.lineWidth = 1;
          for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1], b = pts[i]; L0 += Math.hypot(b.x - a.x, b.y - a.y);
            const o = off(L0, b); if (o < 0.6 * sc) continue;
            const on = Math.hypot(b.ox, b.oy) || 1;
            g.fillStyle = fillAt(b.x - (b.ox / on) * 3 * sc, b.y - (b.oy / on) * 3 * sc);
            g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x + (b.ox / on) * o, b.y + (b.oy / on) * o); g.lineTo(b.x - (b.ox / on) * 1.5 * sc, b.y - (b.oy / on) * 1.5 * sc); g.fill();
          }
        }
        // crayon: fur as short strokes along the edge, inside the shape
        if (st.furStroke && pt.body) {
          let L0 = 0;
          for (let i = 1; i < pts.length; i += 1) {
            const a = pts[i - 1], b = pts[i]; L0 += Math.hypot(b.x - a.x, b.y - a.y); if (!b.ext) continue;
            if (n1(L0 / (2.2 * sc) + seed) < 0.45) continue;
            const on = Math.hypot(b.ox, b.oy) || 1, ox = b.ox / on, oy = b.oy / on, len = (3 + 5 * n1(L0 / (4 * sc) + seed * 2)) * sc;
            const col = fillAt(b.x - ox * 6 * sc, b.y - oy * 6 * sc);
            const tx = -oy * 1.6 * sc, ty = ox * 1.6 * sc;
            line2(g, st, sc, [[b.x - ox * len, b.y - oy * len], [b.x + ox * len * 0.45 + tx, b.y + oy * len * 0.45 + ty]], 0.7, col, 1);
            if (n1(L0 / (3 * sc) + seed * 5) > 0.6) line2(g, st, sc, [[b.x - ox * len * 0.2, b.y - oy * len * 0.2], [b.x + ox * len * 0.5 + tx, b.y + oy * len * 0.5 + ty]], 0.3, st.line, 0.3);
          }
        }
        strokePath(g, pts, st, sc, seed, { off, w: pt.body ? (st.furStroke ? 0.7 : 1) : 0.85, alpha: st.furStroke ? 0.55 : 1 });
      }
    }
    // 4. face and marks, pinned to 3D anchors
    const camW = cam.position.clone();
    const vis = (a, thr = 0.12) => {
      const pw = new THREE.Vector3(...a.p).applyMatrix4(inner.matrixWorld), nw = new THREE.Vector3(...a.n).applyQuaternion(pivot.quaternion);
      const f = nw.dot(camW.clone().sub(pw).normalize()); const s = proj(a.p);
      return { x: s[0], y: s[1], f, ok: f > thr, nx: nw.x };
    };
    const expr = opt.expr || (C.role && C.role.expr) || "neutral";
    const us = (() => { const a = proj([0, C.top.p[1], 0]), b = proj([0, C.top.p[1] + 0.1, 0]); return Math.abs(a[1] - b[1]); })(); // px per 0.1 units
    const eR = C.eyeSize * 10 * us;
    const blushOn = st.blush || C.bigBlush;
    for (const [i, b] of C.blush.entries()) { const v = vis(b, 0.2); if (!v.ok || idAt(v.x, v.y) !== (C.faceId || 1) || !blushOn) continue; const k = C.bigBlush ? 1.5 : 1; g.globalAlpha = (st.blush || 0.5) * clamp(v.f * 1.5, 0, 1); ell(g, v.x, v.y, eR * 2.2 * k * (0.4 + 0.6 * v.f), eR * 1.3 * k, "#f39aa4"); g.globalAlpha = 1; if (!st.blush) line2(g, st, sc, [[v.x - eR, v.y + eR * 0.4], [v.x - eR * 0.4, v.y - eR * 0.4]], 0.4, "#e0707e"); }
    for (const [i, e] of C.eyes.entries()) {
      const v = vis(e); if (!v.ok || idAt(v.x, v.y) !== (C.faceId || 1)) continue;
      const fo = clamp(v.f, 0, 1);
      drawEye(g, st, sc, v.x, v.y, eR * (0.35 + 0.65 * fo), eR * C.eyeTall, expr, i === 0 ? 1 : -1);
    }
    const nv = vis(C.nose, 0.05);
    if (nv.ok && idAt(nv.x, nv.y) === (C.faceId || 1)) {
      const fo = clamp(nv.f, 0, 1), a = eR * 1.1, sx = 0.35 + 0.65 * fo, x = nv.x, y = nv.y;
      const Y = [[x - a * sx, y - a * 0.55], [x, y + a * 0.1], [x + a * sx, y - a * 0.55]];
      if (st.mouth === "jin") {
        const b = a * 0.75;
        line2(g, st, sc, [[x - b * 0.45 * sx, y - b * 0.3], [x, y + b * 0.05], [x + b * 0.45 * sx, y - b * 0.3]], 0.6);
        line2(g, st, sc, [[x, y + b * 0.05], [x, y + b * 0.6]], 0.6);
        if (expr === "open" || expr === "tongue") { g.fillStyle = "#f2a0a4"; g.beginPath(); g.ellipse(x, y + b * 0.95, b * 0.3 * sx, b * 0.38, 0, 0, Math.PI * 2); g.fill(); line2(g, st, sc, arc(x, y + b * 0.62, b * 0.34 * sx, b * 0.7, 0.15, Math.PI - 0.15, 8), 0.55); }
        line2(g, st, sc, arc(x - b * 0.42 * sx, y + b * 0.55, b * 0.42 * sx, b * 0.42, -0.2, Math.PI * 0.75, 8).reverse(), 0.55);
        line2(g, st, sc, arc(x + b * 0.42 * sx, y + b * 0.55, b * 0.42 * sx, b * 0.42, Math.PI * 0.25, Math.PI * 1.2, 8), 0.55);
      } else if (st.mouth === "y" || C.kind === "guinea") { line2(g, st, sc, Y, 0.8); line2(g, st, sc, [[x, y + a * 0.1], [x, y + a * 0.75]], 0.8); }
      if (st.mouth !== "jin" && (st.mouth === "w" || C.kind === "bunny")) {
        const my = y + a * (C.kind === "guinea" ? 0.95 : 0.3);
        if (expr === "open") { g.fillStyle = "#8a3f3f"; g.beginPath(); g.ellipse(x, my + a * 0.4, a * 0.55 * sx, a * 0.55, 0, 0, Math.PI); g.fill(); ell(g, x, my + a * 0.72, a * 0.3 * sx, a * 0.18, "#f29aa0"); }
        else if (expr === "smug") line2(g, st, sc, arc(x + a * 0.2, my, a * 0.6 * sx, a * 0.35, 0.1, Math.PI * 0.8), 0.75);
        else { line2(g, st, sc, arc(x - a * 0.34 * sx, my, a * 0.34 * sx, a * 0.36, 0, Math.PI), 0.75); line2(g, st, sc, arc(x + a * 0.34 * sx, my, a * 0.34 * sx, a * 0.36, 0, Math.PI), 0.75); }
      }
    }
    for (const t of C.toes) {
      const v = vis(t, -0.2); const id = idAt(v.x, v.y - 2 * sc); if (id !== 3) continue;
      const a = eR * 0.55; for (let k = -1; k <= 1; k++) line2(g, st, sc, arc(v.x + k * a * 1.6, v.y - a * 1.1, a * 0.75, a * 0.8, Math.PI * 0.05, Math.PI * 0.95, 6), 0.6);
    }
    if (opt.marks) { const t = proj(C.top.p); for (const k of [-1, 0, 1]) line2(g, st, sc, [[t[0] + k * us * 1.3, t[1] - us * 1.2 + Math.abs(k) * us * 0.4], [t[0] + k * us * 1.9, t[1] - us * 2.1 + Math.abs(k) * us * 0.4]], 1.1); }
    const prop = opt.prop || (C.role && C.role.prop); if (prop) drawProp(g, st, sc, C, proj, vis, us, eR, idAt, prop);
  }
  return { draw };
}

// ---------------- costume props (2D, pinned to anchors) ----------------
function drawProp(g, st, sc, C, proj, vis, us, eR, idAt, prop) {
  const top = proj(C.top.p), head = proj([0.05, 1.0, 0]);
  const fillLine = (pts, fill, close = true) => { g.fillStyle = fill; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); if (close) g.closePath(); g.fill(); line2(g, st, sc, close ? pts.concat([pts[0]]) : pts, 0.85); };
  const x = top[0], y = top[1], u = us;
  const eyes = C.eyes.map((e) => vis(e));
  switch (prop) {
    case "bow": { const b = proj(C.bow || C.top.p); for (const k of [-1, 1]) fillLine([[b[0], b[1]], [b[0] + k * u * 1.6, b[1] - u * 0.9], [b[0] + k * u * 1.6, b[1] + u * 0.9]], "#f4a7b9"); ell(g, b[0], b[1], u * 0.45, u * 0.45, "#f4a7b9"); break; }
    case "net": { const s = proj([0.5, 0.45, 0.35]); line2(g, st, sc, [[s[0], s[1] + u * 2], [s[0] + u * 2.5, s[1] - u * 5]], 1.1, "#c58a4a"); g.fillStyle = "rgba(255,255,255,.5)"; g.beginPath(); g.ellipse(s[0] + u * 3.1, s[1] - u * 6.6, u * 1.5, u * 1.9, 0.35, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#c58a4a"; g.lineWidth = st.lw * sc; g.stroke(); break; }
    case "beret": fillLine(arc(x - u * 0.6, y + u * 0.6, u * 3.6, u * 1.6, Math.PI, Math.PI * 2, 16), "#e46a6a"); ell(g, x + u * 0.3, y - u * 1.1, u * 0.4, u * 0.4, "#e46a6a"); break;
    case "tophat": fillLine([[x - u * 3.2, y + u * 0.5], [x + u * 3.2, y + u * 0.5], [x + u * 3.2, y - u * 0.1], [x + u * 2, y - u * 0.1], [x + u * 2, y - u * 4], [x - u * 2, y - u * 4], [x - u * 2, y - u * 0.1], [x - u * 3.2, y - u * 0.1]], "#3d3550"); fillLine([[x - u * 2, y - u * 0.9], [x + u * 2, y - u * 0.9], [x + u * 2, y - u * 1.7], [x - u * 2, y - u * 1.7]], "#e8575f"); break;
    case "cap": fillLine(arc(x, y + u * 0.8, u * 3, u * 2.2, Math.PI, Math.PI * 2, 16), "#6f9be0"); fillLine([[x + u * 0.5, y + u * 0.7], [x + u * 4.2, y + u * 1.1], [x + u * 4, y + u * 0.3], [x + u * 0.8, y + u * 0.1]], "#557ec2"); break;
    case "straw": fillLine(arc(x, y + u * 0.9, u * 5.2, u * 1.4, 0, Math.PI * 2, 24), "#f1d48a"); fillLine(arc(x, y + u * 0.6, u * 2.6, u * 2.4, Math.PI, Math.PI * 2, 16), "#f1d48a"); fillLine([[x - u * 2.6, y + u * 0.5], [x + u * 2.6, y + u * 0.5], [x + u * 2.5, y - u * 0.2], [x - u * 2.5, y - u * 0.2]], "#e77f6d"); break;
    case "wizard": fillLine([[x - u * 4, y + u * 0.9], [x + u * 4, y + u * 0.9], [x + u * 1.8, y + u * 0.1], [x + u * 2.6, y - u * 5.5], [x - u * 1.6, y + u * 0.1]], "#6b5aa8"); for (const [a, b] of [[0.6, -1.5], [-0.4, -0.3], [1.5, -3.2]]) ell(g, x + a * u, y + b * u, u * 0.28, u * 0.28, "#ffe27a"); break;
    case "goggles": { const yy = y + u * 1.6; fillLine([[x - u * 3.4, yy], [x + u * 3.4, yy], [x + u * 3.4, yy + u * 0.6], [x - u * 3.4, yy + u * 0.6]], "#6f7d72"); for (const k of [-1, 1]) { ell(g, x + k * u * 1.4, yy + u * 0.3, u * 1.1, u * 0.9, "#8fe3a0"); g.strokeStyle = st.line; g.lineWidth = st.lw * sc * 0.85; g.beginPath(); g.ellipse(x + k * u * 1.4, yy + u * 0.3, u * 1.1, u * 0.9, 0, 0, Math.PI * 2); g.stroke(); ell(g, x + k * u * 1.4 - u * 0.4, yy, u * 0.25, u * 0.25, "#ffffff"); } break; }
    case "mirror": { const yy = y + u * 1.5; line2(g, st, sc, arc(x, yy + u * 2.2, u * 3.3, u * 2.2, Math.PI * 1.05, Math.PI * 1.95, 14), 0.9, "#7a8a96"); ell(g, x, yy - u * 0.1, u * 1.1, u * 1.1, "#e7f3fa"); g.strokeStyle = st.line; g.lineWidth = st.lw * sc * 0.85; g.beginPath(); g.arc(x, yy - u * 0.1, u * 1.1, 0, Math.PI * 2); g.stroke(); ell(g, x - u * 0.35, yy - u * 0.45, u * 0.3, u * 0.3, "#ffffff"); break; }
    case "shades": { const ok = eyes.filter((e) => e.ok); if (!ok.length) break; const xs = ok.map((e) => e.x), cy = ok[0].y; const minx = Math.min(...xs) - eR * 2.4, maxx = Math.max(...xs) + eR * 2.4;
      for (const e of ok) fillLine([[e.x - eR * 2.3, cy - eR * 1.2], [e.x + eR * 2.3, cy - eR * 1.2], [e.x + eR * 1.9, cy + eR * 1.3], [e.x - eR * 1.9, cy + eR * 1.3]], "#1f1b22");
      line2(g, st, sc, [[minx, cy - eR], [maxx, cy - eR]], 1); for (const e of ok) ell(g, e.x - eR * 1.1, cy - eR * 0.5, eR * 0.6, eR * 0.3, "#ffffff"); break; }
    case "kerchief": { const n = proj([0.32, 0.86, 0]); fillLine([[n[0] - u * 3, n[1] - u * 0.6], [n[0] + u * 3, n[1] - u * 0.6], [n[0], n[1] + u * 1.8]], "#f28c8c"); ell(g, n[0] - u * 0.8, n[1] + u * 0.1, u * 0.22, u * 0.22, "#ffffff"); ell(g, n[0] + u * 0.6, n[1] - u * 0.1, u * 0.22, u * 0.22, "#ffffff"); break; }
    case "tote": { const s = proj([0.2, 0.55, 0.5]); fillLine([[s[0] - u * 2, s[1]], [s[0] + u * 2, s[1]], [s[0] + u * 1.7, s[1] + u * 3], [s[0] - u * 1.7, s[1] + u * 3]], "#f3e1b9"); line2(g, st, sc, arc(s[0], s[1], u * 1.3, u * 1.8, Math.PI, Math.PI * 2), 0.85); ell(g, s[0], s[1] + u * 1.5, u * 0.9, u * 0.5, "#ff9a6b"); line2(g, st, sc, [[s[0] + u * 0.5, s[1] + u * 1.2], [s[0] + u * 1.1, s[1] + u * 0.4]], 0.7, "#6ab26a"); break; }
  }
}

// ---- second style: standing guinea with a separate head (gives the cheek line) and legs ----
const G2 = (() => {
  const P = {
    main: { c: [-0.18, 0.5, 0], r: [0.68, 0.42, 0.52] },
    rump: { c: [-0.55, 0.47, 0], r: [0.42, 0.4, 0.5] },
    head: { c: [0.38, 0.7, 0], r: [0.47, 0.46, 0.5] },
    muz: { c: [0.73, 0.64, 0], r: [0.16, 0.15, 0.22] },
    ear: { c: [0.14, 1.08, 0.4], r: [0.15, 0.045, 0.13], m: 1, R: rotInv(1.0, 0, 0.45) },
    fl: { c: [0.4, 0.16, 0.2], r: [0.1, 0.16, 0.09], m: 1 },
    ff: { c: [0.46, 0.04, 0.2], r: [0.13, 0.05, 0.095], m: 1 },
    bl: { c: [-0.58, 0.13, 0.32], r: [0.17, 0.12, 0.12], m: 1 },
  };
  const body = (p) => smax(smin(prim(p, P.main), prim(p, P.rump), 0.22), 0.1 - p[1], 0.12);
  const head = (p) => smin(prim(p, P.head), prim(p, P.muz), 0.1);
  const legs = (p) => Math.min(smin(prim(p, P.fl), prim(p, P.ff), 0.05), prim(p, P.bl));
  const ear = (p) => prim(p, P.ear);
  return { P, body, head, legs, ear };
})();
export const G2COATS = {
  peach: { name: "Peach and white", base: "#fffdfb", cols: ["#f3c39e", "#e9c3b4", "#000000"], f: (p, part) => [Math.max(0.3 - dist3(p, [0.42, 0.86, 0.38]), -0.05 - p[0] - 0.25 * (p[1] - 0.5) + 0.06 * Math.sin(p[2] * 6), part === 1 ? 1 : -1), part === 1 ? 0.3 - dist3(p, [0.14, 1.08, Math.sign(p[2]) * 0.4]) : -1, -1] },
  tri: { name: "Tri-colour", base: "#fffdfb", cols: ["#b9aaa4", "#f3c39e", "#000000"], f: (p, part) => [Math.max(0.27 - dist3(p, [0.42, 0.86, -0.38]), 0.24 - dist3(p, [-0.6, 0.6, -0.4])), Math.max(0.27 - dist3(p, [0.42, 0.86, 0.38]), 0.22 - dist3(p, [-0.3, 0.8, 0.3]), part === 1 && p[2] > 0 ? 1 : -1), -1] },
  cream: { name: "Butter", base: "#f8e3b4", cols: ["#fffdfb", "#e9c3b4", "#000000"], f: (p, part) => [0.2 - Math.hypot((p[0] - 0.78) * 0.9, p[1] - 0.6, p[2] * 1.3), -1, -1] },
  grey: { name: "Silver and white", base: "#fffdfb", cols: ["#cfc3bd", "#e9c3b4", "#000000"], f: (p, part) => [Math.max(0.28 - dist3(p, [0.4, 0.85, 0.4]), -0.25 - p[0], part === 1 ? 1 : -1), -1, -1] },
  heart: { name: "Heart patch", base: "#fffdfb", cols: ["#f3c39e", "#e9c3b4", "#000000"], f: (p, part) => [Math.max(0.24 - dist3(p, [0.4, 0.88, 0.42]), 0.22 - dist3(p, [0.4, 0.88, -0.42]), (() => { const q = [p[0] + 0.45, p[1] - 0.62, p[2] - 0.5]; const x = q[0] / 0.18, y = q[1] / 0.18 + 0.4 * Math.abs(x) ** 0.8; return p[2] > 0.3 ? 0.06 * (1 - Math.hypot(x, y)) : -1; })(), part === 1 ? 1 : -1), -1, -1] },
};
function guinea2(coatKey) {
  const { P, body, head, legs, ear } = G2, coat = G2COATS[coatKey];
  const hc = P.head.c;
  const e = anchor(head, hc, [0.62, 0.36, 0.7]), bl = anchor(head, hc, [0.55, -0.1, 0.83]);
  return {
    kind: "guinea", coat, base: coat.base, cols: coat.cols,
    parts: [
      { id: 1, sdf: body, bmin: [-1.05, 0.05, -0.65], bmax: [0.55, 0.95, 0.65], h: 0.02, body: 1 },
      { id: 4, sdf: head, bmin: [-0.12, 0.2, -0.56], bmax: [0.92, 1.2, 0.56], h: 0.018, body: 1 },
      { id: 2, sdf: ear, bmin: [-0.12, 0.92, -0.66], bmax: [0.38, 1.26, 0.66], h: 0.012 },
      { id: 3, sdf: legs, bmin: [-0.8, -0.02, -0.5], bmax: [0.62, 0.34, 0.5], h: 0.013 },
    ],
    fields: (p, id) => coat.f(p, id === 2 ? 1 : id === 3 ? 2 : 0),
    eyes: [e, { p: [e.p[0], e.p[1], -e.p[2]], n: [e.n[0], e.n[1], -e.n[2]] }],
    blush: [bl, { p: [bl.p[0], bl.p[1], -bl.p[2]], n: [bl.n[0], bl.n[1], -bl.n[2]] }],
    nose: anchor(head, [0.72, 0.7, 0], [1, 0, 0]), faceId: 4,
    toes: [[0.57, 0.03, 0.2], [0.57, 0.03, -0.2]].map((p) => ({ p, n: [1, 0, 0] })),
    top: { p: [0.3, 1.16, 0], n: [0, 1, 0] }, bow: [0.1, 1.15, 0.34],
    bbox: [[-1.05, 0, -0.66], [0.92, 1.24, 0.66]],
    tuft: 0.9, spiky: 0, eyeSize: 0.034, eyeTall: 1.55,
  };
}
export const SKETCH = { key: "sketch", name: "Pastel sketch", how: "Measured from refs 4 and 5: thin crayon line in rosy brown, pure white fur with pale peach patches, pink-tinted toes, small tall eyes with a soft highlight, a tiny 人 mouth, cheek and leg lines.",
  paper: "#fcfaf7", line: "#a37f73", lw: 1.35, gaps: 0.5, wob: 0.55, eye: "#5b3b35", hi: 2, blush: 0.32, mouth: "jin", shade: 0, grain: 0, pencil: 2, furStroke: 0, bot: 1, bumps: 1 };
export function makeChar(kind, key) { return kind === "bunny" ? bunny(key) : kind === "g2" ? guinea2(key) : guinea(key); }
export { GCOATS };
export const VIEWS = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => -Math.PI / 2 + (k * Math.PI) / 4);
export const VIEW_NAMES = ["Front", "Front 3/4", "Side", "Back 3/4", "Back", "Back 3/4", "Side", "Front 3/4"];
