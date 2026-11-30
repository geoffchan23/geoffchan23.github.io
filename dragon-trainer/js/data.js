// Dragon Trainer — static game data (balance lives here).

export const DAY_MS = 86400000;
export const HOUR_MS = 3600000;
export const MIN_MS = 60000;

export const EGG_SECONDS = 600;           // base hatch time: 10 minutes (about 5 with every speed-up)
export const LIFESPAN_DAYS = 30;          // 1 real day = 1 dragon year

export const ELEMENT_INFO = {
  fire:   { name: 'Fire',   icon: '🔥', color: '#ff6b3d', beats: ['nature', 'frost'], desc: 'A grumpy, lazy chonk. Hits hard.', fav: 'pepper',   base: { hp: 44, atk: 14, def: 11, spd: 9 },  starter: 'ember' },
  water:  { name: 'Water',  icon: '💧', color: '#3db4ff', beats: ['fire', 'stone'],   desc: 'A wide-eyed noodle. Calm and steady.', fav: 'fish', base: { hp: 44, atk: 12, def: 12, spd: 12 }, starter: 'bubble' },
  nature: { name: 'Nature', icon: '🌿', color: '#5cc85a', beats: ['water', 'stone'],  desc: 'A mossy loaf. Gentle, with tons of HP.', fav: 'apple', base: { hp: 52, atk: 11, def: 13, spd: 8 }, starter: 'leaf' },
  storm:  { name: 'Storm',  icon: '⚡', color: '#a77bff', beats: ['water', 'swamp'],  desc: 'A frazzled fluffball. Super fast!', fav: 'honeybun', base: { hp: 38, atk: 13, def: 9, spd: 16 }, starter: 'spark' },
  frost:  { name: 'Frost',  icon: '❄️', color: '#8fd8ff', beats: ['nature', 'cloud'], desc: 'A dopey snowball. Tough and cuddly.', fav: 'fish', base: { hp: 48, atk: 12, def: 13, spd: 9 }, starter: 'snowball' },
  stone:  { name: 'Stone',  icon: '🪨', color: '#a08a6a', beats: ['fire', 'storm'],   desc: 'A grumpy rock rhino. Rock-hard defense.', fav: 'mutton', base: { hp: 46, atk: 12, def: 16, spd: 6 }, starter: 'pebble' },
  cloud:  { name: 'Cloud',  icon: '☁️', color: '#b9e0ff', beats: ['moth', 'pixie'],   desc: 'A dreamy floater. Quick and slippery.', fav: 'honeybun', base: { hp: 40, atk: 12, def: 10, spd: 15 }, starter: 'gust' },
  moth:   { name: 'Moon',   icon: '🌙', color: '#6a5ad9', beats: ['pixie', 'storm'],  desc: 'A shy moon moth. Tricky night magic.', fav: 'berry', base: { hp: 42, atk: 13, def: 11, spd: 12 }, starter: 'moondust' },
  pixie:  { name: 'Pixie',  icon: '🌸', color: '#ff9ec4', beats: ['swamp', 'frost'],  desc: 'A winking prankster. Fast and sneaky.', fav: 'candy', base: { hp: 38, atk: 14, def: 9, spd: 14 }, starter: 'petal' },
  swamp:  { name: 'Swamp',  icon: '🐸', color: '#7a9a3a', beats: ['moth', 'cloud'],   desc: 'A lazy bog lounger. Hard to knock down.', fav: 'mushroom', base: { hp: 54, atk: 11, def: 12, spd: 7 }, starter: 'mud' },
};

export function typeMult(attackEl, defendEl) {
  if (!attackEl || attackEl === 'normal' || !defendEl) return 1;
  if (ELEMENT_INFO[attackEl]?.beats.includes(defendEl)) return 1.5;
  if (ELEMENT_INFO[defendEl]?.beats.includes(attackEl)) return 0.67;
  return 1;
}
export function weakTo(el) { return Object.keys(ELEMENT_INFO).filter(k => ELEMENT_INFO[k].beats.includes(el)); }

// Life stages by age in days (= dragon years)
export const STAGE_TABLE = [
  { id: 'hatchling', name: 'Hatchling', from: 0,  mult: 0.45 },
  { id: 'youngling', name: 'Youngling', from: 2,  mult: 0.62 },
  { id: 'teen',      name: 'Teen',      from: 7,  mult: 0.82 },
  { id: 'adult',     name: 'Adult',     from: 14, mult: 1.0 },
  { id: 'elder',     name: 'Elder',     from: 24, mult: 1.06 },
];
export function stageForAge(days) {
  let s = STAGE_TABLE[0];
  for (const st of STAGE_TABLE) if (days >= st.from) s = st;
  return s;
}

// Progressive unlocks. `day` = dragon age in days needed.
export const UNLOCKS = [
  { id: 'market',   day: 0,  name: 'Market',            icon: '🧺', desc: 'Buy food for your dragon.' },
  { id: 'docks',    day: 0,  name: 'Fishing Docks',     icon: '🎣', desc: 'Catch fish to sell or feed.' },
  { id: 'jobs',     day: 0,  name: 'Job Board',         icon: '📜', desc: 'Daily jobs for coins.' },
  { id: 'walks',    day: 0,  name: 'Dragon Walks',      icon: '🐾', desc: 'Your dragon follows you around town!', needsHatch: true },
  { id: 'forest',   day: 1,  name: 'Whisperwood Forest',icon: '🌲', desc: 'Forage berries & mushrooms.' },
  { id: 'tailor',   day: 1,  name: 'Tailor',            icon: '🧵', desc: 'New hats and outfits.' },
  { id: 'training', day: 2,  name: 'Training Grounds',  icon: '🎯', desc: 'Train your dragon\'s stats.' },
  { id: 'carpenter',day: 2,  name: 'Carpenter',         icon: '🔨', desc: 'Upgrade your home.' },
  { id: 'sage',     day: 3,  name: 'Sage\'s Scroll Hut',icon: '📖', desc: 'Learn new battle moves.' },
  { id: 'spar',     day: 3,  name: 'Practice Sparring', icon: '🪵', desc: 'Practice battles at the Training Grounds.' },
  { id: 'cliffs',   day: 4,  name: 'Thunder Cliffs',    icon: '⛰️', desc: 'Your dragon can fly you up the cliffs! Mine gems.' },
  { id: 'arena',    day: 7,  name: 'Battle Arena',      icon: '🏟️', desc: 'Battle other dragons! Bronze League.' },
  { id: 'silver',   day: 12, name: 'Silver League',     icon: '🥈', desc: 'Tougher arena battles.' },
  { id: 'gold',     day: 18, name: 'Gold League',       icon: '🥇', desc: 'The best trainers on the island.' },
  { id: 'champion', day: 24, name: 'Champion Match',    icon: '👑', desc: 'Face the Island Champion.' },
];

// ---------------- Items ----------------
// effect keys: hunger, fun, energy, clean, cure, xp
export const ITEMS = {
  apple:    { name: 'Apple',          icon: '🍎', type: 'food', price: 6,  sell: 2,  day: 0, effect: { hunger: 12, fun: 3 } },
  fish:     { name: 'Fish Snack',     icon: '🐟', type: 'food', price: 8,  sell: 3,  day: 0, effect: { hunger: 20 } },
  chicken:  { name: 'Roast Chicken',  icon: '🍗', type: 'food', price: 18, sell: 6,  day: 0, effect: { hunger: 40, energy: 5 } },
  honeybun: { name: 'Honey Bun',      icon: '🍯', type: 'food', price: 22, sell: 7,  day: 1, effect: { hunger: 25, fun: 15 } },
  dragonnip:{ name: 'Dragon-nip',     icon: '🌿', type: 'food', price: 15, sell: 5,  day: 1, effect: { fun: 30 } },
  mutton:   { name: 'Mutton Feast',   icon: '🍖', type: 'food', price: 40, sell: 12, day: 3, effect: { hunger: 70, energy: 15 } },
  pepper:   { name: 'Fire Pepper',    icon: '🌶️', type: 'food', price: 28, sell: 9,  day: 4, effect: { energy: 35, hunger: 5 } },
  herbs:    { name: 'Healing Herbs',  icon: '🌱', type: 'medicine', price: 25, sell: 8, day: 0, effect: { cure: 1, energy: 10 } },
  stones:   { name: 'Warm Stones',    icon: '🪨', type: 'egg',  price: 12, sell: 0,  day: 0, egg: true, desc: 'Tuck around the egg: hatch 1 minute sooner.' },
  candy:    { name: 'Sky Candy',      icon: '🍬', type: 'food', price: 60, sell: 20, day: 7, effect: { xp: 60, fun: 20 } },
  // Forage / catch items (sell only, some edible)
  berry:    { name: 'Wild Berries',   icon: '🫐', type: 'food', price: 0, sell: 4,  effect: { hunger: 8, fun: 4 }, forage: true },
  mushroom: { name: 'Mushroom',       icon: '🍄', type: 'food', price: 0, sell: 8,  effect: { hunger: 10 }, forage: true },
  minnow:   { name: 'Minnow',         icon: '🐟', type: 'food', price: 0, sell: 5,  effect: { hunger: 10 }, fishItem: true },
  herring:  { name: 'Herring',        icon: '🐠', type: 'food', price: 0, sell: 12, effect: { hunger: 22 }, fishItem: true },
  salmon:   { name: 'Salmon',         icon: '🍣', type: 'food', price: 0, sell: 25, effect: { hunger: 40, fun: 5 }, fishItem: true },
  eel:      { name: 'Glow Eel',       icon: '🪱', type: 'food', price: 0, sell: 40, effect: { hunger: 30, energy: 20 }, fishItem: true },
  goldcarp: { name: 'Golden Carp',    icon: '✨', type: 'treasure', price: 0, sell: 120, fishItem: true },
  boot:     { name: 'Old Boot',       icon: '🥾', type: 'junk', price: 0, sell: 1, fishItem: true },
  amber:    { name: 'Amber',          icon: '🟠', type: 'gem', price: 0, sell: 30 },
  sapphire: { name: 'Sapphire',       icon: '🔷', type: 'gem', price: 0, sell: 60 },
  emerald:  { name: 'Emerald',        icon: '🟩', type: 'gem', price: 0, sell: 90 },
  ruby:     { name: 'Ruby',           icon: '🔴', type: 'gem', price: 0, sell: 150 },
  stormglass:{ name: 'Storm Crystal', icon: '💎', type: 'gem', price: 0, sell: 300 },
};
export const MARKET_STOCK = ['apple', 'fish', 'chicken', 'honeybun', 'dragonnip', 'mutton', 'pepper', 'herbs', 'stones', 'candy'];

export const FISH_TABLE = [
  { id: 'boot', w: 8 }, { id: 'minnow', w: 40 }, { id: 'herring', w: 28 }, { id: 'salmon', w: 14 },
  { id: 'eel', w: 7, night: true }, { id: 'goldcarp', w: 3 },
];
export const GEM_TABLE = [
  { id: 'amber', w: 45 }, { id: 'sapphire', w: 28 }, { id: 'emerald', w: 16 }, { id: 'ruby', w: 9 }, { id: 'stormglass', w: 2 },
];

// ---------------- Moves ----------------
// effect: atkUp, defUp, spdUp, heal, defDown, atkDown, burn, stun. cd = cooldown turns after use.
export const MOVES = {
  tackle:    { name: 'Tackle',        el: 'normal', power: 35, acc: 95, price: 0,    day: 0,  desc: 'A bouncy body slam.' },
  growl:     { name: 'Cute Growl',    el: 'normal', power: 0,  acc: 100, price: 0,   day: 0,  effect: 'atkDown', desc: 'So cute the foe\'s attack drops.' },
  ember:     { name: 'Ember',         el: 'fire',   power: 40, acc: 100, price: 0,   day: 0,  desc: 'A puff of sparks.' },
  bubble:    { name: 'Bubble Splash', el: 'water',  power: 40, acc: 100, price: 0,   day: 0,  desc: 'A spray of bubbles.' },
  leaf:      { name: 'Leaf Toss',     el: 'nature', power: 40, acc: 100, price: 0,   day: 0,  desc: 'Whirling sharp leaves.' },
  spark:     { name: 'Spark',         el: 'storm',  power: 40, acc: 100, price: 0,   day: 0,  desc: 'A little zap!' },

  roar:      { name: 'Mighty Roar',   el: 'normal', power: 0,  acc: 100, price: 150, day: 3,  effect: 'atkUp', desc: 'Raises your attack.' },
  shield:    { name: 'Wing Shield',   el: 'normal', power: 0,  acc: 100, price: 150, day: 3,  effect: 'defUp', desc: 'Raises your defense.' },
  headbutt:  { name: 'Headbutt',      el: 'normal', power: 55, acc: 88,  price: 220, day: 3,  desc: 'Horns first!' },
  nap:       { name: 'Power Nap',     el: 'normal', power: 0,  acc: 100, price: 300, day: 5,  effect: 'heal', cd: 3, desc: 'Heal 35% HP.' },
  skydive:   { name: 'Sky Dive',      el: 'normal', power: 80, acc: 85,  price: 650, day: 7,  cd: 2, desc: 'Fly up, crash down!' },
  tailspin:  { name: 'Tail Spin',     el: 'normal', power: 30, acc: 100, price: 400, day: 5,  effect: 'defDown', desc: 'Lowers foe defense.' },

  flame:     { name: 'Flame Burst',   el: 'fire',   power: 60, acc: 92,  price: 350, day: 3,  effect: 'burn', chance: 25, desc: 'May burn the foe.' },
  inferno:   { name: 'Inferno',       el: 'fire',   power: 95, acc: 82,  price: 1200, day: 10, cd: 2, desc: 'A raging firestorm.' },
  warmth:    { name: 'Hearth Glow',   el: 'fire',   power: 0,  acc: 100, price: 500, day: 7,  effect: 'heal', cd: 3, desc: 'Warm glow heals 35% HP.' },

  tide:      { name: 'Tidal Wave',    el: 'water',  power: 60, acc: 92,  price: 350, day: 3,  effect: 'spdDown', chance: 30, desc: 'May slow the foe.' },
  hydro:     { name: 'Hydro Cannon',  el: 'water',  power: 95, acc: 82,  price: 1200, day: 10, cd: 2, desc: 'A blast of sea water.' },
  rain:      { name: 'Healing Rain',  el: 'water',  power: 0,  acc: 100, price: 500, day: 7,  effect: 'heal', cd: 3, desc: 'Soothing rain heals 35% HP.' },

  vine:      { name: 'Vine Snare',    el: 'nature', power: 55, acc: 92,  price: 350, day: 3,  effect: 'stun', chance: 25, desc: 'May tangle the foe.' },
  thorns:    { name: 'Thorn Storm',   el: 'nature', power: 95, acc: 82,  price: 1200, day: 10, cd: 2, desc: 'A tornado of thorns.' },
  bloom:     { name: 'Sun Bloom',     el: 'nature', power: 0,  acc: 100, price: 500, day: 7,  effect: 'heal', cd: 3, desc: 'Sunshine heals 35% HP.' },

  fang:      { name: 'Thunder Fang',  el: 'storm',  power: 55, acc: 92,  price: 350, day: 3,  effect: 'stun', chance: 25, desc: 'May stun the foe.' },
  bolt:      { name: 'Lightning Bolt',el: 'storm',  power: 95, acc: 82,  price: 1200, day: 10, cd: 2, desc: 'Crack! A mighty bolt.' },
  static:    { name: 'Static Charge', el: 'storm',  power: 0,  acc: 100, price: 400, day: 5,  effect: 'spdUp', desc: 'Raises your speed.' },
  snowball:  { name: 'Snowball',      el: 'frost',  power: 40, acc: 100, price: 0,    day: 0,  desc: 'A fluffy snowball to the face.' },
  icicle:    { name: 'Icicle Drop',   el: 'frost',  power: 55, acc: 92,  price: 350,  day: 3,  effect: 'spdDown', chance: 30, desc: 'May freeze the foe slow.' },
  blizzard:  { name: 'Blizzard',      el: 'frost',  power: 95, acc: 82,  price: 1200, day: 10, cd: 2, desc: 'A howling snowstorm.' },
  igloo:     { name: 'Igloo Hug',     el: 'frost',  power: 0,  acc: 100, price: 500,  day: 7,  effect: 'defUp', desc: 'Builds an icy shell. Raises defense.' },
  pebble:    { name: 'Pebble Toss',   el: 'stone',  power: 40, acc: 100, price: 0,    day: 0,  desc: 'Bonk! A little rock.' },
  rockslide: { name: 'Rock Slide',    el: 'stone',  power: 60, acc: 90,  price: 350,  day: 3,  effect: 'stun', chance: 20, desc: 'May stun the foe.' },
  boulder:   { name: 'Boulder Smash', el: 'stone',  power: 95, acc: 82,  price: 1200, day: 10, cd: 2, desc: 'Tail club SMASH.' },
  gust:      { name: 'Gust',          el: 'cloud',  power: 40, acc: 100, price: 0,    day: 0,  desc: 'A puff of wind.' },
  mist:      { name: 'Misty Nap',     el: 'cloud',  power: 0,  acc: 100, price: 500,  day: 7,  effect: 'heal', cd: 3, desc: 'Floats off to heal 35% HP.' },
  tornado:   { name: 'Tornado',       el: 'cloud',  power: 95, acc: 82,  price: 1200, day: 10, cd: 2, desc: 'A spinning twister.' },
  breeze:    { name: 'Tail Breeze',   el: 'cloud',  power: 55, acc: 95,  price: 350,  day: 3,  effect: 'defDown', chance: 30, desc: 'May lower foe defense.' },
  moondust:  { name: 'Moon Dust',     el: 'moth',   power: 40, acc: 100, price: 0,    day: 0,  desc: 'Sparkly wing dust.' },
  glare:     { name: 'Lantern Glare', el: 'moth',   power: 55, acc: 92,  price: 350,  day: 3,  effect: 'stun', chance: 25, desc: 'Big glowing eyes. May stun.' },
  moonbeam:  { name: 'Moonbeam',      el: 'moth',   power: 95, acc: 82,  price: 1200, day: 10, cd: 2, desc: 'A beam of pure moonlight.' },
  petal:     { name: 'Petal Pop',     el: 'pixie',  power: 40, acc: 100, price: 0,    day: 0,  desc: 'Pop! A burst of petals.' },
  prank:     { name: 'Prank',         el: 'pixie',  power: 50, acc: 95,  price: 350,  day: 3,  effect: 'atkDown', chance: 40, desc: 'A sneaky trick. May lower attack.' },
  pixiedust: { name: 'Pixie Dust',    el: 'pixie',  power: 0,  acc: 100, price: 500,  day: 7,  effect: 'heal', cd: 3, desc: 'Magic sparkles heal 35% HP.' },
  starburst: { name: 'Starburst',     el: 'pixie',  power: 95, acc: 82,  price: 1200, day: 10, cd: 2, desc: 'A dazzling burst of stars.' },
  mud:       { name: 'Mud Splat',     el: 'swamp',  power: 40, acc: 100, price: 0,    day: 0,  desc: 'Splat!' },
  bog:       { name: 'Bog Trap',      el: 'swamp',  power: 55, acc: 92,  price: 350,  day: 3,  effect: 'spdDown', chance: 40, desc: 'Sticky mud. May slow the foe.' },
  gas:       { name: 'Swamp Burp',    el: 'swamp',  power: 95, acc: 82,  price: 1200, day: 10, cd: 2, desc: 'An enormous stinky burp.' },
};
export const STARTER_MOVES = Object.fromEntries(Object.entries({ fire: 'ember', water: 'bubble', nature: 'leaf', storm: 'spark', frost: 'snowball', stone: 'pebble', cloud: 'gust', moth: 'moondust', pixie: 'petal', swamp: 'mud' }).map(([k, m]) => [k, ['tackle', m]]));

// ---------------- Home upgrades ----------------
export const UPGRADES = {
  toybox:    { name: 'Toy Box',       icon: '🧸', price: 120,  day: 2, desc: 'Toys make play time extra fun (+50% fun from Play).' },
  chest:     { name: 'Treasure Chest',icon: '🧰', price: 300,  day: 2, desc: 'Hoard holds 250 coins and fills at 15/hour.', hoard: 1 },
  nest:      { name: 'Feather Nest',  icon: '🪶', price: 350,  day: 2, desc: 'Cozier sleep: energy refills 50% faster.' },
  fireplace: { name: 'Fireplace',     icon: '🔥', price: 500,  day: 3, desc: 'A warm home: fun drops 25% slower.' },
  bath:      { name: 'Hot Spring Tub',icon: '♨️', price: 700,  day: 4, desc: 'Baths also give +20 fun.' },
  vault:     { name: 'Gem Vault',     icon: '💰', price: 1400, day: 5, desc: 'Hoard holds 700 coins and fills at 40/hour.', hoard: 2, requires: 'chest' },
  post:      { name: 'Training Post', icon: '🪵', price: 1200, day: 6, desc: 'Training costs half energy.' },
  banner:    { name: 'Champion Banners', icon: '🚩', price: 900, day: 7, desc: 'Fancy banners. Your dragon feels proud (+bond each day).' },
  hoard:     { name: 'Legendary Hoard',icon: '👑', price: 4500, day: 10, desc: 'Hoard holds 2,000 coins and fills at 100/hour.', hoard: 3, requires: 'vault' },
  longhouse: { name: 'Grand Longhouse',icon: '🏠', price: 6000, day: 12, desc: 'A huge home with a carved dragon roof!' },
};
export const HOARD_TIERS = [
  { cap: 60,   rate: 5 },
  { cap: 250,  rate: 15 },
  { cap: 700,  rate: 40 },
  { cap: 2000, rate: 100 },
];
export const HOARD_TAP_DAILY = 60;

// ---------------- Tailor ----------------
export const WARDROBE = {
  hat: {
    none:    { name: 'No Hat', price: 0 },
    helmet:  { name: 'Viking Helmet', price: 0 },
    flowers: { name: 'Flower Crown', price: 60 },
    hood:    { name: 'Cozy Hood', price: 80 },
    furhat:  { name: 'Fur Hat', price: 120 },
    horned:  { name: 'Horned Helmet', price: 250 },
    goggles: { name: 'Flight Goggles', price: 400, day: 4 },
    crown:   { name: 'Champion Crown', price: 0, reward: true },
  },
  outfit: {
    tunic:   { name: 'Tunic', price: 0 },
    furvest: { name: 'Fur Vest', price: 0 },
    robe:    { name: 'Sage Robe', price: 150 },
    cape:    { name: 'Hero Cape', price: 300 },
    armor:   { name: 'Shield Armor', price: 450 },
    rider:   { name: 'Dragon Rider Gear', price: 700, day: 4 },
  },
};

// ---------------- Arena ----------------
export const LEAGUES = [
  { id: 'bronze', name: 'Bronze League', unlock: 'arena', badge: { id: 'bronze', name: 'Bronze Claw', icon: '🥉' },
    trainers: [
      { id: 'b1', name: 'Pip the Farmhand', dragon: 'Nibbles', el: 'nature', stage: 'youngling', lvl: 4, moves: ['tackle', 'leaf', 'growl'], prize: 60 },
      { id: 'b2', name: 'Sigrid',           dragon: 'Puddle',  el: 'swamp',  stage: 'teen',      lvl: 6, moves: ['tackle', 'mud', 'bog'], prize: 90 },
      { id: 'b3', name: 'Captain Bram',     dragon: 'Cinder',  el: 'fire',   stage: 'teen',      lvl: 8, moves: ['tackle', 'ember', 'flame', 'roar'], prize: 150, boss: true },
    ] },
  { id: 'silver', name: 'Silver League', unlock: 'silver', requires: 'bronze', badge: { id: 'silver', name: 'Silver Wing', icon: '🥈' },
    trainers: [
      { id: 's1', name: 'Twins Odd & Ulla', dragon: 'Zippy', el: 'pixie',  stage: 'teen',  lvl: 10, moves: ['petal', 'prank', 'tackle', 'roar'], prize: 200 },
      { id: 's2', name: 'Old Fisher Knut',  dragon: 'Barnacle', el: 'water', stage: 'adult', lvl: 12, moves: ['tide', 'bubble', 'shield', 'headbutt'], prize: 260 },
      { id: 's3', name: 'Ranger Freya',     dragon: 'Thistle', el: 'nature', stage: 'adult', lvl: 14, moves: ['vine', 'leaf', 'bloom', 'headbutt'], prize: 380, boss: true },
    ] },
  { id: 'gold', name: 'Gold League', unlock: 'gold', requires: 'silver', badge: { id: 'gold', name: 'Gold Horn', icon: '🥇' },
    trainers: [
      { id: 'g1', name: 'Blacksmith Gunnar', dragon: 'Anvil', el: 'stone', stage: 'adult', lvl: 16, moves: ['rockslide', 'headbutt', 'roar', 'pebble'], prize: 420 },
      { id: 'g2', name: 'Stormcaller Ylva',  dragon: 'Nightwing', el: 'moth', stage: 'adult', lvl: 18, moves: ['moonbeam', 'glare', 'moondust', 'tackle'], prize: 520 },
      { id: 'g3', name: 'Chief Halvard',     dragon: 'Ironscale', el: 'water', stage: 'adult', lvl: 20, moves: ['hydro', 'tide', 'rain', 'shield'], prize: 700, boss: true },
    ] },
  { id: 'champion', name: 'Champion Match', unlock: 'champion', requires: 'gold', badge: { id: 'champion', name: 'Island Champion', icon: '👑' },
    trainers: [
      { id: 'c1', name: 'Grand Champion Astrid', dragon: 'Skyfire', el: 'fire', stage: 'elder', lvl: 25, moves: ['inferno', 'skydive', 'warmth', 'roar'], prize: 1500, boss: true, shiny: true },
    ] },
];

// ---------------- Daily quests ----------------
export const QUEST_POOL = [
  { id: 'feed',   text: 'Feed your dragon {n} times',  n: 3, reward: 30, needsHatch: true },
  { id: 'pet',    text: 'Pet your dragon {n} times',   n: 5, reward: 25, needsHatch: true },
  { id: 'walk',   text: 'Walk {n} steps with your dragon', n: 300, reward: 40, needsHatch: true },
  { id: 'fish',   text: 'Catch {n} fish',              n: 3, reward: 40 },
  { id: 'sell',   text: 'Sell {n} items at the Market',n: 4, reward: 30 },
  { id: 'bath',   text: 'Give your dragon a bath',     n: 1, reward: 20, needsHatch: true },
  { id: 'play',   text: 'Play with your dragon {n} times', n: 2, reward: 25, needsHatch: true },
  { id: 'forage', text: 'Forage {n} things in the forest', n: 5, reward: 40, unlock: 'forest' },
  { id: 'train',  text: 'Finish {n} training sessions', n: 2, reward: 50, unlock: 'training' },
  { id: 'mine',   text: 'Mine {n} gems at the cliffs', n: 2, reward: 60, unlock: 'cliffs' },
  { id: 'battle', text: 'Win {n} battle',              n: 1, reward: 70, unlock: 'spar' },
  { id: 'hoard',  text: 'Collect coins from your hoard', n: 1, reward: 20 },
];

export const STREAK_REWARDS = [25, 35, 45, 60, 75, 90, 200];

export const TIPS = [
  'Dragons love walks! Walking together makes them happy.',
  'Every dragon has a favorite food. Try them all!',
  'Every dragon type beats two other types. Check the Sage\'s type chart!',
  'Berry bushes in the forest grow back every couple of hours.',
  'Your hoard fills up with coins while you\'re away. Don\'t let it overflow!',
  'Fish bite more at night... and some only come out after dark.',
  'A happy dragon learns faster and lands more critical hits.',
  'Come back every day for your Daily Gift. The 7th day is special!',
  'Dragons grow one year older every real day.',
  'Look for sparkles on the ground. Someone may have dropped treasure!',
];
