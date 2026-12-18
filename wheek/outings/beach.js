/* Wheek World outing: Wheeky Beach.
   A day at the seaside: rolling waves, gulls, crabs, a lighthouse, a lemonade stand and other guineas
   sunbathing and playing ball. Free fun: build a sandcastle (wave washes it away, or plant a flag),
   splash in the waves, dig a hole, get buried in sand, chase a crab, float on a swim ring, collect shells.
   Paid: lemonade stand treats, a surf ride, sunscreen, a Floppy Sun Hat. Daily find: one rare shell. */
(function () {
  "use strict";
  const C = "o-beach";
  const INK = "#2b1640";
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[(Math.random() * a.length) | 0];

  /* ---------- art ---------- */
  const SUN = artSwap("beach.sun", `<svg viewBox="-60 -60 120 120"><g class="rays">${Array.from({ length: 12 }, (_, i) => `<path d="M-6 -40L0 -56L6 -40Z" fill="#ffb21e" stroke="${INK}" stroke-width="3" stroke-linejoin="round" transform="rotate(${i * 30})"/>`).join("")}</g>
    <circle r="34" fill="#ffd84d" stroke="${INK}" stroke-width="4"/><circle cx="-12" cy="-4" r="4" fill="${INK}"/><circle cx="12" cy="-4" r="4" fill="${INK}"/>
    <path d="M-13 9Q0 21 13 9" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-20" cy="8" r="5" fill="#ff8fc7" opacity=".7"/><circle cx="20" cy="8" r="5" fill="#ff8fc7" opacity=".7"/></svg>`);
  const CLOUD = artSwap("beach.cloud", `<svg viewBox="0 0 120 56"><path d="M18 50C2 50 2 30 18 30C16 14 40 8 48 20C54 4 82 4 86 22C102 16 116 30 106 42C114 50 106 54 100 50Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`);
  const GULL = artSwap("beach.gull", `<svg viewBox="0 0 60 30"><g class="wing"><path d="M4 12Q16 0 30 14Q44 0 56 12" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g><ellipse cx="30" cy="16" rx="7" ry="5" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M36 15L42 16L36 18Z" fill="#ff9f43"/></svg>`);
  const LIGHTHOUSE = artSwap("beach.lighthouse", `<svg viewBox="0 0 80 200" preserveAspectRatio="xMidYMax meet">
    <path d="M0 200C2 176 14 168 28 172C36 160 58 162 62 174C74 170 82 184 80 200Z" fill="#9a8fb0" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M24 176L30 60H52L58 176Z" fill="#fffdf8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M27.5 128L29 100H53L54.6 128Z M25.8 162L26.8 146H55.4L56.2 162Z M30 82L30.6 70H51.4L52 82Z" fill="#ff5a5f"/>
    <path d="M24 176L30 60H52L58 176Z" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="35" y="140" width="12" height="20" rx="6" fill="#5fd3ff" stroke="${INK}" stroke-width="3"/>
    <rect x="26" y="54" width="30" height="8" rx="3" fill="#3a2a52" stroke="${INK}" stroke-width="3"/>
    <rect x="31" y="34" width="20" height="20" fill="#ffe680" stroke="${INK}" stroke-width="4" class="lamp"/>
    <path d="M27 34L41 18L55 34Z" fill="#ff5a5f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="41" cy="15" r="4" fill="${INK}"/></svg>`);
  const BOAT = artSwap("beach.boat", `<svg viewBox="0 0 70 60"><path d="M34 6L34 44L8 44Z" fill="#fffdf8" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M38 12L38 44L58 44Z" fill="#ff8fc7" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M4 46H66L58 56H12Z" fill="#ff9f43" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/></svg>`);
  const scallop = (fill, stroke) => `<svg viewBox="0 0 400 24" preserveAspectRatio="none"><path d="M0 12${Array.from({ length: 16 }, (_, i) => ` Q${i * 25 + 12.5} 0 ${i * 25 + 25} 12`).join("")} L400 24 L0 24Z" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="3"` : ""}/></svg>`;
  const UMBRELLA = artSwap("beach.umbrella", `<svg viewBox="0 0 120 130"><path d="M58 30L66 128" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <path d="M6 46Q56 -14 114 36Q100 30 88 40Q76 30 60 40Q46 32 34 44Q20 36 6 46Z" fill="#ff5a5f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M60 40Q58 10 58 8Q80 12 88 40Q76 30 60 40Z M34 44Q36 14 58 8Q40 20 34 44Z" fill="#fffdf8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="58" cy="7" r="5" fill="#ffd84d" stroke="${INK}" stroke-width="3"/></svg>`);
  const TOWEL = artSwap("beach.towel", `<svg viewBox="0 0 140 40" preserveAspectRatio="none"><path d="M8 6H132L138 34H2Z" fill="#5fd3ff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M30 6L28 34M58 6L57 34M86 6L87 34M112 6L115 34" stroke="#fffdf8" stroke-width="8"/><path d="M8 6H132L138 34H2Z" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`);
  const SURFBOARD = artSwap("beach.surfboard", `<svg viewBox="0 0 40 140"><path d="M20 4C38 30 36 110 20 136C4 110 2 30 20 4Z" fill="#ff9f43" stroke="${INK}" stroke-width="4"/><path d="M20 10V130" stroke="#fffdf8" stroke-width="5"/><path d="M8 60H32M8 66H32" stroke="#ff5a5f" stroke-width="4"/></svg>`);
  const BOARD_FLAT = `<svg viewBox="0 0 140 30"><path d="M4 15C30 2 110 2 136 15C110 28 30 28 4 15Z" fill="#ff9f43" stroke="${INK}" stroke-width="4"/><path d="M10 15H130" stroke="#fffdf8" stroke-width="4"/><path d="M60 6V24M66 6V24" stroke="#ff5a5f" stroke-width="4"/></svg>`;
  const STAND = artSwap("beach.stand", `<svg viewBox="0 0 150 150">
    <path d="M14 60V146M136 60V146" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M6 64Q75 30 144 64V72H6Z" fill="#ffd84d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M6 72Q16 86 30 72Q44 86 58 72Q72 86 86 72Q100 86 114 72Q128 86 144 72" fill="#ffd84d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M30 72Q44 86 58 72Z M86 72Q100 86 114 72Z" fill="#fffdf8"/>
    <rect x="10" y="102" width="130" height="44" rx="4" fill="#f4b76a" stroke="${INK}" stroke-width="4"/>
    <path d="M10 117H140M10 132H140" stroke="#c98a3e" stroke-width="3"/>
    <rect x="34" y="106" width="82" height="22" rx="10" fill="#fffdf8" stroke="${INK}" stroke-width="3"/>
    <text x="75" y="122" text-anchor="middle" font-family="Bagel Fat One, Arial Rounded MT Bold, sans-serif" font-size="14" fill="${INK}">LEMONADE</text>
    <path d="M24 102V84Q24 78 30 78H44Q50 78 50 84V102Z" fill="#fff59a" stroke="${INK}" stroke-width="3.5" opacity=".95"/><path d="M50 86Q58 88 50 96" stroke="${INK}" stroke-width="3" fill="none"/>
    <circle cx="70" cy="94" r="8" fill="#ffe14d" stroke="${INK}" stroke-width="3"/><circle cx="86" cy="96" r="6" fill="#ffe14d" stroke="${INK}" stroke-width="3"/>
    <path d="M100 102L108 80L124 80L132 102Z" fill="#ff7a7a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M104 100L110 84H122L128 100Z" fill="#7be04a"/><circle cx="112" cy="94" r="2" fill="${INK}"/><circle cx="119" cy="90" r="2" fill="${INK}"/></svg>`);
  const BUCKET = artSwap("beach.bucket", `<svg viewBox="0 0 90 80"><path d="M50 8L74 40" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M68 34L84 52L74 60L62 42Z" fill="#7be04a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M10 30H52L46 76H16Z" fill="#5fd3ff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M10 30Q31 4 52 30" stroke="${INK}" stroke-width="3.5" fill="none"/><path d="M12 42H50" stroke="#fffdf8" stroke-width="5"/></svg>`);
  const MOUND = artSwap("beach.mound", `<svg viewBox="0 0 120 50"><path d="M4 48C14 20 40 8 60 8S106 20 116 48Z" fill="#f2cf86" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="40" cy="30" r="2.5" fill="#d9ad5c"/><circle cx="70" cy="22" r="2.5" fill="#d9ad5c"/><circle cx="86" cy="36" r="2.5" fill="#d9ad5c"/></svg>`);
  const CURL = `<svg viewBox="0 0 200 90"><path d="M0 90C40 88 70 80 96 56C118 34 140 10 168 10C190 10 200 28 190 42C182 52 168 48 166 40C164 32 150 30 144 44C136 62 156 82 200 90Z" fill="#a6ecff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M150 14C168 6 196 14 192 36C186 28 176 30 170 38C164 26 158 18 150 14Z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M20 84Q60 76 88 58M110 40Q124 26 140 20" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
  const BURY = `<svg viewBox="0 0 140 46"><path d="M2 44C10 30 24 26 34 24C44 10 96 10 106 24C116 26 130 30 138 44Z" fill="#f2cf86" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="46" cy="30" r="2.5" fill="#d9ad5c"/><circle cx="78" cy="22" r="2.5" fill="#d9ad5c"/><circle cx="98" cy="34" r="2.5" fill="#d9ad5c"/><path d="M56 18Q70 12 84 18" stroke="#fff3cf" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
  const RING = artSwap("beach.ring", `<svg viewBox="0 0 100 60"><ellipse cx="50" cy="30" rx="46" ry="25" fill="#ff8fc7" stroke="${INK}" stroke-width="4"/><ellipse cx="50" cy="28" rx="22" ry="10" fill="#c58a3c" stroke="${INK}" stroke-width="3.5"/>
    <path d="M14 18Q10 30 16 42M86 18Q90 30 84 42M50 5V3M50 55V53" stroke="#fffdf8" stroke-width="9" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="30" rx="46" ry="25" fill="none" stroke="${INK}" stroke-width="4"/></svg>`);
  const RING_FRONT = `<svg viewBox="0 0 100 40"><path d="M4 10C4 26 24 36 50 36S96 26 96 10C88 18 70 22 50 22S12 18 4 10Z" fill="#ff8fc7" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M14 20Q18 26 24 28M76 28Q82 26 86 20" stroke="#fffdf8" stroke-width="7" stroke-linecap="round" fill="none"/></svg>`;
  const SUNSCREEN = artSwap("beach.sunscreen", `<svg viewBox="0 0 50 80"><rect x="18" y="2" width="14" height="12" rx="3" fill="#ff9f43" stroke="${INK}" stroke-width="3.5"/><path d="M8 18Q8 12 14 12H36Q42 12 42 18V72Q42 78 36 78H14Q8 78 8 72Z" fill="#fffdf8" stroke="${INK}" stroke-width="4"/>
    <circle cx="25" cy="38" r="10" fill="#ffd84d" stroke="${INK}" stroke-width="3"/><text x="25" y="66" text-anchor="middle" font-family="Arial Rounded MT Bold, sans-serif" font-weight="900" font-size="11" fill="${INK}">SPF</text></svg>`);
  const CRAB = artSwap("beach.crab", `<svg viewBox="0 0 80 54"><g class="legs" stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M22 36L8 46M24 40L14 52M58 36L72 46M56 40L66 52"/></g>
    <path d="M18 22L6 8M62 22L74 8" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M2 10Q4 0 12 4L8 10Z M78 10Q76 0 68 4L72 10Z" fill="#ff5a5f" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <ellipse cx="40" cy="32" rx="24" ry="15" fill="#ff5a5f" stroke="${INK}" stroke-width="4"/><path d="M32 18V10M48 18V10" stroke="${INK}" stroke-width="3.5"/><circle cx="32" cy="9" r="5" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="48" cy="9" r="5" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="33" cy="9" r="2" fill="${INK}"/><circle cx="49" cy="9" r="2" fill="${INK}"/>
    <path d="M34 34Q40 39 46 34" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`);
  const SHELLS = [
    `<svg viewBox="0 0 60 50"><path d="M30 46L6 22Q8 4 30 4Q52 4 54 22Z" fill="#ffb3d1" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M30 44V8M30 44L16 10M30 44L44 10M30 44L8 20M30 44L52 20" stroke="${INK}" stroke-width="2.5"/><rect x="22" y="42" width="16" height="6" rx="3" fill="#ffb3d1" stroke="${INK}" stroke-width="3"/></svg>`,
    `<svg viewBox="0 0 60 50"><path d="M6 36C6 14 30 4 46 12C58 18 56 34 46 38C38 42 28 38 28 30C28 24 36 22 38 28" fill="#ffd9a0" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M6 36Q20 46 40 42" stroke="${INK}" stroke-width="4" fill="#ffd9a0"/></svg>`,
    `<svg viewBox="0 0 60 50"><path d="M4 30L30 6L56 30L44 44H16Z" fill="#c7b3ff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M16 26L30 14L44 26M22 36H38" stroke="${INK}" stroke-width="2.5" fill="none"/></svg>`,
  ];
  const RARE = artSwap("beach.rare", `<svg viewBox="0 0 120 120"><defs><linearGradient id="${C}-rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8fc7"/><stop offset=".35" stop-color="#ffd84d"/><stop offset=".7" stop-color="#7be04a"/><stop offset="1" stop-color="#5fd3ff"/></linearGradient></defs>
    <path d="M60 8C88 22 104 52 98 80C94 98 76 112 60 112C44 112 26 98 22 80C16 52 32 22 60 8Z" fill="url(#${C}-rg)" stroke="${INK}" stroke-width="5"/>
    <path d="M60 14C52 40 50 80 60 108M60 14C70 40 76 80 74 106M60 14C46 40 40 80 46 106M60 14C80 44 90 74 86 98M60 14C40 44 30 74 34 98" stroke="${INK}" stroke-width="3" fill="none"/><circle cx="46" cy="34" r="7" fill="#fff" opacity=".8"/></svg>`);
  const STAR = `<svg viewBox="0 0 20 20"><path d="M10 0L12.5 7.5L20 10L12.5 12.5L10 20L7.5 12.5L0 10L7.5 7.5Z" fill="#fff8b0" stroke="${INK}" stroke-width="1.5"/></svg>`;
  const BALL = artSwap("beach.ball", `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#fffdf8" stroke="${INK}" stroke-width="3.5"/><path d="M20 3A17 17 0 0 1 36 14L20 20Z" fill="#ff5a5f"/><path d="M36 26A17 17 0 0 1 20 37L20 20Z" fill="#5fd3ff"/><path d="M8 32A17 17 0 0 1 4 14L20 20Z" fill="#ffd84d"/><circle cx="20" cy="20" r="17" fill="none" stroke="${INK}" stroke-width="3.5"/><circle cx="20" cy="20" r="3" fill="${INK}"/></svg>`);

  function castleSVG(st, flag) {
    const S = "#f2cf86", D = "#d9ad5c", sw = `stroke="${INK}" stroke-width="4" stroke-linejoin="round"`;
    let s = `<svg viewBox="0 0 120 110">`;
    if (flag && st >= 4) s += `<path d="M60 26V2" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M62 2L84 9L62 16Z" fill="#ff5a5f" ${sw} class="flag"/>`;
    if (st <= 0) s += `<path d="M28 108C34 96 50 92 60 92S86 96 92 108Z" fill="${S}" ${sw}/>`;
    if (st >= 1) s += `<path d="M14 108C16 88 34 78 60 78S104 88 106 108Z" fill="${S}" ${sw}/>`;
    if (st >= 2) s += `<path d="M44 82V52H76V82Z" fill="${S}" ${sw}/><path d="M44 52V44H50V50H56V44H64V50H70V44H76V52Z" fill="${S}" ${sw}/><path d="M54 82V70Q60 62 66 70V82Z" fill="${INK}"/>`;
    if (st >= 3) s += `<path d="M18 92V64H36V92Z M84 92V64H102V92Z" fill="${S}" ${sw}/><path d="M18 64V58H23V62H31V58H36V64Z M84 64V58H89V62H97V58H102V64Z" fill="${S}" ${sw}/><circle cx="27" cy="76" r="3" fill="${D}"/><circle cx="93" cy="76" r="3" fill="${D}"/>`;
    if (st >= 4) s += `<path d="M50 44L60 26L70 44Z" fill="${S}" ${sw}/><path d="M17 58L27 44L37 58Z M83 58L93 44L103 58Z" fill="#ff8fc7" ${sw}/><circle cx="46" cy="96" r="4" fill="#ffb3d1" stroke="${INK}" stroke-width="2"/><circle cx="76" cy="98" r="3.5" fill="#c7b3ff" stroke="${INK}" stroke-width="2"/>`;
    return st >= 4 ? artSwap("beach.castle", s + `</svg>`) : s + `</svg>`;
  }

  const FINDS = [["🧦", "an old sock!", "It smells like... adventure."], ["🦆", "a rubber duck!", "Quack? I mean WHEEK!"], ["🥒", "a pickle?!", "Who buries a PICKLE?"], ["🗝️", "a tiny key!", "It opens... nothing. Cool."], ["🦴", "a dino bone!", "Okay it's a stick. Still cool."], ["🩴", "one flip-flop!", "Where's the other one?!"], ["🥄", "a spoon!", "For eating sand soup."], ["🧸", "a soggy teddy!", "He needs a bath. Like me."]];
  const IDLE = ["The sea is SO big. Is it soup?", "I smell salty snacks...", "Sand in my toes. All my toes.", "Wheek! A seagull looked at me!", "Can I lick the ocean?", "This is the best day EVER.", "Crabs walk sideways. Rude.", "I'm a beach potato now."];

  const CSS = `
.${C}{position:absolute;inset:0;overflow:hidden;font-family:var(--body);color:${INK};touch-action:manipulation;-webkit-user-select:none;user-select:none;
  background:linear-gradient(#7fd4ff 0%,#bfeaff 22%,#e8f9ff 31%,#e8f9ff 31.2%,#2fb4e6 31.4%,#36bde8 40%,#58cdee 50%,#f0d28c 56%,#e9c47a 62%,#f6dc9c 63%,#f9e3ad 100%)}
.${C} *{box-sizing:border-box}
.${C} .abs{position:absolute}
.${C} button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.${C} .hot{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-width:48px;min-height:48px;z-index:5}
.${C} .hot svg{display:block;width:100%;height:auto;overflow:visible}
.${C} .hot:active .art{transform:scale(.92)}
.${C} .art{transition:transform .15s;width:100%;position:relative}
.${C} .chip{display:inline-flex;align-items:center;gap:3px;white-space:nowrap;background:#fffdf8;border:2.5px solid ${INK};border-radius:99px;padding:1px 8px;font-weight:800;font-size:12px;line-height:1.3;box-shadow:0 2px 0 ${INK};margin-top:-2px;position:relative;z-index:1}
.${C} .chip.pay{background:#ffd84d}
.${C} .chip.own{background:#7be04a}
.${C} .nope{animation:${C}-nope .4s}
@keyframes ${C}-nope{20%{transform:translate(calc(-50% - 6px),-100%)}40%{transform:translate(calc(-50% + 6px),-100%)}60%{transform:translate(calc(-50% - 4px),-100%)}80%{transform:translate(calc(-50% + 3px),-100%)}}
.${C} .menu .nope{animation:${C}-nope2 .4s}
@keyframes ${C}-nope2{25%{transform:translateX(-6px)}50%{transform:translateX(6px)}75%{transform:translateX(-3px)}}
/* sky */
.${C} .sun{left:55%;top:11%;width:calc(var(--u)*17);height:calc(var(--u)*17)}
.${C} .sun .rays{animation:${C}-spin 30s linear infinite}
.${C} .cloud{width:calc(var(--u)*22);animation:${C}-drift 46s linear infinite;opacity:.95}
.${C} .cloud.c2{width:calc(var(--u)*15);animation-duration:64s;animation-delay:-30s}
@keyframes ${C}-drift{from{left:-30%}to{left:110%}}
.${C} .gull{width:calc(var(--u)*9);animation:${C}-gull 17s linear infinite}
.${C} .gull .wing{animation:${C}-flap .35s ease-in-out infinite alternate;transform-origin:50% 50%}
.${C} .gull.g2{animation-duration:23s;animation-delay:-9s;transform:scale(.75)}
@keyframes ${C}-gull{0%{left:-12%;margin-top:0}25%{margin-top:-14px}50%{margin-top:6px}75%{margin-top:-8px}100%{left:110%;margin-top:0}}
@keyframes ${C}-flap{to{transform:scaleY(-.6)}}
@keyframes ${C}-spin{to{transform:rotate(360deg)}}
.${C} .lh{right:0;top:7%;width:calc(var(--u)*18);height:28%;z-index:2}
.${C} .lh svg{width:100%;height:100%}
.${C} .lh .lamp{animation:${C}-lamp 2.4s ease-in-out infinite}
@keyframes ${C}-lamp{50%{fill:#fff}}
.${C} .beam{right:calc(var(--u)*9);top:calc(7% + var(--u)*2.5);width:calc(var(--u)*46);height:calc(var(--u)*9);transform-origin:100% 50%;background:linear-gradient(270deg,rgba(255,245,160,.85),rgba(255,245,160,0));clip-path:polygon(0 0,100% 42%,100% 58%,0 100%);animation:${C}-beam 4.8s ease-in-out infinite;z-index:1}
@keyframes ${C}-beam{0%,100%{transform:rotate(-6deg);opacity:.2}50%{transform:rotate(8deg);opacity:.9}}
/* sea */
.${C} .boat{top:25%;width:calc(var(--u)*12);animation:${C}-boat 60s linear infinite}
@keyframes ${C}-boat{from{left:105%}to{left:-15%}}
.${C} .boat svg{animation:${C}-bob 2.2s ease-in-out infinite}
@keyframes ${C}-bob{50%{transform:translateY(3px) rotate(3deg)}}
.${C} .wv{left:-10%;width:220%;height:3%;animation:${C}-wv 9s linear infinite;opacity:.55}
.${C} .wv svg{width:100%;height:100%;display:block}
.${C} .wv.w2{animation-duration:12s;animation-direction:reverse;opacity:.4}
@keyframes ${C}-wv{from{transform:translateX(0)}to{transform:translateX(-45.45%)}}
.${C} .sea-tap{left:0;right:22%;top:32%;height:21%;z-index:3}
.${C} .wash{left:-5%;width:110%;top:49%;height:6%;z-index:3;animation:${C}-wash 5.2s ease-in-out infinite;pointer-events:none}
.${C} .wash .f{position:absolute;inset:0;animation:${C}-wv 7s linear infinite;width:220%}
.${C} .wash svg{width:100%;height:100%;display:block}
@keyframes ${C}-wash{0%,100%{transform:translateY(-40%)}50%{transform:translateY(55%)}}
.${C} .wet{left:0;right:0;top:53%;height:9%;background:linear-gradient(rgba(150,110,40,.18),rgba(150,110,40,0));animation:${C}-wet 5.2s ease-in-out infinite;pointer-events:none}
@keyframes ${C}-wet{0%,100%{opacity:.5}50%{opacity:1}}
.${C} .npc{pointer-events:none;z-index:4}
.${C} .npc svg{display:block;width:100%;height:auto}
.${C} .swim{width:calc(var(--u)*13);height:calc(var(--u)*10.5);overflow:hidden;animation:${C}-bob 2.6s ease-in-out infinite}
.${C} .swim::after{content:"";position:absolute;left:-10%;right:-10%;bottom:0;height:22%;background:#58cdee;border-top:3px solid #e8fbff;border-radius:50% 50% 0 0/60% 60% 0 0}
.${C} .swimring{width:calc(var(--u)*16);animation:${C}-bob 3.1s ease-in-out infinite}
.${C} .swimring .rf{position:absolute;left:-4%;width:108%;bottom:-8%}
.${C} .drop{position:absolute;width:7px;height:9px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:#d8f6ff;border:2px solid ${INK};pointer-events:none;z-index:9}
.${C} .splashy i{position:absolute;width:6px;height:6px;border-radius:50%;background:#e8fbff;border:2px solid ${INK};animation:${C}-spl 1.1s ease-out infinite}
.${C} .splashy i:nth-child(2){animation-delay:.35s;left:70%}.${C} .splashy i:nth-child(3){animation-delay:.7s;left:30%}
@keyframes ${C}-spl{0%{transform:translate(0,0);opacity:1}100%{transform:translate(var(--sx,10px),-26px);opacity:0}}
/* ball game */
.${C} .ballzone{z-index:4;pointer-events:none}
.${C} .bp{position:absolute;bottom:0;width:calc(var(--u)*11)}
.${C} .bp svg{display:block;width:100%;height:auto}
.${C} .bp.l{left:0;animation:${C}-hopA 3.2s ease-out infinite}
.${C} .bp.r{right:0;animation:${C}-hopA 3.2s ease-out infinite;animation-delay:-1.6s}
@keyframes ${C}-hopA{0%,12%,100%{transform:translateY(0)}5%{transform:translateY(-8px)}}
.${C} .ballx{position:absolute;left:calc(var(--u)*8);right:calc(var(--u)*8);bottom:calc(var(--u)*8);height:0}
.${C} .ballx .bx{position:absolute;left:0;width:calc(var(--u)*7);animation:${C}-bx 3.2s ease-in-out infinite}
.${C} .ballx .by{animation:${C}-by 1.6s infinite}
.${C} .ballx .by svg{display:block;width:100%;animation:${C}-spin 1s linear infinite}
@keyframes ${C}-bx{0%,100%{left:0}50%{left:calc(100% - var(--u)*7)}}
@keyframes ${C}-by{0%{transform:translateY(-50%);animation-timing-function:cubic-bezier(.2,.7,.4,1)}50%{transform:translateY(calc(-50% - var(--u)*11));animation-timing-function:cubic-bezier(.6,0,.8,.3)}100%{transform:translateY(-50%)}}
/* beach stuff */
.${C} .umb{width:calc(var(--u)*20);z-index:3;pointer-events:none}
.${C} .towel{width:calc(var(--u)*27);height:calc(var(--u)*7);z-index:3;pointer-events:none}
.${C} .towel svg{width:100%;height:100%}
.${C} .sleeper{width:calc(var(--u)*13);z-index:4;pointer-events:none}
.${C} .sleeper svg{display:block;width:100%;height:auto;animation:${C}-breathe 3s ease-in-out infinite;transform-origin:50% 100%}
@keyframes ${C}-breathe{50%{transform:scale(1.03,.97)}}
.${C} .zz{font-weight:900;font-size:calc(var(--u)*4);z-index:4;pointer-events:none;animation:${C}-zz 3s ease-out infinite}
@keyframes ${C}-zz{0%{transform:translate(0,0);opacity:0}20%{opacity:1}100%{transform:translate(12px,-26px);opacity:0}}
.${C} .shades{font-size:calc(var(--u)*5);z-index:4;pointer-events:none}
.${C} .stand{width:calc(var(--u)*34)}
.${C} .board{width:calc(var(--u)*8.5)}
.${C} .board .art{transform:rotate(-8deg)}
.${C} .bucket{width:calc(var(--u)*17)}
.${C} .mound{width:calc(var(--u)*19)}
.${C} .ring{width:calc(var(--u)*17)}
.${C} .scr{width:calc(var(--u)*10)}
.${C} .hat{width:calc(var(--u)*15)}
.${C} .hat .art{display:flex;justify-content:center;font-size:calc(var(--u)*9);line-height:1}
.${C} .hat .art svg,.${C} .hat .art img{width:calc(var(--u)*11);height:calc(var(--u)*11)}
.${C} .castle{width:calc(var(--u)*22)}
.${C} .castle .art svg .flag{animation:${C}-flag .5s ease-in-out infinite alternate;transform-origin:62px 9px}
@keyframes ${C}-flag{to{transform:scaleX(.8) skewY(4deg)}}
.${C} .castle.grow .art{animation:${C}-grow .35s cubic-bezier(.2,1.6,.4,1)}
@keyframes ${C}-grow{0%{transform:scale(1.15,.8)}100%{transform:scale(1)}}
.${C} .castle.crumble .art{animation:${C}-crumble 1s ease-in forwards;transform-origin:50% 100%}
@keyframes ${C}-crumble{40%{transform:scale(1.1,.7)}100%{transform:scale(1.2,.25);opacity:.5}}
.${C} .flagbtn{position:absolute;left:50%;top:-6px;transform:translate(-50%,-100%);z-index:6;font-size:15px;padding:4px 10px;min-height:44px;background:#ffd84d;border:3px solid ${INK};border-radius:14px;box-shadow:0 3px 0 ${INK};font-weight:900;animation:${C}-pulse .8s ease-in-out infinite alternate}
@keyframes ${C}-pulse{to{transform:translate(-50%,-100%) scale(1.08)}}
.${C} .bigwave{left:-6%;width:50%;top:50%;height:16%;z-index:6;pointer-events:none;opacity:0;transform-origin:50% 0}
.${C} .bigwave svg{width:100%;height:100%;display:block}
.${C} .bigwave.go{animation:${C}-big 2s ease-in-out}
@keyframes ${C}-big{0%{opacity:0;transform:scaleY(.1)}15%{opacity:1}35%,55%{opacity:1;transform:scaleY(1)}100%{opacity:0;transform:scaleY(.15)}}
.${C} .shell{width:calc(var(--u)*13);min-width:48px;z-index:5;transition:opacity .3s}
.${C} .shell .art{width:calc(var(--u)*8);min-width:30px}
.${C} .shell.gone{opacity:0;pointer-events:none}
.${C} .shell .tw{position:absolute;width:14px;top:-6px;right:-4px;animation:${C}-tw 1.4s ease-in-out infinite}
@keyframes ${C}-tw{0%,100%{transform:scale(.4) rotate(0);opacity:.3}50%{transform:scale(1.1) rotate(45deg);opacity:1}}
.${C} .crab{width:calc(var(--u)*12);min-width:48px;z-index:6;transition-property:left;transition-timing-function:ease-in-out}
.${C} .crab.walk .legs{animation:${C}-legs .14s linear infinite alternate}
.${C} .crab.walk .art{animation:${C}-scut .28s ease-in-out infinite alternate}
@keyframes ${C}-legs{to{transform:translateX(3px)}}
@keyframes ${C}-scut{to{transform:translateY(-2px) rotate(3deg)}}
.${C} .crab.hide{pointer-events:none}
.${C} .crab.hide .art{transform:scale(.1);opacity:0;transition:transform .3s,opacity .3s}
.${C} .hole{width:calc(var(--u)*16);height:calc(var(--u)*5);border-radius:50%;background:radial-gradient(#8a6326,#b88a45 70%);border:3px solid ${INK};transform:translate(-50%,-50%) scale(0);transition:transform .4s cubic-bezier(.2,1.5,.4,1);z-index:4;pointer-events:none}
.${C} .hole.on{transform:translate(-50%,-50%) scale(1)}
.${C} .found{font-size:calc(var(--u)*13);z-index:12;transform:translate(-50%,-50%);pointer-events:none;animation:${C}-found 2.2s cubic-bezier(.2,1.5,.4,1) forwards;filter:drop-shadow(0 4px 0 rgba(43,22,64,.3))}
@keyframes ${C}-found{0%{transform:translate(-50%,40%) scale(.2)}25%{transform:translate(-50%,-120%) scale(1.25)}80%{transform:translate(-50%,-110%) scale(1);opacity:1}100%{transform:translate(-50%,-130%) scale(.8);opacity:0}}
.${C} .pt{position:absolute;border-radius:50%;border:2px solid ${INK};pointer-events:none;z-index:10;animation:${C}-pt var(--d,.8s) cubic-bezier(.2,.6,.5,1) forwards}
@keyframes ${C}-pt{0%{transform:translate(-50%,-50%)}45%{transform:translate(calc(-50% + var(--dx)*.6),calc(-50% + var(--dy)))}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy)*.2 + 30px));opacity:0}}
.${C} .follow{position:absolute;pointer-events:none;transform:translate(-50%,-50%)}
.${C} .follow svg{display:block;width:100%;height:auto}
.${C} .sandpile{z-index:9;transform:translate(-50%,-100%);transition:transform .4s cubic-bezier(.2,1.4,.4,1)}
.${C} .sandpile.pop{transform:translate(-50%,-100%) scale(1.4,.1);opacity:0;transition:transform .35s,opacity .35s}
.${C} .surfcurl{z-index:7;transform:translate(-50%,-100%) scaleY(.2);transform-origin:50% 100%;opacity:0;transition:transform .5s}
.${C} .surfcurl.on{opacity:1;transform:translate(-50%,-100%) scaleY(1);transition:transform .5s cubic-bezier(.2,1.4,.4,1),left 0s,top 0s}
.${C}.swimming .out-actor svg{clip-path:inset(0 0 var(--sub,38%) 0);animation:${C}-bob 1.4s ease-in-out infinite}
.${C}.surfing .out-actor svg{animation:${C}-surf .5s ease-in-out infinite alternate}
@keyframes ${C}-surf{from{transform:rotate(-8deg) translateY(0)}to{transform:rotate(5deg) translateY(-6px)}}
.${C}.screen .out-actor{filter:drop-shadow(0 6px 0 rgba(43,22,64,.18)) brightness(1.15) saturate(.8)}
.${C}.buried .out-actor svg{clip-path:inset(0 0 18% 0)}
.${C} .sheen{position:absolute;pointer-events:none;z-index:11;font-size:20px;animation:${C}-tw 1s ease-in-out 3}
/* menu + reveal */
.${C} .menu{left:8px;right:8px;bottom:8px;z-index:15;background:#fffdf8;border:4px solid ${INK};border-radius:22px;box-shadow:0 6px 0 ${INK};padding:10px 12px 12px;max-width:420px;margin:0 auto;animation:${C}-up .3s cubic-bezier(.2,1.4,.4,1)}
@keyframes ${C}-up{from{transform:translateY(110%)}}
.${C} .menu h3{margin:0 0 8px;font-family:var(--display);font-weight:400;font-size:21px;text-align:center;line-height:1.1}
.${C} .menu .items{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
.${C} .menu .it{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;min-height:96px;border:3px solid ${INK};border-radius:16px;background:#fff6c4;box-shadow:0 4px 0 ${INK};font-weight:800;font-size:13px;line-height:1.15;text-align:center}
.${C} .menu .it:active{transform:translateY(3px);box-shadow:0 1px 0 ${INK}}
.${C} .menu .it .e{font-size:32px;line-height:1.1}
.${C} .menu .it .p{background:#ffd84d;border:2px solid ${INK};border-radius:99px;padding:0 8px;font-size:13px}
.${C} .menu .x{position:absolute;right:6px;top:4px;width:44px;height:44px;font-size:22px;font-weight:900}
.${C} .reveal{inset:0;z-index:16;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(43,22,64,.35);animation:${C}-fade .3s}
@keyframes ${C}-fade{from{opacity:0}}
.${C} .reveal .rays{position:absolute;width:min(90%,420px);aspect-ratio:1;background:repeating-conic-gradient(rgba(255,240,150,.9) 0 12deg,rgba(255,240,150,0) 12deg 30deg);border-radius:50%;animation:${C}-spin 6s linear infinite;-webkit-mask:radial-gradient(circle,#000 30%,transparent 70%);mask:radial-gradient(circle,#000 30%,transparent 70%)}
.${C} .reveal .rs{position:relative;width:min(48%,200px);animation:${C}-rpop .6s cubic-bezier(.2,1.6,.4,1)}
.${C} .reveal .rs svg{width:100%;height:auto;display:block;filter:drop-shadow(0 6px 0 rgba(43,22,64,.35))}
.${C} .reveal .rt{position:relative;margin-top:12px;background:#fffdf8;border:4px solid ${INK};border-radius:18px;box-shadow:0 5px 0 ${INK};padding:8px 16px;text-align:center;font-family:var(--display);font-size:21px;line-height:1.15}
.${C} .reveal .rt small{display:block;font-family:var(--body);font-weight:800;font-size:14px}
.${C} .reveal .st{position:absolute;width:22px;animation:${C}-tw 1.2s ease-in-out infinite}
@keyframes ${C}-rpop{from{transform:scale(.1) rotate(-30deg)}}
@media (prefers-reduced-motion:reduce){.${C} .reveal .rays,.${C} .sun .rays{animation:none}}
`;

  WW.registerOuting({
    id: "beach", name: "Wheeky Beach", icon: "🏖️", order: 4,
    blurb: "Sandcastles, splashing & lemonade",
    mount(root, api, makeActor) {
      const g = api.guinea, NAME = g.name || "Wheeky";
      const el = document.createElement("div"); el.className = C;
      const hatId = (typeof ITEM !== "undefined" && ITEM.sunhat) ? "sunhat" : null;
      const hatPrice = hatId ? (ITEM.sunhat.price || 160) : 160;
      const npc = (seed, o) => api.randomGuineaSVG(seed, o);
      const painted = typeof BD_ART !== "undefined" && BD_ART.beach;
      el.innerHTML = `<style>${CSS}${painted ? `.${C} .wv{display:none}` : ""}</style>
        ${painted ? `<div class="abs" style="left:0;right:0;top:7.8%;bottom:0;background:url(art/ico/bd-beach.webp) 0 0/100% 100%;z-index:0;pointer-events:none"></div>` : ""}
        <div class="abs sun">${SUN}</div>
        <div class="abs cloud" style="top:13%">${CLOUD}</div><div class="abs cloud c2" style="top:16%">${CLOUD}</div>
        <div class="abs gull" style="top:15%">${GULL}</div><div class="abs gull g2" style="top:20%">${GULL}</div>
        <div class="abs beam"></div>
        <div class="abs lh">${LIGHTHOUSE}</div>
        <div class="abs boat">${BOAT}</div>
        <div class="abs wv" style="top:34%">${scallop("#bff0ff")}${""}</div>
        <div class="abs wv w2" style="top:39%">${scallop("#8ee3ff")}</div>
        <div class="abs wv" style="top:44.5%;animation-duration:7s">${scallop("#c9f4ff")}</div>
        <div class="abs npc swimring" style="left:60%;top:36%">${npc(11, { size: 90, flip: true })}<div class="rf">${RING_FRONT.replace(/#ff8fc7/g, "#7be04a")}</div></div>
        <div class="abs npc swim splashy" style="left:4%;top:40%">${npc(23, { size: 90, mood: "wow" })}<i></i><i style="--sx:-12px"></i><i></i></div>
        <button class="abs sea-tap" aria-label="Splash in the waves"></button>
        <div class="abs wet"></div>
        <div class="abs wash"><div class="f">${scallop("rgba(255,255,255,.92)", INK)}</div></div>
        <div class="abs bigwave"><svg viewBox="0 0 200 100" preserveAspectRatio="none"><path d="M0 0H200C196 30 184 52 168 70Q152 86 136 74Q120 92 100 78Q80 94 62 78Q44 94 26 78Q12 90 0 80Z" fill="#58cdee" fill-opacity=".92" stroke="${INK}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M200 0C196 30 184 52 168 70Q152 86 136 74Q120 92 100 78Q80 94 62 78Q44 94 26 78Q12 90 0 80V68Q14 78 28 66Q44 80 62 66Q80 80 100 66Q120 80 136 62Q152 74 164 58C178 42 190 24 196 0Z" fill="#fff"/></svg></div>

        <div class="abs ballzone" style="left:61%;top:62%;width:calc(var(--u)*38);transform:translate(-50%,-100%);height:calc(var(--u)*24)">
          <div class="bp l">${npc(5, { size: 90 })}</div><div class="bp r">${npc(8, { size: 90, flip: true })}</div>
          <div class="ballx"><div class="bx"><div class="by">${BALL}</div></div></div></div>
        <div class="abs umb" style="left:30%;top:77%;transform:translate(-50%,-100%)">${UMBRELLA}</div>
        <div class="abs towel" style="left:26%;top:79.5%;transform:translate(-50%,-100%)">${TOWEL}</div>
        <div class="abs sleeper" style="left:21%;top:79%;transform:translate(-50%,-100%)">${npc(31, { size: 90, mood: "sleepy" })}</div>
        
        <div class="abs zz" style="left:24%;top:69%">z</div><div class="abs zz" style="left:26%;top:68%;animation-delay:-1.5s">Z</div>
        <div class="abs hole" style="left:19%;top:86%"></div>
        <button class="hot castle" style="left:13%;top:61%" data-k="castle"><div class="art">${castleSVG(0)}</div><span class="chip">🏰 Build</span></button>
        <button class="hot board" style="left:7%;top:89%" data-k="surf"><div class="art">${SURFBOARD}</div><span class="chip pay">🏄 40🪙</span></button>
        <button class="hot stand" style="left:82%;top:79%" data-k="stand"><div class="art">${STAND}</div><span class="chip pay">🍋 Snacks</span></button>
        <button class="hot bucket" style="left:22%;top:98%" data-k="dig"><div class="art">${BUCKET}</div><span class="chip">⛏️ Dig</span></button>
        <button class="hot mound" style="left:41%;top:98%" data-k="bury"><div class="art">${MOUND}</div><span class="chip">🫣 Bury</span></button>
        <button class="hot ring" style="left:60%;top:98%" data-k="ring"><div class="art">${RING}</div><span class="chip">🛟 Float</span></button>
        <button class="hot scr" style="left:76%;top:98%" data-k="screen"><div class="art">${SUNSCREEN}</div><span class="chip pay">15🪙</span></button>
        <button class="hot hat" style="left:91%;top:98%" data-k="hat"><div class="art">${hatId ? api.itemIcon(hatId) : "👒"}</div><span class="chip pay">${hatPrice}🪙</span></button>
        <button class="abs chip" data-k="splashchip" style="left:38%;top:46.5%;transform:translate(-50%,-50%);z-index:4;min-height:30px;font-size:13px">💦 Splash!</button>`;
      root.appendChild(el);
      const $ = s => el.querySelector(s);
      const hot = k => el.querySelector(`[data-k="${k}"]`);

      /* ---------- sizing ---------- */
      let U = 3.6;
      const me = makeActor(el, g);
      function resize() {
        const w = el.clientWidth || 360, h = el.clientHeight || 576;
        U = Math.min(w, h * 0.62, 640) / 100;
        el.style.setProperty("--u", U + "px");
        const s = Math.round(U * 27);
        me.setSize(s); el.style.setProperty("--bub-up", Math.round(s * 0.95 + 4) + "px");
      }
      resize();
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => resize()) : null;
      if (ro) ro.observe(el); else window.addEventListener("resize", resize);
      const HOME = [48, 84];
      me.put(HOME[0], HOME[1]); me.face("right");

      /* ---------- helpers ---------- */
      const wait = ms => new Promise(r => api.later(r, ms));
      const vp = (xp, yp) => { const r = el.getBoundingClientRect(); return [r.left + r.width * xp / 100, r.top + r.height * yp / 100]; };
      const meV = (up = 0.5) => vp(me.x, me.y - (U * 27 * up) / (el.clientHeight || 576) * 100);
      function bit(xp, yp, cls, html, life) {
        const d = document.createElement("div"); d.className = cls; d.style.left = xp + "%"; d.style.top = yp + "%"; if (html) d.innerHTML = html;
        el.appendChild(d); if (life) api.later(() => d.remove(), life); return d;
      }
      function burst(xp, yp, n, { colors = ["#f2cf86"], spread = 60, up = 50, size = 8, dur = 0.8, down = false } = {}) {
        for (let i = 0; i < n; i++) {
          const p = bit(xp, yp, "pt", "", dur * 1000 + 100);
          const s = size * rnd(0.6, 1.3); p.style.width = p.style.height = s + "px"; p.style.background = pick(colors);
          p.style.setProperty("--dx", rnd(-spread, spread) + "px"); p.style.setProperty("--dy", (down ? rnd(4, up) : -rnd(up * 0.4, up)) + "px");
          p.style.setProperty("--d", dur * rnd(0.8, 1.2) + "s");
        }
      }
      const SAND = ["#f2cf86", "#e3b765", "#f9e3ad"], WATER = ["#e8fbff", "#9fe6ff", "#5fd3ff"];
      const meY = up => me.y - (U * 27 * up) / (el.clientHeight || 576) * 100;
      function drip(n, gap) { for (let i = 0; i < n; i++) api.later(() => { const d = bit(me.x + rnd(-8, 8), meY(rnd(0.2, 0.6)), "drop", "", 700); d.animate([{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(36px)", opacity: 0 }], { duration: 650, easing: "ease-in" }); }, i * gap); }

      let busy = false, castleHere = false, lastAct = Date.now();
      async function act(fn) {
        if (busy || !api.alive()) return false;
        busy = true; el.classList.add("busy"); castleHere = false; closeMenu();
        try { await fn(); } catch (e) { console.error(e); }
        if (api.alive()) { busy = false; el.classList.remove("busy"); lastAct = Date.now(); }
        return true;
      }
      const home = () => me.walkTo(HOME[0] + rnd(-6, 6), HOME[1] + rnd(-2, 2));

      /* ---------- sandcastle ---------- */
      let stage = 0, flag = false, waveT = 0, washing = false;
      const castle = hot("castle");
      const drawCastle = () => { $(".castle .art").innerHTML = castleSVG(stage, flag); };
      async function buildStep() {
        if (washing || stage >= 4) return;
        busy = true;
        me.face("left"); me.wiggle(); api.sfx(stage % 2 ? "squish" : "pop"); api.haptic(15);
        burst(14, 58, 8, { colors: SAND, spread: 40, up: 40 });
        stage++; drawCastle(); castle.classList.remove("grow"); void castle.offsetWidth; castle.classList.add("grow");
        const [cx, cy] = vp(14, 50);
        api.floatText(cx, cy, ["Pat pat!", "Tower!", "Towers!", "CASTLE!"][stage - 1], "#b0306a");
        await wait(380);
        if (stage === 4) {
          api.sfx("fanfare"); api.confetti(cx, cy, 24); api.cheer(4, [cx, cy]); me.mood("wow");
          me.say(`Castle ${NAME}-ington! Fit for a snack queen!`, 3000);
          const fb = document.createElement("button"); fb.className = "flagbtn"; fb.textContent = "🚩 Flag!";
          fb.onclick = e => { e.stopPropagation(); plantFlag(); };
          castle.appendChild(fb);
          clearTimeout(waveT); waveT = api.later(washAway, 7500);
          await wait(500); me.mood("happy");
        } else if (stage === 1) me.say("Pat pat pat! Keep tapping!", 1800);
        busy = false; lastAct = Date.now();
      }
      function plantFlag() {
        const fb = castle.querySelector(".flagbtn"); if (fb) fb.remove();
        if (flag || stage < 4 || washing) return;
        flag = true; drawCastle(); api.sfx("sparkle"); const [cx, cy] = vp(14, 46); api.confetti(cx, cy, 16); api.cheer(3, [cx, cy]);
        if (castleHere || !busy) me.say("I claim this castle for SNACKS!", 2400);
        clearTimeout(waveT); waveT = api.later(washAway, 3800);
      }
      async function washAway() {
        if (washing) return; washing = true;
        const fb = castle.querySelector(".flagbtn"); if (fb) fb.remove();
        const w = $(".bigwave"); w.classList.remove("go"); void w.offsetWidth; w.classList.add("go"); api.sfx("whoosh");
        await wait(700);
        api.sfx("splat"); burst(14, 56, 14, { colors: WATER, spread: 70, up: 60 });
        castle.classList.add("crumble");
        const near = castleHere && !busy;
        if (near) { me.mood("wow"); me.hop(); drip(6, 120); }
        await wait(1100);
        const hadFlag = flag; stage = 0; flag = false; drawCastle(); castle.classList.remove("crumble"); washing = false;
        const line = hadFlag ? "The flag survived! ...Then it didn't. RIP Castle." : pick(["NOOO! The ocean ate my castle!", "Rude, ocean. RUDE.", "My castle! It was so beautiful..."]);
        if (near || castleHere) { me.say(line, 2800); me.mood("sad"); api.later(() => me.mood("happy"), 1600); }
        else { const [cx, cy] = vp(14, 50); api.floatText(cx, cy, "Splooosh!", "#2a8fd6"); }
      }
      castle.onclick = () => {
        if (washing) return;
        if (stage >= 4) { if (!flag) plantFlag(); return; }
        if (castleHere && !busy) { buildStep(); return; }
        act(async () => { await me.walkTo(26, 66); me.face("left"); }).then(ok => { if (ok) { castleHere = true; buildStep(); } });
      };

      /* ---------- splash in the waves ---------- */
      async function splash(xp) {
        xp = Math.max(10, Math.min(70, xp));
        await me.walkTo(xp, 60);
        el.classList.add("swimming"); el.style.setProperty("--sub", "28%");
        api.sfx("splat"); await me.walkTo(xp + 4, 52, 700);
        for (let i = 0; i < 3; i++) { burst(me.x, me.y - 2, 10, { colors: WATER, spread: 50, up: 55 }); api.sfx(i % 2 ? "pop" : "splat"); me.hop(); await wait(450); }
        me.say(pick(["SPLISH SPLASH WHEEK!", "It's SO COLD! I love it!", "I'm a mermaid potato!"]), 1800);
        await wait(500);
        await me.walkTo(xp, 64, 800); el.classList.remove("swimming");
        drip(10, 110); me.mood("sad"); me.say("Brrr... I'm a soggy potato.", 1600);
        await wait(1100);
        me.mood("happy"); api.sfx("whoosh"); me.wiggle(); burst(me.x, meY(0.5), 18, { colors: WATER, spread: 90, up: 30 });
        const [x, y] = meV(); api.cheer(3, [x, y]);
        await wait(600); me.say("Shake shake! All dry!", 1500); await wait(500);
      }
      el.querySelector(".sea-tap").onclick = e => { const r = el.getBoundingClientRect(); const xp = (e.clientX - r.left) / r.width * 100; act(() => splash(xp)); };
      hot("splashchip").onclick = () => act(() => splash(30));

      /* ---------- dig a hole ---------- */
      const hole = $(".hole");
      hot("dig").onclick = () => act(async () => {
        await me.walkTo(37, 88); me.face("left");
        me.say("Dig dig dig!", 1400);
        for (let i = 0; i < 5; i++) { me.wiggle(); api.sfx(i % 2 ? "crunch" : "squish"); burst(20, 85, 9, { colors: SAND, spread: 55, up: 60 }); if (i === 1) hole.classList.add("on"); await wait(320); }
        const f = pick(FINDS);
        const fd = bit(19, 84, "abs found", f[0], 2300);
        api.sfx("pop"); me.mood("wow"); me.hop();
        const [x, y] = vp(19, 76); api.cheer(3, [x, y]);
        me.say(`I found ${f[1]} ${f[2]}`, 2800);
        await wait(1600); me.mood("happy"); void fd;
        api.later(() => hole.classList.remove("on"), 2600);
        await wait(400);
      });

      /* ---------- bury in sand ---------- */
      hot("bury").onclick = () => act(async () => {
        await me.walkTo(41, 90); me.face("right");
        api.sfx("squish"); burst(41, 88, 12, { colors: SAND, spread: 60, up: 50 });
        const pile = bit(me.x, me.y + 3.5, "abs sandpile", BURY, 0);
        pile.style.width = U * 32 + "px"; pile.style.transform = "translate(-50%,-100%) scale(.2)";
        void pile.offsetWidth; pile.style.transform = ""; el.classList.add("buried");
        me.mood("sleepy"); me.say("I am a sand burrito.", 2000);
        await wait(2200);
        me.say("...I can't feel my toes. Are they still there?", 2000);
        await wait(2000);
        me.mood("wow"); api.sfx("fart"); api.haptic(30);
        pile.classList.add("pop"); el.classList.remove("buried"); burst(me.x, me.y - 3, 22, { colors: SAND, spread: 90, up: 70 });
        me.hop(); api.later(() => pile.remove(), 500);
        const [x, y] = meV(); api.cheer(3, [x, y]);
        await wait(500); me.mood("happy"); me.say("Oops. A toot set me free!", 2200); await wait(800);
      });

      /* ---------- float on a ring ---------- */
      const ringBtn = hot("ring");
      ringBtn.onclick = () => act(async () => {
        await me.walkTo(60, 90);
        ringBtn.style.visibility = "hidden"; api.sfx("boop");
        const ring = bit(me.x, me.y, "follow", RING_FRONT, 0); ring.style.zIndex = 9; ring.style.width = U * 24 + "px";
        const follow = (x, y, ms) => { ring.style.transition = `left ${ms}ms linear, top ${ms}ms linear`; ring.style.left = x + "%"; ring.style.top = (y - 3) + "%"; };
        follow(me.x, me.y, 0);
        const walk = (x, y, ms) => { follow(x, y, ms); return me.walkTo(x, y, ms); };
        await walk(54, 62, 1100);
        el.classList.add("swimming"); el.style.setProperty("--sub", "30%"); api.sfx("splat"); burst(54, 58, 10, { colors: WATER, spread: 50, up: 40 });
        await walk(48, 50, 900);
        me.say("Ahhh. I'm a floaty lettuce.", 2200);
        ring.animate([{ transform: "translate(-50%,-50%)" }, { transform: "translate(-50%,calc(-50% + 4px))" }, { transform: "translate(-50%,-50%)" }], { duration: 1400, iterations: 3 });
        await walk(30, 49, 2600);
        me.say("Wheee! Bobbity bob!", 1600);
        await walk(38, 51, 1200);
        await walk(42, 61, 900); el.classList.remove("swimming"); drip(6, 120);
        await walk(60, 90, 1400);
        ring.remove(); ringBtn.style.visibility = "";
        const [x, y] = meV(); api.cheer(3, [x, y]); me.hop();
        await wait(400);
      });

      /* ---------- crabs ---------- */
      const crabs = [];
      function makeCrab(i) {
        const b = document.createElement("button"); b.className = "hot crab"; b.setAttribute("aria-label", "Crab");
        b.innerHTML = `<div class="art">${CRAB}</div>`;
        const c = { b, x: i ? 52 : 56, y: i ? 71 : 62, lo: i ? 42 : 51, hi: i ? 62 : 62, hidden: false, fleeing: false };
        b.style.left = c.x + "%"; b.style.top = c.y + "%"; el.appendChild(b);
        b.onclick = () => chase(c);
        crabs.push(c); return c;
      }
      function crabMove(c, x, ms) {
        c.x = x; c.b.style.transitionDuration = ms + "ms"; c.b.style.left = x + "%"; c.b.classList.add("walk");
        api.later(() => c.b.classList.remove("walk"), ms);
      }
      makeCrab(0); makeCrab(1);
      api.every(() => { crabs.forEach(c => { if (c.hidden || c.fleeing || Math.random() < 0.35) return; crabMove(c, Math.max(c.lo, Math.min(c.hi, c.x + rnd(-18, 18))), 1400); }); }, 2300);
      function chase(c) {
        if (c.hidden || c.fleeing) return;
        act(async () => {
          c.fleeing = true;
          const away = me.x < c.x ? 1 : -1;
          me.say(pick(["Come back, pinchy!", "Wait! I just want a hug!", "CHAAARGE! Wheek wheek!"]), 1600);
          api.sfx("wheek");
          const tx = Math.max(c.lo - 6, Math.min(c.hi + 4, c.x + away * 22));
          crabMove(c, tx, 1300);
          await me.walkTo(c.x - away * 12, c.y + 2, 1100);
          c.b.classList.add("hide"); api.sfx("pop"); burst(tx, c.y - 1, 8, { colors: SAND, spread: 30, up: 30 });
          c.hidden = true;
          await wait(300);
          me.mood("wow"); me.say("It walks SIDEWAYS and hides in HOLES? Cheater!", 2400);
          const [x, y] = meV(); api.cheer(3, [x, y]);
          await wait(900); me.mood("happy");
          api.later(() => { c.x = rnd(c.lo, c.hi); c.b.style.transitionDuration = "0ms"; c.b.style.left = c.x + "%"; c.b.classList.remove("hide"); c.hidden = false; c.fleeing = false; }, 5000);
        });
      }

      /* ---------- shells + daily rare shell ---------- */
      const SHELL_X = [[30, 59], [40, 64]];
      const shells = SHELL_X.map(([x, y], i) => {
        const b = document.createElement("button"); b.className = "hot shell"; b.setAttribute("aria-label", "Shell");
        b.style.left = x + "%"; b.style.top = y + "%";
        b.innerHTML = `<div class="art">${SHELLS[i % 3]}${i === 0 ? `<span class="tw">${STAR}</span>` : ""}</div>`;
        el.appendChild(b); b.onclick = () => takeShell(b); return b;
      });
      function takeShell(b) {
        act(async () => {
          const x = parseFloat(b.style.left), y = parseFloat(b.style.top);
          await me.walkTo(x + (me.x < x ? -8 : 8), y + 3);
          me.face(me.x < x ? "right" : "left");
          b.classList.add("gone"); api.sfx("pop"); me.hop();
          if (api.findToday()) {
            await rareReveal();
          } else {
            const [vx, vy] = vp(x, y - 4); api.floatText(vx, vy, pick(["Pretty!", "Ooh shiny!", "Crunchy?", "Sea treasure!"]), "#7650da");
            me.say(pick(["A shell! I'll put it in my snack pile.", "I can hear the ocean! ...or my tummy.", "Is this a crab's old house?", "Shell yeah!"]), 2000);
            const [mx, my] = meV(); api.cheer(1, [mx, my]);
            await wait(700);
          }
          api.later(() => { b.style.left = rnd(26, 41) + "%"; b.style.top = rnd(58, 64) + "%"; b.classList.remove("gone"); }, 5000);
        });
      }
      function rareReveal() {
        return new Promise(res => {
          api.sfx("sparkle"); api.sfx("fanfare"); me.mood("wow");
          const r = bit(0, 0, "abs reveal", `<div class="rays"></div><div class="rs">${RARE}${[[-10, 10], [96, 20], [-4, 86], [92, 80], [44, -12]].map(([a, b], i) => `<span class="st" style="left:${a}%;top:${b}%;animation-delay:${i * .2}s">${STAR}</span>`).join("")}</div><div class="rt">Rare Rainbow Shell!<small>Your lucky find today</small></div>`, 0);
          r.style.left = r.style.top = "";
          const [cx, cy] = vp(50, 50); api.confetti(cx, cy, 40);
          api.later(() => api.award(15, vp(50, 46)), 600);
          let done = false;
          const close = () => { if (done) return; done = true; r.remove(); me.mood("happy"); me.say("A RAINBOW shell! Best. Beach. Ever!", 2600); api.later(res, 600); };
          r.onclick = close; api.later(close, 3200);
        });
      }

      /* ---------- lemonade stand ---------- */
      const TREATS = [
        { k: "lem", name: "Lemonade", e: "🍋", ico: "🥤", price: 20, food: 15, joy: 8, line: "Sour! SOUR! ...More please." },
        { k: "mel", name: "Watermelon slice", e: "🍉", ico: "🍉", price: 25, food: 22, joy: 6, line: "Juice up to my ears! Wheek!" },
        { k: "pop", name: "Frozen carrot pop", e: "🥕", ico: "🥕", price: 30, food: 25, joy: 10, line: "Brain freeze! Worth it." },
      ];
      let menu = null;
      function closeMenu() { if (menu) { menu.remove(); menu = null; } }
      function openMenu() {
        if (menu) { closeMenu(); return; }
        api.sfx("click");
        menu = document.createElement("div"); menu.className = "abs menu";
        menu.innerHTML = `<h3>🍋 Lemonade Stand</h3><button class="x" aria-label="Close">✕</button><div class="items">${TREATS.map(t => `<button class="it" data-t="${t.k}"><span class="e">${t.e}</span>${t.name}<span class="p">${t.price}🪙</span></button>`).join("")}</div>`;
        el.appendChild(menu);
        menu.querySelector(".x").onclick = () => { api.sfx("click"); closeMenu(); };
        menu.querySelectorAll("[data-t]").forEach(b => b.onclick = () => {
          if (busy) return;
          const t = TREATS.find(q => q.k === b.dataset.t);
          if (!api.buy({ name: t.name, price: t.price, ico: t.ico, food: t.food, joy: t.joy }, b)) { me.say("Not enough coins... I'll just sniff it.", 1800); api.sfx("buzz"); return; }
          act(async () => {
            await me.walkTo(66, 86); me.face("right");
            const [x, y] = vp(82, 60); api.hearts(x, y, 2);
            await me.eat(t.e); me.say(t.line, 2200); await wait(500);
          });
        });
      }
      hot("stand").onclick = () => { if (!busy) openMenu(); };

      /* ---------- surf ride (paid) ---------- */
      const boardBtn = hot("surf");
      boardBtn.onclick = () => {
        if (busy) return;
        if (!api.buy({ name: "Surf ride", price: 40, ico: "🏄", joy: 15, energy: -5 }, boardBtn)) { me.say("Surfing costs 40 coins. I have... lint.", 1800); return; }
        act(async () => {
          await me.walkTo(12, 86); me.say("Cowabunga time!", 1200);
          boardBtn.style.visibility = "hidden";
          const bd = bit(me.x, me.y, "follow", BOARD_FLAT, 0); bd.style.zIndex = 9; bd.style.width = U * 30 + "px";
          const follow = (x, y, ms) => { bd.style.transition = `left ${ms}ms linear, top ${ms}ms linear`; bd.style.left = x + "%"; bd.style.top = (y - 1) + "%"; };
          follow(me.x, me.y, 0);
          const walk = (x, y, ms) => { follow(x, y, ms); return me.walkTo(x, y, ms); };
          await walk(10, 55, 1100);
          const T = 2800;
          const sw = bit(me.x, me.y, "follow surfcurl", CURL, 0); sw.style.width = U * 58 + "px";
          const swFollow = (x, y, ms) => { sw.style.transition = `left ${ms}ms linear, top ${ms}ms linear, opacity .4s`; sw.style.left = (x - 13) + "%"; sw.style.top = (y + 2) + "%"; };
          swFollow(me.x, me.y, 0); void sw.offsetWidth; sw.classList.add("on");
          const walk2 = (x, y, ms) => { swFollow(x, y, ms); return walk(x, y, ms); };
          el.classList.add("surfing"); api.sfx("whoosh"); me.mood("wow");
          me.say("COWABUNGA-WHEEK!", 2200);
          const sp = api.every(() => burst(me.x - 6, me.y, 4, { colors: WATER, spread: 30, up: 30, dur: .6 }), 160);
          await walk2(68, 47, T * 0.85);
          clearInterval(sp); el.classList.remove("surfing"); sw.classList.remove("on"); api.later(() => sw.remove(), 500);
          api.sfx("splat"); burst(me.x, me.y - 2, 20, { colors: WATER, spread: 80, up: 70 });
          const [x, y] = meV(); api.confetti(x, y, 20);
          await walk(60, 62, 900); drip(8, 110);
          me.mood("happy"); me.say("Totally tubular! I'm a surf potato!", 2200);
          await walk(14, 86, 1500);
          bd.remove(); boardBtn.style.visibility = "";
          await wait(300);
        });
      };

      /* ---------- sunscreen (paid) ---------- */
      const scrBtn = hot("screen");
      scrBtn.onclick = () => {
        if (busy) return;
        if (!api.buy({ name: "Sunscreen", price: 15, ico: "🧴", clean: 10, joy: 3, health: 2 }, scrBtn)) { me.say("I need 15 coins for sunscreen.", 1600); return; }
        act(async () => {
          await me.walkTo(70, 90); me.face("right");
          api.sfx("squish"); el.classList.add("screen"); me.wiggle();
          for (let i = 0; i < 4; i++) { const s = bit(me.x + rnd(-8, 8), meY(rnd(0.3, 0.8)), "sheen", "✨", 3200); s.style.transform = "translate(-50%,-50%)"; }
          me.say("SPF one MILLION! I'm shiny like a pearl.", 2400);
          const [x, y] = meV(); api.hearts(x, y, 3);
          await wait(1200); api.later(() => el.classList.remove("screen"), 12000);
        });
      };

      /* ---------- sun hat (real item) ---------- */
      const hatBtn = hot("hat");
      const hatChip = () => { const owned = hatId && api.owns(hatId); const c = hatBtn.querySelector(".chip"); c.className = "chip " + (owned ? "own" : "pay"); c.textContent = owned ? "Owned ✓" : hatPrice + "🪙"; };
      hatChip();
      hatBtn.onclick = () => {
        if (busy) return;
        if (!hatId) { me.say("Sun hats are sold out!", 1600); return; }
        if (api.owns(hatId)) { act(async () => { await me.walkTo(84, 92); me.say("I already have this hat! Wear it from the closet.", 2400); await wait(600); }); return; }
        if (!api.buyItem(hatId, hatPrice, hatBtn)) { me.say(`The sun hat is ${hatPrice} coins. Saving up!`, 1800); return; }
        hatChip();
        act(async () => {
          await me.walkTo(84, 92); me.face("right"); me.hop();
          const [x, y] = vp(91, 88); api.confetti(x, y, 26); api.sfx("fanfare");
          api.toast("Floppy Sun Hat is in your closet!", "👒");
          me.mood("wow"); me.say("A FLOPPY hat! I'm so fancy!", 2400); await wait(900); me.mood("happy");
        });
      };

      /* ---------- idle life ---------- */
      api.every(() => {
        if (busy || menu || Date.now() - lastAct < 5500) return;
        const r = Math.random();
        if (r < 0.35) { castleHere = false; me.walkTo(rnd(38, 60), rnd(80, 87)); }
        else if (r < 0.6) { me.wiggle(); api.later(() => me.face(Math.random() < 0.5 ? "left" : "right"), 400); }
        else me.say(pick(IDLE), 2400);
        lastAct = Date.now() - 1500;
      }, 3200);

      api.later(() => { me.hop(); me.say(pick([`The BEACH! ${NAME} wants to do everything!`, "Sand! Waves! Snacks! WHEEEK!"]), 2600); }, 300);

      return {
        destroy() {
          if (ro) ro.disconnect(); else window.removeEventListener("resize", resize);
          clearTimeout(waveT);
          el.remove();
        },
      };
    },
  });
})();
