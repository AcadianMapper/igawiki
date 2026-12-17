import json,random
from paths import P, comp, all_comps
X=json.load(open(P('extra.json')));P=json.load(open(P('players.json')))['p']
pool={}
for i,p in enumerate(P):
    for e in p['e']:pool.setdefault((p['t'],e[0]),{}).setdefault(p['pos'],[]).append(i)
def comp(w):
    ms=[r for g in w['groups'] for r in g['res']]+[g for k in w['ko'] for g in k['games']]+[w['third']]
    return ms
def decomp(pts,rng):
    if pts==0:return (0,0,0,0,0)
    cand=[]
    for t in range(pts//6+1):
        for f in range((pts-6*t)//3+1):
            for s in (0,1):
                r=pts-6*t-3*f-2*s
                if 0<=r<=2*t:
                    for p2 in range(r//2+1):
                        p1=r-2*p2
                        if p1+p2<=t:cand.append((t,f,s,p1,p2));break
    if not cand:return None
    cand.sort(key=lambda c:abs(c[0]-pts/8.0)+abs(c[1]-1)*.3+c[2]*.8+c[4]*.6+rng.random()*1.2)
    return cand[0]
def side(team,y,pts,rng):
    d=decomp(pts,rng)
    if d is None:return []
    t,f,s,p1,p2=d;pl=pool.get((team,y),{})
    def pk(poss,w=None):
        c=[i for ps in poss for i in pl.get(ps,[])]
        return rng.choice(c) if c else None
    rows={}
    def add(i,k):
        if i is None:return
        r=rows.setdefault(i,[i,0,0,0,0,0]);r[k]+=1
    for _ in range(t):
        add(pk(rng.choice([['RB'],['RB'],['WR'],['WR'],['TE'],['QB']])),1)
    kk=pk(['K'])
    for _ in range(f):add(kk,2)
    for _ in range(p1):add(kk,3)
    for _ in range(p2):add(pk(['QB','RB','WR']),4)
    for _ in range(s):add(pk(['DL','LB','CB','S']),5)
    return list(rows.values())
out={}
bad=0
for w in X['early']['wc']+[dict(X['next']['wc'],year=2034),dict(X['next38']['wc'],year=2038)]:
    y=w['year'];rng=random.Random(y*91+7);L=[]
    for r in comp(w):
        a=side(r[0],y,r[2],rng);b=side(r[1],y,r[3],rng)
        L.append([a,b])
    out['wc%d'%y]=L
json.dump(out,open(P('scorers.json'),'w'),separators=(',',':'))
import os;print(len(out),os.path.getsize(P('scorers.json')))
