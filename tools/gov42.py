"""Governance and head coaches for 2039-2042: congresses, the 2041 presidential election
(the 2037 president is re-elected), disciplinary rulings, the IGA Forward Committee, and
head-coach spells continued to 2042 (a spell ending in 2043 means "present").
Refuses to run twice.
"""
import json, random, collections
from paths import P
D=json.load(open(P('data.json')));EX=json.load(open(P('extra.json')))
GOV=json.load(open(P('gov.json')));MGR=json.load(open(P('mgr.json')))
assert not any(c['y']>=2039 for c in GOV['cong']), 'gov42 already applied'
SUR=sorted(set(p['name'].split(' ',1)[1] for p in D['players']))
GIV=['Adrian','Beatrice','Carlos','Dmitri','Elena','Farid','Grace','Hiro','Ingrid','Jamal','Katarina','Lars','Maria','Nikolai','Olumide','Priya','Quentin','Rosa','Stefan','Tomás','Ursula','Viktor','Wanjiru','Xavier','Yusuf','Zofia','Anders','Birgit','Cheng','Daniela','Emeka','Fatima','Gustavo','Hannah','Ivan','Joanna','Kwame','Lucía','Mateo','Noor','Omar','Petra','Rafael','Sanjay','Teresa','Ulrich','Vera','Wei','Yara','Zane']
gone={t['born'] for t in EX['split']['teams']}
TEAMS=[t for t in D['teams'] if t['name'] not in gone]+EX['split']['teams']
hosts=sorted(t['name'] for t in TEAMS)
N42=EX['next42'];FW=N42['forward']
rg=random.Random(2041)
# presidents: the 2037 president serves on (re-elected in 2041); nothing to change in GOV['pres']
for y in range(2039,2043):GOV['cong'].append({'y':y,'host':N42['wc']['host'] if y==2039 else rg.choice(hosts)})
GOV['com'].append({'name':'IGA Forward Committee','desc':'Runs the IGA Forward development fund for members that have never reached a World Cup.','since':2039,
  'chair':{'n':'%s %s'%(rg.choice(GIV),rg.choice(SUR)),'t':rg.choice(FW)},
  'members':[{'n':'%s %s'%(rg.choice(GIV),rg.choice(SUR)),'t':t} for t in rg.sample(FW,6)]})
OFF=[('Crowd disorder','was held responsible for crowd disorder at a home match','a fine and one match played behind closed doors'),
('Late arrival','arrived too late to start a scheduled match','a forfeit and a warning'),
('Referee abuse','had an official found guilty of abusing a referee','a ban of several matches and a fine'),
('Unpaid dues','failed to pay its annual dues for two years','suspension from competitions until the debt was settled'),
('Kit breach','broke the equipment regulations with unapproved advertising','a fine'),
('Doping','had a player test positive in a confederation championship','a two-year ban for the player and the result stood')]
new=[]
for i in range(6):
    y=rg.randint(2039,2042);o=rg.choice(OFF);new.append(dict(y=y,t=rg.choice(hosts),type=o[0],detail=o[1],sanction=o[2]))
t=rg.choice(FW)
new.append(dict(y=2040,t=t,type='Grant misuse',detail='was found to have spent part of its IGA Forward grant outside the approved programme',sanction='repayment of the grant and a reprimand'))
GOV['cases']+=sorted(new,key=lambda c:(c['y'],c['t']))
# head coaches: spells running to 2039 ("present") continue
rm=random.Random(2043);END=2043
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
CUR={t['name']:t['cur'] for t in TEAMS}
todo=[]
for p in MGR:
    for s in p['s']:
        if s[2]==2039:
            e=max(2039,s[1]+rm.randint(2,8))
            if e>=END:e=END
            s[2]=e
            if e<END:todo.append((s[0],p['c'],e))
for a in sorted(todo):fill(*a)
for p in MGR:p['s'].sort(key=lambda s:s[1])
own=collections.Counter((s[0],y) for p in MGR for s in p['s'] for y in range(s[1],s[2]))
assert max(own.values())==1
cur=collections.Counter(s[0] for p in MGR for s in p['s'] if s[2]==END)
assert all(cur[t]==1 for t in hosts),[t for t in hosts if cur[t]!=1][:5]
def dump(o,f):json.dump(o,open(f,'w'),ensure_ascii=False,separators=(',',':'))
dump(GOV,P('gov.json'));dump(MGR,P('mgr.json'))
print('coaches',len(MGR),'cases',len(GOV['cases']))
