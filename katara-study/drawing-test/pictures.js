// Pictures for the word bank, in the same cocoa-outlined style as Mochi.
import { O, svg, food, face } from './art.js';
const st = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

const P = {
  gloves: () => `
    <path d="M14,60 V34 a5,5 0 0 1 10,0 V30 a5,5 0 0 1 10,0 V32 a5,5 0 0 1 10,0 V40 l4,-6 a5,5 0 0 1 8,6 L46,62 C44,72 38,76 30,76 C20,76 14,70 14,60Z" fill="#ff9ec0" ${st()}/>
    <rect x="16" y="74" width="26" height="12" rx="4" fill="#fff" ${st()}/>
    <g transform="translate(40 0)"><path d="M14,60 V34 a5,5 0 0 1 10,0 V30 a5,5 0 0 1 10,0 V32 a5,5 0 0 1 10,0 V40 l4,-6 a5,5 0 0 1 8,6 L46,62 C44,72 38,76 30,76 C20,76 14,70 14,60Z" fill="#8ec9ff" ${st()}/>
    <rect x="16" y="74" width="26" height="12" rx="4" fill="#fff" ${st()}/></g>`,
  loupe: () => `
    <path d="M58,58 L86,86" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M58,58 L86,86" stroke="#c9843f" stroke-width="7" stroke-linecap="round"/>
    <circle cx="40" cy="40" r="26" fill="#d8f0ff" ${st(5)}/><circle cx="40" cy="40" r="20" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>
    <path d="M26,32 q4,-10 14,-12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  watch: () => `
    <rect x="38" y="6" width="24" height="24" rx="6" fill="#ff9ec0" ${st()}/><rect x="38" y="70" width="24" height="24" rx="6" fill="#ff9ec0" ${st()}/>
    <circle cx="50" cy="50" r="26" fill="#ffd24d" ${st()}/><circle cx="50" cy="50" r="19" fill="#fff" ${st(2.4)}/>
    <path d="M50,50 V38 M50,50 L58,54" ${st(3)}/><circle cx="50" cy="50" r="2.4" fill="${O}"/>
    <rect x="75" y="46" width="6" height="8" rx="2" fill="#ffd24d" ${st(2)}/>`,
  bread: () => food('bread').replace(/^<svg[^>]*>|<\/svg>$/g, ''),
  rice: () => `
    <path d="M14,46 H86 C86,72 70,86 50,86 C30,86 14,72 14,46Z" fill="#8ec9ff" ${st()}/>
    <path d="M22,58 q28,10 56,0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>
    <path d="M18,46 C18,26 82,26 82,46Z" fill="#fff" ${st()}/>
    ${[[30, 38], [40, 32], [52, 30], [62, 34], [70, 40], [46, 40], [58, 40], [36, 42]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="1.8" fill="#efe6dc" transform="rotate(${i * 37} ${x} ${y})"/>`).join('')}
    <path d="M66,22 L84,8 M72,26 L90,14" stroke="#c9843f" stroke-width="4" stroke-linecap="round"/>
    ${face(50, 68, .7)}`,
  juice: () => `
    <path d="M26,22 H74 L68,88 H32Z" fill="#fff" opacity=".8" ${st()}/>
    <path d="M28,40 H72 L68,88 H32Z" fill="#8f4fc4"/>
    <path d="M26,22 H74 L68,88 H32Z" fill="none" ${st()}/>
    <path d="M60,8 L52,52" stroke="#ff9ec0" stroke-width="6" stroke-linecap="round"/>
    <circle cx="80" cy="30" r="5" fill="#8f4fc4" ${st(2)}/><circle cx="88" cy="38" r="5" fill="#8f4fc4" ${st(2)}/><circle cx="78" cy="42" r="5" fill="#8f4fc4" ${st(2)}/>
    <path d="M82,24 q2,-6 6,-6" fill="none" stroke="#5fb760" stroke-width="3" stroke-linecap="round"/>
    ${face(50, 66, .75).replace(/#3a2723/g, '#fff')}`,
  handcuffs: () => `
    <circle cx="30" cy="56" r="18" fill="none" stroke="${O}" stroke-width="12"/><circle cx="30" cy="56" r="18" fill="none" stroke="#c7cdd6" stroke-width="7"/>
    <circle cx="70" cy="56" r="18" fill="none" stroke="${O}" stroke-width="12"/><circle cx="70" cy="56" r="18" fill="none" stroke="#c7cdd6" stroke-width="7"/>
    <path d="M44,40 Q50,30 56,40" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M44,40 Q50,30 56,40" fill="none" stroke="#c7cdd6" stroke-width="4" stroke-linecap="round"/>
    <rect x="20" y="30" width="14" height="10" rx="3" fill="#a9b3bf" ${st(2.4)}/><rect x="66" y="30" width="14" height="10" rx="3" fill="#a9b3bf" ${st(2.4)}/>`,
  paw: () => `
    <path d="M50,88 C30,88 24,74 30,64 C36,54 44,52 50,52 C56,52 64,54 70,64 C76,74 70,88 50,88Z" fill="#e7b48a" ${st()}/>
    <ellipse cx="24" cy="44" rx="9" ry="12" fill="#e7b48a" ${st()}/><ellipse cx="40" cy="28" rx="9" ry="12" fill="#e7b48a" ${st()}/>
    <ellipse cx="60" cy="28" rx="9" ry="12" fill="#e7b48a" ${st()}/><ellipse cx="76" cy="44" rx="9" ry="12" fill="#e7b48a" ${st()}/>
    <path d="M50,80 C38,80 36,72 40,66 C44,60 56,60 60,66 C64,72 62,80 50,80Z" fill="#ff9ec0"/>`,
  wall: () => `
    <rect x="8" y="14" width="84" height="74" rx="4" fill="#e88d6b" ${st()}/>
    <path d="M8,32 H92 M8,50 H92 M8,68 H92 M30,14 V32 M60,14 V32 M18,32 V50 M46,32 V50 M76,32 V50 M30,50 V68 M60,50 V68 M18,68 V88 M46,68 V88 M76,68 V88" stroke="#c96b4c" stroke-width="3"/>
    <rect x="8" y="14" width="84" height="74" rx="4" fill="none" ${st()}/>`,
  park: () => `
    <rect x="4" y="66" width="92" height="26" rx="6" fill="#9be3a5" ${st()}/>
    <rect x="22" y="48" width="8" height="22" fill="#b07a54" ${st(2.4)}/><circle cx="26" cy="36" r="17" fill="#6fcf73" ${st()}/>
    <rect x="70" y="52" width="7" height="18" fill="#b07a54" ${st(2.4)}/><circle cx="73" cy="42" r="13" fill="#7fd86b" ${st()}/>
    <rect x="38" y="62" width="26" height="6" rx="2" fill="#e3ad73" ${st(2.2)}/><path d="M42,68 v8 M60,68 v8 M38,56 h26" ${st(2.4)}/>
    <circle cx="86" cy="14" r="8" fill="#ffd24d" ${st(2.2)}/>`,
  rat: () => `
    <path d="M80,66 C96,66 98,84 82,88" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M80,66 C96,66 98,84 82,88" fill="none" stroke="#ff9eb8" stroke-width="2" stroke-linecap="round"/>
    <path d="M14,64 C14,42 40,30 62,36 C78,40 86,56 82,70 C78,82 30,84 20,78 C14,74 14,70 14,64Z" fill="#a9a3b2" ${st()}/>
    <circle cx="44" cy="34" r="11" fill="#a9a3b2" ${st()}/><circle cx="44" cy="34" r="6" fill="#ff9eb8"/>
    <circle cx="22" cy="58" r="3.4" fill="${O}"/><circle cx="23" cy="56.6" r="1.2" fill="#fff"/><circle cx="12" cy="66" r="3.4" fill="#ff7aa2" ${st(1.6)}/>
    <path d="M14,66 l-10,-3 M14,68 l-10,3" ${st(1.6)}/><ellipse cx="32" cy="70" rx="5" ry="3" fill="#ff9eb8" opacity=".7"/>`,
  prison: () => `
    <rect x="12" y="10" width="76" height="80" rx="6" fill="#d9d4de" ${st()}/>
    <circle cx="50" cy="44" r="13" fill="#ffd9bd" ${st(2.4)}/><path d="M38,40 h24" stroke="#3d3236" stroke-width="5"/>
    <path d="M30,90 C30,66 70,66 70,90Z" fill="#fff" ${st(2.4)}/><path d="M34,76 h32 M32,84 h36" stroke="#3d3236" stroke-width="4"/>
    ${[24, 37, 50, 63, 76].map(x => `<rect x="${x - 3}" y="10" width="6" height="80" fill="#7a7f8a" ${st(2)}/>`).join('')}
    <rect x="12" y="10" width="76" height="80" rx="6" fill="none" ${st()}/>`,
  message: () => `
    <rect x="28" y="10" width="44" height="80" rx="10" fill="#3d3a78" ${st()}/><rect x="33" y="18" width="34" height="58" rx="3" fill="#e9f7ff"/>
    <path d="M38,28 h22 a4,4 0 0 1 4,4 v10 a4,4 0 0 1 -4,4 h-14 l-6,6 v-6 h-2 a4,4 0 0 1 -4,-4 v-10 a4,4 0 0 1 4,-4z" fill="#ff9ec0" ${st(2)}/>
    <path d="M42,36 h14 M42,40 h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M44,58 c-3,-2 -3,-5 -1,-5 c.8,0 1,.6 1,1 c0,-.4 .4,-1 1,-1 c2,0 2,3 -1,5z" fill="#ff6f9c"/>
    <circle cx="50" cy="83" r="3" fill="#fff"/>`,
  picnic: () => `
    <path d="M6,80 L22,58 H78 L94,80Z" fill="#fff" ${st()}/>
    <path d="M14,69 H86 M30,58 L22,80 M50,58 V80 M70,58 L78,80" stroke="#ff6f86" stroke-width="5" opacity=".8"/>
    <path d="M6,80 L22,58 H78 L94,80Z" fill="none" ${st()}/>
    <path d="M34,44 C34,24 66,24 66,44" fill="none" ${st(4)}/>
    <path d="M28,44 H72 L66,66 H34Z" fill="#e3ad73" ${st()}/><path d="M30,52 H70 M32,59 H68" stroke="#c9843f" stroke-width="2.4"/>
    <circle cx="42" cy="40" r="6" fill="#ff5a5a" ${st(2)}/><circle cx="56" cy="38" r="6" fill="#ffd24d" ${st(2)}/>`,
  detective: () => `
    <path d="M30,92 C30,64 70,64 70,92Z" fill="#c9a06a" ${st()}/><path d="M50,66 V92" ${st(2.4)}/>
    <circle cx="50" cy="48" r="16" fill="#ffd9bd" ${st()}/>
    <ellipse cx="50" cy="34" rx="26" ry="6" fill="#8a6a52" ${st()}/><path d="M34,34 C34,16 66,16 66,34Z" fill="#8a6a52" ${st()}/>
    <path d="M36,28 h28" stroke="#5a3d36" stroke-width="3"/>
    <circle cx="44" cy="48" r="2.4" fill="${O}"/><circle cx="56" cy="48" r="2.4" fill="${O}"/><path d="M46,56 q4,3 8,0" fill="none" ${st(2)}/>
    <circle cx="80" cy="66" r="9" fill="#d8f0ff" ${st(3)}/><path d="M74,72 L66,82" ${st(5)}/>`,
  clue: () => `
    <rect x="6" y="10" width="88" height="80" rx="10" fill="#fff6e8" ${st()}/>
    <path d="M30,74 c-8,0 -10,-12 -8,-22 c2,-10 12,-12 14,-2 c2,8 2,24 -6,24z" fill="#5a3d36"/>
    <circle cx="22" cy="40" r="3" fill="#5a3d36"/><circle cx="29" cy="37" r="3" fill="#5a3d36"/><circle cx="36" cy="40" r="3" fill="#5a3d36"/>
    <path d="M62,58 c-8,0 -10,-12 -8,-22 c2,-10 12,-12 14,-2 c2,8 2,24 -6,24z" fill="#5a3d36"/>
    <circle cx="54" cy="24" r="3" fill="#5a3d36"/><circle cx="61" cy="21" r="3" fill="#5a3d36"/><circle cx="68" cy="24" r="3" fill="#5a3d36"/>
    <text x="80" y="82" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="22" fill="#ff6f9c" stroke="${O}" stroke-width="1.5">?</text>`,
  direction: () => `
    <rect x="45" y="18" width="10" height="74" rx="3" fill="#b07a54" ${st()}/>
    <path d="M18,22 H70 L84,32 L70,42 H18Z" fill="#7fd8be" ${st()}/>
    <path d="M82,50 H30 L16,60 L30,70 H82Z" fill="#ffd24d" ${st()}/>
    <path d="M28,32 h30 M36,60 h34" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <rect x="34" y="88" width="32" height="6" rx="3" fill="#9be3a5" ${st(2)}/>`,
  shoulder: () => `
    <path d="M6,92 C6,66 22,58 50,58 C78,58 94,66 94,92Z" fill="#8ec9ff" ${st()}/>
    <rect x="42" y="44" width="16" height="16" fill="#ffd9bd" ${st(2.4)}/>
    <circle cx="50" cy="32" r="16" fill="#ffd9bd" ${st()}/><circle cx="44" cy="31" r="2.2" fill="${O}"/><circle cx="56" cy="31" r="2.2" fill="${O}"/>
    <path d="M45,39 q5,4 10,0" fill="none" ${st(2)}/>
    <path d="M70,58 C70,46 76,40 82,40 C88,40 90,48 88,56Z" fill="#5fc98f" ${st(2.6)}/><circle cx="80" cy="46" r="1.8" fill="${O}"/>
    <path d="M86,46 l6,2 l-5,3z" fill="#ffc23d" ${st(1.6)}/><path d="M74,56 l-6,10" stroke="#ff5a5a" stroke-width="4" stroke-linecap="round"/>
    <path d="M62,64 Q78,58 90,70" fill="none" stroke="#ff6f9c" stroke-width="3" stroke-dasharray="3 4"/>`,
};
export const picture = (key, cls = '') => svg('0 0 100 100', P[key](), 'pic ' + cls);
export const PICS = Object.keys(P);
