// Muhūrta reasons in Hindi and English. engine/muhurta.js writes each reason in Bengali; this turns the reasons the
// "good days" page shows into hi / en. A reason it does not know comes back as null, and the page then shows the Bengali
// with a note. Names come from engine/names.js; tests/test_mreason.js checks every reason the engine gives over three years.
const MReason = (() => {
  const NM = () => (typeof Names !== 'undefined' ? Names : require('../../engine/names.js')).N;
  const RL = ['মেষে', 'বৃষে', 'মিথুনে', 'কর্কটে', 'সিংহে', 'কন্যায়', 'তুলায়', 'বৃশ্চিকে', 'ধনুতে', 'মকরে', 'কুম্ভে', 'মীনে'];
  const GK = { 'রবি': 'su', 'সূর্য': 'su', 'চন্দ্র': 'mo', 'মঙ্গল': 'ma', 'বুধ': 'me', 'বৃহস্পতি': 'ju', 'শুক্র': 've', 'শনি': 'sa', 'রাহু': 'ra', 'কেতু': 'ke' };
  const YOGA_BN = ['বিষ্কম্ভ', 'প্রীতি', 'আয়ুষ্মান', 'সৌভাগ্য', 'শোভন', 'অতিগণ্ড', 'সুকর্মা', 'ধৃতি', 'শূল', 'গণ্ড', 'বৃদ্ধি', 'ধ্রুব', 'ব্যাঘাত', 'হর্ষণ', 'বজ্র', 'সিদ্ধি', 'ব্যতীপাত', 'বরীয়ান', 'পরিঘ', 'শিব', 'সিদ্ধ', 'সাধ্য', 'শুভ', 'শুক্ল', 'ব্রহ্ম', 'ইন্দ্র', 'বৈধৃতি'];
  const YOGA = {
    hi: ['विष्कम्भ', 'प्रीति', 'आयुष्मान्', 'सौभाग्य', 'शोभन', 'अतिगण्ड', 'सुकर्मा', 'धृति', 'शूल', 'गण्ड', 'वृद्धि', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतीपात', 'वरीयान्', 'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'इन्द्र', 'वैधृति'],
    en: ['Viṣkambha', 'Prīti', 'Āyuṣmān', 'Saubhāgya', 'Śobhana', 'Atigaṇḍa', 'Sukarmā', 'Dhṛti', 'Śūla', 'Gaṇḍa', 'Vṛddhi', 'Dhruva', 'Vyāghāta', 'Harṣaṇa', 'Vajra', 'Siddhi', 'Vyatīpāta', 'Varīyān', 'Parigha', 'Śiva', 'Siddha', 'Sādhya', 'Śubha', 'Śukla', 'Brahma', 'Indra', 'Vaidhṛti'] };
  const NOW = { 'কুলিক (দিনের ষোড়শাংশ)': ['कुलिक (दिन का सोलहवाँ भाग)', 'Kulika (a sixteenth of the day)'], 'কুলিক (রাত্রি)': ['कुलिक (रात्रि)', 'Kulika (night)'], 'কুলিক': ['कुलिक', 'Kulika'],
    'বারদোষ (অর্ধযাম)': ['वारदोष (अर्धयाम)', 'Vāradoṣa (ardhayāma)'], 'যমঘণ্ট': ['यमघण्ट', 'Yamaghaṇṭa'], 'কাল': ['काल', 'Kāla'], 'কণ্টক': ['कण्टक', 'Kaṇṭaka'],
    'দুর্মুহূর্ত': ['दुर्मुहूर्त', 'Durmuhūrta'], 'দুর্মুহূর্ত (রাত্রি)': ['दुर्मुहूर्त (रात्रि)', 'Durmuhūrta (night)'] };
  const ORD_EN = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const num = s => s.replace(/[০-৯]/g, d => String(d.charCodeAt(0) - 0x09E6));
  const alt = a => a.map(x => x.replace(/[()]/g, '\\$&')).sort((x, y) => y.length - x.length).join('|');

  function tr(t, l) {
    if (l === 'bn' || !t) return t;
    const N = NM(), B = N.bn, L = N[l], e = l === 'en' ? 1 : 0;
    const nak = s => L.nak[B.nak.indexOf(s)], masa = s => L.masa[B.masa.indexOf(s)], ra = s => L.rashi[B.rashi.indexOf(s)];
    const raL = s => L.rashi[RL.indexOf(s)], gr = s => L.graha[GK[s]], vara = s => L.vara[B.vara.indexOf(s)];
    const yoga = s => YOGA[l][YOGA_BN.indexOf(s)];
    const tithi = s => { const m = new RegExp(`^(${alt(B.paksha)}) (${alt(B.tithi)})$`).exec(s);
      if (m) return L.paksha[B.paksha.indexOf(m[1])] + ' ' + L.tithi[B.tithi.indexOf(m[2])];
      const i = B.tithi.indexOf(s); return i >= 0 ? L.tithi[i] : null; };
    const grs = s => s.split(', ').map(gr).join(', ');
    const NK = alt(B.nak), MS = alt(B.masa), RS = alt(B.rashi), RLS = alt(RL), GS = alt(Object.keys(GK)), VS = alt(B.vara), YS = alt(YOGA_BN);
    const TI = `(?:${alt(B.paksha)}) (?:${alt(B.tithi)})|পূর্ণিমা|অমাবস্যা`;
    const houses = s => s.split(', ').map(p => { const m = new RegExp(`^(${GS})( \\(লগ্নেশ\\))? ([০-৯]+)-এ$`).exec(p); if (!m) throw 0;
      const h = num(m[3]); return e ? `${gr(m[1])}${m[2] ? ' (lagna lord)' : ''} in house ${h}` : `${gr(m[1])}${m[2] ? ' (लग्नेश)' : ''} ${h}वें भाव में`; }).join(', ');
    const R = [
      [/^দ্বিপ্রহরের আগে নয়$/, () => ['दोपहर के बाद — यह कर्म दोपहर से पहले होना चाहिए', 'After midday — the rite should be done before midday']],
      [/^বৃহস্পতি সিংহে — গৌড়ে \(বঙ্গে\) সম্পূর্ণ সিংহস্থ গুরু বর্জনীয়$/, () => ['बृहस्पति सिंह में — गौड़ (बंगाल) में पूरा सिंहस्थ गुरु वर्जित', 'Jupiter in Siṃha — in Gauḍa (Bengal) the whole time of Jupiter in Siṃha is avoided']],
      [new RegExp(`^লগ্ন (${RS}) — স্থির নয়, জন্মরাশি/লগ্ন থেকে উপচয়ও নয়$`), m => [`लग्न ${ra(m[1])} — स्थिर राशि नहीं, जन्मराशि/लग्न से उपचय भी नहीं`, `Lagna ${ra(m[1])} — not a fixed sign, nor an upacaya house from the birth sign or lagna`]],
      [/^বিষ্টি \(ভদ্রা\) করণ$/, () => ['विष्टि (भद्रा) करण', 'Viṣṭi (Bhadrā) karaṇa']],
      [new RegExp(`^(${NK}) বিহিত নক্ষত্র নয়$`), m => [`${nak(m[1])} विहित नक्षत्र नहीं`, `${nak(m[1])} is not a prescribed nakṣatra`]],
      [new RegExp(`^(?:অধিক )?(${MS}) মাস বিহিত নয়$`), m => [`${masa(m[1])} मास विहित नहीं`, `${masa(m[1])} is not a prescribed month`]],
      [/^সূর্যের নক্ষত্র থেকে আজকের নক্ষত্র ([০-৯]+)-?তম — শুভকর্মে নয়, উগ্রকর্মে চলে$/, m => [`सूर्य के नक्षत्र से आज का नक्षत्र ${num(m[1])}वाँ — शुभ कार्य में नहीं, उग्र कार्य में चलता है`, `Today's nakṣatra is ${ORD_EN(+num(m[1]))} from the Sun's — fit for fierce work, not for auspicious work`]],
      [/^অধিমাস \(মলমাস\) — এই চান্দ্রমাসে কোনো সংক্রান্তি নেই$/, () => ['अधिक मास (मलमास) — इस चान्द्र मास में कोई संक्रान्ति नहीं', 'Adhika (mala) month — no saṃkrānti falls in this lunar month']],
      [new RegExp(`^এখন (${alt(Object.keys(NOW))})$`), m => [`अभी ${NOW[m[1]][0]}`, `Now ${NOW[m[1]][1]}`]],
      [new RegExp(`^পাপবারে পাপগ্রহের \\((${GS})\\) হোরা$`), m => [`पापवार में पापग्रह (${gr(m[1])}) की होरा`, `Horā of a malefic (${gr(m[1])}) on a malefic's weekday`]],
      [new RegExp(`^(${YS}) যোগ$`), m => [`${yoga(m[1])} योग`, `${yoga(m[1])} yoga`]],
      [new RegExp(`^(${YS}) যোগের প্রথমার্ধ$`), m => [`${yoga(m[1])} योग का पूर्वार्ध`, `First half of ${yoga(m[1])} yoga`]],
      [new RegExp(`^(${YS}) যোগের প্রথম ([০-৯.]+) ঘটী \\(এখন ([০-৯.]+) ঘটী গেছে\\)$`), m => [`${yoga(m[1])} योग की पहली ${num(m[2])} घटी (अभी ${num(m[3])} घटी बीती)`, `First ${num(m[2])} ghaṭī of ${yoga(m[1])} yoga (${num(m[3])} ghaṭī gone now)`]],
      [new RegExp(`^(${VS})$`), m => [`${vara(m[1])} — इस कर्म का वार नहीं`, `${vara(m[1])} — not a weekday for this rite`]],
      [new RegExp(`^(${TI}) — বর্জনীয় তিথি$`), m => [`${tithi(m[1])} — वर्जित तिथि`, `${tithi(m[1])} — a tithi to avoid`]],
      [new RegExp(`^(${TI}) — (রিক্তা/অমাবস্যা|রিক্তা/ষষ্ঠী|রিক্তা/ষষ্ঠী/পর্ব|পর্ব/রিক্তা)$`), m => [`${tithi(m[1])} — ${{ 'রিক্তা/অমাবস্যা': 'रिक्ता/अमावस्या', 'রিক্তা/ষষ্ঠী': 'रिक्ता/षष्ठी', 'রিক্তা/ষষ্ঠী/পর্ব': 'रिक्ता/षष्ठी/पर्व', 'পর্ব/রিক্তা': 'पर्व/रिक्ता' }[m[2]]}`, `${tithi(m[1])} — ${{ 'রিক্তা/অমাবস্যা': 'riktā/amāvasyā', 'রিক্তা/ষষ্ঠী': 'riktā/ṣaṣṭhī', 'রিক্তা/ষষ্ঠী/পর্ব': 'riktā/ṣaṣṭhī/parva', 'পর্ব/রিক্তা': 'parva/riktā' }[m[2]]}`]],
      [/^চন্দ্র ([০-৯]+)-এ$/, m => [`चन्द्र ${num(m[1])}वें भाव में`, `Moon in house ${num(m[1])}`]],
      [new RegExp(`^সূর্য (${RLS}) — বিবাহের সৌর মাস নয় \\(([^)]*)\\)$`), m => [`सूर्य ${raL(m[1])} में — विवाह का सौर मास नहीं (${m[2].split(', ').map(ra).join(', ')})`, `Sun in ${raL(m[1])} — not a solar month for marriage (${m[2].split(', ').map(x => ra(x).split(' (')[0]).join(', ')})`]],
      [new RegExp(`^(${GS}) অস্ত$`), m => [`${gr(m[1])} अस्त`, `${gr(m[1])} is combust`]],
      [new RegExp(`^দশমে ((?:${GS})(?:, (?:${GS}))*)$`), m => [`दशम भाव में ${grs(m[1])}`, `In the 10th house: ${grs(m[1])}`]],
      [/^কৃষ্ণপক্ষ$/, () => ['कृष्णपक्ष', 'Kṛṣṇa pakṣa']],
      [/^শুক্লপক্ষ$/, () => ['शुक्लपक्ष', 'Śukla pakṣa']],
      [new RegExp(`^(${VS}) ও (${NK}) — "মৃত্যুযোগ" নামের দোষ$`), m => [`${vara(m[1])} और ${nak(m[2])} — "मृत्युयोग" नामक दोष`, `${vara(m[1])} with ${nak(m[2])} — the flaw called "mṛtyuyoga"`]],
      [/^কৃষ্ণ ত্রয়োদশী থেকে শুক্ল প্রতিপদ — চার দিন$/, () => ['कृष्ण त्रयोदशी से शुक्ल प्रतिपदा — चार दिन', 'Kṛṣṇa trayodaśī to śukla pratipad — the four days avoided']],
      [new RegExp(`^(${NK}) নক্ষত্রের বিষঘটী$`), m => [`${nak(m[1])} नक्षत्र की विषघटी`, `Viṣaghaṭī of ${nak(m[1])} nakṣatra`]],
      [/^লগ্নবল ([০-৯.]+) বিসওয়া \(২০-এর মধ্যে\) — অশুভ$/, m => [`लग्नबल ${num(m[1])} विसवा (20 में से) — अशुभ`, `Lagna strength ${num(m[1])} viswa (out of 20) — inauspicious`]],
      [new RegExp(`^লগ্ন (${RS}): (.+)$`), m => [`लग्न ${ra(m[1])}: ${houses(m[2])}`, `Lagna ${ra(m[1])}: ${houses(m[2])}`]],
      [new RegExp(`^লগ্ন (${RS})$`), m => [`लग्न ${ra(m[1])} — इस कर्म का लग्न नहीं`, `Lagna ${ra(m[1])} — not a lagna for this rite`]],
      [new RegExp(`^নক্ষত্র-গণ্ডান্ত \\((${NK})-(${NK}) সন্ধির দুই ঘটীর মধ্যে\\)$`), m => [`नक्षत्र-गण्डान्त (${nak(m[1])}-${nak(m[2])} सन्धि से दो घटी के भीतर)`, `Nakṣatra-gaṇḍānta (within two ghaṭī of the ${nak(m[1])}–${nak(m[2])} junction)`]],
      [/^লগ্নের শেষ নবাংশ \(বর্গোত্তম নয়\)$/, () => ['लग्न का अन्तिम नवांश (वर्गोत्तम नहीं)', 'Last navāṃśa of the lagna (not vargottama)']],
      [new RegExp(`^আজ সূর্যের সংক্রান্তি \\((${RS}) রাশিতে প্রবেশ\\)$`), m => [`आज सूर्य की संक्रान्ति (${ra(m[1])} राशि में प्रवेश)`, `Sun's saṃkrānti today (entering ${ra(m[1])})`]],
    ];
    for (const [rx, f] of R) { const m = rx.exec(t); if (!m) continue; try { const o = f(m)[e]; return /undefined|null/.test(o) ? null : o; } catch (_) { return null; } }
    return null;
  }
  return { tr };
})();
if (typeof module !== 'undefined') module.exports = MReason;
