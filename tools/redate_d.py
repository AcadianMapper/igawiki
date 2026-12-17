import json, random, datetime, os
from paths import P, comp, all_comps
D=datetime.date
P=json.load(open(P('past.json')));X=json.load(open(P('extra.json')))
def iso(d):return d.isoformat()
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
