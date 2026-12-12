// Real-tap run of Mochi's Four Seasons in WebKit (Safari engine) and Chromium on several devices.
// Plays perfect / all-wrong / mixed games and quizzes, checks scores, and checks nothing is cut off or overflows.
const pw = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const dir = path.resolve(__dirname, '..');
const skeleton = (b) => `<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>${b}</body></html>`;
const DEVICES = (process.env.DEVS || 'iPhone 13,iPhone SE,iPad (gen 7),iPad (gen 7) landscape,Galaxy S8').split(',');

(async () => {
  const { WORDS, SENTENCES } = await import(path.join(dir, 'content.js'));
  const srv = http.createServer((q, r) => {
    const p = q.url.split('?')[0];
    if (p === '/') { r.writeHead(200, { 'content-type': 'text/html' }); r.end(skeleton(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'))); return; }
    fs.readFile(path.join(dir, p), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': 'text/javascript' }); r.end(d); });
  }).listen(0);
  const base = `http://localhost:${srv.address().port}/`;
  let fails = 0; const fail = (m) => { fails++; console.log('FAIL', m); };
  const shotDir = path.join(__dirname, 'shots'); fs.mkdirSync(shotDir, { recursive: true });
  const wordBy = (fr) => WORDS.find(w => w.fr === fr);
  const sentBy = (txt) => SENTENCES.find(s => s.s.replace('___', '').replace(/\s+/g, '') === txt.replace(/\s+/g, ''));
  const enText = (w) => (w.en === '90' ? '90 (ninety)' : w.en);

  for (const dev of DEVICES) {
    const engine = /Galaxy|Pixel/.test(dev) ? pw.chromium : pw.webkit;
    const b = await engine.launch(); const ctx = await b.newContext({ ...pw.devices[dev] });
    const pg = await ctx.newPage(); const tag = dev.replace(/[^a-z0-9]+/gi, '_');
    const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    pg.on('dialog', d => d.accept());
    const shot = (n) => pg.screenshot({ path: path.join(shotDir, `${tag}_${n}.png`), fullPage: true });
    // layout: nothing wider than the screen, no text clipped inside buttons
    const layout = async (where) => {
      const bad = await pg.evaluate(() => {
        const out = []; const W = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth > W + 1) out.push('page scrolls sideways ' + document.documentElement.scrollWidth + '>' + W);
        for (const el of document.querySelectorAll('#app *')) {
          const r = el.getBoundingClientRect(); if (!r.width) continue;
          if (r.right > W + 1 || r.left < -1) out.push('off-screen: ' + el.tagName + '.' + el.className + ' ' + (el.textContent || '').slice(0, 30));
          if ((el.matches('button, .opt, .inp, .fr-word, .fr-sent, label, .season-tag')) && el.scrollWidth > el.clientWidth + 1) out.push('clipped: ' + el.className + ' ' + (el.textContent || '').slice(0, 30));
        }
        // overlapping siblings inside rows/grids
        for (const g of document.querySelectorAll('.opts3, .seasons, .modes, .alist li, .bar, .write, .parts, .actions, .fb-card')) {
          const kids = [...g.children].filter(k => k.getBoundingClientRect().width);
          for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
            const a = kids[i].getBoundingClientRect(), c = kids[j].getBoundingClientRect();
            const ox = Math.min(a.right, c.right) - Math.max(a.left, c.left), oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
            if (ox > 2 && oy > 2) out.push('overlap in ' + g.className + ': ' + kids[i].className + ' / ' + kids[j].className);
          }
        }
        return [...new Set(out)].slice(0, 8);
      });
      bad.forEach(x => fail(`${dev} ${where}: ${x}`));
    };
    const tap = (sel) => pg.locator(sel).first().tap({ force: true });

    await pg.goto(base); await pg.waitForSelector('.mode');
    await layout('home'); await shot('home');

    // ---- games: perfect, all wrong, mixed ----
    for (const mode of ['right', 'wrong', 'mixed']) {
      await tap('.m-game'); await pg.waitForSelector('.qcard');
      let n = 0, expect = 0, retries = 0;
      while (await pg.$('.qcard')) {
        const isRetry = !!(await pg.$('.part-tag.again'));
        const beRight = isRetry ? true : mode === 'right' ? true : mode === 'wrong' ? false : n % 2 === 0;
        if (isRetry) retries++;
        if (await pg.$('form.write')) {
          const fr = (await pg.textContent('.fr-word')).trim(); const w = wordBy(fr);
          if (!w) { fail('unknown word ' + fr); break; }
          await pg.locator('#ans').tap();
          await pg.fill('#ans', beRight ? (n % 3 === 0 ? w.en.toUpperCase() : w.en) : 'zzz');
          await tap('#check');
        } else if (await pg.$('.fr-sent')) {
          const txt = await pg.$eval('.fr-sent', e => { const c = e.cloneNode(true); c.querySelectorAll('.gap').forEach(g => g.remove()); return c.textContent; });
          const s = sentBy(txt);
          if (!s) { fail('unknown sentence ' + txt); break; }
          const opts = await pg.$$eval('.opt', bs => bs.map(b => b.dataset.o));
          if (opts.length !== 3 || !opts.includes(s.a)) fail('bad options ' + opts);
          await tap(`.opt[data-o="${beRight ? s.a : s.w[0]}"]`);
        } else {
          const en = (await pg.textContent('.fr-word')).replace(/[“”]/g, '').trim();
          const w = WORDS.find(x => enText(x) === en);
          const opts = await pg.$$eval('.opt', bs => bs.map(b => b.dataset.o));
          if (!w || !opts.includes(w.fr)) { fail('reverse question broken ' + en); break; }
          await tap(`.opt[data-o="${CSS_esc(beRight ? w.fr : opts.find(o => o !== w.fr))}"]`);
        }
        await pg.waitForSelector('.fb-card');
        const ok = await pg.$eval('.fb-card', e => e.classList.contains('ok'));
        if (ok !== beRight) fail(`${dev} ${mode} q${n + 1}: feedback says ${ok}, expected ${beRight}`);
        if (!isRetry && beRight) expect++;
        if (n === 1 && mode === 'mixed') { await layout('game feedback'); await shot('game_fb'); }
        // Next button must be on screen after feedback scrolls in
        await pg.waitForTimeout(450);
        const vis = await pg.$eval('#next', e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; });
        if (!vis) fail(`${dev} ${mode} q${n + 1}: Next button not on screen`);
        await tap('#next'); n++;
        if (n > 40) { fail('game never ends'); break; }
      }
      await pg.waitForSelector('.score');
      const score = await pg.textContent('.score');
      if (score.replace(/\s/g, '') !== `${expect}/12`) fail(`${dev} game ${mode}: score ${score}, expected ${expect}/12`);
      if (mode === 'wrong' && retries !== 12) fail(`${dev} wrong game: ${retries} retries, expected 12`);
      if (mode === 'right' && retries) fail(`${dev} perfect game had retries`);
      if (mode === 'mixed') { await layout('game end'); await shot('game_end'); }
      console.log(`${dev} game ${mode}: ${score} (${n} questions incl. ${retries} retries)`);
      await tap('#home'); await pg.waitForSelector('.mode');
    }

    // ---- practice quizzes ----
    for (const mode of ['right', 'wrong', 'mixed', 'blank']) {
      await tap('.m-quiz'); await pg.waitForSelector('.alist');
      if (mode === 'right') { await layout('quiz'); await shot('quiz'); }
      let expect = 0;
      const labels = await pg.$$eval('.alist label', ls => ls.map(l => l.textContent));
      for (let k = 0; k < labels.length; k++) {
        if (mode === 'blank' && k > 2) break;
        const w = wordBy(labels[k]); const good = mode === 'right' || (mode === 'mixed' && k % 2 === 0) || mode === 'blank';
        await pg.locator('#a' + k).tap();
        await pg.locator('#a' + k).pressSequentially(good ? (k === 3 ? w.en + ' ' : w.en) : (w.fr.startsWith("l'hiver") ? 'summer' : 'xyz'));
        if (good) expect++;
      }
      // Safari must not carry text between boxes
      const vals = await pg.$$eval('.alist .inp', is => is.map(i => i.value));
      if (mode !== 'blank') labels.forEach((l, k) => { const w = wordBy(l), good = mode === 'right' || (mode === 'mixed' && k % 2 === 0); if (good && vals[k].trim().toLowerCase() !== w.en.toLowerCase()) fail(`${dev} quiz box ${k} holds "${vals[k]}"`); });
      const sents = await pg.$$eval('.blist .sent', ps => ps.map(p => { const c = p.cloneNode(true); c.querySelectorAll('.gap').forEach(g => g.remove()); return c.textContent; }));
      for (let k = 0; k < sents.length; k++) {
        if (mode === 'blank' && k > 2) break;
        const s = sentBy(sents[k]); if (!s) { fail('quiz sentence unknown ' + sents[k]); continue; }
        const good = mode === 'right' || (mode === 'mixed' && k % 3 !== 0) || mode === 'blank';
        await tap(`.opt[data-k="${k}"][data-o="${good ? s.a : s.w[1]}"]`);
        if (good) expect++;
      }
      if (mode === 'right') { const done = await pg.textContent('#left'); if (done !== 'All done!') fail('counter says ' + done); }
      await tap('#submit');
      if (mode === 'blank') {
        await pg.waitForSelector('.quit-confirm'); await layout('blank confirm'); await shot('quiz_blank');
        await tap('#keep'); await pg.waitForSelector('#submit'); await tap('#submit'); await pg.waitForSelector('#yes'); await tap('#yes');
      }
      await pg.waitForSelector('.score');
      const score = (await pg.textContent('.score')).replace(/\s/g, '');
      if (score !== `${expect}/28`) fail(`${dev} quiz ${mode}: ${score}, expected ${expect}/28`);
      const marks = await pg.$$eval('.fixes li.no', ls => ls.length);
      if (marks !== 28 - expect) fail(`${dev} quiz ${mode}: ${marks} marked wrong, expected ${28 - expect}`);
      if (mode === 'mixed') { await layout('quiz results'); await shot('quiz_results'); }
      console.log(`${dev} quiz ${mode}: ${score}`);
      await tap('#home'); await pg.waitForSelector('.mode');
    }

    // ---- word list ----
    await tap('.m-words'); await pg.waitForSelector('.wl'); await layout('words'); await tap('#cover'); await shot('words');
    const hidden = await pg.$$eval('.en-w.hid', e => e.length); if (hidden !== 14) fail('cover hides ' + hidden);
    await tap('.wl-row'); if (await pg.$$eval('.en-w.hid', e => e.length) !== 13) fail('tap does not reveal');
    await tap('#back'); await pg.waitForSelector('.mode'); await layout('home after'); await shot('home_after');
    if (!(await pg.textContent('#app')).includes('Last practice quiz')) fail('quiz history not shown');

    errs.forEach(e => fail(`${dev} console: ${e}`));
    await b.close();
  }
  srv.close();
  console.log(fails ? `${fails} FAILURES` : 'E2E OK');
  process.exit(fails ? 1 : 0);
})();
function CSS_esc(s) { return s.replace(/"/g, '\\"'); }
