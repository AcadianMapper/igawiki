import json, random, collections
from paths import P, comp, all_comps
D=json.load(open(P('data.json')));EX=json.load(open(P('extra.json')))
P30=D['players']
SUR=sorted(set(p['name'].split(' ',1)[1] for p in P30));INI=sorted(set(p['name'][0] for p in P30))
SLOTS=['QB','RB','RB','WR','WR','TE','K','DL','LB','CB','S']
# editions
EDS=[]
for w in EX['early']['wc']:EDS.append(dict(y=w['year'],teams=w['teams'],games=[g for gr in w['groups'] for g in gr['res']]+[g for rd in w['ko'] for g in rd['games']]+[w['third']],champ=w['champ'],runner=w['runner'],third=w['thirdTeam'],ko=w['ko']))
y30=dict(y=2030,teams=[t['name'] for t in D['teams'] if t.get('wc')],games=None,champ=D['champ'])
EDS.append(y30)
N=EX['next']['wc'];EDS.append(dict(y=2034,teams=N['teams'],games=[g for gr in N['groups'] for g in gr['res']]+[g for rd in N['ko'] for g in rd['games']]+[N['third']],champ=N['champ'],runner=N['runner'],third=N['thirdTeam'],ko=N['ko']))
ORDER=[e['y'] for e in EDS]
rng=random.Random(20260)
# players: chain per team and slot
PL=[];used_names=collections.defaultdict(set)
for p in P30:used_names[p['team']].add(p['name'])
def newname(team,r):
    for _ in range(200):
        n='%s. %s'%(r.choice(INI),r.choice(SUR))
        if n not in used_names[team]:used_names[team].add(n);return n
    return n
p30slot={}
for t in set(p['team'] for p in P30):
    ps=sorted([p for p in P30 if p['team']==t],key=lambda p:(SLOTS.index(p['pos']),p['id']))
    p30slot[t]=ps
OCC={} # (team,slotidx,year)->player index
for t in sorted(set(x for e in EDS for x in e['teams'])):
    for si,pos in enumerate(SLOTS):
        cur=None;r=random.Random('%s%d'%(t,si))
        for e in EDS:
            if t not in e['teams']:cur=None if rng.random()<.5 else cur;continue
            y=e['y']
            cont=cur is not None and len(PL[cur]['e'])<3 and r.random()<.58
            if y==2030:
                src=p30slot[t][si]
                if cont:
                    # merge prior chain player into the 2030 player
                    PL[cur]['n']=src['name'];PL[cur]['p30']=src['id'];idx=cur
                else:
                    idx=len(PL);PL.append(dict(n=src['name'],t=t,pos=pos,b=0,e=[],p30=src['id']))
                PL[idx]['e'].append([2030,src['num'],0,src['pts'],src['td'],src['fg'],src['ptd'],src['ds']])
                OCC[(t,si,y)]=idx;cur=idx;continue
            if not cont:
                idx=len(PL);PL.append(dict(n=newname(t,r),t=t,pos=pos,b=0,e=[],p30=None));cur=idx
            OCC[(t,si,y)]=cur;PL[cur]['e'].append([y,r.randint(1,99),0,0,0,0,0,0])
# birth years / bodies
for i,p in enumerate(PL):
    r=random.Random('b%d'%i);fy=p['e'][0][0];p['b']=fy-r.randint(21,27)
    base={'QB':(188,95),'RB':(180,88),'WR':(184,84),'TE':(193,108),'K':(180,80),'DL':(190,118),'LB':(187,104),'CB':(181,86),'S':(183,90)}[p['pos']]
    p['ht']=int(r.gauss(base[0],5));p['wt']=int(r.gauss(base[1],7));p['h']=r.choice('RRRL')
# fix 2030 entries: games = team games (use number of games from DATA.games)
G30=collections.Counter()
for g in D['games']:G30[g['a']]+=1;G30[g['b']]+=1
for p in PL:
    for en in p['e']:
        if en[0]==2030:en[2]=G30[p['t']]
# simulate other editions
def decompose(p,r):
    s=0;sf=0
    if p>=8 and r.random()<.03:sf=1;p-=2
    best=[]
    for t in range(0,p//6+1):
        for f in range(0,p//3+1):
            rem=p-3*f
            if 6*t<=rem<=8*t:best.append((t,f))
    if not best:return 0,0,0,0,sf
    w=[1.0/(1+abs(t-p/7.0)+0.6*abs(f-1)) for t,f in best]
    t,f=r.choices(best,weights=w)[0]
    rem=p-3*f;ex=rem-6*t  # extras 0..2 per TD
    kicks=0;two=0
    for _ in range(t):
        e=min(2,ex);
        # choose 0,1,2 extras
        c=r.choice([1,1,1,1,1,2,0]) if ex>0 else 0
        c=min(c,ex);ex-=c
        if c==1:kicks+=1
        elif c==2:two+=1
    kicks+=ex  # leftover extras as kicks (should be 0)
    return t,f,kicks,two,sf
SW={'RB':[.6,.4],'WR':[.55,.45]}
ST=collections.defaultdict(lambda:collections.defaultdict(lambda:[0,0,0,0,0,0,0]))  # (ed,team)->name... use pid
agg=collections.defaultdict(lambda:[0,0,0,0,0,0])  # (y,pid)->g,pts,td,fg,ptd,ds
teamf=collections.defaultdict(lambda:[0,0,0])  # (y,team)->games,pf,pa
for e in EDS:
    y=e['y']
    if y==2030:continue
    r=random.Random('sim%d'%y)
    roster={t:{si:OCC[(t,si,y)] for si in range(11)} for t in e['teams']}
    for a,b,pa,pb,ot in e['games']:
        for tm,pts_,opp in ((a,pa,pb),(b,pb,pa)):
            teamf[(y,tm)][0]+=1;teamf[(y,tm)][1]+=pts_;teamf[(y,tm)][2]+=opp
            ro=roster[tm];t,f,kk,two,sf=decompose(pts_,r)
            for si in range(11):agg[(y,ro[si])][0]+=1
            kid=ro[6]
            agg[(y,kid)][3]+=f;agg[(y,kid)][1]+=3*f+kk
            if sf:
                sid=ro[r.choice([7,8])];agg[(y,sid)][1]+=2;agg[(y,sid)][5]+=1
            for _ in range(t):
                u=r.random()
                if u<.52:
                    pos=r.choices(['WR','TE','RB'],weights=[.5,.2,.3])[0]
                    cand=[2,3,4,5] if False else None
                    if pos=='WR':sc=ro[r.choices([3,4],weights=SW['WR'])[0]]
                    elif pos=='TE':sc=ro[5]
                    else:sc=ro[r.choices([1,2],weights=SW['RB'])[0]]
                    agg[(y,ro[0])][4]+=1
                elif u<.88:
                    sc=ro[0] if r.random()<.15 else ro[r.choices([1,2],weights=SW['RB'])[0]]
                else:
                    sc=ro[r.choices([7,8,9,10],weights=[.12,.28,.33,.27])[0]];agg[(y,sc)][5]+=1
                agg[(y,sc)][1]+=6;agg[(y,sc)][2]+=1
            for _ in range(two):
                sc=ro[r.choice([3,4,5,1,2])];agg[(y,sc)][1]+=2
for (y,i),v in agg.items():
    for en in PL[i]['e']:
        if en[0]==y:en[2:]=[v[0],v[1],v[2],v[3],v[4],v[5]]
# awards
AW={}
def val(p,en,tw):return en[3]+1.5*en[6]+4*en[7]+(25 if tw=='c' else 12 if tw=='r' else 6 if tw=='t' else 0)
for e in EDS:
    y=e['y']
    if y==2030:continue
    top3={e['champ']:'c',e['runner']:'r',e['third']:'t'}
    ents=[]
    for i,p in enumerate(PL):
        for en in p['e']:
            if en[0]==y:ents.append((i,p,en))
    def key_pts(x):return (-x[2][3],-x[2][4],x[0])
    pts=[x[0] for x in sorted(ents,key=key_pts)[:10]]
    td=[x[0] for x in sorted(ents,key=lambda x:(-x[2][4],-x[2][3],x[0]))[:10]]
    qb=[x[0] for x in sorted([x for x in ents if x[1]['pos']=='QB'],key=lambda x:(-x[2][6],-x[2][3],x[0]))[:5]]
    mv=max(ents,key=lambda x:(val(x[1],x[2],top3.get(x[1]['t'])),-x[0]))[0]
    df=max([x for x in ents if x[1]['pos'] in('DL','LB','CB','S')],key=lambda x:(x[2][7],x[2][3],-x[0]))[0]
    allt=[]
    for pos,n in [('QB',1),('RB',2),('WR',2),('TE',1),('K',1),('DL',1),('LB',1),('CB',1),('S',1)]:
        cs=sorted([x for x in ents if x[1]['pos']==pos],key=lambda x:(-val(x[1],x[2],top3.get(x[1]['t'])),x[0]))[:n]
        for c in cs:allt.append([pos,c[0]])
    tf={t:v for (yy,t),v in teamf.items() if yy==y}
    off=max(tf.items(),key=lambda kv:kv[1][1]/kv[1][0]);dfn=min(tf.items(),key=lambda kv:kv[1][2]/kv[1][0])
    AW[str(y)]=dict(mvp=mv,pts=pts,td=td,qb=qb,df=df,allt=allt,off=[off[0],round(off[1][1]/off[1][0],1)],dfn=[dfn[0],round(dfn[1][2]/dfn[1][0],1)])
out=dict(p=PL,aw=AW)
json.dump(out,open(P('players.json'),'w'),ensure_ascii=False,separators=(',',':'))
import os
print(len(PL),os.path.getsize(P('players.json')),sum(1 for p in PL if p['p30'] is not None),sum(1 for p in PL if len(p['e'])>1))
y=AW['2018'];print([(PL[i]['n'],PL[i]['t'],PL[i]['e']) for i in [y['mvp']]+y['pts'][:3]])
# sanity: team points vs sum of player points
chk=0;bad=0
for e in EDS:
    y=e['y']
    if y in(2030,):continue
    for t in e['teams']:
        tot=sum(en[3] for p in PL if p['t']==t for en in p['e'] if en[0]==y)
        pf=teamf[(y,t)][1]
        chk+=1;bad+= (tot!=pf)
print('team point check',chk,bad)
