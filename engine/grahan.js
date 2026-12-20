// Eclipses (grahaṇa) seen from a place — for the vrata calendar's snāna, dāna and japa days.
// Solar: the Sun's and Moon's topocentric places (geocentric equatorial from Swiss Ephemeris, minus the observer's
// position on the Earth); an eclipse is seen while the discs overlap and the Sun is above the horizon.
// Lunar: the Moon's centre against the Earth's umbra (radius 1.02 × (π☾ + π☉ − s☉), Danjon's enlargement);
// only umbral eclipses are listed (penumbral ones are not kept as grahaṇa), seen while the Moon is above the horizon.
// Times come to within a minute or two of the published ones.
(function (root) {
  'use strict';
  const SWE = () => root.SWE || (typeof require !== 'undefined' && require('./swe.js'));
  const D = Math.PI / 180, AU = 149597870.7, RE = 6378.137, RM = 1737.4, RS = 696000;
  const EQ = 2 | 2048;   // Swiss Ephemeris, equatorial (RA, Dec), apparent

  // Greenwich mean sidereal time, degrees (IAU 1982; good to a fraction of a second here)
  function gmst(jd) { const T = (jd - 2451545) / 36525; return ((280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T) % 360 + 360) % 360; }
  // body → unit-free vector in km (equatorial, of date)
  function vec(jd, ipl) { const p = SWE().calc(jd, ipl, EQ), r = p.dist * AU, a = p.lon * D, d = p.lat * D;
    return [r * Math.cos(d) * Math.cos(a), r * Math.cos(d) * Math.sin(a), r * Math.sin(d)]; }
  function observer(jd, lat, lon) { const th = (gmst(jd) + lon) * D, f = lat * D; return [RE * Math.cos(f) * Math.cos(th), RE * Math.cos(f) * Math.sin(th), RE * Math.sin(f)]; }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = v => Math.hypot(v[0], v[1], v[2]);
  const ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (len(a) * len(b))))) / D;
  // altitude of a topocentric direction v
  function alt(jd, v, lat, lon) { const z = observer(jd, lat, lon); return 90 - ang(v, z); }

  // solar: separation of centres and the two radii (degrees), Sun's altitude
  function solarAt(jd, p) { const o = observer(jd, p.lat, p.lon), s = sub(vec(jd, 0), o), m = sub(vec(jd, 1), o);
    return { sep: ang(s, m), rs: Math.asin(RS / len(s)) / D, rm: Math.asin(RM / len(m)) / D, alt: alt(jd, s, p.lat, p.lon) }; }
  // lunar: Moon's distance from the umbra's axis, umbral radius, Moon's radius, Moon's altitude
  function lunarAt(jd, p) { const s = vec(jd, 0), m = vec(jd, 1), anti = [-s[0], -s[1], -s[2]];
    const pm = Math.asin(RE / len(m)) / D, ps = Math.asin(RE / len(s)) / D, ss = Math.asin(RS / len(s)) / D;
    return { sep: ang(m, anti), ru: 1.02 * (pm + ps - ss), rm: Math.asin(RM / len(m)) / D, alt: alt(jd, sub(m, observer(jd, p.lat, p.lon)), p.lat, p.lon) }; }

  const edge = (f, a, b) => { for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (f(m) === f(a)) a = m; else b = m; } return (a + b) / 2; };

  // eclipses near each new and full moon between jd0 and jd1 (UT), seen from place p {lat, lon}
  function list(jd0, jd1, p, elong) {
    const out = [];
    const el = j => elong(j), solve = (t, g) => { let a = g, b = g + 0.1; const f = j => ((el(j) - t + 540) % 360) - 180; let fa = f(a), fb = f(b);
      for (let i = 0; i < 40 && Math.abs(fb) > 1e-7; i++) { const c = b - fb * (b - a) / (fb - fa); a = b; fa = fb; b = c; fb = f(b); } return b; };
    let nm = solve(0, jd0 - ((el(jd0)) / 12.19));
    if (nm < jd0 - 16) nm += 29.53;
    for (let k = 0; nm - 15 < jd1 && k < 40; k++) {
      for (const [kind, t0] of [['surya', solve(0, nm)], ['chandra', solve(180, nm + 14.77)]]) {
        if (t0 < jd0 - 0.3 || t0 > jd1 + 0.3) continue;
        const at = kind === 'surya' ? j => solarAt(j, p) : j => lunarAt(j, p);
        const on = j => { const x = at(j); return kind === 'surya' ? x.sep < x.rs + x.rm : x.sep < x.ru + x.rm; };
        const quick = at(t0); if (kind === 'surya' ? quick.sep > 1.6 : quick.sep > quick.ru + quick.rm + 0.6) continue;
        // scan ±7 hours in 4-minute steps for the stretch with overlap
        let a = null, b = null; const st = 4 / 1440;
        for (let j = t0 - 0.3; j <= t0 + 0.3; j += st) { if (on(j)) { if (a === null) a = j; b = j; } }
        if (a === null) continue;
        const start = edge(on, a - st, a), end = edge(on, b, b + st);
        // greatest phase and magnitude; whether and when it is above the horizon
        let best = null, vis = [];
        for (let j = start; j <= end; j += 1 / 1440) { const x = at(j), up = x.alt > -0.6;
          const mag = kind === 'surya' ? (x.rs + x.rm - x.sep) / (2 * x.rs) : (x.ru + x.rm - x.sep) / (2 * x.rm);
          if (!best || mag > best.mag) best = { t: j, mag }; if (up) vis.push(j); }
        if (!vis.length) continue;
        const total = kind === 'chandra' ? best.mag >= 1 : (() => { const x = at(best.t); return x.rm >= x.rs && x.sep < x.rm - x.rs; })();
        out.push({ kind, start, end, max: best.t, mag: best.mag, total, seenFrom: vis[0], seenTo: vis[vis.length - 1], wholeSeen: vis[0] - start < 2 / 1440 && end - vis[vis.length - 1] < 2 / 1440 });
      }
      nm = solve(0, nm + 29.53);
    }
    return out.sort((x, y) => x.start - y.start);
  }

  const Grahan = { list, solarAt, lunarAt };
  root.Grahan = Grahan;
  if (typeof module !== 'undefined') module.exports = Grahan;
})(typeof window !== 'undefined' ? window : globalThis);
