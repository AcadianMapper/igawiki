import json, random, datetime, os
from paths import P, comp, all_comps
D=datetime.date
P=json.load(open(P('past.json')));X=json.load(open(P('extra.json')))
def iso(d):return d.isoformat()
# ---------- friendlies: any day Feb-Nov, no team twice on one day ----------
def redate_fr(L):
    by={}
    for f in L:by.setdefault(f[0][:4],[]).append(f)
    for y,fs in by.items():
        r=random.Random('frd'+y);busy=set()
        for f in fs:
            for _ in range(40):
                d=D(int(y),2,1)+datetime.timedelta(days=r.randrange(0,300))
                if (f[1],d) not in busy and (f[2],d) not in busy:break
            busy.add((f[1],d));busy.add((f[2],d));f[0]=iso(d)
    L.sort(key=lambda f:f[0])
redate_fr(P['friendlies']);redate_fr(X['friendlies'])
# ---------- series: three games, irregular spacing ----------
def redate_series(L):
    for s in L:
        r=random.Random('srd%d-%d'%(s['year'],s['id']))
        start=D(s['year'],1,15)+datetime.timedelta(days=r.randrange(0,120))
        d=start
        for m in s['matches']:
            m['date']=iso(d);d=d+datetime.timedelta(days=r.randrange(25,110))
        # keep inside the year
        if D.fromisoformat(s['matches'][-1]['date']).year!=s['year']:
            for i,m in enumerate(s['matches']):m['date']=iso(D(s['year'],3+i*3+r.randrange(0,3),r.randrange(1,28)))
redate_series(P['series']);redate_series(X['series'])
# ---------- annual championships ----------
def redate_ann(a,e):
    r=random.Random('and%d-%d'%(a['id'],e['year']))
    start=D(e['year'],1,3)+datetime.timedelta(days=r.randrange(0,110));gap=r.randrange(5,13)
    n=len(e['res']);per=max(1,len(a['teams'])//2)
    for j,x in enumerate(e['res']):
        x[5]=iso(start+datetime.timedelta(days=gap*(j//per)+r.randrange(0,3)))
for a in X['annual']:
    for e in a['editions']:redate_ann(a,e)
for k,eds in P['annual'].items():
    a=dict(id=int(k),teams=[])
    for e in eds:
        a['teams']=e['order']
        redate_ann(a,e)
json.dump(P,open(P('past.json'),'w'),ensure_ascii=False,separators=(',',':'))
json.dump(X,open(P('extra.json'),'w'),ensure_ascii=False,separators=(',',':'))
# ---------- competitions with match files ----------
idx=json.load(open(P('d/index.json')))['comps'];DATES={}
def seq(n,start,r,perday,gapchoices,restp=0.25):
    out=[];d=start;i=0
    while i<n:
        k=min(n-i,r.choice(perday))
        out+= [d]*k;i+=k
        d=d+datetime.timedelta(days=r.choice(gapchoices)+(r.randrange(1,3) if r.random()<restp else 0))
    return out
for key,meta in idx.items():
    f=comp(key)
    if key.startswith(('fr','sr')) or not os.path.exists(f):continue
    d=json.load(open(f));g=d['g'];n=len(g);r=random.Random('rd'+key)
    if key.startswith('wc'):
        y=int(key[2:6])
        W=[w for w in X['early']['wc'] if w['year']==y]+([X['next']['wc']] if y==2034 else [])+([X['next38']['wc']] if y==2038 else [])
        if not W:continue
        W=W[0];grp=sum(len(gg['res']) for gg in W['groups']);rounds=[len(rd['games']) for rd in W['ko']]
        start=D(y,6,r.randrange(1,15))
        gd=seq(grp,start,r,[2,3,3,4,4],[1,1,2])
        last=gd[-1]+datetime.timedelta(days=r.randrange(2,5));kd=[]
        for q in rounds:
            days=seq(q,last,r,[1,2,2,3],[1,1,2,2],0.0) if q>1 else [last]
            kd+=days;last=days[-1]+datetime.timedelta(days=r.randrange(3,6))
        kd.append(kd[-1]-datetime.timedelta(days=1))   # third-place game the day before the final
        ds=gd+kd
    elif key.startswith('qual'):
        y=int(key[4:8]);W=6;w0=D(y,2,r.randrange(1,20));ds=[]
        for i in range(n):
            k=i*W//n;ds.append(w0+datetime.timedelta(days=k*r.randrange(38,50)+r.randrange(0,6)))
        ds.sort()
    elif key.startswith('cup'):
        y=int(key[3:7]);start=D(y,8,10)+datetime.timedelta(days=r.randrange(0,60))
        ds=seq(n,start,r,[1,2,2,3],[2,3,4,5,7])
    elif key.startswith('reg'):
        y=int(meta['title'].split()[-1]);start=D(y,4,1)+datetime.timedelta(days=r.randrange(0,170))
        ds=seq(n,start,r,[1,2,3],[2,3,4,6])
    elif key.startswith(('ic','gc')):
        y=int(key[2:6]);start=D(y,6,1)+datetime.timedelta(days=r.randrange(0,120))
        ds=seq(n,start,r,[1,2,2,3],[2,3,4,5])
    else:continue
    ds=[iso(x) for x in ds];assert len(ds)==n,(key,len(ds),n)
    for gm,dt in zip(g,ds):gm[0]=dt
    DATES[key]=ds
    json.dump(d,open(f,'w'),ensure_ascii=False,separators=(',',':'))
json.dump(DATES,open(P('dates.json'),'w'),separators=(',',':'))
print(len(DATES))
