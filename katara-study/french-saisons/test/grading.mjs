// Checks the content and the English-answer marker.
import { WORDS, SENTENCES, checkWrite } from '../content.js';
let fails = 0; const t = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
const W = (fr) => WORDS.find(w => w.fr === fr);
const right = [["l'automne", 'fall'], ["l'automne", 'Autumn'], ["l'automne", 'autum'], ['quatre-vingt-dix', '90'], ['quatre-vingt-dix', 'ninety'], ['voyelle', 'vowels'], ['devine', 'guess'], ['devine', 'he guesses'], ['souvent', 'often'], ['souvent', 'ofen'], ['le printemps', 'spring'], ["l'été", 'summer'], ["l'été", 'sumer'], ['cafétéria', 'cafateria'], ['mauvais (m.)', 'bad'], ['mauvaise (f.)', 'Bad'], ['branche', 'branch'], ["l'hiver", 'the winter'], ['saison', 'seasons'], ["l'automne", 'autumn / fall']];
for (const [fr, a] of right) t(checkWrite(W(fr), a).ok, `should accept ${a} for ${fr}`);
const wrong = [["l'hiver", 'summer'], ["l'été", 'winter'], ['le printemps', 'autumn'], ['saison', 'spring'], ['quatre-vingt-dix', '80'], ['quatre-vingt-dix', '70'], ['mauvais (m.)', 'good'], ['souvent', 'season'], ['devine', ''], ['voyelle', 'vow'], ['branche', 'brunch now'], ["l'hiver", 'winter or summer'], ['paragraphe', 'paragraph sentence'], ['saison', 'summer']];
for (const [fr, a] of wrong) t(!checkWrite(W(fr), a).ok, `should reject "${a}" for ${fr}`);
t(SENTENCES.filter(s => s.sheet).length === 14, '14 sheet sentences');
for (const s of SENTENCES) {
  t(s.s.split('___').length === 2, 'one blank: ' + s.s);
  t(s.w.length === 2 && !s.w.includes(s.a) && new Set(s.w).size === 2, 'choices: ' + s.s);
  t(s.en && s.en.length > 5, 'english: ' + s.s);
}
console.log(fails ? `${fails} grading failures` : 'grading OK');
process.exit(fails ? 1 : 0);
