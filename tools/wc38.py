import sys, json, random, io, contextlib
from paths import P, comp, all_comps
sys.path.insert(0,'/home/claude/map')
with contextlib.redirect_stdout(io.StringIO()):
    import wc
W=json.load(open('/home/claude/wiki/data.json'))
EXF=P('extra.json')
old=[t for t in W['teams'] if t['aff']<=2030 and 'unassigned' not in (t['note'] or '')]
base={t['name']:wc.R[t['name']] for t in old if t['name'] in wc.R}
rnd=random.Random(3);dev={n:rnd.gauss(0,70) for n in base}
for y in range(1997,2038):
    for n in base: dev[n]=0.88*dev[n]+rnd.gauss(0,22)
r2=random.Random(777)
for t in W['teams']:
    if t['name'] not in base: base[t['name']]=t['rating']; dev[t['name']]=r2.gauss(0,50)
m=sum(base.values())/len(base);k=0.8
PAL={2034:1120,2035:1190,2036:1260,2037:1330,2038:1350}   # Palestine's planned rise to an average World Cup side
def ratings(y):
    rr=random.Random(y*7919)
    r={n:m+k*(base[n]-m)+dev[n]+rr.gauss(0,25) for n in base}
    r['Palestine']=PAL[y]+rr.gauss(0,8)
    return r
ORDER=['NAGC','SAGC','AGU','EEGC','CONMENA','UGOA','EAGU','PAGF','MGC']
cur={c:[t['name'] for t in W['teams'] if t['cur']==c] for c in ORDER}
CT={t['name']:t['cur'] for t in W['teams']}
SLOTS=dict(NAGC=6,SAGC=5,AGU=7,EEGC=7,CONMENA=5,UGOA=5,EAGU=5,PAGF=6,MGC=2)
def play(a,b,home=None):
    pa,pb,ot=wc.game(a,b,home);return [a,b,pa,pb,bool(ot)]
def gstage(gt):
    S={t:dict(W=0,L=0,PF=0,PA=0) for t in gt};res=[]
    for i in range(len(gt)):
        for j in range(i+1,len(gt)):
            g=play(gt[i],gt[j]);res.append(g)
            for t,f,x in((gt[i],g[2],g[3]),(gt[j],g[3],g[2])):
                S[t]['PF']+=f;S[t]['PA']+=x;S[t]['W' if f>x else 'L']+=1
    order=sorted(gt,key=lambda t:(-S[t]['W'],-(S[t]['PF']-S[t]['PA']),-S[t]['PF'],random.random()))
    return S,res,order
def build(seed):
    out={}
    dr37=ratings(2037);dr38=ratings(2038)
    random.seed(seed)
    cands=sorted([n for n in base if n!='Palestine'],key=lambda n:-dr38[n])[:14]
    bids=random.sample(cands,4);votes={b:random.randint(10,60) for b in bids}
    sc=sorted(votes.items(),key=lambda x:-x[1]);host=sc[0][0];out['hostvote']=[[b,v] for b,v in sc]
    saved=dict(wc.R);wc.R.update(dr37)
    qualified=[];qual={}
    for c in ORDER:
        teams=[n for n in cur[c] if n!=host]
        G=max(2,-(-len(teams)//4))
        rk=sorted(teams,key=lambda n:-dr37[n]);pots=[[] for _ in range(4)]
        for i,n in enumerate(rk):pots[min(3,i*4//len(rk))].append(n)
        for p in pots:random.shuffle(p)
        groups=[[] for _ in range(G)]
        for i,n in enumerate([n for p in pots for n in p]):
            r=i//G;gi=i%G if r%2==0 else G-1-i%G;groups[gi].append(n)
        gl=[]
        for gi,gt in enumerate(groups):
            S,res,order=gstage(gt);gl.append(dict(name=chr(65+gi),teams=gt,order=order,S=S,res=res))
        slots=SLOTS[c]-(1 if CT[host]==c else 0);pos=[]
        for g in gl:
            for i,t in enumerate(g['order']):
                s=g['S'][t];pos.append((i,-s['W']/(s['W']+s['L']),-(s['PF']-s['PA'])/(s['W']+s['L']),random.random(),t))
        pos.sort();q=[x[4] for x in pos[:slots]]
        if CT[host]==c:q=[host]+q
        qual[c]=dict(slots=SLOTS[c],host=host if CT[host]==c else None,groups=gl,qualified=q);qualified+=q
    out['qual']=qual
    if len(qualified)!=48 or 'Palestine' not in qualified:wc.R.clear();wc.R.update(saved);return None
    wc.R.clear();wc.R.update(saved);wc.R.update(dr38)
    random.seed(seed+1)
    rk=sorted(qualified,key=lambda n:-dr38[n]);pots=[rk[i*12:(i+1)*12] for i in range(4)]
    for p in pots:random.shuffle(p)
    groups=[]
    for gi in range(12):
        gt=[pots[k_][gi] for k_ in range(4)];S,res,order=gstage(gt)
        groups.append(dict(name=chr(65+gi),teams=gt,order=order,S=S,res=res))
    tl=[(g['S'][g['order'][2]],g['order'][2]) for g in groups]
    tl.sort(key=lambda x:(-x[0]['W'],-(x[0]['PF']-x[0]['PA']),-x[0]['PF'],random.random()))
    best3=[x[1] for x in tl[:8]]
    adv=[g['order'][0] for g in groups]+[g['order'][1] for g in groups]+best3
    random.shuffle(adv);cur_=[(adv[i],adv[i+1]) for i in range(0,32,2)]
    rounds=[];third=None
    while True:
        lab={16:'Round of 32',8:'Round of 16',4:'Quarter-finals',2:'Semi-finals',1:'Final'}[len(cur_)]
        res=[];win=[];lose=[]
        for a,b in cur_:
            h='a' if a==host else 'b' if b==host else None
            g=play(a,b,h);res.append(g);w=a if g[2]>g[3] else b;win.append(w);lose.append(b if w==a else a)
        rounds.append(dict(round=lab,games=res))
        if len(cur_)==1:champ=win[0];runner=lose[0];break
        if len(cur_)==2:
            third=play(lose[0],lose[1]);t3=lose[0] if third[2]>third[3] else lose[1]
        cur_=[(win[i],win[i+1]) for i in range(0,len(win),2)]
    out['wc']=dict(year=2038,n=48,host=host,teams=rk,groups=groups,best3=best3,ko=rounds,third=third,champ=champ,runner=runner,thirdTeam=t3)
    wc.R.clear();wc.R.update(saved)
    return out
def pal_finish(o):
    w=o['wc']
    for g in w['groups']:
        if 'Palestine' in g['teams']:gpos=g['order'].index('Palestine')
    last='Group stage'
    for r in w['ko']:
        if any('Palestine' in g[:2] for g in r['games']):last=r['round']
    return gpos,last
if __name__=='__main__':
    for seed in range(5000,5400):
        o=build(seed)
        if not o:continue
        gp,last=pal_finish(o)
        if last in('Round of 32',) or (last=='Group stage' and False):
            print('seed',seed,gp,last,o['wc']['host'],o['wc']['champ'],o['wc']['runner']);break
    else:raise SystemExit('no seed')
    o['seed']=seed;o['pal']=PAL
    EX=json.load(open(EXF));EX['next38']=o
    json.dump(EX,open(EXF,'w'),ensure_ascii=False,separators=(',',':'))
    print('Palestine qual group',[ (c,g['name'],g['order']) for c,q in o['qual'].items() for g in q['groups'] if 'Palestine' in g['teams']])
