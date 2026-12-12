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
  { sheet: true, s: "Matthieu mange dans la ___ parce qu'il a vraiment faim.", a: 'cafétéria', w: ['branche', 'saison'], en: 'Matthieu eats in the cafeteria because he is really hungry.' },
  { sheet: true, s: 'Le ___ vient après un long hiver.', a: 'printemps', w: ['automne', 'été'], en: 'Spring comes after a long winter.', why: 'The order is hiver → printemps → été → automne. After winter comes spring.' },
  { sheet: true, s: "On aime être dehors pendant l'___. Il fait toujours chaud.", a: 'été', w: ['automne', 'printemps'], en: 'We like being outside during the summer. It is always hot.', why: 'Il fait toujours chaud = it is always hot: that\'s summer (l\'été).' },
  { sheet: true, s: "L'idée de Thomas est ___. On peut le faire!", a: 'bonne', w: ['mauvaise', 'bon'], en: "Thomas's idea is good. We can do it!", why: 'Une idée is feminine, so "good" is bonne (not bon). And "we can do it!" means the idea is good, not bad.' },
  { sheet: true, s: 'Gaston écrit un ___ sur la Deuxième Guerre mondiale.', a: 'paragraphe', w: ['devine', 'voyelle'], en: 'Gaston writes a paragraph about the Second World War.' },
  { sheet: true, s: 'Le mot « eau » commence avec une ___.', a: 'voyelle', w: ['devine', 'paragraphe'], en: 'The word "eau" starts with a vowel.' },
  { sheet: true, s: "Il fait du vent et frais en ___. L'hiver s'approche bientôt.", a: 'automne', w: ['été', 'printemps'], en: 'It is windy and cool in autumn. Winter is coming soon.', why: 'Windy and cool, and winter is coming next: that\'s autumn (l\'automne).' },
  { sheet: true, s: "L'oiseau vole à la ___.", a: 'branche', w: ['cafétéria', 'saison'], en: 'The bird flies to the branch.' },
  { sheet: true, s: 'Quatre fois vingt plus dix font ___.', a: 'quatre-vingt-dix', w: ['soixante-dix', 'quatre-vingts'], en: 'Four times twenty plus ten makes ninety.', why: '4 × 20 = 80 (quatre-vingts), + 10 = 90: quatre-vingt-dix.' },
  { sheet: true, s: 'On ne peut pas jouer au soccer en ___. Il y a de la neige par terre.', a: 'hiver', w: ['automne', 'printemps'], en: "We can't play soccer in winter. There is snow on the ground.", why: 'Snow on the ground (de la neige) means winter: l\'hiver.' },
  { sheet: true, s: 'Mon amie, Amélie, vient ___ à la maison.', a: 'souvent', w: ['mauvais', 'saison'], en: 'My friend Amélie often comes to the house.' },
  { sheet: true, s: "Elle ___ l'objet dans la boîte.", a: 'devine', w: ['voyelle', 'paragraphe'], en: 'She guesses the object in the box.' },
  { sheet: true, s: "J'aime toutes les ___ de l'année.", a: 'saisons', w: ['branches', 'cafétérias'], en: 'I like all the seasons of the year.' },
  { sheet: true, s: 'Nous allons au restaurant, mais le repas est absolument ___.', a: 'mauvais', w: ['bon', 'cafétéria'], en: "We go to the restaurant, but the meal is absolutely bad.", why: '"Mais" (but) tells you something goes wrong: the meal is bad. Le repas is masculine, so: mauvais.' },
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
