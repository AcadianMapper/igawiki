import sys, json, random, io, contextlib, datetime
from paths import P, comp, all_comps
src=open('/home/claude/map/past98.py').read()
head=src[:src.index('# ---------- friendlies ----------')]
G0={'__name__':'p98'};exec(compile(head,'p98','exec'),G0)
setyear=G0['setyear'];tournament=G0['tournament'];ko_run=G0['G']['ko_run'];R=G0['R'];game=G0['game'];CUR=G0['CUR'];AFF=G0['AFF'];W=G0['W'];EX=G0['EX']
champs={}
for c,eds in EX['early']['cups'].items():
    for e in eds:champs.setdefault(e['year'],{})[c]=e['champ']
for c,cu in W['cups'].items():champs.setdefault(2028,{})[c]=cu['champ']
for c,cu in EX['next']['cups'].items():champs.setdefault(2032,{})[c]=cu['champ']
print({y:len(v) for y,v in champs.items()})
SEED8=[1,8,4,5,2,7,3,6]
IC=[];PAIR={}
PAIRS=[('Americas Cup','NAGC','SAGC'),('Atlantic Cup','NAGC','AGU'),('Eurasian Cup','AGU','EEGC'),('Mediterranean Cup','AGU','CONMENA'),('Silk Road Cup','EEGC','PAGF'),('Pacific Cup','PAGF','MGC'),('Sahara Cup','CONMENA','AFR'),('Southern Cross Cup','SAGC','AFR')]
def afr(ch):
    for k in ('UAFA','UGOA'):
        if k in ch:return k
    return None
for i,(nm,a,b) in enumerate(PAIRS):PAIR[nm]=dict(id=i+1,name=nm,a=a,b=b,eds=[])
iid=0
for cy in range(2004,2033,4):
    y=cy+1;setyear(y);random.seed(y*31+9)
    ch=dict(champs[cy]);ts=sorted(ch.values(),key=lambda t:-R[t])
    part=[dict(t=t,c=[k for k,v in ch.items() if v==t][0]) for t in ts]
    rounds=[]
    if len(ts)>8:
        a,b=ts[-2],ts[-1];pa,pb,ot=game(a,b);w=a if pa>pb else b
        rounds.append(dict(round='Play-in',games=[[a,b,pa,pb,bool(ot)]]));ts=ts[:7]+[w]
        ts=sorted(ts,key=lambda t:-R[t])
    slots=[ts[s-1] for s in SEED8]
    ko,champ=ko_run(slots);f=ko[-1]['games'][0];runner=f[1] if f[2]>f[3] else f[0]
    host=random.choice(ts)
    iid+=1;IC.append(dict(id=iid,year=y,host=host,teams=[p['t'] for p in part],part=part,ko=rounds+ko,champ=champ,runner=runner))
    # pairing cups, March
    for nm,a,b in PAIRS:
        ca=ch.get(a) if a!='AFR' else ch.get(afr(ch));cb=ch.get(b) if b!='AFR' else ch.get(afr(ch))
        if not ca or not cb or ca==cb:continue
        ha=random.random()<.5
        home=ca if ha else cb
        pa,pb,ot=game(ca,cb,'a' if ha else 'b')
        d=datetime.date(y,3,random.randint(8,25)).isoformat()
        PAIR[nm]['eds'].append(dict(year=y,a=ca,b=cb,ca=a if a!='AFR' else afr(ch),cb=b if b!='AFR' else afr(ch),pa=pa,pb=pb,ot=bool(ot),date=d,host=home))
GC=[]
gid=0
for y in range(2007,2032,4):
    setyear(y);random.seed(y*17+3)
    pool=sorted([n for n in CUR if AFF[n]<=y and CUR[n]!='NONE'],key=lambda t:-R[t]);cnt={};ts=[]
    for n in pool:
        c=CUR[n]
        if cnt.get(c,0)>=3:continue
        cnt[c]=cnt.get(c,0)+1;ts.append(n)
        if len(ts)==16:break
    t=tournament('IGA Global Challenge',None,y,ts,0)
    gid+=1;t['id']=gid;t['host']=random.choice(ts[:8]);t['confs']={n:CUR[n] for n in ts}
    GC.append(t)
json.dump(dict(ic=IC,pairs=list(PAIR.values()),gc=GC),open(P('cross.json'),'w'),ensure_ascii=False,separators=(',',':'))
print(len(IC),sum(len(p['eds']) for p in PAIR.values()),len(GC))
for e in IC:print(e['year'],e['host'],e['champ'],e['runner'])
for e in GC:print(e['year'],e['host'],e['champ'],e['runner'])
