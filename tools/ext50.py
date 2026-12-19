"""2047-2050 calendar around the 2050 World Cup: regional tournaments, friendlies, series,
annual championships, the 2048 confederation cups, the 2047 Global Challenge and the
2049 Intercontinental Cup. Uses the 2047-2050 ratings of wc50.py (run wc50.py first).

Not safe to re-run as is: it appends to data/matches-2026-2050.json and
data/cross-confederation.json. To redo it, restore those two files from git first.
"""
import json, random, datetime
from paths import P
import wc42, wc50
from wc42 import ORDER, cur, CT, play, TEAMS, game, R
EXF=P('extra.json');CROSS=P('cross.json')
EX=json.load(open(EXF));XC=json.load(open(CROSS))
W=wc42.W
SEED=EX['next50']['seed']
assert not EX['next50'].get('cups'), 'ext50 already applied'
NAMES=[t['name'] for t in TEAMS];CUR={t['name']:t['cur'] for t in TEAMS}
SUB={t['born']:t['name'] for t in reversed(EX['split']['teams'])}   # gone members -> first successor
byc={}
for n,c in CUR.items(): byc.setdefault(c,[]).append(n)
def setyear(y): R.clear(); R.update(wc50.ratings(y,SEED))
def mk(ts): return sorted(ts,key=lambda t:-R[t])
def table(ts, results):
    S = {t: dict(W=0, L=0, PF=0, PA=0) for t in ts}
    for a, b, pa, pb in results:
        S[a]['PF'] += pa; S[a]['PA'] += pb; S[b]['PF'] += pb; S[b]['PA'] += pa
        if pa > pb: S[a]['W'] += 1; S[b]['L'] += 1
        else: S[b]['W'] += 1; S[a]['L'] += 1
    order = sorted(ts, key=lambda t: (-S[t]['W'], -(S[t]['PF'] - S[t]['PA']), -S[t]['PF'], -R[t]))
    return order, S
def conv(res): return [[a,b,pa,pb,bool(ot)] for a,b,pa,pb,ot in res]
def run_group(g,name):
    res=[]
    for i in range(len(g)):
        for j in range(i+1,len(g)):
            a,b=(g[i],g[j]) if random.random()<.5 else (g[j],g[i])
            pa,pb,ot=game(a,b,'a');res.append((a,b,pa,pb,ot))
    order,S=table(g,[r[:4] for r in res])
    return dict(name=name,teams=g,order=order,S=S,res=conv(res))
def ko_run(slots):
    rounds=[];cu=slots;names={8:'Quarter-finals',4:'Semi-finals',2:'Final'}
    while len(cu)>=2:
        rows,nxt=[],[]
        for i in range(0,len(cu),2):
            a,b=cu[i],cu[i+1];pa,pb,ot=game(a,b)
            rows.append([a,b,pa,pb,bool(ot)]);nxt.append(a if pa>pb else b)
        rounds.append(dict(round=names[len(cu)],games=rows));cu=nxt
    return rounds,cu[0]
def tournament(name,c,y,ts,idn):
    ts=mk(ts);n=len(ts)
    if n<=6:
        g=run_group(ts,'League');groups=[g];slots=[g['order'][0],g['order'][1]]
    else:
        G=2 if n<=8 else (3 if n<=12 else 4)
        gs=[[] for _ in range(G)]
        for i,t in enumerate(ts):
            r=i//G;kk=i%G if r%2==0 else G-1-i%G;gs[kk].append(t)
        groups=[run_group(g,chr(65+i)) for i,g in enumerate(gs)]
        adv=[(g['order'][p],p,gi) for gi,g in enumerate(groups) for p in (0,1)]
        if G==3:
            th=sorted([(g['order'][2],gi) for gi,g in enumerate(groups)],key=lambda x:(-groups[x[1]]['S'][x[0]]['W'],-(groups[x[1]]['S'][x[0]]['PF']-groups[x[1]]['S'][x[0]]['PA'])))[:2]
            adv+=[(t,2,gi) for t,gi in th]
        def key(e):
            t,p,gi=e;s=groups[gi]['S'][t];return (p,-s['W'],-(s['PF']-s['PA']))
        adv.sort(key=key);seeds=[e[0] for e in adv];gof={e[0]:e[2] for e in adv}
        mm=len(seeds);o=[1]
        while len(o)<mm:
            q=len(o)*2+1;o=[x for s in o for x in (s,q-s)]
        slots=[seeds[s-1] for s in o]
        for _ in range(30):
            ch=False
            for i in range(0,mm,2):
                if gof[slots[i]]==gof[slots[i+1]] and mm>2:
                    kq=i+2 if i+2<mm else i-2
                    slots[i+1],slots[kq+1]=slots[kq+1],slots[i+1];ch=True
            if not ch:break
    ko,champ=ko_run(slots)
    f=ko[-1]['games'][0];runner=f[1] if f[2]>f[3] else f[0]
    return dict(id=idn,name=name,confed=c,year=y,teams=ts,groups=groups,ko=ko,champ=champ,runner=runner)
YEARS=(2047,2048,2049,2050)
# ---------- regional ----------
last={};info={}
for r in EX['regional']:
    if r['year']>=last.get(r['name'],0):last[r['name']]=r['year'];info[r['name']]=r
PASTREG=json.load(open(P('past.json')))['regional']   # ids are shared with the 1998-2025 file
nid=max(r['id'] for r in EX['regional']+PASTREG)+1;REG=[]
specs=[]
for nm,r in info.items():
    y=r['year']+2
    while y<=2050:specs.append((nm,r['confed'],y,[SUB.get(t,t) for t in r['teams']]));y+=2
specs.sort(key=lambda s:(s[2],s[0]))
for nm,c,y,ts in specs:
    random.seed(y*131+sum(map(ord,nm)));setyear(y)
    REG.append(tournament(nm,c,y,ts,nid));nid+=1
# ---------- friendlies ----------
FR=[]
allnames=sorted(NAMES)
for y in YEARS:
    setyear(y);random.seed(y*53+5150)
    for mo in (3,6,9,11):
        w=datetime.date(y,mo,3);used=set();n=0;pool=allnames[:];random.shuffle(pool)
        for a in pool:
            if a in used or n>=60:continue
            if random.random()<.6:cand=[t for t in byc[CUR[a]] if t not in used and t!=a]
            else:cand=[t for t in allnames if t not in used and t!=a]
            if not cand:continue
            near=sorted(cand,key=lambda t:abs(R[t]-R[a])+random.random()*250)[:4]
            b=random.choice(near);used|={a,b};n+=1
            d=w+datetime.timedelta(days=random.randint(0,5))
            pa,pb,ot=game(a,b,'a');FR.append([d.isoformat(),a,b,pa,pb,bool(ot)])
FR.sort(key=lambda x:x[0])
# ---------- series ----------
seen=[];SER=[]
for s in EX['series']:
    k=(s['name'],SUB.get(s['a'],s['a']),SUB.get(s['b'],s['b']))
    if k not in seen:seen.append(k)
SERIES=[];sid=max(s['id'] for s in EX['series']+json.load(open(P('past.json')))['series'])+1
for y in YEARS:
    setyear(y)
    for i,(nm,a,b) in enumerate(seen):
        random.seed(y*977+i*31)
        ms=[];dates=[datetime.date(y,3,10),datetime.date(y,6,12),datetime.date(y,9,14)]
        for d,h in zip(dates,['a','b',None]):
            pa,pb,ot=game(a,b,h)
            ms.append(dict(date=(d+datetime.timedelta(days=random.randint(0,4))).isoformat(),pa=pa,pb=pb,ot=bool(ot),host=(a if h=='a' else b if h=='b' else None)))
        wa=sum(1 for q in ms if q['pa']>q['pb']);wb=3-wa
        SERIES.append(dict(id=sid,name=nm,a=a,b=b,year=y,matches=ms,wa=wa,wb=wb,winner=a if wa>wb else b));sid+=1
# ---------- annual ----------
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
for idx,a in enumerate(EX['annual']):
    i=idx if a['id']<=8 else 100+(a['id']-9)
    a['teams']=[SUB.get(t,t) for t in a['teams']] if any(t in SUB for t in a['teams']) else a['teams']
    for y in YEARS:a['editions'].append(edition(a['teams'],i,y))
# ---------- 2048 confederation cups ----------
CUPSZ={c:W['cups'][c]['size'] for c in W['order']};CUPSZ['UGOA']=12;CUPSZ['EAGU']=14
SALT=0
def cup(c,year,size):
    random.seed(year*977+sum(map(ord,c))+SALT);setyear(year);dr=dict(R)
    pool=sorted(cur[c],key=lambda n:-(dr[n]+random.gauss(0,60)))[:size];rk=sorted(pool,key=lambda n:-dr[n])
    P=1
    while P<size:P*=2
    byes=P-size;top=rk[:byes];rest=rk[byes:];random.shuffle(rest)
    ko=[]
    def rnd_(pairs,label):
        res=[];w=[]
        for a,b in pairs:
            g=play(a,b);res.append(g);w.append(a if g[2]>g[3] else b)
        ko.append(dict(round=label,games=res));return w
    w=rnd_([(rest[i],rest[i+1]) for i in range(0,len(rest),2)],'Play-in') if rest else []
    alive=top+w;random.shuffle(alive)
    while len(alive)>1:
        n=len(alive);lab={16:'Round of 16',8:'Quarter-finals',4:'Semi-finals',2:'Final'}.get(n,'Round of %d'%n)
        alive=rnd_([(alive[i],alive[i+1]) for i in range(0,n,2)],lab)
    fin=ko[-1]['games'][0];champ=alive[0];runner=fin[1] if fin[2]>fin[3] else fin[0]
    return dict(year=year,size=size,champ=champ,runner=runner,final=fin,ko=ko)
N38=EX['next50']
N38['cups']={c:cup(c,2048,CUPSZ[c]) for c in ORDER}
# ---------- cross-confederation: Global Challenge 2047, Intercontinental Cup 2049 ----------
GCN=[];ICN=[]
y=2047;setyear(y);random.seed(y*17+3)
AFF={t['name']:t['aff'] for t in TEAMS}
pool=sorted([n for n in CUR if AFF[n]<=y and CUR[n]!='NONE'],key=lambda t:-R[t]);cnt={};ts=[]
for n in pool:
    c=CUR[n]
    if cnt.get(c,0)>=3:continue
    cnt[c]=cnt.get(c,0)+1;ts.append(n)
    if len(ts)==16:break
t=tournament('IGA Global Challenge',None,y,ts,0);t['id']=max(e['id'] for e in XC['gc'])+1;t['host']=random.choice(ts[:8]);t['confs']={n:CUR[n] for n in ts};GCN.append(t)
y=2049;setyear(y);random.seed(y*31+9)
champs={c:N38['cups'][c]['champ'] for c in ORDER}
ts=sorted(champs.values(),key=lambda t:-R[t]);part=[dict(t=t,c=[k for k,v in champs.items() if v==t][0]) for t in ts]
rounds=[]
if len(ts)>8:
    a,b=ts[-2],ts[-1];pa,pb,ot=game(a,b);w=a if pa>pb else b
    rounds.append(dict(round='Play-in',games=[[a,b,pa,pb,bool(ot)]]));ts=ts[:7]+[w];ts=sorted(ts,key=lambda t:-R[t])
SEED8=[1,8,4,5,2,7,3,6];slots=[ts[s-1] for s in SEED8];ko,champ=ko_run(slots);f=ko[-1]['games'][0];runner=f[1] if f[2]>f[3] else f[0]
ICN.append(dict(id=max(e['id'] for e in XC['ic'])+1,year=y,host=random.choice(ts),teams=[p['t'] for p in part],part=part,ko=rounds+ko,champ=champ,runner=runner))
# ---------- write ----------
EX['regional']+=REG;EX['friendlies']+=FR;EX['series']+=SERIES
XC['ic']+=ICN;XC['gc']+=GCN
json.dump(EX,open(EXF,'w'),ensure_ascii=False,separators=(',',':'))
json.dump(XC,open(CROSS,'w'),ensure_ascii=False,separators=(',',':'))
print(len(REG),len(FR),len(SERIES),{c:N38['cups'][c]['champ'] for c in ORDER});print('IC',ICN[0]['champ'],'GC',GCN[0]['champ'])
