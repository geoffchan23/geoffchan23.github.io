// Keyboard + touch joystick + action button.
export const input = { dx: 0, dy: 0, a: false, aEdge: false, enabled: true, joyActive: false };
const keys = new Set();

export function initInput(joyEl, knobEl, aBtn) {
  addEventListener('keydown', e => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const k = e.key.toLowerCase();
    if ([' ', 'enter', 'e', 'z'].includes(k)) { if (!input.a) input.aEdge = true; input.a = true; e.preventDefault(); }
    keys.add(k);
    if (k.startsWith('arrow') || k === ' ') e.preventDefault();
  });
  addEventListener('keyup', e => {
    const k = e.key.toLowerCase(); keys.delete(k);
    if ([' ', 'enter', 'e', 'z'].includes(k)) input.a = false;
  });
  addEventListener('blur', () => { keys.clear(); input.a = false; });

  // joystick (floating within its zone)
  let pid = null, cx = 0, cy = 0;
  const R = 46;
  const zone = joyEl;
  const move = (x, y) => {
    let dx = x - cx, dy = y - cy; const d = Math.hypot(dx, dy);
    if (d > R) { dx = dx / d * R; dy = dy / d * R; }
    knobEl.style.transform = `translate(${dx}px, ${dy}px)`;
    const m = Math.min(1, d / R);
    input.jx = d > 6 ? dx / R : 0; input.jy = d > 6 ? dy / R : 0; input.jm = m;
  };
  zone.addEventListener('pointerdown', e => {
    pid = e.pointerId; try { zone.setPointerCapture(pid); } catch (err) { /* capture is optional */ }
    const r = knobEl.parentElement.getBoundingClientRect();
    cx = r.left + r.width / 2; cy = r.top + r.height / 2;
    input.joyActive = true; move(e.clientX, e.clientY); e.preventDefault();
  });
  zone.addEventListener('pointermove', e => { if (e.pointerId === pid) move(e.clientX, e.clientY); });
  const end = e => { if (e.pointerId !== pid) return; pid = null; input.jx = input.jy = 0; input.joyActive = false; knobEl.style.transform = ''; };
  zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);

  aBtn.addEventListener('pointerdown', e => { input.aEdge = true; input.a = true; e.preventDefault(); });
  aBtn.addEventListener('pointerup', () => { input.a = false; });
}

export function readInput() {
  let dx = 0, dy = 0;
  if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
  if (keys.has('arrowright') || keys.has('d')) dx += 1;
  if (keys.has('arrowup') || keys.has('w')) dy -= 1;
  if (keys.has('arrowdown') || keys.has('s')) dy += 1;
  if (dx || dy) { const m = Math.hypot(dx, dy); dx /= m; dy /= m; }
  else if (input.jx || input.jy) { dx = input.jx; dy = input.jy; }
  input.dx = input.enabled ? dx : 0; input.dy = input.enabled ? dy : 0;
  const edge = input.aEdge && input.enabled; input.aEdge = false;
  return edge;
}
