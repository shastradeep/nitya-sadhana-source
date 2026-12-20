// Offline birthplace search over data/places.tsv (GeoNames, CC BY 4.0 — see tools/build_places.js).
// Works with English spelling ("Howrah", "Medinipur") and Bengali script ("হাওড়া", "মেদিনীপুর"):
// both are reduced to a consonant skeleton so that differing spellings meet.
(function (root) {
  let rows = null, tzs = [];
  const BN = { 'ক': 'k', 'খ': 'k', 'গ': 'g', 'ঘ': 'g', 'ঙ': 'n', 'চ': 'c', 'ছ': 'c', 'জ': 'j', 'ঝ': 'j', 'ঞ': 'n',
    'ট': 't', 'ঠ': 't', 'ড': 'd', 'ঢ': 'd', 'ণ': 'n', 'ত': 't', 'থ': 't', 'দ': 'd', 'ধ': 'd', 'ন': 'n', 'প': 'p', 'ফ': 'p',
    'ব': 'b', 'ভ': 'b', 'ম': 'm', 'য': 'j', 'র': 'r', 'ল': 'l', 'শ': 's', 'ষ': 's', 'স': 's', 'ড়': 'r', 'ঢ়': 'r', 'ৎ': 't', 'ং': 'n', 'ঁ': 'n',
    'ড়': 'r', 'ঢ়': 'r' };
  const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const finish = k => k.replace(/(.)\1+/g, '$1').replace(/ng/g, 'n');
  function skel(s) {
    if (/[ঀ-৿]/.test(s)) {
      let k = ''; const t = s.normalize('NFC').replace(/\u09cd\u09af/g, '')   // ya-phalā is not pronounced as j
        .replace(/[\u09a1\u09a2]\u09bc|[\u09dc\u09dd]/g, '\u09b0').replace(/\u09af\u09bc|\u09df/g, '');   // ড় ঢ় -> র, য় -> vowel
      for (const ch of t) if (BN[ch]) k += BN[ch];
      return finish(k);
    }
    return finish(fold(s).replace(/[^a-z]/g, '').replace(/ch/g, 'C').replace(/c/g, 'k').replace(/C/g, 'c')
      .replace(/ph|f/g, 'p').replace(/bh|v|w/g, 'b').replace(/z/g, 'j').replace(/q/g, 'k').replace(/x/g, 'ks')
      .replace(/[haeiouy]/g, ''));
  }
  async function load(fetchText) {
    if (rows) return;
    const lines = (await fetchText('data/places.tsv')).split('\n');
    tzs = lines[0].split('\t')[1].split('|');
    rows = [];
    for (const l of lines) {
      if (!l || l[0] === '#') continue;
      const [name, cc, state, lat, lon, tz, pop] = l.split('\t');
      rows.push({ name, cc, state, lat: +lat, lon: +lon, tz: tzs[+tz], pop: +pop, f: fold(name), k: skel(name) });
    }
  }
  function search(q, extra = [], limit = 25) {
    q = q.trim(); if (!q) return [];
    const fq = fold(q), kq = skel(q), bengali = /[ঀ-৿]/.test(q);
    const all = [...extra.map(p => ({ ...p, mine: true, f: fold(p.name), k: skel(p.name) })), ...(rows || [])];
    const hits = [];
    for (const r of all) {
      let s = 0;
      if (r.mine && (r.f.includes(fq) || (kq && r.k.startsWith(kq)))) s = 5;
      else if (!bengali && r.f === fq) s = 4;
      else if (!bengali && r.f.startsWith(fq)) s = 3;
      else if (kq.length >= 2 && r.k === kq) s = 2.5;
      else if (kq.length >= 2 && r.k.startsWith(kq)) s = 2;
      else if (!bengali && fq.length >= 3 && r.f.includes(fq)) s = 1;
      if (s && bengali && (r.cc === 'IN' || r.cc === 'BD')) s += 0.5;   // Bengali spelling: prefer India/Bangladesh
      if (s) hits.push([s, r]);
    }
    hits.sort((a, b) => b[0] - a[0] || b[1].pop - a[1].pop);
    return hits.slice(0, limit).map(h => h[1]);
  }
  const Places = { load, search, skel };
  root.Places = Places;
  if (typeof module !== 'undefined') module.exports = Places;
})(typeof window !== 'undefined' ? window : globalThis);
