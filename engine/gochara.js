// Gochara (transits).
//   classical, main ...... Bṛhatsaṃhitā 103: houses from the janma-rāśi (4), results of each graha in each house (5–45),
//                          time within the sign (49–50), aspects and weakness (52–53), Mercury and Moon follow company (54, 56),
//                          Saturn under the Sun's rays (55), worship for adverse transits (47–48)
//   aṣṭakavarga .......... Bṛhajjātaka 9.8, Laghujātaka 11.15, Bṛhatparāśara 45.s6.55–56: the transiting graha's own bindus
//   timing ............... Bṛhatparāśara 31 (piṇḍa), 32 / 45.s6 (Saturn's nakṣatra for each relation; the years of 32.46–48)
//   modern, kept apart ... Gochara Phaladarpaṇa (Gaur, 2017): Phaladīpikā table (3), vedha (4.10–21), sāḍhesātī (5.17–20)
(function (root) {
  const R = root.Rules || (typeof require !== 'undefined' && (require('./context.js')));
  const V = root.Vichara || (typeof require !== 'undefined' && require('./vichara.js'));
  const SWE = () => root.SWE || (typeof require !== 'undefined' && require('./swe.js'));
  const Jy = () => root.Jyotish || (typeof require !== 'undefined' && require('./jyotish.js'));
  const { LORD, UCCA, NAT } = V;
  const GN = R.GN, RN = R.RN;
  const GEN = { su: 'রবির', mo: 'চন্দ্রের', ma: 'মঙ্গলের', me: 'বুধের', ju: 'বৃহস্পতির', ve: 'শুক্রের', sa: 'শনির', ra: 'রাহুর', ke: 'কেতুর' };
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], P9 = [...P7, 'ra', 'ke'];
  const norm = x => ((x % 360) + 360) % 360;
  const bn = x => String(x).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const ORDN = ['', '১ম', '২য়', '৩য়', '৪র্থ', '৫ম', '৬ষ্ঠ', '৭ম', '৮ম', '৯ম', '১০ম', '১১শ', '১২শ'];
  const ORDL = ['', 'জন্মরাশিতে', 'দ্বিতীয়ে', 'তৃতীয়ে', 'চতুর্থে', 'পঞ্চমে', 'ষষ্ঠে', 'সপ্তমে', 'অষ্টমে', 'নবমে', 'দশমে', 'একাদশে', 'দ্বাদশে'];
  const NAKN = ['অশ্বিনী', 'ভরণী', 'কৃত্তিকা', 'রোহিণী', 'মৃগশিরা', 'আর্দ্রা', 'পুনর্বসু', 'পুষ্যা', 'অশ্লেষা', 'মঘা', 'পূর্বফাল্গুনী', 'উত্তরফাল্গুনী', 'হস্তা', 'চিত্রা', 'স্বাতী', 'বিশাখা', 'অনুরাধা', 'জ্যেষ্ঠা', 'মূলা', 'পূর্বাষাঢ়া', 'উত্তরাষাঢ়া', 'শ্রবণা', 'ধনিষ্ঠা', 'শতভিষা', 'পূর্বভাদ্রপদ', 'উত্তরভাদ্রপদ', 'রেবতী'];

  // ---- Bṛhatsaṃhitā 103.4: favourable houses from the janma-rāśi (the 11th good for all; Venus bad only in 6, 7, 10) ----
  const GOOD = { su: [3, 6, 10, 11], mo: [1, 3, 6, 7, 10, 11], ma: [3, 6, 11], sa: [3, 6, 11], ju: [2, 5, 7, 9, 11], me: [2, 4, 6, 8, 10, 11], ve: [1, 2, 3, 4, 5, 8, 9, 11, 12] };
  const MIXED = { ma: [10] };   // 103.17: Mars in the 10th gives mixed results
  // verse of the result of graha k in house h (103.5–45)
  const VR = {
    su: h => 5 + Math.floor((h - 1) / 4), mo: h => 8 + Math.floor((h - 1) / 4),
    ma: h => [11, 11, 12, 13, 14, 15, 16, 16, 16, 17, 17, 18][h - 1], me: h => [19, 20, 20, 21, 21, 22, 22, 22, 23, 23, 24, 24][h - 1],
    ju: h => [25, 25, 26, 26, 27, 28, 29, 30, 30, 31, 31, 31][h - 1], ve: h => [32, 33, 34, 34, 35, 36, 36, 36, 37, 37, 38, 38][h - 1],
    sa: h => [39, 40, 41, 42, 43, 43, 44, 44, 44, 45, 45, 45][h - 1],
  };
  const PH = {
    su: ['পরিশ্রম, ধনক্ষয়, উদররোগ, পথক্লেশ', 'ধনহানি, অসুখ, প্রতারণা, চোখের রোগ', 'পদলাভ, ধনসঞ্চয়, আনন্দ, আরোগ্য, শত্রুনাশ', 'রোগ, ভোগে বারবার বাধা', 'রোগ ও শত্রুজনিত পীড়া', 'রোগ, শত্রু ও শোকের নাশ', 'পথচলা, উদররোগের ভয়, দীনতা', 'রোগ ও ভয়, দাম্পত্যে প্রতিকূলতা', 'বিপদ, দীনতা, রোগ, ধন ও চেষ্টায় বাধা', 'বড় জয়, ক্রমে কর্মসিদ্ধি', 'জয়, পদ, মান, বিভব, রোগনাশ', 'কেবল সদাচারীর চেষ্টাই সফল'],
    mo: ['উত্তম অন্ন, শয্যা, বস্ত্র', 'মান ও ধনের ক্ষয়, বাধা', 'বস্ত্র, দাম্পত্যসুখ, ধন, জয়, সুখ', 'অবিশ্বাস ও ভয়', 'দীনতা, ব্যাধি, শোক, পথে বাধা', 'ধন, সুখ, শত্রু ও রোগের ক্ষয়', 'যান, মান, শয্যা, অন্ন, ধনলাভ', 'ভয়', 'বন্ধন, উদ্বেগ, শ্রম, উদররোগ', 'আজ্ঞা ও কর্মে সিদ্ধি', 'বৃদ্ধি, বন্ধুসংযোগ, ধন, আনন্দ', 'দোষ ও ব্যয়'],
    ma: ['আঘাতের আশঙ্কা', 'রাজপীড়া, কলহ, শত্রু, পিত্ত-আগুন-চোর-রোগের কষ্ট', 'লাভ, দীপ্তি, আজ্ঞা, ধন, ধাতু ও বস্ত্র', 'জ্বর, উদররোগ, রক্তবিকার; কুসঙ্গে অশুভ', 'শত্রু, রোগ, ক্রোধ, ভয়, সন্তান-চিন্তা; মান অস্থির', 'শত্রুভয় ও কলহমুক্তি, সোনা-প্রবাল-তামা লাভ', 'দাম্পত্য-কলহ, চোখ ও উদরের রোগ', 'রক্তক্ষরণের আশঙ্কা, ধন ও মানের ক্ষয়', 'অপমান, ধননাশ, ক্লান্তি, ধীরগতি', 'মিশ্র ফল', 'নানা ধনলাভ, জয়', 'নানা ব্যয়, অনর্থ, স্ত্রীর রাগ, পিত্ত, চোখের ব্যথা'],
    me: ['কটু বাক্য, পরনিন্দা, ভেদ, কলহে ধনহানি', 'অপমান, তবে ধনলাভ', 'বন্ধুলাভ, কিন্তু রাজা ও শত্রুর ভয়', 'স্বজন ও পরিবারের বৃদ্ধি, ধনাগম', 'সন্তান ও স্ত্রীর সঙ্গে বিবাদ', 'সৌভাগ্য, জয়, উন্নতি', 'বিবর্ণতা, অতিকলহ', 'জয়, সন্তান, বস্ত্র, ধন, নৈপুণ্য, আনন্দ', 'বাধা', 'শত্রুনাশ, ধন, গৃহসুখ', 'ধন, সন্তান, সুখ, বন্ধু, বাহন, লাভ, মধুর বাক্য', 'শত্রু, অপমান, রোগ; ভোগে অক্ষমতা'],
    ju: ['ধন ও বুদ্ধির হানি, স্থানচ্যুতি, কলহ', 'ধনলাভ, শত্রুমুক্তি, দাম্পত্যসুখ', 'স্থানভ্রংশ, কাজে বাধা', 'আত্মীয়জনিত ক্লেশ, অশান্তি', 'পরিজন, মঙ্গল, সন্তান, বাহন, সোনা, গৃহ, বস্ত্র', 'কিছুতেই মনে সুখ নেই', 'শয্যা, দাম্পত্যসুখ, ধন, অন্ন, বাহন, মধুর বাক্য, বুদ্ধি', 'বন্ধন, ব্যাধি, শোক, পথক্লেশ', 'নৈপুণ্য, আজ্ঞা, সন্তান, কর্ম ও ধনে সিদ্ধি', 'স্থান, আরোগ্য ও ধনের হানি', 'স্থান, আরোগ্য ও ধনলাভ', 'পথে দুঃখ'],
    ve: ['ভোগের উপকরণ, সুগন্ধ, বস্ত্র, শয্যা, গৃহ, অন্ন', 'সন্তান, ধন, ধান্য, রাজানুগ্রহ, পরিবারের হিত', 'আজ্ঞা, ধন, মান, পদ, বস্ত্র, শত্রুক্ষয়', 'বন্ধুসমাগম, শক্তি', 'গুরুজনের সন্তোষ, আত্মীয়, সন্তান, ধন, বন্ধুর সাহায্য', 'অপমান, রোগ, তাপ', 'স্ত্রীর কারণে অশুভ', 'গৃহ ও সামগ্রী, লক্ষ্মী', 'ধর্ম, দাম্পত্য, সুখ, ধন, বস্ত্র', 'অপমান ও কলহ', 'বন্ধু, ধন, অন্ন, সুগন্ধ', 'ধন-বস্ত্রের আগম, তবে অস্থায়ী'],
    sa: ['বিপদ, স্বজনবিচ্ছেদ, গৃহহীনতা, প্রবাস, দীনতা', 'দেহে সুখহীনতা, বলক্ষয়, অস্থায়ী ধন', 'ধন, বাহন, গৃহ, অপরিমিত সুখ, রোগমুক্তি, শত্রুজয়', 'বন্ধু, ধন, স্ত্রী থেকে বিচ্ছেদ, মনে কুটিলতা', 'সন্তান ও ধনহানি, কলহ', 'শত্রু ও রোগ নষ্ট, সুখভোগ', 'পথক্লেশ', 'স্ত্রী-সন্তানে কষ্ট, দীনতা', 'শত্রুতা, হৃদ্‌রোগ, বন্ধন, ধর্মলোপ', 'কর্মপ্রাপ্তি, কিন্তু ধনক্ষয় ও কীর্তিহানি', 'তীক্ষ্ণতা, পরধন লাভ', 'শোকের ঢেউ'],
  };
  const PUJA = { su: 'লাল ফুল, গন্ধ, তামা, সোনা, বৃষ, বকুলফুল', ma: 'লাল ফুল, গন্ধ, তামা, সোনা, বৃষ, বকুলফুল', mo: 'গাভী', ve: 'সাদা ফুল, রুপো, মিষ্টি', sa: 'কালো দ্রব্য', me: 'মণি, রুপো, তিলক-ফুল', ju: 'হলুদ দ্রব্য' };

  // ---- modern: Gochara Phaladarpaṇa 3 (Phaladīpikā table) first row of each graha; 4.13–19 vedha ----
  const GPD_ROW = { su: 6, mo: 23, ma: 42, me: 57, ju: 73, ve: 88, sa: 104, ra: 119, ke: 119 };
  const VEDHA = { su: { 3: 9, 6: 12, 10: 4, 11: 5 }, mo: { 1: 5, 3: 9, 6: 12, 7: 2, 10: 4, 11: 5 }, ma: { 3: 12, 6: 9, 11: 5 }, me: { 2: 5, 4: 3, 6: 9, 8: 7, 10: 8, 11: 12 },
    ju: { 2: 12, 5: 4, 7: 3, 9: 10, 11: 8 }, ve: { 1: 8, 2: 7, 3: 1, 4: 10, 5: 9, 8: 5, 9: 11, 11: 3, 12: 6 }, sa: { 3: 12, 6: 9, 11: 5 } };
  VEDHA.ra = VEDHA.su; VEDHA.ke = VEDHA.su;
  const NO_VEDHA = [['su', 'sa'], ['mo', 'me']];


  // ---- Phaladīpikā 26: gochara from the janma-rāśi, with vedha, and the nakṣatra methods ----
  const PGOOD = { ...GOOD, ra: [3, 6, 10, 11], ke: [3, 6, 10, 11] };                       // 26.2 (Rāhu-Ketu like the Sun)
  // 26.3–8: good house → its vedha house (Hindi vyākhyā lists the pairs in this order; Narada quoted alike)
  const PVEDHA = { su: { 11: 5, 3: 9, 10: 4, 6: 12 }, mo: { 7: 2, 1: 5, 6: 12, 11: 8, 10: 4, 3: 9 }, ma: { 3: 12, 11: 5, 6: 9 }, sa: { 3: 12, 11: 5, 6: 9 },
    me: { 2: 5, 4: 3, 6: 9, 8: 1, 10: 8, 11: 12 }, ju: { 2: 12, 11: 8, 9: 10, 5: 4, 7: 3 }, ve: { 1: 8, 2: 7, 3: 1, 4: 10, 5: 9, 8: 5, 9: 11, 12: 6, 11: 3 } };
  const PNO = { su: 'sa', sa: 'su', mo: 'me', me: 'mo' };                                   // 26.3, 4, 5, 6
  // Praśnamārga 22.46–51: the same pairs; Rāhu-Ketu take Saturn's (22.51), so their good houses are 3, 6, 11 (22.55 table)
  const PMV = { ...PVEDHA, ra: PVEDHA.sa, ke: PVEDHA.sa }, PMGOOD = { ...GOOD, ra: GOOD.sa, ke: GOOD.sa };
  const PMVV = { su: 46, mo: 47, ma: 48, sa: 48, me: 48, ju: 49, ve: 50, ra: 51, ke: 51 };
  const PMPAPA = ['su', 'ma', 'sa', 'ra', 'ke'];  // 22.53 "pāpa" read as the natural malefics (interpretive choice)
  const PVV = { su: 3, mo: 4, ma: 5, sa: 5, me: 6, ju: 7, ve: 8 };
  // 26.9–24: the result in each house from the janma-rāśi (the given Bengali); [text, verse, sensitive]
  const P26 = {
    su: [['ক্লান্তি, বিভবক্ষয়, ক্রোধ, রোগ ও ভ্রমণ', 9], ['বিত্তনাশ, অসুখ ও প্রতারণা', 9], ['পদপ্রাপ্তি, ধনসঞ্চয়, আনন্দ, আরোগ্য ও শত্রুনাশ', 9], ['রোগ ও ভোগবিঘ্ন', 9], ['চিত্তক্ষোভ, রোগ ও মোহ', 10], ['রোগনাশ, শত্রুক্ষয় ও শোকমুক্তি', 10], ['পথভ্রমণ, উদর-গুহ্যরোগ ও দীনতা', 10], ['রোগ, ত্রাস, কলহ, রাজভয় ও তাপ', 10], ['বিপদ, দীনতা, বিরহ ও উদ্যমহীনতা', 11], ['মহৎ কর্মসিদ্ধি', 11], ['স্থান, মান, বিভব ও রোগনাশ', 11], ['ক্লেশ, বিত্তক্ষয়, মিত্রবিরোধ ও জ্বর', 11]],
    mo: ['ভাগ্যোদয়', 'অর্থহানি', 'জয়', 'ভয়', 'শোক', 'আরোগ্য', 'সুখ', 'অনিষ্ট', 'রোগ', 'ইষ্টসিদ্ধি', 'আনন্দ', 'ব্যয়'].map(t => [t, 12]),
    ma: [['অন্তঃশোক, স্বজনবিরহ ও রক্তপিত্তরোগ', 13], ['ভয়, বাক্-দোষ ও অর্থক্ষয়', 13], ['ধৈর্য, জয় ও স্বর্ণালঙ্কার লাভ', 13], ['স্থানভ্রংশ, উদররোগ ও বন্ধুদুঃখ', 13], ['জ্বর, দুশ্চিন্তা, পুত্রব্যথা ও কলহ', 14], ['শত্রু ও কলহ নিবৃত্তি, রোগশান্তি, বিজয় ও ধনাগম', 14], ['পত্নীকলহ, চক্ষু ও উদররোগ', 15], ['জ্বর, রক্তক্ষরণ ও ধন-মান হানি', 15], ['পরাজয়, অর্থনাশ ও ধাতুক্ষয়জনিত দৌর্বল্য', 15], ['দুশ্চেষ্টা, কর্মবিঘ্ন ও শ্রম', 16], ['ধন, আরোগ্য ও ভূমিবৃদ্ধি', 16], ['অর্থনাশ ও উষ্ণরোগজনিত সন্তাপ', 16]],
    me: ['বিত্তক্ষয়', 'শ্রীলাভ', 'শত্রুভয়', 'ধনপ্রাপ্তি', 'ভার্যা-পুত্র কলহ', 'বিজয়', 'বিরোধ', 'পুত্র ও অর্থলাভ', 'বিঘ্ন', 'অশেষ সুখ', 'পুষ্টি', 'পরাজয় ও ভয়'].map(t => [t, 17]),
    ju: [['দেশত্যাগ, অর্থহানি ও শত্রুতা', 18], ['ধনলাভ, কুটুম্বসুখ ও বাক্-সিদ্ধি', 18], ['স্থাননাশ, প্রিয়বিয়োগ, কর্মবিঘ্ন ও রোগ', 18], ['বন্ধুজনিত দুঃখ, দীনতা ও চতুষ্পদ ভয়', 18], ['পুত্রলাভ, সজ্জনসঙ্গ ও রাজানুকূল্য', 19], ['শত্রু, জ্ঞাতি ও রোগপীড়া', 19], ['শুভযাত্রা, পত্নীসুখ ও পুত্রলাভ', 19], ['পথক্লেশ, অরিষ্ট ও ধননাশ', 19], ['সর্বসৌভাগ্যসিদ্ধি', 20], ['অর্থ, স্থান ও পুত্রপীড়া', 20], ['পুত্র, স্থান ও মানলাভ', 20], ['অর্থজনিত দুঃখ ও ভয়', 20]],
    ve: ['বিষয়ভোগ', 'বিত্তসিদ্ধি', 'বিভূতি', 'সুখ ও মিত্রবৃদ্ধি', 'পুত্রলাভ', 'বিপত্তি', 'যুবতীপীড়া (স্ত্রীকষ্ট)', 'সম্পদ', 'সুখপ্রাপ্তি', 'কলহ', 'অভয় ও সুখ', 'অর্থপ্রাপ্তি'].map(t => [t, 21]),
    sa: [['রোগ ও অশৌচক্রিয়া', 22, true], ['ধন-পুত্র হানি', 22], ['স্থান, ভৃত্য ও অর্থলাভ', 22], ['স্ত্রী-বন্ধু-অর্থনাশ', 22], ['ধন-পুত্র-বুদ্ধিভ্রংশ', 22], ['সর্বসুখ', 22], ['স্ত্রীরোগ, ভ্রমণ ও ভয়', 22], ['পুত্র-পশু-মিত্র-ধননাশ ও রোগপীড়া', 22], ['দারিদ্র্য, ধর্মবিঘ্ন ও পিতৃতুল্য ব্যক্তির বিয়োগ', 23, true], ['অসৎ কর্মে প্রবৃত্তি, মানভঙ্গ ও রোগ', 23], ['সুখ, বহু বিভব ও কীর্তি', 23], ['বৃথা পরিশ্রম, শত্রু কর্তৃক ধনহরণ ও স্ত্রী-পুত্রের ব্যাধি', 23]],
    ra: [['দেহক্ষয়', 24], ['বিত্তনাশ', 24], ['সুখ', 24], ['দুঃখ', 24], ['অর্থনাশ', 24], ['সুখ', 24], ['নাশ', 24], ['মৃত্যুভয়', 24, true], ['হানি', 24], ['লাভ', 24], ['সৌভাগ্য', 24], ['ব্যয়', 24]],
  };
  P26.ke = P26.ra;
  // 26.25: the part of the sign in which the result is felt
  const P25 = { su: [0, 10], ma: [0, 10], ju: [10, 20], ve: [10, 20], mo: [20, 30], sa: [20, 30] };
  // 26.26–28 saptaśalākā: 28 nakṣatras with Abhijit; the 14 facing pairs (as listed in the Bengali)
  const N28 = ['অশ্বিনী', 'ভরণী', 'কৃত্তিকা', 'রোহিণী', 'মৃগশিরা', 'আর্দ্রা', 'পুনর্বসু', 'পুষ্যা', 'অশ্লেষা', 'মঘা', 'পূর্বফাল্গুনী', 'উত্তরফাল্গুনী', 'হস্তা', 'চিত্রা', 'স্বাতী', 'বিশাখা', 'অনুরাধা', 'জ্যেষ্ঠা', 'মূলা', 'পূর্বাষাঢ়া', 'উত্তরাষাঢ়া', 'অভিজিৎ', 'শ্রবণা', 'ধনিষ্ঠা', 'শতভিষা', 'পূর্বভাদ্রপদ', 'উত্তরভাদ্রপদ', 'রেবতী'];
  const SS = [['কৃত্তিকা', 'শ্রবণা'], ['রোহিণী', 'অভিজিৎ'], ['মৃগশিরা', 'উত্তরাষাঢ়া'], ['আর্দ্রা', 'পূর্বাষাঢ়া'], ['পুনর্বসু', 'মূলা'], ['পুষ্যা', 'জ্যেষ্ঠা'], ['অশ্লেষা', 'অনুরাধা'], ['মঘা', 'ভরণী'], ['পূর্বফাল্গুনী', 'অশ্বিনী'], ['উত্তরফাল্গুনী', 'রেবতী'], ['হস্তা', 'উত্তরভাদ্রপদ'], ['চিত্রা', 'পূর্বভাদ্রপদ'], ['স্বাতী', 'শতভিষা'], ['বিশাখা', 'ধনিষ্ঠা']];
  const n28 = lon => { lon = norm(lon); if (lon >= 276 + 40 / 60 && lon < 280 + 53 / 60 + 20 / 3600) return 21; const k = Math.floor(lon / (360 / 27)); return k <= 20 ? k : k + 1; };
  const k28 = k27 => k27 <= 20 ? k27 : k27 + 1;
  // 26.28: the native's special stars counted from the janma-nakṣatra
  const TARA = [[1, 'জন্ম'], [3, 'বিপৎ'], [5, 'প্রত্যরি'], [7, 'বধ'], [10, 'কর্ম'], [19, 'আধান'], [23, 'বৈনাশিক']];
  // 26.35–40 aṅga: [count of stars, limb, result, sensitive]; the count runs from the janma-nakṣatra to the graha's (the Hindi table)
  const ANGA = {
    su: [[1, 'মুখ', 'বিনাশ'], [4, 'মস্তক', 'বিপুল ধনাগম'], [4, 'বক্ষ', 'বিজয়, সাফল্য'], [4, 'ডান হাত', 'অর্থলাভ'], [6, 'দুই পা', 'ধনক্ষয়'], [4, 'বাঁ হাত', 'রোগপীড়া'], [2, 'দুই চোখ', 'লাভ'], [2, 'গুহ্যাঙ্গ', 'মৃত্যুভয়', 1]],
    mo: [[2, 'মুখ', 'অত্যধিক ভয়'], [4, 'মস্তক', 'কুশল'], [2, 'পৃষ্ঠ', 'শত্রুজয়'], [2, 'দুই চোখ', 'অর্থলাভ'], [5, 'হৃদয়', 'আত্মসুখ'], [3, 'বাঁ হাত', 'বিরোধ'], [6, 'দুই পা', 'বিদেশযাত্রা'], [3, 'ডান হাত', 'অর্থলাভ']],
    ma: [[2, 'মুখ', 'মৃত্যুভয়', 1], [6, 'দুই পা', 'বিগ্রহ'], [3, 'বক্ষ', 'জয়'], [4, 'বাঁ হাত', 'দারিদ্র্য'], [2, 'মস্তক', 'লাভ'], [4, 'মুখ', 'অধিক ভয়'], [4, 'ডান হাত', 'ক্ষেম/সুখ'], [2, 'দুই চোখ', 'বিদেশগমন']],
    me: [[3, 'মস্তক', 'শোক'], [3, 'মুখ', 'লাভ'], [6, 'দুই হাত', 'অনর্থ'], [5, 'কুক্ষি', 'অর্থসঞ্চয়'], [2, 'গুহ্যাঙ্গ', 'নাশ'], [8, 'দুই পা', 'প্রতিষ্ঠা']],
    sa: [[1, 'মুখ', 'দুঃখ'], [4, 'ডান হাত', 'সুখ'], [3, 'ডান পা', 'গমন'], [3, 'বাঁ পা', 'নাশ'], [4, 'বাঁ হাত', 'লাভ'], [5, 'কুক্ষি', 'স্বভোগ'], [3, 'মস্তক', 'সুখ'], [2, 'দুই চোখ', 'সৌখ্য'], [2, 'পৃষ্ঠ', 'মৃত্যুভয়', 1]],
  };
  ANGA.ju = ANGA.me; ANGA.ve = ANGA.me; ANGA.ra = ANGA.sa; ANGA.ke = ANGA.sa;
  const AV = { su: 35, mo: 36, ma: 37, me: 38, ju: 38, ve: 38, sa: '39-40', ra: '39-40', ke: '39-40' };
  const angaOf = (k, c) => { let t = 0; for (const a of ANGA[k]) { t += a[0]; if (c <= t) return a; } return ANGA[k][ANGA[k].length - 1]; };
  // 26.42–46 lattā: [count, forward?, result, sensitive]
  const LATTA = { su: [12, 1, 'সর্বার্থহানি'], ma: [3, 1, 'ভয়াবহ কষ্ট'], ju: [6, 1, 'মরণ বা বন্ধুনাশ', 1], sa: [8, 1, null], ve: [5, 0, 'কলহ'], me: [7, 0, 'পদভ্রংশ ও অনর্থ'], ra: [9, 0, 'দুঃখ'], ke: [9, 0, 'দুঃখ'], mo: [22, 0, 'মহাহানি'] };

  function phaladipika(ch, at, T, tc, tg, house, JR, A) {
    const items = [], naks = [], warn = [];
    const jn = ch.grahas.find(g => g.key === 'mo').nak;           // janma-nakṣatra (27)
    for (const k of P9) {
      const h = house(k), deg = tg[k].lon % 30, node = k === 'ra' || k === 'ke';
      const [t, vn, sens] = P26[k][h - 1], good = PGOOD[k].includes(h), why = [], src = [`phd 26.${vn}`, 'phd 26.1-2'];
      let fin = good ? 'good' : 'bad';
      if (!node) {
        const dg = tc.dig(k), ast = tc.asta(k);
        const malAsp = P7.filter(y => y !== k && tc.malefic(y) && tc.asp(y, k)), benAsp = P7.filter(y => y !== k && tc.benefic(y) && tc.asp(y, k));
        const enAsp = P7.filter(y => y !== k && NAT[k][y] === 'E' && tc.asp(y, k));
        if (good) {
          const vh = PVEDHA[k][h], by = P7.filter(y => y !== k && y !== PNO[k] && house(y) === vh);
          if (by.length) { fin = 'vedha'; why.push(`বেধস্থান ${bn(vh)}-এ ${by.map(y => GN[y]).join(', ')} — বেধ, শুভফল বাধিত`); src.push(`phd 26.${PVV[k]}`); }
          else { why.push(`বেধস্থান ${bn(vh)}-এ ${PNO[k] && house(PNO[k]) === vh ? `কেবল ${GN[PNO[k]]} (এর বেধ হয় না)` : 'কেউ নেই'} — বেধ নেই`); src.push(`phd 26.${PVV[k]}`); }
          if (fin === 'good' && (dg.nica || dg.enemy || ast)) { fin = 'void'; why.push(`${[dg.nica && 'নীচে', dg.enemy && 'শত্রুরাশিতে', ast && 'অস্তে'].filter(Boolean).join(', ')} — শুভ স্থানেও নিষ্ফল`); src.push('phd 26.32'); }
          if (fin === 'good' && (malAsp.length || enAsp.length)) { fin = 'void'; why.push(`${[...new Set([...malAsp, ...enAsp])].map(y => GN[y]).join(', ')}-এর দৃষ্টি (পাপ বা শত্রু) — নিষ্ফল`); src.push('phd 26.30'); }
          if (fin === 'good' && (dg.ucca || dg.sva)) { why.push(`${dg.ucca ? 'উচ্চে' : 'স্বগৃহে'} — পূর্ণ ফল`); src.push('phd 26.31'); }
        } else {
          if (dg.ucca || dg.sva) { fin = 'nodosha'; why.push(`${dg.ucca ? 'উচ্চে' : 'স্বগৃহে'} — অনিষ্ট স্থানেও দোষ করে না`); src.push('phd 26.31'); }
          else if (benAsp.length) { fin = 'void'; why.push(`শুভগ্রহ ${benAsp.map(y => GN[y]).join(', ')}-এর দৃষ্টি — অশুভ ফল নিষ্ফল`); src.push('phd 26.30'); }
          else if (dg.nica || dg.enemy || ast) { fin = 'severe'; why.push(`${[dg.nica && 'নীচে', dg.enemy && 'শত্রুরাশিতে', ast && 'অস্তে'].filter(Boolean).join(', ')} এবং অশুভ স্থানে — প্রবল কষ্ট`); src.push('phd 26.32'); }
        }
      } else if (good) why.push('রাহু-কেতুর বেধস্থান শ্লোকে বলা নেই');
      // মতভেদ — Praśnamārga 22.45–53: same pairs as 26.3–8, nodes like Saturn (22.51), viparīta vedha (22.53)
      { const pg = PMGOOD[k], tbl = PMV[k], skip = y => y === k || y === PNO[k];
        if (pg.includes(h)) {
          const vh = tbl[h], by = P7.filter(y => !skip(y) && house(y) === vh);
          if (node || !PGOOD[k].includes(h) !== !pg.includes(h)) why.push(`মতভেদ (প্রশ্নমার্গ): ${node ? 'রাহু-কেতুর বেধ শনির মতো; ' : ''}শুভ স্থান, বেধস্থান ${bn(vh)}-এ ${by.length ? by.map(y => GN[y]).join(', ') + ' — বিদ্ধ, শুভফল বিফল' : 'কেউ নেই — বেধ নেই'}`);
          src.push(`pm 22.${PMVV[k]}`, 'pm 22.52');
        } else if (node && PGOOD[k].includes(h)) { why.push('মতভেদ (প্রশ্নমার্গ): রাহু-কেতুর শুভ স্থান কেবল ৩, ৬, ১১ — ১০ নয়'); src.push('pm 22.51'); }
        else if (PMPAPA.includes(k)) {
          const g = Object.keys(tbl).map(Number).find(x => tbl[x] === h), by = g ? P7.filter(y => !skip(y) && house(y) === g) : [];
          if (by.length) { why.push(`মতভেদ (প্রশ্নমার্গ): পাপগ্রহ অশুভ স্থানে, কিন্তু ${bn(g)}-এ ${by.map(y => GN[y]).join(', ')} — বিপরীত বেধ, শুভত্ব পায়`); src.push('pm 22.53'); }
        }
      }
      const sv = A.sarva[tg[k].rashi];
      if ([6, 8, 12].includes(h) && sv > 28 && (fin === 'bad' || fin === 'severe')) { fin = 'av'; why.push(`সর্বাষ্টকে এই রাশিতে ${bn(sv)} রেখা (গড় ২৮-এর বেশি) — ৬/৮/১২-তেও শুভ`); src.push('phd 26.41'); }
      const ph = P25[k] ? (deg >= P25[k][0] && deg < P25[k][1] ? 'ফল এখন প্রকট (রাশির এই ভাগেই ফল দেয়)' : `ফল প্রকট হয় রাশির ${bn(P25[k][0])}°–${bn(P25[k][1])}° ভাগে; এখন ${bn(Math.floor(deg))}°`) : 'সারা রাশিতে ফল দেয়';
      src.push('phd 26.25');
      const verdict = { good: 'শুভ', bad: 'অশুভ', vedha: 'শুভ স্থান — বেধে বাধিত', void: 'নিষ্ফল', nodosha: 'দোষহীন', severe: 'প্রবল অশুভ', av: 'শুভ (অষ্টকবর্গে)' }[fin];
      items.push({ k, h, fin, verdict, sens: !!sens, pol: ['good', 'av'].includes(fin) ? 1 : ['bad', 'severe'].includes(fin) ? -1 : 0,
        name: `${GN[k]} — ${h === 1 ? 'জন্মরাশিতে' : 'জন্মরাশি থেকে ' + ORDL[h]} — ${verdict}`, text: t, why: why.join('; '), phase: ph, src, show: [`phd.26.${String(vn).padStart(2, '0')}`] });
    }
    // 26.33–34: the particular evil places
    const W33 = ['sa', 'su', 'ma', 'ju'].filter(k => [12, 8, 1].includes(house(k)));
    if (W33.length) warn.push({ name: `${W33.map(k => GN[k]).join(', ')} জন্মরাশি থেকে ১২/৮/১-এ`, phala: 'স্থানভ্রংশ ও ধনক্ষয়ের আশঙ্কা', ayuText: 'শ্লোকে প্রাণসংশয়ও বলা', src: ['phd 26.33'] });
    const W34 = Object.entries({ mo: 8, ma: 7, ra: 9, ve: 6, ju: 3, su: 5, sa: 1, me: 4 }).filter(([k, h]) => house(k) === h).map(([k]) => k);
    if (W34.length) warn.push({ name: `${W34.map(k => `${GN[k]} ${ORDL[{ mo: 8, ma: 7, ra: 9, ve: 6, ju: 3, su: 5, sa: 1, me: 4 }[k]]}`).join(', ')}`, phala: 'বিশেষভাবে মানহানি ও অর্থহানি', ayuText: 'শ্লোকে মরণভয়ও বলা', src: ['phd 26.34'] });
    // nakṣatra gochara
    const tara = Object.fromEntries(TARA.map(([n, nm]) => [k28((jn + n - 1) % 27), nm]));
    const partner = x => { const nm = N28[x]; const p = SS.find(q => q.includes(nm)); return p ? N28.indexOf(p[0] === nm ? p[1] : p[0]) : -1; };
    const ss = [];
    for (const k of P9) {
      const x = n28(tg[k].lon), y = partner(x);
      if (y < 0 || !tara[y]) continue;
      const mal = k === 'su' || k === 'ra' || k === 'ke' || tc.malefic(k);
      const nm = tara[y];
      let phala, sens = false;
      if (!mal) phala = 'শুভগ্রহের বেধ — কার্যহানি মাত্র, মৃত্যুভয় নয় (২৬.২৭–২৮)';
      else if (nm === 'কর্ম') phala = 'কর্মনক্ষত্র বিদ্ধ — অর্থনাশ (২৬.২৬)';
      else if (nm === 'আধান') phala = 'আধাননক্ষত্র বিদ্ধ — ভয় (২৬.২৬)';
      else { phala = `পাপগ্রহের বেধ — ${nm}নক্ষত্রে`; sens = true; }
      ss.push({ k, phala, sens, name: `${GN[k]} ${N28[x]} নক্ষত্রে → সম্মুখের ${N28[y]} (আপনার ${nm}নক্ষত্র) বিদ্ধ` });
    }
    const sun = 'su', sunMal = P9.filter(k => k !== 'su' && (k === 'ra' || k === 'ke' || tc.malefic(k)) && n28(tg[k].lon) === n28(tg.su.lon));
    naks.push({ group: 'ss', list: ss, sunWith: sunMal, src: ['phd 26.26-28'] });
    // aṅga
    const ang = P9.map(k => { const c = (tg[k].nak - jn + 27) % 27 + 1, a = angaOf(k, c);
      const alt = ['sa', 'ra', 'ke'].includes(k) ? (() => { const c2 = (jn - tg[k].nak + 27) % 27 + 1, b = angaOf(k, c2); return { c: c2, limb: b[1], res: b[2], sens: !!b[3] }; })() : null;
      return { k, c, limb: a[1], res: a[2], sens: !!a[3], alt, src: [`phd 26.${AV[k]}`] }; });
    naks.push({ group: 'anga', list: ang });
    // lattā
    const lat = [];
    for (const k of P9) { const [n, fw, res, sens] = LATTA[k], gn = tg[k].nak; const t = fw ? (gn + n - 1) % 27 : (gn - (n - 1) + 27 * 2) % 27;
      if (t === jn) lat.push({ k, res: res || 'ব্যথা, রোগ বা ক্লান্তি', sens: !!sens, generic: !res }); }
    naks.push({ group: 'latta', list: lat, n: lat.length });
    // 26.29: a sign-ingress (Sun's saṅkrānti or another graha's) on this day while the day's star is janma-traya
    const sg = (k, jd) => Math.floor(lonAt(ch, k, jd) / 30);
    const ingress = P7.filter(k => k !== 'mo' && sg(k, at - 0.5) !== sg(k, at + 0.5));
    const dayStar = (tg.mo.nak - jn + 27) % 27 + 1;
    const trayam = [1, 10, 19].includes(dayStar);
    naks.push({ group: 'd29', ingress, dayStar, trayam });
    return { items, warn, naks, jn };
  }

  // ---- positions at any moment (sidereal; the chart's ayanāṃśa carried by the precession rate) ----
  const IPL = { su: 0, mo: 1, me: 2, ve: 3, ma: 4, ju: 5, sa: 6 };
  function lonAt(ch, k, jd) {
    // the Sūryasiddhānta pañjikā option: Sun and Moon from the Sūryasiddhānta (see engine/panchanga.js)
    if ((k === 'su' || k === 'mo') && root.PANJIKA === 'gupta') { const S = root.Surya || require('./surya.js'); return k === 'su' ? S.sun(jd) : S.moon(jd); }
    // the chart's own ayanāṃśa mode is still set (Jyotish.chart sets it); the offset keeps the nutation choice of the chart
    if (ch._ayOff === undefined) ch._ayOff = ch.ayanamsa - SWE().ayanamsa(ch.jd, 2 | 65536);
    const ay = SWE().ayanamsa(jd, 2 | 65536) + ch._ayOff;
    if (k === 'ra' || k === 'ke') { const n = SWE().calc(jd, ch.opts && ch.opts.node === 'true' ? 11 : 10, 2).lon; return norm(n - ay + (k === 'ke' ? 180 : 0)); }
    return norm(SWE().calc(jd, IPL[k], 2).lon - ay);
  }
  // spans of time in which graha k is in a sign / nakṣatra, from jd0 for `years`
  function spans(ch, k, jd0, years, keyOf, step = 2) {
    const out = []; let cur = null;
    for (let jd = jd0; jd <= jd0 + years * 365.25; jd += step) {
      const key = keyOf(lonAt(ch, k, jd));
      if (!cur || cur.key !== key) { if (cur) { cur.end = jd; out.push(cur); } cur = { key, start: jd }; }
    }
    if (cur) { cur.end = null; out.push(cur); }
    return out;
  }
  // a retrograde graha leaves and re-enters: windows of the same key less than `gap` days apart are one window
  function merge(list, gap) {
    const out = [];
    for (const s of list) {
      const prev = [...out].reverse().find(o => o.key === s.key);
      if (prev && prev.end && s.start - prev.end < gap && out.indexOf(prev) >= out.length - 3) { prev.end = s.end; prev.retro = true; }
      else out.push({ ...s });
    }
    return out.sort((a, b) => a.start - b.start);
  }

  // ---- Bṛhatparāśara 30–31: trikoṇa and ekādhipatya śodhana, piṇḍa ----
  const TRI = [[0, 4, 8], [1, 5, 9], [2, 6, 10], [3, 7, 11]];
  const PAIRS = [[0, 7], [1, 6], [2, 5], [8, 11], [9, 10]];
  const RGUN = [7, 10, 8, 4, 10, 5, 7, 8, 9, 5, 11, 12], GGUN = { ju: 10, ma: 8, ve: 7, me: 5, su: 5, mo: 5, sa: 5 };
  // mode 'text': as this edition reads 30.14 and 30.16 — both empty and unequal, the smaller is taken from the larger;
  //   one of the pair has no rekhā, the other is lost too.
  // mode 'common': the prevailing practice — the larger is cut down to the smaller; a zero in the pair, no reduction.
  function shodhya(row, signs, mode = 'text') {
    const r = row.slice();
    for (const t of TRI) { const v = t.map(s => r[s]); if (v.some(x => x === 0)) continue; const m = Math.min(...v); t.forEach(s => { r[s] -= m; }); }
    const occ = s => P7.some(k => signs[k] === s);
    for (const [a, b] of PAIRS) {
      if (r[a] === 0 || r[b] === 0) { if (mode === 'text') { r[a] = 0; r[b] = 0; } continue; }
      const oa = occ(a), ob = occ(b);
      if (oa && ob) continue;
      if (!oa && !ob) { if (r[a] === r[b]) { r[a] = 0; r[b] = 0; } else if (mode === 'text') { const m = Math.min(r[a], r[b]); if (r[a] > r[b]) r[a] -= m; else r[b] -= m; }
        else { const m = Math.min(r[a], r[b]); r[a] = m; r[b] = m; } continue; }
      const [o, u] = oa ? [a, b] : [b, a];
      if (r[o] < r[u]) r[u] -= r[o]; else r[u] = 0;
    }
    const rasi = r.reduce((t, v, s) => t + v * RGUN[s], 0);
    const graha = P7.reduce((t, k) => t + r[signs[k]] * GGUN[k], 0);
    return { reduced: r, rasi, graha, pinda: rasi + graha };
  }

  function evaluate(ch, at, opt = {}) {
    const c = R.context(ch);
    at = at || ch.jd;
    const signs = Object.fromEntries(ch.grahas.map(g => [g.key, g.rashi]));
    const JR = signs.mo;                                   // janma-rāśi
    const A = V.ashtakavarga(ch.grahas, ch.lagna.rashi);
    // transit chart (UT, place of birth)
    const d = Jy().jdToLocal(at, 0);
    const T = Jy().chart({ date: d, place: ch.input.place }, { ...(ch.opts || {}), clock: { manual: 0 } });
    const tc = R.context(T);
    const tg = Object.fromEntries(T.grahas.map(g => [g.key, g]));
    const house = k => (tg[k].rashi - JR + 12) % 12 + 1;
    const items = [], modern = [];

    for (const k of P7) {
      const h = house(k), deg = tg[k].lon % 30;
      let good = GOOD[k].includes(h), mixed = (MIXED[k] || []).includes(h);
      const why = [];
      // 103.52: a benefic-result graha aspected by a stronger malefic turns adverse, and the reverse
      const st = x => tc.strength(x) || 0;
      const malAsp = P7.filter(y => y !== k && tc.malefic(y) && tc.asp(y, k)), benAsp = P7.filter(y => y !== k && tc.benefic(y) && tc.asp(y, k));
      const sM = Math.max(0, ...malAsp.map(st)), sB = Math.max(0, ...benAsp.map(st)), sk = st(k);
      let turned = null;
      if (good && !mixed && malAsp.length && sM > sk) turned = 'bad';
      if (!good && !mixed && benAsp.length && sB > sk) turned = 'good';
      if (malAsp.length && benAsp.length && sM > 0 && Math.abs(sM - sB) < 0.01) turned = 'mixed';
      if (turned) why.push(turned === 'mixed' ? 'শুভ ও পাপ দৃষ্টি সমবল — দুই ফলই সমান (১০৩.৫২)' : turned === 'bad' ? `বলী পাপগ্রহ ${malAsp.map(y => GN[y]).join(', ')} দেখছে — শুভ ফল অশুভে পরিণত (১০৩.৫২)` : `বলী শুভগ্রহ ${benAsp.map(y => GN[y]).join(', ')} দেখছে — অশুভ ফল শুভে পরিণত (১০৩.৫২)`);
      // 103.53: debilitated, in an enemy's sign, combust, or aspected by an enemy — the good is void
      const dg = tc.dig(k), enemyAsp = P7.filter(y => y !== k && NAT[k][y] === 'E' && tc.asp(y, k));
      const void_ = (good || turned === 'good') && (dg.nica || dg.enemy || tc.asta(k) || enemyAsp.length);
      if (void_) why.push(`${[dg.nica && 'নীচে', dg.enemy && 'শত্রুরাশিতে', tc.asta(k) && 'অস্তে', enemyAsp.length && `শত্রু ${enemyAsp.map(y => GN[y]).join(', ')} দেখছে`].filter(Boolean).join(', ')} — বলা শুভফল বৃথা (১০৩.৫৩)`);
      // 103.49–50: when within the sign
      const phase = k === 'su' || k === 'ma' ? (deg < 15 ? 'রাশির পূর্বার্ধে — ফল এখন প্রকট' : 'রাশির উত্তরার্ধে — ফলের প্রকট কাল পেরিয়েছে') : k === 'mo' || k === 'sa' ? (deg >= 15 ? 'রাশির শেষার্ধে — ফল এখন প্রকট' : 'রাশির প্রথমার্ধে — ফল শেষার্ধে প্রকট হবে') : k === 'me' ? 'সারা রাশিতে সমান ফল' : '';
      // 103.54, 56: Mercury and the Moon follow the graha they are joined with
      const comp = P7.filter(y => y !== k && tg[y].rashi === tg[k].rashi);
      if ((k === 'me' || k === 'mo') && comp.length) why.push(`${GN[comp[0]]} সঙ্গে আছে — সঙ্গী গ্রহের মতো ফল (১০৩.${k === 'me' ? '৫৪' : '৫৬'})`);
      if (k === 'sa' && tc.asta('sa')) why.push('শনি অস্ত — ফল তীব্রতর, প্রতিকারে প্রশমিত (১০৩.৫৫)');
      // aṣṭakavarga: the graha's own bindus in the transit sign
      const bindu = A[k][tg[k].rashi], sv = A.sarva[tg[k].rashi];
      // Bṛhatparāśara 45.s6.59–60: 8 full, 5–7 good, 4 mixed, 1–3 adverse, 0 fearful; sarva above 30 good, 25–30 middling, fewer distress (45.s6.54–55)
      const avTxt = bindu === 8 ? 'পূর্ণ পুষ্ট' : bindu >= 5 ? 'শুভ' : bindu === 4 ? 'মিশ্র' : bindu === 0 ? 'শূন্য — ভয়প্রদ' : 'অশুভ';
      const svTxt = sv > 30 ? 'শুভ রাশি' : sv >= 25 ? 'মধ্যম রাশি' : 'দুর্বল রাশি';
      const final = turned || (mixed ? 'mixed' : good ? 'good' : 'bad');
      const fin = void_ ? 'void' : final;
      const verdict = { good: 'শুভ', bad: 'অশুভ', mixed: 'মিশ্র', void: 'শুভ — কিন্তু নিষ্ফল' }[fin];
      items.push({ k, h, sign: tg[k].rashi, deg, vakri: tg[k].vakri, verdict, fin, bindu, sv, phase,
        name: `${GN[k]}${tg[k].vakri ? ' (বক্রী)' : ''} ${RN[tg[k].rashi]} রাশিতে — জন্মরাশি থেকে ${ORDL[h]} — ${verdict}`,
        phala: `${PH[k][h - 1]}।` + (why.length ? ' ' + why.join('; ') + '।' : '') + (phase ? ` ${phase}।` : '') + ` নিজ অষ্টকবর্গে এই রাশিতে ${bn(bindu)} রেখা — ${avTxt}; সর্বাষ্টকে ${bn(sv)} — ${svTxt}।`,
        src: ['bs 103.4', `bs 103.${VR[k](h)}`, ...(why.some(w => w.includes('১০৩.৫২')) ? ['bs 103.52'] : []), ...(void_ ? ['bs 103.53'] : []), ...(phase ? ['bs 103.49-50'] : []), 'bj 9.8', 'bphs 45.s6.59-60', 'bphs 45.s6.54-55'],
        pol: fin === 'good' ? 1 : fin === 'mixed' || fin === 'void' ? 0 : -1,
        remedy: fin === 'bad' ? `প্রতিকার: ${GEN[k]} পূজা — ${PUJA[k]} (১০৩.৪৭); দেবপূজা, জপ, দান, সজ্জনসঙ্গ (১০৩.৪৮)।` : '' });
    }

    // the daśā lords running on this day, to read the transit beside the daśā
    { const fd = (l, jd) => l.find(x => x.start <= jd && jd < x.end); const m = fd(ch.dasha.maha, at), an = m && fd(m.sub, at), pr = an && fd(an.sub, at);
      const role = { [m && m.lord]: 'মহাদশাপতি', ...(an && an.lord !== (m && m.lord) ? { [an.lord]: 'অন্তর্দশাপতি' } : {}) };
      if (pr && !role[pr.lord]) role[pr.lord] = 'প্রত্যন্তরপতি';
      for (const it of items) if (role[it.k]) it.dl = role[it.k];
      var dashaNow = m ? [m.lord, an && an.lord, pr && pr.lord] : null; }

    // ---- modern view (Gochara Phaladarpaṇa) ----
    for (const k of P9) {
      const h = house(k), row = GPD_ROW[k] + h - 1;
      // vedha (4.10–21): a graha in its good house is obstructed by any graha in the paired vedha house, with the exceptions
      const vh = VEDHA[k][h];
      let vedha = null;
      if (vh) {
        const by = P9.filter(y => y !== k && house(y) === vh && !NO_VEDHA.some(p => p.includes(k) && p.includes(y)) && !((k === 'ra' || k === 'ke') && (y === 'ra' || y === 'ke')));
        vedha = by.length ? `শুভ স্থানে, কিন্তু বেধস্থান ${bn(vh)}-এ ${by.map(y => GN[y]).join(', ')} — বেধ, শুভফল বাধিত` : `শুভ স্থানে, বেধস্থান ${bn(vh)} শূন্য — বেধ নেই`;
      }
      modern.push({ k, h, name: `${GN[k]} — জন্মরাশি থেকে ${bn(h)}`, phala: vedha ? vedha + '।' : 'শুভ গোচরের স্থান নয়।', src: [`gpd 3.${row}`, ...(vh ? ['gpd 4.11-21'] : [])], show: [`gpd.03.${String(row).padStart(2, '0')}`] });
    }
    const hs = house('sa');
    if ([12, 1, 2].includes(hs)) modern.push({ name: `সাড়েসাতি — শনি জন্মরাশি থেকে ${bn(hs)}-এ (${hs === 12 ? 'প্রথম' : hs === 1 ? 'মধ্য' : 'শেষ'} আড়াই বছর)`, phala: 'আধুনিক গ্রন্থের মতে চন্দ্রের উপর শনির সাড়ে সাত বছরের গোচর; ফল লগ্ন, দশা ও অষ্টকবর্গে বদলায় — বইয়ের আলোচনা দেখুন।', src: ['gpd 5.17-21'] });

    // ---- timing (Bṛhatparāśara 31–32): Saturn over the nakṣatra found from each relation's piṇḍa ----
    const now = opt.now || at;
    const nakOf = l => Math.floor(l / (360 / 27));
    const satNak = merge(spans(ch, 'sa', now, opt.years || 35, nakOf, 3), 400);
    const REL = [['পিতা', 'su', 9, 'bphs 32.9-11'], ['মাতা', 'mo', 4, 'bphs 32.22-25'], ['ভাইবোন', 'ma', 3, 'bphs 32.26-29'], ['আত্মীয়-বন্ধু', 'me', 4, 'bphs 32.30-31'], ['সন্তান', 'ju', 5, 'bphs 32.32-34'], ['দাম্পত্যসঙ্গী', 've', 7, 'bphs 32.35-44'], ['নিজ', 'sa', 8, 'bphs 32.49-51']];
    const timing = [];
    const fmt = jd => { const x = Jy().jdToLocal(jd, ch.tz.offset); return `${bn(x.m)}/${bn(x.y)}`; };
    // the Vimśottarī mahā- and antardaśā running in a window (32.11: the result comes in an adverse daśā-chidra)
    const da = (s0, s1) => { const out = []; for (const m of ch.dasha.maha) for (const x of m.sub) if (x.start < (s1 || s0 + 400) && x.end > s0) out.push(`${GN[m.lord]}-${GN[x.lord]}`); return out.length ? ` [দশা ${out.join(', ')}]` : ''; };
    for (const [who, k, hn, src] of REL) {
      const sd = shodhya(A[k], signs), sdC = shodhya(A[k], signs, 'common');
      const target = k === 'sa' ? (ch.lagna.rashi + hn - 1) % 12 : (signs[k] + hn - 1) % 12;
      const rek = A[k][target];
      // 32.49: for one's own (8th from lagna), a piṇḍa above a hundred first loses a hundred
      const pin = k === 'sa' && sd.pinda > 100 ? sd.pinda - 100 : sd.pinda;
      let rem = (pin * rek) % 27; if (rem === 0) rem = 27;
      const naks = [rem - 1, (rem - 1 + 9) % 27, (rem - 1 + 18) % 27];
      const pinC = k === 'sa' && sdC.pinda > 100 ? sdC.pinda - 100 : sdC.pinda;
      let remC = (pinC * rek) % 27; if (remC === 0) remC = 27;
      const altTxt = remC !== rem ? (() => { const w = satNak.filter(s => s.key === remC - 1).slice(0, 2).map(s => `${fmt(s.start)}–${s.end ? fmt(s.end) : '…'}`);
        return `প্রচলিত শোধন-রীতিতে পিণ্ড ${bn(pinC)} → ${NAKN[remC - 1]}; শনি সেখানে: ${w.length ? w.join(', ') : 'এই সময়সীমায় নেই'}।`; })() : '';
      const when = satNak.filter(s => s.key === naks[0]).slice(0, 2).map(s => `${fmt(s.start)}–${s.end ? fmt(s.end) : '…'}${da(s.start, s.end)}`);
      const whenT = satNak.filter(s => naks.slice(1).includes(s.key)).slice(0, 2).map(s => `${NAKN[s.key]} ${fmt(s.start)}–${s.end ? fmt(s.end) : '…'}${da(s.start, s.end)}`);
      timing.push({ name: `${who}: ${GEN[k]} অষ্টকবর্গ — পিণ্ড ${bn(pin)}${pin !== sd.pinda ? ' (১০০ বাদে)' : ''} × ${k === 'sa' ? 'লগ্ন' : GN[k]} থেকে ${ORDN[hn]} রাশির ${bn(rek)} রেখা ÷ ২৭ → ${NAKN[naks[0]]}`,
        phala: `শনি ${NAKN[naks[0]]} নক্ষত্রে: ${when.length ? when.join(', ') : 'পরের ' + bn(opt.years || 35) + ' বছরে নেই'}${whenT.length ? `; ত্রিকোণ নক্ষত্রেও (৩২.১১; মাতার বেলায় "কারো মতে", ৩২.২৫): ${whenT.join(', ')}` : ''} — এই সময়ে ${who}-প্রসঙ্গে কষ্টের আশঙ্কা; প্রতিকূল দশা-অন্তর্দশা মিললে তবেই (৩২.১১)।`,
        src: [src, 'bphs 31.1-4'], sensitive: true, ...(altTxt ? { alt: [{ phala: altTxt, src: ['bphs 30.14-16'] }] } : {}) });
    }
    // 32.20–21: the Sun's śodhya-piṇḍa × the rekhās of the 8th (from the Sun) ÷ 12 → a sign from Meṣa; the Sun there or in its trikoṇas marks the month
    { const sd = shodhya(A.su, signs), t8 = (signs.su + 7) % 12, rek = A.su[t8];
      let rem = (sd.pinda * rek) % 12; if (rem === 0) rem = 12;
      const s0 = rem - 1, tri = [s0, (s0 + 4) % 12, (s0 + 8) % 12];
      timing.push({ name: `রবির শোধ্যপিণ্ড ${bn(sd.pinda)} × রবি থেকে ৮ম রাশির ${bn(rek)} রেখা ÷ ১২ → ${RN[s0]}`,
        phala: `প্রতি বছর রবি ${tri.map(x => RN[x]).join(', ')} রাশিতে থাকার মাসে কষ্টের আশঙ্কা (শ্লোকে "অষ্টম" কার থেকে তা স্পষ্ট নয়; এখানে রবি থেকে ধরা)।`,
        src: ['bphs 32.20-21'], sensitive: true }); }
    // 32.46–48: years from Saturn's aṣṭakavarga
    { const L = ch.lagna.rashi, s = signs.sa, sum = (a, b) => { let t = 0; for (let i = 0; ; i++) { const x = (a + i) % 12; t += A.sa[x]; if (x === b) break; } return t; };
      const y1 = sum(L, s), y2 = sum(s, L);
      timing.push({ name: 'শনির অষ্টকবর্গে লগ্ন থেকে শনি ও শনি থেকে লগ্ন পর্যন্ত রেখা', phala: `${bn(y1)} ও ${bn(y2)} বছর বয়সে রোগ-শত্রুতার আশঙ্কা; ${bn(y1 + y2)} বছরে বিশেষ সতর্কতা।`, src: ['bphs 32.46-48'], sensitive: true }); }

    // ---- the next years of Jupiter and Saturn by sign (Bṛhatsaṃhitā 103.4) ----
    const outlook = ['ju', 'sa'].map(k => ({ k, spans: spans(ch, k, now, opt.outYears || 12, l => Math.floor(l / 30), 2)
      .filter(s => !s.end || s.end - s.start > 6).map(s => { const h = (s.key - JR + 12) % 12 + 1; return { ...s, h, good: GOOD[k].includes(h), from: fmt(s.start), to: s.end ? fmt(s.end) : '…' }; }) }));

    const phd = phaladipika(ch, at, T, tc, tg, house, JR, A);
    return { at, JR, dashaNow, items, modern, phd, timing, outlook, T, shodhya: Object.fromEntries(P7.map(k => [k, shodhya(A[k], signs)])),
      shodhyaC: Object.fromEntries(P7.map(k => [k, shodhya(A[k], signs, 'common')])) };
  }

  const Gochara = { PUJA, NAKN, PVEDHA, P26, ANGA, SS, N28, evaluate, shodhya, lonAt, spans, merge, GOOD, MIXED, VR, PH, VEDHA };
  root.Gochara = Gochara;
  if (typeof module !== 'undefined') module.exports = Gochara;
})(typeof window !== 'undefined' ? window : globalThis);
