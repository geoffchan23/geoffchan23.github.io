// Dragon Trainer — villager chatter. Each NPC has a big pool of lines plus lines that react to
// what's happening (egg vs dragon age, time of day, season). Lines are dealt from a shuffled
// deck so they rarely repeat.
import { S, now, hatched, stage, ageDays } from './state.js';

const D = () => (S.dragon && S.dragon.name) || 'your dragon';
const POOLS = {
  chief: {
    any: [
      'Welcome to Emberhold, young trainer! Best village on the island. Also the only village on the island.',
      'Check the Job Board every day. Honest work earns honest coin!',
      'A dragon raised with love becomes a legend. A dragon raised on pickles becomes... gassy.',
      'When I was your age, I had a dragon named Biscuit. Biscuit ate my boots. Both pairs.',
      'My beard? Forty years of growing. And two years of a dragon sleeping in it.',
      'The Battle Arena opens when your dragon turns seven. Train hard!',
      'Don\'t tell anyone, but I\'m scared of chickens. They know things.',
      'Every morning I count the sheep. Every morning there\'s one extra. Nobody knows why.',
      'If you see a dragon eating the statue again, please tell me.',
      'In Emberhold we have three rules: be kind, be brave, and don\'t feed dragons after midnight. Actually that last one is fine.',
    ],
    egg: ['An egg! Keep it warm and it\'ll hatch soon. Talk to it. Eggs like gossip.', 'Truffles the pig is the BEST egg-warmer in the village. Ask her nicely!'],
    young: [`${'{d}'} is getting big! Have you tried the training grounds yet?`, 'Little dragons need lots of naps. And snacks. Mostly snacks.'],
    night: ['It\'s late, little trainer! Even dragons need sleep.', 'Look at all those stars. Some say each one is a dragon who became a Legend.'],
  },
  gerta: {
    any: [
      'Fresh food at the Market! Your dragon will thank you. Probably with a burp.',
      'Bring me berries and fish, and I\'ll pay you fair coin.',
      'Have you tried my honey buns? Even the Chief cries when he eats them. Happy tears!',
      'Every dragon has a favorite food. Experiment!',
      'My cat just stole a fish. Again. That\'s the third fish today. He\'s going to explode.',
      'Gem rocks up on Thunder Cliffs? I\'ll buy every gem you find!',
      'Someone keeps eating the apples off my display. I suspect a goat. A goat with WINGS.',
      'I once sold a pepper so spicy a fire dragon cried.',
    ],
    egg: ['Warm Stones help eggs hatch faster. Twelve coins! Only the finest rocks.'],
    night: ['We\'re closed! ...Okay, okay, what do you need?'],
  },
  knut: {
    any: [
      'The fish bite best at dawn and dusk... and a glowing eel comes out at night!',
      'Wait for the "!" then tap fast! Then tap even faster!',
      'I once caught a boot. Then I caught the matching boot. Best day of my life.',
      'The Golden Carp is real. I\'ve seen it. Twice. Okay, once. Maybe.',
      'When I was young, I fished with my bare hands. Now I fish with my bare patience.',
      'The sea is calm today. Too calm. Suspiciously calm.',
      'Did you know herring travel in giant schools? I bet they don\'t do homework though.',
    ],
    night: ['Shhh. The glow eels are coming out. Look at the water sparkle...'],
    winter: ['Brrr! Fish are slow in winter. So am I.'],
  },
  freya: {
    any: [
      'Whisperwood opens to dragons one year and older.',
      'Berry bushes grow back every couple of hours. Nature is generous!',
      'If you hear giggling in the forest, it\'s probably just a mushroom. Probably.',
      'I can track any animal. Except chickens. Chickens are chaos.',
      'Shh, I\'m practicing my sneaking. ...Oh, you saw me.',
      'Mossbeard lives in a tree stump in the forest. He\'s grumpy, but he gives good advice.',
    ],
    young: ['Take your dragon foraging. Dragons have amazing noses! Mostly for snacks.'],
  },
  ylva: {
    any: [
      'The Battle Arena opens for dragons 7 years and older!',
      'Every dragon type is strong against two other types. Learn them all!',
      'I\'m going to build flying goggles for DRAGONS. Tiny ones. So cute.',
      'Storm dragons are the fastest. Fact. Don\'t argue with me, I\'m wearing goggles.',
      'I crashed my glider into the Chief\'s roof last week. He was not amused.',
      'Speed training makes your dragon move first in battle. Zoom zoom!',
    ],
    teen: [`${'{d}'} looks STRONG! You should challenge the Bronze League!`],
  },
  hermit: {
    any: [
      'Shh... the forest is listening.',
      'At night the fireflies come out. Pretty, isn\'t it?',
      'Mushrooms pop up in a new spot every day. Never the same spot twice. Sneaky fungi.',
      'I\'ve lived in this stump for 40 years. The rent is very cheap.',
      'A frog told me a secret once. I\'ll never tell. ...It was about flies.',
      'Hmm? Oh, I wasn\'t asleep. I was resting my eyes. For three hours.',
    ],
  },
  miner: {
    any: [
      'Gem rocks shine again the next morning.',
      'Storm Crystals are super rare. Keep tapping!',
      'Wild dragons nest up here. Look up! ...Not too long, you\'ll get a stiff neck.',
      'My pickaxe is named Pointy. My other pickaxe is named Also Pointy.',
      'A big strong dragon could smash boulders, you know. Mine just naps on them.',
      'I found a rock shaped like the Chief\'s face once. I keep it under my bed.',
    ],
  },
  tailor: {
    any: [
      'Fashion is about being brave! And also matching socks.',
      'I\'m sewing new costumes: ninjas, knights, heroes. Come back soon!',
      'Dragon scales make the shiniest buttons. They grow back, don\'t worry!',
      'My measuring tape says you\'re exactly one adventurer tall.',
    ],
  },
};
const decks = {};
function deal(id, pool) {
  let d = decks[id];
  if (!d || !d.length) { d = decks[id] = [...pool].sort(() => Math.random() - 0.5); }
  return d.pop();
}
export function npcLine(id, fallback = []) {
  const P = POOLS[id]; if (!P) return fallback[Math.floor(Math.random() * fallback.length)] || '...';
  const h = new Date(now()).getHours(), m = new Date(now()).getMonth();
  const pool = [...P.any];
  if (!hatched() && P.egg) pool.push(...P.egg, ...P.egg);
  if (hatched() && ageDays() < 7 && P.young) pool.push(...P.young);
  if (hatched() && ageDays() >= 7 && P.teen) pool.push(...P.teen);
  if ((h >= 20 || h < 6) && P.night) pool.push(...P.night, ...P.night);
  if ((m === 11 || m <= 1) && P.winter) pool.push(...P.winter);
  const key = id + ':' + pool.length;
  return deal(key, pool).replace(/\{d\}/g, D());
}
