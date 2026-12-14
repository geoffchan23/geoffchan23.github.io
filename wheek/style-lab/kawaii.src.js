// Wheek style lab, round 5: kawaii plush guinea (shaped after the "Tosiek" scan),
// flat art rendered from 3D in the spirit of Paperman: soft flat tones with drawn lines on top.
// Build: esbuild kawaii.src.js --bundle --format=esm --minify --legal-comments=eof --outfile=kawaii.js
import * as THREE from "three";
import { R, smin, smax, hex, lin, mixc, vnoise, rotInv, prim, sampleGrid, grad, surfaceNets, orient, GL_NOISE, fsPass, fsCam, rt } from "./turntable.src.js";

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const nrm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s);

// ---------------- shapes ----------------
// each shape: prims, face anchors; x = forward (face), y = up
function finish(S) {
  const fluff = (p) => {
    const m = clamp((Math.hypot(p[0] - S.fc[0], p[1] - S.fc[1], p[2] - S.fc[2]) - S.faceR) / 0.22, 0, 1);
    return m * (0.034 * vnoise(p[0] * 10 + 3, p[1] * 10, p[2] * 10) + 0.012 * vnoise(p[0] * 21, p[1] * 21 + 5, p[2] * 21));
  };
  const base = S.sdf;
  S.smooth = { sdf: base };
  S.sdf = (p) => base(p) - fluff(p) + 0.012;
  const surf = (o, dir) => { let t = 0; for (let i = 0; i < 300; i++) { const d = S.sdf(add(o, dir, t)); if (d > -1e-4) break; t += Math.max(-d, 0.002); } return add(o, dir, t); };
  S.surf = surf;
  // eyes (right side, +z); left is mirrored
  const ed = nrm(S.eyeDir), ep = surf(S.hc, ed), en = grad(S, ep);
  S.eye = { p: ep, n: en, r: S.eyeR };
  const bd = nrm(S.blushDir), bp = surf(S.hc, bd); S.blush = { p: bp, n: grad(S, bp) };
  const np = surf([S.muz[0], S.muz[1] + 0.03, 0], [1, 0, 0]); S.nose = np;
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const t = -1 + (2 * i) / 24, z = t * 0.07 * S.fs, y = np[1] - 0.05 * S.fs - 0.026 * S.fs * Math.abs(Math.sin(Math.PI * t)) + 0.012 * S.fs;
    const q = surf([S.muz[0], y, z], [1, 0, 0]); const g = grad(S, q); pts.push(add(q, g, 0.004));
  }
  S.mouth = pts;
  return S;
}
export const SHAPES = {
  ball: { name: "Plush ball (Tosiek)", make: () => {
    const S = { fs: 1, eyeR: 0.105 };
    S.hc = [0.38, 0.8, 0];
    const P = {
      body: { c: [-0.12, 0.68, 0], r: [0.78, 0.68, 0.7] },
      head: { c: S.hc, r: [0.55, 0.54, 0.56] },
      muz: { c: [0.82, 0.62, 0], r: [0.2, 0.19, 0.27] },
      ear: { c: [0.22, 1.33, 0.4], r: [0.14, 0.05, 0.13], m: 1, R: rotInv(0.85, 0, 0.3) },
      ff: { c: [0.42, 0.09, 0.22], r: [0.11, 0.08, 0.09], m: 1 },
      bf: { c: [-0.48, 0.09, 0.36], r: [0.13, 0.08, 0.1], m: 1 },
    };
    S.P = P; S.muz = P.muz.c;
    S.sdf = (p) => { let d = prim(p, P.body); d = smin(d, prim(p, P.head), 0.3); d = smin(d, prim(p, P.muz), 0.12); d = smax(d, 0.03 - p[1], 0.12); d = smin(d, prim(p, P.ear), 0.03); d = smin(d, prim(p, P.ff), 0.1); d = smin(d, prim(p, P.bf), 0.1); return d; };
    S.fc = [0.8, 0.72, 0]; S.faceR = 0.3;
    S.eyeDir = [0.78, -0.04, 0.6]; S.blushDir = [0.62, -0.34, 0.7];
    S.band = (p) => p[0] > -0.08 && p[0] < 0.2 && p[1] > 0.0;
    S.white = (p) => prim(p, P.muz) < 0.03 || (p[0] > 0.7 && p[1] < 0.6);
    S.bmin = [-1.1, -0.05, -0.95]; S.bmax = [1.15, 1.55, 0.95];
    return finish(S);
  } },
  bean: { name: "Mochi bean", make: () => {
    const S = { fs: 1.05, eyeR: 0.1 };
    S.hc = [0.25, 0.48, 0];
    const P = {
      body: { c: [0, 0.45, 0], r: [0.92, 0.45, 0.62] },
      front: { c: [0.42, 0.5, 0], r: [0.5, 0.44, 0.56] },
      muz: { c: [0.86, 0.42, 0], r: [0.16, 0.15, 0.24] },
      ear: { c: [0.32, 0.88, 0.32], r: [0.12, 0.045, 0.11], m: 1, R: rotInv(0.9, 0, 0.35) },
      ff: { c: [0.6, 0.06, 0.22], r: [0.09, 0.06, 0.07], m: 1 },
    };
    S.P = P; S.muz = P.muz.c;
    S.sdf = (p) => { let d = prim(p, P.body); d = smin(d, prim(p, P.front), 0.25); d = smin(d, prim(p, P.muz), 0.12); d = smax(d, 0.03 - p[1], 0.14); d = smin(d, prim(p, P.ear), 0.03); d = smin(d, prim(p, P.ff), 0.07); return d; };
    S.fc = [0.84, 0.46, 0]; S.faceR = 0.28;
    S.eyeDir = [0.8, 0.05, 0.55]; S.blushDir = [0.7, -0.2, 0.68];
    S.band = (p) => p[0] > -0.15 && p[0] < 0.12;
    S.white = (p) => prim(p, P.muz) < 0.03;
    S.bmin = [-1.1, -0.05, -0.85]; S.bmax = [1.15, 1.1, 0.85];
    return finish(S);
  } },
  sitter: { name: "Chibi sitter", make: () => {
    const S = { fs: 1.1, eyeR: 0.12 };
    S.hc = [0.08, 1.02, 0];
    const P = {
      body: { c: [-0.08, 0.42, 0], r: [0.5, 0.44, 0.5] },
      head: { c: S.hc, r: [0.5, 0.47, 0.54] },
      muz: { c: [0.5, 0.92, 0], r: [0.17, 0.16, 0.24] },
      ear: { c: [-0.04, 1.44, 0.36], r: [0.14, 0.05, 0.13], m: 1, R: rotInv(0.9, 0, 0.2) },
      paw: { c: [0.34, 0.42, 0.17], r: [0.09, 0.1, 0.08], m: 1 },
      ft: { c: [0.26, 0.07, 0.27], r: [0.13, 0.07, 0.1], m: 1 },
    };
    S.P = P; S.muz = P.muz.c;
    S.sdf = (p) => { let d = prim(p, P.body); d = smin(d, prim(p, P.head), 0.18); d = smin(d, prim(p, P.muz), 0.1); d = smax(d, 0.03 - p[1], 0.1); d = smin(d, prim(p, P.ear), 0.03); d = smin(d, prim(p, P.paw), 0.05); d = smin(d, prim(p, P.ft), 0.06); return d; };
    S.fc = [0.48, 0.96, 0]; S.faceR = 0.3;
    S.eyeDir = [0.74, 0.02, 0.62]; S.blushDir = [0.62, -0.3, 0.73];
    S.band = (p) => p[1] > 0.55 && p[1] < 0.8;
    S.white = (p) => prim(p, P.muz) < 0.03;
    S.bmin = [-0.75, -0.05, -0.8]; S.bmax = [0.85, 1.65, 0.8];
    return finish(S);
  } },
};

export const COATS = {
  tosiek: { name: "Tosiek ginger", a: "#d98432", b: "#fff8ee", pat: "band" },
  cream: { name: "Cream", a: "#f2d3a2", b: "#fffaf2", pat: "band" },
  bw: { name: "Black and white", a: "#3d3231", b: "#fffaf2", pat: "band" },
  himi: { name: "Himalayan", a: "#4a3a36", b: "#fffaf2", pat: "himi" },
  lilac: { name: "Lilac", a: "#c3b2d8", b: "#fff8fd", pat: "solid" },
};
function colorAt(S, coat, p) {
  const A = hex(coat.a), B = hex(coat.b);
  let c = A;
  const ear = prim(p, S.P.ear) < 0.025;
  const feet = Object.keys(S.P).some((k) => (k === "ff" || k === "bf" || k === "ft" || k === "paw") && prim(p, S.P[k]) < 0.03);
  if (coat.pat === "band") { if (S.band(p) || S.white(p)) c = B; }
  else if (coat.pat === "himi") { c = B; if (prim(p, S.P.muz) < 0.0 || ear || feet) c = A; }
  if (ear) c = mixc(c, [0.55, 0.32, 0.3], 0.18);
  if (feet && coat.pat !== "himi") c = [0.96, 0.78, 0.74];
  return c;
}

// ---------------- geometry ----------------
function bodyGeo(S, coat) {
  const G = sampleGrid(S, 0.022);
  const { pos, idx } = surfaceNets(G); orient(S, pos, idx);
  const N = pos.length / 3, nor = new Float32Array(N * 3), col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
    nor.set(grad(S.smooth, p, 0.01), i * 3);
    const c = colorAt(S, coat, p); col[i * 3] = lin(c[0]); col[i * 3 + 1] = lin(c[1]); col[i * 3 + 2] = lin(c[2]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  return g;
}
function basis(n) { const up = [0, 1, 0]; const x = nrm([up[1] * n[2] - up[2] * n[1], up[2] * n[0] - up[0] * n[2], up[0] * n[1] - up[1] * n[0]]); const y = [n[1] * x[2] - n[2] * x[1], n[2] * x[0] - n[0] * x[2], n[0] * x[1] - n[1] * x[0]]; return new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...n)); }
function placed(geo, mat, p, n, sc, off = [0, 0, 0]) {
  const m = new THREE.Mesh(geo, mat); const B = basis(n);
  m.matrixAutoUpdate = false;
  const o = new THREE.Vector3(...off).applyMatrix4(B);
  m.matrix.copy(B).premultiply(new THREE.Matrix4().makeTranslation(p[0] + o.x, p[1] + o.y, p[2] + o.z)).multiply(new THREE.Matrix4().makeScale(...sc));
  return m;
}
const mirror = (v) => [v[0], v[1], -v[2]];

// ---------------- render setup ----------------
const cam = new THREE.PerspectiveCamera(20, 1.2, 0.1, 50);
const LW = new THREE.Vector3(-0.55, 0.75, 0.5).normalize();
let LV = new THREE.Vector3();
function frame(S) { // aim camera at the model
  const cy = (S.bmin[1] + S.bmax[1]) * 0.42, hgt = S.bmax[1] - S.bmin[1], len = Math.max(S.bmax[0] - S.bmin[0], S.bmax[2] - S.bmin[2] * 1.0);
  const dist = Math.max(hgt * 2.9, len * 2.55) + 1.2;
  cam.position.set(0, cy + dist * 0.2, dist); cam.lookAt(0, cy, 0); cam.updateMatrixWorld();
  LV = LW.clone().transformDirection(cam.matrixWorldInverse);
}

// style: shading mode, line settings, palette
export const STYLES = [
  { key: "paperman", name: "Paperman", how: "Black-and-white flat tones with soft shading, thin drawn lines on top, and one pink accent (blush and nose).", like: "Disney's Paperman, a pencil test",
    mode: 0, paper: [0.95, 0.945, 0.93], line: [0.16, 0.16, 0.18], lw: 1.25, mono: 1 },
  { key: "paperc", name: "Paperman colour", how: "The same drawn line and soft two-tone shading, in muted warm colour.", like: "Paperman with colour, a Disney short",
    mode: 0, paper: [0.975, 0.955, 0.925], line: [0.24, 0.15, 0.13], lw: 1.2, mono: 0 },
  { key: "flat", name: "Flat vector", how: "No lines at all: flat colour, one crisp shadow shape and a flat floor shadow.", like: "Kurzgesagt, Headspace, app icons",
    mode: 1, paper: [0.97, 0.95, 0.99], line: [0, 0, 0], lw: 0, mono: 0 },
  { key: "sticker", name: "Kawaii sticker", how: "Thick round outline in dark brown, flat colour, tiny shadow, big shiny eyes.", like: "Sanrio, Molang, LINE stickers",
    mode: 2, paper: [1, 0.96, 0.975], line: [0.29, 0.18, 0.17], lw: 1.1, hull: 4.2, mono: 0 },
  { key: "pencil", name: "Pencil storybook", how: "Pale colour wash slightly off the line, sketchy graphite lines with paper grain.", like: "Picture book, a Ghibli layout drawing",
    mode: 3, paper: [0.985, 0.975, 0.95], line: [0.3, 0.29, 0.33], lw: 1.1, mono: 0 },
];

const VS = `varying vec3 vN; varying vec3 vC; varying float vY; varying vec3 vV;
  void main(){ vC=color; vY=position.y; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
function shadeMat() {
  return new THREE.ShaderMaterial({
    vertexColors: true, uniforms: { L: { value: LV }, mode: { value: 0 }, mono: { value: 0 } },
    vertexShader: VS,
    fragmentShader: `uniform vec3 L; uniform float mode, mono; varying vec3 vN; varying vec3 vC; varying float vY; varying vec3 vV;
      void main(){ vec3 n=normalize(vN); vec3 a=pow(vC,vec3(1./2.2)); float w=dot(n,L)*.5+.5;
        if(mono>.5){ float g=dot(a,vec3(.3,.59,.11)); a=vec3(mix(.42,.97,pow(g,.8))); }
        vec3 c;
        if(mode<.5){ // paperman soft graphic
          vec3 da=mix(a,vec3(dot(a,vec3(.33))),.22);
          float s=smoothstep(.36,.6,w); vec3 sh=da*vec3(.74,.73,.8); c=mix(sh,da,s);
          c*=mix(.9,1.,smoothstep(.0,.45,vY)); c+=pow(1.-max(dot(n,vV),0.),3.)*.05;
        } else if(mode<1.5){ float s=step(.47,w); c=mix(a*vec3(.8,.76,.88),a,s); }
        else if(mode<2.5){ float s=step(.36,w); c=mix(a*vec3(.88,.84,.92),a,s);  }
        else { float s=smoothstep(.3,.7,w); c=mix(mix(a,vec3(1.),.18)*vec3(.86,.84,.9),mix(a,vec3(1.),.18),s); }
        gl_FragColor=vec4(c,1.); }`,
  });
}
const flatMat = (col, op = 1) => new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Vector3(...col) }, op: { value: op }, mono: { value: 0 }, acc: { value: 0 } }, transparent: op < 1, depthWrite: op >= 1,
  vertexShader: `void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 c; uniform float op, mono, acc; void main(){ vec3 k=c; if(mono>.5&&acc<.5){ float g=dot(k,vec3(.3,.59,.11)); k=vec3(g);} gl_FragColor=vec4(k,op); }` });
const hullMat = () => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { w: { value: 4 }, res: { value: new THREE.Vector2(1, 1) }, c: { value: new THREE.Vector3() } },
  vertexShader: `uniform float w; uniform vec2 res; void main(){ vec4 cp=projectionMatrix*modelViewMatrix*vec4(position,1.); vec3 nv=normalize(normalMatrix*normal); vec2 d=normalize((projectionMatrix*vec4(nv,0.)).xy+1e-5); cp.xy+=d*w*2./res*cp.w; cp.z+=.012*cp.w; gl_Position=cp; }`,
  fragmentShader: `uniform vec3 c; void main(){ gl_FragColor=vec4(c,1.); }` });

export function build(shapeKey, coatKey) {
  const S = SHAPES[shapeKey].make(), coat = COATS[coatKey];
  frame(S);
  const scene = new THREE.Scene(), pivot = new THREE.Group(), inner = new THREE.Group(); scene.add(pivot); pivot.add(inner);
  inner.position.x = -(S.bmin[0] + S.bmax[0]) / 2 + 0.02;
  const geo = bodyGeo(S, coat);
  const sm = shadeMat();
  const body = new THREE.Mesh(geo, sm); body.layers.enable(1); inner.add(body);
  const hm = hullMat(); const hull = new THREE.Mesh(geo, hm); hull.visible = false; inner.add(hull);
  // floor shadow (flat)
  const sh = new THREE.Mesh(new THREE.CircleGeometry(1, 48), flatMat([0.5, 0.45, 0.55], 0.16)); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.003; sh.scale.set((S.bmax[0] - S.bmin[0]) * 0.46, (S.bmax[2] - S.bmin[2]) * 0.42, 1); pivot.add(sh);
  // face parts
  const sph = new THREE.SphereGeometry(1, 32, 20);
  const fm = []; const mk = (col, op = 1, acc = 0) => { const m = flatMat(col, op); m.uniforms.acc.value = acc; fm.push(m); return m; };
  const eyeM = mk([0.13, 0.09, 0.09]), hiM = mk([1, 1, 1]), blM = mk([0.97, 0.55, 0.62], 0.6, 1), noseM = mk([0.92, 0.5, 0.58], 1, 1), mouthM = mk([0.25, 0.15, 0.15]);
  const r = S.eye.r;
  for (const side of [1, -1]) {
    const f = side > 0 ? (v) => v : mirror;
    const ep = f(S.eye.p), en = f(S.eye.n);
    inner.add(placed(sph, eyeM, add(ep, en, -r * 0.25), en, [r, r * 1.18, r * 0.5]));
    inner.add(placed(sph, hiM, add(ep, en, r * 0.12), en, [r * 0.34, r * 0.36, r * 0.12], [side * -r * 0.3, r * 0.42, 0]));
    inner.add(placed(sph, hiM, add(ep, en, r * 0.12), en, [r * 0.16, r * 0.16, r * 0.08], [side * r * 0.32, -r * 0.4, 0]));
    const b = placed(sph, blM, add(f(S.blush.p), f(S.blush.n), -0.005), f(S.blush.n), [r * 1.05, r * 0.6, 0.018]); b.renderOrder = 2; inner.add(b);
  }
  inner.add(placed(sph, noseM, S.nose, [1, 0, 0], [0.045 * S.fs, 0.032 * S.fs, 0.03]));
  const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(S.mouth.map((v) => new THREE.Vector3(...v))), 48, 0.011 * S.fs, 6, false);
  inner.add(new THREE.Mesh(tube, mouthM));
  const nm = new THREE.MeshNormalMaterial();

  const U = { tCol: { value: null }, tN: { value: null }, tD: { value: null }, res: { value: new THREE.Vector2() }, paper: { value: new THREE.Vector3() }, lineC: { value: new THREE.Vector3() }, lw: { value: 1 }, mode: { value: 0 }, sc: { value: 2 } };
  const P = fsPass(`uniform sampler2D tCol,tN,tD; uniform vec2 res; uniform vec3 paper,lineC; uniform float lw,mode,sc; ${GL_NOISE}
    float ld(float d){float n=.1,f=50.;float z=d*2.-1.;return 2.*n*f/(f+n-z*(f-n));}
    float edgeAt(vec2 uv){ vec2 px=1./res; vec4 n0=texture2D(tN,uv); float d0=ld(texture2D(tD,uv).r); float e=0.;
      for(int i=0;i<4;i++){ vec2 o=(i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1))*px;
        vec4 n1=texture2D(tN,uv+o); float d1=ld(texture2D(tD,uv+o).r);
        e=max(e, max(abs(n1.a-n0.a), min(abs(d1-d0)/(.04*d0),1.)) ); e=max(e,smoothstep(.55,.9,length(n1.xyz-n0.xyz)*n0.a*n1.a)); }
      return e; }
    float lines(vec2 uv, float w){ vec2 px=1./res; float c=0.;
      for(int j=-3;j<=3;j++) for(int i=-3;i<=3;i++){ vec2 o=vec2(i,j); float d=length(o); if(d>w+1.) continue; c=max(c, edgeAt(uv+o*px)*clamp(w+.5-d,0.,1.)); }
      return c; }
    void main(){ vec2 fc=gl_FragCoord.xy, uv=fc/res, px=1./res;
      float grain=vn2(fc*.6/sc)*.5+vn2(fc*.15/sc)*.5;
      vec3 bg=paper*(.975+.035*grain);
      vec2 cu=uv; if(mode>2.5) cu+=vec2(3.,-2.)*px*sc;
      vec4 c=texture2D(tCol,cu);
      vec3 col=c.a>0.? c.rgb/c.a : bg;
      vec3 o=mix(bg,col,c.a);
      if(mode>2.5){ o=mix(bg,col*(.96+.06*grain),c.a*(.8+.2*vn2(fc*.05/sc))); }
      if(lw>0.){
        float var=.75+.5*vn2(fc*.012/sc);
        float w=lw*sc*var;
        if(mode>2.5){ vec2 j=(vec2(vn2(fc*.02/sc),vn2(fc*.02/sc+4.))-.5)*4.*sc*px;
          float a1=lines(uv+j,w*.8), a2=lines(uv-j*.7,w*.6); float l=max(a1,a2*.7)*(.55+.45*vn2(fc*.9/sc));
          o=mix(o,lineC,l*.85);
        } else { float l=lines(uv,w); o=mix(o,lineC,l); }
      }
      gl_FragColor=vec4(o,1.); }`, U);
  const scratch = document.createElement("canvas");

  function draw(ctx, ang, w, h, style) {
    const sc = 2, W = w * sc, H = h * sc;
    R.setSize(W, H, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    pivot.rotation.y = ang;
    sm.uniforms.L.value = LV; sm.uniforms.mode.value = style.mode; sm.uniforms.mono.value = style.mono;
    for (const m of fm) m.uniforms.mono.value = style.mono;
    sh.material.uniforms.c.value.set(...(style.mode === 1 ? [0.62, 0.55, 0.75] : [0.45, 0.42, 0.5])); sh.material.uniforms.op.value = style.mode === 1 ? 0.35 : 0.14;
    hull.visible = !!style.hull; if (style.hull) { hm.uniforms.w.value = style.hull * sc; hm.uniforms.res.value.set(W, H); hm.uniforms.c.value.set(...style.line); }
    const rc = rt("kc", W, H, { samples: 4 }), rn = rt("kn", W, H, { depth: true });
    R.setClearColor(0, 0);
    R.setRenderTarget(rc); R.clear(); cam.layers.set(0); R.render(scene, cam);
    scene.overrideMaterial = nm; cam.layers.set(1); R.setRenderTarget(rn); R.clear(); R.render(scene, cam); scene.overrideMaterial = null; cam.layers.set(0);
    Object.assign(U.paper.value, new THREE.Vector3(...style.paper)); U.lineC.value.set(...style.line); U.lw.value = style.lw; U.mode.value = style.mode; U.sc.value = sc;
    U.tCol.value = rc.texture; U.tN.value = rn.texture; U.tD.value = rn.depthTexture; U.res.value.set(W, H);
    R.setRenderTarget(null); R.clear(); R.render(P.scene, fsCam);
    ctx.drawImage(R.domElement, 0, 0, w, h);
  }
  return { draw, S };
}
export const VIEWS = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => -Math.PI / 2 + (k * Math.PI) / 4);
export const VIEW_NAMES = ["Front", "Front 3/4", "Side", "Back 3/4", "Back", "Back 3/4", "Side", "Front 3/4"];
