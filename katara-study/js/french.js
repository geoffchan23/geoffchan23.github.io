// Katara's French vocabulary (PDL 1-5 & 6). Three lists, straight from her sheets.
// en: what we show as the answer. ok: other English answers that are also right.
// twin: the masculine/feminine partner (same English meaning).

export const LISTS = {
  pique: { name: 'Pique-nique', color: '#ff9eb8', food: 'croissant' },
  serieux: { name: 'Sérieux', color: '#8ec9ff', food: 'macaron' },
  quoi: { name: 'Quoi', color: '#7fd8be', food: 'bread' },
  arrange: { name: 'Arrange', color: '#c7b5ff', food: 'cupcake' },
};

const W = (id, list, fr, en, ok = [], extra = {}) => ({ id: 'fr-' + id, list, fr, en, ok, ...extra });

export const WORDS = [
  // ---- Pique-nique list ----
  W('depeche', 'pique', 'dépêche-toi!', 'hurry up!', ['hurry', 'hurry up', 'go faster', 'be quick']),
  W('gants', 'pique', 'gants', 'gloves', ['glove', 'mittens']),
  W('nerveux', 'pique', 'nerveux', 'nervous', ['nervous'], { g: 'm', twin: 'fr-nerveuse' }),
  W('nerveuse', 'pique', 'nerveuse', 'nervous', ['nervous'], { g: 'f', twin: 'fr-nerveux' }),
  W('felicitations', 'pique', 'Félicitations!', 'congratulations!', ['congrats', 'congratulation', 'well done']),
  W('vasy', 'pique', 'Vas-y!', 'go!', ['go ahead', 'get going', 'go for it', 'go on', 'come on', 'go']),
  W('menottes', 'pique', 'menottes', 'handcuffs', ['cuffs', 'handcuff']),
  W('patte', 'pique', 'patte', 'paw', ['paws', 'animal leg', 'leg', 'foot']),
  W('nestcepas', 'pique', "n'est-ce pas?", 'right?', ["isn't it", "isn't that right", "isn't that so", 'right', 'is it not', "aren't you", "don't you"]),
  W('epaule', 'pique', 'épaule', 'shoulder', []),
  W('prison', 'pique', 'prison', 'prison', ['jail']),
  W('pain', 'pique', 'pain', 'bread', []),
  W('jus', 'pique', 'jus de raisin', 'grape juice', []),
  W('impossible', 'pique', 'impossible', 'impossible', []),
  W('moitie', 'pique', 'la moitié', 'half', ['the half', 'a half']),
  W('piquenique', 'pique', 'pique-nique', 'picnic', []),
  // ---- Sérieux list ----
  W('remarque', 'serieux', 'remarque', 'notices', ['notice', 'observe', 'observes', 'remark', 'remarks', 'sees']),
  W('gratte', 'serieux', 'gratte', 'scratches', ['scratch']),
  W('vientde', 'serieux', 'vient de', 'has just', ['just', 'has just done', 'just did', 'have just']),
  W('mur', 'serieux', 'mur', 'wall', []),
  W('conversation', 'serieux', 'conversation', 'conversation', ['chat', 'talk']),
  W('bec', 'serieux', 'donne un bec', 'gives a kiss', ['give a kiss', 'kiss', 'kisses', 'gives a peck', 'give a peck', 'peck', 'gives a little kiss'],
    { note: 'In Québec French, "un bec" means a kiss (not a bird\'s beak).' }),
  W('suppose', 'serieux', 'est supposé de', 'is supposed to', ['supposed to', 'is meant to', 'should']),
  W('veutdire', 'serieux', 'ça veut dire', 'it means', ['that means', 'means', 'this means']),
  W('confus', 'serieux', 'confus', 'confused', [], { g: 'm', twin: 'fr-confuse' }),
  W('confuse', 'serieux', 'confuse', 'confused', [], { g: 'f', twin: 'fr-confus' }),
  W('melange', 'serieux', 'mélange', 'mixes', ['mix', 'mixes up', 'mix up', 'blends', 'blend', 'mixture']),
  W('decouvre', 'serieux', 'découvre', 'discovers', ['discover', 'finds out', 'find out', 'uncovers']),
  W('secogne', 'serieux', 'se cogne', 'bumps into', ['bump into', 'bumps', 'bump', 'crashes into', 'crash into', 'hits', 'hit', 'bangs into', 'knocks into', 'runs into']),
  W('contre', 'serieux', 'contre', 'against', []),
  W('poli', 'serieux', 'poli(e)', 'polite', []),
  W('pasdesens', 'serieux', "n'a pas de sens", "doesn't make sense", ['makes no sense', 'does not make sense', 'no sense', 'senseless', "it doesn't make sense", 'it makes no sense'],
    { note: '"N\'a pas de sens" is not a question: it means something makes NO sense.' }),
  W('serieux', 'serieux', 'sérieux', 'serious', []),
  // ---- Quoi list ----
  W('dechire', 'quoi', 'déchire', 'rips', ['rip', 'tears', 'tear', 'rips up', 'tears up', 'shreds']),
  W('rapide', 'quoi', 'rapide', 'fast', ['quick', 'rapid', 'speedy', 'quickly']),
  W('parc', 'quoi', 'parc', 'park', []),
  W('animatrice', 'quoi', 'animatrice', 'host', ['tv host', 'presenter', 'broadcaster', 'announcer', 'show host', 'hostess', 'emcee', 'mc', 'radio host'], { g: 'f', twin: 'fr-animateur' }),
  W('animateur', 'quoi', 'animateur', 'host', ['tv host', 'presenter', 'broadcaster', 'announcer', 'show host', 'emcee', 'mc', 'radio host'], { g: 'm', twin: 'fr-animatrice' }),
  W('rat', 'quoi', 'rat', 'rat', []),
  W('mysterieux', 'quoi', 'mystérieux', 'mysterious', [], { g: 'm', twin: 'fr-mysterieuse' }),
  W('mysterieuse', 'quoi', 'mystérieuse', 'mysterious', [], { g: 'f', twin: 'fr-mysterieux' }),
  W('riz', 'quoi', 'riz', 'rice', []),
  W('detective', 'quoi', 'détective', 'detective', []),
  W('loupe', 'quoi', 'loupe', 'magnifying glass', ['magnifier']),
  W('emission', 'quoi', 'émission', 'TV show', ['show', 'tv program', 'program', 'programme', 'broadcast', 'tv programme', 'television show']),
  W('criminel', 'quoi', 'criminel', 'criminal', [], { g: 'm', twin: 'fr-criminelle' }),
  W('criminelle', 'quoi', 'criminelle', 'criminal', [], { g: 'f', twin: 'fr-criminel' }),
  W('montre', 'quoi', 'montre', 'watch', ['wristwatch']),
  W('autour', 'quoi', 'autour de', 'around', []),
  W('quoi', 'quoi', 'quoi', 'what', []),
  // ---- Arrange list (Chat Angora, Pratique 1) ----
  W('trop', 'arrange', 'trop', 'too much', ['too', 'too many', 'too much of'], { note: '"Trop" means too / too much / too many. It does not mean "full" (that\'s "plein").' }),
  W('message', 'arrange', 'message', 'message', ['text']),
  W('secret', 'arrange', 'secret', 'secret', [], { g: 'm', twin: 'fr-secrete' }),
  W('secrete', 'arrange', 'secrète', 'secret', [], { g: 'f', twin: 'fr-secret' }),
  W('tiens', 'arrange', 'tiens', 'here!', ['here you go', 'here you are', 'here take this', 'take this', 'take it', 'here', 'hold this', 'hold'],
    { note: '"Tiens!" is what you say when you hand something to someone: "Here, take this!" It doesn\'t mean "receive" (that\'s "reçoit").' }),
  W('enformede', 'arrange', 'en forme de', 'shaped like', ['in the shape of', 'shape of', 'in the form of', 'the shape of', 'like the shape of'],
    { note: '"En forme de" means shaped like (e.g. un nuage en forme de chat = a cloud shaped like a cat). It doesn\'t mean "shadow" (that\'s "ombre").' }),
  W('interessant', 'arrange', 'intéressant', 'interesting', [], { g: 'm', twin: 'fr-interessante' }),
  W('interessante', 'arrange', 'intéressante', 'interesting', [], { g: 'f', twin: 'fr-interessant' }),
  W('proche', 'arrange', 'proche', 'close', ['near', 'close to', 'close by', 'nearby', 'near to']),
  W('puis', 'arrange', 'puis', 'then', ['next', 'and then', 'after that', 'afterwards']),
  W('indice', 'arrange', 'indice', 'clue', ['hint']),
  W('recoit', 'arrange', 'reçoit', 'receives', ['receive', 'gets', 'get']),
  W('interieur', 'arrange', "l'intérieur", 'the inside', ['inside', 'interior', 'the interior']),
  W('direction', 'arrange', 'direction', 'direction', []),
  W('sapproche', 'arrange', "s'approche", 'comes closer', ['approaches', 'approach', 'gets closer', 'comes near', 'moves closer', 'come closer', 'gets near', 'draws near'],
    { note: 'In English it\'s spelled "approaches" (one p, with -es): "approche" is the French spelling.' }),
  W('seloigne', 'arrange', "s'éloigne", 'moves away', ['move away', 'goes away', 'go away', 'walks away', 'gets farther away', 'gets further away', 'moves farther away', 'goes farther'],
    { note: '"S\'éloigne" means moves away / gets farther away (the opposite of "s\'approche"). "To leave" is "partir" or "quitter".' }),
  W('arrangefr', 'arrange', 'arrange', 'arranges', ['arrange', 'fixes', 'fix', 'sets up', 'set up', 'organizes', 'organize', 'sorts out', 'tidies', 'repairs']),
  W('attrape', 'arrange', 'attrape', 'catches', ['catch', 'grabs', 'grab', 'traps', 'captures']),
];
export const BY = Object.fromEntries(WORDS.map(w => [w.id, w]));
// Gender pairs count as one "concept" so they never give each other away
export const concept = (id) => { const w = BY[id]; return w.twin && w.g === 'f' ? w.twin : id; };
// English as displayed: gendered words get (m.) / (f.) like on her sheet
export const enLabel = (id) => { const w = BY[id]; return w.en + (w.g ? ` (${w.g}.)` : ''); };

/* ------------------------------------------------------------------ */
/* Checking a typed English answer                                     */
/* ------------------------------------------------------------------ */
const FILLER = /^(to|a|an|the|he|she|it|they|you|i)\s+/;
const GENDER = /\b(male|female|man|woman|men|women|boy|girl|masculine|feminine)\b/g;
export function norm(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[’`]/g, "'").replace(/\((m|f|m\.|f\.|adj|n|v)\)/g, ' ').replace(GENDER, ' ')
    .replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(FILLER, '').replace(FILLER, '').trim();
}
const squash = (s) => s.replace(/[ ']/g, '');
function forms(answer) {
  const n = norm(answer); const out = new Set([n]);
  const [first, ...rest] = n.split(' '); const tail = rest.length ? ' ' + rest.join(' ') : '';
  if (/(ches|shes|xes|sses)$/.test(first)) out.add(first.slice(0, -2) + tail);
  else if (first.endsWith('s') && first.length > 3) out.add(first.slice(0, -1) + tail);
  if (!first.endsWith('s')) { out.add(first + 's' + tail); if (/(ch|sh|x|ss)$/.test(first)) out.add(first + 'es' + tail); }
  out.add(n.replace(/n't/g, ' not').replace(/\s+/g, ' '));
  return [...out].filter(Boolean);
}
const ACCEPT = Object.fromEntries(WORDS.map(w => [w.id, [...new Set([w.en, ...w.ok].flatMap(forms))]]));
export const accepted = (id) => ACCEPT[id];
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
  return prev[n];
}
// How close counts as a typo. Short words: only a missing/extra letter or two swapped letters
// ("wal" for wall), never a changed letter ("part" is not "park").
function typoOK(p, a) {
  const d = lev(p, a);
  if (d === 0) return true;
  const len = a.length;
  if (len <= 5) {
    if (d !== 1) return isSwap(p, a);
    return p.length !== a.length || isSwap(p, a);
  }
  return d <= (len <= 8 ? 1 : 2);
}
const isSwap = (p, a) => { if (p.length !== a.length) return false; const diff = [...p].map((c, i) => (c !== a[i] ? i : -1)).filter(i => i >= 0); return diff.length === 2 && diff[1] === diff[0] + 1 && p[diff[0]] === a[diff[1]] && p[diff[1]] === a[diff[0]]; };
const NEG = /\b(not|no|never)\b|n't/;
const negates = (s) => NEG.test(s.replace(/n't/g, " not"));
const sameMeaning = (a, b) => a === b || BY[a].twin === b || norm(BY[a].en) === norm(BY[b].en);

// Is one typed part right for this word? -> 'exact' | 'typo' | null. Never accepts another word's meaning.
function judgePart(id, part) {
  const n = norm(part), p = squash(n); if (!p) return null;
  let best = Infinity, near = null;
  for (const a of ACCEPT[id]) { const d = lev(p, squash(a)); if (d < best) { best = d; near = a; } }
  if (best === 0) return 'exact';
  if (negates(n) !== negates(near)) return null; // "does it make sense" is not "doesn't make sense"
  if (!ACCEPT[id].some(a => typoOK(p, squash(a)) && negates(n) === negates(a))) return null;
  let other = Infinity;
  for (const w of WORDS) if (!sameMeaning(w.id, id)) for (const a of ACCEPT[w.id]) other = Math.min(other, lev(p, squash(a)));
  return best < other ? 'typo' : null;
}
const isOtherWord = (id, part) => { const p = squash(norm(part)); return !!p && WORDS.some(w => !sameMeaning(w.id, id) && ACCEPT[w.id].some(a => squash(a) === p)); };

// Typed answers can list options ("quick/fast"). Right only if every listed part is right.
export function checkWrite(id, typed) {
  const parts = String(typed || '').split(/\s*(?:\/|,|;|\bor\b)\s*/i).map(s => s.trim()).filter(Boolean);
  if (!parts.length) return { ok: false, blank: true };
  if (parts.some(p => isOtherWord(id, p))) return { ok: false, otherWord: true };
  const res = parts.map(p => judgePart(id, p));
  if (res.some(r => !r)) return { ok: false, partly: res.some(Boolean) }; // every listed answer must be right
  return { ok: true, exact: res.every(r => r === 'exact') };
}
