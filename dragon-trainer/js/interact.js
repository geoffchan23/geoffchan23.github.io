// Dragon Trainer — poke-able world: quirky interactions with (almost) everything,
// plus dragon powers that change the world for the rest of the day.
import { S, now, hatched, stage, dateKey, addCoins, addItem, addBond, questProgress, saveSoon } from './state.js';
import { ITEMS } from './data.js';

const pick = a => a[Math.floor(Math.random() * a.length)];
const chance = p => Math.random() < p;
const STAGE_POW = { hatchling: 0, youngling: 1, teen: 2, adult: 3, elder: 3 };

// --- per-day world state: S.world[key] = { date, kind }
export function objKey(mapId, o, i) { return `${mapId}:${o.s}:${i}`; }
export function worldState(key) { const w = S.world[key]; return w && w.date === dateKey() ? w.kind : null; }
function setState(key, kind) { S.world[key] = { date: dateKey(), kind }; saveSoon(); }
function onceToday(key, tag) { const k = `${key}|${tag}`; if (S.world[k]?.date === dateKey()) return false; S.world[k] = { date: dateKey(), kind: tag }; saveSoon(); return true; }

// ---------------------------------------------------------------- plain interactions (no dragon)
// Each returns { who, text, reward? } — `who` is the speaker shown in the speech bubble.
const LOOK = {
  oak: { label: 'Shake tree', run: k => chance(0.12) && onceToday(k, 'coin') ? coins(8, '🌳 Oak Tree', 'You shake the tree... a shiny coin falls on your head! Bonk!') : say('🌳 Oak Tree', pick(['You shake the tree. A squirrel shakes its fist at you.', 'Leaves rain down on you. You look very autumn-y now.', 'An acorn bonks you on the nose. Rude.', 'You hug the tree. The tree seems to like it.', 'A bird yells "TWEET!" which you\'re pretty sure was a bad word.'])) },
  appletree: { label: 'Shake tree', run: k => onceToday(k, 'apple') ? item('apple', 2, '🍎 Apple Tree', 'You shake the tree... two apples fall right into your arms!') : say('🍎 Apple Tree', pick(['No more apples today. The tree looks tired.', 'You shake it anyway. One very angry worm peeks out.', 'The tree has been shaken enough for one day. Let it rest!'])) },
  pine: { label: 'Sniff tree', run: () => say('🌲 Pine Tree', pick(['It smells like holidays.', 'A pinecone lands on your head. Thunk.', 'You get sap on your hands. Now everything is sticky. Forever.', 'Somewhere in the branches, an owl says "hoo." Then "HOO?"'])) },
  pine_small: { label: 'Sniff tree', run: () => say('🌲 Little Pine', pick(['A tiny tree! It\'s doing its best.', 'You decorate it with a leaf. Beautiful.', 'It\'s exactly as tall as a small goat.'])) },
  bush: { label: 'Search bush', run: k => chance(0.2) && onceToday(k, 'find') ? coins(5, '🌿 Bush', 'You rummage around and find a coin someone dropped!') : say('🌿 Bush', pick(['A hedgehog pops out, sneezes, and pops back in.', 'Just leaves. Leafy leaves.', 'Something in here is snoring.', 'You hide in the bush. You are now a ninja.'])) },
  boulder: { label: 'Push boulder', run: () => say('🪨 Boulder', pick(['You push with all your might. The boulder does not care.', 'You find a sleepy beetle under the edge. It waves.', 'It\'s the heaviest thing you\'ve ever touched. Maybe a dragon could move it...', 'You give it a name: Rocky. Rocky ignores you.'])) },
  rocks: { label: 'Look', run: k => chance(0.25) && onceToday(k, 'gem') ? item('amber', 1, '🪨 Rocks', 'Ooh! A shiny piece of amber was hiding between the rocks!') : say('🪨 Rocks', pick(['You stack three rocks. Art!', 'A crab scuttles out and pinches the air at you.', 'Just rocks. Very rocky rocks.'])) },
  barrel: { label: 'Peek inside', run: k => chance(0.18) && onceToday(k, 'fish') ? item('herring', 1, '🛢️ Barrel', 'It\'s full of pickled fish. You borrow one. Shh.') : say('🛢️ Barrel', pick(['It smells like old socks and pickles.', 'You knock. Something knocks back.', 'It\'s empty. Or is it? (It is.)', 'A note inside says: "Gerta\'s secret pickle stash. KEEP OUT."'])) },
  crate: { label: 'Open crate', run: k => onceToday(k, 'snack') ? item('apple', 1, '📦 Crate', 'The label says "DRAGON SNACKS - DO NOT OPEN". You open it. Apple!') : say('📦 Crate', pick(['It\'s nailed shut now. Someone noticed.', 'You hear munching inside. You decide not to ask.'])) },
  haystack: { label: 'Jump in hay', run: k => chance(0.25) && onceToday(k, 'needle') ? coins(10, '🌾 Haystack', 'You jump in and find... a needle! Ouch. And 10 coins! Not ouch.') : say('🌾 Haystack', pick(['You cannonball into the hay. A chicken flies out, very upset.', 'Hay in your hair. Hay in your shoes. Hay in places hay shouldn\'t be.', 'You make a hay angel. Gorgeous.', 'Achoo! Hay fever.'])) },
  well: { label: 'Make a wish (1🪙)', run: k => wish(k) },
  statue: { label: 'Rub for luck', run: k => onceToday(k, 'luck') ? coins(5, '🗿 Dragon Statue', 'You rub the statue\'s nose for luck. It\'s shiny from everyone rubbing it. +5 lucky coins!') : say('🗿 Dragon Statue', pick(['Did... did the statue just wink at you?', 'A plaque says: "To the first dragon of Emberhold. Good dragon."', 'A pigeon is sitting on its head like a hat.'])) },
  lamppost: { label: 'Look', run: () => say('🏮 Lamp Post', pick(['A moth is having the best night of its life.', 'You knock on it. "Ow," says nobody.', 'The lantern swings a little. Spooky!'])) },
  brazier: { label: 'Warm hands', run: () => say('🔥 Brazier', pick(['Ahh, toasty warm hands.', 'You roast a pretend marshmallow. Delicious pretend.', 'The fire crackles like it\'s laughing at a joke.'])) },
  bench: { label: 'Sit down', run: k => { if (hatched() && onceToday(k, 'rest')) { S.dragon.needs.energy = Math.min(100, S.dragon.needs.energy + 5); return say('🪑 Bench', 'You and your dragon sit and watch the clouds. Ahh. (+5 energy)'); } return say('🪑 Bench', pick(['You sit. Your legs say thank you.', 'Someone carved "LEIF WAS HERE" into the bench.', 'You sit so still a chicken sits next to you.'])); } },
  logs: { label: 'Look at logs', run: () => say('🪵 Firewood', pick(['A tidy stack of firewood. A fire dragon would LOVE this.', 'You count the logs. 14. Wait, 15. Wait...', 'A woodlouse family lives here. They wave all their legs.'])) },
  cart: { label: 'Look in cart', run: () => say('🛒 Cart', pick(['It\'s full of turnips. One turnip seems to be staring at you.', 'You give the cart a push. It squeaks like a mouse.', 'A sign says: "Free turnip with every turnip."'])) },
  signpost: { label: 'Read sign', run: () => say('🪧 Signpost', pick(['West: Whisperwood Forest. North: Thunder Cliffs. South: Wet.', 'Someone scribbled "DRAGONS RULE" on it.', 'One arrow just points down. Hmm.'])) },
  stump: { label: 'Count rings', run: () => say('🪵 Stump', pick(['You count the rings. This tree was 87 years old!', 'A mushroom is growing on it like a tiny hat.', 'Perfect sitting stump. 10/10.'])) },
  log: { label: 'Look inside', run: k => chance(0.3) && onceToday(k, 'shroom') ? item('mushroom', 1, '🪵 Hollow Log', 'You reach inside and find a mushroom! (and a spider, who keeps it.)') : say('🪵 Hollow Log', pick(['It\'s a tunnel! For very small people.', 'Echo! ...cho! ...ho!', 'A raccoon looks back at you. Neither of you blinks.'])) },
  flowers: { label: 'Smell flowers', run: k => chance(0.3) && onceToday(k, 'bee') ? say('🌸 Flowers', 'A bee lands on your nose. You stay VERY still. It leaves. Phew!') : say('🌸 Flowers', pick(['Mmm, smells like spring!', 'ACHOO! Bless you.', 'You tuck a flower behind your ear. Fancy.'])) },
  mushrooms: { label: 'Look', run: () => say('🍄 Mushrooms', pick(['Rule #1 of the forest: never eat a mystery mushroom.', 'One of them is giggling. Mushrooms don\'t giggle. Right?', 'They look like little red umbrellas for frogs.'])) },
  longship: { label: 'Look at ship', run: () => say('⛵ Longship', pick(['The captain isn\'t here. A seagull is steering.', 'You pretend to row. Heave! Ho!', 'The carved dragon head on the front looks a lot like your dragon...'])) },
  rowboat: { label: 'Look at boat', run: () => say('🚣 Rowboat', pick(['It has a tiny leak. And a tiny frog living in the leak.', 'Someone left a sandwich in here. Yesterday.', 'You sit in it on the sand. You are sailing. Sort of.'])) },
  nest: { label: 'Peek at nest', run: () => say('🪺 Dragon Nest', pick(['Wild dragon eggs! A huge mama dragon glares at you from the sky. You back away slowly.', 'The eggs are warm. You whisper "hi babies."', 'There\'s a lost sock in this nest. Dragons steal socks?!'])) },
  dummy: { label: 'Punch dummy', run: () => say('🥊 Training Dummy', pick(['POW! The dummy wobbles. You win!', 'You punch it. It swings back and boops you. Draw.', 'Someone drew a silly face on it. It looks like Chief Halvard.'])) },
  target: { label: 'Look', run: () => say('🎯 Target', pick(['There are arrows everywhere except the middle.', 'You throw a pinecone. Bullseye! (Nobody saw.)'])) },
  stumphouse: null, gemrock: null, gemrock_small: null,
};

// ---------------------------------------------------------------- dragon powers
// kind: what happens to the object for the rest of the day (drives visuals)
const POWERS = {
  fire: { verb: '🔥 Breathe fire', burn: ['haystack', 'logs', 'bush', 'dummy', 'target', 'stump', 'log', 'crate', 'cart', 'bench'], light: ['brazier', 'lamppost'], toast: ['appletree'] },
  water: { verb: '💧 Splash', douse: ['brazier', 'lamppost'], grow: ['flowers', 'bush', 'stump'], fill: ['well'] },
  nature: { verb: '🌿 Grow', grow: ['flowers', 'bush', 'stump', 'log', 'boulder', 'oak'], fruit: ['appletree'] },
  storm: { verb: '⚡ Zap', zap: ['lamppost', 'dummy', 'target', 'signpost', 'statue', 'barrel', 'well'] },
  frost: { verb: '❄️ Freeze', freeze: ['well', 'bench', 'barrel', 'cart', 'statue', 'flowers', 'brazier'] },
  stone: { verb: '💥 Smash', smash: ['boulder', 'rocks', 'crate', 'barrel', 'logs', 'dummy', 'stump', 'cart', 'bench'] },
  cloud: { verb: '🌬️ Big puff', blow: ['haystack', 'flowers', 'bush', 'oak', 'pine', 'signpost', 'cart', 'dummy'] },
  moth: { verb: '🌙 Moon glow', glow: ['lamppost', 'statue', 'well', 'flowers', 'nest', 'brazier'] },
  pixie: { verb: '✨ Prank', prank: ['statue', 'signpost', 'dummy', 'barrel', 'crate', 'cart', 'oak', 'longship'] },
  swamp: { verb: '🟤 Mud blast', mud: ['statue', 'bench', 'cart', 'signpost', 'dummy', 'barrel', 'well', 'longship'] },
};
// anyone strong enough can headbutt-smash these
const SMASHABLE = { crate: 2, barrel: 2, dummy: 1, logs: 2, boulder: 3, rocks: 2, stump: 3 };

export function dragonOptions(o) {
  if (!hatched()) return [];
  const d = S.dragon, P = POWERS[d.element], pow = STAGE_POW[stage().id];
  const out = [];
  if (P) for (const [kind, list] of Object.entries(P)) if (kind !== 'verb' && list.includes(o.s)) out.push({ kind, label: `${P.verb} (${d.name})`, need: kind === 'smash' ? (o.s === 'boulder' ? 2 : 1) : 0 });
  if (!out.some(x => x.kind === 'smash') && SMASHABLE[o.s] !== undefined) out.push({ kind: 'smash', label: `💪 Headbutt (${d.name})`, need: SMASHABLE[o.s], headbutt: true });
  return out.map(x => ({ ...x, pow }));
}

export function lookOption(o) { const L = LOOK[o.s]; return L ? { label: L.label, run: L.run } : null; }
export function canPoke(o) { return !o.action && (LOOK[o.s] || (hatched() && dragonOptions(o).length)); }
export function pokeLabel(o) { return LOOK[o.s]?.label || 'Look'; }

// Run a dragon power. Returns a result for the UI: { who, text, fx, kind }
export function useDragon(o, key, opt) {
  const d = S.dragon, name = d.name, cur = worldState(key);
  if (opt.pow < opt.need) {
    return { who: name, fx: 'bonk', text: pick([
      `${name} runs at the ${nice(o.s)}... BONK! ${name} bounces off and sits down, dizzy. Maybe when ${name} is bigger!`,
      `${name} tries really hard. Grrrr! ...Nothing happens. ${name} is still too little for this.`,
      `${name} gives it a tiny nudge with their nose. The ${nice(o.s)} wins this round.`]) };
  }
  if (cur && cur !== 'lit') return { who: name, text: `The ${nice(o.s)} has had enough dragon fun for today. It'll be back to normal tomorrow!` };
  addBond(1); questProgress('play');
  const k = opt.kind;
  const T = {
    burn: () => { setState(key, 'burnt'); return { fx: 'fire', text: pick([`${name} takes a deep breath... FWOOOSH! The ${nice(o.s)} is now a crispy, smoking pile. Oops!`, `${name} sneezes fire at the ${nice(o.s)}. It goes up in flames! The villagers sigh. Again?!`]) + reward(o, key, 'burn') }; },
    light: () => { setState(key, 'lit'); return { fx: 'fire', text: `${name} puffs a little flame and lights the ${nice(o.s)}. Cozy!` }; },
    toast: () => onceToday(key, 'baked') ? (addItem('apple', 3), { fx: 'fire', text: `${name} toasts the apple tree! Three warm baked apples drop down. Yum! 🍎🍎🍎` }) : { text: `No more apples to bake today.` },
    douse: () => { setState(key, 'doused'); return { fx: 'splash', text: `SPLOOSH! ${name} puts the ${nice(o.s)} out. Now it's soggy and sad.` }; },
    fill: () => onceToday(key, 'fill') ? (addCoins(3), { fx: 'splash', text: `${name} sprays water into the well. Something shiny floats up: 3 coins!` }) : { fx: 'splash', text: `The well is full to the brim. Glug.` },
    grow: () => { setState(key, 'grown'); return { fx: 'leaf', text: pick([`${name} wiggles... and the ${nice(o.s)} sprouts a burst of flowers and leaves!`, `Whoosh! The ${nice(o.s)} is suddenly covered in moss and blossoms.`]) + reward(o, key, 'grow') }; },
    fruit: () => onceToday(key, 'fruit') ? (addItem('apple', 4), { fx: 'leaf', text: `${name} makes the apple tree bloom super fast. FOUR apples! 🍎` }) : { text: `The tree is all grown out for today.` },
    zap: () => { setState(key, 'zapped'); return { fx: 'zap', text: pick([`ZZZAP! ${name} electrifies the ${nice(o.s)}. Its hair is standing up. Does it even have hair?`, `${name} zaps the ${nice(o.s)}. It sparkles and buzzes for the rest of the day!`]) + reward(o, key, 'zap') }; },
    freeze: () => { setState(key, 'frozen'); return { fx: 'ice', text: `${name} breathes a frosty puff. The ${nice(o.s)} is now a ${nice(o.s)}-sicle!` }; },
    smash: () => { setState(key, o.s === 'boulder' ? 'rubble' : 'smashed'); return { fx: 'smash', text: (opt.headbutt ? `${name} lowers their head and CHARGES! ` : `${name} winds up their tail and... `) + `CRUNCH! The ${nice(o.s)} is smashed to bits!` + reward(o, key, 'smash') }; },
    blow: () => { setState(key, 'blown'); return { fx: 'wind', text: pick([`${name} takes a huge breath and PUFFS. The ${nice(o.s)} goes flying everywhere!`, `WHOOOSH! ${name} blows the ${nice(o.s)} all over the village. Someone yells "MY HAT!"`]) + reward(o, key, 'blow') }; },
    glow: () => { setState(key, 'glowing'); return { fx: 'glow', text: `${name}'s eyes glow like the moon. The ${nice(o.s)} starts glowing too. Spooky-pretty!` }; },
    prank: () => { setState(key, 'pranked'); return { fx: 'sparkle', text: pick([`${name} giggles and sprinkles pixie dust. The ${nice(o.s)} turns bright PINK!`, `${name} pulls a prank: the ${nice(o.s)} is now covered in glitter. It will never be un-glittered.`]) }; },
    mud: () => { setState(key, 'muddy'); return { fx: 'mud', text: `${name} burps a big blob of mud. SPLAT! The ${nice(o.s)} is now very, very brown.` }; },
  };
  const r = (T[k] || (() => ({ text: `${name} sniffs the ${nice(o.s)}.` })))();
  return { who: name, kind: k, ...r };
}
function reward(o, key, kind) {
  if (!onceToday(key, 'loot')) return '';
  if (kind === 'smash' && (o.s === 'crate' || o.s === 'barrel')) { addCoins(12); return ' Inside: 12 coins!'; }
  if (kind === 'smash' && (o.s === 'boulder' || o.s === 'rocks')) { addItem(chance(0.3) ? 'sapphire' : 'amber', 1); return ' A gem was hidden inside!'; }
  if (kind === 'burn' && o.s === 'haystack') { addCoins(6); return ' A melted coin was hiding in there. Still counts!'; }
  if (kind === 'blow' && o.s === 'oak') { addItem('apple', 1); return ' An apple blows down too!'; }
  if (kind === 'grow' && o.s === 'bush') { addItem('berry', 3); return ' It grows 3 berries!'; }
  if (kind === 'zap' && o.s === 'barrel') { addItem('herring', 1); return ' A zapped fish jumps out. Lunch!'; }
  return '';
}
function nice(s) { return { lamppost: 'lamp post', appletree: 'apple tree', pine_small: 'little pine', logs: 'firewood', signpost: 'signpost', haystack: 'haystack' }[s] || s.replace(/_/g, ' '); }

// helpers for plain interactions
function say(who, text) { return { who, text }; }
function coins(n, who, text) { addCoins(n); return { who, text, coins: n }; }
function item(id, n, who, text) { addItem(id, n); return { who, text: text + ` (+${n} ${ITEMS[id].name})` }; }
function wish(key) {
  if (S.player.coins < 1) return say('🪣 Wishing Well', 'You don\'t have a coin to toss. The well looks disappointed.');
  addCoins(-1);
  const r = Math.random();
  if (r < 0.12) { addCoins(15); return { who: '🪣 Wishing Well', text: 'You toss a coin and make a wish... The well burps up 15 coins! WISH GRANTED!', coins: 15 }; }
  if (r < 0.3 && hatched()) { addBond(2); return say('🪣 Wishing Well', `You wish for ${S.dragon.name} to be happy forever. A warm breeze swirls around you both. 💛`); }
  return say('🪣 Wishing Well', pick(['Plink! ...You hear a tiny voice say "thank you!" from the bottom.', 'You wish for a pony. A frog jumps out instead. Close enough?', '"HELLOOOO!" you shout. "...ooo...ooo," says the well.', 'Splash! The bucket swings up and soaks you. Wish denied.']));
}
