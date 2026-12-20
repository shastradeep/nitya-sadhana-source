// Run-time side of engine/granth.js: which results of Sārāvalī, Horāsāra, Sarvārthacintāmaṇi, Bhāvamañjarī (conditions as
// in the old app's nb4 rules), Bhāvārtharatnākara (engine/brr.js), Gaurījātaka and Jātakālaṅkāra (engine/jatakalankar.js)
// hold for a chart. Each hit → { b: book, cond: {...}, ids: concept ids, src }.
(function (root) {
  'use strict';
  const D = () => root.GRANTH_DATA || require('./granth_data.js');
  function evaluate(ch, c, jd) {
    const { NB, BR, GJ } = D(), out = [], sg = k => c.sign(k), H = k => c.H(k), L = ch.lagna.rashi;
    const moon = ch.grahas.find(g => g.key === 'mo');
    const md = ch.dasha.maha.find(x => x.start <= jd && jd < x.end), ad = md && (md.sub || []).find(x => x.start <= jd && jd < x.end);
    const asp = (a, b) => !['ra', 'ke'].includes(a) && a !== b && c.asp(a, b);
    for (const r of NB.rules) {
      const [key, rng, t] = r; let ok = false, cond = null;
      if (t === 'H') { const [, , , g, hs, ls] = r; ok = hs.includes(H(g)) && (!ls.length || ls.includes(L)); cond = { t, g, h: H(g), lg: ls.length ? L : null }; }
      else if (t === 'S') { const [, , , g, ss] = r; ok = ss.includes(sg(g)); cond = { t, g, s: sg(g) }; }
      else if (t === 'SA') { const [, , , g, ss, by] = r; const w = by.filter(b => asp(b, g)); ok = ss.includes(sg(g)) && w.length > 0; cond = { t, g, s: sg(g), by: w }; }
      else if (t === 'Y') { const [, , , gs, hs, ss] = r; const s0 = sg(gs[0]); ok = gs.every(g => sg(g) === s0) && (!hs.length || hs.includes(H(gs[0]))) && (!ss.length || ss.includes(s0)); cond = { t, gs, s: s0 }; }
      else if (t === 'NK') { ok = r[3].includes(moon.nak); cond = { t, nak: moon.nak }; }
      else if (t === 'LS') { ok = r[3].includes(L); cond = { t, lg: L }; }
      else if (t === 'MD') { const [, , , g, ss, hs] = r; ok = !!md && md.lord === g && (!ss.length || ss.includes(sg(g))) && (!hs.length || hs.includes(H(g))); cond = { t, g }; }
      else if (t === 'AD') { const [, , , a, b] = r; ok = !!(md && ad && md.lord === a && ad.lord === b); cond = { t, g: a, g2: b }; }
      if (!ok) continue;
      const [b, ch0, v0] = key.split('#')[0].split('.');
      out.push({ b, cond, ids: NB.c[key], src: [`${b} ${+ch0}.${+v0}`] });
    }
    if (root.Brr) for (const it of root.Brr.evaluate(ch, c)) if (BR[it.id]) out.push({ b: 'brr', cond: { t: 'BR', c: it.chap }, ids: BR[it.id], src: it.src });
    const hm = k => ((sg(k) - moon.rashi + 12) % 12) + 1;
    for (const k of ['su', 'ma', 'me', 'ju', 've', 'sa']) { const h = hm(k), ids = GJ[k] && GJ[k][h]; if (ids) out.push({ b: 'gj', cond: { t: 'HM', g: k, h }, ids, src: [`gj ${['su', 'ma', 'me', 'ju', 've', 'sa'].indexOf(k) + 1}.${h}`] }); }
    for (const [hs, ids, n] of GJ.ra || []) { const h = hm('ra'); if (hs.includes(h)) out.push({ b: 'gj', cond: { t: 'HM', g: 'ra', h }, ids, src: [`gj 7.${n}`] }); }
    if (root.JatakaAlankara && root.Granth) {
      for (const it of root.JatakaAlankara.evaluate(ch, c)) { if (!(it.pol > 0) || it.sensitive) continue; const ids = root.Granth.extract(it.phala || ''); if (ids.length) out.push({ b: 'jk', cond: null, ids, src: it.src }); }
    }
    return out;
  }
  const GranthEval = { evaluate };
  root.GranthEval = GranthEval;
  if (typeof module !== 'undefined') module.exports = GranthEval;
})(typeof window !== 'undefined' ? window : globalThis);
