// Praśnamārga, uttarārdha (book prefix pm): the parts that need only the praśna chart —
//   ch.27 meal (1–16, 21, 39–40), gain (41), the absent one's return (42–47); ch.29 the unspoken question and theft (2–3, 9–12, 14, 16–18, 20–21, 23–28, 38–41, 43, 52).
// Ārūḍha (from where the querent stands) is not in the chart: clauses that need it are left out and the page says so. Gulika is taken as in
//   Bṛhatparāśara 4.1–4 (the app's upagraha); Māndi = Gulika here, since this book's own Māndi rule is in the pūrvārdha.
// "dṛṣṭa" = Parāśarī full aspect as on the rest of the praśna page; "yuta" = same sign.
(function (root) {
  const RL = () => root.Rules || require('./rules.js');
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], P9 = [...P7, 'ra', 'ke'];
  const LORD = ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'];
  const GN = { su: 'রবি', mo: 'চন্দ্র', ma: 'মঙ্গল', me: 'বুধ', ju: 'বৃহস্পতি', ve: 'শুক্র', sa: 'শনি', ra: 'রাহু', ke: 'কেতু', gu: 'গুলিক' };
  const RN = ['মেষ', 'বৃষ', 'মিথুন', 'কর্কট', 'সিংহ', 'কন্যা', 'তুলা', 'বৃশ্চিক', 'ধনু', 'মকর', 'কুম্ভ', 'মীন'];
  const ORD = ['', '১ম', '২য়', '৩য়', '৪র্থ', '৫ম', '৬ষ্ঠ', '৭ম', '৮ম', '৯ম', '১০ম', '১১শ', '১২শ'];
  const DIR8 = { su: 'পূর্ব', ve: 'অগ্নিকোণ', ma: 'দক্ষিণ', ra: 'নৈর্ঋত', sa: 'পশ্চিম', mo: 'বায়ুকোণ', me: 'উত্তর', ju: 'ঈশান' };
  const DIR4 = ['পূর্ব', 'দক্ষিণ', 'পশ্চিম', 'উত্তর'];
  const TYPES = ['meal', 'trade', 'travel', 'lost', 'thought', 'marriage', 'child', 'rain', 'dream'];
  // 27
  const M3 = { su: 'মূল, ফল, কন্দ, ওল', ve: 'মূল, ফল, কন্দ, ওল', ju: 'পাকা কলা ইত্যাদি ফল' };
  const M6 = { su: 'মরিচপ্রধান (ঝাল)', mo: 'সজনে, মুগ, বেগুন দিয়ে লবণপ্রধান', ma: 'কন্দ বা মরিচযুক্ত', me: 'বহুরসযুক্ত', ju: 'প্রধান উপদংশ', ve: 'অম্ল — পটল, করলা দিয়ে', sa: 'মাংসজাত', ra: 'মাংসজাত', ke: 'মাংসজাত', gu: 'মাংসজাত' };
  const M7 = { su: 'মরিচজল (ঝাল রসম্)', ma: 'মরিচজল (ঝাল রসম্)', mo: 'দই', ve: 'দুধ ও ঘোল', ju: 'দুধ ও ঘোল', sa: 'যবাগূ (মণ্ড)', me: 'মশলাযুক্ত' };
  const M8 = { su: 'আধসেদ্ধ', mo: 'গলে যাওয়া', ma: 'পোড়া', ra: 'দৃষ্টি বা ঘ্রাণদোষযুক্ত', sa: 'নীরস', gu: 'পোকামাকড়, কয়লা বা চুলযুক্ত' };
  const M11 = { su: 'রাজার', mo: 'নারীর', ma: 'বীরদের', me: 'বিদ্বানদের', ju: 'ঈশ্বর ও ব্রাহ্মণের', sa: 'চোরদের', ra: 'সাপুড়ে বা বিষবৈদ্যের', gu: 'মৃত লোকদের (মান্দি = গুলিক ধরে)' };
  const M12 = { ma: 'কম্বলে, সুখহীন', sa: 'তৃণের মাদুরে', me: 'তৃণের মাদুরে', su: 'কাঠের তক্তপোশে', mo: 'উৎকৃষ্ট শয্যায়', ve: 'উৎকৃষ্ট শয্যায়', ju: 'উৎকৃষ্ট শয্যায়' };
  const M40 = { su: 'গোশালায়', mo: 'নিজ কন্যার আনা', ma: 'চোরের উপদ্রবে', me: 'তর্ক-বিবাদে', ju: 'ধনলাভসহ', ve: 'প্রিয় পত্নীর দেওয়া সরস', sa: 'শ্রাদ্ধান্ন' };
  // 29
  const LOC14 = ['ছাগল-ভেড়ার বিচরণস্থলে', 'গবাদি পশুর নির্জন বিচরণস্থলে', 'শয়নগৃহ ইত্যাদিতে', 'কাঁকড়াযুক্ত জলাশয়ে', 'বনে বা গুহায়', 'শস্য ও জলের কাছে (খামার বা শস্যভাণ্ডারে)', 'বাজারে'];
  const LOC16 = { ju: 'গোশালা, পুরোহিতের ঘর, দেবালয় বা সৎ লোকের ঘরে', ve: 'শয্যাগৃহ, উদ্যান, জলাশয় বা সুন্দরী স্ত্রীর গন্ধমাল্যগৃহে', ma: 'রান্নাঘর বা কামারের ঘরে', su: 'কলহপ্রিয়া মধ্যবয়সী স্ত্রীর ঘরে', mo: 'বেশ্যাগৃহে, জলে বা জলের কাছে', me: 'যুবতী রূপবতী স্ত্রীর ঘরে', sa: 'বৃদ্ধার ঘরে, ভাঙা পাত্রে, মাংস রান্নার পাত্রে বা কাদায়' };
  const CNT18 = [7, 5, 12, 6, 8, 6, 7, 7, 13, 10, 5, 15], RAYS = { su: 30, mo: 28, ma: 8, ju: 9, ve: 7, me: 6, sa: 13, ra: 2, ke: 2 };
  const DMJ = ['ধাতু', 'মূল', 'জীব'];
  const NINE = { '00': 'পাথর, মাটি, তামা, কাঁসা, রূপো, সোনা, সীসা — খনিজ ধাতু', '01': 'কন্দ ও মাটির নিচের নিধি', '02': 'ধাতুর দেবমূর্তি, পশুমূর্তি বা স্ত্রীমূর্তি',
    '11': 'গাছের ফল, মূল, লতা', '10': 'গুড়, বস্ত্র, শুকনো কাঠ, ক্বাথ বা পোড়া বস্তু', '12': 'গাছে থাকা জীব, পাখির বাসা, গোষ্ঠ',
    '22': 'পশু, বালক, গর্ভিণী — প্রাণী', '20': 'দগ্ধ শব বা অস্থি', '21': 'নখ, চামড়া, কম্বল, গজদন্ত, শিং' };
  const HOUSE39 = ['', 'নিজে', 'কুটুম্ব', 'সহোদর', 'মা বা মাতৃপক্ষ', 'সন্তান', 'শত্রু', 'স্ত্রী বা অংশীদার', 'শত্রু', 'পিতা বা গুরু', 'কর্মস্থলের লোক', 'বন্ধু বা বড় ভাই', 'ভৃত্য বা খরচের লোক'];
  const LIVE_G = { ju: 'গ্রাম', me: 'গ্রাম', ve: 'জল', mo: 'জল', su: 'বন', ma: 'বন', sa: 'বন', ra: 'বন', ke: 'বন' };
  // 29.40: Aquarius is named both for village and for water — village kept (named first); Scorpio is not named
  const LIVE_R = (s, d) => [5, 6, 8].includes(s) ? 'নগর' : [2, 10].includes(s) ? 'গ্রাম' : [3, 11].includes(s) || (s === 9 && d >= 15) ? 'জল' : [0, 1, 4, 9].includes(s) ? 'বন' : null;

  function evaluate(T, type) {
    if (!TYPES.includes(type)) return [];
    const c = RL().context(T), g = Object.fromEntries(T.grahas.map(x => [x.key, x])), L = T.lagna.rashi;
    const sg = k => g[k].rashi, H = k => c.H(k), S = n => (L + n - 1) % 12, lord = n => c.lordOf(n);
    const mal = k => c.malefic(k) || k === 'ra' || k === 'ke', ben = k => P7.includes(k) && c.benefic(k);
    const sees = (k, s) => P7.includes(k) && c.aspS(k, s), yd = (k, s) => sg(k) === s || sees(k, s);
    const inH = n => P9.filter(k => H(k) === n), names = a => a.map(k => GN[k]).join(', '), L1 = lord(1);
    // Gulika (Bṛhatparāśara 4.1–4, as elsewhere in the app); this book's Māndi is taken as the same point — its own rule is in the pūrvārdha, not here
    let GU = null; try { const up = T._up || (root.Jaimini || require('./jaimini.js')).upagraha(T); if (up && up.gulika) GU = up.gulika; } catch (e) { GU = null; }
    const GU0 = () => GU;
    const hGu = GU ? (GU.sign - L + 12) % 12 + 1 : null, inHG = n => [...inH(n), ...(hGu === n ? ['gu'] : [])];
    const mov = s => s % 3, fx = s => s % 3 === 1, drek = d => Math.floor(d / 10), out = [];
    const A = (pol, name, phala, src, why, sens) => out.push({ pol, name, phala, src: [].concat(src), why: why || '', sensitive: !!sens });
    const list = (h, M, pre, post, src) => { const w = inHG(h).filter(k => M[k]); if (w.length) A(0, `${ORD[h]} ভাবে ${names(w)}`, pre + [...new Set(w.map(k => M[k]))].join('; ') + post, src); };

    if (type === 'meal') {
      { const w = inH(2); const t = w.includes('sa') ? 'ভাঙা/ছিদ্রযুক্ত' : w.some(k => ['su', 'ma'].includes(k)) ? 'মলিন' : w.includes('mo') ? 'গোলাকার' : (fx(S(2)) && w.some(ben)) ? 'সুন্দর ও মজবুত' : '';
        if (t) A(0, `দ্বিতীয় ভাবে ${names(w)}`, `ভোজনপাত্র ${t}।`, 'pm 27.1'); }
      list(3, M3, 'ভক্ষ্য: ', '।', 'pm 27.2');
      if (inH(3).includes('ve') && inH(3).includes('mo') && ['ju'].includes(LORD[S(3)])) A(0, 'বৃহস্পতির রাশিতে তৃতীয়ে শুক্র-চন্দ্র', 'মালপোয়া, লুচি, পিঠে।', 'pm 27.2');
      { const w = inHG(4).filter(k => k === 'sa' || k === 'gu'); if (w.length) A(-1, `চতুর্থে ${names(w)}`, 'খাদ্য-পানীয় কৃমিযুক্ত বা দুষ্ট।', 'pm 27.2'); }
      if (inH(5).includes('ma')) A(-1, 'পঞ্চমে মঙ্গল', 'ভোজনদাতা ক্রুদ্ধ ছিলেন।', 'pm 27.2'); if (inH(5).some(k => ['sa', 'ra'].includes(k))) A(-1, 'পঞ্চমে শনি/রাহু', 'ভোজনদাতা লোভী বা কৃপণ।', 'pm 27.2');
      A(0, `পঞ্চমে ${S(5) % 2 ? 'যুগ্ম' : 'ওজ'} রাশি`, `পরিবেশন করেছেন ${S(5) % 2 ? 'স্ত্রীলোক' : 'পুরুষ'}${P7.some(k => ben(k) && yd(k, S(5))) ? ', উত্তম গুণসম্পন্ন' : ''}।`, 'pm 27.4');
      list(6, M6, 'উপদংশ (ব্যঞ্জন): ', '।', ['pm 27.4', 'pm 27.6']);
      { const w = inHG(6).filter(k => ['sa', 'ra', 'ke', 'gu'].includes(k)); if (w.length && [11, 0, 9].includes(S(6))) A(0, `ষষ্ঠে ${names(w)}, ${RN[S(6)]} রাশি`, ['ছাগমাংস', '', '', '', '', '', '', '', '', 'মকরের অনুরূপ মাংস', '', 'মাছ'][S(6)] + '।', 'pm 27.6'); }
      list(7, M7, 'ঝোল/তরল: ', '।', 'pm 27.9');
      if (!inH(7).length && [3, 7, 11].includes(S(7))) A(0, 'সপ্তমে শুধু জলরাশি', 'ঝোলের বদলে জল।', 'pm 27.9');
      { const w = inHG(8).filter(k => M8[k]); if (w.length) A(-1, `অষ্টমে ${names(w)}`, 'অন্ন ' + w.map(k => M8[k]).join('; ') + '।', 'pm 27.11'); else if (inH(8).some(ben)) A(1, 'অষ্টমে শুভগ্রহ', 'নির্দোষ উত্তম অন্ন।', 'pm 27.11'); }
      if (inH(9).length) A(0, `নবমে ${names(inH(9))}`, `সহভোক্তা ছিলেন — সংখ্যা গ্রহের কিরণে (মোট ${inH(9).reduce((a, k) => a + RAYS[k], 0)})।`, ['pm 27.12', 'pm 29.20'], 'কিরণসংখ্যা ২৯.২০ থেকে');
      { const w = inH(10); if (w.some(mal) && !w.some(ben)) A(-1, 'দশমে পাপগ্রহ', 'পেট ভরেনি।', 'pm 27.13', 'রাশির মুখ (ঊর্ধ্ব/অধো) এ গ্রন্থে সংজ্ঞাহীন — বাদ'); else if (w.some(ben)) A(1, 'দশমে শুভগ্রহ', 'পূর্ণ তৃপ্তি।', 'pm 27.13'); }
      if (hGu === 9) A(-1, 'নবমে গুলিক', 'অশুচি হওয়ায় খেতে খেতে স্নান করতে হয়েছে।', 'pm 27.12');
      list(11, M11, 'ভোজনের সময় কথা হয়েছে ', ' বিষয়ে।', 'pm 27.14');
      list(12, M12, 'বিশ্রাম: ', '।', 'pm 27.15');
      { const k = lord(12), t = c.dig(k).ucca ? 'খাট-পালঙ্কে' : c.dig(k).nica ? 'মাটিতে' : ''; if (t) A(0, `ব্যয়েশ ${GN[k]} ${c.dig(k).ucca ? 'উচ্চে' : 'নীচে'}`, `শয়ন ${t}।`, 'pm 27.15'); }
      if (['su', 'ma'].some(k => H(k) === 1 || sees(k, L))) A(0, 'লগ্নে রবি/মঙ্গলের যোগ-দৃষ্টি', [3, 7, 11, 9].includes(sg('su')) ? 'ব্যঞ্জনসহ উষ্ণ ভোজন।' : 'শুকনো ও উষ্ণ ভোজন।', 'pm 27.21', 'রবির রাশি জলীয় কি না দেখে');
      if (ben(LORD[L]) && inH(1).some(ben)) A(1, 'শুভগ্রহের লগ্নে শুভগ্রহ', 'সুমিষ্ট ভোজন।', 'pm 27.39');
      { const w = P7.filter(k => H(k) === 1 || sees(k, L)); if (w.length) A(0, `লগ্নে ${names(w)}-এর যোগ-দৃষ্টি`, w.map(k => M40[k]).join('; ') + ' ভোজন।', 'pm 27.40'); }
    }

    // ---- shared helpers for ch.17–19
    const odd = s => s % 2 === 0, nav = k => k === 'la' ? T.lagna.vargas[9] : g[k].vargas[9], weak = k => !c.strong(k);
    const kartari = (s, f) => { const a = P9.filter(k => sg(k) === (s + 11) % 12), b = P9.filter(k => sg(k) === (s + 1) % 12); return a.length && b.length && [...a, ...b].every(f); };
    const papaSee = k => P7.some(b => b !== k && mal(b) && yd(b, sg(k))), subhaSee = k => P7.some(b => b !== k && ben(b) && yd(b, sg(k)));
    const hSee = (h, f) => P7.filter(b => f(b) && yd(b, S(h)));
    const pt = lon => { const x = ((lon % 360) + 360) % 360; return { s: Math.floor(x / 30), d: x % 30, n: Math.floor((x % 30) / (10 / 3)) }; };
    let YK = null; try { const up = T._up || (root.Jaimini || require('./jaimini.js')).upagraha(T); if (up && up.yamaghantaka) YK = up.yamaghantaka; } catch (e) { YK = null; }

    if (type === 'marriage') {
      const L7 = lord(7), D = (pol, name, phala, src, why) => A(pol, name, phala, src, why, true);
      for (const [k, who] of [['su', 'পিতা'], ['mo', 'মাতা']]) { const d = c.dig(k); if ((d.nica || d.enemy) && !sees(k, L)) D(-1, `${GN[k]} ${d.nica ? 'নীচে' : 'শত্রুরাশিতে'}, লগ্ন দেখে না`, `কন্যার ${who} জীবিত নেই বা তাঁর সঙ্গে সম্পর্ক নেই।`, 'pm 17.10', 'আরূঢ়ের অংশ বাদ');
        if ((d.nica || d.enemy) && !sees(k, S(7))) D(-1, `${GN[k]} ${d.nica ? 'নীচে' : 'শত্রুরাশিতে'}, সপ্তম দেখে না`, `বরের ${who} জীবিত নেই।`, 'pm 17.11', 'আরূঢ়ের অংশ বাদ'); }
      if (c.kshina && !odd(sg('mo')) && (papaSee('mo') || H('mo') === 8)) A(-1, 'কৃষ্ণপক্ষের চন্দ্র সম রাশিতে পাপদৃষ্ট/অষ্টমে', 'সম্বন্ধ হয় না।', 'pm 17.15', 'প্রশ্নসংগ্রহের মত; "কৃষ্ণপক্ষ" = ক্ষীণ চন্দ্র ধরা');
      { const w8 = inH(8).filter(k => mal(k) && (P7.some(b => b !== k && mal(b) && sees(b, sg(k))) || (P7.includes(k) && (c.dig(k).nica || c.dig(k).enemy)))); if (w8.length) A(-1, `অষ্টমে পাপগ্রহ ${names(w8)} পাপদৃষ্ট/নীচ/শত্রুরাশিতে`, 'বিবাহের সময় কোনো কারণে বিঘ্ন।', 'pm 17.17');
        const w6 = inH(6).filter(k => mal(k) && P7.some(b => b !== k && mal(b) && sees(b, sg(k)))); if (w6.length) D(-1, `ষষ্ঠে পাপদৃষ্ট পাপগ্রহ ${names(w6)}`, 'বর, কনে বা আত্মীয়ের রোগ।', 'pm 17.17'); }
      if ([6, 8].includes(H('mo')) && P9.some(k => mal(k) && k !== 'mo' && sg(k) === sg('mo'))) { D(-1, `পাপযুক্ত চন্দ্র ${ORD[H('mo')]} ভাবে`, 'বিবাহের অষ্টম বছরে দম্পতির মৃত্যুযোগ।', 'pm 17.18');
        if ([2, 8].includes((sg('ma') - sg('mo') + 12) % 12 + 1)) D(-1, 'পাপযুক্ত চন্দ্র থেকে ২/৮-এ মঙ্গল', 'বিবাহের নয় বছরের মধ্যে নিঃসন্তান অবস্থায় পতির মৃত্যুযোগ।', 'pm 17.18'); }
      if ((H('mo') === 1 && H('ma') === 7) || (H('mo') === 7 && H('ma') === 1)) D(-1, 'চন্দ্র ও মঙ্গল লগ্ন-সপ্তমে', 'বিবাহের সপ্তম মাসে দম্পতির মৃত্যুযোগ।', 'pm 17.18');
      { const w = ['ve', L7].filter((k, i, a) => a.indexOf(k) === i && [3, 6, 10, 11].includes(H(k))); if (w.length) A(1, `${names(w)} উপচয়ে`, 'বৈবাহিক সুখ-সমৃদ্ধি বাড়ে; বিবাহের পর সন্তানও দেয়।', 'pm 17.27', 'প্রশ্নরত্নের মত'); }
      if (!odd(sg('ve')) && nav('mo') === 5 && c.strong('ve') && c.strong('mo') && sees('ve', L) && sees('mo', L)) A(1, 'শুক্র সম রাশিতে, চন্দ্র কন্যা নবাংশে, দুজনেই বলী ও লগ্নদ্রষ্টা', 'কুমারী কন্যা লাভ (বিবাহ হবে)।', 'pm 17.28');
      if (!odd(Math.floor(T.lagna.deg / 10) === 0 ? L : Math.floor(T.lagna.deg / 10) === 1 ? (L + 4) % 12 : (L + 8) % 12) && !odd(nav('la')) && sees('ve', L) && sees('mo', L)) A(1, 'লগ্নে স্ত্রীরাশির দ্রেষ্কাণ ও নবাংশ, শুক্র-চন্দ্রের দৃষ্টি', 'স্ত্রীলাভ।', 'pm 17.29', 'দ্রেষ্কাণের রাশি পরাশরী (১, ৫, ৯)');
      { const s7 = S(7), kb = P7.filter(k => ben(k) && [1, 4, 7, 10, 5, 9].includes(H(k)) && sees(k, s7)), kp = P7.filter(k => mal(k) && sees(k, s7));
        if (ben(LORD[s7]) && kb.length) A(1, `শুভরাশির সপ্তম, কেন্দ্র-ত্রিকোণের শুভগ্রহ (${names(kb)}) দেখে`, 'সুন্দরী, সুরূপা পত্নী।', 'pm 17.30');
        if (mal(LORD[s7]) && kp.length) A(-1, `পাপরাশির সপ্তমে পাপদৃষ্টি (${names(kp)})`, 'কুরূপা পত্নী।', 'pm 17.30'); }
      { const why = []; const hm = H('mo'); if ([7, 3, 6, 10, 11, 2].includes(hm) && subhaSee('mo')) why.push(`শুভদৃষ্ট চন্দ্র ${ORD[hm]} ভাবে`);
        if ([2, 10, 5, 6].includes(L) && ['ve', 'mo'].every(k => H(k) === 7 || nav(k) === S(7))) why.push('মিথুন/কুম্ভ/কন্যা/তুলা লগ্নে শুক্র-চন্দ্র সপ্তমে বা সপ্তমের নবাংশে');
        const kk = ['ju', 'mo', 'me', 've'].filter(k => [1, 4, 7, 10].includes(H(k))); if (kk.length === 4) why.push('বৃহস্পতি, চন্দ্র, বুধ, শুক্র কেন্দ্রে');
        if (why.length) A(1, why.join('; '), 'শীঘ্র বিবাহ।', 'pm 17.31', '৩১-এর শেষ যোগে চারটি গ্রহই কেন্দ্রে ধরা'); }
      { const ok = [1, 7, 8, 5, 9].every(h => { const k = lord(h); return (H(k) === h || sees(k, S(h))) && !P9.some(b => mal(b) && b !== k && (sg(b) === S(h) || sees(b, S(h)))); });
        if (ok) A(1, '১, ৭, ৮, ৫, ৯ — প্রতিটিতে নিজ পতির যোগ-দৃষ্টি, পাপের যোগ-দৃষ্টি নেই', 'বিবাহ দুজনের পক্ষেই মঙ্গলজনক।', 'pm 17.32');
        const bn = k => ben(LORD[k === 'la' ? T.lagna.vargas[9] : g[k].vargas[9]]); const bl = bn('la'), bm = bn('mo');
        if (bl && bm) A(1, 'লগ্ন ও চন্দ্র শুভগ্রহের নবাংশে', 'শুভ ফলদায়ক।', 'pm 17.32'); else if (!bl && !bm) D(-1, 'লগ্ন ও চন্দ্র পাপগ্রহের নবাংশে', 'মৃত্যুদায়ক — বিবাহ হিতকর নয়।', 'pm 17.32'); }
      { const l = inH(1).filter(k => mal(k) || (P7.includes(k) && (c.dig(k).nica || c.dig(k).enemy))), s78 = [7, 8].flatMap(inH).filter(k => mal(k) || (P7.includes(k) && c.dig(k).nica));
        if (l.length && s78.length) D(-1, `লগ্নে ${names(l)}, ৭/৮-এ ${names(s78)}`, 'দম্পতির মৃত্যুযোগ।', 'pm 17.33', 'বৃহস্পতির মত'); }
      { const m5 = inH(5).filter(mal); if (m5.length) { const bad = m5.filter(k => P7.includes(k) && (c.dig(k).nica || c.dig(k).enemy));
        D(-1, `পঞ্চমে পাপগ্রহ ${names(m5)}${bad.length ? ' (নীচ/শত্রুরাশিতে)' : ''}`, bad.length ? 'বধূ মৃতবৎসা বা গর্ভহানির যোগ।' : 'বধূ বন্ধ্যা বা মৃতপুত্রা হওয়ার যোগ।', bad.length ? ['pm 17.34', 'pm 17.35'] : 'pm 17.35'); } }
      { if (c.strong(L7)) A(1, `সপ্তমেশ ${GN[L7]} বলী`, 'জাঁকজমকপূর্ণ, ধনসমৃদ্ধ বিবাহ।', 'pm 17.36', 'প্রশ্নরত্নের মত'); else if (c.dig(L7).nica || c.dig(L7).enemy) A(-1, `সপ্তমেশ ${GN[L7]} ${c.dig(L7).nica ? 'নীচে' : 'শত্রুরাশিতে'}`, 'দরিদ্র ঘরে বিবাহ, ধনলাভ নেই।', 'pm 17.36');
        if (c.dig(L7).friend && odd(L) && (sees(L7, L) || sees(L7, sg(L1)))) A(1, `সপ্তমেশ মিত্ররাশি থেকে পুরুষরাশির লগ্ন দেখে`, 'পত্নীর স্নেহ ও হিত — পারস্পরিক প্রেম।', 'pm 17.36'); }
      A(0, `লগ্নরাশি ${RN[L]}`, `বর আসবে ${DIR4[L % 4]} দিক থেকে।`, 'pm 17.43', 'রাশির দিক: অগ্নি পূর্ব, পৃথ্বী দক্ষিণ, বায়ু পশ্চিম, জল উত্তর; কিছু পুঁথিতে শ্লোকটি নেই');
    }

    if (type === 'child') {
      const L5 = lord(5), L7 = lord(7), D = (pol, name, phala, src, why) => A(pol, name, phala, src, why, true);
      if (['ju', L1, L7, L5].every(weak)) D(-1, 'বৃহস্পতি, লগ্নেশ, সপ্তমেশ, পঞ্চমেশ — সবাই দুর্বল', 'দম্পতির অনপত্যতা।', 'pm 18.8');
      if (inH(5).some(mal) && (kartari(sg(L5), mal) || c.dig(L5).nica) && !subhaSee(L5)) D(-1, 'পঞ্চমে পাপ, পঞ্চমেশ পাপকর্তরী/নীচে, শুভদৃষ্টি নেই', 'সন্তান হবে না।', 'pm 18.8', 'শ্লোক ৯');
      { const fifth = s => (s + 4) % 12; if ([L, sg('mo'), sg('ju')].every(s => P9.some(k => mal(k) && sg(k) === fifth(s)) && !P7.some(b => ben(b) && sees(b, fifth(s))))) D(-1, 'লগ্ন, চন্দ্র, বৃহস্পতি — তিনের পঞ্চমেই পাপ, শুভদৃষ্টি নেই', 'সন্তান হয় না।', 'pm 18.8', 'শ্লোক ১০'); }
      if (H('ju') === 5 && [9, 11].includes(sg('ju'))) D(-1, 'বৃহস্পতি মকর/মীনে পঞ্চমে', 'পুত্রশোক।', 'pm 18.13'); if (H('ju') === 5 && sg('ju') === 3) A(0, 'বৃহস্পতি কর্কটে পঞ্চমে', 'বহু কন্যাসন্তান।', 'pm 18.13');
      if (H(lord(8)) === 5 && (H(L5) === 8 || c.dig(L5).nica) && !subhaSee(L5)) D(-1, 'অষ্টমেশ পঞ্চমে, পঞ্চমেশ অষ্টমে/নীচে, শুভদৃষ্টিহীন', 'সন্তাননাশ।', 'pm 18.14');
      if (kartari(sg('ju'), mal) && weak(L5) && !subhaSee(L5)) D(-1, 'বৃহস্পতি পাপকর্তরীতে, পঞ্চমেশ দুর্বল ও শুভযোগহীন', 'সন্তানহানি।', 'pm 18.14', 'শ্লোক ১৫');
      if (kartari(S(5), mal) && !hSee(5, ben).length && P9.some(k => mal(k) && k !== L5 && sg(k) === sg(L5))) D(-1, 'পঞ্চম পাপকর্তরীতে, শুভযোগ নেই, পঞ্চমেশ পাপযুক্ত', 'সন্তাননাশ।', 'pm 18.14', 'শ্লোক ১৬');
      if (c.strong(L5) && (sg(L5) === sg(L1) || sees(L1, sg(L5))) && !inH(5).some(mal)) A(1, 'বলী পঞ্চমেশ লগ্নেশের যোগ-দৃষ্টিতে, পঞ্চম পাপমুক্ত', 'সন্তানলাভ।', 'pm 18.18');
      if (H('ma') === 5 && [0, 4, 7, 11].includes(sg('ma')) && yd('ju', sg('ma'))) A(1, 'মঙ্গল মেষ/সিংহ/বৃশ্চিক/মীনে পঞ্চমে, বৃহস্পতির যোগ-দৃষ্টি', 'পুত্রলাভ।', 'pm 18.19');
      if (kartari(S(5), ben) || hSee(5, ben).length || yd(L5, S(5))) A(1, 'পঞ্চম শুভকর্তরীতে / শুভ বা পঞ্চমেশের যোগ-দৃষ্টিতে', 'পুত্রলাভ।', 'pm 18.20');
      if (![6, 8, 12].includes(H(L5)) && c.strong(L5) && subhaSee(L5)) A(1, 'বলী পঞ্চমেশ ৬/৮/১২-এর বাইরে, শুভদৃষ্ট', 'সন্তানলাভ।', 'pm 18.21');
      if ([5, 7, 1].includes(H(L5)) && c.strong(L5) && !papaSee(L5)) A(1, `বলী পঞ্চমেশ ${ORD[H(L5)]} ভাবে, পাপমুক্ত`, 'সন্তানলাভ।', ['pm 18.22', 'pm 18.32']);
      if ([5, 7, 1].includes(H('ju')) && c.strong('ju') && !P7.some(b => mal(b) && sees(b, sg('ju')))) A(1, `বলী বৃহস্পতি ${ORD[H('ju')]} ভাবে, পাপদৃষ্টি নেই`, 'সন্তানলাভ।', ['pm 18.23', 'pm 18.32']);
      if (c.strong(L5) && (kartari(sg(L5), ben) || subhaSee(L5))) A(1, 'বলী পঞ্চমেশ শুভকর্তরীতে/শুভযুক্ত', 'পুত্রলাভ।', 'pm 18.24');
      if (['ve', 'ju', 'me', L5].every(k => c.strong(k) && yd(k, S(5)))) A(1, 'শুক্র, বৃহস্পতি, বুধ, পঞ্চমেশ — সবাই বলী, পঞ্চমে/পঞ্চমদ্রষ্টা', 'বহু পুত্র।', 'pm 18.25');
      if (c.dig(L5).ucca && odd(nav(L5)) && subhaSee(L5) && !inH(5).some(mal) && !hSee(5, mal).length) A(1, 'পঞ্চমেশ উচ্চে, বিষম নবাংশে, শুভদৃষ্ট; পঞ্চম পাপমুক্ত', 'বহু পুত্র।', 'pm 18.26', '"পরমোচ্চ" = উচ্চরাশি ধরা');
      if ([L5, 'ju', 'ma', 'su'].every(k => ![6, 8, 12].includes(H(k)) && odd(sg(k)) && odd(nav(k)))) A(1, 'পঞ্চমেশ, বৃহস্পতি, মঙ্গল, রবি — ৬/৮/১২-এর বাইরে বিষম রাশি-নবাংশে', `বহু পুত্র; পঞ্চমেশ ${c.strong(L5) ? 'বলী — সুপুত্র' : 'দুর্বল — কুপুত্র'}।`, 'pm 18.27');
      if ([L5, 'mo', 've'].every(k => ![6, 8, 12].includes(H(k)) && !odd(sg(k)) && !odd(nav(k)))) A(0, 'পঞ্চমেশ, চন্দ্র, শুক্র — সম রাশি-নবাংশে', 'অনেক কন্যাসন্তান।', 'pm 18.28');
      if ([L1, L7].some(k => H(k) === 5)) A(1, `${H(L1) === 5 ? 'লগ্নেশ' : 'সপ্তমেশ'} পঞ্চমে`, 'পুত্রপ্রদ।', 'pm 18.32');
      if (L1 !== L5 && (sg(L1) === sg(L5) || sees(L1, sg(L5)) || sees(L5, sg(L1)) || (LORD[sg(L1)] === L5 && LORD[sg(L5)] === L1))) A(1, 'লগ্নেশ-পঞ্চমেশ একত্রে / পরস্পর দৃষ্ট / বিনিময়ে', 'পুত্রপ্রদ।', 'pm 18.33');
      if (YK) { const y = pt(T.lagna.lon + YK.lon), yb = P7.filter(b => ben(b) && (sg(b) === y.s || sees(b, y.s))), ym = P7.filter(b => (mal(b) || ['sa', 'me'].includes(b)) && (sg(b) === y.s || sees(b, y.s)));
        const up = [2, 4, 5, 6, 7, 10].includes(y.s), back = [0, 1, 3, 8, 9].includes(y.s), ys = { s: y.s, nav: Math.floor(y.d / (10 / 3)) };
        A(0, `যোগস্ফুট (লগ্ন + যমকণ্টক) ${RN[y.s]} ${Math.floor(y.d)}°`, (up || [2, 5, 6, 8, 10].includes(y.s) || odd(y.s)) && yb.length ? 'শুভযুক্ত/দৃষ্ট — নিশ্চিত শীঘ্র সন্তানলাভ।' : (back || !odd(y.s)) && ym.length && !yb.length ? 'নপুংসক/পাপের যোগ-দৃষ্টি — সন্তানলাভ হয় না।' : 'এই নিয়মে স্পষ্ট রায় নেই।', ['pm 18.37', 'pm 18.38', 'pm 18.39'], `যমকণ্টক বৃহৎপরাশর ৪ মতে (অ্যাপের উপগ্রহ); শুভ: ${names(yb) || '—'}; পাপ/নপুংসক: ${names(ym) || '—'}`);
        if (odd(y.s) && odd((y.s * 9 + Math.floor(y.d / (10 / 3))) % 12)) A(0, 'যোগস্ফুট পুরুষ রাশি ও পুরুষ নবাংশে', 'পুত্রসন্তানের পক্ষে যথেষ্ট।', 'pm 18.39'); }
      { const n = [L, sg('mo')].some(s => [5, 9, 7].includes((sg('ju') - s + 12) % 12 + 1) || [5, 9, 7].some(h => sees('ju', (s + h - 1) % 12)));
        if (n) A(1, 'বৃহস্পতি লগ্ন বা চন্দ্র থেকে ৫/৯/৭-এ, বা সেখানে দৃষ্টি', 'স্ত্রী গর্ভবতী।', 'pm 18.78'); }
      if (GU0()) { const gu = GU0(), y = [];
        if (gu.sign === sg('mo')) y.push('মান্দি-চন্দ্র যুতি'); if (H(L5) === 5) y.push('পঞ্চমেশ পঞ্চমে'); if (sees('ma', sg('mo')) || sg('ma') === sg('mo')) y.push('চন্দ্রে মঙ্গলের যোগ-দৃষ্টি');
        if (inH(9).some(ben)) y.push('নবমে শুভ'); if (gu.sign === sg(L5)) y.push('পঞ্চমেশ-গুলিক যুতি');
        const a = LORD[gu.nav], b = LORD[nav('mo')]; if (a === b || sg(a) === sg(b) || sees(a, sg(b)) || sees(b, sg(a))) y.push('মান্দি ও চন্দ্রের নবাংশপতির সম্বন্ধ');
        if (y.length) A(1, y.join('; '), 'গর্ভসঞ্চারের সূচক।', 'pm 18.83', 'মান্দি = গুলিক; গুলিকের দৃষ্টি গোনা হয়নি');
        if (odd(sg(L5)) && odd(nav(L5)) && [1, 4, 7, 10].includes((sg(L1) - gu.sign + 12) % 12 + 1)) A(1, 'পঞ্চমেশ বিষম রাশি-নবাংশে, লগ্নেশ গুলিক থেকে কেন্দ্রে', 'গর্ভসঞ্চার হয়েছে' + ([2, 4, 5, 6, 7, 10].includes(L) ? ' — শীর্ষোদয় লগ্ন, নিশ্চিত' : '') + '।', 'pm 18.81', 'মান্দি = গুলিক; শীর্ষোদয় = লগ্নরাশি ধরা');
        if (P9.filter(k => ['ra', 'me'].includes(k)).some(k => sg(k) === nav('mo') || sees(k, nav('mo')))) D(-1, 'চন্দ্রের নবাংশরাশি রাহু/বুধের যোগ-দৃষ্টিতে', 'গর্ভ হয় না' + (yd('ma', nav('mo')) ? '; মঙ্গলের যোগ-দৃষ্টিতে রক্তস্রাব' : '') + '।', 'pm 18.81');
        if ([5, 9].includes(H('sa')) && gu.sign === sg('sa') && !subhaSee('sa')) D(-1, 'ত্রিকোণে গুলিকযুক্ত শনি, শুভদৃষ্টি নেই', 'পিতৃশাপে সন্তানক্ষয় — শাস্ত্রের বিশ্বাস।', 'pm 18.58');
        if (inH(9).some(mal) && sg(L5) === sg('sa') && L5 !== 'sa' && [1, 5, 9].includes((gu.sign - L + 12) % 12 + 1)) D(-1, 'নবমে পাপ, পঞ্চমেশ শনিযুক্ত, গুলিক ত্রিকোণে', 'পিতৃদোষে সন্তানক্ষয় — শাস্ত্রের বিশ্বাস।', 'pm 18.63'); }
      if ((H('ra') === 5 || sg('ra') === sg(L5)) && !P7.some(b => ben(b) && sees(b, sg('ra')))) D(-1, 'রাহু পঞ্চমে বা পঞ্চমেশযুক্ত, শুভদৃষ্টি নেই', 'সর্পশাপে সন্তানক্ষয় — শাস্ত্রের বিশ্বাস।', ['pm 18.57', 'pm 18.69'], 'সন্তানদীপিকার মত');
      if (['ma', lord(6)].some(k => k !== L5 && sg(k) === sg(L5)) && !subhaSee(L5)) D(-1, 'পঞ্চমেশ মঙ্গল/ষষ্ঠেশ-যুক্ত, শুভদৃষ্টি নেই', 'শত্রুদোষে পুত্রনাশ — শাস্ত্রের বিশ্বাস।', 'pm 18.59');
      if (['ma', lord(6)].some(k => H(k) === 5) && !hSee(5, ben).length) D(-1, 'পঞ্চমে মঙ্গল/ষষ্ঠেশ, শুভদৃষ্টি নেই', 'শত্রুর অভিচারে সন্তানক্ষয় — শাস্ত্রের বিশ্বাস।', 'pm 18.60');
      if (H(L5) === 5 && !subhaSee(L5) && papaSee(L5)) D(-1, 'পঞ্চমেশ পঞ্চমে পাপদৃষ্ট, শুভদৃষ্টিহীন', 'দেবপ্রকোপে সন্তানক্ষয় — শাস্ত্রের বিশ্বাস।', 'pm 18.61');
      if (inH(4).some(mal) && sg(L5) === sg('sa') && L5 !== 'sa' && inH(12).some(mal)) D(-1, '৪-এ পাপ, পঞ্চমেশ শনিযুক্ত, ১২-এ পাপ', 'মাতৃদোষে সন্তানক্ষয় — শাস্ত্রের বিশ্বাস।', 'pm 18.62');
      if ([L1, L5, 'ju'].every(k => weak(k) && [6, 8, 12].includes(H(k))) && papaSee(lord(10))) D(-1, 'লগ্নেশ, পঞ্চমেশ, বৃহস্পতি দুর্বল ও ৬/৮/১২-এ; দশমেশ পাপযুক্ত/দৃষ্ট', 'নিজ দুষ্কর্মে সন্তানহানি — শাস্ত্রের বিশ্বাস।', 'pm 18.66');
      if ([L1, L5, 'ju'].every(k => c.strong(k)) && inH(4).some(mal) && [6, 8, 12].includes(H(lord(4)))) D(-1, 'তিন কারক বলী, কিন্তু ৪-এ পাপ ও চতুর্থেশ ৬/৮/১২-এ', 'স্থানদোষে (বাসগৃহ) সন্তানহানি — শাস্ত্রের বিশ্বাস।', 'pm 18.68');
      { const lw = [L, sg(L1), sg('mo')], weak3 = weak(L1) && !c.strong('mo') && P7.some(b => mal(b) && yd(b, L)) && papaSee('mo') && papaSee(L1);
        if (weak3) D(-1, 'লগ্ন, লগ্নেশ, চন্দ্র দুর্বল ও পাপাক্রান্ত', 'গর্ভিণীর প্রাণসংশয়।', 'pm 18.54'); if (weak('ju')) D(-1, 'বৃহস্পতি দুর্বল', 'জন্মের পর সন্তানের সংশয়।', 'pm 18.54'); }
      if (sg('su') === sg('ma')) D(-1, 'রবি-মঙ্গল যুতি', 'পিতার রোগ।', 'pm 18.55'); if (sg('mo') === sg('sa')) D(-1, 'চন্দ্র-শনি যুতি', 'মাতার রোগ।', 'pm 18.55');
      // 19.9–13: in praśna both seeds come from the one chart
      { const B = pt(g.su.lon + g.ve.lon + g.ju.lon), K = pt(g.mo.lon + g.ma.lon + g.ju.lon), ns = x => Math.floor(x.d / (10 / 3)), navS = x => (x.s * 9 + ns(x)) % 12;
        const touch = x => ({ b: P7.filter(k => ben(k) && (sg(k) === x.s || sees(k, x.s))), m: P7.filter(k => (mal(k) || ['sa', 'me'].includes(k)) && (sg(k) === x.s || sees(k, x.s))) });
        const tb = touch(B), tk = touch(K), bOk = odd(B.s) && odd(navS(B)), kOk = !odd(K.s) && !odd(navS(K));
        A(bOk ? 1 : -1, `বীজস্ফুট (রবি + শুক্র + বৃহস্পতি) ${RN[B.s]}, ${RN[navS(B)]} নবাংশ`, bOk ? 'বীজ বলবান।' : 'বীজ দুর্বল' + (tb.b.length ? ' — শুভদৃষ্টি আছে, চিকিৎসা-প্রায়শ্চিত্তে সন্তান (১৯.১৪)' : '') + '।', bOk ? ['pm 19.9', 'pm 19.11'] : ['pm 19.11', 'pm 19.14'], `শুভ যোগ-দৃষ্টি: ${names(tb.b) || '—'}; পাপ/নপুংসক: ${names(tb.m) || '—'}`);
        A(kOk ? 1 : -1, `ক্ষেত্রস্ফুট (চন্দ্র + মঙ্গল + বৃহস্পতি) ${RN[K.s]}, ${RN[navS(K)]} নবাংশ`, kOk ? 'ক্ষেত্র বলবান।' : 'ক্ষেত্র দুর্বল' + (tk.b.length ? ' — শুভদৃষ্টি আছে, চিকিৎসা-প্রায়শ্চিত্তে সন্তান (১৯.১৪)' : '') + '।', kOk ? ['pm 19.9', 'pm 19.11'] : ['pm 19.11', 'pm 19.14'], `শুভ যোগ-দৃষ্টি: ${names(tk.b) || '—'}; পাপ/নপুংসক: ${names(tk.m) || '—'}`);
        const F = pt(g.su.lon + g.ve.lon + g.mo.lon + g.ma.lon + g.ju.lon), hf = (F.s - L + 12) % 12 + 1;
        A(0, `পঞ্চগ্রহস্ফুট ${RN[F.s]} — লগ্ন থেকে ${ORD[hf]}`, [1, 4, 7, 10, 5, 9].includes(hf) ? 'বয়সের প্রথম ভাগে সন্তান।' : [2, 8, 11].includes(hf) ? 'মধ্যবয়সে সন্তান।' : [3, 6, 12].includes(hf) ? 'শেষ বয়সে সন্তান।' : 'এই ভাবের কথা শ্লোকে নেই।', 'pm 19.13', 'পণফর ২/৮/১১, আপোক্লিম ৩/৬/১২ — শ্লোক যেমন বলেছে'); }
    }

    if (type === 'rain') {
      const WS = [11, 3, 9, 10, 6, 7], wet = s => WS.includes(s);               // 25.77 (25.98 gives another list — noted on the page)
      const wetG = k => ['mo', 've'].includes(k) || (['ju', 'me'].includes(k) && wet(sg(k))), shukla = !c.kshina;
      if ((sg('mo') - sg('ve') + 12) % 12 === 6 || [5, 9, 7].includes((sg('mo') - sg('sa') + 12) % 12 + 1)) { if (subhaSee('mo')) A(1, 'চন্দ্র শুক্র থেকে ৭-এ বা শনি থেকে ৫/৯/৭-এ, শুভদৃষ্ট', 'বৃষ্টিপাত (বর্ষা ঋতুতে)।', 'pm 25.21'); }
      { const w = inH(1).filter(k => P7.includes(k)); for (const k of w) { const t = ['su', 'ma'].includes(k) ? [-1, 'অনাবৃষ্টি'] : ['ju', 'me'].includes(k) ? [0, 'অল্প বৃষ্টি'] : ['mo', 've'].includes(k) ? [1, 'অল্পক্ষণেই মহাবৃষ্টি'] : null; if (t) A(t[0], `লগ্নে ${GN[k]}`, t[1] + '।', 'pm 25.79', 'গ্রহের স্বভাব লগ্নস্থ গ্রহে প্রয়োগ'); } }
      { const w = inH(1).filter(k => P7.includes(k)); if (w.length) { const ls = wet(L), wg = w.filter(wetG), dg = w.filter(k => !wetG(k));
        A(ls && wg.length ? 1 : 0, `লগ্ন ${ls ? 'জল' : 'নির্জল'}রাশি, সেখানে ${wg.length ? 'জলগ্রহ ' + names(wg) : ''}${wg.length && dg.length ? '; ' : ''}${dg.length ? 'নির্জল গ্রহ ' + names(dg) : ''}`, ls && wg.length ? 'প্রচুর জল।' : ls ? 'জল আছে, তবে দেরিতে।' : wg.length ? 'শীঘ্র বৃষ্টি।' : 'জলের লক্ষণ নেই।', 'pm 25.81', '"নিচে" = দেরিতে, "ওপরে" = শীঘ্র (৮২)'); } }
      if (shukla && P7.filter(ben).some(k => wet(sg(k)) && [3, 2, 1, 4, 7, 10].includes(H(k))) && H('mo') === 1 && wet(L)) A(1, 'শুক্লপক্ষ, জলরাশিতে শুভগ্রহ ২/৩/কেন্দ্রে, জললগ্নে চন্দ্র', 'বৃষ্টি হবে।', 'pm 25.83');
      if (wet(S(2)) || wet(S(3))) A(1, `${wet(S(2)) ? 'দ্বিতীয়' : 'তৃতীয়'} ভাব জলরাশি`, 'কুড়ি দিনের মধ্যে নদী ভাসানো বৃষ্টি।', 'pm 25.84');
      { const w = [['ve', 'mo'], ['sa', 'mo'], ['sa', 'su']].filter(([k, r]) => (sg(k) - sg(r) + 12) % 12 === 6).map(([k, r]) => `${GN[k]} ${GN[r]} থেকে ৭-এ`), h = ['ve', 'sa'].filter(k => [4, 8, 2, 3].includes(H(k)));
        if (w.length || h.length) A(1, [...w, ...h.map(k => `${GN[k]} ${ORD[H(k)]} ভাবে`)].join('; '), 'প্রচুর বৃষ্টি (বর্ষাকালে)।', 'pm 25.85'); }
      for (const k of ['mo', 've']) if ((k === 've' || shukla) && wet(sg(k)) && [1, 4, 7, 10].includes(H(k))) { const b = subhaSee(k), m = papaSee(k); if (b || m) A(b && !m ? 1 : 0, `${k === 'mo' ? 'শুক্লপক্ষের চন্দ্র' : 'শুক্র'} জলরাশিতে ${ORD[H(k)]} ভাবে, ${b ? 'শুভদৃষ্ট' : ''}${b && m ? ' ও ' : ''}${m ? 'পাপদৃষ্ট' : ''}`, b && !m ? 'অচিরেই প্রচুর বৃষ্টি।' : 'অল্প জল।', 'pm 25.86'); }
      { const w = ['ju', 'me', 've', 'mo'].filter(k => [1, 4, 7, 10].includes(H(k))); if (wet(L) && w.length) { const b = w.filter(subhaSee), m = w.filter(papaSee); A(m.length ? 0 : b.length ? 1 : 0, `জললগ্ন, কেন্দ্রে ${names(w)}`, m.length ? 'পাপের যোগ-দৃষ্টি — স্বল্প বৃষ্টি।' : b.length ? 'শুভদৃষ্ট — প্রচুর বৃষ্টি।' : 'শুভ-পাপ কারও দৃষ্টি নেই।', m.length ? 'pm 25.88' : 'pm 25.87'); } }
      { const kk = ['ma', 'sa', 'ra', 'me'].filter(k => [1, 4, 7, 10].includes(H(k))), meL = LORD[nav('la')] === 'me' || LORD[[L, (L + 4) % 12, (L + 8) % 12][Math.floor(T.lagna.deg / 10)]] === 'me';
        if (kk.length || meL) A(-1, [kk.length ? `কেন্দ্রে ${names(kk)}` : '', meL ? 'লগ্নে বুধের দ্রেষ্কাণ/নবাংশ' : ''].filter(Boolean).join('; '), 'প্রবল বাতাসে মেঘ ছিন্নভিন্ন — বৃষ্টির ব্যাঘাত' + (kk.length && kk.some(k => subhaSee(k)) ? '; শুভযোগ থাকায় সামান্য বৃষ্টি (৯৫)' : '') + '।', ['pm 25.90', 'pm 25.95']); }
      { const w = ['sa', 'ra'].filter(k => wet(sg(k))); if (w.length) { const big = w.some(k => ['ve', 'mo'].some(b => sees(b, sg(k)) || sg(b) === sg(k))); A(1, `${names(w)} জলরাশিতে`, big ? 'শুক্র/চন্দ্রের দৃষ্টি — মহাবৃষ্টি।' : 'বৃষ্টিদায়ক (শুষ্ক গ্রহ বলে স্বল্প জল — ৯৮)।', ['pm 25.96', 'pm 25.98']); } }
    }

    if (type === 'dream') {
      if ((H('su') === 1 && sees('mo', sg('su'))) || S(7) === 4) A(0, H('su') === 1 ? 'লগ্নের রবিকে চন্দ্র দেখে' : 'সপ্তমে সিংহ', `প্রশ্নকর্তা স্বপ্ন দেখেছেন — রাতের প্রায় ${Math.round(T.lagna.deg / 30 * 30)} ঘটি পেরিয়ে।`, 'pm 31.1', 'আর্যাসপ্ততির মত; লগ্নের ভুক্ত অংশের অনুপাতে রাতের ৩০ ঘটি ধরা');
      const SEEN = { su: 'জ্বলন্ত আগুন, লাল বস্ত্র', mo: 'নারী, সাদা ফুল, সাদা বস্ত্র', ma: 'সোনা, প্রবাল, লাল বস্ত্র, কাঁচা মাংস', me: 'আকাশে উড়ে যাওয়া', ju: 'বন্ধু-বান্ধবের সঙ্গে মিলন', ve: 'জলে সাঁতার', sa: 'উঁচু গাছ বা পাহাড়ে ওঠা' };
      { const w = inH(1).filter(k => SEEN[k]); if (w.length) A(0, `লগ্নে ${names(w)}`, `স্বপ্নে: ${w.map(k => SEEN[k]).join('; ')}${w.length > 1 ? ' — মিশ্র স্বপ্ন' : ''}।`, 'pm 31.2');
        const bad = w.filter(k => c.dig(k).nica || c.dig(k).enemy), br = w.filter(k => c.asta(k)); if (bad.length) A(-1, `লগ্নে ${names(bad)} নীচ/শত্রুরাশিতে`, 'দুঃস্বপ্ন।', 'pm 31.5'); if (br.length) A(0, `লগ্নে অস্ত ${names(br)}`, 'স্বপ্ন মাঝপথে ভেঙে গেছে।', 'pm 31.5'); }
      const SR = ['দেবালয়', 'দেবদর্শন', 'ব্রাহ্মণ ও তপস্বী', 'নিজেকে চাষের কাজে', 'ক্ষেত থেকে ঘাস আনা, বনবাসী বা মহিষ', 'যুবতী নারীদের সঙ্গে মিলন', 'বণিক, রাজা বা সোনা', 'ভ্রমর বা বিষ দেওয়া', 'গাছের ছাল বা ঋতুর ফল', 'স্ত্রী-পুরুষ যুগল', 'দর্পণ', 'সমুদ্র বা সোনা'];
      A(0, `${RN[L]} লগ্ন`, `স্বপ্নে ${SR[L]} দেখা।`, 'pm 31.6', 'চতুর্থ ভাব থেকেও একইভাবে (শ্লোক ৯) — নিচে');
      A(0, `চতুর্থে ${RN[S(4)]}`, `স্বপ্নে ${SR[S(4)]} দেখা।`, 'pm 31.6', 'শ্লোক ৯: চতুর্থ ভাব থেকেও');
    }

    if (type === 'trade') {
      const L2 = lord(2), L11 = lord(11), L9 = lord(9);
      if (P7.filter(ben).every(k => [1, 4, 7, 10, 5, 9, 2, 11].includes(H(k)))) A(1, 'শুভগ্রহেরা কেন্দ্র/ত্রিকোণ/ধন/লাভে', 'অর্থলাভ।', 'pm 27.41', 'আরূঢ়ের দুই শর্ত বাদ');
      if (L2 !== L11 && (sg(L2) === sg(L11) || (LORD[sg(L2)] === L11 && LORD[sg(L11)] === L2) || (c.dig(L2).sva && c.dig(L11).sva))) A(1, `ধনেশ ${GN[L2]} ও লাভেশ ${GN[L11]} যুক্ত/স্বগৃহে/বিনিময়ে`, 'অর্থলাভ' + ([L2, L11].some(k => sg(L1) === sg(k) || sees(L1, sg(k))) ? '; লগ্নেশের যোগ-দৃষ্টিও আছে' : '') + '।', 'pm 27.41');
      if ([1, 4, 7, 10, 5, 9, 11].includes(H('ju')) && [1, 4, 7, 10, 5, 9, 11].includes(H(L9))) A(1, 'বৃহস্পতি ও নবমেশ শুভ ভাবে', 'অর্থলাভ।', 'pm 27.41', '"অভীষ্ট ভাব" = কেন্দ্র/ত্রিকোণ/লাভ ধরা');
    }

    if (type === 'travel') {
      const L10 = lord(10);
      if ([4, 8, 2, 3].some(h => inH(h).some(ben))) A(1, '২/৩ বা ৪/৮-এ শুভগ্রহ', 'প্রবাসী রওনা হয়ে পথে।', 'pm 27.42', 'আরূঢ় চর রাশির শর্ত বাদ');
      if (H(L10) === 9 && g[L10].speed < 0) A(1, 'দশমেশ বক্রী হয়ে নবমে', 'প্রবাসী ফিরে আসে।', 'pm 27.42');
      if (H(L1) === 6) A(0, 'লগ্নেশ ষষ্ঠে', 'প্রবাসী পথে আছে।', 'pm 27.42');
      if ([4, 5, 6, 7, 8, 9, 10].includes(H(L1))) A(-1, `লগ্নেশ ${ORD[H(L1)]} ভাবে (৪–১০)`, 'প্রবাসী ফেরে না।', 'pm 27.43');
      const kk = [1, 4, 7, 10].flatMap(inH);
      if (kk.some(mal) && H('mo') === 8) A(-1, 'কেন্দ্রে পাপ, চন্দ্র অষ্টমে', 'প্রবাসী ফেরে না।', 'pm 27.43');
      if (!kk.some(mal) && kk.some(ben)) A(1, 'কেন্দ্র পাপহীন, শুভযুক্ত', 'নিঃসন্দেহে সুখে ফিরে আসে।', 'pm 27.43');
      if ([11, 12, 1, 2, 3].includes(H(L10)) && [11, 12, 1, 2, 3].includes(H(L1))) A(1, 'দশমেশ ও লগ্নেশ ১১–৩ ভাবে', 'প্রবাসীর আগমন।', 'pm 27.43');
      { const why = []; if (c.dig(L1).mt) why.push('মূলত্রিকোণে'); if (c.dig(L1).ucca) why.push('উচ্চে'); if (H(L1) === 7) why.push('সপ্তমে'); if (P7.includes(L1) && g[L1].speed < 0) why.push('বক্রী');
        const ju = [1, 4, 7, 10].includes(H('ju')) && c.strong('ju');
        if (why.length || ju) A(1, [why.length ? `লগ্নেশ ${why.join(', ')}` : '', ju ? 'বলী বৃহস্পতি কেন্দ্রে' : ''].filter(Boolean).join('; '), 'প্রবাসীকে ঘরে ফিরিয়ে আনে।', 'pm 27.44'); }
      { const sp = Math.abs(g[L1].speed), avg = { su: 0.99, mo: 13.2, ma: 0.52, me: 1.38, ju: 0.083, ve: 1.2, sa: 0.034 }[L1];
        if (avg) A(0, `লগ্নেশ ${GN[L1]}-এর গতি ${sp > avg * 1.1 ? 'দ্রুত' : sp < avg * 0.9 ? 'মন্দ' : 'মধ্যম'}`, 'প্রবাসীর আসার গতিও তেমন।', 'pm 27.45', 'গড় দৈনিক গতির সঙ্গে তুলনা'); }
      { const s = sg(L1), hum = [2, 5, 6, 10].includes(s) || (s === 8 && g[L1].deg < 15), quad = [0, 1, 4].includes(s) || (s === 8 && g[L1].deg >= 15) || (s === 9 && g[L1].deg < 15), wat = [3, 11].includes(s) || (s === 9 && g[L1].deg >= 15) || s === 7;
        A(0, `লগ্নেশ ${RN[s]} রাশিতে`, hum ? 'পায়ে হেঁটে বা মানুষের বাহনে, অনেকের সঙ্গে ফেরে।' : quad ? 'চতুষ্পদ বাহনে (আজ — মোটরগাড়ি)।' : wat ? 'নৌকা বা জলযানে (বা বিমানে)।' : 'স্থলপথে ফেরে।', 'pm 27.46'); }
      if (!c.strong(L1)) A(-1, `লগ্নেশ ${GN[L1]} দুর্বল`, 'শুধু খবর আসে, প্রবাসী নিজে আসে না।', 'pm 27.47');
      { const b = inH(9).filter(ben), m = inH(9).filter(mal); if (b.length || m.length) A(b.length && !m.length ? 1 : m.length && !b.length ? -1 : 0, `নবমে ${names([...b, ...m])}`, 'প্রবাসকাল ' + (b.length && !m.length ? 'শুভ' : m.length && !b.length ? 'অশুভ' : 'মিশ্র') + '।', 'pm 27.48');
        const b2 = [7, 8].flatMap(inH).filter(ben), m2 = [7, 8].flatMap(inH).filter(mal); if (b2.length || m2.length) A(b2.length && !m2.length ? 1 : m2.length && !b2.length ? -1 : 0, `৭/৮-এ ${names([...b2, ...m2])}`, 'ঘরে ফেরা ' + (b2.length && !m2.length ? 'শুভ' : m2.length && !b2.length ? 'অশুভ' : 'মিশ্র') + '।', 'pm 27.48'); }
    }

    if (type === 'thought') {
      if (['ju', 'mo'].some(k => H(k) === 1)) A(0, 'লগ্নে বৃহস্পতি বা চন্দ্র', 'মনে আয়ু-সংক্রান্ত প্রশ্ন।', 'pm 29.2', '', true);
      if ([8, 12, 7].includes(H('sa'))) A(0, `শনি ${ORD[H('sa')]} ভাবে`, 'মনে চুরি-সংক্রান্ত প্রশ্ন।', 'pm 29.2');
      if (H('ju') === 2 || [1, 11].includes(H('ve')) || H('me') === 10) A(0, 'বৃহস্পতি ২-এ, শুক্র ১/১১-এ বা বুধ ১০-এ', 'মনে কার্যসিদ্ধির প্রশ্ন।', 'pm 29.2');
      thief();
    }

    if (type === 'lost') {
      thief(); otherSchool();
      { const w = P7.filter(k => sees(k, L) || H(k) === 1).filter(k => { const d = c.dig(k); return d.sva || d.enemy || d.friend || d.ucca || d.nica; });
        for (const k of w) { const d = c.dig(k); A(d.sva ? 1 : 0, `${GN[k]} ${d.sva ? 'স্বগৃহে' : d.ucca ? 'উচ্চে' : d.nica ? 'নীচে' : d.enemy ? 'শত্রুগৃহে' : 'মিত্রগৃহে'} থেকে লগ্ন দেখে`, d.sva ? 'ধন চুরি হয়নি — যথাস্থানেই আছে।' : `ধন ${d.ucca ? 'সম্ভ্রান্ত লোকের' : d.nica ? 'নীচ লোকের' : d.enemy ? 'শত্রুর' : 'মিত্র বা আত্মীয়ের'} ঘরে।`, 'pm 29.9'); } }
      { const strongL = c.strong(L1), sv = P7.filter(k => sees(k, L)).sort((a, b) => c.strength(b) - c.strength(a))[0];
        A(0, `লগ্ন ${['চর', 'স্থির', 'দ্বিস্বভাব'][mov(L)]}${strongL ? ', বলী' : ', দুর্বল'}`, `দিক: ${strongL || !sv ? DIR4[L % 4] : DIR8[sv]}; জিনিস ${['স্থানান্তরিত হচ্ছে', 'এক জায়গায় স্থির', 'ঘরের বাইরে চত্বরে বা গ্রামের মধ্যে'][mov(L)]}।`, 'pm 29.11', `লগ্নের বল = লগ্নেশের বল ধরা${!strongL && sv ? `; লগ্নদ্রষ্টা ${GN[sv]}` : ''}`); }
      A(0, `লগ্ন ${['চর', 'স্থির', 'দ্বিস্বভাব'][mov(L)]}${fx(T.lagna.vargas[9]) ? ', স্থির নবাংশ' : ''}${c.vargottama('la') ? ', বর্গোত্তম' : ''}`, fx(L) || fx(T.lagna.vargas[9]) || c.vargottama('la') ? 'নিজের লোকেরা নিয়েছে।' : mov(L) === 0 ? 'বাইরের অচেনা লোক নিয়েছে।' : 'কাছের প্রতিবেশী নিয়েছে।', 'pm 29.12');
      if (L <= 6) A(0, `${RN[L]} লগ্ন`, `জিনিস ${LOC14[L]}।`, 'pm 29.14');
      { const w = P7.filter(k => H(k) === 1 || sees(k, L)); for (const k of w) A(0, `লগ্নে ${GN[k]}-এর যোগ-দৃষ্টি`, `জিনিস ${LOC16[k]}।`, 'pm 29.16'); }
      A(0, `সংখ্যা — ${RN[L]} লগ্ন`, `অপহৃত বস্তুর সংখ্যা ${CNT18[L]} (গত রাশির সংখ্যা যোগ করে)।`, 'pm 29.18');
      { const w = P9.filter(k => (H(k) === 1 || sees(k, L)) && (k === 'ra' || k === 'ke' || c.strong(k))); if (w.length) A(0, `লগ্নে বা লগ্নদ্রষ্টা বলী গ্রহ: ${names(w)}`, `বস্তু ও চোরের সংখ্যা কিরণে: ${w.map(k => `${GN[k]} ${RAYS[k]}`).join(', ')}।`, 'pm 29.20', w.some(k => k === 'ra' || k === 'ke') ? 'রাহু-কেতুর বল মাপা হয় না — লগ্নে থাকলেই ধরা' : ''); }
      { const w = P7.filter(k => k !== 'mo' && sees(k, sg('mo'))), t = [];
        if (['me', 'ma', 'su'].some(k => w.includes(k))) t.push('মাটির নিচে পোঁতা'); if (w.includes('ju')) t.push('ওপরে ঝোলানো বা ওপরতলায়'); if (w.includes('ve')) t.push('জলে বা জলের কাছে'); if (w.includes('sa')) t.push('খোলা হাওয়ার জায়গায়');
        A(0, w.length ? `চন্দ্রকে দেখে ${names(w)}` : 'চন্দ্র কারও দৃষ্ট নয়', w.length ? `জিনিস ${t.join(' / ')}।` : 'জিনিস কোনো পাত্রের ভেতরে (আরূঢ় রাশির ধাতুতে তৈরি)।', 'pm 29.21'); }
      { const a = mov(L), ni = Math.floor(T.lagna.deg / (10 / 3)), b = L % 2 === 0 ? ni % 3 : [2, 1, 0][ni % 3];
        A(0, `লগ্ন ${DMJ[a]}রাশি, নবাংশ ${DMJ[b]}`, `বস্তু: ${NINE['' + a + b]}।`, ['pm 29.23', 'pm 29.25', 'pm 29.26'], 'নবাংশের ক্রম ২৯.২৫: বিষম রাশিতে ধাতু-মূল-জীব, সমে জীব-মূল-ধাতু, তিনটি করে ঘুরে'); }
      { const w = [1, 4, 7, 10].flatMap(inH).filter(k => P7.includes(k) && c.strong(k)); if (w.length > 1) A(0, `কেন্দ্রে একাধিক বলী গ্রহ (${names(w)})`, 'চোর একাধিক।', 'pm 29.38'); }
      A(0, `লগ্ন ${['প্রথম', 'দ্বিতীয়', 'তৃতীয়'][drek(T.lagna.deg)]} দ্রেষ্কাণে`, `চোর ${['দাঁড়িয়ে', 'বসে', 'শুয়ে'][drek(T.lagna.deg)]} ছিল।`, 'pm 29.43', 'দ্রেষ্কাণের আকৃতির অংশ (বৃহজ্জাতক ২৭) এখানে বাদ');
      { const lm = P9.filter(k => H(k) === 1 && mal(k)), sm = P7.filter(k => sees(k, L)); if (lm.length) { const pa = sm.filter(k => mal(k) && !lm.includes(k)), ba = sm.filter(ben);
        A(pa.length && !ba.length ? -1 : 0, `লগ্নে পাপগ্রহ ${names(lm)}${pa.length ? `, পাপদৃষ্ট (${names(pa)})` : ''}${ba.length ? `, শুভদৃষ্ট (${names(ba)})` : ''}`, pa.length && !ba.length ? 'নষ্ট দ্রব্য ফেরে না।' : ba.length ? 'অর্ধেক বা দেরিতে ফেরে, বা বদলে অন্য কিছু।' : 'বিচার মিশ্র।', 'pm 29.52'); }
        else if (inH(1).some(ben) && ben(LORD[L])) A(sm.some(mal) ? 0 : 1, 'শুভরাশির লগ্নে শুভগ্রহ', sm.some(mal) ? 'জিনিস দেখা যায়, হাতে আসে না (পাপদৃষ্টি)।' : 'নষ্ট বস্তু ফেরে।', 'pm 29.52'); }
    }

    // 29.50–51 (another school): Gulika and the Moon at the moment taken as ārūḍha; thief = lord of the 3rd (inside the house) or 6th (outside)
    function otherSchool() {
      if (!GU) return;
      for (const [nm, s] of [['গুলিক', GU.sign], ['চন্দ্র', sg('mo')]]) A(0, `${nm} ${RN[s]} রাশিতে (আরূঢ় ধরে)`, `বস্তু ${DMJ[mov(s)]}বর্গের; ${['দূরে গেছে', 'নিজের ঘরেই আছে', 'ঘরের কাছে আছে'][mov(s)]}।`, ['pm 29.50', 'pm 29.51'], 'অন্য সম্প্রদায়ের মত; দূর-কাছ ২৯.১০-এর নিয়মে; বৃহজ্জাতকের "মৎস্যৌ ঘটী" অনুযায়ী জায়গার অংশ বাদ');
      const L2 = lord(2), tie = (a, b) => a === b || sg(a) === sg(b) || sees(a, sg(b)) || sees(b, sg(a));
      const t = [[lord(3), 'তৃতীয়েশ (ঘরের ভেতরের চোর)'], [lord(6), 'ষষ্ঠেশ (বাইরের চোর)']].filter(([k]) => tie(k, L2));
      A(t.length ? 1 : -1, t.length ? `${t.map(([k, w]) => `${w} ${GN[k]}`).join('; ')} — ধনেশ ${GN[L2]}-এর সঙ্গে যোগ-দৃষ্টি` : `তৃতীয়েশ/ষষ্ঠেশের সঙ্গে ধনেশ ${GN[L2]}-এর যোগ-দৃষ্টি নেই`, t.length ? 'অপহৃত ধন ফেরে।' : 'ধন চিরতরে হারায়।', 'pm 29.51', 'অন্য সম্প্রদায়ের মত; চোর = তৃতীয়েশ বা ষষ্ঠেশ (একই শ্লোকে)');
    }
    function thief() {   // 29.3, 29.39–41: the thief-graha from the lagna and the Moon (ārūḍha left out)
      const pos = k => [L, sg('mo')].some(s => (sg(k) - s + 12) % 12 === 5) || [11, 7, 3].includes(sg(k)) || [11, 7, 3].includes(g[k].vargas[9]);
      const tenth = k => mal(k) && [L, sg('mo')].some(s => (sg(k) - s + 12) % 12 === 9);
      const w = P7.filter(k => pos(k) || tenth(k)); if (!w.length) return;
      const k = w.slice().sort((a, b) => c.strength(b) - c.strength(a))[0], h = H(k), d = c.dig(k);
      A(0, `চোরগ্রহ ${GN[k]} (${ORD[h]} ভাবে)`, `চুরি বা নষ্টধনের প্রশ্ন। চোর: ${[6, 8].includes(h) ? 'শত্রু' : HOUSE39[h] + (d.sva ? ' — নিজেই' : ' — তার আত্মীয় বা ভৃত্য')}; জন্মস্থান ${LIVE_G[k]}${LIVE_R(sg(k), g[k].deg) ? `, এখন থাকে ${LIVE_R(sg(k), g[k].deg)}ে` : ''}${LIVE_R(sg(k), g[k].deg) === LIVE_G[k] ? ' — নিজের জন্মস্থানেই' : ''}।`, ['pm 29.3', 'pm 29.39', 'pm 29.40', 'pm 29.41'], w.length > 1 ? `যোগ্য: ${names(w)} — বলীতম` : '');
    }
    const bd = t => String(t).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]);
    for (const x of out) { x.name = bd(x.name); x.phala = bd(x.phala); x.why = bd(x.why); }
    return out;
  }
  const api = { evaluate, TYPES };
  root.PrashnaMarga = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
