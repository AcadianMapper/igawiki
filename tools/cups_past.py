import json,datetime,os,random,shutil
from paths import P, comp, all_comps
src=open('/home/claude/map/venues_past.py').read().split('# regional')[0]
G={'__name__':'vp'};exec(src,G)
EXT=json.load(open(P('extra.json')))['early']['cups']
index={}
n=0
for c,eds in EXT.items():
    for e in eds:
        ms=[x for rd in e['ko'] for x in rd['games']]
        teams=sorted({t for rd in e['ko'] if rd['round']!='Play-in' for x in rd['games'] for t in x[:2]})
        host=teams[random.Random('ch%s%d'%(c,e['year'])).randrange(len(teams))]
        key='cup%d%s'%(e['year'],c)
        base=G['CBASE'].get(c,G['CBASE']['EAGU'] if c=='UAFA' else 26)
        d=G['run_home'](key,ms,datetime.date(e['year'],6,14),2,base,(.35,.85),ko_ven=host,ko_from=0)
        json.dump(d,open(comp(key),'w'),ensure_ascii=False,separators=(',',':'))
        index[key]=dict(title='%d %s cup'%(e['year'],c),host=host,n=len(d['g']),venues=len(d['v']));n+=1
real=json.load(open(P('d/index.json')));real['comps'].update(index)
json.dump(real,open(P('d/index.json'),'w'),ensure_ascii=False,separators=(',',':'))
print(n,len(real['comps']))
