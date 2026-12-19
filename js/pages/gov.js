/* ---------------- governance ---------------- */
function govP(p){return esc(p.n)+' ('+T(p.t)+')'}
function viewGov(){
  var h='<h1 class="t">IGA presidents and congresses</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>The <b>International Gridiron Association</b> is governed by its member federations, which meet each year in a <b>congress</b>. The congress elects a president for a four-year term and approves the budget, new members and changes to the laws.</p>';
  h+=toc([['pr','Presidents'],['cg','Congresses'],['ex','Executive Committee'],['ctrv','Controversies']]);
  h+='<h2 id="pr">Presidents</h2><table class="wt full"><tr><th>#</th><th>President</th><th>Federation</th><th>Term</th><th>Notes</th></tr>';
  GOV.pres.forEach(function(p,i){var cur=p.to===null;h+='<tr><td>'+(i+1)+'</td><td class="l"><b>'+esc(p.n)+'</b></td><td class="l">'+T(p.t)+'</td><td>'+p.from+'–'+(cur?'present':p.to)+'</td><td class="l">'+(p.n==='Zofia Lima'?'Resigned in 2012; see <a href="#ctrv-lima-affair">Lima affair</a>':p.acting?'Acting president after the resignation of the previous holder':cur?'Incumbent':(i===0?'First president, elected at the founding congress':'Elected at the '+p.from+' congress'))+'</td></tr>'});
  h+='</table><h2 id="cg">Congresses</h2><p>The congress has met every year since the founding of the IGA in 1997.</p><table class="wt full"><tr><th>Year</th><th>Host</th><th>Items</th></tr>';
  var firstY={};DATA.teams.forEach(function(t){if(t.confed!=='NONE')(firstY[t.aff]=firstY[t.aff]||[]).push(t.name)});
  GOV.cong.forEach(function(c){var it=[],pr=GOV.pres.filter(function(p){return p.from===c.y});if(pr.length)it.push('Election of '+esc(pr[0].n));if(c.y===1997)it.push('Founding of the IGA');
    var n=(firstY[c.y]||[]).length;if(n&&c.y>1997)it.push(n+' new member'+(n>1?'s':'')+' admitted');if(c.y%4===2&&c.y>=2002&&c.y<=LASTY)it.push('World Cup year');
    if(c.y===2031)it.push('Split of the UAFA into UGOA and EAGU');if(c.y===2035)it.push('Caribbean Netherlands and Saint Helena split');
    h+='<tr><td>'+c.y+'</td><td class="l">'+T(c.host)+'</td><td class="l">'+(it.join('; ')||'Routine business')+'</td></tr>'});
  h+='</table><h2 id="ex">Executive Committee</h2><p>Between congresses the IGA is run by the <a href="#iga-committees">Executive Committee</a>, chaired by the president.</p>';
  h+=dmLinks({gov:1},'Controversies')+'<p>See also <a href="#ctrv-presidential-elections">IGA presidential elections</a> and the <a href="#iga-controversies">list of controversies</a>.</p>';
  return h+footer();
}
function viewCommittees(){
  var h='<h1 class="t">IGA committees</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>The IGA runs through standing committees. Each has a chair and between four and six members drawn from member federations.</p>';
  h+=toc(GOV.com.map(function(c,i){return ['c'+i,c.name]}));
  GOV.com.forEach(function(c,i){h+='<h2 id="c'+i+'">'+esc(c.name)+'</h2><p>'+esc(c.desc)+' Established in '+c.since+'.</p><table class="wt"><tr><th>Role</th><th>Name</th><th>Federation</th></tr><tr><td class="l">Chair</td><td class="l"><b>'+esc(c.chair.n)+'</b></td><td class="l">'+T(c.chair.t)+'</td></tr>'+c.members.map(function(m){return '<tr><td class="l">Member</td><td class="l">'+esc(m.n)+'</td><td class="l">'+T(m.t)+'</td></tr>'}).join('')+'</table>'});
  return h+footer();
}
function viewDiscipline(){
  var h='<h1 class="t">Disciplinary rulings</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>The Disciplinary Committee has published '+GOV.cases.length+' rulings since 1999. Cases are invented for the simulation. Larger affairs, such as the <a href="#ctrv-noumea-fixing">Nouméa spot-fixing scandal</a> and the <a href="#ctrv-england-bids">2022 and 2026 bidding scandal</a>, are covered in the <a href="#iga-controversies">list of controversies</a>.</p>';
  var types={};GOV.cases.forEach(function(c){types[c.type]=(types[c.type]||0)+1});
  h+='<h2>Rulings by type</h2><table class="wt"><tr><th>Type</th><th>Cases</th></tr>'+Object.keys(types).sort(function(a,b){return types[b]-types[a]}).map(function(k){return '<tr><td class="l">'+esc(k)+'</td><td>'+types[k]+'</td></tr>'}).join('')+'</table>';
  h+='<h2>All rulings</h2><div class="scroll"><table class="wt full"><tr><th>Year</th><th>Federation</th><th>Offence</th><th>Finding</th><th>Sanction</th></tr>'+GOV.cases.map(function(c){return '<tr><td>'+c.y+'</td><td class="l">'+T(c.t)+'</td><td class="l">'+esc(c.type)+'</td><td class="l">'+esc(c.detail.charAt(0).toUpperCase()+c.detail.slice(1))+'.</td><td class="l">'+esc(c.sanction.charAt(0).toUpperCase()+c.sanction.slice(1))+'.</td></tr>'}).join('')+'</table></div>';
  return h+footer();
}
function viewHoF(){
  var L=[];
  PO.p.forEach(function(p,i){var c=opCareer(p),hon=opHonours(i),last=p.e[p.e.length-1][0];if(hon.length>=2||c.pts>=120){var y=Math.max(last+4,last+4);if(y<=LASTY)L.push({i:i,p:p,c:c,n:hon.length,y:y})}});
  L.sort(function(a,b){return a.y-b.y||b.n-a.n||b.c.pts-a.c.pts});
  var h='<h1 class="t">IGA Hall of Fame</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>The <b>IGA Hall of Fame</b> honours players of the World Cup. A player becomes eligible four years after his last tournament and is inducted if he won two or more World Cup awards or scored at least 120 points in the finals. Awards and points come from the eleven key players of each squad, so the list covers '+L.length+' players.</p>';
  h+='<div class="scroll"><table class="wt full"><tr><th>Inducted</th><th>Player</th><th>Pos.</th><th>Team</th><th>World Cups</th><th>Awards</th><th>Points</th></tr>'+L.map(function(x){return '<tr><td>'+x.y+'</td><td class="l">'+OP(x.i)+'</td><td>'+x.p.pos+'</td><td class="l">'+T(x.p.t)+'</td><td>'+x.p.e.map(function(e){return e[0]}).join(', ')+'</td><td>'+x.n+'</td><td>'+x.c.pts+'</td></tr>'}).join('')+'</table></div>';
  return h+footer();
}
function viewRules(){
  var h='<h1 class="t">Laws of international play</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>These are the rules used in IGA competitions and by the simulation behind every result on IGAwiki.</p>';
  h+=toc([['sc','Scoring'],['mr','Mercy rule'],['ot','Overtime'],['tb','Tiebreakers'],['tt','Two-legged ties']]);
  h+='<h2 id="sc">Scoring</h2><table class="wt"><tr><th>Play</th><th>Points</th></tr><tr><td class="l">Touchdown</td><td class="c">6</td></tr><tr><td class="l">Kick after touchdown</td><td class="c">1</td></tr><tr><td class="l">Two-point try</td><td class="c">2</td></tr><tr><td class="l">Field goal</td><td class="c">3</td></tr><tr><td class="l">Safety</td><td class="c">2</td></tr></table><p>A match has four quarters.</p>';
  h+='<h2 id="mr">Mercy rule</h2><p>A lead is capped at about 35 points, so no international match ends with a margin much beyond that. The rule was added after an early simulated qualifier produced an unrealistic score. The largest margin at the 2030 World Cup was '+maxMargin()+' points.</p>';
  h+='<h2 id="ot">Overtime</h2><p>International matches cannot end in a tie. If the score is level after four quarters, the next score wins.</p>';
  h+='<h2 id="tb">Tiebreakers</h2><p>In a group, teams are ranked by wins, then point difference, then points scored. At the World Cup the eight best third-placed teams are ranked the same way.</p>';
  h+='<h2 id="tt">Two-legged ties</h2><p>The preliminary rounds of qualifying use two legs. The aggregate score decides the tie. If the aggregate is level, a golden score decides it.</p>';
  return h+footer();
}
function maxMargin(){return Math.max.apply(null,DATA.games.map(function(g){return Math.abs(g.pa-g.pb)}))}
function viewCups(){
  var h='<h1 class="t">IGA confederation championships</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Each of the eight confederations ran a championship in 2028, separate from World Cup qualifying. Field size is scaled to confederation size: 24 teams for UAFA, 16 for most, 12 for the smaller South American and MENA confederations.</p><table class="wt"><tr><th>Championship</th><th>Teams</th><th>Champions</th><th>Runners-up</th><th>Third</th><th>Final</th></tr>';
  DATA.order.forEach(function(c){var u=DATA.cups[c],f=u.ko[u.ko.length-1].games[0];h+='<tr><td class="l"><a href="#cup-'+c+'">'+esc(u.name)+'</a></td><td class="c">'+u.size+'</td><td class="l">'+T(u.champ)+'</td><td class="l">'+T(u.runner)+'</td><td class="l">'+T(u.third)+'</td><td class="c">'+sc(f[2],f[3],f[4])+'</td></tr>'});
  return h+'</table><h2>Other confederation competitions</h2><table class="wt"><tr><th>Confederation</th><th>Nations League</th><th>Challenge Cup</th><th>Super Cup</th></tr>'+DATA.order.map(function(c){var M=EX.more[c];return '<tr><td class="l">'+C(c)+'</td><td class="l"><a href="#nl-'+c+'">'+T(M.nl.champ)+'</a></td><td class="l">'+(M.challenge?'<a href="#cc-'+c+'">'+T(M.challenge.champ)+'</a>':'\u2013')+'</td><td class="l"><a href="#sc-'+c+'">'+T(M.supercup.winner)+'</a></td></tr>'}).join('')+'</table><h2>Intercontinental</h2><p><a href="#iga-champcup">IGA Champions Cup 2029</a>: '+T(EX.champcup.champ)+' beat '+T(EX.champcup.runner)+' in the final.</p>'+footer();
}
function viewStadiums(){
  var h='<h1 class="t">2030 IGA World Cup stadiums</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Matches were played in 16 stadiums across the '+esc(DATA.host)+'. Names, capacities and attendances are invented.</p><table class="wt"><tr><th>Stadium</th><th>City</th><th>Capacity</th><th>Matches</th><th>Average attendance</th></tr>';
  DATA.stadiums.forEach(function(s){var av=s.matches.reduce(function(a,i){return a+DATA.games[i].att},0)/s.matches.length;h+='<tr><td class="l"><a href="#stadium-'+s.slug+'">'+esc(s.name)+'</a></td><td class="l">'+esc(s.city)+'</td><td class="r">'+s.capacity.toLocaleString('en-US')+'</td><td class="c">'+s.matches.length+'</td><td class="r">'+Math.round(av).toLocaleString('en-US')+'</td></tr>'});
  return h+'</table>'+footer();
}
function viewStadium(s){
  var ds=DET.stadiums&&DET.stadiums[s.slug];
  var h='<h1 class="t">'+esc(s.name)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var gs=s.matches.map(function(i){return DATA.games[i]}),tot=gs.reduce(function(a,g){return a+g.att},0),hi=gs.slice().sort(function(a,b){return b.att-a.att})[0];
  h+=box(esc(s.name),'',[['Location',esc(s.city)+', '+esc(DATA.host)],['Capacity',s.capacity.toLocaleString('en-US')],ds?['Opened',ds.opened]:null,ds?['Roof',esc(ds.roof)]:null,['Tenants','2030 IGA World Cup'],['Matches hosted',gs.length],['Total attendance',tot.toLocaleString('en-US')],['Highest attendance',hi.att.toLocaleString('en-US')]]);
  h+='<p><b>'+esc(s.name)+'</b> in '+esc(s.city)+' is a '+(ds&&ds.roof!=='Open'?ds.roof.toLowerCase()+' ':'')+'stadium'+(ds?' that opened in '+ds.opened:'')+' with a capacity of '+s.capacity.toLocaleString('en-US')+'. It hosted '+gs.length+' matches at the <a href="#iga-wc2030">2030 IGA World Cup</a>'+(gs.some(function(g){return g.stage==='Final'})?', including the final':'')+'.</p><h2>Matches</h2>'+matchTable(gs,true)+'<p><a href="#iga-stadiums">All stadiums</a></p>';
  return h+footer();
}

function inch(cm){var i=Math.round(cm/2.54);return Math.floor(i/12)+"′"+(i%12)+"″"}
function swatch(hex,name){return '<span style="display:inline-block;width:12px;height:12px;border:1px solid #888;background:'+hex+';vertical-align:-1px;margin-right:4px"></span>'+esc(name)}
function teamRecord(n){
  var L=teamMatches(n),r={W:0,L:0,PF:0,PA:0},best=null,worst=null,opp={},st=0,bs=0;
  L.forEach(function(m){var me=m.a===n,pf=me?m.pa:m.pb,pa=me?m.pb:m.pa,o=me?m.b:m.a;r.PF+=pf;r.PA+=pa;opp[o]=(opp[o]||0)+1;
    if(pf>pa){r.W++;st++;if(st>bs)bs=st}else{r.L++;st=0}
    var d=pf-pa;if(!best||d>best.d)best={d:d,m:m,me:me};if(!worst||d<worst.d)worst={d:d,m:m,me:me}});
  var mo=null;for(var k in opp)if(!mo||opp[k]>opp[mo])mo=k;
  return {n:L.length,r:r,best:best,worst:worst,opp:mo,oppn:mo?opp[mo]:0,streak:bs};
}
function mline(x,n){if(!x)return '–';var m=x.m,me=m.a===n,o=me?m.b:m.a,pf=me?m.pa:m.pb,pa=me?m.pb:m.pa;return T(o)+' '+pf+'–'+pa+' <small>('+esc(m.comp)+', '+fdate(m.d)+')</small>'}
function coachRec(n,since){var w=0,l=0;teamMatches(n).forEach(function(m){if(m.d<since+'-01-01')return;var me=m.a===n,pf=me?m.pa:m.pb,pa=me?m.pb:m.pa;if(pf>pa)w++;else l++});return [w,l]}
function viewMatch(i){
  var g=DATA.games[i],plays=DATA.plays[i],ttl=g.a+' vs '+g.b,dm=DET.games&&DET.games[i];
  var h='<h1 class="t">'+esc(g.a)+' vs '+esc(g.b)+' ('+esc(g.stage==='Group'?'Group '+g.group:g.stage)+')</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var pp=pgPts(i),best=null;for(var k in pp){if(best===null||pp[k]>pp[best])best=k}
  h+=box('2030 IGA World Cup '+esc(g.stage==='Group'?'Group '+g.group:g.stage),'',[['Date',fdate(g.date)],['Stadium','<a href="#stadium-'+slugV(g.venue)+'">'+esc(g.venue)+'</a>'],['City',esc(g.city)],['Attendance',g.att.toLocaleString('en-US')],['Score',T(g.a)+' '+sc(g.pa,g.pb,g.ot)+' '+T(g.b)],best!==null?['Top scorer',PL(best)+' ('+pp[best]+' points)']:null,dm?['Kick-off',dm.kick+' local']:null,dm?['Weather',esc(dm.cond)+(dm.cond==='Indoors'?' (roof closed)':', '+dm.temp+' °C')]:null,dm?['Referee',esc(dm.ref)]:null,dm?['Player of the match',PL(dm.potm)]:null]);
  var win=g.pa>g.pb?g.a:g.b,lose=g.pa>g.pb?g.b:g.a;
  h+='<p>The <b>'+esc(ttl)+'</b> match was played on '+fdate(g.date)+' at '+esc(g.venue)+' in '+esc(g.city)+' in front of '+g.att.toLocaleString('en-US')+' spectators. '+T(win)+' won '+Math.max(g.pa,g.pb)+'–'+Math.min(g.pa,g.pb)+(g.ot?' in overtime':'')+'.</p>';
  if(dm){h+='<h2>Match report</h2><p>'+dm.recap.replace(/\{a\}/g,T(g.a)).replace(/\{b\}/g,T(g.b)).replace(/\{p(\d+)\}/g,function(_,n){return PL(+n)})+' '+PL(dm.potm)+' was named player of the match.</p>'}
  var cols=['1','2','3','4'].concat(g.ot?['OT']:[]).concat(['Total']);
  var otA=0,otB=0;if(g.ot){plays.forEach(function(p){if(p[0]===4){if(p[1]===0)otA+=p[2];else otB+=p[2]}})}
  var ra=g.qa.slice(),rb=g.qb.slice();if(g.ot){ra.push(otA);rb.push(otB)}
  h+='<h2>Scoring by quarter</h2><table class="wt"><tr><th>Team</th>'+cols.map(function(c){return '<th>'+c+'</th>'}).join('')+'</tr><tr><td class="l">'+T(g.a)+'</td>'+ra.map(function(x){return '<td class="c">'+x+'</td>'}).join('')+'<td class="c"><b>'+g.pa+'</b></td></tr><tr><td class="l">'+T(g.b)+'</td>'+rb.map(function(x){return '<td class="c">'+x+'</td>'}).join('')+'<td class="c"><b>'+g.pb+'</b></td></tr></table>';
  if(dm){var S=dm.stats,rowsT=[['Total yards','total'],['Passing yards','pass_'],['Rushing yards','rush'],['First downs','fd'],['Turnovers','to'],['Sacks taken','sacks'],['Time of possession','top']];
    h+='<h2>Team statistics</h2><table class="wt"><tr><th>'+esc(g.a)+'</th><th>Statistic</th><th>'+esc(g.b)+'</th></tr>'+rowsT.map(function(r){return '<tr><td class="c">'+S.a[r[1]]+'</td><td class="c"><b>'+r[0]+'</b></td><td class="c">'+S.b[r[1]]+'</td></tr>'}).join('')+'<tr><td class="c">'+S.a.comp+'/'+S.a.att+'</td><td class="c"><b>Pass completions</b></td><td class="c">'+S.b.comp+'/'+S.b.att+'</td></tr><tr><td class="c">'+S.a.third[0]+'/'+S.a.third[1]+'</td><td class="c"><b>Third-down conversions</b></td><td class="c">'+S.b.third[0]+'/'+S.b.third[1]+'</td></tr><tr><td class="c">'+S.a.pen+'–'+S.a.penyd+'</td><td class="c"><b>Penalties–yards</b></td><td class="c">'+S.b.pen+'–'+S.b.penyd+'</td></tr></table>';
    h+='<h2>Match officials</h2><table class="wt"><tr><th>Role</th><th>Official</th></tr><tr><td class="l">Referee</td><td class="l">'+esc(dm.ref)+' ('+T(dm.refnat)+')</td></tr><tr><td class="l">Umpire</td><td class="l">'+esc(dm.crew[0])+'</td></tr><tr><td class="l">Head linesman</td><td class="l">'+esc(dm.crew[1])+'</td></tr></table><p>The match was played in '+(dm.roof==='Open'?'an open-air stadium':'a stadium with a '+dm.roof.toLowerCase())+'. Kick-off was at '+dm.kick+' local time.</p>';}
  var a=0,b=0;
  h+='<h2>Scoring summary</h2>';
  if(!plays.length)h+='<p>No scoring.</p>';else{
  h+='<table class="wt"><tr><th>Qtr</th><th>Team</th><th>Play</th><th>'+esc(g.a)+'</th><th>'+esc(g.b)+'</th></tr>';
  plays.forEach(function(p){if(p[1]===0)a+=p[2];else b+=p[2];var tm=p[1]===0?g.a:g.b;
    h+='<tr><td class="c">'+(p[0]===4?'OT':'Q'+(p[0]+1))+'</td><td class="l">'+TL(tm)+'</td><td class="l">'+PL(p[4])+' '+esc(p[3].replace(DATA.players[p[4]].name+' ',''))+' ('+p[2]+')</td><td class="c">'+a+'</td><td class="c">'+b+'</td></tr>'});
  h+='</table>';}
  return h+'<p><a href="#'+TEAM[g.a].slug+'">'+esc(g.a)+'</a> · <a href="#'+TEAM[g.b].slug+'">'+esc(g.b)+'</a> · <a href="#iga-wc2030">2030 IGA World Cup</a></p>'+footer();
}
function slugV(v){return DATA.stadiums.filter(function(s){return s.name===v})[0].slug}
function viewPlayer(id){
  var p=DATA.players[id],t=TEAM[p.team],posN={QB:'quarterback',RB:'running back',WR:'wide receiver',TE:'tight end',K:'kicker',DL:'defensive lineman',LB:'linebacker',CB:'cornerback',S:'safety'}[p.pos];
  var h='<h1 class="t">'+esc(p.name)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var dp=DET.players&&DET.players[id];
  var rows=[['Nationality',T(p.team)],['Position',posN],['Number',p.num],['Age',p.age+' (2030)']];
  if(dp){rows.push(['Born',fdate(dp.born)]);rows.push(['Height',(dp.ht/100).toFixed(2)+' m ('+inch(dp.ht)+')']);rows.push(['Weight',dp.wt+' kg']);rows.push({h:'International career'});rows.push(['Debut',dp.deb]);rows.push(['Caps',dp.caps]);rows.push(['Points',dp.cpts])}
  if(OPL30[id]!==undefined&&PO.p[OPL30[id]].e.length>1)rows.push(['World Cup career','<a href="#opl-'+OPL30[id]+'">'+PO.p[OPL30[id]].e.map(function(e){return e[0]}).join(', ')+'</a>']);
  rows.push({h:'2030 World Cup'});rows=rows.concat([,['Points',p.pts],['Touchdowns',p.td],['Field goals',p.fg]]);
  if(p.ptd)rows.push(['TD passes',p.ptd]);if(p.ds)rows.push(['Defensive scores',p.ds]);
  h+=box(esc(p.name),flagImg(t.flag).replace('class="fl"','class="fl" style="width:72px;height:54px"'),rows);
  h+='<p><b>'+esc(p.name)+'</b> is a '+posN+' who played for <a href="#'+t.slug+'">'+esc(p.team)+'</a> at the <a href="#iga-wc2030">2030 IGA World Cup</a>. '+(p.pts?'The player scored '+p.pts+' points in '+p.games.length+' matches':'The player did not score')+(p.td?', including '+p.td+' touchdowns':'')+(p.fg?(p.td?' and ':', including ')+p.fg+' field goals':'')+'.'+(DATA.awards.mvp.name===p.name&&DATA.awards.mvp.team===p.team?' The player was named most valuable player of the tournament.':'')+'</p>';
  if(dp)h+='<h2>Career</h2><p>Born on '+fdate(dp.born)+', '+esc(p.name)+' stands '+(dp.ht/100).toFixed(2)+' m ('+inch(dp.ht)+') and weighs '+dp.wt+' kg. The '+posN+' made an international debut for '+T(p.team)+' in '+dp.deb+' and has won '+dp.caps+' caps, scoring '+dp.cpts+' points in total.</p>';
  if(p.games.length){h+='<h2>Scoring log</h2><table class="wt"><tr><th>Match</th><th>Round</th><th>Result</th><th>Points</th></tr>';
    p.games.forEach(function(gi){var g=DATA.games[gi],m=pgPts(gi);h+='<tr><td class="l"><a href="#match-'+gi+'">'+esc(g.a)+' vs '+esc(g.b)+'</a></td><td class="l">'+esc(g.stage==='Group'?'Group '+g.group:g.stage)+'</td><td class="c">'+sc(g.pa,g.pb,g.ot)+'</td><td class="c">'+(m[id]||0)+'</td></tr>'});h+='</table>'}
  return h+footer();
}
function viewPlayers(){
  var h='<h1 class="t">List of 2030 World Cup players</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Each team lists its 11 key players; the full 28-man squads are on the <a href="#wcsq-2030">2030 World Cup squads</a> page.</p><table class="wt"><tr><th>Team</th><th>Players</th></tr>';
  DATA.field.forEach(function(t){h+='<tr><td class="l">'+T(t)+'</td><td class="l">'+DATA.players.filter(function(p){return p.team===t}).map(function(p){return PL(p.id)+' ('+p.pos+')'}).join(', ')+'</td></tr>'});
  return h+'</table>'+footer();
}
function viewRecords(){
  var G=DATA.games,h='<h1 class="t">2030 IGA World Cup records and statistics</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  function top(fn,n){return G.slice().sort(function(a,b){return fn(b)-fn(a)}).slice(0,n)}
  function mrow(g){return '<tr><td class="l">'+ML(g,esc(g.a)+' '+sc(g.pa,g.pb,g.ot)+' '+esc(g.b))+'</td><td class="l">'+esc(g.stage==='Group'?'Group '+g.group:g.stage)+'</td><td class="c">'+(g.pa+g.pb)+'</td><td class="c">'+Math.abs(g.pa-g.pb)+'</td><td class="r">'+g.att.toLocaleString('en-US')+'</td></tr>'}
  var H='<table class="wt"><tr><th>Match</th><th>Round</th><th>Total points</th><th>Margin</th><th>Attendance</th></tr>';
  h+='<h2>Biggest wins</h2>'+H+top(function(g){return Math.abs(g.pa-g.pb)},5).map(mrow).join('')+'</table>';
  h+='<h2>Highest-scoring matches</h2>'+H+top(function(g){return g.pa+g.pb},5).map(mrow).join('')+'</table>';
  h+='<h2>Lowest-scoring matches</h2>'+H+top(function(g){return -(g.pa+g.pb)},5).map(mrow).join('')+'</table>';
  h+='<h2>Closest matches</h2>'+H+top(function(g){return -Math.abs(g.pa-g.pb)},5).map(mrow).join('')+'</table>';
  h+='<h2>Highest attendances</h2>'+H+top(function(g){return g.att},5).map(mrow).join('')+'</table>';
  var ot=G.filter(function(g){return g.ot}).length,tp=G.reduce(function(a,g){return a+g.pa+g.pb},0),ta=G.reduce(function(a,g){return a+g.att},0);
  h+='<h2>Totals</h2><table class="wt"><tr><td class="l">Matches</td><td class="c">'+G.length+'</td></tr><tr><td class="l">Points scored</td><td class="c">'+tp+'</td></tr><tr><td class="l">Points per match</td><td class="c">'+(tp/G.length).toFixed(1)+'</td></tr><tr><td class="l">Overtime matches</td><td class="c">'+ot+'</td></tr><tr><td class="l">Total attendance</td><td class="c">'+ta.toLocaleString('en-US')+'</td></tr><tr><td class="l">Average attendance</td><td class="c">'+Math.round(ta/G.length).toLocaleString('en-US')+'</td></tr></table>';
  var best=[];DATA.players.forEach(function(p){p.games.forEach(function(gi){var v=pgPts(gi)[p.id]||0;best.push([v,p.id,gi])})});
  best.sort(function(a,b){return b[0]-a[0]});
  h+='<h2>Most points by a player in one match</h2><table class="wt"><tr><th>Player</th><th>Points</th><th>Match</th></tr>'+best.slice(0,8).map(function(x){var g=G[x[2]];return '<tr><td class="l">'+PL(x[1])+' ('+TL(DATA.players[x[1]].team)+')</td><td class="c">'+x[0]+'</td><td class="l">'+ML(g,esc(g.a)+' vs '+esc(g.b))+'</td></tr>'}).join('')+'</table>';
  var ts={};G.forEach(function(g){[[g.a,g.pa,g.pb],[g.b,g.pb,g.pa]].forEach(function(x){var s=ts[x[0]]||(ts[x[0]]={W:0,L:0,PF:0,PA:0});s.PF+=x[1];s.PA+=x[2];if(x[1]>x[2])s.W++;else s.L++})});
  var L=Object.keys(ts).sort(function(a,b){var A=ts[a],B=ts[b];return B.W-A.W||(B.PF-B.PA)-(A.PF-A.PA)});
  h+='<h2>Team statistics</h2><div class="scroll"><table class="wt"><tr><th>Team</th><th>Result</th><th>W</th><th>L</th><th>PF</th><th>PA</th><th>PF/match</th><th>PA/match</th></tr>'+L.map(function(t){var s=ts[t],n=s.W+s.L;return '<tr><td class="l">'+T(t)+'</td><td class="c">'+esc(TEAM[t].wc)+'</td><td class="c">'+s.W+'</td><td class="c">'+s.L+'</td><td class="c">'+s.PF+'</td><td class="c">'+s.PA+'</td><td class="c">'+(s.PF/n).toFixed(1)+'</td><td class="c">'+(s.PA/n).toFixed(1)+'</td></tr>'}).join('')+'</table></div>';
  var cs={};DATA.order.forEach(function(c){cs[c]={n:0,W:0,L:0,best:0}});
  DATA.field.forEach(function(t){var c=TEAM[t].confed,s=ts[t];cs[c].n++;cs[c].W+=s.W;cs[c].L+=s.L});
  h+='<h2>By confederation</h2><table class="wt"><tr><th>Confederation</th><th>Teams</th><th>W</th><th>L</th><th>Best result</th></tr>'+DATA.order.map(function(c){var m=DATA.teams.filter(function(t){return t.confed===c&&t.wc}),rk=['Champions','Runners-up','Third place','Fourth place','Quarter-finals','Round of 16','Round of 32','Group stage'],bst=m.sort(function(a,b){return rk.indexOf(a.wc)-rk.indexOf(b.wc)})[0];return '<tr><td class="l">'+C(c)+'</td><td class="c">'+cs[c].n+'</td><td class="c">'+cs[c].W+'</td><td class="c">'+cs[c].L+'</td><td class="l">'+T(bst.name)+' ('+esc(bst.wc.toLowerCase())+')</td></tr>'}).join('')+'</table>';
  return h+footer();
}
function viewWCGroup(l){
  var g=DATA.groups.filter(function(x){return x.name===l})[0],adv=thirdSet();
  var h='<h1 class="t">2030 IGA World Cup Group '+l+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Group '+l+' of the <a href="#iga-wc2030">2030 IGA World Cup</a> contained '+g.teams.map(function(t){return T(t)}).join(', ')+'.</p>';
  h+=standings(g,{adv:function(t,i){return i<2?'adv':(adv[t]?'third':'')}});
  h+='<h2>Matches</h2>'+matchTable(DATA.games.filter(function(x){return x.stage==='Group'&&x.group===l}),false);
  return h+'<p>'+DATA.groups.map(function(x){return '<a href="#wcgroup-'+x.name+'">Group '+x.name+'</a>'}).join(' · ')+'</p>'+footer();
}



/* ---------------- generated infoboxes ---------------- */
function topOf(map,n){var k=Object.keys(map).sort(function(a,b){return map[b]-map[a]||(a<b?-1:1)}).slice(0,n||1);return k}
function newBox(hsh){
  var m,rows,title,img='';
  if(hsh==='iga-wchist'){
    var E=wcEds(),ch={};E.forEach(function(e){ch[e.champ]=(ch[e.champ]||0)+1});var tp=topOf(ch,1)[0],ap={};E.forEach(function(e){});
    var host={};E.forEach(function(e){host[e.host]=1});
    title='IGA World Cup';rows=[['Founded',2002],['Editions',E.length],['Frequency','Every four years'],['Teams','16, then 32, then 48'],['Most successful',T(tp)+' ('+ch[tp]+' titles)'],['Different champions',Object.keys(ch).length],['Latest champion',T(E[E.length-1].champ)+' ('+E[E.length-1].y+')'],['Latest host',T(E[E.length-1].host)]];
  }
  else if(m=hsh.match(/^iga-ranking(?:-(\d{4}))?$/)){
    var y=m[1]?+m[1]:LASTY;if(y<1998||y>LASTY)return '';
    var nm=Object.keys(RANKY[y]).sort(function(a,b){return RANKY[y][a]-RANKY[y][b]});
    title='End of '+y+' ranking';rows=[['Leader',T(nm[0])],['Rating',Math.round(rat(nm[0],y))],['Second',T(nm[1])],['Third',T(nm[2])],['Federations ranked',nm.length],['Method','Elo-style rating']];
  }
  else if(hsh==='iga-members'){
    var N=nowTeams(),cf={};N.forEach(function(t){cf[t.cur]=(cf[t.cur]||0)+1});var big=topOf(cf,1)[0],fo=N.filter(function(t){return t.aff===1997}).length;
    title='IGA membership';rows=[['Members',N.length],['Confederations',Object.keys(cf).filter(function(c){return c!=='NONE'}).length],['Founding members (1997)',fo],['Largest confederation',C(big)+' ('+cf[big]+')'],['Newest members','2035 split']];
  }
  else if(hsh==='iga-gov'){
    var cur=GOV.pres[GOV.pres.length-1];
    title='International Gridiron Association';rows=[['Founded',1997],['Headquarters','Geneva'],['President',esc(cur.n)+'<br><small>'+T(cur.t)+', since '+cur.from+'</small>'],['Presidents to date',GOV.pres.length],['Congresses held',GOV.cong.filter(function(c){return c.y<=2034}).length],['Committees',GOV.com.length],['Members',nowTeams().length]];
  }
  else if(hsh==='iga-committees'){
    var tm=0;GOV.com.forEach(function(c){tm+=c.members.length+1});
    title='IGA committees';rows=[['Standing committees',GOV.com.length],['Total seats',tm],['Oldest','Executive Committee (1997)'],['Newest',esc(GOV.com[GOV.com.length-1].name)+' ('+GOV.com[GOV.com.length-1].since+')']];
  }
  else if(hsh==='iga-discipline'){
    var ty={},tt={};GOV.cases.forEach(function(c){ty[c.type]=(ty[c.type]||0)+1;tt[c.t]=(tt[c.t]||0)+1});
    title='Disciplinary Committee';rows=[['Rulings',GOV.cases.length],['First ruling',GOV.cases[0].y],['Latest ruling',GOV.cases[GOV.cases.length-1].y],['Most common offence',esc(topOf(ty,1)[0])],['Most rulings against',T(topOf(tt,1)[0])+' ('+tt[topOf(tt,1)[0]]+')']];
  }
  else if(hsh==='iga-halloffame'){
    var L=[],best=null,bn=0;PO.p.forEach(function(p,i){var c=opCareer(p),hn=opHonours(i).length;if(hn>=2||c.pts>=120){L.push(i);if(hn>bn){bn=hn;best=i}}});
    title='IGA Hall of Fame';rows=[['Established',2010],['Inductees',L.length],['Criteria','2+ awards or 120+ points'],['Most honoured',best!==null?OP(best)+' ('+bn+' awards)':'']];
  }
  else if(m=hsh.match(/^iga-friendlies(?:-(\d{4}))?$/)){
    var FL=EX.friendlies.filter(function(f){return !m[1]||f[0].slice(0,4)===m[1]}),pts=0,big=null,bm=0,act={};
    FL.forEach(function(f){pts+=f[3]+f[4];var d=Math.abs(f[3]-f[4]);if(d>bm){bm=d;big=f}act[f[1]]=(act[f[1]]||0)+1;act[f[2]]=(act[f[2]]||0)+1});
    title=m[1]?'Friendlies '+m[1]:'International friendlies';rows=[['Matches',FL.length],['Total points',pts.toLocaleString('en-US')],['Points per match',(pts/FL.length).toFixed(1)],['Biggest win',T(big[3]>big[4]?big[1]:big[2])+' '+Math.max(big[3],big[4])+'–'+Math.min(big[3],big[4])+'<br><small>'+fdate(big[0])+'</small>'],['Most active',T(topOf(act,1)[0])+' ('+act[topOf(act,1)[0]]+')']];
  }
  else if(hsh==='iga-cross'){
    var icw={};XC.ic.forEach(function(e){icw[e.champ]=(icw[e.champ]||0)+1});var gcw={};XC.gc.forEach(function(e){gcw[e.champ]=(gcw[e.champ]||0)+1});
    title='Cross-confederation tournaments';rows=[['Intercontinental Cup',XC.ic.length+' editions, since '+XC.ic[0].year],['Global Challenge',XC.gc.length+' editions, since '+XC.gc[0].year],['Champions\u2019 cups',XC.pairs.length+' trophies, '+XC.pairs.reduce(function(a,p){return a+p.eds.length},0)+' matches'],['Most Intercontinental titles',T(topOf(icw,1)[0])+' ('+icw[topOf(icw,1)[0]]+')'],['Most Global Challenge titles',T(topOf(gcw,1)[0])+' ('+gcw[topOf(gcw,1)[0]]+')']];
  }
  else if(hsh==='iga-regional'){
    var nm2={};EX.regional.forEach(function(r){nm2[r.name]=1});var w={};EX.regional.forEach(function(r){w[r.champ]=(w[r.champ]||0)+1});
    title='Regional tournaments';rows=[['Tournaments',Object.keys(nm2).length],['Editions',EX.regional.length],['First edition',EX.regional[0].year],['Most titles',T(topOf(w,1)[0])+' ('+w[topOf(w,1)[0]]+')']];
  }
  else if(hsh==='iga-series'){
    var tn={};EX.series.forEach(function(r){tn[r.name]=1});var ww={};EX.series.forEach(function(r){ww[r.winner]=(ww[r.winner]||0)+1});
    title='Friendly series';rows=[['Trophies',Object.keys(tn).length],['Series played',EX.series.length],['Games played',EX.series.length*3],['Most series won',T(topOf(ww,1)[0])+' ('+ww[topOf(ww,1)[0]]+')']];
  }
  else if(hsh==='iga-annual'){
    var ed=0;EX.annual.forEach(function(a){ed+=a.editions.length});
    title='Annual friendly championships';rows=[['Championships',EX.annual.length],['Editions',ed]];
  }
  else if(m=hsh.match(/^wcaw-(\d{4})$/)){
    var a=PO.aw[m[1]];if(!a)return '';
    title=m[1]+' World Cup awards';rows=[['Tournament','<a href="#'+wcLink(m[1])+'">'+m[1]+' IGA World Cup</a>'],['Most valuable player',OP(a.mvp)],['Top scorer',OP(a.pts[0])+' ('+PO.p[a.pts[0]].t+')'],['Best quarterback',OP(a.qb[0])],['Best offence',T(a.off[0])],['Best defence',T(a.dfn[0])]];
  }
  else return '';
  return box(esc(title),img,rows);
}
function chronoRows(hsh){
  var F=famOf(hsh);if(!F||F.list.length<2)return '';
  var i=-1;F.list.forEach(function(x,j){if(x.k===hsh)i=j});if(i<0)return '';
  function lab(x){return x.n||(F.title+' '+x.l)}
  var p=F.list[i-1],n=F.list[i+1];
  if(/^iga-friendlies/.test(hsh)){if(p&&p.l==='All')p=null}
  if(!p&&!n)return '';
  return '<div class="hd">Chronology</div><table>'+(p?'<tr><th>Previous</th><td><a href="#'+p.k+'">'+esc(lab(p))+'</a></td></tr>':'')+(n?'<tr><th>Next</th><td><a href="#'+n.k+'">'+esc(lab(n))+'</a></td></tr>':'')+'</table>';
}

/* ---------------- contextual navboxes ---------------- */
function ctxNavbox(hsh){
  var m,out='';
  function A(k,l){return '<a href="#'+k+'">'+l+'</a>'}
  if(/^(wc-\d{4}|iga-wc20(30|34|38)(-\w+)?|wcaw-\d{4}|wcsq-\d{4}(-.+)?|wcgroup-[A-L]|opl-\d+|iga-wchist|iga-records|iga-stadiums|iga-players|match-\d+|pl-\d+)$/.test(hsh)||/^gm-wc\d{4}-/.test(hsh)||/^stadium-/.test(hsh)){
    var E=wcEds();
    out+=nbx(A('iga-wchist','IGA World Cup'),[
      ['Editions',E.map(function(e){return A(e.link,e.y)}).join('')],
      ['Champions',E.map(function(e){return A(e.link,e.y+': '+esc(e.champ))}).join('')],
      ['Awards',Object.keys(PO.aw).sort().map(function(y){return A(+y===2030?'iga-wc2030-awards':'wcaw-'+y,y)}).join('')+A('iga-wc2030-awards','2030')],
      ['Squads',E.map(function(e){return A('wcsq-'+e.y,e.y)}).join('')],
      ['2030 tournament',A('iga-wc2030','Overview')+A('iga-wc2030-qual','Qualification')+A('iga-wc2030-groups','Groups')+A('iga-wc2030-ko','Knockout')+A('iga-records','Records')+A('iga-stadiums','Stadiums')+A('iga-players','Players')],
      ['2034 tournament',A('iga-wc2034','Overview')+A('iga-wc2034-qual','Qualification')],
      ['2038 tournament',A('iga-wc2038','Overview')+A('iga-wc2038-qual','Qualification')],
      ['2042 tournament',A('iga-wc2042','Overview')+A('iga-wc2042-qual','Qualification')+A('iga-wcdebuts','Debutants')],
      ['2046 tournament',A('iga-wc2046','Overview')+A('iga-wc2046-qual','Qualification')+A('iga-controversies','Controversies')],
      ['2050 tournament',A('iga-wc2050','Overview')+A('iga-wc2050-qual','Qualification')+A('ctrv-heat-2050','Heat dispute')]
    ],true);
  }
  if(m=hsh.match(/^cup(?:\d{4}-|-)([A-Z]+)$/)||hsh.match(/^(?:gm-cup\d{4})([A-Z]+)-\d+$/)){
    var c=m[1],eds=(EX.early.cups[c]||[]).map(function(e){return {k:'cup'+e.year+'-'+c,y:e.year,ch:e.champ}});
    if(DATA.cups[c])eds.push({k:'cup-'+c,y:2028,ch:DATA.cups[c].champ});
    if(EX.next.cups[c])eds.push({k:'cup2032-'+c,y:2032,ch:EX.next.cups[c].champ});
    if(EX.next38.cups[c])eds.push({k:'cup2036-'+c,y:2036,ch:EX.next38.cups[c].champ});
    if(EX.next42.cups[c])eds.push({k:'cup2040-'+c,y:2040,ch:EX.next42.cups[c].champ});
    if(EX.next46.cups[c])eds.push({k:'cup2044-'+c,y:2044,ch:EX.next46.cups[c].champ});
    if(EX.next50.cups[c])eds.push({k:'cup2048-'+c,y:2048,ch:EX.next50.cups[c].champ});
    var oth='';if(EX.more[c]){var M=EX.more[c];oth+=A('nl-'+c,esc(c)+' Nations League');if(M.challenge)oth+=A('cc-'+c,esc(M.challenge.name));if(M.supercup)oth+=A('sc-'+c,esc(M.supercup.name))}
    out+=nbx(A('conf-'+c,esc(cname(c)))+' championship',[['Editions',eds.map(function(e){return A(e.k,e.y)}).join('')],['Champions',eds.map(function(e){return A(e.k,e.y+': '+esc(e.ch))}).join('')]].concat(oth?[['Other competitions',oth]]:[]),true);
  }
  if(m=hsh.match(/^reg-(\d+)$/)){
    var r=EX.regional.filter(function(x){return x.id===+m[1]})[0],same=EX.regional.filter(function(x){return x.year===r.year});
    out+=nbx(A('iga-regional','Regional tournaments')+' '+r.year,[['Played in '+r.year,same.map(function(x){return A('reg-'+x.id,esc(x.name))}).join('')],['Champions',EX.regional.filter(function(x){return x.name===r.name}).map(function(x){return A('reg-'+x.id,x.year+': '+esc(x.champ))}).join('')]],true);
  }
  if(m=hsh.match(/^series-(\d+)$/)){
    var s=EX.series.filter(function(x){return x.id===+m[1]})[0],ss=EX.series.filter(function(x){return x.year===s.year});
    out+=nbx(A('iga-series','Friendly series')+' '+s.year,[['Played in '+s.year,ss.map(function(x){return A('series-'+x.id,esc(x.name))}).join('')],[esc(s.name)+' winners',EX.series.filter(function(x){return x.name===s.name}).map(function(x){return A('series-'+x.id,x.year+': '+esc(x.winner))}).join('')]],true);
  }
  if(/^iga-friendlies(-\d{4})?$/.test(hsh)||/^gm-fr\d{4}-/.test(hsh)){
    var yy=[];for(var q=1998;q<=LASTY;q++)yy.push(A('iga-friendlies-'+q,q));
    out+=nbx(A('iga-friendlies','International friendlies'),[['By year',yy.join('')]],true);
  }
  if(/^(iga-cross|ic-\d{4}|gc-\d{4}|xc-\d+)$/.test(hsh)||/^gm-(ic|gc)\d/.test(hsh)){
    out+=nbx(A('iga-cross','Cross-confederation tournaments'),[['Intercontinental Cup',XC.ic.map(function(e){return A('ic-'+e.year,e.year)}).join('')],['Global Challenge',XC.gc.map(function(e){return A('gc-'+e.year,e.year)}).join('')],['Champions\u2019 cups',XC.pairs.map(function(p){return A('xc-'+p.id,esc(p.name))}).join('')]],true);
  }
  if(/^(iga-gov|iga-committees|iga-discipline|iga-halloffame)$/.test(hsh)){
    out+=nbx(A('iga-gov','IGA governance'),[
      ['Pages',A('iga-gov','Presidents and congresses')+A('iga-committees','Committees')+A('iga-discipline','Disciplinary rulings')+A('iga-halloffame','Hall of fame')],
      ['Presidents',GOV.pres.map(function(p){return A('iga-gov',esc(p.n)+' ('+p.from+'–'+(p.to||'')+')')}).join('')],
      ['Committees',GOV.com.map(function(c){return A('iga-committees',esc(c.name))}).join('')]
    ],true);
  }
  return out;
}
