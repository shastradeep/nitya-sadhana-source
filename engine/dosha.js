// The native's bodily doṣa from the chart — v1.6.
//   bj 5.23 (= jp 3.76, phd 16.1): the body is like the lord of the lagna's navāṃśa, or like the strongest graha.
//   bj 2.8–11 (with bphs 3.12–19): the prakṛti of each graha — Sun pitta; Moon much vāta and kapha; Mars pitta;
//   Mercury pitta-vāta-kapha; Jupiter kapha; Venus kapha and vāta; Saturn vāta.
// Joining the two verses — the body's prakṛti read from the navāṃśa lord, the strongest graha as the verse's alternative —
// is the app's application (prayoga).
(function (root) {
  const C = () => root.Ctx || (typeof require !== 'undefined' && require('./context.js'));
  const V = () => root.Vichara || (typeof require !== 'undefined' && require('./vichara.js'));
  const PRAK = { su: ['pitta'], mo: ['vata', 'kapha'], ma: ['pitta'], me: ['pitta', 'vata', 'kapha'], ju: ['kapha'], ve: ['kapha', 'vata'], sa: ['vata'] };
  const SRC = ['bj 5.23', 'bj 2.8-11'];
  function evaluate(ch) {
    const c = C().context(ch), L = V().LORD;
    const nav = Math.floor(ch.lagna.lon * 9 / 30) % 12, lord = L[nav];
    const P7 = Object.keys(PRAK), st = k => c.strength(k) || 0;
    const top = Math.max(...P7.map(st)), strong = P7.filter(k => st(k) === top);
    const alt = [...new Set(strong.flatMap(k => PRAK[k]))];
    return { nav, lord, dosha: PRAK[lord], strong, alt, src: SRC };
  }
  const Dosha = { PRAK, SRC, evaluate };
  root.Dosha = Dosha;
  if (typeof module !== 'undefined') module.exports = Dosha;
})(typeof window !== 'undefined' ? window : globalThis);
