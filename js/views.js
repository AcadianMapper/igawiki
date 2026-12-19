/* ---------------- views ---------------- */
function viewHome(){
  var N8=EX.next50.wc,f8=N8.ko[N8.ko.length-1].games[0],E=wcEds(),pv=E[E.length-2],pv2=E[E.length-3];
  var MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
  var h='<h1 class="t" style="display:none">Main Page</h1><div class="mp">';
  h+='<div class="banner"><div><h1>Welcome to <a href="#iga">IGAwiki</a>,</h1>the encyclopedia of the International Gridiron Association that anyone can read.<br><small><a href="#iga-members">'+nowTeams().length+' member federations</a> in nine confederations</small></div>';
  h+='<ul><li><a href="#iga">About the IGA</a></li><li><a href="#iga-rules">Laws of play</a></li><li><a href="#iga-wchist">World Cup</a></li><li><a href="#iga-ranking">IGA ranking</a></li><li><a href="#iga-history">History</a></li><li><a href="#iga-changes">Recent changes</a></li></ul></div>';
  // featured article
  h+='<div class="bx"><h2>From today\u2019s featured article</h2><div class="in"><p>The <b><a href="#iga-wc2050">2050 IGA World Cup</a></b>, the thirteenth edition, was played in '+T(N8.host)+' with 48 teams. '+T(N8.champ)+', knocked out at home by the same opponents four years earlier, beat the holders, '+T(N8.runner)+', '+sc(Math.max(f8[2],f8[3]),Math.min(f8[2],f8[3]),f8[4])+' in the final in Madrid to win their first title. The hosts finished '+(N8.thirdTeam===N8.host?'third':'fourth')+', the debutants '+T('Madagascar')+' reached the quarter-finals, and a <a href="#ctrv-heat-2050">dispute over midday kick-offs</a> in the summer heat led to a new Player Welfare Committee.</p>';
  h+='<p>Previous editions were won by '+T(pv.champ)+' in <a href="#'+pv.link+'">'+pv.y+'</a> and '+T(pv2.champ)+' in <a href="#'+pv2.link+'">'+pv2.y+'</a>. <small>(<a href="#iga-wc2050">Full article...</a>)</small></p>';
  h+='<p class="more">Recently featured: <a href="#iga-wc2050-qual">2050 qualifying</a> \u00b7 '+(PO.aw['2050']?'<a href="#wcaw-2050">2050 awards</a> \u00b7 <a href="#wcsq-2050">2050 squads</a> \u00b7 ':'')+'<a href="#iga-wc2046">2046 World Cup</a> \u00b7 <a href="#iga-wcrecords">World Cup records</a></p></div></div>';
  // in the news
  var ic=XC.ic[XC.ic.length-1],gc=XC.gc[XC.gc.length-1],cups=DATA.corder.filter(function(c){return c!=='NONE'&&EX.next50.cups[c]});
  h+='<div class="bx b"><h2>In the news</h2><div class="in"><ul>';
  h+='<li>'+T(N8.champ)+' win the <a href="#iga-wc2050">World Cup</a> for the first time, beating '+T(N8.runner)+' in the final in Madrid.</li>';
  h+='<li>The IGA sets up a Player Welfare Committee after the <a href="#ctrv-heat-2050">heat dispute</a> at the World Cup.</li>';
  if(ic&&ic.champ)h+='<li>'+T(ic.champ)+' win the <a href="#ic-'+ic.year+'">'+ic.year+' Intercontinental Cup</a> in '+esc(ic.host)+'.</li>';
  if(gc&&gc.champ)h+='<li>'+T(gc.champ)+' win the <a href="#gc-'+gc.year+'">'+gc.year+' Global Challenge</a>.</li>';
  h+='<li>2048 confederation champions: '+cups.map(function(c){return T(EX.next50.cups[c].champ)+' (<a href="#cup2048-'+c+'">'+c+'</a>)'}).join(', ')+'.</li>';
  h+='</ul><p class="more"><a href="#year-'+LASTY+'">'+LASTY+' in the IGA</a> \u00b7 <a href="#iga-controversies">Controversies</a> \u00b7 <a href="#iga-gov">Congresses</a></p></div></div>';
  // did you know
  h+='<div class="bx c"><h2>Did you know\u2026</h2><div class="in">'+didYouKnow()+'</div></div>';
  // on this day
  var now=new Date(),mm=('0'+(now.getMonth()+1)).slice(-2)+'-'+('0'+now.getDate()).slice(-2);
  var od=ALLM.filter(function(m){return m.d&&m.d.slice(5,10)===mm}),rank={w:0};
  od.sort(function(a,b){return ((a.k in rank)?0:1)-((b.k in rank)?0:1)||(a.d<b.d?-1:1)});
  var seen={},pick=[];od.forEach(function(m){var y=m.d.slice(0,4);if(!seen[y]&&pick.length<5){seen[y]=1;pick.push(m)}});
  pick.sort(function(a,b){return a.d<b.d?-1:1});
  h+='<div class="bx d"><h2>On this day</h2><div class="in"><p><b>'+MN[now.getMonth()]+' '+now.getDate()+'</b></p>'+(pick.length?'<ul>'+pick.map(function(m){return '<li><b>'+m.d.slice(0,4)+'</b> \u2013 '+T(m.a)+' '+sc(m.pa,m.pb,m.ot)+' '+T(m.b)+', <a href="#'+m.link+'">'+esc(m.comp)+'</a></li>'}).join('')+'</ul>':'<p>No matches were played on this date.</p>')+'<p class="more"><a href="#iga-onthisday">More matches on this day</a> \u00b7 <a href="#iga-randommatch">Random match</a></p></div></div>';
  // ranking
  h+='<div class="bx e"><h2>IGA ranking (end of '+LASTY+')</h2><div class="in"><table class="wt"><tr><th>Rank</th><th>Team</th><th>Confederation</th><th>Points</th></tr>';
  oldTeams().filter(function(t){return !t.gone}).sort(function(a,b){return AFTER34[b.name]-AFTER34[a.name]}).slice(0,10).forEach(function(t,i){h+='<tr><td class="c">'+(i+1)+'</td><td class="l">'+T(t.name)+'</td><td class="c">'+C(t.cur)+'</td><td class="c">'+AFTER34[t.name]+'</td></tr>'});
  h+='</table><p class="more"><a href="#iga-ranking">Full ranking</a> \u00b7 <a href="#iga-h2h">Head-to-head</a></p></div></div>';
  // confederations
  var wcN={};N8.teams.forEach(function(t){var c=TEAM[t].cur;wcN[c]=(wcN[c]||0)+1});
  h+='<div class="bx b"><h2>Confederations</h2><div class="in"><table class="wt"><tr><th>Confederation</th><th>Members</th><th>2050 WC</th><th>2048 champion</th></tr>';
  DATA.corder.forEach(function(c){if(c==='NONE')return;var cu=EX.next50.cups[c];
    h+='<tr><td class="l"><span class="sw" style="background:'+ccol(c)+'"></span>'+C(c)+'</td><td class="c">'+members(c).length+'</td><td class="c">'+(wcN[c]||0)+'</td><td class="l">'+(cu?T(cu.champ):'\u2013')+'</td></tr>';
  });
  h+='</table><p class="more">The <a href="#conf-UAFA">UAFA</a> governed African gridiron until it split into the UGOA and the EAGU in 2031.</p></div></div>';
  // other areas
  h+='<div class="bx e full"><h2>Other areas of IGAwiki</h2><div class="in"><ul>';
  h+='<li><a href="#iga-changes">Recent changes</a>: the <a href="#iga-updates">latest update</a> is '+esc(CHANGES[0][1].toLowerCase())+' ('+fdate(CHANGES[0][0])+').</li>';
  h+='<li><a href="#iga-cups">Confederation championships</a>, <a href="#iga-cross">cross-confederation tournaments</a>, <a href="#iga-regional">regional tournaments</a>, <a href="#iga-series">friendly series</a> and <a href="#iga-friendlies">friendlies</a>.</li>';
  h+='<li><a href="#iga-venues">Stadiums</a>, <a href="#iga-managers">head coaches</a>, <a href="#iga-referees">referees</a> and the <a href="#iga-halloffame">Hall of Fame</a>.</li>';
  h+='<li><a href="#iga-members">List of all member federations</a> or a <a href="#iga-random">random article</a>.</li></ul></div></div>';
  return h+'</div>'+footer();
}


var HIST={
NAGC:{hq:'Toronto',pres:'Margaret Holloway',rv:['Canada','United States'],rvn:'the Border Bowl',story:'Delegates from the continent met in Toronto in 2000 and agreed that the two biggest federations should share the confederation\'s early leadership. The Caribbean members won a guaranteed seat on the executive committee, and the territories were admitted as full voting members.'},
SAGC:{hq:'Santiago',pres:'Rodrigo Valenzuela',rv:['Brazil','Argentina'],rvn:'the Clasico del Sur',story:'The confederation was formed at a congress in Santiago in 2000. Central American federations joined the South American founders, which made it one of the more geographically spread confederations. Spanish and Portuguese are both working languages.'},
AGU:{hq:'Lisbon',pres:'Henrik Albrecht',rv:['Germany','France'],rvn:'the Rhine Derby',story:'The Atlantic Gridiron Union was created in Lisbon in 2000 by western European federations and the island and overseas members of the Atlantic. The founding statutes allow up to two teams from the union in one World Cup group, a rule other confederations do not have.'},
EEGC:{hq:'Vienna',pres:'Tomasz Wrona',rv:['Poland','Czechia'],rvn:'the Vistula Cup',story:'Federations from central and eastern Europe, the Caucasus, Turkey and Israel met in Vienna in 2000. The confederation has more World Cup places per member than most, because of its size and the strength of its leading federations.'},
CONMENA:{hq:'Cairo',pres:'Khalid Al-Mansouri',rv:['Egypt','Algeria'],rvn:'the Desert Derby',story:'The MENA Gridiron Confederation was founded in Cairo in 2000 and brought together the Arab states, Iran and the Maghreb with Sudan, Mauritania and Comoros. Its congress agreed to rotate the venue of the confederation championship.'},
UAFA:{hq:'Lagos',pres:'Amara Okonkwo',rv:['Nigeria','Ghana'],rvn:'the Gulf of Guinea Derby',story:'The Union Africaine de Football Americain was founded in Lagos in 2000 as the largest confederation by membership. French, English and Portuguese are its working languages, and its 24-team continental cup is the biggest in the IGA.'},
UGOA:{hq:'Dakar',pres:'Fatou Ndiaye',rv:['Nigeria','Ghana'],rvn:'the Gulf of Guinea Derby',story:'The Union Gridiron de l\'Ouest Africain was formed in Dakar in 2031 when the UAFA split in two. It took the 24 members of the Atlantic coast, the Sahel and the Congo basin, and French and English are its working languages.'},
EAGU:{hq:'Nairobi',pres:'Daniel Mwangi',rv:['South Africa','Kenya'],rvn:'the Rift Valley Cup',story:'The East African Gridiron Union was formed in Nairobi in 2031 from the other half of the UAFA. Its 26 members include the Horn of Africa, the Indian Ocean islands and the southern cone of the continent.'},
PAGF:{hq:'Singapore',pres:'Kenji Aoki',rv:['Japan','South Korea'],rvn:'the East Sea Classic',story:'The Pan-Asian Gridiron Federation met in Singapore in 2000. Taiwan, Hong Kong and Macau were admitted as separate federations, and the Central and South Asian members were organised into a development programme.'},
MGC:{hq:'Auckland',pres:'Sione Fifita',rv:['New Zealand','Australia'],rvn:'the Tasman Cup',story:'The Moana Gridiron Confederation was founded in Auckland in 2000 and covers Oceania and the Pacific islands, and also a few Southeast Asian federations. Its small membership means it has only two direct World Cup places.'}
};
function h2h(a,b){
  var w=[0,0],n=0;
  function add(x,y,pa,pb){if((x===a&&y===b)||(x===b&&y===a)){n++;var win=pa>pb?x:y;w[win===a?0:1]++}}
  DATA.games.forEach(function(g){add(g.a,g.b,g.pa,g.pb)});
  DATA.order.forEach(function(c){DATA.cups[c].groups.forEach(function(g){g.res.forEach(function(r){add(r[0],r[1],r[2],r[3])})});DATA.cups[c].ko.forEach(function(r){r.games.forEach(function(x){add(x[0],x[1],x[2],x[3])})});DATA.qual[c].groups.forEach(function(g){g.res.forEach(function(r){add(r[0],r[1],r[2],r[3])})})});
  return {n:n,a:w[0],b:w[1]};
}
function confStory(c){
  var H=HIST[c];if(!H)return '';
  var r=h2h(H.rv[0],H.rv[1]),h='<h3>Founding</h3><p>'+H.story+' <b>'+esc(H.pres)+'</b> was elected the first president, and the headquarters were set in '+esc(H.hq)+'.</p>';
  h+='<h3>Rivalry</h3><p>The best-known fixture is '+T(H.rv[0])+' against '+T(H.rv[1])+', known as <i>'+H.rvn+'</i>. ';
  h+=r.n?'The two have met '+r.n+' time'+(r.n>1?'s':'')+' in IGA competitions so far: '+esc(H.rv[0])+' have won '+r.a+' and '+esc(H.rv[1])+' '+r.b+'.':'They have not yet met in an IGA competition.';
  h+='</p>';
  h+='<div class="note">The founders, headquarters and rivalry names are invented placeholders for this fictional encyclopedia.</div>';
  return h;
}
function confHistory(c){
  var m=members(c),cu=DATA.cups[c],q=DATA.qual[c],sorted=m.slice().sort(function(a,b){return b.rating-a.rating});
  var founders=sorted.filter(function(t){return t.aff===1997}).slice(0,5),yrs={};
  m.forEach(function(t){yrs[t.aff]=(yrs[t.aff]||0)+1});
  var cum=0,growth=Object.keys(yrs).sort().map(function(y){cum+=yrs[y];return '<tr><td class="c">'+y+'</td><td class="c">'+yrs[y]+'</td><td class="c">'+cum+'</td></tr>'}).join('');
  var h='<h2 id="hi">History</h2>'+confStory(c);
  h+='<p>The '+esc(cname(c))+' was one of the eight confederations confirmed by the IGA in 2000. '+(founders.length?'Its founding members included '+founders.map(function(t){return T(t.name)}).join(', ')+'. ':'')+'Membership grew to '+m.length+' federations as the last countries affiliated.</p>';
  h+='<table class="wt"><tr><th>Year</th><th>Federations joined</th><th>Total</th></tr>'+growth+'</table>';
  var fin=cu.ko[cu.ko.length-1].games[0],semis=cu.ko[cu.ko.length-2].games,entered=DATA.teams.filter(function(t){return t.confed===c&&t.cup&&t.cup.indexOf('Did not')<0}),
  fieldR=entered.slice().sort(function(a,b){return b.rating-a.rating}),seed=fieldR.map(function(t){return t.name}).indexOf(cu.champ)+1;
  var sf=[];semis.forEach(function(g){sf.push(g[0]);sf.push(g[1])});
  var low=sf.map(function(n){return TEAM[n]}).sort(function(a,b){return a.rating-b.rating})[0];
  h+='<h3>2028 championship</h3><p>The '+esc(cu.name)+' was held in 2028 with '+cu.size+' teams. '+T(cu.champ)+' won it, ranked '+ord(seed)+' by rating among the '+entered.length+' qualified entrants, and beat '+T(cu.runner)+' '+sc(Math.max(fin[2],fin[3]),Math.min(fin[2],fin[3]),fin[4])+' in the final. The semi-finalists were '+sf.map(function(n){return T(n)}).join(', ')+'. '+(low&&low.name!==cu.champ?'The lowest-rated semi-finalist was '+T(low.name)+' (rating '+low.rating+').':'')+'</p>';
  var wcT=DATA.teams.filter(function(t){return t.confed===c&&t.wc}),rk=['Champions','Runners-up','Third place','Fourth place','Quarter-finals','Round of 16','Round of 32','Group stage'];
  wcT.sort(function(a,b){return rk.indexOf(a.wc)-rk.indexOf(b.wc)||b.rating-a.rating});
  var G=DATA.games,w=0,l=0,pf=0,pa=0;G.forEach(function(g){[[g.a,g.pa,g.pb],[g.b,g.pb,g.pa]].forEach(function(x){if(TEAM[x[0]].confed===c){pf+=x[1];pa+=x[2];if(x[1]>x[2])w++;else l++}})});
  h+='<h3>2030 World Cup</h3><p>The confederation sent '+wcT.length+' teams to the 2030 World Cup. Together they won '+w+' and lost '+l+' matches ('+pf+' points for, '+pa+' against). '+(wcT.length?'The best result was '+esc(wcT[0].wc.toLowerCase())+' for '+T(wcT[0].name)+'.':'')+'</p>';
  h+='<table class="wt"><tr><th>Team</th><th>Rating rank</th><th>Result</th></tr>'+wcT.map(function(t){return '<tr><td class="l">'+T(t.name)+'</td><td class="c">'+RANK[t.name]+'</td><td class="c">'+esc(t.wc)+'</td></tr>'}).join('')+'</table>';
  h+='<h3>Strongest members</h3><table class="wt"><tr><th>#</th><th>Federation</th><th>Rating</th><th>Global rank</th></tr>'+sorted.slice(0,5).map(function(t,i){return '<tr><td class="c">'+(i+1)+'</td><td class="l">'+T(t.name)+'</td><td class="c">'+t.rating+'</td><td class="c">'+RANK[t.name]+'</td></tr>'}).join('')+'</table>';
  return h;
}

var EX=null,FRT={},REGT={};
function frRec(n){var r={W:0,L:0,PF:0,PA:0,n:0};(FRT[n]||[]).forEach(function(f){r.n++;r.PF+=f.pf;r.PA+=f.pa;if(f.pf>f.pa)r.W++;else r.L++});return r}
function regFinish(r,t){
  if(r.champ===t)return 'Champions';
  if(r.runner===t)return 'Runners-up';
  var last=null;r.ko.forEach(function(k){k.games.forEach(function(g){if(g[0]===t||g[1]===t)last=k.round})});
  return last?'Eliminated in the '+last.toLowerCase().replace('final','final').replace('semi-finals','semi-finals'):'Group stage';
}
function viewRegIndex(){
  var ys=EX.regional.map(function(r){return r.year});
  var h='<h1 class="t">Regional tournaments</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Besides the eight confederation championships, the IGA recognises '+EX.regional.length+' regional tournament editions played by neighbouring federations between '+Math.min.apply(null,ys)+' and 2034. Each cup is held every four years, with a second round of editions two years later from 2031, and six newer cups began in 2031 and 2032. The four African cups were run by the UAFA until 2028 and by the UGOA and EAGU since 2031.</p>';
  DATA.corder.concat(['UAFA']).forEach(function(c){
    var L=EX.regional.filter(function(r){return r.confed===c});if(!L.length)return;
    var by={},ord_=[];L.forEach(function(r){if(!by[r.name]){by[r.name]=[];ord_.push(r.name)}by[r.name].push(r)});
    ord_.sort();
    h+='<h2><span class="sw" style="background:'+ccol(c)+'"></span>'+esc(cname(c))+'</h2><table class="wt full"><tr><th>Tournament</th><th>Editions</th><th>Most titles</th><th>Latest champion</th></tr>'+ord_.map(function(nm){var E=by[nm].slice().sort(function(a,b){return a.year-b.year}),cnt={};E.forEach(function(r){cnt[r.champ]=(cnt[r.champ]||0)+1});var top=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]})[0],last=E[E.length-1];
      return '<tr><td class="l"><b>'+esc(nm)+'</b></td><td class="l">'+E.map(function(r){return '<a href="#reg-'+r.id+'">'+r.year+'</a>'}).join(' · ')+'</td><td class="l">'+T(top)+' ('+cnt[top]+')</td><td class="l">'+T(last.champ)+' <small>('+last.year+')</small></td></tr>'}).join('')+'</table>';
  });
  return h+footer();
}
function viewReg(id){
  var r=EX.regional.filter(function(x){return x.id===id})[0],c=r.confed,f=r.ko[r.ko.length-1].games[0];
  var h='<h1 class="t">'+esc(r.name)+' '+r.year+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box(esc(r.name)+' '+r.year,'',[['Confederation',C(c)],['Year',r.year],['Teams',r.teams.length],['Champions',T(r.champ)],['Runners-up',T(r.runner)],['Final',T(f[0])+' '+sc(f[2],f[3],f[4])+' '+T(f[1])]]);
  h+='<p>The <b>'+esc(r.name)+' '+r.year+'</b> was a regional tournament of the '+C(c)+' contested by '+r.teams.length+' federations. '+T(r.champ)+' won the title, beating '+T(r.runner)+' '+sc(Math.max(f[2],f[3]),Math.min(f[2],f[3]),f[4])+' in the final.</p>';
  h+='<h2>Teams</h2><p>'+r.teams.map(function(t){return T(t)}).join(', ')+'.</p>';
  var hasV=DX.idx&&DX.idx.comps['reg'+r.id];var ro=0;h+='<h2>'+(r.groups.length===1?'League stage':'Group stage')+'</h2><div class="grid2">'+r.groups.map(function(g,i){var q={},o=ro;ro+=g.res.length;r.ko[0].games.forEach(function(x){q[x[0]]=1;q[x[1]]=1});return '<div><h3>'+(r.groups.length===1?'League':'Group '+g.name)+'</h3>'+standings(g,{adv:function(t){return q[t]?'adv':''}})+results(g.res,hasV?{key:'reg'+r.id,off:o}:null)+'</div>'}).join('')+'</div>';
  h+='<h2>Knockout stage</h2>'+bracket(r.ko,null,hasV?{key:'reg'+r.id,off:ro}:null)+cupAwards('reg'+r.id,r.year,r.groups.reduce(function(a,g){return a.concat(g.res)},[]).concat(cupGames(r.ko)),r.champ,r.runner)+(hasV?venueBlock('reg'+r.id):'');
  return h+'<p><a href="#iga-regional">All regional tournaments</a></p>'+footer();
}
function viewFriendlies(y){
  var L=EX.friendlies.filter(function(f){return !y||f[0].slice(0,4)===y}),yrs=[];
  for(var q=1998;q<=LASTY;q++)yrs.push(q);
  var h='<h1 class="t">International friendlies'+(y?' '+y:'')+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Friendly matches between IGA members are played on dates spread throughout the year. '+(y?'':'The simulation contains '+EX.friendlies.length+' friendlies from 1998 to '+LASTY+'. ')+'Home team listed first.</p>';
  if(!y){
    var by={};EX.friendlies.forEach(function(f){var k=f[0].slice(0,4);by[k]=(by[k]||0)+1});
    return h+'<table class="wt"><tr><th>Year</th><th>Friendlies</th></tr>'+yrs.map(function(a){return '<tr><td class="c"><a href="#iga-friendlies-'+a+'">'+a+'</a></td><td class="c">'+(by[a]||0)+'</td></tr>'}).join('')+'</table>'+footer();
  }
  h+='<div class="scroll"><table class="wt"><tr><th>Date</th><th>Home</th><th>Score</th><th>Away</th><th>Venue</th></tr>'+L.map(function(f){var w=f[3]>f[4],hv=DX.home[f[1]];return '<tr><td>'+fdate(f[0])+'</td><td class="r"'+(w?' style="font-weight:700"':'')+'>'+T(f[1])+'</td><td class="c"><a href="#gm-fr'+y+'-'+L.indexOf(f)+'">'+sc(f[3],f[4],f[5])+'</a></td><td class="l"'+(w?'':' style="font-weight:700"')+'>'+T(f[2])+'</td><td class="l"><small>'+(hv?esc(hv.name)+', '+esc(hv.city):'')+'</small></td></tr>'}).join('')+'</table></div>';
  return h+footer();
}

var DET={},DX={idx:null,home:{},c:{},w:{}};
var PO=null,OPT={},OPL30={},GOV=null;
var COMP_DIR={wc:'wc',cup:'cup',qual:'qual',reg:'regional',fr:'friendlies',sr:'series',ic:'ic',gc:'gc',ter:'territorial'};
function compPath(key){return 'data/matches/'+COMP_DIR[key.match(/^[a-z]+/)[0]]+'/'+key+'.json'}
function loadComp(key,cb){if(DX.c[key]){cb();return}if(DX.w[key]){DX.w[key].push(cb);return}DX.w[key]=[cb];fetch(compPath(key)).then(function(r){return r.json()}).then(function(d){DX.c[key]=d;var w=DX.w[key];delete DX.w[key];w.forEach(function(f){f()})})}
function fillAsync(id,key,fn){loadComp(key,function(){var el=document.getElementById(id);if(el)el.innerHTML=fn(DX.c[key])})}
var SERT={};
function viewSeriesIndex(){
  var by={},ord_=[];EX.series.forEach(function(r){if(!by[r.name]){by[r.name]=[];ord_.push(r.name)}by[r.name].push(r)});
  var h='<h1 class="t">Friendly series</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>A friendly series is a set of three friendlies between two federations for a named trophy. The first leg is hosted by the first team, the second by the second team, and the decider is on neutral ground. There are '+ord_.length+' trophies and '+EX.series.length+' series in total, played between 2004 and 2034.</p><table class="wt full"><tr><th>Trophy</th><th>Teams</th><th>Series played</th><th>Series won</th><th>Latest winner</th></tr>';
  ord_.sort().forEach(function(nm){var E=by[nm].slice().sort(function(a,b){return a.year-b.year}),a=E[0].a,b=E[0].b,wa=E.filter(function(r){return r.winner===a}).length,last=E[E.length-1];
    h+='<tr><td class="l"><b>'+esc(nm)+'</b></td><td class="l">'+T(a)+' vs '+T(b)+'</td><td class="l"><small>'+E.map(function(r){return '<a href="#series-'+r.id+'">'+r.year+'</a>'}).join(' · ')+'</small></td><td class="c">'+wa+'–'+(E.length-wa)+'</td><td class="l">'+T(last.winner)+' <small>('+last.year+')</small></td></tr>'});
  return h+'</table>'+footer();
}
function serLink(r,i,txt){
  var y=r.year,k=0;
  for(var j=0;j<EX.series.length;j++){var s=EX.series[j];if(s.year!==y)continue;if(s.id===r.id){k+=i;break}k+=s.matches.length}
  return '<a href="#gm-sr'+y+'-'+k+'">'+txt+'</a>';
}
function viewSeries(id){
  var r=EX.series.filter(function(x){return x.id===id})[0],pa=0,pb=0;
  var h='<h1 class="t">'+esc(r.name)+' '+r.year+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  r.matches.forEach(function(m){pa+=m.pa;pb+=m.pb});
  h+=box(esc(r.name)+' '+r.year,'',[['Teams',T(r.a)+' vs '+T(r.b)],['Year',r.year],['Matches',3],['Series result',r.wa+'\u2013'+r.wb],['Winner',T(r.winner)],['Total points',esc(r.a)+' '+pa+', '+esc(r.b)+' '+pb]]);
  h+='<p>The <b>'+esc(r.name)+' '+r.year+'</b> was a three-match friendly series between '+T(r.a)+' and '+T(r.b)+'. '+T(r.winner)+' won the series '+Math.max(r.wa,r.wb)+'\u2013'+Math.min(r.wa,r.wb)+'.</p>';
  h+='<h2>Matches</h2><table class="wt"><tr><th>Game</th><th>Date</th><th>Venue</th><th>Result</th></tr>'+r.matches.map(function(m,i){var w=m.pa>m.pb;return '<tr><td class="c">'+(i+1)+'</td><td>'+fdate(m.date)+'</td><td class="c">'+(m.host&&DX.home[m.host]?esc(DX.home[m.host].name)+'<br><small>'+esc(DX.home[m.host].city)+'</small>':m.host?'Home of '+esc(m.host):'Neutral')+'</td><td class="c" style="white-space:nowrap"><span'+(w?' style="font-weight:700"':'')+'>'+T(r.a)+'</span> '+serLink(r,i,sc(m.pa,m.pb,m.ot))+' <span'+(w?'':' style="font-weight:700"')+'>'+T(r.b)+'</span></td></tr>'}).join('')+'</table>';
  return h+'<p><a href="#iga-series">All friendly series</a></p>'+footer();
}

var ANNT={};
function annAll(a){
  var S={};a.teams.forEach(function(t){S[t]={t:t,W:0,L:0,PF:0,PA:0,T:0,R:0}});
  a.editions.forEach(function(e){e.res.forEach(function(r){var A=S[r[0]],B=S[r[1]];A.PF+=r[2];A.PA+=r[3];B.PF+=r[3];B.PA+=r[2];if(r[2]>r[3]){A.W++;B.L++}else{B.W++;A.L++}});S[e.champ].T++});
  return a.teams.slice().sort(function(x,y){return S[y].T-S[x].T||S[y].W-S[x].W||(S[y].PF-S[y].PA)-(S[x].PF-S[x].PA)}).map(function(t){return S[t]});
}
function viewAnnIndex(){
  var h='<h1 class="t">Annual friendly championships</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>These are friendly championships played every year by a fixed group of federations. Each edition is a single round-robin hosted by one member, and the host rotates. The oldest championship dates from 2001 and the newest began in 2031. Editions up to 2034 are recorded.</p><table class="wt"><tr><th>Championship</th><th>Teams</th><th>Titles</th></tr>';
  EX.annual.forEach(function(a){var al=annAll(a),tt=al.filter(function(x){return x.T>0}).map(function(x){return T(x.t)+' ('+x.T+')'}).join(', ');h+='<tr><td class="l"><a href="#ann-'+a.id+'">'+esc(a.name)+'</a></td><td class="c">'+a.teams.length+'</td><td class="l">'+tt+'</td></tr>'});
  return h+'</table>'+footer();
}
function viewAnn(id){
  var a=EX.annual.filter(function(x){return x.id===id})[0],al=annAll(a);
  var h='<h1 class="t">'+esc(a.name)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+=box(esc(a.name),'',[['Teams',a.teams.map(function(t){return T(t)}).join('<br>')],['Editions',a.editions.length+' ('+a.editions[0].year+'–'+a.editions[a.editions.length-1].year+')'],['Format','Single round-robin, rotating host'],['Most titles',T(al[0].t)+' ('+al[0].T+')'],['Latest champion',T(a.editions[a.editions.length-1].champ)]]);
  h+='<p>The <b>'+esc(a.name)+'</b> is an annual friendly championship between '+a.teams.length+' federations: '+a.teams.map(function(t){return T(t)}).join(', ')+'. It is played every February with one host a year. '+T(al[0].t)+' have won it the most times.</p>';
  h+='<h2>All-time table</h2><table class="wt"><tr><th>Pos</th><th>Team</th><th>Titles</th><th>W</th><th>L</th><th>PF</th><th>PA</th></tr>'+al.map(function(x,i){return '<tr><td class="c">'+(i+1)+'</td><td class="l">'+T(x.t)+'</td><td class="c">'+x.T+'</td><td class="c">'+x.W+'</td><td class="c">'+x.L+'</td><td class="c">'+x.PF+'</td><td class="c">'+x.PA+'</td></tr>'}).join('')+'</table>';
  h+='<h2>Editions</h2><table class="wt"><tr><th>Year</th><th>Host</th><th>Champions</th></tr>'+a.editions.map(function(e){return '<tr><td class="c">'+e.year+'</td><td class="l">'+T(e.host)+'</td><td class="l">'+T(e.champ)+'</td></tr>'}).join('')+'</table>';
  a.editions.slice().reverse().forEach(function(e,ei){var inner='<p>Hosted by '+T(e.host)+'. Champions: '+T(e.champ)+'.</p><div class="grid2"><div>'+standings({order:e.order,S:e.S},{adv:function(t,i){return i===0?'adv':''}})+'</div><div><table class="wt">'+e.res.map(function(r){var w=r[2]>r[3];return '<tr><td>'+fdate(r[5]).replace(/, 20\d\d/,'')+'</td><td class="r"'+(w?' style="font-weight:700"':'')+'>'+T(r[0])+'</td><td class="c">'+sc(r[2],r[3],r[4])+'</td><td class="l"'+(w?'':' style="font-weight:700"')+'>'+T(r[1])+'</td></tr>'}).join('')+'</table></div></div>';h+='<h2>'+e.year+' edition</h2>'+(ei<3?inner:collapse('Show the '+e.year+' edition ('+esc(e.champ)+' won)',inner,false))});
  return h+'<p><a href="#iga-annual">All annual friendly championships</a></p>'+footer();
}

