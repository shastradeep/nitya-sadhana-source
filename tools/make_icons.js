// node tools/make_icons.js <puppeteer-core dir> — render launcher icons from www/img/icon-konark.svg (tools/make_icon_svg.js) with headless Chrome.
const fs = require('fs'), path = require('path');
const puppeteer = require(path.join(process.argv[2], 'node_modules', 'puppeteer-core'));
const ROOT = path.join(__dirname, '..'), RES = path.join(ROOT, 'android', 'res');
const svg = fs.readFileSync(path.join(ROOT, 'www', 'img', 'icon-konark.svg'), 'utf8');
const uri = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
// full: red square with gold rings (legacy + Play); fg: mandala only, inside the adaptive-icon safe zone (66/108)
// full: the whole picture (legacy + Play); fg: the wheel alone on transparency, inside the adaptive-icon safe zone (66/108)
const fgSvg = svg.replace(/<rect width="512" height="512" fill="url\(#bg\)"\/>/, '');
const fgUri = 'data:image/svg+xml;base64,' + Buffer.from(fgSvg).toString('base64');
const page = (size, kind) => kind === 'fg'
  ? `<html><body style="margin:0;width:${size}px;height:${size}px;background:transparent"><img src="${fgUri}" style="position:absolute;left:${size * 0.17}px;top:${size * 0.17}px;width:${size * 0.66}px;height:${size * 0.66}px"></body></html>`
  : `<html><body style="margin:0;width:${size}px;height:${size}px"><img src="${uri}" style="width:${size}px;height:${size}px;border-radius:${size * 0.18}px"></body></html>`;
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage();
  const shot = async (size, kind, out) => {
    await p.setViewport({ width: size, height: size, deviceScaleFactor: 1 });
    await p.setContent(page(size, kind)); fs.mkdirSync(path.dirname(out), { recursive: true });
    await p.screenshot({ path: out, omitBackground: kind === 'fg' });
  };
  const D = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const [d, f] of Object.entries(D)) {
    await shot(48 * f, 'full', path.join(RES, `mipmap-${d}`, 'ic_launcher.png'));
    await shot(108 * f, 'fg', path.join(RES, `mipmap-${d}`, 'ic_launcher_fg.png'));
  }
  await shot(512, 'full', path.join(ROOT, 'store', 'icon-512.png'));
  await b.close(); console.log('icons done');
})();
