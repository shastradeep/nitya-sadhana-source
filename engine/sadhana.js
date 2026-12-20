// Today's sādhanā: which grahas come first, and the tasks for morning, noon and evening.
// Input: a birth chart, the moment, the remedy data (rules/remedies.json). Output: tasks only — each with its
// source ids and basis. The reasons (transit, daśā, strength) are returned only with {debug: true}; the app never
// shows them.
(function (root) {
  const need = (n, f) => root[n] || (typeof require !== 'undefined' && require(f));
  const P = () => need('Panchanga', './panchanga.js'), T = () => need('Transit', './transit.js'), C = () => need('Ctx', './context.js');
  const ORDER = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa', 'ra', 'ke'];

  function running(ch, jd) {
    if (ch.rashiOnly) return {};   // only the rāśi is known: no daśā
    const md = ch.dasha.maha.find(m => m.start <= jd && jd < m.end);
    const ad = md && md.sub.find(a => a.start <= jd && jd < a.end);
    return { maha: md && md.lord, antara: ad && ad.lord };
  }

  // phd 26.49: śānti when daśā/antardaśā or gochara is unfavourable; bs 103.47: pūjā for a graha in a bad transit;
  // bhp 12.1: even grahas that give bad results are pleased by pūjā, dāna, japa (natal weakness — the app's application).
  function priority(ch, jd) {
    const c = ch.rashiOnly ? null : C().context(ch), tr = T().today(ch, jd), d = running(ch, jd);
    const why = {};
    const add = (k, w, src) => { (why[k] = why[k] || []).push({ w, src }); };
    for (const t of tr) if (!t.good) add(t.k, `গোচরে জন্মরাশি থেকে ${t.h}`, t.src);
    if (d.antara) add(d.antara, 'চলতি অন্তর্দশা', 'phd 26.49');
    if (d.maha) add(d.maha, 'চলতি মহাদশা', 'phd 26.49');
    if (!ch.rashiOnly) for (const k of ORDER.slice(0, 7)) if (c.strength(k) !== null && c.strength(k) <= 0.125) add(k, 'জন্মকুণ্ডলীতে বলহীন (বৃহজ্জাতক ২০.১১)', 'bj 20.11');
    const rank = k => (why[k] || []).length * 10 + (k === d.antara ? 3 : 0) + (k === d.maha ? 2 : 0) - ORDER.indexOf(k) / 100;
    const picked = Object.keys(why).sort((a, b) => rank(b) - rank(a));
    return { picked, why, dasha: d, transit: tr };
  }

  // jp 13.2–3: the deity of the 5th house — a graha in it, else one aspecting it; the strongest of several. No name for
  // Saturn, Rāhu, Ketu ("others"), or when the 5th lord is the lagna lord's natural enemy (13.3, not shown to the user).
  function ishta(ch, R) {
    if (!R.ishta || ch.rashiOnly) return null;
    const c = C().context(ch), V = need('Vichara', './vichara.js'), s5 = (c.L + 4) % 12;
    let cand = ORDER.filter(k => c.H(k) === 5);
    if (!cand.length) cand = c.P7.filter(k => c.aspS(k, s5));
    if (!cand.length) return null;
    const st = k => c.strength(k) === null || c.strength(k) === undefined ? -1 : c.strength(k);
    const k = cand.slice().sort((a, b) => st(b) - st(a) || ORDER.indexOf(a) - ORDER.indexOf(b))[0];
    if (!R.ishta.dev[k]) return null;
    const l1 = c.lordOf(1), l5 = c.lordOf(5);
    if (V.NAT && V.NAT[l1] && V.NAT[l1][l5] === 'E') return null;
    return k;
  }

  function fill(t, v) { return t.replace(/\{(\w+)\}/g, (_, k) => v[k] !== undefined ? v[k] : `{${k}}`); }

  // opts: { place, offset, japa: {k: {target, done}} (active japa saṅkalpas), lang: 'bn'|'hi'|'en', I: rules/i18n.json, debug }
  function today(ch, jd, R, opts = {}) {
    const place = opts.place || ch.input.place, off = opts.offset !== undefined ? opts.offset : ch.tz.offset;
    const lang = opts.lang || 'bn', I = opts.I;
    if (lang !== 'bn' && !I) throw new Error('i18n data needed for ' + lang);
    const tr = s => { if (lang === 'bn' || s === undefined) return s; const t = I[lang][s]; if (t === undefined) throw new Error(`no ${lang} for: ${s}`); return t; };
    const NM = need('Names', './names.js');
    const num = n => NM.num(n.toLocaleString('en-IN'), lang);
    const list = a => a.map(tr).join((I && I.sep[lang]) || ', ');
    const paren = x => ` (${x})`;
    const p = P().at(ch, jd, place, off), dn = NM.day(p, lang);
    const pr = priority(ch, jd);
    const max = R.priority.max_per_day || 2;
    const grahas = pr.picked.slice(0, max);
    const vk = p.vara.k, out = { morning: [], noon: [], evening: [] };
    const task = (slot, o) => out[slot].push(o);
    const T = R.tpl;

    // every day — the vāra act (bdr 32.264)
    task('morning', { id: 'vara.' + vk, kind: 'acara', text: tr(R.vara_task.items[vk]), src: ['bdr 32.264'], basis: 'shloka',
      note: vk === 've' ? tr(R.vara_task.note) : undefined });
    // bow to the iṣṭadevatā (phd 26.49)
    const vand = R.general.find(g => g.id === 'vandana.49'), dev = ishta(ch, R);
    if (dev) task('morning', { id: vand.id, kind: vand.kind, text: fill(tr(R.ishta.text), { dev: tr(R.ishta.dev[dev]) }), src: R.ishta.src, basis: R.ishta.basis });
    else task('morning', { id: vand.id, kind: vand.kind, text: tr(vand.text), src: vand.src, basis: vand.basis });
    // tithi deity (bs 98.1–2), Kali skipped
    const tnum = p.tithi.i === 29 ? 30 : p.tithi.n;          // 1–15, 30 = amāvasyā
    if (!(R.day[0].skip_tithi || []).includes(tnum)) {
      const tdev = tr(tnum === 30 ? R.tithi_dev.amavasya : R.tithi_dev.list[tnum - 1]);
      task('morning', { id: 'tithi.dev', kind: 'puja', text: fill(tr(R.day[0].text), { tdev }), src: R.day[0].src, basis: R.day[0].basis });
    }
    // colour of the vāra lord (bj 2.5)
    task('morning', { id: 'vara.colour', kind: 'acara', text: fill(tr(R.day[1].text), { colour: tr(R.colour[vk]) }),
      src: R.day[1].src, basis: R.day[1].basis });
    // dvādaśī (bs 104.14–16), both pakṣas
    if (tnum === 12) {
      const v = R.vrata.find(x => x.id === 'dvadashi.16');
      task('morning', { id: v.id, kind: 'vrata', text: fill(tr(v.text), { vishnu: dn.vishnu }), caution: tr(v.caution), src: v.src, basis: v.basis });
    }

    // kṛṣṇa caturdaśī, every month — Śiva-Pārvatī at pradoṣa (ukm 9.45)
    const cv = R.vrata.find(v => v.id === 'chaturdashi.45');
    if (cv && p.tithi.i === 28) task('evening', { id: cv.id, kind: cv.kind, text: tr(cv.text), src: cv.src, basis: cv.basis });

    // the chosen grahas
    const snanaCaution = tr(R.general.find(x => x.id === 'snana.16').caution);
    for (const k of grahas) {
      const g = R.graha[k], own = vk === k, node = k === 'ra' || k === 'ke';
      const week = node ? paren(tr(R.week_once.text)) : '';
      const badTransit = (pr.why[k] || []).some(w => w.src === 'bs 103.4' || w.src === 'bdr 32.96');
      if (g.puja && own)
        task('morning', { id: `puja.${k}`, kind: 'puja', graha: k, text: tr(g.puja.text), src: [...g.puja.src, 'bdr 32.240'], basis: g.puja.basis });
      if (node)
        task('morning', { id: `nati.${k}`, kind: 'puja', graha: k, text: tr(R.vara_task.node.text), src: ['bdr 32.264'], basis: 'shloka' });
      if (g.snana && badTransit && (own || node))
        task('morning', { id: `snana.${k}`, kind: 'snana', graha: k, text: fill(tr(T.snana), { items: list(g.snana.items) }) + week,
          caution: snanaCaution, src: g.snana.src, basis: g.snana.basis });
      // japa: on the own vāra by bdr 32.240; on other days only to continue a saṅkalpa already taken (pracalita)
      const active = opts.japa && opts.japa[k];
      if (own || node || active) {
        const name = lang === 'bn' ? R.japa_form.names[k] : I.japa_names[lang][k];
        const goal = g.japa.count ? fill(tr(T.goal), { n: num(g.japa.count) }) : tr(T.goal_free);
        task('morning', { id: `japa.${k}`, kind: 'japa', graha: k, text: fill(tr(T.japa), { name, goal, place: tr(R.japa_place.text) }),
          count: g.japa.count, src: [...g.japa.src, ...R.japa_place.src, ...(own ? ['bdr 32.240'] : [])],
          basis: own ? 'shloka' : 'pracalita', form_basis: R.japa_form.basis,
          note: own ? undefined : tr(active ? T.note_active : T.note_node) });
      }
      if (own || node) {
        const items = g.dana.items.concat(g.dana.alt_items || []);
        task('noon', { id: `dana.${k}`, kind: 'dana', graha: k, text: fill(tr(T.dana), { items: list(items), to: tr(R.dana_to.text) }) +
          (g.dana.animal_value ? ' ' + tr(R.dana_note.text) : '') + week,
          src: [...g.dana.src, ...(g.dana.alt_src || []), ...(own ? ['bdr 32.240'] : [])], basis: g.dana.basis });
      }
    }

    // evening — one conduct item, turning by day
    const acara = R.general.filter(g => g.kind === 'acara');
    const a = acara[Math.floor(p.rise + 0.5) % acara.length];
    task('evening', { id: a.id, kind: 'acara', text: tr(a.text), src: a.src, basis: a.basis });

    const res = { date: { ...dn, rise: p.rise, set: p.set }, tasks: out, lang };
    if (opts.debug) res._why = { grahas, why: pr.why, dasha: pr.dasha };
    return res;
  }

  const Sadhana = { today, priority, running, ishta };
  root.Sadhana = Sadhana;
  if (typeof module !== 'undefined') module.exports = Sadhana;
})(typeof window !== 'undefined' ? window : globalThis);
