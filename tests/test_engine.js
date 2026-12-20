// node tests/test_engine.js — the engine core of the new app.
const fs = require('fs'), path = require('path'), assert = require('assert');
const E = path.join(__dirname, '..', 'engine');
const SWE = require(path.join(E, 'swe.js'));
const J = require(path.join(E, 'jyotish.js'));
const Ctx = require(path.join(E, 'context.js'));
const P = require(path.join(E, 'panchanga.js'));
const T = require(path.join(E, 'transit.js'));

let fails = 0;
const ok = (c, m) => { if (c) console.log('  ✓', m); else { fails++; console.log('  ✗', m); } };

(async () => {
  await SWE.init(async p => fs.readFileSync(path.join(E, p)), 'swe/');
  const kol = { lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata' };

  // 1. chart: Kolkata 15-5-1990 10:30 (the check chart of Kundali Pathan's bala step)
  const ch = J.chart({ date: { y: 1990, m: 5, d: 15, h: 10, mi: 30 }, place: kol });
  const g = k => ch.grahas.find(x => x.key === k);
  console.log('chart');
  ok(ch.tz.offset === 330, 'IST offset');
  ok(g('su').rashi === 1 && g('su').lon > 30 && g('su').lon < 31.5, `Sun in Taurus early (${g('su').lon.toFixed(3)}°)`);
  ok(Math.abs(ch.ayanamsa - 23.72) < 0.05, `Lahiri ayanāṃśa ≈ 23.72 (${ch.ayanamsa.toFixed(4)})`);
  ok(ch.dasha.maha.length === 9 && ch.dasha.maha[0].sub.length === 9, 'vimśottarī: 9 mahā × 9 antara');
  const nowJd = SWE.julday(2026, 11, 26, 3.5, 1);
  const md = ch.dasha.maha.find(m => m.start <= nowJd && nowJd < m.end);
  ok(md && md.sub.some(a => a.start <= nowJd && nowJd < a.end), `running mahā/antara found (${md && md.lord})`);
  const c = Ctx.context(ch);
  ok(typeof c.strength('sa') === 'number' && typeof c.malefic('mo') === 'boolean', 'context helpers');

  // 2. pañcāṅga against known calendar facts (Kolkata)
  console.log('panchanga');
  const jdOf = (y, m, d, h, mi) => SWE.julday(y, m, d, h + mi / 60 - 5.5, 1);
  // 2024-04-08: total solar eclipse = amāvasyā (Chaitra amānta begins after it)
  let p = P.at(ch, jdOf(2024, 4, 8, 12, 0), kol, 330);
  ok(p.tithi.name === 'অমাবস্যা', `8 Apr 2024 noon amāvasyā (${p.tithi.name})`);
  ok(p.vara.name === 'সোমবার', `8 Apr 2024 Monday (${p.vara.name})`);
  // 2024-04-17: Rāma-navamī, Chaitra śukla 9, Wednesday
  p = P.at(ch, jdOf(2024, 4, 17, 9, 0), kol, 330);
  ok(p.tithi.paksha === 'শুক্ল' && p.tithi.n === 9, `17 Apr 2024 śukla navamī (${p.tithi.paksha} ${p.tithi.name})`);
  ok(p.masa.name === 'চৈত্র', `month Chaitra (${p.masa.name})`);
  ok(p.masa.vishnu === 'বিষ্ণু', 'BS 104.14 Chaitra → বিষ্ণু');
  ok(p.vara.name === 'বুধবার', `Wednesday (${p.vara.name})`);
  // 2026: adhika Jyeṣṭha (Kundali Pathan's test) — 2026-05-25 falls in it
  p = P.at(ch, jdOf(2026, 5, 25, 12, 0), kol, 330);
  ok(p.masa.adhika && p.masa.name === 'অধিক জ্যৈষ্ঠ', `25 May 2026 adhika Jyeṣṭha (${p.masa.name})`);
  // sunrise in Kolkata mid-May ≈ 04:55 IST
  const sr = P.sunrise(kol, 330, jdOf(1990, 5, 15, 12, 0));
  const hm = j => { const f = ((j + 0.5 + 5.5 / 24) % 1) * 24; return Math.floor(f) + ':' + String(Math.round((f % 1) * 60)).padStart(2, '0'); };
  const riseH = ((sr.rise + 0.5 + 5.5 / 24) % 1) * 24;
  ok(riseH > 4.7 && riseH < 5.1, `Kolkata sunrise 15 May ≈ 4:55 (${hm(sr.rise)})`);
  ok(p.tithi.end > p.jd, 'tithi end after now');
  // late November, when the equation of time is largest: Kolkata 28 Nov 2026 sunrise ≈ 05:58, sunset ≈ 16:51 IST
  const s2 = P.sunrise(kol, 330, jdOf(2026, 11, 28, 12, 0)), H = j => ((j + 0.5 + 5.5 / 24) % 1) * 24;
  ok(H(s2.rise) > 5.9 && H(s2.rise) < 6.02, `Kolkata sunrise 28 Nov ≈ 5:58 (${hm(s2.rise)})`);
  ok(H(s2.set) > 16.78 && H(s2.set) < 16.92, `Kolkata sunset 28 Nov ≈ 16:51 (${hm(s2.set)})`);
  ok(Math.abs(P.eqTime(SWE.julday(2026, 11, 3, 12, 1)) - 16.4) < 0.6, 'equation of time ≈ +16.4 min on 3 Nov');

  // 3. transit houses
  console.log('transit');
  const tr = T.today(ch, jdOf(2026, 11, 26, 9, 0));
  ok(tr.length === 8 && tr.every(x => x.h >= 1 && x.h <= 12), 'seven grahas + Rāhu, houses 1–12');
  ok(tr.find(x => x.k === 'ra').src === 'bdr 32.96', 'Rāhu by bdr 32.96');
  const sa = tr.find(x => x.k === 'sa');
  ok(sa.sign === 11, `Saturn in Pisces in Nov 2026 (sign ${sa.sign})`);
  ok(T.GOOD.ve.length === 9 && !T.GOOD.ve.includes(7), 'BS 103.4 Venus table');

  console.log(fails ? `\n${fails} failed` : '\nall passed');
  process.exit(fails ? 1 : 0);
})();
