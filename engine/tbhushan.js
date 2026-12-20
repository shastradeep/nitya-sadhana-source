// Tājikabhūṣaṇa (Gaṇeśa Daivajña) as a second opinion on the annual chart:
//   aspect fractions 1.14, varṣeśa 1.35–37, munthā 2.1–3, 2.5–22, varṣeśa-phala by strength 3.3–24,
//   ariṣṭa 6.1–9 and its cancellation 7.1–3, miśraka 9.3–12.
// "yuta/dṛṣṭa" = same sign, or a Tājika aspect inside the aspecting graha's dīptāṃśa (as in the Nīlakaṇṭhī pages).
(function (root) {
  const Tj = () => root.Tajika || require('./tajika.js');
  const LORD = ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'];
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], BEN = ['mo', 'me', 'ju', 've'], MAL = ['su', 'ma', 'sa'];
  const GN = { su: 'রবি', mo: 'চন্দ্র', ma: 'মঙ্গল', me: 'বুধ', ju: 'বৃহস্পতি', ve: 'শুক্র', sa: 'শনি' };
  const DEB = { su: 6, mo: 7, ma: 3, me: 11, ju: 9, ve: 5, sa: 0 };
  const ORD = ['', '১ম', '২য়', '৩য়', '৪র্থ', '৫ম', '৬ষ্ঠ', '৭ম', '৮ম', '৯ম', '১০ম', '১১শ', '১২শ'];
  // 1.14: from a graha's own sign — 3/11 a quarter, 4/10 half, 5/9 three quarters, 1/7 full
  const DRF = { 1: 1, 7: 1, 5: 0.75, 9: 0.75, 4: 0.5, 10: 0.5, 3: 0.25, 11: 0.25 };
  const drishti = (from, to) => DRF[(to - from + 12) % 12 + 1] || 0;
  const DRN = { 1: 'পূর্ণ', 0.75: 'ত্রিপাদ', 0.5: 'অর্ধ', 0.25: 'এক পাদ', 0: 'নেই' };
  // 3.4–3.24: [phala, the part that names illness]
  const VP = {
    su: [['রাজা থেকে বংশমর্যাদা অনুযায়ী ধন, নানা শারীরিক সুখ, প্রাধান্য, সুকীর্তি, অন্য স্থান থেকেও ধন, শত্রুনাশ।', ''],
      ['রাজা, পুত্র ও মিত্র থেকে অল্প সুখ; বাক্‌বিবাদ, বিরোধ, বাধা, ভয়, নীতির বৈপরীত্য।', ''],
      ['দূরদেশে গমন, শত্রুবৃদ্ধি, দুর্বুদ্ধি, বারবার অর্থব্যয়, নীচ লোকের সঙ্গে বিবাদ, অপবাদ।', 'শরীরে রোগ।']],
    mo: [['রাজার কাছ থেকে বিপুল লাভ, নানা সুখ, স্ত্রী-সুখ, মুক্তা-রুপো-শ্বেতবস্ত্রাদি প্রাপ্তি।', ''],
      ['স্ত্রীর দিক থেকে অল্প সুখ, স্বজনে বৈকল্য ও অর্থহানি, রাজকোপের দুশ্চিন্তা।', 'দুশ্চিন্তায় শরীর কৃশ।'],
      ['কুটুম্বে কলহ, স্থানচ্যুতি বা বিদেশযাত্রা, রাজার কাছ থেকে মহাভয়।', 'বায়ুজনিত পীড়া ও কফজ ব্যাধি।']],
    ma: [['রণে শত্রুজয়; রাজা বা সেনাপতির কাছ থেকে প্রচুর ধন।', ''],
      ['বিবাদ, বিরোধ ও বৈরিতা, ধনব্যয়, চোর-শত্রু-রাজভয়।', 'শরীরে রোগ।'],
      ['শত্রু ও মিত্র দুই দিক থেকেই কষ্ট; দুষ্ট লোক, রাজা ও আগুন থেকে অনর্থ।', 'পা, মুখ ও চোখে রোগ।']],
    me: [['ধনলাভ, স্ত্রী-সুখ, সাহসী উদ্যম; জ্যোতিষ, শিল্প ও চিকিৎসাবিদ্যায় দক্ষতা।', ''],
      ['নিজের বাক্যদোষে অশুভ, স্ত্রীর ক্রোধ, শত্রুর কারণে বিষাদ; তবে রাজার কৃপা বেশি।', ''],
      ['মিথ্যা সাক্ষ্য, রাজভয়, শত্রু ও চোর থেকে বড় ক্ষতি।', 'চোখ, হৃদয় ও কণ্ঠে প্রবল রোগ।']],
    ju: [['জ্ঞান ও কীর্তি বৃদ্ধি, নিধিপ্রাপ্তি, মিত্রদের সমাদর, দেবপূজা, ধনসঞ্চয়, ধর্মে প্রীতি, রাজকুল থেকে ধন, যশ।', ''],
      ['লোকের সঙ্গে মনোমালিন্য ও বাক্‌বিবাদ, বুদ্ধির মন্দতা, শত্রুবৃদ্ধি, রাজভয়ের আশঙ্কা।', 'আতঙ্কে শরীর কৃশ।'],
      ['দুষ্ট লোক থেকে ভয়।', 'ঊরু, চোখ, গোড়ালি, পা ও উদরে বায়ুজনিত তীব্র পীড়া।']],
    ve: [['রমণী-সুখ, হাস্য-উৎসব, উত্তম বস্ত্রলাভ, আরোগ্য, ভাগ্যবৃদ্ধি, জয়, বন্ধুবৃদ্ধি।', ''],
      ['স্বজন থেকে ভয়; পুত্র, কন্যা, স্ত্রী ও ধনের চিন্তায় উদ্বেগ।', 'কফবৃদ্ধিতে শরীর কৃশ ও ফ্যাকাশে।'],
      ['দুষ্ট লোকের সঙ্গে বহু কলহ, রাজকোপে ভয়, ধনহীনতায় বুদ্ধিভ্রম।', '']],
    sa: [['পাহাড়, বন, বাণিজ্য, কৃষি ও ম্লেচ্ছ প্রভুর দ্বারা মনোবাঞ্ছা পূরণ; বাগান-রোপণে রুচি।', ''],
      ['যবন বা ম্লেচ্ছদের থেকে কষ্ট বা ভয়।', 'বুক, পিঠ, কণ্ঠ ও চোখে পীড়া; শরীর কৃশ।'],
      ['নিজের অভীষ্ট কাজে বিফলতা, স্বজন ও পুত্রদের বহু কষ্ট।', 'বায়ুপ্রকোপে শরীরের বল ও কান্তি নষ্ট।']]
  };
  const VPN = { su: 4, mo: 7, ma: 10, me: 13, ju: 16, ve: 19, sa: 22 }, GI = { purna: 0, madhya: 1, hina: 2 }, GRN = ['পূর্ণবলী', 'মধ্যবলী', 'হীনবলী'];
  // 2.11–2.22: munthā in the houses of the annual chart
  const MH = ['',
    [1, 'সভায় সম্মান, রাজার প্রীতি ও অর্থলাভ, কলা-চাতুর্য, জনসমাজে প্রতিষ্ঠা; স্বজনের সন্তাপ দূর করে।', ''],
    [1, 'বল-উৎসাহ, স্ত্রী-আদি সুখ, পুণ্য ও যশ, শত্রুদমন, প্রচুর ধনসঞ্চয়।', ''],
    [1, 'যশ ও জয়, পুণ্যকর্মে উন্নতি, নীতি ও সৌভাগ্য, জনসমাজে প্রশংসা।', ''],
    [-1, 'ধন উপার্জনে দুঃখ, কুটুম্বে অপ্রীতি, রাজনীতি থেকে ভয়, সুখের অভাব, প্রতিষ্ঠাহানি।', ''],
    [1, 'সৎকর্ম, ধৈর্য-পরাক্রমে শত্রু পরাজয়, মানসিক ব্যথা দূর, লক্ষ্মীলাভ, রাজসভায় সমাদর।', ''],
    [-1, 'স্বজন-বন্ধুদের সঙ্গে বৈরিতা, শত্রুভয়, সেবা করেও প্রভু বা রাজা থেকে মহাভয়।', 'দেহে রোগবৃদ্ধি।'],
    [-1, 'কুটুম্ব থেকে বিচ্ছিন্নতা, স্ত্রীর সঙ্গে বিয়োগ, ধন-যশ-নীতির নাশ, সমাজে পরাভব।', 'শোক ও রোগ।'],
    [-1, 'ব্যসন, কলহ-বিবাদ, নিজের ধন আটকে যাওয়া বা নাশ, চিত্ত অস্থির — বছরটি অত্যন্ত অশুভ।', 'রোগবৃদ্ধি।'],
    [1, 'রাজার অনুগ্রহে উৎসব ও গৌরব, স্থির ও বিপুল যশ, নিজের ও স্বজনের হিত, পুণ্যবৃদ্ধি।', ''],
    [1, 'মনোবাঞ্ছা পূরণ ও গৌরব, ঐশ্বর্য ও নির্মল লক্ষ্মী, সৌভাগ্য ও শুভবুদ্ধি।', ''],
    [1, 'সুবুদ্ধি বৃদ্ধি, পুত্র ও ভ্রাতা থেকে সুখ, রাজার কাছ থেকে সুখ, আত্মীয়দের প্রীতি।', ''],
    [-1, 'ধন উপার্জনের পথ রুদ্ধ, নীতি ও বুদ্ধি নষ্ট, পুত্র ও স্বজন থেকে কষ্ট, জপ-পূজায় অনীহা।', '']];
  // 2.5–2.10: a graha in the munthā's sign
  const MY = { su: [5, 1, 'রাজার দ্বারা ঐশ্বর্য ও সুখ, পুণ্য, ধন ও সম্মানের উন্নতি, শত্রুনাশ।', ''],
    mo: [6, 1, 'দুষ্টসঙ্গ ত্যাগ, সজ্জনসমাগম, স্থির বুদ্ধি, ঐশ্বর্য, সন্তোষ, রাজসম্মান।', ''],
    ma: [7, -1, 'সুবুদ্ধির নাশ, ধনক্ষয়, গৃহ ও ভোজনে কষ্ট, আপনজনের প্রতি বিরূপতা।', 'রক্তবিকারজনিত রোগ।'],
    me: [8, 1, 'সজ্জনসঙ্গ, সৎকথায় আনন্দ, উদার বুদ্ধি, উৎসাহ, স্বজন-মিলন, সৎপথে ধন।', ''],
    ju: [9, 1, 'স্ত্রী-সুখ, পুত্রসুখ, নীতি-মান-সুখ, সজ্জনসঙ্গ, সদ্‌বুদ্ধি, সর্বপ্রকার অভ্যুদয়।', ''],
    ve: [9, 1, 'বৃহস্পতিযুক্ত মুন্থার সমান ফল (২.৯-এর শেষে বলা): স্ত্রী-সুখ, পুত্রসুখ, মান, সজ্জনসঙ্গ, অভ্যুদয়।', ''],
    sa: [10, -1, 'উদ্ধত ধনী লোকের হাতে পরাভব, নির্ধনতা, স্থানচ্যুতি, নীচ লোকের কাছে নতি, বহু ধননাশ।', ''] };

  function evaluate(r, N, asta, rel) {
    const T = r.T, T_ = Tj(), L = T.lagna.rashi, NL = N.lagna.rashi, B = r.bala;
    const g = k => T.grahas.find(x => x.key === k), sg = k => g(k).rashi, H = k => (sg(k) - L + 12) % 12 + 1;
    const lord = h => LORD[(L + h - 1) % 12], L1 = lord(1), L8 = lord(8), mo = sg('mo');
    const mun = r.munthA, mL = mun.lord, mDeg = mun.lon % 30;
    const orbD = (b, d) => Math.abs(g(b).deg - d) <= T_.DIPTA[b];
    const touchP = (s, d, f) => P7.filter(b => f(b) && (sg(b) === s || (T_.aspect(sg(b), s) && orbD(b, d))));
    const touchK = (k, f) => touchP(sg(k), g(k).deg, b => b !== k && f(b));
    const strong = k => B[k].cls !== 'hina', retro = k => g(k).speed < 0;
    const fromMo = k => (sg(k) - mo + 12) % 12 + 1, names = a => a.map(k => GN[k]).join(', ');
    const out = { varshesha: null, why: '', drishti: {}, items: [], arishta: [], bhanga: [], notes: [] };
    const A = (list, pol, name, phala, src, why, dis, sens) => {
      list.push({ pol, name, phala, src: [].concat(src), why: why || '', sensitive: !!sens });
      if (dis) list.push({ pol, name: name + ' — রোগের অংশ', phala: dis, src: [].concat(src), why: '', sensitive: true });
    };

    // ---- varṣeśa (1.35–37)
    const cands = Object.keys(r.roles);
    for (const k of cands) out.drishti[k] = drishti(sg(k), L);
    const seeing = cands.filter(k => out.drishti[k] > 0);
    const cmp = (x, y) => (B[y].total - B[x].total) || (out.drishti[y] - out.drishti[x]) || (r.roles[y].length - r.roles[x].length);
    if (seeing.length) {
      const s = seeing.slice().sort(cmp);
      if (s.length > 1 && cmp(s[0], s[1]) === 0) { out.varshesha = mL; out.why = 'লগ্নদ্রষ্টাদের বল, দৃষ্টির মাত্রা ও অধিকার-সংখ্যা সব সমান — মুন্থেশ (১.৩৬)'; }
      else {
        out.varshesha = s[0];
        const tie = s.length > 1 && Math.abs(B[s[0]].total - B[s[1]].total) < 1e-9;
        out.why = `লগ্নকে দেখা অধিকারীদের (${names(s)}) মধ্যে ${tie ? 'বল সমান, দৃষ্টি বা অধিকার বেশি' : 'সবচেয়ে বলী'} (১.৩৫${tie ? '–৩৬' : ''})`;
      }
    } else {
      const nat = cands.filter(k => { const x = N.grahas.find(y => y.key === k); return drishti(x.rashi, L) > 0; });
      if (nat.length) { const s = nat.slice().sort(cmp); out.varshesha = s[0]; out.why = `কোনো অধিকারী বর্ষলগ্ন দেখে না; জন্মকুণ্ডলীতে এই রাশিকে দেখত ${names(nat)}${nat.length > 1 ? ' — একাধিক, তাই বর্ষে সবচেয়ে বলী (একাধিক হলে কী, শ্লোকে বলা নেই)' : ''} (১.৩৭)`; }
      else { out.varshesha = mL; out.why = 'কোনো অধিকারী বর্ষলগ্ন দেখে না, জন্মেও কেউ এই রাশি দেখত না — মুন্থেশ (১.৩৭)'; }
    }
    out.agrees = out.varshesha === r.varshesha;

    // ---- varṣeśa-phala by strength (3.4–24), for the Bhūṣaṇa varṣeśa and, if different, the Nīlakaṇṭhī one
    const vpItem = (k, tag) => {
      const gi = GI[B[k].cls], [ph, dis] = VP[k][gi];
      A(out.items, gi === 0 ? 1 : gi === 2 ? -1 : 0, `${tag}${GN[k]} ${GRN[gi]} বর্ষেশ`, ph, `tb 3.${VPN[k] + gi}`, `পঞ্চবর্গী বল ${(Math.round(B[k].total * 100) / 100).toFixed(2)}`, dis);
    };
    const vp = out.varshesha;
    vpItem(vp, '');
    if (!out.agrees) vpItem(r.varshesha, 'নীলকণ্ঠী-মতের বর্ষেশ ধরলে: ');
    // 3.3
    { const bad = [], h = H(vp); if ([6, 8, 12].includes(h)) bad.push(`${ORD[h]} ভাবে`); if (asta(vp)) bad.push('অস্ত');
      const m = touchK(vp, b => MAL.includes(b)); if (m.length) bad.push(`পাপগ্রহ ${names(m)} যুক্ত/দৃষ্ট`);
      if (bad.length) A(out.items, -1, `বর্ষেশ ${GN[vp]} শুভ নয়`, 'বর্ষেশ ৬/৮/১২-এ, অস্ত বা পাপযুক্ত/দৃষ্ট হলে বছরের ফল শুভ হয় না।', 'tb 3.3', bad.join('; '));
      else { const lr = rel(vp, LORD[sg(vp)]).r; if (B[vp].cls === 'purna' && (lr === 'own' || lr === 'mitra' || BEN.includes(LORD[sg(vp)])))
        A(out.items, 1, `বর্ষেশ ${GN[vp]} উজ্জ্বল, ${lr === 'own' ? 'স্বগৃহে' : 'মিত্র/শুভ রাশিতে'}`, 'নিজের দশায় মহৎ সম্পদ দেয়।', 'tb 3.3', 'পূর্ণবলী, অস্ত নয়; রাশি ধরা হয়েছে, পুরো বর্গ নয়'); } }
    // 9.11–9.12
    { const h = H(vp); if (B[vp].cls === 'hina' && [6, 8, 12].includes(h)) A(out.items, -1, `হীনবল বর্ষেশ ${ORD[h]} ভাবে`, 'সারা বছর কষ্ট; পাপগ্রহ বর্ষেশ হলে লক্ষ্মীনাশ।', MAL.includes(vp) && h !== 6 ? ['tb 9.11', 'tb 9.12'] : 'tb 9.11');
      else if (MAL.includes(vp) && [3, 6, 11].includes(h)) A(out.items, 1, `পাপগ্রহ বর্ষেশ ${GN[vp]} ${ORD[h]} ভাবে`, 'সে বছর শুভ ফলই দেয়।', 'tb 9.12');
      else if ((BEN.includes(vp) || strong(vp)) && [1, 4, 5, 7, 9, 10, 11].includes(h)) A(out.items, 1, `বর্ষেশ ${GN[vp]} কেন্দ্র/কোণ/লাভে (${ORD[h]})`, 'সারা বছর আনন্দ ও সুখ।', 'tb 9.11', BEN.includes(vp) ? 'শুভগ্রহ' : 'বলী'); }

    // ---- munthā
    { const [pol, ph, dis] = MH[mun.house]; A(out.items, pol, `মুন্থা বর্ষলগ্ন থেকে ${ORD[mun.house]} ভাবে`, ph, `tb 2.${10 + mun.house}`, '', dis, false); }
    for (const k of P7) if (sg(k) === mun.rashi) { const [v, pol, ph, dis] = MY[k]; A(out.items, pol, `মুন্থা ${GN[k]}-যুক্ত`, ph, `tb 2.${v}`, 'একই রাশিতে', dis); }
    { const h = H(mL), bad = [];
      if ([8, 2, 6, 12].includes(h)) bad.push(`${ORD[h]} ভাবে`);
      const r8 = touchK(mL, b => b === L8); if (r8.length && mL !== L8) bad.push(`অষ্টমেশ ${GN[L8]} যুক্ত/দৃষ্ট`);
      const m = touchK(mL, b => MAL.includes(b)); if (m.length) bad.push(`পাপগ্রহ ${names(m)} যুক্ত/দৃষ্ট`);
      if (asta(mL)) bad.push('অস্ত'); if (retro(mL)) bad.push('বক্রী');
      if (bad.length) A(out.items, -1, `মুন্থেশ ${GN[mL]} শুভ নয়`, 'মুন্থেশ ৮/২/৬/১২-এ, অষ্টমেশ বা পাপগ্রহ দ্বারা যুক্ত/দৃষ্ট, অস্ত বা বক্রী হলে শুভ নয়।', 'tb 2.1', bad.join('; '));
      if ([9, 11, 3, 1, 4, 7, 10].includes(h)) A(out.items, 1, `মুন্থেশ ${GN[mL]} ${ORD[h]} ভাবে`, 'বিপুল প্রতাপ, রাজার সঙ্গে মিত্রতা, উত্তম বুদ্ধি ও সম্মান বৃদ্ধি।', 'tb 2.2', bad.length ? 'তবে ২.১-এর দোষও আছে — ফল মিশ্র' : '');
      const helpers = P7.filter(b => (b === mL || (BEN.includes(b) && b !== mL && rel(mL, b).r === 'mitra')) && strong(b) && (sg(b) === mun.rashi || (T_.aspect(sg(b), mun.rashi) && orbD(b, mDeg))));
      if (helpers.length) A(out.items, 1, `মুন্থা বলী ${names(helpers)} দ্বারা যুক্ত/দৃষ্ট`, 'সমস্ত মনোরথ পূর্ণ; রাজার কাছ থেকে গৌরব ও সম্মান।', 'tb 2.3', 'মুন্থেশ বা তার মিত্র শুভগ্রহ, হীনবল নয়');
      out.notes.push(`মুন্থেশ ${GN[mL]} ${GRN[GI[B[mL].cls]]} — মুন্থার ফল এই অনুপাতে বাড়ে-কমে (২.২৪)।`); }

    // ---- ariṣṭa (6.1–9) — all sensitive
    const R = (pol, name, phala, src, why) => A(out.arishta, pol, name, phala, src, why, '', true);
    const dull = k => asta(k) || B[k].cls === 'hina';
    if (dull('ve') && dull('ju') && sg('mo') === DEB.mo) R(-1, 'শুক্র ও বৃহস্পতি কান্তিহীন, চন্দ্র নীচে', 'নানা রোগভয় ও বিয়োগ।', 'tb 6.1', '"কান্তিহীন" = অস্ত বা হীনবল ধরা');
    if (H(L8) === 1 && H(L1) === 8 && L1 !== L8) { const m = [...touchK(L1, b => MAL.includes(b)), ...touchK(L8, b => MAL.includes(b))]; if (m.length) R(-1, 'লগ্নেশ ৮-এ ও অষ্টমেশ লগ্নে, পাপযুক্ত/দৃষ্ট', 'অস্ত্রাঘাতে প্রাণসংশয়।', 'tb 6.1', names([...new Set(m)])); }
    { const nl = LORD[NL]; if (asta(nl) && asta(mL)) R(-1, `জন্মলগ্নেশ ${GN[nl]} ও মুন্থেশ ${GN[mL]} দুজনেই অস্ত`, 'অরিষ্টদাতা।', 'tb 6.2', 'মূলে "সূর্যকিরণে লুপ্ত, সূর্যযুক্ত/দৃষ্ট" — অস্তকেই শর্ত ধরা'); }
    if (L === (NL + 7) % 12) { const t = sg(mL) === L || (T_.aspect(sg(mL), L) && orbD(mL, T.lagna.deg)); if (t) R(-1, 'বর্ষলগ্ন জন্মলগ্ন থেকে অষ্টম, মুন্থেশ-যুক্ত/দৃষ্ট', 'প্রবল অরিষ্টের কারণ।', 'tb 6.2'); }
    { const h = H('mo'); if ([8, 1, 7, 6, 12].includes(h) && !touchK('mo', b => b === 'ju').length) {
      const ma = touchK('mo', b => b === 'ma').length, sa = touchK('mo', b => b === 'sa').length;
      R(-1, `চন্দ্র ${ORD[h]} ভাবে, বৃহস্পতির যোগ-দৃষ্টি নেই`, 'অরিষ্টকারক' + (ma ? '; মঙ্গল-যুক্ত/দৃষ্ট — আগুন বা অস্ত্র থেকে কষ্ট' : '') + (sa ? '; শনি-যুক্ত/দৃষ্ট — প্রবল বাতপীড়া' : '') + '।', 'tb 6.3'); } }
    if (H(L1) === 8) { if (touchK(L1, b => b === 'ma').length) R(-1, `লগ্নেশ ${GN[L1]} অষ্টমে মঙ্গল-যুক্ত/দৃষ্ট`, 'মৃত্যুযোগ।', 'tb 6.4'); }
    for (const k of ['ju', 'me']) if (H(k) === 8 && asta(k)) R(-1, `${GN[k]} অস্ত হয়ে অষ্টমে`, 'অস্ত্রজনিত পীড়া।', 'tb 6.4');
    { const malIn = s => MAL.some(b => sg(b) === s); for (const [h, w] of [[1, 'গৃহ'], [7, 'স্ত্রী']]) { const s = (L + h - 1) % 12; if (malIn((s + 11) % 12) && malIn((s + 1) % 12)) R(-1, `${ORD[h]} ভাব পাপকর্তরীতে`, `${w}-বিষয়ে বিঘ্ন।`, 'tb 6.5', 'দুই পাশের রাশিতে রবি/মঙ্গল/শনি'); }
      const bad = MAL.filter(b => [12, 6, 2, 8].includes(H(b))); if (bad.length >= 2) R(-1, `পাপগ্রহ ${names(bad)} ১২/৬/২/৮-এ`, 'অরিষ্ট।', 'tb 6.5', 'মূলে বহুবচন — অন্তত দুটি পাপগ্রহ ধরা'); }
    { const mal = MAL.filter(b => sg(b) === mun.rashi); if (mal.length && [6, 8, 12].includes(mun.house)) R(-1, `মুন্থা পাপযুক্ত (${names(mal)}) ${ORD[mun.house]} ভাবে`, 'অস্ত্র ও আগুন থেকে ভয়' + (mal.includes('sa') || (T_.aspect(sg('sa'), mun.rashi) && orbD('sa', mDeg)) ? '; শনি-যুক্ত/দৃষ্ট — বায়ুরোগ' : '') + '।', 'tb 6.6'); }
    { const nat8 = mun.rashi === (NL + 7) % 12, pos = [7, 8, 4, 12, 6].includes(mun.house);
      if (pos || nat8) { const tp = touchP(mun.rashi, mDeg, b => MAL.includes(b)), tb = touchP(mun.rashi, mDeg, b => BEN.includes(b));
        if (tp.length) R(-1, `মুন্থা ${pos ? ORD[mun.house] + ' ভাবে' : 'জন্মলগ্ন থেকে অষ্টমে'}, পাপযুক্ত/দৃষ্ট (${names(tp)})`, tb.length ? 'অরিষ্ট, তবে শুভগ্রহের যোগ-দৃষ্টিতে অল্প।' : 'প্রবল অরিষ্ট।', 'tb 6.7', tb.length ? `শুভ: ${names(tb)}` : ''); } }
    if ((H('mo') === 7 && [8, 12, 6].includes(H(L1))) || (H(L1) === 8 && H(mL) === 8)) R(-1, H('mo') === 7 && [8, 12, 6].includes(H(L1)) ? `চন্দ্র ৭-এ, লগ্নেশ ${ORD[H(L1)]} ভাবে` : 'লগ্নেশ ও মুন্থেশ দুজনেই অষ্টমে', 'যুদ্ধে (সংঘর্ষে) বিপদ।', 'tb 6.8');
    { const hit = []; for (const [k, nm] of [[L1, 'লগ্নেশ'], [mL, 'মুন্থেশ'], [L8, 'অষ্টমেশ']]) { const a = [6, 8, 12].includes(H(k)), b = [6, 8, 12].includes(fromMo(k)); if (a || b) hit.push(`${nm} ${GN[k]} ${a ? 'লগ্ন' : 'চন্দ্র'} থেকে ${ORD[a ? H(k) : fromMo(k)]}`); }
      if (hit.length) R(-1, 'লগ্নেশ/মুন্থেশ/অষ্টমেশ ৬/৮/১২-এ', 'মহা-অরিষ্ট (প্রাচীন গণকদের মত)।', 'tb 6.9', [...new Set(hit)].join('; ')); }
    // bhaṅga (7.1–3)
    const KK = [1, 4, 7, 10], KT = [1, 4, 5, 7, 9, 10];
    { const bk = BEN.filter(b => KT.includes(H(b))); if (KT.includes(H(L1)) && bk.length) A(out.bhanga, 1, `লগ্নেশ ${GN[L1]} ও শুভগ্রহ (${names(bk)}) কেন্দ্র/ত্রিকোণে`, 'নিধন ও অরিষ্ট নাশ করে।', 'tb 7.1'); }
    if (KK.includes(H('ju')) && strong('ju')) A(out.bhanga, 1, `বলী বৃহস্পতি কেন্দ্রে (${ORD[H('ju')]})`, 'অমঙ্গলকেও মঙ্গল করে।', H('ju') === 1 ? ['tb 7.1', 'tb 7.3'] : 'tb 7.1');
    { const ok = MAL.every(b => [3, 6, 11].includes(H(b)) || [3, 6, 11].includes(fromMo(b))); if (ok) A(out.bhanga, 1, 'সব পাপগ্রহ লগ্ন বা চন্দ্র থেকে ৩/৬/১১-এ', 'বহু অরিষ্ট দূর করে।', 'tb 7.2', 'রবি, মঙ্গল, শনি — তিনটিই'); }
    { const sb = touchK(L1, b => BEN.includes(b)); if (sb.length) A(out.bhanga, 1, `লগ্নেশ ${GN[L1]} শুভগ্রহ (${names(sb)}) যুক্ত/দৃষ্ট`, 'পূর্বোক্ত অরিষ্ট বিলীন হয়।', strong(L1) ? ['tb 7.2', 'tb 7.3'] : 'tb 7.3'); }
    { const kv = ['ju', 've'].filter(b => KK.includes(H(b))); if (kv.length) A(out.bhanga, 1, `${names(kv)} কেন্দ্রে`, 'সকল অরিষ্ট দলন করে।', 'tb 7.2'); }

    // ---- miśraka (9.3–10)
    if ([1, 3].includes(H('ju')) && H(LORD[NL]) === 4) A(out.items, 1, `বৃহস্পতি ${ORD[H('ju')]} ভাবে, জন্মলগ্নেশ চতুর্থে`, 'শত্রুনাশে সামর্থ্য, প্রচুর ধনসঞ্চয়।', 'tb 9.3');
    if (H(L1) === 1 && H('ju') === 1 && !touchK(L1, b => MAL.includes(b)).length && !touchK('ju', b => MAL.includes(b)).length) A(out.items, 1, 'লগ্নেশ ও বৃহস্পতি লগ্নে, পাপযোগ-দৃষ্টি নেই', 'রাজার কাছ থেকে বহু প্রকারে ধন।', 'tb 9.4');
    if (H(lord(2)) === 2 && sg('ju') === sg(lord(2))) A(out.items, 1, `ধনেশ ${GN[lord(2)]} দ্বিতীয়ে বৃহস্পতি-যুক্ত`, 'প্রচুর ধনবৃদ্ধি।', 'tb 9.5');
    if (H(lord(5)) === 5) A(out.items, 1, `পঞ্চমেশ ${GN[lord(5)]} পঞ্চমে`, 'পুত্র ও ভ্রাতা থেকে সুখ।', 'tb 9.5');
    if (asta('ju') && asta('ve') && sg('mo') === DEB.mo) A(out.arishta, -1, 'বৃহস্পতি ও শুক্র অস্ত, চন্দ্র নীচে', 'সে বছর বারবার বিপদ' + (H('mo') === 1 ? '; নীচ চন্দ্র লগ্নে — মরণতুল্য কষ্ট' : '') + '।', 'tb 9.6', '', '', true);
    if (H(L1) === 8 && touchK(L1, b => b === 'ma').length) A(out.arishta, -1, 'লগ্নেশ অষ্টমে মঙ্গল-যুক্ত/দৃষ্ট', 'কফ-পিত্ত-বায়ুর বহু রোগে কষ্ট, ধনক্ষয়।', 'tb 9.7', '', '', true);
    { const k = lord(7); if (H(k) === 7 && strong(k) && !touchK(k, b => MAL.includes(b)).length) A(out.items, 1, `সপ্তমেশ ${GN[k]} বলী হয়ে সপ্তমে, পাপযোগ-দৃষ্টি নেই`, 'প্রতিদিন স্ত্রী-সুখ ও বৈভব বৃদ্ধি।', 'tb 9.8'); }
    { const sl = L, tp = touchP(sl, T.lagna.deg, b => MAL.includes(b)), tb = touchP(sl, T.lagna.deg, b => BEN.includes(b));
      if (tp.length && !tb.length) A(out.items, -1, `লগ্ন পাপযুক্ত/দৃষ্ট (${names(tp)}), শুভের যোগ-দৃষ্টি নেই`, 'নিন্দিত আহার, দুষ্ট লোকের অপবাদে দুঃখ।', 'tb 9.9', 'লগ্নের অংশকে ভাবমধ্য ধরা'); }
    { const k = lord(9); if (asta(k) && touchK(k, b => MAL.includes(b)).length) A(out.items, -1, `ধর্মেশ ${GN[k]} অস্ত ও পাপযুক্ত`, 'ধর্মচ্যুতি।', 'tb 9.10'); }
    if (B[lord(7)].cls === 'hina') A(out.items, -1, `সপ্তমেশ ${GN[lord(7)]} নষ্টবল`, 'স্ত্রী-বিষয়ে আসক্তিদোষ।', 'tb 9.10', 'হীনবলী ধরা', '', true);
    // 2.23: munthā good from one lagna, bad from the other — the good/bad of each house as 2.11–2.22 give it
    { const hN = (mun.rashi - NL + 12) % 12 + 1, a = MH[mun.house][0], b = MH[hN][0];
      if (a !== b) A(out.items, 0, `মুন্থা বর্ষলগ্ন থেকে ${ORD[mun.house]} (${a > 0 ? 'শুভ' : 'অশুভ'}), জন্মলগ্ন থেকে ${ORD[hN]} (${b > 0 ? 'শুভ' : 'অশুভ'})`, `শুভাশুভ মিশ্র ফল; মুন্থেশ ${GN[mL]} ${GRN[GI[B[mL].cls]]} — সেই অনুপাতে কম-বেশি।`, ['tb 2.23', 'tb 2.24'], 'কোন ভাব শুভ/অশুভ — ২.১১–২২-এর ফল থেকে ধরা'); }
    // 2.4: where the munthā stands against the nodes (shown, not judged — see the note on the page)
    { const ra = g('ra') ? g('ra').lon : null; if (ra != null) { const NK = x => Math.floor(((x % 360) + 360) % 360 / (360 / 27)); out.node = { ra: NK(ra), ke: NK(ra + 180), mu: NK(mun.lon) }; } }
    // 9.2: each bhāva — seen by benefics or its own lord = strong, by malefics = spoilt, by both = mixed
    out.bhavaBala = Array.from({ length: 12 }, (_, i) => { const s = (L + i) % 12, lk = LORD[s], see = b => sg(b) === s || (T_.aspect(sg(b), s) && orbD(b, T.lagna.deg));
      const ben = BEN.filter(see), mal = MAL.filter(see), own = see(lk), good = ben.length || own;
      return { h: i + 1, ben, mal, own, lk, cls: good && mal.length ? 'mishra' : good ? 'bali' : mal.length ? 'dushta' : '' }; });
    // ---- the rest: bhāvaphala (ch.4), rāja-yoga and sahams (ch.8), graha in the houses (ch.5), daśā-phala (ch.11–12)
    const cx = { T, N, B, asta, rel, r, vp, mun, T_, g, sg, H, lord, L, NL, touchK, touchP, orbD, strong, retro, names };
    out.bhava = bhava(cx); out.raja = raja(cx); out.saham = saham(cx);
    out.gb = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa', 'ra'].map(k => ({ key: k, h: H(k), src: GB(k, H(k)) }));
    out.dasha = dasha(cx);
    return out;
  }

  // ch.5: graha k in house h → verse (Saturn's 7th and 8th share one verse, 5.81)
  const GB0 = { su: 2, mo: 15, ma: 27, me: 39, ju: 51, ve: 63, ra: 87 };
  const GB = (k, h) => k === 'sa' ? `tb 5.${[75, 76, 77, 78, 79, 80, 81, 81, 83, 84, 85, 86][h - 1]}` : `tb 5.${GB0[k] + h - 1}`;
  // ch.12: antardaśā of b in the daśā of a
  const AD = { su: { mo: 2, ma: 3, me: 4, ju: 5, ve: 6, sa: 7 }, mo: { su: 8, ma: 9, me: 10, ju: 11, ve: 12, sa: 13 }, ma: { me: 14, ju: 15, ve: 16, sa: 17, su: 18, mo: 19 },
    me: { ju: 20, ve: 21, sa: 22, su: 23, mo: 24, ma: 25 }, ju: { ve: 26, sa: 27, su: 28, mo: 29, ma: 30, me: 31 }, ve: { sa: 32, su: 33, mo: 34, ma: 35, me: 36, ju: 37 },
    sa: { su: 38, mo: 39, ma: 40, me: 41, ju: 42, ve: 43 } };
  // ch.11: daśā-phala by four grades; the fifth verse of each graha softens it by house
  const DB = { su: 1, mo: 6, ma: 11, me: 16, ju: 21, ve: 26, sa: 31 }, DG = { purna: 0, madhya: 1, alpa: 2, nashta: 3 };
  const SOFT = { su: [h => [3, 6, 11].includes(h), 'তৃতীয়/ষষ্ঠ/একাদশে: নষ্টবল হলে অল্পবলের, হীনবল হলে মধ্যবলের ফল; বলী হলে বিপুল অর্থ।'],
    mo: [h => [2, 3, 11].includes(h), 'দ্বিতীয়/তৃতীয়/একাদশে: নষ্টবল হলেও পুরো দুষ্ট নয়; মধ্যবলে শুভ, পূর্ণবলে বিশেষ শুভ।'],
    ma: [h => [3, 6, 11].includes(h), 'একাদশ/ষষ্ঠ/তৃতীয়ে: নষ্টবল হলেও অশুভ কম, শুভ দেয়; বলী হলে অত্যন্ত শুভ।'],
    me: [h => ![6, 8, 12].includes(h), '৬/৮/১২ ছাড়া অন্য ভাবে: বলহীন হলেও অশুভ দূর করে উত্তম ফল।'],
    ju: [h => ![6, 8, 12].includes(h), '১২/৬/৮ ছাড়া অন্য ভাবে: বলহীন হলেও পুরো দুষ্ট ফল দেয় না।'],
    ve: [h => ![6, 8, 12].includes(h), '১২/৬/৮ ছাড়া অন্য ভাবে: নিন্দিত হলেও ততটা কষ্ট দেয় না।'],
    sa: [h => [3, 6, 11].includes(h), 'একাদশ/তৃতীয়/ষষ্ঠে: নিন্দিত হলেও পুরো দুষ্ট ফল দেয় না।'] };
  // 4.31: a "lost" graha in its daśā
  const NASHTA = { su: ['শত্রুভয়', 0], mo: ['ত্বক ও চোখের পীড়া', 1], ma: ['রক্তপাত ও ক্ষতের ব্যথা', 1], me: ['বৈকল্য', 0], ju: ['সুখক্ষয়', 0], ve: ['ধননাশ', 0], sa: ['রোগ', 1] };
  function dasha(c) {
    const { r, H, asta, touchK, rel } = c, out = {};
    const deb = k => c.sg(k) === DEB[k];
    for (const x of r.dasha.pat.list) {
      const k = x.key, o = { key: k, items: [], antar: [] };
      if (k === 'la') { o.items.push({ pol: 0, t: 'চর/স্থির/দ্বিস্বভাব লগ্নের দ্রেষ্কাণ ধরে ফল — নীলকণ্ঠীর সমান নিয়ম; দ্বিস্বভাবে প্রথম দুই দ্রেষ্কাণের পাঠে মূল ও টীকায় অদলবদল আছে। লগ্নদশায় লগ্নপতির বল ধরে ভাবফল।', src: ['tb 11.36', 'tb 11.37'] }); out[k] = o; continue; }
      const gi = DG[x.grade], h = H(k);
      o.items.push({ pol: gi <= 1 ? 1 : -1, ref: `tb 11.${DB[k] + gi}`, src: [`tb 11.${DB[k] + gi}`] });
      const [cond, t] = SOFT[k]; if (cond(h) && gi >= 1) o.items.push({ pol: 1, t: `${ORD[h]} ভাবে — ${t}`, src: [`tb 11.${DB[k] + 4}`] });
      const why = []; if (asta(k)) why.push('অস্ত'); if (deb(k)) why.push('নীচে');
      const en = touchK(k, b => MAL.includes(b) && rel(k, b).r === 'shatru'); if (en.length) why.push(`শত্রু পাপগ্রহ ${c.names(en)} যুক্ত/দৃষ্ট`);
      if (why.length) o.items.push({ pol: -1, t: `নষ্ট গ্রহ (${why.join('; ')}) — নিজের দশায় ব্যথা, ব্যয় ও ভয়; বিশেষত ${NASHTA[k][0]}।`, src: ['tb 4.31', 'tb 9.1'], sensitive: !!NASHTA[k][1] });
      o.items.push({ pol: 0, ref: GB(k, h), src: [GB(k, h), 'tb 5.99'], label: `${GN[k]} বর্ষের ${ORD[h]} ভাবে — দশায় এর ভাবফল (৫.৯৯)` });
      if (k === 'sa') { const hr = c.H('ra'); o.items.push({ pol: 0, ref: GB('ra', hr), src: [GB('ra', hr), 'tb 5.99'], label: `রাহু ${ORD[hr]} ভাবে — রাহুর ভাবফল শনির দশায় (৫.৯৯)` }); }
      o.antar = x.antar.filter(a => AD[k] && AD[k][a.key]).map(a => ({ key: a.key, src: `tb 12.${AD[k][a.key]}` }));
      out[k] = o;
    }
    return out;
  }

  const n360 = x => ((x % 360) + 360) % 360;
  const sah = (A, B, C) => { const v = n360(A - B + C), btw = n360(C - B) < n360(A - B); return btw ? v : n360(v + 30); };
  // ch.8 sahams; [key, name, verse, day-formula, night-formula (or null = same), TN key or null]
  function saham(c) {
    const { T, r } = c, gl = k => c.g(k).lon, la = T.lagna.lon, Hm = n => T.bhava[n - 1].sripatiMadhya, Lof = n => gl(c.lord(n)), day = r.day;
    const P = { su: gl('su'), mo: gl('mo'), ma: gl('ma'), me: gl('me'), ju: gl('ju'), ve: gl('ve'), sa: gl('sa') };
    P.punya = sah(...(day ? [P.mo, P.su, la] : [P.su, P.mo, la]));
    const D = [['punya', 'পুণ্য', '8.s2.1', [P.mo, P.su, la], [P.su, P.mo, la], 'punya'], ['raja', 'রাজ্য', '8.s2.1', [P.sa, P.su, la], [P.su, P.sa, la], 'raja'],
      ['jivita', 'জীবিত', '8.s2.2', [P.sa, P.ju, la], [P.ju, P.sa, la], 'jivita'], ['mata', 'মাতা', '8.s2.3', [P.mo, P.ve, la], [P.ve, P.mo, la], 'mata'],
      ['bhrata', 'ভ্রাতা', '8.s2.3', [P.ju, P.sa, la], null, 'bhrata'], ['tata', 'পিতা', '8.s2.4', [P.su, P.sa, la], null, 'tata'], ['putra', 'পুত্র', '8.s2.4', [P.ju, P.mo, la], null, 'putra'],
      ['yasha', 'যশ', '8.s2.5', [P.punya, P.ju, la], [P.ju, P.punya, la], 'yasha'], ['vikrama', 'বিক্রম (বল)', '8.s2.5', [P.ma, P.punya, la], [P.punya, P.ma, la], 'shaurya'],
      ['vidya', 'বিদ্যা', '8.s2.6', [P.su, P.mo, la], [P.mo, P.su, la], 'vidya'], ['gaurava', 'গৌরব', '8.s2.6', [P.ju, P.mo, P.su], [P.mo, P.ju, P.su], 'gaurava'],
      ['karma', 'কর্ম', '8.s2.7', [P.ma, P.me, la], [P.me, P.ma, la], 'karma'], ['paradesha', 'পরদেশ', '8.s2.7', [Hm(9), Lof(9), la], null, 'paradesha'],
      ['dhana', 'ধন', '8.s2.8', [Hm(2), Lof(2), la], null, 'dhana'], ['labha', 'লাভ', '8.s2.8', [Hm(11), Lof(1), la], null, null],
      ['kalatra', 'কলত্র (স্ত্রী)', '8.s2.10', [P.ve, Lof(7), Hm(7)], null, null]];
    const SH = root.Saham || (typeof require !== 'undefined' && require('./saham.js')), tn = SH ? SH.compute(T, day).by : {};
    const list = D.map(([key, name, v, d, nt, tk]) => { const lon = sah(...(day || !nt ? d : nt)), t = tk ? tn[tk] : null;
      return { key, name, src: 'tb ' + v, lon, tnKey: tk, tnLon: t, same: t != null && Math.abs(n360(t - lon + 180) - 180) < 1e-6 }; });
    // 8.s2.11 for the sahams that are new here or differ from the Nīlakaṇṭhī
    const items = [];
    for (const x of list.filter(y => !y.same)) {
      const s = Math.floor(x.lon / 30), d = x.lon % 30, lk = LORD[s];
      const grow = c.touchP(s, d, b => (BEN.includes(b) && c.strong(b)) || b === lk);
      const it = [c.lord(1), c.vp].filter(b => b !== lk).some(b => { const z = c.T_.itthasala(T, lk, b); return z && z.kind; });
      const loss = c.asta(lk) && !c.strong(lk) && MAL.some(b => b !== lk && c.sg(b) === c.sg(lk));
      if (grow.length) items.push({ pol: 1, name: `${x.name}সহম বৃদ্ধি`, phala: 'বলী শুভগ্রহ বা সহমপতির যোগ-দৃষ্টি — ওই বিষয়ের বৃদ্ধি।', src: ['tb 8.s2.11'], why: c.names(grow) });
      if (it) items.push({ pol: 1, name: `${x.name}সহমপতি ${GN[lk]} লগ্নেশ/বর্ষেশের সঙ্গে ইত্থশাল`, phala: 'ওই বিষয়ের ফল অবশ্যই মেলে।', src: ['tb 8.s2.11'] });
      if (loss) items.push({ pol: -1, name: `${x.name}সহমপতি ${GN[lk]} অস্ত, হীনবল, পাপযুক্ত`, phala: 'ওই বিষয়ের নিশ্চিত হানি।', src: ['tb 8.s2.11'] });
    }
    return { list, items, P };
  }

  // ch.8 rāja-yoga and its cancellation
  function raja(c) {
    const { H, lord, vp, T_, T, B } = c, out = [], A = (pol, name, phala, src, why) => out.push({ pol, name, phala, src: [].concat(src), why: why || '' });
    const IT = (a, b) => { if (a === b) return null; const x = T_.itthasala(T, a, b); return x && x.kind ? x : null; };
    const nl = LORD[c.NL];
    for (const [k, nm] of [['ju', 'বৃহস্পতি'], [nl, 'জন্মলগ্নেশ ' + GN[nl]]]) if ([1, 3, 11, 4].includes(H(k))) { A(1, `${nm} ${ORD[H(k)]} ভাবে`, 'শত্রুনাশ ও দ্রব্যপ্রাপ্তি।', 'tb 8.1'); if (k === nl) break; }
    { const k = lord(4); if (H(k) === 4 && c.touchK(k, b => BEN.includes(b)).length) A(1, `সুখেশ ${GN[k]} চতুর্থে শুভযুক্ত/দৃষ্ট`, 'স্ত্রী-পুত্র থেকে উৎকৃষ্ট সুখ।', 'tb 8.2'); }
    for (const h of [9, 2]) if (H(lord(h)) === 1) A(1, `${h === 9 ? 'ভাগ্যেশ' : 'ধনেশ'} ${GN[lord(h)]} লগ্নে`, 'ধন ও যানবাহন লাভ।', 'tb 8.2');
    { const k = lord(7); if (H(k) === 1 && c.touchK(k, b => b === 'ju').length) A(1, `সপ্তমেশ ${GN[k]} লগ্নে, বৃহস্পতির যোগ-দৃষ্টি`, 'সন্তানলাভ ও ভাগ্যবৃদ্ধি।', 'tb 8.3'); }
    { const pr = [['ma', 'me'], ['su', 've'], ['sa', 'ju']].filter(([a, b]) => IT(a, b)); if (pr.length) A(1, pr.map(([a, b]) => `${GN[a]}–${GN[b]} ইত্থশাল`).join(', '), 'রাজ্যলাভ।', 'tb 8.3', 'মঙ্গল-বুধ, রবি-শুক্র, শনি-বৃহস্পতি জোড়ের যেকোনো'); }
    const sb = ['me', 'ju', 've'];
    if (sb.every(k => [1, 4, 7, 10, 5, 9].includes(H(k))) && MAL.every(k => [3, 6, 11].includes(H(k)))) A(1, 'শুভগ্রহ কেন্দ্র-ত্রিকোণে, পাপগ্রহ ৩/৬/১১-এ', 'মণি, হাতি, ঘোড়া, সোনা, বস্ত্র ও অলংকারে পূর্ণ রাজলক্ষ্মী।', 'tb 8.4', 'বুধ, বৃহস্পতি, শুক্র; রবি, মঙ্গল, শনি — সবকটি');
    { const ok = k => !c.asta(k) && (LORD[c.sg(k)] === k || c.sg(k) === UCCA[k]); if (ok('sa') && ok('ve')) A(1, 'শনি ও শুক্র অস্তমুক্ত, স্বগৃহে বা উচ্চে', 'বিশেষত যবন শাসক বা প্রভুর কাছ থেকে প্রচুর সুফল ও উন্নতি।', 'tb 8.5'); }
    if (sb.every(k => [1, 4, 7, 10].includes(H(k))) && MAL.every(k => [3, 6, 11].includes(H(k)))) A(1, 'সব পাপগ্রহ ৩/৬/১১-এ, সব শুভগ্রহ কেন্দ্রে', 'দীর্ঘকাল গৃহে লক্ষ্মীর বাস।', 'tb 8.5');
    if (out.length && sb.every(k => B[k].cls === 'hina')) A(-1, 'রাজভঙ্গ: শুভগ্রহেরা সবাই হীনবল', 'ওপরের রাজযোগ নষ্ট বা অবরুদ্ধ হয়।', 'tb 8.s1.1', 'শ্লোকের "পাপগ্রহ দুষ্টবর্গে" অংশ যাচাই করা হয়নি');
    { const mal = MAL.filter(k => k !== 'su'); if (out.length && mal.every(k => c.asta(k) && c.sg(k) === DEB[k])) A(-1, 'রাজভঙ্গ: পাপগ্রহেরা নীচে ও অস্ত', 'রাজযোগ নষ্ট হয়।', 'tb 8.s1.1', 'মঙ্গল ও শনি (রবি নিজে অস্ত হয় না)'); }
    return out;
  }
  const UCCA = { su: 0, mo: 1, ma: 9, me: 5, ju: 3, ve: 11, sa: 6 };
  const HUMAN = s => [2, 5, 6, 10].includes(s), QUAD = s => [0, 1, 4].includes(s);   // 4.84 (Sagittarius and Capricorn split by half — decided by degree below)

  // ch.4 bhāvaphala (4.32–87)
  function bhava(c) {
    const { T, N, B, H, lord, vp, mun, T_, g, sg, L, NL, touchK, touchP, strong, retro, asta, names } = c, out = [];
    const A = (bh, pol, name, phala, src, why, sens) => out.push({ bh, pol, name, phala, src: [].concat(src), why: why || '', sensitive: !!sens });
    const IT = (a, b) => { if (a === b) return null; const x = T_.itthasala(T, a, b); return x && x.kind ? x : null; }, IS = (a, b) => { if (a === b) return null; const x = T_.itthasala(T, a, b); return x && x.isharafa ? x : null; };
    const KB = (a, b) => a !== b && !!T_.kambula(T, a, b);
    const S = h => (L + h - 1) % 12, inH = (k, h) => H(k) === h, ns = k => N.grahas.find(x => x.key === k).rashi;
    const seeO = (b, s, d = T.lagna.deg) => sg(b) === s || (!!T_.aspect(sg(b), s) && c.orbD(b, d));   // yuta/dṛṣṭa inside the dīptāṃśa
    const withMal = k => MAL.some(b => b !== k && sg(b) === sg(k)), hina = k => B[k].cls === 'hina', purna = k => B[k].cls === 'purna';
    const L1 = lord(1);
    // 1
    if (inH(L1, 1)) { const gi = GI[B[L1].cls]; A(1, [1, 0, -1][gi], `লগ্নেশ ${GN[L1]} লগ্নে (${GRN[gi]})`, ['অতিশয় সুখ ও দেহকান্তি বৃদ্ধি।', 'মধ্যম ফল।', 'অধম ফল।'][gi], 'tb 4.32'); }
    if ([1, 4, 7, 10, 5, 9].includes(H(L1))) A(1, 1, `লগ্নেশ ${GN[L1]} কেন্দ্র/ত্রিকোণে (${ORD[H(L1)]})`, 'উৎকৃষ্ট সুখ ও বিজয়।', 'tb 4.33');
    if (L1 !== 'mo' && purna('mo') && IT('mo', L1)) A(1, 1, 'পূর্ণবলী চন্দ্রের লগ্নেশের সঙ্গে ইত্থশাল', 'নির্মল শুভ ফল।', 'tb 4.33', 'শ্লোকের "কম্বূল" = চন্দ্রের ইত্থশাল ধরা');
    // 2
    { const k2 = [lord(2), 'ju'].filter(k => sg(k) === S(2) || sg(k) === (NL + 1) % 12); const it = k2.filter(k => k === L1 || IT(k, L1));
      if (it.length) A(2, 1, `${names(it)} ধনভাবে, লগ্নেশের সঙ্গে ইত্থশাল`, 'প্রচুর ধনবৃদ্ধি।', 'tb 4.34', 'বর্ষ বা জন্মলগ্নের দ্বিতীয় রাশি'); }
    { const l2 = lord(2), see = k => [S(2), (NL + 1) % 12].some(s => seeO(k, s));
      if (strong(l2) && strong(vp) && see(l2) && see(vp)) A(2, 1, `ধনেশ ${GN[l2]} ও বর্ষেশ বলী, ধনভাব দেখে`, 'দ্রব্যপ্রাপ্তি।', 'tb 4.35');
      else if (hina(l2) && touchK(l2, b => MAL.includes(b)).length) A(2, -1, `ধনেশ ${GN[l2]} হীনবল ও পাপাক্রান্ত`, 'বহু প্রকারে ধনক্ষয়।', 'tb 4.35'); }
    if ([2, 8].includes(H('ju')) && withMal('ju')) A(2, -1, `বৃহস্পতি ${ORD[H('ju')]} ভাবে পাপযুক্ত`, 'প্রচণ্ড রাজদণ্ড।', 'tb 4.36');
    if (touchP(S(2), T.lagna.deg, b => BEN.includes(b)).length) A(2, 1, 'ধনভাব শুভযুক্ত/দৃষ্ট', 'ধনবান ও সকলের সমাদৃত।', 'tb 4.36');
    // 3
    for (const k of ['su', 've']) if (vp === k && strong(k) && inH(k, 3)) { const bad = touchK(k, b => MAL.includes(b)).length || asta(k) || retro(k);
      A(3, bad ? -1 : 1, `বলী ${GN[k]} বর্ষেশ হয়ে তৃতীয়ে`, bad ? 'পাপদৃষ্ট/অস্ত/বক্রী — যানবাহন থেকে সংকট।' : 'সহোদর থেকে সুখ ও প্রীতি।', 'tb 4.37'); }
    if (inH('ju', 3) || (vp === 'ma' && strong('ma'))) A(3, 1, inH('ju', 3) ? 'বৃহস্পতি তৃতীয়ে' : 'বলী মঙ্গল বর্ষেশ', 'ভ্রাতা থেকে সুখ ও প্রীতি।', 'tb 4.37');
    { const k = lord(3); if (inH(k, 3) && sg(vp) === sg(k) && (k === L1 || IT(k, L1))) A(3, 1, `তৃতীয়েশ ${GN[k]} বর্ষেশের সঙ্গে তৃতীয়ে, লগ্নেশের সঙ্গে ইত্থশাল`, 'ভ্রাতাদের কাছ থেকে অতুল সুখ।', 'tb 4.38'); }
    for (const k of ['me', 've']) if (inH(k, 3) && strong(k)) { const bad = MAL.filter(b => IS(k, b) || KB(k, b)); A(3, bad.length ? -1 : 1, `বলী ${GN[k]} তৃতীয়ে`, bad.length ? `পাপগ্রহ ${names(bad)}-এর সঙ্গে ঈশরাফ/কম্বূল — ভ্রাতৃকষ্ট।` : 'ভ্রাতৃসুখ।', 'tb 4.39'); }
    { const k = lord(3), sees = b => seeO(b, S(3)); if ((!sees(k) && !sees(vp) && MAL.some(b => inH(b, 3))) || withMal(k)) A(3, -1, withMal(k) ? `তৃতীয়েশ ${GN[k]} পাপযুক্ত` : 'তৃতীয়ে পাপগ্রহ, তৃতীয়েশ বা বর্ষেশের দৃষ্টি নেই', 'ভ্রাতৃবর্গের কারণে দুঃখ।', 'tb 4.40'); }
    // 4
    if (inH('mo', 4) && inH('su', 4) && touchK('mo', b => MAL.includes(b) && b !== 'su').length) A(4, -1, 'চন্দ্র-সূর্য চতুর্থে পাপদৃষ্ট', 'পিতা-মাতার কারণে দুঃখ।', 'tb 4.41');
    { const k = lord(4); if (inH(k, 4) && strong(k)) A(4, 1, `সুখেশ ${GN[k]} বলী হয়ে চতুর্থে`, 'সুখলাভ।', 'tb 4.41'); if (asta(k)) A(4, -1, `সুখেশ ${GN[k]} অস্ত`, 'শত্রু থেকে ভয়।', 'tb 4.42', 'পরাজয় (গ্রহযুদ্ধ) ও সুখসহম ধরা হয়নি'); }
    if (sg('sa') === 4) A(4, -1, 'শনি সিংহে', 'পিতার সঙ্গে বিবাদ।', 'tb 4.42'); if (sg('sa') === 3) A(4, -1, 'শনি কর্কটে', 'মাতার সঙ্গে বিবাদ।', 'tb 4.42');
    if (sg('sa') === ns('mo')) A(4, -1, 'শনি জন্মের চন্দ্ররাশিতে', 'মাতার ভয় বা কষ্ট।', 'tb 4.43');
    if (inH('mo', 4) && inH('ve', 4) && (withMal('mo') || withMal('ve'))) A(4, -1, 'চন্দ্র ও শুক্র চতুর্থে পাপযুক্ত', 'পিতা-মাতা দুজনেরই মহাক্লেশ।', 'tb 4.43');
    // 5
    if (vp === 'ju' && strong('ju') && [5, 11].includes(H('ju'))) A(5, 1, `বলী বৃহস্পতি বর্ষেশ হয়ে ${ORD[H('ju')]} ভাবে`, 'পুত্রদের থেকে সুখ।', 'tb 4.44');
    { const w = ['ma', 'sa', 'mo'].filter(k => hina(k) && [5, 11].includes(H(k))); if (w.length) A(5, -1, `হীনবল ${names(w)} ৫/১১-এ`, 'পুত্রকষ্ট।', 'tb 4.44'); }
    if (S(5) === ns('ju')) { const w = ['ma', 'me', vp].filter((k, i, a) => a.indexOf(k) === i && sg(k) === S(5)); if (w.length) A(5, 1, `জন্মের বৃহস্পতির রাশি বর্ষে পঞ্চম, সেখানে ${names(w)}`, 'সে বছর পুত্রলাভ।', 'tb 4.45'); }
    if ([L, S(5)].includes(ns('sa'))) A(5, -1, `জন্মের শনির রাশি বর্ষে ${ns('sa') === L ? 'লগ্ন' : 'পঞ্চম'}`, 'সন্তানদের বিষয়ে চিন্তা।', 'tb 4.46');
    if (inH('ma', 5) && (retro('ma') || withMal('ma'))) A(5, -1, `মঙ্গল পঞ্চমে ${retro('ma') ? 'বক্রী' : 'পাপযুক্ত'}`, 'পুত্রের পীড়া।', 'tb 4.46', '', true);
    { const pz = sah(c.g('ju').lon, c.g('mo').lon, T.lagna.lon), ps = Math.floor(pz / 30), w = P7.filter(b => (BEN.includes(b) || c.rel(LORD[ps], b).r === 'mitra') && seeO(b, ps, pz % 30));
      if (w.length) A(5, 1, `পুত্রসহম শুভ/মিত্রগ্রহ (${names(w)}) দ্বারা দৃষ্ট`, 'সে বছর পুত্রদের দিক থেকে সন্তোষ' + (w.includes('ju') || w.includes(LORD[ps]) ? '; বৃহস্পতি বা সহমপতিও আছে — প্রচুর পুত্রসুখ' : '') + '।', 'tb 4.47', 'পুত্রসহম = বৃহস্পতি − চন্দ্র + লগ্ন (৮.s2.৪); মিত্র = সহমপতির মিত্র'); }
    { const k = lord(5); if (inH(k, 5) && strong(k)) A(5, 1, `পঞ্চমেশ ${GN[k]} বলী হয়ে পঞ্চমে`, 'বহু পুত্রসুখ।', 'tb 4.48'); if (inH(k, 5) && (withMal(k) || asta(k))) A(5, -1, `পঞ্চমেশ ${GN[k]} পঞ্চমে ${asta(k) ? 'অস্ত' : 'পাপাক্রান্ত'}`, 'পুত্রদের প্রবল পীড়া।', 'tb 4.48', '', true); }
    // 6 — all illness, sensitive
    if (vp === 'sa' && retro('sa') && inH('sa', 6)) A(6, -1, 'বক্রী শনি বর্ষেশ হয়ে ষষ্ঠে', 'রক্তদোষে জ্বর ও শূলরোগ।', 'tb 4.49', '', true);
    { const w = ['ju', 'ma', 'sa'].filter(k => retro(k) && inH(k, 6)); if (w.length) A(6, -1, `বক্রী ${names(w)} ষষ্ঠে`, 'বাত, অতিপিত্ত ও চোখের রোগে প্রবল পীড়া।', 'tb 4.50', 'রবি কখনো বক্রী হয় না', true); }
    if (inH('ve', 12)) A(12, -1, 'শুক্র দ্বাদশে', 'মৃত্যুতুল্য রোগকষ্ট।', 'tb 4.50', '', true); if (inH('ve', 6)) A(6, -1, 'শুক্র ষষ্ঠে', 'কফজনিত প্রবল বাধা।', 'tb 4.50', '', true);
    if (vp === 'me' && inH('me', 6) && touchK('me', b => MAL.includes(b)).length) A(6, -1, 'বুধ বর্ষেশ হয়ে ষষ্ঠে পাপপীড়িত', 'বাতরোগের প্রকোপ।', 'tb 4.51', '', true);
    if ([6, 8].includes(H('mo')) && withMal('mo')) A(6, -1, `চন্দ্র ${ORD[H('mo')]} ভাবে পাপযুক্ত`, 'মরণতুল্য কফরোগ।', 'tb 4.51', '', true);
    if ([ns('ma'), ns('sa')].includes(L) && seeO('mo', L)) A(6, -1, 'জন্মের মঙ্গল/শনির রাশি বর্ষলগ্ন, চন্দ্রের দৃষ্টি', 'শীতোষ্ণ, যক্ষ্মা ও পিত্তের ব্যাধি।', 'tb 4.52', '', true);
    if (inH('ju', 8) && withMal('ju') && inH('mo', 1) && inH('ma', 1)) A(6, -1, 'পাপযুক্ত বৃহস্পতি অষ্টমে, চন্দ্র-মঙ্গল লগ্নে', 'মূর্ছা ও তন্দ্রা রোগ।', 'tb 4.53', '', true);
    if (inH('ra', 7)) A(6, -1, 'রাহু সপ্তমে', 'অনন্ত রোগ ও দুঃখ।', 'tb 4.53', '', true);
    { const nk = MAL.filter(k => [0, 3, 6, 9].includes((ns(k) - NL + 12) % 12) && inH(k, 1)); if (nk.length) A(6, -1, `জন্মে কেন্দ্রস্থ পাপগ্রহ ${names(nk)} বর্ষলগ্নে`, 'অশুভ।', 'tb 4.54', '', true); }
    if ([7, 4].includes(mun.house) && seeO('sa', mun.rashi, mun.lon % 30)) A(6, -1, `মুন্থা ${ORD[mun.house]} ভাবে শনিদৃষ্ট`, 'শূলরোগ।', 'tb 4.54', '', true);
    if (asta('ma') && ['ju', 've'].includes(LORD[sg('ma')])) A(6, -1, 'মঙ্গল বৃহস্পতি/শুক্রের রাশিতে অস্ত', 'শৈত্য ও চোখের রোগ' + (sg('me') === sg('ma') && sg('mo') === sg('ma') ? '; বুধ-চন্দ্র যুক্ত — গলগণ্ড, ফোঁড়া ইত্যাদি' : '') + '।', 'tb 4.55', '', true);
    // 7
    if (vp === 've' && strong('ve') && inH('ve', 7)) A(7, 1, 'বলী শুক্র বর্ষেশ হয়ে সপ্তমে', 'স্ত্রী-বিলাস আদি সুখ' + (touchK('ve', b => b === 'ma').length ? '; মঙ্গলের দৃষ্টিতে দম্পতির প্রীতি অত্যন্ত বৃদ্ধি' : '') + '।', 'tb 4.56', 'বৃহস্পতির হদ্দার শর্ত দেখা হয়নি');
    if (inH('ve', 7)) { if (touchK('me', b => b === 've').length || touchK('ve', b => b === 'me').length) A(7, 1, 'সপ্তমের শুক্রে বুধের যোগ-দৃষ্টি', 'তরুণী-বিলাস সুখ।', 'tb 4.57');
      if (touchK('ve', b => b === 'ju').length) A(7, 1, 'সপ্তমের শুক্রে বৃহস্পতির যোগ', 'অলংকারভূষিতা নবীন স্ত্রী লাভ।', 'tb 4.57');
      if (touchK('ve', b => b === 'sa').length) A(7, -1, 'সপ্তমের শুক্রে শনির যোগ-দৃষ্টি', 'অনুচিত সম্পর্কের দোষ।', 'tb 4.57', '', true); }
    { const nl = LORD[NL]; if (inH(nl, 7) && strong(nl)) A(7, 1, `জন্মলগ্নেশ ${GN[nl]} বলী হয়ে বর্ষের সপ্তমে`, 'স্ত্রী থেকে সুখ।', 'tb 4.57', 'শ্লোক ৫৮ — মূল পংক্তি মুদ্রণে নেই, টীকা থেকে'); }
    if (inH('ve', 1) && strong('ve')) A(7, 1, 'বলী শুক্র লগ্নে', 'বিবাহ।', 'tb 4.57', 'শ্লোক ৫৮-এর টীকা');
    if (['ve'].includes(LORD[sg('me')])) A(7, 1, 'বুধ শুক্রের রাশিতে', 'স্ত্রীসুখ।', 'tb 4.59');
    { const k = lord(7); if (inH(k, 7) && strong(k)) A(7, 1, `সপ্তমেশ ${GN[k]} বলী হয়ে সপ্তমে`, 'বিপুল দাম্পত্য-সুখ।', 'tb 4.59'); }
    if (LORD[sg('ma')] === 've' && (mun.house === 7 || MAL.some(b => inH(b, 7)) || touchP(S(7), T.lagna.deg, b => MAL.includes(b)).length)) A(7, -1, 'মঙ্গল শুক্রের রাশিতে, সপ্তমে মুন্থা বা পাপ', 'স্ত্রী ও সন্তান নিয়ে প্রবল দুশ্চিন্তা।', 'tb 4.60');
    { const k = lord(7); if (k !== L1 && strong(L1) && strong(k) && IT(L1, k)) A(7, 1, `লগ্নেশ ও সপ্তমেশ বলী, পরস্পর ইত্থশাল`, 'স্ত্রীপ্রাপ্তি।', 'tb 4.61'); }
    if (seeO('ve', S(7))) A(7, 1, 'শুক্র সপ্তম দেখে', 'নবীন স্ত্রী লাভ।', 'tb 4.61');
    // 8 — sensitive
    if (vp === 'ma' && hina('ma')) A(8, -1, 'হীনবীর্য মঙ্গল বর্ষেশ', 'আঘাত বা কষ্ট' + (sg('ma') === 3 ? '; কর্কটে — আগুনের ভয়' : '') + ([2, 5, 6, 10].includes(sg('ma')) ? '; নৃরাশিতে — চোর ও রাজার বাধা' : '') + '।', 'tb 4.62', '', true);
    if (inH('ma', 8) && sg('mo') === sg('ma')) A(8, -1, 'মঙ্গল অষ্টমে চন্দ্রযুক্ত', 'অরিষ্ট।', 'tb 4.62', '', true);
    if (IT(lord(8), L1)) A(8, -1, 'অষ্টমেশ-লগ্নেশ ইত্থশাল', 'অরিষ্ট।', 'tb 4.63', '', true);
    if (inH(vp, 8) && sg('ma') === sg(vp) && vp !== 'ma') A(8, -1, 'বর্ষেশ অষ্টমে মঙ্গলযুক্ত', 'নিধনযোগ।', 'tb 4.63', '', true);
    if (['ma', 'me', 'su'].every(k => inH(k, 8))) A(8, -1, 'মঙ্গল, বুধ, রবি একত্রে অষ্টমে', 'পরদেশে মৃত্যুতুল্য কষ্ট।', 'tb 4.64', '', true);
    if (inH('sa', 10)) A(10, -1, 'শনি দশমে', 'আগুন ও বায়ু থেকে ভয়' + (strong('sa') ? '; বলী শনি — অস্ত্রভয়' : '') + '।', strong('sa') ? ['tb 4.64', 'tb 4.65'] : 'tb 4.64');
    if (inH('su', 10) && inH('ma', 10)) A(10, -1, 'রবির সঙ্গে মঙ্গল দশমে', 'বাহন থেকে পতন।', 'tb 4.65');
    if ([0, 7].includes(sg('mo'))) A(10, 0, 'চন্দ্র মঙ্গলের রাশিতে', 'রাজার কাছ থেকে দুঃখ (৪.৬৫); অন্য স্থানে গিয়ে অর্থ ও মনোরথ সিদ্ধি (৪.৭৮) — দুই শ্লোকে দুই ফল।', ['tb 4.65', 'tb 4.78']);
    { const nl = LORD[NL], n8 = LORD[(NL + 7) % 12], w = [nl, n8].filter((k, i, a) => a.indexOf(k) === i && [12, 8, 6].includes(H(k))); if (w.length === 2 || (nl === n8 && w.length)) A(8, -1, 'জন্মলগ্নেশ ও জন্মের অষ্টমেশ বর্ষে ৬/৮/১২-এ', 'প্রাণসংশয়, ধননাশ ও দুঃখ।', 'tb 4.66', '', true); }
    { const mz = sah(c.g('sa').lon, c.g('mo').lon, T.bhava[7].sripatiMadhya), mk = LORD[Math.floor(mz / 30)]; if ((sg(mk) - Math.floor(mz / 30) + 12) % 12 === 7) A(8, -1, 'নিধনসহমের পতি সহম থেকে অষ্টমে', 'বিনাশকারক।', 'tb 4.66', 'নিধনসহম = অষ্টম ভাব − চন্দ্র + শনি (৮.২)', true); }
    if (sg('ju') === (NL + 7) % 12 && !Object.keys(c.r.roles).includes('ju')) { const v = touchK('ju', b => b === 've').length; A(8, v ? 0 : -1, 'বৃহস্পতি জন্মলগ্ন থেকে অষ্টমে, অধিকারহীন', v ? 'বিবাদ ও খেদ, তবে শুক্রের দৃষ্টিতে বহু কষ্টের পর বিজয়।' : 'বিবাদ ও মনোকষ্ট।', 'tb 4.67'); }
    if ((vp !== 'ma' && sg(vp) === sg('ma')) || inH('ma', 12)) A(8, -1, inH('ma', 12) ? 'মঙ্গল দ্বাদশে' : 'বর্ষেশ মঙ্গলযুক্ত', 'যুদ্ধভয়।', 'tb 4.68');
    if (inH(lord(8), 7) || inH('su', 7)) A(8, -1, inH('su', 7) ? 'রবি সপ্তমে' : 'অষ্টমেশ সপ্তমে', 'বাক্‌বিবাদ, স্বগোত্রে ও শত্রুর সঙ্গে কলহ।', 'tb 4.68');
    // 9
    { const x = IT(L1, vp); if (x) A(9, 0, 'লগ্নেশ-বর্ষেশ ইত্থশাল', retro(L1) || retro(vp) ? 'বক্রী অবস্থায় — পূর্বপরিকল্পিত যাত্রা।' : 'আকস্মিক যাত্রা।', 'tb 4.69'); }
    if (['ma', 'me'].includes(vp) && (inH(vp, 9) || (inH(vp, 3) && strong(vp)))) A(9, 1, `${GN[vp]} বর্ষেশ হয়ে ${ORD[H(vp)]} ভাবে`, 'অভীষ্ট কার্যসিদ্ধি; চলমান বা থেমে থাকা কাজ সফল।', 'tb 4.70');
    if (vp === 'ma' && [10, 3].includes(H('ma')) && touchK('ma', b => BEN.includes(b)).length) A(9, 1, 'মঙ্গল বর্ষেশ হয়ে ১০/৩-এ শুভযুক্ত', 'যাত্রায় শুভ।', 'tb 4.71');
    if ([9, 3].includes(H('su')) && vp !== 'su' && KB('su', vp)) A(9, 0, 'রবি ৯/৩-এ বর্ষেশের সঙ্গে কম্বূল', 'অবশ্যই যাত্রা বা প্রবাস।', 'tb 4.71');
    if ([9, 3].includes(H(vp)) && BEN.includes(vp)) A(9, hina(vp) ? -1 : 1, `${GN[vp]} বর্ষেশ হয়ে ${ORD[H(vp)]} ভাবে`, hina(vp) ? 'কষ্টকর যাত্রা।' : vp === 've' ? 'পথের সুখ।' : 'তীর্থযাত্রা ও সম্মান।', 'tb 4.72');
    if (sg(L1) === sg(lord(9)) && L1 !== lord(9)) A(9, 0, 'লগ্নেশ ও নবমেশ একত্রে', 'অকস্মাৎ যাত্রা।', 'tb 4.73');
    if (inH('ju', 9)) A(9, 0, 'বৃহস্পতি নবমে', 'দূরদেশে যাত্রা।', 'tb 4.73'); if (inH('sa', 9)) A(9, -1, 'শনি নবমে', 'সন্তানদের কল্যাণ হয় না।', 'tb 4.73');
    if (vp === 'ma' && [1, 4, 7, 10].includes(H('ma'))) A(9, 0, 'মঙ্গল বর্ষেশ হয়ে কেন্দ্রে', 'ভ্রমণে দূরদেশে বাস।', 'tb 4.74');
    { const k = lord(9); if (inH(k, 9) && strong(k)) A(9, 1, `নবমেশ ${GN[k]} বলী হয়ে নবমে`, 'সুখে যাত্রা।', 'tb 4.74'); }
    // 10
    if (strong(vp) && inH(vp, 10)) A(10, 1, `বলী বর্ষেশ ${GN[vp]} দশমে`, 'রাজ্যপ্রাপ্তি ও হর্ষ।', 'tb 4.76');
    if (strong('su') && inH('su', 4)) A(10, 1, 'বলী রবি চতুর্থে', 'হারানো অধিকার ফিরে পাওয়া।', 'tb 4.76');
    if (inH('su', 11) || inH(lord(10), 11)) A(10, 1, inH('su', 11) ? 'রবি একাদশে' : `দশমেশ ${GN[lord(10)]} একাদশে`, 'প্রচুর গৌরব ও রাজসম্মান।', 'tb 4.76');
    if (sg('su') === 4 && strong('su')) A(10, 1, 'বলী রবি সিংহে', 'রাজ্যপদ।', 'tb 4.77');
    if (sg('su') === 6 && withMal('su') && inH('su', 10)) A(10, -1, 'নীচের রবি পাপযুক্ত হয়ে দশমে', 'রাজার দ্বারা বন্ধনভয়।', 'tb 4.77');
    if (inH(lord(11), 11)) A(11, 1, `লাভেশ ${GN[lord(11)]} একাদশে`, 'বিদ্যার প্রভাবে প্রচুর লাভ' + (asta(lord(11)) ? '' : (touchK(lord(11), b => BEN.includes(b)).length && c.sg(lord(11)) === UCCA[lord(11)] ? '; উচ্চস্থ, শুভদৃষ্ট — হাতি, ঘোড়া, ভূমি, অলংকার, স্ত্রী ও প্রচুর সুখ (৫.১০০)' : '')) + '।', 'tb 4.78');
    { const rz = sah(...(c.r.day ? [c.g('sa').lon, c.g('su').lon, T.lagna.lon] : [c.g('su').lon, c.g('sa').lon, T.lagna.lon])), rk = LORD[Math.floor(rz / 30)];
      if (purna(rk) && inH(rk, 10) && touchK(rk, b => BEN.includes(b)).length) A(10, 1, `রাজ্যসহমপতি ${GN[rk]} অতিবলী, শুভযুক্ত, দশমে`, 'বংশমর্যাদা অনুযায়ী রাজ্যলাভ।', 'tb 4.79');
      if ((rk !== 'su' && IT(rk, 'su')) || (vp !== 'su' && IT(vp, 'su'))) A(10, 1, `${rk !== 'su' && IT(rk, 'su') ? 'রাজ্যসহমপতি' : 'বর্ষেশ'} রবির সঙ্গে ইত্থশাল`, 'সে বছর রাজ্যলাভ।', 'tb 4.80'); }
    { const k = lord(10); if (k !== L1 && KB(k, L1)) A(10, 1, 'দশমেশ-লগ্নেশ কম্বূল', 'পরদেশে রাজ্যসুখ।', 'tb 4.79'); else if (k !== L1 && IT(k, L1)) A(10, 1, 'দশমেশ-লগ্নেশ ইত্থশাল', 'রাজ্যলাভাদি।', 'tb 4.80'); }
    // 11
    if (vp === 'me' && [2, 11].includes(H('me'))) A(11, 1, `বুধ বর্ষেশ হয়ে ${ORD[H('me')]} ভাবে`, 'উত্তম বাণিজ্যে ধনলাভ।', 'tb 4.81');
    { const k = lord(2); if ([2, 1].includes(H(k)) && k !== vp && KB(k, vp)) A(11, 1, `ধনেশ ${GN[k]} ${ORD[H(k)]} ভাবে বর্ষেশের সঙ্গে কম্বূল`, 'অর্থলাভ।', 'tb 4.81'); }
    { const w = BEN.filter(k => inH(k, 11) && strong(k) && !withMal(k)); if (w.length) A(11, 1, `বলী শুভগ্রহ ${names(w)} একাদশে, পাপহীন`, 'বিশেষ লাভ।', 'tb 4.82'); }
    { const k = lord(11); if (withMal(k) || asta(k)) A(11, -1, `লাভেশ ${GN[k]} ${asta(k) ? 'অস্ত' : 'পাপযুক্ত'}`, 'অর্থহানি।', 'tb 4.82'); }
    if (withMal('ju') || asta('ju')) A(11, -1, `বৃহস্পতি ${asta('ju') ? 'অস্ত' : 'পাপযুক্ত'}`, 'দণ্ড বা দুঃখ।', 'tb 4.82');
    if ([10, 11].includes(mun.house) && strong(mun.lord)) A(11, 1, `মুন্থা ${ORD[mun.house]} ভাবে, মুন্থেশ বলী`, 'লেখাপড়ার মাধ্যমে লাভ।', 'tb 4.83', '"বলযুক্ত মুন্থা" = মুন্থেশ বলী ধরা');
    if ([8, 6, 12].includes(mun.house) && sg(mun.lord) === mun.rashi) A(11, -1, `মুন্থা নিজ পতির সঙ্গে ${ORD[mun.house]} ভাবে`, 'অর্থপ্রাপ্তির সময়ে বহু বিঘ্ন।', 'tb 4.83');
    // 12
    { const s12 = S(12), d = T.lagna.deg, hum = HUMAN(s12) || (s12 === 8 && d < 15), quad = QUAD(s12) || (s12 === 8 && d >= 15) || (s12 === 9 && d < 15);
      const k = [vp, 've'].filter((x, i, a) => a.indexOf(x) === i && (x === 've' || hina(x)) && seeO(x, s12));
      if (k.length && (hum || quad)) A(12, -1, `দ্বাদশে ${hum ? 'মনুষ্য' : 'চতুষ্পদ'} রাশি, সেখানে ${names(k)}-এর যোগ-দৃষ্টি`, hum ? 'ভৃত্য ও আশ্রিতদের কষ্ট বা ব্যয়।' : 'পশুদের ক্ষতি।', 'tb 4.84', 'ধনু-মকরের অর্ধভাগ লগ্নের অংশ (ভাবমধ্য) দিয়ে'); }
    if ([12, 8].includes(H('sa')) && (strong('sa') || vp === 'sa' || touchK('sa', b => BEN.includes(b)).length)) A(12, 1, `শনি ${ORD[H('sa')]} ভাবে বলী/বর্ষেশ/শুভযুক্ত`, 'জলাশয়, গৃহনির্মাণ, বৃক্ষরোপণে উৎসাহ ও ব্যয়।', 'tb 4.85');
    if (vp === 'ju' && inH('ju', 12)) A(12, 1, 'বৃহস্পতি বর্ষেশ হয়ে দ্বাদশে', 'পুকুর, কূপ, মন্দির নির্মাণ ও বৃক্ষরোপণের উৎসাহ ও সুফল।', 'tb 4.86');
    if (inH('sa', 10) && vp === 'ma') A(12, -1, 'শনি দশমে, মঙ্গল বর্ষেশ', 'পশুনাশ।', 'tb 4.87');
    if (inH('su', 6) && (QUAD(sg('su')) || (sg('su') === 8 && c.g('su').deg >= 15) || (sg('su') === 9 && c.g('su').deg < 15))) A(12, -1, 'রবি ষষ্ঠে চতুষ্পদ রাশিতে', 'অনুচরসহ গৃহস্বামীর বহু দুঃখ।', 'tb 4.87');
    return out;
  }

  // ch.13 — the month: its lord (13.5) and the day (13.17–24)
  function month(m) {
    const T = m.T, B = m.bala, g = k => T.grahas.find(x => x.key === k), L1 = LORD[T.lagna.rashi];
    const a = LORD[g(L1).vargas[9]], b = LORD[T.lagna.vargas[9]], k = B[a].total >= B[b].total ? a : b;
    return { lord: k, cands: [a, b], cls: B[k].cls, src: `tb 13.${{ su: 6, mo: 7, ma: 8, me: 9, ju: 10, ve: 11, sa: 12 }[k]}` };
  }
  const FOOD = { su: ['তিলযুক্ত অন্ন', 'কটু (ঝাল)'], mo: ['শালিধানের ভাত', 'লবণাক্ত'], ma: ['ছোলা', 'তিক্ত'], me: ['শিম ও মুগ', 'মিশ্র রস'], ju: ['গম ও প্রিয়ঙ্গু', 'মধুর'], ve: ['বাজরা ও যব', 'অম্ল'], sa: ['মাষকলাই', 'কষায়'] };
  function day(D, asta) {
    const T = D.T, B = D.bala, T_ = Tj(), g = k => T.grahas.find(x => x.key === k), sg = k => g(k).rashi, L = T.lagna.rashi, H = k => (sg(k) - L + 12) % 12 + 1;
    const out = [], A = (pol, name, phala, src, sens) => out.push({ pol, name, phala, src: [].concat(src), sensitive: !!sens });
    const L1 = LORD[L], fromM = k => (sg(k) - sg('mo') + 12) % 12 + 1, touch = (s, f) => P7.filter(b => f(b) && (sg(b) === s || (T_.aspect(sg(b), s) && Math.abs(g(b).deg - T.lagna.deg) <= T_.DIPTA[b])));
    if (H(L1) === 7 || fromM(L1) === 7) A(1, `দিনলগ্নেশ ${GN[L1]} ${H(L1) === 7 ? 'লগ্ন' : 'চন্দ্র'} থেকে সপ্তমে`, 'পূর্ণ সুখ।', 'tb 13.17');
    { const w = ['me', 've', 'ju'].filter(k => [11, 3, 6].includes(H(k))); if (w.length) A(1, `${w.map(k => GN[k]).join(', ')} ৩/৬/১১-এ`, 'বিজয়, বৃদ্ধি ও মহৎ কার্যসিদ্ধি।', 'tb 13.17'); }
    if ([6, 8].includes(H(L1)) && (MAL.some(b => sg(b) === sg('ju')) || B.ju.cls === 'hina')) A(-1, 'দিনলগ্নেশ ৬/৮-এ, বৃহস্পতি পাপযুক্ত বা হীনবল', 'নানা রোগ।', 'tb 13.18', true);
    { const m8 = MAL.filter(k => H(k) === 8 && !BEN.some(b => sg(b) === sg(k) || (T_.aspect(sg(b), sg(k)) && Math.abs(g(b).deg - g(k).deg) <= T_.DIPTA[b]))); if (m8.length) A(-1, `পাপগ্রহ ${m8.map(k => GN[k]).join(', ')} অষ্টমে, শুভদৃষ্টি নেই`, 'শত্রুভয়, চিন্তা, উদ্বেগ, বাক্‌বিবাদ।', 'tb 13.19'); }
    if (['me', 'ju', 've'].every(k => [1, 4, 7, 10, 5, 9, 2].includes(H(k))) && MAL.every(k => [3, 11, 6].includes(H(k)))) A(1, 'শুভগ্রহ কেন্দ্র/ত্রিকোণ/ধনে, পাপ ৩/৬/১১-এ', 'বিজয়, বিলাস ও ধনাগম।', 'tb 13.20');
    if (touch(L, b => BEN.includes(b)).length && touch((L + 10) % 12, b => BEN.includes(b)).length) A(1, 'লগ্ন ও একাদশ শুভযুক্ত/দৃষ্ট', 'উত্তম ভোজন।', 'tb 13.21');
    { const gj = ['ju', 've'].filter(k => H(k) === 1), bd = ['ra', 'su', 'sa'].filter(k => H(k) === 1); if (gj.length) A(1, `${gj.map(k => GN[k]).join(', ')} লগ্নে`, 'উত্তম ভোজন।', 'tb 13.22'); if (bd.length) A(-1, `${bd.map(k => k === 'ra' ? 'রাহু' : GN[k]).join(', ')} লগ্নে`, 'ভোজনে অনর্থ।', 'tb 13.22'); }
    { const k = P7.slice().sort((x, y) => B[y].total - B[x].total)[0]; A(0, `সবচেয়ে বলী ${GN[k]}`, `ভোজনে ${FOOD[k][0]}; রস ${FOOD[k][1]}।`, ['tb 13.23', 'tb 13.24']); }
    return out;
  }
  const api = { evaluate, drishti, DRN, VP, MH, GB, AD, month, day };
  root.TajikaBhushan = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
