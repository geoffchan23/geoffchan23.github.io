/* Wheek World outing: Sunny Park.
   A sunny park scene: sky, rolling hill, pond with ducks, swings, slide, flower bed, ice cream cart,
   balloon stand and a picnic blanket. Your guinea walks around and does each thing.
   Free: swings, slide, fetch (tap the bouncing ball for a tiny bonus), butterflies, ducks, roll down the hill, sniff flowers.
   Paid (exactly what it says, nothing random): ice cream (3 flavours), balloon float, picnic lunch, Flower Crown.
   Daily find: a shiny acorn under the big tree. */
(function () {
  "use strict";
  const C = "o-park";
  const INK = "#2b1640";
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[(Math.random() * a.length) | 0];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const S = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const NS = `vector-effect="non-scaling-stroke"`;

  /* ---------- art ---------- */
  const ART = {
    backdrop: `<svg class="pk-bd" data-art="bd.park" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 45 Q12 39 26 43 T52 41 T78 40 T100 42 V100 H0Z" fill="#b6eb8c" stroke="${INK}" stroke-width="3" ${NS}/>
      <path d="M-4 50 Q3 34 15 28.5 Q22 26 28 30 Q38 38 50 50 Z" fill="#8fdc5e" stroke="${INK}" stroke-width="3.5" ${NS}/>
      <path d="M10 33 Q16 29.5 22 31" fill="none" stroke="#c8f5a6" stroke-width="5" stroke-linecap="round" ${NS}/>
      <path d="M0 50 Q28 45 55 48.5 T100 47 V100 H0Z" fill="#7fd35a" stroke="${INK}" stroke-width="3.5" ${NS}/>
      <path d="M0 74 Q30 70 60 76 T100 74 V100 H0Z" fill="#74c94f"/>
      <path d="M47 100 C49 92 60 86 58 78 C56 70 47 66 50 58 L58 58 C57 64 66 70 68 78 C70 88 62 94 64 100Z" fill="#f4dfae" stroke="${INK}" stroke-width="3" ${NS}/>
      <path d="M52 92 l2 -1 M60 84 l2 0 M55 72 l2 1 M61 66 l1 1" stroke="#d9bd82" stroke-width="4" stroke-linecap="round" ${NS}/>
      <ellipse cx="20" cy="67" rx="19" ry="6.8" fill="#4fb8ea" stroke="${INK}" stroke-width="3.5" ${NS}/>
      <ellipse cx="20" cy="66" rx="15.5" ry="4.6" fill="#7ad3f7"/>
      <path d="M10 65.5 q3 -1 6 0 M24 68 q3 -1 6 0 M14 70 q2 -.8 4 0" fill="none" stroke="#e6f8ff" stroke-width="2.5" stroke-linecap="round" ${NS}/>
      <ellipse cx="33" cy="69.5" rx="2.6" ry="1" fill="#57b33a" stroke="${INK}" stroke-width="2" ${NS}/>
      <ellipse cx="6" cy="64.5" rx="2.2" ry=".9" fill="#57b33a" stroke="${INK}" stroke-width="2" ${NS}/>
      ${[[8, 56], [30, 54], [70, 62], [92, 60], [40, 80], [88, 70], [6, 80], [74, 96], [26, 95], [96, 86]].map(([x, y]) => `<path d="M${x - 1.2} ${y} l.6 -1.6 l.6 1.6 l.6 -2 l.6 2" fill="none" stroke="#3f9a2a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" ${NS}/>`).join("")}
    </svg>`,
    tree: (c1, c2) => artSwap("park.tree", `<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M26 78 L27 46 Q22 40 18 38 M30 50 Q36 42 40 40 M27 78 L33 78 L32 46" fill="#9a6235" ${S}/>
      <path d="M24 78 h12" ${S}/><g fill="${c1}" ${S}><circle cx="18" cy="32" r="14"/><circle cx="42" cy="30" r="14"/><circle cx="30" cy="18" r="16"/><circle cx="30" cy="36" r="13"/></g>
      <g fill="${c2}"><circle cx="24" cy="14" r="5"/><circle cx="14" cy="28" r="4"/><circle cx="40" cy="24" r="4"/></g>
      <g fill="#ff5f7a" stroke="${INK}" stroke-width="1.5"><circle cx="20" cy="36" r="2.4"/><circle cx="38" cy="38" r="2.4"/><circle cx="33" cy="22" r="2.4"/></g></svg>`),
    sun: artSwap("park.sun", `<svg viewBox="0 0 100 100" aria-hidden="true"><g class="pk-rays" stroke="#ffb703" stroke-width="7" stroke-linecap="round">${Array.from({ length: 10 }, (_, i) => `<path d="M50 6 V18" transform="rotate(${i * 36} 50 50)"/>`).join("")}</g>
      <circle cx="50" cy="50" r="26" fill="#ffd84d" stroke="${INK}" stroke-width="4"/><circle cx="41" cy="47" r="3" fill="${INK}"/><circle cx="59" cy="47" r="3" fill="${INK}"/>
      <path d="M42 57 q8 7 16 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="36" cy="56" rx="4" ry="2.5" fill="#ff8fc7"/><ellipse cx="64" cy="56" rx="4" ry="2.5" fill="#ff8fc7"/></svg>`),
    cloud: artSwap("park.cloud", `<svg viewBox="0 0 100 50" aria-hidden="true"><path d="M14 44 Q2 44 4 34 Q6 24 18 26 Q20 10 38 12 Q48 2 62 10 Q80 6 82 22 Q98 22 96 34 Q94 44 82 44Z" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/></svg>`),
    bird: artSwap("park.bird", `<svg viewBox="0 0 40 20" aria-hidden="true"><path class="pk-wing" d="M2 6 Q11 -2 20 10 Q29 -2 38 6" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`),
    butterfly: c => artSwap("park.butterfly", `<svg viewBox="0 0 40 32" aria-hidden="true"><g class="pk-bw"><path d="M20 16 Q8 0 3 8 Q0 16 20 18 Q4 22 8 28 Q14 32 20 18Z" fill="${c}" ${S} stroke-width="2.5"/><path d="M20 16 Q32 0 37 8 Q40 16 20 18 Q36 22 32 28 Q26 32 20 18Z" fill="${c}" ${S} stroke-width="2.5"/></g><path d="M20 10 V24" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M20 10 q-3 -5 -5 -6 M20 10 q3 -5 5 -6" fill="none" stroke="${INK}" stroke-width="1.5"/></svg>`),
    duck: artSwap("park.duck", `<svg viewBox="0 0 60 44" aria-hidden="true"><path d="M8 26 Q6 40 30 40 Q52 40 52 28 Q52 20 40 22 Q42 10 34 6 Q24 2 22 14 Q22 20 26 24 Q14 18 8 26Z" fill="#fff" ${S}/>
      <path d="M22 13 Q14 12 12 16 Q16 19 23 17Z" fill="#ff9f43" ${S} stroke-width="2.5"/><circle cx="28" cy="11" r="2.4" fill="${INK}"/><path d="M32 30 q8 -6 14 0" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/></svg>`),
    swings: artSwap("park.swings", `<svg viewBox="0 0 100 80" aria-hidden="true"><g ${S} stroke-width="3.5"><path d="M6 80 L16 4 L26 80" fill="none" stroke="#ff5f7a" stroke-width="6"/><path d="M74 80 L84 4 L94 80" fill="none" stroke="#ff5f7a" stroke-width="6"/></g>
      <path d="M6 80 L16 4 L26 80 M74 80 L84 4 L94 80" fill="none" stroke="${INK}" stroke-width="1.5" opacity=".35"/>
      <rect x="10" y="1.5" width="80" height="7" rx="3.5" fill="#5fd3ff" ${S}/><circle cx="30" cy="5" r="2" fill="${INK}"/><circle cx="70" cy="5" r="2" fill="${INK}"/></svg>`),
    seat: `<svg class="pk-seatart" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true"><path d="M8 0 V92 M32 0 V92" stroke="#6b4a1f" stroke-width="2.5" ${NS}/><rect x="3" y="90" width="34" height="8" rx="3" fill="#ffd84d" stroke="${INK}" stroke-width="3" ${NS}/></svg>`,
    slide: artSwap("park.slide", `<svg viewBox="0 0 100 90" aria-hidden="true"><g ${S}><path d="M80 90 L80 20 M94 90 L94 20" stroke="#8a96a3" stroke-width="5" fill="none"/>
      <path d="M80 34 H94 M80 48 H94 M80 62 H94 M80 76 H94" stroke="#8a96a3" stroke-width="4"/></g>
      <path d="M80 90 L80 20 M94 90 L94 20 M80 34 H94 M80 48 H94 M80 62 H94 M80 76 H94" stroke="${INK}" stroke-width="1.5" opacity=".4"/>
      <path d="M64 18 H96 V24 H64Z" fill="#c7b3ff" ${S}/><path d="M66 18 C50 24 40 70 8 76 L2 86 L12 88 C44 82 58 36 74 24Z" fill="#ffd84d" ${S}/>
      <path d="M64 26 C52 34 42 70 12 80" fill="none" stroke="#fff3a8" stroke-width="4" stroke-linecap="round"/>
      <path d="M68 24 L68 90 M60 52 V90" stroke="${INK}" stroke-width="3"/><path d="M60 52 L68 40" stroke="${INK}" stroke-width="3"/>
      <path d="M64 6 V18 M96 6 V18 M64 8 H96" stroke="#ff5f7a" stroke-width="4" stroke-linecap="round"/></svg>`),
    flowers: artSwap("park.flowers", `<svg viewBox="0 0 100 50" aria-hidden="true"><ellipse cx="50" cy="42" rx="48" ry="8" fill="#9a6235" ${S}/>
      ${[[12, 30, "#ff8fc7"], [26, 22, "#ffd84d"], [40, 28, "#c7b3ff"], [54, 18, "#ff5f7a"], [68, 26, "#5fd3ff"], [82, 22, "#ff9f43"], [92, 32, "#ff8fc7"]].map(([x, y, c], i) => `<path d="M${x} 42 V${y + 4}" stroke="#3f9a2a" stroke-width="3"/><path d="M${x} ${y + 14} q${i % 2 ? 6 : -6} -2 ${i % 2 ? 8 : -8} -7" fill="#7be04a" stroke="${INK}" stroke-width="2"/>
        <g class="pk-fl" style="transform-origin:${x}px ${y}px;animation-delay:${-i * .37}s">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="${x}" cy="${y - 5}" rx="3.6" ry="5.6" transform="rotate(${a} ${x} ${y})" fill="${c}" stroke="${INK}" stroke-width="2"/>`).join("")}<circle cx="${x}" cy="${y}" r="3.2" fill="#fff3a8" stroke="${INK}" stroke-width="1.8"/></g>`).join("")}</svg>`),
    cart: artSwap("park.cart", `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M70 30 L86 4" stroke="${INK}" stroke-width="3"/>
      <path d="M58 6 Q86 -6 98 10 Z" fill="#ff8fc7" ${S}/><path d="M66 3 L72 10 M80 1 L84 9 M90 3 L92 9" stroke="#fff" stroke-width="3"/>
      <path d="M14 34 Q50 14 86 34Z" fill="#fff" ${S}/><path d="M14 34 Q50 14 86 34" fill="none" stroke="#ff5f7a" stroke-width="5" stroke-dasharray="8 8"/>
      <path d="M18 34 V40 M82 34 V40" stroke="${INK}" stroke-width="3"/>
      <g ${S} stroke-width="2.5"><path d="M30 34 L34 22 L38 34Z" fill="#e8b46a"/><circle cx="34" cy="21" r="5" fill="#ffd1ec"/><path d="M46 34 L50 20 L54 34Z" fill="#e8b46a"/><circle cx="50" cy="19" r="5" fill="#fff6d8"/><path d="M62 34 L66 22 L70 34Z" fill="#e8b46a"/><circle cx="66" cy="21" r="5" fill="#c8f5a6"/></g>
      <rect x="10" y="40" width="80" height="38" rx="8" fill="#5fd3ff" ${S}/><rect x="18" y="47" width="64" height="20" rx="5" fill="#fffdf8" ${S}/>
      <text x="50" y="62" text-anchor="middle" font-size="13" font-family="Bagel Fat One, Arial Rounded MT Bold, sans-serif" fill="#ff5f7a">ICE CREAM</text>
      <circle cx="26" cy="86" r="10" fill="#fffdf8" ${S}/><circle cx="26" cy="86" r="3" fill="${INK}"/><circle cx="76" cy="86" r="10" fill="#fffdf8" ${S}/><circle cx="76" cy="86" r="3" fill="${INK}"/></svg>`),
    stand: artSwap("park.stand", `<svg viewBox="0 0 100 100" aria-hidden="true"><g class="pk-bals">
      <path d="M50 64 Q40 50 30 30 M50 64 Q52 44 52 20 M50 64 Q60 50 72 32" fill="none" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="30" cy="22" rx="12" ry="14" fill="#ff5f7a" ${S}/><ellipse cx="72" cy="24" rx="12" ry="14" fill="#5fd3ff" ${S}/><ellipse cx="52" cy="12" rx="12" ry="14" fill="#ffd84d" ${S}/>
      <path d="M25 15 q2 -4 6 -4 M47 5 q2 -4 6 -4 M67 17 q2 -4 6 -4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>
      <rect x="16" y="64" width="68" height="34" rx="6" fill="#ffd84d" ${S}/><rect x="16" y="64" width="68" height="9" rx="4" fill="#ff9f43" ${S}/>
      <g transform="translate(36 78) scale(.28)">${[[-30, 20, "#ff8fc7"], [0, 6, "#ffd84d"], [30, 20, "#c7b3ff"]].map(([x, y, c]) => `<g transform="translate(${x + 50} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-8" rx="7" ry="10" transform="rotate(${a})" fill="${c}" stroke="${INK}" stroke-width="5"/>`).join("")}<circle r="6" fill="#fff3a8" stroke="${INK}" stroke-width="4"/></g>`).join("")}</g></svg>`),
    blanket: artSwap("park.blanket", `<svg viewBox="0 0 100 50" aria-hidden="true"><defs><pattern id="pkchk" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#fff"/><rect width="8" height="8" fill="#ff5f7a"/><rect x="8" y="8" width="8" height="8" fill="#ff5f7a"/></pattern></defs>
      <path d="M14 14 L86 14 L98 46 L2 46Z" fill="url(#pkchk)" ${S}/><path d="M64 20 Q64 6 76 6 Q88 6 88 20" fill="none" stroke="#9a6235" stroke-width="4"/>
      <rect x="60" y="18" width="32" height="16" rx="4" fill="#e8b46a" ${S}/><path d="M60 24 H92" stroke="#c48a3c" stroke-width="2.5"/></svg>`),
    ball: artSwap("park.ball", `<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="12" fill="#d8f04a" ${S}/><path d="M5 9 Q15 15 5 22 M25 8 Q15 15 25 22" fill="none" stroke="#fff" stroke-width="2.5"/></svg>`),
    acorn: artSwap("park.acorn", `<svg viewBox="0 0 30 34" aria-hidden="true"><path d="M7 14 Q7 30 15 32 Q23 30 23 14Z" fill="#e8a64a" ${S} stroke-width="2.5"/><path d="M4 14 Q4 4 15 4 Q26 4 26 14Z" fill="#9a6235" ${S} stroke-width="2.5"/><path d="M15 4 V0" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M10 18 q0 6 3 9" stroke="#fff3c4" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`),
    leaf: c => artSwap("park.leaf", `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 17 Q2 4 17 3 Q18 16 3 17Z" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="M4 16 L13 7" stroke="${INK}" stroke-width="1.5"/></svg>`),
    cone: (c, top) => artSwap("park.cone", `<svg viewBox="0 0 40 48" width="40" height="48" aria-hidden="true"><path d="M10 22 L20 46 L30 22Z" fill="#e8b46a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M14 26 L24 38 M20 24 L27 32 M26 24 L17 36" stroke="#c48a3c" stroke-width="2"/><circle cx="20" cy="17" r="11" fill="${c}" stroke="${INK}" stroke-width="3"/>${top}</svg>`),
    balloon: c => artSwap("park.balloon", `<svg viewBox="0 0 40 80" aria-hidden="true"><path d="M20 44 Q14 58 22 66 Q28 74 20 80" fill="none" stroke="${INK}" stroke-width="2"/><ellipse cx="20" cy="22" rx="17" ry="20" fill="${c}" stroke="${INK}" stroke-width="3"/><path d="M17 42 L20 46 L23 42Z" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="M10 14 q3 -7 10 -7" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>`),
  };

  const FLAVOURS = [
    { id: "van", name: "Vanilla Wheek", price: 20, c: "#fff6d8", top: `<circle cx="20" cy="6" r="3.5" fill="#ff3b5c" stroke="${INK}" stroke-width="2"/>`, ico: "🍦", food: 15, joy: 6 },
    { id: "straw", name: "Strawberry Swirl", price: 25, c: "#ffb3d4", top: `<path d="M13 14 q7 -5 14 0" fill="none" stroke="#ff5f7a" stroke-width="3" stroke-linecap="round"/>`, ico: "🍓", food: 18, joy: 8 },
    { id: "lettuce", name: "Lettuce Ripple", price: 30, c: "#bff09a", top: `<path d="M12 12 q4 4 8 0 q4 4 8 0" fill="none" stroke="#3f9a2a" stroke-width="3" stroke-linecap="round"/>`, ico: "🥬", food: 22, joy: 10 },
  ];
  const BALLOONS = [["Red", "#ff5f7a"], ["Blue", "#5fd3ff"], ["Yellow", "#ffd84d"]];
  const PRICE = { balloon: 30, picnic: 45, crown: 160 };
  const CROWN = "flowers";

  const CSS = `
.${C}{position:absolute;inset:0;overflow:hidden;overflow:clip;contain:paint;--u:3.6px;background:linear-gradient(#6fcbff 0%,#a9e3ff 26%,#e2f7ff 44%);font-family:var(--body);color:var(--ink);-webkit-user-select:none;user-select:none;touch-action:manipulation}
.${C} .pk-bd{position:absolute;inset:0;width:100%;height:100%;display:block}
.${C} .pk-p{position:absolute;transform:translate(-50%,-100%);pointer-events:none}
.${C} .pk-p svg{display:block;width:100%;height:auto;overflow:visible}
.${C} .pk-sun{width:calc(var(--u)*17);left:86%;top:13%;transform:translate(-50%,-50%);z-index:1}
.${C} .pk-sun .pk-rays{transform-origin:50px 50px;animation:${C}-spin 18s linear infinite}
.${C} .pk-cloud{position:absolute;left:0;width:calc(var(--u)*24);animation:${C}-cloud linear infinite;z-index:1;pointer-events:none}
.${C} .pk-cloud svg{display:block;width:100%}
.${C} .pk-bird{position:absolute;left:0;width:calc(var(--u)*7);z-index:2;pointer-events:none;animation:${C}-fly linear infinite}
.${C} .pk-bird svg{display:block;width:100%}
.${C} .pk-wing{animation:${C}-flap .35s ease-in-out infinite alternate;transform-origin:20px 10px}
.${C} .pk-tree{z-index:2}
.${C} .pk-tree svg{animation:${C}-sway 4s ease-in-out infinite;transform-origin:50% 100%}
.${C} .pk-hs{position:absolute;transform:translate(-50%,-100%);background:none;border:0;padding:0;margin:0;cursor:pointer;z-index:4;min-width:44px;min-height:44px;font:inherit;color:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.${C} .pk-hs > svg{display:block;width:100%;height:auto;overflow:visible;pointer-events:none}
.${C} .pk-hs:active > svg{transform:scale(.96)}
.${C} .pk-tag{position:absolute;left:50%;bottom:-4px;transform:translate(-50%,100%);background:#fffdf8;border:2.5px solid var(--ink);border-radius:99px;padding:1px 8px;font-weight:900;font-size:12px;line-height:1.35;white-space:nowrap;box-shadow:0 2px 0 var(--ink);pointer-events:none;z-index:1}
.${C} .pk-tag.up{bottom:auto;top:-4px;transform:translate(-50%,-100%)}
.${C} .pk-tag.paid{background:#fff4cc}
.${C} .pk-hs.nudge{animation:${C}-nudge .4s}
.${C} .pk-swings{left:50%;top:57%;width:calc(var(--u)*30);z-index:3}
.${C} .pk-seat{position:absolute;transform-origin:50% 0;z-index:3;pointer-events:none}
.${C} .pk-seatart{position:absolute;inset:0;width:100%;height:100%}
.${C} .pk-seat .pk-rider{position:absolute;left:50%;bottom:4%;transform:translateX(-50%)}
.${C} .pk-seat .pk-rider svg{display:block}
.${C} .pk-seat.idle{animation:${C}-sway 3s ease-in-out infinite}
.${C} .pk-seat.npc{animation:${C}-swing 1.8s ease-in-out infinite}
.${C} .pk-seat.go{animation:${C}-swingbig 1.4s ease-in-out infinite}
.${C} .pk-slide{left:81%;top:59%;width:calc(var(--u)*29);z-index:3}
.${C} .pk-hill{left:16%;top:34%;width:calc(var(--u)*22);height:calc(var(--u)*14);z-index:3}
.${C} .pk-pond{left:20%;top:73%;width:36%;height:12%;z-index:3}
.${C} .pk-flowers{left:max(15%, calc(var(--u)*13 + 4px));top:93%;width:calc(var(--u)*25);z-index:6}
.${C} .pk-fl{animation:${C}-sway 2.6s ease-in-out infinite}
.${C} .pk-cart{left:85%;top:93%;width:calc(var(--u)*23);z-index:6}
.${C} .pk-stand{left:77%;top:75%;width:calc(var(--u)*17);z-index:5}
.${C} .pk-bals{animation:${C}-bob 2.4s ease-in-out infinite;transform-origin:50% 64%}
.${C} .pk-blanket{left:37%;top:96%;width:calc(var(--u)*26);z-index:5}
.${C} .pk-ballhs{left:45%;top:76%;width:calc(var(--u)*8);z-index:6}
.${C} .pk-acorn{left:11%;top:50%;width:calc(var(--u)*6);z-index:3}
.${C} .pk-acorn{display:flex;align-items:flex-end;justify-content:center}
.${C} .pk-acorn > svg{width:calc(var(--u)*4.6);min-width:18px;animation:${C}-glint 1.6s ease-in-out infinite}
.${C} .pk-acorn.found > svg{animation:none;opacity:.0}
.${C} .pk-acorn .pk-shine{position:absolute;left:50%;top:-6px;font-size:14px;transform:translateX(-50%);animation:${C}-twinkle 1.2s ease-in-out infinite;pointer-events:none}
.${C} .pk-acorn.found .pk-shine{display:none}
.${C} .pk-duck{position:absolute;width:calc(var(--u)*9);transform:translate(-50%,-80%);z-index:4;transition:left 3s ease-in-out,top 3s ease-in-out;pointer-events:none}
.${C} .pk-duck .pk-dinner{animation:${C}-paddle 1.2s ease-in-out infinite}
.${C} .pk-duck.flip .pk-dinner svg{transform:scaleX(-1)}
.${C} .pk-duck svg{display:block;width:100%}
.${C} .pk-npc{position:absolute;z-index:3;pointer-events:none;transform:translate(-50%,-90%)}
.${C} .pk-npc svg{display:block}
.${C} .pk-run{animation:${C}-run 9s ease-in-out infinite}
.${C} .pk-run .pk-flip{animation:${C}-runflip 9s steps(1) infinite}
.${C} .pk-pop{animation:${C}-popcorn 2.2s ease-in-out infinite}
.${C} .pk-bfly{position:absolute;width:calc(var(--u)*9.5);min-width:34px;z-index:7;cursor:pointer;background:none;border:0;padding:8px;margin:-8px;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.${C} .pk-bfly svg{display:block;width:100%;pointer-events:none}
.${C} .pk-bw{animation:${C}-bflap .22s ease-in-out infinite alternate;transform-origin:20px 16px}
.${C} .pk-bfly.flee{transition:left .9s ease-in,top .9s ease-in,opacity .9s;opacity:0}
.${C} .pk-leaf{position:absolute;width:calc(var(--u)*3.4);z-index:7;pointer-events:none;animation:${C}-leaf linear infinite}
.${C} .pk-leaf svg{display:block;width:100%}
.${C} .pk-ball{position:absolute;width:calc(var(--u)*6.5);min-width:24px;transform:translate(-50%,-50%);z-index:9;background:none;border:0;padding:10px;margin:0;box-sizing:content-box;touch-action:manipulation;-webkit-tap-highlight-color:transparent;cursor:pointer}
.${C} .pk-ball svg{display:block;width:100%;pointer-events:none}
.${C} .pk-ball.carry{pointer-events:none;padding:0}
.${C} .pk-ball.hit svg{animation:${C}-boing .3s}
.${C} .pk-ball-shadow{position:absolute;width:calc(var(--u)*5);height:calc(var(--u)*1.4);border-radius:50%;background:rgba(43,22,64,.22);transform:translate(-50%,-50%);z-index:4;pointer-events:none}
.${C} .pk-crumb{position:absolute;width:7px;height:7px;border-radius:50%;background:#e8b46a;border:2px solid var(--ink);z-index:9;pointer-events:none;transition:left .7s ease-out,top .7s cubic-bezier(.3,-.8,.6,1),opacity .4s .9s}
.${C} .pk-float{position:absolute;z-index:10;pointer-events:none;transform:translate(-50%,-100%);transition:top 1.8s ease-in-out,left 1.8s ease-in-out}
.${C} .pk-float svg{display:block}
.${C} .pk-float .pk-flb{position:absolute;left:50%;bottom:72%;width:44%;transform:translateX(-14%);animation:${C}-bob 1.6s ease-in-out infinite}
.${C} .pk-flyaway{position:absolute;z-index:10;pointer-events:none;width:calc(var(--u)*9);transform:translate(-50%,-50%);transition:top 3s ease-in,left 3s ease-in}
.${C} .pk-flyaway svg{display:block;width:100%}
.${C} .pk-spread{position:absolute;z-index:6;pointer-events:none;font-size:calc(var(--u)*6);transform:translate(-50%,-50%);animation:${C}-in .4s cubic-bezier(.2,1.6,.4,1)}
.${C} .out-actor.pk-rolling svg{animation:${C}-roll .45s linear infinite}
.${C} .out-actor.pk-hidden{visibility:hidden}
.${C} .pk-panel{position:absolute;left:8px;right:8px;bottom:8px;z-index:15;background:var(--card,#fffdf8);border:4px solid var(--ink);border-radius:22px;box-shadow:0 6px 0 var(--ink);padding:10px 12px 12px;max-width:440px;margin:0 auto;animation:${C}-in .35s cubic-bezier(.2,1.6,.4,1)}
.${C} .pk-panel h3{font-family:var(--display);font-weight:400;font-size:21px;margin:0 44px 2px 0;line-height:1.1}
.${C} .pk-panel p{margin:0 48px 8px 0;font-size:13px;font-weight:700;opacity:.8}
.${C} .pk-row{display:flex;gap:8px;flex-wrap:wrap}
.${C} .pk-row .btn{flex:1 1 0;min-width:0;min-height:58px;padding:4px 6px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;font-size:15px;line-height:1.1}
.${C} .pk-row .btn small{font-family:var(--body);font-weight:800;font-size:10.5px;line-height:1.05;white-space:normal;text-align:center}
.${C} .pk-row .btn .pk-ico{font-size:22px;line-height:1}
.${C} .pk-row .btn .pk-ico svg{width:26px;height:26px;display:block}
.${C} .pk-row .btn.nope{animation:${C}-nudge .4s}
.${C} .pk-x{position:absolute;right:6px;top:6px;width:44px;height:44px;border-radius:50%;border:3px solid var(--ink);background:#fff;font-weight:900;font-size:18px;box-shadow:0 3px 0 var(--ink);cursor:pointer;color:var(--ink)}
@keyframes ${C}-spin{to{transform:rotate(360deg)}}
@keyframes ${C}-cloud{from{transform:translateX(-30vw)}to{transform:translateX(110vw)}}
@keyframes ${C}-fly{0%{transform:translate(-12vw,0)}25%{transform:translate(25vw,-14px)}50%{transform:translate(55vw,6px)}75%{transform:translate(85vw,-10px)}100%{transform:translate(115vw,0)}}
@keyframes ${C}-flap{to{transform:scaleY(-.6)}}
@keyframes ${C}-sway{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}
@keyframes ${C}-swing{0%,100%{transform:rotate(-16deg)}50%{transform:rotate(16deg)}}
@keyframes ${C}-swingbig{0%,100%{transform:rotate(-38deg)}50%{transform:rotate(38deg)}}
@keyframes ${C}-bob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-5px) rotate(2deg)}}
@keyframes ${C}-glint{0%,100%{filter:drop-shadow(0 0 0 #fff3a8)}50%{filter:drop-shadow(0 0 6px #fff3a8) brightness(1.15)}}
@keyframes ${C}-twinkle{0%,100%{opacity:.2;transform:translateX(-50%) scale(.6)}50%{opacity:1;transform:translateX(-50%) scale(1.1)}}
@keyframes ${C}-paddle{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-3px) rotate(3deg)}}
@keyframes ${C}-run{0%,100%{transform:translate(-50%,-90%) translateX(-60px)}45%,50%{transform:translate(-50%,-90%) translateX(60px)}}
@keyframes ${C}-runflip{0%{transform:scaleX(1)}45%{transform:scaleX(-1)}95%{transform:scaleX(1)}}
@keyframes ${C}-popcorn{0%,60%,100%{transform:translate(-50%,-90%)}70%{transform:translate(-50%,-140%) rotate(-12deg)}80%{transform:translate(-50%,-90%)}88%{transform:translate(-50%,-120%) rotate(10deg)}}
@keyframes ${C}-bflap{to{transform:scaleX(.35)}}
@keyframes ${C}-leaf{0%{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:1}50%{transform:translate(30px,26vh) rotate(200deg)}90%{opacity:1}100%{transform:translate(-10px,52vh) rotate(400deg);opacity:0}}
@keyframes ${C}-boing{50%{transform:scale(1.4)}}
@keyframes ${C}-roll{to{transform:rotate(-360deg)}}
@keyframes ${C}-in{from{transform:scale(.6);opacity:0}}
@keyframes ${C}-nudge{0%,100%{transform:translate(-50%,-100%)}25%{transform:translate(calc(-50% - 5px),-100%)}75%{transform:translate(calc(-50% + 5px),-100%)}}
.${C} .pk-row .btn.nope{animation:none;transform:translateX(4px)}
@media (prefers-reduced-motion: reduce){.${C} .pk-cloud,.${C} .pk-bird,.${C} .pk-leaf,.${C} .pk-rays,.${C} .pk-run{animation-duration:40s!important}}
`;

  const IDLE = [
    "Wheek! Grass that's free to eat? Best park EVER.",
    "I smell a duck. Or a sandwich. Or a duck sandwich.",
    "Popcorn hop time! 🍿",
    "Is that cloud shaped like a carrot? It is now.",
    "My tummy says: ice cream.",
    "Excuse me, did a butterfly just boop me?",
    "I could zoom around this whole park. Watch!",
    "Fresh air makes my fluff extra fluffy.",
    "Oops. That toot was a squirrel. Definitely a squirrel.",
    "That big hill is looking very rollable...",
    "Wheek wheek! Hi other guineas!",
  ];

  WW.registerOuting({
    id: "park", name: "Sunny Park", icon: "🌳", order: 1,
    blurb: "Swings, fetch, ducks & ice cream",
    mount(root, api, makeActor) {
      const g = api.guinea, name = g.name || "Your guinea";
      const el = document.createElement("div"); el.className = C;
      const rafs = new Set();
      let dead = false, busy = false, lastAct = Date.now(), tapBonus = 0, panel = null;
      const raf = fn => { const id = requestAnimationFrame(t => { rafs.delete(id); if (!dead) fn(t); }); rafs.add(id); return id; };
      const wait = ms => new Promise(r => api.later(r, ms));
      const W = () => root.clientWidth || 360, H = () => root.clientHeight || 576;
      const vp = (xp, yp) => { const r = root.getBoundingClientRect(); return [r.left + r.width * xp / 100, r.top + r.height * yp / 100]; };
      const ctr = node => { const r = node.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
      const pctOf = node => { const r = node.getBoundingClientRect(), R = root.getBoundingClientRect(); return [(r.left + r.width / 2 - R.left) / R.width * 100, (r.top + r.height / 2 - R.top) / R.height * 100, r, R]; };

      /* ---------- build the scene ---------- */
      const hs = (cls, art, tag, paid, up) => `<button class="pk-hs ${cls}" type="button" aria-label="${tag.replace(/<[^>]+>/g, "")}">${art}<span class="pk-tag ${paid ? "paid" : ""} ${up ? "up" : ""}">${tag}</span></button>`;
      const pondDucks = [0, 1, 2].map(i => `<div class="pk-duck" data-d="${i}"><div class="pk-dinner">${ART.duck}</div></div>`).join("");
      const npcA = api.randomGuineaSVG(11, { size: 54 }), npcB = api.randomGuineaSVG(23, { size: 50 }), npcC = api.randomGuineaSVG(37, { size: 48 }), npcS = api.randomGuineaSVG(51, { size: 46 });
      el.innerHTML = `<style>${CSS}</style>
        <div class="pk-p pk-sun">${ART.sun}</div>
        <div class="pk-cloud" style="top:12%;animation-duration:46s;animation-delay:-20s">${ART.cloud}</div>
        <div class="pk-cloud" style="top:22%;animation-duration:64s;animation-delay:-50s;opacity:.92;transform-origin:0 0;scale:.7">${ART.cloud}</div>
        <div class="pk-cloud" style="top:5%;animation-duration:80s;animation-delay:-8s;scale:.55">${ART.cloud}</div>
        <div class="pk-bird" style="top:16%;animation-duration:14s;animation-delay:-3s">${ART.bird}</div>
        <div class="pk-bird" style="top:20%;animation-duration:14s;animation-delay:-3.6s;scale:.75">${ART.bird}</div>
        <div class="pk-bird" style="top:27%;animation-duration:19s;animation-delay:-12s;scale:.85">${ART.bird}</div>
        ${ART.backdrop}
        <div class="pk-p pk-tree" style="left:93%;top:52%;width:calc(var(--u)*20)">${ART.tree("#5cc23e", "#8fe36a")}</div>
        <div class="pk-p pk-tree" style="left:69%;top:48%;width:calc(var(--u)*13)">${ART.tree("#4fb336", "#86d966")}</div>
        <div class="pk-p pk-tree" style="left:4%;top:46%;width:calc(var(--u)*12)">${ART.tree("#4fb336", "#86d966")}</div>
        <div class="pk-npc pk-run" style="left:42%;top:50%">${npcA.replace('class="gp', 'class="gp walking')}</div>
        <div class="pk-npc pk-pop" style="left:29%;top:57%">${npcC}</div>
        ${hs("pk-hill", "", "🌀 Roll!", false, false)}
        ${hs("pk-acorn", ART.acorn + '<span class="pk-shine">✨</span>', "", false, false).replace('<span class="pk-tag  "></span>', "")}
        ${hs("pk-swings", ART.swings, "Swings", false, true)}
        <div class="pk-seat idle" data-seat="0"><div class="pk-seatart-wrap">${ART.seat}</div></div>
        <div class="pk-seat npc" data-seat="1">${ART.seat}<div class="pk-rider">${npcS}</div></div>
        ${hs("pk-slide", ART.slide, "Slide", false, true)}
        <div class="pk-ducks">${pondDucks}</div>
        ${hs("pk-pond", "", "🦆 Feed ducks", false, false)}
        ${hs("pk-stand", ART.stand, `🎈 ${PRICE.balloon}🪙`, true, false)}
        ${hs("pk-ballhs", ART.ball, "🎾 Fetch", false, false)}
        ${hs("pk-flowers", ART.flowers, "🌸 Sniff", false, false)}
        ${hs("pk-blanket", ART.blanket, `🧺 Picnic ${PRICE.picnic}🪙`, true, false)}
        ${hs("pk-cart", ART.cart, "🍦 from 20🪙", true, false)}
        <div class="pk-npc" style="left:30%;top:93%;z-index:6">${npcB}</div>
        ${[0, 1, 2].map(i => `<button class="pk-bfly" type="button" aria-label="Butterfly" data-b="${i}">${ART.butterfly(["#ff8fc7", "#c7b3ff", "#ffd84d"][i])}</button>`).join("")}
        ${[0, 1, 2, 3].map(i => `<div class="pk-leaf" style="left:${[90, 72, 6, 95][i]}%;top:${[36, 38, 38, 40][i]}%;animation-duration:${[9, 12, 10, 14][i]}s;animation-delay:${[-1, -6, -3, -9][i]}s">${ART.leaf(["#ffb347", "#ff7a59", "#9be07a", "#ffd84d"][i])}</div>`).join("")}`;
      root.appendChild(el);
      const $ = s => el.querySelector(s), $$ = s => Array.from(el.querySelectorAll(s));
      const seat0 = $('[data-seat="0"]'), seat1 = $('[data-seat="1"]');
      const ducks = $$(".pk-duck"), bflies = $$(".pk-bfly");

      /* ---------- the guinea ---------- */
      const me = makeActor(el, g);
      let tier = "";
      const sizeFor = y => { const u = parseFloat(el.style.getPropertyValue("--u")) || 3.6; return Math.round(u * (y < 40 ? 13 : y < 66 ? 17 : 20)); };
      const setTier = y => { const t = y < 40 ? "hill" : y < 66 ? "mid" : "front"; if (t === tier) return; tier = t; const s = sizeFor(y); me.setSize(s); el.style.setProperty("--bub-up", Math.round(s * .8 + 8) + "px"); };
      const walk = async (x, y, ms) => {
        x = Math.max(10, Math.min(90, x));
        const t0 = y < 40 ? "hill" : y < 66 ? "mid" : "front";
        const d = Math.hypot(x - me.x, (y - me.y) * 1.6); ms = ms ?? Math.max(350, d * 30);
        if (t0 !== tier) api.later(() => { setTier(y); const s = me.el.querySelector("svg"); if (s) s.classList.add("walking"); }, ms / 2);
        api.sfx("tick"); await me.walkTo(x, y, ms);
        if (t0 !== tier) setTier(y);
      };

      /* ---------- layout ---------- */
      const layout = () => {
        const w = W(), h = H(), u = Math.min(w * 1.12, h * .62) / 100;
        el.style.setProperty("--u", u.toFixed(2) + "px");
        const sw = $(".pk-swings"), fw = u * 30, fh = fw * .8, fx = w * .5 - fw / 2, fy = h * .57 - fh;
        [[seat0, .3], [seat1, .7]].forEach(([s, px]) => {
          const L = fh * .66, sw2 = u * 9;
          Object.assign(s.style, { left: fx + fw * px - sw2 / 2 + "px", top: fy + fh * .07 + "px", width: sw2 + "px", height: L + "px" });
          const rider = s.querySelector(".pk-rider svg"); if (rider) { rider.setAttribute("width", Math.round(u * 13)); rider.setAttribute("height", Math.round(u * 13)); }
        });
        void sw;
        tier = ""; setTier(me.y);
        fitTags();
        if (!busy) me.put(me.x, me.y);
      };
      /* keep every sign fully inside the scene */
      function fitTags() {
        const R = root.getBoundingClientRect(); if (!R.width) return;
        el.querySelectorAll(".pk-tag").forEach(t => {
          t.style.marginLeft = "0px"; const r = t.getBoundingClientRect(); let dx = 0;
          if (r.left < R.left + 6) dx = R.left + 6 - r.left; else if (r.right > R.right - 6) dx = R.right - 6 - r.right;
          t.style.marginLeft = dx + "px";
        });
      }
      const onResize = () => { if (!dead) layout(); };
      window.addEventListener("resize", onResize);
      me.put(58, 84); layout();
      api.later(fitTags, 300); api.later(fitTags, 1200);

      /* ---------- ambient life ---------- */
      const duckHome = [[12, 66], [22, 69], [30, 66]];
      const duckPos = duckHome.map(p => p.slice());
      const moveDuck = (i, x, y) => { const d = ducks[i]; d.classList.toggle("flip", x > duckPos[i][0]); duckPos[i] = [x, y]; d.style.left = x + "%"; d.style.top = y + "%"; };
      ducks.forEach((d, i) => { d.style.transition = "none"; moveDuck(i, duckHome[i][0], duckHome[i][1]); void d.offsetWidth; d.style.transition = ""; });
      let ducksBusy = false;
      api.every(() => { if (ducksBusy) return; const i = (Math.random() * 3) | 0; moveDuck(i, rnd(6, 33), rnd(64.5, 70)); }, 2200);

      const bfState = [[20, 82], [40, 66], [70, 80]];
      const bfHome = [[[4, 24], [74, 82]], [[30, 60], [60, 72]], [[52, 68], [60, 70]]];
      const moveBfly = (i, fast) => { const b = bflies[i]; if (b.classList.contains("flee")) return; const [[x0, x1], [y0, y1]] = bfHome[i]; const x = rnd(x0, x1), y = rnd(y0, y1); b.style.transition = `left ${fast ? .6 : 2.4}s ease-in-out,top ${fast ? .6 : 2.4}s ease-in-out`; b.style.left = x + "%"; b.style.top = y + "%"; bfState[i] = [x, y]; };
      bflies.forEach((b, i) => { b.style.left = bfState[i][0] + "%"; b.style.top = bfState[i][1] + "%"; });
      api.later(() => bflies.forEach((_, i) => moveBfly(i)), 50);
      api.every(() => bflies.forEach((_, i) => moveBfly(i)), 2500);

      /* ---------- helpers ---------- */
      const nudge = btn => { btn.classList.remove("nudge"); void btn.offsetWidth; btn.classList.add("nudge"); api.sfx("boop"); };
      const act = fn => async function (e) {
        if (e) e.stopPropagation();
        if (busy) { nudge(this); return; }
        closePanel(); busy = true; lastAct = Date.now();
        try { await fn.call(this, e); } catch (err) { if (!dead) console.error(err); }
        if (!dead) { busy = false; lastAct = Date.now(); me.mood("happy"); }
      };
      const fun = (n = 3) => { const r = me.el.getBoundingClientRect(); api.cheer(n, [r.left + r.width / 2, r.top + r.height * .3]); };
      const meTop = () => { const r = me.el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .3]; };

      /* ---------- free: swings ---------- */
      $(".pk-swings").onclick = act(async function () {
        const r = seat0.getBoundingClientRect(), R = root.getBoundingClientRect();
        const sx = (r.left + r.width / 2 - R.left) / R.width * 100, sy = (r.bottom - R.top) / R.height * 100;
        await walk(sx, sy + 2);
        const rider = document.createElement("div"); rider.className = "pk-rider";
        const u = parseFloat(el.style.getPropertyValue("--u")); rider.innerHTML = api.guineaSVG({ size: Math.round(u * 15), mood: "happy" });
        me.el.classList.add("pk-hidden"); seat0.appendChild(rider); me.put(sx, sy - 4);
        seat0.classList.remove("idle"); seat0.classList.add("go"); api.sfx("whoosh");
        me.say("Wheeeee! Higher! HIGHER!", 2400);
        for (let i = 0; i < 4; i++) { await wait(700); api.sfx(i % 2 ? "wheek" : "whoosh"); }
        me.say(pick(["Hee hee hee! My tummy tickles!", "I'm a flying potato! 🥔", "Giggle wheek! Again again!"]), 2200);
        await wait(1400);
        seat0.classList.remove("go"); seat0.classList.add("idle");
        rider.remove(); me.el.classList.remove("pk-hidden"); me.put(sx, sy + 2);
        fun(4); api.hearts(...meTop(), 4); await me.hop();
      });

      /* ---------- free: slide ---------- */
      $(".pk-slide").onclick = act(async function () {
        const r = this.getBoundingClientRect(), R = root.getBoundingClientRect();
        const P = (px, py) => [(r.left + r.width * px / 100 - R.left) / R.width * 100, (r.top + r.height * py / 90 - R.top) / R.height * 100];
        const base = P(87, 92), top = P(80, 18), end = P(4, 88);
        await walk(base[0], base[1]);
        me.say("Climb climb climb...", 1400);
        await walk(top[0], top[1], 1300);
        me.face("left"); me.mood("wow"); api.sfx("drum"); me.say("Here I gooooo!", 1200);
        await wait(500);
        api.sfx("whoosh"); await me.walkTo(end[0], end[1] + 1, 650);
        me.mood("happy"); setTier(end[1] + 1);
        api.confetti(...meTop(), 14);
        for (let i = 0; i < 3; i++) await me.hop();
        me.say(pick(["POPCORN LANDING! 🍿", "Ten out of ten! Bum is fine!", "Wheek! Again! AGAIN!"]), 2200);
        fun(4);
      });

      /* ---------- free: roll down the hill ---------- */
      $(".pk-hill").onclick = act(async function () {
        await walk(24, 41); await walk(16, 32, 1200);
        me.mood("wow"); me.say("Tuck and roll!", 1200); api.sfx("drum");
        await wait(700);
        me.el.classList.add("pk-rolling"); api.sfx("whoosh");
        await me.walkTo(40, 52, 1300);
        me.el.classList.remove("pk-rolling"); setTier(52);
        me.mood("sleepy"); api.sfx("splat"); me.say("I'm dizzy... the sky is spinny...", 2000);
        await me.wiggle(); await wait(500);
        me.mood("happy"); api.hearts(...meTop(), 3);
        me.say(pick(["Grass in my fluff. Worth it!", "I'm a rolling hay bale!", "Again? Again."]), 2000);
        fun(4);
      });

      /* ---------- free: sniff flowers ---------- */
      $(".pk-flowers").onclick = act(async function () {
        await walk(24, 92);
        me.face("left"); me.say("sniff... sniff sniff...", 1400);
        await me.wiggle(); await wait(300);
        me.mood("wow"); await wait(300);
        api.sfx("fart"); me.say("ACHOO! 🤧", 1300);
        const [x, y] = ctr(this); api.confetti(x, y - 10, 18); api.haptic(30);
        await me.hop(); me.mood("happy");
        me.say(pick(["Smells like... salad! 🌸", "Excuse me. Flower sneeze.", "I'm a bee now. Bzzz... wheek!"]), 2200);
        fun(3);
      });

      /* ---------- free: feed the ducks ---------- */
      $(".pk-pond").onclick = act(async function () {
        await walk(45, 80);
        me.face("left"); me.say("Ducky ducky! Snack time!", 1500);
        await wait(300);
        const targets = [[22, 67], [16, 68], [27, 68.5]];
        ducksBusy = true;
        const [ax, ay] = [me.x - 3, me.y - 8];
        targets.forEach(([tx, ty], i) => {
          const c = document.createElement("div"); c.className = "pk-crumb"; c.style.left = ax + "%"; c.style.top = ay + "%"; el.appendChild(c);
          api.later(() => { c.style.left = tx + "%"; c.style.top = ty + "%"; c.style.opacity = "0"; }, 30 + i * 120);
          api.later(() => c.remove(), 1600);
        });
        api.sfx("whoosh");
        await wait(500);
        ducks.forEach((d, i) => moveDuck(i, targets[i][0] + (i - 1) * 1.5, targets[i][1]));
        for (let i = 0; i < 3; i++) { await wait(600); api.sfx("boop"); const [x, y] = vp(targets[i][0], targets[i][1] - 4); api.floatText(x, y, "Quack!", "#ff9f43"); }
        api.hearts(...vp(20, 62), 4);
        me.say(pick(["They said QUACK. I said WHEEK. We're friends now.", "Ducks are just wet guineas with beaks.", "Save some for me!"]), 2600);
        fun(3);
        api.later(() => { ducksBusy = false; }, 2500);
      });

      /* ---------- free: butterflies ---------- */
      bflies.forEach((b, i) => b.onclick = act(async function () {
        const [bx, by] = bfState[i];
        const ty = Math.max(54, Math.min(94, by + 6));
        moveBfly(i, true);
        await walk(Math.max(6, Math.min(94, bx)), ty, 900);
        me.mood("wow"); await me.hop();
        const nx = bfState[i][0], ny = bfState[i][1];
        await walk(Math.max(6, Math.min(94, nx)), Math.max(54, Math.min(94, ny + 6)), 700);
        await me.hop();
        b.classList.add("flee"); b.style.left = (nx > 50 ? 110 : -10) + "%"; b.style.top = "20%";
        api.later(() => { b.classList.remove("flee"); b.style.transition = "none"; b.style.left = (nx > 50 ? 95 : 5) + "%"; b.style.top = "60%"; void b.offsetWidth; moveBfly(i); }, 3500);
        me.mood("happy");
        me.say(pick(["Almost got it! Butterflies are SO fast.", "It flew away! Rude. Beautiful, but rude.", "Come back, flappy friend!"]), 2200);
        fun(3);
      }));

      /* ---------- free: fetch (tap the bouncing ball for a tiny bonus) ---------- */
      const ballHs = $(".pk-ballhs");
      ballHs.onclick = act(async function () {
        const R = root.getBoundingClientRect();
        await walk(54, 85); me.face("left");
        const start = [me.x, me.y];
        ballHs.style.visibility = "hidden";
        const ball = document.createElement("button"); ball.type = "button"; ball.className = "pk-ball"; ball.setAttribute("aria-label", "Ball"); ball.innerHTML = ART.ball;
        const sh = document.createElement("div"); sh.className = "pk-ball-shadow";
        el.appendChild(sh); el.appendChild(ball);
        const [fx, fy] = [45, 72];
        const tx = fx < 50 ? rnd(66, 90) : rnd(10, 34), ty = rnd(60, 70);
        let tapped = false;
        ball.onclick = e => {
          e.stopPropagation(); if (tapped) return; tapped = true;
          ball.classList.add("hit"); api.sfx("pop");
          const [x, y] = ctr(ball);
          if (tapBonus < 3) { tapBonus++; api.award(5, [x, y]); api.floatText(x, y - 20, "Nice tap! +5", "#3c9f27"); }
          else api.floatText(x, y - 20, "Boing!", "#ff5f7a");
        };
        api.sfx("whoosh"); me.say("Throw it! Throw it!", 1200);
        const T = 1700;
        await new Promise(res => {
          const t0 = performance.now();
          const step = now => {
            const k = Math.min(1, (now - t0) / T);
            const x = fx + (tx - fx) * (1 - Math.pow(1 - k, 1.6)), gy = fy + (ty - fy) * k;
            const hops = [[0, .5, 26], [.5, .8, 10], [.8, 1, 4]];
            let h = 0; for (const [a, b, amp] of hops) if (k >= a && k <= b) { const q = (k - a) / (b - a); h = 4 * amp * q * (1 - q); }
            ball.style.left = x + "%"; ball.style.top = (gy - h) + "%";
            sh.style.left = x + "%"; sh.style.top = (gy + 1) + "%";
            if (k < 1) raf(step); else res();
          };
          raf(step);
        });
        ball.classList.add("carry");
        await walk(tx, ty + 3, 900);
        sh.remove(); me.say("Got it! 🎾", 1000); api.sfx("squish");
        const follow = () => { if (!ball.isConnected) return; const r = me.el.getBoundingClientRect(); const right = !me.el.innerHTML.includes("scale(-1"); ball.style.left = ((r.left + r.width * (tx > start[0] ? .2 : .8) - R.left) / R.width * 100) + "%"; ball.style.top = ((r.top + r.height * .62 - R.top) / R.height * 100) + "%"; void right; raf(follow); };
        follow();
        await walk(start[0], start[1], 1000);
        ball.remove(); ballHs.style.visibility = "";
        api.sfx("wheek"); await me.hop();
        me.say(pick(["Again! Again! I'm basically a dog!", "Fetched! Do I get a treat?", "I'm the fastest potato in the park!"]), 2200);
        fun(4);
      });

      /* ---------- daily find: shiny acorn ---------- */
      const acorn = $(".pk-acorn");
      const foundAlready = () => { try { return !!(G.flags.outFind && G.flags.outFind["park|" + dayKey()]); } catch (e) { return false; } };
      if (foundAlready()) acorn.classList.add("found");
      acorn.onclick = act(async function () {
        await walk(16, 54);
        me.face("left");
        if (acorn.classList.contains("found") || !api.findToday()) {
          acorn.classList.add("found");
          me.say("I already found today's acorn. Come back tomorrow for a new one!", 2600);
          await me.wiggle(); return;
        }
        acorn.classList.add("found");
        me.mood("wow"); api.sfx("sparkle"); await me.hop();
        const [x, y] = ctr(this); api.confetti(x, y, 22); api.award(15, [x, y]);
        api.floatText(x, y - 24, "Shiny acorn! +15", "#e09a00"); api.sfx("fanfare");
        me.say("A SHINY ACORN! I'm rich! Come back tomorrow for another!", 2800);
        fun(3);
      });

      /* ---------- shop panels ---------- */
      function closePanel() { if (panel) { panel.remove(); panel = null; } }
      const openPanel = (title, sub, buttons) => {
        closePanel();
        panel = document.createElement("div"); panel.className = "pk-panel";
        panel.innerHTML = `<button class="pk-x" type="button" aria-label="Close">✕</button><h3>${title}</h3><p>${sub}</p><div class="pk-row">${buttons.map((b, i) => `<button class="btn ${b.cls || "white"}" type="button" data-i="${i}" ${b.disabled ? "disabled" : ""}><span class="pk-ico">${b.ico}</span>${b.label}<small>${b.sub}</small></button>`).join("")}</div>`;
        el.appendChild(panel); api.sfx("click");
        panel.querySelector(".pk-x").onclick = e => { e.stopPropagation(); api.sfx("click"); closePanel(); };
        panel.querySelectorAll("[data-i]").forEach(btn => btn.onclick = e => { e.stopPropagation(); if (busy) return; buttons[+btn.dataset.i].fn(btn); });
      };
      const shopTap = fn => function (e) { e.stopPropagation(); if (busy) { nudge(this); return; } fn(); };

      /* ice cream */
      const iceCream = f => async btn => {
        if (busy) return;
        if (!api.buy({ name: f.name + " ice cream", price: f.price, ico: f.ico, food: f.food, joy: f.joy }, btn)) { me.say("Not enough coins for that one!", 1600); return; }
        closePanel(); busy = true;
        try {
          await walk(68, 86); me.face("right");
          await me.eat(ART.cone(f.c, f.top));
          me.mood("wow"); api.sfx("buzz"); api.haptic(40);
          me.say("BRAIN FREEZE! 🥶 My whiskers are icicles!", 2200);
          await me.wiggle(); await wait(700); me.mood("happy");
          me.say(pick(["Worth it. Totally worth it.", `${f.name}? More like ${f.name.split(" ")[0]} YUM!`, "Can I lick the cone forever?"]), 2200);
        } finally { if (!dead) { busy = false; lastAct = Date.now(); } }
      };
      $(".pk-cart").onclick = shopTap(() => openPanel("🍦 Ice Cream Cart", "Pick a flavour! It's cold, so eat slowly...", FLAVOURS.map(f => ({ ico: ART.cone(f.c, f.top), label: `${f.price}🪙`, sub: f.name, cls: "white", fn: iceCream(f) }))));

      /* balloon + crown */
      const balloon = (cname, col) => async btn => {
        if (busy) return;
        if (!api.buy({ name: cname + " balloon", price: PRICE.balloon, ico: "🎈", joy: 12 }, btn)) { me.say("Not enough coins!", 1600); return; }
        closePanel(); busy = true;
        try {
          await walk(72, 82);
          const u = parseFloat(el.style.getPropertyValue("--u"));
          const fl = document.createElement("div"); fl.className = "pk-float";
          fl.innerHTML = `<div class="pk-flb">${ART.balloon(col)}</div>${api.guineaSVG({ size: Math.round(u * 20), mood: "wow" })}`;
          fl.style.left = me.x + "%"; fl.style.top = me.y + "%"; el.appendChild(fl);
          me.el.classList.add("pk-hidden"); api.sfx("sparkle");
          me.say("Whoa! My feet aren't touching anything!", 2000);
          void fl.offsetWidth; fl.style.top = (me.y - 18) + "%"; fl.style.left = (me.x - 6) + "%";
          me.put(me.x - 6, me.y - 18);
          await wait(2200);
          me.say("I'm a guinea-copter! Wheeeek!", 1800); api.sfx("wheek");
          fl.style.top = (me.y + 18) + "%"; fl.style.left = (me.x + 4) + "%";
          me.put(me.x + 4, me.y + 18);
          await wait(1900);
          const lb = fl.querySelector(".pk-flb"); const r = lb.getBoundingClientRect(), R = root.getBoundingClientRect();
          const fa = document.createElement("div"); fa.className = "pk-flyaway"; fa.innerHTML = ART.balloon(col);
          fa.style.left = ((r.left + r.width / 2 - R.left) / R.width * 100) + "%"; fa.style.top = ((r.top + r.height / 2 - R.top) / R.height * 100) + "%";
          el.appendChild(fa); fl.remove(); me.el.classList.remove("pk-hidden"); me.mood("wow");
          await me.hop();
          void fa.offsetWidth; fa.style.top = "14%"; fa.style.left = (me.x + 10) + "%";
          me.say("Oops! I let go!", 1500);
          await wait(3000);
          const [px, py] = ctr(fa); fa.remove(); api.sfx("pop"); api.confetti(px, py, 16); api.floatText(px, py, "POP!", col);
          me.mood("happy"); me.say("It popped! Best. Balloon. Ever.", 2200);
          api.hearts(...meTop(), 4);
        } finally { if (!dead) { busy = false; lastAct = Date.now(); } }
      };
      const crown = btn => {
        if (busy) return;
        if (api.owns(CROWN)) { me.say("I already have a Flower Crown! So pretty.", 1800); return; }
        if (!api.buyItem(CROWN, PRICE.crown, btn)) { me.say("Not enough coins for the crown!", 1600); return; }
        closePanel(); api.sfx("fanfare"); api.confetti(...meTop(), 24);
        api.toast("Flower Crown added to your closet! 🌸");
        me.say("A Flower Crown! I'm the Park Princess! Wear it at home!", 2600); me.hop();
      };
      const standPanel = () => {
        const has = api.owns(CROWN);
        openPanel("🎈 Balloon Stand", "Float up with a balloon, or buy a crown to keep!", BALLOONS.map(([n, c]) => ({ ico: `<span style="display:inline-block;width:18px;height:26px">${ART.balloon(c)}</span>`, label: `${PRICE.balloon}🪙`, sub: n, cls: "white", fn: balloon(n, c) }))
          .concat([{ ico: "🌸", label: has ? "Owned" : `${PRICE.crown}🪙`, sub: "Flower Crown", cls: has ? "green" : "pink", fn: crown }]));
      };
      $(".pk-stand").onclick = shopTap(standPanel);

      /* picnic */
      const picnic = async btn => {
        if (busy) return;
        if (!api.buy({ name: "Picnic lunch", price: PRICE.picnic, ico: "🧺", food: 25, joy: 10 }, btn)) { me.say("Not enough coins for a picnic!", 1600); return; }
        closePanel(); busy = true;
        const bits = [];
        try {
          const b = $(".pk-blanket"); const [bx, by] = pctOf(b);
          await walk(bx + 16, by + 1); me.face("left");
          ["🥪", "🍉", "🥕", "🧃"].forEach((f, i) => { const s = document.createElement("div"); s.className = "pk-spread"; s.textContent = f; s.style.left = (bx - 9 + i * 5.5) + "%"; s.style.top = (by - 3 + (i % 2) * 2) + "%"; s.style.animationDelay = i * .12 + "s"; el.appendChild(s); bits.push(s); });
          api.sfx("sparkle"); me.say("A whole picnic? For ME?!", 1600);
          await wait(800);
          await me.eat("🥕"); bits[2].remove();
          await me.eat("🍉"); bits[1].remove();
          api.sfx("burp"); me.say("*burp* Pardon me. Watermelon bubbles.", 1800);
          await wait(1200);
          me.mood("sleepy"); me.say("So full... nap on the blanket...", 1800);
          await wait(1600); me.mood("happy");
          api.hearts(...meTop(), 6);
        } finally { bits.forEach(s => s.remove()); if (!dead) { busy = false; lastAct = Date.now(); } }
      };
      $(".pk-blanket").onclick = shopTap(() => openPanel("🧺 Picnic Lunch", "Sandwich, watermelon, carrots & juice. Yum!", [{ ico: "🧺", label: `${PRICE.picnic}🪙`, sub: "Picnic lunch", cls: "green", fn: picnic }]));

      /* tap on empty grass: walk there */
      el.addEventListener("click", e => {
        if (busy || e.target.closest("button")) return;
        closePanel();
        const R = root.getBoundingClientRect(), x = (e.clientX - R.left) / R.width * 100, y = (e.clientY - R.top) / R.height * 100;
        if (y < 52) return;
        busy = true; lastAct = Date.now();
        walk(x, Math.min(96, y)).then(() => { if (!dead) { busy = false; if (Math.random() < .35) me.say(pick(IDLE), 2200); } });
      });

      /* ---------- idle ---------- */
      api.every(() => {
        if (busy || panel || Date.now() - lastAct < 5000) return;
        const r = Math.random();
        if (r < .35) { busy = true; walk(rnd(30, 72), rnd(76, 90)).then(() => { if (!dead) busy = false; }); }
        else if (r < .55) { me.face(Math.random() < .5 ? "left" : "right"); me.say("sniff sniff 👃", 1400); me.wiggle(); }
        else if (r < .7) { me.hop(); api.sfx("wheek"); }
        else me.say(pick(IDLE).replace("I ", "I ").replace(/^/, ""), 2600);
        lastAct = Date.now() - 1500;
      }, 3000);

      api.later(() => me.say(`Wheek! ${name} loves the park! Tap anything!`, 2800), 400);

      return {
        destroy() {
          dead = true;
          rafs.forEach(id => cancelAnimationFrame(id)); rafs.clear();
          window.removeEventListener("resize", onResize);
          el.remove();
        },
      };
    },
  });
})();
