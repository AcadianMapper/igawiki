"""2046 World Cup squads (28 players), per-match scoring and awards.

Key players are carried over from 2042 where possible, as gaps.py did for 2034 to 2038.
Adds to data/players.json and data/match-scorers.json; refuses to run twice.
"""
import json, random, collections
from paths import P
D=json.load(open(P('data.json')));EX=json.load(open(P('extra.json')))
PO=json.load(open(P('players.json')));SCR=json.load(open(P('scorers.json')))
PL=PO['p'];AW=PO['aw']
assert '2046' not in AW and 'wc2046' not in SCR, 'players46 already applied'
P30=D['players']
SUR=sorted(set(p['name'].split(' ',1)[1] for p in P30));INI=sorted(set(p['name'][0] for p in P30))
KEY=['QB','RB','RB','WR','WR','TE','K','DL','LB','CB','S']
DEPTH=['QB','RB','WR','WR','TE','OL','OL','OL','OL','OL','DL','DL','LB','LB','CB','S','P']
APPEAR=[.25,.7,.75,.6,.7,.97,.97,.97,.97,.97,.9,.8,.9,.8,.9,.9,1.0]
NUMR={'QB':[(1,19)],'RB':[(20,49)],'WR':[(10,19),(80,89)],'TE':[(80,89),(40,49)],'K':[(1,19)],'P':[(1,19)],'OL':[(60,79),(50,59)],'DL':[(90,99),(70,79)],'LB':[(40,59)],'CB':[(20,39)],'S':[(20,49)]}
BODY={'QB':(188,95),'RB':(180,88),'WR':(184,84),'TE':(193,108),'K':(180,80),'DL':(190,118),'LB':(187,104),'CB':(181,86),'S':(183,90),'OL':(194,140),'P':(186,92)}
def games_of(w):return [g for gr in w['groups'] for g in gr['res']]+[g for rd in w['ko'] for g in rd['games']]+[w['third']]
W38=EX['next46']['wc']   # name kept from gaps.py: the edition being filled
G38=games_of(W38)
used=collections.defaultdict(set)
for p in PL:used[p['t']].add(p['n'])
def newname(team,r):
    for _ in range(400):
        n='%s. %s'%(r.choice(INI),r.choice(SUR))
        if n not in used[team]:used[team].add(n);return n
    raise Exception('names')
numused=collections.defaultdict(set)
for p in PL:
    for e in p['e']:numused[(p['t'],e[0])].add(e[1])
def num(team,y,pos,r):
    S=numused[(team,y)]
    for _ in range(60):
        lo,hi=r.choice(NUMR[pos]);n=r.randint(lo,hi)
        if n not in S:S.add(n);return n
    c=[n for n in range(1,100) if n not in S];n=r.choice(c);S.add(n);return n
def newplayer(team,pos,fy,r,depth):
    b=BODY[pos];p=dict(n=newname(team,r),t=team,pos=pos,b=fy-r.randint(20,27),e=[],p30=None,ht=int(r.gauss(b[0],5)),wt=int(r.gauss(b[1],7)),h=r.choice('RRRL'))
    if depth:p['d']=1
    PL.append(p);return len(PL)-1
# ---------- 2046 key players: chain from 2042 ----------
r=random.Random(2046)
roster={}  # team -> list of 28 player indices (11 key + 17 depth)
for t in W38['teams']:
    prev={}
    for i,p in enumerate(PL):
        if p['t']==t and not p.get('d') and any(e[0]==2042 for e in p['e']):prev.setdefault(p['pos'],[]).append(i)
    ro=[];taken=collections.Counter()
    for si,pos in enumerate(KEY):
        c=prev.get(pos,[]);k=taken[pos];taken[pos]+=1
        cand=c[k] if k<len(c) else None
        if cand is not None and len(PL[cand]['e'])<3 and r.random()<.58:idx=cand
        else:idx=newplayer(t,pos,2046,r,False)
        PL[idx]['e'].append([2046,None,0,0,0,0,0,0]);ro.append(idx)
    roster[t]=ro
for t in W38['teams']:
    for idx in roster[t]:
        e=PL[idx]['e'][-1]
        if PL[idx]['e'][:-1] and PL[idx]['e'][-2][0]==2042 and PL[idx]['e'][-2][1] not in numused[(t,2046)]:e[1]=PL[idx]['e'][-2][1];numused[(t,2046)].add(e[1])
        else:e[1]=num(t,2046,PL[idx]['pos'],r)
# ---------- 2046 depth players: some carried over from 2042 ----------
for t in W38['teams']:
    old=[i for i,p in enumerate(PL) if p['t']==t and p.get('d') and any(e[0]==2042 for e in p['e'])]
    byp=collections.defaultdict(list)
    for i in old:byp[PL[i]['pos']].append(i)
    got=collections.Counter();dep=[]
    for si,pos in enumerate(DEPTH):
        rr=random.Random('dep46|%s|%d'%(t,si));k=got[pos];got[pos]+=1
        c=byp[pos][k] if k<len(byp[pos]) else None
        if not(c is not None and len(PL[c]['e'])<3 and rr.random()<.5):c=newplayer(t,pos,2046,rr,True)
        PL[c]['e'].append([2046,num(t,2046,pos,rr),0,0,0,0,0,0]);dep.append(c)
    roster[t]+=dep
def ent(i,y):return [e for e in PL[i]['e'] if e[0]==y][0]
# ---------- 2046 per-match simulation ----------
def decomp(pts,r):
    if pts==0:return (0,0,0,0,0)
    best=[]
    for t in range(pts//6+1):
        for f in range((pts-6*t)//3+1):
            for s in (0,1,2):
                rem=pts-6*t-3*f-2*s
                if rem<0:continue
                for two in range(t+1):
                    xp=rem-2*two
                    if 0<=xp and xp+two<=t:best.append((t,f,s,xp,two))
    assert best,pts
    w=[1.0/(1+1.5*abs(t-pts/7.0)+0.8*abs(f-1)+2.5*s+0.8*two+0.6*(t-xp-two)) for t,f,s,xp,two in best]
    return r.choices(best,weights=w)[0]
rs=random.Random('sim2046');SC=[]
tf=collections.defaultdict(lambda:[0,0,0])
for g in G38:
    a,b,pa,pb,ot=g;pair=[]
    for tm,pts,opp in ((a,pa,pb),(b,pb,pa)):
        tf[tm][0]+=1;tf[tm][1]+=pts;tf[tm][2]+=opp
        ro=roster[tm];K=ro[:11];Dp=ro[11:]
        rows={}
        def add(i,k,n=1):
            x=rows.setdefault(i,[i,0,0,0,0,0]);x[k]+=n
        played=set(K)
        for si,i in enumerate(Dp):
            if rs.random()<APPEAR[si]:played.add(i)
        t,f,s,xp,two=decomp(pts,rs)
        for _ in range(t):
            u=rs.random()
            if u<.52:
                pos=rs.choices(['WR','TE','RB'],weights=[.5,.2,.3])[0]
                bk=rs.random()<.12
                if pos=='WR':sc=(Dp[rs.choice([2,3])] if bk else K[rs.choices([3,4],weights=[.55,.45])[0]])
                elif pos=='TE':sc=Dp[4] if bk else K[5]
                else:sc=Dp[1] if bk else K[rs.choices([1,2],weights=[.6,.4])[0]]
                q=Dp[0] if (Dp[0] in played and rs.random()<.06) else K[0]
                ent(q,2046)[6]+=1
            elif u<.88:
                if rs.random()<.15:sc=K[0]
                elif rs.random()<.1:sc=Dp[1]
                else:sc=K[rs.choices([1,2],weights=[.6,.4])[0]]
            else:
                sc=rs.choice([K[7],K[8],K[9],K[10],K[7],K[8],K[9],K[10],Dp[10],Dp[12],Dp[14],Dp[15]]);ent(sc,2046)[7]+=1
            add(sc,1);played.add(sc)
        if f:add(K[6],2,f)
        if xp:add(K[6],3,xp)
        for _ in range(two):sc=K[rs.choice([3,4,5,1,2])];add(sc,4)
        for _ in range(s):sc=rs.choice([K[7],K[8],Dp[10]]);add(sc,5);ent(sc,2046)[7]+=1;played.add(sc)
        for i in played:ent(i,2046)[2]+=1
        L=sorted(rows.values(),key=lambda x:ro.index(x[0]))
        for x in L:
            e=ent(x[0],2046);e[3]+=6*x[1]+3*x[2]+x[3]+2*x[4]+2*x[5];e[4]+=x[1];e[5]+=x[2]
        assert sum(6*x[1]+3*x[2]+x[3]+2*x[4]+2*x[5] for x in L)==pts
        pair.append(L)
    SC.append(pair)
SCR['wc2046']=SC
# ---------- 2046 awards ----------
top3={W38['champ']:'c',W38['runner']:'r',W38['thirdTeam']:'t'}
ents=[(i,PL[i],ent(i,2046)) for t in W38['teams'] for i in roster[t]]
def val(p,en):return en[3]*(.6 if p["pos"]=="K" else 1)+1.5*en[6]+4*en[7]+{'c':25,'r':12,'t':6}.get(top3.get(p['t']),0)
pts=[x[0] for x in sorted(ents,key=lambda x:(-x[2][3],-x[2][4],x[0]))[:10]]
td=[x[0] for x in sorted(ents,key=lambda x:(-x[2][4],-x[2][3],x[0]))[:10]]
qb=[x[0] for x in sorted([x for x in ents if x[1]['pos']=='QB'],key=lambda x:(-x[2][6],-x[2][3],x[0]))[:5]]
mv=max(ents,key=lambda x:(val(x[1],x[2]),-x[0]))[0]
df=max([x for x in ents if x[1]['pos'] in('DL','LB','CB','S')],key=lambda x:(x[2][7],x[2][3],-x[0]))[0]
allt=[]
for pos,n in [('QB',1),('RB',2),('WR',2),('TE',1),('K',1),('DL',1),('LB',1),('CB',1),('S',1)]:
    for c in sorted([x for x in ents if x[1]['pos']==pos],key=lambda x:(-val(x[1],x[2]),x[0]))[:n]:allt.append([pos,c[0]])
off=max(tf.items(),key=lambda kv:kv[1][1]/kv[1][0]);dfn=min(tf.items(),key=lambda kv:kv[1][2]/kv[1][0])
AW['2046']=dict(mvp=mv,pts=pts,td=td,qb=qb,df=df,allt=allt,off=[off[0],round(off[1][1]/off[1][0],1)],dfn=[dfn[0],round(dfn[1][2]/dfn[1][0],1)])
for t in W38['teams']:
    assert sum(ent(i,2046)[3] for i in roster[t])==tf[t][1],t

def dump(o,f):json.dump(o,open(f,'w'),ensure_ascii=False,separators=(',',':'))
dump(PO,P('players.json'));dump(SCR,P('scorers.json'))
print('2046 MVP',PL[mv]['n'],PL[mv]['t'],'top scorer',PL[pts[0]]['n'],PL[pts[0]]['t'],ent(pts[0],2046)[3])
