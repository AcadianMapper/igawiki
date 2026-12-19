"""Governance and head coaches for 2047-2050: congresses (the 2050 hosting vote in 2047, the
2049 congress that re-elected the president and rejected a 64-team World Cup), disciplinary
rulings (including the 2050 heat case), the Player Welfare Committee set up after the 2050
heat dispute, and head-coach spells continued to 2050 (a spell ending in 2051 means "present").
Refuses to run twice.
"""
import json, random, collections
from paths import P
D=json.load(open(P('data.json')));EX=json.load(open(P('extra.json')))
GOV=json.load(open(P('gov.json')));MGR=json.load(open(P('mgr.json')))
assert not any(c['y']>=2047 for c in GOV['cong']), 'gov50 already applied'
SUR=sorted(set(p['name'].split(' ',1)[1] for p in D['players']))
GIV=['Adrian','Beatrice','Carlos','Dmitri','Elena','Farid','Grace','Hiro','Ingrid','Jamal','Katarina','Lars','Maria','Nikolai','Olumide','Priya','Quentin','Rosa','Stefan','Tomás','Ursula','Viktor','Wanjiru','Xavier','Yusuf','Zofia','Anders','Birgit','Cheng','Daniela','Emeka','Fatima','Gustavo','Hannah','Ivan','Joanna','Kwame','Lucía','Mateo','Noor','Omar','Petra','Rafael','Sanjay','Teresa','Ulrich','Vera','Wei','Yara','Zane']
gone={t['born'] for t in EX['split']['teams']}
TEAMS=[t for t in D['teams'] if t['name'] not in gone]+EX['split']['teams']
hosts=sorted(t['name'] for t in TEAMS)
N50=EX['next50'];W50=N50['wc']
rg=random.Random(2049)
# congresses: 2047 Portugal (2050 host vote), 2049 Canada (presidential election, 64-team proposal)
CH={2047:'Portugal',2049:'Canada'}
for y in range(2047,2051):GOV['cong'].append({'y':y,'host':CH.get(y) or rg.choice(hosts)})
GOV['com'].append({'name':'Player Welfare Committee','desc':'Sets rules on heat, rest days and medical cover at IGA tournaments; set up after the heat dispute at the 2050 World Cup.','since':2050,
  'chair':{'n':'Kwame Mensah','t':'Ghana'},
  'members':[{'n':'%s %s'%(rg.choice(GIV),rg.choice(SUR)),'t':t} for t in rg.sample(sorted(set(W50['teams'])),6)]})
OFF=[('Crowd disorder','was held responsible for crowd disorder at a home match','a fine and one match played behind closed doors'),
('Late arrival','arrived too late to start a scheduled match','a forfeit and a warning'),
('Referee abuse','had an official found guilty of abusing a referee','a ban of several matches and a fine'),
('Unpaid dues','failed to pay its annual dues for two years','suspension from competitions until the debt was settled'),
('Kit breach','broke the equipment regulations with unapproved advertising','a fine')]
new=[]
for i in range(5):
    y=rg.randint(2047,2049);o=rg.choice(OFF);new.append(dict(y=y,t=rg.choice(hosts),type=o[0],detail=o[1],sanction=o[2]))
new+=[
dict(y=2050,t='Spain',type='Medical protocol',detail='as tournament organiser, failed to provide the required cooling breaks at World Cup group matches played in the midday heat',sanction='a fine; knockout matches were moved to evening kick-offs'),
dict(y=2050,t='Djibouti',type='Team misconduct',detail='had its squad sit down on the field and delay the kick-off of its World Cup group match against Brazil in Cornellà, played at noon in 38 °C, in protest at the midday start',sanction='a warning')]
GOV['cases']+=sorted(new,key=lambda c:(c['y'],c['t']))
# head coaches: spells running to 2047 ("present") continue
rm=random.Random(2051);END=2051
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
todo=[]
for p in MGR:
    for s in p['s']:
        if s[2]==2047:
            e=max(2047,s[1]+rm.randint(2,8))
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
