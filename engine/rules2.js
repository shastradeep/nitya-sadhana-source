// Judgement, second layer: results of each planet (sign, house, conjunction, Moon's nakṣatra, aspects, varga),
// results of the running daśā and antardaśā, the female chart, and a summary by subject of life.
// Every result carries source verses. `show` lists verses whose Bengali meaning the page shows in full
// (taken from the JSON at run time, so the wording is the book's own meaning text); `sec` names a whole
// section of a chapter to show (Bṛhatparāśara 36: one section per daśā–antardaśā pair).
(function (root) {
  const R = root.Rules || (typeof require !== 'undefined' && require('./rules.js'));
  const D = root.Drishti || (typeof require !== 'undefined' && require('./drishti.js'));
  const AN = root.Anishta || (typeof require !== 'undefined' && require('./anishta.js'));
  const JM = root.Jaimini || (typeof require !== 'undefined' && require('./jaimini.js'));
  const SN = root.Santana || (typeof require !== 'undefined' && require('./santana.js'));
  const BP5 = root.Bhp5 || (typeof require !== 'undefined' && require('./bhp5.js'));
  const B16 = root.Bhava16 || (typeof require !== 'undefined' && require('./bhava16.js'));
  const AV = root.Avastha || (typeof require !== 'undefined' && require('./avastha.js'));
  const BL = root.Bala || (typeof require !== 'undefined' && require('./bala.js'));
  const V = root.Vichara || (typeof require !== 'undefined' && require('./vichara.js'));
  const { LORD, NAT, UCCA } = V;
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], P9 = [...P7, 'ra', 'ke'];
  const GN = R.GN, RN = R.RN, BN = R.BN, ORD = R.ORD;
  const KENDRA = [1, 4, 7, 10], KONA = [1, 5, 9], TRIKA = [6, 8, 12];
  const list = ks => ks.map(k => GN[k]).join(', ');
  const GEN = { su: 'রবির', mo: 'চন্দ্রের', ma: 'মঙ্গলের', me: 'বুধের', ju: 'বৃহস্পতির', ve: 'শুক্রের', sa: 'শনির', ra: 'রাহুর', ke: 'কেতুর' };
  const p2 = n => String(n).padStart(2, '0');
  const norm = x => ((x % 360) + 360) % 360;

  // ---------- planet in sign: Bṛhajjātaka 18 (Moon: 17, one verse per sign) ----------
  const S = (signs, t, v, ayu) => ({ signs, t, v, ayu });
  const RASHI = {
    su: [S([0], 'খ্যাত, চতুর, ভ্রমণশীল, অল্পধন; উচ্চাংশ ছাড়া অংশে অস্ত্রধারী', 1), S([1], 'বস্ত্র ও সুগন্ধি ব্যবসায়ী, স্ত্রীবিদ্বেষী, গান-বাজনায় দক্ষ', 1),
      S([2], 'বিদ্যা, জ্যোতিষ ও ধনযুক্ত', 2), S([3], 'তীক্ষ্ণ, নির্ধন, পরের কাজকারী, শ্রম-পথ-ক্লেশযুক্ত', 2), S([4], 'বন-পাহাড়-গোশালায় অনুরাগী, বলবান, অজ্ঞ', 2),
      S([5], 'লিপি, লেখা, কাব্য ও গণিতে জ্ঞানী, নারীসুলভ দেহ', 2), S([6], 'শুঁড়ি, ভ্রমণপ্রিয়, স্বর্ণকার, নীচকর্মী', 3), S([7], 'ক্রূর, সাহসী, বিষ (বিষাক্ত দ্রব্য) থেকে ধন উপার্জন', 3, 'অস্ত্রে মৃত্যুর আশঙ্কা'),
      S([8], 'সজ্জনপূজ্য, ধনী, তীক্ষ্ণ, চিকিৎসক, কারিগর', 3), S([9], 'নীচ, অজ্ঞ, অসৎ বণিক, অল্পধন, লোভী, পরের ভাগ্যে আসক্ত', 3),
      S([10], 'নীচ, পুত্র ও ভাগ্য থেকে চ্যুত, নির্ধন', 4), S([11], 'জলজ পণ্যে বিভব, নারীর সমাদৃত', 4)],
    ma: [S([0, 7], 'রাজসম্মানিত, ভ্রমণশীল, সেনাপতি, বণিক, ধনী, ক্ষতদেহ, চোর, বহু ভোগ্যবস্তু', 5), S([1, 6], 'স্ত্রীবশ, বন্ধুর প্রতি বিষম, পরস্ত্রীরত, প্রতারক, সুবেশ, ভীরু, রুক্ষ', 5),
      S([2, 5], 'অসহিষ্ণু, পুত্রবান, বন্ধুহীন, কৃতজ্ঞ, সংগীত ও যুদ্ধে দক্ষ, কৃপণ, নির্ভয়, অর্থপ্রার্থী', 6), S([3], 'ধনী, জলযানে উপার্জন, প্রাজ্ঞ, দেহে বিকল, খল', 6),
      S([4], 'নির্ধন, ক্লেশসহিষ্ণু, বনচারী, অল্প স্ত্রী-পুত্র', 7), S([8, 11], 'বহু শত্রু, রাজমন্ত্রী, খ্যাত, নির্ভয়, অল্পপুত্র', 7),
      S([10], 'দুঃখার্ত, নির্ধন, ভ্রমণশীল, মিথ্যাবাদী, তীক্ষ্ণ', 7), S([9], 'বহু ধন ও পুত্র, রাজা বা রাজতুল্য', 7)],
    me: [S([0, 7], 'দ্যূত, ঋণ ও মদ্যপানে রত, নাস্তিক, চোর, নির্ধন, কুস্ত্রীযুক্ত, প্রতারক, মিথ্যাবাদী', 8), S([1, 6], 'আচার্য, বহু পুত্র-স্ত্রী, ধনার্জনপ্রিয়, দানশীল, গুরুভক্ত', 8),
      S([2], 'আত্মশ্লাঘী, শাস্ত্র ও কলায় দক্ষ, প্রিয়ভাষী, সুখপ্রিয়', 9), S([3], 'জলপথে উপার্জন, স্বজনের শত্রু', 9),
      S([4], 'স্ত্রীর অপ্রিয়, ধন-সুখ-পুত্রহীন, ভ্রমণশীল, অজ্ঞ, স্ত্রীলোলুপ, নিজজনে অপমানিত', 10), S([5], 'দাতা, বহুগুণী, সুখী, ক্ষমাশীল, যুক্তিজ্ঞ, নির্ভয়', 10),
      S([9, 10], 'পরের কাজকারী, নির্ধন, শিল্পবুদ্ধি, ঋণী, বেগার-খাটা', 11), S([8], 'রাজসম্মানিত, পণ্ডিত, বিশ্বস্ত বাক্য', 11), S([11], 'ভৃত্যদের দ্বারা জিত, নিকৃষ্ট শিল্প', 11)],
    ju: [S([0, 7], 'সেনাপতি, বহু ধন-স্ত্রী-পুত্র, দাতা, ভালো ভৃত্য, ক্ষমাশীল, তেজস্বী, উদার, খ্যাত', 12), S([1, 6], 'সুস্থ দেহ, ধন-মিত্র-পুত্রযুক্ত, দাতা, প্রিয়', 12),
      S([2, 5], 'বহু সামগ্রী, পুত্র, বন্ধু, মন্ত্রিত্বযুক্ত, সুখী', 12), S([3], 'রত্ন, পুত্র, নিজ স্ত্রী, বিভব, প্রজ্ঞা ও সুখযুক্ত', 13),
      S([4], 'সেনানায়ক; কর্কটের মতো ফল (রত্ন, পুত্র, বিভব, প্রজ্ঞা, সুখ)', 13), S([8, 11], 'মাণ্ডলিক রাজা, রাজমন্ত্রী, সেনাপতি বা ধনী', 13),
      S([10], 'কর্কটের মতো ফল (রত্ন, পুত্র, বিভব, প্রজ্ঞা, সুখ)', 13), S([9], 'নীচ, অল্পধন, অসুখী', 13)],
    ve: [S([0, 7], 'পরস্ত্রীরত, তাদের জন্য বিবাদে ধনহানি, কুলকলঙ্ক', 14), S([1, 6], 'নিজ বল, বুদ্ধি ও ধনে সমৃদ্ধ, রাজপূজ্য, স্বজনের প্রভু, খ্যাত, নির্ভয়', 14),
      S([2], 'রাজকার্যকারী, ধনী, কলাবিদ', 15), S([5], 'অতি নীচ কর্মকারী', 15), S([9, 10], 'সুভগ, স্ত্রীবশ, কুনারীতে আসক্ত', 15),
      S([3], 'দুই স্ত্রী, ধনপ্রার্থী, ভীরু, প্রবল মদ ও শোক', 16), S([4], 'স্ত্রী থেকে ধনলাভ, শ্রেষ্ঠ যুবতী স্ত্রী, অল্প পুত্র', 16),
      S([8], 'গুণে পূজ্য, ধনী', 16), S([11], 'বিদ্বান, ধনী, রাজপূজিত, অতি সুভগ', 16)],
    sa: [S([0], 'মূর্খ, ভ্রমণশীল, কপট, বন্ধুহীন', 17), S([7], 'চঞ্চল, নির্দয়', 17, 'বন্ধন ও বধের ভাগী'), S([2, 5], 'নির্লজ্জ, সুখ-ধন-পুত্রহীন, লেখায় ভুলকারী, রক্ষীপ্রধান বা মুখ্যপতি', 17),
      S([1], 'বর্জনীয় নারীতে আসক্ত, অল্প বিভব, বহু স্ত্রী', 18), S([6], 'খ্যাত, দল-নগর-সেনা-গ্রামে পূজ্য, ধনী', 18),
      S([3], 'নির্ধন, ভাঙা দাঁত, পুত্রহীন, অজ্ঞ', 18, 'মাতৃহীন'), S([4], 'অসভ্য, সুখ ও পুত্রহীন, বেগার-খাটা', 18),
      S([8, 11], 'শেষজীবন ভালো, রাজগৃহে বিশ্বস্ত, সৎ পুত্র-স্ত্রী-ধনযুক্ত, বা নগর-সেনা-গ্রামের নেতা', 19),
      S([9, 10], 'অন্য স্ত্রী ও ধনে পরিবৃত, নগর-সেনা-গ্রামপ্রধান, দুর্বল দৃষ্টি, মলিন, স্থির ধন-বিভব, ভোগী', 19)],
  };
  // ---------- two planets together: Bṛhajjātaka 14, Laghujātaka 12.7–10 ----------
  const PAIR = {
    'su-mo': ['যন্ত্র ও পাথরের কারিগর', 1, 'যন্ত্রজ্ঞ', 7], 'su-ma': ['পাপরত', 1, 'পাপরত', 7], 'su-me': ['দক্ষ, বুদ্ধি-কীর্তি-সুখযুক্ত', 1, 'নিপুণ', 7],
    'su-ju': ['ক্রূর, পরের কাজে রত', 1, 'ক্রূর', 7], 'su-ve': ['রঙ্গমঞ্চ ও অস্ত্রে ধনলাভ', 1, 'শস্ত্রজীবী', 7], 'su-sa': ['ধাতু বা পাত্রনির্মাণে দক্ষ', 1, 'ধাতুজ্ঞ', 7],
    'mo-ma': ['প্রতারণা, স্ত্রী, মদ ও কলসের ব্যবসা; মাতার অহিতকারী', 2, 'কূটজ্ঞ', 8], 'mo-me': ['বিনয়ী বাক্য, অর্থে নিপুণ, সৌভাগ্য-কীর্তিযুক্ত', 2, 'বিনয়ী', 8],
    'mo-ju': ['পরাক্রমী, কুলপ্রধান, অস্থিরমতি, ধনপতি', 2, 'কুলশ্রেষ্ঠ', 8], 'mo-ve': ['বস্ত্র-প্রস্তুতিতে দক্ষ', 2, 'বস্ত্রব্যবসায়ী', 8], 'mo-sa': ['পুনর্ভূ নারীর পুত্র', 2, 'পুনর্ভূ নারীর পুত্র', 8],
    'ma-me': ['মূল-তেল প্রভৃতি ও প্রতারণায় ব্যবসায়ী, বাহুযোদ্ধা', 3, 'মল্ল', 9], 'ma-ju': ['নগরাধ্যক্ষ, রাজা বা ধনী ব্রাহ্মণ', 3, 'রক্ষক', 9],
    'ma-ve': ['গোপ, মল্ল, দক্ষ, পরস্ত্রীরত, জুয়াড়ি', 3, 'পরস্ত্রীতে আসক্ত', 9], 'ma-sa': ['দুঃখার্ত, মিথ্যাবাদী, নিন্দিত', 3, 'দুঃখী', 9],
    'me-ju': ['রঙ্গে বিচরণকারী, গীতপ্রিয়, নৃত্যজ্ঞ', 4, 'গীতজ্ঞ', 9], 'me-ve': ['বাগ্মী, ভূমি ও দলের অধিপতি', 4, 'বাগ্মী', 9], 'me-sa': ['মায়ায় দক্ষ, লঙ্ঘনকারী', 4, 'ইন্দ্রজাল-বিদ্যায় দক্ষ', 9],
    'ju-ve': ['সদ্বিদ্য, ধন-স্ত্রীযুক্ত, বহুগুণী', 4, 'বহুগুণী', 10], 'ju-sa': ['নাপিত, কুম্ভকার বা রাঁধুনি', 4, 'কুম্ভকার', 10],
    've-sa': ['দুর্বল দৃষ্টি, নারীর আশ্রয়ে ধনবৃদ্ধি, লিপি-পুস্তক-চিত্রের জ্ঞাতা', 5, 'স্ত্রীর ধনে জীবী', 10],
  };
  // ---------- Moon's nakṣatra: Bṛhajjātaka 16 ----------
  const NAKP = ['অলঙ্কারপ্রিয়, সুরূপ, সুভগ, দক্ষ, বুদ্ধিমান', 'দৃঢ়সংকল্প, সত্যবাদী, নীরোগ, দক্ষ, সুখী', 'বহুভোজী, পরস্ত্রীরত, তেজস্বী, বিখ্যাত', 'সত্যবাদী, শুচি, প্রিয়ভাষী, স্থিরবুদ্ধি, সুরূপ',
    'চঞ্চল, চতুর, ভীরু, পটু, উৎসাহী, ধনী, ভোগী', 'শঠ, গর্বিত, কৃতঘ্ন, হিংস্র, পাপী', 'সংযমী, সুখী, সুশীল, স্বল্পবুদ্ধি, রোগী, তৃষ্ণার্ত, অল্পে সন্তুষ্ট', 'শান্তাত্মা, সুভগ, পণ্ডিত, ধনী, ধর্মাশ্রিত',
    'শঠ, সর্বভুক, পাপী, কৃতঘ্ন, ধূর্ত', 'বহু ভৃত্য ও ধন, ভোগী, দেব-পিতৃভক্ত, মহোদ্যমী', 'প্রিয়ভাষী, দাতা, দ্যুতিমান, ভ্রমণশীল, রাজসেবক', 'সুভগ, বিদ্যায় ধনলাভ, ভোগী, সুখী',
    'উৎসাহী, ধৃষ্ট, পানাসক্ত, নির্দয় (পাঠান্তরে দয়ালু), চোর', 'রঙিন বস্ত্র ও মালাধারী, সুন্দর চোখ ও অঙ্গ', 'সংযমী, বণিক, দয়ালু, প্রিয়ভাষী, ধর্মাশ্রিত', 'ঈর্ষাপরায়ণ, লোভী, দ্যুতিমান, বাক্‌পটু, কলহপ্রিয়',
    'ধনী, বিদেশবাসী, ক্ষুধার্ত, ভ্রমণশীল', 'অল্প বন্ধু, সন্তুষ্ট, ধর্মকারী, অতিক্রোধী', 'মানী, ধনী, সুখী, অহিংস্র, স্থির, ভোগী', 'প্রিয় ও আনন্দদায়িনী স্ত্রী, মানী, দৃঢ় বন্ধুত্ব',
    'বিনীত, ধার্মিক, বহু বন্ধু, কৃতজ্ঞ, সুভগ', 'শ্রীমান, শাস্ত্রজ্ঞ, উদার স্ত্রী, ধনী, খ্যাত', 'দাতা, ধনী, শূর, গীতপ্রিয়, ধনলোভী', 'স্পষ্টভাষী, ব্যসনী, শত্রুনাশক, সাহসী, দুর্বোধ্য',
    'উদ্বিগ্ন, স্ত্রীবশ, ধনী, পটু, কৃপণ', 'বক্তা, সুখী, সন্তানবান, শত্রুজয়ী, ধার্মিক', 'সম্পূর্ণ অঙ্গ, সুভগ, শূর, শুচি, ধনী'];
  const NAKV = [1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14];
  const NAKN = ['অশ্বিনী', 'ভরণী', 'কৃত্তিকা', 'রোহিণী', 'মৃগশিরা', 'আর্দ্রা', 'পুনর্বসু', 'পুষ্যা', 'অশ্লেষা', 'মঘা', 'পূর্বফাল্গুনী', 'উত্তরফাল্গুনী', 'হস্তা', 'চিত্রা', 'স্বাতী', 'বিশাখা', 'অনুরাধা', 'জ্যেষ্ঠা', 'মূলা', 'পূর্বাষাঢ়া', 'উত্তরাষাঢ়া', 'শ্রবণা', 'ধনিষ্ঠা', 'শতভিষা', 'পূর্বভাদ্রপদ', 'উত্তরভাদ্রপদ', 'রেবতী'];
  // Moon aspected, Moon in Meṣa..Karkaṭa — Bṛhajjātaka 19.1, aspecting planets in the order Mars, Mercury, Jupiter, Venus, Saturn, Sun
  const DRS_ORDER = ['ma', 'me', 'ju', 've', 'sa', 'su'];
  const DRS = [['রাজা', 'বিদ্বান', 'রাজতুল্য গুণী', 'চোর', 'নির্ধন', 'নিঃস্ব'], ['নিঃস্ব', 'চোর', 'মান্য', 'রাজা', 'ধনী', 'ভৃত্য'],
    ['লোহা-ব্যবসায়ী', 'রাজা', 'বিদ্বান', 'নির্ভয়', 'তাঁতি', 'নির্ধন'], ['যোদ্ধা', 'কবি', 'বিদ্বান', 'রাজা', 'লোহাজীবী', 'চক্ষুরোগী']];
  // Moon's navāṃśa — Bṛhajjātaka 21.7 and Laghujātaka 12.a1 (differ from the seventh sign on)
  const NAV_BJ = ['চোর', 'ভোগী', 'পণ্ডিত', 'ধনী', 'রাজা', 'নপুংসক', 'শূর', 'বেগার-খাটা', 'দাসবৃত্তি', 'পাপী', 'হিংস্র', 'নির্ভয়'];
  const NAV_LJ = ['চোর', 'ভোগী', 'বিচক্ষণ', 'ধনী', 'রাজা', 'নপুংসক', 'নির্ভয়', 'দরিদ্র', 'খল', 'পাপী', 'উগ্র', 'উৎকৃষ্ট'];
  // Triṃśāṃśa — Bṛhajjātaka 21.8–10
  const TRIM_OWN = { ma: ['স্ত্রীযুক্ত, বল-অলঙ্কার-সত্ত্বযুক্ত, তেজস্বী, অতি সাহসী', 8], sa: ['রোগী, কুটিল, পরস্ত্রীগামী, দুঃখী, সামগ্রীযুক্ত, মলিন', 8, 'স্ত্রীর মৃত্যু-আশঙ্কা'],
    ju: ['ধন, যশ, সুখ, বুদ্ধি, তেজ, পূজ্যতা, নীরোগ, উদ্যম ও ভোগ', 9], me: ['মেধা, কলা, কপটতা, কাব্য, বিবাদ, শিল্প, শাস্ত্রার্থ ও সাহসযুক্ত, অতি মান্য', 9],
    ve: ['বহু পুত্র, সুখ, আরোগ্য, ভাগ্য, ধন, রূপ; তীক্ষ্ণ, সুন্দর দেহ, ইন্দ্রিয়াসক্ত', 10] };
  const TRIM_LUM = { ma: 'শূর ও অনমনীয়', sa: 'কুটিল ও ঘাতক', ju: 'সদ্গুণী ও ধনী', me: 'সুখী ও জ্ঞানী', ve: 'সুন্দরদেহ ও প্রিয়' };
  const BHP_SEC = { su: 1, mo: 2, ma: 3, me: 4, ju: 5, ve: 6, sa: 7, ra: 8, ke: 9 };

  // ---------- planets ----------
  function grahaPhala(c) {
    const out = [];
    for (const k of P9) {
      const items = [], s = c.sign(k), h = c.H(k);
      if (RASHI[k]) { const e = RASHI[k].find(x => x.signs.includes(s));
        items.push({ name: `${RN[s]} রাশিতে`, phala: e.t + '।', src: [`bj 18.${e.v}`, 'bj 18.20'], ayuText: e.ayu || null,
          note: 'রাশি ও রাশিপতি বলী এবং গ্রহ নিজে বলী হলে বলা ফল সম্পূর্ণ (বৃহজ্জাতক ১৭.১৩); চন্দ্রের যোগ-দৃষ্টি ও ভাবপতির গুণে ফল বদলায় (১৮.২০)।' }); }
      if (k === 'mo') items.push({ name: `${RN[s]} রাশিতে (জন্মরাশি)`, phala: 'নিচে শ্লোকের অর্থ দেখুন।', src: [`bj 17.${s + 1}`, 'bj 17.13'], show: [`bj.17.${p2(s + 1)}`] });
      // house — Bhāvaprakāśa 2 (all nine planets)
      items.push({ name: `${ORD[h]}${h === 1 ? '' : ' ভাবে'} (ভাবপ্রকাশ)`, phala: 'নিচে শ্লোকের অর্থ দেখুন।', src: [`bhp 2.s${BHP_SEC[k]}.${h}`], show: [`bhp.02.s${BHP_SEC[k]}.${p2(h)}`],
        note: 'বৃহজ্জাতক ২০-এর ভাবফল "দ্বাদশ ভাব" অংশে।' });
      // conjunctions
      if (P7.includes(k)) {
        const with_ = P7.filter(x => x !== k && c.sign(x) === s);
        for (const x of with_) { const key = P7.indexOf(k) < P7.indexOf(x) ? `${k}-${x}` : `${x}-${k}`; if (key.startsWith(k)) {
          const pr = PAIR[key]; items.push({ name: `${GEN[x]} সঙ্গে`, phala: pr[0] + '।', src: [`bj 14.${pr[1]}`], alt: [{ phala: `লঘুজাতকে: ${pr[2]}।`, src: [`lj 12.${pr[3]}`] }] }); } }
        if (with_.length >= 2 && P7.indexOf(k) < Math.min(...with_.map(x => P7.indexOf(x))))
          items.push({ name: 'তিন বা ততোধিক গ্রহের যোগ', phala: 'বলা দ্বিগ্রহ-ফলগুলি মিলিয়ে বিচার করবে।', src: ['bj 14.5', 'lj 12.10'] });
      }
      // hora — Bṛhajjātaka 21.4–5
      if (P7.includes(k)) {
        const hora = c.g[k].vargas[2] === 4 ? 'su' : 'mo', odd = s % 2 === 0, mal = c.malefic(k);
        let ph = null;
        if (mal && odd && hora === 'su') ph = 'খ্যাত, মহা উদ্যমী, বল ও ধনযুক্ত, অতি তেজস্বী।';
        else if (!mal && !odd && hora === 'mo') ph = 'কোমলতা, কান্তি, সুখ, সৌভাগ্য, বুদ্ধি ও মধুর বাক্যযুক্ত।';
        else if ((mal && hora === 'su') || (!mal && hora === 'mo')) ph = 'নিজের হোরায় কিন্তু অন্য রাশিতে — উক্ত গুণে মধ্যম।';
        else ph = 'হোরা ও রাশি বিপরীত — উক্ত (হোরা-)গুণহীন।';
        items.push({ name: `${hora === 'su' ? 'রবির' : 'চন্দ্রের'} হোরায়`, phala: ph, src: ['bj 21.4-5'] });
      }
      // triṃśāṃśa — 21.8–10
      if (P7.includes(k)) { const tl = LORD[c.g[k].vargas[30]];
        if (tl === k && TRIM_OWN[k]) items.push({ name: 'নিজ ত্রিংশাংশে', phala: TRIM_OWN[k][0] + '।', src: [`bj 21.${TRIM_OWN[k][1]}`], ayuText: TRIM_OWN[k][2] || null });
        if ((k === 'su' || k === 'mo') && TRIM_LUM[tl]) items.push({ name: `${GEN[tl]} ত্রিংশাংশে`, phala: TRIM_LUM[tl] + '।', src: ['bj 21.10'] }); }
      if (k === 'mo') {
        const nk = c.g.mo.nak;
        items.push({ name: `${NAKN[nk]} নক্ষত্রে (জন্মনক্ষত্র)`, phala: NAKP[nk] + '।', src: [`bj 16.${NAKV[nk]}`] });
        const n9 = c.g.mo.vargas[9], vo = c.vargottama('mo');
        items.push({ name: `${RN[n9]} নবাংশে`, phala: vo ? `বর্গোত্তম — রাশিপতি ${GN[LORD[s]]}-এর স্বভাবের মতো ফল।` : NAV_BJ[n9] + '।', src: ['bj 21.7'],
          alt: vo ? [] : NAV_BJ[n9] !== NAV_LJ[n9] ? [{ phala: `লঘুজাতকে: ${NAV_LJ[n9]}।`, src: ['lj 12.a1'] }] : [] });
        const drk = LORD[c.g.mo.vargas[3]];
        items.push({ name: `${GEN[drk]} দ্রেষ্কাণে`, phala: drk === 'mo' || NAT.mo[drk] === 'F' ? 'নিজ বা মিত্রের দ্রেষ্কাণ — কল্যাণ, রূপ ও গুণ।' : `দ্রেষ্কাণপতি ${GEN[drk]} গুণ দেয়।`, src: ['bj 21.6'] });
        const by = DRS_ORDER.filter(x => c.asp(x, 'mo'));
        if (by.length) items.push({ name: 'চন্দ্রের উপর দৃষ্টি', phala: s <= 3 ? by.map(x => `${GN[x]}: ${DRS[s][DRS_ORDER.indexOf(x)]}`).join('; ') + '।'
          : `দৃষ্টি দিচ্ছে ${list(by)} — শ্লোকে এই রাশির জন্য গ্রহক্রমে ফল দেখুন।`, src: [s <= 3 ? 'bj 19.1' : s <= 7 ? 'bj 19.2' : 'bj 19.3', 'bj 19.9'],
          show: s <= 3 ? null : [`bj.19.0${s <= 7 ? 2 : 3}`], note: 'নবাংশপতি বলী হলে রাশিদৃষ্টির ফল রুদ্ধ করে নবাংশ-দৃষ্টির ফল দেয় (১৯.৯)।' });
      }
      out.push({ k, sign: s, house: h, strength: c.strength(k), items });
    }
    return out;
  }

  // ---------- daśā ----------
  const VO = ['su', 'mo', 'ma', 'ra', 'ju', 'sa', 'me', 'ke', 've'];   // order of sections in Bṛhatparāśara 35–36
  const NODE_DIG = { ra: { ucca: 1, mt: [3, 2], sva: 5 }, ke: { ucca: 7, mt: [8], sva: 11 } };   // Bṛhatparāśara 35.29–30
  const GOOD35 = { su: ['bphs 35.1-6', 'bphs 35.7-11'], mo: ['bphs 35.12-18', 'bphs 35.19-22'], ma: ['bphs 35.23-27', 'bphs 35.28'], ra: ['bphs 35.29-33', 'bphs 35.34-37'],
    ju: ['bphs 35.38-42', 'bphs 35.42-44'], sa: ['bphs 35.45-48', 'bphs 35.49-50'], me: ['bphs 35.53-56', 'bphs 35.57-60'], ke: ['bphs 35.61-64', 'bphs 35.65-66'], ve: ['bphs 35.67-70', 'bphs 35.71-73'] };
  const BJ8 = { su: 12, mo: 13, ma: 14, me: 15, ju: 16, ve: 17, sa: 18 };
  const BHP9 = { su: 11, mo: 12, ma: 13, ra: 14, ju: 15, sa: 16, me: 17, ke: 18, ve: 19 };
  const SHIRSHA = [2, 4, 5, 6, 7, 10], PRSHTHA = [0, 1, 3, 8, 9];
  const owned = (c, k) => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(n => c.lordOf(n) === k);
  const nodeDig = (c, k) => { const d = NODE_DIG[k], s = c.sign(k); return { ucca: s === d.ucca, mt: d.mt.includes(s), sva: s === d.sva }; };

  function dashaLordState(c, k) {
    const h = c.H(k), d = P7.includes(k) ? c.dig(k) : nodeDig(c, k);
    const L9 = c.lordOf(9), L10 = c.lordOf(10);
    const goodPlace = d.ucca || d.mt || d.sva || [...KENDRA, 5, 9, 11].includes(h) || (k === 'ra' || k === 'ke' ? [3].includes(h) : false);
    const malWith = P9.filter(x => x !== k && (c.malefic(x)) && c.sign(x) === c.sign(k));
    const badPlace = (P7.includes(k) && (d.nica || c.asta(k))) || TRIKA.includes(h) || (P7.includes(k) && c.strength(k) < 0.25) || malWith.length > 0;
    return { h, d, goodPlace, badPlace, malWith, withLuck: [L9, L10].some(x => x !== k && c.sign(x) === c.sign(k)) };
  }
  function quality(c, k) {
    if (!P7.includes(k) || k === 'ra' || k === 'ke') return null;
    const lon = c.g[k].lon, [us, ud] = UCCA[k], up = us * 30 + ud;
    const fromU = Math.min(norm(lon - up), 360 - norm(lon - up)), d = c.dig(k);
    const rising = norm(up - lon) < 180;   // moving toward the exaltation point
    let name, ph, v;
    if (d.ucca && fromU <= 3) [name, ph, v] = ['সম্পূর্ণা', 'রাজ্য, ভোগ ও শুভ; লক্ষ্মীর কৃপা ও গৃহ।', 'bphs 35.109-110'];
    else if (d.ucca) [name, ph, v] = ['পূর্ণা', 'বহু ঐশ্বর্য, তবে রোগও।', 'bphs 35.110-111'];
    else if (d.nica && fromU >= 177) [name, ph, v] = ['রিক্তা', 'অনিষ্ট, রোগ, অনর্থ।', 'bphs 35.111-112'];
    else if (d.nica || d.enemy) [name, ph, v] = ['অধমা', 'ভয়, ক্লেশ, রোগ ও দুঃখ বাড়ায়।', 'bphs 35.114'];
    else if (!rising && (d.friend || d.sva || d.mt)) [name, ph, v] = ['মধ্যা', 'ধনদা।', 'bphs 35.113'];
    else [name, ph, v] = [rising ? 'আরোহিণী' : 'অবরোহিণী', rising ? 'নীচ থেকে উচ্চের দিকে চলা গ্রহ — ফল ক্রমে বাড়ে।' : 'উচ্চ থেকে নীচের দিকে চলা গ্রহ — ফল ক্রমে কমে।', 'bphs 35.112-114'];
    // Bṛhajjātaka 8.5–7 by navāṃśa
    const n9 = c.g[k].vargas[9], nl = LORD[n9], nUcca = n9 === us, nNica = n9 === (us + 6) % 12, nEnemy = nl !== k && NAT[k][nl] === 'E';
    let bj;
    if (c.strength(k) >= 0.5 && nUcca) bj = 'সম্পূর্ণা (বলী ও উচ্চ নবাংশে)';
    else if (c.strength(k) === 0) bj = 'রিক্তা (বলহীন)';
    else if ((nNica || nEnemy) && c.benefic(k) && (d.sva || d.friend || d.ucca || d.mt)) bj = 'মিশ্রফলা (নীচ/শত্রু নবাংশে, কিন্তু শুভ রাশিতে)';
    else if (nNica || nEnemy) bj = rising ? 'অধমা (আরোহী, নীচ/শত্রু নবাংশে)' : 'অনিষ্টফলা (নীচ/শত্রু নবাংশে)';
    else if (!rising && (nUcca || (nl !== k && NAT[k][nl] === 'F'))) bj = 'মধ্যা (অবরোহী, মিত্র/উচ্চ নবাংশে)';
    else bj = rising ? 'আরোহিণী' : 'অবরোহিণী';
    return { name, ph, v, bj, rising, fromU };
  }
  function dashaInfo(c, k) {
    const st = dashaLordState(c, k), items = [];
    const [good, bad] = GOOD35[k];
    const lean = st.badPlace && !st.goodPlace ? 'bad' : st.goodPlace && !st.badPlace ? 'good' : 'mixed';
    items.push({ lean, name: 'বৃহৎপরাশরের দশাফল', why: `${GN[k]} ${RN[c.sign(k)]}ে, ${ORD[st.h]}${st.h === 1 ? '' : ' ভাবে'}` + [st.d.ucca && 'উচ্চ', st.d.mt && 'মূলত্রিকোণ', st.d.sva && 'স্বক্ষেত্র', st.d.nica && 'নীচ', P7.includes(k) && c.asta(k) && 'অস্ত'].filter(Boolean).map(x => ', ' + x).join('') +
      (st.malWith.length ? `; সঙ্গে ${list(st.malWith)}` : '') + (st.withLuck ? '; নবমেশ/দশমেশের সঙ্গে' : ''),
      phala: lean === 'good' ? 'শুভ-লক্ষণের শ্লোকগুলি প্রযোজ্য (নিচে)।' : lean === 'bad' ? 'অশুভ-লক্ষণের শ্লোকগুলি প্রযোজ্য (নিচে)।' : 'শুভ ও অশুভ দুই লক্ষণই আছে — দুই অংশের শ্লোক মিলিয়ে বিচার্য।',
      src: lean === 'good' ? [good] : lean === 'bad' ? [bad] : [good, bad], show: (lean === 'good' ? [good] : lean === 'bad' ? [bad] : [good, bad]).flatMap(R.ids) });
    const q = quality(c, k);
    if (q) items.push({ name: `দশার প্রকৃতি: ${q.name}`, why: `উচ্চবিন্দু থেকে ${BN(Math.round(q.fromU))}°, ${q.rising ? 'উচ্চের দিকে' : 'নীচের দিকে'} চলছে`, phala: q.ph, src: [q.v],
      alt: [{ phala: `বৃহজ্জাতকের নবাংশভিত্তিক নাম: ${q.bj}।`, src: ['bj 8.5-7'] }] });
    const own = owned(c, k);
    if (own.length) items.push({ name: 'ভাবাধিপত্য অনুযায়ী', why: `${GN[k]} ${own.map(n => BN(n)).join(' ও ')} ভাবের অধিপতি`, phala: 'নিচের শ্লোকে প্রতিটি ভাবেশের দশাফল; ভাবেশ বলী হয়ে নিজ গৃহ, উচ্চ, মূলত্রিকোণ বা শুভবর্গে থাকলে পূর্ণ শুভ, শত্রু বা নীচ রাশিতে দুর্বল হলে বিশেষ অশুভ।',
      src: ['bphs 35.78-80', ...own.map(n => `bhp 9.${31 + n}`)], show: own.map(n => `bhp.09.${31 + n}`) });
    // yogakāraka daśās — 35.82–89
    const L = n => c.lordOf(n), yk = [];
    const with_ = (a, b) => a === b || c.conj(a, b);
    if (own.includes(9) && with_(k, L(5)) || own.includes(5) && with_(k, L(9))) yk.push('পঞ্চমেশ-নবমেশের যোগ (৩৫.৮২–৮৩)');
    if (own.includes(5) && with_(k, L(10))) yk.push('দশমেশযুক্ত পঞ্চমেশ (৩৫.৮৩)');
    if (own.some(n => TRIKA.includes(n)) && k !== L(5) && c.conj(k, L(5))) yk.push('পঞ্চমেশযুক্ত ত্রিকেশ (৩৫.৮৪)');
    if ((own.includes(4) && st.h === 10) || (own.includes(10) && st.h === 4)) yk.push('চতুর্থেশ দশমে / দশমেশ চতুর্থে (৩৫.৮৫, ৮৭)');
    if (own.includes(5) && [4, 10].includes(st.h)) yk.push(`পঞ্চমেশ ${BN(st.h)}-এ (৩৫.৮৭, ৮৯)`);
    if (own.includes(9) && st.h === 10) yk.push('নবমেশ দশমে (৩৫.৮৯)');
    if ([4, 5, 9, 10].some(n => own.includes(n)) && [4, 5, 9, 10].filter(n => !own.includes(n)).some(n => c.conj(L(n), k))) yk.push('৪, ৫, ৯, ১০-এর অধিপতিদের একত্র যোগ (৩৫.৮৬)');
    if (yk.length) items.push({ name: 'যোগকারক দশা', why: yk.join('; '), phala: 'রাজ্য, সুখ ও ধনলাভের দশা।', src: ['bphs 35.82-89'] });
    // strength and timing
    const kh = st.h, part = KENDRA.includes(kh) ? 'পূর্ণ' : [2, 5, 8, 11].includes(kh) ? 'অর্ধ' : 'চতুর্থাংশ';
    const s = c.sign(k), when = SHIRSHA.includes(s) ? 'দশার শুরুতে' : PRSHTHA.includes(s) ? 'দশার শেষে' : 'দশার মাঝে';
    items.push({ name: 'ফলের মাত্রা ও সময়', why: `${ORD[kh]}${kh === 1 ? '' : ' ভাবে'} (${KENDRA.includes(kh) ? 'কেন্দ্র' : [2, 5, 8, 11].includes(kh) ? 'পণফর' : 'আপোক্লিম'}); ${RN[s]} ${SHIRSHA.includes(s) ? 'শীর্ষোদয়' : PRSHTHA.includes(s) ? 'পৃষ্ঠোদয়' : 'উভয়োদয়'}`,
      phala: `${part} ফল; প্রধান ফল ${when}।`, src: ['bphs 35.118-120', 'bj 22.5'] });
    const L9 = L(9);
    if (k !== 'ju' && k !== L9 && (c.cOrA('ju', k) || c.cOrA(L9, k) || KENDRA.includes(c.hs(c.sign(k), c.sign('ju')))))
      items.push({ name: 'ভাগ্যোদয়ের সম্বন্ধ', why: `${GN[k]} বৃহস্পতি বা নবমেশ ${GEN[L9]} যোগ, দৃষ্টি বা কেন্দ্র-সম্বন্ধে`, phala: 'এই দশাতেও ভাগ্যোদয় বলবে।', src: ['bphs 35.115-116'] });
    if (BJ8[k]) items.push({ name: 'বৃহজ্জাতকের দশাফল (গ্রহস্বভাব)', phala: 'নিচে শ্লোকের অর্থ দেখুন। প্রশস্ত দশায় শুভ অংশ, অনিষ্ট দশায় অশুভ অংশ, মিশ্রে মিশ্র।', src: [`bj 8.${BJ8[k]}`, 'bj 8.19-20'], show: [`bj.08.${BJ8[k]}`] });
    items.push({ name: 'ভাবপ্রকাশের দশাফল', phala: 'নিচে শ্লোকের অর্থ দেখুন।', src: [`bhp 9.${BHP9[k]}`, 'bhp 9.31'], show: [`bhp.09.${BHP9[k]}`] });
    return items;
  }
  function antaraInfo(c, maha, antara) {
    const idx = 2 + VO.indexOf(maha) * 9 + (VO.indexOf(antara) - VO.indexOf(maha) + 9) % 9;
    const h = c.H(antara), hm = c.hs(c.sign(antara), c.sign(maha)), own = owned(c, antara);
    const facts = [`${GN[antara]} লগ্ন থেকে ${BN(h)}-এ, মহাদশাপতি ${GN[maha]} থেকে ${BN(hm)}-এ`];
    if (own.length) facts.push(`${own.map(BN).join(', ')} ভাবের অধিপতি`);
    const items = [];
    const good = [], bad = [];
    if (P7.includes(antara)) {
      const g = c.g[antara], d = c.dig(antara);
      facts.push([d.ucca && 'উচ্চ', d.mt && 'মূলত্রিকোণ', d.sva && 'স্বক্ষেত্র', d.friend && !d.sva && 'মিত্রক্ষেত্র', d.enemy && 'শত্রুক্ষেত্র', d.nica && 'নীচ', c.asta(antara) && 'অস্ত'].filter(Boolean).join(', ') || 'সমক্ষেত্র');
      if (LORD[g.vargas[12]] === antara) good.push('নিজ দ্বাদশাংশে (৩৬.২)');
      if (c.lordOf(1) === antara) good.push('লগ্নেশ (৩৬.২)');
      if (LORD[g.vargas[3]] === antara) good.push('নিজ দ্রেষ্কাণে (৩৬.২)');
      const tl = LORD[g.vargas[30]];
      if (tl === antara || NAT[antara][tl] === 'F') good.push('নিজ বা মিত্রের ত্রিংশাংশে (৩৬.৩)');
      const fr = x => x !== antara && NAT[antara][x] === 'F';
      if (fr(LORD[g.rashi]) || fr(LORD[g.vargas[9]]) || fr(LORD[g.vargas[12]])) good.push('মিত্রের রাশি, নবাংশ বা দ্বাদশাংশে (৩৬.৪)');
    }
    if (own.some(n => TRIKA.includes(n))) bad.push(`${own.filter(n => TRIKA.includes(n)).map(BN).join(', ')}-এর অধিপতি — কষ্টপ্রদ ভুক্তি (৩৬.৯)`);
    const mar = [c.lordOf(2), c.lordOf(7)];
    if (mar.includes(maha) && own.some(n => TRIKA.includes(n))) bad.push('মারকের দশায় ত্রিকেশের ভুক্তি (৩৬.১০)');
    if (P7.includes(antara) && P7.includes(maha) && antara !== maha) {
      const r = NAT[maha][antara]; if (r === 'F') good.push(`মহাদশাপতি ${GEN[maha]} নৈসর্গিক মিত্র (৩৫.১২০)`); if (r === 'E') bad.push(`মহাদশাপতি ${GEN[maha]} নৈসর্গিক শত্রু (৩৫.১২১)`);
    }
    if ([6, 8, 12].includes(hm)) bad.push(`মহাদশাপতি থেকে ${BN(hm)}-এ`);
    if ([1, 4, 5, 7, 9, 10, 11].includes(hm)) good.push(`মহাদশাপতি থেকে ${BN(hm)}-এ (কেন্দ্র/কোণ/লাভ)`);
    items.push({ name: `${GN[maha]} মহাদশায় ${GN[antara]} অন্তর্দশা`, why: facts.join('; '),
      phala: (good.length ? 'শুভ লক্ষণ: ' + good.join('; ') + '। ' : '') + (bad.length ? 'অশুভ লক্ষণ: ' + bad.join('; ') + '। ' : '') + 'বৃহৎপরাশরের এই জোড়ার শ্লোকগুলি নিচে — শ্লোকের শর্তগুলি উপরের তথ্যের সঙ্গে মিলিয়ে নিন।',
      src: ['bphs 36.2-10', 'bphs 35.120-121'], sec: { book: 'bphs', ch: 36, sec: `s${idx}` }, good: good.length, bad: bad.length,
      note: 'মহাদশাপতি থেকে স্থানের শুভাশুভ এখানে প্রচলিত রীতিতে দেখানো হয়েছে; বৃহৎপরাশর ৩৬-এর প্রতিটি জোড়ার শ্লোকে নিজস্ব শর্ত আছে।' });
    return items;
  }
  function dasha(c, ch, at) {
    const now = at || (Date.now() / 86400000 + 2440587.5);
    const m = ch.dasha.maha.find(x => x.start <= now && now < x.end) || ch.dasha.maha[0];
    const a = m.sub.find(x => x.start <= now && now < x.end) || m.sub[0];
    const nextA = m.sub.filter(x => x.start > now).slice(0, 2);
    return { maha: m.lord, antara: a.lord, mStart: m.start, mEnd: m.end, aStart: a.start, aEnd: a.end,
      mahaItems: dashaInfo(c, m.lord), antaraItems: antaraInfo(c, m.lord, a.lord),
      next: nextA.map(x => ({ lord: x.lord, start: x.start, end: x.end, items: antaraInfo(c, m.lord, x.lord) })),
      general: { name: 'দশাফলের সাধারণ নিয়ম', phala: 'গ্রহের দ্রব্য, জীবিকা, ভাব, স্থান, দৃষ্টি ও যোগজাত সব ফল তার দশায় যোজনা করবে; একই গ্রহের দুই বিরোধী ফল সমান হলে দুই-ই নষ্ট, একটি বেশি হলে সেটিই ফলে।', src: ['bj 8.20', 'bj 8.23'] } };
  }

  // ---------- female chart — Bṛhajjātaka 24, Laghujātaka 14 ----------
  function stri(c) {
    const out = [], L = c.L, mo = c.sign('mo');
    const even = s => s % 2 === 1;
    const lm = [even(L), even(mo)];
    out.push({ name: 'লগ্ন ও চন্দ্রের রাশি', why: `লগ্ন ${RN[L]} (${lm[0] ? 'সম' : 'বিষম'}), চন্দ্র ${RN[mo]} (${lm[1] ? 'সম' : 'বিষম'})`,
      phala: lm[0] && lm[1] ? 'স্বাভাবিক নারী-প্রকৃতি, রূপ-শীল-গুণযুক্ত; শুভদৃষ্টিতে সৎ চরিত্র ও অলঙ্কারযুক্ত।' : !lm[0] && !lm[1] ? 'পুরুষের মতো আকৃতি ও স্বভাব; পাপযুক্ত-দৃষ্ট হলে গুণহীন।' : 'মিশ্র — লগ্ন ও চন্দ্রের মধ্যে বলী যেটি, তার ফল প্রধান।',
      src: ['bj 24.2', 'lj 14.2', 'bj 24.6'] });
    const h7 = c.inH(7), s7 = (L + 6) % 12, l7 = LORD[s7], n7 = LORD[(c.ch.lagna.vargas[9] + 6) % 12];
    const HUSB = { sa: 'বৃদ্ধ ও মূর্খ', ma: 'স্ত্রীলোলুপ ও ক্রোধী', ve: 'সুন্দর ও অতি সৌভাগ্যবান', me: 'বিদ্বান ও নিপুণ', mo: 'কামবশ ও কোমল', ju: 'গুণবান ও জিতেন্দ্রিয়', su: 'অতি কোমল ও অতি কর্মঠ' };
    out.push({ name: 'পতির স্বভাব (সপ্তম রাশি/নবাংশ)', why: `সপ্তম ${RN[s7]} — অধিপতি ${GN[l7]}; লগ্ন-নবাংশ থেকে সপ্তমের অধিপতি ${GN[n7]}`,
      phala: `রাশি অনুযায়ী পতি ${HUSB[l7]}` + (n7 !== l7 ? `; নবাংশ অনুযায়ী ${HUSB[n7]}` : '') + '।', src: ['bj 24.11-12'] });
    if (!h7.length && c.strength(l7) < 0.25 && !P7.some(k => c.benefic(k) && c.aspS(k, s7))) out.push({ name: 'দুর্বল শূন্য সপ্তম', why: 'সপ্তম শূন্য, দুর্বল, শুভদৃষ্টিহীন', phala: 'পতি কাপুরুষ।', src: ['bj 24.8', 'lj 14.3'] });
    if (h7.includes('me') && h7.includes('sa')) out.push({ name: 'সপ্তমে বুধ-শনি', why: 'সপ্তমে বুধ ও শনি', phala: 'পতি নপুংসক (পুরুষত্বহীন)।', src: ['bj 24.8'] });
    if (s7 % 3 === 0) out.push({ name: 'সপ্তমে চর রাশি', why: `সপ্তম ${RN[s7]} (চর)`, phala: 'পতি প্রায়ই প্রবাসী।', src: ['bj 24.8', 'lj 14.3'] });
    if (h7.includes('su')) out.push({ name: 'সপ্তমে রবি', why: 'রবি সপ্তমে', phala: 'পতির দ্বারা পরিত্যক্তা হওয়ার যোগ।', src: ['bj 24.8', 'lj 14.4'] });
    if (h7.includes('ma')) out.push({ name: 'সপ্তমে মঙ্গল', why: 'মঙ্গল সপ্তমে', phala: 'শ্লোকমতে বাল্য-বৈধব্যের যোগ।', src: ['bj 24.8', 'lj 14.4'], sensitive: true });
    if (h7.includes('sa') && P7.some(m => c.malefic(m) && c.asp(m, 'sa'))) out.push({ name: 'সপ্তমে পাপদৃষ্ট শনি', why: 'শনি সপ্তমে পাপদৃষ্ট', phala: 'বৃহজ্জাতকে: বিবাহে বিলম্ব (কুমারী অবস্থায় বার্ধক্য)।', src: ['bj 24.8'], alt: [{ phala: 'লঘুজাতকে: কুমারী অবস্থায় পরপুরুষগামিনী।', src: ['lj 14.4'] }] });
    const m7 = h7.filter(c.malefic), b7 = h7.filter(c.benefic);
    if (m7.length && b7.length) out.push({ name: 'সপ্তমে শুভ-পাপ মিশ্র', why: `সপ্তমে ${list(h7)}`, phala: 'পুনর্ভূ (পুনর্বিবাহ)।', src: ['bj 24.9'] });
    else if (m7.length && m7.every(k => c.strength(k) < 0.25) && P7.some(k => c.benefic(k) && c.aspS(k, s7))) out.push({ name: 'সপ্তমে দুর্বল পাপগ্রহ শুভদৃষ্ট', why: `সপ্তমে ${list(m7)}`, phala: 'পতিপরিত্যক্তা হওয়ার যোগ।', src: ['bj 24.9'] });
    else if (m7.length) out.push({ name: 'সপ্তমে পাপগ্রহ', why: `সপ্তমে ${list(m7)}`, phala: 'শ্লোকমতে বৈধব্যের যোগ।', src: ['bj 24.9'], sensitive: true });
    const inL = c.inH(1).filter(c.benefic);
    const LG = [[['mo', 've'], 'ঈর্ষান্বিতা, সুখপরা'], [['me', 'mo'], 'কলানিপুণা, সুখী, গুণবতী'], [['ve', 'me'], 'সুন্দরী, সুভগা, কলাজ্ঞা']];
    if (['me', 've', 'ju'].filter(k => inL.includes(k)).length >= 3 || inL.length >= 3) out.push({ name: 'লগ্নে তিন শুভগ্রহ', why: `লগ্নে ${list(inL)}`, phala: 'বহু ধন, সুখ ও গুণ।', src: ['bj 24.13'] });
    else for (const [pr, t] of LG) if (pr.every(k => inL.includes(k))) out.push({ name: `লগ্নে ${list(pr)}`, why: `লগ্নে ${list(pr)}`, phala: t + '।', src: ['bj 24.13'] });
    if (c.inH(8).some(c.malefic)) out.push({ name: 'অষ্টমে পাপগ্রহ', why: `অষ্টমে ${list(c.inH(8).filter(c.malefic))}`, phala: 'শ্লোকমতে বৈধব্যের যোগ; সময় অষ্টমেশের নবাংশপতির দশাবয়সে।', src: ['bj 24.14', 'bj 24.1'], sensitive: true });
    if (c.inH(2).some(c.benefic)) out.push({ name: 'দ্বিতীয়ে শুভগ্রহ', why: `দ্বিতীয়ে ${list(c.inH(2).filter(c.benefic))}`, phala: 'শ্লোকমতে পতির আগে নিজের মৃত্যু।', src: ['bj 24.14'], sensitive: true });
    if ([5, 7, 1, 4].includes(mo)) out.push({ name: 'চন্দ্রের রাশি ও সন্তান', why: `চন্দ্র ${RN[mo]}ে`, phala: 'অল্প সন্তান।', src: ['bj 24.14'] });
    const strongs = ['ju', 'ma', 've', 'me'].filter(k => c.strength(k) >= 0.5);
    if (strongs.length === 4 && even(L)) out.push({ name: 'ব্রহ্মবাদিনী যোগ', why: 'বৃহস্পতি, মঙ্গল, শুক্র, বুধ বলী; সম রাশি লগ্নে', phala: 'বহু শাস্ত্রে নিপুণা, খ্যাত, ব্রহ্মবাদিনী।', src: ['bj 24.15', 'lj 14.5'] });
    if (!even(L) && c.strength('sa') > 0 && c.strength('sa') < 0.5 && ['mo', 've', 'me'].every(k => c.strength(k) < 0.25) && ['su', 'ma', 'ju'].every(k => c.strength(k) >= 0.5))
      out.push({ name: 'পুরুষালি স্বভাবের যোগ', why: 'শনি মধ্যবলী, চন্দ্র-শুক্র-বুধ দুর্বল, বাকিরা বলী, বিষম লগ্ন', phala: 'পুরুষালি নারী।', src: ['bj 24.15'] });
    if (m7.length && c.inH(9).length) out.push({ name: 'প্রব্রজ্যা (নারী)', why: `সপ্তমে পাপগ্রহ, নবমে ${list(c.inH(9))}`, phala: `নবমস্থ গ্রহ (${list(c.inH(9))}) অনুযায়ী প্রব্রজ্যা।`, src: ['bj 24.16'] });
    out.push({ name: 'সাধারণ নিয়ম', phala: 'পুরুষের জন্মফলের যা নারীর পক্ষে সম্ভব তা তার, অসম্ভবগুলি তার পতির উপর বলবে। লগ্ন-চন্দ্র থেকে দেহ, সপ্তম থেকে সৌভাগ্য ও পতি।', src: ['bj 24.1', 'lj 14.1', 'lj 14.6'] });
    const AG = { 'সপ্তমে পাপগ্রহ': 1, 'সপ্তমে শুভ-পাপ মিশ্র': 1, 'অষ্টমে পাপগ্রহ': 1, 'দ্বিতীয়ে শুভগ্রহ': 1 };
    for (const it of out) if (AG[it.name]) { it.src = [...it.src, 'phd 11.3']; it.note = 'ফলদীপিকা ১১.৩-ও একমত।'; }
    return out.concat(phd11(c));
  }

  // ---------- female chart — Phaladīpikā 11 (the given Bengali; 11.9's second half from the Hindi vyākhyā) ----------
  // trimśāṃśa results (11.6–8): by the sign's lord, then the trimśāṃśa lord in the order ma, sa, ju, me, ve; [text, sensitive]
  const T30 = {
    ma: [['দুষ্টা', 1], ['দাসী/অসতী', 1], ['সুশীলা', 0], ['মায়াবিনী', 1], ['দূষণী', 1]],
    ve: [['বহুদোষা', 1], ['অন্যপতিগা', 1], ['পূজ্যা', 0], ['সুধী', 0], ['বিশ্রুতা', 0]],
    me: [['ছদ্মবতী', 1], ['ক্লীবতুল্যা', 1], ['সাধ্বী', 0], ['গুণাঢ্যা', 0], ['উৎসুক', 0]],
    mo: [['স্বচ্ছন্দা', 1], ['ভর্তৃঘাতিনী', 1], ['মহিতগুণা', 0], ['শিল্পিনী', 0], ['সাধুচরিত্রা', 0]],
    ju: [['গুণাঢ্যা', 0], ['জিতেন্দ্রিয়া', 0], ['অতিগুণা', 0], ['শিল্পজ্ঞা', 0], ['অতি সাধ্বী', 0]],
    sa: [['দাসী', 1], ['অন্যসক্তা', 1], ['পতিব্রতা', 0], ['অসতী', 1], ['নিঃসন্তান', 1]],
    su: [['দুর্ভার্যা', 1], ['হীনবৃত্তা', 1], ['রাজবধূ', 0], ['পুরুষচেষ্টাযুক্তা', 1], ['অন্যসক্তা', 1]] };
  const T30O = ['ma', 'sa', 'ju', 'me', 've'];
  const bnum = x => String(x).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  function phd11(c) {
    const out = [], L = c.L, mo = c.sign('mo');
    const bsign = s => ['me', 'ju', 've', 'mo'].includes(LORD[s]);
    const mal = h => c.inH(h).filter(c.malefic), ben = h => c.inH(h).filter(c.benefic);
    const s7 = (L + 6) % 12, n7 = (c.ch.lagna.vargas[9] + 6) % 12, good7 = [bsign(s7), bsign(n7)];
    // 11.1: what each house speaks of in a woman's chart
    const B1 = [[8, 'মাঙ্গল্য (সধবা থাকা)', true], [9, 'সন্তান'], [5, 'সন্তান'], [1, 'দেহসৌন্দর্য'], [7, 'পতি ও সৌভাগ্য'], [4, 'সতীত্ব', true]];
    for (const [h, t, sens] of B1) { const lord = LORD[(L + h - 1) % 12], b = ben(h), m = mal(h).filter(k => k !== lord);
      if (!b.length && !m.length) continue;
      out.push({ name: `${ORD[h]} ভাব — ${t} (ফলদীপিকা)`, why: [b.length && `শুভগ্রহ ${list(b)}`, m.length && `ভাবপতি ছাড়া পাপগ্রহ ${list(m)}`].filter(Boolean).join('; '),
        phala: b.length && !m.length ? `${t}-এর পক্ষে শুভ।` : m.length && !b.length ? `${t}-এর পক্ষে অশুভ।` : `${t} বিষয়ে মিশ্র ফল।`, src: ['phd 11.1'], sensitive: !!sens }); }
    // 11.2
    const lm = [L % 2 === 1, mo % 2 === 1];
    const benA = s2 => P7.some(k => c.benefic(k) && c.aspS(k, s2)), malJA = s2 => P9.some(k => c.malefic(k) && (c.sign(k) === s2 || c.aspS(k, s2)));
    if (lm[0] && lm[1] && benA(L) && benA(mo)) out.push({ name: 'লগ্ন ও চন্দ্র সম রাশিতে শুভদৃষ্ট (ফলদীপিকা)', why: `লগ্ন ${RN[L]}, চন্দ্র ${RN[mo]}`, phala: 'উত্তম পুত্র, পতি, অলংকার ও সম্পদ; সচ্চরিত্রা।', src: ['phd 11.2'] });
    if (!lm[0] && !lm[1] && malJA(L) && malJA(mo)) out.push({ name: 'লগ্ন ও চন্দ্র বিষম রাশিতে পাপযুক্ত/দৃষ্ট (ফলদীপিকা)', why: `লগ্ন ${RN[L]}, চন্দ্র ${RN[mo]}`, phala: 'পুরুষস্বভাবা, কুটিলমতি, পতির অবাধ্য ও দরিদ্রা।', src: ['phd 11.2'] });
    // 11.3: the husband by the seventh's sign and navāṃśa
    out.push({ name: 'পতি — সপ্তমের রাশি ও নবাংশ (ফলদীপিকা)', why: `সপ্তম ${RN[s7]} (${good7[0] ? 'শুভ' : 'পাপ'}গ্রহের রাশি), সপ্তমের নবাংশ ${RN[n7]} (${good7[1] ? 'শুভ' : 'পাপ'}গ্রহের)`,
      phala: good7[0] && good7[1] ? 'পতি কান্তিমান, যশস্বী, বিদ্বান ও ধনী।' : !good7[0] && !good7[1] ? 'শ্লোকমতে পতি কুরূপ, জড়, দ্যূতকার ও নিঃস্ব; দুজনের বিচ্ছেদের কথাও বলা।' : 'রাশি ও নবাংশ একরকম নয় — শুভ ও অশুভ দুই লক্ষণ মিশ্র।', src: ['phd 11.3'] });
    // 11.4
    if (c.H('mo') === 5 && [7, 5, 1, 4].includes(mo)) out.push({ name: 'পঞ্চমে চন্দ্র বৃশ্চিক/কন্যা/বৃষ/সিংহে (ফলদীপিকা)', why: `চন্দ্র পঞ্চমে ${RN[mo]}ে`, phala: 'অল্প সন্তান।', src: ['phd 11.4'] });
    else if ([7, 5, 1, 4].includes(mo)) out.push({ name: 'চন্দ্রের রাশি ও সন্তান — মতভেদ', why: `চন্দ্র ${RN[mo]}ে, কিন্তু পঞ্চমে নয়`, phala: 'ফলদীপিকা এই রাশিগুলিতে চন্দ্র পঞ্চমে থাকলে তবেই অল্পসন্তান বলে; বৃহজ্জাতক ২৪.১৪ ভাব না ধরেই বলে।', src: ['phd 11.4', 'bj 24.14'] });
    const SMS = ['sa', 'ma', 'su'];
    if (SMS.includes(LORD[s7]) || SMS.includes(LORD[n7])) out.push({ name: 'সপ্তম শনি-মঙ্গল-রবির রাশি/নবাংশে (ফলদীপিকা)', why: `সপ্তম ${RN[s7]}, নবাংশ ${RN[n7]}`, phala: 'শ্লোকমতে যোনিরোগের যোগ।', src: ['phd 11.4'], sensitive: true });
    const sm = s2 => ['sa', 'ma'].includes(LORD[s2]);
    const lmv = [[L, c.ch.lagna.vargas[9]], [mo, c.g.mo.vargas[9]], [c.sign('ve'), c.g.ve.vargas[9]]];
    if (mal(4).length || lmv.every(([a, b]) => sm(a) || sm(b))) out.push({ name: 'চতুর্থ ও সতীত্ব (ফলদীপিকা)', why: mal(4).length ? `চতুর্থে পাপগ্রহ ${list(mal(4))}` : 'লগ্ন, চন্দ্র ও শুক্র শনি-মঙ্গলের রাশি/নবাংশে', phala: 'শ্লোকে চরিত্র নিয়ে নিন্দার কথা।', src: ['phd 11.4'], sensitive: true });
    // 11.5
    if (good7[0] || good7[1]) out.push({ name: 'সপ্তম শুভক্ষেত্রে/নবাংশে (ফলদীপিকা)', why: `সপ্তম ${RN[s7]}, নবাংশ ${RN[n7]}`, phala: 'মঙ্গলবতী (সৌভাগ্যবতী)।', src: ['phd 11.5'] });
    const moIn = c.H('mo');
    if ([1, 4].includes(moIn) && P7.some(k => k !== 'mo' && c.benefic(k) && (c.sign(k) === mo || c.asp(k, 'mo')))) out.push({ name: `${ORD[moIn]} ভাবে শুভসম্বদ্ধ চন্দ্র (ফলদীপিকা)`, why: 'চন্দ্রের সঙ্গে বা দৃষ্টিতে শুভগ্রহ', phala: 'অতি সাধ্বী ও অতি গুণবতী।', src: ['phd 11.5'] });
    const tri = [...ben(5), ...ben(9)], trm = [...mal(5), ...mal(9)].filter(k => P7.includes(k) && c.strength(k) < 0.25);
    if (tri.length) out.push({ name: 'ত্রিকোণে শুভগ্রহ (ফলদীপিকা)', why: `পঞ্চম/নবমে ${list(tri)}`, phala: 'সুখ, পুত্র, সম্পদ ও গুণে যুক্তা।', src: ['phd 11.5'] });
    else if (trm.length) out.push({ name: 'ত্রিকোণে দুর্বল পাপগ্রহ (ফলদীপিকা)', why: `পঞ্চম/নবমে ${list(trm)}`, phala: 'শ্লোকমতে সন্তানহানির যোগ।', src: ['phd 11.5'], sensitive: true });
    // 11.6–8: trimśāṃśa of lagna and Moon, the stronger first
    const t30 = (nm, sg, d30) => ({ nm, sg, tl: LORD[d30], r: T30[LORD[sg]][T30O.indexOf(LORD[d30])] });
    const both = [t30('লগ্ন', L, c.ch.lagna.vargas[30]), t30('চন্দ্র', mo, c.g.mo.vargas[30])];
    const first = c.strength(LORD[L]) >= c.strength('mo') ? 0 : 1;
    for (const i of [first, 1 - first]) { const x = both[i];
      out.push({ name: `${x.nm}ের ত্রিংশাংশ (ফলদীপিকা)${i === first ? ' — বলী, প্রধান' : ''}`, why: `${x.nm} ${RN[x.sg]}ে (${GEN[LORD[x.sg]]} রাশি), ${GEN[x.tl]} ত্রিংশাংশে`,
        phala: `${x.r[0]}।`, src: ['phd 11.6-8'], sensitive: !!x.r[1] }); }
    // 11.9: the star of birth
    const MN = c.g.mo.nak, pd = c.g.mo.pada, lagB = P7.some(k => c.benefic(k) && (c.sign(k) === L || c.aspS(k, L)));
    const GH = { 17: 'পতির জ্যেষ্ঠ ভ্রাতার (ভাশুর)', 8: 'পতির মাতার (শাশুড়ি)', 18: 'পতির পিতার (শ্বশুর)', 15: 'পতির কনিষ্ঠ ভ্রাতার (দেওর)' };
    if (GH[MN] && !(MN === 15 && pd !== 4)) out.push({ name: 'ঘাতক নক্ষত্র (ফলদীপিকা)', why: `জন্মনক্ষত্র ${NAKN[MN]}${MN === 15 ? ' (চতুর্থ পাদ)' : ''}; লগ্ন ${lagB ? 'শুভসম্বদ্ধ' : 'শুভসম্বদ্ধ নয়'}`,
      phala: lagB ? 'লগ্ন শুভসম্বদ্ধ বলে দোষ কাটে।' : `শ্লোকমতে ${GH[MN]} পক্ষে অনিষ্ট।`, src: ['phd 11.9'], sensitive: !lagB });
    const NB = [13, 5, 8, 14, 23, 18, 2, 7];                 // Citrā, Ārdrā, Āśleṣā, Svātī, Śatabhiṣā, Mūla, Kṛttikā, Puṣya
    if (NB.includes(MN) && P9.some(k => c.malefic(k) && c.asp(k, 'mo'))) out.push({ name: 'জন্মনক্ষত্র পাপদৃষ্ট (ফলদীপিকা)', why: `${NAKN[MN]} নক্ষত্রে চন্দ্র, পাপদৃষ্টি`, phala: 'শ্লোকমতে সন্তান বা মাঙ্গল্য নিয়ে কষ্টের যোগ (হিন্দি ব্যাখ্যা থেকে অনুবাদ; শুভদৃষ্টিতে দোষ নেই)।', src: ['phd 11.9'], sensitive: true });
    // 11.10: sumaṅgalī
    const lords = [['চন্দ্ররাশিপতি', LORD[mo]], ['সপ্তমেশ', LORD[s7]], ['লগ্নেশ', LORD[L]], ['নবমেশ', LORD[(L + 8) % 12]]];
    const okL = lords.map(([n, k]) => ({ n, k, ok: P7.some(b => b !== k && c.benefic(b) && c.sign(b) === c.sign(k)) && ![6, 8, 12].includes(c.H(k)) && !c.asta(k) }));
    const b8 = ben(8).length > 0, cnt = okL.filter(x => x.ok).length;
    out.push({ name: 'সুমঙ্গলী যোগ (ফলদীপিকা)', why: `${okL.map(x => `${x.n} ${GN[x.k]} ${x.ok ? '✓' : '✗'}`).join(', ')}; অষ্টমে শুভগ্রহ ${b8 ? '✓' : '✗'}`,
      phala: cnt === 4 && b8 ? 'পতিপ্রিয়া, সুপুত্রবতী, বন্ধুদের মধ্যে পূজ্যা, পুণ্যকর্মে কুশলা, সৌন্দর্য ও ভাগ্যযুক্তা; চিরসুমঙ্গলী।' : `যোগ পূর্ণ নয় (চার পতির ${bnum(cnt)}টি শর্ত মেলে${b8 ? ', অষ্টম শুভযুক্ত' : ''}) — যত শর্ত মেলে, ফল তত অংশে।`,
      note: 'শর্ত: চারজন পতি শুভগ্রহের সঙ্গে, দুঃস্থান (৬/৮/১২) ছাড়া, অস্ত নয় — "সুস্থান" ও "ভাস্বর"-এর এই অর্থ এখানে ধরা।', src: ['phd 11.10'] });
    out.push({ name: 'ঋতু ও গর্ভাধানের কাল (ফলদীপিকা)', phala: 'স্ত্রীর জন্মরাশি থেকে অনুপচয়ে (১, ২, ৪, ৫, ৭, ৮, ৯, ১২) চন্দ্র মঙ্গলদৃষ্ট হলে সেই ঋতু গর্ভফলপ্রদ; পরে পুরুষের জন্মরাশি থেকে উপচয়ে (৩, ৬, ১০, ১১) চন্দ্র বৃহস্পতিদৃষ্ট হলে পর্বদিন বাদ দিয়ে শুভ লগ্নে নিষেক।', src: ['phd 11.11'] });
    return out;
  }

  // ---------- summary by subject ----------
  const AREAS = [
    ['deha', 'দেহ, রূপ ও স্বভাব', 1], ['dhana', 'ধন ও কুটুম্ব', 2], ['sahaja', 'ভাইবোন ও পরাক্রম', 3], ['sukha', 'মাতা, গৃহ, বাহন ও সুখ', 4],
    ['putra', 'বিদ্যা, বুদ্ধি ও সন্তান', 5], ['ripu', 'শত্রু, ঋণ ও রোগ', 6], ['kalatra', 'বিবাহ ও দাম্পত্য', 7], ['ayu', 'আয়ু ও গূঢ় বিষয়', 8],
    ['bhagya', 'ভাগ্য, ধর্ম ও পিতা', 9], ['karma', 'কর্ম, জীবিকা ও মান', 10], ['labha', 'লাভ ও আয়', 11], ['vyaya', 'ব্যয়, প্রবাস ও মোক্ষ', 12]];
  const SEC_AREA = { mahapurusha: ['deha', 'karma'], raja: ['karma', 'bhagya'], chandra: ['deha', 'dhana'], surya: ['deha'], nabhasa: ['deha'], dhana: ['dhana', 'labha'], daridrya: ['dhana'], pravrajya: ['vyaya', 'bhagya'] };
  const KEY_AREA = { gk1: ['deha', 'karma'], gk2: ['deha', 'karma'], amala: ['karma'], subha: ['deha'], asubha: ['deha'], papakartari: ['deha'], subhakartari: ['deha'], parvata1: ['bhagya'], parvata2: ['bhagya'],
    kahala: ['karma'], camara: ['karma', 'putra'], sankha: ['dhana', 'kalatra'], bheri: ['dhana', 'kalatra'], mrdanga: ['deha'], srinatha: ['karma'], sarada: ['putra'], matsya: ['putra'], kurma: ['karma'],
    khadga: ['bhagya'], lakshmi: ['dhana', 'bhagya'], kusuma: ['karma'], parijata: ['karma'], kalanidhi: ['putra'], lagnadhi: ['putra', 'karma'], mosun: ['putra'], adhi: ['karma'], bj10: ['karma'], phd5: ['karma'] };
  const NEG = /^(asubha|papakartari|kemadruma|novasu|bp24|lj12\.a4|bj11\.1$)/;
  function areas(base, d, dr, bal, av, b16, bp5, sn, jm, an) {
    const all = Object.entries(base.sections).filter(([s]) => s !== 'ayu').flatMap(([s, its]) => its.map(it => ({ ...it, _sec: s })));
    const lords = d ? [d.maha, d.antara] : [];
    return AREAS.map(([k, name, n]) => {
      const bl = base.bhavaLagna[n - 1], bm = base.bhavaMoon[n - 1];
      const plus = [...bl.plus.map(x => ({ ...x, from: 'লগ্ন' })), ...bm.plus.map(x => ({ ...x, from: 'চন্দ্র' }))];
      const minus = [...bl.minus.map(x => ({ ...x, from: 'লগ্ন' })), ...bm.minus.map(x => ({ ...x, from: 'চন্দ্র' }))];
      // argalā on the bhāva (Bṛhatparāśara 10): free benefic argalā helps, free malefic argalā reduces
      const ag = dr && dr.argala[n - 1];
      if (ag && ag.verdict === 'শুভ') plus.push({ t: 'বাধাহীন শুভ অর্গলা', src: ['bphs 10.30'], from: 'লগ্ন' });
      if (ag && ag.verdict === 'পাপ') minus.push({ t: 'বাধাহীন পাপ অর্গলা', src: ['bphs 10.30'], from: 'লগ্ন' });
      // bhāva-bala rank (Bṛhatparāśara 42.32–37)
      const rk = bal ? bal.rank.indexOf(n) : -1;
      if (rk >= 0 && rk < 3) plus.push({ t: `ভাববল বারোটির মধ্যে ${['প্রথম', 'দ্বিতীয়', 'তৃতীয়'][rk]}`, src: ['bphs 42.32-37'], from: 'লগ্ন' });
      // avasthā (Bṛhatparāśara 25.31, 25.160–161, 25.166–167)
      if (av) for (const a of av.list.filter(a => a.house === n)) {
        if (a.laj.some(x => x === 'ক্ষুধিত' || x === 'ক্ষোভিত')) minus.push({ t: `${GN[a.k]} ক্ষুধিত/ক্ষোভিত অবস্থায় এই ভাবে`, src: ['bphs 25.31'], from: 'লগ্ন' });
      }
      if (av) for (const b of av.bhava.filter(b => !b.sensitive && b.name.startsWith(['', 'লগ্নে', 'দ্বিতীয়ে', 'তৃতীয়ে', 'চতুর্থে', 'পঞ্চমে', 'ষষ্ঠে', 'সপ্তমে', 'অষ্টমে', 'নবমে', 'দশমে', 'একাদশে', 'দ্বাদশে'][n] + ' ')))
        (/নষ্ট|দুঃখ|নয়/.test(b.phala) ? minus : plus).push({ t: `${b.name} — ${b.phala.replace(/।$/, '')}`, src: b.src, from: 'লগ্ন' });
      // Bṛhatparāśara 16 combinations of this bhāva
      // sarvāṣṭaka rekhās of the bhāva (Bṛhatparāśara 45.s6.47–48)
      if (an) { const r = an.rows[n - 1]; if (r.v > 30) plus.push({ t: `সর্বাষ্টকে ${r.v} রেখা (৩০-এর বেশি)`, src: ['bphs 45.s6.47-48'], from: 'লগ্ন' }); else if (r.v <= 25) minus.push({ t: `সর্বাষ্টকে ${r.v} রেখা (২৫ বা কম)`, src: ['bphs 45.s6.47-48'], from: 'লগ্ন' }); }
      if (jm && n === 10) for (const it of jm.raja.filter(it => it.pol > 0)) plus.push({ t: it.name + ' — ' + it.phala.replace(/।$/, ''), src: it.src, from: 'জৈমিনি' });
      if (sn) for (const it of (n === 5 ? sn.santana : n === 9 ? sn.bhagya : []).filter(it => !it.sensitive && it.pol))
        (it.pol > 0 ? plus : minus).push({ t: `${it.name} — ${it.phala.replace(/।$/, '')}`, src: it.src, from: 'লগ্ন' });
      if (bp5) for (const it of bp5[n - 1].items.filter(it => !it.sensitive && it.pol))
        (it.pol > 0 ? plus : minus).push({ t: `${it.name} — ${it.phala.replace(/।$/, '')}`, src: it.src, from: 'লগ্ন' });
      if (b16) for (const it of b16[n - 1].items.filter(it => !it.sensitive && it.pol))
        (it.pol > 0 ? plus : minus).push({ t: `${it.name} — ${it.phala.replace(/।$/, '')}`, src: it.src, from: 'লগ্ন' });
      if (rk >= 9) minus.push({ t: `ভাববল বারোটির মধ্যে শেষ দিকে (${['দশম', 'একাদশ', 'দ্বাদশ'][rk - 9]})`, src: ['bphs 42.32-37'], from: 'লগ্ন' });
      const yogas = all.filter(it => (KEY_AREA[it.key] || (it.key.startsWith('bphs20') || it.key.startsWith('bj11') ? ['karma', 'bhagya'] : null) || SEC_AREA[it._sec] || []).includes(k) && !it.sensitive);
      const ypos = yogas.filter(it => !NEG.test(it.key) && it._sec !== 'daridrya'), yneg = yogas.filter(it => NEG.test(it.key) || it._sec === 'daridrya');
      const score = plus.length - minus.length + ypos.length - yneg.length;
      const verdict = score >= 3 ? 'অনুকূল' : score <= -3 ? 'প্রতিকূল' : 'মিশ্র';
      const act = d ? lords.filter((L, i) => i === 0 || L !== lords[0]).map(L => {
        const why = [bl.lord === L && 'ভাবেশ', bl.occ.some(o => o.k === L) && 'ভাবস্থ', bl.karaka.k === L && 'কারক'].filter(Boolean);
        return why.length ? `${GN[L]} (${why.join(', ')})` : null; }).filter(Boolean) : [];
      return { k, name, n, sensitive: k === 'ayu', plus, minus, ypos: ypos.map(it => it.name), yneg: yneg.map(it => it.name), score, verdict,
        karaka: bl.karaka, lord: bl.lord, lordHouse: bl.lordHouse, b17: bl.b17, active: act, sig: bl.sig };
    });
  }

  function evaluate2(ch, base, opts = {}) {
    const c = R.context(ch);
    const d = dasha(c, ch, opts.at), dr = D.evaluate(ch, c), bl = BL.evaluate(ch, c, dr), jm = JM.evaluate(ch, c, bl);
    ch._up = jm.up;
    const av = AV.evaluate(ch, c), b16 = B16.evaluate(ch, c, bl, av), bp5 = BP5.evaluate(ch, c, bl, av), sn = SN.evaluate(ch, c, bl, av), an = AN.evaluate(ch, c);
    // avasthā of the daśā lords — the dīptādi and śayanādi results are given for the daśā (Bṛhatparāśara 25.9–17)
    for (const [L, arr] of [[d.maha, d.mahaItems], [d.antara, d.antaraItems]]) {
      const a = av.items.find(x => x.k === L);
      if (a) arr.push(...a.items.filter(it => /^(দীপ্তাদি|শয়নাদি|বালাদি)/.test(it.name)).map(it => ({ ...it, name: `${GN[L]} — ${it.name}` })));
    }
    bl.items = BL.items(bl, GN);
    // strength of the running daśā lords (iṣṭa-kaṣṭa, viṃśopaka) — Bṛhatparāśara 43, 6.32
    for (const [L, arr] of [[d.maha, d.mahaItems], [d.antara, d.antaraItems]]) if (L !== 'ra' && L !== 'ke')
      arr.push(...bl.items.filter(it => (it.group === 'ik' || it.group === 'vims') && it.k === L));
    const dashaAll = {}; for (const k of VO) dashaAll[k] = dashaInfo(c, k);
    return { dashaAll, graha: grahaPhala(c), dasha: d, stri: opts.gender === 'f' ? stri(c) : null, areas: areas(base, d, dr, bl, av, b16, bp5, sn, jm, an), anishta: an, santana: sn, jaimini: jm, drishti: dr, bala: bl, avastha: av, bhava16: b16, bhp5: bp5 };
  }

  const Rules2 = { T30, evaluate2, VO, PAIR, RASHI, NAKP, BHP_SEC };
  root.Rules2 = Rules2;
  if (typeof module !== 'undefined') module.exports = Rules2;
})(typeof window !== 'undefined' ? window : globalThis);
