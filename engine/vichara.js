// Basic judgement data: sign lords, dignity, friendship, aspects, aṣṭakavarga.
// Each rule carries its source verse (src) so the screen can cite it.
(function (root) {
  const G7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'];
  // Laghujātaka 1.8: lords of Meṣa..Mīna
  const LORD = ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'];
  // Laghujātaka 1.21: exaltation sign and degree; 1.22: debilitation = 7th; mūlatrikoṇa signs
  const UCCA = { su: [0, 10], mo: [1, 3], ma: [9, 28], me: [5, 15], ju: [3, 5], ve: [11, 27], sa: [6, 20] };
  const TRIKONA = { su: 4, mo: 1, ma: 0, me: 5, ju: 8, ve: 6, sa: 10 };
  const SRC = {
    lord: { book: 'laghujataka', ch: 1, v: 8 }, ucca: { book: 'laghujataka', ch: 1, v: 21 }, nica: { book: 'laghujataka', ch: 1, v: 22 },
    naisargika: { book: 'laghujataka', ch: 3, v: [2, 3] }, naisargikaAlt: { book: 'laghujataka', ch: 3, v: 1 },
    tatkala: { book: 'laghujataka', ch: 3, v: 3 }, tatkalaRipu: { book: 'laghujataka', ch: 3, v: 4, kshepaka: true },
    panchadha: { book: 'laghujataka', ch: 3, v: 5 }, drishti: { book: 'laghujataka', ch: 2, v: [12, 13] },
    ashtakavarga: { book: 'brihajjataka', ch: 9, v: [1, 7] }, avLagna: { book: 'bphs', ch: 41, v: [68, 71] },
  };

  function dignity(key, lon) {
    if (!UCCA[key]) return [];
    const s = Math.floor(lon / 30), d = lon - 30 * s, out = [];
    const [us, ud] = UCCA[key];
    if (s === us) out.push({ k: 'ucca', deep: Math.abs(d - ud) < 1, src: SRC.ucca });
    if (s === (us + 6) % 12) out.push({ k: 'nica', deep: Math.abs(d - ud) < 1, src: SRC.nica });
    if (s === TRIKONA[key]) out.push({ k: 'trikona', src: SRC.nica });
    if (LORD[s] === key) out.push({ k: 'sva', src: SRC.lord });
    return out;
  }

  // Natural friendship — main view (Laghujātaka 3.2–3.3): F friend, N neutral, E enemy
  const NAT = {
    su: { mo: 'F', ma: 'F', ju: 'F', me: 'N', ve: 'E', sa: 'E' },
    mo: { su: 'F', me: 'F', ma: 'N', ju: 'N', ve: 'N', sa: 'N' },
    ma: { su: 'F', mo: 'F', ju: 'F', ve: 'N', sa: 'N', me: 'E' },
    me: { su: 'F', ve: 'F', ma: 'N', ju: 'N', sa: 'N', mo: 'E' },
    ju: { su: 'F', mo: 'F', ma: 'F', sa: 'N', me: 'E', ve: 'E' },
    ve: { me: 'F', sa: 'F', ma: 'N', ju: 'N', su: 'E', mo: 'E' },
    sa: { me: 'F', ve: 'F', ju: 'N', su: 'E', mo: 'E', ma: 'E' },
  };
  // "according to some" (Laghujātaka 3.1): listed friends, all others enemies
  const NAT_ALT_FRIENDS = { su: ['ju'], mo: ['me', 'ju'], ma: ['me', 've'], me: ['mo', 'ma', 'ju', 've', 'sa'],
    ju: ['su', 'mo', 'me', 've', 'sa'], ve: ['ma', 'me', 'ju', 'sa'], sa: ['me', 'ju', 've'] };
  const natAlt = (a, b) => NAT_ALT_FRIENDS[a].includes(b) ? 'F' : 'E';
  // Temporary: planet in 2, 3, 4, 10, 11, 12 from the other is a friend (Laghujātaka 3.3)
  const tatkala = (signA, signB) => [1, 2, 3, 9, 10, 11].includes((signB - signA + 12) % 12) ? 'F' : 'E';
  // Compound (Laghujātaka 3.5 for the friendly case; the enemy case is its usual counterpart)
  const PANCH = { FF: 'adhimitra', NF: 'mitra', EF: 'sama', FE: 'sama', NE: 'shatru', EE: 'adhishatru' };

  function friendship(grahas) {
    const pos = Object.fromEntries(grahas.map(g => [g.key, g.rashi]));
    const m = {};
    for (const a of G7) { m[a] = {}; for (const b of G7) if (a !== b) {
      const n = NAT[a][b], t = tatkala(pos[a], pos[b]);
      m[a][b] = { nat: n, natAlt: natAlt(a, b), tat: t, panch: PANCH[n + t] };
    } }
    return m;
  }

  // Aspects (Laghujātaka 2.12–2.13): 3/10 ¼, 5/9 ½, 4/8 ¾, 7 full; Saturn full on 3/10, Jupiter on 5/9, Mars on 4/8
  const BASE = { 3: 0.25, 10: 0.25, 5: 0.5, 9: 0.5, 4: 0.75, 8: 0.75, 7: 1 };
  const FULL = { sa: [3, 10], ju: [5, 9], ma: [4, 8] };
  function aspects(grahas) {
    const out = {};
    for (const g of grahas) {
      if (!G7.includes(g.key)) continue;   // the text gives no aspect to Rāhu/Ketu
      out[g.key] = Object.entries(BASE).map(([h, f]) => ({ house: +h, sign: (g.rashi + +h - 1) % 12, f: (FULL[g.key] || []).includes(+h) ? 1 : f }));
    }
    return out;
  }

  // Aṣṭakavarga: benefic places counted from each contributor (su mo ma me ju ve sa la), for each planet and the lagna
  const AV = {
    su: [[1,2,4,7,8,9,10,11],[3,6,10,11],[1,2,4,7,8,9,10,11],[3,5,6,9,10,11,12],[5,6,9,11],[6,7,12],[1,2,4,7,8,9,10,11],[3,4,6,10,11,12]],
    mo: [[3,6,7,8,10,11],[1,3,6,7,10,11],[2,3,5,6,9,10,11],[1,3,4,5,7,8,10,11],[1,4,7,8,10,11,12],[3,4,5,7,9,10,11],[3,5,6,11],[3,6,10,11]],
    ma: [[3,5,6,10,11],[3,6,11],[1,2,4,7,8,10,11],[3,5,6,11],[6,10,11,12],[6,8,11,12],[1,4,7,8,9,10,11],[1,3,6,10,11]],
    me: [[5,6,9,11,12],[2,4,6,8,10,11],[1,2,4,7,8,9,10,11],[1,3,5,6,9,10,11,12],[6,8,11,12],[1,2,3,4,5,8,9,11],[1,2,4,7,8,9,10,11],[1,2,4,6,8,10,11]],
    ju: [[1,2,3,4,7,8,9,10,11],[2,5,7,9,11],[1,2,4,7,8,10,11],[1,2,4,5,6,9,10,11],[1,2,3,4,7,8,10,11],[2,5,6,9,10,11],[3,5,6,12],[1,2,4,5,6,7,9,10,11]],
    ve: [[8,11,12],[1,2,3,4,5,8,9,11,12],[3,5,6,9,11,12],[3,5,6,9,11],[5,8,9,10,11],[1,2,3,4,5,8,9,10,11],[3,4,5,8,9,10,11],[1,2,3,4,5,8,9,11]],
    sa: [[1,2,4,7,8,10,11],[3,6,11],[3,5,6,10,11,12],[6,8,9,10,11,12],[5,6,11,12],[6,11,12],[3,5,6,11],[1,3,4,6,10,11]],
    la: [[3,4,6,10,11,12],[3,6,10,11,12],[1,3,6,10,11],[1,2,4,6,8,10,11],[1,2,4,5,6,7,9,10,11],[1,2,3,4,5,8,9],[1,3,4,6,10,11],[3,6,10,11]],
  };
  function ashtakavarga(grahas, lagnaSign) {
    const pos = Object.fromEntries(grahas.map(g => [g.key, g.rashi])); pos.la = lagnaSign;
    const order = [...G7, 'la'], res = {};
    for (const p of order) {
      const row = Array(12).fill(0);
      AV[p].forEach((places, i) => { for (const h of places) row[(pos[order[i]] + h - 1) % 12]++; });
      res[p] = row;
    }
    res.sarva = Array.from({ length: 12 }, (_, s) => G7.reduce((a, p) => a + res[p][s], 0));   // lagna not included
    return res;
  }

  const V = { G7, LORD, UCCA, TRIKONA, NAT, SRC, AV, dignity, friendship, aspects, ashtakavarga };
  root.Vichara = V;
  if (typeof module !== 'undefined') module.exports = V;
})(typeof window !== 'undefined' ? window : globalThis);
