// Renders one question. mode 'test' records answers only (like the real test);
// mode 'drill' checks right away and teaches.
import { mochi } from '../../katara-kitchen/js/art.js';
import { record } from '../../katara-kitchen/js/state.js';
import { sfx } from '../../katara-kitchen/js/audio.js';
import { sparkle, centerOf } from '../../katara-kitchen/js/fx.js';
import { esc } from '../../katara-kitchen/js/ui.js';
import { BY, enLabel, checkWrite } from './french.js';
import { grade, correctText } from './items.js';

const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
const KICKER = { write: 'Write it in English', mc: 'What does it mean?', rev: 'Which French word?', match: 'Matching' };
let _q = 0; const uid = () => `${Date.now().toString(36)}${++_q}`;

// Say a French word out loud (Canadian French voice if the device has one)
export function sayFrench(text) {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\(e\)/g, ''));
    const v = speechSynthesis.getVoices(); u.voice = v.find(x => /fr[-_]CA/i.test(x.lang)) || v.find(x => /^fr/i.test(x.lang)) || null;
    u.lang = u.voice ? u.voice.lang : 'fr-CA'; u.rate = 0.85; speechSynthesis.speak(u);
  } catch { /* no speech on this device */ }
}
const speakBtn = (fr) => `<button class="speak-fr" data-fr="${esc(fr)}" aria-label="Hear it in French"><svg viewBox="0 0 40 40"><path d="M7,15 h6 l8,-7 v24 l-8,-7 h-6z" fill="#fff" stroke="#5a3d36" stroke-width="2.6" stroke-linejoin="round"/><path d="M26,14 q4,6 0,12 M30,10 q8,10 0,20" fill="none" stroke="#5a3d36" stroke-width="2.6" stroke-linecap="round"/></svg></button>`;
const wireSpeak = (root) => $$('.speak-fr', root).forEach(b => b.onclick = (e) => { e.stopPropagation(); sayFrench(b.dataset.fr); });

export function teachHTML(id) {
  const w = BY[id];
  const also = [w.en, ...w.ok].filter((x, i, a) => a.indexOf(x) === i).slice(0, 5);
  return `<div class="why"><span class="why-m">${mochi({ mood: 'happy', glasses: true, hat: false })}</span><div>
    <b class="fr">${esc(w.fr)}</b>${speakBtn(w.fr)} = <b>${esc(enLabel(id))}</b>${w.g ? ` <small>(${w.g === 'm' ? 'masculine: for a boy or man' : 'feminine: for a girl or woman'})</small>` : ''}
    ${also.length > 1 ? `<div class="also">Also right: ${also.map(esc).join(', ')}</div>` : ''}
    ${w.note ? `<div class="note">${esc(w.note)}</div>` : ''}</div></div>`;
}

export function renderItem(el, item, { mode = 'drill', onChange = () => { }, onDone = () => { } } = {}) {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  const drill = mode === 'drill';
  const w = item.id && BY[item.id];
  const head = item.type === 'match' ? '' : item.type === 'rev'
    ? `<div class="q-prompt en">${esc(item.prompt)}</div>`
    : `<div class="q-prompt fr-word"><span class="fr">${esc(item.prompt)}</span>${speakBtn(item.prompt)}${w.g ? `<small class="g">${w.g === 'm' ? 'masculine' : 'feminine'}</small>` : ''}</div>`;
  el.innerHTML = `<div class="q-card q-${item.type}"><div class="q-kicker">${KICKER[item.type]}</div>${head}<div class="q-body"></div><div class="q-feedback hidden"></div></div>`;
  const body = $('.q-body', el), fb = $('.q-feedback', el);
  let locked = false;

  const finish = (ok, extra = '') => {
    locked = true;
    record(item.id, !!ok);
    sfx(ok ? 'correct' : 'wrong');
    if (ok) { const c = centerOf($('.q-card', el)); sparkle(c.x, c.y - 40, 12); }
    fb.className = 'q-feedback ' + (ok ? 'good' : 'bad');
    fb.innerHTML = `<div class="fb-head">${ok ? pick(['Correct!', 'Oui! Bravo!', 'Super!', 'Parfait!', 'You got it!']) : 'Not quite'}</div>
      ${extra}${!ok ? `<p class="fb-ans">Answer: <b>${esc(correctText(item))}</b></p>` : ''}${teachHTML(item.id)}
      <button class="big-btn next">Next ›</button>`;
    wireSpeak(fb);
    $('.next', fb).onclick = () => { sfx('tap'); onDone(grade(item)); };
    setTimeout(() => fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
  };

  if (item.type === 'mc' || item.type === 'rev') {
    body.innerHTML = `<div class="opts">${item.options.map((o, i) => `<button class="opt ${item.resp === i ? 'sel' : ''}" data-i="${i}"><span class="ol">${'ABCD'[i]}</span><span class="otx ${item.type === 'rev' ? 'fr' : ''}">${esc(o.label)}</span></button>`).join('')}</div>`;
    $$('.opt', body).forEach(b => b.onclick = () => {
      if (locked) return;
      const i = +b.dataset.i; item.resp = i;
      $$('.opt', body).forEach(x => x.classList.toggle('sel', x === b));
      sfx('tap'); onChange();
      if (drill) {
        const right = item.options.findIndex(o => o.correct), ok = i === right;
        $$('.opt', body).forEach((x, k) => { x.classList.toggle('right', k === right); x.classList.toggle('wrong', k === i && !ok); x.disabled = true; });
        finish(ok);
      }
    });
  }

  else if (item.type === 'write') {
    body.innerHTML = `<input class="sa-input" type="text" name="ans-${uid()}" id="ans-${uid()}" placeholder="Type the English..." autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
      ${drill ? `<div class="sa-actions"><button class="small-btn ghost hint">Hint</button><button class="big-btn check">Check</button></div>` : ''}`;
    const inp = $('input', body);
    inp.value = item.resp || ''; // set explicitly: Safari can carry text over from the previous box
    inp.oninput = () => { item.resp = inp.value; onChange(); };
    if (drill) {
      let hints = 0;
      $('.hint', body).onclick = () => {
        hints++; sfx('tap');
        $('.hint', body).textContent = w.en.split('').map((c, j) => (/[a-z]/i.test(c) && j >= hints ? '_' : c)).join(' ');
      };
      const check = () => {
        if (locked || !inp.value.trim()) return;
        const r = checkWrite(item.id, inp.value); inp.disabled = true; inp.classList.add(r.ok ? 'ok' : 'no');
        finish(r.ok, r.ok && !r.exact ? `<p class="fb-ans">Watch the spelling: <b>${esc(w.en)}</b></p>` : r.otherWord ? `<p class="fb-ans">That's the meaning of a different word on your list.</p>` : r.partly ? `<p class="fb-ans">Part of your answer is right, but not all of it. Only write meanings you're sure of.</p>` : '');
      };
      $('.check', body).onclick = check;
      inp.onkeydown = (e) => { if (e.key === 'Enter') check(); };
      setTimeout(() => inp.focus(), 100);
    }
  }

  else if (item.type === 'match') {
    item.resp = item.resp || {};
    let sel = null;
    const draw = () => {
      const used = new Set(Object.values(item.resp));
      body.innerHTML = `<p class="m-help">Tap a French word, then tap its English meaning. Tap a filled box to clear it.</p>
        <div class="bank">${item.bank.map(id => `<button class="chip-w ${used.has(id) ? 'used' : ''}" data-id="${id}">${esc(enLabel(id))}</button>`).join('')}</div>
        <ol class="m-rows">${item.ids.map((id, i) => `<li class="m-row ${sel === i ? 'sel' : ''}" data-i="${i}">
          <span class="m-num">${i + 1}</span><span class="m-def fr">${esc(BY[id].fr)}</span>
          <span class="m-slot ${item.resp[i] ? 'filled' : ''}">${item.resp[i] ? esc(enLabel(item.resp[i])) : '______'}</span></li>`).join('')}</ol>
        ${drill ? `<div class="sa-actions"><button class="big-btn check" ${Object.keys(item.resp).length < item.ids.length ? 'disabled' : ''}>Check my matches</button></div>` : ''}`;
      $$('.m-row', body).forEach(r => r.onclick = (e) => {
        if (locked) return;
        const i = +r.dataset.i;
        if (e.target.closest('.m-slot') && item.resp[i]) { delete item.resp[i]; sel = i; sfx('tap'); onChange(); return draw(); }
        sel = sel === i ? null : i; sfx('tap'); draw();
      });
      $$('.chip-w', body).forEach(c => c.onclick = () => {
        if (locked) return;
        const id = c.dataset.id;
        let target = sel != null ? sel : item.ids.findIndex((_, i) => !item.resp[i]);
        if (target < 0) return;
        for (const k of Object.keys(item.resp)) if (item.resp[k] === id) delete item.resp[k];
        item.resp[target] = id; sfx('pop');
        const next = item.ids.findIndex((_, i) => !item.resp[i]); sel = next >= 0 ? next : null;
        onChange(); draw();
      });
      const ck = $('.check', body);
      if (ck) ck.onclick = () => {
        if (locked) return;
        locked = true; $('.q-card', el).classList.add('checked');
        let n = 0;
        $$('.m-row', body).forEach((r, i) => {
          const id = item.ids[i], ok = !!item.resp[i] && enLabel(item.resp[i]) === enLabel(id); if (ok) n++;
          record(id, ok); r.classList.add(ok ? 'right' : 'wrong');
          if (!ok) r.insertAdjacentHTML('beforeend', `<span class="m-fix">Answer: <b>${esc(enLabel(id))}</b></span>`);
        });
        ck.remove();
        const all = n === item.ids.length;
        sfx(all ? 'correct' : n >= item.ids.length / 2 ? 'ding' : 'wrong');
        fb.className = 'q-feedback ' + (all ? 'good' : 'bad');
        fb.innerHTML = `<div class="fb-head">${n} / ${item.ids.length} matched${all ? '! Parfait!' : ''}</div><button class="big-btn next">Next ›</button>`;
        $('.next', fb).onclick = () => { sfx('tap'); onDone({ pts: n, max: item.ids.length }); };
        setTimeout(() => fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
      };
    };
    draw();
  }
  wireSpeak(el);
}
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
