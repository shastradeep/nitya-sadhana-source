// অষ্টকূট (ঘটক-গুণ) — Muhūrtamārtaṇḍa, vivāha-prakaraṇa 1–12, with Nārāyaṇa's own Mārtaṇḍavallabhā ṭīkā where the verse
//   leaves a pair to "lokavyavahāra". Inputs are the groom's and bride's Moon: {rashi 0-11, nak 0-26, pada 1-4}.
//   Where neither verse nor ṭīkā fixes a value (some vaśya pairs, some yoni pairs, the nṛdūra/strīdūra distance) the
//   kūṭa is returned as a range lo–hi and marked open; nothing is filled in by guess.
(function (root) {
  const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const R = ['মেষ', 'বৃষ', 'মিথুন', 'কর্কট', 'সিংহ', 'কন্যা', 'তুলা', 'বৃশ্চিক', 'ধনু', 'মকর', 'কুম্ভ', 'মীন'];
  // 4.1: varṇa counted from Mīna — Mīna brāhmaṇa, Meṣa kṣatriya, Vṛṣa vaiśya, Mithuna śūdra, again from Karka
  const VARNA = ['ব্রাহ্মণ', 'ক্ষত্রিয়', 'বৈশ্য', 'শূদ্র'], varna = r => (r + 1) % 4;
  // 4.2 + ṭīkā 4.10 (rāśi forms after Bṛhajjātaka, as the ṭīkā cites): nara, jalaja, siṃha, vṛścika, and the
  //   four the ṭīkā names as friends of man — meṣa, vṛṣa, aśva (Dhanu), mṛga (Makara)
  const NARA = [2, 5, 6, 10], JALA = [3, 11], FR = [0, 1, 8, 9];
  const cls = r => NARA.includes(r) ? 'nara' : JALA.includes(r) ? 'jala' : r === 4 ? 'simha' : r === 7 ? 'ali' : 'pashu';
  function vashya(a, b) {
    const ca = cls(a), cb = cls(b), has = (x, y) => (ca === x && cb === y) || (ca === y && cb === x);
    if (a === b || (ca === 'nara' && cb === 'nara')) return { g: 2, t: 'স্বজাতি — মিত্র (টীকা: স্বজাতিতে মিত্রত্ব প্রকট)' };
    if (has('simha', 'ali')) return { g: 0, t: 'সিংহ-বৃশ্চিক নিত্যবৈর' };
    if (has('nara', 'simha')) return { g: 0, t: 'মনুষ্যরাশি সিংহের বৈরভক্ষ্য' };
    if (has('nara', 'ali')) return { g: 1, t: 'মনুষ্যের কাছে বৃশ্চিক অরিবশ্য' };
    if (has('nara', 'jala')) return { g: 0.5, t: 'মনুষ্যের কাছে জলজ রাশি বশ্য ও ভক্ষ্য (টীকা: দ্বিজাদির ক্ষেত্রে অর্ধ, হীনজাতিতে শূন্য)' };
    const n = ca === 'nara' ? b : cb === 'nara' ? a : -1;
    if (n >= 0 && FR.includes(n)) return { g: 2, t: `মনুষ্যরাশির সঙ্গে ${R[n]} মিত্র (টীকা; হীনজাতির কাছে পশু বশভক্ষ্য — অর্ধ)` };
    if (ca === 'simha' || cb === 'simha') return { g: 0.5, t: 'সিংহের কাছে বৃশ্চিক ছাড়া সবাই বশ্য ও ভক্ষ্য' };
    return { lo: 0, hi: 2, t: `${R[a]}-${R[b]} জোড়া শ্লোক বা টীকায় নির্দিষ্ট নেই ("অন্যজ্জনাৎ" — লোকব্যবহার থেকে)` };
  }
  // 4.2: tārā — count each way, divide by 9, remainder 3, 7, 5 bad
  const cnt = (from, to) => (to - from + 27) % 27 + 1, tbad = c => [3, 5, 7].includes(c % 9);
  // 4.2–4.3: yoni of the nakṣatras from Aśvinī (Abhijit, nakula, left out — the app uses 27)
  const YN = ['অশ্ব', 'গজ', 'মেষ', 'সর্প', 'কুকুর', 'মার্জার', 'ইঁদুর', 'গো', 'মহিষ', 'ব্যাঘ্র', 'মৃগ', 'বানর', 'নকুল', 'সিংহ'];
  const YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
  const P = (x, y) => [Math.min(x, y), Math.max(x, y)].join('-');
  const MAHA = [[13, 1], [4, 10], [5, 6], [7, 9], [12, 3]].map(([x, y]) => P(x, y)); // 4.3, less the two the ṭīkā makes udāsīna
  const PAIR = { [P(8, 0)]: [2, 'মহিষ-অশ্ব: শ্লোকে বৈরযোনি, টীকায় পরস্পর ঘাতক নয় বলে স্বভাব'], [P(11, 2)]: [2, 'বানর-মেষ: শ্লোকে বৈরযোনি, টীকায় স্বভাব'],
    [P(3, 5)]: [1, 'সর্প-মার্জার বৈর'], [P(4, 2)]: [3, 'কুকুর-মেষ মৈত্রী'], [P(7, 8)]: [3, 'গো-মহিষ মৈত্রী'], [P(6, 3)]: [1, 'ইঁদুর-সর্প বৈর'] };
  function yoni(nb, nf) {
    const a = YONI[nb], b = YONI[nf], nm = `${YN[a]}-${YN[b]}`;
    if (a === b) return [1, 4, 5, 9, 13].includes(a) ? { g: 2, t: `দুজনেরই ${YN[a]} — একযোনি হলেও পরস্পর কলহ, স্বভাব (টীকা)` } : { g: 4, t: `দুজনেরই ${YN[a]} — একযোনি, অতিমিত্র` };
    if (MAHA.includes(P(a, b))) return { g: 0, t: `${nm} মহাবৈর` };
    if (PAIR[P(a, b)]) return { g: PAIR[P(a, b)][0], t: PAIR[P(a, b)][1] };
    const big = [9, 13].includes(a) ? a : [9, 13].includes(b) ? b : -1, o = big === a ? b : a;
    if (big >= 0 && o !== 9 && o !== 13) return [3, 6, 12].includes(o) ? { g: 2, t: `${YN[big]} ও ${YN[o]} — উদাসীন (টীকা)` } : { g: 1, t: `${YN[big]} ও ${YN[o]} — বৈরী (টীকা)` };
    return { lo: 1, hi: 3, t: `${nm} জোড়া নির্দিষ্ট নেই (মহাবৈর ও একযোনি তালিকায় নেই, তাই বৈর ১ থেকে মৈত্রী ৩-এর মধ্যে — টীকা: "বিচার করে")` };
  }
  // 4.4: rāśi lords and natural friendship, 0 Sun … 6 Saturn
  const GN = ['রবি', 'চন্দ্র', 'মঙ্গল', 'বুধ', 'বৃহস্পতি', 'শুক্র', 'শনি'], LORD = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];
  const FRD = [[4, 2, 1], [0, 3], [0, 1, 4], [0, 5], [0, 2, 1], [6, 3], [5, 3]], ENM = [[6, 5], [], [3], [1], [5, 3], [0, 1], [2, 1, 0]];
  const rel = (x, y) => FRD[x].includes(y) ? 'm' : ENM[x].includes(y) ? 's' : 'u';
  const RW = { m: 'মিত্র', s: 'শত্রু', u: 'সম' }, GG = ['রবির', 'চন্দ্রের', 'মঙ্গলের', 'বুধের', 'বৃহস্পতির', 'শুক্রের', 'শনির'];
  function khecara(rb, rf) {
    const a = LORD[rb], b = LORD[rf];
    if (a === b) return { g: 5, t: `দুজনের রাশিপতি একই — ${GN[a]}`, maitri: true };
    const x = rel(a, b), y = rel(b, a), k = [x, y].sort().join('');
    const g = { mm: 5, mu: 4, uu: 3, ms: 1, su: 0.5, ss: 0 }[k];
    return { g, t: `রাশিপতি ${GN[a]} ও ${GN[b]} — ${GG[a]} কাছে ${GN[b]} ${RW[x]}, ${GG[b]} কাছে ${GN[a]} ${RW[y]}`, maitri: g === 5 };
  }
  // 4.5: gaṇa
  const NR = [10, 19, 24, 5, 1, 3, 11, 20, 25], DV = [12, 26, 6, 7, 14, 4, 21, 0, 16];
  const GANA = ['দেব', 'মনুষ্য', 'রাক্ষস'], gana = n => DV.includes(n) ? 0 : NR.includes(n) ? 1 : 2;
  function ganaG(nb, nf) {
    const a = gana(nb), b = gana(nf);
    const g = a === b ? 6 : a === 0 && b === 1 ? 6 : a === 1 && b === 0 ? 5 : a === 2 && b === 0 ? 1 : 0; // 4.11
    return { g, t: `পাত্র ${GANA[a]}গণ, পাত্রী ${GANA[b]}গণ`, a, b };
  }
  // 4.7–4.8: nāḍī
  const ADI = [18, 17, 12, 23, 24, 6, 11, 5, 0], MAD = [1, 4, 7, 16, 10, 22, 13, 19, 25];
  const NADI = ['আদি', 'মধ্য', 'অন্ত্য'], nadi = n => ADI.includes(n) ? 0 : MAD.includes(n) ? 1 : 2;

  function evaluate(gm, fm) {
    const out = [], dosha = [], pari = [], dana = [];
    const add = (k, name, max, r, src) => { const lo = r.g !== undefined ? r.g : r.lo, hi = r.g !== undefined ? r.g : r.hi; out.push({ k, name, max, lo, hi, open: lo !== hi, t: r.t, src }); return r; };
    // 1 varṇa
    const vb = varna(gm.rashi), vf = varna(fm.rashi);
    add('varna', 'বর্ণ', 1, { g: vb <= vf ? 1 : 0, t: `পাত্র ${VARNA[vb]}, পাত্রী ${VARNA[vf]} (মীন থেকে গণনা)${vb < vf ? ' — বর বর্ণোত্তম' : vb === vf ? ' — সমবর্ণ' : ' — বর হীনবর্ণ'}` }, ['mm 4.1', 'mm 4.10']);
    // 2 vaśya
    add('vashya', 'বশ্য', 2, vashya(gm.rashi, fm.rashi), ['mm 4.2', 'mm 4.10']);
    // 3 tārā
    const c1 = cnt(fm.nak, gm.nak), c2 = cnt(gm.nak, fm.nak), b1 = tbad(c1), b2 = tbad(c2), nb = b1 + b2;
    add('tara', 'তারা', 3, { g: [3, 1.5, 0][nb], t: `পাত্রীর নক্ষত্র থেকে পাত্রের ${bn(c1)}-তম (৯-ভাগশেষ ${bn(c1 % 9)}${b1 ? ', অশুভ' : ''}), পাত্রের থেকে পাত্রীর ${bn(c2)}-তম (ভাগশেষ ${bn(c2 % 9)}${b2 ? ', অশুভ' : ''})` }, ['mm 4.2', 'mm 4.10']);
    // 4 yoni
    const yo = add('yoni', 'যোনি', 4, yoni(gm.nak, fm.nak), ['mm 4.2-3', 'mm 4.10']);
    // 5 khecara
    const kh = add('khecara', 'গ্রহমৈত্রী (খেচর)', 5, khecara(gm.rashi, fm.rashi), ['mm 4.4', 'mm 4.11']);
    // 6 gaṇa
    const ga = add('gana', 'গণ', 6, ganaG(gm.nak, fm.nak), ['mm 4.4', 'mm 4.11']);
    // 7 kūṭa (bhakūṭa)
    const h = (gm.rashi - fm.rashi + 12) % 12 + 1, bad = [2, 12, 5, 9, 6, 8].includes(h);
    const KN = { 2: 'দ্বিদ্বাদশ', 12: 'দ্বিদ্বাদশ', 5: 'নবপঞ্চম', 9: 'নবপঞ্চম', 6: 'ষড়ষ্টক', 8: 'ষড়ষ্টক' };
    const sameNak = gm.nak === fm.nak, samePada = sameNak && gm.pada === fm.pada, sameR = gm.rashi === fm.rashi;
    const ym = yo.g !== undefined ? yo.g >= 3 : (yo.hi >= 3 ? null : false); // yoni-maitrī: mitra or atimitra
    const yv = yo.g !== undefined ? yo.g <= 1 : (yo.lo <= 1 ? null : false); // yoni-vaira
    const d = cnt(fm.nak, gm.nak), dt = `পাত্রীর নক্ষত্র থেকে পাত্রের নক্ষত্র ${bn(d)}-তম — নৃদূর/স্ত্রীদূর কত নক্ষত্রে, গ্রন্থ সংখ্যা দেয়নি`;
    // the nṛdūra/strīdūra distance is not fixed by the text: try both; an undetermined yoni is tried both ways too
    const range = (f, yk) => { const vals = []; for (const sd of [true, false]) for (const y of (yk === null ? [true, false] : [yk])) vals.push(f(sd, y)); return { lo: Math.min(...vals), hi: Math.max(...vals) }; };
    let kr;
    if (samePada) kr = { g: 0, t: 'একই নক্ষত্রের একই চরণ' };
    else if (bad) {
      const r = range((sd, m) => m && sd ? 4 : m || sd ? 1 : 0, ym);
      kr = { ...r, t: `রাশি ${KN[h]} (দুষ্কূট); যোনিমৈত্রী ${ym === null ? 'অনির্ণীত' : ym ? 'আছে' : 'নেই'}; ${dt}` };
    } else if (!sameR && sameNak) kr = { g: 5, t: 'ভিন্ন রাশি, একই নক্ষত্র' };
    else {
      const r = range((nd, v) => nd && b1 && b2 && v ? 6 : 7, yv);
      kr = { ...r, t: `রাশি পরস্পর ${bn(h)}-${bn((14 - h) % 12 || 12)} — সৎকূট${b1 && b2 && yv !== false ? `; উভয় তারা অশুভ ও যোনিবৈর${yv === null ? ' (অনির্ণীত)' : ''} — নৃদূর হলে ৬; ${dt}` : ''}` };
    }
    add('kuta', 'ভকূট', 7, kr, ['mm 4.6', 'mm 4.12']);
    // 8 nāḍī
    const na = nadi(gm.nak), nf = nadi(fm.nak);
    add('nadi', 'নাড়ী', 8, { g: na === nf ? 0 : 8, t: `পাত্র ${NADI[na]}নাড়ী, পাত্রী ${NADI[nf]}নাড়ী` }, ['mm 4.7-8', 'mm 4.12']);

    // doṣas, their parihāras and the dāna of 4.9
    if (bad) {
      dosha.push({ t: `রাশি ${KN[h]}${h === 2 || h === 12 ? ' — শ্লোকে নির্ধনতা' : h === 5 || h === 9 ? ' — শ্লোকে অপুত্রতা' : ' — শ্লোকে বিপদ'}`, src: ['mm 4.6'], sens: h === 6 || h === 8 });
      // 4.7: an even rāśi with its 6th (6/8) or its 2nd (2/12) is acceptable; Siṃha with Kanyā is best
      const ev = r => r % 2 === 1, nth = (a, b) => (b - a + 12) % 12 + 1;
      if (h === 6 || h === 8) { const e = [gm.rashi, fm.rashi].find(r => ev(r) && nth(r, r === gm.rashi ? fm.rashi : gm.rashi) === 6); if (e !== undefined) pari.push({ t: `সমরাশি ${R[e]} ও তার ষষ্ঠ রাশি — গ্রাহ্য ষড়ষ্টক`, src: ['mm 4.7'] }); }
      if (h === 2 || h === 12) { const e = [gm.rashi, fm.rashi].find(r => nth(r, r === gm.rashi ? fm.rashi : gm.rashi) === 2);
        if (e !== undefined && (ev(e) || e === 4)) pari.push({ t: e === 4 ? 'সিংহের সঙ্গে কন্যা — শ্রেষ্ঠ' : `সমরাশি ${R[e]} ও তার দ্বিতীয় রাশি — শ্রেষ্ঠ দ্বিদ্বাদশ`, src: ['mm 4.7'] }); }
      if ((h === 2 || h === 12 || h === 5 || h === 9) && kh.maitri) pari.push({ t: 'রাশিপতিদের মৈত্রী আছে — দ্বিদ্বাদশ ও নবপঞ্চম শুভ', src: ['mm 4.8'] });
      if ((h === 6 || h === 8) && out.filter(x => ['vashya', 'tara', 'yoni', 'khecara', 'gana', 'nadi'].includes(x.k)).every(x => x.lo === x.max)) pari.push({ t: 'বশ্যাদি ছয় গুণ পূর্ণ — ষড়ষ্টক শুভ', src: ['mm 4.8'] });
      dana.push({ t: { 2: 'তাম্র ও সুবর্ণ', 12: 'তাম্র ও সুবর্ণ', 6: 'গোমিথুন', 8: 'গোমিথুন', 5: 'রৌপ্য ও কাংস্য', 9: 'রৌপ্য ও কাংস্য' }[h] + ` দান করে বিবাহ (সংকটে)${h === 2 || h === 12 ? ' — রাজমার্তণ্ড-মতে ব্রাহ্মণভোজন' : ''}`, src: ['mm 4.9'] });
    }
    if (na === nf) {
      dosha.push({ t: `একনাড়ী (${NADI[na]})`, src: ['mm 4.8'], sens: true });
      if (na !== 1) pari.push({ t: 'পার্শ্ব-নাড়ী (আদি/অন্ত্য) — গোদাবরীর দক্ষিণে ও ক্ষত্রিয়াদির ক্ষেত্রে অন্য কন্যার অভাবে কখনো হিতকর; মধ্যনাড়ী কখনো নয়', src: ['mm 4.8'] });
      dana.push({ t: 'গো, সুবর্ণ, অন্ন, বস্ত্র প্রভৃতি দান করে বিবাহ (সংকটে)', src: ['mm 4.9'] });
    }
    if (samePada) dosha.push({ t: 'একই নক্ষত্রের একই চরণ — নিন্দিত', src: ['mm 4.6'], sens: true });
    const gb = ga.a, gf = ga.b;
    if ((gb === 0 && gf === 2) || (gb === 2 && gf === 0)) dosha.push({ t: 'দেব ও রাক্ষস গণ — কলহ', src: ['mm 4.6'] });
    if ((gb === 1 && gf === 2) || (gb === 2 && gf === 1)) {
      dosha.push({ t: 'মনুষ্য ও রাক্ষস গণ — শ্লোকে অশুভ', src: ['mm 4.4'], sens: true });
      if (gb === 2 && !bad && kh.maitri) pari.push({ t: 'পাত্রী মনুষ্য, পাত্র রাক্ষস — সৎকূট ও গ্রহমৈত্রী আছে, শুভ', src: ['mm 4.8'] });
      if (gf === 2 && out.filter(x => ['vashya', 'tara', 'yoni', 'khecara', 'kuta', 'nadi'].includes(x.k)).every(x => x.lo >= x.max / 2)) pari.push({ t: 'পাত্রী রাক্ষস, পাত্র মনুষ্য — বশ্যাদি ছয় গুণ যুক্ত, শুভ', src: ['mm 4.9'] });
    }
    if (yo.g === 0) dosha.push({ t: 'মহাবৈর যোনি — বর্জনীয়', src: ['mm 4.3'] });
    // Muhūrtacintāmaṇi as a second opinion: its mahāvaira pairs (6.25–26) and its wider parihāras (6.32–6.33)
    const ya = YONI[gm.nak], yb = YONI[fm.nak];
    if ([P(8, 0), P(11, 2)].includes(P(ya, yb))) dosha.push({ t: `${YN[ya]}-${YN[yb]}: মুহূর্তচিন্তামণির মতে মহাবৈর (মার্তণ্ডের টীকায় স্বভাব)`, src: ['mc 6.25'] });
    const lordF = kh.g >= 4, nadiOk = na !== nf, taraOk = !b1 && !b2;
    if (bad) { if (LORD[gm.rashi] === LORD[fm.rashi]) pari.push({ t: 'চিন্তামণি: দুই রাশির পতি একই — দুষ্ট ভকূটেও বিবাহ শুভ', src: ['mc 6.32'] });
      else if (lordF && nadiOk) pari.push({ t: 'চিন্তামণি: রাশিপতিদের মৈত্রী ও নাড়ীশুদ্ধি — দুষ্ট ভকূটেও শুভ', src: ['mc 6.32', 'mc 6.33'] });
      else if (taraOk && nadiOk) pari.push({ t: 'চিন্তামণি: তারা ও নাড়ী শুদ্ধ — দুষ্ট ভকূটেও শুভ', src: ['mc 6.32'] }); }
    if (ga.g <= 1 && ga.a !== ga.b && lordF) pari.push({ t: 'চিন্তামণি: রাশিপতিদের মৈত্রী থাকায় গণদোষ হয় না', src: ['mc 6.33'] });
    if (kh.g <= 1 && !bad) pari.push({ t: 'চিন্তামণি: সৎ ভকূট গ্রহশত্রুতা নাশ করে', src: ['mc 6.33'] });
    if (!nadiOk) dosha.push({ t: 'চিন্তামণি: নাড়ী শুদ্ধ না হলে অন্য পরিহারেও বিবাহ নয়', src: ['mc 6.32'] });
    if (!bad && !samePada && (sameR || sameNak)) pari.push({ t: sameR ? 'এক রাশি, ভিন্ন নক্ষত্র — গণ, গ্রহমৈত্রী, নাড়ী ও নৃদূর দোষ দেখার দরকার নেই' : 'এক নক্ষত্র, ভিন্ন চরণ/রাশি — গণ, গ্রহমৈত্রী, নাড়ী ও নৃদূর দোষ দেখার দরকার নেই', src: ['mm 4.6'] });

    const lo = out.reduce((s, x) => s + x.lo, 0), hi = out.reduce((s, x) => s + x.hi, 0);
    return { items: out, lo, hi, open: lo !== hi, ok: lo >= 18 ? true : hi < 18 ? false : null, dosha, pari, dana,
      info: { varna: [VARNA[vb], VARNA[vf]], yoni: [YN[YONI[gm.nak]], YN[YONI[fm.nak]]], gana: [GANA[gb], GANA[gf]], nadi: [NADI[na], NADI[nf]], h } };
  }
  const api = { evaluate, varna, YONI, YN, gana, nadi, LORD, khecara, vashya, yoni };
  root.Kuta = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
