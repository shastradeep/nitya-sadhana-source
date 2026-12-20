// node tests/ui_shots.js <puppeteer-core dir> <out dir> — open build/www in headless Chrome at phone size,
// seed one profile, walk the screens, save screenshots, fail on any page error.
const path = require('path'), http = require('http'), fs = require('fs');
const puppeteer = require(path.join(process.argv[2], 'node_modules', 'puppeteer-core'));
const OUT = process.argv[3]; fs.mkdirSync(OUT, { recursive: true });
const ROOT = path.join(__dirname, '..', 'build', 'www');
const TYPES = { '.svg': 'image/svg+xml', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.tsv': 'text/plain' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'));
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(b); });
}).listen(8765);

(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage(); const errors = [];
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); }); p.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) errors.push('HTTP ' + r.status() + ' ' + r.url()); });
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await p.goto('http://localhost:8765/'); await p.waitForSelector('[data-l]');
  await p.screenshot({ path: `${OUT}/0-lang.png` });
  let n = 0, big = '';
  for (const lang of ['bn', 'hi', 'en']) {
    await p.evaluate(l => { localStorage.clear(); localStorage.setItem('sd.lang', JSON.stringify(l)); }, lang);
    await p.goto('http://localhost:8765/#/'); await p.reload(); await p.waitForSelector('.empty');
    if (lang === 'bn') await p.screenshot({ path: `${OUT}/0-empty.png` });
    await p.evaluate(() => { localStorage.setItem('sd.profiles', JSON.stringify([{ name: 'Test', date: { y: 1990, m: 5, d: 15, h: 10, mi: 30, s: 0 },
      place: { name: 'Kolkata', lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata' }, clock: 'auto' }])); });
    await p.reload(); await p.waitForSelector('.task', { timeout: 20000 });
    await p.click('.task input'); await p.click('.task [data-src]');
    await p.screenshot({ path: `${OUT}/1-today-${lang}.png`, fullPage: true });
    n = await p.$$eval('.task', x => x.length);
    // nothing of another language's script on the page
    const txt = await p.$eval('body', e => e.innerText);
    const bad = { bn: /[a-zA-Z]{4,}/, hi: /[\u0980-\u09ff]/, en: /[\u0980-\u09ff]/ }[lang];
    const strip = txt.replace(/Sadhana|Swiss Ephemeris|Astrodienst|GeoNames|AGPL|IAST|Android|Medinipur|Kolkata|Test/g, '');
    if (lang !== 'bn' && bad.test(strip)) errors.push(`${lang}: Bengali text on the page: ` + (strip.match(/[\u0980-\u09ff][^\n]{0,40}/) || [''])[0]);
    await p.goto('http://localhost:8765/#/japa/new/sa'); await p.waitForSelector('#jf');
    await p.click('#jf button'); await p.waitForSelector('#plus');
    for (let i = 0; i < 3; i++) await p.click('#plus');
    await p.click('#mala');
    await p.screenshot({ path: `${OUT}/3-japa-${lang}.png` });
    big = await p.$eval('.big', e => e.textContent);
    await p.goto('http://localhost:8765/#/more'); await p.waitForSelector('#sf');
    await p.screenshot({ path: `${OUT}/6-more-${lang}.png`, fullPage: true });
    const more = await p.$eval('body', e => e.innerText);
    if (lang !== 'bn' && /[\u0980-\u09ff]/.test(more.replace('বাংলা', '').replace('ভাষা বেছে নিন', ''))) errors.push(`${lang}: Bengali on More page`);
    console.log(lang, 'tasks', n, 'japa', big);
  }
  // dark mode
  await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
  await p.goto('http://localhost:8765/#/'); await p.waitForSelector('.task');
  await p.screenshot({ path: `${OUT}/7-today-dark.png` });
  await p.goto('http://localhost:8765/#/japa'); await p.waitForSelector('.card'); await p.click('.card');
  await p.waitForSelector('#plus'); await p.screenshot({ path: `${OUT}/8-japa-dark.png` });
  await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  await p.goto('http://localhost:8765/#/edit/new'); await p.waitForSelector('#pf');
  await p.type('input[name=q]', 'Howrah'); await p.waitForSelector('.hit', { timeout: 15000 });
  await p.screenshot({ path: `${OUT}/5-profile-form.png` });
  console.log(`tasks today: ${n}, japa today after 3 + 1 mala: ${big}`);
  console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
  await b.close(); srv.close(); process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
