// Question builders and marking for the Matter quiz.
import { WORDS, BY, FLOW, FLOW_IDS, BOXES } from './matter.js';
import { state, masteryLevel } from '../../katara-kitchen/js/state.js';

export const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const WORD_IDS = WORDS.map(w => w.id);
export const ALL_IDS = [...WORD_IDS, ...FLOW_IDS];

export const SECTIONS = [
  { key: 'match', name: 'Matching', color: '#7fd8be' },
  { key: 'flow', name: 'Matter flowchart', color: '#c7b5ff' },
];

/* ---------- weak words come up more ---------- */
const hist = (id) => { const m = state.mastery[id]; return m && m.seen ? (m.h || []).slice(-3) : null; };
export function weakIds(pool = ALL_IDS) {
  return pool.filter(id => { const h = hist(id); return h && (h[h.length - 1] === false || h.filter(Boolean).length < Math.min(2, h.length)); });
}
const weight = (id) => { const h = hist(id); if (!h) return 2; const miss = h.filter(x => !x).length; return Math.max(0.35, 0.6 + miss * 0.9 - (h.length - miss) * 0.15); };
const weightedOrder = (ids) => { const out = [], left = [...ids]; while (left.length) { const ws = left.map(weight); let r = Math.random() * ws.reduce((a, b) => a + b, 0), k = 0; for (; k < left.length - 1; k++) { r -= ws[k]; if (r <= 0) break; } out.push(...left.splice(k, 1)); } return out; };

/* ---------- questions ---------- */
// Matching: each row is an exact definition; the word bank holds the words.
export const makeMatch = (ids = WORD_IDS) => ({ type: 'match', ids: shuffle(ids), bank: shuffle(ids) });

// Flowchart. Branch order is shuffled so she can't just remember "yes is always first".
// mode 'labels': fill in the yes/no on each branch (like the quiz).
// mode 'full': also fill in every box.
export function makeFlow(mode = 'labels') {
  const order = Object.fromEntries(FLOW.q.map(q => [q.id, Math.random() < 0.5 ? ['yes', 'no'] : ['no', 'yes']]));
  return { type: 'flow', mode, order, resp: {}, boxes: {} };
}
// every blank in a flowchart, with its right answer
export function flowSlots(it) {
  const s = [];
  for (const q of FLOW.q) it.order[q.id].forEach((label, b) => {
    s.push({ key: `${q.id}:${b}:label`, q: q.id, kind: 'label', answer: label });
    if (it.mode === 'full') s.push({ key: `${q.id}:${b}:box`, q: q.id, kind: 'box', answer: q[label] });
  });
  return s;
}

// Definition -> which word? (4 choices)
export function makeMC(id) {
  const wrong = shuffle(WORD_IDS.filter(x => x !== id)).slice(0, 3);
  return { type: 'mc', id, prompt: BY[id].def, options: shuffle([{ label: BY[id].word, correct: true }, ...wrong.map(x => ({ label: BY[x].word, correct: false }))]) };
}
// Word -> which exact definition? (3 choices)
export function makeRev(id) {
  const wrong = shuffle(WORD_IDS.filter(x => x !== id)).slice(0, 2);
  return { type: 'rev', id, prompt: BY[id].word, options: shuffle([{ label: BY[id].def, correct: true }, ...wrong.map(x => ({ label: BY[x].def, correct: false }))]) };
}

/* ---------- practice quiz: like the real one ---------- */
export const makeTest = () => [{ ...makeMatch(), section: 'match' }, { ...makeFlow('labels'), section: 'flow' }];

/* ---------- drills ---------- */
export function makeDrill(kind, pool) {
  if (kind === 'match') return [makeMatch()];
  if (kind === 'flow') return [makeFlow('labels'), makeFlow('labels')];
  if (kind === 'flowfull') return [makeFlow('full')];
  if (kind === 'mc') return weightedOrder(WORD_IDS).map(makeMC);
  if (kind === 'rev') return weightedOrder(WORD_IDS).map(makeRev);
  // weak words: each weak word as "which word?", then again as "which definition?"; a flowchart if a flowchart question is weak
  const ids = pool && pool.length ? pool : weakIds();
  const words = ids.filter(id => BY[id]);
  const out = [...shuffle(words).map(makeMC), ...shuffle(words).map((id, i) => ({ ...makeRev(id), round: 2, roundStart: i === 0 }))];
  if (ids.some(id => FLOW_IDS.includes(id)) || !out.length) out.push(makeFlow('labels'));
  return out;
}

/* ---------- marking ---------- */
export function grade(it) {
  const r = it.resp;
  if (it.type === 'mc' || it.type === 'rev') return { pts: r != null && it.options[r].correct ? 1 : 0, max: 1 };
  if (it.type === 'match') { const m = r || {}; return { pts: it.ids.filter((id, i) => m[i] === id).length, max: it.ids.length }; }
  if (it.type === 'flow') { const s = flowSlots(it); return { pts: s.filter(x => slotValue(it, x) === x.answer).length, max: s.length }; }
  return { pts: 0, max: 1 };
}
export const slotValue = (it, s) => (s.kind === 'label' ? (it.resp || {})[s.key] : (it.boxes || {})[s.key]);
export function answered(it) {
  if (it.type === 'match') return !!it.resp && Object.keys(it.resp).length === it.ids.length;
  if (it.type === 'flow') return flowSlots(it).every(s => slotValue(it, s));
  return it.resp != null;
}
// For mastery: is each flowchart question fully right?
export const flowQRight = (it) => Object.fromEntries(FLOW.q.map(q => [q.id, flowSlots(it).filter(s => s.q === q.id).every(s => slotValue(it, s) === s.answer)]));
export const pts = (items) => items.map(grade).reduce((a, g) => ({ pts: a.pts + g.pts, max: a.max + g.max }), { pts: 0, max: 0 });
export { WORDS, BY, FLOW, FLOW_IDS, BOXES, masteryLevel };
