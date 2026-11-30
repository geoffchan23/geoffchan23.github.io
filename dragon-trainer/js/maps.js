// Dragon Trainer — map layouts (generated from simple drawing helpers so they stay editable).
//
// Tile codes:
//  .  grass       =  dirt path     p  cobble plaza   ~  water     _  sand
//  D  dock planks (walkable)       #  cliff wall      r  rocky ground
//  T  round tree  P  pine tree     o  boulder         f  fence     w  wheat field (walkable)
//  B  bridge (walkable)            l  lily water (blocking)
export const TILE = 32;
export const SOLID = new Set(['~', '#', 'T', 'P', 'o', 'f', 'l']);

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

class Grid {
  constructor(w, h, fill = '.') { this.w = w; this.h = h; this.t = Array.from({ length: h }, () => Array(w).fill(fill)); }
  get(x, y) { return (x < 0 || y < 0 || x >= this.w || y >= this.h) ? '#' : this.t[y][x]; }
  set(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.t[y][x] = c; }
  rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c); }
  ellipse(cx, cy, rx, ry, c) {
    for (let j = Math.floor(cy - ry); j <= cy + ry; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) {
      const dx = (i + 0.5 - cx) / rx, dy = (j + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) this.set(i, j, c);
    }
  }
  line(x0, y0, x1, y1, c, wdt = 2) {
    // L-shaped path, horizontal first
    const sx = Math.sign(x1 - x0) || 1, sy = Math.sign(y1 - y0) || 1;
    for (let x = x0; x !== x1 + sx; x += sx) this.rect(x, y0, 1, wdt, c);
    for (let y = y0; y !== y1 + sy; y += sy) this.rect(x1, y, wdt, 1, c);
  }
  border(c1, c2, thick, r) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const d = Math.min(x, y, this.w - 1 - x, this.h - 1 - y);
      if (d < thick || (d === thick && r() < 0.4)) this.set(x, y, r() < 0.5 ? c1 : c2);
    }
  }
  scatter(r, onto, c, chance, avoid = 1) {
    for (let y = 1; y < this.h - 1; y++) for (let x = 1; x < this.w - 1; x++) {
      if (this.get(x, y) !== onto || r() > chance) continue;
      let ok = true;
      for (let j = -avoid; j <= avoid && ok; j++) for (let i = -avoid; i <= avoid; i++) {
        const t = this.get(x + i, y + j); if (t === '=' || t === 'p' || t === 'D' || t === 'B') { ok = false; break; }
      }
      if (ok) this.set(x, y, c);
    }
  }
}

// --- building/object helpers ---
// building: footprint in tiles (x,y,w,h), door at bottom row (dx offset), style, label, action
function building(id, x, y, w, h, opts) { return { kind: 'building', id, x, y, w, h, door: { x: x + (opts.dx ?? Math.floor(w / 2)), y: y + h - 1 }, ...opts }; }

export function buildMaps() {
  const maps = {};

  // ---------------- VILLAGE: Emberhold ----------------
  {
    const r = rng(7);
    const g = new Grid(48, 38, '.');
    g.border('T', 'P', 1, r);
    // north cliffs
    g.rect(0, 0, 48, 3, '#'); g.rect(0, 3, 6, 1, '#'); g.rect(42, 3, 6, 1, '#');
    // south shore
    g.rect(1, 31, 46, 2, '_'); g.rect(0, 33, 48, 5, '~');
    for (let x = 1; x < 47; x++) if (r() < 0.35) g.set(x, 31, '.');
    // plaza
    g.rect(19, 14, 10, 8, 'p'); g.set(19, 14, '='); g.set(28, 14, '='); g.set(19, 21, '='); g.set(28, 21, '=');
    // paths
    g.rect(23, 0, 2, 14, '=');           // north to cliffs gate
    g.rect(23, 22, 2, 10, '=');          // south to docks
    g.rect(0, 17, 19, 2, '=');           // west to forest
    g.rect(29, 17, 6, 2, '=');           // east to training grounds gate
    g.line(19, 11, 20, 13, '=', 2);      // market link
    g.line(28, 11, 27, 13, '=', 2);      // tailor link
    g.line(11, 13, 11, 16, '=', 2);      // sage link
    g.line(11, 24, 11, 19, '=', 2);      // home link
    g.rect(29, 25, 5, 2, '='); g.rect(25, 25, 4, 2, '='); // carpenter link
    g.rect(35, 10, 2, 7, '=');           // arena link
    // dock
    g.rect(23, 32, 2, 5, 'D'); g.rect(18, 35, 13, 2, 'D');
    // pond near arena? small duck pond by home
    g.ellipse(4.5, 27, 2.6, 2, '~'); g.set(4, 26, 'l'); g.set(5, 28, 'l');
    // wheat field
    g.rect(14, 27, 6, 3, 'w');
    // training grounds fence ring
    for (let x = 35; x <= 45; x++) { g.set(x, 13, 'f'); g.set(x, 22, 'f'); }
    for (let y = 13; y <= 22; y++) { g.set(45, y, 'f'); if (y < 17 || y > 18) g.set(35, y, 'f'); }
    g.rect(36, 14, 9, 8, 'r'); g.rect(35, 17, 10, 2, '=');
    // pig pen
    for (let x = 14; x <= 18; x++) { g.set(x, 21, 'f'); g.set(x, 25, 'f'); }
    for (let y = 21; y <= 25; y++) { g.set(18, y, 'f'); }
    g.scatter(r, '.', 'T', 0.04, 2);
    g.scatter(r, '.', 'o', 0.012, 1);
    // keep key spots clear
    const clear = [[7, 20, 8, 6], [16, 6, 8, 6], [25, 6, 8, 6], [8, 8, 7, 6], [29, 21, 9, 5], [32, 2, 12, 9], [13, 22, 5, 3], [20, 12, 8, 2], [2, 16, 4, 4]];
    for (const [x, y, w, h] of clear) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if ('ToP'.includes(g.get(i, j))) g.set(i, j, '.');
    for (let y = 22; y <= 24; y++) for (let x = 14; x <= 17; x++) g.set(x, y, '.');

    maps.village = {
      id: 'village', name: 'Emberhold Village', grid: g, ground: 'grass', music: 'village',
      spawn: { x: 11, y: 25 },
      objects: [
        building('home', 8, 21, 6, 3, { style: 'home', label: 'Home', sign: '🏠', roof: '#c0563b', action: 'home' }),
        building('market', 16, 8, 7, 3, { style: 'shop', label: 'Market', sign: '🧺', roof: '#d18a2c', action: 'market', unlock: 'market', awning: '#e85d4a' }),
        building('tailor', 25, 8, 6, 3, { style: 'shop', label: 'Tailor', sign: '🧵', roof: '#8c5bb8', action: 'tailor', unlock: 'tailor', awning: '#b57be0' }),
        building('sage', 9, 10, 5, 3, { style: 'hut', label: 'Sage\'s Scroll Hut', sign: '📖', roof: '#3f7d74', action: 'sage', unlock: 'sage' }),
        building('carpenter', 30, 22, 7, 3, { style: 'workshop', label: 'Carpenter', sign: '🔨', roof: '#6d7a3a', action: 'carpenter', unlock: 'carpenter', dx: 2 }),
        building('arena', 33, 3, 9, 6, { style: 'arena', label: 'Battle Arena', sign: '🏟️', roof: '#b23a3a', action: 'arena', unlock: 'arena', dx: 3 }),
        { kind: 'statue', x: 23.5, y: 17, w: 2, h: 1 },
        { kind: 'board', x: 21, y: 14.6, action: 'jobs', label: 'Job Board' },
        { kind: 'well', x: 26.5, y: 19.6 },
        { kind: 'gate', x: 35, y: 17, w: 1, h: 2, action: 'training', unlock: 'training', label: 'Training Grounds' },
        { kind: 'dummy', x: 39, y: 15.5 }, { kind: 'dummy', x: 42, y: 15.5 }, { kind: 'target', x: 40.5, y: 20.5 }, { kind: 'target', x: 43, y: 20.5 },
        { kind: 'exit', x: 0, y: 17, w: 1, h: 2, to: 'forest', tx: 37.5, ty: 16.3, unlock: 'forest', label: 'Whisperwood Forest' },
        { kind: 'exit', x: 23, y: 3, w: 2, h: 1, to: 'cliffs', tx: 19, ty: 33.6, unlock: 'cliffs', label: 'Thunder Cliffs' },
        { kind: 'fish', x: 23.5, y: 36.5, action: 'fish', label: 'Fishing Spot' },
        { kind: 'fish', x: 18.5, y: 36.5, action: 'fish', label: 'Fishing Spot' },
        { kind: 'fish', x: 30.5, y: 36.5, action: 'fish', label: 'Fishing Spot' },
        { kind: 'lamp', x: 18.6, y: 13.6 }, { kind: 'lamp', x: 29.4, y: 13.6 }, { kind: 'lamp', x: 18.6, y: 21.8 }, { kind: 'lamp', x: 29.4, y: 21.8 },
        { kind: 'lamp', x: 22.4, y: 30.4 }, { kind: 'lamp', x: 25.6, y: 30.4 }, { kind: 'lamp', x: 10.2, y: 24.4 }, { kind: 'lamp', x: 34.4, y: 16.4 },
        { kind: 'banner', x: 32.6, y: 9.2, color: '#c94040' }, { kind: 'banner', x: 42.4, y: 9.2, color: '#4062c9' },
        { kind: 'barrel', x: 15.5, y: 11.4 }, { kind: 'barrel', x: 24, y: 11.4 }, { kind: 'crate', x: 37.5, y: 24.4 }, { kind: 'crate', x: 29, y: 24.6 },
        { kind: 'haystack', x: 15.5, y: 26.2 }, { kind: 'boat', x: 34, y: 34.5 }, { kind: 'boat', x: 12, y: 35 },
        { kind: 'pigpen', x: 16, y: 23.5, action: 'pig', label: 'Truffles the Pig' },
        { kind: 'sign', x: 2.4, y: 16.4, text: 'West: Whisperwood Forest' }, { kind: 'sign', x: 22, y: 4.6, text: 'North: Thunder Cliffs' },
      ],
      npcs: [
        { id: 'chief', name: 'Chief Halvard', x: 22, y: 19, look: { skin: 2, hairStyle: 'short', hairColor: 3, outfit: 'armor', outfitColor: 2, hat: 'horned', beard: true }, wander: 2,
          lines: ['Welcome to Emberhold, young trainer!', 'Check the Job Board each day. Honest work earns honest coin.', 'A dragon raised with love becomes a legend.'] },
        { id: 'gerta', name: 'Gerta', x: 19.5, y: 12, look: { skin: 1, hairStyle: 'bun', hairColor: 4, outfit: 'tunic', outfitColor: 3, hat: 'none', apron: true }, wander: 0.5,
          lines: ['Fresh food at the Market! Your dragon will thank you.', 'Bring me berries and fish, and I\'ll pay you fair coin.'] },
        { id: 'knut', name: 'Old Knut', x: 21, y: 34.5, look: { skin: 0, hairStyle: 'short', hairColor: 4, outfit: 'furvest', outfitColor: 5, hat: 'furhat', beard: true }, wander: 1,
          lines: ['The fish bite best at dawn and dusk... and a glowing eel comes out at night!', 'Wait for the "!" then tap fast!'] },
        { id: 'freya', name: 'Ranger Freya', x: 6, y: 18.5, look: { skin: 3, hairStyle: 'braids', hairColor: 3, outfit: 'rider', outfitColor: 1, hat: 'hood' }, wander: 1.5,
          lines: ['Whisperwood opens to dragons one year and older.', 'Berry bushes grow back every couple of hours.'] },
        { id: 'ylva', name: 'Ylva', x: 30, y: 15, look: { skin: 4, hairStyle: 'spiky', hairColor: 5, outfit: 'cape', outfitColor: 4, hat: 'goggles' }, wander: 2,
          lines: ['The Battle Arena opens for dragons 7 years and older!', 'Fire beats Nature, Nature beats Storm, Storm beats Water, Water beats Fire!'] },
        { id: 'kid', name: 'Little Leif', x: 26, y: 16, look: { skin: 2, hairStyle: 'curly', hairColor: 0, outfit: 'tunic', outfitColor: 6, hat: 'none' }, wander: 3, small: true,
          lines: ['Whoa, is that YOUR dragon? So cool!', 'I\'m gonna be a dragon trainer when I grow up!', 'Did you know dragons hoard coins? Tap the hoard at home!'] },
      ],
      animals: [
        { kind: 'pig', id: 'truffles', x: 16, y: 23, pen: [14.5, 21.8, 17.6, 24.6] },
        { kind: 'sheep', x: 39, y: 27, range: 3 }, { kind: 'sheep', x: 41, y: 28.5, range: 3 }, { kind: 'sheep', x: 6, y: 9, range: 2.5 },
        { kind: 'chicken', x: 14, y: 19.5, range: 2 }, { kind: 'chicken', x: 30, y: 12, range: 2 }, { kind: 'chicken', x: 33, y: 27, range: 2 },
      ],
    };
  }

  // ---------------- FOREST: Whisperwood ----------------
  {
    const r = rng(42);
    const g = new Grid(40, 30, '.');
    g.border('T', 'P', 2, r);
    g.rect(38, 15, 2, 2, '='); g.rect(27, 15, 12, 2, '=');
    g.line(27, 15, 18, 8, '=', 2); g.line(18, 8, 8, 6, '=', 2);
    g.line(27, 16, 14, 22, '=', 2); g.line(14, 22, 6, 18, '=', 2);
    g.ellipse(25, 23.5, 4, 3, '~'); g.set(24, 22, 'l'); g.set(27, 24, 'l'); g.set(23, 25, 'l');
    g.ellipse(9, 12, 3, 2.2, '.');
    g.scatter(r, '.', 'T', 0.10, 1);
    g.scatter(r, '.', 'P', 0.05, 1);
    g.scatter(r, '.', 'o', 0.01, 1);
    const clear = [[36, 13, 4, 6], [6, 10, 7, 5], [20, 17, 3, 3]];
    for (const [x, y, w, h] of clear) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if ('ToP'.includes(g.get(i, j))) g.set(i, j, '.');
    const bushSpots = [[30, 13], [24, 11], [20, 6], [12, 5], [9, 9], [6, 12], [16, 19], [11, 23], [7, 20], [31, 19], [19, 13], [29, 26]];
    const objects = [
      { kind: 'exit', x: 39, y: 15, w: 1, h: 2, to: 'village', tx: 1.5, ty: 17.5, label: 'Emberhold Village' },
      { kind: 'sign', x: 36.5, y: 14.3, text: 'East: Emberhold Village' },
      { kind: 'stump', x: 10, y: 12 }, { kind: 'log', x: 21, y: 18.5 },
      { kind: 'fish', x: 21.2, y: 22.5, action: 'fish', label: 'Pond Fishing' },
    ];
    bushSpots.forEach(([x, y], i) => {
      for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) if ('ToP'.includes(g.get(x + k, y + j))) g.set(x + k, y + j, '.');
      objects.push({ kind: 'berrybush', id: 'fb' + i, x: x + 0.5, y: y + 0.6, action: 'forage', label: 'Berry Bush' });
    });
    maps.forest = {
      id: 'forest', name: 'Whisperwood Forest', grid: g, ground: 'forest', music: 'forest', spawn: { x: 37, y: 15.5 },
      objects, mushroomSpots: [[15, 9], [8, 14], [22, 14], [13, 20], [33, 17], [18, 24], [5, 8], [28, 9]],
      npcs: [{ id: 'hermit', name: 'Mossbeard', x: 9, y: 11, look: { skin: 1, hairStyle: 'long', hairColor: 4, outfit: 'robe', outfitColor: 2, hat: 'hood', beard: true }, wander: 0.5,
        lines: ['Shh... the forest is listening.', 'At night the fireflies come out. Pretty, isn\'t it?', 'Mushrooms pop up in a new spot every day.'] }],
      animals: [{ kind: 'chicken', x: 19, y: 9, range: 2 }],
      fireflies: true,
    };
  }

  // ---------------- CLIFFS: Thunder Cliffs ----------------
  {
    const r = rng(99);
    const g = new Grid(40, 36, 'r');
    g.border('#', '#', 1, r);
    g.rect(0, 0, 40, 3, '#');
    g.ellipse(10, 10, 6, 4, '.'); g.ellipse(30, 24, 6, 4, '.'); g.ellipse(28, 9, 5, 3, '.');
    g.rect(18, 33, 2, 3, '='); g.line(18, 33, 18, 22, '=', 2); g.line(18, 22, 10, 12, '=', 2); g.line(18, 22, 28, 10, '=', 2);
    // river with bridge
    g.rect(1, 26, 38, 2, '~'); g.rect(18, 26, 2, 2, 'B');
    // cliff ridges
    g.rect(4, 18, 9, 2, '#'); g.rect(24, 15, 10, 2, '#'); g.rect(32, 30, 6, 2, '#'); g.rect(3, 31, 8, 2, '#');
    g.scatter(r, 'r', 'o', 0.03, 1);
    g.scatter(r, '.', 'P', 0.06, 1);
    const rockSpots = [[8, 8], [12, 11], [27, 8], [31, 10], [26, 22], [33, 23], [6, 22], [14, 29], [24, 30], [35, 13], [5, 14], [30, 4]];
    const objects = [
      { kind: 'exit', x: 18, y: 35, w: 2, h: 1, to: 'village', tx: 23.5, ty: 4.6, label: 'Emberhold Village' },
      { kind: 'nest', x: 10, y: 6.5 }, { kind: 'nest', x: 33, y: 5.5 },
      { kind: 'waterfall', x: 36, y: 25 },
    ];
    rockSpots.forEach(([x, y], i) => {
      for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) if ('oP#'.includes(g.get(x + k, y + j)) && y + j > 3) g.set(x + k, y + j, 'r');
      objects.push({ kind: 'gemrock', id: 'gr' + i, x: x + 0.5, y: y + 0.6, action: 'mine', label: 'Gem Rock' });
    });
    maps.cliffs = {
      id: 'cliffs', name: 'Thunder Cliffs', grid: g, ground: 'rock', music: 'cliffs', spawn: { x: 19, y: 33 },
      objects,
      npcs: [{ id: 'miner', name: 'Dagny the Miner', x: 20, y: 20, look: { skin: 3, hairStyle: 'braids', hairColor: 2, outfit: 'armor', outfitColor: 0, hat: 'helmet' }, wander: 1.5,
        lines: ['Gem rocks shine again the next morning.', 'Storm Crystals are super rare. Keep tapping!', 'Wild dragons nest up here. Look up!'] }],
      animals: [{ kind: 'sheep', x: 10, y: 10, range: 3 }, { kind: 'sheep', x: 29, y: 24, range: 3 }],
      wildDragons: true,
    };
  }
  return maps;
}
