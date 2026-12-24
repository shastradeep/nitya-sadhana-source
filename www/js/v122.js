// v1.22 screens: the vrata calendar, ranks and trophies, the pañjikā option in Settings, the gem page's opening summary.
(() => {
  'use strict';
  const A = window.App, { routes, store, esc, t, bnNum, settings, todayKey, pkey, active, boot, chartOf, jdNow, page, RN, NKN, VN, GN, addDays, dayDiff } = A;
  const LANG = () => A.l0();
  const view = document.getElementById('view');
  window.PANJIKA = settings().panjika || 'drik';
  const pad = n => String(n).padStart(2, '0');

  // ---------------- words ----------------
  const W = {
    bn: { menu: { vrata: 'ব্রত ও পূজা', rank: 'র‍্যাঙ্ক ও ট্রফি' },
      pj: { h: 'পঞ্জিকা-মত', drik: 'দৃক্‌সিদ্ধ — আধুনিক গণনা (ডিফল্ট)', vishuddha: 'দৃক্‌সিদ্ধ — বাংলা রীতি (বাংলা তারিখ সামনে)', gupta: 'সূর্যসিদ্ধান্ত — প্রাচীন গণনা', vaishnava: 'বৈষ্ণব (গৌড়ীয়) — হরিভক্তিবিলাস মতে',
        short: { drik: 'দৃক্‌সিদ্ধ', vishuddha: 'দৃক্‌ (বাংলা)', gupta: 'সূর্যসিদ্ধান্ত', vaishnava: 'বৈষ্ণব' },
        vnote: 'বৈষ্ণব মতে গণনা আধুনিক (দৃক্‌), কিন্তু একাদশী হরিভক্তিবিলাসের নিয়মে: অরুণোদয়ে (সূর্যোদয়ের ৯৬ মিনিট আগে) দশমী থাকলে সেই একাদশী "বিদ্ধা", উপবাস পরের দিন। মাসের নাম বিষ্ণুর নামে (বিষ্ণু, মধুসূদন … গোবিন্দ), পূর্ণিমায় মাস শেষ; বছর গৌরাব্দ। মহাদ্বাদশীর বিশেষ নিয়মগুলি অ্যাপে ধরা হয়নি — সেগুলির জন্য মঠ বা মন্দিরের পঞ্জিকা দেখুন।',
        note: 'তিথি, নক্ষত্র, যোগ, করণ, মাস, সংক্রান্তি, ব্রতের দিন ও মুহূর্ত এই মত অনুযায়ী হিসাব হয়; জন্মকুণ্ডলী সব সময় আধুনিক গণনায়। দৃক্‌সিদ্ধ ও তার বাংলা রীতি দুটিই আধুনিক জ্যোতির্বিজ্ঞানের গণনা, তাই তিথির সময় একই থাকে; বাংলা রীতিতে বাংলা তারিখ সামনে থাকে। সূর্যসিদ্ধান্ত-গণনায় তিথি-নক্ষত্রের সময় কয়েক ঘণ্টা আগে-পরে হয়, কখনো ব্রতের দিনও এক দিন সরে যায়। অ্যাপের সূর্যসিদ্ধান্ত-গণনা গ্রন্থের মূল সূত্রে করা; কোনো ছাপা পঞ্জিকার নকল নয়, তাই কোনো পঞ্জিকার সঙ্গে হুবহু না-ও মিলতে পারে।' },
      rk: { h: 'র‍্যাঙ্ক ও ট্রফি', on: 'সাধনার অভ্যাসের র‍্যাঙ্ক ও ট্রফি দেখান', title: 'সাধনার ধাপ', pts: '{n} পুণ্যাঙ্ক', next: 'পরের ধাপ {r} — আর {n}', top: 'সর্বোচ্চ ধাপে পৌঁছেছেন', ladder: 'ধাপের সিঁড়ি', trophies: 'ট্রফি', locked: 'এখনো খোলেনি',
        how: 'কীভাবে এগোবেন', howT: 'আজকের সাধনার প্রতিটি কাজে টিক দিলে ১০, প্রতি ৯ বার জপে ১ (এক মালায় ১২), স্তোত্রপাঠে আরও ৫ পুণ্যাঙ্ক। টানা ৭, ২১, ৪০ ও ১০৮ দিন সাধনা করলে বাড়তি পুণ্যাঙ্ক। এটি কেবল নিজের অভ্যাসের হিসাব — কারও ভক্তির মাপ নয়। সব তথ্য এই ফোনেই থাকে।',
        streak: 'টানা {n} দিন', share: 'ব্যাজ শেয়ার করুন', up: 'নতুন ধাপ খুলেছে!', saveImg: 'ছবিটি চেপে ধরে রাখুন — সেভ বা শেয়ার করা যাবে।', off: 'র‍্যাঙ্ক বন্ধ আছে — সেটিংস থেকে চালু করতে পারেন।', today: 'আজ {n}' } },
    hi: { menu: { vrata: 'व्रत और पूजा', rank: 'रैंक और ट्रॉफ़ी' },
      pj: { h: 'पञ्चाङ्ग-मत', drik: 'दृक्-सिद्ध — आधुनिक गणना (डिफ़ॉल्ट)', vishuddha: 'दृक्-सिद्ध — बंगाल की रीति (बांग्ला तिथि सामने)', gupta: 'सूर्यसिद्धान्त — प्राचीन गणना', vaishnava: 'वैष्णव (गौड़ीय) — हरिभक्तिविलास के अनुसार',
        short: { drik: 'दृक्-सिद्ध', vishuddha: 'दृक् (बंगाल)', gupta: 'सूर्यसिद्धान्त', vaishnava: 'वैष्णव' },
        vnote: 'वैष्णव मत में गणना आधुनिक (दृक्) है, पर एकादशी हरिभक्तिविलास के नियम से: अरुणोदय (सूर्योदय से ९६ मिनट पहले) में दशमी हो तो वह एकादशी "विद्धा" है, उपवास अगले दिन। मासों के नाम विष्णु के नामों पर (विष्णु, मधुसूदन … गोविन्द), पूर्णिमा पर मास समाप्त; वर्ष गौराब्द। महाद्वादशी के विशेष नियम ऐप में नहीं हैं — उनके लिए मठ या मन्दिर का पञ्चाङ्ग देखें।',
        note: 'तिथि, नक्षत्र, योग, करण, मास, संक्रान्ति, व्रत के दिन और मुहूर्त इसी मत से गिने जाते हैं; जन्मकुण्डली सदा आधुनिक गणना से। दृक्-सिद्ध और उसकी बंगाल रीति दोनों आधुनिक खगोल-गणना हैं, इसलिए तिथि का समय एक ही रहता है; बंगाल रीति में बांग्ला तिथि सामने रहती है। सूर्यसिद्धान्त-गणना में तिथि-नक्षत्र का समय कुछ घण्टे आगे-पीछे होता है, कभी व्रत का दिन भी एक दिन खिसकता है। ऐप की सूर्यसिद्धान्त-गणना ग्रन्थ के मूल सूत्रों से है; किसी छपे पञ्चाङ्ग की नकल नहीं, इसलिए किसी पञ्चाङ्ग से हूबहू न भी मिले।' },
      rk: { h: 'रैंक और ट्रॉफ़ी', on: 'साधना के अभ्यास की रैंक और ट्रॉफ़ी दिखाएँ', title: 'साधना की सीढ़ी', pts: '{n} पुण्यांक', next: 'अगली सीढ़ी {r} — और {n}', top: 'सर्वोच्च सीढ़ी पर पहुँच गए', ladder: 'सीढ़ियाँ', trophies: 'ट्रॉफ़ी', locked: 'अभी नहीं खुली',
        how: 'कैसे आगे बढ़ें', howT: 'आज की साधना के हर कार्य पर टिक करने से १०, हर ९ जप पर १ (एक माला पर १२), स्तोत्रपाठ पर और ५ पुण्यांक। लगातार ७, २१, ४० और १०८ दिन साधना पर अतिरिक्त पुण्यांक। यह केवल अपने अभ्यास का हिसाब है — किसी की भक्ति का माप नहीं। सारी जानकारी इसी फ़ोन में रहती है।',
        streak: 'लगातार {n} दिन', share: 'बैज साझा करें', up: 'नई सीढ़ी खुली!', saveImg: 'चित्र को दबाकर रखें — सहेज या साझा कर सकते हैं।', off: 'रैंक बन्द है — सेटिंग्स से चालू कर सकते हैं।', today: 'आज {n}' } },
    en: { menu: { vrata: 'Vratas & pūjās', rank: 'Rank & trophies' },
      pj: { h: 'Pañjikā (almanac)', drik: 'Dṛk-siddha — modern computation (default)', vishuddha: 'Dṛk-siddha — Bengal style (Bengali date first)', gupta: 'Sūryasiddhānta — the old computation', vaishnava: 'Vaiṣṇava (Gauḍīya) — by the Hari-bhakti-vilāsa',
        short: { drik: 'Dṛk-siddha', vishuddha: 'Dṛk (Bengal)', gupta: 'Sūryasiddhānta', vaishnava: 'Vaiṣṇava' },
        vnote: 'The Vaiṣṇava option computes in the modern (dṛk) way, but ekādaśī follows the Hari-bhakti-vilāsa: if daśamī is present at aruṇodaya (96 minutes before sunrise) that ekādaśī is "viddha" and the fast moves to the next day. Months bear Viṣṇu\'s names (Viṣṇu, Madhusūdana … Govinda) and end at the full moon; years are Gaurābda. The special mahādvādaśī rules are not applied — for those, see your maṭha\'s or temple\'s calendar.',
        note: 'Tithi, nakṣatra, yoga, karaṇa, month, saṃkrānti, vrata days and muhūrtas follow this choice; the birth chart always uses modern computation. Dṛk-siddha and its Bengal style are both modern astronomy, so tithi times agree; the Bengal style puts the Bengali date first. Under the Sūryasiddhānta, tithi and nakṣatra times shift by some hours, and a vrata day can move by a day. The app computes the Sūryasiddhānta from the text\'s own formulas; it copies no printed almanac, so it may not match any almanac exactly.' },
      rk: { h: 'Rank & trophies', on: 'Show ranks and trophies for the sādhanā habit', title: 'Steps of sādhanā', pts: '{n} puṇya points', next: 'Next: {r} — {n} to go', top: 'You have reached the highest step', ladder: 'The ladder', trophies: 'Trophies', locked: 'Not yet opened',
        how: 'How to rise', howT: 'Each task ticked in today\'s sādhanā gives 10, every 9 japa give 1 (12 a mālā), a stotra reading 5 more. Keeping sādhanā 7, 21, 40 and 108 days running adds a bonus. It counts only your own habit — never anyone\'s devotion. Everything stays on this phone.',
        streak: '{n} days running', share: 'Share the badge', up: 'A new step opened!', saveImg: 'Press and hold the picture to save or share it.', off: 'Ranks are off — turn them on in Settings.', today: 'today {n}' } },
  };
  const W3 = {
    bn: { parana: 'পারণ (উপবাস ভাঙা)', paranaT: '{d}, {a} – {b}', remind: 'ব্রত-পূজার আগের দিন সন্ধ্যায় মনে করান (একাদশীতে পারণের সময়ও)', tom: 'কাল {n}', paranaN: 'পারণের সময় শুরু', paranaB: 'এখন উপবাস ভাঙতে পারেন — {a} থেকে {b}-এর মধ্যে।', fast: 'উপবাস', share: 'আজকের পঞ্জিকা শেয়ার করুন', shareT: 'আজকের পঞ্জিকা — নিত্য সাধনা অ্যাপ: ', vrataH: 'আজকের ব্রত-পূজা', menuMasa: 'মাসের পঞ্জিকা', wk: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'], pk: ['শু', 'কৃ'], list: 'এই মাসের ব্রত-পূজা', tap: 'যে কোনো দিনে চাপলে সেই দিনের পুরো পঞ্চাঙ্গ খুলবে।' },
    hi: { parana: 'पारण (उपवास खोलना)', paranaT: '{d}, {a} – {b}', remind: 'व्रत-पूजा से पहले की शाम याद दिलाएँ (एकादशी पर पारण का समय भी)', tom: 'कल {n}', paranaN: 'पारण का समय आरम्भ', paranaB: 'अब उपवास खोल सकते हैं — {a} से {b} के बीच।', fast: 'उपवास', share: 'आज का पञ्चाङ्ग साझा करें', shareT: 'आज का पञ्चाङ्ग — नित्य साधना ऐप: ', vrataH: 'आज के व्रत-पूजा', menuMasa: 'मास का पञ्चाङ्ग', wk: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'], pk: ['शु', 'कृ'], list: 'इस मास के व्रत-पूजा', tap: 'किसी भी दिन पर दबाने से उस दिन का पूरा पञ्चाङ्ग खुलेगा।' },
    en: { parana: 'Pāraṇa (breaking the fast)', paranaT: '{d}, {a} – {b}', remind: 'Remind me the evening before a vrata or pūjā (and the pāraṇa time after an ekādaśī)', tom: 'Tomorrow: {n}', paranaN: 'Pāraṇa time begins', paranaB: 'You may break the fast now — between {a} and {b}.', fast: 'Fast', share: 'Share today\'s pañjikā', shareT: 'Today\'s pañjikā — Nitya Sadhana app: ', vrataH: 'Today\'s vrata and pūjā', menuMasa: 'Month pañjikā', wk: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], pk: ['Ś', 'K'], list: 'Vratas and pūjās this month', tap: 'Tap any day to open its full pañcāṅga.' } };
  const Z3 = () => W3[LANG()] || W3.bn;
  const W4 = {
    bn: { full: 'পূর্ণ', part: 'খণ্ড', gtimes: 'স্পর্শ {a} · মধ্য {m} · মোক্ষ {b}', gseen: 'এখান থেকে দেখা যাবে {a} – {b}', gmag: 'গ্রাস {p}%',
      menu: 'শুভ দিনের তালিকা', kinds: { 'vivaha@mc': 'বিবাহ', 'pravesha@mc': 'গৃহপ্রবেশ', 'anna@mc': 'অন্নপ্রাশন' }, pure: 'শুদ্ধ দিন', nearH: 'একটি বাধা ছাড়া শুভ', none: 'এই মাসে শুদ্ধ দিন মেলেনি।', calc: 'হিসাব চলছে… {n}/{N}',
      sub: 'মুহূর্তচিন্তামণির নিয়মে, আপনার প্রোফাইলের স্থান ধরে, সবার জন্য সাধারণ দিন। বর-কনে বা শিশুর জন্মরাশি-নক্ষত্র মিলিয়ে নিজের দিন দেখতে "মুহূর্ত" পাতা ব্যবহার করুন। শাস্ত্রের সব শর্ত মানায় ছাপা পঞ্জিকার চেয়ে দিন কম আসতে পারে।',
      lockH: 'আরও মাস দেখুন', lockN: 'সামনের ৩ মাস সবার জন্য খোলা। একটা ছোট ভিডিও বিজ্ঞাপন দেখলে পরের ৯ মাস ৩০ মিনিটের জন্য খুলে যাবে।', lockB: '▶ ভিডিও দেখে খুলুন', notDone: 'ভিডিও পুরো না দেখায় খোলেনি — আবার চেষ্টা করুন।', lag: 'লগ্ন',
      week: 'এই সপ্তাহ', weekT: '{t}টি কাজ · {j} জপ · {d} দিন সাধনা', ahead: 'সামনের ৭ দিন', weekN: 'সপ্তাহের সারাংশ', weekB: 'এই সপ্তাহে {t}টি কাজ, {j} জপ। সামনে: {v}', nothing: 'বিশেষ ব্রত নেই' },
    hi: { full: 'पूर्ण', part: 'खण्ड', gtimes: 'स्पर्श {a} · मध्य {m} · मोक्ष {b}', gseen: 'यहाँ से दिखेगा {a} – {b}', gmag: 'ग्रास {p}%',
      menu: 'शुभ दिनों की सूची', kinds: { 'vivaha@mc': 'विवाह', 'pravesha@mc': 'गृहप्रवेश', 'anna@mc': 'अन्नप्राशन' }, pure: 'शुद्ध दिन', nearH: 'एक बाधा के सिवा शुभ', none: 'इस मास शुद्ध दिन नहीं मिला।', calc: 'गणना चल रही है… {n}/{N}',
      sub: 'मुहूर्तचिन्तामणि के नियमों से, आपकी प्रोफ़ाइल के स्थान पर, सबके लिए सामान्य दिन। वर-वधू या शिशु की जन्मराशि-नक्षत्र मिलाकर अपना दिन देखने के लिए "मुहूर्त" पृष्ठ देखें। शास्त्र की सब शर्तें मानने से छपे पञ्चाङ्ग से कम दिन आ सकते हैं।',
      lockH: 'और मास देखें', lockN: 'आगे के ३ मास सबके लिए खुले हैं। एक छोटा वीडियो विज्ञापन देखने पर अगले ९ मास ३० मिनट के लिए खुल जाएँगे।', lockB: '▶ वीडियो देखकर खोलें', notDone: 'वीडियो पूरा न देखने से नहीं खुला — फिर प्रयास करें।', lag: 'लग्न',
      week: 'यह सप्ताह', weekT: '{t} कार्य · {j} जप · {d} दिन साधना', ahead: 'आगे के ७ दिन', weekN: 'सप्ताह का सार', weekB: 'इस सप्ताह {t} कार्य, {j} जप। आगे: {v}', nothing: 'कोई विशेष व्रत नहीं' },
    en: { full: 'Total', part: 'Partial', gtimes: 'begins {a} · greatest {m} · ends {b}', gseen: 'seen from here {a} – {b}', gmag: '{p}% covered',
      menu: 'Good days', kinds: { 'vivaha@mc': 'Marriage', 'pravesha@mc': 'Entering a home', 'anna@mc': 'Annaprāśana' }, pure: 'Clear days', nearH: 'Good but for one obstacle', none: 'No clear day this month.', calc: 'Computing… {n}/{N}',
      sub: 'By the Muhūrtacintāmaṇi, for your profile\'s place: general days for everyone. To match the couple\'s or the child\'s own rāśi and nakṣatra, use the Muhūrta page. Keeping every condition of the śāstra, fewer days may appear than in printed almanacs.',
      lockH: 'See more months', lockN: 'The next 3 months are open to all. Watch a short video ad to open the 9 after them for 30 minutes.', lockB: '▶ Watch to open', notDone: 'The video was not watched to the end — try again.', lag: 'lagna',
      week: 'This week', weekT: '{t} tasks · {j} japa · {d} days of sādhanā', ahead: 'The next 7 days', weekN: 'The week in short', weekB: 'This week {t} tasks, {j} japa. Ahead: {v}', nothing: 'no special vrata' } };
  const Z4 = () => W4[LANG()] || W4.bn;
  // a rewarded video the user asked for; nobody is kept out when no video can be had (offline, none ready, a browser)
  function REWARD(onUnlock, onMiss) {
    const br = window.SadhanaAndroid; if (!br || !br.rewarded) { onUnlock(); return; }
    let done = false, tm = null; const fin = ok => { if (done) return; done = true; clearTimeout(tm); window.__reward = null; ok ? onUnlock() : onMiss && onMiss(); };
    window.__reward = earned => fin(!!earned);
    const r = br.rewarded(); if (r === 'none') fin(true); else tm = setTimeout(() => fin(true), 120000);
  }
  const PLAY = 'https://play.google.com/store/apps/details?id=in.shastradeep.nityasadhana';
  // share a canvas: the app's own share sheet (Android), the browser's, or the picture shown to long-press
  async function shareCanvas(c, text, holder, hint) {
    const url = c.toDataURL('image/png'), br = window.SadhanaAndroid;
    if (br && br.shareImage) { br.shareImage(url, text); return; }
    try { const blob = await new Promise(r => c.toBlob(r, 'image/png')), file = new File([blob], 'nitya-sadhana.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); return; } } catch (e) { /* fall back to the picture */ }
    if (holder) holder.innerHTML = `<img src="${url}" alt="" style="width:100%;max-width:360px;border-radius:18px;margin-top:10px"><p class="small muted">${hint}</p>`;
  }
  const Z = () => W[LANG()] || W.bn;
  window.V122L = { vrata: () => Z().menu.vrata, rank: () => Z().menu.rank };

  // ---------------- Settings: pañjikā and ranks ----------------
  window.PANJIKA_SETTINGS = (s, radio) => { const z = Z(), cur = s.panjika || 'drik';
    return `<h2>${z.pj.h}</h2>${['drik', 'vishuddha', 'gupta', 'vaishnava'].map(k => radio('panjika', k, z.pj[k], cur === k)).join('')}<p class="small muted">${z.pj.note}</p><p class="small muted">${z.pj.vnote}</p>
      <h2>${z.rk.h}</h2><label><input type="checkbox" name="rank" ${s.rank !== false ? 'checked' : ''} style="display:inline;width:auto"> ${z.rk.on}</label>`; };
  window.RANK_OFF = () => settings().rank === false;
  window.VRATA_REMIND_LABEL = () => Z3().remind;

  // ---------------- pictures ----------------
  const MOTIF = {
    crown: '<circle cx="32" cy="34" r="22" opacity=".35"/><path d="M14 44h36l4-22-11 9-11-15-11 15-11-9z"/><circle cx="32" cy="14" r="2.5"/><path d="M14 50h36"/>',
    flag: '<path d="M20 58V6"/><path d="M20 8l28 8-28 10z"/><path d="M12 58h16"/>',
    kalasha: '<path d="M20 30h24c0 14-4 22-12 22s-12-8-12-22z"/><path d="M24 30q8-4 16 0"/><ellipse cx="32" cy="22" rx="7" ry="6"/><path d="M25 24l-9-6M39 24l9-6M28 18l-6-10M36 18l6-10"/><path d="M22 56h20"/>',
    pillar: '<rect x="24" y="18" width="16" height="34"/><path d="M19 18h26M19 52h26M29 18v34M35 18v34"/><path d="M32 4v8M18 8l5 7M46 8l-5 7M10 18l7 3M54 18l-7 3"/>',
    tree: '<path d="M32 58V30"/><path d="M32 42q-10-2-15 6M32 38q10-2 15 6"/><circle cx="32" cy="20" r="13"/><circle cx="19" cy="27" r="9"/><circle cx="45" cy="27" r="9"/><path d="M17 36v16M47 36v16"/>',
    river: '<path d="M32 4c-7 10 7 16 0 28"/><path d="M6 42q6-5 13 0t13 0 13 0 13 0M6 50q6-5 13 0t13 0 13 0 13 0M6 58q6-5 13 0t13 0 13 0 13 0"/>',
    tulasi: '<path d="M20 42h24l-3 15H23z"/><path d="M32 42V12"/><path d="M32 32q-11-1-13-10q11 0 13 10M32 26q11-1 13-10q-11 0-13 10M32 19q-7-4-7-11q7 2 7 11"/>',
    chariot: '<circle cx="21" cy="48" r="9"/><circle cx="21" cy="48" r="2"/><path d="M21 39v18M12 48h18"/><circle cx="45" cy="48" r="9"/><circle cx="45" cy="48" r="2"/><path d="M45 39v18M36 48h18"/><path d="M12 38h42v-10H12z"/><path d="M16 28l17-18 17 18"/><path d="M33 10V4l7 3-7 3"/>',
    book: '<rect x="8" y="28" width="48" height="9" rx="4.5"/><rect x="8" y="40" width="48" height="9" rx="4.5"/><path d="M32 28v21"/><path d="M32 8q-6 8 0 13q6-5 0-13z"/><path d="M26 24h12"/>',
    swing: '<path d="M8 8h48"/><path d="M18 8v32M46 8v32"/><path d="M13 40h38l-4 8H17z"/><circle cx="27" cy="33" r="3.5"/><circle cx="37" cy="33" r="3.5"/><path d="M8 58q24-6 48 0"/>',
    flute: '<path d="M8 52L52 22" stroke-width="3.6"/><circle cx="19" cy="44.5" r="1.3"/><circle cx="26" cy="39.8" r="1.3"/><circle cx="33" cy="35" r="1.3"/><path d="M42 6q14 4 10 22q-12-6-10-22z"/><circle cx="47" cy="16" r="3.2"/><circle cx="47" cy="16" r="1.2"/>',
    modak: '<path d="M10 54h44"/><path d="M14 54c0-9 4-13 9-15l1-4 1 4c5 2 9 6 9 15"/><path d="M30 54c0-9 4-13 9-15l1-4 1 4c5 2 9 6 9 15"/><path d="M22 36c0-9 4-13 9-15l1-5 1 5c5 2 9 6 9 15"/>',
    tarpan: '<path d="M10 22h24c0 12-4 18-12 18s-12-6-12-18z"/><path d="M34 26l10 4"/><path d="M46 31c2 8 2 16 0 25M42 33c1 8 1 14-1 23"/><path d="M6 58h52"/><path d="M22 22c0-6 3-10 0-14"/>',
    durga: '<path d="M32 56c-10-6-15-14-13-23 7 2 11 9 13 23z M32 56c10-6 15-14 13-23-7 2-11 9-13 23z M32 56c-5-10-5-21 0-29 5 8 5 19 0 29z"/><path d="M18 15q14-11 28 0q-14 11-28 0z"/><circle cx="32" cy="15" r="3.4"/>',
    lotus: '<path d="M32 50c-12-4-19-12-19-21 9 0 15 7 19 21z M32 50c12-4 19-12 19-21-9 0-15 7-19 21z M32 50c-5-10-5-22 0-32 5 10 5 22 0 32z"/><path d="M12 55h40"/><circle cx="20" cy="10" r="3"/><circle cx="44" cy="10" r="3"/><circle cx="32" cy="6" r="3"/>',
    lamp: '<path d="M10 40q22 16 44 0z"/><path d="M50 38l9-5"/><path d="M32 36c-7-8-2-16 0-27 2 11 7 19 0 27z"/><path d="M20 56h24"/>',
    veena: '<circle cx="14" cy="47" r="10"/><circle cx="14" cy="47" r="4"/><circle cx="50" cy="14" r="6"/><path d="M21 40L45 18M18 37L42 15M24 43L48 21"/><path d="M27 31l4 4M32 27l4 4M37 22l4 4"/><path d="M54 8l4-4"/>',
    linga: '<ellipse cx="32" cy="47" rx="22" ry="6"/><path d="M54 47l7 2"/><path d="M22 47V29a10 10 0 0 1 20 0v18"/><path d="M26 31h12M26 35h12M26 39h12"/><path d="M32 17q-8-5-8-12q8 2 8 12zM32 17q8-5 8-12q-8 2-8 12zM32 17V5"/>',
    colors: '<circle cx="22" cy="24" r="9" fill="rgba(255,61,110,.45)"/><circle cx="42" cy="24" r="9" fill="rgba(255,207,107,.45)"/><circle cx="32" cy="40" r="9" fill="rgba(126,246,255,.4)"/><circle cx="13" cy="50" r="3" fill="rgba(183,140,255,.6)"/><circle cx="52" cy="48" r="4" fill="rgba(157,255,176,.5)"/><circle cx="45" cy="58" r="2"/>',
    fullmoon: '<circle cx="32" cy="28" r="19" fill="rgba(255,255,255,.22)"/><circle cx="26" cy="23" r="3"/><circle cx="37" cy="32" r="2.4"/><path d="M6 56q26-9 52 0"/>',
    newmoon: '<circle cx="32" cy="28" r="19" stroke-dasharray="3 4"/><path d="M18 56q14 6 28 0"/><path d="M32 52c-4-4-1-8 0-12 1 4 4 8 0 12z"/>',
    conch: '<path d="M18 52c-6-16 4-34 22-38 10-2 16 5 14 12-2 9-12 10-17 7 7 0 10-5 7-9-5-5-17 2-19 12-1 9 2 14 5 17z"/><path d="M18 52l-5 5M23 54q14 0 21-9"/>',
    hill: '<path d="M4 56l18-30 8 10 10-18 20 38z"/><path d="M36 10v8M30 12h12"/><path d="M14 46q8-4 12 2M38 44q8-4 12 2"/>',
    sun: '<circle cx="32" cy="34" r="9"/><path d="M32 18v-6M32 56v-6M16 34h-6M54 34h-6M21 23l-4-4M43 23l4-4M21 45l-4 4M43 45l4 4"/><path d="M4 58q28-34 56 0" stroke-dasharray="2 3"/>',
  };
  const motif = (k, size = 64) => `<svg class="vimg" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true"><defs><linearGradient id="vg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ef6ff"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#ffcf6b"/></linearGradient></defs><circle cx="32" cy="32" r="31" fill="rgba(255,255,255,.05)" stroke="rgba(255,207,107,.35)" stroke-width=".8"/><g transform="translate(6 6) scale(.8125)" fill="none" stroke="url(#vg)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${MOTIF[k] || MOTIF.lotus}</g></svg>`;

  // ---------------- the vrata calendar ----------------
  const BMONTH = { bn: ['বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র'],
    hi: ['वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्र', 'आश्विन', 'कार्तिक', 'अग्रहायण', 'पौष', 'माघ', 'फाल्गुन', 'चैत्र'],
    en: ['Baiśākh', 'Jyaiṣṭha', 'Āṣāṛh', 'Śrābaṇ', 'Bhādra', 'Āśvin', 'Kārtik', 'Agrahāyaṇ', 'Pauṣ', 'Māgh', 'Phālgun', 'Caitra'] };
  const LMONTH = { bn: ['চৈত্র', 'বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন', 'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন'],
    hi: ['चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद', 'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'],
    en: ['Caitra', 'Vaiśākha', 'Jyeṣṭha', 'Āṣāḍha', 'Śrāvaṇa', 'Bhādrapada', 'Āśvina', 'Kārttika', 'Mārgaśīrṣa', 'Pauṣa', 'Māgha', 'Phālguna'] };
  const VMONTH = { bn: ['বিষ্ণু', 'মধুসূদন', 'ত্রিবিক্রম', 'বামন', 'শ্রীধর', 'হৃষীকেশ', 'পদ্মনাভ', 'দামোদর', 'কেশব', 'নারায়ণ', 'মাধব', 'গোবিন্দ'],
    hi: ['विष्णु', 'मधुसूदन', 'त्रिविक्रम', 'वामन', 'श्रीधर', 'हृषीकेश', 'पद्मनाभ', 'दामोदर', 'केशव', 'नारायण', 'माधव', 'गोविन्द'],
    en: ['Viṣṇu', 'Madhusūdana', 'Trivikrama', 'Vāmana', 'Śrīdhara', 'Hṛṣīkeśa', 'Padmanābha', 'Dāmodara', 'Keśava', 'Nārāyaṇa', 'Mādhava', 'Govinda'] };
  const VREN = { bn: { dol: 'গৌরপূর্ণিমা (দোলযাত্রা)', jhulan: 'ঝুলন পূর্ণিমা — বলরাম পূর্ণিমা' }, hi: { dol: 'गौर पूर्णिमा (दोलयात्रा)', jhulan: 'झूलन पूर्णिमा — बलराम पूर्णिमा' }, en: { dol: 'Gaura Pūrṇimā (Dol Yātrā)', jhulan: 'Jhūlan Pūrṇimā — Balarāma Pūrṇimā' } };
  const ADH = { bn: ' (অধিমাস)', hi: ' (अधिमास)', en: ' (adhika)' };
  const gauraStr = (ch, jd, place, off) => { const g = Vrata.gaura(ch, jd, place, off), l = LANG(), mo = VMONTH[l][g.month] + (g.adhika ? ADH[l] : '');
    return l === 'en' ? `${mo} month, Gaurābda ${g.year}` : l === 'hi' ? `${mo} मास, गौराब्द ${bnNum(String(g.year))}` : `${mo} মাস, গৌরাব্দ ${bnNum(String(g.year))}`; };
  const PAKSHA = { bn: { s: 'শুক্লা', k: 'কৃষ্ণা' }, hi: { s: 'शुक्ल', k: 'कृष्ण' }, en: { s: 'śukla', k: 'kṛṣṇa' } };
  const VT = () => window.VRATA_TEXT[LANG()] || window.VRATA_TEXT.bn;
  const banglaStr = (ch, jd, off) => { const b = Panchanga.bangla(ch, jd, off), l = LANG();
    return l === 'en' ? `${b.day} ${BMONTH.en[b.month]} ${b.year} BS` : bnNum(`${b.day}`) + ' ' + BMONTH[l][b.month] + ' ' + bnNum(`${b.year}`) + (l === 'bn' ? ' বঙ্গাব্দ' : ' बंगाब्द'); };
  const nameOf = (x, ch) => { const v = VT(), l = LANG();
    if (x.k === 'grahan_s' || x.k === 'grahan_c') return `${x.g.total ? Z4().full : Z4().part} ${v.v[x.k][0]}`;
    if (x.k === 'sankranti') { const sk = v.sk;
      if (sk.bySign) return sk.special[x.sign] || sk.name.replace('{s}', RN(x.sign));
      return sk.special[x.ends] || sk.name.replace('{m}', BMONTH.bn[x.ends]); }
    const base = window.PANJIKA === 'vaishnava' && VREN[l][x.k] ? VREN[l][x.k] : v.v[x.k][0];
    // Vaiṣṇava months are pūrṇimānta: the dark fortnight belongs to the next month's name
    const vm = window.PANJIKA === 'vaishnava' ? VMONTH[l][(x.k === 'ekadashi' && x.paksha === 'k') || x.k === 'amavasya' ? (x.masa + 1) % 12 : x.masa] : LMONTH[l][x.masa];
    if (x.k === 'ekadashi') return `${vm} ${PAKSHA[l][x.paksha]} ${base}`;
    if (x.k === 'purnima' || x.k === 'amavasya') return `${vm} ${base}`;
    return base; };
  const MONTHLY = new Set(['ekadashi', 'purnima', 'amavasya', 'sankranti']);   // eclipses stay with the main days
  const localD0 = off => { const o = off / 1440; return Math.floor(jdNow() + 0.5 + o) - 0.5 - o; };
  const cacheList = {};
  function vlist(rec, ch, days = 380) {
    const off = TZ.offsetAt(rec.place.tz, Date.now()), d0 = localD0(off), key = pkey(rec) + '|' + window.PANJIKA + '|' + d0;
    if (!cacheList[key]) cacheList[key] = Vrata.list(ch, rec.place, off, d0, days);
    return { L: cacheList[key], off, d0 };
  }
  const when = (x, d0) => { const v = VT().ui, n = Math.round(x.d0 - d0); return n === 0 ? v.today : n === 1 ? v.tomorrow : v.inDays.replace('{n}', bnNum(n)); };
  const isEk = x => x.k === 'ekadashi' || ['nirjala', 'shayani', 'utthana', 'mokshada'].includes(x.k);
  const paranaOf = (ch, place, off, x) => { try { const p = Vrata.parana(ch, place, off, x); return { ...p, s: Z3().paranaT.replace('{d}', A.dateStr(p.a, off)).replace('{a}', A.clock(p.a, off)).replace('{b}', A.clock(p.b, off)) }; } catch (e) { return null; } };
  const vcard = (x, ch, off, d0, open, place) => { const v = VT(), u = v.ui, tx = v.v[x.k], l = LANG(), n = Math.round(x.d0 - d0);
    const pr = place && isEk(x) ? paranaOf(ch, place, off, x) : null;
    const tm = A.clock(x.at, off);
    const g4 = Z4(), sub = x.g ? `${g4.gtimes.replace('{a}', A.clock(x.g.start, off)).replace('{m}', A.clock(x.g.max, off)).replace('{b}', A.clock(x.g.end, off))} · ${g4.gseen.replace('{a}', A.clock(x.g.seenFrom, off)).replace('{b}', A.clock(x.g.seenTo, off))} · ${g4.gmag.replace('{p}', bnNum(String(Math.min(100, Math.round(x.g.mag * 100)))))}`
      : x.sk ? u.sankrantiAt.replace('{t}', tm) : x.masa === undefined ? u.kala[x.kala] : `${LMONTH[l][x.masa]} · ${u.kala[x.kala]}`;
    return `<details class="card vr${n === 0 ? ' now' : ''}"${open ? ' open' : ''}><summary><div class="vrow">${motif(x.img, 58)}<div class="vmain"><b>${esc(nameOf(x, ch))}</b>
      <div class="small">${A.dateStr(x.d0 + 0.5, off)}${l === 'bn' || window.PANJIKA !== 'drik' ? ` · <span class="muted">${esc(banglaStr(ch, x.d0 + 0.5, off))}</span>` : ''}</div>
      <div class="small muted">${esc(sub)} · <span class="chip">${u.kind[x.kind]}</span> <span class="chip on">${esc(when(x, d0))}</span></div></div></div></summary>
      <dl class="kv small vdl"><dt>${u.what}</dt><dd>${esc(tx[1])}</dd><dt>${u.why}</dt><dd>${esc(tx[2])}</dd>${tx[3] ? `<dt>${u.who}</dt><dd>${esc(tx[3])}</dd>` : ''}${tx[4] ? `<dt>${u.phala}</dt><dd>${esc(tx[4])}</dd>` : ''}${pr ? `<dt>${Z3().parana}</dt><dd><b>${esc(pr.s)}</b></dd>` : ''}</dl></details>`; };

  routes.vrata = async (filter) => {
    const rec = active(); if (!rec) { location.hash = '#/profiles'; return; }
    const u = VT().ui, z = Z();
    page(u.title, `<p class="muted">${t('computing')}</p>`); await boot();
    const ch = chartOf(rec), { L, off, d0 } = vlist(rec, ch), f = filter === 'all' || filter === 'monthly' ? filter : 'main', l = LANG();
    const shown = L.filter(x => f === 'all' ? true : f === 'monthly' ? MONTHLY.has(x.k) : !MONTHLY.has(x.k));
    // group by the Gregorian month of the day
    const groups = []; for (const x of shown) { const d = A.localOf(x.d0 + 0.5, off), key = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
      let g = groups[groups.length - 1]; if (!g || g.key !== key) { g = { key, d, items: [] }; groups.push(g); } g.items.push(x); }
    const MN = { bn: ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'],
      hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितम्बर', 'अक्टूबर', 'नवम्बर', 'दिसम्बर'],
      en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
    const tab = (k, label) => `<a class="btn small${f === k ? ' on' : ' ghost'}" data-rep href="#/vrata/${k}">${label}</a>`;
    page(u.title, `<div class="day"><b>${u.title}</b><div class="small">${u.sub}</div><div class="small muted">${z.pj.h}: ${z.pj.short[window.PANJIKA] || z.pj.short.drik}</div></div>
      <div class="btns">${tab('main', u.main)}${tab('monthly', u.monthly)}${tab('all', u.all)}</div>
      ${groups.map(g => `<h2>${MN[l][g.d.getUTCMonth()]} ${bnNum(String(g.d.getUTCFullYear()))}</h2>${g.items.map((x, i) => vcard(x, ch, off, d0, false, rec.place)).join('')}`).join('')}
      <p class="small muted">${esc(u.note.replace('{p}', z.pj.short[window.PANJIKA] || z.pj.short.drik))} <a href="#/more">${t('more')}</a></p>`);
  };

  // today's vratas on the "today" page (and the Bengali date, and which pañjikā)
  // Bengali (solar) date for the top row of the day's pañcāṅga, as a printed Bengali pañjikā shows it
  window.BANGLA_ROW = (rec, dk) => {
    try { const l = LANG(); if (l !== 'bn' && window.PANJIKA === 'drik') return '';
      const ch = chartOf(rec), off = TZ.offsetAt(rec.place.tz, Date.now()), [y, m, d] = dk.split('-').map(Number), d0 = (Date.UTC(y, m - 1, d) / 86400000 + 2440587.5) - off / 1440;
      return `<dt>${VT().ui.bangla}</dt><dd>${esc(banglaStr(ch, d0 + 0.5, off))}</dd>`; } catch (e) { return ''; }
  };
  window.VRATA_TODAY = (rec, dk) => {
    try {
      const ch = chartOf(rec), off = TZ.offsetAt(rec.place.tz, Date.now()), z = Z(), u = VT().ui, l = LANG();
      const [y, m, d] = dk.split('-').map(Number), o = off / 1440, d0 = (Date.UTC(y, m - 1, d) / 86400000 + 2440587.5) - o;
      const L = Vrata.list(ch, rec.place, off, d0, 1).filter(x => Math.round(x.d0 - d0) === 0);
      const bd = '';
      const gd = window.PANJIKA === 'vaishnava' ? `<div class="small"><b>${l === 'en' ? 'Vaiṣṇava date' : l === 'hi' ? 'वैष्णव तिथि' : 'বৈষ্ণব তারিখ'}:</b> ${esc(gauraStr(ch, d0 + 0.5, rec.place, off))}</div>` : '';
      return `<div class="card small pjcard">${bd}${gd}<div class="muted">${z.pj.h}: ${z.pj.short[window.PANJIKA] || z.pj.short.drik} · <a href="#/more">${t('more')}</a></div></div>
        <div class="vtoday">${L.length ? `<h3>${u.todayCard}</h3>${L.map(x => vcard(x, ch, off, d0, true, rec.place)).join('')}` : ''}</div>
        <p class="btns"><a class="btn small ghost" href="#/vrata">${u.see}</a> <a class="btn small ghost" href="#/masa/${dk.slice(0, 7)}">${Z3().menuMasa}</a> <button type="button" class="btn small" data-pshare="${dk}">📤 ${Z3().share}</button></p><div id="pshareimg"></div>`;
    } catch (e) { return ''; }
  };

  // reminders: the evening before (7 pm) each vrata in the next ten days; for an ekādaśī also when pāraṇa opens
  window.VRATA_EVENTS = (rec, ch, now) => {
    const off = TZ.offsetAt(rec.place.tz, now), d0 = localD0(off), L = Vrata.list(ch, rec.place, off, d0, 15), z = Z3(), u = VT().ui, ev = [], ms = jd => Math.round((jd - 2440587.5) * 86400000);
    const seen = new Set();
    for (const x of L) {
      if (x.d0 > d0 + 11) continue;
      const nm = nameOf(x, ch), at = x.d0 - 5 / 24;          // 19:00 local on the day before
      if (!seen.has(x.d0 + nm)) { seen.add(x.d0 + nm);
        const pr = isEk(x) ? paranaOf(ch, rec.place, off, x) : null;
        ev.push({ t: ms(at), title: z.tom.replace('{n}', nm), body: (x.kind === 'upavasa' ? z.fast + ' · ' : '') + (pr ? `${z.parana}: ${pr.s}` : VT().v[x.k][1]) });
        if (pr) ev.push({ t: ms(pr.a), title: z.paranaN, body: z.paranaB.replace('{a}', A.clock(pr.a, off)).replace('{b}', A.clock(pr.b, off)) }); }
    }
    // Sunday 8 pm: the week in short (this week's habit from the rank ledger, and the coming week's days)
    try { const w = weekStats(rec), loc = new Date(now + off * 60000), sun = (7 - loc.getUTCDay()) % 7, z4 = Z4();
      let sd = sun, at = Date.UTC(loc.getUTCFullYear(), loc.getUTCMonth(), loc.getUTCDate() + sd, 20) - off * 60000;
      if (at < now + 60000) { sd += 7; at += 7 * 86400000; }
      const ahead = L.filter(x => x.d0 > d0 + sd && x.d0 <= d0 + sd + 7 && !['purnima', 'amavasya'].includes(x.k)).map(x => nameOf(x, ch));
      ev.push({ t: at, title: z4.weekN, body: z4.weekB.replace('{t}', bnNum(String(w.t))).replace('{j}', bnNum(String(w.j))).replace('{v}', ahead.length ? [...new Set(ahead)].slice(0, 3).join(', ') : z4.nothing) }); } catch (e) { /* skip the summary */ }
    return ev.filter(e => e.t > now + 60000);
  };

  // today's pañjikā as a picture to share (read from the page, so it is in the reader's language)
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-pshare]'); if (!b) return;
    const z = Z3(), rows = [...view.querySelectorAll('.card dl.kv')].slice(0, 1).flatMap(dl => [...dl.querySelectorAll('dt')].slice(0, 6).map(dt => [dt.textContent.trim(), (dt.nextElementSibling || {}).textContent || '']));
    const extra = [...view.querySelectorAll('.pjcard > div.small')].map(d => d.textContent.trim()).filter(s => s && !/:\s*$/.test(s)).slice(0, 2);
    const vr = [...view.querySelectorAll('.vtoday summary b')].map(x => x.textContent.trim());
    const dk = b.dataset.pshare, [y, m, d] = dk.split('-').map(Number), title = A.dateStr(Date.UTC(y, m - 1, d, 12) / 86400000 + 2440587.5, 0);
    const c = document.createElement('canvas'), W0 = 1080, H0 = 1350; c.width = W0; c.height = H0; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, H0); gr.addColorStop(0, '#b0001c'); gr.addColorStop(1, '#1a0003'); g.fillStyle = gr; g.fillRect(0, 0, W0, H0);
    g.strokeStyle = 'rgba(255,207,107,.7)'; g.lineWidth = 4; g.strokeRect(40, 40, W0 - 80, H0 - 80); g.strokeStyle = 'rgba(126,246,255,.35)'; g.lineWidth = 2; g.strokeRect(56, 56, W0 - 112, H0 - 112);
    const F = (w, px) => `${w} ${px}px "Baloo Da 2","Baloo 2",sans-serif`, fit = (s, max) => { s = String(s); while (g.measureText(s).width > max && s.length > 3) s = s.slice(0, -2) + '…'; return s; };
    g.textAlign = 'center'; g.fillStyle = '#ffe7c0'; g.font = F(700, 44); g.fillText(LANG() === 'en' ? 'Nitya Sadhana' : LANG() === 'hi' ? 'नित्य साधना' : 'নিত্য সাধনা', W0 / 2, 140);
    g.fillStyle = '#fff'; g.font = F(700, 64); g.fillText(fit(title, W0 - 160), W0 / 2, 230);
    g.font = F(400, 36); g.fillStyle = '#ffe7c0'; extra.forEach((s, i) => g.fillText(fit(s, W0 - 160), W0 / 2, 290 + i * 48));
    let yy = 420; g.textAlign = 'left';
    for (const [k, v] of rows) { g.fillStyle = 'rgba(255,231,192,.85)'; g.font = F(600, 38); g.fillText(fit(k, 300), 110, yy); g.fillStyle = '#fff'; g.font = F(500, 40); g.fillText(fit(v.replace(/\s+/g, ' ').trim(), W0 - 480), 400, yy); yy += 74; }
    if (vr.length) { yy += 20; g.textAlign = 'center'; g.fillStyle = '#7ef6ff'; g.font = F(700, 42); g.fillText(fit(z.vrataH + ': ' + vr.join(', '), W0 - 160), W0 / 2, yy); }
    g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.8)'; g.font = F(400, 30); g.fillText('Nitya Sadhana: Astro Remedies — Google Play', W0 / 2, H0 - 100);
    shareCanvas(c, z.shareT + PLAY, view.querySelector('#pshareimg'), Z().rk.saveImg);
  });

  // ---------------- good days for marriage, entering a home, annaprāśana ----------------
  const SH_KEYS = ['vivaha@mc', 'pravesha@mc', 'anna@mc'], shCache = {};
  routes.shubha = async (kArg, ym) => {
    const rec = active(); if (!rec) { location.hash = '#/profiles'; return; }
    const z = Z4(), l = LANG(), key = SH_KEYS.includes(kArg) ? kArg : SH_KEYS[0], pad = n => String(n).padStart(2, '0');
    const nowL = new Date(Date.now() + TZ.offsetAt(rec.place.tz, Date.now()) * 60000), y0 = nowL.getUTCFullYear(), m0 = nowL.getUTCMonth() + 1;
    let [y, m] = /^\d{4}-\d\d$/.test(ym || '') ? ym.split('-').map(Number) : [y0, m0];
    const ahead = (y - y0) * 12 + (m - m0), unlocked = (store.get('shUnlock', 0) || 0) > Date.now();
    page(z.menu, `<p class="muted">${t('computing')}</p>`); await boot();
    const ch = chartOf(rec), off = TZ.offsetAt(rec.place.tz, Date.UTC(y, m - 1, 15)), o = off / 1440, N = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const first = Date.UTC(y, m - 1, 1) / 86400000 + 2440587.5 - o;
    const prev = m === 1 ? `${y - 1}-12` : `${y}-${pad(m - 1)}`, next = m === 12 ? `${y + 1}-01` : `${y}-${pad(m + 1)}`;
    const tabs = SH_KEYS.map(k => `<a class="btn small${k === key ? ' on' : ' ghost'}" data-rep href="#/shubha/${k}/${y}-${pad(m)}">${z.kinds[k]}</a>`).join('');
    const head = `<div class="btns">${tabs}</div><div class="card datebar">${ahead > 0 ? `<a class="btn small ghost" data-rep href="#/shubha/${key}/${prev}">‹</a>` : '<span></span>'}<b>${MN3[l][m - 1]} ${bnNum(String(y))}</b>${ahead < 12 ? `<a class="btn small ghost" data-rep href="#/shubha/${key}/${next}">›</a>` : '<span></span>'}</div>`;
    if (ahead >= 3 && !unlocked) {
      page(z.menu, `${head}<div class="card" style="text-align:center"><b>🔒 ${z.lockH}</b><p class="small">${z.lockN}</p><p class="btns"><button type="button" class="btn" id="unl">${z.lockB}</button></p><p class="small muted" id="unlmsg"></p></div>`);
      view.querySelector('#unl').addEventListener('click', () => REWARD(() => { store.set('shUnlock', Date.now() + 30 * 60000); routes.shubha(key, `${y}-${pad(m)}`); }, () => { view.querySelector('#unlmsg').textContent = z.notDone; }));
      return;
    }
    page(z.menu, `${head}<p class="small muted">${z.sub}</p><div id="shout"><p class="muted small">${z.calc.replace('{n}', bnNum('0')).replace('{N}', bnNum(String(N)))}</p></div>`);
    const out = view.querySelector('#shout'), ck = `${pkey(rec)}|${window.PANJIKA}|${key}|${y}-${m}`, cache = {}, live0 = location.hash;
    const draw = res => {
      const tm = jd => A.clock(jd, off), lg = a => a.map(RN).join(', ');
      const pure = res.filter(r => r.out.length), near = res.filter(r => !r.out.length && r.near);
      out.innerHTML = `<h2>${z.pure}</h2>${pure.length ? pure.map(r => `<a class="card win" style="display:block;text-decoration:none;color:inherit" href="#/dina/${r.dk}"><b>${A.dateStr(r.d0 + 0.5, off)}</b>${(l === 'bn' || window.PANJIKA !== 'drik') ? ` · <span class="small muted">${esc(banglaStr(ch, r.d0 + 0.5, off))}</span>` : ''}${r.out.map(w => `<br>${tm(w.a)} – ${tm(w.b)} · <span class="small">${z.lag}: ${lg(w.lagnas)}</span>`).join('')}</a>`).join('') : `<p class="small">${z.none}</p>`}
        ${near.length ? `<h2>${z.nearH}</h2>${near.some(r => l !== 'bn' && !(typeof MReason !== 'undefined' && MReason.tr(r.near.why[0].t, l))) ? `<p class="small muted">${t('reasonsBn')}</p>` : ''}${near.map(r => `<div class="card win small"><b>${A.dateStr(r.d0 + 0.5, off)}</b> · ${tm(r.near.a)} – ${tm(r.near.b)}<br>${t('why')}: ${esc(A.soft((l !== 'bn' && typeof MReason !== 'undefined' && MReason.tr(r.near.why[0].t, l)) || r.near.why[0].t))} ${A.srcBox(r.near.why[0].src || [])}</div>`).join('')}` : ''}`;
      A.wireSrc();
    };
    if (shCache[ck]) { draw(shCache[ck]); return; }
    const res = []; let i = 0;
    const step = () => { if (location.hash !== live0) return; const t0 = Date.now();
      while (i < N && Date.now() - t0 < 60) { const d0 = first + i, r = Muhurta.scanDay(ch, d0, key, {}, cache);
        const nr = r.near.filter(x => x.n === 1 && x.why && x.why[0]); res.push({ d0, dk: `${y}-${pad(m)}-${pad(i + 1)}`, out: r.out, near: nr[0] || null }); i++; }
      if (i < N) { out.innerHTML = `<p class="muted small">${z.calc.replace('{n}', bnNum(String(i))).replace('{N}', bnNum(String(N)))}</p>`; setTimeout(step, 0); return; }
      shCache[ck] = res; draw(res); };
    setTimeout(step, 0);
  };
  window.V122L.shubha = () => Z4().menu;

  // ---------------- sādhanā by rāśi only (for those without birth time) ----------------
  const W5 = {
    bn: { link: 'জন্মসময় জানা নেই? শুধু রাশি দিয়ে আজকের সাধনা', h: 'রাশি অনুযায়ী আজকের সাধনা', pick: 'আপনার জন্মরাশি (চন্দ্ররাশি) বেছে নিন', place: 'কোথায় আছেন (সূর্যোদয়ের জন্য)', note: 'শুধু রাশি জানা থাকলে কেবল আজকের গোচর থেকে সাধনা বাছা হয় — দশা, জন্মকুণ্ডলীর বল আর ইষ্টদেবতা ধরা যায় না। জন্মতারিখ, সময় আর স্থান দিয়ে প্রোফাইল বানালে সাধনা অনেক বেশি নিজের মতো হয়।', make: 'জন্মতথ্য দিয়ে প্রোফাইল বানান', slots: { morning: 'সকাল', noon: 'দুপুর', evening: 'সন্ধ্যা' }, src: 'উৎস' },
    hi: { link: 'जन्म-समय नहीं पता? केवल राशि से आज की साधना', h: 'राशि के अनुसार आज की साधना', pick: 'अपनी जन्मराशि (चन्द्रराशि) चुनें', place: 'आप कहाँ हैं (सूर्योदय के लिए)', note: 'केवल राशि पता हो तो साधना केवल आज के गोचर से चुनी जाती है — दशा, जन्मकुण्डली का बल और इष्टदेवता नहीं गिने जा सकते। जन्मतिथि, समय और स्थान से प्रोफ़ाइल बनाने पर साधना कहीं अधिक अपनी होती है।', make: 'जन्म-जानकारी से प्रोफ़ाइल बनाएँ', slots: { morning: 'सुबह', noon: 'दोपहर', evening: 'शाम' }, src: 'स्रोत' },
    en: { link: 'No birth time? Today\'s sādhanā by rāśi alone', h: 'Today\'s sādhanā by rāśi', pick: 'Choose your birth rāśi (Moon sign)', place: 'Where you are (for sunrise)', note: 'With only the rāśi, the sādhanā is chosen from today\'s transits alone — no daśā, birth-chart strength or iṣṭa-devatā. A profile with birth date, time and place makes it far more your own.', make: 'Make a profile with birth details', slots: { morning: 'Morning', noon: 'Midday', evening: 'Evening' }, src: 'source' } };
  const Z5 = () => W5[LANG()] || W5.bn;
  window.RASHI_LINK = () => `<p><a class="btn ghost small" href="#/rashi">✨ ${Z5().link}</a></p>`;
  routes.rashi = async (rArg) => {
    const z = Z5(), l = LANG(), saved = store.get('rashiPick', {}), r = rArg !== undefined && /^\d+$/.test(rArg) ? +rArg : saved.r;
    const place = saved.place || { name: 'Kolkata', lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata' };
    page(z.h, `<p class="muted">${t('computing')}</p>`); await boot();
    if (r !== undefined && r !== saved.r) store.set('rashiPick', { ...saved, r });
    const grid = `<p class="small">${z.pick}</p><div class="btns">${Array.from({ length: 12 }, (_, i) => `<a class="btn small${i === r ? ' on' : ' ghost'}" data-rep href="#/rashi/${i}">${RN(i)}</a>`).join('')}</div>
      <label class="small">${z.place} <input id="rq" autocomplete="off" value="${esc(place.name)}"></label><div id="rhits" class="hits"></div>`;
    let body = '';
    if (r !== undefined) {
      const now = Date.now(), off = TZ.offsetAt(place.tz, now), loc = new Date(now + off * 60000);
      const ch = Jyotish.chart({ date: { y: loc.getUTCFullYear(), m: loc.getUTCMonth() + 1, d: loc.getUTCDate(), h: loc.getUTCHours(), mi: loc.getUTCMinutes(), s: 0 }, place });
      const pc = { ...ch, rashiOnly: true, grahas: ch.grahas.map(g => g.key === 'mo' ? { ...g, rashi: r } : g) };
      const res = Sadhana.today(pc, jdNow(), A.R, { place, offset: off, japa: {}, lang: l, I: A.I });
      body = ['morning', 'noon', 'evening'].map(k => (res.tasks[k] || []).length ? `<h2>${z.slots[k]}</h2>${res.tasks[k].map(x => `<div class="card"><div>${esc(x.text)}</div>${x.note ? `<div class="small muted">${esc(x.note)}</div>` : ''}${x.caution ? `<span class="caution">${esc(x.caution)}</span>` : ''}${x.src && x.src.length ? ` ${A.srcBox(x.src)}` : ''}</div>`).join('')}` : '').join('');
    }
    page(z.h, `${grid}${body}<p class="small muted">${z.note}</p><p class="btns"><a class="btn" href="#/edit/new">${z.make}</a></p>`);
    A.wireSrc();
    const q = view.querySelector('#rq'), box = view.querySelector('#rhits'); let tm, found = [];
    q.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(async () => { await Places.load(p => fetch(p).then(x => x.text())); found = Places.search(q.value, [], 6);
      box.innerHTML = found.map((p, i) => `<button type="button" class="hit" data-i="${i}"><b>${esc(p.name)}</b><span>${esc([p.state, p.cc].filter(Boolean).join(', '))}</span></button>`).join(''); }, 250); });
    box.addEventListener('click', e => { const b = e.target.closest('.hit'); if (!b) return; const p = found[+b.dataset.i];
      store.set('rashiPick', { ...store.get('rashiPick', {}), place: { name: p.name, lat: p.lat, lon: p.lon, tz: p.tz } }); routes.rashi(r === undefined ? undefined : String(r)); });
  };
  window.V122L.rashi = () => Z5().h;

  // ---------------- the home-screen widget ----------------
  // the sādhanā page leaves its slots (time, name, first card) for the widget to show the next one
  const origSad = routes.sadhana;
  if (origSad) routes.sadhana = async (...a) => { await origSad(...a);
    try { const dk = /^\d{4}-\d\d-\d\d$/.test(a[0] || '') ? a[0] : todayKey(), all = store.get('wslots', {});
      all[dk] = [...view.querySelectorAll('h2[data-slot]')].map(h => { let n = h.nextElementSibling, first = null, cnt = 0;
        while (n && n.tagName !== 'H2') { if (n.classList && n.classList.contains('card')) { cnt++; if (!first) { const b = n.querySelector('b'); first = b ? b.textContent.trim() : null; } } n = n.nextElementSibling; }
        return { a: +h.dataset.a, b: +h.dataset.b, s: h.textContent.replace(/\s+/g, ' ').trim(), f: first, n: cnt }; });
      Object.keys(all).sort().slice(0, -8).forEach(k => delete all[k]); rawSet('wslots', all); window.WIDGET_SYNC && window.WIDGET_SYNC(); } catch (e) { /* the widget keeps the old */ } };
  window.WIDGET_SYNC = async () => {
    const br = window.SadhanaAndroid, rec = active(); if (!br || !br.setWidget || !rec) return;
    try { await boot();
      const ch = chartOf(rec), l = LANG(), now = Date.now(), off = TZ.offsetAt(rec.place.tz, now), d0 = localD0(off), L = Vrata.list(ch, rec.place, off, d0, 10), ws = store.get('wslots', {}), SI = window.SLOT_INFO;
      const NMS = window.Names, days = [];
      for (let i = 0; i < 7; i++) {
        const dd = d0 + i, loc = new Date((dd + 0.5 - 2440587.5) * 86400000 + off * 60000), dk = `${loc.getUTCFullYear()}-${String(loc.getUTCMonth() + 1).padStart(2, '0')}-${String(loc.getUTCDate()).padStart(2, '0')}`;
        const rise = Panchanga.sunrise(rec.place, off, dd + 0.5).rise, P = Panchanga.at(ch, rise + 1 / 1440, rec.place, off), dn = NMS.day(P, l);
        const vr = L.filter(x => Math.round(x.d0 - dd) === 0).map(x => nameOf(x, ch)), nx = L.find(x => x.d0 > dd);
        const tl = { bn: '{t} পর্যন্ত', hi: '{t} तक', en: 'till {t}' }[l].replace('{t}', A.clock(P.tithi.end, off));
        const date = A.dateStr(dd + 0.5, off) + ((l === 'bn' || window.PANJIKA !== 'drik') ? ' · ' + banglaStr(ch, dd + 0.5, off) : '');
        const line = vr.length ? '✦ ' + vr.join(', ') : nx ? '→ ' + nameOf(nx, ch) + ' · ' + A.dateStr(nx.d0 + 0.5, off).split(',')[0] : NKN(P.nak.i);
        const ms = h => Date.UTC(loc.getUTCFullYear(), loc.getUTCMonth(), loc.getUTCDate(), h) - off * 60000;
        const slots = (ws[dk] && ws[dk].length ? ws[dk] : SI.slots.map(([a, b], j) => ({ a, b, s: `${SI.hh(a, b)} · ${SI.label(j)}`, f: null, n: 0 })))
          .map(x => ({ t: ms(x.a), end: ms(x.b), s: x.f ? `${x.s}: ${x.f}${x.n > 1 ? ` (+${bnNum(String(x.n - 1))})` : ''}` : x.s }));
        days.push({ d: dk, date, tithi: `${dn.tithi} · ${tl}`, line, slots, done: Z3().menuMasa === '' ? '' : (l === 'en' ? 'Today\'s sādhanā is over — see tomorrow\'s' : l === 'hi' ? 'आज की साधना पूरी — कल की देखें' : 'আজকের সাধনা শেষ — কালকেরটা দেখে নিন') });
      }
      br.setWidget(JSON.stringify({ days }));
    } catch (e) { /* next time */ }
  };
  setTimeout(() => window.WIDGET_SYNC(), 6000);

  // ---------------- the month's pañjikā ----------------
  const MN3 = { bn: ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'],
    hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितम्बर', 'अक्टूबर', 'नवम्बर', 'दिसम्बर'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
  routes.masa = async (ym) => {
    const rec = active(); if (!rec) { location.hash = '#/profiles'; return; }
    const z = Z3(), l = LANG(), now = new Date(Date.now() + TZ.offsetAt(rec.place.tz, Date.now()) * 60000);
    let [y, m] = /^\d{4}-\d\d$/.test(ym || '') ? ym.split('-').map(Number) : [now.getUTCFullYear(), now.getUTCMonth() + 1];
    page(z.menuMasa, `<p class="muted">${t('computing')}</p>`); await boot();
    const ch = chartOf(rec), off = TZ.offsetAt(rec.place.tz, Date.UTC(y, m - 1, 15)), o = off / 1440, N = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const first = Date.UTC(y, m - 1, 1) / 86400000 + 2440587.5 - o, L = Vrata.list(ch, rec.place, off, first, N), tk = todayKey();
    const pad = n => String(n).padStart(2, '0'), cells = [], showB = l === 'bn' || window.PANJIKA !== 'drik';
    let bmonths = [];
    for (let i = 0; i < N; i++) {
      const d0 = first + i, rise = Panchanga.sunrise(rec.place, off, d0 + 0.5).rise, ti = Vrata.tithiAt(ch, rise), b = showB ? Panchanga.bangla(ch, d0 + 0.5, off) : null;
      if (b && !bmonths.includes(BMONTH[l][b.month])) bmonths.push(BMONTH[l][b.month]);
      const fest = L.filter(x => Math.round(x.d0 - d0) === 0), key = `${y}-${pad(m)}-${pad(i + 1)}`;
      const tl = ti === 14 ? '🌕' : ti === 29 ? '🌑' : `${z.pk[ti < 15 ? 0 : 1]} ${bnNum(String(ti % 15 + 1))}`;
      cells.push(`<a class="mc${key === tk ? ' today' : ''}${fest.length ? ' fest' : ''}" href="#/dina/${key}"><b>${bnNum(String(i + 1))}</b>${b ? `<span class="bd">${bnNum(String(b.day))}${b.day === 1 ? ' ' + esc(BMONTH[l][b.month]) : ''}</span>` : ''}<span class="ti">${tl}</span>${fest.length ? `<span class="fe">${esc(nameOf(fest[0], ch))}</span>` : ''}</a>`);
    }
    const wd0 = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), prev = m === 1 ? `${y - 1}-12` : `${y}-${pad(m - 1)}`, next = m === 12 ? `${y + 1}-01` : `${y}-${pad(m + 1)}`;
    const by = showB ? Panchanga.bangla(ch, first + 0.5, off).year : null;
    page(z.menuMasa, `<div class="card datebar"><a class="btn small ghost" data-rep href="#/masa/${prev}">‹</a><div style="text-align:center"><b>${MN3[l][m - 1]} ${bnNum(String(y))}</b>${showB ? `<div class="small muted">${esc(bmonths.join(' – '))} ${bnNum(String(by))}</div>` : ''}</div><a class="btn small ghost" data-rep href="#/masa/${next}">›</a></div>
      <div class="mgrid">${z.wk.map(w => `<div class="mh">${w}</div>`).join('')}${'<div></div>'.repeat(wd0)}${cells.join('')}</div>
      <p class="small muted">${z.tap}</p>
      ${L.length ? `<h2>${z.list}</h2>${L.map(x => vcard(x, ch, off, localD0(off), false, rec.place)).join('')}` : ''}`);
  };
  window.V122L.masa = () => Z3().menuMasa;

  // ---------------- ranks and trophies ----------------
  const RANKS = ['akshaya', 'parijata', 'soma', 'syamantaka', 'kaustubha', 'panchajanya', 'kalpataru', 'amrita', 'chintamani'];
  const RN9 = {
    bn: { akshaya: ['অক্ষয়পাত্র', 'সূর্যদেবের দেওয়া পাত্র — যার অন্ন কখনো ফুরোয় না।'], parijata: ['পারিজাত', 'সমুদ্রমন্থনে ওঠা স্বর্গের ফুল।'], soma: ['সোমকলস', 'দেবতাদের সোমরসের পাত্র।'],
      syamantaka: ['স্যমন্তক', 'সূর্যের দেওয়া মণি, যা থেকে রোজ সোনা ঝরত।'], kaustubha: ['কৌস্তুভ', 'বিষ্ণুর বুকে থাকা মণি।'], panchajanya: ['পাঞ্চজন্য', 'শ্রীকৃষ্ণের শঙ্খ।'],
      kalpataru: ['কল্পতরু', 'যে গাছ সব ইচ্ছা পূরণ করে।'], amrita: ['অমৃতকুম্ভ', 'সমুদ্রমন্থনে ওঠা অমৃতের কলস।'], chintamani: ['চিন্তামণি', 'মনে ভাবলেই যা চাওয়া তা দেয় — সর্বোচ্চ ধাপ।'] },
    hi: { akshaya: ['अक्षयपात्र', 'सूर्यदेव का दिया पात्र — जिसका अन्न कभी समाप्त नहीं होता।'], parijata: ['पारिजात', 'समुद्रमन्थन से निकला स्वर्ग का पुष्प।'], soma: ['सोमकलश', 'देवताओं के सोमरस का पात्र।'],
      syamantaka: ['स्यमन्तक', 'सूर्य की दी मणि, जिससे प्रतिदिन सोना झरता था।'], kaustubha: ['कौस्तुभ', 'विष्णु के वक्ष की मणि।'], panchajanya: ['पाञ्चजन्य', 'श्रीकृष्ण का शंख।'],
      kalpataru: ['कल्पतरु', 'सब इच्छाएँ पूरी करने वाला वृक्ष।'], amrita: ['अमृतकुम्भ', 'समुद्रमन्थन से निकला अमृत का कलश।'], chintamani: ['चिन्तामणि', 'मन में सोचते ही इच्छित देने वाली मणि — सर्वोच्च सीढ़ी।'] },
    en: { akshaya: ['Akṣayapātra', 'The Sun\'s gift: a vessel whose food never runs out.'], parijata: ['Pārijāta', 'The heavenly flower that rose from the churning of the ocean.'], soma: ['Somakalaśa', 'The gods\' vessel of soma.'],
      syamantaka: ['Syamantaka', 'The Sun\'s jewel that shed gold every day.'], kaustubha: ['Kaustubha', 'The jewel on Viṣṇu\'s breast.'], panchajanya: ['Pāñcajanya', 'Śrī Kṛṣṇa\'s conch.'],
      kalpataru: ['Kalpataru', 'The tree that grants every wish.'], amrita: ['Amṛtakumbha', 'The pot of nectar from the churning of the ocean.'], chintamani: ['Cintāmaṇi', 'The jewel that gives whatever is thought of — the highest step.'] } };
  const TIER = ['I', 'II', 'III'];
  const RCOL = [['#ffd98a', '#ff9a3d'], ['#ffffff', '#ff9ad5'], ['#c9f2ff', '#b78cff'], ['#ffe27a', '#ff5a3d'], ['#7ef6ff', '#3d7bff'], ['#ffffff', '#ffcf6b'], ['#9dffb0', '#ffcf6b'], ['#ffd98a', '#7ef6ff'], ['#ffffff', '#ff3d6e']];
  const OBJ = {
    akshaya: '<path d="M24 54h52c0 15-12 23-26 23s-26-8-26-23z"/><path d="M30 54q20-12 40 0"/><path d="M40 46v-8M50 44v-14M60 46v-8"/><circle cx="44" cy="58" r="1.6"/><circle cx="52" cy="60" r="1.6"/><circle cx="58" cy="57" r="1.6"/>',
    parijata: [0, 72, 144, 216, 288].map(a => `<ellipse cx="50" cy="34" rx="8" ry="15" transform="rotate(${a} 50 50)"/>`).join('') + '<circle cx="50" cy="50" r="6"/><circle cx="50" cy="50" r="2" fill="#fff"/>',
    soma: '<path d="M34 52h32c0 15-6 24-16 24s-16-9-16-24z"/><path d="M30 52h40"/><path d="M43 52v-6h14v6"/><path d="M60 20a12 12 0 1 1-13 17a9 9 0 1 0 13-17z"/>',
    syamantaka: '<path d="M50 30l17 11v18l-17 11-17-11V41z"/><path d="M33 41h34M50 30v40M33 59l17-7 17 7"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M50 22v-8" transform="rotate(${a} 50 50)"/>`).join(''),
    kaustubha: '<path d="M20 24q30 42 60 0"/><path d="M50 50l11 12-11 15-11-15z"/><path d="M39 62h22"/><circle cx="50" cy="44" r="4"/>',
    panchajanya: '<path d="M30 72c-6-20 6-40 26-44 12-2 18 6 16 14-2 10-14 12-20 8 8 0 12-6 8-10-6-6-20 2-22 14-2 10 2 16 6 20z"/><path d="M30 72l-6 6M36 74q16 0 24-10"/>',
    kalpataru: '<path d="M50 80V46"/><path d="M50 60q-12-2-18 8M50 56q12-2 18 8"/><circle cx="50" cy="34" r="16"/><circle cx="34" cy="42" r="9"/><circle cx="66" cy="42" r="9"/><path d="M44 30l3 4-3 4-3-4zM58 36l3 4-3 4-3-4zM50 22l3 4-3 4-3-4z" fill="#fff"/>',
    amrita: '<path d="M32 50h36c0 17-8 27-18 27s-18-10-18-27z"/><path d="M28 50h44"/><path d="M50 42q-5-9 0-16q5 7 0 16z"/><path d="M38 42q-3-7 2-11M62 42q3-7-2-11"/><circle cx="30" cy="62" r="1.8"/><circle cx="70" cy="64" r="1.8"/>',
    chintamani: '<path d="M50 20l21 23-21 35-21-35z"/><path d="M29 43h42M41 43l9 35M59 43l-9 35M41 43l9-23 9 23"/><path d="M50 10q-8 6-4 12M50 10q8 6 4 12M28 30q-6 2-6 8M72 30q6 2 6 8" opacity=".8"/>',
  };
  function badge(level, size = 120, id = 'b') {
    const r = Math.min(8, Math.floor(level / 3)), tr = level % 3, [c1, c2] = RCOL[r], g = `${id}${r}`;
    const pips = Array.from({ length: tr + 1 }, (_, i) => { const x = 50 + (i - tr / 2) * 12; return `<path d="M${x} 88l4 4-4 4-4-4z" fill="${c1}"/>`; }).join('');
    return `<svg class="badge" viewBox="0 0 100 100" width="${size}" height="${size}"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="${c2}"/></linearGradient>
      <radialGradient id="${g}r"><stop offset="0" stop-color="${c2}" stop-opacity=".45"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></radialGradient></defs>
      <circle cx="50" cy="50" r="48" fill="url(#${g}r)"/><path d="M50 4L90 27V73L50 96L10 73V27Z" fill="rgba(40,2,8,.75)" stroke="url(#${g})" stroke-width="2.4"/><path d="M50 10L85 30V70L50 90L15 70V30Z" fill="none" stroke="url(#${g})" stroke-width=".8" opacity=".6"/>
      <g fill="none" stroke="url(#${g})" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${OBJ[RANKS[r]]}</g>${pips}</svg>`;
  }
  const thr = L => L <= 0 ? 0 : Math.round(100 * Math.pow(L, 1.7) / 10) * 10;   // points needed for level L (0–26)
  const levelOf = p => { let L = 0; while (L < 26 && p >= thr(L + 1)) L++; return L; };
  const rankName = L => `${RN9[LANG()][RANKS[Math.floor(L / 3)]][0]} ${TIER[L % 3]}`;
  const rankNameH = L => `${esc(RN9[LANG()][RANKS[Math.floor(L / 3)]][0])} <span class="tier">${TIER[L % 3]}</span>`;

  const TROPHY = [
    ['first', { bn: 'প্রথম পদক্ষেপ', hi: 'पहला क़दम', en: 'First step' }, { bn: 'প্রথম কাজে টিক', hi: 'पहले कार्य पर टिक', en: 'First task ticked' }, s => s.tasks >= 1],
    ['mala1', { bn: 'প্রথম মালা', hi: 'पहली माला', en: 'First mālā' }, { bn: '১০৮ বার জপ', hi: '१०८ जप', en: '108 japa' }, s => s.japa >= 108],
    ['japa1k', { bn: 'সহস্র জপ', hi: 'सहस्र जप', en: 'A thousand japa' }, { bn: 'মোট ১,০০০ জপ', hi: 'कुल १,००० जप', en: '1,000 japa in all' }, s => s.japa >= 1000],
    ['japa10k', { bn: 'অযুত জপ', hi: 'अयुत जप', en: 'Ten thousand japa' }, { bn: 'মোট ১০,০০০ জপ', hi: 'कुल १०,००० जप', en: '10,000 japa in all' }, s => s.japa >= 10000],
    ['japalakh', { bn: 'লক্ষ জপ', hi: 'लक्ष जप', en: 'A lakh of japa' }, { bn: 'মোট ১,০০,০০০ জপ', hi: 'कुल १,००,००० जप', en: '100,000 japa in all' }, s => s.japa >= 100000],
    ['full', { bn: 'সম্পূর্ণ দিন', hi: 'सम्पूर्ण दिन', en: 'A full day' }, { bn: 'এক দিনের সব কাজ সম্পূর্ণ', hi: 'एक दिन के सब कार्य पूरे', en: 'Every task of a day done' }, s => s.full >= 1],
    ['st7', { bn: 'সপ্তাহের সাধক', hi: 'सप्ताह का साधक', en: 'A week' }, { bn: 'টানা ৭ দিন', hi: 'लगातार ७ दिन', en: '7 days running' }, s => s.best >= 7],
    ['st21', { bn: 'একুশ দিনের ব্রত', hi: 'इक्कीस दिन का व्रत', en: 'Twenty-one days' }, { bn: 'টানা ২১ দিন', hi: 'लगातार २१ दिन', en: '21 days running' }, s => s.best >= 21],
    ['st40', { bn: 'চল্লিশ দিনের মণ্ডল', hi: 'चालीस दिन का मण्डल', en: 'A forty-day maṇḍala' }, { bn: 'টানা ৪০ দিন', hi: 'लगातार ४० दिन', en: '40 days running' }, s => s.best >= 40],
    ['st108', { bn: 'অষ্টোত্তরশত দিন', hi: 'अष्टोत्तरशत दिन', en: '108 days' }, { bn: 'টানা ১০৮ দিন', hi: 'लगातार १०८ दिन', en: '108 days running' }, s => s.best >= 108],
    ['stotra21', { bn: 'স্তোত্রপাঠী', hi: 'स्तोत्रपाठी', en: 'Reciter' }, { bn: '২১ বার স্তোত্রপাঠ', hi: '२१ बार स्तोत्रपाठ', en: '21 stotra readings' }, s => s.stotra >= 21],
    ['stotra108', { bn: 'স্তোত্রসিদ্ধ', hi: 'स्तोत्रसिद्ध', en: 'Steadfast reciter' }, { bn: '১০৮ বার স্তোত্রপাঠ', hi: '१०८ बार स्तोत्रपाठ', en: '108 stotra readings' }, s => s.stotra >= 108],
    ['ekadashi', { bn: 'একাদশীর সাধক', hi: 'एकादशी साधक', en: 'Ekādaśī keeper' }, { bn: 'একাদশীর দিনে সাধনা', hi: 'एकादशी के दिन साधना', en: 'Sādhanā on an ekādaśī' }, s => s.ek >= 1],
    ['ekadashi24', { bn: 'বর্ষব্রতী', hi: 'वर्षव्रती', en: 'A year of ekādaśīs' }, { bn: '২৪টি একাদশীতে সাধনা', hi: '२४ एकादशियों पर साधना', en: 'Sādhanā on 24 ekādaśīs' }, s => s.ek >= 24],
  ];
  const medal = k => `<svg viewBox="0 0 64 80" width="52" height="65" aria-hidden="true"><defs><linearGradient id="md" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe7a0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#ff9a3d"/></linearGradient></defs>
    <path d="M18 2l10 20M46 2L36 22" stroke="#ff3d6e" stroke-width="7" stroke-linecap="round"/><circle cx="32" cy="48" r="27" fill="rgba(60,4,14,.9)" stroke="url(#md)" stroke-width="2.4"/><circle cx="32" cy="48" r="22" fill="none" stroke="url(#md)" stroke-width=".8" stroke-dasharray="2 2.5"/>
    <g transform="translate(15 31) scale(.53)" fill="none" stroke="url(#md)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${MOTIF[k]}</g></svg>`;
  const TICON = id => id.startsWith('japa') || id === 'mala1' ? 'flute' : id.startsWith('st') && !id.startsWith('stotra') ? 'sun' : id.startsWith('stotra') ? 'book' : id.startsWith('ekadashi') ? 'tulasi' : id === 'full' ? 'lotus' : 'lamp';

  // the ledger: one line per day per profile, kept for good (the other stores are trimmed)
  const ledgerAll = () => store.get('rank', {});
  function snapshot(rec) {
    if (!rec) return; const pk = pkey(rec), dk = todayKey();
    const done = ((store.get('done', {})[pk] || {})[dk]) || [];
    const jc = ((store.get('jc', {})[pk] || {})[dk]) || {};
    const jl = (store.get('japa', {})[pk] || []).reduce((s, j) => s + (((j.log || {})[dk]) || 0), 0);
    const tot = ((store.get('tot', {})[pk] || {})[dk]) || 0;
    const all = ledgerAll(), me = all[pk] = all[pk] || { days: {} }, prev = me.days[dk] || {};
    const row = { t: done.length, j: Object.values(jc).reduce((a, b) => a + b, 0) + jl, s: done.filter(x => /^stotra\.|^nava$/.test(x)).length, n: tot, ek: prev.ek };
    if (row.ek === undefined) try { const ch = chartOf(rec), j0 = jdNow(), P = Panchanga.at(ch, j0, rec.place, TZ.offsetAt(rec.place.tz, Date.now()));
      const ti = Vrata.tithiAt(ch, P.rise); row.ek = ti === 10 || ti === 25 ? 1 : 0; } catch (e) { row.ek = 0; }
    me.days[dk] = row; all[pk] = me; rawSet('rank', all);
  }
  const rawSet = store.set.bind(store);
  store.set = (k, v) => { rawSet(k, v); if (k === 'done' || k === 'jc' || k === 'japa' || k === 'tot') { try { snapshot(active()); } catch (e) { /* the ledger is best-effort */ } } };

  function stats(rec) {
    const me = (ledgerAll()[pkey(rec)] || { days: {} }), keys = Object.keys(me.days).sort();
    let pts = 0, tasks = 0, japa = 0, stotra = 0, full = 0, ek = 0, best = 0, run = 0, prev = null;
    const active = r => r.t >= 1 || r.j >= 108;
    for (const k of keys) { const r = me.days[k];
      pts += r.t * 10 + Math.floor(r.j / 9) + r.s * 5;   // puṇya comes only from sādhanā, never from watching an ad tasks += r.t; japa += r.j; stotra += r.s; if (r.n && r.t >= r.n) full++; if (r.ek && active(r)) ek++;
      if (active(r)) { run = prev && dayDiff(prev, k) === 1 ? run + 1 : 1; prev = k; if (run > best) best = run;
        if (run === 7) pts += 70; if (run === 21) pts += 210; if (run === 40) pts += 400; if (run === 108) pts += 1080; } }
    const tk = todayKey(), cur = prev && (prev === tk || dayDiff(prev, tk) === 1) ? run : 0;
    const today = me.days[tk] ? me.days[tk].t * 10 + Math.floor(me.days[tk].j / 9) + me.days[tk].s * 5 : 0;
    return { pts, tasks, japa, stotra, full, ek, best, cur, today };
  }

  // the last seven days from the ledger
  function weekStats(rec) { const me = (ledgerAll()[pkey(rec)] || { days: {} }), tk = todayKey(); let t0 = 0, j = 0, d = 0; const bars = [];
    for (let i = 6; i >= 0; i--) { const k = addDays(tk, -i), r = me.days[k] || { t: 0, j: 0 }; t0 += r.t; j += r.j; if (r.t >= 1 || r.j >= 108) d++; bars.push({ k, v: r.t * 10 + Math.floor(r.j / 9) }); }
    return { t: t0, j, d, bars }; }
  window.RANK_CHIP = rec => {
    if (window.RANK_OFF()) return '';
    const s = stats(rec), L = levelOf(s.pts), z = Z().rk, nx = L < 26 ? thr(L + 1) : null, pc = nx ? Math.round((s.pts - thr(L)) / (nx - thr(L)) * 100) : 100;
    return `<a class="rankchip" href="#/rank">${badge(L, 54, 'c')}<span class="rk"><b>${rankNameH(L)}</b><span class="bar"><i style="width:${pc}%"></i></span>
      <span class="small muted">${esc(z.pts.replace('{n}', bnNum(s.pts.toLocaleString('en-IN'))))}${s.cur ? ' · 🔥 ' + esc(z.streak.replace('{n}', bnNum(s.cur))) : ''}</span></span></a>`;
  };

  routes.rank = async () => {
    const rec = active(); if (!rec) { location.hash = '#/profiles'; return; }
    const z = Z().rk, l = LANG();
    await boot();
    if (window.RANK_OFF()) { page(z.h, `<p class="muted">${z.off}</p><p class="btns"><a class="btn" href="#/more">${t('more')}</a></p>`); return; }
    const s = stats(rec), L = levelOf(s.pts), nx = L < 26 ? thr(L + 1) : null, seen = store.get('rankSeen', {}), pk = pkey(rec), up = (seen[pk] || 0) < L;
    seen[pk] = Math.max(seen[pk] || 0, L); rawSet('rankSeen', seen);
    const pc = nx ? Math.round((s.pts - thr(L)) / (nx - thr(L)) * 100) : 100, r = Math.floor(L / 3);
    page(z.h, `<div class="rankhero${up ? ' up' : ''}">${up ? `<div class="uptext">${z.up}</div>` : ''}<div class="rb">${badge(L, 180, 'h')}</div>
        <div class="name">${rankNameH(L)}</div>
        <div class="bar big"><i style="width:${pc}%"></i></div>
        <div class="small">${esc(z.pts.replace('{n}', bnNum(s.pts.toLocaleString('en-IN'))))}${s.today ? ' · ' + esc(z.today.replace('{n}', '+' + bnNum(s.today))) : ''}</div>
        <div class="small muted">${nx ? z.next.replace('{r}', rankNameH(L + 1)).replace('{n}', esc(bnNum((nx - s.pts).toLocaleString('en-IN')))) : z.top}</div>
        ${s.cur ? `<div class="chip on" style="margin-top:8px;display:inline-block">🔥 ${esc(z.streak.replace('{n}', bnNum(s.cur)))}</div>` : ''}
        <p class="btns"><button class="btn small" id="rshare">${z.share}</button></p><div id="rimg"></div></div>
      ${(() => { const w = weekStats(rec), mx = Math.max(10, ...w.bars.map(b => b.v)), z4 = Z4();
        const rc = chartOf(rec), roff = TZ.offsetAt(rec.place.tz, Date.now()), rd0 = localD0(roff), nx7 = Vrata.list(rc, rec.place, roff, rd0, 7).filter(x => !['purnima', 'amavasya'].includes(x.k));
        return `<h2>${z4.week}</h2><div class="card"><div class="wbars">${w.bars.map(b => `<div class="wb"><i style="height:${Math.round(b.v / mx * 100)}%"></i><span>${bnNum(String(+b.k.slice(8)))}</span></div>`).join('')}</div>
          <p class="small" style="text-align:center">${z4.weekT.replace('{t}', bnNum(String(w.t))).replace('{j}', bnNum(String(w.j))).replace('{d}', bnNum(String(w.d)))}</p>
          <p class="small"><b>${z4.ahead}:</b> ${nx7.length ? nx7.map(x => `${esc(nameOf(x, rc))} (${A.dateStr(x.d0 + 0.5, roff).split(',')[0]})`).join(' · ') : z4.nothing}</p></div>`; })()}
      <h2>${z.trophies}</h2><div class="trophies">${TROPHY.map(([id, nm, how, ok]) => { const got = ok(s);
        return `<div class="tro${got ? ' got' : ''}">${medal(TICON(id))}<b>${esc(nm[l])}</b><span class="small muted">${esc(got ? how[l] : z.locked + ' · ' + how[l])}</span></div>`; }).join('')}</div>
      <h2>${z.ladder}</h2><div class="ladder">${RANKS.map((k, i) => `<div class="rung${i <= r ? ' got' : ''}${i === r ? ' cur' : ''}">${badge(i * 3 + (i < r ? 2 : i === r ? L % 3 : 0), 64, 'l' + i)}<div><b>${esc(RN9[l][k][0])}</b><div class="small">${bnNum(thr(i * 3).toLocaleString('en-IN'))}+</div></div></div>`).join('')}</div>
      <details class="card"><summary><b>${z.how}</b></summary><p class="small">${z.howT}</p></details>`);
    view.querySelector('#rshare').addEventListener('click', async () => {
      const svg = view.querySelector('.rb svg').outerHTML.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
      const img = new Image(), c = document.createElement('canvas'); c.width = 720; c.height = 900;
      img.onload = async () => { const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, '#a3001a'); gr.addColorStop(1, '#1a0003');
        g.fillStyle = gr; g.fillRect(0, 0, 720, 900); g.drawImage(img, 120, 80, 480, 480);
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 56px Orbitron,"Baloo Da 2","Baloo 2",sans-serif'; g.fillText(rankName(L), 360, 640);
        g.font = '400 32px "Baloo Da 2","Baloo 2",sans-serif'; g.fillStyle = '#ffe7c0'; g.fillText(z.pts.replace('{n}', bnNum(s.pts.toLocaleString('en-IN'))), 360, 700);
        g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '400 28px "Baloo Da 2","Baloo 2",sans-serif'; g.fillText('Nitya Sadhana: Astro Remedies', 360, 820);
        shareCanvas(c, rankName(L) + ' — ' + Z3().shareT + PLAY, view.querySelector('#rimg'), z.saveImg); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  };

  // ---------------- the gem page opens with the answer: which gems, and why ----------------
  const GW = {
    bn: { h: 'এই প্রোফাইলের জন্য রত্ন', wear: '{gem} ({g})', why: 'কেন', none: 'এই কুণ্ডলীতে কোনো গ্রহ নীচস্থ, অস্তমিত বা খুব বলহীন নয় — তাই আলাদা করে কোনো রত্ন ধারণের দরকার দেখা যাচ্ছে না। নিচে নয় গ্রহের রত্নের তালিকা আছে।',
      nica: '{g} নিজের নীচরাশি {r}-এ আছেন, তাই দুর্বল।', asta: '{g} সূর্যের খুব কাছে ({d}°) থাকায় অস্তমিত — নিজের ফল দিতে পারেন না।', weak: 'বৃহজ্জাতক ২০.১১-এর হিসাবে এই গ্রহ ({g}) খুব বলহীন।',
      house: '{g} আছেন লগ্ন থেকে {h} নম্বর ভাবে, {r} রাশিতে; তিনি {lords} ভাবের অধিপতি।', lagnaLord: '{g} আপনার লগ্নেশ — তাঁকে বল দেওয়া বিশেষ জরুরি।',
      care: '{g} ৬, ৮ বা ১২ নম্বর ভাবেরও অধিপতি — ধারণের আগে একজন অভিজ্ঞ জ্যোতিষীর মত নিয়ে নিন।', rule: 'নীতি (ভাবপ্রকাশ ১২.১৫): পীড়িত গ্রহের রত্ন শুদ্ধ করে ধারণ করা হয়; রত্নের ফলের কোনো নিশ্চয়তা নেই। বিস্তারিত — আঙুল, ধাতু, দিন, কত দিন — নিচের কার্ডে।', bh: 'ভাব' },
    hi: { h: 'इस प्रोफ़ाइल के लिए रत्न', wear: '{gem} ({g})', why: 'क्यों', none: 'इस कुण्डली में कोई ग्रह नीचस्थ, अस्त या बहुत बलहीन नहीं है — इसलिए अलग से कोई रत्न पहनने की आवश्यकता नहीं दिखती। नीचे नौ ग्रहों के रत्नों की सूची है।',
      nica: '{g} अपनी नीच राशि {r} में हैं, इसलिए दुर्बल।', asta: '{g} सूर्य के बहुत निकट ({d}°) होने से अस्त हैं — अपना फल नहीं दे पाते।', weak: 'बृहज्जातक २०.११ के अनुसार {g} का बल बहुत कम है।',
      house: '{g} लग्न से {h} भाव में, {r} राशि में हैं; वे {lords} भाव के स्वामी हैं।', lagnaLord: '{g} आपके लग्नेश हैं — उन्हें बल देना विशेष आवश्यक है।',
      care: '{g} ६, ८ या १२ भाव के भी स्वामी हैं — पहनने से पहले किसी अनुभवी ज्योतिषी की राय लें।', rule: 'नियम (भावप्रकाश १२.१५): पीड़ित ग्रह का रत्न शुद्ध करके धारण किया जाता है; रत्न के फल की कोई गारंटी नहीं। विस्तार — उँगली, धातु, दिन, कितने दिन — नीचे के कार्डों में।', bh: 'भाव' },
    en: { h: 'Gems for this profile', wear: '{gem} ({g})', why: 'Why', none: 'No graha in this chart is debilitated, combust or very weak — so no gem needs to be worn for one. The gems of the nine grahas are listed below.',
      nica: '{g} is in its sign of debility, {r}, and so is weak.', asta: '{g} is too close to the Sun ({d}°) — combust, unable to give its own results.', weak: 'By Bṛhajjātaka 20.11, {g} has very little strength.',
      house: '{g} is in house {h} from the lagna, in {r}; it rules house(s) {lords}.', lagnaLord: '{g} is your lagna lord — strengthening it matters most.',
      care: '{g} also rules the 6th, 8th or 12th house — ask an experienced astrologer before wearing it.', rule: 'The rule (Bhāvaprakāśa 12.15): the gem of an afflicted graha is purified and worn; no result of a gem is guaranteed. Details — finger, metal, day, how long — are in the cards below.', bh: 'house' } };
  // why this gem: how weak the graha is (in plain words), what it stands for, which bhāvas it rules — and care
  const GEN = { bn: { su: 'সূর্যের', mo: 'চন্দ্রের', ma: 'মঙ্গলের', me: 'বুধের', ju: 'বৃহস্পতির', ve: 'শুক্রের', sa: 'শনির', ra: 'রাহুর', ke: 'কেতুর' } };
  const KARAKA = {
    bn: { su: 'বাবা, সম্মান, আত্মবিশ্বাস, নেতৃত্ব ও প্রাণশক্তি', mo: 'মা, মন, মানসিক শান্তি ও সুখ', ma: 'সাহস, উদ্যম, ভাইবোন ও জমি-বাড়ি', me: 'বুদ্ধি, বিদ্যা, কথা বলার ক্ষমতা, ব্যবসা ও বন্ধু', ju: 'গুরু, জ্ঞান, ধর্ম, সন্তান ও সৌভাগ্য', ve: 'দাম্পত্য, প্রেম, সুখ-স্বাচ্ছন্দ্য, শিল্পকলা ও বাহন', sa: 'পরিশ্রম, ধৈর্য, শৃঙ্খলা ও দীর্ঘস্থায়ী কাজ', ra: 'উচ্চাকাঙ্ক্ষা ও নতুন পথ', ke: 'অধ্যাত্ম ও বৈরাগ্য' },
    hi: { su: 'पिता, सम्मान, आत्मविश्वास, नेतृत्व और प्राणशक्ति', mo: 'माता, मन, मानसिक शान्ति और सुख', ma: 'साहस, उत्साह, भाई-बहन और भूमि-भवन', me: 'बुद्धि, विद्या, वाणी, व्यापार और मित्र', ju: 'गुरु, ज्ञान, धर्म, सन्तान और सौभाग्य', ve: 'दाम्पत्य, प्रेम, सुख-सुविधा, कला और वाहन', sa: 'परिश्रम, धैर्य, अनुशासन और स्थायी कार्य', ra: 'महत्त्वाकांक्षा और नए मार्ग', ke: 'अध्यात्म और वैराग्य' },
    en: { su: 'father, honour, self-confidence, leadership and vitality', mo: 'mother, mind, peace of mind and happiness', ma: 'courage, drive, siblings and land or home', me: 'intellect, learning, speech, trade and friends', ju: 'teachers, knowledge, dharma, children and good fortune', ve: 'married life, love, comforts, the arts and vehicles', sa: 'hard work, patience, discipline and lasting work', ra: 'ambition and new paths', ke: 'the inner life and detachment' } };
  const BHAVA = {
    bn: ['', 'নিজের শরীর ও ব্যক্তিত্ব', 'ধন, পরিবার ও কথা', 'সাহস, ভাইবোন ও নিজের চেষ্টা', 'মা, বাড়ি, বাহন ও মনের শান্তি', 'সন্তান, বিদ্যা ও বুদ্ধি', 'দৈনন্দিন কাজ, চাকরি ও প্রতিযোগিতা', 'বিবাহ, জীবনসঙ্গী ও অংশীদারি', 'আকস্মিক পরিবর্তন, উত্তরাধিকার ও গবেষণা', 'ভাগ্য, ধর্ম, বাবা ও গুরু', 'কর্মজীবন, পদ ও খ্যাতি', 'আয়, লাভ ও ইচ্ছাপূরণ', 'খরচ, বিদেশ ও আধ্যাত্মিকতা'],
    hi: ['', 'अपना शरीर और व्यक्तित्व', 'धन, परिवार और वाणी', 'साहस, भाई-बहन और अपना प्रयास', 'माता, घर, वाहन और मन की शान्ति', 'सन्तान, विद्या और बुद्धि', 'दैनिक कार्य, नौकरी और प्रतिस्पर्धा', 'विवाह, जीवनसाथी और साझेदारी', 'अचानक बदलाव, विरासत और शोध', 'भाग्य, धर्म, पिता और गुरु', 'करियर, पद और प्रतिष्ठा', 'आय, लाभ और इच्छापूर्ति', 'व्यय, विदेश और आध्यात्मिकता'],
    en: ['', 'your own body and personality', 'wealth, family and speech', 'courage, siblings and your own effort', 'mother, home, vehicles and peace of mind', 'children, learning and intellect', 'daily work, service and competition', 'marriage, spouse and partnership', 'sudden change, inheritance and research', 'fortune, dharma, father and teachers', 'career, position and reputation', 'income, gains and wishes fulfilled', 'expenses, foreign lands and the spiritual life'] };
  const GX = {
    bn: { why: 'কেন {gem}?', weakIs: '{g} আপনার কুণ্ডলীতে দুর্বল।', nica: '{g} নিজের নীচরাশি {r}-এ আছেন — এই রাশিতে গ্রহ সবচেয়ে দুর্বল থাকে।', asta: '{g} সূর্যের খুব কাছে ({d}°) — অস্তমিত গ্রহ নিজের ফল ঠিকমতো দিতে পারে না।', weak: 'বৃহজ্জাতক ২০.১১-এর হিসাবে {gg} বল পূর্ণমানের মাত্র {p}%।',
      kar: 'জ্যোতিষে {g} এই বিষয়গুলোর কারক: {k}।', lord: 'আপনার কুণ্ডলীতে {g} {n} নম্বর ভাবের অধিপতি — {m}।', lagna: 'আর {g} আপনার লগ্নেশ — নিজের শরীর ও ব্যক্তিত্বের গ্রহ, তাই তাঁকে বল দেওয়া বিশেষ জরুরি।',
      so: 'ভাবপ্রকাশ ১২.১৫-এ বলা হয়েছে, যে গ্রহ পীড়িত, তার রত্ন মন্ত্রে শুদ্ধ করে সুখের জন্য ধারণ করা হয়। অ্যাপ নীচস্থ, অস্তমিত বা খুব বলহীন গ্রহকে পীড়িত ধরেছে — এই প্রয়োগ অ্যাপের। প্রচলিত বিশ্বাসে {gem} পরা হয় {gg} শুভ ফল পেতে, বিশেষ করে {areas} — এই দিকগুলোয়।', care: '{g} আছেন {h} নম্বর ভাবে — ৬, ৮ ও ১২ নম্বর ভাবে থাকা গ্রহের রত্ন নিয়ে জ্যোতিষীদের মধ্যে মতভেদ আছে; ধারণের আগে একজন অভিজ্ঞ জ্যোতিষীর মত নিন।', careL: '{g} ৬, ৮ বা ১২ নম্বর ভাবেরও অধিপতি — ধারণের আগে একজন অভিজ্ঞ জ্যোতিষীর মত নিন।',
      sub: 'সামর্থ্য না থাকলে বিকল্প (মুহূর্তচিন্তামণি ৪.১১): {s}', and: ' ও ' },
    hi: { why: '{gem} क्यों?', weakIs: '{g} आपकी कुण्डली में दुर्बल हैं।', nica: '{g} अपनी नीच राशि {r} में हैं — इस राशि में ग्रह सबसे दुर्बल रहता है।', asta: '{g} सूर्य के बहुत निकट ({d}°) हैं — अस्त ग्रह अपना फल ठीक से नहीं दे पाता।', weak: 'बृहज्जातक २०.११ के अनुसार {g} का बल पूर्ण का केवल {p}% है।',
      kar: 'ज्योतिष में {g} इन विषयों के कारक हैं: {k}।', lord: 'आपकी कुण्डली में {g} {n} भाव के स्वामी हैं — {m}।', lagna: 'और {g} आपके लग्नेश हैं — अपने शरीर और व्यक्तित्व के ग्रह, इसलिए उन्हें बल देना विशेष आवश्यक है।',
      so: 'भावप्रकाश १२.१५ में कहा है — जो ग्रह पीड़ित हो, उसका रत्न मन्त्र से शुद्ध करके सुख के लिए धारण किया जाता है। ऐप नीचस्थ, अस्त या बहुत बलहीन ग्रह को पीड़ित मानता है — यह प्रयोग ऐप का है। प्रचलित विश्वास में {gem} {g} का शुभ फल पाने के लिए पहना जाता है, विशेषकर {areas} — इन क्षेत्रों में।', care: '{g} {h} भाव में हैं — ६, ८ और १२ भाव में स्थित ग्रह के रत्न पर ज्योतिषियों में मतभेद है; पहनने से पहले किसी अनुभवी ज्योतिषी की राय लें।', careL: '{g} ६, ८ या १२ भाव के भी स्वामी हैं — पहनने से पहले किसी अनुभवी ज्योतिषी की राय लें।',
      sub: 'सामर्थ्य न हो तो विकल्प (मुहूर्तचिन्तामणि ४.११): {s}', and: ' और ' },
    en: { why: 'Why {gem}?', weakIs: '{g} is weak in your chart.', nica: '{g} is in its sign of debility, {r} — the sign where a graha is weakest.', asta: '{g} is too close to the Sun ({d}°) — a combust graha cannot give its own results well.', weak: 'By Bṛhajjātaka 20.11, {g} has only {p}% of its full strength.',
      kar: 'In jyotiṣa {g} stands for {k}.', lord: 'In your chart {g} rules {hs} {n} — {m}.', lagna: 'And {g} is your lagna lord — the graha of your own body and person, so strengthening it matters most.',
      so: 'Bhāvaprakāśa 12.15 says the gem of an afflicted graha is purified with mantra and worn for well-being. The app takes a debilitated, combust or very weak graha as afflicted — that application is the app\'s. By common belief {gem} is worn for {g}\'s good results, above all in {areas}.', care: '{g} sits in house {h} — astrologers differ on gems for a graha placed in the 6th, 8th or 12th; ask an experienced astrologer before wearing it.', careL: '{g} also rules the 6th, 8th or 12th house — ask an experienced astrologer before wearing it.',
      sub: 'If it cannot be afforded, the alternative (Muhūrtacintāmaṇi 4.11): {s}', and: ' and ' } };
  const origRatna = routes.ratna;
  routes.ratna = async (...a) => {
    await origRatna(...a);
    try {
      const rec = active(); if (!rec || !window.Ratna) return; const ch = chartOf(rec), c = Ctx.context(ch), mine = Ratna.forNative(ch), l = LANG(), w = GW[l] || GW.bn, x2 = GX[l] || GX.bn;
      const lords = k => Array.from({ length: 12 }, (_, i) => i + 1).filter(n => c.lordOf(n) === k);
      const sep = k => { const d = Math.abs(((c.g[k].lon - c.g.su.lon) % 360 + 360) % 360); return Math.min(d, 360 - d); };
      const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, x) => v[x] !== undefined ? v[x] : '');
      const box = document.createElement('div'); box.className = 'card gemsum';
      box.innerHTML = `<h3 style="margin-top:0">${w.h}</h3>` + (mine.length ? mine.map(x => { const k = x.k, ls = lords(k), gem = Ratna.GEM[l][k].split(' (')[0];
        const v = { g: l === 'en' && (k === 'su' || k === 'mo') ? 'the ' + GN(k) : GN(k), gg: (GEN[l] || {})[k] || GN(k), r: RN(c.g[k].rashi), d: bnNum(sep(k).toFixed(1)), p: bnNum(String(Math.max(1, Math.round((c.strength(k) || 0) * 100)))), gem, h: bnNum(String(c.H(k))), k: KARAKA[l][k] };
        const P = [];
        P.push(x.why.map(y => fill(x2[y], v)).join(' '));
        P.push(fill(x2.kar, v));
        if (ls.length) P.push(fill(x2.lord, { ...v, hs: ls.length > 1 ? 'houses' : 'house', n: ls.map(n => bnNum(String(n))).join(x2.and), m: ls.map(n => BHAVA[l][n]).join('; ') }));
        if (ls.includes(1)) P.push(fill(x2.lagna, v));
        const areas = [KARAKA[l][k]].concat(ls.filter(n => ![6, 8, 12].includes(n)).map(n => BHAVA[l][n])).join('; ');
        P.push(fill(x2.so, { ...v, areas }));
        const care = [6, 8, 12].includes(c.H(k)) ? fill(x2.care, v) : (ls.some(n => [6, 8, 12].includes(n)) && !ls.includes(1)) ? fill(x2.careL, v) : '';
        return `<div class="gemline"><div class="gemname">💎 <b>${esc(Ratna.GEM[l][k])}</b> <span class="chip">${esc(GN(k))}</span></div>
          <p style="margin:8px 0 4px"><b>${esc(fill(x2.why, v))}</b></p>${P.map(z => `<p class="small" style="margin:4px 0">${esc(z.charAt(0).toUpperCase() + z.slice(1))}</p>`).join('')}
          ${care ? `<span class="caution">${esc(care.charAt(0).toUpperCase() + care.slice(1))}</span>` : ''}<p class="small muted" style="margin:6px 0 0">${esc(fill(x2.sub, { s: Ratna.SUB[l][k] }))}</p></div>`; }).join('') + `<p class="small muted">${w.rule}</p>` : `<p class="small">${w.none}</p>`);
      view.insertBefore(box, view.firstChild);
    } catch (e) { /* the page below still stands */ }
  };

  // ---------------- styles ----------------
  const css = document.createElement('style');
  css.textContent = `
  .vr summary { list-style: none; } .vr summary::before { display: none; } .vrow { display: flex; gap: 12px; align-items: center; } .vmain { flex: 1; min-width: 0; }
  .vr .vimg { flex: none; filter: drop-shadow(0 0 8px rgba(126,246,255,.35)); } .vr.now { border-color: rgba(255,207,107,.8); box-shadow: 0 0 24px -6px rgba(255,207,107,.7); }
  .vr .chip { white-space: nowrap; display: inline-block; margin-top: 3px; } .tier { font-family: Orbitron, sans-serif; font-size: .8em; letter-spacing: .06em; color: var(--gold); }
  .vdl { margin-top: 10px; } .vdl dt { color: #ffe7c0; }
  .rankchip { display: flex; gap: 12px; align-items: center; text-decoration: none; margin: 10px 0 4px; padding: 8px 14px; border-radius: 18px; border: 1px solid var(--edge); background: linear-gradient(120deg, rgba(255,207,107,.12), rgba(126,246,255,.08)); }
  .rankchip .rk { display: flex; flex-direction: column; flex: 1; min-width: 0; } .rankchip svg { flex: none; filter: drop-shadow(0 0 10px rgba(255,207,107,.5)); }
  .bar { display: block; height: 6px; border-radius: 6px; background: rgba(255,255,255,.12); overflow: hidden; margin: 4px 0; } .bar i { display: block; height: 100%; background: var(--neon); background-size: 300% 100%; animation: flow 6s linear infinite; }
  .bar.big { height: 10px; max-width: 320px; margin: 12px auto 6px; }
  .rankhero { text-align: center; padding: 10px 0; } .rankhero .name { font-size: 1.6rem; font-weight: 700; margin-top: 6px; } .rankhero .rb svg { filter: drop-shadow(0 0 22px rgba(255,207,107,.55)); }
  .rankhero.up .rb { animation: rkup 1.6s cubic-bezier(.2,.9,.3,1.3) both; } .rankhero .uptext { font-weight: 700; color: var(--gold); letter-spacing: .04em; animation: glow 1.2s ease-in-out 3; }
  @keyframes rkup { 0% { transform: scale(.2) rotate(-200deg); opacity: 0; filter: brightness(3); } 60% { transform: scale(1.15) rotate(10deg); opacity: 1; } 100% { transform: none; filter: none; } }
  .trophies { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 10px; }
  .tro { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 4px; padding: 12px 8px; border-radius: 18px; border: 1px solid rgba(255,255,255,.1); background: var(--glass); opacity: .45; filter: grayscale(1); }
  .tro.got { opacity: 1; filter: none; border-color: rgba(255,207,107,.55); box-shadow: inset 0 0 18px rgba(255,207,107,.12); }
  .ladder { display: flex; flex-direction: column-reverse; gap: 8px; } .rung { display: flex; gap: 12px; align-items: center; padding: 8px 12px; border-radius: 16px; background: var(--glass); opacity: .45; filter: grayscale(.9); }
  .rung.got { opacity: 1; filter: none; } .rung.cur { border: 1px solid rgba(255,207,107,.7); box-shadow: 0 0 20px -8px rgba(255,207,107,.8); }
  .gtog { display: flex; gap: 10px; margin: 4px 0 12px; } .gbtn { flex: 1; position: relative; } .gbtn input { position: absolute; opacity: 0; width: 1px; height: 1px; }
  .gbtn span { display: block; text-align: center; padding: 10px; border-radius: 14px; border: 1px solid var(--edge); background: var(--glass); font-weight: 700; cursor: pointer; }
  .gbtn input:checked + span { background: linear-gradient(120deg, rgba(255,61,110,.55), rgba(255,207,107,.35)); border-color: rgba(255,207,107,.85); }
  .nhero { text-align: center; } .bigsyl { font-size: 3.2rem; margin: 2px 0 6px; line-height: 1.2; }
  .nm .nmact { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; } .star { background: none; border: none; color: var(--gold); font-size: 1.6rem; cursor: pointer; padding: 0 4px; line-height: 1; }
  .favchip { cursor: pointer; display: inline-block; margin: 4px 2px; } .babyc .form { margin-top: 10px; }
  .mgrid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; } .mh { text-align: center; font-size: .72rem; color: var(--gold); padding: 4px 0; }
  .mc { display: flex; flex-direction: column; align-items: center; gap: 1px; min-height: 76px; padding: 4px 2px; border-radius: 10px; background: var(--glass); border: 1px solid rgba(255,255,255,.08); text-decoration: none; color: inherit; overflow: hidden; }
  .mc b { font-size: 1.05rem; } .mc .bd { font-size: .62rem; color: #ffe7c0; white-space: nowrap; } .mc .ti { font-size: .66rem; opacity: .85; white-space: nowrap; }
  .mc .fe { font-size: .56rem; line-height: 1.1; color: #7ef6ff; text-align: center; max-height: 2.3em; overflow: hidden; } .mc.fest { border-color: rgba(126,246,255,.45); }
  .mc.today { border-color: rgba(255,207,107,.95); box-shadow: 0 0 14px -4px rgba(255,207,107,.9); }
  .wbars { display: flex; gap: 6px; align-items: flex-end; height: 90px; padding: 0 4px; } .wb { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; }
  .wb i { display: block; width: 100%; min-height: 3px; border-radius: 6px 6px 2px 2px; background: var(--neon); background-size: 300% 100%; } .wb span { font-size: .65rem; margin-top: 3px; opacity: .8; }
  .gemsum { border-color: rgba(126,246,255,.5); } .gemsum ul { margin: 6px 0 4px; padding-left: 20px; } .gemline + .gemline { margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,.1); }
  `;
  document.head.appendChild(css);

  // Bengali case endings written with a hyphen by the templates ("বৃহস্পতি-এর", "শিব-কে") are joined into proper
  // Bengali ("বৃহস্পতির", "শিবকে") as text appears on screen. Only after a Bengali letter; numbers and times are left alone.
  (function () {
    const VOW = /[\u09BE-\u09CC\u0985-\u0994\u09D7]$/, RX = /([\u0985-\u09B9\u09BC-\u09CD\u09CE\u09D7\u09DC-\u09DF]+)-(এর|র|কে)(?=$|[\s,;:।.!?)"'—–\u00A0])/g;
    const fix = t => t.replace(RX, (m, w, suf) => {
      if (/[\u09E6-\u09EF]$/.test(w)) return m;
      if (suf === 'কে') return w + 'কে';
      return w + (VOW.test(w) || /ং$|ঃ$/.test(w) ? 'র' : 'ের');
    });
    const walk = n => {
      if (n.nodeType === 3) { if (n.nodeValue.includes('-')) { const v = fix(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } return; }
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(n.nodeName)) return;
      for (const c of n.childNodes) walk(c);
    };
    const on = () => LANG() === 'bn';
    new MutationObserver(ms => { if (!on()) return; for (const m of ms) { if (m.type === 'characterData') walk(m.target); else for (const a of m.addedNodes) walk(a); } })
      .observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    window.BN_JOIN = fix;
  })();
})();
