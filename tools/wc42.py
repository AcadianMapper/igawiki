"""2041 World Cup qualifying and the 2042 IGA World Cup.

Deterministic and safe to re-run: it only replaces next42.hostvote/qual/wc/debuts in
data/matches-2026-2042.json (next42.cups comes from ext42.py).
Base ratings are the year-end 2038 ratings in tools/ratings2038.json (exported from the
Elo replay in js/matches.js). After 2038 the IGA Forward programme funded the leading
members that had never reached a World Cup; they get a rating lift for 2041-2042.
The seed search keeps the first draw where 2042 has the most debutants of any World Cup
(the previous record was 17, in 2010) and the host, Portugal, makes its debut.
"""
import json, math, random, os, sys
from paths import P, DATA

HERE = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(P('data.json')))
EX = json.load(open(P('extra.json')))
BASE = json.load(open(os.path.join(HERE, 'ratings2038.json')))['r']

# ---------- members in 2041 (250: the 2035 split members replace their parents) ----------
split = EX['split']['teams']
gone = {t['born'] for t in split}
SPLIT = {t['name'] for t in split}
TEAMS = [t for t in W['teams'] if t['name'] not in gone] + split
CT = {t['name']: t['cur'] for t in TEAMS}
ORDER = ['NAGC', 'SAGC', 'AGU', 'EEGC', 'CONMENA', 'UGOA', 'EAGU', 'PAGF', 'MGC']
cur = {c: [t['name'] for t in TEAMS if t['cur'] == c] for c in ORDER}
SLOTS = dict(NAGC=6, SAGC=5, AGU=7, EEGC=7, CONMENA=5, UGOA=5, EAGU=5, PAGF=6, MGC=2)
HOST = 'Portugal'

# ---------- every team that played at a World Cup before 2042 ----------
PREV = {}
for w in EX['early']['wc']:
    for t in w['teams']: PREV.setdefault(t, w['year'])
for t in W['teams']:
    if t.get('wc'): PREV.setdefault(t['name'], 2030)
for t in EX['next']['wc']['teams']: PREV.setdefault(t, 2034)
for t in EX['next38']['wc']['teams']: PREV.setdefault(t, 2038)
EDITION_DEBUTS = {}
seen = set()
eds = sorted([(w['year'], w['teams']) for w in EX['early']['wc']] +
             [(2030, [t['name'] for t in W['teams'] if t.get('wc')]),
              (2034, EX['next']['wc']['teams']), (2038, EX['next38']['wc']['teams'])])
for y, ts in eds:
    EDITION_DEBUTS[y] = [t for t in ts if t not in seen]; seen.update(ts)
RECORD = max(len(v) for y, v in EDITION_DEBUTS.items() if y > 2002)

# ---------- match model (as in tools/wc.py) ----------
R = {}
def pois(l):
    L, k, p = math.exp(-l), 0, 1.0
    while True:
        p *= random.random()
        if p <= L: return k
        k += 1
def pts(d):
    td = pois(2.5 * math.exp(0.0017 * d)); fg = pois(1.3 * math.exp(0.0006 * d)); s = 0
    for _ in range(td):
        r = random.random(); s += 6 if r < .07 else 8 if r < .13 else 7
    s += 3 * fg
    if random.random() < 0.03: s += 2
    return s
def game(a, b, home=None):
    d = R[a] - R[b] + (55 if home == 'a' else -55 if home == 'b' else 0)
    pa, pb = pts(d), pts(-d)
    if pa - pb > 35: pa = pb + 35 + random.choice([0, 0, 3, 6, 7])   # mercy rule
    if pb - pa > 35: pb = pa + 35 + random.choice([0, 0, 3, 6, 7])
    ot = False
    if pa == pb:
        ot = True
        while pa == pb:
            if random.random() < 0.5 + 0.0003 * d: pa += random.choice([3, 3, 6, 7])
            else: pb += random.choice([3, 3, 6, 7])
    return pa, pb, ot
def play(a, b, home=None):
    pa, pb, ot = game(a, b, home); return [a, b, pa, pb, bool(ot)]

# ---------- ratings for 2041 and 2042 ----------
m = sum(BASE.values()) / len(BASE)
def forward_list():
    """IGA Forward: the six best never-qualified members of each confederation (four in MGC)."""
    out = []
    for c in ORDER:
        nq = sorted([n for n in cur[c] if n not in PREV and n not in SPLIT], key=lambda n: -BASE[n])
        out += nq[:4 if c == 'MGC' else 6]
    return out
FORWARD = forward_list()
RAMP = {2039: 0.3, 2040: 0.55, 2041: 0.8, 2042: 1.0}
SEED = 42000
def ratings(y, seed=None):
    """Playing strength in year y (2039-2042); IGA Forward members rise year by year."""
    seed = SEED if seed is None else seed
    rr = random.Random(seed * 31 + y)
    lift = random.Random(seed * 7 + 1)
    up = {n: max(40, lift.gauss(150, 45)) for n in FORWARD}
    r = {}
    for c in ORDER:
        for n in cur[c]:
            v = m + 0.8 * (BASE[n] - m) + rr.gauss(0, 30)
            if n in up: v += up[n] * RAMP[y]
            r[n] = v
    return r

def gstage(gt):
    S = {t: dict(W=0, L=0, PF=0, PA=0) for t in gt}; res = []
    for i in range(len(gt)):
        for j in range(i + 1, len(gt)):
            g = play(gt[i], gt[j]); res.append(g)
            for t, f, x in ((gt[i], g[2], g[3]), (gt[j], g[3], g[2])):
                S[t]['PF'] += f; S[t]['PA'] += x; S[t]['W' if f > x else 'L'] += 1
    order = sorted(gt, key=lambda t: (-S[t]['W'], -(S[t]['PF'] - S[t]['PA']), -S[t]['PF'], random.random()))
    return S, res, order

def build(seed, fseed=None):
    out = {}
    r41 = ratings(2041, seed); r42 = ratings(2042, seed)
    random.seed(seed)
    bids = [HOST] + random.sample(['Spain', 'Italy', 'Mexico', 'Japan', 'Canada', 'Australia', 'Poland'], 3)
    votes = {b: random.randint(10, 45) for b in bids}; votes[HOST] = max(votes.values()) + random.randint(3, 15)
    out['hostvote'] = [[b, v] for b, v in sorted(votes.items(), key=lambda x: -x[1])]
    R.clear(); R.update(r41)
    qualified = []; qual = {}
    for c in ORDER:
        teams = [n for n in cur[c] if n != HOST]
        G = max(2, -(-len(teams) // 4))
        rk = sorted(teams, key=lambda n: -r41[n]); pots = [[] for _ in range(4)]
        for i, n in enumerate(rk): pots[min(3, i * 4 // len(rk))].append(n)
        for p in pots: random.shuffle(p)
        groups = [[] for _ in range(G)]
        for i, n in enumerate([n for p in pots for n in p]):
            r = i // G; gi = i % G if r % 2 == 0 else G - 1 - i % G; groups[gi].append(n)
        gl = []
        for gi, gt in enumerate(groups):
            S, res, order = gstage(gt); gl.append(dict(name=chr(65 + gi), teams=gt, order=order, S=S, res=res))
        slots = SLOTS[c] - (1 if CT[HOST] == c else 0); pos = []
        for g in gl:
            for i, t in enumerate(g['order']):
                s = g['S'][t]; pos.append((i, -s['W'] / (s['W'] + s['L']), -(s['PF'] - s['PA']) / (s['W'] + s['L']), random.random(), t))
        pos.sort(); q = [x[4] for x in pos[:slots]]
        if CT[HOST] == c: q = [HOST] + q
        qual[c] = dict(slots=SLOTS[c], host=HOST if CT[HOST] == c else None, groups=gl, qualified=q); qualified += q
    out['qual'] = qual
    deb = [t for t in qualified if t not in PREV]
    if len(qualified) != 48 or len(deb) < RECORD + 3: return None
    if any(t not in FORWARD and t != HOST for t in deb): return None   # every debutant is an IGA Forward member
    R.clear(); R.update(r42)
    random.seed(seed + 1 if fseed is None else fseed)
    rk = sorted(qualified, key=lambda n: -r42[n]); pots = [rk[i * 12:(i + 1) * 12] for i in range(4)]
    for p in pots: random.shuffle(p)
    groups = []
    for gi in range(12):
        gt = [pots[k][gi] for k in range(4)]; S, res, order = gstage(gt)
        groups.append(dict(name=chr(65 + gi), teams=gt, order=order, S=S, res=res))
    tl = [(g['S'][g['order'][2]], g['order'][2]) for g in groups]
    tl.sort(key=lambda x: (-x[0]['W'], -(x[0]['PF'] - x[0]['PA']), -x[0]['PF'], random.random()))
    best3 = [x[1] for x in tl[:8]]
    adv = [g['order'][0] for g in groups] + [g['order'][1] for g in groups] + best3
    random.shuffle(adv); cur_ = [(adv[i], adv[i + 1]) for i in range(0, 32, 2)]
    rounds = []; third = None
    while True:
        lab = {16: 'Round of 32', 8: 'Round of 16', 4: 'Quarter-finals', 2: 'Semi-finals', 1: 'Final'}[len(cur_)]
        res = []; win = []; lose = []
        for a, b in cur_:
            h = 'a' if a == HOST else 'b' if b == HOST else None
            g = play(a, b, h); res.append(g); w = a if g[2] > g[3] else b; win.append(w); lose.append(b if w == a else a)
        rounds.append(dict(round=lab, games=res))
        if len(cur_) == 1: champ = win[0]; runner = lose[0]; break
        if len(cur_) == 2: third = play(lose[0], lose[1]); t3 = lose[0] if third[2] > third[3] else lose[1]
        cur_ = [(win[i], win[i + 1]) for i in range(0, len(win), 2)]
    out['wc'] = dict(year=2042, n=48, host=HOST, teams=rk, groups=groups, best3=best3, ko=rounds, third=third,
                     champ=champ, runner=runner, thirdTeam=t3)
    out['debuts'] = [t for t in rk if t not in PREV]
    out['forward'] = sorted(FORWARD)
    out['record'] = {str(y): len(v) for y, v in EDITION_DEBUTS.items()}
    out['r41'] = {n: round(v) for n, v in r41.items()}
    return out

def debut_ko(o):
    return sum(1 for g in o['wc']['ko'][0]['games'] for t in g[:2] if t in o['debuts'])

# Semi-finalists of every World Cup before 2042 (2030 from data.json)
PREV_SF = set()
for w in EX['early']['wc'] + [EX['next']['wc'], EX['next38']['wc']]:
    PREV_SF.update(t for g in w['ko'][-2]['games'] for t in g[:2])
PREV_SF.update(t for g in W['ko'][-2]['games'] for t in g[:2])
CHAMP = 'France'   # 2042 champions, with three first-time semi-finalists for a new top four

if __name__ == '__main__':
    for seed in range(SEED, SEED + 4000):
        o = build(seed)
        if not o: continue
        w = o['wc']
        if w['champ'] in o['debuts'] or w['runner'] in o['debuts']: continue   # keep the title with an established side
        if debut_ko(o) < 6: continue                                             # some debutants should go through
        break
    else:
        raise SystemExit('no seed')
    # same qualifying and draw ratings; search the finals for the wanted top four
    for fseed in range(1, 200000):
        f = build(seed, fseed)
        if not f: continue
        w = f['wc']; sf = [t for g in w['ko'][-2]['games'] for t in g[:2]]
        if w['champ'] != CHAMP: continue
        if any(t in PREV_SF for t in sf if t != CHAMP): continue
        if sum(t in f['debuts'] for t in sf) > 2: continue                     # at most two debutants in the last four
        if debut_ko(f) < 6: continue
        o = f; o['fseed'] = fseed; break
    else:
        raise SystemExit('no finals seed')
    o['seed'] = seed
    N42 = EX.setdefault('next42', {})
    N42.update(o)
    json.dump(EX, open(P('extra.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    w = o['wc']
    print('seed', seed, 'fseed', o['fseed'], 'debuts', len(o['debuts']), 'champ', w['champ'], 'runner', w['runner'], 'third', w['thirdTeam'])
    print('semi-finalists', [t for g in w['ko'][-2]['games'] for t in g[:2]])
    print('in round of 32', debut_ko(o))
