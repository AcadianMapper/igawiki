import json, random
from paths import P, comp, all_comps
D=json.load(open(P('data.json')))
T=[t for t in D['teams'] if t['aff']<=2030 and 'unassigned' not in (t['note'] or '')]
names={t['name']:t for t in T}
founders=[t['name'] for t in sorted(T,key=lambda t:-t['rating']) if t['aff']==1997]
SUR=sorted(set(p['name'].split(' ',1)[1] for p in D['players']))
GIV=['Adrian','Beatrice','Carlos','Dmitri','Elena','Farid','Grace','Hiro','Ingrid','Jamal','Katarina','Lars','Maria','Nikolai','Olumide','Priya','Quentin','Rosa','Stefan','Tomás','Ursula','Viktor','Wanjiru','Xavier','Yusuf','Zofia','Anders','Birgit','Cheng','Daniela','Emeka','Fatima','Gustavo','Hannah','Ivan','Joanna','Kwame','Lucía','Mateo','Noor','Omar','Petra','Rafael','Sanjay','Teresa','Ulrich','Vera','Wei','Yara','Zane']
rng=random.Random(1997)
def person(pool):
    return dict(n='%s %s'%(rng.choice(GIV),rng.choice(SUR)),t=rng.choice(pool))
allnames=sorted(names)
states=[n for n in allnames if names[n]['status']=='State']
# presidents: 4-year terms from 1997
pres=[];starts=[1997,2001,2005,2009,2013,2017,2021,2025,2029,2033]
used=set()
for i,y in enumerate(starts):
    pool=[f for f in founders if names[f]['status']=='State'][:12] if i<2 else states
    while True:
        p=person(pool)
        if p['t'] not in used or len(used)>len(allnames)-2:break
    used.add(p['t'])
    pres.append(dict(p,**{'from':y,'to':(y+4 if i<len(starts)-1 else None),'age':rng.randint(48,67)}))
# one early resignation and one re-election to make it less regular
pres[3]['to']=2012;pres.insert(4,dict(n='%s %s'%(rng.choice(GIV),rng.choice(SUR)),t=rng.choice(states),**{'from':2012,'to':2013,'age':60,'acting':True}))
pres[5]['from']=2013
# committees
COM=[('Executive Committee','The IGA\'s governing body between congresses. It sets the calendar, approves hosts and manages the secretariat.',1997),
('Competitions Committee','Draws up regulations for the World Cup, the confederation championships and the ranking, and approves qualifying formats.',1999),
('Referees Committee','Appoints match officials for IGA competitions and trains referees.',2000),
('Disciplinary Committee','Hears breaches of the regulations and imposes sanctions on federations, players and officials.',1999),
('Laws Committee','Maintains the laws of international play, including the scoring and mercy rules.',1997),
('Finance Committee','Prepares the budget, audits accounts and oversees solidarity payments to smaller members.',1998),
('Development Committee','Supports new and small members with coaching, grounds and youth programmes.',2003),
('Players\' Committee','Advises the Executive Committee on the calendar, welfare and eligibility.',2012)]
com=[]
for nm,ds,sy in COM:
    chair=person(states);mem=[person(states) for _ in range(rng.randint(4,6))]
    com.append(dict(name=nm,desc=ds,since=sy,chair=chair,members=mem))
# congress hosts
cong=[]
for y in range(1997,2035):
    h=rng.choice(allnames if y>2000 else founders)
    cong.append(dict(y=y,host=h))
# disciplinary cases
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
cases=[]
for i in range(48):
    y=rng.randint(1999,2034);o=rng.choice(OFF);t=rng.choice(allnames)
    while names[t]['aff']>y:t=rng.choice(allnames)
    cases.append(dict(y=y,t=t,type=o[0],detail=o[1],sanction=o[2]))
cases.sort(key=lambda c:(c['y'],c['t']))
json.dump(dict(pres=pres,com=com,cong=cong,cases=cases),open(P('gov.json'),'w'),ensure_ascii=False,separators=(',',':'))
print([(p['n'],p['t'],p['from'],p['to']) for p in pres])
