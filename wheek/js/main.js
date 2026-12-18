/* Wheek World boot. */
"use strict";
function boot() {
  const saved = loadSave();
  G = saved ? migrate(saved) : newGame();
  initFx();
  tick();
  G.guineas.forEach(noteCoat);
  if (!location.hash) history.replaceState(null, "", "#/home");
  if (!saved || !G.flags.intro) G.flags.newLook = 1;   // new players start in the new look, so only returning players get the news
  render();
  if (!G.flags.intro) intro();
  else if (!G.flags.newLook) newLookSplash();
  else setTimeout(pumpEvents, 600);

  let lastHour = hourIdx();
  setInterval(() => {
    tick(); renderTop(); loveTick();
    const h = hourIdx();
    if (h !== lastHour) { lastHour = h; refreshBadges(); if (ROUTE.name === "home" && !modalStack.length && $("#tray") && $("#tray").hidden) render(); }
  }, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { tick(); if (!ROUTE.inGame && ROUTE.name !== "out" && ROUTE.name !== "walk" && !modalStack.length) render(); } });
  addEventListener("pointerdown", () => getAC(), { once: true });

  startCloud();
  loveTick(true);
  // PWA
  /* a new version finished downloading: one tap saves and reloads into it */
  window.showUpdateBar = () => {
    if (document.getElementById("updBar")) return;
    const b = document.createElement("button"); b.id = "updBar"; b.className = "upd-bar";
    b.innerHTML = `<span class="upd-ico">🎁</span><span class="upd-t"><b>New update ready!</b><small>Tap to get it. Your guineas are saved.</small></span><span class="upd-go">Update</span>`;
    b.onclick = () => { b.disabled = true; b.querySelector("b").textContent = "Updating..."; try { save(); } catch {} setTimeout(() => location.reload(), 200); };
    document.body.appendChild(b);
  };
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); window.__installPrompt = e; });
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").then(reg => {
      reg.addEventListener("updatefound", () => {
        const nw = reg.installing; if (!nw) return;
        nw.addEventListener("statechange", () => { if (nw.state === "installed" && navigator.serviceWorker.controller) showUpdateBar(); });
      });
      // phones keep the app open for days, so look for updates whenever it comes back and every 20 min
      const look = () => { try { reg.update(); } catch {} };
      document.addEventListener("visibilitychange", () => { if (!document.hidden) look(); });
      setInterval(look, 20 * 60 * 1000);
    }).catch(() => {});
  }
}
/* the drawn guinea sheets load first, so the first screen already shows them */
(ART_CLASSIC ? Promise.resolve() : Promise.all([typeof gpLoad === "function" ? gpLoad().catch(() => {}) : 0, typeof icoLoad === "function" ? icoLoad().catch(() => {}) : 0, typeof scnLoad === "function" ? scnLoad().catch(() => {}) : 0, typeof bdLoad === "function" ? bdLoad().catch(() => {}) : 0, typeof gbgLoad === "function" ? gbgLoad().catch(() => {}) : 0])).then(() => {
  if (typeof gpWatch === "function") gpWatch();
  boot();
  if (typeof icoWatch === "function") icoWatch();
});

/* one time, full screen: tells returning players about the crayon redesign and where to switch back */
function newLookSplash() {
  G.flags.newLook = 1; save();
  const g = activeG();
  const row = ART_CLASSIC ? `<div class="nl-row"><figure class="nl-new"><span>${guineaSVG(g, { size: 170, mood: "happy" })}</span></figure></div>`
    : `<div class="nl-row"><figure class="nl-old"><span>${vectorSVG(g, { size: 110, mood: "happy" })}</span><figcaption>Before</figcaption></figure><span class="nl-arrow">➜</span><figure class="nl-new"><span>${guineaSVG(g, { size: 170, mood: "happy" })}</span><figcaption>Now ✨</figcaption></figure></div>`;
  const tip = ART_CLASSIC ? `You're on the <b>✏️ Classic</b> look. To try the new crayon look, go to <b>📖 Book</b>, tap <b>⚙️ Settings</b> and pick <b>🖍️ Crayon</b>.`
    : `Like the old look better? Go to <b>📖 Book</b>, tap <b>⚙️ Settings</b> and pick <b>✏️ Classic</b>. You can switch any time.`;
  const m = openModal(`<div class="nl">
    <p class="kicker">Big news!</p>
    <h1 class="nl-t">Wheek World got a brand new look!</h1>
    ${row}
    <p class="nl-p">${ART_CLASSIC ? "There's a new hand drawn crayon look for your guineas, the shops, the games and the whole world!" : "Everything is hand drawn in crayon now. Your guineas, the shops, the games and the whole world!"}</p>
    <p class="nl-safe">💾 Same guineas, same coins, same everything. Your save is safe.</p>
    <div class="nl-tip">${tip}</div>
    <button class="btn green big" data-go>Let's play! 🖍️</button>
    <button class="nl-set" data-set>⚙️ Take me to Settings</button>
  </div>`, { cls: "newlook", noClose: true, onClose: () => { if (ROUTE.name === "home") render(); } });
  play("fanfare");
  setTimeout(() => { if (typeof confetti === "function") confetti(innerWidth / 2, innerHeight * .3, 90); }, 300);
  $("[data-go]", m.el).onclick = () => { play("click"); m.close(); };
  $("[data-set]", m.el).onclick = () => { play("click"); bookTab = "settings"; m.close(); go("book"); };
}

function intro() {
  const g = activeG();
  const slides = [
    { art: guineaSVG(g, { size: 170, mood: "happy" }), t: "Welcome to Wheek World!", p: `This is <b>${esc(g.name)}</b>, your guinea pig! ${esc(g.name)} loves boops, snacks and being VERY dramatic.` },
    { art: `<div class="big-emoji">🗺️</div>`, t: "A whole world to explore", p: "Play games at the Arcade and Carnival to win coins. Shop for snacks, hats and squishies (the shops get new stuff every day!). Make slime. Visit the Stinky Swamp (hold your nose)." },
    { art: `<div class="big-emoji">💕🌾</div>`, t: "Grow your herd", p: "Adopt more guineas, send them on dates and raise babies. Some babies are super rare, and the rarest have SUPER POWERS! Save up to buy the <b>Guinea Farm</b>." },
    { art: `<div class="big-emoji">📦⏰</div>`, t: "Something new every hour", p: "A weird courier brings a package every hour, and something wild happens in the world. Come back often!" },
  ];
  let i = 0;
  const m = openModal(`<div class="intro center"><div id="inArt"></div><h2 id="inT"></h2><p class="mtext" id="inP"></p><div class="dots" id="inDots"></div><div class="mrow"><button class="btn green big" id="inNext">Next</button></div></div>`, { sticky: true, noClose: true, onClose: () => { G.flags.intro = true; save(); queueEvent({ type: "daily" }); G.daily.streak = Math.max(1, G.daily.streak); } });
  const show = () => {
    const s = slides[i];
    $("#inArt", m.el).innerHTML = s.art; $("#inT", m.el).textContent = s.t; $("#inP", m.el).innerHTML = s.p;
    $("#inDots", m.el).innerHTML = slides.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("");
    $("#inNext", m.el).textContent = i === slides.length - 1 ? "Let's play! 🐹" : "Next";
  };
  show();
  $("#inNext", m.el).onclick = () => { getAC(); play(i === slides.length - 1 ? "fanfare" : "wheek"); if (++i >= slides.length) { m.close(); confetti(innerWidth / 2, innerHeight / 2, 100); } else show(); };
}
