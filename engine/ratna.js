// Ratna (gems) — v1.3.
//   which gem for which graha .... jp 2.21, phd 2.29, pm 22.29, bhp 12.15, mc 4.10 (all agree)
//   when to wear ................. bhp 12.15: for a graha that is "duṣṭa" (afflicted), purified and worn on the body. The app's
//                                  reading of duṣṭa (prayoga): debilitated, combust, or without strength (bj 20.11, as in sadhana.js)
//   substitutes .................. mc 4.11 (when the gem cannot be had)
//   the day ...................... mc 2.10: nakṣatras for putting on coral, ivory, conch, gold ornaments and new cloth; no riktā
//                                  tithi; not on Saturday, Monday, Tuesday — applied to gems (prayoga)
//   finger, hand, metal, weekday, duration: in none of the app's texts → "pracalita" (current custom, with its differences)
(function (root) {
  const C = () => root.Ctx || (typeof require !== 'undefined' && require('./context.js'));
  const P = () => root.Panchanga || (typeof require !== 'undefined' && require('./panchanga.js'));
  const ORDER = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa', 'ra', 'ke'];
  const GEM = {
    bn: { su: 'মাণিক্য (চুনি)', mo: 'মুক্তা', ma: 'প্রবাল', me: 'মরকত (পান্না)', ju: 'পুষ্পরাগ (পোখরাজ)', ve: 'বজ্র (হীরা)', sa: 'নীল (নীলা)', ra: 'গোমেদ', ke: 'বৈদূর্য' },
    hi: { su: 'माणिक्य', mo: 'मुक्ता (मोती)', ma: 'प्रवाल (मूँगा)', me: 'मरकत (पन्ना)', ju: 'पुष्पराग (पुखराज)', ve: 'वज्र (हीरा)', sa: 'नील (नीलम)', ra: 'गोमेद', ke: 'वैदूर्य (लहसुनिया)' },
    en: { su: 'Ruby (māṇikya)', mo: 'Pearl (muktā)', ma: 'Red coral (pravāla)', me: 'Emerald (marakata)', ju: 'Yellow sapphire (puṣparāga)', ve: 'Diamond (vajra)', sa: 'Blue sapphire (nīla)', ra: 'Hessonite (gomeda)', ke: "Cat's eye (vaidūrya)" },
  };
  // mc 4.11
  const SUB = {
    bn: { su: 'প্রবাল', mo: 'রুপো', ma: 'প্রবাল', me: 'সোনা', ju: 'মুক্তা', ve: 'রুপো', sa: 'লোহা', ra: 'লাজাবর্ত', ke: 'লাজাবর্ত' },
    hi: { su: 'प्रवाल', mo: 'चाँदी', ma: 'प्रवाल', me: 'सोना', ju: 'मोती', ve: 'चाँदी', sa: 'लोहा', ra: 'लाजावर्त', ke: 'लाजावर्त' },
    en: { su: 'Coral', mo: 'Silver', ma: 'Coral', me: 'Gold', ju: 'Pearl', ve: 'Silver', sa: 'Iron', ra: 'Lājāvarta (lapis)', ke: 'Lājāvarta (lapis)' },
  };
  // current custom — not in the texts; differences are said in the UI
  const CUSTOM = {
    finger: { su: 'ring', mo: 'little', ma: 'ring', me: 'little', ju: 'index', ve: 'middle', sa: 'middle', ra: 'middle', ke: 'middle' },
    metal: { su: 'gold', mo: 'silver', ma: 'gold', me: 'gold', ju: 'gold', ve: 'silver', sa: 'panca', ra: 'panca', ke: 'panca' },
    vara: { su: 0, mo: 1, ma: 2, me: 3, ju: 4, ve: 5, sa: 6, ra: 6, ke: 2 },
  };
  const SRC = { gem: ['jp 2.21', 'phd 2.29', 'pm 22.29', 'bhp 12.15'], when: ['bhp 12.15'], sub: ['mc 4.10-11'], day: ['mc 2.10'] };

  // the grahas whose gem the native may wear (bhp 12.15, the app's reading of duṣṭa)
  function forNative(ch) {
    const c = C().context(ch), out = [];
    for (const k of ORDER.slice(0, 7)) {
      const why = [], d = c.dig(k);
      if (d.nica) why.push('nica');
      if (k !== 'su' && c.asta(k)) why.push('asta');
      const s = c.strength(k); if (s !== null && s <= 0.125) why.push('weak');
      if (why.length) out.push({ k, why });
    }
    return out;
  }
  // mc 2.10 — the wearing days within n days from jd (checked at 7:00 local)
  const DAYNK = [26, 3, 11, 20, 25, 0, 12, 13, 14, 15, 16, 22, 7, 6];
  const SADHAVA_NO = [3, 11, 20, 25, 6, 7];   // dhruva, punarvasu, puṣya: not for a married woman (mc 2.10)
  function days(ch, jd, n, opts = {}) {
    const out = [], off = ch.tz.offset, place = opts.place || ch.input.place;
    const loc0 = Math.floor(jd + off / 1440 - 0.5) + 0.5;   // local midnight (as a UT JD shifted)
    for (let i = 0; i < n; i++) {
      const t = loc0 + i + 7 / 24 - off / 1440, p = P().at(ch, t, place, off);
      const rikta = [3, 8, 13].includes(p.tithi.i % 15);
      if (!DAYNK.includes(p.nak.i) || rikta || [1, 2, 6].includes(p.vara.i)) continue;
      out.push({ jd: t, vara: p.vara.i, nak: p.nak.i, tithi: p.tithi.i, sadhavaNo: SADHAVA_NO.includes(p.nak.i) });
    }
    return out;
  }
  const Ratna = { GEM, SUB, CUSTOM, SRC, ORDER, forNative, days };
  root.Ratna = Ratna;
  if (typeof module !== 'undefined') module.exports = Ratna;
})(typeof window !== 'undefined' ? window : globalThis);
