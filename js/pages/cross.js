/* ---------------- cross-confederation tournaments ---------------- */
var XC=null;
function koFin(ko,t,champ){
  if(champ===t)return 'Champions';
  var last=-1;ko.forEach(function(r,i){r.games.forEach(function(g){if(g[0]===t||g[1]===t)last=i})});
  if(last<0)return 'Group stage';
  var r=ko[last];return r.round==='Final'?'Runners-up':r.round==='Play-in'?'Play-in':'Lost in the '+r.round.toLowerCase().replace(/s$/,'');
}
function icOf(y){return XC.ic.filter(function(e){return e.year===y})[0]}
function gcOf(y){return XC.gc.filter(function(e){return e.year===y})[0]}
function viewCross(){
  var h='<h1 class="t">Cross-confederation tournaments</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+='<p>Besides the World Cup and the continental championships, the IGA organises tournaments that bring together teams from different confederations. They were introduced in 2005 so that continental champions could meet each other outside the World Cup.</p>';
  h+=toc([['ic','Intercontinental Cup'],['pc','Champions’ cups'],['gc','Global Challenge']]);
  h+='<h2 id="ic">IGA Intercontinental Cup</h2><p>The <b>IGA Intercontinental Cup</b> is played in the year after the confederation championships. The champions of every confederation meet in a single-elimination tournament with one host. When nine confederations took part, in 2033, the two lowest-rated champions played a play-in match.</p>';
  h+='<table class="wt full"><tr><th>Year</th><th>Host</th><th>Champions</th><th>Score</th><th>Runners-up</th></tr>'+XC.ic.map(function(e){var f=e.ko[e.ko.length-1].games[0];return '<tr><td class="c"><a href="#ic-'+e.year+'">'+e.year+'</a></td><td class="l">'+T(e.host)+'</td><td class="l"><b>'+T(e.champ)+'</b></td><td class="c">'+sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4])+'</td><td class="l">'+T(e.runner)+'</td></tr>'}).join('')+'</table>';
  var wins={};XC.ic.forEach(function(e){wins[e.champ]=(wins[e.champ]||0)+1});
  h+='<p>Most titles: '+topOf(wins,3).map(function(t){return T(t)+' ('+wins[t]+')'}).join(', ')+'.</p>';
  h+='<h2 id="pc">Champions’ cups</h2><p>Each year of the Intercontinental Cup, the champions of two neighbouring confederations also play a single match for a named trophy. Eight cups are contested.</p><table class="wt full"><tr><th>Cup</th><th>Confederations</th><th>Editions</th><th>Most wins</th><th>Latest</th></tr>'+XC.pairs.map(function(p){var w={};p.eds.forEach(function(e){var win=e.pa>e.pb?e.a:e.b;w[win]=(w[win]||0)+1});var l=p.eds[p.eds.length-1],lw=l.pa>l.pb?l.a:l.b,tw=topOf(w,1)[0];return '<tr><td class="l"><b><a href="#xc-'+p.id+'">'+esc(p.name)+'</a></b></td><td class="l">'+esc(p.a==='AFR'?'Africa':p.a)+' v '+esc(p.b==='AFR'?'Africa':p.b)+'</td><td class="c">'+p.eds.length+'</td><td class="l">'+T(tw)+' ('+w[tw]+')</td><td class="l">'+T(lw)+' <small>('+l.year+')</small></td></tr>'}).join('')+'</table>';
  h+='<h2 id="gc">IGA Global Challenge</h2><p>The <b>IGA Global Challenge</b> is a 16-team tournament held every four years between World Cups and confederation championships. The sixteen highest-rated teams are invited, with at most three from any one confederation. It has four groups and a knockout stage.</p><table class="wt full"><tr><th>Year</th><th>Host</th><th>Champions</th><th>Score</th><th>Runners-up</th></tr>'+XC.gc.map(function(e){var f=e.ko[e.ko.length-1].games[0];return '<tr><td class="c"><a href="#gc-'+e.year+'">'+e.year+'</a></td><td class="l">'+T(e.host)+'</td><td class="l"><b>'+T(e.champ)+'</b></td><td class="c">'+sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4])+'</td><td class="l">'+T(e.runner)+'</td></tr>'}).join('')+'</table>';
  return h+footer();
}
function viewIC(y){
  var e=icOf(y),f=e.ko[e.ko.length-1].games[0],key='ic'+y;
  var h='<h1 class="t">'+y+' IGA Intercontinental Cup</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box(y+' Intercontinental Cup','',[['Host',T(e.host)],['Teams',e.teams.length],['Champions',T(e.champ)],['Runners-up',T(e.runner)],['Final',T(f[0])+' '+sc(f[2],f[3],f[4])+' '+T(f[1])]]);
  h+='<p>The <b>'+y+' IGA Intercontinental Cup</b> was played in '+T(e.host)+' by the champions of the '+(y-1)+' confederation championships. '+T(e.champ)+' won the title, beating '+T(e.runner)+' '+sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4])+' in the final.</p>';
  h+=toc([['tm','Teams'],['ko','Knockout stage'],['aw','Awards'],['vn','Venues and attendance']]);
  h+='<h2 id="tm">Teams</h2><table class="wt"><tr><th>Team</th><th>Qualified as</th><th>Result</th></tr>'+e.part.map(function(p){return '<tr><td class="l">'+T(p.t)+'</td><td class="l">'+esc(cname(p.c))+' champion</td><td class="l">'+koFin(e.ko,p.t,e.champ)+'</td></tr>'}).join('')+'</table>';
  h+='<h2 id="ko">Knockout stage</h2>'+bracket(e.ko,null,{key:key,off:0});
  h+=cupAwards(key,y,cupGames(e.ko),e.champ,e.runner);
  return h+venueBlock(key)+'<p><a href="#iga-cross">All cross-confederation tournaments</a></p>'+footer();
}
function viewGC(y){
  var e=gcOf(y),f=e.ko[e.ko.length-1].games[0],key='gc'+y,ng=0;
  var h='<h1 class="t">'+y+' IGA Global Challenge</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box(y+' Global Challenge','',[['Host',T(e.host)],['Teams',16],['Champions',T(e.champ)],['Runners-up',T(e.runner)],['Final',T(f[0])+' '+sc(f[2],f[3],f[4])+' '+T(f[1])]]);
  h+='<p>The <b>'+y+' IGA Global Challenge</b> was a 16-team invitational tournament hosted by '+T(e.host)+'. '+T(e.champ)+' won the title, beating '+T(e.runner)+' '+sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4])+' in the final.</p>';
  h+=toc([['gs','Group stage'],['ko','Knockout stage'],['aw','Awards'],['vn','Venues and attendance']]);
  var adv={};e.ko[0].games.forEach(function(g){adv[g[0]]=1;adv[g[1]]=1});
  e.groups.forEach(function(g){ng+=g.res.length});
  h+='<h2 id="gs">Group stage</h2><div class="grid2">'+e.groups.map(function(g){return groupBlock(g,function(t,i){return adv[t]?'adv':''})}).join('')+'</div>';
  h+='<h2 id="ko">Knockout stage</h2>'+bracket(e.ko,null,{key:key,off:ng});
  h+=cupAwards(key,y,e.groups.reduce(function(a,g){return a.concat(g.res)},[]).concat(cupGames(e.ko)),e.champ,e.runner);
  return h+venueBlock(key)+'<p><a href="#iga-cross">All cross-confederation tournaments</a></p>'+footer();
}
function viewPair(id){
  var p=XC.pairs.filter(function(x){return x.id===id})[0],an=p.a==='AFR'?'Africa':p.a,bn=p.b==='AFR'?'Africa':p.b,w={};
  p.eds.forEach(function(e){var win=e.pa>e.pb?e.a:e.b;w[win]=(w[win]||0)+1});
  var ca=0,cb=0;p.eds.forEach(function(e){if(e.pa>e.pb)ca++;else cb++});
  var h='<h1 class="t">'+esc(p.name)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var tw=topOf(w,1)[0];
  h+=box(esc(p.name),'',[['Confederations',esc(an)+' and '+esc(bn)],['Format','Single match between continental champions'],['First held',p.eds[0].year],['Editions',p.eds.length],['Most wins',T(tw)+' ('+w[tw]+')'],['Latest winner',T(p.eds[p.eds.length-1].pa>p.eds[p.eds.length-1].pb?p.eds[p.eds.length-1].a:p.eds[p.eds.length-1].b)]]);
  h+='<p>The <b>'+esc(p.name)+'</b> is a single-match trophy between the reigning champions of the '+esc(an)+' and '+esc(bn)+' championships. It has been played '+p.eds.length+' times since '+p.eds[0].year+'.</p>';
  h+='<h2>Results</h2><table class="wt full"><tr><th>Year</th><th>Date</th><th>Home</th><th>Score</th><th>Away</th></tr>'+p.eds.map(function(e){var wa=e.pa>e.pb;return '<tr><td class="c">'+e.year+'</td><td>'+fdate(e.date)+'</td><td class="r"'+(wa?' style="font-weight:700"':'')+'>'+T(e.a)+' <small>('+esc(e.ca)+')</small></td><td class="c">'+sc(e.pa,e.pb,e.ot)+'</td><td class="l"'+(wa?'':' style="font-weight:700"')+'>'+T(e.b)+' <small>('+esc(e.cb)+')</small></td></tr>'}).join('')+'</table>';
  return h+'<p><a href="#iga-cross">All cross-confederation tournaments</a></p>'+footer();
}
function crossSection(name){
  var R=[];
  XC.ic.forEach(function(e){if(e.teams.indexOf(name)>=0){var pt=e.part.filter(function(p){return p.t===name})[0];R.push(['<a href="#ic-'+e.year+'">'+e.year+' Intercontinental Cup</a>',esc(cname(pt.c))+' champion',koFin(e.ko,name,e.champ)])}});
  XC.gc.forEach(function(e){if(e.teams.indexOf(name)>=0)R.push(['<a href="#gc-'+e.year+'">'+e.year+' Global Challenge</a>','Invited',koFin(e.ko,name,e.champ)])});
  XC.pairs.forEach(function(p){p.eds.forEach(function(e){if(e.a===name||e.b===name){var w=e.pa>e.pb?e.a:e.b;R.push(['<a href="#xc-'+p.id+'">'+esc(p.name)+' '+e.year+'</a>',esc(e.a===name?e.cb:e.ca)+' champion opposed',w===name?'Won '+(e.a===name?sc(e.pa,e.pb,e.ot):sc(e.pb,e.pa,e.ot)):'Lost '+(e.a===name?sc(e.pa,e.pb,e.ot):sc(e.pb,e.pa,e.ot))])}})});
  if(!R.length)return '';
  R.sort(function(a,b){return (a[0].match(/\d{4}/)[0])-(b[0].match(/\d{4}/)[0])});
  var t=R.filter(function(r){return r[2]==='Champions'||/^Won/.test(r[2])}).length;
  return collapse('Cross-confederation tournaments ('+R.length+' entries'+(t?', '+t+' won':'')+')','<table class="wt full"><tr><th>Tournament</th><th>Entry</th><th>Result</th></tr>'+R.map(function(r){return '<tr><td class="l">'+r[0]+'</td><td class="l">'+r[1]+'</td><td class="l">'+r[2]+'</td></tr>'}).join('')+'</table>',false);
}
