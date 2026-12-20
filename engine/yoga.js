// Named yogas present in a chart — names and definitions only, never their results (the app shows no judgement).
// Āśraya (BJ 12.2) and saṅkhyā (BJ 12.10, only when no other nābhasa yoga is found) among the nābhasa yogas;
// sunaphā, anaphā, durudharā (BJ 13.3); gajakesarī (BPHS 19.1); the five mahāpuruṣas (Bṛhatsaṃhitā 68.1–2).
// Kemadruma is a definition of absence with a harsh name — the app leaves it out.
(function (root) {
  'use strict';
  const SEVEN = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'];
  const OWN = { ma: [0, 7], me: [2, 5], ju: [8, 11], ve: [1, 6], sa: [9, 10] }, UCCA = { ma: 9, me: 5, ju: 3, ve: 11, sa: 6 };
  const MP = { ju: 'hamsa', sa: 'shasha', ma: 'rucaka', me: 'bhadra', ve: 'malavya' };
  const SANKHYA = { 7: 'vallaki', 6: 'damini', 5: 'pasha', 4: 'kedara', 3: 'shula', 2: 'yuga', 1: 'gola' };
  function find(ch) {
    const g = k => ch.grahas.find(x => x.key === k), s = k => g(k).rashi, L = ch.lagna.rashi;
    const out = [], add = (k, src, who) => out.push({ k, src, who: who || [] });
    const mod = SEVEN.map(k => s(k) % 3);
    let ashraya = null;
    if (mod.every(m => m === 0)) ashraya = 'rajju'; else if (mod.every(m => m === 1)) ashraya = 'musala'; else if (mod.every(m => m === 2)) ashraya = 'nala';
    if (ashraya) add(ashraya, ['bj 12.2']);
    else { const n = new Set(SEVEN.map(s)).size; add(SANKHYA[n], ['bj 12.10']); }
    const mo = s('mo'), h = k => (s(k) - mo + 12) % 12 + 1, oth = ['ma', 'me', 'ju', 've', 'sa'];
    const in2 = oth.filter(k => h(k) === 2), in12 = oth.filter(k => h(k) === 12);
    if (in2.length && in12.length) add('durudhara', ['bj 13.3'], in2.concat(in12)); else if (in2.length) add('sunapha', ['bj 13.3'], in2); else if (in12.length) add('anapha', ['bj 13.3'], in12);
    if ([1, 4, 7, 10].includes(h('ju'))) add('gajakesari', ['bphs 19.1'], ['ju', 'mo']);
    for (const k of Object.keys(MP)) { const hl = (s(k) - L + 12) % 12 + 1;
      if ([1, 4, 7, 10].includes(hl) && (OWN[k].includes(s(k)) || UCCA[k] === s(k))) add(MP[k], ['bs 68.1', 'bs 68.2'], [k]); }
    return out;
  }
  root.Yoga = { find };
  if (typeof module !== 'undefined') module.exports = root.Yoga;
})(typeof window !== 'undefined' ? window : globalThis);
