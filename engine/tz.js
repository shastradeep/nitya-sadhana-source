// Historical time zones, fully offline.
// Abroad: the IANA tz database built into the WebView (Intl), which includes past DST rules.
// India before 1956: the IANA record is one line for the whole country, but cities kept
// different clocks (Calcutta time until 1948, Bombay time until 1955, war time 1942–45).
// So for such dates the user may choose the clock the recorded birth time was kept in.
(function (root) {
  const fmtCache = {};
  function fmt(tz) {
    return fmtCache[tz] || (fmtCache[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23',
      year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', era: 'short' }));
  }
  // UTC offset (minutes, may be fractional) of zone tz at the instant ms (UTC epoch ms)
  function offsetAt(tz, ms) {
    const p = {}; for (const x of fmt(tz).formatToParts(new Date(ms))) p[x.type] = x.value;
    let y = +p.year; if (p.era === 'BC' || p.era === 'B') y = 1 - y;
    const d = new Date(0); d.setUTCFullYear(y, p.month - 1, +p.day); d.setUTCHours(+p.hour, +p.minute, +p.second, 0);
    return (d.getTime() - Math.floor(ms / 1000) * 1000) / 60000;
  }
  const wallMs = (y, m, d, h, mi, s) => { const t = new Date(0); t.setUTCFullYear(y, m - 1, d); t.setUTCHours(h, mi, 0, 0); return t.getTime() + s * 1000; };

  // Local wall time in zone tz -> candidates. Returns { offset, ambiguous: [o1,o2] | null, gap: bool }
  function resolve(tz, y, m, d, h, mi, s) {
    const w = wallMs(y, m, d, h, mi, s);
    const probes = new Set([offsetAt(tz, w - 86400000), offsetAt(tz, w), offsetAt(tz, w + 86400000)]);
    const ok = [...probes].filter(o => offsetAt(tz, w - o * 60000) === o).sort((a, b) => b - a);
    if (ok.length === 1) return { offset: ok[0], ambiguous: null, gap: false };
    if (ok.length > 1) return { offset: ok[0], ambiguous: ok, gap: false };  // clocks set back: time occurred twice
    return { offset: offsetAt(tz, w - 86400000), ambiguous: null, gap: true };  // clocks set forward: time never existed; old offset used
  }

  // Clocks used in India before 1956 (minutes east of Greenwich)
  const INDIA_CLOCKS = {
    ist:      { off: 330,           bn: 'ভারতীয় মান সময় (IST, +৫:৩০)' },
    war:      { off: 390,           bn: 'যুদ্ধকালীন সময় (IST+১, +৬:৩০; ১ সেপ্টে ১৯৪২ – ১৫ অক্টো ১৯৪৫)' },
    calcutta: { off: 353 + 20 / 60, bn: 'কলকাতা সময় (+৫:৫৩:২০; কলকাতায় ১৯৪৮ পর্যন্ত চালু)' },
    bombay:   { off: 291,           bn: 'বোম্বাই সময় (+৪:৫১; বোম্বাইয়ে ১৯৫৫ পর্যন্ত চালু)' },
    madras:   { off: 321 + 10 / 60, bn: 'মাদ্রাজ সময় (+৫:২১:১০; রেলের সময়, ১৯০৬-এর আগে)' },
  };

  // place: { lat, lon, tz }  clock: 'auto' | 'lmt' | key of INDIA_CLOCKS | { manual: minutes }
  function birthOffset(place, date, clock = 'auto') {
    const { y, m, d, h, mi, s = 0 } = date;
    if (clock && clock.manual !== undefined) return { offset: +clock.manual, source: 'manual' };
    if (clock === 'lmt') return { offset: place.lon * 4, source: 'lmt' };
    if (INDIA_CLOCKS[clock]) return { offset: INDIA_CLOCKS[clock].off, source: clock };
    const r = resolve(place.tz, y, m, d, h, mi, s);
    const indiaOld = /^Asia\/(Kolkata|Calcutta|Dhaka|Karachi|Colombo|Yangon)$/.test(place.tz) && y < 1956;
    return { ...r, source: 'tzdb', warnIndia: indiaOld };
  }

  const TZ = { offsetAt, resolve, birthOffset, INDIA_CLOCKS };
  root.TZ = TZ;
  if (typeof module !== 'undefined') module.exports = TZ;
})(typeof window !== 'undefined' ? window : globalThis);
