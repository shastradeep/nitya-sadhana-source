// node tests/test_v122.js — v1.22: the Sūryasiddhānta option, the Bengali date, the vrata calendar.
const fs = require('fs'), path = require('path');
const E = path.join(__dirname, '..', 'engine');
const SWE = require(path.join(E, 'swe.js')), J = require(path.join(E, 'jyotish.js')), P = require(path.join(E, 'panchanga.js'));
const S = require(path.join(E, 'surya.js')), V = require(path.join(E, 'vrata.js'));
require(path.join(__dirname, '..', 'www', 'js', 'vrata_text.js'));
let fails = 0;
const ok = (c, m) => { if (c) console.log('  ✓', m); else { fails++; console.log('  ✗', m); } };

(async () => {
  await SWE.init(async p => fs.readFileSync(path.join(E, p)), 'swe/');
  const kol = { lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata' };
  const ch = J.chart({ date: { y: 1994, m: 5, d: 31, h: 6, mi: 30 }, place: kol });
  const lah = (jd, ipl) => { const ay = SWE.ayanamsa(jd, 2 | 65536); return ((SWE.calc(jd, ipl, 2).lon - ay) % 360 + 360) % 360; };
  const sd = (a, b) => ((a - b + 540) % 360) - 180;
  const day = (y, m, d) => SWE.julday(y, m, d, 0, 1) - 330 / 1440;   // local (IST) midnight as a UT JD
  const ds = d0 => { const r = SWE.revjul(d0 + 0.5 + 330 / 1440); return `${r.y}-${String(r.m).padStart(2, '0')}-${String(r.d).padStart(2, '0')}`; };

  console.log('Sūryasiddhānta');
  let su = 0, mo = 0;
  for (let i = 0; i < 365; i += 5) { const jd = SWE.julday(2026, 1, 1, 0, 1) + i; su = Math.max(su, Math.abs(sd(S.sun(jd), lah(jd, 0)))); mo = Math.max(mo, Math.abs(sd(S.moon(jd), lah(jd, 1)))); }
  ok(su < 1, `Sun within 1° of the ephemeris (max ${su.toFixed(2)}°)`);
  ok(mo < 4, `Moon within 4° of the ephemeris (max ${mo.toFixed(2)}°)`);
  ok(Math.abs(S.meanLon(4320000, 1577917828) - 0) < 1e-6, 'a mahāyuga brings the mean Sun back to 0°');

  console.log('Bengali date');
  globalThis.PANJIKA = 'drik';
  const b1 = P.bangla(ch, day(2026, 4, 15) + 0.3, 330), b0 = P.bangla(ch, day(2026, 4, 14) + 0.3, 330), b2 = P.bangla(ch, day(2026, 12, 20) + 0.3, 330);
  ok(b1.year === 1433 && b1.month === 0 && b1.day === 1, '15 April 2026 = 1 Baiśākh 1433 (saṃkrānti 14 April 09:39 IST)');
  ok(b0.year === 1432 && b0.month === 11, '14 April 2026 is still Caitra 1432');
  ok(b2.year === 1433 && b2.month === 8 && b2.day === 4, '20 December 2026 = 4 Pauṣ 1433');

  console.log('vrata calendar (dṛk, Kolkata, 2026)');
  const L = V.list(ch, kol, 330, day(2026, 1, 1), 365), at = k => L.filter(x => x.k === k).map(x => ds(x.d0));
  for (const [k, d] of [['sarasvati', '2026-01-23'], ['shivaratri', '2026-02-15'], ['dol', '2026-03-03'], ['rathayatra', '2026-07-16'], ['nirjala', '2026-06-25'],
    ['janmashtami', '2026-09-04'], ['ganesha', '2026-09-14'], ['mahalaya', '2026-10-10'], ['durga7', '2026-10-18'], ['vijaya', '2026-10-21'], ['kali', '2026-11-08'], ['mokshada', '2026-12-20']])
    ok(at(k).includes(d), `${k} on ${d} (${at(k).join(', ') || 'none'})`);
  ok(at('ekadashi').length + 4 >= 24 && at('ekadashi').length + 4 <= 26, `24–26 ekādaśīs in a year (${at('ekadashi').length} + 4 named)`);
  ok(L.filter(x => x.sk).length === 12 && at('sankranti').length === 8, `12 saṃkrāntis, 4 of them named festivals (${L.filter(x => x.sk).length})`);
  ok(at('amavasya').length >= 12 && at('purnima').length >= 12, 'every pūrṇimā and amāvasyā');
  const sk = L.find(x => x.sk && x.sign === 9 && x.k === 'poushsankranti');
  ok(sk && ds(sk.d0) === '2026-01-14' && sk.ends === 8, 'Makara saṃkrānti 14 January 2026 ends Pauṣ');

  console.log('the Sūryasiddhānta option');
  globalThis.PANJIKA = 'gupta';
  const G = V.list(ch, kol, 330, day(2026, 1, 1), 365);
  ok(G.length >= 70, `the calendar still forms (${G.length} days)`);
  const pd = P.at(ch, day(2026, 12, 20) + 0.25), diffEnd = (() => { globalThis.PANJIKA = 'drik'; const q = P.at(ch, day(2026, 12, 20) + 0.25); return Math.abs(q.tithi.end - pd.tithi.end) * 24; })();
  ok(diffEnd > 0.2 && diffEnd < 10, `tithi end moves by hours, not days (${diffEnd.toFixed(1)} h)`);
  globalThis.PANJIKA = 'drik';

  console.log('the Vaiṣṇava option (Navadvīpa)');
  const nav = { lat: 23.4, lon: 88.37, tz: 'Asia/Kolkata' };
  const eks = (mode, y) => { globalThis.PANJIKA = mode; return V.list(ch, nav, 330, day(y, 1, 1), 365).filter(x => x.k === 'ekadashi' || ['nirjala', 'shayani', 'utthana', 'mokshada'].includes(x.k)).map(x => ds(x.d0)); };
  const v26 = eks('vaishnava', 2026);
  ok(['2026-03-15', '2026-04-13', '2026-06-25'].every(d => v26.includes(d)), 'ekādaśīs of 15 March, 13 April, 25 June 2026 as in the Śrī Caitanya Sārasvata Maṭha calendar');
  const s27 = eks('drik', 2027), v27 = eks('vaishnava', 2027);
  ok(v27.some(d => !s27.includes(d)), `the aruṇodaya rule moves some ekādaśīs in 2027 (${v27.filter(d => !s27.includes(d)).join(', ')})`);
  globalThis.PANJIKA = 'vaishnava';
  const g1 = V.gaura(ch, day(2026, 12, 20) + 0.3, nav, 330), g2 = V.gaura(ch, day(2026, 3, 3) + 0.3, nav, 330), g3 = V.gaura(ch, day(2026, 3, 4) + 0.3, nav, 330);
  ok(g1.year === 540 && g1.month === 8, '20 December 2026: Keśava month, Gaurābda 540');
  ok(g2.year === 539 && g2.month === 11 && g3.year === 540 && g3.month === 0, 'Gaura Pūrṇimā 3 March 2026 closes Govinda 539; Viṣṇu month 540 begins the next day');
  globalThis.PANJIKA = 'drik';

  console.log('eclipses seen from Kolkata');
  const Gr = require(path.join(E, 'grahan.js')), elg = j => ((SWE.calc(j, 1, 2).lon - SWE.calc(j, 0, 2).lon) % 360 + 360) % 360;
  const GL = Gr.list(SWE.julday(2026, 1, 1, 0, 1), SWE.julday(2029, 1, 1, 0, 1), { lat: 22.5726, lon: 88.3639 }, elg);
  const g26 = GL.find(x => x.kind === 'chandra' && ds(x.max - 0.5) === '2026-03-03');
  ok(g26 && g26.total && Math.abs((g26.max - SWE.julday(2026, 3, 3, 11 + 33 / 60, 1)) * 1440) < 3, 'total lunar eclipse of 3 March 2026, greatest at 11:33 UT (within 3 minutes)');
  ok(g26 && g26.seenFrom > g26.start + 0.05, 'from Kolkata it is seen only after moonrise');
  const g28 = GL.find(x => x.kind === 'chandra' && x.total && ds(x.max - 0.5) === '2028-12-31');
  ok(g28 && Math.abs((g28.max - SWE.julday(2028, 12, 31, 16 + 52 / 60, 1)) * 1440) < 3, 'total lunar eclipse of 31 December 2028, greatest at 16:52 UT');
  ok(!GL.some(x => x.kind === 'surya' && ds(x.max - 0.5) === '2026-08-12'), 'the solar eclipse of 12 August 2026 is not seen from India');
  ok(V.list(ch, kol, 330, day(2028, 12, 1), 31).some(x => x.k === 'grahan_c'), 'the eclipse appears in the vrata calendar');

  console.log('words for every day, in three languages');
  const T = globalThis.VRATA_TEXT, keys = [...new Set(V.ANNUAL.concat(V.VAISHNAVA).map(x => x[0]).concat(['ekadashi', 'purnima', 'amavasya', 'sankranti', 'grahan_s', 'grahan_c']))];
  const SM = new Set(V.ANNUAL.filter(x => x[4] === 'smarana').map(x => x[0]).concat(['poilabaishakh', 'rabindra', 'nazrul', 'loknath', 'kalpataru', 'vivekananda', 'netaji', 'republic', 'independence', 'gandhi']));
  const keys2 = keys.concat(['charak', 'manasa', 'vishwakarma', 'poushsankranti', ...SM].filter(k => !keys.includes(k)));
  for (const l of ['bn', 'hi', 'en']) ok(keys2.every(k => T[l].v[k] && T[l].v[k].length === 5 && T[l].v[k].slice(0, SM.has(k) ? 3 : 5).every(x => x && x.length > 3)), `${l}: words for ${keys2.length} days (days to remember need name, what, why)`);
  console.log('more of the year (added Dec 2026; Belur Math dates are by the Viśuddhasiddhānta almanac)');
  const Y25 = V.list(ch, kol, 330, day(2025, 1, 1), 365), Y26 = V.list(ch, kol, 330, day(2026, 1, 1), 365), on = (L, k) => L.filter(x => x.k === k).map(x => ds(x.d0)).join(',');
  ok(on(Y25, 'vivekananda_t') === '2025-01-21' && on(Y26, 'vivekananda_t') === '2026-01-10', 'Vivekānanda tithi: 21 Jan 2025, 10 Jan 2026 (Belur Math)');
  ok(on(Y25, 'sarada') === '2025-12-11' && on(Y26, 'sarada') === '2026-12-30', 'Sāradā Devī tithi: 11 Dec 2025 (Belur Math), 30 Dec 2026');
  ok(on(Y25, 'ramakrishna') === '2025-03-01', 'Rāmakṛṣṇa tithi: 1 Mar 2025');
  ok(on(Y25, 'bhaiphonta') === '2025-10-23' && on(Y26, 'bhaiphonta') === '2026-11-11', 'Bhāi Phõṭā: 23 Oct 2025, 11 Nov 2026');
  ok(on(Y25, 'chhat') === '2025-10-27', 'Chhaṭh: 27 Oct 2025');
  ok(on(Y25, 'poilabaishakh') === '2025-04-15' && on(Y25, 'rabindra') === '2025-05-09' && on(Y25, 'nazrul') === '2025-05-26', 'Poilā Baiśākh 15 Apr, 25 Baiśākh 9 May, 11 Jyaiṣṭha 26 May 2025');
  ok(on(Y25, 'vishwakarma') === '2025-09-17' && on(Y25, 'poushsankranti') === '2025-01-14', 'Viśvakarmā 17 Sep 2025, Pauṣa saṃkrānti 14 Jan 2025');
  ok(on(Y26, 'netaji') === '2026-01-23' && on(Y26, 'kalpataru') === '2026-01-01' && on(Y26, 'vivekananda') === '2026-01-12', 'English dates: 1, 12, 23 January');
  ok(on(Y26, 'durga6') === '2026-10-16' && on(Y26, 'bhootchaturdashi') === '2026-11-07', 'Mahāṣaṣṭhī 16 Oct 2026 (ṣaṣṭhī at dusk), Bhūta caturdaśī 7 Nov 2026');
  ok(!/[ঀ-৿]/.test(JSON.stringify(T.hi)) && !/[ঀ-৿]/.test(JSON.stringify(T.en)), 'no Bengali script in the Hindi and English words');
  if (fails) { console.log(`\n${fails} failed`); process.exit(1); }
  console.log('\nall passed');
})();
