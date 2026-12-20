// Avasthā of the grahas — Bṛhatparāśara 25.
//   jāgrat-svapna-suṣupti 25.3–5 · dīpta etc. (nine) 25.6–17 · bāla etc. 25.18–19 · pravāsa etc. (twelve) 25.20–23
//   lajjita etc. (six) 25.24–42 · śayana etc. (twelve) 25.43–159, rules on bhāvas 25.160–168
(function (root) {
  const R = root.Rules || (typeof require !== 'undefined' && require('./rules.js'));
  const V = root.Vichara || (typeof require !== 'undefined' && require('./vichara.js'));
  const BL = root.Bala || (typeof require !== 'undefined' && require('./bala.js'));
  const D = root.Drishti || (typeof require !== 'undefined' && require('./drishti.js'));
  const { LORD, NAT } = V;
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], P9 = [...P7, 'ra', 'ke'];
  const bn = x => String(x).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const ORDN = ['', 'লগ্নে', 'দ্বিতীয়ে', 'তৃতীয়ে', 'চতুর্থে', 'পঞ্চমে', 'ষষ্ঠে', 'সপ্তমে', 'অষ্টমে', 'নবমে', 'দশমে', 'একাদশে', 'দ্বাদশে'];
  const v25 = n => `bphs.25.${String(n).padStart(2, '0')}`;

  const JAG = ['জাগ্রত', 'স্বপ্ন', 'সুষুপ্তি'], JAGP = ['কার্যসাধক — পূর্ণ ফল', 'মধ্যম ফল', 'নিষ্ফল'];
  const BALA = ['বাল', 'কুমার', 'যুবা', 'বৃদ্ধ', 'মৃত'], BALAP = ['সামান্য ফল', 'অর্ধ ফল', 'সম্পূর্ণ ফল', 'মন্দ ফল', 'ফলনাশ'];
  const PRAV = ['প্রবাস', 'নষ্ট', 'মৃত', 'জয়', 'হাস্য', 'রতি', 'মুদা', 'সুপ্ত', 'ভুক্ত', 'জ্বর', 'কম্প', 'সুস্থিত'];
  const PRAVP = ['জন্মকালে প্রবাস', 'ধননাশ', null, 'জয়', 'নারীসঙ্গে বিলাস', 'রতি ও ক্রীড়া-সুখ', 'ক্রীড়া, সুখ', 'নিদ্রা, কলহ, দেহপীড়া', null, null, null, null];
  const SAY = ['শয়ন', 'উপবেশন', 'নেত্রপাণি', 'প্রকাশন', 'গমন', 'আগমন', 'সভা', 'আগম', 'ভোজন', 'নৃত্যলিপ্সা', 'কৌতুক', 'নিদ্রা'];
  // first verse of each graha's twelve śayanādi results; Mercury has eleven (25.93 covers gamana and āgamana)
  const SAY_V = { su: 53, mo: 65, ma: 77, me: 89, ju: 100, ve: 112, sa: 124, ra: 136, ke: 148 };
  const sayVerse = (k, i) => k === 'me' ? 89 + (i <= 4 ? i : i - 1) : SAY_V[k] + i;
  const PNUM = { su: 1, mo: 2, ma: 3, me: 4, ju: 5, ve: 6, sa: 7, ra: 8, ke: 9 };
  const DIPTA_V = { দীপ্ত: 9, স্বস্থ: 10, মুদিত: 11, শান্ত: 12, দীন: 13, অতিদুঃখিত: 14, বিকল: 15, খল: 16, ক্রোধী: 17 };
  const DIPTA_P = { দীপ্ত: 'রাজত্ব, উৎসাহ, শৌর্য, ধন, বাহন, স্ত্রী-পুত্র, রাজসম্মান, বিদ্যা', স্বস্থ: 'সুস্থতা, রাজা থেকে ধনসুখ, বিদ্যা, যশ, ভূমি, পুত্র, ধর্ম',
    মুদিত: 'বস্ত্র, গন্ধ, তীর্থ, ধৈর্য, ধর্মশ্রবণ, যান ও অলংকার', শান্ত: 'সুখ, ধর্ম, ভূমি, পুত্র, স্ত্রী, যান, বিদ্যা, ধন ও সম্মান',
    দীন: 'স্থানচ্যুতি, আত্মীয়বিরোধ, হীনবৃত্তি, রোগ', অতিদুঃখিত: 'নানা দুঃখ, বিদেশবাস, আত্মীয়হীনতা, চোর-আগুন-রাজভয়',
    বিকল: 'বিকলতা, মনোবিকার, প্রিয়জনের বিপদ, চোরভয়', খল: 'কলহ, বিচ্ছেদ, ধন-ভূমিনাশ, স্বজনের নিন্দা', ক্রোধী: 'নানা বিপদ, বিদ্যা-ধন-পরিবারের হানি, চোখের রোগ' };
  const LAJ = { লজ্জিত: [25, 39, 'ঈশ্বরে অরুচি, বুদ্ধিভ্রংশ, সন্তানের রোগ, বৃথা যাত্রা, কলহপ্রবণতা'], গর্বিত: [26, 37, 'নতুন গৃহ-উদ্যানের সুখ, রাজত্ব, কলানৈপুণ্য, ধনলাভ, ব্যবসাবৃদ্ধি'],
    ক্ষুধিত: [27, 41, 'শোক-মোহের তাপ, পরিজনের কষ্ট, কৃশতা, শত্রুকলহ, ধনবাধা, বুদ্ধিরোধ'], তৃষিত: [28, 42, 'রোগবিকার, দুষ্ট কাজের দায়, নিন্দায় ধনহানি, মানহানি'],
    মুদিত: [29, 38, 'বিশাল গৃহ, বস্ত্র-অলংকার-ভূমির সুখ, আত্মীয়-আনন্দ, শত্রুনাশ, বুদ্ধি-বিদ্যার বিকাশ'], ক্ষোভিত: [30, 40, 'দারিদ্র্য, কুবুদ্ধি, কষ্ট, ধনক্ষয়, পায়ের পীড়া, রাজকোপ'] };
  const JALA = [3, 7, 11];   // jala-tattva signs: Karkaṭa, Vṛścika, Mīna

  function evaluate(ch, c) {
    c = c || R.context(ch);
    const g = Object.fromEntries(ch.grahas.map(x => [x.key, x]));
    const sign = c.sign, H = c.H;
    const sol = BL.solar(ch);
    const ghati = Math.floor((ch.jd - sol.lastRise) * 60);                  // yāta-daṇḍa: ghaṭīs elapsed since sunrise
    const janmaNak = g.mo.nak + 1, lagnaN = ch.lagna.rashi + 1;
    const nat = (a, b) => NAT[a] && NAT[a][b];
    const enemyOf = (k, x) => P7.includes(k) && P7.includes(x) && nat(k, x) === 'E';
    const friendOf = (k, x) => P7.includes(k) && P7.includes(x) && nat(k, x) === 'F';
    const asp = (a, b) => P7.includes(a) && c.asp(a, b);
    const mal = k => c.malefic(k);
    const list = [];

    for (const k of P9) {
      const x = g[k], s = x.rashi, d = x.lon % 30, odd = s % 2 === 0, node = k === 'ra' || k === 'ke';
      const with_ = P9.filter(y => y !== k && sign(y) === s);
      // 25.3–5
      const t3 = Math.min(2, Math.floor(d / 10)), jag = odd ? t3 : 2 - t3;
      // 25.18–19
      const t5 = Math.min(4, Math.floor(d / 6)), bala = odd ? t5 : 4 - t5;
      // 25.20–21: ((elapsed nakṣatras × 60 + elapsed ghaṭī) × 4) / 45, remainder by 12 — 2½° steps from 0° Meṣa
      const pv = Math.floor(x.lon * 0.4), pr = pv % 12, prav = pr === 0 ? 11 : pr - 1;
      // 25.6–8 (all that apply)
      const dig = node ? null : c.dig(k), dip = [];
      if (dig) {
        if (dig.ucca) dip.push('দীপ্ত');
        if (dig.sva || dig.mt) dip.push('স্বস্থ');
        if (dig.friend) dip.push('মুদিত');
        if (dig.neutral) dip.push('শান্ত');
        if (dig.nica) dip.push('দীন');
        if (dig.enemy && !dig.nica) dip.push('অতিদুঃখিত');
      }
      if (with_.some(y => y !== 'su' && mal(y)) ) dip.push('বিকল');
      if (['su', 'ma', 'sa'].includes(LORD[s]) && LORD[s] !== k) dip.push('খল');
      if (k !== 'su' && sign('su') === s) dip.push('ক্রোধী');
      // 25.24–30 (all that apply)
      const laj = [];
      if (H(k) === 5 && with_.some(y => ['ra', 'ke', 'su', 'sa', 'ma'].includes(y))) laj.push('লজ্জিত');
      if (dig && (dig.ucca || dig.mt)) laj.push('গর্বিত');
      const enemyAsp = P7.some(y => y !== k && enemyOf(k, y) && asp(y, k));
      if ((dig && dig.enemy) || with_.some(y => enemyOf(k, y)) || enemyAsp || with_.includes('sa')) laj.push('ক্ষুধিত');
      if (JALA.includes(s) && enemyAsp && !P7.some(y => y !== k && c.benefic(y) && asp(y, k))) laj.push('তৃষিত');
      if ((dig && dig.friend) || with_.some(y => friendOf(k, y)) || P7.some(y => y !== k && friendOf(k, y) && asp(y, k)) || with_.includes('ju')) laj.push('মুদিত');
      if (k !== 'su' && with_.includes('su') && (P7.some(y => y !== k && mal(y) && asp(y, k)) || enemyAsp)) laj.push('ক্ষোভিত');
      // 25.45–46: (nakṣatra no. × graha no. × navāṃśa no.) + janma-nakṣatra + ghaṭī + lagna, remainder by 12
      const navN = Math.floor(d / (30 / 9)) + 1;
      const sv = ((x.nak + 1) * PNUM[k] * navN + janmaNak + ghati + lagnaN) % 12, say = sv === 0 ? 11 : sv - 1;
      list.push({ k, house: H(k), jag, bala, prav, dip, laj, say, navN });
    }

    // ---- items ----
    const GN = R.GN, items = [];
    for (const a of list) {
      const G = GN[a.k], ii = [];
      ii.push({ name: `জাগ্রদাদি: ${JAG[a.jag]}`, phala: JAGP[a.jag] + '।', why: 'রাশির ১০° করে তিন ভাগ — বিষম রাশিতে ক্রমে, সমে উল্টো', src: ['bphs 25.3-5'] });
      const bl = { name: `বালাদি: ${BALA[a.bala]}`, phala: BALAP[a.bala] + '।', why: 'রাশির ৬° করে পাঁচ ভাগ — বিষমে ক্রমে, সমে উল্টো', src: ['bphs 25.18-19'] };
      if (a.bala === 4) bl.ayuText = 'শ্লোকের শব্দ "মরণং মৃতাখ্যম্" — মৃত অবস্থায় মরণ (টীকাকারেরা সাধারণত ফলনাশ অর্থে নেন)।';
      ii.push(bl);
      if (a.dip.length) ii.push({ name: `দীপ্তাদি: ${a.dip.join(', ')}`, phala: 'এই গ্রহের দশায় — ' + a.dip.map(n => `${n}: ${DIPTA_P[n]}`).join('; ') + '।' + (a.dip.length > 1 ? ' একাধিক অবস্থা মিললে ফল মিশ্র; বলাবল দেখে।' : ''),
        src: ['bphs 25.6-8', ...a.dip.map(n => `bphs 25.${DIPTA_V[n]}`)], note: a.dip.includes('ক্রোধী') ? '"অর্কসংযুক্ত" — সূর্যের সঙ্গে এক রাশিতে ধরা হয়েছে।' : '' });
      if (a.laj.length) {
        const sens = (a.house === 5 && a.laj.includes('লজ্জিত')) || (a.house === 7 && a.laj.some(n => n === 'ক্ষোভিত' || n === 'তৃষিত'));
        const bh = [];
        if (a.laj.some(n => n === 'ক্ষুধিত' || n === 'ক্ষোভিত')) bh.push(`${ORDN[a.house]} ক্ষুধিত/ক্ষোভিত গ্রহ — এই ভাবের বিষয়ে দুঃখ (২৫.৩১)`);
        if (a.house === 10 && a.laj.some(n => ['লজ্জিত', 'তৃষিত', 'ক্ষুধিত', 'ক্ষোভিত'].includes(n))) bh.push('দশমে — কর্মে দুঃখ (২৫.৩৪)');
        ii.push({ name: `লজ্জিতাদি: ${a.laj.join(', ')}`, phala: a.laj.map(n => `${n}: ${LAJ[n][2]}`).join('; ') + '।' + (bh.length ? ' ' + bh.join('; ') + '।' : ''),
          src: [...a.laj.map(n => `bphs 25.${LAJ[n][0]}`), ...a.laj.map(n => `bphs 25.${LAJ[n][1]}`), 'bphs 25.31-33', ...(a.house === 10 && bh.length ? ['bphs 25.34'] : [])],
          note: 'মিশ্র অবস্থায় মিশ্র ফল; গ্রহ বলহীন হলে হানি, বলী হলে মহাফল (২৫.৩৩)।' + (a.laj.includes('তৃষিত') ? ' জলরাশি = কর্কট, বৃশ্চিক, মীন ধরা।' : '') });
        if (sens) ii.push({ name: 'লজ্জিতাদি — পঞ্চম/সপ্তম ভাবের বিশেষ ফল', phala: a.house === 5 ? 'পঞ্চমে লজ্জিত গ্রহ — সন্তান-প্রসঙ্গে কষ্টের যোগ।' : 'সপ্তমে ক্ষোভিত/তৃষিত গ্রহ — স্ত্রী-প্রসঙ্গে অরিষ্ট-যোগ।',
          src: [a.house === 5 ? 'bphs 25.35' : 'bphs 25.36'], sensitive: true });
      }
      ii.push({ name: `প্রবাসাদি: ${PRAV[a.prav]}`, phala: a.prav === 2 ? 'মৃত অবস্থা।' : PRAVP[a.prav] ? PRAVP[a.prav] + '।' : 'ভুক্ত, জ্বর, কম্প, সুস্থিত — এই চারটির জন্য শ্লোকে ক্রমে তিনটি ফল: ভয়, তাপনাশ, সুখ; কোন অবস্থার কোন ফল, অন্বয় স্পষ্ট নয় — শ্লোক দেখুন।', show: PRAVP[a.prav] || a.prav === 2 ? null : [v25(23)], ayuText: a.prav === 2 ? 'শ্লোকে: মৃত অবস্থায় মৃত্যুভয়।' : '',
        why: 'গত নক্ষত্র × ৬০ + ভুক্ত ঘটি, × ৪ ÷ ৪৫, বারো দিয়ে ভাগশেষ — অর্থাৎ রাশির ২½° করে বারো ভাগ', src: ['bphs 25.20-23'] });
      const sayV = sayVerse(a.k, a.say), sens8 = [];
      ii.push({ name: `শয়নাদি: ${SAY[a.say]}`, phala: `${G} ${SAY[a.say]} অবস্থায় — ফল শ্লোকে (নিচে)।`, why: `নক্ষত্র ${bn(g[a.k].nak + 1)} × গ্রহাঙ্ক ${bn(PNUM[a.k])} × নবাংশ ${bn(a.navN)} + জন্মনক্ষত্র ${bn(janmaNak)} + ঘটি ${bn(ghati)} + লগ্ন ${bn(lagnaN)}, বারো দিয়ে ভাগশেষ`,
        src: ['bphs 25.45-46'], show: [v25(sayV)], note: 'দৃষ্টি-চেষ্টা-বিচেষ্টা উপভেদ (২৫.৪৭–৫১) নামের আদ্যক্ষর লাগে বলে গণনা হয়নি। "নবাংশ" = রাশির মধ্যে নবাংশের ক্রমিক সংখ্যা (১–৯) ধরা।', noteSrc: ['bphs 25.47-51'] });
      items.push({ k: a.k, items: ii });
    }
    // bhāva rules of the śayanādi (25.160–167)
    const bh = [];
    for (const a of list) {
      const benef = c.benefic(a.k), s = SAY[a.say];
      if (benef && a.say === 0) bh.push({ name: `${ORDN[a.house]} শুভগ্রহ ${GN[a.k]} শয়নে`, phala: 'এই ভাবে সর্বদা শুভ।', src: ['bphs 25.160'] });
      if (!benef && a.say === 8) bh.push({ name: `${ORDN[a.house]} পাপগ্রহ ${GN[a.k]} ভোজনে`, phala: 'এই ভাবের ফল নষ্ট হয়।', src: ['bphs 25.161'] });
      if (!benef && a.house === 7 && a.say === 11) { const pd = P7.some(y => y !== a.k && c.malefic(y) && c.aspS(y, sign(a.k)));
        bh.push({ name: `সপ্তমে পাপগ্রহ ${GN[a.k]} নিদ্রায়`, phala: pd ? 'পাপদৃষ্টি আছে — শুভ নয়।' : 'পাপদৃষ্টি নেই — শুভ।', src: ['bphs 25.162'] }); }
      if (!benef && a.house === 5 && (a.say === 11 || a.say === 0)) bh.push({ name: `পঞ্চমে পাপগ্রহ ${GN[a.k]} ${s}`, phala: 'শুভ।', src: ['bphs 25.163'] });
      if (!benef && a.house === 8 && (a.say === 11 || a.say === 0)) bh.push({ name: `অষ্টমে পাপগ্রহ ${GN[a.k]} ${s}`, phala: 'অষ্টম ভাবের অরিষ্ট-ফল (শ্লোকে)।', src: ['bphs 25.164-165'], sensitive: true });
      if (!benef && a.house === 10 && (a.say === 0 || a.say === 8)) bh.push({ name: `দশমে পাপগ্রহ ${GN[a.k]} ${s}`, phala: 'কর্মের মন্দ বিপাক, নানা দুঃখ।', src: ['bphs 25.166'] });
      if (a.k === 'mo' && a.house === 10 && (a.say === 10 || a.say === 3)) bh.push({ name: `দশমে চন্দ্র ${s}`, phala: 'রাজযোগ।', src: ['bphs 25.167'] });
    }
    return { list, items, bhava: bh, ghati, SAY, JAG, BALA, PRAV };
  }

  const Avastha = { evaluate, SAY, JAG, BALA, PRAV, sayVerse };
  root.Avastha = Avastha;
  if (typeof module !== 'undefined') module.exports = Avastha;
})(typeof window !== 'undefined' ? window : globalThis);
