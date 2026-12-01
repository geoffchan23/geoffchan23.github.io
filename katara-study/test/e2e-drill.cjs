// Play every drill and the flashcards in WebKit answering everything right; the end screen must be perfect.
const pw = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  const base = `http://localhost:${srv.address().port}`;
  const b = await pw.webkit.launch(); const pg = await (await b.newContext({ ...pw.devices['iPhone 13'] })).newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  let fails = 0; const fail = (m) => { fails++; console.log('FAIL', m); };
  await pg.goto(base + '/katara-study/'); await pg.evaluate(() => localStorage.clear());
  for (const [kind, list] of [['write', 'all'], ['mc', 'pique'], ['rev', 'serieux'], ['match', 'quoi'], ['write', 'arrange'], ['weak', 'all']]) {
    await pg.goto(base + `/katara-study/?screen=drill&kind=${kind}&list=${list}&debug`); await pg.waitForTimeout(500);
    const n = await pg.evaluate(() => window.__drill.length);
    let maxPts = 0, sawRound2 = false;
    for (let i = 0; i < n; i++) {
      const it = await pg.evaluate(async (i) => { const F = await import('/katara-study/js/french.js'); const x = window.__drill[i]; return { type: x.type, correct: x.options ? x.options.findIndex(o => o.correct) : null, en: x.id && F.BY[x.id].en, labels: x.ids && x.ids.map(F.enLabel), roundStart: x.roundStart }; }, i);
      if (it.roundStart) sawRound2 = !!(await pg.$('.round2'));
      if (it.type === 'mc' || it.type === 'rev') await (await pg.$$('.opt'))[it.correct].tap();
      else if (it.type === 'write') { const before = await pg.$eval('.sa-input', e => e.value); if (before) fail(`box starts with "${before}"`); await pg.tap('.sa-input'); await pg.keyboard.type(it.en); await pg.tap('.check'); }
      else if (it.type === 'match') {
        for (let r = 0; r < it.labels.length; r++) { await pg.tap(`.m-row[data-i="${r}"] .m-def`); for (const c of await pg.$$('.chip-w')) if ((await c.textContent()).trim() === it.labels[r]) { await c.tap(); break; } }
        await pg.tap('.check');
      }
      maxPts += it.type === 'match' ? it.labels.length : 1;
      await pg.waitForTimeout(250);
      const head = await pg.$eval('.fb-head', e => e.textContent).catch(() => '(no feedback)');
      if (/not quite|no feedback/i.test(head)) fail(`${kind} Q${i + 1} (${it.type}) marked "${head}" for a correct answer`);
      await pg.tap('.q-feedback .next'); await pg.waitForTimeout(200);
    }
    await pg.waitForTimeout(500);
    const score = await pg.$eval('.rs-score b', e => e.textContent.replace(/\s/g, '')).catch(() => '?');
    if (score !== `${maxPts}/${maxPts}`) fail(`${kind} drill: end screen shows ${score}, expected ${maxPts}/${maxPts}`);
    else console.log(`${kind.padEnd(5)} drill (${list}): ${n} questions, ${score} ✓${kind === 'weak' ? (sawRound2 ? ' · Round 2 header shown' : ' · NO Round 2 header') : ''}`);
    if (kind === 'weak' && !sawRound2) fails++;
  }
  // flashcards: flip, know, still learning
  await pg.goto(base + '/katara-study/?screen=cards&list=quoi'); await pg.waitForTimeout(500);
  const count = () => pg.$eval('.fc-count', e => e.textContent);
  const c0 = await count(); await pg.tap('.flip'); await pg.waitForTimeout(700);
  if (!(await pg.$('.flip.flipped'))) fail('flashcard did not flip');
  await pg.tap('.know', { force: true }); await pg.waitForTimeout(200); const c1 = await count();
  if (!/^1 known/.test(c1)) fail(`after "I know it": ${c1} (was ${c0})`); else console.log(`flashcards: ${c0} → ${c1} ✓`);
  console.log('page errors:', JSON.stringify(errs)); if (errs.length) fails++;
  await b.close(); srv.close(); process.exit(fails ? 1 : 0);
})();
