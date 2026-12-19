/* ---------------- scorers, stadium history, referees, managers, rivalries ---------------- */
var HIST=null,MGR=null,SCR=null,STID={},MBYT={},TMC={};
function extraInit(){
  HIST.s.forEach(function(s){STID[s.n+'|'+s.c]=s.id});
  MGR.forEach(function(p){p.s.forEach(function(st){(MBYT[st[0]]=MBYT[st[0]]||[]).push({p:p,f:st[1],e:st[2]})})});
}
var CPN={wc:'World Cup',cup:'Confederation cups',reg:'Regional tournaments',fr:'Friendlies',sr:'Friendly series',ic:'Intercontinental Cup',gc:'Global Challenge',qual:'Qualifying',ter:'Territorial championships',o:'Other'};
function cpTable(cp){return '<table class="wt"><tr><th>Competition type</th><th>Matches</th></tr>'+Object.keys(cp).sort(function(a,b){return cp[b]-cp[a]}).map(function(k){return '<tr><td class="l">'+CPN[k]+'</td><td class="c">'+cp[k]+'</td></tr>'}).join('')+'</table>'}
function matchRef(x){
  var sp=compSpec(x[0]),e=sp&&sp.G[x[1]];
  if(!e)return '<td class="l">'+fdate(x[3])+'</td><td class="l" colspan="2">'+esc(x[0])+'</td><td class="c">'+x[2].toLocaleString('en-US')+'</td>';
  var r=e.r;return '<td class="l">'+fdate(x[3])+'</td><td class="l">'+esc(e.ti||sp.title)+'</td><td class="l">'+T(r[0])+' <a href="#gm-'+x[0]+'-'+x[1]+'">'+sc(r[2],r[3],r[4])+'</a> '+T(r[1])+'</td><td class="c">'+x[2].toLocaleString('en-US')+'</td>';
}
function topTable(top){return '<table class="wt full"><tr><th>Date</th><th>Competition</th><th>Match</th><th>Attendance</th></tr>'+top.map(function(x){return '<tr>'+matchRef(x)+'</tr>'}).join('')+'</table>'}
function stadLink(n,c){var id=STID[n+'|'+c];return id?'<a href="#stad-'+id+'">'+esc(n)+'</a>':esc(n)}
/* scorers */
function scoreBlock(key,n,a,b){
  var S=SCR&&SCR[key]&&SCR[key][n];if(!S)return '<p><small>Player statistics are not recorded for this match.</small></p>';
  function ln(rows){return rows.length?rows.map(function(r){var p=[];if(r[1])p.push(r[1]+' TD');if(r[2])p.push(r[2]+' FG');if(r[3])p.push(r[3]+' extra point'+(r[3]>1?'s':''));if(r[4])p.push(r[4]+' two-point conversion'+(r[4]>1?'s':''));if(r[5])p.push(r[5]+' safety');return OP(r[0])+' ('+p.join(', ')+')'}).join('; '):'\u2013'}
  return '<h2>Scoring summary</h2><table class="wt full"><tr><th>Team</th><th>Scorers</th></tr><tr><td class="l">'+T(a)+'</td><td class="l">'+ln(S[0])+'</td></tr><tr><td class="l">'+T(b)+'</td><td class="l">'+ln(S[1])+'</td></tr></table><p><small>'+(key==='wc2038'||key==='wc2042'||key==='wc2046'||key==='wc2050'?'All scoring plays are recorded.':'Only scoring plays by the key players of each squad are recorded.')+'</small></p>';
}
/* stadiums */
function viewVenues(){
  var h='<h1 class="t">Stadiums</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>The '+HIST.s.length+' stadiums that have hosted IGA matches from 1998 to '+LASTY+', ordered by matches hosted. The <a href="#iga-stadiums">2030 World Cup stadiums</a> have their own page. Use the box to filter by stadium or city.</p><p><input id="vf" placeholder="Filter stadiums" style="padding:4px;width:260px"></p><div class="scroll"><table class="wt full" id="vt"><tr><th>Stadium</th><th>City</th><th>Capacity</th><th>Matches</th><th>Average crowd</th><th>Years</th></tr>';
  h+=HIST.s.map(function(s){return '<tr><td class="l"><a href="#stad-'+s.id+'">'+esc(s.n)+'</a></td><td class="l">'+esc(s.c)+'</td><td class="c">'+s.cap.toLocaleString('en-US')+'</td><td class="c">'+s.m+'</td><td class="c">'+Math.round(s.att/s.m).toLocaleString('en-US')+'</td><td class="c">'+s.f+(s.l>s.f?'\u2013'+s.l:'')+'</td></tr>'}).join('')+'</table></div>';
  setTimeout(function(){var f=$('#vf');if(f)f.oninput=function(){var v=f.value.toLowerCase();[].slice.call($('#vt').rows).forEach(function(r,i){if(i)r.style.display=r.textContent.toLowerCase().indexOf(v)>=0?'':'none'})}},0);
  return h+footer();
}
function viewVenue(id){
  var s=HIST.s[id-1];if(!s)return null;
  var homes=Object.keys(DX.home).filter(function(t){var h=DX.home[t];return h.name===s.n||h.second===s.n});
  var same=HIST.s.filter(function(x){return x.c===s.c&&x.id!==s.id});
  var h='<h1 class="t">'+esc(s.n)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box(esc(s.n),'',[['Location',esc(s.c)],['Capacity',s.cap.toLocaleString('en-US')],homes.length?['Home of',homes.map(function(t){return T(t)}).join(', ')]:null,['First match',s.f],['Latest match',s.l],['Matches hosted',s.m],['Total attendance',s.att.toLocaleString('en-US')],['Average attendance',Math.round(s.att/s.m).toLocaleString('en-US')],['Record attendance',s.top[0][2].toLocaleString('en-US')]]);
  h+='<p><b>'+esc(s.n)+'</b> is a gridiron stadium in '+esc(s.c)+' with a capacity of '+s.cap.toLocaleString('en-US')+'. '+(homes.length?'It is the '+(DX.home[homes[0]].name===s.n?'main':'second')+' home ground of '+T(homes[0])+'. ':'')+'Between '+s.f+' and '+s.l+' it hosted '+s.m+' matches in IGA competitions, drawing '+s.att.toLocaleString('en-US')+' spectators in total, an average of '+Math.round(s.att/s.m).toLocaleString('en-US')+' per match.</p>';
  h+=toc([['cp','Matches by competition'],['bg','Largest crowds']].concat(same.length?[['ot','Other stadiums in '+s.c]]:[]));
  h+='<h2 id="cp">Matches by competition</h2>'+cpTable(s.cp);
  h+='<h2 id="bg">Largest crowds</h2>'+topTable(s.top);
  if(same.length)h+='<h2 id="ot">Other stadiums in '+esc(s.c)+'</h2><ul>'+same.map(function(x){return '<li><a href="#stad-'+x.id+'">'+esc(x.n)+'</a> ('+x.cap.toLocaleString('en-US')+')</li>'}).join('')+'</ul>';
  return h+'<p><a href="#iga-venues">All stadiums</a></p>'+footer();
}
/* referees */
function viewRefs(){
  var h='<h1 class="t">Referees</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Match officials appointed by the <a href="#iga-committees">Referees Committee</a> for IGA matches. Names are invented.</p><div class="scroll"><table class="wt full"><tr><th>Referee</th><th>Nationality</th><th>Matches</th><th>Years</th><th>World Cup matches</th></tr>';
  h+=HIST.r.map(function(r){return '<tr><td class="l"><a href="#ref-'+r.i+'">'+esc(r.name)+'</a></td><td class="l">'+T(r.nat)+'</td><td class="c">'+r.m+'</td><td class="c">'+r.f+'\u2013'+r.l+'</td><td class="c">'+(r.cp.wc||0)+'</td></tr>'}).join('')+'</table></div>';
  return h+footer();
}
function viewRef(i){
  var r=HIST.r.filter(function(x){return x.i===i})[0];if(!r)return null;
  var h='<h1 class="t">'+esc(r.name)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box(esc(r.name),'',[['Nationality',T(r.nat)],['Role','Referee'],['Active',r.f+'\u2013'+r.l],['Matches officiated',r.m],['World Cup matches',r.cp.wc||0],['Rank by matches',HIST.r.indexOf(r)+1+' of '+HIST.r.length]]);
  h+='<p><b>'+esc(r.name)+'</b> is a referee from '+T(r.nat)+' who has officiated '+r.m+' IGA matches between '+r.f+' and '+r.l+'.'+(r.cp.wc?' '+r.cp.wc+' of them were at World Cups.':'')+'</p>';
  h+='<h2>Matches by competition</h2>'+cpTable(r.cp)+'<h2>Largest crowds</h2>'+topTable(r.top);
  return h+'<p><a href="#iga-referees">All referees</a></p>'+footer();
}
/* managers */
function tmc(n){return TMC[n]||(TMC[n]=teamMatches(n))}
function stRec(team,f,e){
  var r={n:0,W:0,L:0,PF:0,PA:0};
  tmc(team).forEach(function(m){var y=+m.d.slice(0,4);if(y<f||y>=e)return;var me=m.a===team,pf=me?m.pa:m.pb,pa=me?m.pb:m.pa;r.n++;r.PF+=pf;r.PA+=pa;if(pf>pa)r.W++;else r.L++});
  return r;
}
function mgrAll(p){var t={n:0,W:0,L:0,PF:0,PA:0};p.s.forEach(function(s){var r=stRec(s[0],s[1],s[2]);for(var k in t)t[k]+=r[k]});return t}
function yr(f,e){return f+'\u2013'+(e>LASTY?'present':e-1)}
function viewMgr(id){
  var p=MGR.filter(function(x){return x.id===id})[0];if(!p)return null;
  var tot=mgrAll(p),cur=p.s.filter(function(s){return s[2]>LASTY})[0];
  var h='<h1 class="t">'+esc(p.n)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box(esc(p.n),'',[['Born',p.b],['Confederation',C(p.c)],['Role','Head coach'],cur?['Current team',T(cur[0])]:null,['Teams managed',p.s.length],['Matches',tot.n],['Record',tot.W+'\u2013'+tot.L],['Win percentage',tot.n?(100*tot.W/tot.n).toFixed(1)+'%':'\u2013']]);
  h+='<p><b>'+esc(p.n)+'</b> (born '+p.b+') is a gridiron head coach. '+(cur?'He is the current head coach of '+T(cur[0])+', where he has been in charge since '+cur[1]+'. ':'He last coached '+T(p.s[p.s.length-1][0])+'. ')+'Over '+tot.n+' recorded matches his teams have won '+tot.W+' and lost '+tot.L+'.</p>';
  h+='<h2>Managerial career</h2><table class="wt full"><tr><th>Team</th><th>Years</th><th>Matches</th><th>Won</th><th>Lost</th><th>Win %</th><th>Points for\u2013against</th></tr>'+p.s.map(function(s){var r=stRec(s[0],s[1],s[2]);return '<tr><td class="l">'+T(s[0])+'</td><td class="c">'+yr(s[1],s[2])+'</td><td class="c">'+r.n+'</td><td class="c">'+r.W+'</td><td class="c">'+r.L+'</td><td class="c">'+(r.n?(100*r.W/r.n).toFixed(1)+'%':'\u2013')+'</td><td class="c">'+r.PF+'\u2013'+r.PA+'</td></tr>'}).join('')+'</table>';
  return h+'<p><a href="#iga-managers">All head coaches</a></p>'+footer();
}
function viewMgrs(){
  var h='<h1 class="t">Head coaches</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Every national team has had a succession of head coaches since 1998. Each record covers all recorded matches: friendlies, series, regional and confederation tournaments, qualifying and World Cups. Names are invented.</p>';
  h+=toc([['cur','Current head coaches'],['win','Most successful']]);
  var cur=MGR.filter(function(p){return p.s.some(function(s){return s[2]>LASTY})});
  h+='<h2 id="cur">Current head coaches ('+cur.length+')</h2><div class="scroll"><table class="wt full"><tr><th>Team</th><th>Coach</th><th>Since</th><th>Matches</th><th>Record</th></tr>'+cur.map(function(p){var s=p.s.filter(function(s){return s[2]>LASTY})[0];return {p:p,s:s}}).sort(function(a,b){return a.s[0]<b.s[0]?-1:1}).map(function(x){var r=stRec(x.s[0],x.s[1],x.s[2]);return '<tr><td class="l">'+T(x.s[0])+'</td><td class="l"><a href="#mgr-'+x.p.id+'">'+esc(x.p.n)+'</a></td><td class="c">'+x.s[1]+'</td><td class="c">'+r.n+'</td><td class="c">'+r.W+'\u2013'+r.L+'</td></tr>'}).join('')+'</table></div>';
  var L=MGR.map(function(p){return {p:p,t:mgrAll(p)}}).filter(function(x){return x.t.n>=30}).sort(function(a,b){return b.t.W-a.t.W}).slice(0,40);
  h+='<h2 id="win">Most successful</h2><p>The forty coaches with the most wins.</p><table class="wt full"><tr><th>Coach</th><th>Teams</th><th>Matches</th><th>Won</th><th>Lost</th><th>Win %</th></tr>'+L.map(function(x){return '<tr><td class="l"><a href="#mgr-'+x.p.id+'">'+esc(x.p.n)+'</a></td><td class="l">'+x.p.s.map(function(s){return T(s[0])}).join(', ')+'</td><td class="c">'+x.t.n+'</td><td class="c">'+x.t.W+'</td><td class="c">'+x.t.L+'</td><td class="c">'+(100*x.t.W/x.t.n).toFixed(1)+'%</td></tr>'}).join('')+'</table>';
  return h+footer();
}
function managersSection(name){
  var L=(MBYT[name]||[]).slice().sort(function(a,b){return a.f-b.f});if(!L.length)return '';
  return collapse('Head coaches ('+L.length+')','<table class="wt full"><tr><th>Coach</th><th>Years</th><th>Matches</th><th>Won</th><th>Lost</th><th>Win %</th></tr>'+L.map(function(x){var r=stRec(name,x.f,x.e);return '<tr><td class="l"><a href="#mgr-'+x.p.id+'">'+esc(x.p.n)+'</a></td><td class="c">'+yr(x.f,x.e)+'</td><td class="c">'+r.n+'</td><td class="c">'+r.W+'</td><td class="c">'+r.L+'</td><td class="c">'+(r.n?(100*r.W/r.n).toFixed(1)+'%':'\u2013')+'</td></tr>'}).join('')+'</table>',false);
}
/* rivalries */
var KN={f:'Friendlies',s:'Friendly series',a:'Annual championships',t:'Territorial championships',r:'Regional tournaments',c:'Confederation and cup competitions',q:'Qualifying',w:'World Cups'};
function vsUrl(a,b){return 'vs-'+TEAM[a].slug+'--'+TEAM[b].slug}
function viewVs(a,b){
  var L=ALLM.filter(function(m){return (m.a===a&&m.b===b)||(m.a===b&&m.b===a)});
  var h='<h1 class="t">'+esc(a)+' v '+esc(b)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  if(!L.length)return h+'<p>These federations have not met in the simulated results.</p>'+footer();
  var wa=0,wb=0,pa=0,pb=0,sa=0,sb=0,bsa=0,bsb=0,ba=null,bb=null,last=null,kind={};
  L.forEach(function(m){var x=m.a===a?m.pa:m.pb,y=m.a===a?m.pb:m.pa;pa+=x;pb+=y;var k=kind[m.k]=kind[m.k]||{a:0,b:0};
    if(x>y){wa++;k.a++;sa++;sb=0;if(sa>bsa)bsa=sa;if(!ba||x-y>ba.d)ba={d:x-y,m:m,x:x,y:y}}else{wb++;k.b++;sb++;sa=0;if(sb>bsb)bsb=sb;if(!bb||y-x>bb.d)bb={d:y-x,m:m,x:x,y:y}}});
  var cs=sa?T(a)+' '+sa+' win'+(sa>1?'s':''):T(b)+' '+sb+' win'+(sb>1?'s':'');
  h+=box(esc(a)+' v '+esc(b),'',[['Meetings',L.length],['First meeting',fdate(L[0].d)],['Latest meeting',fdate(L[L.length-1].d)],[esc(a)+' wins',wa],[esc(b)+' wins',wb],['Points',pa+'\u2013'+pb],['Longest streak',esc(a)+' '+bsa+', '+esc(b)+' '+bsb],['Current streak',cs]]);
  h+='<p>The <b>'+esc(a)+'\u2013'+esc(b)+'</b> rivalry has produced '+L.length+' recorded meetings since '+L[0].d.slice(0,4)+'. '+(wa===wb?'The record is level at '+wa+' wins each.':T(wa>wb?a:b)+' leads the series '+Math.max(wa,wb)+'\u2013'+Math.min(wa,wb)+'.')+' '+(a in TEAM&&TEAM[a].cur===TEAM[b].cur?'Both teams belong to the '+C(TEAM[a].cur)+'.':'The teams belong to different confederations ('+C(TEAM[a].cur)+' and '+C(TEAM[b].cur)+').')+'</p>';
  h+=toc([['rs','Results by competition'],['bw','Biggest wins'],['all','All meetings']]);
  h+='<h2 id="rs">Results by competition</h2><table class="wt"><tr><th>Competition type</th><th>'+esc(a)+'</th><th>'+esc(b)+'</th></tr>'+Object.keys(kind).map(function(k){return '<tr><td class="l">'+KN[k]+'</td><td class="c">'+kind[k].a+'</td><td class="c">'+kind[k].b+'</td></tr>'}).join('')+'</table>';
  function bw(x,t){return x?'<tr><td class="l">'+T(t)+'</td><td class="c">'+x.x+'\u2013'+x.y+(t===a?'':'')+'</td><td class="l">'+fdate(x.m.d)+'</td><td class="l"><a href="#'+x.m.link+'">'+esc(x.m.comp)+'</a></td></tr>':''}
  h+='<h2 id="bw">Biggest wins</h2><table class="wt"><tr><th>Winner</th><th>Score</th><th>Date</th><th>Competition</th></tr>'+bw(ba,a).replace(/<td class="c">\d+\u2013\d+/,function(s){return '<td class="c">'+ba.x+'\u2013'+ba.y})+(bb?'<tr><td class="l">'+T(b)+'</td><td class="c">'+bb.y+'\u2013'+bb.x+'</td><td class="l">'+fdate(bb.m.d)+'</td><td class="l"><a href="#'+bb.m.link+'">'+esc(bb.m.comp)+'</a></td></tr>':'')+'</table>';
  h+='<h2 id="all">All meetings</h2><div class="scroll"><table class="wt full"><tr><th>Date</th><th>Competition</th><th>Home</th><th>Score</th><th>Away</th></tr>'+L.slice().reverse().map(function(m){var w=m.pa>m.pb;return '<tr><td>'+fdate(m.d)+'</td><td class="l"><a href="#'+m.link+'">'+esc(m.comp)+'</a></td><td class="r"'+(w?' style="font-weight:700"':'')+'>'+T(m.a)+'</td><td class="c">'+sc(m.pa,m.pb,m.ot)+'</td><td class="l"'+(w?'':' style="font-weight:700"')+'>'+T(m.b)+'</td></tr>'}).join('')+'</table></div>';
  return h+'<p><a href="#iga-rivalries">All rivalries</a> \u00b7 <a href="#iga-h2h">Head-to-head tool</a></p>'+footer();
}
var RIVS=null;
function rivalList(){
  if(RIVS)return RIVS;var c={};
  ALLM.forEach(function(m){var k=m.a<m.b?m.a+'|'+m.b:m.b+'|'+m.a,r=c[k]||(c[k]={a:m.a<m.b?m.a:m.b,b:m.a<m.b?m.b:m.a,n:0,wa:0,wb:0,last:''});r.n++;var x=m.a===r.a?m.pa:m.pb,y=m.a===r.a?m.pb:m.pa;if(x>y)r.wa++;else r.wb++;if(m.d>r.last)r.last=m.d});
  RIVS=Object.keys(c).map(function(k){return c[k]}).sort(function(x,y){return y.n-x.n});return RIVS;
}
function viewRivalries(){
  var names=DATA.teams.map(function(t){return t.name}).sort();
  var opt=function(sel){return names.map(function(n){return '<option'+(n===sel?' selected':'')+'>'+esc(n)+'</option>'}).join('')};
  var h='<h1 class="t">Rivalries</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Pick any two federations for a full rivalry page, or browse the most frequent meetings below.</p><p><select id="va" style="padding:4px">'+opt('Canada')+'</select> v <select id="vb" style="padding:4px">'+opt('United States')+'</select> <button id="vgo" style="padding:4px 10px">Show rivalry</button></p>';
  h+='<h2>Most frequent meetings</h2><div class="scroll"><table class="wt full"><tr><th>Rivalry</th><th>Meetings</th><th>Record</th><th>Latest</th></tr>'+rivalList().slice(0,60).map(function(r){return '<tr><td class="l"><a href="#'+vsUrl(r.a,r.b)+'">'+esc(r.a)+' v '+esc(r.b)+'</a></td><td class="c">'+r.n+'</td><td class="c">'+r.wa+'\u2013'+r.wb+'</td><td class="c">'+fdate(r.last)+'</td></tr>'}).join('')+'</table></div>';
  setTimeout(function(){var g=$('#vgo');if(g)g.onclick=function(){var a=$('#va').value,b=$('#vb').value;if(a!==b)location.hash=vsUrl(a,b)}},0);
  return h+footer();
}

/* ---------------- on this day, random match ---------------- */
function viewOnThisDay(md){
  var now=new Date(),mm=md||('0'+(now.getMonth()+1)).slice(-2)+'-'+('0'+now.getDate()).slice(-2);
  var MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
  var mo=+mm.slice(0,2),dy=+mm.slice(3);
  var L=ALLM.filter(function(m){return m.d.slice(5,10)===mm}),by={};
  L.forEach(function(m){(by[m.d.slice(0,4)]=by[m.d.slice(0,4)]||[]).push(m)});
  var h='<h1 class="t">On this day: '+MN[mo-1]+' '+dy+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+='<p>Pick a date: <select id="odm" style="padding:4px">'+MN.map(function(n,i){return '<option value="'+(i+1)+'"'+(i+1===mo?' selected':'')+'>'+n+'</option>'}).join('')+'</select> <input id="odd" type="number" min="1" max="31" value="'+dy+'" style="padding:4px;width:60px"> <button id="odg" style="padding:4px 10px">Go</button></p>';
  var yrs=Object.keys(by).sort();
  if(!yrs.length)return h+'<p>No matches were played on this date.</p>'+footer();
  h+='<p>'+L.length+' recorded matches were played on '+MN[mo-1]+' '+dy+' across '+yrs.length+' years.</p>';
  var wc=L.filter(function(m){return m.k==='w'});
  if(wc.length)h+='<p>World Cup matches on this day: '+wc.map(function(m){return T(m.a)+' '+sc(m.pa,m.pb,m.ot)+' '+T(m.b)+' ('+m.d.slice(0,4)+')'}).join('; ')+'.</p>';
  yrs.forEach(function(y){h+='<h3>'+y+'</h3><ul>'+by[y].slice(0,12).map(function(m){return '<li>'+T(m.a)+' '+sc(m.pa,m.pb,m.ot)+' '+T(m.b)+' \u2013 <a href="#'+m.link+'">'+esc(m.comp)+'</a></li>'}).join('')+(by[y].length>12?'<li>and '+(by[y].length-12)+' more</li>':'')+'</ul>'});
  setTimeout(function(){var g=$('#odg');if(g)g.onclick=function(){var m=+$('#odm').value,d=+$('#odd').value;if(m>=1&&m<=12&&d>=1&&d<=31)location.hash='iga-onthisday-'+('0'+m).slice(-2)+'-'+('0'+d).slice(-2)}},0);
  return h+footer();
}
function randomMatch(){
  var ks=Object.keys(DX.idx.comps),k=ks[Math.floor(Math.random()*ks.length)],n=Math.floor(Math.random()*DX.idx.comps[k].n);
  location.replace('#gm-'+k+'-'+n);
}
