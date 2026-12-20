// মুহূর্ত — Muhūrtamārtaṇḍa (Nārāyaṇa) applied to a chosen moment at a place:
//   tyājya for all auspicious work ........ 1.2–1.5, 4.17–4.23 (viṣṭi, vyatīpāta, vaidhṛti, parigha's first half, the first ghaṭīs of
//                                           six yogas, kṛṣṇa 13 – śukla 1, gaṇḍānta, the Sun-nakṣatra counts, mṛtyuyoga, viṣaghaṭī,
//                                           adhimāsa, saṃkrānti day, Guru/Śukra asta, the day's ardhayāma/kulika/kāla/kaṇṭaka/
//                                           yamaghaṇṭa/durmuhūrta windows, pāpa-horā)
//   vivāha 4.13–4.17, 4.24–4.26, 4.53, Guru from the janma-rāśi 3.13–14 · gṛhārambha 6.5–6.7 · gṛhapraveśa 6.19–6.21 ·
//   yātrā 7.1–7.11 · nāmakaraṇa 3.3 · karṇavedha 3.5 · annaprāśana 3.6 · cūḍā 3.7–3.9 · kṣaura, akṣarārambha 3.11 ·
//   upanayana 3.13–3.15 · vidyārambha 3.16 · the common lagna-bala of saṃskāras 3.102 (the unit after 3.2 in the import)
//   What the text leaves to "other śāstras" (combustion arcs) uses the app's values (rules.js); what needs data the app does not
//   have (age, varṇa, gotra, which child, the house's measures, omens) is not judged and is said so.
(function (root) {
  const Gochara = root.Gochara || (typeof require !== 'undefined' && require('./gochara.js'));
  const Dina = root.Dina || (typeof require !== 'undefined' && require('./dina.js'));
  const norm = x => ((x % 360) + 360) % 360, sdiff = (a, b) => { const d = norm(a - b); return d > 180 ? d - 360 : d; };
  const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const NAK = Dina.NAK, R = ['মেষ', 'বৃষ', 'মিথুন', 'কর্কট', 'সিংহ', 'কন্যা', 'তুলা', 'বৃশ্চিক', 'ধনু', 'মকর', 'কুম্ভ', 'মীন'];
  const RL = ['মেষে', 'বৃষে', 'মিথুনে', 'কর্কটে', 'সিংহে', 'কন্যায়', 'তুলায়', 'বৃশ্চিকে', 'ধনুতে', 'মকরে', 'কুম্ভে', 'মীনে'];
  const MASA = ['চৈত্র', 'বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন'];
  const GN = { su: 'রবি', mo: 'চন্দ্র', ma: 'মঙ্গল', me: 'বুধ', ju: 'বৃহস্পতি', ve: 'শুক্র', sa: 'শনি', ra: 'রাহু', ke: 'কেতু' };
  const VK = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], VN = Dina.VARA_N;
  const TN = ['প্রতিপদ', 'দ্বিতীয়া', 'তৃতীয়া', 'চতুর্থী', 'পঞ্চমী', 'ষষ্ঠী', 'সপ্তমী', 'অষ্টমী', 'নবমী', 'দশমী', 'একাদশী', 'দ্বাদশী', 'ত্রয়োদশী', 'চতুর্দশী'];
  const tName = ti => ti === 14 ? 'পূর্ণিমা' : ti === 29 ? 'অমাবস্যা' : (ti < 15 ? 'শুক্ল ' : 'কৃষ্ণ ') + TN[ti % 15];
  const nList = a => a.map(i => NAK[i]).join(', ');
  // 2.2–2.3 classes (27, Abhijit left out)
  const CL = { dhruva: [3, 11, 20, 25], ugra: [1, 9, 10, 19, 24], cara: [6, 14, 21, 22, 23], kshipra: [0, 7, 12], mrdu: [4, 13, 16, 26], mishra: [2, 15], tikshna: [5, 8, 17, 18] };
  // for where a lagna-placement rule names every pāpa: Rāhu and Ketu are always seventh from each other, so a literal reading
  //   would let no lagna pass (anna 3.6, yātrā 7.11); there the three are read as Sun, Mars, Saturn — said in the UI
  const PAPA3 = ['su', 'ma', 'sa'];
  const PAPA = ['su', 'ma', 'sa', 'ra', 'ke'], SUBHA = ['mo', 'me', 'ju', 've'];
  const KALA = { ma: 17, me: 14, ju: 11, ve: 10, sa: 15 }, KALA_VAKRI = { me: 12, ve: 8 };   // the app's combustion arcs (rules.js)

  // ---- time: solve an angle function for a target --------------------------------------------------------------
  function solve(f, target, jd) {
    for (let i = 0; i < 30; i++) {
      const v = f(jd), r = (f(jd + 0.01) - v + 540) % 360 - 180;   // degrees per 0.01 day (wrapped)
      const d = sdiff(target, v); if (Math.abs(d) < 1e-6) break;
      jd += d / (r / 0.01);
    }
    return jd;
  }

  const SWEf = () => root.SWE || (typeof require !== 'undefined' && require('./swe.js'));
  // the rising sign's longitude (sidereal, the chart's ayanāṃśa) without building a chart
  function lagnaAt(ch, jd) {
    Gochara.lonAt(ch, 'su', jd);   // sets ch._ayOff
    const ay = SWEf().ayanamsa(jd, 2 | 65536) + ch._ayOff, p = ch.input.place;
    return norm(SWEf().houses(jd, 0, p.lat, p.lon, 'W').asc - ay);
  }
  function evaluate(ch, at, opt = {}) {
    if (opt.lagna === 'auto') { const l = lagnaAt(ch, at); opt = { ...opt, lagnaLon: l, lagna: Math.floor(l / 30), lagnaNav: Math.floor(l / (30 / 9)) % 12 }; }
    const L = (k, jd) => Gochara.lonAt(ch, k, jd);
    const el = jd => norm(L('mo', jd) - L('su', jd)), ys = jd => norm(L('su', jd) + L('mo', jd));
    const su = L('su', at), mo = L('mo', at), E = el(at), Y = ys(at);
    const ti = Math.floor(E / 12), tn = ti % 15, nk = Math.floor(mo / (360 / 27)), yg = Math.floor(Y / (360 / 27)), half = Math.floor(E / 6);
    const kar = half === 0 ? 'কিংস্তুঘ্ন' : half >= 57 ? ['শকুনি', 'চতুষ্পদ', 'নাগ'][half - 57] : ['বব', 'বালব', 'কৌলব', 'তৈতিল', 'গর', 'বণিজ', 'বিষ্টি'][(half - 1) % 7];
    const Cc = opt.cache || {};   // a search passes one object through many moments; nothing here depends on the native
    const span = (key, f, size, idx) => { const c = Cc[key]; if (c && c.idx === idx && c.start <= at && at < c.end) return c;
      const r = { idx, start: solve(f, idx * size, at - 0.3), end: solve(f, (idx + 1) * size, at + 0.3) }; Cc[key] = r; return r; };
    const tS = span('t', el, 12, ti), nS = span('n', jd => L('mo', jd), 360 / 27, nk), yS = span('y', ys, 360 / 27, yg);
    const SR = jd => { const k = 'sr' + Math.round(jd * 4); return Cc[k] || (Cc[k] = Dina.sunrise(ch, jd)); };
    const sr = SR(at), wd0 = (Math.floor(sr.day0 + 0.5 + ch.tz.offset / 1440) + 1) % 7, before = at < sr.rise;
    const wd = before ? (wd0 + 6) % 7 : wd0;
    const day = before ? SR(at - 1) : sr, next = SR(before ? at : at + 1);
    const rise = day.rise, set = day.set, nrise = before ? sr.rise : next.rise, isDay = at >= rise && at < set;
    const G = {}; for (const k of ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa', 'ra', 'ke']) G[k] = L(k, at);
    const sign = k => Math.floor(G[k] / 30), nakOf = k => Math.floor(G[k] / (360 / 27));
    const sunN = Math.floor(su / (360 / 27)), fromSun = (nk - sunN + 27) % 27 + 1;
    // lunar month (amānta): named from the Sun's sign at the new moon that began it; no saṃkrānti within → adhika
    let mc = Cc.m; if (!(mc && mc.nm0 <= at && at < mc.nm1)) { const nm0 = solve(el, 0, at - E / 12.19), nm1 = solve(el, 0, nm0 + 29.6); mc = Cc.m = { nm0, nm1, s0: Math.floor(L('su', nm0) / 30), s1: Math.floor(L('su', nm1) / 30) }; }
    const { s0, s1 } = mc;
    const masa = (s0 + 1) % 12, adhika = s0 === s1;
    const sunS = Math.floor(su / 30), uttara = [9, 10, 11, 0, 1, 2].includes(sunS);
    const sankDay = (Cc['sk' + Math.round(rise * 4)] !== undefined ? Cc['sk' + Math.round(rise * 4)] : (Cc['sk' + Math.round(rise * 4)] = Math.floor(L('su', rise) / 30) !== Math.floor(L('su', nrise) / 30)));
    const asta0 = (k, jd) => { const s = Math.abs(sdiff(L(k, jd), L('su', jd))), vak = (L(k, jd + 0.5) - L(k, jd - 0.5) + 540) % 360 - 180 < 0; return s <= ((vak && KALA_VAKRI[k]) || KALA[k]); };
    const asta = (k, jd) => { const key = 'a' + k + Math.round(jd * 4); return Cc[key] !== undefined ? Cc[key] : (Cc[key] = asta0(k, jd)); };   // quarter-day resolution
    const astaNow = { ju: asta('ju', at), ve: asta('ve', at) };
    const baly = k => !astaNow[k] && [-7, -4, -1, 1, 4, 7].some(d => asta(k, at + d));     // within 7 days of setting or rising (3.7)
    const ghati = 1 / 60;   // of a day
    const P = { ti, tn, tname: tName(ti), nk, yg, yname: Dina.YOGA[yg], kar, wd, vara: VN[wd], masa, masaName: (adhika ? 'অধিক ' : '') + MASA[masa], adhika, sunS, moS: Math.floor(mo / 30), uttara, fromSun, tS, nS, yS, rise, set, nrise, isDay, sankDay };

    // ---- common tyājya ----
    const C = [];
    const add = (arr, t, src, extra) => arr.push(Object.assign({ t, src: [].concat(src) }, extra || {}));
    if (kar === 'বিষ্টি') add(C, 'বিষ্টি (ভদ্রা) করণ', ['mm 1.2', 'mm 4.18']);
    if (yg === 26) add(C, 'বৈধৃতি যোগ', 'mm 1.2'); if (yg === 16) add(C, 'ব্যতীপাত যোগ', 'mm 1.2');
    const yFrac = (at - yS.start) / (yS.end - yS.start);
    if (yg === 18 && yFrac < 0.5) add(C, 'পরিঘ যোগের প্রথমার্ধ', 'mm 1.2');
    const FG = { 0: 3, 12: 9, 8: 5, 14: 9, 9: 6, 5: 6 }, gEl = (at - yS.start) / ghati;
    if (FG[yg] !== undefined && gEl < FG[yg]) add(C, `${Dina.YOGA[yg]} যোগের প্রথম ${bn(FG[yg])} ঘটী (এখন ${bn(gEl.toFixed(1))} ঘটী গেছে)`, 'mm 1.3');
    if ([27, 28, 29, 0].includes(ti)) add(C, 'কৃষ্ণ ত্রয়োদশী থেকে শুক্ল প্রতিপদ — চার দিন', 'mm 1.2');
    // gaṇḍānta: nakṣatra ends of Aśleṣā, Jyeṣṭhā, Revatī ±2 ghaṭī; pūrṇā tithi ends ±1; lagna ends of Karka, Vṛścika, Mīna ±½
    const GN_N = [[8, 9], [17, 18], [26, 0]];
    for (const [a, b] of GN_N) { const jx = nk === a ? nS.end : nk === b ? nS.start : null; if (jx !== null && Math.abs(at - jx) <= 2 * ghati) add(C, `নক্ষত্র-গণ্ডান্ত (${NAK[a]}-${NAK[b]} সন্ধির দুই ঘটীর মধ্যে)`, ['mm 1.2', 'mm 4.19']); }
    if ([4, 9, 14].includes(tn) && tS.end - at <= ghati) add(C, 'তিথি-গণ্ডান্ত (পূর্ণা তিথির শেষ ঘটী)', 'mm 4.19');
    if ([5, 10, 0].includes(tn) && at - tS.start <= ghati) add(C, 'তিথি-গণ্ডান্ত (পূর্ণা তিথির পরের প্রথম ঘটী)', 'mm 4.19');
    // the Sun-nakṣatra counts of 1.5 (from the Sun's own nakṣatra as 1)
    const BAD15 = [7, 8, 14, 15, 18, 19, 5, 10, 21, 22, 23, 24, 25];
    if (BAD15.includes(fromSun)) add(C, `সূর্যের নক্ষত্র থেকে আজকের নক্ষত্র ${bn(fromSun)}-তম — শুভকর্মে নয়, উগ্রকর্মে চলে`, 'mm 1.5');
    // mṛtyuyoga 4.21
    const MY = [16, 20, 23, 0, 4, 8, 12];
    if (MY[wd] === nk) add(C, `${VN[wd]} ও ${NAK[nk]} — "মৃত্যুযোগ" নামের দোষ`, 'mm 4.21');
    // viṣaghaṭī 4.22–23: from the nakṣatra's start, at its proportion, four ghaṭīs
    const VG = [50, 24, 30, 40, 14, 21, 30, 20, 32, 30, 20, 18, 21, 20, 14, 14, 10, 14, 56, 24, 20, 10, 10, 18, 16, 24, 30];
    const nd = nS.end - nS.start, vg0 = nS.start + VG[nk] * nd / 60, vg1 = vg0 + 4 * nd / 60;
    if (at >= vg0 && at < vg1) add(C, `${NAK[nk]} নক্ষত্রের বিষঘটী`, ['mm 4.22', 'mm 4.23']);
    if (adhika) add(C, 'অধিমাস (মলমাস) — এই চান্দ্রমাসে কোনো সংক্রান্তি নেই', 'mm 1.3');
    if (sankDay) add(C, `আজ সূর্যের সংক্রান্তি (${R[Math.floor(L('su', nrise) / 30)]} রাশিতে প্রবেশ)`, ['mm 1.2', 'mm 4.17']);
    for (const k of ['ju', 've']) if (astaNow[k]) add(C, `${GN[k]} অস্ত`, 'mm 1.4');
    // horā 4.32: (lagna − Sun) × 2 signs counted from the day-lord in the order Sun, Venus, Mercury, Moon, Saturn, Jupiter, Mars
    let hora = null;
    if (opt.lagnaLon !== undefined) {
      const SEQ = ['su', 've', 'me', 'mo', 'sa', 'ju', 'ma'], n = Math.floor(norm(opt.lagnaLon - su) / 15);
      hora = SEQ[(SEQ.indexOf(VK[wd]) + n) % 7];
      const papV = ['su', 'ma', 'sa'].includes(VK[wd]), papH = ['su', 'ma', 'sa'].includes(hora);
      if (papH && papV) add(C, `পাপবারে পাপগ্রহের (${GN[hora]}) হোরা`, ['mm 1.2', 'mm 4.32']);
    }
    // the day's windows 4.20–4.21 (and Abhijit, the 8th day-muhūrta, 2.4)
    const W = [], dl = set - rise, nl = nrise - set;
    const win = (name, a, b, src, kind) => W.push({ name, a, b, src: [].concat(src), kind, now: at >= a && at < b });
    const AY = [4, 7, 2, 5, 8, 3, 6]; win('বারদোষ (অর্ধযাম)', rise + (AY[wd] - 1) * dl / 8, rise + AY[wd] * dl / 8, 'mm 4.20', 'bad');
    const KL = [14, 12, 10, 8, 6, 4, 2];
    win('কুলিক (দিনের ষোড়শাংশ)', rise + (KL[wd] - 1) * dl / 16, rise + KL[wd] * dl / 16, 'mm 4.20', 'bad');
    win('কুলিক (রাত্রি)', set + (KL[wd] - 2) * nl / 16, set + (KL[wd] - 1) * nl / 16, 'mm 4.20', 'bad');
    win('কাল', rise + (KL[(wd - 4 + 7) % 7] - 1) * dl / 16, rise + KL[(wd - 4 + 7) % 7] * dl / 16, 'mm 4.20', 'bad');
    win('কণ্টক', rise + (KL[(wd - 3 + 7) % 7] - 1) * dl / 16, rise + KL[(wd - 3 + 7) % 7] * dl / 16, 'mm 4.20', 'bad');
    win('যমঘণ্ট', rise + (KL[(wd - 5 + 7) % 7] - 1) * dl / 16, rise + KL[(wd - 5 + 7) % 7] * dl / 16, 'mm 4.20', 'bad');
    const DM = { 5: 9, 1: 9, 4: 12, 6: 1 };
    if (DM[wd]) win('দুর্মুহূর্ত', rise + (DM[wd] - 1) * dl / 15, rise + DM[wd] * dl / 15, 'mm 4.21', 'bad');
    if (wd === 2) win('দুর্মুহূর্ত (রাত্রি)', set + 6 * nl / 15, set + 7 * nl / 15, 'mm 4.21', 'bad');
    win('বিষঘটী', vg0, vg1, ['mm 4.22', 'mm 4.23'], 'bad');
    win('অভিজিৎ মুহূর্ত — যাত্রায় দক্ষিণ ছাড়া সব দিকে শুভ', rise + 7 * dl / 15, rise + 8 * dl / 15, ['mm 2.4', 'mm 7.4'], 'good');
    for (const w of W) if (w.kind === 'bad' && w.now && w.name !== 'বিষঘটী') add(C, `এখন ${w.name}`, w.src);

    // ---- the moment's lagna (if given) ----
    const La = opt.lagna !== undefined ? opt.lagna : null, H = k => La === null ? null : (sign(k) - La + 12) % 12 + 1;
    const nav = opt.lagnaNav;
    const janmaR = opt.janmaRashi, janmaN = opt.janmaNak, janmaL = opt.janmaLagna;
    // the native's own (1.3): janma nakṣatra
    if (janmaN !== undefined && janmaN === nk) add(C, 'আজ জাতকের জন্মনক্ষত্র — নিজের শুভকর্মে বর্জনীয় (প্রথম সন্তানের বিবাহে বিশেষত)', ['mm 1.3', 'mm 4.13']);

    // Guru from the janma rāśi 3.13–14 (upanayana and vivāha)
    let guru = null;
    if (janmaR !== undefined) {
      const h = (sign('ju') - janmaR + 12) % 12 + 1, sw = [8, 11, 3].includes(sign('ju'));
      const VED = { 2: 12, 5: 4, 11: 8, 7: 3, 9: 10 }, VAMA = { 12: 2, 4: 5, 8: 11, 3: 7, 10: 9 };
      const occ = hh => VK.concat(['ra', 'ke']).some(k => k !== 'ju' && (sign(k) - janmaR + 12) % 12 + 1 === hh);
      let st, t;
      if (VED[h]) { st = occ(VED[h]) ? 0 : 2; t = `জন্মরাশি থেকে ${bn(h)}-এ — ${st ? 'শুভ' : `${bn(VED[h])}-এ গ্রহ থাকায় বিদ্ধ`}`; }
      else if ([6, 1].includes(h) || h === 3 || h === 10) { st = VAMA[h] && occ(VAMA[h]) ? 2 : 1; t = `জন্মরাশি থেকে ${bn(h)}-এ — ${st === 2 ? `${bn(VAMA[h])}-এ গ্রহ থাকায় বামবেধে শুভ` : 'পূজায় শুভ'}`; }
      else { st = sw ? 2 : VAMA[h] && h !== 8 && occ(VAMA[h]) ? 2 : 0; t = `জন্মরাশি থেকে ${bn(h)}-এ — ${sw ? 'স্বগৃহ/উচ্চে থাকায় প্রশস্ত' : st ? `${bn(VAMA[h])}-এ গ্রহ থাকায় বামবেধে শুভ` : h === 8 ? 'অশুভ (ত্রিগুণ পূজায়, সংকটে)' : 'অশুভ (দ্বিগুণ পূজায়, সংকটে)'}`; }
      guru = { h, st, t };
    }
    const simhaGuru = sign('ju') === 4;

    // ---- karmas ----
    const K = [];
    function karma(k, name, f) { const r = { k, name, good: [], bad: [], note: [], src: [] }; f(r); r.ok = r.bad.length ? false : r.good.length ? true : null; K.push(r); }
    const G_ = (r, t, s) => add(r.good, t, s), B_ = (r, t, s) => add(r.bad, t, s), N_ = (r, t, s) => add(r.note, t, s);
    const nakCheck = (r, okSet, src, label) => okSet.includes(nk) ? G_(r, `${NAK[nk]} ${label || 'বিহিত নক্ষত্র'}`, src) : B_(r, `${NAK[nk]} বিহিত নক্ষত্র নয় (বিহিত: ${nList(okSet)})`, src);
    const monthCheck = (r, okM, src) => okM.includes(masa) ? G_(r, `${MASA[masa]} মাস বিহিত`, src) : B_(r, `${MASA[masa]} মাস বিহিত নয় (বিহিত: ${okM.map(m => MASA[m]).join(', ')})`, src);
    const rikta = [3, 8, 13].includes(tn);
    const lagnaCheck3102 = r => {
      if (La === null) return;
      const mh = H('mo'); if ([12, 8, 6, 1].includes(mh)) B_(r, `এই মুহূর্তের লগ্ন থেকে চন্দ্র ${bn(mh)}-এ`, 'mm 3.102');
      const in8 = VK.concat(['ra', 'ke']).filter(k => H(k) === 8); if (in8.length) B_(r, `লগ্নের অষ্টমে ${in8.map(k => GN[k]).join(', ')}`, 'mm 3.102');
      const goodS = ['me', 'ju', 've'].filter(k => [1, 4, 7, 10, 5, 9].includes(H(k))); if (goodS.length) G_(r, `কেন্দ্র-ত্রিকোণে শুভগ্রহ ${goodS.map(k => GN[k]).join(', ')}`, 'mm 3.102');
    };

    karma('vivaha', 'বিবাহ', r => {
      monthCheck(r, [1, 2, 8, 10, 11], 'mm 4.13');
      nakCheck(r, [18, 26, 12, 9, 3, 11, 20, 25, 4, 14, 16], 'mm 4.14');
      const withMo = VK.concat(['ra', 'ke']).filter(k => k !== 'mo' && k !== 'me' && k !== 'ju' && sign(k) === sign('mo'));
      if (withMo.length) B_(r, `চন্দ্র ${withMo.map(k => GN[k]).join(', ')}-যুক্ত (বুধ-বৃহস্পতি ছাড়া অন্য গ্রহের সঙ্গে)`, 'mm 4.13');
      const at_ = d => PAPA.filter(k => nakOf(k) === (nk + d + 27) % 27);
      if (at_(0).length) B_(r, `নক্ষত্রে পাপগ্রহ (${at_(0).map(k => GN[k]).join(', ')})`, 'mm 4.14');
      if (at_(-1).length) B_(r, `পাপগ্রহ সদ্য এই নক্ষত্র ছেড়েছে (${at_(-1).map(k => GN[k]).join(', ')})`, 'mm 4.14');
      if (at_(1).length) B_(r, `পাপগ্রহ এই নক্ষত্রে আসছে (${at_(1).map(k => GN[k]).join(', ')})`, 'mm 4.14');
      const VD = [[20, 4], [1, 16], [9, 21], [26, 11], [6, 18], [23, 14], [25, 12]];
      const pair = VD.find(p => p.includes(nk));
      if (pair) { const o = pair[0] === nk ? pair[1] : pair[0], by = VK.concat(['ra', 'ke']).filter(k => k !== 'mo' && nakOf(k) === o);
        if (by.length) { const pap = by.some(k => PAPA.includes(k)); B_(r, `${NAK[o]}-তে ${by.map(k => GN[k]).join(', ')} — বেধ${pap ? ' (পাপগ্রহ: পুরো নক্ষত্র ত্যাজ্য)' : ' (শুভগ্রহ: বিদ্ধ চরণটুকু ত্যাজ্য)'}`, ['mm 4.14', 'mm 4.15']); } }
      if (fromSun === 14) B_(r, 'সূর্যের নক্ষত্র থেকে ১৪-তম নক্ষত্র', 'mm 4.17');
      if (simhaGuru) B_(r, 'বৃহস্পতি সিংহে — শুভকর্ম হিতকর নয় (সংকটে দেশভেদে ছাড়)', 'mm 4.53');
      for (const k of ['ju', 've']) if (baly(k)) B_(r, `${GN[k]} অস্তের সাত দিনের মধ্যে (বাল্য/বার্ধক্য)`, 'mm 3.7');
      if (guru) (guru.st ? G_ : B_)(r, `বৃহস্পতি ${guru.t}`, ['mm 3.13', 'mm 3.14']);
      N_(r, 'পাত্র ও পাত্রী দুজনের জন্মরাশি থেকেই বৃহস্পতি দেখতে হয়; এখানে শুধু এই কুণ্ডলীর। বয়স, জ্যেষ্ঠ সন্তান কিনা (জ্যৈষ্ঠ মাস), পাদবেধ — দেখা হয়নি।', ['mm 4.13', 'mm 3.13']);
      if (La !== null) {
        const BADP = { 1: ['mo', ...PAPA.filter(k => k !== 'su')], 6: ['mo', 've'], 10: ['me'], 12: ['mo'], 4: ['ra'], 8: ['ma', 'me', 'ju', 've'], 3: ['ve'] };
        BADP[1].push('su');
        const ex = k => (k === 've' && H(k) === 6 && [5, 8, 4, 3].includes(sign('ve'))) || (k === 'ma' && H(k) === 8 && ([2, 5, 3].includes(sign('ma')) || asta('ma', at)));
        const sh = []; for (const [h, ks] of Object.entries(BADP)) for (const k of ks) if (H(k) === +h && !ex(k)) sh.push(`${GN[k]} ${bn(h)}-এ`);
        const in7 = VK.concat(['ra', 'ke']).filter(k => H(k) === 7); if (in7.length) sh.push(`সপ্তমে ${in7.map(k => GN[k]).join(', ')}`);
        if (sh.length) B_(r, `এই মুহূর্তের লগ্নে (${R[La]}): ${sh.join('; ')}`, ['mm 4.24', 'mm 4.25']);
        const kt = ['me', 've', 'ju'].filter(k => [1, 4, 7, 10, 5, 9].includes(H(k)));
        if (kt.length) N_(r, `কেন্দ্র-ত্রিকোণে ${kt.map(k => GN[k]).join(', ')} — বুধ শত, শুক্র দুশো, বৃহস্পতি লক্ষ দোষ নাশ করে (বলবান হলে)`, 'mm 4.26');
        if (nav !== undefined && [6, 5, 2, 8].includes(nav)) G_(r, `লগ্ন-নবাংশ ${R[nav]} — প্রশস্ত`, 'mm 4.30');
      }
    });

    karma('griha', 'গৃহারম্ভ', r => {
      monthCheck(r, [1, 9, 11, 4, 8], 'mm 6.5');
      nakCheck(r, [13, 16, 26, 4, 14, 23, 12, 7, 22, 3, 11, 20, 25], 'mm 6.5');
      if (rikta) B_(r, 'রিক্তা তিথি', 'mm 6.6'); if ([0, 2].includes(wd)) B_(r, `${VN[wd]}`, 'mm 6.6');
      if ([10, 11].includes(P.moS)) N_(r, 'চন্দ্র কুম্ভ/মীনে — স্তম্ভ তোলা যাবে না', 'mm 6.6');
      if ((fromSun >= 4 && fromSun <= 7) || (fromSun >= 15 && fromSun <= 18) || fromSun >= 23) B_(r, `সূর্যের নক্ষত্র থেকে ${bn(fromSun)}-তম — বৃষভবাস্তুচক্রে নিন্দিত`, 'mm 6.6');
      const fs = [0, 1, 6, 7].includes(sunS) ? 'দক্ষিণমুখী বা উত্তরমুখী' : [3, 4, 9, 10].includes(sunS) ? 'পূর্বমুখী বা পশ্চিমমুখী' : null;
      if (fs) G_(r, `সূর্য ${RL[sunS]} — ${fs} গৃহ`, 'mm 6.7'); else B_(r, `সূর্য ${RL[sunS]} — এখন গৃহনির্মাণ নয়`, 'mm 6.7');
      N_(r, `বাস্তুপুরুষের মাথা এখন ${['পূর্ব', 'দক্ষিণ', 'পশ্চিম', 'উত্তর'][Math.floor(((masa - 5 + 12) % 12) / 3)]} দিকে — সেই দিকে দ্বার প্রশস্ত`, 'mm 6.7');
      if (La !== null) { const st = [1, 4, 7, 10].includes(La), pk = PAPA.filter(k => [1, 4, 7, 10, 8].includes(H(k)));
        (st ? G_ : B_)(r, `এই মুহূর্তের লগ্ন ${R[La]} — ${st ? 'স্থির' : 'স্থির নয়'}`, 'mm 6.5');
        if (pk.length) B_(r, `কেন্দ্র/অষ্টমে পাপগ্রহ ${pk.map(k => GN[k]).join(', ')}`, 'mm 6.5');
        if ([0, 2].map(i => VK[i]).includes(['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'][nav])) B_(r, 'লগ্ন-নবাংশ রবি/মঙ্গলের', 'mm 6.6'); }
      N_(r, 'জমি, দিক, আয়-ব্যয় ও গৃহনক্ষত্র (৬.১–৬.১৮) মাপ-নির্ভর — এখানে দেখা হয়নি।', 'mm 6.10');
    });

    karma('pravesha', 'গৃহপ্রবেশ', r => {
      const okM = [1, 9, 11, 4, 8];
      if (okM.includes(masa)) G_(r, `${MASA[masa]} মাস বিহিত`, 'mm 6.19'); else if ([10, 7, 2].includes(masa)) G_(r, `${MASA[masa]} মাস — নারদের মতে বিহিত`, 'mm 6.19'); else B_(r, `${MASA[masa]} মাস বিহিত নয়`, 'mm 6.19');
      const apurva = [13, 16, 26, 4, 14, 23, 12, 7, 22, 3, 11, 20, 25], sap = [3, 11, 20, 25, 16], dvan = apurva.concat([21, 18, 0]);
      const kinds = [apurva.includes(nk) && 'নতুন গৃহে (অপূর্ব)', sap.includes(nk) && 'ফিরে আসা (সপূর্ব)', dvan.includes(nk) && 'পুনর্নির্মিত গৃহে (দ্বন্দ্ব)'].filter(Boolean);
      if (kinds.length) G_(r, `${NAK[nk]} — ${kinds.join(', ')} প্রবেশে বিহিত`, 'mm 6.20'); else B_(r, `${NAK[nk]} প্রবেশের নক্ষত্র নয়`, 'mm 6.20');
      if (fromSun <= 5 || (fromSun >= 14 && fromSun <= 21)) B_(r, `সূর্যের নক্ষত্র থেকে ${bn(fromSun)}-তম — কলশবাস্তুচক্রে অশুভ`, 'mm 6.20');
      if (La !== null) { const st = [1, 4, 7, 10].includes(La); (st ? G_ : B_)(r, `এই মুহূর্তের লগ্ন ${R[La]} — ${st ? 'স্থির' : 'স্থির নয়'}`, 'mm 6.21');
        const up = x => [3, 6, 10, 11].includes((La - x + 12) % 12 + 1);
        if (janmaR !== undefined) (up(janmaR) ? G_ : B_)(r, `লগ্ন জন্মরাশি থেকে ${bn((La - janmaR + 12) % 12 + 1)}-এ${up(janmaR) ? ' (উপচয়)' : ' — উপচয় নয়'}`, 'mm 6.21');
        if (janmaL !== undefined) (up(janmaL) ? G_ : B_)(r, `লগ্ন জন্মলগ্ন থেকে ${bn((La - janmaL + 12) % 12 + 1)}-এ${up(janmaL) ? ' (উপচয়)' : ' — উপচয় নয়'}`, 'mm 6.21');
        const sh = H('su'), dirs = ['পূর্ব', 'দক্ষিণ', 'পশ্চিম', 'উত্তর'].filter((d, i) => { const s = [8, 5, 2, 11][i]; return [0, 1, 2, 3, 4].some(j => (s + j - 1) % 12 + 1 === sh); });
        N_(r, `সূর্য লগ্ন থেকে ${bn(sh)}-এ — ${dirs.length ? dirs.join(', ') + 'মুখী গৃহে সূর্য বামে (শুভ)' : 'কোনো মুখেই বামে নয়'}`, 'mm 6.21'); }
      N_(r, 'সপ্তশলাকায় দ্বারদিকের নক্ষত্র দেখা হয়নি।', 'mm 6.21');
    });

    // yātrā: one row per direction
    const yatra = { dirs: [], general: { good: [], bad: [], note: [] } };
    {
      const g = yatra.general;
      const goodN = [21, 22, 26, 0, 6, 7, 4, 16, 12], badN = [8, 5, 2, 1, 24, 9, 13, 14, 15];
      if (goodN.includes(nk)) add(g.good, `${NAK[nk]} — যাত্রার শুভ নক্ষত্র`, 'mm 7.1'); else if (badN.includes(nk)) add(g.bad, `${NAK[nk]} — যাত্রায় অশুভ নক্ষত্র`, 'mm 7.1');
      if (janmaN === nk) add(g.bad, 'নিজের জন্মনক্ষত্র', 'mm 7.1');
      if (rikta || [14, 29].includes(ti) || [5, 7, 11].includes(tn) || ti === 0) add(g.bad, `${tName(ti)} — যাত্রায় বর্জনীয় তিথি`, 'mm 7.1');
      const third = Math.floor(((at - (isDay ? rise : set)) / (isDay ? dl : nl)) * 3), ex4 = [21, 12, 7, 4].includes(nk);
      const TH = isDay ? [CL.mishra.concat(CL.dhruva), CL.tikshna, CL.kshipra] : [CL.mrdu, CL.ugra, CL.cara];
      if (!ex4 && third >= 0 && third < 3 && TH[third].includes(nk)) add(g.bad, `${isDay ? 'দিনের' : 'রাত্রির'} ${['প্রথম', 'দ্বিতীয়', 'শেষ'][third]} ভাগে এই শ্রেণির নক্ষত্রে যাত্রা নয়`, 'mm 7.4');
      const ad = fromSun % 7; if ([2, 0].includes(ad)) add(g.bad, 'আডল যোগ', 'mm 7.5'); else if ([3, 6].includes(ad)) add(g.bad, 'বিডল যোগ', 'mm 7.5');
      const FOOD = ['ঘি', 'দুধ', 'গুড়', 'তিল', 'দই', 'যব', 'মাষকলাই'];
      add(g.note, `বারশূলে যেতেই হলে আজ ${FOOD[wd]} খেয়ে বেরোনো`, 'mm 7.6');
      if (La !== null && janmaR !== undefined) {
        const hh = (La - janmaR + 12) % 12 + 1;
        if (La === janmaR) add(g.bad, 'যাত্রালগ্ন জন্মরাশি', 'mm 7.7'); else if (![3, 6, 10, 11].includes(hh)) add(g.bad, `যাত্রালগ্ন জন্মরাশি থেকে ${bn(hh)}-এ — উপচয় নয়`, 'mm 7.7'); else add(g.good, `যাত্রালগ্ন জন্মরাশি থেকে ${bn(hh)}-এ (উপচয়)`, 'mm 7.7');
        if (La === 10) add(g.bad, 'কুম্ভ লগ্ন', 'mm 7.7');
        if ([0, 1, 3, 8, 9].includes(La)) add(g.bad, `${R[La]} পৃষ্ঠোদয় লগ্ন`, ['mm 7.7', 'bj 1.10']);
        const sh = [];
        PAPA3.forEach(k => { if (![3, 6, 11].includes(H(k))) sh.push(`${GN[k]} ${bn(H(k))}-এ`); });
        if (H('sa') === 10) sh.push('শনি দশমে');
        if ([12, 1, 6, 8].includes(H('mo'))) sh.push(`চন্দ্র ${bn(H('mo'))}-এ`);
        if (H('ve') === 7) sh.push('শুক্র সপ্তমে'); if (H('ju') === 8) sh.push('বৃহস্পতি অষ্টমে');
        if (VK.concat(['ra', 'ke']).some(k => k !== 'mo' && sign(k) === sign('mo'))) sh.push('চন্দ্র অন্য গ্রহের সঙ্গে');
        if (sh.length) add(g.bad, `যাত্রালগ্নে বিঘ্নের স্থান: ${sh.join('; ')}`, 'mm 7.11');
      }
      const DIRS = ['পূর্ব', 'দক্ষিণ', 'পশ্চিম', 'উত্তর'];
      const SHULA_V = [[1, 6], [4], [0, 5], [2, 3]], SHULA_N = [[17], [22, 23, 24, 25, 26], [3], [11]];
      const FAV_V = [[2], [6, 1], [3, 4], [5, 0]];
      const PAR = { 0: [2, 3, 4, 5, 6, 7, 8], 2: [16, 17, 18, 19, 20, 21] };
      const allDir = [12, 7, 16, 0].includes(nk);
      const veW = sdiff(G.ve, su) > 0, meW = sdiff(G.me, su) > 0;   // ahead of the Sun = evening star, seen in the west
      const andha = nk === 26 || P.moS === 0;
      const DLORD = { 0: 'su', 1: 'ma', 2: 'sa', 3: 'me' }, LAL = { 0: [['su', 1]], 1: [['ma', 10]], 2: [['sa', 7]], 3: [['me', 4]] };
      const sAy = uttara ? 3 : 1, mAy = [9, 10, 11, 0, 1, 2].includes(P.moS) ? 3 : 1;
      DIRS.forEach((d, i) => {
        const r = { d, good: [], bad: [] };
        if (SHULA_V[i].includes(wd)) add(r.bad, `${VN[wd]} — ${d}ে দিকশূল`, 'mm 7.2');
        if (SHULA_N[i].includes(nk) && !allDir && !(i === 1 && nk === 22 && (at - nS.start) / nd < 0.5)) add(r.bad, `${NAK[nk]} — ${d}ে নক্ষত্রশূল`, 'mm 7.2');
        if (!allDir && i === 3 && PAR[0].includes(nk)) add(r.bad, 'পূর্বের নক্ষত্রে উত্তরে যাত্রা — পরিঘ লঙ্ঘন', 'mm 7.3');
        if (!allDir && i === 1 && PAR[2].includes(nk)) add(r.bad, 'পশ্চিমের নক্ষত্রে দক্ষিণে যাত্রা — পরিঘ লঙ্ঘন', 'mm 7.3');
        if (FAV_V[i].includes(wd)) add(r.good, `${VN[wd]} ${d}ে হিতকর`, 'mm 7.5');
        const ay = isDay ? sAy : (sAy === mAy ? sAy : mAy);
        if (i === ay) add(r.good, `${isDay ? 'সূর্যের' : 'চন্দ্রের'} অয়নের অনুকূলে`, 'mm 7.5');
        if (!andha) { if (!astaNow.ve && ((veW && i === 2) || (!veW && i === 0))) add(r.bad, 'শুক্র সম্মুখে (প্রতিশুক্র)', ['mm 7.1', 'mm 7.13']);
          if (!asta('me', at) && ((meW && i === 2) || (!meW && i === 0))) add(r.bad, 'বুধ সম্মুখে', 'mm 7.1'); }
        if (La !== null) { for (const [k, h] of LAL[i]) if (H(k) === h) add(r.bad, `${GN[k]} ${bn(h)}-এ — দিকপতি ললাটে`, 'mm 7.8');
          const lk = DLORD[i]; if ([1, 4, 7, 10].includes(H(lk)) && !LAL[i].some(([k, h]) => k === lk && H(k) === h)) add(r.good, `দিকপতি ${GN[lk]} কেন্দ্রে`, 'mm 7.7'); }
        r.ok = r.bad.length ? false : true;
        yatra.dirs.push(r);
      });
      // yoginī 7.2 by tithi (number 1–15, amāvasyā 30)
      const tnum = ti === 29 ? 30 : tn + 1, YG = { 30: 'ঈশান', 8: 'ঈশান', 9: 'পূর্ব', 1: 'পূর্ব', 3: 'অগ্নি', 11: 'অগ্নি', 13: 'দক্ষিণ', 5: 'দক্ষিণ', 12: 'নৈর্ঋত', 4: 'নৈর্ঋত', 6: 'পশ্চিম', 14: 'পশ্চিম', 15: 'বায়ু', 7: 'বায়ু', 10: 'উত্তর', 2: 'উত্তর' };
      yatra.yogini = YG[tnum];
      for (const r of yatra.dirs) if (YG[tnum] === r.d) { add(r.bad, `যোগিনী ${r.d}ে`, 'mm 7.2'); r.ok = false; }
      if (allDir) add(g.good, `${NAK[nk]} — সব দিকে যাত্রা চলে`, 'mm 7.3');
      if (andha) add(g.note, 'চন্দ্র রেবতী/মেষে — শুক্র অন্ধ, প্রতিশুক্র দোষ নেই', 'mm 7.13');
      add(g.note, 'নিজের গ্রাম-নগরের মধ্যে, বিবাহে, তীর্থে, প্রভুর আদেশে, রাজভয়ে-দুর্ভিক্ষে এবং ভৃগু-বশিষ্ঠ-অত্রি-অঙ্গিরা-কাশ্যপ-ভরদ্বাজ-বৎস গোত্রে প্রতিশুক্র-প্রতিবুধ দোষ নেই', 'mm 7.12');
    }

    const SAM = r => { if (simhaGuru) B_(r, 'বৃহস্পতি সিংহে', 'mm 4.53'); for (const k of ['ju', 've']) if (astaNow[k] || baly(k)) B_(r, `${GN[k]} অস্ত বা অস্তের সাত দিনের মধ্যে`, 'mm 3.7'); if (!uttara) B_(r, 'দক্ষিণায়ন', 'mm 3.7'); if (adhika) B_(r, 'মলমাস', 'mm 3.7'); };
    karma('nama', 'নামকরণ', r => {
      nakCheck(r, CL.kshipra.concat([3, 11, 20, 25], CL.cara, CL.mrdu), 'mm 3.3');
      if (rikta || tn === 7) B_(r, 'রিক্তা/অষ্টমী তিথি', 'mm 3.3'); if ([2, 6].includes(wd)) B_(r, VN[wd], 'mm 3.3');
      if (!isDay) B_(r, 'রাত্রি', 'mm 3.3'); else if (at > rise + dl * 2 / 3) B_(r, 'অপরাহ্ণ', 'mm 3.3');
      if (La !== null) { if ([0, 3, 6, 9].includes(La)) B_(r, `চর লগ্ন (${R[La]})`, 'mm 3.3'); if (H('ju') === 12 || VK.some(k => H(k) === 12)) B_(r, 'দ্বাদশে গ্রহ', 'mm 3.3'); }
      N_(r, 'দিনসংখ্যা (জন্মের ১২/১৬/২০/২২-তম দিন, বর্ণভেদে) দেখা হয়নি।', 'mm 3.3');
    });
    karma('karna', 'কর্ণবেধ', r => {
      nakCheck(r, CL.mrdu.concat(CL.kshipra, CL.dhruva, CL.cara).filter(n => ![14, 23, 3].includes(n)), 'mm 3.5');
      if ([0, 6, 2].includes(wd)) B_(r, VN[wd], 'mm 3.5'); if (rikta || [14, 29].includes(ti) || [10, 7].includes(tn)) B_(r, `${tName(ti)} — বর্জনীয় তিথি`, 'mm 3.5');
      if (!isDay) B_(r, 'রাত্রি', 'mm 3.5');
      if (La !== null && [4, 0, 7, 9, 10].includes(La)) B_(r, `লগ্ন ${R[La]} — রবি/মঙ্গল/শনির রাশি`, 'mm 3.5');
      N_(r, 'মাস (চৈত্র, কার্তিক, ফাল্গুন, পৌষ) বিহিত না বর্জনীয় — বঙ্গানুবাদে স্পষ্ট নয়, তাই মাস দেখা হয়নি; সম বর্ষও দেখা হয়নি।', 'mm 3.5');
    });
    karma('anna', 'অন্নপ্রাশন', r => {
      nakCheck(r, CL.dhruva.concat(CL.mrdu, CL.cara, CL.kshipra), 'mm 3.6');
      if ([0, 5, 10].includes(tn) || [11, 7].includes(tn) || rikta) B_(r, `${tName(ti)} — বর্জনীয় তিথি`, 'mm 3.6');
      if (!isDay) B_(r, 'রাত্রি', 'mm 3.6'); if (![3, 4, 5].includes(wd)) B_(r, `${VN[wd]} — চন্দ্র ছাড়া শুভগ্রহের বার নয়`, 'mm 3.6'); else G_(r, VN[wd], 'mm 3.6');
      if (La !== null) { if ([0, 7, 11].includes(La)) B_(r, `লগ্ন ${R[La]}`, 'mm 3.6'); const pk = PAPA3.filter(k => [1, 4, 7, 10, 5, 9, 12, 8].includes(H(k))); if (pk.length) B_(r, `কেন্দ্র/ত্রিকোণ/৮/১২-এ পাপগ্রহ ${pk.map(k => GN[k]).join(', ')}`, 'mm 3.6'); }
      N_(r, 'মাস (ছেলের ৬/৮, মেয়ের ৫/৭) দেখা হয়নি।', 'mm 3.6');
    });
    karma('cuda', 'চূড়াকরণ / ক্ষৌর', r => {
      monthCheck(r, [10, 11, 1, 2], 'mm 3.8');
      nakCheck(r, [26, 0, 6, 7, 17, 4, 12, 13, 14, 21, 22, 23], ['mm 3.9', 'mm 3.10']);
      if ([3, 4, 5].includes(wd) || (wd === 1 && ti < 15)) G_(r, VN[wd], 'mm 3.9'); else if (wd === 1) B_(r, 'কৃষ্ণপক্ষের সোমবার', 'mm 3.9'); else N_(r, `${VN[wd]} — বর্ণভেদে (রবি ব্রাহ্মণ, মঙ্গল ক্ষত্রিয়, শনি বৈশ্য-শূদ্র) চলে`, 'mm 3.9');
      if ([5, 14].includes(ti) || [20, 29].includes(ti) || rikta) B_(r, `${tName(ti)} — বর্জনীয় তিথি`, 'mm 3.9');
      if (!isDay) B_(r, 'রাত্রি', 'mm 3.9');
      SAM(r);
      if (La !== null) { const s7 = ['su', 'ma', 'sa', 've'].filter(k => H(k) === 7), s8 = VK.concat(['ra', 'ke']).filter(k => k !== 've' && H(k) === 8); if (s7.length || s8.length) B_(r, [s7.length && `লগ্নের সপ্তমে ${s7.map(k => GN[k]).join(', ')}`, s8.length && `অষ্টমে ${s8.map(k => GN[k]).join(', ')}`].filter(Boolean).join('; '), 'mm 3.9'); }
    });
    karma('akshara', 'অক্ষরারম্ভ (হাতেখড়ি)', r => {
      nakCheck(r, [16, 12, 13, 14, 6, 17, 26, 21, 0], 'mm 3.10');
      if (uttara && sunS !== 10) G_(r, 'উত্তরায়ণ (কুম্ভ ছাড়া)', 'mm 3.10'); else B_(r, uttara ? 'সূর্য কুম্ভে' : 'দক্ষিণায়ন', 'mm 3.10');
      lagnaCheck3102(r);
      N_(r, 'জন্ম থেকে পঞ্চম বর্ষ — বয়স দেখা হয়নি।', 'mm 3.10');
    });
    karma('upanayana', 'উপনয়ন', r => {
      monthCheck(r, [10, 11, 0, 1, 2], 'mm 3.14');
      if (ti < 15) G_(r, 'শুক্লপক্ষ', 'mm 3.14'); else B_(r, 'কৃষ্ণপক্ষ', 'mm 3.14');
      if ([0, 1, 3, 4, 5].includes(wd)) G_(r, VN[wd], 'mm 3.14'); else B_(r, VN[wd], 'mm 3.14');
      if (rikta || [6, 12].includes(tn)) B_(r, `${tName(ti)} — বর্জনীয় তিথি`, 'mm 3.14');
      if ([15, 2, 17, 1, 9].includes(nk)) B_(r, `${NAK[nk]} — উপনয়নে নয়`, 'mm 3.15'); else G_(r, `${NAK[nk]} চলে`, 'mm 3.15');
      if (!isDay || at > rise + dl / 2) B_(r, 'পূর্বাহ্ণ নয়', 'mm 3.14');
      if (nav === 3) B_(r, 'কর্কট নবাংশ', 'mm 3.14');
      SAM(r);
      if (guru) (guru.st ? G_ : B_)(r, `বৃহস্পতি ${guru.t}`, ['mm 3.13', 'mm 3.14']);
      if (La !== null) { const sh = []; if (H('mo') === 1 || PAPA.some(k => H(k) === 1 && k !== 'su')) sh.push('লগ্নে চন্দ্র/ক্রূর'); ['mo', 've'].forEach(k => { if (H(k) === 6) sh.push(`${GN[k]} ষষ্ঠে`); }); if (H('ve') === 12) sh.push('শুক্র দ্বাদশে'); if (VK.concat(['ra', 'ke']).some(k => H(k) === 8)) sh.push('অষ্টমে গ্রহ'); if (sh.length) B_(r, `লগ্নদোষ: ${sh.join('; ')}`, 'mm 3.16'); }
      N_(r, 'বয়স ও বর্ণ (৮/১১/১২ বর্ষ), শাখাধিপতি গ্রহ ও অনধ্যায় দেখা হয়নি।', ['mm 3.12', 'mm 3.7']);
    });
    karma('vidya', 'বিদ্যারম্ভ', r => {
      if ([3, 11, 20, 25].includes(nk)) B_(r, `${NAK[nk]} — তিন উত্তরা ও রোহিণী বাদ`, 'mm 3.16');
      if (La !== null) { const dv = [2, 5, 8, 11].includes(La); (dv ? G_ : B_)(r, `লগ্ন ${R[La]} — ${dv ? 'দ্বিস্বভাব' : 'স্থির/চর লগ্ন বাদ'}`, 'mm 3.16'); }
      if ([15, 2, 17, 1, 9].includes(nk)) B_(r, `${NAK[nk]} — উপনয়নোক্ত কালের বাইরে`, ['mm 3.15', 'mm 3.16']);
      if (rikta || [6, 12].includes(tn)) B_(r, `${tName(ti)} — বর্জনীয় তিথি`, ['mm 3.14', 'mm 3.16']);
    });

    // ---- Muhūrtacintāmaṇi (Rāma) as a second opinion for vivāha, gṛhārambha, gṛhapraveśa and yātrā ----
    //   vivāha 6.12 (Guru for the bride, Sun for the groom, Moon for both), 6.13 (solar months), 6.55 (nakṣatra, tithi, vāra);
    //   gṛhārambha 12.15–12.18; gṛhapraveśa 13.1 (new house), 13.2 (old or repaired); yātrā 11.8–11.10
    const MC = {};
    { const m = k => (MC[k] = { good: [], bad: [] }), g = (o, t, s) => add(o.good, t, s), b = (o, t, s) => add(o.bad, t, s);
      const tnum = ti === 29 ? 30 : tn + 1, H0 = (x, base) => (x - base + 12) % 12 + 1;
      let o = m('vivaha');
      ([2, 10, 9, 7, 1, 0].includes(sunS) ? g : b)(o, `সূর্য ${RL[sunS]}${[2, 10, 9, 7, 1, 0].includes(sunS) ? ' — বিবাহের সৌর মাস' : ' — বিবাহের সৌর মাস নয় (মিথুন, কুম্ভ, মকর, বৃশ্চিক, বৃষ, মেষ)'}`, 'mc 6.13');
      ([4, 12, 18, 16, 9, 3, 26, 11, 20, 25, 14].includes(nk) ? g : b)(o, `${NAK[nk]}${[4, 12, 18, 16, 9, 3, 26, 11, 20, 25, 14].includes(nk) ? ' বিহিত' : ' বিহিত নক্ষত্র নয়'}`, 'mc 6.55');
      if (rikta || ti === 29) b(o, `${tName(ti)} — রিক্তা/অমাবস্যা`, 'mc 6.55');
      ([1, 3, 4, 5].includes(wd) ? g : b)(o, VN[wd], 'mc 6.55');
      if (janmaR !== undefined) { const mh = H0(P.moS, janmaR); if ([1, 4, 8, 12].includes(mh)) b(o, `চন্দ্র জন্মরাশি থেকে ${bn(mh)}-এ`, 'mc 6.12');
        if (opt.gender === 'f') { const jh = H0(sign('ju'), janmaR); ([9, 5, 2, 7, 11].includes(jh) ? g : b)(o, `কন্যার জন্মরাশি থেকে বৃহস্পতি ${bn(jh)}-এ`, 'mc 6.12'); }
        if (opt.gender === 'm') { const sh = H0(sunS, janmaR); ([3, 6, 10, 11].includes(sh) ? g : b)(o, `বরের জন্মরাশি থেকে সূর্য ${bn(sh)}-এ`, 'mc 6.12'); } }
      o = m('griha');
      const gN = [11, 20, 25, 3, 4, 13, 16, 26, 23, 14, 22, 12, 7], panc = [22, 23, 24, 25, 26];
      if (!gN.includes(nk)) b(o, `${NAK[nk]} গৃহারম্ভের নক্ষত্র নয়`, 'mc 12.15'); else if (panc.includes(nk)) b(o, `${NAK[nk]} — পঞ্চক নক্ষত্র বাদ`, 'mc 12.18'); else g(o, `${NAK[nk]} বিহিত`, 'mc 12.15');
      if ([0, 2].includes(wd)) b(o, VN[wd], 'mc 12.18'); if (rikta || ti === 29 || tn === 0) b(o, `${tName(ti)} — বর্জনীয় তিথি`, 'mc 12.18');
      if ([2, 5, 8, 11].includes(sunS)) b(o, `সূর্য ${RL[sunS]} — গৃহারম্ভ অশুভ`, 'mc 12.16');
      if (La !== null) { if ([0, 3, 6, 9].includes(La)) b(o, `লগ্ন ${R[La]}`, 'mc 12.18'); const s8 = ['me', 'ju', 've'].filter(k => [8, 12].includes(H(k))); if (s8.length) b(o, `শুভগ্রহ ৮/১২-এ: ${s8.map(k => GN[k]).join(', ')}`, 'mc 12.18'); }
      const newN = [13, 16, 4, 26, 11, 20, 25, 3], oldN = newN.concat([23, 7, 14, 22]);
      const pk = (key, months, naks, src, chk) => { const q = m(key);
        (months.includes(masa) ? g : b)(q, `${MASA[masa]} মাস${months.includes(masa) ? ' বিহিত' : ' বিহিত নয়'}`, src);
        (naks.includes(nk) ? g : b)(q, `${NAK[nk]}${naks.includes(nk) ? ' বিহিত' : ' বিহিত নক্ষত্র নয়'}`, src);
        if (chk) { if (!uttara) b(q, 'দক্ষিণায়ন', src); if (ti >= 15 && tn > 9) b(q, 'কৃষ্ণপক্ষে দশমীর পরে', src); }
        if (La !== null) { const ok = [1, 4, 7, 10].includes(La) || (janmaR !== undefined && [3, 6, 10, 11].includes(H0(La, janmaR))) || (janmaL !== undefined && [3, 6, 10, 11].includes(H0(La, janmaL)));
          (ok ? g : b)(q, `লগ্ন ${R[La]}${ok ? '' : ' — স্থির নয়, জন্মরাশি/লগ্ন থেকে উপচয়ও নয়'}`, 'mc 13.1'); } };
      pk('pravesha', [2, 10, 11, 1], newN, 'mc 13.1', true);
      pk('pravesha_old', [2, 10, 11, 1, 7, 8, 4], oldN, 'mc 13.2', false);
      o = m('yatra');
      if ([8, 0, 4].includes(sunS)) g(o, `সূর্য ${RL[sunS]} — যাত্রা উত্তম`, 'mc 11.8'); else if ([3, 7, 11].includes(sunS)) b(o, `সূর্য ${RL[sunS]} — যাত্রায় অশুভ`, 'mc 11.8');
      if (janmaN !== undefined) { const c = (nk - janmaN + 27) % 27 + 1; if ([1, 3, 5, 7].includes(c % 9)) b(o, `জন্মনক্ষত্র থেকে ${bn(c)}-তম — ৯-ভাগশেষ ${bn(c % 9)}, নিষিদ্ধ তারা`, 'mc 11.8'); }
      if (rikta || [14, 29].includes(ti) || [5, 7, 11].includes(tn) || ti === 0) b(o, `${tName(ti)} — বর্জনীয় তিথি`, 'mc 11.9');
      if ([0, 6, 16, 4, 7, 26, 12, 21, 22].includes(nk)) g(o, `${NAK[nk]} — শুভ নক্ষত্র`, 'mc 11.9');
      MC.yatraDir = [[1, 6, 17], [4, 24], [0, 5, 3], [2, 3, 11]].map((x, i) => { const r = { bad: [] }, v = x.filter(y => y < 7 && [[1, 6], [4], [0, 5], [2, 3]][i].includes(y)), nn = x.filter(y => [17, 24, 3, 11][i] === y);
        if (v.includes(wd)) add(r.bad, `${VN[wd]} — দিকশূল`, 'mc 11.10'); if (nn.includes(nk)) add(r.bad, `${NAK[nk]} — নক্ষত্রশূল`, 'mc 11.10'); return r; });
    }
    // ---- Muhūrtacintāmaṇi: vivāha lagna (6.85–6.92), yātrā lagna (11.111–11.112), saṃskāras (5.11–5.54) ----
    { const g = (o, t, s) => add(o.good, t, s), b = (o, t, s) => add(o.bad, t, s), m = k => (MC[k] = MC[k] || { good: [], bad: [] });
      const tnum = ti === 29 ? 30 : tn + 1, H0 = (x, base) => (x - base + 12) % 12 + 1, ALL = VK.concat(['ra', 'ke']);
      const vak = k => (L(k, at + 0.5) - L(k, at - 0.5) + 540) % 360 - 180 < 0;
      const LL = ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'];
      const sh = (o, src, ks) => { const v = ks.filter(([k, hs]) => hs.includes(H(k))).map(([k]) => `${GN[k]} ${bn(H(k))}-এ`); if (v.length) b(o, `লগ্ন ${R[La]}: ${v.join(', ')}`, src); };
      const vivBad = (o, src) => {   // 6.86 with the exceptions of 6.88
        const le = LL[La], nica = { ve: 5, ma: 3, mo: 7 }, ens = { ve: [4, 3], ma: [2, 5] };
        const ex = (k, h) => (k === 've' && h === 6 && (sign('ve') === 5 || ens.ve.includes(sign('ve')))) || (k === 'ma' && h === 8 && (sign('ma') === 3 || ens.ma.includes(sign('ma')) || asta('ma', at))) || (k === 'mo' && [12, 8, 6].includes(h) && sign('mo') === 7);
        const BADP = [[12, ['sa']], [10, ['ma']], [3, ['ve']], [1, ['mo', ...PAPA]], [6, [le, 've', 'mo']], [8, ['mo', le, 'me', 'ju', 've', 'ma']], [7, ALL]];
        const v = []; for (const [h, ks] of BADP) for (const k of new Set(ks)) if (H(k) === h && !ex(k, h)) v.push(`${GN[k]}${k === le && !['ve', 'mo', 'ma', 'me', 'ju'].includes(k) ? ' (লগ্নেশ)' : ''} ${bn(h)}-এ`);
        if (v.length) b(o, `লগ্ন ${R[La]}: ${[...new Set(v)].join(', ')}`, src);
      };
      if (La !== null) {
        let o = m('vivaha'); vivBad(o, ['mc 6.86', 'mc 6.88']);
        const ni = Math.floor((opt.lagnaLon % 30) / (30 / 9));
        if (ni === 8 && nav !== La) b(o, 'লগ্নের শেষ নবাংশ (বর্গোত্তম নয়)', 'mc 6.85');
        if ([6, 9].includes(P.moS) && [0, 3, 6, 9].includes(La) && [0, 3, 6, 9].includes(nav)) b(o, 'চন্দ্র তুলা/মকরে, চর লগ্নে চর নবাংশ', 'mc 6.85');
        const BV = { su: [[3, 11, 8, 6], 3.5], ke: [[3, 11, 8, 6], 1.5], ra: [[3, 11, 8, 6], 1.5], sa: [[3, 11, 8, 6], 1.5], ma: [[3, 11, 6], 1.5], mo: [[2, 3, 11], 5] };
        let bv = 0; for (const [k, [hs, w]] of Object.entries(BV)) if (hs.includes(H(k))) bv += w;
        if (![7, 12, 8].includes(H('me'))) bv += 2; if (![7, 12, 8].includes(H('ju'))) bv += 3; if (![8, 3, 7, 6, 12].includes(H('ve'))) bv += 2;
        const bt = `লগ্নবল ${bn(bv)} বিসওয়া (২০-এর মধ্যে)`;
        if (bv >= 15) g(o, bt + ' — শুভ', 'mc 6.92'); else if (bv >= 10) add(o.good, bt + ' — মধ্যম', 'mc 6.92'); else b(o, bt + (bv < 5 ? ' — বর্জনীয়' : ' — অশুভ'), 'mc 6.92');
        o.note = ['me', 've', 'ju'].filter(k => [1, 4, 5, 9, 10].includes(H(k))).length ? `কেন্দ্র-ত্রিকোণে ${['me', 've', 'ju'].filter(k => [1, 4, 5, 9, 10].includes(H(k))).map(k => GN[k]).join(', ')} — বুধ শত, শুক্র দুশো, বৃহস্পতি লক্ষ দোষ হরে (৬.৯১)` : null;
        // yātrā 11.111–11.112
        o = m('yatra');
        if (janmaR !== undefined && H0(La, janmaR) === 8) b(o, 'যাত্রালগ্ন জন্মরাশি থেকে অষ্টম', 'mc 11.112'); if (janmaL !== undefined && H0(La, janmaL) === 8) b(o, 'যাত্রালগ্ন জন্মলগ্ন থেকে অষ্টম', 'mc 11.112');
        if ([10, 11].includes(La) || [10, 11].includes(nav)) b(o, 'কুম্ভ/মীন লগ্ন বা নবাংশ', 'mc 11.112');
        if ([0, 1, 3, 8, 9].includes(La)) b(o, `${R[La]} পৃষ্ঠোদয় লগ্ন`, 'mc 11.112');
        if (H('sa') === 10) b(o, 'শনি দশমে', 'mc 11.112'); if (H('ve') === 7) b(o, 'শুক্র সপ্তমে', 'mc 11.112');
        const vk = ['ma', 'me', 'ju', 've', 'sa'].filter(vak); if (vk.filter(k => [1, 4, 7, 10].includes(H(k))).length) b(o, `বক্রী ${vk.filter(k => [1, 4, 7, 10].includes(H(k))).map(k => GN[k]).join(', ')} কেন্দ্রে`, 'mc 11.112');
        if (vk.includes(VK[wd])) b(o, `বক্রী ${GN[VK[wd]]}-এর বার`, 'mc 11.112');
        vivBad(o, ['mc 11.112', 'mc 6.86']);
      }
      { const o = m('yatra'); if ([4, 9, 14, 12, 6].includes(tnum)) b(o, `${tName(ti)} — বর্জনীয় তিথি`, 'mc 11.110'); if ([6, 0, 2].includes(wd)) b(o, VN[wd], 'mc 11.110');
        const ad = fromSun % 7; if ([2, 0].includes(ad)) b(o, 'আডল যোগ', 'mc 11.110'); }
      // saṃskāras
      const nk_ = (o, set, src) => (set.includes(nk) ? g : b)(o, `${NAK[nk]}${set.includes(nk) ? ' বিহিত' : ' বিহিত নক্ষত্র নয়'}`, src);
      const shubhV = [1, 3, 4, 5];
      let o = m('nama');
      if ([3, 8, 13].includes(tn) || [14, 29].includes(ti) || (ti >= 15 && [7, 13].includes(tn))) b(o, `${tName(ti)} — পর্ব/রিক্তা`, 'mc 5.11'); if (sankDay) b(o, 'সূর্যসংক্রান্তি', 'mc 5.11');
      (shubhV.includes(wd) ? g : b)(o, VN[wd], 'mc 5.11');
      nk_(o, [4, 26, 13, 16, 11, 20, 25, 3, 12, 0, 7, 14, 6, 21, 22, 23], 'mc 5.11');
      o = m('anna');
      if ([4, 9, 14, 1, 6, 11, 8, 30, 12].includes(tnum)) b(o, `${tName(ti)} — বর্জনীয় তিথি`, 'mc 5.17'); if ([6, 2, 0].includes(wd)) b(o, VN[wd], 'mc 5.17');
      nk_(o, [11, 20, 25, 3, 4, 26, 13, 16, 12, 0, 7, 14, 6, 21, 22, 23], 'mc 5.17'); if (ti >= 15) b(o, 'কৃষ্ণপক্ষ', 'mc 5.17'); if (!isDay || at > rise + dl / 2) b(o, 'দ্বিপ্রহরের আগে নয়', 'mc 5.17');
      if (La !== null) { if ([11, 0, 7].includes(La)) b(o, `লগ্ন ${R[La]}`, 'mc 5.17'); if (janmaR !== undefined && H0(La, janmaR) === 8) b(o, 'লগ্ন জন্মরাশি থেকে অষ্টম', 'mc 5.17'); if (janmaL !== undefined && H0(La, janmaL) === 8) b(o, 'লগ্ন জন্মলগ্ন থেকে অষ্টম', 'mc 5.17');
        const t10 = ALL.filter(k => H(k) === 10); if (t10.length) b(o, `দশমে ${t10.map(k => GN[k]).join(', ')}`, 'mc 5.18'); if ([1, 8, 6].includes(H('mo'))) b(o, `চন্দ্র ${bn(H('mo'))}-এ`, 'mc 5.18'); }
      if ([16, 23, 14].includes(nk) || nk === janmaN) add(o.good, 'কোনো আচার্যের মতে অনুরাধা, শতভিষা, স্বাতী ও জন্মনক্ষত্র বর্জনীয় — আজ তার একটি', 'mc 5.18');
      o = m('karna');
      if ([0, 9].includes(masa)) b(o, `${MASA[masa]} মাস`, 'mc 5.24'); if ((masa === 3 && ti >= 10 && ti < 15) || (masa === 3 && ti >= 15) || [4, 5, 6].includes(masa) || (masa === 7 && ti <= 10)) b(o, 'হরিশয়ন (আষাঢ় শুক্ল একাদশী — কার্তিক শুক্ল একাদশী)', 'mc 5.24');
      if ([3, 8, 13].includes(tn)) b(o, 'রিক্তা তিথি', 'mc 5.24'); if (nk === janmaN) b(o, 'জন্মনক্ষত্র', 'mc 5.24'); (shubhV.includes(wd) ? g : b)(o, VN[wd], 'mc 5.24');
      nk_(o, [21, 22, 6, 4, 26, 13, 16, 12, 0, 7], 'mc 5.24');
      if (La !== null) { if (ALL.some(k => H(k) === 8)) b(o, 'লগ্নের অষ্টমে গ্রহ', 'mc 5.25'); ([1, 6, 8, 11].includes(La) ? g : b)(o, `লগ্ন ${R[La]}${[1, 6, 8, 11].includes(La) ? '' : ' (বৃষ, তুলা, ধনু, মীন বিহিত)'}`, 'mc 5.25'); if (H('ju') === 1) g(o, 'লগ্নে বৃহস্পতি', 'mc 5.25'); }
      const sam = o => { if (!uttara) b(o, 'দক্ষিণায়ন', 'mc 5.26'); for (const k of ['ju', 've']) if (astaNow[k]) b(o, `${GN[k]} অস্ত`, 'mc 5.26'); };
      o = m('cuda');
      if ([8, 12, 4, 9, 14, 1, 6, 30, 15].includes(tnum)) b(o, `${tName(ti)} — বর্জনীয় তিথি`, ['mc 5.29', 'mc 5.34']); if (sankDay) b(o, 'সূর্যসংক্রান্তি', 'mc 5.29'); if (masa === 0) b(o, 'চৈত্র মাস', 'mc 5.29');
      ([1, 3, 4, 5].includes(wd) ? g : b)(o, VN[wd], ['mc 5.29', 'mc 5.34']); nk_(o, [17, 4, 26, 13, 14, 6, 21, 22, 23, 12, 0, 7], 'mc 5.29'); if (!isDay) b(o, 'রাত্রি', 'mc 5.34'); sam(o);
      if (La !== null) { if (janmaR !== undefined && H0(La, janmaR) === 8) b(o, 'লগ্ন জন্মরাশি থেকে অষ্টম', 'mc 5.29'); const s8 = ALL.filter(k => k !== 've' && H(k) === 8); if (s8.length) b(o, `অষ্টমে ${s8.map(k => GN[k]).join(', ')}`, 'mc 5.29'); }
      o = m('akshara');
      ([11, 12, 10, 2, 6, 5, 3].includes(tnum) ? g : b)(o, `${tName(ti)}${[11, 12, 10, 2, 6, 5, 3].includes(tnum) ? ' বিহিত' : ' বিহিত তিথি নয়'}`, 'mc 5.37'); if (!uttara) b(o, 'দক্ষিণায়ন', 'mc 5.37');
      nk_(o, [12, 0, 7, 21, 14, 26, 6, 5, 13, 16], 'mc 5.37'); (shubhV.includes(wd) ? g : b)(o, VN[wd], 'mc 5.37');
      if (La !== null) ([1, 2, 5, 8, 11].includes(La) ? g : b)(o, `লগ্ন ${R[La]}${[1, 2, 5, 8, 11].includes(La) ? '' : ' — চর বা পাপগ্রহের লগ্ন'}`, 'mc 5.37');
      o = m('vidya');
      nk_(o, [4, 5, 6, 12, 13, 14, 21, 22, 23, 0, 18, 10, 19, 24, 7, 8], 'mc 5.38'); ([0, 3, 4, 5].includes(wd) ? g : b)(o, VN[wd], 'mc 5.38');
      ([6, 5, 3, 11, 12, 10, 2].includes(tnum) ? g : b)(o, `${tName(ti)}${[6, 5, 3, 11, 12, 10, 2].includes(tnum) ? ' বিহিত' : ' বিহিত তিথি নয়'}`, 'mc 5.38');
      if ([11, 20, 25, 26, 16].includes(nk)) add(o.good, 'কোনো আচার্যের মতে তিন উত্তরা, রেবতী, অনুরাধাতেও চলে', 'mc 5.38');
      o = m('upanayana');
      nk_(o, [12, 0, 7, 11, 20, 25, 3, 8, 14, 6, 21, 22, 23, 18, 4, 26, 13, 16, 10, 19, 24, 5], 'mc 5.40'); ([0, 3, 4, 5, 1].includes(wd) ? g : b)(o, VN[wd], ['mc 5.40', 'mc 5.48']);
      ([2, 3, 5, 11, 12, 10].includes(tnum) ? g : b)(o, `${tName(ti)}${[2, 3, 5, 11, 12, 10].includes(tnum) ? ' বিহিত' : ' বিহিত তিথি নয়'}`, ['mc 5.40', 'mc 5.54']);
      if (ti >= 15 && tn > 4) b(o, 'কৃষ্ণপক্ষে পঞ্চমীর পরে', ['mc 5.40', 'mc 5.48']); if (!isDay || at > rise + dl / 2) b(o, 'দ্বিপ্রহরের আগে নয়', ['mc 5.40', 'mc 5.48']); if (sankDay) b(o, 'সূর্যসংক্রান্তি (অনধ্যায়)', 'mc 5.54');
      sam(o);
      if (janmaR !== undefined) { const jh = H0(sign('ju'), janmaR), own = [8, 11, 3].includes(sign('ju'));
        if ([9, 5, 11, 2, 7].includes(jh)) g(o, `জন্মরাশি থেকে বৃহস্পতি ${bn(jh)}-এ — শুভ`, 'mc 5.46'); else if ([10, 6, 3, 1].includes(jh)) g(o, `জন্মরাশি থেকে বৃহস্পতি ${bn(jh)}-এ — পূজায় শুভ`, 'mc 5.46');
        else (own ? g : b)(o, `জন্মরাশি থেকে বৃহস্পতি ${bn(jh)}-এ${own ? ' — স্বগৃহ/উচ্চে, শুভ' : ' — অশুভ'}`, ['mc 5.46', 'mc 5.47']); }
      if (La !== null) { const le = LL[La], v = [];
        for (const k of new Set(['ve', 'ju', 'mo', le])) if ([6, 8].includes(H(k))) v.push(`${GN[k]} ${bn(H(k))}-এ`);
        for (const k of ['mo', 've']) if (H(k) === 12) v.push(`${GN[k]} ১২-এ`);
        for (const k of PAPA) if ([1, 8, 5].includes(H(k))) v.push(`${GN[k]} ${bn(H(k))}-এ`);
        if (v.length) b(o, `লগ্ন ${R[La]}: ${[...new Set(v)].join(', ')}`, 'mc 5.41'); }
      // v1.8: garbhādhāna 5.5–5.7, sīmanta 5.8, puṃsavana 5.10 ("pūrvoditaiḥ" — by the sīmanta factors), hala 2.28, bījopti 2.29
      { const yg = P.yg, kendraK = [1, 4, 5, 7, 9, 10];
        o = m('garbha');
        if ([1, 18, 0, 26].includes(nk)) b(o, `${NAK[nk]} — বর্জনীয় নক্ষত্র`, 'mc 5.5'); else nk_(o, [11, 20, 25, 4, 12, 16, 3, 14, 21, 22, 23], 'mc 5.6');
        if (janmaN !== undefined && (nk === janmaN || (nk - janmaN + 27) % 27 === 6)) b(o, 'জন্মনক্ষত্র বা নিধন-তারা', 'mc 5.5');
        if ([16, 26].includes(yg)) b(o, yg === 16 ? 'ব্যতীপাত যোগ' : 'বৈধৃতি যোগ', 'mc 5.5'); if (yg === 18) b(o, 'পরিঘ যোগ', 'mc 5.5');
        if (isDay) b(o, 'দিনের বেলা', 'mc 5.5');
        if ([4, 9, 14, 6, 8, 15, 30].includes(tnum)) b(o, `${tName(ti)} — রিক্তা/ষষ্ঠী/পর্ব`, 'mc 5.6');
        if ([2, 0, 6].includes(wd)) b(o, VN[wd], 'mc 5.6');
        if (La !== null) { if (janmaR !== undefined && H0(La, janmaR) === 8) b(o, 'লগ্ন জন্মরাশি থেকে অষ্টম', 'mc 5.5');
          const p3 = PAPA.filter(k => [3, 6, 11].includes(H(k))); if (p3.length) g(o, `৩/৬/১১-এ ${p3.map(k => GN[k]).join(', ')}`, 'mc 5.7');
          if (SUBHA.filter(k => k !== 'mo').some(k => kendraK.includes(H(k)))) g(o, 'কেন্দ্র/ত্রিকোণে শুভগ্রহ', 'mc 5.7'); }
        const sim = key => { const q = m(key);
          ([4, 0, 2].includes(wd) ? g : b)(q, VN[wd], 'mc 5.8'); nk_(q, [4, 7, 18, 21, 6, 12], 'mc 5.8');
          if ([4, 9, 14, 30, 12, 6, 8].includes(tnum)) b(q, `${tName(ti)} — বর্জনীয় তিথি`, 'mc 5.8');
          if (La !== null) { if (SUBHA.filter(k => k !== 'mo').some(k => kendraK.includes(H(k)))) g(q, 'কেন্দ্র/ত্রিকোণে শুভগ্রহ', 'mc 5.8');
            if ([0, 2, 4, 6, 8, 10].includes(nav)) g(q, 'লগ্নের নবাংশ পুংরাশি', 'mc 5.8'); }
          if (!isDay) b(q, 'রাত্রি', 'mc 5.8'); };
        sim('simanta'); sim('pumsavana');
        o = m('hala');
        nk_(o, [18, 15, 9, 14, 6, 21, 22, 23, 3, 11, 20, 25, 4, 13, 16, 26, 0, 7, 12], 'mc 2.28');
        if ([0, 6].includes(wd)) b(o, VN[wd], 'mc 2.28'); if ([4, 9, 14, 6].includes(tnum)) b(o, `${tName(ti)} — রিক্তা/ষষ্ঠী`, 'mc 2.28');
        if (La !== null) { if ([4, 10, 3, 0, 9].includes(La)) b(o, `লগ্ন ${R[La]}`, 'mc 2.28'); if (H('ju') === 1) g(o, 'লগ্নে বৃহস্পতি', 'mc 2.28'); }
        if (!isDay) b(o, 'রাত্রি', 'mc 2.28');
        o = m('bija');
        nk_(o, [18, 9, 14, 22, 3, 11, 20, 25, 4, 13, 16, 26, 0, 7, 12], ['mc 2.28', 'mc 2.29']);
        if ([0, 6, 2].includes(wd)) b(o, VN[wd], ['mc 2.28', 'mc 2.29']); if ([4, 9, 14, 6].includes(tnum)) b(o, `${tName(ti)} — রিক্তা/ষষ্ঠী`, 'mc 2.28');
        if (La !== null && [4, 10, 3, 0, 9].includes(La)) b(o, `লগ্ন ${R[La]}`, 'mc 2.28'); if (!isDay) b(o, 'রাত্রি', 'mc 2.28'); }
    }
    // 1.48–1.51: Guru in Siṃha (all of it in Gauḍa, Kaliṅga, Gurjara — Bengal is Gauḍa) or Makara; Guru/Śukra asta
    for (const key of ['vivaha', 'upanayana', 'cuda', 'pravesha']) { const o = MC[key]; if (!o) continue;
      if (sign('ju') === 4) add(o.bad, 'বৃহস্পতি সিংহে — গৌড়ে (বঙ্গে) সম্পূর্ণ সিংহস্থ গুরু বর্জনীয়', ['mc 1.48', 'mc 1.50']);
      if (sign('ju') === 9) add(o.bad, 'বৃহস্পতি মকরে (পরিহার ১.৫২ দেখুন)', 'mc 1.48');
      if (key !== 'cuda' && key !== 'upanayana') for (const k of ['ju', 've']) if (astaNow[k]) add(o.bad, `${GN[k]} অস্ত`, 'mc 1.48'); }
    for (const k of K) { const q = MC[k.k]; if (q) { k.mc = q; k.okMc = !q.bad.length; } }
    { const k = K.find(x => x.k === 'pravesha'); if (k) { k.mcOld = MC.pravesha_old; } }
    return { P, common: C, windows: W, karmas: K, yatra, guru, hora, mc: MC };
  }

  // ---- search: the windows of one local day in which a work (or a yātrā direction) is clear ----
  // ok = no common tyājya, and the work's own list (or the general yātrā list and the direction) has no obstacle.
  function okAt(ch, jd, key, opt, cache) {
    const r = evaluate(ch, jd, { ...opt, lagna: 'auto', cache });
    let bad = r.common.slice(); const mcB = key.endsWith('@mc'), k0 = key.replace('@mc', '');
    if (k0.startsWith('yatra')) { const i = +k0.split(':')[1], d = r.yatra.dirs[i];
      bad = bad.concat(mcB ? r.mc.yatra.bad.concat(r.mc.yatraDir[i].bad, d.bad.filter(y => !/শূল/.test(y.t))) : r.yatra.general.bad.concat(d.bad)); }
    else if (mcB) bad = bad.concat(k0 === 'pravesha_old' ? r.mc.pravesha_old.bad : r.mc[k0].bad);
    else bad = bad.concat(r.karmas.find(x => x.k === k0).bad);
    return { ok: !bad.length, bad, r };
  }
  // clear windows, and "near" windows where exactly one obstacle stands (same obstacle throughout)
  function scanDay(ch, day0, key, opt, cache, step = 1 / 48) {
    const out = [], near = []; let prev = null, start = null, rs = null, nk = null, ns = null, nr = null;
    const sig = x => x.bad.length && x.bad.length <= 2 ? x.bad.map(y => y.t.replace(/[০-৯.]+/g, '#')).sort().join('|') : null;
    const edge = (a, b, f) => { for (let i = 0; i < 5; i++) { const m = (a + b) / 2; if (f(okAt(ch, m, key, opt, cache))) b = m; else a = m; } return b; };
    for (let t = day0; t <= day0 + 1 + 1e-9; t += step) {
      const x = t >= day0 + 1 ? { ok: false, bad: [] } : okAt(ch, t, key, opt, cache);
      if (x.ok && !prev) { start = prev === null ? t : edge(t - step, t, y => y.ok); rs = x.r; }
      if (!x.ok && prev) { const end = edge(t - step, t, y => !y.ok); if (end - start > 4 / 1440) out.push({ a: start, b: end, r: rs, lagnas: lagnasIn(ch, start, end) }); }
      prev = x.ok;
      const sg = sig(x);
      if (sg !== nk) { if (nk !== null && t - ns > 4 / 1440) near.push({ a: ns, b: t, r: nr.r, why: nr.bad, n: nr.bad.length, lagnas: lagnasIn(ch, ns, t) }); nk = sg; ns = t; nr = x; }
    }
    return { out, near };
  }
  function lagnasIn(ch, a, b) { const out = [], e = b - 2 / 1440; for (let t = a + 1 / 1440; t < e; t += 1 / 96) { const s = Math.floor(lagnaAt(ch, t) / 30); if (!out.includes(s)) out.push(s); } const s = Math.floor(lagnaAt(ch, e) / 30); if (!out.includes(s)) out.push(s); return out; }
  const KARMAS = [['vivaha', 'বিবাহ'], ['pravesha', 'গৃহপ্রবেশ'], ['griha', 'গৃহারম্ভ'], ['yatra:0', 'যাত্রা — পূর্বে'], ['yatra:1', 'যাত্রা — দক্ষিণে'], ['yatra:2', 'যাত্রা — পশ্চিমে'], ['yatra:3', 'যাত্রা — উত্তরে'],
    ['nama', 'নামকরণ'], ['anna', 'অন্নপ্রাশন'], ['karna', 'কর্ণবেধ'], ['cuda', 'চূড়াকরণ / ক্ষৌর'], ['akshara', 'অক্ষরারম্ভ'], ['upanayana', 'উপনয়ন'], ['vidya', 'বিদ্যারম্ভ']];
  // the works Muhūrtacintāmaṇi is read for here (as '<key>@mc'); 'pravesha_old' is its 13.2 (old or repaired house)
  const KARMAS_MC = [['vivaha@mc', 'বিবাহ'], ['pravesha@mc', 'গৃহপ্রবেশ — নতুন গৃহ'], ['pravesha_old@mc', 'গৃহপ্রবেশ — পুরাতন/মেরামত গৃহ'], ['griha@mc', 'গৃহারম্ভ'],
    ['yatra:0@mc', 'যাত্রা — পূর্বে'], ['yatra:1@mc', 'যাত্রা — দক্ষিণে'], ['yatra:2@mc', 'যাত্রা — পশ্চিমে'], ['yatra:3@mc', 'যাত্রা — উত্তরে'],
    ['nama@mc', 'নামকরণ'], ['anna@mc', 'অন্নপ্রাশন'], ['karna@mc', 'কর্ণবেধ'], ['cuda@mc', 'চূড়াকরণ / ক্ষৌর'], ['akshara@mc', 'অক্ষরারম্ভ'], ['upanayana@mc', 'উপনয়ন'], ['vidya@mc', 'বিদ্যারম্ভ'],
    ['garbha@mc', 'গর্ভাধান'], ['pumsavana@mc', 'পুংসবন'], ['simanta@mc', 'সীমন্তোন্নয়ন'], ['hala@mc', 'কৃষি — হলপ্রবাহ'], ['bija@mc', 'কৃষি — বীজবপন']];
  const api = { evaluate, lagnaAt, scanDay, okAt, KARMAS, KARMAS_MC, MASA, CL, RL, R };
  root.Muhurta = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
