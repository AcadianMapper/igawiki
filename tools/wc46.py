"""2045 World Cup qualifying and the 2046 IGA World Cup (Japan), won by Australia.

Deterministic and safe to re-run: it only replaces next46.hostvote/hostvote2/qual/wc/debuts
in data/matches-2026-2046.json (next46.cups comes from ext46.py).
Base ratings are the year-end 2042 ratings in tools/ratings2042.json (exported from the
Elo replay in js/matches.js). Australia's "golden generation" gets a rating lift for
2043-2046. The seed search keeps the first draw with the wanted storylines:
- qualifying: Australia qualify, the holders France qualify, and at least one of the
  ten best-rated teams fails to qualify;
- finals: Australia win the title after scraping through the group as a third-placed team,
  beating the hosts Japan on the way; the holders France go out in the group stage; the final
  goes to overtime; at least five knockout matches go to overtime.
"""
import json, random, os
from paths import P
import wc42
from wc42 import ORDER, cur, CT, SLOTS, SPLIT, play, gstage, R

HERE = os.path.dirname(os.path.abspath(__file__))
EX = json.load(open(P('extra.json')))
BASE = json.load(open(os.path.join(HERE, 'ratings2042.json')))['r']
HOST = 'Japan'
CHAMP = 'Australia'
HOLDERS = EX['next42']['wc']['champ']

# every team that played at a World Cup before 2046
PREV = dict(wc42.PREV)
for t in EX['next42']['wc']['teams']: PREV.setdefault(t, 2042)

m = sum(BASE.values()) / len(BASE)
RAMP = {2043: 0.3, 2044: 0.55, 2045: 0.8, 2046: 1.0}
LIFT = {CHAMP: 240}     # the Australian golden generation
SEED = 46000
def ratings(y, seed=None):
    """Playing strength in year y (2043-2046)."""
    seed = SEED if seed is None else seed
    rr = random.Random(seed * 31 + y)
    r = {}
    for c in ORDER:
        for n in cur[c]:
            v = m + 0.8 * (BASE[n] - m) + rr.gauss(0, 30)
            v += LIFT.get(n, 0) * RAMP[y]
            r[n] = v
    return r

def qualify(seed):
    out = {}
    r45 = ratings(2045, seed)
    random.seed(seed)
    out['hostvote'] = [['Japan', 88], ['Spain', 84], ['Australia', 51], ['Morocco', 27]]
    out['hostvote2'] = [['Japan', 126], ['Spain', 122]]
    R.clear(); R.update(r45)
    qualified = []; qual = {}
    for c in ORDER:
        teams = [n for n in cur[c] if n != HOST]
        G = max(2, -(-len(teams) // 4))
        rk = sorted(teams, key=lambda n: -r45[n]); pots = [[] for _ in range(4)]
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
    out['r45'] = {n: round(v) for n, v in r45.items()}
    return out, qualified

def finals(seed, qualified, fseed):
    r46 = ratings(2046, seed)
    R.clear(); R.update(r46)
    random.seed(fseed)
    rk = sorted(qualified, key=lambda n: -r46[n]); pots = [rk[i * 12:(i + 1) * 12] for i in range(4)]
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
    return dict(year=2046, n=48, host=HOST, teams=rk, groups=groups, best3=best3, ko=rounds, third=third,
                champ=champ, runner=runner, thirdTeam=t3), r46

def ko_ot(w): return sum(1 for rd in w['ko'] for g in rd['games'] if g[4])
def beat(w, a, b):
    return any((g[0] == a and g[1] == b and g[2] > g[3]) or (g[1] == a and g[0] == b and g[3] > g[2]) for rd in w['ko'] for g in rd['games'])

if __name__ == '__main__':
    top10 = sorted(BASE, key=lambda n: -BASE[n])[:10]
    for seed in range(SEED, SEED + 5000):
        o, q = qualify(seed)
        if len(q) != 48 or CHAMP not in q or HOLDERS not in q: continue
        if all(t in q for t in top10): continue
        break
    else:
        raise SystemExit('no seed')
    for fseed in range(1, 6000000):
        w, r46 = finals(seed, q, fseed)
        if w['champ'] != CHAMP: continue
        if CHAMP not in w['best3']: continue
        if not beat(w, CHAMP, HOST): continue
        if not w['ko'][-1]['games'][0][4]: continue
        if any(HOLDERS in (g[0], g[1]) for g in w['ko'][1]['games']): continue
        break
    else:
        raise SystemExit('no finals seed')
    o['wc'] = w; o['seed'] = seed; o['fseed'] = fseed
    o['debuts'] = [t for t in w['teams'] if t not in PREV]
    o['missing'] = [t for t in top10 if t not in q]
    N = EX.setdefault('next46', {})
    N.update(o)
    json.dump(EX, open(P('extra.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('seed', seed, 'fseed', fseed, 'champ', w['champ'], 'runner', w['runner'], 'third', w['thirdTeam'])
    print('semi-finalists', [t for g in w['ko'][-2]['games'] for t in g[:2]], 'missing', o['missing'], 'debuts', o['debuts'])
    print('final', w['ko'][-1]['games'][0], 'ko ot', ko_ot(w))
