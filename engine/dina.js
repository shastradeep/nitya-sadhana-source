// আজকের দিন — the day read for the native, from the texts' own pieces:
//   pañcāṅga ........ tithi, nakṣatra, yoga, karaṇa, vāra at the chosen moment (place of birth)
//   tithi ........... deities and the five groups, Bṛhatsaṃhitā 98.1–3 (riktā avoided: 97.13, 99.8)
//   nakṣatra ........ deities and the seven classes with their works, Bṛhatsaṃhitā 97.4–11
//   karaṇa .......... deities and works, Bṛhatsaṃhitā 99.1–5 (viṣṭi: no auspicious work)
//   yoga ............ vyatīpāta and vaidhṛti avoided for auspicious work, Bṛhatsaṃhitā 99.8
//   tārā ............ the nine tārās counted from the birth nakṣatra, Bṛhatparāśara 34.s26.90; vipat, pratyari, vadha adverse (58.44, 29.17)
//   Moon's transit .. Bṛhatsaṃhitā 103 (through Gochara)
//   dinacaryā ....... Bṛhatparāśara 57.1–4: how many of the eight give a rekhā (sthānaprada) — read here in the Moon's own
//                     aṣṭakavarga for the sign the Moon is in today; a sign empty there is avoided for auspicious work (45.s6.21–22)
//   vāra ............ the works of each weekday succeed when its lord is well placed, Bṛhatsaṃhitā 103.59–63
//   colour, direction, taste — the app's application of the grahas' colours and directions (Bṛhajjātaka 2.5, Laghujātaka 2.4)
//                     and tastes (Bṛhajjātaka 2.14, Bṛhatparāśara 3.23) to the graha most favourable today; not a rule of the texts
(function (root) {
  const Gochara = root.Gochara || (typeof require !== 'undefined' && require('./gochara.js'));
  const SWE = () => root.SWE || (typeof require !== 'undefined' && require('./swe.js'));
  const norm = x => ((x % 360) + 360) % 360;
  const GN = { su: 'রবি', mo: 'চন্দ্র', ma: 'মঙ্গল', me: 'বুধ', ju: 'বৃহস্পতি', ve: 'শুক্র', sa: 'শনি', ra: 'রাহু', ke: 'কেতু' };
  const NAK = ['অশ্বিনী', 'ভরণী', 'কৃত্তিকা', 'রোহিণী', 'মৃগশিরা', 'আর্দ্রা', 'পুনর্বসু', 'পুষ্যা', 'অশ্লেষা', 'মঘা', 'পূর্বফাল্গুনী', 'উত্তরফাল্গুনী', 'হস্তা', 'চিত্রা', 'স্বাতী', 'বিশাখা', 'অনুরাধা', 'জ্যেষ্ঠা', 'মূলা', 'পূর্বাষাঢ়া', 'উত্তরাষাঢ়া', 'শ্রবণা', 'ধনিষ্ঠা', 'শতভিষা', 'পূর্বভাদ্রপদ', 'উত্তরভাদ্রপদ', 'রেবতী'];
  // Bṛhatsaṃhitā 97.4–5 — 28 with Abhijit (after Uttarāṣāḍhā)
  const NAK_DEV = ['অশ্বিনীকুমার', 'যম', 'অগ্নি', 'ব্রহ্মা', 'চন্দ্র', 'রুদ্র', 'অদিতি', 'বৃহস্পতি', 'সর্প', 'পিতৃগণ', 'ভগ', 'অর্যমা', 'সবিতা', 'ত্বষ্টা', 'বায়ু', 'ইন্দ্রাগ্নি', 'মিত্র', 'ইন্দ্র', 'নিরৃতি', 'জল (আপঃ)', 'বিশ্বদেব', 'ব্রহ্মা', 'বিষ্ণু', 'বসু', 'বরুণ', 'অজপাদ', 'অহির্বুধ্ন্য', 'পূষা'];
  const nakDev = i => NAK_DEV[i < 21 ? i : i + 1];
  // Bṛhatsaṃhitā 97.6–11
  const NAK_CLS = [
    ['ধ্রুব (স্থির)', [3, 11, 20, 25], 'অভিষেক, শান্তি, গাছ লাগানো, নগর-গৃহের কাজ, ধর্মকর্ম, বীজবপন ও স্থায়ী কাজের শুরু', 'bs 97.6', 1],
    ['তীক্ষ্ণ', [5, 8, 17, 18], 'আঘাত, মন্ত্রসাধন, বন্ধন, ভেদ-বিচ্ছেদের কাজ — শুভকাজের দিন নয়', 'bs 97.7', -1],
    ['উগ্র', [1, 9, 10, 19, 24], 'উৎসাদন, নাশ, অস্ত্র-আগুনের কাজ — শুভকাজের দিন নয়', 'bs 97.8', -1],
    ['লঘু', [0, 7, 12], 'কেনাবেচা, প্রীতি, জ্ঞানচর্চা, অলঙ্কার, কলা-শিল্প, ঔষধ, যানবাহন', 'bs 97.9', 1],
    ['মৃদু', [4, 13, 16, 26], 'বন্ধুত্ব, প্রীতি, বস্ত্র-অলঙ্কার, মঙ্গলকর্ম ও গান', 'bs 97.10', 1],
    ['মিশ্র', [2, 15], 'মৃদু ও তীক্ষ্ণ দুই রকম ফল — সাধারণ কাজ চলে, বড় শুভকাজ এড়ানো ভালো', 'bs 97.11', 0],
    ['চর', [6, 14, 21, 22, 23], 'যাত্রা ও চলমান কাজ (চর কাজ) হিতকর', 'bs 97.11', 1],
  ];
  const TITHI = ['প্রতিপদ', 'দ্বিতীয়া', 'তৃতীয়া', 'চতুর্থী', 'পঞ্চমী', 'ষষ্ঠী', 'সপ্তমী', 'অষ্টমী', 'নবমী', 'দশমী', 'একাদশী', 'দ্বাদশী', 'ত্রয়োদশী', 'চতুর্দশী'];
  // Bṛhatsaṃhitā 98.1–2
  const TITHI_DEV = ['ব্রহ্মা', 'বিধাতা', 'বিষ্ণু', 'যম', 'চন্দ্র', 'কার্তিকেয়', 'ইন্দ্র', 'বসু', 'নাগ', 'ধর্ম', 'রুদ্র', 'সবিতা', 'কামদেব', 'কলি', 'বিশ্বদেব'];
  const NANDA = ['নন্দা', 'ভদ্রা', 'জয়া', 'রিক্তা', 'পূর্ণা'];
  // Bṛhatsaṃhitā 99.1–5
  const KARANA = [['বব', 'ইন্দ্র', 'শুভ, চর, স্থির ও পৌষ্টিক কাজ', 1], ['বালব', 'ব্রহ্মা', 'ধর্মক্রিয়া ও ব্রাহ্মণের হিতকর কাজ', 1], ['কৌলব', 'মিত্র', 'প্রীতি, বন্ধুত্ব ও বরণ', 1],
    ['তৈতিল', 'অর্যমা', 'সৌভাগ্য, আশ্রয় ও গৃহের কাজ', 1], ['গর', 'ভূমি', 'কৃষি, বীজ, গৃহ ও আশ্রয়ের কাজ', 1], ['বণিজ', 'শ্রী', 'স্থির কাজ ও বাণিজ্য', 1], ['বিষ্টি (ভদ্রা)', 'যম', 'কোনো শুভ কাজ হয় না', -1]];
  const KARANA_FIX = [['শকুনি', 'কলি', 'পৌষ্টিক কাজ, ঔষধ, মূল ও মন্ত্র', 0], ['চতুষ্পদ', 'বৃষ', 'গরুর কাজ, ব্রাহ্মণ ও পিতৃকার্য, রাজ্যকার্য', 0], ['নাগ', 'সর্প', 'স্থায়ী ও কঠিন কাজ — শুভকাজের দিন নয়', -1], ['কিংস্তুঘ্ন', 'বায়ু', 'শুভ, যজ্ঞ, পুষ্টি ও মঙ্গলকর্ম', 1]];
  const YOGA = ['বিষ্কম্ভ', 'প্রীতি', 'আয়ুষ্মান', 'সৌভাগ্য', 'শোভন', 'অতিগণ্ড', 'সুকর্মা', 'ধৃতি', 'শূল', 'গণ্ড', 'বৃদ্ধি', 'ধ্রুব', 'ব্যাঘাত', 'হর্ষণ', 'বজ্র', 'সিদ্ধি', 'ব্যতীপাত', 'বরীয়ান', 'পরিঘ', 'শিব', 'সিদ্ধ', 'সাধ্য', 'শুভ', 'শুক্ল', 'ব্রহ্ম', 'ইন্দ্র', 'বৈধৃতি'];
  const TARA = ['জন্ম', 'সম্পৎ', 'বিপৎ', 'ক্ষেম', 'প্রত্যরি', 'সাধক', 'বধ', 'মৈত্র', 'অতিমৈত্র'];
  const VARA = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], VARA_N = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
  // Bṛhatsaṃhitā 103.61–63 (shortened lists of the verse)
  const VARA_K = {
    su: ['সোনা-তামা, কাঠ-চামড়া-পশম, ঔষধ ও চিকিৎসা, রাজসেবা, অভিষেক, পশুপালন, অগ্নিকর্ম', 'উপচয়ে (৩, ৬, ১০, ১১) বা লগ্নে', [1, 3, 6, 10, 11], 'bs 103.61'],
    mo: ['অলঙ্কার, শঙ্খ-মুক্তা, রুপো, জল, যজ্ঞ, ভোজ্য, দুধ, ধান্য, ভ্রমণ, গান, কৃষি, ফুল ও বস্ত্রের কাজ', 'কেন্দ্রে (১, ৪, ৭, ১০)', [1, 4, 7, 10], 'bs 103.61'],
    ma: ['ধাতু, খনি, সোনা, আগুন, প্রবাল, অস্ত্র, দুর্গ, সেনার কাজ, লাল ফুল-গাছ, চিকিৎসকের কাজ', null, null, 'bs 103.61'],
    me: ['মণি, ভূমি, সুগন্ধি, বস্ত্র, নাটক, শাস্ত্র, বিজ্ঞান, কাব্য, সব কলা, মন্ত্র, বিতর্ক, ব্রত, যোগ ও দূতকর্ম', 'লগ্নে', [1], 'bs 103.61'],
    ju: ['সোনা-রুপো, চিকিৎসা-ঔষধ, ব্রাহ্মণ-পিতৃ-দেবকার্য, অলঙ্কার, দেবালয়, ধর্মাশ্রয়, মঙ্গলশাস্ত্র, ব্রত, যজ্ঞ ও ধনের কাজ', null, null, 'bs 103.62'],
    ve: ['রঙিন বস্ত্র, নারী ও বিলাসের কাজ, রমণীয় ভূমি, স্ফটিক-রুপো, বাহন, গরু, বাণিজ্য, কৃষি, ঔষধ', null, null, 'bs 103.63'],
    sa: ['মহিষ-ছাগল, লোহা, বৃদ্ধ ও ভৃত্যের কাজ, পরিশ্রমের কাজ, বাধা সৃষ্টির কাজ', null, null, 'bs 103.63'],
  };
  const COLOUR = { su: 'তামাটে লাল', mo: 'সাদা', ma: 'গাঢ় লাল', me: 'সবুজ', ju: 'হলুদ', ve: 'নানা রঙা (চিত্রিত)', sa: 'কালো' };   // Bṛhajjātaka 2.5
  const DIR = { su: 'পূর্ব', ve: 'অগ্নিকোণ (দক্ষিণ-পূর্ব)', ma: 'দক্ষিণ', ra: 'নৈর্ঋত (দক্ষিণ-পশ্চিম)', sa: 'পশ্চিম', mo: 'বায়ুকোণ (উত্তর-পশ্চিম)', me: 'উত্তর', ju: 'ঈশান (উত্তর-পূর্ব)' };   // Bṛhajjātaka 2.5, Laghujātaka 2.4
  const RASA = { su: 'কটু (ঝাল)', mo: 'লবণ', ma: 'তিক্ত', me: 'মিশ্র রস', ju: 'মধুর', ve: 'অম্ল (টক)', sa: 'কষায়' };   // Bṛhajjātaka 2.14, Bṛhatparāśara 3.23
  const GRAIN = { su: 'গম ও গুড়', mo: 'সাদা চাল ও দুধ-ঘি', ma: 'মসুর ডাল ও গুড়', me: 'মুগ ডাল ও ঘি', ju: 'হলুদ ধান্য, চিনি', ve: 'সাদা চাল ও ঘি', sa: 'কালো তিল ও কুলত্থ কলাই' };   // the dāna grains of Bhāvaprakāśa 12.2–8
  // Bṛhatparāśara 57.1–4 — rekhā-givers among the eight
  const DINA = r => r >= 7 ? ['রাজ্যলাভতুল্য মহাশুভ', 2] : r === 6 ? ['বড় সম্মান (পট্টাভিষেক)', 2] : r === 5 ? ['পূজ্যতা, আরোগ্য, বস্ত্রলাভ', 1] : r === 4 ? ['ধনলাভ ও ধনহানি দুই-ই — মিশ্র', 0]
    : r === 3 ? ['ব্যাধির আশঙ্কা', -1] : r === 2 ? ['বিপদের আশঙ্কা', -2] : ['বড় বিপদের আশঙ্কা — সাবধান', -2];

  // ---- Narapatijayacaryā Svarodaya 2.11–14, 3.19–59: the day by the svara of the name ----
  const SV = ['অ', 'ই', 'উ', 'এ', 'ও'], AV = ['বাল', 'কুমার', 'যুবা', 'বৃদ্ধ', 'মৃত'];
  // the varṇa-svara chakra (2.11–13): consonants ka…ha (without ṅa ña ṇa) laid across the five vowels; ṅ ñ ṇ as g j ḍ
  const VARNA = { 'क': 0, 'छ': 0, 'ड': 0, 'ध': 0, 'भ': 0, 'व': 0, 'ख': 1, 'ज': 1, 'ढ': 1, 'न': 1, 'म': 1, 'श': 1, 'ग': 2, 'झ': 2, 'त': 2, 'प': 2, 'य': 2, 'ष': 2,
    'घ': 3, 'ट': 3, 'थ': 3, 'फ': 3, 'र': 3, 'स': 3, 'च': 4, 'ठ': 4, 'द': 4, 'ब': 4, 'ल': 4, 'ह': 4, 'ङ': 2, 'ञ': 1, 'ण': 0,
    'अ': 0, 'आ': 0, 'इ': 1, 'ई': 1, 'उ': 2, 'ऊ': 2, 'ए': 3, 'ऐ': 3, 'ओ': 4, 'औ': 4 };
  // the first letter of a name in Bengali or Devanagari → svara index (a conjunct: its first consonant, 2.14)
  function nameSvara(name) {
    const t = (name || '').trim(); if (!t) return null;
    let c = t[0], cp = c.codePointAt(0);
    if (cp >= 0x0980 && cp <= 0x09FF) { if (c === 'য়') c = 'য'; if (c === 'ড়') c = 'ড'; if (c === 'ঢ়') c = 'ঢ'; c = String.fromCodePoint(c.codePointAt(0) - 0x80); }
    return VARNA[c] !== undefined ? VARNA[c] : null;
  }
  // tithi (3.6–12 dinasvara; 3.44 chakra), weekday and nakṣatra svaras (3.44 chakra)
  const VARA_SV = { su: 0, ma: 0, me: 1, mo: 1, ju: 2, ve: 3, sa: 4 };
  const NAK_SV = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 0];   // Aśvinī…Ārdrā a, Punarvasu…P.Phal i, U.Phal…Viśākhā u, Anurādhā…U.Āṣāḍhā e, Śravaṇa…U.Bhādra o, Revatī a
  const AV_PH = [   // 3.21–26
    'কিঞ্চিৎ লাভ; বিবাহাদি শুভকাজে শুভ, কিন্তু যাত্রা, বিবাদ, হারানো জিনিস ও রোগের প্রশ্নে অশুভ',
    'অর্ধেক লাভ; সব শুভকাজে, বিশেষত যাত্রায় সিদ্ধি',
    'সর্বসিদ্ধি — শুভ-অশুভ সব কাজে, মন্ত্রসাধনে, যাত্রায়',
    'হানি; তবে দান, দেবার্চনা, দীক্ষা ও গোপন পরামর্শে শুভ — যাত্রায় ভয়',
    'ক্ষয় — এ সময়ে শুভ বা অশুভ কোনো কাজই করা উচিত নয়'];
  const SUB = [['মূকা', 'বালা', 'শিশু', 'হাসিকা', 'কুমারিকা', 'যৌবন', 'রাজ্যদা', 'ক্লেশা', 'নিন্দ্যা', 'জ্বরিতা', 'প্রবাসা', 'মৃতা'],
    ['স্বস্থা', 'শুভা', 'মোঘা', 'নিহর্ষা', 'বৃদ্ধি', 'মহোদয়া', 'শান্তিকরী', 'সদয়া', 'মন্দা', 'শমা', 'শান্তগুণোদয়া', 'মাঙ্গল্যদা'],
    ['উৎসাহ', 'ধৈর্য', 'উগ্র', 'জয়া', 'কলা', 'সংকল্পযোগা', 'সকামা', 'তুষ্টি', 'সুখা', 'সিদ্ধা', 'ধনেশ্বরী', 'শান্তা'],
    ['বৈকল্য', 'শোষা', 'মোঘা', 'চ্যুতেন্দ্রিয়া', 'দুঃখিতা', 'রাত্রি', 'নিদ্রা', 'বুদ্ধিপ্রভঙ্গা', 'ক্লিষ্টা', 'জরা', 'মৃতা', '—'],
    ['ছিন্না', 'বন্ধা', 'রিপুঘাতকারী', 'শোষা', 'মহী', 'জ্বালন', 'কষ্টদা', 'ব্রণাঙ্কিতা', 'ভেদকরী', 'দাহা', 'মৃত্যু', 'ক্ষয়া']];   // 3.51–55
  const DIKS = ['পূর্ব', 'দক্ষিণ', 'পশ্চিম', 'উত্তর', 'মধ্য'];   // 3.57
  function swara(ch, at, sv, ti, wd, nk) {
    if (sv === null || sv === undefined) return null;
    const av = x => (x - sv + 5) % 5;
    const tS = (ti % 15) % 5, vS = VARA_SV[VARA[wd]], nS = NAK_SV[nk];
    const tA = av(tS), vA = av(vS), nA = av(nS), dead = [tA, vA, nA].includes(4);
    // the twelve sub-states of the day-svara, five ghaṭī each from the start of the tithi (3.47–50)
    const el = jd => norm(Gochara.lonAt(ch, 'mo', jd) - Gochara.lonAt(ch, 'su', jd));
    let a = at - 1.2, b = at; const goal = ti * 12;
    const past = jd => { const d = norm(el(jd) - goal); return d < 180; };
    for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (past(m)) b = m; else a = m; }
    const start = b, gh = (at - start) * 60, si = Math.min(11, Math.floor(gh / 5)), subEnd = start + (si + 1) * 5 / 60;
    return { sv, svName: SV[sv], tS, vS, nS, tA, vA, nA, dead, phala: AV_PH[tA], sub: SUB[tA][si], subEnd,
      dir: DIKS[tS], avoidDir: DIKS[(tS + 4) % 5], names: { t: SV[tS], v: SV[vS], n: SV[nS] }, AV };
  }

  // equation of time in minutes (NOAA series, error under a minute)
  function eqTime(jd) {
    const g = 2 * Math.PI / 365.25 * ((jd - 2451544.5) % 365.25);
    return 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  }
  function sunrise(ch, jd) {
    // sunrise from the Sun's declination at local true noon (equation of time included since v0.67;
    // before that it was mean noon — up to a quarter hour late in November and February)
    const lat = ch.input.place.lat * Math.PI / 180, lonE = ch.input.place.lon, off = ch.tz.offset / 60;   // offset in hours
    const day0 = Math.floor(jd + 0.5 + off / 24) - 0.5 - off / 24;   // local midnight (as JD)
    const meanNoon = day0 + off / 24 + (12 - lonE / 15) / 24;
    const noonUT = meanNoon - eqTime(meanNoon) / 1440;
    const lam = SWE().calc(noonUT, 0, 2).lon * Math.PI / 180, dec = Math.asin(Math.sin(23.44 * Math.PI / 180) * Math.sin(lam));
    const cosH = (Math.sin(-0.833 * Math.PI / 180) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec));
    const H = Math.acos(Math.max(-1, Math.min(1, cosH))) * 180 / Math.PI;
    return { rise: noonUT - H / 15 / 24, set: noonUT + H / 15 / 24, day0 };
  }

  function evaluate(ch, at, A, nameSv) {
    const su = Gochara.lonAt(ch, 'su', at), mo = Gochara.lonAt(ch, 'mo', at);
    const el = norm(mo - su), ti = Math.floor(el / 12), half = Math.floor(el / 6);
    const paksha = ti < 15 ? 'শুক্ল' : 'কৃষ্ণ', tn = ti % 15;
    const tname = ti === 14 ? 'পূর্ণিমা' : ti === 29 ? 'অমাবস্যা' : TITHI[tn];
    const tdev = ti === 29 ? 'পিতৃগণ' : TITHI_DEV[tn], grp = NANDA[tn % 5];
    const nk = Math.floor(mo / (360 / 27)), yg = Math.floor(norm(su + mo) / (360 / 27));
    const kar = half === 0 ? KARANA_FIX[3] : half >= 57 ? KARANA_FIX[half - 57] : KARANA[(half - 1) % 7];
    const sr = sunrise(ch, at), wd0 = (Math.floor(sr.day0 + 0.5 + ch.tz.offset / 1440) + 1) % 7, wd = at < sr.rise ? (wd0 + 6) % 7 : wd0;
    const vk = VARA[wd];
    const cls = NAK_CLS.find(c => c[1].includes(nk));
    // the native's own
    const janmaNak = ch.grahas.find(x => x.key === 'mo').nak, janmaRasi = ch.grahas.find(x => x.key === 'mo').rashi;
    const cnt = (nk - janmaNak + 27) % 27 + 1, tara = (cnt - 1) % 9;
    const G8 = Gochara.evaluate(ch, at), gi = k => G8.items.find(x => x.k === k);
    const moI = gi('mo'), mSign = moI.sign;
    const r = A.mo[mSign], dina = DINA(r);
    const moZero = A.mo[mSign] === 0;
    const vI = gi(vk), vh = vI.h, vk_ = VARA_K[vk];
    const vOk = vI.fin === 'good' || (vk_[2] && vk_[2].includes(vh));
    // favourable and adverse grahas today (the day lord first, then the Moon, then by own rekhā)
    const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'];
    const goods = P7.map(gi).filter(x => x.fin === 'good').sort((a, b) => (b.k === vk) - (a.k === vk) || (b.k === 'mo') - (a.k === 'mo') || b.bindu - a.bindu);
    const bads = P7.map(gi).filter(x => x.fin === 'bad').sort((a, b) => a.bindu - b.bindu);
    const fav = goods[0] ? goods[0].k : null, adv = bads[0] ? bads[0].k : null;
    // score
    const parts = [];
    const add = (w, t, src) => parts.push({ w, t, src });
    add(moI.fin === 'good' ? 2 : moI.fin === 'bad' ? -2 : 0, `চন্দ্র জন্মরাশি থেকে ${moI.h}-এ — ${moI.verdict}`, ['bs 103.4']);
    add(tara === 0 ? 0 : [2, 4, 6].includes(tara) ? -2 : 1, `তারা: ${TARA[tara]}`, ['bphs 34.s26.90', 'bphs 58.44']);
    add(dina[1], `চন্দ্রের অষ্টকবর্গে আজকের রাশিতে ${r} রেখা — ${dina[0]}`, ['bphs 57.1-4']);
    if (moZero) add(-1, 'চন্দ্রাষ্টকবর্গে শূন্য রাশিতে চন্দ্র — শুভকর্ম বর্জনীয়', ['bphs 45.s6.21-22']);
    add(vOk ? 1 : 0, `${VARA_N[wd]} — বারেশ ${GN[vk]} ${vOk ? 'সুস্থিত' : 'অসুস্থিত'}`, [vk_[3], 'bs 103.59-60']);
    if (kar[3] < 0) add(-1, `করণ ${kar[0]} — শুভকাজ নয়`, ['bs 99.4']);
    if (grp === 'রিক্তা') add(-1, `রিক্তা তিথি (${tname})`, ['bs 97.13', 'bs 99.8']);
    if ([16, 26].includes(yg)) add(-1, `যোগ ${YOGA[yg]} — শুভকাজে বর্জনীয়`, ['bs 99.8']);
    if (cls[4] < 0) add(-1, `${cls[0]} নক্ষত্র — শুভকাজের নয়`, [cls[3]]);
    const sw = swara(ch, at, nameSv, ti, wd, nk);
    if (sw) { if (sw.dead) add(-2, `স্বরোদয়: নামস্বর থেকে আজকের ${[sw.tA === 4 ? 'তিথি' : '', sw.vA === 4 ? 'বার' : '', sw.nA === 4 ? 'নক্ষত্র' : ''].filter(Boolean).join(', ')}-স্বর মৃত — সর্বকার্যে বর্জনীয়`, ['nj 3.32']);
      else add([0, 1, 1, -1, -2][sw.tA], `স্বরোদয়: দিনস্বর নামস্বর থেকে ${AV[sw.tA]} অবস্থায় — ${AV_PH[sw.tA].split(';')[0]}`, ['nj 3.19']); }
    const score = parts.reduce((t, p) => t + p.w, 0);
    const grade = score >= 4 ? ['খুব ভালো', 'pl'] : score >= 2 ? ['ভালো', 'pl'] : score >= 0 ? ['মাঝারি', ''] : score >= -2 ? ['সাবধান', 'mi'] : ['কঠিন — বড় কাজ এড়ান', 'mi'];
    const pct = Math.max(5, Math.min(95, Math.round(50 + score * 8)));
    return { at, sr, pan: { tithi: { name: tname, paksha, dev: tdev, grp }, nak: { i: nk, name: NAK[nk], dev: nakDev(nk), cls }, yoga: { i: yg, name: YOGA[yg] }, karana: { name: kar[0], dev: kar[1], work: kar[2], pol: kar[3] }, vara: { k: vk, name: VARA_N[wd] }, moSign: mSign, suSign: Math.floor(su / 30) },
      tara: { n: tara, name: TARA[tara], cnt, bad: [2, 4, 6].includes(tara) }, moI, G8, dina: { r, t: dina[0], w: dina[1] }, moZero, vara: { ok: vOk, tasks: vk_[0], cond: vk_[1], src: vk_[3], h: vh },
      fav, adv, colour: fav ? COLOUR[fav] : null, avoidColour: adv ? COLOUR[adv] : null, dir: fav ? DIR[fav] : null, avoidDir: adv ? DIR[adv] : null, rasa: fav ? RASA[fav] : null, grain: fav ? GRAIN[fav] : null,
      parts, score, grade, pct, janmaRasi, sw };
  }

  const Dina = { evaluate, sunrise, nameSvara, SV, AV, VARNA, NAK, NAK_CLS, TITHI, KARANA, KARANA_FIX, YOGA, TARA, VARA_N, COLOUR, DIR, RASA, GRAIN };
  root.Dina = Dina;
  if (typeof module !== 'undefined') module.exports = Dina;
})(typeof window !== 'undefined' ? window : globalThis);
