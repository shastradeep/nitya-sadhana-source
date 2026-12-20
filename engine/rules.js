// Judgement rules (yoga and bhāva) with their source verses.
// Each rule: condition on the chart → result in Bengali + verse ids (src). Where the texts differ,
// every view is kept (alt). Results about lifespan, death, māraka and ariṣṭa go in the `ayu`
// field or the 'ayu' section, which the screen keeps hidden until asked.
// Source strings: 'bj 11.2', 'bj 11.2-4', 'lj 12.a5', 'bphs 11.37', 'bs 68.10-12'.
(function (root) {
  const V = root.Vichara || (typeof require !== 'undefined' && require('./vichara.js'));
  const { LORD, NAT } = V;
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'];
  const GN = { su: 'রবি', mo: 'চন্দ্র', ma: 'মঙ্গল', me: 'বুধ', ju: 'বৃহস্পতি', ve: 'শুক্র', sa: 'শনি', ra: 'রাহু', ke: 'কেতু' };
  const RN = ['মেষ', 'বৃষ', 'মিথুন', 'কর্কট', 'সিংহ', 'কন্যা', 'তুলা', 'বৃশ্চিক', 'ধনু', 'মকর', 'কুম্ভ', 'মীন'];
  const BN = n => String(n).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const ORD = ['', 'লগ্ন', 'দ্বিতীয়', 'তৃতীয়', 'চতুর্থ', 'পঞ্চম', 'ষষ্ঠ', 'সপ্তম', 'অষ্টম', 'নবম', 'দশম', 'একাদশ', 'দ্বাদশ'];
  const LN = n => n === 1 ? 'লগ্নেশ' : ORD[n] + 'েশ';
  const list = ks => ks.map(k => GN[k]).join(', ');
  const norm = x => ((x % 360) + 360) % 360;
  const KENDRA = [1, 4, 7, 10], KONA = [1, 5, 9], TRIKA = [6, 8, 12], UPACAYA = [3, 6, 10, 11];

  // ---- source ids ----
  const BOOK = { bj: 'bj', lj: 'lj', bphs: 'bphs', bs: 'bs', bhp: 'bhp', bhd: 'bhd', kjp: 'kjp', spa: 'spa', tn: 'tn', tb: 'tb', pbh: 'pbh', pm: 'pm', jk: 'jk', jp: 'jp', ukm: 'ukm', sv: 'sv', bm: 'bm', brr: 'brr', sc: 'sc', hs: 'hs', pc: 'pc', kb: 'kb', gpd: 'gpd', gsp: 'gsp', nj: 'nj', gj: 'gj', phd: 'phd', nsj: 'nsj', mm: 'mm', mc: 'mc', ps: 'ps' };
  const p2 = n => String(n).padStart(2, '0');
  function ids(s) {
    const m = /^(\w+) (\d+)\.(?:([a-z]\d*)\.?)?(\d+)([a-z])?(?:-(\d+))?$/.exec(s);
    if (!m || !BOOK[m[1]]) throw new Error('bad src ' + s);
    const out = [];
    for (let n = +m[4]; n <= +(m[6] || m[4]); n++) out.push(`${m[1]}.${p2(m[2])}.${m[3] ? m[3] + '.' : ''}${p2(n)}${m[5] || ''}`);
    return out;
  }

  // ---- chart context ----
  // Combustion arcs (kālāṃśa) are not given in these four texts; the usual siddhānta values are used.
  const KALA = { mo: 12, ma: 17, me: 14, ju: 11, ve: 10, sa: 15 }, KALA_VAKRI = { me: 12, ve: 8 };
  function context(ch) {
    const L = ch.lagna.rashi, g = {};
    for (const x of ch.grahas) g[x.key] = x;
    const sign = k => k === 'la' ? L : g[k].rashi;
    const H = (k, from = L) => (sign(k) - from + 12) % 12 + 1;            // house of k counted from a sign
    const hs = (s, from = L) => (s - from + 12) % 12 + 1;
    const lordOf = (n, from = L) => LORD[(from + n - 1) % 12];             // lord of the n-th house
    const inH = (n, from = L, set = P7) => set.filter(k => H(k, from) === n);
    const elong = norm(g.mo.lon - g.su.lon);
    const kshina = elong < 90 || elong > 270;                               // see note in the page
    const day = norm(g.su.lon - ch.lagna.lon) >= 180;                       // Sun above the horizon
    const sep = k => { const d = Math.abs(norm(g[k].lon - g.su.lon)); return Math.min(d, 360 - d); };
    const asta = k => KALA[k] !== undefined && k !== 'mo' && sep(k) <= ((g[k].vakri && KALA_VAKRI[k]) || KALA[k]);
    // Bṛhajjātaka 2.5 / Laghujātaka 2.4: kṣīṇa Moon, Sun, Saturn, Mars malefic; Mercury joined with them malefic
    const malefic = k => {
      if (k === 'su' || k === 'ma' || k === 'sa' || k === 'ra' || k === 'ke') return true;
      if (k === 'mo') return kshina;
      if (k === 'me') return ['su', 'ma', 'sa'].some(x => sign(x) === sign('me')) || (kshina && sign('mo') === sign('me'));
      return false;
    };
    const benefic = k => P7.includes(k) && !malefic(k);
    const dig = k => {
      const d = V.dignity(k, g[k].lon).map(x => x.k);
      const lord = LORD[sign(k)];
      const rel = lord === k ? 'sva' : (NAT[k] && NAT[k][lord]) || '';
      return { ucca: d.includes('ucca'), nica: d.includes('nica'), mt: d.includes('trikona'), sva: d.includes('sva'),
        friend: rel === 'F', neutral: rel === 'N', enemy: rel === 'E', deep: V.dignity(k, g[k].lon).some(x => x.deep && x.k === 'ucca') };
    };
    // Bṛhajjātaka 20.11: ucca 1, mūlatrikoṇa ¾, own ½, friend ¼, enemy "alpa", nīca or combust nothing.
    // A neutral's sign is not named in the verse; it is put between friend and enemy.
    const strength = k => {
      if (!P7.includes(k)) return null;
      const d = dig(k);
      if (asta(k) || d.nica) return 0;
      if (d.ucca) return 1; if (d.mt) return 0.75; if (d.sva) return 0.5;
      if (d.friend) return 0.25; if (d.neutral) return 0.2; return 0.125;
    };
    const strong = k => strength(k) >= 0.25;
    // full aspect on a sign (7th; Mars 4/8, Jupiter 5/9, Saturn 3/10 — Laghujātaka 2.13)
    const FULL = { sa: [3, 10], ju: [5, 9], ma: [4, 8] };
    const aspS = (k, s) => { if (!P7.includes(k)) return false; const h = hs(s, sign(k)); return h === 7 || (FULL[k] || []).includes(h); };
    const asp = (a, b) => aspS(a, sign(b));
    const conj = (a, b) => a !== b && sign(a) === sign(b);
    const cOrA = (a, b) => conj(a, b) || asp(a, b);
    // Bṛhatparāśara 20.11: four kinds of relation
    const rel = (a, b) => {
      if (a === b) return null;
      if (LORD[sign(a)] === b && LORD[sign(b)] === a) return 'বিনিময়';
      if (conj(a, b)) return 'একত্র';
      if (asp(a, b) && asp(b, a)) return 'পরস্পর দৃষ্টি';
      if ((LORD[sign(a)] === b && asp(a, b)) || (LORD[sign(b)] === a && asp(b, a))) return 'একের ঘরে থেকে দৃষ্টি';
      return null;
    };
    const vargottama = k => (k === 'la' ? ch.lagna : g[k]).vargas[9] === sign(k);
    const where = k => `${GN[k]} ${RN[sign(k)]}ে (${ORD[H(k)]}${H(k) === 1 ? '' : ' ভাবে'})`;
    return { ch, g, L, sign, H, hs, lordOf, inH, elong, kshina, day, asta, malefic, benefic, dig, strength, strong,
      aspS, asp, conj, cOrA, rel, vargottama, where, P7 };
  }

  // ---- result helpers ----
  const R = (o) => o;   // {key, name, why, phala, src[], alt[], note, ayu, sensitive}
  const sec = {};
  const add = (s, r) => (sec[s] = sec[s] || []).push(r);

  // ===== Pañcamahāpuruṣa — Bṛhatsaṃhitā 68 =====
  const MP = {
    ju: { name: 'হংস', res: 'bs 68.24-25', phala: 'প্রশস্ত পুরুষ; রক্তাভ পুষ্ট গাল, উঁচু নাক, গোল মাথা, জলে প্রীতি। খস, শূরসেন, গান্ধার ও গঙ্গা-যমুনার মধ্যদেশ ভোগ করে।', ayu: 'bs 68.26' },
    sa: { name: 'শশ', res: 'bs 68.20-22', phala: 'প্রশস্ত পুরুষ; দ্রুতগামী, বিদ্যা, ধাতু ও বাণিজ্যে নিপুণ, পরের ছিদ্রজ্ঞ; সীমান্তের অধিপতি বা মাণ্ডলিক রাজা।', ayu: 'bs 68.23' },
    ma: { name: 'রুচক', res: 'bs 68.27-29', phala: 'প্রশস্ত পুরুষ; শূর, ক্রূর, শ্রেষ্ঠ মন্ত্রী, ব্যায়ামী, গুরু-ব্রাহ্মণ-দেবভক্ত; বিন্ধ্য, সহ্য ও উজ্জয়িনী অঞ্চল ভোগ করে।', ayu: 'bs 68.30' },
    me: { name: 'ভদ্র', res: 'bs 68.13-18', phala: 'প্রশস্ত পুরুষ; প্রাজ্ঞ, কলাজ্ঞ, ধৈর্যশীল, ক্ষমাশীল, ধর্মপরায়ণ; মধ্যদেশের রাজা — তিন বা ততোধিক গ্রহ পুষ্ট হলে সমগ্র পৃথিবীর।', ayu: 'bs 68.19' },
    ve: { name: 'মালব্য', res: 'bs 68.10-11', phala: 'প্রশস্ত পুরুষ; সুষম সুন্দর দেহ, দীপ্ত চোখ; পরাক্রমে ধন অর্জন করে মালব, ভরুকচ্ছ, সৌরাষ্ট্র, লাট, সিন্ধু প্রভৃতি দেশ রক্ষা করে; বুদ্ধিমান।', ayu: 'bs 68.12' },
  };
  function mahapurusha(c) {
    const weakSM = ['su', 'mo'].filter(k => c.strength(k) < 0.25 || (k === 'mo' && c.kshina));
    for (const k of ['ma', 'me', 'ju', 've', 'sa']) {
      const d = c.dig(k), h = c.H(k);
      if (!(d.ucca || d.sva) || !KENDRA.includes(h)) continue;
      const m = MP[k];
      add('mahapurusha', R({ key: 'mp.' + k, name: m.name + ' যোগ',
        why: `${c.where(k)} — ${d.ucca ? 'উচ্চ' : 'স্বক্ষেত্র'}, কেন্দ্রে` + (c.asta(k) ? '; কিন্তু গ্রহটি অস্তগত (বলহীন) — শ্লোকে "বলযুত" শর্ত পূর্ণ নয়' : ''),
        phala: m.phala, src: ['bs 68.1-2', m.res],
        note: weakSM.length ? `${list(weakSM)} দুর্বল: লক্ষণ সংকীর্ণ (মিশ্র) হয় — সংকীর্ণ পুরুষ রাজা হয় না, তবে যোগকারী গ্রহের দশায় সুখী (বৃহৎসংহিতা ৬৮.৪, ৬৮.৬)। শত্রুগৃহ, নীচ, উচ্চচ্যুতি ও শুভ-পাপ দৃষ্টিতে ভেদ হয় (৬৮.৬)।` : 'শত্রুগৃহ, নীচ, উচ্চচ্যুতি ও শুভ-পাপ দৃষ্টিতে ফলের ভেদ হয় (৬৮.৬)।',
        noteSrc: ['bs 68.3-6'], weak: c.asta(k), ayu: { text: 'এই যোগের পুরুষের আয়ু ও মৃত্যু-প্রকারের কথা শ্লোকে আছে।', src: [m.ayu] } }));
    }
  }

  // ===== Rājayoga =====
  // Placement specs from Bṛhajjātaka 11 (signs 0 = Meṣa): s = sign of planet, h = house of planet,
  // L = allowed lagna signs, rest = houses allowed for the planets not named.
  const BJ11 = [
    { src: 'bj 11.4', why: 'শনি কুম্ভে, রবি মেষে, চন্দ্র বৃষে — এদের একটি লগ্নে; বুধ মিথুনে, বৃহস্পতি সিংহে, মঙ্গল বৃশ্চিকে', s: { sa: 10, su: 0, mo: 1, me: 2, ju: 4, ma: 7 }, L: [10, 0, 1] },
    { src: 'bj 11.4', why: 'শনি-চন্দ্র উচ্চে, তাদের একটি লগ্নে; রবি-বুধ ষষ্ঠে; শুক্র তুলায়, মঙ্গল মেষে, বৃহস্পতি কর্কটে', s: { sa: 6, mo: 1, ve: 6, ma: 0, ju: 3 }, h: { su: 6, me: 6 }, L: [6, 1] },
    { src: 'bj 11.5', why: 'মঙ্গল উচ্চে, রবি-চন্দ্র ধনুতে, শনি লগ্নে', s: { ma: 9, su: 8, mo: 8 }, h: { sa: 1 } },
    { src: 'bj 11.5', why: 'উচ্চস্থ রবি লগ্নে, শনি-চন্দ্র সপ্তমে, বৃহস্পতি ধনুতে', s: { su: 0, ju: 8 }, h: { su: 1, sa: 7, mo: 7 } },
    { src: 'bj 11.6', why: 'বৃষ লগ্নে চন্দ্র; রবি চতুর্থে, বৃহস্পতি সপ্তমে, শনি দশমে', L: [1], h: { mo: 1, su: 4, ju: 7, sa: 10 }, phala: 'নিশ্চিত রাজা।' },
    { src: 'bj 11.6', why: 'মকর লগ্নে শনি; চন্দ্র ৩, মঙ্গল ৬, বুধ ৯, বৃহস্পতি ১২-এ', L: [9], h: { sa: 1, mo: 3, ma: 6, me: 9, ju: 12 }, phala: 'বিখ্যাত, বহুগুণ ও যশস্বী রাজা।' },
    { src: 'bj 11.7', why: 'ধনুতে চন্দ্র-বৃহস্পতি, মকরে মঙ্গল, উচ্চস্থ শুক্র লগ্নে (মীন লগ্ন)', s: { ju: 8, mo: 8, ma: 9, ve: 11 }, L: [11] },
    { src: 'bj 11.7', why: 'ধনুতে চন্দ্র-বৃহস্পতি, মকরে মঙ্গল, উচ্চস্থ বুধ লগ্নে (কন্যা লগ্ন)', s: { ju: 8, mo: 8, ma: 9, me: 5 }, L: [5] },
    { src: 'bj 11.7', why: 'কন্যা লগ্নে বুধ; মঙ্গল-শনি পঞ্চমে; বৃহস্পতি, চন্দ্র, শুক্র চতুর্থে', L: [5], h: { me: 1, ma: 5, sa: 5, ju: 4, mo: 4, ve: 4 }, phala: 'গুণবান রাজা।' },
    { src: 'bj 11.8', why: 'মীন লগ্নে চন্দ্র; শনি কুম্ভে, মঙ্গল মকরে, রবি সিংহে', L: [11], h: { mo: 1 }, s: { sa: 10, ma: 9, su: 4 }, phala: 'পৃথিবী শাসন করে।' },
    { src: 'bj 11.8', why: 'মেষ লগ্নে মঙ্গল, বৃহস্পতি কর্কটে', L: [0], h: { ma: 1 }, s: { ju: 3 }, phala: 'গুণবান রাজা।' },
    { src: 'bj 11.9', why: 'কর্কট লগ্নে বৃহস্পতি; চন্দ্র, শুক্র, বুধ একাদশে; রবি মেষে', L: [3], h: { ju: 1, mo: 11, ve: 11, me: 11 }, s: { su: 0 }, phala: 'পরাক্রমী রাজা।' },
    { src: 'bj 11.10', why: 'মকর লগ্নে শনি; মেষে মঙ্গল, কর্কটে চন্দ্র, সিংহে রবি; বুধ মিথুনে, শুক্র তুলায়', L: [9], h: { sa: 1 }, s: { ma: 0, mo: 3, su: 4, me: 2, ve: 6 }, phala: 'বিখ্যাত রাজা।' },
    { src: 'bj 11.11', why: 'উচ্চস্থ বুধ লগ্নে; শুক্র দশমে; চন্দ্র-বৃহস্পতি সপ্তমে; শনি-মঙ্গল পঞ্চমে', L: [5], s: { me: 5 }, h: { ve: 10, mo: 7, ju: 7, sa: 5, ma: 5 } },
    { src: 'bj 11.14', royal: true, why: 'মেষ লগ্নে চন্দ্র; মঙ্গল মকরে; শনি কুম্ভে; বৃহস্পতি ধনুতে; রবি লগ্নে (উদয়রেখায়)', L: [0], h: { mo: 1, su: 1 }, s: { ma: 9, sa: 10, ju: 8 },
      alt: { why: 'মতান্তরে "লেখা" = সিংহ: রবি সিংহে, বাকি শর্ত একই', s: { su: 4 }, drop: ['su'] } },
    { src: 'bj 11.15', royal: true, why: 'শুক্র নিজ রাশিতে চতুর্থে, চন্দ্র নবমে, বাকি সব ৩, ১, ১১-এ', h: { ve: 4, mo: 9 }, dig: { ve: 'sva' }, rest: [3, 1, 11] },
    { src: 'bj 11.17', royal: true, why: 'বৃষ লগ্নে চন্দ্র; বৃহস্পতি দ্বিতীয়ে, শনি ষষ্ঠে, বাকি সব একাদশে', L: [1], h: { mo: 1, ju: 2, sa: 6 }, rest: [11] },
    { src: 'bj 11.17', royal: true, why: 'বৃহস্পতি চতুর্থে, চন্দ্র-রবি দশমে, শনি লগ্নে, বাকি সব একাদশে', h: { ju: 4, mo: 10, su: 10, sa: 1 }, rest: [11] },
    { src: 'bj 11.18', royal: true, why: 'চন্দ্র দশমে, শনি একাদশে, বৃহস্পতি লগ্নে, বুধ-মঙ্গল দ্বিতীয়ে, শুক্র-রবি চতুর্থে', h: { mo: 10, sa: 11, ju: 1, me: 2, ma: 2, ve: 4, su: 4 } },
    { src: 'bj 11.18', royal: true, why: 'মঙ্গল-শনি লগ্নে, চন্দ্র চতুর্থে, বৃহস্পতি সপ্তমে, শুক্র নবমে, রবি দশমে, বুধ একাদশে', h: { ma: 1, sa: 1, mo: 4, ju: 7, ve: 9, su: 10, me: 11 } },
  ];
  function specOk(c, sp) {
    if (sp.L && !sp.L.includes(c.L)) return false;
    for (const [k, s] of Object.entries(sp.s || {})) if (c.sign(k) !== s) return false;
    for (const [k, h] of Object.entries(sp.h || {})) if (c.H(k) !== h) return false;
    for (const [k, d] of Object.entries(sp.dig || {})) if (!c.dig(k)[d]) return false;
    if (sp.rest) { const named = new Set([...Object.keys(sp.s || {}), ...Object.keys(sp.h || {})]);
      if (P7.filter(k => !named.has(k)).some(k => !sp.rest.includes(c.H(k)))) return false; }
    return true;
  }
  function rajayoga(c) {
    // Bṛhajjātaka 11.1 — differing views on exalted malefics
    const exMal = ['su', 'ma', 'sa'].filter(k => c.dig(k).ucca);
    if (exMal.length) add('raja', R({ key: 'bj11.1', name: 'পাপগ্রহ উচ্চে — মতভেদ', why: `${list(exMal)} উচ্চে`,
      phala: 'যবনমতে উচ্চস্থ পাপগ্রহে ক্রূরবুদ্ধি রাজা হয়।', src: ['bj 11.1'],
      alt: [{ phala: 'জীবশর্মার মতে পাপগ্রহের উচ্চতায় রাজা হয় না।', src: ['bj 11.1'] }] }));
    // 11.2
    const four = ['ma', 'sa', 'su', 'ju'], ex = four.filter(k => c.dig(k).ucca), exLag = ex.filter(k => c.H(k) === 1);
    if (ex.length >= 3 && exLag.length)
      add('raja', R({ key: 'bj11.2a', name: 'উচ্চস্থ তিন/চার গ্রহের রাজযোগ', why: `${list(ex)} উচ্চে, তার মধ্যে ${list(exLag)} লগ্নে`,
        phala: 'রাজা (মঙ্গল, শনি, রবি, বৃহস্পতির ষোলো প্রকার যোগের একটি)।', src: ['bj 11.2'] }));
    else if (ex.length === 2 && exLag.length && c.sign('mo') === 3)
      add('raja', R({ key: 'bj11.2b', name: 'দুই উচ্চগ্রহ ও স্বক্ষেত্রী চন্দ্র', why: `${list(ex)} উচ্চে, ${list(exLag)} লগ্নে, চন্দ্র কর্কটে`,
        phala: 'রাজা (আরও ষোলো প্রকার যোগের একটি)।', src: ['bj 11.2'] }));
    // 11.3 / Laghujātaka 12.a6
    for (const [k, nm] of [['la', 'লগ্ন'], ['mo', 'চন্দ্র']]) {
      if (!c.vargottama(k)) continue;
      const by = P7.filter(x => x !== 'mo' && x !== k && c.aspS(x, c.sign(k)));
      if (by.length >= 4) add('raja', R({ key: 'bj11.3' + k, name: 'বর্গোত্তম ' + nm + ' ও চতুর্গ্রহ-দৃষ্টি',
        why: `${nm} বর্গোত্তম (রাশি ও নবাংশ একই), দৃষ্টি দিচ্ছে ${list(by)}`, phala: 'রাজা (বাইশ প্রকার যোগের একটি)। বলী গ্রহের দশায় রাজ্য।', src: ['bj 11.3', 'lj 12.a6'] }));
    }
    for (const sp of BJ11) {
      let ok = specOk(c, sp), why = sp.why, altUsed = false;
      if (!ok && sp.alt) { const s2 = { ...sp, s: { ...sp.s, ...sp.alt.s }, h: { ...sp.h } }; sp.alt.drop.forEach(k => delete s2.h[k]);
        if (specOk(c, s2)) { ok = true; altUsed = true; why = sp.alt.why; } }
      if (ok) add('raja', R({ key: sp.src + why, name: 'বিশেষ গ্রহস্থিতির রাজযোগ', why,
        phala: (sp.phala || 'রাজা।') + (sp.royal ? ' (এই যোগগুলিতে রাজকুলজাত রাজা হয়, অন্যকুলজাত রাজতুল্য — বৃহজ্জাতক ১১.১২।)' : ' (এমন যোগে নীচকুলজাতও রাজা হয় — ১১.১২।)'),
        src: [sp.src, 'bj 11.12'], note: altUsed ? 'বৃহজ্জাতক ১১.১৪-এর "লেখা" শব্দের মতান্তর অনুযায়ী মিলেছে।' : null }));
    }
    // 11.13 / Laghujātaka 12.a3
    const hi = P7.filter(k => { const d = c.dig(k); return (d.ucca || d.mt) && c.strength(k) > 0; });
    const hiU = P7.filter(k => c.dig(k).ucca && c.strength(k) > 0);
    if (hi.length >= 3) add('raja', R({ key: 'bj11.13', name: 'উচ্চ/মূলত্রিকোণে বহু বলী গ্রহ', why: `${list(hi)} উচ্চ বা মূলত্রিকোণে`,
      phala: hi.length >= 5 ? 'পাঁচ বা ততোধিক — অন্যবংশজাতও রাজা।' : 'তিন বা চার — রাজবংশজাত হলে রাজা; অন্যথা ধনী, রাজা নয়।',
      src: ['bj 11.13'], alt: [{ phala: `লঘুজাতকে শুধু উচ্চস্থ গণনা: এখানে ${BN(hiU.length)}টি উচ্চে — তিন বা ততোধিক হলে রাজবংশজাত রাজা, পাঁচ বা ততোধিক হলে অন্যকুলজাতও; মূলত্রিকোণস্থ গ্রহেও তেমনই।`, src: ['lj 12.a3'] }] }));
    else if (P7.some(k => c.dig(k).ucca)) {
      // Laghujātaka 12.a5: one exalted planet aspected by a friend
      const one = P7.filter(k => c.dig(k).ucca && P7.some(f => f !== k && NAT[k][f] === 'F' && c.asp(f, k)));
      if (one.length) add('raja', R({ key: 'lj12.a5a', name: 'মিত্রদৃষ্ট উচ্চগ্রহ', why: `${list(one)} উচ্চে, মিত্রগ্রহের দৃষ্টিতে`,
        phala: 'একটি গ্রহও উচ্চে মিত্রদৃষ্ট হলে রাজজন্ম দেয়।', src: ['lj 12.a5'] }));
    }
    const kStrong = P7.filter(k => KENDRA.includes(c.H(k)) && c.strength(k) >= 0.5);
    if (kStrong.length >= 3) add('raja', R({ key: 'lj12.a5b', name: 'কেন্দ্রে তিন বলী গ্রহ', why: `${list(kStrong)} কেন্দ্রে, বলী (স্বক্ষেত্র বা তার বেশি মর্যাদা)`,
      phala: 'রাজা হয়।', src: ['lj 12.a5'] }));
    // 11.16
    if (c.H('me') === 1 && c.strength('me') >= 0.5) {
      const ben = ['ju', 've'].filter(k => c.strength(k) >= 0.5 && [...KENDRA, ...KONA].includes(c.H(k)));
      const others = P7.filter(k => k !== 'me' && !ben.includes(k));
      if (ben.length && others.every(k => [9, 2, 3, 6, 10, 11].includes(c.H(k))))
        add('raja', R({ key: 'bj11.16', name: 'বলী বুধ লগ্নে', why: `বলী বুধ লগ্নে, বলী ${list(ben)} শুভস্থানে, বাকিরা ৯, ২ বা উপচয়ে`,
          phala: 'ধর্মাত্মা রাজপুত্র রাজা হয়।', src: ['bj 11.16'], note: '"শুভস্থান" এখানে কেন্দ্র-ত্রিকোণ ধরা হয়েছে।' }));
    }
    // 11.20
    if (['ju', 've', 'me'].every(k => c.H(k) === 1) && c.H('sa') === 7 && c.H('su') === 10)
      add('raja', R({ key: 'bj11.20', name: 'ভোগী-যোগ', why: 'বৃহস্পতি-শুক্র-বুধ লগ্নে, শনি সপ্তমে, রবি দশমে', phala: 'ভোগী জাতকের জন্ম।', src: ['bj 11.20'] }));

    // Bṛhatparāśara 20: relations of kendra and trikoṇa lords
    const lords = n => c.lordOf(n);
    const L5 = lords(5), L9 = lords(9), L4 = lords(4), L10 = lords(10), L1 = lords(1);
    const r59 = c.rel(L5, L9);
    if (r59 && L5 !== L9) add('raja', R({ key: 'bphs20.2', name: 'নবমেশ (রাজা) ও পঞ্চমেশ (মন্ত্রী)', why: `${GN[L9]} (৯) ও ${GN[L5]} (৫): ${r59}`,
      phala: 'রাজ্যভাগী; রাজবংশজাত হলে নিশ্চিত রাজা।', src: ['bphs 20.2-3'] }));
    if (c.H(L4) === 10 && c.H(L10) === 4 && L4 !== L10 && [L5, L9].every(x => x === L4 || x === L10 || c.asp(x, L4) || c.asp(x, L10)))
      add('raja', R({ key: 'bphs20.4', name: 'চতুর্থেশ-দশমেশ বিনিময়', why: `${GN[L4]} দশমে, ${GN[L10]} চতুর্থে, পঞ্চমেশ-নবমেশের দৃষ্টি`, phala: 'রাজ্যভাগী।', src: ['bphs 20.4'] }));
    if ([L5, L10, L4, L1].every(x => x === L9 || c.conj(x, L9)) && new Set([L5, L10, L4, L1, L9]).size > 1)
      add('raja', R({ key: 'bphs20.5', name: 'নবমেশের সঙ্গে ৫, ১০, ৪ ও লগ্নের অধিপতি', why: `${GN[L9]}-এর সঙ্গে ${list([...new Set([L5, L10, L4, L1])].filter(x => x !== L9))}`,
        phala: 'হস্তীসমৃদ্ধ নৃপোত্তম, নিজ তেজে দিগন্তব্যাপী।', src: ['bphs 20.5'] }));
    if (L4 !== L10 && c.conj(L4, L10) && [L5, L9].some(x => x !== L4 && x !== L10 && c.conj(x, L4)))
      add('raja', R({ key: 'bphs20.6', name: 'চতুর্থেশ-দশমেশ ও কোণেশ একত্র', why: `${GN[L4]}, ${GN[L10]} একত্র, সঙ্গে পঞ্চমেশ বা নবমেশ`, phala: 'রাজ্যভাগী।', src: ['bphs 20.6'] }));
    if ([1, 4, 10].includes(c.H(L5)) && (L9 === L5 || c.conj(L9, L5)) && (L1 === L5 || c.conj(L1, L5)) && new Set([L1, L5, L9]).size > 1)
      add('raja', R({ key: 'bphs20.7', name: 'পঞ্চমেশ, নবমেশ ও লগ্নেশ একত্রে কেন্দ্রে', why: `${list([...new Set([L5, L9, L1])])} একত্র, ${ORD[c.H(L5)]} ভাবে`,
        phala: 'রাজবংশজাত হলে রাজ্যাভিষিক্ত।', src: ['bphs 20.7'] }));
    // 20.24–28: any kendra lord with any trikoṇa lord
    const pairs = [];
    for (const k of [1, 4, 7, 10]) for (const t of [5, 9]) {
      const a = lords(k), b = lords(t); if (a === b) continue;
      const r = c.rel(a, b); if (r) pairs.push({ k, t, a, b, r });
    }
    const seen = new Set();
    for (const p of pairs) {
      const id = [p.a, p.b].sort().join(); if (seen.has(id + p.t)) continue; seen.add(id + p.t);
      const nine = p.t === 9;
      add('raja', R({ key: `bphs20.24.${p.k}.${p.t}`, name: nine ? 'কেন্দ্রেশ-নবমেশ সম্বন্ধ' : 'কেন্দ্রেশ-পঞ্চমেশ সম্বন্ধ (অমাত্য)',
        why: `${GN[p.a]} (${BN(p.k)}-এর অধিপতি) ও ${GN[p.b]} (${BN(p.t)}-এর অধিপতি): ${p.r}`,
        phala: nine ? 'রাজযোগ — রাজবন্দিত রাজা।' : 'অমাত্য যোগ (রাজমন্ত্রিত্ব)।', src: nine ? ['bphs 20.24', 'bphs 20.27', 'bphs 20.11'] : ['bphs 20.24-25', 'bphs 20.11'],
        note: 'কেন্দ্র বিষ্ণুস্থান, ত্রিকোণ লক্ষ্মীস্থান — এদের অধিপতির সম্বন্ধমাত্রে রাজযোগাদি (২০.২৪)। পারিজাতাদি বর্গে থাকলে প্রবল (২০.২৫); সেই বর্গ-গণনা এখনো যুক্ত হয়নি।' }));
    }
    if (L9 !== L10) { const r = c.rel(L9, L10);
      if (r === 'বিনিময়' || r === 'একত্র') add('raja', R({ key: 'bphs20.28', name: 'ধর্ম-কর্মাধিপ যোগ', why: `${GN[L9]} (৯) ও ${GN[L10]} (১০): ${r}`,
        phala: 'সর্বসুখযুক্ত।', src: ['bphs 20.28'] })); }
  }

  // ===== Other named yogas — Bṛhatparāśara 19 =====
  function bphs19(c) {
    const L = n => c.lordOf(n), ben = P7.filter(c.benefic), mal = P7.filter(c.malefic);
    const kendraFrom = (a, b) => KENDRA.includes(c.hs(c.sign(a), c.sign(b)));
    // Gajakesarī 19.1
    if (kendraFrom('ju', 'mo')) add('anya', R({ key: 'gk1', name: 'গজকেসরী', why: `বৃহস্পতি চন্দ্র থেকে ${ORD[c.hs(c.sign('ju'), c.sign('mo'))]}${c.conj('ju', 'mo') ? '' : ' ভাবে'} (কেন্দ্রে)`,
      phala: 'তেজস্বী, ধনী, মেধাবী, গুণী, রাজার প্রিয়কারী।', src: ['bphs 19.1-2'] }));
    else if (['ve', 'ju', 'me'].every(k => c.asp(k, 'mo') && !c.dig(k).nica && !c.asta(k)))
      add('anya', R({ key: 'gk2', name: 'গজকেসরী (দ্বিতীয় লক্ষণ)', why: 'নীচ বা অস্ত নয় এমন শুক্র, বৃহস্পতি ও বুধ চন্দ্রকে দেখছে', phala: 'তেজস্বী, ধনী, মেধাবী, গুণী, রাজার প্রিয়কারী।', src: ['bphs 19.1-2'] }));
    // Amalā 19.3
    const am = [['লগ্ন', c.L], ['চন্দ্র', c.sign('mo')]].filter(([, s]) => c.inH(10, s).some(c.benefic));
    if (am.length) add('anya', R({ key: 'amala', name: 'অমলা', why: am.map(([n, s]) => `${n} থেকে দশমে ${list(c.inH(10, s).filter(c.benefic))}`).join('; '),
      phala: 'কীর্তি চন্দ্র-তারার মতো স্থায়ী; রাজপূজ্য, মহাভোগী, দাতা, আত্মীয়প্রিয়, পরোপকারী, গুণী।', src: ['bphs 19.3-4'] }));
    // Śubha / aśubha 19.5–6
    const inL = c.inH(1);
    if (inL.some(c.benefic)) add('anya', R({ key: 'subha', name: 'শুভ যোগ', why: `লগ্নে ${list(inL.filter(c.benefic))}`, phala: 'বাগ্মী, রূপ-শীল-গুণযুক্ত।', src: ['bphs 19.5-6'] }));
    if (inL.some(c.malefic)) add('anya', R({ key: 'asubha', name: 'অশুভ (পাপ) যোগ', why: `লগ্নে ${list(inL.filter(c.malefic))}`, phala: 'কামী, পাপকর্মা, পরধনে আসক্ত।', src: ['bphs 19.5-6'] }));
    const h2 = c.inH(2), h12 = c.inH(12);
    if (h2.length && h12.length && [...h2, ...h12].every(c.malefic)) add('anya', R({ key: 'papakartari', name: 'পাপকর্তরী', why: `লগ্ন থেকে দ্বিতীয়ে ${list(h2)}, দ্বাদশে ${list(h12)}`, phala: 'লগ্ন দুই পাপগ্রহের মাঝে। (এই শ্লোকে আলাদা ফল বলা নেই।)', src: ['bphs 19.5'] }));
    if (h2.length && h12.length && [...h2, ...h12].every(c.benefic)) add('anya', R({ key: 'subhakartari', name: 'শুভকর্তরী', why: `লগ্ন থেকে দ্বিতীয়ে ${list(h2)}, দ্বাদশে ${list(h12)}`, phala: 'লগ্ন দুই শুভগ্রহের মাঝে। (এই শ্লোকে আলাদা ফল বলা নেই।)', src: ['bphs 19.5'] }));
    // Parvata 19.7
    const inK = KENDRA.flatMap(h => c.inH(h)), h68 = [...c.inH(6), ...c.inH(8)];
    if (inK.length && inK.every(c.benefic) && h68.every(c.benefic))
      add('anya', R({ key: 'parvata1', name: 'পর্বত', why: `কেন্দ্রে শুধু শুভগ্রহ (${list(inK)}), ষষ্ঠ-অষ্টম ${h68.length ? 'শুভযুক্ত' : 'শূন্য'}`, phala: 'ভাগ্যবান, বিদ্যা-বিনোদে রত, দাতা, কামী, তেজস্বী, যশস্বী, নগরনায়ক।', src: ['bphs 19.7-8'] }));
    else { const a = L(1), b = L(12);
      if (a !== b && kendraFrom(a, b) && P7.some(f => (NAT[a][f] === 'F' && c.asp(f, a)) || (NAT[b][f] === 'F' && c.asp(f, b))))
        add('anya', R({ key: 'parvata2', name: 'পর্বত (দ্বিতীয় লক্ষণ)', why: `লগ্নেশ ${GN[a]} ও দ্বাদশেশ ${GN[b]} পরস্পর কেন্দ্রে, মিত্রদৃষ্ট`, phala: 'ভাগ্যবান, বিদ্যা-বিনোদে রত, দাতা, কামী, তেজস্বী, যশস্বী, নগরনায়ক।', src: ['bphs 19.7-8'] })); }
    // Kāhala 19.9
    { const l4 = L(4), l10 = L(10);
      if ((l4 !== 'ju' && kendraFrom('ju', l4) && c.strong(L(1))) || ((c.dig(l4).ucca || c.dig(l4).sva) && l4 !== l10 && c.cOrA(l10, l4)))
        add('anya', R({ key: 'kahala', name: 'কাহল', why: kendraFrom('ju', l4) && l4 !== 'ju' ? `বৃহস্পতি ও চতুর্থেশ ${GN[l4]} পরস্পর কেন্দ্রে, লগ্নেশ বলী` : `চতুর্থেশ ${GN[l4]} নিজ উচ্চ/গৃহে, দশমেশ ${GN[l10]}-এর যোগ বা দৃষ্টি`,
          phala: 'ওজস্বী, সাহসী, চতুরঙ্গ সেনাযুক্ত, কোনো গ্রামের নাথ; তবে মূর্খ।', src: ['bphs 19.9-10'] })); }
    // Cāmara 19.11
    { const l1 = L(1);
      const a = c.dig(l1).ucca && KENDRA.includes(c.H(l1)) && c.asp('ju', l1);
      const hb = [1, 7, 9, 10].find(h => c.inH(h).filter(c.benefic).length >= 2);
      if (a || hb) add('anya', R({ key: 'camara', name: 'চামর', why: a ? `লগ্নেশ ${GN[l1]} উচ্চে কেন্দ্রে, বৃহস্পতির দৃষ্টিতে` : `${ORD[hb]}${hb === 1 ? '' : ' ভাবে'} দুই শুভগ্রহ (${list(c.inH(hb).filter(c.benefic))})`,
        phala: 'রাজপূজ্য, বিদ্বান, বাগ্মী, পণ্ডিত বা রাজা, সর্বজ্ঞ, বেদশাস্ত্রে অধিকারী।', src: ['bphs 19.11-12'], ayu: { text: 'শ্লোকে এই যোগে সত্তর বছর আয়ুর কথা আছে।', src: ['bphs 19.12'] } })); }
    // Śaṅkha 19.13
    { const l5 = L(5), l6 = L(6), l1 = L(1), l10 = L(10), l9 = L(9);
      const a = l5 !== l6 && kendraFrom(l5, l6) && c.strong(l1);
      const b = [0, 3, 6, 9].includes(c.sign(l1)) && [0, 3, 6, 9].includes(c.sign(l10)) && c.strong(l9);
      if (a || b) add('anya', R({ key: 'sankha', name: 'শঙ্খ', why: a ? `পঞ্চমেশ ${GN[l5]} ও ষষ্ঠেশ ${GN[l6]} পরস্পর কেন্দ্রে, লগ্নেশ বলী` : `লগ্নেশ ও দশমেশ চররাশিতে, নবমেশ ${GN[l9]} বলী`,
        phala: 'ভোগশীল, দয়ালু, স্ত্রী-পুত্র-ধন-ক্ষেত্রযুক্ত, পুণ্যকর্মা, শাস্ত্রজ্ঞ, সদাচারী।', src: ['bphs 19.13-14'], ayu: { text: 'শ্লোকে এই যোগে আশি বছর আয়ুর কথা আছে।', src: ['bphs 19.14'] } })); }
    // Bherī 19.15
    { const a = P7.every(k => [1, 2, 7, 12].includes(c.H(k))) && c.strong(L(10));
      const b = ['ju', 've', L(1)].every(k => KENDRA.includes(c.H(k))) && c.strong(L(9));
      if (a || b) add('anya', R({ key: 'bheri', name: 'ভেরী', why: a ? 'সব গ্রহ ১, ২, ৭, ১২-এ; দশমেশ বলী' : `বৃহস্পতি, শুক্র ও লগ্নেশ কেন্দ্রে; নবমেশ ${GN[L(9)]} বলী`,
        phala: 'রোগ-ভয়হীন, রাজা, বহু ধন-ভূমি-পুত্র-স্ত্রীযুক্ত, প্রসিদ্ধ, সদাচারী, শৌর্যবান, মহানুভব, নিপুণ, কুলীন।', src: ['bphs 19.15-16'], ayu: { text: 'শ্লোকে এই যোগে দীর্ঘায়ুর কথা আছে।', src: ['bphs 19.16'] } })); }
    // Mṛdaṅga 19.17
    { const hit = P7.filter(k => c.dig(k).ucca).map(k => LORD[c.g[k].vargas[9]]).filter(d => [...KENDRA, 5, 9].includes(c.H(d)) && (c.dig(d).ucca || c.dig(d).sva) && c.strong(d));
      if (hit.length && c.strong(L(1))) add('anya', R({ key: 'mrdanga', name: 'মৃদঙ্গ', why: `উচ্চস্থ গ্রহের নবাংশপতি ${list([...new Set(hit)])} কেন্দ্র/কোণে নিজ উচ্চ বা গৃহে; লগ্নেশ বলী`,
        phala: 'কল্যাণময় রূপ ও রাজতুল্য যশ।', src: ['bphs 19.17'] })); }
    // Śrīnātha 19.18
    { const l7 = L(7), l10 = L(10), l9 = L(9);
      if (c.H(l7) === 10 && c.dig(l7).ucca && (l10 === l9 || c.conj(l10, l9)))
        add('anya', R({ key: 'srinatha', name: 'শ্রীনাথ', why: `সপ্তমেশ ${GN[l7]} দশমে উচ্চে; দশমেশ নবমেশের সঙ্গে`, phala: 'ইন্দ্রতুল্য রাজা।', src: ['bphs 19.18'] })); }
    // Śārada 19.19 (first form)
    if (c.H(L(10)) === 5 && KENDRA.includes(c.H('me')) && c.sign('su') === 4 && c.strength('su') >= 0.5)
      add('anya', R({ key: 'sarada', name: 'শারদ', why: 'দশমেশ পঞ্চমে, বুধ কেন্দ্রে, রবি সিংহে বলী', phala: 'স্ত্রী-পুত্র-আত্মীয়-সুখ-রূপ-গুণে অনুরক্ত, রাজপ্রিয়, গুরু-দেবভক্ত, বিদ্যা-শীল-তপে সমৃদ্ধ, স্বধর্মনিরত।', src: ['bphs 19.19-20'] }));
    // Matsya 19.21
    { const has = (h, f) => c.inH(h).some(f), only = (h, f) => c.inH(h).every(f);
      if (has(1, c.malefic) && has(9, c.malefic) && has(5, c.malefic) && has(5, c.benefic) && has(4, c.malefic) && has(8, c.malefic) && only(1, c.malefic) && only(9, c.malefic))
        add('anya', R({ key: 'matsya', name: 'মৎস্য', why: 'লগ্ন ও নবমে পাপ, পঞ্চমে শুভ-পাপ উভয়, চতুর্থ ও অষ্টমে পাপ', phala: 'কালজ্ঞ (জ্যোতিষী), করুণাসিন্ধু, গুণ-বুদ্ধি-বল-রূপযুক্ত, যশস্বী, বিদ্বান, তপস্বী।', src: ['bphs 19.21'] })); }
    // Kūrma 19.22
    { const good = k => { const d = c.dig(k); return d.ucca || d.sva || d.friend; };
      if (ben.length && mal.length && ben.every(k => [5, 6, 7].includes(c.H(k)) && good(k)) && mal.every(k => [1, 3, 11].includes(c.H(k)) && good(k)))
        add('anya', R({ key: 'kurma', name: 'কূর্ম', why: 'শুভগ্রহ ৫, ৬, ৭-এ এবং পাপগ্রহ ১, ৩, ১১-এ — নিজ, মিত্র বা উচ্চরাশিতে', phala: 'বিখ্যাত, রাজ্যভোগী, ধার্মিক, সত্ত্বপ্রধান, ধীর, সুখী, উপকারী, মানবনায়ক।', src: ['bphs 19.22-23'], note: 'শ্লোকের মিত্র-অংশ (নবাংশ) বিকল্প এখানে ধরা হয়নি; রাশি দেখা হয়েছে।' })); }
    // Khaḍga 19.24
    if (c.H(L(9)) === 2 && c.H(L(2)) === 9 && [...KENDRA, 5, 9].includes(c.H(L(1))))
      add('anya', R({ key: 'khadga', name: 'খড়্গ', why: 'নবমেশ দ্বিতীয়ে, দ্বিতীয়েশ নবমে, লগ্নেশ কেন্দ্র-কোণে', phala: 'বেদ-শাস্ত্রে যুক্তিবুদ্ধি; প্রতাপ, বল ও সুখ; নির্মৎসর, কুশল, কৃতজ্ঞ।', src: ['bphs 19.24-25'] }));
    // Lakṣmī 19.26
    { const l9 = L(9), d = c.dig(l9);
      if (KENDRA.includes(c.H(l9)) && (d.ucca || d.mt) && c.strong(L(1)))
        add('anya', R({ key: 'lakshmi', name: 'লক্ষ্মী', why: `নবমেশ ${GN[l9]} কেন্দ্রে ${d.ucca ? 'উচ্চে' : 'মূলত্রিকোণে'}; লগ্নেশ বলী`, phala: 'গুণে মনোহর, বহু দেশের নাথ, বিদ্যা ও মহাকীর্তি, রাজাধিরাজ, বহু স্ত্রী-পুত্র।', src: ['bphs 19.26-27'],
          note: d.ucca && !d.deep ? 'শ্লোকে "পরমোচ্চ" বলা আছে; গ্রহটি উচ্চরাশিতে, তবে পরমোচ্চাংশ থেকে দূরে।' : null })); }
    // Kusuma 19.28
    if ([1, 4, 7, 10].includes(c.L) && KENDRA.includes(c.H('ve')) && KONA.includes(c.H('mo')) && c.H('mo') !== 1 && c.H('sa') === 10)
      add('anya', R({ key: 'kusuma', name: 'কুসুম', why: 'স্থির লগ্ন, শুক্র কেন্দ্রে, চন্দ্র ত্রিকোণে, শনি দশমে', phala: 'দাতা, রাজাদের বন্দিত, ভোগী, মহাবংশজাত রাজশ্রেষ্ঠ, মহাকীর্তিমান, প্রতাপী।', src: ['bphs 19.28-29'] }));
    // Pārijāta 19.30
    { const d1 = LORD[c.sign(L(1))], cand = [LORD[c.sign(d1)], LORD[c.g[d1].vargas[9]]];
      const hit = cand.filter(x => [...KENDRA, 5, 9, 11].includes(c.H(x)) || c.dig(x).ucca);
      if (hit.length) add('anya', R({ key: 'parijata', name: 'পারিজাত', why: `লগ্নেশের রাশিপতি ${GN[d1]}; তার রাশিপতি/নবাংশপতি ${list([...new Set(hit)])} কেন্দ্র, ত্রিকোণ, একাদশে বা উচ্চে`,
        phala: 'জীবনের মধ্য ও শেষে সুখী, রাজবন্দিত, যুদ্ধপ্রিয়, স্বকর্ম-ধর্মে রত, দয়ালু, রাজা।', src: ['bphs 19.30-31'], note: 'শ্লোকের অন্বয় কিছুটা জটিল; এখানে লগ্নেশের রাশিপতির রাশিপতি বা নবাংশপতি ধরা হয়েছে।' })); }
    // Kalānidhi 19.32
    if ([2, 5].includes(c.H('ju')) && ((c.cOrA('me', 'ju') && c.cOrA('ve', 'ju')) || ['me', 've'].includes(LORD[c.sign('ju')])))
      add('anya', R({ key: 'kalanidhi', name: 'কলানিধি', why: `বৃহস্পতি ${ORD[c.H('ju')]} ভাবে, বুধ-শুক্রের যোগ/দৃষ্টিতে বা তাদের রাশিতে`, phala: 'কামী, সুগুণে মনোহর, রাজশ্রেষ্ঠদের প্রশংসিত, সেনা-বাহনযুক্ত, রোগ-ভয়-শত্রুহীন।', src: ['bphs 19.32-33'] }));
    // Lagnādhi 19.36
    { const b78 = [...c.inH(7), ...c.inH(8)];
      if (b78.length && b78.every(c.benefic) && !b78.some(b => mal.some(m => c.cOrA(m, b))) && !c.inH(4).some(c.malefic))
        add('anya', R({ key: 'lagnadhi', name: 'লগ্নাধি', why: `লগ্ন থেকে ৭/৮-এ শুভগ্রহ (${list(b78)}), পাপের যোগ-দৃষ্টি নেই, চতুর্থে পাপ নেই`, phala: 'বহু শাস্ত্রের রচয়িতা, বিদ্যায় বিনীত, সেনাধিকারী, নিষ্কপট, মহাত্মা, যশ-ধন-গুণে শ্রেষ্ঠ।', src: ['bphs 19.36-37'] })); }
  }

  // ===== Moon and Sun yogas =====
  const YOGI = { ma: 'উৎসাহ, শৌর্য, ধন, সাহস', me: 'চতুর, মিষ্টভাষী, কলায় দক্ষ', ju: 'ধন, ধর্ম, সুখ, রাজপূজিত', ve: 'কামী, বহু ধন, বিষয়ভোগী', sa: 'পরের বিভব ভোগ, বহু কাজের কর্তা, দলপতি' };
  function chandra(c) {
    const mo = c.sign('mo'), su = c.sign('su');
    // Moon from the Sun — Bṛhajjātaka 13.1 / Bṛhatparāśara 19.38
    const hm = c.hs(mo, su), grade = KENDRA.includes(hm) ? 0 : [2, 5, 8, 11].includes(hm) ? 1 : 2;
    add('chandra', R({ key: 'mosun', name: 'সূর্য থেকে চন্দ্রের স্থান', why: `চন্দ্র রবি থেকে ${ORD[hm]}${hm === 1 ? '' : ' ভাবে'} (${['কেন্দ্র', 'পণফর', 'আপোক্লিম'][grade]})`,
      phala: `বিনয়, ধন, জ্ঞান, বুদ্ধি ও নৈপুণ্য ${['অধম', 'মধ্যম', 'উত্তম'][grade]}।`, src: ['bj 13.1', 'bphs 19.38'] }));
    // Day/night navāṃśa — 13.1 / 19.39–40
    const nl = LORD[c.g.mo.vargas[9]], fr = V.friendship(c.ch.grahas);
    const own = c.g.mo.vargas[9] === 3, adhi = nl !== 'mo' && fr.mo[nl] && fr.mo[nl].panch === 'adhimitra';
    const bjOk = (c.day ? own : adhi) && (c.asp('ju', 'mo') || c.asp('ve', 'mo'));
    const bpOk = (own || adhi) && c.asp(c.day ? 'ju' : 've', 'mo');
    if (bjOk || bpOk) add('chandra', R({ key: 'monav', name: `${c.day ? 'দিবা' : 'রাত্রি'}জন্মে চন্দ্রের নবাংশ`, why: `চন্দ্র ${own ? 'নিজ' : 'অধিমিত্র ' + GN[nl] + '-এর'} নবাংশে; ${['ju', 've'].filter(k => c.asp(k, 'mo')).map(k => GN[k]).join(', ')}-এর দৃষ্টি`,
      phala: bjOk ? 'ধনী ও সুখী।' : (c.day ? 'ধন-সুখযুক্ত।' : 'ছত্র-ধ্বজসহ লক্ষ্মী।'),
      src: bjOk ? ['bj 13.1'] : ['bphs 19.39-40'],
      alt: bjOk && bpOk ? [{ phala: c.day ? 'বৃহৎপরাশর মতেও (দিনে নিজ/অধিমিত্র নবাংশ, বৃহস্পতির দৃষ্টি) ধন-সুখ।' : 'বৃহৎপরাশর মতেও (রাতে শুক্রের দৃষ্টি) ছত্র-ধ্বজসহ লক্ষ্মী।', src: ['bphs 19.39-40'] }]
        : bjOk ? [{ phala: 'বৃহৎপরাশরের শর্ত (দিনে বৃহস্পতি, রাতে শুক্রের দৃষ্টি) এখানে পূর্ণ নয়।', src: ['bphs 19.39-40'] }]
        : [{ phala: 'বৃহজ্জাতকের শর্ত (দিনে নিজ নবাংশ, রাতে অধিমিত্র নবাংশ) এখানে পূর্ণ নয়।', src: ['bj 13.1'] }] }));
    // Adhiyoga — 13.2 / 19.41
    const adh = ['me', 'ju', 've'].filter(k => c.benefic(k) && [6, 7, 8].includes(c.H(k, mo)));
    if (adh.length) {
      const avg = adh.reduce((a, k) => a + c.strength(k), 0) / adh.length;
      add('chandra', R({ key: 'adhi', name: 'অধিযোগ' + (adh.length === 1 ? ' (আংশিক)' : ''), why: `চন্দ্র থেকে ৬/৭/৮-এ ${adh.map(k => `${GN[k]} (${BN(c.H(k, mo))})`).join(', ')}`,
        phala: `সুখ-বিভবসম্পন্ন, শত্রুজয়ী, রোগভয়হীন; বল অনুযায়ী ${avg >= 0.5 ? 'রাজা' : avg >= 0.25 ? 'মন্ত্রী' : 'সেনাপতি'}।`, src: ['bj 13.2', 'bphs 19.41'],
        note: 'বলের মাত্রা এখানে বৃহজ্জাতক ২০.১১-এর মর্যাদাভিত্তিক মানের গড় থেকে (½ বা বেশি রাজা, ¼ বা বেশি মন্ত্রী, কম হলে সেনাপতি)। একটি গ্রহে যোগ আংশিক ধরা হয়েছে।',
        ayu: { text: 'অধিযোগে দীর্ঘায়ুর কথা শ্লোকে আছে।', src: ['bj 13.2'] } }));
    }
    // Sunaphā etc. — 13.3; Laghujātaka 12.1
    const yp = P7.filter(k => k !== 'su' && k !== 'mo');
    const s2 = yp.filter(k => c.H(k, mo) === 2), s12 = yp.filter(k => c.H(k, mo) === 12);
    const planetPh = ks => ks.map(k => `${GN[k]}: ${YOGI[k]}`).join('; ');
    if (s2.length && s12.length) add('chandra', R({ key: 'durudhara', name: 'দুরুধরা', why: `চন্দ্র থেকে দ্বিতীয়ে ${list(s2)}, দ্বাদশে ${list(s12)}`,
      phala: 'প্রাপ্ত ভোগ-সুখ ভোগকারী, ধন-বাহনসমৃদ্ধ, দাতা, ভালো ভৃত্যযুক্ত।', src: ['bj 13.3', 'bj 13.6', 'lj 12.1', 'lj 12.3', 'bphs 19.43', 'bphs 19.46'], note: 'যোগকারী গ্রহের নিজস্ব গুণ — ' + planetPh([...s2, ...s12]) + ' (বৃহজ্জাতক ১৩.৭–৮)।' }));
    else if (s2.length) add('chandra', R({ key: 'sunapha', name: 'সুনফা', why: `চন্দ্র থেকে দ্বিতীয়ে ${list(s2)}`,
      phala: 'নিজ অর্জিত ধন; রাজা বা রাজতুল্য; বুদ্ধি, ধন ও খ্যাতি।', src: ['bj 13.3', 'bj 13.5', 'lj 12.1-2', 'bphs 19.43-44'], note: 'যোগকারী গ্রহের নিজস্ব গুণ — ' + planetPh(s2) + ' (বৃহজ্জাতক ১৩.৭–৮)।' }));
    else if (s12.length) add('chandra', R({ key: 'anapha', name: 'অনফা', why: `চন্দ্র থেকে দ্বাদশে ${list(s12)}`,
      phala: 'প্রভু, নীরোগ দেহ, শীলবান, খ্যাতকীর্তি, বিষয়সুখ ও সুবেশ, তৃপ্ত।', src: ['bj 13.3', 'bj 13.5', 'lj 12.1-2', 'bphs 19.43', 'bphs 19.45'], note: 'যোগকারী গ্রহের নিজস্ব গুণ — ' + planetPh(s12) + ' (বৃহজ্জাতক ১৩.৭–৮)।' }));
    else {
      const inKendra = KENDRA.includes(c.H('mo')), conjAny = yp.some(k => c.conj(k, 'mo'));
      const allAsp = yp.concat('su').every(k => c.asp(k, 'mo'));
      const allKK = P7.every(k => [...KENDRA, 5, 9].includes(c.H(k)));
      const cancel = [];
      if (allAsp) cancel.push({ phala: 'সব গ্রহ চন্দ্রকে দেখছে — কেমদ্রুম নষ্ট; দীর্ঘায়ু, রাজযোগী, ধনভাণ্ডারপূর্ণ।', src: ['bphs 19.48'] });
      if (allKK) cancel.push({ phala: 'সব গ্রহ কেন্দ্র-কোণে — কেমদ্রুম অশুভ ফল ছেড়ে বিচিত্র শুভ ফল দেয়।', src: ['bphs 19.49'] });
      add('chandra', R({ key: 'kemadruma', name: 'কেমদ্রুম', why: 'চন্দ্র থেকে দ্বিতীয় ও দ্বাদশে (রবি ছাড়া) কোনো গ্রহ নেই',
        phala: 'রাজবংশজাত হলেও মলিন, দুঃখী, নীচ, নিঃস্ব, ভৃত্য, খল।', src: ['bj 13.3', 'bj 13.6', 'lj 12.1', 'lj 12.3', 'bphs 19.43', 'bphs 19.47'],
        alt: [{ phala: `অন্য আচার্যদের মতে চন্দ্র কেন্দ্রে থাকলে বা গ্রহযুক্ত হলে কেমদ্রুম হয় না — এখানে চন্দ্র ${inKendra ? 'কেন্দ্রে আছে' : 'কেন্দ্রে নেই'}${conjAny ? ', গ্রহযুক্ত' : ', গ্রহযুক্ত নয়'}; সেই মতে ${inKendra || conjAny ? 'যোগ হয় না' : 'যোগ থাকে'}।`, src: ['bj 13.3'] }, ...cancel] }));
    }
    // Vasumat — 13.9 / 19.42
    const cnt = from => ['me', 'ju', 've'].filter(k => c.benefic(k) && UPACAYA.includes(c.H(k, from)));
    const fl = cnt(c.L), fm = cnt(mo);
    const best = fl.length === 3 ? ['অতিধনী', 'লগ্ন'] : fm.length === 3 ? ['ধনী', 'চন্দ্র'] : Math.max(fl.length, fm.length) === 2 ? ['মধ্যম ধন', ''] : Math.max(fl.length, fm.length) === 1 ? ['অল্প ধন', ''] : null;
    if (best) add('dhana', R({ key: 'vasumat', name: 'উপচয়ে শুভগ্রহ', why: `লগ্ন থেকে উপচয়ে: ${list(fl) || 'কেউ নয়'}; চন্দ্র থেকে: ${list(fm) || 'কেউ নয়'}`,
      phala: best[0] + '। এই ফল অন্য অশুভ ফল থাকলেও প্রবল।', src: ['bj 13.9', 'bphs 19.42'], alt: [{ phala: 'বৃহৎপরাশর চন্দ্র থেকে গণনা করেন: তিনটিতে ধার্মিক মহাধনী, দুটিতে মধ্যম, একটিতে অল্প ধন।', src: ['bphs 19.42'] }] }));
    else add('daridrya', R({ key: 'novasu', name: 'উপচয়ে শুভগ্রহ নেই', why: 'লগ্ন ও চন্দ্র — কোনোটি থেকেই উপচয়ে (৩, ৬, ১০, ১১) শুভগ্রহ নেই', phala: 'দরিদ্র, দুঃখী।', src: ['bphs 19.42'] }));

    // Sun yogas — Bṛhatparāśara 19.51–54; Laghujātaka 12.6; Bṛhajjātaka 22.4
    const sp = P7.filter(k => k !== 'su' && k !== 'mo');
    const v2 = sp.filter(k => c.H(k, su) === 2), v12 = sp.filter(k => c.H(k, su) === 12);
    const dignified = ks => ks.every(k => { const d = c.dig(k); return d.ucca || d.sva || d.friend; });
    const extra = ks => dignified(ks) ? ' যোগকারী গ্রহ নিজ, মিত্র বা উচ্চগৃহে — বহু ধন-সুখ, রাজতুল্য।' : '';
    if (v2.length && v12.length) add('surya', R({ key: 'ubhaya', name: 'উভয়চরী', why: `রবি থেকে দ্বিতীয়ে ${list(v2)}, দ্বাদশে ${list(v12)}`,
      phala: 'সর্বসহ, অতি স্থির, খুব সমৃদ্ধ, সত্ত্বাধিক, সুষম দেহ, সরলদৃষ্টি, প্রবল শ্রী।' + extra([...v2, ...v12]), src: ['bphs 19.51', 'bphs 19.54'] }));
    else if (v2.length) add('surya', R({ key: 'vesi', name: 'বেশি', why: `রবি থেকে দ্বিতীয়ে ${list(v2)}`,
      phala: 'দয়ালু, দেহের সামনের অংশ স্থূল, বাক্‌পটু অথচ অলস, তির্যক দৃষ্টি।' + extra(v2), src: ['bphs 19.51', 'bphs 19.53', 'lj 12.6'],
      note: v2.some(c.benefic) ? 'বেশিস্থানে শুভগ্রহ — জন্ম শুভ (বৃহজ্জাতক ২২.৪)।' : null, noteSrc: v2.some(c.benefic) ? ['bj 22.4'] : null }));
    else if (v12.length) add('surya', R({ key: 'vasi', name: 'বোশি (বাশি)', why: `রবি থেকে দ্বাদশে ${list(v12)}`,
      phala: 'মন্দদৃষ্টি, বহুকর্মা, নিচের দিকে তাকায়, দেহের সামনের অংশ উঁচু, অসত্যবাদী।' + extra(v12), src: ['bphs 19.51-52'] }));
  }

  // ===== Nābhasa — Bṛhajjātaka 12, Laghujātaka 13 =====
  const NAB = {
    rajju: ['রজ্জু', 'ঈর্ষাপরায়ণ, বিদেশপ্রিয়, ভ্রমণপ্রিয়।', 'bj 12.11', 'lj 13.1'], musala: ['মুষল', 'মানী, ধনী, বহু কাজে ব্যস্ত।', 'bj 12.11', 'lj 13.1'],
    nala: ['নল', 'অঙ্গবৈকল্য, স্থির ধনী, দক্ষ।', 'bj 12.11', 'lj 13.1'], mala: ['মালা (স্রক্‌)', 'ভোগী।', 'bj 12.11', 'lj 13.2'], sarpa: ['সর্প', 'বহু দুঃখী।', 'bj 12.11', 'lj 13.2'],
    gada: ['গদা', 'যাজ্ঞিক, ধনী, সদা ধনে রুচি।', 'bj 12.13', 'lj 13.4'], sakata: ['শকট', 'গাড়ির জীবিকায় জীবন, রোগী, খারাপ স্ত্রী।', 'bj 12.13', 'lj 13.4'],
    vihaga: ['বিহগ', 'দূত, ভ্রমণকারী, কলহপ্রিয়।', 'bj 12.13', 'lj 13.4'], srngataka: ['শৃঙ্গাটক', 'চিরসুখী।', 'bj 12.13', 'lj 13.4'], hala: ['হল', 'কৃষক।', 'bj 12.13', 'lj 13.4'],
    vajra: ['বজ্র', 'জীবনের শুরু ও শেষে সুখী, সুভগ, অতিশূর।', 'bj 12.14', 'lj 13.7'], yava: ['যব', 'বীর্যবান, মধ্যবয়সে সুখী।', 'bj 12.14', 'lj 13.7'],
    kamala: ['কমল (পদ্ম)', 'বিখ্যাত কীর্তি, অপরিমিত সুখ ও গুণ।', 'bj 12.14', 'lj 13.10'], vapi: ['বাপী', 'অল্প কিন্তু স্থির সুখ, সঞ্চয়ী, দাতা নয়।', 'bj 12.14', 'lj 13.10'],
    yupa: ['যূপ', 'ত্যাগী, আত্মবান, শ্রেষ্ঠ যজ্ঞকারী।', 'bj 12.15', 'lj 13.7'], ishu: ['ইষু (শর)', 'হিংস্র, কারাধ্যক্ষ, তীর-নির্মাতা।', 'bj 12.15', 'lj 13.7'],
    sakti: ['শক্তি', 'নীচ, অলস, সুখ-ধনহীন।', 'bj 12.15', 'lj 13.7'], danda: ['দণ্ড', 'প্রিয়জনহীন, নীচ জীবিকা।', 'bj 12.15', 'lj 13.7'],
    nau: ['নৌ', 'কীর্তিমান, চঞ্চল সুখ, কৃপণ।', 'bj 12.16', 'lj 13.10'], kuta: ['কূট', 'মিথ্যাবাদী, নৌকাজীবী, কারারক্ষী।', 'bj 12.16', 'lj 13.10'],
    chatra: ['ছত্র', 'স্বজনের সুখদাতা, শেষজীবনে সুখী।', 'bj 12.16', 'lj 13.10'], capa: ['চাপ', 'শূর, জীবনের প্রথম ও শেষে সুখী।', 'bj 12.16', 'lj 13.10'],
    ardhacandra: ['অর্ধচন্দ্র', 'সুভগ, সুন্দর দেহ, প্রধান।', 'bj 12.17', 'lj 13.10'], samudra: ['সমুদ্র', 'রাজতুল্য ভোগী।', 'bj 12.17', 'lj 13.10'],
    cakra: ['চক্র', 'রাজাদের মুকুটের দ্যুতিতে রাঙা চরণ (সম্রাট)।', 'bj 12.17', 'lj 13.10'],
    vina: ['বীণা (বল্লকী)', 'দক্ষ, গীত-নৃত্যপ্রিয়।', 'bj 12.17', 'lj 13.12'], damini: ['দামিনী', 'দাতা, পরোপকারী, পশুপালক।', 'bj 12.18', 'lj 13.12'],
    pasa: ['পাশ', 'ধনার্জনকারী, অসৎ স্বভাব, ভৃত্য-আত্মীয়যুক্ত।', 'bj 12.18', 'lj 13.12'], kedara: ['কেদার', 'কৃষক, বহুজনের উপকারী।', 'bj 12.18', 'lj 13.12'],
    sula: ['শূল', 'শূর, আহত, ধনে রুচি কিন্তু নির্ধন।', 'bj 12.18', 'lj 13.12'], yuga: ['যুগ', 'নির্ধন বা পাষণ্ড।', 'bj 12.19', 'lj 13.12'],
    gola: ['গোল', 'নির্ধন, মলিন, জ্ঞানী, নিকৃষ্ট শিল্পী, অলস, ভ্রমণকারী।', 'bj 12.19', 'lj 13.12'],
  };
  const DEF = { rajju: 'bj 12.2', musala: 'bj 12.2', nala: 'bj 12.2', mala: 'bj 12.2', sarpa: 'bj 12.2', gada: 'bj 12.4', sakata: 'bj 12.4', vihaga: 'bj 12.4', srngataka: 'bj 12.4', hala: 'bj 12.4',
    vajra: 'bj 12.5', yava: 'bj 12.5', kamala: 'bj 12.5', vapi: 'bj 12.5', yupa: 'bj 12.7', ishu: 'bj 12.7', sakti: 'bj 12.7', danda: 'bj 12.7',
    nau: 'bj 12.8', kuta: 'bj 12.8', chatra: 'bj 12.8', capa: 'bj 12.8', ardhacandra: 'bj 12.8', samudra: 'bj 12.9', cakra: 'bj 12.9' };
  const LJDEF = { rajju: 'lj 13.1', musala: 'lj 13.1', nala: 'lj 13.1', mala: 'lj 13.2', sarpa: 'lj 13.2', gada: 'lj 13.3', sakata: 'lj 13.3', vihaga: 'lj 13.3', srngataka: 'lj 13.3', hala: 'lj 13.4',
    vajra: 'lj 13.5', yava: 'lj 13.5', kamala: 'lj 13.5', vapi: 'lj 13.5', yupa: 'lj 13.6', ishu: 'lj 13.6', sakti: 'lj 13.6', danda: 'lj 13.6',
    nau: 'lj 13.8', kuta: 'lj 13.8', chatra: 'lj 13.8', capa: 'lj 13.8', ardhacandra: 'lj 13.8', samudra: 'lj 13.9', cakra: 'lj 13.9' };
  function nabhasa(c) {
    const hs = P7.map(k => c.H(k)), set = new Set(hs);
    const only = arr => hs.every(h => arr.includes(h)), all = arr => arr.every(h => set.has(h));
    const found = [];
    const mods = P7.map(k => c.sign(k) % 3);
    if (mods.every(m => m === 0)) found.push(['rajju', 'সব গ্রহ চররাশিতে']);
    if (mods.every(m => m === 1)) found.push(['musala', 'সব গ্রহ স্থিররাশিতে']);
    if (mods.every(m => m === 2)) found.push(['nala', 'সব গ্রহ দ্বিস্বভাব রাশিতে']);
    const kb = KENDRA.flatMap(h => c.inH(h)), ben = P7.filter(c.benefic), mal = P7.filter(c.malefic);
    const kendraCount = f => KENDRA.filter(h => c.inH(h).some(f)).length;
    if (kendraCount(c.benefic) >= 3 && !kb.some(c.malefic)) found.push(['mala', 'তিন কেন্দ্রে শুভগ্রহ, কেন্দ্রে পাপ নেই']);
    if (kendraCount(c.malefic) >= 3 && !kb.some(c.benefic)) found.push(['sarpa', 'তিন কেন্দ্রে পাপগ্রহ, কেন্দ্রে শুভ নেই']);
    for (const pr of [[1, 4], [4, 7], [7, 10], [10, 1]]) if (only(pr) && all(pr)) found.push(['gada', `সব গ্রহ পাশাপাশি দুই কেন্দ্রে (${BN(pr[0])}, ${BN(pr[1])})`]);
    if (only([1, 7]) && all([1, 7])) found.push(['sakata', 'সব গ্রহ লগ্ন ও সপ্তমে']);
    if (only([4, 10]) && all([4, 10])) found.push(['vihaga', 'সব গ্রহ চতুর্থ ও দশমে']);
    if (only([1, 5, 9]) && all([1, 5, 9])) found.push(['srngataka', 'সব গ্রহ ১, ৫, ৯-এ']);
    for (const t of [[2, 6, 10], [3, 7, 11], [4, 8, 12]]) if (only(t) && all(t)) found.push(['hala', `সব গ্রহ ${t.map(BN).join(', ')}-এ`]);
    if (only(KENDRA)) {
      const s17 = [1, 7].flatMap(h => c.inH(h)), s410 = [4, 10].flatMap(h => c.inH(h));
      if (s17.length && s410.length && s17.every(c.benefic) && s410.every(c.malefic)) found.push(['vajra', 'শুভগ্রহ ১ ও ৭-এ, পাপগ্রহ ৪ ও ১০-এ']);
      else if (s17.length && s410.length && s17.every(c.malefic) && s410.every(c.benefic)) found.push(['yava', 'পাপগ্রহ ১ ও ৭-এ, শুভগ্রহ ৪ ও ১০-এ']);
      else if (all(KENDRA) && ben.length && mal.length) found.push(['kamala', 'সব গ্রহ চার কেন্দ্রে, শুভ-পাপ মিশ্র']);
    }
    if (only([2, 5, 8, 11]) || only([3, 6, 9, 12])) found.push(['vapi', 'সব গ্রহ কেন্দ্রের বাইরে — ' + (only([2, 5, 8, 11]) ? 'পণফরে' : 'আপোক্লিমে')]);
    const run = (start, n) => Array.from({ length: n }, (_, i) => (start + i - 1) % 12 + 1);
    [['yupa', 1], ['ishu', 4], ['sakti', 7], ['danda', 10]].forEach(([y, s]) => { const r = run(s, 4); if (only(r) && all(r)) found.push([y, `সব গ্রহ ${r.map(BN).join(', ')}-এ`]); });
    for (let s = 1; s <= 12; s++) { const r = run(s, 7); if (!(only(r) && all(r))) continue;
      const y = { 1: 'nau', 4: 'kuta', 7: 'chatra', 10: 'capa' }[s] || 'ardhacandra'; found.push([y, `সাত গ্রহ ${BN(s)} থেকে পরপর সাত ঘরে`]); }
    if (only([2, 4, 6, 8, 10, 12]) && all([2, 4, 6, 8, 10, 12])) found.push(['samudra', 'দ্বিতীয় থেকে এক ঘর অন্তর ছয় ঘরে']);
    if (only([1, 3, 5, 7, 9, 11]) && all([1, 3, 5, 7, 9, 11])) found.push(['cakra', 'লগ্ন থেকে এক ঘর অন্তর ছয় ঘরে']);
    const nonAshraya = found.filter(f => !['rajju', 'musala', 'nala'].includes(f[0]));
    for (const [y, why] of found) {
      const [name, ph, res, ljres] = NAB[y];
      const ashraya = ['rajju', 'musala', 'nala'].includes(y);
      add('nabhasa', R({ key: 'nab.' + y, name: name + ' যোগ', why, phala: ph, src: [DEF[y], res, LJDEF[y], ljres].filter((x, i, a) => x && a.indexOf(x) === i),
        note: ashraya && nonAshraya.length ? 'আশ্রয়যোগ অন্য যোগের সঙ্গে মিশলে নিষ্ফল — যার সঙ্গে মেশে সেই যোগই ফল দেয় (বৃহজ্জাতক ১২.১২)।'
          : y === 'vajra' ? 'বরাহমিহির নিজেই বলেছেন — সূর্য থেকে চতুর্থে বুধ-শুক্র থাকতে পারে না, তাই এই যোগ পূর্বশাস্ত্রমাত্র (১২.৬)।'
          : y === 'vapi' ? 'শ্লোকে "কেন্দ্রের বাইরে"; প্রচলিত টীকা অনুযায়ী সব গ্রহ পণফরে বা সব আপোক্লিমে।'
          : ['mala', 'sarpa'].includes(y) ? 'অন্য আচার্যেরা বলেন, কেন্দ্রস্থ গ্রহে এরা যব-কমল প্রভৃতির সমান হয়ে যায় — পৃথক ফল নেই (১২.৩)।' : null,
        noteSrc: ashraya ? ['bj 12.12'] : y === 'vajra' ? ['bj 12.6'] : ['mala', 'sarpa'].includes(y) ? ['bj 12.3'] : null }));
    }
    if (!found.length) {
      const n = set.size, y = ['', 'gola', 'yuga', 'sula', 'kedara', 'pasa', 'damini', 'vina'][n], [name, ph, res, ljres] = NAB[y];
      add('nabhasa', R({ key: 'nab.' + y, name: name + ' যোগ (সংখ্যাযোগ)', why: `সাত গ্রহ ${BN(n)}টি রাশিতে; অন্য কোনো নাভসযোগ নেই`, phala: ph, src: ['bj 12.10', res, 'lj 13.11', ljres] }));
    }
    if (sec.nabhasa) sec.nabhasa[0].note2 = 'নাভসযোগ সব দশাতেই নিয়ত ফল দেয় (বৃহজ্জাতক ১২.১৯)। রাহু-কেতু গণনায় নেই।';
  }

  // ===== Wealth — Bṛhatparāśara 23, 16, 21; Bṛhajjātaka 10 =====
  const KARMA_SRC = { su: 'পিতার', mo: 'মাতার', ma: 'শত্রুর', me: 'মিত্রের', ju: 'ভাইয়ের', ve: 'স্ত্রীর', sa: 'ভৃত্যের' };
  const AJIVA = { su: 'ঘাস, সোনা, পশম, ঔষধ প্রভৃতি', mo: 'কৃষি, জলজ দ্রব্য, স্ত্রীর আশ্রয়', ma: 'ধাতু, আগুন, অস্ত্র, সাহসিক কাজ', me: 'লেখা, গণিত, কাব্য, শিল্প',
    ju: 'ব্রাহ্মণ, দেবতা, খনি ও ধর্মকর্ম', ve: 'মণি, রুপো, গরু-মহিষ', sa: 'পরিশ্রম, বধ, ভারবহন, নীচ শিল্প' };
  // Phaladīpikā 5: the fuller list of each navāṃśa-lord's livelihoods (5.2–8), the givers by the tenth's occupant (5.1)
  const PHD5 = { su: ['ফলবৃক্ষ, মন্ত্রজপ, শঠতা, দ্যূত, মিথ্যা, কম্বল (পশম), ভেষজ (চিকিৎসা), ধাতুক্রিয়া বা রাজসেবা', 'phd 5.2'], mo: ['জলজ দ্রব্যের (মুক্তা, মৎস্যাদি) ক্রয়-বিক্রয়, কৃষিকর্ম, গো-মহিষ পালন, তীর্থাটন, স্ত্রী-আশ্রয় বা বস্ত্র-ব্যবসায়', 'phd 5.3'],
    ma: ['ধাতু, রণপ্রহার (সৈন্যবৃত্তি), রন্ধনশালা, ভূমি, স্বর্ণ, অস্ত্র ও সাহসিক কার্য, ম্লেচ্ছাশ্রয় বা সূচক/চৌর্যবৃত্তি', 'phd 5.4'], me: ['কাব্য, আগমশাস্ত্র, লিপিকর্ম (লেখক), জ্যোতিষ ও গণিতবিদ্যা, পরার্থে বেদাধ্যয়ন ও জপ এবং পৌরোহিত্য', 'phd 5.5'],
    ju: ['ব্রাহ্মণ ও দেবতার আশ্রয়, রাজানুগ্রহ, পুরাণ-শাস্ত্র-নীতিশাস্ত্র, ধর্মোপদেশ এবং কুসীদবৃত্তি (সুদে অর্থলগ্নি/ব্যাংকিং)', 'phd 5.6'], ve: ['স্ত্রী-আশ্রয়, গো-মহিষ-গজ-অশ্ব, তৌর্যত্রিক (নৃত্য-গীত-বাদ্য), রৌপ্য, সুগন্ধি দ্রব্য, দুগ্ধ, অলংকার, বস্ত্র, অমাত্যগুণ ও কবিত্ব', 'phd 5.7'],
    sa: ['ফল-মূল বিক্রয়, কায়িক শ্রম, দাস্যবৃত্তি, নীচধন, কুধান্য, ভারবহন, দারুশিল্প (কাষ্ঠশিল্প) ও বধকর্ম', 'phd 5.8'] };
  const PHD5_GIVER = { su: 'পিতা', mo: 'মাতা', ma: 'শত্রু বা ভ্রাতা', me: 'মিত্র', ju: 'ভ্রাতা/গুরু', ve: 'স্ত্রীধন', sa: 'ভৃত্য' };
  const DIR4 = ['পূর্ব', 'দক্ষিণ', 'পশ্চিম', 'উত্তর'];          // Bṛhajjātaka 1.11: Meṣa, Vṛṣa, Mithuna, Karka with their trines
  // for each reference (lagna, Moon, Sun): the tenth, its lord, the lord's navāṃśa and its lord, and what 5.9 reads from them
  function karmajiva(c) {
    return [['লগ্ন', c.L], ['চন্দ্র', c.sign('mo')], ['রবি', c.sign('su')]].map(([n, s]) => {
      const t = (s + 9) % 12, l = LORD[t], ns = c.g[l].vargas[9], nl = LORD[ns];
      const occ = P7.filter(k => c.sign(k) === t), lordOn = occ.includes(l) || c.aspS(l, t), others = occ.filter(k => k !== l);
      const mov = ns % 3;                                          // 0 cara, 1 sthira, 2 dvisvabhāva
      return { n, t, l, ns, nl, occ, lordOn, others, mov, dir10: DIR4[t % 4], dirN: DIR4[ns % 4], text: PHD5[nl][0], src: PHD5[nl][1], givers: occ.map(k => PHD5_GIVER[k]) };
    });
  }
  function dhana(c) {
    const L = n => c.lordOf(n), h5 = (c.L + 4) % 12, h11 = c.inH(11);
    const five = [
      { s: [1, 6], k: 've', eleven: ['sa'], v: 'bphs 23.1-2', see: true },
      { s: [2, 5], k: 'me', eleven: ['mo', 'ma'], v: 'bphs 23.2-3' },
      { s: [9, 10], k: 'sa', eleven: ['me'], v: 'bphs 23.3-4' },
      { s: [4], k: 'su', eleven: ['ju', 'mo'], v: 'bphs 23.4-5', note: 'মুদ্রিত পাঠ "रवीन्दु" (একাদশে রবি-চন্দ্র) — রবি পঞ্চমে থাকায় তা অসম্ভব; প্রচলিত পাঠ "गुरुचन्द्र" অনুযায়ী বৃহস্পতি-চন্দ্র ধরা হলো।' },
      { s: [9, 10], k: 'sa', eleven: ['ma'], v: 'bphs 23.5' },
      { s: [8, 11], k: 'ju', eleven: ['mo', 'ma'], v: 'bphs 23.6' },
    ];
    for (const f of five) if (f.s.includes(h5) && (c.H(f.k) === 5 || (f.see && c.aspS(f.k, h5))) && f.eleven.every(k => h11.includes(k)))
      add('dhana', R({ key: 'bp23.' + f.v, name: 'পঞ্চম-একাদশের ধনযোগ', why: `পঞ্চম ${RN[h5]}, সেখানে ${GN[f.k]}${c.H(f.k) === 5 ? '' : 'র দৃষ্টি'}; একাদশে ${list(f.eleven)}`, phala: 'বহু ধনের নায়ক।', src: [f.v], note: f.note || null }));
    const lag = [
      { s: [4], k: 'su', w: ['ma', 'ju'], v: 'bphs 23.7', ph: 'ধনযুক্ত।' }, { s: [3], k: 'mo', w: ['ju', 'ma'], v: 'bphs 23.8', ph: 'অবশ্যই ধনী।' },
      { s: [0, 7], k: 'ma', w: ['me', 've', 'sa'], v: 'bphs 23.9', ph: 'শ্রীমান।', note: 'শ্লোকের "सोम" এখানে বুধ (সৌম্য) অর্থে ধরা — পাঠ-টীকা দেখুন।' },
      { s: [8, 11], k: 'ju', w: ['me', 'ma'], v: 'bphs 23.10', ph: 'ধনেশ্বর।' }, { s: [2, 5], k: 'me', w: ['sa', 've'], v: 'bphs 23.11', ph: 'ধনী।' }, { s: [1, 6], k: 've', w: ['sa', 'me'], v: 'bphs 23.12', ph: 'ধনী।' },
    ];
    for (const f of lag) if (f.s.includes(c.L) && c.H(f.k) === 1 && f.w.every(x => c.cOrA(x, f.k)))
      add('dhana', R({ key: 'bp23l.' + f.v, name: 'লগ্নের ধনযোগ', why: `${RN[c.L]} লগ্নে ${GN[f.k]}, সঙ্গে বা দৃষ্টিতে ${list(f.w)}`, phala: f.ph, src: [f.v], note: f.note || null }));
    // 16.36–38
    const l2 = L(2), l11 = L(11);
    if (l2 === 'ju' && (c.H('ju') === 2 || c.conj('ju', 'ma'))) add('dhana', R({ key: 'bp16.36', name: 'দ্বিতীয়েশ বৃহস্পতি', why: c.H('ju') === 2 ? 'দ্বিতীয়েশ বৃহস্পতি দ্বিতীয়ে' : 'দ্বিতীয়েশ বৃহস্পতি মঙ্গলের সঙ্গে', phala: 'ধনবান।', src: ['bphs 16.36'] }));
    if (l2 !== l11 && (c.H(l2) === 11 || c.H(l11) === 2 || (KENDRA.includes(c.H(l2)) && KENDRA.includes(c.H(l11)))))
      add('dhana', R({ key: 'bp16.37', name: 'দ্বিতীয়েশ-একাদশেশ', why: `দ্বিতীয়েশ ${GN[l2]} ${ORD[c.H(l2)]}${c.H(l2) === 1 ? '' : ' ভাবে'}, একাদশেশ ${GN[l11]} ${ORD[c.H(l11)]}${c.H(l11) === 1 ? '' : ' ভাবে'}`, phala: 'ধনবান।', src: ['bphs 16.37'] }));
    if (KENDRA.includes(c.H(l2)) && [1, 5, 9].includes(c.hs(c.sign(l11), c.sign(l2))) && (c.cOrA('ju', l2) || c.cOrA('ve', l2)))
      add('dhana', R({ key: 'bp16.38', name: 'কেন্দ্রস্থ দ্বিতীয়েশ', why: `দ্বিতীয়েশ ${GN[l2]} কেন্দ্রে, একাদশেশ তার ত্রিকোণে, বৃহস্পতি/শুক্রের যোগ-দৃষ্টি`, phala: 'ধনলাভ।', src: ['bphs 16.38'] }));
    // 21.25
    const e2 = ['mo', 'ju', 've'].filter(k => c.H(k) === 2 && c.dig(k).ucca && c.strength(k) > 0);
    if (e2.length) add('dhana', R({ key: 'bp21.25', name: 'দ্বিতীয়ে উচ্চস্থ শুভগ্রহ', why: `${list(e2)} দ্বিতীয়ে উচ্চে`, phala: 'শ্রী (সম্পদ) দেয়।', src: ['bphs 21.25'] }));
    // 20.10
    if ([3, 11].includes(c.hs(c.sign('mo'), c.sign('ve')))) add('dhana', R({ key: 'bp20.10', name: 'চন্দ্র-শুক্র তৃতীয়-একাদশে', why: 'চন্দ্র ও শুক্র পরস্পর থেকে ৩/১১-এ', phala: 'বাহন ও ধনযুক্ত।', src: ['bphs 20.10'] }));
    // Bṛhajjātaka 10.4
    const b112 = ['me', 'ju', 've', 'mo'].filter(k => c.benefic(k) && c.strength(k) >= 0.25 && [11, 1, 2].includes(c.H(k)));
    if (b112.length) add('dhana', R({ key: 'bj10.4', name: 'লগ্ন-দ্বিতীয়-একাদশে বলী শুভগ্রহ', why: b112.map(k => `${GN[k]} ${ORD[c.H(k)]}`).join(', '), phala: 'নানা উপায়ে ধন।', src: ['bj 10.4'] }));
    // 2nd-house specifics — Bṛhatparāśara 24.15–18
    const in2 = c.inH(2);
    if (in2.includes('ma') && in2.includes('mo')) add(c.asp('me', 'mo') ? 'dhana' : 'daridrya', R({ key: 'bp24.15', name: 'দ্বিতীয়ে মঙ্গল-চন্দ্র', why: 'মঙ্গল ও চন্দ্র দ্বিতীয়ে' + (c.asp('me', 'mo') ? ', বুধের দৃষ্টিতে' : ''), phala: c.asp('me', 'mo') ? 'বুধের দৃষ্টিতে মহাধন।' : 'ধননাশক।', src: ['bphs 24.15'] }));
    if (in2.includes('sa')) add('daridrya', R({ key: 'bp24.15b', name: 'দ্বিতীয়ে শনি', why: 'শনি দ্বিতীয়ে', phala: 'নিঃস্বতা করে।', src: ['bphs 24.15-16'] }));
    if (in2.includes('su')) add(c.asp('sa', 'su') ? 'daridrya' : 'dhana', R({ key: 'bp24.16', name: 'দ্বিতীয়ে রবি', why: 'রবি দ্বিতীয়ে' + (c.asp('sa', 'su') ? ', শনির দৃষ্টিতে' : ', শনির দৃষ্টি নেই'), phala: c.asp('sa', 'su') ? 'সর্বদা নিঃস্ব।' : 'মহাধনী ও খ্যাত।', src: ['bphs 24.16'] }));
    const b2 = in2.filter(c.benefic);
    if (b2.length) {
      const bad = (b2.includes('ju') && c.asp('me', 'ju')) ? ['বৃহস্পতি বুধের দৃষ্টিতে — নির্ধন করে', 'bphs 24.17'] : (b2.includes('me') && c.asp('mo', 'me')) ? ['বুধ চন্দ্রের দৃষ্টিতে — সর্বস্ব নাশ', 'bphs 24.18'] : null;
      add(bad ? 'daridrya' : 'dhana', R({ key: 'bp24.17', name: 'দ্বিতীয়ে শুভগ্রহ', why: `${list(b2)} দ্বিতীয়ে`, phala: bad ? bad[0] + '।' : 'বহু ধন দেয়।', src: bad ? ['bphs 24.17', bad[1]] : ['bphs 24.17'] }));
    }
    // Planets in own signs — Laghujātaka 12.a2
    const own = P7.filter(k => c.dig(k).sva), fs = P7.filter(k => c.dig(k).friend);
    if (own.length) { const r = ['', 'কুলের সমান', 'কুলের চেয়ে বড়', 'আত্মীয়দের মান্য', 'ধনী', 'ভোগী', 'রাজতুল্য', 'রাজা'][own.length];
      add('dhana', R({ key: 'lj12.a2', name: 'স্বক্ষেত্রী গ্রহের সংখ্যা', why: `${list(own)} নিজ রাশিতে (${BN(own.length)}টি)${fs.length ? `; মিত্ররাশিতে ${list(fs)}` : ''}`, phala: r + '। মিত্ররাশিস্থ গ্রহে ফল কিছুটা কম।', src: ['lj 12.a2'] })); }
    // Livelihood — Bṛhajjātaka 10.1–3
    const t10 = [['লগ্ন', c.L], ['চন্দ্র', c.sign('mo')]].map(([n, s]) => [n, c.inH(10, s)]).filter(([, ks]) => ks.length);
    const aj = [['লগ্ন', c.L], ['চন্দ্র', c.sign('mo')], ['রবি', c.sign('su')]].map(([n, s]) => { const l = c.lordOf(10, s), nl = LORD[c.g[l].vargas[9]]; return `${n} থেকে দশমেশ ${GN[l]} — নবাংশপতি ${GN[nl]}: ${AJIVA[nl]}`; });
    add('dhana', R({ key: 'bj10', name: 'জীবিকা ও ধনাগমের উৎস (কর্মাজীব)', why: (t10.length ? t10.map(([n, ks]) => `${n} থেকে দশমে ${list(ks)}: ${ks.map(k => KARMA_SRC[k]).filter(Boolean).join(', ')} থেকে ধন`).join('; ') + '। ' : 'লগ্ন বা চন্দ্র থেকে দশমে গ্রহ নেই। ') + aj.join('; '),
      phala: 'লগ্ন, চন্দ্র ও রবির মধ্যে যে বলী, তার থেকে দশমেশের নবাংশপতির স্বভাব অনুযায়ী জীবিকা।', src: ['bj 10.1-3'] }));
    { const kj = karmajiva(c);
      add('dhana', R({ key: 'phd5', name: 'কর্মজীব — ফলদীপিকার বিস্তৃত তালিকা', kj,
        why: kj.map(x => `${x.n} থেকে দশম ${RN[x.t]}, দশমেশ ${GN[x.l]} ${RN[x.ns]} নবাংশে — নবাংশপতি ${GN[x.nl]}: ${x.text}`).join('; '),
        phala: 'লগ্ন, চন্দ্র ও রবির মধ্যে যে বলী তার থেকে দশমেশের নবাংশপতির কাজে জীবিকা; নবাংশপতি বলী হলে অনায়াসে প্রচুর, দুর্বল হলে অল্প; দশমে নিজপতির যোগ-দৃষ্টি বা স্থির নবাংশে স্বদেশে, অন্য গ্রহ বা চর নবাংশে পরদেশে অর্থলাভ।',
        src: ['phd 5.1-9'] })); }
  }

  // ===== Poverty — Bṛhatparāśara 24; Laghujātaka 12.a4 =====
  function daridrya(c) {
    const L = n => c.lordOf(n), m2 = L(2), m7 = L(7), mar = [m2, m7];
    const mk = k => mar.filter(x => x !== k).some(x => c.cOrA(x, k));
    const l1 = L(1), l12 = L(12), l6 = L(6), l8 = L(8);
    const push = (key, why, src, ph = 'নির্ধন।') => add('daridrya', R({ key, name: 'দারিদ্র্যযোগ', why, phala: ph, src: [src], note: 'মারকেশ = দ্বিতীয়েশ ও সপ্তমেশ (বৃহৎপরাশর ১৫.৫)।', noteSrc: ['bphs 15.5'] }));
    if (l1 !== l12 && c.H(l1) === 12 && c.H(l12) === 1 && (mk(l1) || mk(l12))) push('bp24.1', 'লগ্নেশ দ্বাদশে, দ্বাদশেশ লগ্নে, মারকেশের যোগ/দৃষ্টি', 'bphs 24.1');
    if ((c.H(l1) === 6 || (c.H(l6) === 1 && l6 !== l1)) && mar.some(x => x !== l1 && c.asp(x, l1))) push('bp24.2', c.H(l1) === 6 ? 'লগ্নেশ ষষ্ঠে, মারকেশের দৃষ্টিতে' : 'ষষ্ঠেশ লগ্নে, লগ্নেশ মারকেশের দৃষ্টিতে', 'bphs 24.2', 'মুখ্য বংশজাত হলেও নির্ধন।');
    if ((c.H('ke') === 1 && c.sign('ke') === c.sign('mo')) || (c.H(l1) === 8 && mk(l1))) push('bp24.3', c.H(l1) === 8 ? 'লগ্নেশ অষ্টমে, মারকেশের যোগ/দৃষ্টি' : 'লগ্ন ও চন্দ্র কেতুযুক্ত', 'bphs 24.3');
    if (TRIKA.includes(c.H(l1)) && P7.some(m => c.malefic(m) && c.conj(m, l1)) && mk(l1)) push('bp24.4', `লগ্নেশ ${ORD[c.H(l1)]} ভাবে পাপযুক্ত, মারকেশের যোগ/দৃষ্টি`, 'bphs 24.4', 'রাজবংশজাতও নির্ধন।');
    if ([l6, l8, l12].some(x => x !== l1 && c.conj(x, l1)) && P7.some(m => c.malefic(m) && c.asp(m, l1)) && !P7.some(b => c.benefic(b) && c.asp(b, l1)))
      push('bp24.5', 'লগ্নেশ ৬/৮/১২-এর অধিপতির সঙ্গে, পাপদৃষ্ট, শুভদৃষ্টি নেই', 'bphs 24.5', 'দরিদ্র।');
    if (c.H(L(5)) === 6 && c.H(L(9)) === 12 && mar.some(x => c.asp(x, L(5)) || c.asp(x, L(9)))) push('bp24.6', 'পঞ্চমেশ ষষ্ঠে, নবমেশ দ্বাদশে, মারকেশের দৃষ্টি', 'bphs 24.6');
    const pl = c.inH(1).filter(k => c.malefic(k) && k !== L(9) && k !== L(10));
    if (pl.some(k => mk(k))) push('bp24.7', `নবমেশ-দশমেশ নয় এমন পাপগ্রহ (${list(pl)}) লগ্নে, মারকেশের যোগ/দৃষ্টি`, 'bphs 24.7');
    const nl = LORD[c.g.mo.vargas[9]];
    if (nl !== m2 && nl !== m7 && (mk(nl) || [2, 7].includes(c.H(nl)))) push('bp24.9', `চন্দ্রের নবাংশপতি ${GN[nl]} মারকেশের সঙ্গে বা মারকস্থানে`, 'bphs 24.9');
    const ln = LORD[c.ch.lagna.vargas[9]];
    if (TRIKA.includes(c.H(l1)) && TRIKA.includes(c.H(ln)) && (mk(l1) || mk(ln))) push('bp24.10', `লগ্নেশ ও লগ্ন-নবাংশেশ ${GN[ln]} ৬/৮/১২-এ, মারকেশের যোগ/দৃষ্টি`, 'bphs 24.10');
    const good = [1, 4, 5, 7, 9, 10], badH = [6, 8, 12];
    const mal = P7.filter(c.malefic), ben = P7.filter(c.benefic);
    if (mal.every(k => good.includes(c.H(k))) && ben.every(k => badH.includes(c.H(k))))
      add('daridrya', R({ key: 'bp24.11', name: 'শুভস্থানে পাপ, পাপস্থানে শুভ', why: 'সব পাপগ্রহ কেন্দ্র-ত্রিকোণে, সব শুভগ্রহ ৬/৮/১২-এ', phala: 'ধনকষ্ট, অন্নকষ্ট।', src: ['bphs 24.11'], note: 'শুভস্থান = কেন্দ্র-ত্রিকোণ, পাপস্থান = ৬/৮/১২ ধরা হয়েছে।' }));
    // Laghujātaka 12.a4
    const low = P7.filter(k => c.dig(k).nica || (c.dig(k).enemy && !c.dig(k).sva));
    if (low.length) { const r = ['', 'নির্ধন', 'দুঃখী', 'মূঢ়', 'রোগী', 'বন্ধনভাগী', 'সন্তপ্ত', 'বধভাগী'][low.length];
      add('daridrya', R({ key: 'lj12.a4', name: 'নীচ বা শত্রুরাশিতে গ্রহ', why: `${list(low)} নীচ বা শত্রুরাশিতে (${BN(low.length)}টি)`, phala: r + '।', src: ['lj 12.a4'], sensitive: low.length >= 4 })); }
  }

  // ===== Pravrajyā — Bṛhajjātaka 15; Laghujātaka 12.11–13 =====
  const PRAV = { ma: ['শাক্য (বৌদ্ধ ভিক্ষু)', 'রক্তপট'], me: ['আজীবিক', 'আজীবিক'], ju: ['ভিক্ষু', 'ভিক্ষু'], mo: ['বৃদ্ধশ্রাবক', 'বৃদ্ধশ্রাবক'], ve: ['চরক', 'চরক'], sa: ['নির্গ্রন্থ', 'নির্গ্রন্থ'], su: ['বনবাসী ফলাহারী', 'তাপস'] };
  function pravrajya(c, hasRaja) {
    for (let s = 0; s < 12; s++) {
      const grp = P7.filter(k => c.sign(k) === s && c.strength(k) > 0);
      if (grp.length < 4) continue;
      const best = grp.slice().sort((a, b) => c.strength(b) - c.strength(a))[0];
      const ast = c.asta(best), ast2 = best !== 'su' && c.sign('su') === s;
      const dfeat = grp.filter(k => k !== best && c.strength(k) >= c.strength(best));
      add('pravrajya', R({ key: 'prav' + s, name: 'প্রব্রজ্যা যোগ', why: `${RN[s]}ে ${BN(grp.length)}টি বলী গ্রহ (${list(grp)}); সবচেয়ে বলী ${GN[best]}`,
        phala: `${PRAV[best][0]} রূপে প্রব্রজ্যা।` + (ast || ast2 ? ' কারক গ্রহ রবির কাছে অস্তগত — দীক্ষা হয় না, তবে সেই সম্প্রদায়ে ভক্তি থাকে।' : '') + (dfeat.length ? ` সমবলী ${list(dfeat)} — বলীটি পরাজিত হলে সন্ন্যাস থেকে চ্যুতি বা কেবল প্রার্থনামাত্রে দীক্ষা।` : ''),
        src: ['bj 15.1-2'], alt: [{ phala: `লঘুজাতকের তালিকায়: ${PRAV[best][1]}। বহু বলী গ্রহে তত প্রকার প্রব্রজ্যা, প্রথমে সবচেয়ে বলীটির।`, src: ['lj 12.11-13'] }],
        note: 'বল এখানে মর্যাদাভিত্তিক (বৃহজ্জাতক ২০.১১); ষড়্‌বল ও গ্রহযুদ্ধ এখনো দেখা হয় না।' }));
    }
    // 15.3
    const jl = LORD[c.sign('mo')];
    const jlUnseen = !P7.some(k => k !== jl && c.asp(k, jl));
    const a1 = jl !== 'sa' && jlUnseen && c.asp(jl, 'sa'), a2 = jl !== 'sa' && c.asp('sa', jl) && c.strength(jl) < 0.25;
    const dk = LORD[c.g.mo.vargas[3]] === 'sa', na = ['ma', 'sa'].includes(LORD[c.g.mo.vargas[9]]);
    const a3 = (dk || na) && c.asp('sa', 'mo');
    if (a1 || a2 || a3) add('pravrajya', R({ key: 'bj15.3', name: 'দীক্ষাযোগ', why: a1 ? `জন্মরাশিপতি ${GN[jl]} অন্যের অদৃষ্ট হয়ে শনিকে দেখছে` : a2 ? `শনি দুর্বল জন্মরাশিপতি ${GN[jl]}-কে দেখছে` : `চন্দ্র ${dk ? 'শনির দ্রেষ্কাণে' : 'মঙ্গল/শনির নবাংশে'}, শনির দৃষ্টিতে`,
      phala: 'দীক্ষা লাভ।', src: ['bj 15.3'] }));
    // 15.4
    if (['ju', 'mo'].every(k => c.asp('sa', k)) && c.aspS('sa', c.L) && c.H('ju') === 9)
      add('pravrajya', R({ key: 'bj15.4a', name: 'তীর্থকর যোগ', why: 'বৃহস্পতি, চন্দ্র ও লগ্ন শনিদৃষ্ট; বৃহস্পতি নবমে', phala: hasRaja ? 'রাজযোগে জাত হয়েও তীর্থকর (শাস্ত্রপ্রণেতা)।' : 'তীর্থকর (শাস্ত্রপ্রণেতা) — শ্লোকে রাজযোগের সঙ্গে বলা।', src: ['bj 15.4'] }));
    if (c.H('sa') === 9 && !P7.some(k => k !== 'sa' && c.asp(k, 'sa')))
      add('pravrajya', R({ key: 'bj15.4b', name: 'দীক্ষিত রাজা', why: 'শনি নবমে, কারও দৃষ্টি নেই', phala: hasRaja ? 'রাজযোগে জাত রাজা দীক্ষিত হয়।' : 'রাজযোগ থাকলে রাজা দীক্ষিত হয় — এখানে রাজযোগ পাওয়া যায়নি।', src: ['bj 15.4'] }));
  }

  // ===== Functional nature by lagna — Bṛhatparāśara 15.13–37 =====
  const FUNC = [
    { pa: ['sa', 'me', 've'], su: ['ju', 'su'], note: 'শনি-বৃহস্পতির যোগমাত্রে শুভ হয় না; বৃহস্পতি পরতন্ত্র।', hanta: ['ve'], v: 'bphs 15.13-15' },
    { pa: ['ju', 've', 'mo'], su: ['sa', 'su'], yk: ['sa'], note: 'বুধ অল্প ফল দেয়।', hanta: ['ju'], v: 'bphs 15.16-17' },
    { pa: ['ma', 'ju', 'su'], su: ['ve'], note: 'শনি-বৃহস্পতির যোগ মেষের মতো; চন্দ্র (দ্বিতীয়েশ হলেও) নিহন্তা নয়।', hanta: [], v: 'bphs 15.18-19' },
    { pa: ['ve', 'me'], su: ['ma', 'ju', 'mo'], yk: ['ma'], hanta: ['sa'], v: 'bphs 15.20-21' },
    { pa: ['me', 've', 'sa'], su: ['ma', 'ju', 'su'], note: 'বৃহস্পতি-শুক্রের যোগমাত্রে শুভ হয় না।', hanta: ['me'], v: 'bphs 15.22-23' },
    { pa: ['ma', 'ju', 'mo'], su: ['ve'], yk: ['ve', 'me'], hanta: ['ve'], v: 'bphs 15.24-25' },
    { pa: ['ju', 'su', 'ma'], su: ['sa', 'me'], yk: ['mo', 'me'], hanta: ['ma'], v: 'bphs 15.26-27' },
    { pa: ['me', 'ma', 've'], su: ['ju', 'mo'], yk: ['su', 'mo'], hanta: ['ju'], v: 'bphs 15.28-29' },
    { pa: ['ve'], su: ['me', 'su'], yk: ['su', 'me'], hanta: ['sa'], v: 'bphs 15.30-31' },
    { pa: ['ma', 'ju', 'mo'], su: ['ve', 'me'], yk: ['ve'], hanta: ['sa'], v: 'bphs 15.32-33' },
    { pa: ['ju', 'mo', 'ma'], su: ['ve'], yk: ['ve'], hanta: ['ma', 'ju'], v: 'bphs 15.34-35' },
    { pa: ['sa', 've', 'su', 'me'], su: ['ma', 'mo'], yk: ['ma', 'ju'], note: 'মঙ্গল মারকস্থানের অধিপতি হয়েও নিহন্তা নয়।', hanta: ['sa', 'me'], v: 'bphs 15.36-37' },
  ];

  // ===== Bhāva =====
  const SIG = ['', 'দেহের রূপ, জ্ঞান, বর্ণ, বলাবল, শীল ও প্রকৃতি', 'ধন, ধান্য, কুটুম্ব, ধাতু-রত্ন', 'পরাক্রম, ভৃত্য, ভাইবোন, উপদেশ, যাত্রা', 'বাহন, আত্মীয়, মাতৃসুখ, নিধি, ক্ষেত্র ও গৃহ',
    'যন্ত্র-মন্ত্র, বিদ্যা, বুদ্ধি, রচনা, পুত্র', 'মামা, শত্রু, ক্ষত, সৎমা', 'স্ত্রী, যাত্রা, ব্যবসা, হারানো বস্তু', 'ঋণ, গুহ্যরোগ, পূর্বজন্ম-পরজন্ম', 'ভাগ্য, ধর্ম, শ্যালক, তীর্থযাত্রা',
    'রাজ্য, জীবিকা, মান, পিতা, প্রবাস', 'নানা প্রাপ্তি, লাভ, বৃদ্ধি, পশু', 'ব্যয়, শত্রুর বৃত্তান্ত, অন্তিম ফল (মোক্ষ)'];
  const SIG_AYU = { 2: 'মারক', 3: 'পিতামাতার মরণ', 6: 'মৃত্যুভয়', 7: 'নিজের মরণ', 8: 'মৃত্যুর রীতি (গতি)' };
  const KARAKA = ['', 'su', 'ju', 'ma', 'mo', 'ju', 'ma', 've', 'sa', 'ju', 'me', 'ju', 'sa'];   // Bṛhatparāśara 11.37
  // Bṛhajjātaka 20.1–9: each planet in each house from the lagna. '=su' means "like the Sun".
  const OCC = {
    su: ['', 'শূর, অনমনীয়, দুর্বল দৃষ্টি, নির্দয়', 'বহু দ্রব্য, রাজা ধন হরণ করে, মুখরোগ', 'বুদ্ধি ও পরাক্রম', 'সুখহীন, পীড়িতমনা', 'পুত্রহীন, নির্ধন', 'বলবান, শত্রুজয়ী',
      'স্ত্রীদের কাছে অপমান', 'অল্প পুত্র, দুর্বল দৃষ্টি', 'পুত্র, ধন, সুখ', 'সুখ ও শৌর্য', 'প্রচুর ধন', 'পতিত'],
    mo: ['', 'বোবা, উন্মত্ত, জড়, অন্ধ, হীন, বধির, ভৃত্য', 'ধনী, পরিবারযুক্ত', 'হিংস্র', 'চতুর্থ ভাবের (সুখ) ফলযুক্ত', 'পঞ্চম ভাবের (পুত্র) ফলযুক্ত', 'বহু শত্রু, কোমল দেহ, মন্দাগ্নি ও মন্দ কাম, তীক্ষ্ণ, অলস',
      'ঈর্ষাপরায়ণ, তীব্র কাম', 'বহুবুদ্ধি, রোগপীড়িত', 'সৌভাগ্য, পুত্র, মিত্র, আত্মীয়, ধন', 'কার্যসিদ্ধি; ধর্ম, ধন, বুদ্ধি, শৌর্য', 'খ্যাত, ভাবগুণযুক্ত', 'ক্ষুদ্র, অঙ্গহীন'],
    ma: ['', 'ক্ষতদেহ', 'কুৎসিত অন্নভোজী', '=su', '=su', '=su', '=su', '=su', '=su', 'পাপী', '=su', '=su', '=su'],
    me: ['', 'বিদ্বান', 'ধনী', 'অতি খল', 'পণ্ডিত', 'মন্ত্রী', 'শত্রুহীন', 'ধর্মজ্ঞ', 'বিখ্যাত গুণী', '=su', '=su', '=su', '=su'],
    ju: ['', 'বিদ্বান', 'সুবক্তা', 'কৃপণ', 'সুখী', 'বুদ্ধিমান', 'শত্রুহীন', 'পিতার চেয়ে শ্রেষ্ঠ', 'নীচ', 'তপস্বী', 'ধনী', 'লাভবান', 'খল'],
    ve: ['', 'কামকলায় নিপুণ, সুখী', '=ju', '=ju', '=ju', 'সুখী', '=ju', 'কলহপ্রিয়, রতিপ্রার্থী', '=ju', '=ju', '=ju', '=ju', 'ধনী'],
    sa: ['', 'ধন দেখে না, রোগী, কামবশ, অতি মলিন, শৈশবে পীড়িত, অলস বাক্য', '=su', '=su', '=su', '=su', '=su', '=su', '=su', '=su', '=su', '=su', '=su'],
  };
  const OCC_SRC = { su: 'bj 20.1-3', mo: 'bj 20.4-5', ma: 'bj 20.6', me: 'bj 20.6', ju: 'bj 20.7', ve: 'bj 20.8', sa: 'bj 20.9' };
  function occPhala(c, k) {
    const h = c.H(k), s = c.sign(k);
    let t = OCC[k][h], like = '';
    if (t[0] === '=') { like = t.slice(1); t = OCC[like][h]; }
    if (k === 'su' && h === 1) t += { 0: '; মেষে ধনী কিন্তু চোখে তিমির', 4: '; সিংহে রাতকানা', 6: '; তুলায় (নীচে) অন্ধ ও নির্ধন', 3: '; কর্কটে চোখে বুদ্‌বুদ' }[s] || '';
    if (k === 'mo' && h === 1 && [3, 0, 1].includes(s)) t = 'কর্কট, মেষ বা বৃষে লগ্নস্থ চন্দ্র — ধনী, বহুপুত্র (অন্য রাশিতে: বোবা, উন্মত্ত, জড় প্রভৃতি)';
    if (k === 'sa' && h === 1 && ([8, 11, 9, 10].includes(s) || s === 6)) t = 'বৃহস্পতির রাশি, নিজ রাশি বা উচ্চে লগ্নস্থ শনি — রাজতুল্য, গ্রাম-নগরপতি, সুবিদ্বান, সুন্দর দেহ';
    return { t, like, src: [OCC_SRC[k]].concat(like ? [OCC_SRC[like]] : []) };
  }
  // Bṛhatparāśara 17: verse for "lord of house X in house Y"
  const B17 = [null,
    { 1: 1, 2: 2, 11: 2, 3: 3, 6: 3, 10: 4, 4: 4, 5: 5, 7: 6, 12: 7, 8: 7, 9: 8 },
    { 1: 9, 2: 10, 3: 11, 4: 11, 5: 12, 6: 13, 7: 14, 8: 15, 9: 16, 11: 16, 10: 17, 12: 18 },
    { 1: 19, 11: 19, 2: 20, 3: 21, 4: 22, 10: 22, 5: 22, 6: 23, 8: 24, 7: 24, 12: 25, 9: 25 },
    { 1: 26, 2: 27, 3: 28, 11: 28, 4: 29, 5: 30, 9: 30, 6: 31, 7: 32, 12: 33, 8: 33, 10: 34 },
    { 1: 35, 3: 35, 8: 36, 2: 36, 4: 37, 5: 38, 6: 39, 12: 39, 7: 40, 9: 41, 10: 41, 11: 42 },
    { 7: 43, 11: 43, 1: 43, 10: 44, 2: 44, 3: 45, 4: 45, 5: 46, 6: 47, 8: 48, 12: 48, 9: 49 },
    { 1: 50, 7: 50, 9: 51, 2: 51, 3: 52, 11: 52, 10: 53, 4: 53, 5: 54, 8: 55, 6: 55, 12: 56 },
    { 1: 57, 7: 57, 2: 58, 3: 59, 4: 60, 10: [60, 65], 5: 61, 11: 61, 12: 62, 6: 62, 8: 63, 9: 64 },
    { 7: 66, 1: 66, 3: 67, 2: 67, 10: 68, 4: 68, 5: 69, 11: 69, 6: 70, 8: 70, 12: 70 },
    { 1: 71, 2: 72, 7: 72, 3: 72, 4: 73, 10: 73, 5: 74, 11: 74, 6: 75, 12: 75, 8: 76, 9: 77 },
    { 1: 78, 2: 79, 5: 79, 3: 80, 4: 80, 6: 81, 7: 82, 8: 82, 10: 83, 9: 83, 11: 84, 12: 85 },
    { 7: 86, 1: 86, 2: 87, 8: 87, 3: 88, 9: 88, 5: 89, 4: 89, 6: 90, 12: 90, 10: 91, 11: 91 },
  ];
  // Bṛhatparāśara 11.32–33: house counted from the significator planet
  const FROM_K = { 9: ['su', 'পিতা'], 4: ['mo', 'মাতা'], 3: ['ma', 'ভাই'], 6: ['me', 'মামা'], 5: ['ju', 'পুত্র'], 7: ['ve', 'স্ত্রী'] };

  function bhava(c, from, isLagna) {
    const out = [];
    const tl = [6, 8, 12].map(n => c.lordOf(n, from));
    for (let n = 1; n <= 12; n++) {
      const s = (from + n - 1) % 12, lord = LORD[s], lh = c.H(lord, from), occ = c.inH(n, from, [...P7, 'ra', 'ke']);
      const plus = [], minus = [], mixed = [];
      if ([...KENDRA, 5, 9].includes(lh)) plus.push({ t: `ভাবেশ ${GN[lord]} ${ORD[lh]}${lh === 1 ? '' : ' ভাবে'} (কেন্দ্র/কোণ)`, src: ['bphs 11.39'] });
      if (TRIKA.includes(lh)) { const pm = P7.some(m => m !== lord && c.malefic(m) && c.conj(m, lord));
        minus.push({ t: `ভাবেশ ${GN[lord]} ${ORD[lh]} ভাবে (দুঃস্থান)${pm ? ', পাপযুক্ত' : ''}`, src: pm ? ['bphs 16.23', 'bphs 24.8'] : ['bphs 24.8'] }); }
      const tc = tl.filter(t => t !== lord && c.conj(t, lord));
      if (tc.length && !TRIKA.includes(n)) minus.push({ t: `ভাবেশ ত্রিকেশ ${list(tc)}-এর সঙ্গে`, src: ['bphs 16.13-14', 'bphs 11.38'] });
      if (lh !== 1 && c.aspS(lord, s)) plus.push({ t: `ভাবেশ নিজ ভাবকে দেখছে`, src: ['bphs 16.15-16'] });
      const bAsp = P7.filter(k => c.benefic(k) && c.aspS(k, s)), mAsp = P7.filter(k => c.malefic(k) && c.aspS(k, s));
      if (bAsp.length) plus.push({ t: `শুভগ্রহের দৃষ্টি: ${list(bAsp)}`, src: ['bphs 16.15-16'] });
      const bWith = P7.filter(k => k !== lord && c.benefic(k) && c.conj(k, lord));
      if (bWith.length) plus.push({ t: `ভাবেশ শুভগ্রহ ${list(bWith)}-এর সঙ্গে`, src: ['bphs 16.15-16'] });
      const tIn = tl.filter(t => c.H(t, from) === n && t !== lord);
      if (tIn.length && !TRIKA.includes(n)) minus.push({ t: `ত্রিকেশ ${list(tIn)} এই ভাবে${mAsp.length ? `; পাপদৃষ্টি (${list(mAsp)})` : ''}`, src: ['bphs 24.8'] });
      if (TRIKA.includes(lh) && mAsp.length) minus.push({ t: `পাপগ্রহের দৃষ্টি: ${list(mAsp)}`, src: ['bphs 24.8'] });
      const ob = occ.filter(c.benefic), om = occ.filter(k => c.malefic(k));
      if (ob.length || om.length) mixed.push({ t: `ভাবে ${ob.length ? 'শুভগ্রহ ' + list(ob) : ''}${ob.length && om.length ? ', ' : ''}${om.length ? 'পাপগ্রহ ' + list(om) : ''}: শুভগ্রহে ভাবের বৃদ্ধি, পাপগ্রহে হানি` +
        (TRIKA.includes(n) ? '। সত্যাচার্যের মতে ৬, ৮, ১২-এ উল্টো — পাপগ্রহে শুভ, শুভগ্রহে অশুভ।' : '।'), src: ['bj 20.10'] });
      if (n === 6 && ob.length) plus.push({ t: 'ষষ্ঠে শুভগ্রহ — শত্রুনাশক', src: ['lj 12.r4'] });
      const kar = KARAKA[n], kh = c.H(kar);
      const fk = FROM_K[n] && isLagna ? (() => { const [k, who] = FROM_K[n], s2 = (c.sign(k) + n - 1) % 12, oc = c.inH(1, s2);
        return { t: `${who}: ${GN[k]} থেকে ${ORD[n]} ${RN[s2]} — অধিপতি ${GN[LORD[s2]]} (লগ্ন থেকে ${BN(c.H(LORD[s2]))}), ${oc.length ? 'সেখানে ' + list(oc) : 'শূন্য'}`, src: ['bphs 11.32-33'] }; })() : null;
      const b17 = isLagna ? B17[n][lh] : null;
      out.push({ n, sign: s, lord, lordHouse: lh, lordStrength: c.strength(lord), occ: occ.map(k => P7.includes(k) ? { k, ...occPhala(c, k), ...(isLagna ? {} : { t: null }) } : { k, t: 'রাহু-কেতু যে ভাবে বা যে ভাবেশের সঙ্গে থাকে, সেই ফল দেয়', src: ['bphs 15.12'] }),
        plus, minus, mixed, sig: SIG[n], sigAyu: SIG_AYU[n] || null, karaka: { k: kar, house: kh, strength: c.strength(kar), src: ['bphs 11.37'] }, fromKaraka: fk,
        b17: b17 ? [].concat(b17).map(v => `bphs 17.${v}`) : null,
        // the printed Bṛhatparāśara 17 gives no verse for the ninth lord in the ninth (66–70 cover 1, 7, 2, 3, 10, 4, 5, 11 and the trika)
        b17gap: isLagna && !b17 ? { t: `এই সংস্করণের বৃহৎপরাশর ১৭-এ ${ORD[n]}েশ ${ORD[lh]} ভাবে থাকার শ্লোক নেই (নবমেশের শ্লোক ৬৬–৭০-এ কেবল লগ্ন, ২, ৩, ৪, ৫, ৭, ১০, ১১ ও ত্রিক)। অন্য শ্লোকে নবমেশ নবমে থাকার কথা শর্তসহ আছে: বুধ পরমোচ্চাংশে থাকলে ছত্রিশ বছরের পরে বহু ভাগ্য (বৃ.প. ১৬.২০৭); শুক্র-বৃহস্পতিযুক্ত হলে সোনা, বস্ত্র, অলঙ্কার, অট্টালিকা, যানবাহন ও রাজপদ (ভাবপ্রকাশ ৫, নবম ভাব ৬)। সাধারণ নিয়মে ভাবেশ নিজ ভাবে থাকা সেই ভাবের পক্ষে শুভ।`,
          src: ['bphs 16.207', 'bhp 5.s9.06'], related: n === 9 && lh === 9 } : null });
    }
    return out;
  }

  // ===== Āyu / māraka / ariṣṭa (hidden by default) =====
  function ayu(c) {
    const f = FUNC[c.L], m2 = c.lordOf(2), m7 = c.lordOf(7);
    add('ayu', R({ key: 'maraka', name: 'মারক', why: `দ্বিতীয়েশ ${GN[m2]}, সপ্তমেশ ${GN[m7]}${['su', 'mo'].filter(x => x === m2 || x === m7).length ? ' (রবি-চন্দ্র মারক হয় না — ১৫.২)' : ''}`,
      phala: 'সপ্তমেশ ও দ্বিতীয়েশ মারক; দুটির মধ্যে সপ্তম প্রবল। ষষ্ঠ, অষ্টম, দ্বাদশের অধিপতি ও রাহু-কেতুও অশুভ।', src: ['bphs 15.2', 'bphs 15.5', 'bphs 15.8'] }));
    add('ayu', R({ key: 'hanta', name: `${RN[c.L]} লগ্নের নিহন্তা`, why: f.hanta.length ? `নিহন্তা: ${list(f.hanta)}` : 'এই লগ্নে কোনো গ্রহকে আলাদা নিহন্তা বলা হয়নি',
      phala: (f.hanta.length ? `${list(f.hanta)} মারকলক্ষণে নিহন্তা; অন্য পাপগ্রহ সাহচর্যে ফল দেয়।` : '') + (f.note ? ' ' + f.note : '') + ' নিজের দশা ও নিজেরই অন্তর্দশায় মৃত্যু দেয় না।', src: [f.v, 'bphs 15.38-39'] }));
    // Bālāriṣṭa — Bṛhajjātaka 6 with Laghujātaka 7
    const mo = 'mo', mal = P7.filter(c.malefic), ben = P7.filter(c.benefic);
    const moWithMal = mal.some(m => m !== mo && c.conj(m, mo)), moBenAsp = ben.some(b => b !== mo && c.asp(b, mo));
    const kendraBen = KENDRA.some(h => c.inH(h).some(c.benefic));
    const ar = [];
    if (mal.some(m => c.H(m) === 1) && mal.some(m => c.H(m) === 7) && moWithMal && !moBenAsp) ar.push(['লগ্নে ও সপ্তমে পাপগ্রহ, চন্দ্র পাপযুক্ত ও শুভদৃষ্টিহীন', 'bj 6.3', 'lj 7.6']);
    if (c.kshina && c.H(mo) === 12 && mal.some(m => c.H(m) === 1) && mal.some(m => c.H(m) === 8) && !kendraBen) ar.push(['ক্ষীণ চন্দ্র দ্বাদশে, পাপগ্রহ লগ্নে ও অষ্টমে, কেন্দ্রে শুভগ্রহ নেই', 'bj 6.4', 'lj 7.7']);
    if (moWithMal && [7, 12, 8, 1].includes(c.H(mo)) && !kendraBen && !moBenAsp) ar.push(['পাপযুক্ত চন্দ্র ৭/১২/৮/১-এ, শুভগ্রহ কেন্দ্রের বাইরে ও চন্দ্রকে দেখে না', 'bj 6.5', 'lj 7.5']);
    if ([6, 8].includes(c.H(mo))) {
      const pa = mal.some(m => m !== mo && c.asp(m, mo)), sa = moBenAsp;
      if (pa || sa) ar.push([`চন্দ্র ${ORD[c.H(mo)]} ভাবে ${pa && sa ? 'শুভ-পাপ উভয়ের' : pa ? 'পাপগ্রহের' : 'শুভগ্রহের'} দৃষ্টিতে — শ্লোকমতে ${pa && sa ? 'চার বছর' : pa ? 'শীঘ্র' : 'আট বছর'} পর্যন্ত অরিষ্ট`, 'bj 6.6', 'lj 7.1']);
    }
    if (c.H(mo) === 1 && mal.some(m => c.H(m) === 7)) ar.push(['লগ্নে চন্দ্র, সপ্তমে পাপগ্রহ', 'bj 6.8', 'lj 7.6']);
    if (c.H('sa') === 12 && c.H('su') === 9 && c.H(mo) === 1 && c.H('ma') === 8 && !(c.strength('ju') >= 0.25 && ['sa', 'su', mo, 'ma'].some(k => c.asp('ju', k))))
      ar.push(['শনি ১২, রবি ৯, চন্দ্র ১, মঙ্গল ৮-এ, বলী বৃহস্পতির দৃষ্টি নেই', 'bj 6.10', 'lj 7.9']);
    if (moWithMal && [5, 7, 9, 12, 1, 8].includes(c.H(mo)) && !['ve', 'me', 'ju'].some(k => c.strength(k) >= 0.25 && c.cOrA(k, mo)))
      ar.push(['পাপযুক্ত চন্দ্র ৫/৭/৯/১২/১/৮-এ, বলী শুক্র-বুধ-বৃহস্পতির যোগ-দৃষ্টি নেই', 'bj 6.11', 'lj 7.10']);
    if (c.kshina && c.H(mo) === 1 && mal.some(m => c.H(m) === 8) && mal.some(m => KENDRA.includes(c.H(m)) && m !== mo)) ar.push(['লগ্নে ক্ষীণ চন্দ্র, অষ্টমে ও কেন্দ্রে পাপগ্রহ', 'bj 6.7']);
    for (const [why, s1, s2] of ar) add('ayu', R({ key: 'ar' + s1, name: 'বালারিষ্ট (শৈশবের অরিষ্ট)', why, phala: 'শ্লোকমতে শিশুর মৃত্যুযোগ — অরিষ্টভঙ্গ থাকলে নষ্ট হয় (নিচে দেখুন)।', src: [s1, s2].filter(Boolean), sensitive: true }));
    // Ariṣṭabhaṅga — Laghujātaka 8
    const bh = [];
    if (c.H('ju') === 1 && c.strength('ju') >= 0.5) bh.push(['বলী বৃহস্পতি লগ্নে — বহু দুরিত শান্ত করে', 'lj 8.1']);
    const l1 = c.lordOf(1);
    if (c.strength(l1) >= 0.5 && !mal.some(m => m !== l1 && c.asp(m, l1)) && ben.some(b => b !== l1 && KENDRA.includes(c.H(b)) && c.asp(b, l1))) bh.push(['লগ্নেশ অতিবলী, পাপদৃষ্টিহীন, কেন্দ্রস্থ শুভগ্রহের দৃষ্টিতে — দীর্ঘায়ু', 'lj 8.2']);
    const drk = LORD[c.g.mo.vargas[3]];
    if (c.H(mo) === 8 && ['me', 'ju', 've'].includes(drk)) bh.push(['চন্দ্র অষ্টমে বুধ/বৃহস্পতি/শুক্রের দ্রেষ্কাণে — রক্ষা করে', 'lj 8.3']);
    if (c.H(mo) === 6 && ['me', 'ju', 've'].includes(drk)) bh.push(['চন্দ্র ষষ্ঠে বৃহস্পতি/শুক্র/বুধের দ্রেষ্কাণে — রক্ষা করে', 'lj 8.6']);
    const kb = ['me', 've', 'ju'].filter(k => KENDRA.includes(c.H(k)) && c.strength(k) >= 0.5);
    if (kb.length) { const withMal = kb.filter(k => mal.some(m => c.conj(m, k)));
      bh.push([`বলী ${list(kb)} কেন্দ্রে — অরিষ্টভঙ্গ` + (withMal.length ? `; ${list(withMal)} পাপযুক্ত — মতভেদ: শ্লোকের "क्रूरसहायो यद्यपि" অনুযায়ী পাপযুক্ত হলেও ভঙ্গ করে; প্রথম মুদ্রিত সংস্করণের হিন্দি অর্থে উল্টো (পাপযুক্ত হলে নয়)` : ''), 'lj 8.5']); }
    const full = !c.kshina;
    const bAround = [2, 12].every(h => c.inH(h, c.sign(mo)).some(c.benefic));
    if (full && bAround) bh.push(['পূর্ণ চন্দ্র দুই শুভগ্রহের মাঝে — সব অরিষ্ট নাশ', 'lj 8.7']);
    if (full && !c.day && c.elong < 180 && [6, 8].includes(c.H(mo))) bh.push(['শুক্লপক্ষে রাত্রিজন্ম, পূর্ণ চন্দ্র ৬/৮-এ — অরিষ্ট হয় না', 'lj 8.8']);
    if ((c.elong < 180 && !c.day) || (c.elong >= 180 && c.day)) if ([6, 8].includes(c.H(mo))) bh.push(['শুক্লপক্ষে রাতে বা কৃষ্ণপক্ষে দিনে জন্ম, চন্দ্র ৬/৮-এ — চন্দ্র পিতার মতো রক্ষা করে', 'lj 8.16']);
    if (KENDRA.includes(c.H('ju')) && c.strength('ju') >= 0.5) bh.push(['বলী বৃহস্পতি কেন্দ্রে — সব অরিষ্ট শান্ত', 'lj 8.9']);
    const ml = LORD[c.sign(mo)];
    if (KENDRA.includes(c.H(ml)) || ben.some(b => KENDRA.includes(c.H(b)))) bh.push([KENDRA.includes(c.H(ml)) ? `চন্দ্ররাশিপতি ${GN[ml]} কেন্দ্রে` : 'কেন্দ্রে শুভগ্রহ', 'lj 8.11']);
    if ([3, 6, 11].includes(c.H('ra')) && ben.some(b => c.aspS(b, c.sign('ra')))) bh.push(['রাহু ৩/৬/১১-এ শুভদৃষ্ট — সব দুরিত নাশ', 'lj 8.13']);
    if (P7.every(k => [2, 4, 5, 6, 7, 10].includes(c.sign(k)))) bh.push(['সব গ্রহ শীর্ষোদয় রাশিতে — স্বাভাবিক অরিষ্ট বিলীন', 'lj 8.14']);
    for (const [why, s] of bh) add('ayu', R({ key: 'bh' + s, name: 'অরিষ্টভঙ্গ', why, phala: 'অরিষ্টভঙ্গ।', src: [s], sensitive: true }));
    if (!ar.length) add('ayu', R({ key: 'noar', name: 'বালারিষ্ট', why: 'বৃহজ্জাতক ৬ / লঘুজাতক ৭-এর যে যোগগুলি এখানে যাচাই হয়, তার কোনোটি পাওয়া যায়নি', phala: '—', src: ['bj 6.1'], sensitive: true }));
  }

  function evaluate(ch) {
    for (const k of Object.keys(sec)) delete sec[k];
    const c = context(ch);
    mahapurusha(c); rajayoga(c); bphs19(c); chandra(c); nabhasa(c); dhana(c); daridrya(c);
    const hasRaja = !!(sec.raja && sec.raja.some(r => r.key !== 'bj11.1')) || !!sec.mahapurusha;
    pravrajya(c, hasRaja); ayu(c);
    const grahas = [...P7, 'ra', 'ke'].map(k => {
      const d = P7.includes(k) ? c.dig(k) : {};
      return { k, sign: c.sign(k), house: c.H(k), houseMoon: c.H(k, c.sign('mo')), dig: d, strength: c.strength(k), asta: c.asta(k), vakri: c.g[k].vakri && P7.includes(k),
        nature: c.benefic(k) ? 'শুভ' : 'পাপ', vargottama: c.vargottama(k), func: FUNC[c.L].su.includes(k) ? 'শুভ' : FUNC[c.L].pa.includes(k) ? 'পাপ' : '', yk: (FUNC[c.L].yk || []).includes(k) };
    });
    const out = { sections: { ...sec }, grahas, func: { ...FUNC[c.L], lagna: c.L }, bhavaLagna: bhava(c, c.L, true), bhavaMoon: bhava(c, c.sign('mo'), false),
      meta: { day: c.day, kshina: c.kshina, elong: c.elong, lagnaVargottama: c.vargottama('la') } };
    for (const k of Object.keys(sec)) delete sec[k];
    return out;
  }

  const Rules = { evaluate, ids, context, karmajiva, PHD5, B17, SIG, KARAKA, FUNC, ORD, LN, BN, RN, GN };
  root.Rules = Rules;
  if (typeof module !== 'undefined') module.exports = Rules;
})(typeof window !== 'undefined' ? window : globalThis);
