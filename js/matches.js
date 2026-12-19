/* ---------------- all matches, elo, h2h, honours ---------------- */
var DATES={},DCN={},ALLM=[],AFTER={},RANK2={},AFTER34={},RANK34={},HR={},HRH={},HRF={},RANKY={},SNY=[];
function rat(n,y){return y<=2025?(y===2025?HR[n][0]:HRH[n][y]):HR[n][y-2025]}
function buildAll(){
  function dkey(link,comp){var m;
    if(m=link.match(/^reg-(\d+)$/))return 'reg'+m[1];
    if(m=link.match(/^wc-(\d{4})$/))return 'wc'+m[1];
    if(m=link.match(/^iga-wc(2034|2038|2042|2046|2050)$/))return 'wc'+m[1];
    if(m=link.match(/^cup(2032|2036|2040|2044|2048)-(\w+)$/))return 'cup'+m[1]+m[2];
    if(m=link.match(/^(ic|gc)-(\d{4})$/))return m[1]+m[2];
    if(link==='iga-wc2034-qual')return 'qual2033'+comp.split(' ')[0];
    if(link==='iga-wc2038-qual')return 'qual2037'+comp.split(' ')[0];
    if(link==='iga-wc2042-qual')return 'qual2041'+comp.split(' ')[0];
    if(link==='iga-wc2046-qual')return 'qual2045'+comp.split(' ')[0];
    if(link==='iga-wc2050-qual')return 'qual2049'+comp.split(' ')[0];
    return null}
  function push(date,comp,link,a,b,pa,pb,ot,kind,pre){var dk=dkey(link,comp);if(dk&&DATES[dk]){var di=DCN[dk]||0;DCN[dk]=di+1;if(DATES[dk][di])date=DATES[dk][di];else dk=null}if(!dk&&date.length===10&&!/^20(30)-/.test(date)||(!dk&&date.length===10)){var ck=comp,cn=DCN[ck]||0;DCN[ck]=cn+1;var hh=0;for(var ci=0;ci<comp.length;ci++)hh=(hh*31+comp.charCodeAt(ci))>>>0;hh=((hh^Math.imul(cn+1,2654435761))>>>0)%40;var dd=new Date(date+'T00:00:00Z');var nd=new Date(dd.getTime()+hh*86400000);if(nd.getUTCFullYear()!==dd.getUTCFullYear())nd=new Date(dd.getTime()-hh*86400000);date=nd.toISOString().slice(0,10)}ALLM.push({d:date,comp:comp,link:link,a:a,b:b,pa:pa,pb:pb,ot:!!ot,k:kind,pre:!!pre||date<'2026-01-01'})}
  DATA.order.forEach(function(c){
    DATA.qual[c].groups.forEach(function(g){g.res.forEach(function(r){push('2029-03-15',c+' World Cup qualifying','conf-'+c,r[0],r[1],r[2],r[3],false,'q')})});
    var u=DATA.cups[c];
    u.groups.forEach(function(g){g.res.forEach(function(r){push('2028-06-01',u.name+' 2028','cup-'+c,r[0],r[1],r[2],r[3],r[4],'c')})});
    u.ko.forEach(function(k){k.games.forEach(function(r){push('2028-08-01',u.name+' 2028','cup-'+c,r[0],r[1],r[2],r[3],r[4],'c')})});
    var t=u.thirdGame;push('2028-08-02',u.name+' 2028','cup-'+c,t[0],t[1],t[2],t[3],t[4],'c');
  });
  DATA.playoff.forEach(function(p){push('2030-03-20','Intercontinental playoff','iga-wc2030-qual',p.a,p.b,p.pa,p.pb,p.ot,'q')});
  DATA.order.forEach(function(c){var M=EX.more[c];
    M.nl.leagues.forEach(function(L){L.groups.forEach(function(g){g.res.forEach(function(x){push('2029-05-01',c+' Nations League','nl-'+c,x[0],x[1],x[2],x[3],x[4],'c')})})});M.nl.ko.forEach(function(k){k.games.forEach(function(x){push('2029-06-15',c+' Nations League','nl-'+c,x[0],x[1],x[2],x[3],x[4],'c')})});
    if(M.challenge){var ch=M.challenge;ch.groups.forEach(function(g){g.res.forEach(function(x){push('2028-10-01',ch.name,'cc-'+c,x[0],x[1],x[2],x[3],x[4],'c')})});ch.ko.forEach(function(k){k.games.forEach(function(x){push('2028-11-01',ch.name,'cc-'+c,x[0],x[1],x[2],x[3],x[4],'c')})})}
    var sp=M.supercup;push('2029-09-01',sp.name,'sc-'+c,sp.a,sp.b,sp.pa,sp.pb,sp.ot,'c')});
  EX.champcup.ko.forEach(function(k){k.games.forEach(function(x){push('2029-12-01','IGA Champions Cup','iga-champcup',x[0],x[1],x[2],x[3],x[4],'c')})});
  EX.regional.forEach(function(r){var d=r.year+'-09-01';r.groups.forEach(function(g){g.res.forEach(function(x){push(d,r.name+' '+r.year,'reg-'+r.id,x[0],x[1],x[2],x[3],x[4],'r')})});r.ko.forEach(function(k){k.games.forEach(function(x){push(r.year+'-10-01',r.name+' '+r.year,'reg-'+r.id,x[0],x[1],x[2],x[3],x[4],'r')})})});
  EX.friendlies.forEach(function(f){push(f[0],'Friendly','iga-friendlies',f[1],f[2],f[3],f[4],f[5],'f')});
  EX.series.forEach(function(r){r.matches.forEach(function(m){push(m.date,r.name+' '+r.year,'series-'+r.id,r.a,r.b,m.pa,m.pb,m.ot,'s')})});
  EX.annual.forEach(function(a){a.editions.forEach(function(e){e.res.forEach(function(x){push(x[5],a.name+' '+e.year,'ann-'+a.id,x[0],x[1],x[2],x[3],x[4],'a')})})});
  DATA.games.forEach(function(g){push(g.date,'2030 World Cup','match-'+g.i,g.a,g.b,g.pa,g.pb,g.ot,'w')});
  EX.early.wc.forEach(function(w){var y=w.year,cmp=y+' World Cup',lk='wc-'+y;w.groups.forEach(function(g){g.res.forEach(function(x){push(y+'-06-20',cmp,lk,x[0],x[1],x[2],x[3],x[4],'w',true)})});w.ko.forEach(function(k){k.games.forEach(function(x){push(y+'-07-10',cmp,lk,x[0],x[1],x[2],x[3],x[4],'w',true)})});var t3=w.third;push(y+'-07-15',cmp,lk,t3[0],t3[1],t3[2],t3[3],t3[4],'w',true)});
  Object.keys(EX.next.cups).forEach(function(c){var cp=EX.next.cups[c],nm=cupName(c)+' 2032';cp.ko.forEach(function(k){k.games.forEach(function(x){push('2032-08-01',nm,'cup2032-'+c,x[0],x[1],x[2],x[3],x[4],'c')})})});
  XC.ic.forEach(function(e){e.ko.forEach(function(k){k.games.forEach(function(x){push(e.year+'-11-10',e.year+' Intercontinental Cup','ic-'+e.year,x[0],x[1],x[2],x[3],x[4],'c')})})});
  XC.gc.forEach(function(e){e.groups.forEach(function(g){g.res.forEach(function(x){push(e.year+'-06-15',e.year+' Global Challenge','gc-'+e.year,x[0],x[1],x[2],x[3],x[4],'c')})});e.ko.forEach(function(k){k.games.forEach(function(x){push(e.year+'-07-20',e.year+' Global Challenge','gc-'+e.year,x[0],x[1],x[2],x[3],x[4],'c')})})});
  XC.pairs.forEach(function(p){p.eds.forEach(function(e){push(e.date,p.name+' '+e.year,'xc-'+p.id,e.a,e.b,e.pa,e.pb,e.ot,'c')})});
  Object.keys(EX.next.qual).forEach(function(c){EX.next.qual[c].groups.forEach(function(g){g.res.forEach(function(x){push('2033-03-15',c+' 2034 World Cup qualifying','iga-wc2034-qual',x[0],x[1],x[2],x[3],x[4],'q')})})});
  (function(){var N=EX.next.wc;N.groups.forEach(function(g){g.res.forEach(function(x){push('2034-06-10','2034 World Cup','iga-wc2034',x[0],x[1],x[2],x[3],x[4],'w')})});N.ko.forEach(function(k){k.games.forEach(function(x){push('2034-07-05','2034 World Cup','iga-wc2034',x[0],x[1],x[2],x[3],x[4],'w')})});var t3=N.third;push('2034-07-12','2034 World Cup','iga-wc2034',t3[0],t3[1],t3[2],t3[3],t3[4],'w')})();
  Object.keys(EX.next38.cups).forEach(function(c){var cp=EX.next38.cups[c],nm=cupName(c)+' 2036';cp.ko.forEach(function(k){k.games.forEach(function(x){push('2036-08-01',nm,'cup2036-'+c,x[0],x[1],x[2],x[3],x[4],'c')})})});
  Object.keys(EX.next38.qual).forEach(function(c){EX.next38.qual[c].groups.forEach(function(g){g.res.forEach(function(x){push('2037-03-15',c+' 2038 World Cup qualifying','iga-wc2038-qual',x[0],x[1],x[2],x[3],x[4],'q')})})});
  (function(){var N=EX.next38.wc;N.groups.forEach(function(g){g.res.forEach(function(x){push('2038-06-10','2038 World Cup','iga-wc2038',x[0],x[1],x[2],x[3],x[4],'w')})});N.ko.forEach(function(k){k.games.forEach(function(x){push('2038-07-05','2038 World Cup','iga-wc2038',x[0],x[1],x[2],x[3],x[4],'w')})});var t3=N.third;push('2038-07-12','2038 World Cup','iga-wc2038',t3[0],t3[1],t3[2],t3[3],t3[4],'w')})();
  Object.keys(EX.next42.cups).forEach(function(c){var cp=EX.next42.cups[c],nm=cupName(c)+' 2040';cp.ko.forEach(function(k){k.games.forEach(function(x){push('2040-08-01',nm,'cup2040-'+c,x[0],x[1],x[2],x[3],x[4],'c')})})});
  Object.keys(EX.next46.cups).forEach(function(c){var cp=EX.next46.cups[c],nm=cupName(c)+' 2044';cp.ko.forEach(function(k){k.games.forEach(function(x){push('2044-08-01',nm,'cup2044-'+c,x[0],x[1],x[2],x[3],x[4],'c')})})});
  Object.keys(EX.next50.cups).forEach(function(c){var cp=EX.next50.cups[c],nm=cupName(c)+' 2048';cp.ko.forEach(function(k){k.games.forEach(function(x){push('2048-08-01',nm,'cup2048-'+c,x[0],x[1],x[2],x[3],x[4],'c')})})});
  Object.keys(EX.next42.qual).forEach(function(c){EX.next42.qual[c].groups.forEach(function(g){g.res.forEach(function(x){push('2041-03-15',c+' 2042 World Cup qualifying','iga-wc2042-qual',x[0],x[1],x[2],x[3],x[4],'q')})})});
  Object.keys(EX.next46.qual).forEach(function(c){EX.next46.qual[c].groups.forEach(function(g){g.res.forEach(function(x){push('2045-03-15',c+' 2046 World Cup qualifying','iga-wc2046-qual',x[0],x[1],x[2],x[3],x[4],'q')})})});
  Object.keys(EX.next50.qual).forEach(function(c){EX.next50.qual[c].groups.forEach(function(g){g.res.forEach(function(x){push('2049-03-15',c+' 2050 World Cup qualifying','iga-wc2050-qual',x[0],x[1],x[2],x[3],x[4],'q')})})});
  (function(){var N=EX.next42.wc;N.groups.forEach(function(g){g.res.forEach(function(x){push('2042-06-10','2042 World Cup','iga-wc2042',x[0],x[1],x[2],x[3],x[4],'w')})});N.ko.forEach(function(k){k.games.forEach(function(x){push('2042-07-05','2042 World Cup','iga-wc2042',x[0],x[1],x[2],x[3],x[4],'w')})});var t3=N.third;push('2042-07-12','2042 World Cup','iga-wc2042',t3[0],t3[1],t3[2],t3[3],t3[4],'w')})();
  (function(){var N=EX.next46.wc;N.groups.forEach(function(g){g.res.forEach(function(x){push('2046-06-10','2046 World Cup','iga-wc2046',x[0],x[1],x[2],x[3],x[4],'w')})});N.ko.forEach(function(k){k.games.forEach(function(x){push('2046-07-05','2046 World Cup','iga-wc2046',x[0],x[1],x[2],x[3],x[4],'w')})});var t3=N.third;push('2046-07-12','2046 World Cup','iga-wc2046',t3[0],t3[1],t3[2],t3[3],t3[4],'w')})();
  (function(){var N=EX.next50.wc;N.groups.forEach(function(g){g.res.forEach(function(x){push('2050-06-10','2050 World Cup','iga-wc2050',x[0],x[1],x[2],x[3],x[4],'w')})});N.ko.forEach(function(k){k.games.forEach(function(x){push('2050-07-05','2050 World Cup','iga-wc2050',x[0],x[1],x[2],x[3],x[4],'w')})});var t3=N.third;push('2050-07-12','2050 World Cup','iga-wc2050',t3[0],t3[1],t3[2],t3[3],t3[4],'w')})();
  terPush();
  ALLM.sort(function(x,y){return x.d<y.d?-1:x.d>y.d?1:0});
  var E={},K={f:12,s:14,a:14,r:16,c:24,q:24,w:36};
  DATA.teams.forEach(function(t){E[t.name]=t.rating});
  ALLM.forEach(function(m){
    if(m.d>'2030-12-31'||m.pre||m.nr)return;
    var ra=E[m.a],rb=E[m.b],ex=1/(1+Math.pow(10,(rb-ra)/400)),w=m.pa>m.pb?1:0,mg=Math.log(Math.abs(m.pa-m.pb)+1)*0.6+0.6,k=K[m.k]*mg;
    E[m.a]=ra+k*(w-ex);E[m.b]=rb-k*(w-ex);
  });
  DATA.teams.forEach(function(t){AFTER[t.name]=Math.round(E[t.name])});
  DATA.teams.slice().sort(function(a,b){return AFTER[b.name]-AFTER[a.name]}).forEach(function(t,i){RANK2[t.name]=i+1});
  // full replay with year-end snapshots (2026 to LASTY)
  var E2={},GONE={};DATA.teams.forEach(function(t){E2[t.name]=t.rating;HR[t.name]=[t.rating]});EX.split.teams.forEach(function(t){E2[t.name]=t.rating;HR[t.name]=[t.rating];GONE[t.born]=1});var ALLT=DATA.teams.concat(EX.split.teams);
  SNY=[];for(var sy=2026;sy<=LASTY;sy++)SNY.push(sy);
  var si=0;
  function snap(){ALLT.forEach(function(t){HR[t.name].push(Math.round(E2[t.name]))})}
  ALLM.forEach(function(m){
    var y=+m.d.slice(0,4);if(y<2026||m.pre||m.nr)return;
    while(si<SNY.length&&y>SNY[si]){snap();si++}
    var ra=E2[m.a],rb=E2[m.b],ex=1/(1+Math.pow(10,(rb-ra)/400)),w=m.pa>m.pb?1:0,mg=Math.log(Math.abs(m.pa-m.pb)+1)*0.6+0.6,k=K[m.k]*mg;
    E2[m.a]=ra+k*(w-ex);E2[m.b]=rb-k*(w-ex);
  });
  while(si<SNY.length){snap();si++}
  ALLT.forEach(function(t){AFTER34[t.name]=HR[t.name][HR[t.name].length-1]});
  SNY.forEach(function(y,i){var r={};ALLT.filter(function(t){return !(GONE[t.name]&&y>=2035)&&(!t.born||y>=2039)}).sort(function(a,b){return HR[b.name][i+1]-HR[a.name][i+1]}).forEach(function(t,j){r[t.name]=j+1});RANKY[y]=r});
  RANK34=RANKY[LASTY];
  // history replay 1998-2025 (de-drifted so end-2025 equals the start-2026 ratings)
  var E3={},yrE={},si3=1998;DATA.teams.forEach(function(t){E3[t.name]=t.rating});
  function snap3(y){var o={};DATA.teams.forEach(function(t){o[t.name]=E3[t.name]});yrE[y]=o}
  ALLM.forEach(function(m){var y=+m.d.slice(0,4);if(y>=2026||y<1998||m.nr)return;while(si3<y){snap3(si3);si3++}
    var ra=E3[m.a],rb=E3[m.b],ex=1/(1+Math.pow(10,(rb-ra)/400)),w=m.pa>m.pb?1:0,mg=Math.log(Math.abs(m.pa-m.pb)+1)*0.6+0.6,k=K[m.k]*mg;
    E3[m.a]=ra+k*(w-ex);E3[m.b]=rb-k*(w-ex)});
  while(si3<=2025){snap3(si3);si3++}
  DATA.teams.forEach(function(t){var D=yrE[2025][t.name]-t.rating,o={1997:t.rating};for(var y=1998;y<=2025;y++)o[y]=Math.round(yrE[y][t.name]-D*(y-1997)/28);HRH[t.name]=o;
    HRF[t.name]=[];for(var y2=1997;y2<=2025;y2++)HRF[t.name].push(y2===2025?t.rating:o[y2]);HR[t.name].slice(1).forEach(function(v){HRF[t.name].push(v)})});
  for(var yy=1998;yy<=2025;yy++){var r2={};DATA.teams.filter(function(t){return t.aff<=yy}).sort(function(a,b){return HRH[b.name][yy]-HRH[a.name][yy]}).forEach(function(t,j){r2[t.name]=j+1});RANKY[yy]=r2}
}
function teamMatches(n){return ALLM.filter(function(m){return m.a===n||m.b===n})}
function honours(){
  var H={};
  function add(t,k,label){(H[t]=H[t]||{wc:[],cup:[],reg:[],ann:[],ser:[],x:[],ter:[]})[k].push(label)}
  add(DATA.champ,'wc','2030 IGA World Cup');
  EX.early.wc.forEach(function(w){add(w.champ,'wc',w.year+' IGA World Cup')});
  add(EX.next.wc.champ,'wc','2034 IGA World Cup');
  add(EX.next38.wc.champ,'wc','2038 IGA World Cup');
  add(EX.next42.wc.champ,'wc','2042 IGA World Cup');
  add(EX.next46.wc.champ,'wc','2046 IGA World Cup');
  add(EX.next50.wc.champ,'wc','2050 IGA World Cup');
  Object.keys(EX.next.cups).forEach(function(c){add(EX.next.cups[c].champ,'cup',cupName(c)+' 2032')});
  Object.keys(EX.next38.cups).forEach(function(c){add(EX.next38.cups[c].champ,'cup',cupName(c)+' 2036')});
  Object.keys(EX.next42.cups).forEach(function(c){add(EX.next42.cups[c].champ,'cup',cupName(c)+' 2040')});
  Object.keys(EX.next46.cups).forEach(function(c){add(EX.next46.cups[c].champ,'cup',cupName(c)+' 2044')});
  Object.keys(EX.next50.cups).forEach(function(c){add(EX.next50.cups[c].champ,'cup',cupName(c)+' 2048')});
  DATA.order.forEach(function(c){EX.early.cups[c].forEach(function(e){add(e.champ,'cup',DATA.cups[c].name+' '+e.year)})});
  DATA.order.forEach(function(c){add(DATA.cups[c].champ,'cup',DATA.cups[c].name+' 2028')});
  DATA.order.forEach(function(c){var M=EX.more[c];add(M.nl.champ,'cup',c+' Nations League');if(M.challenge)add(M.challenge.champ,'cup',M.challenge.name+' '+M.challenge.year);add(M.supercup.winner,'cup',M.supercup.name+' '+M.supercup.year)});
  add(EX.champcup.champ,'cup','IGA Champions Cup 2029');
  EX.regional.forEach(function(r){add(r.champ,'reg',r.name+' '+r.year)});
  XC.ic.forEach(function(e){add(e.champ,'x','Intercontinental Cup '+e.year)});
  XC.gc.forEach(function(e){add(e.champ,'x','Global Challenge '+e.year)});
  XC.pairs.forEach(function(p){p.eds.forEach(function(e){add(e.pa>e.pb?e.a:e.b,'x',p.name+' '+e.year)})});
  EX.annual.forEach(function(a){a.editions.forEach(function(e){add(e.champ,'ann',a.name+' '+e.year)})});
  EX.series.forEach(function(r){add(r.winner,'ser',r.name+' '+r.year)});
  TER.forEach(function(c){c.editions.forEach(function(e){add(e.champ,'ter',c.name+' '+e.year)})});
  return H;
}
function viewH2H(){
  var names=DATA.teams.map(function(t){return t.name}).sort();
  var opt=function(sel){return names.map(function(n){return '<option'+(n===sel?' selected':'')+'>'+esc(n)+'</option>'}).join('')};
  var h='<h1 class="t">Head-to-head</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Choose two federations to see every meeting in IGA competitions, friendlies and series.</p><p><select id="h2a" style="padding:4px">'+opt('Canada')+'</select> vs <select id="h2b" style="padding:4px">'+opt('Japan')+'</select></p><div id="h2out"></div>';
  setTimeout(function(){
    function run(){
      var a=$('#h2a').value,b=$('#h2b').value,o=$('#h2out');
      if(a===b){o.innerHTML='<p>Pick two different federations.</p>';return}
      var L=ALLM.filter(function(m){return (m.a===a&&m.b===b)||(m.a===b&&m.b===a)}),wa=0,wb=0,pa=0,pb=0;
      L.forEach(function(m){var x=m.a===a?m.pa:m.pb,y=m.a===a?m.pb:m.pa;pa+=x;pb+=y;if(x>y)wa++;else wb++});
      var t='<h2>'+T(a)+' vs '+T(b)+'</h2>';
      if(!L.length){o.innerHTML=t+'<p>These federations have not met in the simulated results.</p>';return}
      t+='<p>Played <b>'+L.length+'</b>: '+esc(a)+' won <b>'+wa+'</b>, '+esc(b)+' won <b>'+wb+'</b>. Points: '+pa+'\u2013'+pb+'.</p><table class="wt"><tr><th>Date</th><th>Competition</th><th>Home</th><th>Score</th><th>Away</th></tr>'+L.map(function(m){return '<tr><td>'+(m.d.length===10?fdate(m.d):m.d)+'</td><td class="l"><a href="#'+m.link+'">'+esc(m.comp)+'</a></td><td class="r"'+(m.pa>m.pb?' style="font-weight:700"':'')+'>'+T(m.a)+'</td><td class="c">'+sc(m.pa,m.pb,m.ot)+'</td><td class="l"'+(m.pa>m.pb?'':' style="font-weight:700"')+'>'+T(m.b)+'</td></tr>'}).join('')+'</table>';
      o.innerHTML=t+'<p><a href="#'+vsUrl(a,b)+'">Full rivalry page</a></p>';
    }
    $('#h2a').onchange=run;$('#h2b').onchange=run;run();
  },0);
  return h+footer();
}
function viewHonours(){
  var H=honours(),h='<h1 class="t">IGA honours</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Titles won in all IGA-recognised competitions. World Cups and confederation championships go back to 2002; friendlies, series, regional and cross-confederation competitions are recorded from 1998.</p><table class="wt"><tr><th>Team</th><th>World Cup</th><th>Confed. cups</th><th>Regional</th><th>Annual</th><th>Series</th><th>Cross-conf.</th><th>Territorial</th><th>Total</th></tr>';
  var L=Object.keys(H).map(function(t){var x=H[t];return {t:t,x:x,n:x.wc.length*5+x.cup.length*3+x.reg.length+x.ann.length+x.ser.length+x.x.length+x.ter.length,tot:x.wc.length+x.cup.length+x.reg.length+x.ann.length+x.ser.length+x.x.length+x.ter.length}}).sort(function(a,b){return b.n-a.n||b.tot-a.tot});
  L.forEach(function(r){var x=r.x;h+='<tr><td class="l">'+T(r.t)+'</td><td class="c">'+x.wc.length+'</td><td class="c">'+x.cup.length+'</td><td class="c">'+x.reg.length+'</td><td class="c">'+x.ann.length+'</td><td class="c">'+x.ser.length+'</td><td class="c">'+x.x.length+'</td><td class="c">'+x.ter.length+'</td><td class="c"><b>'+r.tot+'</b></td></tr>'});
  return h+'</table><p>Teams are ordered by a weighted count (World Cup 5, confederation cup 3, others 1).</p>'+footer();
}

function wcEds(){
  var r=EX.early.wc.map(function(w){var f=w.ko[w.ko.length-1].games[0];return {y:w.year,host:w.host,n:w.n,champ:w.champ,runner:w.runner,third:w.thirdTeam,f:f,link:'wc-'+w.year}});
  var f=DATA.ko[DATA.ko.length-1].games[0],t=DATA.third;
  r.push({y:2030,host:DATA.host,n:48,champ:DATA.champ,runner:f[2]>f[3]?f[1]:f[0],third:t[2]>t[3]?t[0]:t[1],f:f,link:'iga-wc2030'});
  var N=EX.next.wc,nf=N.ko[N.ko.length-1].games[0];r.push({y:2034,host:N.host,n:48,champ:N.champ,runner:N.runner,third:N.thirdTeam,f:nf,link:'iga-wc2034'});
  var N8=EX.next38.wc,nf8=N8.ko[N8.ko.length-1].games[0];r.push({y:2038,host:N8.host,n:48,champ:N8.champ,runner:N8.runner,third:N8.thirdTeam,f:nf8,link:'iga-wc2038'});
  var N2=EX.next42.wc,nf2=N2.ko[N2.ko.length-1].games[0];r.push({y:2042,host:N2.host,n:48,champ:N2.champ,runner:N2.runner,third:N2.thirdTeam,f:nf2,link:'iga-wc2042'});
  var N6=EX.next46.wc,nf6=N6.ko[N6.ko.length-1].games[0];r.push({y:2046,host:N6.host,n:48,champ:N6.champ,runner:N6.runner,third:N6.thirdTeam,f:nf6,link:'iga-wc2046'});
  var N0=EX.next50.wc,nf0=N0.ko[N0.ko.length-1].games[0];r.push({y:2050,host:N0.host,n:48,champ:N0.champ,runner:N0.runner,third:N0.thirdTeam,f:nf0,link:'iga-wc2050'});
  return r;
}
function wcOf(y){return y===2050?EX.next50.wc:y===2046?EX.next46.wc:y===2042?EX.next42.wc:y===2038?EX.next38.wc:y===2034?EX.next.wc:EX.early.wc.filter(function(x){return x.year===y})[0]}
function wcTeams(y){return y===2030?DATA.teams.filter(function(t){return t.wc}).map(function(t){return t.name}):wcOf(y).teams}
function wcDebuts(){var seen={},o={};WCYEARS.forEach(function(y){o[y]=wcTeams(y).filter(function(t){return !seen[t]});wcTeams(y).forEach(function(t){seen[t]=1})});return o}
function wcApps(name){var n=0,ti=0,ru=0;wcEds().forEach(function(e){var in_=false;if(e.y===2030)in_=!!TEAM[name].wc;else in_=wcOf(e.y).teams.indexOf(name)>=0;if(in_)n++;if(e.champ===name)ti++;if(e.runner===name)ru++});return {n:n,ti:ti,ru:ru}}
function cupName(c){return DATA.cups[c]?DATA.cups[c].name:c+' Championship'}
function cupHist(c){
  var rows=[];
  if(EX.early.cups[c])EX.early.cups[c].forEach(function(e){rows.push({y:e.year,champ:e.champ,runner:e.runner,f:e.final,link:'cup'+e.year+'-'+c})});
  if(DATA.cups[c]){var cu=DATA.cups[c],f=cu.ko[cu.ko.length-1].games[0];rows.push({y:2028,champ:cu.champ,runner:cu.runner,f:f,link:'cup-'+c})}
  var n=EX.next.cups[c];if(n)rows.push({y:2032,champ:n.champ,runner:n.runner,f:n.final,link:'cup2032-'+c});
  var n6=EX.next38.cups[c];if(n6)rows.push({y:2036,champ:n6.champ,runner:n6.runner,f:n6.final,link:'cup2036-'+c});
  var n0=EX.next42.cups[c];if(n0)rows.push({y:2040,champ:n0.champ,runner:n0.runner,f:n0.final,link:'cup2040-'+c});
  var n4=EX.next46.cups[c];if(n4)rows.push({y:2044,champ:n4.champ,runner:n4.runner,f:n4.final,link:'cup2044-'+c});
  var n8=EX.next50.cups[c];if(n8)rows.push({y:2048,champ:n8.champ,runner:n8.runner,f:n8.final,link:'cup2048-'+c});
  return '<table class="wt"><tr><th>Year</th><th>Champions</th><th>Score</th><th>Runners-up</th></tr>'+rows.map(function(r){return '<tr><td class="c">'+(r.link?'<a href="#'+r.link+'">'+r.y+'</a>':r.y)+'</td><td class="l">'+T(r.champ)+'</td><td class="c">'+sc(Math.max(r.f[2],r.f[3]),Math.min(r.f[2],r.f[3]),r.f[4])+'</td><td class="l">'+T(r.runner)+'</td></tr>'}).join('')+'</table>';
}
function histRows(y){
  var R=[['1997','The IGA is founded. '+(y[1997]||0)+' federations affiliate, including the founding powers.'],['1998',(y[1998]||0)+' more federations join.'],['1999',(y[1999]||0)+' more federations join.'],['2000','The last '+(y[2000]||0)+' members affiliate. The eight confederations are confirmed at their founding congresses.']];
  R.push(['1998','International friendlies are recorded in four windows a year from this season.']);
  (function(){var fa=EX.annual.slice().sort(function(a,b){return a.editions[0].year-b.editions[0].year})[0],fs=EX.series.slice().sort(function(a,b){return a.year-b.year})[0],fr0=EX.regional.slice().sort(function(a,b){return a.year-b.year})[0];R.push([String(fa.editions[0].year),'The first <a href="#iga-annual">annual friendly championship</a>, the <a href="#ann-'+fa.id+'">'+esc(fa.name)+'</a>, is played.']);R.push([String(fs.year),'The first <a href="#iga-series">friendly series</a>: the <a href="#series-'+fs.id+'">'+esc(fs.name)+'</a>.']);R.push([String(fr0.year),'The first <a href="#iga-regional">regional tournament</a> editions are played, starting with the <a href="#reg-'+fr0.id+'">'+esc(fr0.name)+'</a>.'])})();
  var eds=wcEds().filter(function(e){return e.y<2030}),k=0;
  for(var yr=2002;yr<=2026;yr+=2){
    if(yr%4===2){var e=eds.filter(function(x){return x.y===yr})[0];k++;
      R.push([String(yr),'The '+ordw(k)+' <a href="#iga-wchist">IGA World Cup</a>, with '+e.n+' teams, is held in '+T(e.host)+'. <a href="#wc-'+yr+'">'+esc(e.champ)+'</a> beat '+T(e.runner)+' in the final.'])}
    else{R.push([String(yr),(yr===2004?'The first <a href="#iga-cups">confederation championships</a> are played: ':'Confederation championships: ')+DATA.order.map(function(c){var e=EX.early.cups[c].filter(function(x){return x.year===yr})[0];return esc(c)+' ('+TL(e.champ)+')'}).join(', ')+'.'])}
  }
  R.push(['2026','The IGA ranking baseline for IGAwiki is set at the start of 2026, and every match from here on moves the ratings. A new round of <a href="#iga-annual">annual friendly championships</a> and <a href="#iga-series">friendly series</a> is played.']);
  R.push(['2027',EX.regional.filter(function(r){return r.year===2027}).length+' <a href="#iga-regional">regional tournaments</a> are played, among them '+EX.regional.filter(function(r){return r.year===2027}).slice(0,4).map(function(r){return '<a href="#reg-'+r.id+'">'+esc(r.name)+'</a>'}).join(', ')+'.']);
  R.push(['2028','The seventh <a href="#iga-cups">confederation championships</a>: '+DATA.order.map(function(c){return esc(DATA.cups[c].name)+' ('+TL(DATA.cups[c].champ)+')'}).join(', ')+'. '+EX.regional.filter(function(r){return r.year===2028}).length+' regional tournaments are also played.']);
  R.push(['2029','<a href="#iga-wc2030-qual">World Cup qualifying</a> is played in all eight confederations. Last friendly series of the cycle.']);
  R.push(['2030','The intercontinental playoff is played in March. The <a href="#iga-wc2030">eighth World Cup</a>, the first with 48 teams, runs '+fdate(DATA.games[0].date).replace(', 2030','')+' to '+fdate(DATA.games[DATA.games.length-1].date)+' in the '+esc(DATA.host)+'. '+TL(DATA.champ)+' win the title.']);
  R.push(['2031','The UAFA is split into the <a href="#conf-UGOA">UGOA</a> ('+members('UGOA').length+' members) and the <a href="#conf-EAGU">EAGU</a> ('+members('EAGU').length+'). Malta moves from the AGU to the EEGC, leaving both European confederations with 30 members. Sixteen previously unassigned territories join confederations.']);
  R.push(['2032','The eighth round of <a href="#iga-cups">confederation championships</a> and the first for the new confederations: '+Object.keys(EX.next.cups).map(function(c){return esc(c)+' ('+TL(EX.next.cups[c].champ)+')'}).join(', ')+'.']);
  R.push(['2036','The ninth round of <a href="#iga-cups">confederation championships</a>: '+Object.keys(EX.next38.cups).map(function(c){return esc(c)+' ('+TL(EX.next38.cups[c].champ)+')'}).join(', ')+'.']);
  R.push(['2033','<a href="#iga-wc2034-qual">World Cup qualifying</a> is played in all nine confederations. The IGA Congress awards the 2034 World Cup to '+T(EX.next.wc.host)+'.']);
  R.push(['2034','The ninth <a href="#iga-wc2034">IGA World Cup</a> is held in '+T(EX.next.wc.host)+'. '+TL(EX.next.wc.champ)+' win the title.']);
  R.push(['2037','<a href="#iga-wc2038-qual">World Cup qualifying</a> is played in all nine confederations. '+TL('Palestine')+' qualify for the first time.']);
  R.push(['2038','The tenth <a href="#iga-wc2038">IGA World Cup</a> is held in '+T(EX.next38.wc.host)+'. '+TL(EX.next38.wc.champ)+' win the title.']);
  R.push(['2039','IGA Forward, a development fund for members that have never reached a World Cup, begins. The 2042 World Cup is awarded to '+T(EX.next42.wc.host)+'. The '+GCN(2039)+' is played.']);
  R.push(['2040','The tenth round of <a href="#iga-cups">confederation championships</a>: '+Object.keys(EX.next42.cups).map(function(c){return esc(c)+' ('+TL(EX.next42.cups[c].champ)+')'}).join(', ')+'.']);
  R.push(['2041','<a href="#iga-wc2042-qual">World Cup qualifying</a> is played in all nine confederations, and '+EX.next42.debuts.length+' teams qualify for the first time.']);
  R.push(['2042','The eleventh <a href="#iga-wc2042">IGA World Cup</a> is held in '+T(EX.next42.wc.host)+', with a record '+EX.next42.debuts.length+' debutants. '+TL(EX.next42.wc.champ)+' win the title.']);
  R.push(['2043','The 2046 World Cup is awarded to '+T(EX.next46.wc.host)+' after a second ballot; the losing bid, '+T('Spain')+', alleges vote trading (see <a href="#ctrv-wc2046-hosting">2046 World Cup hosting vote</a>). The '+GCN(2043)+' is played.']);
  R.push(['2044','The eleventh round of <a href="#iga-cups">confederation championships</a>: '+Object.keys(EX.next46.cups).map(function(c){return esc(c)+' ('+TL(EX.next46.cups[c].champ)+')'}).join(', ')+'.']);
  R.push(['2045','<a href="#iga-wc2046-qual">World Cup qualifying</a> is played in all nine confederations. The presidential election is decided by two votes after a candidate is disqualified.']);
  R.push(['2046','The twelfth <a href="#iga-wc2046">IGA World Cup</a> is held in '+T(EX.next46.wc.host)+'. '+TL(EX.next46.wc.champ)+' win their first title.']);
  R.push(['2047','The 2050 World Cup is awarded to '+T(EX.next50.wc.host)+' in the first round of voting, four years after its defeat in the 2046 vote. The '+GCN(2047)+' is played.']);
  R.push(['2048','The twelfth round of <a href="#iga-cups">confederation championships</a>: '+Object.keys(EX.next50.cups).map(function(c){return esc(c)+' ('+TL(EX.next50.cups[c].champ)+')'}).join(', ')+'.']);
  R.push(['2049','<a href="#iga-wc2050-qual">World Cup qualifying</a> is played in all nine confederations, and '+EX.next50.debuts.length+' teams qualify for the first time. The congress rejects a <a href="#ctrv-wc-expansion-2049">64-team World Cup</a>.']);
  R.push(['2050','The thirteenth <a href="#iga-wc2050">IGA World Cup</a> is held in '+T(EX.next50.wc.host)+'. '+TL(EX.next50.wc.champ)+' win their first title, beating the holders '+T(EX.next50.wc.runner)+' in the final.']);
  R.push(['2035','Two territories are divided into separate members: the <a href="#Caribbean-Netherlands">Caribbean Netherlands</a> becomes Bonaire, Sint Eustatius and Saba, and <a href="#Saint-Helena-Ascension-and-Tristan-da-Cunha">Saint Helena, Ascension and Tristan da Cunha</a> becomes Saint Helena, Ascension Island and Tristan da Cunha. The IGA now has 250 members.']);
  R.sort(function(a,b){return parseInt(a[0])-parseInt(b[0])});
  return R;
}
function ordw(n){return ['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth','thirteenth','fourteenth'][n]}
function GCN(y){return '<a href="#gc-'+y+'">'+y+' Global Challenge</a>'}

function viewWC2034(){
  var N=EX.next.wc,f=N.ko[N.ko.length-1].games[0];
  var h='<h1 class="t">2034 IGA World Cup</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box('2034 IGA World Cup','',[['Host',T(N.host)],['Teams',48],['Edition','9 of '+WCYEARS.length],['Champions',T(N.champ)],['Runners-up',T(N.runner)],['Third place',T(N.thirdTeam)],['Final',T(f[0])+' '+sc(f[2],f[3],f[4])+' '+T(f[1])]]);
  h+='<p>The <b>2034 IGA World Cup</b> was the ninth edition of the tournament and the first played with nine confederations. It was held in '+T(N.host)+' with 48 teams. '+T(N.champ)+' won the title, beating '+T(N.runner)+' '+sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4])+' in the final. '+T(N.thirdTeam)+' finished third. See also the <a href="#iga-wc2034-qual">qualifying competition</a> and the <a href="#iga-wchist">World Cup history</a>.</p>';
  h+=toc([['hv','Host selection'],['qt','Qualified teams'],['gs','Group stage'],['ko','Knockout stage'],['aw','Awards'],['vn','Venues and attendance']]);
  h+='<h2 id="hv">Host selection</h2><p>The IGA Congress voted on four bids. '+T(N.host)+' won the vote.</p><table class="wt"><tr><th>Bid</th><th>Votes</th></tr>'+EX.next.hostvote.map(function(v){return '<tr><td class="l">'+T(v[0])+'</td><td class="c">'+v[1]+'</td></tr>'}).join('')+'</table>';
  h+='<h2 id="qt">Qualified teams</h2><table class="wt"><tr><th>Confederation</th><th>Places</th><th>Teams</th></tr>'+DATA.corder.map(function(c){var q=EX.next.qual[c];return '<tr><td class="l">'+C(c)+'</td><td class="c">'+q.qualified.length+'</td><td class="l">'+q.qualified.map(function(t){return T(t)}).join(', ')+'</td></tr>'}).join('')+'</table>';
  var adv={};N.ko[0].games.forEach(function(g){adv[g[0]]=1;adv[g[1]]=1});
  var off=0,kc=0;N.ko.forEach(function(r){kc+=r.games.length});
  h+='<h2 id="gs">Group stage</h2><div class="grid2">'+N.groups.map(function(g){var o=off;off+=g.res.length;return '<div><h3>Group '+g.name+'</h3>'+standings(g,{adv:function(t,i){return i<2?'adv':(adv[t]?'third':'')}})+results(g.res,{key:'wc2034',off:o})+'</div>'}).join('')+'</div>';
  h+='<h2 id="ko">Knockout stage</h2>'+bracket(N.ko,null,{key:'wc2034',off:off})+'<p>Third place: '+T(N.third[0])+' <a href="#gm-wc2034-'+(off+kc)+'">'+sc(N.third[2],N.third[3],N.third[4])+'</a> '+T(N.third[1])+'.</p>'+awardsBlock(2034)+venueBlock('wc2034')+'<div class="note">Group tables, results and player statistics for this edition are simulated.</div>';
  return h+footer();
}
function viewWC2034Qual(){
  var h='<h1 class="t">2034 IGA World Cup qualifying</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Qualifying for the <a href="#iga-wc2034">2034 World Cup</a> was played in 2033 in all nine confederations. In each confederation the members, apart from the host, played single round-robin groups of four or five. Group winners were ranked ahead of runners-up and so on, and the best-ranked teams took the confederation\'s places.</p>';
  h+='<table class="wt"><tr><th>Confederation</th><th>Places</th><th>Qualified</th></tr>'+DATA.corder.map(function(c){var q=EX.next.qual[c];return '<tr><td class="l">'+C(c)+'</td><td class="c">'+q.slots+'</td><td class="l">'+q.qualified.map(function(t){return T(t)+(t===q.host?' (hosts)':'')}).join(', ')+'</td></tr>'}).join('')+'</table>';
  DATA.corder.forEach(function(c){var q=EX.next.qual[c],qs={};q.qualified.forEach(function(t){qs[t]=1});
    var qo=0;h+='<h2>'+esc(cname(c))+'</h2><div class="grid2">'+q.groups.map(function(g){var o=qo;qo+=g.res.length;return '<div><h3>Group '+g.name+'</h3>'+standings(g,{adv:function(t,i){return qs[t]?'adv':''}})+results(g.res,{key:'qual2033'+c,off:o})+'</div>'}).join('')+'</div>'});
  return h+footer();
}
function viewWCHist(){
  var E=wcEds(),h='<h1 class="t">IGA World Cup history</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>The <b>IGA World Cup</b> has been played every four years since 2002. It began with 16 teams, grew to 32 in 2010 and to 48 in 2030, 2034 was the first played with nine confederations, 2038 saw Palestine qualify for the first time, 2042 had a record '+EX.next42.debuts.length+' debutants, 2046 was won by '+T(EX.next46.wc.champ)+' after one of the most turbulent tournaments in its history, and in 2050 '+T(EX.next50.wc.champ)+' beat them in the final in '+T(EX.next50.wc.host)+'. Editions before 2030 are recorded by group tables and knockout results only; the <a href="#iga-wc2030">2030 edition</a> is covered in full.</p>';
  h+='<table class="wt"><tr><th>Year</th><th>Host</th><th>Teams</th><th>Champions</th><th>Score</th><th>Runners-up</th><th>Third place</th></tr>'+E.map(function(e){return '<tr><td class="c"><a href="#'+e.link+'">'+e.y+'</a></td><td class="l">'+T(e.host)+'</td><td class="c">'+e.n+'</td><td class="l"><b>'+T(e.champ)+'</b></td><td class="c">'+sc(Math.max(e.f[2],e.f[3]),Math.min(e.f[2],e.f[3]),e.f[4])+'</td><td class="l">'+T(e.runner)+'</td><td class="l">'+T(e.third)+'</td></tr>'}).join('')+'</table>';
  var by={};E.forEach(function(e){var a=by[e.champ]=by[e.champ]||{w:[],r:0};a.w.push(e.y)});E.forEach(function(e){var a=by[e.runner]=by[e.runner]||{w:[],r:0};a.r++});
  h+='<h2>Results by team</h2><table class="wt"><tr><th>Team</th><th>Titles</th><th>Years won</th><th>Runners-up</th></tr>'+Object.keys(by).sort(function(a,b){return by[b].w.length-by[a].w.length||by[b].r-by[a].r}).map(function(t){return '<tr><td class="l">'+T(t)+'</td><td class="c">'+by[t].w.length+'</td><td class="l">'+by[t].w.join(', ')+'</td><td class="c">'+by[t].r+'</td></tr>'}).join('')+'</table>';
  return h+footer();
}

function compSpec(key){
  var m,G=[],title,link;
  function addG(gs){gs.forEach(function(g){g.res.forEach(function(r){G.push({st:'Group '+g.name,r:r})})})}
  function addK(ko){ko.forEach(function(rd){rd.games.forEach(function(r){G.push({st:rd.round,r:r})})})}
  if(m=key.match(/^wc(\d{4})$/)){var y=+m[1];if(y===2030)return null;var w=wcOf(y);if(!w)return null;addG(w.groups);addK(w.ko);G.push({st:'Third place',r:w.third});title=y+' IGA World Cup';link=wcLink(y)}
  else if(m=key.match(/^cup(2032|2036|2040|2044|2048)(\w+)$/)){var cu=(m[1]==='2048'?EX.next50.cups:m[1]==='2044'?EX.next46.cups:m[1]==='2040'?EX.next42.cups:m[1]==='2036'?EX.next38.cups:EX.next.cups)[m[2]];if(!cu)return null;addK(cu.ko);title=m[1]+' '+cupName(m[2]);link='cup'+m[1]+'-'+m[2]}
  else if(m=key.match(/^qual2037(\w+)$/)){var q7=EX.next38.qual[m[1]];if(!q7)return null;addG(q7.groups);title='2037 '+m[1]+' World Cup qualifying';link='iga-wc2038-qual'}
  else if(m=key.match(/^qual2041(\w+)$/)){var q1=EX.next42.qual[m[1]];if(!q1)return null;addG(q1.groups);title='2041 '+m[1]+' World Cup qualifying';link='iga-wc2042-qual'}
  else if(m=key.match(/^qual2045(\w+)$/)){var q5=EX.next46.qual[m[1]];if(!q5)return null;addG(q5.groups);title='2045 '+m[1]+' World Cup qualifying';link='iga-wc2046-qual'}
  else if(m=key.match(/^qual2049(\w+)$/)){var q9=EX.next50.qual[m[1]];if(!q9)return null;addG(q9.groups);title='2049 '+m[1]+' World Cup qualifying';link='iga-wc2050-qual'}
  else if(m=key.match(/^cup(\d{4})([A-Z]+)$/)){var ce=(EX.early.cups[m[2]]||[]).filter(function(x){return x.year===+m[1]})[0];if(!ce)return null;addK(ce.ko);title=m[1]+' '+cupName(m[2]);link='cup'+m[1]+'-'+m[2]}
  else if(m=key.match(/^fr(\d{4})$/)){EX.friendlies.filter(function(f){return f[0].slice(0,4)===m[1]}).forEach(function(f){G.push({st:'Friendly',r:[f[1],f[2],f[3],f[4],f[5]]})});title=m[1]+' international friendlies';link='iga-friendlies-'+m[1]}
  else if(m=key.match(/^sr(\d{4})$/)){EX.series.filter(function(s){return s.year===+m[1]}).forEach(function(s){s.matches.forEach(function(x,i){G.push({st:'Game '+(i+1),r:[s.a,s.b,x.pa,x.pb,x.ot],ti:s.name+' '+s.year,lk:'series-'+s.id})})});title=m[1]+' friendly series';link='iga-series'}
  else if(m=key.match(/^ic(\d{4})$/)){var ice=icOf(+m[1]);if(!ice)return null;addK(ice.ko);title=m[1]+' Intercontinental Cup';link='ic-'+m[1]}
  else if(m=key.match(/^gc(\d{4})$/)){var gce=gcOf(+m[1]);if(!gce)return null;addG(gce.groups);addK(gce.ko);title=m[1]+' Global Challenge';link='gc-'+m[1]}
  else if(m=key.match(/^qual2033(\w+)$/)){var q=EX.next.qual[m[1]];if(!q)return null;addG(q.groups);title='2033 '+m[1]+' World Cup qualifying';link='iga-wc2034-qual'}
  else if(/^ter\d+_\d{4}$/.test(key))return terSpec(key);
  else if(m=key.match(/^reg(\d+)$/)){var r=EX.regional.filter(function(x){return x.id===+m[1]})[0];if(!r)return null;addG(r.groups);addK(r.ko);title=r.name+' '+r.year;link='reg-'+r.id}
  else return null;
  return {G:G,title:title,link:link};
}
function mmss(sec){return Math.floor(sec/60)+':'+('0'+(sec%60)).slice(-2)}
function ordq(i){return ['first','second','third','fourth','overtime'][i]}
function venueTable(D){
  var cnt={},att={},hi=null,tot=0;
  D.g.forEach(function(g,i){cnt[g[1]]=(cnt[g[1]]||0)+1;att[g[1]]=(att[g[1]]||0)+g[2];tot+=g[2];if(!hi||g[2]>D.g[hi][2])hi=i});
  var h='<div class="scroll"><table class="wt"><tr><th>Stadium</th><th>City</th><th>Capacity</th><th>Matches</th><th>Average attendance</th></tr>'+D.v.map(function(v,i){return cnt[i]?'<tr><td class="l">'+stadLink(v.n,v.c)+'</td><td class="l">'+esc(v.c)+'</td><td class="c">'+v.cap.toLocaleString('en-US')+'</td><td class="c">'+cnt[i]+'</td><td class="c">'+Math.round(att[i]/cnt[i]).toLocaleString('en-US')+'</td></tr>':''}).join('')+'</table></div>';
  return '<p>The '+D.g.length+' matches drew a total of '+tot.toLocaleString('en-US')+' spectators, an average of '+Math.round(tot/D.g.length).toLocaleString('en-US')+'. The highest attendance was '+D.g[hi][2].toLocaleString('en-US')+' at '+esc(D.v[D.g[hi][1]].n)+'.</p>'+h;
}
function venueBlock(key){fillAsync('vn-'+key,key,venueTable);return '<h2 id="vn">Venues and attendance</h2><div id="vn-'+key+'"><p>Loading…</p></div>'}
function gmRecap(a,b,qa,qb,ot,stg){
  var tot=function(q){return q.reduce(function(x,y){return x+y},0)},pa=tot(qa),pb=tot(qb),t='';
  var fq=-1;for(var i=0;i<qa.length;i++){if(qa[i]+qb[i]>0){fq=i;break}}
  if(fq>=0){t+=(qa[fq]>0&&qb[fq]===0?T(a)+' scored first, ':qb[fq]>0&&qa[fq]===0?T(b)+' scored first, ':'Both sides scored in the '+ordq(fq)+' quarter, ');t=t.replace(/, $/,'');if(qa[fq]===0||qb[fq]===0)t+=' in the '+ordq(fq)+' quarter';t+='. '}
  var ha=qa[0]+qa[1],hb=qb[0]+qb[1];
  t+=ha===hb?'The teams were level at '+ha+'–'+hb+' at half-time. ':T(ha>hb?a:b)+' led '+Math.max(ha,hb)+'–'+Math.min(ha,hb)+' at half-time. ';
  var th=qa[2],tb=qb[2];
  if(!ot&&((ha>hb)!==(pa>pb)&&ha!==hb))t+='The second half turned the game around. ';
  var win=pa>pb?a:b,lose=pa>pb?b:a,mg=Math.abs(pa-pb);
  if(ot){var w2=qa[4]>0?a:b;t+='The teams were level after four quarters, and '+T(w2)+' won in overtime. '}
  else t+=T(win)+' won '+Math.max(pa,pb)+'–'+Math.min(pa,pb)+(mg<=8?', a one-score game':mg<=21?', a comfortable win':', a heavy defeat for '+T(lose))+'. ';
  if(pa===0||pb===0)t+=T(pa===0?a:b)+' were held scoreless. ';
  return t;
}
function viewGM(key,n){
  var sp=compSpec(key),h;
  if(!sp||!sp.G[n])return '<h1 class="t">No article</h1>'+footer();
  var e=sp.G[n],ttl=e.ti||sp.title,lnk=e.lk||sp.link,r=e.r,a=r[0],b=r[1],pa=r[2],pb=r[3],ot=r[4];
  h='<h1 class="t">'+esc(a)+' vs '+esc(b)+' ('+esc(e.st)+')</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  if(!DX.c[key]){loadComp(key,function(){if(location.hash.slice(1)==='gm-'+key+'-'+n)route()});return h+'<p>Loading match details…</p>'+footer()}
  var D=DX.c[key],g=D.g[n],v=D.v[g[1]],I=DX.idx,rf=I.refs[g[6]];
  h+=box(esc(ttl)+' '+esc(e.st),'',[['Competition','<a href="#'+lnk+'">'+esc(ttl)+'</a>'],['Stage',esc(e.st)],['Date',fdate(g[0])],['Stadium',stadLink(v.n,v.c)],['City',esc(v.c)],['Attendance',g[2].toLocaleString('en-US')],['Score',T(a)+' '+sc(pa,pb,ot)+' '+T(b)],['Kick-off',g[3]+' local'],['Weather',I.conds[g[4]]+(g[4]===6?'':', '+g[5]+' °C')],['Referee','<a href="#ref-'+g[6]+'">'+esc(rf)+'</a>'+' ('+T(I.refc[g[6]])+')']]);
  var win=pa>pb?a:b;
  h+='<p>The <b>'+esc(a)+' vs '+esc(b)+'</b> match of the <a href="#'+lnk+'">'+esc(ttl)+'</a> ('+esc(/^Group /.test(e.st)?e.st:e.st.charAt(0).toLowerCase()+e.st.slice(1))+') was played on '+fdate(g[0])+' at '+esc(v.n)+' in '+esc(v.c)+' in front of '+g[2].toLocaleString('en-US')+' spectators. '+T(win)+' won '+Math.max(pa,pb)+'–'+Math.min(pa,pb)+(ot?' in overtime':'')+'.</p>';
  h+='<h2>Match report</h2><p>'+gmRecap(a,b,g[7],g[8],ot,e.st)+'</p>';
  var cols=['1','2','3','4'].concat(ot?['OT']:[]).concat(['Total']);
  h+='<h2>Scoring by quarter</h2><table class="wt"><tr><th>Team</th>'+cols.map(function(c){return '<th>'+c+'</th>'}).join('')+'</tr><tr><td class="l">'+T(a)+'</td>'+g[7].map(function(x){return '<td class="c">'+x+'</td>'}).join('')+'<td class="c"><b>'+pa+'</b></td></tr><tr><td class="l">'+T(b)+'</td>'+g[8].map(function(x){return '<td class="c">'+x+'</td>'}).join('')+'<td class="c"><b>'+pb+'</b></td></tr></table>';
  var A=g[9],B=g[10],R=[['Total yards',0],['Passing yards',1],['Rushing yards',2],['First downs',3],['Turnovers',4],['Sacks taken',5]];
  h+='<h2>Team statistics</h2><table class="wt"><tr><th>'+esc(a)+'</th><th>Statistic</th><th>'+esc(b)+'</th></tr>'+R.map(function(x){return '<tr><td class="c">'+A[x[1]]+'</td><td class="c"><b>'+x[0]+'</b></td><td class="c">'+B[x[1]]+'</td></tr>'}).join('')+'<tr><td class="c">'+mmss(A[12])+'</td><td class="c"><b>Time of possession</b></td><td class="c">'+mmss(B[12])+'</td></tr><tr><td class="c">'+A[11]+'/'+A[10]+'</td><td class="c"><b>Pass completions</b></td><td class="c">'+B[11]+'/'+B[10]+'</td></tr><tr><td class="c">'+A[8]+'/'+A[9]+'</td><td class="c"><b>Third-down conversions</b></td><td class="c">'+B[8]+'/'+B[9]+'</td></tr><tr><td class="c">'+A[6]+'–'+A[7]+'</td><td class="c"><b>Penalties–yards</b></td><td class="c">'+B[6]+'–'+B[7]+'</td></tr></table>';
  h+=scoreBlock(key,n,a,b);
  return h+'<p><a href="#'+TEAM[a].slug+'">'+esc(a)+'</a> · <a href="#'+TEAM[b].slug+'">'+esc(b)+'</a> · <a href="#'+lnk+'">'+esc(ttl)+'</a></p>'+footer();
}

function cupAwards(key,year,games,champ,runner){
  var pf={},pa={},n={};
  games.forEach(function(g){[[g[0],g[2],g[3]],[g[1],g[3],g[2]]].forEach(function(x){pf[x[0]]=(pf[x[0]]||0)+x[1];pa[x[0]]=(pa[x[0]]||0)+x[2];n[x[0]]=(n[x[0]]||0)+1})});
  var seed=0;for(var i=0;i<key.length;i++)seed=(seed*31+key.charCodeAt(i))%9973;
  function pick(team,pos,k){
    var c=(OPT[team]||[]).filter(function(i){var p=PO.p[i];return !p.d&&(year>=2036||p.e[0][0]<2038)&&pos.indexOf(p.pos)>=0&&p.e.some(function(e){return Math.abs(e[0]-year)<=6})});
    return c.length?c[(seed+k*7)%c.length]:null;
  }
  var tn=Object.keys(pf),offT=tn.filter(function(t){return n[t]>=2}).sort(function(a,b){return pf[b]/n[b]-pf[a]/n[a]})[0],defT=tn.filter(function(t){return n[t]>=2}).sort(function(a,b){return pa[a]/n[a]-pa[b]/n[b]})[0];
  var rows=[],mv=pick(champ,['QB','RB','WR'],1),ts=pick(offT,['K'],2)||pick(offT,['RB'],2),bq=pick(runner,['QB'],3)||pick(champ,['QB'],3),df=pick(defT,['DL','LB','CB','S'],4);
  if(mv!==null)rows.push(['Most valuable player',OP(mv)+', '+T(champ)]);
  if(ts!==null)rows.push(['Top scorer',OP(ts)+', '+T(PO.p[ts].t)+' ('+Math.round(pf[offT]*(.42+(seed%17)/100))+' points)']);
  if(bq!==null)rows.push(['Best quarterback',OP(bq)+', '+T(PO.p[bq].t)]);
  if(df!==null)rows.push(['Best defensive player',OP(df)+', '+T(defT)]);
  if(offT)rows.push(['Best offence',T(offT)+' ('+(pf[offT]/n[offT]).toFixed(1)+' points per match)']);
  if(defT)rows.push(['Best defence',T(defT)+' ('+(pa[defT]/n[defT]).toFixed(1)+' points allowed per match)']);
  if(!rows.length)return '';
  return '<h2 id="aw">Awards</h2><table class="wt full"><tr><th>Award</th><th>Winner</th></tr>'+rows.map(function(r){return '<tr><td class="l">'+r[0]+'</td><td class="l">'+r[1]+'</td></tr>'}).join('')+'</table><p><small>Awards go to the key players of each squad tracked by IGAwiki.</small></p>';
}
function cupGames(ko){var o=[];ko.forEach(function(rd){rd.games.forEach(function(g){o.push(g)})});return o}
function viewCupEd(c,y){
  var cu=EX.early.cups[c].filter(function(x){return x.year===y})[0],f=cu.final,key='cup'+y+c,nm=cupName(c);
  var h='<h1 class="t">'+esc(nm)+' '+y+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box(esc(nm)+' '+y,'',[['Confederation',C(c)],['Year',y],['Teams',cu.size],['Champions',T(cu.champ)],['Runners-up',T(cu.runner)],['Final',T(f[0])+' '+sc(f[2],f[3],f[4])+' '+T(f[1])]]);
  h+='<p>The <b>'+esc(nm)+' '+y+'</b> was a continental championship of the '+C(c)+', played by '+cu.size+' teams in a single-elimination format. '+T(cu.champ)+' won the title, beating '+T(cu.runner)+' '+sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4])+' in the final.</p>';
  h+=toc([['ko','Knockout stage'],['aw','Awards'],['vn','Venues and attendance']]);
  h+='<h2 id="ko">Knockout stage</h2>'+bracket(cu.ko,null,{key:key,off:0});
  h+=cupAwards(key,y,cupGames(cu.ko),cu.champ,cu.runner);
  h+=venueBlock(key);
  return h+'<p><a href="#conf-'+c+'">'+esc(cname(c))+'</a> \u00b7 <a href="#iga-cups">All confederation cups</a></p>'+footer();
}
function viewCup32(c,Y){
  Y=Y||2032;var cu=(Y===2048?EX.next50.cups:Y===2044?EX.next46.cups:Y===2040?EX.next42.cups:Y===2036?EX.next38.cups:EX.next.cups)[c],f=cu.final,key='cup'+Y+c,nm=cupName(c),host=null,wcl='<a href="#'+wcLink(Y+2)+'">'+(Y+2)+' World Cup</a>';
  var h='<h1 class="t">'+esc(nm)+' '+Y+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box(esc(nm)+' '+Y,'',[['Confederation',C(c)],['Year',Y],['Teams',cu.size],['Champions',T(cu.champ)],['Runners-up',T(cu.runner)],['Final',T(f[0])+' '+sc(f[2],f[3],f[4])+' '+T(f[1])]]);
  h+='<p>The <b>'+esc(nm)+' '+Y+'</b> was the confederation championship of the '+C(c)+', played by '+cu.size+' teams in a single-elimination format. '+T(cu.champ)+' won the title, beating '+T(cu.runner)+' '+sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4])+' in the final. The winners and finalists helped decide places for the '+wcl+'.</p>';
  h+='<h2>Knockout stage</h2>'+bracket(cu.ko,null,{key:key,off:0});
  h+=cupAwards(key,Y,cupGames(cu.ko),cu.champ,cu.runner);
  h+=venueBlock(key);
  return h+'<p><a href="#conf-'+c+'">'+esc(cname(c))+'</a> · <a href="#iga-cups">All confederation cups</a></p>'+footer();
}

var POSN={QB:'quarterback',RB:'running back',WR:'wide receiver',TE:'tight end',OL:'offensive lineman',K:'kicker',P:'punter',DL:'defensive lineman',LB:'linebacker',CB:'cornerback',S:'safety'};
var POSO=['QB','RB','WR','TE','OL','K','P','DL','LB','CB','S'];
function wcLink(y){y=+y;return y===2030?'iga-wc2030':y===2034?'iga-wc2034':y===2038?'iga-wc2038':y===2042?'iga-wc2042':y===2046?'iga-wc2046':y===2050?'iga-wc2050':'wc-'+y}
function OP(i){var p=PO.p[i];return '<a href="#opl-'+i+'">'+esc(p.n)+'</a>'}
function opBorn(p){if(p.p30!==null&&DET.players&&DET.players[p.p30])return +DET.players[p.p30].born.slice(0,4);return p.b}
function opCareer(p){var r={g:0,pts:0,td:0,fg:0,ptd:0,ds:0};p.e.forEach(function(e){r.g+=e[2];r.pts+=e[3];r.td+=e[4];r.fg+=e[5];r.ptd+=e[6];r.ds+=e[7]});return r}
function opHonours(i){
  var out=[];
  Object.keys(PO.aw).forEach(function(y){var a=PO.aw[y];if(a.mvp===i)out.push(y+' World Cup: most valuable player');if(a.pts[0]===i)out.push(y+' World Cup: top scorer');if(a.td[0]===i)out.push(y+' World Cup: most touchdowns');if(a.qb[0]===i)out.push(y+' World Cup: best quarterback');if(a.df===i)out.push(y+' World Cup: best defensive player');if(a.allt.some(function(x){return x[1]===i}))out.push(y+' World Cup: all-tournament team')});
  return out;
}
function opFinish(t,y){
  if(y===2030)return TEAM[t].wc||'';
  return wcFinishIn(wcOf(y),t)||'';
}
function viewOPlayer(i){
  var p=PO.p[i],h='<h1 class="t">'+esc(p.n)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>',tm=TEAM[p.t],c=opCareer(p),ys=p.e.map(function(e){return e[0]}),hon=opHonours(i),dp=p.p30!==null&&DET.players?DET.players[p.p30]:null;
  var ht=dp?dp.ht:p.ht,wt=dp?dp.wt:p.wt,hand=dp?dp.hand:(p.h==='L'?'Left':'Right'),born=opBorn(p);
  var rows=[['Nationality',T(p.t)],['Position',POSN[p.pos]],['Born',dp?fdate(dp.born):born],['Height',(ht/100).toFixed(2)+' m ('+inch(ht)+')'],['Weight',wt+' kg'],['Handedness',hand],{h:'World Cup career'},['Tournaments',ys.join(', ')],['Matches',c.g],['Points',c.pts],['Touchdowns',c.td]];
  if(c.fg)rows.push(['Field goals',c.fg]);if(c.ptd)rows.push(['TD passes',c.ptd]);if(c.ds)rows.push(['Defensive scores',c.ds]);
  rows=rows.concat(lgPlayerRows(i));
  if(hon.length){rows.push({h:'Honours'});rows.push(['Awards',hon.length+' ('+hon.slice(0,3).map(function(x){return esc(x.replace(' World Cup',''))}).join('; ')+(hon.length>3?'…':'')+')'])}
  h+=box(esc(p.n),flagImg(tm.flag).replace('class="fl"','class="fl" style="width:72px;height:54px"'),rows);
  h+='<p><b>'+esc(p.n)+'</b> (born '+born+') is a '+POSN[p.pos]+' who played for <a href="#'+tm.slug+'">'+esc(p.t)+'</a> at '+(ys.length>1?ys.length+' IGA World Cups, between '+ys[0]+' and '+ys[ys.length-1]:'the '+ys[0]+' IGA World Cup')+'. '+(c.pts===0?'The player made '+c.g+' appearance'+(c.g===1?'':'s')+' in the finals'+(p.d?' as a member of the squad beyond the eleven key players':'')+' and did not score':'Over '+c.g+' matches the player scored '+c.pts+' points')+(c.td?', including '+c.td+' touchdowns':'')+(c.fg?(c.td?' and ':', including ')+c.fg+' field goals':'')+'.'+(c.ptd?' As quarterback '+esc(p.n)+' threw '+c.ptd+' touchdown passes.':'')+'</p>';
  h+=lgPlayerText(i);
  if(hon.length)h+='<h2>Honours</h2><ul>'+hon.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>';
  h+='<h2>World Cup record</h2><table class="wt full"><tr><th>Tournament</th><th>Team result</th><th>No.</th><th>Matches</th><th>Points</th><th>TD</th><th>FG</th><th>TD passes</th></tr>'+p.e.map(function(e){var y=e[0],lk=wcLink(y);return '<tr><td class="c"><a href="#'+lk+'">'+y+'</a></td><td class="l">'+esc(opFinish(p.t,y))+'</td><td class="c">'+e[1]+'</td><td class="c">'+e[2]+'</td><td class="c">'+e[3]+'</td><td class="c">'+e[4]+'</td><td class="c">'+e[5]+'</td><td class="c">'+e[6]+'</td></tr>'}).join('')+'</table>';
  h+='<p>Squads: '+ys.map(function(y){return '<a href="#wcsq-'+y+'-'+tm.slug+'">'+y+'</a>'}).join(' \u00b7 ')+'.</p>';
  if(p.p30!==null)h+='<p>See also: <a href="#pl-'+p.p30+'">2030 World Cup scoring log</a>.</p>';
  return h+'<p><a href="#'+tm.slug+'">'+esc(p.t)+'</a></p>'+footer();
}
function awardsBlock(y){
  var a=PO.aw[String(y)];if(!a)return '';
  return '<h2 id="aw">Awards</h2><table class="wt full"><tr><th>Award</th><th>Winner</th></tr><tr><td class="l">Most valuable player</td><td class="l">'+OP(a.mvp)+', '+T(PO.p[a.mvp].t)+'</td></tr><tr><td class="l">Top scorer</td><td class="l">'+OP(a.pts[0])+', '+T(PO.p[a.pts[0]].t)+' ('+PO.p[a.pts[0]].e.filter(function(e){return e[0]===y})[0][3]+' points)</td></tr><tr><td class="l">Best quarterback</td><td class="l">'+OP(a.qb[0])+', '+T(PO.p[a.qb[0]].t)+'</td></tr><tr><td class="l">Best defensive player</td><td class="l">'+OP(a.df)+', '+T(PO.p[a.df].t)+'</td></tr><tr><td class="l">Best offence</td><td class="l">'+T(a.off[0])+' ('+a.off[1]+' points per match)</td></tr><tr><td class="l">Best defence</td><td class="l">'+T(a.dfn[0])+' ('+a.dfn[1]+' points allowed per match)</td></tr></table><p><a href="#wcaw-'+y+'">Full awards, all-tournament team and statistical leaders</a> \u00b7 <a href="#wcsq-'+y+'">Squads</a>.</p>';
}
function viewWCAw(y){
  var a=PO.aw[String(y)];if(!a)return '<h1 class="t">No article</h1>'+footer();
  function ent(i){return PO.p[i].e.filter(function(e){return e[0]===y})[0]}
  function lst(ids,cols){return '<table class="wt full"><tr><th>#</th><th>Player</th><th>Team</th>'+cols.map(function(c){return '<th>'+c[0]+'</th>'}).join('')+'</tr>'+ids.map(function(i,k){var e=ent(i);return '<tr><td class="c">'+(k+1)+'</td><td class="l">'+OP(i)+'</td><td class="l">'+T(PO.p[i].t)+'</td>'+cols.map(function(c){return '<td class="c">'+e[c[1]]+'</td>'}).join('')+'</tr>'}).join('')+'</table>'}
  var h='<h1 class="t">'+y+' IGA World Cup awards and statistics</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Part of the <a href="#'+wcLink(y)+'">'+y+' IGA World Cup</a>. Points: touchdown 6, kick 1, two-point try 2, field goal 3, safety 2. Each team named a squad of 28 players; see the <a href="#wcsq-'+y+'">'+y+' World Cup squads</a>.</p>';
  h+=awardsBlock(y).replace(/<p><a href="#wcaw[^]*$/,'');
  h+='<h2>All-tournament team</h2><table class="wt full"><tr><th>Pos.</th><th>Player</th><th>Team</th><th>Points</th></tr>'+a.allt.map(function(x){var e=ent(x[1]);return '<tr><td class="c">'+x[0]+'</td><td class="l">'+OP(x[1])+'</td><td class="l">'+T(PO.p[x[1]].t)+'</td><td class="c">'+e[3]+'</td></tr>'}).join('')+'</table>';
  h+='<h2>Top scorers</h2>'+lst(a.pts,[['Pts',3],['TD',4],['FG',5]]);
  h+='<h2>Most touchdowns</h2>'+lst(a.td,[['TD',4],['Pts',3]]);
  h+='<h2>Touchdown passes</h2>'+lst(a.qb,[['TD passes',6],['Pts',3]]);
  return h+footer();
}
function pastStars(n){
  var L=(OPT[n]||[]).map(function(i){return {i:i,c:opCareer(PO.p[i])}}).sort(function(a,b){return b.c.pts-a.c.pts}).slice(0,10);
  if(!L.length)return '';
  return collapse('World Cup players since 2002 (top 10 of '+OPT[n].length+' by career points)','<table class="wt full"><tr><th>Player</th><th>Pos.</th><th>World Cups</th><th>Points</th><th>TD</th></tr>'+L.map(function(x){var p=PO.p[x.i];return '<tr><td class="l">'+OP(x.i)+'</td><td class="c">'+p.pos+'</td><td class="l"><small>'+p.e.map(function(e){return e[0]}).join(', ')+'</small></td><td class="c">'+x.c.pts+'</td><td class="c">'+x.c.td+'</td></tr>'}).join('')+'</table><p>World Cup squads: '+sqYears(n).map(function(y){return '<a href="#wcsq-'+y+'-'+TEAM[n].slug+'">'+y+'</a>'}).join(' \u00b7 ')+'</p>',false);
}
function viewWCEd(y){
  var w=EX.early.wc.filter(function(x){return x.year===y})[0];if(!w)return '<h1 class="t">No article</h1>'+footer();
  var f=w.ko[w.ko.length-1].games[0],k=EX.early.wc.indexOf(w)+1;
  var h='<h1 class="t">'+y+' IGA World Cup</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box(y+' IGA World Cup','',[['Host',T(w.host)],['Teams',w.n],['Edition',k+' of '+WCYEARS.length],['Champions',T(w.champ)],['Runners-up',T(w.runner)],['Third place',T(w.thirdTeam)],['Final',T(f[0])+' '+sc(f[2],f[3],f[4])+' '+T(f[1])]]);
  h+='<p>The <b>'+y+' IGA World Cup</b> was the '+ordw(k)+' edition of the tournament. It was held in '+T(w.host)+' with '+w.n+' teams. '+T(w.champ)+' won the title, beating '+T(w.runner)+' '+sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4])+' in the final, and '+T(w.thirdTeam)+' finished third. See the <a href="#iga-wchist">World Cup history</a> for all editions.</p>';
  h+=toc([['gs','Group stage'],['ko','Knockout stage'],['aw','Awards'],['vn','Venues and attendance']]);
  var adv={};w.ko[0].games.forEach(function(g){adv[g[0]]=1;adv[g[1]]=1});
  var off=0,kc=0;w.ko.forEach(function(r){kc+=r.games.length});
  h+='<h2 id="gs">Group stage</h2><div class="grid2">'+w.groups.map(function(g){var o=off;off+=g.res.length;return '<div><h3>Group '+g.name+'</h3>'+standings(g,{adv:function(t,i){return i<2?'adv':''}})+results(g.res,{key:'wc'+y,off:o})+'</div>'}).join('')+'</div>';
  h+='<h2 id="ko">Knockout stage</h2>'+bracket(w.ko,null,{key:'wc'+y,off:off})+'<p>Third place: '+T(w.third[0])+' <a href="#gm-wc'+y+'-'+(off+kc)+'">'+sc(w.third[2],w.third[3],w.third[4])+'</a> '+T(w.third[1])+'.</p>'+awardsBlock(y)+venueBlock('wc'+y)+'<div class="note">Group tables, results and player statistics for this edition are simulated.</div>';
  return h+footer();
}
function viewTimeline(){
  EX.regional.filter(function(r){return r.year===2027}).forEach(function(r){});
  var h='<h1 class="t">Timeline of the IGA</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  function row(y,t){return '<tr><td class="c" style="white-space:nowrap">'+y+'</td><td class="l">'+t+'</td></tr>'}
  var rows=histRows(infoYear()).map(function(r){return row(r[0],r[1])}).join('');
  return h+'<table class="wt"><tr><th>Year</th><th>Events</th></tr>'+rows+'</table>'+footer();
}
function viewGlossary(){
  var g=[['Aggregate','The total score over the two legs of a tie.'],['Confederation','One of the nine continental groups of IGA members (eight until 2030).'],['Federation','A national or territorial member of the IGA.'],['Friendly','A match that is not part of a competition. It does not affect qualifying.'],['Golden score','The first score in extra time decides a level tie.'],['Mercy rule','A lead is capped at about 35 points.'],['Play-in','A single match that decides the last places in a confederation cup.'],['Playoff','The intercontinental match series that decides the last two World Cup places.'],['Rating','A number that estimates a team\'s strength. See the <a href="#iga-ranking">ranking</a>.'],['Round-robin','Every team plays every other team once.'],['Series','Three friendlies between two teams for a named trophy.']];
  return '<h1 class="t">Glossary</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><table class="wt"><tr><th>Term</th><th>Meaning</th></tr>'+g.map(function(x){return '<tr><td class="l"><b>'+x[0]+'</b></td><td class="l">'+x[1]+'</td></tr>'}).join('')+'</table>'+footer();
}
function didYouKnow(){
  var G=DATA.games,f=[],big=G.slice().sort(function(a,b){return Math.abs(b.pa-b.pb)-Math.abs(a.pa-a.pb)})[0],att=G.slice().sort(function(a,b){return b.att-a.att})[0],H=honours(),best=Object.keys(H).sort(function(a,b){var x=H[a],y=H[b];return (y.wc.length+y.cup.length+y.reg.length+y.ann.length+y.ser.length+y.x.length)-(x.wc.length+x.cup.length+x.reg.length+x.ann.length+x.ser.length+x.x.length)})[0];
  f.push('... that the biggest win at the 2030 World Cup was <a href="#match-'+big.i+'">'+esc(big.a)+' '+sc(big.pa,big.pb,big.ot)+' '+esc(big.b)+'</a>?');
  (function(){var A=wcAll(),b=A.G.slice().sort(function(x,y){return Math.abs(y.pa-y.pb)-Math.abs(x.pa-x.pb)})[0];f.push('... that the largest winning margin in World Cup history is '+Math.abs(b.pa-b.pb)+' points, in <a href="#'+b.lk+'">'+esc(b.a)+' '+sc(b.pa,b.pb,b.ot)+' '+esc(b.b)+'</a> in '+b.y+'?')})();
  f.push('... that the biggest crowd at the 2030 World Cup was '+att.att.toLocaleString('en-US')+' for <a href="#match-'+att.i+'">'+esc(att.a)+' vs '+esc(att.b)+'</a>?');
  f.push('... that '+TL(best)+' have won more IGA titles than any other federation (see <a href="#iga-honours">honours</a>)?');
  f.push('... that the IGA has recognised '+EX.regional.length+' regional tournaments and '+EX.friendlies.length+' friendlies?');
  var up=oldTeams().sort(function(a,b){return (AFTER[b.name]-b.rating)-(AFTER[a.name]-a.rating)})[0];
  f.push('... that '+TL(up.name)+' gained the most rating points since 2026 ('+(AFTER[up.name]-up.rating>0?'+':'')+(AFTER[up.name]-up.rating)+')?');
  return '<ul>'+f.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>';
}


/* ---------------- World Cup squads ---------------- */
function sqYears(n){var y={};(OPT[n]||[]).forEach(function(i){PO.p[i].e.forEach(function(e){y[e[0]]=1})});return Object.keys(y).map(Number).sort()}
function sqList(y,n){
  var L=(OPT[n]||[]).filter(function(i){return PO.p[i].e.some(function(e){return e[0]===y})}).map(function(i){return {i:i,p:PO.p[i],e:PO.p[i].e.filter(function(e){return e[0]===y})[0]}});
  L.sort(function(a,b){return POSO.indexOf(a.p.pos)-POSO.indexOf(b.p.pos)||(a.p.d?1:0)-(b.p.d?1:0)||a.e[1]-b.e[1]});return L;
}
function sqTable(y,n){
  var L=sqList(y,n);
  return '<div class="scroll"><table class="wt full"><tr><th>No.</th><th>Pos.</th><th>Player</th><th>Born</th><th>Matches</th><th>Points</th><th>TD</th><th>FG</th></tr>'+L.map(function(x){return '<tr><td class="c">'+x.e[1]+'</td><td class="c">'+x.p.pos+'</td><td class="l">'+OP(x.i)+(x.p.d?'':' <small>(key)</small>')+'</td><td class="c">'+opBorn(x.p)+'</td><td class="c">'+x.e[2]+'</td><td class="c">'+x.e[3]+'</td><td class="c">'+x.e[4]+'</td><td class="c">'+x.e[5]+'</td></tr>'}).join('')+'</table></div>';
}
function sqTeams(y){var t={};PO.p.forEach(function(p){if(p.e.some(function(e){return e[0]===y}))t[p.t]=1});return Object.keys(t).sort()}
function viewWCSquads(y,slug){
  var tms=sqTeams(y);if(!tms.length)return null;
  var lk=wcLink(y),h;
  if(slug){
    var t=BYSLUG[slug];if(!t||tms.indexOf(t.name)<0)return null;
    var L=sqList(y,t.name),res=opFinish(t.name,y);
    h='<h1 class="t">'+esc(t.name)+' squad, '+y+' World Cup</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
    h+='<p>'+T(t.name)+' named a squad of '+L.length+' players for the <a href="#'+lk+'">'+y+' IGA World Cup</a>.'+(res?' Result: '+esc(res)+'.':'')+' Players marked <i>key</i> are the eleven tracked in the scoring records of earlier tournaments.</p>';
    h+=sqTable(y,t.name);
    var ys=sqYears(t.name);
    h+='<p>Other squads: '+ys.filter(function(q){return q!==y}).map(function(q){return '<a href="#wcsq-'+q+'-'+slug+'">'+q+'</a>'}).join(' \u00b7 ')+' \u00b7 <a href="#wcsq-'+y+'">All '+y+' squads</a></p>';
    return h+'<p><a href="#'+t.slug+'">'+esc(t.name)+'</a></p>'+footer();
  }
  h='<h1 class="t">'+y+' IGA World Cup squads</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+='<p>Each of the '+tms.length+' teams at the <a href="#'+lk+'">'+y+' IGA World Cup</a> named a squad of 28 players: the eleven key players and seventeen others, including the offensive line and a punter. '+(y<2038?'Scoring records cover the eleven key players only, so the other members of the squad show appearances but no points.':'Every scoring play of the tournament is recorded, including those by players outside the eleven key positions.')+'</p>';
  h+=toc(tms.map(function(n,i){return ['s'+i,n]}));
  tms.forEach(function(n,i){h+='<h2 id="s'+i+'">'+esc(n)+'</h2><p><small><a href="#wcsq-'+y+'-'+TEAM[n].slug+'">Squad page</a> \u00b7 result: '+esc(opFinish(n,y)||'\u2013')+'</small></p>'+sqTable(y,n)});
  return h+footer();
}
