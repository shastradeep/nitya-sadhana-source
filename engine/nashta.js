// Naṣṭajātaka — the birth time of one who does not know it, from the time of the question (Bṛhajjātaka 26; with the views of
// Kalyāṇavarmā, Maṇittha and Yavaneśvara as gathered in Mukunda Daivajña's Naṣṭajātakam, prakaraṇa 1), and the checks of a lagna
// (Naṣṭajātakam, prakaraṇa 4: trines from the Moon, its lord, Gulika and Māndi; prāṇapada; the Sun's star by the part of the day;
// marks on the body). Each result carries its verse; where the texts give more than one way, every way is shown.
(function (root) {
  const V = root.Vichara || (typeof require !== 'undefined' && require('./vichara.js'));
  const { LORD } = V;
  const RN = ['মেষ', 'বৃষ', 'মিথুন', 'কর্কট', 'সিংহ', 'কন্যা', 'তুলা', 'বৃশ্চিক', 'ধনু', 'মকর', 'কুম্ভ', 'মীন'];
  const GN = { su: 'রবি', mo: 'চন্দ্র', ma: 'মঙ্গল', me: 'বুধ', ju: 'বৃহস্পতি', ve: 'শুক্র', sa: 'শনি', ra: 'রাহু', ke: 'কেতু' };
  const NAK = ['অশ্বিনী', 'ভরণী', 'কৃত্তিকা', 'রোহিণী', 'মৃগশিরা', 'আর্দ্রা', 'পুনর্বসু', 'পুষ্যা', 'অশ্লেষা', 'মঘা', 'পূর্বফাল্গুনী', 'উত্তরফাল্গুনী', 'হস্তা', 'চিত্রা', 'স্বাতী', 'বিশাখা', 'অনুরাধা', 'জ্যেষ্ঠা', 'মূলা', 'পূর্বাষাঢ়া', 'উত্তরাষাঢ়া', 'শ্রবণা', 'ধনিষ্ঠা', 'শতভিষা', 'পূর্বভাদ্রপদ', 'উত্তরভাদ্রপদ', 'রেবতী'];
  const MASA = ['বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র'];   // the solar month by the Sun's sign
  const RITU = { sisira: ['শিশির', [9, 10]], vasanta: ['বসন্ত', [11, 0]], grishma: ['গ্রীষ্ম', [1, 2]], varsha: ['বর্ষা', [3, 4]], sarad: ['শরৎ', [5, 6]], hemanta: ['হেমন্ত', [7, 8]] };
  const RITU_OF = { ve: 'vasanta', ma: 'grishma', su: 'grishma', mo: 'varsha', me: 'sarad', ju: 'hemanta', sa: 'sisira' };
  const SWAP = { mo: 've', me: 'ma', ju: 'sa', ve: 'mo', ma: 'me', sa: 'ju' };
  const UTTARA = ['sisira', 'vasanta', 'grishma'];
  const DAYSIGN = [4, 5, 6, 7, 10, 11];          // Bṛhajjātaka 1.10: Leo, Virgo, Libra, Scorpio, Aquarius, Pisces are strong by day
  const MULT_R = [7, 10, 8, 4, 10, 5, 7, 8, 9, 5, 11, 12], MULT_G = { ju: 10, ma: 8, ve: 7, me: 5, su: 5, mo: 5, sa: 5 };   // 26.9
  const LIMB = ['মাথা', 'মুখ', 'বুক', 'হৃদয়', 'পেট', 'কোমর', 'তলপেট', 'গুপ্তাঙ্গ', 'ঊরু', 'হাঁটু', 'পায়ের ডিম (জঙ্ঘা)', 'পা'];
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'];
  const bn = x => String(x).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const mod = (a, n) => ((a % n) + n) % n;

  // ch: the chart of the question; opts: {age, posture: 'sit'|'lie'|'stand'|'rise', limb: 0–11, strength(k)}
  function evaluate(ch, opts = {}) {
    const L = ch.lagna.rashi, ld = ch.lagna.lon % 30, drek = Math.floor(ld / 10), g = k => ch.grahas.find(x => x.key === k);
    const inL = P7.filter(k => g(k).rashi === L), str = opts.strength || (() => 0);
    const out = [];
    const add = (key, name, value, how, src, extra = {}) => out.push({ key, name, value, how, src: [].concat(src), ...extra });
    // ayana
    const uttara = ld < 15;
    add('ayana', 'অয়ন', uttara ? 'উত্তরায়ণ (রবি মকর থেকে মিথুনে)' : 'দক্ষিণায়ন (রবি কর্কট থেকে ধনুতে)', `প্রশ্নলগ্ন ${RN[L]} ${bn(Math.floor(ld))}° — রাশির ${uttara ? 'পূর্বার্ধ' : 'উত্তরার্ধ'}`, ['bj 26.1', 'nsj 1.4']);
    // Jupiter's sign at birth
    const juA = mod(L + 4 * drek, 12), r7 = Math.floor(ld * 2 / 5), juB = mod(r7 - 1, 12);
    add('jupiter', 'জন্মকালে বৃহস্পতির রাশি', `${RN[juA]} (বরাহ) · ${RN[juB]} (কল্যাণবর্মা)`,
      `লগ্নের ${bn(drek + 1)}ম দ্রেষ্কাণ — লগ্ন থেকে ${['প্রথম', 'পঞ্চম', 'নবম'][drek]} রাশি; কল্যাণবর্মা: লগ্নাংশ×২÷৫ = ${bn(r7)} → ${RN[juB]} (গ্রন্থের উদাহরণের মতো গোনা)`, ['bj 26.2', 'nsj 1.6'], { ju: [juA, juB] });
    // season, month, tithi
    const strongest = inL.slice().sort((a, b) => str(b) - str(a))[0];
    const giver0 = strongest || LORD[mod(L + 4 * drek, 12)];
    let rk = RITU_OF[giver0], swapped = false;
    if (uttara !== UTTARA.includes(rk)) { rk = RITU_OF[SWAP[giver0]]; swapped = true; }
    const half = (ld % 10) < 5 ? 0 : 1, sunSign = RITU[rk][1][half];
    const ti60 = Math.floor(60 * (ld % 10) / 10) + 1, tiM = ti60 > 30 ? ti60 - 30 : ti60;
    add('ritu', 'ঋতু ও মাস', `${RITU[rk][0]} ঋতু, ${half ? 'দ্বিতীয়' : 'প্রথম'} মাস — ${MASA[sunSign]} (রবি ${RN[sunSign]}ে)`,
      `${strongest ? `লগ্নে ${GN[strongest]}` : `লগ্নের দ্রেষ্কাণপতি ${GN[giver0]}`} — ${RITU[RITU_OF[giver0]][0]}${swapped ? `; অয়নের সঙ্গে না মেলায় ${GN[giver0]}-এর বদলে ${GN[SWAP[giver0]]}` : ''}; দ্রেষ্কাণের ${half ? 'উত্তরার্ধ' : 'পূর্বার্ধ'}`, ['bj 26.2-3', 'nsj 1.8'], { sunSign });
    add('tithi', 'তিথি', `মাসের ${bn(tiM)}তম তিথি (পূর্ণিমান্ত মাসে — ${tiM <= 15 ? `কৃষ্ণা ${bn(tiM)}` : `শুক্লা ${bn(tiM - 15)}`})`,
      `দ্রেষ্কাণের ১০° = দুই মাসের ৬০ তিথি; এখানে ${bn(ti60)}তম (গ্রন্থের উদাহরণ: পূর্ণিমান্ত মাস ধরে)`, ['bj 26.3', 'nsj 1.8'], { amanta: tiM <= 15 ? tiM + 15 : tiM - 15 });
    const sunDeg = g('su').lon % 30, tiS = Math.floor(sunDeg) + 1;
    add('tithi2', 'তিথি — দ্বিতীয় মত', `${tiS <= 15 ? 'শুক্লা' : 'কৃষ্ণা'} ${bn(tiS <= 15 ? tiS : tiS - 15)}`, `প্রশ্নকালে রবির ভুক্তাংশ ${bn(Math.floor(sunDeg))}° — তার সমান শুক্লাদি তিথি`, ['bj 26.4', 'nsj 1.11'], { amanta: tiS });
    // day or night, and the hour
    const dayBirth = !DAYSIGN.includes(L), frac = ld / 30;
    add('velā', 'দিন না রাত, ও কখন', `${dayBirth ? 'দিনে' : 'রাতে'} — ${dayBirth ? 'সূর্যোদয়' : 'সূর্যাস্ত'}ের পর ${dayBirth ? 'দিনমানের' : 'রাত্রিমানের'} ${bn(Math.round(frac * 100))}% পেরিয়ে`,
      `প্রশ্নলগ্ন ${RN[L]} ${DAYSIGN.includes(L) ? 'দিনবলী' : 'রাত্রিবলী'} — তাই বিপরীতে ${dayBirth ? 'দিনে' : 'রাতে'}; লগ্নের ভুক্তাংশ ${bn(Math.floor(ld))}/৩০ অনুপাতে`, ['bj 26.4', 'nsj 1.13'], { dayBirth, frac });
    const mn = g('mo').vargas[9], mm = mod(mn + 6, 12);
    add('masa2', 'মাস — অন্য মত', `${MASA[mm]} (যে মাসে পূর্ণিমা ${RN[mn]}ে)`, `প্রশ্নকালে চন্দ্র ${RN[mn]} নবাংশে`, ['bj 26.5', 'nsj 1.15'], { sunSign: mm });
    // janma-rāśi
    const tri = [L, mod(L + 4, 12), mod(L + 8, 12)], tb = tri.slice().sort((a, b) => str(LORD[b]) - str(LORD[a]))[0];
    const dm = mod(g('mo').rashi - L, 12), jrC = L === 11 ? 11 : mod(g('mo').rashi + dm, 12);
    const jr = [[tb, `লগ্ন, পঞ্চম ও নবমের মধ্যে বলী (রাশিপতির বলে) — ${RN[tb]}`, ['bj 26.5', 'nsj 1.21']], [jrC, L === 11 ? 'মীন লগ্ন — মীনই' : `লগ্ন থেকে চন্দ্র ${bn(dm + 1)}-তম, চন্দ্র থেকে ${bn(dm + 1)}-তম — ${RN[jrC]}`, ['bj 26.6', 'nsj 1.21']]];
    if (opts.limb != null && opts.limb !== '') jr.push([+opts.limb, `প্রশ্নকর্তা ছুঁয়েছেন ${LIMB[+opts.limb]} — ${RN[+opts.limb]}`, ['bj 26.5', 'nsj 1.21']]);
    add('rashi', 'জন্মরাশি (জন্মকালে চন্দ্রের রাশি)', [...new Set(jr.map(x => RN[x[0]]))].join(' / '), jr.map(x => x[1]).join('; ') + (new Set(jr.map(x => x[0])).size > 1 ? '; রীতিগুলি ভিন্ন রাশি দিলে খাদ্য, পশু-পাখি বা শব্দ দেখে স্থির করতে বলা' : ''), ['bj 26.5-6', 'nsj 1.21'], { rs: [...new Set(jr.map(x => x[0]))] });
    // janma-lagna
    const lN = ch.lagna.vargas[9], gL = L * 3 + drek, sun = g('su'), gS = sun.rashi * 3 + Math.floor((sun.lon % 30) / 10), k = mod(gS - gL, 36), lS = Math.floor(mod(gS + k, 36) / 3);
    const ls = [[lN, `প্রশ্নলগ্নের নবাংশ — ${RN[lN]}`, ['bj 26.7', 'nsj 1.26']], [lS, `লগ্ন থেকে রবি ${bn(k + 1)}-তম দ্রেষ্কাণে, রবি থেকে ${bn(k + 1)}-তম দ্রেষ্কাণ যে রাশিতে — ${RN[lS]}`, ['bj 26.7', 'nsj 1.26']]];
    if (opts.posture) { const P = { sit: [6, 'বসে'], lie: [3, 'শুয়ে'], stand: [0, 'দাঁড়িয়ে'], rise: [9, 'উঠতে উঠতে বা চলতে চলতে'] }[opts.posture]; ls.push([mod(L + P[0], 12), `প্রশ্ন ${P[1]} — ${RN[mod(L + P[0], 12)]}`, ['bj 26.8', 'nsj 1.26']]); }
    add('lagna', 'জন্মলগ্ন', [...new Set(ls.map(x => RN[x[0]]))].join(' / '), ls.map(x => x[1]).join('; '), ['bj 26.7-8', 'nsj 1.26'], { ls: [...new Set(ls.map(x => x[0]))] });
    // the piṇḍa
    const kala = Math.floor(ch.lagna.lon * 60), base = kala * MULT_R[L] * inL.reduce((a, k2) => a * MULT_G[k2], 1), add9 = [9, 0, -9][drek];
    const P = m => base * m + add9, r = (m, n) => mod(P(m), n);
    const nk = r(7, 27), yr = r(10, 120), rt = r(10, 6), ms = r(10, 2), pk = r(8, 2), tt = r(8, 15), dn = r(7, 2), lg = r(5, 12);
    const RT6 = ['hemanta', 'sisira', 'vasanta', 'grishma', 'varsha', 'sarad'];
    const pi = { base, kala, nak: mod(nk - 1, 27), age: yr, ritu: RT6[rt], month: ms === 1 ? 0 : 1, paksha: pk === 1 ? 'শুক্ল' : 'কৃষ্ণ', tithi: tt === 0 ? 15 : tt, day: dn === 1, lagna: mod(lg - 1, 12) };
    add('pinda', 'পিণ্ড-রীতি', `নক্ষত্র ${NAK[pi.nak]} · বয়স ${bn(pi.age)} বছর · ${RITU[pi.ritu][0]} ঋতুর ${pi.month ? 'দ্বিতীয়' : 'প্রথম'} মাস (${MASA[RITU[pi.ritu][1][pi.month]]}) · ${pi.paksha}পক্ষের ${bn(pi.tithi)} তিথি · ${pi.day ? 'দিনে' : 'রাতে'} · লগ্ন ${RN[pi.lagna]}`,
      `পিণ্ড = লগ্নের কলা ${bn(kala)} × রাশিগুণক ${bn(MULT_R[L])}${inL.length ? ' × ' + inL.map(k2 => `${GN[k2]} ${bn(MULT_G[k2])}`).join(' × ') : ''} = ${bn(base)}; দ্রেষ্কাণ অনুযায়ী ${add9 > 0 ? '+৯' : add9 < 0 ? '−৯' : '০'}; ৭ গুণে ÷২৭ নক্ষত্র, ÷২ দিন/রাত; ১০ গুণে ÷১২০ বয়স, ÷৬ ঋতু, ÷২ মাস; ৮ গুণে ÷২ পক্ষ, ÷১৫ তিথি; ৫ গুণে ÷১২ লগ্ন`,
      ['bj 26.9-14', 'nsj 1.37', 'nsj 1.43', 'nsj 1.51', 'nsj 1.58', 'nsj 1.61', 'nsj 1.63'], { pi });
    // optional: name and shadow, facing and people
    if (opts.matra != null && opts.shadow != null) { const x = mod(2 * opts.matra + opts.shadow, 27); add('nak2', 'জন্মনক্ষত্র — নাম ও ছায়া', NAK[mod(22 + x - 1, 27)], `নামের মাত্রা ${bn(opts.matra)} × ২ + ছায়া ${bn(opts.shadow)} আঙুল = ÷২৭ অবশেষ ${bn(x)}, ধনিষ্ঠা থেকে`, ['bj 26.15', 'nsj 1.45']); }
    if (opts.facing != null && opts.facing !== '') { const D = [2, 3, 14, 10, 15, 21, 9, 8][+opts.facing], x = mod(D * 15 + (+opts.people || 0), 27); add('nak3', 'জন্মনক্ষত্র — মুখের দিক', NAK[mod(22 + x - 1, 27)], `দিকের অঙ্ক ${bn(D)} × ১৫ + সামনে ${bn(+opts.people || 0)} জন = ÷২৭ অবশেষ ${bn(x)}, ধনিষ্ঠা থেকে`, ['bj 26.16', 'nsj 1.45']); }
    return { items: out, L, juA, juB, sunSign, amanta: out.find(x => x.key === 'tithi').amanta, amanta2: tiS, dayBirth, frac, rs: out.find(x => x.key === 'rashi').rs, ls: out.find(x => x.key === 'lagna').ls, pi, masa2: mm };
  }

  // candidate dates: Jupiter in the given sign, the Sun in sunSign, the (amānta) tithi; within the age band
  function candidates(ch, R, opts, lonAt, sunrise) {
    const Y = 365.25636, now = ch.jd, age = +opts.age || 30, from = Math.floor(now - (age + 8) * Y), to = now - Math.max(0, age - 8) * Y, out = [];
    const days = [];
    for (let t = from; t < to; t += 1) { const su = lonAt('su', t + 0.25), mo = lonAt('mo', t + 0.25);
      days.push({ t, ss: Math.floor(su / 30), ju: Math.floor(lonAt('ju', t) / 30), ti: Math.floor(mod(mo - su, 360) / 12) + 1 }); }
    for (const [ju, jl] of [[R.juA, 'বরাহ'], [R.juB, 'কল্যাণবর্মা']]) for (const [ss, sl] of [[R.sunSign, 'ঋতু-মাস'], [R.masa2, 'চন্দ্রনবাংশ']]) for (const [am, tl] of [[R.amanta, 'অনুপাত'], [R.amanta2, 'রবির অংশ']]) {
      for (const d of days) {
        if (d.ss !== ss || d.ju !== ju || d.ti !== am) continue;
        const sr = sunrise(d.t + 0.25), nx = sunrise(d.t + 1.25);
        const jd = R.dayBirth ? sr.rise + R.frac * (sr.set - sr.rise) : sr.set + R.frac * (nx.rise - sr.set);
        const ex = out.find(c => Math.abs(c.jd - jd) < 2);
        if (ex) { if (![ex.how, ...ex.alt].some(h => h.join() === [jl, sl, tl].join())) ex.alt.push([jl, sl, tl]); } else out.push({ jd, how: [jl, sl, tl], alt: [] });
      }
    }
    return out.sort((a, b) => a.jd - b.jd);
  }

  // prakaraṇa 4 — the checks of a lagna in a known chart; up: {gulika, mandi}
  function lagnaCheck(ch, up, sunriseJd) {
    const L = ch.lagna.rashi, g = k => ch.grahas.find(x => x.key === k), mo = g('mo').rashi, ml = LORD[mo], out = [];
    const tri = (from, x) => [0, 4, 8].includes(mod(x - from, 12)), tri7 = (from, x) => tri(from, x) || tri(mod(from + 6, 12), x);
    const t = (name, from, ok, how, src) => out.push({ name, from, ok, how, src: [].concat(src) });
    t('জন্মকালীন চন্দ্ররাশি (আধানলগ্ন) থেকে পঞ্চম', mo, mod(L - mo, 12) === 4, `চন্দ্র ${RN[mo]}, লগ্ন ${RN[L]}`, 'nsj 4.1');
    t('চন্দ্ররাশি বা তার সপ্তম থেকে ত্রিকোণে', mo, tri7(mo, L), `চন্দ্র ${RN[mo]}`, ['nsj 4.8', 'nsj 4.1']);
    t('চন্দ্ররাশিপতি যেখানে, সেখান বা তার সপ্তম থেকে ত্রিকোণে', g(ml).rashi, tri7(g(ml).rashi, L), `চন্দ্ররাশিপতি ${GN[ml]} ${RN[g(ml).rashi]}ে`, ['nsj 4.8', 'nsj 4.1']);
    t('লগ্নের সপ্তম থেকে ত্রিকোণে চন্দ্র', mod(L + 6, 12), tri(mod(L + 6, 12), mo), `লগ্নের সপ্তম ${RN[mod(L + 6, 12)]}`, 'nsj 4.8');
    if (up && up.gulika) { const gu = up.gulika.sign;
      t('গুলিক থেকে ১, ৩, ৫, ৭, ৯ বা ১১-এ', gu, [0, 2, 4, 6, 8, 10].includes(mod(L - gu, 12)), `গুলিক ${RN[gu]}`, 'nsj 4.1');
      t('গুলিকের রাশিপতি থেকে ত্রিকোণে', g(LORD[gu]).rashi, tri(g(LORD[gu]).rashi, L), `গুলিকের রাশিপতি ${GN[LORD[gu]]} ${RN[g(LORD[gu]).rashi]}ে`, 'nsj 4.1');
      if (up.gulika.nav != null) t('গুলিকের নবাংশ থেকে ত্রিকোণে', up.gulika.nav, tri(up.gulika.nav, L), `গুলিক ${RN[up.gulika.nav]} নবাংশে`, 'nsj 4.1'); }
    // prāṇapada
    let pp = null;
    if (sunriseJd != null) { const sec = (ch.jd - sunriseJd) * 86400, su = g('su'), addS = [0, 8, 4][su.rashi % 3];
      const lon = mod(sec / 360 * 30 + su.lon + addS * 30, 360), ps = Math.floor(lon / 30), pn = Math.floor(lon / (10 / 3)) % 12;
      pp = { lon, sign: ps, nav: pn };
      t('প্রাণপদের নবাংশ = লগ্নের নবাংশ', ps, pn === ch.lagna.vargas[9], `প্রাণপদ ${RN[ps]} ${bn(Math.floor(lon % 30))}°, নবাংশ ${RN[pn]}; লগ্নের নবাংশ ${RN[ch.lagna.vargas[9]]}`, 'nsj 4.17');
      t('প্রাণপদ বা তার সপ্তম থেকে ত্রিকোণে লগ্ন', ps, tri7(ps, L), `প্রাণপদ ${RN[ps]}`, 'nsj 4.17'); }
    return { checks: out, pp, pass: out.filter(x => x.ok).length, n: out.length };
  }
  // the Sun's star and the lagna's star by the part of the day (4.13–16): two views
  function sunStarRule(ch, part) {
    const sn = ch.grahas.find(x => x.key === 'su').nak, ln = Math.floor(ch.lagna.lon / (360 / 27));
    const A = { am: [1, 7], pm: [12], n1: [19], n2: [24] }[part], B = { am: [1, 7], pm: [12], n1: [17], n2: [25] }[part];
    const hit = arr => arr.map(n => mod(sn + n - 1, 27)).includes(ln);
    return { sn, ln, A: A.map(n => NAK[mod(sn + n - 1, 27)]), B: B.map(n => NAK[mod(sn + n - 1, 27)]), okA: hit(A), okB: hit(B) };
  }
  // marks on the body (4.21–50) — by sign of the Kālapuruṣa and by placements
  function marks(ch) {
    const g = k => ch.grahas.find(x => x.key === k), L = ch.lagna.rashi, H = k => mod(g(k).rashi - L, 12) + 1, at = (k, ...hs) => hs.includes(H(k)), out = [];
    const m = (t, ok, src) => { if (ok) out.push({ t, src: [].concat(src) }); };
    const SIGNL = ['মাথা', 'মুখ', 'বক্ষ', 'হৃদয়', 'উদর', 'কোমর', 'তলপেট (বস্তি)', 'গুপ্তাঙ্গ', 'ঊরু', 'হাঁটু', 'জঙ্ঘা (পায়ের ডিম)', 'পা'];
    if (g('su').rashi === g('mo').rashi) m(`রবি ও চন্দ্র ${RN[g('su').rashi]}ে — ${SIGNL[g('su').rashi]}তে তিল/আঁচিল/জড়ুল`, true, 'nsj 4.21');
    if (g('su').rashi === g('ma').rashi) m(`রবি ও মঙ্গল ${RN[g('su').rashi]}ে — ${SIGNL[g('su').rashi]}তে লাল রঙের চিহ্ন`, true, 'nsj 4.21');
    if (g('sa').rashi === g('ra').rashi) m(`শনি ও রাহু ${RN[g('sa').rashi]}ে — ${SIGNL[g('sa').rashi]}তে কালো/নীলচে চিহ্ন`, true, 'nsj 4.21');
    const mal8 = ['su', 'ma', 'sa', 'ra', 'ke'].some(k => at(k, 8));
    m('বাম হাতে চিহ্ন (অষ্টমে পাপ, লগ্নে বৃহস্পতি বা শুক্র)', mal8 && (at('ju', 1) || at('ve', 1)), 'nsj 4.22');
    m('শরীরের বাম ভাগে ক্ষতচিহ্ন (১২/৬/৩/১১-এ শুক্র-মঙ্গল একসঙ্গে)', g('ve').rashi === g('ma').rashi && at('ve', 12, 6, 3, 11), 'nsj 4.22');
    m('কোমরে চিহ্ন (দ্বিতীয়ে শুক্র, লগ্ন/অষ্টমে রবি, তৃতীয়ে মঙ্গল-শনি)', at('ve', 2) && at('su', 1, 8) && at('ma', 3) && at('sa', 3), 'nsj 4.23');
    m('পায়ের তলায় বা বাম পায়ে চিহ্ন (চতুর্থে রাহু-শুক্র, লগ্নে শনি বা মঙ্গল)', at('ra', 4) && at('ve', 4) && (at('sa', 1) || at('ma', 1)), 'nsj 4.23');
    m('লিঙ্গ বা গুহ্যদেশে চিহ্ন (লগ্নে মঙ্গল বা বুধ, রাহু ষষ্ঠ/পঞ্চম/নবমে)', (at('ma', 1) || at('me', 1)) && at('ra', 6, 5, 9), 'nsj 4.25');
    m('গুহ্যদেশে ব্রণ বা গোলক চিহ্ন (নবমে চন্দ্র, ৩/৬/১১-এ বুধ, লগ্নে বৃহস্পতি)', at('mo', 9) && at('me', 3, 6, 11) && at('ju', 1), 'nsj 4.27');
    m('মাথায় ক্ষত বা চিহ্ন (সপ্তমে মঙ্গল, শুক্র বা বৃহস্পতি)', at('ma', 7) || at('ve', 7) || at('ju', 7), 'nsj 4.28');
    m('বাম কানে বা মাথায় চিহ্ন (লগ্নে শুক্র, অষ্টমে রাহু)', at('ve', 1) && at('ra', 8), 'nsj 4.31');
    m('বাম বাহু বা বাম ভাগে চিহ্ন (সপ্তমে রাহু, লগ্নে বৃহস্পতি)', at('ra', 7) && at('ju', 1), 'nsj 4.31');
    m('বাম বাহুতে চিহ্ন (১২/৮-এ শুক্র, লগ্নে বৃহস্পতি)', at('ve', 12, 8) && at('ju', 1), 'nsj 4.34');
    m('বুকে চিহ্ন (৩/৬/১১-এ বুধ, দ্বাদশে বৃহস্পতি, তৃতীয়ে শুক্র)', at('me', 3, 6, 11) && at('ju', 12) && at('ve', 3), 'nsj 4.37');
    m('শরীরের ডান ভাগে চিহ্ন (লগ্নে বুধ-শনি, বা দশমে রবি)', (at('me', 1) && at('sa', 1)) || at('su', 10), 'nsj 4.37');
    m('পেটে চিহ্ন (অষ্টমে বুধ-বৃহস্পতি, লগ্ন/চতুর্থে শনি, ত্রিকোণে শুক্র)', at('me', 8) && at('ju', 8) && at('sa', 1, 4) && at('ve', 5, 9), 'nsj 4.40');
    m('নাভির কাছে চিহ্ন (নবম/দ্বিতীয়ে শুক্র, অষ্টমে রবি, দশমে রাহু-শনি)', at('ve', 9, 2) && at('su', 8) && at('ra', 10) && at('sa', 10), 'nsj 4.44');
    m('কোমরে চিহ্ন (দ্বিতীয়ে চন্দ্র, দশমে বৃহস্পতি, তৃতীয়ে রাহু-শুক্র)', at('mo', 2) && at('ju', 10) && at('ra', 3) && at('ve', 3), 'nsj 4.46');
    m('হৃদয়ের কাছে চিহ্ন (তৃতীয়ে শুক্র)', at('ve', 3), 'nsj 4.46');
    m('পা, গোড়ালি বা বাহুতে মৎস্য-চিহ্ন (লগ্নে শনি-মঙ্গল, চতুর্থে শুক্র-রাহু)', at('sa', 1) && at('ma', 1) && at('ve', 4) && at('ra', 4), 'nsj 4.46');
    return out;
  }
  const Nashta = { evaluate, candidates, lagnaCheck, sunStarRule, marks, RN, NAK, MASA, LIMB };
  root.Nashta = Nashta;
  if (typeof module !== 'undefined') module.exports = Nashta;
})(typeof window !== 'undefined' ? window : globalThis);
