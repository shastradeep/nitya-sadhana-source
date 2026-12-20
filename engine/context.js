// Chart context — sign lords, houses, dignity, combustion, benefic/malefic, BJ 20.11 strength, aspects.
// Taken unchanged from Kundali Pathan rules.js (lines 6–90); the judgement rules of that file are not carried over.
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
  const BOOK = { bj: 'bj', lj: 'lj', bphs: 'bphs', bs: 'bs', bhp: 'bhp', bhd: 'bhd', kjp: 'kjp', spa: 'spa', tn: 'tn', tb: 'tb', pbh: 'pbh', pm: 'pm', gpd: 'gpd', jp: 'jp', ukm: 'ukm', gsp: 'gsp', nj: 'nj', gj: 'gj', phd: 'phd', nsj: 'nsj', mm: 'mm', mc: 'mc', ps: 'ps' };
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
  const Ctx = { context, ids, GN, RN, BN, ORD, LN, P7, KENDRA, KONA, TRIKA, UPACAYA, KALA };
  root.Ctx = Ctx;
  if (typeof module !== 'undefined') module.exports = Ctx;
})(typeof window !== 'undefined' ? window : globalThis);
