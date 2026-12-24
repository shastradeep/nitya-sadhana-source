// v1.8 screens: home (one menu — profile), the chakra menu, "today" (Vedic clock, sky, pañcāṅga, the day's periods),
// "today's sādhanā" (routine with japa counters), kuṇḍalī (3D chart, vargas, yogas, daśās), muhūrta for a year, stotra list.
// Nothing here judges the chart: the routine shows what to do, never why.
(() => {
  'use strict';
  const A = window.App, { routes, store, esc, t, GN, bnNum, bnInt, pad, settings, todayKey, pkey, active, boot, getJSON, chartOf, jdNow, clock, page, wireSrc, srcBox, RN, NKN, VN, dateStr, l0 } = A;
  const ORDER = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa', 'ra', 'ke'];
  const view = document.getElementById('view');

  // ---------- strings ----------
  const X = {
    bn: {
      h: { profile: 'প্রোফাইল', tag: 'জ্যোতিষ · সাধনা · মুহূর্ত' , settings: 'সেটিংস', choose: 'এই প্রোফাইলে প্রবেশ', edit: 'বদলান', del: 'মুছুন' },
      ck: { dina: 'আজকের দিনটি', sadhana: 'আজকের সাধনা', muhurta: 'মুহূর্ত', kundali: 'কুণ্ডলী', stotra: 'স্তোত্র', agami: 'আগামী দিনের সাধনা', ratna: 'রত্ন', ayurveda: 'আয়ুর্বেদ', more: 'সেটিংস' },
      ag: { pick: 'তারিখ বেছে নিন (আগামী ৬ মাসের মধ্যে)', show: 'সাধনা দেখুন', tomorrow: 'আগামীকাল', day2: 'পরশু', week: 'এক সপ্তাহ পরে', out: 'আজ থেকে ৬ মাসের মধ্যের একটি তারিখ বেছে নিন।', future: 'এটি আগামী দিনের সাধনা — জপ গোনা ও টিক দেওয়া সেই দিনেই করা যাবে।', other: 'অন্য তারিখ' },
      d: { clock: 'বৈদিক ঘড়ি', since: 'সূর্যোদয় থেকে', ghati: 'দণ্ড (ঘটী)', pala: 'পল', vipala: 'বিপল', prana: 'প্রাণ', muhurta: 'মুহূর্ত', kala: 'কলা', kashtha: 'কাষ্ঠা', nimesha: 'নিমেষ',
        nimeshaNote: 'এক নিমেষ এখন ≈ {s} সেকেন্ড (মনুস্মৃতি ১.৬৪-এর হিসাবে)। ক্ষণের মান গ্রন্থভেদে ভিন্ন, তাই দেখানো হয়নি।',
        sky: 'আকাশ', sunrise: 'সূর্যোদয়', sunset: 'সূর্যাস্ত', noon: 'মধ্যাহ্ন', midnight: 'মধ্যরাত্রি', moonrise: 'চন্দ্রোদয়', moonset: 'চন্দ্রাস্ত', nextDay: '(পরদিন)', none: 'আজ নেই',
        panchanga: 'পঞ্চাঙ্গ', vara: 'বার', tithi: 'তিথি', paksha: 'পক্ষ', nak: 'নক্ষত্র', yoga: 'যোগ', karana: 'করণ', masa: 'চান্দ্র মাস', till: '{t} পর্যন্ত',
        sunNak: 'সূর্যের নক্ষত্র', sunRashi: 'সূর্যের রাশি', moonRashi: 'চন্দ্রের রাশি', phase: 'চন্দ্রকলা', lit: '{p}% আলোকিত', waxing: 'শুক্লপক্ষ — বাড়ছে', waning: 'কৃষ্ণপক্ষ — কমছে',
        periods: 'দিনের সময়বিভাগ', text: 'গ্রন্থোক্ত (মুহূর্তমার্তণ্ড)', custom: 'আরও সময়বিভাগ', chogDay: 'দিনের চৌঘড়িয়া', chogNight: 'রাতের চৌঘড়িয়া', hora: 'হোরা', now: 'এখন', special: 'আজকের বিশেষ যোগ',
        w: { baradosha: 'বারবেলা (অর্ধযাম)', kulikaDay: 'কুলিক (দিন)', kulikaNight: 'কুলিক (রাত্রি)', kala: 'কাল', kantaka: 'কণ্টক', yamaghanta: 'যমঘণ্ট', durmuhurta: 'দুর্মুহূর্ত', vishaghati: 'বিষঘটী', abhijit: 'অভিজিৎ মুহূর্ত' },
        c: { brahma: 'ব্রাহ্মমুহূর্ত', rahu: 'রাহুকাল', yama: 'যমগণ্ড', gulika: 'গুলিক কাল', pradosha: 'প্রদোষ' },
        ch: { amrita: 'অমৃত', shubha: 'শুভ', labha: 'লাভ', cala: 'চল', udvega: 'উদ্বেগ', kala: 'কাল', roga: 'রোগ' },
        avoid: 'শুভকাজ এড়ানোর সময়', fine: 'শুভ সময়' },
      s: { wake: 'জাগরণ', prepT: 'স্নান, তিলক ও পোশাক', prepB: 'স্নান সেরে তিলক: {tilak}। পোশাকের রং: {colour}।', japaPart: 'এই বেলায় {n} বার', japaT: 'নামজপ', ayurT: 'দুপুরের আহারে', stotraHow: 'পুরো স্তোত্র পাঠ করুন; সময় কম হলে ধ্যানমন্ত্র পড়ে মূল স্তোত্রটুকু পাঠ করুন; পড়তে না পারলে YouTube-এ শুনুন।', readAll: 'পুরো পাঠ', readShort: 'ধ্যান ও স্তোত্র', numShort: 'শুভ সংখ্যা', slot0: 'প্রভাত', slot1: 'মধ্যাহ্নের আগে', slot2: 'সন্ধ্যা', slot3: 'রাত্রি', seva: 'আপনার আজকের গ্রহসেবা', sevaF: 'সেদিনের গ্রহসেবা', tg: { natal: 'জন্মকুণ্ডলী', maha: 'মহাদশা', antara: 'অন্তর্দশা', pratyantara: 'প্রত্যন্তর্দশা', sukshma: 'সূক্ষ্মদশা', prana: 'প্রাণদশা', gochara: 'গোচর' }, pujaT: 'পূজা', danaT: 'আজকের দান', snanaT: 'স্নানের জলে মিশিয়ে', taraH: 'আজকের তারা-দান', taraHF: 'সেদিনের তারা-দান', taraLine: 'আজকের নক্ষত্র আপনার জন্মনক্ষত্র থেকে গুনলে যে তারায় পড়ে, তার জন্য মুহূর্তচিন্তামণি {item} দানের কথা বলে। {to} কীভাবে: সকালে স্নানের পর, সামর্থ্য অনুযায়ী পরিমাণ (অন্তত এক মুঠো) পরিষ্কার কাগজের ঠোঙা বা পাত্রে নিয়ে দুই হাতে দিন; মনে মনে বলুন — “সকলের মঙ্গল হোক”। দানের বদলে কিছু চাইবেন না।', taraTo: { shaka: 'কাকে বা কোথায়: মন্দিরের ভোগঘরে, অথবা কোনো অভাবী পরিবারকে।', guda: 'কাকে বা কোথায়: মন্দিরে প্রসাদের জন্য, অথবা কোনো অভাবী মানুষ বা শিশুকে।', lavana: 'কাকে বা কোথায়: কোনো অভাবী পরিবারকে রান্নার জন্য, অথবা মন্দিরের রান্নাঘরে।', tila_svarna: 'কাকে বা কোথায়: মন্দিরে পুরোহিতের হাতে; সোনার বদলে তার মূল্য কোনো সৎকাজে দিতে পারেন।' }, gift: { shaka: 'শাক-সবজি', guda: 'গুড়', lavana: 'লবণ', tila_svarna: 'তিল, সঙ্গে সামর্থ্য অনুযায়ী সোনা বা তার মূল্য' }, colourNote2: 'প্রধান গ্রহ {g}-এর রং', numNote2: 'প্রধান গ্রহ ও মহাদশাপতির সংখ্যা।', bodyFor: 'কুণ্ডলীর দোষ {d} অনুযায়ী বাছা।', stotraH: 'আজকের স্তোত্রপাঠ', stotraHF: 'সেদিনের স্তোত্রপাঠ', forMaha: 'মহাদশাপতি {g}-এর জন্য', forAntara: 'অন্তর্দশাপতি {g}-এর জন্য', forIshta: 'ইষ্টদেবতার জন্য', read: 'পাঠ করুন', wakeTF: 'ব্রাহ্মমুহূর্তে ওঠা — সেদিন {a}–{b}', japaF: 'সেদিনের নামজপ', mahaF: 'সেদিন তিন বেলায় {n} করে', malaF: 'সেদিন ১ মালা ({n})', colourF: 'সেদিনের পোশাকের রং', tilak: 'আজকের তিলক', tilakF: 'সেদিনের তিলক',  dikLineF: 'সেদিন {d} দিকে দিকশূল (মুহূর্তমার্তণ্ড ৭.২)। ওই দিকে যেতেই হলে বেরোনোর আগে {f} খেয়ে বেরোনো (৭.৬)।', numF: 'সেদিনের শুভ সংখ্যা', tasksF: 'সেদিনের কাজ', ayurF: 'আয়ুর্বেদ — সেদিনের আহার-পথ্য', wakeT: 'ব্রাহ্মমুহূর্তে ওঠা — আজ {a}–{b}', navagraha: 'নবগ্রহ স্তোত্র (ব্যাস)', navaNote: 'সকালে স্নানের পরে পাঠ। পাঠ শেষে টিক দিন।',
        listen: 'পড়তে অসুবিধা হলে শুনুন (YouTube)', japa: 'আজকের নামজপ', japaNote: 'নামমন্ত্র। মোট জপসংখ্যা ভাবপ্রকাশ ১২.১২ থেকে; মহাদশাপতির জপ ৪০ দিনে আর দিনের তিন বেলায় ভাগ করা, অন্যদের প্রতিদিন এক মালা (১০৮)।',
        maha: 'আজ তিন বেলায় {n} করে', mala: 'আজ ১ মালা ({n})', count: 'গুনুন', done: 'সম্পূর্ণ', colour: 'আজকের পোশাকের রং', colourNote: 'বারের অধিপতির রং (বৃহজ্জাতক ২.৫)',
        dik: 'দিকশূল', dikLine: 'আজ {d} দিকে দিকশূল (মুহূর্তমার্তণ্ড ৭.২)। ওই দিকে যেতেই হলে বেরোনোর আগে {f} খেয়ে বেরোনো (৭.৬)।',
        dikDana: 'আরও করা যায়: পাখিদের দানা দেওয়া, কোনো প্রার্থীকে কিছু দেওয়া, বা মন্দিরে প্রণাম করে যাওয়া।',
        num: 'আজকের শুভ সংখ্যা', numNote: 'বারেশ ও মহাদশাপতির সংখ্যা।',
        ayur: 'আয়ুর্বেদ — আজকের আহার-পথ্য', ayurLine: 'কুণ্ডলী অনুযায়ী দোষ: {d}। শার্ঙ্গধরসংহিতার সহজ প্রস্তুতি:', ayurMore: 'বিস্তারিত',
        body: 'ব্যায়াম, প্রাণায়াম, যোগ', bodyNote: 'সহজ অভ্যাস। জোর করবেন না; ব্যথা, গর্ভাবস্থা, উচ্চ রক্তচাপ বা অন্য অসুবিধা থাকলে আগে প্রশিক্ষক বা চিকিৎসকের পরামর্শ নিন।',
        watch: 'দেখে নিন (YouTube)', tasks: 'আজকের কাজ', gem: 'রত্ন', morning: 'সকাল', noon: 'দুপুর', evening: 'সন্ধ্যা' },
      ex: {
        tada: ['তাড়াসন', 'সোজা দাঁড়ান, দুই হাত মাথার ওপরে তুলে আঙুল জড়ান; শ্বাস নিতে নিতে গোড়ালি তুলে শরীর টানুন, ৫ শ্বাস ধরে রাখুন। ৩ বার।'],
        vrksha: ['বৃক্ষাসন', 'এক পায়ে দাঁড়ান, অন্য পায়ের পাতা ঊরুর ভেতরে রাখুন, হাত জোড় করে বুকের সামনে বা মাথার ওপরে। দুই পায়ে ৩০ সেকেন্ড করে।'],
        bhujanga: ['ভুজঙ্গাসন', 'উপুড় হয়ে শুয়ে কাঁধের নিচে হাত রাখুন; শ্বাস নিতে নিতে বুক তুলুন, কনুই সামান্য ভাঁজ থাকুক। ১৫–২০ সেকেন্ড, ৩ বার।'],
        walk: ['দ্রুত হাঁটা', 'রোজ ২০–৩০ মিনিট খোলা হাওয়ায় একটু জোরে হাঁটুন।'],
        nadi: ['অনুলোম-বিলোম (নাড়ীশোধন)', 'সোজা হয়ে বসুন; ডান বুড়ো আঙুলে ডান নাক বন্ধ করে বাঁ দিয়ে শ্বাস নিন, অনামিকায় বাঁ বন্ধ করে ডান দিয়ে ছাড়ুন; তারপর উল্টো। ধীরে, জোর ছাড়া, ৫ মিনিট।'],
        bhramari: ['ভ্রামরী', 'বসে চোখ বুজে আঙুলে কানের পাতা চেপে, শ্বাস ছাড়ার সময় মুখ বন্ধ রেখে ভ্রমরের মতো গুনগুন করুন। ৫–৭ বার।'],
        vajra: ['বজ্রাসন', 'হাঁটু মুড়ে গোড়ালির ওপর বসুন, পায়ের বুড়ো আঙুল দুটি ছুঁয়ে থাকবে; মেরুদণ্ড সোজা, হাত হাঁটুর ওপর, ধীরে শ্বাস। খাওয়ার পরেও করা যায়। ৫ মিনিট; হাঁটুতে ব্যথা থাকলে নিচে কুশন দিন।'],
        viparita: ['বিপরীতকরণী', 'দেয়ালের কাছে চিত হয়ে শুয়ে দুই পা দেয়ালে সোজা তুলে দিন, কোমরের নিচে একটা ভাঁজ করা কম্বল রাখতে পারেন; ধীরে শ্বাস নিন। ৩–৫ মিনিট। ঋতুস্রাবের সময় বা উচ্চ রক্তচাপ-চোখের চাপ থাকলে করবেন না।'] },
      k: { chart: 'জন্মকুণ্ডলী', varga: 'বর্গ', yogas: 'কুণ্ডলীর যোগ', yogaNote: 'শুধু যোগের নাম ও সংজ্ঞার শ্লোক — ফল দেখানো হয় না।', dasha: 'বিংশোত্তরী দশা', chain: 'এখন চলছে',
        lv: ['মহাদশা', 'অন্তর্দশা', 'প্রত্যন্তর্দশা', 'সূক্ষ্মদশা', 'প্রাণদশা'], sud: 'সুদর্শন চক্র', sudNote: 'ভেতর থেকে: লগ্ন, চন্দ্র, সূর্য — প্রতিটি বলয়ে বারো রাশি সেই বিন্দু থেকে।', tabChart: 'ছক ও দশা', tabVicara: 'বিচার', v: { nakH: 'জন্মনক্ষত্র', devLord: 'দেবতা {d} · অধিপতি {g}', rasiH: 'জন্মরাশি (চন্দ্ররাশি)', fullR: 'রাশি, রাশিপতি ও চন্দ্র বলী — ফল পূর্ণ', rasiNote: 'রাশি, রাশিপতি ও চন্দ্র বলী হলে এই ফল পূর্ণ মাত্রায় মেলে।', bhavaH: 'গ্রহ ও ভাব', inH: 'লগ্ন থেকে {n} নম্বর ভাবে', fr: { full: 'পূর্ণ ফল', three: 'প্রবল', half: 'মাঝারি', quarter: 'মৃদু', little: 'অল্প' }, bhavaNote: 'গ্রহ উচ্চে থাকলে পূর্ণ, মূলত্রিকোণে তিন-চতুর্থাংশ, নিজ রাশিতে অর্ধেক, মিত্ররাশিতে এক-চতুর্থাংশ, শত্রুরাশিতে অল্প ফল (বৃহজ্জাতক ২০.১১)। যে গ্রহের শুভ ফল নেই, তা এখানে দেখানো হয়নি।', dashaH: 'চলতি দশার ফল', goodD: 'অনুকূল দশা', foot: 'এখানে বৃহজ্জাতকের শুভ ইঙ্গিতগুলিই নিজের ভাষায় দেওয়া হয়েছে। জীবনের বড় সিদ্ধান্তের আগে অভিজ্ঞ জ্যোতিষীর পরামর্শ নিন।' }, lagnaAbbr: 'ল', lagnaFull: 'লগ্ন', st: { east: 'পূর্বভারতীয়', north: 'উত্তরভারতীয়', south: 'দক্ষিণভারতীয়' },
        y: { rajju: 'রজ্জু', musala: 'মুষল', nala: 'নল', vallaki: 'বল্লকী (বীণা)', damini: 'দামিনী', pasha: 'পাশ', kedara: 'কেদার', shula: 'শূল', yuga: 'যুগ', gola: 'গোল',
          sunapha: 'সুনফা', anapha: 'অনফা', durudhara: 'দুরুধরা', gajakesari: 'গজকেশরী', hamsa: 'হংস', shasha: 'শশ', rucaka: 'রুচক', bhadra: 'ভদ্র', malavya: 'মালব্য' },
        open: 'খুলুন', tap: 'চাপুন' },
      m: { title: 'এক বছরের মুহূর্ত', pick: 'কাজ বেছে নিন', computing: 'হিসাব চলছে… {d}/{n} দিন', found: '{n}টি দিনে শুদ্ধ সময়', none: 'এক বছরে শুদ্ধ সময় পাওয়া যায়নি।', again: 'আবার হিসাব',
        note: 'মুহূর্তচিন্তামণির নিয়মে সব সাধারণ বর্জনীয় ছেড়ে যে সময় শুদ্ধ। পরিবারের প্রথা ও পুরোহিতের মত চূড়ান্ত।', lagnas: 'লগ্ন',
        extra: { garbha: 'রজোদর্শনের পরের প্রথম চার রাত্রি, পিতামাতার শ্রাদ্ধদিন, গ্রহণদিন — এগুলি অ্যাপ দেখে না।', pumsavana: 'তৃতীয় মাসে (মুহূর্তচিন্তামণি ৫.১০); মাস ও মাসেশের বল অ্যাপ দেখে না।', simanta: 'ষষ্ঠ বা অষ্টম মাসে (৫.৮); মাস ও মাসেশের বল অ্যাপ দেখে না।', hala: 'জলরাশিতে চন্দ্র, শুক্র-চন্দ্রের বল ও হলচক্র অ্যাপ দেখে না।', bija: 'বীজচক্র অ্যাপ দেখে না।' },
        karma: { garbha: 'গর্ভাধান', pumsavana: 'পুংসবন', simanta: 'সীমন্তোন্নয়ন', hala: 'কৃষি — হলপ্রবাহ', bija: 'কৃষি — বীজবপন' }, milan: 'কোষ্ঠী মিলন' },
      st: { list: 'স্তোত্রসংগ্রহ', nava: 'নবগ্রহ' },
      tapHere: 'চাপুন', back: 'ফিরুন',
    },
    hi: {
      h: { profile: 'प्रोफ़ाइल', tag: 'ज्योतिष · साधना · मुहूर्त', settings: 'सेटिंग्स', choose: 'इस प्रोफ़ाइल में प्रवेश', edit: 'बदलें', del: 'हटाएँ' },
      ck: { dina: 'आज का दिन', sadhana: 'आज की साधना', muhurta: 'मुहूर्त', kundali: 'कुण्डली', stotra: 'स्तोत्र', agami: 'आगामी दिनों की साधना', ratna: 'रत्न', ayurveda: 'आयुर्वेद', more: 'सेटिंग्स' },
      ag: { pick: 'तिथि चुनें (आगामी ६ महीनों में)', show: 'साधना देखें', tomorrow: 'कल', day2: 'परसों', week: 'एक सप्ताह बाद', out: 'आज से ६ महीनों के भीतर की कोई तिथि चुनें।', future: 'यह आगामी दिन की साधना है — जप गिनना और टिक करना उसी दिन होगा।', other: 'दूसरी तिथि' },
      d: { clock: 'वैदिक घड़ी', since: 'सूर्योदय से', ghati: 'घटी', pala: 'पल', vipala: 'विपल', prana: 'प्राण', muhurta: 'मुहूर्त', kala: 'कला', kashtha: 'काष्ठा', nimesha: 'निमेष',
        nimeshaNote: 'एक निमेष अभी ≈ {s} सेकंड (मनुस्मृति १.६४ के अनुसार)। क्षण का मान ग्रन्थभेद से भिन्न है, इसलिए नहीं दिखाया।',
        sky: 'आकाश', sunrise: 'सूर्योदय', sunset: 'सूर्यास्त', noon: 'मध्याह्न', midnight: 'मध्यरात्रि', moonrise: 'चन्द्रोदय', moonset: 'चन्द्रास्त', nextDay: '(अगले दिन)', none: 'आज नहीं',
        panchanga: 'पञ्चाङ्ग', vara: 'वार', tithi: 'तिथि', paksha: 'पक्ष', nak: 'नक्षत्र', yoga: 'योग', karana: 'करण', masa: 'चान्द्र मास', till: '{t} तक',
        sunNak: 'सूर्य का नक्षत्र', sunRashi: 'सूर्य की राशि', moonRashi: 'चन्द्र की राशि', phase: 'चन्द्रकला', lit: '{p}% प्रकाशित', waxing: 'शुक्लपक्ष — बढ़ रहा', waning: 'कृष्णपक्ष — घट रहा',
        periods: 'दिन का समय-विभाग', text: 'ग्रन्थोक्त (मुहूर्तमार्तण्ड)', custom: 'अन्य समय-विभाग', chogDay: 'दिन का चौघड़िया', chogNight: 'रात का चौघड़िया', hora: 'होरा', now: 'अभी', special: 'आज के विशेष योग',
        w: { baradosha: 'वारवेला (अर्धयाम)', kulikaDay: 'कुलिक (दिन)', kulikaNight: 'कुलिक (रात्रि)', kala: 'काल', kantaka: 'कण्टक', yamaghanta: 'यमघण्ट', durmuhurta: 'दुर्मुहूर्त', vishaghati: 'विषघटी', abhijit: 'अभिजित् मुहूर्त' },
        c: { brahma: 'ब्राह्ममुहूर्त', rahu: 'राहुकाल', yama: 'यमगण्ड', gulika: 'गुलिक काल', pradosha: 'प्रदोष' },
        ch: { amrita: 'अमृत', shubha: 'शुभ', labha: 'लाभ', cala: 'चल', udvega: 'उद्वेग', kala: 'काल', roga: 'रोग' },
        avoid: 'शुभ कार्य टालने का समय', fine: 'शुभ समय' },
      s: { wake: 'जागरण', prepT: 'स्नान, तिलक और वस्त्र', prepB: 'स्नान के बाद तिलक: {tilak}। वस्त्र का रंग: {colour}।', japaPart: 'इस समय {n} बार', japaT: 'नामजप', ayurT: 'दोपहर के भोजन में', stotraHow: 'पूरा स्तोत्र पढ़ें; समय कम हो तो ध्यानमन्त्र पढ़कर मूल स्तोत्र पढ़ें; पढ़ न सकें तो YouTube पर सुनें।', readAll: 'पूरा पाठ', readShort: 'ध्यान और स्तोत्र', numShort: 'शुभ अंक', slot0: 'प्रभात', slot1: 'मध्याह्न से पहले', slot2: 'सन्ध्या', slot3: 'रात्रि', seva: 'आपकी आज की ग्रहसेवा', sevaF: 'उस दिन की ग्रहसेवा', tg: { natal: 'जन्मकुण्डली', maha: 'महादशा', antara: 'अन्तर्दशा', pratyantara: 'प्रत्यन्तर्दशा', sukshma: 'सूक्ष्मदशा', prana: 'प्राणदशा', gochara: 'गोचर' }, pujaT: 'पूजा', danaT: 'आज का दान', snanaT: 'स्नान के जल में मिलाकर', taraH: 'आज का तारा-दान', taraHF: 'उस दिन का तारा-दान', taraLine: 'आज का नक्षत्र आपके जन्मनक्षत्र से गिनने पर जिस तारा में पड़ता है, उसके लिए मुहूर्तचिन्तामणि {item} के दान की बात कहती है। {to} कैसे: सुबह स्नान के बाद, सामर्थ्य अनुसार मात्रा (कम से कम एक मुट्ठी) साफ़ काग़ज़ की थैली या पात्र में लेकर दोनों हाथों से दें; मन में कहें — “सबका मंगल हो”। दान के बदले कुछ न माँगें।', taraTo: { shaka: 'किसे या कहाँ: मन्दिर की भोगशाला में, या किसी ज़रूरतमन्द परिवार को।', guda: 'किसे या कहाँ: मन्दिर में प्रसाद के लिए, या किसी ज़रूरतमन्द व्यक्ति या बच्चे को।', lavana: 'किसे या कहाँ: किसी ज़रूरतमन्द परिवार को रसोई के लिए, या मन्दिर की रसोई में।', tila_svarna: 'किसे या कहाँ: मन्दिर में पुरोहित के हाथ में; सोने के बदले उसका मूल्य किसी सत्कार्य में दे सकते हैं।' }, gift: { shaka: 'शाक-सब्ज़ी', guda: 'गुड़', lavana: 'नमक', tila_svarna: 'तिल, साथ में सामर्थ्य अनुसार सोना या उसका मूल्य' }, colourNote2: 'प्रधान ग्रह {g} का रंग', numNote2: 'प्रधान ग्रह और महादशापति के अंक।', bodyFor: 'कुण्डली के दोष {d} के अनुसार चुना गया।', stotraH: 'आज का स्तोत्रपाठ', stotraHF: 'उस दिन का स्तोत्रपाठ', forMaha: 'महादशापति {g} के लिए', forAntara: 'अन्तर्दशापति {g} के लिए', forIshta: 'इष्टदेवता के लिए', read: 'पाठ करें', wakeTF: 'ब्राह्ममुहूर्त में उठना — उस दिन {a}–{b}', japaF: 'उस दिन का नामजप', mahaF: 'उस दिन तीन समय {n}-{n}', malaF: 'उस दिन १ माला ({n})', colourF: 'उस दिन के वस्त्र का रंग', tilak: 'आज का तिलक', tilakF: 'उस दिन का तिलक',  dikLineF: 'उस दिन {d} दिशा में दिक्शूल (मुहूर्तमार्तण्ड ७.२)। उस ओर जाना ही हो तो निकलने से पहले {f} खाकर निकलें (७.६)।', numF: 'उस दिन के शुभ अंक', tasksF: 'उस दिन के कार्य', ayurF: 'आयुर्वेद — उस दिन का आहार-पथ्य', wakeT: 'ब्राह्ममुहूर्त में उठना — आज {a}–{b}', navagraha: 'नवग्रह स्तोत्र (व्यास)', navaNote: 'सुबह स्नान के बाद पाठ। पाठ पूरा होने पर टिक करें।',
        listen: 'पढ़ने में कठिनाई हो तो सुनें (YouTube)', japa: 'आज का नामजप', japaNote: 'नाममन्त्र। कुल जपसंख्या भावप्रकाश १२.१२ से; महादशापति का जप ४० दिनों और दिन के तीन समयों में बँटा, अन्य ग्रहों का प्रतिदिन एक माला (१०८)।',
        maha: 'आज तीन समय {n}-{n}', mala: 'आज १ माला ({n})', count: 'गिनें', done: 'पूर्ण', colour: 'आज के वस्त्र का रंग', colourNote: 'वारेश का रंग (बृहज्जातक २.५)',
        dik: 'दिक्शूल', dikLine: 'आज {d} दिशा में दिक्शूल (मुहूर्तमार्तण्ड ७.२)। उस ओर जाना ही हो तो निकलने से पहले {f} खाकर निकलें (७.६)।',
        dikDana: 'और भी कर सकते हैं: पक्षियों को दाना, किसी याचक को कुछ देना, या मन्दिर में प्रणाम करके जाना।',
        num: 'आज के शुभ अंक', numNote: 'वारेश और महादशापति के अंक।',
        ayur: 'आयुर्वेद — आज का आहार-पथ्य', ayurLine: 'कुण्डली के अनुसार दोष: {d}। शार्ङ्गधरसंहिता की सरल विधियाँ:', ayurMore: 'विस्तार',
        body: 'व्यायाम, प्राणायाम, योग', bodyNote: 'सरल अभ्यास। ज़ोर न लगाएँ; दर्द, गर्भावस्था, उच्च रक्तचाप या अन्य कठिनाई हो तो पहले प्रशिक्षक या चिकित्सक से पूछें।',
        watch: 'देखें (YouTube)', tasks: 'आज के कार्य', gem: 'रत्न', morning: 'सुबह', noon: 'दोपहर', evening: 'शाम' },
      ex: {
        tada: ['ताड़ासन', 'सीधे खड़े होकर दोनों हाथ सिर के ऊपर उँगलियाँ फँसाकर उठाएँ; साँस लेते हुए एड़ियाँ उठाकर शरीर खींचें, ५ साँस रुकें। ३ बार।'],
        vrksha: ['वृक्षासन', 'एक पैर पर खड़े हों, दूसरे पैर का तलवा जाँघ के भीतर रखें, हाथ जोड़कर छाती के सामने या सिर के ऊपर। दोनों पैरों पर ३० सेकंड।'],
        bhujanga: ['भुजंगासन', 'पेट के बल लेटकर हथेलियाँ कंधों के नीचे रखें; साँस लेते हुए छाती उठाएँ, कोहनियाँ थोड़ी मुड़ी रहें। १५–२० सेकंड, ३ बार।'],
        walk: ['तेज़ चलना', 'रोज़ २०–३० मिनट खुली हवा में थोड़ा तेज़ चलें।'],
        nadi: ['अनुलोम-विलोम (नाड़ीशोधन)', 'सीधे बैठें; दाएँ अँगूठे से दायाँ नथुना बन्द कर बाएँ से साँस लें, अनामिका से बायाँ बन्द कर दाएँ से छोड़ें; फिर उलटा। धीरे, बिना ज़ोर, ५ मिनट।'],
        bhramari: ['भ्रामरी', 'बैठकर आँखें बन्द करें, उँगलियों से कान बन्द करें, साँस छोड़ते हुए मुँह बन्द रखकर भौंरे-सा गुंजन करें। ५–७ बार।'],
        vajra: ['वज्रासन', 'घुटने मोड़कर एड़ियों पर बैठें, पैरों के अँगूठे छूते रहें; रीढ़ सीधी, हाथ घुटनों पर, धीमी साँस। भोजन के बाद भी कर सकते हैं। ५ मिनट; घुटने में दर्द हो तो नीचे गद्दी रखें।'],
        viparita: ['विपरीतकरणी', 'दीवार के पास पीठ के बल लेटकर दोनों पैर दीवार पर सीधे ऊपर टिकाएँ, कमर के नीचे मुड़ा कम्बल रख सकते हैं; धीरे साँस लें। ३–५ मिनट। मासिक धर्म में या उच्च रक्तचाप-आँख के दबाव में न करें।'] },
      k: { chart: 'जन्मकुण्डली', varga: 'वर्ग', yogas: 'कुण्डली के योग', yogaNote: 'केवल योग का नाम और लक्षण-श्लोक — फल नहीं दिखाया जाता।', dasha: 'विंशोत्तरी दशा', chain: 'अभी चल रही',
        lv: ['महादशा', 'अन्तर्दशा', 'प्रत्यन्तर्दशा', 'सूक्ष्मदशा', 'प्राणदशा'], sud: 'सुदर्शन चक्र', sudNote: 'भीतर से: लग्न, चन्द्र, सूर्य — हर वलय में बारह राशियाँ उसी बिन्दु से।', tabChart: 'कुण्डली और दशा', tabVicara: 'विचार', v: { nakH: 'जन्मनक्षत्र', devLord: 'देवता {d} · स्वामी {g}', rasiH: 'जन्मराशि (चन्द्रराशि)', fullR: 'राशि, राशीश और चन्द्र बली — फल पूर्ण', rasiNote: 'राशि, राशीश और चन्द्र बली हों तो यह फल पूर्ण मात्रा में मिलता है।', bhavaH: 'ग्रह और भाव', inH: 'लग्न से {n}वें भाव में', fr: { full: 'पूर्ण फल', three: 'प्रबल', half: 'मध्यम', quarter: 'मृदु', little: 'अल्प' }, bhavaNote: 'ग्रह उच्च में पूर्ण, मूलत्रिकोण में तीन-चौथाई, स्वराशि में आधा, मित्रराशि में एक-चौथाई, शत्रुराशि में अल्प फल देता है (बृहज्जातक २०.११)। जिस ग्रह का शुभ फल नहीं है, वह यहाँ नहीं दिखाया गया।', dashaH: 'चालू दशा का फल', goodD: 'अनुकूल दशा', foot: 'यहाँ बृहज्जातक के शुभ संकेत अपनी भाषा में दिए गए हैं। जीवन के बड़े निर्णय से पहले अनुभवी ज्योतिषी से परामर्श करें।' }, lagnaAbbr: 'ल', lagnaFull: 'लग्न', st: { east: 'पूर्व भारतीय', north: 'उत्तर भारतीय', south: 'दक्षिण भारतीय' },
        y: { rajju: 'रज्जु', musala: 'मुसल', nala: 'नल', vallaki: 'वल्लकी (वीणा)', damini: 'दामिनी', pasha: 'पाश', kedara: 'केदार', shula: 'शूल', yuga: 'युग', gola: 'गोल',
          sunapha: 'सुनफा', anapha: 'अनफा', durudhara: 'दुरुधरा', gajakesari: 'गजकेसरी', hamsa: 'हंस', shasha: 'शश', rucaka: 'रुचक', bhadra: 'भद्र', malavya: 'मालव्य' },
        open: 'खोलें', tap: 'दबाएँ' },
      m: { title: 'एक वर्ष के मुहूर्त', pick: 'कार्य चुनें', computing: 'गणना चल रही… {d}/{n} दिन', found: '{n} दिनों में शुद्ध समय', none: 'एक वर्ष में शुद्ध समय नहीं मिला।', again: 'फिर गणना',
        note: 'मुहूर्तचिन्तामणि के नियमों से, सभी सामान्य वर्ज्य छोड़कर जो समय शुद्ध है। कुल-परम्परा और पुरोहित का मत अन्तिम है।', lagnas: 'लग्न',
        extra: { garbha: 'रजोदर्शन के बाद की पहली चार रात्रियाँ, माता-पिता का श्राद्धदिन, ग्रहणदिन — ऐप नहीं देखता।', pumsavana: 'तीसरे मास में (मुहूर्तचिन्तामणि ५.१०); मास और मासेश का बल ऐप नहीं देखता।', simanta: 'छठे या आठवें मास में (५.८); मास और मासेश का बल ऐप नहीं देखता।', hala: 'जलराशि में चन्द्र, शुक्र-चन्द्र का बल और हलचक्र ऐप नहीं देखता।', bija: 'बीजचक्र ऐप नहीं देखता।' },
        karma: { garbha: 'गर्भाधान', pumsavana: 'पुंसवन', simanta: 'सीमन्तोन्नयन', hala: 'कृषि — हलप्रवाह', bija: 'कृषि — बीजवपन' }, milan: 'कुण्डली मिलान' },
      st: { list: 'स्तोत्र-संग्रह', nava: 'नवग्रह' },
      tapHere: 'दबाएँ', back: 'वापस',
    },
    en: {
      h: { profile: 'Profile', tag: 'Jyotiṣa · Sādhanā · Muhūrta', settings: 'Settings', choose: 'Enter this profile', edit: 'Edit', del: 'Delete' },
      ck: { dina: 'Today', sadhana: 'Today\'s sādhanā', muhurta: 'Muhūrta', kundali: 'Kuṇḍalī', stotra: 'Stotra', agami: 'Sādhanā for a coming day', ratna: 'Gems', ayurveda: 'Āyurveda', more: 'Settings' },
      ag: { pick: 'Choose a date (within the next 6 months)', show: 'Show the sādhanā', tomorrow: 'Tomorrow', day2: 'Day after', week: 'In a week', out: 'Choose a date within six months from today.', future: 'This is the sādhanā for a coming day — counting japa and ticking are done on that day.', other: 'Another date' },
      d: { clock: 'Vedic clock', since: 'since sunrise', ghati: 'ghaṭī', pala: 'pala', vipala: 'vipala', prana: 'prāṇa', muhurta: 'muhūrta', kala: 'kalā', kashtha: 'kāṣṭhā', nimesha: 'nimeṣa',
        nimeshaNote: 'One nimeṣa now ≈ {s} seconds (by Manusmṛti 1.64). The kṣaṇa differs from text to text, so it is not shown.',
        sky: 'Sky', sunrise: 'Sunrise', sunset: 'Sunset', noon: 'Midday', midnight: 'Midnight', moonrise: 'Moonrise', moonset: 'Moonset', nextDay: '(next day)', none: 'none today',
        panchanga: 'Pañcāṅga', vara: 'Day', tithi: 'Tithi', paksha: 'Pakṣa', nak: 'Nakṣatra', yoga: 'Yoga', karana: 'Karaṇa', masa: 'Lunar month', till: 'till {t}',
        sunNak: 'Sun\'s nakṣatra', sunRashi: 'Sun\'s sign', moonRashi: 'Moon\'s sign', phase: 'Moon\'s phase', lit: '{p}% lit', waxing: 'Śukla pakṣa — waxing', waning: 'Kṛṣṇa pakṣa — waning',
        periods: 'Periods of the day', text: 'From the text (Muhūrtamārtaṇḍa)', custom: 'More periods of the day', chogDay: 'Day choghaḍiyā', chogNight: 'Night choghaḍiyā', hora: 'Horā', now: 'now', special: 'Today\'s special yogas',
        w: { baradosha: 'Vāravelā (ardhayāma)', kulikaDay: 'Kulika (day)', kulikaNight: 'Kulika (night)', kala: 'Kāla', kantaka: 'Kaṇṭaka', yamaghanta: 'Yamaghaṇṭa', durmuhurta: 'Durmuhūrta', vishaghati: 'Viṣaghaṭī', abhijit: 'Abhijit muhūrta' },
        c: { brahma: 'Brāhma muhūrta', rahu: 'Rāhukāla', yama: 'Yamagaṇḍa', gulika: 'Gulika kāla', pradosha: 'Pradoṣa' },
        ch: { amrita: 'Amṛta', shubha: 'Śubha', labha: 'Lābha', cala: 'Cala', udvega: 'Udvega', kala: 'Kāla', roga: 'Roga' },
        avoid: 'kept free of auspicious work', fine: 'auspicious time' },
      s: { wake: 'Waking', prepT: 'Bath, tilaka and clothes', prepB: 'After bathing, tilaka: {tilak}. Colour to wear: {colour}.', japaPart: '{n} times now', japaT: 'Name-japa', ayurT: 'At the midday meal', stotraHow: 'Recite the whole stotra; if time is short, read the dhyāna verse and then the stotra itself; if you cannot read it, listen on YouTube.', readAll: 'Whole text', readShort: 'Dhyāna and stotra', numShort: 'Numbers', slot0: 'Morning', slot1: 'Before midday', slot2: 'Evening', slot3: 'Night', seva: 'Your graha-sevā today', sevaF: 'Graha-sevā for that day', tg: { natal: 'birth chart', maha: 'mahādaśā', antara: 'antardaśā', pratyantara: 'pratyantardaśā', sukshma: 'sūkṣmadaśā', prana: 'prāṇadaśā', gochara: 'transit' }, pujaT: 'Worship', danaT: 'Today\'s gift', snanaT: 'In the bath water', taraH: 'Today\'s tārā gift', taraHF: 'Tārā gift for that day', taraLine: 'Counted from your birth nakṣatra, today\'s nakṣatra falls in a tārā for which the Muhūrtacintāmaṇi prescribes a gift of {item}. {to} How: in the morning after your bath, take a quantity you can afford (at least a handful) in a clean paper bag or vessel and give it with both hands, thinking “may all be well”. Ask nothing in return.', taraTo: { shaka: 'To whom or where: a temple kitchen, or a family in need.', guda: 'To whom or where: a temple, for prasāda, or a person or child in need.', lavana: 'To whom or where: a family in need, for their cooking, or a temple kitchen.', tila_svarna: 'To whom or where: into the hands of a temple priest; in place of gold, its value may go to a good cause.' }, gift: { shaka: 'vegetables', guda: 'jaggery', lavana: 'salt', tila_svarna: 'sesame, with gold or its value as you can' }, colourNote2: 'colour of the main graha, {g}', numNote2: 'Numbers of the main graha and the mahādaśā lord.', bodyFor: 'Chosen for the chart\'s doṣa, {d}.', stotraH: 'Today\'s stotra recitation', stotraHF: 'Stotra recitation for that day', forMaha: 'for the mahādaśā lord, {g}', forAntara: 'for the antardaśā lord, {g}', forIshta: 'for the iṣṭa-devatā', read: 'Recite', wakeTF: 'Rise in the brāhma muhūrta — that day {a}–{b}', japaF: 'Nāma-japa for that day', mahaF: 'that day {n} at each of three times', malaF: 'that day 1 mālā ({n})', colourF: 'Colour to wear that day', tilak: 'Today\'s tilaka', tilakF: 'Tilaka for that day',  dikLineF: 'That day the dikśūla is in the {d} (Muhūrtamārtaṇḍa 7.2). If you must go that way, eat {f} before setting out (7.6).', numF: 'Numbers for that day', tasksF: 'Tasks for that day', ayurF: 'Āyurveda — food and regimen for that day', wakeT: 'Rise in the brāhma muhūrta — today {a}–{b}', navagraha: 'Navagraha stotra (Vyāsa)', navaNote: 'Recite in the morning after bathing. Tick when done.',
        listen: 'Listen if reading is hard (YouTube)', japa: 'Today\'s nāma-japa', japaNote: 'Name-mantras. Total count from Bhāvaprakāśa 12.12; the mahādaśā lord\'s japa is spread over 40 days and three times a day, the others one mālā (108) a day.',
        maha: 'today {n} at each of three times', mala: 'today 1 mālā ({n})', count: 'Count', done: 'Complete', colour: 'Colour to wear today', colourNote: 'colour of the day-lord (Bṛhajjātaka 2.5)',
        dik: 'Dikśūla', dikLine: 'Today the dikśūla is in the {d} (Muhūrtamārtaṇḍa 7.2). If you must go that way, eat {f} before setting out (7.6).',
        dikDana: 'You may also feed birds, give something to someone who asks, or bow at a temple before going.',
        num: 'Today\'s numbers', numNote: 'Numbers of the day-lord and the mahādaśā lord.',
        ayur: 'Āyurveda — today\'s food and regimen', ayurLine: 'Doṣa from the chart: {d}. Simple Śārṅgadhara preparations:', ayurMore: 'Details',
        body: 'Exercise, prāṇāyāma, yoga', bodyNote: 'Simple practice. Never force; with pain, pregnancy, high blood pressure or any difficulty ask a trainer or doctor first.',
        watch: 'Watch (YouTube)', tasks: 'Today\'s tasks', gem: 'Gems', morning: 'Morning', noon: 'Midday', evening: 'Evening' },
      ex: {
        tada: ['Tāḍāsana', 'Stand straight, raise both arms overhead with fingers interlaced; breathing in, rise on the toes and stretch, hold 5 breaths. 3 times.'],
        vrksha: ['Vṛkṣāsana', 'Stand on one leg with the other sole on the inner thigh, palms joined at the chest or overhead. 30 seconds on each leg.'],
        bhujanga: ['Bhujaṅgāsana', 'Lie face down, palms under the shoulders; breathing in, lift the chest, elbows slightly bent. 15–20 seconds, 3 times.'],
        walk: ['Brisk walk', '20–30 minutes a day, a little brisk, in open air.'],
        nadi: ['Anuloma-viloma (nāḍīśodhana)', 'Sit straight; close the right nostril with the right thumb and breathe in through the left, close the left with the ring finger and breathe out through the right; then reverse. Slow, without force, 5 minutes.'],
        bhramari: ['Bhrāmarī', 'Sit with eyes closed, ears closed with the fingers; breathing out with the mouth shut, hum like a bee. 5–7 rounds.'],
        vajra: ['Vajrāsana', 'Kneel and sit back on the heels, big toes touching; spine straight, hands on the knees, slow breath. It may be done after meals too. 5 minutes; put a cushion under you if the knees hurt.'],
        viparita: ['Viparītakaraṇī', 'Lie on your back by a wall and rest both legs straight up the wall, a folded blanket under the hips if you like; breathe slowly. 3–5 minutes. Skip it during menstruation or with high blood pressure or eye pressure.'] },
      k: { chart: 'Birth chart', varga: 'Varga', yogas: 'Yogas in the chart', yogaNote: 'Only the yoga\'s name and the verse that defines it — no results are shown.', dasha: 'Viṃśottarī daśā', chain: 'Running now',
        lv: ['Mahādaśā', 'Antardaśā', 'Pratyantardaśā', 'Sūkṣmadaśā', 'Prāṇadaśā'], sud: 'Sudarśana cakra', sudNote: 'From inside: lagna, Moon, Sun — each ring the twelve signs counted from that point.', tabChart: 'Chart and daśā', tabVicara: 'Reading', v: { nakH: 'Birth nakṣatra', devLord: 'deity {d} · lord {g}', rasiH: 'Birth sign (Moon sign)', fullR: 'sign, its lord and the Moon strong — full result', rasiNote: 'The result is full when the sign, its lord and the Moon are strong.', bhavaH: 'Grahas and houses', inH: 'house {n} from the lagna', fr: { full: 'full', three: 'strong', half: 'moderate', quarter: 'mild', little: 'slight' }, bhavaNote: 'A graha gives its result in full when exalted, three-quarters in mūlatrikoṇa, half in its own sign, a quarter in a friend\'s, a little in an enemy\'s (Bṛhajjātaka 20.11). Grahas with no favourable result are not shown.', dashaH: 'The running daśā', goodD: 'favourable daśā', foot: 'This gives, in our own words, the favourable indications of Bṛhajjātaka. Consult an experienced astrologer before major decisions.' }, lagnaAbbr: 'As', lagnaFull: 'Lagna', st: { east: 'East Indian', north: 'North Indian', south: 'South Indian' },
        y: { rajju: 'Rajju', musala: 'Musala', nala: 'Nala', vallaki: 'Vallakī (Vīṇā)', damini: 'Dāminī', pasha: 'Pāśa', kedara: 'Kedāra', shula: 'Śūla', yuga: 'Yuga', gola: 'Gola',
          sunapha: 'Sunaphā', anapha: 'Anaphā', durudhara: 'Durudharā', gajakesari: 'Gajakesarī', hamsa: 'Haṃsa', shasha: 'Śaśa', rucaka: 'Rucaka', bhadra: 'Bhadra', malavya: 'Mālavya' },
        open: 'Open', tap: 'Tap' },
      m: { title: 'Muhūrta for a year', pick: 'Choose the work', computing: 'Computing… {d}/{n} days', found: 'Clear times on {n} days', none: 'No clear time found in a year.', again: 'Compute again',
        note: 'Times clear by the rules of Muhūrtacintāmaṇi, all common exclusions left out. Family custom and the priest\'s word are final.', lagnas: 'Lagna',
        extra: { garbha: 'The first four nights after menses, parents\' śrāddha days and eclipse days are not checked.', pumsavana: 'In the third month (Muhūrtacintāmaṇi 5.10); the month and the month-lord\'s strength are not checked.', simanta: 'In the sixth or eighth month (5.8); the month and the month-lord\'s strength are not checked.', hala: 'Moon in a watery sign, Venus–Moon strength and the hala-cakra are not checked.', bija: 'The bīja-cakra is not checked.' },
        karma: { garbha: 'Garbhādhāna', pumsavana: 'Puṃsavana', simanta: 'Sīmantonnayana', hala: 'Agriculture — ploughing', bija: 'Agriculture — sowing' }, milan: 'Chart matching' },
      st: { list: 'Stotra collection', nava: 'Navagraha' },
      tapHere: 'Tap', back: 'Back',
    },
  };
  for (const l of Object.keys(X)) Object.assign(UI[l], { v18: X[l] });
  const T = (k, v) => t('v18.' + k, v);
  const LANG = () => l0();
  const sc = () => settings().script;
  const scr = d => { const s = sc(); return s === 'deva' ? d : s === 'iast' ? Translit.toIAST(d) : Translit.render(d, 'bn'); };

  const YOGA = { bn: ['বিষ্কম্ভ', 'প্রীতি', 'আয়ুষ্মান', 'সৌভাগ্য', 'শোভন', 'অতিগণ্ড', 'সুকর্মা', 'ধৃতি', 'শূল', 'গণ্ড', 'বৃদ্ধি', 'ধ্রুব', 'ব্যাঘাত', 'হর্ষণ', 'বজ্র', 'সিদ্ধি', 'ব্যতীপাত', 'বরীয়ান', 'পরিঘ', 'শিব', 'সিদ্ধ', 'সাধ্য', 'শুভ', 'শুক্ল', 'ব্রহ্ম', 'ঐন্দ্র', 'বৈধৃতি'],
    hi: ['विष्कम्भ', 'प्रीति', 'आयुष्मान्', 'सौभाग्य', 'शोभन', 'अतिगण्ड', 'सुकर्मा', 'धृति', 'शूल', 'गण्ड', 'वृद्धि', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतीपात', 'वरीयान्', 'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'ऐन्द्र', 'वैधृति'],
    en: ['Viṣkambha', 'Prīti', 'Āyuṣmān', 'Saubhāgya', 'Śobhana', 'Atigaṇḍa', 'Sukarmā', 'Dhṛti', 'Śūla', 'Gaṇḍa', 'Vṛddhi', 'Dhruva', 'Vyāghāta', 'Harṣaṇa', 'Vajra', 'Siddhi', 'Vyatīpāta', 'Varīyān', 'Parigha', 'Śiva', 'Siddha', 'Sādhya', 'Śubha', 'Śukla', 'Brahma', 'Aindra', 'Vaidhṛti'] };
  const KAR_BN = ['বব', 'বালব', 'কৌলব', 'তৈতিল', 'গর', 'বণিজ', 'বিষ্টি', 'শকুনি', 'চতুষ্পদ', 'নাগ', 'কিংস্তুঘ্ন'];
  const KAR = { bn: KAR_BN, hi: ['बव', 'बालव', 'कौलव', 'तैतिल', 'गर', 'वणिज', 'विष्टि', 'शकुनि', 'चतुष्पद', 'नाग', 'किंस्तुघ्न'], en: ['Bava', 'Bālava', 'Kaulava', 'Taitila', 'Gara', 'Vaṇija', 'Viṣṭi', 'Śakuni', 'Catuṣpada', 'Nāga', 'Kiṃstughna'] };
  const DIRS = { bn: ['পূর্ব', 'দক্ষিণ', 'পশ্চিম', 'উত্তর'], hi: ['पूर्व', 'दक्षिण', 'पश्चिम', 'उत्तर'], en: ['east', 'south', 'west', 'north'] };
  const FOOD = { bn: ['ঘি', 'দুধ', 'গুড়', 'তিল', 'দই', 'যব', 'মাষকলাই'], hi: ['घी', 'दूध', 'गुड़', 'तिल', 'दही', 'जौ', 'उड़द'], en: ['ghee', 'milk', 'jaggery', 'sesame', 'curd', 'barley', 'black gram'] };
  const SHULA_V = [[1, 6], [4], [0, 5], [2, 3]];   // mm 7.2 vāraśūla: east Mon Sat, south Thu, west Sun Fri, north Tue Wed
  const COLOUR = { bn: { su: 'তামাটে', mo: 'সাদা', ma: 'গাঢ় লাল', me: 'সবুজ', ju: 'হলুদ', ve: 'রঙিন (চিত্রবিচিত্র)', sa: 'কালো' },
    hi: { su: 'ताम्र-वर्ण', mo: 'सफ़ेद', ma: 'गहरा लाल', me: 'हरा', ju: 'पीला', ve: 'रंग-बिरंगा', sa: 'काला' },
    en: { su: 'copper', mo: 'white', ma: 'deep red', me: 'green', ju: 'yellow', ve: 'many-coloured', sa: 'black' } };
  const SWATCH = { su: '#b4532a', mo: '#ffffff', ma: '#8b0000', me: '#1f9d55', ju: '#f2c200', ve: 'conic-gradient(#ff2d55,#ffd166,#7cffcb,#5ec8ff,#c77dff,#ff2d55)', sa: '#111' };
  // the forehead mark by weekday (gathered from present-day practice; sources differ on some days)
  const TILAK = {
    bn: { su: 'রক্তচন্দন বা লাল চন্দনের তিলক — সূর্যদেবের দিন', mo: 'সাদা চন্দন বা ভস্মের তিলক — শিবের দিন', ma: 'সিঁদুরের তিলক — হনুমানজির দিন', me: 'হলুদ ও কেশর মেশানো তিলক — গণেশের দিন',
      ju: 'হলুদ বা হলুদ চন্দনের তিলক — বিষ্ণুর দিন', ve: 'কুমকুম বা লাল চন্দনের তিলক (সাদা চন্দনও হয়) — লক্ষ্মীর দিন', sa: 'লাল চন্দনের তিলক — শনিদেবের দিন' },
    hi: { su: 'रक्तचन्दन या लाल चन्दन का तिलक — सूर्यदेव का दिन', mo: 'सफ़ेद चन्दन या भस्म का तिलक — शिव का दिन', ma: 'सिन्दूर का तिलक — हनुमानजी का दिन', me: 'हल्दी और केसर मिला तिलक — गणेश का दिन',
      ju: 'हल्दी या पीले चन्दन का तिलक — विष्णु का दिन', ve: 'कुमकुम या लाल चन्दन का तिलक (सफ़ेद चन्दन भी) — लक्ष्मी का दिन', sa: 'लाल चन्दन का तिलक — शनिदेव का दिन' },
    en: { su: 'Red sandal (rakta-candana) — the Sun\'s day', mo: 'White sandal or sacred ash — Śiva\'s day', ma: 'Vermilion (sindūra) — Hanumān\'s day', me: 'Turmeric mixed with saffron — Gaṇeśa\'s day',
      ju: 'Turmeric or yellow sandal — Viṣṇu\'s day', ve: 'Kumkum or red sandal (white sandal also) — Lakṣmī\'s day', sa: 'Red sandal — Śani\'s day' } };
  const TILAK_HOW = { bn: 'স্নান ও পূজার পরে, ঠাকুরকে নিবেদন করা চন্দন বা সিঁদুর থেকে নিয়ে কপালে দুই ভুরুর মাঝখানের ওপরে দিন। চাইলে তিলকের ওপরে দুটি অক্ষত চাল দিতে পারেন।',
    hi: 'स्नान और पूजा के बाद, देवता को अर्पित चन्दन या सिन्दूर से लेकर माथे पर भौंहों के बीच के ऊपर लगाएँ। चाहें तो तिलक पर दो अक्षत चावल भी लगा सकते हैं।',
    en: 'After bathing and worship, take the sandal or vermilion offered to the deity and apply it on the forehead above the space between the brows. A couple of unbroken rice grains (akṣata) may be set on it.' };
  // the collection's stotra for each graha's deity: [full, short] — Sūrya; Bhavānī/Durgā (Moon); Hanumān (Mars, Saturn); Viṣṇu (Mercury);
  // Śiva (Jupiter, as in Jātakapārijāta 13.2); Lakṣmī (Venus); Durgā (Rāhu); Gaṇeśa (Ketu)
  // exercise by the chart's doṣa: kapha — brisk and warming; pitta — cooling and calm; vāta — slow and grounding
  const EXD = { kapha: ['walk', 'tada', 'bhujanga', 'nadi'], pitta: ['nadi', 'bhramari', 'vrksha', 'viparita'], vata: ['nadi', 'vajra', 'bhramari', 'vrksha'] };
  const STOTRA_FOR = { su: [5, 24], mo: [20, 27], ma: [11, 11], me: [2, 25], ju: [3, 26], ve: [15, 15], sa: [11, 11], ra: [4, 27], ke: [1, 23] };
  const NUM = { su: 1, mo: 2, ju: 3, ra: 4, me: 5, ve: 6, ke: 7, sa: 8, ma: 9 };
  const VK = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'];
  const NAMA = { su: 'ॐ सूर्याय नमः', mo: 'ॐ चन्द्राय नमः', ma: 'ॐ मङ्गलाय नमः', me: 'ॐ बुधाय नमः', ju: 'ॐ बृहस्पतये नमः', ve: 'ॐ शुक्राय नमः', sa: 'ॐ शनैश्चराय नमः', ra: 'ॐ राहवे नमः', ke: 'ॐ केतवे नमः' };
  const yt = q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
  const tm = (jd, rec) => jd == null ? '—' : clock(jd, TZ.offsetAt(rec.place.tz, (jd - 2440587.5) * 86400000));

  // live things (clock, sky) stop when the screen changes
  let live = [];
  const stopLive = () => { live.forEach(f => f()); live = []; };
  A.beforeRoute = stopLive;   // called by route() before a screen starts — a hashchange listener ran too late and killed the new screen's loops

  // ---------- yantras (drawn as lines of light) ----------
  const P2 = (r, a) => [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
  const pt = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  function bhupura(o) { const a = 12 + o, b = 188 - o, g1 = 82 + o / 2, g2 = 118 - o / 2, d = 9;
    return `<path d="M${a} ${a} H${g1} V${a - d} H${g2} V${a} H${b} V${g1} H${b + d} V${g2} H${b} V${b} H${g2} V${b + d} H${g1} V${b} H${a} V${g2} H${a - d} V${g1} H${a} Z"/>`; }
  const circ = r => `<circle cx="100" cy="100" r="${r}"/>`;
  function petals(n, r, len, off = 0) { let d = ''; const w = Math.PI / n;
    for (let i = 0; i < n; i++) { const a = off + i * 2 * w; d += `M${pt(P2(r, a - w))} Q${pt(P2(r + len * .75, a - w * .9))} ${pt(P2(r + len, a))} Q${pt(P2(r + len * .75, a + w * .9))} ${pt(P2(r, a + w))} `; }
    return `<path d="${d}"/>`; }
  const tri = (up, R, dy = 0) => { const pts = [0, 1, 2].map(i => { const a = (up ? -Math.PI / 2 : Math.PI / 2) + i * 2 * Math.PI / 3; return `${(100 + R * Math.cos(a)).toFixed(1)},${(100 + dy + R * Math.sin(a)).toFixed(1)}`; }); return `<polygon points="${pts.join(' ')}"/>`; };
  function grid(cells, w = 66) { const x0 = 100 - w / 2, c = w / 3; let g = `<rect x="${x0}" y="${x0}" width="${w}" height="${w}"/><path d="M${x0 + c} ${x0}V${x0 + w}M${x0 + 2 * c} ${x0}V${x0 + w}M${x0} ${x0 + c}H${x0 + w}M${x0} ${x0 + 2 * c}H${x0 + w}"/>`;
    cells.forEach((v, i) => { g += `<text x="${x0 + c * (i % 3) + c / 2}" y="${x0 + c * Math.floor(i / 3) + c / 2 + 4}" text-anchor="middle" font-size="${c * .5}" fill="#fff" stroke="none" font-weight="700">${esc(String(v))}</text>`; });
    return g; }
  const rays = (n, r0, r1) => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n, w = Math.PI / n * .45; return `<polygon points="${pt(P2(r0, a - w)).replace(' ', ',')} ${pt(P2(r1, a)).replace(' ', ',')} ${pt(P2(r0, a + w)).replace(' ', ',')}"/>`; }).join('');
  function yantra(kind, c1 = '#8ff7ff', c2 = '#ffd98a') {
    let body = '';
    if (kind === 'shri') body = bhupura(0) + bhupura(6) + circ(76) + circ(72) + petals(16, 60, 11) + circ(59) + petals(8, 47, 11, Math.PI / 8) + circ(46) +
      [[46, 4], [37, -7], [29, 6], [20, -3], [11, 2]].map(([r, d]) => tri(false, r, d)).join('') + [[44, -4], [34, 7], [25, -6], [15, 4]].map(([r, d]) => tri(true, r, d)).join('') + `<circle cx="100" cy="100" r="2.5" fill="#fff"/>`;
    else if (kind === 'lakshmi') body = bhupura(0) + circ(78) + petals(8, 56, 20) + circ(55) + circ(50) + tri(true, 46) + tri(false, 46) + circ(22) + petals(8, 14, 7) + `<circle cx="100" cy="100" r="3" fill="#fff"/>`;
    else if (kind === 'kubera') body = bhupura(0) + bhupura(6) + circ(72) + petals(8, 50, 20, Math.PI / 8) + grid([27, 20, 25, 22, 24, 26, 23, 28, 21], 62);
    else if (kind === 'surya') body = circ(90) + rays(12, 72, 89) + circ(70) + petals(8, 50, 18) + circ(48) + grid([6, 1, 8, 7, 5, 3, 2, 9, 4], 60);
    else if (kind === 'navagraha') { const A = ABBR[LANG()]; body = bhupura(0) + circ(76) + petals(12, 58, 16) + grid([A.me, A.ve, A.mo, A.ju, A.su, A.ma, A.ke, A.sa, A.ra], 74); }
    else if (kind === 'shat') body = bhupura(0) + circ(80) + petals(16, 62, 14) + circ(60) + tri(true, 56) + tri(false, 56) + circ(32) + tri(false, 28) + `<circle cx="100" cy="100" r="3" fill="#fff"/>`;
    else if (kind === 'ashta') body = bhupura(0) + circ(80) + petals(8, 58, 20, Math.PI / 8) + circ(57) + `<rect x="62" y="62" width="76" height="76"/><rect x="62" y="62" width="76" height="76" transform="rotate(45 100 100)"/>` + circ(26) + petals(8, 14, 9) + `<circle cx="100" cy="100" r="3" fill="#fff"/>`;
    else if (kind === 'dvadasha') body = circ(88) + petals(12, 66, 20) + circ(64) + `<rect x="58" y="58" width="84" height="84"/>` + tri(true, 40) + tri(false, 40) + circ(14) + `<circle cx="100" cy="100" r="3" fill="#fff"/>`;
    else if (kind === 'padma') body = circ(90) + petals(16, 64, 24) + circ(62) + petals(8, 36, 24, Math.PI / 8) + circ(34) + circ(12) + `<circle cx="100" cy="100" r="3" fill="#fff"/>`;
    else if (kind === 'trikona') body = bhupura(0) + circ(78) + tri(true, 60) + tri(false, 60) + tri(true, 34, 4) + circ(16) + `<circle cx="100" cy="100" r="3" fill="#fff"/>`;
    const id = 'yg' + kind;
    return `<svg viewBox="0 0 200 200"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
      <g fill="none" stroke="url(#${id})" stroke-width="1.6" stroke-linejoin="round">${body}</g></svg>`;
  }
  const ABBR = { bn: { su: 'র', mo: 'চ', ma: 'ম', me: 'বু', ju: 'বৃ', ve: 'শু', sa: 'শ', ra: 'রা', ke: 'কে' }, hi: { su: 'सू', mo: 'चं', ma: 'मं', me: 'बु', ju: 'गु', ve: 'शु', sa: 'श', ra: 'रा', ke: 'के' }, en: { su: 'Su', mo: 'Mo', ma: 'Ma', me: 'Me', ju: 'Ju', ve: 'Ve', sa: 'Sa', ra: 'Ra', ke: 'Ke' } };

  // ---------- home ----------
  routes[''] = () => {
    page('Nitya Sadhana', `<div class="home"><div class="yt"><div class="proj">${yantra('shri')}</div></div>
      <div class="name">${esc(t('appName'))}</div><div class="small muted">${T('h.tag')}</div>
      <a class="btn hero" href="#/profiles">${T('h.profile')}</a>${window.RASHI_LINK ? window.RASHI_LINK() : ''}<p class="small muted">${t('onPhone')}</p></div>`);
  };

  routes.profiles = () => {
    const p = A.profiles(), a = store.get('active', 0);
    page(T('h.profile'), (p.length ? p.map((r, i) => `<div class="card"><b>${esc(r.name || t('unnamed'))}</b><br>
        <span class="small muted">${bnNum(`${r.date.d}-${r.date.m}-${r.date.y}, ${pad(r.date.h)}:${pad(r.date.mi)}`)} · ${esc(r.place.name)}</span>
        <div class="btns" style="justify-content:flex-start"><button class="btn small" data-use="${i}">${T('h.choose')}</button>
          <a class="btn ghost small" href="#/edit/${i}">${T('h.edit')}</a><button class="btn ghost small" data-del="${i}">${T('h.del')}</button></div></div>`).join('')
      : `<p class="muted">${t('noProfile')}</p>`) + `<p class="btns"><a class="btn" href="#/edit/new">${t('newProfile')}</a><a class="btn ghost" href="#/more">${T('h.settings')}</a></p>${window.RASHI_LINK ? window.RASHI_LINK() : ''}<p class="muted small">${t('family')}</p>`);
    view.querySelectorAll('[data-use]').forEach(b => b.addEventListener('click', () => { store.set('active', +b.dataset.use); Fx.play('whoosh'); location.hash = '#/chakra'; }));
    let armed = -1, at = 0;
    view.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.del;
      if (armed === i && Date.now() - at < 4000) { const list = A.profiles(), [gone] = list.splice(i, 1), k = pkey(gone);
        store.set('profiles', list); store.set('active', 0); for (const key of ['done', 'japa', 'jc']) { const x = store.get(key, {}); delete x[k]; store.set(key, x); } routes.profiles(); return; }
      armed = i; at = Date.now(); b.textContent = t('again');
    }));
  };

  routes.chakra = () => {
    const rec = active(); if (!rec) { location.hash = '#/profiles'; return; }
    const C = [['dina', 'surya', '#ffd98a', '50s'], ['sadhana', 'lakshmi', '#ff9ad5', '60s'], ['muhurta', 'kubera', '#8ff7ff', '70s'], ['kundali', 'navagraha', '#c9b6ff', '80s'], ['agami', 'shri', '#ffd98a', '90s'], ['ratna', 'ashta', '#8ff7ff', '75s'], ['ayurveda', 'dvadasha', '#9dffb0', '85s'], ['rudra', 'padma', '#b6ff9a', '72s'], ['naam', 'trikona', '#ffd98a', '88s'], ['varsha', 'surya', '#ffb98a', '95s'], ['prashna', 'ashta', '#c9b6ff', '78s'], ['stotra', 'shat', '#ff9ad5', '65s'], ['vrata', 'padma', '#ffb0d0', '82s'], ['masa', 'ashta', '#9dffb0', '76s'], ['shubha', 'shat', '#ffcf6b', '88s'], ['rank', 'shri', '#ffe28a', '92s']].filter(([k]) => k !== 'rank' || !window.RANK_OFF || !window.RANK_OFF());
    page(esc(rec.name || T('h.profile')), `<div class="who small muted">${bnNum(`${rec.date.d}-${rec.date.m}-${rec.date.y}, ${pad(rec.date.h)}:${pad(rec.date.mi)}`)} · ${esc(rec.place.name)} · <a href="#/profiles">${t('change')}</a></div>${window.RANK_CHIP ? window.RANK_CHIP(rec) : ''}
      <div class="yantras">${C.map(([k, y, c, sp]) => `<a class="yt" href="#/${k}" style="--glow:${c};--sp:${sp}"><div class="proj">${yantra(y, '#8ff7ff', c)}</div><span class="lbl">${window.V122L && window.V122L[k] ? window.V122L[k]() : (['naam'].includes(k) ? T9('ck.' + k) : ['varsha', 'prashna', 'rudra'].includes(k) ? NEWS[LANG()].ck[k] : T('ck.' + k))}</span></a>`).join('')}</div>`);
  };

  // ---------- today ----------
  const WMAP = [[/^বারদোষ/, 'baradosha'], [/^কুলিক \(দিন/, 'kulikaDay'], [/^কুলিক \(রা/, 'kulikaNight'], [/^কাল$/, 'kala'], [/^কণ্টক/, 'kantaka'], [/^যমঘণ্ট/, 'yamaghanta'], [/^দুর্মুহূর্ত/, 'durmuhurta'], [/^বিষঘটী/, 'vishaghati'], [/^অভিজিৎ/, 'abhijit']];
  const wkey = n => (WMAP.find(([r]) => r.test(n)) || [0, null])[1];
  function moonPath(cx, cy, r, illum, waxing) {
    const k = 1 - 2 * illum, rx = Math.abs(k) * r, lit = waxing ? 1 : 0;
    // lit limb (half circle) then the terminator (half ellipse) back
    return `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${lit} ${cx} ${cy + r} A ${rx} ${r} 0 0 ${k > 0 ? 1 - lit : lit} ${cx} ${cy - r} Z`;
  }
  // the Moon as it looks tonight: lit part by the elongation, lit side by pakṣa
  function moonSVG(illum, waxing, size = 100) {
    const c = size / 2, r = size * .44;
    return `<svg viewBox="0 0 ${size} ${size}"><defs><radialGradient id="mlit" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fffbe9"/><stop offset=".7" stop-color="#efe3c4"/><stop offset="1" stop-color="#cdbd98"/></radialGradient></defs>
      <circle cx="${c}" cy="${c}" r="${r}" fill="#2a1418" stroke="rgba(255,255,255,.18)"/>
      <path d="${moonPath(c, c, r, illum, waxing)}" fill="url(#mlit)"/>
      <g fill="rgba(120,100,70,.28)"><circle cx="${c - r * .3}" cy="${c - r * .25}" r="${r * .16}"/><circle cx="${c + r * .28}" cy="${c + r * .1}" r="${r * .11}"/><circle cx="${c - r * .05}" cy="${c + r * .42}" r="${r * .09}"/><circle cx="${c + r * .1}" cy="${c - r * .5}" r="${r * .07}"/></g></svg>`;
  }
  // the visible track of the Sun or the Moon across the sky from local midnight to the next noon: the same mapping as
  // the discs (hour angle → across, altitude → up), cut where the body is below the horizon
  const SX = ha => 180 + Math.max(-1.15, Math.min(1.15, ha / 95)) * 150, SY = a => 150 - a * 1.45;
  function tracks(ipl, rec, a, b) {
    const segs = []; let cur = null;
    // the exact crossing between two samples (altitude changes sign), to the second
    const edge = (x, y) => { const up = Day.alt(x, ipl, rec.place.lat, rec.place.lon) < 0; for (let i = 0; i < 14; i++) { const m = (x + y) / 2; ((Day.alt(m, ipl, rec.place.lat, rec.place.lon) < 0) === up ? (x = m) : (y = m)); } return y; };
    for (let t = a; t <= b; t += 10 / 1440) {
      const p = Day.pos(t, ipl, rec.place.lat, rec.place.lon);
      if (p.alt > 0) { if (!cur) { cur = { pts: [], rise: t > a + 1e-6 ? edge(t - 10 / 1440, t) : null }; segs.push(cur); } cur.pts.push([SX(p.ha), SY(p.alt)]); }
      else if (cur) { cur.set = edge(t - 10 / 1440, t); cur = null; }
    }
    return segs;
  }
  function trackSVG(segs, col, rec, lblR, lblS) {
    return segs.map(sg => sg.pts.length < 2 ? '' : `<polyline points="${sg.pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="1.4" stroke-dasharray="4 4" opacity=".8"/>` +
      (sg.rise ? `<circle cx="${sg.pts[0][0].toFixed(1)}" cy="150" r="3" fill="${col}"/>` + (lblR === null ? '' : `<text x="${Math.max(4, sg.pts[0][0] - 2).toFixed(1)}" y="134" font-size="8.5" fill="${col}">↑ ${esc(lblR)} ${tm(sg.rise, rec)}</text>`) : '') +
      (sg.set ? `<circle cx="${sg.pts[sg.pts.length - 1][0].toFixed(1)}" cy="150" r="3" fill="${col}"/>` + (lblS === null ? '' : `<text x="${Math.min(356, sg.pts[sg.pts.length - 1][0] + 2).toFixed(1)}" y="134" font-size="8.5" fill="${col}" text-anchor="end">${esc(lblS)} ${tm(sg.set, rec)} ↓</text>`) : '')).join('');
  }
  function skySVG(D, rec, jd) {
    const lat = rec.place.lat, lon = rec.place.lon, s = Day.pos(jd, 0, lat, lon), m = Day.pos(jd, 1, lat, lon);
    const X = ha => 180 + Math.max(-1.15, Math.min(1.15, ha / 95)) * 150, Y = a => 150 - a * 1.45;
    const sa = s.alt, top = sa > 8 ? ['#ff6a3d', '#c4001a'] : sa > -6 ? ['#5a1a6e', '#ff7a3d'] : ['#0b0010', '#3a0006'];
    const stars = sa < -6 ? Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 97) % 360}" cy="${(i * 53) % 140}" r="${i % 3 ? .7 : 1.2}" fill="#fff" opacity="${.4 + (i % 5) / 8}"/>`).join('') : '';
    const sunUp = sa > -3, moonUp = m.alt > -2;
    return `<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top[0]}"/><stop offset="1" stop-color="${top[1]}"/></linearGradient>
      <radialGradient id="sung"><stop offset="0" stop-color="#fff7c2"/><stop offset=".5" stop-color="#ffd166"/><stop offset="1" stop-color="#ff7a3d" stop-opacity="0"/></radialGradient></defs>
      <rect width="360" height="200" fill="url(#skyg)"/>${stars}
      ${D.trk ? trackSVG(D.trk.su, '#ffcf6b', rec, null, null) + trackSVG(D.trk.mo, '#dfe8ff', rec, T('d.moonrise'), T('d.moonset')) : ''}
      ${sunUp ? `<circle cx="${X(s.ha)}" cy="${Y(sa)}" r="26" fill="url(#sung)"/><circle cx="${X(s.ha)}" cy="${Y(sa)}" r="10" fill="#fff3b0"/>` : ''}
      ${moonUp ? `<circle cx="${X(m.ha)}" cy="${Y(m.alt)}" r="22" fill="rgba(255,248,220,.12)"/><circle cx="${X(m.ha)}" cy="${Y(m.alt)}" r="13" fill="#2a1418" stroke="rgba(255,255,255,.3)"/><path d="${moonPath(X(m.ha), Y(m.alt), 13, D.illum, D.waxing)}" fill="#f6efdc"/>` : ''}
      <rect y="150" width="360" height="50" fill="#1a0003"/><line x1="0" y1="150" x2="360" y2="150" stroke="url(#skyg)" stroke-width="2"/>
      <text x="14" y="168" fill="#fff" font-size="10">${esc(T('d.sunrise'))} ${tm(D.rise, rec)}</text><text x="346" y="168" fill="#fff" font-size="10" text-anchor="end">${esc(T('d.sunset'))} ${tm(D.set, rec)}</text>
      <text x="180" y="168" fill="#fff" font-size="10" text-anchor="middle">${esc(T('d.noon'))} ${tm(D.noon, rec)}</text>
      <text x="14" y="186" fill="#ffe7b0" font-size="10">☾ ${esc(T('d.moonrise'))} ${D.moonrise ? tm(D.moonrise, rec) : D.nextMoonrise ? tm(D.nextMoonrise, rec) + ' ' + T('d.nextDay') : '—'}</text>
      <text x="346" y="186" fill="#ffe7b0" font-size="10" text-anchor="end">${esc(T('d.moonset'))} ${D.nextMoonset ? tm(D.nextMoonset, rec) + ' ' + T('d.nextDay') : D.moonset ? tm(D.moonset, rec) : '—'}</text></svg>`;
  }

  const DPK = { bn: { pick: 'তারিখ', today: 'আজ', other: 'বেছে নেওয়া দিন — সময়গুলি সেই দিনের' }, hi: { pick: 'तिथि', today: 'आज', other: 'चुना हुआ दिन — समय उसी दिन के' }, en: { pick: 'Date', today: 'Today', other: 'Chosen day — times are for that day' } };
  routes.dina = async (dArg) => {
    const rec = active(); if (!rec) { location.hash = '#/'; return; }
    const tk = todayKey(), dk = /^\d{4}-\d\d-\d\d$/.test(dArg || '') && Math.abs(A.dayDiff(tk, dArg)) <= 36600 ? dArg : tk, isToday = dk === tk;
    page(T('ck.dina'), `<p class="muted">${t('computing')}</p>`); await boot();
    // another day is read at local noon of that date
    const [yy, mm, dd] = dk.split('-').map(Number), ms0 = Date.UTC(yy, mm - 1, dd, 12, 0), off = TZ.offsetAt(rec.place.tz, isToday ? Date.now() : ms0 - 330 * 60000);
    const ch = chartOf(rec), jd = isToday ? jdNow() : (ms0 - off * 60000) / 86400000 + 2440587.5, D = Day.compute(ch, jd), l = LANG(), DP = DPK[l];
    const dateBar = `<div class="card datebar"><button class="btn small ghost" data-dd="-1" aria-label="-1">‹</button><label class="small">${DP.pick} <input type="date" id="dpick" value="${dk}"></label><button class="btn small ghost" data-dd="1" aria-label="+1">›</button>${isToday ? '' : `<button class="btn small" data-dd="0">${DP.today}</button>`}</div>${isToday ? '' : `<p class="small muted" style="margin:-4px 0 10px">${DP.other}</p>`}`;
    D.trk = { su: tracks(0, rec, D.rise - 0.02, D.nrise), mo: tracks(1, rec, D.day0, D.day0 + 1.25) };
    const dn = Sadhana.today(ch, jd, A.R, { place: rec.place, offset: off, japa: {}, lang: l, I: A.I }).date;
    const P = D.P, kar = KAR[l][KAR_BN.indexOf(P.kar)] || P.kar;
    const seg = (name, a, b, cls, src) => `<div class="seg ${cls}${isToday && jd >= a && jd < b ? ' now' : ''}" data-a="${a}" data-b="${b}"><span>${esc(name)}${isToday && jd >= a && jd < b ? ` · <b>${T('d.now')}</b>` : ''}</span><span>${tm(a, rec)}–${tm(b, rec)}</span>${src ? `<span class="small" style="grid-column:1/-1">${srcBox(src)}</span>` : ''}</div>`;
    const W = D.windows.map(w => ({ ...w, k: wkey(w.name) })).filter(w => w.k);
    const textHTML = W.sort((x, y) => x.a - y.a).map(w => seg(T('d.w.' + w.k) + ' — ' + (w.kind === 'bad' ? T('d.avoid') : T('d.fine')), w.a, w.b, w.kind === 'bad' ? 'bad' : 'good', w.src)).join('');
    const custHTML = D.custom.map(c => seg(T('d.c.' + c.k), c.a, c.b, c.kind)).join('');
    const chog = list => list.map(c => seg(`${T('d.ch.' + c.k)} (${GN(c.g)})`, c.a, c.b, c.good === 1 ? 'good' : c.good ? 'mid' : 'bad')).join('');
    const horaHTML = D.hora.map(h => seg(GN(h.g), h.a, h.b, '')).join('');
    const special = l === 'bn' && D.common.length ? `<div class="card"><h3>${T('d.special')}</h3>${D.common.map(c => `<div class="small">• ${esc(c.t)} ${srcBox(c.src)}</div>`).join('')}</div>` : '';
    page(T('ck.dina'), `${dateBar}
      <h2>${T('d.panchanga')}</h2><div class="card"><dl class="kv">
        ${window.BANGLA_ROW ? window.BANGLA_ROW(rec, dk) : ''}<dt>${T('d.vara')}</dt><dd>${esc(dn.vara)}</dd>
        <dt>${T('d.tithi')}</dt><dd>${esc(dn.tithi)} <span class="small muted">${esc(T('d.till', { t: tm(P.tS.end, rec) }))}</span></dd>
        <dt>${T('d.nak')}</dt><dd>${esc(NKN(P.nk))} <span class="small muted">${esc(T('d.till', { t: tm(P.nS.end, rec) }))}</span></dd>
        <dt>${T('d.yoga')}</dt><dd>${esc(YOGA[l][P.yg])} <span class="small muted">${esc(T('d.till', { t: tm(P.yS.end, rec) }))}</span></dd>
        <dt>${T('d.karana')}</dt><dd>${esc(kar)}</dd><dt>${T('d.masa')}</dt><dd>${esc(dn.masa)}</dd>
        <dt>${T('d.sunNak')}</dt><dd>${esc(NKN(D.sunNak))}, ${t('pada')} ${bnNum(D.sunPada)}</dd><dt>${T('d.sunRashi')}</dt><dd>${RN(D.sunSign)}</dd><dt>${T('d.moonRashi')}</dt><dd>${RN(D.moonSign)}</dd>
      </dl></div>${special}${window.VRATA_TODAY ? window.VRATA_TODAY(rec, dk) : ''}
      <div class="card vclock"${isToday ? '' : ' hidden'}><h3>${T('d.clock')}</h3><div class="digits" id="vc"></div><div class="units"><span>${T('d.ghati')}</span><span>${T('d.pala')}</span><span>${T('d.vipala')}</span><span>${T('d.prana')}</span></div>
        <div class="fine" id="vc2"></div><div class="units"><span>${T('d.muhurta')}</span><span>${T('d.kala')}</span><span>${T('d.kashtha')}</span><span>${T('d.nimesha')}</span></div>
        <p class="small muted">${T('d.since')} · ${esc(T('d.nimeshaNote', { s: bnNum(D.clock.secPerNimesha.toFixed(3)) }))}</p><div class="small">${srcBox(D.src.clock)}</div></div>
      <h2>${T('d.sky')}</h2><div class="sky" id="sky">${skySVG(D, rec, jd)}</div>
      <div class="card moon-card">${moonSVG(D.illum, D.waxing)}<div><h3 style="margin:0">${T('d.phase')}</h3><b>${esc(T('d.lit', { p: bnNum(Math.round(D.illum * 100)) }))}</b><br><span class="small">${D.waxing ? T('d.waxing') : T('d.waning')} · ${esc(dn.tithi)}</span><br>
        <span class="small muted">${T('d.moonrise')} ${D.moonrise ? tm(D.moonrise, rec) : D.nextMoonrise ? tm(D.nextMoonrise, rec) + ' ' + T('d.nextDay') : '—'} · ${T('d.moonset')} ${D.nextMoonset ? tm(D.nextMoonset, rec) + ' ' + T('d.nextDay') : D.moonset ? tm(D.moonset, rec) : '—'}</span></div></div>
      <div class="grid2 small">
        <div>${T('d.c.pradosha')}<b>${tm(D.custom[4].a, rec)}–${tm(D.custom[4].b, rec)}</b></div>
        <div>${T('d.midnight')}<b>${tm(D.midnight, rec)}</b></div><div>${T('d.c.brahma')}<b>${tm(D.custom[0].a, rec)}–${tm(D.custom[0].b, rec)}</b></div></div>
      <h2>${T('d.periods')}</h2><h3>${T('d.text')}</h3><div class="tl">${textHTML}</div>
      <h3>${T('d.hora')}</h3><div class="small">${srcBox(D.src.hora)}</div><div class="tl">${horaHTML}</div>
      <h3>${T('d.custom')}</h3><div class="tl">${custHTML}</div>
      <h3>${T('d.chogDay')}</h3><div class="tl">${chog(D.chogDay)}</div>
      <h3>${T('d.chogNight')}</h3><div class="tl">${chog(D.chogNight)}</div>
      ${khanaCard(jd)}`);
    wireSrc();
    const goDay = d => location.replace(d === tk ? '#/dina' : `#/dina/${d}`);
    view.querySelectorAll('[data-dd]').forEach(b => b.addEventListener('click', () => { const n = +b.dataset.dd; goDay(n ? A.addDays(dk, n) : tk); }));
    view.querySelector('#dpick').addEventListener('change', e => { if (/^\d{4}-\d\d-\d\d$/.test(e.target.value)) goDay(e.target.value); });
    if (!isToday) return;
    const vc = view.querySelector('#vc'), vc2 = view.querySelector('#vc2'), sky = view.querySelector('#sky');
    let raf = 0, alive = true;
    const tick = () => { if (!alive) return; const j = jdNow(); if (j >= D.nrise) { alive = false; routes.dina(); return; }
      const c = Day.clock(j, D.rise, D.nrise); vc.textContent = bnNum(`${pad(c.ghati)}:${pad(c.pala)}:${pad(c.vipala)}·${c.prana}`); vc2.textContent = bnNum(`${pad(c.muhurta)} · ${pad(c.kala)} · ${pad(c.kashtha)} · ${pad(c.nimesha)}`);
      raf = setTimeout(tick, 100); };   // ten times a second — finer than a nimeṣa, without repainting every frame
    tick();
    const sk = setInterval(() => { sky.innerHTML = skySVG(D, rec, jdNow());
      view.querySelectorAll('.seg').forEach(s => { const j = jdNow(); s.classList.toggle('now', j >= +s.dataset.a && j < +s.dataset.b); }); }, 15000);
    live.push(() => { alive = false; clearTimeout(raf); clearInterval(sk); });
  };

  // ---------- today's sādhanā ----------
  const jcGet = rec => (store.get('jc', {})[pkey(rec)] || {})[todayKey()] || {};
  const jcAdd = (rec, k, n) => { const a = store.get('jc', {}), p = pkey(rec); a[p] = a[p] || {};
    for (const d of Object.keys(a[p])) if (A.dayDiff(d, todayKey()) > 14) delete a[p][d];
    const d = a[p][todayKey()] = a[p][todayKey()] || {}; d[k] = Math.max(0, (d[k] || 0) + n); store.set('jc', a); return d[k]; };
  function japaPlan(ch, jd) {
    const c5 = Dasha5.chain(ch, jd), pr = Sadhana.priority(ch, jd), out = [];
    const add = (k, target, kind) => { if (!out.some(x => x.k === k)) out.push({ k, target, kind }); };
    const maha = c5[0] && c5[0].lord;
    if (maha) { const tot = (A.R.graha[maha].japa || {}).count; add(maha, tot ? Math.ceil(tot / 40 / 3) * 3 : 324, 'maha'); }
    for (const x of c5.slice(1)) add(x.lord, 108, 'mala');
    for (const k of pr.picked.slice(0, 2)) add(k, 108, 'mala');
    return out;
  }
  const FIG = {
    tada: '<circle cx="50" cy="20" r="7"/><path d="M50 27 V62 M50 62 L42 90 M50 62 L58 90 M50 34 L40 6 M50 34 L60 6"/>',
    vrksha: '<circle cx="50" cy="20" r="7"/><path d="M50 27 V62 M50 62 L50 92 M50 62 L66 70 L52 76 M50 36 L44 46 L50 50 M50 36 L56 46 L50 50"/>',
    bhujanga: '<circle cx="28" cy="40" r="7"/><path d="M32 46 Q44 64 60 74 L94 78 M38 52 L40 78 M60 74 L92 82"/>',
    walk: '<circle cx="50" cy="16" r="7"/><path d="M50 23 L48 58 M48 58 L36 90 M48 58 L62 88 M49 32 L36 50 M49 32 L64 46"/>',
    nadi: '<circle cx="50" cy="22" r="7"/><path d="M50 29 V62 M24 78 Q50 62 76 78 M28 82 L72 82 M50 38 L62 30 L54 22 M50 40 L34 58"/>',
    bhramari: '<circle cx="50" cy="22" r="7"/><path d="M50 29 V62 M24 78 Q50 62 76 78 M28 82 L72 82 M50 38 L38 26 L43 21 M50 38 L62 26 L57 21"/>',
    vajra: '<circle cx="50" cy="20" r="7"/><path d="M50 27 V62 M50 40 L62 58 M50 40 L38 58 M50 62 L72 70 L40 72"/>',
    viparita: '<circle cx="16" cy="80" r="7"/><path d="M23 80 H58 M58 80 L62 20 M58 80 L68 22 M34 80 L40 70 M90 10 V95"/>',
  };
  const fig = k => `<svg class="fig" viewBox="0 0 100 100"><g fill="none" stroke="#c9fff0" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${FIG[k]}</g></svg>`;

  // a coming day: choose a date (tomorrow up to six months ahead) and open its sādhanā
  const MAXD = 183;
  routes.agami = async () => {
    const rec = active(); if (!rec) { location.hash = '#/'; return; }
    const tk = todayKey(), q = n => A.addDays(tk, n);
    page(T('ck.agami'), `<div class="card"><form class="form" id="af"><label>${T('ag.pick')} <input type="date" name="d" min="${q(1)}" max="${q(MAXD)}" value="${store.get('agami', q(1)) > tk ? store.get('agami', q(1)) : q(1)}" required></label>
      <p class="btns"><button class="btn">${T('ag.show')}</button></p></form><p class="small muted" id="aerr"></p></div>
      <div class="btns">${[[1, 'tomorrow'], [2, 'day2'], [7, 'week']].map(([n, k]) => `<a class="btn ghost small" href="#/sadhana/${q(n)}">${T('ag.' + k)}</a>`).join('')}</div>`);
    const f = view.querySelector('#af');
    f.addEventListener('submit', e => { e.preventDefault(); const d = f.d.value, n = A.dayDiff(tk, d);
      if (!(n >= 1 && n <= MAXD)) { view.querySelector('#aerr').textContent = T('ag.out'); return; }
      store.set('agami', d); location.hash = `#/sadhana/${d}`; });
  };

  routes.sadhana = async (dArg) => {
    const rec = active(); if (!rec) { location.hash = '#/'; return; }
    const tk = todayKey(), dk = /^\d{4}-\d\d-\d\d$/.test(dArg || '') ? dArg : tk, ahead = A.dayDiff(tk, dk);
    if (ahead < 0 || ahead > MAXD) { location.hash = '#/agami'; return; }
    const isToday = ahead === 0, S2 = (k, v) => T('s.' + k + (isToday ? '' : 'F'), v);
    page(T('ck.sadhana'), `<p class="muted">${t('computing')}</p>`); await boot();
    // a coming day is read at 8 a.m. local time there (daśā, transit, tithi of the morning)
    const [yy, mm, dd] = dk.split('-').map(Number), ms0 = Date.UTC(yy, mm - 1, dd, 8, 0), off = TZ.offsetAt(rec.place.tz, isToday ? Date.now() : ms0 - 330 * 60000);
    const ch = chartOf(rec), jd = isToday ? jdNow() : (ms0 - off * 60000) / 86400000 + 2440587.5, l = LANG(), D = Day.compute(ch, jd, { light: true }), wd = D.wd;
    const dayIdx = Math.floor(jd + 0.5 + off / 1440);
    const r = Sadhana.today(ch, jd, A.R, { place: rec.place, offset: off, japa: {}, lang: l, I: A.I });
    const V = Vyakti.plan(ch, jd, D.P.nk), top = V.ranked.slice(0, 3), c5 = V.chain;
    const tr = x => l === 'bn' || x == null ? x : (A.I[l][x] || x);
    const doneAll = store.get('done', {}), done = new Set(((doneAll[pkey(rec)] || {})[dk]) || []), jc = isToday ? jcGet(rec) : {};
    const nav = await getJSON('stotra/29.json'), col = sc() === 'bn' ? 1 : sc() === 'iast' ? 2 : 0;
    const SIDX = await getJSON('stotra/index.json'), sTitle = n => { const x = SIDX.find(y => y.n === n); return x ? (l === 'en' || sc() === 'iast' ? x.title.iast : sc() === 'deva' || l === 'hi' ? x.title.deva : x.title.bn) : ''; };
    const A2 = await getJSON('rules/ayurveda.json'), X0 = Dosha.evaluate(ch), dk0 = X0.dosha[0], DN = k => A2.dosha[k].name[l];
    const tick = (id, label) => `<label class="small" style="display:flex;gap:10px;align-items:center;margin-top:10px"><input type="checkbox" class="tick" data-t="${id}" ${done.has(id) ? 'checked' : ''}${isToday ? '' : ' disabled'}> ${label}</label>`;
    const dir = SHULA_V.findIndex(v => v.includes(wd));
    // the engine's own graha acts are replaced by the fuller personal section below
    const mine = x => !/^(puja|japa|dana|snana|nati)\./.test(x.id) && x.id !== 'vara.colour';
    const taskHTML = s => r.tasks[s].filter(mine).map(x => `<div class="task${done.has(x.id) ? ' done' : ''}" data-id="${esc(x.id)}"><input type="checkbox" ${done.has(x.id) ? 'checked' : ''}${isToday ? '' : ' disabled'} aria-label="${t('done')}">
        <div class="text">${esc(x.text)}</div>${x.caution ? `<div class="caution">${esc(x.caution)}</div>` : ''}${x.note ? `<div class="muted small" style="grid-column:2">${esc(x.note)}</div>` : ''}
        <div class="meta">${srcBox(x.src)}</div></div>`).join('');
    const snanaCaution = tr((A.R.general.find(x => x.id === 'snana.16') || {}).caution);
    const ck = top.find(k => A.R.colour[k]) || VK[wd], tg = V.tara && V.tara.gift;
    const yAll = A2.yoga.filter(y => y.dosha.includes(dk0)), yoga1 = yAll.length ? yAll[dayIdx % yAll.length] : null;
    const exD = EXD[dk0] || EXD.kapha, ex1 = exD[dayIdx % exD.length], exNight = ['bhramari', 'viparita'][dayIdx % 2];
    const odd = dayIdx % 2 === 1, task = id => r.tasks.morning.concat(r.tasks.noon, r.tasks.evening).find(x => x.id === id || x.id.startsWith(id));
    const item = (id, title, body, extra = '') => `<div class="card"><b>${title}</b><div class="small" style="margin-top:4px">${body}</div>${extra}${tick(id, T('s.done'))}</div>`;
    // the name-japa of a graha: its share for this slot, with the counter
    const japa = (k, target, part) => { const n = jc[k] || 0;
      return `<div style="margin-top:8px"><div class="mantra" style="font-size:1.1rem;text-align:left">${esc(scr(NAMA[k]))}</div>
        <div class="small">${esc(T('s.japaPart', { n: bnInt(part) }))} · ${bnInt(n)} / ${bnInt(target)} ${n >= target ? '✓' : ''}</div><div class="bar"><i style="width:${Math.min(100, n / target * 100)}%"></i></div>
        ${isToday && n < target ? `<a class="btn small" style="margin-top:6px" href="#/jc/${k}/${target}">${RUT[LANG()].jc}</a>` : ''}</div>`; };
    const k1 = top[0], k2 = top[1], k3 = top[2], g1 = k1 && A.R.graha[k1];
    const tot1 = k1 && (g1.japa || {}).count, t1 = k1 && V.tags[k1].includes('maha') && tot1 ? Math.ceil(tot1 / 40 / 2) * 2 : 108;
    const dana = (k, i) => { const g = A.R.graha[k], it = g.dana ? g.dana.items.concat(g.dana.alt_items || []) : []; if (!it.length) return '';
      const x = it[(dayIdx + i) % it.length]; return `${esc(tr(x))} ${srcBox(g.dana.alt_items && g.dana.alt_items.includes(x) ? g.dana.alt_src : g.dana.src)}`; };
    // one stotra a day, in turn: the mahādaśā lord's deity, the Navagraha stotra, the antardaśā lord's deity, the iṣṭa-devatā
    const ik = Sadhana.ishta(ch, A.R), sCycle = [c5[0] && STOTRA_FOR[c5[0].lord][0], c5[1] && STOTRA_FOR[c5[1].lord][1], ik && A.STOTRA_OF[ik]].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i), stn = sCycle[dayIdx % sCycle.length];
    const stTitle29 = n => n === 29 ? nav.title[['deva', 'bn', 'iast'][col]] : sTitle(n), stIast = n => (SIDX.find(y => y.n === n) || { title: {} }).title.iast || 'Navagraha Stotram';
    const vt = task('vara.'), ev = r.tasks.evening.filter(x => x.id.startsWith('acara.') || x.id.startsWith('chaturdashi'))[0], vand = task('vandana.'), tdev = task('tithi.dev'), dv = task('dvadashi');
    const SL = [];
    // on waking, before anything else: the Navagraha stotra, read or heard
    SL.push([0, item('nava', `${T9('navaFirst')} — ${esc(nav.title[['deva', 'bn', 'iast'][col]])}`, `${T9('navaB')}<div class="btns" style="justify-content:flex-start"><a class="btn small" href="#/stotra/29">${T('s.readAll')}</a><a class="btn small ghost" href="${yt('Navagraha Stotram Japakusuma Sankasham')}">YouTube</a></div>`)]);
    // the bath: what to soak in a vessel of water for the main graha, poured over the head at the end
    if (k1 && A.R.graha[k1].snana) { const sn = A.R.graha[k1].snana, ix = SNANA_EASY[k1] || [0, 1], its = [ix[dayIdx % ix.length], ix[(dayIdx + 1) % ix.length]].filter((x, i, a) => a.indexOf(x) === i).map(i => tr(sn.items[i])).filter(Boolean);
      SL.push([0, item('snana', T9('snanaT'), `${esc(T9('snanaB', { items: its.join(', '), m: scr(NAMA[k1]) }))} ${srcBox(sn.src)}<br><span class="muted">${T9('snanaCare')}</span>`)]); }
    { const tp = TOP[l][wd], cc = COL_K[ck] || VK[wd];
      SL.push([0, item('tilak', T9('tilakT'), `${esc(T9('tilakB', { base: TBASE[l][wd], colour: COLOUR[l][ck], accent: ACC[l][cc], top: tp ? T9('topW', { t: tp }) : '' }))}<br><span class="muted">${T9('tilakHow')}</span>`)]); }
    if (k1) SL.push([0, item('seva.' + k1, `${GN(k1)} — ${T('s.' + (g1.puja && !odd ? 'pujaT' : 'danaT'))}`, g1.puja && !odd ? `${esc(tr(g1.puja.text))} ${srcBox(g1.puja.src)}` : (dana(k1, 0) || `${esc(tr(g1.puja ? g1.puja.text : ''))}`),
      (g1.puja && !odd ? gspLine(k1, l) : `<p class="small muted" style="margin:6px 0 0">${esc(T9('danaHow', { to: Y[l].danaTo[k1], m: scr(NAMA[k1]) }))}</p>`) + japa(k1, t1, V.tags[k1].includes('maha') ? t1 / 2 : t1))]);
    { const sc = svaraCard(rec, ch, jd, l); if (sc) SL.push([0, item('svara', SVT[l].h, sc)]); }
    if (tg) SL.push([0, item('tara', T('s.taraH'), `${esc(T('s.taraLine', { item: T('s.gift.' + tg), to: T('s.taraTo.' + tg) }))} ${srcBox(V.tara.src)}`)]);
    if (dv) SL.push([0, item(dv.id, esc(dv.text), dv.caution ? `<span class="caution" style="margin:0">${esc(dv.caution)}</span>` : '')]);
    else if (tdev && !odd) SL.push([0, item(tdev.id, esc(tdev.text), srcBox(tdev.src))]);
    SL.push([0, `<div class="card">${fig(ex1)}<b>${esc(X[l].ex[ex1][0])}</b><p class="small">${esc(X[l].ex[ex1][1])}</p><a class="linkbtn" href="${yt(X.en.ex[ex1][0] + ' how to')}">${T('s.watch')}</a>${tick('ex.' + ex1, T('s.done'))}<div class="clear"></div></div>`]);
    if (vt) SL.push([wd === 6 ? 0 : 1, item(vt.id, esc(vt.text), srcBox(vt.src))]);
    if (k2) SL.push([1, item('seva.' + k2, `${GN(k2)} — ${T('s.japaT')}`, `<span class="muted">${[...new Set(V.tags[k2])].map(x => T('s.tg.' + x)).join(' · ')}</span>`, japa(k2, 108, 108))]);
    if (yoga1 && odd) { const fk = yoga1.form.en.split(' (')[0], AW = AYW[l];
      SL.push([1, item('ayur', T('s.ayurT'), `<b>${esc(l === 'en' ? Translit.toIAST(yoga1.sa) : Translit.render(yoga1.sa, l === 'bn' ? 'bn' : 'deva'))}</b> · ${esc(yoga1.form[l])}
        <p style="margin:6px 0 0"><b>${AW.why}</b> ${esc(AW.whyT.replace('{d}', DN(dk0)))} ${esc(yoga1.says ? yoga1.says[l] : '')}</p>
        <p style="margin:6px 0 0"><b>${AW.make}</b> ${esc(yoga1.what[l])} ${srcBox(yoga1.src)}</p>
        <p style="margin:6px 0 0"><b>${AW.when}</b> ${esc(AW.t[fk] || AW.t.def)}</p>
        <p class="muted" style="margin:6px 0 0">${esc(A2.yoga_note[l])}</p> <a class="linkbtn" href="#/ayurveda">${T('s.ayurMore')}</a>`)]); }
    SL.push([2, item('stotra.' + stn, esc(stTitle29(stn)), `${T('s.stotraHow')}<div class="btns" style="justify-content:flex-start"><a class="btn small" href="#/stotra/${stn}">${T('s.readAll')}</a><a class="btn small ghost" href="#/stotra/${stn}/short">${T('s.readShort')}</a><a class="btn small ghost" href="${yt(stIast(stn))}">YouTube</a></div>`)]);
    if (k1 && V.tags[k1].includes('maha')) SL.push([2, item('seva.' + k1 + '.e', `${GN(k1)} — ${T('s.japaT')}`, '', japa(k1, t1, t1 / 2))]);
    if (ev) SL.push([2, item(ev.id, esc(ev.text), srcBox(ev.src))]);
    if (k3 && !odd) SL.push([1, item('seva.' + k3, `${GN(k3)} — ${T('s.danaT')}`, dana(k3, 1) || '', `<p class="small muted" style="margin:6px 0 0">${esc(T9('danaHow', { to: Y[l].danaTo[k3], m: scr(NAMA[k3]) }))}</p>` + japa(k3, 108, 108))]);
    { const dv0 = ishtaOf(ch, c5), dn0 = Y[l].dev[dv0];
      SL.push([3, item('ishta', esc(T9('ishtaT', { d: dn0 })), `${esc(T9('ishtaHow', { d: dn0, m: scr(DEVM[dv0]) }))} ${vand ? srcBox(vand.src) : ''}`, isToday ? `<a class="btn small" style="margin-top:6px" href="#/jc/${encodeURIComponent(DEVM[dv0])}/11">${RUT[LANG()].jc}</a>` : '')]); }
    SL.push([3, `<div class="card">${fig(exNight)}<b>${esc(X[l].ex[exNight][0])}</b><p class="small">${esc(X[l].ex[exNight][1])}</p><a class="linkbtn" href="${yt(X.en.ex[exNight][0] + ' how to')}">${T('s.watch')}</a>${tick('ex.' + exNight + '.n', T('s.done'))}<div class="clear"></div></div>`]);
    const SLOT = [[6, 9], [11, 12], [17, 19], [22, 23]], hNow = new Date(Date.now() + off * 60000).getUTCHours();
    const hh = h => A.hm12(h, 0);
    page(isToday ? T('ck.sadhana') : `${dateStr(jd, off)}`, `${isToday ? '' : `<div class="card small"><b>${T('ag.future')}</b> <a class="linkbtn" href="#/agami">${T('ag.other')}</a></div>`}
      <div class="day"><b>${esc(r.date.vara)}, ${esc(r.date.tithi)}</b><br><span class="small">${esc(t('dayLine', { masa: r.date.masa, nak: r.date.nak, rise: clock(D.rise, off), set: clock(D.set, off) }))}</span>
        <br><span class="small">${esc(S2('dikLine', { d: DIRS[l][dir], f: FOOD[l][wd] }))} · ${T('s.numShort')} ${bnNum(NUM[top[0] || VK[wd]])}, ${bnNum(NUM[c5[0] ? c5[0].lord : VK[wd]])}</span></div>
      ${SLOT.map(([a, b], i) => { const its = SL.filter(x => x[0] === i).map(x => x[1]); if (!its.length) return '';
        const now = isToday && hNow >= a && hNow < b;
        return `<h2 data-slot="${i}" data-a="${a}" data-b="${b}">${hh(a)}–${hh(b)} · ${T('s.slot' + i)}${now ? ` <span class="chip on">${T('d.now')}</span>` : ''}</h2>${its.join('')}`; }).join('')}`);
    wireSrc();
    if (isToday) { const tt = store.get('tot', {}), pk = pkey(rec); tt[pk] = tt[pk] || {}; tt[pk][dk] = view.querySelectorAll('input.tick').length; for (const day of Object.keys(tt[pk])) if (A.dayDiff(day, dk) > 400) delete tt[pk][day]; store.set('tot', tt);
      view.querySelector('.day').insertAdjacentHTML('afterend', `<div class="btns"><a class="btn small ghost" href="#/stats">📊 ${ST[LANG()].title}</a></div>`); }
    const save = (id, on) => { const d = store.get('done', {}), k = pkey(rec); d[k] = d[k] || {}; for (const day of Object.keys(d[k])) if (A.dayDiff(day, dk) > 400) delete d[k][day];
      const set = new Set(d[k][dk] || []); on ? set.add(id) : set.delete(id); d[k][dk] = [...set]; store.set('done', d); };
    view.querySelectorAll('.task').forEach(el => el.querySelector('input').addEventListener('change', e => { save(el.dataset.id, e.target.checked); el.classList.toggle('done', e.target.checked); }));
    view.querySelectorAll('[data-t]').forEach(x => x.addEventListener('change', () => save(x.dataset.t, x.checked)));
  };

  // the japa counter: a 108-bead mālā that lights up, a big button, sound and a burst on every count
  const JCI = { bn: 'মনে মনে মন্ত্রটি একবার বলুন, তারপর মাঝের বৃত্তে একবার চাপুন। নির্দিষ্ট সংখ্যা পূর্ণ হলে গোনা নিজে থেকেই থেমে যাবে।', hi: 'मन में मन्त्र एक बार कहें, फिर बीच के वृत्त को एक बार दबाएँ। निश्चित संख्या पूरी होते ही गिनती अपने आप रुक जाएगी।', en: 'Say the mantra once in your mind, then tap the circle once. Counting stops by itself when the set number is reached.' };
  const JCD = { bn: 'সংখ্যা পূর্ণ হয়েছে 🙏', hi: 'संख्या पूरी हुई 🙏', en: 'Count complete 🙏' };
  // the japa counter: for a graha's name-mantra (key) or any mantra text; stops at the target
  routes.jc = async (k, target) => {
    const rec = active(); if (!rec || !k) { location.hash = '#/sadhana'; return; }
    await boot(); target = Math.max(1, +target || 108); const l = LANG();
    const text = NAMA[k] ? scr(NAMA[k]) : (l === 'en' ? Translit.toIAST(k) : l === 'bn' ? Translit.render(k, 'bn') : k), title = NAMA[k] ? GN(k) : T('k.tap');
    const beads = Array.from({ length: 108 }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 108; return `<circle data-b="${i}" cx="${125 + 112 * Math.cos(a)}" cy="${125 + 112 * Math.sin(a)}" r="3.6"/>`; }).join('');
    page(NAMA[k] ? GN(k) : text.slice(0, 24), `<div class="counter"><div class="mantra">${esc(text)}</div><p class="small muted" style="margin:4px 0 8px">${JCI[l]}</p>
      <div class="mala"><svg viewBox="0 0 250 250"><g id="beads" fill="rgba(255,255,255,.18)">${beads}</g><circle cx="125" cy="9" r="6" fill="#ffd166"/></svg>
        <button class="tapzone" id="tap" data-quiet><span id="n">0</span><small>${T('k.tap')}</small></button></div>
      <div class="bar"><i id="pb" style="width:0"></i></div><p class="small" id="info"></p>
      <div class="btns"><button class="btn ghost small" id="undo">${t('undo')}</button><button class="btn small" id="fin">${T('s.done')}</button></div></div>`);
    const nEl = view.querySelector('#n'), pb = view.querySelector('#pb'), info = view.querySelector('#info'), B = view.querySelectorAll('#beads circle'), mala = view.querySelector('.mala'), tap = view.querySelector('#tap');
    const draw = n => { nEl.textContent = bnInt(n); pb.style.width = Math.min(100, n / target * 100) + '%';
      const m = n % 108, full = n > 0 && m === 0; B.forEach((b, i) => { const on = full || i < m; b.setAttribute('fill', on ? `hsl(${(i * 3.3 + 340) % 360} 100% 72%)` : 'rgba(255,255,255,.18)'); });
      info.textContent = n >= target ? JCD[l] : `${bnInt(n)} / ${bnInt(target)}`; tap.disabled = n >= target; tap.style.opacity = n >= target ? .5 : 1; };
    draw(Math.min(target, jcGet(rec)[k] || 0));
    tap.addEventListener('pointerdown', e => { e.preventDefault(); if ((jcGet(rec)[k] || 0) >= target) return; const n = jcAdd(rec, k, 1); draw(n);
      if (navigator.vibrate) navigator.vibrate(n >= target ? [40, 60, 40] : n % 108 === 0 ? [30, 40, 30] : 12);
      const s = document.createElement('i'); s.className = 'burst'; mala.appendChild(s); setTimeout(() => s.remove(), 650); });
    view.querySelector('#undo').addEventListener('click', () => draw(jcAdd(rec, k, -1)));
    view.querySelector('#fin').addEventListener('click', () => { if (history.length > 1) history.back(); else location.hash = '#/sadhana'; });
  };


  // ---------- kuṇḍalī ----------
  // three chart styles. East: signs fixed, Meṣa top-middle, counter-clockwise. North: houses fixed, lagna top-middle.
  // South: signs fixed, Mīna top-left, clockwise.
  const EAST = [[150, 50], [67, 30], [30, 67], [50, 150], [30, 233], [67, 270], [150, 250], [233, 270], [270, 233], [250, 150], [270, 67], [233, 30]];
  const NORTH = [[150, 78], [75, 32], [32, 75], [78, 150], [32, 225], [75, 268], [150, 222], [225, 268], [268, 225], [222, 150], [268, 75], [225, 32]];
  const SOUTH = [[112.5, 37.5], [187.5, 37.5], [262.5, 37.5], [262.5, 112.5], [262.5, 187.5], [262.5, 262.5], [187.5, 262.5], [112.5, 262.5], [37.5, 262.5], [37.5, 187.5], [37.5, 112.5], [37.5, 37.5]];
  const GCOL = { su: '#ffcf6b', mo: '#ffffff', ma: '#ff7a7a', me: '#8dffcf', ju: '#ffe39a', ve: '#ffa8e6', sa: '#a9c2ff', ra: '#cdb3ff', ke: '#ffbf94' };
  const LINES = {
    east: 'M100 0 V300 M200 0 V300 M0 100 H300 M0 200 H300 M0 0 L100 100 M300 0 L200 100 M0 300 L100 200 M300 300 L200 200',
    north: 'M0 0 L300 300 M300 0 L0 300 M150 0 L300 150 L150 300 L0 150 Z',
    south: 'M75 0 V300 M150 0 V75 M150 225 V300 M225 0 V300 M0 75 H300 M0 150 H75 M225 150 H300 M0 225 H300' };
  function chartSVG(style, signOf, lagnaSign) {
    const l = LANG(), by = Array.from({ length: 12 }, () => []);
    for (const k of ORDER) by[signOf(k)].push(k);
    const pos = s => style === 'east' ? EAST[s] : style === 'south' ? SOUTH[s] : NORTH[(s - lagnaSign + 12) % 12];
    const cells = Array.from({ length: 12 }, (_, s) => { const [x, y] = pos(s);
      const names = by[s].map(k => [GN(k), GCOL[k]]); if (s === lagnaSign) names.unshift([T('k.lagnaFull'), '#8ff7ff']);
      const fs = names.length > 3 ? 8.6 : 10, lh = fs + 2, top = y - (names.length - 1) * lh / 2 + 6;
      const rn = esc(RN(s).replace(/ \(.*\)$/, '')) + (style === 'north' ? ` ${bnNum(s + 1)}` : '');
      return `<text x="${x}" y="${top - lh - 1}" text-anchor="middle" font-size="7.6" fill="rgba(255,255,255,.6)">${rn}</text>` +
        names.map(([n, c], i) => `<text x="${x}" y="${top + i * lh}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${c}">${esc(n)}</text>`).join('') +
        (style === 'south' && s === lagnaSign ? `<path d="M${x - 37.5} ${y - 22} L${x - 22} ${y - 37.5}" stroke="#8ff7ff" stroke-width="1.5"/>` : '');
    }).join('');
    return `<svg viewBox="-4 -4 308 308"><defs><linearGradient id="hl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff3d6e"/><stop offset=".35" stop-color="#ffcf6b"/><stop offset=".7" stop-color="#7ef6ff"/><stop offset="1" stop-color="#b78cff"/></linearGradient>
      <radialGradient id="cbg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="rgba(120,0,20,.75)"/><stop offset="1" stop-color="rgba(20,0,3,.9)"/></radialGradient></defs>
      <rect x="0" y="0" width="300" height="300" rx="14" fill="url(#cbg)" stroke="url(#hl)" stroke-width="2.5"/>
      ${style === 'south' ? '<rect x="75" y="75" width="150" height="150" fill="rgba(0,0,0,.25)"/>' : ''}
      <g stroke="url(#hl)" stroke-width="1.4" fill="none"><path d="${LINES[style]}"/></g><g>${cells}</g></svg>`;
  }
  function sudarshanaSVG(ch) {
    const g = k => ch.grahas.find(x => x.key === k).rashi, l = LANG(), bases = [ch.lagna.rashi, g('mo'), g('su')], radii = [[40, 80], [80, 118], [118, 156]];
    let out = '';
    bases.forEach((b, ri) => { const [r0, r1] = radii[ri];
      for (let i = 0; i < 12; i++) { const s = (b + i) % 12, a0 = (-90 - 15 + i * 30) * Math.PI / 180, am = (-90 + i * 30) * Math.PI / 180;
        out += `<line x1="${160 + r0 * Math.cos(a0)}" y1="${160 + r0 * Math.sin(a0)}" x2="${160 + r1 * Math.cos(a0)}" y2="${160 + r1 * Math.sin(a0)}"/>`;
        const ks = ORDER.filter(k => g(k) === s).map(k => GN(k)).join(' '), rm = (r0 + r1) / 2;
        out += `<text x="${160 + rm * Math.cos(am)}" y="${160 + rm * Math.sin(am) - 4}" font-size="${LANG() === 'en' ? 7 : 6}" text-anchor="middle" fill="rgba(255,255,255,.6)" stroke="none">${esc(LANG() === 'en' ? RN(s).slice(0, 4) : RN(s))}</text>`;
        if (ks) out += `<text x="${160 + rm * Math.cos(am)}" y="${160 + rm * Math.sin(am) + 8}" font-size="10" font-weight="700" text-anchor="middle" fill="#fff" stroke="none">${esc(ks)}</text>`; } });
    return `<svg viewBox="0 0 320 320"><g fill="none" stroke="url(#hl2)" stroke-width="1.4"><defs><linearGradient id="hl2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff2d55"/><stop offset=".5" stop-color="#ffd166"/><stop offset="1" stop-color="#7cffcb"/></linearGradient></defs>
      ${[40, 80, 118, 156].map(r => `<circle cx="160" cy="160" r="${r}"/>`).join('')}${out}</g><circle cx="160" cy="160" r="6" fill="#ffd166"/></svg>`;
  }
  const VARGA_N = { bn: { 1: 'রাশি', 2: 'হোরা', 3: 'দ্রেক্কাণ', 4: 'চতুর্থাংশ', 7: 'সপ্তাংশ', 9: 'নবাংশ', 10: 'দশাংশ', 12: 'দ্বাদশাংশ', 16: 'ষোড়শাংশ', 20: 'বিংশাংশ', 24: 'চতুর্বিংশাংশ', 27: 'ভাংশ', 30: 'ত্রিংশাংশ', 40: 'খবেদাংশ', 45: 'অক্ষবেদাংশ', 60: 'ষষ্ট্যংশ' },
    hi: { 1: 'राशि', 2: 'होरा', 3: 'द्रेष्काण', 4: 'चतुर्थांश', 7: 'सप्तांश', 9: 'नवांश', 10: 'दशांश', 12: 'द्वादशांश', 16: 'षोडशांश', 20: 'विंशांश', 24: 'चतुर्विंशांश', 27: 'भांश', 30: 'त्रिंशांश', 40: 'खवेदांश', 45: 'अक्षवेदांश', 60: 'षष्ट्यंश' },
    en: { 1: 'Rāśi', 2: 'Horā', 3: 'Drekkāṇa', 4: 'Caturthāṃśa', 7: 'Saptāṃśa', 9: 'Navāṃśa', 10: 'Daśāṃśa', 12: 'Dvādaśāṃśa', 16: 'Ṣoḍaśāṃśa', 20: 'Viṃśāṃśa', 24: 'Caturviṃśāṃśa', 27: 'Bhāṃśa', 30: 'Triṃśāṃśa', 40: 'Khavedāṃśa', 45: 'Akṣavedāṃśa', 60: 'Ṣaṣṭyaṃśa' } };

  const ktabs = on => `<div class="btns"><a class="btn small${on === 'chart' ? ' on' : ' ghost'}" href="#/kundali">${T('k.tabChart')}</a><a class="btn small${on === 'vicara' ? ' on' : ' ghost'}" href="#/kundali/vicara">${T('k.tabVicara')}</a></div>`;
  // the reading: what the texts say in the native's favour, nothing else (engine/phala.js)
  // how and when to take the midday Āyurveda preparation, by its form
  const AYW = {
    bn: { why: 'কেন আপনার জন্য:', whyT: 'আপনার কুণ্ডলী থেকে গণনা করা প্রকৃতিতে {d} প্রধান।', make: 'কীভাবে বানাবেন:', when: 'কখন, কতটা:',
      t: { 'Soup': 'দুপুরের খাবারের শুরুতে, ভাতের সঙ্গে প্রথম পাতে এক ছোট বাটি (প্রায় আধা কাপ) গরম গরম।', 'Thin gruel': 'দুপুরের খাবারের শুরুতে আধা কাপ — হালকা, তাই খিদে জাগায়; তারপর সাধারণ খাবার।', 'Fresh juice': 'সদ্য তৈরি করে খাবারের অন্তত আধ ঘণ্টা আগে ১–২ চা-চামচ; রেখে দেবেন না।', 'Paste': 'খাবারের আগে আধা থেকে এক চা-চামচ, অল্প জল বা মধুর সঙ্গে (যোগে যা বলা আছে)।', 'Powder': 'খাবারের পরে আধা চা-চামচ, অল্প গরম জলের সঙ্গে।', 'Cold infusion': 'আগের রাতে ভিজিয়ে রেখে সকালে ছেঁকে; দুপুরে খাবারের পরে আধা কাপ।', 'Hot water': 'খাবারের সময় ও পরে অল্প অল্প চুমুকে গরম জল — ঠান্ডা জলের বদলে।', def: 'দুপুরের খাবারের সঙ্গে অল্প মাত্রায়।' } },
    hi: { why: 'आपके लिए क्यों:', whyT: 'आपकी कुण्डली से गणना की गई प्रकृति में {d} प्रधान है।', make: 'कैसे बनाएँ:', when: 'कब, कितना:',
      t: { 'Soup': 'दोपहर के भोजन के आरम्भ में, चावल के साथ पहले कौर में एक छोटी कटोरी (लगभग आधा कप) गरम-गरम।', 'Thin gruel': 'दोपहर के भोजन के आरम्भ में आधा कप — हल्का, भूख जगाता है; फिर सामान्य भोजन।', 'Fresh juice': 'ताज़ा बनाकर भोजन से कम से कम आधा घण्टा पहले १–२ चम्मच; रखकर न छोड़ें।', 'Paste': 'भोजन से पहले आधा से एक चम्मच, थोड़े जल या मधु के साथ (योग में जैसा कहा है)।', 'Powder': 'भोजन के बाद आधा चम्मच, थोड़े गुनगुने जल के साथ।', 'Cold infusion': 'पिछली रात भिगोकर सुबह छानें; दोपहर भोजन के बाद आधा कप।', 'Hot water': 'भोजन के समय और बाद में घूँट-घूँट गरम जल — ठण्डे जल के स्थान पर।', def: 'दोपहर के भोजन के साथ थोड़ी मात्रा में।' } },
    en: { why: 'Why for you:', whyT: 'In the constitution worked out from your chart, {d} leads.', make: 'How to make it:', when: 'When and how much:',
      t: { 'Soup': 'At the start of the midday meal, a small bowl (about half a cup), hot, with the first helping of rice.', 'Thin gruel': 'Half a cup at the start of lunch — light, it wakes the appetite; then the usual meal.', 'Fresh juice': 'Freshly made, 1–2 teaspoons at least half an hour before the meal; do not keep it.', 'Paste': 'Half to one teaspoon before the meal, with a little water or honey (as the recipe says).', 'Powder': 'Half a teaspoon after the meal with a little warm water.', 'Cold infusion': 'Soak the night before, strain in the morning; half a cup after lunch.', 'Hot water': 'Sips of hot water with and after the meal, in place of cold water.', def: 'A small amount with the midday meal.' } } };
  // Rudrākṣa. What the Śiva Purāṇa says (Vidyeśvarasaṃhitā 25 in J. L. Shastri's chapter division): the deity of each
  // mukhī, the wearing mantras (v. 81), where some beads are worn, beads to reject (v. 22, 46), food to avoid (v. 43),
  // everyone may wear it (v. 47). Checked against the text, Dec 2026. The Purāṇa does NOT pair mukhīs with grahas and does
  // not choose beads by a chart: that pairing and this page's choice are current custom, and the page says so.
  const RMUKHI = { su: 1, mo: 2, ma: 3, me: 4, ju: 5, ve: 6, sa: 7, ra: 8, ke: 9 };
  const RMAN = { 1: 'ॐ ह्रीं नमः', 2: 'ॐ नमः', 3: 'ॐ क्लीं नमः', 4: 'ॐ ह्रीं नमः', 5: 'ॐ ह्रीं नमः', 6: 'ॐ ह्रीं हुं नमः', 7: 'ॐ हुं नमः', 8: 'ॐ हुं नमः', 9: 'ॐ ह्रीं हुं नमः', 12: 'ॐ क्रौं क्षौं रौं नमः' };
  const RUT = {
    bn: { title: 'রুদ্রাক্ষ',
      intro: 'শিবপুরাণে রুদ্রাক্ষকে শিবের অতি প্রিয় বলা হয়েছে। সেখানে প্রতিটি মুখের রুদ্রাক্ষের দেবতা আর ধারণের মন্ত্র দেওয়া আছে।',
      custom: 'কোন রুদ্রাক্ষ কার জন্য — এই বাছাই শিবপুরাণের নয়। একমুখী–সূর্য, দ্বিমুখী–চন্দ্র … নবমুখী–কেতু, এই গ্রহের জোড় এখনকার প্রচলিত রীতি; অ্যাপ সেই রীতিতে আপনার কুণ্ডলী দেখে নিচের রুদ্রাক্ষগুলি বেছেছে।',
      mukhi: '{n}মুখী রুদ্রাক্ষ', deityL: 'শিবপুরাণে দেবতা', whyL: 'কেন আপনার জন্য',
      deity: { 1: 'সাক্ষাৎ শিব', 2: 'দেবদেবেশ', 3: 'দেবতার নাম নেই; বলা হয়েছে এর প্রভাবে সব বিদ্যা প্রতিষ্ঠিত হয়', 4: 'ব্রহ্মা', 5: 'কালাগ্নি রুদ্র', 6: 'কার্তিকেয়', 7: 'অনঙ্গ', 8: 'ভৈরব (বসুমূর্তি)', 9: 'ভৈরব, কপিল মুনি; অধিষ্ঠাত্রী দুর্গা', 12: 'দ্বাদশ আদিত্য' },
      where: { 6: 'শিবপুরাণ: ডান বাহুতে পরতে বলা হয়েছে।', 9: 'শিবপুরাণ: বাঁ হাতে পরতে বলা হয়েছে।', 12: 'শিবপুরাণ: চুলে (মাথায়) পরতে বলা হয়েছে।' },
      why: { moon: 'আপনার জন্মের সময় চাঁদ যে রাশিতে ছিল (চন্দ্ররাশি), তার অধিপতি {g}। চন্দ্ররাশি মনের রাশি, তাই প্রচলিত রীতিতে এর অধিপতির রুদ্রাক্ষ পরা হয়।',
        maha: 'এখন আপনার {gg} মহাদশা চলছে, {d} পর্যন্ত। জীবনের এই পর্বে {g} প্রধান গ্রহ।', antara: 'মহাদশার ভেতরে এখন {gg} অন্তর্দশা চলছে, {d} পর্যন্ত।',
        sade: 'এখন শনি আপনার চন্দ্ররাশি থেকে {h} নম্বর স্থানে — প্রচলিত কথায় {n}, যে সময়টাকে কঠিন বলে ধরা হয়।', sn: ['"সাড়ে সাতি"', '"অষ্টম শনি"'],
        ks: 'আপনার কুণ্ডলীতে সব গ্রহ রাহু-কেতুর একই পাশে — প্রচলিত নাম "কালসর্প"; প্রচলিত রীতিতে তখন রাহু ও কেতুর রুদ্রাক্ষ পরা হয়।',
        all: 'পঞ্চমুখী সবচেয়ে সহজলভ্য; গ্রহ না দেখেও যে কেউ শিবের রুদ্রাক্ষ হিসেবে পরতে পারেন।' },
      alt: 'একমুখী খুব দুষ্প্রাপ্য। শিবপুরাণে দ্বাদশমুখীকে দ্বাদশ আদিত্যের (সূর্যের) রূপ বলা হয়েছে, তাই প্রচলিত রীতিতে অনেকে তার বদলে দ্বাদশমুখী নেন। দ্বাদশমুখীর মন্ত্র: {m}',
      mantra: 'ধারণের মন্ত্র (শিবপুরাণ)', jc: 'জপ শুরু করুন',
      howH: 'শিবপুরাণ যা বলে', how: ['ভক্তি ও শ্রদ্ধা নিয়ে, মন্ত্র বলে রুদ্রাক্ষ ধারণ করতে হয়; মন্ত্র ছাড়া ধারণকে শিবপুরাণে দোষ বলা হয়েছে।', 'পোকায় কাটা, ভাঙা, কাঁটা (দানা) না থাকা, চিড় ধরা বা গোল নয় এমন রুদ্রাক্ষ বাদ দিতে হয়; ছিদ্রহীন আর ছোলার মতো ছোট রুদ্রাক্ষও নয়।', 'রুদ্রাক্ষ যিনি পরেন, তাঁর মাংস, রসুন, পেঁয়াজ, শাকবিশেষ ও মদ বর্জনীয়।', 'সব বর্ণ ও আশ্রমের মানুষ, নারীরাও, রুদ্রাক্ষ পরতে পারেন।'],
      src: 'সূত্র: শিবপুরাণ, বিদ্যেশ্বরসংহিতা, রুদ্রাক্ষমাহাত্ম্য অধ্যায় (জে. এল. শাস্ত্রী সংস্করণের ভাগে অধ্যায় ২৫; মন্ত্র শ্লোক ৮১)। সংস্করণভেদে অধ্যায়-সংখ্যা আলাদা হতে পারে।',
      buy: 'অ্যাপের পরামর্শ: আসল রুদ্রাক্ষ চেনা জরুরি — বিশ্বস্ত দোকান থেকে নিন।' },
    hi: { title: 'रुद्राक्ष',
      intro: 'शिवपुराण में रुद्राक्ष को शिव का अत्यन्त प्रिय कहा गया है। वहाँ हर मुख के रुद्राक्ष का देवता और धारण का मन्त्र दिया है।',
      custom: 'कौन-सा रुद्राक्ष किसके लिए — यह चुनाव शिवपुराण का नहीं। एकमुखी–सूर्य, द्विमुखी–चन्द्र … नवमुखी–केतु, यह ग्रह-जोड़ी आज की प्रचलित रीति है; ऐप ने उसी रीति से आपकी कुण्डली देखकर नीचे के रुद्राक्ष चुने हैं।',
      mukhi: '{n}मुखी रुद्राक्ष', deityL: 'शिवपुराण में देवता', whyL: 'आपके लिए क्यों',
      deity: { 1: 'साक्षात् शिव', 2: 'देवदेवेश', 3: 'देवता का नाम नहीं; कहा है इसके प्रभाव से सब विद्याएँ प्रतिष्ठित होती हैं', 4: 'ब्रह्मा', 5: 'कालाग्नि रुद्र', 6: 'कार्तिकेय', 7: 'अनंग', 8: 'भैरव (वसुमूर्ति)', 9: 'भैरव, कपिल मुनि; अधिष्ठात्री दुर्गा', 12: 'द्वादश आदित्य' },
      where: { 6: 'शिवपुराण: दाहिनी भुजा में पहनने को कहा है।', 9: 'शिवपुराण: बाएँ हाथ में पहनने को कहा है।', 12: 'शिवपुराण: केशों (सिर) में पहनने को कहा है।' },
      why: { moon: 'आपके जन्म के समय चन्द्रमा जिस राशि में था (चन्द्रराशि), उसके स्वामी {g} हैं। चन्द्रराशि मन की राशि है, इसलिए प्रचलित रीति में इसके स्वामी का रुद्राक्ष पहना जाता है।',
        maha: 'अभी आपकी {g} की महादशा चल रही है, {d} तक। जीवन के इस दौर में {g} प्रधान ग्रह हैं।', antara: 'महादशा के भीतर अभी {g} की अन्तर्दशा चल रही है, {d} तक।',
        sade: 'अभी शनि आपकी चन्द्रराशि से {h}वें स्थान में हैं — प्रचलित भाषा में {n}, जिसे कठिन समय माना जाता है।', sn: ['"साढ़े साती"', '"अष्टम शनि"'],
        ks: 'आपकी कुण्डली में सब ग्रह राहु-केतु के एक ही ओर हैं — प्रचलित नाम "कालसर्प"; प्रचलित रीति में तब राहु और केतु के रुद्राक्ष पहने जाते हैं।',
        all: 'पंचमुखी सबसे सुलभ है; ग्रह देखे बिना भी कोई भी शिव के रुद्राक्ष के रूप में पहन सकता है।' },
      alt: 'एकमुखी बहुत दुर्लभ है। शिवपुराण में द्वादशमुखी को द्वादश आदित्यों (सूर्य) का रूप कहा है, इसलिए प्रचलित रीति में कई लोग उसकी जगह द्वादशमुखी लेते हैं। द्वादशमुखी का मन्त्र: {m}',
      mantra: 'धारण-मन्त्र (शिवपुराण)', jc: 'जप आरम्भ करें',
      howH: 'शिवपुराण क्या कहता है', how: ['भक्ति और श्रद्धा से, मन्त्र बोलकर रुद्राक्ष धारण करें; बिना मन्त्र धारण को शिवपुराण में दोष कहा है।', 'कीड़ा लगा, टूटा, काँटे (दाने) रहित, दरार वाला या गोल न हो — ऐसा रुद्राक्ष त्याज्य है; बिना छेद का और चने जितना छोटा भी नहीं।', 'रुद्राक्ष धारण करने वाले के लिए मांस, लहसुन, प्याज़, कुछ शाक और मदिरा वर्जित हैं।', 'सभी वर्णों और आश्रमों के लोग, स्त्रियाँ भी, रुद्राक्ष पहन सकते हैं।'],
      src: 'स्रोत: शिवपुराण, विद्येश्वरसंहिता, रुद्राक्षमाहात्म्य अध्याय (जे. एल. शास्त्री संस्करण के विभाग में अध्याय २५; मन्त्र श्लोक ८१)। संस्करण के अनुसार अध्याय-संख्या भिन्न हो सकती है।',
      buy: 'ऐप की सलाह: असली रुद्राक्ष की पहचान ज़रूरी — विश्वसनीय दुकान से लें।' },
    en: { title: 'Rudrākṣa',
      intro: 'The Śiva Purāṇa calls rudrākṣa very dear to Śiva. It gives the deity of each face (mukhī) and the mantra for wearing it.',
      custom: 'Which bead suits whom is not from the Śiva Purāṇa. Pairing faces with grahas (one-mukhī–Sun, two-mukhī–Moon … nine-mukhī–Ketu) is current custom; the app follows that custom to choose the beads below from your chart.',
      mukhi: '{n}-mukhī rudrākṣa', deityL: 'Deity in the Śiva Purāṇa', whyL: 'Why for you',
      deity: { 1: 'Śiva himself', 2: 'the Lord of gods', 3: 'no deity named; it is said that by its power all learning becomes established', 4: 'Brahmā', 5: 'Kālāgni Rudra', 6: 'Kārttikeya', 7: 'Anaṅga', 8: 'Bhairava (Vasumūrti)', 9: 'Bhairava and the sage Kapila; Durgā presides', 12: 'the twelve Ādityas' },
      where: { 6: 'Śiva Purāṇa: to be worn on the right arm.', 9: 'Śiva Purāṇa: to be worn on the left hand.', 12: 'Śiva Purāṇa: to be worn in the hair (on the head).' },
      why: { moon: 'The sign the Moon was in at your birth (your Moon sign) is ruled by {g}. The Moon sign is the sign of the mind, so custom gives the bead of its lord.',
        maha: 'You are now in the mahādaśā of {g}, until {d}. In this period of life {g} is the leading graha.', antara: 'Within it, the antardaśā of {g} is running, until {d}.',
        sade: 'Saturn is now in house {h} from your Moon sign — popularly {n}, taken to be a hard time.', sn: ['"sāḍhe sātī"', '"eighth Saturn"'],
        ks: 'All grahas in your chart lie on one side of Rāhu–Ketu — popularly "kālasarpa"; custom then gives the beads of Rāhu and Ketu.',
        all: 'The five-mukhī is the easiest to find; anyone may wear it as Śiva\'s bead, without looking at grahas.' },
      alt: 'One-mukhī is very rare. The Śiva Purāṇa calls the twelve-mukhī the form of the twelve Ādityas (the Sun), so by custom many take it instead. Its mantra: {m}',
      mantra: 'Wearing mantra (Śiva Purāṇa)', jc: 'Start japa',
      howH: 'What the Śiva Purāṇa says', how: ['Wear the bead with devotion and faith, saying its mantra; the Purāṇa faults wearing it without the mantra.', 'Reject beads that are worm-eaten, broken, without their thorny grains, cracked or not round; also beads without a hole and beads as small as a gram.', 'One who wears rudrākṣa should avoid meat, garlic, onion, certain greens and liquor.', 'People of every varṇa and āśrama, women too, may wear rudrākṣa.'],
      src: 'Source: Śiva Purāṇa, Vidyeśvara Saṃhitā, the chapter on the greatness of rudrākṣa (ch. 25 in J. L. Shastri\'s edition; mantras in v. 81). Chapter numbers can differ between editions.',
      buy: 'The app\'s advice: genuine beads matter — buy from a trusted shop.' } };
  routes.rudra = async () => {
    const rec = active(); if (!rec) { location.hash = '#/'; return; }
    await boot(); const l = LANG(), Z = RUT[l], ch = chartOf(rec), jd = jdNow(), pos = {}; for (const g of ch.grahas) pos[g.key] = g;
    const off = TZ.offsetAt(rec.place.tz, Date.now()), dd = j => dateStr(j, off).split(',')[0];
    const GEN = { su: 'সূর্যের', mo: 'চন্দ্রের', ma: 'মঙ্গলের', me: 'বুধের', ju: 'বৃহস্পতির', ve: 'শুক্রের', sa: 'শনির', ra: 'রাহুর', ke: 'কেতুর' };
    const gg = k => l === 'bn' ? GEN[k] : GN(k), GA = k => l === 'en' && (k === 'su' || k === 'mo') ? 'the ' + GN(k) : GN(k), fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, x) => v[x] !== undefined ? v[x] : '');
    const LORDS = ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'];
    const md = ch.dasha.maha.find(x => x.start <= jd && jd < x.end), ad = md && Dasha5.subs(md).find(x => x.start <= jd && jd < x.end);
    const TR = Transit.today(ch, jd), sah = (TR.find(x => x.k === 'sa') || {}).h;
    const ra = pos.ra.lon, side = k => ((pos[k].lon - ra + 360) % 360) < 180;
    const ks = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'].every(k => side(k)) || ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'].every(k => !side(k));
    const want = new Map(), add = (k, why) => { const n = RMUKHI[k]; if (!want.has(n)) want.set(n, []); want.get(n).push(why); };
    add(LORDS[pos.mo.rashi], fill(Z.why.moon, { g: GA(LORDS[pos.mo.rashi]) }));
    if (md) add(md.lord, fill(Z.why.maha, { g: GA(md.lord), gg: gg(md.lord), d: dd(md.end) }));
    if (ad) add(ad.lord, fill(Z.why.antara, { g: GA(ad.lord), gg: gg(ad.lord), d: dd(ad.end) }));
    if ([12, 1, 2, 8].includes(sah)) add('sa', fill(Z.why.sade, { h: bnNum(sah), n: Z.why.sn[sah === 8 ? 1 : 0] }));
    if (ks) { add('ra', Z.why.ks); add('ke', Z.why.ks); }
    if (!want.has(5)) want.set(5, [Z.why.all]);
    const mtxt = m => l === 'en' ? Translit.toIAST(m) : l === 'bn' ? Translit.render(m, 'bn') : m;
    page(Z.title, `<p class="small muted">${Z.intro}</p><div class="card small"><span class="caution">${esc(Z.custom)}</span></div>
      ${[...want.entries()].map(([n, why]) => { const m = RMAN[n] || 'ॐ नमः शिवाय', ms = mtxt(m);
        return `<div class="card"><b>${esc(fill(Z.mukhi, { n: bnNum(n) }))}</b>
        <p class="small" style="margin:6px 0 2px">${Z.deityL}: <b>${esc(Z.deity[n] || '—')}</b></p>${Z.where[n] ? `<p class="small muted" style="margin:2px 0">${esc(Z.where[n])}</p>` : ''}
        <p class="small" style="margin:8px 0 2px"><b>${Z.whyL}</b></p>${[...new Set(why)].map(w => `<p class="small" style="margin:2px 0">${esc(w)}</p>`).join('')}
        ${n === 1 ? `<p class="small muted" style="margin:4px 0 0">${esc(fill(Z.alt, { m: mtxt(RMAN[12]) }))}</p>` : ''}
        <p style="margin:8px 0 0">${Z.mantra}: <b>${esc(ms)}</b></p><a class="btn small" href="#/jc/${encodeURIComponent(m)}/108">${Z.jc}</a></div>`; }).join('')}
      <div class="card"><b>${Z.howH}</b><ul class="small" style="margin:6px 0 0;padding-left:18px">${Z.how.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <p class="small muted">${Z.buy}</p><p class="small muted">${Z.src}</p>`);
  };
  // ---- my record: how regularly the day's tasks were done (green ≥ 70 %, yellow 40–69 %, red < 40 %) ----
  const ST = {
    bn: { title: 'আমার হিসাব', intro: 'প্রতিদিনের সাধনা পাতায় যত কাজে টিক দিয়েছেন, তার হিসাব। সবুজ = ৭০% বা বেশি, হলুদ = ৪০–৬৯%, লাল = ৪০%-এর কম, ধূসর = সেদিন খোলা হয়নি।', month: 'গত ৩০ দিন', week: 'সপ্তাহ অনুযায়ী (গড়)', days: 'কাজ হয়েছে {n} দিন', avg: 'দিনে গড়ে {n}টি কাজ', best: 'টানা {n} দিন', wk: '{n} সপ্তাহ আগে', thisWk: 'এই সপ্তাহ', none: 'এখনও কোনো হিসাব নেই — সাধনা পাতায় কাজ শেষ করে টিক দিন।', tip: { g: 'খুব ভালো — এভাবেই চালিয়ে যান।', y: 'মোটামুটি — রোজ অন্তত সকালের কাজগুলি করুন।', r: 'কম হচ্ছে — সারা দিনের সব নয়, সকালের দু-তিনটি কাজ দিয়ে শুরু করুন।' } },
    hi: { title: 'मेरा हिसाब', intro: 'दैनिक साधना पृष्ठ पर जितने कामों पर टिक किया, उसका हिसाब। हरा = ७०% या अधिक, पीला = ४०–६९%, लाल = ४०% से कम, धूसर = उस दिन नहीं खोला।', month: 'पिछले ३० दिन', week: 'सप्ताह के अनुसार (औसत)', days: 'काम हुआ {n} दिन', avg: 'दिन में औसत {n} काम', best: 'लगातार {n} दिन', wk: '{n} सप्ताह पहले', thisWk: 'यह सप्ताह', none: 'अभी कोई हिसाब नहीं — साधना पृष्ठ पर काम पूरा कर टिक करें।', tip: { g: 'बहुत अच्छा — ऐसे ही चलाते रहें।', y: 'ठीक-ठाक — रोज़ कम से कम सुबह के काम करें।', r: 'कम हो रहा है — पूरे दिन के नहीं, सुबह के दो-तीन कामों से शुरू करें।' } },
    en: { title: 'My record', intro: 'A count of the tasks you ticked on the daily sādhanā page. Green = 70 % or more, yellow = 40–69 %, red = under 40 %, grey = not opened that day.', month: 'Last 30 days', week: 'By week (average)', days: 'Tasks done on {n} days', avg: 'On average {n} tasks a day', best: '{n} days in a row', wk: '{n} weeks ago', thisWk: 'This week', none: 'No record yet — tick tasks on the sādhanā page as you finish them.', tip: { g: 'Very good — keep it up.', y: 'Fair — do at least the morning tasks every day.', r: 'Low — start with two or three morning tasks rather than the whole day.' } } };
  routes.stats = async () => {
    const rec = active(); if (!rec) { location.hash = '#/'; return; }
    await boot(); const l = LANG(), Z = ST[l], pk = pkey(rec), done = (store.get('done', {})[pk]) || {}, tot = (store.get('tot', {})[pk]) || {}, today = todayKey();
    const days = Array.from({ length: 30 }, (_, i) => A.addDays(today, i - 29)), pct = d => tot[d] ? Math.min(1, (done[d] || []).length / tot[d]) : null;
    const col = p => p === null ? 'rgba(255,255,255,.12)' : p >= .7 ? '#3ddc84' : p >= .4 ? '#ffd166' : '#ff5c6c', cls = p => p >= .7 ? 'g' : p >= .4 ? 'y' : 'r';
    const act = days.filter(d => (done[d] || []).length), avgN = act.length ? act.reduce((a, d) => a + done[d].length, 0) / act.length : 0;
    let streak = 0; for (let i = 29; i >= 0; i--) { if ((done[days[i]] || []).length) streak++; else if (i < 29) break; }
    const weeks = Array.from({ length: 8 }, (_, w) => { const ds = Array.from({ length: 7 }, (_, j) => A.addDays(today, -(w * 7 + j))).map(pct).filter(x => x !== null); return ds.length ? ds.reduce((a, b) => a + b, 0) / ds.length : null; }).reverse();
    const all = days.map(pct).filter(x => x !== null), mean = all.length ? all.reduce((a, b) => a + b, 0) / all.length : null;
    page(Z.title, `<p class="small muted">${Z.intro}</p>${mean === null ? `<p class="muted">${Z.none}</p>` : `
      <div class="day"><b style="color:${col(mean)}">${bnNum(Math.round(mean * 100))}%</b> · ${esc(Z.tip[cls(mean)])}<br><span class="small">${esc(Z.days.replace('{n}', bnNum(act.length)))} · ${esc(Z.avg.replace('{n}', bnNum(avgN.toFixed(1))))} · ${esc(Z.best.replace('{n}', bnNum(streak)))}</span></div>
      <h2>${Z.month}</h2><div class="card"><div style="display:grid;grid-template-columns:repeat(10,1fr);gap:5px">${days.map(d => { const p = pct(d);
        return `<div title="${d}" style="aspect-ratio:1;border-radius:6px;background:${col(p)};display:flex;align-items:center;justify-content:center;font-size:.7rem;color:#1a0005">${bnNum(+d.slice(8))}</div>`; }).join('')}</div></div>
      <h2>${Z.week}</h2><div class="card"><svg viewBox="0 0 320 150" style="width:100%">${weeks.map((p, i) => { const h = p === null ? 2 : Math.max(2, p * 110), x = 12 + i * 38;
        return `<rect x="${x}" y="${120 - h}" width="26" height="${h}" rx="4" fill="${col(p)}"/><text x="${x + 13}" y="${116 - h}" text-anchor="middle" font-size="10" fill="#fff">${p === null ? '' : bnNum(Math.round(p * 100)) + '%'}</text>
        <text x="${x + 13}" y="138" text-anchor="middle" font-size="9" fill="rgba(255,255,255,.65)">${i === 7 ? esc(Z.thisWk) : bnNum(7 - i)}</text>`; }).join('')}<line x1="8" y1="120" x2="312" y2="120" stroke="rgba(255,255,255,.3)"/></svg>
        <p class="small muted">${esc(Z.wk.replace('{n}', '…'))}</p></div>`}`);
  };
  // ---- v1.17: Khanā, Varṣaphala (Tājika), Praśna ----
  const NEWS = {
    bn: { ck: { varsha: 'বর্ষফল', prashna: 'প্রশ্ন', rudra: 'রুদ্রাক্ষ' }, kh: 'আজকের খনার বচন', khSrc: 'বৃহৎ খনার বচন',
      vT: 'বর্ষফল (তাজিক)', vIntro: 'জন্মদিনে সূর্য যখন জন্মকালের জায়গায় ফেরে, সেই মুহূর্তের কুণ্ডলী থেকে বছরের ফল — তাজিক নীলকণ্ঠী ও তাজিকভূষণ অনুযায়ী।', year: '{a} বছর পূর্ণ হওয়ার বছর', prev: '← আগের বছর', next: 'পরের বছর →',
      start: 'বর্ষপ্রবেশ', lag: 'বর্ষলগ্ন', lord: 'বর্ষেশ', mun: 'মুন্থা', munN: 'এ বছরের বিশেষ মনোযোগের বিষয়', good: 'এ বছরের শুভ দিক', bh: 'যে ভাবগুলি এ বছর অনুকূল', none: '—', calc: 'গণনা চলছে…',
      pT: 'প্রশ্ন — এখন শুরু করবেন কি?', pIntro: 'মনে একটি নির্দিষ্ট প্রশ্ন স্থির করে বিষয় বেছে নিন। এই মুহূর্তের কুণ্ডলী (প্রশ্নলগ্ন) থেকে ছয়টি প্রশ্নগ্রন্থের লক্ষণ গোনা হয়।', ask: 'দেখুন',
      types: { gen: 'যেকোনো কাজ সফল হবে কি', trade: 'লাভ, কেনা-বেচা, ব্যবসা', service: 'চাকরি ও কাজের জায়গা', rajya: 'পদ ও উন্নতি', land: 'জমি-বাড়ি', travel: 'যাত্রা', hope: 'মনের ইচ্ছা পূরণ', marriage: 'বিবাহ', lost: 'হারানো জিনিস' },
      plus: 'অনুকূল লক্ষণ', minus: 'বাধার লক্ষণ', vGood: 'অনুকূল — এগিয়ে যান।', vMix: 'মিশ্র — ভালো প্রস্তুতি নিয়ে এগোন।', vWait: 'এখনই নয় — ধৈর্য ধরুন, সাধনা পাতার নিয়ম পালন করুন, কিছুদিন পরে আবার দেখুন।', at: 'প্রশ্নের সময়: {t}' },
    hi: { ck: { varsha: 'वर्षफल', prashna: 'प्रश्न', rudra: 'रुद्राक्ष' }, kh: 'आज का खना-वचन', khSrc: 'बृहत् खना वचन',
      vT: 'वर्षफल (ताजिक)', vIntro: 'जन्मदिन पर जब सूर्य जन्म के स्थान पर लौटता है, उस क्षण की कुण्डली से वर्ष का फल — ताजिक नीलकण्ठी और ताजिकभूषण के अनुसार।', year: '{a} वर्ष पूरे होने का वर्ष', prev: '← पिछला वर्ष', next: 'अगला वर्ष →',
      start: 'वर्षप्रवेश', lag: 'वर्षलग्न', lord: 'वर्षेश', mun: 'मुन्था', munN: 'इस वर्ष का विशेष ध्यान का विषय', good: 'इस वर्ष के शुभ पक्ष', bh: 'जो भाव इस वर्ष अनुकूल हैं', none: '—', calc: 'गणना हो रही है…',
      pT: 'प्रश्न — अभी आरम्भ करें?', pIntro: 'मन में एक निश्चित प्रश्न रखकर विषय चुनें। इस क्षण की कुण्डली (प्रश्नलग्न) से छह प्रश्न-ग्रन्थों के लक्षण गिने जाते हैं।', ask: 'देखें',
      types: { gen: 'कोई भी कार्य सफल होगा क्या', trade: 'लाभ, क्रय-विक्रय, व्यापार', service: 'नौकरी और कार्यस्थल', rajya: 'पद और उन्नति', land: 'भूमि-भवन', travel: 'यात्रा', hope: 'मन की इच्छा पूरी', marriage: 'विवाह', lost: 'खोई वस्तु' },
      plus: 'अनुकूल लक्षण', minus: 'बाधा के लक्षण', vGood: 'अनुकूल — आगे बढ़ें।', vMix: 'मिश्र — अच्छी तैयारी के साथ आगे बढ़ें।', vWait: 'अभी नहीं — धैर्य रखें, साधना पृष्ठ के नियम पालें, कुछ दिन बाद फिर देखें।', at: 'प्रश्न का समय: {t}' },
    en: { ck: { varsha: 'Annual chart', prashna: 'Praśna', rudra: 'Rudrākṣa' }, kh: 'Khanā\'s saying for today', khSrc: 'Bṛhat Khanār Vacan',
      vT: 'Varṣaphala (Tājika)', vIntro: 'The year read from the chart of the moment the Sun returns to its birth position — after the Tājikanīlakaṇṭhī and Tājikabhūṣaṇa.', year: 'The year completing {a}', prev: '← previous year', next: 'next year →',
      start: 'Year begins', lag: 'Year lagna', lord: 'Lord of the year', mun: 'Munthā', munN: 'The subject to watch this year', good: 'Good points of the year', bh: 'Houses favourable this year', none: '—', calc: 'Calculating…',
      pT: 'Praśna — begin now?', pIntro: 'Hold one clear question in mind and pick its subject. The signs of six praśna books are counted from the chart of this moment.', ask: 'Look',
      types: { gen: 'Will a piece of work succeed', trade: 'Profit, buying and selling, business', service: 'Job and workplace', rajya: 'Position and promotion', land: 'Land and house', travel: 'A journey', hope: 'A wish fulfilled', marriage: 'Marriage', lost: 'A lost thing' },
      plus: 'favourable signs', minus: 'signs of delay', vGood: 'Favourable — go ahead.', vMix: 'Mixed — go ahead well prepared.', vWait: 'Not yet — be patient, keep the sādhanā routine and look again in a few days.', at: 'Time of the question: {t}' } };
  // Khanā's rule-giving sayings, one per day in rotation; meanings in our own words
  const KH = [['kb 1.31', 'বৈশাখের প্রথম বৃষ্টিতে আউশ ধান দ্বিগুণ ফলে।', 'वैशाख की पहली वर्षा से आउश धान दोगुना फलता है।', 'The first rain of Vaiśākha doubles the early (āuś) rice.'],
    ['kb 2.38', 'জ্যৈষ্ঠে রোদ আর আষাঢ়ে ভরা বৃষ্টি হলে ফসল কেটে মাড়াই করে ঘর ভরে।', 'ज्येष्ठ में धूप और आषाढ़ में भरपूर वर्षा हो तो फसल से घर भर जाता है।', 'Sun in Jyaiṣṭha and full rain in Āṣāḍha fill the house with harvest.'],
    ['kb 1.29', 'দিনে রোদ আর রাতে বৃষ্টি — এতে ধানের ফলন বাড়ে।', 'दिन में धूप और रात में वर्षा — इससे धान की उपज बढ़ती है।', 'Sun by day and rain by night make the rice yield grow.'],
    ['kb 1.2', 'ধান রোয়ার সময় সারা শ্রাবণ আর ভাদ্রের বারো দিন পর্যন্ত — এর মধ্যে যত পারো।', 'धान रोपने का समय पूरा श्रावण और भाद्र के बारह दिन तक — इसी में जितना हो सके।', 'Plant rice through all of Śrāvaṇa and the first twelve days of Bhādra — as much as you can.'],
    ['kb 1.12', 'ধানে রোদ চাই, পানে ছায়া।', 'धान को धूप चाहिए, पान को छाया।', 'Rice wants sun; betel wants shade.'],
    ['kb 1.59', 'আম-কাঁঠাল কুড়ি হাত ফাঁক রেখে পুঁতবে; ঘন করে পুঁতলে গাছ হয়, ফল হয় না।', 'आम-कटहल बीस हाथ की दूरी पर लगाएँ; घना लगाने से पेड़ होता है, फल नहीं।', 'Plant mango and jackfruit twenty cubits apart; crowded trees grow but do not fruit.'],
    ['kb 1.14', 'কার্তিকে অল্প অল্প বৃষ্টিতে ধান দ্বিগুণ হয়।', 'कार्तिक में थोड़ी-थोड़ी वर्षा से धान दोगुना होता है।', 'Light rains in Kārttika double the rice.'],
    ['kb 1.13', 'ধান এক অঘ্রাণেই পাকে, আর পান ভালো হয় তিন শ্রাবণ পেরোলে।', 'धान एक अगहन में पकता है, पान तीन श्रावण बीतने पर अच्छा होता है।', 'Rice ripens within one Agrahāyaṇa; betel thrives after three Śrāvaṇas.'],
    ['kb 2.32', 'পৌষে যে কদিন কুয়াশা, বৈশাখে সে কদিন বৃষ্টি।', 'पौष में जितने दिन कोहरा, वैशाख में उतने दिन वर्षा।', 'As many foggy days in Pauṣa, so many rainy days in Vaiśākha.'],
    ['kb 2.37', 'মাঘে বৃষ্টি হলে ফসল প্রচুর হয়, মানুষ সুখে থাকে।', 'माघ में वर्षा हो तो फसल भरपूर होती है, लोग सुखी रहते हैं।', 'Rain in Māgha brings a rich harvest and contented people.'],
    ['kb 1.67', 'ফাল্গুনে কলাগাছ পুঁতলে সারা বছর কলা পাওয়া যায়।', 'फाल्गुन में केला लगाने से पूरे वर्ष केले मिलते हैं।', 'Plant bananas in Phālguna and you will have fruit all year.'],
    ['kb 1.28', 'অর্থ উপার্জনের ইচ্ছা থাকলে চৈত্রে ভুট্টা বোনো।', 'धन कमाने की इच्छा हो तो चैत्र में मक्का बोओ।', 'If you mean to earn, sow maize in Caitra.'],
    ['kb 1.3', 'মুলোর জন্য ষোলো চাষ, তুলোর আট, ধানের চার; পান বিনা চাষেই হয়।', 'मूली के लिए सोलह जुताई, कपास के लिए आठ, धान के लिए चार; पान बिना जुताई के होता है।', 'Radish wants sixteen ploughings, cotton eight, rice four; betel needs none.'],
    ['kb 1.20', 'আষাঢ়ের প্রথম পাঁচ দিনের মধ্যে ধান রুইলে চাষি সুখে থাকে, সম্মানও বাড়ে।', 'आषाढ़ के पहले पाँच दिनों में धान रोपने से किसान सुखी रहता है, मान भी बढ़ता है।', 'Rice planted in the first five days of Āṣāḍha keeps the farmer content and honoured.'],
    ['kb 1.21', 'আউশ ধান তিন মাসে ঘরে ওঠে।', 'आउश धान तीन महीने में घर आ जाता है।', 'Early (āuś) rice is harvested in three months.'],
    ['kb 1.22', 'ভাদ্রের চার দিন আর আশ্বিনের চার দিনে যত পারো কলাই বোনো।', 'भाद्र के चार दिन और आश्विन के चार दिन में जितना हो सके उड़द-कलाई बोओ।', 'Sow pulses (kalāi) as much as you can in four days of Bhādra and four of Āśvina.'],
    ['kb 1.25', 'ফাল্গুনের আট দিন আর চৈত্রের আট দিনে বোনা তিল কাস্তে ভরে কাটা যায়।', 'फाल्गुन के आठ दिन और चैत्र के आठ दिन में बोया तिल हँसिया भर कटता है।', 'Sesame sown in eight days of Phālguna and eight of Caitra gives a full sickle.'],
    ['kb 1.26', 'শরতের শেষে সরষে বোনো।', 'शरद के अन्त में सरसों बोओ।', 'Sow mustard at the end of autumn (śarat).'],
    ['kb 1.32', 'আউশের জমি বেলে মাটির, পাটের জমি এঁটেল মাটির।', 'आउश के लिए बलुई मिट्टी, पटसन के लिए चिकनी मिट्टी।', 'Early rice wants sandy soil; jute wants clay.'],
    ['kb 1.44', 'ফাল্গুনে পটল বুনলে ফলন দ্বিগুণ।', 'फाल्गुन में परवल बोने से उपज दोगुनी।', 'Pointed gourd sown in Phālguna yields double.'],
    ['kb 1.47', 'ওল ফাল্গুনেই পুঁততে হয়, দেরি করলে ফলন গোলমাল হয়।', 'जिमीकन्द (ओल) फाल्गुन में ही लगाएँ, देर करने से उपज बिगड़ती है।', 'Plant elephant-foot yam in Phālguna; later planting spoils the crop.'],
    ['kb 1.50', 'শ্রাবণের বৃষ্টির সময় কলমের চারা পোঁতো।', 'श्रावण की वर्षा के समय कलम के पौधे लगाओ।', 'Set out grafted saplings in the rains of Śrāvaṇa.'],
    ['kb 1.57', 'অঘ্রাণে বৃষ্টি না হলে কাঁঠালের ফল ধরে না।', 'अगहन में वर्षा न हो तो कटहल में फल नहीं लगता।', 'Without rain in Agrahāyaṇa, the jackfruit does not set fruit.'],
    ['kb 1.73', 'নারকেল গাছের গোড়ায় নুন-মেশানো মাটি দিলে তাড়াতাড়ি গুটি ধরে।', 'नारियल के पेड़ की जड़ में नमक मिली मिट्टी देने से जल्दी फल लगते हैं।', 'Salted soil at the foot of a coconut palm makes it set nuts sooner.'],
    ['kb 2.6', 'মঙ্গলবার ভোরে বা বুধবারে যাত্রা করলে যেখানে ইচ্ছা যাওয়া যায়।', 'मंगलवार की भोर में या बुधवार को यात्रा करें तो जहाँ चाहें जा सकते हैं।', 'Set out at dawn on Tuesday, or on Wednesday, and you may go wherever you wish.'],
    ['kb 2.8', 'যাত্রার জন্য রবি, বৃহস্পতি ও মঙ্গলবারের ভোরই সেরা।', 'यात्रा के लिए रविवार, गुरुवार और मंगलवार की भोर सबसे अच्छी।', 'For a journey, dawn on Sunday, Thursday or Tuesday is best.'],
    ['kb 2.23', 'দিনে বৃষ্টি আর রাতে তারাভরা আকাশ — সুখের মরসুমের লক্ষণ।', 'दिन में वर्षा और रात में तारों भरा आकाश — सुखद ऋतु का लक्षण।', 'Rain by day and a starry sky by night mark a good season.'],
    ['kb 2.27', 'চৈত্রে কাঁপুনি-ঠান্ডা, বৈশাখে ঝড়-শিলা, জ্যৈষ্ঠে তারা ফুটলে — সে বছর বর্ষা ভালো।', 'चैत्र में ठिठुरन, वैशाख में आँधी-ओले, ज्येष्ठ में तारे खिलें — उस वर्ष वर्षा अच्छी।', 'A chill in Caitra, storms and hail in Vaiśākha, bright stars in Jyaiṣṭha — that year the monsoon is good.'],
    ['kb 2.30', 'ব্যাঙ ঘন ঘন ডাকলে শিগগির বৃষ্টি হবে।', 'मेंढक बार-बार बोलें तो जल्दी वर्षा होगी।', 'When frogs croak again and again, rain is near.'],
    ['kb 2.36', 'জ্যৈষ্ঠ শুকনো আর আষাঢ়ে ভরা বর্ষা হলে ফসলের ভার মাটি সইতে পারে না।', 'ज्येष्ठ सूखा और आषाढ़ में भरपूर वर्षा हो तो धरती फसल का भार नहीं सह पाती।', 'A dry Jyaiṣṭha and a wet Āṣāḍha give more harvest than the earth can bear.'],
    ['kb 2.39', 'সূর্য মকরে থাকতে বৃষ্টি হলে ধান হয় স্তূপ করে।', 'सूर्य मकर में रहते वर्षा हो तो धान के ढेर लगते हैं।', 'Rain while the Sun is in Makara brings rice in heaps.'],
    ['kb 2.40', 'চৈত্র মাসে বৃষ্টি হলে ধানের ভালো ফলন হয়।', 'चैत्र में वर्षा हो तो धान की अच्छी उपज होती है।', 'Rain in Caitra brings a good rice crop.']];
  const khanaCard = jd => { const l = LANG(), x = KH[((Math.floor(jd + 0.5) % KH.length) + KH.length) % KH.length], Z = NEWS[l];
    return `<div class="card"><b>${Z.kh}</b><p style="margin:6px 0 0">${esc(x[{ bn: 1, hi: 2, en: 3 }[l]])}</p>${srcBox([x[0]], Z.khSrc)}</div>`; };
  routes.varsha = async (nArg) => {
    const rec = active(); if (!rec) { location.hash = '#/'; return; }
    await boot(); const l = LANG(), Z = NEWS[l], ch = chartOf(rec), age = Math.max(0, Math.floor((jdNow() - ch.jd) / 365.25)), n = nArg === undefined ? age : Math.max(0, +nArg);
    page(Z.vT, `<p class="small muted">${Z.vIntro}</p><div class="btns"><a class="btn small ghost" href="#/varsha/${Math.max(0, n - 1)}">${Z.prev}</a><a class="btn small ghost" href="#/varsha/${n + 1}">${Z.next}</a></div><div id="vres"><p class="muted">${Z.calc}</p></div>`);
    try { await loadJudge(); await loadList(['tajika', 'saham', 'varshabhava', 'tbhushan', 'varsha']); } catch (e) { return; }
    const r = Varsha.evaluate(ch, n, rec.place), box = view.querySelector('#vres'); if (!box) return;
    const chips = arr => [...new Set(arr.filter(x => x.pol > 0 && !x.sensitive).flatMap(x => Granth.extract(x.phala || '')))];
    const good = chips([...(r.items || []), ...((r.tb && r.tb.items) || [])]), src = [...new Set([...(r.items || []), ...((r.tb && r.tb.items) || [])].filter(x => x.pol > 0).flatMap(x => x.src || []))];
    const bh0 = (r.bhava || []).filter(x => x.pol > 0 && !x.sensitive), bhN = [...new Set(bh0.map(x => x.bh))].sort((a, b) => a - b), bh = bhN.map(n => ({ bh: n, src: bh0.filter(x => x.bh === n).flatMap(x => x.src) })), d = r.date;
    box.innerHTML = `<div class="day"><b>${esc(Z.year.replace('{a}', bnNum(n)))}</b><br><span class="small">${Z.start}: ${bnNum(`${d.d}-${d.m}-${d.y}`)}, ${A.hm12(d.h, d.mi)}</span></div>
      <div class="card"><table class="kt"><tr><td>${Z.lag}</td><td>${RN(r.T.lagna.rashi)}</td></tr><tr><td>${Z.lord}</td><td>${GN(r.varshesha)}</td></tr><tr><td>${Z.mun}</td><td>${RN(r.munthA.rashi)} · ${bnNum(r.munthA.house)}</td></tr></table>
        <p class="small" style="margin:6px 0 0">${Z.munN}: <b>${esc(Vic2.BH[l][r.munthA.house - 1])}</b></p>${srcBox(['tn 1.62', 'tn 1.65'])}</div>
      <div class="card"><b>${Z.good}</b><p style="margin:6px 0 0">${good.length ? esc(Granth.label(good, l).join(' · ')) : Z.none}</p>${src.length ? srcBox(src) : ''}</div>
      <div class="card"><b>${Z.bh}</b><p style="margin:6px 0 0">${bh.length ? bh.map(x => `${bnNum(x.bh)} (${esc(Vic2.BH[l][x.bh - 1])})`).join('; ') : Z.none}</p>${bh.length ? srcBox([...new Set(bh.flatMap(x => x.src))]) : ''}</div>`;
    wireSrc();
  };
  const loadList = list => list.reduce((a, f) => a.then(() => document.querySelector(`script[src="engine/${f}.js"]`) ? null : new Promise((ok, no) => {
    const sc = document.createElement('script'); sc.src = `engine/${f}.js`; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); })), Promise.resolve());
  const PINTRO = {
    bn: { whatH: 'প্রশ্ন কী', what: 'প্রশ্নশাস্ত্রে জন্মকুণ্ডলী লাগে না — যে মুহূর্তে মনে প্রশ্ন জাগে ও আপনি জানতে চান, সেই মুহূর্তের কুণ্ডলী (প্রশ্নলগ্ন) থেকেই উত্তর বিচার হয়। ষট্‌পঞ্চাশিকা, ভুবনদীপক, প্রশ্নশিরোমণি, তাজিক নীলকণ্ঠী, প্রশ্নভূষণ ও প্রশ্নমার্গের নিয়ম মিলিয়ে অনুকূল ও বাধার লক্ষণ গোনা হয়।',
      howH: 'কীভাবে ব্যবহার করবেন', how: ['শান্ত হয়ে বসুন; ইষ্টদেবতাকে স্মরণ করুন।', 'একটি মাত্র, স্পষ্ট প্রশ্ন মনে স্থির করুন — যেমন "এই মাসে নতুন দোকান খুললে কাজ ভালো চলবে কি?"', 'সেই প্রশ্নের বিষয়টি তালিকা থেকে বেছে নিন; ঠিক তখনই গণনা হবে।', 'ফল তিন রকম: অনুকূল (এগিয়ে যান), মিশ্র (প্রস্তুতি নিয়ে এগোন), এখনই নয় (অপেক্ষা করুন)। নিচে কোন গ্রন্থে কত লক্ষণ মিলল তা দেখা যায়।'],
      careH: 'সতর্কতা', care: ['একই প্রশ্ন বারবার করবেন না — প্রথমবারের উত্তরই গ্রাহ্য; অন্তত কয়েক দিন পরে আবার।', 'মজা বা পরীক্ষার জন্য প্রশ্ন করলে শাস্ত্রমতে উত্তর ফলে না।', 'অসুখ, আইন-মামলা, টাকাপয়সার বড় সিদ্ধান্তে এটি কেবল একটি মত — ডাক্তার, আইনজীবী বা বিশেষজ্ঞের পরামর্শের বদলে নয়।', 'অন্যের গোপন কথা জানতে বা কারো ক্ষতির উদ্দেশ্যে প্রশ্ন করবেন না।'], enter: 'প্রবেশ করুন →' },
    hi: { whatH: 'प्रश्न क्या है', what: 'प्रश्नशास्त्र में जन्मकुण्डली नहीं चाहिए — जिस क्षण मन में प्रश्न उठे और आप जानना चाहें, उसी क्षण की कुण्डली (प्रश्नलग्न) से उत्तर का विचार होता है। षट्पञ्चाशिका, भुवनदीपक, प्रश्नशिरोमणि, ताजिक नीलकण्ठी, प्रश्नभूषण और प्रश्नमार्ग के नियम मिलाकर अनुकूल और बाधा के लक्षण गिने जाते हैं।',
      howH: 'कैसे उपयोग करें', how: ['शान्त होकर बैठें; इष्टदेव का स्मरण करें।', 'एक ही, स्पष्ट प्रश्न मन में स्थिर करें — जैसे "इस महीने नई दुकान खोलूँ तो काम अच्छा चलेगा?"', 'उस प्रश्न का विषय सूची से चुनें; उसी क्षण गणना होगी।', 'फल तीन प्रकार: अनुकूल (आगे बढ़ें), मिश्र (तैयारी के साथ), अभी नहीं (प्रतीक्षा करें)। नीचे किस ग्रन्थ में कितने लक्षण मिले, दिखता है।'],
      careH: 'सावधानी', care: ['एक ही प्रश्न बार-बार न करें — पहली बार का उत्तर ही मान्य; कम से कम कुछ दिन बाद फिर।', 'मज़ाक या परीक्षा के लिए किया प्रश्न शास्त्र के अनुसार फलता नहीं।', 'रोग, मुक़दमे, बड़े आर्थिक निर्णय में यह केवल एक मत है — डॉक्टर, वकील या विशेषज्ञ की सलाह के बदले नहीं।', 'दूसरों की गुप्त बात जानने या किसी की हानि के उद्देश्य से प्रश्न न करें।'], enter: 'प्रवेश करें →' },
    en: { whatH: 'What praśna is', what: 'Praśna needs no birth chart: the answer is read from the chart of the moment the question arises and you seek it (the praśna lagna). The rules of the Ṣaṭpañcāśikā, Bhuvanadīpaka, Praśnaśiromaṇi, Tājikanīlakaṇṭhī, Praśnabhūṣaṇa and Praśnamārga are combined to count favourable signs and signs of delay.',
      howH: 'How to use it', how: ['Sit quietly and remember your iṣṭa-devatā.', 'Settle one clear question in your mind — e.g. "If I open the new shop this month, will it do well?"', 'Pick its subject from the list; the reckoning is made at that very moment.', 'Three outcomes: favourable (go ahead), mixed (go ahead well prepared), not yet (wait). Below you see how many signs each book found.'],
      careH: 'Cautions', care: ['Do not ask the same question again and again — the first answer stands; wait at least a few days.', 'A question asked in jest or as a test does not bear fruit, say the texts.', 'For illness, lawsuits or large money decisions this is only one opinion — not a substitute for a doctor, lawyer or expert.', 'Do not ask to pry into another\'s secrets or to harm anyone.'], enter: 'Enter →' } };
  routes.prashna = async (type) => {
    const rec = active(); if (!rec) { location.hash = '#/'; return; }
    await boot(); const l = LANG(), Z = NEWS[l], ty = Z.types[type] ? type : null;
    if (!type) { const P = PINTRO[l];
      page(Z.pT, `<div class="card"><b>${P.whatH}</b><p class="small" style="margin:6px 0 0">${P.what}</p></div>
        <div class="card"><b>${P.howH}</b><ol class="small" style="margin:6px 0 0;padding-left:18px">${P.how.map(x => `<li>${x}</li>`).join('')}</ol></div>
        <div class="card"><b>${P.careH}</b><ul class="small" style="margin:6px 0 0;padding-left:18px">${P.care.map(x => `<li>${x}</li>`).join('')}</ul></div>
        <a class="btn" href="#/prashna/choose">${P.enter}</a>`); return; }
    page(Z.pT, `<p class="small muted">${Z.pIntro}</p><div class="tl">${Object.entries(Z.types).map(([k, v]) => `<a class="seg${k === ty ? ' good' : ''}" href="#/prashna/${k}" style="text-decoration:none"><b>${esc(v)}</b></a>`).join('')}</div><div id="pres"></div>`);
    if (!ty) return;
    const box = view.querySelector('#pres'); box.innerHTML = `<p class="muted">${Z.calc}</p>`;
    try { await loadJudge(); await loadList(['tajika', 'prashnabhushana', 'prashnamarga', 'prashna']); } catch (e) { return; }
    const off = TZ.offsetAt(rec.place.tz, Date.now()), lt = A.localOf(jdNow(), off);
    const T = Jyotish.chart({ name: 'Q', date: { y: lt.getUTCFullYear(), m: lt.getUTCMonth() + 1, d: lt.getUTCDate(), h: lt.getUTCHours(), mi: lt.getUTCMinutes(), s: 0 }, place: rec.place, clock: 'auto' }, { clock: 'auto' });
    const P = Prashna.evaluate(T, { type: ty, karya: ty === 'gen' ? 10 : null });
    const pmT = (P.pm || []).reduce((a, x) => { if (x.pol > 0) a.plus++; else if (x.pol < 0) a.minus++; return a; }, { plus: 0, minus: 0 });
    const rows = [[['spa', 'bhd'], P.tally, P.rules], [['ps'], P.psTally, P.ps], [['tn'], P.tnTally, P.tn], [['pbh'], P.pbhTally, P.pbh], [['pm'], pmT, P.pm]];
    const tot = rows.reduce((a, r) => ({ p: a.p + ((r[1] && r[1].plus) || 0), m: a.m + ((r[1] && r[1].minus) || 0) }), { p: 0, m: 0 });
    const bname = b => { const tt = (window.SRC_BOOKS || {})[b], T0 = tt && tt.title; return T0 ? (l === 'bn' ? T0.bn : l === 'hi' ? T0.sa : (T0.en || Translit.toIAST(T0.sa))) : b; };
    const verdict = tot.p > tot.m * 1.25 ? Z.vGood : tot.m > tot.p * 1.25 ? Z.vWait : Z.vMix;
    box.innerHTML = `<div class="day"><b>${esc(verdict)}</b><br><span class="small">${esc(Z.at.replace('{t}', A.hm12(lt.getUTCHours(), lt.getUTCMinutes())))} · ${Z.plus} ${bnNum(tot.p)} · ${Z.minus} ${bnNum(tot.m)}</span></div>
      ${rows.filter(r => r[1] && (r[1].plus || r[1].minus)).map(r => `<div class="card"><b>${esc(r[0].map(bname).join(', '))}</b><p class="small" style="margin:6px 0 0">${Z.plus} ${bnNum(r[1].plus)} · ${Z.minus} ${bnNum(r[1].minus)}</p>${srcBox([...new Set((r[2] || []).flatMap(x => x.src || []))])}</div>`).join('')}`;
    wireSrc();
  };
  // the native's avakahaḍā particulars (as used in kūṭa matching): varṇa, vaśya, yoni, gaṇa, nāḍī, element, lords
  const JI = {
    bn: { h: 'জন্মপরিচয়', varna: 'বর্ণ', vashya: 'বশ্য', yoni: 'যোনি', gana: 'গণ', nadi: 'নাড়ী', tattva: 'তত্ত্ব', rl: 'রাশিপতি', nl: 'নক্ষত্রপতি', akshara: 'নামাক্ষর',
      V: ['ব্রাহ্মণ', 'ক্ষত্রিয়', 'বৈশ্য', 'শূদ্র'], W: { nara: 'মানব (দ্বিপদ)', jala: 'জলচর', simha: 'বনচর', ali: 'কীট', pashu: 'চতুষ্পদ' }, G: ['দেব', 'মনুষ্য', 'রাক্ষস'], N: ['আদি', 'মধ্য', 'অন্ত্য'], T: ['অগ্নি', 'পৃথ্বী', 'বায়ু', 'জল'],
      Y: ['অশ্ব', 'গজ', 'মেষ', 'সর্প', 'কুকুর', 'বিড়াল', 'ইঁদুর', 'গো', 'মহিষ', 'বাঘ', 'হরিণ', 'বানর', 'নকুল', 'সিংহ'], note: 'এগুলি বিবাহের কোষ্ঠী মেলানোয় (অষ্টকূট) কাজে লাগে; স্বভাবের ভালো-মন্দ বোঝায় না।' },
    hi: { h: 'जन्म-परिचय', varna: 'वर्ण', vashya: 'वश्य', yoni: 'योनि', gana: 'गण', nadi: 'नाड़ी', tattva: 'तत्त्व', rl: 'राशिपति', nl: 'नक्षत्रपति', akshara: 'नामाक्षर',
      V: ['ब्राह्मण', 'क्षत्रिय', 'वैश्य', 'शूद्र'], W: { nara: 'मानव (द्विपद)', jala: 'जलचर', simha: 'वनचर', ali: 'कीट', pashu: 'चतुष्पद' }, G: ['देव', 'मनुष्य', 'राक्षस'], N: ['आदि', 'मध्य', 'अन्त्य'], T: ['अग्नि', 'पृथ्वी', 'वायु', 'जल'],
      Y: ['अश्व', 'गज', 'मेष', 'सर्प', 'श्वान', 'मार्जार', 'मूषक', 'गौ', 'महिष', 'व्याघ्र', 'मृग', 'वानर', 'नकुल', 'सिंह'], note: 'ये विवाह-मिलान (अष्टकूट) में काम आते हैं; स्वभाव का अच्छा-बुरा नहीं बताते।' },
    en: { h: 'Birth particulars', varna: 'Varṇa', vashya: 'Vaśya', yoni: 'Yoni', gana: 'Gaṇa', nadi: 'Nāḍī', tattva: 'Element', rl: 'Sign lord', nl: 'Nakṣatra lord', akshara: 'Name syllable',
      V: ['Brāhmaṇa', 'Kṣatriya', 'Vaiśya', 'Śūdra'], W: { nara: 'human (biped)', jala: 'aquatic', simha: 'wild', ali: 'insect', pashu: 'quadruped' }, G: ['Deva', 'Manuṣya', 'Rākṣasa'], N: ['Ādi', 'Madhya', 'Antya'], T: ['Fire', 'Earth', 'Air', 'Water'],
      Y: ['horse', 'elephant', 'ram', 'serpent', 'dog', 'cat', 'rat', 'cow', 'buffalo', 'tiger', 'deer', 'monkey', 'mongoose', 'lion'], note: 'These are used in marriage matching (aṣṭakūṭa); they do not mark a nature as good or bad.' } };
  function janmaInfoHTML(ch) {
    const l = LANG(), Z = JI[l], mo = ch.grahas.find(g => g.key === 'mo'), r = mo.rashi, n = mo.nak;
    const NARA = [2, 5, 6, 10], JALA = [3, 11], cls = NARA.includes(r) ? 'nara' : JALA.includes(r) ? 'jala' : r === 4 ? 'simha' : r === 7 ? 'ali' : 'pashu';
    const LR = ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'], NL = ['ke', 've', 'su', 'mo', 'ma', 'ra', 'ju', 'sa', 'me'];
    const s1 = x => l === 'en' ? Translit.toIAST(x) : l === 'bn' ? Translit.render(x, 'bn') : x;
    const rows = [[Z.varna, Z.V[Kuta.varna(r)]], [Z.vashya, Z.W[cls]], [Z.yoni, Z.Y[Kuta.YONI[n]]], [Z.gana, Z.G[Kuta.gana(n)]], [Z.nadi, Z.N[Kuta.nadi(n)]], [Z.tattva, Z.T[r % 4]],
      [Z.rl, GN(LR[r])], [Z.nl, GN(NL[n % 9])], [Z.akshara, s1(AKS[n][mo.pada - 1])]];
    return `<h2>${Z.h}</h2><div class="card"><table class="kt">${rows.map(([a, b]) => `<tr><td>${a}</td><td><b>${esc(b)}</b></td></tr>`).join('')}</table><p class="small muted">${Z.note}</p>${srcBox(['mc 6.21', 'mc 6.27', 'mc 6.29', 'mc 6.31'])}</div>`;
  }
  // Keśavīya 1.3 bhāva-sphuṭa, and checks of the lagna for one unsure of the birth time: Naṣṭajātaka 4.1, 4.8, 4.17
  // and the birth room of Prasavacintāmaṇi 8.2 (second view) and 8.5
  const BCX = {
    bn: { bs: 'ভাবস্পষ্ট (কেশবীয় জাতকপদ্ধতি)', bsN: 'চতুষ্কোণ তিন ভাগ করে প্রতিটি ভাবের মধ্যবিন্দু; দুই ভাবের মাঝখানে সন্ধি। সন্ধির খুব কাছে থাকা গ্রহ দুই ভাবের মাঝামাঝি ফল দেয়।', mid: 'মধ্য', sandhi: 'পরের সন্ধি', near: 'সন্ধির কাছে: {g}',
      lc: 'লগ্ন যাচাই', lcN: 'জন্মসময় নিয়ে সন্দেহ থাকলে এগুলি মিলিয়ে দেখুন — বেশি মিললে লগ্ন ঠিক থাকার সম্ভাবনা বেশি।', ok: '{p}টির মধ্যে {n}টি মিলেছে',
      c: ['লগ্ন চন্দ্ররাশি থেকে পঞ্চমে', 'লগ্ন চন্দ্ররাশি বা তার সপ্তম থেকে ত্রিকোণে', 'লগ্ন চন্দ্ররাশিপতির রাশি বা তার সপ্তম থেকে ত্রিকোণে', 'চন্দ্র লগ্নের সপ্তম থেকে ত্রিকোণে', 'লগ্ন প্রাণপদ বা তার সপ্তম থেকে ত্রিকোণে'],
      room: 'প্রসবচিন্তামণি মতে এই লগ্নে জন্ম হলে প্রসবের ঘর বাড়ির {d} দিকে{f} — পরিবারের মনে থাকলে মিলিয়ে নিন।', up: ', ওপরের তলায়', D: ['পূর্ব', 'অগ্নিকোণ (দক্ষিণ-পূর্ব)', 'দক্ষিণ', 'নৈর্ঋত (দক্ষিণ-পশ্চিম)', 'পশ্চিম', 'বায়ুকোণ (উত্তর-পশ্চিম)', 'উত্তর', 'ঈশান (উত্তর-পূর্ব)'] },
    hi: { bs: 'भावस्पष्ट (केशवीय जातकपद्धति)', bsN: 'चतुष्कोण को तीन भागों में बाँटकर हर भाव का मध्यबिन्दु; दो भावों के बीच सन्धि। सन्धि के बहुत पास का ग्रह दो भावों के बीच का फल देता है।', mid: 'मध्य', sandhi: 'अगली सन्धि', near: 'सन्धि के पास: {g}',
      lc: 'लग्न की जाँच', lcN: 'जन्म-समय में सन्देह हो तो इन्हें मिलाएँ — जितने अधिक मिलें, लग्न सही होने की सम्भावना उतनी अधिक।', ok: '{p} में से {n} मिले',
      c: ['लग्न चन्द्रराशि से पंचम में', 'लग्न चन्द्रराशि या उसके सप्तम से त्रिकोण में', 'लग्न चन्द्रराशीश की राशि या उसके सप्तम से त्रिकोण में', 'चन्द्र लग्न के सप्तम से त्रिकोण में', 'लग्न प्राणपद या उसके सप्तम से त्रिकोण में'],
      room: 'प्रसवचिन्तामणि के अनुसार इस लग्न में जन्म हो तो प्रसव का कमरा घर के {d} भाग में{f} — परिवार को याद हो तो मिला लें।', up: ', ऊपर की मंज़िल पर', D: ['पूर्व', 'आग्नेय (दक्षिण-पूर्व)', 'दक्षिण', 'नैऋत्य (दक्षिण-पश्चिम)', 'पश्चिम', 'वायव्य (उत्तर-पश्चिम)', 'उत्तर', 'ईशान (उत्तर-पूर्व)'] },
    en: { bs: 'Bhāva-sphuṭa (Keśavīya Jātakapaddhati)', bsN: 'Each quadrant trisected gives the middle of each house; the sandhi lies between two houses. A graha very near a sandhi gives a result between the two houses.', mid: 'Middle', sandhi: 'Next sandhi', near: 'near the sandhi: {g}',
      lc: 'Checking the lagna', lcN: 'If you are unsure of the birth time, compare these — the more that hold, the likelier the lagna is right.', ok: '{n} of {p} hold',
      c: ['The lagna is fifth from the Moon\'s sign', 'The lagna is in trine from the Moon\'s sign or its seventh', 'The lagna is in trine from the sign of the Moon-sign lord or its seventh', 'The Moon is in trine from the seventh of the lagna', 'The lagna is in trine from the prāṇapada or its seventh'],
      room: 'By the Prasavacintāmaṇi, a birth in this lagna places the birth room in the {d} part of the house{f} — compare if the family remembers.', up: ', on an upper floor', D: ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'] } };
  function bhavaCheckHTML(rec, ch) {
    const l = LANG(), Z = BCX[l], mod = (x, n) => ((x % n) + n) % n, pos = {}; for (const g of ch.grahas) pos[g.key] = g;
    const B = Vic2.bhavaSphuta(ch), dms = x => `${RN(Math.floor(x / 30))} ${bnNum(Math.floor(x % 30))}°${bnNum(String(Math.floor((x % 1) * 60)).padStart(2, '0'))}′`;
    const nearS = i => ch.grahas.filter(g => Math.abs(((g.lon - B.sandhi[i] + 540) % 360) - 180) < 1).map(g => GN(g.key));
    const L = ch.lagna.rashi, mo = pos.mo.rashi, LORDS = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4].map(i => ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'][i]);
    const tri = (f, x) => [0, 4, 8].includes(mod(x - f, 12)), tri7 = (f, x) => tri(f, x) || tri(mod(f + 6, 12), x);
    const ck = [[mod(L - mo, 12) === 4, 'nsj 4.1'], [tri7(mo, L), 'nsj 4.8'], [tri7(pos[LORDS[mo]].rashi, L), 'nsj 4.1'], [tri(mod(L + 6, 12), mo), 'nsj 4.8']];
    const rise = Panchanga.sunrise(rec.place, ch.tz.offset, ch.jd).rise;
    if (rise <= ch.jd) { const sec = (ch.jd - rise) * 86400, add = [0, 8, 4][pos.su.rashi % 3], lon = mod(sec / 360 * 30 + pos.su.lon + add * 30, 360); ck.push([tri7(Math.floor(lon / 30), L), 'nsj 4.17']); }
    const ROOM = [0, 0, 1, 2, 2, 3, 4, 4, 5, 6, 6, 7], up = [5, 11, 2, 8].includes(L);
    return `<h2>${Z.bs}</h2><div class="card"><table class="kt"><tr><th></th><th>${Z.mid}</th><th>${Z.sandhi}</th></tr>${B.mid.map((x, i) => `<tr><td>${bnNum(i + 1)}</td><td class="small">${dms(x)}</td><td class="small">${dms(B.sandhi[i])}${nearS(i).length ? `<br><span style="color:#ffe7c0">${esc(Z.near.replace('{g}', nearS(i).join(', ')))}</span>` : ''}</td></tr>`).join('')}</table>
      <p class="small muted">${Z.bsN}</p>${srcBox(['kjp 1.3'])}</div>
      <h2>${Z.lc}</h2><div class="card"><p class="small muted" style="margin:0 0 6px">${Z.lcN}</p><b>${esc(Z.ok.replace('{n}', bnNum(ck.filter(x => x[0]).length)).replace('{p}', bnNum(ck.length)))}</b>
      <ul class="small" style="margin:6px 0 0;padding-left:18px">${ck.map((x, i) => `<li>${x[0] ? '✓' : '·'} ${esc(Z.c[i])}</li>`).join('')}</ul>${srcBox([...new Set(ck.map(x => x[1]))])}
      <p class="small" style="margin:8px 0 0">${esc(Z.room.replace('{d}', Z.D[ROOM[L]]).replace('{f}', up ? Z.up : ''))} ${srcBox(['pc 8.2', 'pc 8.5'])}</p></div>`;
  }
  // Narapatijayacaryā Svarodaya 2.11–14, 3.19–31, 3.47–59: the day by the svara of the native's name
  const SVV = { 'क': 0, 'छ': 0, 'ड': 0, 'ध': 0, 'भ': 0, 'व': 0, 'ख': 1, 'ज': 1, 'ढ': 1, 'न': 1, 'म': 1, 'श': 1, 'ग': 2, 'झ': 2, 'त': 2, 'प': 2, 'य': 2, 'ष': 2,
    'घ': 3, 'ट': 3, 'थ': 3, 'फ': 3, 'र': 3, 'स': 3, 'च': 4, 'ठ': 4, 'द': 4, 'ब': 4, 'ल': 4, 'ह': 4, 'ङ': 2, 'ञ': 1, 'ण': 0,
    'अ': 0, 'आ': 0, 'इ': 1, 'ई': 1, 'उ': 2, 'ऊ': 2, 'ए': 3, 'ऐ': 3, 'ओ': 4, 'औ': 4 };
  const nameSv = name => { let c = (name || '').trim()[0]; if (!c) return null; const cp = c.codePointAt(0);
    if (cp >= 0x0980 && cp <= 0x09FF) { if (c === 'য়') c = 'য'; c = String.fromCodePoint(c.codePointAt(0) - 0x80); }
    return SVV[c] !== undefined ? SVV[c] : null; };
  const SV_VARA = { su: 0, ma: 0, me: 1, mo: 1, ju: 2, ve: 3, sa: 4 };
  const SV_NAK = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 0];
  const SVT = {
    bn: { h: 'স্বরোদয় — আজকের দিন', st: ['বাল', 'কুমার', 'যুবা', 'বৃদ্ধ', 'মৃত'], ph: ['মঙ্গল কাজ শুরু করা চলে; দূরযাত্রা ও বিবাদের কাজ পরে রাখুন।', 'শুভকাজে ও যাত্রায় সাফল্যের দিন।', 'সব কাজে সিদ্ধির দিন — নতুন কাজ, যাত্রা ও সাধনা শুরুর পক্ষে খুব ভালো।', 'দান, দেবার্চনা, দীক্ষা ও গোপন পরামর্শের পক্ষে ভালো দিন; দূরযাত্রা পিছিয়ে দিন।', 'নতুন বড় কাজ শুরু না করে নিয়মিত কাজ আর সাধনায় দিন কাটান।'],
      line: 'নামের প্রথম অক্ষরের স্বর {n}; আজকের দিনস্বর তা থেকে {s} অবস্থায়।', dir: 'আজকের স্বরের দিক: {d}।', none: 'প্রোফাইলের নাম বাংলা বা দেবনাগরীতে লিখলে স্বরোদয় দেখা যাবে।', D: ['পূর্ব', 'দক্ষিণ', 'পশ্চিম', 'উত্তর', 'মধ্য'], V: ['অ', 'ই', 'উ', 'এ', 'ও'] },
    hi: { h: 'स्वरोदय — आज का दिन', st: ['बाल', 'कुमार', 'युवा', 'वृद्ध', 'मृत'], ph: ['मंगल कार्य आरम्भ कर सकते हैं; दूर की यात्रा और विवाद के काम बाद में रखें।', 'शुभ कार्य और यात्रा में सफलता का दिन।', 'सब कार्यों में सिद्धि का दिन — नया काम, यात्रा और साधना आरम्भ करने के लिए बहुत अच्छा।', 'दान, देवार्चन, दीक्षा और गोपनीय परामर्श के लिए अच्छा दिन; दूर की यात्रा टालें।', 'नया बड़ा काम आरम्भ न करें; नियमित काम और साधना में दिन बिताएँ।'],
      line: 'नाम के पहले अक्षर का स्वर {n}; आज का दिनस्वर उससे {s} अवस्था में।', dir: 'आज के स्वर की दिशा: {d}।', none: 'प्रोफ़ाइल का नाम देवनागरी या बांग्ला में लिखने पर स्वरोदय दिखेगा।', D: ['पूर्व', 'दक्षिण', 'पश्चिम', 'उत्तर', 'मध्य'], V: ['अ', 'इ', 'उ', 'ए', 'ओ'] },
    en: { h: 'Svarodaya — today', st: ['bāla', 'kumāra', 'yuvā', 'vṛddha', 'mṛta'], ph: ['Auspicious work may begin; keep long journeys and disputes for later.', 'A day of success in good work and travel.', 'A day of success in everything — very good for new work, journeys and beginning a practice.', 'Good for giving, worship, initiation and confidential counsel; put off long journeys.', 'Do not begin a big new undertaking; spend the day on routine work and sādhanā.'],
      line: 'The svara of your name\'s first letter is {n}; today\'s day-svara stands in the {s} state from it.', dir: 'Direction of today\'s svara: {d}.', none: 'Write the profile name in Bengali or Devanagari to see the Svarodaya.', D: ['East', 'South', 'West', 'North', 'Centre'], V: ['a', 'i', 'u', 'e', 'o'] } };
  function svaraCard(rec, ch, jd, l) {
    const sv = nameSv(rec.name), Z = SVT[l]; if (sv === null) return null;
    const P = Panchanga.at(ch, jd), tS = (P.tithi.i % 15) % 5, av = x => (x - sv + 5) % 5;
    const tA = av(tS), dead = [tA, av(SV_VARA[P.vara.k]), av(SV_NAK[P.nak.i])].includes(4), st = dead ? 4 : tA;
    return `<p style="margin:0">${esc(Z.ph[st])}</p><p class="small muted" style="margin:6px 0 0">${esc(Z.line.replace('{n}', Z.V[sv]).replace('{s}', Z.st[st]))} ${esc(Z.dir.replace('{d}', Z.D[tS]))} ${srcBox(['nj 2.11', 'nj 3.19', 'nj 3.47'])}</p>`;
  }
  // Grahaśāntipaddhati (pp. 68–77): flower colour, adhidevatā and pratyadhidevatā of each graha (facts only; its mantras are not used)
  const GSPX = {
    su: ['red', ['রুদ্র (শিব)', 'रुद्र (शिव)', 'Rudra (Śiva)'], ['অগ্নি', 'अग्नि', 'Agni'], '7.68', '8.73'], mo: ['white', ['উমা', 'उमा', 'Umā'], ['জলদেবতা (অপ্)', 'जलदेवता (अप्)', 'the Waters (Āpaḥ)'], '7.68', '8.74'],
    ma: ['red', ['স্কন্দ (কার্তিকেয়)', 'स्कन्द (कार्तिकेय)', 'Skanda (Kārttikeya)'], ['পৃথিবী', 'पृथ्वी', 'the Earth'], '7.69', '8.74'], me: ['yellow', ['বিষ্ণু', 'विष्णु', 'Viṣṇu'], ['বিষ্ণু', 'विष्णु', 'Viṣṇu'], '7.70', '8.74'],
    ju: ['yellow', ['ব্রহ্মা', 'ब्रह्मा', 'Brahmā'], ['ইন্দ্র', 'इन्द्र', 'Indra'], '7.70', '8.74'], ve: ['white', ['ইন্দ্র', 'इन्द्र', 'Indra'], ['ইন্দ্রাণী', 'इन्द्राणी', 'Indrāṇī'], '7.71', '8.75'],
    sa: ['black', ['যম', 'यम', 'Yama'], ['প্রজাপতি', 'प्रजापति', 'Prajāpati'], '7.71', '8.75'], ra: ['smoky', ['কাল', 'काल', 'Kāla'], ['নাগদেবতা', 'नागदेवता', 'the Nāgas'], '7.72', '8.75'],
    ke: ['smoky', ['চিত্রগুপ্ত', 'चित्रगुप्त', 'Citragupta'], ['ব্রহ্মা', 'ब्रह्मा', 'Brahmā'], '7.72', '8.75'] };
  const GSPC = { red: ['লাল', 'लाल', 'red'], white: ['সাদা', 'सफ़ेद', 'white'], yellow: ['হলুদ', 'पीले', 'yellow'], black: ['গাঢ় নীল বা কালো', 'गहरे नीले या काले', 'dark blue or black'], smoky: ['ধূসর বা নীলচে', 'धूसर या नीले', 'grey or bluish'] };
  const GSPT = { bn: 'গ্রহশান্তিপদ্ধতি অনুযায়ী এই গ্রহের পূজায় {c} ফুল দিন; সঙ্গে অধিদেবতা {a} ও প্রত্যধিদেবতা {p}-কে স্মরণ করে প্রণাম করুন।',
    hi: 'ग्रहशान्तिपद्धति के अनुसार इस ग्रह की पूजा में {c} फूल चढ़ाएँ; साथ में अधिदेवता {a} और प्रत्यधिदेवता {p} का स्मरण कर प्रणाम करें।',
    en: 'By the Grahaśāntipaddhati, offer {c} flowers in this graha\'s worship, and bow remembering its adhidevatā {a} and pratyadhidevatā {p}.' };
  const gspLine = (k, l) => { const x = GSPX[k], i = { bn: 0, hi: 1, en: 2 }[l]; if (!x) return '';
    return `<p class="small" style="margin:6px 0 0">${esc(GSPT[l].replace('{c}', GSPC[x[0]][i]).replace('{a}', x[1][i]).replace('{p}', x[2][i]))} ${srcBox([`gsp 7.${x[3].split('.')[1]}`, `gsp 8.${x[4].split('.')[1]}`])}</p>`; };
  // the judgement engines of the old app (Rules, Rules2 and helpers) load only when the summary is opened
  const SARC = {}, SRUL = {};
  let judgeP = null;
  const loadJudge = () => judgeP || (judgeP = ['rules', 'drishti', 'bhava16', 'bala', 'avastha', 'anishta', 'jaimini', 'santana', 'bhp5', 'rules2'].reduce((a, f) => a.then(() => new Promise((ok, no) => {
    const sc = document.createElement('script'); sc.src = `engine/${f}.js`; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); })), Promise.resolve()));
  let granthP = null;
  const loadGranth = () => granthP || (granthP = loadJudge().then(() => ['granth_data', 'brr', 'jatakalankar', 'granth_eval'].reduce((a, f) => a.then(() => new Promise((ok, no) => {
    const sc = document.createElement('script'); sc.src = `engine/${f}.js`; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); })), Promise.resolve())));
  const CL = {
    bn: { H: '{g} {n} নং ভাবে', S: '{g} {r}-এ', SA: '{g} {r}-এ, দৃষ্টি {b}', Y: '{gs} একসঙ্গে {r}-এ', NK: 'চন্দ্র {k} নক্ষত্রে', LS: '{r} লগ্ন', MD: '{g} মহাদশা', AD: '{g} মহাদশায় {g2} অন্তর্দশা', HM: '{g} চন্দ্র থেকে {n} নং ঘরে', lg: ', {r} লগ্ন' },
    hi: { H: '{g} {n}वें भाव में', S: '{g} {r} में', SA: '{g} {r} में, दृष्टि {b}', Y: '{gs} साथ {r} में', NK: 'चन्द्र {k} नक्षत्र में', LS: '{r} लग्न', MD: '{g} महादशा', AD: '{g} महादशा में {g2} अन्तर्दशा', HM: '{g} चन्द्र से {n}वें', lg: ', {r} लग्न' },
    en: { H: '{g} in house {n}', S: '{g} in {r}', SA: '{g} in {r}, aspected by {b}', Y: '{gs} together in {r}', NK: 'Moon in {k}', LS: '{r} lagna', MD: '{g} mahādaśā', AD: '{g} mahādaśā, {g2} antardaśā', HM: '{g} {n} from the Moon', lg: ', {r} lagna' } };
  const BRCH = { 1: ['লগ্নভেদে', 'लग्न-भेद से', 'by lagna'], 2: ['ধন ও বিদ্যা', 'धन और विद्या', 'wealth and learning'], 3: ['ভাইবোন', 'भाई-बहन', 'siblings'], 4: ['বাহন ও সুখ', 'वाहन और सुख', 'vehicles and comfort'], 5: ['প্রতিযোগিতা', 'प्रतियोगिता', 'competition'],
    6: ['দাম্পত্য', 'दाम्पत्य', 'married life'], 8: ['ভাগ্য', 'भाग्य', 'fortune'], 9: ['রাজযোগ', 'राजयोग', 'rāja-yoga'], 10: ['তীর্থ', 'तीर्थ', 'pilgrimage'], 12: ['দশার ফল', 'दशा का फल', 'daśā results'], 13: ['সাধারণ যোগ', 'सामान्य योग', 'general yogas'], 14: ['গ্রহের গতি', 'ग्रह की गति', 'motion of grahas'] };
  const condLabel = (c, l) => { const Z = CL[l]; if (c.t === 'BR') return (BRCH[c.c] || [''])[{ bn: 0, hi: 1, en: 2 }[l]] || ''; let t = (Z[c.t] || '').replace('{g}', c.g ? GN(c.g) : '').replace('{g2}', c.g2 ? GN(c.g2) : '').replace('{n}', bnNum(c.h || ''))
    .replace('{r}', c.s !== undefined ? RN(c.s) : c.lg !== undefined && c.lg !== null ? RN(c.lg) : '').replace('{b}', (c.by || []).map(GN).join(', ')).replace('{gs}', (c.gs || []).map(GN).join(', ')).replace('{k}', c.nak !== undefined ? NKN(c.nak) : '');
    if (c.t === 'H' && c.lg !== null && c.lg !== undefined) t += Z.lg.replace('{r}', RN(c.lg)); return t; };
  const VS = {
    bn: { tabs: ['সারাংশ', 'ভাব', 'গ্রহফল', 'অষ্টকবর্গ', 'জৈমিনি', 'দৃষ্টি', 'গোচর', 'দশা', 'যোগ', 'সুদর্শন', 'গ্রন্থের ফল'], grH: 'আরও সাতটি গ্রন্থ থেকে', grN: 'সারাবলী, হোরাসার, সর্বার্থচিন্তামণি, ভাবমঞ্জরী, ভাবার্থরত্নাকর, গৌরীজাতক ও জাতকালঙ্কারের যে ফল এই কুণ্ডলীতে মেলে, তার শুভ অংশ — মূল শ্লোক "উৎস"-এ।', grNone: 'এই গ্রন্থগুলির কোনো শুভ ফল এই কুণ্ডলীতে মেলেনি।', vedhaNo: 'বেধ নেই — শুভফল পূর্ণ', vedhaYes: 'বেধ ({g}) — শুভফল কিছুটা মৃদু', kbH: 'খনার ধনযোগ', kjpH: 'কেশবীয় — উপচয়ে বলবান গ্রহ', kjpN: 'লগ্ন বা চন্দ্র থেকে ৩, ৬, ১০, ১১-এ নিজ, উচ্চ, মিত্র বা মূলত্রিকোণ রাশিতে — এদের শুভফল পূর্ণ মাত্রায় মেলে।', sudH: 'সুদর্শন চক্র কী', sudWhat: 'সুদর্শন চক্রে (বৃহৎপরাশর ৭৪) একই ভাব তিন দিক থেকে দেখা হয় — ভেতরের বৃত্তে লগ্ন থেকে, মাঝেরটিতে চন্দ্র থেকে, বাইরেরটিতে সূর্য থেকে। যে ভাবে ভাবেশ ও শুভগ্রহের যোগ বা দৃষ্টি থাকে সেটি পুষ্ট হয়; ফাঁকা ভাব দৃষ্টি দিয়ে, দৃষ্টিও না থাকলে ভাবেশের বল দিয়ে বিচার হয়। তিন চক্রে মিললে ফল দৃঢ়। আর জন্ম থেকে প্রতি বছর একটি করে ভাব ক্রমে সক্রিয় হয়।', sudT: 'তিন চক্রে প্রতিটি ভাব', sud3: 'তিন চক্রেই সহায়ক', sud2: 'দুই চক্রে সহায়ক', sudYear: 'এ বছর (বয়সের {n} নম্বর বছর) সক্রিয় ভাব', sudGood: 'এই ভাব চক্রে সহায়ক — বিষয়টিতে উদ্যোগ নেওয়ার ভালো সময়।', sudMid: 'এই ভাবে মিশ্র ফল — নিয়মিত সাধনা বজায় রাখুন।', rings: ['লগ্ন', 'চন্দ্র', 'সূর্য'], sudKey: '● সহায়ক · ○ সাধারণ · – দুর্বল', areasH: 'জীবনের বিষয় অনুযায়ী', areasN: 'প্রতিটি বিষয় লগ্ন ও চন্দ্র — দুই দিক থেকে: ভাবেশ, ভাবস্থ গ্রহ, দৃষ্টি, অবস্থা, যোগ (বৃহৎপরাশর ১০–৫৩, ভাবপ্রকাশ ৫, লঘুজাতক ১২)। এখানে কেবল সহায়ক দিকগুলি দেখানো হয়।', loading: 'গণনা চলছে…', noGender: 'প্রোফাইলে ছেলে/মেয়ে বেছে দিন — বিচার আরও নিখুঁত হবে।', sum: 'এক নজরে', strong: 'সবচেয়ে বলবান গ্রহ', yogaN: 'কুণ্ডলীতে যোগ', gocN: 'এখন শুভ গোচরে', dashaN: 'চলতি দশা', see: 'বিস্তারিত', house: 'ভাব', topic: 'বিষয়',
      drN: 'কোন ভাবে কোন গ্রহের পূর্ণ দৃষ্টি (বৃহজ্জাতক ২.১৩ — সব গ্রহ সপ্তমে; শনি ৩, ১০; বৃহস্পতি ৫, ৯; মঙ্গল ৪, ৮)।', ben: 'শুভগ্রহের দৃষ্টি', none: '—',
      gocH: 'জন্মরাশি থেকে আজ যে গ্রহগুলি শুভ স্থানে আছে', gocNone: 'আজ কোনো গ্রহ জন্মরাশি থেকে শুভ স্থানে নেই — এমন সময়ে সাধনা পাতার নিয়মগুলি পালন করুন।', gocNote: 'শুধু শুভ স্থানের ফল দেখানো হয়, বৃহৎসংহিতা ১০৩ অনুযায়ী আমাদের ভাষায়।', rahuG: 'রাহু শুভ স্থানে (৩, ৬, ১১)।',
      next: 'আগামী অন্তর্দশা', yNone: 'এই কুণ্ডলীতে অ্যাপের তালিকাভুক্ত বিশেষ যোগ নেই।', yNote: 'যোগের ফল গ্রন্থ থেকে, শুধু শুভ অংশ, আধুনিক ভাষায়।', from: '{h}-এ', hj: 'জন্মরাশি থেকে {n} নং ঘরে', with: 'যোগকারী গ্রহের দান' },
    hi: { tabs: ['सारांश', 'भाव', 'ग्रहफल', 'अष्टकवर्ग', 'जैमिनि', 'दृष्टि', 'गोचर', 'दशा', 'योग', 'सुदर्शन', 'ग्रन्थों का फल'], grH: 'और सात ग्रन्थों से', grN: 'सारावली, होरासार, सर्वार्थचिन्तामणि, भावमञ्जरी, भावार्थरत्नाकर, गौरीजातक और जातकालङ्कार का जो फल इस कुण्डली में मिलता है, उसका शुभ अंश — मूल श्लोक "स्रोत" में।', grNone: 'इन ग्रन्थों का कोई शुभ फल इस कुण्डली में नहीं मिला।', vedhaNo: 'वेध नहीं — शुभ फल पूर्ण', vedhaYes: 'वेध ({g}) — शुभ फल कुछ मन्द', kbH: 'खना के धनयोग', kjpH: 'केशवीय — उपचय में बलवान ग्रह', kjpN: 'लग्न या चन्द्र से ३, ६, १०, ११ में अपनी, उच्च, मित्र या मूलत्रिकोण राशि में — इनका शुभ फल पूरा मिलता है।', sudH: 'सुदर्शन चक्र क्या है', sudWhat: 'सुदर्शन चक्र (बृहत्पराशर ७४) में एक ही भाव तीन ओर से देखा जाता है — भीतरी वृत्त में लग्न से, बीच वाले में चन्द्र से, बाहरी में सूर्य से। जिस भाव पर भावेश और शुभग्रहों का योग या दृष्टि हो वह पुष्ट होता है; खाली भाव दृष्टि से, और दृष्टि भी न हो तो भावेश के बल से देखा जाता है। तीनों चक्रों में मेल हो तो फल दृढ़। और जन्म से हर वर्ष एक-एक भाव क्रम से सक्रिय होता है।', sudT: 'तीन चक्रों में प्रत्येक भाव', sud3: 'तीनों चक्रों में सहायक', sud2: 'दो चक्रों में सहायक', sudYear: 'इस वर्ष (आयु का {n}वाँ वर्ष) सक्रिय भाव', sudGood: 'यह भाव चक्र में सहायक — इस विषय में पहल का अच्छा समय।', sudMid: 'इस भाव में मिश्र फल — नियमित साधना बनाए रखें।', rings: ['लग्न', 'चन्द्र', 'सूर्य'], sudKey: '● सहायक · ○ सामान्य · – दुर्बल', areasH: 'जीवन के विषयों के अनुसार', areasN: 'हर विषय लग्न और चन्द्र — दोनों ओर से: भावेश, भावस्थ ग्रह, दृष्टि, अवस्था, योग (बृहत्पराशर १०–५३, भावप्रकाश ५, लघुजातक १२)। यहाँ केवल सहायक पक्ष दिखाए जाते हैं।', loading: 'गणना हो रही है…', noGender: 'प्रोफ़ाइल में लड़का/लड़की चुनें — विचार और सटीक होगा।', sum: 'एक नज़र में', strong: 'सबसे बलवान ग्रह', yogaN: 'कुण्डली में योग', gocN: 'अभी शुभ गोचर में', dashaN: 'चालू दशा', see: 'विस्तार', house: 'भाव', topic: 'विषय',
      drN: 'किस भाव पर किस ग्रह की पूर्ण दृष्टि (बृहज्जातक २.१३ — सब ग्रह सप्तम पर; शनि ३, १०; बृहस्पति ५, ९; मंगल ४, ८)।', ben: 'शुभग्रह की दृष्टि', none: '—',
      gocH: 'जन्मराशि से आज जो ग्रह शुभ स्थान में हैं', gocNone: 'आज कोई ग्रह जन्मराशि से शुभ स्थान में नहीं — ऐसे समय साधना पृष्ठ के नियमों का पालन करें।', gocNote: 'केवल शुभ स्थानों का फल, बृहत्संहिता १०३ के अनुसार हमारी भाषा में।', rahuG: 'राहु शुभ स्थान (३, ६, ११) में।',
      next: 'आगामी अन्तर्दशा', yNone: 'इस कुण्डली में ऐप की सूची का कोई विशेष योग नहीं।', yNote: 'योग का फल ग्रन्थ से, केवल शुभ अंश, आधुनिक भाषा में।', from: '{h} में', hj: 'जन्मराशि से {n}वें स्थान में', with: 'योगकारक ग्रह की देन' },
    en: { tabs: ['Summary', 'Bhāva', 'Grahas', 'Aṣṭakavarga', 'Jaimini', 'Aspects', 'Gochara', 'Daśā', 'Yogas', 'Sudarśana', 'Other books'], grH: 'From seven more books', grN: 'What Sārāvalī, Horāsāra, Sarvārthacintāmaṇi, Bhāvamañjarī, Bhāvārtharatnākara, Gaurījātaka and Jātakālaṅkāra say of this chart — the favourable part; the original verse is under "Source".', grNone: 'None of these books\' favourable results applies to this chart.', vedhaNo: 'no vedha — full benefit', vedhaYes: 'vedha by {g} — benefit somewhat softened', kbH: 'Khanā\'s wealth yogas', kjpH: 'Keśavīya — strong grahas in upacaya', kjpN: 'In 3, 6, 10 or 11 from the lagna or Moon and in own, exaltation, friendly or mūlatrikoṇa sign — their good results come in full.', sudH: 'What the Sudarśana cakra is', sudWhat: 'In the Sudarśana cakra (Bṛhatparāśara 74) each house is seen from three points — the inner ring from the lagna, the middle from the Moon, the outer from the Sun. A house joined or aspected by its lord and by benefics thrives; an empty house is read by the aspects on it, and with none, by its lord\'s strength. When all three rings agree the result is firm. From birth, one house after another becomes active each year.', sudT: 'Each house in the three rings', sud3: 'Supportive in all three rings', sud2: 'Supportive in two rings', sudYear: 'Active house this year (year {n} of life)', sudGood: 'This house is supported in the cakra — a good time to take initiative in it.', sudMid: 'Mixed results in this house — keep up the regular sādhanā.', rings: ['Lagna', 'Moon', 'Sun'], sudKey: '● supportive · ○ ordinary · – weak', areasH: 'By subject of life', areasN: 'Each subject is read from both the lagna and the Moon: house lord, occupants, aspects, states and yogas (Bṛhatparāśara 10–53, Bhāvaprakāśa 5, Laghujātaka 12). Only the supporting factors are shown.', loading: 'Calculating…', noGender: 'Choose male/female in the profile for a finer reading.', sum: 'At a glance', strong: 'Strongest grahas', yogaN: 'Yogas in the chart', gocN: 'In favourable transit now', dashaN: 'Running daśā', see: 'Details', house: 'House', topic: 'Topic',
      drN: 'Full aspects on each house (Bṛhajjātaka 2.13 — all grahas on the 7th; Saturn 3, 10; Jupiter 5, 9; Mars 4, 8).', ben: 'aspected by a benefic', none: '—',
      gocH: 'Grahas in favourable houses from the janma-rāśi today', gocNone: 'No graha is in a favourable house from the janma-rāśi today — keep to the routine on the sādhanā page.', gocNote: 'Only favourable houses are shown, after Bṛhatsaṃhitā 103, in our own words.', rahuG: 'Rāhu in a favourable house (3, 6, 11).',
      next: 'Coming antardaśās', yNone: 'None of the yogas the app lists is present in this chart.', yNote: 'Results from the texts, the welcome part only, in modern words.', from: 'in {h}', hj: 'house {n} from the janma-rāśi', with: 'What the yoga-forming graha adds' } };
  // the reading: what the texts say in the native's favour, nothing else (engine/phala.js, engine/vicara2.js)
  // what / why / how for every yantra and tab (own words)
  const HLP = {
    bn: { h: 'এটি কী, কেন ও কীভাবে', w: 'কী', y: 'কেন', u: 'কীভাবে',
      chakra: ['সব যন্ত্রের মূল চক্র।', 'এক জায়গা থেকে দিনের তথ্য, সাধনা, কুণ্ডলী ও অন্য সব অংশে যাওয়ার জন্য।', 'যে নামটি দরকার তাতে আলতো চাপুন; ফিরতে পিছনের বোতাম।'],
      dina: ['আজকের পঞ্চাঙ্গ — তিথি, নক্ষত্র, যোগ, করণ, সূর্যোদয়, রাহুকাল ইত্যাদি, আপনার জন্মস্থান অনুযায়ী।', 'দিনের শুভ সময় জেনে কাজ সাজাতে, আর আপনার জন্মতারার সঙ্গে আজকের তারার মিল দেখতে।', 'উপরে তারিখ বদলে আগের বা পরের যেকোনো দিন দেখুন; খনার বচনও রোজ বদলায়।'],
      sadhana: ['আপনার কুণ্ডলী ও আজকের দিন মিলিয়ে তৈরি দৈনিক নিয়ম — জপ, দান, স্তোত্র, আহার ও ব্যায়াম।', 'যে গ্রহের সাহায্য দরকার, শাস্ত্রের বিধিতে তাকে প্রসন্ন রাখতে।', 'প্রতিটি কাজ শেষ হলে টিক দিন; জপের পাশে "জপ শুরু করুন" চাপলে গণক খোলে। দান দুপুর ১২টার আগে সেরে নিন।'],
      muhurta: ['কোনো কাজের জন্য শুভ দিন ও সময় খোঁজা।', 'বিবাহ, গৃহপ্রবেশ, যাত্রা, ব্যবসা শুরু ইত্যাদিতে শাস্ত্রসম্মত সময় বাছতে।', 'কাজটি বেছে নিন; সামনের দিনগুলির মধ্যে যেগুলি মেলে তা দেখাবে।'],
      kundali: ['আপনার জন্মকুণ্ডলী — লগ্ন, গ্রহের অবস্থান, নক্ষত্র, দশা ও জন্মের বিশেষ তথ্য (গণ, বর্ণ, নাড়ী…)।', 'নিজের কুণ্ডলীর মূল কাঠামো জানতে; বাকি সব বিচার এর উপর দাঁড়িয়ে।', 'উপরে "বিচার" চাপলে গ্রন্থ অনুযায়ী ফল ও আলাদা আলাদা অংশ দেখবেন।'],
      sum: ['সব বিষয়ের সংক্ষিপ্ত চিত্র — রাশি, নক্ষত্র, বলী গ্রহ, যোগ, দশা ও বারোটি জীবন-ক্ষেত্র।', 'কোন দিক সহজে এগোয়, কোথায় বেশি যত্ন লাগে — এক নজরে বুঝতে।', 'প্রতিটি অংশের নিচে "উৎস" চাপলে মূল শ্লোক দেখা যায়।'],
      bhava: ['জন্মনক্ষত্র, জন্মরাশি ও বারো ভাবে গ্রহদের ফল।', 'কোন গ্রহ জীবনের কোন ক্ষেত্রে কাজ করছে বুঝতে।', 'প্রতিটি কার্ডে গ্রহ, ভাব ও তার বিষয় লেখা আছে।'],
      graha: ['প্রতিটি গ্রহ কোন রাশি ও ভাবে, কার সঙ্গে, কোন অংশে — এসব মিলিয়ে তার ফল।', 'কোন গ্রহ আপনাকে বেশি সাহায্য করে, কাকে নিয়মিত জপে শক্ত রাখা দরকার বুঝতে।', 'যত্নের দিক থাকলে পাশের জপ-বোতামে সেই গ্রহের নামজপ শুরু করতে পারেন।'],
      ashtaka: ['অষ্টকবর্গ — সাত গ্রহের দেওয়া শুভবিন্দুর হিসাব।', 'কোন ভাব সহজে ফল দেয়, কোনটিতে বেশি পরিশ্রম লাগে বুঝতে; গোচর বিচারেও কাজে লাগে।', 'সবুজ সংখ্যা সহায়ক, হালকা কমলা মানে একটু বেশি যত্ন।'],
      jaimini: ['জৈমিনি পদ্ধতি — চর কারক, কারকাংশ, আরূঢ় ও উপপদ।', 'পরাশর পদ্ধতির পাশাপাশি আরেক দিক থেকে কুণ্ডলী দেখতে।', 'আত্মকারক গ্রহটি জীবনের মূল চালক; তার নামজপ সবসময় ভালো।'],
      drishti: ['কোন ভাবে কোন গ্রহের দৃষ্টি পড়ছে তার তালিকা।', 'শুভগ্রহের দৃষ্টি যে ভাবে, সে বিষয় রক্ষা পায় — তা বুঝতে।', 'সবুজ নাম শুভগ্রহ।'],
      gochara: ['এখন আকাশে গ্রহরা চন্দ্ররাশি থেকে কোথায় চলছে — গোচর।', 'এই সময়ে কোন গ্রহ সাহায্য করছে জানতে।', 'বেধ থাকলে লেখা থাকে; মাঝে মাঝে আবার দেখুন — গোচর বদলায়।'],
      dasha: ['বিংশোত্তরী দশা — জীবনের কোন সময় কোন গ্রহের পালা।', 'চলতি সময়ের মূল সুর ও সামনের অন্তর্দশা জানতে।', 'তারিখ অনুযায়ী সাজানো; সবুজ চিহ্ন সহায়ক দশা।'],
      yoga: ['বিভিন্ন গ্রন্থ অনুযায়ী এই কুণ্ডলীর সব যোগ, খনার ধনযোগ ও ভাবার্থরত্নাকরের যোগ।', 'জন্মগত শক্তির দিকগুলি চিনতে।', 'প্রতিটি যোগের নিচে উৎস-শ্লোক দেখা যায়।'],
      sud: ['সুদর্শন চক্র — লগ্ন, চন্দ্র ও সূর্য তিন দিক থেকে একসঙ্গে ভাব বিচার।', 'তিন দিক থেকেই শুভ ভাবগুলি বিশেষ শক্ত — তা চিনতে; বয়স অনুযায়ী এ বছরের ভাবও দেখায়।', 'টেবিলে সবুজ বিন্দু মানে সেই দিক থেকে শুভ।'],
      granth: ['সারাবলী, হোরাসার, সর্বার্থচিন্তামণি, ভাবমঞ্জরী প্রভৃতি আরও গ্রন্থের ফল।', 'একই কুণ্ডলী অন্য আচার্যরা কীভাবে দেখেছেন তা জানতে।', 'গ্রন্থ অনুযায়ী ভাগ করা; উৎস চাপলে শ্লোক।'],
      agami: ['আগামী দিনগুলির পূর্বাভাস — তারাবল, চন্দ্রবল ও বিশেষ তিথি।', 'আগে থেকে পরিকল্পনা করতে।', 'যে দিনটি দরকার তাতে চাপুন।'],
      ratna: ['কুণ্ডলী অনুযায়ী উপযুক্ত রত্ন ও উপরত্ন।', 'শাস্ত্রে কোন গ্রহের জন্য কোন রত্ন বলা আছে তা জানতে।', 'রত্ন কেনার আগে আসল কিনা পরীক্ষা করিয়ে নিন; ধারণের দিন ও আঙুল কার্ডে লেখা।'],
      ayurveda: ['আপনার প্রকৃতি (দোষ) অনুযায়ী আহার ও দিনচর্যা।', 'শরীর-মন ভালো রাখার অভ্যাস গড়তে — এটি চিকিৎসা নয়।', 'অসুখ থাকলে চিকিৎসকের পরামর্শই আগে।'],
      rudra: ['কুণ্ডলী অনুযায়ী কোন মুখী রুদ্রাক্ষ আপনার জন্য।', 'মুখ অনুযায়ী দেবতা ও মন্ত্র শিবপুরাণ থেকে; কুণ্ডলী দেখে বাছাই প্রচলিত রীতিতে।', 'ধারণের মন্ত্র ও নিয়ম কার্ডে আছে; "জপ শুরু করুন" দিয়ে মন্ত্র গুনতে পারেন।'],
      naam: ['শিশুর নাম — জন্মনক্ষত্রের পাদ-অক্ষর অনুযায়ী।', 'শাস্ত্রসম্মত প্রথম অক্ষরে সুন্দর অর্থের নাম বাছতে।', 'শিশুর জন্মতারিখ, সময় ও স্থান দিন; ছেলে বা মেয়ে বাছুন।'],
      varsha: ['বর্ষফল — জন্মদিনে সূর্য ফিরে আসার মুহূর্তের কুণ্ডলী।', 'এই বছরটি কোন বিষয়ে সহায়ক তা জানতে।', 'আগের/পরের বছর বোতাম দিয়ে অন্য বছর দেখুন।'],
      prashna: ['প্রশ্নশাস্ত্র — প্রশ্নের মুহূর্তের কুণ্ডলী থেকে উত্তর।', 'জন্মকুণ্ডলী ছাড়াই একটি নির্দিষ্ট প্রশ্নের দিশা পেতে।', 'ভূমিকাটি পড়ে "প্রবেশ করুন" চাপুন।'],
      stotra: ['স্তোত্রের মূল পাঠ।', 'নিত্যপাঠ ও গ্রহপ্রীতির জন্য।', 'ফিরে এলে আগের জায়গাতেই থাকবেন।'],
      stats: ['আপনার সাধনার হিসাব — কত দিন, দিনে কত কাজ।', 'নিয়মিত থাকতে উৎসাহ পেতে।', 'সবুজ ৭০%+, হলুদ ৪০–৬৯%, লাল তার কম।'],
      milan: ['দুটি প্রোফাইলের কুণ্ডলী-মিলন (অষ্টকূট)।', 'বিবাহের আগে মিল দেখতে।', 'দুটি প্রোফাইল বেছে নিন।'],
      jc: ['জপ-গণক।', 'মন্ত্রসংখ্যা নিজে গুনতে না হয়।', 'মনে মনে একবার মন্ত্র বলে একবার চাপুন; লক্ষ্যে পৌঁছলে থেমে যাবে।'] },
    hi: { h: 'यह क्या, क्यों और कैसे', w: 'क्या', y: 'क्यों', u: 'कैसे',
      chakra: ['सभी यन्त्रों का मूल चक्र।', 'एक स्थान से दिन, साधना, कुण्डली और बाकी भागों तक जाने के लिए।', 'जिस नाम की ज़रूरत हो उस पर हल्के से दबाएँ; लौटने को पीछे का बटन।'],
      dina: ['आज का पञ्चाङ्ग — तिथि, नक्षत्र, योग, करण, सूर्योदय, राहुकाल आदि, आपके जन्मस्थान के अनुसार।', 'दिन का शुभ समय जानकर काम सजाने, और जन्मतारा से आज के तारे का मेल देखने के लिए।', 'ऊपर तिथि बदलकर पिछला या आगे का कोई भी दिन देखें; खना-वचन भी रोज़ बदलता है।'],
      sadhana: ['आपकी कुण्डली और आज के दिन से बना दैनिक नियम — जप, दान, स्तोत्र, आहार और व्यायाम।', 'जिस ग्रह की सहायता चाहिए, शास्त्र-विधि से उसे प्रसन्न रखने के लिए।', 'हर काम पूरा होने पर टिक करें; "जप शुरू करें" से गणक खुलता है। दान दोपहर १२ बजे से पहले करें।'],
      muhurta: ['किसी काम के लिए शुभ दिन और समय खोजना।', 'विवाह, गृहप्रवेश, यात्रा, व्यापार आरम्भ आदि में शास्त्रसम्मत समय चुनने के लिए।', 'काम चुनें; आगे के दिनों में जो मेल खाते हैं वे दिखेंगे।'],
      kundali: ['आपकी जन्मकुण्डली — लग्न, ग्रह-स्थिति, नक्षत्र, दशा और जन्म की विशेष बातें (गण, वर्ण, नाड़ी…)।', 'अपनी कुण्डली का मूल ढाँचा जानने के लिए; बाकी सब विचार इसी पर टिका है।', 'ऊपर "विचार" दबाएँ तो ग्रन्थों के अनुसार फल और अलग-अलग भाग दिखेंगे।'],
      sum: ['सब विषयों का संक्षिप्त चित्र — राशि, नक्षत्र, बली ग्रह, योग, दशा और बारह जीवन-क्षेत्र।', 'कौन पक्ष सहज बढ़ता है, कहाँ अधिक ध्यान चाहिए — एक नज़र में समझने के लिए।', 'हर भाग के नीचे "स्रोत" दबाएँ तो मूल श्लोक दिखता है।'],
      bhava: ['जन्मनक्षत्र, जन्मराशि और बारह भावों में ग्रहों का फल।', 'कौन ग्रह जीवन के किस क्षेत्र में काम कर रहा है, समझने के लिए।', 'हर कार्ड में ग्रह, भाव और उसका विषय लिखा है।'],
      graha: ['हर ग्रह किस राशि और भाव में, किसके साथ, किस अंश में — इन सबसे उसका फल।', 'कौन ग्रह अधिक सहायता करता है, किसे नियमित जप से दृढ़ रखना है, समझने के लिए।', 'ध्यान देने की बात हो तो पास के जप-बटन से उस ग्रह का नामजप शुरू करें।'],
      ashtaka: ['अष्टकवर्ग — सात ग्रहों के दिए शुभबिन्दुओं का हिसाब।', 'कौन भाव सहज फल देता है, किसमें अधिक परिश्रम चाहिए; गोचर में भी काम आता है।', 'हरी संख्या सहायक, हल्का नारंगी यानी थोड़ा अधिक ध्यान।'],
      jaimini: ['जैमिनि पद्धति — चर कारक, कारकांश, आरूढ़ और उपपद।', 'पराशर पद्धति के साथ दूसरी दृष्टि से कुण्डली देखने के लिए।', 'आत्मकारक ग्रह जीवन का मूल चालक है; उसका नामजप सदा अच्छा।'],
      drishti: ['किस भाव पर किस ग्रह की दृष्टि है, उसकी सूची।', 'शुभ ग्रह की दृष्टि वाला भाव सुरक्षित रहता है — यह समझने के लिए।', 'हरे नाम शुभ ग्रह।'],
      gochara: ['अभी आकाश में ग्रह चन्द्रराशि से कहाँ चल रहे हैं — गोचर।', 'इस समय कौन ग्रह सहायता कर रहा है, जानने के लिए।', 'वेध हो तो लिखा रहता है; बीच-बीच में फिर देखें।'],
      dasha: ['विंशोत्तरी दशा — जीवन के किस समय किस ग्रह की बारी।', 'वर्तमान समय का मूल स्वर और आगामी अन्तर्दशा जानने के लिए।', 'तारीख़ के अनुसार; हरा चिह्न सहायक दशा।'],
      yoga: ['कुण्डली के विशेष योग, खना के धनयोग और भावार्थरत्नाकर के योग।', 'जन्मजात शक्तियों को पहचानने के लिए।', 'हर योग के नीचे स्रोत-श्लोक।'],
      sud: ['सुदर्शन चक्र — लग्न, चन्द्र और सूर्य तीनों ओर से भाव-विचार।', 'तीनों ओर से शुभ भाव विशेष दृढ़ होते हैं; आयु के अनुसार इस वर्ष का भाव भी।', 'हरा बिन्दु यानी उस ओर से शुभ।'],
      granth: ['सारावली, होरासार, सर्वार्थचिन्तामणि, भावमञ्जरी आदि और ग्रन्थों का फल।', 'वही कुण्डली अन्य आचार्यों ने कैसे देखी, जानने के लिए।', 'ग्रन्थ-अनुसार; स्रोत दबाएँ तो श्लोक।'],
      agami: ['आने वाले दिनों का पूर्वानुमान — ताराबल, चन्द्रबल और विशेष तिथि।', 'पहले से योजना बनाने के लिए।', 'जिस दिन की ज़रूरत हो उस पर दबाएँ।'],
      ratna: ['कुण्डली के अनुसार उपयुक्त रत्न और उपरत्न।', 'शास्त्र में किस ग्रह के लिए कौन रत्न कहा है, जानने के लिए।', 'खरीदने से पहले असली होने की जाँच कराएँ; धारण का दिन और अँगुली कार्ड में।'],
      ayurveda: ['आपकी प्रकृति (दोष) के अनुसार आहार और दिनचर्या।', 'तन-मन ठीक रखने की आदत बनाने के लिए — यह चिकित्सा नहीं।', 'रोग हो तो पहले चिकित्सक की सलाह।'],
      rudra: ['कुण्डली के अनुसार कौन-मुखी रुद्राक्ष आपके लिए।', 'मुख के अनुसार देवता और मन्त्र शिवपुराण से; कुण्डली देखकर चुनाव प्रचलित रीति से।', 'धारण-मन्त्र और नियम कार्ड में; "जप शुरू करें" से गिनती।'],
      naam: ['शिशु का नाम — जन्मनक्षत्र के पाद-अक्षर से।', 'शास्त्रसम्मत पहले अक्षर पर सुन्दर अर्थ वाला नाम चुनने के लिए।', 'शिशु की जन्मतिथि, समय, स्थान दें; बालक या बालिका चुनें।'],
      varsha: ['वर्षफल — जन्मदिन पर सूर्य के लौटने के क्षण की कुण्डली।', 'यह वर्ष किन विषयों में सहायक है, जानने के लिए।', 'पिछला/अगला वर्ष बटन से दूसरे वर्ष देखें।'],
      prashna: ['प्रश्नशास्त्र — प्रश्न के क्षण की कुण्डली से उत्तर।', 'जन्मकुण्डली के बिना किसी एक प्रश्न की दिशा पाने के लिए।', 'भूमिका पढ़कर "प्रवेश करें" दबाएँ।'],
      stotra: ['स्तोत्र का मूल पाठ।', 'नित्यपाठ और ग्रह-प्रीति के लिए।', 'लौटने पर पिछली जगह पर ही रहेंगे।'],
      stats: ['आपकी साधना का हिसाब — कितने दिन, दिन में कितने काम।', 'नियमित रहने का उत्साह पाने के लिए।', 'हरा ७०%+, पीला ४०–६९%, लाल उससे कम।'],
      milan: ['दो प्रोफ़ाइल की कुण्डली-मिलान (अष्टकूट)।', 'विवाह से पहले मेल देखने के लिए।', 'दो प्रोफ़ाइल चुनें।'],
      jc: ['जप-गणक।', 'मन्त्र-संख्या स्वयं न गिननी पड़े।', 'मन में एक बार मन्त्र बोलकर एक बार दबाएँ; लक्ष्य पर रुक जाएगा।'] },
    en: { h: 'What, why and how', w: 'What', y: 'Why', u: 'How',
      chakra: ['The main wheel of all the yantras.', 'To reach the day, sādhanā, kuṇḍalī and every other part from one place.', 'Tap the name you need; use back to return.'],
      dina: ['Today\'s pañcāṅga — tithi, nakṣatra, yoga, karaṇa, sunrise, rāhukāla and more, for your birthplace.', 'To plan the day around auspicious times and see how today\'s star suits your birth star.', 'Change the date at the top to see any past or coming day; Khanā\'s saying changes daily.'],
      sadhana: ['Your daily routine built from your chart and today — japa, dāna, stotra, food and exercise.', 'To keep the grahas you need on your side, by the rules of the texts.', 'Tick each task when done; "Start japa" opens the counter. Finish dāna before 12 noon.'],
      muhurta: ['Finding auspicious days and times for a task.', 'To choose a time the texts approve for marriage, house-warming, travel, starting a business and so on.', 'Pick the task; matching days ahead are shown.'],
      kundali: ['Your birth chart — lagna, graha positions, nakṣatra, daśā and birth particulars (gaṇa, varṇa, nāḍī…).', 'To know the frame of your chart; every reading rests on it.', 'Tap "Reading" above for the results from the texts, part by part.'],
      sum: ['A short picture of everything — sign, nakṣatra, strong grahas, yogas, daśā and twelve areas of life.', 'To see at a glance what moves easily and where more care helps.', 'Tap "Source" under any part to see the original verse.'],
      bhava: ['Birth nakṣatra, Moon sign and the grahas in the twelve houses.', 'To see which graha works in which area of life.', 'Each card names the graha, house and its matters.'],
      graha: ['Each graha\'s result from its sign, house, company and divisions.', 'To see which grahas help you most and which to keep strong with regular japa.', 'Where care is noted, the japa button starts that graha\'s name-japa.'],
      ashtaka: ['Aṣṭakavarga — the tally of benefic points given by the seven grahas.', 'To see which houses give results easily and which need more effort; also used for transits.', 'Green numbers are supportive, light orange means a little more care.'],
      jaimini: ['The Jaimini method — cara kārakas, kārakāṃśa, ārūḍha and upapada.', 'To look at the chart from a second angle beside Parāśara\'s.', 'The ātmakāraka is the main driver of life; its name-japa is always good.'],
      drishti: ['Which grahas aspect which houses.', 'A house aspected by benefics is protected — to see that.', 'Green names are benefics.'],
      gochara: ['Where the grahas are moving now, counted from your Moon sign — gochara.', 'To know which grahas support you at present.', 'Vedha is noted when present; look again now and then — transits change.'],
      dasha: ['Viṃśottarī daśā — which graha\'s period runs when.', 'To know the keynote of the present and the coming antardaśās.', 'Arranged by date; the green mark is a supportive period.'],
      yoga: ['Special yogas, Khanā\'s wealth yogas and the yogas of the Bhāvārtharatnākara.', 'To recognise your inborn strengths.', 'Source verses under each.'],
      sud: ['Sudarśana cakra — houses judged from lagna, Moon and Sun together.', 'Houses good from all three are especially firm; shows this year\'s house by age.', 'A green dot means favourable from that side.'],
      granth: ['Results from more books — Sārāvalī, Horāsāra, Sarvārthacintāmaṇi, Bhāvamañjarī and others.', 'To see how other ācāryas read the same chart.', 'Grouped by book; tap source for verses.'],
      agami: ['A forecast for the coming days — tārābala, candrabala and special tithis.', 'To plan ahead.', 'Tap the day you need.'],
      ratna: ['Suitable gems and substitutes for your chart.', 'To know which gem the texts give for which graha.', 'Have a gem tested before buying; the day and finger are on the card.'],
      ayurveda: ['Food and daily routine by your constitution (doṣa).', 'To build habits that keep body and mind well — this is not treatment.', 'With any illness, a doctor\'s advice comes first.'],
      rudra: ['Which mukhī rudrākṣa suits your chart.', 'Deity and mantra of each face from the Śiva Purāṇa; the choice from your chart follows current custom.', 'Mantra and rules are on the card; "Start japa" counts the mantra.'],
      naam: ['A baby\'s name from the syllable of its birth nakṣatra pāda.', 'To choose a name with a fine meaning on the syllable the texts give.', 'Enter the baby\'s date, time and place; choose boy or girl.'],
      varsha: ['Varṣaphala — the chart of the moment the Sun returns on your birthday.', 'To see what this year supports.', 'Use the previous/next buttons for other years.'],
      prashna: ['Praśna — answers from the chart of the moment of asking.', 'To get direction on one question without a birth chart.', 'Read the introduction, then tap "Enter".'],
      stotra: ['The original text of the stotra.', 'For daily recitation and to please the grahas.', 'Going back returns you to the same place.'],
      stats: ['Your sādhanā record — how many days, how many tasks a day.', 'To stay encouraged and regular.', 'Green 70%+, yellow 40–69%, red below that.'],
      milan: ['Chart matching (aṣṭakūṭa) for two profiles.', 'To check agreement before marriage.', 'Choose two profiles.'],
      jc: ['The japa counter.', 'So you need not count the mantras yourself.', 'Say the mantra once in your mind and tap once; it stops at the target.'] } };
  window.HELP = (r, args) => {
    if (!view || view.querySelector('.help')) return;
    let k = r || (view.querySelector('.empty') ? '' : 'sadhana'); if (k === 'kundali' && args[0] === 'vicara') k = args[1] || 'sum';
    const Z = HLP[LANG()], x = Z[k]; if (!x) return;
    const d = document.createElement('div'); d.className = 'help';
    d.innerHTML = `<button class="helpi" type="button" aria-label="${Z.h}" aria-expanded="false">i</button><div class="helpbox" hidden><div class="hrow"><span>${Z.w}</span><p>${x[0]}</p></div><div class="hrow"><span>${Z.y}</span><p>${x[1]}</p></div><div class="hrow"><span>${Z.u}</span><p>${x[2]}</p></div></div>`;
    const btn = d.firstChild, box = d.lastChild;
    btn.addEventListener('click', () => { box.hidden = !box.hidden; btn.setAttribute('aria-expanded', String(!box.hidden)); btn.classList.toggle('on', !box.hidden); });
    view.insertBefore(d, view.firstChild); };
  // ---------- notifications: period starts and sādhanā slots, prepared here for the next four days ----------
  const NT = {
    bn: { app: 'নিত্য সাধনা', good: 'শুভ সময় শুরু', bad: 'শুভকাজ এড়ানোর সময় শুরু', task: '১০ মিনিট পরে সাধনা', taskB: '{s} ({a}–{b}) শুরু হবে — আজকের কাজ দেখতে চাপুন।', dana: ' দান দুপুর ১২টার আগে সেরে নিন।', renew: 'আগামী দিনের সময়সূচি পেতে অ্যাপটি একবার খুলুন।' },
    hi: { app: 'नित्य साधना', good: 'शुभ समय आरम्भ', bad: 'शुभ कार्य टालने का समय आरम्भ', task: '१० मिनट बाद साधना', taskB: '{s} ({a}–{b}) आरम्भ होगा — आज के कार्य देखने के लिए दबाएँ।', dana: ' दान दोपहर १२ बजे से पहले कर लें।', renew: 'आगे के दिनों का समय पाने के लिए ऐप एक बार खोलें।' },
    en: { app: 'Nitya Sadhana', good: 'An auspicious time begins', bad: 'A time to keep free of auspicious work begins', task: 'Sādhanā in 10 minutes', taskB: '{s} ({a}–{b}) begins — tap to see today\'s tasks.', dana: ' Finish dāna before 12 noon.', renew: 'Open the app once to get the coming days\' times.' } };
  const NSLOT = [[6, 9], [11, 12], [17, 19], [22, 23]];
  window.SLOT_INFO = { slots: NSLOT, label: j => T('s.slot' + j), hh: (a, b) => `${A.hm12(a, 0)}–${A.hm12(b, 0)}` };
  let notifyBusy = false;
  window.NOTIFY_SYNC = async () => {
    const br = window.SadhanaAndroid, rm = settings().remind || {}; if (!br || !br.setReminders || notifyBusy) return;
    const l = LANG(), Z = NT[l], rec = active();
    if (!rm.on || !rec) { br.setReminders(JSON.stringify({ on: false, lang: l, ev: [] })); return; }
    notifyBusy = true;
    try {
      await boot();
      const ch = chartOf(rec), now = Date.now(), ev = [], ms = jd => Math.round((jd - 2440587.5) * 86400000);
      for (let i = 0; i < 4; i++) {
        const d0 = new Date(now + i * 86400000), off = TZ.offsetAt(rec.place.tz, d0.getTime());
        const loc = new Date(d0.getTime() + off * 60000), y = loc.getUTCFullYear(), m = loc.getUTCMonth(), d = loc.getUTCDate();
        const jdNoon = (Date.UTC(y, m, d, 12) - off * 60000) / 86400000 + 2440587.5, D = Day.compute(ch, jdNoon);
        for (const w of D.windows) { const k = wkey(w.name); if (!k) continue; const bad = w.kind === 'bad';
          if (bad ? rm.bad === false : rm.good === false) continue;
          ev.push({ t: ms(w.a), title: bad ? Z.bad : Z.good, body: `${T('d.w.' + k)}: ${tm(w.a, rec)}–${tm(w.b, rec)}` }); }
        if (rm.task !== false) NSLOT.forEach(([a, b], j) => ev.push({ t: Date.UTC(y, m, d, a) - off * 60000 - 600000, title: Z.task,
          body: Z.taskB.replace('{s}', T('s.slot' + j)).replace('{a}', A.hm12(a, 0)).replace('{b}', A.hm12(b, 0)) + (j === 1 ? Z.dana : '') }));
        if (i === 3) ev.push({ t: Date.UTC(y, m, d, 20) - off * 60000, title: Z.app, body: Z.renew });
      }
      if (rm.vrata !== false && window.VRATA_EVENTS) try { ev.push(...window.VRATA_EVENTS(rec, ch, now)); } catch (e) { /* the rest still goes */ }
      const list = ev.filter(x => x.t > now + 60000).sort((a, b) => a.t - b.t).slice(0, 150);
      br.setReminders(JSON.stringify({ on: true, lang: l, ev: list }));
    } catch (e) { /* the next opening tries again */ } finally { notifyBusy = false; }
  };
  setTimeout(() => window.NOTIFY_SYNC(), 4000);

  // ---------- ads: a banner on reading pages, a full-screen ad on entering the main yantras ----------
  // none on the sādhanā list, japa counter, stotra pages, profiles or forms; at most one full-screen ad a minute
  const NO_BANNER = new Set(['', 'sadhana', 'jc', 'stotra', 'japa', 'edit', 'profiles', 'stats']);
  const INTER = new Set(['prashna', 'ratna', 'rudra', 'naam', 'varsha', 'kundali', 'vicara', 'vicara/dasha', 'vicara/gochara', 'vrata', 'rank', 'masa', 'shubha']);
  let adLast = 0, adPrev = null, adFirst = true;
  window.ADS = (r, args, goingBack) => {
    const br = window.SadhanaAndroid; if (!br || !br.banner) return;
    const key = r === 'kundali' && args[0] === 'vicara' ? (['dasha', 'gochara'].includes(args[1]) ? 'vicara/' + args[1] : 'vicara') : r;
    br.banner(NO_BANNER.has(r) ? '0' : '1');
    const enter = INTER.has(key) && key !== adPrev && !goingBack && !adFirst && Date.now() - adLast > 60000;
    adPrev = key; adFirst = false;
    if (enter) { adLast = Date.now(); br.interstitial(); }
  };

  // ---------- the publisher's other app ----------
  const SAMU = { bn: { h: 'আমাদের আরেকটি অ্যাপ', n: 'সামুদ্রিক দর্পণ — হাতের রেখা ও দেহলক্ষণ, প্রাচীন সামুদ্রিক শাস্ত্র অনুযায়ী।', b: 'Play Store-এ দেখুন' },
    hi: { h: 'हमारा एक और ऐप', n: 'सामुद्रिक दर्पण — हस्तरेखा और देह-लक्षण, प्राचीन सामुद्रिक शास्त्र के अनुसार।', b: 'Play Store पर देखें' },
    en: { h: 'Our other app', n: 'Samudrik Darpan — palm lines and body signs by the old Sāmudrika śāstra.', b: 'See it on Play Store' } };
  const samudrikCard = () => { const Z = SAMU[LANG()]; return `<div class="card promo"><div class="small muted">${Z.h}</div><p style="margin:4px 0 8px"><b>${Z.n}</b></p><a class="btn small" href="https://play.google.com/store/apps/details?id=in.shastradeep.samudrikdarpan" target="_blank" rel="noopener">${Z.b}</a></div>`; };
  window.SAMUDRIK_CARD = samudrikCard;

  // ---- yogas from all the books, daśā and gochara read gently: good results plainly, hard ones only as "needs care" ----
  // Bengali script to Devanagari (shifted block); Bengali ব stands for b and v — v except in the usual b-contexts
  const bn2dv = x => String(x || '').replace(/[ঀ-৿]/g, ch => ch === 'ৎ' ? 'त्' : String.fromCharCode(ch.charCodeAt(0) - 0x80)).replace(/य़/g, 'य').replace(/ब/g, 'व').replace(/व(?=ृ|ु|ू|्र|्ध|ल(?!्)|ाल|ाण|ाह)/g, 'ब').replace(/म्व/g, 'म्ब').replace(/व्व/g, 'ब्ब').replace(/लव्ध/g, 'लब्ध');
  const nm3 = (x, l) => l === 'bn' ? x : l === 'hi' ? bn2dv(x) : Translit.toIAST(bn2dv(x));
  const vid = k => k.replace(/^([a-z0-9]+)\.0*(\d+)\.(?:(s\d+)\.)?0*(\d+)([a-z]?)$/, (m, b, c, sct, v, x) => `${b} ${c}.${sct ? sct + '.' : ''}${v}${x}`);
  const TOPX = [[/ধন|নিঃস্ব|নির্ধন|দরিদ্র|দারিদ্র|অর্থ/, 'money'], [/স্ত্রী|পতি|বিবাহ|দাম্পত্য|ভার্যা|কলত্র/, 'family'], [/পুত্র|সন্তান/, 'child'], [/রোগ|দেহ|পীড়া|ব্যাধি|শরীর/, 'body'],
    [/কলহ|বিবাদ|শত্রু|নিন্দা|বিচ্ছেদ|খল/, 'rel'], [/কর্ম|চাকরি|পদ|রাজ/, 'work'], [/দুঃখ|চিন্তা|ভয়|মন|শোক/, 'mind']];
  const YG = {
    bn: { secs: { mahapurusha: 'পঞ্চমহাপুরুষ যোগ', raja: 'রাজযোগ', dhana: 'ধনযোগ', chandra: 'চন্দ্রযোগ', surya: 'সূর্যযোগ', nabhasa: 'নাভস যোগ', anya: 'অন্যান্য যোগ', daridrya: 'যত্নের যোগ' },
      h: 'গ্রন্থ অনুযায়ী সব যোগ', n: 'বৃহৎপরাশর, বৃহজ্জাতক, বৃহৎসংহিতা, লঘুজাতক, ফলদীপিকা প্রভৃতি গ্রন্থের যে যোগ এই কুণ্ডলীতে মেলে। শুভ ফল সরাসরি; কঠিন দিক শুধু "যত্নের দিক" হিসেবে।', good: 'ফল', care: 'যত্নের দিক — {t}: শাস্ত্র এখানে কিছুটা সংযম ও ধৈর্যের কথা বলে; পরিকল্পনা আর নিয়মিত সাধনা রাখলে ভালো থাকে।', why: 'কেন',
      t: { money: 'অর্থ ও সঞ্চয়', family: 'দাম্পত্য ও পরিবার', child: 'সন্তান', body: 'শরীরের যত্ন', rel: 'সম্পর্ক ও কথাবার্তা', work: 'কাজ ও পদ', mind: 'মনের শান্তি', gen: 'কিছু বিষয়' },
      dH: 'গ্রন্থ অনুযায়ী দশাবিচার', dM: 'চলতি মহাদশা', dA: 'চলতি অন্তর্দশা', dGood: 'শাস্ত্রমতে শুভ লক্ষণ আছে — {t} বিষয়ে উদ্যোগ এই সময় ফল দেয়।', dCare: 'কিছু লক্ষণে ধৈর্য দরকার — {t} বিষয়ে বড় সিদ্ধান্ত ভেবেচিন্তে নিন; {g}-এর নামজপ সহায়ক।', dNext: 'সামনের অন্তর্দশা', dOk: 'সহায়ক', dSlow: 'ধীরে চলার সময়',
      gCare: '{g} এখন জন্মরাশি থেকে {n}-এ — এই অবস্থান তেমন সহায়ক নয়, তাই {t} বিষয়ে একটু ধীরে ও ভেবেচিন্তে চলুন; {g}-এর নামজপ সহায়ক।', gCareH: 'যেখানে একটু সাবধানে চলবেন', none: 'বিশেষ কিছু নেই।', load: 'গণনা হচ্ছে…' },
    hi: { secs: { mahapurusha: 'पञ्चमहापुरुष योग', raja: 'राजयोग', dhana: 'धनयोग', chandra: 'चन्द्रयोग', surya: 'सूर्ययोग', nabhasa: 'नाभस योग', anya: 'अन्य योग', daridrya: 'ध्यान देने वाले योग' },
      h: 'ग्रन्थों के अनुसार सभी योग', n: 'बृहत्पराशर, बृहज्जातक, बृहत्संहिता, लघुजातक, फलदीपिका आदि के जो योग इस कुण्डली में मिलते हैं। शुभ फल सीधे; कठिन पक्ष केवल "ध्यान देने की बात" के रूप में।', good: 'फल', care: 'ध्यान देने की बात — {t}: शास्त्र यहाँ थोड़े संयम और धैर्य की बात कहता है; योजना और नियमित साधना रखें तो ठीक रहता है।', why: 'क्यों',
      t: { money: 'धन और बचत', family: 'दाम्पत्य और परिवार', child: 'सन्तान', body: 'शरीर की देखभाल', rel: 'सम्बन्ध और वाणी', work: 'काम और पद', mind: 'मन की शान्ति', gen: 'कुछ विषय' },
      dH: 'ग्रन्थों के अनुसार दशा-विचार', dM: 'वर्तमान महादशा', dA: 'वर्तमान अन्तर्दशा', dGood: 'शास्त्र के अनुसार शुभ लक्षण हैं — {t} में प्रयास इस समय फल देता है।', dCare: 'कुछ लक्षणों में धैर्य चाहिए — {t} में बड़े निर्णय सोच-समझकर लें; {g} का नामजप सहायक।', dNext: 'आगामी अन्तर्दशा', dOk: 'सहायक', dSlow: 'धीरे चलने का समय',
      gCare: '{g} अभी जन्मराशि से {n} में — यह स्थिति उतनी सहायक नहीं, इसलिए {t} में थोड़ा धीरे और सोच-समझकर चलें; {g} का नामजप सहायक।', gCareH: 'जहाँ थोड़ा सावधान रहें', none: 'कुछ विशेष नहीं।', load: 'गणना हो रही है…' },
    en: { secs: { mahapurusha: 'Pañca-mahāpuruṣa yogas', raja: 'Rājayogas', dhana: 'Dhanayogas', chandra: 'Lunar yogas', surya: 'Solar yogas', nabhasa: 'Nābhasa yogas', anya: 'Other yogas', daridrya: 'Yogas that need care' },
      h: 'All yogas by the books', n: 'Yogas from the Bṛhatparāśara, Bṛhajjātaka, Bṛhatsaṃhitā, Laghujātaka, Phaladīpikā and others that this chart meets. Good results are stated plainly; hard sides only as "needs care".', good: 'Result', care: 'Needs care — {t}: the texts ask for some restraint and patience here; planning and a steady sādhanā keep it well.', why: 'Why',
      t: { money: 'money and savings', family: 'marriage and family', child: 'children', body: 'care of the body', rel: 'relations and speech', work: 'work and position', mind: 'peace of mind', gen: 'some matters' },
      dH: 'Daśā by the books', dM: 'Current mahādaśā', dA: 'Current antardaśā', dGood: 'The texts find good signs — effort in {t} bears fruit now.', dCare: 'Some signs call for patience — take big decisions about {t} with thought; name-japa of {g} helps.', dNext: 'Coming antardaśās', dOk: 'supportive', dSlow: 'a time to go slowly',
      gCare: '{g} is now in house {n} from your Moon sign — not a supportive place, so go a little slowly and thoughtfully in {t}; name-japa of {g} helps.', gCareH: 'Where to tread carefully', none: 'Nothing special.', load: 'Computing…' } };
  const topicOf = (txt, l) => { for (const [re, k] of TOPX) if (re.test(txt)) return YG[l].t[k]; return YG[l].t.gen; };
  const jcBtn = k => `<a class="btn small" style="margin-top:6px" href="#/jc/${k}/108">${RUT[LANG()].jc}</a>`;
  const cardB = (head, body, src, chip) => `<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>${head}</b>${chip || ''}</div>${body}${src ? srcBox(src) : ''}</div>`;
  // when a verse names only the yoga, the general fruit of its class (rājayoga: rank and honour, dhanayoga: wealth …)
  const SECDEF = { mahapurusha: ['lead', 'fame'], raja: ['lead', 'honour'], dhana: ['wealth', 'gain'], chandra: ['comfort', 'joy'], surya: ['honour', 'vigour'] };
  function yogaBooksHTML(r, l) {
    const Y = YG[l], NEGT = Granth.NEG, out = [];
    for (const sec of ['mahapurusha', 'raja', 'dhana', 'chandra', 'surya', 'nabhasa', 'anya', 'daridrya']) {
      const seen = new Set(), its = (r.sections[sec] || []).filter(x => !x.sensitive && x.phala && !/আলাদা ফল বলা নেই/.test(x.phala) && !seen.has(x.name) && seen.add(x.name));
      if (!its.length) continue;
      out.push(`<h3>${Y.secs[sec]}</h3>` + its.map(x => {
        const ph = [x.phala].concat((x.alt || []).map(a => a.phala)).join(' ');
        let pos = sec === 'daridrya' ? [] : Granth.extract(ph);
        if (!pos.length && sec !== 'daridrya' && !NEGT.test(x.phala)) pos = SECDEF[sec] || [];
        const hard = sec === 'daridrya' || (NEGT.test(x.phala) && !pos.length), mixed = !hard && NEGT.test(x.phala);
        const srcs = [...new Set([].concat(x.src || [], ...(x.alt || []).map(a => a.src || [])))];
        return cardB(esc(nm3(x.name, l)), `${pos.length ? `<p style="margin:6px 0 0">${esc(Granth.label(pos, l).join(' · '))}</p>` : ''}
          ${hard || mixed ? `<p class="small" style="margin:6px 0 0;color:#ffd9a8">${esc(Y.care.replace('{t}', topicOf(ph, l)))}</p>` : ''}`, srcs, hard ? '' : '<span class="chip on">✓</span>');
      }).join(''));
    }
    return out.length ? `<h2>${Y.h}</h2><p class="small muted">${Y.n}</p>${out.join('')}` : '';
  }
  function dashaBooksHTML(ch, r2, l) {
    const Y = YG[l], d = r2.dasha, c = Ctx.context(ch), NEGT = Granth.NEG; if (!d || !d.maha) return '';
    const top = k => { const h = c.H(k); return Vic2.BH[l][h - 1]; };
    const block = (title, k, items, a, b, goodHint) => {
      const its = (items || []).filter(x => !x.sensitive), bad = its.some(x => x.bad > 0 || x.lean === 'bad' || (NEGT.test(x.phala || '') && !/শুভ লক্ষণ/.test(x.phala || '')));
      const good = goodHint || its.some(x => x.lean === 'good' || x.good > 0);
      const srcs = [...new Set(its.flatMap(x => (x.src || []).concat((x.show || []).map(vid))))];
      return cardB(`${title} · ${GN(k)}`, `<p class="small muted" style="margin:2px 0">${a} → ${b}</p>${good ? `<p style="margin:6px 0 0">${esc(Y.dGood.replace('{t}', top(k)))}</p>` : ''}
        ${bad ? `<p class="small" style="margin:6px 0 0;color:#ffd9a8">${esc(Y.dCare.replace('{t}', top(k)).replace(/\{g\}/g, GN(k)))}</p>${jcBtn(k)}` : ''}`, srcs, good && !bad ? `<span class="chip on">${Y.dOk}</span>` : '');
    };
    const off = 330, ymd = j => dateStr(j, off).split(',')[0];
    const nx = (d.next || []).slice(0, 4).map(n => { const it = n.items || [], g = it.some(x => x.good > 0), bd = it.some(x => x.bad > 0);
      return `<div style="margin:8px 0"><b>${GN(n.lord)}</b> <span class="small muted">${ymd(n.start)} → ${ymd(n.end)}</span> ${g && !bd ? `<span class="chip on">${Y.dOk}</span>` : bd ? `<span class="chip">${Y.dSlow}</span>` : ''}</div>`; }).join('');
    return `<h2>${Y.dH}</h2>${block(Y.dM, d.maha, d.mahaItems, ymd(d.mStart), ymd(d.mEnd))}${d.antara ? block(Y.dA, d.antara, d.antaraItems, ymd(d.aStart), ymd(d.aEnd)) : ''}
      ${nx ? `<div class="card"><b>${Y.dNext}</b>${nx}${srcBox(['bphs 36.2-10', 'bphs 35.120-121'])}</div>` : ''}`;
  }
  const VX = {
    bn: { gH: 'গ্রহফল — প্রতিটি গ্রহ কোন রাশিতে ও কোন ভাবে', gN: 'বৃহজ্জাতক ও ভাবপ্রকাশের নিয়মে প্রতিটি গ্রহের রাশি, ভাব, যুতি, হোরা ও ত্রিংশাংশ মিলিয়ে তার সহায়ক দিক।', gGood: 'সহায়ক দিক', gCare: 'যত্নের দিক: শাস্ত্রে এই অবস্থানের কিছু কঠিন দিকও বলা আছে — {g}-এর নামজপ ও নিয়ম নিয়মিত রাখলে তা নরম থাকে।', in: '{r} রাশিতে, {n} ভাবে', st: ['সাধারণ বল', 'মাঝারি বল', 'বলী'],
      aH: 'সর্বাষ্টকবর্গ', aN: 'সাত গ্রহ প্রত্যেকে নিজের নিয়মে বারো রাশিতে "রেখা" (শুভবিন্দু) দেয়; সব মিলিয়ে যে রাশিতে বেশি রেখা, লগ্ন থেকে সেই ভাবের বিষয় সহজে এগোয়। মোট রেখা সবসময় ৩৩৭।', aCols: ['ভাব', 'বিষয়', 'রাশি', 'রেখা'], aKey: '৩০-এর বেশি — সহায়ক; ২৬–৩০ — সাধারণ; ২৫ বা কম — একটু বেশি যত্ন ও পরিশ্রম লাগে।', aBest: 'সবচেয়ে সহায়ক ভাব', aLow: 'যেখানে বেশি যত্ন লাগে', aTip: 'বড় কাজ শুরু করার সময় সূর্য বা বৃহস্পতি যখন বেশি রেখার রাশিতে থাকে, সেই সময়টি বেছে নেওয়া ভালো।',
      jH: 'জৈমিনি — চর কারক', jN: 'অংশ (ডিগ্রি) অনুযায়ী সাত গ্রহ সাতটি "কারক" হয়; সবচেয়ে বেশি অংশের গ্রহ আত্মকারক — জীবনের মূল চালক।', jK: ['আত্মকারক — নিজ সত্তা', 'অমাত্যকারক — কর্ম ও পরামর্শ', 'ভ্রাতৃকারক — ভাইবোন ও সাহস', 'মাতৃকারক — মা ও গৃহ', 'পুত্রকারক — সন্তান ও বুদ্ধি', 'জ্ঞাতিকারক — প্রতিযোগিতা', 'দারাকারক — জীবনসঙ্গী'],
      jP: 'পদ ও অংশ', jAK: 'কারকাংশ (আত্মকারকের নবাংশ)', jAL: 'আরূঢ় লগ্ন — লোকে আপনাকে যেভাবে দেখে', jUL: 'উপপদ — দাম্পত্যের দিক', jG: 'জৈমিনি নিয়মে সহায়ক ফল', jRaj: 'রাজযোগ — পদ ও সম্মানের যোগ', jCare: 'কিছু জৈমিনি-লক্ষণে ধৈর্য দরকার — আত্মকারক {g}-এর নামজপ সহায়ক।', none: 'বিশেষ কিছু নেই।',
      bH: 'ভাবার্থরত্নাকরের যোগ', bN: 'ভাবার্থরত্নাকর লগ্নভেদে বিশেষ যোগ বলে; এই কুণ্ডলীতে যেগুলি মেলে, অধ্যায়ের বিষয় অনুযায়ী:', loading: 'গণনা হচ্ছে…' },
    hi: { gH: 'ग्रहफल — प्रत्येक ग्रह किस राशि और किस भाव में', gN: 'बृहज्जातक और भावप्रकाश के नियमों से प्रत्येक ग्रह की राशि, भाव, युति, होरा और त्रिंशांश मिलाकर उसके सहायक पक्ष।', gGood: 'सहायक पक्ष', gCare: 'ध्यान देने की बात: शास्त्र में इस स्थिति के कुछ कठिन पक्ष भी कहे गए हैं — {g} का नामजप और नियम नियमित रखें तो वे नरम रहते हैं।', in: '{r} राशि में, {n} भाव में', st: ['सामान्य बल', 'मध्यम बल', 'बली'],
      aH: 'सर्वाष्टकवर्ग', aN: 'सात ग्रह अपने-अपने नियम से बारह राशियों में "रेखा" (शुभबिन्दु) देते हैं; जिस राशि में कुल रेखाएँ अधिक, लग्न से उस भाव का विषय सहज आगे बढ़ता है। कुल रेखाएँ सदा ३३७।', aCols: ['भाव', 'विषय', 'राशि', 'रेखा'], aKey: '३० से अधिक — सहायक; २६–३० — सामान्य; २५ या कम — थोड़ी अधिक देखभाल और परिश्रम।', aBest: 'सबसे सहायक भाव', aLow: 'जहाँ अधिक ध्यान चाहिए', aTip: 'बड़ा काम आरम्भ करते समय सूर्य या बृहस्पति जब अधिक रेखा वाली राशि में हों, वह समय चुनना अच्छा।',
      jH: 'जैमिनि — चर कारक', jN: 'अंश के अनुसार सात ग्रह सात "कारक" बनते हैं; सबसे अधिक अंश वाला ग्रह आत्मकारक — जीवन का मूल चालक।', jK: ['आत्मकारक — स्वयं', 'अमात्यकारक — कर्म और परामर्श', 'भ्रातृकारक — भाई-बहन और साहस', 'मातृकारक — माता और गृह', 'पुत्रकारक — सन्तान और बुद्धि', 'ज्ञातिकारक — प्रतियोगिता', 'दाराकारक — जीवनसाथी'],
      jP: 'पद और अंश', jAK: 'कारकांश (आत्मकारक का नवांश)', jAL: 'आरूढ़ लग्न — लोग आपको कैसे देखते हैं', jUL: 'उपपद — दाम्पत्य का पक्ष', jG: 'जैमिनि नियम से सहायक फल', jRaj: 'राजयोग — पद और सम्मान का योग', jCare: 'कुछ जैमिनि-लक्षणों में धैर्य चाहिए — आत्मकारक {g} का नामजप सहायक।', none: 'कुछ विशेष नहीं।',
      bH: 'भावार्थरत्नाकर के योग', bN: 'भावार्थरत्नाकर लग्न-भेद से विशेष योग बताता है; इस कुण्डली में जो मिलते हैं, अध्याय के विषय के अनुसार:', loading: 'गणना हो रही है…' },
    en: { gH: 'Graha results — each graha by sign and house', gN: 'Using the rules of the Bṛhajjātaka and Bhāvaprakāśa, each graha\'s sign, house, conjunctions, horā and triṃśāṃśa are combined to show its supportive side.', gGood: 'Supportive side', gCare: 'Needs care: the texts also name some harder sides of this placement — keeping up {g}\'s name-japa and routine keeps them mild.', in: 'in {r}, house {n}', st: ['ordinary strength', 'medium strength', 'strong'],
      aH: 'Sarvāṣṭakavarga', aN: 'Each of the seven grahas gives "points" (benefic dots) to the twelve signs by its own rule; where the total is high, the matter of that house (counted from the lagna) moves more easily. The total is always 337.', aCols: ['House', 'Matter', 'Sign', 'Points'], aKey: 'Above 30 — supportive; 26–30 — ordinary; 25 or less — needs a little more care and effort.', aBest: 'Most supportive houses', aLow: 'Where more care helps', aTip: 'For starting something big, prefer a time when the Sun or Jupiter is passing through a high-point sign.',
      jH: 'Jaimini — cara kārakas', jN: 'By degrees, the seven grahas become seven "kārakas"; the one with the highest degree is the ātmakāraka — the main driver of the life.', jK: ['Ātmakāraka — the self', 'Amātyakāraka — work and counsel', 'Bhrātṛkāraka — siblings and courage', 'Mātṛkāraka — mother and home', 'Putrakāraka — children and intellect', 'Jñātikāraka — competition', 'Dārakāraka — spouse'],
      jP: 'Padas and aṃśa', jAK: 'Kārakāṃśa (navāṃśa of the ātmakāraka)', jAL: 'Ārūḍha lagna — how others see you', jUL: 'Upapada — the side of marriage', jG: 'Supportive results by Jaimini rules', jRaj: 'Rājayoga — a combination for position and honour', jCare: 'Some Jaimini signs call for patience — name-japa of the ātmakāraka {g} helps.', none: 'Nothing special.',
      bH: 'Yogas of the Bhāvārtharatnākara', bN: 'The Bhāvārtharatnākara gives special yogas lagna by lagna; those found in this chart, by chapter topic:', loading: 'Computing…' } };
  async function vicara(rec, sub) {
    const ch = chartOf(rec), l = LANG(), jd = jdNow(), off = TZ.offsetAt(rec.place.tz, Date.now()), c = Ctx.context(ch), F = Phala.read(ch, jd, l), V = VS[l];
    const ymd = j => dateStr(j, off).split(',')[0], mo = ch.grahas.find(x => x.key === 'mo'), LR = Vichara.LORD;
    const sl = c.strength(LR[mo.rashi]), sm = c.strength('mo'), full = sl !== null && sm !== null && sl >= 0.5 && sm >= 0.5;
    const tabs = ['sum', 'bhava', 'graha', 'ashtaka', 'jaimini', 'drishti', 'gochara', 'dasha', 'yoga', 'sud', 'granth'], cur = tabs.includes(sub) ? sub : 'sum';
    const TR = Transit.today(ch, jd), goodT = TR.filter(x => x.good && (Vic2.GOCH[x.k] && Vic2.GOCH[x.k][x.h] || x.k === 'ra'));
    const yogas = Yoga.find(ch), withPh = yogas.filter(y => Vic2.YPH[y.k]);
    const strong = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'].map(k => [k, c.strength(k) || 0]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const nth = h => bnNum(h);
    const card = (head, body, src, chip) => `<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>${head}</b>${chip || ''}</div>${body}${src ? srcBox(src) : ''}</div>`;
    let body = '';
    if (cur === 'sum') {
      const md = F.dasha[0];
      body = `<h2>${V.sum}</h2>
        ${card(`${t('janmaRashi')} ${RN(mo.rashi)}`, `<p style="margin:6px 0 0">${esc(F.rasi.text)}</p>`, F.rasi.src)}
        ${F.nak.text ? card(NKN(F.nak.i), `<p style="margin:6px 0 0">${esc(F.nak.text)}</p>`, F.nak.src) : ''}
        ${card(V.strong, `<p style="margin:6px 0 0">${strong.map(([k]) => GN(k)).join(' · ')}</p>`)}
        ${(u => u.length ? card(V.kjpH, `<p style="margin:6px 0 0">${u.map(GN).join(' · ')}</p><p class="small muted" style="margin:4px 0 0">${V.kjpN}</p>`, ['kjp 1.39']) : '')(Vic2.kjpUpacaya(ch, c.dig))}
        ${withPh.length ? card(V.yogaN, `<p style="margin:6px 0 0">${withPh.map(y => `<b>${esc(T('k.y.' + y.k))}</b> — ${esc(Vic2.YPH[y.k][l])}`).join('<br>')}</p>`) : ''}
        ${goodT.length ? card(V.gocN, `<p style="margin:6px 0 0">${goodT.map(x => GN(x.k)).join(' · ')}</p>`) : ''}
        ${md ? card(`${V.dashaN}: ${GN(md.k)}`, `<p style="margin:6px 0 0">${esc(md.text)}</p>`, md.src, md.good ? `<span class="chip on">${T('k.v.goodD')}</span>` : '') : ''}
        ${rec.gender ? '' : `<p class="small muted"><a href="#/edit/${A.store.get('active', 0)}">${V.noGender}</a></p>`}
        <h2>${V.areasH}</h2><p class="small muted">${V.areasN}</p><div id="areas"><p class="muted">${V.loading}</p></div>`;
    } else if (cur === 'bhava') {
      body = `<h2>${T('k.v.nakH')}</h2><div class="card"><h3 style="margin-top:0">${NKN(F.nak.i)}</h3><p class="small muted">${esc(T('k.v.devLord', { d: F.nak.dev, g: GN(F.nak.lord) }))}</p>
        ${F.nak.text ? `<p>${esc(F.nak.text)}</p>${srcBox(F.nak.src)}` : ''}</div>
      <h2>${T('k.v.rasiH')}</h2><div class="card"><h3 style="margin-top:0">${RN(F.rasi.i)}</h3><p>${esc(F.rasi.text)}</p>
        ${full ? `<span class="chip on">${T('k.v.fullR')}</span>` : `<p class="small muted">${T('k.v.rasiNote')}</p>`} ${srcBox(F.rasi.src)}</div>
      <h2>${T('k.v.bhavaH')}</h2>${F.bhava.map(b => card(`${GN(b.k)} · ${esc(T('k.v.inH', { n: bnNum(b.h) }))}`, `<p class="small muted" style="margin:2px 0">${esc(Vic2.BH[l][b.h - 1])}</p><p style="margin:6px 0 0">${esc(b.text)}</p>`, b.src, `<span class="chip">${T('k.v.fr.' + b.frac)}</span>`)).join('')}
      <p class="small muted">${T('k.v.bhavaNote')}</p>`;
    } else if (cur === 'graha' || cur === 'jaimini') {
      body = `<h2>${VX[l][cur === 'graha' ? 'gH' : 'jH']}</h2><p class="small muted">${VX[l][cur === 'graha' ? 'gN' : 'jN']}</p><div id="vx"><p class="muted">${VX[l].loading}</p></div>`;
    } else if (cur === 'ashtaka') {
      const W = VX[l], av = Vichara.ashtakavarga(ch.grahas, ch.lagna.rashi), rows = Array.from({ length: 12 }, (_, i) => { const sg = (ch.lagna.rashi + i) % 12; return { h: i + 1, sg, v: av.sarva[sg] }; });
      const col = v => v > 30 ? '#8affd6' : v <= 25 ? '#ffd9a8' : 'inherit', hl = arr => arr.map(r => `${bnNum(r.h)} (${esc(Vic2.BH[l][r.h - 1])})`).join('; ');
      const best = rows.filter(r => r.v > 30).sort((a, b) => b.v - a.v), low = rows.filter(r => r.v <= 25);
      body = `<h2>${W.aH}</h2><p class="small muted">${W.aN}</p>
        ${best.length ? card(W.aBest, `<p style="margin:6px 0 0">${hl(best)}</p>`) : ''}${low.length ? card(W.aLow, `<p style="margin:6px 0 0;color:#ffd9a8">${hl(low)}</p>`) : ''}
        <div class="card"><table class="kt"><tr>${W.aCols.map(x => `<th>${x}</th>`).join('')}</tr>${rows.map(r => `<tr><td>${bnNum(r.h)}</td><td class="small">${esc(Vic2.BH[l][r.h - 1])}</td><td>${RN(r.sg)}</td><td style="color:${col(r.v)};font-weight:600">${bnNum(r.v)}</td></tr>`).join('')}</table>
        <p class="small muted">${W.aKey}</p><p class="small">${W.aTip}</p>${srcBox(['bj 9.1', 'bj 9.2', 'bphs 45.s6.47', 'bphs 45.s6.48'])}</div>`;
    } else if (cur === 'drishti') {
      const D = Vic2.drishti(ch), BEN = ['ju', 've', 'me', 'mo'];
      body = `<p class="small muted">${V.drN}</p><div class="card"><table class="kt"><tr><th>${V.house}</th><th>${V.topic}</th><th></th></tr>${D.map((ks, i) => `<tr><td>${nth(i + 1)}</td><td class="small">${esc(Vic2.BH[l][i])}</td><td>${ks.length ? ks.map(k => `<span${BEN.includes(k) ? ' style="color:#8affd6"' : ''}>${GN(k)}</span>`).join(', ') : V.none}</td></tr>`).join('')}</table>
        <p class="small muted"><span style="color:#8affd6">■</span> ${V.ben}</p>${srcBox(['bj 2.13', 'bj 1.15', 'bj 1.16'])}</div>`;
    } else if (cur === 'gochara') {
      body = `<h2>${V.gocH}</h2>${goodT.length ? goodT.map(x => { const G = Vic2.GOCH[x.k] && Vic2.GOCH[x.k][x.h];
        const vb = Vic2.vedha(TR, x.k), vline = vb === null ? '' : `<p class="small" style="margin:4px 0 0;color:${vb.length ? '#ffe7c0' : '#8affd6'}">${esc(vb.length ? V.vedhaYes.replace('{g}', vb.map(GN).join(', ')) : V.vedhaNo)}</p>`;
        return card(`${GN(x.k)} · ${esc(V.from.replace('{h}', RN(x.sign)))} · ${esc(V.hj.replace('{n}', bnNum(x.h)))}`, `<p style="margin:6px 0 0">${esc(G ? G[l] : V.rahuG)}</p>${vline}`, (G ? ['bs 103.4', 'bs 103.' + G.v] : [x.src]).concat(vb === null ? [] : ['gpd 4.11-21'])); }).join('') : `<p class="muted">${V.gocNone}</p>`}
        ${(() => { const Y = YG[l], badT = TR.filter(x => !x.good && x.k !== 'mo'); return badT.length ? `<h2>${Y.gCareH}</h2>` + badT.map(x => card(`${GN(x.k)} · ${esc(V.hj.replace('{n}', bnNum(x.h)))}`,
          `<p class="small" style="margin:6px 0 0;color:#ffd9a8">${esc(Y.gCare.replace(/\{g\}/g, GN(x.k)).replace('{n}', bnNum(x.h)).replace('{t}', Vic2.BH[l][x.h - 1]))}</p>${jcBtn(x.k)}`, [x.src])).join('') : ''; })()}
        <p class="small muted">${V.gocNote}</p>`;
    } else if (cur === 'dasha') {
      const md = ch.dasha.maha.find(m => m.start <= jd && jd < m.end), nexts = md ? Dasha5.subs(md).filter(a => a.start > jd).slice(0, 4) : [];
      body = `<h2>${T('k.v.dashaH')}</h2>${F.dasha.map(d => card(`${X[l].k.lv[d.lv === 'maha' ? 0 : 1]} · ${GN(d.k)}`, `<p class="small muted" style="margin:2px 0">${ymd(d.start)} → ${ymd(d.end)}</p><p style="margin:6px 0 0">${esc(d.text)}</p>`, d.src, d.good ? `<span class="chip on">${T('k.v.goodD')}</span>` : '')).join('')}
        ${nexts.length ? `<h2>${V.next}</h2><div class="card">${nexts.map(a => { const d = Phala.DASA[l][a.lord], good = [1, 3, 6, 10, 11].includes(c.H(a.lord));
          return `<div style="margin:8px 0"><b>${GN(a.lord)}</b> <span class="small muted">${ymd(a.start)} → ${ymd(a.end)}</span>${good ? ` <span class="chip on">${T('k.v.goodD')}</span>` : ''}${d ? `<br><span class="small">${esc(d)}</span>` : ''}</div>`; }).join('')}${srcBox(['bj 8.10'])}</div>` : ''}
        <div id="dbk"><p class="muted">${YG[l].load}</p></div><p class="small muted">${T('k.v.foot')}</p>`;
    } else if (cur === 'sud') {
      const su = ch.grahas.find(x => x.key === 'su'), el = ((mo.lon - su.lon) % 360 + 360) % 360;
      const SD = Vic2.sudarshana(ch, k => c.strength(k), el < 180), dot = v => v > 0 ? '<span style="color:#8affd6">●</span>' : v < 0 ? '<span class="muted">–</span>' : '○';
      const age = Math.max(0, Math.floor((jd - ch.jd) / 365.25)), yh = age % 12 + 1, yr = SD[yh - 1];
      const hl = arr => arr.map(r => `${bnNum(r.h)} (${esc(Vic2.BH[l][r.h - 1])})`).join('; ');
      const s3 = SD.filter(r => r.good === 3), s2 = SD.filter(r => r.good === 2);
      body = `<div class="card"><b>${V.sudH}</b><p style="margin:6px 0 0">${V.sudWhat}</p>${srcBox(['bphs 74.4-6', 'bphs 74.10-12', 'bphs 74.14', 'bphs 74.21', 'bphs 74.26'])}</div>
        ${card(`${V.sudYear.replace('{n}', bnNum(age + 1))}: ${bnNum(yh)}`, `<p class="small muted" style="margin:2px 0">${esc(Vic2.BH[l][yh - 1])}</p><p style="margin:6px 0 0">${yr.good >= 2 ? V.sudGood : V.sudMid}</p>`, ['bphs 74.21', 'bphs 74.26'], yr.good >= 2 ? `<span class="chip on">●</span>` : '')}
        ${s3.length ? card(V.sud3, `<p style="margin:6px 0 0">${hl(s3)}</p>`) : ''}${s2.length ? card(V.sud2, `<p style="margin:6px 0 0">${hl(s2)}</p>`) : ''}
        <h2>${V.sudT}</h2><div class="card"><table class="kt"><tr><th>${V.house}</th><th>${V.topic}</th>${V.rings.map(x => `<th class="small">${x}</th>`).join('')}</tr>
        ${SD.map(r => `<tr><td>${bnNum(r.h)}</td><td class="small">${esc(Vic2.BH[l][r.h - 1])}</td>${r.ring.map(v => `<td style="text-align:center">${dot(v)}</td>`).join('')}</tr>`).join('')}</table>
        <p class="small muted">${V.sudKey}</p></div>`;
    } else if (cur === 'granth') {
      body = `<h2>${V.grH}</h2><p class="small muted">${V.grN}</p><div id="granth"><p class="muted">${V.loading}</p></div>`;
    } else {
      const KD = Vic2.khanaDhana(ch);
      body = `${KD.length ? card(V.kbH, `<p style="margin:6px 0 0">${KD.map(x => esc(x.g.map(GN).join(', '))).join(' · ')} — ${esc(Granth.label(['wealth', 'gain'], l).join(', '))}</p>`, KD.map(x => 'kb 3.' + x.v)) : ''}${withPh.length ? withPh.map(y => card(esc(T('k.y.' + y.k)) + (y.who.length ? ` <span class="small muted">(${y.who.map(GN).join(', ')})</span>` : ''),
        `<p style="margin:6px 0 0">${esc(Vic2.YPH[y.k][l])}</p>${['sunapha', 'anapha', 'durudhara'].includes(y.k) ? `<p class="small muted" style="margin:6px 0 0">${V.with}: ${y.who.filter(k => Vic2.SUNPL[k]).map(k => `${GN(k)} — ${esc(Vic2.SUNPL[k][l])}`).join('; ')}</p>` : ''}`,
        Vic2.YPH[y.k].src.concat(['sunapha', 'anapha', 'durudhara'].includes(y.k) ? ['bj 13.7'].concat(y.who.includes('sa') ? ['bj 13.8'] : []) : []))).join('') : `<p class="muted">${V.yNone}</p>`}
        <p class="small muted">${V.yNote}</p><div id="ybk"><p class="muted">${YG[l].load}</p></div><h2>${VX[l].bH}</h2><p class="small muted">${VX[l].bN}</p><div id="brr"><p class="muted">${VX[l].loading}</p></div>`;
    }
    page(T('ck.kundali'), `${ktabs('vicara')}
      <div class="day"><b>${t('lagna')} ${RN(ch.lagna.rashi)} · ${t('janmaRashi')} ${RN(mo.rashi)}</b><br><span class="small">${NKN(mo.nak)}, ${t('pada')} ${bnNum(mo.pada)}</span></div>
      <div class="btns">${tabs.map((x, i) => `<a class="btn small${x === cur ? ' on' : ' ghost'}" data-rep="1" href="#/kundali/vicara/${x}">${V.tabs[i]}</a>`).join('')}</div>${body}`);
    wireSrc();
    if (cur === 'granth') {
      try { await loadGranth(); } catch (e) { return; }
      const box = view.querySelector('#granth'); if (!box) return;
      const hits = GranthEval.evaluate(ch, Rules.context(ch), jd), ORDB = ['sv', 'hs', 'sc', 'bm', 'brr', 'gj', 'jk'], S0 = A.sources ? A.sources() : null;
      const bname = b => { const tt = (window.SRC_BOOKS || {})[b]; const T0 = tt && tt.title; return T0 ? (l === 'bn' ? T0.bn : l === 'hi' ? T0.sa : (T0.en || Translit.toIAST(T0.sa))) : b; };
      box.innerHTML = hits.length ? ORDB.filter(b => hits.some(x => x.b === b)).map(b => `<div class="card"><b>${esc(bname(b))}</b><ul class="small" style="margin:6px 0 0;padding-left:18px">
        ${hits.filter(x => x.b === b).map(x => `<li>${x.cond ? `<b>${esc(condLabel(x.cond, l))}</b>: ` : ''}${esc(Granth.label(x.ids, l).join(' · '))}</li>`).join('')}</ul>
        ${srcBox([...new Set(hits.filter(x => x.b === b).flatMap(x => x.src))])}</div>`).join('') : `<p class="muted">${V.grNone}</p>`;
      wireSrc();
    }
    if (cur === 'yoga' || cur === 'dasha') {
      try { await loadJudge(); } catch (e) { return; }
      const key = JSON.stringify([rec.date, rec.place, rec.gender]);
      if (!SARC[key]) SARC[key] = Rules2.evaluate2(ch, Rules.evaluate(ch), { gender: rec.gender || 'm' });
      if (!SRUL[key]) SRUL[key] = Rules.evaluate(ch);
      const bx = view.querySelector(cur === 'yoga' ? '#ybk' : '#dbk');
      if (bx) { bx.innerHTML = cur === 'yoga' ? (yogaBooksHTML(SRUL[key], l) || '') : dashaBooksHTML(ch, SARC[key], l); wireSrc(); }
    }
    if (cur === 'yoga') {
      try { await loadGranth(); } catch (e) { return; }
      const box = view.querySelector('#brr'); if (!box) return;
      const hits = GranthEval.evaluate(ch, Rules.context(ch), jd).filter(x => x.b === 'brr' && x.ids.length);
      const groups = [...new Set(hits.map(x => x.cond ? condLabel(x.cond, l) : ''))];
      box.innerHTML = hits.length ? groups.map(gname => { const hs = hits.filter(x => (x.cond ? condLabel(x.cond, l) : '') === gname);
        return card(esc(gname || VX[l].bH), `<p style="margin:6px 0 0">${esc([...new Set(hs.flatMap(x => Granth.label(x.ids, l)))].join(' · '))}</p>`, [...new Set(hs.flatMap(x => x.src))]); }).join('') : `<p class="muted">${VX[l].none}</p>`;
      wireSrc();
    }
    if (cur === 'graha' || cur === 'jaimini') {
      try { await loadJudge(); } catch (e) { return; }
      const key = JSON.stringify([rec.date, rec.place, rec.gender]);
      if (!SARC[key]) { const r = Rules.evaluate(ch); SARC[key] = Rules2.evaluate2(ch, r, { gender: rec.gender || 'm' }); }
      const R2 = SARC[key], W = VX[l], box = view.querySelector('#vx'); if (!box) return;
      const NEGT = Granth.NEG, isNote = it => /হোরা ও রাশি বিপরীত|নিচে শ্লোকের অর্থ|দেখুন/.test(it.phala || '');
      const jbtn = k => `<a class="btn small" style="margin-top:6px" href="#/jc/${k}/108">${RUT[l].jc}</a>`;
      if (cur === 'graha') {
        box.innerHTML = R2.graha.map(gr => { const its = (gr.items || []).filter(it => !it.sensitive);
          const pos = [...new Set(its.flatMap(it => Granth.extract(it.phala || '')))], bad = its.some(it => !isNote(it) && NEGT.test(it.phala || ''));
          const bt = F.bhava.find(b => b.k === gr.k), st = c.strength(gr.k), sti = st === null || st === undefined ? -1 : st >= 0.5 ? 2 : st >= 0.25 ? 1 : 0;
          return card(`${GN(gr.k)} · ${esc(W.in.replace('{r}', RN(gr.sign)).replace('{n}', bnNum(gr.house)))}`,
            `<p class="small muted" style="margin:2px 0">${esc(Vic2.BH[l][gr.house - 1])}</p>${bt && bt.text ? `<p style="margin:6px 0 0">${esc(bt.text)}</p>` : ''}
            ${pos.length ? `<p class="small" style="margin:6px 0 0"><b>${W.gGood}:</b> ${esc(Granth.label(pos, l).join(' · '))}</p>` : ''}
            ${bad ? `<p class="small" style="margin:6px 0 0;color:#ffd9a8">${esc(W.gCare.replace('{g}', GN(gr.k)))}</p>${jbtn(gr.k)}` : ''}`,
            [...new Set(its.flatMap(it => it.src).concat(bt ? bt.src : []))], sti >= 0 ? `<span class="chip${sti === 2 ? ' on' : ''}">${W.st[sti]}</span>` : ''); }).join('');
      } else {
        const J = R2.jaimini, cl = J.karakas || [], ak = ch.grahas.find(x => x.key === J.AK);
        const sup = [...(J.karakamsha || []), ...(J.pada || []), ...(J.upapada || [])].filter(x => x.pol > 0 && !x.sensitive);
        const pos = [...new Set(sup.flatMap(x => Granth.extract(x.phala || '')))], raj = (J.raja || []).filter(x => x.pol > 0);
        const hard = [...(J.karakamsha || []), ...(J.pada || []), ...(J.upapada || [])].some(x => x.pol < 0 || (x.phala && !x.pol && NEGT.test(x.phala) && !/প্রচলিত|পাঠ|লগ্নেশ .* দূরে/.test(x.phala)));
        box.innerHTML = `<div class="card"><table class="kt">${cl.map((x, i) => `<tr><td class="small">${esc(W.jK[i] || x.name)}</td><td><b>${GN(x.k)}</b></td><td class="small">${bnNum(Math.floor(x.deg))}°</td></tr>`).join('')}</table>${srcBox(['bphs 11.2', 'bphs 11.3'])}</div>
          ${card(W.jP, `<table class="kt"><tr><td class="small">${W.jAK}</td><td>${ak ? RN(ak.vargas[9]) : ''}</td></tr><tr><td class="small">${W.jAL}</td><td>${J.padas && J.padas[0] ? RN(J.padas[0].pada) : ''}</td></tr><tr><td class="small">${W.jUL}</td><td>${J.UL !== undefined ? RN(J.UL) : ''}</td></tr></table>`, ['bphs 12.1', 'bphs 13.1', 'bphs 14.2'])}
          ${raj.length ? card(W.jRaj, `<p style="margin:6px 0 0">${bnNum(raj.length)} ✓</p>`, [...new Set(raj.flatMap(x => x.src))], '<span class="chip on">✓</span>') : ''}
          ${card(W.jG, `<p style="margin:6px 0 0">${pos.length ? esc(Granth.label(pos, l).join(' · ')) : W.none}</p>${hard ? `<p class="small" style="margin:6px 0 0;color:#ffd9a8">${esc(W.jCare.replace('{g}', GN(J.AK)))}</p>${jbtn(J.AK)}` : ''}`, [...new Set(sup.flatMap(x => x.src))])}`;
      }
      wireSrc();
    }
    if (cur === 'sum') {
      try { await loadJudge(); } catch (e) { return; }
      const key = JSON.stringify([rec.date, rec.place, rec.gender]);
      if (!SARC[key]) { const r = Rules.evaluate(ch); SARC[key] = Rules2.evaluate2(ch, r, { gender: rec.gender || 'm' }); }
      const box = view.querySelector('#areas'); if (!box) return;
      box.innerHTML = Sar.build(SARC[key], l, GN).map(a => `<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>${esc(a.name)}</b><span class="chip${a.on ? ' on' : ''}">${esc(a.chip)}</span></div>
        ${a.active ? `<p class="small" style="margin:4px 0;color:#ffe7c0">${esc(a.active)}</p>` : ''}
        ${a.lines.length ? `<ul class="small" style="margin:6px 0 0;padding-left:18px">${a.lines.map(x => `<li>${esc(x.text)}</li>`).join('')}</ul>` : ''}
        ${a.hint ? `<p class="small" style="margin:6px 0 0;color:#ffd9a8">${esc(a.hint)}</p>` : ''}
        ${srcBox([...new Set(a.lines.flatMap(x => x.src).concat(a.hsrc || []))])}</div>`).join('');
      wireSrc();
    }
  }
  routes.kundali = async (tab, sub) => {
    const rec = active(); if (!rec) { location.hash = '#/'; return; }
    page(T('ck.kundali'), `<p class="muted">${t('computing')}</p>`); await boot();
    if (tab === 'vicara') return vicara(rec, sub);
    const ch = chartOf(rec), c = Ctx.context(ch), g = k => ch.grahas.find(x => x.key === k), mo = g('mo'), su = g('su'), l = LANG(), jd = jdNow();
    const LR = Vichara.LORD, deg = x => bnNum(`${Math.floor(x)}°${pad(Math.floor((x % 1) * 60))}′`), off = TZ.offsetAt(rec.place.tz, Date.now());
    const c5 = Dasha5.chain(ch, jd), ymd = j => dateStr(j, off).split(',')[0];
    const yogas = Yoga.find(ch);
    const vl = Jyotish.VARGA_LIST; let vSel = store.get('varga', 1), cStyle = store.get('cstyle', 'east');
    const mahaHTML = ch.dasha.maha.map(m => `<details class="lv${m.start <= jd && jd < m.end ? ' now' : ''}"><summary><b>${GN(m.lord)}</b> · ${ymd(m.start)} → ${ymd(m.end)}</summary>
      ${Dasha5.subs(m).map(a => `<div class="small" style="padding-left:14px${a.start <= jd && jd < a.end ? ';color:#8affd6;font-weight:700' : ''}">${GN(a.lord)} · ${ymd(a.start)} → ${ymd(a.end)}</div>`).join('')}</details>`).join('');
    page(T('ck.kundali'), `${ktabs('chart')}<p class="small muted">${esc(rec.name)}</p>
      <h2>${T('k.chart')}</h2><div class="btns">${['east', 'north', 'south'].map(x => `<button class="btn small ghost${x === cStyle ? ' on' : ''}" data-st="${x}">${T('k.st.' + x)}</button>`).join('')}</div><div class="tabs">${vl.map(n => `<button class="btn small${n === vSel ? ' on' : ''}" data-v="${n}">D${bnNum(n)} ${esc(VARGA_N[l][n])}</button>`).join('')}</div>
      <div class="chart3d"><div class="plate" id="plate"></div></div>
      <div class="card"><h3>${t('basics')}</h3><dl class="kv">
        <dt>${t('lagna')}</dt><dd>${RN(ch.lagna.rashi)} ${deg(ch.lagna.lon % 30)} · ${t('lord')} ${GN(LR[ch.lagna.rashi])}</dd>
        <dt>${t('janmaRashi')}</dt><dd>${RN(mo.rashi)} · ${t('lord')} ${GN(LR[mo.rashi])}</dd>
        <dt>${t('nakshatra')}</dt><dd>${NKN(mo.nak)}, ${t('pada')} ${bnNum(mo.pada)} · ${t('nakLord')}: ${GN(mo.nakLord)}</dd>
        <dt>${t('sunRashi')}</dt><dd>${RN(su.rashi)} · ${t('lord')} ${GN(LR[su.rashi])}</dd>
        <dt>${t('chartDosha')}</dt><dd><a href="#/ayurveda">${Dosha.evaluate(ch).dosha.map(k => ({ vata: t('dv'), pitta: t('dp'), kapha: t('dk') })[k]).join('–')}</a></dd></dl></div>
      <div class="card"><h3>${t('grahas')}</h3><table class="kt"><tr><th></th><th>${t('gRashi')}</th><th>${t('gDeg')}</th><th>${t('gNak')}</th><th>${t('gHouse')}</th></tr>
        ${ORDER.map(k => { const x = g(k); return `<tr><td><b style="color:${GCOL[k]}">${GN(k)}</b>${x.vakri && !['ra', 'ke'].includes(k) ? ` <span class="small muted">(${t('vakri')})</span>` : ''}</td>
          <td>${RN(x.rashi)}</td><td>${deg(x.deg)}</td><td>${NKN(x.nak)}-${bnNum(x.pada)}</td><td>${bnNum(c.H(k))}</td></tr>`; }).join('')}</table><p class="small muted">${t('kNote')}</p></div>
      <h2>${T('k.yogas')}</h2><div class="card">${yogas.map(y => `<div style="margin:6px 0"><b>${esc(T('k.y.' + y.k))}</b>${y.who.length ? ` <span class="small muted">(${y.who.map(GN).join(', ')})</span>` : ''} ${srcBox(y.src)}</div>`).join('')}
        <p class="small muted">${T('k.yogaNote')}</p></div><div id="kyb"></div>
      <h2>${T('k.sud')}</h2><div class="chart3d"><div class="plate">${sudarshanaSVG(ch)}</div></div><p class="small muted">${T('k.sudNote')} <a href="#/kundali/vicara/sud">${VS[LANG()].sudH} →</a></p>
      ${janmaInfoHTML(ch)}
      ${bhavaCheckHTML(rec, ch)}
      <h2>${T('k.dasha')}</h2><div class="card dtree"><h3>${T('k.chain')}</h3>${c5.map((x, i) => `<div class="lv now"><span class="small muted">${X[LANG()].k.lv[i]}</span> · <b>${GN(x.lord)}</b> <span class="small">${ymd(x.start)} → ${ymd(x.end)}</span></div>`).join('')}</div>
      <div class="dtree">${mahaHTML}</div>
      <p class="btns"><a class="btn" href="#/ratna">${t('ratna')}</a><a class="btn" href="#/ayurveda">${t('ayurShort')}</a><a class="btn ghost" href="#/milan">${t('milan')}</a></p>${samudrikCard()}`);
    wireSrc();
    const plate = view.querySelector('#plate');
    const draw = () => { plate.innerHTML = chartSVG(cStyle, k => g(k).vargas[vSel], ch.lagna.vargas[vSel]);
      view.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', +b.dataset.v === vSel)); view.querySelectorAll('[data-st]').forEach(b => b.classList.toggle('on', b.dataset.st === cStyle)); };
    draw();
    view.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => { vSel = +b.dataset.v; store.set('varga', vSel); draw(); }));
    view.querySelectorAll('[data-st]').forEach(b => b.addEventListener('click', () => { cStyle = b.dataset.st; store.set('cstyle', cStyle); draw(); }));
    try { await loadJudge(); } catch (e) { return; }
    const kb = view.querySelector('#kyb'); if (!kb) return;
    const key = JSON.stringify([rec.date, rec.place, rec.gender]); if (!SRUL[key]) SRUL[key] = Rules.evaluate(ch);
    if (!SARC[key]) SARC[key] = Rules2.evaluate2(ch, SRUL[key], { gender: rec.gender || 'm' });
    kb.innerHTML = yogaBooksHTML(SRUL[key], l) + dashaBooksHTML(ch, SARC[key], l); wireSrc();
  };

  // ---------- muhūrta for a year ----------
  const KLIST = () => Muhurta.KARMAS_MC.map(([k]) => k);
  const kName = k => { const b = k.replace('@mc', ''); return X[LANG()].m.karma[b] || t('karma.' + b); };
  const memo = new Map();
  routes.muhurta = async (sel) => {
    const rec = active(); if (!rec) { location.hash = '#/'; return; }
    await boot();
    if (!sel) {
      page(T('m.title'), `<p class="small muted">${T('m.pick')}</p><div class="tl">${KLIST().map(k => `<a class="seg good" href="#/muhurta/${encodeURIComponent(k)}" style="text-decoration:none"><b>${esc(kName(k))}</b><span>›</span></a>`).join('')}</div>
        <p class="small muted">${T('m.note')}</p><p class="btns"><a class="btn ghost small" href="#/milan">${T('m.milan')}</a></p>`);
      return;
    }
    const key = decodeURIComponent(sel), b0 = key.replace('@mc', '');
    const ch = chartOf(rec), off = TZ.offsetAt(rec.place.tz, Date.now()), mo = ch.grahas.find(x => x.key === 'mo');
    const opt = { janmaRashi: mo.rashi, janmaNak: mo.nak, janmaLagna: ch.lagna.rashi };
    const day0 = Math.floor(jdNow() + off / 1440 - 0.5) + 0.5 - off / 1440, N = 365, mk = `${pkey(rec)}|${key}|${todayKey()}`;
    page(kName(key), `<div class="card"><div id="mst" class="small"></div><div class="bar"><i id="mpb" style="width:0"></i></div></div><div id="mres"></div>
      ${X[LANG()].m.extra[b0] ? `<p class="small muted">${esc(X[LANG()].m.extra[b0])}</p>` : ''}<p class="small muted">${T('m.note')}</p>`);
    const st = view.querySelector('#mst'), pb = view.querySelector('#mpb'), out = view.querySelector('#mres');
    const show = (found, done = true) => {
      if (done) { st.textContent = found.length ? T('m.found', { n: bnNum(new Set(found.map(w => dateStr(w.a, off))).size) }) : T('m.none'); pb.style.width = '100%'; }
      const byMonth = new Map();
      for (const w of found) { const d = A.localOf(w.a, off), m = `${d.getUTCFullYear()}-${d.getUTCMonth()}`; if (!byMonth.has(m)) byMonth.set(m, []); byMonth.get(m).push(w); }
      const MON = new Intl.DateTimeFormat({ bn: 'bn-IN', hi: 'hi-IN', en: 'en-IN' }[LANG()], { month: 'long', year: 'numeric', timeZone: 'UTC' });
      out.innerHTML = [...byMonth.values()].map(ws => `<h2>${esc(MON.format(A.localOf(ws[0].a, off)))}</h2>` + ws.map(w => `<div class="card win"><b>${dateStr(w.a, off)}</b><br>
        ${clock(w.a, off)} – ${clock(w.b, off)} <span class="small muted">· ${T('m.lagnas')}: ${w.lagnas.map(RN).join(', ')}</span></div>`).join('')).join('');
    };
    if (memo.has(mk)) { show(memo.get(mk)); return; }
    const cache = {}, found = []; let i = 0, alive = true; live.push(() => { alive = false; });
    const step = () => { if (!alive) return;
      const n0 = found.length, t0 = Date.now();
      // as many days as fit in ~60 ms, then let the screen breathe; windows appear as they are found
      while (i < N && Date.now() - t0 < 60) { found.push(...Muhurta.scanDay(ch, day0 + i, key, opt, cache).out.map(w => ({ a: w.a, b: w.b, lagnas: w.lagnas }))); i++; }
      st.textContent = T('m.computing', { d: bnNum(i), n: bnNum(N) }); pb.style.width = (i / N * 100) + '%';
      if (found.length > n0 && i < N) show(found, false);
      if (i < N) { setTimeout(step, 0); return; }
      memo.set(mk, found); show(found); };
    step();
  };

  // ---------- stotra: the list only ----------
  routes.stotra = (orig => async (n, mode) => {
    if (n) return orig(n, mode);
    await boot(); const idx = await getJSON('stotra/index.json'), s = sc(), col = x => s === 'iast' || LANG() === 'en' ? x.iast : s === 'bn' ? x.bn : x.deva;
    const list = k => idx.filter(x => x.kind === k).map(x => `<a class="seg good" href="#/stotra/${x.n}" style="text-decoration:none"><b>${esc(col(x.title))}</b><span class="small">${esc(t('verses', { n: bnNum(x.verses) }))}</span></a>`).join('');
    page(T('st.list'), `<h2>${T('st.nava')}</h2><div class="tl">${list('navagraha')}</div><h2>${t('stotraSahasra')}</h2><div class="tl">${list('sahasra')}</div><h2>${t('stotraAshta')}</h2><div class="tl">${list('ashtottara')}</div>`);
  })(routes.stotra);

  // ======================= v1.14 =======================
  const Y = {
    bn: {
      dev: { surya: 'সূর্যদেব', gauri: 'দেবী গৌরী', kumara: 'কার্তিকেয়', vishnu: 'শ্রীবিষ্ণু', shiva: 'শিব', bhavani: 'দেবী দুর্গা', hanuman: 'হনুমানজি', lakshmi: 'দেবী লক্ষ্মী', durga: 'দেবী দুর্গা', ganesha: 'শ্রীগণেশ' },
      ishtaT: 'ইষ্টদেবতা {d}-কে প্রণাম',
      ishtaHow: 'হাত-মুখ ধুয়ে পূর্ব বা উত্তর দিকে মুখ করে আসনে বা পরিষ্কার কাপড়ের ওপর শান্ত হয়ে বসুন। ইচ্ছা হলে একটি প্রদীপ বা ধূপ জ্বালুন। চোখ বুজে ধীরে তিনবার গভীর শ্বাস নিন, মনে মনে {d}-এর রূপ ভাবুন। তারপর ১১ বার জপ করুন: {m}। শেষে করজোড়ে মাথা নত করে প্রণাম করুন — চাইলে মেঝেতে মাথা ঠেকিয়ে পঞ্চাঙ্গ প্রণাম। আজকের দিনের জন্য কৃতজ্ঞতা জানান।',
      danaTo: { su: 'বাবা বা বাবার মতো কোনো বয়োজ্যেষ্ঠ পুরুষকে, অথবা সূর্য বা শিবমন্দিরে', mo: 'মা বা মায়ের মতো কোনো বয়স্কা মহিলাকে, অথবা শিব-পার্বতী বা দুর্গামন্দিরে', ma: 'ভাই বা কোনো পরিশ্রমী যুবককে, অথবা হনুমানমন্দিরে',
        me: 'কোনো ছাত্র-ছাত্রী বা শিশুকে, অথবা বিষ্ণুমন্দিরে', ju: 'শিক্ষক, পুরোহিত বা গুণী কোনো মানুষকে, অথবা শিব বা বিষ্ণুমন্দিরে', ve: 'কোনো মেয়ে বা মহিলাকে, অথবা লক্ষ্মী বা দেবীমন্দিরে',
        sa: 'শ্রমজীবী, বয়স্ক বা অভাবী কোনো মানুষকে, অথবা শনি বা হনুমানমন্দিরে', ra: 'অভাবী কোনো মানুষকে, অথবা দুর্গামন্দিরে', ke: 'কোনো সাধু, আশ্রম বা অনাথালয়ে, অথবা গণেশমন্দিরে' },
      danaHow: 'কাকে: {to}। কীভাবে: স্নানের পরে, ডান হাতে, বিনয়ের সঙ্গে দিন; দেওয়ার সময় মনে মনে একবার বলুন {m}। পরিমাণ সামর্থ্য অনুযায়ী; বিনিময়ে কিছু আশা করবেন না।',
      snanaT: 'স্নানের জল', snanaB: 'স্নানের অন্তত ৩০ মিনিট আগে একটি মাঝারি পাত্রে (ঘটি, বাটি বা ছোট বালতি) পরিষ্কার জলে {items} ভিজিয়ে রাখুন। স্নান শেষে সেই জল ছেঁকে নিয়ে মাথা থেকে ধীরে ঢালুন, মনে মনে বলুন {m}।',
      snanaCare: 'ত্বকে কোনো জিনিসে অস্বস্তি হলে সেটি বাদ দিন।',
      tilakT: 'তিলক', tilakB: '{base}; সঙ্গে {accent}।{top}', topW: ' চাইলে ওপরে দিন: {t}।',
      tilakHow: 'ঠাকুরকে নিবেদন করা চন্দন বা সিঁদুর থেকে নিয়ে, বসে, কপালে দুই ভুরুর মাঝখানের একটু ওপরে দিন।',
      navaFirst: 'ঘুম থেকে উঠে প্রথমে', navaB: 'মুখ-হাত ধুয়ে প্রথমে নবগ্রহ স্তোত্র পাঠ করুন বা শুনুন — তারপর দিনের অন্য কাজ।',
      gem: { title: 'রত্ন', how: 'কীভাবে পরবেন', finger: 'আঙুল', hand: 'পুরুষ সাধারণত ডান হাতে, মহিলা বাঁ হাতে (অঞ্চলভেদে ভিন্ন)।', metal: 'ধাতু', day: 'প্রথম ধারণ', dur: 'কতদিন',
        purify: 'ধারণের আগের রাতে আংটিটি কাঁচা দুধ ও গঙ্গাজল মেশানো জলে ডুবিয়ে রাখুন। সকালে স্নান করে পরিষ্কার জলে ধুয়ে নিন, প্রদীপ জ্বেলে {m} ১০৮ বার জপ করে আঙুলে পরুন।',
        alt: { mo: 'কেউ কেউ অনামিকায় পরেন।', ve: 'কেউ কেউ অনামিকায় পরেন।', ma: 'কেউ কেউ বুড়ো আঙুলে পরেন।' },
        care: 'রত্নে ফাটল বা দাগ ধরলে খুলে ফেলুন। রত্নের ফলের কোনো নিশ্চয়তা নেই; খাঁটি রত্ন পরীক্ষা করে কিনুন, সামর্থ্যের বাইরে খরচ করবেন না।' },
      until: { maha: '{g}-এর মহাদশা যতদিন চলবে — {d} পর্যন্ত। তারপর আবার দেখে নিন।', antara: '{g}-এর অন্তর্দশা যতদিন চলবে — {d} পর্যন্ত।', pratyantara: '{g}-এর প্রত্যন্তর্দশা যতদিন চলবে — {d} পর্যন্ত।',
        gochara: '{g} গোচরে যতদিন জন্মরাশি থেকে প্রতিকূল ঘরে — আনুমানিক {d} পর্যন্ত।', natal: 'এক বছর — {d} পর্যন্ত; তারপর কুণ্ডলী আবার দেখে নিন।' },
      mula: { title: 'শিকড় ধারণ', intro: 'আপনার কুণ্ডলী অনুযায়ী যে গ্রহগুলিকে সাহায্য করা দরকার, তাদের শিকড়।', none: 'আপনার কুণ্ডলীতে আলাদা করে শিকড় ধারণের দরকার দেখা যাচ্ছে না।',
        col: { red: 'লাল', white: 'সাদা', green: 'সবুজ', yellow: 'হলুদ', black: 'কালো', blue: 'নীল', grey: 'ধূসর' },
        how: 'আয়ুর্বেদের দোকান বা নির্ভরযোগ্য জায়গা থেকে খাঁটি শিকড় সংগ্রহ করুন। আগের রাতে কাঁচা দুধ ও গঙ্গাজল মেশানো জলে ধুয়ে রাখুন। {vara} সকালে স্নান করে শিকড়টি একটুকরো {col} কাপড়ে মুড়ে {col} সুতোয় বাঁধুন; বাঁধার সময় {m} ১০৮ বার জপ করুন। পুরুষ ডান বাহুতে, মহিলা বাঁ বাহুতে বাঁধুন, বা গলায় পরুন।',
        care: 'শিকড় ভিজে নষ্ট হলে বা সুতো ছিঁড়ে গেলে নতুন করে বাঁধুন। ত্বকে অস্বস্তি হলে খুলে ফেলুন। এটি চিকিৎসার বিকল্প নয়।' },
      ck: { mula: 'শিকড়', naam: 'নামকরণ' },
      top: { lang: 'ভাষা', prof: 'প্রোফাইল', set: 'সেটিংস' },
    },
    hi: {
      dev: { surya: 'सूर्यदेव', gauri: 'देवी गौरी', kumara: 'कार्तिकेय', vishnu: 'श्रीविष्णु', shiva: 'शिव', bhavani: 'देवी दुर्गा', hanuman: 'हनुमानजी', lakshmi: 'देवी लक्ष्मी', durga: 'देवी दुर्गा', ganesha: 'श्रीगणेश' },
      ishtaT: 'इष्टदेवता {d} को प्रणाम',
      ishtaHow: 'हाथ-मुँह धोकर पूर्व या उत्तर की ओर मुख करके आसन या साफ़ कपड़े पर शान्त होकर बैठें। चाहें तो दीपक या धूप जलाएँ। आँखें बन्द कर धीरे-धीरे तीन बार गहरी साँस लें, मन में {d} का रूप सोचें। फिर ११ बार जप करें: {m}। अन्त में हाथ जोड़कर सिर झुकाकर प्रणाम करें — चाहें तो धरती पर सिर टेककर पंचांग प्रणाम। आज के दिन के लिए कृतज्ञता व्यक्त करें।',
      danaTo: { su: 'पिता या पिता-तुल्य किसी बुज़ुर्ग पुरुष को, या सूर्य अथवा शिवमन्दिर में', mo: 'माता या माता-तुल्य किसी बुज़ुर्ग महिला को, या शिव-पार्वती अथवा दुर्गामन्दिर में', ma: 'भाई या किसी परिश्रमी युवक को, या हनुमानमन्दिर में',
        me: 'किसी विद्यार्थी या बच्चे को, या विष्णुमन्दिर में', ju: 'शिक्षक, पुरोहित या किसी गुणी व्यक्ति को, या शिव अथवा विष्णुमन्दिर में', ve: 'किसी बालिका या महिला को, या लक्ष्मी अथवा देवीमन्दिर में',
        sa: 'किसी श्रमिक, बुज़ुर्ग या ज़रूरतमन्द को, या शनि अथवा हनुमानमन्दिर में', ra: 'किसी ज़रूरतमन्द व्यक्ति को, या दुर्गामन्दिर में', ke: 'किसी साधु, आश्रम या अनाथालय में, या गणेशमन्दिर में' },
      danaHow: 'किसे: {to}। कैसे: स्नान के बाद, दाएँ हाथ से, विनम्रता से दें; देते समय मन में एक बार कहें {m}। मात्रा सामर्थ्य के अनुसार; बदले में कुछ न चाहें।',
      snanaT: 'स्नान का जल', snanaB: 'स्नान से कम से कम ३० मिनट पहले एक मध्यम पात्र (लोटा, कटोरा या छोटी बाल्टी) में साफ़ जल में {items} भिगो दें। स्नान के अन्त में वह जल छानकर सिर से धीरे-धीरे डालें, मन में कहें {m}।',
      snanaCare: 'किसी वस्तु से त्वचा पर असुविधा हो तो उसे छोड़ दें।',
      tilakT: 'तिलक', tilakB: '{base}; साथ में {accent}।{top}', topW: ' चाहें तो ऊपर लगाएँ: {t}।',
      tilakHow: 'देवता को अर्पित चन्दन या सिन्दूर से लेकर, बैठकर, माथे पर भौंहों के बीच थोड़ा ऊपर लगाएँ।',
      navaFirst: 'जागते ही सबसे पहले', navaB: 'हाथ-मुँह धोकर सबसे पहले नवग्रह स्तोत्र पढ़ें या सुनें — फिर दिन के अन्य कार्य।',
      gem: { title: 'रत्न', how: 'कैसे पहनें', finger: 'उँगली', hand: 'पुरुष प्रायः दाएँ हाथ में, महिला बाएँ हाथ में (क्षेत्र के अनुसार भिन्न)।', metal: 'धातु', day: 'पहली बार धारण', dur: 'कितने दिन',
        purify: 'धारण से पहले की रात अँगूठी को कच्चे दूध और गंगाजल मिले जल में डुबो दें। सुबह स्नान करके साफ़ जल से धो लें, दीपक जलाकर {m} १०८ बार जपकर उँगली में पहनें।',
        alt: { mo: 'कुछ लोग अनामिका में पहनते हैं।', ve: 'कुछ लोग अनामिका में पहनते हैं।', ma: 'कुछ लोग अँगूठे में पहनते हैं।' },
        care: 'रत्न में दरार या दाग़ आए तो उतार दें। रत्न के फल की कोई गारंटी नहीं; असली रत्न जाँचकर खरीदें, सामर्थ्य से बाहर ख़र्च न करें।' },
      until: { maha: '{g} की महादशा जब तक चले — {d} तक। फिर दोबारा देख लें।', antara: '{g} की अन्तर्दशा जब तक चले — {d} तक।', pratyantara: '{g} की प्रत्यन्तर्दशा जब तक चले — {d} तक।',
        gochara: '{g} गोचर में जब तक जन्मराशि से प्रतिकूल भाव में — लगभग {d} तक।', natal: 'एक वर्ष — {d} तक; फिर कुण्डली दोबारा देख लें।' },
      mula: { title: 'जड़ी धारण', intro: 'आपकी कुण्डली के अनुसार जिन ग्रहों को सहारा चाहिए, उनकी जड़ें।', none: 'आपकी कुण्डली में अलग से जड़ी धारण की आवश्यकता नहीं दिखती।',
        col: { red: 'लाल', white: 'सफ़ेद', green: 'हरे', yellow: 'पीले', black: 'काले', blue: 'नीले', grey: 'धूसर' },
        how: 'आयुर्वेदिक दुकान या भरोसेमन्द जगह से असली जड़ लें। पिछली रात कच्चे दूध और गंगाजल मिले जल में धो लें। {vara} सुबह स्नान करके जड़ को {col} कपड़े के टुकड़े में लपेटकर {col} धागे से बाँधें; बाँधते समय {m} १०८ बार जपें। पुरुष दाईं भुजा पर, महिला बाईं भुजा पर बाँधें, या गले में पहनें।',
        care: 'जड़ भीगकर ख़राब हो या धागा टूटे तो नए सिरे से बाँधें। त्वचा पर असुविधा हो तो उतार दें। यह चिकित्सा का विकल्प नहीं है।' },
      ck: { mula: 'जड़ी', naam: 'नामकरण' },
      top: { lang: 'भाषा', prof: 'प्रोफ़ाइल', set: 'सेटिंग्स' },
    },
    en: {
      dev: { surya: 'Sūrya', gauri: 'Goddess Gaurī', kumara: 'Kārttikeya', vishnu: 'Śrī Viṣṇu', shiva: 'Śiva', bhavani: 'Goddess Durgā', hanuman: 'Hanumān', lakshmi: 'Goddess Lakṣmī', durga: 'Goddess Durgā', ganesha: 'Śrī Gaṇeśa' },
      ishtaT: 'Bowing to your iṣṭa-devatā, {d}',
      ishtaHow: 'Wash hands and face, and sit calmly on a mat or a clean cloth facing east or north. Light a lamp or incense if you like. Close your eyes, take three slow deep breaths, and picture {d}. Then repeat 11 times: {m}. Finish with folded hands and bowed head — or touch the forehead to the floor. Give thanks for the day.',
      danaTo: { su: 'your father or an elderly man like a father, or at a Sūrya or Śiva temple', mo: 'your mother or an elderly woman like a mother, or at a Śiva-Pārvatī or Durgā temple', ma: 'a brother or a hard-working young man, or at a Hanumān temple',
        me: 'a student or a child, or at a Viṣṇu temple', ju: 'a teacher, a priest or a learned person, or at a Śiva or Viṣṇu temple', ve: 'a girl or a woman, or at a Lakṣmī or Devī temple',
        sa: 'a labourer, an elderly or needy person, or at a Śani or Hanumān temple', ra: 'someone in need, or at a Durgā temple', ke: 'a sādhu, an āśram or an orphanage, or at a Gaṇeśa temple' },
      danaHow: 'To whom: {to}. How: after bathing, with the right hand, humbly; as you give, say once in your mind {m}. As much as you can; expect nothing back.',
      snanaT: 'Bath water', snanaB: 'At least 30 minutes before bathing, soak {items} in a medium vessel (a lota, bowl or small bucket) of clean water. At the end of the bath, strain it and pour it slowly over the head, saying in your mind {m}.',
      snanaCare: 'Leave out anything that troubles your skin.',
      tilakT: 'Tilaka', tilakB: '{base}; then {accent}.{top}', topW: ' If you like, add on top: {t}.',
      tilakHow: 'Take the sandal or vermilion offered to the deity and, seated, apply it a little above the point between the brows.',
      navaFirst: 'First on waking', navaB: 'After washing, first recite or listen to the Navagraha stotra — then the rest of the day.',
      gem: { title: 'Gems', how: 'How to wear', finger: 'Finger', hand: 'Men usually on the right hand, women on the left (customs differ).', metal: 'Metal', day: 'First wearing', dur: 'How long',
        purify: 'The night before, steep the ring in water mixed with raw milk and Gaṅgā water. In the morning, after bathing, rinse it, light a lamp, repeat {m} 108 times, and put it on.',
        alt: { mo: 'Some wear it on the ring finger.', ve: 'Some wear it on the ring finger.', ma: 'Some wear it on the thumb.' },
        care: 'Take the gem off if it cracks or clouds. No result is promised; have the stone tested before buying and do not spend beyond your means.' },
      until: { maha: 'While the mahādaśā of {g} runs — until {d}. Then look again.', antara: 'While the antardaśā of {g} runs — until {d}.', pratyantara: 'While the pratyantardaśā of {g} runs — until {d}.',
        gochara: 'While {g} transits an unfavourable house from the birth sign — until about {d}.', natal: 'One year — until {d}; then look at the chart again.' },
      mula: { title: 'Wearing roots', intro: 'Roots for the grahas your chart asks you to support.', none: 'Your chart shows no particular need to wear a root.',
        col: { red: 'red', white: 'white', green: 'green', yellow: 'yellow', black: 'black', blue: 'blue', grey: 'grey' },
        how: 'Get a genuine root from an Āyurvedic shop or a trusted source. The night before, wash it in water mixed with raw milk and Gaṅgā water. On {vara} morning, after bathing, wrap it in a small piece of {col} cloth and tie it with {col} thread, repeating {m} 108 times. Men tie it on the right upper arm, women on the left — or wear it at the neck.',
        care: 'Tie a fresh one if the root gets wet and spoils or the thread breaks. Take it off if it troubles the skin. It is no substitute for medical care.' },
      ck: { mula: 'Roots', naam: 'Naming' },
      top: { lang: 'Language', prof: 'Profile', set: 'Settings' },
    } };
  for (const l of Object.keys(Y)) Object.assign(UI[l], { v19: Y[l] });
  const T9 = (k, v) => t('v19.' + k, v);
  // deity of the iṣṭa graha (jp 13.2), else of the mahādaśā lord, with a name-mantra for each
  const ISH = { su: 'surya', mo: 'gauri', ve: 'gauri', ma: 'kumara', me: 'vishnu', ju: 'shiva' };
  const BYLORD = { su: 'surya', mo: 'bhavani', ma: 'hanuman', me: 'vishnu', ju: 'shiva', ve: 'lakshmi', sa: 'hanuman', ra: 'durga', ke: 'ganesha' };
  const DEVM = { surya: 'ॐ सूर्याय नमः', gauri: 'ॐ गौर्यै नमः', kumara: 'ॐ स्कन्दाय नमः', vishnu: 'ॐ विष्णवे नमः', shiva: 'ॐ शिवाय नमः', bhavani: 'ॐ दुर्गायै नमः', hanuman: 'ॐ हनुमते नमः', lakshmi: 'ॐ महालक्ष्म्यै नमः', durga: 'ॐ दुर्गायै नमः', ganesha: 'ॐ गणेशाय नमः' };
  const ishtaOf = (ch, c5) => { const k = Sadhana.ishta(ch, A.R); return (k && ISH[k]) || BYLORD[(c5[0] || {}).lord] || 'vishnu'; };
  // bath: two easily soaked things from the graha's list in Bṛhaddaivajñarañjana 32 (in turn by day)
  const SNANA_EASY = { su: [6, 0, 2], mo: [2, 0, 3], ma: [3, 1, 0], me: [0, 2, 1], ju: [1, 3, 0], ve: [0, 1], sa: [0, 3, 1], ra: [2, 4], ke: [1, 3] };
  // tilaka: base by weekday (present-day custom), an accent by the colour worn, an optional topping
  const TBASE = { bn: ['রক্তচন্দন বা হরিচন্দনের তিলক', 'সাদা চন্দন বা ভস্মের তিলক', 'চামেলি তেলে মেশানো সিঁদুরের তিলক', 'হলুদ-কেশর মেশানো তিলক (বা শুকনো সিঁদুর)', 'হলুদ বা হলুদ চন্দনের তিলক', 'কুমকুম বা লাল চন্দনের তিলক (সাদা চন্দনও হয়)', 'ভস্ম (বিভূতি) বা লাল চন্দনের তিলক'],
    hi: ['रक्तचन्दन या हरिचन्दन का तिलक', 'सफ़ेद चन्दन या भस्म का तिलक', 'चमेली के तेल में मिले सिन्दूर का तिलक', 'हल्दी-केसर मिला तिलक (या सूखा सिन्दूर)', 'हल्दी या पीले चन्दन का तिलक', 'कुमकुम या लाल चन्दन का तिलक (सफ़ेद चन्दन भी)', 'भस्म (विभूति) या लाल चन्दन का तिलक'],
    en: ['Red sandal or hari-candana', 'White sandal or sacred ash', 'Vermilion mixed with a little jasmine oil', 'Turmeric with saffron (or dry vermilion)', 'Turmeric or yellow sandal', 'Kumkum or red sandal (white sandal also)', 'Sacred ash (vibhūti) or red sandal'] };
  const ACC = { bn: { su: 'মাঝখানে লাল চন্দনের একটি ফোঁটা দিন', mo: 'সাদা চন্দনের একটি সরু রেখা টানুন', ma: 'মাঝখানে সিঁদুরের ছোট ফোঁটা দিন', me: 'চন্দনের সঙ্গে একটু হলুদ মেশান', ju: 'মাঝখানে কেশর বা হলুদের ফোঁটা দিন', ve: 'সাদা চন্দনের ওপর কুমকুমের ছোট ফোঁটা দিন', sa: 'ভস্মের তিনটি আড়াআড়ি রেখা টানুন' },
    hi: { su: 'बीच में लाल चन्दन की एक बिन्दी लगाएँ', mo: 'सफ़ेद चन्दन की एक पतली रेखा खींचें', ma: 'बीच में सिन्दूर की छोटी बिन्दी लगाएँ', me: 'चन्दन में थोड़ी हल्दी मिलाएँ', ju: 'बीच में केसर या हल्दी की बिन्दी लगाएँ', ve: 'सफ़ेद चन्दन पर कुमकुम की छोटी बिन्दी लगाएँ', sa: 'भस्म की तीन आड़ी रेखाएँ खींचें' },
    en: { su: 'add a dot of red sandal in the middle', mo: 'draw one thin line of white sandal', ma: 'add a small dot of vermilion in the middle', me: 'mix a little turmeric into the sandal', ju: 'add a dot of saffron or turmeric in the middle', ve: 'put a small dot of kumkum on white sandal', sa: 'draw three horizontal lines of ash' } };
  const TOP = { bn: ['দুটি অক্ষত চাল', 'দই মেশানো অক্ষত চাল', '', '', 'কেশরের একটি আঁশ', 'দুটি অক্ষত চাল', ''], hi: ['दो अक्षत चावल', 'दही मिले अक्षत चावल', '', '', 'केसर का एक रेशा', 'दो अक्षत चावल', ''],
    en: ['two unbroken rice grains', 'rice grains mixed with curd', '', '', 'a strand of saffron', 'two unbroken rice grains', ''] };
  const COL_K = { su: 'su', mo: 'mo', ma: 'ma', me: 'me', ju: 'ju', ve: 've', sa: 'sa' };

  // ---- gems: whom, which finger, metal, first day, how to purify, how long (from the native's own daśā and transit) ----
  const FINGER = { bn: { ring: 'অনামিকা', little: 'কনিষ্ঠা', index: 'তর্জনী', middle: 'মধ্যমা' }, hi: { ring: 'अनामिका', little: 'कनिष्ठिका', index: 'तर्जनी', middle: 'मध्यमा' }, en: { ring: 'ring finger', little: 'little finger', index: 'index finger', middle: 'middle finger' } };
  const GENBN = { su: 'সূর্যের', mo: 'চন্দ্রের', ma: 'মঙ্গলের', me: 'বুধের', ju: 'বৃহস্পতির', ve: 'শুক্রের', sa: 'শনির', ra: 'রাহুর', ke: 'কেতুর' };
  const durText = (ch, jd, k, off) => { const u = Dharana.until(ch, jd, k); return T9('until.' + u.why, { g: GN(k), d: dateStr(u.end, off).split(',')[0] }).replace(GN(k) + '-এর', GENBN[k]); };
  routes.ratna = async () => {
    const rec = active(); if (!rec) { location.hash = '#/'; return; }
    page(T9('gem.title'), `<p class="muted">${t('computing')}</p>`); await boot();
    const ch = chartOf(rec), l = LANG(), jd = jdNow(), off = TZ.offsetAt(rec.place.tz, Date.now()), mine = Ratna.forNative(ch);
    const card = (k, full) => `<div class="card"><div style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:1.15rem">${esc(Ratna.GEM[l][k])}</b><span class="chip">${GN(k)}</span></div>
      <div class="small muted">${t('sub')}: ${esc(Ratna.SUB[l][k])}</div>
      <dl class="kv small" style="margin-top:8px"><dt>${T9('gem.finger')}</dt><dd>${FINGER[l][Ratna.CUSTOM.finger[k]]}${Y[l].gem.alt[k] ? ` <span class="muted">(${Y[l].gem.alt[k]})</span>` : ''}</dd>
        <dt>${T9('gem.metal')}</dt><dd>${t('metal.' + Ratna.CUSTOM.metal[k])}</dd><dt>${T9('gem.day')}</dt><dd>${VN(Ratna.CUSTOM.vara[k])}</dd>
        ${full ? `<dt>${T9('gem.dur')}</dt><dd>${esc(durText(ch, jd, k, off))}</dd>` : ''}</dl>
      ${full ? `<p class="small">${esc(T9('gem.purify', { m: scr(NAMA[k]) }))}</p>` : ''}</div>`;
    const days = Ratna.days(ch, jd, 60);
    page(T9('gem.title'), `<h2>${t('ratnaFor')}</h2>
      ${mine.length ? mine.map(x => card(x.k, true)).join('') : `<p class="small muted">${t('ratnaNone')}</p>`}
      <div class="small">${srcBox(Ratna.SRC.gem.concat(Ratna.SRC.sub))}</div>
      <div class="card small"><p>${T9('gem.hand')}</p><p><b>${T9('gem.care')}</b></p></div>
      <h2>${t('wearDays')}</h2><div class="card small">${days.slice(0, 12).map(x => `<div>${dateStr(x.jd, off)} · ${NKN(x.nak)}</div>`).join('') || '—'}${srcBox(Ratna.SRC.day)}</div>
      <h2>${t('ratnaAll')}</h2>${Ratna.ORDER.filter(k => !mine.some(x => x.k === k)).map(k => card(k, false)).join('')}`);
    wireSrc();
  };

  // ---- roots: for the grahas the chart asks to support ----
  routes.mula = () => { location.hash = '#/rudra'; };


  // ---- naming: the syllable of the birth nakṣatra-pāda (the avakahaḍā table); names from the kośas come next ----
  const AKS = ['चू चे चो ला', 'ली लू ले लो', 'अ इ उ ए', 'ओ वा वी वू', 'वे वो का की', 'कू घ ङ छ', 'के को हा ही', 'हू हे हो डा', 'डी डू डे डो', 'मा मी मू मे', 'मो टा टी टू', 'टे टो पा पी', 'पू ष ण ठ', 'पे पो रा री',
    'रू रे रो ता', 'ती तू ते तो', 'ना नी नू ने', 'नो या यी यू', 'ये यो भा भी', 'भू धा फा ढा', 'भे भो जा जी', 'खी खू खे खो', 'गा गी गू गे', 'गो सा सी सू', 'से सो दा दी', 'दू थ झ ञ', 'दे दो चा ची'].map(x => x.split(' '));
  const NM = { bn: { title: 'নামকরণ', yours: 'জন্মনক্ষত্র {n}, {p} পাদ — নামের আদ্যক্ষর', all: 'নক্ষত্র অনুযায়ী নামের আদ্যক্ষর', next: 'কোষগ্রন্থ থেকে ছেলে ও মেয়ের শাস্ত্রীয় নাম, অর্থসহ — পরের ধাপে যুক্ত হচ্ছে।', pada: 'পাদ' },
    hi: { title: 'नामकरण', yours: 'जन्मनक्षत्र {n}, {p} चरण — नाम का प्रथम अक्षर', all: 'नक्षत्र के अनुसार नाम के प्रथम अक्षर', next: 'कोश-ग्रन्थों से लड़के और लड़की के शास्त्रीय नाम, अर्थ सहित — अगले चरण में जुड़ रहे हैं।', pada: 'चरण' },
    en: { title: 'Naming', yours: 'Birth nakṣatra {n}, pāda {p} — first syllable of the name', all: 'First syllables by nakṣatra', next: 'Names for boys and girls from the Sanskrit lexicons, with meanings, are being added next.', pada: 'pāda' } };


  // ---- names from Śabdakalpadruma, Vācaspatyam and Monier-Williams (www/data/names.json, tools/names/build_names.py) ----
  const SLP = { a: 'अ', A: 'आ', i: 'इ', I: 'ई', u: 'उ', U: 'ऊ', f: 'ऋ', F: 'ॠ', x: 'ऌ', e: 'ए', E: 'ऐ', o: 'ओ', O: 'औ' };
  const SLPM = { a: '', A: 'ा', i: 'ि', I: 'ी', u: 'ु', U: 'ू', f: 'ृ', F: 'ॄ', x: 'ॢ', e: 'े', E: 'ै', o: 'ो', O: 'ौ' };
  const SLPC = { k: 'क', K: 'ख', g: 'ग', G: 'घ', N: 'ङ', c: 'च', C: 'छ', j: 'ज', J: 'झ', Y: 'ञ', w: 'ट', W: 'ठ', q: 'ड', Q: 'ढ', R: 'ण', t: 'त', T: 'थ', d: 'द', D: 'ध', n: 'न',
    p: 'प', P: 'फ', b: 'ब', B: 'भ', m: 'म', y: 'य', r: 'र', l: 'ल', v: 'व', S: 'श', z: 'ष', s: 'स', h: 'ह' };
  const slp2deva = w => { let o = '', prevC = false;
    for (const ch of w) {
      if (SLPC[ch]) { if (prevC) o += '्'; o += SLPC[ch]; prevC = true; }
      else if (SLP[ch] !== undefined) { o += prevC ? SLPM[ch] : SLP[ch]; prevC = false; }
      else if (ch === 'M') { o += 'ं'; prevC = false; } else if (ch === 'H') { o += 'ः'; prevC = false; } else if (ch === "'") { o += 'ऽ'; prevC = false; }
    }
    if (prevC) o += '्'; return o; };
  const NCL = {
    bn: { person: 'পুরাণ-মহাকাব্যে পাওয়া নাম', vishnu: 'বিষ্ণুর নাম', krishna: 'কৃষ্ণের নাম', rama: 'রামের নাম', shiva: 'শিবের নাম', surya: 'সূর্যের নাম', chandra: 'চন্দ্রের নাম', indra: 'ইন্দ্রের নাম', brahma: 'ব্রহ্মার নাম', ganesha: 'গণেশের নাম', kumara: 'কার্তিকেয়ের নাম', agni: 'অগ্নির নাম',
      lakshmi: 'লক্ষ্মীর নাম', parvati: 'পার্বতী/দুর্গার নাম', sarasvati: 'সরস্বতীর নাম', river: 'পবিত্র নদী', lotus: 'পদ্ম', flower: 'ফুল', gold: 'সোনা', jewel: 'রত্ন', light: 'দীপ্তি, আলো', wisdom: 'জ্ঞান, বুদ্ধি', fame: 'যশ, খ্যাতি', joy: 'আনন্দ',
      valour: 'বীরত্ব', sage: 'ঋষি, মুনি', virtue: 'সৎগুণ, মঙ্গল', ocean: 'সমুদ্র', mountain: 'পর্বত', earth: 'পৃথিবী', wind: 'বায়ু', dawn: 'ঊষা', lion: 'সিংহ', swan: 'হংস', star: 'নক্ষত্র, তারা' },
    hi: { person: 'पुराण-महाकाव्य में मिलने वाला नाम', vishnu: 'विष्णु का नाम', krishna: 'कृष्ण का नाम', rama: 'राम का नाम', shiva: 'शिव का नाम', surya: 'सूर्य का नाम', chandra: 'चन्द्र का नाम', indra: 'इन्द्र का नाम', brahma: 'ब्रह्मा का नाम', ganesha: 'गणेश का नाम', kumara: 'कार्तिकेय का नाम', agni: 'अग्नि का नाम',
      lakshmi: 'लक्ष्मी का नाम', parvati: 'पार्वती/दुर्गा का नाम', sarasvati: 'सरस्वती का नाम', river: 'पवित्र नदी', lotus: 'कमल', flower: 'फूल', gold: 'सोना', jewel: 'रत्न', light: 'दीप्ति, प्रकाश', wisdom: 'ज्ञान, बुद्धि', fame: 'यश, कीर्ति', joy: 'आनन्द',
      valour: 'वीरता', sage: 'ऋषि, मुनि', virtue: 'सद्गुण, मंगल', ocean: 'समुद्र', mountain: 'पर्वत', earth: 'पृथ्वी', wind: 'वायु', dawn: 'उषा', lion: 'सिंह', swan: 'हंस', star: 'नक्षत्र, तारा' },
    en: { person: 'a name found in the epics and Purāṇas', vishnu: 'a name of Viṣṇu', krishna: 'a name of Kṛṣṇa', rama: 'a name of Rāma', shiva: 'a name of Śiva', surya: 'a name of the Sun', chandra: 'a name of the Moon', indra: 'a name of Indra', brahma: 'a name of Brahmā', ganesha: 'a name of Gaṇeśa', kumara: 'a name of Kārttikeya', agni: 'a name of Agni',
      lakshmi: 'a name of Lakṣmī', parvati: 'a name of Pārvatī/Durgā', sarasvati: 'a name of Sarasvatī', river: 'a sacred river', lotus: 'lotus', flower: 'flower', gold: 'gold', jewel: 'jewel', light: 'radiance, light', wisdom: 'wisdom', fame: 'fame', joy: 'joy',
      valour: 'valour', sage: 'sage', virtue: 'virtue, auspiciousness', ocean: 'ocean', mountain: 'mountain', earth: 'the earth', wind: 'wind', dawn: 'dawn', lion: 'lion', swan: 'swan', star: 'star' } };
  const NMX = { bn: { boy: 'ছেলের নাম', girl: 'মেয়ের নাম', none: 'এই অক্ষরে কোষগ্রন্থে নাম পাওয়া যায়নি — একই নক্ষত্রের অন্য অক্ষরের নাম নিচে দেওয়া হল।', src: { skd: 'শব্দকল্পদ্রুম', vcp: 'বাচস্পত্যম্', mw: 'মোনিয়র-উইলিয়ামস' },
      lic: 'নামের তালিকা শব্দকল্পদ্রুম, বাচস্পত্যম্ ও মোনিয়র-উইলিয়ামস অভিধান থেকে (Cologne Digital Sanskrit Dictionaries, CC BY-SA 4.0)। নাম বাছাইয়ের আগে পরিবারের রীতি ও পুরোহিতের মত নিন।', pick: 'অন্য নক্ষত্রের নাম দেখতে সারণির সারিতে চাপুন।' },
    hi: { boy: 'लड़के के नाम', girl: 'लड़की के नाम', none: 'इस अक्षर से कोश-ग्रन्थों में नाम नहीं मिला — उसी नक्षत्र के अन्य अक्षरों के नाम नीचे दिए हैं।', src: { skd: 'शब्दकल्पद्रुम', vcp: 'वाचस्पत्यम्', mw: 'मोनियर-विलियम्स' },
      lic: 'नामों की सूची शब्दकल्पद्रुम, वाचस्पत्यम् और मोनियर-विलियम्स कोश से (Cologne Digital Sanskrit Dictionaries, CC BY-SA 4.0)। नाम चुनने से पहले परिवार की रीति और पुरोहित की राय लें।', pick: 'अन्य नक्षत्र के नाम देखने के लिए सारणी की पंक्ति दबाएँ।' },
    en: { boy: 'Boys\' names', girl: 'Girls\' names', none: 'No name with this syllable in the lexicons — names with the nakṣatra\'s other syllables are shown below.', src: { skd: 'Śabdakalpadruma', vcp: 'Vācaspatyam', mw: 'Monier-Williams' },
      lic: 'Names from Śabdakalpadruma, Vācaspatyam and Monier-Williams (Cologne Digital Sanskrit Dictionaries, CC BY-SA 4.0). Follow family custom and the priest\'s advice when choosing.', pick: 'Tap a row of the table to see another nakṣatra\'s names.' } };
  // naming a newborn: the child's own birth data (kept on this phone only) → nakṣatra-pāda syllable (avakahaḍā),
  // names from the two lexicons, the Gṛhyasūtra/Manu form of a name, and the day for the rite (mc 5.11)
  const NMY = {
    bn: { baby: 'নবজাতকের জন্মতথ্য', babyN: 'যে শিশুর নাম রাখবেন, তার জন্মের তারিখ, সময় ও স্থান দিন। তথ্য শুধু এই ফোনে থাকে।', date: 'জন্মের তারিখ', time: 'জন্মের সময়', place: 'জন্মস্থান খুঁজুন', boy: 'ছেলে', girl: 'মেয়ে', go: 'নাম দেখুন', clear: 'নতুন শিশু',
      res: 'শিশুর জন্মনক্ষত্র', first: 'নামের প্রথম অক্ষর', day: 'নামকরণের দিন', dayN: 'জন্মের পর একাদশ বা দ্বাদশ দিনে, পর্ব ও রিক্তা তিথি বাদে, মৃদু-ধ্রুব-ক্ষিপ্র-চর নক্ষত্রে।', dayW: 'শিশুর কুণ্ডলী ধরে শুদ্ধ সময়', dayNone: 'এই দুদিনে শুদ্ধ সময় মেলেনি — পরের শুভ দিনগুলি:', calc: 'গণনা চলছে…',
      rules: 'শাস্ত্রে নামের লক্ষণ', rb: 'ছেলের নাম: দুই বা চার অক্ষরের, শুরুতে ঘোষবর্ণ (গ, ঘ, জ, ঝ, ড, ঢ, দ, ধ, ব, ভ, ম, ন, য, র, ল, ব, হ), মাঝে অন্তঃস্থ বর্ণ (য, র, ল, ব), শেষে দীর্ঘস্বর বা বিসর্গ।', rg: 'মেয়ের নাম: বিজোড় সংখ্যক অক্ষর, শেষে আ-কার; উচ্চারণে সহজ, কোমল, স্পষ্ট অর্থের, মনোরম, মঙ্গলময়, দীর্ঘস্বরে শেষ, আশীর্বাদের ভাব আছে এমন।', rn: 'নক্ষত্রপাদের অক্ষর দিয়ে নাম শুরু করার রীতি আর এই লক্ষণগুলি দুটোই মেলানো ভালো।',
      fit: 'গৃহ্যসূত্রের লক্ষণ মেলে', table: 'সব নক্ষত্রের অক্ষর', browse: 'অন্য নক্ষত্রের নাম দেখতে সারির ওপর চাপুন।', need: 'আগে শিশুর জন্মতথ্য দিন, অথবা নিচের সারণি থেকে নক্ষত্র বেছে নিন।' },
    hi: { baby: 'नवजात की जन्म-जानकारी', babyN: 'जिस शिशु का नाम रखना है, उसकी जन्म-तिथि, समय और स्थान दें। जानकारी केवल इस फ़ोन में रहती है।', date: 'जन्म-तिथि', time: 'जन्म-समय', place: 'जन्मस्थान खोजें', boy: 'लड़का', girl: 'लड़की', go: 'नाम देखें', clear: 'नया शिशु',
      res: 'शिशु का जन्मनक्षत्र', first: 'नाम का पहला अक्षर', day: 'नामकरण का दिन', dayN: 'जन्म के बाद ग्यारहवें या बारहवें दिन, पर्व और रिक्ता तिथि छोड़कर, मृदु-ध्रुव-क्षिप्र-चर नक्षत्र में।', dayW: 'शिशु की कुण्डली के अनुसार शुद्ध समय', dayNone: 'इन दो दिनों में शुद्ध समय नहीं मिला — आगे के शुभ दिन:', calc: 'गणना हो रही है…',
      rules: 'शास्त्र में नाम के लक्षण', rb: 'लड़के का नाम: दो या चार अक्षरों का, आरम्भ में घोष वर्ण (ग, घ, ज, झ, ड, ढ, द, ध, ब, भ, म, न, य, र, ल, व, ह), बीच में अन्तःस्थ (य, र, ल, व), अन्त में दीर्घ स्वर या विसर्ग।', rg: 'लड़की का नाम: विषम अक्षर, अन्त में आकार; बोलने में सरल, कोमल, स्पष्ट अर्थ वाला, मनोहर, मंगलमय, दीर्घ स्वर में अन्त, आशीर्वाद का भाव लिए।', rn: 'नक्षत्र-पाद के अक्षर से नाम आरम्भ करने की रीति और ये लक्षण — दोनों मिलाना अच्छा है।',
      fit: 'गृह्यसूत्र के लक्षण मिलते हैं', table: 'सब नक्षत्रों के अक्षर', browse: 'अन्य नक्षत्र के नाम देखने के लिए पंक्ति दबाएँ।', need: 'पहले शिशु की जन्म-जानकारी दें, या नीचे की सारणी से नक्षत्र चुनें।' },
    en: { baby: 'The newborn\'s birth data', babyN: 'Enter the date, time and place of birth of the child to be named. The data stays on this phone.', date: 'Date of birth', time: 'Time of birth', place: 'Find the place of birth', boy: 'Boy', girl: 'Girl', go: 'Show names', clear: 'Another child',
      res: 'The child\'s birth nakṣatra', first: 'First syllable of the name', day: 'Day for the naming', dayN: 'On the eleventh or twelfth day after birth, avoiding parva and riktā tithis, in a mṛdu, dhruva, kṣipra or cara nakṣatra.', dayW: 'Clear times by the child\'s chart', dayNone: 'No clear time on those two days — the next good days:', calc: 'Calculating…',
      rules: 'What the śāstra asks of a name', rb: 'A boy\'s name: two or four syllables, beginning with a voiced consonant (g, gh, j, jh, ḍ, ḍh, d, dh, b, bh, m, n, y, r, l, v, h), with a semivowel (y, r, l, v) in it, ending in a long vowel or visarga.', rg: 'A girl\'s name: an odd number of syllables ending in -ā; easy to say, gentle, clear in meaning, pleasing, auspicious, ending in a long vowel and carrying a blessing.', rn: 'It is good to join both: the nakṣatra-pāda syllable at the start, and these marks.',
      fit: 'Meets the Gṛhyasūtra marks', table: 'Syllables of all nakṣatras', browse: 'Tap a row to see that nakṣatra\'s names.', need: 'Enter the child\'s birth data first, or pick a nakṣatra from the table below.' } };
  const VOW = /[aAiIuUfFxeEoO]/g, LONG = /[AIUfFeEoO]$/;
  const sylCount = w => (w.match(VOW) || []).length;
  // nominative of a stem from the lexicon, enough to see its last sound
  const nomEnd = (w, g) => g === 'm' ? (/[aiu]$/.test(w) ? 'H' : /an$/.test(w) ? 'A' : /in$/.test(w) ? 'I' : w.slice(-1)) : w.slice(-1);
  const fitsGS = (w, g) => {
    const n = sylCount(w), e = nomEnd(w, g);
    if (g === 'm') return (n === 2 || n === 4) && /^[gGjJqQdDbBmnNYRyrlvh]/.test(w) && /[yrlv]/.test(w.slice(1)) && (e === 'H' || LONG.test(e));
    return n % 2 === 1 && /A$/.test(w);
  };
  // v1.22: the naming screen, rebuilt — the child's data folds away once given; the result comes first; names can be
  // filtered (śāstra marks, short), searched and starred; syllables the lexicons lack fall back to the nearest sound;
  // the naming day is looked for in daylight only.
  const NX = {
    bn: { intro: 'নবজাতকের জন্মের তারিখ, সময় ও স্থান দিলে জন্মনক্ষত্রের পাদ অনুযায়ী নামের প্রথম অক্ষর, সেই অক্ষরে শাস্ত্রীয় নাম আর নামকরণের শুভ দিন দেখাবে।', child: 'শিশু', change: 'তথ্য বদলান', fav: 'বাছাই করা নাম', favNone: 'নামের পাশের ☆ চাপলে এখানে জমা থাকবে।', fit: 'শাস্ত্রীয় লক্ষণ মেলে এমন', short: 'ছোট নাম (২–৩ অক্ষর)', q: 'এই তালিকায় খুঁজুন…', other: 'একই নক্ষত্রের অন্য অক্ষর', near: 'এই অক্ষরে কোষগ্রন্থে নাম কম — কাছাকাছি উচ্চারণের অক্ষর থেকেও নাম দেখানো হল।', count: '{n}টি নাম', none: 'এই বাছাইয়ে কোনো নাম নেই — ফিল্টার সরিয়ে দেখুন।', copy: 'কপি', copied: 'কপি হয়েছে', more: 'আরও দেখুন', dayOnly: 'দিনের আলোয় (সূর্যোদয় থেকে সূর্যাস্ত) শুদ্ধ সময়।', tools: 'আরও' },
    hi: { intro: 'नवजात की जन्म-तिथि, समय और स्थान देने पर जन्मनक्षत्र के चरण से नाम का पहला अक्षर, उस अक्षर के शास्त्रीय नाम और नामकरण का शुभ दिन दिखेगा।', child: 'शिशु', change: 'जानकारी बदलें', fav: 'चुने हुए नाम', favNone: 'नाम के पास ☆ दबाने पर यहाँ जमा होंगे।', fit: 'शास्त्रीय लक्षण वाले', short: 'छोटे नाम (२–३ अक्षर)', q: 'इस सूची में खोजें…', other: 'उसी नक्षत्र के अन्य अक्षर', near: 'इस अक्षर से कोश में नाम कम हैं — निकट उच्चारण वाले अक्षरों के नाम भी दिखाए गए।', count: '{n} नाम', none: 'इस चुनाव में कोई नाम नहीं — फ़िल्टर हटाकर देखें।', copy: 'कॉपी', copied: 'कॉपी हुआ', more: 'और देखें', dayOnly: 'दिन के उजाले में (सूर्योदय से सूर्यास्त) शुद्ध समय।', tools: 'और' },
    en: { intro: 'Give the newborn\'s date, time and place of birth to see the first syllable by the birth nakṣatra-pāda, Sanskrit names with that syllable, and good days for the naming.', child: 'Child', change: 'Change details', fav: 'Chosen names', favNone: 'Tap ☆ beside a name to keep it here.', fit: 'Meets the śāstra marks', short: 'Short (2–3 syllables)', q: 'Search this list…', other: 'Other syllables of this nakṣatra', near: 'Few names begin with this syllable in the lexicons — names with the nearest sounds are shown too.', count: '{n} names', none: 'No name with these filters — clear a filter.', copy: 'Copy', copied: 'Copied', more: 'Show more', dayOnly: 'Clear times in daylight (sunrise to sunset).', tools: 'More' } };
  // nearest sounds for a syllable the lexicons hardly have: long/short vowel, retroflex → dental, ṅ/ñ/ṇ → n; in Bengali য is said "j"
  const nearOf = (s, l) => { const out = new Set(), v = s.slice(1), c = s[0];
    const sw = { I: 'i', i: 'I', U: 'u', u: 'U' }; if (sw[v]) out.add(c + sw[v]);
    const cm = { q: 'd', Q: 'D', w: 't', W: 'T', R: 'n', N: 'n', Y: 'n', J: 'j' }; if (cm[c]) { out.add(cm[c] + v); if (sw[v]) out.add(cm[c] + sw[v]); }
    if (c === 'y' && l === 'bn') { out.add('j' + v); if (sw[v]) out.add('j' + sw[v]); }
    if (s === 'Na' || s === 'Ya' || s === 'Ra') out.add('na');
    return [...out]; };
  routes.naam = async (nk, si, gen) => {
    await boot(); const l = LANG(), N = NM[l], Z = NMX[l], W = NMY[l], X2 = NX[l];
    const NJ = await getJSON('data/names.json'), DB = NJ.names, ALLN = NJ.all || {}, baby = store.get('baby', null);
    const NB = { bn: { h: 'সব নাম — অক্ষর অনুযায়ী', n: 'জন্মাক্ষর ছাড়াও কোষগ্রন্থের সব নাম এখানে; অক্ষর বেছে নিন বা খুঁজুন।', q: 'নাম খুঁজুন…', more: 'আরও দেখুন', cnt: '{n}টি নাম' }, hi: { h: 'सभी नाम — अक्षर के अनुसार', n: 'जन्माक्षर के अलावा कोश-ग्रन्थों के सभी नाम यहाँ; अक्षर चुनें या खोजें।', q: 'नाम खोजें…', more: 'और देखें', cnt: '{n} नाम' }, en: { h: 'All names — by letter', n: 'Every name from the lexicons, beyond the birth syllable; pick a letter or search.', q: 'Search names…', more: 'Show more', cnt: '{n} names' } }[l];
    let bch = null, bmo = null; if (baby) { bch = chartOf(baby); bmo = bch.grahas.find(x => x.key === 'mo'); }
    const fromBaby = nk === undefined && bmo;
    const n0 = nk !== undefined ? +nk : bmo ? bmo.nak : null, s0 = si !== undefined ? +si : bmo ? bmo.pada - 1 : 0;
    const g0 = gen ? (gen === 'f' ? 'f' : 'm') : baby ? baby.gender : 'm';
    const s1 = x => l === 'en' ? Translit.toIAST(x) : l === 'bn' ? Translit.render(x, 'bn') : x;
    const SLPA = 'cU ce co lA|lI lU le lo|a i u e|o vA vI vU|ve vo kA kI|kU Ga Na Ca|ke ko hA hI|hU he ho qA|qI qU qe qo|mA mI mU me|mo wA wI wU|we wo pA pI|pU za Ra Wa|pe po rA rI|rU re ro tA|tI tU te to|nA nI nU ne|no yA yI yU|ye yo BA BI|BU DA PA QA|Be Bo jA jI|KI KU Ke Ko|gA gI gU ge|go sA sI sU|se so dA dI|dU Ta Ja Ya|de do cA cI'.split('|').map(x => x.split(' '));
    const pad2 = x => String(x).padStart(2, '0');
    const favAll = store.get('naamFav', []), isFav = (w, g) => store.get('naamFav', []).some(f => f[0] === w && f[1] === g);
    // the names for the chosen syllable, then the nearest sounds when the lexicons have few
    let list = [], near = false;
    if (n0 !== null) {
      const syl = SLPA[n0][s0], own = ((DB[syl] || {})[g0] || []).map(r => ({ r, syl }));
      list = own;
      if (own.length < 6) { const add = nearOf(syl, l).flatMap(x => ((DB[x] || {})[g0] || []).map(r => ({ r, syl: x })));
        if (add.length) { near = true; list = own.concat(add.filter(a => !own.some(o => o.r[0] === a.r[0]))); } }
      if (!list.length) { near = true; list = SLPA[n0].flatMap(x => ((DB[x] || {})[g0] || []).map(r => ({ r, syl: x }))); }
    }
    list = list.map(x => ({ ...x, fit: fitsGS(x.r[0], g0), n: sylCount(x.r[0]) })).sort((a, b) => b.fit - a.fit || a.n - b.n);
    const nameRow = (w, cls, gl, src, fit) => { const d = slp2deva(w), shown = s1(d), fv = isFav(w, g0);
      return `<div class="seg good nm" data-w="${esc(w)}"><span><b style="font-size:1.2rem">${esc(shown)}</b> <span class="small muted">${l === 'en' ? '' : esc(Translit.toIAST(d))}</span>${fit ? ` <span class="chip on" style="white-space:nowrap">${W.fit}</span>` : ''}<br>
        <span class="small">${esc(cls.map(c => NCL[l][c] || '').filter(Boolean).join('; '))}</span>${gl && gl.length ? `<br><span class="small muted">${esc(gl.map(g => s1(slp2deva(g))).join(' · '))}</span>` : ''}</span>
        <span class="nmact"><button type="button" class="star${fv ? ' on' : ''}" data-fav="${esc(w)}" aria-label="★">${fv ? '★' : '☆'}</button><span class="small muted">${src.map(x => Z.src[x]).join(', ')}</span></span></div>`; };
    const dt = baby ? `${bnNum(`${baby.date.d}-${baby.date.m}-${baby.date.y}`)}, ${A.hm12(baby.date.h, baby.date.mi)} · ${esc(baby.place.name)}` : '';
    const form = `<form class="form" id="bf">
      <div class="gtog">${[['m', W.boy], ['f', W.girl]].map(([g, n]) => `<label class="gbtn"><input type="radio" name="gender" value="${g}" required ${baby && baby.gender === g ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>
      <div class="row"><label>${W.date} <input type="date" name="date" required value="${baby ? `${baby.date.y}-${pad2(baby.date.m)}-${pad2(baby.date.d)}` : ''}"></label>
        <label>${W.time} <input type="time" name="time" required value="${baby ? `${pad2(baby.date.h)}:${pad2(baby.date.mi)}` : ''}"></label></div>
      <label>${W.place} <input name="q" autocomplete="off" placeholder="${esc(t('placeEg'))}" value="${baby ? esc(baby.place.name) : ''}"></label><div id="bhits" class="hits"></div>
      <input type="hidden" name="lat" value="${baby ? baby.place.lat : ''}"><input type="hidden" name="lon" value="${baby ? baby.place.lon : ''}"><input type="hidden" name="tz" value="${baby ? esc(baby.place.tz) : ''}">
      <p class="small muted" id="berr" hidden>${W.need}</p><button class="btn">${W.go}</button></form>`;
    const top = baby ? `<details class="card babyc"><summary><b>${X2.child}: ${baby.gender === 'f' ? W.girl : W.boy}</b> · <span class="small">${dt}</span> <span class="small muted">— ${X2.change}</span></summary>${form}
        <p class="btns"><button type="button" class="btn small ghost" id="bclear">${W.clear}</button></p></details>`
      : `<div class="card"><b>${W.baby}</b><p class="small muted">${X2.intro}</p>${form}<p class="small muted">${W.babyN}</p></div>`;
    const hero = n0 !== null ? `<div class="day nhero">${fromBaby ? `<div class="small">${W.res}: <b>${NKN(bmo.nak)}</b>, ${t('pada')} ${bnNum(bmo.pada)} · ${t('janmaRashi')} ${RN(bmo.rashi)}</div>` : `<div class="small"><b>${NKN(n0)}</b></div>`}
        <div class="small muted">${W.first}</div><div class="mantra bigsyl">${esc(s1(AKS[n0][s0]))}</div>
        <div class="small muted">${X2.other}</div><div class="btns" style="margin:6px 0 0">${AKS[n0].map((x, i) => `<a class="btn small${i === s0 ? ' on' : ' ghost'}" data-rep href="#/naam/${n0}/${i}/${g0}">${esc(s1(x))}</a>`).join('')}</div></div>` : '';
    const favs = favAll.filter(f => f[1] === g0);
    page(N.title, `${top}${hero}
      ${n0 !== null ? `<div class="btns"><a class="btn small${g0 === 'm' ? ' on' : ' ghost'}" data-rep href="#/naam/${n0}/${s0}/m">${Z.boy}</a><a class="btn small${g0 === 'f' ? ' on' : ' ghost'}" data-rep href="#/naam/${n0}/${s0}/f">${Z.girl}</a></div>
        <div class="card favs"><b>★ ${X2.fav}</b><div id="favl" class="small">${favs.length ? favs.map(f => `<span class="chip on favchip" data-unfav="${esc(f[0])}">${esc(s1(slp2deva(f[0])))} ✕</span>`).join(' ') : `<span class="muted">${X2.favNone}</span>`}</div></div>
        ${fromBaby ? `<div class="card"><b>${W.day}</b><p class="small" style="margin:6px 0">${W.dayN} ${X2.dayOnly} ${srcBox(['mc 5.11'])}</p><div id="nday" class="small muted">${W.calc}</div></div>` : ''}
        <div class="card"><div class="btns" style="justify-content:flex-start;margin:0 0 8px"><button type="button" class="btn small ghost" id="ffit">${X2.fit}</button><button type="button" class="btn small ghost" id="fshort">${X2.short}</button></div>
          <input id="lq" placeholder="${X2.q}" autocomplete="off">${near ? `<p class="small muted">${X2.near}</p>` : ''}<p class="small muted" id="lcnt"></p><div class="tl" id="lnames"></div><p class="btns"><button type="button" class="btn small ghost" id="lmore" hidden>${X2.more}</button></p>
          <p class="small muted">${Z.lic}</p></div>` : `<p class="muted">${W.need}</p>`}
      <details class="card"><summary><b>${W.rules}</b></summary><p class="small" style="margin:6px 0">${W.rb} ${srcBox(['pgs 1.17.2'])}</p><p class="small" style="margin:6px 0">${W.rg} ${srcBox(['pgs 1.17.3', 'manu 2.33'])}</p><p class="small muted">${W.rn}</p></details>
      <details class="card"><summary><b>${W.table}</b></summary><p class="small muted">${W.browse}</p><table class="kt">${AKS.map((a, i) => `<tr data-nk="${i}" style="cursor:pointer${i === n0 ? ';color:#ffe7c0;font-weight:700' : ''}"><td>${NKN(i)}</td>${a.map(x => `<td>${esc(s1(x))}</td>`).join('')}</tr>`).join('')}</table></details>`);
    // the list with its filters
    if (n0 !== null) {
      let fFit = false, fShort = false, shownN = 0, rows = [];
      const out = view.querySelector('#lnames'), cnt = view.querySelector('#lcnt'), more = view.querySelector('#lmore'), q = view.querySelector('#lq');
      const norm0 = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const draw = reset => { if (reset) { shownN = 0; out.innerHTML = ''; } const next = rows.slice(shownN, shownN + 60); shownN += next.length;
        out.insertAdjacentHTML('beforeend', next.map(x => nameRow(x.r[0], x.r[1], x.r[2], x.r[3], x.fit)).join('')); more.style.display = shownN >= rows.length ? 'none' : '';
        cnt.textContent = rows.length ? X2.count.replace('{n}', bnNum(rows.length)) : X2.none; };
      const pick = () => { const v = norm0(q.value.trim());
        rows = list.filter(x => (!fFit || x.fit) && (!fShort || x.n <= 3) && (!v || norm0(Translit.toIAST(slp2deva(x.r[0]))).includes(v) || s1(slp2deva(x.r[0])).includes(q.value.trim())));
        view.querySelector('#ffit').classList.toggle('ghost', !fFit); view.querySelector('#fshort').classList.toggle('ghost', !fShort); draw(true); };
      view.querySelector('#ffit').addEventListener('click', () => { fFit = !fFit; pick(); });
      view.querySelector('#fshort').addEventListener('click', () => { fShort = !fShort; pick(); });
      let qt; q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(pick, 200); }); more.addEventListener('click', () => draw(false)); pick();
      const redrawFav = () => { const fv = store.get('naamFav', []).filter(f => f[1] === g0); view.querySelector('#favl').innerHTML = fv.length ? fv.map(f => `<span class="chip on favchip" data-unfav="${esc(f[0])}">${esc(s1(slp2deva(f[0])))} ✕</span>`).join(' ') : `<span class="muted">${X2.favNone}</span>`; };
      const toggleFav = w => { const a = store.get('naamFav', []), i = a.findIndex(f => f[0] === w && f[1] === g0); if (i >= 0) a.splice(i, 1); else a.push([w, g0]); store.set('naamFav', a);
        view.querySelectorAll(`[data-fav="${CSS.escape(w)}"]`).forEach(b => { const on = i < 0; b.classList.toggle('on', on); b.textContent = on ? '★' : '☆'; }); redrawFav(); };
      view.addEventListener('click', e => { const b = e.target.closest('[data-fav]'); if (b) { toggleFav(b.dataset.fav); return; } const u = e.target.closest('[data-unfav]'); if (u) toggleFav(u.dataset.unfav); });
    }
    wireSrc();
    view.querySelectorAll('[data-nk]').forEach(r => r.addEventListener('click', () => { location.hash = `#/naam/${r.dataset.nk}/0/${g0}`; }));
    const f = view.querySelector('#bf'), box = view.querySelector('#bhits'); let timer, found = [];
    f.q.addEventListener('input', () => { f.lat.value = ''; clearTimeout(timer); timer = setTimeout(async () => {
      await Places.load(p => fetch(p).then(r => r.text())); found = Places.search(f.q.value, [], 8);
      box.innerHTML = found.map((p, i) => `<button type="button" class="hit" data-i="${i}"><b>${esc(p.name)}</b><span>${esc([p.state, p.cc].filter(Boolean).join(', '))}</span></button>`).join(''); }, 250); });
    box.addEventListener('click', e => { const b = e.target.closest('.hit'); if (!b) return; const p = found[+b.dataset.i];
      f.q.value = p.name + (p.state ? ', ' + p.state : ''); f.lat.value = p.lat; f.lon.value = p.lon; f.tz.value = p.tz; box.innerHTML = ''; });
    f.addEventListener('submit', e => { e.preventDefault();
      // a place must be picked from the list (its coordinates fill in); if one search hit only, take it
      if (!f.lat.value && found.length === 1) { const p = found[0]; f.lat.value = p.lat; f.lon.value = p.lon; f.tz.value = p.tz; }
      if (!f.lat.value) { box.innerHTML = box.innerHTML || `<p class="small muted">${esc(t('placeEg'))}</p>`; f.q.focus(); return; }
      const [y, m, d] = f.date.value.split('-').map(Number), [h, mi] = f.time.value.split(':').map(Number);
      store.set('baby', { name: 'baby', gender: f.gender.value, date: { y, m, d, h, mi, s: 0 }, place: { name: f.q.value, lat: +f.lat.value, lon: +f.lon.value, tz: f.tz.value }, clock: 'auto' });
      if (location.hash === '#/naam') routes.naam(); else location.hash = '#/naam'; });
    const bc = view.querySelector('#bclear'); if (bc) bc.addEventListener('click', () => { store.set('baby', null); if (location.hash === '#/naam') routes.naam(); else location.hash = '#/naam'; });
    // the naming day: days 11 and 12 (the birth day counted as the first), else onward to day 30; daylight only
    if (fromBaby) {
      const out = view.querySelector('#nday'), off = TZ.offsetAt(baby.place.tz, Date.now());
      const b0 = Math.floor(bch.jd + off / 1440 - 0.5) + 0.5 - off / 1440, opt = { janmaRashi: bmo.rashi, janmaNak: bmo.nak, janmaLagna: bch.lagna.rashi }, cache = {};
      let i = 10, alive = true, hits = []; live.push(() => { alive = false; });
      const dayWin = (d0, w) => { const sr = Panchanga.sunrise(baby.place, off, d0 + 0.5), a = Math.max(w.a, sr.rise), b = Math.min(w.b, sr.set); return b - a > 10 / 1440 ? { a, b } : null; };
      const step = () => { if (!alive) return;
        while (i < 30 && (i < 12 || hits.length < 3)) { const d0 = b0 + i, ws = Muhurta.scanDay(bch, d0, 'nama@mc', opt, cache).out.map(w => dayWin(d0, w)).filter(Boolean);
          if (ws.length) hits.push({ i, w: ws[0] }); i++; if (i % 2 === 0) break; }
        if (i < 30 && (i < 12 || hits.length < 3)) { setTimeout(step, 0); return; }
        const first = hits.filter(x => x.i < 12), show = first.length ? first : hits.slice(0, 3);
        out.innerHTML = show.length ? `${first.length ? `<b>${W.dayW}</b>` : W.dayNone}<br>${show.map(x => `${dateStr(x.w.a, off)} · ${clock(x.w.a, off)} – ${clock(x.w.b, off)}`).join('<br>')}` : W.dayNone; };
      setTimeout(step, 0);
    }
    { const VO = 'aAiIuUfFxeEoOkKgGNcCjJYwWqQRtTdDnpPbBmyrlvSzsh', LET = Object.keys(ALLN).sort((a, b) => VO.indexOf(a) - VO.indexOf(b)), box2 = document.createElement('details');
      box2.className = 'card';
      box2.innerHTML = `<summary><b>${NB.h}</b></summary><p class="small muted">${NB.n}</p><input id="nq" placeholder="${NB.q}" autocomplete="off"><div class="btns" id="nlet" style="margin-top:8px">${LET.map(c => `<button class="btn small ghost" data-l="${c}">${esc(s1(slp2deva(c + (/[aAiIuUfeEoO]/.test(c) ? '' : 'a'))))}</button>`).join('')}</div>
        <div class="btns"><button class="btn small" data-g="m">${Z.boy}</button><button class="btn small ghost" data-g="f">${Z.girl}</button></div><p class="small muted" id="ncnt"></p><div class="tl" id="nall"></div><p class="btns"><button class="btn small ghost" id="nmore" hidden>${NB.more}</button></p>`;
      view.appendChild(box2);
      let curL = LET.includes('a') ? 'a' : LET[0], curG = g0, shown = 0, rows = [], started = false;
      const q = box2.querySelector('#nq'), out = box2.querySelector('#nall'), more = box2.querySelector('#nmore'), cnt = box2.querySelector('#ncnt');
      const row = ([w, cls, src]) => nameRow(w, cls, [], src, false);
      const draw = reset => { if (reset) { shown = 0; out.innerHTML = ''; } const next = rows.slice(shown, shown + 120); shown += next.length; out.insertAdjacentHTML('beforeend', next.map(row).join('')); more.style.display = shown >= rows.length ? 'none' : ''; cnt.textContent = NB.cnt.replace('{n}', bnNum(rows.length)); };
      const pick = () => { const v = q.value.trim().toLowerCase(), nv = v.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        if (v) rows = LET.flatMap(c => ALLN[c][curG]).filter(r => Translit.toIAST(slp2deva(r[0])).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(nv) || slp2deva(r[0]).includes(v) || s1(slp2deva(r[0])).includes(v));
        else rows = (ALLN[curL] || {})[curG] || [];
        box2.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('ghost', b.dataset.l !== curL || !!v)); box2.querySelectorAll('[data-g]').forEach(b => b.classList.toggle('ghost', b.dataset.g !== curG)); draw(true); };
      started = true; pick();
      box2.querySelector('#nlet').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b) return; curL = b.dataset.l; q.value = ''; pick(); });
      box2.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => { curG = b.dataset.g; pick(); }));
      let qt; q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(pick, 200); }); more.addEventListener('click', () => draw(false)); }
  };

})();
