/* ---------------- 2041 qualifying, 2042 World Cup, World Cup debutants ---------------- */
function viewWC2042(){
  var N=EX.next42.wc,P=EX.next42,f=N.ko[N.ko.length-1].games[0],DB=P.debuts,rec=wcDebutRecord();
  var h='<h1 class="t">2042 IGA World Cup</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box('2042 IGA World Cup','',[['Host',T(N.host)],['Teams',48],['Edition','11 of '+WCYEARS.length],['Champions',T(N.champ)],['Runners-up',T(N.runner)],['Third place',T(N.thirdTeam)],['Final',T(f[0])+' '+sc(f[2],f[3],f[4])+' '+T(f[1])],['Debutants','<a href="#iga-wcdebuts">'+DB.length+' (record)</a>']]);
  h+='<p>The <b>2042 IGA World Cup</b> was the eleventh edition of the tournament. It was held in '+T(N.host)+' with 48 teams. '+T(N.champ)+' won the title, beating '+T(N.runner)+' '+sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4])+' in the final. '+T(N.thirdTeam)+' finished third.</p>';
  h+='<p>The tournament had <b>'+DB.length+' debutants</b>, the most of any World Cup and '+(DB.length-rec.prev.n)+' more than the previous record of '+rec.prev.n+', set in '+rec.prev.y+'. '+T(N.host)+' were among them, playing at the finals for the first time as hosts. Most of the newcomers had been supported by IGA Forward, a development fund the IGA set up in 2039 for the leading members that had never qualified. '+debutBest(DB,N)+' See also the <a href="#iga-wc2042-qual">qualifying competition</a>, the <a href="#iga-wcdebuts">list of World Cup debutants</a> and the <a href="#iga-wchist">World Cup history</a>.</p>';
  h+='<p>'+topFour(N)+'</p>';
  h+=toc([['hv','Host selection'],['qt','Qualified teams'],['db','Debutants'],['gs','Group stage'],['ko','Knockout stage']].concat(PO.aw['2042']?[['aw','Awards']]:[]).concat([['vn','Venues and attendance']]));
  h+='<h2 id="hv">Host selection</h2><p>The IGA Congress chose the host in 2039 from four bids. '+T(N.host)+', which had never played at a World Cup, won the vote; the hosts qualify automatically.</p><table class="wt"><tr><th>Bid</th><th>Votes</th></tr>'+P.hostvote.map(function(v){return '<tr><td class="l">'+T(v[0])+'</td><td class="c">'+v[1]+'</td></tr>'}).join('')+'</table>';
  h+='<h2 id="qt">Qualified teams</h2><table class="wt"><tr><th>Confederation</th><th>Places</th><th>Teams</th><th>Debutants</th></tr>'+DATA.corder.map(function(c){var q=P.qual[c];if(!q)return '';var d=q.qualified.filter(function(t){return DB.indexOf(t)>=0});return '<tr><td class="l">'+C(c)+'</td><td class="c">'+q.qualified.length+'</td><td class="l">'+q.qualified.map(function(t){return DB.indexOf(t)>=0?'<i>'+T(t)+'</i>':T(t)}).join(', ')+'</td><td class="c">'+d.length+'</td></tr>'}).join('')+'</table><p><small>Debutants in italics.</small></p>';
  h+='<h2 id="db">Debutants</h2><table class="wt full"><tr><th>Team</th><th>Confederation</th><th>Group</th><th>Result</th></tr>'+DB.map(function(t){var g=N.groups.filter(function(x){return x.teams.indexOf(t)>=0})[0];return '<tr><td class="l">'+T(t)+'</td><td class="c">'+C(TEAM[t].cur)+'</td><td class="c">'+g.name+' ('+ordw(g.order.indexOf(t)+1)+')</td><td class="l">'+esc(wcFinishIn(N,t))+'</td></tr>'}).join('')+'</table>';
  var adv={};N.ko[0].games.forEach(function(g){adv[g[0]]=1;adv[g[1]]=1});
  var off=0,kc=0;N.ko.forEach(function(r){kc+=r.games.length});
  h+='<h2 id="gs">Group stage</h2><div class="grid2">'+N.groups.map(function(g){var o=off;off+=g.res.length;return '<div><h3>Group '+g.name+'</h3>'+standings(g,{adv:function(t,i){return i<2?'adv':(adv[t]?'third':'')}})+results(g.res,{key:'wc2042',off:o})+'</div>'}).join('')+'</div>';
  h+='<h2 id="ko">Knockout stage</h2>'+bracket(N.ko,null,{key:'wc2042',off:off})+'<p>Third place: '+T(N.third[0])+' <a href="#gm-wc2042-'+(off+kc)+'">'+sc(N.third[2],N.third[3],N.third[4])+'</a> '+T(N.third[1])+'.</p>'+awardsBlock(2042)+venueBlock('wc2042')+'<div class="note">Group tables, results and match statistics for this edition are simulated.</div>';
  return h+footer();
}
function debutBest(DB,N){
  var R=['Champions','Runners-up','Third place','Fourth place','Quarter-finals','Round of 16','Round of 32'],best=null;
  DB.forEach(function(t){var f=wcFinishIn(N,t),k=R.indexOf(f);if(k>=0&&(best===null||k<best.k))best={t:t,f:f,k:k}});
  var ko=DB.filter(function(t){return R.indexOf(wcFinishIn(N,t))>=0}).length;
  if(!best)return 'None of them got past the group stage.';
  return ko+' of them reached the knockout stage, and the best-placed was '+T(best.t)+', '+(best.k<=3?'who finished '+best.f.toLowerCase().replace(' place',''):'who reached the '+best.f.toLowerCase())+'.';
}
function wcDebutRecord(){
  var D=wcDebuts(),prev={n:0,y:0};WCYEARS.forEach(function(y){if(y>2002&&y<2042&&D[y].length>prev.n)prev={n:D[y].length,y:y}});
  return {D:D,prev:prev};
}
function viewWC2042Qual(){
  var P=EX.next42,DB=P.debuts,h='<h1 class="t">2042 IGA World Cup qualifying</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Qualifying for the <a href="#iga-wc2042">2042 World Cup</a> was played in 2041 in all nine confederations, in the same format as for 2034 and 2038: single round-robin groups of three to five teams, with group winners ranked ahead of runners-up and the best-ranked teams taking the confederation\'s places. '+(DB.length-1)+' teams qualified for the first time, and the hosts, '+T(P.wc.host)+', also made their debut, giving a record '+DB.length+' newcomers at the finals.</p>';
  h+='<table class="wt"><tr><th>Confederation</th><th>Places</th><th>Qualified</th></tr>'+DATA.corder.map(function(c){var q=P.qual[c];if(!q)return '';return '<tr><td class="l">'+C(c)+'</td><td class="c">'+q.slots+'</td><td class="l">'+q.qualified.map(function(t){return T(t)+(t===q.host?' (hosts)':'')+(DB.indexOf(t)>=0?' <small>(debut)</small>':'')}).join(', ')+'</td></tr>'}).join('')+'</table>';
  DATA.corder.forEach(function(c){var q=P.qual[c];if(!q)return;var qs={};q.qualified.forEach(function(t){qs[t]=1});
    var qo=0;h+='<h2>'+esc(cname(c))+'</h2><div class="grid2">'+q.groups.map(function(g){var o=qo;qo+=g.res.length;return '<div><h3>Group '+g.name+'</h3>'+standings(g,{adv:function(t){return qs[t]?'adv':''}})+results(g.res,{key:'qual2041'+c,off:o})+'</div>'}).join('')+'</div>'});
  return h+footer();
}
function viewWCDebuts(){
  var r=wcDebutRecord(),D=r.D,E=wcEds(),tot=0;
  var h='<h1 class="t">List of IGA World Cup debutants</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  WCYEARS.forEach(function(y){tot+=D[y].length});
  h+='<p>'+tot+' federations have played at the <a href="#iga-wchist">IGA World Cup</a> since the first edition in 2002. This list gives the teams that appeared for the first time at each edition. The <a href="#iga-wc2042">2042 World Cup</a> in '+T(EX.next42.wc.host)+' had the most debutants, '+D[2042].length+', beating the '+r.prev.n+' of '+r.prev.y+', when the tournament grew from 16 to 32 teams.</p>';
  h+='<table class="wt"><tr><th>Edition</th><th>Host</th><th>Teams</th><th>Debutants</th></tr>'+E.map(function(e){return '<tr><td class="c"><a href="#'+e.link+'">'+e.y+'</a></td><td class="l">'+T(e.host)+'</td><td class="c">'+e.n+'</td><td class="c">'+(e.y===2042?'<b>'+D[e.y].length+'</b>':D[e.y].length)+'</td></tr>'}).join('')+'</table>';
  WCYEARS.slice().reverse().forEach(function(y){h+='<h2>'+y+'</h2><p>'+(D[y].length?D[y].map(function(t){return T(t)}).join(', ')+'.':'No debutants.')+'</p>'});
  return h+footer();
}
function topFour(N){
  var sf=[];N.ko[N.ko.length-2].games.forEach(function(g){sf.push(g[0],g[1])});
  var seen={};wcEds().forEach(function(e){if(e.y>=2042)return;var w=e.y===2030?DATA:wcOf(e.y);w.ko[w.ko.length-2].games.forEach(function(g){seen[g[0]]=1;seen[g[1]]=1})});
  var nw=sf.filter(function(t){return !seen[t]}),ord4=[N.champ,N.runner,N.thirdTeam].concat(sf.filter(function(t){return [N.champ,N.runner,N.thirdTeam].indexOf(t)<0}));
  return 'The top four of '+andList(ord4)+' had never been seen before at a World Cup'+(nw.length?': '+(nw.length===3?'three of them':nw.length===4?'all four':nw.length===1?'one of them':'two of them')+' ('+andList(nw)+') reached the semi-finals for the first time':'')+'.';
}
function andList(L){var a=L.map(function(t){return T(t)});return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]}
