// Costume boards: each of the artist's base characters in every costume.
import { BASES, COSTUMES, dress, trim } from "./wardrobe.js";
const IMG = {};
export async function load() { await Promise.all(Object.keys(BASES).map((n) => new Promise((r) => { const i = new Image(); i.onload = r; i.src = `sprites/${n}.png`; IMG[n] = i; }))); }
function title(g, t, sub) { g.fillStyle = "#7a5a50"; g.font = "700 26px Fredoka, sans-serif"; g.textAlign = "left"; g.fillText(t, 28, 44); if (sub) { g.font = "400 15px Nunito, sans-serif"; g.fillStyle = "#a48a80"; g.fillText(sub, 28, 68); } }
function label(g, t, x, y) { g.fillStyle = "#9a7c72"; g.font = "700 15px Fredoka, sans-serif"; g.textAlign = "center"; g.fillText(t, x, y); g.textAlign = "left"; }
export function costumeBoard(g, w, h, base, heading) {
  g.fillStyle = "#fffdf9"; g.fillRect(0, 0, w, h);
  title(g, heading, "Same character, eight outfits. The costume layers are drawn to sit on your drawing");
  const keys = Object.keys(COSTUMES), cols = 4, cw = w / cols, ch = (h - 90) / 2;
  keys.forEach((k, i) => {
    const c = trim(dress(IMG[base], base, k, 3 + i));
    const k2 = Math.min((cw - 20) / c.width, (ch - 40) / c.height, 1.5);
    const x = (i % cols) * cw + cw / 2, yb = 90 + Math.floor(i / cols) * ch + ch - 34;
    g.drawImage(c, x - c.width * k2 / 2, yb - c.height * k2, c.width * k2, c.height * k2);
    label(g, COSTUMES[k].name, x, yb + 24);
  });
}

import { drawTurn, ANGLES, ANGLE_NAMES } from "./turn2d.js";
export function turnCel(S, look, th, costume, seed = 5) {
  const { canvas, A } = drawTurn(S, look, th, { seed });
  return trim(costume ? dress(canvas, A, costume, seed) : canvas);
}
export function turnBoard(g, w, h, rows) {
  g.fillStyle = "#fffdf9"; g.fillRect(0, 0, w, h);
  title(g, "Turnaround · 8 angles", "Drawn in your style from a simple model, so a character and its costume stay consistent all the way round");
  const cw = (w - 40) / 8, rh = (h - 110) / rows.length;
  ANGLES.forEach((a, i) => label(g, ANGLE_NAMES[i] + (i > 4 ? " (L)" : i > 0 && i < 4 ? " (R)" : ""), 20 + cw * (i + 0.5), 96));
  rows.forEach(([look, costume, name], r) => {
    const yb = 110 + rh * (r + 1) - 14;
    g.fillStyle = "#b9a097"; g.font = "700 13px Fredoka"; g.textAlign = "left"; g.fillText(name, 22, 110 + rh * r + 16);
    ANGLES.forEach((a, i) => {
      const c = turnCel(120, look, a, costume, 7 + r);
      const k = Math.min((cw - 8) / c.width, (rh - 26) / c.height, 1);
      g.drawImage(c, 20 + cw * (i + 0.5) - (c.width * k) / 2, yb - c.height * k, c.width * k, c.height * k);
    });
  });
}

// Figma AI turnarounds (generated in the user's private Figma draft), cut into sprites/turn/
export const AI_SETS = [["butter", "Butter"], ["butter-wizard", "Butter · wizard"], ["host", "Host bunny"], ["host-shop", "Host bunny · shopkeeper"]];
const AI = {};
export async function loadAI() { await Promise.all(AI_SETS.flatMap(([n]) => ANGLES.map((a) => new Promise((r) => { const i = new Image(); i.onload = r; i.onerror = r; i.src = `sprites/turn/${n}-${String(a).padStart(3, "0")}.png`; AI[n + a] = i; })))); }
export const aiCel = (n, a) => AI[n + a];
export const aiReady = () => AI_SETS.every(([n]) => ANGLES.every((a) => AI[n + a] && AI[n + a].width)); // these sprites stay local (not published)
export function aiTurnBoard(g, w, h) {
  g.fillStyle = "#fffdf9"; g.fillRect(0, 0, w, h);
  title(g, "Turnaround · 8 angles (Figma AI)", "Generated in your private Figma draft from a description of your style, then cut out as sprites");
  const cw = (w - 40) / 8, rh = (h - 110) / AI_SETS.length;
  ANGLES.forEach((a, i) => label(g, ANGLE_NAMES[i] + (i > 4 ? " (L)" : i > 0 && i < 4 ? " (R)" : ""), 20 + cw * (i + 0.5), 96));
  // one scale per row so the character stays the same size as it turns
  AI_SETS.forEach(([n, name], r) => {
    const yb = 110 + rh * (r + 1) - 12; g.fillStyle = "#b9a097"; g.font = "700 13px Fredoka"; g.textAlign = "left"; g.fillText(name, 22, 110 + rh * r + 16);
    const k = Math.min(...ANGLES.map((a) => { const c = AI[n + a]; return Math.min((cw - 6) / c.width, (rh - 28) / c.height); }));
    ANGLES.forEach((a, i) => { const c = AI[n + a]; g.drawImage(c, 20 + cw * (i + 0.5) - (c.width * k) / 2, yb - c.height * k, c.width * k, c.height * k); });
  });
}
