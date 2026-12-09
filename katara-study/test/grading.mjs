// Matter quiz: content matches her sheet word for word, question sets are sound, marking is exact.
import './shim.mjs';
const M = await import('../js/matter.js');
const I = await import('../js/items.js');
const S = await import('../../katara-kitchen/js/state.js');
let fails = 0; const ok = (c, msg) => { if (!c) { fails++; if (fails <= 30) console.log('FAIL:', msg); } };

// 1. Exact definitions from her vocabulary sheet (the quiz uses these word for word)
const SHEET = {
  'Pure substance': 'A substance that has identical particles. They can be elements or compounds.',
  'Mixture': 'A substance that has different particles.',
  'Matter': 'Anything that has mass or takes up space.',
  'Dissolve': 'A process of a substance being fully mixed together.',
  'Heterogeneous mixture (mechanical mixture)': 'A mixture where you can see all the different parts that have not dissolved.',
  'Homogeneous mixture (solution)': 'A mixture where you cannot see all the different parts that have dissolved.',
  'Solute': 'The portion of a solution that dissolves into a solvent and makes up a smaller proportion of a solution.',
  'Solvent': 'The part of a solution that dissolves the other components. It is the largest part of a solution.',
  'Soluble': 'When the solutes are able to dissolve in the solvent.',
};
ok(M.WORDS.length === 9, `${M.WORDS.length} words, sheet has 9`);
for (const w of M.WORDS) ok(SHEET[w.word] === w.def, `definition for ${w.word} differs from the sheet`);
// 2. The flowchart from her notes
const F = Object.fromEntries(M.FLOW.q.map(q => [q.text, [q.yes, q.no]]));
ok(JSON.stringify(F['Can it be physically separated?']) === JSON.stringify(['Mixture', 'Pure substance']), 'separated? branches');
ok(JSON.stringify(F['Is the composition uniform?']) === JSON.stringify(['Homogeneous mixture (solution)', 'Heterogeneous mixture']), 'uniform? branches');
ok(JSON.stringify(F['Can it be chemically decomposed?']) === JSON.stringify(['Compound', 'Element']), 'decomposed? branches');

// 3. Practice quizzes and drills
const right = (it) => {
  if (it.type === 'match') it.resp = Object.fromEntries(it.ids.map((id, i) => [i, id]));
  else if (it.type === 'flow') I.flowSlots(it).forEach(s => (s.kind === 'label' ? (it.resp[s.key] = s.answer) : (it.boxes[s.key] = s.answer)));
  else it.resp = it.options.findIndex(o => o.correct);
};
const wrong = (it) => {
  if (it.type === 'match') it.resp = Object.fromEntries(it.ids.map((id, i) => [i, it.ids[(i + 1) % it.ids.length]]));
  else if (it.type === 'flow') { const boxSlots = I.flowSlots(it).filter(s => s.kind === 'box'); I.flowSlots(it).forEach((s, k) => { if (s.kind === 'label') it.resp[s.key] = s.answer === 'yes' ? 'no' : 'yes'; else it.boxes[s.key] = boxSlots[(boxSlots.indexOf(s) + 1) % boxSlots.length].answer; }); }
  else it.resp = it.options.findIndex(o => !o.correct);
};
const orders = new Set();
for (let n = 0; n < 3000; n++) {
  const t = I.makeTest();
  ok(t.length === 2 && t[0].type === 'match' && t[1].type === 'flow', 'quiz should be matching then flowchart');
  ok(new Set(t[0].ids).size === 9 && new Set(t[0].bank).size === 9, 'matching should use all 9 words once');
  orders.add(JSON.stringify(t[1].order));
  const labels = I.flowSlots(t[1]); ok(labels.length === 6 && labels.filter(s => s.answer === 'yes').length === 3, 'flowchart should have 3 yes and 3 no blanks');
  ok(!I.answered(t[0]) && !I.answered(t[1]), 'fresh quiz counted as answered');
  t.forEach(right); const g = I.pts(t); ok(g.pts === 15 && g.max === 15, `perfect quiz scored ${g.pts}/${g.max}`);
  ok(t.every(I.answered), 'perfect quiz not counted as answered');
  ok(Object.values(I.flowQRight(t[1])).every(Boolean), 'flowQRight wrong on a perfect chart');
  t.forEach(wrong); const g2 = I.pts(t); ok(g2.pts === 0, `all-wrong quiz scored ${g2.pts}`);
  // one swapped pair of yes/no on one question costs exactly 2 marks
  t.forEach(right); const q0 = M.FLOW.q[0].id; t[1].resp[`${q0}:0:label`] = t[1].order[q0][1]; t[1].resp[`${q0}:1:label`] = t[1].order[q0][0];
  ok(I.pts(t).pts === 13, 'swapping one question\'s yes/no should cost 2 marks');
  ok(I.flowQRight(t[1])[q0] === false && I.flowQRight(t[1])[M.FLOW.q[1].id] === true, 'flowQRight per question');
}
ok(orders.size === 8, `branch order should vary (all 8 combinations); saw ${orders.size}`);
const full = I.makeFlow('full'); ok(I.flowSlots(full).length === 12, 'challenge flowchart has 12 blanks'); right(full); ok(I.grade(full).pts === 12, 'perfect challenge scores 12');
for (const kind of ['match', 'flow', 'flowfull', 'mc', 'rev', 'weak']) for (let n = 0; n < 500; n++) {
  const d = I.makeDrill(kind, kind === 'weak' ? ['m-solute', 'm-solvent', 'f-uniform'] : null);
  ok(d.length > 0, `${kind} drill empty`);
  for (const it of d) if (it.options) {
    ok(it.options.filter(o => o.correct).length === 1, `${kind}: not exactly one right option`);
    ok(new Set(it.options.map(o => o.label)).size === it.options.length, `${kind}: duplicate options`);
    const w = M.BY[it.id]; ok(it.options.find(o => o.correct).label === (it.type === 'mc' ? w.word : w.def), `${kind}: right option is wrong`);
  }
  d.forEach(right); const g = I.pts(d); ok(g.pts === g.max, `${kind}: perfect answers scored ${g.pts}/${g.max}`);
  if (kind === 'mc' || kind === 'rev') ok(new Set(d.map(x => x.id)).size === 9, `${kind} drill should cover all 9 words once`);
  if (kind === 'weak') ok(d.some(x => x.type === 'flow') && d.filter(x => x.id === 'm-solute').length === 2, 'weak drill: each weak word twice + a flowchart');
}
// 4. hearts
S.state.mastery = {}; S.record('m-solute', true); ok(S.masteryLevel('m-solute') === 1, '1 right = 1 heart');
S.record('m-solute', true); S.record('m-solute', true); S.record('m-solute', false); ok(S.masteryLevel('m-solute') === 2, '3 right then 1 wrong = 2 hearts');
ok(I.weakIds().includes('m-solute'), 'a word just missed is a weak spot');
console.log(fails ? `${fails} FAILURES` : 'grading: all checks passed (definitions word for word, flowchart, 3,000 quizzes, 3,000 drills, hearts)');
process.exit(fails ? 1 : 0);
