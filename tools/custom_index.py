"""Rebuild data/custom/index.json from the competition files in data/custom/.

Publish a competition: on the site, open it and choose Export, put the downloaded
.json file in data/custom/, then run `python3 tools/custom_index.py` from the repo root.
Safe to re-run; it only reads the competition files and rewrites the index."""
import json, os, re

D = os.path.join(os.path.dirname(__file__), '..', 'data', 'custom')
out = []
for f in sorted(os.listdir(D)):
    if not f.endswith('.json') or f == 'index.json':
        continue
    d = json.load(open(os.path.join(D, f), encoding='utf-8'))
    c = d['competitions'][0] if isinstance(d, dict) and 'competitions' in d else d
    cid = re.sub(r'[^a-z0-9]', '', f[:-5].lower())[:24] or 'comp'
    R = c.get('res', {})
    ch = R.get('champ')
    t = c['teams'][ch] if isinstance(ch, int) and 0 <= ch < len(c['teams']) else None
    out.append({'id': cid, 'file': f, 'name': c.get('name', ''), 'type': c.get('type', ''),
                'year': c.get('year'), 'teams': len(c.get('teams', [])),
                'champ': (t or {}).get('n', '')})
ids = [x['id'] for x in out]
assert len(ids) == len(set(ids)), 'two files give the same id; rename one'
json.dump({'note': 'Published user-created competitions, built by tools/custom_index.py', 'competitions': out},
          open(os.path.join(D, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'competitions listed')
