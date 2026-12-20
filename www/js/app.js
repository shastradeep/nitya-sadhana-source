// Sādhanā app — screens. Everything stays on the phone (localStorage); no network.
(() => {
  'use strict';
  const view = document.getElementById('view'), title = document.getElementById('title');
  const ORDER = ['su', 'mo', 'ma', 'me', 'ju', 've', 'sa', 'ra', 'ke'];
  // fill in once the public repository exists (AGPL: the app must point to its source)
  const SOURCE_URL = 'https://github.com/shastradeep/nitya-sadhana-source';
  const LANG_NAME = { bn: 'বাংলা', hi: 'हिन्दी', en: 'English' };
  const CLOCK_EN = { ist: 'Indian Standard Time (+5:30)', war: 'War time (+6:30; 1942–45)', calcutta: 'Calcutta time (+5:53:20)',
    bombay: 'Bombay time', madras: 'Madras time' };

  const store = {
    get(k, d) { try { const v = localStorage.getItem('sd.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('sd.' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const lang = () => store.get('lang', null);
  const L = () => UI[lang() || 'bn'];
  const t = (k, v = {}) => String(k.split('.').reduce((o, x) => o[x], L())).replace(/\{(\w+)\}/g, (_, x) => v[x] !== undefined ? v[x] : `{${x}}`);
  const GN = k => Names.N[lang() || 'bn'].graha[k];
  const bnNum = n => Names.num(n, lang() || 'bn');
  const bnInt = n => bnNum(Math.round(n).toLocaleString('en-IN'));
  const jname = k => (lang() || 'bn') === 'bn' ? R.japa_form.names[k] : I.japa_names[lang()][k];
  const trR = x => (lang() || 'bn') === 'bn' ? x : I[lang()][x];
  const defScript = () => ({ bn: 'bn', hi: 'deva', en: 'iast' })[lang() || 'bn'];
  const pad = n => String(n).padStart(2, '0');
  const settings = () => ({ sound: true, script: defScript(), remind: { on: false, good: true, bad: true, task: true }, ...store.get('settings', {}) });
  const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  const addDays = (k, n) => { const d = new Date(Date.parse(k) + n * 86400000); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; };
  const pkey = r => `${r.name}|${r.date.y}-${r.date.m}-${r.date.d} ${r.date.h}:${r.date.mi}|${r.place.lat},${r.place.lon}`;
  const profiles = () => store.get('profiles', []);
  const active = () => { const p = profiles(); return p[Math.min(store.get('active', 0), p.length - 1)] || null; };

  // ---- data and engine (loaded once) ----
  let R, S, I, ready;
  const getJSON = p => fetch(p).then(r => { if (!r.ok) throw new Error(p); return r.json(); });
  function boot() {
    return ready || (ready = Promise.all([
      SWE.init(p => fetch('engine/' + p).then(r => { if (!r.ok) throw new Error(p); return r.arrayBuffer(); })),
      getJSON('rules/remedies.json').then(x => { R = x; }), getJSON('data/sources.json').then(x => { S = x; window.SRC_BOOKS = x.books; }), getJSON('rules/i18n.json').then(x => { I = x; }),
    ]));
  }
  const charts = new Map();
  const chartOf = rec => { const k = pkey(rec); if (!charts.has(k)) charts.set(k, Jyotish.chart(rec, { clock: rec.clock || 'auto' })); return charts.get(k); };
  const jdNow = () => Date.now() / 86400000 + 2440587.5;
  // 12-hour time with the part of the day: ভোর / সকাল / দুপুর / বিকেল / সন্ধ্যা / রাত (en: am / pm)
  const PART = { bn: ['রাত', 'ভোর', 'সকাল', 'দুপুর', 'বিকেল', 'সন্ধ্যা', 'রাত'], hi: ['रात', 'भोर', 'सुबह', 'दोपहर', 'अपराह्न', 'शाम', 'रात'] };
  const partOf = h => h < 4 ? 0 : h < 6 ? 1 : h < 12 ? 2 : h < 15 ? 3 : h < 17 ? 4 : h < 19 ? 5 : 6;
  const hm12 = (h, m) => { const L0 = lang() || 'bn', h12 = h % 12 === 0 ? 12 : h % 12;
    return L0 === 'en' ? `${h12}:${pad(m)} ${h < 12 ? 'am' : 'pm'}` : bnNum(`${PART[L0][partOf(h)]} ${h12}:${pad(m)}`); };
  const clock = (jd, offMin) => { const d = new Date((jd - 2440587.5) * 86400000 + offMin * 60000); return hm12(d.getUTCHours(), d.getUTCMinutes()); };

  // ---- sources ----
  function ids(s) {
    let x = /^(\w+) (\d+)\.(\d+)\.(\d+)$/.exec(s); if (x) return [`${x[1]}.${pad(+x[2])}.${pad(+x[3])}.${pad(+x[4])}`];
    x = /^(\w+) (\d+)\.([a-z]\d*)\.(\d+)(?:-(\d+))?$/.exec(s);
    if (x) { const o = []; for (let n = +x[4]; n <= +(x[5] || x[4]); n++) o.push(`${x[1]}.${pad(+x[2])}.${x[3]}.${pad(n)}`); return o; }
    x = /^(\w+) (\d+)\.r(\d+)$/.exec(s); if (x) return [`${x[1]}.${pad(+x[2])}.${pad(+x[3])}`];
    const m = /^(\w+) (\d+)\.(\d+)([a-z])?(?:-(\d+))?$/.exec(s); if (!m) return [];
    const out = []; for (let n = +m[3]; n <= +(m[5] || m[3]); n++) out.push(`${m[1]}.${pad(+m[2])}.${pad(n)}${m[4] || ''}`);
    return out;
  }
  function srcHTML(list) {
    const script = settings().script, seen = new Set();
    return list.map(s => {
      const [b] = s.split(' '), book = S.books[b] || {}, tt = book.title || {};
      const name = ({ bn: tt.bn, hi: tt.sa, en: tt.en || (tt.sa && Translit.toIAST(tt.sa)) })[lang() || 'bn'] || tt.sa || b;
      const verses = ids(s).map(i => S.verses[i] ? i : S.alias[i]).filter(i => i && !seen.has(i) && seen.add(i));
      const ref = bnNum(s.slice(b.length + 1).replace(/\.r(\d)/, '.$1').replace(/\.s(\d+)\./, ' §$1.'));
      return `<div><b>${esc(name)} ${esc(ref)}</b>${b === 'bdr' ? `<span class="muted small"> ${t('quoted')}</span>` : ''}
        ${verses.map(i => `<div class="verse">${esc(Translit.render(S.verses[i].deva, script))}</div>
          ${S.verses[i].emend ? `<div class="muted small">${t('emend')}: ${esc(S.verses[i].emend)}</div>` : ''}`).join('')}</div>`;
    }).join('');
  }

  // ---- screens ----
  const routes = {};
  function page(t, html) { title.textContent = t; view.innerHTML = html; window.scrollTo(0, 0); }

  routes[''] = async () => {
    const rec = active();
    if (!rec) { page(t('appName'), `<div class="empty"><p>${t('emptyStart')}</p>
      <p class="muted small">${t('onPhone')}</p><a class="btn" href="#/edit/new">${t('makeProfile')}</a></div>`); return; }
    page(t('today'), `<p class="muted">${t('computing')}</p>`);
    await boot();
    const ch = chartOf(rec), jd = jdNow(), off = TZ.offsetAt(rec.place.tz, Date.now());
    const japa = {}; for (const j of (store.get('japa', {})[pkey(rec)] || [])) if (j.done < j.target) japa[j.k] = j;
    const r = Sadhana.today(ch, jd, R, { place: rec.place, offset: off, japa, lang: lang() || 'bn', I });
    const dk = todayKey(), doneAll = store.get('done', {}), done = new Set(((doneAll[pkey(rec)] || {})[dk]) || []);
    const all = [...r.tasks.morning, ...r.tasks.noon, ...r.tasks.evening];
    const nDone = all.filter(t => done.has(t.id)).length, ishK = Sadhana.ishta(ch, R), ishN = STOTRA_OF[ishK];
    let html = `${profiles().length > 1 ? `<p class="small muted">${esc(rec.name || t('profile'))} · <a href="#/profiles">${t('change')}</a></p>` : ''}
      <div class="day"><b>${esc(r.date.vara)}, ${esc(r.date.tithi)}</b><br>
      <span class="small">${esc(t('dayLine', { masa: r.date.masa, nak: r.date.nak, rise: clock(r.date.rise, off), set: clock(r.date.set, off) }))}</span><br>
      <span class="small muted">${t('doneLine', { n: bnNum(nDone), all: bnNum(all.length) })}</span></div>`;
    for (const s of ['morning', 'noon', 'evening']) {
      if (!r.tasks[s].length) continue;
      html += `<h2>${t('slot.' + s)}</h2>` + r.tasks[s].map(x => `
        <div class="task${done.has(x.id) ? ' done' : ''}" data-id="${esc(x.id)}">
          <input type="checkbox" ${done.has(x.id) ? 'checked' : ''} aria-label="${t('done')}">
          <div class="text">${esc(x.text)}</div>
          ${x.caution ? `<div class="caution">${esc(x.caution)}</div>` : ''}
          ${x.note ? `<div class="muted small" style="grid-column:2">${esc(x.note)}</div>` : ''}
          <div class="meta"><span class="chip ${x.basis}">${t('basis.' + x.basis)}</span>
            ${x.kind === 'japa' && x.graha ? `<a class="linkbtn" href="#/japa/new/${x.graha}">${t('japaCounter')}</a>` : ''}
            ${x.id === 'vandana.49' && ishN ? `<a class="linkbtn" href="#/stotra/${ishN}" title="${esc(t('ishtaStotraNote'))}">${t('ishtaStotra')}</a>` : ''}
            <button class="linkbtn" data-src>${t('source')}</button></div>
          <div class="src" hidden></div>
        </div>`).join('');
    }
    html += `<p class="muted small" style="margin-top:24px">${t('footer')}</p>`;
    page(t('today'), html);
    view.querySelectorAll('.task').forEach(el => {
      const id = el.dataset.id, tk = all.find(x => x.id === id);
      el.querySelector('input').addEventListener('change', e => {
        const d = store.get('done', {}), k = pkey(rec); d[k] = d[k] || {};
        // keep two weeks only
        for (const day of Object.keys(d[k])) if (dayDiff(day, dk) > 14) delete d[k][day];
        const set = new Set(d[k][dk] || []); e.target.checked ? set.add(id) : set.delete(id);
        d[k][dk] = [...set]; store.set('done', d); el.classList.toggle('done', e.target.checked);
        if (e.target.checked) Fx.play(set.size >= all.length ? 'done' : 'tick');
      });
      el.querySelector('[data-src]').addEventListener('click', () => {
        const box = el.querySelector('.src');
        if (box.hidden && !box.innerHTML) box.innerHTML = srcHTML(tk.src);
        box.hidden = !box.hidden;
      });
    });
  };

  // japa saṅkalpas: {id, k, target, start, days, done, log: {date: n}}
  const japaList = rec => store.get('japa', {})[pkey(rec)] || [];
  const japaSave = (rec, list) => { const a = store.get('japa', {}); a[pkey(rec)] = list; store.set('japa', a); };
  function quota(j) {
    const dk = todayKey(), end = addDays(j.start, j.days - 1), left = Math.max(1, dayDiff(dk, end) + 1);
    const todayDone = (j.log || {})[dk] || 0, remain = Math.max(0, j.target - j.done);
    return { end, left, over: dayDiff(dk, end) < 0, per: Math.ceil((remain + todayDone) / left), todayDone, remain };
  }

  routes.japa = async (sub, arg) => {
    const rec = active();
    if (!rec) { location.hash = '#/'; return; }
    await boot();
    if (sub === 'new') return japaNew(rec, arg);
    if (sub === 'c') return japaCount(rec, arg);
    const list = japaList(rec);
    page(t('japa'), (list.length ? list.map(j => { const q = quota(j); return `<a class="card list" href="#/japa/c/${j.id}">
        <b>${esc(jname(j.k))}</b> <span class="muted small">${GN(j.k)}</span>
        <div class="bar"><i style="width:${Math.min(100, j.done / j.target * 100)}%"></i></div>
        <span class="small">${bnInt(j.done)} / ${bnInt(j.target)} · ${j.done >= j.target ? t('full') : q.over ? t('overdue') : t('todayShare', { per: bnInt(q.per), done: bnInt(q.todayDone) })}</span></a>`; }).join('')
      : `<p class="muted">${t('noSankalpa')}</p>`) +
      `<p><a class="btn" href="#/japa/new">${t('newSankalpa')}</a></p>
       <p class="muted small">${t('japaNote')} ${esc(trR(R.japa_place.text))}</p>`);
  };

  function japaNew(rec, k0) {
    page(t('newJapa'), `<form class="form" id="jf">
      <label>${t('whose')} <select name="k">${ORDER.map(k => `<option value="${k}" ${k === k0 ? 'selected' : ''}>${GN(k)} — ${esc(jname(k))}</option>`).join('')}</select></label>
      <label>${t('total')} <input name="target" inputmode="numeric" required></label>
      <p class="muted small" id="jhint"></p>
      <label>${t('days')} <input name="days" inputmode="numeric" required value="40"></label>
      <p class="muted small">${t('daysNote')}</p>
      <button class="btn">${t('take')}</button></form>`);
    const f = view.querySelector('#jf');
    const sync = () => { const g = R.graha[f.k.value].japa;
      f.target.value = g.count || ''; view.querySelector('#jhint').textContent = g.count
        ? t('hintCount', { n: bnInt(g.count) }) : t('hintOwn'); };
    f.k.addEventListener('change', sync); sync();
    f.addEventListener('submit', e => {
      e.preventDefault();
      const target = parseInt(String(f.target.value).replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)), 10);
      const days = parseInt(String(f.days.value).replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)), 10);
      if (!(target > 0) || !(days > 0)) { f.target.focus(); return; }
      const list = japaList(rec), id = Date.now().toString(36);
      list.push({ id, k: f.k.value, target, days, start: todayKey(), done: 0, log: {} });
      japaSave(rec, list); location.hash = `#/japa/c/${id}`;
    });
  }

  function japaCount(rec, id) {
    const list = japaList(rec), j = list.find(x => x.id === id);
    if (!j) { location.hash = '#/japa'; return; }
    const undo = [];
    const draw = () => {
      const q = quota(j), mala = Math.floor(((j.log || {})[todayKey()] || 0) / R.japa_mala.beads);
      page(GN(j.k), `<div class="counter"><p><b>${esc(jname(j.k))}</b></p>
        <div class="big">${bnInt(q.todayDone)}</div><p class="small muted">${t('todayCount', { m: bnNum(mala), per: bnInt(q.per) })}</p>
        <button class="btn tap" id="plus">${t('plus')}</button>
        <div class="btns"><button class="btn ghost small" id="mala">${t('plusMala', { b: bnNum(R.japa_mala.beads) })}</button>
          <button class="btn ghost small" id="undo">${t('undo')}</button></div>
        <div class="bar"><i style="width:${Math.min(100, j.done / j.target * 100)}%"></i></div>
        <p class="small">${t('totalLine', { done: bnInt(j.done), target: bnInt(j.target), end: bnNum(q.end) })}</p>
        ${q.over && j.done < j.target ? `<p class="small">${t('overdueLine')} <button class="linkbtn" id="ext">${t('more7')}</button></p>` : ''}
        <p class="small"><button class="linkbtn" id="del">${t('delSankalpa')}</button></p></div>`);
      const add = n => { const dk = todayKey(); j.log = j.log || {}; j.log[dk] = Math.max(0, (j.log[dk] || 0) + n);
        j.done = Math.max(0, j.done + n); japaSave(rec, list); draw(); };
      view.querySelector('#plus').addEventListener('click', () => { undo.push(1); add(1); if (navigator.vibrate) navigator.vibrate(15);
        const n = (j.log || {})[todayKey()] || 0; Fx.play(j.done === j.target ? 'conch' : n % R.japa_mala.beads === 0 ? 'mala' : 'bead'); });
      view.querySelector('#mala').addEventListener('click', () => { undo.push(R.japa_mala.beads); add(R.japa_mala.beads); Fx.play(j.done >= j.target ? 'conch' : 'mala'); });
      view.querySelector('#undo').addEventListener('click', () => { if (undo.length) add(-undo.pop()); });
      const ext = view.querySelector('#ext'); if (ext) ext.addEventListener('click', () => { j.days += 7; japaSave(rec, list); draw(); });
      let armed = 0;
      view.querySelector('#del').addEventListener('click', e => {
        if (Date.now() - armed < 4000) { japaSave(rec, list.filter(x => x.id !== id)); location.hash = '#/japa'; return; }
        armed = Date.now(); e.target.textContent = t('again');
      });
    };
    draw();
  }

  routes.profiles = () => {
    const p = profiles(), a = store.get('active', 0);
    page(t('profiles'), (p.length ? p.map((r, i) => `<div class="card"><b>${esc(r.name || t('unnamed'))}</b>${i === a ? ` <span class="chip">${t('running')}</span>` : ''}<br>
        <span class="small muted">${bnNum(`${r.date.d}-${r.date.m}-${r.date.y}, ${pad(r.date.h)}:${pad(r.date.mi)}`)} · ${esc(r.place.name)}</span>
        <div class="btns" style="justify-content:flex-start">${i !== a ? `<button class="btn small" data-use="${i}">${t('use')}</button>` : ''}
          <a class="btn ghost small" href="#/edit/${i}">${t('edit')}</a><button class="btn ghost small" data-del="${i}">${t('del')}</button></div></div>`).join('')
      : `<p class="muted">${t('noProfile')}</p>`) + `<p><a class="btn" href="#/edit/new">${t('newProfile')}</a></p><p class="muted small">${t('family')}</p>`);
    view.querySelectorAll('[data-use]').forEach(b => b.addEventListener('click', () => { store.set('active', +b.dataset.use); location.hash = '#/'; }));
    let armed = -1, at = 0;
    view.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.del;
      if (armed === i && Date.now() - at < 4000) {
        const list = profiles(), [gone] = list.splice(i, 1), k = pkey(gone);
        store.set('profiles', list); store.set('active', 0);
        for (const key of ['done', 'japa']) { const x = store.get(key, {}); delete x[k]; store.set(key, x); }
        routes.profiles(); return;
      }
      armed = i; at = Date.now(); b.textContent = t('again');
    }));
  };

  routes.edit = (idx) => {
    const list = profiles(), c = idx === 'new' ? null : list[+idx];
    const v = (f, d = '') => (c ? f(c) : d);
    const clocks = Object.entries(TZ.INDIA_CLOCKS).map(([k, x]) => `<option value="${k}">${esc((lang() || 'bn') === 'bn' ? x.bn : CLOCK_EN[k] || k)}</option>`).join('');
    page(c ? t('editProfile') : t('newProfile'), `<form class="form" id="pf">
      <label>${t('name')} <input name="name" value="${esc(v(x => x.name))}" required></label>
      <div class="row" id="gsel">${[['m', { bn: 'পুরুষ', hi: 'पुरुष', en: 'Male' }], ['f', { bn: 'নারী', hi: 'स्त्री', en: 'Female' }]].map(([g, n]) => `<label style="display:flex;gap:6px;align-items:center"><input type="radio" name="gender" value="${g}" required ${v(x => x.gender) === g ? 'checked' : ''} style="display:inline;width:auto"> ${n[lang() || 'bn']}</label>`).join('')}</div>
      <div class="row"><label>${t('bdate')} <input type="date" name="date" required value="${v(x => `${String(x.date.y).padStart(4, '0')}-${pad(x.date.m)}-${pad(x.date.d)}`)}"></label>
        <label>${t('btime')} <input type="time" name="time" required value="${v(x => `${pad(x.date.h)}:${pad(x.date.mi)}`)}"></label></div>
      <label>${t('findPlace')} <input name="q" autocomplete="off" placeholder="${esc(t('placeEg'))}"></label>
      <div id="hits" class="hits"></div><p class="small" id="pchosen" style="margin:0">${c ? '✓ ' + esc(c.place.name) : ''}</p>
      <button class="btn">${c ? t('save') : ({ bn: 'খুলুন', hi: 'खोलें', en: 'Open' })[lang() || 'bn']}</button>
      <details id="pdet" style="margin-top:10px"><summary class="small muted">${({ bn: 'স্থানের বিস্তারিত ও সময়-পদ্ধতি (নিজে থেকে ভরে যায়)', hi: 'स्थान का विवरण और समय-पद्धति (अपने आप भरता है)', en: 'Place details and clock (filled in for you)' })[lang() || 'bn']}</summary>
      <label>${t('placeName')} <input name="pname" value="${esc(v(x => x.place.name))}"></label>
      <div class="row"><label>${t('lat')} <input name="lat" inputmode="decimal" value="${v(x => x.place.lat)}"></label>
        <label>${t('lon')} <input name="lon" inputmode="decimal" value="${v(x => x.place.lon)}"></label></div>
      <label>${t('tz')} <input name="tz" value="${esc(v(x => x.place.tz, 'Asia/Kolkata'))}"></label>
      <label>${t('clock')} <select name="clock"><option value="auto">${t('clockAuto')}</option>${clocks}<option value="lmt">${t('clockLmt')}</option></select></label>
      <p class="muted small">${t('clockNote')}</p></details></form>`);
    const f = view.querySelector('#pf'); if (c && typeof c.clock === 'string') f.clock.value = c.clock;
    const box = view.querySelector('#hits'); let timer, found = [];
    f.q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(async () => {
      await Places.load(p => fetch(p).then(r => r.text()));
      found = Places.search(f.q.value, [], 10);
      box.innerHTML = found.map((p, i) => `<button type="button" class="hit" data-i="${i}"><b>${esc(p.name)}</b><span>${esc([p.state, p.cc].filter(Boolean).join(', '))}</span></button>`).join('')
        || (f.q.value.trim() ? `<p class="muted small">${t('notFound')}</p>` : '');
    }, 250); });
    box.addEventListener('click', e => { const b = e.target.closest('.hit'); if (!b) return; const p = found[+b.dataset.i];
      f.pname.value = p.name + (p.state ? ', ' + p.state : ''); f.lat.value = p.lat; f.lon.value = p.lon; f.tz.value = p.tz; box.innerHTML = ''; f.q.value = ''; view.querySelector('#pchosen').textContent = '✓ ' + f.pname.value; });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const [y, m, d] = f.date.value.split('-').map(Number), [h, mi] = f.time.value.split(':').map(Number);
      const lat = parseFloat(f.lat.value), lon = parseFloat(f.lon.value);
      const det = view.querySelector('#pdet');
      if (!f.pname.value.trim() || isNaN(lat) || isNaN(lon) || !(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) { if (!f.pname.value.trim() && !f.lat.value) { f.q.focus(); return; } det.open = true; f.lat.focus(); return; }
      try { TZ.offsetAt(f.tz.value.trim(), 0); } catch (err) { det.open = true; f.tz.focus(); return; }
      const rec = { name: f.name.value.trim(), gender: f.gender.value, date: { y, m, d, h, mi, s: 0 }, place: { name: f.pname.value.trim(), lat, lon, tz: f.tz.value.trim() }, clock: f.clock.value };
      if (c) {   // carry the ticks and japa over to the new key
        const ok = pkey(c), nk = pkey(rec);
        for (const key of ['done', 'japa']) { const x = store.get(key, {}); if (x[ok] && ok !== nk) { x[nk] = x[ok]; delete x[ok]; store.set(key, x); } }
        list[+idx] = rec;
      } else { list.push(rec); store.set('active', list.length - 1); }
      store.set('profiles', list); location.hash = '#/chakra';
    });
  };

  routes.more = () => {
    const s = settings(), cur = lang() || 'bn';
    const radio = (n, val, label, on) => `<label><input type="radio" name="${n}" value="${val}" ${on ? 'checked' : ''} style="display:inline;width:auto"> ${label}</label>`;
    page(t('more'), `<form class="form" id="sf">
      <h2>${t('language')}</h2>${['bn', 'hi', 'en'].map(l => radio('lang', l, LANG_NAME[l], cur === l)).join('')}
      <h2>${t('script')}</h2>${['bn', 'deva', 'iast'].map(x => radio('script', x, t('scripts.' + x), s.script === x)).join('')}
      <h2>${t('remind')}</h2>
      <label><input type="checkbox" name="on" ${s.remind.on ? 'checked' : ''} style="display:inline;width:auto"> ${t('remindOn')}</label>
      ${['good', 'bad', 'task', 'vrata'].map(k => `<label style="padding-left:22px"><input type="checkbox" name="r_${k}" ${s.remind[k] !== false ? 'checked' : ''} style="display:inline;width:auto"> ${k === 'vrata' && window.VRATA_REMIND_LABEL ? window.VRATA_REMIND_LABEL() : t('remind_' + k)}</label>`).join('')}
      <p class="muted small" id="rstate"></p>${window.PANJIKA_SETTINGS ? window.PANJIKA_SETTINGS(s, radio) : ''}</form>
      <p class="btns"><a class="btn ghost" href="#/profiles">${t('profilesLink')}</a></p>
      <h2>${t('about')}</h2>
      <div class="card small"><p><b>Nitya Sadhana: Astro Remedies</b></p>${L().aboutText.map(x => `<p>${esc(x.replace('{url}', SOURCE_URL))}</p>`).join('')}</div><p class="small"><a href="https://shastradeep.github.io/nitya-sadhana/privacy.html" target="_blank" rel="noopener">Privacy Policy</a></p>${window.SAMUDRIK_CARD ? window.SAMUDRIK_CARD() : ''}`);
    const f = view.querySelector('#sf'), state = view.querySelector('#rstate');
    const bridge = window.SadhanaAndroid;
    state.textContent = bridge ? '' : t('remindApp');
    f.addEventListener('change', e => {
      if (e.target.name === 'lang') { setLang(f.lang.value, true); return; }
      const x = { ...settings(), sound: false, script: f.script.value, remind: { on: f.on.checked, good: f.r_good.checked, bad: f.r_bad.checked, task: f.r_task.checked, vrata: f.r_vrata ? f.r_vrata.checked : true } };
      if (f.panjika) x.panjika = f.panjika.value;
      if (f.rank) x.rank = f.rank.checked;
      store.set('settings', x); window.PANJIKA = x.panjika || 'drik';
      if (window.NOTIFY_SYNC) window.NOTIFY_SYNC();
    });
  };

  // ---- v1.3: chart basics, gems, muhūrta, matching ----
  const RN = k => Names.N[lang() || 'bn'].rashi[k];
  const NKN = i => Names.N[lang() || 'bn'].nak[i];
  const VN = i => Names.N[lang() || 'bn'].vara[i];
  const localOf = (jd, off) => new Date((jd - 2440587.5) * 86400000 + off * 60000);
  const dateStr = (jd, off) => { const d = localOf(jd, off); return bnNum(`${d.getUTCDate()}-${d.getUTCMonth() + 1}-${d.getUTCFullYear()}`) + ', ' + VN(d.getUTCDay()); };
  const soft = s => String(s).replace(/মৃত্যুযোগ/g, 'বর্জনীয় যোগ').replace(/দোষ/g, 'বাধা');
  const srcBox = (list, label) => `<button class="linkbtn" data-srcl='${esc(JSON.stringify(list))}'>${label || t('source')}</button><div class="src" hidden></div>`;
  function wireSrc() {
    view.querySelectorAll('[data-srcl]:not([data-w])').forEach(b => { b.dataset.w = 1; b.addEventListener('click', () => {
      const box = b.nextElementSibling; if (box.hidden && !box.innerHTML) box.innerHTML = srcHTML(JSON.parse(b.dataset.srcl)); box.hidden = !box.hidden;
    }); });
  }
  const KUTA = { hi: { varna: 'वर्ण', vashya: 'वश्य', tara: 'तारा', yoni: 'योनि', khecara: 'ग्रहमैत्री', gana: 'गण', kuta: 'भकूट', nadi: 'नाड़ी' },
    en: { varna: 'Varṇa', vashya: 'Vaśya', tara: 'Tārā', yoni: 'Yoni', khecara: 'Graha-maitrī', gana: 'Gaṇa', kuta: 'Bhakūṭa', nadi: 'Nāḍī' } };

  routes.kundali = async () => {
    const rec = active(); if (!rec) { location.hash = '#/'; return; }
    page(t('kundali'), `<p class="muted">${t('computing')}</p>`); await boot();
    const ch = chartOf(rec), c = Ctx.context(ch), g = k => ch.grahas.find(x => x.key === k), mo = g('mo'), su = g('su');
    const L = Vichara.LORD, d = Sadhana.running(ch, jdNow()), deg = x => bnNum(`${Math.floor(x)}°${pad(Math.floor((x % 1) * 60))}′`);
    const row = (a, b) => `<dt>${a}</dt><dd>${b}</dd>`;
    page(t('kundali'), `<p class="small muted">${esc(rec.name)} · <a href="#/profiles">${t('profilesLink')}</a></p>
      <div class="card"><h2>${t('basics')}</h2><dl class="kv">
        ${row(t('lagna'), `${RN(ch.lagna.rashi)} ${deg(ch.lagna.lon % 30)} · ${t('lord')} ${GN(L[ch.lagna.rashi])}`)}
        ${row(t('janmaRashi'), `${RN(mo.rashi)} · ${t('lord')} ${GN(L[mo.rashi])}`)}
        ${row(t('nakshatra'), `${NKN(mo.nak)}, ${t('pada')} ${bnNum(mo.pada)} · ${t('nakLord')}: ${GN(mo.nakLord)}`)}
        ${row(t('sunRashi'), `${RN(su.rashi)} · ${t('lord')} ${GN(L[su.rashi])}`)}
        ${(() => { const X = Dosha.evaluate(ch); return row(t('chartDosha'), `<a href="#/ayurveda">${X.dosha.map(k => ({ vata: t('dv'), pitta: t('dp'), kapha: t('dk') })[k]).join('–')}</a>`); })()}
        ${row(t('dashaNow'), `${d.maha ? GN(d.maha) : '—'} / ${d.antara ? GN(d.antara) : '—'}`)}
      </dl></div>
      <div class="card"><h2>${t('grahas')}</h2><table class="kt"><tr><th></th><th>${t('gRashi')}</th><th>${t('gDeg')}</th><th>${t('gNak')}</th><th>${t('gHouse')}</th></tr>
        ${ORDER.map(k => { const x = g(k); return `<tr><td><b>${GN(k)}</b>${x.vakri && !['ra', 'ke'].includes(k) ? ` <span class="small muted">(${t('vakri')})</span>` : ''}</td>
          <td>${RN(x.rashi)}</td><td>${deg(x.deg)}</td><td>${NKN(x.nak)}-${bnNum(x.pada)}</td><td>${bnNum(c.H(k))}</td></tr>`; }).join('')}</table>
        <p class="small muted">${t('kNote')}</p></div>
      <p class="btns"><a class="btn" href="#/ratna">${t('ratna')}</a><a class="btn" href="#/milan">${t('milan')}</a></p>`);
  };

  routes.ratna = async () => {
    const rec = active(); if (!rec) { location.hash = '#/'; return; }
    page(t('ratna'), `<p class="muted">${t('computing')}</p>`); await boot();
    const ch = chartOf(rec), l = lang() || 'bn', mine = Ratna.forNative(ch), off = TZ.offsetAt(rec.place.tz, Date.now());
    const gemCard = k => `<div class="card gem"><div><b>${GN(k)}</b> — <span class="gemname">${esc(Ratna.GEM[l][k])}</span></div>
      <div class="small">${t('sub')}: <b>${esc(Ratna.SUB[l][k])}</b></div>
      <div class="small pracalita"><span class="chip pracalita">${t('custom')}</span>
        ${esc(t('customLine', { finger: t('finger.' + Ratna.CUSTOM.finger[k]), metal: t('metal.' + Ratna.CUSTOM.metal[k]), vara: VN(Ratna.CUSTOM.vara[k]) }))}</div></div>`;
    const days = Ratna.days(ch, jdNow(), 60);
    page(t('ratna'), `<h2>${t('ratnaFor')}</h2><p class="small">${t('ratnaIntro')}</p>
      ${mine.length ? mine.map(x => `<p class="small"><b>${GN(x.k)}</b>: ${x.why.map(w => t('ratnaWhy.' + w)).join(', ')}</p>${gemCard(x.k)}`).join('') : `<p class="small muted">${t('ratnaNone')}</p>`}
      <div class="small">${srcBox(Ratna.SRC.gem.concat(Ratna.SRC.sub))}</div>
      <div class="card small"><p>${t('purify')}</p><p class="pracalita">${t('customHand')}</p><p class="pracalita">${t('duration')}</p><p><b>${t('ratnaCare')}</b></p></div>
      <h2>${t('wearDays')}</h2><div class="card small">${days.slice(0, 12).map(x => `<div>${dateStr(x.jd, off)} · ${NKN(x.nak)}${x.sadhavaNo ? ` <span class="muted">(${t('sadhavaNo')})</span>` : ''}</div>`).join('') || '—'}
        <p class="muted">${t('wearDaysNote')}</p>${srcBox(Ratna.SRC.day)}</div>
      <h2>${t('ratnaAll')}</h2>${Ratna.ORDER.filter(k => !mine.some(x => x.k === k)).map(gemCard).join('')}`);
    wireSrc();
  };

  routes.muhurta = async () => {
    const rec = active(); if (!rec) { location.hash = '#/'; return; }
    await boot();
    const keys = Muhurta.KARMAS_MC.map(([k]) => k), last = store.get('mu', { k: 'vivaha@mc', n: 60 });
    page(t('muhurta'), `<form class="form" id="mf">
      <label>${t('work')} <select name="k">${keys.map(k => `<option value="${k}" ${k === last.k ? 'selected' : ''}>${esc(t('karma.' + k.replace('@mc', '')))}</option>`).join('')}</select></label>
      <label>${t('within')} <select name="n">${[30, 60, 90, 180, 365].map(n => `<option value="${n}" ${n === last.n ? 'selected' : ''}>${bnNum(n)}</option>`).join('')}</select></label>
      <button class="btn">${t('search')}</button></form><div id="mres"></div>
      <p class="small muted">${t('mNote')}</p><p class="btns"><a class="btn ghost small" href="#/milan">${t('milan')}</a></p>`);
    const f = view.querySelector('#mf'), out = view.querySelector('#mres');
    let run = 0;
    f.addEventListener('submit', e => {
      e.preventDefault(); const my = ++run, key = f.k.value, n = +f.n.value; store.set('mu', { k: key, n });
      const ch = chartOf(rec), off = TZ.offsetAt(rec.place.tz, Date.now()), mo = ch.grahas.find(x => x.key === 'mo');
      const opt = { janmaRashi: mo.rashi, janmaNak: mo.nak, janmaLagna: ch.lagna.rashi };
      const day0 = Math.floor(jdNow() + off / 1440 - 0.5) + 0.5 - off / 1440, cache = {}, found = [], near = [];
      let i = 0;
      const step = () => {
        if (my !== run) return;
        for (let j = 0; j < 3 && i < n; j++, i++) { const r = Muhurta.scanDay(ch, day0 + i, key, opt, cache); found.push(...r.out); near.push(...r.near.filter(x => x.n === 1)); }
        out.innerHTML = `<p class="muted small">${t('searching', { d: bnNum(i), n: bnNum(n) })}</p>`;
        if (i < n) { setTimeout(step, 0); return; }
        const tm = jd => clock(jd, off), lg = a => a.map(RN).join(', ');
        const byDay = []; for (const w of found) { const d = dateStr(w.a, off), last = byDay[byDay.length - 1]; if (last && last.d === d) last.w.push(w); else byDay.push({ d, w: [w] }); }
        out.innerHTML = `<h2>${t('clear')}</h2>` + (byDay.length ? byDay.map(x => `<div class="card win"><b>${x.d}</b>${x.w.map(w => `<br>
            ${tm(w.a)} – ${tm(w.b)} · <span class="small">${t('lagnas')}: ${lg(w.lagnas)}</span>`).join('')}</div>`).join('') : `<p class="small">${t('noClear')}</p>`) +
          (near.length ? `<h2>${t('near')}</h2>${l0() !== 'bn' ? `<p class="small muted">${t('reasonsBn')}</p>` : ''}` + near.slice(0, 40).map(w => `<div class="card win small"><b>${dateStr(w.a, off)}</b> · ${tm(w.a)} – ${tm(w.b)}<br>
            ${t('why')}: ${esc(soft(w.why[0].t))} ${srcBox(w.why[0].src || [])}</div>`).join('') : '');
        wireSrc(); Fx.play(found.length ? 'bell' : 'nav');
      };
      step();
    });
  };
  const l0 = () => lang() || 'bn';

  routes.milan = async () => {
    const p = profiles(); await boot();
    if (p.length < 2) { page(t('milan'), `<p>${t('needTwo')}</p><p><a class="btn" href="#/edit/new">${t('newProfile')}</a></p>`); return; }
    const opts = sel => p.map((r, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${esc(r.name || t('unnamed'))}</option>`).join('');
    page(t('milan'), `<form class="form" id="kf"><label>${t('groom')} <select name="g">${opts(0)}</select></label>
      <label>${t('bride')} <select name="b">${opts(1)}</select></label></form><div id="kres"></div><p class="small muted">${t('milanNote')}</p>`);
    const f = view.querySelector('#kf'), box = view.querySelector('#kres');
    const draw = () => {
      const m = r => { const x = chartOf(p[+r]).grahas.find(y => y.key === 'mo'); return { rashi: x.rashi, nak: x.nak, pada: x.pada }; };
      const K = Kuta.evaluate(m(f.g.value), m(f.b.value)), nm = it => l0() === 'bn' ? it.name : KUTA[l0()][it.k] || it.name;
      const v = (lo, hi) => lo === hi ? bnNum(lo) : `${bnNum(lo)}–${bnNum(hi)}`;
      box.innerHTML = `<div class="card"><table class="kt">
        ${K.items.map(it => `<tr><td>${esc(nm(it))}</td><td>${v(it.lo, it.hi)} / ${bnNum(it.max)}</td><td class="small muted">${it.open ? t('open') : ''}</td></tr>`).join('')}
        <tr><th>${t('score')}</th><th>${v(K.lo, K.hi)} / ${bnNum(36)}</th><th></th></tr></table>
        <div class="small">${srcBox(['mm 4.1-12'])}</div></div>`;
      wireSrc();
    };
    f.addEventListener('change', draw); draw();
  };


  routes.ayurveda = async () => {
    await boot(); const A = await getJSON('rules/ayurveda.json'), l = l0(), rec = active();
    const CTX = { bn: { vata: 'বাতব্যাধি', pitta: 'রক্তপিত্ত, দাহ, অম্লপিত্ত', kapha: 'মেদোরোগ' }, hi: { vata: 'वातव्याधि', pitta: 'रक्तपित्त, दाह, अम्लपित्त', kapha: 'मेदोरोग' }, en: { vata: 'vātavyādhi', pitta: 'raktapitta, dāha, amlapitta', kapha: 'medoroga' } };
    const DN = k => A.dosha[k].name[l], KEYS = Object.keys(A.dosha);
    // season by the Sun's sidereal sign (Śārṅgadhara 2.39–43)
    let rituHTML = '', kopaNow = null;
    if (rec) {
      const ch = chartOf(rec), sr = Math.floor(Gochara.lonAt(ch, 'su', jdNow()) / 30), ri = A.ritu.by_sun_rashi[sr], R0 = A.ritu;
      const who = m => KEYS.filter(k => R0[m][k] === ri).map(DN).join(', ');
      kopaNow = KEYS.find(k => R0.kopa[k] === ri) || null;
      rituHTML = `<div class="card"><h3>${t('ritu')}</h3><p>${esc(t('rituNow', { r: R0.names[l][ri], s: RN(sr) }))}</p>
        ${['caya', 'kopa', 'shama'].map(m => who(m) ? `<div class="small">${t(m)}: <b>${esc(who(m))}</b></div>` : '').join('')}
        <p class="small muted">${t('rituNote')}</p>${srcBox(R0._src.concat(['ssp 2.45']))}</div>`;
    }
    let chartHTML = '', chartDosha = null;
    if (rec) {
      const X = Dosha.evaluate(chartOf(rec)), dn = a => a.map(DN).join('–'); chartDosha = X.dosha[0];
      chartHTML = `<div class="card"><h3>${t('chartDosha')}</h3><p><b>${esc(t('chartDoshaLine', { nav: RN(X.nav), g: GN(X.lord), d: dn(X.dosha) }))}</b></p>
        <p class="small">${esc(t('chartDoshaAlt', { g: X.strong.map(GN).join(', '), d: dn(X.alt) }))}</p><p class="small muted">${t('chartDoshaNote')}</p>${srcBox(X.src.concat(['bphs 3.19']))}</div>`;
    }
    const pk = store.get('prakriti', {}), mine = rec ? pk[rec.name] : null;
    const prakText = r => { if (!r) return ''; const tot = KEYS.map(k => [k, r[k] || 0]).sort((x, y) => y[1] - x[1]);
      if (!tot[0][1]) return t('prakNone'); const top = tot.filter(x => x[1] >= tot[0][1] - 1 && x[1] > 0);
      return top.length > 1 ? t('prakMix', { d: top.map(x => DN(x[0])).join('–') }) : t('prakRes', { d: DN(tot[0][0]) }); };
    const order = []; const T = A.prakriti.traits; for (let i = 0; i < 6; i++) for (const k of KEYS) if (T[k][l][i]) order.push([k, i]);
    const prakHTML = `<details class="card"${mine ? '' : ' open'}><summary><b>${t('prakriti')}</b>${mine ? ' — ' + esc(prakText(mine)) : ''}</summary>
      <p class="small">${t('prakQ')}</p><form id="pf">${order.map(([k, i]) => `<label class="small"><input type="checkbox" name="${k}" value="${i}" style="display:inline;width:auto" ${mine && (mine.sel || []).includes(k + i) ? 'checked' : ''}> ${esc(T[k][l][i])}</label>`).join('')}
      <p><button class="btn">${t('prakBtn')}</button></p><p id="pres"><b>${esc(prakText(mine))}</b></p></form><p class="small muted">${t('prakNote')}</p>${srcBox(A.prakriti._src)}</details>`;
    const draw = k => {
      const D = A.dosha[k], P = A.prakopa;
      view.querySelector('#ay').innerHTML = `<div class="card"><h3>${t('prakopaH')}</h3><ul>${P[k][l].map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          <p class="small muted">${t('prakopaNote')}</p>${srcBox(P._src[k].concat(P._src.rule))}</div>` +
        D.groups.map(g => `<div class="card"><h3>${t('gk.' + g.k)}</h3><ul>${g[l].map(x => `<li>${esc(x)}</li>`).join('')}</ul>${srcBox(g.src)}</div>`).join('') +
        `<p class="small muted">${esc(t('ayurCtx', { c: CTX[l][k] }))} ${esc(D.omit[l])}</p>` +
        `<h3>${t('yogaH')}</h3>` + A.yoga.filter(y => y.dosha.includes(k)).map(y => `<div class="card"><b>${esc(l === 'en' ? Translit.toIAST(y.sa) : Translit.render(y.sa, l === 'bn' ? 'bn' : 'deva'))}</b> <span class="small muted">· ${esc(y.form[l])}</span>
          <p class="small">${esc(y.what[l])}</p><p class="small">${esc(y.says[l])} <span class="muted">${t('doshaOf')} ${y.dosha.map(DN).join(', ')}</span></p>${srcBox(y.src)}</div>`).join('') +
        `<div class="card small pracalita"><b>${esc(A.yoga_note[l])}</b></div>`;
      view.querySelectorAll('[data-d]').forEach(b => b.classList.toggle('on', b.dataset.d === k)); wireSrc();
    };
    page(t('ayur'), `${chartHTML}${rituHTML}${rec ? prakHTML : ''}<p>${t('pickDosha')}</p><p class="btns">${KEYS.map(k => `<button class="btn ghost" data-d="${k}">${esc(DN(k))}</button>`).join('')}</p>
      <div id="ay"></div><div class="card small"><b>${esc(A.care[l])}</b></div>`);
    wireSrc();
    const pf = view.querySelector('#pf');
    if (pf) pf.addEventListener('submit', e => { e.preventDefault(); const r = { sel: [] };
      pf.querySelectorAll('input:checked').forEach(x => { r[x.name] = (r[x.name] || 0) + 1; r.sel.push(x.name + x.value); });
      pk[rec.name] = r; store.set('prakriti', pk); view.querySelector('#pres').innerHTML = `<b>${esc(prakText(r))}</b>`; Fx.play('bell'); });
    view.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { store.set('dosha', b.dataset.d); Fx.play('tick'); draw(b.dataset.d); }));
    draw(store.get('dosha', null) || chartDosha || kopaNow || 'vata');
  };


  // ---- v1.7: stotra library (the user's Sahasranāma-stotra-saṅgraha, three scripts) ----
  const STOTRA_OF = { su: 5, mo: 20, ve: 20, me: 2, ju: 3 };   // iṣṭa graha (jp 13.2) → the collection's stotra (prayoga)
  const stTitle = x => { const l = l0(), s = settings().script; return l === 'en' || s === 'iast' ? x.iast : l === 'bn' && s !== 'deva' ? x.bn : x.deva; };
  routes.stotra = async (n, mode) => {
    await boot(); const idx = await getJSON('stotra/index.json');
    if (!n) {
      const list = k => idx.filter(x => x.kind === k).map(x => `<a class="card win" href="#/stotra/${x.n}" style="display:block;text-decoration:none;color:inherit">
        <b>${esc(stTitle(x.title))}</b><br><span class="small muted">${esc(t('verses', { n: bnNum(x.verses) }))}</span></a>`).join('');
      page(t('stotra'), `<h2>${t('stotraSahasra')}</h2>${list('sahasra')}<h2>${t('stotraAshta')}</h2>${list('ashtottara')}`);
      return;
    }
    const S0 = await getJSON(`stotra/${pad(+n)}.json`), sc = settings().script, col = sc === 'bn' ? 1 : sc === 'iast' ? 2 : 0;
    const fs = store.get('stfs', 1.1), cnt = store.get('stcount', {});
    const vs = v => `<div class="verse" style="font-size:${fs}rem;white-space:pre-line">${esc(v[col] || v[0])}</div>`;
    const quiet = h => h && /विनियोग|न्यास|फलश्रुति|नामावलि/.test(h[0]);
    // short: only the dhyāna verse and the stotra itself (no viniyoga, nyāsa, phalaśruti, nāmāvalī, frame-dialogue)
    const short = mode === 'short', keep = x => !short || !x.h || (/ध्यान|स्तोत्र/.test(x.h[0]) && !/नामावलि|फलश्रुति/.test(x.h[0]));
    const body = S0.sections.filter(keep).map(x => {
      const h = x.h ? `<b>${esc(x.h[col] || x.h[0])}</b>` : '';
      const ph = x.h && /फलश्रुति/.test(x.h[0]) ? `<p class="small muted">${t('phalaNote')}</p>` : '';
      return quiet(x.h) ? `<details class="card"><summary>${h} <span class="small muted">(${bnNum(x.v.length)})</span></summary>${ph}${x.v.map(vs).join('')}</details>`
        : `<div class="card">${h}${x.v.map(vs).join('')}</div>`;
    }).join('');
    page(stTitle(S0.title), `<p class="btns small">${t('script')}: ${['deva', 'bn', 'iast'].map(k => `<button class="btn ghost small${k === sc ? ' on' : ''}" data-sc="${k}">${({ deva: 'देवनागरी', bn: 'বাংলা', iast: 'IAST' })[k]}</button>`).join('')}
        <button class="btn ghost small" data-fs="-1">A−</button><button class="btn ghost small" data-fs="1">A+</button></p>
      <p class="btns"><a class="btn small${short ? ' ghost' : ' on'}" href="#/stotra/${n}">${t('v18.s.readAll')}</a><a class="btn small${short ? ' on' : ' ghost'}" href="#/stotra/${n}/short">${t('v18.s.readShort')}</a>
        <a class="btn small ghost" href="https://www.youtube.com/results?search_query=${encodeURIComponent((S0.title.iast || (Array.isArray(S0.title) ? S0.title[2] : '')))}">YouTube</a></p>
      ${body}<p class="btns"><button class="btn" id="rd">${t('readDone')}</button></p><p class="small muted" id="rc">${cnt[n] ? t('readCount', { n: bnNum(cnt[n]) }) : ''}</p>`);
    view.querySelectorAll('[data-sc]').forEach(b => b.addEventListener('click', () => { store.set('settings', { ...settings(), script: b.dataset.sc }); routes.stotra(n, mode); }));
    view.querySelectorAll('[data-fs]').forEach(b => b.addEventListener('click', () => { store.set('stfs', Math.min(2, Math.max(0.8, fs + 0.1 * b.dataset.fs))); routes.stotra(n, mode); }));
    view.querySelector('#rd').addEventListener('click', () => { cnt[n] = (cnt[n] || 0) + 1; store.set('stcount', cnt); view.querySelector('#rc').textContent = t('readCount', { n: bnNum(cnt[n]) }); Fx.play('conch'); });
  };
  // first open: choose a language
  routes.lang = () => {
    title.textContent = 'Nitya Sadhana';
    view.innerHTML = `<div class="empty"><p><b>ভাষা বেছে নিন · भाषा चुनें · Choose a language</b></p>
      <div class="btns" style="flex-direction:column;align-items:stretch">${['bn', 'hi', 'en'].map(l => `<button class="btn" data-l="${l}">${LANG_NAME[l]}</button>`).join('')}</div></div>`;
    view.querySelectorAll('[data-l]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.l)));
  };
  function setLang(l, fromSettings) {
    const had = store.get('settings', null);
    store.set('lang', l);
    // the verse script follows the language, keeping any other setting
    store.set('settings', { ...(had || {}), script: defScript(), remind: settings().remind, sound: settings().sound });
    // notifications follow the language too
    const br = window.SadhanaAndroid;
    if (window.NOTIFY_SYNC) window.NOTIFY_SYNC();
    if (fromSettings) { route(); return; }
    location.hash = '#/'; route();
  }

  const back = document.getElementById('back'), home = document.getElementById('home');
  if (back) back.addEventListener('click', () => { if (history.length > 1) history.back(); else location.hash = '#/'; });
  if (home) home.addEventListener('click', () => { location.hash = active() ? '#/chakra' : '#/'; });
  for (const [id, to] of [['tprof', '#/profiles'], ['tlang', '#/lang'], ['tset', '#/more']]) { const b = document.getElementById(id); if (b) b.addEventListener('click', () => { location.hash = to; }); }
  // going back returns to the place you left: each history entry gets an index; on a backward step the saved scroll is restored
  const SCROLL = {}; let lastHash = location.hash, lastIdx = 0, seq = 0;
  function route() {
    SCROLL[lastHash] = window.scrollY;
    let st = history.state, goingBack = false;
    if (!st || typeof st.i !== 'number') { seq = Math.max(seq, lastIdx) + 1; try { history.replaceState({ i: seq }, ''); } catch (e) {} st = { i: seq }; }
    else goingBack = st.i < lastIdx;
    lastIdx = st.i; lastHash = location.hash;
    if (window.App && App.beforeRoute) App.beforeRoute();   // stop the previous screen's clocks and loops first
    if (!lang()) { if (back) back.hidden = true; if (home) home.hidden = true; return routes.lang(); }
    document.documentElement.lang = lang();
    const [r = '', ...args] = location.hash.replace(/^#\/?/, '').split('/');
    if (back) back.hidden = r === ''; if (home) home.hidden = r === '' || r === 'chakra';
    document.body.dataset.r = r;
    const fn = routes[r] || routes[''];
    const y = goingBack ? SCROLL[location.hash] : 0;
    Promise.resolve(fn(...args.map(x => x === undefined ? x : decodeURIComponent(x)))).then(() => { try { if (window.HELP) window.HELP(r, args); } catch (e) {} try { if (window.ADS) window.ADS(r, args, goingBack); } catch (e) {} if (y) { const want = location.hash; let n = 0; const go = () => { if (location.hash !== want) return; window.scrollTo(0, y); if (Math.abs(window.scrollY - y) > 4 && ++n < 12) setTimeout(go, 150); }; go(); } else if (!goingBack) window.scrollTo(0, 0); })
      .catch(err => { page(t('problem'), `<p>${t('error')}</p><p class="muted small">${esc(err.message)}</p>`); });
  }
  // tabs inside a screen replace the entry, so back leaves the screen instead of stepping through its tabs
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[data-rep]'); if (!a) return; e.preventDefault(); const h = a.getAttribute('href'); if (h !== location.hash) { history.replaceState({ i: lastIdx }, '', h); route(); } });
  window.addEventListener('hashchange', route);
  // v1.8: the new screens (screens18.js) use these
  window.App = { soft, routes, store, esc, lang, L, t, GN, bnNum, bnInt, pad, settings, todayKey, dayDiff, addDays, pkey, profiles, active, boot, getJSON,
    chartOf, jdNow, clock, hm12, srcHTML, page, wireSrc, srcBox, RN, NKN, VN, dateStr, localOf, l0, defScript, STOTRA_OF, route, get R() { return R; }, get I() { return I; }, get S() { return S; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', route); else setTimeout(route, 0);
})();
