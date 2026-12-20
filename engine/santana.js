// Santāna (Bṛhatparāśara 33 — śāpa-yogas and their śānti, many sons, childlessness, delay, adoption)
// and Bhāgya (Bṛhatparāśara 53 — the bhāgya-sthāna, home or abroad, benefics around it, the graha in it, the phase of life).
// Māndi is taken as gulika (Bṛhatparāśara 4 names only gulika). Not encoded: the krūra-ṣaṣṭyaṃśa (33.121, 124), vaiśeṣikāṃśa (33.114),
// the time of bhāgyodaya by kalā/raśmi (53.9–11) and the raśmi-based phase (53.38–42) — their working is not clear enough.
(function (root) {
  const R = root.Rules || (typeof require !== 'undefined' && require('./rules.js'));
  const B16 = root.Bhava16 || (typeof require !== 'undefined' && require('./bhava16.js'));
  const V = root.Vichara || (typeof require !== 'undefined' && require('./vichara.js'));
  const { LORD } = V;
  const GN = R.GN;
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'], P9 = [...P7, 'ra', 'ke'];
  const DUS = [6, 8, 12], KK = [1, 4, 7, 10], KT = [1, 5, 9], KKT = [1, 4, 5, 7, 9, 10];
  const PAPA_SIGN = s => ['su', 'ma', 'sa'].includes(LORD[s]);
  const BEN_SIGN = s => ['mo', 'me', 'ju', 've'].includes(LORD[s]);

  // pāpa-madhya: malefics on both sides (12th and 2nd) of a sign
  const between = (x, s) => P9.some(k => x.mal(k) && x.sign(k) === (s + 11) % 12) && P9.some(k => x.mal(k) && x.sign(k) === (s + 1) % 12);
  const asS = (x, k, n) => P7.includes(k) && x._c.aspS(k, x.sg(n));
  const yaS = (x, k, n) => x.h(k) === n || asS(x, k, n);
  const papAmsa = (x, k) => PAPA_SIGN(x.nav(k));

  // [verse, kind, condition, sensitive]; kind: śāpa group or result
  const SANT = [
    ['33.6-7', 'anapatya', x => ['ju', x.Lr(1), x.Lr(7), x.Lr(5)].every(k => x.weak(k)), 'বৃহস্পতি, লগ্নেশ, সপ্তমেশ, পঞ্চমেশ সবাই বলহীন'],
    ['33.7', 'anapatya', x => ['su', 'ma', 'ra', 'sa'].some(k => x.h(k) === 5 && (k === 'ra' || x.strong(k))) && x.weak('ju'), 'সূর্য/মঙ্গল/রাহু/শনি বলী হয়ে পঞ্চমে, কারক বৃহস্পতি দুর্বল'],
    // sarpa
    ['33.8', 'sarpa', x => x.h('ra') === 5 && (x.asp('ma', 'ra') || [0, 7].includes(x.sign('ra'))), 'পঞ্চমে রাহু মঙ্গলদৃষ্ট বা মঙ্গলের রাশিতে'],
    ['33.9', 'sarpa', x => x.conj(x.Lr(5), 'ra') && x.h('sa') === 5 && x.ya('mo', 'sa'), 'পঞ্চমেশ রাহুযুক্ত, পঞ্চমে শনি চন্দ্রের যোগ-দৃষ্টিতে'],
    ['33.10', 'sarpa', x => x.conj('ju', 'ra') && x.weak(x.Lr(5)) && x.conj(x.Lr(1), 'ma'), 'কারক রাহুযুক্ত, পঞ্চমেশ দুর্বল, লগ্নেশ মঙ্গলযুক্ত'],
    ['33.11', 'sarpa', x => x.conj('ju', 'ma') && x.h('ra') === 1 && x.in_(x.Lr(5), DUS), 'কারক মঙ্গলযুক্ত, লগ্নে রাহু, পঞ্চমেশ দুঃস্থানে'],
    ['33.12', 'sarpa', x => x.Lr(5) === 'me' && [0, 7].includes(x.nav('me')) && x.conj('me', 'ma') && x.h('ra') === 1 && x.hGu === 1, 'পঞ্চমেশ বুধ মঙ্গলের নবাংশে মঙ্গলযুক্ত, লগ্নে রাহু-গুলিক'],
    ['33.13', 'sarpa', x => [0, 7].includes(x.sg(5)) && x.h('ra') === 5 && x.ya('me', 'ra'), 'পঞ্চম মঙ্গলের রাশি, সেখানে রাহু বুধের যোগ-দৃষ্টিতে'],
    ['33.14', 'sarpa', x => ['su', 'sa', 'ma', 'ra', 'me', 'ju'].filter(k => x.h(k) === 5).length >= 3 && x.weak(x.Lr(5)) && x.weak(x.Lr(1)), 'পঞ্চমে বহু গ্রহ (সূর্য-শনি-মঙ্গল-রাহু-বুধ-বৃহস্পতি), পঞ্চমেশ ও লগ্নেশ দুর্বল'],
    ['33.15', 'sarpa', x => x.conj(x.Lr(1), 'ra') && x.conj(x.Lr(5), 'ma') && x.sign('ra') === (x.sign('ju') + 6) % 12, 'লগ্নেশ রাহুযুক্ত, পঞ্চমেশ মঙ্গলযুক্ত, কারক রাহুর সম্মুখে'],
    // pitṛ
    ['33.19', 'pitr', x => x.h('su') === 5 && x.nica('su') && [9, 10].includes(x.nav('su')) && between(x, x.sg(5)), 'পঞ্চমে নীচ সূর্য শনির নবাংশে, দুই পাশে পাপ'],
    ['33.20', 'pitr', x => x.Lr(5) === 'su' && x.in_('su', KT) && x.withMal('su') && between(x, x.sign('su')) && x.aspMal('su'), 'পঞ্চমেশ সূর্য ত্রিকোণে পাপযুক্ত, পাপমধ্যে ও পাপদৃষ্ট'],
    ['33.21', 'pitr', x => x.sign('ju') === 4 && x.conj(x.Lr(5), 'su') && x.hMal(5) && x.hMal(1), 'বৃহস্পতি সিংহে, পঞ্চমেশ সূর্যযুক্ত, পঞ্চম ও লগ্নে পাপ'],
    ['33.22', 'pitr', x => x.weak(x.Lr(1)) && x.h(x.Lr(1)) === 5 && x.conj(x.Lr(5), 'su') && x.hMal(5) && x.hMal(1), 'দুর্বল লগ্নেশ পঞ্চমে, পঞ্চমেশ সূর্যযুক্ত, পঞ্চম ও লগ্নে পাপ'],
    ['33.23', 'pitr', x => (x.h(x.Lr(9)) === 5 || x.h(x.Lr(5)) === 9) && x.hMal(1) && x.hMal(5), 'নবমেশ পঞ্চমে বা পঞ্চমেশ নবমে, লগ্ন ও পঞ্চমে পাপ'],
    ['33.24', 'pitr', x => x.Lr(9) === 'ma' && x.conj('ma', x.Lr(5)) && x.hMal(1) && x.hMal(5) && x.hMal(9), 'নবমেশ মঙ্গল পঞ্চমেশের সঙ্গে, লগ্ন-পঞ্চম-নবমে পাপ'],
    ['33.25', 'pitr', x => x.in_(x.Lr(9), DUS) && PAPA_SIGN(x.sign('ju')) && x.withMal(x.Lr(5)) && x.withMal(x.Lr(1)), 'নবমেশ দুঃস্থানে, কারক পাপরাশিতে, পঞ্চমেশ ও লগ্নেশ পাপযুক্ত'],
    ['33.26', 'pitr', x => ['su', 'ma', 'sa'].every(k => x.in_(k, 1, 5)) && x.in_('ra', 8, 12) && x.in_('ju', 8, 12), 'লগ্ন-পঞ্চমে সূর্য-মঙ্গল-শনি, অষ্টম-দ্বাদশে রাহু-বৃহস্পতি'],
    ['33.27', 'pitr', x => x.h('su') === 8 && x.h('sa') === 5 && x.conj(x.Lr(5), 'ra') && x.hMal(1), 'অষ্টমে সূর্য, পঞ্চমে শনি, পঞ্চমেশ রাহুযুক্ত, লগ্নে পাপ'],
    ['33.28', 'pitr', x => x.h(x.Lr(12)) === 1 && x.h(x.Lr(8)) === 5 && x.h(x.Lr(9)) === 8, 'দ্বাদশেশ লগ্নে, অষ্টমেশ পঞ্চমে, নবমেশ অষ্টমে'],
    ['33.29', 'pitr', x => x.h(x.Lr(6)) === 5 && x.h(x.Lr(9)) === 5 && x.conj('ju', 'ra'), 'ষষ্ঠেশ ও নবমেশ পঞ্চমে, কারক রাহুযুক্ত'],
    // mātṛ
    ['33.33', 'matr', x => x.Lr(5) === 'mo' && (x.nica('mo') || between(x, x.sign('mo'))) && (x.hMal(4) || x.hMal(5)), 'পঞ্চমেশ চন্দ্র নীচে বা পাপমধ্যে, চতুর্থ/পঞ্চমে পাপ'],
    ['33.34', 'matr', x => x.h('sa') === 11 && x.hMal(4) && x.h('mo') === 5 && x.nica('mo'), 'একাদশে শনি, চতুর্থে পাপ, পঞ্চমে নীচ চন্দ্র'],
    ['33.35', 'matr', x => x.in_(x.Lr(5), DUS) && x.nica(x.Lr(1)) && x.withMal('mo'), 'পঞ্চমেশ দুঃস্থানে, লগ্নেশ নীচে, চন্দ্র পাপযুক্ত'],
    ['33.36', 'matr', x => x.in_(x.Lr(5), DUS) && papAmsa(x, 'mo') && x.hMal(1) && x.hMal(5), 'পঞ্চমেশ দুঃস্থানে, চন্দ্র পাপনবাংশে, লগ্ন ও পঞ্চমে পাপ'],
    ['33.37', 'matr', x => x.Lr(5) === 'mo' && ['sa', 'ra', 'ma'].every(k => x.conj('mo', k)) && x.in_('ju', 9, 5), 'পঞ্চমেশ চন্দ্র শনি-রাহু-মঙ্গলযুক্ত, কারক নবম/পঞ্চমে'],
    ['33.38', 'matr', x => x.Lr(4) === 'ma' && x.conj('ma', 'sa') && x.conj('ma', 'ra') && x.in_('su', 1, 5) && x.in_('mo', 1, 5), 'চতুর্থেশ মঙ্গল শনি-রাহুযুক্ত, লগ্ন-পঞ্চমে সূর্য-চন্দ্র'],
    ['33.39', 'matr', x => x.h(x.Lr(1)) === 6 && x.h(x.Lr(5)) === 6 && x.h(x.Lr(4)) === 8 && x.h(x.Lr(9)) === 1 && x.h(x.Lr(8)) === 1, 'লগ্নেশ-পঞ্চমেশ ষষ্ঠে, চতুর্থেশ অষ্টমে, নবমেশ-অষ্টমেশ লগ্নে'],
    ['33.40', 'matr', x => x.h(x.Lr(6)) === 1 && x.h(x.Lr(8)) === 1 && x.h(x.Lr(4)) === 12 && x.h('mo') === 5 && x.h('ju') === 5 && x.hMal(5), 'ষষ্ঠেশ-অষ্টমেশ লগ্নে, চতুর্থেশ দ্বাদশে, পঞ্চমে চন্দ্র-বৃহস্পতি পাপযুক্ত'],
    ['33.41', 'matr', x => between(x, x.sg(1)) && x.h('mo') === 7 && x.mal('mo') && x.in_('ra', 4, 5) && x.in_('sa', 4, 5), 'লগ্ন পাপমধ্যে, সপ্তমে ক্ষীণ চন্দ্র, চতুর্থ-পঞ্চমে রাহু-শনি'],
    ['33.42', 'matr', x => x.h(x.Lr(8)) === 5 && x.h(x.Lr(5)) === 8 && x.in_('mo', DUS) && x.in_(x.Lr(4), DUS), 'অষ্টমেশ পঞ্চমে, পঞ্চমেশ অষ্টমে, চন্দ্র ও চতুর্থেশ দুঃস্থানে'],
    ['33.43', 'matr', x => x.sg(1) === 3 && x.h('ma') === 1 && x.h('ra') === 1 && x.h('mo') === 5 && x.h('sa') === 5, 'কর্কট লগ্নে মঙ্গল-রাহু, পঞ্চমে চন্দ্র-শনি'],
    ['33.44', 'matr', x => ['ma', 'ra', 'su', 'sa'].every(k => x.in_(k, 1, 5, 8, 12)) && x.in_(x.Lr(4), DUS) && x.in_(x.Lr(1), DUS), 'লগ্ন-৫-৮-১২-এ মঙ্গল, রাহু, সূর্য, শনি; চতুর্থেশ ও লগ্নেশ দুঃস্থানে'],
    ['33.45', 'matr', x => x.h('ju') === 8 && x.conj('ju', 'ma') && x.conj('ju', 'ra') && x.h('sa') === 5 && x.h('mo') === 5, 'অষ্টমে বৃহস্পতি মঙ্গল-রাহুযুক্ত, পঞ্চমে শনি-চন্দ্র'],
    // bhrātṛ
    ['33.50', 'bhratr', x => x.h(x.Lr(3)) === 5 && x.conj(x.Lr(3), 'ma') && x.conj(x.Lr(3), 'ra') && x.h(x.Lr(5)) === 8 && x.h(x.Lr(1)) === 8, 'তৃতীয়েশ পঞ্চমে মঙ্গল-রাহুযুক্ত, পঞ্চমেশ ও লগ্নেশ অষ্টমে'],
    ['33.51', 'bhratr', x => x.in_('ma', 1, 5) && x.in_('sa', 1, 5) && x.h(x.Lr(3)) === 9 && x.h('ju') === 8, 'লগ্ন-পঞ্চমে মঙ্গল-শনি, তৃতীয়েশ নবমে, কারক অষ্টমে'],
    ['33.52', 'bhratr', x => x.h('ju') === 3 && x.nica('ju') && x.h('sa') === 5 && x.h('mo') === 8 && x.h('ma') === 8, 'তৃতীয়ে নীচ বৃহস্পতি, পঞ্চমে শনি, অষ্টমে চন্দ্র-মঙ্গল'],
    ['33.53', 'bhratr', x => x.h(x.Lr(1)) === 12 && x.h('ma') === 5 && x.h(x.Lr(5)) === 8, 'লগ্নেশ দ্বাদশে, পঞ্চমে মঙ্গল, পঞ্চমেশ অষ্টমে'],
    ['33.54', 'bhratr', x => between(x, x.sg(1)) && between(x, x.sg(5)) && x.in_(x.Lr(1), DUS) && x.in_(x.Lr(5), DUS) && x.in_('ju', DUS), 'লগ্ন ও পঞ্চম পাপমধ্যে, তাদের অধিপতি ও কারক দুঃস্থানে'],
    ['33.55', 'bhratr', x => x.h(x.Lr(10)) === 3 && x.h('ma') === 5, 'দশমেশ তৃতীয়ে, পঞ্চমে মঙ্গল'],
    ['33.56', 'bhratr', x => [2, 5].includes(x.sg(5)) && x.h('sa') === 5 && x.h('ra') === 5 && x.h('me') === 12 && x.h('ma') === 12, 'পঞ্চম বুধের রাশি, সেখানে শনি-রাহু; দ্বাদশে বুধ-মঙ্গল'],
    ['33.57', 'bhratr', x => x.h(x.Lr(1)) === 3 && x.h(x.Lr(3)) === 5 && x.hMal(1) && x.hMal(3) && x.hMal(5), 'লগ্নেশ তৃতীয়ে, তৃতীয়েশ পঞ্চমে, লগ্ন-তৃতীয়-পঞ্চমে পাপ'],
    ['33.58', 'bhratr', x => x.h(x.Lr(3)) === 8 && x.h('ju') === 5 && (x.conj('ju', 'ra') || x.asp('ra', 'ju')) && x.hGu === 5, 'তৃতীয়েশ অষ্টমে, কারক পঞ্চমে রাহু-গুলিকের সঙ্গে'],
    ['33.59', 'bhratr', x => x.h(x.Lr(8)) === 5 && x.conj(x.Lr(8), x.Lr(3)) && x.h('ma') === 8 && x.h('sa') === 8, 'অষ্টমেশ পঞ্চমে তৃতীয়েশের সঙ্গে, অষ্টমে মঙ্গল-শনি'],
    // mātula
    ['33.62', 'matula', x => x.h('me') === 5 && x.h('ju') === 5 && x.h('ma') === 5 && x.h('ra') === 5 && x.h('sa') === 1, 'পঞ্চমে বুধ-বৃহস্পতি মঙ্গল-রাহুযুক্ত, লগ্নে শনি'],
    ['33.63', 'matula', x => x.h(x.Lr(1)) === 5 && x.h(x.Lr(5)) === 5 && ['sa', 'ma', 'me'].every(k => x.h(k) === 5), 'লগ্নেশ ও পঞ্চমেশ পঞ্চমে শনি-মঙ্গল-বুধযুক্ত'],
    ['33.64', 'matula', x => x.asta(x.Lr(5)) && x.h(x.Lr(5)) === 1 && x.h('sa') === 7 && x.conj(x.Lr(1), 'me'), 'পঞ্চমেশ অস্ত হয়ে লগ্নে, সপ্তমে শনি, লগ্নেশ বুধযুক্ত'],
    ['33.65', 'matula', x => x.h(x.Lr(6)) === 1 && x.conj(x.Lr(6), x.Lr(12)) && ['mo', 'me', 'ma'].every(k => x.h(k) === 5), 'ষষ্ঠেশ লগ্নে দ্বাদশেশের সঙ্গে, পঞ্চমে চন্দ্র-বুধ-মঙ্গল'],
    // brahma
    ['33.68', 'brahma', x => [8, 11].includes(x.sign('ra')) && ['ju', 'ma', 'sa'].every(k => x.h(k) === 5) && x.h(x.Lr(9)) === 8, 'বৃহস্পতির রাশিতে রাহু, পঞ্চমে বৃহস্পতি-মঙ্গল-শনি, নবমেশ অষ্টমে'],
    ['33.70', 'brahma', x => x.h(x.Lr(9)) === 5 && x.h(x.Lr(5)) === 8 && ['ju', 'ma', 'ra'].every(k => x.h(k) === 8), 'নবমেশ পঞ্চমে, পঞ্চমেশ অষ্টমে, অষ্টমে বৃহস্পতি-মঙ্গল-রাহু'],
    ['33.71', 'brahma', x => x.nica(x.Lr(9)) && x.h(x.Lr(12)) === 5 && x.conj(x.Lr(12), 'ra'), 'নবমেশ নীচে, দ্বাদশেশ পঞ্চমে রাহুর সঙ্গে'],
    ['33.72', 'brahma', x => x.nica('ju') && x.in_('ra', 1, 5) && x.in_(x.Lr(5), DUS), 'বৃহস্পতি নীচে, রাহু লগ্ন/পঞ্চমে, পঞ্চমেশ দুঃস্থানে'],
    ['33.73', 'brahma', x => ['ju', 'su', 'mo'].includes(x.Lr(5)) && x.h(x.Lr(5)) === 8 && x.withMal(x.Lr(5)), 'পঞ্চমেশ বৃহস্পতি (বা সূর্য/চন্দ্র) অষ্টমে পাপযুক্ত'],
    ['33.74', 'brahma', x => [9, 10].includes(x.nav('ju')) && x.conj('ju', 'sa') && x.conj('ju', 'ma') && x.h(x.Lr(5)) === 12, 'বৃহস্পতি শনির নবাংশে শনি-মঙ্গলযুক্ত, পঞ্চমেশ দ্বাদশে'],
    ['33.75', 'brahma', x => x.h('sa') === 1 && x.conj('sa', 'ju') && x.h('ra') === 9, 'লগ্নে বৃহস্পতিযুক্ত শনি, নবমে রাহু'],
    // patnī
    ['33.79', 'patni', x => x.h(x.Lr(7)) === 5 && LORD[x.nav(x.Lr(7))] === 'sa' && x.h(x.Lr(5)) === 8, 'সপ্তমেশ পঞ্চমে, তার নবাংশপতি শনি, পঞ্চমেশ অষ্টমে'],
    ['33.80', 'patni', x => x.h(x.Lr(7)) === 8 && x.h(x.Lr(12)) === 5 && x.withMal('ju'), 'সপ্তমেশ অষ্টমে, দ্বাদশেশ পঞ্চমে, কারক পাপযুক্ত'],
    ['33.81', 'patni', x => x.h('ve') === 5 && x.h(x.Lr(7)) === 8 && x.withMal('ju'), 'পঞ্চমে শুক্র, সপ্তমেশ অষ্টমে, কারক পাপযুক্ত'],
    ['33.82', 'patni', x => (x.hMal(2) || x.hAspMal(2)) && x.h(x.Lr(7)) === 8 && x.hMal(5), 'দ্বিতীয়ে পাপসম্বন্ধ, সপ্তমেশ অষ্টমে, পঞ্চমে পাপ'],
    ['33.83', 'patni', x => x.h('ve') === 9 && x.h(x.Lr(7)) === 8 && x.hMal(1) && x.hMal(5), 'নবমে শুক্র, সপ্তমেশ অষ্টমে, লগ্ন-পঞ্চমে পাপ'],
    ['33.84', 'patni', x => x.Lr(9) === 've' && x.h(x.Lr(5)) === 6 && ['ju', x.Lr(1), x.Lr(7)].every(k => x.in_(k, DUS)), 'নবমেশ শুক্র, পঞ্চমেশ ষষ্ঠে, বৃহস্পতি-লগ্নেশ-সপ্তমেশ দুঃস্থানে'],
    ['33.85', 'patni', x => [1, 6].includes(x.sg(5)) && x.h('ra') === 5 && x.h('mo') === 5 && x.hMal(12) && x.hMal(1) && x.hMal(2), 'পঞ্চম শুক্রের রাশি, সেখানে রাহু-চন্দ্র; দ্বাদশ, লগ্ন, দ্বিতীয়ে পাপ'],
    ['33.86', 'patni', x => x.h('sa') === 7 && x.h('ve') === 7 && x.Lr(8) === 'su' && x.h('su') === 5 && x.h('ra') === 1, 'সপ্তমে শনি-শুক্র, অষ্টমেশ সূর্য পঞ্চমে, লগ্নে রাহু'],
    ['33.87', 'patni', x => x.h('ma') === 2 && x.h('ju') === 12 && x.h('ve') === 5 && x.ya('ra', 've'), 'দ্বিতীয়ে মঙ্গল, দ্বাদশে বৃহস্পতি, পঞ্চমে শুক্র রাহুর সঙ্গে'],
    ['33.88', 'patni', x => x.h(x.Lr(2)) === 8 && x.h(x.Lr(7)) === 8 && x.in_('ma', 1, 5) && x.in_('sa', 1, 5) && x.withMal('ju'), 'দ্বিতীয়েশ-সপ্তমেশ অষ্টমে, লগ্ন-পঞ্চমে মঙ্গল-শনি, কারক পাপযুক্ত'],
    ['33.89', 'patni', x => x.h('ra') === 1 && x.h('sa') === 5 && x.h('ma') === 9 && x.h(x.Lr(5)) === 8 && x.h(x.Lr(7)) === 8, 'লগ্নে রাহু, পঞ্চমে শনি, নবমে মঙ্গল; পঞ্চমেশ-সপ্তমেশ অষ্টমে'],
    // preta
    ['33.93', 'preta', x => x.h('sa') === 5 && x.h('su') === 5 && x.h('mo') === 7 && x.mal('mo') && x.h('ra') === 1 && x.h('ju') === 12, 'পঞ্চমে শনি-সূর্য, সপ্তমে ক্ষীণ চন্দ্র, লগ্নে রাহু, দ্বাদশে বৃহস্পতি'],
    ['33.94', 'preta', x => x.Lr(5) === 'sa' && x.h('sa') === 8 && x.h('ma') === 1 && x.h('ju') === 8, 'পঞ্চমেশ শনি অষ্টমে, লগ্নে মঙ্গল, কারক অষ্টমে'],
    ['33.95', 'preta', x => x.hMal(1) && x.h('su') === 12 && ['ma', 'sa', 'me'].every(k => x.h(k) === 5) && x.h(x.Lr(5)) === 8, 'লগ্নে পাপ, দ্বাদশে সূর্য, পঞ্চমে মঙ্গল-শনি-বুধ, পঞ্চমেশ অষ্টমে'],
    ['33.96', 'preta', x => x.h('ra') === 1 && x.h('sa') === 5 && x.h('ju') === 8, 'লগ্নে রাহু, পঞ্চমে শনি, কারক অষ্টমে'],
    ['33.97', 'preta', x => x.h('ra') === 1 && x.conj('ve', 'ju') && x.conj('mo', 'sa') && x.h(x.Lr(1)) === 8, 'লগ্নে রাহু, শুক্র-বৃহস্পতি একত্রে, চন্দ্র শনিযুক্ত, লগ্নেশ অষ্টমে'],
    ['33.98', 'preta', x => x.h('ra') === 1 && x.h('sa') === 5 && x.ya('ma', 'sa'), 'লগ্নে রাহু, পঞ্চমে শনি মঙ্গলের যোগ-দৃষ্টিতে'],
    ['33.99', 'preta', x => x.nica('ju') && x.nica(x.Lr(5)), 'কারক ও পঞ্চমেশ নীচে'],
    ['33.100', 'preta', x => x.h('sa') === 1 && x.h('ra') === 5 && x.h('su') === 8 && x.h('ma') === 12, 'লগ্নে শনি, পঞ্চমে রাহু, অষ্টমে সূর্য, দ্বাদশে মঙ্গল'],
    ['33.101', 'preta', x => x.in_(x.Lr(7), DUS) && x.h('mo') === 5 && x.h('sa') === 1 && x.hGu === 1, 'সপ্তমেশ দুঃস্থানে, পঞ্চমে চন্দ্র, লগ্নে শনি-গুলিক'],
    ['33.102', 'preta', x => { const b = x.sg(1) % 3 === 0 ? 11 : x.sg(1) % 3 === 1 ? 9 : 7; const bl = x.Lr(b); return x.h(bl) === 5 && (x.conj(bl, 'sa') || bl === 'sa') && (x.conj(bl, 've') || bl === 've') && x.h('ju') === 8; }, 'বাধকেশ পঞ্চমে শনি-শুক্রের সঙ্গে, কারক অষ্টমে'],
    // positive and other santāna results (not sensitive)
    ['33.105', 'bahu', x => (x.h('ra') === 5 || x.h('su') === 5 || x.hBen(5)) && (x.withBen('ju') || x.aspBen('ju')), 'পঞ্চমে রাহু/সূর্য/শুভ, কারক শুভসম্বন্ধে'],
    ['33.106', 'bahu', x => BEN_SIGN(x.sign(x.Lr(5))) && x.aspBen(x.Lr(5)) && x.in_('ju', KK), 'পঞ্চমেশ শুভরাশিতে শুভদৃষ্ট, কারক কেন্দ্রে'],
    ['33.107', 'bahu', x => x.h(x.Lr(1)) === 5 && x.h(x.Lr(5)) === 1 && x.in_('ju', KKT), 'লগ্নেশ পঞ্চমে, পঞ্চমেশ লগ্নে, বৃহস্পতি কেন্দ্র-ত্রিকোণে'],
    ['33.108', 'bahu', x => x.h('ra') === 5 && ![9, 10].includes(x.nav('ra')) && x.aspBen('ra'), 'পঞ্চমে রাহু শনির নবাংশে নয়, শুভদৃষ্ট'],
    ['33.109', 'bahu', x => x.ucca(x.Lr(5)) && x.withBen(x.Lr(1)) && x.withBen('ju'), 'পঞ্চমেশ উচ্চে, লগ্নেশ ও কারক শুভযুক্ত'],
    ['33.110', 'bahu', x => x.hBen(5) || x.hAspBen(5) || x.withBen(x.Lr(5)) || x.aspBen(x.Lr(5)) || x.withBen('ju') || x.aspBen('ju'), 'পঞ্চম, পঞ্চমেশ বা বৃহস্পতি শুভের যোগ-দৃষ্টিতে'],
    ['33.111', 'bahu', x => x.strong('ju') && x.h(x.Lr(1)) === 5 && x.strong(x.Lr(5)), 'বৃহস্পতি পূর্ণবলী, লগ্নেশ পঞ্চমে, পঞ্চমেশ বলী'],
    ['33.112', 'putra', x => x.h('ju') === 5 && x.strong('ju') && x.strong(x.Lr(1)), 'পঞ্চমে পূর্ণবলী বৃহস্পতি, লগ্নেশ বলী'],
    ['33.113', 'putra', x => x.nav('ju') === x.sign('ju') && BEN_SIGN(x.nav(x.Lr(1))) && x.ya(x.Lr(5), LORD[x.nav(x.Lr(1))]), 'বৃহস্পতি বর্গোত্তমে, লগ্নেশের নবাংশপতি শুভ ও পঞ্চমেশের সম্বন্ধে'],
    ['33.115', 'putra', x => x.ucca(x.Lr(1)) && x.ucca(x.Lr(5)) && (x.asp(x.Lr(1), x.Lr(5)) || (x.h(x.Lr(1)) === 5 && x.h(x.Lr(5)) === 1)), 'লগ্নেশ ও পঞ্চমেশ উচ্চে, পরস্পর দৃষ্ট বা পরস্পরের স্থানে'],
    ['33.116', 'putra', x => { const l = LORD[x.nav(x.Lr(5))]; return x.withBen(l) || x.aspBen(l); }, 'পঞ্চমেশের নবাংশপতি শুভের যোগ-দৃষ্টিতে'],
    ['33.117', 'putra', x => x.in_(x.Lr(1), KK) && x.in_(x.Lr(5), KK) && x.withBen(x.Lr(1)) && x.strong(x.Lr(2)), 'লগ্নেশ ও পঞ্চমেশ কেন্দ্রে শুভযুক্ত, দ্বিতীয়েশ বলী'],
    ['33.118', 'putra', x => x.h(x.Lr(1)) === 7 && x.h(x.Lr(7)) === 1 && x.strong(x.Lr(2)), 'লগ্নেশ সপ্তমে, সপ্তমেশ লগ্নে, দ্বিতীয়েশ বলী'],
    ['33.120', 'anapatya', x => [5, 2, 7].every(n => { const l = LORD[x.nav(x.Lr(n))]; return PAPA_SIGN(x.nav(l)) || x.withMal(l); }), 'পঞ্চম, দ্বিতীয় ও সপ্তমেশের নবাংশপতিরা পাপাংশে বা পাপযুক্ত'],
    ['33.122', 'anapatya', x => ['ju', x.Lr(1), x.Lr(7), x.Lr(5)].every(k => x.weak(k)), 'বৃহস্পতি, লগ্নেশ, সপ্তমেশ, পঞ্চমেশ সবাই বলহীন'],
    ['33.123', 'anapatya', x => x.in_(x.Lr(1), DUS) && x.in_(x.Lr(5), DUS) && x.nica('ju') && ['su', 'ma', 'ra', 'sa'].some(k => x.h(k) === 5), 'লগ্নেশ-পঞ্চমেশ দুঃস্থানে, কারক নীচে, পঞ্চমে বাধক গ্রহ'],
    ['33.125', 'vilamba', x => x.Lr(1) === 'ma' && x.ucca('ma') && x.h('su') === 8 && x.conj('su', 'sa') && x.aspBen('su'), 'লগ্নেশ মঙ্গল উচ্চে, অষ্টমে সূর্য-শনি শুভদৃষ্ট'],
    ['33.126', 'vilamba', x => x.h('sa') === 1 && x.h('ju') === 8 && x.h('ma') === 12 && (x.aspBen('sa') || x.ucca('sa') || x.ucca('ju') || x.ucca('ma')), 'লগ্নে শনি, অষ্টমে বৃহস্পতি, দ্বাদশে মঙ্গল'],
    ['33.127', 'vilamba', x => ['sa', 'ju', 'me'].every(k => x.h(k) === 5) && x.ben(x.Lr(5)) && (x.h(x.Lr(5)) === 1 || BEN_SIGN(x.sign(x.Lr(5)))), 'পঞ্চমে শনি-বৃহস্পতি-বুধ, শুভ পঞ্চমেশ লগ্নে বা শুভরাশিতে'],
    ['33.128', 'vilamba', x => ['ra', 'su', 've', 'ju'].some(k => x.h(k) === 5) && BEN_SIGN(x.sg(5)) && x.hAspBen(5) && BEN_SIGN(x.sign(x.Lr(5))), 'পঞ্চম শুভরাশি, সেখানে রাহু/সূর্য/শুক্র/বৃহস্পতি শুভদৃষ্ট, পঞ্চমেশ শুভরাশিতে'],
    ['33.129', 'vilamba', x => x.hBen(1) && x.hMal(2) && x.hMal(3) && BEN_SIGN(x.sign(x.Lr(5))), 'লগ্নে শুভ, দ্বিতীয়-তৃতীয়ে পাপ, পঞ্চমেশ শুভরাশিতে'],
    ['33.130', 'dattaka', x => x.h('ma') === 5 && x.h('sa') === 5 && [2, 5].includes(x.sg(1)) && x.ya('me', 'la'), 'পঞ্চমে মঙ্গল-শনি, লগ্ন বুধের রাশি বুধের যোগ-দৃষ্টিতে'],
    ['33.131', 'dattaka', x => [2, 5, 9, 10].includes(x.sg(5)) && (x.h('sa') === 5 || asS(x, 'sa', 5)) && x.hGu === 5, 'পঞ্চম বুধ/শনির রাশি, শনি ও গুলিকের সম্বন্ধে'],
    ['33.132', 'dattaka', x => x.conj(x.Lr(5), 'sa') && x.asp('me', 'ma') && [2, 5].includes(x.nav(x.Lr(1))), 'পঞ্চমেশ শনিযুক্ত, মঙ্গল বুধদৃষ্ট, লগ্নেশ বুধের নবাংশে'],
    ['33.133', 'dattaka', x => x.h(x.Lr(7)) === 11 && x.withBen(x.Lr(5)) && (x.h('sa') === 5 || x.h('me') === 5), 'সপ্তমেশ একাদশে, পঞ্চমেশ শুভযুক্ত, পঞ্চমে শনি বা বুধ'],
    ['33.134', 'dattaka', x => x.h(x.Lr(5)) === 9 && x.h(x.Lr(9)) === 10 && asS(x, 'sa', 5), 'পঞ্চমেশ নবমে, নবমেশ দশমে, পঞ্চম শনিদৃষ্ট'],
    ['33.135', 'dattaka', x => x.Lr(1) === 've' && x.ucca('ve') && x.h('sa') === 5 && x.strong('ju'), 'লগ্নেশ শুক্র উচ্চে, পঞ্চমে শনি, কারক বলী'],
    ['33.136', 'dattaka2', x => x.Lr(5) === 'mo' && x.h('mo') === 1 && x.h('sa') === 5 && x.strong('ju'), 'পঞ্চমেশ চন্দ্র লগ্নে, পঞ্চমে শনি, বৃহস্পতি পূর্ণবলী'],
    ['33.137', 'dattaka2', x => x.Lr(5) === 'su' && x.h('su') === 1 && x.h('sa') === 5 && x.h('me') === 5 && x.strong('su'), 'পঞ্চমেশ সূর্য লগ্নে, পঞ্চমে শনি-বুধ, পঞ্চমেশ বলী'],
    ['33.138', 'dattaka2', x => x.Lr(1) === 'me' && x.h('me') === 5 && x.asp('ma', 'me') && x.h('ju') === 11, 'লগ্নেশ বুধ পঞ্চমে মঙ্গলদৃষ্ট, কারক একাদশে'],
    ['33.139', 'dattaka', x => x.Lr(1) === 'ju' && x.h('ju') === 5 && x.asp('sa', 'ju') && [0, 7].includes(x.sign(x.Lr(5))), 'লগ্নেশ বৃহস্পতি পঞ্চমে শনিদৃষ্ট, পঞ্চমেশ মঙ্গলের রাশিতে'],
  ];
  const KIND = {
    anapatya: ['অনপত্য-যোগ', 'সন্তানে গুরুতর বাধা।', true, null],
    sarpa: ['সর্পশাপ', 'সর্পশাপে সন্তানক্ষয়ের যোগ।', true, ['bphs 33.16-18']],
    pitr: ['পিতৃশাপ', 'পিতৃশাপে সন্তানক্ষয়ের যোগ।', true, ['bphs 33.30-32']],
    matr: ['মাতৃশাপ', 'মাতৃশাপে সন্তানক্ষয়ের যোগ।', true, ['bphs 33.47-49']],
    bhratr: ['ভ্রাতৃশাপ', 'ভ্রাতৃশাপে সন্তানক্ষয়ের যোগ।', true, ['bphs 33.60-61']],
    matula: ['মাতুলশাপ', 'মাতুলশাপে সন্তানক্ষয়ের যোগ।', true, ['bphs 33.66-67']],
    brahma: ['ব্রহ্মশাপ', 'ব্রহ্মশাপে সন্তানক্ষয়ের যোগ।', true, ['bphs 33.76-78']],
    patni: ['পত্নীশাপ', 'পত্নীশাপে সন্তানক্ষয়ের যোগ।', true, ['bphs 33.90-91']],
    preta: ['প্রেতশাপ', 'প্রেতশাপে সন্তানক্ষয়ের যোগ।', true, ['bphs 33.103-104']],
    bahu: ['বহুপুত্র-যোগ', 'বহু সন্তান।', false, null],
    putra: ['পুত্র-যোগ', 'সন্তানলাভ।', false, null],
    vilamba: ['বিলম্বে সন্তান', 'দেরিতে সন্তানলাভ।', false, null],
    dattaka: ['দত্তক-যোগ', 'দত্তক প্রভৃতি সন্তানে বংশ।', false, null],
    dattaka2: ['দত্তকের পরে সন্তান', 'দত্তক নেওয়ার পরে নিজের সন্তান।', false, null],
  };

  // ---- Bṛhatparāśara 53 — bhāgya ----
  const DASA = [1, 2, 3, 7, 9, 10, 12, 16, 30, 60];
  // results of each graha in the 9th by its dignity (53.13–36): verse range, and short results where the verse is clear
  const NINTH = {
    su: ['53.13-15', null], mo: ['53.16-18', null],
    ma: ['53.19-23', { ucca: 'সোনা, বিজয়, বস্ত্র, মিত্রসমাগম', mt: 'কৃষি বা রাজাশ্রয়ে ধন', sva: 'বস্ত্র ও সোনা', mitra: 'ধান্যলাভ ও মৈত্রী', adhimitra: 'ধান্যলাভ ও মৈত্রী', adhishatru: 'ক্রূর কাজে প্রবৃত্তি, আগুনের ভয়, ধননাশ' }],
    me: ['53.23-28', { ucca: 'বিদ্যা, বুদ্ধি, ধন, ভূমি, যশ; রাজপুরুষ থেকে লাভ', shatru: 'স্ত্রীদের সঙ্গে কলহ', mitra: 'ধনাগম, ক্ষেত্র-কৃষিতে লাভ', nica: 'আত্মীয়বিরোধ, পরাভব', sva: 'লেখা ও শিল্পে ধন', sama: 'শারীরিক কাজে লাভ', adhishatru: 'বিদ্যানাশ, ব্যবসায় হানি' }],
    ju: ['53.29-31', { ucca: 'বিদ্যা, শ্রী, সুখ, গুণ, প্রচুর লাভ, মন্ত্রিত্ব', shatru: 'মোহবশে ধন ও ক্ষেত্রনাশ', mitra: 'বিদ্যা ও সেবা', adhimitra: 'ঐশ্বর্য, পুত্র-মিত্র ও স্ত্রীর মাধ্যমে লাভ' }],
    ve: ['53.32-35', { ucca: 'রাজকর্মচারী, ধনী, পুত্র-ভাইদের সঙ্গে সুখী', adhishatru: 'নির্ধনতা, ভার বহন', sva: 'উচ্চপদ, প্রিয়জনের থেকে লাভ' }],
    sa: ['53.36', null], ra: [null, null], ke: [null, null],
  };

  function evaluate(ch, c, bl, av, Bmod) {
    c = c || R.context(ch);
    const x = B16.helpers(ch, c, bl, av); x._c = c; x.g.la = ch.lagna;
    const out = { santana: [], shanti: [], bhagya: [], errors: [] };
    const fired = {};
    for (const [v, kind, cond, why] of SANT) {
      let hit = false; try { hit = !!cond(x); } catch (e) { out.errors.push(v + ': ' + e.message); }
      if (!hit) continue;
      const K = KIND[kind];
      (fired[kind] = fired[kind] || []).push(v);
      out.santana.push({ kind, name: `${K[0]}: ${why}`, phala: K[1], src: [`bphs ${v}`], sensitive: K[2], pol: K[2] ? -1 : kind === 'vilamba' ? 0 : 1 });
    }
    for (const kind of Object.keys(fired)) if (KIND[kind][3])
      out.shanti.push({ name: `${KIND[kind][0]} — গ্রন্থোক্ত শান্তি`, phala: 'শ্লোকে শান্তির বিধান (নিচে)।', src: KIND[kind][3], show: R.ids(KIND[kind][3][0]), sensitive: true });
    // śānti by the obstructing graha in the 5th (33.140–141)
    const bad = x.occ(5).filter(k => x.mal(k));
    if (bad.length) out.shanti.push({ name: `পঞ্চমে সন্তানবাধক ${bad.map(k => GN[k]).join(', ')}`, phala: 'গ্রহ অনুযায়ী শান্তি — শ্লোকে (সূর্যে হরিবংশ, চন্দ্রে শিবপূজা, মঙ্গলে রুদ্রাভিষেক, বুধে কাংস্যপাত্রদান, বৃহস্পতিতে পিতৃকর্ম, শুক্রে গোসেবা, শনিতে মৃত্যুঞ্জয় জপ, রাহুতে কন্যাদান-নাগপূজা, কেতুতে কপিলাদান)।', src: ['bphs 33.140-141'] });

    // ---- bhāgya ----
    const bg = out.bhagya;
    // 53.3: the 9th from the stronger of lagna and Moon (compared by the ṣaḍbala of their lords)
    const lL = x.Lr(1), mL = LORD[x.sign('mo')];
    const useMoon = bl && mL !== lL && bl.graha[mL].total > bl.graha[lL].total;
    const base = useMoon ? x.sign('mo') : x.sg(1);
    const s9 = (base + 8) % 12, l9 = LORD[s9];
    const occ9 = P9.filter(k => x.sign(k) === s9);
    bg.push({ name: `ভাগ্যস্থান: ${useMoon ? 'চন্দ্র' : 'লগ্ন'} থেকে নবম — ${R.RN[s9]}, ভাগ্যেশ ${GN[l9]}`, why: `লগ্নেশ ${GN[lL]} ও চন্দ্ররাশিপতি ${GN[mL]} — দুজনের মধ্যে ষড়্‌বলে বলী ${GN[useMoon ? mL : lL]}`, phala: 'লগ্ন ও চন্দ্রের মধ্যে যে বলবান, তার নবম ভাগ্যস্থান।', src: ['bphs 53.3', 'bphs 53.44'] });
    // 53.4 grahas in it
    if (occ9.length) {
      const good = occ9.filter(k => P7.includes(k) && (x.ucca(k) || x.own(k) || x.friendS(k)));
      const badd = occ9.filter(k => !good.includes(k));
      bg.push({ name: `ভাগ্যস্থানে ${occ9.map(k => GN[k]).join(', ')}`, phala: (good.length ? `${good.map(k => GN[k]).join(', ')} উচ্চ/ত্রিকোণ/স্ব/মিত্রগৃহে — ভাগ্যবৃদ্ধি। ` : '') + (badd.length ? `${badd.map(k => GN[k]).join(', ')} ওই পাঁচ অবস্থার বাইরে — ভাগ্যে হানি।` : ''), src: ['bphs 53.4'], pol: good.length > badd.length ? 1 : good.length < badd.length ? -1 : 0 });
    }
    // 53.4–5: home or abroad — bhāgyeśa in its own vargas among the ten
    const g9 = ch.grahas.find(y => y.key === l9);
    const ownV = DASA.filter(n => LORD[g9.vargas[n]] === l9 || (V.UCCA[l9] && g9.vargas[n] === V.UCCA[l9][0])).length;
    bg.push({ name: `ভাগ্যেশ ${GN[l9]} দশবর্গের ${String(ownV).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d])}টিতে নিজ বর্গে`, phala: ownV >= 5 ? 'স্বদেশে ভাগ্যোদয়ের যোগ।' : ownV >= 3 ? 'স্বদেশ ও পরদেশ — দুই দিকেই ভাগ্যের যোগ।' : 'পরদেশে (নিজ স্থানের বাইরে) ভাগ্যোদয়ের যোগ।', src: ['bphs 53.4-6'], pol: 0,
      note: 'দশবর্গ: রাশি, হোরা, দ্রেষ্কাণ, সপ্তমাংশ, নবাংশ, দশমাংশ, দ্বাদশাংশ, ষোড়শাংশ, ত্রিংশাংশ, ষষ্ট্যংশ; নিজ রাশি বা উচ্চ = নিজ বর্গ; অর্ধেক বা বেশি হলে স্বদেশ, তিন-চারটিতে মিশ্র, তার কমে পরদেশ — এই সীমা শ্লোকে নেই, আমাদের ধরা।' });
    // 53.7–8: benefics/malefics in kendra and trikoṇa from the 9th
    const around = n => P9.filter(k => [1, 4, 7, 10, 5, 9].includes((x.sign(k) - s9 + 12) % 12 + 1));
    const ar = around(), arB = ar.filter(k => x.ben(k)), arM = ar.filter(k => x.mal(k));
    if (ar.length) bg.push({ name: `ভাগ্যস্থানের কেন্দ্র-ত্রিকোণে শুভ ${arB.length ? arB.map(k => GN[k]).join(', ') : 'নেই'}, পাপ ${arM.length ? arM.map(k => GN[k]).join(', ') : 'নেই'}`,
      phala: arB.length > arM.length ? 'ভাগ্য শুভ।' : arB.length < arM.length ? 'ভাগ্যে অশুভ।' : 'মিশ্র ভাগ্য।', src: ['bphs 53.7-8'], pol: Math.sign(arB.length - arM.length),
      note: 'গ্রহ মিত্রাদি গৃহে থাকলে ফল অত্যুত্তম, নীচাদিতে নিকৃষ্ট।' });
    // 53.13–36: the graha in the bhāgya-sthāna
    for (const k of occ9) {
      const [vr, table] = NINTH[k]; if (!vr) continue;
      const d = x._c.dig(k), st = d.ucca ? 'ucca' : d.nica ? 'nica' : x.own(k) && d.mt ? 'mt' : d.sva ? 'sva' : null;
      const stName = { ucca: 'উচ্চে', nica: 'নীচে', mt: 'মূলত্রিকোণে', sva: 'স্বক্ষেত্রে' }[st] || (d.friend ? 'মিত্রগৃহে' : d.enemy ? 'শত্রুগৃহে' : 'সমগৃহে');
      const key = st || (d.friend ? 'mitra' : d.enemy ? 'shatru' : 'sama');
      const ph = table && (table[key] || (key === 'shatru' && table.adhishatru));
      bg.push({ name: `ভাগ্যস্থানে ${GN[k]} ${stName}`, phala: ph ? ph + '।' : 'অবস্থান-বর্গ অনুযায়ী ফল শ্লোকে।', src: [`bphs ${vr}`], show: R.ids(`bphs ${vr}`).slice(0, 3), pol: 0,
        note: k === 'sa' ? 'শনির ফল মঙ্গলের ফলের বিপরীত ক্রমে (৫৩.৩৬)।' : '' });
    }
    // 53.43: in which part of life
    const mv = s9 % 3;
    bg.push({ name: `ভাগ্যভাব ${['চর', 'স্থির', 'দ্বিস্বভাব'][mv]} রাশি`, phala: `জীবনের ${['আদি, মধ্য, অন্ত', 'অন্ত, মধ্য, আদি', 'মধ্য, অন্ত, আদি'][mv]} — এই ক্রমে ভাগ্যফল।`, src: ['bphs 53.43'], pol: 0 });
    return out;
  }

  const Santana = { evaluate, SANT, KIND };
  root.Santana = Santana;
  if (typeof module !== 'undefined') module.exports = Santana;
})(typeof window !== 'undefined' ? window : globalThis);
