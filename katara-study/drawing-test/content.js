// Content for Katara's French practice test, in the real test's format:
// A) 5 sentences with a picture word bank, B) draw the sentence (half the marks),
// C) 5 sentences: choose between two words, D) multiple choice.
// Built from her vocabulary lists (Pique-nique, Sérieux, Quoi, Arrange).

// A) Fill the blank from a word bank with pictures. pic = picture key in pictures.js
export const BANK = [
  { w: 'gants', pic: 'gloves', s: "J'ai froid aux mains. Je mets mes ___.", en: 'My hands are cold. I put on my gloves.' },
  { w: 'loupe', pic: 'loupe', s: "Le détective regarde l'indice avec une ___.", en: 'The detective looks at the clue with a magnifying glass.' },
  { w: 'montre', pic: 'watch', s: "Quelle heure est-il? Regarde ta ___!", en: 'What time is it? Look at your watch!' },
  { w: 'pain', pic: 'bread', s: "Pour le pique-nique, j'apporte du ___ et du fromage.", en: "For the picnic, I'm bringing bread and cheese." },
  { w: 'riz', pic: 'rice', s: "Ce soir, on mange du poulet avec du ___.", en: "Tonight we're eating chicken with rice." },
  { w: 'jus de raisin', pic: 'juice', s: "J'ai soif. Je bois du ___.", en: "I'm thirsty. I'm drinking grape juice." },
  { w: 'menottes', pic: 'handcuffs', s: "Le policier met les ___ au criminel.", en: 'The police officer puts the handcuffs on the criminal.' },
  { w: 'patte', pic: 'paw', s: "Mon chien me donne la ___.", en: 'My dog gives me his paw.' },
  { w: 'mur', pic: 'wall', s: "Il y a une photo sur le ___.", en: 'There is a photo on the wall.' },
  { w: 'parc', pic: 'park', s: "Les enfants jouent au ___.", en: 'The children are playing at the park.' },
  { w: 'rat', pic: 'rat', s: "Il y a un ___ dans la cuisine!", en: 'There is a rat in the kitchen!' },
  { w: 'prison', pic: 'prison', s: "Le criminel va en ___.", en: 'The criminal goes to prison.' },
  { w: 'message', pic: 'message', s: "Maman m'envoie un ___ sur mon téléphone.", en: 'Mom sends me a message on my phone.' },
  { w: 'pique-nique', pic: 'picnic', s: "Il fait beau! On fait un ___ au parc.", en: "It's nice out! We're having a picnic at the park." },
  { w: 'détective', pic: 'detective', s: "Le ___ cherche des indices.", en: 'The detective is looking for clues.' },
  { w: 'indice', pic: 'clue', s: "Le détective trouve un ___ : une empreinte de pas!", en: 'The detective finds a clue: a footprint!' },
  { w: 'direction', pic: 'direction', s: "Le panneau montre la ___ du parc.", en: 'The sign shows the direction of the park.' },
  { w: 'épaule', pic: 'shoulder', s: "Le perroquet est sur mon ___.", en: 'The parrot is on my shoulder.' },
];

// B) Draw the sentence. Each rubric adds up to 5 points.
export const DRAW = [
  { s: "Le détective tient une loupe.", en: 'The detective is holding a magnifying glass.',
    rubric: [['A detective (a person; a hat or coat helps but is not needed)', 2], ['A magnifying glass', 2], ['The detective is holding it', 1]] },
  { s: "Il y a trop de pain sur la table.", en: 'There is too much bread on the table.',
    rubric: [['A table', 1], ['Bread', 2], ['Too much bread: lots of loaves or pieces (at least 3), more than you need', 2]] },
  { s: "Le rat mystérieux est près du mur.", en: 'The mysterious rat is near the wall.',
    rubric: [['A rat', 2], ['A wall', 2], ['The rat is near / next to the wall', 1]] },
  { s: "Le chat a des gants sur ses pattes.", en: 'The cat has gloves on its paws.',
    rubric: [['A cat', 2], ['Gloves', 2], ['The gloves are on its paws', 1]] },
  { s: "Les menottes sont à l'intérieur de la boîte.", en: 'The handcuffs are inside the box.',
    rubric: [['Handcuffs', 2], ['A box', 1], ['The handcuffs are inside the box', 2]] },
  { s: "La détective regarde sa montre dans le parc.", en: 'The detective (a woman) looks at her watch in the park.',
    rubric: [['A person (the detective)', 1], ['A watch, being looked at', 2], ['A park: trees, grass, a bench or similar', 2]] },
  { s: "Le criminel est dans la prison.", en: 'The criminal is in the prison.',
    rubric: [['A person (the criminal)', 1], ['A prison: bars, a cell', 2], ['The criminal is inside the prison', 2]] },
  { s: "On fait un pique-nique avec du riz et du jus de raisin.", en: "We're having a picnic with rice and grape juice.",
    rubric: [['A picnic: a blanket or basket, outdoors', 1], ['Rice', 2], ['Grape juice (purple drink)', 2]] },
  { s: "Le chien attrape la balle avec sa bouche.", en: 'The dog catches the ball with its mouth.',
    rubric: [['A dog', 2], ['A ball', 1], ['The dog is catching it in its mouth', 2]] },
  { s: "Le garçon s'éloigne de la maison.", en: 'The boy is moving away from the house.',
    rubric: [['A boy', 1], ['A house', 2], ['He is moving away from it (walking away, an arrow, or far from it)', 2]] },
  { s: "La fille s'approche du parc.", en: 'The girl is coming closer to the park.',
    rubric: [['A girl', 1], ['A park: trees, grass, a bench or similar', 2], ['She is coming toward it (walking toward it or an arrow)', 2]] },
  { s: "Il y a un message secret sous la table.", en: 'There is a secret message under the table.',
    rubric: [['A table', 1], ['A message: a note, letter or envelope (a "secret" or "shh" touch is a bonus)', 2], ['The message is under the table', 2]] },
  { s: "La moitié de la pizza est mangée.", en: 'Half of the pizza is eaten.',
    rubric: [['A pizza', 2], ['Half of it is gone / eaten', 3]] },
  { s: "Le perroquet est sur l'épaule de la fille.", en: "The parrot is on the girl's shoulder.",
    rubric: [['A girl', 1], ['A parrot (a bird)', 2], ["The bird is on her shoulder", 2]] },
];

// C) Choose between two words. a = the right one.
export const TWO = [
  { s: "Elle a peur. Elle est très (nerveux / nerveuse).", a: 'nerveuse', b: 'nerveux', why: "Elle is a girl, so it's the feminine form: nerveuse." },
  { s: "C'est une histoire très (intéressant / intéressante).", a: 'intéressante', b: 'intéressant', why: "Histoire is feminine (une histoire), so: intéressante." },
  { s: "Le code est (secret / secrète).", a: 'secret', b: 'secrète', why: 'Le code is masculine, so: secret.' },
  { s: "Il ne comprend pas. Il est (confus / confuse).", a: 'confus', b: 'confuse', why: 'Il is a boy, so the masculine form: confus.' },
  { s: "La voleuse est une (criminel / criminelle).", a: 'criminelle', b: 'criminel', why: 'La voleuse is a woman, so: criminelle.' },
  { s: "Le chat se gratte avec sa (patte / montre).", a: 'patte', b: 'montre', why: 'A cat scratches with its paw (patte). Une montre is a watch.' },
  { s: "Il fait froid. Je mets mes (gants / menottes).", a: 'gants', b: 'menottes', why: 'When it\'s cold you wear gloves (gants). Menottes are handcuffs.' },
  { s: "Le détective trouve un (indice / mur) sous le lit.", a: 'indice', b: 'mur', why: 'A detective finds a clue (indice). You can\'t find a wall under a bed!' },
  { s: "Pour ouvrir la porte, il (s'approche / s'éloigne) de la porte.", a: "s'approche", b: "s'éloigne", why: "To open the door you have to come closer (s'approche)." },
  { s: "Le loup a peur et (s'approche / s'éloigne) du feu.", a: "s'éloigne", b: "s'approche", why: "If you're scared of the fire, you move away (s'éloigne)." },
  { s: "(Dépêche-toi! / Félicitations!) Le bus part dans une minute!", a: 'Dépêche-toi!', b: 'Félicitations!', why: 'The bus is leaving: hurry up! (Dépêche-toi!)' },
  { s: "Tu as gagné le concours? (Félicitations! / Dépêche-toi!)", a: 'Félicitations!', b: 'Dépêche-toi!', why: 'You won: congratulations! (Félicitations!)' },
  { s: "Je ne peux pas manger tout ça. Il y a (trop / puis) de gâteau!", a: 'trop', b: 'puis', why: 'Too much cake: trop. Puis means then.' },
  { s: "Le facteur arrive et Julie (reçoit / déchire) une lettre.", a: 'reçoit', b: 'déchire', why: 'The mail carrier comes and Julie receives (reçoit) a letter.' },
  { s: "Le chat (déchire / remarque) le papier avec ses griffes.", a: 'déchire', b: 'remarque', why: 'Claws rip paper: déchire.' },
  { s: "Ce film est trop long. Il n'a pas de (sens / riz).", a: 'sens', b: 'riz', why: "N'a pas de sens = doesn't make sense. Riz is rice." },
  { s: "Le policier (attrape / gratte) le voleur.", a: 'attrape', b: 'gratte', why: 'The police officer catches (attrape) the thief.' },
  { s: "Tu viens au pique-nique, (n'est-ce pas? / quoi?)", a: "n'est-ce pas?", b: 'quoi?', why: "Asking someone to agree (you're coming, right?): n'est-ce pas?" },
];

// D) Multiple choice: what does it mean? (French word -> English)
export const MC = [
  ['dépêche-toi!', 'hurry up!'], ['gants', 'gloves'], ['nerveux', 'nervous'], ['Félicitations!', 'congratulations!'], ['Vas-y!', 'go! / go ahead!'],
  ['menottes', 'handcuffs'], ['patte', 'paw'], ["n'est-ce pas?", 'right? / isn\'t it?'], ['épaule', 'shoulder'], ['pain', 'bread'],
  ['jus de raisin', 'grape juice'], ['la moitié', 'half'], ['pique-nique', 'picnic'], ['remarque', 'notices'], ['gratte', 'scratches'],
  ['vient de', 'has just'], ['mur', 'wall'], ['donne un bec', 'gives a kiss'], ['est supposé de', 'is supposed to'], ['ça veut dire', 'it means'],
  ['confus', 'confused'], ['mélange', 'mixes'], ['découvre', 'discovers'], ['se cogne', 'bumps into'], ['contre', 'against'],
  ['poli', 'polite'], ["n'a pas de sens", "doesn't make sense"], ['sérieux', 'serious'], ['déchire', 'rips / tears'], ['rapide', 'fast'],
  ['parc', 'park'], ['animateur', 'host (TV or radio)'], ['mystérieux', 'mysterious'], ['riz', 'rice'], ['loupe', 'magnifying glass'],
  ['émission', 'TV show'], ['criminel', 'criminal'], ['montre', 'watch'], ['autour de', 'around'], ['quoi', 'what'],
  ['trop', 'too much'], ['tiens', 'here! / take this!'], ['en forme de', 'shaped like'], ['intéressant', 'interesting'], ['proche', 'close / near'],
  ['puis', 'then'], ['indice', 'clue'], ['reçoit', 'receives'], ["l'intérieur", 'the inside'], ["s'approche", 'comes closer'],
  ["s'éloigne", 'moves away'], ['arrange', 'arranges / fixes'], ['attrape', 'catches'], ['secret', 'secret'], ['message', 'message'],
];
