/* ---------------- all-time World Cup pages ---------------- */
var WCYEARS=[2002,2006,2010,2014,2018,2022,2026,2030,2034,2038,2042,2046,2050],WCA=null;
function wcGames(y){
  var out=[];
  if(y===2030){DATA.games.forEach(function(g,i){out.push({y:y,st:g.stage==='Group'?'Group '+g.group:g.stage,a:g.a,b:g.b,pa:g.pa,pb:g.pb,ot:g.ot,lk:'match-'+i})});return out}
  var sp=compSpec('wc'+y);if(!sp)return out;
  sp.G.forEach(function(g,i){var r=g.r;out.push({y:y,st:g.st,a:r[0],b:r[1],pa:r[2],pb:r[3],ot:!!r[4],lk:'gm-wc'+y+'-'+i})});
  return out;
}
function wcAll(){
  if(WCA)return WCA;
  var G=[],T_={},E=wcEds();
  WCYEARS.forEach(function(y){G=G.concat(wcGames(y))});
  function rec(n){return T_[n]=T_[n]||{n:n,ap:{},p:0,w:0,l:0,pf:0,pa:0,g:0,s:0,b:0,best:null}}
  G.forEach(function(g){
    [[g.a,g.pa,g.pb],[g.b,g.pb,g.pa]].forEach(function(x){var r=rec(x[0]);r.ap[g.y]=1;r.p++;r.pf+=x[1];r.pa+=x[2];if(x[1]>x[2])r.w++;else r.l++});
  });
  E.forEach(function(e){rec(e.champ).g++;rec(e.runner).s++;rec(e.third).b++});
  Object.keys(T_).forEach(function(n){var r=T_[n];WCYEARS.forEach(function(y){if(!r.ap[y])return;var f=opFinish(n,y);if(f&&(r.best===null||FINRANK[f]<FINRANK[r.best.f]))r.best={f:f,y:y}})});
  WCA={G:G,T:T_,E:E};return WCA;
}
function wcPct(r){return r.p?(r.w/r.p*100).toFixed(1):'0.0'}
function viewWCRecords(){
  var A=wcAll(),L=Object.keys(A.T).map(function(n){return A.T[n]});
  var h='<h1 class="t">IGA World Cup records and statistics</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+='<p>This article lists all-time team and player records of the <a href="#iga-wchist">IGA World Cup</a>, covering the '+WCYEARS.length+' editions from 2002 to '+LASTY+' and '+A.G.length.toLocaleString('en-US')+' matches. Records for a single edition are on each tournament\'s awards page, and the <a href="#iga-records">2030 records</a> have their own article.</p>';
  h+=toc([['md','Medal table'],['tm','Team records'],['mt','Match records'],['pl','Player records']]);
  var md=L.filter(function(r){return r.g+r.s+r.b}).sort(function(a,b){return b.g-a.g||b.s-a.s||b.b-a.b||(a.n<b.n?-1:1)});
  h+='<h2 id="md">Medal table</h2><p>Places one to three at each edition. Third place has been decided by a play-off at every tournament.</p><table class="wt"><tr><th>Rank</th><th>Team</th><th>Champions</th><th>Runners-up</th><th>Third place</th><th>Total</th></tr>'+md.map(function(r,i){return '<tr><td class="c">'+(i+1)+'</td><td class="l">'+T(r.n)+'</td><td class="c">'+r.g+'</td><td class="c">'+r.s+'</td><td class="c">'+r.b+'</td><td class="c"><b>'+(r.g+r.s+r.b)+'</b></td></tr>'}).join('')+'</table>';
  var tb=L.slice().sort(function(a,b){return b.w-a.w||b.p-a.p});
  h+='<h2 id="tm">Team records</h2><h3>All-time table</h3><p>Every team that has played at a World Cup, ranked by matches won. Matches settled in overtime count as a win and a loss.</p><table class="wt"><tr><th>#</th><th>Team</th><th>Editions</th><th>P</th><th>W</th><th>L</th><th>Win %</th><th>PF</th><th>PA</th><th>PD</th><th>Best finish</th></tr>'+tb.map(function(r,i){var pd=r.pf-r.pa,ap=Object.keys(r.ap).length;return '<tr><td class="c">'+(i+1)+'</td><td class="l"><a href="#wcteam-'+TEAM[r.n].slug+'">'+flagImg(TEAM[r.n].flag)+esc(r.n)+'</a></td><td class="c">'+ap+'</td><td class="c">'+r.p+'</td><td class="c">'+r.w+'</td><td class="c">'+r.l+'</td><td class="c">'+wcPct(r)+'</td><td class="c">'+r.pf+'</td><td class="c">'+r.pa+'</td><td class="c">'+(pd>0?'+':'')+pd+'</td><td class="l">'+(r.best?esc(r.best.f)+' <small>('+r.best.y+')</small>':'\u2013')+'</td></tr>'}).join('')+'</table>';
  var everW=L.filter(function(r){return Object.keys(r.ap).length===WCYEARS.length});
  h+='<h3>Ever-present teams</h3><p>'+(everW.length?everW.length+' team'+(everW.length>1?'s have':' has')+' played at all '+WCYEARS.length+' World Cups: '+everW.map(function(r){return T(r.n)}).join(', ')+'.':'No team has played at every World Cup.')+'</p>';
  function mlist(arr){return '<table class="wt"><tr><th>Year</th><th>Round</th><th>Match</th><th>Score</th></tr>'+arr.map(function(g){return '<tr><td class="c"><a href="#'+wcLink(g.y)+'">'+g.y+'</a></td><td class="l">'+esc(g.st)+'</td><td class="l">'+T(g.a)+' v '+T(g.b)+'</td><td class="c nw"><a href="#'+g.lk+'">'+sc(g.pa,g.pb,g.ot)+'</a></td></tr>'}).join('')+'</table>'}
  h+='<h2 id="mt">Match records</h2><h3>Largest winning margins</h3>'+mlist(A.G.slice().sort(function(a,b){return Math.abs(b.pa-b.pb)-Math.abs(a.pa-a.pb)||b.y-a.y}).slice(0,10));
  h+='<h3>Highest-scoring matches</h3>'+mlist(A.G.slice().sort(function(a,b){return (b.pa+b.pb)-(a.pa+a.pb)||b.y-a.y}).slice(0,10));
  var fin=A.E.map(function(e){return {y:e.y,st:'Final',a:e.f[0],b:e.f[1],pa:e.f[2],pb:e.f[3],ot:e.f[4],lk:wcLink(e.y)}});
  h+='<h3>Closest finals</h3>'+mlist(fin.slice().sort(function(a,b){return Math.abs(a.pa-a.pb)-Math.abs(b.pa-b.pb)||a.y-b.y}).slice(0,5));
  var ov=A.G.filter(function(g){return g.ot}).length;
  h+='<p>'+ov+' World Cup matches have gone to overtime. Average points per match: '+(A.G.reduce(function(s,g){return s+g.pa+g.pb},0)/A.G.length).toFixed(1)+'.</p>';
  var P=PO.p.map(function(p,i){var c=opCareer(p);c.i=i;c.t=p.t;c.ed=p.e.length;return c});
  function plist(key,lab,extra){return '<table class="wt"><tr><th>#</th><th>Player</th><th>Team</th><th>'+lab+'</th>'+(extra?'<th>'+extra[1]+'</th>':'')+'<th>Editions</th></tr>'+P.filter(function(c){return c[key]>0}).sort(function(a,b){return b[key]-a[key]||b.g-a.g}).slice(0,15).map(function(c,k){return '<tr><td class="c">'+(k+1)+'</td><td class="l">'+OP(c.i)+'</td><td class="l">'+T(c.t)+'</td><td class="c"><b>'+c[key]+'</b></td>'+(extra?'<td class="c">'+c[extra[0]]+'</td>':'')+'<td class="c">'+c.ed+'</td></tr>'}).join('')+'</table>'}
  h+='<h2 id="pl">Player records</h2><p>Career totals across all World Cups. Before 2038, scoring was recorded for the eleven key players of each squad only.</p>';
  h+='<h3>Most points</h3>'+plist('pts','Points',['g','Matches'])+'<h3>Most touchdowns</h3>'+plist('td','TD',['g','Matches'])+'<h3>Most touchdown passes</h3>'+plist('ptd','TD passes',['g','Matches'])+'<h3>Most field goals</h3>'+plist('fg','FG',['g','Matches'])+'<h3>Most matches played</h3>'+plist('g','Matches',null);
  var mvp=WCYEARS.filter(function(y){return PO.aw[String(y)]});
  h+='<h3>Most valuable players</h3><table class="wt"><tr><th>Year</th><th>Player</th><th>Team</th></tr>'+mvp.map(function(y){var a=PO.aw[String(y)];return '<tr><td class="c"><a href="#wcaw-'+y+'">'+y+'</a></td><td class="l">'+OP(a.mvp)+'</td><td class="l">'+T(PO.p[a.mvp].t)+'</td></tr>'}).join('')+'</table>';
  return h+footer();
}
function viewWCTeam(t){
  var n=t.name,A=wcAll(),r=A.T[n];
  var h='<h1 class="t">'+esc(n)+' at the IGA World Cup</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  if(!r){return h+'<p>'+T(n)+' has not yet qualified for an <a href="#iga-wchist">IGA World Cup</a>.</p>'+footer()}
  var ys=WCYEARS.filter(function(y){return r.ap[y]}),G=A.G.filter(function(g){return g.a===n||g.b===n});
  h+=box(esc(n)+' at the World Cup',flagImg(t.flag).replace('class="fl"','class="fl" style="width:72px;height:54px"'),[['Appearances',ys.length+' of '+WCYEARS.length],['First',ys[0]],['Latest',ys[ys.length-1]],['Best finish',r.best?esc(r.best.f)+' ('+r.best.y+')':'\u2013'],['Titles',r.g||'None'],['Record','W'+r.w+' L'+r.l],['Points','For '+r.pf+', against '+r.pa]]);
  var nw=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen'],s;
  if(ys.length===1)s=T(n)+' has played at one <a href="#iga-wchist">IGA World Cup</a>, in '+ys[0]+', '+finPhrase(r.best.f)+'. ';
  else s=T(n)+' has played at '+(ys.length===WCYEARS.length?'all '+nw[ys.length]:nw[ys.length]+' of the '+nw[WCYEARS.length])+' <a href="#iga-wchist">IGA World Cups</a>, first in '+ys[0]+' and most recently in '+ys[ys.length-1]+'. '+(r.g?'The team has won the title '+(r.g===1?'once':r.g===2?'twice':nw[r.g]+' times')+'. ':'Its best finish came in '+r.best.y+', '+finPhrase(r.best.f)+'. ');
  s+='Across '+r.p+' matches it has won '+r.w+' and lost '+r.l+', scoring '+r.pf+' points and conceding '+r.pa+'.';
  h+='<p>'+s+'</p>';
  h+=toc([['ed','Record by edition'],['re','Results'],['sc','Leading scorers']]);
  h+='<h2 id="ed">Record by edition</h2><table class="wt full"><tr><th>Year</th><th>Host</th><th>Result</th><th>P</th><th>W</th><th>L</th><th>PF</th><th>PA</th><th>Squad</th></tr>'+WCYEARS.map(function(y){
    var e=A.E.filter(function(x){return x.y===y})[0];
    if(!r.ap[y])return '<tr><td class="c"><a href="#'+wcLink(y)+'">'+y+'</a></td><td class="l">'+T(e.host)+'</td><td class="l" colspan="7" style="color:var(--muted)">Did not qualify</td></tr>';
    var gs=G.filter(function(g){return g.y===y}),w=0,pf=0,pa=0;gs.forEach(function(g){var me=g.a===n,f=me?g.pa:g.pb,a=me?g.pb:g.pa;pf+=f;pa+=a;if(f>a)w++});
    var f=opFinish(n,y);
    return '<tr><td class="c"><a href="#'+wcLink(y)+'">'+y+'</a></td><td class="l">'+T(e.host)+'</td><td class="l"'+(f==='Champions'?' style="font-weight:700"':'')+'>'+esc(f)+'</td><td class="c">'+gs.length+'</td><td class="c">'+w+'</td><td class="c">'+(gs.length-w)+'</td><td class="c">'+pf+'</td><td class="c">'+pa+'</td><td class="c"><a href="#wcsq-'+y+'-'+t.slug+'">Squad</a></td></tr>'}).join('')+'</table>';
  h+='<h2 id="re">Results</h2>';
  ys.forEach(function(y){h+='<h3>'+y+'</h3><table class="wt full"><tr><th>Round</th><th>Opponent</th><th>Result</th><th>Score</th></tr>'+G.filter(function(g){return g.y===y}).map(function(g){var me=g.a===n,o=me?g.b:g.a,f=me?g.pa:g.pb,a=me?g.pb:g.pa;return '<tr><td class="l">'+esc(g.st)+'</td><td class="l">'+T(o)+'</td><td class="c">'+(f>a?'W':'L')+'</td><td class="c nw"><a href="#'+g.lk+'">'+sc(f,a,g.ot)+'</a></td></tr>'}).join('')+'</table>'});
  var L=(OPT[n]||[]).map(function(i){var c=opCareer(PO.p[i]);c.i=i;c.ed=PO.p[i].e.length;return c}).filter(function(c){return c.pts>0}).sort(function(a,b){return b.pts-a.pts||b.td-a.td}).slice(0,10);
  h+='<h2 id="sc">Leading scorers</h2>'+(L.length?'<table class="wt"><tr><th>#</th><th>Player</th><th>Editions</th><th>Matches</th><th>Points</th><th>TD</th><th>FG</th></tr>'+L.map(function(c,k){return '<tr><td class="c">'+(k+1)+'</td><td class="l">'+OP(c.i)+'</td><td class="c">'+c.ed+'</td><td class="c">'+c.g+'</td><td class="c"><b>'+c.pts+'</b></td><td class="c">'+c.td+'</td><td class="c">'+c.fg+'</td></tr>'}).join('')+'</table>':'<p>No points recorded.</p>');
  h+='<p>See also: <a href="#'+t.slug+'">'+esc(n)+' national gridiron federation</a> \u00b7 <a href="#iga-wcrecords">World Cup records and statistics</a>.</p>';
  return h+footer();
}
