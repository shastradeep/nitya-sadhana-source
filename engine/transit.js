// Gochara for priority only — where each graha stands today, counted from the janma-rāśi (the natal Moon's sign),
// and whether that house is favourable by Bṛhatsaṃhitā 103.4. No phala text: the app never shows this to the user;
// it only decides which graha's remedy comes first.
(function (root) {
  const SWE = () => root.SWE || (typeof require !== 'undefined' && require('./swe.js'));
  const norm = x => ((x % 360) + 360) % 360;
  const IPL = { su: 0, mo: 1, me: 2, ve: 3, ma: 4, ju: 5, sa: 6 };
  // Bṛhatsaṃhitā 103.4 (the 11th good for all; Venus bad only in 6, 7, 10) — as in Kundali Pathan gochara.js
  const GOOD = { su: [3, 6, 10, 11], mo: [1, 3, 6, 7, 10, 11], ma: [3, 6, 11], sa: [3, 6, 11], ju: [2, 5, 7, 9, 11],
    me: [2, 4, 6, 8, 10, 11], ve: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    // Rāhu: 3, 6, 11 — Phalasaṅgraha in Bṛhaddaivajñarañjana 32.96 (not in 103.4). Ketu: no verse, not counted.
    ra: [3, 6, 11] };
  const SRC = { ra: 'bdr 32.96' };

  function lonAt(ch, k, jd) {
    if (ch._ayOff === undefined) ch._ayOff = ch.ayanamsa - SWE().ayanamsa(ch.jd, 2 | 65536);
    const ay = SWE().ayanamsa(jd, 2 | 65536) + ch._ayOff;
    if (k === 'ra' || k === 'ke') {
      const n = SWE().calc(jd, ch.opts && ch.opts.node === 'true' ? 11 : 10, 2).lon;
      return norm(n - ay + (k === 'ke' ? 180 : 0));
    }
    return norm(SWE().calc(jd, IPL[k], 2).lon - ay);
  }

  // seven grahas by 103.4, Rāhu by bdr 32.96; Ketu has no verse
  function today(ch, jd) {
    const jr = ch.grahas.find(g => g.key === 'mo').rashi;
    return Object.keys(GOOD).map(k => {
      const sign = Math.floor(lonAt(ch, k, jd) / 30), h = (sign - jr + 12) % 12 + 1;
      return { k, sign, h, good: GOOD[k].includes(h), src: SRC[k] || 'bs 103.4' };
    });
  }

  const Transit = { lonAt, today, GOOD };
  root.Transit = Transit;
  if (typeof module !== 'undefined') module.exports = Transit;
})(typeof window !== 'undefined' ? window : globalThis);
