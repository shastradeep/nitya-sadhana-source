# Personal names straight from Monier-Williams (csl-orig, CC BY-SA 4.0): every headword MW gives as "N. of" a person,
# deity or sage in the masculine or feminine, with the deities and qualities MW names for it. Our own selection; nothing
# else is read. Usage: python3 mw_names.py <mw.txt> <out.json>
import re, sys, json
mwf, outf = sys.argv[1:3]
IA = [('ai', 'E'), ('au', 'O'), ('kh', 'K'), ('gh', 'G'), ('ch', 'C'), ('jh', 'J'), ('ṭh', 'W'), ('ḍh', 'Q'), ('th', 'T'), ('dh', 'D'), ('ph', 'P'), ('bh', 'B'),
      ('ā', 'A'), ('ī', 'I'), ('ū', 'U'), ('ṛ', 'f'), ('ṝ', 'F'), ('ḷ', 'x'), ('ṃ', 'M'), ('ṁ', 'M'), ('ḥ', 'H'), ('ṅ', 'N'), ('ñ', 'Y'), ('ṭ', 'w'), ('ḍ', 'q'), ('ṇ', 'R'), ('ś', 'S'), ('ṣ', 'z')]
def slp(s):
    s = s.lower()
    for a, b in IA: s = s.replace(a, b)
    return s if re.fullmatch(r'[a-zA-Z]+', s) else None
def stems(s, g):
    out = [s, s[:-1]] if s.endswith('H') else [s]
    if g == 'm':
        if s.endswith('An'): out += [s[:-2] + 'at', s[:-2] + 'an', s[:-1]]
        if s.endswith('I'): out += [s[:-1] + 'in']
        if s.endswith('A'): out += [s[:-1] + 'f', s[:-1] + 'an']
    return out
MW, cur = {}, ''
for k1, body in re.findall(r'<L>[^\n]*<k1>([^<\n]+)<k2>[^\n]*\n(.*?)<LEND>', open(mwf, encoding='utf8').read(), re.S):
    m = re.search(r'<info lex="([^"]+)"', body)
    if m and m.group(1) != 'inh': cur = m.group(1)          # sense lines marked "inh" inherit the gender of the entry above
    MW.setdefault(k1, []).append((cur, re.sub(r'<(?!s1|/s1)[^>]+>', '', body.replace('\n', ' '))))
DEI = {'Śiva': 'shiva', 'Viṣṇu': 'vishnu', 'Kṛṣṇa': 'krishna', 'Rāma': 'rama', 'Sūrya': 'surya', 'Indra': 'indra', 'Brahmā': 'brahma', 'Gaṇeśa': 'ganesha',
       'Skanda': 'kumara', 'Kārttikeya': 'kumara', 'Agni': 'agni', 'Lakṣmī': 'lakshmi', 'Pārvatī': 'parvati', 'Durgā': 'parvati', 'Umā': 'parvati', 'Sarasvatī': 'sarasvati', 'Ṛṣi': 'sage', 'Muni': 'sage'}
ENG = [(r'\bsun\b', 'surya'), (r'\bmoon\b', 'chandra'), (r'\blotus', 'lotus'), (r'\bflower', 'flower'), (r'\bgold', 'gold'), (r'\b(jewel|gem|pearl)', 'jewel'),
       (r'\b(light|radiant|luminous|brilliant|splendour|splendid)', 'light'), (r'\b(wise|wisdom|intelligen|learned)', 'wisdom'), (r'\b(fame|famous|glorious|celebrated)', 'fame'),
       (r'\b(joy|delight|happiness|bliss)', 'joy'), (r'\b(hero|brave|valour|valiant)', 'valour'), (r'\b(virtue|auspicious|righteous|truth|holy)', 'virtue'),
       (r'\briver', 'river'), (r'\b(ocean|sea)\b', 'ocean'), (r'\bmountain', 'mountain'), (r'\bearth\b', 'earth'), (r'\bwind\b', 'wind'), (r'\bdawn\b', 'dawn'), (r'\blion\b', 'lion'), (r'\bswan\b', 'swan'), (r'\bstar\b', 'star')]
BAD = re.compile(r'Asura|Rākṣasa|Dānava|Daitya|demon|\bdeath|disease|poison|thief|enemy|serpent|Piśāca|Preta|harlot|\bsin\b')
DEIC = set(DEI.values()) - {'sage'}
out, seen, miss = [], set(), 0
for k in MW:
    if not re.fullmatch(r'[a-zA-Z]+', k) or len(k) < 3 or len(k) > 12: continue
    for g in 'mf':
        lines = [b for gg, b in MW[k] if g in gg.split(':') and 'N. of' in b]
        if not lines: continue
        segs = [x.split('N. of', 1)[1][:120] for x in lines]
        good = [x for x in segs if not BAD.search(x)]
        if not good: miss += 1; continue
        cls, gl = [], []
        for x in good:
            for d in re.findall(r'<s1>([^<]+)</s1>', x):
                c = DEI.get(d)
                if c and c not in cls: cls.append(c); gl.append(slp(d))
        plain = re.sub(r'<[^>]+>', ' ', ' '.join(good))
        for rx, c in ENG:
            if re.search(rx, plain) and c not in cls: cls.append(c)
        # a person (king, sage, son or daughter of…) counts as a name even without a deity
        if not cls and re.search(r'\b(king|prince|princess|sage|Ṛṣi|son of|daughter of|wife of|teacher|poet|disciple|Muni)\b', plain): cls.append('person')
        if not cls or re.search(r'\b(place|town|country|district|people|tribe|plant|metre|hell)\b', good[0][:40]): continue
        if (k, g) not in seen: seen.add((k, g)); out.append({'k': k, 'g': g, 'cls': cls[:3], 'gl': [x for x in gl if x][:3]})
json.dump(out, open(outf, 'w'), ensure_ascii=False)
print('MW names', len(out), 'dropped (unwelcome sense)', miss)
