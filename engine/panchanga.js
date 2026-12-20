// Pañcāṅga of a moment at a place — computation only, no phala text.
// tithi, nakṣatra, yoga, karaṇa, vāra, sunrise/sunset, amānta lunar month (adhika when no saṃkrānti falls in it).
// Sunrise, the tithi/karaṇa arithmetic and the month rule follow Kundali Pathan (dina.js, muhurta.js).
// Names: tithi-devatā Bṛhatsaṃhitā 98.1–2; nakṣatra classes 97.6–11; month names of Viṣṇu 104.14–15.
(function (root) {
  const SWE = () => root.SWE || (typeof require !== 'undefined' && require('./swe.js'));
  const norm = x => ((x % 360) + 360) % 360;
  const NAK = ['অশ্বিনী', 'ভরণী', 'কৃত্তিকা', 'রোহিণী', 'মৃগশিরা', 'আর্দ্রা', 'পুনর্বসু', 'পুষ্যা', 'অশ্লেষা', 'মঘা',
    'পূর্বফাল্গুনী', 'উত্তরফাল্গুনী', 'হস্তা', 'চিত্রা', 'স্বাতী', 'বিশাখা', 'অনুরাধা', 'জ্যেষ্ঠা', 'মূলা', 'পূর্বাষাঢ়া',
    'উত্তরাষাঢ়া', 'শ্রবণা', 'ধনিষ্ঠা', 'শতভিষা', 'পূর্বভাদ্রপদ', 'উত্তরভাদ্রপদ', 'রেবতী'];
  const TITHI = ['প্রতিপদ', 'দ্বিতীয়া', 'তৃতীয়া', 'চতুর্থী', 'পঞ্চমী', 'ষষ্ঠী', 'সপ্তমী', 'অষ্টমী', 'নবমী', 'দশমী',
    'একাদশী', 'দ্বাদশী', 'ত্রয়োদশী', 'চতুর্দশী'];
  const NANDA = ['নন্দা', 'ভদ্রা', 'জয়া', 'রিক্তা', 'পূর্ণা'];
  const YOGA = ['বিষ্কম্ভ', 'প্রীতি', 'আয়ুষ্মান', 'সৌভাগ্য', 'শোভন', 'অতিগণ্ড', 'সুকর্মা', 'ধৃতি', 'শূল', 'গণ্ড', 'বৃদ্ধি',
    'ধ্রুব', 'ব্যাঘাত', 'হর্ষণ', 'বজ্র', 'সিদ্ধি', 'ব্যতীপাত', 'বরীয়ান', 'পরিঘ', 'শিব', 'সিদ্ধ', 'সাধ্য', 'শুভ', 'শুক্ল',
    'ব্রহ্ম', 'ঐন্দ্র', 'বৈধৃতি'];
  const KARANA_MOV = ['বব', 'বালব', 'কৌলব', 'তৈতিল', 'গর', 'বণিজ', 'বিষ্টি'];
  const KARANA_FIX = ['শকুনি', 'চতুষ্পদ', 'নাগ', 'কিংস্তুঘ্ন'];
  const VARA = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
  const VARA_K = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'];
  // amānta month index 0 = চৈত্র
  const MASA = ['চৈত্র', 'বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন'];
  // Bṛhatsaṃhitā 104.14–15: from Mārgaśīrṣa — Keśava, Nārāyaṇa, Mādhava, Govinda, Viṣṇu, Madhusūdana,
  // Trivikrama, Vāmana, Śrīdhara, Hṛṣīkeśa, Padmanābha, Dāmodara
  const MASA_VISHNU = ['বিষ্ণু', 'মধুসূদন', 'ত্রিবিক্রম', 'বামন', 'শ্রীধর', 'হৃষীকেশ', 'পদ্মনাভ', 'দামোদর',
    'কেশব', 'নারায়ণ', 'মাধব', 'গোবিন্দ'];   // indexed like MASA (চৈত্র = বিষ্ণু … অগ্রহায়ণ = কেশব)

  // the sidereal frame of the chart (same ayanāṃśa rule and offset as the birth chart)
  // the pañjikā option (Settings): 'gupta' reads the Sun and the Moon from the Sūryasiddhānta (engine/surya.js);
  // 'drik' (default) and 'vishuddha' read them from Swiss Ephemeris. Charts themselves always use the ephemeris.
  const SS = () => (root.PANJIKA === 'gupta') && (root.Surya || (typeof require !== 'undefined' && require('./surya.js')));
  function lonAt(ch, ipl, jd) {
    const ss = (ipl === 0 || ipl === 1) && SS(); if (ss) return ipl === 0 ? ss.sun(jd) : ss.moon(jd);
    if (ch._ayOff === undefined) ch._ayOff = ch.ayanamsa - SWE().ayanamsa(ch.jd, 2 | 65536);
    const ay = SWE().ayanamsa(jd, 2 | 65536) + ch._ayOff;
    return norm(SWE().calc(jd, ipl, 2).lon - ay);
  }
  const sun = (ch, jd) => lonAt(ch, 0, jd), moon = (ch, jd) => lonAt(ch, 1, jd);
  const elong = (ch, jd) => norm(moon(ch, jd) - sun(ch, jd));

  // moment (JD) when f(jd) — a longitude-like angle — reaches `target`, searched near jd0 (secant on the signed difference)
  function solve(f, target, jd0) {
    let a = jd0, fa = ((f(a) - target + 540) % 360) - 180;
    let b = a + 0.1, fb = ((f(b) - target + 540) % 360) - 180;
    for (let i = 0; i < 40 && Math.abs(fb) > 1e-6; i++) {
      const c = b - fb * (b - a) / (fb - fa);
      a = b; fa = fb; b = c; fb = ((f(b) - target + 540) % 360) - 180;
    }
    return b;
  }

  // equation of time in minutes (NOAA series, error under a minute)
  function eqTime(jd) {
    const g = 2 * Math.PI / 365.25 * ((jd - 2451544.5) % 365.25);
    return 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  }
  // local sunrise and sunset (UT JDs) for the civil day containing jd at `place`, offset in minutes.
  // Sun's declination at local true noon, refraction and semidiameter −0.833°, equation of time included
  // (Kundali Pathan left it out — up to a quarter hour off in Nov and Feb).
  function sunrise(place, offsetMin, jd) {
    const lat = place.lat * Math.PI / 180, off = offsetMin / 60;
    const day0 = Math.floor(jd + 0.5 + off / 24) - 0.5 - off / 24;
    const meanNoon = day0 + off / 24 + (12 - place.lon / 15) / 24;
    const noonUT = meanNoon - eqTime(meanNoon) / 1440;
    const lam = SWE().calc(noonUT, 0, 2).lon * Math.PI / 180;
    const dec = Math.asin(Math.sin(23.44 * Math.PI / 180) * Math.sin(lam));
    const cosH = (Math.sin(-0.833 * Math.PI / 180) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec));
    const H = Math.acos(Math.max(-1, Math.min(1, cosH))) * 180 / Math.PI;
    return { rise: noonUT - H / 15 / 24, set: noonUT + H / 15 / 24, day0 };
  }

  // ch = a birth chart from Jyotish.chart (gives the ayanāṃśa frame); place/offset = where "today" is read
  function at(ch, jd, place = ch.input.place, offsetMin = ch.tz.offset) {
    const su = sun(ch, jd), mo = moon(ch, jd), el = norm(mo - su);
    const ti = Math.floor(el / 12), half = Math.floor(el / 6);
    const paksha = ti < 15 ? 'শুক্ল' : 'কৃষ্ণ', tn = ti % 15;
    const tname = ti === 14 ? 'পূর্ণিমা' : ti === 29 ? 'অমাবস্যা' : TITHI[tn];
    const nk = Math.floor(mo / (360 / 27)), yg = Math.floor(norm(su + mo) / (360 / 27));
    const karana = half === 0 ? KARANA_FIX[3] : half >= 57 ? KARANA_FIX[half - 57] : KARANA_MOV[(half - 1) % 7];
    const sr = sunrise(place, offsetMin, jd);
    const wd0 = (Math.floor(sr.day0 + 0.5 + offsetMin / 1440) + 1) % 7;
    const before = jd < sr.rise, wd = before ? (wd0 + 6) % 7 : wd0;
    const day = before ? sunrise(place, offsetMin, jd - 1) : sr;
    // amānta month: from the Sun's sign at the new moon that began it; no saṃkrānti before the next → adhika
    const nm0 = solve(j => elong(ch, j), 0, jd - el / 12.19), nm1 = solve(j => elong(ch, j), 0, nm0 + 29.6);
    const s0 = Math.floor(sun(ch, nm0) / 30), s1 = Math.floor(sun(ch, nm1) / 30);
    const masa = (s0 + 1) % 12, adhika = s0 === s1;
    // end of the running tithi
    const tEnd = solve(j => elong(ch, j), (ti + 1) * 12 % 360, jd + ((ti + 1) * 12 - el) / 12.19);
    return {
      jd, tithi: { i: ti, n: tn + 1, name: tname, paksha, group: NANDA[tn % 5], end: tEnd },
      nak: { i: nk, name: NAK[nk] }, yoga: { i: yg, name: YOGA[yg] }, karana,
      vara: { i: wd, k: VARA_K[wd], name: VARA[wd] }, rise: day.rise, set: day.set,
      masa: { i: masa, name: (adhika ? 'অধিক ' : '') + MASA[masa], adhika, vishnu: MASA_VISHNU[masa] },
      sunLon: su, moonLon: mo,
    };
  }

  // Bengali solar date (বঙ্গাব্দ) of the local civil day containing jd. A month begins on the civil day after the
  // saṃkrānti (Bengal's rule: before midnight → the next day; after midnight → the day after the next, which with a
  // midnight-to-midnight count is again the day after the saṃkrānti's civil date). Month 0 = বৈশাখ (Sun in Meṣa).
  // With the Sūryasiddhānta option the saṃkrānti is the Sūryasiddhānta one.
  function bangla(ch, jd, offsetMin = ch.tz.offset) {
    const off = offsetMin / 1440, civ = j => Math.floor(j + 0.5 + off);   // integer local date number
    const d0 = civ(jd) - 0.5 - off;                                         // local 00:00 of this date (UT JD)
    const k = Math.floor(sun(ch, d0) / 30);
    let a = d0 - 33, b = d0;                                                // the Sun entered sign k between a and b
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (Math.floor(sun(ch, m) / 30) === k) b = m; else a = m; }
    const start = civ(b) + 1, day = civ(jd) - start + 1;
    const g = new Date((start - 2440588) * 86400000).getUTCFullYear();
    return { month: k, day, year: k <= 8 ? g - 593 : g - 594, sankranti: b };
  }

  const Panchanga = { at, sunrise, eqTime, lonAt, solve, bangla, NAK, TITHI, NANDA, YOGA, VARA, VARA_K, MASA, MASA_VISHNU };
  root.Panchanga = Panchanga;
  if (typeof module !== 'undefined') module.exports = Panchanga;
})(typeof window !== 'undefined' ? window : globalThis);
