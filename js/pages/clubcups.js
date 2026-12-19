/* ---------------- continental club championships (data/clubcups/, built by tools/clubcups.py) ----------------
   Routes: iga-clubs (all competitions), ccc-<KEY> (competition), ccc-<KEY>-<year> (edition), ccm-<KEY>-<year>-<n> (match).
   Clubs are numbers ti*1000+ci: ti indexes LG.order (data/leagues/index.json), ci the club in that league's file. */
var CC=null,CCF={},CCP={};
var CCTXT={
  NAGC:'The NAGC Club Champions Cup was set up by the North American Gridiron Confederation in 1999, two years after the IGA was founded, so that the champions of its member leagues could meet each other every year. The professional leagues of the United States, Canada and Mexico had played occasional exhibition games against each other before then, and the smaller Caribbean leagues pressed for a competition that would give their champions games against stronger clubs.',
  SAGC:'The Copa Continental de Clubes was first played in 2000. The South American Gridiron Confederation modelled it on the NAGC Club Champions Cup, launched a year earlier, and opened it to the champions of every member league from the first edition, including the Central American members.',
  AGU:'The AGU Champions League has been played since 1999. It replaced a loose series of invitation tournaments between the strongest European leagues, and from the start it admitted the champions of every member, with the smaller leagues entering in the qualifying rounds.',
  EEGC:'The EEGC Club Cup was founded in 2001 by the Eastern European Gridiron Confederation. Its first editions were dominated by the professional leagues of Central Europe, while many of the semi-professional leagues further east joined only as their own competitions grew.',
  CONMENA:'The CONMENA Club Championship began in 2003 and brings together the champions of the leagues of North Africa, the Levant and the Gulf. For most of its history it has been the main source of international games for the semi-professional clubs of the region.',
  UAFA:'The Coupe d\u2019Afrique des Clubs Champions (African Club Champions Cup) was organised by the Union Africaine de Football Am\u00e9ricain from 2004 until 2030. It was the largest club competition in the IGA, with entries from almost fifty leagues. When the UAFA was divided in 2031, the competition was replaced by the Coupe UGOA des Clubs Champions in the west and the EAGU Champions League in the east and south.',
  UGOA:'The Coupe UGOA des Clubs Champions was created in 2031, when the Union Gridiron de l\u2019Ouest Africain took over the western half of the former UAFA. It is the successor of the Coupe d\u2019Afrique des Clubs Champions for the clubs of West and Central Africa.',
  EAGU:'The EAGU Champions League was created in 2031, when the East African Gridiron Union was formed from the eastern and southern members of the former UAFA. It is the successor of the Coupe d\u2019Afrique des Clubs Champions for the clubs of East and Southern Africa and the Indian Ocean.',
  PAGF:'The Pan-Asian Club Championship was launched by the Pan-Asian Gridiron Federation in 2001. The professional leagues of East Asia have provided most of its winners, and the federation has expanded the qualifying rounds several times to make room for the champions of South and Southeast Asia.',
  MGC:'The Moana Club Championship has been held since 2006 between the champions of the leagues of the Pacific. Long sea journeys made it the most expensive club competition to run, and the Moana Gridiron Confederation subsidises travel for clubs from the smaller island members.'
};
var CCHOW={C:'Champions',R:'Runners-up',L:'League place',H:'Title holders'};
function ccInit(x){
  CC=x||{comps:[]};CC.K={};
  CC.comps.forEach(function(c){CC.K[c.k]=c;c.by={};c.eds.forEach(function(e,i){c.by[e[0]]=e})});
}
function ccFile(k){
  if(CCF[k])return CCF[k];
  if(!CCP[k]){CCP[k]=1;fetch('data/clubcups/'+k+'.json').then(function(r){return r.json()}).then(function(d){d.by={};d.eds.forEach(function(e,i){e.i=i+1;d.by[e.y]=e});CCF[k]=d;if(/^(ccc-|ccm-|club-|league-|iga-clubs)/.test(location.hash.slice(1)))route()}).catch(function(){CCP[k]=0})}
  return null;
}
function ccLoading(title){return '<h1 class="t">'+esc(title)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Loading competition records\u2026</p>'}
function ccTeam(c){return LG.order[Math.floor(c/1000)]}
function ccName(c){var L=LG.L[ccTeam(c)];return L&&L.c?L.c[c%1000]:'?'}
function CCL(c,label){return CLB(ccTeam(c),c%1000,label)||esc(label||ccName(c))}
function CCT(c){var t=TEAM[ccTeam(c)];return (t?flagImg(t.flag):'')+CCL(c)}
function ccEdTitle(cp,y){return y+' '+cp.n}
function ccLink(cp,y,label){return '<a href="#ccc-'+cp.k+'-'+y+'">'+esc(label||String(y))+'</a>'}
function ccRows(ed){
  var o=[];ed.q.forEach(function(r){r.g.forEach(function(g){o.push({st:r.n,g:g})})});
  ed.grp.forEach(function(r){r.g.forEach(function(g){o.push({st:'Group '+r.n,g:g})})});
  ed.ko.forEach(function(r){r.g.forEach(function(g){o.push({st:r.n,g:g})})});
  return o;
}
function ccFinal(ed){return ed.ko[ed.ko.length-1].g[0]}
function ccFinish(ed,c){
  if(ed.ch===c)return 'Champions';if(ed.ru===c)return 'Runners-up';
  for(var i=ed.ko.length-1;i>=0;i--){if(ed.ko[i].g.some(function(g){return g[0]===c||g[1]===c}))return ed.ko[i].n}
  if(ed.grp.some(function(g){return g.o.some(function(r){return r[0]===c})}))return 'Group stage';
  for(var j=ed.q.length-1;j>=0;j--){if(ed.q[j].g.some(function(g){return g[0]===c||g[1]===c}))return ed.q[j].n}
  return '';
}
var CCRANK={'Champions':0,'Runners-up':1,'Semi-finals':2,'Quarter-finals':3,'Round of 16':4,'Group stage':5,'Third qualifying round':6,'Second qualifying round':7,'Qualifying round':7,'First qualifying round':8,'Preliminary round':9,'Second preliminary round':9,'First preliminary round':10};
function ccFinRank(f){return f in CCRANK?CCRANK[f]:11}
function ccW(g){return g[2]>g[3]?g[0]:g[1]}
function ccL(g){return g[2]>g[3]?g[1]:g[0]}
function ccSc(g){return sc(Math.max(g[2],g[3]),Math.min(g[2],g[3]),g[4])}
function ccDates(ed){var r=ccRows(ed).map(function(x){return x.g[7]}).sort();return [r[0],r[r.length-1]]}
function ccStageSing(st){return st==='Final'?'final':/^Group/.test(st)?'group stage':st==='Quarter-finals'?'quarter-final':st==='Semi-finals'?'semi-final':st.charAt(0).toLowerCase()+st.slice(1)}
function ccDateRange(ed){var r=ccRows(ed).map(function(x){return x.g[7]}).sort(),a=r[0],b=r[r.length-1];return fdate(a).replace(/, \d{4}$/,'')+' \u2013 '+fdate(b)}
function ccTimes(n){return n===1?'once':n===2?'twice':n+' times'}
function ccAnd(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]}
function ccMatchHref(cp,y,n){return '#ccm-'+cp.k+'-'+y+'-'+n}
function ccStats(F){
  /* per club: apps, titles, runner-up, finals, best, W, L, PF, PA */
  var S={};
  F.eds.forEach(function(ed){
    ed.ent.forEach(function(e){var c=e[0],s=S[c]||(S[c]={c:c,ap:0,T:0,R:0,ty:[],ry:[],best:null,by:[],W:0,L:0,PF:0,PA:0});s.ap++;var f=ccFinish(ed,c);if(f==='Champions'){s.T++;s.ty.push(ed.y)}if(f==='Runners-up'){s.R++;s.ry.push(ed.y)}
      if(s.best===null||ccFinRank(f)<ccFinRank(s.best)){s.best=f;s.by=[ed.y]}else if(f===s.best)s.by.push(ed.y)});
    ccRows(ed).forEach(function(x){var g=x.g;[[g[0],g[2],g[3]],[g[1],g[3],g[2]]].forEach(function(z){var s=S[z[0]];if(!s)return;s.PF+=z[1];s.PA+=z[2];if(z[1]>z[2])s.W++;else s.L++})});
  });
  return S;
}
function ccNations(cp){
  var N={};cp.eds.forEach(function(e){var a=ccTeam(e[1]),b=ccTeam(e[2]);(N[a]=N[a]||{n:a,T:0,R:0,ty:[]}).T++;N[a].ty.push(e[0]);(N[b]=N[b]||{n:b,T:0,R:0,ty:[]}).R++});
  return Object.keys(N).map(function(k){return N[k]}).sort(function(a,b){return b.T-a.T||b.R-a.R});
}
function ccClubTitles(cp){
  var N={};cp.eds.forEach(function(e){(N[e[1]]=N[e[1]]||{c:e[1],T:0,R:0,ty:[]}).T++;N[e[1]].ty.push(e[0]);(N[e[2]]=N[e[2]]||{c:e[2],T:0,R:0,ty:[]}).R++});
  return Object.keys(N).map(function(k){return N[k]}).sort(function(a,b){return b.T-a.T||b.R-a.R||a.ty[0]-b.ty[0]});
}
function ccVen(F,v){var x=F.v[v];return {n:x[0],c:x[1],cap:x[2],t:LG.order[x[3]]}}
function ccSmallScore(cp,y,n,g){return '<a href="'+ccMatchHref(cp,y,n)+'">'+sc(g[2],g[3],g[4])+'</a>'}
function ccResTable(cp,ed,list,off){
  return '<table class="wt res">'+list.map(function(g,i){var w=g[2]>g[3];return '<tr><td class="r"'+(w?' style="font-weight:700"':'')+'>'+CCT(g[0])+'</td><td class="c nw">'+ccSmallScore(cp,ed.y,off+i,g)+'</td><td class="l"'+(w?'':' style="font-weight:700"')+'>'+CCT(g[1])+'</td></tr>'}).join('')+'</table>';
}

/* ---- list of competitions ---- */
function viewCCIndex(){
  var C=CC.comps,ne=0;C.forEach(function(c){ne+=c.eds.length});
  var h='<h1 class="t">Continental club championships</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+='<p>The <b>continental club championships</b> are the annual competitions in which the champions of the domestic leagues of each IGA confederation play one another. Each of the nine confederations runs one; the former UAFA ran a single African competition from 2004 until it was divided in 2031. '+C.length+' competitions have held '+ne+' editions between 1999 and '+LASTY+'.</p>';
  h+='<p>Clubs qualify through their national leagues: the champions of every league are entered, and the stronger leagues, ranked by a five-year coefficient, also enter their runners-up and next-best clubs. The holders qualify automatically. Each edition has qualifying rounds, a group stage of groups of four played as a single round-robin, a knockout stage and a final at a neutral ground chosen before the season. The mercy rule applies as in international play: once a team leads by 35 points, the clock runs without stopping.</p>';
  h+=toc([['cl','Competitions'],['cy','Champions by year'],['cn','Titles by nation'],['cb','Most successful clubs']]);
  h+='<h2 id="cl">Competitions</h2><div class="scroll"><table class="wt full"><tr><th>Competition</th><th>Confederation</th><th>First</th><th>Editions</th><th>Clubs</th><th>Latest champions</th><th>Most titles</th></tr>'+C.map(function(c){var l=c.eds[c.eds.length-1],t=ccClubTitles(c)[0];
    return '<tr><td class="l"><a href="#ccc-'+c.k+'"><b>'+esc(c.n)+'</b></a></td><td class="l">'+C_(c.k)+'</td><td class="c">'+c.f+'</td><td class="c">'+c.eds.length+(c.e?' <small>(until '+c.e+')</small>':'')+'</td><td class="c">'+l[7]+'</td><td class="l">'+CCT(l[1])+' <small>('+ccLink(c,l[0])+')</small></td><td class="l">'+CCT(t.c)+' ('+t.T+')</td></tr>'}).join('')+'</table></div>';
  h+='<h2 id="cy">Champions by year</h2>'+collapse('Show champions of every competition, 1999\u2013'+LASTY,'<div class="scroll"><table class="wt full"><tr><th>Year</th>'+C.map(function(c){return '<th><a href="#ccc-'+c.k+'">'+esc(c.k)+'</a></th>'}).join('')+'</tr>'+(function(){var o='';for(var y=LASTY;y>=1999;y--){o+='<tr><td class="c">'+y+'</td>'+C.map(function(c){var e=c.by[y];return '<td class="l"><small>'+(e?flagImg(TEAM[ccTeam(e[1])].flag)+'<a href="#ccc-'+c.k+'-'+y+'">'+esc(ccName(e[1]))+'</a>':'\u2013')+'</small></td>'}).join('')+'</tr>'}return o})()+'</table></div>',false);
  var N={};C.forEach(function(c){ccNations(c).forEach(function(x){var s=N[x.n]||(N[x.n]={n:x.n,T:0,R:0,k:{}});s.T+=x.T;s.R+=x.R;if(x.T)s.k[c.k]=(s.k[c.k]||0)+x.T})});
  var NL=Object.keys(N).map(function(k){return N[k]}).filter(function(x){return x.T}).sort(function(a,b){return b.T-a.T||b.R-a.R});
  h+='<h2 id="cn">Titles by nation</h2><p>Clubs from '+NL.length+' members have won a continental title.</p><div class="scroll"><table class="wt full"><tr><th>Nation</th><th>Titles</th><th>Runners-up</th><th>Competitions won</th></tr>'+NL.map(function(x){return '<tr><td class="l">'+T(x.n)+'</td><td class="c">'+x.T+'</td><td class="c">'+x.R+'</td><td class="l"><small>'+Object.keys(x.k).map(function(k){return '<a href="#ccc-'+k+'">'+esc(CC.K[k].n)+'</a> ('+x.k[k]+')'}).join(', ')+'</small></td></tr>'}).join('')+'</table></div>';
  var B=[];C.forEach(function(c){ccClubTitles(c).forEach(function(x){if(x.T)B.push([c,x])})});B.sort(function(a,b){return b[1].T-a[1].T||b[1].R-a[1].R});
  h+='<h2 id="cb">Most successful clubs</h2><div class="scroll"><table class="wt full"><tr><th>Club</th><th>Competition</th><th>Titles</th><th>Runners-up</th><th>Winning years</th></tr>'+B.slice(0,25).map(function(x){return '<tr><td class="l">'+CCT(x[1].c)+'</td><td class="l"><a href="#ccc-'+x[0].k+'">'+esc(x[0].n)+'</a></td><td class="c">'+x[1].T+'</td><td class="c">'+x[1].R+'</td><td class="l"><small>'+x[1].ty.map(function(y){return ccLink(x[0],y)}).join(', ')+'</small></td></tr>'}).join('')+'</table></div>';
  return h+'<p>See also: <a href="#iga-leagues">List of domestic gridiron leagues</a></p>'+footer();
}
function C_(k){return k==='UAFA'?'<a href="#conf-UAFA">UAFA</a> <small>(until 2030)</small>':C(k)}

/* ---- one competition ---- */
function viewCC(k){
  var cp=CC.K[k],F=ccFile(k);if(!F)return ccLoading(cp.n);
  var E=F.eds,first=E[0],last=E[E.length-1],S=ccStats(F),nat=ccNations(cp),clubs=ccClubTitles(cp),top=clubs[0],lf=ccFinal(last),ff=ccFinal(first);
  var h='<h1 class="t">'+esc(cp.n)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var assoc={};last.ent.forEach(function(e){assoc[ccTeam(e[0])]=1});
  h+=box(esc(cp.n),'',[['Organiser',k==='UAFA'?esc(cname('UAFA')):esc(cname(k))],['Founded',cp.f],cp.e?['Abolished',cp.e+' <small>(replaced by the '+'<a href="#ccc-UGOA">Coupe UGOA</a> and the <a href="#ccc-EAGU">EAGU Champions League</a>)</small>']:null,['Region',C_(k)],['Number of clubs',last.ent.length+' <small>('+last.G+' in the group stage)</small>'],[cp.e?'Last champions':'Current champions',CCT(last.ch)+' ('+last.y+')'],['Most successful club',CCT(top.c)+' ('+top.T+' titles)'],['Most successful nation',T(nat[0].n)+' ('+nat[0].T+' titles)']]);
  h+='<p>The <b>'+esc(cp.n)+'</b> '+(cp.e?'was':'is')+' the annual club competition of the '+(k==='UAFA'?esc(cname('UAFA')):'<a href="#conf-'+k+'">'+esc(cname(k))+'</a>')+', contested by the champions and leading clubs of its members\u2019 domestic leagues. '+(cp.e?'It was held every year from '+cp.f+' to '+cp.e+', '+E.length+' editions in all.':'It has been held every year since '+cp.f+', with '+E.length+' editions up to '+last.y+'.')+' '+CCT(top.c)+' of '+T(ccTeam(top.c))+' '+(cp.e?'were':'are')+' the most successful club with '+top.T+' titles, and clubs from '+T(nat[0].n)+' have won '+nat[0].T+' of the '+E.length+' editions. '+(cp.e?'The last':'The '+last.y)+' title went to '+CCT(last.ch)+', who beat '+CCT(last.ru)+' '+ccSc(lf)+' in the final.</p>';
  h+=toc([['hi','History'],['fo','Format'],['fi','Finals'],['pn','Performance by nation'],['pc','Performance by club'],['ar','Association ranking'],['rc','Records'],['ed','Editions']]);
  /* history */
  h+='<h2 id="hi">History</h2><p>'+esc(CCTXT[k]||'')+'</p>';
  h+='<p>The first edition, in '+first.y+', had '+first.ent.length+' clubs from '+Object.keys(first.ent.reduce(function(o,e){o[ccTeam(e[0])]=1;return o},{})).length+' leagues. '+CCT(first.ch)+' won it, beating '+CCT(first.ru)+' '+ccSc(ff)+' in the final at '+esc(ccVen(F,first.fv).n)+' in '+esc(ccVen(F,first.fv).c)+'.';
  if(nat.length>1)h+=' Clubs from '+T(nat[0].n)+' have won '+nat[0].T+' titles'+(nat[1].T?', followed by '+ccAnd(nat.slice(1,4).filter(function(x){return x.T}).map(function(x){return T(x.n)+' ('+x.T+')'})):'')+'.';
  h+='</p>';
  var firsts=[],seen={};E.forEach(function(ed){var n=ccTeam(ed.ch);if(!seen[n]){seen[n]=1;firsts.push([n,ed])}});
  if(firsts.length>1)h+='<p>The first title for each nation: '+firsts.map(function(x){return T(x[0])+' in '+ccLink(cp,x[1].y)+' ('+CCL(x[1].ch)+')'}).join('; ')+'.</p>';
  var runs=[],cw=null,cs=0,y0=0;E.forEach(function(ed,i){if(ed.ch===cw)cs++;else{if(cs>=2)runs.push([cw,cs,y0,E[i-1].y]);cw=ed.ch;cs=1;y0=ed.y}});if(cs>=2)runs.push([cw,cs,y0,last.y]);
  if(runs.length)h+='<p>'+(runs.length===1?'Only once has a club':'The title has been retained '+runs.length+' times, and no club has defended it more than '+(Math.max.apply(null,runs.map(function(r){return r[1]}))-1===1?'once':ccTimes(Math.max.apply(null,runs.map(function(r){return r[1]}))-1))+' in a row:')+(runs.length===1?' retained the title: ':' ')+runs.map(function(r){return CCT(r[0])+' won '+r[1]+' in a row ('+r[2]+'\u2013'+r[3]+')'}).join('; ')+'.</p>';
  var nr=[],nw=null,ns=0,n0=0;E.forEach(function(ed,i){var n=ccTeam(ed.ch);if(n===nw)ns++;else{if(ns>=4)nr.push([nw,ns,n0,E[i-1].y]);nw=n;ns=1;n0=ed.y}});if(ns>=4)nr.push([nw,ns,n0,last.y]);
  if(nr.length)h+='<p>The longest runs of titles for one nation: '+nr.map(function(r){return T(r[0])+', '+r[1]+' in a row from '+r[2]+' to '+r[3]}).join('; ')+'.</p>';
  var under=E.filter(function(ed){var lv=LG.L[ccTeam(ed.ch)].lvl;return lv!=='Professional'});
  if(under.length&&under.length<E.length)h+='<p>'+(under.length===1?'Only once has':under.length+' times has')+' the title been won by a club from a semi-professional or amateur league: '+under.slice(0,6).map(function(ed){return CCT(ed.ch)+' in '+ccLink(cp,ed.y)}).join(', ')+(under.length>6?' and '+(under.length-6)+' more':'')+'.</p>';
  if(k==='UGOA'||k==='EAGU')h+='<p>Before 2031 the clubs of the '+k+' played in the <a href="#ccc-UAFA">'+esc(CC.K.UAFA.n)+'</a>.</p>';
  /* format */
  var sl={};last.coef.forEach(function(c){sl[c[2]]=(sl[c[2]]||0)+1});
  var nq=last.q.length,qn=last.q.map(function(r){return r.n.toLowerCase()});
  h+='<h2 id="fo">Format</h2><p>Clubs qualify through the season before: edition '+last.y+' was played by the clubs that qualified in the '+(last.y-1)+' domestic season. The member leagues are ranked by a coefficient, the sum of the average points their clubs earned in the last five editions (one point for a qualifying win, two for a win in the group stage or knockout stage, three for reaching the group stage and two for each later round reached). In '+last.y+' '+[3,2,1].filter(function(n){return sl[n]}).map(function(n){return sl[n]+' league'+(sl[n]>1?'s':'')+' entered '+(n===1?'one club':n===2?'two clubs':'three clubs')}).join(', ')+'. A league\u2019s champions take its first place, then the losing finalists, then the best-placed clubs of the regular season. The holders qualify automatically if they do not qualify through their league.</p>';
  h+='<p>The '+last.ent.length+' clubs are seeded by club coefficient (their own points from the last five editions plus a fifth of their league\u2019s coefficient). '+(nq?'The lower-seeded clubs play '+(nq===1?'a single-match qualifying round':nq+' single-match qualifying rounds ('+ccAnd(qn)+')')+', at the home of the higher seed. ':'')+'The '+last.G+' clubs in the group stage are drawn into '+(last.G/4)+' groups of four, with clubs from the same league kept apart, and play a single round-robin. The top two in each group advance to the '+esc(last.ko[0].n.toLowerCase())+'; group winners play at home, and from then on the better-placed club hosts. The final is a single match at a neutral ground chosen before the season.</p>';
  /* finals */
  h+='<h2 id="fi">Finals</h2>'+collapse('Show all '+E.length+' finals','<div class="scroll"><table class="wt full"><tr><th>Year</th><th>Champions</th><th>Score</th><th>Runners-up</th><th>Venue</th><th>Attendance</th></tr>'+E.slice().reverse().map(function(ed){var f=ccFinal(ed),v=ccVen(F,f[8]),n=ccRows(ed).length-1;
    return '<tr><td class="c">'+ccLink(cp,ed.y)+'</td><td class="l"><b>'+CCT(ed.ch)+'</b></td><td class="c nw"><a href="'+ccMatchHref(cp,ed.y,n)+'">'+ccSc(f)+'</a></td><td class="l">'+CCT(ed.ru)+'</td><td class="l">'+esc(v.n)+', '+esc(v.c)+' <small>('+esc(v.t)+')</small></td><td class="r">'+f[9].toLocaleString('en-US')+'</td></tr>'}).join('')+'</table></div>',E.length<=20);
  /* nations */
  var NA={};E.forEach(function(ed){ed.ent.forEach(function(e){var n=ccTeam(e[0]);(NA[n]=NA[n]||{n:n,ap:0,T:0,R:0,F:0,ys:{}}).ap++;NA[n].ys[ed.y]=1});NA[ccTeam(ed.ch)].T++;NA[ccTeam(ed.ru)].R++});
  var NAL=Object.keys(NA).map(function(x){return NA[x]}).sort(function(a,b){return b.T-a.T||b.R-a.R||b.ap-a.ap});
  h+='<h2 id="pn">Performance by nation</h2>'+collapse('Show all '+NAL.length+' leagues','<div class="scroll"><table class="wt full"><tr><th>Nation</th><th>League</th><th>Titles</th><th>Runners-up</th><th>Editions entered</th><th>Club entries</th></tr>'+NAL.map(function(x){return '<tr><td class="l">'+T(x.n)+'</td><td class="l">'+LGL(x.n,LG.L[x.n].n)+'</td><td class="c">'+x.T+'</td><td class="c">'+x.R+'</td><td class="c">'+Object.keys(x.ys).length+'</td><td class="c">'+x.ap+'</td></tr>'}).join('')+'</table></div>',NAL.length<=12);
  /* clubs */
  var CL=Object.keys(S).map(function(c){return S[c]}).filter(function(s){return s.T||s.R||ccFinRank(s.best)<=2}).sort(function(a,b){return b.T-a.T||b.R-a.R||ccFinRank(a.best)-ccFinRank(b.best)||b.ap-a.ap});
  h+='<h2 id="pc">Performance by club</h2><p>Clubs that have reached at least the semi-finals:</p>'+collapse('Show '+CL.length+' clubs','<div class="scroll"><table class="wt full"><tr><th>Club</th><th>Titles</th><th>Runners-up</th><th>Best other finish</th><th>Apps</th><th>W</th><th>L</th><th>Winning years</th></tr>'+CL.map(function(s){return '<tr><td class="l">'+CCT(s.c)+'</td><td class="c">'+s.T+'</td><td class="c">'+s.R+'</td><td class="l">'+(s.T||s.R?'\u2013':esc(s.best)+' <small>('+s.by.join(', ')+')</small>')+'</td><td class="c">'+s.ap+'</td><td class="c">'+s.W+'</td><td class="c">'+s.L+'</td><td class="l"><small>'+s.ty.map(function(y){return ccLink(cp,y)}).join(', ')+'</small></td></tr>'}).join('')+'</table></div>',CL.length<=15);
  /* association ranking */
  h+='<h2 id="ar">Association ranking</h2><p>The coefficient table used for the '+last.y+' edition, with the number of clubs each league entered:</p>'+collapse('Show the '+last.coef.length+' leagues','<div class="scroll"><table class="wt full"><tr><th>Rank</th><th>League</th><th>Nation</th><th>Coefficient</th><th>Clubs</th></tr>'+last.coef.map(function(c,i){var n=LG.order[c[0]];return '<tr><td class="c">'+(i+1)+'</td><td class="l">'+LGL(n,LG.L[n].n)+'</td><td class="l">'+T(n)+'</td><td class="c">'+c[1].toFixed(2)+'</td><td class="c">'+c[2]+'</td></tr>'}).join('')+'</table></div>',false);
  /* records */
  var big=null,hi=null,bf=null,att=null,mostAp=null;E.forEach(function(ed){ccRows(ed).forEach(function(x,n){var g=x.g,m=Math.abs(g[2]-g[3]),s=g[2]+g[3];if(!big||m>big.m)big={m:m,g:g,y:ed.y,n:n};if(!hi||s>hi.s)hi={s:s,g:g,y:ed.y,n:n}});var f=ccFinal(ed),n2=ccRows(ed).length-1;if(!bf||Math.abs(f[2]-f[3])>bf.m)bf={m:Math.abs(f[2]-f[3]),g:f,y:ed.y,n:n2};if(!att||f[9]>att.a)att={a:f[9],y:ed.y,n:n2,g:f}});
  Object.keys(S).forEach(function(c){if(!mostAp||S[c].ap>mostAp.ap)mostAp=S[c]});
  var rw=function(r){return CCT(ccW(r.g))+' <a href="'+ccMatchHref(cp,r.y,r.n)+'">'+ccSc(r.g)+'</a> '+CCT(ccL(r.g))+' ('+r.y+')'};
  h+='<h2 id="rc">Records</h2><table class="wt full"><tr><th>Record</th><th>Detail</th></tr><tr><td class="l">Most titles</td><td class="l">'+CCT(top.c)+', '+top.T+'</td></tr><tr><td class="l">Most appearances</td><td class="l">'+CCT(mostAp.c)+', '+mostAp.ap+'</td></tr><tr><td class="l">Biggest win</td><td class="l">'+rw(big)+'</td></tr><tr><td class="l">Highest-scoring match</td><td class="l">'+rw(hi)+', '+hi.s+' points</td></tr><tr><td class="l">Biggest winning margin in a final</td><td class="l">'+rw(bf)+'</td></tr><tr><td class="l">Highest attendance at a final</td><td class="l">'+att.a.toLocaleString('en-US')+', '+ccLink(cp,att.y)+' at '+esc(ccVen(F,att.g[8]).n)+'</td></tr></table>';
  h+='<h2 id="ed">Editions</h2><p class="lgsea">'+E.map(function(ed){return ccLink(cp,ed.y)}).join(' \u00b7 ')+'</p>';
  return h+'<p>See also: <a href="#iga-clubs">Continental club championships</a> \u00b7 <a href="#iga-leagues">List of domestic gridiron leagues</a>'+(k!=='UAFA'?' \u00b7 <a href="#conf-'+k+'">'+esc(cname(k))+'</a>':'')+'</p>'+footer();
}

/* ---- one edition ---- */
function viewCCEd(k,y){
  var cp=CC.K[k],ttl=ccEdTitle(cp,y),F=ccFile(k);if(!F)return ccLoading(ttl);
  var ed=F.by[y];if(!ed)return '<h1 class="t">No article</h1><p>The '+esc(cp.n)+' was not played in '+y+'.</p>'+footer();
  var R=ccRows(ed),f=ccFinal(ed),fv=ccVen(F,f[8]),pts=0,at=0;R.forEach(function(x){pts+=x.g[2]+x.g[3];at+=x.g[9]});
  var prevT=F.eds.filter(function(x){return x.y<y&&x.ch===ed.ch}).length,assoc={};ed.ent.forEach(function(e){assoc[ccTeam(e[0])]=1});var na=Object.keys(assoc).length;
  var h='<h1 class="t">'+esc(ttl)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var pv=F.by[y-1],nx=F.by[y+1];
  h+='<div class="hatnote">'+(pv?'\u2190 '+ccLink(cp,y-1,(y-1)+' edition'):'')+(pv&&nx?' \u00b7 ':'')+(nx?ccLink(cp,y+1,(y+1)+' edition')+' \u2192':'')+'</div>';
  h+=box(esc(ttl),'',[['Competition','<a href="#ccc-'+k+'">'+esc(cp.n)+'</a>'],['Dates',ccDateRange(ed)],['Clubs',ed.ent.length+' <small>(from '+na+' leagues)</small>'],['Group stage',ed.G+' clubs'],['Final venue',esc(fv.n)+', '+esc(fv.c)+'<br>'+T(fv.t)],{h:'Final positions'},['Champions',CCT(ed.ch)+' <small>('+ord(prevT+1)+' title)</small>'],['Runners-up',CCT(ed.ru)],{h:'Tournament statistics'},['Matches played',R.length],['Points scored',pts.toLocaleString('en-US')+' ('+(pts/R.length).toFixed(1)+' per match)'],['Attendance',at.toLocaleString('en-US')+' ('+Math.round(at/R.length).toLocaleString('en-US')+' per match)']]);
  h+='<p>The <b>'+esc(ttl)+'</b> was the '+ord(ed.i)+' edition of the <a href="#ccc-'+k+'">'+esc(cp.n)+'</a>, the club championship of the '+(k==='UAFA'?esc(cname('UAFA')):C(k))+'. '+ed.ent.length+' clubs from '+na+' leagues took part, qualifying through the '+(y-1)+' domestic seasons. It was played between '+fdate(ccDates(ed)[0]).replace(/, \d{4}$/,'')+' and '+fdate(ccDates(ed)[1])+'. The final was held at '+esc(fv.n)+' in '+esc(fv.c)+', '+T(fv.t)+', where '+CCT(ed.ch)+' beat '+CCT(ed.ru)+' '+'<a href="'+ccMatchHref(cp,y,R.length-1)+'">'+ccSc(f)+'</a>'+(f[4]?' after overtime':'')+(prevT?' for their '+ord(prevT+1)+' title':' to win the competition for the first time')+'.';
  var hold=F.by[y-1];if(hold&&hold.ch!==ed.ch){var hf=ccFinish(ed,hold.ch);if(hf)h+=' The holders, '+CCT(hold.ch)+', '+(hf==='Runners-up'?'lost in the final':hf==='Group stage'?'went out in the group stage':/qualifying|preliminary/.test(hf)?'went out in the '+esc(hf.toLowerCase()):'went out in the '+esc(hf.toLowerCase()))+'.';else h+=' The holders, '+CCT(hold.ch)+', did not qualify.'}
  h+='</p>';
  var sec=[['en','Entrants']];if(ed.q.length)sec.push(['qr','Qualifying rounds']);sec.push(['gs','Group stage'],['ko','Knockout stage'],['fi','Final'],['st','Statistics']);
  h+=toc(sec);
  /* entrants */
  h+='<h2 id="en">Entrants</h2><p>Clubs are listed in seeding order, by club coefficient.</p>'+collapse('Show all '+ed.ent.length+' clubs','<div class="scroll"><table class="wt full"><tr><th>Club</th><th>League</th><th>Qualified as</th><th>Entered in</th><th>Finish</th></tr>'+ed.ent.map(function(e){var c=e[0],n=ccTeam(c);return '<tr><td class="l">'+CCT(c)+'</td><td class="l">'+LGL(n,LG.L[n].n)+'</td><td class="l">'+esc(CCHOW[e[1]]||'')+'</td><td class="l">'+(e[2]==='G'?'Group stage':esc(ed.q[e[2]].n))+'</td><td class="l">'+esc(ccFinish(ed,c))+'</td></tr>'}).join('')+'</table></div>',ed.ent.length<=20);
  var off=0;
  if(ed.q.length){h+='<h2 id="qr">Qualifying rounds</h2><p>Single matches at the home of the higher-seeded club.</p>';ed.q.forEach(function(r){h+='<h3>'+esc(r.n)+'</h3>'+ccResTable(cp,ed,r.g,off);off+=r.g.length})}
  h+='<h2 id="gs">Group stage</h2><p>The top two clubs in each group (green) advanced to the '+esc(ed.ko[0].n.toLowerCase())+'.</p><div class="grid2">'+ed.grp.map(function(g){var o=off;off+=g.g.length;
    return '<div><h3>Group '+g.n+'</h3><table class="wt std"><tr><th>Pos</th><th>Club</th><th>W</th><th>L</th><th>PF</th><th>PA</th><th>PD</th></tr>'+g.o.map(function(r,i){var pd=r[3]-r[4];return '<tr class="'+(i<2?'adv':'')+'"><td class="c">'+(i+1)+'</td><td class="l">'+CCT(r[0])+'</td><td class="c">'+r[1]+'</td><td class="c">'+r[2]+'</td><td class="c">'+r[3]+'</td><td class="c">'+r[4]+'</td><td class="c">'+(pd>0?'+':'')+pd+'</td></tr>'}).join('')+'</table>'+ccResTable(cp,ed,g.g,o)+'</div>'}).join('')+'</div>';
  h+='<h2 id="ko">Knockout stage</h2>'+bracket(ed.ko.map(function(r){return {round:r.n,games:r.g}}),null,{off:off,nm:CCT,href:function(n){return ccMatchHref(cp,y,n)}});
  h+='<h2 id="fi">Final</h2><p>'+ccRecap(f,'Final')+'</p>'+ccQtab(f);
  /* stats */
  var P={};R.forEach(function(x){var g=x.g;[[g[0],g[2],g[3]],[g[1],g[3],g[2]]].forEach(function(z){var s=P[z[0]]||(P[z[0]]={c:z[0],n:0,PF:0,PA:0,W:0});s.n++;s.PF+=z[1];s.PA+=z[2];if(z[1]>z[2])s.W++})});
  var PL=Object.keys(P).map(function(c){return P[c]}).filter(function(s){return s.n>=3});
  var off1=PL.slice().sort(function(a,b){return b.PF/b.n-a.PF/a.n})[0],def1=PL.slice().sort(function(a,b){return a.PA/a.n-b.PA/b.n})[0];
  var big=null;R.forEach(function(x,n){var m=Math.abs(x.g[2]-x.g[3]);if(!big||m>big.m)big={m:m,x:x,n:n}});
  h+='<h2 id="st">Statistics</h2><table class="wt full"><tr><th>Statistic</th><th>Detail</th></tr>'+(off1?'<tr><td class="l">Best offence</td><td class="l">'+CCT(off1.c)+', '+(off1.PF/off1.n).toFixed(1)+' points per match</td></tr>':'')+(def1?'<tr><td class="l">Best defence</td><td class="l">'+CCT(def1.c)+', '+(def1.PA/def1.n).toFixed(1)+' points allowed per match</td></tr>':'')+'<tr><td class="l">Biggest win</td><td class="l">'+CCT(ccW(big.x.g))+' <a href="'+ccMatchHref(cp,y,big.n)+'">'+ccSc(big.x.g)+'</a> '+CCT(ccL(big.x.g))+' ('+esc(big.x.st.charAt(0).toLowerCase()+big.x.st.slice(1)).replace(/^group/,'Group')+')</td></tr><tr><td class="l">Most wins</td><td class="l">'+CCT(ed.ch)+', '+P[ed.ch].W+'\u2013'+(P[ed.ch].n-P[ed.ch].W)+'</td></tr></table>';
  return h+'<p class="lgsea">Editions: '+F.eds.map(function(x){return x.y===y?'<b>'+y+'</b>':ccLink(cp,x.y)}).join(' \u00b7 ')+'</p>'+footer();
}
function ccQtab(g){
  var cols=['1','2','3','4'].concat(g[5].length>4?['OT']:[]).concat(['Total']);
  return '<div class="scroll"><table class="wt"><tr><th>Club</th>'+cols.map(function(c){return '<th>'+c+'</th>'}).join('')+'</tr>'+[[g[0],g[5],g[2]],[g[1],g[6],g[3]]].map(function(r){return '<tr><td class="l">'+CCT(r[0])+'</td>'+r[1].map(function(x){return '<td class="c">'+x+'</td>'}).join('')+'<td class="c"><b>'+r[2]+'</b></td></tr>'}).join('')+'</table></div>';
}
function ccRecap(g,st){
  var a=g[0],b=g[1],qa=g[5],qb=g[6],pa=g[2],pb=g[3],t='',oq=['first','second','third','fourth'];
  var fq=-1;for(var i=0;i<4;i++){if(qa[i]+qb[i]>0){fq=i;break}}
  if(fq>=0)t+=(qa[fq]>0&&qb[fq]===0?CCL(a)+' scored first, in the '+oq[fq]+' quarter. ':qb[fq]>0&&qa[fq]===0?CCL(b)+' scored first, in the '+oq[fq]+' quarter. ':'Both clubs scored in the '+oq[fq]+' quarter. ');
  var ha=qa[0]+qa[1],hb=qb[0]+qb[1];
  t+=ha===hb?'The score was level at '+ha+'\u2013'+hb+' at half-time. ':CCL(ha>hb?a:b)+' led '+Math.max(ha,hb)+'\u2013'+Math.min(ha,hb)+' at half-time. ';
  if(!g[4]&&ha!==hb&&(ha>hb)!==(pa>pb))t+='The second half turned the game around. ';
  var w=ccW(g),l=ccL(g),m=Math.abs(pa-pb);
  if(g[4])t+='The clubs were level after four quarters, and '+CCL(w)+' won in overtime. ';
  else t+=CCL(w)+' won '+Math.max(pa,pb)+'\u2013'+Math.min(pa,pb)+(m<=8?', a one-score game':m<=21?', a comfortable win':m>=35?'; the mercy rule clock ran for much of the second half':', a heavy defeat for '+CCL(l))+'. ';
  if(pa===0||pb===0)t+=CCL(pa===0?a:b)+' were held scoreless. ';
  return t;
}

/* ---- one match ---- */
function viewCCM(k,y,n){
  var cp=CC.K[k],F=ccFile(k);if(!F)return ccLoading(y+' '+cp.n);
  var ed=F.by[y],R=ed?ccRows(ed):[],x=R[n];if(!x)return '<h1 class="t">No article</h1>'+footer();
  var g=x.g,a=g[0],b=g[1],v=ccVen(F,g[8]),ttl=ccEdTitle(cp,y),w=ccW(g),l=ccL(g),stl=x.st==='Final'?'Final':/^Group/.test(x.st)?x.st:x.st.charAt(0).toLowerCase()+x.st.slice(1);
  var h='<h1 class="t">'+esc(ccName(a))+' vs '+esc(ccName(b))+' ('+esc(y+' '+cp.n+', '+ccStageSing(x.st))+')</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var neutral=x.st==='Final';
  h+=box(esc(ttl)+' '+esc(x.st),'',[['Competition',ccLink(cp,y,ttl)],['Stage',esc(x.st)],['Date',fdate(g[7])],['Stadium',esc(v.n)],['City',esc(v.c)+', '+T(v.t)],['Attendance',g[9].toLocaleString('en-US')],['Score',CCT(a)+' '+sc(g[2],g[3],g[4])+' '+CCT(b)],['Home side',neutral?'Neutral ground':CCT(a)]]);
  h+='<p>The <b>'+esc(ccName(a))+' vs '+esc(ccName(b))+'</b> match was '+(/^Group/.test(x.st)?'a '+esc(x.st)+' match':x.st==='Final'?'the final':(/^[AEIOU]/i.test(ccStageSing(x.st))?'an ':'a ')+esc(ccStageSing(x.st))+(/round$/.test(x.st)?' match':''))+' of the '+ccLink(cp,y,ttl)+'. It was played on '+fdate(g[7])+' at '+esc(v.n)+' in '+esc(v.c)+(neutral?'':', the home ground of '+CCL(a))+', in front of '+g[9].toLocaleString('en-US')+' spectators. '+CCT(w)+' ('+T(ccTeam(w))+') beat '+CCT(l)+' ('+T(ccTeam(l))+') '+ccSc(g)+(g[4]?' after overtime':'')+(x.st==='Final'?' to win the title':'')+'.</p>';
  h+='<h2>Match report</h2><p>'+ccRecap(g,x.st)+'</p><h2>Scoring by quarter</h2>'+ccQtab(g);
  /* road to this match (knockout) */
  if(!/^Group|qualifying|preliminary/i.test(x.st)){
    var road=function(c){return R.slice(0,n).filter(function(z){return z.g[0]===c||z.g[1]===c}).map(function(z,i){var gg=z.g,me=gg[0]===c,o=me?gg[1]:gg[0],pf=me?gg[2]:gg[3],pa=me?gg[3]:gg[2],idx=R.indexOf(z);return '<tr><td class="l">'+esc(z.st)+'</td><td class="l">'+CCT(o)+'</td><td class="c">'+(me?'H':'A')+'</td><td class="c nw"><a href="'+ccMatchHref(cp,y,idx)+'">'+(pf>pa?'W':'L')+' '+pf+'\u2013'+pa+(gg[4]?' (OT)':'')+'</a></td></tr>'}).join('')};
    h+='<h2>Road to the '+(x.st==='Final'?'final':esc(stl))+'</h2><div class="grid2">'+[a,b].map(function(c){return '<div><h3>'+CCL(c)+'</h3><table class="wt full"><tr><th>Round</th><th>Opponent</th><th>H/A</th><th>Result</th></tr>'+road(c)+'</table></div>'}).join('')+'</div>';
  }
  /* earlier meetings */
  var met=[];F.eds.forEach(function(e2){if(e2.y>y)return;ccRows(e2).forEach(function(z,i){if(e2.y===y&&i>=n)return;var gg=z.g;if((gg[0]===a&&gg[1]===b)||(gg[0]===b&&gg[1]===a))met.push([e2,z,i])})});
  if(met.length)h+='<h2>Earlier meetings</h2><table class="wt full"><tr><th>Edition</th><th>Round</th><th>Result</th></tr>'+met.map(function(m){var gg=m[1].g;return '<tr><td class="c">'+ccLink(cp,m[0].y)+'</td><td class="l">'+esc(m[1].st)+'</td><td class="l">'+CCL(ccW(gg))+' <a href="'+ccMatchHref(cp,m[0].y,m[2])+'">'+ccSc(gg)+'</a> '+CCL(ccL(gg))+'</td></tr>'}).join('')+'</table>';
  var pg=[];if(n>0)pg.push('<a href="'+ccMatchHref(cp,y,n-1)+'">\u2190 Previous match</a>');if(n<R.length-1)pg.push('<a href="'+ccMatchHref(cp,y,n+1)+'">Next match \u2192</a>');
  return h+'<p>'+pg.join(' \u00b7 ')+'</p><p>'+CCL(a)+' \u00b7 '+CCL(b)+' \u00b7 '+ccLink(cp,y,ttl)+'</p>'+footer();
}

/* ---- pieces for other pages ---- */
function ccCompsOf(team){var ti=LG.order.indexOf(team);return CC?CC.comps.filter(function(c){return c.ti.indexOf(ti)>=0}):[]}
function ccClubSection(team,i){
  var cps=ccCompsOf(team);if(!cps.length)return '';
  var c=LG.order.indexOf(team)*1000+i,miss=cps.filter(function(cp){return !ccFile(cp.k)});
  if(miss.length)return '<h2 id="cc">Continental competition</h2><p>Loading continental record\u2026</p>';
  var apps=[];cps.forEach(function(cp){CCF[cp.k].eds.forEach(function(ed){var e=ed.ent.filter(function(x){return x[0]===c})[0];if(e){var W=0,L=0;ccRows(ed).forEach(function(z){if(z.g[0]===c||z.g[1]===c){if(ccW(z.g)===c)W++;else L++}});apps.push({cp:cp,ed:ed,e:e,f:ccFinish(ed,c),W:W,L:L})}})});
  if(!apps.length){var any=cps[cps.length-1];return '<h2 id="cc">Continental competition</h2><p>The club has not yet played in the <a href="#ccc-'+any.k+'">'+esc(any.n)+'</a>.</p>'}
  var ti=apps.filter(function(x){return x.f==='Champions'}),ru=apps.filter(function(x){return x.f==='Runners-up'}),best=apps.slice().sort(function(p,q){return ccFinRank(p.f)-ccFinRank(q.f)})[0],tw=0,tl=0;apps.forEach(function(x){tw+=x.W;tl+=x.L});
  var names={};apps.forEach(function(x){names[x.cp.k]=x.cp});
  var h='<h2 id="cc">Continental competition</h2><p>The club has played in '+Object.keys(names).map(function(k){return '<a href="#ccc-'+k+'">'+esc(names[k].n)+'</a>'}).join(' and ')+' '+ccTimes(apps.length)+', first in '+apps[0].ed.y+', with a record of '+tw+'\u2013'+tl+'. '+(ti.length?'It has won the title '+ccTimes(ti.length)+' ('+ti.map(function(x){return ccLink(x.cp,x.ed.y)}).join(', ')+')'+(ru.length?' and lost '+(ru.length===1?'one other final':ru.length+' other finals'):'')+'.':ru.length?'Its best finish is runners-up, '+ccTimes(ru.length)+' ('+ru.map(function(x){return ccLink(x.cp,x.ed.y)}).join(', ')+').':'Its best finish is '+esc(best.f==='Group stage'?'the group stage':best.f.toLowerCase())+' ('+ccLink(best.cp,best.ed.y)+').')+'</p>';
  h+=collapse('Show all '+apps.length+' campaigns','<div class="scroll"><table class="wt full"><tr><th>Edition</th><th>Qualified as</th><th>Finish</th><th>W</th><th>L</th></tr>'+apps.slice().reverse().map(function(x){return '<tr'+(x.f==='Champions'?' class="adv"':'')+'><td class="l">'+ccLink(x.cp,x.ed.y,x.ed.y+' '+x.cp.n)+'</td><td class="l">'+esc(CCHOW[x.e[1]])+'</td><td class="l">'+esc(x.f)+'</td><td class="c">'+x.W+'</td><td class="c">'+x.L+'</td></tr>'}).join('')+'</table></div>',apps.length<=8);
  return h;
}
function ccLeagueSection(team){
  var cps=ccCompsOf(team);if(!cps.length)return '';
  var ti=LG.order.indexOf(team),h='<h2 id="lcc">Continental competition</h2>';
  var miss=cps.filter(function(cp){return !ccFile(cp.k)});if(miss.length)return h+'<p>Loading continental record\u2026</p>';
  var parts=[],rows=[];
  cps.forEach(function(cp){var F=CCF[cp.k],last=F.eds[F.eds.length-1],cr=last.coef.findIndex(function(x){return x[0]===ti}),T0=0,R0=0,ent=0,best=null,bc=null,by={};
    F.eds.forEach(function(ed){ed.ent.forEach(function(e){if(Math.floor(e[0]/1000)!==ti)return;ent++;var f=ccFinish(ed,e[0]);if(!best||ccFinRank(f)<ccFinRank(best)){best=f;bc=[e[0],ed.y]}var s=by[e[0]]||(by[e[0]]={c:e[0],T:0,R:0,ty:[]});if(f==='Champions'){s.T++;s.ty.push(ed.y);T0++}if(f==='Runners-up'){s.R++;R0++}})});
    if(!ent)return;
    parts.push('Clubs from the league have played in the <a href="#ccc-'+cp.k+'">'+esc(cp.n)+'</a> since '+F.eds.filter(function(ed){return ed.ent.some(function(e){return Math.floor(e[0]/1000)===ti})})[0].y+', with '+ent+' entries'+(T0?' and '+T0+' title'+(T0>1?'s':'')+(R0?' ('+R0+' more finals lost)':''):R0?', reaching '+R0+' final'+(R0>1?'s':'')+' without winning one':'; the best result is '+esc(best==='Group stage'?'the group stage':best.toLowerCase())+', by '+CCL(bc[0])+' in '+ccLink(cp,bc[1]))+'.'+(cr>=0&&!cp.e?' In the '+last.y+' association ranking the league was '+ord(cr+1)+' of '+last.coef.length+' and entered '+(last.coef[cr][2]===1?'one club':last.coef[cr][2]+' clubs')+'.':''));
    Object.keys(by).forEach(function(c){var s=by[c];if(s.T||s.R)rows.push([cp,s])});
  });
  if(!parts.length)return '';
  h+='<div class="hatnote">Main article'+(cps.length>1?'s':'')+': '+cps.map(function(cp){return '<a href="#ccc-'+cp.k+'">'+esc(cp.n)+'</a>'}).join(', ')+'</div><p>'+parts.join(' ')+'</p>';
  rows.sort(function(a,b){return b[1].T-a[1].T||b[1].R-a[1].R});
  if(rows.length)h+='<table class="wt full"><tr><th>Club</th><th>Competition</th><th>Titles</th><th>Runners-up</th><th>Winning years</th></tr>'+rows.map(function(x){return '<tr><td class="l">'+CCL(x[1].c)+'</td><td class="l"><a href="#ccc-'+x[0].k+'">'+esc(x[0].n)+'</a></td><td class="c">'+x[1].T+'</td><td class="c">'+x[1].R+'</td><td class="l"><small>'+x[1].ty.map(function(y){return ccLink(x[0],y)}).join(', ')+'</small></td></tr>'}).join('')+'</table>';
  return h;
}
function ccTeamLine(team){
  var cps=ccCompsOf(team);if(!cps.length)return '';
  var ti=LG.order.indexOf(team),T0=0,R0=0;cps.forEach(function(cp){cp.eds.forEach(function(e){if(Math.floor(e[1]/1000)===ti)T0++;if(Math.floor(e[2]/1000)===ti)R0++})});
  return '<p>In continental club competition ('+cps.map(function(cp){return '<a href="#ccc-'+cp.k+'">'+esc(cp.n)+'</a>'}).join(', ')+'), clubs from '+esc(team)+' have '+(T0?'won '+T0+' title'+(T0>1?'s':'')+(R0?' and been runners-up '+ccTimes(R0):''):R0?'been runners-up '+ccTimes(R0)+' without winning the title':'not yet reached a final')+'.</p>';
}
function ccYear(y){
  if(!CC)return '';var L=CC.comps.map(function(c){var e=c.by[y];return e?[c,e]:null}).filter(Boolean);if(!L.length)return '';
  return '<li><a href="#iga-clubs">Continental club championships</a>: '+L.map(function(x){return '<a href="#ccc-'+x[0].k+'-'+y+'">'+esc(x[0].n)+'</a> ('+CCL(x[1][1])+', '+esc(ccTeam(x[1][1]))+')'}).join('; ')+'.</li>';
}
function ccConfRow(c){
  var cp=CC&&CC.K[c];if(!cp)return '';var l=cp.eds[cp.eds.length-1];
  return '<tr><td class="l"><a href="#ccc-'+c+'">'+esc(cp.n)+'</a></td><td class="l">Club championship, '+l[7]+' clubs from the domestic leagues</td><td class="l">'+CCT(l[1])+' <small>('+l[0]+')</small></td></tr>';
}
function ccRoute(hsh){
  var m;if(!LG)return null;
  if(!CC)return /^(iga-clubs|ccc-|ccm-)/.test(hsh)?ccLoading('Continental club championships'):null;
  if(hsh==='iga-clubs')return viewCCIndex();
  if((m=hsh.match(/^ccc-([A-Z]+)$/))&&CC.K[m[1]])return viewCC(m[1]);
  if((m=hsh.match(/^ccc-([A-Z]+)-(\d{4})$/))&&CC.K[m[1]])return viewCCEd(m[1],+m[2]);
  if((m=hsh.match(/^ccm-([A-Z]+)-(\d{4})-(\d+)$/))&&CC.K[m[1]])return viewCCM(m[1],+m[2],+m[3]);
  return null;
}
function ccSearch(v,pages){
  if(!CC)return;
  if('continental club championships'.indexOf(v)>=0||'club championships'.indexOf(v)===0||'champions league'.indexOf(v)===0)pages.push(['Continental club championships','iga-clubs']);
  CC.comps.forEach(function(c){if(c.n.toLowerCase().indexOf(v)>=0)pages.push([c.n,'ccc-'+c.k])});
}
function ccFam(hsh){
  var m=hsh.match(/^ccc-([A-Z]+)-(\d{4})$/),cp=m&&CC&&CC.K[m[1]];if(!cp)return null;
  return {title:cp.n,list:cp.eds.map(function(e){return {k:'ccc-'+cp.k+'-'+e[0],l:String(e[0]),n:e[0]+' '+cp.n}})};
}
function ccCrumb(hsh,A){
  var m;if(!CC)return false;
  if(hsh==='iga-clubs'){A('Continental club championships',null);return true}
  if((m=hsh.match(/^ccc-([A-Z]+)$/))&&CC.K[m[1]]){A('Continental club championships','iga-clubs');A(CC.K[m[1]].n,null);return true}
  if((m=hsh.match(/^ccc-([A-Z]+)-(\d{4})$/))&&CC.K[m[1]]){A('Continental club championships','iga-clubs');A(CC.K[m[1]].n,'ccc-'+m[1]);A(m[2],null);return true}
  if((m=hsh.match(/^ccm-([A-Z]+)-(\d{4})-(\d+)$/))&&CC.K[m[1]]){A('Continental club championships','iga-clubs');A(CC.K[m[1]].n,'ccc-'+m[1]);A(m[2],'ccc-'+m[1]+'-'+m[2]);A('Match',null);return true}
  return false;
}
