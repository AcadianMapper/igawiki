import json,glob,os,re
from paths import P, comp, all_comps
H=json.load(open(P('d/home.json')))
for n,h in H.items():
    if h['name']==h['second']:h['second']=h['city']+' Memorial Stadium'
json.dump(H,open(P('d/home.json'),'w'),ensure_ascii=False,separators=(',',':'))
I=json.load(open(P('d/index.json')))
agg={};ref={}
def typ(k):
    for p in ('wc','cup','reg','fr','sr','ic','gc','qual','ter'):
        if k.startswith(p):return p
    return 'o'
fixed=0
for f in sorted(all_comps()):
    k=os.path.basename(f)[:-5]
    if k in('index','home'):continue
    d=json.load(open(f));V=d['v'];ch=False
    seen={}
    for i,v in enumerate(V):
        key=(v['n'],v['c'])
        if key in seen:
            j=seen[key];sm=i if V[i]['cap']<=V[j]['cap'] else j
            V[sm]['n']=V[sm]['c']+' Memorial Stadium';ch=True;fixed+=1
        seen[(v['n'],v['c'])]=i
    # second pass if still dup
    names=[v['n'] for v in V]
    for i,v in enumerate(V):
        if names.count(v['n'])>1 and names.index(v['n'])!=i:v['n']=v['c']+' Annex Stadium';ch=True
    if ch:json.dump(d,open(f,'w'),ensure_ascii=False,separators=(',',':'))
    t=typ(k)
    for gi,g in enumerate(d['g']):
        v=V[g[1]];y=int(g[0][:4]);a=agg.setdefault((v['n'],v['c']),dict(n=v['n'],c=v['c'],cap=0,m=0,att=0,f=9999,l=0,cp={},top=[]))
        a['cap']=max(a['cap'],v['cap']);a['m']+=1;a['att']+=g[2];a['f']=min(a['f'],y);a['l']=max(a['l'],y);a['cp'][t]=a['cp'].get(t,0)+1
        a['top'].append([k,gi,g[2],g[0]]);a['top'].sort(key=lambda x:-x[2]);del a['top'][5:]
        r=ref.setdefault(g[6],dict(i=g[6],m=0,f=9999,l=0,cp={},top=[]))
        r['m']+=1;r['f']=min(r['f'],y);r['l']=max(r['l'],y);r['cp'][t]=r['cp'].get(t,0)+1
        r['top'].append([k,gi,g[2],g[0]]);r['top'].sort(key=lambda x:-x[2]);del r['top'][5:]
S=sorted(agg.values(),key=lambda a:(-a['m'],a['n']))
for i,a in enumerate(S):a['id']=i+1
R=[dict(r,name=I['refs'][r['i']],nat=I['refc'][r['i']]) for r in sorted(ref.values(),key=lambda r:-r['m'])]
json.dump(dict(s=S,r=R),open(P('hist.json'),'w'),ensure_ascii=False,separators=(',',':'))
print(fixed,len(S),len(R),os.path.getsize(P('hist.json')))
