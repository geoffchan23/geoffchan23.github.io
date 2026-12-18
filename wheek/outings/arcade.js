/* Wheek World outing: Neon Arcade.
   A dark neon game room: a scrollable row of glowing cabinets (one per mini-game with place "arcade"),
   chasing marquee bulbs, cosmic carpet, a pinball machine and an air hockey table that react to taps,
   a dance pad, a photo booth, a hi-score kiosk, a snack bar (paid treats) and a prize counter
   (fixed-price real items, no luck involved). Daily find: a lost token under the air hockey table. */
(function () {
  "use strict";
  const C = "o-arc";
  let lastCab = null;                     // { id, t } the cabinet she walked up to before a mini-game

  const pick = a => a[(Math.random() * a.length) | 0];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const COLS = ["#ff4fa3", "#36d6ff", "#7be04a", "#b48cff", "#ff9f43", "#ffd84d"];

  const NACHOS = `<svg viewBox="0 0 48 48" width="40" height="40"><path d="M6 30h36l-4 12H10Z" fill="#ff5a5f" stroke="#2b1640" stroke-width="3" stroke-linejoin="round"/><path d="M8 30L16 12L24 30Z" fill="#ffc94d" stroke="#2b1640" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 30L30 8L38 30Z" fill="#ffb02e" stroke="#2b1640" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 22q4 4 8 0q3 5 7 0q3 4 6 1" stroke="#ffe066" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="18" cy="26" r="2" fill="#7be04a"/><circle cx="30" cy="22" r="2" fill="#7be04a"/></svg>`;
  const SNACKS = [
    { id: "popcorn", name: "Popcorn", ico: "🍿", price: 20, food: 18, joy: 6, line: ["Pop pop POPCORN!", "I'm popcorning AND eating popcorn!", "Crunchy munchy!"] },
    { id: "nachos", name: "Cheesy Nachos", ico: NACHOS, price: 30, food: 26, joy: 8, line: ["Cheese on my whiskers!", "Nacho average snack!", "Crunch! Cheese! Wheek!"] },
    { id: "slushie", name: "Rainbow Slushie", ico: "🥤", price: 25, food: 15, joy: 10, line: ["BRAIN FREEZE! Wheeek!", "Slurrrrp! *burp*", "My tongue is blue now!"] },
  ];
  const PRIZES = [["shades", 150], ["propeller", 170], ["d_disco", 260], ["d_robot", 400]];

  const CSS = `
.${C}-root{--bx:-50%}
.${C}{position:absolute;inset:0;overflow:hidden;background:#140a2e;color:#fff;font-family:var(--body);-webkit-user-select:none;user-select:none}
.${C} button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.${C} .wall{position:absolute;left:0;right:0;top:0;height:49%;background:linear-gradient(#1d0b44,#2a0f55 60%,#3a1166);overflow:hidden}
.${C} .wall:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 46px,rgba(255,255,255,.035) 46px 48px)}
.${C} .sweep{position:absolute;width:60%;height:140%;top:-20%;left:-30%;background:radial-gradient(ellipse at center,rgba(255,79,163,.28),transparent 60%);animation:${C}-sweep 9s ease-in-out infinite alternate;pointer-events:none}
.${C} .sweep.b{background:radial-gradient(ellipse at center,rgba(54,214,255,.25),transparent 60%);animation-duration:11s;animation-direction:alternate-reverse}
.${C} .bulbs{position:absolute;left:0;right:0;top:4px;height:12px;display:flex;justify-content:space-around;pointer-events:none}
.${C} .bulbs i{width:9px;height:9px;border-radius:50%;background:#ffd84d;box-shadow:0 0 8px 2px #ffd84d;animation:${C}-blink 1.2s steps(1) infinite}
.${C} .bulbs i:nth-child(2n){animation-delay:-.6s;background:#ff4fa3;box-shadow:0 0 8px 2px #ff4fa3}
.${C} .bulbs i:nth-child(3n){animation-delay:-.3s;background:#36d6ff;box-shadow:0 0 8px 2px #36d6ff}
.${C} .tube{position:absolute;left:0;right:0;height:4px;border-radius:4px;pointer-events:none}
.${C} .tube.t1{top:22px;background:#ff4fa3;box-shadow:0 0 10px 3px #ff4fa3}
.${C} .tube.t2{top:30px;background:#36d6ff;box-shadow:0 0 10px 3px #36d6ff;animation:${C}-flick 5s infinite}
.${C} .sign{position:absolute;right:10px;top:36px;font-family:var(--display);font-size:16px;color:#fff;text-shadow:0 0 6px #ff4fa3,0 0 14px #ff4fa3;letter-spacing:1px;pointer-events:none;animation:${C}-flick 4s infinite}
.${C} .floor{position:absolute;left:0;right:0;top:49%;bottom:0;background-color:#1a0d3a;background-size:140px 140px;box-shadow:inset 0 14px 18px rgba(0,0,0,.5);touch-action:manipulation}
.${C} .edge{position:absolute;left:0;right:0;top:49%;height:6px;background:#ff4fa3;box-shadow:0 0 12px 3px #ff4fa3;pointer-events:none}
.${C} .cabwrap{position:absolute;left:0;right:0;bottom:51%;height:min(calc(49% - 62px),330px)}
.${C} .cabs{position:absolute;inset:0;display:flex;align-items:flex-end;gap:12px;padding:0 54px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;touch-action:pan-x;scroll-behavior:smooth}
.${C} .cabs::-webkit-scrollbar{display:none}
.${C} .cab{flex:0 0 auto;position:relative;height:100%;aspect-ratio:.54;border:0;padding:0;background:none;display:flex;flex-direction:column;align-items:stretch}
.${C} .cab .mq{height:15%;background:var(--c);border:3px solid #2b1640;border-radius:12px 12px 4px 4px;display:flex;align-items:center;justify-content:center;gap:5px;box-shadow:0 0 14px var(--c)}
.${C} .cab .mq i{width:7px;height:7px;border-radius:50%;background:#fff;box-shadow:0 0 6px #fff;animation:${C}-blink .8s steps(1) infinite}
.${C} .cab .mq i:nth-child(2){animation-delay:-.4s}
.${C} .cab .bd{flex:1;position:relative;margin:0 4%;background:linear-gradient(90deg,#24124a,#3a1f6e 20%,#3a1f6e 80%,#24124a);border:3px solid #2b1640;border-top:0;display:flex;flex-direction:column;align-items:stretch;padding:7% 8% 0}
.${C} .cab .bd:before,.${C} .cab .bd:after{content:"";position:absolute;top:0;bottom:0;width:7%;background:var(--c);opacity:.9}
.${C} .cab .bd:before{left:0}.${C} .cab .bd:after{right:0}
.${C} .scr{position:relative;height:48%;border:3px solid #2b1640;border-radius:8px;background:radial-gradient(circle at 50% 40%,#173a6a,#06122a);overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;box-shadow:inset 0 0 12px rgba(54,214,255,.6),0 0 10px rgba(54,214,255,.5)}
.${C} .scr .ico{font-size:clamp(24px,7vh,44px);line-height:1;animation:${C}-bob 1.6s ease-in-out infinite;filter:drop-shadow(0 0 6px rgba(255,255,255,.6))}
.${C} .scr b{font-family:var(--display);font-weight:400;font-size:12px;line-height:1.05;text-align:center;padding:0 3px;color:#fff;text-shadow:0 0 6px var(--c),0 2px 0 #2b1640}
.${C} .scr:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(transparent 0 2px,rgba(0,0,0,.25) 2px 4px);pointer-events:none}
.${C} .scr .fl{position:absolute;inset:0;background:#fff;opacity:0;z-index:2}
.${C} .cab.go .scr .fl{animation:${C}-flash .25s 4}
.${C} .cab.go{filter:drop-shadow(0 0 14px var(--c))}
.${C} .pan{position:relative;height:16%;margin:8% -10% 0;background:var(--c);border:3px solid #2b1640;border-radius:6px;transform:perspective(60px) rotateX(18deg);display:flex;align-items:center;justify-content:space-around;padding:0 10%}
.${C} .pan .st{width:7px;height:16px;background:#2b1640;border-radius:3px;position:relative;top:-6px}
.${C} .pan .st:before{content:"";position:absolute;left:-4px;top:-8px;width:15px;height:15px;border-radius:50%;background:#ff3b3b;border:2px solid #2b1640}
.${C} .pan .bt{width:12px;height:12px;border-radius:50%;background:#ffd84d;border:2px solid #2b1640}
.${C} .pan .bt+.bt{background:#36d6ff}
.${C} .slot{margin:10% auto 0;width:36%;height:14%;background:#120828;border:2px solid #2b1640;border-radius:4px;display:flex;align-items:center;justify-content:center}
.${C} .slot i{width:3px;height:55%;background:#ff4fa3;box-shadow:0 0 6px #ff4fa3;border-radius:2px}
.${C} .cab:active .bd{transform:translateY(2px)}
.${C} .pin{flex:0 0 auto;position:relative;height:100%;aspect-ratio:.62;border:0;padding:0;background:none}
.${C} .pin .bg{position:absolute;left:6%;right:6%;top:0;height:42%;background:linear-gradient(#ff4fa3,#b42a8a);border:3px solid #2b1640;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 0 16px #ff4fa3}
.${C} .pin .bg b{font-family:var(--display);font-weight:400;font-size:14px;color:#fff;text-shadow:0 2px 0 #2b1640}
.${C} .pin .bg span{font-family:var(--display);font-size:13px;color:#ffd84d;background:#2b1640;border-radius:6px;padding:0 6px;min-width:60%;text-align:center}
.${C} .pin .tb{position:absolute;left:0;right:0;top:44%;height:34%;background:linear-gradient(#1f3f8a,#13285a);border:3px solid #2b1640;border-radius:8px;transform:perspective(120px) rotateX(28deg);overflow:hidden}
.${C} .pin .bp{position:absolute;width:18%;aspect-ratio:1;border-radius:50%;background:#ffd84d;border:2px solid #2b1640}
.${C} .pin .bp.lit{background:#fff;box-shadow:0 0 12px 4px #ffd84d}
.${C} .pin .ball{position:absolute;width:11%;aspect-ratio:1;border-radius:50%;background:#e8eef5;border:2px solid #2b1640;left:80%;top:80%}
.${C} .pin.play .ball{animation:${C}-ball 1.4s ease-in-out}
.${C} .pin .lg{position:absolute;bottom:0;width:8%;height:24%;background:#2b1640;border-radius:3px}
.${C} .npc{position:absolute;pointer-events:none;transform:translate(-50%,-90%)}
.${C} .npc svg{display:block}
.${C} .npc.bob svg{animation:${C}-bob 1.1s ease-in-out infinite}
.${C} .npc.hop svg{animation:${C}-hop .45s ease-out}
.${C} .arr{position:absolute;top:50%;z-index:10;width:48px;height:48px;margin-top:-24px;border-radius:50%;background:#ffd84d;border:3px solid #2b1640;box-shadow:0 4px 0 #2b1640,0 0 14px #ffd84d;font-size:20px;color:#2b1640;display:flex;align-items:center;justify-content:center;padding:0}
.${C} .arr:active{transform:translateY(3px);box-shadow:0 1px 0 #2b1640}
.${C} .arr.l{left:4px}.${C} .arr.r{right:4px}
.${C} .arr.off{opacity:.3}
.${C} .arr[hidden]{display:none}
.${C} .in{position:absolute;left:0;right:0;top:0;bottom:0;margin:0 auto;max-width:620px;pointer-events:none}
.${C} .in>*{pointer-events:auto}
.${C} .stn{position:absolute;border:0;padding:0;background:none}
.${C} .lbl{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;font-family:var(--display);font-size:13px;color:#fff;padding:0 7px;border-radius:8px;background:#2b1640;border:2px solid var(--c,#ff4fa3);box-shadow:0 0 8px var(--c,#ff4fa3);z-index:2}
.${C} .snack{left:2%;top:55%;width:34%;height:17%;--c:#ffd84d}
.${C} .snack .aw{position:absolute;left:0;right:0;top:0;height:22%;background:repeating-linear-gradient(90deg,#ff4fa3 0 14px,#fff 14px 28px);border:3px solid #2b1640;border-radius:8px 8px 0 0}
.${C} .snack .ct{position:absolute;left:0;right:0;bottom:0;height:42%;background:linear-gradient(#ff9f43,#e2741b);border:3px solid #2b1640;border-radius:4px 4px 8px 8px;z-index:2}
.${C} .snack .ct:before{content:"";position:absolute;left:6%;right:6%;top:30%;height:3px;background:#ffd84d;box-shadow:0 0 6px #ffd84d}
.${C} .snack .pm{position:absolute;left:6%;bottom:38%;width:30%;height:44%;background:rgba(255,255,255,.15);border:3px solid #2b1640;border-radius:4px;overflow:hidden;background-color:#a8302a}
.${C} .snack .pm:before{content:"";position:absolute;inset:3px;background:rgba(255,240,200,.3)}
.${C} .snack .pm i{position:absolute;width:8px;height:8px;border-radius:50%;background:#fff6cf;border:1px solid #c9a24a;bottom:2px;animation:${C}-pop 1.3s ease-out infinite}
.${C} .snack .sl{position:absolute;right:6%;bottom:38%;width:34%;height:44%;display:flex;gap:3px}
.${C} .snack .sl i{flex:1;border:3px solid #2b1640;border-radius:8px 8px 3px 3px;background:repeating-linear-gradient(135deg,#36d6ff 0 6px,#8ae8ff 6px 12px);background-size:200% 200%;animation:${C}-swirl 2s linear infinite}
.${C} .snack .sl i+i{background-image:repeating-linear-gradient(135deg,#ff4fa3 0 6px,#ff9fd0 6px 12px)}
.${C} .snack .npc{left:50%;top:62%;z-index:1}
.${C} .snack .lbl{top:-14px}
.${C} .hock{left:38.5%;top:57%;width:23%;height:14%;--c:#36d6ff}
.${C} .hock .tb{position:absolute;left:0;right:0;top:12%;height:58%;background:#1e88e5;border:3px solid #2b1640;border-radius:10px;box-shadow:0 0 12px #36d6ff;overflow:hidden;background-image:radial-gradient(rgba(255,255,255,.35) 1px,transparent 1.5px);background-size:8px 8px}
.${C} .hock .tb:before{content:"";position:absolute;left:50%;top:0;bottom:0;width:3px;margin-left:-1.5px;background:#ff4fa3}
.${C} .hock .tb:after{content:"";position:absolute;left:50%;top:50%;width:30%;aspect-ratio:1;transform:translate(-50%,-50%);border:3px solid #ff4fa3;border-radius:50%}
.${C} .hock .pk{position:absolute;left:20%;top:50%;width:14%;aspect-ratio:1;border-radius:50%;background:#2b1640;border:2px solid #ffd84d;transform:translate(-50%,-50%);z-index:2}
.${C} .hock.play .pk{animation:${C}-puck 1.6s linear}
.${C} .hock .lg{position:absolute;bottom:0;width:8%;height:32%;background:#2b1640;border-radius:2px}
.${C} .hock .sc{position:absolute;left:50%;top:-6px;transform:translateX(-50%);font-family:var(--display);font-size:13px;color:#ffd84d;background:#2b1640;border-radius:6px;padding:0 6px;white-space:nowrap;text-shadow:0 0 6px #ffd84d}
.${C} .hock .npc{left:96%;top:62%}
.${C} .prize{right:2%;top:55%;width:33%;height:17%;--c:#7be04a}
.${C} .prize .sh{position:absolute;left:4%;right:4%;top:6%;height:42%;background:#2b1640;border:3px solid #7be04a;border-radius:6px;display:flex;justify-content:space-around;align-items:center;box-shadow:0 0 10px #7be04a}
.${C} .prize .sh span{position:relative;width:22%;aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:20px}
.${C} .prize .sh span .ii,.${C} .prize .sh span svg{width:100%;height:100%;display:grid;place-items:center;font-size:clamp(18px,6.5vw,30px)}
.${C} .prize .sh span em{position:absolute;right:-4px;bottom:-4px;font-style:normal;font-size:11px;background:#7be04a;color:#2b1640;border-radius:50%;width:14px;height:14px;line-height:14px;text-align:center;border:1.5px solid #2b1640}
.${C} .prize .ct{position:absolute;left:0;right:0;bottom:0;height:44%;background:linear-gradient(rgba(150,230,255,.35),rgba(80,150,220,.5));border:3px solid #2b1640;border-radius:6px;box-shadow:inset 0 0 10px rgba(255,255,255,.4)}
.${C} .prize .ct:before{content:"";position:absolute;left:0;right:0;top:-6px;height:6px;background:#7be04a;border:2px solid #2b1640;border-radius:3px}
.${C} .prize .bl{position:absolute;left:0;right:0;bottom:-6px;display:flex;justify-content:space-around}
.${C} .prize .bl i{width:6px;height:6px;border-radius:50%;background:#ffd84d;box-shadow:0 0 6px #ffd84d;animation:${C}-blink 1s steps(1) infinite}
.${C} .prize .bl i:nth-child(2n){animation-delay:-.5s}
.${C} .prize .lbl{top:-14px}
.${C} .pad{left:3%;top:79%;width:27%;height:18%;--c:#ff4fa3}
.${C} .pad .mat{position:absolute;left:0;right:0;bottom:0;height:78%;transform:perspective(160px) rotateX(38deg);transform-origin:50% 100%;background:#c8c8d8;border:3px solid #2b1640;border-radius:8px;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);gap:3px;padding:4px}
.${C} .pad .t{background:#3a3a55;border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:14px;color:#fff;transition:background .1s,box-shadow .1s}
.${C} .pad .t.a{background:#5a4bb0}
.${C} .pad .t.lit{background:#ffd84d;color:#2b1640;box-shadow:0 0 14px 4px #ffd84d}
.${C} .pad .lbl{top:-2px}
.${C} .board{left:32%;top:76%;width:17%;height:21%;--c:#36d6ff}
.${C} .board .sc2{position:absolute;left:0;right:0;top:0;height:64%;background:#07122a;border:3px solid #2b1640;border-radius:8px;box-shadow:0 0 12px #36d6ff,inset 0 0 8px #36d6ff;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden}
.${C} .board .sc2 b{font-family:var(--display);font-weight:400;font-size:11px;color:#36d6ff;text-shadow:0 0 6px #36d6ff;line-height:1.1;text-align:center}
.${C} .board .sc2 span{font-size:18px;animation:${C}-bob 1.4s ease-in-out infinite}
.${C} .board .leg{position:absolute;left:38%;right:38%;top:62%;bottom:4%;background:#3a1f6e;border:3px solid #2b1640;border-top:0}
.${C} .board .ft{position:absolute;left:14%;right:14%;bottom:0;height:8%;background:#3a1f6e;border:3px solid #2b1640;border-radius:6px}
.${C} .booth{right:2%;top:74.5%;width:24%;height:24%;--c:#ffd84d}
.${C} .booth .bx{position:absolute;inset:14% 0 0;background:#5b2c9e;border:3px solid #2b1640;border-radius:8px 8px 4px 4px;overflow:hidden}
.${C} .booth .cu{position:absolute;left:8%;right:8%;top:8%;bottom:0;background:repeating-linear-gradient(90deg,#e0245e 0 8px,#b0194a 8px 16px);border:2px solid #2b1640;border-bottom:0;transform-origin:0 0;transform:scaleX(.35);transition:transform .35s}
.${C} .booth.shut .cu{transform:scaleX(1)}
.${C} .booth .fx{position:absolute;inset:0;background:#fff;opacity:0}
.${C} .booth.snap .fx{animation:${C}-flash .3s}
.${C} .booth .tp{position:absolute;left:0;right:0;top:0;height:18%;background:#ffd84d;border:3px solid #2b1640;border-radius:8px;display:flex;align-items:center;justify-content:center;font-family:var(--display);font-size:12px;color:#2b1640;z-index:2}
.${C} .booth .bl2{position:absolute;left:4%;right:4%;top:-3px;display:flex;justify-content:space-between;z-index:3}
.${C} .booth .bl2 i{width:6px;height:6px;border-radius:50%;background:#fff;box-shadow:0 0 6px #fff;animation:${C}-blink .7s steps(1) infinite}
.${C} .booth .bl2 i:nth-child(2n){animation-delay:-.35s}
.${C} .tok{position:absolute;left:45%;top:68.5%;width:46px;height:46px;margin-left:-23px;border:0;padding:0;background:none;z-index:6}
.${C} .tok i{position:absolute;left:50%;top:58%;width:16px;height:9px;margin-left:-8px;border-radius:50%;background:#ffd84d;border:2px solid #2b1640;box-shadow:0 0 8px #ffd84d}
.${C} .tok b{position:absolute;left:60%;top:16%;font-size:14px;animation:${C}-twink 1.4s ease-in-out infinite}
.${C} .stool{position:absolute;z-index:7;width:44px;height:var(--sh,24px);transform:translate(-50%,-100%);pointer-events:none}
.${C} .stool:before{content:"";position:absolute;left:0;right:0;top:0;height:8px;background:#ff4fa3;border:3px solid #2b1640;border-radius:6px}
.${C} .stool:after{content:"";position:absolute;left:30%;right:30%;top:8px;bottom:0;background:#9aa3b5;border:3px solid #2b1640;border-top:0}
.${C} .walker{position:absolute;z-index:6;top:52%;pointer-events:none;transform:translate(-50%,-90%);transition:left 7s linear}
.${C} .walker svg{display:block}
.${C} .sheet{position:absolute;left:8px;right:8px;bottom:8px;z-index:30;max-width:420px;margin:0 auto;max-height:calc(100% - 70px);overflow:auto;background:var(--card,#fffdf8);color:var(--ink,#2b1640);border:4px solid #2b1640;border-radius:22px;box-shadow:0 6px 0 #2b1640,0 0 24px rgba(255,79,163,.6);padding:10px 12px 12px;animation:${C}-up .3s cubic-bezier(.2,1.4,.4,1)}
.${C} .sheet h3{margin:0 44px 6px 2px;font-family:var(--display);font-weight:400;font-size:22px;line-height:1.1}
.${C} .sheet .x{position:absolute;right:8px;top:8px;width:44px;height:44px;border-radius:50%;border:3px solid #2b1640;background:#fff;color:#2b1640;font-size:18px;padding:0;box-shadow:0 3px 0 #2b1640}
.${C} .row{display:flex;align-items:center;gap:10px;padding:6px 2px;border-top:2px dashed #e5dcef}
.${C} .row:first-of-type{border-top:0}
.${C} .row .ic{width:44px;height:44px;flex:0 0 44px;display:flex;align-items:center;justify-content:center;font-size:32px}
.${C} .row .ic .ii,.${C} .row .ic svg{width:44px;height:44px;display:block}
.${C} .row .nm{flex:1;font-weight:800;font-size:15px;line-height:1.15}
.${C} .row .nm small{display:block;font-weight:600;font-size:12px;color:var(--ink-soft,#6b5a80)}
.${C} .row .btn{min-width:84px;min-height:44px;white-space:nowrap}
.${C} .row .own{font-weight:800;color:#3c9f27;min-width:84px;text-align:center}
.${C} .row.hs{width:100%;background:none;border-left:0;border-right:0;border-bottom:0;text-align:left;min-height:48px;color:inherit}
.${C} .row.hs .sc3{font-family:var(--display);font-size:20px;color:#b0306a}
.${C} .row.hs .sc3.no{font-family:var(--body);font-size:13px;color:var(--ink-soft,#6b5a80);font-weight:700}
.${C} .dance{position:absolute;left:3%;right:3%;top:53%;z-index:12;display:flex;gap:6px;justify-content:center;max-width:460px;margin:0 auto;padding:8px;background:rgba(20,10,46,.85);border:3px solid #ff4fa3;border-radius:18px;box-shadow:0 0 16px #ff4fa3;animation:${C}-up .25s}
.${C} .dance button{flex:1;max-width:76px;min-height:56px;border-radius:14px;border:3px solid #2b1640;background:#5a4bb0;color:#fff;font-size:26px;box-shadow:0 4px 0 #2b1640;padding:0}
.${C} .dance button.lit{background:#ffd84d;color:#2b1640;box-shadow:0 1px 0 #2b1640,0 0 16px #ffd84d;transform:translateY(3px)}
.${C} .dance button.ok{background:#7be04a;color:#2b1640;font-size:22px}
.${C} .strip{position:absolute;left:50%;top:50%;z-index:25;width:118px;transform:translate(-50%,-50%) rotate(-4deg);background:#fff;border:3px solid #2b1640;border-radius:6px;padding:6px 6px 4px;box-shadow:0 8px 0 rgba(0,0,0,.35);animation:${C}-strip .5s cubic-bezier(.2,1.4,.4,1);pointer-events:none}
.${C} .strip.out{transition:transform .45s ease-in,opacity .45s;transform:translate(-50%,40%) rotate(8deg);opacity:0}
.${C} .strip .fr{position:relative;height:min(76px,12vh);margin-bottom:5px;background:linear-gradient(#ffd0e6,#c7b3ff);border:2px solid #2b1640;display:flex;align-items:flex-end;justify-content:center;overflow:hidden;opacity:0;animation:${C}-in .2s forwards}
.${C} .strip .fr svg{height:115%;width:auto;margin-bottom:-14%}
.${C} .strip .fr em{position:absolute;font-style:normal;font-size:22px}
.${C} .strip p{margin:0;text-align:center;font-family:var(--display);font-size:12px;color:#2b1640}
.${C} .flashall{position:absolute;inset:0;background:#fff;z-index:28;pointer-events:none;animation:${C}-fade .35s forwards}
.${C}-root>.out-actor.${C}-dL svg{animation:${C}-dl .4s ease-out}
.${C}-root>.out-actor.${C}-dR svg{animation:${C}-dr .4s ease-out}
.${C}-root>.out-actor.${C}-dU svg{animation:${C}-du .4s ease-out}
.${C}-root>.out-actor.${C}-dD svg{animation:${C}-dd .4s ease-out}
.${C}-root>.out-actor.${C}-hid{opacity:0;transition:opacity .2s}
.${C}-root>.out-bubble{width:max-content;transform:translate(var(--bx),calc(-100% - var(--bub-up,120px)))}
@keyframes ${C}-dl{40%{transform:translateX(-14px) rotate(-14deg)}}
@keyframes ${C}-dr{40%{transform:translateX(14px) rotate(14deg)}}
@keyframes ${C}-du{40%{transform:translateY(-24px) scaleY(1.08)}}
@keyframes ${C}-dd{40%{transform:scale(1.15,.8);transform-origin:50% 100%}}
@keyframes ${C}-blink{50%{opacity:.25;box-shadow:none}}
@keyframes ${C}-flick{0%,100%{opacity:1}92%{opacity:1}93%{opacity:.3}94%{opacity:1}96%{opacity:.4}97%{opacity:1}}
@keyframes ${C}-sweep{to{left:70%}}
@keyframes ${C}-bob{50%{transform:translateY(-4px)}}
@keyframes ${C}-hop{40%{transform:translateY(-14px)}}
@keyframes ${C}-flash{50%{opacity:.95}}
@keyframes ${C}-fade{from{opacity:.9}to{opacity:0}}
@keyframes ${C}-pop{0%{transform:translateY(0)}40%{transform:translateY(-22px)}70%{transform:translateY(-6px)}100%{transform:translateY(0)}}
@keyframes ${C}-swirl{to{background-position:28px 28px}}
@keyframes ${C}-twink{0%,100%{opacity:.2;transform:scale(.6)}50%{opacity:1;transform:scale(1.2)}}
@keyframes ${C}-puck{0%{left:20%;top:50%}25%{left:50%;top:20%}50%{left:82%;top:60%}75%{left:45%;top:80%}100%{left:20%;top:50%}}
@keyframes ${C}-ball{0%{left:80%;top:80%}20%{left:80%;top:8%}40%{left:20%;top:20%}60%{left:50%;top:45%}80%{left:30%;top:70%}100%{left:80%;top:80%}}
@keyframes ${C}-up{from{transform:translateY(40px);opacity:0}}
@keyframes ${C}-strip{from{transform:translate(-50%,-140%) rotate(-20deg)}}
@keyframes ${C}-in{to{opacity:1}}
@media (max-width:520px){.${C} .sign{display:none}}
@media (prefers-reduced-motion:reduce){.${C} .sweep,.${C} .scr .ico,.${C} .bulbs i{animation:none}}
`;

  const carpet = () => {
    const s = `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"><rect width="140" height="140" fill="#1a0d3a"/><g opacity=".42" transform="translate(10 10)"><path d="M6 20q10-12 20 0t20 0" stroke="#ff4fa3" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M70 80q8-10 16 0t16 0" stroke="#36d6ff" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="90" cy="26" r="9" fill="#7be04a"/><ellipse cx="90" cy="26" rx="15" ry="4" fill="none" stroke="#ffd84d" stroke-width="3"/><circle cx="26" cy="86" r="6" fill="#ff9f43"/><path d="M58 40l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#ffd84d"/><path d="M106 104l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#b48cff"/><circle cx="40" cy="58" r="2.5" fill="#fff"/><circle cx="104" cy="58" r="2" fill="#fff"/><circle cx="12" cy="112" r="2" fill="#fff"/><path d="M44 104l10-6M49 98v12" stroke="#36d6ff" stroke-width="3" stroke-linecap="round"/></g></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  };

  WW.registerOuting({
    id: "arcade", name: "Neon Arcade", icon: "🕹️", order: 3,
    blurb: "Play games side by side, snacks & prizes",
    mount(root, api, makeActor) {
      const g = api.guinea, NAME = g.name || "Wheekie";
      const games = Object.values(WW.games || {}).filter(x => x && x.place === "arcade");
      const later = (fn, ms) => api.later(fn, ms);
      const wait = ms => new Promise(r => api.later(r, ms));
      const sfx = n => api.sfx(n);
      let busy = false, sheet = null, dance = null, lastTap = Date.now();
      let hockScore = [0, 0], pinScore = 12500;

      const findKey = () => { try { return typeof dayKey === "function" && G.flags.outFind && G.flags.outFind["arcade|" + dayKey()]; } catch (e) { return false; } };

      root.classList.add(C + "-root");
      const wrap = document.createElement("div"); wrap.className = C;
      const cabHTML = games.map((x, i) => `<button class="cab" data-gid="${esc(x.id)}" style="--c:${COLS[i % COLS.length]}" aria-label="Play ${esc(x.name)}">
          <span class="mq"><i></i><i></i><i></i></span>
          <span class="bd"><span class="scr"><span class="ico">${x.icon || "🎮"}</span><b>${esc(x.name)}</b><span class="fl"></span></span>
          <span class="pan"><i class="st"></i><i class="bt"></i><i class="bt"></i></span><span class="slot"><i></i></span></span></button>`).join("");
      const prizeShelf = PRIZES.map(([id]) => `<span data-shelf="${id}">${api.itemIcon(id)}${api.owns(id) ? "<em>✓</em>" : ""}</span>`).join("");
      const painted = typeof BD_ART !== "undefined" && BD_ART.arcade;  // painted room under the machines
      wrap.innerHTML = `<style>${CSS}${painted ? `.${C}{background:#22163f url(art/ico/bd-arcade.webp) 0 100%/100% 92.2% no-repeat!important}.${C} .wall,.${C} .floor{background:transparent!important}` : ""}</style>
        <div class="wall"><div class="sweep"></div><div class="sweep b"></div>
          <div class="bulbs">${"<i></i>".repeat(18)}</div><div class="tube t1"></div><div class="tube t2"></div>
          <div class="sign">★ ARCADE ★</div></div>
        <div class="floor"></div><div class="edge"></div>
        <div class="cabwrap"><div class="cabs">${cabHTML}
          <button class="pin" data-pin aria-label="Pinball"><span class="bg"><b>PINBALL</b><span class="ps">${pinScore}</span></span>
            <span class="tb"><i class="bp" style="left:20%;top:18%"></i><i class="bp" style="left:56%;top:12%"></i><i class="bp" style="left:38%;top:44%"></i><i class="ball"></i></span>
            <i class="lg" style="left:12%"></i><i class="lg" style="right:12%"></i>
            <span class="npc bob" style="left:50%;top:100%">${api.randomGuineaSVG(7, { size: 58, flip: true })}</span></button>
        </div><button class="arr l" aria-label="Scroll left">◀</button><button class="arr r" aria-label="Scroll right">▶</button></div>
        <div class="in">
          <button class="stn snack" data-snack aria-label="Snack bar"><span class="aw"></span><span class="pm">${[8, 26, 44, 62, 78].map((l, i) => `<i style="left:${l}%;animation-delay:-${i * .27}s"></i>`).join("")}</span><span class="sl"><i></i><i></i></span>
            <span class="npc" style="left:50%;top:62%">${api.randomGuineaSVG(3, { size: 46 })}</span><span class="ct"></span><span class="lbl">🍿 SNACKS</span></button>
          <button class="stn hock" data-hock aria-label="Air hockey"><span class="tb"><i class="pk"></i></span><i class="lg" style="left:12%"></i><i class="lg" style="right:12%"></i>
            <span class="sc">0 : 0</span><span class="npc">${api.randomGuineaSVG(11, { size: 44, flip: true })}</span></button>
          <button class="stn prize" data-prize aria-label="Prize counter"><span class="sh">${prizeShelf}</span><span class="ct"><span class="bl">${"<i></i>".repeat(6)}</span></span><span class="lbl">🎁 PRIZES</span></button>
          <button class="stn pad" data-pad aria-label="Dance pad"><span class="mat">${["", "⬆", "", "⬅", "", "➡", "", "⬇", ""].map((a, i) => `<span class="t${a ? " a" : ""}" data-t="${["", "U", "", "L", "", "R", "", "D", ""][i]}">${a}</span>`).join("")}</span><span class="lbl">💃 DANCE</span></button>
          <button class="stn board" data-board aria-label="High scores"><span class="sc2"><span>🏆</span><b>HI<br>SCORES</b></span><span class="leg"></span><span class="ft"></span></button>
          <button class="stn booth" data-booth aria-label="Photo booth"><span class="bx"><span class="cu"></span><span class="fx"></span></span><span class="tp">📸 PHOTO</span><span class="bl2">${"<i></i>".repeat(5)}</span></button>
          ${findKey() ? "" : `<button class="tok" data-tok aria-label="Something shiny"><i></i><b>✨</b></button>`}
        </div>`;
      root.appendChild(wrap);
      wrap.querySelector(".floor").style.backgroundImage = carpet();
      const $ = s => wrap.querySelector(s);
      const strip = $(".cabs"), arrL = $(".arr.l"), arrR = $(".arr.r");

      /* ---------- the guinea ---------- */
      const me = makeActor(root, g);
      const bub = root.querySelector(".out-bubble");
      let size = 100;
      const W = () => root.clientWidth || 360, H = () => root.clientHeight || 576;
      function layout() {
        size = Math.round(clamp(H() * .15, 74, 130));
        me.setSize(size); root.style.setProperty("--bub-up", Math.round(size * .92) + "px");
        updArrows();
      }
      function say(t, ms = 2600) {
        me.say(t, ms);
        if (!bub) return;
        const w = bub.offsetWidth || 160, cx = me.x / 100 * W();
        const left = clamp(cx - w / 2, 6, Math.max(6, W() - w - 6));
        root.style.setProperty("--bx", Math.round(left - cx) + "px");
      }
      const center = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
      const pctOf = el => { const r = el.getBoundingClientRect(), R = root.getBoundingClientRect(); return [((r.left + r.width / 2 - R.left) / R.width) * 100, ((r.bottom - R.top) / R.height) * 100]; };
      const meXY = () => { const r = me.el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .4]; };
      const go = (x, y, ms) => me.walkTo(clamp(x, 8, 92), clamp(y, 52, 97), ms);

      /* ---------- cabinets ---------- */
      function updArrows() {
        const over = strip.scrollWidth > strip.clientWidth + 4;
        arrL.hidden = arrR.hidden = !over;
        arrL.classList.toggle("off", strip.scrollLeft < 4);
        arrR.classList.toggle("off", strip.scrollLeft > strip.scrollWidth - strip.clientWidth - 4);
      }
      const step = () => Math.max(120, strip.clientWidth * .6);
      arrL.onclick = () => { sfx("whoosh"); strip.scrollBy({ left: -step(), behavior: "smooth" }); };
      arrR.onclick = () => { sfx("whoosh"); strip.scrollBy({ left: step(), behavior: "smooth" }); };
      strip.addEventListener("scroll", updArrows, { passive: true });
      function showCab(cab, smooth) {
        const target = cab.offsetLeft + cab.offsetWidth / 2 - strip.clientWidth / 2;
        if (smooth) { strip.scrollTo({ left: Math.max(0, target), behavior: "smooth" }); return; }
        strip.style.scrollBehavior = "auto"; strip.scrollLeft = Math.max(0, target); strip.style.scrollBehavior = "";
      }
      let stool = null;
      function putStool(x, y) {
        if (!stool) { stool = document.createElement("div"); stool.className = "stool"; wrap.appendChild(stool); }
        const sh = Math.round(clamp(size * .22, 18, 28));
        stool.style.setProperty("--sh", sh + "px"); stool.style.left = x + "%"; stool.style.top = y + "%";
        return sh / H() * 100;
      }
      const dropStool = () => { if (stool) { stool.remove(); stool = null; } };
      async function hopDown() {
        if (!stool) return;
        const x = me.x; dropStool(); await go(x, me.y + 6, 300);
      }
      async function playCab(cab) {
        const id = cab.dataset.gid, def = WW.games[id]; if (!def) return;
        if (busy) return; busy = true; closeSheet();
        sfx("click"); showCab(cab, true); await wait(380);
        await hopDown();
        const [x, y] = pctOf(cab); const fx = clamp(x, 8, 92), fy = clamp(y + 4, 52, 70);
        await go(fx, fy);
        const up = putStool(fx, fy); sfx("jump"); me.put(fx, fy - up); me.face("right"); me.mood("wow");
        cab.classList.add("go"); sfx("sparkle"); api.haptic(20);
        say(`${def.icon || "🎮"} ${def.name}! Let's GO!`, 1600);
        const [cx, cy] = center(cab.querySelector(".scr")); api.confetti(cx, cy, 14);
        await wait(1150);
        lastCab = { id, t: Date.now() };
        api.playGame(id);
      }
      strip.querySelectorAll(".cab").forEach(c => c.onclick = () => playCab(c));

      /* ---------- pinball (free, reacts to taps) ---------- */
      const pin = $("[data-pin]");
      pin.onclick = () => {
        pin.classList.remove("play"); void pin.offsetWidth; pin.classList.add("play");
        sfx("boop"); const bps = pin.querySelectorAll(".bp"), npc = pin.querySelector(".npc");
        [250, 550, 850].forEach((t, i) => later(() => {
          bps[i % 3].classList.add("lit"); sfx(i === 2 ? "sparkle" : "pop");
          pinScore += 500 * (i + 1); pin.querySelector(".ps").textContent = pinScore;
          later(() => bps[i % 3].classList.remove("lit"), 220);
        }, t));
        npc.classList.remove("hop"); void npc.offsetWidth; npc.classList.add("hop");
        later(() => pin.classList.remove("play"), 1450);
        api.cheer(2, center(pin));
        if (!busy) say(pick(["Ding ding DING!", "Flip the flippers!", "Pinball wizard wheek!"]), 1500);
      };

      /* ---------- air hockey (free) ---------- */
      const hock = $("[data-hock]");
      let hockBusy = false;
      hock.onclick = () => {
        if (hockBusy) return; hockBusy = true;
        hock.classList.remove("play"); void hock.offsetWidth; hock.classList.add("play");
        const npc = hock.querySelector(".npc");
        [0, 400, 800, 1200].forEach((t, i) => later(() => { sfx(i % 2 ? "hit" : "click"); if (i === 2) { npc.classList.remove("hop"); void npc.offsetWidth; npc.classList.add("hop"); } }, t));
        later(() => {
          const youWin = Math.random() < .6; hockScore[youWin ? 0 : 1]++;
          hock.querySelector(".sc").textContent = hockScore.join(" : ");
          sfx(youWin ? "win" : "fart"); hock.classList.remove("play"); hockBusy = false;
          const [x, y] = center(hock); api.floatText(x, y - 30, youWin ? "GOAL!" : "Oops!", youWin ? "#ffd84d" : "#ff8fc7");
          if (!busy) { say(youWin ? "GOOOAL! Wheek wheek!" : "Hey! That puck was slippery!", 1600); if (youWin) me.hop(); }
          api.cheer(3, [x, y]);
        }, 1600);
      };

      /* ---------- sheets (menus) ---------- */
      function closeSheet() { if (sheet) { sheet.remove(); sheet = null; } }
      function openSheet(title, body) {
        closeSheet();
        sheet = document.createElement("div"); sheet.className = "sheet";
        sheet.innerHTML = `<button class="x" aria-label="Close">✕</button><h3>${title}</h3>${body}`;
        sheet.querySelector(".x").onclick = e => { e.stopPropagation(); sfx("click"); closeSheet(); };
        wrap.appendChild(sheet); return sheet;
      }

      /* ---------- snack bar (paid) ---------- */
      $("[data-snack]").onclick = async () => {
        if (busy) return; busy = true; sfx("click");
        await hopDown(); await go(20, 74); me.face("left");
        say(pick(["Snacks! SNACKS!", "I smell popcorn!", "Mmm, cheesy smells..."]), 1800);
        const s = openSheet("🍿 Snack Bar", SNACKS.map(x => `<div class="row"><span class="ic">${x.ico}</span><span class="nm">${x.name}<small>+${x.food} food</small></span><button class="btn small green" data-buy="${x.id}">🪙 ${x.price}</button></div>`).join(""));
        busy = false;
        s.querySelectorAll("[data-buy]").forEach(b => b.onclick = async e => {
          e.stopPropagation(); if (busy) return;
          const x = SNACKS.find(q => q.id === b.dataset.buy);
          if (!api.buy({ name: x.name, price: x.price, ico: x.id === "nachos" ? "🧀" : x.ico, food: x.food, joy: x.joy }, b)) { say("Not enough coins... *sad wheek*", 1800); return; }
          busy = true; closeSheet();
          const sb = $("[data-snack]"), npc = sb.querySelector(".npc");
          npc.classList.add("hop"); later(() => npc.classList.remove("hop"), 460);
          const [sx, sy] = center(sb); api.confetti(sx, sy - 20, 10); sfx(x.id === "slushie" ? "gulp" : "crunch");
          await wait(350); await me.eat(x.ico);
          if (x.id === "slushie") sfx("burp");
          me.mood("happy"); say(pick(x.line), 2200); await me.hop(); busy = false;
        });
      };

      /* ---------- prize counter (paid, fixed real items) ---------- */
      function prizeBody() {
        return `<p style="margin:0 0 6px;font-size:13px;font-weight:700;color:#6b5a80">Real prizes for your closet and hutch!</p>` + PRIZES.map(([id, price]) => {
          const it = ITEM[id]; if (!it) return "";
          const owned = api.owns(id);
          return `<div class="row"><span class="ic">${api.itemIcon(id)}</span><span class="nm">${esc(it.name)}<small>${it.cat === "outfit" ? "Outfit" : "Hutch decor"}</small></span>${owned ? `<span class="own">Owned ✓</span>` : `<button class="btn small pink" data-prz="${id}">🪙 ${price}</button>`}</div>`;
        }).join("");
      }
      function wirePrizes(s) {
        s.querySelectorAll("[data-prz]").forEach(b => b.onclick = async e => {
          e.stopPropagation(); if (busy) return;
          const id = b.dataset.prz, price = (PRIZES.find(p => p[0] === id) || [])[1];
          if (!api.buyItem(id, price, b)) { say("I need more coins for that one!", 1800); return; }
          busy = true; closeSheet();
          const shelf = wrap.querySelector(`[data-shelf="${id}"]`);
          if (shelf && !shelf.querySelector("em")) shelf.insertAdjacentHTML("beforeend", "<em>✓</em>");
          const [x, y] = shelf ? center(shelf) : center($("[data-prize]"));
          sfx("fanfare"); api.confetti(x, y, 40); api.hearts(...meXY(), 5); api.haptic(30);
          me.mood("wow"); say(`${ITEM[id].name}! It's MINE! Wheeek!`, 2400);
          await me.spin(); await me.hop(); me.mood("happy"); busy = false;
        });
      }
      $("[data-prize]").onclick = async () => {
        if (busy) return; busy = true; sfx("click");
        await hopDown(); await go(80, 74); me.face("right");
        say(pick(["Ooooh, shiny prizes!", "I want ALL of them!", "Prizes! Prizes!"]), 1800);
        wirePrizes(openSheet("🎁 Prize Counter", prizeBody()));
        busy = false;
      };

      /* ---------- hi-score board (free) ---------- */
      $("[data-board]").onclick = async () => {
        if (busy) return; busy = true; sfx("click");
        await hopDown(); await go(42, 93); me.face("left");
        const best = id => { try { return (G.best && G.best[id]) || 0; } catch (e) { return 0; } };
        const s = openSheet("🏆 Hi-Scores", games.length ? games.map(x => {
          const b = best(x.id);
          return `<button class="row hs" data-hs="${esc(x.id)}"><span class="ic">${x.icon || "🎮"}</span><span class="nm">${esc(x.name)}</span>${b ? `<span class="sc3">${b.toLocaleString()}</span>` : `<span class="sc3 no">Play it! ▶</span>`}</button>`;
        }).join("") : `<p>No games yet!</p>`);
        const top = games.map(x => [x, best(x.id)]).sort((a, b) => b[1] - a[1])[0];
        say(top && top[1] ? `My best is ${top[0].name}!` : "Let's set some records!", 2200);
        api.cheer(2, center($("[data-board]"))); sfx("sparkle");
        s.querySelectorAll("[data-hs]").forEach(b => b.onclick = e => {
          e.stopPropagation(); closeSheet(); busy = false;
          const cab = strip.querySelector(`.cab[data-gid="${b.dataset.hs}"]`); if (cab) playCab(cab);
        });
        busy = false;
      };

      /* ---------- dance pad (free) ---------- */
      const pad = $("[data-pad]");
      const DIRS = { L: "⬅", U: "⬆", D: "⬇", R: "➡" };
      let moves = 0, danceIdle = 0;
      function endDance(msg) {
        if (!dance) return; dance.remove(); dance = null;
        pad.querySelectorAll(".t").forEach(t => t.classList.remove("lit"));
        if (msg) say(msg, 2200);
        busy = false;
      }
      function danceMove(d, btn) {
        lastTap = danceIdle = Date.now();
        const t = pad.querySelector(`.t[data-t="${d}"]`);
        [t, btn].forEach(el => { if (!el) return; el.classList.add("lit"); later(() => el.classList.remove("lit"), 260); });
        const cls = C + "-d" + d;
        if (d === "L") me.face("left"); if (d === "R") me.face("right");
        me.el.classList.remove(cls); void me.el.offsetWidth; me.el.classList.add(cls); later(() => me.el.classList.remove(cls), 420);
        sfx(["drum", "tick", "boop", "pop"]["LURD".indexOf(d)]); api.haptic(10);
        moves++;
        if (moves % 4 === 0) {
          const [x, y] = meXY(); api.confetti(x, y, 12); sfx("sparkle");
          say(pick(["Wheek-a-boogie!", "Popcorn dance!", "Look at my paws go!", "Combo x" + moves / 4 + "!"]), 1300);
          api.cheer(2, [x, y]);
        }
      }
      pad.onclick = async () => {
        if (busy) return; busy = true; sfx("click");
        await hopDown(); await go(16.5, 91); me.face("right");
        moves = 0; danceIdle = Date.now();
        say("Tap the arrows! I'll copy!", 2200);
        dance = document.createElement("div"); dance.className = "dance";
        dance.innerHTML = Object.entries(DIRS).map(([d, a]) => `<button data-d="${d}" aria-label="Dance ${d}">${a}</button>`).join("") + `<button class="ok" aria-label="Done dancing">✓</button>`;
        wrap.appendChild(dance);
        dance.querySelectorAll("[data-d]").forEach(b => b.onclick = e => { e.stopPropagation(); danceMove(b.dataset.d, b); });
        dance.querySelector(".ok").onclick = e => { e.stopPropagation(); sfx("fanfare"); api.cheer(3, meXY()); endDance(moves ? `${moves} moves! I'm a dance star!` : "Maybe next time..."); };
      };

      /* ---------- photo booth (free) ---------- */
      const booth = $("[data-booth]");
      booth.onclick = async () => {
        if (busy) return; busy = true; sfx("click");
        await hopDown(); await go(86, 96); say("Say CHEEEESE-y lettuce!", 1400);
        await wait(700); me.el.classList.add(C + "-hid"); booth.classList.add("shut"); sfx("whoosh");
        await wait(500);
        for (let i = 0; i < 4; i++) {
          booth.classList.remove("snap"); void booth.offsetWidth; booth.classList.add("snap"); sfx("click");
          const f = document.createElement("div"); f.className = "flashall"; wrap.appendChild(f); later(() => f.remove(), 400);
          await wait(520);
        }
        booth.classList.remove("shut"); me.el.classList.remove(C + "-hid"); sfx("pop");
        const poses = [["happy", false, "😝"], ["wow", true, "‼️"], ["sleepy", false, "💤"], ["happy", true, "💨"]];
        const st = document.createElement("div"); st.className = "strip";
        st.innerHTML = poses.map(([m, f, e], i) => `<div class="fr" style="animation-delay:${.15 + i * .25}s">${api.guineaSVG({ size: 80, mood: m, flip: f })}<em style="${i % 2 ? "left:6px" : "right:6px"};top:4px">${e}</em></div>`).join("") + `<p>${esc(NAME)} ★ ARCADE</p>`;
        wrap.appendChild(st);
        say(pick(["I look SO fancy!", "Ha! My toot face!", "Frame that one!"]), 2400);
        api.cheer(3, center(booth));
        await wait(3600); st.classList.add("out"); await wait(480); st.remove();
        busy = false;
      };

      /* ---------- daily find ---------- */
      const tok = $("[data-tok]");
      if (tok) tok.onclick = async e => {
        e.stopPropagation(); if (busy) return; busy = true; sfx("click");
        await hopDown(); await go(42, 73); me.face("right"); await me.wiggle();
        const [x, y] = center(tok);
        if (api.findToday()) {
          api.award(15, [x, y]); api.confetti(x, y, 20); sfx("coin");
          say("A lucky token under the table! Finders keepers!", 2600); me.mood("wow");
        } else say("Just dust bunnies...", 1800);
        tok.remove(); await me.hop(); me.mood("happy"); busy = false;
      };

      /* ---------- tapping the floor walks there ---------- */
      $(".floor").onclick = async e => {
        if (sheet) { closeSheet(); return; }
        if (busy || dance) return;
        const R = root.getBoundingClientRect();
        const x = (e.clientX - R.left) / R.width * 100, y = (e.clientY - R.top) / R.height * 100;
        busy = true; sfx("tick"); await hopDown(); await go(x, y); busy = false;
      };
      wrap.addEventListener("click", () => { lastTap = Date.now(); }, true);

      /* ---------- ambient: guineas strolling by, idle chatter ---------- */
      let seed = 20;
      function stroll() {
        const ltr = Math.random() < .5, w = document.createElement("div"); w.className = "walker";
        w.innerHTML = api.randomGuineaSVG(seed++, { size: Math.round(size * .6), flip: !ltr });
        w.style.left = ltr ? "-12%" : "112%"; wrap.appendChild(w);
        const s = w.querySelector("svg"); if (s) s.classList.add("walking");
        later(() => { w.style.left = ltr ? "112%" : "-12%"; }, 40);
        later(() => w.remove(), 7300);
      }
      api.every(stroll, 13000); later(stroll, 2500);
      const IDLE = [`${NAME} is the arcade champ!`, "Blinky blinky lights!", "This carpet looks like SPACE!", "Beep boop! Wheek wheek!", "I smell popcorn...", "Which game next?", "My paws want to dance!"];
      api.every(() => {
        if (dance && Date.now() - danceIdle > 9000) { endDance("Phew! Dance break!"); return; }
        if (busy || sheet || dance || Date.now() - lastTap < 4500) return;
        const r = Math.random();
        if (r < .35) say(pick(IDLE), 2200);
        else if (r < .55) { me.face(Math.random() < .5 ? "left" : "right"); me.wiggle(); }
        else if (r < .8) { busy = true; hopDown().then(() => go(30 + Math.random() * 45, 80 + Math.random() * 15)).then(() => { busy = false; }); }
        else { me.hop(); sfx("wheek"); }
      }, 5200);

      /* ---------- arrive or come back from a game ---------- */
      const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => layout()) : null;
      if (ro) ro.observe(root);
      layout();
      const back = lastCab && Date.now() - lastCab.t < 20 * 60 * 1000 && WW.games[lastCab.id] ? lastCab : null;
      lastCab = null;
      const backCab = back && strip.querySelector(`.cab[data-gid="${back.id}"]`);
      if (backCab) {
        showCab(backCab, false);
        const [x, y] = pctOf(backCab); const fx = clamp(x, 8, 92), fy = clamp(y + 4, 52, 70);
        const up = putStool(fx, fy); me.put(fx, fy - up); me.face("right"); me.mood("happy");
        const def = WW.games[back.id], b = (G.best && G.best[back.id]) || 0;
        const lines = [`${def.name} was SO fun!`, `Again! More ${def.name}!`, `My paws are sweaty from ${def.name}!`, `I popcorned at ${def.name}!`];
        busy = true;
        later(() => { say(`${def.icon || ""} ${pick(lines)}${b ? ` Best: ${b.toLocaleString()}!` : ""}`, 3000); me.hop(); }, 250);
        later(() => { busy = false; }, 1200);
      } else {
        me.put(55, 99); me.face("right");
        busy = true;
        go(58, 92, 700).then(() => { say(`Wheek! The ARCADE! ${NAME} loves it here!`, 2600); sfx("wheek"); busy = false; });
      }
      later(updArrows, 60);

      return {
        destroy() {
          if (ro) ro.disconnect();
          strip.removeEventListener("scroll", updArrows);
          root.classList.remove(C + "-root");
          root.style.removeProperty("--bx"); root.style.removeProperty("--bub-up");
          wrap.remove();
        },
      };
    },
  });
})();
