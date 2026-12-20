// Chart computation: grahasphuṭa (sidereal), lagna, bhāva, varga, nakṣatra, vimśottarī daśā.
// Depends on SWE (swe.js) and TZ (tz.js). All arithmetic is local; nothing leaves the device.
(function (root) {
  const SWE = root.SWE || (typeof require !== 'undefined' && require('./swe.js'));
  const TZ = root.TZ || (typeof require !== 'undefined' && require('./tz.js'));
  const C = SWE.C;

  const RASHI = ['মেষ', 'বৃষ', 'মিথুন', 'কর্কট', 'সিংহ', 'কন্যা', 'তুলা', 'বৃশ্চিক', 'ধনু', 'মকর', 'কুম্ভ', 'মীন'];
  const GRAHA = { su: 'রবি', mo: 'চন্দ্র', ma: 'মঙ্গল', me: 'বুধ', ju: 'বৃহস্পতি', ve: 'শুক্র', sa: 'শনি', ra: 'রাহু', ke: 'কেতু' };
  const NAK = ['অশ্বিনী', 'ভরণী', 'কৃত্তিকা', 'রোহিণী', 'মৃগশিরা', 'আর্দ্রা', 'পুনর্বসু', 'পুষ্যা', 'অশ্লেষা',
    'মঘা', 'পূর্বফাল্গুনী', 'উত্তরফাল্গুনী', 'হস্তা', 'চিত্রা', 'স্বাতী', 'বিশাখা', 'অনুরাধা', 'জ্যেষ্ঠা',
    'মূলা', 'পূর্বাষাঢ়া', 'উত্তরাষাঢ়া', 'শ্রবণা', 'ধনিষ্ঠা', 'শতভিষা', 'পূর্বভাদ্রপদ', 'উত্তরভাদ্রপদ', 'রেবতী'];
  const PLANETS = [['su', C.SUN], ['mo', C.MOON], ['ma', C.MARS], ['me', C.MERCURY], ['ju', C.JUPITER], ['ve', C.VENUS], ['sa', C.SATURN]];
  const DASHA_ORDER = ['ke', 've', 'su', 'mo', 'ma', 'ra', 'ju', 'sa', 'me'];
  const DASHA_YEARS = { ke: 7, ve: 20, su: 6, mo: 10, ma: 7, ra: 18, ju: 16, sa: 19, me: 17 };
  // mode = Swiss Ephemeris sidereal mode; nut = whether the ayanāṃśa carries nutation.
  // 'drik': Lahiri (SE mode 44, "VP285") as a mean ayanāṃśa — checked to ±3″ against published dṛk ephemeris values.
  const AYANAMSA = { drik: { mode: 44, nut: false }, lahiri: { mode: C.SIDM_LAHIRI, nut: true }, truecitra: { mode: C.SIDM_TRUE_CITRA, nut: true } };
  const NAK_SPAN = 360 / 27;

  const norm = x => ((x % 360) + 360) % 360;

  // Varga sign (0 = Meṣa) of a sidereal longitude. Rules as in Bṛhatparāśara / Bṛhajjātaka.
  const VARGAS = {
    1:  (s) => s,
    2:  (s, d) => (s % 2 === 0) === (d < 15) ? 4 : 3,                    // horā: odd sign Sun(Siṃha) first
    3:  (s, d) => (s + 4 * Math.floor(d / 10)) % 12,                       // drekkāṇa: 1st, 5th, 9th
    4:  (s, d) => (s + 3 * Math.floor(d / 7.5)) % 12,
    7:  (s, d) => (s + (s % 2 ? 6 : 0) + Math.floor(d * 7 / 30)) % 12,
    9:  (s, d) => (s * 9 + Math.floor(d * 9 / 30)) % 12,
    10: (s, d) => (s + (s % 2 ? 8 : 0) + Math.floor(d / 3)) % 12,
    12: (s, d) => (s + Math.floor(d / 2.5)) % 12,
    16: (s, d) => ([0, 4, 8][s % 3] + Math.floor(d * 16 / 30)) % 12,
    20: (s, d) => ([0, 8, 4][s % 3] + Math.floor(d * 20 / 30)) % 12,
    24: (s, d) => ((s % 2 ? 3 : 4) + Math.floor(d * 24 / 30)) % 12,
    27: (s, d) => (s * 27 + Math.floor(d * 27 / 30)) % 12,
    30: (s, d) => s % 2 === 0 ? (d < 5 ? 0 : d < 10 ? 10 : d < 18 ? 8 : d < 25 ? 2 : 6)
                              : (d < 5 ? 1 : d < 12 ? 5 : d < 20 ? 11 : d < 25 ? 9 : 7),
    40: (s, d) => ((s % 2 ? 6 : 0) + Math.floor(d * 40 / 30)) % 12,
    45: (s, d) => ([0, 4, 8][s % 3] + Math.floor(d * 45 / 30)) % 12,
    60: (s, d) => (s + Math.floor(d * 2)) % 12,
  };
  const varga = (lon, n) => { const s = Math.floor(lon / 30), d = lon - 30 * s; return VARGAS[n](s, d); };

  function point(key, lon, extra = {}) {
    lon = norm(lon);
    const s = Math.floor(lon / 30), nk = Math.floor(lon / NAK_SPAN);
    const vargas = {}; for (const n in VARGAS) vargas[n] = varga(lon, +n);
    return { key, lon, rashi: s, deg: lon - 30 * s, nak: nk, pada: Math.floor((lon - nk * NAK_SPAN) / (NAK_SPAN / 4)) + 1,
             nakLord: DASHA_ORDER[nk % 9], vargas, ...extra };
  }

  // opts: { ayanamsa:'lahiri'|'truecitra', node:'true'|'mean', clock:'auto'|..., dashaYear: days }
  function chart(input, opts = {}) {
    const o = { ayanamsa: 'drik', node: 'mean', clock: 'auto', dashaYear: 365.256363, ...opts };   // defaults = the common dṛk convention
    const { date, place } = input;
    const tz = TZ.birthOffset(place, date, o.clock);
    const greg = (date.y > 1582 || (date.y === 1582 && (date.m > 10 || (date.m === 10 && date.d >= 15)))) ? 1 : 0;
    const hourUT = date.h + date.mi / 60 + (date.s || 0) / 3600 - tz.offset / 60;
    const jd = SWE.julday(date.y, date.m, date.d, hourUT, greg);

    const A = AYANAMSA[o.ayanamsa] || AYANAMSA.drik;
    SWE.setSidMode(A.mode);
    const ayan = SWE.ayanamsa(jd, C.FLG_SWIEPH | C.FLG_SIDEREAL | (A.nut ? 0 : 64));   // 64 = SEFLG_NONUT
    const fl = C.FLG_SWIEPH | C.FLG_SPEED;   // apparent tropical, then minus ayanāṃśa
    const warn = new Set();
    const sid = (id) => { const r = SWE.calc(jd, id, fl); if (r.warn) warn.add(r.warn); return { ...r, lon: norm(r.lon - ayan) }; };
    const grahas = PLANETS.map(([k, id]) => { const r = sid(id); return point(k, r.lon, { speed: r.speed, vakri: r.speed < 0, lat: r.lat }); });
    const nd = sid(o.node === 'mean' ? C.MEAN_NODE : C.TRUE_NODE);
    grahas.push(point('ra', nd.lon, { speed: nd.speed, vakri: nd.speed < 0 }));
    grahas.push(point('ke', nd.lon + 180, { speed: nd.speed, vakri: nd.speed < 0 }));

    const hW = SWE.houses(jd, 0, place.lat, place.lon, 'W');
    hW.asc = norm(hW.asc - ayan); hW.mc = norm(hW.mc - ayan);
    // Śrīpati: bhāva-madhya = Porphyry cusps (trisection of each quadrant); sandhi = midpoint of madhyas
    // (Swiss Ephemeris 'S' returns exactly these sandhis).
    const madhya = SWE.houses(jd, 0, place.lat, place.lon, 'O').cusps.map(x => norm(x - ayan));
    const sandhi = SWE.houses(jd, 0, place.lat, place.lon, 'S').cusps.map(x => norm(x - ayan));
    const lagna = point('la', hW.asc, { bhava: 1, bhavaSripati: 1 });
    // Whole-sign bhāva (rāśi = bhāva, as in the classical jātaka texts) plus Śrīpati madhya/sandhi
    const bhava = Array.from({ length: 12 }, (_, i) => ({ n: i + 1, rashi: (lagna.rashi + i) % 12,
      sripatiMadhya: madhya[i], sripatiSandhi: sandhi[i] }));
    for (const g of grahas) {
      g.bhava = (g.rashi - lagna.rashi + 12) % 12 + 1;
      for (let i = 0; i < 12; i++)
        if (norm(g.lon - sandhi[i]) < norm(sandhi[(i + 1) % 12] - sandhi[i])) { g.bhavaSripati = i + 1; break; }
    }

    return { input, opts: o, jd, deltaT: SWE.deltaT(jd), tz, ayanamsa: ayan, lagna, mc: norm(hW.mc), grahas, bhava,
             dasha: vimshottari(grahas[1].lon, jd, o.dashaYear), warnings: [...warn] };
  }

  // sidereal longitude of the Sun at a JD (UT), same ayanāṃśa rules as chart() — for the varṣapraveśa search
  function sunSid(jd, opts = {}) {
    const A = AYANAMSA[opts.ayanamsa || 'drik'] || AYANAMSA.drik;
    SWE.setSidMode(A.mode);
    const ayan = SWE.ayanamsa(jd, C.FLG_SWIEPH | C.FLG_SIDEREAL | (A.nut ? 0 : 64));
    const r = SWE.calc(jd, C.SUN, C.FLG_SWIEPH | C.FLG_SPEED); return { lon: norm(r.lon - ayan), speed: r.speed };
  }

  // Vimśottarī from Moon's nakṣatra. Each level subdivides in the same order starting from its own lord.
  function vimshottari(moonLon, birthJd, Y) {
    const nk = Math.floor(moonLon / NAK_SPAN), frac = (moonLon - nk * NAK_SPAN) / NAK_SPAN;
    const first = nk % 9, firstYears = DASHA_YEARS[DASHA_ORDER[first]];
    const start = birthJd - frac * firstYears * Y;
    const sub = (lord, jd0, years, depth) => {
      const out = []; let t = jd0; const i0 = DASHA_ORDER.indexOf(lord);
      for (let k = 0; k < 9; k++) {
        const l = DASHA_ORDER[(i0 + k) % 9], yrs = years * DASHA_YEARS[l] / 120;
        const p = { lord: l, start: t, end: t + yrs * Y, years: yrs };
        if (depth > 1) p.sub = sub(l, t, yrs, depth - 1);
        out.push(p); t = p.end;
      }
      return out;
    };
    const maha = []; let t = start;
    for (let k = 0; k < 9; k++) {
      const l = DASHA_ORDER[(first + k) % 9], yrs = DASHA_YEARS[l];
      maha.push({ lord: l, start: t, end: t + yrs * Y, years: yrs, sub: sub(l, t, yrs, 2) });   // antara + pratyantara
      t += yrs * Y;
    }
    return { balanceYears: (1 - frac) * firstYears, start, maha, yearDays: Y };
  }

  // JD (UT) -> local civil date-time at a fixed offset (minutes)
  function jdToLocal(jd, offsetMin) {
    const r = SWE.revjul(jd + offsetMin / 1440, jd + offsetMin / 1440 >= 2299160.5 ? 1 : 0);
    let sec = Math.round(r.h * 3600); const d = { y: r.y, m: r.m, d: r.d };
    if (sec >= 86400) { sec -= 86400; const n = SWE.revjul(SWE.julday(d.y, d.m, d.d, 12) + 1); Object.assign(d, { y: n.y, m: n.m, d: n.d }); }
    return { ...d, h: Math.floor(sec / 3600), mi: Math.floor(sec / 60) % 60, s: sec % 60 };
  }
  const dms = x => { let t = Math.round(x * 3600); const d = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60; return { d, m, s }; };

  const J = { chart, sunSid, vimshottari, varga, jdToLocal, dms, RASHI, GRAHA, NAK, DASHA_ORDER, DASHA_YEARS, VARGA_LIST: Object.keys(VARGAS).map(Number) };
  root.Jyotish = J;
  if (typeof module !== 'undefined') module.exports = J;
})(typeof window !== 'undefined' ? window : globalThis);
