"""Territorial championships: tournaments between a nation and its territories (Dec 2026).

Writes data/territorial.json (competitions, editions, results with dates) and one match file per
edition in data/matches/territorial/ter<id>_<year>.json (venue, attendance, quarters, team stats),
and adds those files to data/match-index.json. Ratings come from tools/ratings_by_year.json, the
year-end ratings of the Elo replay in js/matches.js. Territorial championship matches are not rated
(js/matches.js skips them), so they do not change any other page.

Deterministic and safe to re-run: it only rewrites its own files and its own index entries.
Run hist_agg.py afterwards to refresh the stadium and referee records.
"""
import json, math, random, datetime, os
from paths import P, comp, DATA

HERE = os.path.dirname(os.path.abspath(__file__))
RAT = json.load(open(os.path.join(HERE, 'ratings_by_year.json')))['r']
X = json.load(open(P('extra.json'))); W = json.load(open(P('data.json')))
HOME = json.load(open(P('d/home.json')))
TEAMS = W['teams'] + X['split']['teams']

# first and last year each team has results (split members play from 2039, the old federations to 2038)
SPAN = json.load(open(os.path.join(HERE, 'ratings_by_year.json')))['span']

# ---------- game-detail model from wc38_venues.py (mkgame, REFN, CBASE) ----------
src = open(os.path.join(HERE, 'wc38_venues.py')).read()
src = src[src.index('# real host venues'):src.index("index={'refs'")]
G = dict(random=random, datetime=datetime, W=dict(teams=TEAMS), HOME=HOME)
exec(src, G)
mkgame, CBASE = G['mkgame'], G['CBASE']
CUR = {t['name']: t['cur'] for t in TEAMS}

# ---------- competitions ----------
COMPS = [
 dict(id=1, slug='Union-Cup', name='Union Cup', parent='United Kingdom', fmt='prelim', month=6,
      top=['England', 'Scotland', 'Wales', 'Northern Ireland'],
      terr=['Gibraltar', 'Isle of Man', 'Jersey', 'Guernsey', 'Bermuda', 'British Virgin Islands', 'Anguilla',
            'Montserrat', 'Cayman Islands', 'Turks and Caicos Islands', 'Falkland Islands',
            'South Georgia and the South Sandwich Islands', 'British Indian Ocean Territory', 'Pitcairn Islands',
            'Saint Helena, Ascension and Tristan da Cunha', 'Saint Helena', 'Ascension Island', 'Tristan da Cunha'],
      hosts=['England', 'Scotland', 'Gibraltar', 'Wales', 'Bermuda', 'Northern Ireland', 'Isle of Man', 'England',
             'Jersey', 'Scotland', 'Cayman Islands', 'Wales', 'Guernsey', 'Northern Ireland'],
      first=2001),
 dict(id=2, slug='Coupe-des-Outre-mer', name="Coupe des Outre-mer", parent='France', fmt='groups3', month=11,
      top=['France'],
      terr=['Martinique', 'Guadeloupe', 'French Guiana', 'Réunion', 'Mayotte', 'New Caledonia', 'French Polynesia',
            'Saint Martin', 'Saint Barthélemy', 'Saint-Pierre and Miquelon', 'Wallis and Futuna',
            'French Southern and Antarctic Lands'],
      hosts=['France', 'Réunion', 'Martinique', 'New Caledonia', 'Guadeloupe', 'France', 'French Polynesia',
             'French Guiana'],
      first=2001),
 dict(id=3, slug='Stars-and-Stripes-Cup', name='Stars and Stripes Cup', parent='United States', fmt='rrfinal', month=3,
      top=['United States'],
      terr=['Puerto Rico', 'US Virgin Islands', 'Guam', 'Northern Mariana Islands', 'American Samoa'],
      hosts=['United States', 'Puerto Rico', 'Guam', 'United States', 'US Virgin Islands', 'American Samoa',
             'Northern Mariana Islands'],
      first=2003),
 dict(id=4, slug='Kingdom-Cup', name='Kingdom Cup', parent='Netherlands', fmt='rrfinal', month=1,
      top=['Netherlands'],
      terr=['Aruba', 'Curaçao', 'Sint Maarten', 'Caribbean Netherlands', 'Bonaire', 'Sint Eustatius', 'Saba'],
      hosts=['Netherlands', 'Aruba', 'Curaçao', 'Sint Maarten', 'Netherlands', 'Caribbean Netherlands|Bonaire'],
      first=2001),
 dict(id=5, slug='Danish-Realm-Cup', name='Danish Realm Cup', parent='Denmark', fmt='double', month=8,
      top=['Denmark'], terr=['Faroe Islands', 'Greenland'], first=1999),
 dict(id=6, slug='New-Zealand-Realm-Cup', name='New Zealand Realm Cup', parent='New Zealand', fmt='rrfinal', month=9,
      top=['New Zealand'], terr=['Cook Islands', 'Niue', 'Tokelau'],
      hosts=['New Zealand', 'Cook Islands', 'New Zealand', 'Niue'], first=2001),
 dict(id=7, slug='Australian-Territories-Shield', name='Australian Territories Shield', parent='Australia',
      fmt='double', month=10, top=['Australia'],
      terr=['Cocos (Keeling) Islands', 'Heard Island and McDonald Islands'], first=2005),
 dict(id=8, slug='Interport-Cup', name='Interport Cup', parent='China', fmt='double', month=12,
      top=['China'], terr=['Hong Kong', 'Macau'], first=1999),
]
LAST = 2045

def rating(n, y):
    r = RAT[n]; y = max(1998, min(2046, y - 1))
    return r.get(str(y)) or r.get(y)

def active(n, y):
    s = SPAN.get(n)
    return bool(s) and s[0] <= y <= s[1]

# ---------- match model (tools/wc.py) ----------
def pois(rng, l):
    L, k, p = math.exp(-l), 0, 1.0
    while True:
        p *= rng.random()
        if p <= L: return k
        k += 1

def pts(rng, d):
    td = pois(rng, 2.5 * math.exp(0.0017 * d)); fg = pois(rng, 1.3 * math.exp(0.0006 * d)); s = 0
    for _ in range(td):
        r = rng.random(); s += 6 if r < .07 else 8 if r < .13 else 7
    s += 3 * fg
    if rng.random() < 0.03: s += 2
    return s

def game(rng, R, a, b, home):
    d = R[a] - R[b] + (55 if home == a else -55 if home == b else 0)
    pa, pb = pts(rng, d), pts(rng, -d)
    if pa - pb > 35: pa = pb + 35 + rng.choice([0, 0, 3, 6, 7])
    if pb - pa > 35: pb = pa + 35 + rng.choice([0, 0, 3, 6, 7])
    ot = False
    if pa == pb:
        ot = True
        while pa == pb:
            if rng.random() < 0.5 + 0.0003 * d: pa += rng.choice([3, 3, 6, 7])
            else: pb += rng.choice([3, 3, 6, 7])
    return pa, pb, ot

def table(teams, res):
    S = {t: dict(W=0, L=0, PF=0, PA=0) for t in teams}
    for a, b, pa, pb, ot, *_ in res:
        S[a]['PF'] += pa; S[a]['PA'] += pb; S[b]['PF'] += pb; S[b]['PA'] += pa
        if pa > pb: S[a]['W'] += 1; S[b]['L'] += 1
        else: S[b]['W'] += 1; S[a]['L'] += 1
    def h2h(t):
        return sum(1 for a, b, pa, pb, *_ in res if (a == t and pa > pb) or (b == t and pb > pa))
    order = sorted(teams, key=lambda t: (-S[t]['W'], -(S[t]['PF'] - S[t]['PA']), -S[t]['PF'], t))
    return order, S

def rr_pairs(teams):
    """single round-robin schedule by rounds (circle method)."""
    ts = list(teams)
    if len(ts) % 2: ts.append(None)
    n = len(ts); out = []
    for r in range(n - 1):
        rd = []
        for i in range(n // 2):
            a, b = ts[i], ts[n - 1 - i]
            if a is not None and b is not None: rd.append((a, b) if r % 2 == 0 else (b, a))
        out.append(rd)
        ts = [ts[0]] + [ts[-1]] + ts[1:-1]
    return out

# ---------- one edition ----------
D = datetime.date
def edition(c, y):
    rng = random.Random('ter%d-%d' % (c['id'], y))
    teams = [t for t in c['top'] + c['terr'] if active(t, y)]
    R = {t: rating(t, y) for t in teams}
    host = None
    if c.get('hosts'):
        k = (y - c['first']) // 2
        host = c['hosts'][k % len(c['hosts'])]
        if '|' in host: host = [h for h in host.split('|') if h in teams][0]
        assert host in teams, (c['name'], y, host)
    start = D(y, c['month'], 1) + datetime.timedelta(days=rng.randrange(0, 12))
    sched = []   # (stage, a, b, date, home)
    groups, ko = [], []
    def play(stage, a, b, d, home):
        if home == b: a, b = b, a
        pa, pb, ot = game(rng, R, a, b, home)
        row = [a, b, pa, pb, ot, d.isoformat()]
        sched.append((stage, row, home)); return row
    def rr_group(name, ts, d0, perday, home_fn):
        res = []; d = d0
        for i, rd in enumerate(rr_pairs(ts)):
            for j, (a, b) in enumerate(rd):
                res.append(play('Group ' + name if name != 'League' else 'League', a, b, d + datetime.timedelta(days=j // perday), home_fn(a, b)))
            d += datetime.timedelta(days=max(1, (len(rd) - 1) // perday + 1) + 1)
        order, S = table(ts, res)
        groups.append(dict(name=name, teams=ts, order=order, S=S, res=res))
        return order, d
    def win(g): return g[0] if g[2] > g[3] else g[1]
    def lose(g): return g[1] if g[2] > g[3] else g[0]
    hf = lambda a, b: host
    if c['fmt'] == 'double':
        ts = sorted(teams, key=lambda t: -R[t]); res = []; d = start
        legs = rr_pairs(ts)
        legs = legs + [[(b, a) for a, b in rd] for rd in legs]
        for rd in legs:
            for (a, b) in rd:
                res.append(play('League', a, b, d, a))
            d += datetime.timedelta(days=rng.choice([3, 4, 7]))
        order, S = table(ts, res)
        groups.append(dict(name='League', teams=ts, order=order, S=S, res=res))
        champ, runner = order[0], order[1]
    elif c['fmt'] == 'rrfinal':
        ts = sorted(teams, key=lambda t: -R[t])
        order, d = rr_group('League', ts, start, 2, hf)
        f = play('Final', order[0], order[1], d + datetime.timedelta(days=2), host)
        ko.append(dict(round='Final', games=[f])); champ, runner = win(f), lose(f)
    elif c['fmt'] == 'groups3':
        top = c['top'][0]; tr = sorted([t for t in teams if t != top], key=lambda t: -R[t])
        ng = 3; G_ = [[] for _ in range(ng)]
        for i, t in enumerate(tr): G_[(i if (i // ng) % 2 == 0 else ng - 1 - i % ng) % ng].append(t)
        names = 'ABC'; winners = []; dmax = start
        for gi, ts in enumerate(G_):
            o, d = rr_group(names[gi], ts, start + datetime.timedelta(days=gi % 2), 2, hf)
            winners.append(o[0]); dmax = max(dmax, d)
        rng.shuffle(winners)
        sd = dmax + datetime.timedelta(days=2)
        s1 = play('Semi-finals', top, winners[0], sd, host if host in (top, winners[0]) else None)
        s2 = play('Semi-finals', winners[1], winners[2], sd, host if host in winners[1:] else None)
        ko.append(dict(round='Semi-finals', games=[s1, s2]))
        f = play('Final', win(s1), win(s2), sd + datetime.timedelta(days=4), host if host in (win(s1), win(s2)) else None)
        ko.append(dict(round='Final', games=[f])); champ, runner = win(f), lose(f)
    elif c['fmt'] == 'prelim':
        tops = sorted([t for t in teams if t in c['top']], key=lambda t: -R[t])
        tr = sorted([t for t in teams if t not in c['top']], key=lambda t: -R[t])
        ng = 4; G_ = [[] for _ in range(ng)]
        for i, t in enumerate(tr):
            k = i % ng if (i // ng) % 2 == 0 else ng - 1 - i % ng
            G_[k].append(t)
        winners = []; dmax = start
        for gi, ts in enumerate(G_):
            o, d = rr_group('ABCD'[gi], ts, start + datetime.timedelta(days=gi % 2), 2, hf)
            winners.append(o[0]); dmax = max(dmax, d)
        rng.shuffle(winners)
        qd = dmax + datetime.timedelta(days=3)
        def hh(*ts): return host if host in ts else None
        qf = [play('Quarter-finals', tops[i], winners[i], qd + datetime.timedelta(days=i // 2), hh(tops[i], winners[i])) for i in range(4)]
        ko.append(dict(round='Quarter-finals', games=qf))
        sd = qd + datetime.timedelta(days=5)
        sf = [play('Semi-finals', win(qf[0]), win(qf[3]), sd, hh(win(qf[0]), win(qf[3]))),
              play('Semi-finals', win(qf[1]), win(qf[2]), sd + datetime.timedelta(days=1), hh(win(qf[1]), win(qf[2])))]
        ko.append(dict(round='Semi-finals', games=sf))
        f = play('Final', win(sf[0]), win(sf[1]), sd + datetime.timedelta(days=6), hh(win(sf[0]), win(sf[1])))
        ko.append(dict(round='Final', games=[f])); champ, runner = win(f), lose(f)
    # match details, in the order the site lists them (groups, then knockout rounds)
    rows = [r for g in groups for r in g['res']] + [r for k in ko for r in k['games']]
    stage = {id(r): s for s, r, h in sched}
    V, vmap, games = [], {}, []
    def vid(team, i):
        gr = HOME[team].get('grounds') or [dict(n=HOME[team]['name'], c=HOME[team]['city'], cap=HOME[team]['cap']),
                                           dict(n=HOME[team]['second'], c=HOME[team]['city'], cap=HOME[team]['cap2'])]
        g = gr[i % len(gr)]; k = (g['n'], g['c'])
        if k not in vmap: V.append(dict(n=g['n'], c=g['c'], cap=g['cap'])); vmap[k] = len(V) - 1
        return vmap[k]
    vr = random.Random('terv%d-%d' % (c['id'], y))
    big = {'Final', 'Semi-finals'}
    for r in rows:
        st = stage[id(r)]
        if host:
            ng = len(HOME[host].get('grounds') or [0, 0])
            i = 0 if st in big else vr.randrange(min(ng, 4))
            vi = vid(host, i)
        else:
            vi = vid(r[0], 0)
        base = CBASE.get(CUR.get(host or r[0], 'AGU'), 24)
        fill = (.9, 1.0) if st == 'Final' else (.7, .97) if st in big or host in (r[0], r[1]) or not host else (.35, .8)
        games.append(mkgame(r[0], r[1], r[2], r[3], r[4], vi, r[5], V[vi]['cap'], base, vr, fill))
    ed = dict(year=y, host=host, teams=sorted(teams, key=lambda t: (t not in c['top'], -R[t])), groups=groups, ko=ko,
              champ=champ, runner=runner)
    return ed, dict(v=V, g=games)

out = dict(note='Territorial championships: tournaments between a nation and its territories. Generated by tools/territorial.py.', comps=[])
index = json.load(open(P('d/index.json')))
for k in [k for k in index['comps'] if k.startswith('ter')]: del index['comps'][k]
for c in COMPS:
    eds = []
    for y in range(c['first'], LAST + 1, 2):
        ed, det = edition(c, y)
        eds.append(ed)
        key = 'ter%d_%d' % (c['id'], y)
        json.dump(det, open(comp(key), 'w'), ensure_ascii=False, separators=(',', ':'))
        index['comps'][key] = dict(title='%d %s' % (y, c['name']), host=ed['host'], n=len(det['g']), venues=len(det['v']))
    cc = {k: v for k, v in c.items() if k not in ('hosts',)}
    cc['editions'] = eds
    out['comps'].append(cc)
json.dump(out, open(os.path.join(DATA, 'territorial.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(index, open(P('d/index.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
for c in out['comps']:
    from collections import Counter
    print(c['name'], len(c['editions']), Counter(e['champ'] for e in c['editions']).most_common())
