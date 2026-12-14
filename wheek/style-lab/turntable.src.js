// Wheek style lab, round 4: one guinea, many rendering methods, real 360.
// Build: npm i three@0.187.0 esbuild, then: esbuild turntable.src.js --bundle --format=esm --minify --legal-comments=eof --outfile=turntable.js
// The guinea is a signed distance field (SDF) built from ellipsoids. From it we get:
// a smooth mesh (surface nets), a coarse faceted mesh, voxels, a 3D texture for
// raymarching, and surface points for stippling. Every renderer turns the same model.
// Source of turntable.js: bundle with esbuild (see style-lab/README notes in the commit).
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// ---------------- small math ----------------
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const smin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
export const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export function hash3(x, y, z) { const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); }
export function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let fx = x - xi, fy = y - yi, fz = z - zi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
  const L = (a, b, t) => a + (b - a) * t;
  const c = (i, j, k) => hash3(xi + i, yi + j, zi + k);
  return L(L(L(c(0, 0, 0), c(1, 0, 0), fx), L(c(0, 1, 0), c(1, 1, 0), fx), fy),
           L(L(c(0, 0, 1), c(1, 0, 1), fx), L(c(0, 1, 1), c(1, 1, 1), fx), fy), fz);
}
const fbm = (x, y, z) => 0.6 * vnoise(x, y, z) + 0.3 * vnoise(x * 2.1, y * 2.1, z * 2.1) + 0.1 * vnoise(x * 4.3, y * 4.3, z * 4.3);

export function rotInv(rx, ry, rz) { // returns transpose of Rz*Ry*Rx (inverse rotation)
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const R = [
    [cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx],
    [sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx],
    [-sy, cy * sx, cy * cx],
  ];
  return [[R[0][0], R[1][0], R[2][0]], [R[0][1], R[1][1], R[2][1]], [R[0][2], R[1][2], R[2][2]]];
}
export function ell(x, y, z, r) {
  const k0 = Math.hypot(x / r[0], y / r[1], z / r[2]);
  const k1 = Math.hypot(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2]));
  return k1 < 1e-9 ? -Math.min(r[0], r[1], r[2]) : (k0 * (k0 - 1)) / k1;
}
export function prim(p, P) {
  let x = p[0] - P.c[0], y = p[1] - P.c[1], z = (P.m ? Math.abs(p[2]) : p[2]) - P.c[2];
  if (P.R) { const R = P.R; const a = R[0][0] * x + R[0][1] * y + R[0][2] * z, b = R[1][0] * x + R[1][1] * y + R[1][2] * z, c = R[2][0] * x + R[2][1] * y + R[2][2] * z; x = a; y = b; z = c; }
  return ell(x, y, z, P.r);
}

// ---------------- the guinea ----------------
export function makeModel(ch) { // ch: 0 = real proportions, 1 = chibi
  const L = (a, b) => a + (b - a) * ch, hs = L(1, 1.32);
  const hc = [L(0.62, 0.5), L(0.64, 0.8), 0];
  const M = { ch, hs, hc };
  M.body = { c: [L(-0.2, -0.12), 0.52, 0], r: [L(1, 0.78), L(0.54, 0.52), L(0.62, 0.6)] };
  M.rump = { c: [L(-0.68, -0.52), 0.55, 0], r: [0.55, 0.52, 0.58] };
  M.head = { c: hc, r: [0.48 * hs, 0.44 * hs, 0.45 * hs] };
  M.muzzle = { c: [hc[0] + 0.4 * hs, hc[1] - 0.08 * hs, 0], r: [0.25 * hs, 0.23 * hs, 0.29 * hs] };
  M.cheek = { c: [hc[0] + 0.26 * hs, hc[1] - 0.15 * hs, 0.19 * hs], r: [0.2 * hs, 0.17 * hs, 0.16 * hs], m: 1 };
  M.ear = { c: [hc[0] - 0.12 * hs, hc[1] + 0.33 * hs, 0.33 * hs], r: [0.17 * hs, 0.035 * hs, 0.15 * hs], m: 1, R: rotInv(0.8, 0, 0.25) };
  M.ffoot = { c: [hc[0] - 0.02, 0.06, 0.22], r: [0.12, 0.06, 0.09], m: 1 };
  M.bfoot = { c: [L(-0.72, -0.56), 0.06, 0.32], r: [0.17, 0.06, 0.11], m: 1 };
  M.sdf = (p) => {
    let d = prim(p, M.body);
    d = smin(d, prim(p, M.rump), 0.25);
    d = smin(d, prim(p, M.head), 0.3);
    d = smin(d, prim(p, M.muzzle), 0.12);
    d = smin(d, prim(p, M.cheek), 0.1);
    d = smax(d, 0.03 - p[1], 0.1);
    d = smin(d, prim(p, M.ear), 0.04);
    d = smin(d, prim(p, M.ffoot), 0.09);
    d = smin(d, prim(p, M.bfoot), 0.09);
    return d;
  };
  const surf = (o, dir) => { let t = 0; for (let i = 0; i < 200; i++) { const d = M.sdf([o[0] + dir[0] * t, o[1] + dir[1] * t, o[2] + dir[2] * t]); if (d > -1e-4) break; t += Math.max(-d, 0.002); } return t; };
  const nrm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  const ed = nrm([0.5, 0.3, 0.81]);
  M.eyeR = L(0.075, 0.105);
  const te = surf(hc, ed) - M.eyeR * 0.45;
  M.eye = [hc[0] + ed[0] * te, hc[1] + ed[1] * te, ed[2] * te];
  const nd = nrm([1, 0.18, 0]);
  const tn = surf(M.muzzle.c, nd);
  M.nose = [M.muzzle.c[0] + nd[0] * tn, M.muzzle.c[1] + nd[1] * tn, 0];
  M.bmin = [-1.4, -0.1, -1.0]; M.bmax = [1.75, 1.85, 1.0];
  M.cx = L(0.1, 0.12);
  return M;
}

export const COATS = {
  dutch: { name: "Ginger dutch", a: "#f2a65a", b: "#fffaf3", pat: "dutch" },
  tort: { name: "Tortie and white", a: "#3d2c2c", b: "#fffaf3", c: "#f2a65a", pat: "patch" },
  golden: { name: "Golden", a: "#f6c25c", b: "#fff3d6", pat: "solid" },
  himi: { name: "Himalayan", a: "#3d2c2c", b: "#fffaf3", pat: "himi" },
  roan: { name: "Slate roan", a: "#7b8796", b: "#fffaf3", pat: "roan" },
};

// returns [r,g,b (sRGB 0..1), furAmount]
export function colorAt(p, coat, M) {
  const A = hex(coat.a), B = hex(coat.b), C = coat.c ? hex(coat.c) : A;
  const x = p[0], y = p[1], z = Math.abs(p[2]), hx = M.hc[0], hs = M.hs;
  let col = A, fur = 1;
  if (coat.pat === "dutch") {
    const blaze = x > hx - 0.18 * hs && y > 0.3 && z < 0.06 * hs + Math.max(0, x - (hx + 0.08 * hs)) * 0.55;
    const band = x > M.body.c[0] + (M.ch ? 0.12 : 0.1) && x < hx - 0.2 * hs;
    if (blaze || band || (y < 0.16 && x > M.body.c[0])) col = B;
  } else if (coat.pat === "patch") {
    const n = fbm(x * 1.7 + 3.1, y * 1.7 + 1.3, z * 1.7 + (p[2] < 0 ? 5.7 : 0));
    col = n > 0.56 ? B : n < 0.42 ? C : A;
  } else if (coat.pat === "himi") {
    col = B;
    const pt = Math.min(prim(p, M.muzzle) + 0.04, prim(p, M.ear) - 0.01, prim(p, M.ffoot) - 0.02, prim(p, M.bfoot) - 0.02);
    col = mixc(B, A, clamp(0.5 - pt * 12, 0, 1));
  } else if (coat.pat === "roan") {
    if (x < hx - 0.28 * hs) { const h = hash3(Math.floor(x * 34), Math.floor(y * 34), Math.floor(p[2] * 34)); col = h > 0.5 ? mixc(A, B, 0.8) : A; }
  }
  if (prim(p, M.ear) < 0.02) { col = mixc(col, [0.35, 0.2, 0.18], 0.22); fur = 0.25; }
  if (prim(p, M.ffoot) < 0.02 || prim(p, M.bfoot) < 0.02) { if (coat.pat !== "himi") col = [0.94, 0.74, 0.7]; fur = 0; }
  const dn = Math.hypot(x - M.nose[0], y - M.nose[1], p[2]);
  if (dn < 0.06 * hs) { col = coat.pat === "himi" ? [0.42, 0.28, 0.27] : [0.93, 0.58, 0.62]; fur = 0; }
  else if (dn < 0.11 * hs) fur = Math.min(fur, 0.3);
  return [col[0], col[1], col[2], fur];
}

// ---------------- meshing: surface nets ----------------
export function sampleGrid(M, h) {
  const n = [0, 1, 2].map((i) => Math.ceil((M.bmax[i] - M.bmin[i]) / h) + 1);
  const v = new Float32Array(n[0] * n[1] * n[2]);
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++)
    v[i + n[0] * (j + n[1] * k)] = M.sdf([M.bmin[0] + i * h, M.bmin[1] + j * h, M.bmin[2] + k * h]);
  return { n, v, h, bmin: M.bmin };
}
export function grad(M, p, e = 0.004) {
  const g = [0, 1, 2].map((i) => { const a = p.slice(), b = p.slice(); a[i] += e; b[i] -= e; return M.sdf(a) - M.sdf(b); });
  const l = Math.hypot(...g) || 1; return g.map((x) => x / l);
}
export function surfaceNets(G) {
  const { n, v, h, bmin } = G, [nx, ny, nz] = n;
  const id = (i, j, k) => i + nx * (j + ny * k);
  const cellV = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1);
  const cid = (i, j, k) => i + (nx - 1) * (j + (ny - 1) * k);
  const pos = [];
  const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const d = C.map((c) => v[id(i + c[0], j + c[1], k + c[2])]);
    let neg = 0; for (const x of d) if (x < 0) neg++;
    if (neg === 0 || neg === 8) continue;
    let sx = 0, sy = 0, sz = 0, cnt = 0;
    for (const [a, b] of E) {
      if ((d[a] < 0) === (d[b] < 0)) continue;
      const t = d[a] / (d[a] - d[b]);
      sx += C[a][0] + (C[b][0] - C[a][0]) * t; sy += C[a][1] + (C[b][1] - C[a][1]) * t; sz += C[a][2] + (C[b][2] - C[a][2]) * t; cnt++;
    }
    cellV[cid(i, j, k)] = pos.length / 3;
    pos.push(bmin[0] + (i + sx / cnt) * h, bmin[1] + (j + sy / cnt) * h, bmin[2] + (k + sz / cnt) * h);
  }
  const idx = [];
  const quad = (a, b, c, d) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v0 = v[id(i, j, k)];
    if ((v0 < 0) !== (v[id(i + 1, j, k)] < 0)) quad(cellV[cid(i, j - 1, k - 1)], cellV[cid(i, j, k - 1)], cellV[cid(i, j, k)], cellV[cid(i, j - 1, k)]);
    if ((v0 < 0) !== (v[id(i, j + 1, k)] < 0)) quad(cellV[cid(i - 1, j, k - 1)], cellV[cid(i, j, k - 1)], cellV[cid(i, j, k)], cellV[cid(i - 1, j, k)]);
    if ((v0 < 0) !== (v[id(i, j, k + 1)] < 0)) quad(cellV[cid(i - 1, j - 1, k)], cellV[cid(i, j - 1, k)], cellV[cid(i, j, k)], cellV[cid(i - 1, j, k)]);
  }
  return { pos, idx };
}
export function orient(M, pos, idx) { // make every triangle face outwards
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const u = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]], w = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]];
    const fn = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const ce = [(pos[a] + pos[b] + pos[c]) / 3, (pos[a + 1] + pos[b + 1] + pos[c + 1]) / 3, (pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3];
    const g = grad(M, ce, 0.01);
    if (fn[0] * g[0] + fn[1] * g[1] + fn[2] * g[2] < 0) { const s = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = s; }
  }
}
function smoothGeo(M, coat, h) {
  const G = sampleGrid(M, h);
  const { pos, idx } = surfaceNets(G);
  orient(M, pos, idx);
  const N = pos.length / 3, nor = new Float32Array(N * 3), col = new Float32Array(N * 3), fur = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
    const g = grad(M, p); nor.set(g, i * 3);
    const c = colorAt(p, coat, M); col[i * 3] = lin(c[0]); col[i * 3 + 1] = lin(c[1]); col[i * 3 + 2] = lin(c[2]); fur[i] = c[3];
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setAttribute("fur", new THREE.BufferAttribute(fur, 1));
  geo.setIndex(idx);
  return { geo, grid: G };
}
function facetGeo(M, coat, h) {
  const { pos, idx } = surfaceNets(sampleGrid(M, h));
  orient(M, pos, idx);
  const P = [], C = [];
  for (let t = 0; t < idx.length; t += 3) {
    const ce = [0, 0, 0];
    for (let q = 0; q < 3; q++) { const a = idx[t + q] * 3; P.push(pos[a], pos[a + 1], pos[a + 2]); ce[0] += pos[a] / 3; ce[1] += pos[a + 1] / 3; ce[2] += pos[a + 2] / 3; }
    const c = colorAt(ce, coat, M);
    for (let q = 0; q < 3; q++) C.push(lin(c[0]), lin(c[1]), lin(c[2]));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  geo.computeVertexNormals();
  return geo;
}

// ---------------- shared rendering setup ----------------
const W0 = 300, H0 = 250;
export const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W0, H0, false);
R.outputColorSpace = THREE.SRGBColorSpace;
R.setClearColor(0x000000, 0);
const cam = new THREE.PerspectiveCamera(19.5, W0 / H0, 0.1, 50);
cam.position.set(0, 1.75, 6.4); cam.lookAt(0, 0.6, 0); cam.updateMatrixWorld();
const LW = new THREE.Vector3(-0.5, 0.8, 0.55).normalize(); // world light, fixed to the viewer
const LV = LW.clone().transformDirection(cam.matrixWorldInverse); // same light in view space
let curW = W0, curH = H0;
function setSize(w, h) { if (w === curW && h === curH) return; curW = w; curH = h; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
const pmrem = new THREE.PMREMGenerator(R);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const blobTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); const r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, "rgba(40,20,50,.55)"); r.addColorStop(1, "rgba(40,20,50,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
function blob(op = 1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: op })); m.rotation.x = -Math.PI / 2; m.position.y = 0.002; return m; }
function stdLights(s, k = 1) {
  s.add(new THREE.HemisphereLight(0xfff4e6, 0xb6a3cc, 1.1 * k));
  const key = new THREE.DirectionalLight(0xffffff, 2.0 * k); key.position.copy(LW).multiplyScalar(5); s.add(key);
  const rim = new THREE.DirectionalLight(0xdde6ff, 1.1 * k); rim.position.set(2.5, 1.5, -3.5); s.add(rim);
}
function rig(M) { const pivot = new THREE.Group(), inner = new THREE.Group(); inner.position.x = -M.cx; pivot.add(inner); return { pivot, inner }; }
function eyes(M, inner, mat, hiMat) {
  for (const s of [1, -1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(M.eyeR, 28, 18), mat); e.position.set(M.eye[0], M.eye[1], M.eye[2] * s); inner.add(e);
    if (hiMat) { const hl = new THREE.Mesh(new THREE.SphereGeometry(M.eyeR * 0.32, 12, 8), hiMat); hl.position.set(M.eye[0] + M.eyeR * 0.45, M.eye[1] + M.eyeR * 0.55, M.eye[2] * s + s * M.eyeR * 0.55); inner.add(hl); }
  }
}
function sceneDraw(scene, pivot) {
  return (ctx, ang, w, h) => { setSize(w, h); pivot.rotation.y = ang; R.setRenderTarget(null); R.setClearColor(0, 0); R.clear(); R.render(scene, cam); ctx.drawImage(R.domElement, 0, 0, w, h); };
}
const outlineMat = (w, colorExpr) => new THREE.ShaderMaterial({
  vertexColors: true, side: THREE.BackSide,
  uniforms: { w: { value: w } },
  vertexShader: `uniform float w; varying vec3 vC; void main(){ vC=color; vec4 mv=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal); mv.xyz+=n*w*(-mv.z)/6.4; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vC; void main(){ gl_FragColor=vec4(${colorExpr},1.); \n#include <colorspace_fragment>\n }`,
});
export const GL_NOISE = `
float hash13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float hash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vn2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y);}
float vn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hash13(i),hash13(i+vec3(1,0,0)),f.x),mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),f.x),mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;

// full-screen pass helper
export const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
export function fsPass(frag, uniforms) {
  const m = new THREE.ShaderMaterial({ uniforms, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`, fragmentShader: frag, depthTest: false, depthWrite: false, transparent: true });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false;
  const s = new THREE.Scene(); s.add(q); return { scene: s, mat: m };
}
export const RTs = {};
export function rt(key, w, h, opts = {}) {
  const k = key + w + "x" + h; if (RTs[k]) return RTs[k];
  const o = { type: THREE.HalfFloatType, samples: opts.samples || 0 };
  if (opts.depth) o.depthTexture = new THREE.DepthTexture(w, h);
  const t = new THREE.WebGLRenderTarget(w, h, o);
  return (RTs[k] = t);
}

// ---------------- the methods ----------------
export const METHODS = [];
const add = (key, name, how, like, make) => METHODS.push({ key, name, how, like, make });

add("toon", "Cel toon", "Real 3D, shaded in 3 flat steps with an inked hull outline", "Animal Crossing, Wind Waker", (A) => {
  const s = new THREE.Scene(); stdLights(s, 0.9); s.add(blob(0.7));
  const { pivot, inner } = rig(A.M); s.add(pivot);
  const g = new THREE.DataTexture(new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]), 3, 1); g.minFilter = g.magFilter = THREE.NearestFilter; g.needsUpdate = true;
  inner.add(new THREE.Mesh(A.geo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: g })));
  inner.add(new THREE.Mesh(A.geo, outlineMat(0.022, "vec3(.17,.11,.1)")));
  eyes(A.M, inner, new THREE.MeshBasicMaterial({ color: 0x1b1210 }), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  return sceneDraw(s, pivot);
});

add("painted", "Soft painted", "Custom shader: warm light, violet shadows, rim glow, outline in a darker fur shade", "Neopets customisation art", (A) => {
  const s = new THREE.Scene(); s.add(blob(0.6));
  const { pivot, inner } = rig(A.M); s.add(pivot);
  const mat = new THREE.ShaderMaterial({
    vertexColors: true, uniforms: { L: { value: LV } },
    vertexShader: `varying vec3 vN; varying vec3 vC; varying vec3 vV; void main(){ vC=color; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 L; varying vec3 vN; varying vec3 vC; varying vec3 vV; ${GL_NOISE}
    void main(){ vec3 n=normalize(vN); float w=dot(n,L)*.5+.5;
      float brush=vn2(gl_FragCoord.xy*vec2(.05,.18))*.08;
      float s=smoothstep(.32,.72,w+brush-.04);
      vec3 shadow=vC*vec3(.62,.55,.78), lit=vC*vec3(1.06,1.0,.94);
      vec3 c=mix(shadow,lit,s);
      float rim=pow(1.-max(dot(n,vV),0.),3.);
      c+=rim*vec3(.32,.36,.5)*(1.-s*.5);
      float sp=pow(max(dot(reflect(-L,n),vV),0.),22.); c+=smoothstep(.45,.6,sp)*.22;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  });
  inner.add(new THREE.Mesh(A.geo, mat));
  inner.add(new THREE.Mesh(A.geo, outlineMat(0.016, "vC*vec3(.38,.3,.34)")));
  eyes(A.M, inner, new THREE.MeshBasicMaterial({ color: 0x24161a }), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  return sceneDraw(s, pivot);
});

add("vinyl", "Vinyl toy", "Physically based: glossy clearcoat plastic, studio reflections, soft light", "Designer vinyl figure, Pixar", (A) => {
  const s = new THREE.Scene(); s.environment = envTex; stdLights(s, 0.26); s.add(blob());
  const { pivot, inner } = rig(A.M); s.add(pivot);
  inner.add(new THREE.Mesh(A.geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.3 })));
  eyes(A.M, inner, new THREE.MeshPhysicalMaterial({ color: 0x0b0808, roughness: 0.05, clearcoat: 1 }));
  return sceneDraw(s, pivot);
});

add("fur", "Real fur", "28 stacked fur shells: thousands of strands that catch the light", "Nature documentary, a real pet", (A) => {
  const s = new THREE.Scene(); s.environment = envTex; s.add(blob());
  const { pivot, inner } = rig(A.M); s.add(pivot);
  const N = 28;
  for (let i = 0; i < N; i++) {
    const h = i / (N - 1);
    const m = new THREE.ShaderMaterial({
      vertexColors: true, uniforms: { h: { value: h }, L: { value: LV } },
      vertexShader: `attribute float fur; uniform float h; varying vec3 vN; varying vec3 vC; varying vec3 vP; varying float vF; varying vec3 vV;
        void main(){ vC=color; vF=fur; vP=position; vec3 p=position+normal*h*.075*fur; p.y-=h*h*.03*fur; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(p,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform float h; uniform vec3 L; varying vec3 vN; varying vec3 vC; varying vec3 vP; varying float vF; varying vec3 vV; ${GL_NOISE}
        void main(){
          if(h>0.){ if(vF<.05) discard; vec3 q=vP*150.; float r=hash13(floor(q)); float d=length(fract(q)-.5); if(h>r*vF || d>.62*(1.-h/(r+.001))) discard; }
          vec3 n=normalize(vN); float dif=clamp(dot(n,L)*.6+.45,0.,1.);
          float ao=mix(.42,1.,h); float tip=pow(h,3.)*.25;
          float rim=pow(1.-max(dot(n,vV),0.),2.)*.35;
          vec3 c=vC*(dif*ao*1.05+.12)+tip*vC+rim*vec3(1.,.97,.9)*h;
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`,
    });
    inner.add(new THREE.Mesh(A.geo, m));
  }
  eyes(A.M, inner, new THREE.MeshPhysicalMaterial({ color: 0x0b0808, roughness: 0.05, clearcoat: 1 }));
  return sceneDraw(s, pivot);
});

add("clay", "Claymation", "Raymarched straight from the maths: thumb-dented clay, soft shadows, ambient occlusion", "Aardman, stop-motion", (A) => {
  const { M, grid, colTex } = A;
  const fl = R.extensions.has("OES_texture_float_linear");
  let data = grid.v; if (!fl) { data = new Uint16Array(grid.v.length); for (let i = 0; i < data.length; i++) data[i] = THREE.DataUtils.toHalfFloat(grid.v[i]); }
  const sdfTex = new THREE.Data3DTexture(data, grid.n[0], grid.n[1], grid.n[2]);
  sdfTex.format = THREE.RedFormat; sdfTex.type = fl ? THREE.FloatType : THREE.HalfFloatType; sdfTex.minFilter = sdfTex.magFilter = THREE.LinearFilter; sdfTex.unpackAlignment = 1; sdfTex.needsUpdate = true;
  const U = {
    uSdf: { value: sdfTex }, uCol: { value: colTex.tex }, bmin: { value: new THREE.Vector3(...grid.bmin) }, nG: { value: new THREE.Vector3(...grid.n) }, hG: { value: grid.h },
    cmin: { value: new THREE.Vector3(...colTex.bmin) }, nC: { value: new THREE.Vector3(...colTex.n) }, hC: { value: colTex.h },
    bmax: { value: new THREE.Vector3(...M.bmax) }, uInvProj: { value: new THREE.Matrix4() }, uCamW: { value: cam.matrixWorld }, uCamP: { value: cam.position },
    uAng: { value: 0 }, uCx: { value: M.cx }, e1: { value: new THREE.Vector3(...M.eye) }, e2: { value: new THREE.Vector3(M.eye[0], M.eye[1], -M.eye[2]) }, eR: { value: M.eyeR }, uL: { value: LW }, res: { value: new THREE.Vector2() },
  };
  const P = fsPass(`precision highp float; precision highp sampler3D;
    uniform sampler3D uSdf, uCol; uniform vec3 bmin,bmax,nG,cmin,nC; uniform float hG,hC; uniform mat4 uInvProj,uCamW; uniform vec3 uCamP,e1,e2,uL; uniform float uAng,uCx,eR; uniform vec2 res; ${GL_NOISE}
    vec3 ry(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(c*v.x+s*v.z,v.y,-s*v.x+c*v.z);}
    float sdBox(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
    float body(vec3 p){vec3 c=(bmin+bmax)*.5,hb=(bmax-bmin)*.5-.02; float b=sdBox(p-c,hb); if(b>0.) return b+.05; return texture(uSdf,((p-bmin)/hG+.5)/nG).r;}
    vec2 map(vec3 p){ float d=body(p); d+=(vn3(p*7.)-.5)*.03+(vn3(p*19.)-.5)*.009-.006;
      float e=min(length(p-e1),length(p-e2))-eR; return e<d?vec2(e,1.):vec2(d,0.);}
    vec3 nrm(vec3 p){vec2 k=vec2(1,-1)*.018;return normalize(k.xyy*map(p+k.xyy).x+k.yyx*map(p+k.yyx).x+k.yxy*map(p+k.yxy).x+k.xxx*map(p+k.xxx).x);}
    float shadow(vec3 ro,vec3 rd){float r=1.,t=.02;for(int i=0;i<40;i++){float h=body(ro+rd*t);r=min(r,5.*h/t);t+=clamp(h,.05,.25);if(r<.001||t>4.)break;}return clamp(r,0.,1.);}
    float ellD(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
    float shadowG(vec3 ro,vec3 rd){float r=1.,t=.02;for(int i=0;i<40;i++){vec3 q=ro+rd*t-vec3(uCx-.05,.48,0.);float h=ellD(q,vec3(1.08,.5,.6));r=min(r,6.*h/t);t+=clamp(h,.02,.25);if(r<.001||t>5.)break;}return clamp(r,0.,1.);}
    float aocc(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<6;i++){float h=.07*float(i);o+=(h-map(p+n*h).x)*s;s*=.6;}return clamp(1.-o*1.4,0.,1.);}
    void main(){
      vec2 ndc=gl_FragCoord.xy/res*2.-1.; vec4 v=uInvProj*vec4(ndc,1.,1.); vec3 rdw=normalize((uCamW*vec4(v.xyz/v.w,0.)).xyz);
      vec3 ro=ry(uCamP,-uAng)+vec3(uCx,0,0), rd=ry(rdw,-uAng), L=ry(uL,-uAng);
      float t=3.5; vec2 h=vec2(1.,0.); bool hit=false;
      for(int i=0;i<140;i++){ h=map(ro+rd*t); if(h.x<.0015){hit=true;break;} t+=h.x*.9; if(t>10.)break; }
      if(!hit){ float tg=-ro.y/rd.y; if(tg>0.){ vec3 g=ro+rd*tg; float sh=shadowG(g,L); float a=(1.-sh)*.42; vec3 gq=g-vec3(uCx,0,0); a=max(a,.28*exp(-(gq.x*gq.x/1.1+gq.z*gq.z/.45)*2.5)); a*=1.-smoothstep(1.6,2.4,length(gq.xz)); gl_FragColor=vec4(vec3(.1,.06,.12)*a,a); return;} gl_FragColor=vec4(0.); return; }
      vec3 p=ro+rd*t, n=nrm(p);
      vec3 alb = h.y>.5? vec3(.012) : pow(texture(uCol,((p-cmin)/hC+.5)/nC).rgb,vec3(2.2));
      float dif=clamp(dot(n,L),0.,1.), sh=smoothstep(-.2,.6,dot(n,L)), ao=aocc(p,n);
      float bounce=clamp(-n.y*.5+.5,0.,1.);
      vec3 c=alb*(vec3(1.,.94,.86)*dif*sh*1.6 + vec3(.5,.56,.72)*(.55+.45*n.y)*.7*ao + vec3(.45,.32,.25)*bounce*.15*ao);
      float fr=pow(clamp(1.+dot(n,rd),0.,1.),3.); c+=alb*fr*.35*ao;
      float sp=pow(clamp(dot(reflect(rd,n),L),0.,1.),h.y>.5?60.:12.); c+=sp*sh*(h.y>.5?1.5:.08);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`, U);
  P.mat.transparent = false; P.mat.blending = THREE.NoBlending;
  return (ctx, ang, w, h) => { setSize(w, h); U.uInvProj.value.copy(cam.projectionMatrixInverse); U.uAng.value = ang; U.res.value.set(w, h); R.setRenderTarget(null); R.setClearColor(0, 0); R.clear(); R.render(P.scene, fsCam); ctx.drawImage(R.domElement, 0, 0, w, h); };
});

add("voxel", "Voxel", "Built from 4,000+ little cubes sampled from the same shape", "Crossy Road, MagicaVoxel", (A) => {
  const { M, coat } = A, s = new THREE.Scene(); stdLights(s, 0.95); s.add(blob());
  const { pivot, inner } = rig(M); s.add(pivot);
  const h = 0.075, pts = [], solid = new Set();
  const key = (i, j, k) => i + "," + j + "," + k;
  const n = [0, 1, 2].map((a) => Math.ceil((M.bmax[a] - M.bmin[a]) / h));
  const P = (i, j, k) => [M.bmin[0] + (i + 0.5) * h, M.bmin[1] + (j + 0.5) * h, M.bmin[2] + (k + 0.5) * h];
  const inEye = (p) => Math.hypot(p[0] - M.eye[0], p[1] - M.eye[1], Math.abs(p[2]) - M.eye[2]) < M.eyeR * 1.15;
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) { const p = P(i, j, k); if (M.sdf(p) < 0 || inEye(p)) solid.add(key(i, j, k)); }
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) {
    if (!solid.has(key(i, j, k))) continue;
    if ([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].every(([a, b, c]) => solid.has(key(i + a, j + b, k + c)))) continue;
    pts.push(P(i, j, k));
  }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(h, h, h), new THREE.MeshStandardMaterial({ roughness: 0.85, flatShading: true }), pts.length);
  const m4 = new THREE.Matrix4(), c3 = new THREE.Color();
  pts.forEach((p, i) => {
    m4.makeTranslation(p[0], p[1], p[2]); im.setMatrixAt(i, m4);
    let c = inEye(p) ? [0.08, 0.05, 0.05] : colorAt(p, coat, M);
    const j = 0.94 + hash3(p[0] * 9, p[1] * 9, p[2] * 9) * 0.1;
    c3.setRGB(c[0] * j, c[1] * j, c[2] * j, THREE.SRGBColorSpace); im.setColorAt(i, c3);
  });
  inner.add(im);
  return sceneDraw(s, pivot);
});

add("pixel", "Pixel sprite", "The 3D model rendered tiny, snapped to a palette and outlined: 8-direction sprite sheet", "SNES RPG, Stardew Valley", (A) => {
  const s = new THREE.Scene(); stdLights(s, 0.9);
  const { pivot, inner } = rig(A.M); s.add(pivot);
  const g = new THREE.DataTexture(new Uint8Array([95, 95, 95, 255, 175, 175, 175, 255, 255, 255, 255, 255]), 3, 1); g.minFilter = g.magFilter = THREE.NearestFilter; g.needsUpdate = true;
  inner.add(new THREE.Mesh(A.geo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: g })));
  eyes(A.M, inner, new THREE.MeshBasicMaterial({ color: 0x140c0c }));
  const tmp = document.createElement("canvas"), tc = tmp.getContext("2d", { willReadFrequently: true });
  return (ctx, ang, w, h) => {
    const px = w > 400 ? 6 : 4, sw = Math.round(w / px), sh = Math.round(h / px);
    setSize(sw, sh); pivot.rotation.y = ang; R.setRenderTarget(null); R.setClearColor(0, 0); R.clear(); R.render(s, cam);
    tmp.width = sw; tmp.height = sh; tc.clearRect(0, 0, sw, sh); tc.drawImage(R.domElement, 0, 0);
    const im = tc.getImageData(0, 0, sw, sh), d = im.data, o = new Uint8ClampedArray(d.length);
    const q = (v) => Math.round((v / 255) * 9) / 9 * 255;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 110) { o[i] = q(d[i] / (d[i + 3] / 255)); o[i + 1] = q(d[i + 1] / (d[i + 3] / 255)); o[i + 2] = q(d[i + 2] / (d[i + 3] / 255)); o[i + 3] = 255; }
    const out = new Uint8ClampedArray(o);
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
      const i = (y * sw + x) * 4; if (o[i + 3]) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= sw || Y >= sh) continue; const j = (Y * sw + X) * 4; if (o[j + 3]) { out[i] = o[j] * 0.3; out[i + 1] = o[j + 1] * 0.22; out[i + 2] = o[j + 2] * 0.26; out[i + 3] = 255; break; } }
    }
    im.data.set(out); tc.putImageData(im, 0, 0);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(tmp, 0, 0, sw * px, sh * px); ctx.imageSmoothingEnabled = true;
  };
});

add("lowpoly", "Low-poly", "The shape rebuilt from big flat triangles, each lit by the way it faces", "Monument Valley, Untitled Goose Game", (A) => {
  const s = new THREE.Scene(); stdLights(s, 1); s.add(blob());
  const { pivot, inner } = rig(A.M); s.add(pivot);
  inner.add(new THREE.Mesh(A.facet, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 })));
  for (const sg of [1, -1]) { const e = new THREE.Mesh(new THREE.IcosahedronGeometry(A.M.eyeR, 0), new THREE.MeshStandardMaterial({ color: 0x120c0c, flatShading: true, roughness: 0.3 })); e.position.set(A.M.eye[0], A.M.eye[1], A.M.eye[2] * sg); inner.add(e); }
  return sceneDraw(s, pivot);
});

add("gummy", "Gummy glass", "Light passes through it: refraction, inner glow, candy shine", "Haribo, Fall Guys, a slime mutant", (A) => {
  const s = new THREE.Scene(); s.environment = envTex; stdLights(s, 0.5); s.add(blob(0.6));
  const { pivot, inner } = rig(A.M); s.add(pivot);
  const st = document.createElement("canvas"); st.width = 256; st.height = 256; const sg = st.getContext("2d"); sg.fillStyle = "#f7f0fc"; sg.fillRect(0, 0, 256, 256); sg.fillStyle = "#eadcf6"; for (let i = 0; i < 8; i++) sg.fillRect(i * 32, 0, 14, 256);
  const stx = new THREE.CanvasTexture(st); stx.colorSpace = THREE.SRGBColorSpace; stx.wrapS = stx.wrapT = THREE.RepeatWrapping; stx.repeat.set(3, 2);
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), new THREE.MeshBasicMaterial({ map: stx })); bg.position.set(0, 1, -2.6); bg.rotation.z = 0.5; s.add(bg);
  inner.add(new THREE.Mesh(A.geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, transmission: 0.82, thickness: 0.9, roughness: 0.12, ior: 1.38, clearcoat: 1, clearcoatRoughness: 0.05, attenuationDistance: 1.2, attenuationColor: new THREE.Color(A.coat.a) })));
  eyes(A.M, inner, new THREE.MeshPhysicalMaterial({ color: 0x1a0c10, roughness: 0.05, clearcoat: 1 }));
  return sceneDraw(s, pivot);
});

function litScene(A) { // plain lit render used as input to the 2D post effects
  const s = new THREE.Scene(); stdLights(s, 1);
  const { pivot, inner } = rig(A.M); s.add(pivot);
  inner.add(new THREE.Mesh(A.geo, new THREE.MeshLambertMaterial({ vertexColors: true })));
  eyes(A.M, inner, new THREE.MeshBasicMaterial({ color: 0x080505 }));
  return { s, pivot };
}

add("ink", "Ink and hatching", "3D edges found by a filter, shadows drawn as pen hatching, colour washed off-register", "Comic book, Borderlands, field sketch", (A) => {
  const { s, pivot } = litScene(A);
  const nm = new THREE.MeshNormalMaterial();
  const U = { tCol: { value: null }, tNrm: { value: null }, tDep: { value: null }, res: { value: new THREE.Vector2() } };
  const P = fsPass(`uniform sampler2D tCol,tNrm,tDep; uniform vec2 res; ${GL_NOISE}
    float ld(float d){float n=.1,f=50.;float z=d*2.-1.;return 2.*n*f/(f+n-z*(f-n));}
    float line(float t,float P,float w){return 1.-smoothstep(w*.5,w*.5+.9,abs(mod(t,P)-P*.5));}
    void main(){ vec2 fc=gl_FragCoord.xy, uv=fc/res, px=1./res;
      vec2 wob=vec2(vn2(fc*.03),vn2(fc*.03+7.))-.5; vec2 uw=uv+wob*px*3.;
      vec4 n0=texture2D(tNrm,uw); float d0=ld(texture2D(tDep,uw).r); float e=0.;
      for(int i=0;i<4;i++){ vec2 o=(i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1))*px*1.6;
        vec4 n1=texture2D(tNrm,uw+o); e+=length(n1.xyz-n0.xyz)*.7+abs(n1.a-n0.a)*2.+min(abs(ld(texture2D(tDep,uw+o).r)-d0),2.)*1.4; }
      float edge=smoothstep(.5,.9,e);
      vec4 c=texture2D(tCol,uv); vec3 cs=pow(c.rgb/max(c.a,.001),vec3(1./2.2)); float lum=dot(cs,vec3(.3,.59,.11));
      vec4 cw=texture2D(tCol,uv+vec2(-5.,4.)*px); vec3 ws=pow(cw.rgb/max(cw.a,.001),vec3(1./2.2));
      vec3 paper=vec3(.985,.962,.915)*(.97+.03*vn2(fc*.7));
      float wa=cw.a*(.75+.25*vn2(fc*.05));
      vec3 col=mix(paper,mix(ws,vec3(1.),.22)*paper,wa*.9);
      float t1=fc.x*.707+fc.y*.707+wob.x*6., t2=fc.x*.707-fc.y*.707+wob.y*6.;
      float hat=0.;
      if(lum<.62) hat=max(hat,line(t1,6.,1.1)*.8);
      if(lum<.42) hat=max(hat,line(t2,6.,1.1)*.85);
      if(lum<.25) hat=max(hat,line(t1+3.,6.,1.2));
      float ink=max(edge,hat*c.a);
      gl_FragColor=vec4(mix(col,vec3(.12,.09,.1),ink*.92),1.);
    }`, U);
  return (ctx, ang, w, h) => {
    setSize(w, h); pivot.rotation.y = ang;
    const rc = rt("ic", w, h, { samples: 4 }), rn = rt("in", w, h, { depth: true });
    R.setClearColor(0, 0);
    R.setRenderTarget(rc); R.clear(); R.render(s, cam);
    s.overrideMaterial = nm; R.setRenderTarget(rn); R.clear(); R.render(s, cam); s.overrideMaterial = null;
    U.tCol.value = rc.texture; U.tNrm.value = rn.texture; U.tDep.value = rn.depthTexture; U.res.value.set(w, h);
    R.setRenderTarget(null); R.clear(); R.render(P.scene, fsCam); ctx.drawImage(R.domElement, 0, 0, w, h);
  };
});

add("water", "Watercolour", "Kuwahara paint filter over the render, pooled pigment at the edges, cold-press paper grain", "Picture book, Beatrix Potter", (A) => {
  const { s, pivot } = litScene(A);
  const U = { tCol: { value: null }, res: { value: new THREE.Vector2() } };
  const P = fsPass(`uniform sampler2D tCol; uniform vec2 res; ${GL_NOISE}
    vec4 tex(vec2 u){vec4 c=texture2D(tCol,u);return vec4(pow(c.rgb/max(c.a,.001),vec3(1./2.2))*step(.001,c.a),c.a);}
    void main(){ vec2 fc=gl_FragCoord.xy, px=1./res;
      vec2 uv=fc/res+(vec2(vn2(fc*.025),vn2(fc*.025+9.))-.5)*px*9.;
      vec3 m[4]; vec3 s2[4]; float am[4];
      for(int q=0;q<4;q++){m[q]=vec3(0.);s2[q]=vec3(0.);am[q]=0.;}
      for(int j=-3;j<=3;j++)for(int i=-3;i<=3;i++){ vec4 c=tex(uv+vec2(i,j)*px*1.3);
        int q=(i<=0?0:1)+(j<=0?0:2); m[q]+=c.rgb; s2[q]+=c.rgb*c.rgb; am[q]+=c.a;
        if(i==0&&q!=0){} }
      float best=1e9; vec3 col=vec3(0.); float a=0.;
      for(int q=0;q<4;q++){ vec3 mu=m[q]/16.; vec3 v=s2[q]/16.-mu*mu; float vv=v.r+v.g+v.b; if(vv<best){best=vv;col=mu;a=am[q]/16.;} }
      float ab=0.; for(int k=0;k<8;k++){ float an=float(k)*.785; ab+=texture2D(tCol,uv+vec2(cos(an),sin(an))*px*5.).a; } ab/=8.;
      float edge=clamp((a-ab)*2.2,0.,1.)*step(.05,a);
      vec3 paper=vec3(.985,.97,.935)*(.955+.045*vn2(fc*.45)+.02*vn2(fc*.09));
      float gran=vn2(fc*.22)*.5+vn2(fc*.6)*.5;
      vec3 pig=mix(col,vec3(1.),.12)*(.9+.14*gran);
      vec3 o=mix(paper,pig*paper,smoothstep(.15,.6,a)*.95);
      o*=1.-edge*.45; o=mix(o,o*vec3(.9,.86,.92),edge*.6);
      gl_FragColor=vec4(o,1.);
    }`, U);
  return (ctx, ang, w, h) => {
    setSize(w, h); pivot.rotation.y = ang;
    const rc = rt("wc", w, h, { samples: 4 }); R.setClearColor(0, 0);
    R.setRenderTarget(rc); R.clear(); R.render(s, cam);
    U.tCol.value = rc.texture; U.res.value.set(w, h);
    R.setRenderTarget(null); R.clear(); R.render(P.scene, fsCam); ctx.drawImage(R.domElement, 0, 0, w, h);
  };
});

add("stipple", "Stipple", "60,000 dots scattered on the surface; shadow and dark fur just get more dots", "Engraving, scientific illustration", (A) => {
  const s = new THREE.Scene(); const { pivot, inner } = rig(A.M); s.add(pivot);
  inner.add(new THREE.Mesh(A.geo, new THREE.MeshBasicMaterial({ color: 0xfbf6ec, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })));
  const pos = A.geo.attributes.position.array, nor = A.geo.attributes.normal.array, col = A.geo.attributes.color.array, idx = A.geo.index.array;
  const areas = []; let tot = 0;
  for (let t = 0; t < idx.length; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3; const u = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]], v = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]]; tot += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; areas.push(tot); }
  const NP = 60000, P = new Float32Array(NP * 3), N = new Float32Array(NP * 3), C = new Float32Array(NP * 3), RN = new Float32Array(NP);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < NP; i++) {
    const r = rnd() * tot; let lo = 0, hi = areas.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (areas[mid] < r) lo = mid + 1; else hi = mid; }
    let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const a = idx[lo * 3] * 3, b = idx[lo * 3 + 1] * 3, c = idx[lo * 3 + 2] * 3;
    for (let q = 0; q < 3; q++) { const n = nor[a + q] * (1 - u - v) + nor[b + q] * u + nor[c + q] * v; N[i * 3 + q] = n; P[i * 3 + q] = pos[a + q] * (1 - u - v) + pos[b + q] * u + pos[c + q] * v + n * 0.003; C[i * 3 + q] = col[a + q]; }
    RN[i] = rnd();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("nrm", new THREE.BufferAttribute(N, 3)); g.setAttribute("col", new THREE.BufferAttribute(C, 3)); g.setAttribute("rn", new THREE.BufferAttribute(RN, 1));
  const U = { L: { value: LV }, ps: { value: 2 } };
  inner.add(new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: `attribute vec3 nrm; attribute vec3 col; attribute float rn; uniform vec3 L; uniform float ps; varying vec3 vC;
      void main(){ vec3 n=normalize(normalMatrix*nrm); float lum=clamp(dot(n,L)*.55+.5,0.,1.); float rim=pow(1.-abs(n.z),3.);
        float fl=dot(pow(col,vec3(1./2.2)),vec3(.3,.59,.11));
        float dark=(1.-lum)*.75+rim*.9+(1.-fl)*.75; vC=mix(vec3(.13,.09,.08),pow(col,vec3(1./2.2))*.55,.35);
        if(rn>dark*.55+.015){ gl_Position=vec4(2.,2.,2.,1.); return; }
        vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=ps; }`,
    fragmentShader: `varying vec3 vC; void main(){ vec2 d=gl_PointCoord-.5; if(dot(d,d)>.25) discard; gl_FragColor=vec4(vC,1.); }` })));
  eyes(A.M, inner, new THREE.MeshBasicMaterial({ color: 0x15100e }));
  const draw = sceneDraw(s, pivot);
  return (ctx, ang, w, h) => { U.ps.value = Math.max(1.6, w / 170); draw(ctx, ang, w, h); };
});

// ---------------- assets per (model, coat) ----------------
export function buildAssets(ch, coatKey) {
  const M = makeModel(ch), coat = COATS[coatKey];
  const { geo, grid } = smoothGeo(M, coat, 0.024);
  const facet = facetGeo(M, coat, 0.21);
  // colour 3D texture (sRGB bytes)
  const h = 0.04, n = [0, 1, 2].map((i) => Math.ceil((M.bmax[i] - M.bmin[i]) / h) + 1), d = new Uint8Array(n[0] * n[1] * n[2] * 4);
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) {
    const p = [M.bmin[0] + i * h, M.bmin[1] + j * h, M.bmin[2] + k * h], o = (i + n[0] * (j + n[1] * k)) * 4;
    if (Math.abs(M.sdf(p)) > 0.12) continue;
    const c = colorAt(p, coat, M); d[o] = c[0] * 255; d[o + 1] = c[1] * 255; d[o + 2] = c[2] * 255; d[o + 3] = 255;
  }
  const tex = new THREE.Data3DTexture(d, n[0], n[1], n[2]); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
  return { M, coat, geo, grid, facet, colTex: { tex, n, h, bmin: M.bmin } };
}
export function makeAll(A) { return METHODS.map((m) => ({ ...m, draw: m.make(A) })); }
export const VIEWS = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => -Math.PI / 2 + (k * Math.PI) / 4);
export const VIEW_NAMES = ["Front", "Front 3/4", "Side", "Back 3/4", "Back", "Back 3/4", "Side", "Front 3/4"];
