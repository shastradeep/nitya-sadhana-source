// Devanagari -> Bengali script / IAST (from Kundali Pathan). Verse text is stored once, in Devanagari.
const Translit = (() => {
  const BN_FIX = { 'व': 'ব', 'ळ': 'ল', 'ऴ': 'ল', 'ऩ': 'ন', 'ऱ': 'র', 'ॐ': 'ওঁ' };
  function toBengali(s) {
    let out = '';
    for (const ch of s) {
      const c = ch.codePointAt(0);
      if (BN_FIX[ch]) out += BN_FIX[ch];
      else if (c === 0x0964 || c === 0x0965) out += ch;          // । ॥ shared
      else if (c >= 0x0900 && c <= 0x097F) out += String.fromCodePoint(c + 0x80);
      else out += ch;
    }
    return out;
  }

  const V = { 'अ':'a','आ':'ā','इ':'i','ई':'ī','उ':'u','ऊ':'ū','ऋ':'ṛ','ॠ':'ṝ','ऌ':'ḷ','ॡ':'ḹ',
              'ए':'e','ऐ':'ai','ओ':'o','औ':'au' };
  const M = { 'ा':'ā','ि':'i','ी':'ī','ु':'u','ू':'ū','ृ':'ṛ','ॄ':'ṝ','ॢ':'ḷ','ॣ':'ḹ',
              'े':'e','ै':'ai','ो':'o','ौ':'au' };
  const C = { 'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'ṅ','च':'c','छ':'ch','ज':'j','झ':'jh','ञ':'ñ',
              'ट':'ṭ','ठ':'ṭh','ड':'ḍ','ढ':'ḍh','ण':'ṇ','त':'t','थ':'th','द':'d','ध':'dh','न':'n',
              'प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','ळ':'ḻ','व':'v',
              'श':'ś','ष':'ṣ','स':'s','ह':'h' };
  const O = { 'ं':'ṃ','ः':'ḥ','ँ':'m̐','ऽ':'’','।':'|','॥':'||','ॐ':'oṃ' };
  function toIAST(s) {
    let out = '';
    const a = [...s];
    for (let i = 0; i < a.length; i++) {
      const ch = a[i];
      if (C[ch]) {
        out += C[ch];
        const nx = a[i + 1] === '़' ? a[++i + 1] : a[i + 1];
        if (nx === '्') i++;
        else if (M[nx]) { out += M[nx]; i++; }
        else out += 'a';
      } else if (V[ch]) out += V[ch];
      else if (O[ch] !== undefined) out += O[ch];
      else if (ch >= '०' && ch <= '९') out += String.fromCharCode(ch.charCodeAt(0) - 0x0966 + 48);
      else if (ch !== '़') out += ch;
    }
    return out;
  }

  function render(s, script) {
    // Bengali: य after a vowel (or a consonant's own a) is written য় — শিবায়, চন্দ্রায়; it stays য at a word's start,
    // after হসন্ত (য-ফলা, সূর্য) and after ং/ঃ (সংযম)
    const r = script === 'bn' ? toBengali(s).replace(/(?<=[\u0985-\u09B9\u09BE-\u09CC\u09D7])য(?!\u09BC)/g, 'য\u09BC')
      // ত্ before a consonant it does not join with (ত্স, ত্প, ত্ক …) or at a word's end is written ৎ — উৎসব, জগৎ
      .replace(/ত\u09CD(?=[\u0995-\u09B9](?<![তথনমযরলব])|$|[^\u0980-\u09FF])/g, 'ৎ') : script === 'iast' ? toIAST(s) : s;
    return r.replace(/ (?=[।॥|])/g, ' ');   // keep the daṇḍa on its line
  }
  return { toBengali, toIAST, render };
})();

if (typeof module !== "undefined") module.exports = Translit;
