// How long to keep wearing a gem or a root for a graha, read from the native's own chart: while the graha runs as the
// lord of the mahā-, antar- or pratyantardaśā, until that period ends; else while its transit from the janma rāśi stays
// unfavourable, until the day it turns favourable; else (only weak at birth) for a year, then look again.
// Also: the roots (mūlikā) worn for each graha, with thread, day and manner — gathered from present-day practice.
(function (root) {
  'use strict';
  const need = (n, f) => root[n] || (typeof require !== 'undefined' && require(f));
  const T = () => need('Transit', './transit.js'), D5 = () => root.Dasha5 || (need('Day', './day.js') || {}).Dasha5;

  function until(ch, jd, k) {
    const c5 = D5().chain(ch, jd, 3), LV = ['maha', 'antara', 'pratyantara'];
    for (let i = 0; i < c5.length; i++) if (c5[i].lord === k) return { why: LV[i], end: c5[i].end };
    const bad = t => { const x = (T().today(ch, t) || []).find(y => y.k === k); return x && !x.good; };
    if (bad(jd)) { for (let d = 2; d <= 1200; d += 2) if (!bad(jd + d)) return { why: 'gochara', end: jd + d }; return { why: 'gochara', end: jd + 1200 }; }
    return { why: 'natal', end: jd + 365 };
  }

  // root, the colour of the cloth and thread, the weekday (0 = Sunday)
  const MULA = {
    su: { bn: 'বেলের (বিল্ব) শিকড়', hi: 'बेल (बिल्व) की जड़', en: 'root of bael (bilva)', col: 'red', vara: 0 },
    mo: { bn: 'ক্ষীরিকা (খিরনি) গাছের শিকড়', hi: 'खिरनी की जड़', en: 'root of khirni (Manilkara hexandra)', col: 'white', vara: 1 },
    ma: { bn: 'অনন্তমূলের শিকড়', hi: 'अनन्तमूल की जड़', en: 'root of anantamūl (Indian sarsaparilla)', col: 'red', vara: 2 },
    me: { bn: 'বিধারা (বৃদ্ধদারক) গাছের শিকড়', hi: 'विधारा की जड़', en: 'root of vidhārā (elephant creeper)', col: 'green', vara: 3 },
    ju: { bn: 'কলাগাছের শিকড় (বা হলুদের গাঁট)', hi: 'केले की जड़ (या हल्दी की गाँठ)', en: 'banana root (or a turmeric rhizome)', col: 'yellow', vara: 4 },
    ve: { bn: 'শরপুঙ্খার শিকড়', hi: 'सरपुंखा की जड़', en: 'root of sarpuṅkhā (Tephrosia purpurea)', col: 'white', vara: 5 },
    sa: { bn: 'বিছুটি গাছের শিকড়', hi: 'बिच्छू (बिछुआ) की जड़', en: 'root of bichhu (stinging nettle)', col: 'black', vara: 6 },
    ra: { bn: 'শ্বেতচন্দন গাছের শিকড় (বা নাগরমোথা)', hi: 'सफ़ेद चन्दन की जड़ (या नागरमोथा)', en: 'root of white sandalwood (or nāgarmothā)', col: 'blue', vara: 4 },
    ke: { bn: 'অশ্বগন্ধার শিকড়', hi: 'अश्वगन्धा की जड़', en: 'root of aśvagandhā', col: 'grey', vara: 2 } };

  const Dharana = { until, MULA };
  root.Dharana = Dharana;
  if (typeof module !== 'undefined') module.exports = Dharana;
})(typeof window !== 'undefined' ? window : globalThis);
