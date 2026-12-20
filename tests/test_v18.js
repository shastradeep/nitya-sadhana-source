// node tests/test_v18.js — v1.8 engines: day (clock, rise/set, periods), five-level daśā, yogas, new muhūrta works.
const fs = require('fs'), path = require('path'), E = p => path.join(__dirname, '..', 'engine', p);
const SWE = require(E('swe.js')); globalThis.SWE = SWE;
const S = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'sources.json'), 'utf8'));
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const has = s => { const m = /^(\w+) (\d+)\.(\d+)(?:-(\d+))?$/.exec(s); if (!m) return false; for (let n = +m[3]; n <= +(m[4] || m[3]); n++) { const id = `${m[1]}.${String(+m[2]).padStart(2, '0')}.${String(n).padStart(2, '0')}`; if (!S.verses[id] && !(S.alias || {})[id]) return false; } return true; };
(async () => {
  await SWE.init(p => fs.readFileSync(E(p)));
  for (const [n, f] of [['Jyotish', 'jyotish.js'], ['Ctx', 'context.js'], ['Vichara', 'vichara.js'], ['Panchanga', 'panchanga.js'], ['Transit', 'transit.js'], ['Sadhana', 'sadhana.js'], ['Gochara', 'gochara.js'], ['Dina', 'dina.js'], ['Muhurta', 'muhurta.js']]) globalThis[n] = require(E(f));
  globalThis.Rules = Ctx; const Day = require(E('day.js')), Yoga = require(E('yoga.js'));
  const ch = Jyotish.chart({ name: 'X', date: { y: 1994, m: 5, d: 31, h: 6, mi: 30, s: 0 }, place: { name: 'Kolkata', lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata' }, clock: 'auto' }, { clock: 'auto' });
  // 1 Dec 2026, 12:00 IST
  const jd = Date.UTC(2026, 11, 1, 6, 30) / 86400000 + 2440587.5, D = Day.compute(ch, jd);
  const ist = j => new Date((j - 2440587.5) * 86400000 + 330 * 60000).toISOString().slice(11, 16);
  ok(ist(D.rise) >= '05:55' && ist(D.rise) <= '06:05', 'sunrise ' + ist(D.rise)); ok(ist(D.set) >= '16:45' && ist(D.set) <= '16:56', 'sunset ' + ist(D.set));
  ok(D.moonrise && ist(D.moonrise) >= '23:30', 'moonrise ' + (D.moonrise && ist(D.moonrise))); ok(D.moonset && ist(D.moonset) > '11:00' && ist(D.moonset) < '12:30', 'moonset');
  ok(D.chogDay.map(x => x.k).join() === 'roga,udvega,cala,labha,amrita,kala,shubha,roga', 'Tuesday day choghaḍiyā');
  ok(D.chogNight.map(x => x.k).join() === 'kala,labha,udvega,shubha,amrita,cala,roga,kala', 'Tuesday night choghaḍiyā');
  ok(D.custom.find(c => c.k === 'rahu').a > D.rise + 5.9 * (D.set - D.rise) / 8 && D.custom.find(c => c.k === 'rahu').a < D.rise + 6.1 * (D.set - D.rise) / 8, 'rāhukāla Tuesday = 7th eighth');
  const c = Day.clock(D.rise + (D.nrise - D.rise) / 4, D.rise, D.nrise); ok(c.ghati === 15 && c.pala === 0 && c.muhurta === 7 && c.kala === 15, 'clock at a quarter day ' + JSON.stringify(c));
  for (const s of D.src.clock.concat(D.src.hora)) ok(has(s), 'source ' + s);
  ok(D.windows.some(w => /অভিজিৎ/.test(w.name)), 'abhijit window');
  // five-level daśā: nested, contiguous, summing to the parent
  const ch5 = Day.Dasha5.chain(ch, jd); ok(ch5.length === 5, 'five levels');
  for (let i = 1; i < 5; i++) { const sub = Day.Dasha5.subs(ch5[i - 1]); ok(Math.abs(sub[8].end - ch5[i - 1].end) < 1e-6 && sub[0].lord === ch5[i - 1].lord, 'level ' + i); ok(ch5[i].start <= jd && jd < ch5[i].end, 'contains now ' + i); }
  ok(ch5[0].lord === Sadhana.running(ch, jd).maha && ch5[1].lord === Sadhana.running(ch, jd).antara, 'agrees with the chart daśā');
  // yogas: names with sources only
  const Y = Yoga.find(ch); ok(Y.length >= 1, 'some yoga'); for (const y of Y) for (const s of y.src) ok(has(s), 'yoga source ' + s);
  ok(!Y.some(y => y.k === 'kemadruma'), 'kemadruma left out');
  // new muhūrta works: sources exist; garbhādhāna only at night
  const src = fs.readFileSync(E('muhurta.js'), 'utf8'); for (const m of src.matchAll(/'(mc \d+\.\d+)'/g)) ok(has(m[1]), 'muhūrta source ' + m[1]);
  const mo = ch.grahas.find(x => x.key === 'mo'), opt = { janmaRashi: mo.rashi, janmaNak: mo.nak, janmaLagna: ch.lagna.rashi }, cache = {};
  let n = 0; const day0 = Math.floor(jd + 330 / 1440 - 0.5) + 0.5 - 330 / 1440;
  for (let i = 0; i < 90; i++) for (const w of Muhurta.scanDay(ch, day0 + i, 'garbha@mc', opt, cache).out) { n++; const sr = Dina.sunrise(ch, (w.a + w.b) / 2); ok(!((w.a + w.b) / 2 > sr.rise && (w.a + w.b) / 2 < sr.set), 'garbhādhāna by day ' + ist(w.a)); }
  ok(n > 0, 'garbhādhāna found in 90 days');
  for (const k of ['pumsavana@mc', 'simanta@mc', 'hala@mc', 'bija@mc']) ok(Muhurta.KARMAS_MC.some(x => x[0] === k), k);
  // personal plan: different natives get different grahas; tārā gifts follow mc 4.13
  const V = require(E('vyakti.js')), chB = Jyotish.chart({ name: 'B', date: { y: 1987, m: 1, d: 14, h: 22, mi: 10, s: 0 }, place: { name: 'Kolkata', lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata' }, clock: 'auto' }, { clock: 'auto' });
  const pa = V.plan(ch, jd, D.P.nk), pb = V.plan(chB, jd, D.P.nk);
  ok(pa.ranked.slice(0, 3).join() !== pb.ranked.slice(0, 3).join(), 'two natives, same grahas ' + pa.ranked.slice(0, 3) + ' / ' + pb.ranked.slice(0, 3));
  ok(V.tara(5, 5).gift === 'shaka' && V.tara(5, 7).gift === 'guda' && V.tara(5, 9).gift === 'lavana' && V.tara(5, 11).gift === 'tila_svarna' && V.tara(5, 6).gift === null && V.tara(5, 14).gift === 'shaka', 'tārā gifts');
  for (const s of ['mc 4.12', 'mc 4.13']) ok(has(s), 'source ' + s);
  // the reading differs from native to native, and every cited verse exists
  const Ph = require(E('phala.js')), ra = Ph.read(ch, jd, 'bn'), rb = Ph.read(chB, jd, 'bn');
  ok(JSON.stringify([ra.nak.i, ra.rasi.i, ra.bhava.map(x => x.k + x.h)]) !== JSON.stringify([rb.nak.i, rb.rasi.i, rb.bhava.map(x => x.k + x.h)]), 'two natives, same reading');
  for (const r of [ra, rb]) for (const s of [].concat(r.nak.src, r.rasi.src, ...r.bhava.map(x => x.src), ...r.dasha.map(x => x.src))) ok(has(s), 'reading source ' + s);
  for (const l of ['bn', 'hi', 'en']) { ok(Ph.NAK[l].length === 27 && Ph.RASI[l].length === 12 && Ph.DEV[l].length === 27, 'reading tables ' + l);
    for (const k of Object.keys(Ph.BHAVA[l])) ok(Ph.BHAVA[l][k].length === 12, 'bhava ' + l + k); }
  const bad1 = /মৃত্যু|রোগ|দারিদ্র|অন্ধ|বধ্য|विधवा|मृत्यु|रोग|death|disease|poverty/;
  for (const l of ['bn', 'hi', 'en']) ok(!bad1.test(JSON.stringify([Ph.NAK[l], Ph.RASI[l], Ph.BHAVA[l], Ph.DASA[l]])), 'no harsh words ' + l);
  console.log(bad ? `${bad} failed` : 'all passed'); process.exit(bad ? 1 : 0);
})();

// v1.15: vicāra tabs — sources exist, texts in three languages, no harsh words; names data shape
{
  const V2 = require('../engine/vicara2.js'), SRC = require('../data/sources.json').verses;
  const key = s => { const m = /^(\w+) (\d+)\.(\d+)/.exec(s); return `${m[1]}.${String(+m[2]).padStart(2, '0')}.${String(+m[3]).padStart(2, '0')}`; };
  let n = 0;
  for (const k of Object.keys(V2.GOCH)) for (const h of Object.keys(V2.GOCH[k])) { const g = V2.GOCH[k][h];
    if (!SRC[key('bs 103.' + g.v)]) throw new Error('missing bs.103.' + g.v); for (const l of ['bn', 'hi', 'en']) if (!g[l]) throw new Error('gochara text ' + k + h + l); n++; }
  for (const o of [V2.YPH, V2.SUNPL]) for (const [k, y] of Object.entries(o)) { for (const s of y.src) if (!SRC[key(s)]) throw new Error('missing ' + s);
    for (const l of ['bn', 'hi', 'en']) if (!y[l] || /মৃত্যু|রোগ|দুঃখ|মৃত|death|disease|मृत्यु|रोग/.test(y[l])) throw new Error('yoga text ' + k + l); }
  for (const s of ['bj 2.13', 'bj 1.15', 'bj 1.16']) if (!SRC[key(s)]) throw new Error('missing ' + s);
  const N = require('../www/data/names.json');
  if (!/CC BY-SA 4\.0/.test(N.license)) throw new Error('names licence');
  let cnt = 0; for (const v of Object.values(N.names)) for (const g of ['m', 'f']) for (const x of v[g]) { if (!x[1].length || !x[3].length) throw new Error('name row ' + x[0]); cnt++; }
  if (cnt < 300) throw new Error('too few names ' + cnt);
  console.log('v1.15 vicāra/names ok', n, 'gochara texts,', cnt, 'names');
}

// v1.16: summary phrases — three languages, no harsh words, every source resolves; naming rules sources
{
  const Sar = require('../engine/sar.js'), SRC = require('../data/sources.json');
  const pad = n => String(n).padStart(2, '0');
  const ids = s => { let x = /^(\w+) (\d+)\.(\d+)\.(\d+)$/.exec(s); if (x) return [`${x[1]}.${pad(+x[2])}.${pad(+x[3])}.${pad(+x[4])}`];
    x = /^(\w+) (\d+)\.([a-z]\d*)\.(\d+)(?:-(\d+))?$/.exec(s); if (x) { const o = []; for (let n = +x[4]; n <= +(x[5] || x[4]); n++) o.push(`${x[1]}.${pad(+x[2])}.${x[3]}.${pad(n)}`); return o; }
    x = /^(\w+) (\d+)\.r(\d+)$/.exec(s); if (x) return [`${x[1]}.${pad(+x[2])}.${pad(+x[3])}`];
    const m = /^(\w+) (\d+)\.(\d+)(?:-(\d+))?$/.exec(s); const o = []; for (let n = +m[3]; n <= +(m[4] || m[3]); n++) o.push(`${m[1]}.${pad(+m[2])}.${pad(n)}`); return o; };
  for (const [k, v] of Object.entries(Sar.PF)) {
    for (const s of k.split(',')) for (const i of ids(s)) if (!SRC.verses[i] && !SRC.alias[i]) throw new Error('summary source ' + s);
    for (const l of ['bn', 'hi', 'en']) if (!v[l] || /মৃত্যু|রোগ|মৃত|death|disease|मृत्यु|रोग|রাজা|राजा|king/.test(v[l])) throw new Error('summary text ' + k + l);
  }
  for (const s of ['pgs 1.17.2', 'pgs 1.17.3', 'manu 2.33', 'mc 5.11', 'bphs 74.10', 'bphs 74.21', 'bphs 74.26']) for (const i of ids(s)) if (!SRC.verses[i]) throw new Error('missing ' + s);
  console.log('v1.16 summary/naming sources ok', Object.keys(Sar.PF).length);
}

// v1.17: the other books — concept data only (no book text), every source resolves; Khanā, Keśavīya, Naṣṭajātaka verses present
{
  global.window = global;
  const Gr = require('../engine/granth.js'), D = require('../engine/granth_data.js'), SRC = require('../data/sources.json');
  const ids = new Set(Gr.CON.map(x => x[0]));
  for (const v of Object.values(D.NB.c).concat(Object.values(D.BR))) for (const i of v) if (!ids.has(i)) throw new Error('unknown concept ' + i);
  if (/[ঀ-৿]{12,}/.test(JSON.stringify(D))) throw new Error('book text leaked into granth_data');
  for (const r of D.NB.rules) { const [b, c, v] = r[0].split('#')[0].split('.'); if (!SRC.verses[`${b}.${c}.${v}`]) throw new Error('nb source ' + r[0]); }
  for (const k of Object.keys(D.BR)) if (!SRC.verses['brr.' + k]) throw new Error('brr source ' + k);
  for (const i of ['kb.03.04', 'kb.03.14', 'kjp.01.03', 'kjp.01.39', 'nsj.04.01', 'nsj.04.08', 'nsj.04.17', 'pc.08.02', 'pc.08.05', 'nj.03.19', 'kb.01.31'])
    if (!SRC.verses[i]) throw new Error('missing ' + i);
  const used = new Set(['bphs', 'bj', 'bs', 'bhp', 'jp', 'lj', 'mc', 'mm', 'phd', 'ukm', 'pm', 'sv', 'bm', 'sc', 'hs', 'brr', 'gj', 'gpd', 'gsp', 'jk', 'kb', 'kjp', 'nsj', 'pc', 'nj', 'tn', 'tb', 'bhd', 'ps', 'spa', 'pbh']);
  for (const b of used) if (!SRC.books[b]) throw new Error('book missing ' + b);
  console.log('v1.17 all 31 books wired; concepts', ids.size, 'nb4', D.NB.rules.length, 'brr', Object.keys(D.BR).length);
}
