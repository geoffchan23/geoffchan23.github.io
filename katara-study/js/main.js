// Katara's French Test Prep: French words -> English, in the format of her vocabulary sheets.
import { mochi, heart, coin, food } from '../../katara-kitchen/js/art.js';
import { state, save, addCoins, record, masteryLevel, practiced } from '../../katara-kitchen/js/state.js';
import { sfx, unlock } from '../../katara-kitchen/js/audio.js';
import { confetti, rain } from '../../katara-kitchen/js/fx.js';
import { $, $$, go, register, topbar, toast, esc, screens } from '../../katara-kitchen/js/ui.js';
import { SECTIONS, LISTS, BY, WORDS, enLabel, makeTest, makeDrill, weakWords, wordsIn, grade, answered, correctText, shuffle } from './items.js';
import { renderItem, teachHTML, sayFrench } from './quiz.js';

if (!state.frTests) state.frTests = [];
if (!state.frList) state.frList = 'all';
const GAME = '/katara-kitchen/';
const listName = (l) => (l === 'all' ? 'All lists' : `${LISTS[l].name} list`);
const readiness = (l) => { const ids = wordsIn(l); return Math.round(100 * ids.reduce((a, id) => a + masteryLevel(id), 0) / (ids.length * 3)); };
const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const tb = (title) => topbar({ title, back: 'home', showTokens: false });
const debug = new URLSearchParams(location.search).has('debug');

/* ------------------------------------------------------------------ */
/* HOME                                                                */
/* ------------------------------------------------------------------ */
const DRILLS = [
  { k: 'write', name: 'Write it in English', sub: 'See the French, type the English', badge: 'FR → EN', color: '#8ec9ff' },
  { k: 'mc', name: 'Multiple Choice', sub: 'Pick the right meaning', badge: 'A B C D', color: '#ff9eb8' },
  { k: 'match', name: 'Matching', sub: 'Match French words to English', badge: 'Match', color: '#7fd8be' },
  { k: 'rev', name: 'English → French', sub: 'See the English, pick the French', badge: 'EN → FR', color: '#ffd24d' },
];
register('home', (root) => {
  const bar = topbar({ title: '', back: null, showTokens: false }); root.appendChild(bar);
  const L = state.frList, r = readiness(L), weak = weakWords(L);
  const tests = state.frTests.filter(t => t.list === L).slice(-6);
  const best = tests.reduce((a, t) => Math.max(a, t.pct), 0);
  const nWords = wordsIn(L).length;
  const el = document.createElement('div'); el.className = 'scr-home';
  el.innerHTML = `
    <section class="hero">
      <div class="hero-m">${mochi({ mood: r >= 80 ? 'star' : 'happy', glasses: true, hat: false })}</div>
      <div class="hero-txt"><small>Katara's</small><h1>French Test Prep</h1>
        <p>${r >= 85 ? 'Très bien! You know these words. One more practice test?' : r >= 40 ? 'Bon travail! Practice your weak words next.' : 'Bonjour! Let\'s learn your French vocabulary, one word at a time.'}</p></div>
      <div class="ring" style="--p:${r}"><div><b>${r}%</b><small>ready</small></div></div>
    </section>

    <div class="list-pick"><span>Study:</span>${['all', ...Object.keys(LISTS)].map(k => `<button class="chip ${k === L ? 'on' : ''}" data-l="${k}" style="--gc:${k === 'all' ? '#ffd24d' : LISTS[k].color}">${k === 'all' ? 'All lists' : LISTS[k].name}</button>`).join('')}</div>

    <button class="test-card" data-go="test">
      <div class="tc-left"><span class="tc-tag">Like the real test</span><b>Take a Practice Test</b>
        <div class="tc-format"><span style="--c:#7fd8be">Matching</span><span style="--c:#8ec9ff">Write it in English</span></div>
        <small>${listName(L)} · ${tests.length ? `Last score: <b>${tests[tests.length - 1].pct}%</b> · Best: <b>${best}%</b>` : 'no timer · marked at the end'}</small></div>
      <div class="tc-art">${food(L === 'all' ? 'croissant' : LISTS[L].food)}</div>
    </button>

    <a class="real-test" href="https://claude.ai/artifact/TGaqQSGGvh3ffYv6thD3CH" target="_blank" rel="noopener">
      <span class="rt-tag">New · real test format</span><b>Practice test with drawing</b>
      <small>Picture word bank, draw the sentence (Mochi marks it), two choices, multiple choice. Opens in Claude.</small></a>

    <h3 class="h-sec">Practice</h3>
    <div class="drills">${DRILLS.map(d => `<button class="drill-card" data-drill="${d.k}" style="--c:${d.color}"><span class="dc-badge">${d.badge}</span><b>${d.name}</b><small>${d.sub}</small></button>`).join('')}</div>
    <div class="extras">
      <button class="extra-card ec-weak" data-drill="weak"><div class="ec-ico">${heart(true)}</div><div><b>My Weak Words</b><small>${weak.length ? `${weak.length} word${weak.length === 1 ? '' : 's'} to practice` : 'Practice the words you know least'}</small></div></button>
      <button class="extra-card ec-cards" data-go="cards"><div class="ec-ico">${food('macaron')}</div><div><b>Flashcards</b><small>${nWords} words · hear them in French</small></div></button>
    </div>

    ${tests.length ? `<h3 class="h-sec">My practice tests · ${listName(L)}</h3>
    <div class="history">${tests.map(t => `<div class="hbar"><div class="hb-fill" style="height:${Math.max(6, t.pct)}%;background:${t.pct >= 90 ? '#7fd8be' : t.pct >= 70 ? '#ffd24d' : '#ff9eb8'}"></div><b>${t.pct}%</b><small>${fmtDate(t.date)}</small></div>`).join('')}</div>` : ''}

    <h3 class="h-sec">Word mastery</h3>
    <p class="m-key">${heart(true)} Each heart = one of your last 3 answers for that word was right. Tap a list to see its words.</p>
    <div class="mastery">${Object.entries(LISTS).filter(([k]) => L === 'all' || k === L).map(([k, info]) => {
      const ids = wordsIn(k), tried = ids.filter(practiced).length, got = ids.reduce((a, id) => a + masteryLevel(id), 0);
      return `<details class="mg-d" ${L !== 'all' ? 'open' : ''}><summary class="mg2"><div class="mg2-top"><b class="mg2-name">${info.name} list <i class="chev">▸</i></b><span class="mg2-h">${heart(true)} ${got} / ${ids.length * 3}</span></div>
        <div class="mg-bar"><i style="width:${Math.round(100 * got / (ids.length * 3))}%;background:${info.color}"></i></div><small class="mg2-sub">${tried === ids.length ? `All ${ids.length} words practiced` : `${tried} of ${ids.length} words practiced`}</small></summary>
        <div class="mg-words">${ids.map(id => `<div class="mw"><span><b class="fr">${esc(BY[id].fr)}</b> <small>${esc(enLabel(id))}</small></span>${practiced(id) ? `<span class="hearts">${[0, 1, 2].map(i => heart(i < masteryLevel(id))).join('')}</span>` : '<small class="na">not asked yet</small>'}</div>`).join('')}</div></details>`;
    }).join('')}</div>

    <a class="game-link" href="${GAME}"><span>${mochi({ mood: 'yum' })}</span><div><b>Done studying? Play Mochi's Mini Kitchen</b><small>Every right answer here earns coins for your kitchen!</small></div><i>›</i></a>`;
  root.appendChild(el);
  $$('[data-l]', el).forEach(b => b.onclick = () => { sfx('tap'); state.frList = b.dataset.l; save(); go('home', {}, { instant: true }); });
  $$('[data-go]', el).forEach(b => b.onclick = () => { unlock(); sfx('pop'); go(b.dataset.go); });
  $$('[data-drill]', el).forEach(b => b.onclick = () => { unlock(); sfx('pop'); go('drill', { kind: b.dataset.drill }); });
  return () => bar._off && bar._off();
});

/* ------------------------------------------------------------------ */
/* PRACTICE TEST                                                       */
/* ------------------------------------------------------------------ */
register('test', (root) => {
  const bar = tb('Practice Test'); root.appendChild(bar);
  const L = state.frList;
  const items = makeTest(L);
  if (debug) window.__test = items;
  const total = items.reduce((a, it) => a + (it.type === 'match' ? it.ids.length : 1), 0);
  let page = 0;
  const el = document.createElement('div'); el.className = 'scr-test'; root.appendChild(el);
  const slots = items.flatMap((it, i) => it.type === 'match' ? it.ids.map((_, k) => ({ i, k })) : [{ i }]);
  const secOf = (it) => SECTIONS.find(s => s.key === it.section);
  const numberOf = (i) => items.slice(0, i).reduce((a, it) => a + (it.type === 'match' ? it.ids.length : 1), 0) + 1;
  const strip = () => `<div class="strip">${slots.map(s => { const it = items[s.i]; const done = it.type === 'match' ? !!(it.resp && it.resp[s.k]) : answered(it); return `<i class="${done ? 'done' : ''} ${s.i === page ? 'cur' : ''}" style="--c:${secOf(it).color}"></i>`; }).join('')}</div>`;

  function show() {
    window.scrollTo(0, 0);
    if (page >= items.length) return review();
    const it = items[page], sec = secOf(it);
    const inSec = items.filter(x => x.section === it.section), k = inSec.indexOf(it) + 1;
    el.innerHTML = `${strip()}
      <div class="sec-head" style="--c:${sec.color}"><span>Part ${'AB'[SECTIONS.indexOf(sec)]} · ${sec.name}</span><small>${it.type === 'match' ? `Questions ${numberOf(page)}–${numberOf(page) + it.ids.length - 1} of ${total}` : `Question ${numberOf(page)} of ${total} · ${k} of ${inSec.length} in this part`}</small></div>
      <div class="item-host"></div>
      <div class="test-nav"><button class="small-btn ghost back" ${page === 0 ? 'disabled' : ''}>‹ Back</button><button class="big-btn next">${page === items.length - 1 ? 'Review answers' : 'Next ›'}</button></div>`;
    renderItem($('.item-host', el), it, { mode: 'test', onChange: () => { $('.strip', el).outerHTML = strip(); } });
    $('.test-nav .back', el).onclick = () => { sfx('tap'); page--; show(); };
    $('.test-nav .next', el).onclick = () => { sfx('tap'); page++; show(); };
  }
  function review() {
    const missing = items.map((it, i) => ({ it, i })).filter(x => !answered(x.it));
    el.innerHTML = `${strip()}<div class="review">
      <div class="rv-m">${mochi({ mood: missing.length ? 'wow' : 'happy', glasses: true, hat: false })}</div>
      <h2>Ready to hand it in?</h2>
      <div class="rv-secs">${SECTIONS.map(s => { const its = items.filter(x => x.section === s.key); const a = its.filter(answered).length; return `<div style="--c:${s.color}"><b>${s.name}</b><span>${a}/${its.length} ${s.key === 'match' ? 'board done' : 'answered'}</span></div>`; }).join('')}</div>
      ${missing.length ? `<p class="rv-warn">You skipped ${missing.length} question${missing.length > 1 ? 's' : ''}. On a real test, always write <i>something</i>!</p>
        <div class="rv-jump">${missing.map(x => `<button class="chip" data-p="${x.i}">${x.it.type === 'match' ? 'Matching' : `Question ${numberOf(x.i)}`}</button>`).join('')}</div>` : '<p>Every question answered. Nice!</p>'}
      <div class="test-nav"><button class="small-btn ghost back">‹ Back</button><button class="big-btn submit">Submit test</button></div></div>`;
    $$('[data-p]', el).forEach(b => b.onclick = () => { sfx('tap'); page = +b.dataset.p; show(); });
    $('.test-nav .back', el).onclick = () => { sfx('tap'); page = items.length - 1; show(); };
    $('.submit', el).onclick = () => { sfx('pop'); results(); };
  }
  function results() {
    window.scrollTo(0, 0);
    const per = SECTIONS.map(s => { const g = items.filter(x => x.section === s.key).map(grade); return { s, pts: g.reduce((a, x) => a + x.pts, 0), max: g.reduce((a, x) => a + x.max, 0) }; });
    const pts = per.reduce((a, x) => a + x.pts, 0), max = per.reduce((a, x) => a + x.max, 0), pct = Math.round(100 * pts / max);
    const missed = [];
    items.forEach((it, i) => {
      if (it.type === 'match') it.ids.forEach((id, k) => { const got = (it.resp || {})[k]; const ok = !!got && enLabel(got) === enLabel(id); record(id, ok); if (!ok) missed.push({ n: numberOf(i) + k, id, yours: got ? enLabel(got) : '(blank)', sec: 'Matching' }); });
      else { const ok = grade(it).pts === 1; record(it.id, ok); if (!ok) missed.push({ n: numberOf(i), id: it.id, yours: it.resp && String(it.resp).trim() ? String(it.resp) : '(blank)', sec: 'Write it in English' }); }
    });
    state.frTests.push({ date: Date.now(), list: L, pct, pts, max });
    if (state.frTests.length > 40) state.frTests.shift();
    const coins = pts * 5, bonus = pct >= 90;
    if (bonus) state.tokens += 1;
    save(); addCoins(coins);
    const msg = pct >= 95 ? 'Magnifique! You are SO ready!' : pct >= 85 ? 'Excellent! Almost perfect!' : pct >= 70 ? 'Bon travail! A little more practice and you\'ll ace it.' : pct >= 50 ? 'Nice try! Let\'s practice the ones you missed.' : 'That\'s okay! Let\'s learn the ones you missed.';
    el.innerHTML = `<div class="results-s">
      <div class="rs-top"><div class="rs-m">${mochi({ mood: pct >= 85 ? 'star' : pct >= 60 ? 'happy' : 'normal', glasses: true, hat: false })}</div>
        <div class="rs-score"><b>${pts}<span>/${max}</span></b><div class="rs-pct">${pct}%</div></div></div>
      <p class="rs-msg">${msg}</p>
      <div class="rs-secs">${per.map(x => `<div class="rs-sec" style="--c:${x.s.color}"><span>${x.s.name}</span><div class="mg-bar"><i style="width:${100 * x.pts / x.max}%;background:${x.s.color}"></i></div><b>${x.pts}/${x.max}</b></div>`).join('')}</div>
      <div class="rs-reward">${coin()}<span><b>+${coins} coins</b> for Mochi's kitchen${bonus ? ' · <b>+1 free blind box</b> for 90%+!' : ''}</span></div>
      ${missed.length ? `<h3 class="h-sec">Let's fix these (${missed.length})</h3><div class="missed">${missed.map(m => `<div class="miss">
        <div class="mi-head"><span class="mi-n">#${m.n}</span><small>${m.sec}</small></div>
        <div class="mi-ans"><span class="yours">Your answer: ${esc(m.yours)}</span></div>${teachHTML(m.id)}</div>`).join('')}</div>` : '<p class="perfect">Perfect score! Every answer was right!</p>'}
      <div class="test-nav col">
        ${missed.length ? `<button class="big-btn alt b-fix">Practice my mistakes</button>` : ''}
        <button class="big-btn b-again">Take another practice test</button>
        <button class="small-btn ghost b-home">Back to Test Prep</button></div></div>`;
    $$('.speak-fr', el).forEach(b => b.onclick = () => sayFrench(b.dataset.fr));
    sfx(pct >= 70 ? 'fanfare' : 'ding'); if (pct >= 70) confetti(pct >= 90 ? 180 : 90); if (pct >= 95) rain(100);
    const fx = $('.b-fix', el); if (fx) fx.onclick = () => { sfx('pop'); go('drill', { kind: 'weak', ids: [...new Set(missed.map(m => m.id))] }); };
    $('.b-again', el).onclick = () => { sfx('pop'); go('test'); };
    $('.b-home', el).onclick = () => { sfx('tap'); go('home'); };
  }
  show();
  return () => bar._off && bar._off();
});

/* ------------------------------------------------------------------ */
/* DRILLS                                                              */
/* ------------------------------------------------------------------ */
const DRILL_NAME = { write: 'Write in English', mc: 'Multiple Choice', match: 'Matching', rev: 'English → French', weak: 'Weak Words' };
register('drill', (root, { kind = 'write', ids = null } = {}) => {
  const bar = tb(DRILL_NAME[kind] || 'Practice'); root.appendChild(bar);
  const el = document.createElement('div'); el.className = 'scr-drill'; root.appendChild(el);
  const L = state.frList;
  let pool = ids;
  if (kind === 'weak' && !pool) {
    pool = weakWords(L);
    if (pool.length < 5) { // top up with the least-practiced words so it's a real round
      const extra = shuffle(wordsIn(L)).filter(id => !pool.includes(id)).sort((a, b) => masteryLevel(a) - masteryLevel(b) || (state.mastery[a]?.seen || 0) - (state.mastery[b]?.seen || 0));
      pool = [...pool, ...extra].slice(0, Math.max(5, pool.length));
    }
  }
  const queue = makeDrill(kind, L, pool);
  if (debug) window.__drill = queue;
  let i = 0, pts = 0, max = 0, streak = 0;
  function show() {
    window.scrollTo(0, 0);
    if (i >= queue.length) return done();
    const q = queue[i];
    el.innerHTML = `<div class="d-top"><div class="d-prog"><i style="width:${100 * i / queue.length}%"></i></div><span>${i + 1} / ${queue.length}</span>${streak >= 2 ? `<span class="streak">${streak} in a row!</span>` : ''}</div>
      ${q.roundStart ? `<div class="round2"><b>Round 2: write them from memory</b><span>Same words, now type the English.</span></div>` : ''}<div class="item-host"></div>`;
    renderItem($('.item-host', el), q, { mode: 'drill', onDone: (g) => { pts += g.pts; max += g.max; streak = g.pts === g.max ? streak + 1 : 0; i++; show(); } });
  }
  function done() {
    const pct = max ? Math.round(100 * pts / max) : 0, coins = pts * 3;
    addCoins(coins);
    el.innerHTML = `<div class="d-done"><div class="rs-m">${mochi({ mood: pct >= 80 ? 'star' : pct >= 50 ? 'happy' : 'normal', glasses: true, hat: false })}</div>
      <h2>${pct >= 90 ? 'Fantastique!' : pct >= 70 ? 'Très bien!' : pct >= 50 ? 'Good practice!' : 'Keep going, you\'re learning!'}</h2>
      <div class="rs-score"><b>${pts}<span>/${max}</span></b><div class="rs-pct">${pct}%</div></div>
      <div class="rs-reward">${coin()}<span><b>+${coins} coins</b> for Mochi's kitchen</span></div>
      <div class="test-nav col"><button class="big-btn b-again">Practice again</button><button class="big-btn alt b-test">Take a practice test</button><button class="small-btn ghost b-home">Back to Test Prep</button></div></div>`;
    sfx(pct >= 70 ? 'fanfare' : 'ding'); if (pct >= 80) confetti(100);
    $('.b-again', el).onclick = () => { sfx('pop'); go('drill', { kind, ids }); };
    $('.b-test', el).onclick = () => { sfx('pop'); go('test'); };
    $('.b-home', el).onclick = () => { sfx('tap'); go('home'); };
  }
  show();
  return () => bar._off && bar._off();
});

/* ------------------------------------------------------------------ */
/* FLASHCARDS                                                          */
/* ------------------------------------------------------------------ */
register('cards', (root, { reverse = false } = {}) => {
  const bar = tb('Flashcards'); root.appendChild(bar);
  const el = document.createElement('div'); el.className = 'scr-cards'; root.appendChild(el);
  const L = state.frList;
  let deck = shuffle(wordsIn(L)), known = 0; const total = deck.length;
  function show() {
    if (!deck.length) {
      el.innerHTML = `<div class="d-done"><div class="rs-m">${mochi({ mood: 'love', glasses: true, hat: false })}</div><h2>You went through all ${total} cards!</h2>
        <div class="test-nav col"><button class="big-btn b-again">Shuffle again</button><button class="big-btn alt b-quiz">Quiz me on these</button><button class="small-btn ghost b-home">Back</button></div></div>`;
      sfx('fanfare'); confetti(80);
      $('.b-again', el).onclick = () => go('cards', { reverse });
      $('.b-quiz', el).onclick = () => go('drill', { kind: 'write' });
      $('.b-home', el).onclick = () => go('home');
      return;
    }
    const w = BY[deck[0]];
    const frSide = `<div class="fc-flag"><i></i><i></i><i></i></div><h2 class="fr">${esc(w.fr)}</h2>${w.g ? `<small class="g">${w.g === 'm' ? 'masculine' : 'feminine'}</small>` : ''}<button class="small-btn speak-fr" data-fr="${esc(w.fr)}">Hear it</button>`;
    const enSide = `<h2>${esc(enLabel(w.id))}</h2>`;
    el.innerHTML = `
      <div class="fc-opts"><span class="fc-list">${listName(L)}</span><label><input type="checkbox" class="rev" ${reverse ? 'checked' : ''}> Show English first</label></div>
      <div class="fc-count">${known} known · ${deck.length} to go</div>
      <div class="flip-wrap"><div class="flip" style="--gc:${LISTS[w.list].color}">
        <div class="face front">${reverse ? enSide : frSide}<small>tap to flip</small></div>
        <div class="face back">${reverse ? frSide : enSide}${teachHTML(w.id)}</div>
      </div></div>
      <div class="fc-btns"><button class="small-btn learn">Still learning</button><button class="big-btn know">I know it!</button></div>`;
    const f = $('.flip', el);
    f.onclick = (e) => { if (e.target.closest('.speak-fr')) return; sfx('whoosh'); f.classList.toggle('flipped'); };
    $$('.speak-fr', el).forEach(b => b.onclick = (e) => { e.stopPropagation(); sayFrench(b.dataset.fr); });
    $('.learn', el).onclick = () => { sfx('tap'); deck.push(deck.shift()); show(); };
    $('.know', el).onclick = () => { sfx('correct'); deck.shift(); known++; show(); };
    $('.rev', el).onchange = (e) => { reverse = e.target.checked; show(); };
  }
  show();
  return () => { bar._off && bar._off(); try { speechSynthesis.cancel(); } catch { } };
});

/* ------------------------------------------------------------------ */
document.addEventListener('pointerdown', () => unlock(), { once: true });
const qs = new URLSearchParams(location.search);
if (qs.get('list') && (qs.get('list') === 'all' || LISTS[qs.get('list')])) state.frList = qs.get('list');
const start = qs.get('screen');
go(start && screens[start] ? start : 'home', { kind: qs.get('kind') || undefined }, { instant: true });
