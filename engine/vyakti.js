// The native's own grahas for a given day — what makes one person's sādhanā differ from another's, and one day from
// the next. Nothing here is shown as a judgement; the screen shows only what to do.
//   natal need (fixed): weak by BJ 20.11's measure, debilitated, combust, in an enemy's sign, in the 6th/8th/12th,
//     joined or aspected by a malefic; the lagna lord counts double (bhp 12.1: grahas giving poor results are pleased by
//     worship, gifts and japa — the app's application of it)
//   daśā (changes over months, weeks, days, hours): mahā, antara, pratyantara, sūkṣma, prāṇa lords (phd 26.49)
//   gochara (changes daily for the Moon): an unfavourable transit from the janma rāśi (bs 103, mc 4.6)
//   tārā (changes daily): the day's nakṣatra counted from the janma nakṣatra, with mc 4.13's gift for the hard tārās
(function (root) {
  'use strict';
  const need = (n, f) => root[n] || (typeof require !== 'undefined' && require(f));
  const C = () => need('Ctx', './context.js'), T = () => need('Transit', './transit.js'), D5 = () => (need('Day', './day.js') || {}).Dasha5 || root.Dasha5;
  const ORDER = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa', 'ra', 'ke'];

  function natal(ch) {
    const c = C().context(ch), out = {};
    for (const k of ORDER) {
      let s = 0; const tags = [];
      if (k !== 'ra' && k !== 'ke') {
        const st = c.strength(k), d = c.dig(k) || {};
        if (st !== null && st !== undefined) { if (st <= 0.125) s += 3; else if (st <= 0.25) s += 2; else if (st <= 0.375) s += 1; }
        if (d.nica) s += 3; if (d.enemy) s += 1; if (c.asta(k)) s += 2;
      }
      if ([6, 8, 12].includes(c.H(k))) s += 2;
      const mal = c.P7.filter(x => x !== k && c.malefic(x) && (c.conj ? c.conj(k, x) : false));
      if (mal.length) s += 1;
      if ((k === 'mo' || k === 'su') && ['ra', 'ke'].some(x => c.H(x) === c.H(k))) s += 2;
      if (k === c.lordOf(1)) s *= 2;
      if (s) tags.push('natal');
      out[k] = { s, tags };
    }
    return out;
  }

  // the tārā of the day (mc 4.12) and its gift (mc 4.13): janma/anujanma/trijanma → a vegetable, vipat → jaggery,
  // pratyari → salt, vadha (naidhana) → sesame with gold
  const GIFT = { 0: 'shaka', 2: 'guda', 4: 'lavana', 6: 'tila_svarna' };
  function tara(janmaNak, dayNak) {
    const n = (dayNak - janmaNak + 27) % 27, t = n % 9;
    return { n, tara: t, round: Math.floor(n / 9), gift: GIFT[t] || null, src: ['mc 4.12', 'mc 4.13'] };
  }

  function plan(ch, jd, dayNak) {
    const nat = natal(ch), score = {}, tags = {};
    for (const k of ORDER) { score[k] = nat[k].s; tags[k] = nat[k].tags.slice(); }
    const chain = D5() ? D5().chain(ch, jd) : [], W = [5, 4, 3, 2, 1.5], LV = ['maha', 'antara', 'pratyantara', 'sukshma', 'prana'];
    chain.forEach((x, i) => { score[x.lord] += W[i]; tags[x.lord].push(LV[i]); });
    let tr = [];
    try { tr = T().today(ch, jd) || []; } catch (e) { tr = []; }
    for (const t of tr) if (!t.good) { score[t.k] += 2.5; tags[t.k].push('gochara'); }
    const ranked = ORDER.slice().sort((a, b) => score[b] - score[a] || ORDER.indexOf(a) - ORDER.indexOf(b)).filter(k => score[k] > 0);
    const mo = ch.grahas.find(x => x.key === 'mo');
    return { ranked, score, tags, chain, tara: dayNak === undefined ? null : tara(mo.nak, dayNak), natal: nat };
  }

  const Vyakti = { natal, tara, plan, GIFT };
  root.Vyakti = Vyakti;
  if (typeof module !== 'undefined') module.exports = Vyakti;
})(typeof window !== 'undefined' ? window : globalThis);
