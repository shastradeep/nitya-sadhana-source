// Strength of grahas and bhāvas, as Bṛhatparāśara gives it:
//   ṣaḍbala and bhāvabala ... ch. 42 (sthāna 42.8–12, dik 42.13, kāla 42.14–25, ceṣṭā 42.26–30, naisargika 42.31,
//                              dṛk 42.32; required strength 42.38–41; the strongest maker gives the yoga 42.42)
//   iṣṭa-kaṣṭa .............. ch. 43.1–8
//   raśmi ................... ch. 44.6–13 and its results 44.22–43
//   viṃśopaka ............... ch. 6.17–32
// All values in ṣaṣṭyaṃśa (virūpa, 60 = 1 rūpa) unless said otherwise.
(function (root) {
  const R = root.Rules || (typeof require !== 'undefined' && require('./rules.js'));
  const V = root.Vichara || (typeof require !== 'undefined' && require('./vichara.js'));
  const D = root.Drishti || (typeof require !== 'undefined' && require('./drishti.js'));
  const { LORD, UCCA } = V;
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'];
  const norm = x => ((x % 360) + 360) % 360;
  const fold = x => { x = norm(x); return x > 180 ? 360 - x : x; };
  const rad = Math.PI / 180;

  // Bṛhatparāśara 3.40–43: mūlatrikoṇa portions
  const MT = { su: [4, 0, 20], mo: [1, 3, 30], ma: [0, 0, 12], me: [5, 15, 20], ju: [8, 0, 10], ve: [6, 0, 15], sa: [10, 0, 20] };
  const inMT = (k, lon) => { const [s, a, b] = MT[k], d = lon - 30 * s; return Math.floor(lon / 30) === s && d >= a && d < b; };
  const nicaLon = k => norm(UCCA[k][0] * 30 + UCCA[k][1] + 180);

  // compound relation of graha k to the lord of sign s (temporary friendship from the rāśi chart)
  function relTo(k, s, signs) {
    const lord = LORD[s];
    if (lord === k) return 'sva';
    const n = V.NAT[k][lord], t = [1, 2, 3, 9, 10, 11].includes((signs[lord] - signs[k] + 12) % 12) ? 'F' : 'E';
    return { FF: 'adhimitra', NF: 'mitra', EF: 'sama', FE: 'sama', NE: 'shatru', EE: 'adhishatru' }[n + t];
  }

  const SAPTA = [1, 2, 3, 7, 9, 12, 30];
  const SAPTA_PTS = { mt: 45, sva: 30, adhimitra: 20, mitra: 15, sama: 10, shatru: 4, adhishatru: 2 };   // 42.9
  const NAISARGIKA = { su: 60, mo: 60 * 6 / 7, ma: 60 * 2 / 7, me: 60 * 3 / 7, ju: 60 * 4 / 7, ve: 60 * 5 / 7, sa: 60 / 7 };   // 42.31
  const REQ = { su: 390, mo: 360, ma: 300, me: 420, ju: 390, ve: 330, sa: 300 };   // 42.38
  // 42.39–41: sthāna, dik, ceṣṭā, kāla, ayana
  const REQ5 = { ju: [165, 35, 50, 112, 30], me: [165, 35, 50, 112, 30], su: [165, 35, 50, 112, 30],
    ve: [133, 50, 30, 100, 40], mo: [133, 50, 30, 100, 40], ma: [96, 30, 40, 67, 20], sa: [96, 30, 40, 67, 20] };
  const WD = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], HORA_SEQ = ['su', 've', 'me', 'mo', 'sa', 'ju', 'ma'];

  // mean heliocentric longitudes (tropical, J2000 elements) for the ceṣṭā-kendra
  const MEAN = { me: [252.250906, 4.0923344368], ve: [181.979801, 1.6021302244], ma: [355.433, 0.5240207766],
    ju: [34.351519, 0.0830853001], sa: [50.077444, 0.0334442282] };
  const meanSun = jd => norm(280.46646 + 0.98564736 * (jd - 2451545));
  const meanOf = (k, jd) => norm(MEAN[k][0] + MEAN[k][1] * (jd - 2451545));

  // sun's hour angle, sunrise etc. from the chart's own numbers
  function solar(ch) {
    const jd = ch.jd, place = ch.input.place, lat = place.lat * rad;
    const lamT = norm(ch.grahas[0].lon + ch.ayanamsa), eps = 23.4393 * rad;
    const ra = norm(Math.atan2(Math.cos(eps) * Math.sin(lamT * rad), Math.cos(lamT * rad)) / rad);
    const dec = Math.asin(Math.sin(eps) * Math.sin(lamT * rad));
    const gmst = norm(280.46061837 + 360.98564736629 * (jd - 2451545));
    let H = norm(gmst + place.lon - ra); if (H > 180) H -= 360;
    const cosH0 = (Math.sin(-0.833 * rad) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec));
    const H0 = Math.acos(Math.max(-1, Math.min(1, cosH0))) / rad;
    const day = Math.abs(H) < H0;
    const lastRise = jd - norm(H + H0) / 360;
    const dayLen = 2 * H0 / 360, nightLen = 1 - dayLen;
    const sunset = day ? jd + (H0 - H) / 360 : H > 0 ? jd - (H - H0) / 360 : jd - (360 + H - H0) / 360;
    const lastSet = day ? sunset - 1 : sunset;
    return { H, H0, day, lastRise, dayLen, nightLen, lastSet, lamT };
  }

  function evaluate(ch, c, dr) {
    c = c || R.context(ch); dr = dr || D.evaluate(ch, c);
    const g = Object.fromEntries(ch.grahas.map(x => [x.key, x]));
    const signs = Object.fromEntries(ch.grahas.map(x => [x.key, x.rashi]));
    const sol = solar(ch), lonE = ch.input.place.lon;
    const out = {};

    // ---------- time lords for kāla-bala ----------
    const civ = jd => Math.floor(jd + 0.5 + lonE / 360);
    const varaLord = WD[(civ(sol.lastRise) + 1) % 7];
    const horaN = Math.floor((ch.jd - sol.lastRise) * 24);
    const horaLord = HORA_SEQ[(HORA_SEQ.indexOf(varaLord) + horaN) % 7];
    const A = civ(sol.lastRise) - 588466;                        // days since the beginning of Kali (a Friday)
    const abdaLord = WD[(5 + Math.floor(A / 360) * 360) % 7], masaLord = WD[(5 + Math.floor(A / 30) * 30) % 7];
    const third = sol.day ? Math.min(2, Math.floor((ch.jd - sol.lastRise) / (sol.dayLen / 3)))
      : Math.min(2, Math.floor((ch.jd - sol.lastSet) / (sol.nightLen / 3)));
    const tribhagaLord = sol.day ? ['me', 'su', 'sa'][third] : ['mo', 've', 'ma'][third];
    const unnata = 30 - Math.abs(sol.H) / 6;                    // ghaṭī from midnight towards noon, 0..30
    const elong = fold(g.mo.lon - g.su.lon);

    for (const k of P7) {
      const x = g[k], lon = x.lon, sR = x.rashi;
      // ---- sthāna ----
      const ucca = fold(lon - nicaLon(k)) / 3;                                         // 42.8
      const sv = SAPTA.map(n => { const s = x.vargas[n]; const r = n === 1 && inMT(k, lon) ? 'mt' : relTo(k, s, signs); return { n, r, v: SAPTA_PTS[r] }; });
      const sapta = sv.reduce((t, y) => t + y.v, 0);                                  // 42.9
      const femi = k === 'mo' || k === 've';
      const oja = ((sR % 2 === 1) === femi ? 15 : 0) + ((x.vargas[9] % 2 === 1) === femi ? 15 : 0);   // 42.10 (index 1 = Vṛṣa, an even sign)
      const hh = c.H(k);
      const kendra = [1, 4, 7, 10].includes(hh) ? 60 : [2, 5, 8, 11].includes(hh) ? 30 : 15;   // 42.11
      const dk = Math.floor((lon % 30) / 10);
      const drek = (['su', 'ma', 'ju'].includes(k) && dk === 0) || (['me', 'sa'].includes(k) && dk === 1) || (femi && dk === 2) ? 15 : 0;   // 42.11–12
      const sthana = ucca + sapta + oja + kendra + drek;
      // ---- dik (42.13) ----
      const zero = { su: ch.mc + 180, ma: ch.mc + 180, ju: ch.lagna.lon + 180, me: ch.lagna.lon + 180, sa: ch.lagna.lon, ve: ch.mc, mo: ch.mc }[k];
      const dik = fold(lon - zero) / 3;
      // ---- kāla ----
      const nato = k === 'me' ? 60 : ['su', 've', 'ju'].includes(k) ? 2 * unnata : 60 - 2 * unnata;   // 42.14–16
      const paksa = ['mo', 'me', 'ju', 've'].includes(k) ? elong / 3 : 60 - elong / 3;                // 42.16–17
      const tri = k === 'ju' || k === tribhagaLord ? 60 : 0;                                         // 42.18–19
      const vmdh = (k === abdaLord ? 15 : 0) + (k === masaLord ? 30 : 0) + (k === varaLord ? 45 : 0) + (k === horaLord ? 60 : 0);   // 42.20
      // ayana (42.21–25): declination of the sāyana graha, krānti 24° = 90 units
      const lamT = norm(lon + ch.ayanamsa), decl = Math.asin(Math.sin(24 * rad) * Math.sin(lamT * rad)) / rad;
      const u = decl / 24 * 90;
      let ayana = k === 'me' ? (90 + Math.abs(u)) / 3 : ['mo', 'sa'].includes(k) ? (90 - u) / 3 : (90 + u) / 3;
      if (k === 'su') ayana *= 2;
      // ---- ceṣṭā (42.28–30) ----
      let cK;
      if (k === 'su' || k === 'mo') cK = fold(lamT + 90);
      else {
        const tT = lamT;
        const mean = ['me', 've'].includes(k) ? meanSun(ch.jd) : meanOf(k, ch.jd);
        const sig = ['me', 've'].includes(k) ? meanOf(k, ch.jd) : meanSun(ch.jd);
        const avg = norm(mean + norm(tT - mean + 180) / 2 - 90);    // midpoint of mean and true on the short arc
        cK = fold(sig - avg);
      }
      const cesta = cK / 3;
      out[k] = { k, sthana, parts: { ucca, sapta, sv, oja, kendra, drek }, dik, kala: { nato, paksa, tri, vmdh, ayana, yuddha: 0 },
        cesta, cK, naisargika: NAISARGIKA[k], drik: (dr.grahaDrik.find(y => y.t === k) || { net: 0 }).net };
    }
    // ---- graha-yuddha (42.25–26): Mars..Saturn within one degree ----
    const war = [];
    const TARA = ['ma', 'me', 'ju', 've', 'sa'];
    const pre = k => { const o = out[k]; return o.sthana + o.dik + o.cesta + o.naisargika + o.kala.nato + o.kala.paksa + o.kala.tri + o.kala.vmdh + o.kala.ayana; };
    for (let i = 0; i < TARA.length; i++) for (let j = i + 1; j < TARA.length; j++) {
      const a = TARA[i], b = TARA[j];
      if (fold(g[a].lon - g[b].lon) < 1) {
        const [w, l] = pre(a) >= pre(b) ? [a, b] : [b, a], diff = Math.abs(pre(a) - pre(b));
        out[w].kala.yuddha += diff; out[l].kala.yuddha -= diff; war.push({ w, l, diff });
      }
    }
    for (const k of P7) {
      const o = out[k], kl = o.kala;
      o.kalaTotal = kl.nato + kl.paksa + kl.tri + kl.vmdh + kl.ayana + kl.yuddha;
      o.total = o.sthana + o.dik + o.kalaTotal + o.cesta + o.naisargika + o.drik;
      o.rupa = o.total / 60; o.req = REQ[k]; o.ratio = o.total / REQ[k];
      const r5 = REQ5[k], have = [o.sthana, o.dik, o.cesta, o.kalaTotal - kl.ayana, kl.ayana];
      o.five = ['স্থান', 'দিক্‌', 'চেষ্টা', 'কাল', 'অয়ন'].map((n, i) => ({ n, v: have[i], req: r5[i], ok: have[i] >= r5[i] }));
    }

    // ---------- iṣṭa-kaṣṭa (43.1–8) ----------
    const ISTA_PTS = { ucca: 60, mt: 45, sva: 30, adhimitra: 22, mitra: 15, sama: 8, shatru: 4, adhishatru: 2, nica: 0 };
    const ik = P7.map(k => {
      const x = g[k], dN = fold(x.lon - nicaLon(k));
      const cK = k === 'su' ? fold(norm(x.lon + ch.ayanamsa) + 90) : k === 'mo' ? fold(g.mo.lon - g.su.lon) : out[k].cK;
      const U = 1 + dN / 30, C = 1 + cK / 30;
      const ista = ((U - 1) * 10 + (C - 1) * 10) / 2;
      const d = c.dig(k);
      const st = d.ucca ? 'ucca' : d.nica ? 'nica' : inMT(k, x.lon) ? 'mt' : relTo(k, x.rashi, signs);
      return { k, U, C, ista, kasta: 60 - ista, state: st, subha: ISTA_PTS[st], asubha: 60 - ISTA_PTS[st] };
    });

    // ---------- raśmi (44.6–13, the "other" saṃskāra of 44.11–13) ----------
    const RC = { su: 10, mo: 11, ma: 5, me: 5, ju: 7, ve: 8, sa: 5 };
    const RMUL = { ucca: 3, mt: 2, sva: 1.5, adhimitra: 4 / 3, mitra: 6 / 5, sama: 1, shatru: 0.5, adhishatru: 0.4, nica: 1 };
    const rasmi = P7.map(k => {
      const dN = fold(g[k].lon - nicaLon(k)), base = dN / 30 * RC[k] / 6;
      const st = ik.find(y => y.k === k).state;
      const v = base * RMUL[st], ii = ik.find(y => y.k === k);
      return { k, base, state: st, v, ista: v * ii.ista / 60, kasta: v * ii.kasta / 60 };
    });
    const rasmiTotal = rasmi.reduce((t, x) => t + x.v, 0);

    // ---------- viṃśopaka (6.22–27) and udayāsta-viṃśopaka (6.28–29) ----------
    const VW = { 2: 1, 30: 1, 3: 1, 16: 2, 9: 3, 1: 3.5, 60: 4, 4: 0.5, 7: 0.5, 10: 0.5, 12: 0.5, 20: 0.5, 24: 0.5, 27: 0.5, 40: 0.5, 45: 0.5 };
    const VP = { sva: 20, adhimitra: 18, mitra: 15, sama: 10, shatru: 7, adhishatru: 5 };
    const vimsopaka = P7.map(k => {
      const parts = Object.entries(VW).map(([n, w]) => { const s = g[k].vargas[n]; const r = s === UCCA[k][0] ? 'sva' : relTo(k, s, signs); return { n: +n, r, v: VP[r] * w / 20 }; });
      const total = parts.reduce((t, x) => t + x.v, 0);
      const udaya = k === 'su' ? null : fold(g[k].lon - g.su.lon) / 180 * 20;
      const grade = v => v < 5 ? 'ফল দেয় না' : v < 10 ? 'অল্প ফল' : v < 15 ? 'মধ্যম ফল' : 'পূর্ণ ফল';
      return { k, parts, total, grade: grade(total), udaya, udayaGrade: udaya === null ? null : grade(udaya) };
    });

    // ---------- bhāva-bala (42.32–37) ----------
    const SH = [2, 4, 5, 6, 7, 10], PR = [0, 1, 3, 8, 9];
    const bhava = Array.from({ length: 12 }, (_, i) => {
      const n = i + 1, m = ch.bhava[i].sripatiMadhya, s = Math.floor(m / 30), d = m % 30;
      const lord = LORD[(c.L + i) % 12];
      const kind = [2, 6, 5, 10].includes(s) || (s === 8 && d < 15) ? 'nara' : [0, 4, 1].includes(s) || (s === 9 && d < 15) || (s === 8 && d >= 15) ? 'catuspada' : [3, 7].includes(s) ? 'kita' : 'jala';
      const zero = { nara: ch.lagna.lon + 180, catuspada: ch.mc + 180, kita: ch.lagna.lon, jala: ch.mc }[kind];
      const dik = fold(m - zero) / 3;
      const drik = dr.bhavaDrik[i].net;
      const occ = P7.filter(k => c.H(k) === n);
      const occV = occ.reduce((t, k) => t + (['ju', 'me'].includes(k) ? 60 : ['sa', 'ma', 'su'].includes(k) ? -60 : 0), 0);
      const rise = (sol.day && SH.includes(s)) || (!sol.day && PR.includes(s)) ? 15 : 0;
      const total = out[lord].total + dik + drik + occV + rise;
      return { n, lord, kind, dik, drik, occ, occV, rise, lordBala: out[lord].total, total };
    });
    const rank = [...bhava].sort((a, b) => b.total - a.total).map(b => b.n);

    return { graha: out, war, ik, rasmi, rasmiTotal, vimsopaka, bhava, rank,
      time: { day: sol.day, varaLord, horaLord, abdaLord, masaLord, tribhagaLord, unnata, sunrise: sol.lastRise, dayLen: sol.dayLen } };
  }

  // ---------- judgement items ----------
  const bn = x => String(x).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const f1 = x => bn(x.toFixed(1)), f0 = x => bn(Math.round(x));
  const STN = { ucca: 'উচ্চে', nica: 'নীচে', mt: 'মূলত্রিকোণে', sva: 'স্বক্ষেত্রে', adhimitra: 'অধিমিত্রগৃহে', mitra: 'মিত্রগৃহে', sama: 'সমগৃহে', shatru: 'শত্রুগৃহে', adhishatru: 'অধিশত্রুগৃহে' };
  const RASMI_V = [[5, 22], [10, 23], [11, 24], [13, 25], [14, 26], [15, 27], [20, 28], [22, 29], [23, 30], [30, 31], [34, 32], [35, 33], [40, 34], [49, 35], [Infinity, 36]];
  function items(b, GN) {
    const out = [], G = b.graha;
    const order = P7.slice().sort((x, y) => G[y].ratio - G[x].ratio);
    for (const k of order) {
      const o = G[k], weak = o.five.filter(x => !x.ok);
      out.push({ group: 'shad', k, name: `${GN[k]} — ষড়্‌বল ${f1(o.rupa)} রূপ`, why: `প্রয়োজন ${f1(o.req / 60)} রূপ; স্থান ${f0(o.sthana)}, দিক্‌ ${f0(o.dik)}, কাল ${f0(o.kalaTotal)}, চেষ্টা ${f0(o.cesta)}, নৈসর্গিক ${f0(o.naisargika)}, দৃক্‌ ${o.drik >= 0 ? '+' : '−'}${f1(Math.abs(o.drik))} ষষ্ট্যংশ`,
        phala: (o.ratio > 1.0001 ? 'প্রয়োজনের বেশি — পূর্ণবলী।' : o.ratio >= 0.9999 ? 'ঠিক প্রয়োজনমতো — সুবলী।' : `প্রয়োজনের ${bn(Math.round(o.ratio * 100))}% — দুর্বল।`) +
          (weak.length ? ` আলাদা বলে ঘাটতি: ${weak.map(x => `${x.n} ${f0(x.v)}/${f0(x.req)}`).join(', ')}।` : ' পাঁচটি আলাদা বলেও প্রয়োজন পূর্ণ।'),
        src: ['bphs 42.38', 'bphs 42.39-41'], weak: o.ratio < 1 });
    }
    // the strongest graha and its dominant bala (44.41–43)
    const top = order[0], o = G[top];
    const comp = [['স্থানবল', o.sthana / REQ5[top][0], 'নিজ দেশে প্রধান'], ['দিগ্‌বল', o.dik / REQ5[top][1], 'বিজয়ে শ্রেষ্ঠ'], ['চেষ্টাবল', o.cesta / REQ5[top][2], 'প্রভুত্ব'],
      ['কালবল', (o.kalaTotal - o.kala.ayana) / REQ5[top][3], 'কাজে সদা উৎসাহী'], ['অয়নবল', o.kala.ayana / REQ5[top][4], 'কাজে উৎসাহী']].sort((x, y) => y[1] - x[1]);
    out.push({ group: 'top', name: `সবচেয়ে বলী: ${GN[top]}; সবচেয়ে দুর্বল: ${GN[order[6]]}`, why: `${D.GEN[top]} বলগুলির মধ্যে প্রয়োজনের তুলনায় সবচেয়ে বেশি ${comp[0][0]}`,
      phala: `${comp[0][0]} অধিক — ${comp[0][2]}। কোনো যোগে যে কয়টি গ্রহ কারণ, তাদের মধ্যে যে বলী সে-ই কর্তা ও ফলদাতা।`, src: ['bphs 44.41-43', 'bphs 42.42'] });
    if (b.war.length) out.push({ group: 'top', name: 'গ্রহযুদ্ধ', phala: b.war.map(w => `${GN[w.w]} জয়ী, ${GN[w.l]} পরাজিত (বলের অন্তর ${f0(w.diff)} বিজয়ীর কালবলে যোগ, পরাজিতের থেকে বিয়োগ)`).join('; ') + '।', src: ['bphs 42.25-26'] });
    // iṣṭa-kaṣṭa
    for (const x of b.ik) out.push({ group: 'ik', k: x.k, name: `${GN[x.k]} — ইষ্ট ${f1(x.ista)}, কষ্ট ${f1(x.kasta)}`, why: `উচ্চরশ্মি ${f1(x.U)}, চেষ্টারশ্মি ${f1(x.C)}; ${STN[x.state]} — শুভাঙ্ক ${f0(x.subha)}, অশুভাঙ্ক ${f0(x.asubha)}`,
      phala: (x.ista > x.kasta ? 'ইষ্ট বেশি — এই গ্রহ (তার দশায়) প্রধানত শুভ ফল দেয়।' : x.ista < x.kasta ? 'কষ্ট বেশি — এই গ্রহ প্রধানত কষ্টের ফল দেয়।' : 'ইষ্ট-কষ্ট সমান।') +
        ` অবস্থান-ভেদে ${['ucca', 'mt', 'sva', 'adhimitra', 'mitra'].includes(x.state) ? 'ইষ্টফলের স্থান' : x.state === 'sama' ? 'সমফলের স্থান' : 'অশুভ ফলের স্থান'}।`,
      src: ['bphs 43.1-4', 'bphs 43.5-8'] });
    // viṃśopaka
    for (const x of b.vimsopaka) out.push({ group: 'vims', k: x.k, name: `${GN[x.k]} — বিংশোপক ${f1(x.total)}/২০`, why: x.udaya === null ? '' : `উদয়াস্ত-বিংশোপক ${f1(x.udaya)} (সূর্য থেকে দূরত্ব অনুযায়ী)`,
      phala: `ষোড়শবর্গে: ${x.grade}${x.udayaGrade ? `; উদয়াস্তে: ${x.udayaGrade}` : ''}। এই মাত্রার ফল তার দশা যতদিন চলে ততদিন।`, src: ['bphs 6.22-27', ...(x.udaya === null ? [] : ['bphs 6.28-29']), 'bphs 6.31-32'] });
    // raśmi
    const tot = b.rasmiTotal, rv = RASMI_V.find(([m]) => Math.round(tot) <= m)[1];
    out.push({ group: 'rasmi', name: `মোট রশ্মি ${f1(tot)}`, why: b.rasmi.map(x => `${GN[x.k]} ${f1(x.v)}`).join(', '),
      phala: 'শ্লোকে এই রশ্মিসংখ্যার ফল নিচে। রশ্মি ও যোগ — দুটি মিললে তবেই যোগের পূর্ণ ফল।', src: ['bphs 44.6-8', 'bphs 44.11-13', 'bphs 44.39'], show: [`bphs.44.${rv}`], weak: true,
      note: 'আংশিক গণনা: নীচ থেকে দূরত্বে মূল রশ্মি (৪৪.৬–৮) আর রাশি-মর্যাদার সংস্কার (৪৪.১১–১৩)। দ্বাদশাংশ-নবাংশ প্রভৃতি বর্গের সংস্কার (৪৪.৮–১০) ও গতির সংস্কার (৪৪.১৪–১৬, "কেউ কেউ বলেন") প্রয়োগ হয়নি — শ্লোকগুলির অন্বয় অস্পষ্ট; তাই এই সংখ্যা ও ফল নির্দেশক মাত্র।' });
    // bhāva-bala
    const rk = b.rank;
    out.push({ group: 'bhava', name: 'ভাববল — ক্রম', phala: `সবচেয়ে বলী ভাব: ${rk.slice(0, 3).map(n => bn(n)).join(', ')}; সবচেয়ে দুর্বল: ${rk.slice(-3).map(n => bn(n)).join(', ')}। বলী ভাবের বিষয় পুষ্ট হয়, দুর্বল ভাবের বিষয় ক্ষীণ।`,
      src: ['bphs 42.32-37'], note: 'ভাববল = ভাবেশের ষড়্‌বল + ভাবের দিগ্‌বল + ভাবমধ্যে দৃষ্টি (¼) + ভাবে বৃহস্পতি/বুধ থাকলে ৬০ যোগ, শনি/মঙ্গল/সূর্য থাকলে ৬০ বিয়োগ + দিনে শীর্ষোদয়, রাতে পৃষ্ঠোদয় রাশির ভাবে অধিক বল (সংখ্যা শ্লোকে নেই — প্রচলিত ১৫ ধরা)।' });
    return out;
  }

  const KIND = { nara: 'নররাশি', catuspada: 'চতুষ্পদ', kita: 'কীট/জলচর (কর্কট-বৃশ্চিক)', jala: 'জলচর' };
  const Bala = { evaluate, items, solar, STN, REQ, REQ5, KIND, fold };
  root.Bala = Bala;
  if (typeof module !== 'undefined') module.exports = Bala;
})(typeof window !== 'undefined' ? window : globalThis);
