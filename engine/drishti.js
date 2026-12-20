// Dṛṣṭi (aspect) judgement: graha-dṛṣṭi by house in the two traditions, sphuṭa-dṛṣṭi in virūpa,
// rāśi-dṛṣṭi, argalā, dṛg-bala of grahas and bhāvas, and the aspect results on Moon and Sun.
//   graha-dṛṣṭi by pāda ... Bṛhajjātaka 2.13, Laghujātaka 2.12–13  |  Bṛhatparāśara 7.17–22 (differs for Saturn, Jupiter, Mars)
//   sphuṭa-dṛṣṭi ......... Bṛhatparāśara 42.3–7;  dṛg-bala of graha and bhāva 42.32
//   rāśi-dṛṣṭi ........... Bṛhatparāśara 7.2–12;  argalā 10
//   results on the Moon .. Bṛhajjātaka 19 (rāśi 19.1–3, hora/drekkāṇa 19.4, navāṃśa 19.5–8, rule 19.9; Sun likewise 19.8)
(function (root) {
  const R = root.Rules || (typeof require !== 'undefined' && require('./rules.js'));
  const GN = R.GN, RN = R.RN, ORD = R.ORD;
  const GEN = { su: 'রবির', mo: 'চন্দ্রের', ma: 'মঙ্গলের', me: 'বুধের', ju: 'বৃহস্পতির', ve: 'শুক্রের', sa: 'শনির', ra: 'রাহুর', ke: 'কেতুর', la: 'লগ্নের' };
  const bn = x => String(x).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const LOC = h => h === 1 ? 'লগ্নে' : ORD[h] + 'ে';
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], P9 = [...P7, 'ra', 'ke'];
  const norm = x => ((x % 360) + 360) % 360;

  // ---- pāda (quarter) of aspect from house distance h (1..12) ----
  // Bṛhajjātaka 2.13 / Laghujātaka 2.12–13: 3,10 ¼; 5,9 ½; 4,8 ¾; 7 full; Saturn 3/10, Jupiter 5/9, Mars 4/8 full.
  const PA = { 3: 1, 10: 1, 5: 2, 9: 2, 4: 3, 8: 3, 7: 4 };
  const SPECIAL = { sa: [3, 10], ju: [5, 9], ma: [4, 8] };
  const padaBJ = (k, h) => !(h in PA) || !P7.includes(k) ? 0 : (SPECIAL[k] || []).includes(h) ? 4 : PA[h];
  // Bṛhatparāśara 7.19–22: each of Saturn, Jupiter, Mars has its own scale; the others as above.
  const GRP = { 3: 't', 10: 't', 5: 'k', 9: 'k', 4: 'c', 8: 'c', 7: 's' };
  const B7 = { sa: { k: 1, c: 2, s: 3, t: 4 }, ju: { c: 1, s: 2, t: 3, k: 4 }, ma: { s: 1, t: 2, k: 3, c: 4 }, _: { t: 1, k: 2, c: 3, s: 4 } };
  const padaBP = (k, h) => !(h in GRP) || !P7.includes(k) ? 0 : (B7[k] || B7._)[GRP[h]];
  const PADA = ['—', '¼', '½', '¾', 'পূর্ণ'];

  // ---- sphuṭa-dṛṣṭi in virūpa (0..60), Bṛhatparāśara 42.3–7; d = seen − seer ----
  function sphuta(k, d) {
    if (!P7.includes(k)) return 0;
    d = norm(d);
    let v = d < 30 || d >= 300 ? 0 : d >= 180 ? (300 - d) / 2 : d >= 150 ? (d - 150) * 2 : d >= 120 ? 150 - d
      : d >= 90 ? (120 - d) / 2 + 30 : d >= 60 ? d - 60 + 15 : (d - 30) / 2;
    if (k === 'sa' && ((d >= 60 && d < 90) || (d >= 270 && d < 300))) v += 45;
    if (k === 'ju' && ((d >= 120 && d < 150) || (d >= 240 && d < 270))) v += 30;
    if (k === 'ma' && ((d >= 90 && d < 120) || (d >= 210 && d < 240))) v += 15;
    return Math.min(60, v);
  }

  // ---- rāśi-dṛṣṭi, Bṛhatparāśara 7.2–12: movable → fixed, fixed → movable (the adjacent one excepted), dual → dual ----
  function rSees(s) {
    const q = s % 3, out = [];
    for (let t = 0; t < 12; t++) {
      if (q === 0 && t % 3 === 1 && t !== (s + 1) % 12) out.push(t);
      if (q === 1 && t % 3 === 0 && t !== (s + 11) % 12) out.push(t);
      if (q === 2 && t % 3 === 2 && t !== s) out.push(t);
    }
    return out;
  }

  // ---- Bṛhajjātaka 19.5–8: Moon in the navāṃśa of X, aspected by Sun, Mars, Mercury, Jupiter, Venus, Saturn ----
  const NAV_ORDER = ['su', 'ma', 'me', 'ju', 've', 'sa'];
  const NAVP = {
    ma: ['রক্ষী (নগররক্ষক)', 'বধে রুচি', 'মল্লযুদ্ধে দক্ষ', 'রাজা', 'ধনী', 'কলহকারী'],
    ve: ['মূর্খ', 'পরস্ত্রীরত', 'সুকবি', 'সৎকাব্যকার', 'সুখপরায়ণ', 'পরস্ত্রীগামী'],
    me: ['রঙ্গচর (মল্ল/নট)', 'চোর', 'কবিশ্রেষ্ঠ', 'মন্ত্রী', 'গীতজ্ঞ', 'শিল্পনিপুণ'],
    mo: ['কৃশদেহ', 'ধনলোভী', 'তপস্বী', 'প্রধান', 'স্ত্রীদের দ্বারা পালিত', 'কর্তব্যরত'],
    su: ['ক্রোধী', 'রাজসম্মত', 'ধনপতি', 'প্রভু', 'পুত্রহীন', 'অতি হিংস্রকর্মা'],
    ju: ['খ্যাতবল', 'যুদ্ধোপদেষ্টা', 'হাস্যজ্ঞ', 'মন্ত্রী', 'কামহীন', 'বৃদ্ধস্বভাব'],
    sa: ['অল্প সন্তান', 'ধন থাকলেও দুঃখী', 'মানে আসক্ত', 'নিজ কর্মে অনুরক্ত', 'দুষ্ট নারীতে আসক্ত', 'কৃপণ'],
  };
  const NAVV = { ma: 'bj 19.5', ve: 'bj 19.5', me: 'bj 19.6', mo: 'bj 19.6', su: 'bj 19.7', ju: 'bj 19.7', sa: 'bj 19.8' };
  const SIGN_LORD = ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'];

  // ---- Bṛhatparāśara 55.64–77: what each graha gives when seen by a benefic, a malefic, a friend or an enemy ----
  // (said in the chapter on the year, to be applied in the graha's daśā as well — 55.98–99)
  const DPH = {
    su: { b: ['রাজা বা রাজার সেনাপতি (পদ ও প্রতিপত্তি)', 'bphs 55.64'], m: ['রোগ', 'bphs 55.65'], f: ['বিজয় ও আত্মীয়লাভ', 'bphs 55.65'], e: ['কলহ, দুঃখ, উদর ও নেত্ররোগ', 'bphs 55.65'] },
    mo: { b: ['নীরোগ, সুখ, আত্মীয়ের থেকে ধনলাভ', 'bphs 55.67'], m: ['ধনহানি, শির ও নেত্ররোগ', 'bphs 55.66'], f: ['মিত্রের মাধ্যমে ধনলাভ', 'bphs 55.67'], e: ['পাপকর্ম, ধননাশ, ভ্রমণ', 'bphs 55.66'] },
    ma: { b: ['বিজয়, দেশ ও ভূমিলাভ, মিত্র থেকে শুভ', 'bphs 55.69'], m: ['ভূমি, ধন ও ধান্য নাশ', 'bphs 55.68'], f: ['ধনলাভ', 'bphs 55.69'], e: ['বন্ধন, রোগ, যুদ্ধ, দূরযাত্রা', 'bphs 55.68'] },
    me: { b: ['লিপিজ্ঞান, বিদ্যালাভ, কুশলতা', 'bphs 55.70'], m: ['বড় বিবাদ ও উদরশূল', 'bphs 55.71'], f: ['অলঙ্কার, ধন, রেশম ও রত্নলাভ', 'bphs 55.70'], e: ['অতিসার, দুর্বুদ্ধি, শরীর নিয়ে সদা ব্যস্ততা', 'bphs 55.70-71'] },
    ju: { b: ['ধর্মকার্যে উদ্যম, সুখ, বিজয়, ধনলাভ', 'bphs 55.72'], m: ['বুদ্ধিদোষে পরাজয়, সুখ ও স্ত্রী প্রভৃতি থেকে বিচ্ছেদ', 'bphs 55.73'], f: ['স্ত্রী, ভূমি প্রভৃতি সংগ্রহ', 'bphs 55.72'], e: ['কুষ্ঠ-চর্মরোগ, কলহ, যুদ্ধ', 'bphs 55.73'] },
    ve: { b: ['সুখ, স্ত্রীলাভ, অলঙ্কার ও ধনলাভ', 'bphs 55.74'], m: ['পরাজয়, স্ত্রীবিয়োগ, ধননাশ', 'bphs 55.75'], f: ['পট্টবন্ধ (সম্মান), দেশলাভ প্রভৃতি', 'bphs 55.74'], e: ['কষ্টসাধ্য রোগ ও মূত্রকৃচ্ছ্র', 'bphs 55.75'] },
    sa: { b: ['নীরোগ', 'bphs 55.77'], m: ['উদররোগ, বন্ধন, ক্ষয়', 'bphs 55.76'], f: ['আত্মীয়সমাগম', 'bphs 55.77'], e: ['শত্রুবাধা, পরাভব, ব্যাধি', 'bphs 55.76'] },
  };
  const DKIND = { b: 'শুভগ্রহের দৃষ্টি', m: 'পাপগ্রহের দৃষ্টি', f: 'মিত্রের দৃষ্টি', e: 'শত্রুর দৃষ্টি' };
  const howMuch = v => (v = Math.round(v)) >= 45 ? 'প্রবল' : v >= 30 ? 'মাঝারি' : 'অল্প';
  function evaluate(ch, c) {
    c = c || R.context(ch);
    const lon = k => k === 'la' ? ch.lagna.lon : ch.grahas.find(x => x.key === k).lon;
    const L = c.L, hs = c.hs, sign = c.sign;
    const ben = k => P7.includes(k) && c.benefic(k);
    const madhya = n => ch.bhava && ch.bhava[n - 1] && ch.bhava[n - 1].sripatiMadhya != null ? ch.bhava[n - 1].sripatiMadhya : norm(ch.lagna.lon + (n - 1) * 30);

    // 1. bhāva table (whole-sign distance) — pāda in both views
    const bhavaTable = Array.from({ length: 12 }, (_, i) => {
      const n = i + 1, s = (L + i) % 12;
      return { n, sign: s, cells: P7.map(k => { const h = hs(s, sign(k)); return { k, a: padaBJ(k, h), b: padaBP(k, h) }; }),
        virupa: P7.map(k => ({ k, v: sphuta(k, madhya(n) - lon(k)) })) };
    });
    // 2. planet table — sphuṭa in virūpa, and pāda
    const targets = ['la', ...P9];
    const grahaTable = targets.map(t => ({ t, cells: P7.filter(k => k !== t).map(k => {
      const h = hs(sign(t), sign(k)); return { k, v: sphuta(k, lon(t) - lon(k)), a: padaBJ(k, h), b: padaBP(k, h) }; }) }));

    const items = [];
    // differences between the two views in this chart
    const diffs = [];
    for (const k of ['sa', 'ju', 'ma']) for (const h of [3, 4, 5, 7, 8, 9, 10]) {
      const a = padaBJ(k, h), b = padaBP(k, h);
      if (a !== b) { const s = (sign(k) + h - 1) % 12, occ = P9.filter(x => sign(x) === s), bh = hs(s, L);
        if (occ.length || bh === 1) diffs.push(`${GN[k]} → ${bh === 1 ? 'লগ্ন' : ORD[bh] + ' ভাব'}${occ.length ? ` (${occ.map(x => GN[x]).join(', ')})` : ''}: ${PADA[a]} বনাম ${PADA[b]}`); }
    }
    items.push({ name: 'গ্রহদৃষ্টির মাত্রা — দুই মত', phala: 'সব গ্রহ নিজ স্থান থেকে ৩/১০-এ ¼, ৫/৯-এ ½, ৪/৮-এ ¾, ৭-এ পূর্ণ দেখে; শনি ৩/১০-এ, বৃহস্পতি ৫/৯-এ, মঙ্গল ৪/৮-এ পূর্ণ দেখে, আর যে মাত্রায় দেখে সেই মাত্রায় ফল দেয়।',
      src: ['bj 2.13', 'lj 2.12-13'],
      alt: [{ phala: 'বৃহৎপরাশর ৭-এ শনি, বৃহস্পতি, মঙ্গলের মাত্রা আলাদা: শনি ত্রিকোণে ¼, ৪/৮-এ ½, সপ্তমে ¾, ৩/১০-এ পূর্ণ; বৃহস্পতি ৪/৮-এ ¼, সপ্তমে ½, ৩/১০-এ ¾, ত্রিকোণে পূর্ণ; মঙ্গল সপ্তমে ¼, ৩/১০-এ ½, ত্রিকোণে ¾, ৪/৮-এ পূর্ণ। অন্য গ্রহরা প্রথম মতের মতো।', src: ['bphs 7.17-22'] }],
      note: diffs.length ? 'এই কুণ্ডলীতে যেখানে দুই মতে মাত্রা আলাদা: ' + diffs.join('; ') + '।' : 'এই কুণ্ডলীতে দুই মতের পার্থক্য কোনো গুরুত্বপূর্ণ স্থানে পড়েনি।',
      note2: 'রাহু-কেতুর দৃষ্টি এই গ্রন্থগুলিতে বলা নেই (বৃহৎপরাশর ৭.১০-এ "সূর্যাদি" — সাত গ্রহ); তাই রাহু-কেতু দ্রষ্টা হিসেবে ধরা হয়নি।' });

    // 3. dṛg-bala of each planet: ¼ of benefic sphuṭa-dṛṣṭi added, ¼ of malefic subtracted (Bṛhatparāśara 42.32)
    const grahaDrik = P9.map(t => {
      const by = P7.filter(k => k !== t).map(k => ({ k, v: sphuta(k, lon(t) - lon(k)), ben: ben(k) })).filter(x => x.v > 0);
      const net = by.reduce((s, x) => s + (x.ben ? x.v : -x.v), 0) / 4;
      return { t, by, net };
    });
    for (const g of grahaDrik) {
      const strongBy = g.by.filter(x => x.v >= 45);
      if (!strongBy.length && Math.abs(g.net) < 5) continue;
      const bs = strongBy.filter(x => x.ben), ms = strongBy.filter(x => !x.ben);
      items.push({ group: 'graha', name: `${GEN[g.t]} উপর দৃষ্টি`, why: g.by.map(x => `${GN[x.k]} ${bn(Math.round(x.v))}`).join(', ') + ' ষষ্ট্যংশ',
        phala: `দৃগ্‌বল ${g.net >= 0 ? '+' : '−'}${bn(Math.abs(g.net).toFixed(1))} (শুভদৃষ্টির ¼ যোগ, পাপদৃষ্টির ¼ বিয়োগ)।` +
          (bs.length ? ` শুভগ্রহের প্রবল দৃষ্টি (${bs.map(x => GN[x.k]).join(', ')}) — গ্রহ বলবান হয়।` : '') +
          (ms.length ? ` পাপগ্রহের প্রবল দৃষ্টি (${ms.map(x => GN[x.k]).join(', ')}) — বল কমে।` : ''),
        src: ['bphs 42.32', ...(bs.length ? ['lj 2.7'] : [])], net: g.net });
    }

    // 4. bhāva: dṛṣṭi on bhāva madhya (Bṛhatparāśara 42.32, bhāva-bala part)
    const bhavaDrik = bhavaTable.map(b => {
      const by = b.virupa.filter(x => x.v > 0).map(x => ({ ...x, ben: ben(x.k) }));
      return { n: b.n, sign: b.sign, by, net: by.reduce((s, x) => s + (x.ben ? x.v : -x.v), 0) / 4 };
    });

    // 5. rāśi-dṛṣṭi (Jaimini kind, Bṛhatparāśara 7)
    const rasi = Array.from({ length: 12 }, (_, s) => ({ s, sees: rSees(s) }));
    const rOn = s => P9.filter(k => rSees(sign(k)).includes(s));
    const onL = rOn(L), onMo = rOn(sign('mo'));
    items.push({ name: 'রাশিদৃষ্টি', phala: `লগ্ন (${RN[L]}) রাশিদৃষ্টিতে দেখছে: ${rSees(L).map(s => RN[s]).join(', ')}। লগ্নকে রাশিদৃষ্টিতে দেখছে ${onL.length ? onL.map(k => GN[k]).join(', ') : 'কোনো গ্রহ নয়'}; চন্দ্রকে ${onMo.length ? onMo.map(k => GN[k]).join(', ') : 'কোনো গ্রহ নয়'}।`,
      src: ['bphs 7.2-12'], note: 'চর রাশি পাশেরটি ছাড়া স্থির রাশিদের, স্থির রাশি পাশেরটি ছাড়া চর রাশিদের, দ্বিস্বভাব অন্য দ্বিস্বভাবদের দেখে; রাশিস্থ গ্রহরাও তেমনি দেখে। এই দৃষ্টি পূর্ণ ও পরস্পর — অর্গলা, আরূঢ় ও রাশিদশার বিচারে লাগে।' });

    // 6. argalā on every bhāva (Bṛhatparāśara 10)
    // Ketu counts in reverse (10.18): Ketu in the 9th is the 5th-argalā, in the 12th the 2nd, etc.
    const argala = Array.from({ length: 12 }, (_, i) => {
      const n = i + 1, s = (L + i) % 12;
      const at = h => P9.filter(k => k !== 'ke' && hs(sign(k), s) === h).concat(hs(sign('ke'), s) === 14 - h ? ['ke'] : []);
      const PAIRS = [[2, 12], [4, 10], [11, 3], [5, 9]];
      const parts = PAIRS.map(([a, o]) => {
        const by = at(a), ob = at(o);
        const str = x => x.reduce((t, k) => t + (P7.includes(k) ? c.strength(k) : 0.25), 0);
        const blocked = by.length && (ob.length > by.length || (ob.length === by.length && ob.length && str(ob) >= str(by)));
        return { h: a, o, by, ob, blocked, kind: !by.length ? null : by.every(ben) ? 'শুভ' : by.some(ben) ? 'মিশ্র' : 'পাপ' };
      }).filter(p => p.by.length);
      // many malefics in the 3rd: an argalā that cannot be obstructed (10.6–11)
      const third = at(3).filter(k => !ben(k));
      const bhinna = third.length >= 3;
      const free = parts.filter(p => !p.blocked);
      const kinds = new Set(free.map(p => p.kind));
      const verdict = !free.length ? null : kinds.size === 1 && kinds.has('শুভ') ? 'শুভ' : kinds.has('শুভ') || kinds.has('মিশ্র') ? 'মিশ্র' : 'পাপ';
      return { n, sign: s, parts, bhinna, third, verdict, count: free.reduce((t, p) => t + p.by.length, 0) };
    });
    for (const a of argala) {
      if (!a.parts.length && !a.bhinna) continue;
      const nm = k => k === 'ke' ? 'কেতু (উল্টো গণনায়)' : GN[k];
      const desc = a.parts.map(p => `${LOC(p.h)} ${p.by.map(nm).join(', ')}${p.ob.length ? ` — বাধক ${LOC(p.o)} ${p.ob.map(nm).join(', ')}${p.blocked ? ' (অর্গলা রুদ্ধ)' : ' (বাধক দুর্বল)'}` : ''}`).join('; ');
      const ph = !a.verdict ? 'সব অর্গলা বাধায় রুদ্ধ — ফল দেয় না।'
        : a.verdict === 'শুভ' ? 'বাধাহীন শুভ অর্গলা — এই ভাবের বিষয়ে বৃদ্ধি; শুভগ্রহের অর্গলা বহু ধন দেয়।'
        : a.verdict === 'পাপ' ? 'বাধাহীন পাপ অর্গলা — এই ভাবের ফল অল্প; পাপের অর্গলায় অল্প ধন।'
        : 'শুভ-পাপ মিশ্র অর্গলা — কখনো বৃদ্ধি, কখনো ক্ষয়।';
      const strength = a.count >= 3 ? 'পূর্ণ' : a.count === 2 ? 'মধ্যম' : a.count === 1 ? 'অল্প' : '';
      const lagnaFort = (a.n === 1 || a.n === 7) && a.verdict === 'শুভ';
      items.push({ group: 'argala', n: a.n, verdict: a.verdict, name: `${a.n === 1 ? 'লগ্নে' : ORD[a.n] + ' ভাবে'} অর্গলা`, why: desc + (a.bhinna ? `; তৃতীয়ে বহু পাপ (${a.third.map(k => GN[k]).join(', ')}) — বাধাহীন অর্গলা` : ''),
        phala: ph + (strength ? ` মাত্রা: ${strength}।` : '') + (lagnaFort ? ' লগ্ন/সপ্তমে শুভ অর্গলা — ভাগ্য প্রবল।' : ''),
        src: ['bphs 10.2-4', 'bphs 10.12-14', ...(a.bhinna ? ['bphs 10.6-11'] : []), a.verdict === 'মিশ্র' ? 'bphs 10.26' : 'bphs 10.25', 'bphs 10.30', ...(lagnaFort ? ['bphs 10.29'] : [])],
        note: 'অর্গলাকারী গ্রহের দশায় বা যে রাশিতে সে আছে তার দশায় ফল ফলে (১০.২০–২১)। বাধক সমসংখ্যক হলে বলাবল দিয়ে দেখা হয়েছে (১০.১৫); কেতুর গণনা উল্টো ক্রমে (১০.১৮)।', noteSrc: ['bphs 10.15', 'bphs 10.18', 'bphs 10.20-21'] });
    }

    // 7. aspect results on the Moon (and Sun) by navāṃśa — Bṛhajjātaka 19.4–9
    const lights = [];
    for (const t of ['mo', 'su']) {
      const nav = ch.grahas.find(x => x.key === t).vargas[9], nl = SIGN_LORD[nav];
      const viewers = (t === 'mo' ? NAV_ORDER : ['mo', 'ma', 'me', 'ju', 've', 'sa']).filter(k => k !== t && c.asp(k, t));
      if (!viewers.length) continue;
      const res = viewers.map(k => `${GN[k]}: ${NAVP[nl][t === 'mo' ? NAV_ORDER.indexOf(k) : ['mo', 'ma', 'me', 'ju', 've', 'sa'].indexOf(k)]}`);
      const varg = sign(t) === nav, svamsa = SIGN_LORD[nav] === SIGN_LORD[sign(t)];
      lights.push({ name: `${GEN[t]} উপর দৃষ্টি — নবাংশভেদে`, why: `${GN[t]} ${RN[nav]} নবাংশে (${GEN[nl]} নবাংশ)${varg ? ', বর্গোত্তম' : svamsa ? ', নিজ রাশিপতির নবাংশে' : ''}; দেখছে ${viewers.map(k => GN[k]).join(', ')}`,
        phala: res.join('; ') + `। শুভ ফল ${varg ? 'পুষ্ট (বর্গোত্তম)' : svamsa ? 'মধ্যম (নিজ নবাংশ)' : 'অল্প (পরের নবাংশ)'}, অশুভ ফল উল্টো ক্রমে।`,
        src: [...new Set([NAVV[nl], ...(t === 'su' ? ['bj 19.8'] : []), 'bj 19.9'])],
        note: `নবাংশপতি ${GN[nl]} বলী হলে (${['ra', 'ke'].includes(nl) ? '' : 'এখানে বল ' + (c.strength(nl) >= 0.5 ? 'যথেষ্ট' : 'কম')}) রাশিদৃষ্টির ফল রুদ্ধ করে নবাংশ-দৃষ্টির ফল দেয় (১৯.৯)।` + (t === 'su' ? ' সূর্যের উপর চন্দ্রাদির দৃষ্টিতেও একই নবাংশ-ফল (১৯.৮-এর শেষার্ধ); গ্রহক্রম চন্দ্র, মঙ্গল, বুধ, বৃহস্পতি, শুক্র, শনি ধরা হয়েছে।' : '') });
    }
    // hora and drekkāṇa rule for the Moon (19.4)
    {
      const m = ch.grahas.find(x => x.key === 'mo'), s = sign('mo'), odd = s % 2 === 0, first = m.lon % 30 < 15;
      const hl = (odd === first) ? 'su' : 'mo', hSign = hl === 'su' ? 4 : 3;
      const dl = SIGN_LORD[m.vargas[3]];
      const viewers = P7.filter(k => k !== 'mo' && c.asp(k, 'mo'));
      const hv = viewers.filter(k => sign(k) === hSign);
      const dv = viewers.filter(k => k === dl || c.dig(k).friend || c.dig(k).sva);
      if (viewers.length) lights.push({ name: 'চন্দ্রের হোরা ও দ্রেষ্কাণ অনুযায়ী দৃষ্টি', why: `চন্দ্র ${GEN[hl]} হোরায়, ${GEN[dl]} দ্রেষ্কাণে`,
        phala: (hv.length ? `হোরাপতির রাশিতে থাকা ${hv.map(k => GN[k]).join(', ')} দেখছে — শুভ। ` : 'হোরাপতির রাশিস্থ কোনো গ্রহ দেখছে না। ') +
          (dv.length ? `দ্রেষ্কাণপতি বা মিত্র/স্বগৃহস্থ ${dv.map(k => GN[k]).join(', ')} দেখছে — প্রশংসিত।` : 'দ্রেষ্কাণপতি বা মিত্রগৃহস্থ গ্রহের দৃষ্টি নেই।'),
        src: ['bj 19.4'] });
    }

    // 8. mutual aspects — relations between planets (full aspect, both views)
    const mutual = [];
    for (let i = 0; i < P7.length; i++) for (let j = i + 1; j < P7.length; j++) {
      const a = P7[i], b = P7[j]; if (c.conj(a, b)) continue;
      const va = sphuta(a, lon(b) - lon(a)), vb = sphuta(b, lon(a) - lon(b));
      if (c.asp(a, b) && c.asp(b, a)) mutual.push({ a, b, va, vb });
    }
    if (mutual.length) items.push({ name: 'পরস্পর পূর্ণদৃষ্টি', phala: mutual.map(m => `${GN[m.a]} ↔ ${GN[m.b]} (${bn(Math.round(m.va))} / ${bn(Math.round(m.vb))} ষষ্ট্যংশ)`).join('; ') + '। পরস্পর দৃষ্টি গ্রহ-সম্বন্ধের একটি — রাজযোগ ও ভাবেশ-সম্বন্ধের বিচারে গণ্য।',
      src: ['bphs 20.11'] });

    // 6. the results of the aspects, graha by graha (Bṛhatparāśara 55.64–77), each in the measure it is seen (Bṛhajjātaka 2.13)
    const NAT = (root.Vichara || (typeof require !== 'undefined' && require('./vichara.js'))).NAT;
    const dphala = [];
    for (const t of P7) {
      const by = P7.filter(k => k !== t).map(k => ({ k, v: sphuta(k, lon(t) - lon(k)) })).filter(x => x.v >= 15).sort((a, b) => b.v - a.v);
      if (!by.length) { dphala.push({ group: 'dphala', t, name: `${GN[t]} — কোনো গ্রহের উল্লেখযোগ্য দৃষ্টি নেই`, phala: 'কোনো গ্রহ ¼-এর বেশি দেখছে না; দৃষ্টিজনিত বিশেষ ফল নেই — গ্রহ নিজের স্থান ও বল অনুযায়ী ফল দেবে।', src: ['bphs 55.81'], pol: 0 }); continue; }
      const lines = [], src = new Set(), score = { pos: 0, neg: 0 };
      for (const x of by) {
        const kinds = [ben(x.k) ? 'b' : 'm', NAT[t][x.k] === 'F' ? 'f' : NAT[t][x.k] === 'E' ? 'e' : null].filter(Boolean);
        const parts = kinds.map(kd => { const [ph, sv] = DPH[t][kd]; src.add(sv); (kd === 'b' || kd === 'f' ? score.pos += x.v : score.neg += x.v); return `${DKIND[kd]} — ${ph}`; });
        lines.push(`${GN[x.k]} দেখছে ${howMuch(x.v)} মাত্রায় (${bn(Math.round(x.v))}/৬০; ${ben(x.k) ? 'শুভগ্রহ' : 'পাপগ্রহ'}${NAT[t][x.k] === 'F' ? ', ' + GEN[t] + ' মিত্র' : NAT[t][x.k] === 'E' ? ', ' + GEN[t] + ' শত্রু' : ''}): ${parts.join('; ')}`);
      }
      const pol = score.pos > score.neg * 1.2 ? 1 : score.neg > score.pos * 1.2 ? -1 : 0;
      dphala.push({ group: 'dphala', t, pol, name: `${GEN[t]} উপর দৃষ্টির ফল — ${pol > 0 ? 'মোটের উপর শুভ' : pol < 0 ? 'মোটের উপর অশুভ' : 'মিশ্র'}`,
        why: `${GN[t]} ${RN[sign(t)]} রাশিতে, ${LOC(hs(sign(t), L))}`, phala: lines.join('। ') + `। যে দৃষ্টি যত প্রবল, তার ফল তত বেশি; এই ফল প্রধানত ${GEN[t]} দশা-অন্তর্দশায় ও বর্ষে প্রকাশ পায়।`,
        src: [...src, 'bj 2.13', 'bphs 55.98'] });
    }
    // 7. the aspects on each bhāva and what they do to its matters (Bṛhatparāśara 16.13–16: seen by benefics and by its own lord it prospers)
    const bphala = bhavaDrik.map(b => {
      const n = b.n, lord = SIGN_LORD[b.sign], sig = R.SIG[n];
      const by = b.by.filter(x => x.v >= 15).sort((a, c2) => c2.v - a.v);
      const own = by.find(x => x.k === lord);
      const bs = by.filter(x => x.ben), ms = by.filter(x => !x.ben && x.k !== lord);
      const pos = bs.reduce((t, x) => t + x.v, 0) + (own ? own.v : 0) + (sign(lord) === b.sign ? 45 : 0), neg = ms.reduce((t, x) => t + x.v, 0);
      const pol = !by.length ? 0 : pos > neg * 1.2 ? 1 : neg > pos * 1.2 ? -1 : 0;
      const ph = [];
      const inOwn = sign(lord) === b.sign;
      if (inOwn) ph.push(`ভাবেশ ${GN[lord]} নিজ ভাবেই আছে — এই ভাবের রক্ষা`);
      else if (own) ph.push(`ভাবেশ ${GN[lord]} নিজ ভাবকে দেখছে (${howMuch(own.v)}) — এই ভাবের রক্ষা ও বৃদ্ধি`);
      else ph.push(`ভাবেশ ${GN[lord]} নিজ ভাবকে দেখছে না`);
      if (bs.length) ph.push(`শুভগ্রহ ${bs.filter(x => x.k !== lord).map(x => `${GN[x.k]} (${howMuch(x.v)})`).join(', ') || GN[lord]} দেখছে — এই বিষয়গুলিতে সুখ ও বৃদ্ধি`);
      if (ms.length) ph.push(`পাপগ্রহ ${ms.map(x => `${GN[x.k]} (${howMuch(x.v)})`).join(', ')} দেখছে — এই বিষয়গুলিতে বাধা ও ক্ষতির আশঙ্কা`);
      if (!by.length) ph.push('কোনো গ্রহের উল্লেখযোগ্য দৃষ্টি নেই — ভাবের ফল ভাবেশ ও ভাবস্থ গ্রহ অনুযায়ী');
      return { group: 'bphala', n, pol, name: `${n === 1 ? 'লগ্ন' : ORD[n] + ' ভাব'} (${RN[b.sign]}) — ${pol > 0 ? 'দৃষ্টিতে পুষ্ট' : pol < 0 ? 'দৃষ্টিতে পীড়িত' : by.length ? 'দৃষ্টি মিশ্র' : 'দৃষ্টিহীন'}`,
        why: `বিষয়: ${sig}`, phala: ph.join('; ') + '।', src: ['bphs 16.13-16', 'bphs 42.32'] };
    });
    return { bhavaTable, grahaTable, grahaDrik, bhavaDrik, rasi, argala, items, lights, PADA, dphala, bphala, DPH };
  }

  const Drishti = { evaluate, GEN, sphuta, padaBJ, padaBP, rSees };
  root.Drishti = Drishti;
  if (typeof module !== 'undefined') module.exports = Drishti;
})(typeof window !== 'undefined' ? window : globalThis);
