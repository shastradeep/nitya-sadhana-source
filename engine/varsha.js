// Varṣaphala (Tājika annual chart) — Tājikanīlakaṇṭhī, varṣatantra:
//   praveśa when the Sun returns to its natal sidereal longitude (6.3), munthā (1.62–63), pañcavargī bala (1.30–1.40),
//   friendship by position in the annual chart (1.41), trirāśipati (1.60–61), the five officials and the varṣeśa (1.64–67),
//   varṣeśa-phala (6.9–6.34) and munthā-phala (7.1–7.33).
(function (root) {
  const Tj = () => root.Tajika || require('./tajika.js');
  const Jy = () => root.Jyotish || require('./jyotish.js');
  const TZ_ = () => root.TZ || require('./tz.js');
  const RL = () => root.Rules || require('./rules.js');
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], WEEK = P7;
  const LORD = ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'];
  const NICA = { su: 190, mo: 213, ma: 118, me: 345, ju: 275, ve: 177, sa: 20 };         // 1.31–1.33: exaltation point + 180°
  const BEN = ['mo', 'me', 'ju', 've'], MAL = ['su', 'ma', 'sa'];                       // natural; Tājika has no "weak Moon" rule here
  // trirāśipati by the annual lagna (1.60–61): [day, night]
  const TRI_D = ['su', 've', 'sa', 've', 'ju', 'mo', 'me', 'ma', 'sa', 'ma', 'ju', 'mo'];
  const TRI_N = ['ju', 'mo', 'me', 'ma', 'su', 've', 'sa', 've', 'sa', 'ma', 'ju', 'mo'];
  const drekLord = lon => { const s = Math.floor(lon / 30), k = Math.floor((lon - 30 * s) / 10); return WEEK[([2, 0, 5][k] + s) % 7]; };   // 1.30–31
  const uccaBala = (k, lon) => { let x = ((lon - NICA[k]) % 360 + 360) % 360; if (x > 180) x = 360 - x; return x / 9; };            // 1.32
  // relation of graha k to graha l in a chart, by position (1.41): own 1, friend ¾, sama ½, enemy ¼ (1.40)
  const relOf = T => (k, l) => { if (k === l) return { f: 1, r: 'own' }; const g = x => T.grahas.find(y => y.key === x).rashi;
    const h = (g(l) - g(k) + 12) % 12 + 1; return [3, 5, 9, 11].includes(h) ? { f: 0.75, r: 'mitra' } : [2, 6, 8, 12].includes(h) ? { f: 0.5, r: 'sama' } : { f: 0.25, r: 'shatru' }; };
  // pañcavargī bala (1.39–1.40); rel(l) gives the factor for the varga-lord l
  function panca(k, lon, nav, rel) {
    const s = Math.floor(lon / 30), parts = [
      ['গৃহ', LORD[s], 30], ['হদ্দা', Tj().haddaLord(lon), 15], ['দ্রেষ্কাণ', drekLord(lon), 10], ['নবাংশ', LORD[nav], 5]].map(([n, l, full]) => { const x = rel(l); return { n, l, r: x.r, v: full * x.f }; });
    const u = uccaBala(k, lon); parts.splice(1, 0, { n: 'উচ্চ', l: null, r: null, v: u });
    const total = parts.reduce((a, x) => a + x.v, 0) / 4;
    return { parts, total, cls: total > 10 ? 'purna' : total > 5 ? 'madhya' : 'hina' };
  }
  const CLS = { purna: 'পূর্ণবলী', madhya: 'মধ্যবলী', hina: 'হীনবলী' };
  function balaAll(T) { const rel = relOf(T), out = {}; for (const k of P7) { const x = T.grahas.find(y => y.key === k); out[k] = panca(k, x.lon, x.vargas[9], l => rel(k, l)); } return out; }

  // the moment the Sun returns to its natal longitude, n years after birth
  function praveshaJd(natal, n) {
    const o = natal.opts, target = natal.grahas[0].lon; let jd = natal.jd + n * 365.256363;
    for (let i = 0; i < 12; i++) { const s = Jy().sunSid(jd, o), d = ((target - s.lon + 540) % 360) - 180; jd += d / (s.speed || 0.9856); if (Math.abs(d) < 1e-8) break; }
    return jd;
  }
  function varshaChart(natal, n, place) {
    const jd = praveshaJd(natal, n), J = Jy();
    let off = natal.tz.offset; for (let i = 0; i < 2; i++) { const d = J.jdToLocal(jd, off); off = TZ_().birthOffset(place, d, 'auto').offset; }
    const date = J.jdToLocal(jd, off);
    const T = J.chart({ date, place }, { ...natal.opts, clock: { manual: off } });
    return { T, jd, date, off };
  }

  function evaluate(natal, n, place) {
    const J = Jy(), T_ = Tj(), { T, date, off } = varshaChart(natal, n, place);
    const g = k => T.grahas.find(x => x.key === k), sg = k => g(k).rashi, L = T.lagna.rashi, H = k => (sg(k) - L + 12) % 12 + 1;
    const ctx = RL().context ? RL().context(T) : null, asta = k => !!(ctx && ctx.asta && ctx.asta(k));
    const B = balaAll(T), BN = balaAll(natal);
    const day = ((g('su').lon - T.lagna.lon + 360) % 360) > 180;
    const munLon = (natal.lagna.lon + 30 * n) % 360, mun = Math.floor(munLon / 30), munLord = LORD[mun], munH = (mun - L + 12) % 12 + 1;
    const off5 = [[LORD[natal.lagna.rashi], 'জন্মলগ্নেশ'], [LORD[L], 'বর্ষলগ্নেশ'], [munLord, 'মুন্থেশ'], [(day ? TRI_D : TRI_N)[L], 'ত্রিরাশিপতি'],
      [day ? LORD[sg('su')] : LORD[sg('mo')], day ? 'সূর্যরাশীশ (দিনে)' : 'চন্দ্ররাশীশ (রাতে)']];
    const roles = {}; for (const [k, r] of off5) (roles[k] = roles[k] || []).push(r);
    const cands = Object.keys(roles), sees = k => !!T_.aspect(sg(k), L);
    const IT = (a, b) => { if (a === b) return null; const x = T_.itthasala(T, a, b); return x && x.kind ? x : null; };
    const IS = (a, b) => { if (a === b) return null; const x = T_.itthasala(T, a, b); return x && x.isharafa ? x : null; };
    let vp, why;
    const seeing = cands.filter(sees), byB = a => a.slice().sort((x, y) => B[y].total - B[x].total);
    if (cands.every(k => B[k].cls === 'hina')) { vp = munLord; why = 'পাঁচ অধিকারীই হীনবলী — মুন্থেশ বর্ষেশ (১.৬৬)'; }
    else if (seeing.length) { const s = byB(seeing); if (s.length > 1 && Math.abs(B[s[0]].total - B[s[1]].total) < 1e-9) { vp = munLord; why = 'লগ্নদ্রষ্টা অধিকারীদের বল সমান — দৃষ্টির মাত্রা আলাদা মাপা হয়নি, তাই মুন্থেশ (১.৬৬)'; }
      else { vp = s[0]; why = `লগ্নকে দেখা অধিকারীদের (${s.map(k => J.GRAHA[k]).join(', ')}) মধ্যে সবচেয়ে বলী (১.৬৫)`; } }
    else { const s = byB(cands); if (s.length > 1 && Math.abs(B[s[0]].total - B[s[1]].total) < 1e-9) { const m = cands.find(k => k !== 'mo' && IT('mo', k)); vp = m || off5[4][0]; why = m ? 'কেউ লগ্ন দেখে না, বল সমান — চন্দ্রের ইত্থশালী অধিকারী (১.৬৭)' : 'কেউ লগ্ন দেখে না, বল সমান — দিনে সূর্যরাশীশ/রাতে চন্দ্ররাশীশ (১.৬৭)'; }
      else { vp = s[0]; why = 'কোনো অধিকারী লগ্ন দেখে না — সবচেয়ে বলী (১.৬৬)'; } }

    // touch = same sign, or a Tājika aspect inside the aspecting graha's dīptāṃśa
    const orbD = (b, d) => Math.abs(g(b).deg - d) <= T_.DIPTA[b];
    const touch = (k, f) => P7.some(b => b !== k && f(b) && (sg(b) === sg(k) || (T_.aspect(sg(b), sg(k)) && orbD(b, g(k).deg))));
    const touchP = (s, d, f, hostile) => P7.filter(b => f(b) && (sg(b) === s || ((hostile ? T_.aspect(sg(b), s) === 'shatru' : T_.aspect(sg(b), s)) && orbD(b, d))));
    const items = [], A = (pol, name, phala, src, why, sens) => items.push({ pol, name, phala, src: [].concat(src), why: why || '', sensitive: !!sens });
    // ---- varṣeśa phala ----
    const cl = B[vp].cls, ph = VP[vp], N = J.GRAHA;
    A(cl === 'purna' ? 1 : cl === 'hina' ? -1 : 0, `বর্ষেশ ${N[vp]} — ${CLS[cl]} (বর্ষে ${num(B[vp].total)}, জন্মে ${num(BN[vp].total)})`, ph[cl].t, ph[cl].src);
    { const m = ph.mod && ph.mod(cl, { IT: b => P7.some(x => b(x) && x !== vp && IT(vp, x)), IS: b => P7.some(x => b(x) && x !== vp && IS(vp, x)), touchMal: () => touch(vp, k => MAL.includes(k)), juSees: () => !!T_.aspect(sg('ju'), sg(vp)) || sg('ju') === sg(vp) }, BEN, MAL);
      if (m) A(m[0], 'বর্ষেশের ফলে বিশেষ', m[1], m[2], m[3]); }
    if (![6, 8, 12].includes(H(vp)) && !asta(vp) && B[vp].cls === 'purna' && BN[vp].cls === 'purna') A(1, 'বর্ষেশ ৬/৮/১২-এর বাইরে, উদিত, জন্মে ও বর্ষে বলী', 'সম্পূর্ণ উত্তম ফল — নীরোগতা, রাজ্য, বললাভ, অত্যন্ত সুখ।', 'tn 6.9');
    if (B[vp].cls !== BN[vp].cls) { const nb = BN[vp].total > B[vp].total; A(0, 'বছরের কোন ভাগে কেমন', nb ? 'জন্মে বেশি বলী, বর্ষে কম — বছরের শুরুতে শুভ, শেষে অশুভ।' : 'জন্মে কম বলী, বর্ষে বেশি — বছরের শুরুতে অশুভ, শেষে শুভ।', 'tn 7.30'); }
    { const its = P7.filter(k => k !== vp && IT(vp, k)), isB = P7.filter(k => k !== vp && IS(vp, k));
      if (its.length) A(0, 'বর্ষেশের সঙ্গে ইত্থশাল', `${its.map(k => N[k]).join(', ')} — নিজের স্বভাব অনুযায়ী ফল দেবে।`, 'tn 6.34');
      if (isB.length) A(isB.some(k => MAL.includes(k)) ? -1 : 0, 'বর্ষেশের ঈশরাফ', isB.map(k => `${N[k]}: ${BEN.includes(k) ? 'অল্প শুভ' : 'অনিষ্ট'}`).join('; ') + '।', 'tn 6.34'); }
    { const ml = LORD[natal.grahas[1].rashi], its = P7.filter(k => k !== ml && IT(ml, k)); if (its.includes(vp) && IT('mo', vp)) A(1, 'চন্দ্ররাশীশের ইত্থশালী গ্রহই বর্ষেশ, চন্দ্রের সঙ্গে তার কম্বূল', 'বর্ষ অত্যুত্তম।', 'tn 6.14', 'চন্দ্ররাশীশ = জন্মকালীন চন্দ্রের রাশিপতি'); }
    // ---- munthā ----
    const MH = { 1: 'শত্রুনাশ, মান, পুত্র ও বাহনলাভ, প্রতাপবৃদ্ধি, রাজানুগ্রহ, শরীরপুষ্টি, নানা উদ্যমে ধন।', 2: 'উৎসাহে ধনাগম ও যশ, বন্ধুজনে সম্মান, রাজাশ্রয়, মিষ্টান্নভোগ, বল-পুষ্টি-সুখ।',
      3: 'পরাক্রমে ধন-যশ-সুখ, সৌন্দর্য, দেব-দ্বিজে ভক্তি, সবার উপকার, শরীরপুষ্টি, কীর্তি, রাজাশ্রয়।', 4: 'শরীরপীড়া, শত্রুভয়, নিজের লোকেদের সঙ্গে বৈর, মনস্তাপ, উদ্যমহীনতা, লোকাপবাদ, রোগবৃদ্ধি, দুঃখ।',
      5: 'সদ্‌বুদ্ধি, সুখ, পুত্র ও ধনলাভ, প্রতাপবৃদ্ধি, নানা বিলাস, দেব-দ্বিজ পূজা, রাজানুগ্রহ।', 6: 'অঙ্গে কৃশতা, শত্রুর উদয়, চোর বা রাজার ভয়, কাজ ও অর্থের নাশ, কুবুদ্ধি, নিজের কাজে অনুতাপ।',
      7: 'স্ত্রী ও বন্ধুর দুঃখ, শত্রুভয়, উৎসাহভঙ্গ, ধন-ধর্মনাশ, শরীরে রোগ, মনে মোহ, উল্টো চেষ্টা।', 8: 'শত্রু ও চোরের ভয়, ধর্ম-অর্থের নাশ, কুঅভ্যাস, রোগ, বলক্ষয়, দূরে যাত্রা।',
      9: 'প্রভুত্ব, রাজার থেকে অর্থ, ধর্মোৎসব, পুত্র-স্ত্রীর সুখ, দেব-দ্বিজ পূজা, পরম যশ, ভাগ্যোদয়।', 10: 'রাজানুগ্রহ, স্বজনের উপকার, সৎকর্মে সিদ্ধি, দেব-দ্বিজে ভক্তি, যশোবৃদ্ধি, নানা অর্থলাভ, পদলাভ।',
      11: 'বিলাস, সৌভাগ্য, নীরোগতা, মনের প্রসন্নতা, রাজাশ্রয়ে ধন, সৎমিত্র ও পুত্রলাভ, ইচ্ছাপূরণ।', 12: 'অধিক ব্যয়, দুষ্টজনের সঙ্গ, শরীরে রোগ, পরাক্রমেও অসিদ্ধি, ধর্ম-অর্থের হানি, লোকের সঙ্গে বৈর।' };
    const mcls = [4, 7, 12, 6, 8].includes(munH) ? -1 : [9, 10, 11].includes(munH) ? 1 : 0;
    A(mcls, `মুন্থা ${J.RASHI[mun]} রাশিতে, বর্ষলগ্ন থেকে ${ORD[munH]} ভাবে`, MH[munH], ['tn 7.2', `tn 7.${munH + 2}`], mcls < 0 ? 'অশুভ স্থান (৪/৭/১২/৬/৮)' : mcls > 0 ? '৯/১০/১১ — রাজ্যসুখ' : 'বাকি স্থান — উদ্যমে ধন');
    { const good = touchP(mun, munLon % 30, b => b === munLord || BEN.includes(b)), bad = touchP(mun, munLon % 30, b => MAL.includes(b), true);
      if (good.length) A(1, 'মুন্থায় নিজের পতি বা শুভগ্রহের যোগ-দৃষ্টি', 'সুখ; ভাবের শুভফল পুষ্ট হয়, অশুভ বাড়ে না।', ['tn 7.1', 'tn 7.16'], good.map(k => N[k]).join(', '));
      if (bad.length) A(-1, 'মুন্থায় পাপগ্রহের যোগ বা শত্রুদৃষ্টি', 'ভয় ও রোগ; সেই ভাবের শুভ নষ্ট, অশুভ বাড়ে।', ['tn 7.1', 'tn 7.15'], bad.map(k => N[k]).join(', '));
      const jh = (mun - natal.lagna.rashi + 12) % 12 + 1;
      if ([7, 12, 6, 8, 4].includes(jh)) { if (P7.some(b => MAL.includes(b) && sg(b) === mun)) A(-1, `মুন্থা জন্মলগ্ন থেকে ${ORD[jh]} ভাবে, বর্ষে পাপযুক্ত`, 'যে ভাবে মুন্থা, তার ফল নষ্ট।', 'tn 7.17'); else if (good.length) A(1, `মুন্থা জন্মলগ্ন থেকে ${ORD[jh]} ভাবে, শুভ/নিজপতির দৃষ্টিতে`, 'নাশ হয় না, শুভ।', 'tn 7.17'); } }
    { const Mk = { su: [1, 'রাজ্যলাভ, রাজসঙ্গ, উত্তম গুণের লাভ।', 'tn 7.22'], mo: [1, 'ধর্ম-যশোবৃদ্ধি, নীরোগতা, সন্তোষ।', 'tn 7.23'], ma: [-1, 'পিত্ত-উষ্ণ রোগ, অস্ত্রাঘাত, রক্তপ্রকোপ।', 'tn 7.24'],
        me: [1, 'স্ত্রী, বুদ্ধি, লাভ, সুখ; ধর্ম ও যশ।', 'tn 7.25'], ve: [1, 'স্ত্রী, বুদ্ধি, লাভ, সুখ; ধর্ম ও যশ।', 'tn 7.25'], ju: [1, 'পুত্র-স্ত্রীর সুখ, সোনা-বস্ত্র-রত্নের ভোগ।', 'tn 7.26'], sa: [-1, 'বাতরোগ, মানক্ষয়, আগুনের ভয়, ধনহানি।', 'tn 7.27'] };
      const k = munLord, m = Mk[k]; if (sg(k) === mun || touchP(mun, munLon % 30, b => b === k).length) {
        let [pol, t, src] = m; if (k === 'sa' && touchP(mun, munLon % 30, b => b === 'ju').length) { pol = 1; t = 'বৃহস্পতির দৃষ্টিতে শুভলাভ।'; }
        if (['mo', 'me', 've'].includes(k) && touchP(mun, munLon % 30, b => MAL.includes(b)).length) { pol = -1; t = 'পাপগ্রহের যোগ-দৃষ্টিতে কষ্ট।'; }
        if (k === 'ju' && IT('ju', 'mo')) t += ' শুভগ্রহের সঙ্গে ইত্থশালে রাজ্যলাভ।';
        A(pol, `মুন্থা ${N[k]}-এর রাশিতে, ${N[k]}-এর যোগ বা দৃষ্টি`, t, src); } }
    { const ra = g('ra'), rs = ra.rashi, md = munLon % 30;
      if (mun === rs && md <= ra.deg) A(touchP(mun, md, b => b === 'ju' || b === 've').length ? 1 : 0, 'মুন্থা রাহুর মুখে', touchP(mun, md, b => b === 'ju' || b === 've').length ? 'ধন, যশ, সুখ, ধর্মোন্নতি; গুরু-শুক্রের যোগ-দৃষ্টিতে পদ, সোনা-রত্ন-বস্ত্রলাভ।' : 'ধন, যশ, সুখ, ধর্মোন্নতি।', ['tn 7.28', 'tn 1.68'], 'রাহু বক্রগামী — রাশিতে রাহুর অংশের আগের ভাগ (এখনো ভোগ্য) মুখ');
      else if (mun === rs) A(-1, 'মুন্থা রাহুর পিঠে', 'শুভ দেয় না।', ['tn 7.29', 'tn 1.68']);
      else if (mun === (rs + 6) % 12) A(-1, 'মুন্থা রাহুর পুচ্ছে (রাহু থেকে সপ্তম রাশি)', 'শত্রুভয়, কষ্ট।', ['tn 7.29', 'tn 1.68']); }
    { const k = munLord, r = []; if ([6, 8, 12, 4].includes(H(k))) r.push(`${ORD[H(k)]} ভাবে`); if (asta(k)) r.push('অস্ত'); if (g(k).speed < 0) r.push('বক্রী');
      if (touchP(sg(k), g(k).deg, b => MAL.includes(b) && b !== k, true).length) r.push('পাপের শত্রুদৃষ্টি'); if (P7.some(b => MAL.includes(b) && b !== k && [4, 7].includes((sg(k) - sg(b) + 12) % 12 + 1))) r.push('পাপগ্রহ থেকে ৪/৭-এ');
      if (r.length) A(-1, `মুন্থেশ ${N[k]}: ${r.join(', ')}`, 'শুভ দেয় না; রোগ ও ধননাশ।', 'tn 7.31');
      const L8 = LORD[(L + 7) % 12], c1 = L8 !== k && sg(L8) === sg(k), c2 = touchP(sg(k), g(k).deg, b => MAL.includes(b) && b !== k, true).length > 0;
      if (c1 || c2) A(-1, `মুন্থেশ ${[c1 && 'অষ্টমেশযুক্ত', c2 && 'পাপের শত্রুদৃষ্টিতে'].filter(Boolean).join(' ও ')}`, c1 && c2 ? 'দুই যোগই আছে — মরণযোগ।' : 'একটি যোগ — মৃত্যুতুল্য কষ্ট।', 'tn 7.32', '', true); }
    const yogaRows = []; for (let h = 2; h <= 12; h++) { const k = LORD[(L + h - 1) % 12]; yogaRows.push({ h, lord: k, yogas: T_.yogas(T, LORD[L], k, { asta, onlyB: true, bName: 'ভাবেশ' }).filter(y => !['ikkavala', 'induvara'].includes(y.key)) }); }
    const yogaAll = T_.yogas(T, LORD[L], LORD[L], { asta });
    { const m = T_.marks(T, LORD[L], { asta }); if (m.s.length !== m.w.length) yogaAll.push(m.s.length > m.w.length ? { key: 'kuttha', name: 'কুত্থ (বর্ষলগ্নেশ)', pol: 1, phala: `${J.GRAHA[LORD[L]]} বলী — যত বল তত ফল।`, src: ['tn 2.53b', 'tn 2.56'], why: `বল: ${m.s.join(', ')}${m.w.length ? `; দুর্বলতা: ${m.w.join(', ')}` : ''}` }
      : { key: 'durapha', name: 'দুরফ (বর্ষলগ্নেশ)', pol: -1, phala: `${J.GRAHA[LORD[L]]} নির্বল — কাজ করতে অক্ষম।`, src: ['tn 2.57', 'tn 2.58'], why: `দুর্বলতা: ${m.w.join(', ')}${m.s.length ? `; বল: ${m.s.join(', ')}` : ''}` }); }
    const dasha = dashas(natal, n, T, B);
    const SH = root.Saham || (typeof require !== 'undefined' && require('./saham.js')), dayN = ((natal.grahas[0].lon - natal.lagna.lon + 360) % 360) > 180;
    const saham = SH ? SH.evaluate(T, natal, B, day, dayN, place) : null;
    const tri = tripataki(natal, n, T), mesha = meshaLagna(natal, n, place);
    const res = { n, T, date, off, day, tri, mesha, dasha, saham, yogaRows, yogaAll, bala: B, balaN: BN, officials: off5, roles, varshesha: vp, why, munthA: { lon: munLon, rashi: mun, lord: munLord, house: munH }, items };
    const VB = root.VarshaBhava || (typeof require !== 'undefined' && require('./varshabhava.js')); res.bhava = VB ? VB.evaluate(res, natal, asta) : []; res.arishta = VB ? VB.arishta(res, natal, asta) : { arishta: [], bhanga: [] };
    const TBH = root.TajikaBhushan || (typeof require !== 'undefined' && require('./tbhushan.js')); res.tb = TBH ? TBH.evaluate(res, natal, asta, relOf(T)) : null;
    return res;
    // eslint-disable-next-line no-unreachable
    return { n, T, date, off, day, dasha, saham, yogaRows, yogaAll, bala: B, balaN: BN, officials: off5, roles, varshesha: vp, why, munthA: { lon: munLon, rashi: mun, lord: munLord, house: munH }, items };
  }
  const ORD = ['', '১ম', '২য়', '৩য়', '৪র্থ', '৫ম', '৬ষ্ঠ', '৭ম', '৮ম', '৯ম', '১০ম', '১১শ', '১২শ'];
  const num = x => (Math.round(x * 100) / 100).toFixed(2).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  // varṣeśa phala, tn 6.11–6.32 (purna / madhya / hina), with the conditions the verses add
  const VP = {
    su: { purna: { t: 'রাজ্যসুখ, পুত্র ও ধনলাভ, কুলোচিত প্রভুত্ব, পরিবারে সুখ, পুষ্ট যশ, গৃহসুখ, নানা প্রতিষ্ঠা, শত্রুনাশ।', src: 'tn 6.11' }, madhya: { t: 'ওপরের (পূর্ণবলের) ফল মাঝারি মাত্রায়; অল্প সুখ।', src: 'tn 6.12' }, hina: { t: 'বিদেশযাত্রা, ধনক্ষয়, শোক, শত্রুভয়, আলস্য, লোকাপবাদের ভয়, কঠিন রোগ, পিতা প্রভৃতি থেকে সুখ নেই, পুত্র-মিত্রে ভয়।', src: 'tn 6.13' },
      mod: (c, f, BEN) => c === 'madhya' && !f.IT(k => BEN.includes(k)) ? [-1, 'শুভগ্রহের সঙ্গে ইত্থশাল নেই — স্বজনে বিবাদ, স্থানচ্যুতি, সুখহীনতা, শরীরে কৃশতা, রাজভয়।', 'tn 6.12'] : null },
    mo: { purna: { t: 'ধন, স্ত্রী, পুত্র, মিত্র ও গৃহের নানা সুখ; মালা, সুগন্ধ, মুক্তা, বস্ত্রের ভোগ; কুলোচিত পদলাভ; রাজাদের সঙ্গে সখ্য।', src: 'tn 6.15' }, madhya: { t: 'ওপরের ফল মাঝারি মাত্রায়।', src: 'tn 6.16' }, hina: { t: 'শীত-কফাদি রোগ, চোর প্রভৃতির ভয়, স্বজনে কলহ, স্ত্রী-পুত্র দূরে, সুখক্ষয়।', src: 'tn 6.17' },
      mod: (c, f, BEN, MAL) => c === 'madhya' && f.IS(k => MAL.includes(k)) ? [-1, 'পাপগ্রহের সঙ্গে ঈশরাফ — পুত্র-মিত্রের সঙ্গে শত্রুতা, স্থানান্তরে যাত্রা, কফজনিত কৃশতা।', 'tn 6.16'] : null },
    ma: { purna: { t: 'কীর্তি, জয়, শত্রুনাশ, সেনাপতিত্ব বা দলের নেতৃত্ব, কুলোচিত ধনলাভ, লোকে সম্মান, মিত্র-পুত্র-ধন-স্ত্রীর সুখ।', src: 'tn 6.18' }, madhya: { t: 'রক্তক্ষরণ, অধিক ক্রোধ, অস্ত্রাঘাত বা ক্ষত; নিজের লোকের ওপর প্রভুত্ব, বল ও গৌরব; অন্য সব সুখ মাঝারি।', src: 'tn 6.19' }, hina: { t: 'শত্রু, চোর ও আগুনের ভয়, লোকাপবাদ, বুদ্ধিনাশ, কাজে বিঘ্ন, রোগভয়, বিদেশযাত্রা, অনীতিতে ক্ষয়।', src: 'tn 6.20' },
      mod: (c, f) => c === 'hina' && f.juSees() ? [0, 'বৃহস্পতির দৃষ্টি আছে — এই অশুভ কমে।', 'tn 6.20'] : null },
    me: { purna: { t: 'বিবাদ, লেখা, সৎশাস্ত্র ও ব্যবহারে জয়, অর্থলাভ; কলা, গণিত, বৈদ্যবিদ্যায় জ্ঞান; গৌরব; রাজাশ্রয়ে রাজপদ বা মন্ত্রিত্ব।', src: 'tn 6.21' }, madhya: { t: 'ওপরের ফল মাঝারি; পথযাত্রা, বাণিজ্যে জীবিকা, পুত্র-মিত্রসুখ।', src: 'tn 6.22' }, hina: { t: 'বল-বুদ্ধির হানি, ধর্মক্ষয়, নিজের কথার দোষে অপমান, গচ্ছিত ধনে বিপদ, মিথ্যা সাক্ষ্য, অন্যের লেনদেনে পুত্র-ধন-মিত্রের হানি।', src: 'tn 6.23' },
      mod: (c, f, BEN) => c === 'madhya' ? (f.IT(k => BEN.includes(k)) ? [1, 'শুভগ্রহের সঙ্গে ইত্থশাল — এই ফল ভালোভাবে মেলে।', 'tn 6.22'] : [0, 'শুভগ্রহের সঙ্গে ইত্থশাল নেই — এই ফল ভালোভাবে মেলে না।', 'tn 6.22']) : null },
    ju: { purna: { t: 'পরিবারে সুখ, ধর্ম, গুণগ্রাহিতা, ধন, কীর্তি, পুত্র; লোকে বিশ্বাস, সদ্‌বুদ্ধি, বিক্রম; নিধিলাভ; রাজগৌরব; শত্রুনাশ।', src: 'tn 6.24' }, madhya: { t: 'ওপরের ফল মাঝারি; রাজসঙ্গ; বিজ্ঞান-শাস্ত্রে মন।', src: 'tn 6.25' }, hina: { t: 'ধন, ধর্ম, সুখের হানি; স্ত্রীসহ পুত্র-মিত্র ত্যাগ করে; লোকাপবাদের ভয়, ব্যাকুলতা, অতি কষ্টে জীবিকা, কফরোগ, শত্রুর সঙ্গে কলহ।', src: 'tn 6.26' },
      mod: (c, f, BEN, MAL) => c === 'madhya' && f.IS(k => MAL.includes(k)) ? [-1, 'পাপগ্রহের সঙ্গে ঈশরাফ — দারিদ্র্য, অর্থনাশ, স্ত্রীর পীড়া।', 'tn 6.25'] : null },
    ve: { purna: { t: 'নীরোগতা, বিলাস, সৎশাস্ত্র, রত্ন, মিষ্টান্ন-ভোগে তৃপ্তি; কুশল, প্রতাপ, জয়, স্ত্রীসুখ, হাস্য; রাজাশ্রয়ে ধন ও সুখ।', src: 'tn 6.27' }, madhya: { t: 'ওপরের ফল মাঝারি; জীবিকা অল্প; গোপন দুঃখ।', src: 'tn 6.29' }, hina: { t: 'মনস্তাপ, লোকের উপহাস, বিপদ, নিজের জীবিকানাশ, স্ত্রী-পুত্র-মিত্রে বিদ্বেষ, কষ্টে অন্ন, কাজ বিফল, সুখ নেই।', src: 'tn 6.29' },
      mod: (c, f) => c === 'madhya' && f.touchMal() ? [-1, 'পাপগ্রহের যোগ বা দৃষ্টি — বিপদ ও অর্থনাশ।', 'tn 6.29'] : null },
    sa: { purna: { t: 'নতুন জমি, বাড়ি, খেত লাভ; যবন রাজা থেকে অর্থসঞ্চয়; বাগান ও জলাশয় নির্মাণের সুখ; অঙ্গপুষ্টি; কুলোচিত পদ; গুণীদের মধ্যে অগ্রণী।', src: 'tn 6.30' }, madhya: { t: 'ওপরের ফল মাঝারি; কষ্টে অন্ন; শত্রুপক্ষ থেকে দাস, উট, মহিষ প্রভৃতি লাভ।', src: 'tn 6.32' }, hina: { t: 'কাজ নিষ্ফল, অর্থনাশ, বিপদ, শত্রুভয়, স্ত্রী-পুত্র-মিত্রে বৈর, কষ্টে অন্ন।', src: 'tn 6.32' },
      mod: (c, f, BEN) => c === 'madhya' && f.touchMal() ? [-1, 'পাপগ্রহের যোগ বা দৃষ্টি — পাপফল।', 'tn 6.32'] : c === 'hina' && f.IT(k => BEN.includes(k)) ? [0, 'শুভগ্রহের সঙ্গে ইত্থশাল — কিছু সুখও।', 'tn 6.32'] : null } };

  // ---------- daśā within the year ----------
  // a "day" of the annual daśā is one degree of the Sun from the praveśa (4.3 and the 4.5 ṭīkā: 360 saura days)
  function sunJd(natal, n, deg) {
    const o = natal.opts, target = ((natal.grahas[0].lon + deg) % 360 + 360) % 360; let jd = praveshaJd(natal, n) + deg * 1.0146;
    for (let i = 0; i < 12; i++) { const s = Jy().sunSid(jd, o), d = ((target - s.lon + 540) % 360) - 180; jd += d / (s.speed || 0.9856); if (Math.abs(d) < 1e-8) break; }
    return jd;
  }
  // pātyāṃśa daśā (4.1–4.5): lagna and the seven grahas by degrees in their signs, ascending; ties by bala, then the slower (4.4)
  function patyamsha(pts) {
    const a = pts.slice().sort((x, y) => x.deg - y.deg || (y.bala - x.bala) || (Math.abs(x.speed) - Math.abs(y.speed)));
    const max = a[a.length - 1].deg, dh = 360 / max;
    let prev = 0; const out = a.map(x => { const p = x.deg - prev; prev = x.deg; return { key: x.key, pat: p, days: p * dh }; });
    let c = 0; for (const x of out) { x.from = c; c += x.days; x.to = c; }
    return { list: out, sum: max, dhruva: dh };
  }
  const antar = (P, i) => { const D = P.list[i].days, k = P.list.length, r = []; let c = P.list[i].from;
    for (let j = 0; j < k; j++) { const x = P.list[(i + j) % k], d = D * x.pat / P.sum; r.push({ key: x.key, from: c, to: c + d, days: d }); c += d; } return r; };
  // muddā daśā (6.5, a kṣepaka in this edition): vimśottarī order, 3 days per vimśottarī year, from (janma-nakṣatra + elapsed years − 2) mod 9
  const MUD = [['su', 18], ['mo', 30], ['ma', 21], ['ra', 54], ['ju', 48], ['sa', 57], ['me', 51], ['ke', 21], ['ve', 60]];
  function mudda(natal, n) {
    const r = (natal.grahas[1].nak + 1 + n - 2) % 9, st = ((r + 9) % 9 + 8) % 9;   // remainder 1 → Sun … 0 → Venus
    let c = 0; return MUD.map((_, j) => MUD[(st + j) % 9]).map(([key, days]) => { const x = { key, days, from: c, to: c + days }; c += days; return x; });
  }
  // four grades for the daśā verses of ch. 11: 1.40's bali (>10) and madhya (5–10) kept; its hīna (<5) split at 2.5 into alpa and naṣṭa (interpretive)
  const G4 = v => v > 10 ? 'purna' : v > 5 ? 'madhya' : v > 2.5 ? 'alpa' : 'nashta';
  const G4N = { purna: 'পূর্ণবল', madhya: 'মধ্যবল', alpa: 'অল্পবল', nashta: 'নষ্টবল' };
  const DP = {   // tn 11.1–11.38
    la: { purna: ['সোনা, মুক্তা, দ্রব্যলাভ, উত্তম আরোগ্য, প্রভুর সম্মান।', 'tn 11.1'], madhya: ['দৈবাৎ ধনলাভ, মানহীন লোকের সেবা, মনে বিকার।', 'tn 11.2'], alpa: ['বিদেশগমন, ক্লেশ, বুদ্ধিনাশ, কুব্যয়, মানহানি।', 'tn 11.3'], nashta: ['অল্প সুখ, ধনব্যয়, অঙ্গপীড়া, অপুষ্টি, মৃত্যুভয়।', 'tn 11.4'] },
    su: { purna: ['হাতি-ঘোড়া, সোনা, বস্ত্র, রত্নলাভ; রাজার থেকে মান; যশ; দেব-দ্বিজ পূজা।', 'tn 11.5'], madhya: ['ওপরের ফল মাঝারি; অধিকার, ব্যবসা ও ধৈর্যে কুলোচিত সুখলাভ।', 'tn 11.6'], alpa: ['দুঃখ, স্বজনে বিবাদ, মতিভ্রম, পিত্তরোগ, তেজনাশ, শত্রুর সঙ্গে সংঘর্ষ।', 'tn 11.7'], nashta: ['রাজা বা শত্রু থেকে ভয়, অর্থনাশ, স্ত্রী-পুত্র-মিত্রে বিবাদ, বুদ্ধিভ্রম, রোগ।', 'tn 11.8'] },
    mo: { purna: ['শুভ্র বস্ত্র, মালা, মণি-মুক্তা; স্ত্রীসঙ্গ, রাজ্যসুখ, ভূমিলাভ; যশ, কান্তি, বলবৃদ্ধি।', 'tn 11.10'], madhya: ['ওপরের ফল মাঝারি; বাণিজ্য, মিত্র, বস্ত্র, গৃহসুখ; ধর্মে মতি; চাষে অন্নলাভ।', 'tn 11.11'], alpa: ['কফরোগ, কান্তিনাশ, মিত্রাদিতে বৈর, কন্যার জন্ম, ধর্ম-অর্থনাশ, অল্প সুখ।', 'tn 11.12'], nashta: ['লোকাপবাদের ভয়, ধন-ধর্মনাশ, শীতরোগ, স্ত্রী-পুত্র-মিত্রে বৈর, দুরবস্থা, বিস্বাদ অন্ন।', 'tn 11.13'] },
    ma: { purna: ['সেনাপতিত্ব, যুদ্ধে জয়, প্রবাল-সোনা-রত্ন-বস্ত্রলাভ, সাহসে প্রীতি।', 'tn 11.15'], madhya: ['কুলোচিত ধন, রাজাধিকার, কাজে তৎপরতা, তেজ-কান্তি-বলবৃদ্ধি।', 'tn 11.16'], alpa: ['পিত্ত-উষ্ণ রোগ, শত্রুভয়, বন্ধন, মুখ থেকে রক্তস্রাব, স্বজনে বৈর।', 'tn 11.17'], nashta: ['উগ্র বিবাদ বা লড়াই, চোরভয়, রক্তরোগ, জ্বর, বিপদ, পরধন হরণ, চুলকানি।', 'tn 11.18'] },
    me: { purna: ['যশোবৃদ্ধি, গণিত ও শিল্পে লাভ, রাজসেবায় সাফল্য, দৌত্য, বিদ্বত্তা।', 'tn 11.20'], madhya: ['গুরু ও বন্ধুদের থেকে, লেখা-কাব্য-শিল্পে ধনলাভ; পুত্র-মিত্র-বন্ধুর সঙ্গে মাঝারি সুখ।', 'tn 11.21'], alpa: ['মানহানি, স্বজনে অপবাদ, অকারণ ক্রোধ, পদস্খলন, ধনব্যয়, রোগভয়।', 'tn 11.22'], nashta: ['নিজের বুদ্ধির দোষ, বধ-বন্ধনের ভয়, দূরে গমন, বাত-কফ রোগ, পোঁতা ধনও মেলে না।', 'tn 11.23'] },
    ju: { purna: ['রাজা, বন্ধু, গুরুজনের থেকে মান; কীর্তি-অর্থের বৃদ্ধি; সুখ, রাজ্য, পুত্রলাভ; শত্রু-রোগনাশ।', 'tn 11.25'], madhya: ['ধর্মে মতি, রাজা-মন্ত্রীদের সঙ্গে সখ্য, মান-অর্থ-সুখলাভ, সিদ্ধি, উৎসাহ ও বলবৃদ্ধি।', 'tn 11.26'], alpa: ['রোগ, দারিদ্র্য, শত্রুভয়, কানের রোগ, ধর্ম-ধননাশ, বৈরাগ্য; কোনো অর্থ বা গুণলাভ নেই।', 'tn 11.27'], nashta: ['দুঃখ, কফরোগ, স্ত্রী-পুত্র-স্বজন থেকে ভয়, ধর্ম-অর্থনাশ, শরীরপীড়া।', 'tn 11.28'] },
    ve: { purna: ['মালা, সুগন্ধ, সোনা, বস্ত্র, নারীসুখ; ঘোড়া প্রভৃতি লাভ; পুত্র, কীর্তি, তুষ্টি; নীরোগতা; গানবাজনায় প্রীতি; পদলাভ।', 'tn 11.30'], madhya: ['বাণিজ্য ও চাষে অর্থাগম; মিষ্টান্ন-পান-বস্ত্রের ভোগ; স্ত্রী-পুত্রসুখ।', 'tn 11.31'], alpa: ['মতিভ্রম, জ্ঞান-যশ-অর্থনাশ, কুভোজন, ব্যসন ও পীড়া, স্ত্রীপক্ষে বৈর, শত্রুর সঙ্গে কলহ।', 'tn 11.32'], nashta: ['বিদেশযাত্রা, স্বজনে বিরোধ, পুত্র-অর্থ-স্ত্রীর বিপদ, রোগ, মতিভ্রম, বড় ব্যসন।', 'tn 11.33'] },
    sa: { purna: ['নতুন বাড়ি, বস্ত্র, জমির সুখ; বাগান ও জলাশয় নির্মাণ; ম্লেচ্ছসঙ্গে রাজার থেকে ধনলাভ।', 'tn 11.35'], madhya: ['গাধা, উট ও পাষণ্ডদের থেকে ধনলাভ; বৃদ্ধা নারীর সঙ্গ; দুর্গরক্ষা; অধিকারের চিন্তা; বিস্বাদ অন্ন।', 'tn 11.36'], alpa: ['শত্রু ও চোরের দুঃখ, দারিদ্র্য, আপনজনের অপবাদ, শীত-বায়ুর উগ্র রোগ।', 'tn 11.37'], nashta: ['নানা ধাতুর ব্যসন, স্ত্রী-পুত্র-মিত্র-স্বজনে বিরোধ, রোগবৃদ্ধি, মরণতুল্য কষ্ট।', 'tn 11.38'] } };
  // place exceptions (11.9, 11.14, 11.19, 11.24, 11.29, 11.34, 11.39): the grade rises one step (naṣṭa gives half the good)
  const RISE = { su: [h => [3, 6, 10, 11].includes(h), 'tn 11.8'], mo: [h => ![6, 8, 12].includes(h), 'tn 11.13'], ma: [h => [3, 6, 11].includes(h), 'tn 11.18'], me: [h => ![6, 8, 12].includes(h), 'tn 11.23'],
    ju: [h => ![6, 8, 12].includes(h), 'tn 11.28'], ve: [h => ![6, 8, 12].includes(h), 'tn 11.33'], sa: [h => [3, 6, 11].includes(h), 'tn 11.38'] };
  const RISEN = { nashta: 'অর্ধেক শুভ দেয়', alpa: 'মধ্যম হয়ে যায় (তিন পাদ)', madhya: 'শুভ হয়ে যায়', purna: 'অত্যন্ত শুভ' };
  // good sub-periods (Vāmana, 11.42–43)
  const GOOD_AD = { su: ['mo', 'ma', 'ju'], mo: ['me', 'ju', 've'], ma: ['su', 'mo'], me: ['sa', 'ju', 've'], ju: ['su', 'mo', 'ma'], ve: ['me', 'ju', 'sa'], sa: ['ju', 'me', 've'] };
  // a graha's daśā by its house in the annual chart (11.44–11.55)
  function houseFal(k, h, ctx) {
    const MAL = ['su', 'ma', 'sa'], mal = MAL.includes(k), ben = ['me', 'ju', 've'].includes(k), moM = k === 'mo' && ctx.withMal, moB = k === 'mo' && !ctx.withMal;
    const R = (pol, t, src, sens) => ({ pol, t, src, sens: !!sens });
    switch (h) {
      case 1: return mal || moM ? R(-1, 'জ্বরপীড়া, ধনক্ষয়।', 'tn 11.44') : R(1, ben ? 'শরীরপুষ্টি, ধনধান্যলাভ।' : 'শরীরপুষ্টি ও সুখ।', 'tn 11.44');
      case 2: return mal ? R(-1, k === 'sa' ? 'ধনহানি, রাজভয়, কাজে বাধা।' : 'ধনহানি, রাজভয়।', 'tn 11.45') : R(1, 'ধনাগম, রাজসুখ।', 'tn 11.45');
      case 3: return mal ? R(1, 'ধন, ধর্ম, রাজ্যলাভ; বলী হলে ভূমিলাভ।', 'tn 11.46') : R(1, k === 'mo' ? 'অতুল হর্ষ; সুখ, অর্থ, পুত্র, মান, যশ।' : 'সুখ, অর্থ, পুত্র, মান, যশ, বিলাস।', 'tn 11.46');
      case 4: return moM ? R(-1, 'ব্যসন ও রোগ।', 'tn 11.47') : moB || ben ? R(1, 'নানা সুখ।', 'tn 11.47') : R(-1, 'সুখ ও অর্থনাশ, রোগ, ব্যসন, ভয়।', 'tn 11.47');
      case 5: return mal ? R(-1, 'পুত্র, ধন, বুদ্ধির হানি; চোর, রোগ, কলহ।', 'tn 11.48') : R(1, k === 've' ? 'অতিশয় হর্ষ; পুত্র, ধন, সুখের সঞ্চয়।' : 'পুত্র, ধন, সুখের সঞ্চয়।', 'tn 11.48');
      case 6: return mal ? R(1, k === 'ma' ? 'অত্যন্ত হর্ষ, শত্রুনাশ, ধনলাভ।' : 'ধনলাভ ও সুখ।', 'tn 11.49') : moM ? R(-1, 'রোগ।', 'tn 11.49') : R(-1, 'ভয়, ধননাশ, কলহ।', 'tn 11.49');
      case 7: return moM ? R(-1, 'ব্যাধিভয়।', 'tn 11.50') : mal ? R(-1, 'স্ত্রীর কষ্ট, কলহ, ভৃত্য থেকে ভয়।', 'tn 11.50') : R(1, 'ধনলাভ, সুখ, যশ, রাজসম্মান, বন্ধুসুখ।', 'tn 11.50');
      case 8: return moM ? R(-1, 'মরণের যোগ।', 'tn 11.51', true) : mal ? R(-1, 'মরণতুল্য কষ্ট।', 'tn 11.51', true) : ctx.itBen ? R(1, 'শুভগ্রহের সঙ্গে ইত্থশাল — শুভ।', 'tn 11.51') : R(-1, 'নিজের ধাতুর বিকারে রোগ, অর্থহানি, মানক্ষয়।', 'tn 11.51');
      case 9: return k === 'su' ? R(1, 'অত্যন্ত হর্ষ।', 'tn 11.51') : ['sa', 'ma'].includes(k) ? R(-1, 'সহোদর থেকে ভয়, পশুর কষ্ট।', 'tn 11.51') : R(1, 'ধন ও ধর্মের বৃদ্ধি।', 'tn 11.51');
      case 10: return k === 'sa' ? R(-1, 'পশু ও ধনের নাশ।', 'tn 11.53') : mal ? R(1, 'ব্যবসা ও পরাক্রম।', 'tn 11.53') : R(1, 'ধন, পুত্র, রাজসঙ্গের সুখ।', 'tn 11.53');
      case 11: return ctx.weak && mal ? R(-1, 'নির্বল ক্রূর — পুত্র, ধন, বুদ্ধির নাশ।', 'tn 11.54') : ctx.weak ? R(0, 'নির্বল শুভ — নিজের শুভফল অল্প।', 'tn 11.54') : R(1, 'ধনবৃদ্ধি, সুখ, যশ, সৎমিত্রের সঙ্গ, বলপুষ্টি।', 'tn 11.54');
      case 12: return k === 'sa' ? R(1, 'হর্ষবৃদ্ধি।', 'tn 11.55') : mal ? R(-1, 'চোখের রোগ, বিবাদ, রাজা বা চোর থেকে ধনহানি।', 'tn 11.55') : R(0, 'সৎকাজে ব্যয়।', 'tn 11.55');
    }
  }
  function dashas(natal, n, T, B) {
    const T_ = Tj(), g = k => T.grahas.find(x => x.key === k), L = T.lagna.rashi, LL = LORD[L];
    const pts = [{ key: 'la', deg: T.lagna.deg, bala: B[LL].total, speed: g(LL).speed }, ...P7.map(k => ({ key: k, deg: g(k).deg, bala: B[k].total, speed: g(k).speed }))];
    const P = patyamsha(pts), jd0 = praveshaJd(natal, n);
    const at = d => sunJd(natal, n, d);
    const H = k => (g(k).rashi - L + 12) % 12 + 1;
    const IT = (a, b) => { const x = a !== b && T_.itthasala(T, a, b); return x && x.kind ? x : null; };
    const orbD = (b, d) => Math.abs(g(b).deg - d) <= T_.DIPTA[b];
    const touchS = (s, d, f) => P7.filter(b => f(b) && (g(b).rashi === s || (T_.aspect(g(b).rashi, s) && orbD(b, d))));
    const list = P.list.map((x, i) => {
      const k = x.key, val = k === 'la' ? B[LL].total : B[k].total, gr = G4(val), out = { ...x, start: at(x.from), end: at(x.to), grade: gr, val, notes: [] };
      out.phala = { t: DP[k][gr][0], src: [DP[k][gr][1]] };
      if (k === 'la') {
        const dk = Math.floor(T.lagna.deg / 10), mv = L % 3 === 0, fx = L % 3 === 1, q = mv ? ['শুভ', 'মধ্যম', 'অধম'][dk] : fx ? ['অশুভ', 'শুভ', 'মধ্যম'][dk] : ['অধম', 'মধ্যম', 'শুভ'][dk];
        out.notes.push({ pol: /^শুভ/.test(q) ? 1 : /অধম|অশুভ/.test(q) ? -1 : 0, t: `${mv ? 'চর' : fx ? 'স্থির' : 'দ্বিস্বভাব'} লগ্নের ${['প্রথম', 'দ্বিতীয়', 'তৃতীয়'][dk]} দ্রেষ্কাণ — ${q} ফল।`, src: ['tn 11.41'] });
        out.notes.push({ pol: 0, t: `লগ্নদশার বল লগ্নপতি ${Jy().GRAHA[LL]}-এর বল ধরে।`, src: ['tn 11.40'] });
        const gd = touchS(L, T.lagna.deg, b => b === LL || ['me', 'ju', 've'].includes(b)), bd = touchS(L, T.lagna.deg, b => ['su', 'ma', 'sa'].includes(b) && b !== LL);
        if (gd.length) out.notes.push({ pol: 1, t: 'লগ্নে লগ্নপতি বা শুভগ্রহের যোগ-দৃষ্টি — শুভ ফল।', src: ['tn 11.41'] }); if (bd.length) out.notes.push({ pol: -1, t: 'লগ্নে পাপগ্রহের যোগ-দৃষ্টি — কষ্টের ফল।', src: ['tn 11.41'] });
      } else {
        const h = H(k), [cond, src] = RISE[k]; if (cond(h)) out.notes.push({ pol: 1, t: `${ORD[h]} ভাবে — ${G4N[gr]} হয়েও ${RISEN[gr]}।`, src: [src] });
        const withMal = P7.some(b => ['su', 'ma', 'sa'].includes(b) && b !== k && g(b).rashi === g(k).rashi);
        const hf = houseFal(k, h, { withMal, weak: ['alpa', 'nashta'].includes(gr), itBen: ['me', 'ju', 've', 'mo'].some(b => IT(k, b)) });
        out.notes.push({ pol: hf.pol, t: `বর্ষকুণ্ডলীর ${ORD[h]} ভাবে: ${hf.t}`, src: [hf.src], sensitive: hf.sens });
      }
      out.antar = antar(P, i).map(a => ({ ...a, start: at(a.from), end: at(a.to), good: k === 'la' || a.key === 'la' ? null : a.key === k ? null : GOOD_AD[k].includes(a.key) }));
      return out; });
    const md = mudda(natal, n).map(x => ({ ...x, start: at(x.from), end: at(x.to) }));
    return { pat: { list, sum: P.sum, dhruva: P.dhruva }, mudda: md, jd0 };
  }

  // ---------- tripatākī cakra (6.1–6.4, a kṣepaka) ----------
  // Three east–west and three north–south lines, their tips joined at the corners; the annual lagna at the east end of the middle
  // line and the signs in order round the twelve tips. Two places are "on one line" (vedha) when one line joins them:
  // 1–7, 2–6, 12–8, 3–11, 4–10, 5–9 (the six lines) and 2–3, 5–6, 8–9, 11–12 (the corner joins). The figure is not printed in the
  // edition; this layout is read from the verse and comes out the same whichever way round the signs are written.
  const VEDHA = [[1, 7], [2, 6], [12, 8], [3, 11], [4, 10], [5, 9], [2, 3], [5, 6], [8, 9], [11, 12]];
  function tripataki(natal, n, T) {
    const L = T.lagna.rashi, ng = k => natal.grahas.find(x => x.key === k).rashi, rm = (n + 1) % 9 || 9, r4 = (n + 1) % 4 || 4;
    const pos = { mo: (ng('mo') + rm - 1) % 12 };
    for (const k of ['su', 'ma', 'me', 'ju', 've', 'sa']) pos[k] = (ng(k) + r4 - 1) % 12;
    for (const k of ['ra', 'ke']) pos[k] = (ng(k) - (r4 - 1) + 24) % 12;                       // Rāhu–Ketu counted backwards
    const H = s => (s - L + 12) % 12 + 1, hm = H(pos.mo), vedh = h => h === hm || VEDHA.some(([a, b]) => (a === hm && b === h) || (b === hm && a === h));
    const hits = Object.keys(pos).filter(k => k !== 'mo' && vedh(H(pos[k])));
    const F = { ra: [-1, 'অরিষ্ট', true], su: [-1, 'সন্তাপ'], sa: [-1, 'রোগ', true], ma: [-1, 'শরীরপীড়া', true], me: [1, 'সুখলাভ'], ju: [1, 'সুখলাভ'], ve: [1, 'সুখলাভ'] };
    return { pos, house: Object.fromEntries(Object.entries(pos).map(([k, s]) => [k, H(s)])), rm, r4, hits, items: hits.filter(k => F[k]).map(k => ({ k, pol: F[k][0], phala: F[k][1], sensitive: !!F[k][2] })) };
  }
  // ---------- the lagna at the Sun's entry into Meṣa, read from the natal lagna (16.41–16.43) ----------
  function meshaLagna(natal, n, place) {
    const J = Jy(), jd = sunJd(natal, n, -(natal.grahas[0].lon % 360));   // the Meṣa entry that opens the solar year in which the praveśa falls
    let off = natal.tz.offset; for (let i = 0; i < 2; i++) off = TZ_().birthOffset(place, J.jdToLocal(jd, off), 'auto').offset;
    const date = J.jdToLocal(jd, off), M = J.chart({ date, place }, { ...natal.opts, clock: { manual: off } }), h = (M.lagna.rashi - natal.lagna.rashi + 12) % 12 + 1;
    const PH = ['', 'দেহসুখ', 'ধনলাভ', 'কুটুম্ববৃদ্ধি, ভাইদের সুখ', 'বন্ধু ও গৃহসুখ', 'পুত্রলাভ', 'শত্রুর পরাজয়', 'স্ত্রীসুখ', 'মৃত্যু বা রোগের ভয়', 'ধর্ম ও অর্থলাভ', 'ধন, সুখ, পদলাভ', 'সব রকম লাভ, সুখ ও ধনসঞ্চয়', 'দুঃখ ও দারিদ্র্য'];
    const P7_ = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], mg = k => M.grahas.find(x => x.key === k), T_ = Tj();
    const tch = f => P7_.filter(b => f(b) && (mg(b).rashi === M.lagna.rashi || (T_.aspect(mg(b).rashi, M.lagna.rashi) && Math.abs(mg(b).deg - M.lagna.deg) <= T_.DIPTA[b])));
    const ben = tch(b => ['mo', 'me', 'ju', 've'].includes(b)), mal = tch(b => ['su', 'ma', 'sa'].includes(b));
    return { jd, date, off, lagna: M.lagna.rashi, house: h, phala: PH[h], ben, mal, good: [1, 2, 3, 4, 5, 6, 7, 9, 10, 11].includes(h) };
  }
  const api = { VP, evaluate, tripataki, meshaLagna, VEDHA, dashas, patyamsha, mudda, sunJd, G4, G4N, GOOD_AD, praveshaJd, varshaChart, balaAll, panca, drekLord, uccaBala, relOf, CLS, TRI_D, TRI_N };
  root.Varsha = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
