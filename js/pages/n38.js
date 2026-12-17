/* ---------------- 2037 qualifying, 2038 World Cup, Palestine's rise ---------------- */
function viewWC2038(){
  var N=EX.next38.wc,P=EX.next38,f=N.ko[N.ko.length-1].games[0];
  var h='<h1 class="t">2038 IGA World Cup</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box('2038 IGA World Cup','',[['Host',T(N.host)],['Teams',48],['Edition','10 of '+WCYEARS.length],['Champions',T(N.champ)],['Runners-up',T(N.runner)],['Third place',T(N.thirdTeam)],['Final',T(f[0])+' '+sc(f[2],f[3],f[4])+' '+T(f[1])],['Debut','<a href="#'+TEAM.Palestine.slug+'">'+esc('Palestine')+'</a>']]);
  h+='<p>The <b>2038 IGA World Cup</b> was the tenth edition of the tournament. It was held in '+T(N.host)+' with 48 teams. '+T(N.champ)+' won the title, beating '+T(N.runner)+' '+sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4])+' in the final. '+T(N.thirdTeam)+' finished third. '+T('Palestine')+' reached their first World Cup, reaching the '+palFinish().toLowerCase()+'. See also the <a href="#iga-wc2038-qual">qualifying competition</a> and the <a href="#iga-wchist">World Cup history</a>.</p>';
  h+=toc([['hv','Host selection'],['qt','Qualified teams'],['gs','Group stage'],['ko','Knockout stage'],['aw','Awards'],['vn','Venues and attendance']]);
  h+='<h2 id="hv">Host selection</h2><p>The IGA Congress voted on four bids. '+T(N.host)+' won the vote.</p><table class="wt"><tr><th>Bid</th><th>Votes</th></tr>'+P.hostvote.map(function(v){return '<tr><td class="l">'+T(v[0])+'</td><td class="c">'+v[1]+'</td></tr>'}).join('')+'</table>';
  h+='<h2 id="qt">Qualified teams</h2><table class="wt"><tr><th>Confederation</th><th>Places</th><th>Teams</th></tr>'+DATA.corder.map(function(c){var q=P.qual[c];return '<tr><td class="l">'+C(c)+'</td><td class="c">'+q.qualified.length+'</td><td class="l">'+q.qualified.map(function(t){return T(t)}).join(', ')+'</td></tr>'}).join('')+'</table>';
  var adv={};N.ko[0].games.forEach(function(g){adv[g[0]]=1;adv[g[1]]=1});
  var off=0,kc=0;N.ko.forEach(function(r){kc+=r.games.length});
  h+='<h2 id="gs">Group stage</h2><div class="grid2">'+N.groups.map(function(g){var o=off;off+=g.res.length;return '<div><h3>Group '+g.name+'</h3>'+standings(g,{adv:function(t,i){return i<2?'adv':(adv[t]?'third':'')}})+results(g.res,{key:'wc2038',off:o})+'</div>'}).join('')+'</div>';
  h+='<h2 id="ko">Knockout stage</h2>'+bracket(N.ko,null,{key:'wc2038',off:off})+'<p>Third place: '+T(N.third[0])+' <a href="#gm-wc2038-'+(off+kc)+'">'+sc(N.third[2],N.third[3],N.third[4])+'</a> '+T(N.third[1])+'.</p>'+awardsBlock(2038)+venueBlock('wc2038')+'<div class="note">Group tables, results, match statistics and player records for this edition are simulated.</div>';
  return h+footer();
}
function viewWC2038Qual(){
  var P=EX.next38,h='<h1 class="t">2038 IGA World Cup qualifying</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Qualifying for the <a href="#iga-wc2038">2038 World Cup</a> was played in 2037 in all nine confederations, using the same format as for 2034: single round-robin groups of three to five teams, with group winners ranked ahead of runners-up and the best-ranked teams taking the confederation\'s places. <a href="#'+TEAM.Palestine.slug+'">Palestine</a> won their CONMENA group and qualified for the first time.</p>';
  h+='<table class="wt"><tr><th>Confederation</th><th>Places</th><th>Qualified</th></tr>'+DATA.corder.map(function(c){var q=P.qual[c];return '<tr><td class="l">'+C(c)+'</td><td class="c">'+q.slots+'</td><td class="l">'+q.qualified.map(function(t){return T(t)+(t===q.host?' (hosts)':'')}).join(', ')+'</td></tr>'}).join('')+'</table>';
  DATA.corder.forEach(function(c){var q=P.qual[c],qs={};q.qualified.forEach(function(t){qs[t]=1});
    h+='<h2>'+esc(cname(c))+'</h2><div class="grid2">'+q.groups.map(function(g){return '<div><h3>Group '+g.name+'</h3>'+standings(g,{adv:function(t){return qs[t]?'adv':''}})+results(g.res)+'</div>'}).join('')+'</div>'});
  return h+footer();
}
function palFinish(){return wcFinishIn(EX.next38.wc,'Palestine')||'Did not qualify'}
function palSection(name){
  if(name!=='Palestine'||!EX.next38)return '';
  var P=EX.next38,N=P.wc,g=N.groups.filter(function(x){return x.teams.indexOf('Palestine')>=0})[0],yrs=[2034,2035,2036,2037,2038];
  var ko=null;N.ko.forEach(function(r){r.games.forEach(function(x){if(x[0]==='Palestine'||x[1]==='Palestine')ko=ko||{r:r.round,g:x}})});
  var s='<h2 id="rise">Rise to the World Cup</h2><p>Palestine were among the weaker members of the CONMENA for most of the IGA\'s first four decades and missed the 2034 World Cup in qualifying. After 2034 a new domestic league, a youth programme and the return of players based abroad lifted the team. The rating of the team rose from '+rat('Palestine',2034)+' points at the end of 2034 to '+rat('Palestine',2038)+' at the end of 2038, taking it from '+ord(RANKY[2034].Palestine)+' to '+ord(RANKY[2038].Palestine)+' in the IGA ranking.</p>';
  s+='<table class="wt"><tr><th>Year</th>'+yrs.map(function(y){return '<th>'+y+'</th>'}).join('')+'</tr><tr><td class="c">Year-end rating</td>'+yrs.map(function(y){return '<td class="c">'+rat('Palestine',y)+'</td>'}).join('')+'</tr><tr><td class="c">Ranking</td>'+yrs.map(function(y){return '<td class="c">'+(RANKY[y]['Palestine']||'–')+'</td>'}).join('')+'</tr></table>';
  s+='<p>In 2037 Palestine won '+(function(){var q=P.qual.CONMENA.groups.filter(function(x){return x.teams.indexOf('Palestine')>=0})[0];return 'Group '+q.name+' of CONMENA qualifying ('+q.S.Palestine.W+' wins, '+q.S.Palestine.L+' losses)'})()+' and qualified for the <a href="#iga-wc2038">2038 World Cup</a> in '+T(N.host)+'. They finished '+ordw(g.order.indexOf('Palestine')+1)+' in Group '+g.name+' and were eliminated in the '+(ko?ko.r:'group stage')+(ko?' ('+T(ko.g[0])+' '+sc(ko.g[2],ko.g[3],ko.g[4])+' '+T(ko.g[1])+')':'')+'.</p>';
  return s;
}
