/* ---------------- domestic club leagues (data/leagues/, built by tools/leagues.py) ---------------- */
var LG=null,LGF={},LGP={};
var LGROUND={'Wild card round':'Wild card round','Quarter-finals':'Quarter-finals','Semi-finals':'Semi-finals','Final':'Final'};
function lgInit(x){LG=x;LG.T={};LG.order.forEach(function(n){var L=LG.L[n];if(TEAM[n])L.slug=TEAM[n].slug;LG.T[n]=L})}
function lgOf(name){return LG&&LG.L[name]}
function lgFile(slug){
  if(LGF[slug])return LGF[slug];
  if(!LGP[slug]){LGP[slug]=1;fetch('data/leagues/'+slug+'.json').then(function(r){return r.json()}).then(function(d){LGF[slug]=d;if(location.hash.indexOf(slug)>=0)route()}).catch(function(){LGP[slug]=0})}
  return null;
}
function lgTitle(L,team){if(L.none)return 'Gridiron in '+team;return L.n.indexOf(team)>=0?L.n:L.n+' ('+team+')'}
function LGL(team,label){var L=lgOf(team),t=TEAM[team];if(!L||L.none||!t)return esc(label||team);return '<a href="#league-'+t.slug+'">'+esc(label||lgTitle(L,team))+'</a>'}
function CLB(team,i,label){var L=lgOf(team),t=TEAM[team];if(!L||L.none||!t||L.c[i]==null)return '';return '<a href="#club-'+t.slug+'-'+i+'">'+esc(label||L.c[i])+'</a>'}
function SEA(team,y,label){var t=TEAM[team];return '<a href="#league-'+t.slug+'-'+y+'">'+esc(label||String(y))+'</a>'}
function lgLoading(title){return '<h1 class="t">'+esc(title)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Loading league records\u2026</p>'}
function lgPlural(n,w,ws){return n+' '+(n===1?w:(ws||w+'s'))}
function lgSeasonsOf(F){var by={};F.seasons.forEach(function(s){by[s.y]=s});return by}
function lgPoRes(s,ci){
  /* playoff finish of club ci in season s */
  if(s.ch===ci)return 'Champions';
  var res=null;
  s.po.forEach(function(rd){rd[1].forEach(function(g){if(g[0]===ci||g[1]===ci){var w=g[2]>g[3]?g[0]:g[1];if(w!==ci)res=rd[0]==='Final'?'Runners-up':'Lost in '+rd[0].toLowerCase().replace('wild card round','the wild card round').replace(/^(quarter|semi)/,'the $1');}})});
  if(res)return res;
  var seeded=s.po.length&&s.po.some(function(rd){return rd[1].some(function(g){return g[0]===ci||g[1]===ci})});
  return seeded?'':'\u2013';
}
function lgFinal(s){var f=s.po[s.po.length-1][1][0];var w=f[2]>f[3];return {w:w?f[0]:f[1],l:w?f[1]:f[0],ws:Math.max(f[2],f[3]),ls:Math.min(f[2],f[3]),ot:f[4]}}
function lgStats(F){
  var st={};F.clubs.forEach(function(c,i){st[i]={ti:0,ru:0,ys:[],top:0,t2:0,W:0,L:0,PF:0,PA:0,rs:0}});
  F.seasons.forEach(function(s){
    var f=lgFinal(s);st[f.w].ti++;st[f.w].ys.push(s.y);st[f.l].ru++;st[s.t1[0][0]].rs++;
    s.t1.forEach(function(r){var x=st[r[0]];x.top++;x.W+=r[1];x.L+=r[2];x.PF+=r[3];x.PA+=r[4]});
    (s.t2||[]).forEach(function(r){st[r[0]].t2++});
  });
  return st;
}
function lgCrest(c,size){
  size=size||90;var a=c.col[1],b=c.col[3],ini=c.n.replace(/\b(de|d'|of|the|di|da|do|des|du|del|la|le|al)\b/gi,' ').split(/[\s\-']+/).filter(function(w){return w&&/[A-ZÀ-Ý]/.test(w[0])}).map(function(w){return w[0]}).join('').slice(0,3);
  var light=/^#(f|e|d|c)/i.test(a)&&a!=='#c8102e';
  return '<svg width="'+size+'" height="'+Math.round(size*1.15)+'" viewBox="0 0 100 115" role="img" aria-label="Crest of '+esc(c.n)+'"><path d="M50 3 L95 15 L95 55 C95 85 72 102 50 112 C28 102 5 85 5 55 L5 15 Z" fill="'+a+'" stroke="'+(b==='#ffffff'&&light?'#888':b)+'" stroke-width="6"/><path d="M5 40 H95" stroke="'+b+'" stroke-width="5" opacity=".85"/><text x="50" y="82" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="'+(ini.length>2?26:32)+'" fill="'+(light?'#111':'#fff')+'">'+esc(ini)+'</text></svg>';
}

/* ---- list of leagues ---- */
function viewLeagues(){
  var h='<h1 class="t">List of domestic gridiron leagues</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var all=LG.order.map(function(n){return [n,LG.L[n]]}),act=all.filter(function(x){return !x[1].none&&!x[1].e}),pro=act.filter(function(x){return x[1].lvl==='Professional'}).length,semi=act.filter(function(x){return x[1].lvl==='Semi-professional'}).length,clubs=act.reduce(function(s,x){return s+x[1].nc},0),t2=act.filter(function(x){return x[1].t2}).length,none=all.filter(function(x){return x[1].none});
  var old=all.filter(function(x){return !x[1].none&&x[1].e}).sort(function(a,b){return a[1].f-b[1].f})[0];
  var oldest=act.slice().sort(function(a,b){return a[1].f-b[1].f})[0];
  h+='<p>Almost every member of the IGA runs a national club competition, whose champions are recognised as the national club champions. This list covers the top division of each country in the '+LASTY+' season. There are <b>'+act.length+'</b> active leagues with '+clubs.toLocaleString('en-US')+' clubs in their top divisions: '+pro+' are professional, '+semi+' semi-professional and '+(act.length-pro-semi)+' amateur, and '+t2+' have a second national division with promotion and relegation. The oldest is the '+LGL(oldest[0])+', first played in '+oldest[1].f+'. '+none.length+' members, all territories without a permanent population or with only a few hundred residents, have no league.</p>';
  h+='<p>Club players are not tied to their own country: many national team players, especially from smaller members, play in the stronger leagues abroad. Their club careers are listed on each player\u2019s page.</p>';
  DATA.corder.filter(function(c){return c!=='NONE'}).forEach(function(c){
    var rows=act.filter(function(x){return TEAM[x[0]]&&TEAM[x[0]].cur===c});if(!rows.length)return;
    h+='<h2 id="lg-'+c+'">'+esc(cname(c))+' ('+esc(c)+')</h2><table class="wt full"><tr><th>Federation</th><th>League</th><th>Founded</th><th>Level</th><th>Clubs</th><th>Champions '+LASTY+'</th><th>Most titles</th></tr>'+rows.map(function(x){var n=x[0],L=x[1],tt=L.tt[0];return '<tr><td class="l">'+T(n)+'</td><td class="l">'+LGL(n,L.n)+'</td><td class="c">'+L.f+'</td><td class="l">'+esc(L.lvl)+'</td><td class="c">'+L.nc+(L.t2?' <small>+ 2nd div.</small>':'')+'</td><td class="l">'+CLB(n,L.ch[1])+'</td><td class="l">'+CLB(n,tt[0])+' ('+tt[1]+')</td></tr>'}).join('')+'</table>';
  });
  h+='<h2 id="lg-old">Former leagues</h2><p>Two leagues ended when their federations were divided in 2035; their clubs moved to the new leagues of the successor members.</p><table class="wt full"><tr><th>Federation</th><th>League</th><th>Seasons</th><th>Last champions</th><th>Successors</th></tr>'+all.filter(function(x){return !x[1].none&&x[1].e}).map(function(x){var n=x[0],L=x[1],t=TEAM[n];return '<tr><td class="l">'+T(n)+'</td><td class="l">'+LGL(n,L.n)+'</td><td class="c">'+L.f+'\u2013'+L.e+'</td><td class="l">'+CLB(n,L.ch[1])+' ('+L.ch[0]+')</td><td class="l">'+(t&&t.into?t.into.map(function(k){return LGL(k,lgOf(k).none?k:lgOf(k).n)}).join(', '):'')+'</td></tr>'}).join('')+'</table>';
  h+='<h2 id="lg-none">Members without a league</h2><table class="wt full"><tr><th>Federation</th><th>Where players play</th></tr>'+none.map(function(x){return '<tr><td class="l">'+T(x[0])+'</td><td class="l">'+esc(x[1].text)+'</td></tr>'}).join('')+'</table>';
  return h+footer();
}

/* ---- league article ---- */
function viewLeague(t){
  var L=lgOf(t.name),title=lgTitle(L,t.name);
  if(L.none)return '<h1 class="t">Gridiron in '+esc(t.name)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>'+esc(t.name)+' has no domestic league. '+esc(L.text)+'</p><p>See '+T(t.name)+' and the <a href="#iga-leagues">list of domestic gridiron leagues</a>.</p>'+footer();
  var F=lgFile(t.slug);if(!F)return lgLoading(title);
  var st=lgStats(F),S=F.seasons,last=S[S.length-1],first=S[0],lf=lgFinal(last),nc=last.t1.length,ns=S.length;
  var byT=F.clubs.map(function(c,i){return i}).filter(function(i){return st[i].ti}).sort(function(a,b){return st[b].ti-st[a].ti||st[b].ru-st[a].ru||st[a].ys[0]-st[b].ys[0]});
  var rec=byT[0],cur=last.t1.map(function(r){return r[0]});
  var h='<h1 class="t">'+esc(title)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var rows=[['Country',T(t.name)],['Confederation',C(t.cur)],['Founded',F.f+(F.born?' <small>(after the split of '+esc(F.born)+')</small>':'')]];
  if(F.end)rows.push(['Folded',F.end+' <small>(federation divided)</small>']);
  rows.push(['Status',esc(F.lvl)]);rows.push(['Number of clubs',nc+(F.end?' (last season)':'')]);
  rows.push(['Level on pyramid','1']);
  if(F.t2n)rows.push(['Relegation to',esc(F.t2n)+' <small>(since '+F.t2f+')</small>']);else rows.push(['Relegation',F.closed?'None (closed league)':'None']);
  rows.push(['Championship game',esc(F.fin)]);
  rows.push([F.end?'Last champions':'Current champions',CLB(t.name,lf.w)+' ('+last.y+')']);
  rows.push(['Most championships',CLB(t.name,rec)+' ('+st[rec].ti+')']);
  if(F.prev)rows.push(['Predecessor',LGL(F.prev,LG.L[F.prev].n)]);
  if(F.kids)rows.push(['Successors',F.kids.map(function(k){var K=lgOf(k);return K.none?T(k)+' <small>(no league)</small>':LGL(k,K.n)}).join('<br>')]);
  h+=box(esc(F.n),'<div style="font-size:0">'+flagImg(t.flag).replace('class="fl"','class="fl" style="width:96px;height:64px"')+'</div>',rows);
  var cnt3=F.clubs.filter(function(c,i){return st[i].top}).length;
  h+='<p>The <b>'+esc(F.n)+'</b> ('+esc(F.ab)+') '+(F.end?'was':'is')+' the top division of club gridiron in '+T(t.name)+'. '+(F.end?'It ran':'It has run')+' every year since '+F.f+(F.end?' until '+F.end:'')+', '+lgPlural(ns,'season')+' in all, and '+(F.end?'had':'has')+' '+nc+' clubs'+(F.end?' in its last season':'')+'. It is '+(F.lvl==='Professional'?'a fully professional league':F.lvl==='Semi-professional'?'a semi-professional league, with paid coaches and part-time players':'an amateur league')+(F.closed?' and a closed league: membership changes only by expansion, with no promotion or relegation':F.t2n?', with promotion to and relegation from the '+esc(F.t2n):'')+'. The season ends with a playoff whose final is the <b>'+esc(F.fin)+'</b>.</p>';
  h+='<p>'+cnt3+' clubs have played in the top division. '+CLB(t.name,rec)+' '+(F.end?'were':'are')+' the most successful, with '+lgPlural(st[rec].ti,'title')+'. '+(F.end?'The last':'The '+last.y)+' championship was won by '+CLB(t.name,lf.w)+', who beat '+CLB(t.name,lf.l)+' '+lf.ws+'\u2013'+lf.ls+(lf.ot?' after overtime':'')+' in the final.</p>';
  /* history */
  h+='<h2 id="lh">History</h2>';
  var p1='The league was founded in '+F.f+' by '+lgPlural(first.t1.length,'club')+': '+first.t1.map(function(r){return r[0]}).sort(function(a,b){return a-b}).map(function(i){return CLB(t.name,i)}).join(', ')+'. '+CLB(t.name,lgFinal(first).w)+' won the first championship.';
  if(F.prev)p1+=' It replaced the '+LGL(F.prev,LG.L[F.prev].n)+', which had covered '+esc(F.born)+' as a whole until 2034; most of its clubs from '+esc(t.name)+' carried on in the new league.';
  h+='<p>'+p1+'</p>';
  var ex=S.filter(function(s){return s.new&&s.new.length});
  if(ex.length)h+='<p>The league grew from '+first.t1.length+' to '+nc+' clubs. '+ex.map(function(s){return 'In '+SEA(t.name,s.y)+' '+s.new.map(function(i){return CLB(t.name,i)}).join(' and ')+' joined'}).join('; ')+'.</p>';
  if(F.t2n){var s2=S.filter(function(s){return s.y===F.t2f})[0];h+='<p>A second division, the '+esc(F.t2n)+', was added in '+F.t2f+' with '+(s2&&s2.t2?s2.t2.length:'several')+' clubs. Since then the bottom '+(nc<12?'club':'two clubs')+' of the top division '+(nc<12?'is':'are')+' relegated each year and replaced by the leaders of the '+esc(F.t2n)+'.</p>'}
  var fo=S.filter(function(s){return s.fold});
  if(fo.length)h+='<p>As an amateur competition the league has lost members along the way: '+fo.map(function(s){return CLB(t.name,s.fold[0])+' withdrew after the '+SEA(t.name,s.y)+' season and '+CLB(t.name,s.join[0])+' took the place'}).join('; ')+'.</p>';
  /* dynasties */
  var runs=[],cw=null,cs=0,y0=0;S.forEach(function(s,k){var w=lgFinal(s).w;if(w===cw)cs++;else{if(cs>=3)runs.push([cw,cs,y0,S[k-1].y]);cw=w;cs=1;y0=s.y}});if(cs>=3)runs.push([cw,cs,y0,S[S.length-1].y]);
  if(runs.length)h+='<p>'+runs.map(function(r){return CLB(t.name,r[0])+' won '+r[1]+' titles in a row from '+r[2]+' to '+r[3]}).join('; ')+'.</p>';
  var dec={};S.forEach(function(s){var d=Math.floor(s.y/10)*10,w=lgFinal(s).w;(dec[d]=dec[d]||{})[w]=(dec[d][w]||0)+1});
  var dl=Object.keys(dec).map(function(d){var o=dec[d],b=Object.keys(o).sort(function(a,b2){return o[b2]-o[a]})[0];return [+d,+b,o[b]]}).filter(function(x){return x[2]>=3});
  if(dl.length)h+='<p>Dominant clubs by decade: '+dl.map(function(x){return 'the '+x[0]+'s, '+CLB(t.name,x[1])+' ('+x[2]+' titles)'}).join('; ')+'.</p>';
  /* format */
  var gp=last.t1[0][1]+last.t1[0][2],npo=0;last.po.forEach(function(rd){rd[1].forEach(function(g){[g[0],g[1]].forEach(function(c){npo=Math.max(npo,last.t1.findIndex(function(r){return r[0]===c})+1)})})});
  h+='<h2 id="lf">Format</h2><p>In the '+last.y+' season each club played '+gp+' regular-season games'+(gp===2*(nc-1)?', meeting every other club home and away':gp===nc-1?', meeting every other club once':gp>2*(nc-1)?', meeting each opponent three times':'')+'. Clubs are ranked by wins, then by points difference. The top '+npo+' qualify for the playoffs'+(last.po[0][0]==='Wild card round'?', with the two best clubs given a bye through the wild card round':'')+'; the higher-placed club is at home until the final, the '+esc(F.fin)+', which is played at a neutral ground.'+(F.t2n?' The '+esc(F.t2n)+' has no playoff: its leaders are promoted.':'')+'</p>';
  /* clubs */
  h+='<h2 id="lc">'+(F.end?'Clubs in the last season':'Clubs ('+last.y+')')+'</h2><table class="wt full"><tr><th>Club</th><th>City</th><th>Stadium</th><th>Capacity</th><th>Founded</th><th>Seasons in top division</th><th>Titles</th><th>Last title</th></tr>'+cur.slice().sort(function(a,b){return F.clubs[a].n<F.clubs[b].n?-1:1}).map(function(i){var c=F.clubs[i],x=st[i];return '<tr><td class="l">'+CLB(t.name,i)+'</td><td class="l">'+esc(c.c)+'</td><td class="l">'+esc(c.st)+'</td><td class="r">'+c.cap.toLocaleString('en-US')+'</td><td class="c">'+c.f+'</td><td class="c">'+x.top+'</td><td class="c">'+x.ti+'</td><td class="c">'+(x.ys.length?SEA(t.name,x.ys[x.ys.length-1]):'\u2013')+'</td></tr>'}).join('')+'</table>';
  if(F.t2n&&last.t2)h+='<p>Clubs in the '+esc(F.t2n)+' in '+last.y+': '+last.t2.map(function(r){return r[0]}).sort(function(a,b){return F.clubs[a].n<F.clubs[b].n?-1:1}).map(function(i){return CLB(t.name,i)}).join(', ')+'.</p>';
  /* champions */
  h+='<h2 id="lw">Champions</h2>'+collapse('Show all '+ns+' finals','<table class="wt full"><tr><th>Season</th><th>Champions</th><th>Score</th><th>Runners-up</th><th>Regular-season leader</th></tr>'+S.slice().reverse().map(function(s){var f=lgFinal(s);return '<tr><td class="c">'+SEA(t.name,s.y)+'</td><td class="l"><b>'+CLB(t.name,f.w)+'</b></td><td class="c nw">'+f.ws+'\u2013'+f.ls+(f.ot?' (OT)':'')+'</td><td class="l">'+CLB(t.name,f.l)+'</td><td class="l">'+CLB(t.name,s.t1[0][0])+'</td></tr>'}).join('')+'</table>',ns<=25);
  h+='<h3>Titles by club</h3><table class="wt full"><tr><th>Club</th><th>Titles</th><th>Runners-up</th><th>Winning seasons</th></tr>'+F.clubs.map(function(c,i){return i}).filter(function(i){return st[i].ti||st[i].ru}).sort(function(a,b){return st[b].ti-st[a].ti||st[b].ru-st[a].ru}).map(function(i){var x=st[i];return '<tr><td class="l">'+CLB(t.name,i)+'</td><td class="c">'+x.ti+'</td><td class="c">'+x.ru+'</td><td class="l"><small>'+x.ys.map(function(y){return SEA(t.name,y)}).join(', ')+'</small></td></tr>'}).join('')+'</table>';
  /* records */
  var big=null,hi=null,best=null,most=null;S.forEach(function(s){var f=lgFinal(s);if(!big||f.ws-f.ls>big[1].ws-big[1].ls)big=[s,f];if(!hi||f.ws+f.ls>hi[1].ws+hi[1].ls)hi=[s,f];var r=s.t1[0],pct=r[1]/(r[1]+r[2]);if(!best||pct>best[1]||pct===best[1]&&r[1]>best[0].t1[0][1])best=[s,pct]});
  F.clubs.forEach(function(c,i){if(!most||st[i].top>st[most].top)most=i});
  var unb=S.filter(function(s){return s.t1[0][2]===0}).length;
  h+='<h2 id="lr">Records</h2><table class="wt full"><tr><th>Record</th><th>Detail</th></tr><tr><td class="l">Most titles</td><td class="l">'+CLB(t.name,rec)+', '+st[rec].ti+'</td></tr><tr><td class="l">Most seasons in the top division</td><td class="l">'+CLB(t.name,most)+', '+st[most].top+'</td></tr><tr><td class="l">Biggest winning margin in a final</td><td class="l">'+SEA(t.name,big[0].y)+': '+CLB(t.name,big[1].w)+' '+big[1].ws+'\u2013'+big[1].ls+' '+CLB(t.name,big[1].l)+'</td></tr><tr><td class="l">Highest-scoring final</td><td class="l">'+SEA(t.name,hi[0].y)+': '+CLB(t.name,hi[1].w)+' '+hi[1].ws+'\u2013'+hi[1].ls+' '+CLB(t.name,hi[1].l)+'</td></tr><tr><td class="l">Best regular season</td><td class="l">'+SEA(t.name,best[0].y)+': '+CLB(t.name,best[0].t1[0][0])+', '+best[0].t1[0][1]+'\u2013'+best[0].t1[0][2]+'</td></tr><tr><td class="l">Unbeaten regular seasons</td><td class="l">'+unb+'</td></tr></table>';
  h+=ccLeagueSection(t.name);
  /* players */
  var tix=LG.order.indexOf(t.name),pl=[];LG.pc.forEach(function(sts,pi){sts.forEach(function(s){if(s[0]===tix)pl.push([pi,s])})});
  var fo2=pl.filter(function(x){return PO.p[x[0]].t!==t.name});
  if(pl.length){h+='<h2 id="lp">International players</h2><p>'+lgPlural(pl.length,'club spell')+' in the league belong to players who appeared at a World Cup'+(fo2.length?', '+fo2.length+' of them by players from other countries':'')+'.'+'</p>';
    var nat={};fo2.forEach(function(x){var n=PO.p[x[0]].t;nat[n]=(nat[n]||0)+1});var nk=Object.keys(nat).sort(function(a,b){return nat[b]-nat[a]});
    if(nk.length)h+='<p>Foreign players by nationality: '+nk.slice(0,12).map(function(n){return T(n)+' ('+nat[n]+')'}).join(', ')+(nk.length>12?' and '+(nk.length-12)+' more':'')+'.</p>';
  }
  h+='<h2 id="ls">Seasons</h2><p class="lgsea">'+S.map(function(s){return SEA(t.name,s.y)}).join(' \u00b7 ')+'</p>';
  return h+'<p>See also: '+T(t.name)+' \u00b7 <a href="#iga-leagues">List of domestic gridiron leagues</a></p>'+footer();
}

/* ---- season ---- */
function viewLeagueSeason(t,y){
  var L=lgOf(t.name),title=y+' '+lgTitle(L,t.name)+' season';
  var F=lgFile(t.slug);if(!F)return lgLoading(title);
  var by=lgSeasonsOf(F),s=by[y];if(!s)return '<h1 class="t">No article</h1><p>There was no '+esc(L.n)+' season in '+y+'.</p>'+footer();
  var f=lgFinal(s),n=s.t1.length,h='<h1 class="t">'+esc(title)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var pv=by[y-1],nx=by[y+1];
  h+='<div class="hatnote">'+(pv?'\u2190 '+SEA(t.name,y-1,(y-1)+' season'):'')+(pv&&nx?' \u00b7 ':'')+(nx?SEA(t.name,y+1,(y+1)+' season')+' \u2192':'')+'</div>';
  var rows=[['League',LGL(t.name,F.n)],['Season',String(y)],['Clubs',n],['Champions','<b>'+CLB(t.name,f.w)+'</b>'],['Runners-up',CLB(t.name,f.l)],['Final',esc(F.fin)+': '+f.ws+'\u2013'+f.ls+(f.ot?' (OT)':'')],['Regular-season leader',CLB(t.name,s.t1[0][0])+' ('+s.t1[0][1]+'\u2013'+s.t1[0][2]+')']];
  if(s.rel)rows.push(['Relegated',s.rel.map(function(i){return CLB(t.name,i)}).join('<br>')]);
  if(s.pro)rows.push(['Promoted',s.pro.map(function(i){return CLB(t.name,i)}).join('<br>')]);
  var pts=0,gms=0;s.t1.forEach(function(r){pts+=r[3];gms+=r[1]+r[2]});
  rows.push(['Points per game',(2*pts/gms).toFixed(1)]);
  h+=box(esc(y+' '+F.n),'',rows);
  var ti=0;F.seasons.forEach(function(x){if(x.y<=y&&lgFinal(x).w===f.w)ti++});
  h+='<p>The <b>'+y+' '+esc(F.n)+'</b> was the '+ord(F.seasons.indexOf(s)+1)+' season of the top division of club gridiron in '+T(t.name)+'. '+lgPlural(n,'club')+' took part. '+CLB(t.name,f.w)+' won the '+esc(F.fin)+', beating '+CLB(t.name,f.l)+' '+f.ws+'\u2013'+f.ls+(f.ot?' after overtime':'')+', for '+(ti===1?'their first title':'their '+ord(ti)+' title')+'.'+(s.t1[0][0]!==f.w?' '+CLB(t.name,s.t1[0][0])+' had finished top of the regular season with a '+s.t1[0][1]+'\u2013'+s.t1[0][2]+' record.':' They had also topped the regular season with a '+s.t1[0][1]+'\u2013'+s.t1[0][2]+' record.')+'</p>';
  if(s.new)h+='<p>'+s.new.map(function(i){return CLB(t.name,i)}).join(' and ')+' joined the league this season.</p>';
  var inpo={};s.po.forEach(function(rd){rd[1].forEach(function(g){inpo[g[0]]=inpo[g[1]]=1})});
  h+='<h2 id="ss">Regular season</h2><table class="wt std"><tr><th>Pos</th><th>Club</th><th>W</th><th>L</th><th>PF</th><th>PA</th><th>PD</th></tr>'+s.t1.map(function(r,i){var pd=r[3]-r[4],cls=inpo[r[0]]?'adv':(s.rel&&s.rel.indexOf(r[0])>=0)||(s.fold&&s.fold.indexOf(r[0])>=0)?'rel':'';return '<tr class="'+cls+'"><td class="c">'+(i+1)+'</td><td class="l">'+CLB(t.name,r[0])+'</td><td class="c">'+r[1]+'</td><td class="c">'+r[2]+'</td><td class="c">'+r[3]+'</td><td class="c">'+r[4]+'</td><td class="c">'+(pd>0?'+':'')+pd+'</td></tr>'}).join('')+'</table><p><small>Green: playoff places.'+(s.rel?' Red: relegated.':'')+(s.fold?' Red: withdrew from the league.':'')+'</small></p>';
  h+='<h2 id="sp">Playoffs</h2>'+s.po.map(function(rd){return '<h3>'+esc(rd[0]==='Final'?rd[0]+' ('+F.fin+')':rd[0])+'</h3><table class="wt res">'+rd[1].map(function(g){var w=g[2]>g[3];return '<tr><td class="r"'+(w?' style="font-weight:700"':'')+'>'+CLB(t.name,g[0])+'</td><td class="c nw">'+sc(g[2],g[3],g[4])+'</td><td class="l"'+(w?'':' style="font-weight:700"')+'>'+CLB(t.name,g[1])+'</td></tr>'}).join('')+'</table>'}).join('');
  if(s.t2)h+='<h2 id="s2">'+esc(F.t2n)+'</h2><table class="wt std"><tr><th>Pos</th><th>Club</th><th>W</th><th>L</th><th>PF</th><th>PA</th></tr>'+s.t2.map(function(r,i){return '<tr class="'+(s.pro&&s.pro.indexOf(r[0])>=0?'adv':'')+'"><td class="c">'+(i+1)+'</td><td class="l">'+CLB(t.name,r[0])+'</td><td class="c">'+r[1]+'</td><td class="c">'+r[2]+'</td><td class="c">'+r[3]+'</td><td class="c">'+r[4]+'</td></tr>'}).join('')+'</table>'+(s.pro?'<p><small>Green: promoted.</small></p>':'');
  if(s.fold)h+='<p>After the season '+CLB(t.name,s.fold[0])+' withdrew from the league; '+CLB(t.name,s.join[0])+' were admitted in their place.</p>';
  return h+'<p class="lgsea">Seasons: '+F.seasons.map(function(x){return x.y===y?'<b>'+y+'</b>':SEA(t.name,x.y)}).join(' \u00b7 ')+'</p>'+footer();
}

/* ---- club ---- */
function viewClub(t,i){
  var L=lgOf(t.name),nm=L.c[i];
  var F=lgFile(t.slug);if(!F)return lgLoading(nm);
  var c=F.clubs[i],st=lgStats(F)[i],h='<h1 class="t">'+esc(c.n)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var sea=F.seasons.map(function(s){var p=s.t1.findIndex(function(r){return r[0]===i});if(p>=0)return {s:s,d:1,p:p,r:s.t1[p]};var q=(s.t2||[]).findIndex(function(r){return r[0]===i});if(q>=0)return {s:s,d:2,p:q,r:s.t2[q]};return null}).filter(Boolean);
  var lastS=sea[sea.length-1],nowIn=lastS&&lastS.s.y===F.seasons[F.seasons.length-1].y&&!c.end;
  var rows=[['Country',T(t.name)],['City',esc(c.c)],['Founded',c.f]];
  if(c.end)rows.push(['Folded',c.end+' <small>(withdrew from the league)</small>']);
  rows.push(['Stadium',esc(c.st)+'<br><small>Capacity '+c.cap.toLocaleString('en-US')+'</small>']);
  rows.push(['League',LGL(t.name,F.n)+(nowIn&&lastS.d===2?'<br><small>'+esc(F.t2n)+' in '+lastS.s.y+'</small>':'')]);
  rows.push(['Colours',swatch(c.col[1],c.col[0])+'<br>'+swatch(c.col[3],c.col[2])]);
  rows.push({h:'Honours'});rows.push([esc(F.fin)+' titles',st.ti+(st.ti?' <small>(last '+st.ys[st.ys.length-1]+')</small>':'')]);rows.push(['Runners-up',st.ru]);
  if(c.prev!=null&&F.prev)rows.push(['Previously in',LGL(F.prev,LG.L[F.prev].n)+'<br><small>'+CLB(F.prev,c.prev,'club history to 2034')+'</small>']);
  h+=box(esc(c.n),lgCrest(c),rows);
  var firstTop=sea.filter(function(x){return x.d===1})[0];
  var p='<b>'+esc(c.n)+'</b> '+(c.end?'was':'is')+' a gridiron club based in '+esc(c.c)+', '+T(t.name)+'. Founded in '+c.f+', the club '+(sea.length?'first played in the national league in '+SEA(t.name,sea[0].s.y)+(sea[0].d===2?', in the '+esc(F.t2n):'')+(firstTop&&firstTop!==sea[0]?', and reached the top division in '+SEA(t.name,firstTop.s.y):''):'has not yet played in the national league')+'. ';
  p+=(st.ti?'It has won the '+esc(F.fin)+' '+(st.ti===1?'once, in '+st.ys[0]:st.ti+' times, most recently in '+st.ys[st.ys.length-1]):'It has never won the national title'+(st.ru?', but has been runner-up '+lgPlural(st.ru,'time'):''))+'. ';
  p+='Home games are played at '+esc(c.st)+', which holds '+c.cap.toLocaleString('en-US')+' spectators. The team colours are '+esc(c.col[0].toLowerCase())+' and '+esc(c.col[2].toLowerCase())+'.';
  if(c.end)p+=' The club withdrew from the league after the '+c.end+' season.';
  h+='<p>'+p+'</p>';
  if(c.prev!=null&&F.prev)h+='<p>Until 2034 the club played in the '+LGL(F.prev,LG.L[F.prev].n)+', which covered all of '+esc(F.born)+'; its record there is on '+CLB(F.prev,c.prev,'a separate page')+'.</p>';
  if(F.kids){var kk=[];F.kids.forEach(function(k){var K=LGF[TEAM[k].slug],KL=lgOf(k);if(KL&&!KL.none){var j=KL.c.indexOf(c.n);if(j>=0)kk.push(CLB(k,j,c.n+' ('+k+')'))}});if(kk.length)h+='<p>Since 2035 the club has continued as '+kk.join(', ')+'.</p>'}
  if(sea.length){
    var tw=0,tl=0;sea.forEach(function(x){if(x.d===1){tw+=x.r[1];tl+=x.r[2]}});
    h+='<h2 id="cs">Season by season</h2><p>'+lgPlural(st.top,'season')+' in the top division'+(F.t2n?' and '+lgPlural(st.t2,'season')+' in the '+esc(F.t2n):'')+'; top-division regular-season record '+tw+'\u2013'+tl+'.</p>'+collapse('Show all '+sea.length+' seasons','<table class="wt full"><tr><th>Season</th><th>Division</th><th>Pos</th><th>W</th><th>L</th><th>PF</th><th>PA</th><th>Playoffs</th></tr>'+sea.slice().reverse().map(function(x){var pr=x.d===1?lgPoRes(x.s,i):(x.s.pro&&x.s.pro.indexOf(i)>=0?'Promoted':'\u2013'),rl=x.s.rel&&x.s.rel.indexOf(i)>=0;return '<tr'+(pr==='Champions'?' class="adv"':rl?' class="rel"':'')+'><td class="c">'+SEA(t.name,x.s.y)+'</td><td class="l">'+(x.d===1?'Top division':esc(F.t2n))+'</td><td class="c">'+ord(x.p+1)+'</td><td class="c">'+x.r[1]+'</td><td class="c">'+x.r[2]+'</td><td class="c">'+x.r[3]+'</td><td class="c">'+x.r[4]+'</td><td class="l">'+(pr||'Playoffs')+(rl?' <small>(relegated)</small>':'')+'</td></tr>'}).join('')+'</table>',sea.length<=15);
  }
  if(st.ti)h+='<h2 id="ch">Honours</h2><ul><li>'+esc(F.fin)+' ('+st.ti+'): '+st.ys.map(function(y){return SEA(t.name,y)}).join(', ')+'</li>'+(st.ru?'<li>Runners-up ('+st.ru+')</li>':'')+(st.rs?'<li>Regular-season leaders ('+st.rs+')</li>':'')+'</ul>';
  h+=ccClubSection(t.name,i);
  var tix=LG.order.indexOf(t.name),pl=[];LG.pc.forEach(function(sts,pi){sts.forEach(function(s){if(s[0]===tix&&s[1]===i)pl.push([pi,s])})});
  if(pl.length){pl.sort(function(a,b){return a[1][2]-b[1][2]});h+='<h2 id="cp">Notable players</h2><p>Players who appeared at an IGA World Cup while at the club or during their career:</p><table class="wt full"><tr><th>Player</th><th>Pos.</th><th>Nationality</th><th>At the club</th><th>World Cups</th></tr>'+pl.map(function(x){var p=PO.p[x[0]];return '<tr><td class="l">'+OP(x[0])+'</td><td class="c">'+esc(p.pos)+'</td><td class="l">'+T(p.t)+'</td><td class="c nw">'+x[1][2]+'\u2013'+x[1][3]+'</td><td class="l">'+p.e.map(function(e){return e[0]}).join(', ')+'</td></tr>'}).join('')+'</table>'}
  return h+'<p>See also: '+LGL(t.name,F.n)+' \u00b7 '+T(t.name)+'</p>'+footer();
}

/* ---- pieces for other pages ---- */
function lgTeamSection(t){
  var L=lgOf(t.name);if(!L)return '';
  var tix=LG.order.indexOf(t.name),abroad=0,home=0,where={};
  LG.pc.forEach(function(sts,pi){if(PO.p[pi].t!==t.name)return;sts.forEach(function(s){if(s[0]===tix)home++;else{abroad++;var n=LG.order[s[0]];where[n]=(where[n]||0)+1}})});
  var wk=Object.keys(where).sort(function(a,b){return where[b]-where[a]}).slice(0,4);
  var h='<h2 id="dl">Domestic league</h2>';
  if(L.none)h+='<p>'+esc(t.name)+' has no domestic league. '+esc(L.text)+'</p>';
  else{
    h+='<div class="hatnote">Main article: '+LGL(t.name)+'</div><p>The national club competition is the '+LGL(t.name,L.n)+', '+(L.e?'played from '+L.f+' to '+L.e:'first played in '+L.f)+'. It is '+(L.lvl==='Amateur'?'an amateur':'a '+L.lvl.toLowerCase())+' league with '+L.nc+' clubs'+(L.t2?' and a second division below it':'')+'. '+(L.e?'The last champions were ':'The '+L.ch[0]+' champions are ')+CLB(t.name,L.ch[1])+'; '+CLB(t.name,L.tt[0][0])+' have won the most titles ('+L.tt[0][1]+').</p>';
  }
  if(!L.none)h+=ccTeamLine(t.name);
  if(home+abroad)h+='<p>Of the club spells of the federation\u2019s World Cup players, '+home+' were at home and '+abroad+' abroad'+(wk.length?', mostly in '+wk.map(function(n){return LGL(n,lgOf(n).n)+' ('+where[n]+')'}).join(', '):'')+'.</p>';
  return h;
}
function lgPlayerRows(pi){
  if(!LG)return [];var sts=LG.pc[pi]||[];if(!sts.length)return [];
  return [{h:'Club career'}].concat(sts.map(function(s){var n=LG.order[s[0]];return [s[2]+'\u2013'+s[3],CLB(n,s[1])+(PO.p[pi].t!==n?' <small>('+esc(n)+')</small>':'')]}));
}
function lgPlayerText(pi){
  var sts=LG&&LG.pc[pi]||[];if(!sts.length)return '';var p=PO.p[pi];
  return '<h2>Club career</h2><p>'+sts.map(function(s,k){var n=LG.order[s[0]],L=lgOf(n);return (k?'From '+s[2]+' the player was with ':'At club level '+esc(p.n)+' played for ')+CLB(n,s[1])+' in the '+LGL(n,L.n)+(n!==p.t?' in '+T(n):'')+(k?' until '+s[3]:' from '+s[2]+' to '+s[3])}).join('. ')+'.</p>';
}
function lgSearch(v,pages){
  if(!LG||v.length<3)return;
  var k=0;LG.order.forEach(function(n){var L=LG.L[n];if(L.none||!TEAM[n])return;if(L.n.toLowerCase().indexOf(v)>=0&&k<5){pages.push([lgTitle(L,n),'league-'+TEAM[n].slug]);k++}});
  var j=0;LG.order.forEach(function(n){var L=LG.L[n];if(L.none||!TEAM[n])return;L.c.forEach(function(c,i){if(j<6&&c.toLowerCase().indexOf(v)>=0){pages.push([c+' ('+n+')','club-'+TEAM[n].slug+'-'+i]);j++}})});
  if('domestic leagues'.indexOf(v)===0||'club leagues'.indexOf(v)===0)pages.push(['List of domestic gridiron leagues','iga-leagues']);
}
function lgRoute(hsh){
  var m;if(!LG)return null;
  if(hsh==='iga-leagues')return viewLeagues();
  if((m=hsh.match(/^league-(.+)-(\d{4})$/))&&BYSLUG[m[1]]&&lgOf(BYSLUG[m[1]].name)&&!lgOf(BYSLUG[m[1]].name).none)return viewLeagueSeason(BYSLUG[m[1]],+m[2]);
  if((m=hsh.match(/^league-(.+)$/))&&BYSLUG[m[1]]&&lgOf(BYSLUG[m[1]].name))return viewLeague(BYSLUG[m[1]]);
  if((m=hsh.match(/^club-(.+)-(\d+)$/))&&BYSLUG[m[1]]){var L=lgOf(BYSLUG[m[1]].name);if(L&&!L.none&&L.c[+m[2]]!=null)return viewClub(BYSLUG[m[1]],+m[2])}
  return null;
}
function lgCrumb(hsh,A){
  var m;
  if(hsh==='iga-leagues'){A('Domestic leagues',null);return true}
  if(m=hsh.match(/^league-(.+)-(\d{4})$/)){var t=BYSLUG[m[1]];if(!t)return false;A('Domestic leagues','iga-leagues');A(lgOf(t.name).n,'league-'+t.slug);A(m[2]+' season',null);return true}
  if(m=hsh.match(/^league-(.+)$/)){var t2=BYSLUG[m[1]];if(!t2)return false;A('Domestic leagues','iga-leagues');A(lgOf(t2.name).none?t2.name:lgOf(t2.name).n,null);return true}
  if(m=hsh.match(/^club-(.+)-(\d+)$/)){var t3=BYSLUG[m[1]];if(!t3)return false;var L=lgOf(t3.name);A('Domestic leagues','iga-leagues');A(L.n,'league-'+t3.slug);A(L.c[+m[2]],null);return true}
  return false;
}
