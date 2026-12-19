/* ---------------- territorial championships: a nation and its territories (data/territorial.json, tools/territorial.py) ---------------- */
var TER=[],TERT={};
var TERTXT={
  1:{nation:'the United Kingdom',trophy:'Union Trophy',bg:'The Union Cup was set up in 2001 by the four home federations of '+'England, Scotland, Wales and Northern Ireland together with the federations of the Crown Dependencies and the British Overseas Territories. The four home nations had played each other in friendlies since the IGA was founded, and the smaller federations had asked for regular matches against stronger opposition. The first edition was held in England, and the hosting has rotated since then between the home nations and the larger territories.',
     fmt:'The territories play a preliminary round in four groups, seeded by rating. The four group winners meet the four home nations in the quarter-finals, followed by the semi-finals and a final. All matches are played in the host country.',
     split:'Saint Helena, Ascension and Tristan da Cunha entered as one federation until 2038; Saint Helena, Ascension Island and Tristan da Cunha have entered separately since 2039.'},
  2:{nation:'France',trophy:'Coupe des Outre-mer',bg:'The Coupe des Outre-mer was created in 2001 by the French federation and the federations of the overseas departments and collectivities. It gives the overseas federations, which are spread over four confederations, a regular competitive meeting with France. Editions alternate between metropolitan France and the overseas regions.',
     fmt:'The twelve overseas federations play three groups of four, seeded by rating. The three group winners join France in the semi-finals; France meets the winner drawn first. All matches are played in the host region.'},
  3:{nation:'the United States',trophy:'Stars and Stripes Cup',bg:'The Stars and Stripes Cup was first held in 2003 between the United States and the federations of the five inhabited US territories. Puerto Rico, the strongest of the territories and later the host of the 2010 World Cup, pushed for the competition, and the cup is now one of the best attended events in the Caribbean and the Pacific.',
     fmt:'A single round-robin among the six teams, held in one host country, is followed by a final between the top two.'},
  4:{nation:'the Kingdom of the Netherlands',trophy:'Kingdom Cup',bg:'The Kingdom Cup (Dutch: Koninkrijksbeker) has been played since 2001 between the Netherlands and the Caribbean members of the Kingdom of the Netherlands. The tournament rotates between the European Netherlands and the islands.',
     fmt:'A single round-robin among all entrants, held in one host country, is followed by a final between the top two.',
     split:'The Caribbean Netherlands entered as one federation until 2038; Bonaire, Sint Eustatius and Saba have entered separately since 2039, which raised the field from five to seven.'},
  5:{nation:'the Danish Realm',trophy:'Rigsfællesskabspokalen',bg:'The Danish Realm Cup (Danish: Rigsfællesskabspokalen) is played between Denmark, the Faroe Islands and Greenland. It began in 1999 and is the oldest of the territorial championships. The Faroe Islands and Greenland moved from the NAGC to the AGU, partly to play Denmark and their neighbours more often.',
     fmt:'A double round-robin, home and away, with each team hosting two matches. The team at the top of the table wins the cup; there is no final.'},
  6:{nation:'the Realm of New Zealand',trophy:'Realm Cup',bg:'The New Zealand Realm Cup has been played since 2001 between New Zealand and the Cook Islands, Niue and Tokelau, the other parts of the Realm of New Zealand. It is the smallest tournament on the MGC calendar by attendance, but it is followed closely in the islands.',
     fmt:'A single round-robin, held in one host country, is followed by a final between the top two.'},
  7:{nation:'Australia',trophy:'Territories Shield',bg:'The Australian Territories Shield has been played since 2005 between Australia and the federations of the Cocos (Keeling) Islands and of Heard Island and McDonald Islands, the two Australian external territories that are IGA members.',
     fmt:'A double round-robin, home and away. The team at the top of the table wins the shield; there is no final.'},
  8:{nation:'China',trophy:'Interport Cup',bg:'The Interport Cup has been played since 1999 between China and the federations of the two special administrative regions, Hong Kong and Macau. The name comes from the interport matches that Hong Kong and Macau sides have played against each other since the early twentieth century.',
     fmt:'A double round-robin, home and away. The team at the top of the table wins the cup; there is no final.'}
};
function terNum(n){return n<=10?['zero','one','two','three','four','five','six','seven','eight','nine','ten'][n]:n.toLocaleString('en-US')}
function terCap(x){return x.charAt(0).toUpperCase()+x.slice(1)}
function terThe(n){return /Islands$|Lands$|^Netherlands$|^United States$/.test(n)?'the ':''}
function terAnd(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]}
function terTimes(n){return n===1?'once':n===2?'twice':n+' times'}
function terInit(d){
  TER=(d&&d.comps)||[];
  TER.forEach(function(c){c.editions.forEach(function(e,i){e.n=i+1;e.teams.forEach(function(t){(TERT[t]=TERT[t]||[]).push([c,e])})})});
}
function terById(id){return TER.filter(function(c){return c.id===id})[0]}
function terEdOf(c,y){return c.editions.filter(function(e){return e.year===y})[0]}
function terKey(c,e){return 'ter'+c.id+'_'+e.year}
function terRows(e){var o=[];e.groups.forEach(function(g){o=o.concat(g.res)});e.ko.forEach(function(k){o=o.concat(k.games)});return o}
/* every match into ALLM; these matches are not rated (nr), see buildAll() */
function terPush(){
  TER.forEach(function(c){c.editions.forEach(function(e){terRows(e).forEach(function(r){ALLM.push({d:r[5],comp:c.name+' '+e.year,link:'ter-'+c.id+'-'+e.year,a:r[0],b:r[1],pa:r[2],pb:r[3],ot:!!r[4],k:'t',pre:r[5]<'2026-01-01',nr:true})})})});
}
function terSpec(key){
  var m=key.match(/^ter(\d+)_(\d{4})$/);if(!m)return null;var c=terById(+m[1]),e=c&&terEdOf(c,+m[2]);if(!e)return null;
  var G=[];e.groups.forEach(function(g){g.res.forEach(function(r){G.push({st:g.name==='League'?'League':'Group '+g.name,r:r})})});
  e.ko.forEach(function(k){k.games.forEach(function(r){G.push({st:k.round,r:r})})});
  return {G:G,title:e.year+' '+c.name,link:'ter-'+c.id+'-'+e.year};
}
function terFinish(c,e,t){
  if(e.champ===t)return 'Champions';if(e.runner===t)return 'Runners-up';
  for(var i=e.ko.length-1;i>=0;i--){if(e.ko[i].games.some(function(g){return g[0]===t||g[1]===t}))return e.ko[i].round}
  var g=e.groups.filter(function(x){return x.teams.indexOf(t)>=0})[0];if(!g)return '';
  var p=g.order.indexOf(t)+1;return g.name==='League'?ord(p)+' place':'Group stage ('+ord(p)+')';
}
var TERRANK={'Champions':0,'Runners-up':1,'Semi-finals':2,'Quarter-finals':3};
function terFinRank(f){if(f in TERRANK)return TERRANK[f];var m=f.match(/(\d+)/);return (/^Group/.test(f)?20:4)+(m?+m[1]:9)}
function terTeams(c){var s={};c.editions.forEach(function(e){e.teams.forEach(function(t){s[t]=1})});return Object.keys(s)}
function terTop(c){return c.top}
function terIsTop(c,t){return c.top.indexOf(t)>=0}
function terStats(c){
  var S={};terTeams(c).forEach(function(t){S[t]={t:t,ap:0,T:0,R:0,P:0,W:0,L:0,PF:0,PA:0,best:null,ty:[]}});
  c.editions.forEach(function(e){e.teams.forEach(function(t){var s=S[t],f=terFinish(c,e,t);s.ap++;if(e.champ===t){s.T++;s.ty.push(e.year)}if(e.runner===t)s.R++;if(s.best===null||terFinRank(f)<terFinRank(s.best.f))s.best={f:f,y:[e.year]};else if(terFinRank(f)===terFinRank(s.best.f))s.best.y.push(e.year)});
    terRows(e).forEach(function(r){[[r[0],r[2],r[3]],[r[1],r[3],r[2]]].forEach(function(x){var s=S[x[0]];s.P++;s.PF+=x[1];s.PA+=x[2];if(x[1]>x[2])s.W++;else s.L++})})});
  return Object.keys(S).map(function(k){return S[k]}).sort(function(a,b){return b.T-a.T||b.R-a.R||terFinRank(a.best.f)-terFinRank(b.best.f)||b.W-a.W});
}
function terDates(e){var r=terRows(e),d=r.map(function(x){return x[5]}).sort();return [d[0],d[d.length-1]]}
function terDateRange(e){var d=terDates(e),a=fdate(d[0]),b=fdate(d[1]);if(d[0]===d[1])return a;if(d[0].slice(0,7)===d[1].slice(0,7))return a.replace(/, \d{4}$/,'')+'\u2013'+d[1].slice(8,10).replace(/^0/,'')+', '+d[1].slice(0,4);return a.replace(/, \d{4}$/,'')+' \u2013 '+b}
function terFinal(e){var k=e.ko.filter(function(x){return x.round==='Final'})[0];return k?k.games[0]:null}
function terUpsets(c){return c.editions.filter(function(e){var top=e.teams.filter(function(t){return terIsTop(c,t)});return c.top.length===1&&e.champ!==c.top[0]})}
function terRecords(c){
  var big=null,hi=null,up=[];
  c.editions.forEach(function(e){terRows(e).forEach(function(r){var m=Math.abs(r[2]-r[3]),s=r[2]+r[3];if(!big||m>big.m)big={m:m,r:r,e:e};if(!hi||s>hi.s)hi={s:s,r:r,e:e};
    if(c.top.length===1){var w=r[2]>r[3]?r[0]:r[1],l=r[2]>r[3]?r[1]:r[0];if(l===c.top[0])up.push({r:r,e:e,w:w})}})});
  return {big:big,hi:hi,up:up};
}
function terMatchLink(c,e,r,txt){var rows=terRows(e),i=rows.indexOf(r);return i<0?txt:'<a href="#gm-'+terKey(c,e)+'-'+i+'">'+txt+'</a>'}
function terScoreW(c,e,r){var w=r[2]>r[3];return (w?T(r[0]):T(r[1]))+' '+terMatchLink(c,e,r,sc(Math.max(r[2],r[3]),Math.min(r[2],r[3]),r[4]))+' '+(w?T(r[1]):T(r[0]))}
/* index */
function viewTerIndex(){
  var ne=0,nm=0;TER.forEach(function(c){ne+=c.editions.length;c.editions.forEach(function(e){nm+=terRows(e).length})});
  var h='<h1 class="t">Territorial championships</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+='<p>The <b>territorial championships</b> are IGA-sanctioned tournaments between a sovereign state and the federations of its dependent territories, autonomous regions and associated states. '+terCap(terNum(TER.length))+' championships have been held, with '+ne+' editions and '+nm.toLocaleString('en-US')+' matches between 1999 and '+(LASTY-1)+'. Most are played every two years, in odd-numbered years, so that they do not clash with the World Cup and the confederation championships.</p>';
  h+='<p>Because the strength of the teams varies so widely, matches in territorial championships do not count towards the <a href="#iga-ranking">IGA ranking</a>. The results are still official and are included in each team\u2019s record and in head-to-head tables. The mercy rule applies: once a team leads by 35 points, the clock runs without stopping.</p>';
  h+='<h2>Championships</h2><div class="scroll"><table class="wt full"><tr><th>Championship</th><th>Nation</th><th>First</th><th>Editions</th><th>Teams</th><th>Most titles</th><th>Latest champions</th></tr>'+TER.map(function(c){var st=terStats(c),last=c.editions[c.editions.length-1],par=c.parent==='United Kingdom'?'United Kingdom':T(c.parent);
    return '<tr><td class="l"><a href="#ter-'+c.id+'"><b>'+esc(c.name)+'</b></a></td><td class="l">'+par+'</td><td class="c">'+c.editions[0].year+'</td><td class="c">'+c.editions.length+'</td><td class="c">'+last.teams.length+'</td><td class="l">'+T(st[0].t)+' ('+st[0].T+')</td><td class="l">'+T(last.champ)+' <small>(<a href="#ter-'+c.id+'-'+last.year+'">'+last.year+'</a>)</small></td></tr>'}).join('')+'</table></div>';
  var up=[];TER.forEach(function(c){terUpsets(c).forEach(function(e){up.push([c,e])})});up.sort(function(a,b){return a[1].year-b[1].year});
  h+='<h2>Titles won by territories</h2><p>In the championships with a single parent nation, the parent nation has lost the title '+terNum(up.length)+' times:</p><ul>'+up.map(function(x){var c=x[0],e=x[1],f=terFinal(e);return '<li><a href="#ter-'+c.id+'-'+e.year+'">'+e.year+' '+esc(c.name)+'</a>: '+terThe(e.champ)+T(e.champ)+(f?' beat '+terThe(e.runner)+T(e.runner)+' '+terMatchLink(c,e,f,sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4]))+' in the final':' topped the table ahead of '+terThe(e.runner)+T(e.runner))+'.</li>'}).join('')+'</ul>';
  h+='<h2>Champions by year</h2><div class="scroll"><table class="wt full"><tr><th>Year</th>'+TER.map(function(c){return '<th><a href="#ter-'+c.id+'">'+esc(c.name)+'</a></th>'}).join('')+'</tr>';
  for(var y=1999;y<=LASTY-1;y+=2){h+='<tr><td class="c">'+y+'</td>'+TER.map(function(c){var e=terEdOf(c,y);return '<td class="l">'+(e?'<a href="#ter-'+c.id+'-'+y+'">'+esc(e.champ)+'</a>':'\u2013')+'</td>'}).join('')+'</tr>'}
  h+='</table></div>';
  return h+footer();
}
/* one championship */
function viewTer(id){
  var c=terById(id),X=TERTXT[id]||{},st=terStats(c),E=c.editions,last=E[E.length-1],first=E[0],rec=terRecords(c),up=terUpsets(c);
  var h='<h1 class="t">'+esc(c.name)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var conf={};terTeams(c).forEach(function(t){if(TEAM[t])conf[TEAM[t].cur]=1});
  h+=box(esc(c.name),'',[['Organiser','IGA and the '+(c.parent==='United Kingdom'?'four home federations':({'United States':'US',Netherlands:'Dutch',Denmark:'Danish',Australia:'Australian',China:'Chinese',France:'French'}[c.parent]||esc(c.parent))+' federation')],['Founded',first.year],['Region',Object.keys(conf).sort().map(function(x){return C(x)}).join(', ')],['Number of teams',last.teams.length+(first.teams.length!==last.teams.length?' (from '+first.teams.length+' in '+first.year+')':'')],['Frequency','Every two years'],['Format',c.fmt==='double'?'Double round-robin':c.fmt==='rrfinal'?'Round-robin and final':c.fmt==='groups3'?'Groups and knockout':'Preliminary groups and knockout'],['Current champions',T(last.champ)+' ('+last.year+')'],['Most successful',T(st[0].t)+' ('+st[0].T+' titles)'],['Trophy',esc(X.trophy||c.name)]]);
  var par=c.parent==='United Kingdom'?'the United Kingdom':T(c.parent);
  h+='<p>The <b>'+esc(c.name)+'</b> is a gridiron championship between '+(c.parent==='United Kingdom'?'the four home nations of the United Kingdom ('+c.top.map(function(t){return T(t)}).join(', ')+') and the federations of the Crown Dependencies and British Overseas Territories':terThe(c.parent)+T(c.parent)+' and the federations of '+esc(X.nation==='the Realm of New Zealand'?'the other parts of the Realm of New Zealand':X.nation==='China'?'its special administrative regions':X.nation==='the Danish Realm'?'the other parts of the Danish Realm':X.nation==='the Kingdom of the Netherlands'?'the Caribbean parts of the Kingdom':'its territories'))+'. It has been held every two years since '+first.year+', with '+E.length+' editions up to '+last.year+'. '+terCap(terThe(st[0].t))+T(st[0].t)+' '+(st[0].T===E.length?'have won every edition':'have won the most titles, '+st[0].T+' of '+E.length)+'.';
  var others=st.filter(function(s){return s.T&&s!==st[0]});
  if(others.length)h+=' '+(others.length===1?'The only other champions are ':'The other champions are ')+terAnd(others.map(function(s){return T(s.t)+' ('+terAnd(s.ty.map(String))+')'}))+'.';
  h+='</p>';
  h+=toc([['bg','History'],['fo','Format'],['re','Results'],['pt','Performance by team'],['rc','Records'],['ed','Editions']]);
  h+='<h2 id="bg">History</h2><p>'+esc(X.bg||'')+'</p>';
  if(up.length){var u0=up[0],f0=terFinal(u0),seen={},rest=[];
    h+='<p>The first title for a team other than '+terThe(c.top[0])+T(c.top[0])+' came in '+u0.year+', when '+terThe(u0.champ)+T(u0.champ)+(f0?' beat '+terThe(u0.runner)+T(u0.runner)+' '+terMatchLink(c,u0,f0,sc(Math.max(f0[2],f0[3]),Math.min(f0[2],f0[3]),f0[4]))+' in the final':' finished top of the table')+(u0.host?(u0.host===u0.champ?' on home soil':' in '+terThe(u0.host)+TL(u0.host)):'')+'.';
    seen[u0.champ]=1;up.slice(1).forEach(function(e){var f=terFinal(e);rest.push(terCap(terThe(e.champ))+T(e.champ)+(seen[e.champ]?' won again in ':' won the title in ')+e.year+(f?', beating '+terThe(e.runner)+T(e.runner)+' '+terMatchLink(c,e,f,sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4]))+' in the final':', finishing ahead of '+terThe(e.runner)+T(e.runner))+'.');seen[e.champ]=1});
    h+=(rest.length?' '+rest.join(' '):'')+'</p>'}
  else if(c.top.length===1&&rec.up.length)h+='<p>'+terCap(terThe(c.top[0]))+T(c.top[0])+' have never lost the title, but they have been beaten '+rec.up.length+' time'+(rec.up.length>1?'s':'')+': '+rec.up.slice(0,4).map(function(u){var r=u.r;return terThe(u.w)+T(u.w)+' won '+terMatchLink(c,u.e,r,sc(Math.max(r[2],r[3]),Math.min(r[2],r[3]),r[4]))+' in '+u.e.year}).join('; ')+(rec.up.length>4?' and '+(rec.up.length-4)+' more':'')+'.</p>';
  if(c.top.length>1){var tc={};c.top.forEach(function(t){tc[t]=0});E.forEach(function(e){if(e.champ in tc)tc[e.champ]++});h+='<p>The title has always gone to one of the home nations: '+c.top.map(function(t){return T(t)+' '+tc[t]}).join(', ')+'. The best run by a territory is '+(function(){var b=st.filter(function(s){return !terIsTop(c,s.t)})[0];return terThe(b.t)+T(b.t)+', who '+(b.best.f==='Runners-up'?'finished as runners-up':'reached the '+esc(b.best.f.toLowerCase()))+' in '+terAnd(b.best.y.map(String))})()+'.</p>'}
  if(X.split)h+='<p>'+esc(X.split)+'</p>';
  h+='<h2 id="fo">Format</h2><p>'+esc(X.fmt||'')+' Matches count as official internationals but not for the IGA ranking.</p>';
  var hasF=E.some(function(e){return terFinal(e)});
  h+='<h2 id="re">Results</h2><div class="scroll"><table class="wt full"><tr><th>Year</th><th>Host</th><th>Champions</th><th>'+(hasF?'Final':'Record')+'</th><th>Runners-up</th><th>Teams</th></tr>'+E.map(function(e){var f=terFinal(e),g=e.groups[0];
    return '<tr><td class="c"><a href="#ter-'+c.id+'-'+e.year+'">'+e.year+'</a></td><td class="l">'+(e.host?T(e.host):'Home and away')+'</td><td class="l"><b>'+T(e.champ)+'</b></td><td class="c">'+(f?terMatchLink(c,e,f,sc(f[0]===e.champ?f[2]:f[3],f[0]===e.champ?f[3]:f[2],f[4])):g.S[e.champ].W+'\u2013'+g.S[e.champ].L)+'</td><td class="l">'+T(e.runner)+'</td><td class="c">'+e.teams.length+'</td></tr>'}).join('')+'</table></div>';
  h+='<h2 id="pt">Performance by team</h2><div class="scroll"><table class="wt full"><tr><th>Team</th><th>Apps</th><th>Titles</th><th>Runners-up</th><th>Best finish</th><th>W</th><th>L</th><th>PF</th><th>PA</th></tr>'+st.map(function(s){return '<tr><td class="l">'+T(s.t)+'</td><td class="c">'+s.ap+'</td><td class="c">'+s.T+'</td><td class="c">'+s.R+'</td><td class="l">'+esc(s.best.f)+' <small>('+(s.best.y.length>3?s.best.y.length+' times':s.best.y.join(', '))+')</small></td><td class="c">'+s.W+'</td><td class="c">'+s.L+'</td><td class="c">'+s.PF+'</td><td class="c">'+s.PA+'</td></tr>'}).join('')+'</table></div>';
  h+='<h2 id="rc">Records</h2><table class="wt full"><tr><th>Record</th><th>Detail</th></tr><tr><td class="l">Biggest win</td><td class="l">'+terScoreW(c,rec.big.e,rec.big.r)+' ('+rec.big.e.year+')</td></tr><tr><td class="l">Highest-scoring match</td><td class="l">'+T(rec.hi.r[0])+' '+terMatchLink(c,rec.hi.e,rec.hi.r,sc(rec.hi.r[2],rec.hi.r[3],rec.hi.r[4]))+' '+T(rec.hi.r[1])+' ('+rec.hi.s+' points, '+rec.hi.e.year+')</td></tr>'+(c.top.length===1?'<tr><td class="l">Defeats for '+esc(c.top[0])+'</td><td class="l">'+rec.up.length+(rec.up.length?' ('+rec.up.map(function(u){return esc(u.w)+' '+u.e.year}).join(', ')+')':'')+'</td></tr>':'')+'<tr><td class="l">Most titles</td><td class="l">'+T(st[0].t)+' ('+st[0].T+')</td></tr><tr><td class="l">Most appearances</td><td class="l">'+st.filter(function(s){return s.ap===E.length}).length+' teams have played every edition</td></tr></table>';
  h+='<h2 id="ed">Editions</h2><p>'+E.map(function(e){return '<a href="#ter-'+c.id+'-'+e.year+'">'+e.year+'</a>'}).join(' \u00b7 ')+'</p>';
  return h+'<p><a href="#iga-territorial">All territorial championships</a></p>'+footer();
}
/* one edition */
function viewTerEd(id,y){
  var c=terById(id),e=terEdOf(c,y),X=TERTXT[id]||{},key=terKey(c,e),f=terFinal(e),rows=terRows(e),pts=0,top=e.teams[0];
  rows.forEach(function(r){pts+=r[2]+r[3]});
  var ttl=y+' '+c.name,h='<h1 class="t">'+esc(ttl)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var prevT=c.editions.filter(function(x){return x.year<y&&x.champ===e.champ}).length;
  h+=box(esc(ttl),'',[['Host',e.host?T(e.host):'Home and away'],['Dates',terDateRange(e)],['Teams',e.teams.length],{h:'Final positions'},['Champions',T(e.champ)+' <small>('+ord(prevT+1)+' title)</small>'],['Runners-up',T(e.runner)],{h:'Tournament statistics'},['Matches played',rows.length],['Points scored',pts+' ('+(pts/rows.length).toFixed(1)+' per match)']]);
  h+='<p>The <b>'+esc(ttl)+'</b> was the '+ord(e.n)+' edition of the <a href="#ter-'+c.id+'">'+esc(c.name)+'</a>, the championship between '+(c.parent==='United Kingdom'?'the home nations of the United Kingdom and the British territories':terThe(c.parent)+T(c.parent)+' and '+(id===8?'its special administrative regions':'its territories'))+'. '+(e.host?'It was held in '+terThe(e.host)+TL(e.host)+' from '+fdate(terDates(e)[0])+' to '+fdate(terDates(e)[1])+'. ':'It was played home and away between '+fdate(terDates(e)[0])+' and '+fdate(terDates(e)[1])+'. ');
  h+=terCap(terNum(e.teams.length))+' teams took part. ';
  if(f)h+=terCap(terThe(e.champ))+T(e.champ)+' won '+(prevT?'their '+ord(prevT+1)+' title':'the title for the first time')+', beating '+terThe(e.runner)+T(e.runner)+' '+terMatchLink(c,e,f,sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4]))+' in the final.';
  else{var g0=e.groups[0];h+=terCap(terThe(e.champ))+T(e.champ)+' won '+(prevT?'their '+ord(prevT+1)+' title':'the title for the first time')+' with a '+g0.S[e.champ].W+'\u2013'+g0.S[e.champ].L+' record, ahead of '+terThe(e.runner)+T(e.runner)+'.'}
  if(c.top.length===1&&e.champ!==c.top[0])h+=' It was the '+(c.editions.filter(function(x){return x.year<=y&&x.champ!==c.top[0]}).length===1?'first':ord(c.editions.filter(function(x){return x.year<=y&&x.champ!==c.top[0]}).length))+' time that '+terThe(c.top[0])+T(c.top[0])+' did not win the championship.';
  h+='</p>';
  var sec=[['te','Teams'],['gs',e.groups.length===1?'League':'Group stage']];if(e.ko.length)sec.push(['ko',e.ko.length===1?'Final':'Knockout stage']);sec.push(['vn','Venues and attendance']);
  h+=toc(sec);
  h+='<h2 id="te">Teams</h2><div class="scroll"><table class="wt full"><tr><th>Team</th><th>Confederation</th><th>Finish</th></tr>'+e.teams.slice().sort(function(a,b){return terFinRank(terFinish(c,e,a))-terFinRank(terFinish(c,e,b))}).map(function(t){return '<tr><td class="l">'+T(t)+(terIsTop(c,t)&&c.fmt!=='double'&&c.fmt!=='rrfinal'?' <small>(seeded)</small>':'')+'</td><td class="l">'+(TEAM[t]?C(TEAM[t].cur):'')+'</td><td class="l">'+esc(terFinish(c,e,t))+'</td></tr>'}).join('')+'</table></div>';
  var off=0,adv={};if(e.ko.length)e.ko[0].games.forEach(function(g){adv[g[0]]=1;adv[g[1]]=1});
  h+='<h2 id="gs">'+(e.groups.length===1?'League':'Group stage')+'</h2>';
  if(e.groups.length>1)h+='<p>The group winners advanced to the '+esc(e.ko[0].round.toLowerCase())+'.</p>';
  h+='<div class="grid2">'+e.groups.map(function(g){var o=off;off+=g.res.length;
    return '<div><h3>'+(g.name==='League'?'Table':'Group '+g.name)+'</h3>'+standings(g,{adv:function(t,i){return (e.ko.length?adv[t]:i===0)?'adv':''}})+results(g.res,{key:key,off:o})+'</div>'}).join('')+'</div>';
  if(e.ko.length)h+='<h2 id="ko">'+(e.ko.length===1?'Final':'Knockout stage')+'</h2>'+bracket(e.ko,null,{key:key,off:off});
  h+=venueBlock(key);
  return h+'<p><a href="#ter-'+c.id+'">'+esc(c.name)+'</a> \u00b7 <a href="#iga-territorial">All territorial championships</a></p>'+footer();
}
/* team pages */
function terTeamSection(t){
  var L=TERT[t]||[];if(!L.length)return '';
  var by={},ord_=[];L.forEach(function(x){var c=x[0];if(!by[c.id]){by[c.id]={c:c,e:[]};ord_.push(c.id)}by[c.id].e.push(x[1])});
  return '<h2 id="tc">Territorial championships</h2>'+ord_.map(function(id){var c=by[id].c,E=by[id].e,ti=E.filter(function(e){return e.champ===t}).length,ru=E.filter(function(e){return e.runner===t}).length,best=null;
    E.forEach(function(e){var f=terFinish(c,e,t);if(!best||terFinRank(f)<terFinRank(best))best=f});
    var pos0=E.map(function(e){return '<span class="nw"><a href="#ter-'+c.id+'-'+e.year+'">'+e.year+'</a>: '+esc(terFinish(c,e,t))+'</span>'}),pos=pos0.length>8?collapse('Show all '+pos0.length+' editions',pos0.join(' \u00b7 '),false):'<p>'+pos0.join(' \u00b7 ')+'</p>';
    return '<p>'+esc(t)+' has played in '+E.length+' edition'+(E.length>1?'s':'')+' of the <a href="#ter-'+c.id+'">'+esc(c.name)+'</a>'+(ti?', winning the title '+terTimes(ti)+(ru?' and finishing runners-up '+terTimes(ru):''):ru?', finishing runners-up '+terTimes(ru):'; its best finish is '+esc(best.toLowerCase()))+'.</p>'+pos}).join('');
}
function terYear(y){
  var L=TER.map(function(c){var e=terEdOf(c,y);return e?[c,e]:null}).filter(Boolean);if(!L.length)return '';
  return '<li><a href="#iga-territorial">Territorial championships</a>: '+L.map(function(x){return '<a href="#ter-'+x[0].id+'-'+y+'">'+esc(x[0].name)+'</a> ('+T(x[1].champ)+')'}).join(', ')+'.</li>';
}
function terRoute(hsh){
  var m;
  if(hsh==='iga-territorial')return viewTerIndex();
  if((m=hsh.match(/^ter-(\d+)$/))&&terById(+m[1]))return viewTer(+m[1]);
  if((m=hsh.match(/^ter-(\d+)-(\d{4})$/))&&terById(+m[1])&&terEdOf(terById(+m[1]),+m[2]))return viewTerEd(+m[1],+m[2]);
  return '';
}
function terSearch(v,pages){
  if('territorial championships'.indexOf(v)>=0||'territories'.indexOf(v)===0)pages.push(['Territorial championships','iga-territorial']);
  TER.forEach(function(c){if(c.name.toLowerCase().indexOf(v)>=0)pages.push([c.name,'ter-'+c.id])});
}
function terFam(hsh){
  var m=hsh.match(/^ter-(\d+)-(\d{4})$/),c=m&&terById(+m[1]);if(!c)return null;
  return {title:c.name,list:c.editions.map(function(e){return {k:'ter-'+c.id+'-'+e.year,l:String(e.year),n:e.year+' '+c.name}})};
}
function terCrumb(hsh,A){
  var m;
  if(hsh==='iga-territorial'){A('Territorial championships',null);return true}
  if((m=hsh.match(/^ter-(\d+)$/))&&terById(+m[1])){A('Territorial championships','iga-territorial');A(terById(+m[1]).name,null);return true}
  if((m=hsh.match(/^ter-(\d+)-(\d{4})$/))&&terById(+m[1])){var c=terById(+m[1]);A('Territorial championships','iga-territorial');A(c.name,'ter-'+c.id);A(m[2],null);return true}
  return false;
}
