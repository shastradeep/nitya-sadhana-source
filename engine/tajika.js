// Tājika aspects, itthaśāla / īśarāpha and kambūla — Tājikanīlakaṇṭhī (saṃjñātantra):
//   aspects 1.77–1.78 (3/11 and 5/9 friendly, 1/7 and 4/10 hostile; 2/12, 6/8 none),
//   dīptāṃśa 1.81 ("tithy-arkāṣṭa-nagāṅka-śaila-khacarāḥ": Sun 15, Moon 12, Mars 8, Mercury 7, Jupiter 9, Venus 7, Saturn 9),
//   friendship by aspect 1.81 ("paśyan mitradṛśā suhṛd ripudṛśā śatruḥ samas tv anyathā"),
//   itthaśāla 2.4–2.6 (vartamāna, pūrṇa within half a minute, bhaviṣyat from the last degree), īśarāpha as its separation (2.3 ṭīkā),
//   kambūla 2.22–2.25 (the Moon's itthaśāla with one or both of the lagna- and kārya-lords; graded by adhikāra).
//   The orb taken is the faster graha's own dīptāṃśa — "nijaṃ teja upādadīta" (2.4). The middle adhikāra is own haddā (1.33–1.38),
//   own drekkāṇa or own navāṃśa (2.24).
(function (root) {
  // haddā (Tājika terms), Tājikanīlakaṇṭhī 1.33–1.38: per sign, [lord, degrees] in order
  const HADDA = [
    [['ju', 6], ['ve', 6], ['me', 8], ['ma', 5], ['sa', 5]], [['ve', 8], ['me', 6], ['ju', 8], ['sa', 5], ['ma', 3]],
    [['me', 6], ['ve', 6], ['ju', 5], ['ma', 7], ['sa', 6]], [['ma', 7], ['ve', 6], ['me', 6], ['ju', 7], ['sa', 4]],
    [['ju', 6], ['ve', 5], ['sa', 7], ['me', 6], ['ma', 6]], [['me', 7], ['ve', 10], ['ju', 4], ['ma', 7], ['sa', 2]],
    [['sa', 6], ['me', 8], ['ju', 7], ['ve', 7], ['ma', 2]], [['ma', 7], ['ve', 4], ['me', 8], ['ju', 5], ['sa', 6]],
    [['ju', 12], ['ve', 5], ['me', 4], ['ma', 5], ['sa', 4]], [['me', 7], ['ju', 7], ['ve', 8], ['sa', 4], ['ma', 4]],
    [['ve', 7], ['me', 6], ['ju', 7], ['ma', 5], ['sa', 5]], [['ve', 12], ['ju', 4], ['me', 3], ['ma', 9], ['sa', 2]]];
  const haddaLord = lon => { const s = Math.floor(lon / 30), d = lon - 30 * s; let a = 0; for (const [k, n] of HADDA[s]) { a += n; if (d < a) return k; } return HADDA[s][4][0]; };
  const DIPTA = { su: 15, mo: 12, ma: 8, me: 7, ju: 9, ve: 7, sa: 9 };
  const LORD = ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'];
  const UCCA = { su: 0, mo: 1, ma: 9, me: 5, ju: 3, ve: 11, sa: 6 };
  const hd = (a, b) => (b - a + 12) % 12 + 1;
  // aspect of a sign seen from a sign: 'mitra' | 'shatru' | null
  const aspect = (sa, sb) => { const h = hd(sa, sb); return [3, 5, 9, 11].includes(h) ? 'mitra' : [1, 4, 7, 10].includes(h) ? 'shatru' : null; };
  function itthasala(T, a, b) {
    const g = k => T.grahas.find(x => x.key === k);
    const A = g(a), B = g(b); if (!A || !B || !DIPTA[a] || !DIPTA[b] || a === b) return null;
    const [F, S] = Math.abs(A.speed) >= Math.abs(B.speed) ? [A, B] : [B, A], orb = DIPTA[F.key];
    const asp = aspect(F.rashi, S.rashi), out = { fast: F.key, slow: S.key, orb, asp, kind: null, isharafa: false, d: null, days: null };
    const rel = Math.abs(F.speed - S.speed) || 1e-6;
    if (asp) {
      const d = F.speed >= 0 ? S.deg - F.deg : F.deg - S.deg;
      if (d >= 0 && d <= orb) { out.kind = d < 1 / 120 ? 'purna' : 'vartamana'; out.d = d; out.days = d / rel; }
      else if (d < 0 && -d <= orb) { out.isharafa = true; out.d = -d; }
    } else if (F.speed > 0 && F.deg >= 29 && aspect((F.rashi + 1) % 12, S.rashi)) {
      const d = (30 - F.deg) + S.deg;
      if (d <= orb) { out.kind = 'bhavishya'; out.d = d; out.asp = aspect((F.rashi + 1) % 12, S.rashi); out.days = d / rel; }
    }
    return out;
  }
  // adhikāra of a graha: uttama (own sign or exaltation), madhyama (own drekkāṇa or navāṃśa), hina (debilitated, or in a sign whose
  //   lord it sees with a hostile aspect — the Tājika enmity of 1.81), else shunya
  function adhikara(T, k) {
    const x = T.grahas.find(y => y.key === k); if (!x || UCCA[k] === undefined) return 'shunya';
    if (LORD[x.rashi] === k || UCCA[k] === x.rashi) return 'uttama';
    if (haddaLord(x.lon) === k || LORD[x.vargas[3]] === k || LORD[x.vargas[9]] === k) return 'madhyama';
    const lord = T.grahas.find(y => y.key === LORD[x.rashi]);
    if ((UCCA[k] + 6) % 12 === x.rashi || (lord && aspect(x.rashi, lord.rashi) === 'shatru' && lord.key !== k)) return 'hina';
    return 'shunya';
  }
  const AN = { uttama: 'উত্তম', madhyama: 'মধ্যম (নিজ হদ্দা/দ্রেষ্কাণ/নবাংশ)', shunya: 'অধিকারশূন্য', hina: 'হীন (নীচ/শত্রুগৃহ)' };
  // kambūla between the lagna-lord and kārya-lord with the Moon (2.22): the grade from the Moon's adhikāra and its partner's (2.23–2.25)
  function kambula(T, L1, LK) {
    if (L1 === LK) return null;
    const base = itthasala(T, L1, LK); if (!base || !base.kind) return null;
    const with_ = [L1, LK].filter(k => k !== 'mo').map(k => ({ k, it: itthasala(T, 'mo', k) })).filter(x => x.it && x.it.kind);
    if (!with_.length || [L1, LK].includes('mo')) return null;
    const mo = adhikara(T, 'mo'), part = with_.map(x => adhikara(T, x.k));
    const best = ['uttama', 'madhyama', 'shunya', 'hina'].find(a => part.includes(a));
    const ROW = { uttama: 'উত্তম', madhyama: 'মধ্যম', shunya: 'সাধারণ', hina: 'অধম' };
    const name = mo === 'uttama' ? { uttama: 'উত্তমোত্তম', madhyama: 'উত্তম-মধ্যম', shunya: 'উত্তম', hina: 'উত্তমাধম' }[best] : `${ROW[mo]}-${ROW[best]}`;
    return { base, with: with_, mo, part: best, name, grade: mo === 'uttama' ? 'tn' : 'derived' };
  }

  // ---------- the sixteen yogas (2.1–2.60) between the lagna-lord a and the kārya-lord b ----------
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], MALS = ['su', 'ma', 'sa'], BENS = ['mo', 'me', 'ju', 've'];
  const DEB = { su: 6, mo: 7, ma: 3, me: 11, ju: 9, ve: 5, sa: 0 }, HARSH = { su: 9, mo: 3, ma: 6, me: 1, ju: 11, ve: 5, sa: 12 };
  // harṣa-sthāna (2.62): own house from lagna, own sign or exaltation, the female/male triads from lagna, female by night / male by day
  function harsha(T, k, day) {
    const x = T.grahas.find(y => y.key === k), h = (x.rashi - T.lagna.rashi + 12) % 12 + 1, out = [];
    if (HARSH[k] === h) out.push('নিজ হর্ষভাব'); if (LORD[x.rashi] === k || UCCA[k] === x.rashi) out.push('স্বগৃহ/উচ্চ');
    const fem = ['mo', 've'].includes(k), male = ['su', 'ma', 'ju', 'sa'].includes(k), tri = Math.floor((h - 1) / 3) % 2;   // 0: houses 1–3, 7–9; 1: 4–6, 10–12
    if ((fem && tri === 0) || (male && tri === 1)) out.push('স্ত্রী/পুরুষ ত্রিভাগ'); if ((fem && day === false) || (male && day === true)) out.push(fem ? 'রাতে স্ত্রীগ্রহ' : 'দিনে পুরুষগ্রহ');
    return out;
  }
  // strength (2.53–2.56) and weakness (2.57–2.58) marks of a graha
  function marks(T, k, ctx) {
    const g = y => T.grahas.find(z => z.key === y), x = g(k), L = T.lagna.rashi, h = (x.rashi - L + 12) % 12 + 1, s = [], w = [];
    const at = (b, sign) => aspect(g(b).rashi, sign);
    if ([1, 4, 7, 10, 2, 5, 8, 11].includes(h)) s.push(h === 1 ? 'লগ্নে' : [4, 7, 10].includes(h) ? 'কেন্দ্রে' : 'পণফরে'); if (at(k, L)) s.push('লগ্ন দেখে'); else w.push('লগ্ন দেখে না');
    if (LORD[x.rashi] === k) s.push('স্বগৃহে'); if (UCCA[k] === x.rashi) s.push('উচ্চে'); if (haddaLord(x.lon) === k) s.push('স্বহদ্দায়'); if (LORD[x.vargas[9]] === k) s.push('স্বনবাংশে');
    if (x.speed > 0) s.push('মার্গী'); else w.push('বক্রী');
    if (ctx.asta && ctx.asta(k)) w.push('অস্ত'); else s.push('উদিত');
    const conjM = P7.filter(b => b !== k && MALS.includes(b) && g(b).rashi === x.rashi), touchB = P7.filter(b => b !== k && BENS.includes(b) && (g(b).rashi === x.rashi || at(b, x.rashi)));
    if (touchB.length) s.push('শুভযুক্ত-দৃষ্ট'); if (conjM.length) w.push('পাপযুক্ত');
    if (P7.some(b => b !== k && MALS.includes(b) && g(b).rashi !== x.rashi && at(b, x.rashi) === 'shatru')) w.push('পাপের শত্রুদৃষ্টি');
    if ([6, 8, 12].includes(h)) w.push(`${h}-এ`); if (DEB[k] === x.rashi) w.push('নীচে');
    const lord = LORD[x.rashi]; if (lord !== k && aspect(g(lord).rashi, x.rashi) === 'shatru' && g(lord).rashi !== x.rashi) w.push('শত্রুগৃহে');
    if (x.rashi === (LORD.indexOf(k) + 6) % 12 || x.rashi === (LORD.lastIndexOf(k) + 6) % 12) w.push('স্বরাশি থেকে সপ্তমে');
    if (adhikara(T, k) === 'shunya') w.push('পদহীন');
    const it = P7.filter(b => b !== k && (() => { const y = itthasala(T, k, b); return y && y.kind; })());
    if (it.some(b => MALS.includes(b) || DEB[b] === g(b).rashi || [6, 8, 12].includes((g(b).rashi - L + 12) % 12 + 1))) w.push('পাপ/নীচ/৬-৮-১২-স্থের সঙ্গে ইত্থশাল');
    if (P7.some(b => b !== k && MALS.includes(b) && (() => { const y = itthasala(T, k, b); return y && y.isharafa; })())) w.push('পাপের সঙ্গে ঈশরাফ');
    return { s, w };
  }
  // is the graha "śūnya-mārga" (2.41): no good or bad adhikāra and seen by none
  const shunya = (T, k) => { const g = y => T.grahas.find(z => z.key === y); return adhikara(T, k) === 'shunya' && !P7.some(b => b !== k && aspect(g(b).rashi, g(k).rashi) && g(b).rashi !== g(k).rashi); };
  function yogas(T, a, b, ctx = {}) {
    const g = y => T.grahas.find(z => z.key === y), L = T.lagna.rashi, H = k => (g(k).rashi - L + 12) % 12 + 1, out = [];
    const Y = (key, name, pol, phala, src, why) => out.push({ key, name, pol, phala, src: [].concat(src), why: why || '' });
    const IT = (p, q) => { if (p === q) return null; const x = itthasala(T, p, q); return x && x.kind ? x : null; }, IS = (p, q) => { if (p === q) return null; const x = itthasala(T, p, q); return x && x.isharafa ? x : null; };
    const GN = { su: 'রবি', mo: 'চন্দ্র', ma: 'মঙ্গল', me: 'বুধ', ju: 'বৃহস্পতি', ve: 'শুক্র', sa: 'শনি' };
    const hs = P7.map(H);
    if (hs.every(h => [1, 4, 7, 10, 2, 5, 8, 11].includes(h))) Y('ikkavala', 'ইক্কবাল', 1, 'সব গ্রহ কেন্দ্র-পণফরে — রাজ্য ও সুখলাভ।', 'tn 2.3');
    if (hs.every(h => [3, 6, 9, 12].includes(h))) Y('induvara', 'ইন্দুবার', -1, 'সব গ্রহ আপোক্লিমে — শুভ নয়।', 'tn 2.3');
    if (a === b) return out;
    const base = IT(a, b), sep = IS(a, b), mutual = aspect(g(a).rashi, g(b).rashi);
    const weak = k => (ctx.asta && ctx.asta(k)) || DEB[k] === g(k).rashi || g(k).speed < 0 || (() => { const l = LORD[g(k).rashi]; return l !== k && aspect(g(l).rashi, g(k).rashi) === 'shatru' && g(l).rashi !== g(k).rashi; })();
    const pada = k => ['uttama', 'madhyama'].includes(adhikara(T, k));
    if (base) {
      const f = base.fast, kendra = h => [1, 4, 7, 10].includes(h), apok = h => [3, 6, 9, 12].includes(h);
      if (weak(f)) Y('radda', 'রদ্দ', -1, kendra(H(f)) && apok(H(base.slow)) ? 'দুর্বল গ্রহের ইত্থশাল — শুরুতে কিছু হয়, শেষে নষ্ট।' : apok(H(f)) && kendra(H(base.slow)) ? 'দুর্বল গ্রহের ইত্থশাল — শুরুতে বিফল, পরে হয়।' : 'দুর্বল গ্রহের ইত্থশাল ব্যর্থ — কাজ সাধে না।', 'tn 2.47', `${GN[f]} অস্ত/নীচ/শত্রুগৃহে/বক্রী`);
      else { Y('itthasala', 'ইত্থশাল', 1, `${base.kind === 'bhavishya' ? 'ভবিষ্যৎ' : base.kind === 'purna' ? 'পূর্ণ' : 'বর্তমান'} ইত্থশাল — কাজ হয়।`, 'tn 2.4', `${GN[base.fast]}→${GN[base.slow]}`);
        if (pada(base.slow) && !pada(f)) Y('duphali', 'দুফালিকুত্থ', 1, 'মন্দগতি নিজ পদে, শীঘ্রগতি পদহীন কিন্তু দুর্বল নয় — কাজ হয়।', 'tn 2.50'); }
      for (const m of ['ma', 'sa'].filter(m => m !== a && m !== b)) { const lo = Math.min(g(a).deg, g(b).deg), hi = Math.max(g(a).deg, g(b).deg), d = g(m).deg;
        const btw = d > lo && d < hi && [a, b].some(k => ['shatru'].includes(aspect(g(m).rashi, g(k).rashi)));
        const ahead = [a, b].some(k => g(m).rashi === g(k).rashi && d > hi && d - hi < DIPTA[m]);
        if (btw || ahead) Y('manau', `মণঊ (${GN[m]})`, -1, `${GN[m]} মাঝে পড়ে তেজ হরণ করে — কাজের বাধা বা নাশ।`, btw ? 'tn 2.18' : 'tn 2.20', btw ? 'দুই অংশের মাঝে, শত্রুদৃষ্টিতে' : 'একই রাশিতে, দীপ্তাংশের মধ্যে এগিয়ে'); }
      // gairikambūla (2.42–43)
      if (!['mo'].includes(a) && !['mo'].includes(b) && shunya(T, 'mo') && !IT('mo', a) && !IT('mo', b)) {
        const nx = (g('mo').rashi + 1) % 12, h = P7.find(k => k !== 'mo' && g(k).rashi === nx && (LORD[nx] === k || UCCA[k] === nx) && (() => { const y = itthasala(T, 'mo', k); return y && y.kind === 'bhavishya'; })());
        if (h) Y('gairikambula', 'গৈরিকম্বূল', pada(h) ? 1 : -1, pada(h) ? 'অন্যের সাহায্যে কাজ হয়।' : 'পরের গ্রহও পদহীন — অশুভ।', ['tn 2.43', 'tn 2.41'], `শূন্যমার্গী চন্দ্র পরের রাশিতে ${GN[h]}-এর সঙ্গে ইত্থশালে যাবে`); }
    } else if (sep) Y('isharafa', 'ঈশরাফ', MALS.includes(sep.fast) || MALS.includes(sep.slow) ? -1 : 0, MALS.includes(sep.fast) || MALS.includes(sep.slow) ? 'বিচ্ছেদ, পাপজনিত — কাজের নাশ।' : 'বিচ্ছেদ — শুভজনিত বলে নাশ নয় (হিল্লাজের মত)।', 'tn 2.10', `${GN[sep.fast]}←${GN[sep.slow]}`);
    if (!base && !mutual) {
      const lo = Math.min(g(a).deg, g(b).deg), hi = Math.max(g(a).deg, g(b).deg);
      for (const x of P7.filter(k => k !== a && k !== b)) { const d = g(x).deg; if (!(d > lo && d < hi)) continue;
        const fx = Math.abs(g(x).speed) > Math.max(Math.abs(g(a).speed), Math.abs(g(b).speed)), sx = Math.abs(g(x).speed) < Math.min(Math.abs(g(a).speed), Math.abs(g(b).speed));
        if (fx && ((IS(x, a) && IT(x, b)) || (IS(x, b) && IT(x, a)))) Y('nakta', 'নক্ত', 1, `${GN[x]} একজনের তেজ নিয়ে অন্যজনকে দেয় — অন্যের মাধ্যমে কাজ।`, ['tn 2.11', 'tn 2.13']);
        if (sx && IT(a, x) && IT(b, x)) Y('yamaya', 'যমযা', 1, `মন্দগতি ${GN[x]} দুজনের তেজ নেয় — তার (মধ্যস্থের) মাধ্যমে কাজ।`, ['tn 2.14b', 'tn 2.16']); }
      // tambīra (2.52): one of them strong, at the end of its sign, about to meet a graha in the next sign
      for (const k of [a, b]) { const t = P7.find(y => y !== k && g(y).rashi === (g(k).rashi + 1) % 12 && (() => { const z = itthasala(T, k, y); return z && z.kind === 'bhavishya'; })());
        if (t && g(k).deg >= 29 && !weak(k)) Y('tambira', 'তম্বীর', 1, `${GN[k]} পরের রাশিতে গিয়ে ${GN[t]}-কে তেজ দেবে — কাজ হয় (ভবিষ্যৎ ইত্থশালের ভেদ)।`, 'tn 2.52'); }
    }
    // kambūla / khallāsara (2.22, 2.47)
    const kb = base && kambula(T, a, b); if (kb) Y('kambula', 'কম্বূল', ['hina'].includes(kb.mo) ? 0 : 1, `চন্দ্রের সঙ্গে ${kb.name} কম্বূল।`, ['tn 2.22', 'tn 2.23']);
    if (a !== 'mo' && b !== 'mo' && shunya(T, 'mo') && !IT('mo', a) && !IT('mo', b) && g('mo').rashi !== g(a).rashi && g('mo').rashi !== g(b).rashi) Y('khallasara', 'খল্লাসর', -1, 'চন্দ্র শূন্যমার্গে, দুজনের কারও সঙ্গে যোগ নেই — কম্বূলের ফল নষ্ট, শুভ নয়।', ['tn 2.47', 'tn 2.41']);
    // duttha-uttha-davīra (2.51)
    if (weak(a) && weak(b)) { const hlp = P7.find(y => y !== a && y !== b && ['uttama'].includes(adhikara(T, y)) && (IT(a, y) || IT(b, y))), strongN = P7.filter(y => y !== a && y !== b && !weak(y) && pada(y)).length;
      if (hlp && strongN >= 2) Y('davira', 'দুত্থোত্থদবীর', 1, `দুজনেই দুর্বল, কিন্তু স্বগৃহ/উচ্চস্থ ${GN[hlp]}-এর সঙ্গে ইত্থশাল আর অন্য দুই গ্রহ বলী — অন্যের সাহায্যে কাজ।`, 'tn 2.51'); }
    // kuttha / durapha (2.53–2.60): the marks of strength and weakness, counted
    for (const [k, who] of ctx.onlyB ? [[b, ctx.bName || 'কার্যেশ']] : [[a, 'লগ্নেশ'], [b, 'কার্যেশ']]) { const m = marks(T, k, ctx);
      if (m.s.length > m.w.length) Y('kuttha', `কুত্থ (${who})`, 1, `${GN[k]} বলী — যত বল তত ফল।`, ['tn 2.53b', 'tn 2.56'], `বল: ${m.s.join(', ')}${m.w.length ? `; দুর্বলতা: ${m.w.join(', ')}` : ''}`);
      else if (m.w.length > m.s.length) Y('durapha', `দুরফ (${who})`, -1, `${GN[k]} নির্বল — কাজ করতে অক্ষম।`, ['tn 2.57', 'tn 2.58'], `দুর্বলতা: ${m.w.join(', ')}${m.s.length ? `; বল: ${m.s.join(', ')}` : ''}`); }
    return out;
  }
  const api = { yogas, marks, harsha, shunya, HADDA, haddaLord, DIPTA, aspect, itthasala, adhikara, kambula, AN };
  root.Tajika = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
