// Dragon Trainer — layered map layouts.
//
// Each map = an empty painted ground image + sprites placed on top.
//   x, y  : sprite's bottom-center = where it touches the ground (its "ground line" / baseline).
//   w     : display width in map pixels (height follows the sprite's aspect ratio).
//   foot  : [width, depth] collision footprint centered on x, extending UP from the baseline.
//           Omit for decoration you can walk past (flowers etc. still sort correctly).
//   door  : x offset of the door from x; walking into it / pressing A in front of it triggers `action`.
// Characters and sprites are drawn sorted by their ground line, so walking behind a roof hides you.
// `blocks` are polygons you can never walk into (water, cliffs, map edges).

const F = (w, d) => [w, d];

// shorthand helpers
const tree = (x, y, w = 110, s = 'oak') => ({ s, x, y, w, foot: F(w * 0.18, 12) });
const pine = (x, y, w = 70, s = 'pine') => ({ s, x, y, w, foot: F(w * 0.22, 12) });
const fenceH = (x, y) => ({ s: 'fence', x, y, w: 64, foot: F(64, 10) });

export const MAPS = {
  // ---------------------------------------------------------------- VILLAGE
  village: {
    id: 'village', name: 'Emberhold Village', ground: 'ground-village', w: 1280, h: 960, music: 'village',
    spawn: { x: 405, y: 690 },
    blocks: [
      // the sea
      { poly: [[0, 832], [200, 838], [420, 830], [640, 836], [860, 828], [1080, 822], [1280, 818], [1280, 960], [0, 960]] },
      // top edge, open where the north road leaves the village
      { poly: [[0, 0], [588, 0], [588, 8], [0, 8]] }, { poly: [[662, 0], [1280, 0], [1280, 8], [662, 8]] },
    ],
    walk: [{ poly: [[598, 790], [642, 790], [642, 892], [598, 892]] }], // the pier is walkable over water
    objects: [
      // north-west lot: market + tailor (doors open onto the west road)
      { s: 'market', x: 230, y: 290, w: 180, foot: F(160, 74), door: 0, action: 'market', label: 'Market', unlock: 'market' },
      { s: 'tailor', x: 440, y: 292, w: 128, foot: F(108, 70), door: -4, action: 'tailor', label: 'Tailor', unlock: 'tailor' },
      { s: 'cart', x: 340, y: 300, w: 58, foot: F(50, 14) },
      { s: 'barrel', x: 120, y: 296, w: 26, foot: F(22, 10) }, { s: 'barrel', x: 142, y: 302, w: 26, foot: F(22, 10) },
      { s: 'crate', x: 520, y: 300, w: 32, foot: F(30, 12) },
      // north-east lot: battle arena (gate faces the east road)
      { s: 'arena', x: 905, y: 280, w: 340, foot: F(320, 250), door: 0, action: 'arena', label: 'Battle Arena', unlock: 'arena' },
      // plaza
      { s: 'statue', x: 620, y: 372, w: 72, foot: F(58, 22) },
      { s: 'board', x: 712, y: 438, w: 62, foot: F(50, 12), action: 'jobs', label: 'Job Board', front: 14 },
      { s: 'brazier', x: 528, y: 280, w: 20, foot: F(12, 8) }, { s: 'brazier', x: 712, y: 280, w: 20, foot: F(12, 8) },
      { s: 'brazier', x: 528, y: 420, w: 20, foot: F(12, 8) },
      { s: 'well', x: 760, y: 470, w: 56, foot: F(48, 20) },
      { s: 'bench', x: 532, y: 238, w: 50, foot: F(46, 12) },
      // south-west lot: sage hut, home, pig pen
      { s: 'sage', x: 150, y: 560, w: 122, foot: F(100, 62), door: 0, action: 'sage', label: "Sage's Scroll Hut", unlock: 'sage' },
      { s: 'home', x: 360, y: 668, w: 170, foot: F(150, 80), door: -4, action: 'home', label: 'Home' },
      fenceH(474, 590), fenceH(530, 590), fenceH(474, 676), fenceH(530, 676),
      { s: 'post', x: 444, y: 600, w: 12, foot: F(10, 8) }, { s: 'post', x: 444, y: 640, w: 12, foot: F(10, 8) }, { s: 'post', x: 444, y: 676, w: 12, foot: F(10, 8) },
      { s: 'post', x: 562, y: 600, w: 12, foot: F(10, 8) }, { s: 'post', x: 562, y: 640, w: 12, foot: F(10, 8) }, { s: 'post', x: 562, y: 676, w: 12, foot: F(10, 8) },
      { s: 'haystack', x: 260, y: 470, w: 50, foot: F(44, 16) },
      // south-east lot: carpenter
      { s: 'carpenter', x: 820, y: 640, w: 140, foot: F(120, 70), door: -6, action: 'carpenter', label: 'Carpenter', unlock: 'carpenter' },
      { s: 'logs', x: 912, y: 640, w: 46, foot: F(44, 16) },
      { s: 'logs', x: 726, y: 632, w: 40, foot: F(38, 14) },
      // training yard (east clearing)
      { s: 'signpost', x: 936, y: 300, w: 40, foot: F(14, 8), action: 'training', label: 'Training Grounds', unlock: 'training', front: 10 },
      { s: 'dummy', x: 1030, y: 340, w: 36, foot: F(16, 8), action: 'training', label: 'Training Grounds', unlock: 'training' },
      { s: 'dummy', x: 1110, y: 340, w: 36, foot: F(16, 8), action: 'training', label: 'Training Grounds', unlock: 'training' },
      { s: 'target', x: 1200, y: 340, w: 36, foot: F(26, 8), action: 'training', label: 'Training Grounds', unlock: 'training' },
      { s: 'target', x: 1200, y: 410, w: 36, foot: F(26, 8), action: 'training', label: 'Training Grounds', unlock: 'training' },
      fenceH(990, 268), fenceH(1054, 268), fenceH(1118, 268), fenceH(1182, 268),
      fenceH(990, 452), fenceH(1054, 452), fenceH(1118, 452), fenceH(1182, 452),
      { s: 'post', x: 1250, y: 300, w: 12, foot: F(10, 8) }, { s: 'post', x: 1250, y: 360, w: 12, foot: F(10, 8) }, { s: 'post', x: 1250, y: 420, w: 12, foot: F(10, 8) },
      // lamp posts along the roads
      { s: 'lamppost', x: 560, y: 530, w: 26, foot: F(10, 6) }, { s: 'lamppost', x: 680, y: 620, w: 26, foot: F(10, 6) },
      { s: 'lamppost', x: 470, y: 312, w: 26, foot: F(10, 6) }, { s: 'lamppost', x: 770, y: 296, w: 26, foot: F(10, 6) },
      // beach
      { s: 'pier', x: 620, y: 900, w: 56, z: 'ground' },
      { s: 'longship', x: 860, y: 905, w: 120, foot: F(100, 40) },
      { s: 'rowboat', x: 330, y: 860, w: 46, foot: F(40, 30) },
      { s: 'rocks', x: 70, y: 790, w: 54, foot: F(46, 14) }, { s: 'boulder', x: 1210, y: 790, w: 60, foot: F(52, 18) },
      { s: 'signpost', x: 560, y: 46, w: 36, foot: F(12, 6) },
      { s: 'signpost', x: 40, y: 312, w: 36, foot: F(12, 6) },
      // trees & greenery around the edges
      pine(40, 120), pine(110, 70, 60, 'pine_small'), tree(310, 110), pine(560, 70, 60, 'pine_small'),
      tree(720, 70, 96, 'appletree'), pine(1180, 90), pine(1250, 170, 60, 'pine_small'), tree(1210, 250, 100),
      pine(40, 480), tree(60, 700, 100), pine(250, 760, 60, 'pine_small'),
      tree(1240, 560, 100, 'appletree'), pine(1240, 700), pine(1100, 760, 60, 'pine_small'), tree(980, 560, 96),
      { s: 'bush', x: 600, y: 180, w: 44, foot: F(34, 12) }, { s: 'bush', x: 140, y: 400, w: 44, foot: F(34, 12) },
      { s: 'bush', x: 1140, y: 640, w: 44, foot: F(34, 12) }, { s: 'bush', x: 520, y: 750, w: 40, foot: F(30, 12) },
      { s: 'flowers', x: 470, y: 250, w: 30 }, { s: 'flowers', x: 790, y: 520, w: 30 }, { s: 'flowers', x: 250, y: 640, w: 30 },
      { s: 'flowers', x: 1010, y: 520, w: 30 }, { s: 'flowers', x: 700, y: 180, w: 28 },
      { s: 'mushrooms', x: 90, y: 600, w: 22 }, { s: 'stump', x: 1150, y: 520, w: 40, foot: F(34, 12) },
    ],
    exits: [
      { x: 0, y: 312, w: 16, h: 76, to: 'forest', tx: 1236, ty: 450, unlock: 'forest', label: 'Whisperwood Forest' },
      { x: 590, y: 8, w: 70, h: 16, to: 'cliffs', tx: 640, ty: 910, unlock: 'cliffs', label: 'Thunder Cliffs' },
    ],
    fishing: [{ x: 620, y: 894, label: 'Fishing Spot' }, { x: 200, y: 846 }, { x: 1040, y: 836 }],
    animals: [
      { kind: 'pig', id: 'truffles', x: 500, y: 640, pen: [456, 606, 552, 668], action: 'pig', label: 'Truffles the Pig' },
      { kind: 'sheep', x: 160, y: 470, range: 60 }, { kind: 'sheep', x: 1060, y: 600, range: 60 }, { kind: 'sheep', x: 1150, y: 170, range: 50 },
      { kind: 'chicken', x: 300, y: 540, range: 50 }, { kind: 'chicken', x: 860, y: 520, range: 50 },
    ],
    npcs: [
      { id: 'chief', name: 'Chief Halvard', x: 640, y: 440, wander: 50, lines: ['Welcome to Emberhold, young trainer!', 'Check the Job Board each day. Honest work earns honest coin.', 'A dragon raised with love becomes a legend.'] },
      { id: 'gerta', name: 'Gerta', x: 236, y: 320, wander: 20, lines: ['Fresh food at the Market! Your dragon will thank you.', 'Bring me berries and fish, and I\'ll pay you fair coin.'] },
      { id: 'knut', name: 'Old Knut', x: 560, y: 800, wander: 30, lines: ['The fish bite best at dawn and dusk... and a glowing eel comes out at night!', 'Wait for the "!" then tap fast!'] },
      { id: 'freya', name: 'Ranger Freya', x: 90, y: 350, wander: 30, lines: ['Whisperwood opens to dragons one year and older.', 'Berry bushes grow back every couple of hours.'] },
      { id: 'tailor', name: 'Sunniva the Tailor', x: 476, y: 332, wander: 14, lines: [] },
      { id: 'ylva', name: 'Ylva', x: 880, y: 330, wander: 40, lines: ['The Battle Arena opens for dragons 7 years and older!', 'Every dragon type is strong against some types and weak to others. Learn them all!'] },
    ],
  },

  // ---------------------------------------------------------------- FOREST
  forest: {
    id: 'forest', name: 'Whisperwood Forest', ground: 'ground-forest', w: 1280, h: 960, music: 'forest', fireflies: true,
    spawn: { x: 1236, y: 450 },
    blocks: [
      { ellipse: [675, 492, 156, 110] }, // pond
      { poly: [[0, 0], [1280, 0], [1280, 8], [0, 8]] },
    ],
    objects: [
      { s: 'stumphouse', x: 200, y: 200, w: 120, foot: F(90, 40), action: 'hermit', label: "Mossbeard's Stump" },
      { s: 'log', x: 360, y: 640, w: 80, foot: F(74, 18) }, { s: 'stump', x: 900, y: 650, w: 44, foot: F(38, 14) },
      { s: 'boulder', x: 520, y: 330, w: 48, foot: F(42, 14) }, { s: 'rocks', x: 790, y: 560, w: 40, foot: F(34, 12) },
      { s: 'berrybush', id: 'fb0', x: 470, y: 250, w: 52, foot: F(42, 14), action: 'forage', label: 'Berry Bush' },
      { s: 'berrybush', id: 'fb1', x: 900, y: 300, w: 52, foot: F(42, 14), action: 'forage', label: 'Berry Bush' },
      { s: 'berrybush', id: 'fb2', x: 330, y: 470, w: 52, foot: F(42, 14), action: 'forage', label: 'Berry Bush' },
      { s: 'berrybush', id: 'fb3', x: 950, y: 560, w: 52, foot: F(42, 14), action: 'forage', label: 'Berry Bush' },
      { s: 'berrybush', id: 'fb4', x: 560, y: 690, w: 52, foot: F(42, 14), action: 'forage', label: 'Berry Bush' },
      { s: 'berrybush', id: 'fb5', x: 780, y: 760, w: 52, foot: F(42, 14), action: 'forage', label: 'Berry Bush' },
      { s: 'berrybush', id: 'fb6', x: 140, y: 560, w: 52, foot: F(42, 14), action: 'forage', label: 'Berry Bush' },
      { s: 'berrybush', id: 'fb7', x: 1110, y: 640, w: 52, foot: F(42, 14), action: 'forage', label: 'Berry Bush' },
      { s: 'mushrooms', x: 700, y: 240, w: 24 }, { s: 'flowers', x: 1000, y: 470, w: 30 }, { s: 'flowers', x: 260, y: 380, w: 30 },
      // dense forest border
      tree(60, 120), pine(150, 60), tree(380, 80), pine(560, 70), tree(720, 90), pine(860, 60), tree(1010, 100), pine(1140, 70), tree(1240, 150),
      tree(60, 360), pine(40, 600), tree(80, 820), pine(200, 900, 76), tree(380, 900), pine(560, 920), tree(760, 910), pine(940, 900), tree(1100, 880), pine(1240, 820),
      tree(1220, 280, 100), pine(1250, 620), tree(1180, 760, 90),
      tree(1080, 220, 96, 'appletree'), pine(290, 300, 60, 'pine_small'), pine(470, 760, 56, 'pine_small'),
    ],
    exits: [{ x: 1264, y: 395, w: 16, h: 120, to: 'village', tx: 34, ty: 352, label: 'Emberhold Village' }],
    fishing: [{ x: 660, y: 640, label: 'Pond Fishing' }],
    mushroomSpots: [[420, 560], [700, 820], [250, 250], [1000, 380], [860, 470], [180, 700], [960, 760], [520, 160]],
    animals: [{ kind: 'chicken', x: 600, y: 300, range: 60 }],
    npcs: [{ id: 'hermit', name: 'Mossbeard', x: 260, y: 240, wander: 30, lines: ['Shh... the forest is listening.', 'At night the fireflies come out. Pretty, isn\'t it?', 'Mushrooms pop up in a new spot every day.'] }],
  },

  // ---------------------------------------------------------------- CLIFFS
  cliffs: {
    id: 'cliffs', name: 'Thunder Cliffs', ground: 'ground-cliffs', w: 1280, h: 960, music: 'cliffs', wildDragons: true,
    spawn: { x: 640, y: 900 },
    blocks: [
      // river (gap at the bridge)
      { poly: [[0, 290], [100, 330], [300, 372], [568, 382], [568, 482], [300, 492], [100, 482], [0, 472]] },
      { poly: [[712, 380], [1000, 372], [1200, 330], [1280, 318], [1280, 496], [1000, 492], [712, 484]] },
      { poly: [[0, 860], [120, 860], [190, 960], [0, 960]] }, { poly: [[1110, 850], [1280, 820], [1280, 960], [1060, 960]] },
      // cliff walls
      { poly: [[0, 0], [1280, 0], [1280, 70], [820, 70], [700, 40], [560, 40], [420, 70], [0, 70]] },
      { poly: [[0, 0], [70, 0], [60, 960], [0, 960]] },
      { poly: [[1210, 0], [1280, 0], [1280, 960], [1220, 960]] },
    ],
    objects: [
      { s: 'bridge', x: 640, y: 496, w: 120, z: 'ground' },
      { s: 'gemrock', id: 'gr0', x: 260, y: 620, w: 84, foot: F(70, 24), action: 'mine', label: 'Gem Rock' },
      { s: 'gemrock_small', id: 'gr1', x: 440, y: 760, w: 60, foot: F(50, 18), action: 'mine', label: 'Gem Rock' },
      { s: 'gemrock', id: 'gr2', x: 980, y: 640, w: 84, foot: F(70, 24), action: 'mine', label: 'Gem Rock' },
      { s: 'gemrock_small', id: 'gr3', x: 860, y: 820, w: 60, foot: F(50, 18), action: 'mine', label: 'Gem Rock' },
      { s: 'gemrock', id: 'gr4', x: 300, y: 250, w: 84, foot: F(70, 24), action: 'mine', label: 'Gem Rock' },
      { s: 'gemrock_small', id: 'gr5', x: 940, y: 220, w: 60, foot: F(50, 18), action: 'mine', label: 'Gem Rock' },
      { s: 'nest', x: 180, y: 160, w: 110, foot: F(96, 30) }, { s: 'nest', x: 1080, y: 150, w: 100, foot: F(88, 28) },
      { s: 'boulder', x: 150, y: 820, w: 64, foot: F(56, 18) }, { s: 'rocks', x: 1120, y: 560, w: 52, foot: F(44, 14) },
      { s: 'boulder', x: 760, y: 280, w: 54, foot: F(46, 16) }, { s: 'rocks', x: 470, y: 180, w: 46, foot: F(40, 12) },
      pine(110, 520, 64), pine(1150, 330, 64), pine(1160, 780, 70), pine(330, 900, 60, 'pine_small'), pine(560, 260, 56, 'pine_small'),
    ],
    walk: [{ poly: [[586, 300], [694, 300], [694, 500], [586, 500]] }], // bridge deck
    exits: [{ x: 580, y: 944, w: 120, h: 16, to: 'village', tx: 625, ty: 44, label: 'Emberhold Village' }],
    animals: [{ kind: 'sheep', x: 820, y: 720, range: 60 }, { kind: 'sheep', x: 380, y: 300, range: 50 }],
    npcs: [{ id: 'miner', name: 'Dagny the Miner', x: 700, y: 700, wander: 40, lines: ['Gem rocks shine again the next morning.', 'Storm Crystals are super rare. Keep tapping!', 'Wild dragons nest up here. Look up!'] }],
  },
};
