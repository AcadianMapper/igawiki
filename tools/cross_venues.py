import json,datetime
from paths import P, comp, all_comps
src=open('/home/claude/map/venues_past.py').read().split('# regional')[0]
G={'__name__':'vp'};exec(src,G)
X=json.load(open(P('cross.json')))
index={}
def save(key,d,title,host):
    json.dump(d,open(comp(key),'w'),ensure_ascii=False,separators=(',',':'))
    index[key]=dict(title=title,host=host,n=len(d['g']),venues=len(d['v']))
for e in X['ic']:
    ms=[g for rd in e['ko'] for g in rd['games']]
    save('ic%d'%e['year'],G['run_home']('ic%d'%e['year'],ms,datetime.date(e['year'],11,6),2,26,(.4,.9),ko_ven=e['host'],ko_from=0),'%d Intercontinental Cup'%e['year'],e['host'])
for e in X['gc']:
    ms=[r for g in e['groups'] for r in g['res']]+[g for rd in e['ko'] for g in rd['games']]
    save('gc%d'%e['year'],G['run_home']('gc%d'%e['year'],ms,datetime.date(e['year'],6,10),3,26,(.4,.9),ko_ven=e['host'],ko_from=0),'%d Global Challenge'%e['year'],e['host'])
real=json.load(open(P('d/index.json')));real['comps'].update(index)
json.dump(real,open(P('d/index.json'),'w'),ensure_ascii=False,separators=(',',':'))
print(len(index),len(real['comps']))
