#!/usr/bin/env python3
"""Bṛhaddaivajñarañjana (Rāmadīna, vi.saṃ. 1954) — the mūla of one prakaraṇa, nothing else.

  python3 -I tools/bdr_mula.py <units.json> <parser-chapter> <prakarana>  >> writes tools/src/bdr.json

units.json comes from splitting the docx (mūla / Hindi 'Śrīdharī' / Bengali per verse). Only the verse lines of the
mūla are kept: section headings ('अथ …', 'श्रीपतिः—'), footnote numbers and footnotes are dropped. The 1984
Motilal edition's Hindi commentary and the Bengali translation of it stay out of the repo (copyright rule)."""
import json, os, re, sys

src, pch, prak = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src', 'bdr.json')
out = json.load(open(out_path, encoding='utf-8')) if os.path.exists(out_path) else {
    'book': {'title': {'sa': 'बृहद्दैवज्ञरञ्जनम्', 'bn': 'বৃহদ্দৈবজ্ঞরঞ্জন'}, 'author': 'रामदीनः',
             'date': 'वि. सं. १९५४ (१८९७ ई.)', 'kind': 'compilation'}, 'verses': {}}
for u in json.load(open(src, encoding='utf-8'))['units']:
    if u['ch'] != pch:
        continue
    m = u['mula'].split('पादटिप्पणी')[0]
    keep = []
    for line in m.split('\n'):
        s = line.strip()
        if not s or s.startswith('अथ ') or re.fullmatch(r'[ऀ-ॿ ()]+[—–-]\s*', s) or s.endswith('—'):
            continue
        s = re.sub(r'(^|\s)[१२३४५६७८९]+(?=[अ-ह])', r'\1', s)   # footnote number glued to a word
        keep.append(s)
    text = '\n'.join(keep)
    if '॥' not in text:
        continue
    out['verses'][f'bdr.{prak}.{u["n"]:02d}'] = {'deva': text, 'to': u['n2'], 'head': u['head']}
json.dump(out, open(out_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out['verses']), 'verses in', out_path)
