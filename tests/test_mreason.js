// node tests/test_mreason.js — every muhūrta reason the "good days" page showed over three years (Kolkata and Delhi,
// marriage, home entry, annaprāśana; collected Dec 2026) has a Hindi and an English form with no Bengali left in it.
const fs = require('fs'), path = require('path');
const M = require(path.join(__dirname, '..', 'www', 'js', 'mreason.js'));
const S = JSON.parse(fs.readFileSync(path.join(__dirname, 'mreason_samples.json'), 'utf8'));
let bad = 0;
for (const [t] of S) for (const l of ['hi', 'en']) { const o = M.tr(t, l);
  if (!o || /[\u0980-\u09FF]|undefined/.test(o)) { bad++; console.log('FAIL', l, t, '→', o); } }
if (M.tr('সূর্যের নক্ষত্র থেকে আজকের নক্ষত্র ৫তম — শুভকর্মে নয়, উগ্রকর্মে চলে', 'en') === null) { bad++; console.log('FAIL ordinal without hyphen'); }
console.log(bad ? `${bad} failures` : `mreason: ${S.length} reasons ok in hi and en`); process.exit(bad ? 1 : 0);
