import json,datetime,os,random
from paths import P, comp, all_comps
src=open('/home/claude/map/venues_past.py').read().split('# regional')[0]
G={'__name__':'vp'};exec(src,G)
mkgame=G['mkgame'];HOME=G['HOME'];CBASE=G['CBASE'];CUR=G['CUR'];TN=G['TN']
X=json.load(open(P('extra.json')));P=json.load(open(P('past.json')))
FR=P['friendlies']+X['friendlies']
SE=sorted(X['series']+P['series'],key=lambda s:(s['year'],s['id']))
names=sorted(TN)
index={}
def base(t):
    c=CUR.get(t,'NAGC');return CBASE.get(c,26)
def build(key,items):
    # items: (a,b,pa,pb,ot,date,venue_team,second)
    rng=random.Random(key);V=[];vm={}
    games=[]
    for a,b,pa,pb,ot,date,vt,sec in items:
        k=(vt,sec)
        if k not in vm:
            h=HOME[vt];V.append(dict(n=h['second'] if sec else h['name'],c=h['city'],cap=h['cap2'] if sec else h['cap']));vm[k]=len(V)-1
        vi=vm[k]
        games.append(mkgame(a,b,pa,pb,ot,vi,date,V[vi]['cap'],base(vt),rng,(.3,.85)))
    return dict(v=V,g=games)
def save(key,d,title):
    json.dump(d,open(comp(key),'w'),ensure_ascii=False,separators=(',',':'))
    index[key]=dict(title=title,host=None,n=len(d['g']),venues=len(d['v']))
by={}
for f in FR:by.setdefault(f[0][:4],[]).append(f)
for y,L in sorted(by.items()):
    r=random.Random('frv'+y)
    save('fr'+y,build('fr'+y,[(f[1],f[2],f[3],f[4],f[5],f[0],f[1],r.random()<.15) for f in L]),y+' international friendlies')
bs={}
for s in SE:bs.setdefault(s['year'],[]).append(s)
for y,L in sorted(bs.items()):
    r=random.Random('srv%d'%y);items=[]
    for s in L:
        for m in s['matches']:
            h=m['host'] or r.choice([n for n in names if n not in(s['a'],s['b'])])
            items.append((s['a'],s['b'],m['pa'],m['pb'],m['ot'],m['date'],h,r.random()<.15))
    save('sr%d'%y,build('sr%d'%y,items),'%d friendly series'%y)
real=json.load(open(P('d/index.json')));real['comps'].update(index)
json.dump(real,open(P('d/index.json'),'w'),ensure_ascii=False,separators=(',',':'))
print(len(index),len(real['comps']))
