// node tests/ui_v13.js <puppeteer-core dir> <out dir> — the v1.8 screens (home, chakras, today, sādhanā, counter, kuṇḍalī, muhūrta year, stotra) in three languages.
const path = require('path'), http = require('http'), fs = require('fs');
const puppeteer = require(path.join(process.argv[2], 'node_modules', 'puppeteer-core'));
const OUT = process.argv[3]; fs.mkdirSync(OUT, { recursive: true });
const ROOT = path.join(__dirname, '..', 'build', 'www');
const TYPES = { '.svg': 'image/svg+xml', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.tsv': 'text/plain' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }).listen(8767);
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage(), errors = [];
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push('HTTP ' + r.status() + ' ' + r.url()); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await p.goto('http://localhost:8767/');

  for (const lang of ['bn', 'hi', 'en']) {
    await p.evaluate(l => { localStorage.clear(); localStorage.setItem('sd.lang', JSON.stringify(l));
      localStorage.setItem('sd.profiles', JSON.stringify([{ name: 'A', date: { y: 1994, m: 5, d: 31, h: 6, mi: 30, s: 0 }, place: { name: 'Kolkata', lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata' }, clock: 'auto' },
        { name: 'B', date: { y: 1993, m: 11, d: 2, h: 4, mi: 10, s: 0 }, place: { name: 'Kolkata', lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata' }, clock: 'auto' }])); }, lang);
    for (const [r, sel] of [['', '.home .btn'], ['profiles', '[data-use]'], ['chakra', '.yantras .yt'], ['dina', '#vc'], ['sadhana', '.mantra'], ['jc/ju/324', '#tap'], ['agami', '#af'], [`sadhana/${new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10)}`, '.mantra'], ['kundali', '#plate svg'], ['kundali/vicara', '.card'], ['kundali/vicara/drishti', '.kt'], ['kundali/vicara/gochara', '.day'], ['kundali/vicara/yoga', '.day'], ['kundali/vicara/dasha', '.card'], ['naam/3/0/f', '.kt'], ['kundali/vicara/sud', '.kt'], ['kundali/vicara/granth', '#granth .card'], ['varsha', '#vres .card'], ['prashna/trade', '#pres .card'], ['kundali/vicara/sum', '#areas .card'], ['stotra/3/short', '.verse'], ['ratna', '.card'], ['rudra', '.card'], ['stats', 'svg'], ['prashna', '.btn'], ['kundali/vicara/graha', '#vx .card'], ['kundali/vicara/ashtaka', '.kt'], ['kundali/vicara/jaimini', '#vx .card'], ['kundali/vicara/yoga', '#brr .card'], ['edit/new', 'form'], ['jc/ra/108', 'button'], ['naam', 'form'], ['naam', '#nall .seg'], ['dina/2026-12-20', '.datebar'], ['kundali/vicara/dasha', '#dbk .card'], ['kundali', '#kyb .card'], ['naam', '.kt'], ['muhurta', '.seg'], ['stotra', '.seg'], ['stotra/29', '.verse']]) {
      await p.goto(`http://localhost:8767/#/${r}`); await p.reload(); await p.waitForSelector(sel, { timeout: 30000 });
      if (r === 'jc/ju/324') { for (let i = 0; i < 5; i++) await p.$eval('#tap', x => x.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); }
      await new Promise(z => setTimeout(z, 600));
      await p.screenshot({ path: `${OUT}/${(r || 'home').replace(/\//g, '_').replace(/\d{4}-\d\d-\d\d/, 'ahead')}-${lang}.png`, fullPage: !['chakra', 'jc/ju/324', ''].includes(r) });
      if (lang !== 'bn') { const txt = await p.$eval('main', e => { const c = e.cloneNode(true); c.querySelectorAll('[data-sc]').forEach(x => x.remove()); return c.innerText; }); const m = txt.match(/[ঀ-৿][^\n]{0,40}/); if (m) errors.push(`${lang} ${r}: Bengali text: ${m[0]}`); }
    }
    // moving between screens without a reload: the clock must keep running and muhūrta must finish
    await p.goto('http://localhost:8767/#/chakra'); await p.reload(); await p.waitForSelector('.yantras .yt');
    await p.$eval('a.yt[href="#/dina"]', x => x.click()); await p.waitForSelector('#vc');
    await new Promise(z => setTimeout(z, 600)); const c1 = await p.$eval('#vc', e => e.textContent); await new Promise(z => setTimeout(z, 1500)); const c2 = await p.$eval('#vc', e => e.textContent);
    if (c1 === c2) errors.push(`${lang}: Vedic clock not running (${c1})`);
    await p.evaluate(() => { location.hash = '#/muhurta'; }); await p.waitForSelector('a.seg');
    await p.$eval('a.seg[href*="anna"]', x => x.click());
    await p.waitForFunction(() => { const t = (document.querySelector('#mst') || {}).textContent || ''; return t && !/…/.test(t); }, { timeout: 180000 });
    console.log(lang, 'annaprashan via click:', await p.$eval('#mst', e => e.textContent));
    for (const st of ['north', 'south']) { await p.evaluate(() => { location.hash = '#/kundali'; }); await p.waitForSelector('[data-st]'); await p.$eval(`[data-st="${st}"]`, x => x.click()); await new Promise(z => setTimeout(z, 300)); await p.screenshot({ path: `${OUT}/kundali_${st}-${lang}.png` }); }
    console.log(lang, 'counter:', await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('sd.jc')))));
    await p.goto('http://localhost:8767/#/muhurta/garbha%40mc'); await p.reload();
    await p.waitForFunction(() => /\S/.test((document.querySelector('#mst') || {}).textContent || '') && !/…/.test(document.querySelector('#mst').textContent), { timeout: 120000 });
    console.log(lang, 'garbha:', await p.$eval('#mst', e => e.textContent), await p.$$eval('#mres .win', x => x.length));
    await p.screenshot({ path: `${OUT}/muhurta_garbha-${lang}.png`, fullPage: false });
  }
  console.log(errors.length ? 'ERRORS\n' + errors.join('\n') : 'no page errors');
  await b.close(); srv.close(); process.exit(errors.length ? 1 : 0);
})();
