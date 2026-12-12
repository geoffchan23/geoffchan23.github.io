// Katara's French words (PDL 10-27, Le Chat Angora) and her two question formats:
// A) "Associe les définitions avec les mots": write the English for the French word.
// B) "Pratique 2": pick the word that fits the sentence (three choices).

// en: the answer we show. ok: other English answers that are also right.
export const WORDS = [
  { fr: 'branche', en: 'branch', ok: ['tree branch', 'a branch', 'branches'] },
  { fr: 'quatre-vingt-dix', en: '90', ok: ['ninety', 'ninty'] },
  { fr: 'cafétéria', en: 'cafeteria', ok: ['the cafeteria', 'lunchroom', 'lunch room'] },
  { fr: 'voyelle', en: 'vowel', ok: ['vowels', 'a vowel'] },
  { fr: 'saison', en: 'season', ok: ['seasons', 'a season'] },
  { fr: 'le printemps', en: 'spring', ok: ['the spring', 'springtime'] },
  { fr: "l'été", en: 'summer', ok: ['the summer', 'summertime'] },
  { fr: "l'automne", en: 'autumn', ok: ['fall', 'the fall', 'the autumn'] },
  { fr: "l'hiver", en: 'winter', ok: ['the winter', 'wintertime'] },
  { fr: 'souvent', en: 'often', ok: ['frequently'] },
  { fr: 'paragraphe', en: 'paragraph', ok: ['a paragraph'] },
  { fr: 'devine', en: 'guesses', ok: ['guess', 'guesses'] },
  { fr: 'mauvais (m.)', en: 'bad', ok: [] },
  { fr: 'mauvaise (f.)', en: 'bad', ok: [] },
];

// Sentences. `sheet: true` = the exact sentences from her Pratique 2 page.
// a = right answer, w = the two wrong choices, en = what the sentence means, why = a short tip.
export const SENTENCES = [
  { sheet: true, n: 1, s: "Matthieu mange dans la ___ parce qu'il a vraiment faim.", a: 'cafétéria', w: ['branche', 'saison'], en: 'Matthieu eats in the cafeteria because he is really hungry.' },
  { sheet: true, n: 2, s: 'Le ___ vient après un long hiver.', a: 'printemps', w: ['automne', 'été'], en: 'Spring comes after a long winter.', why: 'The order is hiver → printemps → été → automne. After winter comes spring.' },
  { sheet: true, n: 3, s: "On aime être dehors pendant l'___. Il fait toujours chaud.", a: 'été', w: ['automne', 'printemps'], en: 'We like being outside during the summer. It is always hot.', why: 'Il fait toujours chaud = it is always hot: that\'s summer (l\'été).' },
  { sheet: true, n: 4, s: "L'idée de Thomas est ___. On peut le faire!", a: 'bonne', w: ['mauvaise', 'bon'], en: "Thomas's idea is good. We can do it!", why: 'Une idée is feminine, so "good" is bonne (not bon). And "we can do it!" means the idea is good, not bad.' },
  { sheet: true, n: 5, s: 'Gaston écrit un ___ sur la Deuxième Guerre mondiale.', a: 'paragraphe', w: ['devine', 'voyelle'], en: 'Gaston writes a paragraph about the Second World War.' },
  { sheet: true, n: 6, s: 'Le mot « eau » commence avec une ___.', a: 'voyelle', w: ['devine', 'paragraphe'], en: 'The word "eau" starts with a vowel.' },
  { sheet: true, n: 7, s: "Il fait du vent et frais en ___. L'hiver s'approche bientôt.", a: 'automne', w: ['été', 'printemps'], en: 'It is windy and cool in autumn. Winter is coming soon.', why: 'Windy and cool, and winter is coming next: that\'s autumn (l\'automne).' },
  { sheet: true, n: 8, s: "L'oiseau vole à la ___.", a: 'branche', w: ['cafétéria', 'saison'], en: 'The bird flies to the branch.' },
  { sheet: true, n: 9, s: 'Quatre fois vingt plus dix font ___.', a: 'quatre-vingt-dix', w: ['soixante-dix', 'quatre-vingts'], en: 'Four times twenty plus ten makes ninety.', why: '4 × 20 = 80 (quatre-vingts), + 10 = 90: quatre-vingt-dix.' },
  { sheet: true, n: 10, s: 'On ne peut pas jouer au soccer en ___. Il y a de la neige par terre.', a: 'hiver', w: ['automne', 'printemps'], en: "We can't play soccer in winter. There is snow on the ground.", why: 'Snow on the ground (de la neige) means winter: l\'hiver.' },
  { sheet: true, n: 11, s: 'Mon amie, Amélie, vient ___ à la maison.', a: 'souvent', w: ['mauvais', 'saison'], en: 'My friend Amélie often comes to the house.' },
  { sheet: true, n: 12, s: "Elle ___ l'objet dans la boîte.", a: 'devine', w: ['voyelle', 'paragraphe'], en: 'She guesses the object in the box.' },
  { sheet: true, n: 13, s: "J'aime toutes les ___ de l'année.", a: 'saison', w: ['branche', 'cafétéria'], en: 'I like all the seasons of the year.', why: 'Saison is the word. With "toutes les" (all the) you write it plural: toutes les saisons.' },
  { sheet: true, n: 14, s: 'Nous allons au restaurant, mais le repas est absolument ___.', a: 'mauvais', w: ['bon', 'cafétéria'], en: "We go to the restaurant, but the meal is absolutely bad.", why: '"Mais" (but) tells you something goes wrong: the meal is bad. Le repas is masculine, so: mauvais.' },
  // new practice sentences, same style
  { s: 'Au ___, les fleurs poussent et il pleut souvent.', a: 'printemps', w: ['hiver', 'été'], en: 'In spring, the flowers grow and it often rains.', why: 'Flowers growing: that\'s spring. Note: "au printemps" but "en été, en automne, en hiver".' },
  { s: 'Il fait très froid en ___.', a: 'hiver', w: ['été', 'printemps'], en: 'It is very cold in winter.' },
  { s: 'En ___, les feuilles tombent des arbres.', a: 'automne', w: ['été', 'printemps'], en: 'In autumn, the leaves fall from the trees.' },
  { s: "Pendant l'___, on va à la plage.", a: 'été', w: ['hiver', 'automne'], en: 'During the summer, we go to the beach.' },
  { s: "Le chat dort sur une ___ de l'arbre.", a: 'branche', w: ['saison', 'voyelle'], en: 'The cat sleeps on a branch of the tree.' },
  { s: '« A », « E », « I », « O » et « U » sont des ___.', a: 'voyelles', w: ['paragraphes', 'branches'], en: 'A, E, I, O and U are vowels.' },
  { s: 'Il y a quatre ___ dans une année.', a: 'saisons', w: ['branches', 'voyelles'], en: 'There are four seasons in a year.' },
  { s: 'Quatre-vingts plus dix font ___.', a: 'quatre-vingt-dix', w: ['soixante-dix', 'quatre-vingts'], en: 'Eighty plus ten makes ninety.', why: 'quatre-vingts = 80, quatre-vingt-dix = 90, soixante-dix = 70.' },
  { s: "Je mange mon dîner à la ___ de l'école.", a: 'cafétéria', w: ['branche', 'saison'], en: 'I eat my lunch in the school cafeteria.' },
  { s: "Le film est ___. Je n'aime pas ça!", a: 'mauvais', w: ['bon', 'souvent'], en: "The movie is bad. I don't like it!", why: 'Le film is masculine, and "I don\'t like it" means bad: mauvais.' },
  { s: "La pizza est ___! J'en veux encore.", a: 'bonne', w: ['bon', 'mauvaise'], en: 'The pizza is good! I want more.', why: 'La pizza is feminine, so: bonne.' },
  { s: 'Ce gâteau est ___! Miam!', a: 'bon', w: ['bonne', 'mauvais'], en: 'This cake is good! Yum!', why: 'Le gâteau is masculine, so: bon.' },
  { s: 'Cette idée est ___. Ça ne marche pas.', a: 'mauvaise', w: ['mauvais', 'bonne'], en: "This idea is bad. It doesn't work.", why: 'Une idée is feminine, so: mauvaise.' },
  { s: 'Je vais ___ au parc avec mon chien.', a: 'souvent', w: ['saison', 'mauvais'], en: 'I often go to the park with my dog.' },
  { s: 'Écris un ___ de cinq phrases sur ton animal.', a: 'paragraphe', w: ['voyelle', 'branche'], en: 'Write a paragraph of five sentences about your pet.' },
  { s: 'Mon frère ___ la réponse!', a: 'devine', w: ['branche', 'souvent'], en: 'My brother guesses the answer!' },
];

/* ---------- checking a typed English answer ---------- */
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/\((m|f)\.?\)/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()
  .replace(/^(to|a|an|the|he|she|it)\s+/, '');
const squash = (s) => norm(s).replace(/ /g, '');
const lev = (a, b) => { const m = a.length, n = b.length; let p = Array.from({ length: n + 1 }, (_, i) => i); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; };
const accepts = (w) => [w.en, ...w.ok].map(squash);
// right / typo / wrong. Never accepts a different word's meaning (e.g. "summer" for l'hiver).
export function checkWrite(w, typed) {
  const parts = String(typed || '').split(/\s*(?:\/|,|\bor\b)\s*/i).map(squash).filter(Boolean);
  if (!parts.length) return { ok: false };
  const others = WORDS.filter(x => x.en !== w.en).flatMap(accepts);
  let exact = true;
  for (const p of parts) {
    if (others.includes(p)) return { ok: false };
    if (accepts(w).includes(p)) continue;
    const best = Math.min(...accepts(w).map(a => lev(p, a)));
    const other = Math.min(...others.map(a => lev(p, a)));
    if (p.length >= 4 && best === 1 && best < other) { exact = false; continue; }
    return { ok: false };
  }
  return { ok: true, exact };
}

/* ---------- where each answer comes from (her photographed pages) ---------- */
// Boxes are fractions of the photo (x, y, w, h) around each line.
const V_Y = [215, 345, 465, 595, 720, 850, 980, 1105, 1235, 1365, 1495, 1615, 1745, 1870];
const P_BOX = [[385, 480], [488, 548], [552, 648], [640, 740], [750, 862], [862, 955], [960, 1070], [1062, 1160], [1150, 1245], [1258, 1365], [1368, 1455], [1490, 1600], [1608, 1725], [1728, 1885]];
export const PAGES = {
  vocab: { img: 'page-vocab.jpg', title: 'Vocabulary list: Associe les définitions avec les mots', w: 996, h: 1998,
    box: (n) => [0.03, (V_Y[n - 1] - 62) / 1998, 0.95, 124 / 1998] },
  pratique: { img: 'page-pratique2.jpg', title: 'PDL 10-27 Le Chat Angora Pratique 2 (p. 12)', w: 1506, h: 2000,
    box: (n) => { const [a, b] = P_BOX[n - 1]; const x0 = n >= 12 ? 330 : 190; return [x0 / 1506, a / 2000, (1430 - x0) / 1506, (b - a) / 2000]; } },
};
const VOCAB_OF = { printemps: 'le printemps', 'été': "l'été", automne: "l'automne", hiver: "l'hiver", saisons: 'saison', voyelles: 'voyelle', mauvais: 'mauvais (m.)', mauvaise: 'mauvaise (f.)' };
export const refWord = (w) => { const n = WORDS.indexOf(w) + 1; return { page: 'vocab', n, label: `Vocab list, line ${n}` }; };
export function refSentence(s) {
  if (s.sheet) return { page: 'pratique', n: s.n, label: `Pratique 2, p. 12, #${s.n}` };
  if (s.a === 'bon' || s.a === 'bonne') return { page: 'pratique', n: 4, label: 'Pratique 2, p. 12, #4 (bon / bonne)', extra: true };
  const w = WORDS.find(x => x.fr === (VOCAB_OF[s.a] || s.a));
  return { ...refWord(w), label: `Vocab list, line ${WORDS.indexOf(w) + 1} (${w.fr})`, extra: true };
}
