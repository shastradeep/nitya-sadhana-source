// The summary by subject of life (old Kundali Pathan "সারাংশ"): Rules2.areas judges each of the twelve
// bhāvas from the lagna and from the Moon (BPHS 11, 16, 21, 22, 25, 33, 42, 45, 53; Bhāvaprakāśa 5;
// Laghujātaka 12). Here only the supporting factors are shown, each rewritten in modern words in three
// languages; factors with a harsh, fearful, age- or count-bound result are dropped, as is the eighth
// bhāva (āyu) as a subject.
(function (root) {
  'use strict';
  const T3 = (bn, hi, en) => ({ bn, hi, en });
  const AREA = [
    T3('দেহ, ব্যক্তিত্ব ও স্বভাব', 'देह, व्यक्तित्व और स्वभाव', 'Body, personality and nature'),
    T3('অর্থ, সঞ্চয় ও পরিবার', 'धन, संचय और परिवार', 'Money, savings and family'),
    T3('সাহস, উদ্যোগ ও ভাইবোন', 'साहस, उद्यम और भाई-बहन', 'Courage, initiative and siblings'),
    T3('মা, গৃহ, বাহন ও মনের সুখ', 'माता, घर, वाहन और मन का सुख', 'Mother, home, vehicles and contentment'),
    T3('বিদ্যা, বুদ্ধি ও সন্তান', 'विद्या, बुद्धि और सन्तान', 'Learning, intellect and children'),
    T3('প্রতিযোগিতা ও কাজের চাপ সামলানো', 'प्रतियोगिता और काम का दबाव सँभालना', 'Competition and handling pressure'),
    T3('বিবাহ, জীবনসঙ্গী ও অংশীদারি', 'विवाह, जीवनसाथी और साझेदारी', 'Marriage, spouse and partnerships'),
    null,
    T3('ভাগ্য, ধর্ম ও পিতা', 'भाग्य, धर्म और पिता', 'Fortune, dharma and father'),
    T3('কর্ম, জীবিকা ও সম্মান', 'कर्म, आजीविका और सम्मान', 'Work, livelihood and honour'),
    T3('আয় ও লাভ', 'आय और लाभ', 'Income and gains'),
    T3('ব্যয়, দূরযাত্রা ও আধ্যাত্মিকতা', 'व्यय, दूरयात्रा और आध्यात्मिकता', 'Spending, far travel and the spiritual life')];
  const VERD = { 'অনুকূল': ['on', T3('সহায়ক', 'सहायक', 'supportive')], 'মিশ্র': ['', T3('মিশ্র', 'मिश्र', 'mixed')], 'প্রতিকূল': ['', T3('সাধনায় মন দিন', 'साधना पर ध्यान दें', 'give it attention in your sādhanā')] };
  const GB = { 'রবি': 'su', 'সূর্য': 'su', 'চন্দ্র': 'mo', 'মঙ্গল': 'ma', 'বুধ': 'me', 'বৃহস্পতি': 'ju', 'শুক্র': 've', 'শনি': 'sa', 'রাহু': 'ra', 'কেতু': 'ke' };
  const grahasIn = t => { const out = []; for (const [w, k] of Object.entries(GB)) if (t.includes(w) && !out.includes(k)) out.push(k); return out; };
  // specific factors: source → modern phrase (null = not shown)
  const CHILD = T3('সন্তানসুখের যোগ', 'सन्तान-सुख का योग', 'a yoga for the joy of children');
  const RAJA = T3('নেতৃত্ব, পদ ও প্রতিষ্ঠার যোগ (রাজযোগ)', 'नेतृत्व, पद और प्रतिष्ठा का योग (राजयोग)', 'a yoga for leadership, position and standing (rāja-yoga)');
  const CAREER = T3('কর্মক্ষেত্রে প্রধান ভূমিকা ও উচ্চপদ', 'कार्यक्षेत्र में प्रमुख भूमिका और उच्च पद', 'a leading role and high position at work');
  const SIB = T3('ভাইবোনের সুখ ও সহায়তা', 'भाई-बहनों का सुख और सहयोग', 'happiness and support from siblings');
  const HOME = T3('নিজের সুন্দর বাড়ি', 'अपना सुन्दर घर', 'a fine home of one\'s own');
  const GAIN = T3('অর্থলাভের যোগ', 'धनलाभ का योग', 'a yoga for monetary gain');
  const LUCK = T3('ভাগ্যের প্রবল সহায়তা', 'भाग्य का प्रबल साथ', 'strong support of fortune');
  const AV = T3('গ্রহের শুভ অবস্থা — এই বিষয়ে শুভ', 'ग्रह की शुभ अवस्था — इस विषय में शुभ', 'a graha in a favourable state — good for this subject');
  const SPOUSE = T3('গুণী, শিক্ষিত ও আনন্দময় জীবনসঙ্গী', 'गुणी, शिक्षित और प्रसन्न जीवनसाथी', 'a gifted, cultured and cheerful spouse');
  const PF = {
    'bhp 5.s1.02': T3('সারাজীবন সুখ, সমৃদ্ধি ও প্রজ্ঞা', 'जीवनभर सुख, समृद्धि और प्रज्ञा', 'lifelong happiness, prosperity and wisdom'),
    'bhp 5.s10.01': T3('পিতার প্রতি অনুরাগ ও সহযোগিতা', 'पिता के प्रति स्नेह और सहयोग', 'close to and supportive of the father'),
    'bhp 5.s10.08': T3('ইচ্ছা দ্রুত পূরণ হয়', 'इच्छाएँ शीघ्र पूरी होती हैं', 'wishes are fulfilled quickly'),
    'bhp 5.s10.11': T3('তীর্থ ও পবিত্র নদীর প্রতি ভক্তি', 'तीर्थ और पवित्र नदियों के प्रति भक्ति', 'devotion to pilgrimage and sacred rivers'),
    'bhp 5.s10.12': T3('জনকল্যাণমূলক নির্মাণে (জলাশয়, মন্দির) উদ্যোগ', 'जनकल्याण के निर्माण (जलाशय, मन्दिर) में पहल', 'initiative in public works such as water tanks and temples'),
    'bhp 5.s10.20': T3('শুভ দশায় তীর্থভ্রমণ', 'शुभ दशा में तीर्थयात्रा', 'pilgrimage during a favourable daśā'),
    'bhp 5.s11.01': T3('নানা দিক থেকে অর্থলাভ', 'अनेक स्रोतों से धनलाभ', 'income from many sources'),
    'bhp 5.s11.02': T3('পরিশ্রমে অর্থলাভ', 'परिश्रम से धनलाभ', 'gains through steady effort'),
    'bhp 5.s11.08': T3('বহু উপায়ে সমৃদ্ধি', 'अनेक उपायों से समृद्धि', 'prosperity through many channels'),
    'bhp 5.s2.01': T3('প্রচুর সম্পদ', 'प्रचुर सम्पत्ति', 'ample wealth'),
    'bhp 5.s3.04': T3('ছোট ভাইবোনের কাছ থেকে আনন্দ', 'छोटे भाई-बहनों से सुख', 'joy from younger siblings'),
    'bhp 5.s4.01': T3('সমাজে উঁচু মর্যাদা ও সম্মান', 'समाज में ऊँची प्रतिष्ठा और सम्मान', 'high standing and respect'),
    'bhp 5.s4.02': T3('ভালো বাহনের সুখ', 'अच्छे वाहन का सुख', 'the comfort of good vehicles'),
    'bhp 5.s4.03': T3('দৃঢ় বন্ধুত্ব ও নিজের বাড়ি', 'दृढ़ मित्रता और अपना घर', 'firm friendships and a home of one\'s own'),
    'bhp 5.s5.01': T3('দ্রুত বিদ্যালাভ ও উচ্চজ্ঞান', 'शीघ्र विद्या और उच्च ज्ञान', 'quick learning and higher knowledge'),
    'bhp 5.s5.08': CHILD, 'bhp 5.s5.24': CHILD,
    'bhp 5.s5.21': T3('গুণী ও সফল সন্তান', 'गुणी और सफल सन्तान', 'gifted, successful children'),
    'bhp 5.s7.04': SPOUSE, 'bhp 5.s7.09': SPOUSE, 'bhp 5.s7.12': SPOUSE,
    'bhp 5.s8.01': T3('পরিণত বয়সে সুখ ও ধর্মনিষ্ঠা', 'परिपक्व आयु में सुख और धर्मनिष्ठा', 'happiness and devotion in later life'),
    'bhp 5.s9.01': T3('সম্মান ও স্বীকৃতি', 'सम्मान और मान्यता', 'honour and recognition'),
    'bhp 5.s9.02': T3('সম্মান ও স্বীকৃতি', 'सम्मान और मान्यता', 'honour and recognition'),
    'bhp 5.s9.05': T3('বাড়ি, বাহন ও জমি', 'घर, वाहन और भूमि', 'house, vehicles and land'),
    'bhp 5.s9.06': T3('সমৃদ্ধি ও উচ্চপদ', 'समृद्धि और उच्च पद', 'prosperity and high position'),
    'bhp 5.s9.07': T3('দানে ও তীর্থে আগ্রহ, তেজস্বিতা', 'दान और तीर्थ में रुचि, तेजस्विता', 'generous, devout and radiant'),
    'bhp 5.s9.08': T3('পরিবারসহ গভীর সুখ', 'परिवार सहित गहरा सुख', 'deep happiness with the family'),
    'bhp 5.s9.11': T3('নীতিজ্ঞান ও পাণ্ডিত্য', 'नीति-ज्ञान और पाण्डित्य', 'sound ethics and scholarship'),
    'bhp 5.s9.13': T3('ভাইবোনের সহায়তায় উন্নতি', 'भाई-बहनों की सहायता से उन्नति', 'progress with siblings\' help'),
    'bhp 5.s9.14': T3('সন্তানের মাধ্যমে সৌভাগ্য', 'सन्तान से सौभाग्य', 'good fortune through children'),
    'bphs 16.133': T3('সৌভাগ্য, গুণ, উদারতা ও স্বাচ্ছন্দ্য', 'सौभाग्य, गुण, उदारता और सुख-सुविधा', 'good fortune, virtue, generosity and comfort'),
    'bphs 16.182': LUCK, 'bphs 16.190': LUCK, 'bphs 16.206': LUCK, 'bphs 53.4': LUCK, 'bphs 53.7-8': LUCK,
    'bphs 16.183': T3('পিতার সৌভাগ্য ও সমৃদ্ধি', 'पिता का सौभाग्य और समृद्धि', 'the father\'s good fortune and prosperity'),
    'bphs 16.186': T3('পিতার সৌভাগ্য ও সমৃদ্ধি', 'पिता का सौभाग्य और समृद्धि', 'the father\'s good fortune and prosperity'),
    'bphs 16.211': T3('সৎকর্মে নিষ্ঠা', 'सत्कर्म में निष्ठा', 'dedication to good work'),
    'bphs 16.221': T3('সৎকর্মে নিষ্ঠা', 'सत्कर्म में निष्ठा', 'dedication to good work'),
    'bphs 16.216': T3('সুখী জীবন', 'सुखी जीवन', 'a happy life'),
    'bphs 16.223': T3('সুনাম', 'सुकीर्ति', 'a good reputation'), 'bphs 16.224': T3('সুনাম', 'सुकीर्ति', 'a good reputation'),
    'bphs 16.228': T3('বহু লাভ', 'अनेक लाभ', 'many gains'),
    'bphs 16.230': GAIN, 'bphs 16.231': GAIN, 'bphs 16.234': GAIN,
    'bphs 16.233': T3('ধনধান্যে সমৃদ্ধি', 'धन-धान्य से समृद्धि', 'prosperity in wealth and provisions'),
    'bphs 16.235': T3('বিবাহের পরে উন্নতি', 'विवाह के बाद उन्नति', 'progress after marriage'),
    'bphs 16.236': T3('ভাইবোনের মাধ্যমে অর্থলাভ', 'भाई-बहनों से धनलाभ', 'gains through siblings'),
    'bphs 16.237-238': T3('আরামদায়ক গৃহ ও স্বাচ্ছন্দ্য', 'आरामदायक घर और सुख-सुविधा', 'a comfortable home and ease'),
    'bphs 16.24': T3('শরীর-মন ভালো রাখার শক্তি', 'तन-मन स्वस्थ रखने की शक्ति', 'resilience of body and mind'),
    'bphs 16.240': T3('দাম্পত্য সুখ', 'दाम्पत्य सुख', 'happiness in married life'),
    'bphs 16.245': T3('নিজের দেশেই প্রতিষ্ঠা', 'अपने देश में ही प्रतिष्ठा', 'settled and established in one\'s own land'),
    'bphs 16.25': T3('সমৃদ্ধি ও প্রভাবশালী মহলে সমাদর', 'समृद्धि और प्रभावशाली लोगों में आदर', 'prosperity and regard among people of influence'),
    'bphs 16.27': T3('খ্যাতি, শ্রী ও স্বাচ্ছন্দ্য', 'कीर्ति, श्री और सुख-सुविधा', 'fame, grace and comfort'),
    'bphs 16.28': T3('নেতৃত্বের লক্ষণ', 'नेतृत्व के लक्षण', 'marks of leadership'),
    'bphs 16.35': T3('দ্রুত ও প্রশংসনীয় বিদ্যালাভ', 'शीघ्र और प्रशंसनीय विद्या', 'quick, admirable learning'),
    'bphs 16.43': T3('সৎ, পরিবারের রক্ষক ও বাকপটু', 'सज्जन, परिवार के रक्षक और वाक्पटु', 'upright, a protector of the family and well-spoken'),
    'bphs 16.44': T3('মানুষের পাশে দাঁড়ানো, প্রভাবশালী', 'लोगों के सहायक, प्रभावशाली', 'stands by people; influential'),
    'bphs 16.46': T3('পরোপকারী, মানুষের পাশে দাঁড়ান', 'परोपकारी, लोगों के सहायक', 'helpful to others'),
    'bphs 16.47': T3('সুন্দর চোখ', 'सुन्दर नेत्र', 'beautiful eyes'),
    'bphs 16.49': SIB, 'bphs 16.52': SIB, 'bphs 16.53': SIB, 'bphs 16.59': SIB,
    'bphs 16.60': HOME, 'bphs 16.61': HOME, 'bphs 16.65': HOME,
    'bphs 16.63': T3('প্রখর বুদ্ধি', 'प्रखर बुद्धि', 'sharp intelligence'),
    'bphs 16.64': T3('সুখ ও বাহনের উন্নতি', 'सुख और वाहन की वृद्धि', 'growing comfort and vehicles'),
    'bphs 16.66': T3('আত্মীয়দের মধ্যে সম্মান', 'स्वजनों में सम्मान', 'respected among relatives'),
    'bphs 16.68': T3('পাণ্ডিত্য', 'पाण्डित्य', 'scholarship'),
    'bphs 16.71-72': T3('বাহনলাভ', 'वाहन-लाभ', 'acquiring a vehicle'),
    'bphs 16.76': CHILD, 'bphs 16.84': CHILD, 'bphs 16.88': CHILD, 'bphs 16.90': CHILD, 'bphs 16.91': CHILD, 'bphs 16.99': CHILD,
    'bphs 33.105': CHILD, 'bphs 33.106': CHILD, 'bphs 33.107': CHILD, 'bphs 33.108': CHILD, 'bphs 33.110': CHILD, 'bphs 33.111': CHILD,
    'bphs 33.112': CHILD, 'bphs 33.113': CHILD, 'bphs 33.116': CHILD, 'bphs 33.117': CHILD,
    'bphs 21.4-8': RAJA, 'bphs 21.9': RAJA, 'bphs 21.10': RAJA, 'bphs 21.11': RAJA, 'bphs 21.13': RAJA, 'bphs 21.14': RAJA, 'bphs 21.15-16': RAJA,
    'bphs 21.21-22': RAJA, 'bphs 21.23': RAJA, 'bphs 21.24': RAJA, 'bphs 21.25': RAJA, 'bphs 21.26-29': RAJA, 'bphs 21.28': RAJA, 'bphs 21.29-30': RAJA,
    'bphs 22.1': CAREER, 'bphs 22.2,bphs 22.8': CAREER, 'bphs 22.4': CAREER, 'bphs 22.5': CAREER, 'bphs 22.7': CAREER,
    'bphs 22.3': T3('তীক্ষ্ণ বুদ্ধি ও নেতৃত্ব', 'तीक्ष्ण बुद्धि और नेतृत्व', 'keen intellect and leadership'),
    'bphs 22.6': T3('কারকের দশায় সেই বিষয় থেকে উপার্জন', 'कारक की दशा में उसी विषय से आय', 'earnings from the kāraka\'s field in its daśā'),
    'bphs 25.160': AV, 'bphs 25.162': AV, 'bphs 25.163': AV, 'bphs 25.167': AV,
    'bphs 10.30': T3('শুভ অর্গলা — বাধাহীন সহায়তা', 'शुभ अर्गला — निर्बाध सहायता', 'benefic argalā — unobstructed support'),
    'bphs 45.s6.47-48': T3('সর্বাষ্টকবর্গে ভালো রেখা', 'सर्वाष्टकवर्ग में अच्छी रेखाएँ', 'a good score in the sarvāṣṭakavarga'),
    'lj 12.r4': T3('প্রতিপক্ষকে সামলানোর ক্ষমতা', 'प्रतिपक्ष को सँभालने की क्षमता', 'the ability to handle rivals') };
  const MK = [[/দুঃস্থান|দ্বাদশে|ষষ্ঠে|অষ্টমে/, 'dus'], [/পাপগ্রহের দৃষ্টি|পাপদৃষ্টি/, 'asp'], [/অর্গলা/, 'arg'], [/সর্বাষ্টকে/, 'sav'], [/ভাববল/, 'bal'], [/ক্ষুধিত|ক্ষোভিত|বৃদ্ধ|সুষুপ্তি|খল/, 'ava'], [/ত্রিকেশ/, 'trik'], [/পাপযুক্ত|পাপগ্রহ/, 'pap']];
  const MKL = { dus: T3('ভাবেশ দুর্বল স্থানে', 'भावेश दुर्बल स्थान में', 'the house lord sits in a weak house'), asp: T3('কঠিন গ্রহের দৃষ্টি', 'कठोर ग्रह की दृष्टि', 'a hard graha\'s aspect'),
    arg: T3('দুদিক থেকে চাপ (পাপ-অর্গলা)', 'दोनों ओर से दबाव (पाप-अर्गला)', 'pressure from both sides (malefic argalā)'), sav: T3('অষ্টকবর্গে রেখা কম', 'अष्टकवर्ग में रेखाएँ कम', 'few points in the aṣṭakavarga'),
    bal: T3('ভাববল তুলনায় কম', 'भावबल अपेक्षाकृत कम', 'house strength on the low side'), ava: T3('গ্রহ অস্বস্তিকর অবস্থায়', 'ग्रह असहज अवस्था में', 'a graha in an uneasy state'),
    trik: T3('৬/৮/১২-এর পতির যোগ', '६/८/१२ के स्वामी का योग', 'a link with the lord of 6, 8 or 12'), pap: T3('কঠিন গ্রহের যোগ', 'कठोर ग्रह का योग', 'a hard graha joined') };
  const HINT = { bn: 'যত্নের দিক: {f} — এই বিষয়ে তাড়াহুড়ো না করে ধৈর্য রাখুন; সাধনা পাতার প্রতিকার সাহায্য করবে।', hi: 'ध्यान देने की बात: {f} — इस विषय में जल्दबाज़ी न करें, धैर्य रखें; साधना पृष्ठ के उपाय सहायता करेंगे।', en: 'Needs care: {f} — go slowly and patiently in this area; the remedies on the sādhanā page help.' };
  const RANK = ['প্রথম', 'দ্বিতীয়', 'তৃতীয়'];
  // one supporting factor → {k: dedupe key, txt: T3, src, g: grahas} or null
  function phrase(p, GN) {
    const key = p.src.join(','), t = p.t;
    if (key === 'bphs 11.39') { const g = grahasIn(t); return { k: '11.39', src: p.src, g, gen: 'lord' }; }
    if (key === 'bphs 16.15-16') {
      if (/নিজ ভাবকে দেখছে/.test(t)) return { k: 'own', src: p.src, g: [], gen: 'own' };
      return { k: 'ben', src: p.src, g: grahasIn(t), gen: 'ben' };
    }
    if (key === 'bphs 16.15-16,bphs 25.18-19,bphs 25.3-5') return { k: 'act', src: p.src, g: grahasIn(t), gen: 'act' };
    if (key === 'bphs 42.32-37') return RANK.some(r => t.includes(r)) ? { k: 'rank', src: p.src, g: [], gen: 'rank' } : null;
    if (key === 'bhp 5.s6.01') return /শত্রুনাশক/.test(t) ? { k: key, src: p.src, txt: PF['lj 12.r4'] } : null;
    if (key === 'bhp 5.s9.16') return /স্ত্রী\/স্বামী/.test(t) ? { k: key, src: p.src, txt: T3('জীবনসঙ্গীর মাধ্যমে ভাগ্যোদয়', 'जीवनसाथी से भाग्योदय', 'fortune rises through the spouse') }
      : /শত্রু থেকেও লাভ/.test(t) ? { k: key + 'b', src: p.src, txt: T3('প্রতিপক্ষের কাছ থেকেও লাভ', 'प्रतिपक्ष से भी लाभ', 'gain even from rivals') } : null;
    const x = PF[key]; return x ? { k: x.bn, src: p.src, txt: x } : null;
  }
  const GEN = {
    lord: T3('ভাবেশ {g} কেন্দ্র বা ত্রিকোণে — বিষয়টি স্থির ও সুরক্ষিত', 'भावेश {g} केन्द्र या त्रिकोण में — विषय स्थिर और सुरक्षित', 'the house lord {g} in a kendra or trikoṇa — the subject stands firm'),
    own: T3('ভাবেশের নিজের ভাবে দৃষ্টি — বিষয়টি রক্ষিত', 'भावेश की अपने भाव पर दृष्टि — विषय रक्षित', 'the house lord looks at its own house — the subject is protected'),
    ben: T3('শুভগ্রহের সহায়তা: {g}', 'शुभग्रहों का साथ: {g}', 'support of benefics: {g}'),
    act: T3('ভাবেশ {g} সক্রিয় অবস্থায় — এই বিষয়ের সুখ', 'भावेश {g} सक्रिय अवस्था में — इस विषय का सुख', 'the house lord {g} is in an active state — happiness in this subject'),
    rank: T3('এই ভাবের বল বারোটির মধ্যে প্রথম সারিতে', 'इस भाव का बल बारह में प्रथम पंक्ति में', 'this house is among the strongest of the twelve'),
    active: T3('চলতি দশায় এই বিষয় সক্রিয়: {g}', 'चालू दशा में यह विषय सक्रिय: {g}', 'active in the running daśā: {g}') };
  // r2 = Rules2.evaluate2(...); GN = graha name function for the language
  function build(r2, l, GN) {
    const out = [];
    for (const a of r2.areas) {
      const A = AREA[a.n - 1]; if (!A || a.sensitive) continue;
      const seen = new Map();
      for (const p of a.plus) { const x = phrase(p, GN); if (!x) continue;
        const o = seen.get(x.k); if (o) { for (const g of x.g || []) if (!o.g.includes(g)) o.g.push(g); for (const s of x.src) if (!o.src.includes(s)) o.src.push(s); }
        else seen.set(x.k, { ...x, g: [...(x.g || [])], src: [...x.src] }); }
      const lines = [...seen.values()].sort((a, b) => (a.gen ? 1 : 0) - (b.gen ? 1 : 0)).map(x => ({
        text: (x.txt || GEN[x.gen])[l].replace('{g}', (x.g || []).map(GN).join(', ')), src: x.src.flatMap(s => s.split(',')) }));
      const act = grahasIn((a.active || []).join(' '));
      // the weak side, hinted gently: kinds of the opposing factors, never their harsh results
      const kinds = []; for (const m of a.minus || []) for (const [re, id] of MK) if (re.test(m.t) && !kinds.includes(id)) kinds.push(id);
      const hint = kinds.length && a.verdict !== 'অনুকূল' ? HINT[l].replace('{f}', kinds.slice(0, 3).map(k => MKL[k][l]).join('; ')) : '';
      const hsrc = hint ? [...new Set((a.minus || []).slice(0, 3).flatMap(m => m.src))] : [];
      const V = VERD[a.verdict] || VERD['মিশ্র'];
      out.push({ n: a.n, name: A[l], chip: V[1][l], on: V[0] === 'on', active: act.length ? GEN.active[l].replace('{g}', act.map(GN).join(', ')) : '', lines, hint, hsrc });
    }
    return out;
  }
  const Sar = { build, PF, AREA };
  root.Sar = Sar;
  if (typeof module !== 'undefined') module.exports = Sar;
})(typeof window !== 'undefined' ? window : globalThis);
