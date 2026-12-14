/* Wheek World style lab, round 2: poses x rendering styles.
 * A pose ("geometry") gives shapes in its own coordinates: silhouette, ears, paws, feet, pattern shapes and face anchors.
 * A style ("treatment") decides how those shapes are painted: line, shading, eyes, texture.
 * So any pose can be drawn in any style, and every row of the comparison uses the same genes.
 */
"use strict";
const WS = (() => {
  const FUR = { ginger: "#f2a65a", cream: "#fff1d6", choc: "#8a5a3c", black: "#3d2c2c", white: "#fffaf3", golden: "#ffcc55", lilac: "#c4b6d6", red: "#c8693a", buff: "#e8c08a", slate: "#7b8796" };
  const EYE = { dark: ["#3a2214", "#8a5a34"], ruby: ["#6a0f22", "#ff4d6d"], blue: ["#12306e", "#4da3ff"] };
  const INK = "#2b1640", SHADOW = "#3b1f6e", LIGHT = "#fff7dc", SKY = "#bfe6ff", WHITE = "#fffaf3", SKIN = "#ffc7ad";
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  const hex = a => "#" + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
  const lum = h => { const [r, g, b] = rgb(h); return (r * .3 + g * .59 + b * .11) / 255; };
  const lineOf = c => lum(c) < .3 ? "#1a0d22" : mix(mix(c, INK, .72), "#40183a", .15);
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const f = n => (+n).toFixed(1);
  function smooth(P, t = 1) {
    const n = P.length; let d = `M${f(P[0][0])} ${f(P[0][1])}`;
    for (let i = 0; i < n; i++) { const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n]; d += `C${f(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f(p2[0])} ${f(p2[1])}`; }
    return d + "Z";
  }
  function spline(P, k) {
    const n = P.length, out = [];
    for (let i = 0; i < n; i++) { const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n]; for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(d => .5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3))); } }
    return out;
  }
  function furry(P, strength, amp, sweep, seed, step = 3) {
    const r = rng(seed), n = P.length, out = []; let next = 0;
    for (let i = 0; i < n; i++) {
      const [x, y] = P[i], a = P[(i - 1 + n) % n], c = P[(i + 1) % n];
      let tx = c[0] - a[0], ty = c[1] - a[1]; const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L;
      const nx = ty, ny = -tx, k = strength(x, y);
      if (k > 0 && i >= next) {
        const len = amp * k * (.6 + r() * .7);
        out.push([x + nx * len + tx * sweep * len, y + ny * len + ty * sweep * len]);
        if (step > 2) { out.push([c[0] + nx * len * .8 + tx * sweep * len * 1.2, c[1] + ny * len * .8 + ty * sweep * len * 1.2]); i++; }
        next = i + step + Math.floor(r() * 2);
      } else out.push([x - nx * amp * k * .12, y - ny * amp * k * .12]);
    }
    return out;
  }
  const sparkle = (x, y, r, c = "#fff") => { x = +x; y = +y; r = +r; return `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`; };

  /* ---------- coat colours from genes ---------- */
  function coat(gn) {
    let base = FUR[gn.c], patch = FUR[gn.c2], fx = "";
    if (gn.h === "skinny") { base = "#ffc4bb"; patch = "#f2a196"; }
    const m = gn.m;
    if (m === "golden") { base = "#ffc93c"; patch = "#ffe48a"; }
    if (m === "galaxy") { base = "#3a2a96"; patch = "#7b5cff"; }
    if (m === "slime") { base = "#7be04a"; patch = "#c4ff9a"; }
    if (m === "ghost") { base = "#f1efff"; patch = "#ffffff"; }
    const light = !m && (gn.p === "himi" || gn.p === "dutch") ? WHITE : base;
    const line = m === "galaxy" ? "#140a3a" : m === "ghost" ? "#8f80c8" : lineOf(lum(light) > lum(base) ? base : light);
    const ear = gn.p === "himi" ? patch : mix(base, "#ff9fb0", m ? .05 : .18);
    return { base, patch, line, ear, m, p: m || gn.h === "skinny" ? "solid" : gn.p, h: gn.h, e: gn.e };
  }

  /* ---------- poses ---------- */
  /* side profile, facing left */
  function profile(gn, c, seed) {
    const r = rng(seed);
    const SIL = [[30, 118], [23, 101], [28, 80], [44, 62], [70, 51], [102, 49], [140, 48], [180, 50], [212, 66], [231, 96], [232, 128], [216, 152], [182, 160], [100, 161], [64, 157], [45, 147], [36, 133]];
    const back = (x, y) => (x > 96 && y < 120) || x > 212;
    const str = { smooth: (x, y) => (x > 225 && y > 100 && y < 150 ? .4 : 0) + (x < 60 && y > 135 ? .4 : 0), teddy: () => .55, aby: (x, y) => back(x, y) ? 1 : 0, lion: (x, y) => x < 110 && y < 150 && x > 34 ? 1 : back(x, y) ? .2 : 0, peru: (x, y) => back(x, y) ? .8 : 0, skinny: () => 0 }[c.h];
    const amp = { smooth: 6, teddy: 5, aby: 9, lion: 10, peru: 12, skinny: 0 }[c.h];
    const sil = smooth(furry(spline(SIL, 7), str, amp, c.h === "teddy" ? .2 : .35, seed, c.h === "teddy" ? 2 : 3), 1.05);
    let pat = "", flat = null;
    const blaze = `<path d="M46 60C40 72 30 88 24 104C28 118 38 120 42 112C46 96 52 80 60 63Z" fill="${WHITE}"/><ellipse cx="34" cy="116" rx="12" ry="9" fill="${WHITE}"/>`;
    if (c.p === "patches") pat = blaze + `<path d="M118 46C138 70 138 110 148 166L200 166C186 120 196 82 214 64C184 44 150 42 118 46Z" fill="${c.patch}"/>`;
    if (c.p === "dutch") { flat = WHITE; pat = `<path d="M10 40L106 40C110 80 104 118 90 146C70 154 30 156 10 150Z" fill="${c.base}"/>${blaze}<path d="M150 40C162 90 156 130 166 170L250 170L250 40Z" fill="${c.base}"/>`; }
    if (c.p === "himi") { flat = WHITE; pat = `<ellipse cx="30" cy="106" rx="16" ry="14" fill="${c.patch}" opacity=".9" filter="url(#SOFT)"/>`; }
    if (c.p === "roan") pat = Array.from({ length: 90 }, () => `<path d="M${f(50 + r() * 180)} ${f(55 + r() * 100)}l${f(2 + r() * 3)} ${f(-4 - r() * 4)}" stroke="${WHITE}" stroke-width="1.6" opacity=".7" stroke-linecap="round"/>`).join("");
    if (c.p === "brindle") pat = Array.from({ length: 12 }, (_, i) => `<path d="M${90 + i * 12} 46q${f(10 - r() * 20)} 60 ${f(-6 + r() * 12)} 120" stroke="${c.patch}" stroke-width="${f(4 + r() * 5)}" fill="none" opacity=".7" stroke-linecap="round"/>`).join("");
    if (c.m === "galaxy") pat = Array.from({ length: 36 }, () => sparkle(f(40 + r() * 190), f(55 + r() * 100), f(1 + r() * 2.4), r() < .3 ? "#ffd1f6" : "#fff")).join("");
    if (c.m === "slime") pat = `<circle cx="140" cy="86" r="9" fill="#eaffd4" opacity=".7"/><circle cx="196" cy="128" r="6" fill="#eaffd4" opacity=".6"/><circle cx="170" cy="76" r="3.5" fill="#fff"/>`;
    const feetC = c.p === "himi" ? c.patch : SKIN;
    return {
      vb: [0, 26, 250, 148], ground: [130, 162, 104],
      behind: [{ d: "M66 58C60 44 72 36 82 44C86 48 82 56 74 58Z", fill: c.ear, small: 1 }, { d: "M70 156C70 150 80 150 82 156C82 160 70 160 70 156Z", fill: mix(feetC, SHADOW, .25), small: 1 }, { d: "M206 158C206 152 218 152 220 158C220 162 206 162 206 158Z", fill: mix(feetC, SHADOW, .25), small: 1 }],
      body: { d: sil, fill: c.base, flat, pattern: pat, fold: `M86 70C98 96 98 128 84 152`, furBox: [96, 60, 120, 80], spec: [[96, 58, 26, 6, -4], [170, 56, 24, 6, 8]] },
      front: [
        { d: "M84 60C88 46 108 42 117 52C123 60 119 73 108 75C99 77 91 71 84 60Z", fill: c.ear, inner: "M92 58C98 50 110 50 112 58C110 66 100 66 92 58Z" },
        { d: "M44 159C44 152 60 152 62 159C62 164 44 164 44 159Z", fill: feetC, small: 1, toes: [[49, 160], [53, 161], [57, 160]] },
        { d: "M186 160C186 153 202 153 204 160C204 165 186 165 186 160Z", fill: feetC, small: 1, toes: [[191, 161], [195, 162], [199, 161]] },
      ],
      face: { eyes: [[64, 86, 10, 12]], nose: [26, 101], profile: 1, mouth: [33, 116], muzzle: [36, 108, 14, 11], blush: [[60, 110, 9, 5]], whisk: [[32, 108, -1]] },
      mut: c.m, glow: [130, 104, 110, 70],
    };
  }
  /* sitting up on its haunches, three-quarter view, paws at chest (the "pet portrait" pose) */
  function upright(gn, c, seed) {
    const r = rng(seed);
    const SIL = [[64, 101], [53, 92], [55, 76], [68, 54], [98, 40], [130, 44], [148, 66], [151, 92], [157, 120], [167, 158], [165, 190], [147, 205], [59, 205], [43, 190], [45, 158], [57, 130], [66, 114]];
    const back = (x, y) => x > 140;
    const str = { smooth: (x, y) => (x < 50 && y > 150 ? .45 : 0) + (x > 160 && y > 160 ? .4 : 0), teddy: () => .55, aby: (x, y) => back(x, y) || y < 60 ? 1 : 0, lion: (x, y) => y < 125 && x > 52 ? 1 : 0, peru: (x, y) => back(x, y) || y > 180 ? .8 : 0, skinny: () => 0 }[c.h];
    const amp = { smooth: 6, teddy: 5, aby: 9, lion: 11, peru: 12, skinny: 0 }[c.h];
    const sil = smooth(furry(spline(SIL, 7), str, amp, c.h === "teddy" ? .2 : .3, seed, c.h === "teddy" ? 2 : 3), 1.05);
    let pat = "", flat = null;
    const tummy = `<ellipse cx="96" cy="176" rx="38" ry="32" fill="${mix(c.p === "himi" || c.p === "dutch" ? WHITE : c.base, WHITE, .5)}" opacity=".85" filter="url(#SOFT)"/>`;
    const blaze = `<path d="M76 44C70 60 60 78 53 92C57 104 67 104 70 96C74 80 80 62 88 47Z" fill="${WHITE}"/><ellipse cx="62" cy="100" rx="13" ry="9" fill="${WHITE}"/>`;
    if (c.p === "patches") pat = tummy + blaze + `<path d="M124 40C150 64 160 110 170 160L190 160L190 40Z" fill="${c.patch}"/>`;
    else if (c.p === "dutch") { flat = WHITE; pat = `<path d="M20 20L180 20L180 104C150 116 110 118 80 116C60 116 40 112 20 104Z" fill="${c.base}"/>${blaze}<path d="M138 146C160 156 172 184 166 214L200 214L200 130Z" fill="${c.base}"/>`; }
    else if (c.p === "himi") { flat = WHITE; pat = `<ellipse cx="58" cy="96" rx="15" ry="12" fill="${c.patch}" opacity=".9" filter="url(#SOFT)"/>`; }
    else pat = tummy;
    if (c.p === "roan") pat += Array.from({ length: 80 }, () => `<path d="M${f(50 + r() * 120)} ${f(45 + r() * 150)}l${f(2 + r() * 3)} ${f(-4 - r() * 4)}" stroke="${WHITE}" stroke-width="1.6" opacity=".7" stroke-linecap="round"/>`).join("");
    if (c.p === "brindle") pat += Array.from({ length: 9 }, (_, i) => `<path d="M${70 + i * 12} 40q${f(10 - r() * 20)} 80 ${f(-6 + r() * 12)} 170" stroke="${c.patch}" stroke-width="${f(4 + r() * 5)}" fill="none" opacity=".6" stroke-linecap="round"/>`).join("");
    if (c.m === "galaxy") pat = Array.from({ length: 34 }, () => sparkle(f(50 + r() * 120), f(45 + r() * 160), f(1 + r() * 2.4), r() < .3 ? "#ffd1f6" : "#fff")).join("");
    if (c.m === "slime") pat = `<circle cx="130" cy="140" r="9" fill="#eaffd4" opacity=".7"/><circle cx="110" cy="70" r="5" fill="#eaffd4" opacity=".6"/><circle cx="140" cy="100" r="3.5" fill="#fff"/>`;
    const pawC = c.p === "himi" ? c.patch : SKIN;
    const armC = c.p === "dutch" ? WHITE : c.base;
    return {
      vb: [14, 22, 180, 194], ground: [104, 206, 70],
      behind: [{ d: "M80 46C72 32 54 34 52 46C52 54 62 56 72 52Z", fill: c.ear, small: 1 }],
      body: { d: sil, fill: c.base, flat, pattern: pat, celY: 196, fold: `M140 150C152 168 150 190 136 202`, furBox: [110, 110, 50, 80], spec: [[100, 46, 20, 6, -14], [150, 130, 6, 16, 8]] },
      front: [
        { d: "M122 46C132 36 150 40 154 54C158 66 148 78 138 74C130 70 124 60 122 46Z", fill: c.ear, inner: "M128 48C136 44 146 48 148 58C142 62 134 58 128 48Z" },
        { d: "M66 128C60 136 62 148 72 149C80 150 84 142 80 132C76 126 70 124 66 128Z", fill: mix(armC, SHADOW, .1), small: 1, inner: "M66 146C67 142 75 142 77 146C76 149 68 149 66 146Z" },
        { d: "M90 126C82 134 84 150 96 152C106 153 110 142 104 131C100 124 94 122 90 126Z", fill: armC, small: 1, inner: "M89 148C90 143 100 143 102 148C101 151 91 151 89 148Z" },
        { d: "M46 205C46 197 66 196 68 204C69 210 47 211 46 205Z", fill: pawC, small: 1, toes: [[52, 206], [57, 207], [62, 206]] },
        { d: "M84 207C84 199 104 198 106 206C107 212 85 213 84 207Z", fill: pawC, small: 1, toes: [[90, 208], [95, 209], [100, 208]] },
      ],
      face: { eyes: [[88, 76, 11, 13.5], [66, 75, 6, 11]], nose: [53, 92], mouth: [60, 101], muzzle: [62, 97, 15, 11], blush: [[100, 96, 10, 6], [52, 100, 6, 4]], whisk: [[56, 96, -1], [70, 98, 1]] },
      mut: c.m, glow: [104, 124, 80, 96],
    };
  }
  /* front chibi loaf (round 1), for reference: reuses the round-1 renderer */

  /* ---------- styles ---------- */
  let uid = 0;
  const STY = {
    painted: { lw: 2.4, line: c => c.line, eyes: "gloss", fur: 1, light: .55, dark: .5, cel: .16, hi: .42, rim: .5, uline: 1 },
    cel: { lw: 4.6, line: () => INK, eyes: "toon", hard: 1, hi: .0, rim: 0, uline: 0 },
    water: { lw: 1.4, line: c => mix(c.line, "#7a5a40", .3), eyes: "soft", wash: 1 },
    vinyl: { lw: 0, eyes: "bead", vinyl: 1 },
  };
  function shapeSVG(P, s, c, id, isBody) {
    const d = P.d, base = P.flat || P.fill, line = P.line || (s.line ? s.line(c) : "none");
    const cp = `${id}c`;
    let o = `<clipPath id="${cp}"><path d="${d}"/></clipPath>`;
    if (s.uline && !P.small) o += `<path d="${d}" fill="${line}" transform="translate(1.4 2.2)"/>`;
    if (s.vinyl) o += `<path d="${d}" fill="${mix(base, SHADOW, .35)}" transform="translate(0 2)" opacity=".5"/>`;
    o += `<path d="${d}" fill="${base}" ${s.wash ? `opacity=".93"` : ""}/>`;
    let inside = P.pattern || "";
    if (P.inner) inside += `<path d="${P.inner}" fill="#ff8fa8" opacity="${s.hard ? 1 : .6}"/>`;
    if (s.hard) {
      inside += `<path d="${d}" fill="${SHADOW}" opacity=".26" mask="url(#${id}sh)"/>`;
      o = `<mask id="${id}sh"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(-${P.small ? 3 : 9} -${P.small ? 3 : 10})"/></mask>` + o;
      if (!P.small) inside += `<path d="${d}" fill="#fff" opacity=".35" mask="url(#${id}hl)"/>`, o = `<mask id="${id}hl"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(5 6)"/></mask>` + o;
    } else if (s.wash) {
      inside += `<path d="${d}" fill="none" stroke="${mix(base, "#5a3060", .45)}" stroke-width="10" opacity=".35" filter="url(#${id}b)"/><path d="${d}" fill="url(#${id}g)"/>`;
      o = `<filter id="${id}b"><feGaussianBlur stdDeviation="3"/></filter><radialGradient id="${id}g" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#6a4a7a" stop-opacity=".25"/></radialGradient>` + o;
      inside += `<rect x="-20" y="-20" width="300" height="300" filter="url(#PAPER)" opacity=".22"/>`;
    } else if (s.vinyl) {
      o = `<radialGradient id="${id}g" cx=".32" cy=".2" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="${SHADOW}" stop-opacity=".05"/><stop offset="1" stop-color="${SHADOW}" stop-opacity=".55"/></radialGradient><filter id="${id}b"><feGaussianBlur stdDeviation="2.5"/></filter>` + o;
      inside += `<path d="${d}" fill="url(#${id}g)"/><path d="${d}" fill="none" stroke="#ff9f8a" stroke-width="6" opacity=".25" filter="url(#${id}b)" transform="translate(0 -1)"/>`;
      if (P.spec) inside += P.spec.map(([x, y, rx, ry, a]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${x} ${y})" fill="#fff" opacity=".7" filter="url(#${id}b)"/><ellipse cx="${x - 2}" cy="${y - 1}" rx="${rx * .45}" ry="${ry * .5}" transform="rotate(${a} ${x} ${y})" fill="#fff" opacity=".9"/>`).join("");
    } else { /* painted */
      o = `<radialGradient id="${id}g" cx=".25" cy=".12" r="1.05"><stop offset="0" stop-color="${LIGHT}" stop-opacity="${s.light}"/><stop offset=".42" stop-color="${LIGHT}" stop-opacity="0"/><stop offset=".7" stop-color="${SHADOW}" stop-opacity="0"/><stop offset="1" stop-color="${SHADOW}" stop-opacity="${s.dark}"/></radialGradient>
        <mask id="${id}hi"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(6 6)"/></mask><mask id="${id}rm"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(-4.5 1.5)"/></mask>` + o;
      if (isBody) inside += `<path d="M0 ${P.celY || 150}C80 170 170 178 260 130L260 260L0 260Z" fill="${SHADOW}" opacity="${s.cel}"/>`;
      inside += `<path d="${d}" fill="url(#${id}g)"/>`;
      if (isBody && s.fur && c.h !== "skinny") { const r = rng(9), [bx, by, bw, bh] = P.furBox; let st = ""; for (let i = 0; i < 24; i++) { const x = bx + r() * bw, y = by + r() * bh, l = 7 + r() * 9; st += `<path d="M${f(x)} ${f(y)}q${f(l * .5)} ${f(-3 - r() * 3)} ${f(l)} ${f(-1 + r() * 2)}"/>`; } inside += `<g fill="none" stroke="${mix(c.base, SHADOW, .45)}" stroke-width="1.6" stroke-linecap="round" opacity=".32">${st}</g>`; }
    }
    o += `<g clip-path="url(#${cp})">${inside}</g>`;
    if (!s.hard && !s.wash && !s.vinyl) o += `<path d="${d}" fill="${LIGHT}" opacity="${s.hi}" mask="url(#${id}hi)"/><path d="${d}" fill="${SKY}" opacity="${s.rim}" mask="url(#${id}rm)"/>`;
    if (isBody && P.fold && !s.vinyl) o += `<path d="${P.fold}" fill="none" stroke="${line}" stroke-width="${Math.max(1.6, (s.lw || 2) * .6)}" stroke-linecap="round" opacity=".55"/>`;
    if (isBody && P.fold && s.vinyl) o += `<path d="${P.fold}" fill="none" stroke="${SHADOW}" stroke-width="6" opacity=".12" stroke-linecap="round"/>`;
    if (P.toes) o += P.toes.map(([x, y]) => `<path d="M${x} ${y}v-3.5" stroke="${mix(P.fill, SHADOW, .45)}" stroke-width="1.4" stroke-linecap="round"/>`).join("");
    if (s.lw) o += `<path d="${d}" fill="none" stroke="${line}" stroke-width="${P.small ? s.lw * .75 : s.lw}" stroke-linejoin="round" ${s.wash ? `filter="url(#ROUGH)"` : ""}/>`;
    return o;
  }
  function eyeSVG(x, y, rx, ry, kind, c, id, line) {
    const [irisD, irisL] = EYE[c.e] || EYE.dark;
    if (kind === "toon") return `<ellipse cx="${x}" cy="${y}" rx="${rx * .8}" ry="${ry * .95}" fill="${irisD === "#3a2214" ? "#1a0d22" : irisD}"/><ellipse cx="${x - rx * .25}" cy="${y - ry * .35}" rx="${rx * .3}" ry="${ry * .3}" fill="#fff"/>`;
    if (kind === "soft") return `<ellipse cx="${x}" cy="${y}" rx="${rx * .75}" ry="${ry * .85}" fill="${mix(irisD, "#2a1a2a", .3)}" opacity=".92"/><circle cx="${x - rx * .25}" cy="${y - ry * .3}" r="${rx * .22}" fill="#fff" opacity=".9"/>`;
    if (kind === "bead") return `<radialGradient id="${id}eb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${irisL}"/><stop offset=".5" stop-color="${irisD}"/><stop offset="1" stop-color="#0a0410"/></radialGradient><ellipse cx="${x}" cy="${y}" rx="${rx * .8}" ry="${ry * .85}" fill="url(#${id}eb)"/><ellipse cx="${x - rx * .28}" cy="${y - ry * .35}" rx="${rx * .32}" ry="${ry * .22}" fill="#fff"/><circle cx="${x + rx * .3}" cy="${y + ry * .35}" r="${rx * .1}" fill="#fff" opacity=".8"/>`;
    return `<radialGradient id="${id}e" cx=".5" cy=".85" r=".75"><stop offset="0" stop-color="${irisL}"/><stop offset=".55" stop-color="${irisD}"/><stop offset="1" stop-color="#140818"/></radialGradient>
      <ellipse cx="${x}" cy="${y + 1.2}" rx="${rx + 2}" ry="${ry + 2}" fill="${line}" opacity=".92"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id}e)"/>
      <ellipse cx="${x}" cy="${y + ry * .12}" rx="${rx * .45}" ry="${ry * .5}" fill="#120616" opacity=".8"/>
      <ellipse cx="${x - rx * .3}" cy="${y - ry * .38}" rx="${rx * .38}" ry="${ry * .3}" fill="#fff" transform="rotate(-25 ${x - rx * .3} ${y - ry * .38})"/><circle cx="${x + rx * .36}" cy="${y + ry * .42}" r="${rx * .16}" fill="#fff" opacity=".9"/>
      <path d="M${x - rx - 1.5} ${y - ry * .55}Q${x} ${y - ry - 6} ${x + rx + 1.5} ${y - ry * .5}" fill="none" stroke="${line}" stroke-width="2.6" stroke-linecap="round"/>`;
  }
  function faceSVG(F, s, c, id) {
    const line = s.line ? s.line(c) : mix(c.base, "#2a1030", .6);
    const lw = s.lw ? Math.max(1.6, s.lw * .7) : 2;
    const muzzleC = c.m === "galaxy" ? "#6a55d8" : mix(c.p === "patches" || c.p === "dutch" || c.p === "himi" ? WHITE : c.base, "#ffffff", .5);
    let o = `<ellipse cx="${F.muzzle[0]}" cy="${F.muzzle[1]}" rx="${F.muzzle[2]}" ry="${F.muzzle[3]}" fill="${muzzleC}" opacity="${s.hard ? .0 : .6}" filter="url(#SOFT)"/>`;
    o += F.blush.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#ff7fa6" opacity="${s.hard ? .55 : .4}" ${s.hard ? "" : 'filter="url(#SOFT)"'}/>`).join("");
    o += F.eyes.map(([x, y, rx, ry], i) => eyeSVG(x, y, rx, ry, s.eyes, c, id + "y" + i, line)).join("");
    const [nx, ny] = F.nose;
    o += F.profile ? `<path d="M${nx - 3} ${ny - 4}Q${nx + 5} ${ny - 6} ${nx + 6} ${ny + 1}Q${nx + 2} ${ny + 5} ${nx - 3} ${ny + 3}Z" fill="#e8708a" stroke="${line}" stroke-width="${lw * .8}" stroke-linejoin="round"/>`
      : `<path d="M${nx - 5} ${ny - 1}Q${nx} ${ny - 5} ${nx + 6} ${ny - 1}Q${nx + 4} ${ny + 4} ${nx} ${ny + 5}Q${nx - 4} ${ny + 4} ${nx - 5} ${ny - 1}Z" fill="#e8708a" stroke="${line}" stroke-width="${lw * .8}" stroke-linejoin="round"/>`;
    const [mx, my] = F.mouth;
    o += F.profile ? `<path d="M${mx - 2} ${my - 6}q3 4 0 7q4 4 9 1" fill="none" stroke="${line}" stroke-width="${lw * .8}" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<path d="M${mx} ${my - 4}v3M${mx - 6} ${my}q3 4 6 0q3 4 6 0" fill="none" stroke="${line}" stroke-width="${lw * .8}" stroke-linecap="round" stroke-linejoin="round"/>`;
    o += F.whisk.map(([x, y, dir]) => `<g stroke="${line}" stroke-width="1.1" opacity=".45" fill="none" stroke-linecap="round"><path d="M${x} ${y}q${dir * 14} -4 ${dir * 26} -2M${x} ${y + 3}q${dir * 14} 1 ${dir * 24} 6"/></g>`).join("");
    return o;
  }
  function render(pose, gn, style, o = {}) {
    uid++; const id = "w" + uid, seed = o.seed || 7;
    const c = coat(gn), G = (pose === "upright" ? upright : profile)(gn, c, seed), s = STY[style];
    const [vx, vy, vw, vh] = G.vb, size = o.size || 200;
    const glow = c.m === "ghost" ? "#c7b3ff" : c.m === "golden" ? "#ffe680" : c.m === "galaxy" ? "#7b5cff" : null;
    let out = `<svg viewBox="${vx} ${vy} ${vw} ${vh}" width="${size}" height="${Math.round(size * vh / vw)}" xmlns="http://www.w3.org/2000/svg" ${c.m === "ghost" ? 'opacity=".92"' : ""}>
      <defs><filter id="SOFT" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
      <filter id="${id}gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
      <filter id="PAPER"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .2  0 0 0 -1.4 1"/></filter>
      <filter id="ROUGH"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter></defs>
      <ellipse cx="${G.ground[0]}" cy="${G.ground[1]}" rx="${G.ground[2]}" ry="${style === "cel" ? 6 : 9}" fill="${INK}" opacity="${style === "cel" ? .3 : .2}" ${style === "cel" ? "" : 'filter="url(#SOFT)"'}/>
      ${glow ? `<ellipse cx="${G.glow[0]}" cy="${G.glow[1]}" rx="${G.glow[2]}" ry="${G.glow[3]}" fill="${glow}" opacity=".4" filter="url(#${id}gl)"/>` : ""}
      <g ${style === "water" ? 'filter="url(#ROUGH)"' : ""}>`;
    G.behind.forEach((P, i) => out += shapeSVG(Object.assign({ line: s.line ? s.line(c) : null }, P), s, c, id + "b" + i));
    out += shapeSVG(Object.assign({ line: s.line ? s.line(c) : null }, G.body), s, c, id + "B", 1);
    G.front.forEach((P, i) => out += shapeSVG(Object.assign({ line: s.line ? s.line(c) : null }, P), s, c, id + "f" + i));
    out += faceSVG(G.face, s, c, id) + `</g>`;
    if (c.m === "golden" && style !== "cel") out += [[G.vb[0] + 20, G.vb[1] + 30, 6], [G.vb[0] + G.vb[2] - 20, G.vb[1] + 24, 5], [G.vb[0] + G.vb[2] - 14, G.vb[1] + G.vb[3] - 40, 6]].map(([x, y, r]) => sparkle(x, y, r, "#fff3a0")).join("");
    return out + `</svg>`;
  }
  return { render, coat };
})();
