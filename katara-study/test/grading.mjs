// French Test Prep: answer checking, question-set rules and scoring.
import './shim.mjs';
const F = await import('../js/french.js');
const I = await import('../js/items.js');
const S = await import('../../katara-kitchen/js/state.js');
const { WORDS, BY, checkWrite, enLabel, concept } = F;
let fails = 0; const ok = (c, msg) => { if (!c) { fails++; if (fails <= 30) console.log('FAIL:', msg); } };
const right = (id, typed) => checkWrite(id, typed).ok;
const same = (a, b) => a === b || BY[a].twin === b || F.norm(BY[a].en) === F.norm(BY[b].en);

// 1. every listed answer is accepted, in any case, with "to"/"a" in front
for (const w of WORDS) for (const a of [w.en, ...w.ok]) {
  ok(right(w.id, a), `${w.fr}: "${a}" rejected`);
  ok(right(w.id, a.toUpperCase()), `${w.fr}: "${a.toUpperCase()}" rejected`);
}
// 2. another word's meaning is never accepted (50 x 50)
for (const w of WORDS) for (const o of WORDS) if (!same(w.id, o.id)) for (const a of [o.en, ...o.ok]) ok(!right(w.id, a), `${w.fr}: accepted "${a}" (meaning of ${o.fr})`);

// 3. Katara's own answers from her sheets (and how they should be marked)
const hers = [
  ['fr-depeche', 'hurry up', 1], ['fr-gants', 'gloves', 1], ['fr-nerveux', 'nervous(m)', 1], ['fr-nerveuse', 'nervous(f)', 1],
  ['fr-felicitations', 'congratulations', 1], ['fr-vasy', 'go!/get going', 1], ['fr-menottes', 'hand cuffs', 1], ['fr-patte', 'paw', 1],
  ['fr-nestcepas', '... right?', 1], ['fr-epaule', 'shoulder', 1], ['fr-prison', 'prison(f)', 1], ['fr-pain', 'bread', 1],
  ['fr-jus', 'grape juice', 1], ['fr-impossible', 'impossible', 1], ['fr-moitie', 'half', 1], ['fr-piquenique', 'picnic', 1],
  ['fr-remarque', 'notice/observe', 1], ['fr-gratte', 'scratch', 1], ['fr-vientde', 'just', 1], ['fr-mur', 'wall', 1],
  ['fr-conversation', 'conversation', 1], ['fr-bec', 'beak (to give a peck)', 0], ['fr-suppose', 'is supposed to', 1], ['fr-veutdire', 'it means', 1],
  ['fr-confus', 'confused', 1], ['fr-confuse', 'confused', 1], ['fr-melange', 'to mix', 1], ['fr-decouvre', 'discover', 1],
  ['fr-secogne', 'crash into/hit', 1], ['fr-contre', 'against', 1], ['fr-poli', 'polite', 1], ['fr-pasdesens', 'does it make sense?', 0], ['fr-serieux', 'serious', 1],
  ['fr-dechire', 'to cut/rip', 0], ['fr-rapide', 'quick/fast', 1], ['fr-parc', 'park', 1], ['fr-animatrice', 'woman broadcaster', 1],
  ['fr-animateur', 'men broadcaster', 1], ['fr-rat', 'rat', 1], ['fr-mysterieux', 'mysterious man', 1], ['fr-mysterieuse', 'mysterious woman', 1],
  ['fr-riz', 'rice', 1], ['fr-detective', 'detective', 1], ['fr-loupe', 'magnifieing glass', 1], ['fr-emission', 'TV show', 1], ['fr-criminel', 'criminal', 1],
  ['fr-criminelle', 'female criminal', 1], ['fr-montre', 'a watch', 1], ['fr-autour', 'around', 1], ['fr-quoi', 'what', 1],
  // Arrange list: labels from the sheet
  ['fr-trop', 'too much, full', 0], ['fr-message', 'message', 1], ['fr-secret', 'secret', 1], ['fr-secrete', 'secret', 1],
  ['fr-tiens', 'receive', 0], ['fr-enformede', 'shadow', 0], ['fr-interessant', 'interesting', 1], ['fr-interessante', 'interesting', 1],
  ['fr-proche', 'close to', 1], ['fr-puis', 'then', 1], ['fr-indice', 'clue', 1], ['fr-recoit', 'receive', 1], ['fr-interieur', 'the inside', 1],
  ['fr-direction', 'direction', 1], ['fr-sapproche', 'approches', 1], ['fr-seloigne', 'to leave', 0], ['fr-arrangefr', 'arrange', 1], ['fr-attrape', 'catches', 1],
];
ok(hers.length === WORDS.length, `checked ${hers.length} of her answers but there are ${WORDS.length} words`);
for (const [id, typed, want] of hers) ok(right(id, typed) === !!want, `her answer "${typed}" for ${BY[id].fr}: expected ${want ? 'right' : 'wrong'}`);
// typos and tricky ones
const more = [['fr-loupe', 'magnifying glas', 1], ['fr-felicitations', 'congradulations', 1], ['fr-detective', 'detectiv', 1], ['fr-rat', 'rice', 0], ['fr-riz', 'rat', 0],
  ['fr-gants', 'glovs', 1], ['fr-pain', 'brad', 1], ['fr-quoi', 'what?', 1], ['fr-mur', 'wal', 1], ['fr-parc', 'part', 0], ['fr-contre', 'around', 0],
  ['fr-pasdesens', 'makes no sense', 1], ['fr-pasdesens', "doesn't make sense", 1], ['fr-bec', 'gives a kiss', 1], ['fr-bec', 'kiss', 1],
  ['fr-quoi', '', 0], ['fr-quoi', '   ', 0], ['fr-rapide', 'fast/rice', 0], ['fr-rapide', 'quick/fast', 1], ['fr-trop', 'too much', 1], ['fr-trop', 'too', 1], ['fr-tiens', 'here you go', 1], ['fr-enformede', 'in the shape of', 1], ['fr-seloigne', 'moves away', 1], ['fr-sapproche', 'approaches', 1], ['fr-montre', 'watch', 1], ['fr-emission', 'show', 1]];
for (const [id, typed, want] of more) ok(right(id, typed) === !!want, `"${typed}" for ${BY[id].fr}: expected ${want ? 'right' : 'wrong'}`);

// 4. question sets: one question per word, options sane, perfect = full marks, wrong = 0
const answerRight = (it) => { if (it.type === 'write') it.resp = BY[it.id].en; else if (it.type === 'match') it.resp = Object.fromEntries(it.ids.map((id, i) => [i, id])); else it.resp = it.options.findIndex(o => o.correct); };
const answerWrong = (it) => { if (it.type === 'write') it.resp = 'banana'; else if (it.type === 'match') it.resp = Object.fromEntries(it.ids.map((id, i) => [i, it.ids[(i + 1) % it.ids.length]])); else it.resp = it.options.findIndex(o => !o.correct); };
const checkSet = (items, name, { needTypes } = {}) => {
  const asked = items.flatMap(it => it.type === 'match' ? it.ids : [it.id]);
  // a concept may appear twice only inside one matching board (nerveux + nerveuse together)
  const owner = {};
  items.forEach((it, k) => (it.type === 'match' ? it.ids : [it.id]).forEach(id => { const c = concept(id); if (owner[c] != null && owner[c] !== k && !(items[k].round || items[owner[c]].round)) ok(false, `${name}: ${BY[id].fr} appears in two questions`); owner[c] = owner[c] ?? k; }));
  for (const it of items) {
    if (it.options) {
      ok(it.options.length === 4, `${name}: ${it.options.length} options for ${BY[it.id].fr}`);
      ok(it.options.filter(o => o.correct).length === 1, `${name}: not exactly one right option`);
      ok(new Set(it.options.map(o => o.label)).size === it.options.length, `${name}: duplicate options for ${BY[it.id].fr}`);
      const optWords = it.options.filter(o => !o.correct).map(o => WORDS.find(w => (it.type === 'rev' ? w.fr : enLabel(w.id)) === o.label));
      ok(optWords.every(w => w && !items.some(x => x !== it && (x.type === 'match' ? x.ids : [x.id]).some(id => concept(id) === concept(w.id)) && !x.round)), `${name}: an option for ${BY[it.id].fr} is another question's answer`);
    }
    if (it.type === 'match') ok(new Set(it.ids.map(enLabel)).size === it.ids.length, `${name}: matching board has two identical English answers`);
  }
  items.forEach(answerRight); const g = I.pts(items); ok(g.pts === g.max && g.max > 0, `${name}: perfect answers scored ${g.pts}/${g.max}`);
  items.forEach(answerWrong); const g2 = I.pts(items); ok(g2.pts === 0, `${name}: wrong answers scored ${g2.pts}`);
};
for (const list of ['all', 'pique', 'serieux', 'quoi', 'arrange']) {
  const sizes = new Set();
  for (let n = 0; n < 1500; n++) {
    const t = I.makeTest(list); checkSet(t, `test ${list}`);
    const total = t.reduce((a, it) => a + (it.type === 'match' ? it.ids.length : 1), 0); sizes.add(total);
    ok(t[0].type === 'match' && t[0].ids.length >= 4, `test ${list}: matching board too small (${t[0].ids.length})`);
    ok(t.filter(x => x.type === 'write').length >= 6, `test ${list}: only ${t.filter(x => x.type === 'write').length} write questions`);
  }
  for (const kind of ['write', 'mc', 'rev', 'match', 'weak']) for (let n = 0; n < 400; n++) {
    const d = I.makeDrill(kind, list, kind === 'weak' ? I.wordsIn(list).slice(0, 5) : null); checkSet(d, `${kind} drill ${list}`);
    ok(d.length >= (kind === 'match' ? 1 : 5), `${kind} drill ${list}: only ${d.length} questions`);
  }
  console.log(`  ${list.padEnd(7)} practice test sizes: ${[...sizes].sort((a, b) => a - b).join(', ')} questions`);
}
// 5. coverage: every word gets asked across tests
const seen = new Set(); for (let n = 0; n < 300; n++) I.makeTest('all').forEach(it => (it.type === 'match' ? it.ids : [it.id]).forEach(id => seen.add(id)));
ok(seen.size === WORDS.length, `only ${seen.size}/${WORDS.length} words ever appear in practice tests`);
// 6. hearts
S.state.mastery = {}; S.record('fr-rat', true); ok(S.masteryLevel('fr-rat') === 1, '1 right = 1 heart');
S.record('fr-rat', true); S.record('fr-rat', true); S.record('fr-rat', false); ok(S.masteryLevel('fr-rat') === 2, '3 right then 1 wrong = 2 hearts');

console.log(fails ? `${fails} FAILURES` : `grading: all checks passed (${WORDS.length} words, every answer + ${WORDS.length}x${WORDS.length} cross-check, her ${hers.length} sheet answers, 6,000 tests, 8,000 drills)`);
process.exit(fails ? 1 : 0);
