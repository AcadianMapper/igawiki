import sys, json, random, io, contextlib, datetime
from paths import P, comp, all_comps
sys.path.insert(0,'/home/claude/map')
with contextlib.redirect_stdout(io.StringIO()):
    import wc
from wc import game, table
W=json.load(open(P('data.json')))
EX=json.load(open(P('extra.json')))
old=[t for t in W['teams'] if t['aff']<=2030 and 'unassigned' not in (t['note'] or '')]
base={t['name']:wc.R[t['name']] for t in old if t['name'] in wc.R}
BS=3
rnd=random.Random(BS);dev={n:rnd.gauss(0,70) for n in base}
for y in range(1997,2034):
    for n in base: dev[n]=0.88*dev[n]+rnd.gauss(0,22)
r2=random.Random(777)
for t in W['teams']:
    if t['name'] not in base: base[t['name']]=t['rating']; dev[t['name']]=r2.gauss(0,50)
m=sum(base.values())/len(base);k=0.8
def ratings(y):
    rr=random.Random(y*7919)
    return {n:m+k*(base[n]-m)+dev[n]+rr.gauss(0,25) for n in base}
CUR={t['name']:t['cur'] for t in W['teams']}
AFF={t['name']:t['aff'] for t in W['teams']}
NAMES=set(CUR)
byc={}
for n,c in CUR.items(): byc.setdefault(c,[]).append(n)
def setyear(y):
    wc.R.clear(); wc.R.update(ratings(y))
R=wc.R
src=open('/home/claude/map/more34.py').read()
# reuse run_group, ko_run, tournament, edition from more34 without executing its generation code
G=dict(wc=wc,game=game,table=table,random=random,R=R,__name__='m')
start=src.index('def mk(ts)');end=src.index('# ---------- regional ----------')
exec(compile(src[start:end],'m34','exec'),G)
tournament=G['tournament']
def avail(ts,y): return [t for t in ts if AFF[t]<=y]
# ---------- friendlies ----------
FR=[]
for y in range(1998,2026):
    setyear(y);random.seed(y*53+5150)
    pool0=[n for n in sorted(NAMES) if AFF[n]<=y]
    for mo in (3,6,9,11):
        w=datetime.date(y,mo,3);used=set();n=0;pool=pool0[:];random.shuffle(pool)
        cap=min(40,len(pool0)//4)
        for a in pool:
            if a in used or n>=cap:continue
            if random.random()<.6:cand=[t for t in byc[CUR[a]] if t not in used and t!=a and AFF[t]<=y]
            else:cand=[t for t in pool0 if t not in used and t!=a]
            if not cand:continue
            near=sorted(cand,key=lambda t:abs(R[t]-R[a])+random.random()*250)[:4]
            b=random.choice(near);used|={a,b};n+=1
            d=w+datetime.timedelta(days=random.randint(0,5))
            pa,pb,ot=game(a,b,'a');FR.append([d.isoformat(),a,b,pa,pb,bool(ot)])
FR.sort(key=lambda x:x[0])
# ---------- regional back-editions ----------
REG=[];nid=max(r['id'] for r in EX['regional'])+1
firsts={}
for r in EX['regional']:
    if r['year'] in (2027,2028) and r['name'] not in firsts: firsts[r['name']]=r
specs=[]
for nm,r in firsts.items():
    y=r['year']-4
    while y>=1999:
        ts=avail(r['teams'],y)
        if len(ts)>=4: specs.append((nm,r['confed'],y,ts))
        y-=4
specs.sort(key=lambda s:(s[2],s[0]))
for nm,c,y,ts in specs:
    random.seed(y*131+sum(map(ord,nm)));setyear(y)
    REG.append(tournament(nm,c,y,ts,nid));nid+=1
# ---------- annual back-editions ----------
def edition(ts,i,y):
    setyear(y);random.seed(y*211+i*17)
    host=ts[((y-2026)+i)%len(ts)]
    pairs=[(ts[a],ts[b]) for a in range(len(ts)) for b in range(a+1,len(ts))];random.shuffle(pairs)
    res=[];day=datetime.date(y,2,1)
    for j,(a,b) in enumerate(pairs):
        if b==host:a,b=b,a
        h='a' if a==host else None
        pa,pb,ot=game(a,b,h)
        d=day+datetime.timedelta(days=7*(j//max(1,len(ts)//2))+random.randint(0,2))
        res.append([a,b,pa,pb,bool(ot),d.isoformat()])
    order,S=table(ts,[r[:4] for r in res])
    return dict(year=y,host=host,order=order,S=S,res=res,champ=order[0])
ANN={}
for i,a in enumerate(EX['annual']):
    st=max(2001+2*(a['id']-1),max(AFF[t] for t in a['teams']))
    ANN[a['id']]=[edition(a['teams'],i if a['id']<=8 else 100+(a['id']-9),y) for y in range(st,2026)]
# ---------- series back-editions ----------
seen={};SERIES=[];sid=max(s['id'] for s in EX['series'])+1
for s in EX['series']:
    if s['name'] not in seen: seen[s['name']]=(s['a'],s['b'])
for i,(nm,(a,b)) in enumerate(seen.items()):
    st=max(2004+(sum(map(ord,nm))%12),AFF[a],AFF[b])
    for y in range(st,2026):
        setyear(y);random.seed(y*977+i*31)
        ms=[];dates=[datetime.date(y,3,10),datetime.date(y,6,12),datetime.date(y,9,14)]
        for d,h in zip(dates,['a','b',None]):
            pa,pb,ot=game(a,b,h)
            ms.append(dict(date=(d+datetime.timedelta(days=random.randint(0,4))).isoformat(),pa=pa,pb=pb,ot=bool(ot),host=(a if h=='a' else b if h=='b' else None)))
        wa=sum(1 for q in ms if q['pa']>q['pb']);wb=3-wa
        SERIES.append(dict(id=sid,name=nm,a=a,b=b,year=y,matches=ms,wa=wa,wb=wb,winner=a if wa>wb else b));sid+=1
out=dict(friendlies=FR,regional=REG,annual={str(k):v for k,v in ANN.items()},series=SERIES)
json.dump(out,open(P('past.json'),'w'),ensure_ascii=False,separators=(',',':'))
import os
print(len(FR),len(REG),sum(len(v) for v in ANN.values()),len(SERIES),os.path.getsize(P('past.json')))
