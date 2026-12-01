// Katara's French Test (claude.ai page). Same format as her real test.
import { mochi, coin, star } from './art.js';
import { picture } from './pictures.js';
import { BANK, DRAW, TWO, MC } from './content.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const app = $('#app');

/* ------------------------------------------------------------------ */
/* Capabilities: Claude (marking), db + assets (saving), user          */
/* ------------------------------------------------------------------ */
const caps = { sample: null, db: null, assets: null, images: false, ready: false };
const use = (n) => (window.claude && window.claude.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null));
const capsReady = (async () => {
  const [sample, db, assets] = await Promise.all([use('sample'), use('db'), use('assets'), use('user')]);
  caps.sample = sample; caps.db = db; caps.assets = assets;
  if (sample) { const lim = await sample.limits().catch(() => null); caps.images = !!(lim && lim.images); }
  caps.ready = true;
  const n = $('#mark-note'); if (n) n.innerHTML = markNote();
})();
let markingOff = ''; // set when the viewer declines or Claude is unavailable for this view
const canMark = () => caps.sample && caps.images && !markingOff;
const markNote = () => canMark() ? 'Mochi will mark your drawings with Claude.'
  : caps.ready ? 'Drawings will be checked with a checklist (Claude marking isn\'t available here).' : 'Getting Claude ready to mark drawings…';

/* ------------------------------------------------------------------ */
/* Drawing pad                                                         */
/* ------------------------------------------------------------------ */
const COLORS = ['#3a2723', '#e5484d', '#ff9248', '#ffd24d', '#5fb760', '#4a86e8', '#8f4fc4', '#ff8fb1', '#a87a55', '#9aa0a8'];
function drawPad(host, saved) {
  host.innerHTML = `
    <div class="pad-tools">
      <div class="swatches">${COLORS.map((c, i) => `<button class="sw ${i === 0 ? 'on' : ''}" data-c="${c}" style="--sw:${c}" aria-label="Colour ${i + 1}"></button>`).join('')}</div>
      <div class="pad-btns">
        <button class="tool size on" data-s="6" aria-label="Thin pen"><i style="width:6px;height:6px"></i></button>
        <button class="tool size" data-s="16" aria-label="Thick pen"><i style="width:14px;height:14px"></i></button>
        <button class="tool eraser" aria-label="Eraser">Eraser</button>
        <button class="tool undo" aria-label="Undo">Undo</button>
        <button class="tool clear" aria-label="Clear">Clear</button>
      </div>
    </div>
    <div class="pad-wrap"><canvas width="1000" height="700" aria-label="Drawing area"></canvas><div class="pad-hint">Draw here with your finger</div></div>`;
  const cv = $('canvas', host), ctx = cv.getContext('2d');
  const strokes = saved ? saved.strokes : []; let color = COLORS[0], size = 6, erasing = false, cur = null;
  const hint = $('.pad-hint', host);
  const paint = () => {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const s of strokes) {
      ctx.strokeStyle = s.c; ctx.lineWidth = s.w; ctx.beginPath();
      s.p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      if (s.p.length === 1) ctx.lineTo(s.p[0][0] + .1, s.p[0][1]);
      ctx.stroke();
    }
    hint.hidden = strokes.length > 0;
  };
  const pt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = { c: erasing ? '#ffffff' : color, w: erasing ? 40 : size * 1.6, p: [pt(e)] }; strokes.push(cur); paint(); });
  cv.addEventListener('pointermove', (e) => { if (!cur) return; cur.p.push(pt(e)); paint(); });
  const end = () => { if (cur) { cur = null; pad.changed++; } };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  $$('.sw', host).forEach(b => b.onclick = () => { color = b.dataset.c; erasing = false; $$('.sw,.eraser', host).forEach(x => x.classList.remove('on')); b.classList.add('on'); });
  $$('.size', host).forEach(b => b.onclick = () => { size = +b.dataset.s; $$('.size', host).forEach(x => x.classList.toggle('on', x === b)); });
  $('.eraser', host).onclick = (e) => { erasing = !erasing; e.currentTarget.classList.toggle('on', erasing); };
  $('.undo', host).onclick = () => { strokes.pop(); pad.changed++; paint(); };
  $('.clear', host).onclick = () => { strokes.length = 0; pad.changed++; paint(); };
  const pad = {
    strokes, changed: saved ? saved.changed : 0,
    blank: () => !strokes.some(s => s.c !== '#ffffff'),
    blob: () => new Promise(res => { paint(); cv.toBlob(res, 'image/png'); }),
  };
  paint();
  return pad;
}

/* ------------------------------------------------------------------ */
/* Marking a drawing with Claude                                       */
/* ------------------------------------------------------------------ */
async function markDrawing(d, blob) {
  if (!canMark()) return { status: 'self' };
  const rubric = d.rubric.map(([what, pts], i) => `${i + 1}. ${what} (${pts} point${pts > 1 ? 's' : ''})`).join('\n');
  const prompt = `You are marking a drawing by Katara, a 10-year-old in a Grade 5 French class, for a practice test.
The instruction was: "Draw a picture of this sentence."
French sentence: « ${d.s} »
What it means in English: ${d.en}

Mark ONLY whether the drawing shows the meaning of the sentence. Never mark artistic skill: stick figures, simple shapes, scribbled colouring and written labels all count. Be fair and fairly generous, like a kind teacher: if something is recognisable or labelled, it counts. Award part marks when an element is partly there.
The drawing is the attached image (white background). If it is blank or has nothing to do with the sentence, every element gets 0.

Rubric (5 points total):
${rubric}

Reply with only JSON in this shape:
{"items":[{"n":1,"points":2,"seen":"what you see for this element, a few words"}, ...one per rubric line, in order],
 "feedback":"1-2 short, warm sentences to Katara in simple English: say what she got and, if something is missing, exactly what to add. No French grammar lectures."}`;
  try {
    const r = await caps.sample.json(prompt, { images: [blob], modelTier: 'default' });
    const items = d.rubric.map(([what, max], i) => {
      const it = (r && Array.isArray(r.items) && (r.items.find(x => Number(x && x.n) === i + 1) || r.items[i])) || {};
      const p = Math.max(0, Math.min(max, Math.round(Number(it.points) * 2) / 2 || 0));
      return { what, max, points: p, seen: String(it.seen || '').slice(0, 140) };
    });
    return { status: 'ok', items, score: items.reduce((a, x) => a + x.points, 0), feedback: String((r && r.feedback) || '').slice(0, 400) };
  } catch (e) {
    const code = e && e.code;
    if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed', 'images_unavailable'].includes(code)) {
      markingOff = code; return { status: 'self' };
    }
    if (code === 'rate_limited') return { status: 'error', msg: 'Claude is busy right now. Try marking again in a minute.' };
    if (code === 'session_expired') return { status: 'error', msg: 'Sign in to Claude again, then try marking again.' };
    return { status: 'error', msg: 'Mochi couldn\'t mark this one. Try again.' };
  }
}
const selfItems = (d) => d.rubric.map(([what, max]) => ({ what, max, points: 0, seen: '' }));

/* ------------------------------------------------------------------ */
/* Saving attempts (db + assets) for the grown-up corner               */
/* ------------------------------------------------------------------ */
async function saveAttempt(rec, drawings) {
  await capsReady;
  if (!caps.db) return null;
  try {
    const out = [];
    for (const d of drawings) {
      let assetId = null;
      if (caps.assets && d.blob) { try { assetId = (await caps.assets.upload(d.blob)).id; } catch { /* keep the marks without the picture */ } }
      out.push({ s: d.d.s, en: d.d.en, assetId, status: d.mark.status, items: d.mark.items || selfItems(d.d), score: d.mark.score || 0, feedback: d.mark.feedback || '' });
    }
    const ref = caps.db.collection('attempts').doc();
    await ref.set({ ...rec, drawings: out, date: Date.now() });
    return ref;
  } catch { return null; }
}

/* ------------------------------------------------------------------ */
/* Screens                                                             */
/* ------------------------------------------------------------------ */
function home() {
  if (location.hash) { history.replaceState(null, '', location.pathname + location.search); }
  app.innerHTML = `
    <header class="hero">
      <div class="hero-m">${mochi({ mood: 'happy', glasses: true, hat: false })}</div>
      <div><p class="eyebrow">Katara's</p><h1>French Practice Test</h1>
      <p class="lede">Same format as the real test. Take your time. There is no timer.</p></div>
    </header>
    <ol class="format">
      <li><b>A</b><span>Word bank with pictures</span><small>5 marks</small></li>
      <li><b>B</b><span>Draw a picture of the sentence</span><small>15 marks · half the test</small></li>
      <li><b>C</b><span>Choose the right word (2 choices)</span><small>5 marks</small></li>
      <li><b>D</b><span>Multiple choice</span><small>5 marks</small></li>
    </ol>
    <div class="actions">
      <button class="btn primary" id="go-test">Start the practice test</button>
      <button class="btn" id="go-draw">Just practise drawing</button>
    </div>
    <p class="note" id="mark-note">${markNote()}</p>
    <p class="grownup"><a href="#review">Grown-up corner: see saved drawings and marks</a></p>`;
  $('#go-test').onclick = () => startTest();
  $('#go-draw').onclick = () => drawPractice();
}

function header(title, step, total) {
  return `<div class="bar"><button class="btn small ghost" id="quit">Quit</button><b>${esc(title)}</b><span class="steps">${Array.from({ length: total }, (_, i) => `<i class="${i < step ? 'done' : i === step ? 'cur' : ''}"></i>`).join('')}</span></div>`;
}

/* ---------------- the practice test ---------------- */
function startTest() {
  const bank = shuffle(BANK).slice(0, 5);
  const extra = shuffle(BANK.filter(b => !bank.includes(b))).slice(0, 2);
  const draws = shuffle(DRAW).slice(0, 3);
  const two = shuffle(TWO).slice(0, 5);
  const usedFr = new Set([...bank.map(b => b.w)]);
  const mcPick = shuffle(MC.filter(([fr]) => !usedFr.has(fr))).slice(0, 5);
  const T = {
    A: { items: bank, cards: shuffle([...bank, ...extra]), resp: {} },
    B: draws.map(d => ({ d, pad: null, saved: null, blob: null, mark: null, markedAt: -1, promise: null })),
    C: two.map(t => ({ ...t, opts: shuffle([t.a, t.b]), resp: null })),
    D: mcPick.map(([fr, en]) => ({ fr, en, opts: shuffle([en, ...shuffle(MC.filter(x => x[1] !== en)).slice(0, 3).map(x => x[1])]), resp: null })),
    page: 0,
  };
  const PAGES = ['A', 'B0', 'B1', 'B2', 'C', 'D', 'review'];

  // start marking a drawing in the background as soon as she leaves its page
  const kick = (b) => {
    if (!b.pad) return;
    b.saved = { strokes: b.pad.strokes, changed: b.pad.changed };
    if (b.pad.blank()) { b.mark = { status: 'blank', items: selfItems(b.d), score: 0 }; b.blob = null; b.promise = null; return; }
    if (b.markedAt === b.pad.changed && b.promise) return;
    b.markedAt = b.pad.changed; b.mark = null;
    b.promise = (async () => { b.blob = await b.pad.blob(); await capsReady; b.mark = await markDrawing(b.d, b.blob); })();
  };

  const show = () => {
    window.scrollTo(0, 0);
    const pg = PAGES[T.page];
    if (pg === 'review') return review();
    let body = '';
    if (pg === 'A') {
      const used = new Set(Object.values(T.A.resp));
      body = `<section class="part"><p class="part-tag">Part A · Word bank</p><h2>Fill in each blank with a word from the bank</h2>
        <p class="how">Tap a sentence, then tap the word that fits. Tap a filled blank to clear it.</p>
        <div class="bank">${T.A.cards.map((c, i) => `<button class="card ${used.has(i) ? 'used' : ''}" data-c="${i}">${picture(c.pic)}<span>${esc(c.w)}</span></button>`).join('')}</div>
        <ol class="blanks">${T.A.items.map((it, i) => { const r = T.A.resp[i]; const [a, b] = it.s.split('___'); return `<li class="blank ${T.A.sel === i ? 'sel' : ''}" data-i="${i}"><span class="n">${i + 1}</span><span class="sent">${esc(a)}<span class="slot ${r != null ? 'filled' : ''}">${r != null ? esc(T.A.cards[r].w) : '__________'}</span>${esc(b)}</span></li>`; }).join('')}</ol></section>`;
    } else if (pg[0] === 'B') {
      const k = +pg[1], b = T.B[k];
      body = `<section class="part"><p class="part-tag">Part B · Drawing ${k + 1} of 3 · 5 marks</p><h2>Draw a picture of this sentence</h2>
        <p class="fr-sent">« ${esc(b.d.s)} »</p><p class="how">Draw everything the sentence says. You can add labels.</p><div class="pad"></div></section>`;
    } else if (pg === 'C') {
      body = `<section class="part"><p class="part-tag">Part C · Choose the right word</p><h2>Tap the word that fits</h2>
        <ol class="twos">${T.C.map((t, i) => { const [pre, post] = t.s.split(/\([^)]*\)/); return `<li><span class="n">${i + 1}</span><div><p class="sent">${esc(pre)}<b class="gap">${t.resp ? esc(t.resp) : '?'}</b>${esc(post || '')}</p>
          <div class="pair">${t.opts.map(o => `<button class="choice ${t.resp === o ? 'on' : ''}" data-i="${i}" data-o="${esc(o)}">${esc(o)}</button>`).join('<span class="or">or</span>')}</div></div></li>`; }).join('')}</ol></section>`;
    } else if (pg === 'D') {
      body = `<section class="part"><p class="part-tag">Part D · Multiple choice</p><h2>What does it mean in English?</h2>
        <ol class="mcs">${T.D.map((q, i) => `<li><p class="mc-q"><span class="n">${i + 1}</span><b>${esc(q.fr)}</b></p><div class="opts">${q.opts.map((o, k) => `<button class="opt ${q.resp === k ? 'on' : ''}" data-i="${i}" data-k="${k}"><span>${'abcd'[k]}</span>${esc(o)}</button>`).join('')}</div></li>`).join('')}</ol></section>`;
    }
    app.innerHTML = header('Practice Test', T.page, PAGES.length) + body + `<div class="nav"><button class="btn ghost" id="back" ${T.page === 0 ? 'disabled' : ''}>Back</button><button class="btn primary" id="next">${PAGES[T.page + 1] === 'review' ? 'Check my answers' : 'Next'}</button></div>`;
    $('#quit').onclick = () => confirmQuit();
    if (pg === 'A') wireA(); if (pg === 'C') wireC(); if (pg === 'D') wireD();
    if (pg[0] === 'B') { const b = T.B[+pg[1]]; b.pad = drawPad($('.pad'), b.saved); }
    $('#back').onclick = () => { leave(); T.page--; show(); };
    $('#next').onclick = () => { leave(); T.page++; show(); };
  };
  const leave = () => { const pg = PAGES[T.page]; if (pg[0] === 'B') kick(T.B[+pg[1]]); };
  const wireA = () => {
    $$('.blank').forEach(li => li.onclick = (e) => {
      const i = +li.dataset.i;
      if (e.target.closest('.slot.filled')) { delete T.A.resp[i]; T.A.sel = i; return show(); }
      T.A.sel = T.A.sel === i ? null : i; show();
    });
    $$('.card').forEach(c => c.onclick = () => {
      const ci = +c.dataset.c; let target = T.A.sel != null ? T.A.sel : T.A.items.findIndex((_, i) => T.A.resp[i] == null);
      if (target < 0) return;
      for (const k of Object.keys(T.A.resp)) if (T.A.resp[k] === ci) delete T.A.resp[k];
      T.A.resp[target] = ci; const nx = T.A.items.findIndex((_, i) => T.A.resp[i] == null); T.A.sel = nx >= 0 ? nx : null; show();
    });
  };
  const wireC = () => $$('.choice').forEach(b => b.onclick = () => { T.C[+b.dataset.i].resp = b.dataset.o; show(); });
  const wireD = () => $$('.opt').forEach(b => b.onclick = () => { T.D[+b.dataset.i].resp = +b.dataset.k; show(); });
  const confirmQuit = () => {
    const bar = $('.bar'); if ($('.quit-confirm')) return;
    bar.insertAdjacentHTML('afterend', `<div class="quit-confirm"><span>Quit this test? Your answers won't be saved.</span><button class="btn small" id="q-no">Keep going</button><button class="btn small danger" id="q-yes">Quit</button></div>`);
    $('#q-no').onclick = () => $('.quit-confirm').remove(); $('#q-yes').onclick = () => home();
  };

  function review() {
    const missA = T.A.items.filter((_, i) => T.A.resp[i] == null).length;
    const blankB = T.B.filter(b => !b.saved || b.mark?.status === 'blank').length;
    const missC = T.C.filter(t => !t.resp).length, missD = T.D.filter(q => q.resp == null).length;
    const missing = missA + blankB + missC + missD;
    app.innerHTML = header('Practice Test', T.page, PAGES.length) + `<section class="part center">
      <div class="big-m">${mochi({ mood: missing ? 'wow' : 'happy', glasses: true, hat: false })}</div>
      <h2>Ready to hand it in?</h2>
      ${missing ? `<p class="warn">You left ${missing} thing${missing > 1 ? 's' : ''} empty${blankB ? ` (including ${blankB} drawing${blankB > 1 ? 's' : ''})` : ''}. On a real test, always try!</p>` : '<p>Everything is answered. Nice work!</p>'}
      <div class="nav"><button class="btn ghost" id="back">Go back</button><button class="btn primary" id="submit">Hand it in</button></div></section>`;
    $('#quit').onclick = () => home();
    $('#back').onclick = () => { T.page--; show(); };
    $('#submit').onclick = () => results(T);
  }
  show();
}

async function results(T) {
  window.scrollTo(0, 0);
  app.innerHTML = `<section class="part center marking"><div class="big-m bob">${mochi({ mood: 'happy', glasses: true, hat: false })}</div>
    <h2>Mochi is marking your test…</h2><p id="mk">Checking your drawings. This can take up to a minute.</p>
    <p class="small-note">If a box pops up asking to allow Claude, tap Allow.</p></section>`;
  const B = T.B;
  for (const b of B) if (!b.saved) b.mark = { status: 'blank', items: selfItems(b.d), score: 0 };
  let done = 0;
  await Promise.all(B.map(b => (b.promise || Promise.resolve()).then(() => { done++; const m = $('#mk'); if (m) m.textContent = `Checked ${done} of ${B.length} drawings…`; })));
  for (const b of B) if (!b.mark) b.mark = { status: 'self', items: selfItems(b.d), score: 0 };
  for (const b of B) if (b.mark.status === 'self' || b.mark.status === 'error') b.mark.items = b.mark.items || selfItems(b.d);

  const a = T.A.items.filter((it, i) => T.A.resp[i] != null && T.A.cards[T.A.resp[i]].w === it.w).length;
  const c = T.C.filter(t => t.resp === t.a).length;
  const d = T.D.filter(q => q.resp != null && q.opts[q.resp] === q.en).length;
  let saved = null;

  const render = () => {
    const bScore = B.reduce((s, b) => s + (b.mark.score || 0), 0);
    const total = a + bScore + c + d, pct = Math.round(100 * total / 30);
    app.innerHTML = `
      <section class="result-top"><div class="big-m">${mochi({ mood: pct >= 85 ? 'star' : pct >= 60 ? 'happy' : 'normal', glasses: true, hat: false })}</div>
        <div><p class="score">${fmt(total)}<span>/30</span></p><p class="pct">${pct}%</p>
        <p class="msg">${pct >= 90 ? 'Magnifique! You are ready!' : pct >= 75 ? 'Très bien! Almost there.' : pct >= 50 ? 'Bon travail! Let\'s look at what to fix.' : 'Good try! Let\'s learn from this one.'}</p></div></section>
      <div class="parts">
        <div class="pt"><b>A</b><span>Word bank</span><em>${a}/5</em></div>
        <div class="pt"><b>B</b><span>Drawings</span><em>${fmt(bScore)}/15</em></div>
        <div class="pt"><b>C</b><span>Two choices</span><em>${c}/5</em></div>
        <div class="pt"><b>D</b><span>Multiple choice</span><em>${d}/5</em></div>
      </div>
      <h3>Your drawings</h3>
      <div class="draw-results">${B.map((b, k) => drawingResult(b, k)).join('')}</div>
      <h3>Part A · Word bank</h3><ol class="fixes">${T.A.items.map((it, i) => { const r = T.A.resp[i]; const ok = r != null && T.A.cards[r].w === it.w; return `<li class="${ok ? 'ok' : 'no'}"><p>${esc(it.s.replace('___', ok ? it.w : `[${r != null ? T.A.cards[r].w : 'empty'}]`))}</p>${ok ? '' : `<p class="ans">Answer: <b>${esc(it.w)}</b></p>`}<p class="en">${esc(it.en)}</p></li>`; }).join('')}</ol>
      <h3>Part C · Two choices</h3><ol class="fixes">${T.C.map(t => { const ok = t.resp === t.a; return `<li class="${ok ? 'ok' : 'no'}"><p>${esc(t.s.replace(/\([^)]*\)/, ok ? t.a : `[${t.resp || 'empty'}]`))}</p>${ok ? '' : `<p class="ans">Answer: <b>${esc(t.a)}</b>. ${esc(t.why)}</p>`}</li>`; }).join('')}</ol>
      <h3>Part D · Multiple choice</h3><ol class="fixes">${T.D.map(q => { const ok = q.resp != null && q.opts[q.resp] === q.en; return `<li class="${ok ? 'ok' : 'no'}"><p><b>${esc(q.fr)}</b> = ${esc(q.en)}</p>${ok ? '' : `<p class="ans">You chose: ${esc(q.resp != null ? q.opts[q.resp] : 'nothing')}</p>`}</li>`; }).join('')}</ol>
      <div class="nav col"><button class="btn primary" id="again">Take another practice test</button><button class="btn" id="draw">Practise drawing</button><button class="btn ghost" id="home">Home</button></div>
      <p class="note" id="save-note">${caps.db ? 'Saving to the grown-up corner…' : ''}</p>`;
    wireDrawingResults(B, render, () => saved);
    $('#again').onclick = () => startTest(); $('#draw').onclick = () => drawPractice(); $('#home').onclick = () => home();
    if (saved) { const n = $('#save-note'); if (n) n.textContent = 'Saved to the grown-up corner.'; }
  };
  render();
  saved = await saveAttempt({ kind: 'test', A: a, C: c, D: d, total: a + B.reduce((s, b) => s + (b.mark.score || 0), 0) + c + d, max: 30 }, B);
  const n = $('#save-note'); if (n) n.textContent = saved ? 'Saved to the grown-up corner.' : (caps.db ? 'Couldn\'t save this attempt.' : '');
}
const fmt = (x) => (Math.round(x * 2) / 2).toString();

function drawingResult(b, k) {
  const m = b.mark, img = b.blob ? URL.createObjectURL(b.blob) : null;
  const items = m.items || selfItems(b.d);
  const head = m.status === 'ok' ? `<p class="fb">${esc(m.feedback)}</p>`
    : m.status === 'blank' ? '<p class="fb">This drawing was left empty.</p>'
    : m.status === 'error' ? `<p class="fb warn">${esc(m.msg)}</p><button class="btn small" data-retry="${k}">Try marking again</button>`
    : '<p class="fb">Ask a grown-up to tick what your drawing shows.</p>';
  return `<article class="dres">
    <div class="dres-img">${img ? `<img src="${img}" alt="Your drawing of: ${esc(b.d.s)}">` : '<div class="empty-img">No drawing</div>'}</div>
    <div class="dres-body"><p class="fr-sent small">« ${esc(b.d.s)} »</p><p class="en">${esc(b.d.en)}</p>${head}
      <ul class="rubric">${items.map((it, i) => `<li class="${it.points >= it.max ? 'full' : it.points > 0 ? 'half' : 'none'}">
        <span class="pts">${m.status === 'self' || m.status === 'error' ? `<button class="tick" data-k="${k}" data-i="${i}" aria-pressed="${it.points >= it.max}">${it.points >= it.max ? '✓' : ''}</button>` : `${fmt(it.points)}/${it.max}`}</span>
        <span>${esc(it.what)}${it.seen ? `<small>${esc(it.seen)}</small>` : ''}</span></li>`).join('')}</ul>
      <p class="dscore">${fmt(m.score || 0)} / 5</p></div></article>`;
}
function wireDrawingResults(B, rerender, getSaved) {
  $$('.tick').forEach(t => t.onclick = () => {
    const b = B[+t.dataset.k], it = b.mark.items[+t.dataset.i];
    it.points = it.points >= it.max ? 0 : it.max;
    b.mark.score = b.mark.items.reduce((s, x) => s + x.points, 0);
    rerender(); persist(B, getSaved());
  });
  $$('[data-retry]').forEach(btn => btn.onclick = async () => {
    const b = B[+btn.dataset.retry]; btn.disabled = true; btn.textContent = 'Marking…';
    b.mark = await markDrawing(b.d, b.blob);
    if (b.mark.status === 'self') b.mark.items = selfItems(b.d);
    rerender(); persist(B, getSaved());
  });
}
async function persist(B, ref) {
  if (!ref) return;
  try {
    const snap = await ref.get(); const data = snap.exists ? snap.data() : null; if (!data) return;
    const drawings = data.drawings.map((x, i) => ({ ...x, status: B[i].mark.status, items: B[i].mark.items, score: B[i].mark.score || 0, feedback: B[i].mark.feedback || x.feedback }));
    const bScore = drawings.reduce((s, x) => s + x.score, 0);
    await ref.update({ drawings, total: (data.A || 0) + bScore + (data.C || 0) + (data.D || 0) });
  } catch { /* the marks still show on screen */ }
}

/* ---------------- drawing practice: one sentence, instant mark ---------------- */
function drawPractice() {
  const order = shuffle(DRAW); let k = 0;
  const one = () => {
    window.scrollTo(0, 0);
    const d = order[k % order.length];
    app.innerHTML = `<div class="bar"><button class="btn small ghost" id="quit">Home</button><b>Drawing practice</b><span class="count">${k + 1}</span></div>
      <section class="part"><p class="part-tag">Draw a picture of this sentence · 5 marks</p><p class="fr-sent">« ${esc(d.s)} »</p>
      <p class="how">Draw everything the sentence says. Stuck? <button class="linkish" id="peek">Show me what it means</button></p><p class="en peek" hidden>${esc(d.en)}</p>
      <div class="pad"></div>
      <div class="nav"><button class="btn ghost" id="skip">Skip</button><button class="btn primary" id="check">Check my drawing</button></div>
      <div id="fb"></div></section>`;
    const pad = drawPad($('.pad'));
    $('#quit').onclick = () => home();
    $('#peek').onclick = () => { $('.peek').hidden = false; };
    $('#skip').onclick = () => { k++; one(); };
    $('#check').onclick = async () => {
      if (pad.blank()) { $('#fb').innerHTML = '<p class="warn">Draw something first!</p>'; return; }
      const btn = $('#check'); btn.disabled = true; btn.textContent = 'Mochi is looking…';
      const b = { d, blob: await pad.blob() };
      await capsReady;
      b.mark = await markDrawing(d, b.blob);
      if (b.mark.status !== 'ok') b.mark.items = selfItems(d);
      const B = [b];
      const render = () => { $('#fb').innerHTML = drawingResult(b, 0) + `<div class="nav"><button class="btn" id="redo">Try this one again</button><button class="btn primary" id="nxt">Next sentence</button></div>`;
        wireDrawingResults(B, render, () => null);
        $('#redo').onclick = () => one(); $('#nxt').onclick = () => { k++; one(); }; };
      render();
      btn.textContent = 'Checked'; $('#fb').scrollIntoView({ behavior: 'smooth', block: 'start' });
      saveAttempt({ kind: 'drawing', total: b.mark.score || 0, max: 5 }, B);
    };
  };
  one();
}

/* ---------------- grown-up corner ---------------- */
async function reviewCorner() {
  app.innerHTML = `<div class="bar"><button class="btn small ghost" id="quit">Home</button><b>Grown-up corner</b><span></span></div>
    <section class="part"><h2>Saved tests and drawings</h2><p class="how">Each drawing shows Claude's mark. If a mark looks wrong, change the points and it saves.</p><div id="list"><p class="note">Loading…</p></div></section>`;
  $('#quit').onclick = () => home();
  await capsReady;
  const list = $('#list');
  if (!caps.db) { list.innerHTML = '<p class="note">Saved attempts show here when this page is opened on claude.ai while signed in.</p>'; return; }
  const timer = setTimeout(() => { if (list.textContent.includes('Loading')) list.innerHTML = '<p class="note">Still loading. Check your connection and reopen this page.</p>'; }, 10000);
  let snap;
  try { snap = await caps.db.collection('attempts').orderBy('date', 'desc').limit(40).get(); } catch { clearTimeout(timer); list.innerHTML = '<p class="note">Couldn\'t load saved attempts.</p>'; return; }
  clearTimeout(timer);
  if (snap.empty) { list.innerHTML = '<p class="note">Nothing saved yet. Finish a practice test or check a drawing and it will appear here.</p>'; return; }
  list.innerHTML = snap.docs.map(doc => { const x = doc.data(); return `<article class="attempt" data-id="${esc(doc.id)}">
    <header><b>${x.kind === 'test' ? 'Practice test' : 'Drawing practice'}</b><span>${new Date(x.date).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span><em class="att-total">${fmt(x.total)}/${x.max}</em></header>
    ${x.kind === 'test' ? `<p class="parts-line">A ${x.A}/5 · B drawings ${fmt((x.drawings || []).reduce((s, d) => s + (d.score || 0), 0))}/15 · C ${x.C}/5 · D ${x.D}/5</p>` : ''}
    ${(x.drawings || []).map((d, di) => `<div class="rv-draw">${d.assetId ? `<img src="/_blob/${esc(d.assetId)}" alt="Drawing of: ${esc(d.s)}">` : '<div class="empty-img">No picture</div>'}
      <div><p class="fr-sent small">« ${esc(d.s)} »</p>${d.feedback ? `<p class="fb">${esc(d.feedback)}</p>` : ''}
      <ul class="rubric">${(d.items || []).map((it, ii) => `<li><span class="adj"><button data-di="${di}" data-ii="${ii}" data-d="-1" aria-label="Fewer points">−</button><b>${fmt(it.points)}/${it.max}</b><button data-di="${di}" data-ii="${ii}" data-d="1" aria-label="More points">+</button></span><span>${esc(it.what)}${it.seen ? `<small>${esc(it.seen)}</small>` : ''}</span></li>`).join('')}</ul></div></div>`).join('')}
  </article>`; }).join('');
  const docs = Object.fromEntries(snap.docs.map(d => [d.id, d.data()]));
  $$('.adj button').forEach(btn => btn.onclick = async () => {
    const art = btn.closest('.attempt'), id = art.dataset.id, x = docs[id];
    const it = x.drawings[+btn.dataset.di].items[+btn.dataset.ii];
    it.points = Math.max(0, Math.min(it.max, it.points + 0.5 * +btn.dataset.d));
    x.drawings[+btn.dataset.di].score = x.drawings[+btn.dataset.di].items.reduce((s, y) => s + y.points, 0);
    x.total = x.kind === 'test' ? (x.A || 0) + x.drawings.reduce((s, y) => s + y.score, 0) + (x.C || 0) + (x.D || 0) : x.drawings[0].score;
    btn.parentElement.querySelector('b').textContent = `${fmt(it.points)}/${it.max}`;
    $('.att-total', art).textContent = `${fmt(x.total)}/${x.max}`;
    try { await caps.db.collection('attempts').doc(id).update({ drawings: x.drawings, total: x.total }); } catch { btn.parentElement.querySelector('b').textContent += ' (not saved)'; }
  });
}

const route = () => (location.hash === '#review' ? reviewCorner() : home());
window.addEventListener('hashchange', route);
route();
