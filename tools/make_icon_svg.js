// node tools/make_icon_svg.js — writes www/img/icon-konark.svg: a Konark wheel (24 spokes: 8 broad, 16 slender,
// studded rim, medallions), a svastika inside it, and a seated sage in meditation at the centre.
const fs = require('fs'), path = require('path');
const C = 256, P = (r, a) => [C + r * Math.cos(a), C + r * Math.sin(a)], f = v => v.toFixed(1);
let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs>
 <radialGradient id="bg" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#c8141e"/><stop offset=".6" stop-color="#8a0a10"/><stop offset="1" stop-color="#4a0307"/></radialGradient>
 <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".45" stop-color="#f2c14e"/><stop offset="1" stop-color="#a8701a"/></linearGradient>
 <radialGradient id="hub" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#5a0a10"/><stop offset="1" stop-color="#2a0306"/></radialGradient>
 <radialGradient id="halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
</defs>
<rect width="512" height="512" fill="url(#bg)"/>
<g fill="none" stroke="url(#gold)">`;
// rim: a thick studded tyre, an inner ring
s += `<circle cx="${C}" cy="${C}" r="226" stroke-width="18"/><circle cx="${C}" cy="${C}" r="204" stroke-width="5"/>`;
s += '</g><g fill="#5a0a10">';
for (let i = 0; i < 32; i++) { const [x, y] = P(226, i * Math.PI / 16); s += `<circle cx="${f(x)}" cy="${f(y)}" r="4.2"/>`; }
s += '</g>';
// spokes: 8 broad tapered spokes with a medallion each, 8 slender ones between
s += '<g fill="url(#gold)" stroke="#4a1a00" stroke-width="1.5">';
for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, w1 = 0.15, w2 = 0.07;
  const p = [P(122, a - w1), P(202, a - w2), P(202, a + w2), P(122, a + w1)]; s += `<polygon points="${p.map(q => q.map(f).join(',')).join(' ')}"/>`;
  const [mx, my] = P(166, a); s += `<circle cx="${f(mx)}" cy="${f(my)}" r="10" fill="#8a0a10" stroke="#fff1b8" stroke-width="3"/>`; }
s += '</g><g stroke="url(#gold)" stroke-width="5" stroke-linecap="round">';
for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2 + Math.PI / 8;
  const [x1, y1] = P(122, a), [x2, y2] = P(202, a); s += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`; }
s += '</g>';
// hub: a dark disc in a gold ring
s += `<circle cx="${C}" cy="${C}" r="122" fill="url(#hub)" stroke="url(#gold)" stroke-width="7"/>`;
// the svastika, large, behind the sage: its hooked arm-ends stand clear of the figure
const L = 92, H = 56, sw = 15;
s += `<g stroke="#f2c14e" stroke-width="${sw}" stroke-linecap="butt" stroke-linejoin="miter" fill="none" opacity=".95">
  <path d="M${C} ${C} V${C - L} H${C + H}"/><path d="M${C} ${C} H${C + L} V${C + H}"/>
  <path d="M${C} ${C} V${C + L} H${C - H}"/><path d="M${C} ${C} H${C - L} V${C - H}"/></g>
  <g fill="#f2c14e"><circle cx="${C + 50}" cy="${C - 50}" r="8"/><circle cx="${C + 50}" cy="${C + 50}" r="8"/><circle cx="${C - 50}" cy="${C + 50}" r="8"/><circle cx="${C - 50}" cy="${C - 50}" r="8"/></g>`;
// the sage in meditation: a dark figure with a bright outline, seated on a lotus
const X = C, Y = C + 6, k = (dx, dy) => `${f(X + dx)} ${f(Y + dy)}`;
s += `<g stroke="#fff1b8" stroke-width="3.5" stroke-linejoin="round" fill="#3a0408">
  <path d="M${k(-58, 50)} Q${k(-62, 30)} ${k(-34, 30)} L${k(34, 30)} Q${k(62, 30)} ${k(58, 50)} Q${k(0, 62)} ${k(-58, 50)} Z"/>
  <path d="M${k(-11, -30)} Q${k(-36, -28)} ${k(-40, -10)} L${k(-46, 22)} Q${k(-30, 34)} ${k(0, 32)} Q${k(30, 34)} ${k(46, 22)} L${k(40, -10)} Q${k(36, -28)} ${k(11, -30)} Z"/>
  <path d="M${k(-40, -8)} Q${k(-28, 14)} ${k(-12, 24)} M${k(40, -8)} Q${k(28, 14)} ${k(12, 24)}" fill="none" stroke-width="3"/>
  <ellipse cx="${f(X)}" cy="${f(Y + 24)}" rx="14" ry="6" fill="#f2c14e" stroke="none"/>
  <ellipse cx="${f(X)}" cy="${f(Y - 70)}" rx="10" ry="9"/>
  <circle cx="${f(X)}" cy="${f(Y - 47)}" r="17"/>
  <path d="M${k(-6, -26)} Q${k(0, -16)} ${k(6, -26)}" fill="none" stroke-width="3"/>
  <circle cx="${f(X)}" cy="${f(Y - 54)}" r="2.6" fill="#ff5a3c" stroke="none"/>
  <path d="M${k(-8, -46)} q4 2 7 0 M${k(1, -46)} q4 2 7 0" fill="none" stroke-width="2"/>
</g>
<g fill="url(#gold)" stroke="#4a1a00" stroke-width="1">${[-48, -30, -12, 6, 24, 42].map(d => `<path d="M${k(d, 64)} Q${k(d + 9, 52)} ${k(d + 18, 64)} Q${k(d + 9, 74)} ${k(d, 64)} Z"/>`).join('')}</g>`;
s += '</svg>';
const out = path.join(__dirname, '..', 'www', 'img', 'icon-konark.svg'); fs.writeFileSync(out, s); console.log('wrote', out);
