/* Wheek World outing: Wheekie's Café.
   A cosy guinea restaurant. Your guinea walks in and sits at a table; tap the menu on the table (or the
   chalkboard) to open a menu card and order a dish. The waiter guinea fetches it from the kitchen hatch,
   sets it down, and your guinea munches it (favourite foods get extra excitement).
   Free fun: jukebox dance party, blow out the birthday candle, chat with a customer, clink glasses,
   peek in the kitchen (chef flips pancakes), wave out the window. Daily find: one free lucky fortune cookie.
   Take-home: a Hay Birthday Cake that goes in the bag (ITEM haycake). */
(function () {
  "use strict";
  const C = "o-cafe";
  const pick = a => a[(Math.random() * a.length) | 0];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const wait = ms => new Promise(r => setTimeout(r, ms));

  const DISHES = [
    { id: "cake", name: "Carrot Cake", ico: "🍰", price: 30, food: 20, joy: 8, desc: "Carrot sponge, cream on top", fav: ["carrot"] },
    { id: "salad", name: "Dandelion Salad", ico: "🥗", price: 20, food: 18, joy: 5, health: 6, desc: "Dandelions and lettuce", fav: ["dandelion", "lettuce"] },
    { id: "pancakes", name: "Hay Pancakes", ico: "🥞", price: 25, food: 25, joy: 6, energy: 5, desc: "Fluffy, with celery syrup", fav: ["celery"] },
    { id: "smoothie", name: "Strawberry Smoothie", ico: "🥤", price: 25, food: 15, joy: 10, desc: "Pink and slurpy (toot risk!)", fav: ["strawberry"] },
    { id: "sushi", name: "Cucumber Sushi", ico: "🍣", price: 30, food: 20, joy: 8, desc: "Cucumber rolls, no fish", fav: ["cucumber"] },
    { id: "special", name: "Chef's Special", ico: "🍉", price: 45, food: 30, joy: 10, desc: "Watermelon tower with a pepper hat", fav: ["watermelon", "pepper"] },
  ];
  const TAKEHOME = { id: "haycake", price: 50 };
  const SONGS = ["Wheek Wheek Boogie", "Hay Fever", "Popcorn Party", "Carrot Top Pop", "Squeak to Me", "Toot Toot Tango"];
  const FORTUNES = [
    "You will find a sock. It will be yours forever.",
    "A big crunchy carrot is in your future.",
    "Today you will popcorn so high you see the moon.",
    "Someone will say you are fluffy. They are right.",
    "Beware of baths. Trust the hay.",
    "Lucky number: 7 lettuce leaves.",
    "A toot will make a friend laugh today.",
  ];
  const CHATS = [
    ["I once ate a whole sock. Delicious.", "...I'll stick to the salad."],
    ["I'm not chubby, I'm fluffy-licious!", "Same!!"],
    ["The hay here is SO crunchy. 10 out of 10.", "Wheek of approval!"],
    ["I popcorned so hard I hit the ceiling!", "Legend."],
    ["Psst... the waiter tooted. I heard it.", "*giggle wheek*"],
    ["My human calls me Sir Squeaks-a-Lot.", "Very fancy!"],
    ["Is it rude to lick the plate? Asking for me.", "Lick away!"],
  ];
  const IDLE = ["This place smells like cake 😍", "*sniff sniff* pancakes!", "One of everything please!", "My tummy is rumbling... loudly", "Fancy! I wore my best fur", "Wheek! (that means waiter)", "Is that CUCUMBER SUSHI?!"];
  const GO_LINES = ["Ooh, what's that?", "Be right back!", "Wheek wheek!", "Coming!"];

  const INK = "#2b1640";
  const CSS = `
.${C}{position:absolute;inset:0;overflow:hidden;font-family:var(--body);color:var(--ink);-webkit-user-select:none;user-select:none;
  background:linear-gradient(#ffe9d6 0 54%,#c98a5a 54% 100%)}
.${C} button{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.${C} .cf-room{position:absolute;top:0;bottom:0;left:50%;transform:translateX(-50%);width:min(100%,640px);--u:1px}
.${C} .cf-wall{position:absolute;left:0;right:0;top:0;height:54%;
  background:repeating-linear-gradient(90deg,#ffe3ee 0 22px,#fff4e4 22px 44px);border-bottom:5px solid ${INK}}
.${C} .cf-wain{position:absolute;left:0;right:0;bottom:0;height:22%;background:repeating-linear-gradient(90deg,#9c5a3a 0 6px,#b46d47 6px 30px);border-top:4px solid ${INK}}
.${C} .cf-floor{position:absolute;left:0;right:0;top:54%;bottom:0;overflow:hidden;
  background-color:#fbefd9;background-image:conic-gradient(#e7c9a0 25%,transparent 0 50%,#e7c9a0 0 75%,transparent 0);background-size:calc(var(--u)*56) calc(var(--u)*56)}
.${C} .cf-floor::before{content:"";position:absolute;inset:0;background:linear-gradient(rgba(43,22,64,.16),transparent 30%)}
.${C} .cf-rug{position:absolute;left:24%;right:24%;bottom:2%;height:16%;border-radius:50%;background:#ff8fc7;border:4px solid ${INK};box-shadow:inset 0 0 0 6px #ffd0e6}
.${C} .tap{cursor:pointer;touch-action:manipulation}
.${C} .tap:active{filter:brightness(1.08)}
/* lamps */
.${C} .lamp{position:absolute;top:0;width:calc(var(--u)*34);margin-left:calc(var(--u)*-17);height:9%;transform-origin:50% 0;animation:${C}-swing 4s ease-in-out infinite alternate;pointer-events:none}
.${C} .lamp::before{content:"";position:absolute;left:50%;top:0;bottom:calc(var(--u)*16);border-left:3px solid ${INK}}
.${C} .lamp i{position:absolute;bottom:0;left:0;right:0;height:calc(var(--u)*18);background:var(--yellow);border:3px solid ${INK};border-radius:50% 50% 6px 6px/80% 80% 6px 6px}
.${C} .lamp i::after{content:"";position:absolute;left:50%;top:100%;width:160%;height:calc(var(--u)*40);transform:translateX(-50%);background:radial-gradient(ellipse at top,rgba(255,226,120,.55),transparent 70%)}
/* window */
.${C} .win{position:absolute;left:3%;top:12%;width:30%;height:24%;border:5px solid ${INK};border-radius:12px;overflow:hidden;
  background:linear-gradient(#8fe3ff,#d9f6ff 70%);box-shadow:0 4px 0 ${INK}}
.${C} .win .sun{position:absolute;right:8%;top:6%;font-size:calc(var(--u)*18)}
.${C} .win .cf-cloud{position:absolute;top:10%;left:-30%;font-size:calc(var(--u)*20);animation:${C}-cloud 26s linear infinite}
.${C} .win .houses{position:absolute;left:0;right:0;bottom:24%;display:flex;justify-content:space-around;font-size:calc(var(--u)*22);line-height:1}
.${C} .win .road{position:absolute;left:0;right:0;bottom:0;height:26%;background:#8a8296;border-top:3px solid ${INK}}
.${C} .win .road::after{content:"";position:absolute;left:0;right:0;top:45%;border-top:2px dashed #fff}
.${C} .win .pass{position:absolute;bottom:6%;left:110%;font-size:calc(var(--u)*22);line-height:1}
.${C} .win .pass.go{animation:${C}-pass 4.5s linear forwards}
.${C} .win .peek{position:absolute;left:50%;bottom:-70%;transform:translateX(-50%);transition:bottom .35s cubic-bezier(.3,1.6,.5,1)}
.${C} .win .peek.up{bottom:-8%}
.${C} .win .peek b{position:absolute;right:-6px;top:4px;font-size:calc(var(--u)*18);animation:${C}-wave .4s ease-in-out infinite alternate}
.${C} .win .bars{position:absolute;inset:0;background:linear-gradient(90deg,transparent calc(50% - 2px),${INK} 0 calc(50% + 2px),transparent 0)}
.${C} .curt{position:absolute;top:10%;width:9%;height:30%;background:repeating-linear-gradient(90deg,#ff8fc7 0 6px,#ff6fae 6px 12px);border:3px solid ${INK};border-radius:0 0 40% 40%;pointer-events:none}
.${C} .awn{position:absolute;left:1.5%;top:9.5%;width:33%;height:4%;border:3px solid ${INK};border-radius:8px;background:repeating-linear-gradient(90deg,#fff 0 14px,#ff6fae 14px 28px);pointer-events:none}
/* chalkboard */
.${C} .board{position:absolute;left:37%;top:11%;width:28%;height:21%;background:#2f5a46;border:6px solid #9c5a3a;outline:3px solid ${INK};border-radius:6px;
  color:#fff;font-family:var(--display);text-align:center;display:flex;flex-direction:column;justify-content:center;gap:1px;box-shadow:0 4px 0 ${INK};padding:0 2px}
.${C} .board b{font-weight:400;font-size:calc(var(--u)*17);letter-spacing:1px;text-shadow:0 0 2px #fff}
.${C} .board small{font-family:var(--body);font-weight:800;font-size:calc(var(--u)*10.5);opacity:.92;line-height:1.15;white-space:nowrap}
.${C} .board .chalk{position:absolute;bottom:-2px;right:6%;width:16px;height:5px;background:#fff;border-radius:2px}
/* kitchen hatch */
.${C} .hatch{position:absolute;left:68%;top:11%;width:29%;height:21%;background:#3d2a4f;border:5px solid ${INK};border-radius:10px 10px 4px 4px;overflow:hidden;box-shadow:0 4px 0 ${INK}}
.${C} .hatch .tiles{position:absolute;inset:0;background:repeating-linear-gradient(0deg,#e9f7ff 0 10px,#cfe9f7 10px 11px),repeating-linear-gradient(90deg,transparent 0 10px,#cfe9f7 10px 11px);background-blend-mode:multiply}
.${C} .hatch .pot{position:absolute;left:8%;bottom:4%;font-size:calc(var(--u)*16)}
.${C} .hatch .chef{position:absolute;display:block;width:calc(var(--u)*64);height:calc(var(--u)*64);left:52%;bottom:-80%;transform:translateX(-50%);transition:bottom .35s cubic-bezier(.3,1.5,.5,1)}
.${C} .hatch .chef.up{bottom:-8%}
.${C} .hatch .hat{position:absolute;left:12%;top:-2%;width:44%;height:36%;transform:rotate(-8deg);background:#fff;border:3px solid ${INK};border-radius:45% 45% 10% 10%/70% 70% 10% 10%}
.${C} .hatch .pan{position:absolute;right:-14%;top:30%;font-size:calc(var(--u)*20)}
.${C} .hatch .flip{position:absolute;right:2%;top:20%;font-size:calc(var(--u)*20);opacity:0}
.${C} .hatch .flip.go{animation:${C}-flip .9s ease-in-out}
.${C} .hatch .flip.head{animation:${C}-head 1.1s ease-in forwards}
.${C} .sign{position:absolute;left:72%;top:calc(11% + 6px);width:21%;height:4.5%;background:var(--yellow);border:3px solid ${INK};border-radius:8px;font-family:var(--display);font-size:calc(var(--u)*11);display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:3}
/* counter */
.${C} .counter{position:absolute;left:24%;right:0;top:40%;height:15%;background:repeating-linear-gradient(90deg,#c97b4f 0 24px,#b46d47 24px 26px);border:4px solid ${INK};border-right:0;border-radius:10px 0 0 4px;z-index:2}
.${C} .counter::before{content:"";position:absolute;left:-8px;right:0;top:-12px;height:12px;background:#f6d7b3;border:4px solid ${INK};border-right:0;border-radius:8px 0 0 8px}
.${C} .counter .logo{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font-family:var(--display);color:#fff4e4;font-size:calc(var(--u)*15);white-space:nowrap;-webkit-text-stroke:1px ${INK};text-shadow:0 2px 0 ${INK}}
.${C} .cf-on{position:absolute;bottom:60%;z-index:3;transform:translateX(-50%)}
.${C} .cup{display:flex;align-items:flex-end;justify-content:center;width:calc(var(--u)*50);height:calc(var(--u)*60);background:none;border:0;padding:0}
.${C} .cup .cc{position:relative;font-size:calc(var(--u)*30);line-height:1}
.${C} .cup .candle{position:absolute;left:50%;top:-12px;width:5px;height:14px;margin-left:-2px;background:repeating-linear-gradient(45deg,#fff 0 3px,#ff6fae 3px 6px);border:1.5px solid ${INK};border-radius:2px}
.${C} .cup .flame{position:absolute;left:50%;top:-30px;width:12px;height:18px;margin-left:-6px;background:radial-gradient(circle at 50% 70%,#fff6a8,#ffb020 60%,#ff6a00);border-radius:50% 50% 50% 50%/60% 60% 40% 40%;animation:${C}-flick .25s ease-in-out infinite alternate;transform-origin:50% 100%}
.${C} .cup.cf-out .flame{display:none}
.${C} .smoke{position:absolute;left:50%;top:-30px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:rgba(120,110,130,.6);animation:${C}-smoke 1.4s ease-out forwards;pointer-events:none}
.${C} .dome{width:calc(var(--u)*64);height:calc(var(--u)*58);pointer-events:none}
.${C} .dome svg{width:100%;height:100%;display:block;overflow:visible}
.${C} .bowl{display:flex;flex-direction:column;align-items:center;width:calc(var(--u)*56);height:calc(var(--u)*58);justify-content:flex-end;background:none;border:0;padding:0}
.${C} .bowl .bw{position:relative;width:calc(var(--u)*46);height:calc(var(--u)*22);background:var(--sky);border:3px solid ${INK};border-radius:0 0 50% 50%/0 0 100% 100%;display:flex;justify-content:center}
.${C} .bowl .ck{position:absolute;bottom:62%;font-size:calc(var(--u)*24);line-height:1;transition:transform .2s}
.${C} .bowl.cf-empty .ck{display:none}
.${C} .bowl .cf-tag{position:absolute;top:calc(100% + 4px);z-index:4;left:50%;transform:translateX(-50%) rotate(-6deg);background:var(--yellow);border:2px solid ${INK};border-radius:8px;font-weight:900;font-size:calc(var(--u)*9.5);padding:0 4px;white-space:nowrap;line-height:1.35;animation:${C}-bob 1.6s ease-in-out infinite}
.${C} .bowl.cf-empty .cf-tag{background:#eee;animation:none}
.${C} .mach{width:calc(var(--u)*40);height:calc(var(--u)*48);pointer-events:none}
.${C} .mach i{position:absolute;inset:0;background:#c7b3ff;border:3px solid ${INK};border-radius:8px 8px 4px 4px}
.${C} .mach i::after{content:"☕";position:absolute;left:50%;bottom:2px;transform:translateX(-50%);font-size:calc(var(--u)*16);font-style:normal}
.${C} .steam{position:absolute;bottom:100%;left:50%;width:0;height:0;pointer-events:none}
.${C} .steam s{position:absolute;bottom:0;width:6px;height:16px;margin-left:-3px;border-radius:50%;border-left:3px solid rgba(255,255,255,.95);opacity:0;animation:${C}-steam 2.4s ease-out infinite;text-decoration:none}
.${C} .steam s:nth-child(2){left:-7px;animation-delay:.8s}
.${C} .steam s:nth-child(3){left:7px;animation-delay:1.6s}
/* jukebox */
.${C} .juke{position:absolute;left:3%;bottom:44%;width:calc(var(--u)*72);height:calc(var(--u)*112);background:none;border:0;padding:0;z-index:4}
.${C} .juke svg{width:100%;height:100%;display:block;overflow:visible}
.${C} .juke .lt{animation:${C}-lights 1.2s steps(2) infinite}
.${C} .juke .lt.b{animation-delay:.6s}
.${C} .juke .song{position:absolute;left:14%;right:14%;top:29%;height:15%;overflow:hidden;background:#20142d;border-radius:3px;color:#7be04a;font-weight:900;font-size:calc(var(--u)*9);line-height:calc(var(--u)*17);white-space:nowrap}
.${C} .juke .song span{display:inline-block;padding-left:100%;animation:${C}-marq 6s linear infinite}
.${C} .juke.party{animation:${C}-thump .45s ease-in-out infinite alternate}
.${C} .cf-note{position:absolute;font-size:calc(var(--u)*20);font-weight:900;pointer-events:none;z-index:12;animation:${C}-note 1.6s ease-out forwards;color:#b0306a;text-shadow:0 2px 0 #fff}
/* plant */
.${C} .plant{position:absolute;right:1%;bottom:36%;width:calc(var(--u)*58);height:calc(var(--u)*96);z-index:4;pointer-events:none;transform-origin:50% 100%;animation:${C}-sway 3.5s ease-in-out infinite alternate}
.${C} .plant svg,.${C} .hang svg{width:100%;height:100%;display:block;overflow:visible}
.${C} .hang{position:absolute;left:33.5%;top:0;width:calc(var(--u)*34);height:17%;pointer-events:none;transform-origin:50% 0;animation:${C}-swing 5s ease-in-out infinite alternate}
/* tables */
.${C} .tbl{position:absolute;transform:translate(-50%,0);z-index:9;pointer-events:none}
.${C} .tbl svg{display:block;overflow:visible;width:100%;height:100%}
.${C} .tbl .ontop{position:absolute;left:0;right:0;top:-2px;height:0;pointer-events:none}
.${C} .tbl .ontop > *{position:absolute;bottom:0;transform:translateX(-50%);line-height:1}
.${C} .cust{position:absolute;transform:translate(-50%,-88%);z-index:5;background:none;border:0;padding:0}
.${C} .cust .bob{animation:${C}-munch 1.1s ease-in-out infinite alternate;transform-origin:50% 100%}
.${C} .cust svg{display:block}
.${C}.party .cust .bob{animation:${C}-dance .45s ease-in-out infinite alternate}
.${C} .meal{font-size:calc(var(--u)*24);animation:${C}-eat 5s steps(5) infinite}
.${C} .mug{font-size:calc(var(--u)*20)}
.${C} .mug .steam{bottom:90%}
.${C} .clinkfx{position:absolute;font-size:calc(var(--u)*34);z-index:12;pointer-events:none;animation:${C}-clink 1.1s ease-out forwards}
.${C} .cbub{position:absolute;z-index:11;transform:translate(-50%,-100%);max-width:min(62vw,230px);background:#fff;border:3px solid ${INK};border-radius:14px;padding:4px 10px;font-weight:800;font-size:13px;line-height:1.2;text-align:center;box-shadow:0 3px 0 ${INK};pointer-events:none;animation:${C}-pop .25s ease-out}
.${C} .cbub[hidden]{display:none}
/* waiter */
.${C} .waiter{position:absolute;z-index:7;transform:translate(-50%,-88%);pointer-events:none;transition:left 1.2s linear,top 1.2s linear}
.${C} .waiter svg.gp{display:block}
.${C} .waiter.walk svg.gp{animation:${C}-step .24s ease-in-out infinite alternate}
.${C} .waiter .tie{position:absolute;left:50%;top:60%;transform:translateX(-50%);font-size:calc(var(--u)*14);line-height:1}
.${C} .waiter .cf-tray{position:absolute;left:62%;top:-4%;width:calc(var(--u)*46);height:calc(var(--u)*30);transform:translateX(-50%) rotate(-4deg)}
.${C} .waiter .cf-tray::before{content:"";position:absolute;left:0;right:0;bottom:0;height:7px;background:#dfe4ec;border:3px solid ${INK};border-radius:50%}
.${C} .waiter .cf-tray::after{content:"";position:absolute;left:46%;bottom:-24px;width:4px;height:24px;background:#dfe4ec;border:2px solid ${INK};border-radius:2px}
.${C} .waiter .cf-tray b{position:absolute;left:50%;bottom:4px;transform:translateX(-50%);font-size:calc(var(--u)*22);line-height:1}
.${C} .dish{position:absolute;bottom:0;transform:translateX(-50%);font-size:calc(var(--u)*30);line-height:1;animation:${C}-pop .3s ease-out}
.${C} .dish::before{content:"";position:absolute;left:-18%;right:-18%;bottom:-4px;height:9px;background:#fff;border:3px solid ${INK};border-radius:50%;z-index:-1}
/* menu tent on her table */
.${C} .tent{position:absolute;bottom:0;transform:translateX(-50%);width:calc(var(--u)*52);height:calc(var(--u)*48);min-width:46px;min-height:46px;pointer-events:auto;
  background:#fff4e4;border:3px solid ${INK};border-radius:8px 8px 4px 4px;box-shadow:0 3px 0 ${INK};display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;font-size:11px;line-height:1.05;padding:0}
.${C} .tent span{font-size:20px}
.${C} .tent.cf-hint{animation:${C}-bob 1.2s ease-in-out infinite}
/* the menu card */
.${C} .menu{position:absolute;left:3%;right:3%;top:58px;z-index:15;background:#fffdf8;border:4px solid ${INK};border-radius:18px;box-shadow:0 6px 0 ${INK};padding:8px 8px 10px;
  transform-origin:50% 100%;animation:${C}-card .3s cubic-bezier(.3,1.4,.5,1);background-image:repeating-linear-gradient(0deg,transparent 0 23px,rgba(255,143,199,.16) 23px 24px)}
.${C} .menu[hidden]{display:none}
.${C} .menu .mh{display:flex;align-items:center;gap:6px;margin-bottom:6px;padding:0 2px}
.${C} .menu h3{margin:0;flex:1;font-family:var(--display);font-weight:400;font-size:19px;line-height:1.1}
.${C} .menu .purse{font-weight:900;font-size:13px;background:var(--yellow);border:2px solid ${INK};border-radius:999px;padding:1px 8px;white-space:nowrap}
.${C} .menu .mf{display:flex;justify-content:center;margin-top:8px}
.${C} .menu .mf .btn{min-height:44px;min-width:150px}
.${C} .menu .grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.${C} .dsh{position:relative;display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto auto;column-gap:6px;align-items:center;text-align:left;min-height:62px;
  background:#fff;border:3px solid ${INK};border-radius:12px;box-shadow:0 3px 0 ${INK};padding:4px 6px}
.${C} .dsh:active{transform:translateY(2px);box-shadow:0 1px 0 ${INK}}
.${C} .dsh .di{grid-row:1/4;font-size:28px;line-height:1}
.${C} .dsh b{font-size:12.5px;line-height:1.1;font-weight:900}
.${C} .dsh small{font-size:10.5px;line-height:1.15;font-weight:700;opacity:.8}
.${C} .dsh .fx{font-size:10.5px;align-items:flex-end;font-weight:900;color:#3c7a1c;line-height:1.2;display:flex;justify-content:space-between;gap:4px}
.${C} .dsh .pr{color:${INK};background:var(--yellow);border:2px solid ${INK};border-radius:999px;padding:0 5px;white-space:nowrap}
.${C} .dsh.fav{background:#fff2f8}
.${C} .dsh.fav::after{content:"❤️";position:absolute;right:-6px;top:-8px;font-size:14px}
.${C} .dsh.wide{grid-column:1/3;background:#f2fff0}
.${C} .dsh.nope{animation:${C}-nope .35s}
/* fortune slip */
.${C} .slip{position:absolute;left:50%;top:57%;cursor:pointer;transform:translateX(-50%);z-index:14;width:min(86%,320px);background:#fff;border:3px solid ${INK};border-radius:10px;box-shadow:0 4px 0 ${INK};padding:8px 14px;text-align:center;
  font-weight:800;font-size:14px;line-height:1.25;animation:${C}-unroll .45s cubic-bezier(.3,1.4,.5,1);background-image:linear-gradient(90deg,#ff6fae 0 6px,transparent 6px calc(100% - 6px),#ff6fae 0)}
.${C} .slip b{display:block;font-family:var(--display);font-weight:400;font-size:17px;margin-bottom:2px;color:#b0306a}
.${C} .slip button{margin-top:8px;min-height:44px}
@keyframes ${C}-swing{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes ${C}-sway{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
@keyframes ${C}-cloud{from{left:-30%}to{left:110%}}
@keyframes ${C}-pass{from{left:110%}to{left:-30%}}
@keyframes ${C}-wave{from{transform:rotate(-20deg)}to{transform:rotate(20deg)}}
@keyframes ${C}-flick{from{transform:scale(1,1) rotate(-4deg)}to{transform:scale(.9,1.1) rotate(4deg)}}
@keyframes ${C}-smoke{from{opacity:.9;transform:translateY(0) scale(.6)}to{opacity:0;transform:translateY(-34px) scale(2)}}
@keyframes ${C}-steam{0%{opacity:0;transform:translateY(0) scaleX(1)}30%{opacity:.9}100%{opacity:0;transform:translateY(-22px) scaleX(-1)}}
@keyframes ${C}-lights{from{fill:#ffd84d}to{fill:#ff6fae}}
@keyframes ${C}-marq{from{transform:translateX(0)}to{transform:translateX(-100%)}}
@keyframes ${C}-thump{from{transform:scale(1)}to{transform:scale(1.05,.96)}}
@keyframes ${C}-note{0%{opacity:0;transform:translate(0,0) scale(.5)}15%{opacity:1;transform:translate(0,-8px) scale(1.1)}100%{opacity:0;transform:translate(var(--dx,14px),-70px) rotate(20deg)}}
@keyframes ${C}-munch{from{transform:translateY(0) scaleY(1)}to{transform:translateY(1px) scaleY(.97)}}
@keyframes ${C}-dance{from{transform:rotate(-7deg) translateY(0)}to{transform:rotate(7deg) translateY(-6px)}}
@keyframes ${C}-eat{0%{transform:translateX(-50%) scale(1)}80%{transform:translateX(-50%) scale(.35)}100%{transform:translateX(-50%) scale(1)}}
@keyframes ${C}-step{from{transform:translateY(0) rotate(-2deg)}to{transform:translateY(-4px) rotate(2deg)}}
@keyframes ${C}-pop{from{transform:translate(-50%,-100%) scale(.5);opacity:0}}
@keyframes ${C}-card{from{transform:scale(.6) translateY(40px);opacity:0}}
@keyframes ${C}-unroll{from{transform:translateX(-50%) scaleX(.1);opacity:0}}
@keyframes ${C}-bob{0%,100%{translate:0 0}50%{translate:0 -3px}}
@keyframes ${C}-flip{0%{opacity:1;transform:translateY(0) rotate(0)}50%{opacity:1;transform:translateY(-38px) rotate(200deg)}100%{opacity:1;transform:translateY(0) rotate(360deg)}}
@keyframes ${C}-head{0%{opacity:1;transform:translate(0,0) rotate(0)}45%{opacity:1;transform:translate(-14px,-46px) rotate(220deg)}100%{opacity:1;transform:translate(-30px,-18px) rotate(380deg)}}
@keyframes ${C}-clink{0%{opacity:0;transform:translate(-50%,-50%) scale(.4)}25%{opacity:1;transform:translate(-50%,-60%) scale(1.25) rotate(-10deg)}45%{transform:translate(-50%,-60%) scale(1.1) rotate(10deg)}100%{opacity:0;transform:translate(-50%,-110%) scale(1)}}
@keyframes ${C}-nope{0%,100%{translate:0 0}25%{translate:-5px 0}75%{translate:5px 0}}
@media (prefers-reduced-motion: reduce){.${C} .lamp,.${C} .hang,.${C} .plant,.${C} .juke.party,.${C}.party .cust .bob{animation:none}}
`;

  /* ---------- art ---------- */
  const tableSVG = (cloth) => artSwap("cafe.table" + ({"#5fd3ff": "b", "#c7b3ff": "l", "#ff8fc7": "p"}[cloth] || "p"), `<svg viewBox="0 0 200 92" preserveAspectRatio="none" aria-hidden="true">
    <path d="M92 30 L84 88 L116 88 L108 30Z" fill="#9c5a3a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M70 88 Q100 80 130 88" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M8 12 Q100 -4 192 12 L184 46 Q172 54 160 46 Q148 56 134 46 Q120 56 106 46 Q92 56 78 46 Q64 56 50 46 Q36 54 22 46 Q12 52 6 44Z" fill="${cloth}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M14 20 Q100 6 186 20" fill="none" stroke="#fff" stroke-width="4" opacity=".7" stroke-linecap="round"/>
  </svg>`);
  const DOME = artSwap("cafe.dome", `<svg viewBox="0 0 64 58" aria-hidden="true">
    <ellipse cx="32" cy="53" rx="30" ry="4.5" fill="#dfe4ec" stroke="${INK}" stroke-width="3"/>
    <rect x="12" y="34" width="40" height="17" rx="4" fill="#ffb36b" stroke="${INK}" stroke-width="3"/>
    <path d="M12 38 Q18 44 22 38 Q27 44 32 38 Q37 44 42 38 Q47 44 52 38" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="14" y="27" width="36" height="9" rx="4" fill="#fff4e4" stroke="${INK}" stroke-width="3"/>
    <path d="M24 27 l4 -7 4 7" fill="#ff9f43" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M28 20 l-3 -5 M28 20 l3 -5" stroke="#3c9f27" stroke-width="3" stroke-linecap="round"/>
    <circle cx="42" cy="24" r="4" fill="#ff5a6f" stroke="${INK}" stroke-width="2.5"/>
    <path d="M4 52 Q4 4 32 4 Q60 4 60 52" fill="rgba(200,240,255,.35)" stroke="${INK}" stroke-width="3.5"/>
    <path d="M12 40 Q12 14 28 10" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".9"/>
    <circle cx="32" cy="3" r="4" fill="#ffd84d" stroke="${INK}" stroke-width="3"/>
  </svg>`);
  const JUKE = artSwap("cafe.juke", `<svg viewBox="0 0 72 112" aria-hidden="true">
    <path d="M4 108 L4 40 Q4 4 36 4 Q68 4 68 40 L68 108Z" fill="#ff6fae" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M12 104 L12 42 Q12 12 36 12 Q60 12 60 42 L60 104Z" fill="#ffd0e6" stroke="${INK}" stroke-width="3"/>
    <circle class="lt" cx="20" cy="26" r="4" stroke="${INK}" stroke-width="2"/><circle class="lt b" cx="36" cy="18" r="4" stroke="${INK}" stroke-width="2"/><circle class="lt" cx="52" cy="26" r="4" stroke="${INK}" stroke-width="2"/>
    <rect x="16" y="54" width="40" height="22" rx="4" fill="#5fd3ff" stroke="${INK}" stroke-width="3"/>
    <circle cx="27" cy="65" r="7" fill="#2b1640"/><circle cx="27" cy="65" r="2" fill="#ffd84d"/><circle cx="45" cy="65" r="7" fill="#2b1640"/><circle cx="45" cy="65" r="2" fill="#ff6fae"/>
    <g stroke="${INK}" stroke-width="2.5"><circle class="lt b" cx="22" cy="86" r="4.5"/><circle class="lt" cx="36" cy="86" r="4.5"/><circle class="lt b" cx="50" cy="86" r="4.5"/></g>
    <path d="M18 96 H54" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M18 101 H54" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  </svg>`);
  const PLANT = artSwap("cafe.plant", `<svg viewBox="0 0 58 96" aria-hidden="true">
    <path d="M29 62 Q10 40 4 18 Q22 30 29 56Z" fill="#5cc23a" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M29 62 Q48 40 54 14 Q36 30 29 56Z" fill="#7be04a" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M29 62 Q22 30 30 4 Q40 30 29 62Z" fill="#6fd444" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M29 64 Q8 56 2 40 Q20 44 29 60Z" fill="#4fae2f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M10 62 H48 L43 94 H15Z" fill="#ff9f43" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="7" y="58" width="44" height="9" rx="3" fill="#ffb36b" stroke="${INK}" stroke-width="3.5"/>
  </svg>`);
  const HANG = artSwap("cafe.hang", `<svg viewBox="0 0 34 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <path d="M17 0 V62 M17 62 L6 70 M17 62 L28 70" stroke="${INK}" stroke-width="2.5" fill="none"/>
    <path d="M4 70 H30 L26 86 H8Z" fill="#c7b3ff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M8 78 Q2 90 4 99 M14 82 Q12 92 14 98 M26 78 Q32 88 30 97 M20 82 Q22 92 20 99" stroke="#4fae2f" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M6 70 Q10 60 17 66 Q24 58 28 70" fill="#7be04a" stroke="${INK}" stroke-width="2.5"/>
  </svg>`);

  WW.registerOuting({
    id: "cafe", name: "Wheekie's Café", icon: "🍰", order: 2,
    blurb: "Order treats and eat out together",
    mount(root, api, makeActor) {
      const g = api.guinea, NAME = g.name || "Wheek";
      const favOf = d => d.fav.includes(g.fav);
      const takeItem = (typeof ITEM !== "undefined" && ITEM[TAKEHOME.id]) ? ITEM[TAKEHOME.id] : null;
      const steam = `<span class="steam"><s></s><s></s><s></s></span>`;
      const wrap = document.createElement("div");
      wrap.className = C;
      const painted = typeof BD_ART !== "undefined" && BD_ART.cafe;  // Geoff-style painted room under the furniture
      wrap.innerHTML = `<style>${CSS}${painted ? `.${C} .cf-room{background:#fbe3ea url(art/ico/bd-cafe.webp) 0 100%/100% 92.2% no-repeat}.${C} .cf-wall,.${C} .cf-floor{background:transparent!important}` : ""}</style><div class="cf-room">
        <div class="cf-wall"><div class="cf-wain"></div></div>
        <div class="cf-floor"><div class="cf-rug"></div></div>
        <div class="lamp" style="left:20%"><i></i></div><div class="lamp" style="left:52%;animation-delay:-1.3s"><i></i></div><div class="lamp" style="left:84%;animation-delay:-2.6s"><i></i></div>
        <div class="awn"></div>
        <button class="win tap" data-act="window" aria-label="Window">
          <span class="sun">☀️</span><span class="cf-cloud">☁️</span>
          <span class="houses"><span>🏠</span><span>🌳</span><span>🏪</span></span>
          <span class="peek">${api.randomGuineaSVG(41, { size: 54, mood: "happy" })}<b>👋</b></span>
          <span class="road"></span><span class="pass">🚗</span><span class="bars"></span>
        </button>
        <div class="curt" style="left:1.5%"></div><div class="curt" style="left:25.5%"></div>
        <div class="hang">${HANG}</div>
        <button class="board tap" data-act="menu" aria-label="Menu board"><b>MENU</b><small>🍰 Carrot Cake</small><small>🥞 Hay Pancakes</small><small>🍣 Cuke Sushi</small><i class="chalk"></i></button>
        <div class="sign">KITCHEN</div>
        <button class="hatch tap" data-act="kitchen" aria-label="Kitchen"><span class="tiles"></span><span class="pot">🍲</span>
          <span class="chef">${api.randomGuineaSVG(7, { size: 64, mood: "happy", flip: true })}<i class="hat"></i><span class="pan">🍳</span></span><span class="flip">🥞</span></button>
        <div class="counter"><span class="logo">Wheekie's</span></div>
        <button class="cf-on cup tap" data-act="candle" style="left:33%;top:auto" aria-label="Birthday cupcake"><span class="cc">🧁<i class="candle"></i><i class="flame"></i></span></button>
        <div class="cf-on dome" style="left:48%">${DOME}</div>
        <button class="cf-on bowl tap" data-act="cookie" style="left:64%" aria-label="Free fortune cookie"><span class="cf-tag">FREE 1 a day</span><span class="ck">🥠</span><span class="bw"></span></button>
        <div class="cf-on mach" style="left:84%"><i></i>${steam}</div>
        <button class="juke tap" data-act="juke" aria-label="Jukebox">${JUKE}<span class="song"><span>♪ ${SONGS[0]}</span></span></button>
        <div class="plant">${PLANT}</div>
        <button class="cust tap" data-act="chat" aria-label="Customer"><div class="bob">${api.randomGuineaSVG(23, { size: 72, mood: "happy" })}</div></button>
        <div class="tbl" data-t="a">${tableSVG("#5fd3ff")}<div class="ontop"><span class="meal" style="left:22%">🥗</span><span class="mug" style="left:80%">☕${steam}</span></div></div>
        <button class="cust tap" data-act="clink" aria-label="Customer"><div class="bob" style="animation-delay:-.5s">${api.randomGuineaSVG(88, { size: 72, mood: "happy", flip: true })}</div></button>
        <div class="tbl" data-t="b">${tableSVG("#c7b3ff")}<div class="ontop"><span class="mug" style="left:20%">🧃</span><span class="meal" style="left:80%;animation-delay:-2s">🍰</span></div></div>
        <div class="waiter"><span class="wg"></span><span class="tie">🎀</span><span class="cf-tray"><b></b></span></div>
        <div class="tbl" data-t="me">${tableSVG("#ff8fc7")}<div class="ontop"><button class="tent tap cf-hint" style="left:17%" data-act="menu" aria-label="Menu"><span>📜</span>Menu</button><span class="dishspot" style="left:64%"></span></div></div>
        <div class="cbub" data-b="a" hidden></div><div class="cbub" data-b="b" hidden></div><div class="cbub" data-b="w" hidden></div><div class="cbub" data-b="chef" hidden></div>
        <div class="menu" hidden></div>
      </div>`;
      root.appendChild(wrap);
      const room = wrap.querySelector(".cf-room");
      const $ = s => room.querySelector(s);
      const custA = room.querySelectorAll(".cust")[0], custB = room.querySelectorAll(".cust")[1];
      const tA = $("[data-t=a]"), tB = $("[data-t=b]"), tMe = $("[data-t=me]");
      const waiter = $(".waiter"), tray = $(".waiter .cf-tray"), trayB = $(".waiter .cf-tray b"), wg = $(".waiter .wg");
      const menu = $(".menu"), tent = $(".tent"), dishspot = $(".dishspot");
      const juke = $(".juke"), cupc = $(".cup"), bowl = $(".bowl"), chef = $(".hatch .chef"), flipEl = $(".hatch .flip");
      const pass = $(".win .pass"), peek = $(".win .peek");

      /* ---------- layout ---------- */
      const SEAT = { x: 50, y: 87 };
      const SPOT = { juke: [27, 64], candle: [33, 62], cookie: [60, 62], kitchen: [80, 63], chat: [39, 78], clink: [62, 78], window: [24, 62] };
      const A = { x: 20, y: 74 }, B = { x: 80, y: 74 };
      let U = 1, BASE = 100, wSize = 70;
      const pctPos = (el, x, y) => { el.style.left = x + "%"; el.style.top = y + "%"; };
      const sizeAt = y => Math.round(BASE * clamp(0.72 + (y - 55) / 32 * 0.24, 0.7, 0.98));
      function layout() {
        const W = room.clientWidth || 360, H = room.clientHeight || 576;
        U = clamp(Math.min(W / 380, H / 590), 0.78, 1.45);
        room.style.setProperty("--u", U + "px");
        BASE = Math.round(100 * U);
        const tw = Math.min(W * 0.36, 150 * U);
        const cs = Math.round(74 * U);
        [[tA, A], [tB, B]].forEach(([t, p]) => { t.style.width = tw + "px"; t.style.height = tw * 0.46 + "px"; t.style.left = p.x + "%"; t.style.top = `calc(${p.y}% - ${tw * 0.05}px)`; });
        const tm = Math.min(W * 0.46, 190 * U);
        tMe.style.width = tm + "px"; tMe.style.height = tm * 0.46 + "px"; tMe.style.left = SEAT.x + "%"; tMe.style.top = `calc(${SEAT.y}% - ${sizeAt(SEAT.y) * 0.1 + tm * 0.05}px)`;
        [[custA, A, false, 23], [custB, B, true, 88]].forEach(([c, p, flip, seed]) => {
          c.querySelector(".bob").innerHTML = api.randomGuineaSVG(seed, { size: cs, mood: "happy", flip });
          c.style.left = p.x + "%"; c.style.top = `calc(${p.y}% - ${tw * 0.05 + cs * 0.12}px)`;
        });
        wSize = Math.round(76 * U);
        drawWaiter();
        if (me) { me.setSize(sizeAt(me.y)); room.style.setProperty("--bub-up", Math.round(sizeAt(me.y) * 0.9) + "px"); }
      }
      let wFlip = false;
      function drawWaiter() { wg.innerHTML = api.randomGuineaSVG(55, { size: wSize, mood: "happy", flip: wFlip }); }

      /* ---------- the guinea ---------- */
      const me = makeActor(room, g);
      layout();
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => layout()) : null;
      if (ro) ro.observe(room);
      let busy = true, seated = false, menuOpen = false, wBusy = false;
      const vp = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
      const meVP = () => { const r = me.el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.35]; };
      async function goTo(x, y) {
        const s = sizeAt(y);
        await me.walkTo(x, y);
        if (!api.alive()) return;
        me.setSize(s); room.style.setProperty("--bub-up", Math.round(s * 0.9) + "px");
      }
      async function sit() {
        seated = false;
        await goTo(SEAT.x, SEAT.y);
        me.face("right"); seated = true;
      }

      /* ---------- speech for NPCs ---------- */
      const bubT = {};
      function npcSay(key, anchor, text, ms = 2400) {
        const b = room.querySelector(`.cbub[data-b="${key}"]`);
        const rr = room.getBoundingClientRect(), r = anchor.getBoundingClientRect();
        b.textContent = text; b.hidden = false;
        b.style.left = clamp(((r.left + r.width / 2 - rr.left) / rr.width) * 100, 18, 82) + "%";
        b.style.top = Math.max(60, r.top - rr.top - 4) + "px";
        b.style.animation = "none"; void b.offsetWidth; b.style.animation = "";
        clearTimeout(bubT[key]); bubT[key] = api.later(() => { b.hidden = true; }, ms);
      }

      /* ---------- waiter ---------- */
      let wx = 70, wy = 60;
      function waiterTo(x, y) {
        const d = Math.hypot(x - wx, (y - wy) * 1.5), ms = Math.max(400, d * 32);
        const f = x < wx; if (f !== wFlip && x !== wx) { wFlip = f; drawWaiter(); }
        waiter.style.transition = `left ${ms}ms linear, top ${ms}ms linear`;
        waiter.classList.add("walk"); wx = x; wy = y; pctPos(waiter, x, y);
        return new Promise(r => api.later(() => { waiter.classList.remove("walk"); r(); }, ms));
      }
      waiter.style.transition = "none"; pctPos(waiter, wx, wy);
      const WAY = [[40, 61], [70, 60], [36, 76], [64, 76], [88, 66], [52, 62]];
      const PLATES = ["🍰", "🥗", "🥞", "🍣", "☕", "", "🧃", ""];
      trayB.textContent = "☕";
      api.every(() => {
        if (wBusy) return;
        const [x, y] = pick(WAY.filter(p => Math.abs(p[0] - wx) > 4));
        waiterTo(x, y).then(() => {
          if (wBusy) return;
          if (Math.random() < 0.5) { trayB.textContent = pick(PLATES); tray.style.visibility = trayB.textContent ? "" : "hidden"; }
        });
      }, 3600);

      /* ---------- ambient ---------- */
      const CARS = ["🚗", "🚌", "🚕", "🚲", "🛵", "🚙"];
      api.every(() => { pass.textContent = pick(CARS); pass.classList.remove("go"); void pass.offsetWidth; pass.classList.add("go"); }, 6500);
      api.later(() => { pass.classList.add("go"); }, 800);
      api.every(() => {     // the chef peeks out now and then
        if (chefBusy) return;
        chef.classList.add("up"); api.later(() => { if (!chefBusy) chef.classList.remove("up"); }, 1600);
      }, 9000);
      api.every(() => {
        if (busy || menuOpen || !seated) return;
        const r = Math.random();
        if (r < 0.35) me.say(pick(IDLE), 2400);
        else if (r < 0.55) { me.face(Math.random() < 0.5 ? "left" : "right"); }
        else if (r < 0.7) me.wiggle();
        else if (r < 0.82) npcSay("a", custA, pick(["*munch munch*", "Mmm, crunchy!", "Wheek!"]), 1800);
        else npcSay("b", custB, pick(["*slurp*", "This cake is fluffy!", "Waiter! More hay!"]), 1800);
      }, 5200);

      /* ---------- menu card ---------- */
      const fx = d => [d.food && `🍴+${d.food}`, d.joy && `😊+${d.joy}`, d.health && `💚+${d.health}`, d.energy && `⚡+${d.energy}`].filter(Boolean).join(" ");
      function renderMenu() {
        menu.innerHTML = `<div class="mh"><h3>Wheekie's Menu</h3><span class="purse">🪙 ${api.coins()}</span></div>
          <div class="grid">${DISHES.map(d => `<button class="dsh tap${favOf(d) ? " fav" : ""}" data-dish="${d.id}"><span class="di">${d.ico}</span><b>${d.name}</b><small>${d.desc}</small><span class="fx"><span>${fx(d)}</span><span class="pr">${d.price}🪙</span></span></button>`).join("")}
          ${takeItem ? `<button class="dsh tap wide" data-take><span class="di">🎂</span><b>Take-home ${takeItem.name}</b><small>Boxed up for your bag, eat it at home</small><span class="fx"><span>🎒 goes in your bag</span><span class="pr">${TAKEHOME.price}🪙</span></span></button>` : ""}</div>
          <div class="mf"><button class="btn small white" data-close>✕ Close menu</button></div>`;
      }
      function openMenu() {
        if (busy || !seated) return;
        api.sfx("pop"); renderMenu(); menu.hidden = false; menuOpen = true; tent.classList.remove("cf-hint");
        me.say(pick(["Ooh, everything looks yummy!", "I'll have... hmm...", "Read it to me! Wheek!"]), 2000);
      }
      function closeMenu() { menu.hidden = true; menuOpen = false; }
      menu.addEventListener("click", e => {
        e.stopPropagation();
        const t = e.target.closest("button"); if (!t) return;
        if (t.hasAttribute("data-close")) { api.sfx("click"); closeMenu(); return; }
        if (t.hasAttribute("data-take")) { takeHome(t); return; }
        const d = DISHES.find(x => x.id === t.dataset.dish); if (d) order(d, t);
      });

      async function order(d, btn) {
        if (busy) return;
        const ok = api.buy({ name: d.name, price: d.price, ico: d.ico, food: d.food, joy: d.joy, health: d.health || 0, energy: d.energy || 0 }, btn);
        if (!ok) { api.sfx("buzz"); me.say("Not enough coins... 🥺", 1800); return; }
        busy = true; closeMenu();
        me.say(favOf(d) ? `${d.name}!! My FAVOURITE!` : pick([`One ${d.name}, please!`, "Yes please! Wheek!", "I'm SO hungry!"]), 2000);
        // kitchen cooks it
        chefBusy = true; chef.classList.add("up"); api.sfx("drum");
        npcSay("chef", $(".hatch"), pick(["Order up!", "Coming right up!", "Ding ding!"]), 1600);
        wBusy = true;
        await waiterTo(80, 61); if (!api.alive()) return;
        trayB.textContent = d.ico; tray.style.visibility = ""; api.sfx("pop");
        chef.classList.remove("up"); chefBusy = false;
        await waiterTo(67, 84); if (!api.alive()) return;
        wFlip = true; drawWaiter();
        trayB.textContent = ""; tray.style.visibility = "hidden";
        dishspot.innerHTML = `<span class="dish" style="left:0">${d.ico}</span>`; api.sfx("click");
        npcSay("w", waiter, pick(["Bon appé-wheek!", "Enjoy! *bows*", "Careful, it's yummy!"]), 1800);
        await wait(700); if (!api.alive()) return;
        waiterTo(78, 64).then(() => { wBusy = false; });
        dishspot.innerHTML = "";
        await me.eat(d.ico); if (!api.alive()) return;
        await reactTo(d);
        done();
      }
      async function reactTo(d) {
        const [x, y] = meVP();
        if (favOf(d)) {
          me.mood("wow"); api.sfx("wheek"); api.confetti(x, y, 26); api.hearts(x, y, 6);
          me.say(`${d.name.toUpperCase()}!!! BEST DAY EVER!`, 2400);
          await me.hop(); await me.spin(); await me.hop();
          api.floatText(x, y - 40, "FAVOURITE! ❤️", "#b0306a"); api.cheer(4, [x, y]);
        } else if (d.id === "smoothie") {
          me.say("*sluuurp*... oops 💨 smoothie toot!", 2400); await wait(400); api.sfx("fart"); await me.wiggle();
        } else {
          me.say(pick(["Nom nom nom!", "*crunch crunch* YUM", "Compliments to the chef!", "I'm full... of happiness!", "10 out of 10 wheeks!"]), 2200);
          await me.hop();
        }
        me.mood("happy");
      }
      function takeHome(btn) {
        if (busy || !takeItem) return;
        if (!api.buyItem(TAKEHOME.id, TAKEHOME.price, btn)) { btn.classList.add("nope"); api.later(() => btn.classList.remove("nope"), 400); api.sfx("buzz"); me.say("Not enough coins... 🥺", 1800); return; }
        const [x, y] = vp(btn); api.floatText(x, y - 20, `-${TAKEHOME.price}`, "#b0306a"); api.confetti(x, y, 14);
        closeMenu(); api.sfx("sparkle"); me.hop(); me.say("A cake for later! It's in my bag 🎒", 2400);
        api.toast(`${takeItem.name} packed in your bag!`, "🎂");
      }

      /* ---------- free fun ---------- */
      let song = 0, chefBusy = false, chatI = (Math.random() * CHATS.length) | 0;
      const notes = (el, n) => {
        const rr = room.getBoundingClientRect(), r = el.getBoundingClientRect();
        for (let i = 0; i < n; i++) api.later(() => {
          const s = document.createElement("span"); s.className = "cf-note"; s.textContent = pick(["♪", "♫", "♬", "🎵"]);
          s.style.left = (r.left - rr.left + r.width * (0.2 + Math.random() * 0.6)) + "px"; s.style.top = (r.top - rr.top + r.height * 0.2) + "px";
          s.style.setProperty("--dx", (Math.random() * 50 - 15) + "px");
          room.appendChild(s); api.later(() => s.remove(), 1700);
        }, i * 260);
      };
      const ACTS = {
        menu: openMenu,
        async juke() {
          await goTo(...SPOT.juke); me.face("left");
          song = (song + 1) % SONGS.length;
          $(".juke .song").innerHTML = `<span>♪ ${SONGS[song]}</span>`;
          api.sfx("drum"); juke.classList.add("party"); wrap.classList.add("party"); notes(juke, 8);
          me.say(`♪ ${SONGS[song]}! ♪`, 2200);
          await me.spin(); notes(me.el, 3); await me.hop(); me.face("right"); await me.wiggle(); await me.hop();
          api.cheer(3, meVP());
          api.later(() => { juke.classList.remove("party"); wrap.classList.remove("party"); }, 3500);
          me.say(pick(["I've got the moves!", "Wheek wheek, shake it!", "Popcorn dance!"]), 1800);
        },
        async candle() {
          await goTo(...SPOT.candle); me.face("left");
          if (cupc.classList.contains("cf-out")) { me.say("Waiting for a new candle...", 1600); return; }
          me.say("Make a wish... PHHHOOOO!", 1800); await wait(700);
          api.sfx("whoosh"); cupc.classList.add("cf-out");
          const sm = document.createElement("i"); sm.className = "smoke"; $(".cup .cc").appendChild(sm); api.later(() => sm.remove(), 1500);
          const [x, y] = vp(cupc); api.confetti(x, y, 30); api.sfx("fanfare");
          npcSay("a", custA, "Happy un-birthday!! 🎉", 2000); npcSay("b", custB, "Hip hip hooray!", 2000);
          me.mood("wow"); await me.hop(); me.mood("happy");
          api.cheer(3, [x, y]);
          me.say("I wished for MORE CAKE!", 2000);
          api.later(() => { cupc.classList.remove("cf-out"); api.sfx("sparkle"); }, 6000);
        },
        async cookie() {
          await goTo(...SPOT.cookie); me.face("right");
          if (bowl.classList.contains("cf-empty") || !api.findToday()) { bowl.classList.add("cf-empty"); bowl.querySelector(".cf-tag").textContent = "back tomorrow"; me.say("Bowl's empty! One lucky cookie a day.", 2200); return; }
          const ck = bowl.querySelector(".ck"); ck.style.transform = "scale(1.4) rotate(-15deg)"; api.sfx("crunch");
          await wait(350);
          const [x, y] = vp(bowl);
          bowl.classList.add("cf-empty"); bowl.querySelector(".cf-tag").textContent = "back tomorrow";
          api.award(15, [x, y]); api.sfx("coin"); api.confetti(x, y, 18);
          me.mood("wow"); me.say("A FREE lucky cookie! *crunch*", 2000); await me.hop(); me.mood("happy");
          const slip = document.createElement("div"); slip.className = "slip";
          slip.innerHTML = `<b>🥠 Your fortune</b>${pick(FORTUNES)}<br><span style="font-size:12px">+15 🪙 tucked inside! (tap to close)</span>`;
          room.appendChild(slip);
          const close = () => { if (slip.isConnected) { slip.remove(); api.sfx("pop"); } };
          slip.onclick = e => { e.stopPropagation(); close(); };
          api.later(close, 7000);
        },
        async kitchen() {
          await goTo(...SPOT.kitchen); me.face("right");
          chefBusy = true; chef.classList.add("up"); api.sfx("pop");
          await wait(400);
          const oops = Math.random() < 0.3;
          flipEl.classList.remove("go", "head"); void flipEl.offsetWidth; flipEl.classList.add(oops ? "head" : "go"); api.sfx("jump");
          await wait(oops ? 1000 : 850);
          const [x, y] = vp(flipEl);
          if (oops) { api.sfx("splat"); npcSay("chef", $(".hatch"), "Oops! Pancake hat!", 2000); me.say("HAHA! Wheek wheek!", 1800); }
          else { api.sfx("hit"); api.floatText(x, y, "FLIP!", "#ff9f43"); npcSay("chef", $(".hatch"), pick(["Perfect flip!", "Ta-daa!", "Smell that? Hay pancakes!"]), 2000); me.say("Smells like heaven 😍", 1800); }
          await me.wiggle();
          api.cheer(3, [x, y]);
          api.later(() => { flipEl.classList.remove("go", "head"); chef.classList.remove("up"); chefBusy = false; }, 1400);
        },
        async chat() {
          await goTo(...SPOT.chat); me.face("left");
          const [q, a] = CHATS[chatI++ % CHATS.length];
          api.sfx("boop"); npcSay("a", custA, q, 2600);
          await wait(1500); if (!api.alive()) return;
          me.say(a, 2000); await me.hop();
          api.cheer(2, meVP());
        },
        async clink() {
          await goTo(...SPOT.clink); me.face("right");
          me.say("Cheers! 🥂", 1600); npcSay("b", custB, pick(["Squeakers!", "To snacks!", `Cheers, ${NAME}!`]), 1800);
          const rr = room.getBoundingClientRect(), r1 = me.el.getBoundingClientRect(), r2 = custB.getBoundingClientRect();
          const fx2 = document.createElement("span"); fx2.className = "clinkfx"; fx2.textContent = "🥂";
          fx2.style.left = ((r1.right + r2.left) / 2 - rr.left) + "px"; fx2.style.top = (Math.min(r1.top, r2.top) - rr.top + r2.height * 0.4) + "px";
          room.appendChild(fx2); api.later(() => fx2.remove(), 1200);
          await wait(250); api.sfx("sparkle"); api.haptic(20);
          const [x, y] = vp(fx2); api.hearts(x, y, 3);
          custB.animate([{ transform: "translate(-50%,-88%)" }, { transform: "translate(-50%,-104%)" }, { transform: "translate(-50%,-88%)" }], { duration: 450 });
          await me.hop();
          api.cheer(2, [x, y]);
        },
        async window() {
          await goTo(...SPOT.window); me.face("left");
          me.say("Hiii outside friend! 👋", 1800); await me.wiggle();
          peek.classList.add("up"); api.sfx("wheek");
          npcSay("w", $(".win"), `Hi ${NAME}! Wheek!`, 1800);
          api.later(() => peek.classList.remove("up"), 1900);
          api.cheer(2, vp($(".win")));
          await wait(600);
        },
      };
      let queued = null;
      function done() {
        busy = false;
        if (queued && api.alive()) { const q = queued; queued = null; runAct(q); }
      }
      async function runAct(act) {
        if (act === "menu") { if (menuOpen) { api.sfx("click"); closeMenu(); } else if (busy || !seated) queued = "menu"; else openMenu(); return; }
        if (busy) { queued = act; api.sfx("tick"); return; }
        if (menuOpen) closeMenu();
        busy = true; api.sfx("click");
        if (Math.random() < 0.3) me.say(pick(GO_LINES), 1000);
        try { await ACTS[act](); } catch (err) { if (api.alive()) console.error(err); }
        if (!api.alive()) return;
        await wait(queued ? 150 : 500); if (!api.alive()) return;
        if (!queued || queued === "menu") await sit();
        if (!api.alive()) return;
        done();
      }
      room.addEventListener("click", e => {
        const t = e.target.closest("[data-act]"); if (!t || !room.contains(t)) return;
        runAct(t.dataset.act);
      });

      /* ---------- arrive ---------- */
      try {
        const k = "cafe|" + (typeof dayKey === "function" ? dayKey() : "");
        if (typeof G !== "undefined" && G.flags && G.flags.outFind && G.flags.outFind[k]) { bowl.classList.add("cf-empty"); bowl.querySelector(".cf-tag").textContent = "back tomorrow"; }
      } catch (e) { /* peeking is optional */ }
      me.setSize(sizeAt(80)); me.put(106, 80);
      room.style.setProperty("--bub-up", Math.round(sizeAt(80) * 0.9) + "px");
      (async () => {
        await wait(200); if (!api.alive()) return;
        npcSay("w", waiter, "Welcome to Wheekie's!", 2000); api.sfx("wheek");
        await goTo(70, 82); if (!api.alive()) return;
        me.say("A table for one guinea, please!", 1800);
        await sit(); if (!api.alive()) return;
        done();
        api.later(() => { if (!menuOpen && !busy) me.say("Tap the menu to order! 📜", 2400); }, 900);
      })();

      return {
        destroy() {
          if (ro) ro.disconnect();
          Object.values(bubT).forEach(t => clearTimeout(t));
          wrap.remove();
        },
      };
    },
  });
})();
