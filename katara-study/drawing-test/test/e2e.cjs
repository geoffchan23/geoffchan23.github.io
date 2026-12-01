// WebKit iPhone run of the drawing test page.
// Plain run: outside claude.ai there is no Claude, so drawings use the grown-up checklist.
// FAKE=1: a stand-in `window.claude` (fake Claude, db and assets) exercises marking, saving and the grown-up corner.
const pw = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const dir = path.resolve(__dirname, '..');
const skeleton = (b) => `<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>${b}</body></html>`;

(async () => {
  const srv = http.createServer((q, r) => {
    const p = q.url.split('?')[0].split('#')[0];
    if (p === '/') { r.writeHead(200, { 'content-type': 'text/html' }); r.end(skeleton(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'))); return; }
    fs.readFile(path.join(dir, p), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(d); });
  }).listen(0);
  const base = `http://localhost:${srv.address().port}/`;
  const fake = process.env.FAKE === '1';
  const b = await pw.webkit.launch(); const ctx = await b.newContext({ ...pw.devices[process.env.DEV || 'iPhone 13'] });
  if (fake) await ctx.addInitScript(() => {
    const store = {}; let n = 0;
    const docRef = (id) => ({ id, get: async () => ({ exists: !!store[id], data: () => store[id] }), set: async (d) => { store[id] = JSON.parse(JSON.stringify(d)); }, update: async (d) => { Object.assign(store[id], JSON.parse(JSON.stringify(d))); } });
    const coll = { doc: (id) => docRef(id || 'a' + (++n)), orderBy: () => ({ limit: () => ({ get: async () => { const docs = Object.keys(store).map(id => ({ id, data: () => store[id] })); return { empty: !docs.length, docs }; } }) }) };
    const sample = {
      limits: async () => ({ images: { maxCount: 4 } }),
      json: async (prompt, opts) => {
        window.__calls = (window.__calls || 0) + 1; window.__lastPrompt = prompt;
        if (!(opts && opts.images && opts.images[0] instanceof Blob)) throw { code: 'invalid_request' };
        await new Promise(r => setTimeout(r, 400));
        const k = (prompt.match(/^\d+\. /gm) || []).length;
        // element 1 gets an out-of-range 99 (must be clamped to its max), the rest 1 point each
        return { items: Array.from({ length: k }, (_, i) => ({ n: i + 1, points: i === 0 ? 99 : 1, seen: 'test item ' + (i + 1) })), feedback: 'Great job! Add more detail.' };
      },
    };
    window.claude = { use: async (name) => ({ sample, db: { collection: () => coll }, assets: { upload: async () => ({ id: 'x'.repeat(32), url: '' }) }, user: {} }[name] || null) };
  });
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !(fake && /404/.test(m.text()))) errs.push(m.text()); });
  let fails = 0; const fail = (m) => { fails++; console.log('FAIL', m); };
  const shot = (name) => pg.screenshot({ path: path.join(__dirname, `${fake ? 'fake' : 'plain'}_${name}.png`), fullPage: true });
  const scribble = async () => {
    const box = await (await pg.$('.pad-wrap canvas')).boundingBox();
    await pg.mouse.move(box.x + 40, box.y + 40); await pg.mouse.down();
    for (const [x, y] of [[200, 40], [200, 160], [40, 160], [40, 40]]) await pg.mouse.move(box.x + x, box.y + y, { steps: 4 });
    await pg.mouse.up();
  };

  await pg.goto(base); await pg.waitForTimeout(800); await shot('home');
  await pg.tap('#go-test'); await pg.waitForTimeout(300);
  // Part A: fill every blank correctly
  const A = await pg.evaluate(async () => { const C = await import('./content.js'); return C.BANK.map(x => [x.s, x.w]); });
  const sentences = await pg.$$eval('.blank .sent', els => els.map(e => e.textContent));
  for (let i = 0; i < sentences.length; i++) {
    const want = A.find(([s]) => { const [a, z] = s.split('___'); return sentences[i].startsWith(a) && sentences[i].endsWith(z); })[1];
    await pg.tap(`.blank[data-i="${i}"]`);
    for (const c of await pg.$$('.card')) if ((await c.textContent()).trim() === want) { await c.tap(); break; }
  }
  const filled = await pg.$$eval('.slot.filled', e => e.length); if (filled !== 5) fail(`Part A filled ${filled}/5`);
  await shot('A'); await pg.tap('#next'); await pg.waitForTimeout(300);
  // Part B: draw on the first two pads, leave the third empty
  for (let k = 0; k < 3; k++) {
    if (k < 2) await scribble();
    if (k === 0) await shot('B');
    await pg.tap('#next'); await pg.waitForTimeout(300);
  }
  // Part C: right answers
  const two = await pg.evaluate(async () => { const C = await import('./content.js'); return C.TWO; });
  const cs = await pg.$$eval('.twos li .sent', els => els.map(e => e.textContent));
  for (let i = 0; i < cs.length; i++) {
    const t = two.find(x => { const [pre, post] = x.s.split(/\([^)]*\)/); return cs[i].startsWith(pre) && cs[i].endsWith(post || ''); });
    if (!t) { fail('could not find Part C sentence: ' + cs[i]); continue; }
    for (const c of await pg.$$(`.choice[data-i="${i}"]`)) if ((await c.getAttribute('data-o')) === t.a) { await c.tap(); break; }
  }
  await shot('C'); await pg.tap('#next'); await pg.waitForTimeout(300);
  // Part D: right answers
  const mc = await pg.evaluate(async () => { const C = await import('./content.js'); return Object.fromEntries(C.MC); });
  const qs = await pg.$$eval('.mcs li', els => els.map(e => ({ fr: e.querySelector('.mc-q b').textContent, opts: [...e.querySelectorAll('.opt')].map(o => o.textContent.slice(1)) })));
  for (let i = 0; i < qs.length; i++) {
    const k = qs[i].opts.indexOf(mc[qs[i].fr]);
    if (k < 0) { fail('D answer not among options: ' + qs[i].fr); continue; }
    if (new Set(qs[i].opts).size !== 4) fail('D duplicate options for ' + qs[i].fr);
    await pg.tap(`.opt[data-i="${i}"][data-k="${k}"]`);
  }
  await shot('D'); await pg.tap('#next'); await pg.waitForTimeout(300);
  const warn = await pg.$eval('.warn', e => e.textContent).catch(() => '');
  if (!/1 drawing/.test(warn)) fail('review should warn about the 1 empty drawing, got: ' + warn);
  await shot('review'); await pg.tap('#submit'); await pg.waitForTimeout(fake ? 2500 : 1200);
  const score = await pg.$eval('.score', e => e.textContent.replace(/\s/g, ''));
  const parts = await pg.$$eval('.pt em', e => e.map(x => x.textContent));
  console.log(`${fake ? 'simulated Claude' : 'no Claude'}: score ${score}, parts ${parts.join(' ')}${fake ? ` · Claude calls: ${await pg.evaluate(() => window.__calls)}` : ''}`);
  if (parts[0] !== '5/5' || parts[2] !== '5/5' || parts[3] !== '5/5') fail('A/C/D should be perfect: ' + parts);

  if (fake) {
    const per = await pg.$$eval('.dscore', e => e.map(x => x.textContent.trim()));
    console.log('  per drawing:', per.join(' | '));
    if (per[2] !== '0 / 5') fail('the empty drawing should score 0');
    if (per.slice(0, 2).some(p => Number(p.split('/')[0]) > 5)) fail('a drawing scored over 5 (points not clamped)');
    if (!(await pg.evaluate(() => /Rubric \(5 points total\)/.test(window.__lastPrompt)))) fail('marking prompt is missing the rubric');
    await pg.waitForTimeout(500);
    const saved = await pg.$eval('#save-note', e => e.textContent); if (!/Saved/.test(saved)) fail('attempt not saved: ' + saved);
    await shot('results');
    await pg.goto(base + '#review'); await pg.waitForTimeout(800);
    const n = await pg.$$eval('.attempt', e => e.length); if (n !== 1) fail('grown-up corner shows ' + n + ' attempts');
    const before = await pg.$eval('.att-total', e => e.textContent);
    await pg.tap('.adj button[data-d="-1"]'); await pg.waitForTimeout(200);
    const after = await pg.$eval('.att-total', e => e.textContent);
    console.log('  grown-up override:', before, '→', after); if (before === after) fail('override did not change the total');
    await shot('corner');
    await pg.goto(base); await pg.waitForTimeout(500); await pg.tap('#go-draw'); await pg.waitForTimeout(300);
    await pg.tap('#check'); await pg.waitForTimeout(200);
    if (!/Draw something first/.test(await pg.$eval('#fb', e => e.textContent))) fail('an empty practice drawing should not be sent');
    await scribble(); await pg.tap('#check'); await pg.waitForTimeout(1500);
    const ds = await pg.$eval('#fb .dscore', e => e.textContent).catch(() => 'none');
    console.log('  drawing practice mark:', ds); if (ds === 'none') fail('practice drawing not marked');
    await shot('practice');
  } else {
    const ticks = await pg.$$('.tick'); if (ticks.length < 4) fail('checklist ticks missing: ' + ticks.length);
    await ticks[0].tap(); await pg.waitForTimeout(150);
    const after = await pg.$$eval('.pt em', e => e[1].textContent);
    console.log('  after a grown-up ticks one item, drawings =', after); if (after === '0/15') fail('ticking did not add points');
    await shot('results');
  }
  console.log('  page errors:', JSON.stringify(errs)); if (errs.length) fails++;
  await b.close(); srv.close(); process.exit(fails ? 1 : 0);
})();
