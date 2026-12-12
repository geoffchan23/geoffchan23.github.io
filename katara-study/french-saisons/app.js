// Mochi's Four Seasons: French words game + practice quiz in the same format as Katara's sheets.
import { mochi, star } from './art.js';
import { WORDS, SENTENCES, checkWrite } from './content.js';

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
let leaveGuard = null; // set while a quiz is in progress
function go(fn, ...a) { leaveGuard = null; window.scrollTo(0, 0); fn(...a); }

function home() {
  const last = data.quizzes[data.quizzes.length - 1];
  const weak = WORDS.filter(w => (data.miss[w.fr] || 0) >= 2);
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
      <button class="mode m-game" data-go="game"><span class="mode-ic">${tree('printemps', 5)}</span><span><b>Season tree game</b><small>12 quick questions. Every right answer grows the tree.</small></span></button>
      <button class="mode m-quiz" data-go="quiz"><span class="mode-ic num">28</span><span><b>Practice quiz</b><small>Like the real sheets: write the English words, then choose the right word for each sentence.</small></span></button>
      <button class="mode m-words" data-go="words"><span class="mode-ic">${seasonIcon('automne')}</span><span><b>Word list</b><small>All 14 words. Cover the English and test yourself.</small></span></button>
    </div>
    ${last ? `<p class="note">Last practice quiz: <b>${last.score}/${last.total}</b> · ${new Date(last.at).toLocaleDateString()}${data.quizzes.length > 1 ? ` · best <b>${Math.max(...data.quizzes.map(q => q.score))}/${last.total}</b>` : ''}</p>` : ''}
    ${weak.length ? `<p class="note">Mochi will ask more about: ${weak.map(w => `<b class="fr">${esc(w.fr)}</b>`).join(', ')}</p>` : ''}`;
  $$('[data-go]').forEach(b => b.onclick = () => go({ game, quiz, words }[b.dataset.go]));
}

/* ---------- word list ---------- */
function words() {
  let hide = false;
  const draw = () => {
    app.innerHTML = `
      <div class="bar"><button class="btn small ghost" id="back">← Home</button><b>Word list</b><span></span></div>
      <section class="part">
        <div class="row-between"><h2>Les mots</h2><button class="btn small ${hide ? 'primary' : ''}" id="cover">${hide ? 'Show English' : 'Cover English'}</button></div>
        <p class="how">${hide ? 'Say the English out loud, then tap a word to check.' : 'Tap “Cover English” to test yourself.'}</p>
        <ul class="wl">${WORDS.map((w, i) => `<li><button class="wl-row" data-i="${i}"><span class="fr">${esc(w.fr)}</span><span class="en-w ${hide ? 'hid' : ''}">${esc(w.en === '90' ? '90 (ninety)' : w.en)}${w.fr === "l'automne" ? ' / fall' : ''}</span></button></li>`).join('')}</ul>
      </section>
      <section class="part tips">
        <h2>Mochi's tips</h2>
        <p>${seasonIcon('hiver', 'sicon in')} The seasons go <b class="fr">l'hiver → le printemps → l'été → l'automne</b>.</p>
        <p>We say <b class="fr">au printemps</b>, but <b class="fr">en été, en automne, en hiver</b>.</p>
        <p><b class="fr">mauvais</b> goes with masculine words (le film, le repas). <b class="fr">mauvaise</b> goes with feminine words (une idée, la pizza). Same for <b class="fr">bon / bonne</b>.</p>
        <p><b class="fr">quatre-vingts</b> = 80 (4 × 20). <b class="fr">quatre-vingt-dix</b> = 90 (4 × 20 + 10). <b class="fr">soixante-dix</b> = 70.</p>
      </section>`;
    $('#back').onclick = () => go(home);
    $('#cover').onclick = () => { hide = !hide; draw(); };
    $$('.wl-row').forEach(b => b.onclick = () => { const e = $('.en-w', b); if (hide) e.classList.toggle('hid'); });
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
function buildRound() {
  const writes = pickWeighted(WORDS, 5, w => w.fr).map(w => ({ t: 'write', w, fr: w.fr }));
  const usedFr = new Set(writes.map(q => q.fr));
  const sentPool = SENTENCES.filter(s => !usedFr.has(frOfAnswer(s.a)));
  const sents = pickWeighted(sentPool.length >= 5 ? sentPool : SENTENCES, 5, s => frOfAnswer(s.a)).map(s => ({ t: 'sent', s, fr: frOfAnswer(s.a), opts: shuffle([s.a, ...s.w]) }));
  sents.forEach(q => usedFr.add(q.fr));
  const revPool = WORDS.filter(w => !w.fr.startsWith('mauvais') && !usedFr.has(w.fr));
  const revs = pickWeighted(revPool.length >= 2 ? revPool : WORDS.filter(w => !w.fr.startsWith('mauvais')), 2, w => w.fr).map(w => {
    const others = shuffle(WORDS.filter(x => x.en !== w.en && !x.fr.startsWith('mauvais'))).slice(0, 2);
    return { t: 'rev', w, fr: w.fr, opts: shuffle([w, ...others].map(x => x.fr)) };
  });
  return shuffle([...writes, ...sents, ...revs]);
}
// keep the blank and the punctuation right after it on one line
const sentHTML = (s, fill) => esc(s).replace(/___(\S*)/, (_, tail) => `<span class="nw">${fill ? `<span class="gap filled">${esc(fill)}</span>` : '<span class="gap">&nbsp;?&nbsp;</span>'}${tail}</span>`);

function game() {
  const qs = buildRound(), again = [];
  let i = 0, right = 0, streak = 0, bestStreak = 0, retry = false;
  const seasonAt = (k) => SEASONS[Math.min(3, Math.floor(k / (ROUND / 4)))];
  const step = () => {
    const q = qs[i];
    if (!q) return finish();
    const isRetry = i >= ROUND;
    const season = seasonAt(Math.min(i, ROUND - 1));
    app.innerHTML = `
      <div class="bar"><button class="btn small ghost" id="back">← Home</button>
        <div class="pips" aria-label="Question ${Math.min(i + 1, ROUND)} of ${ROUND}">${Array.from({ length: ROUND }, (_, k) => `<i class="${k < i ? 'done' : k === i ? 'cur' : ''}"></i>`).join('')}</div>
        <span class="count">${isRetry ? 'Again!' : `${i + 1}/${ROUND}`}</span></div>
      <section class="stage s-${season === 'été' ? 'ete' : season}">
        <div class="tree-wrap">${tree(season, right)}<span class="season-tag">${seasonIcon(season, 'sicon tiny')} ${season}</span></div>
        <div class="streak">${streak >= 2 ? `${star(true, 'st')} ${streak} in a row!` : ''}</div>
      </section>
      <section class="part qcard" id="q">${isRetry ? '<p class="part-tag again">Let\'s try this one again</p>' : ''}${qHTML(q)}</section>
      <div id="fb"></div>`;
    $('#back').onclick = () => { if (confirm('Leave the game? This round won\'t be saved.')) go(home); };
    wire(q, (ok, typo) => {
      if (!isRetry) { if (ok) { right++; streak++; bestStreak = Math.max(bestStreak, streak); } else { streak = 0; again.push(q); } noteMiss(q.fr, !ok); }
      else if (ok) noteMiss(q.fr, false);
      // grow the tree right away
      if (ok && !isRetry) $('.tree-wrap').innerHTML = tree(season, right) + `<span class="season-tag">${seasonIcon(season, 'sicon tiny')} ${season}</span>`;
      $('.streak').innerHTML = streak >= 2 ? `${star(true, 'st')} ${streak} in a row!` : '';
      showFeedback(q, ok, typo, () => {
        i++;
        if (i === ROUND && again.length && !retry) { retry = true; qs.push(...again.map(x => ({ ...x, opts: x.opts ? shuffle(x.opts) : x.opts }))); }
        step();
      });
    });
  };
  const finish = () => {
    data.games++; data.best = Math.max(data.best || 0, right); save(data);
    const stars = right >= 11 ? 3 : right >= 8 ? 2 : right >= 4 ? 1 : 0;
    app.innerHTML = `
      <section class="part center">
        <div class="tree-big">${tree('automne', right)}</div>
        <h2>${['Keep practising!', 'Good start!', 'Great job!', 'Magnifique!'][stars]}</h2>
        <div class="stars">${[0, 1, 2].map(k => star(k < stars, 'bigstar')).join('')}</div>
        <p class="score">${right}<span>/${ROUND}</span></p>
        <p class="note">Right the first time${bestStreak >= 3 ? ` · best streak ${bestStreak}` : ''}</p>
        <div class="actions"><button class="btn primary" id="again">Play again</button><button class="btn ghost" id="home">Home</button></div>
      </section>`;
    $('#again').onclick = () => go(game);
    $('#home').onclick = () => go(home);
  };
  step();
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
    <p class="fr-word en-q">“${esc(q.w.en === '90' ? '90 (ninety)' : q.w.en)}”</p>
    <div class="opts3">${q.opts.map(o => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`;
}
function wire(q, done) {
  if (q.t === 'write') {
    const inp = $('#ans'); inp.value = '';
    $('form.write').onsubmit = (e) => {
      e.preventDefault();
      if (!inp.value.trim()) { inp.focus(); inp.classList.add('shake'); setTimeout(() => inp.classList.remove('shake'), 400); return; }
      const r = checkWrite(q.w, inp.value);
      inp.readOnly = true; $('#check').disabled = true; inp.blur();
      inp.classList.add(r.ok ? 'good' : 'bad');
      done(r.ok, r.ok && !r.exact);
    };
    // don't pop the keyboard over the question on small phones until she taps
    return;
  }
  $$('.opt').forEach(b => b.onclick = () => {
    const pick = b.dataset.o, correct = q.t === 'sent' ? q.s.a : q.w.fr, ok = pick === correct;
    $$('.opt').forEach(x => { x.disabled = true; if (x.dataset.o === correct) x.classList.add('good'); });
    if (!ok) b.classList.add('bad');
    if (q.t === 'sent') $('.fr-sent').innerHTML = sentHTML(q.s.s, correct);
    done(ok, false);
  });
}
function showFeedback(q, ok, typo, next) {
  let body = '';
  if (q.t === 'write') body = `<p><b class="fr">${esc(q.w.fr)}</b> = <b>${esc(q.w.en === '90' ? '90 (ninety)' : q.w.en)}</b>${q.w.ok.length && q.w.en !== '90' ? ` <span class="also">(also OK: ${esc(q.w.ok.filter(x => !/^(a|the) /.test(x))[0] || '')})</span>` : ''}</p>${typo ? '<p class="tip">Close! Check the spelling.</p>' : ''}`;
  else if (q.t === 'sent') body = `<p class="en">${esc(q.s.en)}</p>${q.s.why && !ok ? `<p class="tip">${esc(q.s.why)}</p>` : ''}`;
  else body = `<p><b class="fr">${esc(q.w.fr)}</b> = ${esc(q.w.en === '90' ? '90 (ninety)' : q.w.en)}</p>`;
  body = body.replace(' <span class="also">(also OK: )</span>', '');
  $('#fb').innerHTML = `<section class="fb-card ${ok ? 'ok' : 'no'}" role="status">
    <div class="fb-m">${mochi({ mood: ok ? 'happy' : 'sad', hat: false })}</div>
    <div class="fb-body"><h3>${ok ? ['Bravo!', 'Super!', 'Oui!', 'Excellent!'][Math.floor(Math.random() * 4)] : 'Not quite'}</h3>${body}</div>
    <button class="btn primary" id="next">Next →</button></section>`;
  const n = $('#next'); n.onclick = next;
  requestAnimationFrame(() => $('#fb').scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  setTimeout(() => n.focus({ preventScroll: true }), 50);
}

/* ---------- practice quiz (same format as the sheets) ---------- */
function quiz() {
  const partA = shuffle(WORDS).map(w => ({ w, resp: '' }));
  const partB = shuffle(SENTENCES.filter(s => s.sheet)).map(s => ({ s, opts: shuffle([s.a, ...s.w]), resp: '' }));
  leaveGuard = true;
  app.innerHTML = `
    <div class="bar"><button class="btn small ghost" id="back">← Home</button><b>Practice quiz</b><span class="count" id="left"></span></div>
    <section class="part">
      <p class="part-tag">Partie A · 14 points</p>
      <h2>Associe les définitions avec les mots</h2>
      <p class="how">Write the English meaning of each French word.</p>
      <ol class="alist">${partA.map((a, k) => `<li><span class="n">${k + 1}</span><label for="a${k}" class="fr">${esc(a.w.fr)}</label><input class="inp" id="a${k}" data-k="${k}" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" enterkeyhint="next" placeholder="English…"></li>`).join('')}</ol>
    </section>
    <section class="part">
      <p class="part-tag">Partie B · 14 points</p>
      <h2>Choisis le bon mot</h2>
      <p class="how">Tap the word that fits in each sentence.</p>
      <ol class="blist">${partB.map((b, k) => `<li id="b${k}"><span class="n">${k + 1}</span><div><p class="sent">${sentHTML(b.s.s)}</p><div class="opts3 small">${b.opts.map(o => `<button class="opt" data-k="${k}" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div></div></li>`).join('')}</ol>
    </section>
    <div id="hand"><button class="btn primary wide" id="submit">Hand it in</button></div>`;
  const left = () => { const n = partA.filter(a => !a.resp.trim()).length + partB.filter(b => !b.resp).length; $('#left').textContent = n ? `${28 - n}/28 done` : 'All done!'; return n; };
  $$('.alist .inp').forEach(inp => {
    inp.value = '';
    inp.oninput = () => { partA[+inp.dataset.k].resp = inp.value; left(); };
    inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); const nx = $(`#a${+inp.dataset.k + 1}`); if (nx) nx.focus(); else { inp.blur(); $('#b0').scrollIntoView({ block: 'center', behavior: 'smooth' }); } } };
  });
  $$('.blist .opt').forEach(b => b.onclick = () => {
    const k = +b.dataset.k; partB[k].resp = b.dataset.o;
    $$(`.blist .opt[data-k="${k}"]`).forEach(x => x.classList.toggle('on', x === b));
    $(`#b${k} .sent`).innerHTML = sentHTML(partB[k].s.s, b.dataset.o);
    left();
  });
  left();
  $('#back').onclick = () => { if (confirm('Leave the quiz? Your answers will be lost.')) go(home); };
  const submit = () => {
    const n = left();
    if (n) {
      $('#hand').innerHTML = `<div class="quit-confirm"><span>You left <b>${n}</b> blank. Hand it in anyway?</span><button class="btn small" id="keep">Keep going</button><button class="btn small primary" id="yes">Hand it in</button></div>`;
      $('#keep').onclick = () => { $('#hand').innerHTML = '<button class="btn primary wide" id="submit">Hand it in</button>'; $('#submit').onclick = submit; const first = partA.findIndex(a => !a.resp.trim()); if (first >= 0) $(`#a${first}`).focus(); else $(`#b${partB.findIndex(b => !b.resp)}`).scrollIntoView({ block: 'center', behavior: 'smooth' }); };
      $('#yes').onclick = () => mark(partA, partB);
      $('#hand').scrollIntoView({ block: 'nearest' });
      return;
    }
    mark(partA, partB);
  };
  $('#submit').onclick = submit;
}
function mark(partA, partB) {
  partA.forEach(a => { const r = checkWrite(a.w, a.resp); a.ok = r.ok; a.typo = r.ok && !r.exact; });
  partB.forEach(b => { b.ok = b.resp === b.s.a; });
  const sa = partA.filter(a => a.ok).length, sb = partB.filter(b => b.ok).length, score = sa + sb, total = 28;
  partA.forEach(a => noteMiss(a.w.fr, !a.ok)); partB.forEach(b => noteMiss(frOfAnswer(b.s.a), !b.ok));
  data.quizzes.push({ at: Date.now(), score, total, a: sa, b: sb }); data.quizzes = data.quizzes.slice(-20); save(data);
  const pct = Math.round(score / total * 100);
  const msg = pct >= 93 ? 'Magnifique! You\'re ready!' : pct >= 80 ? 'Très bien! Almost there.' : pct >= 60 ? 'Good work. Look at the ones to fix.' : 'Keep practising. You can do it!';
  go(() => {
    app.innerHTML = `
      <section class="part center">
        <div class="result-top"><div class="big-m bob">${mochi({ mood: pct >= 60 ? 'happy' : 'normal', hat: false })}</div>
          <div><p class="score">${score}<span>/${total}</span></p><p class="pct">${pct}%</p><p class="msg">${msg}</p></div></div>
        <div class="parts"><div class="pt"><span>Partie A · words</span><em>${sa}/14</em></div><div class="pt"><span>Partie B · sentences</span><em>${sb}/14</em></div></div>
        <div class="actions"><button class="btn primary" id="again">Try another quiz</button><button class="btn ghost" id="home">Home</button></div>
      </section>
      <section class="part">
        <h2>Partie A</h2>
        <ul class="fixes">${partA.map(a => `<li class="${a.ok ? 'ok' : 'no'}"><p><span class="mk">${a.ok ? '✓' : '✗'}</span> <b class="fr">${esc(a.w.fr)}</b> → ${a.resp.trim() ? esc(a.resp.trim()) : '<i>blank</i>'}</p>${a.ok ? (a.typo ? `<p class="small-note">Right! Spelling: <b>${esc(a.w.en)}</b></p>` : '') : `<p class="ans">Answer: <b>${esc(a.w.en === '90' ? '90 (ninety)' : a.w.en)}</b></p>`}</li>`).join('')}</ul>
      </section>
      <section class="part">
        <h2>Partie B</h2>
        <ul class="fixes">${partB.map(b => `<li class="${b.ok ? 'ok' : 'no'}"><p><span class="mk">${b.ok ? '✓' : '✗'}</span> ${sentHTML(b.s.s, b.s.a)}</p>${b.ok ? '' : `<p class="ans">You chose: <b>${b.resp ? esc(b.resp) : '<i>blank</i>'}</b></p>${b.s.why ? `<p class="small-note">${esc(b.s.why)}</p>` : ''}`}<p class="en">${esc(b.s.en)}</p></li>`).join('')}</ul>
      </section>
      <div class="actions"><button class="btn primary" id="again2">Try another quiz</button><button class="btn ghost" id="home2">Home</button></div>`;
    ['again', 'again2'].forEach(id => $('#' + id).onclick = () => go(quiz));
    ['home', 'home2'].forEach(id => $('#' + id).onclick = () => go(home));
  });
}

home();
