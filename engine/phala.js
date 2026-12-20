// Phala — a safe reading of the chart, all from Bṛhajjātaka, in the app's own words. Only the favourable and neutral
// parts of each verse are kept; nothing about illness, death, loss, enmity within the family or conduct is said.
//   BJ 16 — janma nakṣatra; BJ 17 — the Moon's sign (full only when the sign, its lord and the Moon are strong, 17.13);
//   BJ 20.1–9 — each graha in each house from the lagna, scaled by 20.11 (exalted full … debilitated or combust none);
//   BJ 8.12–18 — the running mahā- and antardaśā; 8.10 — a daśā whose lord stands in the lagna or in 3, 6, 10, 11.
(function (root) {
  'use strict';
  const need = (n, f) => root[n] || (typeof require !== 'undefined' && require(f));
  const C = () => need('Ctx', './context.js');

  // BJ 16, nakṣatra 0–26; null where the verse has nothing favourable (Ārdrā, Āśleṣā)
  const NAK = {
    bn: ['সাজসজ্জা ভালোবাসেন, সুদর্শন, সকলের প্রিয়, দক্ষ ও বুদ্ধিমান।', 'দৃঢ়সংকল্প, সত্যনিষ্ঠ, সুস্থ, দক্ষ ও সুখী।', 'তেজস্বী ও খ্যাতিমান।',
      'সত্যবাদী, শুচি, মিষ্টভাষী, স্থিরবুদ্ধি ও সুদর্শন।', 'চতুর, কাজে পটু, উৎসাহী, ধনবান; জীবন উপভোগ করেন।', null,
      'সংযমী, সুখী, সুশীল ও অল্পে সন্তুষ্ট।', 'শান্ত স্বভাব, প্রিয়দর্শন, পণ্ডিত, ধনবান ও ধর্মনিষ্ঠ।', null,
      'অনেক সহায়ক ও সম্পদ, দেবতা ও পিতৃপুরুষে ভক্তি, অত্যন্ত উদ্যমী।', 'মিষ্টভাষী, দানশীল, উজ্জ্বল ব্যক্তিত্ব, ভ্রমণপ্রিয়; রাজকার্য বা বড় প্রতিষ্ঠানের কাজে যুক্ত।',
      'প্রিয়দর্শন, বিদ্যার দ্বারা ধনলাভ, সুখী ও জীবন উপভোগ করেন।', 'উৎসাহী ও সাহসী।', 'রঙিন পোশাক ও মালা পছন্দ করেন; সুন্দর চোখ ও সুগঠিত দেহ।',
      'সংযমী, ব্যবসায়ে দক্ষ, দয়ালু, মিষ্টভাষী ও ধর্মনিষ্ঠ।', 'উজ্জ্বল ব্যক্তিত্ব ও বাক্‌পটু।', 'ধনবান; দূরদেশে বসবাস ও ভ্রমণের যোগ।', 'সন্তুষ্ট ও ধর্মপরায়ণ।',
      'আত্মমর্যাদাসম্পন্ন, ধনবান, সুখী, অহিংস, স্থিরচিত্ত; জীবন উপভোগ করেন।', 'প্রিয় ও আনন্দময় দাম্পত্য, আত্মমর্যাদাসম্পন্ন, দৃঢ় বন্ধুত্ব।',
      'বিনয়ী, ধার্মিক, বহু বন্ধু, কৃতজ্ঞ ও প্রিয়দর্শন।', 'শ্রীমান, শাস্ত্রজ্ঞ, উদার জীবনসঙ্গী, ধনবান ও খ্যাতিমান।', 'দানশীল, ধনবান, সাহসী ও সংগীতপ্রিয়।',
      'স্পষ্টভাষী, সাহসী; প্রতিপক্ষকে জয় করেন।', 'ধনবান ও দক্ষ।', 'সুবক্তা, সুখী, সন্তানসুখ, ধার্মিক; প্রতিপক্ষকে জয় করেন।', 'সুগঠিত দেহ, প্রিয়দর্শন, সাহসী, শুচি ও ধনবান।'],
    hi: ['सजना-सँवरना प्रिय, सुन्दर, सबके प्रिय, दक्ष और बुद्धिमान।', 'दृढ़संकल्पी, सत्यनिष्ठ, स्वस्थ, दक्ष और सुखी।', 'तेजस्वी और प्रसिद्ध।',
      'सत्यवादी, पवित्र, मधुरभाषी, स्थिरबुद्धि और सुन्दर।', 'चतुर, कार्यकुशल, उत्साही, धनवान; जीवन का आनन्द लेते हैं।', null,
      'संयमी, सुखी, सुशील और थोड़े में सन्तुष्ट।', 'शान्त स्वभाव, प्रियदर्शन, पण्डित, धनवान और धर्मनिष्ठ।', null,
      'अनेक सहायक और सम्पत्ति, देवता और पितरों में भक्ति, अत्यन्त उद्यमी।', 'मधुरभाषी, दानशील, तेजस्वी व्यक्तित्व, भ्रमणप्रिय; राजकार्य या बड़ी संस्था के कार्य से जुड़े।',
      'प्रियदर्शन, विद्या से धनलाभ, सुखी और जीवन का आनन्द लेते हैं।', 'उत्साही और साहसी।', 'रंगीन वस्त्र और माला पसन्द; सुन्दर आँखें और सुगठित शरीर।',
      'संयमी, व्यापार में दक्ष, दयालु, मधुरभाषी और धर्मनिष्ठ।', 'तेजस्वी व्यक्तित्व और वाक्पटु।', 'धनवान; दूर देश में निवास और यात्रा का योग।', 'सन्तुष्ट और धर्मपरायण।',
      'आत्मसम्मानी, धनवान, सुखी, अहिंसक, स्थिरचित्त; जीवन का आनन्द लेते हैं।', 'प्रिय और आनन्दमय दाम्पत्य, आत्मसम्मानी, दृढ़ मित्रता।',
      'विनयी, धार्मिक, अनेक मित्र, कृतज्ञ और प्रियदर्शन।', 'श्रीमान्, शास्त्रज्ञ, उदार जीवनसाथी, धनवान और प्रसिद्ध।', 'दानशील, धनवान, साहसी और संगीतप्रिय।',
      'स्पष्टवक्ता, साहसी; प्रतिपक्ष को जीतते हैं।', 'धनवान और दक्ष।', 'सुवक्ता, सुखी, सन्तान-सुख, धार्मिक; प्रतिपक्ष को जीतते हैं।', 'सुगठित शरीर, प्रियदर्शन, साहसी, पवित्र और धनवान।'],
    en: ['Fond of adornment, good-looking, well liked, capable and intelligent.', 'Resolute, truthful, healthy, capable and happy.', 'Radiant and well known.',
      'Truthful, pure, sweet-spoken, steady of mind and good-looking.', 'Clever, skilful, enthusiastic, prosperous; enjoys life.', null,
      'Self-restrained, happy, well-mannered and content with little.', 'Calm, pleasing, learned, prosperous and devoted to dharma.', null,
      'Many helpers and much wealth, devoted to the gods and ancestors, highly enterprising.', 'Sweet-spoken, generous, bright in manner, fond of travel; tied to public or institutional service.',
      'Pleasing, gains wealth through learning, happy and enjoys life.', 'Enthusiastic and bold.', 'Likes colourful clothes and garlands; beautiful eyes and a well-formed body.',
      'Self-restrained, good at trade, kind, sweet-spoken and devoted to dharma.', 'Bright in manner and eloquent.', 'Prosperous; living and travelling far from home.', 'Contented and dutiful.',
      'Self-respecting, prosperous, happy, gentle, steady; enjoys life.', 'A dear and joyful marriage, self-respecting, firm in friendship.',
      'Modest, righteous, many friends, grateful and pleasing.', 'Fortunate, learned in the śāstras, a generous spouse, prosperous and well known.', 'Generous, prosperous, brave and fond of music.',
      'Plain-spoken and daring; overcomes rivals.', 'Prosperous and capable.', 'A good speaker, happy, blessed with children, righteous; overcomes rivals.', 'Well-formed, pleasing, brave, pure and prosperous.'] };
  // nakṣatra deities (as named in the muhūrta texts)
  const DEV = { bn: ['অশ্বিনীকুমার', 'যম', 'অগ্নি', 'ব্রহ্মা', 'চন্দ্র', 'রুদ্র', 'অদিতি', 'বৃহস্পতি', 'সর্প', 'পিতৃগণ', 'ভগ', 'অর্যমা', 'সবিতা', 'ত্বষ্টা', 'বায়ু', 'ইন্দ্র-অগ্নি', 'মিত্র', 'ইন্দ্র', 'নির্ঋতি', 'জল (আপঃ)', 'বিশ্বদেব', 'বিষ্ণু', 'অষ্টবসু', 'বরুণ', 'অজৈকপাৎ', 'অহির্বুধ্ন্য', 'পূষা'],
    hi: ['अश्विनीकुमार', 'यम', 'अग्नि', 'ब्रह्मा', 'चन्द्र', 'रुद्र', 'अदिति', 'बृहस्पति', 'सर्प', 'पितृगण', 'भग', 'अर्यमा', 'सविता', 'त्वष्टा', 'वायु', 'इन्द्र-अग्नि', 'मित्र', 'इन्द्र', 'निर्ऋति', 'जल (आपः)', 'विश्वेदेव', 'विष्णु', 'अष्टवसु', 'वरुण', 'अजैकपाद्', 'अहिर्बुध्न्य', 'पूषा'],
    en: ['the Aśvins', 'Yama', 'Agni', 'Brahmā', 'Soma', 'Rudra', 'Aditi', 'Bṛhaspati', 'the Serpents', 'the Pitṛs', 'Bhaga', 'Aryaman', 'Savitṛ', 'Tvaṣṭṛ', 'Vāyu', 'Indra-Agni', 'Mitra', 'Indra', 'Nirṛti', 'the Waters', 'the Viśvedevas', 'Viṣṇu', 'the Vasus', 'Varuṇa', 'Ajaikapād', 'Ahirbudhnya', 'Pūṣan'] };

  // BJ 17, the Moon in each sign
  const RASI = {
    bn: ['সহজে প্রসন্ন হন, সাহসী, আত্মমর্যাদাসম্পন্ন, কাজের রীতি জানেন, ভ্রমণপ্রিয়।', 'সুদর্শন, ত্যাগী, কষ্টসহিষ্ণু, নেতৃত্বের গুণ, সৌভাগ্যবান, ক্ষমাশীল, স্থায়ী বন্ধুত্ব; মধ্য ও শেষ বয়সে সুখী।',
      'শাস্ত্রজ্ঞ, মধ্যস্থতা ও বার্তাবহনে দক্ষ, তীক্ষ্ণবুদ্ধি, রসিক, মিষ্টভাষী, সংগীত ও নৃত্যে অনুরাগী।', 'ভালো বন্ধু, জ্যোতিষে আগ্রহ, একাধিক গৃহ, বন্ধুবৎসল; জল ও বাগান ভালোবাসেন, মিষ্টি কথায় সহজে আপন হন।',
      'দানশীল, পরাক্রমী, স্থিরবুদ্ধি, মাতৃভক্ত; বন ও পাহাড় ভালোবাসেন।', 'সুখী, কোমল, সত্যপ্রিয়, কলায় নিপুণ, শাস্ত্রের অর্থ বোঝেন, ধার্মিক, মেধাবী, মিষ্টভাষী; দূরদেশে যাওয়ার যোগ।',
      'দেবতা, গুণী ও সাধুদের শ্রদ্ধা করেন, প্রাজ্ঞ, শুচি, ধনবান, কেনাবেচায় দক্ষ, আত্মীয়দের উপকার করেন।', 'বড় চোখ ও চওড়া বুক; উচ্চ মহলে সম্মানিত।',
      'দানশীল, কবিত্বশক্তি, বলবান, সুবক্তা, কর্মোদ্যমী, শিল্পজ্ঞ, সপ্রতিভ ও ধর্মজ্ঞ; পৈতৃক সম্পদের অধিকারী।', 'পরিবারের প্রতি যত্নশীল, কথা রাখেন, সৌভাগ্যবান, সুন্দর চোখ, বলবান, কাব্যে আগ্রহ, ভ্রমণশীল।',
      'দীর্ঘদেহী; ফুল, সুগন্ধ ও বন্ধুসঙ্গ ভালোবাসেন; পথের কষ্ট সহ্য করতে পারেন।', 'সুগঠিত সুন্দর দেহ, সুন্দর চোখ, উজ্জ্বল ব্যক্তিত্ব, পণ্ডিত; প্রতিপক্ষকে জয় করেন।'],
    hi: ['जल्दी प्रसन्न होते हैं, साहसी, आत्मसम्मानी, काम की रीति जानते हैं, भ्रमणप्रिय।', 'सुन्दर, त्यागी, कष्टसहिष्णु, नेतृत्व-गुण, भाग्यवान, क्षमाशील, स्थायी मित्रता; मध्य और अन्तिम वय में सुखी।',
      'शास्त्रज्ञ, मध्यस्थता और सन्देश-कार्य में दक्ष, तीक्ष्णबुद्धि, विनोदी, मधुरभाषी, संगीत और नृत्य में रुचि।', 'अच्छे मित्र, ज्योतिष में रुचि, एक से अधिक घर, मित्रवत्सल; जल और बाग़ प्रिय, मीठी बात से सहज अपने हो जाते हैं।',
      'दानशील, पराक्रमी, स्थिरबुद्धि, मातृभक्त; वन और पर्वत प्रिय।', 'सुखी, कोमल, सत्यप्रिय, कला में निपुण, शास्त्रार्थ समझते हैं, धार्मिक, मेधावी, मधुरभाषी; दूर देश जाने का योग।',
      'देवता, गुणी और साधुओं का आदर करते हैं, प्राज्ञ, पवित्र, धनवान, क्रय-विक्रय में दक्ष, सम्बन्धियों का उपकार करते हैं।', 'बड़ी आँखें और चौड़ी छाती; उच्च वर्ग में सम्मानित।',
      'दानशील, कवित्व-शक्ति, बलवान, सुवक्ता, कर्मोद्यमी, शिल्पज्ञ, प्रतिभाशाली और धर्मज्ञ; पैतृक सम्पत्ति के अधिकारी।', 'परिवार का ध्यान रखने वाले, वचन निभाते हैं, भाग्यवान, सुन्दर आँखें, बलवान, काव्य में रुचि, भ्रमणशील।',
      'लम्बा शरीर; फूल, सुगन्ध और मित्रों का साथ प्रिय; यात्रा का कष्ट सह लेते हैं।', 'सुगठित सुन्दर शरीर, सुन्दर आँखें, तेजस्वी, पण्डित; प्रतिपक्ष को जीतते हैं।'],
    en: ['Quickly pleased, brave, self-respecting, knows how work is done, fond of travel.', 'Good-looking, generous, enduring, a leader, fortunate, forgiving, a lasting friend; happy in middle and later life.',
      'Learned, good as a go-between or envoy, sharp, witty, sweet-spoken, fond of music and dance.', 'Good friends, interested in jyotiṣa, more than one home, devoted to friends; loves water and gardens, won over by kind words.',
      'Generous, valiant, steady of mind, devoted to the mother; loves forests and hills.', 'Happy, gentle, truthful, skilled in the arts, grasps the śāstras, righteous, intelligent, sweet-spoken; travels far.',
      'Honours gods, the learned and the holy; wise, pure, prosperous, good at trade, helpful to relatives.', 'Large eyes and a broad chest; honoured in high circles.',
      'Generous, poetic, strong, eloquent, hard-working, skilled in crafts, confident and knowing dharma; inherits family wealth.', 'Cares for the family, keeps promises, fortunate, beautiful eyes, strong, fond of poetry, travels.',
      'Tall; loves flowers, fragrance and friends; bears the hardships of the road.', 'Well-formed and handsome, beautiful eyes, radiant, learned; overcomes rivals.'] };

  // BJ 20.1–9: favourable results of each graha by house 1–12 (null = nothing favourable in the verse)
  const S = { bn: { brave: 'সাহসী', goods: 'বহু দ্রব্যসম্পদ', intel: 'বুদ্ধিমান ও পরাক্রমী', win: 'বলবান; প্রতিপক্ষকে জয় করেন', h9: 'সন্তান, ধন ও সুখ', h10: 'সুখ ও শৌর্য', h11: 'প্রচুর আয়' },
    hi: { brave: 'साहसी', goods: 'अनेक वस्तुएँ और सम्पत्ति', intel: 'बुद्धिमान और पराक्रमी', win: 'बलवान; प्रतिपक्ष को जीतते हैं', h9: 'सन्तान, धन और सुख', h10: 'सुख और शौर्य', h11: 'प्रचुर आय' },
    en: { brave: 'brave', goods: 'many possessions', intel: 'intelligent and valiant', win: 'strong; overcomes rivals', h9: 'children, wealth and happiness', h10: 'happiness and courage', h11: 'abundant income' } };
  const sunLike = l => [S[l].brave, S[l].goods, S[l].intel, null, null, S[l].win, null, null, S[l].h9, S[l].h10, S[l].h11, null];
  const BHAVA = {};
  for (const l of ['bn', 'hi', 'en']) {
    const sl = sunLike(l), X = {
      bn: { mo1: 'ধনবান, বহু সন্তান', mo2: 'ধনবান, পরিবারে সুখী', mo4: 'গৃহ ও সুখের ভাব পুষ্ট', mo5: 'বুদ্ধি ও সন্তানের ভাব পুষ্ট', mo8: 'বহুমুখী বুদ্ধি', mo9: 'সৌভাগ্য, সন্তান, বন্ধু, আত্মীয় ও ধন', mo10: 'কাজে সিদ্ধি; ধর্ম, ধন, বুদ্ধি ও শৌর্য', mo11: 'খ্যাতিমান ও গুণবান',
        me: ['বিদ্বান', 'ধনবান', null, 'পণ্ডিত', 'পরামর্শদাতা (মন্ত্রী)', 'প্রতিপক্ষ থাকে না', 'ধর্মজ্ঞ', 'বিখ্যাত ও গুণী'],
        ju: ['বিদ্বান', 'সুবক্তা', null, 'সুখী', 'বুদ্ধিমান', 'প্রতিপক্ষ থাকে না', 'পিতার চেয়েও এগিয়ে', null, 'তপস্বী, আধ্যাত্মিক', 'ধনবান', 'লাভবান', null],
        ve1: 'রসিক, শিল্পবোধসম্পন্ন ও সুখী', ve5: 'সুখী', ve12: 'ধনবান', sa1: 'নেতৃত্ব ও সম্মান, সুবিদ্বান, সুদর্শন' },
      hi: { mo1: 'धनवान, अनेक सन्तान', mo2: 'धनवान, परिवार में सुखी', mo4: 'घर और सुख का भाव पुष्ट', mo5: 'बुद्धि और सन्तान का भाव पुष्ट', mo8: 'बहुमुखी बुद्धि', mo9: 'सौभाग्य, सन्तान, मित्र, सम्बन्धी और धन', mo10: 'कार्य में सिद्धि; धर्म, धन, बुद्धि और शौर्य', mo11: 'प्रसिद्ध और गुणवान',
        me: ['विद्वान्', 'धनवान', null, 'पण्डित', 'परामर्शदाता (मन्त्री)', 'प्रतिपक्ष नहीं रहता', 'धर्मज्ञ', 'प्रसिद्ध और गुणी'],
        ju: ['विद्वान्', 'सुवक्ता', null, 'सुखी', 'बुद्धिमान', 'प्रतिपक्ष नहीं रहता', 'पिता से भी आगे', null, 'तपस्वी, आध्यात्मिक', 'धनवान', 'लाभवान', null],
        ve1: 'रसिक, कलाबोध-सम्पन्न और सुखी', ve5: 'सुखी', ve12: 'धनवान', sa1: 'नेतृत्व और सम्मान, सुविद्वान्, सुन्दर' },
      en: { mo1: 'prosperous, many children', mo2: 'prosperous, happy in the family', mo4: 'home and happiness flourish', mo5: 'intellect and children flourish', mo8: 'a many-sided intellect', mo9: 'fortune, children, friends, kin and wealth', mo10: 'success in work; dharma, wealth, intellect and courage', mo11: 'well known and gifted',
        me: ['learned', 'prosperous', null, 'scholarly', 'a counsellor', 'free of rivals', 'knows dharma', 'famous and gifted'],
        ju: ['learned', 'a good speaker', null, 'happy', 'intelligent', 'free of rivals', 'goes further than the father', null, 'given to austerity and the spirit', 'prosperous', 'gainful', null],
        ve1: 'refined in taste and the arts, happy', ve5: 'happy', ve12: 'prosperous', sa1: 'leadership and honour, learned, good-looking' } }[l];
    BHAVA[l] = {
      su: sl,
      mo: [X.mo1, X.mo2, null, X.mo4, X.mo5, null, null, X.mo8, X.mo9, X.mo10, X.mo11, null],
      ma: [null, null, sl[2], null, null, sl[5], null, null, null, sl[9], sl[10], null],
      me: X.me.concat(sl.slice(8)),
      ju: X.ju,
      ve: [X.ve1, X.ju[1], null, X.ju[3], X.ve5, X.ju[5], null, null, X.ju[8], X.ju[9], X.ju[10], X.ve12],
      sa: [X.sa1, sl[1], sl[2], null, null, sl[5], null, null, sl[8], sl[9], sl[10], null] };
  }

  // BJ 8.12–18: the favourable side of each graha's daśā
  const DASA = {
    bn: { su: 'ধৈর্য, উদ্যম, খ্যাতি ও প্রতাপ বাড়ার সময়; সোনা, যাত্রা ও কর্তৃপক্ষের সূত্রে লাভ।', mo: 'কোমলতা, দেবভক্তি ও মেধার সময়; গুণীজন, দুগ্ধজাত দ্রব্য, বস্ত্র, ফুল, অন্ন ও পরিশ্রমে লাভ।',
      ma: 'প্রতিপক্ষকে দমন করার সময়; কর্তৃপক্ষ, ভাই ও জমিজমার সূত্রে লাভ।', me: 'বিদ্বানদের প্রশংসা ও যশ, বুদ্ধি ও সৌভাগ্য বাড়ার সময়; বন্ধু, গুরু, মধ্যস্থতা ও যুক্তির কাজে লাভ, ধর্মকাজে সিদ্ধি।',
      ju: 'মান, গুণ, বুদ্ধি ও প্রতাপ বাড়ার সময়; পরামর্শ, নীতি, অধ্যয়ন ও মন্ত্রের সূত্রে ধন; সন্তান, বাহন ও বস্ত্রলাভ, সজ্জনের প্রীতি।',
      ve: 'গান, আনন্দ, সুগন্ধ, ভালো খাওয়া-পরা, জ্ঞান ও প্রিয় বন্ধুর আগমনের সময়; কেনাবেচা ও কৃষিতে লাভ, অর্থাগম।', sa: 'কোনো দল, গ্রাম বা নগরের দায়িত্বে সম্মান পাওয়ার সময়; বাহন ও পশুসম্পদ লাভ।' },
    hi: { su: 'धैर्य, उद्यम, यश और प्रताप बढ़ने का समय; सोना, यात्रा और अधिकारियों के माध्यम से लाभ।', mo: 'कोमलता, देवभक्ति और मेधा का समय; गुणीजन, दुग्ध-पदार्थ, वस्त्र, फूल, अन्न और परिश्रम से लाभ।',
      ma: 'प्रतिपक्ष को दबाने का समय; अधिकारी, भाई और भूमि से लाभ।', me: 'विद्वानों की प्रशंसा और यश, बुद्धि और सौभाग्य बढ़ने का समय; मित्र, गुरु, मध्यस्थता और तर्क के काम से लाभ, धर्मकार्य में सिद्धि।',
      ju: 'मान, गुण, बुद्धि और प्रताप बढ़ने का समय; परामर्श, नीति, अध्ययन और मन्त्र से धन; सन्तान, वाहन और वस्त्र-लाभ, सज्जनों की प्रीति।',
      ve: 'गीत, आनन्द, सुगन्ध, अच्छा खान-पान, ज्ञान और प्रिय मित्र के आगमन का समय; क्रय-विक्रय और कृषि में लाभ, धनागम।', sa: 'किसी समूह, ग्राम या नगर के दायित्व में सम्मान का समय; वाहन और पशुधन लाभ।' },
    en: { su: 'A time of patience, effort, fame and growing influence; gains through gold, travel and those in authority.', mo: 'A time of gentleness, devotion and intellect; gains through the learned, dairy, cloth, flowers, food and hard work.',
      ma: 'A time to overcome rivals; gains through authority, brothers and land.', me: 'A time of praise from the learned and good name, growing intellect and fortune; gains through friends, teachers, mediation and reasoning; success in dharma.',
      ju: 'A time of honour, virtue, intellect and influence; wealth through counsel, policy, study and mantra; children, vehicles and cloth; the goodwill of good people.',
      ve: 'A time of music, joy, fragrance, good food and clothes, knowledge and dear friends; gains in trade and farming, income.', sa: 'A time of honour in charge of a group, village or town; gains of vehicles and livestock.' } };

  const V16 = [1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14];   // BJ 16: verse of each nakṣatra
  const FRAC = ['full', 'three', 'half', 'quarter', 'little'];   // BJ 20.11: ucca, mūlatrikoṇa, sva, mitra, śatru (nīca/asta: none)

  function read(ch, jd, lang) {
    const l = lang || 'bn', c = C().context(ch), g = k => ch.grahas.find(x => x.key === k), mo = g('mo');
    const out = { nak: { i: mo.nak, text: NAK[l][mo.nak], dev: DEV[l][mo.nak], lord: mo.nakLord, src: ['bj 16.' + V16[mo.nak]] },
      rasi: { i: mo.rashi, text: RASI[l][mo.rashi], src: ['bj 17.' + (mo.rashi + 1), 'bj 17.13'] }, bhava: [], dasha: [] };
    for (const k of ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa']) {
      const h = c.H(k), d = c.dig(k) || {}, sgn = g(k).rashi;
      let text = BHAVA[l][k][h - 1];
      if (k === 'mo' && h === 1 && ![3, 0, 1].includes(sgn)) text = null;                            // 20.4: only in Karka, Meṣa, Vṛṣa
      if (k === 'sa' && h === 1 && !([8, 11, 9, 10].includes(sgn) || sgn === 6)) text = null;           // 20.9: Jupiter's, own or exalted sign
      if (k === 'su' && h === 1 && sgn === 0) text = text + (l === 'bn' ? ', ধনবান' : l === 'hi' ? ', धनवान' : ', prosperous');
      if (!text || d.nica || c.asta(k)) continue;
      const f = d.ucca ? 0 : d.mt ? 1 : d.sva ? 2 : d.friend ? 3 : d.enemy ? 4 : 3;
      out.bhava.push({ k, h, text, frac: FRAC[f], src: ['bj 20.' + { su: '1', mo: '4', ma: '6', me: '6', ju: '7', ve: '8', sa: '9' }[k], 'bj 20.11'] });
    }
    const md = ch.dasha.maha.find(m => m.start <= jd && jd < m.end), ad = md && md.sub.find(a => a.start <= jd && jd < a.end);
    for (const [x, lv] of [[md, 'maha'], [ad, 'antara']]) {
      if (!x || !DASA[l][x.lord]) continue;
      const good = [1, 3, 6, 10, 11].includes(c.H(x.lord));
      out.dasha.push({ lv, k: x.lord, start: x.start, end: x.end, text: DASA[l][x.lord], good, src: ['bj 8.' + { su: 12, mo: 13, ma: 14, me: 15, ju: 16, ve: 17, sa: 18 }[x.lord]].concat(good ? ['bj 8.10'] : []) });
    }
    return out;
  }

  const Phala = { read, NAK, RASI, BHAVA, DASA, DEV };
  root.Phala = Phala;
  if (typeof module !== 'undefined') module.exports = Phala;
})(typeof window !== 'undefined' ? window : globalThis);
