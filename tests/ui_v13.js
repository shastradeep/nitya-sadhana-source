// node tests/ui_v13.js <puppeteer-core dir> <out dir> — the v1.3–1.7 screens still in use (gems, matching, Āyurveda, a stotra; the rest moved to ui_v18.js) in three languages.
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
    for (const [r, sel] of [['milan', '#kres table'], ['ayurveda', '#ay .card'], ['stotra/2', '.verse']]) {
      await p.goto(`http://localhost:8767/#/${r}`); await p.reload(); await p.waitForSelector(sel, { timeout: 20000 });
      const bs = await p.$('[data-srcl]'); if (bs) await bs.click();
      await p.screenshot({ path: `${OUT}/${r.replace('/', '_')}-${lang}.png`, fullPage: r !== 'stotra/2' });
      if (lang !== 'bn') { const txt = await p.$eval('main', e => { const c = e.cloneNode(true); c.querySelectorAll('[data-sc]').forEach(x => x.remove()); return c.innerText; }); const m = txt.match(/[\u0980-\u09ff][^\n]{0,40}/); if (m) errors.push(`${lang} ${r}: Bengali text: ${m[0]}`); }
    }
    await p.goto('http://localhost:8767/#/ayurveda'); await p.waitForSelector('#pf');
    await p.$eval('#pf input[name=pitta]', x => x.click()); await p.$eval('#pf button', x => x.click());
    const pr = await p.$eval('#pres', e => e.innerText); if (!pr.trim()) errors.push(lang + ' prakriti: no result');
    const cd = await p.$eval('main .card', e => e.innerText.split('\n').slice(0, 2).join(' / ')); console.log(lang, 'chart:', cd, '| yogas', await p.$$eval('#ay .card b', x => x.length));
    console.log(lang, 'prakriti:', pr, '|', await p.$eval('.card', e => e.innerText.split('\n').slice(0, 3).join(' / ')));
    await p.goto('http://localhost:8767/#/more'); await p.waitForSelector('#sf');
  }
  console.log(errors.length ? 'ERRORS\n' + errors.join('\n') : 'no page errors');
  await b.close(); srv.close(); process.exit(errors.length ? 1 : 0);
})();
