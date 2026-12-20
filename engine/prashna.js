// Praśna (horary) and naṣṭajātaka (recovering an unknown birth time) from the chart of the moment of the question.
//   Ṣaṭpañcāśikā 1–7, Bhuvanadīpaka (dvāras 6–36), Bṛhatparāśara 58 (praśna, naṣṭajātaka),
//   Bṛhajjātaka 26 and Laghujātaka 16 (naṣṭajātaka).
// "Sees" here is the full aspect (7th; Saturn 3/10, Jupiter 5/9, Mars 4/8 — Bhuvanadīpaka 9.62, Laghujātaka 2.13); a graha in a sign is
// also taken to see it. Krūra / saumya in the Bhuvanadīpaka rules follow its own list (6.42): Sun, Mars, Saturn, Rāhu krūra; Mercury,
// Jupiter, Moon, Venus saumya. The Ṣaṭpañcāśikā rules use the benefic/malefic of Bṛhajjātaka 2.5 (waning Moon and Mercury with malefics malefic).
(function (root) {
  const R = root.Rules || (typeof require !== 'undefined' && require('./rules.js'));
  const V = root.Vichara || (typeof require !== 'undefined' && require('./vichara.js'));
  const G8 = () => root.Gochara || (typeof require !== 'undefined' && require('./gochara.js'));
  const Jy = () => root.Jyotish || (typeof require !== 'undefined' && require('./jyotish.js'));
  const TJ = () => root.Tajika || (typeof require !== 'undefined' && require('./tajika.js'));
  const { LORD, NAT } = V;
  const GN = R.GN, RN = R.RN;
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], P9 = [...P7, 'ra', 'ke'];
  const bn = x => String(x).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const ORDN = ['', '১ম', '২য়', '৩য়', '৪র্থ', '৫ম', '৬ষ্ঠ', '৭ম', '৮ম', '৯ম', '১০ম', '১১শ', '১২শ'];
  const MOV = s => s % 3 === 0, FIX = s => s % 3 === 1, DUAL = s => s % 3 === 2;
  const NIGHT = [0, 1, 2, 3, 8, 9];                                  // Bṛhajjātaka 1.10 night-strong
  const PRSTHA = [0, 1, 3, 8, 9];                                    // pṛṣṭhodaya; Pisces both; the rest śīrṣodaya
  const NARA = [2, 5, 6, 10];                                        // Ṣaṭpañcāśikā 4.2 (and the first half of Dhanu)
  const WATER = [3, 11];
  const KRURA = ['su', 'ma', 'sa', 'ra'], SAUMYA = ['mo', 'me', 'ju', 've'];   // Bhuvanadīpaka 6.42
  const NAKN = ['অশ্বিনী', 'ভরণী', 'কৃত্তিকা', 'রোহিণী', 'মৃগশিরা', 'আর্দ্রা', 'পুনর্বসু', 'পুষ্যা', 'অশ্লেষা', 'মঘা', 'পূর্বফাল্গুনী', 'উত্তরফাল্গুনী', 'হস্তা', 'চিত্রা', 'স্বাতী', 'বিশাখা', 'অনুরাধা', 'জ্যেষ্ঠা', 'মূলা', 'পূর্বাষাঢ়া', 'উত্তরাষাঢ়া', 'শ্রবণা', 'ধনিষ্ঠা', 'শতভিষা', 'পূর্বভাদ্রপদ', 'উত্তরভাদ্রপদ', 'রেবতী'];

  const TYPES = {
    gen: { bn: 'যেকোনো কাজ — সিদ্ধি হবে কি', karya: null },
    lost: { bn: 'হারানো বা চুরি যাওয়া জিনিস', karya: 2 },
    travel: { bn: 'যাত্রা ও প্রবাসীর ফেরা', karya: 7 },
    enemy: { bn: 'বিবাদ, মামলা, শত্রু, জয়-পরাজয়', karya: 7 },
    disease: { bn: 'রোগীর প্রশ্ন', karya: 6, sensitive: true },
    marriage: { bn: 'বিবাহ', karya: 7 },
    child: { bn: 'গর্ভ ও সন্তান', karya: 5 },
    trade: { bn: 'লাভ, কেনা-বেচা', karya: 11 },
    rain: { bn: 'বৃষ্টি', karya: 10 },
    thought: { bn: 'প্রশ্নকর্তার মনে কী চিন্তা', karya: 1 },
    rajya: { bn: 'রাজ্য, পদ, উচ্চপদ লাভ', karya: 10 },
    service: { bn: 'চাকরি — মালিক বদল, এই মালিকে লাভ; ভৃত্য-বাহন', karya: 6 },
    sibling: { bn: 'ভাইবোনের কুশল', karya: 3 },
    land: { bn: 'জমি-বাড়ি, চাষ, ভাড়া', karya: 4 },
    hope: { bn: 'আশাপূরণ, বন্ধুর প্রীতি, গোপন কাজ', karya: 11 },
    spouse: { bn: 'রাগ করে চলে যাওয়া স্ত্রী ফিরবে কি', karya: 7 },
    captive: { bn: 'বন্দি বা আটক — বন্ধন ও মুক্তি', karya: 12, sensitive: true },
    rumour: { bn: 'শোনা খবর সত্য কি না', karya: 3 },
    dream: { bn: 'স্বপ্ন', karya: 1 },
    meal: { bn: 'কী খেয়েছে / নিমন্ত্রণের খাবার', karya: 4 },
    ship: { bn: 'নৌকা-জাহাজের যাত্রা ও বাণিজ্য', karya: 9 },
    woman: { bn: 'নারী-বিষয়ক গোপন প্রশ্ন — কুমারী, প্রসূতা, গর্ভ, সতী, সঙ্গ', karya: 7, sensitive: true },
    price: { bn: 'জিনিসের দাম — চড়া না সস্তা', karya: 11 },
  };

  function evaluate(T, opt = {}) {
    const c = R.context(T), type = opt.type || 'gen', K = opt.karya || TYPES[type].karya || 1;
    const g = Object.fromEntries(T.grahas.map(x => [x.key, x]));
    const L = T.lagna.rashi, sg = k => k === 'la' ? L : g[k].rashi, H = k => c.H(k), hs = s => c.hs(s);
    const S = n => (L + n - 1) % 12, lord = n => c.lordOf(n);
    const inH = n => P9.filter(k => H(k) === n);
    const sees = (k, s) => sg(k) === s || (P7.includes(k) && c.aspS(k, s));
    const seesG = (a, b) => sg(a) === sg(b) || (P7.includes(a) && c.asp(a, b));
    const kr = k => KRURA.includes(k), sm = k => SAUMYA.includes(k);
    const ben = k => c.benefic(k), mal = k => c.malefic(k) || k === 'ra' || k === 'ke';
    const L1 = lord(1), LK = lord(K);
    const asta7 = k => P7.includes(k) && c.asta(k);
    const out = { type, K, facts: [], rules: [], timing: [], nasta: null };
    const add = (pol, name, phala, src, why, sens) => out.rules.push({ pol, name, why, phala, src: [].concat(src), sensitive: !!sens });

    // ---- the vinaṣṭa graha (Bhuvanadīpaka 10.67–69) ----
    const vin = k => {
      const why = [];
      if (P9.some(x => x !== k && kr(x) && sg(x) === sg(k) && g[x].vargas[9] === g[k].vargas[9])) why.push('ক্রূরের সঙ্গে একই নবাংশে');
      if (sm(k) && P7.some(x => kr(x) && c.asp(x, k))) why.push('ক্রূরের পূর্ণদৃষ্টিতে');
      if (k !== 'su' && sg(k) === sg('su')) why.push('রবির রাশিতে (রশ্মিহীন)');
      if (['ra', 'ke'].some(x => x !== k && sg(x) === sg(k) && Math.abs(((g[x].lon - g[k].lon + 540) % 360) - 180) < 12)) why.push('রাহু-কেতুর কাছে (ক্রূরাক্রান্ত)');
      return why;
    };
    // ---- strength of the lagna (Bhuvanadīpaka 29.137, Bṛhatparāśara 58.65) ----
    const lagnaStrong = P7.some(k => sm(k) && sees(k, L)) || sees(L1, L) || [1, 4, 7, 10].some(n => inH(n).some(sm));
    const shadL = [1, 2, 3, 9, 12, 30].map(n => LORD[T.lagna.vargas[n]]);
    const smV = shadL.filter(sm).length, krV = shadL.filter(kr).length;

    out.facts.push(`প্রশ্নলগ্ন ${RN[L]} (${MOV(L) ? 'চর' : FIX(L) ? 'স্থির' : 'দ্বিস্বভাব'}, ${L === 11 ? 'উভয়োদয়' : PRSTHA.includes(L) ? 'পৃষ্ঠোদয়' : 'শীর্ষোদয়'}); লগ্নেশ ${GN[L1]} ${ORDN[H(L1)]} ভাবে`);
    out.facts.push(`কার্যভাব ${ORDN[K]} (${RN[S(K)]}), কার্যেশ ${GN[LK]} ${ORDN[H(LK)]} ভাবে; চন্দ্র ${RN[sg('mo')]} — ${ORDN[H('mo')]} ভাবে, ${c.kshina ? 'ক্ষীণ' : 'পূর্ণ'}`);

    // ================= general rules — every question =================
    // Ṣaṭpañcāśikā 1.4
    { const benIn = inH(1).filter(ben), benV = ben(LORD[T.lagna.vargas[9]]), shir = !PRSTHA.includes(L) && L !== 11;
      const good = benIn.length || benV || shir, bad = inH(1).some(mal) || PRSTHA.includes(L);
      add(good && !bad ? 1 : bad && !good ? -1 : 0, 'লগ্নের প্রকৃতি', good && !bad ? 'কাজ সিদ্ধ হবে।' : bad && !good ? 'কাজ সিদ্ধ হবে না।' : 'কষ্টে সিদ্ধি (মিশ্র)।', 'spa 1.4',
        [benIn.length && `লগ্নে শুভ ${benIn.map(k => GN[k]).join(', ')}`, benV && 'লগ্নে শুভগ্রহের নবাংশ', shir && 'শীর্ষোদয় লগ্ন', inH(1).some(mal) && 'লগ্নে পাপ', PRSTHA.includes(L) && 'পৃষ্ঠোদয় লগ্ন'].filter(Boolean).join('; ')); }
    // Ṣaṭpañcāśikā 1.3 — the bhāva of the question
    { const s = S(K), up = sees(LK, s) || P7.some(k => ben(k) && sees(k, s)), dn = P9.some(k => mal(k) && sees(k, s));
      add(up && !dn ? 1 : dn && !up ? -1 : 0, `${ORDN[K]} ভাব (কার্যভাব)`, up && !dn ? 'এই ভাবের বৃদ্ধি।' : dn && !up ? 'এই ভাবের হানি।' : 'বৃদ্ধি ও হানি দুই লক্ষণই।', 'spa 1.3',
        `${sees(LK, s) ? 'নিজ অধিপতির দৃষ্টি/যোগ' : ''}${P7.filter(k => ben(k) && sees(k, s)).length ? `; শুভ ${P7.filter(k => ben(k) && sees(k, s)).map(k => GN[k]).join(', ')}` : ''}${dn ? `; পাপ ${P9.filter(k => mal(k) && sees(k, s)).map(k => GN[k]).join(', ')}` : ''}`.replace(/^; /, '')); }
    // Bhuvanadīpaka 9.60 — lagna lord and kārya lord
    { const moonOn = [L1, LK].some(k => k !== 'mo' && seesG('mo', k));
      const a = sees(L1, L) && sees(LK, S(K)), b = sees(L1, S(K)) && sees(LK, L), d = seesG(L1, LK) && seesG(LK, L1);
      if (a || b || d) add(moonOn ? 1 : 0, 'লগ্নেশ-কার্যেশের দৃষ্টি', moonOn ? 'চন্দ্রের দৃষ্টিও আছে — কার্যের পূর্ণ সিদ্ধি।' : 'যোগ আছে, কিন্তু চন্দ্রের দৃষ্টি নেই — পূর্ণ নয়।', 'bhd 9.s4.60',
        a ? 'লগ্নেশ লগ্নকে ও কার্যেশ কার্যভাবকে দেখে' : b ? 'লগ্নেশ কার্যভাবকে ও কার্যেশ লগ্নকে দেখে' : 'লগ্নেশ ও কার্যেশ পরস্পরকে দেখে'); }
    // Bhuvanadīpaka 9.63–66 — how much the lagna is seen
    { const sb = P7.filter(k => sm(k) && k !== L1 && sees(k, L)), lo = sees(L1, L), krS = P7.some(k => kr(k) && sees(k, L));
      let nm = null, part = '';
      if (sb.length >= 4 && lo && !krS) { nm = 'পূর্ণযোগ'; part = '২০/২০'; }
      else if (sb.length >= 2 && lo) { nm = 'ত্রিভাগোন যোগ'; part = '১৭/২০'; }
      else if (sb.length === 1 && lo) { nm = 'পাদোন যোগ'; part = '১৫/২০'; }
      else if (lo) { nm = 'অর্ধযোগ'; part = '১০/২০'; }
      else if (sb.length) { nm = 'পাদযোগ'; part = '৫/২০'; }
      add(['পূর্ণযোগ', 'ত্রিভাগোন যোগ', 'পাদোন যোগ'].includes(nm) ? 1 : nm ? 0 : -1, nm ? `লগ্নে দৃষ্টি — ${nm}` : 'লগ্নে লগ্নেশ বা শুভগ্রহের দৃষ্টি নেই', nm ? `কার্যসিদ্ধির মাত্রা ${part} বিংশোপক।` : 'কার্যসিদ্ধির বল নেই।', 'bhd 9.s5.63-66',
        `${lo ? 'লগ্নেশ লগ্নকে দেখে' : 'লগ্নেশ লগ্নকে দেখে না'}${sb.length ? `; সৌম্য ${sb.map(k => GN[k]).join(', ')}` : ''}${krS ? '; ক্রূরেরও দৃষ্টি' : ''}`); }
    // Bhuvanadīpaka 11.72–78 — four rājayogas
    { const h1 = H(L1), hk = H(LK), ty = h1 === K && hk === 1 ? 1 : h1 === 1 && hk === K ? 2 : h1 === 1 && hk === 1 ? 3 : h1 === K && hk === K ? 4 : 0;
      if (ty && K !== 1) { const mut = seesG(L1, LK) && seesG(LK, L1), mo = [L1, LK].some(k => k !== 'mo' && seesG('mo', k));
        add(1, `প্রশ্নের ${['', 'প্রথম', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ'][ty]} রাজযোগ`, mut && mo ? 'কার্যসিদ্ধি।' : mo ? 'অর্ধেক ফল (পরস্পর দৃষ্টি নেই)।' : 'এক-চতুর্থাংশ ফল (চন্দ্রের দৃষ্টি নেই)।', ['bhd 11.72', 'bhd 11.77-78'],
          `লগ্নেশ ${ORDN[h1]}, কার্যেশ ${ORDN[hk]} ভাবে`); } }
    // Bhuvanadīpaka 10.70–71 — vinaṣṭa lords
    for (const [k, nm] of [[L1, 'লগ্নেশ'], ...(K !== 1 && LK !== L1 ? [[LK, 'কার্যেশ']] : [])]) { const w = vin(k); if (w.length) add(-1, `${nm} ${GN[k]} বিনষ্ট`, nm === 'লগ্নেশ' ? 'প্রশ্নকর্তার পক্ষে অশুভ।' : 'সেই ভাবের ফল নষ্ট।', ['bhd 10.67-69', 'bhd 10.s1.70-71'], w.join('; ')); }
    // Bhuvanadīpaka 13.84
    if ([6, 12].includes(H(L1))) add(-1, `লগ্নেশ ${ORDN[H(L1)]} ভাবে`, H(L1) === 6 ? 'নিজেই নিজের শত্রু।' : 'সর্বদা ব্যয়।', 'bhd 13.84');
    if (H(L1) === 8) add(-1, 'লগ্নেশ অষ্টমে', 'সংকট।', 'bhd 13.84', '', true);
    // Bhuvanadīpaka 33.153–155 — same drekkāṇa in the kārya bhāva
    { const dk = k => Math.floor((g[k].lon % 30) / 10);
      if (K !== 1 && L1 !== LK && H(L1) === K && H(LK) === K && dk(L1) === dk(LK)) add(1, 'লগ্নেশ ও কার্যেশ কার্যভাবে একই দ্রেষ্কাণে', 'কাজ নিশ্চিত সিদ্ধ।', ['bhd 33.153-155']); }
    // Bhuvanadīpaka 33.156 — the vargas of the lagna
    if (smV !== krV) add(smV > krV ? 1 : -1, `লগ্নের ষড়্‌বর্গে ${smV > krV ? 'সৌম্য' : 'ক্রূর'} বেশি`, smV > krV ? 'অন্য বিচার ছাড়াই শুভ।' : 'অন্য বিচার ছাড়াই অশুভ।', 'bhd 33.156', `বর্গেশ: ${shadL.map(k => GN[k]).join(', ')}`);
    // Ṣaṭpañcāśikā 4.1
    { const kt = [1, 4, 5, 7, 9, 10], okB = P7.filter(ben).every(k => kt.includes(H(k))), okM = P9.filter(mal).every(k => ![1, 4, 7, 10, 8].includes(H(k)));
      if (okB && okM) add(1, 'শুভ কেন্দ্র-ত্রিকোণে, পাপ কেন্দ্র-অষ্টমের বাইরে', 'সর্বার্থসিদ্ধি।', 'spa 4.1');
      else if (P9.filter(mal).some(k => [1, 4, 7, 10, 8].includes(H(k))) && !P7.some(k => ben(k) && kt.includes(H(k)))) add(-1, 'পাপ কেন্দ্র/অষ্টমে, শুভ কেন্দ্র-ত্রিকোণে নেই', 'বিপরীত ফল।', 'spa 4.1'); }
    // Bhuvanadīpaka 13.86 — rumours
    if (type === 'gen') add([1, 4, 7, 10].some(n => inH(n).some(k => k === 'mo' || k === L1 || ben(k))) ? 1 : -1, 'শোনা কথা (জনশ্রুতি) সত্য কি', [1, 4, 7, 10].some(n => inH(n).some(k => k === 'mo' || k === L1 || ben(k))) ? 'সত্য।' : 'মিথ্যা।', 'bhd 13.86');
    // Bhuvanadīpaka 12.79 — when: the Moon's transit into the kārya bhāva
    { const tStart = T.jd; let when = null;
      for (let jd = tStart; jd < tStart + 30; jd += 1 / 12) { if (Math.floor(G8().lonAt(T, 'mo', jd) / 30) === S(K) && Math.floor(G8().lonAt(T, 'mo', jd - 1 / 12) / 30) !== S(K)) { when = jd; break; } }
      if (sg('mo') === S(K)) when = tStart;
      const x = when ? Jy().jdToLocal(when, T.tz.offset) : null;
      out.timing.push({ name: 'চন্দ্রের কার্যভাবে আসা', phala: x ? `${when === tStart ? 'চন্দ্র এখনই কার্যভাবে' : `চন্দ্র ${RN[S(K)]} রাশিতে আসবে ${bn(x.d)}/${bn(x.m)}/${bn(x.y)} ${bn(x.h)}:${bn(String(x.mi).padStart(2, '0'))}`} — লগ্নেশ-কার্যেশের যোগ থাকলে তখন পূর্ণ সিদ্ধি।` : '', src: ['bhd 12.79'] }); }
    // Bhuvanadīpaka 32.149 — months from the lagna lord's house
    out.timing.push({ name: 'মাসফল', phala: `লগ্নেশ ${ORDN[H(L1)]} ভাবে — ${bn(H(L1))} মাসে ফল সম্পূর্ণ।`, src: ['bhd 32.149'] });

    // ================= by question =================
    const T_ = (pol, name, phala, src, why, sens) => add(pol, name, phala, src, why, sens);
    if (type === 'lost') {
      const fixedL = FIX(L) || FIX(T.lagna.vargas[9]) || T.lagna.vargas[9] === L;
      T_(0, fixedL ? 'স্থির লগ্ন/নবাংশ বা বর্গোত্তম' : 'চর/দ্বিস্বভাব লগ্ন', fixedL ? 'জিনিস সেখানেই আছে; নিজের লোক নিয়েছে।' : 'জিনিস স্থান থেকে সরে গেছে।', 'spa 6.1');
      const dr = Math.floor((T.lagna.lon % 30) / 10);
      T_(0, `লগ্ন ${['প্রথম', 'মধ্য', 'শেষ'][dr]} দ্রেষ্কাণে`, `${['দরজার কাছে', 'ঘরের মাঝে', 'ঘরের শেষপ্রান্তে'][dr]}।`, 'spa 6.2');
      const quick = (H('mo') === 1 && !c.kshina) || (P7.some(k => ben(k) && H(k) === 1) && !PRSTHA.includes(L) && P7.some(k => ben(k) && sees(k, L))) || P7.some(k => ben(k) && H(k) === 11 && c.strong(k));
      T_(quick ? 1 : 0, quick ? 'শীঘ্র পাওয়ার যোগ' : 'শীঘ্র পাওয়ার যোগ নেই', quick ? 'হারানো জিনিস শীঘ্র পাওয়া যায়।' : 'শ্লোকের শীঘ্রপ্রাপ্তি-যোগ নেই।', ['spa 6.3', 'spa 1.5']);
      const kc = [1, 4, 7, 10].flatMap(n => inH(n).map(k => [k, n])).sort((a, b) => (c.strength(b[0]) || 0) - (c.strength(a[0]) || 0))[0];
      const DIR8 = Array.from({ length: 12 }, (_, i) => ['পূর্ব', 'দক্ষিণ', 'পশ্চিম', 'উত্তর'][i % 4]);   // Meṣa-Siṃha-Dhanu east, and so on
      const DIRK = { 1: 'পূর্ব', 10: 'দক্ষিণ', 7: 'পশ্চিম', 4: 'উত্তর' };
      T_(0, 'দিক', kc ? `কেন্দ্রস্থ ${GN[kc[0]]} — ${DIRK[kc[1]]} দিকে।` : `কেন্দ্রে গ্রহ নেই — লগ্নরাশি ${RN[L]} অনুযায়ী ${DIR8[L]} দিকে।`, 'spa 6.4', '', false);
      const p4 = inH(4).filter(k => P7.includes(k) || k === 'ra');
      const PLACE = { ve: 'জলাশয়', mo: 'জলাশয়', ju: 'দেবালয়', su: 'গোষ্ঠ (পশুর স্থান)', me: 'ইট-পাথরের স্তূপ', ma: 'রান্নাঘর বা আগুনের স্থান', sa: 'বাইরের ভূমি, খেত, জঙ্গল', ra: 'বাইরের ভূমি, খেত, জঙ্গল' };
      const p4s = p4.length ? p4 : P7.filter(k => c.aspS(k, S(4)));
      if (p4s.length) T_(0, 'কোথায় আছে', `${p4s.map(k => `${GN[k]} — ${PLACE[k]}`).join('; ')}।`, 'bhd 6.s12.38', `চতুর্থে ${p4.length ? 'আছে' : 'দেখছে'} ${p4s.map(k => GN[k]).join(', ')}`);
      const thief = LORD[T.lagna.vargas[3]];
      T_(0, 'বস্তু, চোর, কাল', `নবাংশ থেকে দ্রব্য (${RN[T.lagna.vargas[9]]}), দ্রেষ্কাণ থেকে চোর (দ্রেষ্কাণেশ ${GN[thief]}), রাশি থেকে কাল-দিক-দেশ, লগ্নেশ ${GN[L1]} থেকে চোরের জাতি ও চর্চা।`, 'spa 7.13');
    }
    if (type === 'travel') {
      const homeNow = inH(4).length > 0;
      T_(homeNow ? 1 : 0, homeNow ? 'চতুর্থে গ্রহ' : 'চতুর্থ শূন্য', homeNow ? 'প্রবাসী ঘরে ফিরে এসেছে।' : 'লগ্ন থেকে চ্যুতি, চতুর্থ থেকে বৃদ্ধি, দশম থেকে প্রবাস, সপ্তম থেকে ফেরা — দেখুন।', 'spa 1.2');
      if (MOV(L)) { const b = inH(1).filter(ben), m = inH(1).filter(mal); if (b.length || m.length) T_(b.length && !m.length ? 1 : m.length && !b.length ? -1 : 0, 'চর লগ্নে গ্রহ', b.length && !m.length ? 'যাত্রাকারীর শুভ।' : m.length && !b.length ? 'যাত্রাকারীর অশুভ।' : 'মিশ্র।', 'spa 2.5'); }
      if (FIX(L)) T_(1, 'স্থির লগ্ন', 'যাত্রা শুভ (বলী পাপ থাকলেও)।', 'spa 2.5');
      const go = ['su', 'sa', 'me', 've'].filter(k => H(k) === 1 && MOV(L));
      if (go.length) T_(go.some(k => g[k].vakri) ? -1 : 1, `চর লগ্নে ${go.map(k => GN[k]).join(', ')}`, go.some(k => g[k].vakri) ? 'বক্রী — যাত্রা হবে না।' : 'শীঘ্র যাত্রা।', 'spa 2.9');
      if (FIX(L) && ['ju', 'sa'].some(k => sees(k, L))) T_(-1, 'স্থির লগ্নে বৃহস্পতি/শনির দৃষ্টি', 'যাওয়া-আসা হবে না।', 'spa 2.10');
      if ([5, 2, 3].some(n => inH(n).length)) T_(1, '২, ৩ বা ৫-এ গ্রহ', `দূরগতের আগমন${[5, 2, 3].some(n => inH(n).some(k => k === 'ju' || k === 've')) ? ' — বৃহস্পতি/শুক্রে শীঘ্র' : ''}।`, 'spa 5.1');
      if (([6, 7].some(n => inH(n).length) && [1, 4, 7, 10].includes(H('ju'))) || [5, 9].some(n => inH(n).some(k => k === 'me' || k === 've'))) T_(1, 'প্রবাসীর আগমন-যোগ', 'প্রবাসী ফিরবে।', 'spa 5.2');
      if (H('mo') === 8 && ![1, 4, 7, 10].some(n => inH(n).some(mal))) T_(1, 'অষ্টমে চন্দ্র, কেন্দ্রে পাপ নেই', `প্রবাসী সুখে ফিরবে${[1, 4, 7, 10].some(n => inH(n).some(ben)) ? ', লাভসহ' : ''}।`, 'spa 5.3');
      if (([4, 10].some(n => inH(n).some(sm)))) T_(-1, '৪/১০-এ সৌম্য', 'পথিকের যাত্রা হবে না।', 'bhd 25.110');
      else if ([4, 10].some(n => inH(n).some(kr))) T_(1, '৪/১০-এ ক্রূর', 'যাত্রা হবে।', 'bhd 25.110');
      if (MOV(L) && MOV(T.lagna.vargas[9]) && H('mo') === 4) T_(1, 'চর লগ্ন ও নবাংশ, চতুর্থে চন্দ্র', 'প্রবাসী ঘরে ফিরে এসেছে।', 'bhd 25.114');
      if (H('mo') === 7 && (g[lord(9)].lon % 30) >= 15) T_(0, 'সপ্তমে চন্দ্র, নবমেশ রাশির উত্তরার্ধে', 'পথিক পথে আছে।', 'bhd 25.113');
      if (PRSTHA.includes(L) && P9.some(k => mal(k) && c.aspS(k, L)) || P9.some(k => mal(k) && [3, 6, 1, 4, 7, 10].includes(H(k)) && !P7.some(b => ben(b) && c.asp(b, k)))) T_(-1, 'পাপের যোগে প্রবাসীর বিপদ', 'বধ-বন্ধন বা লুণ্ঠনের আশঙ্কা।', 'spa 5.4', '', true);
      if (inH(1).some(kr)) T_(1, 'লগ্নে ক্রূর (দীপ্ত প্রশ্ন)', 'প্রবাসী নিহত বা বন্দী হয়নি — কুশলে।', 'bhd 24.107', '', true);
      else if ([7, 8].some(n => inH(n).some(kr))) T_(-1, '৭/৮-এ ক্রূর (দীপ্ত প্রশ্ন)', 'প্রবাসী বন্দী বা আহত।', 'bhd 24.108', '', true);
      // when
      const st = P7.slice().sort((a, b) => (c.strength(b) || 0) - (c.strength(a) || 0))[0], nv = g[st].vargas[9], m = H(st) * (MOV(nv) ? 1 : FIX(nv) ? 2 : 3);
      out.timing.push({ name: 'ফেরার কাল', phala: `সবচেয়ে বলী ${GN[st]} লগ্ন থেকে ${ORDN[H(st)]} ঘরে, ${MOV(nv) ? 'চর' : FIX(nv) ? 'স্থির' : 'দ্বিস্বভাব'} নবাংশে — ${bn(m)} মাসে।`, src: ['spa 2.14'] });
      const first = [2, 3, 5].map(n => [n, inH(n)]).find(x => x[1].length);
      if (first) out.timing.push({ name: 'আগমনের দিন', phala: `লগ্ন থেকে ${ORDN[first[0]]} ঘরে ${first[1].map(k => GN[k]).join(', ')} — ১২ × ${bn(first[0])} = ${bn(12 * first[0])} দিনে${first[1].some(k => g[k].vakri) ? '; বক্রী গ্রহে ফিরে আসা' : ''}।`, src: ['spa 5.5'] });
      out.timing.push({ name: 'অন্য আচার্যের মত', phala: `যাত্রাকারীর লগ্ন থেকে সপ্তমেশ ${GN[lord(7)]} যখন বক্রী হবে, তখন ফেরা।`, src: ['spa 2.16'] });
    }
    if (type === 'enemy') {
      if (FIX(L)) T_(0, 'স্থির লগ্ন', 'যা আছে তাই থাকবে — শত্রুর আসা-যাওয়া নয়, পরাভবও নয়।', 'spa 2.1');
      if (MOV(L)) T_(0, 'চর লগ্ন', 'স্থির লগ্নের বিপরীত — পরিবর্তন হবে।', 'spa 2.2');
      if (P9.some(k => mal(k) && [5, 6].includes(H(k)))) T_(1, '৫/৬-এ পাপ', 'শত্রু পথ থেকে ফিরে যায়।', 'spa 2.3');
      if (inH(4).some(mal)) T_(1, 'চতুর্থে পাপ', 'এসে পড়া শত্রুও পরাজিত হয়ে ফেরে।', 'spa 2.3');
      if ([11, 7, 10, 3].includes(S(4))) T_(1, `চতুর্থে ${RN[S(4)]}`, 'শত্রুর পরাজয়।', 'spa 2.4');
      if (MOV(L) && FIX(sg('mo'))) T_(-1, 'চর লগ্ন, স্থির রাশিতে চন্দ্র', 'শত্রু আসবে।', 'spa 2.6');
      if (FIX(L) && DUAL(sg('mo'))) T_(1, 'স্থির লগ্ন, দ্বিস্বভাবে চন্দ্র', 'বহুদূর এসেও শত্রু ফিরে যায়।', 'spa 2.7');
      if (DUAL(L) && MOV(sg('mo'))) T_(1, 'দ্বিস্বভাব লগ্ন, চর রাশিতে চন্দ্র', 'শত্রু অর্ধেক পথ এসে ফেরে।', 'spa 2.8');
      if (['su', 'mo'].every(k => H(k) === 4)) T_(1, 'চতুর্থে রবি-চন্দ্র', 'শত্রুসেনা আসে না।', 'spa 2.11');
      if (['me', 'ju', 've'].some(k => H(k) === 4)) T_(-1, 'চতুর্থে বুধ/বৃহস্পতি/শুক্র', 'শত্রু শীঘ্র আসে।', 'spa 2.11');
      if ([0, 8, 4, 1].includes(L) || [0, 8, 4, 1].includes(S(4))) T_(1, 'মেষ/ধনু/সিংহ/বৃষ লগ্নে বা চতুর্থে', 'শত্রু ফিরে যায়।', 'spa 2.12');
      if ([10, 1, 7].some(n => inH(n).some(ben))) T_(1, '১০, ১, ৭-এ শুভ', 'স্থায়ী পক্ষের (প্রশ্নকর্তার) জয়।', 'spa 3.1');
      if (inH(9).some(k => k === 'ma' || k === 'sa')) T_(-1, 'নবমে মঙ্গল/শনি', 'পরাজয়।', 'spa 3.1');
      if (inH(9).some(k => ['me', 'ju', 've'].includes(k))) T_(1, 'নবমে বুধ/বৃহস্পতি/শুক্র', 'জয়।', 'spa 3.1');
      if ((NARA.includes(L) && inH(1).some(ben)) || [11, 12].some(n => inH(n).some(ben))) T_(1, 'সন্ধির যোগ', 'শীঘ্র সন্ধি।', 'spa 3.3');
      if (P9.some(k => mal(k) && DUAL(sg(k)))) T_(-1, 'দ্বিস্বভাবে পাপ', 'বিরোধ চলবে।', 'spa 3.3');
      if (inH(1).some(kr)) { const k = inH(1).find(kr), w = c.dig(k).nica || c.asta(k); T_(w ? -1 : 1, 'লগ্নে ক্রূর (বিবাদ)', w ? 'ক্রূর নীচ/অস্ত — বাদী জিততে পারে না।' : 'বাদীর (প্রশ্নকর্তার) জয়।', ['bhd 22.99', 'bhd 28.122']); }
      if (P7.some(k => kr(k) && c.aspS(k, L))) T_(-1, 'লগ্নে ক্রূরের দৃষ্টি', 'পরাজয়।', 'bhd 28.122');
      if (inH(1).some(kr) && inH(7).some(kr)) T_(0, 'লগ্ন ও সপ্তম দুই দিকেই ক্রূর', 'কলহ থামবে না; শেষে বলী পক্ষ জেতে।', 'bhd 22.100');
    }
    if (type === 'disease') {
      if (P7.some(k => ben(k) && P7.some(b => ben(b) && c.asp(b, k)) && [1, 7, 8, 5].includes(H(k))) && [3, 6, 10, 11].includes(H('mo'))) T_(1, 'শুভগ্রহ শুভদৃষ্ট ১/৭/৮/৫-এ, চন্দ্র ৩/৬/১০/১১-এ', 'রোগীর শুভ।', 'spa 4.5', '', true);
      const goodH = [3, 5, 7, 6, 9, 11], bh = P7.filter(k => ben(k) && goodH.includes(H(k)) && !c.dig(k).nica && !c.dig(k).enemy);
      if (bh.length) T_(1, `৩/৫/৬/৭/৯/১১-এ শুভ ${bh.map(k => GN[k]).join(', ')}`, 'রোগশান্তি।', 'bphs 58.49', '', true);
      const mh = P9.filter(k => mal(k) && goodH.includes(H(k)) && !(P7.includes(k) && (c.dig(k).sva || c.dig(k).ucca || c.dig(k).friend)));
      if (mh.length) T_(-1, `সেই স্থানে পাপ ${mh.map(k => GN[k]).join(', ')}`, 'কষ্ট বাড়ে।', 'bphs 58.50', '', true);
      if (H('mo') !== undefined && [1, 6, 8].includes(H('mo')) && c.kshina && P9.some(k => kr(k) && (seesG(k, 'mo')))) T_(-1, 'দুর্বল চন্দ্র ১/৬/৮-এ ক্রূরবিদ্ধ', 'কষ্ট বাড়ে।', 'bhd 23.105', '', true);
      const sev = ([7, 12, 2].every(n => inH(n).some(kr)) && [1, 8, 6].includes(H('mo'))) || (P9.some(k => kr(k) && sg(k) === (sg('mo') + 1) % 12) && P9.some(k => kr(k) && sg(k) === (sg('mo') + 11) % 12)) || (H('su') === 1 && H('mo') === 7);
      if (sev) T_(-1, 'গুরুতর যোগ', 'শ্লোকমতে রোগীর পক্ষে অত্যন্ত অশুভ।', ['bhd 26.115-116'], '', true);
      const d22 = Jy().varga(((T.lagna.lon + 210) % 360), 3);
      if (sg(L1) === d22 && Math.floor((g[L1].lon % 30) / 10) === Math.floor((T.lagna.lon % 30) / 10)) T_(-1, 'লগ্নেশ ২২তম দ্রেষ্কাণে', 'শ্লোকমতে রোগীর পক্ষে অত্যন্ত অশুভ।', 'bhd 33.150', '', true);
      const dk = k => Math.floor((g[k].lon % 30) / 10);
      if (L1 !== lord(8) && H(L1) === 1 && H(lord(8)) === 1 && dk(L1) === dk(lord(8))) T_(1, 'লগ্নেশ ও অষ্টমেশ লগ্নে একই দ্রেষ্কাণে', 'রোগমুক্তি।', 'bhd 33.151', '', true);
    }
    if (type === 'marriage') {
      if ([3, 5, 7, 11, 6].includes(H('mo')) && ['ju', 'su', 'me'].some(k => seesG(k, 'mo')) || [1, 4, 5, 7, 9, 10].some(n => inH(n).some(ben))) T_(1, 'বিবাহের যোগ', 'বিবাহ হবে।', 'spa 7.2');
      else T_(-1, 'বিবাহের যোগ নেই', 'শ্লোকের বিবাহ-যোগ মেলেনি।', 'spa 7.2');
      const p7 = inH(7).filter(k => P7.includes(k));
      if (p7.length) { const SP = { su: 'অন্যের স্ত্রী', ve: 'অন্যের স্ত্রী', ma: 'অন্যের স্ত্রী', ju: 'নিজ স্ত্রী', me: 'বেশ্যা', mo: 'চন্দ্রের অবস্থার মতো বয়স', sa: 'অন্ত্যজ নারী' }; T_(0, 'সপ্তমে গ্রহ', p7.map(k => `${GN[k]} — ${SP[k]}`).join('; ') + '।', 'spa 7.10'); }
      const s4 = inH(4).some(sm) || P7.some(k => sm(k) && c.aspS(k, S(4))), s7 = inH(7).some(sm), k4 = inH(4).some(kr) || P7.some(k => kr(k) && c.aspS(k, S(4))), k7 = inH(7).some(kr);
      T_(s7 || (s4 && !k4) ? 1 : k4 && k7 ? -1 : 0, '৪ ও ৭-এ সৌম্য/ক্রূর', s4 && s7 ? 'প্রণয়িনী ও বিবাহিতা দুই-ই।' : k4 && k7 ? 'কোনো স্ত্রীলাভ নেই।' : s7 ? 'ধর্মপত্নী লাভ।' : k4 ? 'বিবাহিতা স্ত্রী, প্রথমে সুখদায়িকা নয়।' : s4 ? 'প্রণয়িনী।' : 'স্পষ্ট লক্ষণ নেই।', ['bhd 18.91-92', 'bhd 18.94']);
    }
    if (type === 'child') {
      if (!sees(lord(5), S(5)) && inH(5).some(kr)) T_(-1, 'পঞ্চমেশ পঞ্চমকে দেখে না, পঞ্চমে ক্রূর', 'গর্ভচ্যুতির আশঙ্কা।', 'bhd 14.87', '', true);
      if (sees(lord(5), S(5)) && !vin(lord(5)).length) T_(1, 'অবিনষ্ট পঞ্চমেশ পঞ্চমকে দেখে', 'তখনই প্রসব।', 'bhd 15.88');
      const pairs = Array.from({ length: 12 }, (_, s) => P9.filter(k => sg(k) === s).length === 2).filter(Boolean).length;
      if (pairs >= 4) T_(0, 'চার ঘরে দুটি করে গ্রহ', 'যমজ সন্তান।', 'bhd 16.89');
      T_(0, 'গর্ভের মাস', `শুক্র লগ্ন থেকে ${ORDN[H('ve')]} ঘরে — ${bn(H('ve'))} মাস পূর্ণ।`, 'bhd 17.90');
      T_(0, 'পুত্র না কন্যা', ODD_H(H('sa')) ? 'শনি বিষম স্থানে — পুত্র।' : 'শনি সম স্থানে — কন্যা।', 'spa 7.1');
      const male = ['su', 'ma', 'ju'], fem = ['mo', 've'];
      T_(0, 'পুত্র না কন্যা (অন্য নিয়ম)', L % 2 === 0 && P7.some(k => male.includes(k) && sees(k, L)) ? 'পুরুষ রাশি লগ্নে পুরুষগ্রহের দৃষ্টি — পুত্র।' : L % 2 === 1 && P7.some(k => fem.includes(k) && sees(k, L)) ? 'সম রাশি লগ্নে স্ত্রীগ্রহের দৃষ্টি — কন্যা।' : 'স্পষ্ট নয়।', 'spa 7.5');
      if (L1 !== lord(5) && H(L1) === 5 && H(lord(5)) === 5 && Math.floor((g[L1].lon % 30) / 10) === Math.floor((g[lord(5)].lon % 30) / 10)) T_(1, 'লগ্নেশ ও পঞ্চমেশ পঞ্চমে একই দ্রেষ্কাণে', 'পুত্রলাভ।', 'bhd 33.154');
    }
    if (type === 'trade') {
      const l11 = lord(11);
      if (L1 === l11 || seesG(L1, l11) || seesG(l11, L1)) T_(seesG('mo', l11) || c.aspS('mo', S(11)) ? 1 : 0, 'লগ্নেশ (গ্রহীতা) ও লাভেশের (দাতা) যোগ', seesG('mo', l11) || c.aspS('mo', S(11)) ? 'চন্দ্রের দৃষ্টিও আছে — পরম লাভ।' : 'চন্দ্রের দৃষ্টি নেই — যোগ নিষ্ফল।', ['bhd 12.80-81']);
      T_(lagnaStrong ? 1 : -1, lagnaStrong ? 'লগ্ন সবল' : 'লগ্ন দুর্বল', lagnaStrong ? 'কেনা জিনিসে লাভ; জিনিস সস্তা থাকবে।' : 'কেনায় লাভ নয়; জিনিস দামি হবে।', ['bhd 29.128', 'bhd 29.136-137']);
      const s11 = P7.some(k => sm(k) && sees(k, S(11))) || sees(l11, S(11));
      T_(s11 ? 1 : 0, s11 ? 'একাদশ বলবান' : 'একাদশ বলহীন', s11 ? 'বিক্রি করা উচিত — লাভ হবে।' : 'বিক্রিতে লাভের যোগ নেই।', 'bhd 29.129');
      if (L1 !== l11 && H(L1) === 11 && H(l11) === 11 && Math.floor((g[L1].lon % 30) / 10) === Math.floor((g[l11].lon % 30) / 10)) T_(1, 'লগ্নেশ ও লাভেশ একাদশে একই দ্রেষ্কাণে', 'নিশ্চিত লাভ।', 'bhd 33.153');
      if (P7.some(k => ben(k) && c.aspS(k, S(9)))) T_(1, 'নবম শুভদৃষ্ট', 'অপ্রত্যাশিত লাভ (অন্য লাভযোগ না থাকলে)।', 'bhd 23.103');
      if (inH(12).some(kr)) T_(-1, 'দ্বাদশে ক্রূর', 'চোর, রাজদণ্ড বা আগুনে ধনহানি।', 'bhd 23.106');
    }
    if (type === 'rain') {
      const sv = ['ve', 'sa'].filter(k => [7].includes(c.hs(sg(k), sg('mo'))) || [7].includes(c.hs(sg(k), sg('su'))) || [4, 8, 2, 3].includes(H(k)));
      if (sv.length) T_(1, `শুক্র/শনির অবস্থান (${sv.map(k => GN[k]).join(', ')})`, 'বর্ষাকালে বৃষ্টি।', 'spa 7.3');
      const sukla = c.elong < 180;
      if ((sukla && P7.some(k => ben(k) && WATER.includes(sg(k)) && [3, 2, 1, 4, 7, 10].includes(H(k)))) || (WATER.includes(L) && H('mo') === 1)) T_(1, 'জলরাশিতে শুভ/চন্দ্র', 'বৃষ্টি হবে।', 'spa 7.4');
      if (inH(10).filter(sm).length >= 2) T_(1, 'দশমে দুই শুভ', 'বৃষ্টি।', 'bhd 21.97');
      if (inH(1).filter(sm).length >= 3) T_(1, 'লগ্নে তিন শুভ', 'প্রবল বৃষ্টি।', 'bhd 21.97');
      if (!out.rules.some(r => r.src.some(s => /spa 7\.[34]|bhd 21/.test(s)))) T_(-1, 'বৃষ্টির যোগ নেই', 'শ্লোকের বৃষ্টি-যোগ মেলেনি।', ['spa 7.3-4', 'bhd 21.97']);
    }
    if (type === 'thought') {
      const nIdx = Math.floor((T.lagna.lon % 30) / (10 / 3)) % 3, odd = L % 2 === 0;
      const cat = (odd ? ['ধাতু', 'মূল', 'জীব'] : ['জীব', 'মূল', 'ধাতু'])[nIdx];
      T_(0, 'চিন্তার বিষয় (নবাংশ থেকে)', `${cat}-চিন্তা।`, 'spa 1.7', `লগ্ন ${odd ? 'বিষম' : 'সম'} রাশির ${ORDN[Math.floor((T.lagna.lon % 30) / (10 / 3)) + 1]} নবাংশে`);
      const own = P7.filter(k => LORD[g[k].vargas[9]] === k && [1, 5, 9].includes(H(k)));
      if (own.length) T_(0, 'নিজ নবাংশে গ্রহ লগ্ন/ত্রিকোণে', 'ধাতু-চিন্তা।', 'spa 1.6', own.map(k => GN[k]).join(', '));
      const pl = inH(1).filter(k => P7.includes(k)), WHO = { 1: 'নিজের মতো কারও', 3: 'ভাই', 4: 'মা বা বোন', 6: 'শত্রু', 7: 'স্ত্রী', 9: 'ধার্মিক কেউ', 10: 'গুরু' };
      const st = P7.slice().sort((a, b) => (c.strength(b) || 0) - (c.strength(a) || 0))[0];
      T_(0, 'কাকে নিয়ে চিন্তা', WHO[H(st)] ? `বলী ${GN[st]} ${ORDN[H(st)]} ঘরে — ${WHO[H(st)]} চিন্তা।` : `বলী ${GN[st]} ${ORDN[H(st)]} ঘরে।`, 'spa 7.7', pl.length ? `লগ্নে ${pl.map(k => GN[k]).join(', ')}` : '');
      const DHATU = { ve: 'রুপো', mo: 'রুপো', me: 'সোনা', ju: 'রত্নখচিত সোনা', su: 'মুক্তা', ma: 'টিন/সীসা', sa: 'লোহা', ra: 'হাড়' };
      if (cat === 'ধাতু') T_(0, 'কোন ধাতু', `লগ্নেশ ${GN[L1]} — ${DHATU[L1]}।`, 'bhd 6.s11.36');
    }
    // tally
    const vis = out.rules.filter(r => !r.sensitive || opt.showSens);
    out.tally = { plus: vis.filter(r => r.pol > 0).length, minus: vis.filter(r => r.pol < 0).length, hidden: out.rules.length - vis.length };

    // ================= naṣṭajātaka =================
    if (opt.nasta) out.nasta = nasta(T, c, opt);
    // ================= Praśnaśiromaṇi, saṃkṣepādhyāya (ps 1.9–1.26) — a second reading, kept apart =================
    //   Itthaśāla and kambūla (1.11, 1.23–24) are taken as Tājikanīlakaṇṭhī defines them (engine/tajika.js).
    { const ps = out.ps = [], P = (pol, name, phala, src, why) => ps.push({ pol, name, why, phala, src: [].concat(src) });
      const SK = S(K), dk = k => Math.floor((g[k].lon % 30) / 10), asta = k => P7.includes(k) && c.asta(k), vn = k => vin(k).length > 0;
      const papaOn = k => P9.some(x => x !== k && mal(x) && seesG(x, k));
      if (K !== 1 && L1 !== LK) {
        const y9 = (H(L1) === 1 && H(LK) === 1) ? 'দুজনেই লগ্নে' : (H(L1) === K && H(LK) === K) ? 'দুজনেই কার্যভাবে' : (sg(L1) === sg(LK) && dk(L1) === dk(LK)) ? 'দুজনে একই দ্রেষ্কাণে' : null;
        if (y9) P(1, 'লগ্নেশ-কার্যেশের একত্র স্থিতি', 'কার্যসিদ্ধি।', 'ps 1.9', `লগ্নেশ ${GN[L1]}, কার্যেশ ${GN[LK]} — ${y9}`);
        const a10 = sees(L1, L) && sees(L1, SK) && seesG(L1, LK), b10 = sees(LK, SK) && sees(LK, L) && seesG(LK, L1);
        if (a10 && b10) P(1, 'লগ্নেশ ও কার্যেশ পরস্পর এবং দুই ভাবকে দেখে', 'কার্যসিদ্ধি।', 'ps 1.10');
        if (!c.kshina && !papaOn('mo') && seesG('mo', L1) && seesG('mo', LK)) P(1, 'পাপমুক্ত পূর্ণ চন্দ্র লগ্নেশ ও কার্যেশকে দেখে', 'নিশ্চয়ই সকল কার্যসিদ্ধি।', 'ps 1.10');
        if (seesG(L1, LK) && seesG(LK, L1) && !(a10 && b10)) P(0, 'লগ্নেশ-কার্যেশের পরস্পর দৃষ্টি', 'অর্ধেক ইষ্টফল।', 'ps 1.11');
        const t19 = H(L1) === 1 && H(LK) === K ? 'নিজ নিজ ভাবে' : H(L1) === K && H(LK) === 1 ? 'স্থান-বিনিময়ে' : null;
        if (t19 || y9 === 'দুজনেই লগ্নে' || y9 === 'দুজনেই কার্যভাবে') {
          const mo = [L1, LK].every(k => k === 'mo' || seesG('mo', k)), ob = P7.filter(k => ben(k) && k !== 'mo' && [L1, LK].every(x => x === k || seesG(k, x)));
          P(1, 'লগ্নেশ-কার্যেশের ভাবস্থিতি', mo ? 'চন্দ্রের দৃষ্টিও আছে — অত্যন্ত উত্তম কার্যসিদ্ধি।' : ob.length ? `চন্দ্রের দৃষ্টি নেই, শুভ ${ob.map(k => GN[k]).join(', ')}-এর আছে — ইষ্টের বদলে অন্য কোনো কাজ সিদ্ধ হবে।` : 'বাঞ্ছিত কার্যসিদ্ধি।', ['ps 1.19', 'ps 1.20'], t19 || y9);
        }
      }
      if (sees(LK, SK) && !P9.some(k => mal(k) && sees(k, SK))) P(1, 'কার্যভাব নিজ অধিপতির দৃষ্টিতে, পাপদৃষ্টিহীন', 'ইষ্টকার্য সিদ্ধ।', 'ps 1.11');
      { const sb = [L, SK].map(s => P7.filter(k => ben(k) && sees(k, s))), own = [sees(L1, L), sees(LK, SK)];
        const best = [0, 1].map(i => sb[i].length >= 4 ? 4 : sb[i].length >= 2 && own[i] ? 3 : sb[i].length === 1 && own[i] ? 2 : 0), i = best[0] >= best[1] ? 0 : 1;
        if (best[i]) P(1, `${i ? 'কার্যভাবে' : 'লগ্নে'} শুভগ্রহের দৃষ্টি`, { 4: 'সমগ্র কার্যসিদ্ধি।', 3: 'তিন-চতুর্থাংশ ফল।', 2: 'অর্ধেক শুভ ফল।' }[best[i]], 'ps 1.12', `${sb[i].map(k => GN[k]).join(', ')}${own[i] ? ' এবং ভাবের নিজ অধিপতি' : ''}`); }
      if (K !== 1 && inH(K).some(ben) && sees(L1, SK)) P(1, 'কার্যভাবে শুভগ্রহ, লগ্নেশের দৃষ্টি', 'এক-চতুর্থাংশ ফল।', 'ps 1.13');
      { const bad = [L1, LK].filter((k, i, a) => a.indexOf(k) === i && (asta(k) || vn(k)));
        if (bad.length) P(-1, `${bad.map(k => GN[k]).join(', ')} ${bad.every(asta) ? 'অস্ত' : 'অস্ত বা বিনষ্ট'}`, 'লগ্নেশ-কার্যেশ উদিত ও অবিনষ্ট হলে তবেই পূর্ণ সিদ্ধি — এখানে তা নেই।', 'ps 1.13', bad.map(k => `${GN[k]}: ${asta(k) ? 'অস্ত' : vin(k).join(', ')}`).join('; '));
        else P(0, 'লগ্নেশ ও কার্যেশ উদিত, অবিনষ্ট', 'বলবান হলে পূর্ণ কার্যসিদ্ধি (বল আলাদা দেখতে হবে)।', 'ps 1.13'); }
      { const n = (L - sg('su') + 12) % 12 + 1; P(n % 2 ? 1 : -1, `সূর্যের রাশি থেকে লগ্ন ${bn(n)}-তম`, n % 2 ? 'সম্পৎ — কাজের শুরুতে শুভ।' : 'বিপৎ — কাজের শুরুতে অশুভ।', 'ps 1.17', 'গণনায় পর্যায়ক্রমে সম্পৎ-বিপৎ (প্রথমটি সম্পৎ ধরে)'); }
      { const cu = H('mo') === 1 && [1, 4, 7, 10].includes(H('sa')) && asta('me') && seesG('ma', 'mo') && seesG('me', 'mo');
        const sar = inH(1).some(ben) || sg('mo') === sg('ju');
        P(cu ? -1 : sar ? 1 : 0, 'প্রশ্নকর্তার স্বভাব', cu ? 'কুটিল।' : sar ? 'সরল।' : 'লগ্নে শুভগ্রহ নেই — সরল নয়।', ['ps 1.21', 'ps 1.22'], cu ? 'লগ্নে চন্দ্র, কেন্দ্রে শনি, বুধ অস্ত, চন্দ্রে মঙ্গল-বুধের দৃষ্টি' : sar ? (inH(1).some(ben) ? 'লগ্নে শুভগ্রহ' : 'চন্দ্র-বৃহস্পতি এক রাশিতে') : ''); }
      { const t = s => MOV(s) ? 0 : FIX(s) ? 1 : 2, a = t(L), b = t(sg('mo'));
        if (a === b) P(0, `লগ্ন ও চন্দ্র দুই-ই ${['চর', 'স্থির', 'দ্বিস্বভাব'][a]} রাশিতে`, ['বিপরীত ফল — প্রবাসী যাত্রা করেছে ইত্যাদি; চর কাজ সিদ্ধ।', 'সে মরেনি, বন্দী হয়নি, আসেনি, স্থান ছাড়েনি; স্থির কাজ সিদ্ধ।', `মিশ্র ফল${P7.some(k => ben(k) && sees(k, L)) ? '; শুভদৃষ্টি আছে বলে শুভ' : ''}।`][a], 'ps 1.25'); }
      { const kb = P7.filter(k => ben(k) && [1, 4, 5, 7, 9, 10, 11].includes(H(k))), pm = P9.filter(mal), ok = pm.filter(k => [3, 6, 11].includes(H(k))), pl = P9.some(k => mal(k) && sees(k, L));
        if (kb.length) P(1, 'কেন্দ্র-ত্রিকোণ-আয়ে শুভগ্রহ', 'কার্যসিদ্ধি।', 'ps 1.26', kb.map(k => `${GN[k]} ${ORDN[H(k)]}`).join(', '));
        if (ok.length) P(1, 'পাপগ্রহ ৩/৬/১১-এ', 'শুভকারক।', 'ps 1.26', ok.map(k => `${GN[k]} ${ORDN[H(k)]}`).join(', '));
        if (pl) P(-1, 'লগ্নে পাপগ্রহের দৃষ্টি', 'অশুভ ফল।', 'ps 1.26'); }
      // itthaśāla and kambūla (Tājikanīlakaṇṭhī 1.77–1.81, 2.4–2.6, 2.22–2.25)
      { const Tj = TJ(), KN = { purna: 'পূর্ণ', vartamana: 'বর্তমান', bhavishya: 'ভবিষ্যৎ' }, dS = x => x.days !== null && x.days < 400 ? ` — প্রায় ${bn(Math.max(1, Math.round(x.days)))} দিনে পূর্ণ হবে` : '';
        const itDesc = x => `${GN[x.fast]} (দ্রুত) → ${GN[x.slow]}, ${x.asp === 'mitra' ? 'মিত্রদৃষ্টি' : 'শত্রুদৃষ্টি'}, অংশান্তর ${bn(x.d.toFixed(1))}° (দীপ্তাংশ ${bn(x.orb)})`;
        if (K !== 1 && L1 !== LK && Tj.DIPTA[L1] && Tj.DIPTA[LK]) {
          const it = Tj.itthasala(T, L1, LK);
          if (it && it.kind) P(1, `লগ্নেশ-কার্যেশের ${KN[it.kind]} ইত্থশাল`, it.kind === 'purna' ? 'কার্যসিদ্ধি হয়ে গেছে বা হচ্ছে।' : it.kind === 'vartamana' ? `কার্যসিদ্ধি হবে — যোগ পূর্ণ হওয়ার দিনেই নিশ্চিত${dS(it)}।` : `কার্যসিদ্ধি ভবিষ্যতে${dS(it)}।`, ['ps 1.24', 'tn 2.4', 'tn 2.6'], itDesc(it));
          else if (it && it.isharafa) P(-1, 'লগ্নেশ-কার্যেশের ঈশরাফ (বিচ্ছেদ)', 'যোগ কেটে যাচ্ছে — কার্য সিদ্ধ হয় না।', ['tn 2.3'], `${GN[it.fast]} ${GN[it.slow]}-কে ছাড়িয়ে গেছে, অংশান্তর ${bn(it.d.toFixed(1))}°`);
          else P(0, 'লগ্নেশ-কার্যেশের ইত্থশাল নেই', it && !it.asp ? 'দুজনের রাশি পরস্পর ২/১২ বা ৬/৮ — তাজিক দৃষ্টিই নেই।' : 'দৃষ্টি আছে, কিন্তু দীপ্তাংশের মধ্যে মিলন নেই।', ['ps 1.24', 'tn 2.4']);
          const kb = Tj.kambula(T, L1, LK);
          if (kb) P(1, `${kb.name} কম্বূল`, 'চন্দ্রের সঙ্গে কম্বূল — সর্বকার্য সিদ্ধ।', ['ps 1.11', 'tn 2.22', 'tn 2.23'], `চন্দ্রের ইত্থশাল ${kb.with.map(x => GN[x.k]).join(' ও ')}-এর সঙ্গে; চন্দ্র ${Tj.AN[kb.mo]}, সঙ্গী ${Tj.AN[kb.part]}${kb.grade === 'derived' ? ' (চন্দ্র উত্তম না হলে নীলকণ্ঠী ২.২৪–২৫-এর ধারায় নাম)' : ''}`);
        }
        { const l7 = lord(7), tgt = [L1, l7].filter((k, i, a) => a.indexOf(k) === i && Tj.DIPTA[k]);
          const hit = ['mo', 'ju'].flatMap(a => tgt.filter(b => b !== a).map(b => ({ a, b, it: Tj.itthasala(T, a, b) }))).filter(x => x.it && x.it.kind);
          P(0, 'সুখ-প্রশ্ন ("সুখ হবে কি" জিজ্ঞাসা করলে)', hit.length ? 'এখন সুখ আছে, ভবিষ্যতেও হবে।' : 'এখনও কষ্ট, ভবিষ্যতেও কষ্ট।', ['ps 1.23', 'tn 2.4'], hit.length ? hit.map(x => `${GN[x.a]}-${GN[x.b]} ইত্থশাল`).join(', ') : 'চন্দ্র বা বৃহস্পতির সঙ্গে লগ্নেশ/সপ্তমেশের ইত্থশাল নেই'); }
      }
      out.psTally = { plus: ps.filter(x => x.pol > 0).length, minus: ps.filter(x => x.pol < 0).length };
    }
    // ================= Tājikanīlakaṇṭhī, praśnatantra (tn 14–15) — Tājika aspects, itthaśāla, kambūla =================
    { const Tj = TJ(), tn = out.tn = [], P = (pol, name, phala, src, why, sens) => tn.push({ pol, name, why, phala, src: [].concat(src), sensitive: !!sens });
      const ok7 = k => !!Tj.DIPTA[k], IT = (a, b) => { if (a === b || !ok7(a) || !ok7(b)) return null; const x = Tj.itthasala(T, a, b); return x && x.kind ? x : null; };
      const IS = (a, b) => { if (a === b || !ok7(a) || !ok7(b)) return null; const x = Tj.itthasala(T, a, b); return x && x.isharafa ? x : null; };
      const tsee = (k, s) => !!Tj.aspect(sg(k), s), tseeG = (a, b) => !!Tj.aspect(sg(a), sg(b));
      const KN = { purna: 'পূর্ণ', vartamana: 'বর্তমান', bhavishya: 'ভবিষ্যৎ' }, it = x => `${GN[x.fast]}→${GN[x.slow]} ${KN[x.kind]} ইত্থশাল`;
      const L2 = lord(2), L4 = lord(4), L5 = lord(5), L7 = lord(7), L8 = lord(8), L9 = lord(9), L10 = lord(10), L12 = lord(12), SK = S(K);
      const kendra = k => [1, 4, 7, 10].includes(H(k)), benIT = k => P7.filter(b => ben(b) && b !== k && IT(k, b));
      // 14.3–4 — the general yoga, with Tājika sight
      { const a = tsee(L1, L) && tsee(LK, SK), b = tsee(L1, SK) && tsee(LK, L), d = L1 !== LK && tseeG(L1, LK);
        if (K !== 1 && (a || b || d)) { const mo = [L1, LK].every(k => k === 'mo' || tseeG('mo', k)); P(mo ? 1 : 0, 'লগ্নেশ-কার্যেশের তাজিক দৃষ্টি', mo ? 'চন্দ্রের দৃষ্টিও আছে — পূর্ণ কার্যসিদ্ধি।' : 'চন্দ্রের দৃষ্টি নেই — অল্প কার্যসিদ্ধি।', 'tn 14.4', a ? 'লগ্নেশ লগ্নকে, কার্যেশ কার্যভাবকে দেখে' : b ? 'লগ্নেশ কার্যভাবকে, কার্যেশ লগ্নকে দেখে' : 'লগ্নেশ-কার্যেশ পরস্পর দেখে'); }
        if (K !== 1 && L1 !== LK && !tsee(LK, L) && !tseeG(LK, L1)) P(-1, 'কার্যেশ লগ্ন বা লগ্নেশকে দেখে না', 'কার্যের হানি।', 'tn 14.13'); }
      // 14.16 — what the lagna lord meets now and next (and has left)
      { const rows = []; for (let n = 2; n <= 12; n++) { const k = lord(n); if (k === L1 || !ok7(k)) continue; const x = Tj.itthasala(T, L1, k); if (!x) continue;
          if (x.kind) rows.push(`${ORDN[n]} ভাবের পতি ${GN[k]} — ${x.kind === 'bhavishya' ? 'ভবিষ্যৎ' : 'বর্তমান'}`); else if (x.isharafa) rows.push(`${ORDN[n]} ভাবের পতি ${GN[k]} — অতীত (ঈশরাফ)`); }
        if (rows.length) P(0, 'লগ্নেশের ইত্থশাল-ঈশরাফ: অতীত, বর্তমান, ভবিষ্যৎ', 'যে ভাবের পতির সঙ্গে ঈশরাফ তার বিষয় অতীতে, যার সঙ্গে চলতি ইত্থশাল তা এখন, ভবিষ্যৎ ইত্থশালের বিষয় সামনে।', 'tn 14.16', [...new Set(rows)].join('; ')); }
      // the sixteen yogas (tn 2) between lagna-lord and kārya-lord — itthaśāla, īśarāpha, kambūla are already in the Praśnaśiromaṇi block
      for (const y of Tj.yogas(T, L1, LK, { asta: c.asta })) if (!['itthasala', 'isharafa', 'kambula'].includes(y.key)) P(y.pol, `ষোড়শ যোগ — ${y.name}`, y.phala, y.src, y.why);
      const ty = type;
      if (ty === 'trade' || (ty === 'gen' && K === 2)) {
        const x = IT(L2, L1) || IT(L2, 'mo'), sb = P7.some(b => ben(b) && (sg(b) === sg(L2) || tseeG(b, L2)));
        if (x) P(sb ? 1 : 0, 'ধনেশের ইত্থশাল লগ্নেশ বা চন্দ্রের সঙ্গে', sb ? 'শুভগ্রহের যোগ/দৃষ্টিও আছে — ধনলাভ।' : 'শুভগ্রহের যোগ-দৃষ্টি নেই — লাভ দুর্বল।', 'tn 14.20', it(x));
        if (inH(2).some(k => mal(k) && P7.includes(k))) P(-1, 'দ্বিতীয়ে ক্রূরগ্রহ', 'লাভ দূরে, অন্য অশুভও।', 'tn 14.20');
        const y = IT(L1, L2); if (y) P(1, 'লাভের পথ', `${ORDN[H(y.slow)]} ভাবের সূত্রে লাভ (মন্দগতি ${GN[y.slow]} সেখানে)।`, 'tn 14.21', it(y));
        if (([4, 7].includes(H('mo')) && H('su') === 10 && inH(1).some(ben)) || H('ju') === 1) P(1, 'শীঘ্র অর্থলাভের যোগ', 'প্রশ্নকর্তার শীঘ্র অর্থলাভ।', 'tn 14.25', H('ju') === 1 ? 'লগ্নে বৃহস্পতি' : 'চন্দ্র ৪/৭-এ, রবি দশমে, লগ্নে শুভ');
      }
      if (ty === 'child') {
        const x = IT(L1, L5) || IT('mo', L5);
        if (x) P(1, 'লগ্নেশ/চন্দ্রের সঙ্গে পঞ্চমেশের ইত্থশাল', 'সন্তান হবে।', 'tn 14.41', it(x));
        if (H(L5) === 1 && (H(L1) === 5 || H('mo') === 5)) P(1, 'পঞ্চমেশ লগ্নে, লগ্নেশ/চন্দ্র পঞ্চমে', 'শীঘ্র সন্তান।', 'tn 14.41');
        if (IT(L1, L5) || (H(L1) === 5 && H(L5) === 1)) P(1, 'এই বছরে?', 'লগ্নেশ-পঞ্চমেশের ইত্থশাল বা স্থান-বিনিময় — এই বছরেই।', 'tn 14.55'); else P(-1, 'এই বছরে?', 'লগ্নেশ-পঞ্চমেশের ইত্থশাল বা স্থান-বিনিময় নেই — এ বছর নয়।', 'tn 14.55');
      }
      if (ty === 'disease') {
        const sb = P7.filter(b => ben(b) && (IT(L1, b) || IT('mo', b)));
        P(sb.length ? 1 : 0, 'লগ্নেশ/চন্দ্রের শুভগ্রহের সঙ্গে ইত্থশাল', sb.length ? 'রোগনাশ।' : 'এই যোগ নেই।', 'tn 14.61', sb.map(k => GN[k]).join(', '), true);
        for (const [h, w] of [[1, 'বৈদ্য'], [7, 'রোগ'], [10, 'রোগী'], [4, 'ঔষধ']]) { const m = inH(h).filter(k => mal(k) && P7.includes(k)), b = inH(h).filter(ben);
          if (m.length) P(-1, `${ORDN[h]} ভাব (${w}) — ক্রূর ${m.map(k => GN[k]).join(', ')}`, { 1: 'বৈদ্যে উপকার নেই।', 7: 'এক রোগ থেকে বহু রোগ।', 10: 'নিজের কুপথ্যে রোগ।', 4: 'ঔষধে রোগবৃদ্ধি।' }[h], 'tn 14.61', '', true);
          else if (b.length) P(1, `${ORDN[h]} ভাব (${w}) — শুভ ${b.map(k => GN[k]).join(', ')}`, 'শীঘ্র রোগমুক্তি।', 'tn 14.61', '', true); }
      }
      if (ty === 'marriage') {
        const x = IT(L7, L1) || IT(L7, 'mo');
        if (x) { const bad = asta7(x.fast === L7 ? x.slow : x.fast); P(bad ? -1 : 1, 'সপ্তমেশের ইত্থশাল লগ্নেশ বা চন্দ্রের সঙ্গে', bad ? 'যার সঙ্গে ইত্থশাল সে অস্ত বা পাপযুত-দৃষ্ট — উপস্থিত কাজও নষ্ট হয়।' : 'প্রার্থনা ছাড়াই স্ত্রীলাভ।', 'tn 14.80', it(x)); }
        if (H(L1) === 7 || H('mo') === 7) P(1, 'লগ্নেশ/চন্দ্র সপ্তমে', 'চেষ্টা করলে স্ত্রীলাভ।', 'tn 14.80');
        if (IS('mo', L1) && IT('mo', L7)) P(1, 'চন্দ্র লগ্নেশ ছেড়ে সপ্তমেশে', 'অনায়াসে স্ত্রীলাভ।', 'tn 14.80');
        const p = IT(L1, L7); if (p) { const kb = Tj.kambula(T, L1, L7); P(p.asp === 'mitra' || kb ? 1 : -1, 'লগ্নেশ-সপ্তমেশ (প্রীতি)', p.asp === 'mitra' ? 'মিত্রদৃষ্টিতে ইত্থশাল — অতিশয় প্রেম।' : kb ? 'শত্রুদৃষ্টি, কিন্তু চন্দ্রের সঙ্গে কম্বূল — শুভ।' : 'শত্রুদৃষ্টিতে ইত্থশাল — পরস্পর কলহ।', 'tn 14.83', it(p)); }
        if (L1 !== L7 && sg(L1) === sg(L7)) P(1, 'লগ্নেশ-সপ্তমেশ এক রাশিতে', 'কলহেও পরস্পর প্রেম।', 'tn 14.83');
      }
      if (ty === 'enemy') {
        const withL = P7.filter(k => k !== 'mo' && (sg(k) === L || (k !== L1 && IT(k, L1)))), withS = P7.filter(k => k !== 'mo' && (sg(k) === S(7) || (k !== L7 && IT(k, L7))));
        const a = withL.filter(k => IT('mo', k)), b = withS.filter(k => IT('mo', k));
        if (a.length || b.length) P(a.length && !b.length ? 1 : b.length && !a.length ? -1 : 0, 'যুদ্ধ-প্রশ্নে চন্দ্রের ইত্থশাল', a.length && !b.length ? 'প্রশ্নকর্তা বলী।' : b.length && !a.length ? 'শত্রু বলী।' : 'দুপক্ষ সমবল।', 'tn 14.99', `লগ্ন-পক্ষে ${a.map(k => GN[k]).join(', ') || '—'}; সপ্তম-পক্ষে ${b.map(k => GN[k]).join(', ') || '—'}`);
        if (H(L1) === 12) P(-1, 'লগ্নেশ দ্বাদশে', 'প্রশ্নকর্তার নাশ (পরাজয়)।', 'tn 14.108'); if (H(L7) === 12) P(1, 'সপ্তমেশ দ্বাদশে', 'শত্রুর নাশ।', 'tn 14.108');
        if (IT(L1, L10)) P(1, 'লগ্নেশ-দশমেশের ইত্থশাল', 'প্রশ্নকর্তার জয়।', 'tn 14.106'); if (IT(L4, L7)) P(-1, 'চতুর্থেশ-সপ্তমেশের ইত্থশাল', 'শত্রুর জয়।', 'tn 14.106');
        if (H(L10) === 1) P(1, 'দশমেশ লগ্নে', 'অন্যের সাহায্যে প্রশ্নকর্তা বলী।', 'tn 14.108'); if (H(L4) === 7) P(-1, 'চতুর্থেশ সপ্তমে', 'শত্রু অন্যের সাহায্য পায়।', 'tn 14.108');
        if ([3, 6, 10, 11].includes(H(L1)) && IT(L1, L7)) P(0, 'উপচয়ে লগ্নেশের সপ্তমেশের সঙ্গে ইত্থশাল', 'পরস্পর সন্ধি।', 'tn 14.103');
      }
      if (ty === 'travel') {
        const x = IT(L1, L9);
        if ((x && kendra(L1)) || kendra(L9)) P(1, 'যাত্রা হবে কি', 'যাত্রা হবে।', 'tn 14.113', x ? it(x) : `নবমেশ ${GN[L9]} কেন্দ্রে`);
        if (P7.some(k => mal(k) && kendra(k))) P(-1, 'কেন্দ্রে ক্রূরগ্রহ', 'যাত্রা হয় না।', 'tn 14.113'); if (inH(7).some(k => mal(k) && P7.includes(k))) P(-1, 'সপ্তমে ক্রূরগ্রহ', 'যে কাজে যাত্রা সেখানেই বিঘ্ন।', 'tn 14.113');
        if (x && H(L9) === 8) P(-1, 'লগ্নেশের সঙ্গে ইত্থশালী নবমেশ অষ্টমে', 'কষ্ট।', 'tn 14.114'); if (H(L9) === 1) P(1, 'নবমেশ লগ্নে', 'যাত্রা অবশ্য হবে, পথ সুখের।', 'tn 14.114');
        // the traveller's return (15.1–15.9)
        const r1 = P7.filter(k => k !== L1 && [1, 10].includes(H(k)) && IT(L1, k)), r2 = P7.filter(k => k !== L1 && [7, 4].includes(H(k)) && IT(L1, k));
        if (r1.length) P(1, 'প্রবাসীর ফেরা', 'সুখে ফিরবে।', 'tn 15.6', `লগ্নেশের ইত্থশাল লগ্ন/দশমস্থ ${r1.map(k => GN[k]).join(', ')}-এর সঙ্গে`);
        else if (r2.length) P(0, 'প্রবাসীর ফেরা', 'কষ্টে ফিরবে।', 'tn 15.6', `লগ্নেশের ইত্থশাল সপ্তম/চতুর্থস্থ ${r2.map(k => GN[k]).join(', ')}-এর সঙ্গে`);
        if ([3, 9].includes(H(L1))) P(0, 'লগ্নেশ ৩/৯-এ', 'প্রবাসী নিজের জায়গা থেকে রওনা হয়েছে।', 'tn 15.6');
        if (H(L1) === 12 && IT(L1, 'mo')) P(1, 'দ্বাদশে লগ্নেশের চন্দ্রের সঙ্গে ইত্থশাল', 'প্রবাসী শীঘ্র আসবে।', 'tn 15.6');
        if ([2, 3].some(n => inH(n).some(ben)) || [5, 6].some(n => inH(n).some(ben))) P(1, 'লগ্ন বা চতুর্থ থেকে ২/৩-এ শুভ', 'প্রবাসীর শীঘ্র আগমন।', 'tn 15.6');
        if (P7.filter(mal).every(k => [3, 6, 11].includes(H(k))) && P7.some(k => ben(k) && kendra(k))) P(1, 'পাপ ৩/৬/১১-এ, শুভ কেন্দ্রে', 'দূরে থাকলেও সুখে ফিরবে।', 'tn 15.9');
        if (inH(3).some(k => mal(k) && P7.includes(k))) P(0, 'তৃতীয়ে ক্রূর', 'এক দেশ থেকে অন্য দেশে গেছে।', 'tn 15.9');
      }
      if (ty === 'lost') {
        if ((H(L1) === 7 && H(L7) === 1) || (IT(L1, L7) && [H(L1), H(L7)].includes(7))) P(1, 'লগ্নেশ-সপ্তমেশ (সপ্তমে)', 'নষ্ট ধন ফিরে পাবে।', 'tn 15.80');
        if (IT(L1, L7) && [H(L1), H(L7)].includes(1)) P(1, 'লগ্নেশ-সপ্তমেশের ইত্থশাল লগ্নে', 'চোর ধন ফিরিয়ে দেবে।', 'tn 15.80');
        if (H('su') === 1 || (sg('mo') === sg('su') && asta7('mo'))) P(-1, H('su') === 1 ? 'লগ্নে রবি' : 'চন্দ্র রবির সঙ্গে অস্ত', 'নষ্ট ধন মেলে না।', 'tn 15.80');
        if (IT(L10, L1)) P(0, 'দশমেশ-লগ্নেশের ইত্থশাল — মতভেদ', '১৫.৮৩: রাজকুল (রাজপুরুষ) থেকে চোরাই বস্তু মিলবে; ১৫.৮১: চোর ধন নিয়ে নগর ছেড়ে পালায় — একই যোগে দুই শ্লোকে দুই ফল।', ['tn 15.83', 'tn 15.81'], it(IT(L10, L1)));
        if ([1, 10].includes(H('mo')) && P7.some(b => ben(b) && b !== 'mo' && IT('mo', b))) P(1, 'লগ্ন/দশমস্থ চন্দ্রের শুভগ্রহের সঙ্গে ইত্থশাল', 'নষ্ট বস্তু লাভ।', 'tn 15.84');
        if ([7, 8].includes(H(L2))) P(-1, 'ধনেশ সপ্তম/অষ্টমে', 'চুরি যাওয়া বস্তু মেলে না।', 'tn 15.97'); if (IT(L8, L2)) P(1, 'অষ্টমেশ-ধনেশের ইত্থশাল', 'ধন পাওয়া যাবে।', 'tn 15.97');
        { const mh = H('mo'), dir = { 1: 'পূর্ব', 10: 'দক্ষিণ', 7: 'পশ্চিম', 4: 'উত্তর' }; let d = dir[mh];
          if (!d) { const near = [1, 4, 7, 10].map(h => ({ h, x: Math.abs(((sg('mo') - S(h) + 18) % 12) - 6) })).sort((a, b) => a.x - b.x)[0]; d = dir[near.h] + ' (নিকটতম কেন্দ্র ধরে)'; }
          P(0, 'নষ্ট বস্তুর দিক', `${d} দিকে।`, 'tn 15.89', `চন্দ্র ${ORDN[mh]} ভাবে`); }
      }
      // ---- more of tn 14–15: the remaining bhāva-praśnas and the viśeṣa-praśnas ----
      { const num = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]), inH = n => P7.filter(k => H(k) === n), L3 = lord(3), L6 = lord(6), L11 = lord(11), rv = k => P7.includes(k) && g[k].speed < 0, ld = T.lagna.lon % 30;
        const DEB = { su: 6, mo: 7, ma: 3, me: 11, ju: 9, ve: 5, sa: 0 }, deb = k => DEB[k] === sg(k);
        const own = k => R.LORD ? R.LORD[sg(k)] === k : LORD[sg(k)] === k, ucc = k => (DEB[k] + 6) % 12 === sg(k);
        const nm = a => a.map(k => GN[k]).join(', '), panaphara = k => [2, 5, 8, 11].includes(H(k)), apok = k => [3, 6, 9, 12].includes(H(k));
        // "yuta/dṛṣṭa": in the same sign, or a Tājika aspect that falls within the aspecting graha's dīptāṃśa (for a bhāva, its middle = the lagna degree)
        const orbD = (b, d) => Math.abs(g[b].deg - d) <= Tj.DIPTA[b];
        const touch = (k, f) => P7.some(b => b !== k && f(b) && (sg(b) === sg(k) || (Tj.aspect(sg(b), sg(k)) && orbD(b, g[k].deg))));
        const touchS = (s, f) => P7.some(b => f(b) && (sg(b) === s || (Tj.aspect(sg(b), s) && orbD(b, ld))));
        const ben7 = k => ben(k), mal7 = k => mal(k) && P7.includes(k);
        // ---- prakīrṇaka (tn 16): rules for every question ----
        if (smV > krV) P(1, 'লগ্নে সৌম্য গ্রহের বর্গ বেশি', 'অন্য গ্রহ-ভাবের অপেক্ষা না করেই শুভ।', 'tn 16.4', `ষড়্‌বর্গেশ: ${nm(shadL)}`);
        if (H(L1) === 6) P(-1, 'লগ্নেশ ষষ্ঠে', 'নিজেই নিজের শত্রু।', 'tn 16.9'); else if (H(L1) === 12) P(-1, 'লগ্নেশ দ্বাদশে', 'সর্বদা ব্যয়।', 'tn 16.9'); else if (H(L1) === 8) P(-1, 'লগ্নেশ অষ্টমে', 'মৃত্যুকারক।', 'tn 16.9', '', true);
        if (['gen', 'trade', 'hope'].includes(ty)) {
          if (L1 !== L8 && H(L1) === 8 && H(L8) === 8 && Math.floor(g[L1].deg / 10) === Math.floor(g[L8].deg / 10)) P(1, 'লগ্নেশ-অষ্টমেশ অষ্টমে একই দ্রেষ্কাণে', 'নিশ্চিত লাভ।', 'tn 16.3');
          { const x = L1 !== L11 && IT(L1, L11); if (x || L1 === L11) { const mo = L1 === L11 || [L1, L11].every(k => k === 'mo' || tseeG('mo', k)); P(1, 'লগ্নেশ-লাভেশের যোগ', mo ? 'চন্দ্রের দৃষ্টিও আছে — অতিশয় লাভ।' : 'লাভ; তবে চন্দ্রের দৃষ্টি নেই — চন্দ্র ছাড়া যোগের ফল পূর্ণ হয় না।', 'tn 16.6', x ? it(x) : 'লগ্নেশই লাভেশ'); } }
          { const W = [[L9, 'ধর্ম/পুণ্যবৃদ্ধি'], [L10, 'কর্মবৃদ্ধি'], [L12, 'নিবৃত্তি']].filter(([k]) => k !== L11 && IT(L11, k)); if (W.length) P(0, 'লাভেশের অন্য ভাবপতির সঙ্গে যোগ', W.map(w => `${GN[w[0]]}: ${w[1]}`).join('; ') + '।', 'tn 16.8'); }
        }
        if (ty === 'thought') {
          const nv = Math.floor(ld / (10 / 3)), seq = L % 2 === 0 ? ['ধাতু', 'মূল', 'জীব'] : ['জীব', 'মূল', 'ধাতু'];
          P(0, 'মুষ্টি/মনের প্রশ্ন — লগ্নের নবাংশ', `${seq[nv % 3]}।`, 'tn 16.21', `${L % 2 === 0 ? 'বিষম' : 'সম'} লগ্নের ${ORDN[nv + 1]} নবাংশ`);
          { const K3 = { ধাতু: ['su', 'ma'], মূল: ['me', 'sa'], জীব: ['mo', 'ju', 've'] }, hit = Object.entries(K3).filter(([, ks]) => ks.some(kendra)).map(([n, ks]) => `${n} (${nm(ks.filter(kendra))})`);
            if (hit.length) P(0, 'মুষ্টি — কেন্দ্রের গ্রহ (ভট্টোৎপলের মত)', hit.join('; ') + '।', 'tn 16.22', 'গ্রন্থে "বলী" গ্রহ; বল আলাদা দেখা হয়নি'); }
          { const C = [[[0, 7, 4], ['ma', 'su'], 'ধাতু'], [[2, 10, 5], ['me', 'sa'], 'মূল'], [[1, 6, 9, 11, 8, 3], ['mo', 'ju', 've'], 'জীব']].find(([ss]) => ss.includes(L));
            if (C && touchS(L, k => C[1].includes(k))) P(0, 'মুষ্টি — লগ্নরাশি ও তার যোগ-দৃষ্টি', `${C[2]}।`, 'tn 16.24', `${RN[L]} লগ্ন, ${nm(C[1])}-এর যোগ বা দৃষ্টি`); }
          { const fr = k => (H('mo') - H(k) + 12) % 12 + 1, A = [...new Set([L1, L11])]; P(0, 'মনের চিন্তা কোন ভাবের', A.map(k => `${GN[k]} থেকে চন্দ্র ${ORDN[fr(k)]} ভাবে`).join('; ') + ` — সেই ভাবের চিন্তা; আর চন্দ্র থেকে লগ্নেশ ${ORDN[(H(L1) - H('mo') + 12) % 12 + 1]} ভাবে।`, ['tn 16.25', 'tn 16.26'], 'লগ্নেশ-লাভেশে যে বলী তাকে ধরার কথা; বল দেখা হয়নি, দুটোই দেওয়া হল'); }
          { const W = { 1: 'নিজের (শরীর)', 3: 'ভাইবোন', 4: 'মাতা বা ভগিনী', 5: 'পুত্র', 6: 'শত্রু', 7: 'স্ত্রী', 9: 'ধর্ম', 10: 'গুরুজন/পিতা' }, r = Object.keys(W).filter(h => inH(+h).length).map(h => `${ORDN[h]}-এ ${nm(inH(+h))}: ${W[h]}`);
            if (r.length) P(0, 'চিন্তা কার বিষয়ে (ষট্‌পঞ্চাশিকার মত)', r.join('; ') + '।', ['tn 16.27', 'tn 16.18b']); }
        }
        if (ty === 'price') {
          const sb = touch('su', ben), sm_ = touch('su', mal);
          if ([0, 1, 2].includes(sg('su')) && sb) P(-1, 'রবি মেষ/বৃষ/মিথুনে, শুভযুক্ত-দৃষ্ট', 'গ্রীষ্মের শস্য সহজলভ্য হবে না।', 'tn 16.36');
          if ([8, 9, 10].includes(sg('su')) && (sb || sm_)) P(sb && !sm_ ? 1 : sm_ && !sb ? -1 : 0, 'রবি ধনু/মকর/কুম্ভে', sb && !sm_ ? 'সারধান্য সস্তা।' : sm_ && !sb ? 'মহার্ঘ (দাম চড়া)।' : 'শুভ-পাপ দুইয়ের যোগ — মিশ্র।', 'tn 16.36');
          const kb = P7.filter(k => ben(k) && kendra(k)), km = P7.filter(k => mal(k) && kendra(k));
          if (touchS(L, k => k === L1) && touchS(L, ben) && kb.length && !km.length) P(1, 'লগ্নে লগ্নেশ ও শুভের যোগ-দৃষ্টি, কেন্দ্রে শুভ', 'সব জিনিস সস্তা।', 'tn 16.37', nm(kb));
          else if (km.length && !kb.length) P(-1, 'কেন্দ্রে কেবল পাপগ্রহ', 'সব জিনিস মহার্ঘ।', 'tn 16.37', nm(km));
        }
        if (ty === 'travel') {
          if (rv(L1) && tsee(L1, L)) P(1, 'বক্রী লগ্নেশ লগ্নকে দেখে', 'পথিক সুখে শীঘ্র ফেরে।', 'tn 15.4');
          if (inH(9).some(ben)) P(1, 'নবমে শুভগ্রহ', 'পথ নির্বিঘ্ন।', 'tn 15.15'); if (inH(9).some(mal)) P(-1, 'নবমে ক্রূরগ্রহ', 'পথে দুঃখ।', 'tn 15.15'); if (inH(1).some(mal)) P(-1, 'লগ্নে ক্রূরগ্রহ', 'পথে ক্লেশ।', 'tn 15.15');
          if ([1, 4].includes(H('mo')) && (MOV(sg('mo')) || MOV(g.mo.vargas[9]))) P(1, 'চর রাশি/নবাংশে চন্দ্র লগ্নে বা চতুর্থে', 'প্রবাসী কাজ সেরে সুখে ঘরে ফেরে।', 'tn 15.15');
          if (P7.filter(ben).some(kendra) && !P7.some(k => mal(k) && kendra(k)) && H('mo') === 8) P(1, 'কেন্দ্রে শুভ, পাপহীন; চন্দ্র অষ্টমে', 'প্রবাসী সুখে আসে।', 'tn 15.15');
          { const s2 = (sg('mo') + 1) % 12, s12 = (sg('mo') + 11) % 12, a = P7.filter(k => k !== 'mo' && sg(k) === s2), b = P7.filter(k => k !== 'mo' && sg(k) === s12);
            if (a.length && b.length) { const all = [...a, ...b]; P(-1, 'দুরুধরা যোগ (চন্দ্রের দুপাশে গ্রহ)', all.every(ben) ? 'যাওয়া-আসা হবে না — শুভ কাজে আটকে থাকা।' : all.some(mal) ? 'যাওয়া-আসা হবে না — চোর ইত্যাদির ভয়ে আটকে থাকা।' : 'যাওয়া-আসা হবে না।', 'tn 15.18', `চন্দ্রের দ্বিতীয়ে ${nm(a)}, দ্বাদশে ${nm(b)}`); } }
          if (FIX(L)) P(-1, 'স্থির লগ্ন', 'যাওয়া-আসা হয় না।', 'tn 15.18'); else if (MOV(L)) P(1, 'চর লগ্ন', 'যাওয়া-আসা হয় (স্থিরের উল্টো ফল)।', 'tn 15.18'); else P(0, 'দ্বিস্বভাব লগ্ন', ld < 15 ? 'লগ্নের প্রথমার্ধ — স্থিরের মতো: যাওয়া-আসা হয় না।' : 'লগ্নের দ্বিতীয়ার্ধ — চরের মতো: যাওয়া-আসা হয়।', 'tn 15.18');
          { const gv = ['ju', 've'].filter(k => [2, 3, 4].includes(H(k))); if (gv.length) P(1, `${nm(gv)} ${gv.map(k => ORDN[H(k)]).join(', ')} ভাবে`, 'প্রবাসী কাজ সেরে শীঘ্র আসে।', 'tn 15.21'); }
          if (H('mo') === 7) P(0, 'চন্দ্র সপ্তমে', 'পথিক এখন পথে।', 'tn 15.21');
          { const q = ['ve', 'su', 'ju', 'me']; if (q.some(k => [2, 11].includes(H(k)))) P(1, 'শুক্র/রবি/বৃহস্পতি/বুধের কেউ ২ বা ১১-এ', 'শীঘ্র যাত্রা।', 'tn 15.21'); else if (q.some(k => H(k) === 12)) P(-1, 'শুক্র/রবি/বৃহস্পতি/বুধের কেউ দ্বাদশে', 'প্রশ্নকর্তার যাত্রা হয় না।', 'tn 15.21'); }
          if ([4, 10].some(n => inH(n).some(ben))) P(-1, '৪/১০-এ শুভগ্রহ', 'যাত্রা হয় না।', 'tn 15.26'); else if ([4, 10].some(n => inH(n).some(mal7))) P(1, '৪/১০-এ ক্রূরগ্রহ', 'যাত্রা হয়।', 'tn 15.26');
          { const nk = P7.filter(k => mal(k) && [9, 12].includes(H(k))).length, nb = P7.filter(k => ben(k) && [9, 12].includes(H(k))).length;
            if (nk || nb) P(nk > nb ? -1 : nb > nk ? 1 : 0, 'লগ্ন থেকে ৯/১২-এ গ্রহ', `পথে ${nk ? num(nk) + 'টি উপদ্রব' : ''}${nk && nb ? ', ' : ''}${nb ? num(nb) + 'টি শুভ ঘটনা' : ''}।`, ['tn 15.26', 'tn 15.27']); }
          { const pa = [[1, 'লগ্নে — পথে শরীর-সুখ'], [10, 'দশমে — কার্যসিদ্ধি'], [7, 'সপ্তমে — গন্তব্যে পৌঁছে শুভ'], [4, 'চতুর্থে — কাজের পরিণাম সুন্দর']].filter(([h]) => inH(h).some(ben));
            if (pa.length) P(1, 'লগ্ন, দশম, সপ্তম, চতুর্থে শুভ', pa.map(x => x[1]).join('; ') + '।', 'tn 14.116'); }
          // a city's gain (14.119–121): the second lord
          { const w = rv(L2) ? ['-1', 'নতুন নগরে থাকা বা কার্যসিদ্ধি হয় না।'] : [3, 9].includes(H(L2)) ? ['1', 'কাজ সেরে শীঘ্র নিজের নগরে ফেরা।'] : [1, 10, 11].includes(H(L2)) ? ['1', 'শুভ ফল।'] : H(L2) === 7 && inH(7).some(mal) ? ['-1', 'পথে বিঘ্ন।'] : H(L2) === 4 ? ['-1', 'কলহ।'] : null;
            if (w) P(+w[0], 'নগর-প্রবেশে লাভ হবে কি — ধনেশ', w[1], 'tn 14.121', `ধনেশ ${GN[L2]} ${ORDN[H(L2)]} ভাবে${rv(L2) ? ', বক্রী' : ''}`); }
          // the traveller's welfare — sensitive
          if (P7.some(k => k !== 'sa' && mal(k) && sg(k) === sg('sa')) && !P7.some(b => ben(b) && tseeG(b, 'sa'))) { if (H('sa') === 9) P(-1, 'পাপযুক্ত, শুভদৃষ্টিহীন শনি নবমে', 'প্রবাসীর রোগভয়।', 'tn 15.30', '', true); if (H('sa') === 8) P(-1, 'পাপযুক্ত, শুভদৃষ্টিহীন শনি অষ্টমে', 'প্রবাসীর মৃত্যুভয়।', 'tn 15.30', '', true); }
          { const bad = [L1, 'mo'].filter(k => [6, 4, 8].includes(H(k)) && (deb(k) || asta7(k) || IT(k, L8))); if (bad.length) P(-1, 'লগ্নেশ/চন্দ্র ৬/৪/৮-এ নীচ, অস্ত বা অষ্টমেশে ইত্থশালী', 'দূরদেশে প্রবাসীর মৃত্যুর যোগ।', 'tn 15.33', nm(bad), true); }
          { const up = P7.filter(k => k !== 'mo' && H(k) >= 4 && H(k) <= 10 && IT('mo', k)); if (up.length && P7.some(b => ben(b) && b !== 'mo' && tseeG(b, 'mo'))) P(1, 'চতুর্থ থেকে দশম পর্যন্ত গ্রহের সঙ্গে শুভদৃষ্ট চন্দ্রের ইত্থশাল', 'প্রবাসী বেঁচে আছে, সুখী; পথেও সুখ।', 'tn 15.35', nm(up), true); }
        }
        if (ty === 'lost') {
          if (sg('mo') === sg('su') && asta7('mo') && asta7(L7)) P(1, 'চন্দ্র ও সপ্তমেশ রবির সঙ্গে অস্ত', 'ধনসহ চোর ধরা পড়ে।', 'tn 15.82');
          P(0, 'চোর কোথায়', kendra(L7) ? 'নগরেই আছে (সপ্তমেশ কেন্দ্রে)।' : 'নগরের বাইরে (সপ্তমেশ কেন্দ্রের বাইরে)।', 'tn 15.82', `সপ্তমেশ ${GN[L7]} ${ORDN[H(L7)]} ভাবে`);
          if (IT(L7, L9) || IT(L7, L3)) P(0, 'সপ্তমেশের নবমেশ/তৃতীয়েশের সঙ্গে ইত্থশাল', 'চোর অন্য নগরে গেছে; অন্য জায়গায় গেলে নষ্ট বস্তু মেলে।', ['tn 15.82', 'tn 15.83'], it(IT(L7, L9) || IT(L7, L3)));
          if (['su', ...P7.filter(ben)].some(b => b !== 'mo' && Tj.aspect(sg(b), L) === 'mitra' && orbD(b, ld) && Tj.aspect(sg(b), sg('mo')) === 'mitra' && orbD(b, g.mo.deg))) P(1, 'লগ্ন ও চন্দ্রকে রবি বা শুভগ্রহ মিত্রদৃষ্টিতে দেখে', 'নষ্ট বস্তু লাভ।', 'tn 15.84');
          if (FIX(L) || FIX(T.lagna.vargas[9]) || T.lagna.vargas[9] === L) P(1, FIX(L) ? 'স্থির লগ্ন' : FIX(T.lagna.vargas[9]) ? 'লগ্নে স্থির নবাংশ' : 'লগ্ন বর্গোত্তম', 'বস্তু চুরি যায়নি, ঘরেই আছে — বা ঘরের লোক লুকিয়ে রেখেছে।', 'tn 15.85');
          P(0, 'ঘরের কোথায়', ['দরজার কাছে', 'ঘরের মাঝখানে', 'ঘরের পেছন দিকে'][Math.floor(ld / 10)] + '।', 'tn 15.86', `লগ্নের ${['প্রথম', 'দ্বিতীয়', 'তৃতীয়'][Math.floor(ld / 10)]} দ্রেষ্কাণ`);
          if ((H(L1) === 7 && H(L7) === 1) || IT(L1, L7)) P(1, 'লগ্নেশ-সপ্তমেশের স্থান-বিনিময় বা ইত্থশাল', 'পড়ে যাওয়া ধন যথাস্থানে, শীঘ্র সেখানেই মিলবে।', 'tn 15.87');
          if (H(L8) === 1) P(1, 'অষ্টমেশ লগ্নে', 'চোর নিজেই ফিরিয়ে দেয়।', 'tn 15.91');
          if (asta7(L2)) P(1, 'ধনেশ রবির রশ্মিতে (অস্ত)', 'চোরের খোঁজ মেলে।', 'tn 15.92'); if (IT(L1, L10)) P(1, 'লগ্নেশ-দশমেশের ইত্থশাল', 'চোর ধরা পড়ে।', 'tn 15.92');
          if (asta7(L7)) P(1, 'সপ্তমেশ অস্ত', 'চোর ধরা পড়ে।', 'tn 15.93');
          if (IT(L8, L10)) P(-1, 'অষ্টমেশ-দশমেশের ইত্থশাল', 'রাজপুরুষ চোরের পক্ষে।', 'tn 15.97'); if (L1 !== L2 && !tseeG(L1, L2)) P(-1, 'লগ্নেশ-ধনেশের পরস্পর দৃষ্টি নেই', 'খবর শোনা যায়, ধন মেলে না।', 'tn 15.97');
          // the thief (15.98–15.114)
          { const su = touchS(L, k => k === 'su'), mo = touchS(L, k => k === 'mo'); if (su && mo) P(0, 'চোর কে', 'ঘরেরই লোক (লগ্নে রবি-চন্দ্র দুজনের দৃষ্টি)।', 'tn 15.99'); else if (su || mo) P(0, 'চোর কে', 'ঘরের কাছের বাসিন্দা (লগ্নে রবি বা চন্দ্রের একজনের দৃষ্টি)।', 'tn 15.99');
            if (H(L1) === 1 && sg(L7) === L) P(0, 'চোর কে', 'ঘরের লোক (লগ্নে সপ্তমেশসহ লগ্নেশ)।', 'tn 15.99'); if ([12, 3].includes(H(L7))) P(0, 'চোর কে', 'নিজের ভৃত্য (সপ্তমেশ ১২/৩-এ)।', 'tn 15.99'); }
          { const REL = { su: 'গৃহকর্তার পিতা', mo: 'মাতা', ve: 'স্ত্রী', sa: 'নীচ-স্বভাব পুত্র', ju: 'গৃহের প্রধান', ma: 'পুত্র বা ভাই', me: 'আত্মীয় বা বন্ধু' };
            P(0, 'চোরের সম্পর্ক — সপ্তমেশ ধরে', REL[L7] + '।', ['tn 15.101', 'tn 15.102', 'tn 15.103'], `সপ্তমেশ ${GN[L7]}`); }
          { const AGE = { ve: 'যুবক', me: 'বালক', ju: 'মধ্যবয়সী', ma: 'তরুণ', sa: 'বৃদ্ধ', su: 'অতি বৃদ্ধ' }, a = inH(1).filter(k => AGE[k]); if (a.length) P(0, 'চোরের বয়স', a.map(k => `${GN[k]}: ${AGE[k]}`).join('; ') + '।', 'tn 15.106', 'লগ্নস্থ গ্রহ'); }
          { const fem = ['mo', 've'].includes(L7) || sg(L7) % 2 === 1; P(0, 'চোর স্ত্রী না পুরুষ', fem ? 'স্ত্রী।' : 'পুরুষ।', 'tn 15.113', `সপ্তমেশ ${GN[L7]}, ${RN[sg(L7)]}-এ`); }
          { const EL = ['আগুনের কাছে (রান্নাঘর ইত্যাদি)', 'মাটিতে', 'ঝোলানো/বাতাসের জায়গায়', 'জলের জায়গায়'][S(4) % 4], PL = { sa: 'নোংরা জায়গায়', mo: 'জলে', ju: 'দেবালয় বা বাগানে', ma: 'আগুনের কাছে', su: 'গৃহকর্তার বসার জায়গায়', ve: 'বিছানায়', me: 'বই, টাকা, খাবার বা যানবাহনের পাশে' };
            const k4 = inH(4).find(k => PL[k]) || L4; P(0, 'হারানো ধনের স্থান', `চতুর্থের রাশি ধরে: ${EL}; ${inH(4).find(k => PL[k]) ? 'চতুর্থস্থ' : 'চতুর্থেশ'} ${GN[k4]} ধরে: ${PL[k4]}।`, ['tn 15.108', 'tn 15.109', 'tn 15.110']); }
          { const m = P7.filter(k => k !== 'mo' && IT('mo', k)); if (m.some(mal)) P(0, 'সন্দেহের লোকটি চোর কি না', 'চোর (চন্দ্রের পাপগ্রহের সঙ্গে ইত্থশাল)।', 'tn 15.111', nm(m)); else if (m.some(ben)) P(0, 'সন্দেহের লোকটি চোর কি না', 'চোর নয় (চন্দ্রের শুভগ্রহের সঙ্গে ইত্থশাল)।', 'tn 15.111', nm(m)); }
        }
        if (ty === 'enemy') {
          if (inH(6).filter(k => P7.includes(k)).length) P(1, 'ষষ্ঠে গ্রহ', 'শত্রু মাঝপথ থেকে ফিরে যায়।', 'tn 15.36'); if (inH(4).filter(k => P7.includes(k)).length) P(1, 'চতুর্থে গ্রহ', 'শত্রু পরাজিত হয়ে ফেরে।', 'tn 15.36');
          if (['su', 'mo'].every(k => H(k) === 4)) P(1, 'রবি-চন্দ্র চতুর্থে', 'শত্রুসেনা আসে না।', 'tn 15.39'); if (['me', 'ju', 've'].some(k => H(k) === 4)) P(-1, 'বুধ/বৃহস্পতি/শুক্র চতুর্থে', 'শত্রুসেনা শীঘ্র আসে।', 'tn 15.39');
          if (FIX(L) && ['ju', 'sa'].every(k => H(k) === 1)) P(0, 'স্থির লগ্নে বৃহস্পতি-শনি', 'যাওয়া-আসা হয় না।', 'tn 15.40');
          if ([3, 5, 6].some(n => inH(n).some(mal7))) P(-1, '৩/৫/৬-এ ক্রূরগ্রহ', 'শত্রুর আগমন।', 'tn 15.40'); if (inH(4).some(mal7)) P(1, 'চতুর্থে ক্রূরগ্রহ', 'শত্রু ফিরে যায়।', 'tn 15.40');
          if ([10, 1, 7].some(n => inH(n).some(ben))) P(0, '১০/১/৭-এ শুভগ্রহ', 'স্থায়ীর (যে আক্রান্ত, যে নিজের জায়গায়) জয়।', 'tn 15.41');
          if (['ma', 'sa'].some(k => H(k) === 9)) P(-1, 'নবমে মঙ্গল/শনি', 'প্রশ্নকর্তার পরাজয়।', 'tn 15.41'); if (['me', 'ju', 've'].some(k => H(k) === 9)) P(1, 'নবমে বুধ/বৃহস্পতি/শুক্র', 'প্রশ্নকর্তার জয়।', 'tn 15.41');
          { const n = (sg('mo') - L + 12) % 12 + 1, mid = P7.some(k => k !== 'mo' && ((sg(k) - L + 12) % 12) + 1 < n); if (!mid) P(0, 'শত্রু কত দিনে আসবে', `${num(n)} দিনে।`, 'tn 15.42', 'লগ্নরাশি থেকে চন্দ্ররাশি পর্যন্ত গোনা; মাঝে কোনো গ্রহ নেই'); }
          // dispute (15.153–156)
          { const m1 = inH(1).filter(mal7); if (m1.length) { const weak = m1.some(k => deb(k) || asta7(k)); P(weak ? -1 : 1, 'বিবাদ — লগ্নে ক্রূরগ্রহ', weak ? 'সেই গ্রহ নীচ বা অস্ত — শত্রুকে হারানো যায় না।' : 'বিবাদে জয়।', 'tn 15.153', nm(m1)); } }
          if (inH(1).some(mal7) && inH(7).some(mal7)) P(0, 'লগ্ন ও সপ্তম দুইয়েই ক্রূর', 'সময়ে কলহ থামে; বলবান জেতে।', 'tn 15.155');
          if (kendra(L1) && kendra(L5) && P7.filter(ben).some(kendra)) P(1, 'লগ্নেশ, পঞ্চমেশ ও শুভগ্রহ কেন্দ্রে', 'সন্ধি।', 'tn 15.156');
        }
        if (ty === 'child') {
          if (DUAL(L) && inH(5).some(ben)) P(0, 'দ্বিস্বভাব লগ্ন, পঞ্চমে শুভ', 'গর্ভে দুই সন্তানের যোগ।', ['tn 14.40', 'tn 15.125']);
          { const odd = [L1, L5].every(k => sg(k) % 2 === 0), even = [L1, L5].every(k => sg(k) % 2 === 1); if (odd || even) P(0, 'পুত্র না কন্যা — লগ্নেশ-পঞ্চমেশ', odd ? 'দুজনেই বিষম রাশিতে — পুত্র।' : 'দুজনেই সম রাশিতে — কন্যা।', ['tn 14.41', 'tn 15.123']); }
          if (sg('mo') % 2 === 0 && ['su', 'ma', 'ju'].some(k => IT('mo', k))) P(0, 'পুত্র না কন্যা — চন্দ্র', 'বিষম রাশির চন্দ্রের পুরুষগ্রহের সঙ্গে ইত্থশাল — পুত্র।', 'tn 14.41b');
          if (L % 2 === 0 && ld < 15) P(0, 'পুত্র না কন্যা — হোরা', 'বিষম লগ্নে রবির হোরা — পুত্র।', 'tn 14.42');
          P(0, 'পুত্র না কন্যা — শনি', H('sa') % 2 === 1 ? 'লগ্ন থেকে বিষম স্থানে শনি — পুত্র।' : 'লগ্ন থেকে সম স্থানে শনি — কন্যা।', 'tn 15.126');
          if (sg('mo') === S(5) || tsee('mo', S(5)) || touchS(S(5), ben)) P(1, 'পঞ্চমে চন্দ্র বা শুভের যোগ-দৃষ্টি', 'পুণ্যশীল সন্তান।', 'tn 14.43');
          if (H(L1) === 5 || H('mo') === 5) P(1, 'গর্ভবতী কি — লগ্নেশ/চন্দ্র পঞ্চমে', 'গর্ভবতী।', 'tn 14.44');
          if ([L1, 'mo'].some(k => IT(k, L5)) && kendra(L5)) P(1, 'গর্ভবতী কি — কেন্দ্রস্থ পঞ্চমেশের সঙ্গে ইত্থশাল', 'গর্ভবতী।', 'tn 14.45'); else if (([L1, 'mo'].some(k => IT(k, L5)) && apok(L5)) || (!tsee(L5, L) && !tsee(L5, S(5)))) P(-1, 'গর্ভবতী কি', apok(L5) ? 'আপোক্লিমস্থ পঞ্চমেশের সঙ্গে ইত্থশাল — গর্ভ নয়।' : 'পঞ্চমেশ লগ্ন ও পঞ্চম কাউকে দেখে না — গর্ভ নয়।', 'tn 14.45');
          if ((MOV(L) && P7.some(k => mal(k) && IT('mo', k))) || ([L1, 'mo'].some(k => IT(k, L5)) && rv(L5))) P(-1, 'গর্ভনাশের যোগ', 'গর্ভ নষ্ট হতে পারে।', 'tn 14.46', '', true);
          { const nav = Math.floor(ld / (10 / 3)), fr = (ld % (10 / 3)) / (10 / 3), gone = nav + fr, left = 9 - gone;
            if (left > 0) P(0, 'গর্ভ কত মাসের, প্রসব কবে', `গত ${num(Math.floor(gone))} মাস ${num(Math.round((gone % 1) * 30))} দিন; প্রসব আর প্রায় ${num(Math.floor(left))} মাস ${num(Math.round((left % 1) * 30))} দিনে।`, 'tn 14.49', 'লগ্নের ভুক্ত নবাংশ = গত মাস (১ নবাংশ = ১ মাস)'); }
          { const vh = H('ve'), m = vh <= 9 ? vh : (vh - 5 + 12) % 12 + 1; P(0, 'প্রসবের মাস — শুক্র ধরে (ভুবনদীপকের মত)', `${num(m)} মাসে।`, 'tn 14.51', vh <= 9 ? `শুক্র লগ্ন থেকে ${ORDN[vh]} ভাবে` : `শুক্র নবমের পরে — পঞ্চম থেকে গোনা`); }
          { const sees5 = P7.filter(k => tsee(k, S(5))), M = sees5.filter(k => ['su', 'ma', 'ju'].includes(k)), F = sees5.filter(k => ['mo', 've'].includes(k));
            if (M.length || F.length) P(0, 'কটি পুত্র, কটি কন্যা', `পঞ্চমকে দেখে পুরুষগ্রহ ${num(M.length)}টি, স্ত্রীগ্রহ ${num(F.length)}টি — তত পুত্র, তত কন্যা।`, 'tn 15.116', nm(sees5) + '; বুধ-শনি নপুংসক বলে গোনা হয়নি'); }
          if (L1 !== L5 && !tseeG(L1, L5) && !tsee(L1, S(5)) && !tsee(L5, L) && P7.some(k => mal(k) && (IT(L1, k) || IT(L5, k)))) P(-1, 'লগ্নেশ-পঞ্চমেশে দৃষ্টি নেই, পাপের সঙ্গে ইত্থশাল', 'সন্তান না-হওয়ার যোগ।', 'tn 15.117', '', true);
          if ([4, 1, 7, 5].includes(S(5)) || inH(5).some(mal) || touchS(S(5), mal)) P(-1, 'অল্প সন্তানের যোগ', [4, 1, 7, 5].includes(S(5)) ? `পঞ্চমে ${RN[S(5)]}।` : 'পঞ্চমে পাপের যোগ বা দৃষ্টি।', 'tn 15.118');
          { const k = L12; if (kendra(k) && touch(k, ben)) P(1, 'সন্তান বাঁচবে কি — দ্বাদশেশ', 'দ্বাদশেশ কেন্দ্রে, শুভযুক্ত-দৃষ্ট — সন্তান বাঁচবে।', ['tn 14.47', 'tn 15.122'], '', true); if (mal(k) && apok(k) && touch(k, mal)) P(-1, 'সন্তান বাঁচবে কি — দ্বাদশেশ', 'পাপ দ্বাদশেশ পাপযুক্ত হয়ে আপোক্লিমে — সন্তানের প্রাণভয়।', 'tn 14.48', '', true); }
        }
        if (ty === 'disease') {
          // the patient's death-yogas (tn 14.63–64, 15.57–58) — sensitive
          { const L7 = lord(7), L8 = lord(8), kn = k => [1, 4, 7, 10].includes(H(k)), hurt = k => asta7(k) || (P7.includes(k) && c.dig(k).nica);
            if (H(L7) === 6) P(-1, `সপ্তমেশ ${GN[L7]} ষষ্ঠে`, 'রোগীর মৃত্যু বলা হয়েছে।', 'tn 14.63', '', true);
            if (L8 !== L1 && hurt(L8) && kn(L8) && IT(L1, L8)) P(-1, `অষ্টমেশ ${GN[L8]} অস্ত/নীচ হয়ে কেন্দ্রে, লগ্নেশের সঙ্গে মুথশিল`, 'রোগ-প্রশ্নে মৃত্যু।', ['tn 14.63', 'tn 14.64'], '"বিনষ্ট" = অস্ত বা নীচ ধরা।', true);
            if (L8 !== L1 && kn(L1) && kn(L8) && IT(L1, L8) && [L1, L8].some(k => P9.some(m => mal(m) && m !== k && (sg(m) === sg(k) || (P7.includes(m) && tseeG(m, k))))))
              P(-1, 'লগ্নেশ-অষ্টমেশ কেন্দ্রে মুথশিল, ক্রূরপীড়িত', 'মৃত্যু।', 'tn 14.64', '', true);
            const hem = P9.some(m => mal(m) && sg(m) === (sg('mo') + 1) % 12) && P9.some(m => mal(m) && sg(m) === (sg('mo') + 11) % 12);
            if ([4, 8].includes(H('mo')) || hem) { const sb = P7.some(b => ben(b) && b !== 'mo' && c.strong(b) && tseeG(b, 'mo'));
              P(sb ? 0 : -1, `চন্দ্র ${[4, 8].includes(H('mo')) ? num(H('mo')) + '-এ' : 'দুই পাপের মাঝে'}`, sb ? 'বলী শুভগ্রহের দৃষ্টি — অনেক দিনে সুখ (সেরে ওঠা)।' : 'মৃত্যু বলা হয়েছে।', 'tn 15.57', '', true); }
            if (H('mo') === 1 && H('su') === 7) P(-1, 'লগ্নে চন্দ্র, সপ্তমে রবি', 'রোগী যমালয়ে যায় (মৃত্যু)।', 'tn 15.58', '', true);
            if (P7.includes(LORD[L]) && mal(LORD[L])) P(-1, 'প্রশ্নলগ্ন ক্রূরগ্রহের রাশি', 'চিকিৎসকের থেকে রোগবৃদ্ধি।', 'tn 15.58', '', true);
            if (mal(L6) && H(L6) === 1) P(-1, `ষষ্ঠেশ পাপ ${GN[L6]} লগ্নে`, 'জন্মরাশি দেখলে রোগীর নিশ্চিত মৃত্যু বলা হয়েছে — জন্মরাশি প্রশ্নকুণ্ডলীতে নেই, মিলিয়ে নিন।', 'tn 15.56', '', true); }
          if (P7.some(k => rv(k) && IT('mo', k))) P(-1, 'চন্দ্রের বক্রী গ্রহের সঙ্গে ইত্থশাল', 'রোগ আবার ফেরে; রোগ স্থির।', ['tn 14.61', 'tn 14.66'], '', true);
          P(0, 'রোগের ধরন — লগ্ন', MOV(L) ? 'চর লগ্ন — কখনো সুস্থ, কখনো রোগী।' : DUAL(L) ? 'দ্বিস্বভাব লগ্ন — দু-রকম রোগ।' : 'স্থির লগ্ন — রোগ স্থায়ী।', 'tn 14.66', '', true);
          if (IT('mo', 'sa')) P(0, 'চন্দ্রের শনির সঙ্গে ইত্থশাল', 'মূত্ররোধ থেকে রোগের উৎপত্তি।', 'tn 14.67', '', true);
          if (IT(L1, L6) || IT('mo', L6) || asta7(L1) || asta7('mo')) P(-1, 'রোগ আছে কি', 'আছে (লগ্নেশ/চন্দ্র ষষ্ঠেশে ইত্থশালী বা অস্ত)।', 'tn 14.69', '', true);
          if (inH(1).some(ben)) P(1, 'লগ্নে শুভগ্রহ', 'বৈদ্যের কথা অমৃততুল্য।', 'tn 15.59', '', true);
          { const f = (a, b) => a === b ? 'mitra' : Tj.aspect(sg(a), sg(b)); const a = f(L1, L10), b = f(L7, L4);
            if (a || b) P(a === 'mitra' && b !== 'shatru' ? 1 : a === 'shatru' || b === 'shatru' ? -1 : 0, 'রোগী-বৈদ্য, রোগ-ঔষধের মৈত্রী', a === 'mitra' && b !== 'shatru' ? 'রোগের উপশম।' : a === 'shatru' || b === 'shatru' ? 'রোগের প্রকোপ।' : 'মিশ্র।', 'tn 15.60', `লগ্নেশ-দশমেশ ${a === 'mitra' ? 'মিত্র' : a === 'shatru' ? 'শত্রু' : 'দৃষ্টিহীন'}, সপ্তমেশ-চতুর্থেশ ${b === 'mitra' ? 'মিত্র' : b === 'shatru' ? 'শত্রু' : 'দৃষ্টিহীন'}`, true); }
          if ([9, 6, 11, 3].some(n => inH(n).some(ben))) P(1, '৯/৬/১১/৩-এ শুভগ্রহ', 'রোগনাশক।', 'tn 15.62', '', true);
          if (P7.filter(ben).some(k => [1, 4, 7, 10, 8, 5, 9].includes(H(k))) && [3, 6, 10, 11].includes(H('mo')) && touchS(L, ben)) P(1, 'কেন্দ্র/অষ্টম/ত্রিকোণে শুভ, উপচয়ে চন্দ্র, লগ্নে শুভদৃষ্টি', 'রোগী রোগমুক্ত হয়।', 'tn 15.67', '', true);
        }
        if (ty === 'rajya') {
          { const x = IT(L1, L10) || IT('mo', L10); if (x) P(1, 'লগ্নেশ/চন্দ্রের দশমেশের সঙ্গে ইত্থশাল', 'কুলক্রম অনুসারে রাজ্য বা পদ লাভ।', 'tn 14.123', it(x)); }
          if (H(L1) === 10 && H(L10) === 1 && ![L1, L10].some(k => P7.some(m => m !== k && mal(m) && sg(m) === sg(k)))) P(1, 'লগ্নেশ দশমে, দশমেশ লগ্নে, পাপহীন', 'ইচ্ছিত পদ লাভ।', 'tn 14.123');
          { const b = inH(1).filter(k => ben(k) && k !== L10 && IT(k, L10)); if (b.length) P(1, 'লগ্নস্থ শুভগ্রহের দশমেশের সঙ্গে ইত্থশাল', 'ইচ্ছিত পদ লাভ।', 'tn 14.123', nm(b)); }
          { const x = IT(L1, L10); if (x && P7.some(m => m !== x.slow && mal(m) && sg(m) === sg(x.slow))) P(-1, 'মন্দগতি গ্রহ পাপযুক্ত', 'পদ কাছে এসেও ফসকে যায়।', 'tn 14.123', it(x)); }
          for (const k of [...new Set([L1, L10])].filter(k => H(k) === 4)) { if (touch(k, mal)) P(-1, `${GN[k]} চতুর্থে, পাপদৃষ্ট`, 'অপবাদ।', 'tn 14.126', '', false); else if (touch(k, ben)) P(1, `${GN[k]} চতুর্থে, শুভদৃষ্ট`, 'সুযশ।', 'tn 14.126'); }
          if (own(L1) && ucc('ma')) P(1, 'লগ্নেশ স্বগৃহে, মঙ্গল উচ্চে', 'রাজ্যলাভ।', 'tn 14.126');
          { const kb = Tj.kambula(T, L1, L10); if (kb && kendra('mo')) P(1, 'লগ্নেশ-দশমেশে কম্বূল, চন্দ্র কেন্দ্রে', sg('mo') === 3 ? 'চন্দ্র স্বরাশিতে — বিশাল রাজ্যলাভ।' : 'উত্তম রাজ্যলাভ।', 'tn 14.126', kb.name); }
          { const d = LORD[sg(L1)]; if (d !== L1) { const h = H(d); if ([6, 8, 12].includes(h)) P(-1, 'লগ্নেশের রাশিপতি অশুভ স্থানে', 'কার্যসিদ্ধি হয় না।', 'tn 14.127', `${GN[d]} ${ORDN[h]} ভাবে`); else if (h === 7) P(0, 'লগ্নেশের রাশিপতি সপ্তমে', 'কষ্টে সিদ্ধি।', 'tn 14.127'); } }
          if (deb(L1)) P(Tj.kambula(T, L1, L10) ? 0 : -1, 'লগ্নেশ নীচে', Tj.kambula(T, L1, L10) ? 'পদনাশ, তবে কম্বূল থাকায় কিছু শুভ।' : 'পদনাশ।', 'tn 14.132');
          if (L1 !== L10 && sg(L1) === sg(L10)) { const sl = Math.abs(g[L1].speed) < Math.abs(g[L10].speed) ? L1 : L10; P(kendra(sl) ? 1 : 0, 'পদ স্থির না চল', kendra(sl) ? 'স্থির।' : 'চল।', 'tn 14.135', `লগ্নেশ-দশমেশ এক রাশিতে; মন্দগতি ${GN[sl]} ${ORDN[H(sl)]} ভাবে`);
            if (rv(sl) && H(sl) === 4) P(-1, 'মন্দগতি গ্রহ বক্রী হয়ে চতুর্থে', Tj.kambula(T, L1, L10) ? 'পদচ্যুতি, তবে কম্বূলে শীঘ্র ফিরে পাওয়া।' : 'পদচ্যুতি।', 'tn 14.135'); }
        }
        if (ty === 'service') {
          if (kendra(L1) && !IT(L1, L6) && !IT(L1, L12)) P(0, 'মালিক বদল হবে কি', 'অন্য মালিক হবে না — এখানেই থাকা।', 'tn 14.71');
          { const o = P7.filter(k => k !== L1 && [3, 9].includes(H(k)) && IT(L1, k)); if (rv(L1) && o.length) P(0, 'মালিক বদল হবে কি', 'বক্রী লগ্নেশের ৩/৯-স্থ গ্রহের সঙ্গে ইত্থশাল — অন্যের অধীনে কাজ।', 'tn 14.71', nm(o)); }
          if (kendra(L1) && asta7(L1)) P(0, 'লগ্নেশ কেন্দ্রে অস্ত', 'জীবনভর এক মালিকের কাজ।', 'tn 14.72');
          if (L1 !== 'mo' && IT('mo', L1)) P(1, 'এই মালিক ভালো কি', 'চন্দ্রের লগ্নেশের সঙ্গে ইত্থশাল — এই মালিকই ভালো।', 'tn 14.73'); if (L7 !== 'mo' && IT('mo', L7)) P(0, 'এই মালিক ভালো কি', 'চন্দ্রের সপ্তমেশের সঙ্গে ইত্থশাল — অন্য মালিক ভালো।', 'tn 14.73');
          if (kendra(L1) && (IT(L1, L6) || IT(L1, L12))) P(0, 'এই মালিকে লাভ আছে কি', 'অন্য মালিকে ধনলাভ।', 'tn 15.73', it(IT(L1, L6) || IT(L1, L12)));
          if ((own(L1) || ucc(L1)) && kendra(L1) && L1 !== 'mo' && IT('mo', L1) && touch(L1, ben)) P(1, 'এই মালিকে লাভ আছে কি', 'নিজের মালিক থেকেই অপরিমিত লাভ।', 'tn 15.73');
          if ((own(L7) || ucc(L7)) && kendra(L7) && L7 !== 'mo' && IT('mo', L7) && touch(L7, ben)) P(0, 'এই মালিকে লাভ আছে কি', 'অন্য মালিক ধন দেবে।', 'tn 15.75');
          if (H(L1) === 6 || H('mo') === 6 || IT(L1, L6) || IT('mo', L6) || H(L6) === 1) P(1, 'ভৃত্য, পশু, বাহনের লাভ', 'লাভ হবে।', 'tn 14.75');
          if ([2, 7, 8].some(n => inH(n).some(ben))) P(1, '২/৭/৮-এ শুভগ্রহ', 'মালিক-ভৃত্য দুজনেরই ধন, আরোগ্য, সুখ।', 'tn 15.71');
          if ([2, 7, 8].some(n => inH(n).some(mal7))) P(-1, '২/৭/৮-এ ক্রূরগ্রহ', 'মালিক-ভৃত্য দুজনেরই নাশ।', 'tn 15.71', '', true);
        }
        if (ty === 'sibling') {
          if (tsee(L3, S(3))) { const b = touchS(S(3), ben) && touch(L3, ben), m = touchS(S(3), mal) && touch(L3, mal); P(b && !m ? 1 : m ? -1 : 0, 'তৃতীয়েশ তৃতীয়কে দেখে', b && !m ? 'শুভদৃষ্টিও আছে — ভাইবোন নীরোগ, সুস্থ।' : m ? 'পাপদৃষ্টি — ভাইবোন দুঃখী।' : 'শুভ-পাপ দৃষ্টি নেই।', 'tn 14.26'); }
          if ((H(L3) === 6 && IT(L3, L6)) || (H(L6) === 3 && touch(L3, mal))) P(-1, 'তৃতীয়েশ-ষষ্ঠেশের যোগ', 'ভাইবোনের অসুখ।', 'tn 14.27', '', true);
          if (asta7(L3)) P(-1, 'তৃতীয়েশ অস্ত', 'ভাইবোনের বড় ভয়।', 'tn 14.28', '', true);
        }
        if (ty === 'land') {
          { const tr = [L1, L4, 'mo'], it3 = tr.every((a, i) => tr.every((b, j) => i >= j || a === b || IT(a, b))), in4 = tr.every(k => H(k) === 4), aff = tr.some(k => touch(k, mal));
            if (it3 || in4) P(aff ? -1 : 1, 'লগ্নেশ, চতুর্থেশ, চন্দ্র', aff ? 'যোগ আছে, কিন্তু পাপের যোগ/দৃষ্টি — ভূমিলাভ হয় না।' : 'ভূমিলাভ।', 'tn 14.31'); }
          if (inH(1).some(mal7)) P(-1, 'চাষ — লগ্নে ক্রূর', P7.filter(mal).some(k => H(k) === 1 && rv(k)) ? 'চাষে চোরের উপদ্রব।' : 'চাষে চোরের উপদ্রব; লাভ চোরেরই।', ['tn 14.32', 'tn 14.33']);
          if (inH(1).some(ben)) P(1, 'চাষ — লগ্নে শুভ', 'চাষে সাফল্য।', 'tn 14.33'); if (inH(4).some(mal7)) P(-1, 'চাষ — চতুর্থে ক্রূর', 'চাষি জমি ছেড়ে চলে যায়।', 'tn 14.34');
          if (inH(7).some(ben)) P(1, 'চাষ — সপ্তমে শুভ', 'ফসল ভালো।', 'tn 14.34'); else if (inH(7).some(mal7)) P(-1, 'চাষ — সপ্তমে ক্রূর', 'ফসল হয় না।', 'tn 14.34');
          if (H(L10) === 10 || touchS(S(10), ben)) P(1, 'দশমে দশমেশ বা শুভের যোগ-দৃষ্টি', 'গাছপালা ভালো।', 'tn 14.35');
          { const lb = touch(L1, ben) || inH(1).some(ben), lm = touch(L1, mal) || inH(1).some(mal7); if (lb || lm) P(lb && !lm ? 1 : lm && !lb ? -1 : 0, 'ভাড়া — লগ্ন/লগ্নেশে', lb && !lm ? 'শুভ।' : lm && !lb ? 'অশুভ।' : 'মিশ্র।', 'tn 14.36'); }
          if (inH(7).some(mal7)) P(-1, 'ভাড়া — সপ্তমে ক্রূর', 'ভাড়াটের দিক থেকে অনর্থ।', 'tn 14.37'); if (inH(10).some(mal7)) P(-1, 'ভাড়া — দশমে ক্রূর', 'শুরুতে ভাড়া ঠিকমতো মেলে না।', 'tn 14.37'); if (inH(4).some(mal7)) P(-1, 'ভাড়া — চতুর্থে ক্রূর', 'শেষে ক্ষতি।', 'tn 14.38');
        }
        if (ty === 'hope') {
          { const x = IT(L1, L11); if (x) P(x.asp === 'mitra' ? 1 : 0, 'আশা পূরণ হবে কি — লগ্নেশ-একাদশেশের ইত্থশাল', x.asp === 'mitra' ? 'মিত্রদৃষ্টি — শীঘ্র।' : 'শত্রুদৃষ্টি — অনেক দিনে।', 'tn 14.137', it(x)); }
          { const kb = Tj.kambula(T, L1, L11); if (kb && kendra(L1)) P(1, 'লগ্নেশ কেন্দ্রে, চন্দ্রের সঙ্গে কম্বূল', `আশা পূর্ণ হবে — ${MOV(sg(L1)) ? 'চর রাশি: শীঘ্র' : FIX(sg(L1)) ? 'স্থির রাশি: অনেক দিনে' : 'দ্বিস্বভাব: কিছু দেরিতে'}।`, 'tn 14.137', kb.name); }
          { const x = IT(L1, L11), ex = H(L1) === 11 && H(L11) === 1; if ((x && x.asp === 'mitra') || ex) { const w = kendra(L1) && kendra(L11) ? 'আগে থেকেই মৈত্রী' : panaphara(L1) && panaphara(L11) ? 'সামনে প্রীতি হবে' : apok(L1) && apok(L11) ? 'পরস্পর অত্যন্ত প্রেম' : 'প্রীতি থাকবে'; P(1, 'বন্ধুর সঙ্গে প্রীতি', w + '।', 'tn 14.140'); } }
          { const w = [L1, 'mo'].filter(k => (kendra(k) || panaphara(k)) && P7.some(x => ben(x) && x !== k && IT(k, x))); if (w.length) P(1, 'গোপন কাজ সিদ্ধ হবে কি', 'সিদ্ধ হবে।', 'tn 14.141', `কেন্দ্র/পণফরে ${nm(w)}, শুভগ্রহের সঙ্গে ইত্থশাল`); }
        }
        if (ty === 'captive') {
          { const sa = 'sa'; if ([4, 8, 5, 9].includes(H(sa)) && mal(LORD[sg(sa)]) && touch(sa, mal)) P(-1, 'পাপরাশিতে শনি ৪/৮/৫/৯-এ, পাপদৃষ্ট', 'বন্ধন নিশ্চিত।', 'tn 15.12', '', true); }
          P(0, 'বন্ধন কতদিনের — লগ্ন', FIX(L) ? 'স্থির লগ্ন — দীর্ঘ বন্ধন।' : MOV(L) ? 'চর লগ্ন — শীঘ্র মুক্তি।' : 'দ্বিস্বভাব — বন্ধন, পরে মুক্তি।', 'tn 15.12', '', true);
          if (inH(1).some(mal7) && !inH(7).some(mal7) && !inH(8).some(mal7)) P(1, 'লগ্নে ক্রূর', 'বাঁধা পড়েনি, মারাও যায়নি।', 'tn 15.158', '', true);
          { const m = P7.filter(k => mal(k) && [5, 9, 4, 8, 7].includes(H(k)) && touch(k, mal)); if (m.length) P(-1, '৫/৯/৪/৮/৭-এ পাপদৃষ্ট ক্রূর', 'বাঁধা পড়েছে।', 'tn 15.158', nm(m), true); }
          if (inH(1).some(mal7) && (inH(7).some(mal7) || inH(8).some(mal7))) P(1, 'লগ্ন ও ৭/৮ দুইয়েই ক্রূর', 'ধরা পড়ে মার খেয়ে পরে ছাড়া পেয়েছে / শীঘ্র মুক্তি।', ['tn 15.159', 'tn 15.160'], '', true);
          else if (inH(7).some(mal7) || inH(8).some(mal7)) P(-1, '৭/৮-এ ক্রূর', 'বাঁধা পড়েছে।', ['tn 15.159', 'tn 15.160'], '', true);
          if ([1, 4, 7, 10].every(n => [1, 4, 7, 10].includes(H(lord(n))))) P(-1, 'সব কেন্দ্রেশ কেন্দ্রে', 'এ বছর মুক্তি নেই।', 'tn 15.164', '', true); else if (kendra(L1) && deb(L1)) P(-1, 'লগ্নেশ নীচ হয়ে কেন্দ্রে', 'মুক্তি নেই।', 'tn 15.164', '', true);
          if (kendra(L1) && touch(L1, k => k === 'ma')) P(-1, 'কেন্দ্রস্থ লগ্নেশে মঙ্গলের যোগ-দৃষ্টি', 'অনেক পীড়া, বন্ধন, প্রহার।', 'tn 15.165', '', true);
          if ([12, 1].includes(H(L1)) && IT(L1, L12)) P(1, 'লগ্নেশ ১২/১-এ দ্বাদশেশে ইত্থশালী', 'বন্দি পালায়।', 'tn 15.166', '', true);
          { const o = [L3, L9].filter(k => k !== L1 && H(k) === 12 && IT(k, L1)); if (o.length) P(1, 'তৃতীয়েশ/নবমেশ দ্বাদশে, লগ্নেশে ইত্থশালী', 'বন্দি পালায়।', 'tn 15.167', nm(o), true); }
          if (['sa', 've'].every(asta7)) P(1, 'শনি ও শুক্র অস্ত', 'বন্ধন থেকে মুক্তির সম্ভাবনা।', 'tn 15.170', '', true);
        }
        if (ty === 'rumour') {
          const tri = [sg('mo'), L, sg(L1)], bS = tri.every(s => touchS(s, ben)), mS = tri.every(s => touchS(s, mal7));
          if (rv(L1)) P(-1, 'শোনা খবর — লগ্নেশ বক্রী', 'খবর মিথ্যা।', 'tn 15.182');
          else if (bS && P7.filter(ben).some(kendra)) P(1, 'শোনা খবর', 'কেন্দ্রে শুভ; চন্দ্র, লগ্ন, লগ্নেশ শুভের যোগ-দৃষ্টিতে — সত্য ও শুভ।', 'tn 15.181');
          else if (mS) P(-1, 'শোনা খবর', 'চন্দ্র, লগ্ন, লগ্নেশ পাপের যোগ-দৃষ্টিতে — সত্য, কিন্তু অশুভ।', 'tn 15.182');
          else P(0, 'শোনা খবর', 'এই গ্রন্থের যোগ পুরো মেলেনি।', 'tn 15.181');
        }
        if (ty === 'dream') {
          const DR = { su: 'রাজা, আগুন, অস্ত্র, লাল জিনিস', mo: 'সাদা ফুল, সাদা কাপড়, সুগন্ধ, নারী', ma: 'রক্ত, মাংস, প্রবাল, সোনা', me: 'আকাশে গমন', ju: 'ধন ও বন্ধুর সঙ্গে মিলন', ve: 'জলে অবগাহন', sa: 'উঁচুতে চড়া' };
          if ((H('su') === 1 && touchS(L, k => k === 'mo')) || (H('su') === 1 && H('mo') === 1)) P(0, 'স্বপ্ন দেখেছে কি', 'দেখেছে।', 'tn 15.148');
          const inL = inH(1).filter(k => DR[k]), nl = LORD[T.lagna.vargas[9]];
          P(0, 'স্বপ্নে কী দেখেছে', inL.length ? inL.map(k => `${GN[k]}: ${DR[k]}`).join('; ') + '।' : `লগ্নে গ্রহ নেই — লগ্ন-নবাংশপতি ${GN[nl]} ধরে: ${DR[nl]}।`, ['tn 15.144', 'tn 15.145', 'tn 15.146'], inL.length > 1 ? 'একাধিক গ্রহ — যে বলী তার ফল প্রধান (১৫.১৪৭); বল আলাদা দেখা হয়নি' : '');
        }
        if (ty === 'meal') {
          const RASA = { su: 'কটু', mo: 'লবণ', ma: 'তিক্ত', me: 'মিশ্র', ju: 'মধুর', ve: 'অম্ল', sa: 'কষায়' };
          P(0, 'কতবার খেয়েছে', FIX(L) ? 'একবার।' : DUAL(L) ? 'দুবার।' : 'বহুবার।', 'tn 15.130');
          { const v = P7.filter(k => tsee(k, L)); if (v.length) P(0, 'খাবারের রস', v.map(k => `${GN[k]}: ${RASA[k]}`).join('; ') + '।', ['tn 15.127', 'tn 15.128'], 'লগ্নকে যে গ্রহ দেখে; একাধিক হলে বলের ক্রমে'); }
          { const it_ = P7.filter(k => k !== 'mo' && IT('mo', k)), is_ = P7.filter(k => k !== 'mo' && IS('mo', k));
            if (it_.some(ben) && is_.some(mal)) P(1, 'খাবার কেমন', 'উত্তম, প্রিয় অন্ন।', 'tn 15.134'); else if (it_.some(mal) && is_.some(ben)) P(-1, 'খাবার কেমন', 'ঘি-মধুহীন কদন্ন।', 'tn 15.134'); else if (it_.some(mal) && is_.some(mal)) P(-1, 'খাবার কেমন', 'অন্যের কাছ থেকে পেয়েও খাওয়া যায় না।', 'tn 15.134');
            const W = { ju: 'সম্মানের সঙ্গে', su: 'অতি শুচি, তীক্ষ্ণ', ve: 'সুস্বাদু, হাসি-গানের মধ্যে', me: 'বহু লোকের ভিড়ে' }; const w = it_.filter(k => W[k]); if (w.length) P(0, 'চন্দ্রের ইত্থশাল ধরে', w.map(k => `${GN[k]}: ${W[k]}`).join('; ') + '।', ['tn 15.135', 'tn 15.136'], ''); }
          if (H('mo') === 1 && tseeG(LORD[sg('mo')], 'mo')) P(1, 'চন্দ্র লগ্নে, নিজের রাশিপতির দৃষ্টিতে', 'সুখে আহার।', 'tn 15.136');
          if (sg('mo') === sg('ma') || (kendra('mo') && kendra('ma'))) { if (IT('mo', 'ma') || sg('mo') === sg('ma')) P(1, 'নিমন্ত্রণে খাবার — চন্দ্র-মঙ্গল', 'পূর্ণ, উত্তম ভোজন।', 'tn 15.138'); }
          if (kendra('sa')) P(-1, 'নিমন্ত্রণে খাবার — শনি কেন্দ্রে', 'কুৎসিত ভোজন।', 'tn 15.138'); if (IT('me', 've')) P(1, 'নিমন্ত্রণে খাবার — বুধ-শুক্রের ইত্থশাল', 'ইচ্ছামতো অন্ন।', 'tn 15.138');
          if (IT(L4, L11) && touch(L4, ben)) P(1, 'চতুর্থেশ-একাদশেশের ইত্থশাল, শুভের যোগ-দৃষ্টি', 'উত্তম ভোজন।', 'tn 15.143');
        }
        if (ty === 'ship') {
          if (P7.filter(ben).some(kendra) && !P7.some(k => mal(k) && kendra(k))) P(1, 'কেন্দ্রে শুভ, পাপ অন্যত্র', 'নৌকা/জাহাজ কুশল, জয় ও অর্থ দেবে।', 'tn 15.173');
          if (rv(L1) && rv(L4)) { const b = touch(L1, ben) || touch(L4, ben); P(0, 'লগ্নেশ-চতুর্থেশ বক্রী', b ? 'মাঝপথ থেকে ফিরে আসবে — শুভদৃষ্টি: পণ্যসহ কুশলে।' : 'মাঝপথ থেকে ফিরে আসবে — পণ্য ছাড়া।', 'tn 15.175'); }
          if (inH(8).some(ben)) P(1, 'অষ্টমে শুভগ্রহ', 'নৌকা লাভ ও সুখ দেবে।', 'tn 15.175');
          { const ownS = k => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter(s => LORD[s] === k); const no = [L1, L8].every(k => !ownS(k).some(s => tsee(k, s)));
            if (no) P(-1, 'লগ্নেশ-অষ্টমেশ নিজের রাশি দেখে না', 'যান ডোবার যোগ।', 'tn 15.178'); }
          if (H(L1) === 7 && H(L8) === 7) P(0, 'লগ্নেশ-অষ্টমেশ সপ্তমে', 'পণ্য জলে ফেলে দিতে হবে; নৌকা ঘরে ফিরবে।', 'tn 15.179');
          { const m = LORD[sg('mo')]; if (L1 !== m && Tj.aspect(sg(L1), sg(m)) === 'shatru' && sg(L1) !== sg(m)) P(-1, 'লগ্নেশ-চন্দ্ররাশিপতি শত্রুদৃষ্টিতে', 'নৌকার লোকদের মধ্যে কলহ।', 'tn 15.180'); }
          if ([L1, LORD[sg('mo')], 'mo'].some(k => k !== L8 && Tj.aspect(sg(L8), sg(k)) === 'shatru' && sg(L8) !== sg(k))) P(-1, 'অষ্টমেশের শত্রুদৃষ্টি লগ্নেশ/চন্দ্র/চন্দ্ররাশিপতিতে', 'নৌকার মালিকের নাশ।', 'tn 15.177', '', true);
        }
        if (ty === 'spouse') {
          const sunBelow = [1, 2, 3].includes(H('su')), veA = [5, 6, 7].includes(H('ve'));
          if (rv('ve')) P(1, 'শুক্র বক্রী', 'রুষ্টা স্ত্রী ফিরে আসবে।', 'tn 14.84');
          else if (IS('ve', 'su')) P(1, 'শুক্র রবিকে ছেড়ে এগিয়ে গেছে (ঈশরাফ)', 'ফিরে আসবে।', 'tn 14.85');
          else if (sunBelow) P(-1, 'রবি লগ্ন থেকে চতুর্থের মধ্যে', 'ফিরবে না।', 'tn 14.85');
          else if (veA) P(-1, 'শুক্র চতুর্থ থেকে সপ্তমের মধ্যে', 'ফিরবে না।', 'tn 14.85');
          else P(0, 'রুষ্টা স্ত্রী', 'এই গ্রন্থের যোগ মেলেনি — রুষ্টাই থাকে।', 'tn 14.85');
          P(0, 'কত দিনে', c.kshina ? 'ক্ষীণ চন্দ্র — অনেক দিনে।' : 'পূর্ণ চন্দ্র — শীঘ্র।', 'tn 14.85');
        }
        // ---- tn 14.86–98 and 16.30–35: questions about a woman (all sensitive; Bengali in the app's own words from the Sanskrit) ----
        if (ty === 'woman') {
          const LM = [...new Set([L1, 'mo'])], dsg = k => g[k].vargas && g[k].vargas[3];
          // 14.86–87: is the maiden faultless?
          { const xs = [L, sg(L1), sg('mo')], fx = xs.filter(FIX).length, mv = xs.filter(MOV).length;
            if (fx === 3) P(1, 'কুমারী নির্দোষ কি — লগ্ন, লগ্নেশ ও চন্দ্র স্থির রাশিতে', 'নির্দোষ।', 'tn 14.86', '', true);
            else if (mv === 3) P(-1, 'কুমারী নির্দোষ কি — লগ্ন, লগ্নেশ ও চন্দ্র চর রাশিতে', 'দোষ ঘটেছে।', 'tn 14.87', '', true);
            else if (DUAL(sg('mo')) && MOV(L)) P(0, 'কুমারী নির্দোষ কি — চন্দ্র দ্বিস্বভাবে, লগ্ন চর', 'অল্প দোষ।', 'tn 14.87', '', true);
            else P(0, 'কুমারী নির্দোষ কি', `লগ্ন ${RN[L]}, লগ্নেশ ${RN[sg(L1)]}, চন্দ্র ${RN[sg('mo')]} — স্থির-চর মিশ্র; শ্লোকের তিন অবস্থার কোনোটি পুরো মেলেনি।`, ['tn 14.86', 'tn 14.87'], '', true); }
          // 14.88–89
          if (sg('mo') === sg('ma') && !FIX(sg('mo'))) P(-1, 'চন্দ্র-মঙ্গল এক রাশিতে (স্থির নয়)', 'গোপনে অন্যের সঙ্গ হয়েছে।', 'tn 14.88', '', true);
          if (H('sa') === 1 && H('mo') === 1) P(-1, 'শনি-চন্দ্র লগ্নে', 'প্রকাশ্যে ভোগ হয়েছে।', 'tn 14.88', '', true);
          if ([1, 4, 7, 10].includes(H('ma')) && [1, 4, 7, 10].includes(H('sa')) && (sg('ve') === 7 || dsg('ve') === 7) && tseeG('mo', 've'))
            P(-1, 'মঙ্গল-শনি কেন্দ্রে, শুক্র বৃশ্চিকে বা বৃশ্চিক-দ্রেষ্কাণে, চন্দ্রদৃষ্ট', 'নিঃসন্দেহে দোষ ঘটেছে।', 'tn 14.89', '', true);
          // 14.90–92: delivered before? will deliver?
          if (sg('ve') === 10 && sg('me') === 4) P(0, 'প্রসূতা কি — শুক্র কুম্ভে, বুধ সিংহে', 'প্রসব হয়নি।', 'tn 14.90', '', true);
          if ([7, 1].includes(sg('ve')) && [7, 1].includes(sg('me'))) P(0, 'প্রসূতা কি — শুক্র-বুধ বৃশ্চিক/বৃষে', 'প্রসব হয়েছে।', 'tn 14.90', '', true);
          { const q = ['ma', 'me', 've', 'mo'];
            if (q.every(k => DUAL(sg(k)) && sg(k) !== 8)) P(0, 'মঙ্গল, বুধ, শুক্র, চন্দ্র ধনু ছাড়া দ্বিস্বভাবে', 'সামনে প্রসব আছে।', 'tn 14.91', '', true);
            else if (q.every(k => sg(k) === 8)) P(0, 'মঙ্গল, বুধ, শুক্র, চন্দ্র ধনুতে', 'আগেও প্রসব হয়নি, সামনেও নয়।', 'tn 14.91', '', true); }
          { const kr = P7.filter(k => mal(k)), m = kr.filter(k => MOV(sg(k))).length, f = kr.filter(k => FIX(sg(k))).length;
            if (kr.length) P(0, 'সন্তানের জনক নিয়ে সংশয়ের প্রশ্ন — ক্রূরগ্রহের রাশি', m && !f ? 'ক্রূর চর রাশিতে — অন্য পুরুষ থেকে।' : f && !m ? 'ক্রূর স্থির রাশিতে — নিজের স্বামী থেকে।' : 'মিশ্র — মিশ্র (সংশয়) বলতে হবে।', 'tn 14.92', kr.map(k => `${GN[k]} ${RN[sg(k)]}`).join(', '), true); }
          // 14.93
          { const L5 = lord(5), bt = [1, 5].some(n => P7.some(b => ben(b) && (H(b) === n || tsee(b, S(n))))) || P7.some(b => ben(b) && (tseeG(b, L1) || tseeG(b, L5))),
              mt = ['sa', 'ma'].some(k => tsee(k, L) || tsee(k, S(5)) || tseeG(k, L1) || tseeG(k, L5));
            if (bt || mt) P(bt && !mt ? 1 : mt && !bt ? -1 : 0, 'গর্ভ স্বামীর না অন্যের', bt && !mt ? 'লগ্ন/পঞ্চম ও তাদের অধিপতিতে শুভযোগ-দৃষ্টি — নিজ স্বামীর।' : mt && !bt ? 'শনি-মঙ্গলের দৃষ্টি — অন্য পুরুষের।' : 'শুভ ও শনি-মঙ্গল দুয়েরই দৃষ্টি — স্থির করা যায় না।', 'tn 14.93', '', true); }
          // 14.94–98
          { const withMa = LM.filter(k => k !== 'ma' && IT(k, 'ma')), other = [];
            if (withMa.length) { P(-1, `${withMa.map(k => GN[k]).join(' ও ')} মঙ্গলের সঙ্গে মুথশিল (ইত্থশাল)`, 'নিজের ঘরেই অন্য পুরুষে আসক্ত।', 'tn 14.94', 'শ্লোকে "একাংশে" — অংশের মিল দেখা হয়নি।', true);
              if ([0, 7].includes(sg('ma'))) P(-1, 'মঙ্গল স্বরাশিতে', 'জারের জন্য অন্য দেশে চলে যায়।', 'tn 14.95', '', true); }
            for (const [k, t, s] of [['su', 'রাজপুরুষের দ্বারা ভোগ।', 'tn 14.95'], ['me', 'লেখক (কেরানি) পুরুষের সঙ্গে।', 'tn 14.96']]) if (LM.some(x => x !== k && IT(x, k))) other.push([k, t, s]);
            if (([1, 6].includes(sg('ve'))) && LM.some(x => x !== 've' && IT(x, 've'))) other.push(['ve', 'নারীর সঙ্গেই (স্ত্রী-সম্পর্ক)।', 'tn 14.96']);
            for (const [k, t, s] of other) P(-1, `লগ্নেশ/চন্দ্রের ${({ su: 'রবির', me: 'বুধের', ve: 'শুক্রের' })[k]} সঙ্গে মুথশিল`, t, s, '', true);
            if (!withMa.length && !other.length) P(1, 'সতী না কুলটা', 'শ্লোকের যোগগুলি নেই — বিপরীতে সুচরিত্রা।', 'tn 14.96', '', true);
            const sep = LM.filter(k => k !== 'ma' && IS(k, 'ma'));
            if (sep.length) { const why = [];
              if (tseeG('ju', 'ma')) why.push('বৃহস্পতির দৃষ্টি — ছেলের ভয়ে'); if (tseeG('su', 'ma')) why.push('রবির দৃষ্টি — রাজভয়ে');
              if (tseeG('ve', 'ma')) why.push('শুক্রের দৃষ্টি — অন্য নারীর ভয়ে'); if (sg('ve') === sg('me') && tseeG('ve', 'ma')) why.push('শুক্র-বুধ এক রাশি থেকে দেখে — জার বৃদ্ধ, লজ্জায় ছেড়ে দেয়');
              P(0, `মঙ্গল ${sep.map(k => GN[k]).join('/')}-এর থেকে মূসরিফ (সরে যাচ্ছে)`, `জার-সম্পর্ক ছেড়ে যাচ্ছে${why.length ? ': ' + why.join('; ') : ''}।`, ['tn 14.97', 'tn 14.98'], '', true); } }
          // 16.30–31: whom, and of what age (planets in the 7th)
          { const s7 = inH(7), W = { su: 'পরস্ত্রী', ve: 'পরস্ত্রী', ma: 'পরস্ত্রী', ju: 'নিজের স্ত্রী', me: 'বেশ্যা', sa: 'নীচকুলের নারী' }, A = { mo: c.kshina ? 'কুমারী (বাল চন্দ্র)' : 'চন্দ্রের অবস্থা অনুযায়ী বয়স', me: 'কুমারী', sa: 'বৃদ্ধা', su: 'প্রসূতা', ju: 'প্রসূতা', ma: 'কর্কশা', ve: 'কর্কশা' };
            if (s7.length) P(0, `সঙ্গিনী কে — সপ্তমে ${s7.map(k => GN[k]).join(', ')}`, s7.map(k => `${GN[k]}: ${W[k] ? W[k] + '; ' : ''}${A[k]}`).join(' · ') + '।', ['tn 16.30', 'tn 16.31'], 'শ্লোকে "অস্তে" = সপ্তমে ধরা (হিন্দি টীকার মতো)। "বাল চন্দ্র" ক্ষীণ চন্দ্র ধরা।', true);
            else P(0, 'সঙ্গিনী কে', 'সপ্তম শূন্য — ১৬.৩০–৩১-এর ফল প্রযোজ্য নয়।', 'tn 16.30', '', true); }
          // 16.32–35
          if ([1, 4, 7, 10].includes(H('mo'))) { const b = P7.filter(k => ben(k) && k !== 'mo' && IT('mo', k)), m = P7.filter(k => mal(k) && k !== 'mo' && IT('mo', k));
            if (b.length) P(1, `কেন্দ্রস্থ চন্দ্রের শুভ ${b.map(k => GN[k]).join(', ')}-র সঙ্গে ইত্থশাল`, 'অতি সুখ, বিলাস ও হাসি।', 'tn 16.32', '', true);
            if (m.length) P(-1, `কেন্দ্রস্থ চন্দ্রের ক্রূর ${m.map(k => GN[k]).join(', ')}-র সঙ্গে ইত্থশাল`, 'রাগের সঙ্গে।', 'tn 16.32', '', true);
            if (P9.some(k => mal(k) && k !== 'mo' && sg(k) === sg('mo'))) P(-1, 'চন্দ্র ক্রূরযুক্ত', 'নর-নারীর কলহ, অথবা সঙ্গমে নারীর পীড়া।', ['tn 16.32', 'tn 16.33'], '', true); }
          if (H('ju') === 1 && H('ve') === 7 && H('mo') === 4) P(1, 'লগ্নে বৃহস্পতি, সপ্তমে শুক্র, চতুর্থে চন্দ্র', 'বিলাস ও হাসির সঙ্গে।', 'tn 16.33', '', true);
          if (P7.some(k => ben(k) && k !== 'mo' && (IT('mo', k) || sg(k) === sg('mo')))) P(0, 'চন্দ্রের শুভগ্রহের সঙ্গে যোগ', 'রজে ফুলের মতো সুগন্ধ।', 'tn 16.34', '', true);
          if (sg('mo') === 3 || sg('mo') === 1) P(0, 'চন্দ্র স্বক্ষেত্রে বা উচ্চে', 'প্রাসাদে (পাকা ঘরে) রতি।', 'tn 16.34', '', true);
          if (DUAL(L)) P(0, 'দ্বিস্বভাব লগ্ন', 'নিজের স্ত্রী।', 'tn 16.34', '', true);
          if (MOV(L) && H('ma') === 1 && H('ve') === 1) P(0, 'চর লগ্নে মঙ্গল-শুক্র', 'পরস্ত্রী।', 'tn 16.35', 'শ্লোকে "সারসিতে" — মঙ্গল-শুক্র লগ্নে ধরা।', true);
          if ([1, 4, 7, 10].includes(H('sa'))) P(0, 'কেন্দ্রে শনি', 'দিনের রতি।', 'tn 16.35', '', true);
        }
      }
      out.tnTally = { plus: tn.filter(x => x.pol > 0 && (!x.sensitive || opt.showSens)).length, minus: tn.filter(x => x.pol < 0 && (!x.sensitive || opt.showSens)).length };
    }
    { const PB = root.PrashnaBhushana || (typeof require !== 'undefined' && require('./prashnabhushana.js')); out.pbh = PB ? PB.evaluate(T, type) : [];
      if (TYPES[type] && TYPES[type].sensitive) out.pbh.forEach(x => { x.sensitive = true; });
      const PMg = root.PrashnaMarga || (typeof require !== 'undefined' && require('./prashnamarga.js')); out.pm = PMg ? PMg.evaluate(T, type) : [];
      if (TYPES[type] && TYPES[type].sensitive) out.pm.forEach(x => { x.sensitive = true; });
      out.pbhTally = { plus: out.pbh.filter(x => x.pol > 0 && (!x.sensitive || opt.showSens)).length, minus: out.pbh.filter(x => x.pol < 0 && (!x.sensitive || opt.showSens)).length }; }
    return out;
  }
  const ODD_H = h => h % 2 === 1;

  // Bṛhajjātaka 26, Laghujātaka 16, Bṛhatparāśara 58.51–59
  const RTU = ['শিশির', 'বসন্ত', 'গ্রীষ্ম', 'বর্ষা', 'শরৎ', 'হেমন্ত'];
  const RTU_G = { sa: 0, ve: 1, ma: 2, su: 2, mo: 3, me: 4, ju: 5 };            // Bṛhajjātaka 2.12, 26.2
  const RTU_SWAP = { mo: 've', me: 'ma', ju: 'sa', ve: 'mo', ma: 'me', sa: 'ju' };   // 26.3: in the other ayana
  const RTU_SIGNS = [[9, 10], [11, 0], [1, 2], [3, 4], [5, 6], [7, 8]];         // the Sun's signs of each ṛtu
  const LUNAR = ['চৈত্র', 'বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন'];
  const RGUN = [7, 10, 8, 4, 10, 5, 7, 8, 9, 5, 11, 12], GGUN = { ju: 10, ma: 8, ve: 7, me: 5, su: 5, mo: 5, sa: 5 };
  function nasta(T, c, opt) {
    const g = Object.fromEntries(T.grahas.map(x => [x.key, x])), L = T.lagna.rashi, deg = T.lagna.lon % 30;
    const items = [], it = (name, phala, src, why) => items.push({ name, phala, why, src: [].concat(src) });
    // ayana
    const uttara = deg < 15, uttaraSun = [9, 10, 11, 0, 1, 2].includes(g.su.rashi);
    it('অয়ন', `${uttara ? 'উত্তরায়ণে' : 'দক্ষিণায়নে'} জন্ম।`, 'bj 26.1', `প্রশ্নলগ্ন রাশির ${uttara ? 'পূর্বার্ধে' : 'উত্তরার্ধে'}`);
    it('অয়ন — বৃহৎপরাশরের মত', `${uttaraSun ? 'উত্তরায়ণে' : 'দক্ষিণায়নে'} জন্ম।`, 'bphs 58.51', `প্রশ্নকালে সূর্য ${RN[g.su.rashi]} রাশিতে`);
    // year from Jupiter
    const dIdx = Math.floor(deg / 10), jSign = (L + 4 * dIdx) % 12;
    let years = '';
    try {
      const sp = G8().spans(T, 'ju', T.jd - 100 * 365.25, 100, l => Math.floor(l / 30), 5).filter(s => s.key === jSign && (s.end || T.jd) - s.start > 30);
      const fy = jd => Jy().jdToLocal(jd, T.tz.offset).y;
      const age = opt.age ? +opt.age : null;
      const list = sp.map(s => ({ a: fy(s.start), b: fy(s.end || T.jd) })).filter((x, i, arr) => !i || x.a !== arr[i - 1].a);
      const fit = age ? list.filter(x => Math.abs((fy(T.jd) - x.a) - age) <= 6 || Math.abs((fy(T.jd) - x.b) - age) <= 6) : list;
      years = (fit.length ? fit : list).map(x => x.a === x.b ? bn(x.a) : `${bn(x.a)}–${bn(x.b)}`).join(', ');
    } catch (e) { years = ''; }
    it('জন্মবর্ষ', `বৃহস্পতি ${RN[jSign]} রাশিতে থাকার বছর: ${years || '—'}${opt.age ? ` (আনুমানিক বয়স ${bn(opt.age)} ধরে বাছাই)` : ' — বয়স অনুমান করে বাছতে হবে'}।`, ['bj 26.2', 'bphs 58.54'], `লগ্ন ${['প্রথম', 'দ্বিতীয়', 'তৃতীয়'][dIdx]} দ্রেষ্কাণে — লগ্ন থেকে ${['১ম', '৫ম', '৯ম'][dIdx]} রাশি ${RN[jSign]}`);
    // ṛtu and month
    const inL = T.grahas.filter(x => P7.includes(x.key) && x.rashi === L).map(x => x.key);
    let rk = inL.length ? inL.sort((a, b) => (c.strength(b) || 0) - (c.strength(a) || 0))[0] : LORD[T.lagna.vargas[3]];
    const by = inL.length ? `লগ্নে ${GN[rk]}` : `লগ্নের দ্রেষ্কাণপতি ${GN[rk]}`;
    let r = RTU_G[rk];
    const rUttara = [0, 1, 2].includes(r);
    let swapped = false;
    if (rk !== 'su' && rUttara !== uttara) { r = RTU_G[RTU_SWAP[rk]]; swapped = true; }
    const half = (deg % 10) < 5 ? 0 : 1, mSign = RTU_SIGNS[r][half], frac = ((deg % 10) % 5) / 5;
    it('ঋতু ও মাস', `${RTU[r]} ঋতু, তার ${half ? 'দ্বিতীয়' : 'প্রথম'} মাস — সূর্য ${RN[mSign]} রাশিতে; মাসের প্রায় ${bn(Math.floor(frac * 30) + 1)} দিনে (অনুপাতে)।`, ['bj 26.2-3', 'bj 2.12'], by + (swapped ? '; অয়ন বিপরীত বলে ঋতু বদল (২৬.৩)' : ''));
    it('তিথি — অন্য মত', `সূর্য যত অংশে (${bn(Math.floor(g.su.lon % 30) + 1)}), তত তিথি।`, ['bj 26.4', 'bphs 58.55']);
    it('চান্দ্র মাস — অন্য মত', `প্রশ্নকালে চন্দ্র ${RN[g.mo.rashi]} রাশিতে — ${LUNAR[g.mo.rashi]} মাস।`, 'bphs 58.56', 'বৃহজ্জাতক ২৬.৫-এর "কেউ বলেন": চন্দ্রের নবাংশ-রাশির নামের মাস');
    // day or night, and the hour
    const night = NIGHT.includes(L);
    it('দিন না রাত', `${night ? 'দিনে' : 'রাতে'} জন্ম; ${night ? 'দিনমানের' : 'রাত্রিমানের'} প্রায় ${bn(Math.round(deg / 30 * 100))}% পেরিয়ে (লগ্নের অংশের অনুপাতে)।`, ['bj 26.4', 'bphs 58.55'], `প্রশ্নলগ্ন ${RN[L]} ${night ? 'রাত্রিবলী' : 'দিবাবলী'} (বৃহজ্জাতক ১.১০)`);
    // janma rāśi and lagna
    const dMo = (g.mo.rashi - L + 12) % 12, jr = L === 11 ? 11 : (g.mo.rashi + dMo) % 12;
    it('জন্মরাশি (চন্দ্র)', `${RN[jr]}।`, ['bj 26.6', 'bphs 58.57-58'], L === 11 ? 'মীন লগ্নে মীনই' : `প্রশ্নলগ্ন থেকে চন্দ্র ${bn(dMo + 1)}ম — চন্দ্র থেকে ততদূর`);
    const tri = [L, (L + 4) % 12, (L + 8) % 12].sort((a, b) => T.grahas.filter(x => x.rashi === b).length - T.grahas.filter(x => x.rashi === a).length)[0];
    it('জন্মরাশি — অন্য মত', `লগ্ন ও তার ত্রিকোণের মধ্যে বলী: ${RN[tri]}।`, 'bj 26.5', 'বল এখানে গ্রহসংখ্যায়');
    const dSun = Math.floor((((g.su.lon - T.lagna.lon) % 360) + 360) % 360 / 10), jl2 = Math.floor(((g.su.lon + dSun * 10) % 360) / 30);
    it('জন্মলগ্ন', `প্রশ্নলগ্নের নবাংশ-রাশি: ${RN[T.lagna.vargas[9]]}; অন্য মতে (সূর্য থেকে ততগুলি দ্রেষ্কাণ): ${RN[jl2]}।`, ['bj 26.7', 'bphs 58.76']);
    // piṇḍa
    const occ = T.grahas.filter(x => P7.includes(x.key) && x.rashi === L).map(x => x.key);
    const mins = Math.floor(deg * 60), pinda = mins * RGUN[L] * occ.reduce((t, k) => t * GGUN[k], 1);
    const rem = (n, m) => { const r0 = (pinda * n) % m; return r0 === 0 ? m : r0; };
    const nk = rem(7, 27), alt = [((nk - 1 + 9) % 27) + 1, ((nk - 1 + 18) % 27) + 1];
    it('পিণ্ড থেকে', `পিণ্ড ${bn(pinda)} (লগ্নের ভুক্ত ${bn(mins)} কলা × রাশিগুণক ${bn(RGUN[L])}${occ.length ? ` × গ্রহগুণক ${occ.map(k => bn(GGUN[k])).join(' × ')}` : ''})। নক্ষত্র (×৭ ÷২৭): ${NAKN[nk - 1]} — অথবা ৯ যোগ/বিয়োগে ${alt.map(x => NAKN[x - 1]).join(', ')}। ঋতু (×১০ ÷৬): ${RTU[rem(10, 6) - 1]}; ঋতুর মাস (×১০ ÷২): ${rem(10, 2) === 1 ? 'প্রথম' : 'দ্বিতীয়'}; পক্ষ (×৮ ÷২): ${rem(8, 2) === 1 ? 'শুক্ল' : 'কৃষ্ণ'}; তিথি (×৮ ÷১৫): ${bn(rem(8, 15))}; দিন/রাত (×৭ ÷২): ${rem(7, 2) === 1 ? 'দিন' : 'রাত'}; লগ্ন (×৫ ÷১২): ${RN[rem(5, 12) - 1]}; নবাংশ (×৫ ÷৯): ${bn(rem(5, 9))}ম।`,
      ['bj 26.9-14', 'lj 16.1-6'], 'পিণ্ডের ভিত্তি লগ্নের ভুক্ত কলা — টীকার রীতি; শ্লোকে গুণক ও ভাজক বলা। অবশেষ শূন্য হলে শেষ বিকল্প।');
    return { items, note: 'নষ্টজাতক একাধিক রীতিতে — ফল মেলে না, তাই শ্লোকই বলে "যত্নে পরীক্ষা করে যেভাবে মেলে তা গ্রহণ করবে" (বৃহজ্জাতক ২৬.১৭)। নামের মাত্রা, ছায়া, প্রশ্নকর্তার দিক ও বসার ভঙ্গি দিয়ে যে রীতি (২৬.৮, ২৬.১৫–১৬, বৃ.প. ৫৮.৫৮–৫৯) তা এখানে নেওয়া হয়নি।' };
  }

  // Praśnamālā (the four-faced die: অ ব জ দ, thrown three times) — the answers are read from the book's own text
  const PM_L = ['অ', 'ব', 'জ', 'দ'];
  // the printed list has a few misprints (e.g. 14 "অবজ" again, with "অজব" in brackets); an entry is kept under its printed letters,
  //   the bracketed reading is shown with it, and a throw whose letters the list never prints is said to be missing
  function pashaParse(bnText) {
    const out = {}; for (const line of (bnText || '').split('\n')) {
      const m = line.match(/^\s*([০-৯0-9]+)\.\s*([অবজদ]{3})\s*(?:\(([অবজদ]{3})\))?\s*[—–-]\s*(.+)$/);
      if (m) (out[m[2]] = out[m[2]] || []).push({ n: m[1], alt: m[3] || null, t: m[4].trim() }); }
    return out;
  }
  // which Praśnaśiromaṇi chapters speak to each question type (chapter numbers of the import; titles are checked in the tests)
  const PS_CH = { gen: [1], lost: [62, 63, 64, 65, 66], travel: [16, 17, 18, 19, 20, 21, 22, 23, 24], enemy: [28, 29, 30, 31, 35, 36], disease: [37, 38], marriage: [11, 12, 13, 14, 15],
    child: [3, 5, 6, 7, 8, 9], trade: [2, 44, 68, 69, 70, 71], rain: [], thought: [1, 58] };
  // TN 16.16–16.19: for many questions at once, the lagna from the first syllable spoken — the varga's graha, odd letter odd sign
  const AKS = [['অআইঈউঊঋৠঌএঐওঔ', 'su', [4, 4]], ['কখগঘঙ', 'ma', [0, 7]], ['চছজঝঞ', 've', [6, 1]], ['টঠডঢণড়ঢ়', 'me', [2, 5]], ['তথদধন', 'ju', [8, 11]], ['পফবভম', 'sa', [10, 9]], ['যয়রলশষসহ', 'mo', [3, 3]]];
  function aksharaLagna(text) {
    const ch = [...String(text || '').normalize('NFC').trim()][0]; if (!ch) return null;
    for (const [ls, k, [o, e]] of AKS) { const i = [...ls].indexOf(ch); if (i < 0) continue; const pos = k === 'me' && i > 4 ? i - 3 : i; return { ch, graha: k, rashi: pos % 2 === 0 ? o : e, odd: pos % 2 === 0 }; }
    return null;
  }
  const Prashna = { evaluate, TYPES, nasta, PM_L, pashaParse, PS_CH, aksharaLagna };
  root.Prashna = Prashna;
  if (typeof module !== 'undefined') module.exports = Prashna;
})(typeof window !== 'undefined' ? window : globalThis);
