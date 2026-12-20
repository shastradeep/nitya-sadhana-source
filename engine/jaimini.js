// The Jaimini side of Bṛhatparāśara and the time-based points it needs:
//   gulika and the other kāla-upagrahas 4.1–4 · bhāva / horā / ghaṭī lagna 4.18–24
//   cara-kārakas 11.2–18 · kārakāṃśa results 12 · ārūḍha padas 13 · upapada 14 · rājayoga 21 · rājamantrī yoga 22
(function (root) {
  const R = root.Rules || (typeof require !== 'undefined' && require('./rules.js'));
  const V = root.Vichara || (typeof require !== 'undefined' && require('./vichara.js'));
  const BL = root.Bala || (typeof require !== 'undefined' && require('./bala.js'));
  const D = root.Drishti || (typeof require !== 'undefined' && require('./drishti.js'));
  const SWE = () => root.SWE || (typeof require !== 'undefined' && require('./swe.js'));
  const Jy = () => root.Jyotish || (typeof require !== 'undefined' && require('./jyotish.js'));
  const { LORD, UCCA } = V;
  const GN = R.GN, RN = R.RN;
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], P9 = [...P7, 'ra', 'ke'];
  const WD = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'];
  const norm = x => ((x % 360) + 360) % 360;
  const bn = x => String(x).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const ORDL = ['', 'লগ্নে', 'দ্বিতীয়ে', 'তৃতীয়ে', 'চতুর্থে', 'পঞ্চমে', 'ষষ্ঠে', 'সপ্তমে', 'অষ্টমে', 'নবমে', 'দশমে', 'একাদশে', 'দ্বাদশে'];

  // ---------- 4.1–4: gulika etc. = the lagna rising at the start of the graha's eighth part of the day or night ----------
  function upagraha(ch) {
    const sol = BL.solar(ch), place = ch.input.place;
    const civ = jd => Math.floor(jd + 0.5 + place.lon / 360);
    const vara = WD[(civ(sol.lastRise) + 1) % 7];
    const start = sol.day ? sol.lastRise : sol.lastSet, len = (sol.day ? sol.dayLen : sol.nightLen) / 8;
    const first = sol.day ? vara : WD[(WD.indexOf(vara) + 4) % 7];
    const ascAt = jd => norm(SWE().houses(jd, 0, place.lat, place.lon, 'W').asc - ch.ayanamsa);
    const at = k => { const i = (WD.indexOf(k) - WD.indexOf(first) + 7) % 7; const t = start + i * len; return { lon: ascAt(t), jd: t }; };
    const out = {};
    for (const [key, k] of [['gulika', 'sa'], ['yamaghantaka', 'ju'], ['mrtyu', 'ma'], ['kala', 'su'], ['ardhaprahara', 'me']]) {
      const p = at(k); out[key] = { ...p, sign: Math.floor(p.lon / 30), nav: Jy().varga(p.lon, 9) };
    }
    // 4.18–24 special lagnas from sunrise: bhāva 5 ghaṭī, horā 2½ ghaṭī, ghaṭī 1 ghaṭī per sign, counted from the Sun
    const gh = (ch.jd - sol.lastRise) * 60, su = ch.grahas[0].lon;
    const mk = deg => { const lon = norm(su + deg); return { lon, sign: Math.floor(lon / 30) }; };
    out.bhavaLagna = mk(gh * 6); out.horaLagna = mk(gh * 12); out.ghatiLagna = mk(gh * 30);
    out.ghati = gh; out.day = sol.day;
    return out;
  }

  // ---------- 11.2–18: cara kārakas ----------
  const CK = ['আত্মকারক', 'অমাত্যকারক', 'ভ্রাতৃকারক', 'মাতৃকারক', 'পুত্রকারক', 'জ্ঞাতিকারক', 'দারাকারক'];
  function karakas(ch) {
    const deg = k => ch.grahas.find(x => x.key === k).lon % 30;
    const order = P7.slice().sort((a, b) => deg(b) - deg(a));
    const ties = [];
    for (let i = 1; i < order.length; i++) if (Math.abs(deg(order[i]) - deg(order[i - 1])) < 1 / 3600) ties.push([order[i - 1], order[i]]);
    return { order, ties, deg };
  }

  // chart helpers on a given set of signs (rāśi or navāṃśa)
  function chartOf(ch, c, useNav, up) {
    const g = Object.fromEntries(ch.grahas.map(x => [x.key, x]));
    const sign = k => k === 'la' ? (useNav ? ch.lagna.vargas[9] : ch.lagna.rashi) : k === 'gu' ? (useNav ? up.gulika.nav : up.gulika.sign) : useNav ? g[k].vargas[9] : g[k].rashi;
    const from = (k, base) => (sign(k) - base + 12) % 12 + 1;
    const occ = (base, n) => [...P9, 'gu'].filter(k => from(k, base) === n);
    const sees = (k, s) => D.rSees(sign(k)).includes(s);                       // rāśi-dṛṣṭi (Bṛhatparāśara 7)
    const ya = (k, s) => sign(k) === s || sees(k, s);
    const mal = k => k === 'gu' || c.malefic(k), ben = k => k !== 'gu' && c.benefic(k);
    const ucca = k => P7.includes(k) && UCCA[k][0] === sign(k);
    const nica = k => P7.includes(k) && (UCCA[k][0] + 6) % 12 === sign(k);
    return { sign, from, occ, sees, ya, mal, ben, ucca, nica, g };
  }

  // ---------- 13.1–5: ārūḍha of each bhāva ----------
  function padas(ch, c) {
    const L = c.L;
    return Array.from({ length: 12 }, (_, i) => {
      const s = (L + i) % 12, lord = LORD[s], ls = c.sign(lord), d = (ls - s + 12) % 12;
      const p = (d === 0 || d === 6) ? s : (ls + d) % 12;
      return { n: i + 1, sign: s, lord, pada: p };
    });
  }

  const SIGN12 = ['ইঁদুর-বিড়াল থেকে দুঃখ ও ভয় (শুভযোগে ওরাই সুখদ)', 'চতুষ্পদ থেকে ভয়-কষ্ট (শুভযোগে সিদ্ধি)', 'চুলকানি প্রভৃতি চর্মরোগ', 'জল থেকে ভয়, চর্মরোগ (শুভযোগে উল্টো)', 'কুকুর প্রভৃতি থেকে ভয় (শুভে সিদ্ধি)', 'চর্মরোগ, আগুনে দুঃখ',
    'ব্যবসায় আসক্ত, ক্রয়-বিক্রয়কারী', 'সাপ প্রভৃতি থেকে ভয়, মাতৃস্তনে পীড়া', 'বাহন থেকে ভয়, উঁচু থেকে পতন; ক্রোধী, সম্পদশালী', 'জলজ দ্রব্য — শঙ্খ, মুক্তা, প্রবাল প্রভৃতি থেকে সিদ্ধি', 'জলাশয় নির্মাণ, কীর্তিমান ও ধার্মিক', 'মোক্ষলাভ'];
  const IN_KL = { su: ['12.20', 'বলী সূর্য — আজীবন রাজকার্যে নিযুক্ত'], mo: ['12.21', 'পূর্ণচন্দ্র শুক্রের সম্বন্ধে — বহু ভোগ, বিদ্যায় জীবিকা'], ma: ['12.22', 'মঙ্গল বলী গ্রহের সম্বন্ধে — রসায়ন, অস্ত্র বা আগুনের কাজে জীবিকা'],
    me: ['12.23', 'বলী বুধ — শিল্পী, ব্যবহারকুশল, বণিক'], ju: ['12.24', 'কর্মনিষ্ঠ, সর্বশাস্ত্রবিদ, বিখ্যাত'], ve: ['12.25', 'রাজমান্য, সুস্থ ইন্দ্রিয় (শ্লোকে শতায়ু)'], sa: ['12.26', 'খ্যাতি, মহৎ কাজে বৃত্তি, রাজপূজিত'],
    ra: ['12.27', 'ধনুর্ধর, বিষবিদ্যা ও লোহার যন্ত্রের কারিগর'], ke: ['12.28', 'পরের ধনে হাতি প্রভৃতির ব্যবসা'] };
  const SCHOLAR = { ju: 'সর্বজ্ঞ, গ্রন্থকর্তা, বেদ-বেদান্তজ্ঞ', ma: 'নৈয়ায়িক', me: 'মীমাংসক', sa: 'সভায় জড়তা', su: 'সঙ্গীতজ্ঞ', mo: 'সাংখ্য-যোগ ও কাব্যজ্ঞ', ke: 'গণিতজ্ঞ', ve: 'কাব্যকর্তা' };
  const ISHTA = { su: 'গৌরী/শক্তি (মতান্তরে সূর্য)', mo: 'গৌরী', ve: 'লক্ষ্মী', ma: 'স্কন্দ', me: 'বিষ্ণু', sa: 'বিষ্ণু', ju: 'শিব', ra: 'তামসী দুর্গা', ke: 'গণেশ বা স্কন্দ' };
  const WIFE = { ju: 'সুন্দরী, পতিভক্ত (চন্দ্রসহ)', mo: 'সুন্দরী, পতিভক্ত (বৃহস্পতিসহ)', ra: 'বিধবা স্ত্রী', sa: 'বয়সে বড়, রোগিণী বা তপস্বিনী', ma: 'অঙ্গে খুঁতযুক্তা', su: 'নিজকুলে সুরক্ষিত', me: 'কলাবতী', ve: 'কলাবতী' };
  const HOUSE = { mo: 'প্রাসাদতুল্য ও সুসজ্জিত (চন্দ্র-শুক্র)', ve: 'প্রাসাদতুল্য ও সুসজ্জিত (চন্দ্র-শুক্র)', sa: 'পাথরের (শনি-রাহু)', ra: 'পাথরের (শনি-রাহু)', ma: 'ইটের', ke: 'ইটের', ju: 'কাঠের', su: 'খড়ের' };

  function evaluate(ch, c, bl) {
    c = c || R.context(ch);
    const up = upagraha(ch);
    const kk = karakas(ch), AK = kk.order[0], AmK = kk.order[1], PK = kk.order[4], DK = kk.order[6];
    const N = chartOf(ch, c, true, up), Rs = chartOf(ch, c, false, up);
    const KL = N.sign(AK);
    const out = { up, karakas: kk.order.map((k, i) => ({ k, name: CK[i], deg: kk.deg(k) })), ties: kk.ties, AK, KL, karakamsha: [], pada: [], upapada: [], raja: [], errors: [] };
    const push = (arr, v, name, phala, opt = {}) => arr.push({ name, phala, src: [].concat(v).map(s => `bphs ${s}`), ...opt });
    const strong = k => P7.includes(k) && (bl ? bl.graha[k].ratio >= 1 : c.strong(k));
    const benA = (C, s) => P7.some(k => C.ben(k) && C.ya(k, s)), malA = (C, s) => [...P9, 'gu'].some(k => C.mal(k) && C.ya(k, s));
    const at = (C, base, n) => (base + n - 1) % 12;

    // ===== kārakāṃśa (12) — houses counted in the navāṃśa chart from the AK's navāṃśa =====
    const K = out.karakamsha, X = N;
    push(K, ['11.3', '12.2'], `আত্মকারক ${GN[AK]}; কারকাংশ ${RN[KL]}`, `কারকাংশে রাশিফল: ${SIGN12[KL]}।`, { show: [`bphs.12.${String(4 + KL).padStart(2, '0')}`] });
    const inKL = X.occ(KL, 1).filter(k => k !== 'gu');
    if (P7.some(k => X.ben(k) && X.sign(k) === KL) || P7.some(k => X.ben(k) && X.sign(k) === N.sign('la'))) push(K, '12.16', 'কারকাংশে বা লগ্নাংশে শুভগ্রহ', 'রাজযোগ (শ্লোকে নিশ্চিত রাজা)।', { pol: 1 });
    else if ([LORD[X.sign(AK)]].some(l => X.ben(l)) || ['me', 'ju', 've', 'mo'].includes(LORD[KL])) push(K, '12.16', 'আত্মকারক শুভনবাংশে', 'ধনী।', { pol: 1 });
    for (const k of inKL) {
      const [v, t] = IN_KL[k] || []; if (!v) continue;
      const cond = k === 'su' || k === 'me' ? strong(k) : k === 'mo' ? !c.kshina && X.ya('ve', KL) : k === 'ma' ? P7.some(y => y !== 'ma' && strong(y) && X.ya(y, KL)) : true;
      if (cond) { const [a, b] = t.includes(' — ') ? t.split(' — ') : [GN[k], t]; push(K, v, `কারকাংশে ${a}`, b + '।', { pol: 1 }); }
    }
    if (inKL.includes('su') && inKL.includes('ra')) push(K, ['12.29', '12.30'], 'কারকাংশে সূর্য-রাহু', 'সাপ থেকে ভয় (শুভদৃষ্টিতে নিবৃত্ত); শুভ ষড়্‌বর্গে বিষবৈদ্য।', { sensitive: true });
    if (X.sign('gu') === KL) { if (X.sees('mo', KL) && !c.kshina) push(K, '12.32', 'কারকাংশে গুলিক পূর্ণচন্দ্রদৃষ্ট', 'চোরে ধনহরণ (বা নিজে চৌর্যপ্রবণ)।', { pol: -1 }); else push(K, '12.33', 'কারকাংশে গুলিক অন্য গ্রহের সম্বন্ধে', 'অণ্ডবৃদ্ধি-রোগের যোগ।', { sensitive: true }); }
    if (inKL.includes('ke')) {
      if (X.ya('ve', KL)) push(K, '12.35', 'কারকাংশে কেতু শুক্রের সম্বন্ধে', 'যজ্ঞ-অনুষ্ঠানে পরায়ণ।', { pol: 1 });
      if (X.sees('sa', KL) && X.sees('me', KL)) push(K, '12.36', 'কারকাংশে কেতু শনি-বুধদৃষ্ট', 'বলবীর্যে হীন।', { pol: -1 });
      if (P9.some(k => X.mal(k) && X.sees(k, KL))) push(K, '12.34', 'কারকাংশে কেতু পাপদৃষ্ট', 'কর্ণরোগ।', { sensitive: true });
    }
    if (X.sees('ve', KL) && X.sees('su', KL)) push(K, '12.39', 'কারকাংশ শুক্র-সূর্যদৃষ্ট', 'রাজার দূত বা কর্মচারী।', { pol: 1 });
    const h = n => at(X, KL, n), oc = n => X.occ(KL, n).filter(k => k !== 'gu');
    // 2nd
    if (oc(2).includes('ke')) push(K, '12.41', 'কারকাংশের দ্বিতীয়ে কেতু', 'বাক্য/বিষয়ভোগে বাধা।');
    if (oc(2).includes('ra')) push(K, '12.41', 'কারকাংশের দ্বিতীয়ে রাহু', 'ধননাশ।', { pol: -1 });
    // 3rd, 6th
    if (malA(X, h(3))) push(K, '12.42', 'কারকাংশের তৃতীয়ে পাপসম্বন্ধ', 'বীর, বলবান, পরাক্রমী।', { pol: 1 });
    if (benA(X, h(3))) push(K, '12.43', 'কারকাংশের তৃতীয়ে শুভসম্বন্ধ', 'তত্ত্বজ্ঞ, তবে ভীরু।');
    if (oc(3).some(X.mal) && oc(6).some(X.mal)) push(K, ['12.44', '12.56'], 'কারকাংশের তৃতীয় ও ষষ্ঠে পাপ', 'কৃষিকর্মে রত।');
    // 4th — the dwelling
    const h4 = P9.filter(k => X.ya(k, h(4)) && HOUSE[k] && (!['mo', 've'].includes(k) || (X.ya('mo', h(4)) && X.ya('ve', h(4)))) && (!['sa', 'ra'].includes(k) || (X.ya('sa', h(4)) && X.ya('ra', h(4)))));
    if (h4.length) push(K, '12.45-50', `কারকাংশের চতুর্থে যোগ-দৃষ্টি: ${h4.map(k => GN[k]).join(', ')}`, `বাসগৃহ: ${[...new Set(h4.map(k => HOUSE[k]))].join('; ')}।` + (oc(4).some(X.ucca) ? ' উচ্চস্থ গ্রহ — উঁচু অট্টালিকা।' : ''));
    if (oc(4).includes('mo')) { const by = ['ve', 'ma', 'ke'].filter(k => X.sees(k, h(4))); if (by.length) push(K, '12.88-90', 'কারকাংশের চতুর্থে চন্দ্র ' + by.map(k => GN[k]).join('/') + '-দৃষ্ট', 'চর্মরোগ বা রক্তপিত্তের যোগ।', { sensitive: true }); }
    // 5th and the kārakāṃśa — learning
    const sch = [...new Set([...inKL, ...oc(5)])].filter(k => SCHOLAR[k]);
    if (sch.length) push(K, ['12.51-55', '12.98-104'], `কারকাংশ বা তার পঞ্চমে ${sch.map(k => GN[k]).join(', ')}`, `বিদ্যা: ${sch.map(k => SCHOLAR[k]).join('; ')}।` + ((sch.includes('ju') && sch.includes('mo')) ? ' বৃহস্পতি-চন্দ্র — গ্রন্থকর্তা, সর্ববিদ্যাবিশারদ।' : '') + (P9.some(k => k === 'ju' || X.ya('ju', KL) || X.ya('ju', h(5))) ? ' বৃহস্পতির সম্বন্ধে ফল সফল।' : ' বৃহস্পতির সম্বন্ধ নেই — ফল অপূর্ণ।'), { pol: 1 });
    // 7th — the spouse
    const w = oc(7).filter(k => WIFE[k]);
    if (w.length) push(K, '12.57-60', `কারকাংশের সপ্তমে ${w.map(k => GN[k]).join(', ')}`, `স্ত্রী/পতি: ${w.map(k => WIFE[k]).join('; ')}।`, { sensitive: w.includes('ra') });
    // 9th
    if (benA(X, h(9))) push(K, '12.62', 'কারকাংশের নবমে শুভসম্বন্ধ', 'সত্যবাদী, গুরুভক্ত, স্বধর্মনিরত।', { pol: 1 });
    if (oc(9).some(X.mal)) push(K, '12.63', 'কারকাংশের নবমে পাপ', 'স্বধর্মে থেকেও অসত্যপ্রবণ।', { pol: -1 });
    if (oc(9).includes('sa') && oc(9).includes('ra')) push(K, '12.64', 'কারকাংশের নবমে শনি-রাহু', 'গুরুদ্রোহী, শাস্ত্রবিমুখ।', { pol: -1 });
    // 10th
    if (X.sees('me', h(10))) push(K, '12.69', 'কারকাংশের দশম বুধদৃষ্ট', 'ব্যবসায় বহু লাভ, মহৎ কাজে দক্ষ।', { pol: 1 });
    if (X.sees('su', h(10)) && X.sees('ju', h(10))) push(K, '12.70', 'কারকাংশের দশম সূর্য-বৃহস্পতিদৃষ্ট', 'উচ্চপদ।', { pol: 1 });
    if (benA(X, h(10))) push(K, '12.71', 'কারকাংশের দশম শুভদৃষ্ট', 'স্থিরচিত্ত, গম্ভীর, বীর্যবান।', { pol: 1 });
    // 12th — mokṣa and the iṣṭa-devatā
    if (oc(12).some(k => X.ben(k) && X.ucca(k))) push(K, '12.72', 'কারকাংশের দ্বাদশে উচ্চস্থ শুভ', 'সদ্গতি।', { pol: 1 });
    if (oc(12).includes('ke')) {
      if (benA(X, h(12))) push(K, [h(12) === 0 || h(12) === 8 ? '12.74' : '12.73'], 'কারকাংশের দ্বাদশে কেতু শুভসম্বন্ধে', h(12) === 0 || h(12) === 8 ? 'কৈবল্যপদ।' : 'মুক্তি।', { pol: 1 });
      else if (malA(X, h(12))) push(K, '12.75', 'কারকাংশের দ্বাদশে কেতু পাপসম্বন্ধে', 'মুক্তিতে বাধা।');
    }
    const dv = oc(12).filter(k => ISHTA[k]);
    if (dv.length) push(K, ['12.76-80'], `কারকাংশের দ্বাদশে ${dv.map(k => GN[k]).join(', ')}`, `উপাস্য দেবতা: ${dv.map(k => ISHTA[k]).join('; ')}।`);
    else push(K, ['12.76-80'], `কারকাংশের দ্বাদশ (${RN[h(12)]}) শূন্য`, `দ্বাদশেশ ${GN[LORD[h(12)]]} অনুযায়ী উপাস্য দেবতা: ${ISHTA[LORD[h(12)]]} (দ্বাদশস্থ গ্রহ নেই বলে অধিপতি ধরা — টীকানুসারী রীতি)।`);
    if (oc(12).some(k => (k === 'sa' || k === 've') && ['su', 'ma', 'sa'].includes(LORD[h(12)]))) push(K, ['12.81-82'], 'কারকাংশের দ্বাদশে শনি/শুক্র পাপরাশিতে', 'ক্ষুদ্রদেবতার উপাসক।');
    // trikoṇa from kārakāṃśa
    const tri = [5, 9].map(n => oc(n).filter(X.mal)).flat();
    if (tri.length >= 2) push(K, ['12.84-85'], 'কারকাংশের ত্রিকোণে দুই পাপ', 'তন্ত্রে প্রবৃত্তি; শুভদৃষ্টিতে অনুগ্রহকারী, পাপদৃষ্টিতে অভিচারী।');
    if (inKL.includes('mo') && inKL.includes('ve')) push(K, [X.sees('me', KL) ? '12.87' : '12.86'], 'কারকাংশে চন্দ্র-শুক্র', X.sees('me', KL) ? 'সদ্বৈদ্য, সর্বরোগহর।' : 'রসায়ন-ভস্মকারক (আয়ুর্বেদ)।', { pol: 1 });
    const ka = [2, 4].map(n => oc(n)).flat(), one = [2, 4].filter(n => oc(n).length === 1).map(n => oc(n)[0]);
    if (one.includes('sa')) push(K, '12.94', 'কারকাংশের দ্বিতীয়/চতুর্থে একা শনি', 'ধনুর্বিদ্যায় দক্ষ।');
    if (one.includes('ke')) push(K, '12.95', 'কারকাংশের দ্বিতীয়/চতুর্থে একা কেতু', 'কালমাপক যন্ত্রে ও সময়-শোধনে পটু।');
    if (one.includes('me')) push(K, '12.96', 'কারকাংশের দ্বিতীয়/চতুর্থে বুধ', 'পরমহংস, সন্ন্যাসপ্রবণ।');
    // Kemadruma from kārakāṃśa, lagna or ārūḍha (12.108–109)
    const pd = padas(ch, c), AL = pd[0].pada;
    for (const [nm, C, base] of [['কারকাংশ', X, KL], ['লগ্ন', Rs, ch.lagna.rashi], ['আরূঢ়লগ্ন', Rs, AL]]) {
      const a = C.occ(base, 2).filter(C.mal).length, b = C.occ(base, 8).filter(C.mal).length;
      if (a && a === b) push(K, '12.108-109', `${nm} থেকে দ্বিতীয় ও অষ্টমে সমসংখ্যক পাপ`, `কেমদ্রুম যোগ${C.sees('mo', (base + 1) % 12) || C.sees('mo', (base + 7) % 12) ? ' (চন্দ্রদৃষ্টিতে বিশেষ)' : ''}।`, { pol: -1 });
    }

    // ===== ārūḍha (13) =====
    const P = out.pada, ALn = AL;
    out.padas = pd;
    push(P, ['13.1-5'], `আরূঢ়লগ্ন (লগ্নপদ): ${RN[AL]}`, `লগ্নেশ ${GN[pd[0].lord]} লগ্ন থেকে যত দূরে, তার থেকে তত দূরে।`);
    const occA = n => Rs.occ(AL, n).filter(k => k !== 'gu'), hA = n => (AL + n - 1) % 12;
    const b11 = P7.some(k => Rs.ben(k) && Rs.ya(k, hA(11))), m11 = [...P9].some(k => Rs.mal(k) && Rs.ya(k, hA(11)));
    if (b11 || m11) push(P, b11 && m11 ? '13.10' : b11 ? ['13.7-8'] : '13.9', 'আরূঢ় থেকে একাদশে ' + (b11 && m11 ? 'শুভ-পাপ' : b11 ? 'শুভ' : 'পাপ') + 'সম্বন্ধ', b11 && m11 ? 'মিশ্র পথে উপার্জন।' : b11 ? 'ন্যায়পথে ধন, লক্ষ্মীবান, সন্তানবান, শীলবান।' : 'অন্যায় পথে উপার্জনের প্রবণতা।', { pol: b11 && !m11 ? 1 : m11 && !b11 ? -1 : 0 });
    const see11 = P9.filter(k => Rs.sees(k, hA(11))), see12 = P9.filter(k => Rs.sees(k, hA(12)));
    if (see11.length > see12.length) push(P, ['13.11-14'], 'আরূঢ়ের একাদশে দৃষ্টি বেশি, দ্বাদশে কম', 'জাতক প্রবল ও ধনী।', { pol: 1 });
    const o12 = occA(12);
    if (o12.length || P9.some(k => Rs.sees(k, hA(12)))) {
      const bb = P7.some(k => Rs.ben(k) && Rs.ya(k, hA(12))), mm = P9.some(k => Rs.mal(k) && Rs.ya(k, hA(12)));
      push(P, ['13.15-16'], 'আরূঢ় থেকে দ্বাদশে ' + (bb && mm ? 'শুভ-পাপ' : bb ? 'শুভ' : 'পাপ') + 'সম্বন্ধ', 'ব্যয় বেশি, উপার্জনও বিশেষ; ' + (bb && !mm ? 'সৎপথে ব্যয়।' : mm && !bb ? 'কুপথে ব্যয়।' : 'মিশ্র ব্যয়।'));
    }
    if (occA(7).some(k => k === 'ra' || k === 'ke')) push(P, '13.22', 'আরূঢ় থেকে সপ্তমে রাহু/কেতু', 'উদরপীড়া।', { pol: -1 });
    const l7 = occA(7).filter(k => ['ju', 've', 'mo'].includes(k));
    if (l7.length) push(P, '13.24', `আরূঢ় থেকে সপ্তমে ${l7.map(k => GN[k]).join(', ')}`, 'লক্ষ্মীবান।', { pol: 1 });
    if (occA(7).some(k => Rs.ucca(k))) push(P, '13.25', 'আরূঢ় থেকে সপ্তমে উচ্চস্থ গ্রহ', 'শ্রীমান, সৎকীর্তি।', { pol: 1 });
    if (occA(2).some(k => ['me', 'ju', 've'].includes(k) && Rs.ucca(k) && strong(k))) push(P, '13.27', 'আরূঢ়ের দ্বিতীয়ে উচ্চস্থ বলী শুভ', 'শ্রী।', { pol: 1 });
    if (occA(2).includes('me')) push(P, ['13.29', '14.46'], 'আরূঢ়ের দ্বিতীয়ে বুধ', 'সর্বদেশে খ্যাতি / সর্বজ্ঞতা।', { pol: 1 });
    if (occA(2).includes('ve')) push(P, ['13.29', '14.46'], 'আরূঢ়ের দ্বিতীয়ে শুক্র', 'কবি ও বাগ্মী।', { pol: 1 });
    if (occA(2).some(Rs.ben)) push(P, '14.48', 'আরূঢ়ের দ্বিতীয়ে শুভ', 'সর্বদ্রব্যের অধিপতি, বুদ্ধিমান।', { pol: 1 });
    const strongAround = P7.filter(k => strong(k) && [1, 4, 7, 10, 5, 9, 11].includes(Rs.from(k, AL)));
    if (strongAround.length) push(P, ['13.30-31'], `আরূঢ়ের কেন্দ্র-কোণ-একাদশে বলী ${strongAround.map(k => GN[k]).join(', ')}`, 'শ্রীমান ও দেশে খ্যাত।', { pol: 1 });
    if (occA(8).some(Rs.mal) && !occA(8).some(Rs.ben)) push(P, '14.45', 'আরূঢ়ের অষ্টমে পাপ, শুভ নেই', 'চৌর্যপ্রবণতা।', { pol: -1 });
    const A7 = pd[6].pada, rel = (A7 - AL + 12) % 12 + 1;
    push(P, '13.34', `দারপদ (সপ্তমের পদ) ${RN[A7]}, আরূঢ়লগ্ন থেকে ${ORDL[rel]}`, [1, 4, 7, 10, 11, 5, 9].includes(rel) ? 'আরূঢ়লগ্ন ও দারপদ পরস্পর কেন্দ্র/কোণ/একাদশে — রাজতুল্য।' : [6, 8, 12].includes(rel) ? 'দারপদ আরূঢ়লগ্ন থেকে দুঃস্থানে — দাম্পত্যে মতভেদ।' : 'বিশেষ যোগ নেই।', { pol: [1, 4, 7, 10, 11, 5, 9].includes(rel) ? 1 : [6, 8, 12].includes(rel) ? -1 : 0 });

    // ===== upapada (14) =====
    const U = out.upapada, odd = ch.lagna.rashi % 2 === 0;
    const UL = odd ? pd[1].pada : pd[11].pada;
    out.UL = UL;
    push(U, ['14.2-3'], `উপপদ: ${RN[UL]}`, `${odd ? 'বিষম লগ্ন — দ্বিতীয়ের' : 'সম লগ্ন — দ্বাদশের'} পদ (এই সংস্করণের পাঠ; প্রচলিত মতে দ্বাদশের পদ)।`);
    const u2 = (UL + 1) % 12, oU = n => Rs.occ(UL, n).filter(k => k !== 'gu');
    const sunPapa = k => k === 'su' ? !(Rs.sign('su') === 4 || Rs.ucca('su')) : Rs.mal(k);
    const papa2 = oU(2).some(sunPapa) || ['ma', 'sa'].includes(LORD[u2]) || P9.some(k => sunPapa(k) && Rs.sees(k, u2));
    const subha2 = oU(2).some(Rs.ben) || ['me', 'ju', 've', 'mo'].includes(LORD[u2]) || P7.some(k => Rs.ben(k) && Rs.sees(k, u2));
    if (papa2 && !subha2) push(U, ['14.4-7'], 'উপপদের দ্বিতীয় পাপসম্বন্ধে, শুভসম্বন্ধ নেই', 'প্রব্রজ্যা-প্রবণতা বা দাম্পত্যে বিরোধ/হানি।', { sensitive: true });
    else if (papa2 && subha2) push(U, ['14.4-8'], 'উপপদের দ্বিতীয়ে পাপ ও শুভ — দুই সম্বন্ধ', 'শুভসম্বন্ধে অশুভ ফল নিবৃত্ত।');
    else if (subha2) push(U, '14.8', 'উপপদের দ্বিতীয় শুভসম্বন্ধে', 'দাম্পত্যে শুভ।', { pol: 1 });
    if ([UL, u2].some(s => P7.some(k => Rs.sign(k) === s && Rs.ucca(k)))) push(U, '14.10', 'উপপদ বা তার দ্বিতীয়ে উচ্চস্থ গ্রহ', 'রূপবতী, সুলক্ষণা স্ত্রী (শ্লোকে বহু)।', { pol: 1 });
    if ([UL, u2].some(s => P7.some(k => Rs.sign(k) === s && Rs.nica(k)))) push(U, '14.9', 'উপপদ বা তার দ্বিতীয়ে নীচস্থ গ্রহ', 'প্রব্রজ্যা-প্রবণতা বা স্ত্রীহানি।', { sensitive: true });
    if (UL === 2 || u2 === 2) push(U, '14.11', 'উপপদ বা তার দ্বিতীয় মিথুনে', 'বহু বিবাহের যোগ।');
    if (Rs.sign(LORD[UL]) === UL || Rs.sign(LORD[u2]) === u2) push(U, '14.12', 'উপপদ বা তার দ্বিতীয়ে নিজ অধিপতি', 'জীবনের শেষভাগে স্ত্রী-বিচ্ছেদ।', { sensitive: true });
    if (Rs.sign('ve') === UL && Rs.ucca('ve')) push(U, '14.14', 'উপপদে উচ্চস্থ শুক্র', 'উত্তম কুল থেকে স্ত্রী।', { pol: 1 });
    if (P7.some(k => Rs.ben(k) && Rs.ya(k, UL)) && P7.some(k => k !== DK && Rs.ben(k) && Rs.ya(k, Rs.sign(DK)))) push(U, '14.15', 'উপপদ ও দারাকারক শুভসম্বন্ধে', 'সুন্দরী, ভব্যা স্ত্রী।', { pol: 1 });
    if ([UL, u2].some(s => Rs.sign('sa') === s && Rs.sign('ra') === s)) push(U, '14.16', 'উপপদ/তার দ্বিতীয়ে শনি-রাহু', 'অপবাদে বিচ্ছেদ বা স্ত্রীহানি।', { sensitive: true });
    const nine = P9.filter(k => Rs.from(k, UL) === 9);
    if (nine.some(k => ['ju', 'su', 'ra'].includes(k))) push(U, ['14.28-29'], 'উপপদ থেকে নবমে বৃহস্পতি/সূর্য/রাহু', 'বহু সন্তান, প্রতাপী।', { pol: 1 });
    if (nine.includes('mo') && nine.length === 1) push(U, '14.30', 'উপপদ থেকে নবমে চন্দ্র', 'এক সন্তান।');
    if (nine.includes('ma') && nine.includes('sa')) push(U, '14.31', 'উপপদ থেকে নবমে মঙ্গল-শনি', 'সন্তানে বাধা বা দত্তক।', { pol: -1 });
    if (UL === 4 && Rs.ya('mo', UL)) push(U, '14.33', 'উপপদ সিংহে চন্দ্রের সম্বন্ধে', 'অল্প সন্তান।');
    if (UL === 5 && Rs.ya('mo', UL)) push(U, '14.33', 'উপপদ কন্যায় চন্দ্রের সম্বন্ধে', 'কন্যাসন্তান।');
    for (const n of [3, 11]) if (oU(n).includes('sa') && oU(n).includes('ra')) push(U, '14.36', `উপপদ থেকে ${ORDL[n]} শনি-রাহু`, `${n === 3 ? 'ছোট' : 'বড়'} ভাইবোনের অরিষ্ট।`, { sensitive: true });
    if ([3, 11].some(n => oU(n).some(k => ['ma', 'ju', 'me', 'mo'].includes(k)))) push(U, '14.39', 'উপপদ থেকে তৃতীয়/একাদশে মঙ্গল-বৃহস্পতি-বুধ-চন্দ্র', 'বহু ভাইবোন, প্রতাপী।', { pol: 1 });
    if ([3, 11].some(n => oU(n).includes('ke'))) push(U, '14.42', 'উপপদ থেকে তৃতীয়/একাদশে কেতু', 'বহু বোন, ভাইদের থেকে অল্প সুখ।');
    const lord7 = LORD[(ch.lagna.rashi + 6) % 12], from7 = k => (Rs.sign(k) - Rs.sign(lord7) + 12) % 12 + 1;
    if (from7('ra') === 2 || Rs.sees('ra', (Rs.sign(lord7) + 1) % 12)) push(U, '14.43', 'সপ্তমেশ থেকে দ্বিতীয়ে রাহুর সম্বন্ধ', 'দাঁত উঁচু, ভাগ্যবান।');
    if (from7('ke') === 2) push(U, '14.44', 'সপ্তমেশ থেকে দ্বিতীয়ে কেতু', 'বাক্‌-রোধ বা তোতলামি।', { pol: -1 });
    const l2u = LORD[u2];
    if (Rs.sign(l2u) === u2 && P9.some(k => k !== l2u && Rs.mal(k) && Rs.sign(k) === u2)) push(U, '14.49', 'উপপদের দ্বিতীয়েশ দ্বিতীয়ে পাপযুক্ত', 'চৌর্যপ্রবণতা।', { pol: -1 });

    // ===== rājayoga (21) and rājamantrī (22) =====
    const RJ = out.raja, L1 = c.lordOf(1), L5 = c.lordOf(5), L7 = c.lordOf(7), L9 = c.lordOf(9);
    const H = k => c.H(k);
    if (([L1, L5].every(k => [1, 5].includes(H(k))) || [AK, PK].every(k => [1, 5].includes(H(k)))) && (c.rel(L1, L5) || c.rel(AK, PK)))
      push(RJ, ['21.4-8'], 'লগ্নেশ-পঞ্চমেশ বা আত্মকারক-পুত্রকারক লগ্ন/পঞ্চমে, পরস্পর সম্বন্ধে', 'মহারাজ যোগ — সুখী, বাহন ও লোকবলযুক্ত।', { pol: 1 });
    if ([L9, AK].every(k => [1, 5, 7].includes(H(k)))) push(RJ, '21.9', `নবমেশ ${GN[L9]} ও আত্মকারক ${GN[AK]} লগ্ন/পঞ্চম/সপ্তমে`, 'রাজযোগ — বাহন ও ধন।', { pol: 1 });
    const fromAK = n => P9.filter(k => (c.sign(k) - c.sign(AK) + 12) % 12 + 1 === n);
    if ([2, 4, 5].every(n => fromAK(n).some(k => c.benefic(k)))) push(RJ, '21.10', 'আত্মকারক থেকে দ্বিতীয়, চতুর্থ, পঞ্চমে শুভ', 'রাজযোগ।', { pol: 1 });
    if ([3, 6].every(n => fromAK(n).some(k => c.malefic(k)))) push(RJ, '21.11', 'আত্মকারক থেকে তৃতীয় ও ষষ্ঠে পাপ', 'রাজযোগ।', { pol: 1 });
    const fromK = (b, n) => P9.filter(k => (c.sign(k) - c.sign(b) + 12) % 12 + 1 === n);
    if ([L1, L7].some(b => [2, 4, 5].every(n => fromK(b, n).some(k => c.benefic(k))))) push(RJ, '21.12', 'লগ্নেশ বা সপ্তমেশ থেকে দ্বিতীয়, চতুর্থ, পঞ্চমে শুভ', 'রাজযোগ।', { pol: 1 });
    if (H(AK) === 5 && c.conj(AK, 've') && (c.cOrA('mo', 've'))) push(RJ, '21.13', 'আত্মকারক পঞ্চমে শুক্রের সঙ্গে, চন্দ্রের সম্বন্ধে', 'রাজবর্গীয়।', { pol: 1 });
    const own3 = k => { const x = Rs.g[k]; return LORD[x.rashi] === k || LORD[x.vargas[9]] === k || LORD[x.vargas[3]] === k; };
    const r15 = P7.filter(k => own3(k) && (c.aspS(k, c.L) || c.aspS(k, (c.L + 6) % 12)));
    if (r15.length) push(RJ, ['21.15-16'], `নিজ রাশি/নবাংশ/দ্রেষ্কাণে থেকে লগ্ন বা সপ্তমকে দেখছে: ${r15.map(k => GN[k]).join(', ')}`, `রাজযোগদাতা — দৃষ্টির মাত্রা অনুযায়ী (পূর্ণে পূর্ণ, অর্ধে অর্ধ)।`, { pol: 1 });
    const seen = s => P7.filter(k => c.aspS(k, s) || c.sign(k) === s);
    if (seen(c.L).length && seen(up.horaLagna.sign).length && seen(up.ghatiLagna.sign).length)
      push(RJ, '21.14', `লগ্ন, হোরালগ্ন (${RN[up.horaLagna.sign]}) ও ঘটীলগ্ন (${RN[up.ghatiLagna.sign]}) — তিনটিই গ্রহদৃষ্ট`, 'রাজযোগ।', { pol: 1, note: 'হোরা/ঘটীলগ্ন সূর্যোদয় থেকে আড়াই ও এক ঘটিতে এক রাশি, সূর্য থেকে গুনে (৪.২০–২৪)।', noteSrc: ['bphs 4.20-24'] });
    const occAL = Rs.occ(AL, 1).filter(k => k !== 'gu');
    if (occAL.some(k => ['mo', 'ju', 've'].includes(k) || Rs.ucca(k))) push(RJ, ['21.21-22'], `আরূঢ়লগ্নে ${occAL.map(k => GN[k]).join(', ')}`, 'রাজযোগ (দুষ্ট অর্গলা না থাকলে)।', { pol: 1 });
    if (['me', 'ju', 've', 'mo'].includes(LORD[AL]) && occAL.includes('mo') && Rs.from('ju', AL) === 2) push(RJ, '21.23', 'শুভরাশির আরূঢ়ে চন্দ্র, তার দ্বিতীয়ে বৃহস্পতি', 'রাজযোগ।', { pol: 1 });
    const oL = n => c.inH(n, c.L, P9);
    if (oL(1).some(c.benefic) && oL(2).some(c.benefic) && oL(3).some(c.malefic) && oL(4).some(c.benefic)) push(RJ, '21.24', 'লগ্ন, দ্বিতীয়, চতুর্থে শুভ, তৃতীয়ে পাপ', 'রাজা বা রাজতুল্য।', { pol: 1 });
    if (oL(2).some(k => ['mo', 'ju', 've'].includes(k) && c.dig(k).ucca && strong(k))) push(RJ, '21.25', 'দ্বিতীয়ে উচ্চস্থ বলী চন্দ্র/বৃহস্পতি/শুক্র', 'শ্রী।', { pol: 1 });
    const nicaSee = P7.filter(k => c.dig(k).nica && c.aspS(k, c.L));
    if (nicaSee.length) push(RJ, ['21.26-29'], `নীচস্থ ${nicaSee.map(k => GN[k]).join(', ')} লগ্নকে দেখছে`, [3, 6, 8, 11].some(n => nicaSee.some(k => H(k) === n)) ? 'ষষ্ঠ/অষ্টম/তৃতীয়/একাদশ থেকে — রাজযোগদায়ক।' : 'লগ্নদ্রষ্টা নীচগ্রহও শুভদায়ক।', { pol: 1 });
    const uccaSee = P7.filter(k => c.dig(k).ucca && c.aspS(k, c.L));
    if (uccaSee.length) push(RJ, '21.28', `উচ্চস্থ ${uccaSee.map(k => GN[k]).join(', ')} লগ্নকে দেখছে`, 'রাজযোগ।', { pol: 1 });
    if ([6, 8].some(n => { const l = c.lordOf(n); return c.dig(l).nica && c.aspS(l, c.L); })) push(RJ, ['21.29-30'], 'ষষ্ঠেশ/অষ্টমেশ নীচে থেকে লগ্ন দেখে', 'রাজ্যদাতা।', { pol: 1 });
    // 22
    const L10 = c.lordOf(10), L11 = c.lordOf(11);
    if (c.cOrA(L10, AmK)) push(RJ, '22.1', `দশমেশ ${GN[L10]} অমাত্যকারক ${GN[AmK]}-এর সম্বন্ধে`, 'রাজসভায় প্রধানত্ব।', { pol: 1 });
    if ((c.aspS(L11, (c.L + 10) % 12) || H(L11) === 11) && !P7.some(k => c.malefic(k) && c.aspS(k, (c.L + 10) % 12))) push(RJ, ['22.2', '22.8'], 'একাদশেশ একাদশকে দেখে/সেখানে, পাপদৃষ্টি নেই', 'সভায় ও কুলে প্রধানত্ব; রাজগৃহ থেকে লাভ।', { pol: 1 });
    if (c.conj(AmK, AK)) push(RJ, '22.3', 'অমাত্যকারক আত্মকারকের সঙ্গে', 'তীক্ষ্ণবুদ্ধি, নেতৃত্ব।', { pol: 1 });
    if (([1, 4, 7, 10, 5, 9].includes(H(AK)) || c.dig(AK).ucca) && c.cOrA(L9, AK)) push(RJ, '22.4', 'আত্মকারক কেন্দ্র-কোণে বা উচ্চে নবমেশের সম্বন্ধে', 'রাজমন্ত্রী।', { pol: 1 });
    if (H(LORD[c.sign(AK)]) === 1) push(RJ, '22.5', 'আত্মকারকের রাশিপতি লগ্নে', 'বার্ধক্যে মুখ্য পদ।', { pol: 1 });
    if ([5, 7].includes(H(AK)) && P7.some(k => k !== AK && c.benefic(k) && c.conj(k, AK))) push(RJ, '22.6', 'আত্মকারক শুভযুক্ত পঞ্চম/সপ্তমে', 'যে কারকের দশা, সেই কারকের বিষয় থেকে ধন।', { pol: 1 });
    if (pd[8].pada === c.L || H(AK) === 9) push(RJ, '22.7', pd[8].pada === c.L ? 'নবমের আরূঢ়পদ লগ্নে' : 'আত্মকারক নবমে', 'রাজযোগদাতা।', { pol: 1 });
    if (['ve', 'mo'].every(k => (c.sign(k) - c.sign(AK) + 12) % 12 + 1 === 4)) push(RJ, '22.9', 'আত্মকারক থেকে চতুর্থে শুক্র-চন্দ্র', 'জীবনের শুরু ও শেষে বিশেষ সম্মান।', { pol: 1 });
    return out;
  }

  const Jaimini = { evaluate, upagraha, karakas, padas, CK };
  root.Jaimini = Jaimini;
  if (typeof module !== 'undefined') module.exports = Jaimini;
})(typeof window !== 'undefined' ? window : globalThis);
