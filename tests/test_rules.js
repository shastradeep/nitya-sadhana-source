// node tests/test_rules.js — the remedy data: sources, wording, copyright.
const fs = require('fs'), path = require('path');
const R = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'rules', 'remedies.json'), 'utf8'));
const S = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'sources.json'), 'utf8'));

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('  ✗', m); } };

const idsOf = s => {
  const m = /^(\w+) (\d+)\.(\d+)(?:-(\d+))?$/.exec(s);
  if (!m) return null;
  const p = n => String(n).padStart(2, '0'), out = [];
  for (let n = +m[3]; n <= +(m[4] || m[3]); n++) out.push(`${m[1]}.${p(+m[2])}.${p(n)}`);
  return out;
};

// walk the data; check every citation and every user-facing string
const BANNED = ['মৃত্যু', 'আয়ু', 'রোগ', 'অরিষ্ট', 'দোষ', 'পীড়া', 'বিপদ', 'ভয়', 'অশুভ', 'শাপ', 'মারক', 'কষ্ট', 'দুর্ভাগ্য'];
const NOT_IN_TASK = ['গাভী', 'ধেনু', 'বৃষ', 'অশ্ব', 'মহিষ', 'ছাগ', 'দাসী', 'গজদন্ত', 'কস্তূরী', 'শস্ত্র', 'মাণিক্য', 'মুক্তা',
  'প্রবাল', 'পোখরাজ', 'হীরা', 'নীলা', 'গোমেদ', 'বৈদূর্য', 'মদ',
  // toxic minerals and animal products of the snāna lists (bdr 32.207–215)
  'মনঃশিলা', 'হরিতাল', 'হিঙ্গুল', 'অঞ্জন', 'সুরমা', 'গজমদ', 'মৃগনাভি', 'ছাগমূত্র', 'শৃঙ্গ', 'গোরোচনা', 'মেষ', 'নাগ'];
// প্রদোষ (pradoṣa) = the evening twilight; its 'দোষ' is not the word the list keeps out
const BASIS = new Set(['shloka', 'prayoga', 'pracalita']);
let nSrc = 0, nText = 0;
function walk(o, where, inTask) {
  if (Array.isArray(o)) return o.forEach((x, i) => walk(x, `${where}[${i}]`, inTask));
  if (!o || typeof o !== 'object') return;
  if (where.includes('excluded') || where.includes('omitted') || where.startsWith('$._') ) return;
  for (const [k, v] of Object.entries(o)) {
    const w = `${where}.${k}`;
    if (['src', 'src_also', 'alt_src'].includes(k)) for (const s of v) {
      nSrc++; const ids = idsOf(s);
      ok(ids, `${w}: bad src "${s}"`);
      for (const i of ids || []) ok(S.verses[i] || S.verses[(S.alias || {})[i]], `${w}: ${s} → ${i} not in sources.json`);
    }
    if (k === 'basis') ok(BASIS.has(v), `${w}: basis "${v}"`);
    if (['text', 'items', 'alt_items'].includes(k) && !where.includes('japa_form')) {
      for (const t of (typeof v === 'object' && !Array.isArray(v) ? Object.values(v) : [].concat(v))) {
        nText++;
        for (const b of BANNED) ok(!t.replace(/প্রদোষ/g, '').includes(b), `${w}: "${b}" in "${t}"`);
        for (const b of NOT_IN_TASK) ok(!t.includes(b), `${w}: "${b}" in a task "${t}"`);
      }
    }
    if (!['src', 'src_also', 'alt_src'].includes(k)) walk(v, w, inTask);
  }
}
walk(R, '$', false);

// every graha has a dāna and a japa entry; a japa without a number must say why
for (const k of ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa', 'ra', 'ke']) {
  const g = R.graha[k];
  ok(g && g.dana && g.dana.items.length >= 3, `${k}: dāna items`);
  ok(g && g.japa, `${k}: japa`);
  if (g && g.japa) ok(g.japa.count > 0 || g.japa.hold, `${k}: japa count or hold`);
  if (g && g.puja) ok(g.puja.src.includes('bs 103.47'), `${k}: pūjā from bs 103.47`);
}
ok(R.japa_form.basis === 'pracalita' && R.japa_mala.basis === 'pracalita', 'japa form and 108 marked pracalita');
// japa counts as given by bhp 12.12 (Bengali of the verse; clear readings only)
const J = { su: 7000, mo: 11000, ma: 10000, me: 9000, ju: 19000, ve: 20000, sa: 33000, ra: 18000, ke: 7000 };
for (const [k, n] of Object.entries(J)) ok(R.graha[k].japa.count === n, `${k}: japa ${n}`);

// Bṛhaddaivajñarañjana 32: a snāna for every graha, a vāra act for all seven, own-vāra scheduling
for (const k of ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa', 'ra', 'ke'])
  ok(R.graha[k].snana && R.graha[k].snana.items.length >= 2 && R.graha[k].snana.src[0].startsWith('bdr 32.2'), `${k}: snāna from bdr 32`);
ok(Object.keys(R.vara_task.items).length === 7, 'bdr 32.264: seven vāra acts');
ok(R.priority.own_vara.src[0] === 'bdr 32.240', 'own-vāra rule from bdr 32.240');

// sources.json carries only the original text
for (const [i, v] of Object.entries(S.verses)) {
  ok(Object.keys(v).every(k => ['deva', 'chapter_sa', 'status', 'emend'].includes(k)), `${i}: only deva/chapter_sa/status/emend`);
  ok(!/[A-Za-z¥½´]/.test(v.deva), `${i}: no Latin or font debris in the text`);
  if (!i.startsWith('kb.')) ok(!/[ঀ-৿]/.test(v.deva), `${i}: no Bengali letters in the Sanskrit`);   // Khanā's sayings are Bengali
}

console.log(`${nSrc} citations, ${nText} task strings, ${Object.keys(S.verses).length} verses`);
console.log(fails ? `${fails} failed` : 'all passed');
process.exit(fails ? 1 : 0);
