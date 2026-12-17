import json, math, random
from collections import defaultdict

random.seed(2027)
D = json.load(open('/home/claude/map/members_frozen_2030.json'))
CONF = {k: v[0] for k, v in D['confeds'].items()} if isinstance(next(iter(D['confeds'].values())), list) else {k: (v['name'] if isinstance(v, dict) else v) for k, v in D['confeds'].items()}
teams = defaultdict(list)
for r in D['rows']:
    teams[r['confed']].append(r['name'])

# ---------- ratings (my estimate of real-world American-football level) ----------
OV = {
 'United States': 2000, 'Canada': 1900, 'Mexico': 1880, 'Japan': 1860, 'Germany': 1790, 'Austria': 1680, 'France': 1700,
 'Finland': 1620, 'Italy': 1580, 'England': 1600, 'Brazil': 1640, 'Chile': 1500, 'Panama': 1560, 'Australia': 1600,
 'South Korea': 1450, 'China': 1470, 'India': 1260, 'Israel': 1520, 'Türkiye': 1380, 'Sweden': 1470, 'Denmark': 1480,
 'Spain': 1460, 'Netherlands': 1420, 'Switzerland': 1420, 'Norway': 1360, 'Poland': 1470, 'Czechia': 1470, 'Russia': 1500,
 'Serbia': 1380, 'Ghana': 1300, 'Nigeria': 1320, 'Egypt': 1380, 'Morocco': 1330, 'South Africa': 1330, 'Kenya': 1260,
 'Colombia': 1460, 'Argentina': 1420, 'Venezuela': 1320, 'Peru': 1330, 'Costa Rica': 1420, 'Dominican Republic': 1380,
 'Cuba': 1260, 'Jamaica': 1320, 'Guatemala': 1380, 'Honduras': 1260, 'El Salvador': 1270, 'Bahamas': 1200,
 'Trinidad and Tobago': 1210, 'Puerto Rico': 1400, 'Philippines': 1320, 'Taiwan': 1470, 'Thailand': 1350, 'Fiji': 1300,
 'Papua New Guinea': 1260, 'Samoa': 1380, 'Tonga': 1380, 'New Zealand': 1460, 'Scotland': 1380, 'Ireland': 1330,
 'Wales': 1330, 'Northern Ireland': 1250, 'Belgium': 1350, 'Hungary': 1380, 'Slovakia': 1320, 'Croatia': 1330,
 'Ukraine': 1360, 'Saudi Arabia': 1320, 'United Arab Emirates': 1300, 'Qatar': 1260, 'Iran': 1310, 'Tunisia': 1280,
 'Algeria': 1260, 'Senegal': 1280, 'Cameroon': 1260, "Côte d'Ivoire": 1260, 'Portugal': 1380, 'Iceland': 1250,
 'Bahrain': 1220, 'Kuwait': 1230, 'Lebanon': 1230, 'Greece': 1320, 'Romania': 1320, 'Bulgaria': 1250, 'Latvia': 1290,
 'Lithuania': 1270, 'Estonia': 1260, 'Belarus': 1240, 'Slovenia': 1260, 'Kazakhstan': 1250, 'Pakistan': 1180,
 'Indonesia': 1250, 'Malaysia': 1230, 'Singapore': 1230, 'Vietnam': 1200, 'Hong Kong': 1260, 'Macau': 1100, 'Zimbabwe': 1220,
 'Uganda': 1210, 'Namibia': 1200, 'Botswana': 1190, 'Zambia': 1190,
}
BASE = {'NAGC': (950, 1120), 'SAGC': (1120, 1300), 'AGU': (1050, 1250), 'EEGC': (1030, 1230), 'CONMENA': (980, 1180),
        'UAFA': (980, 1160), 'PAGF': (980, 1180), 'MGC': (880, 1080)}
R = {}
for c, ts in teams.items():
    for t in ts:
        lo, hi = BASE.get(c, (900, 1000))
        R[t] = OV.get(t, random.uniform(lo, hi))

# ---------- match model (gridiron scoring) ----------
def pois(l):
    L, k, p = math.exp(-l), 0, 1.0
    while True:
        p *= random.random()
        if p <= L:
            return k
        k += 1

def pts(d):
    td = pois(2.5 * math.exp(0.0017 * d))
    fg = pois(1.3 * math.exp(0.0006 * d))
    s = 0
    for _ in range(td):
        r = random.random()
        s += 6 if r < .07 else 8 if r < .13 else 7
    s += 3 * fg
    if random.random() < 0.03:
        s += 2
    return s

def game(a, b, home=None, ot_ok=True):
    """returns (pa, pb, ot). home: 'a','b' or None."""
    d = R[a] - R[b] + (55 if home == 'a' else -55 if home == 'b' else 0)
    pa, pb = pts(d), pts(-d)
    # mercy rule: once a team leads by 35+, it runs the clock
    if pa - pb > 35: pa = pb + 35 + random.choice([0, 0, 3, 6, 7])
    if pb - pa > 35: pb = pa + 35 + random.choice([0, 0, 3, 6, 7])
    ot = False
    if pa == pb and ot_ok:
        ot = True
        while pa == pb:
            if random.random() < 0.5 + 0.0003 * d:
                pa += random.choice([3, 3, 6, 7])
            else:
                pb += random.choice([3, 3, 6, 7])
    return pa, pb, ot

def tie2(a, b):
    """two-legged tie; first leg at a. aggregate points; tie -> golden score."""
    p1a, p1b, _ = game(a, b, 'a', False)
    p2b, p2a, _ = game(b, a, 'a', False)  # second leg at b: b home. game(b,a,'a') -> b is 'a' home
    A, B = p1a + p2a, p1b + p2b
    note = ''
    if A == B:
        d = R[a] - R[b]
        w = a if random.random() < 0.5 + 0.0003 * d else b
        note = ' (golden score)'
    else:
        w = a if A > B else b
    return w, f"{a} {A}-{B} {b} agg [{p1a}-{p1b}, {p2a}-{p2b}]{note}"

def table(ts, results):
    """results: list of (a,b,pa,pb). rank by W, then PD, then PF."""
    S = {t: dict(W=0, L=0, PF=0, PA=0) for t in ts}
    for a, b, pa, pb in results:
        S[a]['PF'] += pa; S[a]['PA'] += pb; S[b]['PF'] += pb; S[b]['PA'] += pa
        if pa > pb: S[a]['W'] += 1; S[b]['L'] += 1
        else: S[b]['W'] += 1; S[a]['L'] += 1
    order = sorted(ts, key=lambda t: (-S[t]['W'], -(S[t]['PF'] - S[t]['PA']), -S[t]['PF'], -R[t]))
    return order, S

def rr(ts, double):
    out = []
    for i in range(len(ts)):
        for j in range(i + 1, len(ts)):
            a, b = ts[i], ts[j]
            pa, pb, _ = game(a, b, 'a')
            out.append((a, b, pa, pb))
            if double:
                pb2, pa2, _ = game(b, a, 'a')
                out.append((b, a, pb2, pa2))
    return out

def ranksort(ts):
    return sorted(ts, key=lambda t: -R[t])

# ---------- qualification structure ----------
HOST = 'United States'
# conf: (direct slots incl host, S=group-stage pool, G groups, R best runners-up, playoff entrant?)
Q = {
 'NAGC': dict(slots=5, S=16, G=3, RU=1, po=True),
 'SAGC': dict(slots=5, S=19, G=4, RU=1, po=True),
 'AGU': dict(slots=7, S=24, G=6, RU=1, po=False),
 'EEGC': dict(slots=9, S=28, G=7, RU=2, po=False),
 'CONMENA': dict(slots=5, S=20, G=4, RU=1, po=False),
 'UAFA': dict(slots=7, S=28, G=6, RU=1, po=True),
 'PAGF': dict(slots=6, S=24, G=5, RU=1, po=False),
 'MGC': dict(slots=2, S=16, G=2, RU=0, po=True),
}
ORDER = ['NAGC', 'SAGC', 'AGU', 'EEGC', 'CONMENA', 'UAFA', 'PAGF', 'MGC']
FULL = {'NAGC': 'North American Gridiron Confederation', 'SAGC': 'South American Gridiron Confederation',
        'AGU': 'Atlantic Gridiron Union', 'EEGC': 'Eastern European Gridiron Confederation',
        'CONMENA': 'MENA Gridiron Confederation', 'UAFA': 'Union Africaine de Football Américain',
        'PAGF': 'Pan-Asian Gridiron Federation', 'MGC': 'Moana Gridiron Confederation'}

qual = {}
playoff_entrants = {}
QLOG = {}
for c in ORDER:
    q = Q[c]
    pool = [t for t in teams[c] if not (c == 'NAGC' and t == HOST)]
    log = {'entered': len(pool), 'prelim': [], 'groups': [], 'qualified': [], 'host': c == 'NAGC'}
    t_ties = len(pool) - q['S']
    byes = ranksort(pool)
    if t_ties > 0:
        low = byes[-2 * t_ties:]
        seeded = byes[:-2 * t_ties]
        lows = low[:]  # low sorted high->low
        advance = []
        for i in range(t_ties):
            a, b = lows[i], lows[-1 - i]
            w, txt = tie2(b, a)  # weaker side hosts first leg
            advance.append(w); log['prelim'].append(txt)
        stage2 = seeded + advance
    else:
        stage2 = pool[:]
    # draw groups by pots
    G = q['G']
    stage2s = ranksort(stage2)
    groups = [[] for _ in range(G)]
    i = 0
    while i < len(stage2s):
        pot = stage2s[i:i + G]
        random.shuffle(pot)
        for g, t in zip(range(G), pot):
            groups[g].append(t)
        i += G
    winners, runners = [], []
    for gi, grp in enumerate(groups):
        res = rr(grp, double=len(grp) <= 5)
        order, S = table(grp, res)
        log['groups'].append((gi, grp, order, S, res))
        winners.append(order[0])
        runners.append((order[1], S[order[1]], gi))
    # runners-up ranking: by W/games, PD per game
    def rk(x):
        t, s, g = x
        n = s['W'] + s['L']
        return (-s['W'] / n, -(s['PF'] - s['PA']) / n)
    runners.sort(key=rk)
    need = q['slots'] - (1 if c == 'NAGC' else 0)
    direct = list(winners)
    ru_q = [x[0] for x in runners[:q['RU']]]
    direct += ru_q
    assert len(direct) == need, (c, len(direct), need)
    log['ru_q'] = ru_q
    log['runners'] = runners
    if q['po']:
        playoff_entrants[c] = runners[q['RU']][0]
    if c == 'NAGC':
        direct = [HOST] + direct
    qual[c] = direct
    log['qualified'] = direct
    QLOG[c] = log

# intercontinental playoff (4 teams, 2 spots)
pe = dict(playoff_entrants)
# choose 4 of the 5 candidates: drop weakest-rated, seed top 2
cands = sorted(pe.items(), key=lambda kv: -R[kv[1]])
dropped = None
if len(cands) > 4:
    dropped = cands[-1]; cands = cands[:4]
seeds = cands[:2]; unseeded = cands[2:]
random.shuffle(unseeded)
PO = []
po_winners = []
for (sc, st), (uc, ut) in zip(seeds, unseeded):
    pa, pb, ot = game(st, ut, 'a')
    w = st if pa > pb else ut
    PO.append((st, sc, ut, uc, pa, pb, ot))
    po_winners.append((sc if w == st else uc, w))
for c, t in po_winners:
    qual[c].append(t)
# playoff dropped / eliminated counted; ensure 48 total
field = [t for c in ORDER for t in qual[c]]
assert len(field) == 48 and len(set(field)) == 48, len(field)
conf_of = {t: c for c in ORDER for t in qual[c]}

# ---------- final draw ----------
pots_sorted = sorted(field, key=lambda t: -R[t] - (10000 if t == HOST else 0))
pots = [pots_sorted[i * 12:(i + 1) * 12] for i in range(4)]

def draw():
    groups = [[] for _ in range(12)]
    for p in pots:
        order = p[:]
        random.shuffle(order)
        # place with constraints, backtracking-lite
        def ok(g, t):
            n = sum(1 for x in g if conf_of[x] == conf_of[t])
            lim = 2 if conf_of[t] == 'AGU' else 1
            return n < lim
        used = set()
        def place(i):
            if i == len(order):
                return True
            t = order[i]
            gi_order = list(range(12)); random.shuffle(gi_order)
            for gi in gi_order:
                if gi in used or len(groups[gi]) > pots.index(p):
                    continue
                if ok(groups[gi], t):
                    groups[gi].append(t); used.add(gi)
                    if place(i + 1):
                        return True
                    groups[gi].pop(); used.discard(gi)
            return False
        if not place(0):
            return None
    return groups

G12 = None
while G12 is None:
    G12 = draw()
# host USA is in group A as first pot-1 team
for i, g in enumerate(G12):
    if HOST in g:
        G12[0], G12[i] = G12[i], G12[0]
        break
G12[0].sort(key=lambda t: pots_sorted.index(t))

# ---------- group stage ----------
GL = []
thirds = []
adv = []
for gi, g in enumerate(G12):
    res = []
    for i in range(4):
        for j in range(i + 1, 4):
            a, b = g[i], g[j]
            home = 'a' if a == HOST else 'b' if b == HOST else None
            pa, pb, ot = game(a, b, home)
            res.append((a, b, pa, pb, ot))
    order, S = table(g, [(a, b, pa, pb) for a, b, pa, pb, _ in res])
    GL.append((g, order, S, res))
    adv += [(order[0], gi, 1), (order[1], gi, 2)]
    thirds.append((order[2], gi, S[order[2]]))
thirds.sort(key=lambda x: (-x[2]['W'], -(x[2]['PF'] - x[2]['PA']), -x[2]['PF']))
best_thirds = thirds[:8]
adv += [(t, gi, 3) for t, gi, _ in best_thirds]

def perf(entry):
    t, gi, pos = entry
    S = GL[gi][2][t]
    return (pos, -S['W'], -(S['PF'] - S['PA']), -S['PF'])
adv.sort(key=perf)
seed32 = [e[0] for e in adv]
grp_of = {t: gi for t, gi, _ in adv}

def bracket_order(n):
    o = [1]
    while len(o) < n:
        m = len(o) * 2 + 1
        o = [x for s in o for x in (s, m - s)]
    return o

order = bracket_order(32)  # seed numbers in bracket slot order
slots = [seed32[s - 1] for s in order]
# fix same-group R32 clashes by swapping with another pair's lower seed
for _ in range(50):
    changed = False
    for i in range(0, 32, 2):
        if grp_of[slots[i]] == grp_of[slots[i + 1]]:
            for j in range(0, 32, 2):
                if j == i: continue
                if grp_of[slots[i]] != grp_of[slots[j + 1]] and grp_of[slots[j]] != grp_of[slots[i + 1]] and False:
                    pass
            # swap the lower seed with the lower seed of an adjacent pair
            k = i + 2 if i + 2 < 32 else i - 2
            slots[i + 1], slots[k + 1] = slots[k + 1], slots[i + 1]
            changed = True
    if not changed:
        break

KO = []
cur = slots[:]
names = ['Round of 32', 'Round of 16', 'Quarter-finals', 'Semi-finals', 'Final']
semi_losers = []
for rn in names:
    nxt = []
    rows = []
    for i in range(0, len(cur), 2):
        a, b = cur[i], cur[i + 1]
        home = 'a' if a == HOST else 'b' if b == HOST else None
        pa, pb, ot = game(a, b, home)
        w, l = (a, b) if pa > pb else (b, a)
        rows.append((a, b, pa, pb, ot))
        nxt.append(w)
        if rn == 'Semi-finals':
            semi_losers.append(l)
    KO.append((rn, rows))
    cur = nxt
CHAMP = cur[0]
tp = game(semi_losers[0], semi_losers[1])
TP = (semi_losers[0], semi_losers[1], tp[0], tp[1], tp[2])
