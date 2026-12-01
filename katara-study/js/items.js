// Question sets for French vocabulary: practice tests and drills.
// Rule: a word (or its masculine/feminine partner) appears in only one question per set,
// and multiple-choice options never come from words asked elsewhere in the set.
import { WORDS, BY, LISTS, concept, enLabel, checkWrite } from './french.js';
import { state, masteryLevel } from '../../katara-kitchen/js/state.js';

export const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = (a) => a[Math.floor(Math.random() * a.length)];

export const SECTIONS = [
  { key: 'match', name: 'Matching', short: 'Match', color: '#7fd8be' },
  { key: 'write', name: 'Write it in English', short: 'Write', color: '#8ec9ff' },
];

export const wordsIn = (list) => WORDS.filter(w => list === 'all' || w.list === list).map(w => w.id);

/* ---------- weak words come up more ---------- */
export function weight(id) {
  const m = state.mastery[id];
  if (!m || !m.seen) return 2;
  const h = (m.h || []).slice(-3), miss = h.filter(x => !x).length;
  return Math.max(0.35, 0.6 + miss * 0.9 - (h.length - miss) * 0.15);
}
const wpick = (ids) => { const ws = ids.map(weight); let r = Math.random() * ws.reduce((a, b) => a + b, 0); for (let k = 0; k < ids.length; k++) { r -= ws[k]; if (r <= 0) return ids[k]; } return ids[ids.length - 1]; };
// n distinct concepts (one word from each gender pair), weighted toward weak words
export function pickWords(n, pool) {
  const out = []; let cand = [...pool];
  while (out.length < n && cand.length) { const id = wpick(cand); out.push(id); cand = cand.filter(x => concept(x) !== concept(id)); }
  return out;
}
export const concepts = (pool) => [...new Set(pool.map(concept))];
export function weakWords(list = 'all') {
  return wordsIn(list).filter(id => { const m = state.mastery[id]; if (!m || !m.seen) return false; const h = (m.h || []).slice(-3); return h[h.length - 1] === false || h.filter(Boolean).length < Math.min(2, h.length); });
}

/* ---------- single questions ---------- */
export const makeWrite = (id) => ({ type: 'write', id, prompt: BY[id].fr });
// French -> pick English. Distractors come only from `others` (words not asked in this set).
export function makeMC(id, others) {
  const w = BY[id];
  let pool = shuffle(others.filter(x => x !== id && enLabel(x) !== enLabel(id)));
  const sameList = pool.filter(x => BY[x].list === w.list);
  pool = [...sameList, ...pool.filter(x => BY[x].list !== w.list)];
  const seen = new Set([enLabel(id)]), wrong = [];
  for (const x of pool) { if (wrong.length >= 3) break; if (!seen.has(enLabel(x))) { seen.add(enLabel(x)); wrong.push(x); } }
  return { type: 'mc', id, prompt: w.fr, options: shuffle([{ label: enLabel(id), correct: true }, ...wrong.map(x => ({ label: enLabel(x), correct: false }))]) };
}
// English -> pick French
export function makeRev(id, others) {
  const w = BY[id];
  let pool = shuffle(others.filter(x => x !== id && concept(x) !== concept(id)));
  pool = [...pool.filter(x => BY[x].list === w.list), ...pool.filter(x => BY[x].list !== w.list)];
  const wrong = pool.slice(0, 3);
  return { type: 'rev', id, prompt: enLabel(id), options: shuffle([{ label: w.fr, correct: true }, ...wrong.map(x => ({ label: BY[x].fr, correct: false }))]) };
}
// Matching board: French words with blanks, English word bank. Gender pairs stay together on one board.
export function makeMatch(ids) {
  const rows = shuffle(ids);
  return { type: 'match', ids: rows, bank: shuffle(rows) };
}

/* ---------- practice test (her test format: matching + write in English) ---------- */
export function makeTest(list = 'all') {
  const pool = wordsIn(list);
  const nConcepts = concepts(pool).length;
  const nMatchC = list === 'all' ? 7 : Math.min(6, Math.floor(nConcepts * 0.4));
  const nWrite = Math.min(12, nConcepts - nMatchC);
  const writeIds = pickWords(nWrite, pool);
  const used = new Set(writeIds.map(concept));
  const rest = pool.filter(id => !used.has(concept(id)));
  // matching takes whole concepts: both nerveux and nerveuse, like on her sheet
  const matchC = pickWords(nMatchC, rest).map(concept);
  const matchIds = rest.filter(id => matchC.includes(concept(id))).slice(0, 8);
  return [
    { ...makeMatch(matchIds), section: 'match' },
    ...writeIds.map(id => ({ ...makeWrite(id), section: 'write' })),
  ];
}

/* ---------- drills ---------- */
// kind: write | mc | rev | match | weak. Distractors come from words not in the drill.
export function makeDrill(kind, list = 'all', poolOverride) {
  const pool = poolOverride && poolOverride.length ? poolOverride : wordsIn(list);
  const listPool = wordsIn(list);
  if (kind === 'match') { const c = pickWords(Math.min(6, concepts(pool).length), pool).map(concept); return [makeMatch(pool.filter(id => c.includes(concept(id))).slice(0, 8))]; }
  const n = Math.min(10, concepts(pool).length);
  const ids = pickWords(n, pool);
  const inSet = new Set(ids.map(concept));
  let others = listPool.filter(id => !inSet.has(concept(id)));
  if (others.length < 6) others = WORDS.map(w => w.id).filter(id => !inSet.has(concept(id)));
  if (kind === 'write') return ids.map(makeWrite);
  if (kind === 'mc') return ids.map(id => makeMC(id, others));
  if (kind === 'rev') return ids.map(id => makeRev(id, others));
  // weak words: round 1 = each word once (recognise it), round 2 = write it from memory
  const r1 = ids.map((id, i) => (i % 2 ? makeRev(id, others) : makeMC(id, others)));
  const r2 = shuffle(ids).map((id, i) => ({ ...makeWrite(id), round: 2, roundStart: i === 0 }));
  return [...r1, ...r2];
}

/* ---------- grading ---------- */
export function grade(item) {
  const r = item.resp;
  if (item.type === 'mc' || item.type === 'rev') return { pts: r != null && item.options[r].correct ? 1 : 0, max: 1 };
  if (item.type === 'write') return { pts: checkWrite(item.id, r).ok ? 1 : 0, max: 1 };
  if (item.type === 'match') { const m = r || {}; return { pts: item.ids.filter((id, i) => m[i] && enLabel(m[i]) === enLabel(id)).length, max: item.ids.length }; }
  return { pts: 0, max: 1 };
}
export const answered = (item) => item.type === 'match' ? !!item.resp && Object.keys(item.resp).length === item.ids.length
  : item.type === 'write' ? !!(item.resp && String(item.resp).trim()) : item.resp != null;
export const correctText = (item) => item.type === 'rev' ? BY[item.id].fr : enLabel(item.id);
export const pts = (items) => items.map(grade).reduce((a, g) => ({ pts: a.pts + g.pts, max: a.max + g.max }), { pts: 0, max: 0 });
export { LISTS, BY, WORDS, enLabel, checkWrite, masteryLevel };
