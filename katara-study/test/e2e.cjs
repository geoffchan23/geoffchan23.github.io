// End-to-end in WebKit (Safari's engine) on an iPhone: take real practice tests by tapping and typing,
// for every list, then check the score screen, the "fix these" list and the hearts.
// Usage: node e2e.cjs <right|wrong|mixed> <runs-per-list>
const pw = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  const base = `http://localhost:${srv.address().port}`;
  const mode = process.argv[2] || 'right', runs = +(process.argv[3] || 1);
  const b = await pw.webkit.launch(); const pg = await (await b.newContext({ ...pw.devices['iPhone 13'] })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  let fails = 0; const fail = (m) => { fails++; console.log('FAIL', m); };
  await pg.goto(base + '/katara-study/'); await pg.evaluate(() => localStorage.clear());
  for (const list of ['all', 'pique', 'serieux', 'quoi', 'arrange']) for (let run = 0; run < runs; run++) {
    await pg.goto(base + `/katara-study/?screen=test&list=${list}&debug`); await pg.waitForTimeout(500);
    const items = await pg.evaluate(() => window.__test.map(it => ({ type: it.type, id: it.id, ids: it.ids })));
    const words = await pg.evaluate(async () => { const F = await import('/katara-study/js/french.js'); return Object.fromEntries(F.WORDS.map(w => [w.id, { en: w.en, label: F.enLabel(w.id) }])); });
    let expect = 0, total = 0;
    for (let i = 0; i < items.length; i++) {
      const it = items[i]; const right = mode === 'right' || (mode === 'mixed' && i % 2 === 0);
      if (it.type === 'write') {
        const before = await pg.$eval('.sa-input', e => e.value); if (before) fail(`box for ${it.id} starts with "${before}"`);
        await pg.tap('.sa-input'); await pg.keyboard.type(right ? words[it.id].en : 'banana'); expect += right ? 1 : 0; total++;
      } else if (it.type === 'match') {
        for (let r = 0; r < it.ids.length; r++) {
          await pg.tap(`.m-row[data-i="${r}"] .m-def`);
          const target = words[it.ids[(r + (right ? 0 : 1)) % it.ids.length]].label;
          for (const c of await pg.$$('.chip-w')) if ((await c.textContent()).trim() === target) { await c.tap(); break; }
        }
        const filled = await pg.$$eval('.m-slot.filled', e => e.length); if (filled !== it.ids.length) fail(`matching: ${filled}/${it.ids.length} filled`);
        expect += right ? it.ids.length : 0; total += it.ids.length;
      }
      await pg.tap('.test-nav .next'); await pg.waitForTimeout(120);
    }
    if (await pg.$('.rv-warn')) fail('review says questions were skipped');
    await pg.tap('.submit'); await pg.waitForTimeout(1200);
    const score = await pg.$eval('.rs-score b', e => e.textContent.replace(/\s/g, ''));
    const missed = await pg.$$eval('.miss', e => e.length);
    if (score !== `${expect}/${total}`) fail(`${list} (${mode}): screen shows ${score}, expected ${expect}/${total}`);
    else if (missed !== total - expect) fail(`${list}: "fix these" lists ${missed}, expected ${total - expect}`);
    else console.log(`${list.padEnd(7)} (${mode}): ${score} ✓`);
  }
  await pg.goto(base + '/katara-study/'); await pg.waitForTimeout(400);
  const hist = await pg.evaluate(() => Object.entries(JSON.parse(localStorage.getItem('mochi-mini-kitchen-v1')).mastery).map(([k, v]) => [k, v.h]));
  if (mode === 'right' && hist.some(([, h]) => h.some(x => !x))) fail('a word was marked wrong after all-right tests');
  if (mode === 'wrong' && hist.some(([, h]) => h.some(x => x))) fail('a word was marked right after all-wrong tests');
  await pg.screenshot({ path: path.join(__dirname, `e2e_${mode}_home.png`), fullPage: true });
  console.log('words tracked:', hist.length, '· page errors:', JSON.stringify(errs)); if (errs.length) fails++;
  await b.close(); srv.close(); process.exit(fails ? 1 : 0);
})();
