# Splits the user's Sahasranāma-stotra-saṅgraha (three scripts) into www/stotra/NN.json and an index.
# Input: a JSON made from the .docx (pandoc → lines → Devanagari/Bengali/IAST triples), see research notes.
import json, sys, os
src, out = sys.argv[1], sys.argv[2]
S = json.load(open(src)); os.makedirs(out, exist_ok=True)
idx = []
for s in S:
    n = s['n']; nv = sum(len(x['v']) for x in s['sections'])
    kind = 'ashtottara' if 'ष्टोत्तरशत' in s['title']['deva'] else 'sahasra'
    idx.append({'n': n, 'title': s['title'], 'kind': kind, 'verses': nv})
    json.dump(s, open(os.path.join(out, f'{n:02d}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(idx, open(os.path.join(out, 'index.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(idx))
