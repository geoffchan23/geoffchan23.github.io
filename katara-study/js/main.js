// Katara's Science Quiz Prep: Matter. Matching with the exact definitions + the matter flowchart.
import { mochi, heart, coin, icon } from '../../katara-kitchen/js/art.js';
import { state, save, addCoins, record, masteryLevel, practiced } from '../../katara-kitchen/js/state.js';
import { sfx, unlock } from '../../katara-kitchen/js/audio.js';
import { confetti, rain } from '../../katara-kitchen/js/fx.js';
import { $, $$, go, register, topbar, esc, screens } from '../../katara-kitchen/js/ui.js';
import { SECTIONS, WORDS, BY, FLOW, FLOW_IDS, ALL_IDS, makeTest, makeDrill, makeFlow, weakIds, grade, answered, flowQRight, shuffle } from './items.js';
import { FLOW_NAMES } from './matter.js';
import { renderItem, teachHTML, flowHTML, flowTipsHTML } from './quiz.js';

if (!state.mTests) state.mTests = [];
const GAME = '/katara-kitchen/';
const readiness = () => Math.round(100 * ALL_IDS.reduce((a, id) => a + masteryLevel(id), 0) / (ALL_IDS.length * 3));
const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const tb = (title) => topbar({ title, back: 'home', showTokens: false });
const debug = new URLSearchParams(location.search).has('debug');
const nameOf = (id) => (BY[id] ? BY[id].word : FLOW_NAMES[id]);

/* ------------------------------------------------------------------ */
/* HOME                                                                */
/* ------------------------------------------------------------------ */
const DRILLS = [
  { k: 'match', name: 'Matching', sub: 'All 9 words to their exact definitions', badge: 'Match', color: '#7fd8be' },
  { k: 'flow', name: 'Flowchart: yes or no', sub: 'Put the mixed-up yes\'s and no\'s back', badge: 'Yes / No', color: '#c7b5ff' },
  { k: 'mc', name: 'Which word?', sub: 'Read the definition, pick the word', badge: 'A B C D', color: '#ff9eb8' },
  { k: 'rev', name: 'Which definition?', sub: 'Pick the exact definition for a word', badge: 'Exact', color: '#8ec9ff' },
];
register('home', (root) => {
  const bar = topbar({ title: '', back: null, showTokens: false }); root.appendChild(bar);
  const r = readiness(), weak = weakIds();
  const tests = state.mTests.slice(-6), best = state.mTests.reduce((a, t) => Math.max(a, t.pct), 0);
  const el = document.createElement('div'); el.className = 'scr-home';
  el.innerHTML = `
    <section class="hero">
      <div class="hero-m">${mochi({ mood: r >= 80 ? 'star' : 'happy', glasses: true, hat: false })}</div>
      <div class="hero-txt"><small>Katara's</small><h1>Science Quiz: Matter</h1>
        <p>${r >= 85 ? 'You know this! One more practice quiz to keep it fresh?' : r >= 40 ? 'Great progress! Practise your weak spots next.' : 'Let\'s learn the 9 words and the matter flowchart.'}</p></div>
      <div class="ring" style="--p:${r}"><div><b>${r}%</b><small>ready</small></div></div>
    </section>

    <button class="test-card" data-go="test">
      <div class="tc-left"><span class="tc-tag">Like the real quiz</span><b>Take a Practice Quiz</b>
        <div class="tc-format"><span style="--c:#7fd8be">Matching · exact definitions</span><span style="--c:#c7b5ff">Flowchart · mixed-up yes / no</span></div>
        <small>${tests.length ? `Last score: <b>${tests[tests.length - 1].pct}%</b> · Best: <b>${best}%</b>` : '15 marks · no timer · marked at the end'}</small></div>
      <div class="tc-art">${icon('cycle')}</div>
    </button>

    <h3 class="h-sec">Practice</h3>
    <div class="drills">${DRILLS.map(d => `<button class="drill-card" data-drill="${d.k}" style="--c:${d.color}"><span class="dc-badge">${d.badge}</span><b>${d.name}</b><small>${d.sub}</small></button>`).join('')}</div>
    <div class="extras three">
      <button class="extra-card ec-weak" data-drill="weak"><div class="ec-ico">${heart(true)}</div><div><b>My Weak Spots</b><small>${weak.length ? `${weak.length} to practise` : 'Take a quiz to find them'}</small></div></button>
      <button class="extra-card ec-cards" data-go="cards"><div class="ec-ico">${icon('ladybug')}</div><div><b>Flashcards</b><small>9 words · exact definitions</small></div></button>
      <button class="extra-card ec-sheet" data-go="sheet"><div class="ec-ico">${icon('cycle')}</div><div><b>Study Sheet</b><small>All definitions + the flowchart</small></div></button>
    </div>
    <button class="challenge" data-drill="flowfull"><b>Flowchart challenge</b><small>Fill in every box AND every yes / no, from memory.</small></button>

    ${tests.length ? `<h3 class="h-sec">My practice quizzes</h3>
    <div class="history">${tests.map(t => `<div class="hbar"><div class="hb-fill" style="height:${Math.max(6, t.pct)}%;background:${t.pct >= 90 ? '#7fd8be' : t.pct >= 70 ? '#ffd24d' : '#ff9eb8'}"></div><b>${t.pct}%</b><small>${fmtDate(t.date)}</small></div>`).join('')}</div>` : ''}

    <h3 class="h-sec">What I know</h3>
    <p class="m-key">${heart(true)} Each heart = one of your last 3 answers for it was right.</p>
    <div class="mastery">${[['Vocabulary words', WORDS.map(w => w.id), '#7fd8be'], ['Flowchart questions', FLOW_IDS, '#c7b5ff']].map(([name, ids, color]) => {
      const tried = ids.filter(practiced).length, got = ids.reduce((a, id) => a + masteryLevel(id), 0);
      return `<details class="mg-d" open><summary class="mg2"><div class="mg2-top"><b class="mg2-name">${name} <i class="chev">▸</i></b><span class="mg2-h">${heart(true)} ${got} / ${ids.length * 3}</span></div>
        <div class="mg-bar"><i style="width:${Math.round(100 * got / (ids.length * 3))}%;background:${color}"></i></div><small class="mg2-sub">${tried === ids.length ? `All ${ids.length} practised` : `${tried} of ${ids.length} practised`}</small></summary>
        <div class="mg-words">${ids.map(id => `<div class="mw"><span>${esc(nameOf(id))}</span>${practiced(id) ? `<span class="hearts">${[0, 1, 2].map(i => heart(i < masteryLevel(id))).join('')}</span>` : '<small class="na">not asked yet</small>'}</div>`).join('')}</div></details>`;
    }).join('')}</div>

    <a class="game-link" href="${GAME}"><span>${mochi({ mood: 'yum' })}</span><div><b>Done studying? Play Mochi's Mini Kitchen</b><small>Every right answer here earns coins for your kitchen!</small></div><i>›</i></a>`;
  root.appendChild(el);
  $$('[data-go]', el).forEach(b => b.onclick = () => { unlock(); sfx('pop'); go(b.dataset.go); });
  $$('[data-drill]', el).forEach(b => b.onclick = () => { unlock(); sfx('pop'); go('drill', { kind: b.dataset.drill }); });
  return () => bar._off && bar._off();
});

/* ------------------------------------------------------------------ */
/* PRACTICE QUIZ                                                       */
/* ------------------------------------------------------------------ */
register('test', (root) => {
  const bar = tb('Practice Quiz'); root.appendChild(bar);
  const items = makeTest();
  if (debug) window.__test = items;
  let page = 0;
  const el = document.createElement('div'); el.className = 'scr-test'; root.appendChild(el);
  const secOf = (it) => SECTIONS.find(s => s.key === it.section);
  const strip = () => `<div class="strip">${items.map((it, i) => `<i class="${answered(it) ? 'done' : ''} ${i === page ? 'cur' : ''}" style="--c:${secOf(it).color}"></i>`).join('')}</div>`;
  function show() {
    window.scrollTo(0, 0);
    if (page >= items.length) return review();
    const it = items[page], sec = secOf(it);
    el.innerHTML = `${strip()}
      <div class="sec-head" style="--c:${sec.color}"><span>Part ${'AB'[page]} · ${sec.name}</span><small>${it.type === 'match' ? '9 marks' : '6 marks'}</small></div>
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
      ${missing.length ? `<p class="rv-warn">${missing.map(x => `Part ${'AB'[x.i]} (${secOf(x.it).name})`).join(' and ')} ${missing.length > 1 ? 'aren\'t' : 'isn\'t'} finished. On a real quiz, always fill in every blank!</p>
        <div class="rv-jump">${missing.map(x => `<button class="chip" data-p="${x.i}">Go to Part ${'AB'[x.i]}</button>`).join('')}</div>` : '<p>Every blank is filled in. Nice!</p>'}
      <div class="test-nav"><button class="small-btn ghost back">‹ Back</button><button class="big-btn submit">Hand it in</button></div></div>`;
    $$('[data-p]', el).forEach(b => b.onclick = () => { sfx('tap'); page = +b.dataset.p; show(); });
    $('.test-nav .back', el).onclick = () => { sfx('tap'); page = items.length - 1; show(); };
    $('.submit', el).onclick = () => { sfx('pop'); results(); };
  }
  function results() {
    window.scrollTo(0, 0);
    const [m, f] = items, gm = grade(m), gf = grade(f);
    const pts = gm.pts + gf.pts, max = gm.max + gf.max, pct = Math.round(100 * pts / max);
    const missed = m.ids.filter((id, i) => (m.resp || {})[i] !== id);
    m.ids.forEach((id, i) => record(id, (m.resp || {})[i] === id));
    Object.entries(flowQRight(f)).forEach(([q, ok]) => record(q, ok));
    state.mTests.push({ date: Date.now(), pct, pts, max });
    if (state.mTests.length > 40) state.mTests.shift();
    const coins = pts * 5, bonus = pct >= 90;
    if (bonus) state.tokens += 1;
    save(); addCoins(coins);
    const msg = pct >= 95 ? 'Amazing! You are SO ready!' : pct >= 85 ? 'Excellent! Almost perfect!' : pct >= 70 ? 'Good job! A little more practice and you\'ll ace it.' : pct >= 50 ? 'Nice try! Let\'s practise the ones you missed.' : 'That\'s okay! Let\'s learn the ones you missed.';
    el.innerHTML = `<div class="results-s">
      <div class="rs-top"><div class="rs-m">${mochi({ mood: pct >= 85 ? 'star' : pct >= 60 ? 'happy' : 'normal', glasses: true, hat: false })}</div>
        <div class="rs-score"><b>${pts}<span>/${max}</span></b><div class="rs-pct">${pct}%</div></div></div>
      <p class="rs-msg">${msg}</p>
      <div class="rs-secs">${[[SECTIONS[0], gm], [SECTIONS[1], gf]].map(([s, g]) => `<div class="rs-sec"><span>${s.name}</span><div class="mg-bar"><i style="width:${100 * g.pts / g.max}%;background:${s.color}"></i></div><b>${g.pts}/${g.max}</b></div>`).join('')}</div>
      <div class="rs-reward">${coin()}<span><b>+${coins} coins</b> for Mochi's kitchen${bonus ? ' · <b>+1 free blind box</b> for 90%+!' : ''}</span></div>
      <h3 class="h-sec">Part A · Matching ${missed.length ? `(${missed.length} to fix)` : ''}</h3>
      ${missed.length ? `<div class="missed">${missed.map(id => { const i = m.ids.indexOf(id), got = (m.resp || {})[i]; return `<div class="miss"><div class="mi-ans"><span class="yours">You matched: ${esc(got ? BY[got].word : '(blank)')}</span></div>${teachHTML(id)}</div>`; }).join('')}</div>` : '<p class="perfect">All 9 matched correctly!</p>'}
      <h3 class="h-sec">Part B · Flowchart ${gf.pts < gf.max ? `(${gf.max - gf.pts} to fix)` : ''}</h3>
      <div class="q-card">${flowHTML(f, { checked: true })}${flowTipsHTML(f) || '<p class="perfect">Every yes and no is right!</p>'}</div>
      <div class="test-nav col">
        ${missed.length || gf.pts < gf.max ? `<button class="big-btn alt b-fix">Practise my mistakes</button>` : ''}
        <button class="big-btn b-again">Take another practice quiz</button>
        <button class="small-btn ghost b-home">Back to Quiz Prep</button></div></div>`;
    sfx(pct >= 70 ? 'fanfare' : 'ding'); if (pct >= 70) confetti(pct >= 90 ? 180 : 90); if (pct >= 95) rain(100);
    const fx = $('.b-fix', el);
    if (fx) fx.onclick = () => { sfx('pop'); const qs = Object.entries(flowQRight(f)).filter(([, ok]) => !ok).map(([q]) => q); go('drill', { kind: 'weak', ids: [...missed, ...qs] }); };
    $('.b-again', el).onclick = () => { sfx('pop'); go('test'); };
    $('.b-home', el).onclick = () => { sfx('tap'); go('home'); };
  }
  show();
  return () => bar._off && bar._off();
});

/* ------------------------------------------------------------------ */
/* DRILLS                                                              */
/* ------------------------------------------------------------------ */
const DRILL_NAME = { match: 'Matching', flow: 'Flowchart', flowfull: 'Flowchart Challenge', mc: 'Which Word?', rev: 'Which Definition?', weak: 'Weak Spots' };
register('drill', (root, { kind = 'match', ids = null } = {}) => {
  const bar = tb(DRILL_NAME[kind] || 'Practice'); root.appendChild(bar);
  const el = document.createElement('div'); el.className = 'scr-drill'; root.appendChild(el);
  let pool = ids;
  if (kind === 'weak' && !pool) {
    pool = weakIds();
    if (pool.length < 4) { // top up with the least-known words so it's a real round
      const extra = shuffle(WORDS.map(w => w.id)).filter(id => !pool.includes(id)).sort((a, b) => masteryLevel(a) - masteryLevel(b) || (state.mastery[a]?.seen || 0) - (state.mastery[b]?.seen || 0));
      pool = [...pool, ...extra].slice(0, Math.max(4, pool.length));
    }
  }
  const queue = makeDrill(kind, pool);
  if (debug) window.__drill = queue;
  let i = 0, pts = 0, max = 0, streak = 0;
  function show() {
    window.scrollTo(0, 0);
    if (i >= queue.length) return done();
    const q = queue[i];
    el.innerHTML = `<div class="d-top"><div class="d-prog"><i style="width:${100 * i / queue.length}%"></i></div><span>${i + 1} / ${queue.length}</span>${streak >= 2 ? `<span class="streak">${streak} in a row!</span>` : ''}</div>
      ${q.roundStart ? `<div class="round2"><b>Round 2: do you remember?</b><span>Same words, now pick the exact definition.</span></div>` : ''}<div class="item-host"></div>`;
    renderItem($('.item-host', el), q, { mode: 'drill', onDone: (g) => { pts += g.pts; max += g.max; streak = g.pts === g.max ? streak + 1 : 0; i++; show(); } });
  }
  function done() {
    const pct = max ? Math.round(100 * pts / max) : 0, coins = pts * 3;
    addCoins(coins);
    el.innerHTML = `<div class="d-done"><div class="rs-m">${mochi({ mood: pct >= 80 ? 'star' : pct >= 50 ? 'happy' : 'normal', glasses: true, hat: false })}</div>
      <h2>${pct >= 90 ? 'Fantastic!' : pct >= 70 ? 'Great job!' : pct >= 50 ? 'Good practice!' : 'Keep going, you\'re learning!'}</h2>
      <div class="rs-score"><b>${pts}<span>/${max}</span></b><div class="rs-pct">${pct}%</div></div>
      <div class="rs-reward">${coin()}<span><b>+${coins} coins</b> for Mochi's kitchen</span></div>
      <div class="test-nav col"><button class="big-btn b-again">Practise again</button><button class="big-btn alt b-test">Take a practice quiz</button><button class="small-btn ghost b-home">Back to Quiz Prep</button></div></div>`;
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
  let deck = shuffle(WORDS.map(w => w.id)), known = 0; const total = deck.length;
  function show() {
    if (!deck.length) {
      el.innerHTML = `<div class="d-done"><div class="rs-m">${mochi({ mood: 'love', glasses: true, hat: false })}</div><h2>You went through all ${total} cards!</h2>
        <div class="test-nav col"><button class="big-btn b-again">Shuffle again</button><button class="big-btn alt b-quiz">Quiz me: matching</button><button class="small-btn ghost b-home">Back</button></div></div>`;
      sfx('fanfare'); confetti(80);
      $('.b-again', el).onclick = () => go('cards', { reverse }); $('.b-quiz', el).onclick = () => go('drill', { kind: 'match' }); $('.b-home', el).onclick = () => go('home');
      return;
    }
    const w = BY[deck[0]];
    const wordSide = `<h2>${esc(w.word)}</h2>`, defSide = `<p class="fc-def big">${esc(w.def)}</p>`;
    el.innerHTML = `
      <div class="fc-opts"><span class="fc-list">Matter vocabulary</span><label><input type="checkbox" class="rev" ${reverse ? 'checked' : ''}> Show definition first</label></div>
      <div class="fc-count">${known} known · ${deck.length} to go</div>
      <div class="flip-wrap"><div class="flip" style="--gc:#c7b5ff">
        <div class="face front">${reverse ? defSide : wordSide}<small>tap to flip</small></div>
        <div class="face back">${reverse ? wordSide : defSide}<div class="fc-tip"><span class="fc-m">${mochi({ mood: 'happy', glasses: true, hat: false })}</span><div><b>Memory trick</b>${esc(w.tip)}</div></div></div>
      </div></div>
      <div class="fc-btns"><button class="small-btn learn">Still learning</button><button class="big-btn know">I know it!</button></div>`;
    const f = $('.flip', el);
    f.onclick = () => { sfx('whoosh'); f.classList.toggle('flipped'); };
    $('.learn', el).onclick = () => { sfx('tap'); deck.push(deck.shift()); show(); };
    $('.know', el).onclick = () => { sfx('correct'); deck.shift(); known++; show(); };
    $('.rev', el).onchange = (e) => { reverse = e.target.checked; show(); };
  }
  show();
  return () => bar._off && bar._off();
});

/* ------------------------------------------------------------------ */
/* STUDY SHEET                                                         */
/* ------------------------------------------------------------------ */
register('sheet', (root) => {
  const bar = tb('Study Sheet'); root.appendChild(bar);
  const el = document.createElement('div'); el.className = 'scr-sheet'; root.appendChild(el);
  const full = makeFlow('labels'); full.order = Object.fromEntries(FLOW.q.map(q => [q.id, ['yes', 'no']]));
  el.innerHTML = `
    <section class="q-card"><div class="q-kicker">Vocabulary · exact definitions</div>
      <ol class="sheet-words">${WORDS.map(w => `<li><b>${esc(w.word)}</b><span>${esc(w.def)}</span></li>`).join('')}</ol></section>
    <section class="q-card"><div class="q-kicker">Matter flowchart</div>${flowHTML(full, { reveal: true })}
      <p class="m-help">On the quiz the yes's and no's are taken away and mixed up. Practise with "Flowchart: yes or no".</p></section>
    <div class="test-nav col"><button class="big-btn b-flow">Practise the flowchart</button><button class="big-btn alt b-match">Practise matching</button></div>`;
  $('.b-flow', el).onclick = () => { sfx('pop'); go('drill', { kind: 'flow' }); };
  $('.b-match', el).onclick = () => { sfx('pop'); go('drill', { kind: 'match' }); };
  return () => bar._off && bar._off();
});

/* ------------------------------------------------------------------ */
document.addEventListener('pointerdown', () => unlock(), { once: true });
const qs = new URLSearchParams(location.search);
const start = qs.get('screen');
go(start && screens[start] ? start : 'home', { kind: qs.get('kind') || undefined }, { instant: true });
