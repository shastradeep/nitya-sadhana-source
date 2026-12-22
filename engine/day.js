// "Today" — the day as a whole: Sun and Moon rising and setting, the Vedic clock, pañcāṅga with end times, the Sun's
// nakṣatra, and the day's periods. Text-based periods come from Muhurta.evaluate (Muhūrtamārtaṇḍa 4.20–23, 4.32);
// rāhukāla, yamagaṇḍa, gulika, choghaḍiyā, brāhma muhūrta and pradoṣa are customs, returned with basis 'pracalita'.
// Units of the clock: Sūryasiddhānta 1.11–12 (6 prāṇa = 1 pala/vināḍī, 60 pala = 1 ghaṭī/nāḍī, 60 ghaṭī = 1 day) and
// Manusmṛti 1.64 (18 nimeṣa = 1 kāṣṭhā, 30 kāṣṭhā = 1 kalā, 30 kalā = 1 muhūrta, 30 muhūrta = 1 day).
(function (root) {
  'use strict';
  const need = (n, f) => root[n] || (typeof require !== 'undefined' && require(f));
  const SW = () => need('SWE', './swe.js'), M = () => need('Muhurta', './muhurta.js'), Dn = () => need('Dina', './dina.js'), G = () => need('Gochara', './gochara.js');
  const D2R = Math.PI / 180, norm = x => ((x % 360) + 360) % 360;

  // apparent altitude (degrees) of Sun (0) or Moon (1) — tropical ecliptic → equatorial → horizon
  function alt(jd, ipl, lat, lonE) { return pos(jd, ipl, lat, lonE).alt; }
  // altitude (apparent, horizon-corrected) and hour angle (degrees, −180..180; negative = east of the meridian)
  function pos(jd, ipl, lat, lonE) {
    const p = SW().calc(jd, ipl, 2 | 256), T = (jd - 2451545) / 36525, eps = (23.4392911 - 0.0130042 * T) * D2R;
    const l = p.lon * D2R, b = p.lat * D2R;
    const ra = Math.atan2(Math.sin(l) * Math.cos(eps) - Math.tan(b) * Math.sin(eps), Math.cos(l));
    const dec = Math.asin(Math.sin(b) * Math.cos(eps) + Math.cos(b) * Math.sin(eps) * Math.sin(l));
    const gmst = norm(280.46061837 + 360.98564736629 * (jd - 2451545)), H = (gmst + lonE) * D2R - ra, f = lat * D2R;
    const h = Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(H)) / D2R;
    const ha = ((H / D2R) % 360 + 540) % 360 - 180;
    if (ipl === 1) { const par = Math.asin(6378.14 / (p.dist * 149597870.7)) / D2R; return { alt: h - 0.7275 * par + 0.5667, ha }; }   // horizon h0 = 0.7275π − 34′
    return { alt: h + 0.8333, ha };   // Sun: refraction 34′ + semidiameter 16′
  }
  // rising and setting of the Moon within [a, b): steps of 10 minutes, then bisection
  function riseSet(ipl, a, b, lat, lon) {
    const out = { rise: null, set: null }, n = Math.round((b - a) * 144), st = (b - a) / n;
    let t0 = a, h0 = alt(a, ipl, lat, lon);
    for (let i = 1; i <= n; i++) { const t = a + i * st;
      const h = alt(t, ipl, lat, lon);
      if ((h0 < 0) !== (h < 0)) {
        let x = t0, y = t; for (let i = 0; i < 18; i++) { const m = (x + y) / 2; ((alt(m, ipl, lat, lon) < 0) === (h0 < 0) ? (x = m) : (y = m)); }
        if (h0 < 0 && out.rise === null) out.rise = y; else if (h0 >= 0 && out.set === null) out.set = y;
      }
      t0 = t; h0 = h;
    }
    return out;
  }

  // the Vedic clock for a moment: counted from the day's sunrise, the ahorātra (sunrise to next sunrise) as 60 ghaṭī
  function clock(jd, rise, nrise) {
    const f = Math.max(0, Math.min(0.999999999, (jd - rise) / (nrise - rise)));
    let x = f * 60; const ghati = Math.floor(x); x = (x - ghati) * 60; const pala = Math.floor(x); x = (x - pala) * 60;
    const vipala = Math.floor(x);
    let y = f * 30; const muhurta = Math.floor(y); y = (y - muhurta) * 30; const kala = Math.floor(y); y = (y - kala) * 30;
    const kashtha = Math.floor(y), nimesha = Math.floor((y - kashtha) * 18);
    return { ghati, pala, vipala, prana: Math.min(5, Math.floor(f * 60 * 60 * 6) % 6), muhurta, kala, kashtha, nimesha, frac: f,
      secPerNimesha: (nrise - rise) * 86400 / (30 * 30 * 30 * 18) };
  }

  const SEQ = ['su', 've', 'me', 'mo', 'sa', 'ju', 'ma'];          // choghaḍiyā / horā order
  const CHOG = { su: 'udvega', ve: 'cala', me: 'labha', mo: 'amrita', sa: 'kala', ju: 'shubha', ma: 'roga' };
  const CHOG_GOOD = { amrita: 1, shubha: 1, labha: 1, cala: 0.5, udvega: 0, kala: 0, roga: 0 };
  const RAHU = [8, 2, 7, 5, 6, 4, 3], YAMA = [5, 4, 3, 2, 1, 7, 6], GULI = [7, 6, 5, 4, 3, 2, 1];   // eighth of the day, Sun..Sat

  function compute(ch, jd, opt = {}) {
    const lat = ch.input.place.lat, lon = ch.input.place.lon, off = ch.tz.offset;   // minutes
    // the civil (local) day that contains jd, and the sunrise-based day
    let sr = Dn().sunrise(ch, jd);
    if (jd < sr.rise) sr = Dn().sunrise(ch, jd - 1);
    const nx = Dn().sunrise(ch, sr.rise + 1), pv = Dn().sunrise(ch, sr.rise - 1);
    const rise = sr.rise, set = sr.set, nrise = nx.rise, day0 = sr.day0;
    const E = M().evaluate(ch, jd, {}), P = E.P;
    const VK = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'];
    const wd = P.wd, dl = set - rise, nl = nrise - set;
    const mo = opt.light ? { rise: null, set: null } : riseSet(1, day0, day0 + 1, lat, lon), mo2 = (!opt.light && (mo.rise === null || mo.set === null || mo.set < mo.rise)) ? riseSet(1, day0 + 1, day0 + 2, lat, lon) : {};
    // Moon's phase: elongation from the Sun (sidereal or tropical — the difference cancels)
    const su = G().lonAt(ch, 'su', jd), ml = G().lonAt(ch, 'mo', jd), el = norm(ml - su);
    const illum = (1 - Math.cos(el * D2R)) / 2;
    // eighths of the day (custom)
    const eighth = (n, base, len) => ({ a: base + (n - 1) * len / 8, b: base + n * len / 8 });
    const cust = [
      { k: 'brahma', ...{ a: rise - 96 / 1440, b: rise - 48 / 1440 }, kind: 'good' },
      { k: 'rahu', ...eighth(RAHU[wd], rise, dl), kind: 'bad' },
      { k: 'yama', ...eighth(YAMA[wd], rise, dl), kind: 'bad' },
      { k: 'gulika', ...eighth(GULI[wd], rise, dl), kind: 'bad' },
      { k: 'pradosha', a: set, b: set + 6 * (nrise - rise) / 60, kind: 'good' },
    ];
    // day: from the day-lord, each next the 6th weekday; night: from the 5th weekday, each next the 5th
    const chog = (base, len, w0, step) => { return Array.from({ length: 8 }, (_, i) => { const g = VK[(w0 + i * step) % 7], n = CHOG[g];
      return { k: n, g, a: base + i * len / 8, b: base + (i + 1) * len / 8, good: CHOG_GOOD[n] }; }); };
    const chogDay = chog(rise, dl, wd, 5), chogNight = chog(set, nl, (wd + 4) % 7, 4);
    // horā by Muhūrtamārtaṇḍa 4.32: (lagna − Sun) in 15° steps, counted from the day-lord in SEQ
    const hora = []; let prevH = null;
    for (let t = rise + 2 / 1440; !opt.light && t < nrise; t += 4 / 1440) {
      const n = Math.floor(norm(M().lagnaAt(ch, t) - G().lonAt(ch, 'su', t)) / 15), h = SEQ[(SEQ.indexOf(VK[wd]) + n) % 7];
      if (h !== prevH) { if (hora.length) hora[hora.length - 1].b = t; hora.push({ g: h, a: hora.length ? t : rise, b: nrise }); prevH = h; }
    }
    const sunNakI = Math.floor(G().lonAt(ch, 'su', jd) / (360 / 27)), sunPada = Math.floor((G().lonAt(ch, 'su', jd) % (360 / 27)) / (360 / 108)) + 1;
    return { rise, set, nrise, prevSet: pv.set, noon: (rise + set) / 2, midnight: (set + nrise) / 2, day0, wd,
      moonrise: mo.rise, moonset: mo.set, nextMoonrise: mo.rise === null ? mo2.rise : null, nextMoonset: (mo.set === null || (mo.rise !== null && mo.set < mo.rise)) ? mo2.set : null, elong: el, illum, waxing: el < 180,
      P, windows: E.windows, common: E.common, yatra: E.yatra,
      sunNak: sunNakI, sunPada, sunSign: Math.floor(G().lonAt(ch, 'su', jd) / 30), moonSign: Math.floor(ml / 30),
      custom: cust, chogDay, chogNight, hora, clock: clock(jd, rise, nrise),
      src: { clock: ['surya 1.11-12', 'manu 1.64'], hora: ['mm 4.32'] } };
  }

  const Day = { compute, clock, alt, pos, riseSet, CHOG, RAHU, YAMA, GULI };
  root.Day = Day;
  if (typeof module !== 'undefined') module.exports = Day;
})(typeof window !== 'undefined' ? window : globalThis);

// Viṃśottarī to five levels (mahā, antara, pratyantara, sūkṣma, prāṇa): each level divides its parent in the
// same order and proportion (lord's years / 120), starting from the parent's own lord.
(function (root) {
  'use strict';
  const ORD = ['ke', 've', 'su', 'mo', 'ma', 'ra', 'ju', 'sa', 'me'], Y = { ke: 7, ve: 20, su: 6, mo: 10, ma: 7, ra: 18, ju: 16, sa: 19, me: 17 };
  function subs(p) { const i0 = ORD.indexOf(p.lord), len = p.end - p.start; let t = p.start;
    return ORD.map((_, i) => { const l = ORD[(i0 + i) % 9], d = len * Y[l] / 120, r = { lord: l, start: t, end: t + d }; t += d; return r; }); }
  function chain(ch, jd, depth = 5) {
    const md = ch.dasha.maha.find(m => m.start <= jd && jd < m.end); if (!md) return [];
    const out = [{ lord: md.lord, start: md.start, end: md.end }];
    while (out.length < depth) { const s = subs(out[out.length - 1]).find(x => x.start <= jd && jd < x.end); if (!s) break; out.push(s); }
    return out;
  }
  root.Dasha5 = { chain, subs, ORD, Y };
  if (typeof module !== 'undefined') module.exports.Dasha5 = root.Dasha5;
})(typeof window !== 'undefined' ? window : globalThis);
