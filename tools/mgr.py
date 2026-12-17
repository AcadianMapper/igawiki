import json,random
from paths import P, comp, all_comps
D=json.load(open(P('data.json')))
GOV=json.load(open(P('gov.json')))
import re
src=open('/home/claude/map/gov.py').read()
GIV=eval(re.search(r"GIV=(\[.*?\])",src,re.S).group(1))
SUR=sorted(set(p['name'].split(' ',1)[1] for p in D['players'])) if 'players' in D else None
if not SUR:
    PO=json.load(open(P('players.json')));SUR=sorted(set(p['n'].split(' ',1)[1] for p in PO['p']))
rng=random.Random(30)
teams=[t for t in D['teams'] if t['aff']<=2030 and 'unassigned' not in (t['note'] or '')]
coach=D['coaches']
people=[];free={}
def newp(team,c,y,name=None):
    n=name or '%s. %s'%(rng.choice(GIV)[0],rng.choice(SUR))
    p=dict(id=len(people)+1,n=n,b=y-rng.randint(40,62),c=c,s=[])
    people.append(p);return p
for t in teams:
    y=1998;tn=t['name'];c=t['cur']
    spans=[]
    while y<2035:
        L=rng.randint(2,8);e=min(y+L,2035);spans.append([y,e]);y=e
    # merge so one span covers 2030
    for sp in spans:
        if sp[0]<=2030<sp[1]:named=sp
    for sp in spans:
        name=coach.get(tn) if sp is named else None
        p=None
        if name is None and rng.random()<.2:
            cands=[q for q in free.get(c,[]) if q['s'][-1][2]<=sp[0]-1 and len(q['s'])<3 and q['s'][-1][0]!=tn]
            if cands:p=rng.choice(cands)
        if p is None:p=newp(tn,c,sp[0],name)
        p['s'].append([tn,sp[0],sp[1]])
        free.setdefault(c,[]).append(p)
# sort stints for reused
for p in people:
    p['s'].sort(key=lambda s:s[1])
    # remove overlaps: if overlap, shift
    for i in range(1,len(p['s'])):
        if p['s'][i][1]<p['s'][i-1][2]:p['s'][i][1]=p['s'][i-1][2]
# keep only valid stints
for p in people:p['s']=[s for s in p['s'] if s[2]>s[1]]
json.dump(people,open(P('mgr.json'),'w'),ensure_ascii=False,separators=(',',':'))
print(len(people),sum(len(p['s'])>1 for p in people))
E=[p for p in people if p['n']==coach['Canada']];print(E)
