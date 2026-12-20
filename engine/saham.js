// Sahams — Tājikanīlakaṇṭhī, saṃjñātantra, sahamādhyāya (3.1–3.63).
//   A saham = śuddhāśraya − śodhya + kṣepa (the lagna unless another is named); "saika" (+30°) when the kṣepa does not lie
//   ahead of the śodhya and behind the śuddhāśraya (3.5 and its worked examples — measured on the zodiac in degrees).
//   By night the first two are exchanged where the verse says "vilomam".
(function (root) {
  const Tj = () => root.Tajika || require('./tajika.js');
  const LORD = ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'];
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], BEN = ['mo', 'me', 'ju', 've'], MAL = ['su', 'ma', 'sa'];
  const n360 = x => ((x % 360) + 360) % 360;
  const sah = (A, B, C) => { const v = n360(A - B + C), btw = n360(C - B) < n360(A - B); return { lon: btw ? v : n360(v + 30), saika: !btw }; };
  // [key, Bengali name, verse, (P, day) => [A, B, C]]   P = { su, mo, …, la, L1, H(n), puṇya, guru, vidyā }
  const DEF = [
    ['punya', 'পুণ্য', '3.s1.5', (P, d) => d ? [P.mo, P.su, P.la] : [P.su, P.mo, P.la]],
    ['guru', 'গুরু', '3.s1.6', (P, d) => d ? [P.su, P.mo, P.la] : [P.mo, P.su, P.la]],
    ['vidya', 'জ্ঞান (বিদ্যা)', '3.s1.6', (P, d) => d ? [P.su, P.mo, P.la] : [P.mo, P.su, P.la]],
    ['yasha', 'যশ', '3.s1.6', (P, d) => d ? [P.ju, P.punya, P.la] : [P.punya, P.ju, P.la]],
    ['mitra', 'মিত্র', '3.s1.7', (P, d) => d ? [P.guru, P.punya, P.ve] : [P.punya, P.guru, P.ve]],
    ['mahatmya', 'মাহাত্ম্য', '3.s1.8', (P, d) => d ? [P.punya, P.ma, P.la] : [P.ma, P.punya, P.la]],
    ['asha', 'আশা', '3.s1.8', (P, d) => d ? [P.sa, P.ve, P.la] : [P.ve, P.sa, P.la]],
    ['samarthya', 'সামর্থ্য', '3.s1.9', (P, d) => P.L1k === 'ma' ? [P.ju, P.ma, P.la] : d ? [P.ma, P.L1, P.la] : [P.L1, P.ma, P.la]],
    ['bhrata', 'ভ্রাতা', '3.s1.9', P => [P.ju, P.sa, P.la]],
    ['gaurava', 'গৌরব', '3.s1.10', (P, d) => d ? [P.ju, P.mo, P.su] : [P.ju, P.su, P.mo]],
    ['raja', 'রাজ', '3.s1.10', (P, d) => d ? [P.sa, P.su, P.la] : [P.su, P.sa, P.la]],
    ['tata', 'পিতা (তাত)', '3.s1.10', (P, d) => d ? [P.sa, P.su, P.la] : [P.su, P.sa, P.la]],
    ['mata', 'মাতা', '3.s1.11', (P, d) => d ? [P.mo, P.ve, P.la] : [P.ve, P.mo, P.la]],
    ['putra', 'পুত্র', '3.s1.11', P => [P.ju, P.mo, P.la]],
    ['jivita', 'জীবিত', '3.s1.11', (P, d) => d ? [P.sa, P.ju, P.la] : [P.ju, P.sa, P.la]],
    ['ambu', 'জল (কান্তি)', '3.s1.11', (P, d) => d ? [P.mo, P.ve, P.la] : [P.ve, P.mo, P.la]],
    ['karma', 'কর্ম', '3.s1.12', (P, d) => d ? [P.ma, P.me, P.la] : [P.me, P.ma, P.la]],
    ['roga', 'রোগ (মান্দ্য)', '3.s1.12', P => [P.la, P.mo, P.la]],
    ['manmatha', 'মন্মথ', '3.s1.12', (P, d) => P.L1k === 'mo' ? [P.su, P.mo, P.la] : d ? [P.mo, P.L1, P.la] : [P.L1, P.mo, P.la]],
    ['kali', 'কলি (কলহ)', '3.s1.13', (P, d) => d ? [P.ju, P.ma, P.la] : [P.ma, P.ju, P.la]],
    ['kshama', 'ক্ষমা', '3.s1.13', (P, d) => d ? [P.ju, P.ma, P.la] : [P.ma, P.ju, P.la]],
    ['shastra', 'শাস্ত্র', '3.s1.13', (P, d) => d ? [P.ju, P.sa, P.me] : [P.sa, P.ju, P.me]],
    ['bandhu', 'বন্ধু (সপিণ্ড)', '3.s1.14', P => [P.me, P.mo, P.la]],
    ['bandaka', 'বন্দক (পরাশ্রয়)', '3.s1.14', (P, d) => d ? [P.mo, P.me, P.la] : [P.me, P.mo, P.la]],
    ['mrityu', 'মৃত্যু', '3.s1.14', P => [P.H(8), P.mo, P.sa]],
    ['paradesha', 'পরদেশ', '3.s1.15', P => [P.H(9), P.Lof(9), P.la]],
    ['dhana', 'ধন', '3.s1.15', P => [P.H(2), P.Lof(2), P.la]],
    ['paradara', 'পরস্ত্রী', '3.s1.16', P => [P.ve, P.su, P.la]],
    ['anyakarma', 'পরকর্ম (চাকরি)', '3.s1.16', (P, d) => d ? [P.mo, P.sa, P.la] : [P.sa, P.mo, P.la]],
    ['vanijya', 'বাণিজ্য', '3.s1.16', P => [P.mo, P.me, P.la]],
    ['karyasiddhi', 'কার্যসিদ্ধি', '3.s1.17', (P, d) => d ? [P.sa, P.su, P.suLord] : [P.sa, P.mo, P.moLord]],
    ['vivaha', 'বিবাহ', '3.s1.17', P => [P.ve, P.sa, P.la]],
    ['prasuti', 'প্রসূতি', '3.s1.18', (P, d) => d ? [P.ju, P.me, P.la] : [P.me, P.ju, P.la]],
    ['santapa', 'সন্তাপ', '3.s1.18', P => [P.sa, P.mo, P.H(6)]],
    ['shraddha', 'শ্রদ্ধা', '3.s1.19', P => [P.ve, P.ma, P.la]],
    ['priti', 'প্রীতি', '3.s1.19', P => [P.vidya, P.punya, P.la]],
    ['bala', 'বল (সৈন্য)', '3.s1.19', (P, d) => d ? [P.ju, P.punya, P.la] : [P.punya, P.ju, P.la]],
    ['deha', 'দেহ', '3.s1.19', (P, d) => d ? [P.ju, P.punya, P.la] : [P.punya, P.ju, P.la]],
    ['jadya', 'জাড্য (মোহ)', '3.s1.20', (P, d) => d ? [P.ma, P.sa, P.me] : [P.sa, P.ma, P.me]],
    ['vyapara', 'ব্যাপার', '3.s1.20', P => [P.ma, P.me, P.la]],
    ['paniya', 'জলপতন', '3.s1.20', (P, d) => d ? [P.sa, P.mo, P.la] : [P.mo, P.sa, P.la]],
    ['ripu', 'শত্রু', '3.s1.21', (P, d) => d ? [P.ma, P.sa, P.la] : [P.sa, P.ma, P.la]],
    ['shaurya', 'শৌর্য', '3.s1.21', (P, d) => d ? [P.punya, P.ma, P.la] : [P.ma, P.punya, P.la]],
    ['upaya', 'উপায়', '3.s1.21', (P, d) => d ? [P.sa, P.ju, P.la] : [P.ju, P.sa, P.la]],
    ['daridrya', 'দারিদ্র্য', '3.s1.22', (P, d) => d ? [P.punya, P.me, P.me] : [P.me, P.punya, P.me]],
    ['guruta', 'গুরুতা (মণ্ডলেশত্ব)', '3.s1.22', (P, d) => d ? [10, P.su, P.la] : [33, P.mo, P.la]],
    ['jalapatha', 'জলপথ', '3.s1.23', (P, d) => d ? [105, P.sa, P.la] : [P.sa, 105, P.la]],
    ['bandhana', 'বন্ধন', '3.s1.23', (P, d) => d ? [P.punya, P.sa, P.la] : [P.sa, P.punya, P.la]],
    ['kanya', 'কন্যা', '3.s1.24', P => [P.ve, P.mo, P.la]],
    ['ashva', 'অশ্ব', '3.s1.24', (P, d) => d ? [P.punya, P.su, P.H(11)] : [P.su, P.punya, P.H(11)]]];
  const REV = ['roga', 'ripu', 'kali', 'mrityu', 'daridrya'];                       // 3.36, 3.62
  const SENS = ['mrityu', 'roga', 'bandhana'];

  // the fifty sahams of a chart; day = whether the chart's moment is by day
  function compute(T, day) {
    const g = k => T.grahas.find(x => x.key === k).lon, L = T.lagna.rashi;
    const H = n => T.bhava[n - 1].sripatiMadhya;                                     // bhāva-madhya (1.21–1.27 bhāva-spaṣṭa)
    const P = { la: T.lagna.lon, L1: g(LORD[L]), L1k: LORD[L], H, Lof: n => g(LORD[(L + n - 1) % 12]) };
    for (const k of P7) P[k] = g(k);
    P.suLord = g(LORD[Math.floor(P.su / 30)]); P.moLord = g(LORD[Math.floor(P.mo / 30)]);
    const out = [], by = {};
    for (const [key, name, v, f] of DEF) { const [A, B, C] = f(P, day), r = sah(A, B, C); by[key] = r.lon; if (key === 'punya') P.punya = r.lon; if (key === 'guru') P.guru = r.lon; if (key === 'vidya') P.vidya = r.lon;
      out.push({ key, name, src: 'tn ' + v, lon: r.lon, saika: r.saika }); }
    return { list: out, by };
  }

  // rising time of a sidereal sign at the place, in palas (for 3.25): oblique ascension, tropical = sidereal + ayanāṃśa
  function udayaPala(s, lat, ayan) {
    const e = 23.44 * Math.PI / 180, f = lat * Math.PI / 180, oa = lonS => { const l = (lonS + ayan) * Math.PI / 180, d = Math.asin(Math.sin(e) * Math.sin(l)), a = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l));
      const x = Math.tan(f) * Math.tan(d), ad = Math.asin(Math.max(-1, Math.min(1, x))); return (a - ad) * 180 / Math.PI; };
    return n360(oa(30 * s + 30) - oa(30 * s)) * 10;
  }

  // judgement of each saham in the annual chart; N = natal chart, B = annual pañcavargī bala, dayN = natal day/night
  function evaluate(T, N, B, day, dayN, place) {
    const T_ = Tj(), g = k => T.grahas.find(x => x.key === k), L = T.lagna.rashi, sg = k => g(k).rashi;
    const A = compute(T, day), AN = compute(N, dayN), L8 = LORD[(L + 7) % 12];
    const orbD = (b, d) => Math.abs(g(b).deg - d) <= T_.DIPTA[b];
    const at = (b, lon) => { const s = Math.floor(lon / 30); return g(b).rashi === s ? 'yuti' : T_.aspect(g(b).rashi, s) && orbD(b, lon % 30) ? T_.aspect(g(b).rashi, s) : null; };
    const IT = (a, b) => { const x = a !== b && T_.itthasala(T, a, b); return x && x.kind ? x : null; }, IS = (a, b) => { const x = a !== b && T_.itthasala(T, a, b); return x && x.isharafa ? x : null; };
    const OWN = k => { const x = g(k), uc = { su: 0, mo: 1, ma: 9, me: 5, ju: 3, ve: 11, sa: 6 }; return LORD[x.rashi] === k || uc[k] === x.rashi || T_.haddaLord(x.lon) === k || LORD[x.vargas[9]] === k; };
    const H = lon => (Math.floor(lon / 30) - L + 12) % 12 + 1;
    const NAME = Object.fromEntries(DEF.map(d => [d[0], d[1]]));
    const res = A.list.map(s => {
      const lord = LORD[Math.floor(s.lon / 30)], who = P7.map(b => [b, at(b, s.lon)]).filter(x => x[1]);
      const lordT = who.some(([b]) => b === lord), benT = who.filter(([b]) => BEN.includes(b)).map(x => x[0]), malT = who.filter(([b]) => MAL.includes(b)).map(x => x[0]);
      const l8T = who.some(([b]) => b === L8), sees = !!T_.aspect(sg(lord), L);
      const hs = T_.harsha ? T_.harsha(T, lord, day) : [], strong = sees && (OWN(lord) || (B[lord].cls !== 'hina' && hs.length > 0));   // 3.26–27: weak if pañcavargī-hīna or in no harṣa-sthāna (2.62)
      const itBad = P7.filter(b => (MAL.includes(b) || b === L8) && IT(lord, b));
      let v, pol;
      if (malT.length || l8T || itBad.length) { v = 'নাশ'; pol = -1; }                    // 3.29
      else if ((lordT || benT.length) && strong) { v = 'বৃদ্ধি'; pol = 1; }                // 3.28
      else if (!lordT && !benT.length) { v = 'সম্ভব নয়'; pol = 0; }
      else { v = 'সাধারণ'; pol = 0; }
      if (REV.includes(s.key)) v = pol > 0 ? 'রক্ষা (এই অশুভ কমে)' : pol < 0 ? 'অশুভ বাড়ে' : v;
      // natal possibility (3.30)
      const nl = AN.by[s.key], nlord = LORD[Math.floor(nl / 30)], Ng = k => N.grahas.find(x => x.key === k);
      const nAt = b => { const s2 = Math.floor(nl / 30), x = Ng(b); return x.rashi === s2 || (T_.aspect(x.rashi, s2) && Math.abs(x.deg - nl % 30) <= T_.DIPTA[b]); };
      const natalOk = nAt(nlord) || BEN.some(nAt);
      // timing (3.25): (saham − its lord) in degrees × rising palas of the saham's sign ÷ 300 = days from the praveśa
      const dd = n360(s.lon - g(lord).lon), days = dd * udayaPala(Math.floor(s.lon / 30), place.lat, T.ayanamsa) / 300;
      return { ...s, lord, harsha: hs, house: H(s.lon), who, lordT, benT, malT, l8T, strong, itBad, verdict: v, pol, natalOk, natalLon: nl, days: dd < 1e-6 ? null : days, sensitive: SENS.includes(s.key) };
    });
    const R = Object.fromEntries(res.map(x => [x.key, x])), items = [], P = (pol, name, phala, src, why, sens) => items.push({ pol, name, phala, src: [].concat(src), why: why || '', sensitive: !!sens });
    const N_ = k => (root.Jyotish || require('./jyotish.js')).GRAHA[k];
    const touch = x => x.lordT || x.benT.length, mixed = x => x.benT.length && x.malT.length;
    // puṇya (3.31–3.35)
    { const x = R.punya; if (x.strong && touch(x) && !x.malT.length) P(1, 'পুণ্য সহম বলী, শুভ ও স্বামীর যোগ-দৃষ্টি', 'ধর্মসিদ্ধি, ধনাগম; বছর শুভ।', ['tn 3.s1.31', 'tn 3.s1.34']);
      else if (x.malT.length && !touch(x)) P(-1, 'পুণ্য সহম পাপযুক্ত-দৃষ্ট', 'ধর্ম ও ধনের হানি।', 'tn 3.s1.31');
      if ([6, 8, 12].includes(x.house)) P(touch(x) ? 0 : -1, `পুণ্য সহম বর্ষলগ্ন থেকে ${['', '', '', '', '', '', '৬ষ্ঠ', '', '৮ম', '', '', '', '১২শ'][x.house]} ভাবে`, touch(x) ? 'ধর্ম, ভাগ্য, যশের হানি; শুভ বা স্বামীর দৃষ্টি থাকায় বছরের শেষে সুখ-ধর্ম।' : 'ধর্ম, ভাগ্য, যশের হানি; বছর শুভ নয়।', ['tn 3.s1.32', 'tn 3.s1.34']);
      const nh = (Math.floor(x.natalLon / 30) - N.lagna.rashi + 12) % 12 + 1; if ([6, 8, 12].includes(nh) && x.malT.length) P(-1, 'জন্মে পুণ্য সহম ৬/৮/১২-এ, বর্ষে পাপহত', 'ধর্ম, ধন, সুখের নাশ।', 'tn 3.s1.35'); }
    // kārya-siddhi (3.37, in the 3.36 unit)
    { const x = R.karyasiddhi, it = P7.some(b => BEN.includes(b) && IT(x.lord, b)); if (x.benT.length && !x.malT.length && it) P(1, 'কার্যসিদ্ধি সহম শুভযুক্ত-দৃষ্ট, ইত্থশালী', 'জয়প্রদ (সংগ্রামেও)।', 'tn 3.s1.36'); else if (mixed(x)) P(0, 'কার্যসিদ্ধি সহমে শুভ-পাপ দুইয়ের যোগ-দৃষ্টি', 'ক্লেশে জয়।', 'tn 3.s1.36'); else if (x.malT.length) P(-1, 'কার্যসিদ্ধি সহম কেবল পাপযুক্ত-দৃষ্ট', 'জয় হয় না।', 'tn 3.s1.36'); }
    // kali (3.38)
    { const x = R.kali; if (x.malT.length && P7.some(b => MAL.includes(b) && IT(x.lord, b))) P(-1, 'কলি সহম পাপযুক্ত-দৃষ্ট, পাপের সঙ্গে ইত্থশাল', 'কলহে মৃত্যুভয়।', 'tn 3.s1.38', '', true); else if (x.benT.length && !x.malT.length) P(1, 'কলি সহমে কেবল শুভের যোগ-দৃষ্টি', 'কলহে জয়।', 'tn 3.s1.38'); else if (mixed(x)) P(-1, 'কলি সহমে মিশ্র দৃষ্টি', 'কলহ ও ব্যথা।', 'tn 3.s1.38'); }
    // vivāha (3.39)
    { const x = R.vivaha, it = P7.some(b => BEN.includes(b) && IT(x.lord, b)); if (x.malT.length && !x.benT.length || x.l8T) P(-1, 'বিবাহ সহম পাপ বা অষ্টমেশের যোগ-দৃষ্টিতে', 'বিবাহ হয় না।', 'tn 3.s1.39'); else if (mixed(x)) P(0, 'বিবাহ সহমে মিশ্র যোগ-দৃষ্টি', 'বহু চেষ্টায় বিবাহ।', 'tn 3.s1.39'); else if (touch(x) || it) P(1, 'বিবাহ সহম স্বামী ও শুভের যোগ-দৃষ্টি বা ইত্থশালে', 'শুভপ্রাপ্তি (বিবাহ)।', 'tn 3.s1.39'); }
    // yaśa (3.40–41)
    { const x = R.yasha, L_ = x.lord; if (g(L_) && (sg(L_) - L + 12) % 12 + 1 === 8 && P7.some(b => MAL.includes(b) && b !== L_ && sg(b) === sg(L_))) P(-1, 'যশ সহমেশ অষ্টমে, পাপযুক্ত', 'সুযশের নাশ; পাপকর্মে অযশ।', 'tn 3.s1.40');
      if (B[L_].cls === 'hina') P(-1, 'যশ সহমেশ হীনবলী', 'কুলের কীর্তিনাশ।', 'tn 3.s1.40');
      if (B[L_].cls !== 'hina' && P7.some(b => BEN.includes(b) && IT(L_, b))) P(1, 'যশ সহমেশ বলী, শুভগ্রহের সঙ্গে ইত্থশাল', 'যশোবৃদ্ধি, যুদ্ধে জয়, বাহন-অস্ত্রলাভ।', 'tn 3.s1.41');
      if (P7.some(b => MAL.includes(b) && IS(L_, b))) P(-1, 'যশ সহমেশের পাপগ্রহের সঙ্গে ঈশরাফ', 'অযশ ও অর্থনাশ।', 'tn 3.s1.41'); }
    // āśā (3.42)
    { const x = R.asha, lh = (sg(x.lord) - L + 12) % 12 + 1; if (![6, 8, 12].includes(x.house) && ![6, 8, 12].includes(lh) && x.benT.length && !x.malT.length) P(1, 'আশা সহম ও তার স্বামী ৬/৮/১২-এর বাইরে, শুভযুক্ত-দৃষ্ট', 'ইচ্ছিত অর্থ, বস্ত্র, বাহন লাভ।', 'tn 3.s1.42'); else if (x.malT.length) P(-1, 'আশা সহমে পাপের যোগ-দৃষ্টি', 'অত্যন্ত দুঃখ।', 'tn 3.s1.42'); }
    // roga (3.43–44) — sensitive
    { const x = R.roga, lh = (sg(x.lord) - L + 12) % 12 + 1; if (MAL.includes(x.lord) && x.malT.length) P(-1, 'রোগ সহমেশ পাপ, সহম পাপযুক্ত-দৃষ্ট', 'রোগকারক।', 'tn 3.s1.43', '', true);
      if (IT(x.lord, L8)) P(-1, 'রোগ সহমেশের অষ্টমেশের সঙ্গে ইত্থশাল', 'মৃত্যুযোগ।', 'tn 3.s1.43', '', true);
      if (touch(x) && !x.malT.length && B[x.lord].cls !== 'hina' && ![6, 8, 12].includes(lh)) P(1, 'রোগ সহম স্বামী ও শুভের দৃষ্টিতে, সহমেশ বলী ও ৬/৮/১২-এর বাইরে', 'রোগ হয় না।', 'tn 3.s1.44', '', true); else if (mixed(x)) P(0, 'রোগ সহমে মিশ্র যোগ-দৃষ্টি', 'কিছু রোগভয়।', 'tn 3.s1.44', '', true); }
    // dhana (3.45–46)
    { const x = R.dhana, s = Math.floor(x.lon / 30); const conjM = x.who.some(([b, t]) => t === 'yuti' && MAL.includes(b)), conjB = x.who.some(([b, t]) => t === 'yuti' && BEN.includes(b)), aspB = x.who.some(([b, t]) => t !== 'yuti' && BEN.includes(b)), aspM = x.who.some(([b, t]) => t !== 'yuti' && MAL.includes(b));
      if (conjM && aspB) P(0, 'ধন সহম পাপযুক্ত, শুভদৃষ্ট', 'আগে ধননাশ, পরে সুখসহ ধনলাভ।', ['tn 3.s1.45', 'tn 3.s1.33']); else if (conjB && aspM) P(0, 'ধন সহম শুভযুক্ত, পাপদৃষ্ট', 'আগে ধনলাভ, পরে নাশ।', ['tn 3.s1.45', 'tn 3.s1.33']);
      else if (x.benT.length && !x.malT.length) P(1, 'ধন সহম শুভ ও স্বামীর যোগ-দৃষ্টিতে', 'দ্রব্যলাভে সুখ।', 'tn 3.s1.45'); else if (x.malT.length && !x.benT.length) P(-1, 'ধন সহম পাপযুক্ত-দৃষ্ট', 'ধননাশ।', 'tn 3.s1.45');
      const sh = x.who.filter(([, t]) => t === 'shatru').map(y => y[0]), mi = x.who.filter(([, t]) => t === 'mitra').map(y => y[0]);
      if (sh.length) P(-1, 'ধন সহমে শত্রুদৃষ্টি', 'শত্রুভয়, চোর প্রভৃতিতে ধনক্ষয়।', 'tn 3.s1.46', sh.map(N_).join(', ')); if (mi.length) P(1, 'ধন সহমে মিত্রদৃষ্টি', 'মিত্রের সাহায্যে ধন, মান, যশ, সুখ।', 'tn 3.s1.46', mi.map(N_).join(', ')); }
    // putra (3.47–48)
    { const x = R.putra, conjM = x.who.some(([b, t]) => t === 'yuti' && MAL.includes(b)); if (x.benT.length && x.lordT && !x.malT.length) P(1, 'পুত্র সহম শুভ ও স্বামীর দৃষ্টিতে', 'পুত্রলাভ ও সুখ।', 'tn 3.s1.47');
      if (conjM && P7.some(b => BEN.includes(b) && IT(x.lord, b))) P(0, 'পুত্র সহম পাপযুক্ত, শুভের সঙ্গে ইত্থশাল', 'আগে পুত্রের দুঃখ, পরে সুখ।', 'tn 3.s1.47');
      if (conjM && P7.some(b => MAL.includes(b) && IS(x.lord, b)) && B[x.lord].cls === 'hina') P(-1, 'পুত্র সহম পাপযুক্ত, পাপের ঈশরাফ, সহমেশ নির্বল', 'পুত্রের নাশের যোগ।', 'tn 3.s1.48', '', true);
      const n5 = LORD[(N.lagna.rashi + 4) % 12]; if (n5 === x.lord && P7.some(b => BEN.includes(b) && T_.aspect(sg(b), sg(x.lord)) === 'mitra')) P(1, 'জন্মের পঞ্চমেশই বর্ষে পুত্র সহমেশ, শুভের মিত্রদৃষ্টিতে', 'পুত্রলাভ।', 'tn 3.s1.48'); }
    // tāta (3.49–50)
    { const x = R.tata, lh = (sg(x.lord) - L + 12) % 12 + 1; if (x.benT.length && x.lordT) P(1, 'পিতৃ সহম শুভ ও স্বামীর যোগ-দৃষ্টিতে', 'পিতার ধন, বস্ত্র, মান, সুখ।', 'tn 3.s1.49');
      if (B[x.lord].cls === 'hina' && lh === 8 && P7.some(b => MAL.includes(b) && IS(x.lord, b))) P(-1, 'পিতৃ সহমেশ নির্বল, অষ্টমে, পাপের ঈশরাফ', `পিতার নাশের যোগ${[0, 3, 6, 9].includes(Math.floor(x.lon / 30)) ? ' (চর রাশি — পরদেশে)' : ''}।`, 'tn 3.s1.49', '', true);
      if (P7.some(b => BEN.includes(b) && IT(x.lord, b)) && x.who.some(([b, t]) => t === 'yuti' && MAL.includes(b))) P(0, 'পিতৃ সহমে শুভ ইত্থশাল ও পাপযোগ', 'পিতার আগে রোগপ্রকোপ, পরে সুখ।', 'tn 3.s1.50');
      if (B[x.lord].cls === 'purna') P(1, 'পিতৃ সহমেশ পূর্ণবলী', 'রাজার থেকে মান ও যশোবৃদ্ধি।', 'tn 3.s1.50'); }
    // bandhana (3.51) — sensitive
    { const x = R.bandhana; if (x.lordT && !x.malT.length) P(1, 'বন্ধন সহম স্বামীর যোগ-দৃষ্টিতে', 'বন্ধন হয় না।', 'tn 3.s1.51', '', true); else if (x.malT.length) P(-1, 'বন্ধন সহম পাপযুক্ত-দৃষ্ট', P7.some(b => MAL.includes(b) && IT(x.lord, b)) ? 'বন্ধন — পাপের ইত্থশালে বিশেষ করে।' : 'বন্ধনের যোগ।', 'tn 3.s1.51', '', true); }
    // gaurava (3.52–53)
    { const x = R.gaurava; if (mixed(x) && P7.some(b => MAL.includes(b) && IT(x.lord, b))) P(-1, 'গৌরব সহমে মিশ্র দৃষ্টি, পাপের ইত্থশাল', 'আগে ধন-মাননাশ।', 'tn 3.s1.53'); else if (touch(x) && !x.malT.length) P(1, 'গৌরব সহম স্বামী ও শুভের যোগ-দৃষ্টিতে', 'সুখ, রাজগৌরব, যশ, বস্ত্রলাভ।', 'tn 3.s1.53'); else if (x.malT.length) P(-1, 'গৌরব সহমে পাপের যোগ-দৃষ্টি', 'পদক্ষতি।', 'tn 3.s1.53');
      if (mixed(x) && P7.some(b => BEN.includes(b) && IT(x.lord, b))) P(1, 'গৌরব সহমেশের শুভ ইত্থশাল', 'বছরের শেষে সুখ, বাহন-অস্ত্রলাভ।', 'tn 3.s1.53'); }
    // karma and rāja (3.54–55)
    { const x = R.karma, k = x.lord, asta = !!(root.Rules && root.Rules.context && root.Rules.context(T).asta(k));
      if (B[k].cls !== 'hina' && P7.some(b => BEN.includes(b) && IT(k, b)) && !x.malT.length) P(1, 'কর্ম সহমেশ বলী, শুভের সঙ্গে ইত্থশাল', 'সোনা, ঘোড়া, হাতি, ভূমিলাভ।', 'tn 3.s1.55');
      if (x.malT.length) P(-1, 'কর্ম সহমে পাপের যোগ-দৃষ্টি', x.malT.includes('sa') ? 'অশুভ — শনির যোগ-দৃষ্টিতে বিশেষ করে কর্মে বিফলতা।' : 'অশুভ ফল।', 'tn 3.s1.55');
      if (asta || g(k).speed < 0) P(-1, `কর্ম সহমেশ ${asta ? 'অস্ত' : 'বক্রী'}`, 'কর্মে বিফলতা।', 'tn 3.s1.55');
      if (P7.some(b => MAL.includes(b) && IS(k, b)) && P7.some(b => MAL.includes(b) && IS(R.raja.lord, b))) P(-1, 'রাজ ও কর্ম সহমেশের পাপের সঙ্গে ঈশরাফ', 'রাজ্যভ্রংশ, কর্মনাশ।', 'tn 3.s1.55'); }
    return { list: res, items, natal: AN };
  }
  const api = { compute, evaluate, udayaPala, sah, DEF, REV };
  root.Saham = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
