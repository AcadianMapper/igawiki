"""Match details (venue, attendance, kick-off, quarters, team stats) and dates for the
2047-2050 competitions added by wc50.py and ext50.py.

Only writes match files for competitions dated 2047 or later, adds them to
data/match-index.json and data/match-dates.json, and sets the dates of the 2047-2050
friendlies, series and annual championships. Older files are not touched, so it is safe
to re-run. Run hist_agg.py afterwards to refresh the stadium and referee records.
"""
import json, random, datetime, os
from paths import P, comp

HERE = os.path.dirname(os.path.abspath(__file__))
D = datetime.date
def iso(d): return d.isoformat()

X = json.load(open(P('extra.json'))); XC = json.load(open(P('cross.json')))
W = json.load(open(P('data.json'))); HOME = json.load(open(P('d/home.json')))
TEAMS = W['teams'] + X['split']['teams']
CUR = {t['name']: t['cur'] for t in TEAMS}
FROM = 2047

# ---------- home grounds for the 2035 split members ----------
NEWH = {'Bonaire': ('Kralendijk', 3500), 'Sint Eustatius': ('Oranjestad', 1500), 'Saba': ('The Bottom', 1500),
        'Saint Helena': ('Jamestown', 2000), 'Ascension Island': ('Georgetown', 1500),
        'Tristan da Cunha': ('Edinburgh of the Seven Seas', 1500)}
for n, (city, cap) in NEWH.items():
    HOME.setdefault(n, dict(city=city, name=city + ' Sports Ground', cap=cap, second=city + ' Memorial Ground', cap2=1500))
json.dump(HOME, open(P('d/home.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

# ---------- game-detail model from wc38_venues.py (stadium tables, mkgame, run_wc, run_home) ----------
src = open(os.path.join(HERE, 'wc38_venues.py')).read()
src = src[src.index('# real host venues'):src.index("index={'refs'")]
G = dict(random=random, datetime=datetime, W=dict(teams=TEAMS), HOME=HOME)
exec(src, G)
G['RV']['Spain'] = [('Santiago Bernabéu', 'Madrid', 83000, 0), ('Spotify Camp Nou', 'Barcelona', 99000, 0),
                    ('Riyadh Air Metropolitano', 'Madrid', 70000, 0), ('Estadio de La Cartuja', 'Seville', 70000, 0),
                    ('Estadio Benito Villamarín', 'Seville', 60000, 0), ('San Mamés', 'Bilbao', 53000, 0),
                    ('Nou Mestalla', 'Valencia', 70000, 0), ('RCDE Stadium', 'Cornellà de Llobregat', 40000, 0),
                    ('Estadio de Gran Canaria', 'Las Palmas', 44000, 0), ('Estadio La Rosaleda', 'Málaga', 30000, 0),
                    ('Reale Arena', 'San Sebastián', 40000, 0), ('Estadio Nueva Romareda', 'Zaragoza', 43000, 0)]
G['TEMP']['Spain'] = 31
run_wc, run_home, mkgame, CBASE = G['run_wc'], G['run_home'], G['mkgame'], G['CBASE']

index = json.load(open(P('d/index.json')))
DATES = json.load(open(P('dates.json')))
def save(key, data, title, host=None):
    json.dump(data, open(comp(key), 'w'), ensure_ascii=False, separators=(',', ':'))
    index['comps'][key] = dict(title=title, host=host, n=len(data['g']), venues=len(data['v']))

# ---------- dates for friendlies, series and annual championships (as redate.py) ----------
by = {}
for f in X['friendlies']:
    if int(f[0][:4]) >= FROM: by.setdefault(f[0][:4], []).append(f)
for y, fs in by.items():
    r = random.Random('frd' + y); busy = set()
    for f in fs:
        for _ in range(40):
            d = D(int(y), 2, 1) + datetime.timedelta(days=r.randrange(0, 300))
            if (f[1], d) not in busy and (f[2], d) not in busy: break
        busy.add((f[1], d)); busy.add((f[2], d)); f[0] = iso(d)
X['friendlies'].sort(key=lambda f: f[0])
for fs in by.values(): fs.sort(key=lambda f: f[0])  # match files follow the dated order of the friendly list
for s in X['series']:
    if s['year'] < FROM: continue
    r = random.Random('srd%d-%d' % (s['year'], s['id']))
    d = D(s['year'], 1, 15) + datetime.timedelta(days=r.randrange(0, 120))
    for m in s['matches']:
        m['date'] = iso(d); d = d + datetime.timedelta(days=r.randrange(25, 110))
    if D.fromisoformat(s['matches'][-1]['date']).year != s['year']:
        for i, m in enumerate(s['matches']): m['date'] = iso(D(s['year'], 3 + i * 3 + r.randrange(0, 3), r.randrange(1, 28)))
for a in X['annual']:
    for e in a['editions']:
        if e['year'] < FROM: continue
        r = random.Random('and%d-%d' % (a['id'], e['year']))
        start = D(e['year'], 1, 3) + datetime.timedelta(days=r.randrange(0, 110)); gap = r.randrange(5, 13)
        per = max(1, len(a['teams']) // 2)
        for j, x in enumerate(e['res']): x[5] = iso(start + datetime.timedelta(days=gap * (j // per) + r.randrange(0, 3)))
json.dump(X, open(P('extra.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

# ---------- tournaments ----------
N = X['next50']
w = N['wc']; WD = run_wc('wc2050', 2050, w['host'], w['groups'], w['ko'], w['third'], w['teams'])
# the heat dispute: after the group stage no knockout match kicked off before 18:00
ngs = sum(len(g['res']) for g in w['groups']); rk = random.Random('heat2050')
for gm in WD['g'][ngs:]:
    if gm[3] < '18:00': gm[3] = rk.choice(['18:00', '20:30', '21:00']); gm[5] -= rk.randint(5, 8)
save('wc2050', WD, '2050 IGA World Cup', w['host'])
for c, cu in N['cups'].items():
    ms = [g for rd in cu['ko'] for g in rd['games']]
    pool = sorted(set(t for rd in cu['ko'] for g in rd['games'] for t in g[:2]))
    host = pool[random.Random('h48' + c).randrange(len(pool))]
    save('cup2048' + c, run_home('cup48' + c, ms, D(2048, 9, 1), 2, CBASE[c], (.35, .85), ko_ven=host, ko_from=0), '2048 %s' % c, host)
for c, q in N['qual'].items():
    ms = [r for g in q['groups'] for r in g['res']]
    save('qual2049' + c, run_home('q49' + c, ms, D(2049, 3, 1), 4, CBASE[c], (.3, .8)), '2049 %s qualifying' % c)
for r in X['regional']:
    if r['year'] < FROM: continue
    ms = [x for g in r['groups'] for x in g['res']]; ng = len(ms); kom = [x for rd in r['ko'] for x in rd['games']]
    host = r['teams'][random.Random('rh%d' % r['id']).randrange(len(r['teams']))]
    save('reg%d' % r['id'], run_home('reg%d' % r['id'], ms + kom, D(r['year'], 9, 1), 3, CBASE.get(r['confed'], 26), (.3, .8), ko_ven=host, ko_from=ng), '%s %d' % (r['name'], r['year']), host)
for e in XC['ic']:
    if e['year'] < FROM: continue
    ms = [g for rd in e['ko'] for g in rd['games']]
    save('ic%d' % e['year'], run_home('ic%d' % e['year'], ms, D(e['year'], 11, 6), 2, 26, (.4, .9), ko_ven=e['host'], ko_from=0), '%d Intercontinental Cup' % e['year'], e['host'])
for e in XC['gc']:
    if e['year'] < FROM: continue
    ms = [r for g in e['groups'] for r in g['res']] + [g for rd in e['ko'] for g in rd['games']]
    save('gc%d' % e['year'], run_home('gc%d' % e['year'], ms, D(e['year'], 6, 10), 3, 26, (.4, .9), ko_ven=e['host'], ko_from=0), '%d Global Challenge' % e['year'], e['host'])

# ---------- friendlies and series (as fs_past.py) ----------
def build(key, items):
    rng = random.Random(key); V = []; vm = {}; games = []
    for a, b, pa, pb, ot, date, vt, sec in items:
        k = (vt, sec)
        if k not in vm:
            h = HOME[vt]; V.append(dict(n=h['second'] if sec else h['name'], c=h['city'], cap=h['cap2'] if sec else h['cap'])); vm[k] = len(V) - 1
        vi = vm[k]
        games.append(mkgame(a, b, pa, pb, ot, vi, date, V[vi]['cap'], CBASE.get(CUR.get(vt, 'NAGC'), 26), rng, (.3, .85)))
    return dict(v=V, g=games)
names = sorted(CUR)
for y, L in sorted(by.items()):
    r = random.Random('frv' + y)
    save('fr' + y, build('fr' + y, [(f[1], f[2], f[3], f[4], f[5], f[0], f[1], r.random() < .15) for f in L]), y + ' international friendlies')
bs = {}
for s in X['series']:
    if s['year'] >= FROM: bs.setdefault(s['year'], []).append(s)
for y, L in sorted(bs.items()):
    r = random.Random('srv%d' % y); items = []
    for s in L:
        for m in s['matches']:
            h = m['host'] or r.choice([n for n in names if n not in (s['a'], s['b'])])
            items.append((s['a'], s['b'], m['pa'], m['pb'], m['ot'], m['date'], h, r.random() < .15))
    save('sr%d' % y, build('sr%d' % y, items), '%d friendly series' % y)

# ---------- match dates for the new tournament files (as redate_d.py) ----------
def seq(n, start, r, perday, gapchoices, restp=0.25):
    out = []; d = start; i = 0
    while i < n:
        k = min(n - i, r.choice(perday)); out += [d] * k; i += k
        d = d + datetime.timedelta(days=r.choice(gapchoices) + (r.randrange(1, 3) if r.random() < restp else 0))
    return out
for key, meta in index['comps'].items():
    if key.startswith(('fr', 'sr')): continue
    f = comp(key); d = json.load(open(f)); g = d['g']; n = len(g); r = random.Random('rd' + key)
    if not g or int(g[0][0][:4]) < FROM: continue
    if key == 'wc2050':
        # by matchday, so that no team plays twice on one day: three matchdays of six days
        # (two groups a day), then the knockout rounds with rest days between them
        st = D(2050, 6, 11); ds = []
        for gr in w['groups']:
            gi = ord(gr['name']) - 65; t = gr['teams']; pair = {}
            for md, ps in enumerate([((0, 1), (2, 3)), ((0, 2), (1, 3)), ((0, 3), (1, 2))]):
                for i, j in ps: pair[frozenset((t[i], t[j]))] = md
            for x in gr['res']: ds.append(st + datetime.timedelta(days=6 * pair[frozenset(x[:2])] + gi // 2))
        for rd, start, per in zip(w['ko'], [D(2050, 6, 30), D(2050, 7, 5), D(2050, 7, 10), D(2050, 7, 14), D(2050, 7, 19)], [4, 2, 2, 1, 1]):
            for i in range(len(rd['games'])): ds.append(start + datetime.timedelta(days=i // per))
        ds.append(D(2050, 7, 18))
    elif key.startswith('wc'):
        y = int(key[2:6]); grp = sum(len(gg['res']) for gg in w['groups']); rounds = [len(rd['games']) for rd in w['ko']]
        gd = seq(grp, D(y, 6, r.randrange(1, 15)), r, [2, 3, 3, 4, 4], [1, 1, 2])
        last = gd[-1] + datetime.timedelta(days=r.randrange(2, 5)); kd = []
        for q in rounds:
            days = seq(q, last, r, [1, 2, 2, 3], [1, 1, 2, 2], 0.0) if q > 1 else [last]
            kd += days; last = days[-1] + datetime.timedelta(days=r.randrange(3, 6))
        kd.append(kd[-1] - datetime.timedelta(days=1)); ds = gd + kd
    elif key.startswith('qual'):
        y = int(key[4:8]); w0 = D(y, 2, r.randrange(1, 20)); ds = []
        for i in range(n): ds.append(w0 + datetime.timedelta(days=(i * 6 // n) * r.randrange(38, 50) + r.randrange(0, 6)))
        ds.sort()
    elif key.startswith('cup'):
        y = int(key[3:7]); ds = seq(n, D(y, 8, 10) + datetime.timedelta(days=r.randrange(0, 60)), r, [1, 2, 2, 3], [2, 3, 4, 5, 7])
    elif key.startswith('reg'):
        y = int(meta['title'].split()[-1]); ds = seq(n, D(y, 4, 1) + datetime.timedelta(days=r.randrange(0, 170)), r, [1, 2, 3], [2, 3, 4, 6])
    elif key.startswith(('ic', 'gc')):
        y = int(key[2:6]); ds = seq(n, D(y, 6, 1) + datetime.timedelta(days=r.randrange(0, 120)), r, [1, 2, 2, 3], [2, 3, 4, 5])
    else: continue
    ds = [iso(x) for x in ds]; assert len(ds) == n, (key, len(ds), n)
    for gm, dt in zip(g, ds): gm[0] = dt
    DATES[key] = ds
    json.dump(d, open(f, 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(index, open(P('d/index.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(DATES, open(P('dates.json'), 'w'), separators=(',', ':'))
print('comps', len(index['comps']), 'dated', len(DATES))
