/* Wheek World style lab: "painted" sprite renderer (v2 look).
 *
 * Same genes as the game (FUR / pattern / hair / eyes / mutant) so it can replace guineaSVG later.
 * Every sprite is built from the same layer recipe:
 *   1. silhouette       one closed path per body part (procedural, so hair types change the edge)
 *   2. flat colour      base fur, then pattern shapes clipped to the part
 *   3. form light       one light from the top-left: soft highlight + cool purple shadow over EVERY colour
 *   4. cel shadow       a hard-edged shadow band on the underside (the "painted cartoon" look)
 *   5. rim light        a thin cool crescent on the side away from the light
 *   6. fur strokes      short strokes that follow the fur flow, in the shadow colour
 *   7. line art         coloured line (a dark version of the fur, never pure black), heavier on the bottom-right
 */
"use strict";
const S2 = (() => {
  const FUR = {
    ginger: "#f2a65a", cream: "#fff1d6", choc: "#8a5a3c", black: "#3d2c2c", white: "#fffaf3", golden: "#ffcc55",
    lilac: "#c4b6d6", red: "#c8693a", buff: "#e8c08a", slate: "#7b8796",
  };
  const EYE = { dark: ["#3a2214", "#8a5a34"], ruby: ["#6a0f22", "#ff4d6d"], blue: ["#12306e", "#4da3ff"] };
  const INK = "#2b1640", SHADOW = "#3b1f6e", LIGHT = "#fff7dc", SKY = "#bfe6ff";

  /* ---------- colour helpers ---------- */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  const hex = a => "#" + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
  const lum = h => { const [r, g, b] = rgb(h); return (r * .3 + g * .59 + b * .11) / 255; };
  /* line colour: a deep, slightly purple version of the fill (dark furs get a near-black plum) */
  const lineOf = c => lum(c) < .3 ? "#1a0d22" : mix(mix(c, INK, .72), "#40183a", .15);

  /* ---------- seeded random ---------- */
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- shape helpers ---------- */
  const f = n => n.toFixed(1);
  /* closed Catmull-Rom spline through points -> smooth bezier path */
  function smooth(P, t = 1) {
    const n = P.length; let d = `M${f(P[0][0])} ${f(P[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
      d += `C${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d + "Z";
  }
  /* superellipse blob with optional fur tufts. tuft(theta) -> 0..1 how fluffy the edge is there.
     theta 0 = right, PI/2 = bottom (SVG y-down). */
  function blob(cx, cy, a, b, o = {}) {
    const N = o.n || 48, e = o.e || 2.4, rnd = rng(o.seed || 1), P = [];
    for (let i = 0; i < N; i++) {
      const th = i / N * Math.PI * 2, c = Math.cos(th), s = Math.sin(th);
      let r = 1 / Math.pow(Math.pow(Math.abs(c), e) + Math.pow(Math.abs(s), e), 1 / e);
      if (o.warp) r *= o.warp(th);
      let x = cx + c * a * r, y = cy + s * b * r;
      if (o.floor != null && y > o.floor) y = o.floor;
      const k = o.tuft ? o.tuft(th) : 0;
      if (k) { const out = (i % 2 ? 1 : -.35) * k * (o.amp || 10) * (.75 + rnd() * .5); const nx = c, ny = s; x += nx * out; y += ny * out; }
      P.push([x, y]);
    }
    return smooth(P, o.tension || 1);
  }

  let uid = 0;
  /* one shaded body part: path + pattern + light + cel + rim + fur + line */
  function part(d, o) {
    const id = "p" + (++uid), base = o.fill, line = o.line, L = o.light || [-1, -1];
    const lx = L[0] * (o.hl || 7), ly = L[1] * (o.hl || 7);
    return `<defs>
      <clipPath id="${id}c"><path d="${d}"/></clipPath>
      <radialGradient id="${id}f" cx="${o.fx || .3}" cy="${o.fy || .22}" r="${o.fr || .95}">
        <stop offset="0" stop-color="${LIGHT}" stop-opacity="${o.glow != null ? o.glow : .55}"/><stop offset=".42" stop-color="${LIGHT}" stop-opacity="0"/>
        <stop offset=".7" stop-color="${SHADOW}" stop-opacity="0"/><stop offset="1" stop-color="${SHADOW}" stop-opacity="${o.dark != null ? o.dark : .5}"/></radialGradient>
      <mask id="${id}hi"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${-lx * .9} ${-ly * .9})"/></mask>
      <mask id="${id}rim"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(-4.5 1.5)"/></mask>
    </defs>
    <path d="${d}" fill="${line}" transform="translate(1.6 2.4)"/>
    <path d="${d}" fill="${o.flat || base}"/>
    <g clip-path="url(#${id}c)">
      ${o.pattern || ""}
      ${o.cel ? `<path d="${o.cel}" fill="${SHADOW}" opacity="${o.celA || .2}"/>` : ""}
      ${o.ao || ""}
      <path d="${d}" fill="url(#${id}f)"/>
      ${o.fur || ""}
    </g>
    <path d="${d}" fill="${LIGHT}" opacity="${o.hiA != null ? o.hiA : .45}" mask="url(#${id}hi)"/>
    <path d="${d}" fill="${o.rimC || SKY}" opacity="${o.rimA != null ? o.rimA : .5}" mask="url(#${id}rim)"/>
    ${o.extra || ""}
    <path d="${d}" fill="none" stroke="${line}" stroke-width="${o.lw || 3}" stroke-linejoin="round"/>`;
  }
  /* short fur strokes flowing backwards, clipped by the caller */
  function furStrokes(seed, box, col, n = 26, curl = 0) {
    const r = rng(seed); let s = "";
    for (let i = 0; i < n; i++) {
      const x = box[0] + r() * box[2], y = box[1] + r() * box[3], l = 7 + r() * 9;
      s += curl ? `<path d="M${f(x)} ${f(y)}q${f(l * .6)} ${f(-l * .8)} ${f(l)} ${f(-l * .1)}" />` : `<path d="M${f(x)} ${f(y)}q${f(l * .5)} ${f(-3 - r() * 3)} ${f(l)} ${f(-1 + r() * 2)}"/>`;
    }
    return `<g fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round" opacity=".32">${s}</g>`;
  }
  const sparkle = (x, y, r, c = "#fff") => { x = +x; y = +y; r = +r; return `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`; };

  /* ---------- the guinea ---------- */
  /* One continuous loaf silhouette (guineas have no neck), face at the front-left, rump at the right.
     Points go clockwise on screen. Fur tufts are added along the outline by the hair gene. */
  const SIL = [[66, 178], [46, 166], [35, 140], [36, 110], [46, 84], [66, 66], [94, 57], [120, 60], [146, 62], [178, 62], [208, 74], [228, 100], [235, 130], [228, 160], [206, 178], [140, 181]];
  function spline(P, k) { /* dense points along a closed Catmull-Rom spline */
    const n = P.length, out = [];
    for (let i = 0; i < n; i++) {
      const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(d => .5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)));
      }
    }
    return out;
  }
  /* strength(x,y) 0..1 where the edge is fluffy; amp = tuft length; sweep = how far tufts lean back */
  function furry(P, strength, amp, sweep, seed, step = 4) {
    const r = rng(seed), n = P.length, out = []; let next = 0;
    for (let i = 0; i < n; i++) {
      const [x, y] = P[i], a = P[(i - 1 + n) % n], c = P[(i + 1) % n];
      let tx = c[0] - a[0], ty = c[1] - a[1]; const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L;
      const nx = ty, ny = -tx, k = strength(x, y);
      if (k > 0 && i >= next) {
        const len = amp * k * (.6 + r() * .7);
        out.push([x + nx * len + tx * sweep * len, y + ny * len + ty * sweep * len]);
        if (step > 2) { const [x2, y2] = c; out.push([x2 + nx * len * .8 + tx * sweep * len * 1.2, y2 + ny * len * .8 + ty * sweep * len * 1.2]); i++; }
        next = i + step + Math.floor(r() * 2);
      } else out.push([x - nx * amp * k * .12, y - ny * amp * k * .12]);
    }
    return out;
  }
  function guinea(gn, o = {}) {
    uid += 1000; const seed = o.seed || 7, r = rng(seed);
    const baby = o.stage === "baby";
    let base = FUR[gn.c], patch = FUR[gn.c2];
    let flat = null, rimC = SKY, rimA = .5, glow = .55, dark = .5, sheen = "";
    const defs = [];
    if (gn.h === "skinny") { base = "#ffc4bb"; patch = "#f2a196"; }
    if (gn.m === "golden") { base = "#ffc93c"; patch = "#ffe48a"; glow = .85; rimC = "#fff6b0"; rimA = .8; }
    if (gn.m === "galaxy") { base = "#3a2a96"; patch = "#7b5cff"; rimC = "#c79bff"; rimA = .75; glow = .25; dark = .65; }
    if (gn.m === "slime") { base = "#7be04a"; patch = "#c4ff9a"; rimC = "#eaffc8"; rimA = .7; }
    if (gn.m === "ghost") { base = "#f1efff"; patch = "#ffffff"; rimC = "#c7b3ff"; rimA = .9; }
    const light1 = !gn.m && (gn.p === "himi" || gn.p === "dutch") ? FUR.white : base;
    const line = gn.m === "galaxy" ? "#140a3a" : gn.m === "ghost" ? "#8f80c8" : lineOf(lum(light1) > lum(base) ? base : light1);

    /* --- silhouette: babies are shorter with a bigger face --- */
    const sil = SIL.map(([x, y]) => baby ? [x > 120 ? 120 + (x - 120) * .62 : x, y < 120 ? 120 - (120 - y) * .94 : y] : [x, y]);
    const dense = spline(sil, 7);
    const hair = gn.h;
    const back = (x, y) => (x > 112 && y < 150) || x > 200;
    const str = {
      smooth: (x, y) => (x < 52 && y > 140 ? .5 : 0) + (x > 222 && y > 110 && y < 160 ? .35 : 0),
      teddy: (x, y) => .55,
      aby: (x, y) => back(x, y) ? 1 : y < 100 ? .3 : 0,
      lion: (x, y) => x < 128 && y < 172 ? 1 : back(x, y) ? .25 : 0,
      peru: (x, y) => back(x, y) ? .7 : x < 128 && y < 90 ? .8 : 0,
      skinny: () => 0,
    }[hair] || (() => 0);
    const amp = { smooth: 7, teddy: 5, aby: 9, lion: 10, peru: 10, skinny: 0 }[hair] || 6;
    const silD = smooth(furry(dense, str, amp, hair === "teddy" ? .2 : hair === "aby" || hair === "lion" ? .3 : .5, seed, hair === "teddy" ? 2 : 3), 1.1);

    /* face anchors */
    const fx = baby ? 84 : 86, ey = baby ? 104 : 102, ex1 = fx + 22, ex2 = fx - 20, nx = fx, ny = 128;

    /* --- patterns (clipped to the silhouette) --- */
    let pat = "";
    if (!gn.m && hair !== "skinny") {
      const blaze = `<path d="M${fx + 6} 54C${fx + 12} 80 ${fx + 8} 104 ${fx + 6} 120C${fx + 20} 128 ${fx + 18} 150 ${fx} 152C${fx - 18} 150 ${fx - 20} 128 ${fx - 6} 120C${fx - 6} 104 ${fx - 4} 80 ${fx + 6} 54Z" fill="${FUR.white}"/>`;
      if (gn.p === "patches") pat = blaze + `<path d="M150 54C170 84 162 120 178 150C186 166 200 172 214 190L246 190L246 120C230 128 214 118 206 100C198 82 186 64 172 52Z" fill="${patch}"/>`;
      if (gn.p === "dutch") { flat = FUR.white; pat = `<path d="M30 60C56 52 ${fx - 6} 60 ${fx - 6} 84C${fx - 8} 110 ${fx - 14} 124 ${fx - 26} 132C40 136 28 120 30 60Z" fill="${base}"/><path d="M${fx + 8} 56C126 52 142 70 138 104C134 124 118 130 ${fx + 10} 126C${fx + 6} 106 ${fx + 6} 80 ${fx + 8} 56Z" fill="${base}"/><path d="M156 50C166 96 162 150 174 196L250 196L250 40Z" fill="${base}"/>`; }
      if (gn.p === "himi") { flat = FUR.white; pat = `<ellipse cx="${nx}" cy="${ny + 4}" rx="20" ry="15" fill="${patch}" opacity=".85" filter="url(#soft)"/>`; }
      if (gn.p === "roan") pat = Array.from({ length: 90 }, () => `<path d="M${f(60 + r() * 170)} ${f(60 + r() * 120)}l${f(2 + r() * 3)} ${f(-4 - r() * 4)}" stroke="#fffaf3" stroke-width="1.6" opacity=".7" stroke-linecap="round"/>`).join("");
      if (gn.p === "brindle") pat = Array.from({ length: 11 }, (_, i) => `<path d="M${118 + i * 11} 56q${f(10 - r() * 20)} 60 ${f(-6 + r() * 12)} 130" stroke="${patch}" stroke-width="${f(4 + r() * 5)}" fill="none" opacity=".7" stroke-linecap="round"/>`).join("");
    }
    if (gn.m === "galaxy") pat = Array.from({ length: 40 }, () => sparkle(f(40 + r() * 190), f(60 + r() * 120), f(1 + r() * 2.6), r() < .3 ? "#ffd1f6" : "#fff")).join("") + `<path d="M60 160C120 110 170 120 240 86" stroke="#c79bff" stroke-width="18" fill="none" opacity=".22"/>`;
    if (gn.m === "golden") sheen = `<path d="M120 70C150 60 184 64 208 82" stroke="#fff" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>`;
    if (gn.m === "slime") pat = `<circle cx="150" cy="96" r="9" fill="#eaffd4" opacity=".7"/><circle cx="196" cy="140" r="6" fill="#eaffd4" opacity=".6"/><circle cx="178" cy="84" r="3.5" fill="#fff"/><path d="M200 176q4 14 -2 20q-6 -6 2 -20Z" fill="#7be04a" stroke="${line}" stroke-width="2"/>`;

    /* cheek/body fold: a soft line + occlusion where the face meets the body */
    const cheekX = baby ? 124 : 132;
    const ao = `<path d="M${cheekX + 2} 66C${cheekX + 22} 96 ${cheekX + 22} 140 ${cheekX + 4} 182L${cheekX + 40} 182C${cheekX + 44} 140 ${cheekX + 40} 96 ${cheekX + 16} 62Z" fill="${SHADOW}" opacity=".16" filter="url(#soft)"/>`;
    const fold = hair === "lion" ? "" : `<path d="M${cheekX - 4} 70C${cheekX + 10} 100 ${cheekX + 12} 136 ${cheekX - 2} 168" fill="none" stroke="${line}" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>`;
    const mane = hair === "lion" ? `<path d="M${cheekX + 6} 60C${cheekX + 22} 96 ${cheekX + 22} 140 ${cheekX + 2} 176" fill="none" stroke="${line}" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>` + furStrokes(seed + 3, [40, 60, 90, 20], mix(base, SHADOW, .4), 12, 1) : "";
    const rosettes = hair === "aby" ? `<g fill="none" stroke="${mix(base, SHADOW, .45)}" stroke-width="2" stroke-linecap="round" opacity=".55">${[[160, 86], [196, 110], [170, 140], [210, 150]].map(([x, y]) => `<path d="M${x} ${y}m-9 0a9 9 0 1 1 9 9a5 5 0 1 1 -5 -6"/>`).join("")}</g>` : "";
    const furCol = mix(base, SHADOW, .45);
    const fur = hair === "skinny" ? `<g fill="none" stroke="${mix(base, SHADOW, .35)}" stroke-width="2" opacity=".45" stroke-linecap="round"><path d="M150 110q8 -8 16 0M168 136q10 -8 20 0M196 96q6 8 2 18M60 80q8 -6 16 0"/></g>`
      : furStrokes(seed + 9, [142, 70, 86, 100], furCol, hair === "teddy" ? 36 : 22, hair === "teddy") + furStrokes(seed + 21, [52, 62, 70, 20], furCol, 8);
    const cel = `M10 148C70 170 160 178 250 128L250 200L10 200Z`;

    /* --- ears: droopy petals (guinea ears fold down at the sides) --- */
    const earC = gn.p === "himi" ? patch : gn.m ? mix(base, SHADOW, .08) : mix(gn.p === "dutch" || gn.p === "himi" ? base : base, "#ff9fb0", .18);
    const earL = lineOf(earC);
    const ex = baby ? -4 : 0;
    const E = (x, y) => `${x + ex} ${y}`;
    const earNear = `M${E(112, 64)}C${E(122, 55)} ${E(140, 55)} ${E(148, 63)}C${E(157, 72)} ${E(157, 90)} ${E(147, 97)}C${E(139, 101)} ${E(131, 93)} ${E(127, 85)}C${E(121, 76)} ${E(114, 72)} ${E(112, 64)}Z`;
    const earNearIn = `M${E(118, 66)}C${E(127, 64)} ${E(134, 73)} ${E(136, 86)}C${E(129, 83)} ${E(121, 75)} ${E(118, 66)}Z`;
    const earFar = `M70 62C60 55 44 57 37 67C31 77 31 92 39 96C47 99 52 89 56 81C60 73 66 68 70 62Z`;
    const earFarIn = `M61 64C53 66 47 76 45 89C51 86 57 76 61 64Z`;
    const earIn = (d, t) => `<path d="${d}" fill="#ff8fa8" opacity=".55" transform="${t}"/>`;

    /* --- face --- */
    const mood = o.mood || "";
    const eyeR = baby ? 1.15 : 1;
    const [irisD, irisL] = EYE[gn.e] || EYE.dark;
    const eid = "e" + uid;
    defs.push(`<radialGradient id="${eid}" cx=".5" cy=".85" r=".75"><stop offset="0" stop-color="${irisL}"/><stop offset=".55" stop-color="${irisD}"/><stop offset="1" stop-color="#140818"/></radialGradient>`);
    const openEye = (x, y, rx, ry) => `<g>
      <ellipse cx="${x}" cy="${y + 1.5}" rx="${rx + 2.5}" ry="${ry + 2.5}" fill="${line}" opacity=".92"/>
      <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${eid})"/>
      <ellipse cx="${x + rx * .05}" cy="${y + ry * .12}" rx="${rx * .45}" ry="${ry * .5}" fill="#120616" opacity=".8"/>
      <ellipse cx="${x - rx * .32}" cy="${y - ry * .38}" rx="${rx * .38}" ry="${ry * .3}" fill="#fff" transform="rotate(-25 ${x - rx * .32} ${y - ry * .38})"/>
      <circle cx="${x + rx * .38}" cy="${y + ry * .42}" r="${rx * .16}" fill="#fff" opacity=".9"/>
      ${mood === "love" ? `<path d="M${x} ${y + ry * .55}C${x - rx * 1.1} ${y - ry * .1} ${x - rx * .5} ${y - ry * .75} ${x} ${y - ry * .2}C${x + rx * .5} ${y - ry * .75} ${x + rx * 1.1} ${y - ry * .1} ${x} ${y + ry * .55}Z" fill="#ff5f9e" stroke="#7a1040" stroke-width="1.4"/><ellipse cx="${x - rx * .35}" cy="${y - ry * .25}" rx="${rx * .18}" ry="${ry * .12}" fill="#fff"/>` : ""}
      <path d="M${x - rx - 2} ${y - ry * .55}Q${x} ${y - ry - 7} ${x + rx + 2} ${y - ry * .5}" fill="none" stroke="${line}" stroke-width="3" stroke-linecap="round"/>
      ${o.sex === "sow" ? `<path d="M${x + rx} ${y - ry * .6}l5 -4M${x + rx - 3} ${y - ry * .85}l4 -6" stroke="${line}" stroke-width="2.4" stroke-linecap="round"/>` : ""}
    </g>`;
    const shutEye = (x, y, rx, happy) => happy ? `<path d="M${x - rx} ${y + 2}Q${x} ${y - 12} ${x + rx} ${y + 2}" fill="none" stroke="${line}" stroke-width="3.6" stroke-linecap="round"/>` : `<path d="M${x - rx} ${y - 1}Q${x} ${y + 8} ${x + rx} ${y - 1}" fill="none" stroke="${line}" stroke-width="3.4" stroke-linecap="round"/><path d="M${x - rx * .6} ${y + 4}l-2 4M${x} ${y + 5.5}v4M${x + rx * .6} ${y + 4}l2 4" stroke="${line}" stroke-width="1.8" stroke-linecap="round"/>`;
    let eyes;
    if (mood === "happy") eyes = shutEye(ex1, ey, 13, 1) + shutEye(ex2, ey + 1, 10, 1);
    else if (mood === "sleepy") eyes = shutEye(ex1, ey, 13, 0) + shutEye(ex2, ey + 1, 10, 0);
    else eyes = openEye(ex1, ey, 12.5 * eyeR, 15 * eyeR) + openEye(ex2, ey + 1, 9.5 * eyeR, 14 * eyeR);
    const muzzleC = gn.m === "galaxy" ? "#6a55d8" : mix(gn.p === "patches" || gn.p === "dutch" || gn.p === "himi" ? FUR.white : base, "#ffffff", .5);
    const mouth = mood === "happy" || mood === "love" ? `<path d="M${nx - 9} ${ny + 7}Q${nx} ${ny + 20} ${nx + 9} ${ny + 7}Z" fill="#7a2140" stroke="${line}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${nx - 4} ${ny + 13}q4 -3 8 0q-1 3 -4 3t-4 -3z" fill="#ff7fa0"/>`
      : mood === "eat" ? `<ellipse cx="${nx}" cy="${ny + 11}" rx="5" ry="4" fill="#7a2140" stroke="${line}" stroke-width="2"/>`
        : `<path d="M${nx} ${ny + 4}v4M${nx - 8} ${ny + 8}q4 5 8 0q4 5 8 0" fill="none" stroke="${line}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    const face = `
      <ellipse cx="${nx}" cy="${ny + 8}" rx="24" ry="15" fill="${muzzleC}" opacity=".7" filter="url(#soft)"/>
      <ellipse cx="${ex2 - 8}" cy="${ey + 22}" rx="9" ry="5.5" fill="#ff7fa6" opacity=".42" filter="url(#soft)"/>
      <ellipse cx="${ex1 + 12}" cy="${ey + 20}" rx="11" ry="6" fill="#ff7fa6" opacity=".42" filter="url(#soft)"/>
      ${eyes}
      <path d="M${nx - 6} ${ny - 1}Q${nx} ${ny - 5} ${nx + 6} ${ny - 1}Q${nx + 4} ${ny + 4} ${nx} ${ny + 5}Q${nx - 4} ${ny + 4} ${nx - 6} ${ny - 1}Z" fill="#e8708a" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="${nx - 2}" cy="${ny - 1.5}" rx="2" ry="1.2" fill="#fff" opacity=".9"/>
      ${mouth}
      <g stroke="${line}" stroke-width="1.2" opacity=".45" stroke-linecap="round" fill="none"><path d="M${nx + 14} ${ny + 4}q16 -4 30 -1M${nx + 14} ${ny + 8}q16 1 28 6M${nx - 14} ${ny + 4}q-12 -3 -24 0M${nx - 14} ${ny + 8}q-12 1 -22 6"/></g>
      ${mood === "eat" ? `<g transform="translate(${nx - 16} ${ny + 30}) rotate(-8) scale(.85)">${lettuceLeaf()}</g>` : ""}
      ${mood === "sleepy" ? `<text x="${fx + 64}" y="54" font-family="Bagel Fat One, sans-serif" font-size="20" fill="#8f7ad6" stroke="#fff" stroke-width="4" paint-order="stroke">z</text><text x="${fx + 80}" y="38" font-family="Bagel Fat One, sans-serif" font-size="14" fill="#8f7ad6" stroke="#fff" stroke-width="3" paint-order="stroke">z</text>` : ""}`;

    const foot = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-11 0C-12 -8 12 -8 11 0C10 5 -10 5 -11 0Z" fill="#ffc7ad" stroke="${line}" stroke-width="2.4"/><path d="M-4 2v-4M1 2.5v-4.5M6 2v-4" stroke="${mix("#ffc7ad", SHADOW, .45)}" stroke-width="1.4" stroke-linecap="round"/></g>`;
    const peruSkirt = hair === "peru" ? part(smooth(furry(spline([[70, 150], [130, 160], [200, 150], [238, 140], [236, 186], [200, 196], [140, 198], [80, 194], [56, 180]], 6), (x, y) => y > 176 ? 1 : 0, 12, .2, seed + 5, 3), .95), { fill: gn.p === "patches" ? patch : base, flat: null, line, glow: .25, dark: .6, hiA: .15, fy: .05 }) : "";
    const fringe = hair === "peru" ? part(smooth(furry(spline([[fx - 48, 86], [fx - 40, 52], [fx, 42], [fx + 40, 50], [fx + 56, 80], [fx + 30, 90], [fx, 88], [fx - 26, 92]], 7), (x, y) => y > 80 ? 1 : .3, 11, .1, seed + 8, 3), 1.05), { fill: gn.p === "patches" ? patch : base, line, hiA: .55, glow: .6, fy: .05, fur: furStrokes(seed + 30, [fx - 40, 50, 90, 30], mix(base, SHADOW, .4), 10) }) : "";
    const glowFx = gn.m === "ghost" ? `<ellipse cx="136" cy="120" rx="112" ry="80" fill="#c7b3ff" opacity=".35" filter="url(#blur8)"/>` : gn.m === "golden" ? `<ellipse cx="136" cy="120" rx="106" ry="76" fill="#ffe680" opacity=".45" filter="url(#blur8)"/>` + [[40, 60, 7], [226, 54, 5], [236, 176, 6], [24, 150, 4]].map(([x, y, s]) => sparkle(x, y, s, "#fff3a0")).join("") : gn.m === "galaxy" ? `<ellipse cx="136" cy="120" rx="108" ry="78" fill="#7b5cff" opacity=".3" filter="url(#blur8)"/>` : "";
    const size = o.size || 220;
    const rx = baby ? 204 : 250;
    return `<svg viewBox="4 24 ${rx} 168" width="${size}" height="${Math.round(size * 168 / rx)}" xmlns="http://www.w3.org/2000/svg" class="s2" ${gn.m === "ghost" ? 'opacity=".92"' : ""}>
      <defs><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter><filter id="blur8" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>${defs.join("")}</defs>
      <ellipse cx="${baby ? 100 : 136}" cy="182" rx="${baby ? 70 : 98}" ry="10" fill="${INK}" opacity=".22" filter="url(#soft)"/>
      ${glowFx}
      ${part(earFar, { fill: earC, line: earL, glow: .25, hiA: .25, rimA: .15, lw: 2.6 })}<path d="${earFarIn}" fill="#ff8fa8" opacity=".6"/>
      ${peruSkirt}
      ${foot(baby ? 150 : 214, 178, .9)}
      ${part(silD, { fill: base, flat, line, pattern: pat + rosettes, cel, celA: .2, ao, fur: fur + mane, rimC, rimA, glow, dark, fx: .22, fy: .12, fr: 1.05, extra: sheen + fold })}
      ${fringe}
      ${part(earNear, { fill: earC, line: earL, glow: .4, hiA: .4, rimA: .35, lw: 2.6 })}<path d="${earNearIn}" fill="#ff8fa8" opacity=".6"/><path d="M${E(118, 64)}C${E(128, 62)} ${E(136, 72)} ${E(138, 88)}" fill="none" stroke="${earL}" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>
      ${face}
      ${foot(fx - 20, 178)}${foot(fx + 18, 179)}
    </svg>`;
  }

  /* ---------- items ---------- */
  function lettuceLeaf() {
    return `<path d="M0 0C-6 -14 4 -26 16 -22C26 -28 36 -18 32 -8C38 0 30 10 20 8C12 14 2 10 0 0Z" fill="#8ee05a" stroke="#2f6a1e" stroke-width="2.2" stroke-linejoin="round"/><path d="M4 2C10 -6 18 -12 28 -12" stroke="#d7ffb0" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  }
  function itemLettuce(size = 120) {
    uid++;
    const leaf = (d, c, l) => part(d, { fill: c, line: l, glow: .5, dark: .45, hiA: .5, rimA: .35, lw: 2.8 });
    return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><defs><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter></defs>
      <ellipse cx="60" cy="104" rx="36" ry="7" fill="${INK}" opacity=".2" filter="url(#soft)"/>
      ${leaf("M20 70C6 54 14 26 34 26C40 12 62 10 70 24C86 14 108 28 100 50C112 64 102 88 84 92C70 104 40 102 30 92C18 92 12 80 20 70Z", "#5cc24a", "#1f5a1a")}
      ${leaf("M30 76C22 60 30 40 46 40C52 30 70 30 74 42C88 40 94 56 88 68C94 80 82 94 66 92C54 98 36 92 30 76Z", "#8ee05a", "#2a6a1e")}
      ${leaf("M44 80C38 66 46 54 58 56C66 48 80 56 76 68C82 78 74 88 62 86C54 90 46 88 44 80Z", "#c8f590", "#3a7a2a")}
      <g fill="none" stroke="#f0ffd8" stroke-width="2.2" stroke-linecap="round" opacity=".85"><path d="M60 92C58 74 52 60 40 48M60 92C66 72 74 58 88 50M60 92V58"/></g>
      ${sparkle(86, 30, 6)}${sparkle(30, 44, 3.5)}
    </svg>`;
  }
  function itemPudding(size = 120) {
    uid++;
    const cara = "M30 52C34 40 86 40 90 52C92 58 86 62 84 70C82 76 78 66 76 60C72 70 68 74 66 64C62 72 56 74 54 62C50 70 44 72 42 62C38 70 32 66 34 58C30 58 28 56 30 52Z";
    return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><defs><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
      <linearGradient id="plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9c0e6"/></linearGradient></defs>
      <ellipse cx="60" cy="102" rx="44" ry="10" fill="url(#plate)" stroke="#4a3a7a" stroke-width="2.6"/>
      ${part("M28 96C26 80 30 60 34 50L86 50C90 60 94 80 92 96C80 102 40 102 28 96Z", { fill: "#ffd45e", line: "#7a4a10", glow: .7, dark: .45, hiA: .55, rimC: "#fff0b0", rimA: .7, fx: .25, fy: .3 })}
      ${part(cara, { fill: "#a8521e", line: "#4a1e08", glow: .6, dark: .4, hiA: .5, rimC: "#ffb070", rimA: .5, lw: 2.6 })}
      <path d="M40 46C46 44 52 44 56 46" stroke="#ffd2a0" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <g transform="translate(60 30)">${part("M-16 10L-18 -8L-8 0L0 -14L8 0L18 -8L16 10Z", { fill: "#ffcc33", line: "#8a5a00", glow: .8, dark: .35, hiA: .6, rimC: "#fff7c0", rimA: .8, lw: 2.4 })}<circle cx="0" cy="3" r="3" fill="#ff4d8a" stroke="#7a1040" stroke-width="1.4"/></g>
      <path d="M38 64C36 74 36 84 38 90" stroke="#fff6c8" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>
      ${sparkle(98, 34, 6)}${sparkle(22, 40, 4)}
    </svg>`;
  }
  function itemCoin(size = 120) {
    uid++;
    return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><defs><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
      <linearGradient id="cedge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#c07a00"/></linearGradient></defs>
      <ellipse cx="60" cy="106" rx="34" ry="6" fill="${INK}" opacity=".2" filter="url(#soft)"/>
      <ellipse cx="62" cy="62" rx="40" ry="42" fill="#a86400" stroke="#5a3000" stroke-width="3"/>
      ${part("M60 18C82 18 98 38 98 60C98 82 82 100 60 100C38 100 22 82 22 60C22 38 38 18 60 18Z", { fill: "#ffc93c", line: "#7a4a00", glow: .9, dark: .4, hiA: .6, rimC: "#fff3b0", rimA: .8, fx: .3, fy: .25 })}
      <circle cx="60" cy="59" r="28" fill="none" stroke="#c98a10" stroke-width="3" stroke-dasharray="2 5" opacity=".8"/>
      <g transform="translate(60 61)" fill="none" stroke="#9a5e00" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M-18 6C-20 -10 -6 -18 6 -16C18 -14 22 -2 18 8C14 14 -12 16 -18 6Z" fill="#e8a820"/><path d="M-6 -16C-10 -24 -2 -26 0 -18M6 -16C8 -24 16 -22 12 -14"/><circle cx="-8" cy="-2" r="2" fill="#9a5e00"/><circle cx="4" cy="-2" r="2" fill="#9a5e00"/></g>
      <path d="M36 40C42 30 52 26 62 26" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>
      ${sparkle(96, 24, 8)}${sparkle(24, 92, 4)}
    </svg>`;
  }

  /* ---------- NPC: Bingo the Badger (Lucky Hollow dealer), bust portrait ---------- */
  function badger(size = 200) {
    uid++;
    const fur = "#8d8a9c", line = "#24182e";
    const head = blob(100, 92, 58, 52, { e: 2.1, seed: 4, n: 40, tuft: th => Math.sin(th) > .4 ? .6 : 0, amp: 7, warp: th => 1 + .1 * Math.max(0, Math.sin(th)) });
    const body = "M30 200C32 160 60 138 100 138C140 138 168 160 170 200Z";
    return `<svg viewBox="0 0 200 200" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><defs><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
      <radialGradient id="bgE" cx=".5" cy=".85" r=".75"><stop offset="0" stop-color="#c98a4a"/><stop offset=".6" stop-color="#3a2010"/><stop offset="1" stop-color="#120616"/></radialGradient></defs>
      ${part(body, { fill: "#2f8a5c", line: "#0f3a24", glow: .45, dark: .55, fy: .1 })}
      <path d="M100 140L86 200H114Z" fill="#fff8ec" stroke="#0f3a24" stroke-width="2.6"/>
      <g transform="translate(100 150)">${part("M0 0C-8 -10 -26 -12 -26 0C-26 12 -8 10 0 0C8 10 26 12 26 0C26 -12 8 -10 0 0Z", { fill: "#e0304e", line: "#5a0a1a", glow: .6, hiA: .5, rimA: .4, lw: 2.4 })}<circle r="5" fill="#b81a36" stroke="#5a0a1a" stroke-width="2"/></g>
      ${part("M48 60C40 44 46 30 58 30C68 30 72 42 66 52Z", { fill: "#5b566a", line, glow: .3, lw: 2.6 })}
      ${part("M152 60C160 44 154 30 142 30C132 30 128 42 134 52Z", { fill: "#5b566a", line, glow: .3, lw: 2.6 })}
      ${part(head, {
      fill: fur, line, glow: .5, dark: .5, fx: .3, fy: .2,
      pattern: `<path d="M100 30C114 30 116 70 114 100C112 120 106 130 100 130C94 130 88 120 86 100C84 70 86 30 100 30Z" fill="#fbf8ff"/>
          <path d="M84 40C70 60 62 84 58 104C56 116 50 122 44 118C40 96 52 62 74 38Z" fill="#2a2433"/><path d="M116 40C130 60 138 84 142 104C144 116 150 122 156 118C160 96 148 62 126 38Z" fill="#2a2433"/>
          <ellipse cx="100" cy="122" rx="30" ry="18" fill="#fbf8ff"/>`,
      cel: "M30 110C70 140 130 140 170 104L170 200L30 200Z", celA: .16,
    })}
      <g>${[70, 130].map(x => `<ellipse cx="${x}" cy="96" rx="12" ry="13.5" fill="#fff" stroke="${line}" stroke-width="2.6"/><ellipse cx="${x + 1}" cy="98" rx="8" ry="10" fill="url(#bgE)"/><ellipse cx="${x - 2}" cy="93" rx="3.4" ry="4" fill="#fff"/><circle cx="${x + 4}" cy="103" r="1.6" fill="#fff"/>`).join("")}
        <path d="M58 82Q70 74 82 82" stroke="${line}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M118 80Q130 72 142 80" stroke="${line}" stroke-width="3.4" fill="none" stroke-linecap="round" transform="rotate(-8 130 80)"/></g>
      ${part("M90 116C90 108 110 108 110 116C110 124 104 128 100 128C96 128 90 124 90 116Z", { fill: "#2a2030", line: "#0a0610", glow: .5, hiA: .6, rimA: .3, lw: 2.2 })}
      <path d="M86 136Q100 146 116 132" stroke="${line}" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M110 136l4 -6" stroke="${line}" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="62" cy="120" rx="9" ry="5" fill="#ff8fb0" opacity=".45" filter="url(#soft)"/><ellipse cx="138" cy="120" rx="9" ry="5" fill="#ff8fb0" opacity=".45" filter="url(#soft)"/>
      <g transform="translate(100 46)">${part("M-50 4C-40 -14 40 -14 50 4C40 0 -40 0 -50 4Z", { fill: "#2f8a5c", line: "#0f3a24", glow: .5, lw: 2.6 })}${part("M-46 4C-30 14 30 14 46 4C30 8 -30 8 -46 4Z", { fill: "#7be0a8", line: "#0f3a24", glow: .4, lw: 2.4 })}</g>
    </svg>`;
  }

  /* ---------- a painted backdrop for pet cards ---------- */
  function meadow(w = 320, h = 220, seed = 3) {
    const r = rng(seed);
    return `<svg viewBox="0 0 320 220" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>
      <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset=".65" stop-color="#d7f0ff"/><stop offset="1" stop-color="#fff6e0"/></linearGradient>
      <linearGradient id="hill1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b6ea8a"/><stop offset="1" stop-color="#7cc45a"/></linearGradient>
      <linearGradient id="hill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ee07a"/><stop offset="1" stop-color="#4f9e3c"/></linearGradient>
      <radialGradient id="sunG"><stop offset="0" stop-color="#fffbe0"/><stop offset=".4" stop-color="#fff3b0" stop-opacity=".9"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient>
      <filter id="cl"><feGaussianBlur stdDeviation="1.2"/></filter></defs>
      <rect width="320" height="220" fill="url(#skyG)"/>
      <circle cx="58" cy="44" r="60" fill="url(#sunG)"/>
      ${[[200, 40, 1], [70, 86, .7], [270, 96, .6]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#cl)"><ellipse cx="0" cy="0" rx="40" ry="14" fill="#fff"/><ellipse cx="-14" cy="-8" rx="18" ry="14" fill="#fff"/><ellipse cx="12" cy="-12" rx="20" ry="16" fill="#fff"/><ellipse cx="0" cy="6" rx="38" ry="6" fill="#dbe8ff"/></g>`).join("")}
      <path d="M0 140C60 110 120 118 170 132C220 118 280 108 320 124V220H0Z" fill="#cde9b8" opacity=".9"/>
      <path d="M0 150C70 128 140 140 200 150C250 140 290 136 320 142V220H0Z" fill="url(#hill1)"/>
      <path d="M0 176C80 158 220 160 320 172V220H0Z" fill="url(#hill2)"/>
      <path d="M0 150C70 128 140 140 200 150C250 140 290 136 320 142" stroke="#e8ffd0" stroke-width="3" fill="none" opacity=".7"/>
      ${Array.from({ length: 40 }, () => { const x = r() * 320, y = 178 + r() * 40; return `<path d="M${f(x)} ${f(y)}q-2 -6 0 -10M${f(x + 3)} ${f(y)}q2 -5 4 -8" stroke="#3f8a30" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".6"/>`; }).join("")}
      ${Array.from({ length: 16 }, () => { const x = r() * 320, y = 160 + r() * 56, c = ["#ff8fc7", "#fff", "#ffd84d", "#c7b3ff"][Math.floor(r() * 4)]; return `<g transform="translate(${f(x)} ${f(y)})"><circle r="3" fill="${c}" stroke="#4a3a5a" stroke-width=".8"/><circle r="1.2" fill="#ffcf3a"/></g>`; }).join("")}
    </svg>`;
  }

  return { guinea, itemLettuce, itemPudding, itemCoin, badger, meadow, FUR };
})();
