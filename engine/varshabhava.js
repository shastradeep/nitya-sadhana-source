// Bhāvaphala of the annual chart — Tājikanīlakaṇṭhī, varṣatantra, bhāvaphalādhyāya (ch. 10).
// Section s1 general, s2 wealth, s3 siblings, s4 parents, s5 children, s6 disease, s7 wife, s8 the eighth,
// s8.*b travel (ninth), s9 rājya (tenth), s10 gains (eleventh), s11 the twelfth. Only rules whose conditions can be read off the
// charts are taken; the rest are left out and named on the page.
(function (root) {
  const Tj = () => root.Tajika || require('./tajika.js');
  const LORD = ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'];
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], BEN = ['mo', 'me', 'ju', 've'], MAL = ['su', 'ma', 'sa'];
  const UCCA = { su: 0, mo: 1, ma: 9, me: 5, ju: 3, ve: 11, sa: 6 }, DEB = { su: 6, mo: 7, ma: 3, me: 11, ju: 9, ve: 5, sa: 0 };
  const RN = ['মেষ', 'বৃষ', 'মিথুন', 'কর্কট', 'সিংহ', 'কন্যা', 'তুলা', 'বৃশ্চিক', 'ধনু', 'মকর', 'কুম্ভ', 'মীন'];
  // the nature of each sign, as tn 1.2–1.13 give it (element, humour where named, heat, build)
  const SN = ['অগ্নিতত্ত্ব, পিত্ত, উষ্ণ, দৃঢ়াঙ্গ', 'পৃথ্বীতত্ত্ব, বাত, শীতল, রূক্ষ', 'বায়ুতত্ত্ব, উষ্ণ, স্নিগ্ধ', 'জলতত্ত্ব, কফ, স্নিগ্ধ', 'অগ্নিতত্ত্ব, পিত্ত, উষ্ণ, দৃঢ়াঙ্গ', 'পৃথ্বীতত্ত্ব, বাত, শীতল, রূক্ষ',
    'বায়ুতত্ত্ব, উষ্ণ, স্নিগ্ধ', 'জলতত্ত্ব, কফ, স্নিগ্ধ', 'অগ্নিতত্ত্ব, পিত্ত, উষ্ণ, দৃঢ়াঙ্গ', 'পৃথ্বীতত্ত্ব, বাত, শীতল, রূক্ষ', 'বায়ুতত্ত্ব, সমধাতু, উষ্ণ, স্নিগ্ধ', 'জলতত্ত্ব, কফ, স্নিগ্ধ'];
  const GN = { su: 'রবি', mo: 'চন্দ্র', ma: 'মঙ্গল', me: 'বুধ', ju: 'বৃহস্পতি', ve: 'শুক্র', sa: 'শনি' };
  const ORD = ['', '১ম', '২য়', '৩য়', '৪র্থ', '৫ম', '৬ষ্ঠ', '৭ম', '৮ম', '৯ম', '১০ম', '১১শ', '১২শ'];
  const BH = ['', 'দেহ (লগ্ন)', 'ধন', 'সহোদর', 'সুখ, মাতা-পিতা', 'পুত্র', 'রোগ-শত্রু', 'স্ত্রী', 'মৃত্যু', 'ধর্ম, যাত্রা', 'রাজ্য, কর্ম', 'লাভ', 'ব্যয়'];

  function evaluate(r, N, asta) {
    const T = r.T, T_ = Tj(), L = T.lagna.rashi, NL = N.lagna.rashi, B = r.bala, BN = r.balaN, vp = r.varshesha;
    const g = k => T.grahas.find(x => x.key === k), n = k => N.grahas.find(x => x.key === k), sg = k => g(k).rashi, H = k => (sg(k) - L + 12) % 12 + 1;
    const lord = h => LORD[(L + h - 1) % 12], nlord = h => LORD[(NL + h - 1) % 12], S = h => (L + h - 1) % 12, L1 = lord(1);
    const offs = Object.keys(r.roles), strong = k => B[k].cls !== 'hina', weak = k => B[k].cls === 'hina';
    const IT = (a, b) => { if (a === b) return null; const x = T_.itthasala(T, a, b); return x && x.kind ? x : null; }, IS = (a, b) => { if (a === b) return null; const x = T_.itthasala(T, a, b); return x && x.isharafa ? x : null; };
    const orbD = (b, d) => Math.abs(g(b).deg - d) <= T_.DIPTA[b];
    // yuta/dṛṣṭa of a point (sign s, degree d) by grahas passing f
    const touchP = (s, d, f, hostile) => P7.filter(b => f(b) && (sg(b) === s || ((hostile ? T_.aspect(sg(b), s) === 'shatru' : T_.aspect(sg(b), s)) && orbD(b, d))));
    const touchK = (k, f, hostile) => touchP(sg(k), g(k).deg, b => b !== k && f(b), hostile), touchH = (h, f) => touchP(S(h), T.lagna.deg, f);
    const inH = h => P7.filter(k => H(k) === h), own = k => LORD[sg(k)] === k, ucc = k => UCCA[k] === sg(k), deb = k => DEB[k] === sg(k);
    const nAsp = (k, s) => !!T_.aspect(n(k).rashi, s);
    const out = [], A = (bh, pol, name, phala, src, why, sens) => out.push({ bh, pol, name, phala, src: [].concat(src), why: why || '', sensitive: !!sens });

    // ---- 10.1: every bhāva by its lord and benefics, or malefics ----
    for (let h = 1; h <= 12; h++) { const lk = lord(h), gd = touchH(h, b => b === lk || BEN.includes(b)), bd = touchH(h, b => MAL.includes(b) && b !== lk);
      if (gd.length || bd.length) A(h, gd.length && !bd.length ? 1 : bd.length && !gd.length ? -1 : 0, `${BH[h]} ভাব`, gd.length && !bd.length ? 'স্বামী বা শুভের যোগ-দৃষ্টি — ভাবফলের বৃদ্ধি।' : bd.length && !gd.length ? 'পাপের যোগ-দৃষ্টি — ভাবের নাশ।' : 'শুভ-পাপ মিশ্র — মিশ্র ফল।', 'tn 10.1', [gd.length && `শুভ/স্বামী: ${gd.map(k => GN[k]).join(', ')}`, bd.length && `পাপ: ${bd.map(k => GN[k]).join(', ')}`].filter(Boolean).join('; '), h === 8); }
    // ---- s1: general ----
    A(1, { purna: 1, madhya: 0, hina: -1 }[B[L1].cls], `বর্ষলগ্নেশ ${GN[L1]} — ${{ purna: 'পূর্ণবলী', madhya: 'মধ্যবলী', hina: 'হীনবলী' }[B[L1].cls]}`, { purna: 'নীরোগতা, ধনলাভ প্রভৃতি শুভ।', madhya: 'অল্প সুখ।', hina: 'অধিক ক্লেশ।' }[B[L1].cls], 'tn 10.s1.2');
    { const WK = { su: 'ত্বক ও চোখের হানি, উৎসাহহীনতা, নীচতা, মাতা-পিতার অনাদর।', mo: 'চোখের হানি, কার্যনাশ, দারিদ্র্য, পরাভব, ঘরে কলহ, ব্যাধিভয়।', ma: 'চঞ্চলতা, ভয়।', me: 'মোহ, পরাভব।', ju: 'ধর্মহানি, জীবিকার কষ্ট।', ve: 'সুখ-বিলাসের নাশ, স্ত্রীর সঙ্গে কলহ।', sa: 'ভৃত্য থেকে কষ্ট, বাতরোগ।' };
      for (const k of offs.filter(weak)) A(1, -1, `অধিকারী ${GN[k]} হীনবলী`, WK[k], 'tn 10.s1.5'); }
    { const five = [...new Set([nlord(1), L1, lord(8), vp, r.munthA.lord])], bad = five.filter(k => [6, 8, 12].includes(H(k))), wk = five.filter(k => weak(k) && !touchK(k, b => BEN.includes(b)).length);
      if (!bad.length && five.every(strong)) A(1, 1, 'জন্মলগ্নেশ, বর্ষলগ্নেশ, অষ্টমেশ, বর্ষেশ, মুন্থেশ বলী ও ৬/৮/১২-এর বাইরে', 'বর্ষে উত্তম ফল, অতুল সুখ।', 'tn 10.s1.7', five.map(k => GN[k]).join(', '));
      if (bad.length) A(1, -1, 'জন্মলগ্নেশ/বর্ষলগ্নেশ/অষ্টমেশ/বর্ষেশ/মুন্থেশের কেউ ৬/৮/১২-এ', 'দুঃখ ও ভয়।', 'tn 10.s1.7', bad.map(k => `${GN[k]} ${ORD[H(k)]}`).join(', '));
      if (wk.length) A(1, -1, 'এদের কেউ নির্বল, শুভদৃষ্টিহীন', 'বর্ষ অশুভ।', 'tn 10.s1.7', wk.map(k => GN[k]).join(', ')); }
    for (let h = 2; h <= 12; h++) { const k = nlord(h); if (BN[k].cls === 'purna' && B[k].cls === 'hina') A(h, -1, `জন্মের ${ORD[h]}েশ ${GN[k]} জন্মে পূর্ণবলী, বর্ষে হীনবলী`, `${BH[h]} ভাবের ফলের নাশ।`, h === 2 ? ['tn 10.s1.8', 'tn 10.s1.9'] : 'tn 10.s1.9', '', h === 8); }
    // ---- s2: wealth, and Jupiter's natal lordships (s2.1–4) ----
    { const jh = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(h => nlord(h) === 'ju');
      for (const h of jh) if (H('ju') === h && IT('ju', L1)) A(h, 1, `জন্মে ${ORD[h]}েশ বৃহস্পতি বর্ষে সেই ভাবে, লগ্নেশের সঙ্গে ইত্থশাল`, h === 2 ? 'সারা বছর ধনলাভ।' : `${BH[h]} ভাবের বিশেষ সুখ।`, h === 2 ? 'tn 10.s2.1' : 'tn 10.s2.3');
      if (jh.includes(2) && P7.some(b => MAL.includes(b) && IS('ju', b))) A(2, -1, 'জন্মের ধনেশ বৃহস্পতির পাপের সঙ্গে ঈশরাফ', 'ধননাশ।', 'tn 10.s2.1');
      if (vp === 'ju' && strong('ju')) for (let h = 1; h <= 12; h++) if (nAsp('ju', (NL + h - 1) % 12)) A(h, 1, `জন্মে বৃহস্পতি ${ORD[h]} ভাব দেখে, বর্ষে বলী বর্ষেশ`, h === 2 ? 'বিনা চেষ্টায় অধিক ধন।' : `${BH[h]} ভাবের বিশেষ সুখ।`, h === 2 ? 'tn 10.s2.2' : 'tn 10.s2.4');
      if (jh.includes(2) && vp === 'ju') { const W = ['', 'নিজের বাহুবলে', 'দ্রব্যের মাধ্যমে', 'ভাইয়ের মাধ্যমে', 'মাতা-পিতা, জমি, মিত্র থেকে', 'পুত্র থেকে', 'শত্রু থেকে ধননাশ', 'স্ত্রী থেকে', 'ধনের জন্য মৃত্যুভয়', 'পথ (যাত্রা) থেকে', 'রাজা থেকে', 'নানা উপায়ে', 'ব্যয়ের পথে']; A(2, H('ju') === 6 ? -1 : 0, 'জন্মের ধনেশ বৃহস্পতি বর্ষেশ — কোন পথে লাভ', W[H('ju')] + '।', 'tn 10.s2.18', `বর্ষে ${ORD[H('ju')]} ভাবে`, H('ju') === 8); } }
    if (nlord(6) === 'me' && lord(6) === 'me' && n('me').rashi === (NL + 5) % 12 && H('me') === 6) A(2, 1, 'বুধ জন্মে ও বর্ষে ষষ্ঠেশ হয়ে ষষ্ঠে', 'অল্প ধনলাভ।', 'tn 10.s2.5');
    if (H('ju') === 8 && P7.some(b => MAL.includes(b) && sg(b) === sg('ju'))) A(2, -1, 'পাপযুক্ত বৃহস্পতি অষ্টমে', 'ধনে রাজদণ্ড।', 'tn 10.s2.5');
    if ((n('ju').rashi - NL + 12) % 12 + 1 === 2 && H('ju') === 2 && touchK('ju', b => BEN.includes(b)).length) A(2, 1, 'বৃহস্পতি জন্মে ও বর্ষে ধনভাবে, শুভদৃষ্ট', touchP(r.munthA.rashi, r.munthA.lon % 30, b => b === 'ju').length ? 'রাজ্যসুখ — মুন্থাকেও দেখে বলে বিশেষ।' : 'রাজ্যসুখ।', 'tn 10.s2.6');
    if (vp === 've' && H('ve') === 2) A(2, 1, 'শুক্র বর্ষেশ হয়ে ধনভাবে', 'বহু ধনলাভ।', 'tn 10.s2.7');
    if (IS(lord(2), L1)) A(2, -1, 'ধনেশ-লগ্নেশে ঈশরাফ', 'ধনসুখের নাশ; অনীতির ভয়।', ['tn 10.s2.7', 'tn 10.s2.11']);
    if (vp === 'me' && strong('me') && H('me') === 2) A(2, 1, 'বলী বুধ বর্ষেশ হয়ে ধনভাবে', 'লেখা প্রভৃতি উদ্যোগে ধনলাভ।', 'tn 10.s2.8');
    { const nb = P7.filter(k => BEN.includes(k) && n(k).rashi === NL && H(k) === 2); if (nb.length) A(2, 1, 'জন্মলগ্নের শুভগ্রহ বর্ষে ধনভাবে', 'ধনপ্রদ।', 'tn 10.s2.8', nb.map(k => GN[k]).join(', ')); }
    { const ds = r.saham && r.saham.list.find(x => x.key === 'dhana'), a = touchH(2, b => ['me', 'ju', 've'].includes(b)), b2 = ds ? touchP(Math.floor(ds.lon / 30), ds.lon % 30, b => ['me', 'ju', 've'].includes(b)) : [];
      if (a.length || b2.length) A(2, 1, 'ধনভাব বা ধন সহম বুধ-বৃহস্পতি-শুক্রের যোগ-দৃষ্টিতে', 'বহু ধন, কুলে রাজ্যলাভ।', 'tn 10.s2.9', [...new Set([...a, ...b2])].map(k => GN[k]).join(', '));
      const l2 = lord(2); if (strong(l2)) { const mi = touchK(l2, b => BEN.includes(b)).filter(b => T_.aspect(sg(b), sg(l2)) === 'mitra'), sh = touchK(l2, b => BEN.includes(b)).filter(b => T_.aspect(sg(b), sg(l2)) === 'shatru' && sg(b) !== sg(l2));
        if (mi.length) A(2, 1, 'বলী ধনেশে শুভের মিত্রদৃষ্টি', 'সুখে ধনলাভ।', 'tn 10.s2.10'); else if (sh.length) A(2, 0, 'বলী ধনেশে শুভের শত্রুদৃষ্টি', 'চেষ্টায় ধনলাভ।', 'tn 10.s2.10'); } }
    { const x = IT(lord(2), L1); if (x && x.asp === 'mitra') A(2, 1, 'ধনেশ-লগ্নেশে মিত্রদৃষ্টিতে ইত্থশাল', 'অনায়াসে ধনলাভ।', 'tn 10.s2.11'); }
    if (n('ju').rashi === L && touchH(1, b => b === L1 || BEN.includes(b)).length) A(1, 1, 'জন্মের বৃহস্পতির রাশিই বর্ষলগ্ন, শুভ ও স্বামীর যোগ-দৃষ্টি', 'আরোগ্য, প্রভুত্ব, ধনলাভ।', 'tn 10.s2.12');
    if ((n('su').rashi - NL + 12) % 12 === 0 && H('su') === 2) A(2, 1, 'জন্মে রবি লগ্নে, বর্ষে ধনভাবে', 'ধনসুখ।', 'tn 10.s2.14');
    if (H('sa') === 2) { if (sg('ju') === sg('sa') && touchK('sa', b => BEN.includes(b)).length) A(3, 1, 'ধনভাবে বৃহস্পতিযুক্ত, শুভদৃষ্ট শনি', 'ভাইয়ের সুখ ও ঐশ্বর্য।', 'tn 10.s2.14'); else A(2, -1, 'ধনভাবে শনি', 'কাজের নাশ, অল্প লাভ, ধননাশ।', 'tn 10.s2.14'); }
    // ---- s3: siblings ----
    if (['su', 've'].includes(vp)) { const pm = touchK(vp, b => MAL.includes(b)).length; if (strong(vp) && !pm) A(3, 1, `বলী ${GN[vp]} বর্ষেশ, পাপহীন`, 'সহোদরদের মধ্যে সুখ।', 'tn 10.s3.1'); else if (weak(vp) && pm) A(3, -1, `নির্বল, পাপদৃষ্ট ${GN[vp]} বর্ষেশ`, 'সহোদরে বিরোধ।', 'tn 10.s3.1'); }
    if ((IT(vp, lord(3)) || IT(L1, lord(3))) && H('ju') === 3) A(3, 1, 'বর্ষেশ/লগ্নেশের তৃতীয়েশের সঙ্গে ইত্থশাল, বৃহস্পতি তৃতীয়ে', 'সহোদর থেকে সুখ।', 'tn 10.s3.3');
    if (H('mo') === 3 && !touchK('mo', b => b === 'ju').length) A(3, -1, 'চন্দ্র তৃতীয়ে, বৃহস্পতির যোগ-দৃষ্টি নেই', 'সহোদরে কলহ।', 'tn 10.s3.3');
    if (IS(vp, lord(3))) A(3, -1, 'বর্ষেশ-তৃতীয়েশে ঈশরাফ', 'রোগ ও সহোদরে কলহ।', 'tn 10.s3.2');
    if (P7.some(b => MAL.includes(b) && IS(lord(3), b))) A(3, -1, 'তৃতীয়েশের পাপের সঙ্গে ঈশরাফ', 'ভাইদের মধ্যে কলহ।', 'tn 10.s3.5');
    if (inH(3).some(k => MAL.includes(k)) && !T_.aspect(sg(lord(3)), S(3))) A(3, -1, 'তৃতীয়ে পাপ, তৃতীয়েশ তৃতীয়কে দেখে না', 'সহোদরের দুঃখ।', 'tn 10.s3.8');
    if ([vp, L1].some(k => (sg(k) - sg(lord(3)) + 12) % 12 + 1 === 7)) A(3, -1, 'বর্ষেশ/লগ্নেশ তৃতীয়েশ থেকে সপ্তমে', 'সহোদরে বিবাদ।', 'tn 10.s3.9');
    if ((n(nlord(3)).rashi - NL + 12) % 12 + 1 === 3 && H(nlord(3)) === 3 && touchK(nlord(3), b => BEN.includes(b)).length) A(3, 1, 'তৃতীয়েশ জন্মে ও বর্ষে তৃতীয়ে, শুভদৃষ্ট', 'সহোদরদের সন্তোষ।', 'tn 10.s3.9');
    // ---- s4: parents ----
    if (H('su') === 4 && touchK('su', b => MAL.includes(b)).length) A(4, -1, 'চতুর্থে পাপযুক্ত-দৃষ্ট রবি', 'পিতার পীড়া।', 'tn 10.s4.2', '', true);
    if (H('mo') === 4 && touchK('mo', b => MAL.includes(b)).length) A(4, -1, 'চতুর্থে পাপযুক্ত-দৃষ্ট চন্দ্র', 'মাতার পীড়া।', 'tn 10.s4.2', '', true);
    if (n('sa').rashi === n('su').rashi) A(4, -1, 'জন্মে রবির সঙ্গে শনি', 'লোকে অপমান, পিতার সঙ্গে শত্রুতা ও কলহ।', 'tn 10.s4.2');
    if (n('sa').rashi === n('mo').rashi) A(4, -1, 'জন্মে চন্দ্রের সঙ্গে শনি', 'মাতার সঙ্গে বৈর ও কলহ।', 'tn 10.s4.2');
    if (H(lord(4)) === 4) A(4, 1, 'চতুর্থেশ চতুর্থে', 'মাতা-পিতার সঙ্গে প্রেম ও সুখ।', 'tn 10.s4.2'); if (strong(lord(4)) && IT(lord(4), L1)) A(4, 1, 'বলী চতুর্থেশ-লগ্নেশে ইত্থশাল', 'মাতা-পিতার সুখ।', 'tn 10.s4.2');
    if (BN[nlord(4)].cls === 'hina' && B[nlord(4)].cls === 'hina') A(4, -1, 'জন্মের চতুর্থেশ জন্মে ও বর্ষে নির্বল', 'মাতা-পিতার কষ্ট।', 'tn 10.s4.3', '', true);
    // ---- s5: children ----
    if (['ju', 'su', 'ma', 'me', 've'].includes(vp) && [5, 11].includes(H(vp))) { const af = touchK(vp, b => MAL.includes(b)).length; A(5, af ? -1 : 1, `${GN[vp]} বর্ষেশ হয়ে ${ORD[H(vp)]} ভাবে`, af ? 'পাপপীড়িত — পুত্র থেকে দুঃখ।' : 'পুত্রসুখ।', 'tn 10.s5.1'); }
    if (strong(vp) && H(vp) === 5 && touchK(vp, b => BEN.includes(b)).length) A(5, 1, 'বলী বর্ষেশ পঞ্চমে, শুভদৃষ্ট', 'পুত্রসুখ।', 'tn 10.s5.2');
    if (n('ju').rashi === L || n('ju').rashi === S(5)) A(5, 1, `জন্মের বৃহস্পতির রাশি বর্ষে ${n('ju').rashi === L ? 'লগ্নে' : 'পঞ্চমে'}`, 'পুত্রলাভ।', ['tn 10.s5.3', 'tn 10.s5.4']);
    if (['sa', 'ma'].some(k => [L, S(5)].includes(n(k).rashi))) A(5, 1, 'জন্মের শনি/মঙ্গলের রাশি বর্ষে লগ্নে বা পঞ্চমে', 'নিশ্চয় পুত্রলাভ।', 'tn 10.s5.4');
    { const u = inH(5).filter(k => ['mo', 'ju', 've'].includes(k) && ucc(k)); if (u.length) A(5, 1, 'নিজের উচ্চে চন্দ্র/বৃহস্পতি/শুক্র পঞ্চমে', 'নিশ্চয় পুত্র।', 'tn 10.s5.6'); if (H('ma') === 5 && g('ma').speed < 0) A(5, -1, 'বক্রী মঙ্গল পঞ্চমে', 'পুত্রনাশক।', 'tn 10.s5.6', '', true); }
    if (nlord(5) === 've' && H('ve') === 5 && IT('ve', L1)) A(5, 1, 'জন্মের পঞ্চমেশ শুক্র বর্ষে পঞ্চমে, লগ্নেশের সঙ্গে ইত্থশাল', 'সুতপ্রদ।', 'tn 10.s5.7');
    // 10.5.8: the natal sign of each graha is its "pada"; strong in the year → the natal good, weak → sorrow
    for (const k of P7) { const ps = n(k).rashi, lc = B[LORD[ps]].cls; if (lc === 'madhya') continue;
      A((ps - L + 12) % 12 + 1, lc === 'purna' ? 1 : -1, `${GN[k]}-এর পদ (জন্মরাশি ${RN[ps]}) বর্ষে ${lc === 'purna' ? 'বলী' : 'নির্বল'}`, lc === 'purna' ? `${GN[k]} জন্মে যে সুখ দেয়, এ বছর তা দেবে।` : `${GN[k]}-এর দিক থেকে এ বছর দুঃখ।`, 'tn 10.s5.8', `রাশির বল = রাশিপতি ${GN[LORD[ps]]}-এর পঞ্চবর্গী`); }
    // ---- s6: disease (sensitive) ----
    if (n('sa').rashi === L && touchH(1, b => b === 'sa').length) A(6, -1, 'জন্মের শনির রাশি বর্ষলগ্ন, শনির দৃষ্টিতে', touchH(1, b => MAL.includes(b) && b !== 'sa').length ? 'শীতোষ্ণ রোগ; পাপযুক্ত বলে মরণভয়।' : 'শীতোষ্ণ রোগের ভয়।', 'tn 10.s6.5', '', true);
    if (n('ma').rashi === L && touchP(L, T.lagna.deg, b => b === 'ma', true).length) A(6, -1, 'জন্মের মঙ্গলের রাশি বর্ষলগ্ন, মঙ্গলের শত্রুদৃষ্টিতে', touchH(1, b => BEN.includes(b)).length ? 'রক্তপিত্ত, অগ্নিভয় — শুভদৃষ্টিতে অল্প।' : 'রক্তপিত্ত রোগ, অগ্নিভয়, আরও নানা রোগ।', 'tn 10.s6.5', '', true);
    if (IT(L1, vp) && (IT(L1, lord(6)) || IT(vp, lord(6)))) A(6, -1, 'লগ্নেশ, বর্ষেশ, ষষ্ঠেশে ইত্থশাল', 'গ্রহের ধাতুবিকারে রোগ।', 'tn 10.s6.6', '', true);
    { const nShukla = ((n('mo').lon - n('su').lon + 360) % 360) < 180, nNight = ((n('su').lon - N.lagna.lon + 360) % 360) <= 180, m = IT('mo', 'ma'), s_ = IT('mo', 'sa');
      // mūla: born by night with the Moon waxing — Mars destroys disease, Saturn increases it; otherwise the reverse (the Hindi gloss repeats the first case)
      const base = nShukla && nNight; if (m || s_) for (const [k, x] of [['ma', m], ['sa', s_]]) if (x) { const good = base ? k === 'ma' : k === 'sa';
        A(6, good ? 1 : -1, `চন্দ্রের ${GN[k]}-এর সঙ্গে ইত্থশাল (জন্ম ${nNight ? 'রাতে' : 'দিনে'}, ${nShukla ? 'বর্ধমান' : 'ক্ষীয়মাণ'} চন্দ্র)`, good ? 'রোগনাশ।' : 'রোগবৃদ্ধি।', 'tn 10.s6.9', '', true); } }
    { const w = [nlord(1), r.munthA.lord].filter(k => weak(k) && H(k) === 6 && touchK(k, b => MAL.includes(b)).length); if (w.length) A(6, -1, 'নির্বল জন্মলগ্নেশ/মুন্থেশ ষষ্ঠে, পাপযুক্ত-দৃষ্ট', 'জ্বর প্রভৃতি কষ্ট।', 'tn 10.s6.13', '', true); }
    if (nlord(6) === 'ma' && H('ma') === 6) A(6, -1, 'জন্মের ষষ্ঠেশ মঙ্গল বর্ষে ষষ্ঠে', P7.some(b => MAL.includes(b) && IT('ma', b)) ? 'রোগ — পাপের ইত্থশালে অধিক।' : P7.some(b => BEN.includes(b) && IT('ma', b)) ? 'রোগ — শুভের ইত্থশালে অল্প।' : 'রোগ।', 'tn 10.s6.16', '', true);
    // ---- s7: wife ----
    if (lord(7) === 've' && strong('ve') && H('ve') === 1) A(7, 1, 'বলী শুক্র সপ্তমেশ হয়ে লগ্নে', touchK('ve', b => b === 'ju').length ? 'স্ত্রী থেকে অত্যন্ত সুখ (বৃহস্পতির দৃষ্টি)।' : 'স্ত্রী থেকে সুখ।', 'tn 10.s7.1');
    if (strong(L1) && H(L1) === 7) A(7, 1, 'বলী লগ্নেশ সপ্তমে', 'স্ত্রীলাভ।', 'tn 10.s7.3'); if (n('ve').rashi === S(7) && vp === 've') A(7, 1, 'জন্মের শুক্রের রাশি বর্ষে সপ্তমে, শুক্র বর্ষেশ', 'স্ত্রীলাভ।', 'tn 10.s7.3');
    if (IT(L1, lord(7))) A(7, 1, 'লগ্নেশ-সপ্তমেশে ইত্থশাল', 'স্ত্রীলাভ।', 'tn 10.s7.3');
    if (vp === 've' && touchK('ve', b => b === nlord(7)).length) A(7, 1, 'জন্মের সপ্তমেশ বর্ষেশ শুক্রের যোগ-দৃষ্টিতে', 'স্ত্রী থেকে বিশেষ সুখ।', 'tn 10.s7.6');
    if (r.munthA.house === 7 && ['ma', 'su'].every(k => sg(k) === r.munthA.rashi)) A(7, -1, 'মঙ্গল-রবিযুক্ত মুন্থা সপ্তমে', 'স্ত্রী-পুত্র থেকে কষ্ট।', 'tn 10.s7.8');
    if ((own('mo') || ucc('mo')) && (sg('mo') - r.munthA.rashi + 12) % 12 + 1 === 7) A(9, touchK('mo', b => MAL.includes(b)).length ? 0 : 1, 'স্বগৃহ/উচ্চের চন্দ্র মুন্থা থেকে সপ্তমে', touchK('mo', b => MAL.includes(b)).length ? 'বিদেশযাত্রা — পাপদৃষ্টিতে ক্লেশও।' : 'বিদেশযাত্রা।', 'tn 10.s7.13');
    // ---- s8: the eighth (mostly sensitive) ----
    { const w = [L1, r.munthA.lord, vp].filter((k, i, a) => a.indexOf(k) === i && IT(k, lord(8))); if (w.length) A(8, -1, `${w.map(k => GN[k]).join(', ')}-এর অষ্টমেশের সঙ্গে ইত্থশাল`, 'মরণপ্রদ যোগ (দশার অরিষ্টকালে)।', 'tn 10.s8.3', '', true); }
    if (r.day && sg('su') === sg('ma')) A(10, -1, 'দিনের বর্ষপ্রবেশে রবি-মঙ্গল একসঙ্গে', 'রাজভয়।', 'tn 10.s8.3');
    if (H('ma') === 8) A(8, -1, 'অষ্টমে মঙ্গল', 'বাহন থেকে পতন, রক্তবিকারে রোগ।', 'tn 10.s8.6', '', true);
    if (vp === 'ju' && [2, 8].includes(H('ju')) && touchK('ju', b => MAL.includes(b)).length) A(2, -1, 'বৃহস্পতি বর্ষেশ হয়ে ২/৮-এ, পাপদৃষ্ট', 'ধননাশ।', 'tn 10.s8.7');
    if (H('sa') === 7) A(7, -1, 'সপ্তমে শনি', 'অপবাদ, কলহ, লাঞ্ছনা।', 'tn 10.s8.7');
    if (H(lord(8)) === 8 && H(L1) === 8 && touchK(L1, b => MAL.includes(b)).length) A(8, -1, 'অষ্টমেশ ও লগ্নেশ অষ্টমে, পাপযুক্ত-দৃষ্ট', 'মরণপ্রদ।', 'tn 10.s8.14', '', true);
    if (H('sa') === 8 || H('sa') === 10) { if (['su', 'ma'].some(k => sg(k) === sg('sa'))) A(8, -1, `রবি/মঙ্গলসহ শনি ${ORD[H('sa')]} ভাবে`, 'বাহনের ভয়।', 'tn 10.s8.16'); }
    if (H('ma') === 8 && sg('su') === sg('ma')) A(8, -1, 'রবিসহ মঙ্গল অষ্টমে', 'বাহন থেকে পতন।', 'tn 10.s8.16', '', true);
    if (H(vp) === 8 && sg('ma') === sg(vp) && vp !== 'ma') A(8, -1, 'মঙ্গলসহ বর্ষেশ অষ্টমে', 'মরণযোগ।', 'tn 10.s8.17', '', true);
    if (H('sa') === 8 && IT('sa', lord(8)) && !P7.some(b => BEN.includes(b) && IT('sa', b))) A(8, -1, 'অষ্টমে শনি, অষ্টমেশের সঙ্গে ইত্থশাল', 'মরণযোগ (শুভের ইত্থশাল নেই)।', 'tn 10.s8.22', '', true);
    // ---- the ninth: travel (s8.*b) ----
    if (vp === 'ma' && [2, 9].includes(H('ma')) && strong('ma') && !touchK('ma', b => MAL.includes(b)).length) A(9, 1, 'বলী, পাপহীন মঙ্গল বর্ষেশ হয়ে ২/৯-এ', 'যাত্রায় লাভ; কাজ বহুদিন স্থির।', 'tn 10.s8.4b');
    if (vp === 'su' && [3, 9].includes(H('su')) && T_.kambula(T, 'su', L1)) A(9, 1, 'রবি বর্ষেশ হয়ে ৩/৯-এ, কম্বূলে', 'যাত্রা সুখপ্রদ।', 'tn 10.s8.4b');
    if (vp === 've' && [3, 9].includes(H('ve'))) A(9, g('ve').speed < 0 || asta('ve') ? -1 : 1, 'শুক্র বর্ষেশ হয়ে ৩/৯-এ', g('ve').speed < 0 || asta('ve') ? 'বক্রী বা অস্ত — যাত্রা ঠিক হয় না।' : 'পথে সুখ।', 'tn 10.s8.4b');
    { const x = IT(L1, lord(9)); if (x && x.fast === L1) A(9, 1, 'লগ্নেশ ধর্মেশকে তেজ দেয় (ইত্থশাল)', 'ইচ্ছিত যাত্রা।', 'tn 10.s8.5b'); }
    if ((strong(vp) && [1, 4, 7, 10].includes(H(vp)) && !touchK(vp, b => MAL.includes(b)).length)) A(9, 1, 'বলী, পাপহীন বর্ষেশ কেন্দ্রে', 'সংগ্রামে যাত্রা বা সেনাপতির অধিকার।', 'tn 10.s8.12b');
    if ((sg('ma') - sg('ju') + 12) % 12 + 1 === 9) A(9, 1, 'বৃহস্পতি থেকে নবমে মঙ্গল', 'শুভযাত্রা।', 'tn 10.s8.12b');
    // ---- s9: rājya ----
    if (strong(vp) && H(vp) === 10) A(10, 1, 'বলী বর্ষেশ দশমে', 'রাজ্য, সুখ, কীর্তি।', 'tn 10.s9.2'); else if (strong(vp) && [1, 4, 7].includes(H(vp))) A(10, 1, 'বলী বর্ষেশ অন্য কেন্দ্রে', 'স্থানান্তরপ্রাপ্তি ও গৃহসুখ।', 'tn 10.s9.2');
    if (vp === 'su' && strong('su') && H('su') === 4) A(10, 1, 'বলী রবি বর্ষেশ হয়ে চতুর্থে', 'পূর্বপদ লাভ।', 'tn 10.s9.2'); if (vp === 'su' && strong('su') && H('su') === 11) A(10, 1, 'বলী রবি বর্ষেশ হয়ে একাদশে', 'রাজা-মন্ত্রীর সঙ্গে মৈত্রী।', 'tn 10.s9.2');
    if (r.munthA.rashi === n('su').rashi && [1, 10].includes(r.munthA.house)) A(10, 1, 'জন্মের রবির রাশিতে মুন্থা, লগ্নে বা দশমে', 'রাজ্যসুখ।', 'tn 10.s9.3');
    if (deb('su') && P7.some(b => MAL.includes(b) && b !== 'su' && sg(b) === sg('su'))) A(10, -1, 'নীচে পাপযুক্ত রবি', 'রাজা থেকে বন্ধন বা মরণভয়।', 'tn 10.s9.3', '', true);
    if (strong('su') && sg('su') === 4 && H('su') === 10) A(10, 1, 'বলী রবি সিংহে দশমে', 'রাজাশ্রয় ও স্থানলাভ।', 'tn 10.s9.4'); if (strong('mo') && ['ma'].includes(LORD[sg('mo')])) A(10, 1, 'বলী চন্দ্র মঙ্গলের রাশিতে', 'অন্য স্থানের অধিকার।', 'tn 10.s9.4');
    { const l10 = lord(10); if ((IT(l10, L1) || IT(l10, vp)) && (IT(L1, vp) || IT(l10, L1))) A(10, 1, 'দশমেশ, লগ্নেশ, বর্ষেশে ইত্থশাল', 'রাজ্যদায়ক।', 'tn 10.s9.5'); }
    { const rs = r.saham && r.saham.list.find(x => x.key === 'raja'); if (rs && sg(vp) === Math.floor(rs.lon / 30) && IT(vp, 'su')) A(10, 1, 'বর্ষেশ রাজ সহমের রাশিতে, রবির সঙ্গে ইত্থশাল', 'মহারাজ (উচ্চ পদ)।', 'tn 10.s9.5'); }
    if ([3, 9].includes(r.munthA.house)) A(9, P7.some(b => MAL.includes(b) && sg(b) === r.munthA.rashi) ? -1 : 1, `মুন্থা ${ORD[r.munthA.house]} ভাবে`, P7.some(b => MAL.includes(b) && sg(b) === r.munthA.rashi) ? 'পাপযুক্ত — পাপ।' : 'পুণ্যলাভ।', 'tn 10.s9.9');
    if (nlord(10) === 'su' && H('su') === 10 && IT('su', L1)) A(10, 1, 'জন্মের দশমেশ রবি বর্ষে দশমে, লগ্নেশের সঙ্গে ইত্থশাল', 'বল অনুযায়ী রাজ্যলাভ।', 'tn 10.s9.9');
    for (const h of [9, 10]) { const k = lord(h); if (asta(k) || deb(k)) A(h, -1, `${h === 9 ? 'ধর্মেশ' : 'কর্মেশ'} ${GN[k]} ${asta(k) ? 'অস্ত' : 'নীচে'}`, `${h === 9 ? 'ধর্মের' : 'কর্মের'} নাশ।`, 'tn 10.s9.9'); }
    // ---- s10: gains ----
    if (vp === 'me' && H('me') === 2 && touchK('me', b => BEN.includes(b)).length) A(11, 1, 'শুভযুক্ত-দৃষ্ট বুধ বর্ষেশ হয়ে ধনভাবে', 'বাণিজ্যে লাভ।', 'tn 10.s10.2');
    if (H('me') === 1 && r.munthA.house === 1) A(11, 1, 'মুন্থাযুক্ত বুধ লগ্নে', 'লেখা-পড়ার কাজে ধনলাভ।', 'tn 10.s10.2'); if ([6, 8, 12].includes(H('me')) && P7.some(b => MAL.includes(b) && sg(b) === sg('me'))) A(11, -1, 'বুধ ৬/৮/১২-এ পাপযুক্ত', 'নীচ কর্মে প্রবৃত্তি; লেখা থেকে লাভ নেই।', 'tn 10.s10.2');
    if (vp === 'ju' && H('ju') === 1 && touchK('ju', b => MAL.includes(b)).length) A(11, -1, 'পাপপীড়িত বৃহস্পতি বর্ষেশ হয়ে লগ্নে', 'রাজভয়।', 'tn 10.s10.3'); if (offs.includes('ju') && H('ju') === 7) A(11, 1, 'অধিকারী বৃহস্পতি সপ্তমে', 'ব্যবহারে (লেনদেনে) ধনলাভ।', 'tn 10.s10.3');
    if (IT(L1, lord(11))) A(11, 1, 'লগ্নেশ-একাদশেশে ইত্থশাল', 'লাভ ও নিজের লোকেদের মধ্যে গৌরব।', 'tn 10.s10.4');
    { const s11 = inH(11); if (s11.length) A(11, s11.some(strong) ? 1 : 0, 'একাদশে গ্রহ', s11.some(strong) ? 'বলী গ্রহ — লাভদায়ক।' : 'নির্বল গ্রহ — লাভদায়ক নয়।', 'tn 10.s10.4', s11.map(k => `${GN[k]} (${{ purna: 'পূর্ণ', madhya: 'মধ্য', hina: 'হীন' }[B[k].cls]})`).join(', ')); }
    // ---- s11: the twelfth ----
    if (vp === 'mo' && strong('mo') && [6, 12].includes(H('mo'))) A(12, 0, 'বলী চন্দ্র বর্ষেশ হয়ে ৬/১২-এ', 'গ্রাম, গাছ, জলাশয় নির্মাণে ব্যয়।', 'tn 10.s11.3');
    if (['sa', 'ju'].includes(vp) && (own(vp) || ucc(vp)) && H(vp) === 10) A(10, 1, `স্বগৃহ/উচ্চের ${GN[vp]} বর্ষেশ হয়ে দশমে`, 'আরোগ্য ও দ্রব্যলাভ।', 'tn 10.s11.4');
    if (['su', 'ma', 'me'].includes(vp) && (own(vp) || ucc(vp)) && H(vp) === 10) A(10, 1, `স্বগৃহ/উচ্চের ${GN[vp]} বর্ষেশ হয়ে দশমে`, { su: 'রাজা থেকে ধনলাভ।', ma: 'বাহুবলে ধনলাভ।', me: 'বৈদ্যক, জ্যোতিষ, কাব্য, শিল্পে ধনলাভ।' }[vp], 'tn 10.s11.4');
    if (vp === 'sa' && weak('sa') && H('sa') === 10) A(10, -1, 'নির্বল শনি বর্ষেশ হয়ে দশমে', 'নিরাশা ও দুরবস্থা।', 'tn 10.s11.6');
    if ([6, 8, 12].includes(H(vp)) && BN[nlord(10)].cls === 'hina' && B[lord(10)].cls === 'hina') A(12, -1, 'বর্ষেশ ৬/৮/১২-এ, কর্মেশ জন্মে ও বর্ষে নির্বল', 'বছর শুভ নয়।', 'tn 10.s11.7');
    // ---- additions: sign-forms (1.2–1.14), planetary war, disease kinds ----
    // dvipada Ge Vi Li Sg(0–15); catuṣpada Ar Ta Le Sg(15–30) Cp(0–15); apada Aq Pi Cp(15–30); bahupada Cn Sc
    const FORM = (s, d) => [2, 5, 6].includes(s) || (s === 8 && d < 15) ? 'dvi' : [0, 1, 4].includes(s) || (s === 8 && d >= 15) || (s === 9 && d < 15) ? 'catu' : [3, 7].includes(s) ? 'bahu' : 'apada';
    const formK = k => FORM(sg(k), g(k).deg);
    // graha-yuddha: two of Mars–Saturn in one sign within a degree; the one with fewer degrees is beaten (14.103 ṭīkā)
    const WAR = ['ma', 'me', 'ju', 've', 'sa'], beatenBy = k => WAR.includes(k) ? WAR.filter(o => o !== k && sg(o) === sg(k) && Math.abs(g(o).deg - g(k).deg) < 1 && g(k).deg < g(o).deg) : [];
    const malHit = k => P7.some(b => MAL.includes(b) && b !== k && sg(b) === sg(k)) || beatenBy(k).some(b => MAL.includes(b));
    // 10.s8.1–2: Mars as varṣeśa, weak and beaten by a malefic
    if (vp === 'ma' && weak('ma') && beatenBy('ma').some(b => MAL.includes(b))) { const f = [0, 4, 8].includes(sg('ma')), h = H('ma');
      A(8, -1, 'নির্বল মঙ্গল বর্ষেশ, পাপের কাছে গ্রহযুদ্ধে পরাজিত', `লোহার আঘাত${f ? '; অগ্নিরাশিতে — আগুনের ভয়' : ''}${formK('ma') === 'dvi' ? '; দ্বিপদ রাশিতে — ক্রূর মানুষের হাতে মৃত্যুভয়' : ''}${h === 10 ? '; দশমে — রাজা, মন্ত্রী, শত্রু, চোরের ভয়' : ''}${h === 4 ? '; চতুর্থে — মা, কাকা, মামা, পিতা বা গুরুর দিক থেকে ভয়' : ''}।`, ['tn 10.s8.1', 'tn 10.s8.2'], '', true); }
    // 10.s8.12–13
    if (beatenBy(vp).includes('ma')) A(8, -1, 'বর্ষেশ মঙ্গলের কাছে গ্রহযুদ্ধে পরাজিত', 'শত্রু ও জ্ঞাতিদের সঙ্গে কলহ, সংগ্রামে ভয়।', 'tn 10.s8.12');
    if (asta(nlord(1)) && H(nlord(1)) === 8) A(8, -1, 'জন্মলগ্নেশ অস্ত হয়ে বর্ষলগ্ন থেকে অষ্টমে', 'রোগ ও কলহ।', 'tn 10.s8.12', '', true);
    if (offs.includes('ju') && LORD[sg('ju')] === 'ma' && LORD[n('ju').rashi] === 'ma' && beatenBy('ju').some(b => MAL.includes(b))) A(8, -1, 'অধিকারী বৃহস্পতি জন্মে ও বর্ষে মঙ্গলের রাশিতে, পাপে পরাজিত', 'লোকের সঙ্গে প্রকাশ্য বিবাদ।', 'tn 10.s8.12');
    if (offs.includes('mo') && malHit('mo')) { if (LORD[sg('mo')] === 'sa' && LORD[n('mo').rashi] === 'sa') A(8, -1, 'অধিকারী চন্দ্র জন্মে ও বর্ষে শনির রাশিতে, পাপাহত', 'বিবাদ।', 'tn 10.s8.12'); if (LORD[sg('mo')] === 'me' && LORD[n('mo').rashi] === 'me') A(9, -1, 'অধিকারী চন্দ্র জন্মে ও বর্ষে বুধের রাশিতে, পাপাহত', 'বিদেশযাত্রা ও মনোমালিন্য।', 'tn 10.s8.13'); }
    // 10.s11.1–3: weak lagna-lord / varṣeśa in 6/8/12, by the form of the sign
    for (const k of [...new Set([L1, vp])]) if (weak(k) && [6, 8, 12].includes(H(k))) { const f = formK(k); if (f === 'dvi' || f === 'catu') A(12, -1, `নির্বল ${GN[k]} (${k === vp ? 'বর্ষেশ' : 'লগ্নেশ'}) ${ORD[H(k)]} ভাবে ${f === 'dvi' ? 'দ্বিপদ' : 'চতুষ্পদ'} রাশিতে`, f === 'dvi' ? 'ভৃত্যের হানি।' : 'ঘোড়া প্রভৃতি চতুষ্পদের হানি।', ['tn 10.s11.1', 'tn 10.s11.2']); }
    if (H('ma') === 10 && sg('mo') === sg('ma')) A(12, -1, 'চন্দ্রসহ মঙ্গল দশমে', 'ঘোড়া প্রভৃতির নাশ।', 'tn 10.s11.2');
    if (H('ma') === 12 && P7.some(b => MAL.includes(b) && b !== 'ma' && sg(b) === sg('ma'))) A(12, -1, 'পাপযুক্ত মঙ্গল দ্বাদশে', 'ব্যাকুলতা।', 'tn 10.s11.2');
    if (vp === 'su' && [6, 8, 12].includes(H('su')) && formK('su') === 'catu' && malHit('su')) A(12, -1, 'পাপাহত রবি বর্ষেশ হয়ে চতুষ্পদ রাশিতে ৬/৮/১২-এ', 'ভৃত্যদের সঙ্গে কলহ।', 'tn 10.s11.3');
    // 10.s6.1–3: kinds of disease by the varṣeśa or a graha in the sixth (sensitive)
    { const in6 = k => H(k) === 6, wm = k => P7.some(b => MAL.includes(b) && b !== k && sg(b) === sg(k)), D = [];
      if (vp === 'sa' && g('sa').speed < 0 && [6, 8, 12].includes(H('sa'))) D.push(['বক্রী শনি বর্ষেশ ৬/৮/১২-এ', in6('sa') ? 'রোগার্তি; ষষ্ঠে — সন্নিপাত, শূল, গুল্ম, চোখের রোগ, বিষমজ্বরের ভয়।' : 'রোগার্তি।', ['tn 10.s6.1', 'tn 10.s6.3']]);
      if (vp === 'ju' && g('ju').speed < 0 && [6, 8, 12].includes(H('ju')) && wm('ju') && !IT('mo', 'ju')) D.push(['বক্রী, পাপপীড়িত বৃহস্পতি বর্ষেশ, চন্দ্রের সঙ্গে কম্বূল নেই', 'বাতরোগ, কামলা।', ['tn 10.s6.1', 'tn 10.s6.2']]);
      if (vp === 'ma' && in6('ma')) D.push(['মঙ্গল বর্ষেশ ষষ্ঠে', 'রক্তের রোগ, রক্তভয়।', 'tn 10.s6.2']);
      if (in6('su')) D.push(['রবি ষষ্ঠে', 'পিত্তরোগ।', 'tn 10.s6.2']); if (H('su') === 12 && touchK('su', b => b === vp).length) D.push(['রবি দ্বাদশে, বর্ষেশের দৃষ্টিতে', 'শূলরোগ।', 'tn 10.s6.2']);
      if (in6('ve')) D.push(['শুক্র ষষ্ঠে', sg('ve') % 2 === 0 && touchK('ve', b => b === LORD[sg('ve')]).length ? 'পুরুষরাশিতে, রাশিপতির যোগ-দৃষ্টিতে — শ্লেষ্মা।' : 'পিত্তরোগ।', 'tn 10.s6.2']);
      if (in6('mo') && wm('mo')) D.push(['পাপযুক্ত চন্দ্র ষষ্ঠে', 'কফরোগ।', 'tn 10.s6.2']); if (vp === 'me' && in6('me') && wm('me')) D.push(['পাপযুক্ত বুধ বর্ষেশ ষষ্ঠে', 'বাতরোগ।', 'tn 10.s6.3']);
      { const l = nlord(1); if (MAL.includes(l) && l !== vp && T_.aspect(sg(vp), sg(l)) === 'shatru' && orbD(vp, g(l).deg)) D.push(['পাপ জন্মলগ্নেশে বর্ষেশের ক্ষুতদৃষ্টি', wm(l) ? 'রোগপ্রদ; পাপযুক্ত বলে মৃত্যুভয়।' : 'রোগপ্রদ।', 'tn 10.s6.3']); }
      if (H('ju') === 8 && wm('ju') && H('ma') === 1) D.push(['পাপযুক্ত বৃহস্পতি অষ্টমে, মঙ্গল লগ্নে', sg('mo') === sg('ma') ? 'তন্দ্রাসহ মূর্ছা; চন্দ্রও সঙ্গে — অঙ্গনাশ।' : 'তন্দ্রাসহ মূর্ছা।', 'tn 10.s6.7']);
      { const ks = P7.filter(k => MAL.includes(k) && [1, 4, 7, 10].includes((n(k).rashi - NL + 12) % 12 + 1) && n(k).rashi === L); if (ks.length) D.push(['জন্মের কেন্দ্রস্থ পাপগ্রহের রাশি বর্ষলগ্নে', 'রোগপ্রাপ্তি।', 'tn 10.s6.7', ks.map(k => GN[k]).join(', ')]); }
      { const ms = P7.filter(k => MAL.includes(k) && formK(k) === 'dvi' && T_.aspect(sg(k), sg('ve')) && sg(k) !== sg('ve')); if (ms.length) D.push(['দ্বিপদ রাশির পাপগ্রহ শুক্রকে দেখে', 'কফরোগ।', 'tn 10.s6.7', ms.map(k => GN[k]).join(', ')]); }
      if (sg('su') === sg('me') && T.grahas.find(x => x.key === 'ke').rashi === sg('su') && IT('su', 'ma')) D.push(['বুধ-কেতুযুক্ত রবির মঙ্গলের সঙ্গে ইত্থশাল', 'সারা বছর রোগভয়।', 'tn 10.s6.10']);
      { const ke = T.grahas.find(x => x.key === 'ke').rashi, of = offs.filter(k => BN[k].cls === 'purna' && sg(k) === ke && sg('me') === ke && k !== 'me'); if (of.length) D.push(['জন্মে বলী অধিকারী বর্ষে কেতু-বুধযুক্ত', 'রোগপ্রদ।', 'tn 10.s6.10', of.map(k => GN[k]).join(', ')]); }
      if ([4, 7].includes(r.munthA.house)) { const sa = touchP(r.munthA.rashi, r.munthA.lon % 30, b => b === 'sa', true), oth = touchP(r.munthA.rashi, r.munthA.lon % 30, b => MAL.includes(b) && b !== 'sa', true); if (sa.length) D.push([`মুন্থা ${ORD[r.munthA.house]} ভাবে, শনির ক্ষুতদৃষ্টিতে`, oth.length ? `শূলপীড়া; ${oth.map(k => GN[k]).join(', ')}-এর দৃষ্টিতে তার ধাতুবিকারে।` : 'শূলরোগ।', 'tn 10.s6.11']); }
      if ([n('ju').rashi, n('ve').rashi].includes(sg('ma')) && (asta('ma') || sg('ma') === sg('su'))) D.push(['জন্মের বৃহস্পতি/শুক্রের রাশিতে মঙ্গল, রবির রশ্মিতে', sg('mo') === sg('ma') ? 'কুষ্ঠ, ভগন্দর, গণ্ডমালা।' : sg('me') === sg('ma') ? 'শীতোষ্ণ গণ্ডরোগ।' : 'ফোড়া, বসন্ত প্রভৃতি।', 'tn 10.s6.12']);
      { const hem = (s) => [(s + 1) % 12, (s + 11) % 12].every(x => P7.some(b => MAL.includes(b) && sg(b) === x)); const hm = [['মুন্থা', r.munthA.rashi], ['বর্ষলগ্ন', L], ['মুন্থেশ', sg(r.munthA.lord)], ['লগ্নেশ', sg(L1)]].filter(([, s2]) => hem(s2)); if (hm.length) D.push(['পাপগ্রহের মাঝে (দুই পাশে পাপ)', 'রোগপ্রদ।', 'tn 10.s6.14', hm.map(x => x[0]).join(', ')]); }
      if (BEN.includes(lord(6)) && H(lord(6)) === 6) D.push(['শুভগ্রহ ষষ্ঠেশ হয়ে ষষ্ঠে', 'স্ত্রীর রোগ।', ['tn 10.s6.14', 'tn 10.s6.14b']]);
      // 10.6.15: the place-and-dhātu of the disease from the sign or the navāṃśa-sign of the causing graha, whichever is stronger
      const RX = [[/^বক্রী শনি/, 'sa'], [/বৃহস্পতি/, 'ju'], [/^মঙ্গল বর্ষেশ/, 'ma'], [/^রবি/, 'su'], [/^শুক্র/, 've'], [/চন্দ্র ষষ্ঠে/, 'mo'], [/বুধ বর্ষেশ/, 'me'], [/জন্মলগ্নেশে/, nlord(1)], [/কেতুযুক্ত রবি/, 'su'], [/শনির ক্ষুতদৃষ্টিতে/, 'sa'], [/রাশিতে মঙ্গল/, 'ma'], [/ষষ্ঠেশ হয়ে ষষ্ঠে/, lord(6)]];
      const byWhy = w => P7.find(k => (w || '').startsWith(GN[k]));
      for (const [nm, ph, src, why] of D) { const ck = (RX.find(([re]) => re.test(nm)) || [])[1] || byWhy(why); let loc = '';
        if (ck) { const s1 = sg(ck), s2 = g(ck).vargas[9], b1 = B[LORD[s1]].total, b2 = B[LORD[s2]].total, s = b2 > b1 ? s2 : s1; loc = `রোগের স্থান-ধাতু ${GN[ck]}-এর ${s === s1 ? 'রাশি' : 'নবাংশরাশি'} ${RN[s]} ধরে — ${SN[s]}`; }
        A(6, -1, nm, ph, [].concat(src, loc ? ['tn 10.s6.15'] : []), [why, loc].filter(Boolean).join('; '), true); } }
    return out;
  }

  // ---------- varṣāriṣṭa (ch. 8, sensitive) and its cancellation with the good yogas (ch. 9) ----------
  function arishta(r, N, asta) {
    const T = r.T, T_ = Tj(), L = T.lagna.rashi, NL = N.lagna.rashi, B = r.bala, vp = r.varshesha, mun = r.munthA;
    const g = k => T.grahas.find(x => x.key === k), n = k => N.grahas.find(x => x.key === k), sg = k => g(k).rashi, H = k => (sg(k) - L + 12) % 12 + 1;
    const lord = h => LORD[(L + h - 1) % 12], L1 = lord(1), L8 = lord(8), NL1 = LORD[NL], strong = k => B[k].cls !== 'hina', weak = k => B[k].cls === 'hina';
    const IT = (a, b) => { if (a === b) return null; const x = T_.itthasala(T, a, b); return x && x.kind ? x : null; }, IS = (a, b) => { if (a === b) return null; const x = T_.itthasala(T, a, b); return x && x.isharafa ? x : null; };
    const orbD = (b, d) => Math.abs(g(b).deg - d) <= T_.DIPTA[b];
    const touchP = (s, d, f, hostile) => P7.filter(b => f(b) && (sg(b) === s || ((hostile ? T_.aspect(sg(b), s) === 'shatru' : T_.aspect(sg(b), s)) && orbD(b, d))));
    const touchK = (k, f, hostile) => touchP(sg(k), g(k).deg, b => b !== k && f(b), hostile), withM = k => P7.some(b => MAL.includes(b) && b !== k && sg(b) === sg(k));
    const kt = k => [1, 4, 7, 10, 5, 9].includes(H(k)), offs = Object.keys(r.roles), deb = k => DEB[k] === sg(k);
    const enemySign = k => { const l = LORD[sg(k)]; return l !== k && T_.aspect(sg(l), sg(k)) === 'shatru' && sg(l) !== sg(k); };
    const ar = [], bh = [], A = (pol, name, phala, src, sens = true) => ar.push({ pol, name, phala, src: [].concat(src), sensitive: sens }), G = (pol, name, phala, src) => bh.push({ pol, name, phala, src: [].concat(src), sensitive: false });
    // ch. 8
    { const a = H(L1) === 8 ? L1 : H(L8) === 1 ? L8 : null; if (a && touchK(a, b => b === 'ma').length) A(-1, `${a === L1 ? 'লগ্নেশ অষ্টমে' : 'অষ্টমেশ লগ্নে'}, মঙ্গলের দৃষ্টিতে`, 'অস্ত্রাঘাত, বিপদ, মৃত্যুভয়।', 'tn 8.1'); if (asta('me') && asta('ju')) A(-1, 'বুধ ও বৃহস্পতি দুজনেই অস্ত', 'অস্ত্রাঘাত, বিপদ, মৃত্যুভয়।', 'tn 8.1'); }
    if ([12, 8, 4].includes(H(L1)) && [12, 8, 4].includes(H(L8)) && sg(L1) === mun.rashi && sg(L8) === mun.rashi) A(-1, 'বর্ষলগ্নেশ ও অষ্টমেশ মুন্থাসহ ১২/৮/৪-এ', 'সেই গ্রহের ধাতুকোপে মৃত্যুভয়।', 'tn 8.2');
    if (weak(NL1) && asta(L8)) A(-1, 'জন্মলগ্নেশ নির্বল, অষ্টমেশ অস্ত', 'মৃত্যুভয়, কুষ্ঠ, চুলকানি, আপদ।', 'tn 8.3');
    if (asta(mun.lord) && asta(L1) && touchK(L1, b => b === 'sa').length) A(-1, 'মুন্থেশ ও লগ্নেশ অস্ত, শনির দৃষ্টিতে', 'সর্বনাশ, কষ্ট, মানসিক ব্যথা, রোগভয়।', 'tn 8.4');
    if (P7.some(b => MAL.includes(b) && IS(vp, b)) && MAL.includes(NL1)) A(-1, 'বর্ষেশের পাপের সঙ্গে ঈশরাফ, জন্মলগ্নেশ পাপগ্রহ', 'শুভের কম্বূল থাকলেও বিপদ ও মৃত্যুভয়।', 'tn 8.5');
    if (MAL.every(strong) && ['me', 'ju', 've'].every(weak) && ['me', 'ju', 've'].some(k => [6, 8].includes(H(k)))) A(-1, 'পাপগ্রহ বলী, শুভগ্রহ নির্বল ও ৬/৮-এ', 'আধি-ব্যাধি, ভয়, কলহ, হানি, বিপদ।', 'tn 8.6');
    if (deb('ve') && (() => { const nv = g('ju').vargas[9], l = LORD[nv]; return l !== 'ju' && T_.aspect(sg(l), sg('ju')) === 'shatru'; })()) A(-1, 'শুক্র নীচে, বৃহস্পতি শত্রুর নবাংশে', 'লেশমাত্র সুখ নেই।', 'tn 8.7', false);
    if (H(L1) === 8 || H(L8) === 1) A(-1, H(L1) === 8 ? 'লগ্নেশ অষ্টমে' : 'অষ্টমেশ লগ্নে', 'মৃত্যুভয়।', 'tn 8.7');
    if (weak(lord(9)) && weak(lord(2)) && P7.some(k => MAL.includes(k) && H(k) === 1)) A(-1, 'নবমেশ ও ধনেশ নির্বল, লগ্নে পাপ', 'দীর্ঘদিনের সঞ্চিত সম্পত্তি নষ্ট হয়।', 'tn 8.8', false);
    if (deb('mo') && ['me', 'ju', 've'].some(asta)) A(-1, 'চন্দ্র নীচে, শুভগ্রহ অস্ত', 'স্বজনবিয়োগ, শরীরপীড়া, রোগ ও ব্যথার ভয়, মৃত্যুভয়।', 'tn 8.9');
    if (L === (NL + 7) % 12 || L === (n('mo').rashi + 7) % 12) { const pm = touchP(L, T.lagna.deg, b => MAL.includes(b)).length; A(-1, `বর্ষলগ্ন ${L === (NL + 7) % 12 ? 'জন্মলগ্ন' : 'জন্মরাশি'} থেকে অষ্টম`, pm ? 'কষ্ট, মহারোগ; পাপের যোগ-দৃষ্টিতে মৃত্যুভয়।' : 'কষ্ট, মহারোগের ভয়।', 'tn 8.10'); }
    { const m8 = P7.filter(k => MAL.includes(k) && (n(k).rashi - NL + 12) % 12 + 1 === 8 && H(k) === 1); if (m8.length) A(-1, 'জন্মের অষ্টমস্থ পাপ বর্ষলগ্নে', 'রোগ ও মনোব্যথা।', 'tn 8.11'); if (B.mo.total < 2.5 && B[L1].total < 2.5) A(-1, 'চন্দ্র ও বর্ষলগ্নেশ নষ্টবল', 'মৃত্যুভয়।', 'tn 8.11'); }
    { const two = [...new Set([NL1, L1])]; if (two.every(k => withM(k) && [6, 8, 12].includes(H(k)))) A(-1, 'জন্ম ও বর্ষ লগ্নেশ পাপযুক্ত হয়ে ৬/৮/১২-এ', two.every(asta) && !two.some(k => touchK(k, b => BEN.includes(b)).length) ? 'অস্ত ও শুভদৃষ্টিহীন — মৃত্যুভয়।' : 'রোগ ও মনোব্যথা।', 'tn 8.12'); }
    if (sg(NL1) === sg(vp) && sg(vp) === mun.rashi && [12, 4, 8, 6].includes(H(vp))) A(-1, 'জন্মলগ্নেশ, বর্ষেশ, মুন্থা এক রাশিতে ১২/৪/৮/৬-এ', touchK(vp, b => MAL.includes(b), true).length ? 'পাপের ক্ষুতদৃষ্টিতে — নিশ্চয় মৃত্যুভয়।' : 'মৃত্যুভয়।', 'tn 8.13');
    if (H('mo') === 12 && sg('sa') === sg('mo') && P7.some(k => BEN.includes(k) && k !== 'mo' && H(k) === 6)) A(-1, 'শনিযুক্ত চন্দ্র দ্বাদশে, শুভ ষষ্ঠে', 'ধননাশ।', 'tn 8.14', false);
    if (P7.some(b => MAL.includes(b) && IS('mo', b)) && !touchK('mo', b => BEN.includes(b)).length) A(-1, 'চন্দ্রের পাপের সঙ্গে ঈশরাফ, শুভদৃষ্টি নেই', 'চিত্তবৈকল্য।', 'tn 8.14');
    if (asta('mo') && [6, 12, 8, 4].includes(H('mo'))) A(touchK('mo', b => b === 'ju').length ? 0 : -1, 'চন্দ্র রবির মণ্ডলে (অস্ত) ৬/১২/৮/৪-এ', touchK('mo', b => b === 'ju').length ? 'ত্রিদোষজ রোগ — বৃহস্পতির দৃষ্টিতে হয় না।' : 'ত্রিদোষজ রোগ।', 'tn 8.15');
    { const hl = T_.haddaLord(T.lagna.lon), two = [...new Set([hl, L1])]; if (two.every(k => [7, 8, 12].includes(H(k)) && withM(k))) A(two.some(k => touchK(k, b => BEN.includes(b)).length) ? 0 : -1, 'বর্ষলগ্নের হদ্দেশ ও লগ্নেশ পাপযুক্ত হয়ে ৭/৮/১২-এ', two.some(k => touchK(k, b => BEN.includes(b)).length) ? 'শুভদৃষ্টিতে শুভ।' : 'নিজের দশায় মৃত্যুভয়।', 'tn 8.16'); }
    { const hem = s => P7.some(k => sg(k) === (s + 11) % 12 && g(k).speed > 0) && P7.some(k => sg(k) === (s + 1) % 12 && g(k).speed < 0);
      if (hem(L)) A(-1, 'বর্ষলগ্ন থেকে দ্বাদশে মার্গী, দ্বিতীয়ে বক্রী গ্রহ', 'রোগ।', 'tn 8.17'); const w = [...new Set([vp, L1, NL1])].filter(k => hem(sg(k))); if (w.length) A(-1, 'বর্ষেশ/লগ্নেশ/জন্মলগ্নেশ থেকে দ্বাদশে মার্গী, দ্বিতীয়ে বক্রী', 'বন্ধনের যোগ।', 'tn 8.17'); }
    { const tp = (r.day ? Varsha().TRI_D : Varsha().TRI_N)[L]; if (deb(tp) && touchK(tp, b => MAL.includes(b)).length) A(-1, 'ত্রিরাশিপতি নীচে, পাপদৃষ্ট', 'কাজ নষ্ট হয়।', 'tn 8.18', false);
      if ([mun.lord, vp].every(k => enemySign(k) || asta(k))) A(-1, 'মুন্থেশ ও বর্ষেশ শত্রুরাশিতে বা অস্ত', 'রোগ ও বিপদ।', 'tn 8.18'); }
    if ([12, 6, 8, 4, 7].includes(H('mo'))) { const m = touchK('mo', b => MAL.includes(b)), b_ = touchK('mo', b => BEN.includes(b)), ju = touchK('mo', b => b === 'ju').filter(b => T_.aspect(sg(b), sg('mo')) === 'mitra');
      if (ju.length) G(1, 'চন্দ্র ১২/৬/৮/৪/৭-এ, বৃহস্পতির মিত্রদৃষ্টিতে', 'শুভ ফল।', 'tn 8.19');
      else if (m.length && !b_.length) { const parts = []; if (m.includes('ma')) parts.push('আগুন বা অস্ত্রের ভয়'); if (m.includes('sa')) parts.push('শত্রুভয়, বায়ুরোগ'); if (m.includes('su')) parts.push('দারিদ্র্য'); A(-1, 'চন্দ্র ১২/৬/৮/৪/৭-এ, পাপদৃষ্ট, শুভদৃষ্টিহীন', `অরিষ্ট বা মৃত্যুভয়${parts.length ? '; ' + parts.join('; ') : ''}।`, 'tn 8.19'); } }
    { const ms = P7.filter(b => MAL.includes(b) && sg(b) === mun.rashi), sat = touchP(mun.rashi, mun.lon % 30, b => b === 'sa').length; if (ms.length >= 2 || (sat && !P7.some(b => MAL.includes(b) && b !== 'sa' && sg(b) === mun.rashi))) A(-1, ms.length >= 2 ? 'মুন্থায় দুই পাপগ্রহ' : 'মুন্থায় শনির যোগ-দৃষ্টি', 'মানসিক ব্যথা ও রোগ।', 'tn 8.20');
      const jh = (mun.rashi - n('mo').rashi + 12) % 12 + 1; if ([12, 4, 6, 8, 7].includes(jh) && mun.house === 8 && touchP(mun.rashi, mun.lon % 30, b => MAL.includes(b)).length) A(-1, 'মুন্থা জন্মরাশি থেকে ১২/৪/৬/৮/৭-এ, বর্ষলগ্ন থেকে অষ্টমে, পাপযুক্ত-দৃষ্ট', 'মৃত্যুভয়।', 'tn 8.20'); }
    // ch. 9: the cancelling and the good yogas
    if ((strong(L1) && touchK(L1, b => BEN.includes(b)).length) || kt(L1)) G(1, strong(L1) && touchK(L1, b => BEN.includes(b)).length ? 'বলী লগ্নেশ শুভযুক্ত-দৃষ্ট' : 'লগ্নেশ কেন্দ্র-ত্রিকোণে', 'সব অরিষ্টের নাশ; সুখ ও ধন।', 'tn 9.1');
    if (kt('ju') && !touchK('ju', b => MAL.includes(b)).length && touchK('ju', b => BEN.includes(b)).length) G(1, 'বৃহস্পতি কেন্দ্র-ত্রিকোণে, পাপদৃষ্টিহীন, শুভদৃষ্ট', 'লগ্ন, চন্দ্র, মুন্থার অরিষ্ট নাশ; ধন ও সুখ।', 'tn 9.2');
    if (touchP((L + 3) % 12, T.lagna.deg, b => b === lord(4)).length && touchP((L + 3) % 12, T.lagna.deg, b => BEN.includes(b)).length) G(1, 'সুখভাব নিজের পতি ও শুভের যোগ-দৃষ্টিতে', 'সুখ, যশ, অর্থ।', 'tn 9.3');
    if (NL1 === 'ju' && [1, 2, 3, 4].includes(H('ju'))) G(1, 'জন্মলগ্নেশ বৃহস্পতি ১/২/৩/৪-এ', 'সুখ ও অর্থ।', 'tn 9.3');
    if (H(lord(7)) === 1 && H('ju') === 1 && !touchK('ju', b => MAL.includes(b)).length) G(1, 'সপ্তমেশ ও বৃহস্পতি লগ্নে, পাপদৃষ্টিহীন', 'নিজের দশায় অরিষ্টনাশ, সুখ, রাজানুগ্রহ।', 'tn 9.4');
    if ([lord(9), lord(2)].every(k => strong(k) && H(k) === 1 && !touchK(k, b => MAL.includes(b)).length)) G(1, 'বলী নবমেশ ও ধনেশ লগ্নে, পাপদৃষ্টিহীন', 'রাজ্য, হাতি-ঘোড়া-বস্ত্র-রত্ন, অরিষ্টনাশ, অতুল যশ।', 'tn 9.5');
    if (MAL.every(k => [3, 6, 11].includes(H(k))) && ['me', 'ju', 've'].every(k => kt(k))) G(1, 'পাপ ৩/৬/১১-এ, শুভ কেন্দ্র-ত্রিকোণে', 'রত্ন, বস্ত্র, সোনা, যশ, সুখ; অরিষ্টনাশ; শরীরপুষ্টি।', 'tn 9.6');
    { const w = [...new Set([mun.lord, L1, NL1])].filter(k => strong(k) && [1, 4, 7, 10, 5, 9, 11, 2].includes(H(k))); if (w.length) G(1, 'বলী মুন্থেশ/বর্ষলগ্নেশ/জন্মলগ্নেশ কেন্দ্র, ত্রিকোণ, লাভ বা ধনে', 'সুখ, অর্থ, সোনা, বস্ত্রলাভ।', 'tn 9.7', w.map(k => GN[k]).join(', ')); }
    { const u = ['sa', 've', 'ju'].filter(k => UCCA[k] === sg(k) && P7.some(b => BEN.includes(b) && IT(k, b))); if (u.length) G(1, 'উচ্চস্থ শনি/শুক্র/বৃহস্পতির শুভের সঙ্গে ইত্থশাল', 'যবনদের থেকে ধনপ্রাপ্তি।', 'tn 9.8'); if (strong('ma') && H('ma') === 2) G(1, 'বলী মঙ্গল ধনভাবে', 'যশ, অর্থ, তেজ, অনায়াসে সুখ।', 'tn 9.8'); }
    if (['su', 'ju', 've'].filter(k => ['su', 'ju', 've'].some(o => o !== k && IT(k, o))).length >= 2) G(1, 'রবি, বৃহস্পতি, শুক্রে পরস্পর ইত্থশাল', 'রাজ্য, যশ, সুখ, অর্থ।', 'tn 9.9');
    if (['su', 'ma'].every(k => [3, 6, 10, 11].includes((sg(k) - mun.rashi + 12) % 12 + 1))) G(1, 'মুন্থা থেকে উপচয়ে রবি ও মঙ্গল', 'সুযশ ও কল্যাণ।', 'tn 9.9');
    if (['ve', 'me', 'mo'].every(k => T_.haddaLord(g(k).lon) === k) && MAL.every(k => [3, 11].includes(H(k)))) G(1, 'শুক্র-বুধ-চন্দ্র নিজ হদ্দায়, পাপ ৩/১১-এ', 'নিজের বাহুবলে সোনা, সুখ, কীর্তি।', 'tn 9.10');
    if ((IS('me', 've') || IS('ve', 'me')) && H('ju') === 3) G(1, 'বুধ-শুক্রে ঈশরাফ, বৃহস্পতি তৃতীয়ে', 'রাজ্য, যশ, সোনা, মুক্তা, প্রবাল লাভ।', 'tn 9.11');
    if (vp === 'ma' && T_.aspect(sg(LORD[sg('ma')]), sg('ma')) === 'mitra' && P7.some(b => b !== 'ma' && (LORD[sg(b)] === b || UCCA[b] === sg(b)) && IT('ma', b))) G(1, 'মঙ্গল বর্ষেশ মিত্রগৃহে, স্বগৃহ/উচ্চস্থের সঙ্গে ইত্থশাল', 'হাতি, ঘোড়া, সোনা, বস্ত্র, ভূমিলাভ।', 'tn 9.12');
    if (offs.some(k => touchK(k, b => MAL.includes(b)).length || deb(k) || asta(k)) && ['me', 'ju', 've'].every(weak)) G(-1, 'অধিকারীরা পাপযুক্ত-দৃষ্ট/নীচ/অস্ত, শুভগ্রহ সব নির্বল', 'রাজযোগের ভঙ্গ; ধন ও সুখের ক্ষয়।', 'tn 9.14');
    return { arishta: ar, bhanga: bh };
  }
  const Varsha = () => root.Varsha || require('./varsha.js');
  const api = { evaluate, arishta, BH };
  root.VarshaBhava = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
