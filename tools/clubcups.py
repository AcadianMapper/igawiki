"""Continental club championships (Dec 2026).

One club competition per confederation, fed by the domestic leagues in data/leagues/:
the champions (and, for the stronger leagues, the runners-up and next-best clubs) of season Y-1
play edition Y. Qualifying knockout rounds, a group stage of groups of four (single round-robin),
a knockout stage and a final at a neutral ground chosen in advance.
The UAFA championship ran until 2030; UGOA and EAGU have their own since 2031.

Writes data/clubcups/index.json (summaries) and data/clubcups/<KEY>.json (every edition and match).
Deterministic (seeded by competition and year) and safe to re-run. Reads only other data files.
Club numbers are the indices in data/leagues/<Slug>.json, so re-run this after tools/leagues.py.
"""
import json, os, random, math, hashlib
from paths import P, DATA, REPO

OUT = os.path.join(DATA, 'clubcups')
os.makedirs(OUT, exist_ok=True)
LAST = 2050

M = json.load(open(P('data.json')))
X = json.load(open(P('extra.json')))
HOME = json.load(open(P('d/home.json')))
LGI = json.load(open(os.path.join(DATA, 'leagues', 'index.json')))
RAT = json.load(open(os.path.join(REPO, 'tools', 'ratings_by_year.json')))['r']

TEAMS = {t['name']: t for t in M['teams']}
for t in X['split']['teams']:
    TEAMS[t['name']] = t
ORDER = LGI['order']
TI = {n: i for i, n in enumerate(ORDER)}

COMPS = [
    # key, name, short, first year, last year
    ('NAGC', 'NAGC Club Champions Cup', 'Club Champions Cup', 1999, LAST),
    ('SAGC', 'Copa Continental de Clubes', 'Copa Continental', 2000, LAST),
    ('AGU', 'AGU Champions League', 'Champions League', 1999, LAST),
    ('EEGC', 'EEGC Club Cup', 'Club Cup', 2001, LAST),
    ('CONMENA', 'CONMENA Club Championship', 'Club Championship', 2003, LAST),
    ('UAFA', "Coupe d'Afrique des Clubs Champions", 'Coupe d\'Afrique', 2004, 2030),
    ('UGOA', 'Coupe UGOA des Clubs Champions', 'Coupe UGOA', 2031, LAST),
    ('EAGU', 'EAGU Champions League', 'Champions League', 2031, LAST),
    ('PAGF', 'Pan-Asian Club Championship', 'Club Championship', 2001, LAST),
    ('MGC', 'Moana Club Championship', 'Club Championship', 2006, LAST),
]


def rng_for(*key):
    h = hashlib.sha256('|'.join(map(str, key)).encode()).hexdigest()
    return random.Random(int(h[:16], 16))


def conf_of(name, y):
    t = TEAMS.get(name)
    if not t: return None
    if t.get('born'): return t['cur']
    if y <= 2030:
        if 'unassigned' in (t.get('note') or ''): return None
        return t['confed']
    return t['cur']


def rating(name, y):
    r = RAT.get(name)
    if r:
        for k in range(y, 1997, -1):
            if str(k) in r: return r[str(k)]
        for k in range(y, LAST + 1):
            if str(k) in r: return r[str(k)]
    return TEAMS[name]['rating']


FILES = {}


def lfile(name):
    if name not in FILES:
        FILES[name] = json.load(open(os.path.join(DATA, 'leagues', TEAMS[name]['slug'] + '.json')))
        FILES[name]['by'] = {s['y']: s for s in FILES[name]['seasons']}
    return FILES[name]


def season(name, y):
    L = LGI['L'].get(name)
    if not L or L.get('none'): return None
    if L['f'] > y or (L.get('e') and y > L['e']): return None
    return lfile(name)['by'].get(y)


# ---------------------------------------------------------------- game model (as tools/leagues.py, with scoring plays)
def poisson(r, lam):
    L = math.exp(-lam); k = 0; p = 1.0
    while True:
        p *= r.random()
        if p <= L: return k
        k += 1


def plays(r, d):
    lt = 2.7 + 1.9 * math.tanh(0.35 * d)
    out = []
    for _ in range(min(8, poisson(r, lt))):
        x = r.random(); out.append(7 if x < 0.9 else 6 if x < 0.95 else 8)
    out += [3] * min(4, poisson(r, 1.25))
    if r.random() < 0.03: out.append(2)
    return out


def quarters(r, pl):
    q = [0, 0, 0, 0]
    for p in pl:
        q[r.choices([0, 1, 2, 3], weights=[22, 28, 22, 28])[0]] += p
    return q


def game(r, sa, sb, home=0.25):
    d = max(-2.2, min(2.2, sa - sb)) + home
    qa = quarters(r, plays(r, d)); qb = quarters(r, plays(r, -d))
    a, b, ot = sum(qa), sum(qb), 0
    if a == b:
        ot = 1; p = 1 / (1 + math.exp(-d * 1.2))
        add = 3 if r.random() < 0.6 else 6
        if r.random() < p: qa.append(add); qb.append(0); a += add
        else: qb.append(add); qa.append(0); b += add
    return a, b, ot, qa, qb


# ---------------------------------------------------------------- helpers
def cid(ti, ci): return ti * 1000 + ci


def cteam(c): return ORDER[c // 1000]


def club(c):
    return lfile(cteam(c))['clubs'][c % 1000]


def sat_on_or_after(y, m, d):
    import datetime
    x = datetime.date(y, m, d)
    while x.weekday() != 5: x += datetime.timedelta(days=1)
    return x


def add_weeks(x, w):
    import datetime
    return x + datetime.timedelta(weeks=w)


ROUNDN = {1: ['Qualifying round'], 2: ['First qualifying round', 'Second qualifying round'],
          3: ['First qualifying round', 'Second qualifying round', 'Third qualifying round'],
          4: ['Preliminary round', 'First qualifying round', 'Second qualifying round', 'Third qualifying round'],
          5: ['First preliminary round', 'Second preliminary round', 'First qualifying round', 'Second qualifying round', 'Third qualifying round']}
KON = {16: 'Round of 16', 8: 'Quarter-finals', 4: 'Semi-finals', 2: 'Final'}


# ---------------------------------------------------------------- one competition
def run(key, name, short, y0, y1):
    venues = []; vix = {}

    def venue(n, c, cap, ti):
        k = (n, c)
        if k not in vix:
            vix[k] = len(venues); venues.append([n, c, cap, ti])
        return vix[k]

    club_pts = {}     # club -> {year: pts}
    lg_hist = {}      # team -> {year: avg pts per entrant}
    noise = {}
    eds = []
    holder = None
    host_cycle = []
    for y in range(y0, y1 + 1):
        r = rng_for('clubcup', key, y)
        ly = y - 1
        members = [n for n in ORDER if conf_of(n, y) == ('UAFA' if key == 'UAFA' else key) and season(n, ly)]
        if key == 'UAFA':
            members = [n for n in ORDER if conf_of(n, y) == 'UAFA' and season(n, ly)]

        # league coefficients
        def prior(n):
            return max(0.0, min(9.0, (rating(n, ly) - 1100) / 80.0))

        coef = {}
        for n in members:
            h = lg_hist.get(n, {})
            coef[n] = round(sum(h[k] if k in h else prior(n) if k < y0 else 0.6 * prior(n) for k in range(y - 5, y)), 2)
        ranked = sorted(members, key=lambda n: (-coef[n], n))
        nl = len(ranked)
        slots = {}
        for i, n in enumerate(ranked):
            if nl >= 25: s = 3 if i < 3 else 2 if i < 8 else 1
            elif nl >= 14: s = 3 if i < 2 else 2 if i < 5 else 1
            else: s = 2 if i < 3 else 1
            nc = len(season(n, ly)['t1'])
            if nc < 6: s = 1
            elif nc < 10: s = min(s, 2)
            slots[n] = s
        # entrants
        ent = []
        for n in ranked:
            s = season(n, ly); ti = TI[n]
            f = s['po'][-1][1][0]; w = f[0] if f[2] > f[3] else f[1]; l = f[1] if w == f[0] else f[0]
            picks = [(w, 'C'), (l, 'R')] + [(row[0], 'L') for row in s['t1']]
            got = []
            for c, how in picks:
                if len(got) >= slots[n]: break
                if c in [g[0] for g in got]: continue
                got.append((c, how))
            for c, how in got:
                ent.append([cid(ti, c), how])
        if holder is not None and holder not in [e[0] for e in ent] and cteam(holder) in members:
            ent.append([holder, 'H'])
        # strength and club coefficient
        S = {}; cc = {}
        for c, how in ent:
            n = cteam(c); s = season(n, ly); ci = c % 1000
            row = [rw for rw in s['t1'] if rw[0] == ci]
            row = row[0] if row else [ci, 1, 1, 20, 20]
            gp = max(1, row[1] + row[2]); pct = row[1] / gp; pd = (row[3] - row[4]) / gp
            lvl = LGI['L'][n]['lvl']
            if c not in noise: noise[c] = rng_for('clubnoise', c).gauss(0, 0.25)
            noise[c] = 0.85 * noise[c] + r.gauss(0, 0.12)
            S[c] = (rating(n, ly) - 1350) / 320.0 + {'Professional': 0.25, 'Semi-professional': 0.0, 'Amateur': -0.35}[lvl] \
                + 0.5 * (pct - 0.5) + 0.25 * math.tanh(pd / 15.0) + (0.1 if how == 'C' else 0) + noise[c]
            hp = club_pts.get(c, {})
            cc[c] = round(sum(hp.get(k, 0) for k in range(y - 5, y)) + 0.2 * coef[n], 2)
        ent.sort(key=lambda e: (-cc[e[0]], e[0]))
        E = len(ent)
        G = 32 if E >= 44 else 16 if E >= 16 else 8
        if E <= G:
            G = 8 if E < 16 else 16
            D = E
        elif E <= 1.5 * G:
            D = 2 * G - E
        else:
            D = G // 2
        direct = [e[0] for e in ent[:D]]
        pool = [e[0] for e in ent[D:]]
        Q = G - D
        # qualifying rounds
        qrounds = []
        while len(pool) > Q:
            excess = len(pool) - Q
            ng = min(excess, len(pool) // 2)
            play = pool[len(pool) - 2 * ng:]
            byes = pool[:len(pool) - 2 * ng]
            top, bot = play[:ng], play[ng:][::-1]
            # avoid same-country pairs
            for i in range(ng):
                if cteam(top[i]) == cteam(bot[i]):
                    for j in range(ng):
                        if j != i and cteam(top[i]) != cteam(bot[j]) and cteam(top[j]) != cteam(bot[i]):
                            bot[i], bot[j] = bot[j], bot[i]; break
            gs = []; win = []
            for a, b in zip(top, bot):
                x = game(r, S[a], S[b])
                gs.append([a, b] + list(x)); win.append(a if x[0] > x[1] else b)
            qrounds.append(gs)
            pool = byes + sorted(win, key=lambda c: (-cc[c], c))
        gclubs = direct + pool
        # group draw: pots by club coefficient, avoid same country
        gclubs.sort(key=lambda c: (-cc[c], c))
        ng = G // 4
        pots = [gclubs[i * ng:(i + 1) * ng] for i in range(4)]
        for _ in range(200):
            groups = [[] for _ in range(ng)]
            ok = True
            for p in pots:
                pp = p[:]; r.shuffle(pp)
                for c in pp:
                    opts = [g for g in groups if len(g) == min(len(gg) for gg in groups)]
                    good = [g for g in opts if all(cteam(x) != cteam(c) for x in g)]
                    if not good: ok = False; good = opts
                    r.choice(good).append(c)
            if ok: break
        # schedule
        start = sat_on_or_after(y, 2, 1)
        nq = len(qrounds)
        dq = [add_weeks(start, i) for i in range(nq)]
        dg = [add_weeks(start, nq + 1 + i) for i in range(3)]
        nko = int(math.log2(G // 2))
        dk = [add_weeks(start, nq + 5 + i) for i in range(nko)]
        dk[-1] = add_weeks(dk[-1], 1)

        def att(c, f0, f1):
            cl = club(c); return int(cl['cap'] * r.uniform(f0, f1) / 10) * 10

        def home_v(c):
            cl = club(c); return venue(cl['st'], cl['c'], cl['cap'], c // 1000)

        recs = {c: [0, 0, 0, 0] for c in [e[0] for e in ent]}
        ptsY = {c: 0 for c in recs}

        def rec(g, qual=False):
            a, b, x, z = g[0], g[1], g[2], g[3]
            for c, pf, pa in ((a, x, z), (b, z, x)):
                recs[c][2] += pf; recs[c][3] += pa
                if pf > pa: recs[c][0] += 1; ptsY[c] += 1 if qual else 2
                else: recs[c][1] += 1

        Q_out = []
        for k, gs in enumerate(qrounds):
            out = []
            for g in gs:
                rec(g, True)
                out.append(g[:4] + [g[4], g[5], g[6], dq[k].isoformat(), home_v(g[0]), att(g[0], 0.35, 0.8)])
            Q_out.append({'n': ROUNDN[nq][k], 'g': out})
        GR = []
        for gi, grp in enumerate(groups):
            for c in grp: ptsY[c] += 3
            st = {c: [0, 0, 0, 0] for c in grp}
            plan = [[(0, 1), (2, 3)], [(3, 0), (1, 2)], [(0, 2), (3, 1)]]
            out = []
            for md, pr in enumerate(plan):
                for i, j in pr:
                    a, b = grp[i], grp[j]
                    x = game(r, S[a], S[b])
                    g = [a, b] + list(x); rec(g)
                    for c, pf, pa in ((a, x[0], x[1]), (b, x[1], x[0])):
                        st[c][2] += pf; st[c][3] += pa; st[c][0 if pf > pa else 1] += 1
                    out.append(g[:4] + [g[4], g[5], g[6], add_weeks(dg[md], 0).isoformat(), home_v(a), att(a, 0.5, 0.95)])
            # order: wins, head-to-head between two tied, points difference, points for
            def h2h(c1, c2):
                for g in out:
                    if {g[0], g[1]} == {c1, c2}:
                        w = g[0] if g[2] > g[3] else g[1]; return 0 if w == c1 else 1
                return 0
            order = sorted(grp, key=lambda c: (-st[c][0], -(st[c][2] - st[c][3]), -st[c][2], -cc[c]))
            # two-way ties on wins decided head-to-head
            for i in range(3):
                a, b = order[i], order[i + 1]
                same = [c for c in order if st[c][0] == st[a][0]]
                if len(same) == 2 and st[a][0] == st[b][0] and h2h(a, b) == 1:
                    order[i], order[i + 1] = b, a
            GR.append({'n': 'ABCDEFGH'[gi], 'g': out, 'o': [[c] + st[c] for c in order]})
        # knockout
        L = 'ABCDEFGH'
        W = {g['n']: g['o'][0][0] for g in GR}; R2 = {g['n']: g['o'][1][0] for g in GR}
        if ng == 8: pairs = [('A', 'B'), ('C', 'D'), ('E', 'F'), ('G', 'H'), ('B', 'A'), ('D', 'C'), ('F', 'E'), ('H', 'G')]
        elif ng == 4: pairs = [('A', 'B'), ('C', 'D'), ('B', 'A'), ('D', 'C')]
        else: pairs = [('A', 'B'), ('B', 'A')]
        cur = []
        for p, q in pairs: cur += [W[p], R2[q]]
        rank_seed = {}
        for g in GR:
            for i, row in enumerate(g['o'][:2]):
                rank_seed[row[0]] = (i, -row[1], -(row[3] - row[4]), -cc[row[0]])
        # final host: rotation among the strongest leagues with a national stadium
        cand = [n for n in ranked if n in HOME and LGI['L'][n]['lvl'] != 'Amateur'][:max(4, min(8, nl // 3))]
        if not cand: cand = [n for n in ranked if n in HOME][:4]
        rh = rng_for('clubcup-host', key, y)
        recent = [e['host'] for e in eds[-4:]]
        pick = [n for n in cand if TI[n] not in recent] or cand
        host = rh.choice(pick[:5])
        hs = HOME[host]
        fv = venue(hs['name'], hs['city'], hs['cap'], TI[host])
        KO = []
        k = 0
        while len(cur) > 1:
            nk = len(cur); out = []; nxt = []
            for i in range(0, nk, 2):
                a, b = cur[i], cur[i + 1]
                if nk == 2:
                    x = game(r, S[a], S[b], home=0.0)
                    if cteam(a) == host and cteam(b) != host:
                        x = game(rng_for('clubcup-final', key, y), S[a], S[b], home=0.12)
                    elif cteam(b) == host and cteam(a) != host:
                        x = game(rng_for('clubcup-final', key, y), S[a], S[b], home=-0.12)
                    v = fv; at = int(hs['cap'] * r.uniform(0.84, 1.0) / 10) * 10
                else:
                    if rank_seed[b] < rank_seed[a] and k > 0:
                        a, b = b, a
                    x = game(r, S[a], S[b]); v = home_v(a); at = att(a, 0.7, 1.0)
                g = [a, b] + list(x); rec(g)
                out.append(g[:4] + [g[4], g[5], g[6], dk[k].isoformat(), v, at])
                nxt.append(a if x[0] > x[1] else b)
            for c in nxt: ptsY[c] += 2
            KO.append({'n': KON[nk], 'g': out})
            cur = nxt; k += 1
        champ = cur[0]
        fg = KO[-1]['g'][0]; runner = fg[1] if fg[0] == champ else fg[0]
        ptsY[champ] += 2
        for c, p in ptsY.items():
            club_pts.setdefault(c, {})[y] = p
        byl = {}
        for c in ptsY: byl.setdefault(cteam(c), []).append(ptsY[c])
        for n in members:
            if n in byl: lg_hist.setdefault(n, {})[y] = round(sum(byl[n]) / len(byl[n]), 2)
        how = {e[0]: e[1] for e in ent}
        rnd = {c: 'G' for c in direct}
        for k2, gs in enumerate(qrounds):
            for g in gs:
                for c in g[:2]:
                    if c not in rnd: rnd[c] = k2
        eds.append({'y': y, 'host': TI[host], 'fv': fv, 'G': G,
                    'ent': [[c, how[c], rnd.get(c, 'G'), cc[c]] for c in [e[0] for e in ent]],
                    'coef': [[TI[n], coef[n], slots[n]] for n in ranked],
                    'q': Q_out, 'grp': GR, 'ko': KO, 'ch': champ, 'ru': runner})
        holder = champ
    return eds, venues


def main():
    idx = []
    for key, name, short, y0, y1 in COMPS:
        eds, venues = run(key, name, short, y0, y1)
        data = {'k': key, 'n': name, 'v': venues, 'eds': eds}
        with open(os.path.join(OUT, key + '.json'), 'w') as f:
            json.dump(data, f, separators=(',', ':'), ensure_ascii=False)
        tis = sorted({e[0] // 1000 for ed in eds for e in ed['ent']})
        sm = []
        for ed in eds:
            fg = ed['ko'][-1]['g'][0]
            w = fg[2] > fg[3]
            sm.append([ed['y'], ed['ch'], ed['ru'], max(fg[2], fg[3]), min(fg[2], fg[3]), fg[4], ed['host'], len(ed['ent']), fg[8]])
        idx.append({'k': key, 'n': name, 'ab': short, 'f': y0, 'e': y1 if y1 < LAST else None, 'ti': tis, 'eds': sm})
        nm = sum(len(r['g']) for ed in eds for r in ed['q'] + ed['grp'] + ed['ko'])
        print(key, len(eds), 'editions', nm, 'matches', 'entrants', min(len(e['ent']) for e in eds), max(len(e['ent']) for e in eds))
    with open(os.path.join(OUT, 'index.json'), 'w') as f:
        json.dump({'note': 'Continental club championships, generated by tools/clubcups.py', 'comps': idx}, f, separators=(',', ':'), ensure_ascii=False)


if __name__ == '__main__':
    main()
