/* Wheek World style lab, round 3: twelve genuinely different character designs.
 * Each concept is its own drawing (own proportions, face, eyes, line, material), not a filter on one shape.
 * Every concept takes a coat { a: main fur, b: second fur } so we can see how it handles different guineas.
 */
"use strict";
const WD = (() => {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  const hex = a => "#" + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
  const lum = h => { const [r, g, b] = rgb(h); return (r * .3 + g * .59 + b * .11) / 255; };
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const f = n => (+n).toFixed(1);
  let n = 0;
  const svg = (body, defs = "", bg = "") => `<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" width="200" height="160">${defs ? `<defs>${defs}</defs>` : ""}${bg}${body}</svg>`;
  const blur = (id, s) => `<filter id="${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${s}"/></filter>`;
  const WHITE = "#fffaf3", PINK = "#ff9fb4";
  const sparkle = (x, y, r, c = "#ffffff") => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;

  /* 1. NATURALIST: realistic proportions, long body, small side eye, Roman nose, brushed fur, no outline */
  function naturalist(c) {
    const id = "n" + (++n), r = rng(3);
    const B = "M22 104C20 82 34 62 58 55C88 46 142 44 170 58C192 70 198 98 190 120C182 138 158 144 120 144L70 142C44 140 24 124 22 104Z";
    let fur = "";
    for (let i = 0; i < 180; i++) { const x = 24 + r() * 170, y = 46 + r() * 98, l = 5 + r() * 6, a = (8 + r() * 22) * Math.PI / 180; fur += `<path d="M${f(x)} ${f(y)}l${f(Math.cos(a) * l)} ${f(Math.sin(a) * l)}" stroke="${r() < .55 ? "#2a1408" : "#fff6e0"}" stroke-opacity="${f(.06 + r() * .1)}"/>`; }
    return svg(`
      <ellipse cx="108" cy="146" rx="86" ry="7" fill="#2a1a10" opacity=".25" filter="url(#${id}s)"/>
      <path d="M68 60C66 46 84 40 92 48C98 56 92 66 82 66C76 66 70 64 68 60Z" fill="${mix(c.a, "#c47a6a", .35)}"/>
      <g clip-path="url(#${id}c)">
        <path d="${B}" fill="url(#${id}g)"/>
        <path d="M116 40C130 70 126 112 140 150L210 150L210 40Z" fill="${c.b}" opacity=".95"/>
        <path d="M40 60C34 74 26 88 22 100C26 110 34 112 38 106C42 92 46 78 52 64Z" fill="${WHITE}" opacity=".9" filter="url(#${id}t)"/>
        <path d="${B}" fill="url(#${id}v)"/>
        <g stroke-width="1.3" stroke-linecap="round">${fur}</g>
      </g>
      <path d="${B}" fill="none" stroke="${mix(c.a, "#2a1408", .55)}" stroke-width="1" opacity=".5"/>
      <path d="M72 58C74 50 84 48 88 54" stroke="#ffc4c8" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <circle cx="47" cy="81" r="6" fill="#140a08"/><circle cx="45" cy="79" r="1.9" fill="#fff"/><path d="M42 85q5 3 10 -1" stroke="#fff" stroke-width=".8" fill="none" opacity=".6"/>
      <path d="M22 96q5 -3 7 2q-2 3 -7 2z" fill="#b8606e"/><path d="M25 106q3 3 9 2" stroke="#4a2418" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <g stroke="#3a2418" stroke-width=".6" opacity=".55" fill="none"><path d="M30 100q-14 -4 -26 -2M30 103q-14 2 -24 8M30 101q-16 -10 -24 -12"/></g>
      <path d="M36 142c0 -4 10 -4 10 0z M150 144c0 -4 10 -4 10 0z" fill="#e8b0a0"/>`,
      `<clipPath id="${id}c"><path d="${B}"/></clipPath>${blur(id + "s", 3)}${blur(id + "t", 2)}
       <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(c.a, "#ffffff", .12)}"/><stop offset="1" stop-color="${mix(c.a, "#3a1a10", .25)}"/></linearGradient>
       <linearGradient id="${id}v" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1008" stop-opacity=".45"/></linearGradient>`);
  }

  /* 2. VIRTUAL-PET HERO: stands on two legs, big head, sclera eyes, brows, toothy grin, waving */
  function hero(c) {
    const id = "h" + (++n), L = lum(c.a) < .3 ? "#140a14" : mix(c.a, "#2b1018", .75);
    const shade = (d) => `<path d="${d}" fill="url(#${id}g)"/>`;
    const head = "M100 14C134 14 152 36 150 60C148 84 128 98 100 98C72 98 52 84 50 60C48 36 66 14 100 14Z";
    const body = "M70 134C66 110 78 94 100 94C122 94 134 110 130 134C128 146 72 146 70 134Z";
    const eye = (x, flip) => `<ellipse cx="${x}" cy="54" rx="13" ry="15.5" fill="#fff" stroke="${L}" stroke-width="2.6"/><ellipse cx="${x + 2 * flip}" cy="57" rx="8.5" ry="10.5" fill="url(#${id}i)"/><ellipse cx="${x + 2 * flip}" cy="58" rx="4.2" ry="5.6" fill="#1a0a10"/><ellipse cx="${x - 1 + 2 * flip}" cy="52" rx="3.4" ry="3" fill="#fff"/><circle cx="${x + 5 + 2 * flip}" cy="62" r="1.5" fill="#fff"/>`;
    return svg(`
      <ellipse cx="100" cy="152" rx="44" ry="6" fill="#2b1640" opacity=".2" filter="url(#${id}s)"/>
      <path d="M78 138C76 128 92 126 94 136L94 148C94 152 72 153 72 148C72 144 76 142 78 138Z" fill="${c.a}" stroke="${L}" stroke-width="2.6"/>
      <path d="M122 138C124 128 108 126 106 136L106 148C106 152 128 153 128 148C128 144 124 142 122 138Z" fill="${c.a}" stroke="${L}" stroke-width="2.6"/>
      <ellipse cx="84" cy="149" rx="13" ry="5" fill="${PINK}" stroke="${L}" stroke-width="2.4"/><ellipse cx="116" cy="149" rx="13" ry="5" fill="${PINK}" stroke="${L}" stroke-width="2.4"/>
      <path d="${body}" fill="${c.a}" stroke="${L}" stroke-width="2.8"/><ellipse cx="100" cy="122" rx="17" ry="16" fill="${c.b}"/>${shade(body)}
      <path d="M72 104C60 112 56 126 64 130C70 132 76 122 80 112Z" fill="${c.a}" stroke="${L}" stroke-width="2.6"/>
      <path d="M126 102C138 94 144 80 138 74C132 70 126 82 120 96Z" fill="${c.a}" stroke="${L}" stroke-width="2.6"/><circle cx="139" cy="72" r="6.5" fill="${PINK}" stroke="${L}" stroke-width="2.4"/>
      <path d="M58 38C44 30 34 42 38 54C42 62 54 58 62 48Z" fill="${mix(c.a, PINK, .25)}" stroke="${L}" stroke-width="2.6"/><path d="M142 38C156 30 166 42 162 54C158 62 146 58 138 48Z" fill="${mix(c.a, PINK, .25)}" stroke="${L}" stroke-width="2.6"/>
      <path d="${head}" fill="${c.a}"/>
      <g clip-path="url(#${id}h)"><path d="M100 10C110 30 116 52 122 74C118 100 82 100 78 74C84 52 90 30 100 10Z" fill="${c.b}"/>${shade(head)}</g>
      <path d="${head}" fill="none" stroke="${L}" stroke-width="2.8"/>
      <path d="M90 18C84 4 98 0 100 12C104 2 118 6 110 18" fill="${c.a}" stroke="${L}" stroke-width="2.6" stroke-linejoin="round"/>
      ${eye(82, 1)}${eye(118, -1)}
      <path d="M68 36q12 -9 25 -2" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M107 33q13 -6 25 3" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="66" cy="74" rx="8" ry="5" fill="#ff7fa6" opacity=".5"/><ellipse cx="134" cy="74" rx="8" ry="5" fill="#ff7fa6" opacity=".5"/>
      <path d="M95 68q5 -4 10 0q-2 4 -5 5q-3 -1 -5 -5z" fill="#e8708a" stroke="${L}" stroke-width="1.8"/>
      <path d="M84 78Q100 96 116 78Q100 84 84 78Z" fill="#7a1f36" stroke="${L}" stroke-width="2.4" stroke-linejoin="round"/><path d="M95 80h10v6h-10z" fill="#fff" stroke="${L}" stroke-width="1.4"/><path d="M100 80v6" stroke="${L}" stroke-width="1.2"/><path d="M93 89q7 -4 14 0q-7 4 -14 0z" fill="#ff7fa0"/>`,
      `<clipPath id="${id}h"><path d="${head}"/></clipPath>${blur(id + "s", 2.5)}
       <radialGradient id="${id}g" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3b1f6e" stop-opacity=".4"/></radialGradient>
       <radialGradient id="${id}i" cx=".5" cy=".8" r=".8"><stop offset="0" stop-color="#ffb347"/><stop offset=".6" stop-color="#9a5a1a"/><stop offset="1" stop-color="#3a1a08"/></radialGradient>`);
  }

  /* 3. MOCHI: a soft bean, no outline, dot eyes set wide, tiny ω mouth, pastel */
  function mochi(c) {
    const id = "m" + (++n), a = mix(c.a, "#ffffff", .3), b = mix(c.b, "#ffffff", .3);
    const B = "M30 122C26 88 56 62 100 62C146 62 176 88 172 122C170 142 150 148 100 148C50 148 32 142 30 122Z";
    const eyeC = lum(a) < .4 ? "#fff" : "#2a1a22";
    return svg(`
      <ellipse cx="100" cy="150" rx="66" ry="6" fill="#6a4a8a" opacity=".18" filter="url(#${id}s)"/>
      <ellipse cx="72" cy="68" rx="9" ry="7" fill="${b}"/><ellipse cx="128" cy="68" rx="9" ry="7" fill="${b}"/>
      <path d="${B}" fill="${a}"/>
      <g clip-path="url(#${id}c)"><ellipse cx="150" cy="86" rx="40" ry="34" fill="${b}" filter="url(#${id}t)"/><path d="${B}" fill="url(#${id}g)"/></g>
      <circle cx="74" cy="104" r="3.8" fill="${eyeC}"/><circle cx="126" cy="104" r="3.8" fill="${eyeC}"/>
      <path d="M94 112q3 4 6 0q3 4 6 0" stroke="${eyeC}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <ellipse cx="64" cy="114" rx="9" ry="5" fill="#ff8fb0" opacity=".55" filter="url(#${id}b)"/><ellipse cx="136" cy="114" rx="9" ry="5" fill="#ff8fb0" opacity=".55" filter="url(#${id}b)"/>
      <path d="M100 62c-2 -10 6 -16 14 -12c-6 2 -10 6 -14 12z" fill="#8fd16a"/>`,
      `<clipPath id="${id}c"><path d="${B}"/></clipPath>${blur(id + "s", 3)}${blur(id + "t", 6)}${blur(id + "b", 2)}
       <radialGradient id="${id}g" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#8a6aa8" stop-opacity=".22"/></radialGradient>`);
  }

  /* 4. MID-CENTURY GEOMETRIC: built from circles and triangles, flat colour, limited palette, print grain */
  function geometric(c) {
    const id = "g" + (++n), ink = "#1d1a2b", teal = "#2f8f8a";
    return svg(`
      <rect x="10" y="10" width="180" height="140" rx="10" fill="#f3e9d6"/>
      <circle cx="160" cy="40" r="16" fill="#e8a23a" opacity=".85"/>
      <rect x="10" y="130" width="180" height="20" fill="${teal}" opacity=".9"/>
      <path d="M40 132A68 68 0 0 1 176 132Z" fill="${c.a}"/>
      <path d="M108 132A68 68 0 0 1 176 132Z" fill="${c.b}"/>
      <circle cx="62" cy="104" r="32" fill="${c.a}"/>
      <path d="M62 72A32 32 0 0 0 30 104L62 104Z" fill="${c.b}"/>
      <path d="M68 74L92 66L84 90Z" fill="${mix(c.a, ink, .3)}"/>
      <circle cx="54" cy="98" r="6" fill="${ink}"/><path d="M47 96A7 7 0 0 1 61 96" fill="${c.a}"/><circle cx="56" cy="99" r="1.6" fill="#fff"/>
      <path d="M26 104L34 100L34 110Z" fill="#e07a8a"/>
      <path d="M34 116h14" stroke="${ink}" stroke-width="2"/>
      <rect x="54" y="132" width="12" height="8" rx="2" fill="${ink}"/><rect x="146" y="132" width="12" height="8" rx="2" fill="${ink}"/>
      <g fill="${ink}" opacity=".7">${[0, 1, 2, 3, 4].map(i => `<circle cx="${120 + i * 10}" cy="${100 - (i % 2) * 6}" r="1.8"/>`).join("")}</g>
      <rect x="10" y="10" width="180" height="140" rx="10" filter="url(#${id}n)" opacity=".25"/>`,
      `<filter id="${id}n"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="5"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .15  0 0 0 0 .1  0 0 0 -1.8 1.1"/><feComposite in2="SourceGraphic" operator="in"/></filter>`);
  }

  /* 5. PLUSH TOY: felt texture, stitched seams, button eyes, embroidered nose, fabric tag */
  function plush(c) {
    const id = "p" + (++n), seam = mix(c.a, "#2a1420", .45), dark = lum(c.a) < .3;
    const B = "M34 124C30 88 56 64 100 64C144 64 170 88 166 124C164 144 140 148 100 148C60 148 36 144 34 124Z";
    const button = (x) => `<circle cx="${x}" cy="102" r="8.5" fill="#2a1a22"/><circle cx="${x}" cy="102" r="6.5" fill="none" stroke="#4a3a44" stroke-width="1.5"/>${[[-2, -2], [2, -2], [-2, 2], [2, 2]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${102 + dy}" r=".9" fill="#0a0408"/>`).join("")}<path d="M${x - 2} ${100}l4 4M${x + 2} ${100}l-4 4" stroke="${dark ? "#ddd" : "#fff"}" stroke-width=".9" opacity=".8"/><circle cx="${x - 3.5}" cy="${98.5}" r="1.4" fill="#fff" opacity=".7"/>`;
    return svg(`
      <ellipse cx="100" cy="150" rx="66" ry="6" fill="#2b1640" opacity=".2" filter="url(#${id}s)"/>
      <path d="M56 76C40 66 28 78 32 90C36 98 48 94 58 86Z" fill="${mix(c.b, PINK, .2)}"/><path d="M144 76C160 66 172 78 168 90C164 98 152 94 142 86Z" fill="${mix(c.b, PINK, .2)}"/>
      <path d="${B}" fill="${c.a}"/>
      <g clip-path="url(#${id}c)">
        <path d="M108 66C140 64 166 90 162 122C142 126 116 110 108 66Z" fill="${c.b}"/>
        <path d="M108 66C140 64 166 90 162 122C142 126 116 110 108 66Z" fill="none" stroke="${mix(c.b, "#2a1420", .4)}" stroke-width="1.4" stroke-dasharray="4 3" transform="translate(-3 3) scale(.98)" transform-origin="135 94"/>
        <rect x="0" y="0" width="200" height="160" filter="url(#${id}f)" opacity=".5"/>
        <path d="${B}" fill="url(#${id}g)"/>
      </g>
      <path d="${B}" fill="none" stroke="${seam}" stroke-width="1.6" stroke-dasharray="4 3" transform="scale(.93)" transform-origin="100 108"/>
      <path d="M100 66V146" stroke="${seam}" stroke-width="1.4" stroke-dasharray="4 3" opacity=".6"/>
      ${button(78)}${button(122)}
      <path d="M93 114L107 114L100 122Z" fill="#e8708a"/><path d="M94 115l6 6M97 114l4 6M100 114l3 5M103 114l2 4" stroke="#c04a68" stroke-width=".8"/>
      <path d="M100 122v5M92 127q8 6 16 0" stroke="${dark ? "#f0d0d8" : "#6a2a3a"}" stroke-width="1.6" fill="none" stroke-dasharray="2.5 1.8" stroke-linecap="round"/>
      <path d="M160 120l14 4l-3 12l-14 -4z" fill="#fff" stroke="#c9bfe0" stroke-width="1"/><text x="164" y="132" font-size="7" font-family="Nunito, sans-serif" font-weight="900" fill="#e0406a" transform="rotate(16 166 129)">W</text>`,
      `<clipPath id="${id}c"><path d="${B}"/></clipPath>${blur(id + "s", 3)}
       <filter id="${id}f"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .2  0 0 0 0 .25  0 0 0 -2 1.3"/></filter>
       <radialGradient id="${id}g" cx=".35" cy=".25" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3b1f4e" stop-opacity=".35"/></radialGradient>`);
  }

  /* 6. INK DOODLE: wobbly double ink line, crosshatching, watercolour wash printed slightly off the line */
  function ink(c) {
    const id = "k" + (++n);
    const B = "M30 108C28 84 46 64 74 58C104 52 146 52 168 66C186 78 188 106 180 122C172 138 150 142 120 142L70 140C46 138 32 126 30 108Z";
    let hatch = ""; for (let i = 0; i < 24; i++) hatch += `<path d="M${50 + i * 6} 146l14 -22"/>`;
    return svg(`
      <rect x="6" y="6" width="188" height="148" rx="8" fill="#fbf6ea"/>
      <g transform="translate(5 4)" opacity=".85" filter="url(#${id}w)"><path d="${B}" fill="${c.a}" opacity=".75"/><path d="M118 52C132 80 128 112 140 142L182 140C190 110 184 76 166 64Z" fill="${c.b}" opacity=".8"/></g>
      <g fill="none" stroke="#1a1418" stroke-linecap="round" stroke-linejoin="round" filter="url(#${id}r)">
        <path d="${B}" stroke-width="2.2"/><path d="${B}" stroke-width="1" transform="translate(1.5 -1)" opacity=".6"/>
        <path d="M64 62C62 50 76 44 84 52C88 58 82 66 74 66"  stroke-width="2"/>
        <g clip-path="url(#${id}c)" stroke-width="1" opacity=".7">${hatch}</g>
        <path d="M110 70q20 -6 40 2M120 84q18 -4 34 4" stroke-width="1" opacity=".5"/>
        <path d="M30 104q-14 -4 -24 -2M30 108q-14 2 -22 8" stroke-width=".9"/>
        <path d="M34 116q6 4 12 0" stroke-width="1.6"/>
      </g>
      <circle cx="54" cy="88" r="4.5" fill="#1a1418"/><circle cx="52.5" cy="86.5" r="1.3" fill="#fff"/>
      <path d="M29 100q4 -3 6 1q-2 3 -6 2z" fill="#e0607a"/>
      <text x="120" y="30" font-family="Bagel Fat One, sans-serif" font-size="14" fill="#1a1418" opacity=".75" transform="rotate(-6 120 30)">wheek!</text>`,
      `<clipPath id="${id}c"><path d="${B}"/></clipPath>
       <filter id="${id}r"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="2"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter>
       <filter id="${id}w"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="3" seed="9"/><feDisplacementMap in="SourceGraphic" scale="9"/><feGaussianBlur stdDeviation=".8"/></filter>`);
  }

  /* 7. SPARKLE ANIME: tiny body, enormous starry eyes, forelock swoop, bow, pastel and sparkles */
  function anime(c) {
    const id = "a" + (++n), a = mix(c.a, "#ffffff", .18), b = mix(c.b, "#ffffff", .18), L = mix(c.a, "#6a2a6a", .6);
    const H = "M100 26C142 26 166 54 164 88C162 122 136 140 100 140C64 140 38 122 36 88C34 54 58 26 100 26Z";
    const eye = (x) => `<ellipse cx="${x}" cy="90" rx="17" ry="21" fill="url(#${id}i)" stroke="${L}" stroke-width="2"/><ellipse cx="${x}" cy="94" rx="9" ry="11" fill="#2a0e3a" opacity=".7"/>
      <ellipse cx="${x - 6}" cy="80" rx="7" ry="8.5" fill="#fff"/>${sparkle(x + 7, 99, 4.5)}<circle cx="${x - 3}" cy="102" r="2" fill="#fff"/><circle cx="${x + 9}" cy="84" r="1.5" fill="#fff"/>
      <path d="M${x - 19} 80Q${x} 60 ${x + 19} 78" fill="none" stroke="#2a0e3a" stroke-width="4" stroke-linecap="round"/><path d="M${x + 16} 74l7 -4M${x + 18} 79l7 -1" stroke="#2a0e3a" stroke-width="2.4" stroke-linecap="round"/>`;
    return svg(`
      ${sparkle(26, 34, 7, "#ffd6f0")}${sparkle(178, 30, 5, "#d6e8ff")}${sparkle(182, 120, 6, "#fff3b0")}${sparkle(18, 118, 4, "#e0d0ff")}
      <ellipse cx="100" cy="150" rx="48" ry="5" fill="#8a5aa8" opacity=".2"/>
      <path d="M64 136C62 150 84 152 86 144M136 136C138 150 116 152 114 144" fill="${a}" stroke="${L}" stroke-width="2"/>
      <path d="M46 52C30 46 22 60 28 72C32 78 42 74 48 64Z" fill="${mix(a, PINK, .3)}" stroke="${L}" stroke-width="2"/><path d="M154 52C170 46 178 60 172 72C168 78 158 74 152 64Z" fill="${mix(a, PINK, .3)}" stroke="${L}" stroke-width="2"/>
      <path d="${H}" fill="${a}"/><g clip-path="url(#${id}c)"><path d="M100 20C116 40 140 40 170 60L170 20Z" fill="${b}"/><path d="${H}" fill="url(#${id}g)"/></g><path d="${H}" fill="none" stroke="${L}" stroke-width="2"/>
      <path d="M78 30C86 18 106 16 112 30C104 26 98 36 104 46C92 40 80 42 78 30Z" fill="${a}" stroke="${L}" stroke-width="2" stroke-linejoin="round"/>
      <g transform="translate(140 34) rotate(18)"><path d="M0 0C-14 -12 -18 8 0 0C18 8 14 -12 0 0Z" fill="#ff6fae" stroke="#a02a6a" stroke-width="1.8"/><circle r="3.5" fill="#ff9fcc" stroke="#a02a6a" stroke-width="1.5"/></g>
      ${eye(74)}${eye(126)}
      <g stroke="#ff6f9f" stroke-width="1.6" stroke-linecap="round" opacity=".8"><path d="M50 116l4 -6M56 117l4 -6M62 118l4 -6M138 118l4 -6M144 117l4 -6M150 116l4 -6"/></g>
      <path d="M97 114q3 -3 6 0q-1 3 -3 3q-2 0 -3 -3z" fill="#ff7fa0"/><path d="M93 121q3.5 4 7 0q3.5 4 7 0" stroke="${L}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
      `<clipPath id="${id}c"><path d="${H}"/></clipPath>
       <radialGradient id="${id}g" cx=".35" cy=".2" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#c06ad0" stop-opacity=".25"/></radialGradient>
       <linearGradient id="${id}i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1a6a"/><stop offset=".55" stop-color="#8a4ad0"/><stop offset="1" stop-color="#ffb0e8"/></linearGradient>`);
  }

  /* 8. LOW-POLY: faceted gem-like triangles shaded by facing, one triangle eye */
  function lowpoly(c) {
    const id = "l" + (++n), r = rng(11);
    const O = [[26, 104], [30, 84], [42, 68], [62, 56], [88, 50], [116, 48], [142, 50], [164, 58], [180, 74], [188, 96], [186, 118], [172, 134], [146, 142], [112, 144], [78, 142], [50, 136], [34, 122]];
    const C = [108, 98], I = O.map(([x, y]) => [C[0] + (x - C[0]) * .55, C[1] + (y - C[1]) * .55]);
    const tris = []; const N = O.length;
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; tris.push([O[i], O[j], I[i]], [O[j], I[j], I[i]], [I[i], I[j], C]); }
    const shadeT = t => { const cx = (t[0][0] + t[1][0] + t[2][0]) / 3, cy = (t[0][1] + t[1][1] + t[2][1]) / 3; const dx = cx - C[0], dy = cy - C[1], L = Math.hypot(dx, dy) || 1; const k = (-dx / L * .5 - dy / L * .85) * Math.min(1, L / 60); const col = cx > 118 && cy < 130 ? c.b : c.a; const v = k + (r() - .5) * .25; return v > 0 ? mix(col, "#ffffff", v * .45) : mix(col, "#2a1a40", -v * .5); };
    return svg(`
      <path d="M40 148L180 148L170 154L50 154Z" fill="#2b1640" opacity=".2"/>
      <path d="M62 56L74 36L90 50Z" fill="${mix(c.a, "#2a1a40", .25)}"/><path d="M74 36L90 50L84 54Z" fill="${mix(c.a, PINK, .4)}"/>
      ${tris.map(t => `<path d="M${t.map(p => f(p[0]) + " " + f(p[1])).join("L")}Z" fill="${shadeT(t)}" stroke="${shadeT(t)}" stroke-width=".6" stroke-linejoin="round"/>`).join("")}
      <path d="M48 80L58 76L56 88Z" fill="#140a1a"/><path d="M50 79L53 78L52 81Z" fill="#fff"/>
      <path d="M24 100L30 96L30 104Z" fill="#e0607a"/>
      <path d="M44 142L56 136L60 146Z M150 144L162 138L166 146Z" fill="#e8a8a0"/>`);
  }

  /* 9. PAPERCUT: layered cut paper with drop shadows, scissor-rough edges */
  function papercut(c) {
    const id = "c" + (++n);
    const sh = `filter="url(#${id}d)"`;
    return svg(`
      <circle cx="100" cy="86" r="70" fill="#d8ecff" ${sh}/>
      <path d="M20 140C60 128 140 128 180 140L180 156L20 156Z" fill="#9ad27a" ${sh}/>
      <g filter="url(#${id}r)">
        <path d="M62 62C58 46 76 40 86 50C90 58 82 66 72 66Z" fill="${mix(c.a, "#2a1a20", .2)}" ${sh}/>
        <path d="M34 110C30 82 54 62 86 58C120 54 156 56 172 76C184 92 182 120 170 132C156 144 120 144 88 142C58 140 36 132 34 110Z" fill="${c.a}" ${sh}/>
        <path d="M112 56C130 76 128 110 142 142C158 140 170 136 174 126C184 104 180 82 166 70C150 58 132 56 112 56Z" fill="${c.b}" ${sh}/>
        <path d="M44 74C38 86 32 98 34 110C40 118 48 116 52 108C54 96 54 84 58 72Z" fill="${WHITE}" ${sh}/>
        <ellipse cx="60" cy="110" rx="8" ry="6" fill="#ffaac0" ${sh}/>
        <circle cx="60" cy="88" r="7" fill="#1e1420" ${sh}/><circle cx="58" cy="86" r="2.2" fill="#fff"/>
        <path d="M30 100q6 -4 9 2q-3 4 -9 2z" fill="#e0607a" ${sh}/>
        <path d="M48 140c0 -6 14 -6 14 0zM146 140c0 -6 14 -6 14 0z" fill="#ffc7b0" ${sh}/>
      </g>`,
      `<filter id="${id}d" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="1.2" dy="2.4" stdDeviation="1.4" flood-color="#2b1640" flood-opacity=".35"/></filter>
       <filter id="${id}r"><feTurbulence type="fractalNoise" baseFrequency=".25" numOctaves="1" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.8"/></filter>`);
  }

  /* 10. CLAYMATION: lumpy plasticine with thumbprint texture and glossy bead eyes */
  function clay(c) {
    const id = "y" + (++n);
    const B = "M32 118C26 88 50 60 92 58C134 56 168 74 172 106C176 134 150 148 104 148C62 148 36 142 32 118Z";
    return svg(`
      <ellipse cx="102" cy="150" rx="70" ry="7" fill="#2b1640" opacity=".28" filter="url(#${id}s)"/>
      <g filter="url(#${id}k)">
        <path d="M58 66C46 52 30 60 34 74C38 82 50 80 60 74Z" fill="${mix(c.a, PINK, .25)}"/>
        <path d="M128 60C140 46 158 52 156 66C154 74 142 74 132 70Z" fill="${mix(c.a, PINK, .25)}"/>
        <path d="${B}" fill="${c.a}"/>
        <path d="M114 58C134 60 162 72 170 98C170 116 156 126 140 120C128 104 120 80 114 58Z" fill="${c.b}"/>
        <ellipse cx="78" cy="118" rx="20" ry="13" fill="${mix(c.a, "#ffffff", .55)}"/>
      </g>
      <path d="${B}" fill="url(#${id}g)"/>
      ${[62, 98].map(x => `<circle cx="${x}" cy="96" r="7.5" fill="#120a10"/><ellipse cx="${x - 2.5}" cy="93" rx="3" ry="2.2" fill="#fff" opacity=".95"/><circle cx="${x + 3}" cy="99.5" r="1" fill="#fff" opacity=".6"/>`).join("")}
      <ellipse cx="80" cy="112" rx="5" ry="3.6" fill="#d8607a"/><ellipse cx="79" cy="111" rx="1.6" ry="1" fill="#fff" opacity=".7"/>
      <path d="M72 122q8 5 16 0" stroke="#5a2a30" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/><path d="M72 121.4q8 5 16 0" stroke="#fff" stroke-width=".8" fill="none" opacity=".35" transform="translate(0 1.6)"/>
      <path d="M50 146c-2 -8 14 -8 14 0zM140 146c-2 -8 14 -8 14 0z" fill="#ffc0a8" filter="url(#${id}k)"/>`,
      `${blur(id + "s", 3)}
       <filter id="${id}k" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="8" result="t"/>
         <feDiffuseLighting in="t" surfaceScale="1.6" lighting-color="#ffffff" result="l"><feDistantLight azimuth="225" elevation="58"/></feDiffuseLighting>
         <feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.05" k2="0" k3="0" k4="0" result="m"/><feComposite in="m" in2="SourceAlpha" operator="in"/>
         <feDisplacementMap in2="t" scale="3"/></filter>
       <radialGradient id="${id}g" cx=".3" cy=".22" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a1030" stop-opacity=".35"/></radialGradient>`);
  }

  /* 11. RUBBER-HOSE: 1930s cartoon. Pie-cut eyes, noodle limbs, white gloves, big shoes, sepia print */
  function hose(c) {
    const id = "r" + (++n), K = "#141010";
    return svg(`
      <rect x="6" y="6" width="188" height="148" rx="8" fill="#f2e3c2"/>
      <ellipse cx="100" cy="148" rx="50" ry="5" fill="${K}" opacity=".25"/>
      <path d="M90 118C86 132 76 138 70 144M110 118C114 132 124 138 132 142" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M52 146C52 136 74 134 80 142C82 148 54 152 52 146Z" fill="${K}"/><path d="M122 144C122 134 146 134 150 142C152 148 122 150 122 144Z" fill="${K}"/><ellipse cx="62" cy="140" rx="5" ry="2" fill="#fff" opacity=".6"/><ellipse cx="134" cy="138" rx="5" ry="2" fill="#fff" opacity=".6"/>
      <path d="M74 96C60 104 52 92 46 80" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M126 96C138 104 146 112 150 124" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M38 72C36 64 46 60 50 66C54 62 58 70 54 74C52 82 40 82 38 72Z" fill="#fff" stroke="${K}" stroke-width="2.6"/><path d="M42 74l3 -4M46 76l2 -4" stroke="${K}" stroke-width="1.4"/>
      <path d="M146 124C144 132 154 136 158 130C162 126 156 118 150 120Z" fill="#fff" stroke="${K}" stroke-width="2.6"/>
      <path d="M68 120C64 96 78 84 100 84C122 84 136 96 132 120C130 132 70 132 68 120Z" fill="${c.a}" stroke="${K}" stroke-width="3"/>
      <ellipse cx="100" cy="112" rx="16" ry="12" fill="${c.b}" stroke="${K}" stroke-width="2"/>
      <path d="M100 18C130 18 146 36 146 58C146 80 126 92 100 92C74 92 54 80 54 58C54 36 70 18 100 18Z" fill="${c.a}" stroke="${K}" stroke-width="3"/>
      <path d="M58 32C46 24 38 36 44 44M142 32C154 24 162 36 156 44" fill="${c.a}" stroke="${K}" stroke-width="3"/>
      <path d="M80 72C80 60 120 60 120 72C120 86 80 86 80 72Z" fill="${c.b}" stroke="${K}" stroke-width="2"/>
      ${[86, 112].map(x => `<ellipse cx="${x}" cy="48" rx="7" ry="11" fill="#fff" stroke="${K}" stroke-width="2.4"/><path d="M${x} 46a4.5 7 0 1 0 0.1 0Z" fill="${K}"/><path d="M${x + 3} 42l4 4l-4 1z" fill="#fff"/>`).join("")}
      <ellipse cx="100" cy="66" rx="7" ry="5" fill="${K}"/><ellipse cx="98" cy="64" rx="2" ry="1.2" fill="#fff"/>
      <path d="M80 72Q100 92 120 72" fill="#5a1010" stroke="${K}" stroke-width="2.4"/><path d="M92 82q8 4 16 0q-8 -2 -16 0z" fill="#e06070"/>
      <rect x="6" y="6" width="188" height="148" rx="8" filter="url(#${id}g)" opacity=".3"/>`,
      `<filter id="${id}g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="1"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .2  0 0 0 0 .1  0 0 0 -1.6 1.05"/><feComposite in2="SourceGraphic" operator="in"/></filter>`);
  }

  /* 12. DIE-CUT STICKER: tilted, thick white border, heavy black line, flat colour, cheeky wink + tongue */
  function sticker(c) {
    const id = "t" + (++n), K = "#120c18";
    const B = "M30 112C26 82 50 56 92 54C136 52 172 72 174 104C176 132 150 146 104 146C62 146 34 138 30 112Z";
    return svg(`<g transform="rotate(-8 100 100)">
      <path d="${B}" fill="#fff" stroke="#fff" stroke-width="22" stroke-linejoin="round" filter="url(#${id}d)"/>
      <path d="M52 62C38 48 24 58 28 72M132 56C144 40 162 48 160 62" fill="#fff" stroke="#fff" stroke-width="22" stroke-linejoin="round"/>
      <path d="M52 64C40 50 26 60 30 72C34 80 46 78 56 72Z" fill="${mix(c.a, PINK, .25)}" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M130 58C142 44 160 50 158 64C156 72 144 72 134 68Z" fill="${mix(c.a, PINK, .25)}" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="${B}" fill="${c.a}"/>
      <g clip-path="url(#${id}c)"><path d="M120 50C130 80 150 100 180 104L180 40Z" fill="${c.b}"/><path d="M20 120C70 150 150 150 180 112L180 160L20 160Z" fill="#000" opacity=".16"/></g>
      <path d="${B}" fill="none" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="74" cy="94" r="9" fill="${K}"/><circle cx="71" cy="91" r="3" fill="#fff"/>
      <path d="M108 94q10 -8 20 0" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M86 112q4 -3 8 0q-2 3 -4 3q-2 0 -4 -3z" fill="#ff5f8a" stroke="${K}" stroke-width="2.4"/>
      <path d="M78 120Q92 134 108 118" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>
      <path d="M96 126C96 138 110 138 108 124" fill="#ff5f8a" stroke="${K}" stroke-width="3.4" stroke-linejoin="round"/>
      <path d="M150 34l6 -10l4 10l10 2l-8 6l2 10l-8 -6l-8 6l2 -10l-8 -6Z" fill="#ffd84d" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
      </g>`,
      `<clipPath id="${id}c"><path d="${B}"/></clipPath><filter id="${id}d" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#2b1640" flood-opacity=".35"/></filter>`);
  }

  const LIST = [
    ["naturalist", "Naturalist", "Real guinea proportions, small side eye, brushed fur, no outline. Like a wildlife picture book.", naturalist],
    ["hero", "Virtual-pet hero", "Stands on two legs with a big head, whites in the eyes, eyebrows and a toothy grin. The classic pet-site mascot.", hero],
    ["mochi", "Mochi", "A soft bean with dot eyes set wide and no outline. Calm, tiny and collectible.", mochi],
    ["geometric", "Mid-century", "Built from circles and triangles, flat colour, three-colour palette, print grain.", geometric],
    ["plush", "Plush toy", "Felt texture, stitched seams, button eyes, an embroidered nose, a fabric tag.", plush],
    ["ink", "Ink doodle", "Wobbly hand-inked line, crosshatching, colour washed on slightly off the line.", ink],
    ["anime", "Sparkle", "Huge starry eyes, blush lines, a forelock and a bow. Pastel magical-girl energy.", anime],
    ["lowpoly", "Low-poly", "Faceted like a gem. Each triangle is shaded by which way it faces.", lowpoly],
    ["papercut", "Papercut", "Layered cut paper with soft drop shadows and scissor-rough edges.", papercut],
    ["clay", "Claymation", "Lumpy plasticine with a thumbprint texture and glossy bead eyes.", clay],
    ["hose", "Rubber-hose", "1930s cartoon: pie-cut eyes, noodle limbs, white gloves, big shoes.", hose],
    ["sticker", "Die-cut sticker", "Tilted, thick white border, heavy black line, flat colour, cheeky wink.", sticker],
  ];
  return { LIST };
})();
