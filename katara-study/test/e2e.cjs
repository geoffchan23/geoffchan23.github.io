// End-to-end in WebKit (Safari's engine) on an iPhone: take real practice quizzes by tapping,
// then check the score screen, the fix-it lists and the hearts.
// Usage: node e2e.cjs <right|wrong|mixed> <runs>
const pw = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  const base = `http://localhost:${srv.address().port}`;
  const mode = process.argv[2] || 'right', runs = +(process.argv[3] || 2);
  const b = await pw.webkit.launch(); const pg = await (await b.newContext({ ...pw.devices['iPhone 13'] })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  let fails = 0; const fail = (m) => { fails++; console.log('FAIL', m); };
  await pg.goto(base + '/katara-study/'); await pg.evaluate(() => localStorage.clear());
  for (let run = 0; run < runs; run++) {
    await pg.goto(base + '/katara-study/?screen=test&debug'); await pg.waitForTimeout(500);
    const [m, f] = await pg.evaluate(async () => { const M = await import('/katara-study/js/matter.js'); const I = await import('/katara-study/js/items.js');
      const [m, f] = window.__test; return [{ ids: m.ids, words: Object.fromEntries(M.WORDS.map(w => [w.id, w.word])) }, { slots: I.flowSlots(f) }]; });
    // Part A: matching (right: every row; wrong: shifted; mixed: first 5 right, last 4 rotated among themselves)
    const target = (r) => mode === 'right' ? m.ids[r] : mode === 'wrong' ? m.ids[(r + 1) % 9] : r < 5 ? m.ids[r] : m.ids[5 + ((r - 5 + 1) % 4)];
    for (let r = 0; r < 9; r++) {
      await pg.tap(`.m-row[data-i="${r}"] .m-def`);
      for (const c of await pg.$$('.chip-w')) if ((await c.textContent()).trim() === m.words[target(r)]) { await c.tap(); break; }
    }
    const filled = await pg.$$eval('.m-slot.filled', e => e.length); if (filled !== 9) fail(`matching: ${filled}/9 filled`);
    const expA = mode === 'right' ? 9 : mode === 'wrong' ? 0 : 5;
    await pg.tap('.test-nav .next'); await pg.waitForTimeout(250);
    // Part B: flowchart (right: all; wrong: every label flipped; mixed: first question flipped)
    for (const s of f.slots) {
      const flip = mode === 'wrong' || (mode === 'mixed' && s.q === 'f-separate');
      const v = flip ? (s.answer === 'yes' ? 'no' : 'yes') : s.answer;
      await pg.tap(`.fl-label[data-key="${s.key}"]`, { force: true });
      await pg.tap(`.yn.${v}`, { force: true });
    }
    const labels = await pg.$$eval('.fl-label.filled', e => e.length); if (labels !== 6) fail(`flowchart: ${labels}/6 filled`);
    const expB = mode === 'right' ? 6 : mode === 'wrong' ? 0 : 4;
    await pg.tap('.test-nav .next'); await pg.waitForTimeout(250);
    if (await pg.$('.rv-warn')) fail('review says the quiz isn\'t finished: ' + await pg.$eval('.rv-warn', e => e.textContent));
    await pg.tap('.submit'); await pg.waitForTimeout(1000);
    const score = await pg.$eval('.rs-score b', e => e.textContent.replace(/\s/g, ''));
    const secs = await pg.$$eval('.rs-sec b', e => e.map(x => x.textContent));
    const missA = await pg.$$eval('.miss', e => e.length), wrongB = await pg.$$eval('.fl-label.wrong', e => e.length);
    const exp = expA + expB;
    if (score !== `${exp}/15`) fail(`run ${run + 1} (${mode}): screen shows ${score}, expected ${exp}/15 (${secs.join(', ')})`);
    else if (missA !== 9 - expA || wrongB !== 6 - expB) fail(`fix-it lists: ${missA} matching, ${wrongB} flowchart; expected ${9 - expA}, ${6 - expB}`);
    else console.log(`run ${run + 1} (${mode}): ${score} ✓  matching ${secs[0]} · flowchart ${secs[1]}`);
  }
  await pg.goto(base + '/katara-study/'); await pg.waitForTimeout(400);
  const hist = await pg.evaluate(() => Object.entries(JSON.parse(localStorage.getItem('mochi-mini-kitchen-v1')).mastery).map(([k, v]) => [k, v.h]));
  if (hist.length !== 12) fail(`expected 12 things tracked (9 words + 3 flowchart questions), got ${hist.length}`);
  if (mode === 'right' && hist.some(([, h]) => h.some(x => !x))) fail('something marked wrong after all-right quizzes');
  if (mode === 'wrong' && hist.some(([, h]) => h.some(x => x))) fail('something marked right after all-wrong quizzes');
  console.log('tracked:', hist.length, '· page errors:', JSON.stringify(errs)); if (errs.length) fails++;
  await b.close(); srv.close(); process.exit(fails ? 1 : 0);
})();
