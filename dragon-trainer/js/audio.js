// Tiny WebAudio synth: sfx + gentle looping music. No asset files needed (works offline).
let ac = null, master = null, musicGain = null, musicTimer = null, currentSong = null, muted = false;

export function initAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.6; master.connect(ac.destination);
  musicGain = ac.createGain(); musicGain.gain.value = 0.16; musicGain.connect(master);
}
export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.6; }

function tone(freq, dur, { type = 'sine', vol = 0.3, at = 0, slide = 0, dest = null, attack = 0.01 } = {}) {
  if (!ac) return;
  const t = ac.currentTime + at;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, { vol = 0.2, at = 0, freq = 1200 } = {}) {
  if (!ac) return;
  const t = ac.currentTime + at; const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate); const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = ac.createBufferSource(); s.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = ac.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(master); s.start(t);
}

const N = n => 440 * Math.pow(2, (n - 69) / 12);
export const sfx = {
  blip: () => tone(880, 0.08, { type: 'square', vol: 0.08 }),
  tap: () => tone(660, 0.06, { type: 'triangle', vol: 0.15 }),
  coin: () => { tone(N(88), 0.08, { type: 'square', vol: 0.1 }); tone(N(95), 0.2, { type: 'square', vol: 0.1, at: 0.07 }); },
  buy: () => { [76, 80, 83, 88].forEach((n, i) => tone(N(n), 0.12, { type: 'triangle', vol: 0.2, at: i * 0.06 })); },
  error: () => tone(200, 0.2, { type: 'sawtooth', vol: 0.08, slide: 0.7 }),
  chomp: () => { noise(0.07, { vol: 0.3, freq: 600 }); noise(0.07, { vol: 0.3, freq: 500, at: 0.15 }); },
  happy: () => { [72, 76, 79, 84].forEach((n, i) => tone(N(n), 0.15, { type: 'sine', vol: 0.2, at: i * 0.08 })); },
  pet: () => { tone(N(84), 0.12, { vol: 0.15 }); tone(N(88), 0.18, { vol: 0.15, at: 0.1 }); },
  splash: () => { noise(0.4, { vol: 0.25, freq: 900 }); },
  crack: () => { noise(0.08, { vol: 0.5, freq: 2500 }); tone(300, 0.08, { type: 'square', vol: 0.05 }); },
  hatch: () => { [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => tone(N(n), 0.3, { type: 'triangle', vol: 0.22, at: i * 0.09 })); noise(0.3, { vol: 0.3, freq: 3000 }); },
  levelup: () => { [67, 71, 74, 79, 83, 86].forEach((n, i) => tone(N(n), 0.18, { type: 'square', vol: 0.08, at: i * 0.07 })); },
  hit: () => { noise(0.15, { vol: 0.45, freq: 400 }); tone(150, 0.15, { type: 'square', vol: 0.1, slide: 0.5 }); },
  whoosh: () => noise(0.3, { vol: 0.2, freq: 1800 }),
  fire: () => { noise(0.5, { vol: 0.35, freq: 700 }); },
  zap: () => { tone(1200, 0.25, { type: 'sawtooth', vol: 0.08, slide: 0.2 }); noise(0.2, { vol: 0.2, freq: 4000 }); },
  heal: () => { [79, 83, 86, 91].forEach((n, i) => tone(N(n), 0.25, { vol: 0.12, at: i * 0.1 })); },
  win: () => { [72, 72, 72, 76, 79, 76, 79, 84].forEach((n, i) => tone(N(n), 0.22, { type: 'square', vol: 0.09, at: i * 0.13 })); },
  lose: () => { [67, 64, 60, 55].forEach((n, i) => tone(N(n), 0.3, { type: 'triangle', vol: 0.15, at: i * 0.2 })); },
  bite: () => { tone(N(81), 0.1, { type: 'square', vol: 0.12 }); tone(N(86), 0.15, { type: 'square', vol: 0.12, at: 0.08 }); },
  lullaby: () => { [72, 76, 79, 76, 72, 74, 76, 72].forEach((n, i) => tone(N(n), 0.45, { vol: 0.15, at: i * 0.32, attack: 0.08 })); },
  roar: () => { tone(160, 0.5, { type: 'sawtooth', vol: 0.12, slide: 0.6 }); noise(0.4, { vol: 0.15, freq: 500 }); },
};

// ---- Music: simple pentatonic loops per area
const SONGS = {
  village: { bpm: 96, mel: [72, 0, 76, 79, 81, 0, 79, 76, 74, 0, 76, 72, 69, 0, 72, 0, 72, 0, 76, 79, 84, 0, 81, 79, 76, 0, 74, 76, 72, 0, 0, 0], bass: [48, 48, 45, 45, 41, 41, 43, 43], wave: 'triangle' },
  home:    { bpm: 76, mel: [76, 0, 79, 0, 81, 79, 76, 0, 74, 0, 72, 0, 74, 76, 0, 0, 76, 0, 79, 0, 84, 81, 79, 0, 76, 0, 74, 72, 74, 0, 0, 0], bass: [48, 52, 45, 48, 41, 45, 43, 47], wave: 'sine' },
  forest:  { bpm: 84, mel: [69, 72, 0, 74, 76, 0, 74, 72, 69, 0, 67, 69, 0, 0, 72, 0, 74, 76, 0, 79, 81, 0, 79, 76, 74, 72, 0, 69, 0, 0, 0, 0], bass: [45, 45, 41, 41, 43, 43, 40, 40], wave: 'sine' },
  cliffs:  { bpm: 100, mel: [74, 0, 81, 0, 79, 77, 74, 0, 72, 74, 0, 77, 79, 0, 0, 0, 74, 0, 81, 0, 84, 81, 79, 0, 77, 79, 77, 74, 72, 0, 0, 0], bass: [50, 50, 46, 46, 48, 48, 45, 45], wave: 'triangle' },
  battle:  { bpm: 148, mel: [72, 72, 79, 72, 77, 72, 76, 74, 72, 72, 79, 72, 81, 79, 77, 76, 69, 69, 76, 69, 74, 69, 72, 71, 72, 74, 76, 77, 79, 81, 83, 84], bass: [48, 48, 48, 48, 45, 45, 43, 43], wave: 'square' },
};
export function playMusic(name) {
  if (!ac || currentSong === name) return;
  stopMusic(); currentSong = name;
  const song = SONGS[name]; if (!song) return;
  const step = 60 / song.bpm / 2;
  let i = 0, next = ac.currentTime + 0.1;
  const sched = () => {
    while (next < ac.currentTime + 0.3) {
      const n = song.mel[i % song.mel.length];
      if (n) tone(N(n), step * 1.8, { type: song.wave, vol: song.wave === 'square' ? 0.12 : 0.3, at: next - ac.currentTime, dest: musicGain, attack: 0.02 });
      if (i % 4 === 0) tone(N(song.bass[(i / 4) % song.bass.length]), step * 3.6, { type: 'triangle', vol: 0.35, at: next - ac.currentTime, dest: musicGain, attack: 0.02 });
      next += step; i++;
    }
  };
  sched(); musicTimer = setInterval(sched, 100);
}
export function stopMusic() { clearInterval(musicTimer); musicTimer = null; currentSong = null; }
