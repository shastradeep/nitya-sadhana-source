// Praśnabhūṣaṇa (Jīvanātha Jhā) as taught in the Rāṣṭriya Saṃskṛta Saṃsthāna course (khaṇḍa 3, lessons 9–12; book prefix pbh):
//   marriage (pbh 1.x), pregnancy and child (2.x), the sick (3.x), lost things (4.x). A second opinion beside the other praśna books.
// "dṛṣṭa" = Parāśarī full aspect (7th; Mars 4/8, Jupiter 5/9, Saturn 3/10) as on the rest of the praśna page; "yuta" = same sign.
// Where a verse names "the malefics" in a set of four or more houses, at least two are required; for a single house, one.
(function (root) {
  const RL = () => root.Rules || require('./rules.js');
  const TJ = () => root.Tajika || require('./tajika.js');
  const LORD = ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'];
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], P9 = [...P7, 'ra', 'ke'];
  const GN = { su: 'রবি', mo: 'চন্দ্র', ma: 'মঙ্গল', me: 'বুধ', ju: 'বৃহস্পতি', ve: 'শুক্র', sa: 'শনি', ra: 'রাহু', ke: 'কেতু' };
  const ORD = ['', '১ম', '২য়', '৩য়', '৪র্থ', '৫ম', '৬ষ্ঠ', '৭ম', '৮ম', '৯ম', '১০ম', '১১শ', '১২শ'];
  const DIR8 = { su: 'পূর্ব', ve: 'অগ্নিকোণ (দক্ষিণ-পূর্ব)', ma: 'দক্ষিণ', ra: 'নৈর্ঋত (দক্ষিণ-পশ্চিম)', sa: 'পশ্চিম', mo: 'বায়ুকোণ (উত্তর-পশ্চিম)', me: 'উত্তর', ju: 'ঈশান (উত্তর-পূর্ব)' };
  const DIR4 = ['পূর্ব', 'দক্ষিণ', 'পশ্চিম', 'উত্তর'];                      // fire, earth, air, water signs
  const GMASA = ['ve', 'ma', 'ju', 'su', 'mo', 'sa', 'me', null, 'mo', 'su'];  // 2.3 (Sārāvalī): lords of the ten months
  const TYPES = ['marriage', 'child', 'disease', 'lost'];

  function evaluate(T, type) {
    if (!TYPES.includes(type)) return [];
    const c = RL().context(T), g = Object.fromEntries(T.grahas.map(x => [x.key, x])), L = T.lagna.rashi;
    const sg = k => g[k].rashi, H = k => c.H(k), S = n => (L + n - 1) % 12, lord = n => c.lordOf(n);
    const mal = k => c.malefic(k) || k === 'ra' || k === 'ke', ben = k => P7.includes(k) && c.benefic(k);
    const sees = (k, s) => P7.includes(k) && c.aspS(k, s), yd = (k, s) => sg(k) === s || sees(k, s);
    const inH = n => P9.filter(k => H(k) === n), names = a => a.map(k => GN[k]).join(', ');
    const own = k => c.dig(k).sva, ucca = k => c.dig(k).ucca, nica = k => c.dig(k).nica, odd = s => s % 2 === 0;
    const drek = k => Math.floor((k === 'la' ? T.lagna.deg : g[k].deg) / 10);
    const L1 = lord(1), out = [];
    const A = (pol, name, phala, src, why, sens) => out.push({ pol, name, phala, src: [].concat(src), why: why || '', sensitive: !!sens });

    if (type === 'marriage') {
      { const h = H('mo'), w = ['su', 'me', 'ju'].filter(k => sees(k, sg('mo'))); if ([3, 5, 6, 7, 11].includes(h) && w.length) A(1, `চন্দ্র ${ORD[h]} ভাবে, ${names(w)}-এর দৃষ্টি`, 'বিবাহ হবে।', ['pbh 1.2', 'pbh 1.3']); }
      { const w = ['ju', 'me', 've', 'mo'].filter(k => ben(k) && [1, 4, 7, 10, 5, 9].includes(H(k))); if (w.length) A(1, `শুভগ্রহ ${names(w)} কেন্দ্র/ত্রিকোণে`, 'বিবাহের সূচক।', ['pbh 1.2', 'pbh 1.3']); }
      if ([1, 7, 10, 11].includes(H('ve')) && P7.some(k => ben(k) && k !== 've' && sees(k, sg('ve')))) A(1, `শুক্র ${ORD[H('ve')]} ভাবে শুভদৃষ্ট`, 'সুন্দরী, সুলক্ষণা স্ত্রী লাভ।', 'pbh 1.4', 'প্রশ্নবৈষ্ণবের মত');
      if ([7, 3, 11, 10, 5].includes(H('mo')) && P7.some(k => ben(k) && k !== 'mo' && yd(k, sg('mo')))) A(1, `চন্দ্র ${ORD[H('mo')]} ভাবে শুভযুক্ত/দৃষ্ট`, 'স্ত্রীপ্রদ — বিবাহকারক।', 'pbh 1.4', 'প্রশ্নবৈষ্ণবের মত');
      { const L7 = lord(7), sv = k => own(k) || ucca(k);
        if (L1 !== L7 && sv(L1) && sv(L7) && sees(L1, sg(L7)) && sees(L7, sg(L1))) A(1, 'লগ্নেশ ও সপ্তমেশ স্বগৃহ/উচ্চে, পরস্পর দৃষ্ট', 'শীঘ্র বিবাহ।', 'pbh 1.5');
        if (L1 !== L7 && H(L1) === 7 && H(L7) === 1) A(1, 'লগ্নেশ সপ্তমে, সপ্তমেশ লগ্নে', 'শীঘ্র বিবাহ; দম্পতির প্রীতি দিন দিন বাড়ে; প্রেমবিবাহের যোগও (১.৬)।', ['pbh 1.5', 'pbh 1.14', 'pbh 1.6']);
        if (H(L1) === 1 && H(L7) === 7) A(1, 'লগ্নেশ লগ্নে, সপ্তমেশ সপ্তমে', 'দম্পতির পারস্পরিক প্রীতি দিন দিন বাড়ে।', 'pbh 1.14');
        if ([L, S(7)].some(s => yd(L1, s)) && [L, S(7)].some(s => yd(L7, s)) && L1 !== L7) A(1, 'লগ্নেশ ও সপ্তমেশ দুজনেরই দৃষ্টি লগ্ন বা সপ্তমে', 'অমৃততুল্য দাম্পত্য প্রীতি।', 'pbh 1.15', 'নিজ ভাবে থাকাকেও ধরা');
        if (H(L1) === 7) A(0, 'লগ্নেশ সপ্তমে', 'পতি পত্নীর আজ্ঞাপালক।', 'pbh 1.16'); if (H(L7) === 1) A(0, 'সপ্তমেশ লগ্নে', 'পত্নী পতির অনুগতা।', 'pbh 1.16');
        if (ucca(L1)) A(0, `লগ্নেশ ${GN[L1]} উচ্চে`, 'পতি অধিক গুণবান।', 'pbh 1.17'); if (ucca(L7)) A(0, `সপ্তমেশ ${GN[L7]} উচ্চে`, 'পত্নী অধিক গুণবতী।', 'pbh 1.17');
        // 1.6 (Saṅketanidhi, quoted by the course from the Bhuvanadīpaka bhāṣya)
        const SB = [1, 2, 3, 5, 6, 8, 11];
        if ([3, 6, 7, 10, 11].includes(H('mo')) && SB.includes(sg('mo')) && ['me', 'ju', 'su'].every(k => sees(k, sg('mo')))) A(0, 'চন্দ্র ৩/৬/৭/১০/১১-এ শুভরাশিতে, বুধ-বৃহস্পতি-রবির দৃষ্টি', 'প্রেমবিবাহ।', 'pbh 1.6', 'সংকেতনিধির মত (পাঠ্যপুস্তকে উদ্ধৃত)');
        const L12 = lord(12); if (L1 !== L12 && ((H(L1) === 12 && H(L12) === 1) || (LORD[sg(L1)] === L12 && LORD[sg(L12)] === L1))) A(0, 'লগ্নেশ-ব্যয়েশ স্থান বিনিময়', 'প্রেমবিবাহ।', 'pbh 1.6', 'সংকেতনিধির মত');
        if ((own('mo') || ucca('mo')) && (own('ve') || ucca('ve'))) A(0, 'চন্দ্র ও শুক্র স্বগৃহ/উচ্চে', 'প্রেমবিবাহ।', 'pbh 1.6', 'সংকেতনিধির মত'); }
      { const Tj = TJ(), h = H('mo'), it = ['su', 'ma', 'sa'].filter(k => { const x = Tj.itthasala(T, 'mo', k); return x && x.kind; });
        if ([1, 4, 7, 10, 8, 11, 5].includes(h) && it.length) A(-1, `চন্দ্র ${ORD[h]} ভাবে, পাপগ্রহ ${names(it)}-এর সঙ্গে ইত্থশাল`, 'বিবাহ বা কন্যালাভ হবে না।', 'pbh 1.7', 'প্রশ্নবৈষ্ণবের মত; ইত্থশাল তাজিক নিয়মে (১.৮)');
        const m = P9.filter(k => mal(k) && [1, 4, 7, 10, 8].includes(H(k))); if (m.length >= 2) A(-1, `পাপগ্রহ ${names(m)} কেন্দ্র/অষ্টমে`, 'বিবাহ বা স্ত্রীলাভ হয় না।', 'pbh 1.7', 'অন্তত দুটি পাপগ্রহ ধরা'); }
      { const m47 = P9.filter(k => mal(k) && [4, 7].includes(H(k))); if (m47.length && !c.strong('ve')) A(-1, `৪/৭-এ পাপগ্রহ (${names(m47)}), শুক্র দুর্বল`, 'স্ত্রীসুখ হয় না — স্ত্রীর মৃত্যুর যোগ।', 'pbh 1.9', '', true);
        if (H('ra') === 7) A(-1, 'রাহু সপ্তমে', 'স্ত্রীর মৃত্যুর যোগ।', 'pbh 1.9', '', true);
        const m7 = inH(7).filter(mal), b4 = inH(4).filter(ben), b7 = inH(7).filter(ben), m4 = inH(4).filter(mal);
        if (m7.length && b4.length) A(-1, 'সপ্তমে পাপ, চতুর্থে শুভ', 'প্রথমা স্ত্রী মারা যায়, ধৃতা ভার্যা থাকে।', 'pbh 1.10', '', true);
        if ([4, 7, 5].every(h => P7.some(k => ben(k) && sees(k, S(h))))) A(0, '৪, ৭, ৫ — তিন ভাবই শুভদৃষ্ট', 'দুই ভার্যা — বিবাহিতা ও ধৃতা।', 'pbh 1.11');
        if (b4.length && b7.length) A(0, 'চতুর্থ ও সপ্তম দুই-ই শুভযুক্ত', 'ধৃতা ও বিবাহিতা — দুই ভার্যা।', ['pbh 1.12', 'pbh 1.13'], 'ভুবনদীপকের মত');
        else { if (b4.length) A(0, 'চতুর্থ শুভযুক্ত', 'ধৃতা ভার্যা লাভ।', 'pbh 1.12', 'ভুবনদীপকের মত'); if (b7.length) A(1, 'সপ্তম শুভযুক্ত', 'বিবাহিতা ভার্যা লাভ।', 'pbh 1.12', 'ভুবনদীপকের মত'); }
        if (m4.length && m7.length) A(-1, 'চতুর্থ ও সপ্তম দুই-ই পাপযুক্ত', 'ধৃতা বা বিবাহিতা কোনো ভার্যাই নয় — স্ত্রীসুখ হয় না।', 'pbh 1.13', 'ভুবনদীপকের মত'); }
    }

    if (type === 'child') {
      const L5 = lord(5), b5 = inH(5).filter(ben), m5 = inH(5).filter(mal), l5on5 = yd(L5, S(5));
      // 2.7–2.9: months gone = navāṃśas of the lagna lord gone in its sign; days from the arc-minutes left over
      { const d = g[L1].deg, nm = Math.floor(d / (10 / 3)), rest = (d - nm * 10 / 3) * 60, dd = Math.floor(rest * 3 / 20), left = 9 - nm - dd / 30;
        A(0, `গর্ভের গত কাল: ${nm} মাস ${dd} দিন`, left > 0 ? `প্রসব প্রায় ${Math.floor(left)} মাস ${Math.round((left % 1) * 30)} দিন পরে।` : 'নয় মাস পূর্ণ — প্রসব আসন্ন।', ['pbh 2.7', 'pbh 2.8'], `লগ্নেশ ${GN[L1]} রাশির ${d.toFixed(2)}° — প্রতি ৩°২০′ নবাংশে এক মাস, বাকি কলা × ৩ ÷ ২০ দিন`);
        A(0, `মতান্তরে গত মাস: ${H('ve')}`, `শুক্র লগ্ন থেকে ${ORD[H('ve')]} ভাবে — তত মাস গত।`, 'pbh 2.10', H('ve') > 9 ? 'নয়ের বেশি — পাঠ্যপুস্তকও এই অসংগতি দেখিয়েছে' : '');
        const mi = Math.min(nm, 9), ml = GMASA[mi];
        if (ml) { const st = c.strong(ml); if ((b5.length || l5on5) && st) A(1, `পঞ্চমে শুভ বা পঞ্চমেশের যোগ-দৃষ্টি; চলতি ${mi + 1}ম মাসের অধিপতি ${GN[ml]} বলী`, 'গর্ভ কুশলে থাকবে।', ['pbh 2.4', 'pbh 2.3']);
          else if (!st) A(-1, `চলতি ${mi + 1}ম মাসের অধিপতি ${GN[ml]} নির্বল`, 'এ মাসে গর্ভের কুশলে সংশয়।', ['pbh 2.3', 'pbh 2.4'], 'মাস ২.৭-এর গণনা থেকে', true); }
        else A(0, 'চলতি অষ্টম মাসের অধিপতি আধানলগ্নেশ', 'আধানলগ্ন জানা নেই — বিচার হয়নি।', 'pbh 2.3'); }
      if (m5.length && !sees(L5, S(5)) && H(L5) !== 5) A(-1, `পঞ্চমে পাপগ্রহ ${names(m5)}, পঞ্চমেশের দৃষ্টি নেই`, 'গর্ভস্রাবের আশঙ্কা।', 'pbh 2.5', '', true);
      if ((m5.length || P7.some(k => mal(k) && sees(k, S(5)))) && !yd('ju', S(5))) A(-1, 'পঞ্চমে পাপযোগ/দৃষ্টি, বৃহস্পতির দৃষ্টি নেই', 'গর্ভের উৎপাত।', 'pbh 2.6', '', true);
      // son or daughter
      { const sS = odd(sg('sa')), sN = odd(g.sa.vargas[9]); A(0, `শনি ${sS ? 'বিষম' : 'সম'} রাশিতে, ${sN ? 'বিষম' : 'সম'} নবাংশে`, sS === sN ? (sS ? 'পুত্র।' : 'কন্যা।') : 'রাশি ও নবাংশ বিপরীত — এই নিয়মে মিশ্র।', 'pbh 2.11'); }
      if (['su', 'mo', 'ju'].every(k => odd(sg(k)))) A(0, 'রবি, চন্দ্র, বৃহস্পতি তিনটিই বিষম রাশিতে', 'পুত্র।', 'pbh 2.13');
      if (['ve', 'ma', 'mo'].every(k => sees(k, S(5)))) A(0, 'শুক্র, মঙ্গল, চন্দ্র — তিনেরই পঞ্চমে দৃষ্টি', 'পুত্র।', 'pbh 2.13');
      if (H('ve') === 5 && H('mo') === 5) A(0, 'শুক্র ও চন্দ্র পঞ্চমে', 'কন্যা।', 'pbh 2.14');
      if (['ve', 'mo'].every(k => H(k) !== 5 && sees(k, S(5)) && c.strong(k))) A(0, 'বলী শুক্র ও চন্দ্র পঞ্চম দেখে', 'পুত্র।', 'pbh 2.14');
      { const w = ['mo', 've'].filter(k => nica(k) || c.asta(k) || c.dig(k).enemy); if (w.length === 2) A(-1, 'চন্দ্র ও শুক্র নীচ/অস্ত/শত্রুরাশিতে', 'সন্তানাভাব বা গর্ভহানি।', 'pbh 2.15', '', true);
        if (['mo', 've'].every(k => H(k) === 11 && c.strong(k))) A(1, 'বলী চন্দ্র ও শুক্র একাদশে', 'পুত্রদায়ক।', 'pbh 2.15'); }
      if (odd(sg(L1)) && odd(sg(L5))) A(0, 'লগ্নেশ ও পঞ্চমেশ পুরুষরাশিতে', 'পুত্র।', 'pbh 2.16'); else if (!odd(sg(L1)) && !odd(sg(L5))) A(0, 'লগ্নেশ ও পঞ্চমেশ স্ত্রীরাশিতে', 'কন্যা।', 'pbh 2.16');
      if (L1 !== L5 && ucca(L1) && ucca(L5) && sees(L1, sg(L5)) && sees(L5, sg(L1))) A(1, 'লগ্নেশ ও পঞ্চমেশ উচ্চে, পরস্পর দৃষ্ট', 'পুত্র।', 'pbh 2.17');
      if (c.asta(L5) || nica(L5) || P9.some(k => mal(k) && k !== L5 && sg(k) === sg(L5))) A(-1, `পঞ্চমেশ ${GN[L5]} ${c.asta(L5) ? 'অস্ত' : nica(L5) ? 'নীচে' : 'পাপযুক্ত'}`, 'পুত্র হয় না, হলেও শীঘ্র মারা যায়।', 'pbh 2.19', '', true);
      if (['ra', 'ma'].some(k => k !== L5 && sg(k) === sg(L5))) A(-1, `পঞ্চমেশ ${GN[L5]} রাহু বা মঙ্গল-যুক্ত`, 'সন্তানহানি।', 'pbh 2.20', '', true);
      if (L1 !== L5 && H(L1) === 5 && H(L5) === 5 && drek(L1) === drek(L5)) A(1, 'লগ্নেশ ও পঞ্চমেশ পঞ্চমে একই দ্রেষ্কাণে', 'অনায়াসে পুত্রলাভ।', 'pbh 2.21');
    }

    if (type === 'disease') {
      const L8 = lord(8), L10 = lord(10), L11 = lord(11), m = h => inH(h).filter(mal), b = h => inH(h).filter(ben), D = (pol, name, phala, src, why) => A(pol, name, phala, src, why, true);
      if (c.strong(L1) && c.strong(L10)) D(1, `বৈদ্য (লগ্নেশ ${GN[L1]}) ও ঔষধ (দশমেশ ${GN[L10]}) বলী`, 'আরোগ্য।', 'pbh 3.2'); else if (!c.strong(L1) && !c.strong(L10)) D(-1, 'লগ্নেশ ও দশমেশ নির্বল', 'অকুশল।', 'pbh 3.2');
      if ([0, 7, 9, 10].includes(L) && P7.some(k => mal(k) && yd(k, S(8))) && H('mo') === 8 && P9.some(k => mal(k) && sg(k) === sg('mo'))) D(-1, 'লগ্নে পাপরাশি, অষ্টম পাপযুক্ত/দৃষ্ট, অষ্টমে পাপযুক্ত চন্দ্র', 'শীঘ্র মৃত্যুর যোগ।', 'pbh 3.3', 'শ্লোকের তিন শর্ত একসঙ্গে');
      if (m(12).length && H('mo') === 8) D(-1, 'পাপ দ্বাদশে, চন্দ্র অষ্টমে', 'শীঘ্র মৃত্যুর যোগ।', 'pbh 3.4');
      if (m(7).length && H('mo') === 1) D(-1, 'পাপ সপ্তমে, চন্দ্র লগ্নে', 'শীঘ্র মৃত্যুর যোগ।', 'pbh 3.4');
      if (m(8).length && H('mo') === 6) D(-1, 'পাপ অষ্টমে, চন্দ্র ষষ্ঠে', 'শীঘ্র মৃত্যুর যোগ।', 'pbh 3.4');
      if (H('mo') === 1 && H('su') === 7) D(-1, 'চন্দ্র লগ্নে, রবি সপ্তমে', 'শীঘ্র মৃত্যুর যোগ।', 'pbh 3.5');
      if (sg('ma') === 0 && sg('mo') === 0 && g.ma.vargas[9] === 7) D(-1, 'চন্দ্রযুক্ত মঙ্গল মেষে, বৃশ্চিক নবাংশে', 'শীঘ্র মৃত্যুর যোগ।', 'pbh 3.5');
      if (H(L1) === 8 && drek(L1) === 0) D(-1, `লগ্নেশ ${GN[L1]} ২২তম দ্রেষ্কাণে`, 'নিশ্চিত মৃত্যুর যোগ।', 'pbh 3.6', 'অষ্টম রাশির প্রথম দ্রেষ্কাণ');
      { const bb = b(7), mm = m(7); if (bb.length && !mm.length) D(1, 'সপ্তমে শুভগ্রহ', 'স্বাস্থ্যলাভ ও কল্যাণ।', 'pbh 3.7'); else if (mm.length && !bb.length) D(-1, 'সপ্তমে পাপগ্রহ', 'কল্যাণ হয় না — রোগ দীর্ঘ চলে।', 'pbh 3.7'); else if (mm.length) D(-1, 'সপ্তমে শুভ-পাপ মিশ্র', 'মৃত্যুতুল্য কষ্ট।', 'pbh 3.7'); }
      if (P9.some(k => mal(k) && k !== L1 && sg(k) === sg(L1))) D(-1, `লগ্নেশ ${GN[L1]} পাপযুক্ত`, 'মৃত্যু বা মৃত্যুতুল্য কষ্ট।', 'pbh 3.7');
      if (!c.strong(L1) && c.strong(L8) && [6, 8].includes(H('mo'))) D(-1, 'লগ্নেশ নির্বল, অষ্টমেশ বলী, চন্দ্র ৬/৮-এ', 'মৃত্যুর যোগ।', 'pbh 3.8');
      if (c.strong(L1) && !c.asta(L1) && !c.strong(L8) && c.strong(L11)) D(1, 'লগ্নেশ উদিত ও বলী, অষ্টমেশ দুর্বল, লাভেশ বলী', 'রোগী দীর্ঘায়ু।', 'pbh 3.8');
      if (L1 !== L8 && sg(L1) === sg(L8) && drek(L1) === drek(L8)) { if (H(L1) === 1) D(1, 'লগ্নেশ ও অষ্টমেশ লগ্নে একই দ্রেষ্কাণে', 'মৃত্যু হয় না।', 'pbh 3.9'); if (H(L1) === 8) D(-1, 'লগ্নেশ ও অষ্টমেশ অষ্টমে একই দ্রেষ্কাণে', 'মৃত্যুর যোগ।', 'pbh 3.9'); }
      // the illness (3.10–11)
      const in8 = k => H(k) === 8, w = (a, b2) => sg(a) === sg(b2);
      if (in8('su') || in8('ma')) D(0, `${in8('su') ? 'রবি' : 'মঙ্গল'} অষ্টমে`, 'রক্তপিত্ত রোগ।', 'pbh 3.10');
      if (in8('me')) D(0, 'বুধ অষ্টমে', 'সন্নিপাত।', 'pbh 3.10');
      if (w('su', 'ra') && [8, 6].includes(H('su'))) D(0, `রাহুযুক্ত রবি ${ORD[H('su')]} ভাবে`, H('su') === 8 ? 'কুষ্ঠ।' : 'মহাকুষ্ঠ।', 'pbh 3.10');
      if (in8('sa') && w('sa', 'ra')) D(0, 'রাহুযুক্ত শনি অষ্টমে', 'বাতরোগে হাত-পা কাঁপা।', 'pbh 3.11');
      if (in8('ve') && w('ve', 'mo')) D(0, 'চন্দ্রযুক্ত শুক্র অষ্টমে', 'সন্নিপাত।', 'pbh 3.11');
      if (in8('ve') && !c.strong('ve') && P9.some(k => mal(k) && w(k, 've'))) D(-1, 'দুর্বল, পাপযুক্ত শুক্র অষ্টমে', 'অসাধ্য রোগ।', 'pbh 3.11');
      if ([1, 8].includes(H('ra'))) D(-1, `রাহু ${ORD[H('ra')]} ভাবে`, 'কৃত্যা (অভিচার) জনিত কষ্ট — গ্রন্থের বিশ্বাস।', 'pbh 3.12');
      if ([1, 8].includes(H('ke')) && w('ke', 'sa')) D(-1, 'শনিযুক্ত কেতু লগ্ন/অষ্টমে', 'ভূত-প্রেতজনিত কষ্ট — গ্রন্থের বিশ্বাস।', 'pbh 3.12');
    }

    if (type === 'lost') {
      { const fx = s => s % 3 === 1, why = [];
        if (fx(L)) why.push('স্থির লগ্ন'); if (fx(T.lagna.vargas[9])) why.push('স্থির নবাংশ'); if (c.vargottama('la')) why.push('বর্গোত্তম লগ্ন');
        if (why.length) A(0, why.join(', '), 'নিজের লোক বা কাছের কেউ নিয়েছে; জিনিস সেখানেই সুরক্ষিত।', 'pbh 4.2'); }
      const fullMo = !c.kshina && c.strong('mo');
      if (H('mo') === 1 && fullMo && P7.some(k => ben(k) && k !== 'mo' && yd(k, sg('mo')))) A(1, 'পূর্ণ চন্দ্র লগ্নে, শুভযুক্ত/দৃষ্ট', 'নষ্টদ্রব্য অবশ্যই ফেরে।', 'pbh 4.4');
      if ([2, 4, 5, 6, 7, 10, 11].includes(L)) A(1, 'শীর্ষোদয় লগ্ন', 'নষ্টধন ফেরে।', 'pbh 4.4', L === 11 ? 'মীন উভয়োদয় — পাঠ্যপুস্তক বন্ধনীতে ধরেছে' : '');
      { const w = inH(11).filter(ben); if (w.length) A(1, `একাদশে শুভগ্রহ ${names(w)}`, 'নষ্টদ্রব্য ফেরে' + (w.some(k => ['me', 'ju', 've'].includes(k) && c.strong(k)) ? ' — বলী বুধ/বৃহস্পতি/শুক্র, তাই শীঘ্র (৪.৫)' : '') + '।', w.some(k => ['me', 'ju', 've'].includes(k) && c.strong(k)) ? ['pbh 4.4', 'pbh 4.5'] : 'pbh 4.4'); }
      if (H('mo') === 1 && fullMo && ['ju', 've'].some(k => sees(k, sg('mo')))) A(1, 'পূর্ণ চন্দ্র লগ্নে, বৃহস্পতি/শুক্রের দৃষ্টি', 'অতি শীঘ্র ফেরে।', 'pbh 4.5');
      A(0, `লগ্ন ${['প্রথম', 'দ্বিতীয়', 'তৃতীয়'][drek('la')]} দ্রেষ্কাণে`, ['দরজার কাছে।', 'ঘরের মাঝখানে।', 'ঘরের শেষ ভাগে (পিছনে বা কোণে)।'][drek('la')], 'pbh 4.6');
      { const kk = P9.filter(k => [1, 4, 7, 10].includes(H(k)) && DIR8[k]), best = kk.filter(k => k !== 'ra').sort((a, b) => c.strength(b) - c.strength(a))[0] || kk[0];
        const nav = Math.floor(T.lagna.deg / (10 / 3)) + 1;
        A(0, best ? `কেন্দ্রে সবচেয়ে বলী ${GN[best]}` : 'কেন্দ্রে গ্রহ নেই — লগ্নরাশি ধরে', `দিক: ${best ? DIR8[best] : DIR4[L % 4]}; দূরত্ব প্রায় ${nav} যোজন (লগ্নের চলতি নবাংশ-সংখ্যা; ভগ্নাংশে ক্রোশ ইত্যাদি)।`, 'pbh 4.8', best && kk.length > 1 ? `কেন্দ্রে: ${names(kk)}` : ''); }
    }
    const bd = t => String(t).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]);
    for (const x of out) { x.name = bd(x.name); x.phala = bd(x.phala); x.why = bd(x.why); }
    return out;
  }
  const api = { evaluate, TYPES, GMASA };
  root.PrashnaBhushana = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
