// Birth-time circumstances (janmakālīna lakṣaṇa) — used only as marks for checking the lagna.
// Uttarakālāmṛta 1.9–1.11 and Prasavacintāmaṇi 7.1–11, 8.1, 8.4–10, 9.1–4. Items on hardship
// (the mother's labour, prison, cremation ground, the cord) carry sens: true and are shown folded.
(function (root) {
  'use strict';
  const MOV = [0, 3, 6, 9], FIX = [1, 4, 7, 10];
  const kind = s => MOV.includes(s) ? 'cara' : FIX.includes(s) ? 'sthira' : 'dvi';
  const P7 = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa'];
  const GN = { su: 'রবি', mo: 'চন্দ্র', ma: 'মঙ্গল', me: 'বুধ', ju: 'বৃহস্পতি', ve: 'শুক্র', sa: 'শনি', ra: 'রাহু', ke: 'কেতু' };
  const RN = ['মেষ', 'বৃষ', 'মিথুন', 'কর্কট', 'সিংহ', 'কন্যা', 'তুলা', 'বৃশ্চিক', 'ধনু', 'মকর', 'কুম্ভ', 'মীন'];
  // UKM 1.9
  const DIR9 = s => [3, 0, 7, 6, 10].includes(s) ? 'পূর্ব' : [4, 9].includes(s) ? 'দক্ষিণ' : s === 1 ? 'পশ্চিম' : 'উত্তর';
  // UKM 1.11 — lords of the directions
  const GDIR = { su: 'পূর্ব', ve: 'অগ্নিকোণ (দক্ষিণ-পূর্ব)', ma: 'দক্ষিণ', ra: 'নৈর্ঋত (দক্ষিণ-পশ্চিম)', sa: 'পশ্চিম', mo: 'বায়ুকোণ (উত্তর-পশ্চিম)', me: 'উত্তর', ju: 'ঈশান (উত্তর-পূর্ব)' };
  // PC 8.2–3, second paragraph — the sign of each direction
  const SDIR = ['পূর্ব', 'পূর্ব', 'অগ্নিকোণ', 'দক্ষিণ', 'দক্ষিণ', 'নৈর্ঋত', 'পশ্চিম', 'পশ্চিম', 'বায়ুকোণ', 'উত্তর', 'উত্তর', 'ঈশান'];
  // PC 8.1
  const HOUSE = { ma: 'এমন বাড়ি যাতে কখনো আগুন লেগেছিল', su: 'কাঠ ইত্যাদিতে তৈরি হালকা ঘর', mo: 'নবনির্মিত ঘর', me: 'ছবি, কারুকাজ, গাছপালায় সাজানো বিচিত্র ঘর',
    ju: 'মজবুত ঘর', ve: 'নবনির্মিত ও মনোরম ঘর', sa: 'পুরনো বাড়ি' };
  // PC 8.9
  const COL = ['লাল', 'সাদা', 'সবুজ', 'মেঘের মতো কালো', 'হলদেটে সাদা', 'নানা রঙের', 'কালো', 'সোনালী', 'হলুদ', 'ছোপযুক্ত চিত্রবিচিত্র', 'নেউলের মতো ধূসর', 'সাদা'];
  // PC 8.10
  const METAL = { su: 'তামা', mo: 'চন্দ্রকান্ত মণি', ma: 'সোনা', me: 'লাক্ষা ও ঝিনুক', ju: 'রূপা', ve: 'মুক্তা', sa: 'লোহা' };
  const LORDS = ['ma', 've', 'me', 'mo', 'su', 'me', 've', 'ma', 'ju', 'sa', 'sa', 'ju'];
  const norm = x => ((x % 360) + 360) % 360;

  function evaluate(ch, c, bala) {
    const g = c.g, L = c.L, LN = ch.lagna.vargas[9], out = [];
    const add = (group, t, src, why, sens) => out.push({ group, t, src, why: why || '', sens: !!sens });
    const sh = k => bala && bala.graha[k] && root.Bala ? bala.graha[k].total / root.Bala.REQ[k] : c.strength(k);
    const best = ks => { const v = ks.map(k => [k, sh(k)]).sort((a, b) => b[1] - a[1]); return v.length ? v[0][0] : null; };
    const moAspL = c.aspS('mo', L);

    // 1. direction of the birth-room (UKM 1.9): lagna or its navāṃśa, whichever is stronger
    const lL = c.lordOf(1), lN = c.lordOf(1, LN), useN = LN !== L && sh(lN) > sh(lL);
    const ds = useN ? LN : L;
    add('গৃহ', `সূতিকাগৃহ বাড়ির ${DIR9(ds)} দিকে`, ['ukm 1.9'],
      LN === L ? `লগ্ন বর্গোত্তম (${RN[L]})` : `${useN ? 'নবাংশ' : 'লগ্ন'}-রাশি ${RN[ds]}; ষড়্বলে ${useN ? `নবাংশেশ ${GN[lN]} > লগ্নেশ ${GN[lL]}` : `লগ্নেশ ${GN[lL]} ≥ নবাংশেশ ${GN[lN]}`}`);
    // PC 8.2–3 gives the same signs for the room when the lagna is vargottama

    // 2. kind of house (PC 8.1) and storey (PC 8.5)
    const top = best(P7);
    add('গৃহ', `${HOUSE[top]}`, ['pc 8.1'], `ষড়্বলে সবচেয়ে বলী ${GN[top]}`);
    if (kind(L) === 'dvi') add('গৃহ', 'বাড়ির ওপরের তলায় প্রসব', ['pc 8.5'], `দ্বিস্বভাব লগ্ন ${RN[L]}`);
    const nica = P7.filter(k => c.dig(k).nica);
    if (nica.length >= 3) add('গৃহ', 'বাড়ির একতলায় (মাটিতে) প্রসব', ['pc 8.5'], `নীচে ${nica.map(k => GN[k]).join(', ')}`);

    // 3. the door (UKM 1.11; PC 8.4)
    const ken = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa', 'ra'].filter(k => [1, 4, 7, 10].includes(c.H(k)));
    if (ken.length) {
      const d = best(ken.filter(k => k !== 'ra')) || 'ra';
      add('গৃহ', `ঘরের দরজার দিক: ${GDIR[d]}`, ['ukm 1.11', 'pc 8.4'], `কেন্দ্রে ${ken.map(k => GN[k]).join(', ')}; তার মধ্যে বলী ${GN[d]}`);
    } else add('গৃহ', `ঘরের দরজার দিক: ${GDIR[top]} (সবচেয়ে বলী ${GN[top]}), অথবা ${SDIR[L]} (লগ্ন-রাশি)`, ['pc 8.4'], 'কেন্দ্রে কোনো গ্রহ নেই');

    // 4. place (PC 7.5)
    if (LN === L) add('স্থান', 'নিজের ঘরেই প্রসব', ['pc 7.5'], 'বর্গোত্তম লগ্ন');
    else if (kind(L) === 'cara') add('স্থান', 'পথে প্রসব (লগ্ন-রাশির বিচরণ-প্রদেশে)', ['pc 7.5'], `চর লগ্ন ${RN[L]}`);
    else if (kind(L) === 'sthira') add('স্থান', 'ঘরের কাছে প্রসব', ['pc 7.5'], `স্থির লগ্ন ${RN[L]}`);


    // ---- more places (PC 7.6–11, 8.5) ----
    const MAL = ['su', 'ma', 'sa', 'ra', 'ke'], BEN = ['mo', 'me', 'ju', 've'];
    const full = c.elong > 168 && c.elong < 192, mH = c.H('mo');
    const water = s => s === 3 || s === 11;                                     // Karkaṭa, Mīna
    const waterL = water(L) || (L === 9 && ch.lagna.lon % 30 >= 15);              // and the latter half of Makara
    const WL = waterL ? `জলচর লগ্ন ${RN[L]}` : '';
    if (full && g.mo.rashi === 3 && L === 3 && c.H('me') === 1 && c.H('ju') === 4)
      add('স্থান', 'নৌকায় যাওয়া-আসার পথে প্রসব', ['pc 7.6'], 'কর্কট লগ্নে পূর্ণচন্দ্র, লগ্নে বুধ, চতুর্থে বৃহস্পতি');
    else if ([1, 7, 4].includes(mH)) add('স্থান', 'নৌকায় প্রসবের দ্বিতীয় যোগ', ['pc 7.6'], `চন্দ্র ${num(mH)}-এ — শ্লোকের দ্বিতীয় যোগ "লগ্ন, সপ্তম বা চতুর্থে চন্দ্র"; একা এই শর্ত বহু কুণ্ডলীতে মেলে`);
    if (waterL && ((full && water(g.mo.rashi) && c.aspS('mo', L)) || [1, 10, 4].includes(mH)))
      add('স্থান', 'নদী-পুকুর ইত্যাদি জলের ধারে প্রসব', ['pc 7.7'], `${WL}; ${[1, 10, 4].includes(mH) ? `চন্দ্র ${num(mH)}-এ` : 'জলরাশির পূর্ণচন্দ্র লগ্ন দেখে'}`);
    if (c.H('sa') === 12 && MAL.some(k => k !== 'sa' && c.aspS(k, g.sa.rashi)) && mH === 1)
      add('স্থান', 'বন্দিশালায় প্রসব', ['pc 7.8'], 'দ্বাদশে পাপদৃষ্ট শনি, লগ্নে চন্দ্র', true);
    if ((L === 3 || L === 7 || c.H('sa') === 1) && c.aspS('mo', L))
      add('স্থান', 'গর্ত বা দুর্গম স্থানে প্রসব', ['pc 7.8'], `${L === 3 || L === 7 ? `লগ্ন ${RN[L]}` : 'লগ্নে শনি'}, চন্দ্র লগ্ন দেখে`, true);
    if (c.H('sa') === 1 && waterL) {
      if (c.aspS('me', L)) add('স্থান', 'ক্রীড়াগৃহে প্রসব', ['pc 7.9'], `${WL}ে শনি, বুধ দেখে`);
      if (c.aspS('su', L)) add('স্থান', 'দেবালয়ে প্রসব', ['pc 7.9'], `${WL}ে শনি, রবি দেখে`);
      if (c.aspS('mo', L)) add('স্থান', 'মরুস্থলে প্রসব', ['pc 7.9'], `${WL}ে শনি, চন্দ্র দেখে`);
    }
    const nara = [2, 5, 6, 10].includes(L) || (L === 8 && ch.lagna.lon % 30 < 15);
    if (c.H('sa') === 1 && nara) {
      const NW = `নর রাশি ${RN[L]} লগ্নে শনি`;
      if (c.aspS('ma', L)) add('স্থান', 'শ্মশানে প্রসব', ['pc 7.10'], `${NW}, মঙ্গল দেখে`, true);
      if (c.aspS('ve', L) && c.aspS('mo', L)) add('স্থান', 'মনোরম স্থানে প্রসব', ['pc 7.10'], `${NW}, শুক্র ও চন্দ্র দেখে`);
      if (c.aspS('me', L)) add('স্থান', 'শিল্পশালায় প্রসব', ['pc 7.10'], `${NW}, বুধ দেখে`);
      if (c.aspS('ju', L)) add('স্থান', 'অগ্নিশালা বা যজ্ঞশালায় প্রসব', ['pc 7.10'], `${NW}, বৃহস্পতি দেখে`);
      if (c.aspS('su', L)) add('স্থান', 'দেবালয়, রাজপ্রাসাদ বা গোশালায় প্রসব', ['pc 7.10'], `${NW}, রবি দেখে`);
    }
    // PC 7.11 with the father/mother grahas of Bṛhajjātaka 4.5 (day: Sun, Venus; night: Saturn, Moon)
    const pit = c.day ? 'su' : 'sa', mat = c.day ? 've' : 'mo';
    const inL = k => c.H(k) === 1 || c.aspS(k, L);
    if (inL(pit) && c.strong(pit) && !(inL(mat) && sh(mat) > sh(pit))) add('স্থান', 'পিতার বাড়িতে প্রসব', ['pc 7.11', 'bj 4.5'], `${c.day ? 'দিবা' : 'রাত্রি'}জন্মে পিতৃগ্রহ ${GN[pit]} বলী হয়ে লগ্নে বা লগ্নদর্শী`);
    else if (inL(mat) && c.strong(mat)) add('স্থান', 'মামাবাড়িতে (মায়ের বাপের বাড়িতে) প্রসব', ['pc 7.11', 'bj 4.5'], `${c.day ? 'দিবা' : 'রাত্রি'}জন্মে মাতৃগ্রহ ${GN[mat]} বলী হয়ে লগ্নে বা লগ্নদর্শী`);
    const bn = ['me', 'ju', 've'].filter(k => c.dig(k).nica);
    if (bn.length) {
      const one = bn.length > 1 && new Set(bn.map(k => g[k].rashi)).size === 1 && !bn.some(k => c.aspS(k, L) || c.aspS(k, g.mo.rashi));
      add('স্থান', one ? 'নির্জন স্থানে প্রসব' : 'গাছের নিচে বা গোশালায় প্রসব', ['pc 7.11'], `নীচে শুভগ্রহ ${bn.map(k => GN[k]).join(', ')}${one ? ' — এক রাশিতে, লগ্ন ও চন্দ্রকে দেখে না' : ''}`);
    }
    if ((c.H('mo') === 4 && [9, 10].includes(g.mo.rashi) && [9, 10].includes(g.mo.vargas[9])) || (water(g.mo.rashi) && water(g.mo.vargas[9]) && c.aspS('sa', g.mo.rashi)))
      add('গৃহ', 'অন্ধকার জায়গায় প্রসব', ['pc 8.5'], c.H('mo') === 4 ? 'শনির রাশি ও নবাংশে চন্দ্র চতুর্থে' : 'জলরাশি ও জল-নবাংশে চন্দ্রকে শনি দেখে');

    // ---- the mother (UKM 1.10b) and the cord (PC 9.1–4) ----
    const moWith = MAL.filter(k => g[k].rashi === g.mo.rashi);
    if (moWith.length) add('মাতা', 'মায়ের প্রসবে কষ্ট', ['ukm 1.10'], `চন্দ্রের সঙ্গে ${moWith.map(k => GN[k]).join(', ')}`, true);
    const cord = [];
    const kart = k => { const s1 = (g[k].rashi + 11) % 12, s2 = (g[k].rashi + 1) % 12; return MAL.some(x => x !== k && g[x].rashi === s1) && MAL.some(x => x !== k && g[x].rashi === s2); };
    if (c.H('ra') === 1 && kart('ra')) cord.push(['লগ্নে রাহু, দুই পাশে পাপগ্রহ', 'pc 9.1']);
    if (c.H('ma') === 1 && c.H('ra') === 7) cord.push(['লগ্নে মঙ্গল, সপ্তমের রাহু দেখে', 'pc 9.1']);
    if (c.H('sa') === 1 && c.aspS('ma', L)) cord.push(['লগ্নে শনি, মঙ্গল দেখে', 'pc 9.1']);
    const dL = LORDS[ch.lagna.vargas[3]];
    if (MAL.includes(dL)) cord.push([`লগ্নের দ্রেষ্কাণ পাপগ্রহ ${GN[dL]}-র`, 'pc 9.1']);
    const l8 = c.lordOf(8);
    if (c.H(l8) === 1 && g.ra.rashi === g[l8].rashi && MAL.some(k => k !== 'ra' && k !== l8 && g[k].rashi === g[l8].rashi)) cord.push(['লগ্নে অষ্টমেশ, পাপ ও রাহুর সঙ্গে', 'pc 9.2']);
    if ([1, 4, 7, 10].includes(c.H(lL)) && g[l8].rashi === g[lL].rashi && l8 !== lL) cord.push(['কেন্দ্রে লগ্নেশ অষ্টমেশের সঙ্গে', 'pc 9.2']);
    if (LORDS[g.mo.vargas[3]] === 'ma' && MAL.includes(LORDS[L])) cord.push(['মঙ্গলের দ্রেষ্কাণে চন্দ্র, পাপগ্রহের রাশি লগ্ন', 'pc 9.2']);
    if (MAL.includes(LORDS[L]) && MAL.filter(k => c.aspS(k, L)).length >= 2) cord.push(['পাপরাশি লগ্নকে বহু পাপগ্রহ দেখে', 'pc 9.2']);
    if (cord.length) add('শিশু', 'নাড়ী (নাল) জড়িয়ে জন্ম', [...new Set(cord.map(x => x[1]))], cord.map(x => x[0]).join('; '), true);

    // 5. father (UKM 1.10a; PC 7.1–4)
    const sH = c.H('su'), sK = kind(g.su.rashi);
    if (!moAspL && (sH === 9 || sH === 8))
      add('পিতা', { cara: 'পিতা অন্য গ্রামে', sthira: 'পিতা নিজের গ্রামেই', dvi: 'পিতা পথে (যাত্রায়)' }[sK], ['ukm 1.10'], `চন্দ্র লগ্ন দেখে না, রবি ${num(sH)}-এ ${RN[g.su.rashi]}-এ`);
    const pf = [];
    if (c.H('ma') === 7) pf.push('সপ্তমে মঙ্গল');
    if (c.H('sa') === 1) pf.push('লগ্নে শনি');
    const between = (a, b, x) => { const d = norm(b - a); return d <= 180 ? norm(x - a) < d : norm(x - b) < 360 - d; };
    if (between(g.ve.lon, g.me.lon, g.mo.lon)) pf.push('শুক্র ও বুধের মাঝে চন্দ্র');
    if (!moAspL) pf.push('লগ্নকে চন্দ্র দেখে না');
    if (c.day && c.aspS('ma', g.su.rashi)) pf.push('দিবাজন্মে রবিকে মঙ্গল দেখে');
    if (!c.day && c.aspS('ma', g.sa.rashi)) pf.push('রাত্রিজন্মে শনিকে মঙ্গল দেখে');
    if (pf.length) {
      let t = 'প্রসবকালে পিতা কাছে নেই';
      if (!moAspL && [11, 12, 9, 8].includes(sH)) t += { cara: ' — পরদেশে', dvi: ' — যাওয়া-আসার পথে', sthira: ' — স্বদেশেই অন্যত্র' }[sK];
      add('পিতা', t, ['pc 7.1'], pf.join('; '));
    }

    // 6. attendants (UKM 1.11): planets on the arc from the lagna degree to the Moon
    const arc = norm(g.mo.lon - ch.lagna.lon), ins = ['su', 'ma', 'me', 'ju', 've', 'sa'].filter(k => norm(g[k].lon - ch.lagna.lon) < arc);
    add('সহায়িকা', ins.length === 6 ? 'সব গ্রহ লগ্ন ও চন্দ্রের মাঝে — পাঁচ বা সাতজন সহায়িকা' : `ঘরে ${num(ins.length)} জন সহায়িকা, বাইরে ${num(6 - ins.length)} জন স্ত্রী`, ['ukm 1.11'],
      ins.length ? `লগ্ন থেকে চন্দ্র পর্যন্ত: ${ins.map(k => GN[k]).join(', ')}` : 'লগ্ন ও চন্দ্রের মাঝে কোনো গ্রহ নেই');

    // 7. the lamp (UKM 1.11; PC 8.6–8)
    const lp = ch.lagna.lon % 30, wick = lp < 10 ? 'পুরো' : lp < 20 ? 'অর্ধেক' : 'অল্প';
    const mp = g.mo.lon % 30, oil = mp < 10 ? 'পূর্ণ' : mp < 20 ? 'অর্ধেক' : 'অল্প';
    add('প্রদীপ', `প্রদীপের দিক: ${SDIR[g.su.rashi]}`, ['pc 8.6'], `রবি ${RN[g.su.rashi]} রাশিতে`);
    add('প্রদীপ', `সলতে ${wick}`, ['pc 8.6', 'ukm 1.11'], `লগ্ন ${RN[L]} ${num(Math.floor(lp))}°`);
    add('প্রদীপ', `তেল ${oil}`, ['pc 8.6', 'ukm 1.11'], `চন্দ্র নিজ রাশিতে ${num(Math.floor(mp))}° — বাকি ${num(Math.ceil(30 - mp))}°`);
    add('প্রদীপ', sK === 'dvi' ? 'দুটি প্রদীপ' : sK === 'sthira' ? 'একটি প্রদীপ' : 'প্রদীপ-সংখ্যার কথা নেই', ['pc 8.6'], `রবি ${{ cara: 'চর', sthira: 'স্থির', dvi: 'দ্বিস্বভাব' }[sK]} রাশিতে`);
    const fl = sK === 'cara' || kind(L) === 'cara' ? 'শিখা চঞ্চল' : kind(L) === 'sthira' ? 'শিখা স্থির' : 'প্রদীপ হাতে ধরে দেখানো';
    add('প্রদীপ', fl, ['pc 8.6'], `রবি ${RN[g.su.rashi]}, লগ্ন ${RN[L]}`);

    // 8. colours and vessels (PC 8.9–10)
    add('বস্ত্র', `বস্ত্র ও পাত্রের রং ${COL[L]}`, ['pc 8.9'], `লগ্ন ${RN[L]}`);
    add('বস্ত্র', `মায়ের বস্ত্র ${COL[LN]}`, ['pc 8.10'], `লগ্নের নবাংশ ${RN[LN]}`);
    add('বস্ত্র', `পাত্র: ${METAL[top]}`, ['pc 8.10'], `সবচেয়ে বলী ${GN[top]}`);
    return out;
  }
  const num = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  root.Janma = { evaluate };
})(typeof window !== 'undefined' ? window : globalThis);
