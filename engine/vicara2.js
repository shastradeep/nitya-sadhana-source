// Vicāra tabs beyond Phala: dṛṣṭi (BJ 2.13), gochara in favourable houses (Bṛhatsaṃhitā 103.5–45, the favourable
// half only, in our own modern wording), named yogas with their results (BJ 12.11/17/18, 13.5–8, BPHS 19.2,
// Bṛhatsaṃhitā 68 — only the welcome parts; physiognomy, death and harsh lines are left out), house topics (BJ 1.15–16).
(function (root) {
  'use strict';
  const SEVEN = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'];
  // house topics, modern words for the BJ 1.15–16 names
  const BH = {
    bn: ['দেহ ও ব্যক্তিত্ব', 'পরিবার, কথা ও সঞ্চয়', 'সাহস, উদ্যোগ ও ভাইবোন', 'গৃহ, মা ও মনের শান্তি', 'বিদ্যা, বুদ্ধি ও সন্তান', 'প্রতিযোগিতা ও দৈনন্দিন কাজ', 'জীবনসঙ্গী ও অংশীদারি', 'গবেষণা ও গূঢ় বিদ্যা', 'ভাগ্য, ধর্ম ও গুরু', 'কর্ম ও সম্মান', 'আয় ও লাভ', 'ব্যয়, দূরযাত্রা ও আধ্যাত্মিকতা'],
    hi: ['देह और व्यक्तित्व', 'परिवार, वाणी और संचय', 'साहस, उद्यम और भाई-बहन', 'घर, माता और मन की शान्ति', 'विद्या, बुद्धि और सन्तान', 'प्रतियोगिता और दैनिक कार्य', 'जीवनसाथी और साझेदारी', 'शोध और गूढ़ विद्या', 'भाग्य, धर्म और गुरु', 'कर्म और सम्मान', 'आय और लाभ', 'व्यय, दूरयात्रा और आध्यात्मिकता'],
    en: ['self and personality', 'family, speech and savings', 'courage, initiative and siblings', 'home, mother and peace of mind', 'learning, intellect and children', 'competition and daily work', 'spouse and partnerships', 'research and hidden knowledge', 'fortune, dharma and teachers', 'work and honour', 'income and gains', 'expenses, far travel and the spiritual life'] };
  // BJ 2.13: full sight on the 7th; Saturn 3, 10; Jupiter 5, 9; Mars 4, 8
  const FULL = { sa: [3, 7, 10], ju: [5, 7, 9], ma: [4, 7, 8] };
  function drishti(ch) {
    const L = ch.lagna.rashi, out = Array.from({ length: 12 }, () => []);
    for (const k of SEVEN) {
      const s = ch.grahas.find(x => x.key === k).rashi;
      for (const n of FULL[k] || [7]) out[((s + n - 1) - L + 24) % 12].push(k);
    }
    return out;   // index = house − 1
  }
  // favourable gochara from the janma-rāśi (BS 103.4), with the welcome part of each verse
  const G = (v, bn, hi, en) => ({ v, bn, hi, en });
  const GOCH = {
    su: { 3: G(5, 'নতুন দায়িত্ব বা পদ, সঞ্চয়, আনন্দ ও প্রতিপক্ষের ওপর জয়।', 'नया दायित्व या पद, संचय, आनन्द और प्रतिपक्ष पर विजय।', 'a new role or position, savings, joy and the upper hand over rivals.'),
      6: G(6, 'বাধা, প্রতিদ্বন্দ্বিতা ও দুশ্চিন্তা কমে আসে।', 'बाधा, प्रतिद्वन्द्विता और चिन्ता घटती है।', 'obstacles, rivalry and worry recede.'),
      10: G(7, 'বড় সাফল্য; কাজ ধাপে ধাপে সম্পূর্ণ হয়।', 'बड़ी सफलता; काम क्रम से पूरे होते हैं।', 'a notable success; work gets completed step by step.'),
      11: G(7, 'জয়, পদ, সম্মান ও সমৃদ্ধি।', 'विजय, पद, सम्मान और समृद्धि।', 'success, position, honour and prosperity.') },
    mo: { 1: G(8, 'ভালো খাবার, আরাম ও নতুন বস্ত্র।', 'अच्छा भोजन, आराम और नए वस्त्र।', 'good food, comfort and new clothes.'),
      3: G(8, 'বস্ত্র, প্রিয়জনের সঙ্গ, অর্থ, সাফল্য ও সুখ।', 'वस्त्र, प्रियजन का साथ, धन, सफलता और सुख।', 'clothes, the company of loved ones, money, success and happiness.'),
      6: G(9, 'অর্থ ও সুখ; প্রতিপক্ষের প্রভাব কমে।', 'धन और सुख; प्रतिपक्ष का प्रभाव घटता है।', 'money and happiness; rivals lose their hold.'),
      7: G(9, 'যাতায়াতের সুবিধা, সম্মান, আরাম, ভালো খাবার ও অর্থলাভ।', 'यात्रा की सुविधा, सम्मान, आराम, अच्छा भोजन और धनलाभ।', 'easy travel, respect, comfort, good food and gain.'),
      10: G(10, 'কাজে ও নির্দেশ পালনে সাফল্য।', 'काम और निर्देशों में सफलता।', 'success in work and in carrying out plans.'),
      11: G(10, 'উন্নতি, বন্ধুদের সঙ্গে মিলন, অর্থ ও আনন্দ।', 'उन्नति, मित्रों से मिलन, धन और आनन्द।', 'growth, meeting friends, money and joy.') },
    ma: { 3: G(12, 'প্রভাব ও কর্তৃত্ব, অর্থ, পোশাক এবং ধাতু-খনিজ দ্রব্য লাভ।', 'प्रभाव और अधिकार, धन, वस्त्र तथा धातु-खनिज वस्तुओं का लाभ।', 'influence and authority, money, clothing and gains in metals and minerals.'),
      6: G(15, 'বিবাদ ও প্রতিপক্ষের চাপ থেকে মুক্তি; সোনা, প্রবাল, তামা জাতীয় দ্রব্যলাভ।', 'विवाद और प्रतिपक्ष के दबाव से मुक्ति; सोना, प्रवाल, ताँबा जैसी वस्तुओं का लाभ।', 'freedom from disputes and rivals; gains in gold, coral and copper.'),
      11: G(17, 'নানা দিক থেকে অর্থ, জয় ও আনন্দময় ভ্রমণ।', 'अनेक ओर से धन, विजय और आनन्दमय यात्रा।', 'money from many sides, success and enjoyable travel.') },
    me: { 2: G(20, 'অর্থলাভ।', 'धनलाभ।', 'monetary gain.'),
      4: G(21, 'পরিবার ও আত্মীয়দের বৃদ্ধি, অর্থাগম।', 'परिवार और स्वजनों की वृद्धि, धनागम।', 'a growing family circle and incoming money.'),
      6: G(22, 'সৌভাগ্য, জয় ও উন্নতি।', 'सौभाग्य, विजय और उन्नति।', 'good fortune, success and progress.'),
      8: G(22, 'সাফল্য, সন্তানসুখ, বস্ত্র ও অর্থ, দক্ষতা ও মনের আনন্দ।', 'सफलता, सन्तान-सुख, वस्त्र और धन, कुशलता और मन का आनन्द।', 'success, joy from children, clothes and money, skill and a glad mind.'),
      10: G(23, 'প্রতিদ্বন্দ্বিতার অবসান, অর্থ, গৃহসুখ ও আনন্দময় আলাপ।', 'प्रतिद्वन्द्विता का अन्त, धन, गृहसुख और आनन्दमय वार्तालाप।', 'rivalry ends; money, comfort at home and pleasant conversation.'),
      11: G(24, 'অর্থ, সন্তান, সুখ, বন্ধু, বাহন, তৃপ্তি ও মধুর কথা।', 'धन, सन्तान, सुख, मित्र, वाहन, तृप्ति और मधुर वाणी।', 'money, children, happiness, friends, a vehicle, contentment and sweet speech.') },
    ju: { 2: G(25, 'অর্থলাভ, বিরোধ থেকে মুক্তি ও দাম্পত্য আনন্দ।', 'धनलाभ, विरोध से मुक्ति और दाम्पत्य आनन्द।', 'monetary gain, an end to opposition and joy in married life.'),
      5: G(27, 'পরিবার ও সন্তানসুখ, মঙ্গলকাজ, বাহন, সোনা, শহরে গৃহ, বস্ত্র, রত্ন ও গুণের সমাবেশ।', 'परिवार और सन्तान-सुख, मंगलकार्य, वाहन, सोना, नगर में घर, वस्त्र, रत्न और गुणों का संयोग।', 'family and children, auspicious events, vehicles, gold, a house in town, clothes, jewels and a gathering of good qualities.'),
      7: G(29, 'আরাম, অর্থ, ভালো খাবার, ফুল, বাহন, সুন্দর কথা ও সুবুদ্ধি।', 'आराम, धन, अच्छा भोजन, फूल, वाहन, सुन्दर वाणी और सुबुद्धि।', 'comfort, money, good food, flowers, vehicles, graceful speech and sound judgement.'),
      9: G(30, 'দক্ষতা, কর্তৃত্ব, সন্তানসুখ, কাজে ও অর্থে সাফল্য, শস্যলাভ।', 'कुशलता, अधिकार, सन्तान-सुख, काम और धन में सफलता, अन्नलाभ।', 'skill, authority, joy from children, success in work and money, plentiful grain.'),
      11: G(31, 'পদ, সুস্থতা ও অর্থ।', 'पद, स्वास्थ्य और धन।', 'position, good health and money.') },
    ve: { 1: G(32, 'সুগন্ধি ফুল, বস্ত্র, গৃহ ও আসন, ভালো খাবার — জীবনের আনন্দ।', 'सुगन्धित फूल, वस्त्र, घर और आसन, अच्छा भोजन — जीवन का आनन्द।', 'fragrant flowers, clothes, home comforts and good food — the pleasures of life.'),
      2: G(33, 'সন্তান, অর্থ, শস্য, গুণীজনের অনুগ্রহ, পরিবারের মঙ্গল ও অলঙ্কার।', 'सन्तान, धन, अन्न, गुणीजनों का अनुग्रह, परिवार का मंगल और आभूषण।', 'children, money, grain, the favour of those in power, the family\'s welfare and ornaments.'),
      3: G(34, 'কর্তৃত্ব, অর্থ, সম্মান, পদ, সমৃদ্ধি ও বস্ত্র; প্রতিপক্ষ পিছিয়ে যায়।', 'अधिकार, धन, सम्मान, पद, समृद्धि और वस्त्र; प्रतिपक्ष पीछे हटता है।', 'authority, money, honour, position, prosperity and clothes; rivals fall back.'),
      4: G(34, 'বন্ধুসমাগম ও প্রবল শক্তি।', 'मित्रों का संगम और प्रबल शक्ति।', 'meeting friends and great strength.'),
      5: G(35, 'গুরুজনের সন্তোষ, আত্মীয়লাভ, সন্তান ও অর্থ, বন্ধুর সাহায্য।', 'गुरुजनों का सन्तोष, स्वजन-लाभ, सन्तान और धन, मित्र की सहायता।', 'elders are pleased; relatives, children, money and help from friends.'),
      8: G(36, 'গৃহ ও প্রয়োজনীয় সামগ্রী, সংসারে সমৃদ্ধি।', 'घर और आवश्यक सामग्री, गृहस्थी में समृद्धि।', 'a home and its comforts, prosperity in the household.'),
      9: G(37, 'ধর্মকর্ম, দাম্পত্যসুখ, অর্থ ও বস্ত্রের সঞ্চয়।', 'धर्मकार्य, दाम्पत्य-सुख, धन और वस्त्र का संचय।', 'religious merit, married happiness, savings of money and clothes.'),
      11: G(38, 'বন্ধু, অর্থ, ভালো খাবার ও সুগন্ধি।', 'मित्र, धन, अच्छा भोजन और सुगन्ध।', 'friends, money, good food and fragrance.'),
      12: G(38, 'অর্থ ও বস্ত্রের আগমন।', 'धन और वस्त्र का आगमन।', 'money and clothes come in.') },
    sa: { 3: G(41, 'অর্থ, সহায়ক মানুষ, বাহন, গৃহ ও সমৃদ্ধি; সাহসে প্রতিপক্ষকে সামলানো।', 'धन, सहायक लोग, वाहन, घर और समृद्धि; साहस से प्रतिपक्ष को सँभालना।', 'money, helpers, vehicles, a home and prosperity; the courage to handle rivals.'),
      6: G(43, 'প্রতিপক্ষ ও বাধা দূর হয়, দাম্পত্যসুখ।', 'प्रतिपक्ष और बाधाएँ दूर होती हैं, दाम्पत्य-सुख।', 'rivals and obstacles fall away; married happiness.'),
      11: G(45, 'কর্মে তীক্ষ্ণতা ও লাভ।', 'कार्य में तीक्ष्णता और लाभ।', 'sharpness at work and gains.') } };
  // yoga results (welcome parts only)
  const Y = (src, bn, hi, en) => ({ src, bn, hi, en });
  const YPH = {
    musala: Y(['bj 12.11'], 'সম্মানিত, সম্পদশালী, বহু কাজে ব্যস্ত ও সক্রিয়।', 'सम्मानित, सम्पन्न, अनेक कार्यों में व्यस्त और सक्रिय।', 'respected, well-off, busy and active in many undertakings.'),
    nala: Y(['bj 12.11'], 'দক্ষ; স্থির ও টেকসই সম্পদ।', 'कुशल; स्थिर और टिकाऊ सम्पत्ति।', 'skilful; steady, lasting wealth.'),
    rajju: Y(['bj 12.11'], 'ভ্রমণ ও দূরদেশের প্রতি আগ্রহ।', 'यात्रा और दूर देशों में रुचि।', 'a love of travel and far places.'),
    vallaki: Y(['bj 12.17'], 'দক্ষ; গান ও নৃত্যে অনুরাগ।', 'कुशल; गीत और नृत्य में अनुराग।', 'skilful, with a love of music and dance.'),
    damini: Y(['bj 12.18'], 'দানশীল ও পরোপকারী।', 'दानशील और परोपकारी।', 'generous and helpful to others.'),
    pasha: Y(['bj 12.18'], 'অর্থ উপার্জনে দক্ষ; বহু সহায়ক ও আত্মীয়।', 'धन कमाने में कुशल; अनेक सहायक और स्वजन।', 'good at earning; many helpers and relatives.'),
    kedara: Y(['bj 12.18'], 'বহু মানুষের উপকারী; জমি ও কৃষির কাজে আগ্রহ।', 'अनेक लोगों के उपकारी; भूमि और कृषि में रुचि।', 'of use to many people; drawn to land and farming.'),
    shula: Y(['bj 12.18'], 'সাহসী।', 'साहसी।', 'courageous.'),
    sunapha: Y(['bj 13.5'], 'নিজের চেষ্টায় অর্জিত সম্পদ, সমাজে উঁচু প্রতিষ্ঠা; বুদ্ধি, অর্থ ও খ্যাতি।', 'अपने प्रयास से अर्जित धन, समाज में ऊँची प्रतिष्ठा; बुद्धि, धन और ख्याति।', 'self-earned wealth and high standing; intelligence, money and fame.'),
    anapha: Y(['bj 13.5'], 'নেতৃত্বের ক্ষমতা, সুস্থ শরীর, সুশীল স্বভাব, সুনাম, রুচিশীল সাজ ও মনের তৃপ্তি।', 'नेतृत्व की क्षमता, स्वस्थ शरीर, सुशील स्वभाव, सुनाम, रुचिपूर्ण वेश और मन की तृप्ति।', 'leadership, a healthy body, good character, a fine name, good taste in dress and contentment.'),
    durudhara: Y(['bj 13.6'], 'জীবনের সুখ-স্বাচ্ছন্দ্য, সম্পদ ও বাহন, উদার মন ও ভালো সহায়ক।', 'जीवन का सुख-आराम, सम्पत्ति और वाहन, उदार मन और अच्छे सहायक।', 'comfort and enjoyment, wealth and vehicles, generosity and good helpers.'),
    gajakesari: Y(['bphs 19.2'], 'তেজস্বী, সম্পদশালী, মেধাবী ও গুণী; প্রভাবশালী মহলে সমাদর।', 'तेजस्वी, सम्पन्न, मेधावी और गुणी; प्रभावशाली लोगों में आदर।', 'radiant, prosperous, bright and gifted; valued by people of influence.'),
    hamsa: Y(['bs 68.24', 'bs 68.26'], 'প্রসন্ন স্বভাব, মধুর কণ্ঠ ও সুরুচি; বিস্তৃত ক্ষেত্রে নেতৃত্ব ও প্রতিষ্ঠা।', 'प्रसन्न स्वभाव, मधुर स्वर और सुरुचि; विस्तृत क्षेत्र में नेतृत्व और प्रतिष्ठा।', 'a cheerful nature, a sweet voice and fine taste; leadership and standing over a wide field.'),
    malavya: Y(['bs 68.10', 'bs 68.11'], 'সুগঠিত সুন্দর দেহ, উজ্জ্বল চোখ; নিজের উদ্যমে সম্পদ, অন্যদের রক্ষা করার সামর্থ্য ও বুদ্ধি।', 'सुगठित सुन्दर देह, उज्ज्वल नेत्र; अपने उद्यम से धन, दूसरों की रक्षा का सामर्थ्य और बुद्धि।', 'a well-formed, handsome body and bright eyes; wealth by one\'s own effort, the power to protect others, and intelligence.'),
    bhadra: Y(['bs 68.13', 'bs 68.19'], 'সুগঠিত দেহ, কোমল স্বভাব; সাহসে অর্জিত সাফল্য ও তার সুষ্ঠু ভোগ।', 'सुगठित देह, कोमल स्वभाव; साहस से अर्जित सफलता और उसका सुन्दर भोग।', 'a well-built body and a gentle nature; success won by courage and well enjoyed.'),
    shasha: Y(['bs 68.20'], 'দ্রুত কাজ; বিদ্যা, ধাতু ও ব্যবসায় দক্ষতা; দলের নেতৃত্ব, সাহস, মায়ের প্রতি ভক্তি; বন, পাহাড় ও নদীর প্রতি টান।', 'शीघ्र कार्य; विद्या, धातु और व्यापार में कुशलता; दल का नेतृत्व, साहस, माता के प्रति भक्ति; वन, पर्वत और नदी से लगाव।', 'quick at work; skilled in learning, metals and trade; leads a team, brave, devoted to the mother; drawn to forests, hills and rivers.'),
    rucaka: Y(['bs 68.27', 'bs 68.28'], 'সুন্দর ভ্রূ ও চুল, সাহস, ব্যায়ামে অনুরাগ, শ্রেষ্ঠ পরামর্শদাতা; সাহসে কার্যসিদ্ধি।', 'सुन्दर भौंहें और केश, साहस, व्यायाम में रुचि, श्रेष्ठ परामर्शदाता; साहस से कार्यसिद्धि।', 'fine brows and hair, courage, a love of exercise, an excellent adviser; achieves through daring.') };
  // what each graha adds to sunaphā / anaphā / durudharā (BJ 13.7–8)
  const SUNPL = {
    ma: Y(['bj 13.7'], 'উদ্যম, সাহস ও সম্পদ।', 'उद्यम, साहस और सम्पत्ति।', 'drive, courage and wealth.'),
    me: Y(['bj 13.7'], 'দক্ষতা, মিষ্টভাষা, শিল্পকলায় নৈপুণ্য।', 'कुशलता, मधुर वाणी, कलाओं में निपुणता।', 'skill, pleasant speech and mastery of the arts.'),
    ju: Y(['bj 13.7'], 'অর্থ, ধর্ম ও সুখ; গুণীজনের সম্মান।', 'धन, धर्म और सुख; गुणीजनों का सम्मान।', 'wealth, dharma and happiness; honoured by the worthy.'),
    ve: Y(['bj 13.7'], 'প্রচুর সম্পদ, সৌন্দর্য ও জীবনের আনন্দে রুচি।', 'प्रचुर धन, सौन्दर्य और जीवन के आनन्द में रुचि।', 'plenty of wealth and a taste for beauty and the joys of life.'),
    sa: Y(['bj 13.8'], 'বহু কাজের কর্তা, দলের নেতা।', 'अनेक कार्यों के कर्ता, दल के नेता।', 'manages many undertakings; a leader of the group.') };

  // Sudarśana cakra (BPHS 74.4–14, 74.21–26): each house read from the lagna, the Moon and the Sun.
  // Occupied: judged by its occupants; empty: by the full aspects on it; neither: by its lord's strength.
  // Benefics and the house lord help, malefics hinder; the Sun helps only in the first; an exalted malefic does not hinder.
  const LORDS = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4].map(i => ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'][i]);
  const UCC = { su: 0, mo: 1, ma: 9, me: 5, ju: 3, ve: 11, sa: 6 };
  function sudarshana(ch, strength, waxing) {
    const pos = {}; for (const g of ch.grahas) pos[g.key] = g.rashi;
    const BEN = ['ju', 've', 'me'].concat(waxing ? ['mo'] : []), MAL = ['su', 'ma', 'sa', 'ra', 'ke'].concat(waxing ? [] : ['mo']);
    const sees = (k, s) => (FULL[k] || [7]).some(n => (pos[k] + n - 1) % 12 === s);
    const bases = [ch.lagna.rashi, pos.mo, pos.su], rows = [];
    for (let h = 1; h <= 12; h++) {
      const ring = bases.map(b => {
        const s = (b + h - 1) % 12, lord = LORDS[s];
        const occ = Object.keys(pos).filter(k => pos[k] === s), asp = SEVEN.filter(k => pos[k] !== s && sees(k, s));
        const set = occ.length ? occ : asp;
        const val = k => k === lord ? 1 : BEN.includes(k) ? 1 : MAL.includes(k) ? ((k === 'su' && h === 1) || UCC[k] === pos[k] ? 0 : -1) : 0;
        let sc = set.reduce((a, k) => a + val(k), 0);
        if (!occ.length && sees(lord, s) && !asp.includes(lord)) sc += 1;
        if (!set.length) sc = (strength(lord) || 0) >= 0.5 ? 1 : 0;
        return sc > 0 ? 1 : sc < 0 ? -1 : 0;
      });
      rows.push({ h, ring, good: ring.filter(x => x > 0).length });
    }
    return rows;
  }

  // Gochara Phaladarpaṇa 4.10–21 (its table only; the book's text is not used): a graha in a good house is obstructed (vedha)
  // by any graha in the paired house, except Sun–Saturn and Moon–Mercury, and the nodes do not obstruct each other
  const VEDHA = { su: { 3: 9, 6: 12, 10: 4, 11: 5 }, mo: { 1: 5, 3: 9, 6: 12, 7: 2, 10: 4, 11: 5 }, ma: { 3: 12, 6: 9, 11: 5 }, me: { 2: 5, 4: 3, 6: 9, 8: 7, 10: 8, 11: 12 },
    ju: { 2: 12, 5: 4, 7: 3, 9: 10, 11: 8 }, ve: { 1: 8, 2: 7, 3: 1, 4: 10, 5: 9, 8: 5, 9: 11, 11: 3, 12: 6 }, sa: { 3: 12, 6: 9, 11: 5 } };
  VEDHA.ra = VEDHA.su; VEDHA.ke = VEDHA.su;
  const NOV = [['su', 'sa'], ['mo', 'me']];
  function vedha(TR, k) {
    const x = TR.find(y => y.k === k), vh = VEDHA[k] && VEDHA[k][x.h]; if (!vh) return null;
    return TR.filter(y => y.k !== k && y.h === vh && !NOV.some(p => p.includes(k) && p.includes(y.k)) && !(['ra', 'ke'].includes(k) && ['ra', 'ke'].includes(y.k))).map(y => y.k);
  }
  // Khanā's wealth yogas (Bṛhat Khanār Vacan 3.4–3.14)
  function khanaDhana(ch) {
    const L = ch.lagna.rashi, pos = {}; for (const g of ch.grahas) pos[g.key] = g.rashi;
    const H = k => ((pos[k] - L + 12) % 12) + 1, s5 = (L + 4) % 12, in11 = (...ks) => ks.every(k => H(k) === 11);
    const touch = (k, s) => pos[k] === s || (FULL[k] || [7]).some(n => (pos[k] + n - 1) % 12 === s);
    const R = [], add = (ok, v, gs) => { if (ok) R.push({ v, g: gs }); };
    add([1, 6].includes(s5) && H('ve') === 5 && in11('sa'), 4, ['ve', 'sa']);
    add([2, 5].includes(s5) && H('me') === 5 && in11('mo', 'ma'), 5, ['me', 'mo', 'ma']);
    add([9, 10].includes(s5) && H('su') === 5 && in11('me'), 6, ['su', 'me']);
    add(s5 === 4 && H('su') === 5 && in11('ju'), 7, ['su', 'ju']);
    add([9, 10].includes(s5) && H('sa') === 5 && in11('ma'), 8, ['sa', 'ma']);
    add([8, 11].includes(s5) && H('ju') === 5 && in11('mo', 'ma'), 9, ['ju', 'mo', 'ma']);
    add(L === 4 && H('su') === 1 && ['ma', 'ju'].some(k => touch(k, L)), 10, ['su']);
    add(L === 3 && H('mo') === 1 && ['ju', 'ma'].every(k => touch(k, L)), 11, ['mo']);
    add([0, 7].includes(L) && H('ma') === 1 && ['mo', 've', 'sa'].some(k => touch(k, L)), 12, ['ma']);
    add([8, 11].includes(L) && H('ju') === 1 && ['me', 'ma'].some(k => touch(k, L)), 13, ['ju']);
    add([1, 6].includes(L) && H('ve') === 1 && ['sa', 'me'].some(k => touch(k, L)), 14, ['ve']);
    return R;
  }
  // Keśavīya jātakapaddhati 1.39: grahas in upacaya (3, 6, 10, 11) from the lagna or the Moon, in own, exaltation,
  // friendly or mūlatrikoṇa sign — their good results come in full
  function kjpUpacaya(ch, dig) {
    const L = ch.lagna.rashi, pos = {}; for (const g of ch.grahas) pos[g.key] = g.rashi;
    const up = (from, k) => [3, 6, 10, 11].includes(((pos[k] - from + 12) % 12) + 1);
    return SEVEN.filter(k => (up(L, k) || up(pos.mo, k)) && (d => d && (d.sva || d.ucca || d.mt || d.friend))(dig(k)));
  }
  // Keśavīya 1.3: bhāva madhya by trisecting the quadrants (lagna, 4th = MC + 180°, 7th, 10th = MC), and the sandhis between
  function bhavaSphuta(ch) {
    const n = x => ((x % 360) + 360) % 360, L = ch.lagna.lon, M = ch.mc, IC = n(M + 180);
    const t = n(IC - L) / 3, u = (180 - n(IC - L)) / 3, mid = [L, L + t, L + 2 * t, IC, IC + u, IC + 2 * u].map(n);
    const all = mid.concat(mid.map(x => n(x + 180)));
    const sandhi = all.map((x, i) => { const y = all[(i + 1) % 12]; return n(x + n(y - x) / 2); });
    return { mid: all, sandhi };
  }
  const Vic2 = { BH, drishti, GOCH, YPH, SUNPL, sudarshana, vedha, khanaDhana, kjpUpacaya, bhavaSphuta };
  root.Vic2 = Vic2;
  if (typeof module !== 'undefined') module.exports = Vic2;
})(typeof window !== 'undefined' ? window : globalThis);
