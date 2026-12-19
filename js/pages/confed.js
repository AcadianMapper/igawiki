/* ---------------- more confederation competitions ---------------- */
function cupBody(r,advSet){
  var h='<h2>'+(r.groups.length===1?'League stage':'Group stage')+'</h2><div class="grid2">'+r.groups.map(function(g){return '<div><h3>'+(r.groups.length===1?'League':'Group '+g.name)+'</h3>'+standings(g,{adv:function(t){return advSet[t]?'adv':''}})+results(g.res)+'</div>'}).join('')+'</div>';
  return h+'<h2>Knockout stage</h2>'+bracket(r.ko);
}
function koSet(ko){var q={};ko[0].games.forEach(function(x){q[x[0]]=1;q[x[1]]=1});return q}
function viewChallenge(c){
  var r=EX.more[c].challenge,f=r.ko[r.ko.length-1].games[0];
  var h='<h1 class="t">'+esc(r.name)+' '+r.year+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box(esc(r.name)+' '+r.year,'',[['Confederation',C(c)],['Teams',r.teams.length],['Champions',T(r.champ)],['Runners-up',T(r.runner)],['Final',T(f[0])+' '+sc(f[2],f[3],f[4])+' '+T(f[1])]]);
  h+='<p>The <b>'+esc(r.name)+' '+r.year+'</b> is the second-tier continental cup of the '+C(c)+', for members that did not take part in the <a href="#cup-'+c+'">'+esc(DATA.cups[c].name)+'</a>. '+r.teams.length+' federations took part. '+T(r.champ)+' won the title, beating '+T(r.runner)+' '+sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4])+' in the final.</p>';
  h+='<h2>Teams</h2><p>'+r.teams.map(function(t){return T(t)}).join(', ')+'.</p>'+cupBody(r,koSet(r.ko));
  return h+footer();
}
function viewNL(c){
  var r=EX.more[c].nl,f=r.ko[r.ko.length-1].games[0],nm=c+' Nations League';
  var h='<h1 class="t">'+esc(nm)+' '+r.year+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box(esc(nm),'',[['Confederation',C(c)],['Teams',hmembers(c).length],['Leagues',r.leagues.length],['Champions',T(r.champ)],['Runners-up',T(r.runner)],['Final',T(f[0])+' '+sc(f[2],f[3],f[4])+' '+T(f[1])]]);
  h+='<p>The <b>'+esc(nm)+'</b> is a league competition for all '+hmembers(c).length+' members of the '+C(c)+', played in tiers by rating. The winners of the League A groups meet in the finals, and group winners in the lower leagues are promoted while the bottom team of each group of four or more is relegated. '+T(r.champ)+' won the first edition.</p>';
  h+='<h2>Finals</h2>'+bracket(r.ko);
  r.leagues.forEach(function(L){
    h+='<h2>'+esc(L.name)+'</h2><p>'+L.teams.length+' teams in '+L.groups.length+' group'+(L.groups.length>1?'s':'')+'. '+(L.promoted.length?'Promoted: '+L.promoted.map(function(t){return T(t)}).join(', ')+'. ':'')+(L.relegated.length?'Relegated: '+L.relegated.map(function(t){return T(t)}).join(', ')+'.':'')+'</p><div class="grid2">'+L.groups.map(function(g){return '<div><h3>Group '+g.name+'</h3>'+standings(g,{adv:function(t,i){return i===0?'adv':''}})+results(g.res)+'</div>'}).join('')+'</div>';
  });
  return h+footer();
}
function viewSuper(c){
  var r=EX.more[c].supercup,nm=r.name;
  var h='<h1 class="t">'+esc(nm)+' '+r.year+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box(esc(nm)+' '+r.year,'',[['Confederation',C(c)],['Teams',T(r.a)+' vs '+T(r.b)],['Score',sc(r.pa,r.pb,r.ot)],['Winner',T(r.winner)]]);
  h+='<p>The <b>'+esc(nm)+' '+r.year+'</b> is a one-match trophy between the winner of the <a href="#cup-'+c+'">'+esc(DATA.cups[c].name)+'</a> ('+T(r.a)+') and the winner of the <a href="#nl-'+c+'">'+c+' Nations League</a>'+(r.b===EX.more[c].nl.champ?' ('+T(r.b)+')':'. As the same team won both, the championship runners-up ('+T(r.b)+') took the second place')+'. '+T(r.winner)+' won '+sc(Math.max(r.pa,r.pb),Math.min(r.pa,r.pb),r.ot)+'.</p>';
  return h+footer();
}
function viewChampCup(){
  var r=EX.champcup,f=r.ko[r.ko.length-1].games[0];
  var h='<h1 class="t">IGA Champions Cup '+r.year+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box('IGA Champions Cup '+r.year,'',[['Teams',8],['Champions',T(r.champ)],['Runners-up',T(r.runner)],['Final',T(f[0])+' '+sc(f[2],f[3],f[4])+' '+T(f[1])]]);
  h+='<p>The <b>IGA Champions Cup</b> brings together the eight winners of the confederation championships in a single knockout tournament. '+T(r.champ)+' won the first edition, beating '+T(r.runner)+' '+sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4])+' in the final.</p><h2>Teams</h2><table class="wt"><tr><th>Seed</th><th>Team</th><th>Confederation</th></tr>'+r.teams.map(function(t,i){return '<tr><td class="c">'+(i+1)+'</td><td class="l">'+T(t)+'</td><td class="c">'+C(TEAM[t].confed)+'</td></tr>'}).join('')+'</table><h2>Bracket</h2>'+bracket(r.ko);
  return h+footer();
}
function confComps(c){
  var M=EX.more[c],cu=DATA.cups[c],h='<h2 id="co">Competitions</h2><table class="wt"><tr><th>Competition</th><th>Format</th><th>Champions</th></tr>';
  h+='<tr><td class="l"><a href="#cup-'+c+'">'+esc(cu.name)+'</a></td><td class="l">Top-tier championship, '+cu.size+' teams</td><td class="l">'+T(cu.champ)+'</td></tr>';
  h+='<tr><td class="l"><a href="#nl-'+c+'">'+c+' Nations League</a></td><td class="l">League in '+M.nl.leagues.length+' tiers of 2028 members</td><td class="l">'+T(M.nl.champ)+'</td></tr>';
  if(M.challenge)h+='<tr><td class="l"><a href="#cc-'+c+'">'+esc(M.challenge.name)+'</a></td><td class="l">Second-tier cup, '+M.challenge.teams.length+' teams</td><td class="l">'+T(M.challenge.champ)+'</td></tr>';
  h+='<tr><td class="l"><a href="#sc-'+c+'">'+esc(M.supercup.name)+'</a></td><td class="l">One match: championship vs Nations League winner</td><td class="l">'+T(M.supercup.winner)+'</td></tr>';
  h+='<tr><td class="l"><a href="#iga-regional">Regional tournaments</a></td><td class="l">Played between neighbouring members</td><td class="l">'+EX.regional.filter(function(r){return r.confed===c}).length+' tournaments</td></tr></table>';
  return h;
}
function viewNewConf(c){
  var m=members(c),name=cname(c),H=HIST[c];
  var h='<h1 class="t">'+esc(name)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var best=m.slice().sort(function(a,b){return b.rating-a.rating})[0],wc=m.filter(function(t){return t.wc});
  h+=box(esc(name),'',[['Abbreviation',c],['Colour on map','<span class="sw" style="background:'+ccol(c)+'"></span>'+esc(ccol(c))],['Founded','2031'],['Predecessor',C('UAFA')],['Member federations',m.length],['Headquarters',esc(H.hq)],['First president',esc(H.pres)],['2030 World Cup teams (as UAFA)',wc.length]]);
  h+='<p>The <b>'+esc(name)+'</b> ('+c+') is one of the nine continental confederations of the International Gridiron Association. It was created in 2031 when the '+C('UAFA')+', which had grown to 50 members, was divided in two. It has <b>'+m.length+'</b> member federations. The strongest is '+T(best.name)+'.</p>';
  h+=toc([['m','Member federations'],['hi','History'],['co','Competitions']]);
  h+='<h2 id="m">Member federations</h2><table class="wt"><tr><th>Federation</th><th>Status</th><th>Rating</th><th>2028 championship</th><th>World Cup 2030</th></tr>';
  m.slice().sort(function(a,b){return b.rating-a.rating}).forEach(function(t){h+='<tr><td class="l">'+T(t.name)+'</td><td class="c">'+esc(t.status)+'</td><td class="c">'+t.rating+'</td><td class="l">'+esc(t.cup||'–')+'</td><td class="c">'+esc(t.wc||'–')+'</td></tr>'});
  h+='</table><h2 id="hi">History</h2>'+confStory(c)+'<p>Until 2030 its members competed in UAFA competitions: the <a href="#cup-UAFA">'+esc(DATA.cups.UAFA.name)+' 2028</a>, the <a href="#nl-UAFA">UAFA Nations League</a> and the <a href="#iga-wc2030-qual">2030 World Cup qualifying competition</a>.</p>';
  var n2=EX.next.cups[c],q2=EX.next.qual[c];h+='<h2 id="co">Competitions</h2><p>The <b>'+esc(cupName(c))+'</b> was first played in 2032 with '+n2.size+' teams. '+T(n2.champ)+' won it, beating '+T(n2.runner)+' in the final. In 2033 the confederation sent '+q2.qualified.length+' teams to the <a href="#iga-wc2034">2034 World Cup</a>: '+q2.qualified.map(function(t){return T(t)}).join(', ')+'. See the <a href="#iga-wc2034-qual">qualifying competition</a>.</p><h3>Championship history</h3>'+cupHist(c);
  return h+footer();
}

function curRank(n){return RANK34[n]||'\u2013'}
function rkKey(n){return RANK34[n]||1000+(TEAM[n]?-TEAM[n].rating:0)}
function curPts(n){return AFTER34[n]}
function confWcRows(c){
  var M={};members(c).forEach(function(t){M[t.name]=1});
  var rows=[];
  function pick(teams,fin){var q=teams.filter(function(n){return M[n]}),best=null;q.forEach(function(n){var f=fin(n);if(best===null||FINRANK[f]<FINRANK[best.f])best={n:n,f:f}});return {q:q,best:best}}
  EX.early.wc.forEach(function(w){var r=pick(w.teams,function(n){return wcFinishIn(w,n)});r.y=w.year;r.link='wc-'+w.year;r.champ=M[w.champ]?w.champ:null;rows.push(r)});
  var t30=DATA.teams.filter(function(t){return t.wc}).map(function(t){return t.name});
  var r30=pick(t30,function(n){return TEAM[n].wc});r30.y=2030;r30.link='iga-wc2030';r30.champ=M[DATA.champ]?DATA.champ:null;rows.push(r30);
  var N=EX.next.wc,r34=pick(N.teams,function(n){return wcFinishIn(N,n)});r34.y=2034;r34.link='iga-wc2034';r34.champ=M[N.champ]?N.champ:null;rows.push(r34);
  return rows;
}
function viewConfModern(c){
  var m=members(c),name=cname(c),Hc=HIST[c]||{},cu=DATA.cups[c],M2=EX.more[c],n2=EX.next.cups[c],q2=EX.next.qual[c];
  var sorted=m.slice().sort(function(a,b){return rkKey(a.name)-rkKey(b.name)});
  var HN=honours(),rows=confWcRows(c);
  var h='<h1 class="t">'+esc(name)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var wcTitles=rows.filter(function(r){return r.champ}).length;
  var ib=[['Abbreviation',c],['Colour on map','<span class="sw" style="background:'+ccol(c)+'"></span>'+esc(ccol(c))],['Founded',(c==='UGOA'||c==='EAGU')?'2031 (from the '+C('UAFA')+')':'2000'],['Member federations',m.length],['Headquarters',esc(Hc.hq||'–')],['First president',esc(Hc.pres||'–')],['Strongest member',T(sorted[0].name)+' <small>('+ord(curRank(sorted[0].name))+' worldwide)</small>'],{h:'Competitions'},['Championship','<a href="'+(n2?'#cup2032-'+c:'#cup-'+c)+'">'+esc(cupName(c))+'</a>'],['Latest champion',T(n2.champ)+' <small>(2032)</small>'],['World Cup titles by members',wcTitles],['2034 World Cup places',q2.qualified.length]];
  h+=box(esc(name),'',ib);
  h+='<p>The <b>'+esc(name)+'</b> ('+c+') is one of the nine continental confederations of the International Gridiron Association. It has <b>'+m.length+'</b> member federations, led in the IGA ranking by '+T(sorted[0].name)+'.</p>';
  var hist=confStory(c);
  var yrs={};m.forEach(function(t){yrs[t.aff]=(yrs[t.aff]||0)+1});
  var cum=0,growth=Object.keys(yrs).sort().map(function(y){cum+=yrs[y];return '<tr><td class="c">'+y+'</td><td class="c">'+yrs[y]+'</td><td class="c">'+cum+'</td></tr>'}).join('');
  var founders=sorted.filter(function(t){return t.aff===1997}).slice(0,5);
  var tabs=[['hi','History'],['m','Members'],['wc','World Cup'],['co','Competitions'],['ho','Honours']];
  h+=toc(tabs);
  h+='<div class="snav">'+tabs.map(function(x){return '<a href="#'+hsh_()+'" data-sc="'+x[0]+'">'+x[1]+'</a>'}).join('')+'</div>';
  h+='<h2 id="hi">History</h2>'+hist;
  if(c==='UGOA'||c==='EAGU')h+='<p>Until 2030 its members competed in UAFA competitions: the <a href="#cup-UAFA">'+esc(DATA.cups.UAFA.name)+' 2028</a>, the <a href="#nl-UAFA">UAFA Nations League</a> and the <a href="#iga-wc2030-qual">2030 World Cup qualifying competition</a>.</p>';
  else h+='<p>The '+esc(name)+' was one of the eight confederations confirmed by the IGA in 2000. '+(founders.length?'Its founding members included '+founders.map(function(t){return T(t.name)}).join(', ')+'. ':'')+'Membership grew to '+m.length+' federations as the last countries affiliated.</p>';
  h+=collapse('Membership growth by year','<table class="wt"><tr><th>Year</th><th>Federations joined</th><th>Total</th></tr>'+growth+'</table>',false);
  h+='<h2 id="m">Member federations</h2><table class="wt full"><tr><th>Federation</th><th>Status</th><th>IGA rank</th><th>Joined</th><th>World Cups</th><th>Titles</th></tr>';
  sorted.forEach(function(t){var a=wcApps(t.name),H=HN[t.name],tt=H?H.wc.length+H.cup.length+H.reg.length+H.ann.length+H.ser.length+H.x.length:0;h+='<tr><td class="l">'+T(t.name)+'</td><td class="c">'+esc(t.status)+'</td><td class="c">'+curRank(t.name)+'</td><td class="c">'+t.aff+'</td><td class="c">'+a.n+'</td><td class="c">'+tt+'</td></tr>'});
  h+='</table>';
  h+='<h2 id="wc">World Cup</h2><p>Current members of the '+c+' have qualified for '+rows.reduce(function(a,r){return a+r.q.length},0)+' World Cup places in total'+(wcTitles?' and won the title '+wcTitles+' time'+(wcTitles>1?'s':''):' without yet winning the title')+'.</p>';
  h+='<table class="wt full"><tr><th>Year</th><th>Teams</th><th>Best result</th><th>Best-placed member</th></tr>'+rows.map(function(r){return '<tr><td class="c"><a href="#'+r.link+'">'+r.y+'</a></td><td class="c">'+r.q.length+'</td><td class="l"'+(r.best&&r.best.f==='Champions'?' style="font-weight:700"':'')+'>'+(r.best?esc(r.best.f):'Did not qualify')+'</td><td class="l">'+(r.best?T(r.best.n):'–')+'</td></tr>'}).join('')+'</table>';
  var entN={};q2.groups.forEach(function(g){g.teams.forEach(function(x){entN[x]=1})});h+='<h3>2034 qualifying</h3><p>'+Object.keys(entN).length+' teams entered qualifying for '+q2.qualified.length+' places. Qualified: '+q2.qualified.map(function(t){return T(t)}).join(', ')+'. See the <a href="#iga-wc2034-qual">full qualifying competition</a>.</p>';h+=(function(){var q8=EX.next38.qual[c];return '<h3>2038 qualifying</h3><p>The '+esc(cupName(c))+' was won in 2036 by '+T(EX.next38.cups[c].champ)+'. In 2037 the confederation sent '+q8.qualified.length+' teams to the <a href="#iga-wc2038">2038 World Cup</a>: '+q8.qualified.map(function(t){return T(t)}).join(', ')+'. See the <a href="#iga-wc2038-qual">qualifying competition</a>.</p>'})();h+=(function(){var q2=EX.next42.qual[c],deb=q2.qualified.filter(function(t){return EX.next42.debuts.indexOf(t)>=0});return '<h3>2042 qualifying</h3><p>The '+esc(cupName(c))+' was won in 2040 by '+T(EX.next42.cups[c].champ)+'. In 2041 the confederation sent '+q2.qualified.length+' teams to the <a href="#iga-wc2042">2042 World Cup</a>: '+q2.qualified.map(function(t){return T(t)}).join(', ')+'.'+(deb.length?' '+(deb.length===1?'One of them was':deb.length+' of them were')+' first-time qualifiers ('+deb.map(function(t){return T(t)}).join(', ')+').':'')+' See the <a href="#iga-wc2042-qual">qualifying competition</a>.</p>'})();
  if(DATA.qual[c]&&DATA.cups[c]){var q=DATA.qual[c];
    h+='<h3>2030 qualifying</h3>'+collapse('Show the 2030 qualifying groups',(q.prelim.length?'<p><b>Preliminary round:</b> '+q.prelim.map(esc).join('; ')+'.</p>':'')+'<div class="grid2">'+q.groups.map(function(g){return '<div><h3>Group '+g.name+'</h3>'+standings(g,{adv:function(t){return directQ(c).indexOf(t)>=0?'adv':''}})+results(g.res)+'</div>'}).join('')+'</div>',false);
  }else h+='<p>The 2030 qualifying competition was played as part of the '+C('UAFA')+'. <a href="#iga-wc2030-qual">Read about it</a>.</p>';
  h+='<h2 id="co">Competitions</h2><table class="wt full"><tr><th>Competition</th><th>Format</th><th>Latest champions</th></tr>';
  h+='<tr><td class="l"><a href="#cup2032-'+c+'">'+esc(cupName(c))+'</a></td><td class="l">Top-tier championship, '+n2.size+' teams</td><td class="l">'+T(n2.champ)+' <small>(2032)</small>, '+T(EX.next38.cups[c].champ)+' <small>(2036)</small>, '+T(EX.next42.cups[c].champ)+' <small>(2040)</small>, '+T(EX.next46.cups[c].champ)+' <small>(2044)</small>, '+T(EX.next50.cups[c].champ)+' <small>(2048)</small></td></tr>';
  if(M2){
    h+='<tr><td class="l"><a href="#nl-'+c+'">'+c+' Nations League</a></td><td class="l">League in '+M2.nl.leagues.length+' tiers of 2028 members</td><td class="l">'+T(M2.nl.champ)+'</td></tr>';
    if(M2.challenge)h+='<tr><td class="l"><a href="#cc-'+c+'">'+esc(M2.challenge.name)+'</a></td><td class="l">Second-tier cup, '+M2.challenge.teams.length+' teams</td><td class="l">'+T(M2.challenge.champ)+'</td></tr>';
    h+='<tr><td class="l"><a href="#sc-'+c+'">'+esc(M2.supercup.name)+'</a></td><td class="l">One match: championship vs Nations League winner</td><td class="l">'+T(M2.supercup.winner)+'</td></tr>';
  }
  h+=ccConfRow(c);
  var rl=EX.regional.filter(function(r){return r.confed===c||(c==='UGOA'||c==='EAGU')&&members(c).some(function(t){return r.teams&&r.teams.indexOf(t.name)>=0})});
  h+='<tr><td class="l"><a href="#iga-regional">Regional tournaments</a></td><td class="l">Played between neighbouring members</td><td class="l">'+rl.length+' editions</td></tr></table>';
  h+='<h3>Championship history</h3>'+collapse('Show previous winners',cupHist(c),false);
  if(rl.length)h+=collapse('Regional tournaments ('+rl.length+' editions)','<table class="wt full"><tr><th>Tournament</th><th>Year</th><th>Champions</th></tr>'+rl.map(function(r){return '<tr><td class="l"><a href="#reg-'+r.id+'">'+esc(r.name)+'</a></td><td class="c">'+r.year+'</td><td class="l">'+T(r.champ)+'</td></tr>'}).join('')+'</table>',false);
  var hh=sorted.map(function(t){var H=HN[t.name];return H?{n:t.name,wc:H.wc.length,cup:H.cup.length,oth:H.reg.length+H.ann.length+H.ser.length+H.x.length}:null}).filter(Boolean).sort(function(a,b){return b.wc-a.wc||b.cup-a.cup||b.oth-a.oth}).slice(0,8);
  h+='<h2 id="ho">Honours</h2>';
  if(hh.length)h+='<p>The most successful members, by titles won in any IGA competition:</p><table class="wt full"><tr><th>Federation</th><th>World Cup</th><th>Confederation</th><th>Regional, annual and series</th><th>Total</th></tr>'+hh.map(function(x){return '<tr><td class="l">'+T(x.n)+'</td><td class="c">'+x.wc+'</td><td class="c">'+x.cup+'</td><td class="c">'+x.oth+'</td><td class="c"><b>'+(x.wc+x.cup+x.oth)+'</b></td></tr>'}).join('')+'</table><p><a href="#iga-honours">All IGA honours</a></p>';
  else h+='<p>No member has won a title yet.</p>';
  return h+footer();
}
function viewConf(c){
  if(c!=='UAFA'&&c!=='NONE'&&DATA.corder.indexOf(c)>=0)return viewConfModern(c);
  if(c==='UGOA'||c==='EAGU')return viewNewConf(c);
  var m=members(c),name=cname(c),cu=DATA.cups[c],q=DATA.qual[c];
  var h='<h1 class="t">'+esc(name)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var rows=[['Abbreviation',esc(c==='NONE'?'–':c)],['Colour on map','<span class="sw" style="background:'+ccol(c)+'"></span>'+esc(ccol(c))],['Member federations',m.length]];
  if(HIST[c]){rows.push(['Headquarters',esc(HIST[c].hq)]);rows.push(['First president',esc(HIST[c].pres)])}
  if(c!=='NONE'){rows.push({h:'Competitions'});rows.push(['Championship','<a href="#cup-'+c+'">'+esc(cu.name)+'</a>']);rows.push(['Latest champion',T(cu.champ)]);rows.push(['World Cup 2030 places',allQ(c).length]);
    var qs=allQ(c).map(function(t){return T(t)}).join('<br>');rows.push(['World Cup 2030 qualifiers',qs]);}
  if(c==='UAFA')rows.splice(2,0,['Status','Dissolved after 2030; succeeded by the '+C('UGOA')+' and the '+C('EAGU')]);
  h+=box(esc(name),'',rows);
  if(c==='UAFA')h+='<div class="note">The UAFA was split in two from 2031 because it had grown to '+m.length+' members, twice the size of most confederations. Its members now belong to the <a href="#conf-UGOA">UGOA</a> or the <a href="#conf-EAGU">EAGU</a>. The 2028 championship and the 2030 qualifying competition described on this page were played under the old structure.</div>';
  if(c==='NONE'){h+='<p>These <b>'+m.length+'</b> territories and federations are not assigned to any confederation and have not taken part in IGA competitions.</p>'}
  else{
    h+='<p>The <b>'+esc(name)+'</b> ('+c+') is one of the nine continental confederations of the International Gridiron Association. It has <b>'+m.length+'</b> member federations. The strongest member in the IGA ranking is '+T(m.slice().sort(function(a,b){return b.rating-a.rating})[0].name)+'.</p>';
    var champs=DATA.teams.filter(function(t){return t.confed===c&&t.wc}).length;
    h+='<p>At the 2030 World Cup the confederation had '+champs+' finalists'+(allQ(c).indexOf(DATA.champ)>=0?', including the world champions, '+T(DATA.champ):'')+'.</p>';
  }
  var tc=[['m','Member federations']];if(c!=='NONE'){tc.push(['hi','History']);tc.push(['co','Competitions']);tc.push(['ch','Championship']);tc.push(['q','World Cup qualification'])}
  h+=toc(tc);
  h+='<h2 id="m">Member federations</h2><table class="wt"><tr><th>Federation</th><th>Status</th><th>Rating</th><th>World Cup 2030</th><th>Notes</th></tr>';
  m.slice().sort(function(a,b){return b.rating-a.rating}).forEach(function(t){h+='<tr><td class="l">'+T(t.name)+'</td><td class="c">'+esc(t.status)+'</td><td class="c">'+t.rating+'</td><td class="c">'+esc(t.wc||'–')+'</td><td class="l">'+esc(t.note)+'</td></tr>'});
  h+='</table>';
  if(c!=='NONE'){
    h+=confHistory(c);
    h+='<h2 id="ch">Championship</h2><p>The '+esc(cu.name)+' 2028 was contested by '+cu.size+' teams. '+T(cu.champ)+' won the title, beating '+T(cu.runner)+' in the final. '+T(cu.third)+' finished third. <a href="#cup-'+c+'">Read the full tournament article</a>.</p><h3>Previous winners</h3>'+cupHist(c);
    h+=confComps(c);
    var rl=EX.regional.filter(function(r){return r.confed===c});
    if(rl.length)h+='<h2 id="rg">Regional tournaments</h2><table class="wt"><tr><th>Tournament</th><th>Year</th><th>Champions</th></tr>'+rl.map(function(r){return '<tr><td class="l"><a href="#reg-'+r.id+'">'+esc(r.name)+'</a></td><td class="c">'+r.year+'</td><td class="l">'+T(r.champ)+'</td></tr>'}).join('')+'</table>';
    h+='<h2 id="q">World Cup qualification</h2><p>'+q.entered+' teams entered qualifying'+(c==='NAGC'?' (the United States qualified automatically as hosts)':'')+' for '+directQ(c).length+' direct places'+(poW(c).length?' (plus '+poW(c).length+' via the intercontinental playoff)':'')+'. Groups are shown below. Green rows qualified directly.</p>';
    if(q.prelim.length)h+='<h3>Preliminary round</h3><ul>'+q.prelim.map(function(p){return '<li>'+esc(p)+'</li>'}).join('')+'</ul>';
    h+='<div class="grid2">'+q.groups.map(function(g){return '<div><h3>Group '+g.name+'</h3>'+standings(g,{adv:function(t){return directQ(c).indexOf(t)>=0?'adv':''}})+results(g.res)+'</div>'}).join('')+'</div>';
    h+='<p>Qualified: '+allQ(c).map(function(t){return T(t)}).join(', ')+'.</p>';
  }
  return h+footer();
}
function qualInfo(t){
  var out=null;
  DATA.order.forEach(function(c){DATA.qual[c].groups.forEach(function(g){if(g.teams.indexOf(t)>=0){var s=g.S[t];out={c:c,g:g,pos:g.order.indexOf(t)+1,s:s,q:allQ(c).indexOf(t)>=0}}})});
  return out;
}

function viewBorn(t){
  var P=TEAM[t.born],sib=DATA.teams.filter(function(x){return x.born===t.born&&x!==t});
  var h='<h1 class="t">'+esc(t.name)+' national gridiron federation</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var rows=[['Confederation',C(t.cur)+' ('+esc(cname(t.cur))+')'],['Status',esc(t.status)],['Rating',t.rating+' points'],['Formerly part of',T(t.born)],['Affiliated to IGA as a separate member',t.aff]];
  var cb=(MBYT[t.name]||[]).filter(function(x){return x.e>LASTY})[0];if(cb)rows.push(['Head coach','<a href="#mgr-'+cb.p.id+'">'+esc(cb.p.n)+'</a> <small>(since '+cb.f+')</small>']);
  h+=box(esc(t.name),'<div style="font-size:0"><img alt="Flag of '+esc(t.name)+'" style="width:140px;border:1px solid var(--bd)" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(FLAGS[t.flag])+'"></div>',rows);
  h+='<p><b>'+esc(t.name)+'</b> is a '+esc(t.status.toLowerCase())+' member of the '+C(t.cur)+'. It joined the IGA as a separate federation in 2035, when the combined '+T(t.born)+' federation was divided into '+[t.name].concat(sib.map(function(x){return x.name})).sort().map(function(n){return T(n)}).join(', ')+'.</p>';
  h+=toc([['hi','History'],['co','Competitions']]);
  h+='<h2 id="hi">History</h2><p>Until 2034 the territory was represented by the '+T(t.born)+' federation, which joined the IGA in '+P.aff+'. That federation played in the 2032 '+esc(cupName(P.cur))+' and in qualifying for the <a href="#iga-wc2034-qual">2034 World Cup</a>. Its record is kept on its own page. '+esc(t.name)+' starts its own history in 2035 with a rating of '+t.rating+' points.</p>';
  h+=lgTeamSection(t);
  h+=dmLinks({t:t.name},'Controversies and politics');
  h+='<h2 id="co">Competitions</h2>'+((TERT[t.name]||[]).length?'<p>Since 2039 the federation has entered competitions in its own right.</p>'+terTeamSection(t.name).replace(/<h2[^>]*>[^<]*<\/h2>/,'<h3>Territorial championships</h3>'):'<p>The federation has not yet played a competition as a separate member.</p>');
  return h+footer();
}

function hsh_(){return location.hash.slice(1)}
var FINRANK={'Champions':0,'Runners-up':1,'Third place':2,'Fourth place':3,'Quarter-finals':4,'Round of 16':5,'Round of 32':6,'Group stage':7};
function finPhrase(r){return r==='Champions'?'where it won the title':r==='Runners-up'?'where it finished as runners-up':r==='Third place'?'where it finished third':r==='Fourth place'?'where it finished fourth':r==='Group stage'?'where it went out in the group stage':'where it reached the '+esc(r.charAt(0).toLowerCase()+r.slice(1))}
function cupFin36(c,n,Y){var cu=(Y===2048?EX.next50.cups:Y===2044?EX.next46.cups:Y===2040?EX.next42.cups:EX.next38.cups)[c];if(cu.champ===n)return 'Champions';if(cu.runner===n)return 'Runners-up';for(var i=cu.ko.length-1;i>=0;i--){if(cu.ko[i].games.some(function(g){return g[0]===n||g[1]===n}))return cu.ko[i].round}return 'Did not qualify'}
function wcFinishIn(w,n){
  if(w.teams.indexOf(n)<0)return null;
  if(w.champ===n)return 'Champions';if(w.runner===n)return 'Runners-up';
  var th=w.third;if(th[0]===n||th[1]===n)return w.thirdTeam===n?'Third place':'Fourth place';
  for(var i=w.ko.length-1;i>=0;i--){if(w.ko[i].games.some(function(g){return g[0]===n||g[1]===n}))return w.ko[i].round}
  return 'Group stage';
}
function wcRows(n){
  var r=[],H=TEAM[n];
  EX.early.wc.forEach(function(w){r.push({y:w.year,host:w.host,res:wcFinishIn(w,n),link:'wc-'+w.year})});
  r.push({y:2030,host:DATA.host,res:H.wc||null,link:'iga-wc2030'});
  var N=EX.next.wc;r.push({y:2034,host:N.host,res:wcFinishIn(N,n),link:'iga-wc2034'});r.push({y:2038,host:EX.next38.wc.host,res:wcFinishIn(EX.next38.wc,n),link:'iga-wc2038'});r.push({y:2042,host:EX.next42.wc.host,res:wcFinishIn(EX.next42.wc,n),link:'iga-wc2042'});r.push({y:2046,host:EX.next46.wc.host,res:wcFinishIn(EX.next46.wc,n),link:'iga-wc2046'});r.push({y:2050,host:EX.next50.wc.host,res:wcFinishIn(EX.next50.wc,n),link:'iga-wc2050'});
  return r;
}
function teamHistory(t,tr,HN,wr){
  var n=t.name,p=[],ap=wr.filter(function(x){return x.res}),titles=wr.filter(function(x){return x.res==='Champions'}).map(function(x){return x.y});
  var best=null;ap.forEach(function(x){if(best===null||FINRANK[x.res]<FINRANK[best.res])best=x});
  var s1=esc(n)+' joined the IGA in '+t.aff+(t.aff<=1997?' as a founder member':'')+' and plays in the '+C(t.cur)+'.';
  if(t.cur!==t.confed&&t.confed!=='NONE')s1+=' Before the 2031 reorganisation it belonged to the '+C(t.confed)+'.';
  p.push(s1);
  if(!ap.length)p.push('The team has not yet qualified for an IGA World Cup.');
  else{
    var s2='The team has reached the World Cup finals '+ap.length+(ap.length===1?' time':' times')+', ';
    if(titles.length)s2+='winning the title in '+titles.join(', ').replace(/, (\d{4})$/,' and $1')+'.';
    else s2+='with a best finish of '+best.res.toLowerCase()+' in '+best.y+'.';
    var hosted=wr.filter(function(x){return x.host===n}).map(function(x){return x.y});
    if(hosted.length)s2+=' It hosted the tournament in '+hosted.join(' and ')+'.';
    p.push(s2);
  }
  var ct=HN?HN.cup.length+HN.reg.length+HN.ann.length+HN.ser.length+HN.x.length:0;
  if(ct)p.push('Elsewhere it has won '+ct+' other title'+(ct>1?'s':'')+' across confederation, regional, annual and series competitions.');
  if(tr&&tr.opp)p.push('Its most frequent opponent is '+T(tr.opp)+', whom it has met '+tr.oppn+' times in recorded matches.');
  return '<p>'+p.join(' ')+'</p>';
}
function rankHist(n){
  var r=HR[n];if(!r||!HRF[n])return '';
  var best=1e9,by=0,YS=[];for(var y0=1998;y0<=LASTY;y0++)YS.push(y0);YS.forEach(function(y){var k=RANKY[y][n];if(k&&k<best){best=k;by=y}});
  var near=oldTeams().filter(function(t){return !t.gone}).slice().sort(function(a,b){return AFTER34[b.name]-AFTER34[a.name]}),i=near.findIndex(function(x){return x.name===n}),pick=[n];
  [i-1,i+1,i-2].forEach(function(k){if(k>=0&&k<near.length&&pick.length<3)pick.push(near[k].name)});
  return collapse('Rating history \u2013 rank by year-end: '+YS.filter(function(y){return y%4===2||y===LASTY}).map(function(y){return "'"+String(y).slice(2)+' #'+(RANKY[y][n]||'\u2013')}).join(', '),'<p>Highest ranking: '+ord(best)+' (end of '+by+'). The chart compares the team with its closest neighbours in the '+LASTY+' ranking. <a href="#iga-ranking">Full ranking</a></p>'+ratingChart(pick,240,n),false);
}
function formStrip(n){
  var L=teamMatches(n).slice().sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0}).slice(-10);
  if(!L.length)return '';
  return '<div class="fm"><b>Recent form</b>'+L.map(function(m){var me=m.a===n,pf=me?m.pa:m.pb,pa=me?m.pb:m.pa,o=me?m.b:m.a;return '<span class="fb '+(pf>pa?'w':'l')+'" title="'+(pf>pa?'W':'L')+' '+pf+'\u2013'+pa+' v '+esc(o)+' ('+esc(m.comp)+', '+fdate(m.d)+')">'+(pf>pa?'W':'L')+'</span>'}).join('')+'<small style="margin-left:6px;color:var(--muted)">oldest to newest, hover for details</small></div>';
}
function rivalTable(n){
  var o={};teamMatches(n).forEach(function(m){var me=m.a===n,x=me?m.b:m.a,pf=me?m.pa:m.pb,pa=me?m.pb:m.pa,r=o[x]||(o[x]={n:x,P:0,W:0,L:0,PF:0,PA:0,last:''});r.P++;r.PF+=pf;r.PA+=pa;if(pf>pa)r.W++;else r.L++;if(m.d>r.last)r.last=m.d});
  var L=Object.keys(o).map(function(k){return o[k]}).sort(function(a,b){return b.P-a.P||(a.n<b.n?-1:1)}).slice(0,5);
  if(!L.length||L[0].P<2)return '';
  return '<h3>Main rivalries</h3><table class="wt full"><tr><th>Opponent</th><th>P</th><th>W</th><th>L</th><th>PF</th><th>PA</th><th>Last meeting</th></tr>'+L.map(function(r){return '<tr><td class="l">'+T(r.n)+'</td><td class="c">'+r.P+'</td><td class="c">'+r.W+'</td><td class="c">'+r.L+'</td><td class="c">'+r.PF+'</td><td class="c">'+r.PA+'</td><td class="c nw">'+fdate(r.last)+'</td></tr>'}).join('')+'</table><p><a href="#iga-h2h">Compare with another federation</a></p>';
}
function honoursTable(HN){
  var cats=[['World Cup',HN.wc],['Confederation',HN.cup],['Regional',HN.reg],['Annual friendly championships',HN.ann],['Friendly series',HN.ser],['Cross-confederation',HN.x],['Territorial championships',HN.ter||[]]],h='<table class="wt full"><tr><th>Competition</th><th>Titles</th><th>Years</th></tr>';
  cats.forEach(function(c){
    if(!c[1].length)return;
    var g={},ord_=[];c[1].forEach(function(lb){var m=lb.match(/^(\d{4}) (.+)$/),m2=lb.match(/^(.+) (\d{4})$/),nm,y;if(m){y=m[1];nm=m[2]}else if(m2){y=m2[2];nm=m2[1]}else{nm=lb;y=''}
      if(!g[nm]){g[nm]={nm:nm,ys:[]};ord_.push(nm)}g[nm].ys.push(y)});
    h+='<tr><td class="sub" colspan="3">'+c[0]+' ('+c[1].length+')</td></tr>';
    ord_.map(function(k){return g[k]}).sort(function(a,b){return b.ys.length-a.ys.length||(a.nm<b.nm?-1:1)}).forEach(function(x){h+='<tr><td class="l">'+esc(x.nm)+'</td><td class="c">'+x.ys.length+'</td><td class="l">'+(x.ys.filter(Boolean).sort().join(', ')||'\u2013')+'</td></tr>'});
  });
  return h+'</table>';
}
function collapse(title,inner,open){return '<details class="col"'+(open?' open':'')+'><summary>'+title+'</summary><div>'+inner+'</div></details>'}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('.pf button');if(!b)return;
  var pos=b.getAttribute('data-p'),tb=b.parentNode.nextElementSibling;
  b.parentNode.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});
  tb.querySelectorAll('tr[data-pos]').forEach(function(r){r.style.display=(pos==='all'||r.getAttribute('data-pos')===pos)?'':'none'});
});
function homeGrounds(n,hg){
  var G=hg.grounds,cities=[];G.forEach(function(g){if(cities.indexOf(g.c)<0)cities.push(g.c)});
  var st=function(g){var id=STID[g.n+'|'+g.c];return id?HIST.s[id-1]:null};
  var oth=cities.filter(function(c){return c!==hg.city}).map(esc);
  var h='<h2 id="hs">Home stadiums</h2><p>'+esc(n)+' plays its home matches at '+G.length+' grounds'+(cities.length>1?' in '+cities.length+' cities':', both in '+esc(hg.city))+'. '+esc(hg.name)+' is the main ground and stages most qualifiers'+(oth.length?'; friendlies and series games are also taken to '+(oth.length>1?oth.slice(0,-1).join(', ')+' and '+oth[oth.length-1]:oth[0]):'')+'.</p>';
  h+='<div class="scroll"><table class="wt"><tr><th>Stadium</th><th>City</th><th>Capacity</th><th>Matches</th><th>In use</th></tr>'+G.map(function(g,i){var s=st(g);return '<tr><td class="l">'+stadLink(g.n,g.c)+(i===0?' <small>(main)</small>':'')+'</td><td class="l">'+esc(g.c)+'</td><td class="c">'+g.cap.toLocaleString('en-US')+'</td><td class="c">'+(s?s.m:0)+'</td><td class="c">'+(s?(s.f===s.l?s.f:s.f+'–'+s.l):'–')+'</td></tr>'}).join('')+'</table></div>';
  return h;
}
function viewTeam(t){
  var rk=RANK[t.name],h='<h1 class="t">'+esc(t.name)+' national gridiron federation</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var rows=[['Confederation',C(t.cur)+'<br><small>'+esc(cname(t.cur))+(isNew(t)?'; unassigned until 2030':t.cur!==t.confed?'; until 2030: '+C(t.confed):'')+'</small>'],['Status',esc(t.status)],['IGA ranking',(RANK34[t.name]?ord(RANK34[t.name])+' ('+AFTER34[t.name]+' points)<br><small>2030: '+ord(RANK2[t.name])+' ('+AFTER[t.name]+') \u00b7 2026 start: '+ord(rk)+' ('+t.rating+')</small>':'\u2013')]];
  var dt=DET.teams&&DET.teams[t.name];
  if(dt){rows.push(['Nickname',esc(dt.nick)]);rows.push(['Kit colours',swatch(dt.kitHex[0],dt.kit[0])+'<br>'+swatch(dt.kitHex[1],dt.kit[1])])}
  var hg=DX.home[t.name];if(hg){var hgn=(hg.grounds||[]).length;rows.push([hgn>1?'Home grounds':'Home ground',esc(hg.name)+'<br><small>'+esc(hg.city)+', capacity '+hg.cap.toLocaleString('en-US')+(hgn>1?'<br><a href="#'+hsh_()+'" data-sc="hs">and '+(hgn-1)+' other'+(hgn>2?'s':'')+'</a>':'')+'</small>'])}
  if(t.note)rows.push(['Notes',esc(t.note)]);
  if(t.gone)rows.push(['Succeeded by',t.into.map(function(n){return T(n)}).join('<br>')+'<br><small>from 2035</small>']);
  rows.push(['Affiliated to IGA',t.aff]);
  (function(){var L=lgOf(t.name);if(L&&!L.none)rows.push(['Domestic league',LGL(t.name,L.n)+(L.e?' <small>('+L.f+'–'+L.e+')</small>':'')])})();
  var wrI=wcRows(t.name),apI=wrI.filter(function(x){return x.res}),bestI=null;apI.forEach(function(x){if(bestI===null||FINRANK[x.res]<FINRANK[bestI.res])bestI=x});
  var firstM=teamMatches(t.name).slice().sort(function(a,b){return a.d<b.d?-1:1})[0];
  var cc=(MBYT[t.name]||[]).filter(function(x){return x.e>LASTY})[0];if(cc)rows.push(['Head coach','<a href="#mgr-'+cc.p.id+'">'+esc(cc.p.n)+'</a> <small>(since '+cc.f+')</small>']);
  if(DATA.coaches[t.name]){var cap=DATA.players.filter(function(p){return p.team===t.name&&p.pos==='QB'})[0];rows.push(['Captain (2030)',PL(cap.id)])}
  rows.push({h:'Competitions'});
  (function(){var a=wcApps(t.name);rows.push(['World Cup appearances',a.n+(a.ti?' ('+a.ti+' title'+(a.ti>1?'s':'')+')':'')])})();
  if(bestI)rows.push(['Best World Cup finish',esc(bestI.res)+' <small>('+bestI.y+')</small>']);
  if(apI.length)rows.push(['World Cup record','<a href="#wcteam-'+t.slug+'">Full record</a>']);
  rows.push(['World Cup 2050',esc(wcFinishIn(EX.next50.wc,t.name)||'Did not qualify')+(EX.next50.debuts.indexOf(t.name)>=0?' <small>(debut)</small>':'')]);
  if(EX.next50.cups[t.cur])rows.push([esc(t.cur)+' championship 2048',esc(cupFin36(t.cur,t.name,2048))]);
  if(firstM)rows.push(['First recorded match',fdate(firstM.d)]);
  h+=box(esc(t.name),'<div style="font-size:0">'+(t.flag&&FLAGS[t.flag]?'<img alt="Flag of '+esc(t.name)+'" style="width:140px;border:1px solid var(--bd)" src="'+(fcache[t.flag]||(fcache[t.flag]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(FLAGS[t.flag])))+'">':'')+'</div>',rows);
  var HN0=honours()[t.name],tr0=teamMatches(t.name).length?teamRecord(t.name):null;
  h+='<p><b>'+esc(t.name)+'</b> is a '+esc(t.status.toLowerCase())+' member of the '+C(t.cur)+(isNew(t)?' (it was unassigned until 2030)':'')+(RANK34[t.name]?' and is ranked '+ord(RANK34[t.name])+' in the IGA ranking with '+AFTER34[t.name]+' points (end of '+LASTY+').':'.');
  if(apI.length){var lw=apI[apI.length-1];h+=' Its most recent World Cup was <a href="#'+lw.link+'">in '+lw.y+'</a>, '+finPhrase(lw.res)+'.'}
  h+='</p>';
  h+='<h2 id="hi">History</h2>'+teamHistory(t,tr0,HN0,wcRows(t.name))+formStrip(t.name)+(HR[t.name]?rankHist(t.name):'');
  if(t.gone)h+='<p>From 2035 the federation is no longer a single member. It was divided into '+t.into.map(function(n){return T(n)}).join(', ')+', which are now separate members of the '+C(t.cur)+'. Everything on this page, including the 2032 and 2033 results, was achieved by the combined federation.</p>';
  var items=[['hi','History'],['wc','World Cup']];
  var q=t.confed!=='NONE'?qualInfo(t.name):null;
  var games=DATA.games.filter(function(g){return g.a===t.name||g.b===t.name});
  if(t.cup&&t.cup!=='Did not enter')items.push(['cup','Confederation championship']);
  if((REGT[t.name]||[]).length)items.push(['reg','Regional tournaments']);
  if(honours()[t.name])items.push(['ho','Honours']);
  if(teamMatches(t.name).length){items.push(['rc','Records']);items.push(['mr','Match record'])}
  if((ANNT[t.name]||[]).length)items.push(['an','Annual friendly championships']);
  if((TERT[t.name]||[]).length)items.push(['tc','Territorial championships']);
  if((SERT[t.name]||[]).length)items.push(['se','Friendly series']);
  if((FRT[t.name]||[]).length)items.push(['fr','International friendlies']);
  if(hg&&hg.grounds)items.push(['hs','Home stadiums']);
  if(lgOf(t.name))items.push(['dl','Domestic league']);
  if(DATA.coaches[t.name])items.push(['sq','Squad']);
  var pl=DATA.awards,star=[].concat(pl.topPts,pl.topTd,pl.topQb).filter(function(p){return p.team===t.name});
  h+=toc(items);
  var ids={};items.forEach(function(i){ids[i[0]]=1});
  function first(a){for(var i=0;i<a.length;i++)if(ids[a[i]])return a[i];return null}
  var tabs=[['hi','History'],[first(['wc','cup','reg']),'Competitions'],[first(['ho']),'Honours'],[first(['rc','mr']),'Records'],[first(['an','se','fr']),'Fixtures'],[first(['sq']),'Squad']].filter(function(x){return x[0]});
  h=h.replace('<h2 id="hi">','<div class="snav">'+tabs.map(function(x){return '<a href="#'+hsh_()+'" data-sc="'+x[0]+'">'+x[1]+'</a>'}).join('')+'</div><h2 id="hi">');
  h+='<h2 id="wc">World Cup</h2>'+(wcAll().T[t.name]?'<div class="hatnote">Main article: <a href="#wcteam-'+t.slug+'">'+esc(t.name)+' at the IGA World Cup</a></div>':'')+(function(){var rr=wcRows(t.name);return '<table class="wt full"><tr><th>Year</th><th>Host</th><th>Result</th></tr>'+rr.map(function(x){return '<tr><td class="c"><a href="#'+x.link+'">'+x.y+'</a></td><td class="l">'+T(x.host)+(x.host===t.name?' <small>(hosts)</small>':'')+'</td><td class="l"'+(x.res==='Champions'?' style="font-weight:700"':!x.res?' style="color:var(--muted)"':'')+'>'+(x.res?esc(x.res):'Did not qualify')+'</td></tr>'}).join('')+'</table>'})();
  if(q||t.name===DATA.host){
    var qb_='';
    if(t.name===DATA.host&&!q)qb_='<p>As hosts, the team qualified automatically.</p>';
    else{
      qb_='<p>The team was drawn in qualifying group '+q.g.name+' and finished '+ord(q.pos)+' with a record of '+q.s.W+'\u2013'+q.s.L+' ('+q.s.PF+' points for, '+q.s.PA+' against). '+(directQ(q.c).indexOf(t.name)>=0?'It qualified for the finals.':(q.q?'It reached the finals through the intercontinental playoff.':'It did not qualify.'))+'</p>'+standings(q.g,{adv:function(x){return directQ(q.c).indexOf(x)>=0?'adv':''}});
    }
    h+='<h3>2030 qualification</h3>'+collapse('Show qualifying group',qb_,false);
  }
  if(games.length){
    var gr=DATA.groups.filter(function(g){return g.teams.indexOf(t.name)>=0})[0];
    h+='<h3>2030 finals</h3><p>The team was drawn in <a href="#iga-wc2030-groups">Group '+gr.name+'</a>.</p>'+standings(gr,{adv:function(x,i){return i<2?'adv':''}});
    h+=matchTable(games,true);
    var sq=DATA.awards,star2=[sq.topPts,sq.topTd,sq.topQb].reduce(function(a,b){return a.concat(b)},[]).filter(function(p){return p.team===t.name});
    var seen={},uniq=star2.filter(function(p){if(seen[p.name])return false;seen[p.name]=1;return true});
    if(uniq.length)h+='<p>Players from this team in the statistical leaders: '+uniq.map(function(p){return esc(p.name)+' ('+p.pos+', '+p.pts+' points)'}).join(', ')+'.</p>';
  }
  h+=(OPT[t.name]?pastStars(t.name):'')+palSection(t.name)+crossSection(t.name)+managersSection(t.name);
  if(t.cup&&t.cup!=='Did not enter'){
    var cu=DATA.cups[t.confed];
    h+='<h2 id="cup">Confederation championship</h2><p>At the <a href="#cup-'+t.confed+'">'+esc(cu.name)+' 2028</a> the team finished: <b>'+esc(t.cup.toLowerCase())+'</b>.</p>';
  }
  var rg=REGT[t.name]||[],fr=FRT[t.name]||[];
  if(rg.length){h+='<h2 id="reg">Regional tournaments</h2><table class="wt full"><tr><th>Tournament</th><th>Year</th><th>Result</th></tr>'+rg.map(function(r){return '<tr><td class="l"><a href="#reg-'+r.id+'">'+esc(r.name)+'</a></td><td class="c">'+r.year+'</td><td class="l">'+esc(regFinish(r,t.name))+'</td></tr>'}).join('')+'</table>'}
  var HN=honours()[t.name];
  if(HN){h+='<h2 id="ho">Honours</h2>'+honoursTable(HN)}
  var tm=teamMatches(t.name);
  if(tm.length){var kinds={q:'Qualifying and playoff',c:'Confederation cups',r:'Regional tournaments',f:'Friendlies',s:'Friendly series',a:'Annual friendlies',t:'Territorial championships',w:'World Cup'},agg={};tm.forEach(function(m){var k=agg[m.k]||(agg[m.k]={P:0,W:0,L:0,PF:0,PA:0});var me=m.a===t.name,pf=me?m.pa:m.pb,pa=me?m.pb:m.pa;k.P++;k.PF+=pf;k.PA+=pa;if(pf>pa)k.W++;else k.L++});
    var tr=teamRecord(t.name);h+='<h2 id="rc">Records</h2><table class="wt full"><tr><th>Record</th><th>Detail</th></tr><tr><td class="l">Matches on record</td><td class="l">'+tr.n+' ('+tr.r.W+' won, '+tr.r.L+' lost; '+tr.r.PF+' points for, '+tr.r.PA+' against)</td></tr><tr><td class="l">Biggest win</td><td class="l">'+mline(tr.best,t.name)+'</td></tr><tr><td class="l">Biggest defeat</td><td class="l">'+mline(tr.worst,t.name)+'</td></tr><tr><td class="l">Most frequent opponent</td><td class="l">'+(tr.opp?T(tr.opp)+' ('+tr.oppn+' matches)':'–')+'</td></tr><tr><td class="l">Longest winning streak</td><td class="l">'+tr.streak+' matches</td></tr></table><p><small>Results cover the matches recorded in IGAwiki: friendlies, series, regional tournaments and cups from 1998, and World Cup matches from 2002.</small></p>'+rivalTable(t.name);
    h+='<h2 id="mr">Match record</h2><table class="wt full"><tr><th>Competition type</th><th>P</th><th>W</th><th>L</th><th>PF</th><th>PA</th></tr>'+Object.keys(kinds).filter(function(k){return agg[k]}).map(function(k){var a=agg[k];return '<tr><td class="l">'+kinds[k]+'</td><td class="c">'+a.P+'</td><td class="c">'+a.W+'</td><td class="c">'+a.L+'</td><td class="c">'+a.PF+'</td><td class="c">'+a.PA+'</td></tr>'}).join('')+'</table>'}
  var an=ANNT[t.name]||[];
  if(an.length){h+='<h2 id="an">Annual friendly championships</h2><table class="wt full"><tr><th>Championship</th><th>Titles</th><th>Finishes by edition</th></tr>'+an.map(function(a){var pos0=a.editions.map(function(e){return '<span class="nw">'+e.year+': '+ord(e.order.indexOf(t.name)+1)+'</span>'}),pos=pos0.length>10?'<details><summary>'+pos0.length+' editions, latest: '+pos0[pos0.length-1].replace(/<[^>]+>/g,'')+'</summary>'+pos0.join(' \u00b7 ')+'</details>':pos0.join(' \u00b7 '),ti=a.editions.filter(function(e){return e.champ===t.name}).length;return '<tr><td class="l"><a href="#ann-'+a.id+'">'+esc(a.name)+'</a></td><td class="c">'+ti+'</td><td class="l">'+pos+'</td></tr>'}).join('')+'</table>'}
  h+=terTeamSection(t.name);
  var se=SERT[t.name]||[];
  if(se.length){var sw=se.filter(function(r){return (r.a===t.name?r.wa>r.wb:r.wb>r.wa)}).length;h+='<h2 id="se">Friendly series</h2><p>'+esc(t.name)+' has taken part in '+se.length+' series, winning '+sw+' and losing '+(se.length-sw)+'.</p>'+collapse('Show all '+se.length+' series','<table class="wt full"><tr><th>Trophy</th><th>Year</th><th>Opponent</th><th>Result</th></tr>'+se.map(function(r){var me=r.a===t.name,opp=me?r.b:r.a,mw=me?r.wa:r.wb,ow=me?r.wb:r.wa;return '<tr><td class="l"><a href="#series-'+r.id+'">'+esc(r.name)+'</a></td><td class="c">'+r.year+'</td><td class="l">'+T(opp)+'</td><td class="c">'+(mw>ow?'Won ':'Lost ')+mw+'\u2013'+ow+'</td></tr>'}).join('')+'</table>',se.length<=6)}
  if(fr.length){var rc=frRec(t.name);h+='<h2 id="fr">International friendlies</h2><p>'+esc(t.name)+' played '+rc.n+' friendlies between '+fr.reduce(function(m,f){return Math.min(m,+f.d.slice(0,4))},9999)+' and '+fr.reduce(function(m,f){return Math.max(m,+f.d.slice(0,4))},0)+', winning '+rc.W+' and losing '+rc.L+' ('+rc.PF+' points for, '+rc.PA+' against).</p>'+collapse('Show all '+fr.length+' friendlies','<table class="wt full"><tr><th>Date</th><th>Venue</th><th>Opponent</th><th>Result</th><th>Stadium</th></tr>'+fr.slice().sort(function(a,b){return a.d<b.d?-1:1}).map(function(f){var hg2=DX.home[f.home?t.name:f.o];return '<tr><td class="nw">'+fdate(f.d)+'</td><td class="c">'+(f.home?'Home':'Away')+'</td><td class="l">'+T(f.o)+'</td><td class="c nw" style="font-weight:'+(f.pf>f.pa?700:400)+'">'+(f.pf>f.pa?'W ':'L ')+sc(f.pf,f.pa,f.ot)+'</td><td class="l"><small>'+(hg2?esc(hg2.name)+', '+esc(hg2.city):'')+'</small></td></tr>'}).join('')+'</table>',fr.length<=6)}
  if(hg&&hg.grounds)h+=homeGrounds(t.name,hg);
  h+=lgTeamSection(t);
  h+=dmLinks({t:t.name},'Controversies and politics');
  if(DATA.coaches[t.name]){
    var dc2=DET.coaches&&DET.coaches[t.name],cr=dc2?coachRec(t.name,dc2.since):null,capt=DATA.players.filter(function(p){return p.team===t.name&&p.pos==='QB'})[0];
    var sqd=DATA.players.filter(function(p){return p.team===t.name}).sort(function(a,b){return a.num-b.num}),poss=[];sqd.forEach(function(p){if(poss.indexOf(p.pos)<0)poss.push(p.pos)});
    h+='<h2 id="sq">Squad</h2><h3>Coaching staff</h3><table class="wt full"><tr><th>Role</th><th>Name</th><th>Details</th></tr><tr><td class="l">Head coach (2030)</td><td class="l">'+esc(DATA.coaches[t.name])+'</td><td class="l">'+(dc2?'Aged '+dc2.age+'; in charge since '+dc2.since+'; record '+cr[0]+' won, '+cr[1]+' lost':'\u2013')+'</td></tr><tr><td class="l">Captain</td><td class="l">'+PL(capt.id)+'</td><td class="l">'+esc(capt.pos)+', no. '+capt.num+'</td></tr></table>';
    h+='<h3>Key players at the 2030 World Cup</h3><div class="pf"><button class="on" data-p="all">All</button>'+poss.map(function(p){return '<button data-p="'+p+'">'+p+'</button>'}).join('')+'</div><table class="wt full"><tr><th>No.</th><th>Player</th><th>Pos.</th><th>Age</th><th>Points</th><th>TD</th><th>FG</th></tr>'+sqd.map(function(p){return '<tr data-pos="'+p.pos+'"><td class="c">'+p.num+'</td><td class="l">'+PL(p.id)+'</td><td class="c">'+p.pos+'</td><td class="c">'+p.age+'</td><td class="c">'+p.pts+'</td><td class="c">'+p.td+'</td><td class="c">'+p.fg+'</td></tr>'}).join('')+'</table>';
  }
  return h+footer();
}
function viewMembers(){
  var h='<h1 class="t">List of IGA member federations</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>The IGA lists '+nowTeams().length+' federations. Select a confederation to read about it.</p>';
  DATA.corder.forEach(function(c){var m=members(c).slice().sort(function(a,b){return a.name<b.name?-1:1});
    h+='<h2><span class="sw" style="background:'+ccol(c)+'"></span>'+esc(cname(c))+' ('+m.length+')</h2><div class="cols">'+m.map(function(t){return T(t.name)}).join('')+'</div>'});
  return h+footer();
}
var RCOL=['#c0392b','#1f77b4','#2a8a3e','#9467bd','#e08a00','#17a2b8','#8c564b','#6b6f76'];
function ratingChart(names,H,cur){
  var W=760,Hh=H||300,L=44,R=120,Tp=14,B=28,labs=[];for(var q0=1997;q0<=LASTY;q0++)labs.push(q0);var n=labs.length;
  var mn=1e9,mx=-1e9;names.forEach(function(nm){HRF[nm].forEach(function(v){if(v<mn)mn=v;if(v>mx)mx=v})});
  var pad=Math.max(20,(mx-mn)*0.08);mn=Math.floor((mn-pad)/50)*50;mx=Math.ceil((mx+pad)/50)*50;
  function X(i){return L+(W-L-R)*i/(n-1)}function Y(v){return Tp+(Hh-Tp-B)*(1-(v-mn)/(mx-mn))}
  var g='';
  for(var v=mn;v<=mx;v+=50)g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="currentColor" stroke-opacity=".12"/><text x="'+(L-6)+'" y="'+(Y(v)+4)+'" text-anchor="end" font-size="11" fill="currentColor" fill-opacity=".65">'+v+'</text>';
  labs.forEach(function(l,i){if(i%4===0||i===n-1)g+='<text x="'+X(i)+'" y="'+(Hh-8)+'" text-anchor="middle" font-size="11" fill="currentColor" fill-opacity=".65">'+l+'</text>'});
  var ends=names.map(function(nm,k){return {nm:nm,y:Y(HRF[nm][n-1]),c:RCOL[k%RCOL.length],k:k}}).sort(function(a,b){return a.y-b.y});
  for(var q=1;q<ends.length;q++)if(ends[q].y-ends[q-1].y<13)ends[q].y=ends[q-1].y+13;
  names.forEach(function(nm,k){var c=RCOL[k%RCOL.length];
    g+='<polyline fill="none" stroke="'+c+'" stroke-width="'+(nm===cur?3:1.8)+'" points="'+HRF[nm].map(function(v,i){return X(i).toFixed(1)+','+Y(v).toFixed(1)}).join(' ')+'"/>';
  });
  ends.forEach(function(e){g+='<text x="'+(W-R+6)+'" y="'+(e.y+4)+'" font-size="12" fill="'+e.c+'" font-weight="'+(e.nm===cur?700:400)+'">'+esc(e.nm.length>16?e.nm.slice(0,15)+'…':e.nm)+'</text>'});
  return '<svg viewBox="0 0 '+W+' '+Hh+'" style="width:100%;max-width:'+W+'px;height:auto;color:var(--ink)" role="img" aria-label="Rating history">'+g+'</svg>';
}
function viewRanking(y){
  y=y||LASTY;var tm=DATA.teams.filter(function(t){return t.aff<=y&&!(t.gone&&y>=t.gone)&&(!t.born||y>=2039)});
  function val(t,yr){return rat(t.name,yr)}
  var rk={},prk={};
  tm.slice().sort(function(a,b){return val(b,y)-val(a,y)}).forEach(function(t,k){rk[t.name]=k+1});
  tm.slice().sort(function(a,b){return val(b,Math.max(y-1,1997))-val(a,Math.max(y-1,1997))}).forEach(function(t,k){prk[t.name]=k+1});
  var lab=y===2025?'the end of 2025 (the start of 2026)':'the end of '+y;
  var h='<h1 class="t">IGA ranking</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var top=tm.slice().sort(function(a,b){return rk[a.name]-rk[b.name]});
  h+='<p>Rating points of the '+tm.length+' federations that were members at the time, as they stood at '+lab+'. '+(y<=2025?'Ratings before 2026 are reconstructed by replaying every simulated match from 1998, adjusted so that they end at the official ratings of the start of 2026. ':'Ratings are updated after every simulated match from 2026 onwards: friendlies, series, annual championships, regional tournaments, confederation cups, qualifying and World Cups. ')+'The leader is '+T(top[0].name)+' with '+val(top[0],y)+' points, followed by '+T(top[1].name)+' ('+val(top[1],y)+') and '+T(top[2].name)+' ('+val(top[2],y)+').</p>';
  h+='<h2>Top eight over time</h2>'+ratingChart(top.slice(0,8).map(function(t){return t.name}),300);
  h+='<h2>Full table</h2><table class="wt full"><tr><th>Rank</th><th>Move</th><th>Team</th><th>Confederation</th><th>Rating</th><th>Change</th><th>World Cup titles</th></tr>';
  top.forEach(function(t){var d=val(t,y)-val(t,y-1),mv=(prk[t.name]||rk[t.name])-rk[t.name],wt=wcApps(t.name).ti;
    h+='<tr><td class="c">'+rk[t.name]+'</td><td class="c" style="color:'+(mv>0?'#14866d':mv<0?'#d33':'inherit')+'">'+(mv?(mv>0?'\u25b2':'\u25bc')+Math.abs(mv):'\u2013')+'</td><td class="l">'+T(t.name)+'</td><td class="c">'+C(t.cur)+'</td><td class="c">'+val(t,y)+'</td><td class="c" style="color:'+(d>0?'#14866d':d<0?'#d33':'inherit')+'">'+(d>0?'+':'')+d+'</td><td class="c">'+(wt||'\u2013')+'</td></tr>'});
  return h+'</table>'+footer();
}
function wcBox(){
  var f=DATA.ko[DATA.ko.length-1].games[0],ru=f[2]>f[3]?f[1]:f[0],tp=DATA.third,th=tp[2]>tp[3]?tp[0]:tp[1];
  var fg=DATA.games.filter(function(g){return g.stage==='Final'})[0];
  var tot=DATA.games.length,pts=DATA.games.reduce(function(a,g){return a+g.pa+g.pb},0);
  return box('2030 IGA World Cup','',[['Host country',T(DATA.host)],['Dates',fdate(DATA.games[0].date).replace(', 2030','')+' – '+fdate(fg.date)],['Teams',48+' (from 8 confederations)'],['Venues',new Set(DATA.games.map(function(g){return g.venue})).size+' stadiums'],{h:'Final positions'},['Champions',T(DATA.champ)],['Runners-up',T(ru)],['Third place',T(th)],{h:'Tournament statistics'},['Matches played',tot],['Points scored',pts.toLocaleString('en-US')+' ('+(pts/tot).toFixed(1)+' per match)'],['Top scorer',esc(DATA.awards.topPts[0].name)+' ('+esc(DATA.awards.topPts[0].team)+'), '+DATA.awards.topPts[0].pts+' points'],['MVP',esc(DATA.awards.mvp.name)+' ('+esc(DATA.awards.mvp.team)+')']]);
}
function viewWC(){
  var f=DATA.ko[DATA.ko.length-1].games[0],ru=f[2]>f[3]?f[1]:f[0],fg=DATA.games.filter(function(g){return g.stage==='Final'})[0];
  var h='<h1 class="t">2030 IGA World Cup</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>'+wcBox();
  h+='<p>The <b>2030 IGA World Cup</b> was the eighth edition of the IGA World Cup, the international championship of gridiron football, and the first with 48 teams (see the <a href="#iga-wchist">World Cup history</a>). It was held in the '+esc(DATA.host)+' with 48 teams. '+T(DATA.champ)+' won the title, defeating '+T(ru)+' '+sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4])+' in the final at '+esc(fg.venue)+', '+esc(fg.city)+'.</p>';
  h+=toc([['qual','Qualification'],['teams','Qualified teams'],['draw','Format'],['gs','Group stage'],['ko','Knockout stage'],['final','Final'],['aw','Awards']]);
  h+='<h2 id="qual">Qualification</h2><p>'+(DATA.teams.filter(function(t){return t.aff<=2030}).length)+' federations were eligible. The hosts qualified automatically; 46 places were decided in confederation qualifying and 2 more in an intercontinental playoff. <a href="#iga-wc2030-qual">Full qualifying competition</a>.</p>';
  h+='<table class="wt"><tr><th>Confederation</th><th>Places</th><th>Qualified teams</th></tr>'+DATA.order.map(function(c){var q=allQ(c);return '<tr><td class="l">'+C(c)+'</td><td class="c">'+q.length+'</td><td class="l">'+q.map(function(t){return T(t)}).join(', ')+'</td></tr>'}).join('')+'</table>';
  h+='<h3>Intercontinental playoff</h3><table class="wt">'+DATA.playoff.map(function(p){return '<tr><td class="r">'+T(p.a)+'</td><td class="c">'+sc(p.pa,p.pb,p.ot)+'</td><td class="l">'+T(p.b)+'</td></tr>'}).join('')+'</table>';
  h+='<h2 id="draw">Format</h2><p>The 48 teams were drawn into 12 groups of four and played a single round-robin. The top two in each group and the eight best third-placed teams advanced to a 32-team single-elimination knockout stage. A group ranks teams by wins, then point difference, then points scored. A mercy rule caps any lead at about 35 points.</p>';
  h+='<h2 id="gs">Group stage</h2><p>Green rows advanced as top two, yellow rows as one of the eight best third-placed teams. <a href="#iga-wc2030-groups">Read the group pages</a>.</p>';
  h+='<h2 id="ko">Knockout stage</h2>'+bracket(DATA.ko)+'<p>Third place: '+T(DATA.third[0])+' '+sc(DATA.third[2],DATA.third[3])+' '+T(DATA.third[1])+'. <a href="#iga-wc2030-ko">All knockout matches</a>.</p>';
  h+='<h2 id="final">Final</h2>'+matchTable([fg],false);
  var A=DATA.awards;
  h+='<h2 id="aw">Awards</h2><table class="wt"><tr><th>Award</th><th>Winner</th></tr><tr><td class="l">Most valuable player</td><td class="l">'+esc(A.mvp.name)+', '+T(A.mvp.team)+'</td></tr><tr><td class="l">Top scorer</td><td class="l">'+esc(A.topPts[0].name)+', '+T(A.topPts[0].team)+' ('+A.topPts[0].pts+' points)</td></tr><tr><td class="l">Best defensive player</td><td class="l">'+esc(A.defp.name)+', '+T(A.defp.team)+'</td></tr><tr><td class="l">Best offense</td><td class="l">'+T(A.bestOff[0])+' ('+A.bestOff[1]+' points per match)</td></tr><tr><td class="l">Best defense</td><td class="l">'+T(A.bestDef[0])+' ('+A.bestDef[1]+' points allowed per match)</td></tr></table><p><a href="#iga-wc2030-awards">Full awards and statistics</a>.</p>';
  return h+footer();
}
function thirdSet(){var s={};DATA.ko[0].games.forEach(function(g){s[g[0]]=1;s[g[1]]=1});return s}
function viewWCGroups(){
  var adv=thirdSet();
  var h='<h1 class="t">2030 IGA World Cup groups</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Part of the <a href="#iga-wc2030">2030 IGA World Cup</a>. Green: top two. Yellow: advanced as a best third-placed team.</p><div class="grid2">';
  DATA.groups.forEach(function(g){h+=groupBlock(g,function(t,i){return i<2?'adv':(adv[t]?'third':'')})});
  h+='</div><h2>Matches</h2>'+matchTable(DATA.games.filter(function(g){return g.stage==='Group'}),true);
  return h+footer();
}
function viewWCKo(){
  var h='<h1 class="t">2030 IGA World Cup knockout stage</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Part of the <a href="#iga-wc2030">2030 IGA World Cup</a>.</p>'+bracket(DATA.ko);
  h+='<h2>Matches</h2>'+matchTable(DATA.games.filter(function(g){return g.stage!=='Group'}),true);
  return h+footer();
}
function viewWCAwards(){
  var A=DATA.awards;
  var h='<h1 class="t">2030 IGA World Cup awards and statistics</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Points: touchdown 6, kick 1, two-point try 2, field goal 3, safety 2.</p>';
  h+='<h2>Awards</h2><table class="wt"><tr><th>Award</th><th>Player</th><th>Team</th></tr><tr><td class="l">Most valuable player</td><td class="l">'+esc(A.mvp.name)+'</td><td class="l">'+T(A.mvp.team)+'</td></tr><tr><td class="l">Top scorer</td><td class="l">'+esc(A.topPts[0].name)+'</td><td class="l">'+T(A.topPts[0].team)+'</td></tr><tr><td class="l">Best quarterback</td><td class="l">'+esc(A.topQb[0].name)+'</td><td class="l">'+T(A.topQb[0].team)+'</td></tr><tr><td class="l">Best defensive player</td><td class="l">'+esc(A.defp.name)+'</td><td class="l">'+T(A.defp.team)+'</td></tr></table>';
  h+='<h2>All-tournament team</h2><table class="wt"><tr><th>Pos.</th><th>Player</th><th>Team</th></tr>'+A.allt.map(function(x){return '<tr><td class="c">'+x[0]+'</td><td class="l">'+esc(x[1].name)+'</td><td class="l">'+T(x[1].team)+'</td></tr>'}).join('')+'</table>';
  h+='<h2>Top scorers</h2>'+statRows(A.topPts,[['Pts','pts'],['TD','td'],['FG','fg']]);
  h+='<h2>Most touchdowns</h2>'+statRows(A.topTd,[['TD','td'],['Pts','pts']]);
  h+='<h2>Touchdown passes</h2>'+statRows(A.topQb,[['TD passes','ptd']]);
  return h+footer();
}
function viewWCQual(){
  var h='<h1 class="t">2030 IGA World Cup qualification</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Qualification for the <a href="#iga-wc2030">2030 IGA World Cup</a> was run separately in each confederation. The hosts qualified automatically. 46 places were decided in the confederations and the last two in an intercontinental playoff.</p>';
  h+='<table class="wt"><tr><th>Confederation</th><th>Places</th><th>Teams entered</th><th>Groups</th></tr>'+DATA.order.map(function(c){return '<tr><td class="l">'+C(c)+'</td><td class="c">'+allQ(c).length+'</td><td class="c">'+DATA.qual[c].entered+'</td><td class="c">'+DATA.qual[c].groups.length+'</td></tr>'}).join('')+'</table>';
  DATA.order.forEach(function(c){var q=DATA.qual[c];
    h+='<h2>'+esc(c)+'</h2><p>'+esc(cname(c))+'. Qualified: '+allQ(c).map(function(t){return T(t)}).join(', ')+'.</p>';
    if(q.prelim.length)h+='<p><b>Preliminary round:</b> '+q.prelim.map(esc).join('; ')+'.</p>';
    h+='<div class="grid2">'+q.groups.map(function(g){return '<div><h3>Group '+g.name+'</h3>'+standings(g,{adv:function(t){return directQ(c).indexOf(t)>=0?'adv':''}})+results(g.res)+'</div>'}).join('')+'</div>';
  });
  h+='<h2>Intercontinental playoff</h2><table class="wt">'+DATA.playoff.map(function(p){return '<tr><td class="r">'+T(p.a)+'</td><td class="c">'+sc(p.pa,p.pb,p.ot)+'</td><td class="l">'+T(p.b)+'</td></tr>'}).join('')+'</table>';
  return h+footer();
}
function viewCup(c){
  var cu=DATA.cups[c],h='<h1 class="t">'+esc(cu.name)+' 2028</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var f=cu.ko[cu.ko.length-1].games[0];
  h+=box(esc(cu.name)+' 2028','',[['Confederation',C(c)],['Teams',cu.size],['Champions',T(cu.champ)],['Runners-up',T(cu.runner)],['Third place',T(cu.third)],['Final',T(f[0])+' '+sc(f[2],f[3],f[4])+' '+T(f[1])]]);
  h+='<p>The <b>'+esc(cu.name)+' 2028</b> was the seventh continental championship of the '+C(c)+'. '+cu.size+' teams took part. '+T(cu.champ)+' won the title after beating '+T(cu.runner)+' in the final.</p>';
  h+='<h2>Championship history</h2>'+cupHist(c);
  h+=toc([['pi','Play-in'],['gs','Group stage'],['ko','Knockout stage']]);
  var ps=cu.playin.map(function(p){return '<tr><td class="r">'+T(p[0])+'</td><td class="c">'+sc(p[2],p[3],p[4])+'</td><td class="l">'+T(p[1])+'</td></tr>'}).join('');
  h+='<h2 id="pi">Play-in</h2><p>The lowest places in the field were decided in single-match play-ins.</p><table class="wt">'+ps+'</table>';
  var adv={};cu.ko[0].games.forEach(function(g){adv[g[0]]=1;adv[g[1]]=1});
  h+='<h2 id="gs">Group stage</h2><div class="grid2">'+cu.groups.map(function(g){return groupBlock(g,function(t,i){return i<2?'adv':(adv[t]?'third':'')})}).join('')+'</div>';
  h+='<h2 id="ko">Knockout stage</h2>'+bracket(cu.ko)+'<p>Third place: '+T(cu.thirdGame[0])+' '+sc(cu.thirdGame[2],cu.thirdGame[3],cu.thirdGame[4])+' '+T(cu.thirdGame[1])+'.</p>';
  h+=cupAwards('cup2028'+c,2028,cu.groups.reduce(function(x,g){return x.concat(g.res)},[]).concat(cupGames(cu.ko)),cu.champ,cu.runner);
  return h+footer();
}
function PL(id){var p=DATA.players[id];return '<a href="#pl-'+id+'">'+esc(p.name)+'</a>'}
function ML(g,txt){return '<a href="#match-'+g.i+'">'+txt+'</a>'}
function pgPts(gi){var m={};DATA.plays[gi].forEach(function(p){m[p[4]]=(m[p[4]]||0)+p[2]});return m}
function infoYear(){var m={};DATA.teams.forEach(function(t){if(t.confed!=='NONE')m[t.aff]=(m[t.aff]||0)+1});return m}
function viewIGA(){
  var n=nowTeams().length,y=infoYear();
  var h='<h1 class="t">International Gridiron Association</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box('International Gridiron Association','',[['Abbreviation','IGA'],['Type','International sports federation'],['Sport','Gridiron football'],['Founded','1997*'],['Members',n+' federations'],['Confederations','9'],{h:'Competitions'},['Flagship','<a href="#iga-wc2030">IGA World Cup</a>'],['Continental','<a href="#iga-cups">Confederation championships</a>'],['Rankings','<a href="#iga-ranking">IGA ranking</a>'],{h:'Latest champions'},['World Cup 2034',T(EX.next.wc.champ)]]);
  h+='<p>The <b>International Gridiron Association</b> (<b>IGA</b>) is the international governing body of gridiron football. It organises the <a href="#iga-wc2030">IGA World Cup</a>, the eight <a href="#iga-cups">confederation championships</a> and the <a href="#iga-ranking">IGA ranking</a>, and it keeps the <a href="#iga-rules">laws of international play</a>. Its '+n+' member federations are grouped into nine continental confederations. The most recent additions, 16 territories that were previously unassigned, were placed in confederations after the 2030 World Cup.</p>';
  h+='<div class="note">* Founding and affiliation years on IGAwiki are invented placeholders for this fictional encyclopedia.</div>';
  h+=toc([['hist','History'],['org','Organisation'],['mem','Membership'],['comp','Competitions'],['rank','Ranking']]);
  h+='<h2 id="hist">History</h2><table class="wt"><tr><th>Year</th><th>Event</th></tr>'+histRows(y).map(function(r){return '<tr><td class="c" style="white-space:nowrap">'+r[0]+'</td><td class="l">'+r[1]+'</td></tr>'}).join('')+'</table>';
  h+='<h2 id="org">Organisation</h2><p>The IGA has been divided into nine confederations since 2031; there were eight until 2030, when the UAFA split into the UGOA and the EAGU. The 2028 and 2030 competitions were played under the old structure. Each confederation runs its own continental championship and its own World Cup qualifying competition.</p><table class="wt"><tr><th>Confederation</th><th>Name</th><th>Members</th><th>Slots</th></tr>'+DATA.corder.map(function(c){return '<tr><td class="l"><span class="sw" style="background:'+ccol(c)+'"></span>'+C(c)+'</td><td class="l">'+esc(cname(c))+'</td><td class="c">'+members(c).length+'</td><td class="c">'+(DATA.cups[c]?allQ(c).length:'–')+'</td></tr>'}).join('')+'</table>';
  h+='<h2 id="mem">Membership</h2><table class="wt"><tr><th>Year affiliated</th><th>Federations</th></tr>'+Object.keys(y).sort().map(function(k){return '<tr><td class="c">'+k+'</td><td class="c">'+y[k]+'</td></tr>'}).join('')+'</table><p>See the <a href="#iga-members">list of member federations</a>.</p>';
  h+='<h2 id="comp">Competitions</h2><ul><li><a href="#iga-wchist">IGA World Cup</a>: every four years since 2002, with 16 teams at first, then 32, and 48 in <a href="#iga-wc2030">2030</a>.</li><li><a href="#iga-cups">Confederation championships</a>: eight continental cups, scaled to confederation size, every four years since 2004.</li><li><a href="#iga-regional">Regional tournaments</a>: '+EX.regional.length+' cups between neighbouring federations, 2027 and 2028.</li><li><a href="#iga-annual">Annual friendly championships</a>: '+EX.annual.length+' fixed groups of federations that play every year.</li><li><a href="#iga-series">Friendly series</a>: '+EX.series.length+' trophy series between rivals.</li><li><a href="#iga-friendlies">International friendlies</a>: '+EX.friendlies.length+' matches from 2026 to 2030 (earlier friendlies are not recorded).</li></ul>';
  h+='<h2 id="rank">Ranking</h2><p>The <a href="#iga-ranking">IGA ranking</a> is a rating table covering all '+oldTeams().length+' federations, updated after every match since 2026, with year-end tables back to 2026. The leader at the end of '+LASTY+' is '+T(oldTeams().filter(function(t){return !t.gone}).sort(function(a,b){return AFTER34[b.name]-AFTER34[a.name]})[0].name)+'.</p>';
  return h+footer();
}

