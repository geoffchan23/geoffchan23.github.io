// Renders one question. mode 'test' records answers only (like the real quiz);
// mode 'drill' checks right away and teaches.
import { mochi } from '../../katara-kitchen/js/art.js';
import { record } from '../../katara-kitchen/js/state.js';
import { sfx } from '../../katara-kitchen/js/audio.js';
import { sparkle, centerOf } from '../../katara-kitchen/js/fx.js';
import { esc } from '../../katara-kitchen/js/ui.js';
import { BY, FLOW, FLOW_TIPS } from './matter.js';
import { grade, flowSlots, slotValue, flowQRight, BOXES } from './items.js';

const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
const KICKER = { mc: 'Which word matches?', rev: 'Which is the exact definition?', match: 'Matching', flow: 'Matter flowchart' };
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function teachHTML(id) {
  const w = BY[id];
  return `<div class="why"><span class="why-m">${mochi({ mood: 'happy', glasses: true, hat: false })}</span><div>
    <b>${esc(w.word)}</b>: ${esc(w.def)}<div class="also">${esc(w.tip)}</div></div></div>`;
}
export function flowTipsHTML(it) {
  const right = flowQRight(it);
  const wrong = FLOW.q.filter(q => !right[q.id]);
  if (!wrong.length) return '';
  return wrong.map(q => `<div class="why"><span class="why-m">${mochi({ mood: 'happy', glasses: true, hat: false })}</span><div><b>${esc(q.text)}</b><div class="also">${esc(FLOW_TIPS[q.id])}</div></div></div>`).join('');
}

/* ---------- flowchart drawing ---------- */
// checked: show right/wrong. reveal: show the correct answers instead of blanks.
export function flowHTML(it, { checked = false, sel = null, reveal = false } = {}) {
  const byQ = Object.fromEntries(FLOW.q.map(q => [q.id, q]));
  const label = (q, b) => {
    const key = `${q.id}:${b}:label`, answer = it.order[q.id][b];
    const v = reveal ? answer : (it.resp || {})[key];
    const cls = checked ? (v === answer ? 'right' : 'wrong') : '';
    return `<button class="fl-label ${v ? 'filled' : ''} ${sel === key ? 'sel' : ''} ${cls}" data-key="${key}" ${checked || reveal ? 'disabled' : ''}>${v ? (v === 'yes' ? 'yes' : 'no') : '?'}</button>${checked && v !== answer ? `<span class="fl-fix">${answer}</span>` : ''}`;
  };
  const box = (q, b) => {
    const answer = q[it.order[q.id][b]];
    if (it.mode !== 'full') return `<div class="fl-box">${esc(answer)}</div>`;
    const key = `${q.id}:${b}:box`, v = reveal ? answer : (it.boxes || {})[key];
    const cls = checked ? (v === answer ? 'right' : 'wrong') : '';
    return `<button class="fl-box slot ${v ? 'filled' : ''} ${sel === key ? 'sel' : ''} ${cls}" data-key="${key}" ${checked || reveal ? 'disabled' : ''}>${v ? esc(v) : '__________'}</button>${checked && v !== answer ? `<span class="fl-fix">${esc(answer)}</span>` : ''}`;
  };
  const question = (q) => `<div class="fl-q">${esc(q.text)}</div>
    <div class="fl-branches">${[0, 1].map(b => {
      const lab = it.order[q.id][b], target = q[lab], nextId = q.next && q.next[target];
      return `<div class="fl-branch"><div class="fl-arrow">${label(q, b)}</div>${box(q, b)}${nextId ? `<div class="fl-down">↓</div>${question(byQ[nextId])}` : ''}</div>`;
    }).join('')}</div>`;
  return `<div class="flow"><div class="fl-root">${esc(FLOW.start)}</div><div class="fl-down">↓</div>${question(FLOW.q[0])}</div>`;
}

export function renderItem(el, item, { mode = 'drill', onChange = () => { }, onDone = () => { } } = {}) {
  const drill = mode === 'drill';
  const head = item.type === 'mc' ? `<div class="q-prompt def">“${esc(item.prompt)}”</div>`
    : item.type === 'rev' ? `<div class="q-prompt">${esc(item.prompt)}</div>` : '';
  el.innerHTML = `<div class="q-card q-${item.type}"><div class="q-kicker">${KICKER[item.type]}</div>${head}<div class="q-body"></div><div class="q-feedback hidden"></div></div>`;
  const body = $('.q-body', el), fb = $('.q-feedback', el);
  let locked = false;
  const scrollFb = () => setTimeout(() => fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);

  if (item.type === 'mc' || item.type === 'rev') {
    body.innerHTML = `<div class="opts ${item.type === 'rev' ? 'long' : ''}">${item.options.map((o, i) => `<button class="opt ${item.resp === i ? 'sel' : ''}" data-i="${i}"><span class="ol">${'ABCD'[i]}</span><span class="otx">${esc(o.label)}</span></button>`).join('')}</div>`;
    $$('.opt', body).forEach(b => b.onclick = () => {
      if (locked) return;
      const i = +b.dataset.i; item.resp = i; sfx('tap'); onChange();
      $$('.opt', body).forEach(x => x.classList.toggle('sel', x === b));
      if (!drill) return;
      locked = true;
      const right = item.options.findIndex(o => o.correct), ok = i === right;
      $$('.opt', body).forEach((x, k) => { x.classList.toggle('right', k === right); x.classList.toggle('wrong', k === i && !ok); x.disabled = true; });
      record(item.id, ok); sfx(ok ? 'correct' : 'wrong');
      if (ok) { const c = centerOf($('.q-card', el)); sparkle(c.x, c.y - 40, 12); }
      fb.className = 'q-feedback ' + (ok ? 'good' : 'bad');
      fb.innerHTML = `<div class="fb-head">${ok ? pick(['Correct!', 'Yes! Nice!', 'You got it!', 'Perfect!']) : 'Not quite'}</div>${teachHTML(item.id)}<button class="big-btn next">Next ›</button>`;
      $('.next', fb).onclick = () => { sfx('tap'); onDone(grade(item)); };
      scrollFb();
    });
  }

  else if (item.type === 'match') {
    item.resp = item.resp || {};
    let sel = null;
    const draw = () => {
      const used = new Set(Object.values(item.resp));
      body.innerHTML = `<p class="m-help">Tap a definition, then tap the word that matches it. Tap a filled box to clear it.</p>
        <div class="bank">${item.bank.map(id => `<button class="chip-w ${used.has(id) ? 'used' : ''}" data-id="${id}">${esc(BY[id].word)}</button>`).join('')}</div>
        <ol class="m-rows">${item.ids.map((id, i) => `<li class="m-row ${sel === i ? 'sel' : ''}" data-i="${i}">
          <span class="m-num">${i + 1}</span><span class="m-def">${esc(BY[id].def)}</span>
          <span class="m-slot ${item.resp[i] ? 'filled' : ''}">${item.resp[i] ? esc(BY[item.resp[i]].word) : '______'}</span></li>`).join('')}</ol>
        ${drill ? `<div class="sa-actions"><button class="big-btn check" ${Object.keys(item.resp).length < item.ids.length ? 'disabled' : ''}>Check my matches</button></div>` : ''}`;
      $$('.m-row', body).forEach(r => r.onclick = (e) => {
        if (locked) return;
        const i = +r.dataset.i;
        if (e.target.closest('.m-slot') && item.resp[i]) { delete item.resp[i]; sel = i; sfx('tap'); onChange(); return draw(); }
        sel = sel === i ? null : i; sfx('tap'); draw();
      });
      $$('.chip-w', body).forEach(c => c.onclick = () => {
        if (locked) return;
        const id = c.dataset.id, target = sel != null ? sel : item.ids.findIndex((_, i) => !item.resp[i]);
        if (target < 0) return;
        for (const k of Object.keys(item.resp)) if (item.resp[k] === id) delete item.resp[k];
        item.resp[target] = id; sfx('pop');
        const nx = item.ids.findIndex((_, i) => !item.resp[i]); sel = nx >= 0 ? nx : null;
        onChange(); draw();
      });
      const ck = $('.check', body);
      if (ck) ck.onclick = () => {
        locked = true; $('.q-card', el).classList.add('checked');
        let n = 0; const missed = [];
        $$('.m-row', body).forEach((r, i) => {
          const id = item.ids[i], ok = item.resp[i] === id; if (ok) n++; else missed.push(id);
          record(id, ok); r.classList.add(ok ? 'right' : 'wrong');
          if (!ok) r.insertAdjacentHTML('beforeend', `<span class="m-fix">Answer: <b>${esc(BY[id].word)}</b></span>`);
        });
        ck.remove();
        const all = n === item.ids.length;
        sfx(all ? 'correct' : n >= item.ids.length / 2 ? 'ding' : 'wrong');
        fb.className = 'q-feedback ' + (all ? 'good' : 'bad');
        fb.innerHTML = `<div class="fb-head">${n} / ${item.ids.length} matched${all ? '! Perfect!' : ''}</div>${missed.map(teachHTML).join('')}<button class="big-btn next">Next ›</button>`;
        $('.next', fb).onclick = () => { sfx('tap'); onDone({ pts: n, max: item.ids.length }); };
        scrollFb();
      };
    };
    draw();
  }

  else if (item.type === 'flow') {
    item.resp = item.resp || {}; item.boxes = item.boxes || {};
    const slots = flowSlots(item);
    let sel = slots.find(s => !slotValue(item, s))?.key || null;
    const draw = () => {
      const labels = slots.filter(s => s.kind === 'label'), left = (v) => labels.filter(s => s.answer === v).length - labels.filter(s => item.resp[s.key] === v).length;
      const usedBoxes = new Set(Object.values(item.boxes));
      const selKind = sel ? sel.split(':')[2] : null;
      body.innerHTML = `<p class="m-help">${item.mode === 'full' ? 'Fill in every box and every yes / no. ' : 'The yes\'s and no\'s are mixed up. '}Tap a <b>?</b>${item.mode === 'full' ? ' or a blank box' : ''}, then tap what goes there. Tap a filled one to clear it.</p>
        <div class="fl-bank">
          <button class="yn yes" data-v="yes" ${left('yes') <= 0 ? 'disabled' : ''}>yes <small>×${Math.max(0, left('yes'))}</small></button>
          <button class="yn no" data-v="no" ${left('no') <= 0 ? 'disabled' : ''}>no <small>×${Math.max(0, left('no'))}</small></button>
          ${item.mode === 'full' ? BOXES.map(b => `<button class="chip-w boxchip ${usedBoxes.has(b) ? 'used' : ''}" data-b="${esc(b)}">${esc(b)}</button>`).join('') : ''}
        </div>
        ${flowHTML(item, { sel })}
        ${drill ? `<div class="sa-actions"><button class="big-btn check" ${slots.some(s => !slotValue(item, s)) ? 'disabled' : ''}>Check my flowchart</button></div>` : ''}`;
      $$('.fl-label, .fl-box.slot', body).forEach(b => b.onclick = () => {
        if (locked) return;
        const key = b.dataset.key, s = slots.find(x => x.key === key);
        if (slotValue(item, s)) { if (s.kind === 'label') delete item.resp[key]; else delete item.boxes[key]; onChange(); }
        sel = key; sfx('tap'); draw();
      });
      const fill = (kind, v) => {
        if (locked) return;
        let target = sel && sel.split(':')[2] === kind ? sel : slots.find(s => s.kind === kind && !slotValue(item, s))?.key;
        if (!target) return;
        if (kind === 'label') item.resp[target] = v;
        else { for (const k of Object.keys(item.boxes)) if (item.boxes[k] === v) delete item.boxes[k]; item.boxes[target] = v; }
        sfx('pop'); onChange();
        sel = slots.find(s => !slotValue(item, s))?.key || null;
        draw();
      };
      $$('.yn', body).forEach(b => b.onclick = () => fill('label', b.dataset.v));
      $$('.boxchip', body).forEach(b => b.onclick = () => fill('box', b.dataset.b));
      const ck = $('.check', body);
      if (ck) ck.onclick = () => {
        locked = true;
        const g = grade(item), right = flowQRight(item);
        Object.entries(right).forEach(([q, ok]) => record(q, ok));
        body.innerHTML = flowHTML(item, { checked: true });
        const all = g.pts === g.max;
        sfx(all ? 'correct' : g.pts >= g.max / 2 ? 'ding' : 'wrong');
        if (all) { const c = centerOf($('.q-card', el)); sparkle(c.x, c.y, 16); }
        fb.className = 'q-feedback ' + (all ? 'good' : 'bad');
        fb.innerHTML = `<div class="fb-head">${g.pts} / ${g.max} right${all ? '! Perfect!' : ''}</div>${flowTipsHTML(item)}<button class="big-btn next">Next ›</button>`;
        $('.next', fb).onclick = () => { sfx('tap'); onDone(g); };
        scrollFb();
      };
    };
    draw();
  }
}
