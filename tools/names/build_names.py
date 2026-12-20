# Build www/data/names.json: Sanskrit personal names by first syllable (the avakahaḍā table) and gender, with meanings,
# from Śabdakalpadruma (SKD) and Vācaspatyam (VCP), Cologne Digital Sanskrit Dictionaries (csl-orig, CC BY-SA 4.0).
# A headword is taken when a dictionary gives it masculine (boys) or feminine (girls) gender and one of its first
# glosses names a deity, a sacred river, a lotus or flower, gold or a jewel, light, wisdom, fame, joy, valour or
# a sage — and none of its first glosses is unwelcome. Usage: python3 build_names.py <dir with skd.txt vcp.txt> <out> [mw_names.json]
import re, sys, json
src, out = sys.argv[1], sys.argv[2]
def entries(f):
    t = open(f, encoding='utf8').read()
    return re.findall(r'<L>[^\n]*<k1>([^<\n]+)<k2>[^\n]*\n(.*?)<LEND>', t, re.S)
def strip_paren(s):
    out, d = [], 0
    for ch in s:
        if ch in '([': d += 1
        elif ch in ')]': d = max(0, d - 1)
        elif d == 0: out.append(ch)
    return ''.join(out)
# meaning classes: stem regex on SLP1 → label key
GOOD = [
 (r'^(vizR|nArAyaR|janArdan|kezav|keSav|mADav|gopAl|vAsudev|hfzIkeS|puruzottam)', 'vishnu'), (r'^kfzR[aAe]', 'krishna'), (r'^rAm[aAe]', 'rama'),
 (r'^(Siv|mahAdev|Sambh|SaMkar|Sankar|SaNkar|maheSvar|rudr)', 'shiva'), (r'^(sUry|Aditya|BAskar|savit|divAkar|raviH|rav[Ae])', 'surya'),
 (r'^(candr|SaS[iI]|som[aAe]|indu|niSAkar|sudhAMS|sudhAkar)', 'chandra'), (r'^(indr|Sakr|purandar|devarAj)', 'indra'), (r'^(brahm[aA]|viDAt|pitAmah)', 'brahma'),
 (r'^(gaReS|gaRap|vinAyak|vignar|heramb)', 'ganesha'), (r'^(kArtikey|kArttikey|skand|zaqAnan|kumAr)', 'kumara'), (r'^(agn|vahn|pAvak)', 'agni'),
 (r'^(lakzm|SrIH|SriyAm|SriyaH|kamalA|padmA|ramA)', 'lakshmi'), (r'^(pArvat|um[AA]|gOr|durg|BavAn|caRq|ambik|aparR)', 'parvati'), (r'^(sarasvat|vAg|vAR[IyY]|SArad|BAratI)', 'sarasvati'),
 (r'^(gaNg|BAgIraT|jAhnav|yamun|narmad|godAvar|kAver)', 'river'), (r'^nad[IyA]', 'river'),
 (r'^(padm|kamal|aravind|utpal|kumud|paNkaj|sarasij|nalin|puRqarIk|indIvar|rAjIv)', 'lotus'), (r'^(puzp|kusum|mAl[aA]t|mallik|jAt[IyA]|yUT|campak|ketak)', 'flower'),
 (r'^(suvarR|kanak|hem[an]|kAYcan|hiraRy|svarR)', 'gold'), (r'^(ratn|maR[iO]|muktA|vajr|hIrak|mARiky|padmarAg)', 'jewel'),
 (r'^(kAnt|SoB|dIpt|jyot|prakAS|praB|tej|dyut|raSm|kiraR|cand?rik|jyotsn|Aloka)', 'light'), (r'^(buD|jYAn|vidy|prajY|meD|DI[HmS]|mat[iO])', 'wisdom'),
 (r'^(kIrt|yaS|KyAt|praSas)', 'fame'), (r'^(Anand|harz|sOKy|suK[aA]|mud|pramod|prIt)', 'joy'), (r'^(SUr|vIr|parAkram|vikram)', 'valour'),
 (r'^(mun|fz[iI]|tapasv|yog[Iin])', 'sage'), (r'^(Darm|saty|puRy|SuB|maNgal|kalyAR|SAnt|SAnti|kzam)', 'virtue'), (r'^(samudr|sAgar|jalaD)', 'ocean'),
 (r'^(himAlay|himavat|parvat|Sail|aDri)', 'mountain'), (r'^(pfTiv|BUm|DarRI|DaraR|vasuD|vasunD)', 'earth'), (r'^(vAyu|pavan|anil|mArut)', 'wind'),
 (r'^(sUrya?kiraR|udaya|uzas|prAtaH)', 'dawn'), (r'^(siMh|kesar)', 'lion'), (r'^(haMs)', 'swan'), (r'^(nakzatr|tArak|tAr[AA])', 'star')]
BAD = re.compile(r'^(mftyu|maraR|rog|vyAD|pAp|Satr|viz[aA]|Bay|duHK|Sok|vezy|veSy|cOr|kroD|rAkzas|asur|dEty|dAnav|piSAc|pret|dAs|nIc|kzudr|yon|liNg|kAmuk|madya|surA|mAMs|Svan|kukkur|SfgAl|gfDr|kAk|uzwr|Kar[aA]|ganDa|vfkzaviSez|kIwaviSez|rogaviSez|naraka|yam[aA]|kali|nirf|vAm|vrIqA|kuts|nind|hiMs|vaD|ghAt|GAt|SUdr|caRqAl|mleC|vrAty|vfkz|latA|OzaD|SAk|tfR|Pal[aAe]|bIj|vIj|mudg|DAny|kIw|matsy|pakz|mfg|sarp|nAg[aA]|vAnar|graha|mAr[IAy]|jvar|kuzW|Sus|nASak|harI?taky|kulaw|asat|svEr|pAMS|DUrt|cap[aA]l|Sav|pret|rakt|asTi|vasA|ari$)')
NOHEAD = {'ola', 'gARagAri', 'gANgezWI', 'ola', 'gARagAri', 'gANgezWI', 'aDIrA', 'avedi', 'ajavasti', 'anna', 'atnu', 'avyaTiza', 'aRuBA', 'aSani', 'aNgati', 'arha', 'aGnya', 'avi', 'kAmAri', 'arjjunI', 'kAhali', 'mAkanda', 'pAdapASa', 'pAMSucandana', 'pARqavABIla', 'BAri', 'pATis', 'pAwala', 'pAdacArin', 'rAjatimiSa', 'admani', 'avaskanda', 'avaravrata', 'ajadaRqI', 'amAvasI', 'avarA', 'apUrvvapati', 'adrikIlA', 'kAzAyin', 'kASyapin', 'kAWeraRi', 'kARqapawa', 'kARqavAriRI', 'kARqaRI', 'mAWara', 'pAtilI', 'pAwalA', 'pAMSulA', 'pARqulomaSA', 'gopAnasI', 'gocCAla', 'goSfNga', 'gosarga', 'gomanda', 'goBft', 'BAkUwa', 'BAvavftta', 'BAkoza', 'BAtu', 'BAnemi', 'rAjanya', 'aNkati', 'aYjizWa', 'pAru', 'pATa', 'pAcala', 'pAcaka', 'pAcana', 'sAnasi', 'kAciGa', 'kArpawa', 'pArSva', 'pARivAda', 'rAkA', 'mAlikA', 'rAmA', 'golA', 'mAheya', 'mArI', 'mArjja', 'lANgalikI', 'kAkamAcI', 'mArjAraganDA', 'cUrRaSAkANka', 'kAlakft', 'kAmIla', 'kAmpilla'}
def glosses(body, dic):
    b = body.replace('\n', ' ')
    b = b.split('¦', 1)[1] if '¦' in b else b
    m = re.match(r'\s*,?\s*(puM|strI|klI|tri|pu0|strI0|na0|tri0|avya[0]?)[,.\s]', b)
    g = m.group(1) if m else None
    rest = strip_paren(b[m.end():] if m else b)
    rest = re.split(r'\biti\b|\.\.|“', rest)[0]
    if dic == 'vcp': toks = [x.strip() for x in re.split(r'[.,;]|\d+', rest)]
    else: toks = [x.strip() for x in rest.split('.')]
    toks = [x for x in toks if x and ' ' not in x and len(x) < 24][:4]
    return g, toks
VOW = 'aAiIuUfFxXeEoO'
def ok_head(k):
    return 2 <= sum(1 for c in k if c in VOW) <= 5 and re.fullmatch(r"[a-zA-Z]+", k) and not re.search(r'[Hx]', k[:-1])
cand = {}
for dic in ('skd', 'vcp'):
    for k, body in entries(f'{src}/{dic}.txt'):
        k0 = k
        g, toks = glosses(body, dic)
        if g in ('puM', 'pu0'): gen = 'm'
        elif g in ('strI', 'strI0'): gen = 'f'
        else: continue
        if dic == 'skd' and k.endswith('H'): k = k[:-1]
        if not ok_head(k) or k in NOHEAD: continue
        if any(BAD.match(t) or re.search(r'svanAm|mUlaviSez|kandaviSez|SAkaviSez|sUraR|vfkzaviSez', t) for t in toks[:3]): continue
        toks = [t for t in toks if len(t) > 2 and 'NIz' not in t and not re.search(r'ity|iti$|amaraH$|^ca$', t)]
        cls = []
        for t in toks[:3]:
            for rx, lab in GOOD:
                m = re.match(rx, t)
                # the gloss must be the word itself with a case ending, not a compound built on it (padmabIja…)
                if m and len(t) - m.end() <= 5 and lab not in cls: cls.append(lab)
        if not cls: continue
        if len(k) > 10 or re.search(r'kAka|tuRq|pez|meS|Bid|Bit|pASa|muRq|kaRW|mUrd|ari$|^kAl|hara$|Sava|ajA$', k): continue
        key = (k, gen); c = cand.setdefault(key, {'k': k, 'g': gen, 'cls': [], 'gl': [], 'src': []})
        for x in cls:
            if x not in c['cls']: c['cls'].append(x)
        for t in toks[:3]:
            if t not in c['gl'] and len(c['gl']) < 3: c['gl'].append(t)
        if dic not in c['src']: c['src'].append(dic)
# optional: names taken from Monier-Williams by mw_names.py (meanings and glosses from MW only)
if len(sys.argv) > 3:
    for x in json.load(open(sys.argv[3], encoding='utf8')):
        k = x['k']
        if not ok_head(k) or k in NOHEAD or len(k) > 10 or re.search(r'kAka|tuRq|pez|meS|Bid|Bit|pASa|muRq|kaRW|mUrd|ari$|^kAl|hara$|Sava|ajA$|kzapaR|sTARu|ardan', k): continue
        c = cand.setdefault((k, x['g']), {'k': k, 'g': x['g'], 'cls': [], 'gl': [], 'src': []})
        for y in x['cls']:
            if y not in c['cls']: c['cls'].append(y)
        for t in x['gl']:
            if t not in c['gl'] and len(c['gl']) < 3: c['gl'].append(t)
        if 'mw' not in c['src']: c['src'].append('mw')
    print('with MW', len(cand))
NAT = {'gold', 'jewel', 'ocean', 'mountain', 'earth', 'lion', 'wind', 'star', 'swan', 'flower', 'lotus', 'river', 'dawn'}
cand = {kk: c for kk, c in cand.items() if not (set(c['cls']) <= NAT and len(c['src']) < 2)}
print('candidates', len(cand))
# the avakahaḍā syllables in SLP1
AKS = 'cU ce co lA|lI lU le lo|a i u e|o vA vI vU|ve vo kA kI|kU Ga Na Ca|ke ko hA hI|hU he ho qA|qI qU qe qo|mA mI mU me|mo wA wI wU|we wo pA pI|pU za Ra Wa|pe po rA rI|rU re ro tA|tI tU te to|nA nI nU ne|no yA yI yU|ye yo BA BI|BU DA PA QA|Be Bo jA jI|KI KU Ke Ko|gA gI gU ge|go sA sI sU|se so dA dI|dU Ta Ja Ya|de do cA cI'
CONS = set('kKgGNcCjJYwWqQRtTdDnpPbBmyrlvSzsh')
def starts(k, syl):
    if syl in ('a', 'i', 'u', 'e', 'o'): return k[0] == syl
    c, v = syl[0], syl[1]
    if not k.startswith(c): return False
    rest = k[1:]
    return rest[:1] == v and (v != 'a' or True)
out_d = {}
for nak, grp in enumerate(AKS.split('|')):
    for syl in grp.split():
        for gen in 'mf':
            L = [c for c in cand.values() if c['g'] == gen and starts(c['k'], syl)]
            dei = {'vishnu', 'krishna', 'rama', 'shiva', 'surya', 'chandra', 'indra', 'brahma', 'ganesha', 'kumara', 'agni', 'lakshmi', 'parvati', 'sarasvati'}
            L.sort(key=lambda c: (-(len(c['src']) * 2 + len(c['cls']) + (3 if dei & set(c['cls']) else 0)), len(c['k']), c['k']))
            out_d.setdefault(syl, {})[gen] = [[c['k'], c['cls'], c['gl'], c['src']] for c in L[:150]]
# every name, by its first letter, for browsing beyond the birth syllable
ALL = {}
for c in sorted(cand.values(), key=lambda c: c['k']):
    ALL.setdefault(c['k'][0], {'m': [], 'f': []})[c['g']].append([c['k'], c['cls'][:2], c['src']])
print('all names', sum(len(v['m']) + len(v['f']) for v in ALL.values()))
json.dump({'license': 'Derived from Śabdakalpadruma, Vācaspatyam and Monier-Williams, Cologne Digital Sanskrit Dictionaries (csl-orig), CC BY-SA 4.0', 'names': out_d, 'all': ALL}, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))
tot = sum(len(v[g]) for v in out_d.values() for g in v)
print('names', tot, 'empty syllables', [s for s, v in out_d.items() if not v['m'] and not v['f']])
