// Vrata, upavāsa and pūjā days fixed by tithi (and the twelve saṃkrāntis) — computation only; the words are in
// www/js/vrata_text.js. Month = amānta lunar month (0 = Caitra), as Panchanga.at gives it; annual days are not kept
// in an adhika month. Which civil day a tithi falls on depends on the moment that matters for the rite (kāla):
//   udaya    — the tithi at sunrise (most vratas);
//   purvahna — the forenoon, a quarter of the daylight after sunrise (Akṣaya-tṛtīyā);
//   madhya   — at midday (Rāmanavamī, Gaṇeśa-caturthī);
//   pradosha — about an hour and a half after sunset (Nṛsiṃha-caturdaśī);
//   nishitha — at midnight between sunset and the next sunrise (Śivarātri, Janmāṣṭamī, Kojāgarī, Kālīpūjā).
// When the tithi touches no such moment (kṣaya), the day on which it begins and ends is taken; when it touches two,
// the first. Local customs and the printed pañjikās can differ; the app says so beside the list.
(function (root) {
  'use strict';
  const need = (n, f) => root[n] || (typeof require !== 'undefined' && require(f));
  const P = () => need('Panchanga', './panchanga.js');
  const norm = x => ((x % 360) + 360) % 360;

  // k, month (amānta, 0 = Caitra), tithi (1–30; 15 = pūrṇimā, 30 = amāvasyā), kāla, kind, picture
  const ANNUAL = [
    ['ramnavami', 0, 9, 'madhya', 'puja', 'crown'],
    ['hanuman', 0, 15, 'udaya', 'puja', 'flag'],
    ['akshaya', 1, 3, 'purvahna', 'puja', 'kalasha'],
    ['nrisimha', 1, 14, 'pradosha', 'vrata', 'pillar'],
    ['aranyashashthi', 2, 6, 'udaya', 'vrata', 'tree'],
    ['dashahara', 2, 10, 'udaya', 'puja', 'river'],
    ['nirjala', 2, 11, 'udaya', 'upavasa', 'tulasi'],
    ['rathayatra', 3, 2, 'udaya', 'puja', 'chariot'],
    ['shayani', 3, 11, 'udaya', 'upavasa', 'tulasi'],
    ['gurupurnima', 3, 15, 'udaya', 'puja', 'book'],
    ['jhulan', 4, 15, 'udaya', 'puja', 'swing'],
    ['janmashtami', 4, 23, 'nishitha', 'upavasa', 'flute'],
    ['ganesha', 5, 4, 'madhya', 'puja', 'modak'],
    ['mahalaya', 5, 30, 'udaya', 'puja', 'tarpan'],
    ['durga7', 6, 7, 'udaya', 'puja', 'durga'],
    ['durga8', 6, 8, 'udaya', 'vrata', 'durga'],
    ['durga9', 6, 9, 'udaya', 'puja', 'durga'],
    ['vijaya', 6, 10, 'udaya', 'puja', 'durga'],
    ['kojagari', 6, 15, 'nishitha', 'vrata', 'lotus'],
    ['kali', 6, 30, 'nishitha', 'puja', 'lamp'],
    ['jagaddhatri', 7, 9, 'udaya', 'puja', 'lotus'],
    ['utthana', 7, 11, 'udaya', 'upavasa', 'tulasi'],
    ['mokshada', 8, 11, 'udaya', 'upavasa', 'tulasi'],
    ['sarasvati', 10, 5, 'udaya', 'puja', 'veena'],
    ['shivaratri', 10, 29, 'nishitha', 'upavasa', 'linga'],
    ['dol', 11, 15, 'udaya', 'puja', 'colors'],
    // added Dec 2026: more of Bengal's year (Belur Math keeps the three janma-tithis by the same rule of the sunrise tithi)
    ['durga6', 6, 6, 'pradosha', 'puja', 'durga'], ['bhootchaturdashi', 6, 29, 'pradosha', 'puja', 'lamp'],
    ['bhaiphonta', 7, 2, 'purvahna', 'puja', 'lamp'], ['chhat', 7, 6, 'pradosha', 'upavasa', 'sun'],
    ['annapurna', 0, 8, 'purvahna', 'puja', 'kalasha'], ['buddha', 1, 15, 'udaya', 'puja', 'lotus'],
    ['ramakrishna', 11, 2, 'udaya', 'smarana', 'lamp'], ['sarada', 8, 22, 'udaya', 'smarana', 'lamp'], ['vivekananda_t', 9, 22, 'udaya', 'smarana', 'lamp'],
  ];
  // added with the Vaiṣṇava (Gauḍīya) pañjikā option
  const VAISHNAVA = [
    ['advaita', 10, 7, 'udaya', 'vrata', 'conch'],
    ['nityananda', 10, 13, 'udaya', 'upavasa', 'conch'],
    ['snanayatra', 2, 15, 'udaya', 'puja', 'river'],
    ['radhashtami', 5, 8, 'udaya', 'vrata', 'lotus'],
    ['govardhan', 7, 1, 'udaya', 'puja', 'hill'],
  ];
  // the four named ekādaśīs above stand in for the plain one of their month and pakṣa
  const NAMED_EK = { '2:11': 1, '3:11': 1, '7:11': 1, '8:11': 1 };

  // tithi index 0–29 at jd, in the frame the pañjikā option selects (Panchanga.lonAt follows it)
  const tithiAt = (ch, jd) => Math.floor(norm(P().lonAt(ch, 1, jd) - P().lonAt(ch, 0, jd)) / 12);

  // lunations covering [a, b]: start (new moon), amānta month and adhika flag
  function lunations(ch, a, b) {
    const el = j => norm(P().lonAt(ch, 1, j) - P().lonAt(ch, 0, j));
    let nm = P().solve(el, 0, a - el(a) / 12.19); if (nm > a) nm = P().solve(el, 0, nm - 29.5);
    const out = [];
    while (nm < b + 1) {
      const nx = P().solve(el, 0, nm + 29.53);
      const s0 = Math.floor(P().lonAt(ch, 0, nm) / 30), s1 = Math.floor(P().lonAt(ch, 0, nx) / 30);
      out.push({ a: nm, b: nx, masa: (s0 + 1) % 12, adhika: s0 === s1 });
      nm = nx;
    }
    return out;
  }

  // the moments of a civil day: sunrise, midday, pradoṣa, niśītha
  function moments(place, off, d0) {
    const sr = P().sunrise(place, off, d0 + 0.5), nx = P().sunrise(place, off, d0 + 1.5);
    return { arunodaya: sr.rise - 96 / 1440, udaya: sr.rise, purvahna: sr.rise + (sr.set - sr.rise) / 4, madhya: (sr.rise + sr.set) / 2, pradosha: sr.set + 0.0625, nishitha: (sr.set + nx.rise) / 2, rise: sr.rise, set: sr.set };
  }

  // days from jd0 (UT) for n days; place and offset (minutes) of where the user is
  // saṃkrāntis kept as festivals (sign the Sun enters → key, kind); days counted from a saṃkrānti by the Bengali date
  const SK_NAMED = { 0: ['charak', 'puja'], 4: ['manasa', 'puja'], 5: ['vishwakarma', 'puja'], 9: ['poushsankranti', 'puja'] };
  const BDATE = { 0: [['poilabaishakh', 1, 'sun'], ['rabindra', 25, 'book']], 1: [['nazrul', 11, 'book'], ['loknath', 19, 'lamp']] };
  const EDATE = { 101: [['kalpataru', 'tree']], 112: [['vivekananda', 'lamp']], 123: [['netaji', 'flag']], 126: [['republic', 'flag']], 815: [['independence', 'flag']], 1002: [['gandhi', 'book']] };
  function list(ch, place, off, jd0, n = 366) {
    const o = off / 1440, first = Math.floor(jd0 + 0.5 + o) - 0.5 - o;   // local 00:00 of the first day (UT)
    const L = lunations(ch, first - 2, first + n + 2);
    const lun = jd => L.find(x => jd >= x.a && jd < x.b);
    const days = [];
    for (let i = -1; i <= n + 1; i++) {
      const d0 = first + i, m = moments(place, off, d0), r = { d0, m, t: {}, lu: {} };
      for (const k of ['arunodaya', 'udaya', 'purvahna', 'madhya', 'pradosha', 'nishitha']) { r.t[k] = tithiAt(ch, m[k]); r.lu[k] = lun(m[k]); }
      days.push(r);
    }
    const out = [];
    const pick = (tithi, kala, ok) => {   // indices of days where the target tithi rules at the kāla, by lunation
      const hits = [];
      for (let i = 1; i < days.length - 1; i++) {
        const x = days[i], p = days[i - 1], t = x.t[kala] + 1, tp = p.t[kala] + 1;
        if (t === tithi) {   // the tithi rules this day's moment; skip if it already ruled the day before (vṛddhi)
          if (tp === tithi && p.lu[kala] === x.lu[kala]) continue;
          if (x.lu[kala] && ok(x.lu[kala])) hits.push({ i, lu: x.lu[kala] });
        } else if (t === (tithi % 30) + 1 && tp === ((tithi + 28) % 30) + 1) {   // kṣaya: began and ended between the two moments
          const lu = tithi === 1 ? x.lu[kala] : p.lu[kala];
          if (lu && ok(lu)) hits.push({ i: i - 1, lu, ksaya: true });
        }
      }
      return hits;
    };
    const push = (k, kind, img, h, kala, extra) => {
      const x = days[h.i]; if (h.i < 1 || h.i > n) return;
      out.push({ k, kind, img, kala, d0: x.d0, at: x.m[kala], masa: h.lu.masa, ksaya: !!h.ksaya, ...extra });
    };
    // Vaiṣṇava option: an ekādaśī touched by daśamī at aruṇodaya (96 minutes before sunrise) is "viddha" and is not kept;
    // the fast moves to the next day (Hari-bhakti-vilāsa). So the ekādaśī must rule aruṇodaya; when it begins after one
    // aruṇodaya and ends before the next, the fast is on the day after (dvādaśī). Mahādvādaśī rules are not applied.
    const VAI = root.PANJIKA === 'vaishnava';
    const ekPick = (ti, ok) => VAI ? pick(ti, 'arunodaya', ok).map(h => h.ksaya ? { ...h, i: h.i + 1, ksaya: false, moved: true } : h) : pick(ti, 'udaya', ok);
    const ANN = VAI ? ANNUAL.concat(VAISHNAVA) : ANNUAL;
    for (const [k, mo, ti, kala, kind, img] of ANN) {
      const ok = lu => lu.masa === mo && !lu.adhika;
      const hs = VAI && ti === 11 ? ekPick(11, ok) : pick(ti, kala, ok);
      for (const h of hs) push(k, kind, img, h, VAI && ti === 11 ? 'arunodaya' : kala);
    }
    for (const ti of [11, 26]) for (const h of ekPick(ti, () => true)) {
      if (ti === 11 && !h.lu.adhika && NAMED_EK[h.lu.masa + ':11']) continue;
      push('ekadashi', 'upavasa', 'tulasi', h, VAI ? 'arunodaya' : 'udaya', { paksha: ti === 11 ? 's' : 'k' });
    }
    for (const h of pick(15, 'udaya', () => true)) push('purnima', 'puja', 'fullmoon', h, 'udaya');
    for (const h of pick(30, 'udaya', () => true)) push('amavasya', 'puja', 'newmoon', h, 'udaya');
    // saṃkrāntis: the Sun entering a sign; the day is the civil date of the moment
    for (let i = 0; i < days.length - 1; i++) {
      const a = days[i].d0, b = a + 1, sa = Math.floor(P().lonAt(ch, 0, a) / 30), sb = Math.floor(P().lonAt(ch, 0, b) / 30);
      if (sa === sb || i < 1 || i > n) continue;
      let x = a, y = b; for (let j = 0; j < 30; j++) { const m = (x + y) / 2; if (Math.floor(P().lonAt(ch, 0, m) / 30) === sa) x = m; else y = m; }
      const named = SK_NAMED[sb];
      out.push({ k: named ? named[0] : 'sankranti', kind: named ? named[1] : 'puja', img: 'sun', kala: 'moment', sk: true, d0: a, at: y, sign: sb, ends: (sb + 11) % 12 });
    }
    // days fixed by the Bengali (solar) date: a month opens on the civil day after its saṃkrānti
    const last = first + n - 1, inR = d => d >= first - 1e-6 && d <= last + 1e-6;
    for (let d = first - 40; d <= last; d++) {   // d = local 00:00 of a civil day (UT); saṃkrānti on that day?
      const sa = Math.floor(P().lonAt(ch, 0, d) / 30), sb = Math.floor(P().lonAt(ch, 0, d + 1) / 30);
      if (sa === sb) continue;
      for (const [k, add, img] of BDATE[sb] || []) { const day = d + add; if (inR(day)) out.push({ k, kind: 'smarana', img, kala: 'date', d0: day, at: day + 0.5 }); }
    }
    // days fixed by the English date
    for (let d = first; d <= last; d++) { const g = new Date(Math.round((d + o - 2440587.5) * 86400000)), md = (g.getUTCMonth() + 1) * 100 + g.getUTCDate();
      for (const [k, img] of EDATE[md] || []) out.push({ k, kind: 'smarana', img, kala: 'eng', d0: d, at: d + 0.5 }); }
    // eclipses seen from the place (engine/grahan.js), on the local date they are first seen
    const G = root.Grahan || (typeof require !== 'undefined' && (() => { try { return require('./grahan.js'); } catch (e) { return null; } })());
    if (G) try {
      const el = j => norm(P().lonAt(ch, 1, j) - P().lonAt(ch, 0, j));
      for (const g of G.list(first, first + n, place, el)) {
        const day = Math.floor(g.seenFrom + 0.5 + o) - 0.5 - o; if (day < first || day >= first + n) continue;
        out.push({ k: g.kind === 'surya' ? 'grahan_s' : 'grahan_c', kind: 'puja', img: g.kind === 'surya' ? 'sun' : 'fullmoon', kala: 'moment', d0: day, at: g.seenFrom, g });
      }
    } catch (e) { /* the calendar stands without them */ }
    out.sort((p, q) => p.d0 - q.d0 || p.at - q.at);
    return out;
  }

  // Pāraṇa — breaking the ekādaśī fast on the next civil day: after sunrise, never in hari-vāsara (the first quarter
  // of dvādaśī), and before dvādaśī ends; best in prātaḥkāla (the first fifth of the daylight); if hari-vāsara covers
  // prātaḥkāla, after madhyāhna (the middle fifth). If dvādaśī is over before sunrise, soon after sunrise.
  // fast: the ekādaśī item (its d0 = local midnight of the fasting day); returns UT JDs.
  function parana(ch, place, off, fast) {
    const el = j => norm(P().lonAt(ch, 1, j) - P().lonAt(ch, 0, j));
    const sr = P().sunrise(place, off, fast.d0 + 1.5), rise = sr.rise, set = sr.set, part = (set - rise) / 5;
    const ek = fast.paksha === 'k' ? 'k' : 's';   // the four named ekādaśīs are all of the bright fortnight
    const t11 = ek === 'k' ? 300 : 120;    // the start of ekādaśī, in degrees of elongation; dvādaśī starts 12° later
    let dvS = P().solve(el, t11 + 12, rise - 0.5), dvE = P().solve(el, t11 + 24, dvS + 0.9);
    if (dvS > rise + 1) { dvS = P().solve(el, t11 + 12, rise - 1.2); dvE = P().solve(el, t11 + 24, dvS + 0.9); }
    const hv = dvS + (dvE - dvS) / 4;
    let a, b;
    if (dvE <= rise) { a = rise; b = rise + part; }
    else if (Math.max(rise, hv) < Math.min(rise + part, dvE)) { a = Math.max(rise, hv); b = Math.min(rise + part, dvE); }
    else { a = Math.max(hv, rise + 3 * part); b = Math.min(dvE, set); if (b <= a) { a = Math.max(rise, hv); b = dvE; } }
    return { a, b, hv, dvE, rise };
  }

  // Gauḍīya month (purṇimānta: a month ends at the full moon; 0 = Viṣṇu = Caitra) and Gaurābda year of the civil day.
  // The Gaurābda count starts from Śrī Caitanya's appearance on Phālguna pūrṇimā 1486; a year opens with Viṣṇu month.
  function gaura(ch, jd, place, off) {
    const sr = P().sunrise(place, off, jd), t = tithiAt(ch, sr.rise), L = lunations(ch, sr.rise - 31, sr.rise + 1), lu = L.find(x => sr.rise >= x.a && sr.rise < x.b);
    const vm = t < 15 ? lu.masa : (lu.masa + 1) % 12;
    const g = new Date((Math.floor(jd + 0.5 + off / 1440) - 2440588) * 86400000), gy = g.getUTCFullYear(), gm = g.getUTCMonth() + 1;
    return { month: vm, adhika: lu.adhika, paksha: t < 15 ? 's' : 'k', year: vm >= 9 && gm <= 5 ? gy - 1487 : gy - 1486 };
  }
  const Vrata = { list, tithiAt, lunations, gaura, parana, ANNUAL, VAISHNAVA };
  root.Vrata = Vrata;
  if (typeof module !== 'undefined') module.exports = Vrata;
})(typeof window !== 'undefined' ? window : globalThis);
