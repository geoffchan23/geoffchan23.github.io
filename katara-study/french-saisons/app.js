// Mochi's Four Seasons: French words game + practice quiz in the same format as Katara's sheets.
import { mochi, star } from './art.js';
import { WORDS, SENTENCES, checkWrite, PAGES, refWord, refSentence } from './content.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const app = $('#app');

/* ---------- saved progress (this browser only) ---------- */
const KEY = 'mochi-saisons-v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: fine */ } };
const data = Object.assign({ miss: {}, quizzes: [], games: 0, best: 0 }, load());
const missKey = (fr) => fr;
const noteMiss = (fr, wrong) => { data.miss[missKey(fr)] = Math.max(0, (data.miss[missKey(fr)] || 0) + (wrong ? 2 : -1)); save(data); };

/* ---------- little seasonal art ---------- */
const SEASONS = ['hiver', 'printemps', 'été', 'automne'];
const SEASON_EN = { hiver: 'winter', printemps: 'spring', 'été': 'summer', automne: 'autumn' };
function seasonIcon(s, cls = 'sicon') {
  const g = {
    hiver: '<g stroke="#4a86e8" stroke-width="7" stroke-linecap="round"><path d="M50 12v76M17 31l66 38M17 69l66-38"/><path d="M50 12l-9 9M50 12l9 9M50 88l-9-9M50 88l9-9" stroke-width="5"/></g>',
    printemps: '<g fill="#ff8fb1" stroke="#5a3d36" stroke-width="4">' + [0, 72, 144, 216, 288].map(a => `<ellipse cx="50" cy="28" rx="15" ry="20" transform="rotate(${a} 50 50)"/>`).join('') + '</g><circle cx="50" cy="50" r="12" fill="#ffd24d" stroke="#5a3d36" stroke-width="4"/>',
    'été': '<g stroke="#ff9248" stroke-width="7" stroke-linecap="round">' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M50 8v12" transform="rotate(${a} 50 50)"/>`).join('') + '</g><circle cx="50" cy="50" r="22" fill="#ffd24d" stroke="#5a3d36" stroke-width="4"/>',
    automne: '<path d="M50 10 C70 25 88 40 80 62 C74 80 58 86 50 90 C42 86 26 80 20 62 C12 40 30 25 50 10Z" fill="#ff9248" stroke="#5a3d36" stroke-width="4"/><path d="M50 22v72M50 50l16-12M50 62l-16-12" stroke="#5a3d36" stroke-width="4" fill="none" stroke-linecap="round"/>',
  }[s];
  return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true">${g}</svg>`;
}
// The game tree: its season follows the round, and each right answer grows something on it.
const CROWN_SPOTS = [[64, 64], [100, 44], [136, 60], [150, 92], [116, 84], [82, 92], [50, 96], [100, 66], [132, 112], [68, 118], [100, 108], [36, 74], [164, 72], [84, 40]];
const BARE_SPOTS = [[46, 58], [156, 54], [100, 50], [62, 82], [140, 78], [78, 100], [124, 98], [100, 76], [54, 70], [148, 66], [88, 112], [114, 112], [70, 92], [132, 88]];
function tree(season, grown) {
  const crown = { printemps: '#a8e6a1', 'été': '#5fb760', automne: '#ffb25b' }[season];
  const deco = (x, y) => season === 'hiver' ? `<circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="#9db7d8" stroke-width="2.5"/>`
    : season === 'printemps' ? `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-6" r="5" fill="#ff8fb1" stroke="#5a3d36" stroke-width="1.2" transform="rotate(${a})"/>`).join('')}<circle r="3.5" fill="#ffd24d"/></g>`
    : season === 'été' ? `<circle cx="${x}" cy="${y}" r="8" fill="#e5484d" stroke="#5a3d36" stroke-width="2.5"/><path d="M${x} ${y - 8} q3 -6 8 -6" stroke="#2e7d32" stroke-width="3" fill="none"/>`
    : `<path d="M${x} ${y - 9} C${x + 8} ${y - 3} ${x + 6} ${y + 6} ${x} ${y + 9} C${x - 6} ${y + 6} ${x - 8} ${y - 3} ${x} ${y - 9}Z" fill="#e5484d" stroke="#5a3d36" stroke-width="2"/>`;
  const br = 'M100 128 L62 82 L46 58 M62 82 L54 70 M100 124 L140 78 L156 54 M140 78 L148 66 M100 126 L100 50 M78 100 L70 92 M124 98 L132 88';
  return `<svg class="tree" viewBox="0 0 200 200" aria-hidden="true">
    <ellipse cx="100" cy="190" rx="70" ry="8" fill="#5a3d36" opacity=".12"/>
    <path d="${br}" fill="none" stroke="#5a3d36" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${br}" fill="none" stroke="#a87a55" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M86 190 C91 168 92 146 91 122 L109 122 C108 146 109 168 114 190 Z" fill="#a87a55" stroke="#5a3d36" stroke-width="5" stroke-linejoin="round"/>
    ${crown ? `<path d="M100 22 C148 20 182 50 178 92 C175 122 142 138 100 136 C58 138 25 122 22 92 C18 50 52 20 100 22Z" fill="${crown}" stroke="#5a3d36" stroke-width="5"/>` : ''}
    ${(crown ? CROWN_SPOTS : BARE_SPOTS).slice(0, grown).map(([x, y]) => deco(x, y)).join('')}
  </svg>`;
}

/* ---------- screens ---------- */

/* ---------- saving where she is ----------
   Everything in progress (game round, quiz answers, last results, current screen) lives in `data`,
   saved on every change, so a refresh, an accidental Back, or closing the tab picks up where she was. */
const persist = () => save(data);
try { window.claude?.hot?.snapshot?.(() => data); } catch { /* not on claude.ai */ }

/* ---------- screens and the Back button ----------
   Each screen is a #hash, so the phone's Back button moves between screens inside the page. */
const SCREENS = { home: () => home(), game: () => game(), quiz: () => quiz(), words: () => words(), results: () => results() };
function go(screen) {
  data.screen = screen; persist();
  if (location.hash !== '#' + screen) location.hash = screen; else render();
}
function render() {
  let s = data.screen;
  if (s === 'results' && !data.result) s = 'home';
  data.screen = s; closeSource(true);
  window.scrollTo(0, 0);
  (SCREENS[s] || SCREENS.home)();
}
window.addEventListener('hashchange', () => {
  const h = location.hash.slice(1);
  if (h === 'source') return;
  if (srcOpen && (h || 'home') === data.screen) { closeSource(true); return; }
  if (SCREENS[h]) { data.screen = h; persist(); }
  else if (!h) { data.screen = 'home'; persist(); }
  render();
});

/* an in-page "are you sure?" (pop-up confirm boxes don't work inside claude.ai) */
function askFirst(host, text, yesLabel, onYes) {
  const keep = host.innerHTML;
  host.innerHTML = `<div class="quit-confirm" role="alertdialog"><span>${text}</span><button class="btn small" data-no>Keep going</button><button class="btn small primary" data-yes>${yesLabel}</button></div>`;
  $('[data-no]', host).onclick = () => { host.innerHTML = keep; wireBack(); };
  $('[data-yes]', host).onclick = onYes;
  host.scrollIntoView({ block: 'nearest' });
}
let wireBack = () => {};

/* ---------- "where did this answer come from?" ---------- */
const pageIcon = '<svg class="pg-ic" viewBox="0 0 20 24" aria-hidden="true"><path d="M3 1h10l5 5v17H3z" fill="#fff" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M13 1v5h5M6 11h9M6 15h9M6 19h6" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const srcLink = (ref, short) => `<button class="src" data-page="${ref.page}" data-n="${ref.n}" data-extra="${ref.extra ? 1 : ''}" data-label="${esc(ref.label)}" aria-label="See it on your page: ${esc(ref.label)}">${pageIcon}<span>${esc(short || ref.label)}</span></button>`;
function wireSources(root = document) {
  $$('.src', root).forEach(b => b.onclick = (e) => { e.stopPropagation(); showSource({ page: b.dataset.page, n: +b.dataset.n, extra: !!b.dataset.extra, label: b.dataset.label }); });
}
let srcOpen = null;
function showSource(ref) {
  closeSource(true);
  const P = PAGES[ref.page], [x, y, w, h] = P.box(ref.n);
  const notes = [];
  if (ref.extra) notes.push('This sentence is Mochi\'s extra practice, not from your sheet. The highlighted line is where the word comes from.');
  if (ref.page === 'pratique') notes.push('The writing on this page is your class practice. The red marks are your teacher\'s.');
  if (ref.page === 'pratique' && ref.n === 14 && !ref.extra) notes.push('Careful: your sheet says “cafétéria” here and it isn\'t marked, but the right answer is “mauvais” (the meal is bad).');
  if (ref.page === 'pratique' && ref.n === 13 && !ref.extra) notes.push('The word is “saison”. After “toutes les” it gets an s: toutes les saisons.');
  const el = document.createElement('div');
  el.className = 'srcview'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Your page');
  el.innerHTML = `
    <div class="sv-card">
      <header class="sv-head"><div><b>${esc(ref.label)}</b><small>${esc(P.title)}</small></div><button class="btn small" id="sv-close">Close</button></header>
      <div class="sv-scroll">
        <p class="sv-cap">Close-up${ref.page === 'pratique' ? ' (swipe sideways to read the whole line)' : ''}</p>
        <div class="sv-zoom"><div class="sv-crop"><img src="${P.img}" alt="Close-up of the line"></div></div>
        ${notes.map(n => `<p class="sv-note">${esc(n)}</p>`).join('')}
        <p class="sv-cap">The whole page</p>
        <div class="sv-img" style="aspect-ratio:${P.w}/${P.h}"><img src="${P.img}" alt="Photo of ${esc(P.title)}"><span class="sv-hl" style="left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%"></span></div>
      </div>
    </div>`;
  document.body.appendChild(el); srcOpen = el;
  document.documentElement.classList.add('noscroll');
  el.onclick = (e) => { if (e.target === el) closeSource(); };
  $('#sv-close', el).onclick = () => closeSource();
  // close-up: the highlighted line drawn big (wide sheet lines scroll sideways)
  const zoom = $('.sv-zoom', el), crop = $('.sv-crop', el), zimg = $('.sv-crop img', el);
  const cx = Math.max(0, x - 0.01), cy = Math.max(0, y - 0.02), cw = Math.min(1 - cx, w + 0.02), ch = Math.min(1 - cy, h + 0.04);
  const sizeZoom = () => {
    const avail = zoom.clientWidth; if (!avail) return;
    const k = avail / (cw * P.w * (ref.page === 'pratique' ? 0.5 : 1));
    Object.assign(crop.style, { width: cw * P.w * k + 'px', height: ch * P.h * k + 'px' });
    Object.assign(zimg.style, { width: P.w * k + 'px', height: P.h * k + 'px', left: -cx * P.w * k + 'px', top: -cy * P.h * k + 'px' });
  };
  sizeZoom(); requestAnimationFrame(sizeZoom);
  const ro = new ResizeObserver(sizeZoom); ro.observe(zoom); el._ro = ro;
  if (location.hash !== '#source') history.pushState(null, '', '#source');
}
function closeSource(silent) {
  if (!srcOpen) return;
  srcOpen._ro?.disconnect(); srcOpen.remove(); srcOpen = null; document.documentElement.classList.remove('noscroll');
  if (!silent && location.hash === '#source') history.back();
}

/* ---------- home ---------- */
function home() {
  const last = data.quizzes[data.quizzes.length - 1];
  const weak = WORDS.filter(w => (data.miss[w.fr] || 0) >= 2);
  const g = data.game, q = data.quiz;
  const qDone = q ? q.a.filter(a => a.resp.trim()).length + q.b.filter(b => b.resp).length : 0;
  app.innerHTML = `
    <section class="hero">
      <div class="hero-m bob">${mochi({ mood: 'happy', hat: false })}</div>
      <div>
        <p class="eyebrow">Le Chat Angora · quiz on Wednesday</p>
        <h1>Mochi's Four Seasons</h1>
        <p class="lede">Practise your French words with Mochi. Grow the season tree, then try a practice quiz just like the real one.</p>
      </div>
    </section>
    <div class="seasons">${SEASONS.map(s => `<span>${seasonIcon(s)}<b>${s === 'été' ? "l'été" : s === 'printemps' ? 'le printemps' : "l'" + s}</b></span>`).join('')}</div>
    <div class="modes">
      <button class="mode m-game" data-go="game"><span class="mode-ic">${tree('printemps', 5)}</span><span><b>Season tree game</b><small>${g ? `<em class="resume">Continue: question ${Math.min(g.i + 1, ROUND)} of ${ROUND}</em>` : '12 quick questions. Every right answer grows the tree.'}</small></span></button>
      <button class="mode m-quiz" data-go="quiz"><span class="mode-ic num">28</span><span><b>Practice quiz</b><small>${q ? `<em class="resume">Continue: ${qDone} of 28 answered</em>` : 'Like the real sheets: write the English words, then choose the right word for each sentence.'}</small></span></button>
      <button class="mode m-words" data-go="words"><span class="mode-ic">${seasonIcon('automne')}</span><span><b>Word list</b><small>All 14 words. Cover the English and test yourself.</small></span></button>
    </div>
    ${data.result ? `<p class="note">Last practice quiz: <b>${data.result.score}/28</b> · <button class="linkish" id="see-res">see the marked quiz</button>${data.quizzes.length > 1 ? ` · best <b>${Math.max(...data.quizzes.map(x => x.score))}/28</b>` : ''}</p>` : last ? `<p class="note">Last practice quiz: <b>${last.score}/${last.total}</b></p>` : ''}
    ${weak.length ? `<p class="note">Mochi will ask more about: ${weak.map(w => `<b class="fr">${esc(w.fr)}</b>`).join(', ')}</p>` : ''}`;
  $$('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  const sr = $('#see-res'); if (sr) sr.onclick = () => go('results');
}

/* ---------- word list ---------- */
function words() {
  let hide = !!data.wordsHidden;
  const draw = () => {
    app.innerHTML = `
      <div class="bar"><button class="btn small ghost" id="back">← Home</button><b>Word list</b><span></span></div>
      <section class="part">
        <div class="row-between"><h2>Les mots</h2><button class="btn small ${hide ? 'primary' : ''}" id="cover">${hide ? 'Show English' : 'Cover English'}</button></div>
        <p class="how">${hide ? 'Say the English out loud, then tap a word to check.' : 'Tap “Cover English” to test yourself. Tap a line number to see it on your sheet.'}</p>
        <ul class="wl">${WORDS.map((w, i) => `<li><button class="wl-row" data-i="${i}"><span class="fr">${esc(w.fr)}</span><span class="en-w ${hide ? 'hid' : ''}">${esc(w.en === '90' ? '90 (ninety)' : w.en)}${w.fr === "l'automne" ? ' / fall' : ''}</span></button>${srcLink(refWord(w), `line ${i + 1}`)}</li>`).join('')}</ul>
      </section>
      <section class="part tips">
        <h2>Mochi's tips</h2>
        <p>${seasonIcon('hiver', 'sicon in')} The seasons go <b class="fr">l'hiver → le printemps → l'été → l'automne</b>.</p>
        <p>We say <b class="fr">au printemps</b>, but <b class="fr">en été, en automne, en hiver</b>.</p>
        <p><b class="fr">mauvais</b> goes with masculine words (le film, le repas). <b class="fr">mauvaise</b> goes with feminine words (une idée, la pizza). Same for <b class="fr">bon / bonne</b>.</p>
        <p><b class="fr">quatre-vingts</b> = 80 (4 × 20). <b class="fr">quatre-vingt-dix</b> = 90 (4 × 20 + 10). <b class="fr">soixante-dix</b> = 70.</p>
      </section>`;
    $('#back').onclick = () => go('home');
    $('#cover').onclick = () => { hide = !hide; data.wordsHidden = hide; persist(); draw(); };
    $$('.wl-row').forEach(b => b.onclick = () => { const e = $('.en-w', b); if (hide) e.classList.toggle('hid'); });
    wireSources(app);
  };
  draw();
}

/* ---------- the game ---------- */
const ROUND = 12;
const weight = (fr) => 1 + (data.miss[fr] || 0);
function pickWeighted(pool, n, keyOf) {
  const out = [], left = [...pool], used = new Set();
  while (out.length < n && left.length) {
    const cand = left.filter(x => !used.has(keyOf(x)));
    const from = cand.length ? cand : left;
    let r = Math.random() * from.reduce((s, x) => s + weight(keyOf(x)), 0), pick = from[0];
    for (const x of from) { r -= weight(keyOf(x)); if (r <= 0) { pick = x; break; } }
    out.push(pick); used.add(keyOf(pick)); left.splice(left.indexOf(pick), 1);
  }
  return out;
}
// which word list entry a sentence answer belongs to (for remembering misses)
const frOfAnswer = (a) => ({ printemps: 'le printemps', 'été': "l'été", automne: "l'automne", hiver: "l'hiver", saisons: 'saison', voyelles: 'voyelle', mauvais: 'mauvais (m.)', mauvaise: 'mauvaise (f.)', bon: 'mauvais (m.)', bonne: 'mauvaise (f.)' }[a] || a);
// Questions are stored as plain data ({t, fr, si, opts}) so a round can be saved and resumed.
function buildRound() {
  const writes = pickWeighted(WORDS, 5, w => w.fr).map(w => ({ t: 'write', fr: w.fr }));
  const usedFr = new Set(writes.map(q => q.fr));
  const sentPool = SENTENCES.filter(s => !usedFr.has(frOfAnswer(s.a)));
  const sents = pickWeighted(sentPool.length >= 5 ? sentPool : SENTENCES, 5, s => frOfAnswer(s.a)).map(s => ({ t: 'sent', si: SENTENCES.indexOf(s), fr: frOfAnswer(s.a), opts: shuffle([s.a, ...s.w]) }));
  sents.forEach(q => usedFr.add(q.fr));
  const revPool = WORDS.filter(w => !w.fr.startsWith('mauvais') && !usedFr.has(w.fr));
  const revs = pickWeighted(revPool.length >= 2 ? revPool : WORDS.filter(w => !w.fr.startsWith('mauvais')), 2, w => w.fr).map(w => {
    const others = shuffle(WORDS.filter(x => x.en !== w.en && !x.fr.startsWith('mauvais'))).slice(0, 2);
    return { t: 'rev', fr: w.fr, opts: shuffle([w, ...others].map(x => x.fr)) };
  });
  return shuffle([...writes, ...sents, ...revs]);
}
const hyd = (q) => ({ ...q, w: WORDS.find(w => w.fr === q.fr), s: q.si != null ? SENTENCES[q.si] : null });
const sentHTML = (s, fill) => esc(s).replace(/___(\S*)/, (_, tail) => `<span class="nw">${fill ? `<span class="gap filled">${esc(fill)}</span>` : '<span class="gap">&nbsp;?&nbsp;</span>'}${tail}</span>`);
const enOf = (w) => (w.en === '90' ? '90 (ninety)' : w.en);
const seasonAt = (k) => SEASONS[Math.min(3, Math.floor(Math.min(k, ROUND - 1) / (ROUND / 4)))];
const seasonTag = (s) => `<span class="season-tag">${seasonIcon(s, 'sicon tiny')} ${s}</span>`;

function game() {
  if (!data.game) { data.game = { qs: buildRound(), i: 0, right: 0, streak: 0, best: 0, again: [], retry: false, fb: null }; persist(); }
  const G = data.game;
  if (G.i >= G.qs.length) return gameEnd();
  const q = hyd(G.qs[G.i]), isRetry = G.i >= ROUND, season = seasonAt(G.i);
  app.innerHTML = `
    <div class="bar"><button class="btn small ghost" id="back">← Home</button>
      <div class="pips" aria-label="Question ${Math.min(G.i + 1, ROUND)} of ${ROUND}">${Array.from({ length: ROUND }, (_, k) => `<i class="${k < G.i ? 'done' : k === G.i ? 'cur' : ''}"></i>`).join('')}</div>
      <span class="count">${isRetry ? 'Again!' : `${G.i + 1}/${ROUND}`}</span></div>
    <section class="stage s-${season === 'été' ? 'ete' : season}">
      <div class="tree-wrap">${tree(season, G.right)}${seasonTag(season)}</div>
      <div class="streak">${G.streak >= 2 ? `${star(true, 'st')} ${G.streak} in a row!` : ''}</div>
    </section>
    <section class="part qcard" id="q">${isRetry ? '<p class="part-tag again">Let\'s try this one again</p>' : ''}${qHTML(q)}</section>
    <div id="fb"></div>
    <div class="restart" id="restart"><button class="linkish" id="new-round">Start a new round</button></div>`;
  $('#back').onclick = () => go('home');
  wireBack = () => { const b = $('#new-round'); if (b) b.onclick = () => askFirst($('#restart'), 'Start a new round? This round will be thrown away.', 'New round', () => { data.game = null; persist(); render(); }); };
  wireBack();
  if (G.fb) { showAnswered(q, G.fb); showFeedback(q, G.fb, false); return; }
  wire(q, (fb) => {
    if (!isRetry) { if (fb.ok) { G.right++; G.streak++; G.best = Math.max(G.best, G.streak); } else { G.streak = 0; G.again.push(G.i); } noteMiss(q.fr, !fb.ok); }
    else if (fb.ok) noteMiss(q.fr, false);
    G.fb = fb; persist();
    showAnswered(q, fb);
    if (fb.ok && !isRetry) $('.tree-wrap').innerHTML = tree(season, G.right) + seasonTag(season);
    $('.streak').innerHTML = G.streak >= 2 ? `${star(true, 'st')} ${G.streak} in a row!` : '';
    showFeedback(q, fb, true);
  });
}
function nextQuestion() {
  const G = data.game; G.fb = null; G.i++;
  if (G.i === ROUND && G.again.length && !G.retry) { G.retry = true; G.qs.push(...G.again.map(k => ({ ...G.qs[k], opts: G.qs[k].opts ? shuffle(G.qs[k].opts) : undefined }))); }
  persist(); window.scrollTo(0, 0); game();
}
function gameEnd() {
  const G = data.game;
  if (!G.counted) { G.counted = true; data.games++; data.best = Math.max(data.best || 0, G.right); persist(); }
  const right = G.right, stars = right >= 11 ? 3 : right >= 8 ? 2 : right >= 4 ? 1 : 0;
  app.innerHTML = `
    <section class="part center">
      <div class="tree-big">${tree('automne', right)}</div>
      <h2>${['Keep practising!', 'Good start!', 'Great job!', 'Magnifique!'][stars]}</h2>
      <div class="stars">${[0, 1, 2].map(k => star(k < stars, 'bigstar')).join('')}</div>
      <p class="score">${right}<span>/${ROUND}</span></p>
      <p class="note">Right the first time${G.best >= 3 ? ` · best streak ${G.best}` : ''}</p>
      <div class="actions"><button class="btn primary" id="again">Play again</button><button class="btn ghost" id="home">Home</button></div>
    </section>`;
  $('#again').onclick = () => { data.game = null; persist(); render(); };
  $('#home').onclick = () => { data.game = null; go('home'); };
}

function qHTML(q) {
  if (q.t === 'write') return `
    <p class="part-tag">Write it in English</p>
    <p class="fr-word">${esc(q.w.fr)}</p>
    <form class="write" autocomplete="off"><input class="inp" id="ans" type="text" inputmode="text" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="English meaning" placeholder="English…"><button class="btn primary" id="check">Check</button></form>`;
  if (q.t === 'sent') return `
    <p class="part-tag">Choose the right word</p>
    <p class="fr-sent">${sentHTML(q.s.s)}</p>
    <div class="opts3">${q.opts.map(o => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
  return `
    <p class="part-tag">Which French word means…</p>
    <p class="fr-word en-q">“${esc(enOf(q.w))}”</p>
    <div class="opts3">${q.opts.map(o => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
}
function wire(q, done) {
  if (q.t === 'write') {
    const inp = $('#ans'); inp.value = data.game.draft || '';
    inp.oninput = () => { data.game.draft = inp.value; persist(); };
    $('form.write').onsubmit = (e) => {
      e.preventDefault();
      if (!inp.value.trim()) { inp.focus(); inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 400); return; }
      const r = checkWrite(q.w, inp.value); data.game.draft = '';
      inp.blur(); done({ ok: r.ok, typo: r.ok && !r.exact, typed: inp.value });
    };
    return;
  }
  $$('.opt').forEach(b => b.onclick = () => {
    const correct = q.t === 'sent' ? q.s.a : q.w.fr;
    done({ ok: b.dataset.o === correct, pick: b.dataset.o });
  });
}
function showAnswered(q, fb) {
  if (q.t === 'write') { const inp = $('#ans'); inp.value = fb.typed; inp.readOnly = true; $('#check').disabled = true; inp.classList.add(fb.ok ? 'good' : 'bad'); return; }
  const correct = q.t === 'sent' ? q.s.a : q.w.fr;
  $$('.opt').forEach(x => { x.disabled = true; if (x.dataset.o === correct) x.classList.add('good'); else if (x.dataset.o === fb.pick) x.classList.add('bad'); });
  if (q.t === 'sent') $('.fr-sent').innerHTML = sentHTML(q.s.s, correct);
}
function showFeedback(q, fb, fresh) {
  const ok = fb.ok; let body = '';
  if (q.t === 'write') { const alt = q.w.ok.filter(x => !/^(a|the) /.test(x) && x !== q.w.en)[0]; body = `<p><b class="fr">${esc(q.w.fr)}</b> = <b>${esc(enOf(q.w))}</b>${alt && q.w.en !== '90' ? ` <span class="also">(also OK: ${esc(alt)})</span>` : ''}</p>${fb.typo ? '<p class="tip">Close! Check the spelling.</p>' : ''}`; }
  else if (q.t === 'sent') body = `<p class="en">${esc(q.s.en)}</p>${q.s.why && !ok ? `<p class="tip">${esc(q.s.why)}</p>` : ''}`;
  else body = `<p><b class="fr">${esc(q.w.fr)}</b> = ${esc(enOf(q.w))}</p>`;
  const ref = q.t === 'sent' ? refSentence(q.s) : refWord(q.w);
  $('#fb').innerHTML = `<section class="fb-card ${ok ? 'ok' : 'no'}" role="status">
    <div class="fb-m">${mochi({ mood: ok ? 'happy' : 'sad', hat: false })}</div>
    <div class="fb-body"><h3>${ok ? ['Bravo!', 'Super!', 'Oui!', 'Excellent!'][data.game.i % 4] : 'Not quite'}</h3>${body}</div>
    <div class="fb-foot">${srcLink(ref)}<button class="btn primary" id="next">Next →</button></div></section>`;
  wireSources($('#fb'));
  const n = $('#next'); n.onclick = nextQuestion;
  if (fresh) { requestAnimationFrame(() => $('#fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' })); setTimeout(() => n.focus({ preventScroll: true }), 50); }
}

/* ---------- practice quiz (same format as the sheets) ---------- */
function newQuiz() {
  return {
    a: shuffle(WORDS).map(w => ({ fr: w.fr, resp: '' })),
    b: shuffle(SENTENCES.filter(s => s.sheet)).map(s => ({ si: SENTENCES.indexOf(s), opts: shuffle([s.a, ...s.w]), resp: '' })),
  };
}
function quiz() {
  if (!data.quiz) { data.quiz = newQuiz(); persist(); }
  const Q = data.quiz;
  const A = Q.a.map(a => ({ ...a, w: WORDS.find(w => w.fr === a.fr) })), B = Q.b.map(b => ({ ...b, s: SENTENCES[b.si] }));
  app.innerHTML = `
    <div class="bar"><button class="btn small ghost" id="back">← Home</button><b>Practice quiz</b><span class="count" id="left"></span></div>
    <p class="saved-note">Your answers are saved as you go.</p>
    <section class="part">
      <p class="part-tag">Partie A · 14 points</p>
      <h2>Associe les définitions avec les mots</h2>
      <p class="how">Write the English meaning of each French word.</p>
      <ol class="alist">${A.map((a, k) => `<li><span class="n">${k + 1}</span><label for="a${k}" class="fr">${esc(a.w.fr)}</label><input class="inp" id="a${k}" data-k="${k}" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" enterkeyhint="next" placeholder="English…"></li>`).join('')}</ol>
    </section>
    <section class="part">
      <p class="part-tag">Partie B · 14 points</p>
      <h2>Choisis le bon mot</h2>
      <p class="how">Tap the word that fits in each sentence.</p>
      <ol class="blist">${B.map((b, k) => `<li id="b${k}"><span class="n">${k + 1}</span><div><p class="sent">${sentHTML(b.s.s, b.resp)}</p><div class="opts3 small">${b.opts.map(o => `<button class="opt ${b.resp === o ? 'on' : ''}" data-k="${k}" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div></div></li>`).join('')}</ol>
    </section>
    <div id="hand"><button class="btn primary wide" id="submit">Hand it in</button></div>
    <div class="restart" id="restart"><button class="linkish" id="new-quiz">Clear my answers and start again</button></div>`;
  const left = () => { const n = Q.a.filter(a => !a.resp.trim()).length + Q.b.filter(b => !b.resp).length; $('#left').textContent = n ? `${28 - n}/28 done` : 'All done!'; return n; };
  $$('.alist .inp').forEach(inp => {
    inp.value = Q.a[+inp.dataset.k].resp; // set every box explicitly (Safari can carry text between boxes)
    inp.oninput = () => { Q.a[+inp.dataset.k].resp = inp.value; persist(); left(); };
    inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); const nx = $(`#a${+inp.dataset.k + 1}`); if (nx) nx.focus(); else { inp.blur(); $('#b0').scrollIntoView({ block: 'center', behavior: 'smooth' }); } } };
  });
  $$('.blist .opt').forEach(b => b.onclick = () => {
    const k = +b.dataset.k; Q.b[k].resp = b.dataset.o; persist();
    $$(`.blist .opt[data-k="${k}"]`).forEach(x => x.classList.toggle('on', x === b));
    $(`#b${k} .sent`).innerHTML = sentHTML(B[k].s.s, b.dataset.o);
    left();
  });
  left();
  $('#back').onclick = () => go('home');
  const submit = () => {
    const n = left();
    if (!n) return mark();
    askFirst($('#hand'), `You left <b>${n}</b> blank. Hand it in anyway?`, 'Hand it in', mark);
  };
  wireBack = () => {
    const s = $('#submit'); if (s) s.onclick = submit;
    const r = $('#new-quiz'); if (r) r.onclick = () => askFirst($('#restart'), 'Clear all your answers and start a new quiz?', 'Start again', () => { data.quiz = null; persist(); render(); });
  };
  wireBack();
}
function mark() {
  const Q = data.quiz;
  const a = Q.a.map(x => { const w = WORDS.find(y => y.fr === x.fr), r = checkWrite(w, x.resp); return { fr: x.fr, resp: x.resp, ok: r.ok, typo: r.ok && !r.exact }; });
  const b = Q.b.map(x => ({ si: x.si, resp: x.resp, ok: x.resp === SENTENCES[x.si].a }));
  const sa = a.filter(x => x.ok).length, sb = b.filter(x => x.ok).length, score = sa + sb;
  a.forEach(x => noteMiss(x.fr, !x.ok)); b.forEach(x => noteMiss(frOfAnswer(SENTENCES[x.si].a), !x.ok));
  data.quizzes.push({ at: Date.now(), score, total: 28, a: sa, b: sb }); data.quizzes = data.quizzes.slice(-20);
  data.result = { a, b, sa, sb, score, at: Date.now() }; data.quiz = null;
  data.screen = 'results'; persist();
  history.replaceState(null, '', '#results'); // Back from the marks goes home, not to an empty quiz
  render();
}
function results() {
  const R = data.result, total = 28, score = R.score, pct = Math.round(score / total * 100);
  const msg = pct >= 93 ? 'Magnifique! You\'re ready!' : pct >= 80 ? 'Très bien! Almost there.' : pct >= 60 ? 'Good work. Look at the ones to fix.' : 'Keep practising. You can do it!';
  app.innerHTML = `
    <div class="bar"><button class="btn small ghost" id="back">← Home</button><b>Marked quiz</b><span></span></div>
    <section class="part center">
      <div class="result-top"><div class="big-m bob">${mochi({ mood: pct >= 60 ? 'happy' : 'normal', hat: false })}</div>
        <div><p class="score">${score}<span>/${total}</span></p><p class="pct">${pct}%</p><p class="msg">${msg}</p></div></div>
      <div class="parts"><div class="pt"><span>Partie A · words</span><em>${R.sa}/14</em></div><div class="pt"><span>Partie B · sentences</span><em>${R.sb}/14</em></div></div>
      <p class="small-note">Tap a ${pageIcon.replace('pg-ic', 'pg-ic inl')} link to see where the answer is on your sheet.</p>
      <div class="actions"><button class="btn primary" id="again">Try another quiz</button><button class="btn ghost" id="home">Home</button></div>
    </section>
    <section class="part">
      <h2>Partie A</h2>
      <ul class="fixes">${R.a.map(a => { const w = WORDS.find(y => y.fr === a.fr); return `<li class="${a.ok ? 'ok' : 'no'}"><p><span class="mk">${a.ok ? '✓' : '✗'}</span> <b class="fr">${esc(w.fr)}</b> → ${a.resp.trim() ? esc(a.resp.trim()) : '<i>blank</i>'}</p>${a.ok ? (a.typo ? `<p class="small-note">Right! Spelling: <b>${esc(w.en)}</b></p>` : '') : `<p class="ans">Answer: <b>${esc(enOf(w))}</b></p>`}${srcLink(refWord(w))}</li>`; }).join('')}</ul>
    </section>
    <section class="part">
      <h2>Partie B</h2>
      <ul class="fixes">${R.b.map(b => { const s = SENTENCES[b.si]; return `<li class="${b.ok ? 'ok' : 'no'}"><p><span class="mk">${b.ok ? '✓' : '✗'}</span> ${sentHTML(s.s, s.a)}</p>${b.ok ? '' : `<p class="ans">You chose: <b>${b.resp ? esc(b.resp) : '<i>blank</i>'}</b></p>${s.why ? `<p class="small-note">${esc(s.why)}</p>` : ''}`}<p class="en">${esc(s.en)}</p>${srcLink(refSentence(s))}</li>`; }).join('')}</ul>
    </section>
    <div class="actions"><button class="btn primary" id="again2">Try another quiz</button><button class="btn ghost" id="home2">Home</button></div>`;
  ['again', 'again2'].forEach(id => $('#' + id).onclick = () => { data.quiz = null; go('quiz'); });
  ['home', 'home2', 'back'].forEach(id => $('#' + id).onclick = () => go('home'));
  wireSources(app);
}

/* ---------- start ---------- */
function start(hot) {
  if (hot && typeof hot === 'object' && hot.miss) Object.assign(data, hot);
  const h = location.hash.slice(1);
  if (SCREENS[h]) data.screen = h;
  if (!SCREENS[data.screen]) data.screen = 'home';
  if (location.hash !== '#' + data.screen) history.replaceState(null, '', '#' + data.screen);
  persist(); render();
}
try { if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {}); } catch { start({}); }
