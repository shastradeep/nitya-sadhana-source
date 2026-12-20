// node tests/test_sadhana.js — today's tasks over many days and charts.
const fs = require('fs'), path = require('path');
const E = path.join(__dirname, '..', 'engine');
const SWE = require(path.join(E, 'swe.js')), J = require(path.join(E, 'jyotish.js'));
const P = require(path.join(E, 'panchanga.js')), S = require(path.join(E, 'sadhana.js'));
const R = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'rules', 'remedies.json'), 'utf8'));
const I = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'rules', 'i18n.json'), 'utf8'));
require(path.join(E, 'names.js'));
const SRC = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'sources.json'), 'utf8'));

let fails = 0; const seen = new Set();
const ok = (c, m) => { if (!c) { fails++; if (!seen.has(m)) { seen.add(m); console.log('  ✗', m); } } };
const idsOf = s => { const m = /^(\w+) (\d+)\.(\d+)(?:-(\d+))?$/.exec(s), p = n => String(n).padStart(2, '0'), o = [];
  for (let n = +m[3]; n <= +(m[4] || m[3]); n++) o.push(`${m[1]}.${p(+m[2])}.${p(n)}`); return o; };
// words that would reveal the reason, or frighten
const HIDDEN = {
  bn: ['গোচর', 'দশা', 'জন্মরাশি', 'বলহীন', 'দুর্বল', 'অশুভ', 'দোষ', 'মৃত্যু', 'রোগ', 'বিপদ', 'ভয়', 'পীড়া', 'অরিষ্ট', 'কষ্ট'],
  hi: ['गोचर', 'दशा', 'जन्मराशि', 'निर्बल', 'दुर्बल', 'अशुभ', 'दोष', 'मृत्यु', 'मौत', 'रोग', 'बीमारी', 'विपत्ति', 'संकट', 'भय', 'पीड़ा', 'अरिष्ट', 'कष्ट', 'आयु'],
  en: ['transit', 'dasha', 'birth sign', 'weak', 'malefic', 'inauspicious', 'dosha', 'death', 'disease', 'illness', 'danger', 'fear', 'affliction', 'curse', 'suffer', 'evil', 'bad luck'],
};
// script that must not appear in a language's text (Devanagari allowed in English only inside the quoted Sanskrit word)
const FOREIGN = { bn: /[a-zA-Z]/, hi: /[\u0980-\u09ff]/, en: /[\u0980-\u09ff]/ };

(async () => {
  await SWE.init(async p => fs.readFileSync(path.join(E, p)), 'swe/');
  const charts = [
    { date: { y: 1990, m: 5, d: 15, h: 10, mi: 30 }, place: { lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata' } },
    { date: { y: 1975, m: 1, d: 3, h: 23, mi: 5 }, place: { lat: 28.6139, lon: 77.209, tz: 'Asia/Kolkata' } },
    { date: { y: 2001, m: 9, d: 21, h: 4, mi: 40 }, place: { lat: 19.076, lon: 72.8777, tz: 'Asia/Kolkata' } },
  ].map(i => J.chart(i));
  const start = SWE.julday(2026, 11, 27, 1.5, 1);   // 07:00 IST
  let days = 0, nDvadashi = 0, nOwn = 0, nTasks = 0;
  for (const lang of ['bn', 'hi', 'en']) for (const ch of charts) for (let d = 0; d < (lang === 'bn' ? 400 : 120); d++) {
    const jd = start + d, r = S.today(ch, jd, R, { debug: true, lang, I }), p = P.at(ch, jd);
    const all = [...r.tasks.morning, ...r.tasks.noon, ...r.tasks.evening];
    days++; nTasks += all.length;
    ok(r._why.grahas.length <= 2, 'at most two grahas a day');
    ok(r.tasks.morning[0].id === 'vara.' + p.vara.k, 'the vāra act first every morning');
    const tnum = p.tithi.i === 29 ? 30 : p.tithi.n;
    ok(r.tasks.evening.length === 1 + (p.tithi.i === 28 ? 1 : 0), 'one conduct item in the evening (and the caturdaśī pūjā)');
    ok(all.some(t => t.id === 'chaturdashi.45') === (p.tithi.i === 28), 'Śiva-Pārvatī pūjā exactly on kṛṣṇa caturdaśī');
    ok(all.some(t => t.id === 'tithi.dev') === (tnum !== 14), 'tithi deity every day except caturdaśī (Kali)');
    const vr = all.some(t => t.id === 'dvadashi.16');
    ok(vr === (tnum === 12), 'dvādaśī vrata exactly on dvādaśī'); if (vr) nDvadashi++;
    for (const t of all) {
      ok(t.src && t.src.length, `${t.id}: has sources`);
      for (const s of t.src) for (const i of idsOf(s)) ok(SRC.verses[i] || SRC.alias[i], `${t.id}: ${s} in sources.json`);
      ok(['shloka', 'prayoga', 'pracalita'].includes(t.basis), `${t.id}: basis`);
      for (const w of HIDDEN[lang]) ok(!t.text.toLowerCase().replace(/প্রদোষ|प्रदोष|pradosha/g, '').includes(w), `${lang} ${t.id}: "${w}" in task text`);
      for (const x of [t.text, t.caution, t.note].filter(Boolean)) ok(!FOREIGN[lang].test(x), `${lang} ${t.id}: wrong script in "${x}"`);
      ok(!/\{\w+\}/.test(t.text), `${t.id}: unfilled placeholder`);
      if (t.graha) ok(r._why.grahas.includes(t.graha), `${t.id}: graha task only for a chosen graha`);
      if (t.kind === 'puja' && t.graha && !['ra', 'ke'].includes(t.graha)) { ok(t.graha === p.vara.k, `${t.id}: pūjā on its own vāra (bdr 32.240)`); nOwn++; }
      if (t.kind === 'dana' && !['ra', 'ke'].includes(t.graha)) ok(t.graha === p.vara.k, `${t.id}: dāna on its own vāra`);
    }
  }
  // a japa saṅkalpa continues on other days
  const ch = charts[0], r1 = S.today(ch, start, R, { debug: true });
  const k = r1._why.grahas[0];
  const r2 = S.today(ch, start, R, { japa: { [k]: { target: 1000, done: 0 } } });
  ok([...r2.tasks.morning].some(t => t.id === `japa.${k}`), 'active saṅkalpa → japa every day');

  // jp 13.2–3: the 5th-house deity in the daily vandana
  { const C = require(path.join(E, 'context.js')), V = require(path.join(E, 'vichara.js'));
    let named = 0, none = 0;
    const many = Array.from({ length: 60 }, (_, i) => J.chart({ date: { y: 1950 + i, m: 1 + i % 12, d: 1 + (i * 7) % 28, h: (i * 5) % 24, mi: (i * 13) % 60 },
      place: { lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata' } }));
    for (const ch of many) { const k = S.ishta(ch, R), c = C.context(ch), s5 = (c.L + 4) % 12;
      const in5 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa', 'ra', 'ke'].filter(x => c.H(x) === 5);
      if (k) { named++;
        ok(in5.length ? in5.includes(k) : c.aspS(k, s5), 'ishta: graha in or aspecting the 5th');
        ok(!['sa', 'ra', 'ke'].includes(k), 'ishta: no deity named for Saturn, Rāhu, Ketu');
        ok(V.NAT[c.lordOf(1)][c.lordOf(5)] !== 'E', 'ishta: no deity when the 5th lord is the lagna lord\'s enemy (jp 13.3)');
        for (const lang of ['bn', 'hi', 'en']) { const t = S.today(ch, start, R, { lang, I }).tasks.morning.find(x => x.id === 'vandana.49');
          ok(t.text.includes(lang === 'bn' ? R.ishta.dev[k] : I[lang][R.ishta.dev[k]]) && t.src.includes('jp 13.2'), `ishta ${lang}: deity named and cited`); }
      } else none++;
      for (const t of S.today(ch, start, R).tasks.morning) ok(!t.src.some(x => x.startsWith('jp 13.3')), 'jp 13.3 is never cited (its first half is fear language)');
    }
    ok(named > 0 && none > 0, `ishta: some charts named (${named}), some not (${none})`);
    console.log(`iṣṭadevatā named for ${named} of ${many.length} charts`); }
  console.log(`${days} chart-days, ${nTasks} tasks, ${nDvadashi} dvādaśī, ${nOwn} own-vāra pūjās`);
  for (const lang of ['bn', 'hi', 'en']) {
    const show = S.today(charts[0], start + 1, R, { debug: true, lang, I });
    console.log(`\n[${lang}]`, show.date.vara, show.date.tithi, show.date.masa, show.date.nak, '| (ভেতরে)', show._why.grahas.join(', '));
    for (const s of ['morning', 'noon', 'evening']) for (const t of show.tasks[s]) console.log(`  [${s}] ${t.text}`);
  }
  console.log(fails ? `\n${fails} failed` : '\nall passed');
  process.exit(fails ? 1 : 0);
})();
