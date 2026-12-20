// Aniṣṭa — misfortune, disease and bodily defects (Bṛhajjātaka 23, Bhāvaprakāśa 6), all hidden by default;
// and the natal results of the aṣṭakavarga (Bṛhatparāśara 32 and 45.s6, Bṛhajjātaka 9.8, Laghujātaka 11.15).
// Not encoded: Bhāvaprakāśa 6.2–3, 6.6 (conduct), BJ 23.16's drekkāṇa figures, the piṇḍa/nakṣatra timing of deaths (BPHS 32.7–25,
// 45–54, 60–66; 45.s6.6–44) — they belong to transit and āyu, which come later.
(function (root) {
  const R = root.Rules || (typeof require !== 'undefined' && require('./rules.js'));
  const B16 = root.Bhava16 || (typeof require !== 'undefined' && require('./bhava16.js'));
  const V = root.Vichara || (typeof require !== 'undefined' && require('./vichara.js'));
  const D = root.Drishti || (typeof require !== 'undefined' && require('./drishti.js'));
  const { LORD, UCCA, NAT } = V;
  const GN = R.GN, RN = R.RN;
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], P9 = [...P7, 'ra', 'ke'];
  const bn = x => String(x).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const KK = [1, 4, 7, 10];
  const ORDL = ['', 'লগ্ন', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ', 'পঞ্চম', 'ষষ্ঠ', 'সপ্তম', 'অষ্টম', 'নবম', 'দশম', 'একাদশ', 'দ্বাদশ'];

  const LORD6 = ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'];
  // [source, condition, result] — every one sensitive
  const ANI = [
    ['bj 23.1', x => x.sg(1) === 5 && x.h('su') === 1 && x.sign('sa') === 11, 'কন্যা লগ্নে সূর্য, মীনে শনি — দাম্পত্যসঙ্গীর অরিষ্ট।'],
    ['bj 23.1', x => x.h('ma') === 5, 'পঞ্চমে মঙ্গল — সন্তান-অরিষ্ট।'],
    ['bj 23.2', x => (P9.some(k => x.mal(k) && [4, 8].includes((x.sign(k) - x.sign('ve') + 12) % 12 + 1)) || (P9.some(k => x.mal(k) && x.sign(k) === (x.sign('ve') + 11) % 12) && P9.some(k => x.mal(k) && x.sign(k) === (x.sign('ve') + 1) % 12))) && !x.withBen('ve') && !x.aspBen('ve'), 'শুক্র থেকে ৪/৮-এ পাপ বা শুক্র পাপমধ্যে, শুভসম্বন্ধ নেই — স্ত্রীর দুর্ঘটনার আশঙ্কা।'],
    ['bj 23.3', x => (x.h('mo') === 12 && x.h('su') === 6) || (x.h('mo') === 6 && x.h('su') === 12), 'চন্দ্র-সূর্য দ্বাদশ ও ষষ্ঠে — জাতক ও স্ত্রীর এক চোখে দোষ।'],
    ['bj 23.3', x => (x.h('ve') === 7 && x.h('su') === 7) || (x.in_('ve', 5, 9) && x.in_('su', 5, 9)), 'সপ্তমে বা নবম-পঞ্চমে শুক্র-সূর্য — স্ত্রীর অঙ্গে খুঁত।'],
    ['bj 23.4', x => [12, 7, 1].every(n => x.hMal(n)) && x.h('mo') === 5 && x.mal('mo'), 'দ্বাদশ, সপ্তম, লগ্নে পাপ, পঞ্চমে ক্ষীণ চন্দ্র — স্ত্রী-পুত্রে অভাব।'],
    ['bj 23.5', x => x.h('ve') === 7 && x.h('mo') === 7, 'সপ্তমে শুক্র-চন্দ্র — স্ত্রী বা পুত্রে অভাব।'],
    ['bj 23.6', x => ['mo', 've'].every(k => x.in_(k, 10, 7, 4)) && P9.some(k => x.mal(k) && x.in_(k, 10, 7, 4)), '১০/৭/৪-এ চন্দ্র, শুক্র ও পাপ — বংশধারায় ছেদ।'],
    ['bj 23.6', x => x.h('su') === 7 && x.h('mo') === 7 && x.asp('sa', 'mo'), 'সপ্তমে সূর্য-চন্দ্র শনিদৃষ্ট — হীন অবস্থা।'],
    ['bj 23.7', x => x.h('ve') === 7 && x.h('ma') === 7 && x.aspMal('ve'), 'সপ্তমে পাপদৃষ্ট শুক্র-মঙ্গল — গুপ্তাঙ্গের রোগ।'],
    ['bj 23.7', x => [3, 7].includes(x.nav('mo')) && x.withMal('mo'), 'চন্দ্র কর্কট/বৃশ্চিক নবাংশে পাপযুক্ত — গুহ্যরোগ।'],
    ['bj 23.7', x => x.hMal(12) && x.hMal(2) && x.h('mo') === 1 && x.h('su') === 7, 'দ্বাদশ-দ্বিতীয়ে পাপ, লগ্নে চন্দ্র, সপ্তমে সূর্য — শ্বিত্র (ধবল)।'],
    ['bj 23.7', x => x.h('mo') === 10 && x.h('ma') === 7 && x.fromH('sa', x.sign('su'), 2), 'দশমে চন্দ্র, সপ্তমে মঙ্গল, সূর্যের দ্বিতীয়ে শনি — অঙ্গবৈকল্য।'],
    ['bj 23.8', x => P9.some(k => x.mal(k) && x.sign(k) === (x.sign('mo') + 11) % 12) && P9.some(k => x.mal(k) && x.sign(k) === (x.sign('mo') + 1) % 12) && x.sign('su') === 9, 'চন্দ্র পাপমধ্যে, মকরে সূর্য — শ্বাস, ক্ষয়, প্লীহা, গুল্ম প্রভৃতি রোগ।'],
    ['bj 23.8', x => x.conj('su', 'mo'), 'সূর্য-চন্দ্র এক রাশিতে — কৃশতা।'],
    ['bj 23.9', x => ([0, 11, 3, 9].includes(x.sign('mo')) || x.nav('mo') === 0) && (x.ya('sa', 'mo') && x.ya('ma', 'mo')), 'চন্দ্র মেষ/মীন/কর্কট/মকরে বা মেষ নবাংশে শনি-মঙ্গলের সম্বন্ধে — চর্মরোগ (শ্লোকে কুষ্ঠ)।'],
    ['bj 23.10', x => ['su', 'mo', 'ma', 'sa'].every(k => x.in_(k, 8, 6, 2, 12)), 'সূর্য, চন্দ্র, মঙ্গল, শনি ৮/৬/২/১২-এ — দৃষ্টিহানি (বলী গ্রহের ধাতুদোষে)।'],
    ['bj 23.11', x => [9, 11, 3, 5].every(n => x.hMal(n)) && ![9, 11, 3, 5].some(n => x.hAspBen(n)), '৯, ১১, ৩, ৫-এ শুভদৃষ্টিহীন পাপ — শ্রবণহানি।'],
    ['bj 23.12', x => x.h('mo') === 1 && (x.conj('mo', 'ra') || x.mal('mo')) && [5, 9].some(n => x.hMal(n)), 'লগ্নে রাহুযুক্ত/ক্ষীণ চন্দ্র, ত্রিকোণে পাপ — মানসিক বিকার।'],
    ['bj 23.13', x => x.h('sa') === 7 && x.h('ju') === 1, 'সপ্তমে শনি, লগ্নে বৃহস্পতি — বাতরোগ।'],
    ['bj 23.13', x => (x.h('ma') === 7 && x.h('ju') === 1) || (x.h('sa') === 1 && x.in_('ma', 9, 5, 7)) || (x.h('mo') === 12 && x.mal('mo') && x.h('sa') === 12), 'সপ্তমে মঙ্গল-লগ্নে বৃহস্পতি, বা লগ্নে শনি-ত্রিকোণে মঙ্গল, বা দ্বাদশে শনি-ক্ষীণচন্দ্র — উন্মাদ-প্রবণতা।'],
    ['bj 23.15', x => [1, 0, 8].includes(x.sg(1)) && x.hAspMal(1), 'বৃষ/মেষ/ধনু লগ্ন পাপদৃষ্ট — দাঁতের বিকৃতি।'],
    ['bj 23.15', x => x.in_('su', 9, 5) && x.aspMal('su'), 'নবম/পঞ্চমে পাপদৃষ্ট সূর্য — দুর্বল চোখ।'],
    ['bj 23.17', x => x.conj('mo', 'sa') && x.asp('ma', 'mo'), 'শনিযুক্ত চন্দ্র মঙ্গলদৃষ্ট — রুক্ষভাষা, অপস্মার বা ক্ষয়ের যোগ।'],
    ['bj 23.17', x => ['su', 'sa', 'ma'].every(k => x.h(k) === 10) && !x.hAspBen(10), 'দশমে সূর্য-শনি-মঙ্গল শুভদৃষ্টিহীন — পরের অধীনে কাজ।'],
    // Bhāvaprakāśa 6
    ['bhp 6.2', x => [x.Lr(9), x.Lr(6), x.Lr(8)].every(k => x.withMal(k) || x.aspMal(k)), 'নবম, ষষ্ঠ ও অষ্টমের পতি পাপযুক্ত/দৃষ্ট — শ্লোকে ভার্যা পরপুরুষগামিনী বলা।'],
    ['bhp 6.3', x => { const l = LORD6[x.sign('ve')]; return l !== 've' && x.g[l] && x.g[l].vakri; }, 'শুক্র বক্রী গ্রহের রাশিতে — রতিতে স্ত্রীকে সন্তুষ্ট করতে পারে না।'],
    ['bhp 6.3', x => x.h('ve') === 7 && x.h(x.Lr(1)) === 1 && x.own(x.Lr(1)), 'স্বরাশিস্থ লগ্নেশ সপ্তমের শুক্রকে দেখে — শুক্রাল্পতা যোগ।'],
    ['bhp 6.6', x => x.conj('ve', 'me') && [10, 8, 7].includes(x.h('ve')), 'শুক্র-বুধ ১০/৮/৭-এ — লম্পট।'],
    ['bhp 6.6', x => [[10, 7], [7, 10], [10, 4], [4, 10]].some(([a, b]) => x.h('ma') === a && x.h('ve') === b), 'মঙ্গল-শুক্র দশম-সপ্তম বা দশম-চতুর্থে — বেশ্যাসক্ত।'],
    ['bhp 6.4', x => x.Lr(6) === 'su' && x.h('su') === 4 && x.withMal('su'), 'ষষ্ঠেশ সূর্য পাপযুক্ত চতুর্থে — হৃদ্‌রোগ।'],
    ['bhp 6.4', x => ['sa', 'ju'].includes(x.Lr(6)) && x.h(x.Lr(6)) === 4 && x.withMal(x.Lr(6)), 'ষষ্ঠেশ শনি/বৃহস্পতি পাপযুক্ত চতুর্থে — পিত্তরোগ।'],
    ['bhp 6.5', x => (x.h('me') === 1 && x.h('sa') === 6 && x.h('su') === 6) || (['mo', 'ma'].some(k => x.h(k) === 1 && x.asp('me', k))), 'লগ্নে বুধ ও ষষ্ঠে শনি-সূর্য, বা লগ্নস্থ চন্দ্র/মঙ্গলে বুধের দৃষ্টি — বুদ্ধিতে জড়তা।'],
    ['bhp 6.7', x => [0, 1, 3, 8, 9].includes(x.sign('mo')) && x.h('sa') === 4 && x.asp('sa', 'mo') && x.sign(x.Lr(1)) === 0, 'পৃষ্ঠোদয়ে চন্দ্র চতুর্থস্থ শনির দৃষ্টিতে, লগ্নেশ মেষে — খর্বাকৃতি।'],
    ['bhp 6.8', x => x.h('mo') === 2 && x.conj('mo', 'sa') && [3, 7, 9, 10, 11].includes(x.sign('sa')) && x.h('su') === 1, 'জলরাশিতে শনি-চন্দ্র দ্বিতীয়ে, লগ্নে সূর্য — চর্মরোগ (দাদ)।'],
    ['bhp 6.9', x => (x.Lr(6) === 'mo' && (x.withMal('mo') || x.aspMal('mo')) && !x.withBen('mo') && !x.aspBen('mo')) || ([x.Lr(7), x.Lr(1)].includes('mo') && x.aspMal('mo')), 'ষষ্ঠেশ (বা লগ্নেশ/সপ্তমেশ) চন্দ্র পাপসম্বন্ধে — প্লীহা-যকৃতের রোগ।'],
    ['bhp 6.10', x => x.h('sa') === 1 && x.aspMal('sa'), 'লগ্নে পাপদৃষ্ট শনি — প্লীহা বা বাতগুল্ম।'],
    ['bhp 6.11', x => KK.every(n => x.hMal(n)) || (x.conj('su', 'mo') && x.in_('su', KK)), 'কেন্দ্রে পাপ, বা কেন্দ্রে সূর্য-চন্দ্র একত্রে — অঙ্গবৈকল্য।'],
    ['bhp 6.11', x => x.h('ve') === 1 && x.asp('sa', 've'), 'লগ্নস্থ শুক্রে শনির দৃষ্টি — খঞ্জতা।'],
    ['bhp 6.12', x => x.h('ve') === 4 && ['ma', 'sa', 'me'].some(k => x.asp('ju', k)), 'চতুর্থে শুক্র, বৃহস্পতিদৃষ্ট মঙ্গল/শনি/বুধ — হাত, কোমর বা পায়ে ব্যাধি।'],
    ['bhp 6.13', x => [x.Lr(9), x.Lr(8)].every(l => x.withMal(l) && P9.some(k => x.mal(k) && (x.sign(l) - x.sign(k) + 12) % 12 + 1 === 4)), 'নবমেশ-অষ্টমেশ পাপযুক্ত, পাপ থেকে চতুর্থে — জঙ্ঘায় বাতরোগ।'],
    ['bhp 6.14', x => (x.h('su') === 6 && ['ra', 'ma', 'sa'].every(k => x.h(k) === 6)) || (x.h('sa') === 12 && x.h(x.Lr(6)) === 12 && x.aspMal('sa')), 'ষষ্ঠে সূর্য-রাহু-মঙ্গল-শনি, বা দ্বাদশে শনি-ষষ্ঠেশ পাপদৃষ্ট — চলনশক্তিতে বাধা।'],
    ['bhp 6.15', x => ['mo', 'su', 'sa'].every(k => x.in_(k, 6, 8)), 'ষষ্ঠ/অষ্টমে চন্দ্র-সূর্য-শনি — হাতে পীড়া।'],
    ['bhp 6.15', x => x.sign('mo') === 4 && x.sign('ma') === 10, 'সিংহে চন্দ্র, কুম্ভে মঙ্গল — এক চোখে দোষ।'],
    ['bhp 6.16', x => x.sign('su') === 3 && x.sign('ma') === 9 && [0, 4, 7, 9].includes(x.sign(x.Lr(9))), 'কর্কটে সূর্য, মকরে মঙ্গল, নবমেশ মেষ/সিংহ/বৃশ্চিক/মকরে — এক চোখে দোষ।'],
    ['bhp 6.17', x => x.h('ve') === 8 && x.conj('ve', 'ma'), 'অষ্টমে শুক্র-মঙ্গল — অণ্ডবৃদ্ধির যোগ।'],
    ['bhp 6.18-20', x => (x.sign('mo') % 2 === 1 && x.sign('su') % 2 === 0 && x.asp('mo', 'su') && x.asp('su', 'mo')) || (x.sign('me') % 2 === 1 && x.sign('sa') % 2 === 0 && x.asp('me', 'sa') && x.asp('sa', 'me')) || (x.sg(1) === 5 && [9, 10].includes(x.sign('ve')) && x.asp('me', 've') && x.asp('sa', 've')), 'বিষম-সম রাশিতে সূর্য-চন্দ্র বা বুধ-শনি পরস্পর দৃষ্ট, বা কন্যা লগ্নে শনিক্ষেত্রে শুক্র বুধ-শনিদৃষ্ট — প্রজননশক্তির দুর্বলতা।'],
  ];

  // sarvāṣṭaka result for the month the Sun spends in a sign of that many rekhās (45.s6.61–81)
  const MONTH = [[7, 61], [8, 62], [9, 63], [10, 64], [11, 65], [12, 66], [13, 67], [14, 68], [16, 69], [18, 70], [20, 71], [22, 72], [23, 73], [25, 74], [27, 75], [28, 76], [29, 77], [33, 78], [36, 79], [39, 80], [99, 81]];
  const SENS_M = [61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 72, 74];

  function evaluate(ch, c, av8) {
    c = c || R.context(ch);
    const x = B16.helpers(ch, c); x._c = c; x.g.la = ch.lagna;
    const ani = [], errors = [];
    for (const [src, cond, t] of ANI) {
      let hit = false; try { hit = !!cond(x); } catch (e) { errors.push(src + ': ' + e.message); }
      if (hit) { const [name, ph] = t.split(' — '); ani.push({ name, phala: ph, src: [src], sensitive: true }); }
    }
    // ---- aṣṭakavarga ----
    const A = av8 || V.ashtakavarga(ch.grahas, ch.lagna.rashi);
    const L = ch.lagna.rashi, sarva = A.sarva;
    const S = n => sarva[(L + n - 1) % 12];
    const ak = [];
    const grade = v => v > 30 ? 'উত্তম' : v >= 26 ? 'মধ্যম' : 'নিকৃষ্ট';
    const rows = Array.from({ length: 12 }, (_, i) => ({ n: i + 1, sign: (L + i) % 12, v: S(i + 1), grade: grade(S(i + 1)) }));
    const good = rows.filter(r => r.v > 30), bad = rows.filter(r => r.v <= 25);
    ak.push({ name: `সর্বাষ্টক — মোট ${bn(sarva.reduce((a, b) => a + b, 0))} রেখা`, phala: `৩০-এর বেশি (উত্তম — দেহসুখ, ধন, যশ): ${good.length ? good.map(r => `${ORDL[r.n]} (${bn(r.v)})`).join(', ') : 'কোনো ভাব নয়'}। ২৫ বা কম (কষ্টদায়ক): ${bad.length ? bad.map(r => `${ORDL[r.n]} (${bn(r.v)})`).join(', ') : 'কোনো ভাব নয়'}।`,
      src: ['bphs 45.s6.47-48', 'bphs 45.s6.54-55'], note: 'বেশি রেখার রাশির দশায় ও সেখানে গোচরে শুভকর্ম প্রশস্ত (৩২.৫৫, ৪৫.৫৫–৫৬)।' });
    // 45.s6.49 / 32.58: 11th more than 10th, 12th less than 11th, lagna the most
    const c11 = S(11) > S(10), c12 = S(12) < S(11), cL = rows.every(r => r.n === 1 || S(1) >= r.v);
    ak.push({ name: `দশম ${bn(S(10))}, একাদশ ${bn(S(11))}, দ্বাদশ ${bn(S(12))}, লগ্ন ${bn(S(1))} রেখা`,
      phala: (c11 && c12 && cL) ? 'একাদশে দশমের চেয়ে বেশি, দ্বাদশে কম, লগ্নে সবচেয়ে বেশি — প্রচুর ভোগ-সম্পদ।' : `${c11 ? 'একাদশে দশমের চেয়ে বেশি — লাভ। ' : 'একাদশে দশমের চেয়ে কম — লাভে বাধা। '}${c12 ? 'দ্বাদশে কম — ব্যয় নিয়ন্ত্রিত।' : 'দ্বাদশে বেশি — ব্যয় বেশি।'}`,
      src: ['bphs 45.s6.49', 'bphs 32.58'], pol: (c11 ? 1 : -1) + (c12 ? 1 : -1) });
    // 45.s6.45–46: the three parts of life
    const part = sg => sg.reduce((a, s) => a + sarva[s], 0);
    const parts = [['বাল্য (মীন–মিথুন)', part([11, 0, 1, 2])], ['মধ্য (কর্কট–তুলা)', part([3, 4, 5, 6])], ['বার্ধক্য (বৃশ্চিক–কুম্ভ)', part([7, 8, 9, 10])]];
    const best = parts.slice().sort((a, b) => b[1] - a[1])[0];
    ak.push({ name: 'জীবনের তিন পর্বে রেখা', phala: parts.map(p => `${p[0]} ${bn(p[1])}`).join('; ') + `। ${best[0].split(' ')[0]} বয়সে সুখ-ধন বেশি।`, src: ['bphs 45.s6.45-46', 'bphs 32.63'] });
    // four directions (32.59)
    const dirs = [['পূর্ব', [1, 12, 11]], ['দক্ষিণ', [10, 9, 8]], ['পশ্চিম', [7, 6, 5]], ['উত্তর', [4, 3, 2]]].map(([n, hs]) => [n, hs.reduce((a, h) => a + S(h), 0)]);
    const bd = dirs.slice().sort((a, b) => b[1] - a[1]);
    ak.push({ name: 'চার দিকের ভাবে রেখা', phala: dirs.map(d => `${d[0]} ${bn(d[1])}`).join('; ') + `। ${bd[0][0]} দিক শুভ, ${bd[3][0]} দিকে হানি।`, src: ['bphs 32.59'] });
    // each graha in its own bhinnāṣṭaka (32.57; 45.s6.59–60)
    for (const k of P7) {
      const g = ch.grahas.find(y => y.key === k), r = A[k][g.rashi];
      const ph = r === 8 ? 'আট রেখা — যে ভাবে আছে তার পুষ্টি ও বলবৃদ্ধি।' : r >= 5 ? 'শুভ (৫–৭ রেখা)।' : r === 4 ? 'মিশ্র ফল (৪ রেখা)।' : r === 0 ? 'শূন্য রেখা — সে ভাবে রোগ, অপবাদ ও ভয়।' : 'কষ্টপ্রদ (চারের কম)।';
      ak.push({ group: 'bav', name: `${GN[k]} নিজ অষ্টকবর্গে ${bn(r)} রেখায় (${RN[g.rashi]}, ${ORDL[(g.rashi - L + 12) % 12 + 1]} ভাব)`, phala: ph, src: ['bphs 45.s6.59-60', 'bphs 32.57'], pol: r > 4 ? 1 : r < 4 ? -1 : 0 });
    }
    // Jupiter's 5th — number of children (45.s6.31–32), unless that sign is Jupiter's enemy's or debilitation
    { const j = ch.grahas.find(y => y.key === 'ju').rashi, s5 = (j + 4) % 12, r = A.ju[s5], en = NAT.ju[LORD[s5]] === 'E' || s5 === (UCCA.ju[0] + 6) % 12;
      ak.push({ name: `বৃহস্পতির অষ্টকবর্গে বৃহস্পতি থেকে পঞ্চমে (${RN[s5]}) ${bn(r)} রেখা`, phala: en ? 'সে রাশি বৃহস্পতির শত্রু বা নীচরাশি — এই সংখ্যা সন্তানসংখ্যা হিসেবে ধরা হয় না।' : `শ্লোকে: যত রেখা, তত সন্তান — ${bn(r)}।`, src: ['bphs 45.s6.31-32'] }); }
    // Sun's and Moon's empty signs — months and lunar days to avoid for new work (45.s6.18–19, 21–22)
    const z = k => A[k].map((v, s) => v === 0 ? s : -1).filter(s => s >= 0);
    const low = k => { const zz = z(k); if (zz.length) return `শূন্য রাশি ${zz.map(s => RN[s]).join(', ')}`; const m = Math.min(...A[k]); return `শূন্য রাশি নেই; সবচেয়ে কম (${bn(m)} রেখা): ${A[k].map((v, s) => v === m ? RN[s] : null).filter(Boolean).join(', ')}`; };
    ak.push({ name: 'শুভকাজ এড়ানোর সময়', phala: `সূর্যের অষ্টকবর্গে ${low('su')} — সূর্য সেখানে থাকার মাসে বিবাহ, ব্যবসা প্রভৃতি নতুন কাজ বর্জনীয়। চন্দ্রের অষ্টকবর্গে ${low('mo')} — চন্দ্র সেখানে থাকার দিনগুলিতে শুভকর্ম বর্জনীয়।`,
      src: ['bphs 45.s6.18-19', 'bphs 45.s6.21-22'] });
    // month by month (45.s6.61–81)
    const months = Array.from({ length: 12 }, (_, s) => { const v = sarva[s], m = MONTH.find(([max]) => v <= max); return { s, v, verse: v >= 7 ? m[1] : null }; });
    ak.push({ group: 'month', name: 'সূর্যের রাশিভেদে মাসের ফল (সর্বাষ্টকের রেখা)', phala: months.map(m => `${RN[m.s]} ${bn(m.v)}`).join(' · '),
      src: ['bphs 45.s6.61-81'], months, note: 'যে রাশিতে যত রেখা, সূর্য সেই রাশিতে থাকার মাসে সেই সংখ্যার শ্লোকোক্ত ফল ও শান্তি। মৃত্যুভয়-সংক্রান্ত শ্লোক আয়ু খুললে দেখা যায়।' });
    ak.push({ name: 'গোচরের সাধারণ নিয়ম', phala: 'গ্রহ যে রাশিতে নিজ অষ্টকবর্গে বেশি রেখা, সেখানে গোচরে বেশি শুভ ফল দেয়; উপচয়, মিত্রগৃহ বা উচ্চে থাকলে শুভ পুষ্ট, অপচয়-নীচ-শত্রুগৃহে অশুভ।', src: ['bj 9.8', 'lj 11.15'] });
    return { ani, ak, rows, months, A, errors, SENS_M };
  }

  const Anishta = { evaluate, ANI };
  root.Anishta = Anishta;
  if (typeof module !== 'undefined') module.exports = Anishta;
})(typeof window !== 'undefined' ? window : globalThis);
