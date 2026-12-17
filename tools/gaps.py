"""Fill IGAwiki known gaps (run from the repo root; reads base data from commit 9a5e5ac so it is repeatable).
- players.json: 2038 World Cup squads (key players chained from 2034), per-match 2038 scoring,
  2038 awards, and 17 depth players per squad for every World Cup 2002-2038 (flag d=1, no change to existing stats).
- scorers.json: wc2038 per-match scoring rows built from the same simulation (totals match player records).
- gov.json: congresses 2035-2038, 2037 presidential election, rulings 2035-2038.
- mgr.json: head-coach spells continued to 2038 (end 2039 = present), coaches for the 16 teams unassigned until 2030
  and the five 2035 split members; the two divided federations' spells end in 2035.
"""
import json, random, subprocess, collections
from paths import P, comp, all_comps
BASE='9a5e5ac'
def load(f):return json.loads(subprocess.check_output(['git','show',BASE+':'+f]))
D=load('data.json');EX=load('extra.json');PO=load('players.json');SCR=load('scorers.json');GOV=load('gov.json');MGR=load('mgr.json');DATES=load('dates.json')
PL=PO['p'];AW=PO['aw']
P30=D['players']
SUR=sorted(set(p['name'].split(' ',1)[1] for p in P30));INI=sorted(set(p['name'][0] for p in P30))
KEY=['QB','RB','RB','WR','WR','TE','K','DL','LB','CB','S']
DEPTH=['QB','RB','WR','WR','TE','OL','OL','OL','OL','OL','DL','DL','LB','LB','CB','S','P']
APPEAR=[.25,.7,.75,.6,.7,.97,.97,.97,.97,.97,.9,.8,.9,.8,.9,.9,1.0]
NUMR={'QB':[(1,19)],'RB':[(20,49)],'WR':[(10,19),(80,89)],'TE':[(80,89),(40,49)],'K':[(1,19)],'P':[(1,19)],'OL':[(60,79),(50,59)],'DL':[(90,99),(70,79)],'LB':[(40,59)],'CB':[(20,39)],'S':[(20,49)]}
BODY={'QB':(188,95),'RB':(180,88),'WR':(184,84),'TE':(193,108),'K':(180,80),'DL':(190,118),'LB':(187,104),'CB':(181,86),'S':(183,90),'OL':(194,140),'P':(186,92)}
# ---------- editions ----------
def games_of(w):return [g for gr in w['groups'] for g in gr['res']]+[g for rd in w['ko'] for g in rd['games']]+[w['third']]
EDS=[]
for w in EX['early']['wc']:EDS.append(dict(y=w['year'],teams=w['teams']))
EDS.append(dict(y=2030,teams=[t['name'] for t in D['teams'] if t.get('wc')]))
EDS.append(dict(y=2034,teams=EX['next']['wc']['teams']))
W38=EX['next38']['wc'];EDS.append(dict(y=2038,teams=W38['teams']))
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
# ---------- 2038 key players: chain from 2034 ----------
r=random.Random(2038)
roster={}  # team -> list of 28 player indices (11 key + 17 depth)
for t in W38['teams']:
    prev={}
    for i,p in enumerate(PL):
        if p['t']==t and any(e[0]==2034 for e in p['e']):prev.setdefault(p['pos'],[]).append(i)
    ro=[];taken=collections.Counter()
    for si,pos in enumerate(KEY):
        c=prev.get(pos,[]);k=taken[pos];taken[pos]+=1
        cand=c[k] if k<len(c) else None
        if cand is not None and len(PL[cand]['e'])<3 and r.random()<.58:idx=cand
        else:idx=newplayer(t,pos,2038,r,False)
        PL[idx]['e'].append([2038,None,0,0,0,0,0,0]);ro.append(idx)
    roster[t]=ro
for t in W38['teams']:
    for idx in roster[t]:
        e=PL[idx]['e'][-1]
        if PL[idx]['e'][:-1] and PL[idx]['e'][-2][0]==2034 and PL[idx]['e'][-2][1] not in numused[(t,2038)]:e[1]=PL[idx]['e'][-2][1];numused[(t,2038)].add(e[1])
        else:e[1]=num(t,2038,PL[idx]['pos'],r)
# ---------- depth players for every edition ----------
DEP={}  # (team,y) -> 17 indices
teams_all=sorted(set(t for e in EDS for t in e['teams']))
for t in teams_all:
    for si,pos in enumerate(DEPTH):
        rr=random.Random('dep|%s|%d'%(t,si));cur=None
        for e in EDS:
            y=e['y']
            if t not in e['teams']:
                if rr.random()<.5:cur=None
                continue
            if not(cur is not None and len(PL[cur]['e'])<3 and rr.random()<.5):cur=newplayer(t,pos,y,rr,True)
            PL[cur]['e'].append([y,num(t,y,pos,rr),0,0,0,0,0,0])
            DEP[(t,y)]=DEP.get((t,y),[])+[cur]
for t in W38['teams']:roster[t]+=DEP[(t,2038)]
def ent(i,y):return [e for e in PL[i]['e'] if e[0]==y][0]
# ---------- 2038 per-match simulation ----------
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
rs=random.Random('sim2038');SC=[]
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
                ent(q,2038)[6]+=1
            elif u<.88:
                if rs.random()<.15:sc=K[0]
                elif rs.random()<.1:sc=Dp[1]
                else:sc=K[rs.choices([1,2],weights=[.6,.4])[0]]
            else:
                sc=rs.choice([K[7],K[8],K[9],K[10],K[7],K[8],K[9],K[10],Dp[10],Dp[12],Dp[14],Dp[15]]);ent(sc,2038)[7]+=1
            add(sc,1);played.add(sc)
        if f:add(K[6],2,f)
        if xp:add(K[6],3,xp)
        for _ in range(two):sc=K[rs.choice([3,4,5,1,2])];add(sc,4)
        for _ in range(s):sc=rs.choice([K[7],K[8],Dp[10]]);add(sc,5);ent(sc,2038)[7]+=1;played.add(sc)
        for i in played:ent(i,2038)[2]+=1
        L=sorted(rows.values(),key=lambda x:ro.index(x[0]))
        for x in L:
            e=ent(x[0],2038);e[3]+=6*x[1]+3*x[2]+x[3]+2*x[4]+2*x[5];e[4]+=x[1];e[5]+=x[2]
        assert sum(6*x[1]+3*x[2]+x[3]+2*x[4]+2*x[5] for x in L)==pts
        pair.append(L)
    SC.append(pair)
SCR['wc2038']=SC
# ---------- depth appearances for 2002-2034 ----------
for e in EDS:
    y=e['y']
    if y==2038:continue
    for t in e['teams']:
        key=[i for i,p in enumerate(PL) if p['t']==t and 'd' not in p and any(x[0]==y for x in p['e'])]
        ng=max(ent(i,y)[2] for i in key)
        rr=random.Random('app|%s|%d'%(t,y))
        for si,i in enumerate(DEP[(t,y)]):
            ent(i,y)[2]=sum(1 for _ in range(ng) if rr.random()<APPEAR[si])
# ---------- 2038 awards ----------
top3={W38['champ']:'c',W38['runner']:'r',W38['thirdTeam']:'t'}
ents=[(i,PL[i],ent(i,2038)) for t in W38['teams'] for i in roster[t]]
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
AW['2038']=dict(mvp=mv,pts=pts,td=td,qb=qb,df=df,allt=allt,off=[off[0],round(off[1][1]/off[1][0],1)],dfn=[dfn[0],round(dfn[1][2]/dfn[1][0],1)])
for t in W38['teams']:
    assert sum(ent(i,2038)[3] for i in roster[t])==tf[t][1],t
# ---------- governance ----------
rg=random.Random(2035)
GIV=['Adrian','Beatrice','Carlos','Dmitri','Elena','Farid','Grace','Hiro','Ingrid','Jamal','Katarina','Lars','Maria','Nikolai','Olumide','Priya','Quentin','Rosa','Stefan','Tomás','Ursula','Viktor','Wanjiru','Xavier','Yusuf','Zofia','Anders','Birgit','Cheng','Daniela','Emeka','Fatima','Gustavo','Hannah','Ivan','Joanna','Kwame','Lucía','Mateo','Noor','Omar','Petra','Rafael','Sanjay','Teresa','Ulrich','Vera','Wei','Yara','Zane']
gone={'Caribbean Netherlands','Saint Helena, Ascension and Tristan da Cunha'}
TEAMS=[t for t in D['teams'] if t['name'] not in gone]+EX['split']['teams']
states=sorted(t['name'] for t in TEAMS if t['status']=='State')
prev_t={p['t'] for p in GOV['pres']}
GOV['pres'][-1]['to']=2037
while True:
    nt=rg.choice(states)
    if nt not in prev_t:break
GOV['pres'].append({'n':'%s %s'%(rg.choice(GIV),rg.choice(SUR)),'t':nt,'from':2037,'to':None,'age':rg.randint(50,64)})
GOV['cong']=[c for c in GOV['cong'] if c['y']<2035]
hosts=sorted(t['name'] for t in TEAMS)
for y in range(2035,2039):GOV['cong'].append({'y':y,'host':rg.choice(hosts)})
OFF=[('Ineligible player','fielded a player who was not eligible under the nationality rules','forfeit of the match and a fine'),
('Crowd disorder','was held responsible for crowd disorder at a home match','a fine and one match played behind closed doors'),
('Late arrival','arrived too late to start a scheduled match','a forfeit and a warning'),
('Referee abuse','had an official found guilty of abusing a referee','a ban of several matches and a fine'),
('Unpaid dues','failed to pay its annual dues for two years','suspension from competitions until the debt was settled'),
('Kit breach','broke the equipment regulations with unapproved advertising','a fine'),
('Misleading report','submitted an incorrect squad list for a World Cup qualifier','a fine and a reprimand'),
('Pitch invasion','was involved in a pitch invasion at a friendly','a fine'),
('Match-fixing inquiry','was investigated over irregular betting patterns, but no evidence was found','the case was dismissed'),
('Doping','had a player test positive in a confederation championship','a two-year ban for the player and the result stood')]
GOV['cases']=[c for c in GOV['cases'] if c['y']<2035]
new=[]
for i in range(7):
    y=rg.randint(2035,2038);o=rg.choice(OFF);t=rg.choice(hosts)
    while next(x for x in TEAMS if x['name']==t)['aff']>y:t=rg.choice(hosts)
    new.append(dict(y=y,t=t,type=o[0],detail=o[1],sanction=o[2]))
new.append(dict(y=2038,t=W38['host'],type='Crowd disorder',detail='was held responsible for crowd disorder at a World Cup match',sanction='a fine'))
GOV['cases']+=sorted(new,key=lambda c:(c['y'],c['t']))
# ---------- head coaches ----------
rm=random.Random(2039);END=2039
free=collections.defaultdict(list)
for p in MGR:free[p['c']].append(p)
def busy(p,f,e):return any(not(s[2]<=f or s[1]>=e) for s in p['s'])
def newcoach(team,c,y):
    p=dict(id=len(MGR)+1,n='%s. %s'%(rm.choice(GIV)[0],rm.choice(SUR)),b=y-rm.randint(40,62),c=c,s=[]);MGR.append(p);free[c].append(p);return p
def fill(team,c,y):
    while y<END:
        L=rm.randint(2,8);e=min(y+L,END);p=None
        if rm.random()<.2:
            cands=[q for q in free[c] if q['s'] and q['s'][-1][2]<=y and len(q['s'])<4 and q['s'][-1][0]!=team and not busy(q,y,e) and y-q['b']<70]
            if cands:p=rm.choice(cands)
        if p is None:p=newcoach(team,c,y)
        p['s'].append([team,y,e]);y=e
cur=[]
for p in MGR:
    for s in p['s']:
        if s[2]==2035:cur.append((p,s))
todo=[]
for p,s in sorted(cur,key=lambda x:x[1][0]):
    if s[0] in gone:continue
    e=max(2035,s[1]+rm.randint(2,8))
    if e>=2039:e=END
    s[2]=e
    if e<END:todo.append((s[0],p['c'],e))
for a in todo:fill(*a)
for t in D['teams']:
    if 'unassigned' in (t['note'] or '') and t['name'] not in gone:fill(t['name'],t['cur'],2030)
for t in EX['split']['teams']:fill(t['name'],t['cur'],2035)
# federations divided in 2035: last spell ends 2035
for t in gone:
    if not any(s[0]==t for p in MGR for s in p['s']):
        p=newcoach(t,next(x["cur"] for x in D["teams"] if x["name"]==t),2030);p['s'].append([t,2030,2035])
for p in MGR:p['s'].sort(key=lambda s:s[1])
# sanity: one coach per team-year
own=collections.Counter((s[0],y) for p in MGR for s in p['s'] for y in range(s[1],s[2]))
assert max(own.values())==1,[k for k,v in own.items() if v>1][:5]
for p in MGR:
    for a,b in zip(p['s'],p['s'][1:]):assert a[2]<=b[1],p
# ---------- write ----------
def dump(o,f):json.dump(o,open(f,'w'),ensure_ascii=False,separators=(',',':'))
dump(dict(p=PL,aw=AW),P('players.json'));dump(SCR,P('scorers.json'));dump(GOV,P('gov.json'));dump(MGR,P('mgr.json'))
print('players',len(PL),'depth',sum(1 for p in PL if p.get('d')),'coaches',len(MGR))
print('2038 MVP',PL[mv]['n'],PL[mv]['t'],ent(mv,2038),'top',[(PL[i]['n'],PL[i]['t'],ent(i,2038)[3]) for i in pts[:3]])
print('pres',GOV['pres'][-2:],'cases',len(GOV['cases']))
