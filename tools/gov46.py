"""Governance and head coaches for 2043-2046: congresses, the disputed 2045 presidential
election, disciplinary rulings (including the 2046 World Cup cases), the Match Review Panel,
and head-coach spells continued to 2046 (a spell ending in 2047 means "present").
France's coach resigns during the 2046 World Cup.
Refuses to run twice.
"""
import json, random, collections
from paths import P
D=json.load(open(P('data.json')));EX=json.load(open(P('extra.json')))
GOV=json.load(open(P('gov.json')));MGR=json.load(open(P('mgr.json')))
assert not any(c['y']>=2043 for c in GOV['cong']), 'gov46 already applied'
SUR=sorted(set(p['name'].split(' ',1)[1] for p in D['players']))
GIV=['Adrian','Beatrice','Carlos','Dmitri','Elena','Farid','Grace','Hiro','Ingrid','Jamal','Katarina','Lars','Maria','Nikolai','Olumide','Priya','Quentin','Rosa','Stefan','Tomás','Ursula','Viktor','Wanjiru','Xavier','Yusuf','Zofia','Anders','Birgit','Cheng','Daniela','Emeka','Fatima','Gustavo','Hannah','Ivan','Joanna','Kwame','Lucía','Mateo','Noor','Omar','Petra','Rafael','Sanjay','Teresa','Ulrich','Vera','Wei','Yara','Zane']
gone={t['born'] for t in EX['split']['teams']}
TEAMS=[t for t in D['teams'] if t['name'] not in gone]+EX['split']['teams']
hosts=sorted(t['name'] for t in TEAMS)
N46=EX['next46'];W46=N46['wc']
rg=random.Random(2045)
# congresses: 2043 Fiji (2046 host vote), 2045 Morocco (presidential election)
CH={2043:'Fiji',2045:'Morocco'}
for y in range(2043,2047):GOV['cong'].append({'y':y,'host':CH.get(y) or rg.choice(hosts)})
GOV['pres'][-1]['to']=2045
GOV['pres'].append({'n':'Lucía Ferreyra','t':'Uruguay','from':2045,'to':None,'age':53})
GOV['com'].append({'name':'Match Review Panel','desc':'Reviews officiating at IGA tournaments and hears protests against results; set up after the Sapporo protest at the 2046 World Cup.','since':2046,
  'chair':{'n':'Hannah Brecht','t':'Germany'},
  'members':[{'n':'%s %s'%(rg.choice(GIV),rg.choice(SUR)),'t':t} for t in rg.sample(sorted(set(W46['teams'])),6)]})
OFF=[('Crowd disorder','was held responsible for crowd disorder at a home match','a fine and one match played behind closed doors'),
('Late arrival','arrived too late to start a scheduled match','a forfeit and a warning'),
('Referee abuse','had an official found guilty of abusing a referee','a ban of several matches and a fine'),
('Unpaid dues','failed to pay its annual dues for two years','suspension from competitions until the debt was settled'),
('Kit breach','broke the equipment regulations with unapproved advertising','a fine')]
new=[]
for i in range(5):
    y=rg.randint(2043,2045);o=rg.choice(OFF);new.append(dict(y=y,t=rg.choice(hosts),type=o[0],detail=o[1],sanction=o[2]))
DRAMA_CASES=[
dict(y=2044,t='Japan',type='Hosting vote',detail='had two officials found to have offered development funding to voting federations before the 2046 hosting vote without declaring it',sanction='fines for both officials; the result of the vote stood'),
dict(y=2045,t='Kenya',type='Election integrity',detail='had its president, a candidate for IGA president, found to have taken undeclared payments from a betting company',sanction='disqualification from the 2045 election and a four-year ban from IGA office'),
dict(y=2046,t='France',type='Team misconduct',detail='had its squad refuse to train before the World Cup round of 32 in a dispute over bonuses',sanction='a fine and a warning'),
dict(y=2046,t='Japan',type='Crowd disorder',detail='was held responsible for objects thrown onto the field at the end of the World Cup round of 16 against Australia',sanction='a fine and a warning'),
dict(y=2046,t='Australia',type='Touchline conduct',detail='had its head coach confront the fourth official at the end of the World Cup round of 16 against Japan',sanction='a one-match touchline ban for the coach, served in the quarter-final')]
new+=DRAMA_CASES
GOV['cases']+=sorted(new,key=lambda c:(c['y'],c['t']))
# head coaches: spells running to 2043 ("present") continue
rm=random.Random(2047);END=2047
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
HOLDERS=EX['next42']['wc']['champ']
todo=[]
for p in MGR:
    for s in p['s']:
        if s[2]==2043:
            e=max(2043,s[1]+rm.randint(2,8))
            if s[0]==HOLDERS:e=2046   # resigned during the 2046 World Cup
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
