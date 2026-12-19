/* ---------------- router ---------------- */
function route(){
  var hsh=location.hash.slice(1)||'home';
  if(hsh==='iga-randommatch'){randomMatch();return}
  if(hsh==='iga-random'){var t=DATA.teams[Math.floor(Math.random()*DATA.teams.length)];location.hash=t.slug;return}
  var h=pageHtml(hsh);
  if(/^iga-changes(\?|$)/.test(hsh))hsh='iga-changes';
  if(/^rchist-/.test(hsh))hsh=hsh.replace(/\?.*$/,'');
  $('#main').innerHTML=h;
  chrome(hsh);
  cuBind(hsh);
  window.scrollTo(0,0);
}
/* the HTML of any page, also used to rebuild an article's text for history diffs */
function pageHtml(hsh){
  var h='';
  if(hsh==='home')h=viewHome();
  else if(hsh==='iga-members')h=viewMembers();
  else if(/^iga-ranking(-\d{4})?$/.test(hsh)){var ry=hsh.match(/(\d{4})$/);h=viewRanking(ry?+ry[1]:LASTY)}
  else if(hsh==='iga-wc2030')h=viewWC();
  else if(hsh==='iga-wchist')h=viewWCHist();
  else if(hsh==='iga-wcrecords')h=viewWCRecords();
  else if(/^wcteam-.+$/.test(hsh)&&BYSLUG[hsh.slice(7)])h=viewWCTeam(BYSLUG[hsh.slice(7)]);
  else if(hsh==='iga-gov')h=viewGov();
  else if(hsh==='iga-committees')h=viewCommittees();
  else if(hsh==='iga-discipline')h=viewDiscipline();
  else if(hsh==='iga-controversies')h=viewControversies();
  else if(/^ctrv-[\w-]+$/.test(hsh)&&dmById(hsh.slice(5)))h=viewDrama(hsh.slice(5));
  else if(hsh==='iga-halloffame')h=viewHoF();
  else if(/^gm-\w+-\d+$/.test(hsh)){var gmm=hsh.match(/^gm-(\w+)-(\d+)$/);h=viewGM(gmm[1],+gmm[2])}
  else if(/^cup2032-\w+$/.test(hsh)&&EX.next.cups[hsh.slice(8)])h=viewCup32(hsh.slice(8),2032);
  else if(/^cup2036-\w+$/.test(hsh)&&EX.next38.cups[hsh.slice(8)])h=viewCup32(hsh.slice(8),2036);
  else if(/^cup2040-\w+$/.test(hsh)&&EX.next42.cups[hsh.slice(8)])h=viewCup32(hsh.slice(8),2040);
  else if(/^cup2044-\w+$/.test(hsh)&&EX.next46.cups[hsh.slice(8)])h=viewCup32(hsh.slice(8),2044);
  else if(/^cup2048-\w+$/.test(hsh)&&EX.next50.cups[hsh.slice(8)])h=viewCup32(hsh.slice(8),2048);
  else if(/^cup\d{4}-[A-Z]+$/.test(hsh)&&EX.early.cups[hsh.slice(8)])h=viewCupEd(hsh.slice(8),+hsh.slice(3,7));
  else if(hsh==='iga-wc2034')h=viewWC2034();
  else if(hsh==='iga-wc2038')h=viewWC2038();
  else if(hsh==='iga-wc2038-qual')h=viewWC2038Qual();
  else if(hsh==='iga-wc2042')h=viewWC2042();
  else if(hsh==='iga-wc2042-qual')h=viewWC2042Qual();
  else if(hsh==='iga-wc2046')h=viewWC2046();
  else if(hsh==='iga-wc2046-qual')h=viewWC2046Qual();
  else if(hsh==='iga-wc2050')h=viewWC2050();
  else if(hsh==='iga-wc2050-qual')h=viewWC2050Qual();
  else if(hsh==='iga-wcdebuts')h=viewWCDebuts();
  else if(hsh==='iga-wc2034-qual')h=viewWC2034Qual();
  else if(/^wc-\d{4}$/.test(hsh))h=viewWCEd(+hsh.slice(3));
  else if(hsh==='iga-wc2030-groups')h=viewWCGroups();
  else if(hsh==='iga-wc2030-ko')h=viewWCKo();
  else if(hsh==='iga-wc2030-awards')h=viewWCAwards();
  else if(hsh==='iga-wc2030-qual')h=viewWCQual();
  else if(hsh==='iga-champcup')h=viewChampCup();
  else if(hsh==='iga-cross')h=viewCross();
  else if(/^iga-onthisday(-\d\d-\d\d)?$/.test(hsh))h=viewOnThisDay(hsh.length>14?hsh.slice(14):null);
  else if(hsh==='iga-venues')h=viewVenues();
  else if(/^stad-\d+$/.test(hsh))h=viewVenue(+hsh.slice(5))||'';
  else if(hsh==='iga-referees')h=viewRefs();
  else if(/^ref-\d+$/.test(hsh))h=viewRef(+hsh.slice(4))||'';
  else if(hsh==='iga-managers')h=viewMgrs();
  else if(/^mgr-\d+$/.test(hsh))h=viewMgr(+hsh.slice(4))||'';
  else if(hsh==='iga-rivalries')h=viewRivalries();
  else if(/^vs-.+--.+$/.test(hsh)&&BYSLUG[hsh.slice(3).split('--')[0]]&&BYSLUG[hsh.slice(3).split('--')[1]])h=viewVs(BYSLUG[hsh.slice(3).split('--')[0]].name,BYSLUG[hsh.slice(3).split('--')[1]].name);
  else if(hsh==='iga-history')h=viewHistory();
  else if(/^year-(199[7-9]|20[0-5]\d)$/.test(hsh)&&+hsh.slice(5)<=LASTY)h=viewYear(+hsh.slice(5));
  else if(/^ic-\d{4}$/.test(hsh)&&icOf(+hsh.slice(3)))h=viewIC(+hsh.slice(3));
  else if(/^gc-\d{4}$/.test(hsh)&&gcOf(+hsh.slice(3)))h=viewGC(+hsh.slice(3));
  else if(/^xc-\d+$/.test(hsh))h=viewPair(+hsh.slice(3));
  else if(/^nl-\w+$/.test(hsh)&&EX.more[hsh.slice(3)])h=viewNL(hsh.slice(3));
  else if(/^cc-\w+$/.test(hsh)&&EX.more[hsh.slice(3)]&&EX.more[hsh.slice(3)].challenge)h=viewChallenge(hsh.slice(3));
  else if(/^sc-\w+$/.test(hsh)&&EX.more[hsh.slice(3)])h=viewSuper(hsh.slice(3));
  else if(hsh==='iga-h2h')h=viewH2H();
  else if(hsh==='iga-honours')h=viewHonours();
  else if(hsh==='iga-timeline')h=viewTimeline();
  else if(hsh==='iga-glossary')h=viewGlossary();
  else if(/^iga-changes(\?|$)/.test(hsh))h=viewChanges(hsh.slice(11));
  else if(hsh==='iga-updates')h=viewUpdates();
  else if(/^rchist-.+/.test(hsh))h=viewPageHist(hsh.slice(7));
  else if(/^talk-.+/.test(hsh))h=viewTalk(hsh.slice(5));
  else if(/^contribs-.+/.test(hsh))h=viewContribs(hsh.slice(9));
  else if(/^rcdiff-\d+(\/.+)?$/.test(hsh)&&(h=viewRcDiff(+hsh.slice(7).split('/')[0],hsh.split('/').slice(1).join('/')||null))){}
  else if(hsh==='iga-annual')h=viewAnnIndex();
  else if(/^ann-\d+$/.test(hsh)&&EX.annual.some(function(x){return x.id===+hsh.slice(4)}))h=viewAnn(+hsh.slice(4));
  else if(hsh==='iga-series')h=viewSeriesIndex();
  else if(/^series-\d+$/.test(hsh)&&EX.series.some(function(x){return x.id===+hsh.slice(7)}))h=viewSeries(+hsh.slice(7));
  else if(hsh==='iga-regional')h=viewRegIndex();
  else if(/^reg-\d+$/.test(hsh)&&EX.regional.some(function(x){return x.id===+hsh.slice(4)}))h=viewReg(+hsh.slice(4));
  else if(hsh==='iga-friendlies')h=viewFriendlies();
  else if(/^iga-friendlies-(19|20)\d\d$/.test(hsh))h=viewFriendlies(hsh.slice(15));
  else if(hsh==='iga')h=viewIGA();
  else if(hsh==='iga-rules')h=viewRules();
  else if(hsh==='iga-cups')h=viewCups();
  else if(hsh==='iga-stadiums')h=viewStadiums();
  else if(hsh==='iga-players')h=viewPlayers();
  else if(hsh==='iga-records')h=viewRecords();
  else if(hsh.indexOf('stadium-')===0&&DATA.stadiums.some(function(x){return x.slug===hsh.slice(8)}))h=viewStadium(DATA.stadiums.filter(function(x){return x.slug===hsh.slice(8)})[0]);
  else if(/^match-\d+$/.test(hsh)&&DATA.games[+hsh.slice(6)])h=viewMatch(+hsh.slice(6));
  else if(/^pl-\d+$/.test(hsh)&&DATA.players[+hsh.slice(3)])h=viewPlayer(+hsh.slice(3));
  else if(/^opl-\d+$/.test(hsh)&&PO.p[+hsh.slice(4)])h=viewOPlayer(+hsh.slice(4));
  else if(/^wcaw-\d{4}$/.test(hsh)&&PO.aw[hsh.slice(5)])h=viewWCAw(+hsh.slice(5));
  else if(/^wcsq-\d{4}(-.+)?$/.test(hsh)&&(h=viewWCSquads(+hsh.slice(5,9),hsh.slice(10)||null))){}
  else if(/^wcgroup-[A-L]$/.test(hsh))h=viewWCGroup(hsh.slice(8));
  else if(hsh.indexOf('conf-')===0&&DATA.confeds[hsh.slice(5)])h=viewConf(hsh.slice(5));
  else if(hsh.indexOf('cup-')===0&&DATA.cups[hsh.slice(4)])h=viewCup(hsh.slice(4));
  else if((h=terRoute(hsh))){}
  else if((h=ccRoute(hsh))){}
  else if((h=cuRoute(hsh))){}
  else if((h=lgRoute(hsh))){}
  else if(BYSLUG[hsh])h=BYSLUG[hsh].born?viewBorn(BYSLUG[hsh]):viewTeam(BYSLUG[hsh]);
  else h='<h1 class="t">No article</h1><p>There is no page with this title. Try the search box or the <a href="#home">main page</a>.</p>';
  return h;
}
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[data-sc]');
  if(a){e.preventDefault();var el=document.getElementById(a.getAttribute('data-sc'));if(el)el.scrollIntoView()}
});
function search(){
  var v=$('#q').value.trim().toLowerCase(),s=$('#sug');
  if(!v){s.style.display='none';return}
  var r=DATA.teams.filter(function(t){return t.name.toLowerCase().indexOf(v)>=0}).slice(0,10);
  var pl=[];if(v.length>=2)for(var pi=0;pi<PO.p.length&&pl.length<8;pi++){if(PO.p[pi].n.toLowerCase().indexOf(v)>=0)pl.push(pi)}
  var pages=[['On this day','iga-onthisday'],['Random match','iga-randommatch'],['Rivalries','iga-rivalries'],['Stadiums','iga-venues'],['Referees','iga-referees'],['Head coaches','iga-managers'],['History of the IGA','iga-history'],['Cross-confederation tournaments','iga-cross'],['Intercontinental Cup','iga-cross'],['Global Challenge','iga-cross'],['Annual friendly championships','iga-annual'],['IGA presidents and congresses','iga-gov'],['IGA committees','iga-committees'],['Disciplinary rulings','iga-discipline'],['IGA Hall of Fame','iga-halloffame'],['Friendly series','iga-series'],['Regional tournaments','iga-regional'],['International friendlies','iga-friendlies'],['About the IGA','iga'],['Laws of international play','iga-rules'],['World Cup records and statistics','iga-wcrecords'],['All-time World Cup records','iga-wcrecords'],['World Cup medal table','iga-wcrecords'],['World Cup history','iga-wchist'],['2030 World Cup records','iga-records'],['World Cup stadiums','iga-stadiums'],['Confederation championships','iga-cups'],['IGA ranking','iga-ranking'],['List of member federations','iga-members'],['Create a competition','iga-custom-new'],['My competitions','iga-custom'],['Custom competitions','iga-custom']].filter(function(p){return p[0].toLowerCase().indexOf(v)>=0});
  EX.annual.forEach(function(a){if(a.name.toLowerCase().indexOf(v)>=0)pages.push([a.name,'ann-'+a.id])});
  WCYEARS.forEach(function(y){var lb=y+' IGA World Cup';if(lb.toLowerCase().indexOf(v)>=0||('world cup '+y).indexOf(v)>=0)pages.push([lb,wcLink(y)])});
  var vs=v.split(/\s+(?:vs?\.?|versus)\s+/);if(vs.length===2&&vs[0]&&vs[1]){var fa=function(q){return DATA.teams.filter(function(t){return t.name.toLowerCase().indexOf(q)===0})[0]},ta=fa(vs[0]),tb=fa(vs[1]);if(ta&&tb&&ta!==tb)pages.unshift([ta.name+' v '+tb.name+' (head-to-head)','vs-'+ta.slug+'--'+tb.slug])}
  if(v.length>=3){DATA.teams.forEach(function(t){if(t.name.toLowerCase().indexOf(v)===0&&wcAll().T[t.name])pages.push([t.name+' at the IGA World Cup','wcteam-'+t.slug])});HIST.s.filter(function(x){return x.n.toLowerCase().indexOf(v)>=0}).slice(0,5).forEach(function(x){pages.push([x.n+' ('+x.c+')','stad-'+x.id])});HIST.r.filter(function(x){return x.name.toLowerCase().indexOf(v)>=0}).slice(0,3).forEach(function(x){pages.push([x.name+' (referee)','ref-'+x.i])});MGR.filter(function(x){return x.n.toLowerCase().indexOf(v)>=0}).slice(0,4).forEach(function(x){pages.push([x.n+' (head coach)','mgr-'+x.id])});var yy=v.match(/^(?:year )?(19\d\d|20[0-3]\d)$/);if(yy&&+yy[1]>=1997&&+yy[1]<=2038)pages.push([yy[1]+' in the IGA','year-'+yy[1]])}
  DATA.order.forEach(function(c){var M=EX.more[c];[[c+' Nations League','nl-'+c],[M.challenge&&M.challenge.name,'cc-'+c],[M.supercup.name,'sc-'+c]].forEach(function(x){if(x[0]&&x[0].toLowerCase().indexOf(v)>=0)pages.push([x[0],x[1]])})});
  if('champions cup'.indexOf(v)>=0)pages.push(['IGA Champions Cup 2029','iga-champcup']);
  EX.series.forEach(function(r){if(r.name.toLowerCase().indexOf(v)>=0)pages.push([r.name+' '+r.year,'series-'+r.id])});
  EX.regional.forEach(function(r){if(r.name.toLowerCase().indexOf(v)>=0)pages.push([r.name+' '+r.year,'reg-'+r.id])});
  DATA.stadiums.forEach(function(x){if(x.name.toLowerCase().indexOf(v)>=0||x.city.toLowerCase().indexOf(v)>=0)pages.push([x.name,'stadium-'+x.slug])});
  DRAMA.articles.forEach(function(a){if(a.title.toLowerCase().indexOf(v)>=0)pages.push([a.title,'ctrv-'+a.id])});lgSearch(v,pages);terSearch(v,pages);ccSearch(v,pages);cuAll().forEach(function(c){if(c.name.toLowerCase().indexOf(v)>=0)pages.push([c.name+' (my competition)','cust-'+c.id])});if('controversies'.indexOf(v)===0)pages.push(['IGA controversies','iga-controversies']);
  ['UGOA','EAGU'].forEach(function(c){if(c.toLowerCase().indexOf(v)>=0||cname(c).toLowerCase().indexOf(v)>=0)pages.push([cname(c),'conf-'+c])});
  DATA.order.forEach(function(c){if(c.toLowerCase().indexOf(v)>=0||cname(c).toLowerCase().indexOf(v)>=0)pages.push([cname(c),'conf-'+c])});
  Object.keys(EX.next50.cups).forEach(function(c){if(cupName(c).toLowerCase().indexOf(v)>=0)pages.push([cupName(c),'cup2048-'+c])});
  s.innerHTML=pages.map(function(p){return '<a href="#'+p[1]+'">'+esc(p[0])+'</a>'}).join('')+r.map(function(t){return '<a href="#'+t.slug+'">'+flagImg(t.flag)+esc(t.name)+'</a>'}).join('')+pl.map(function(i){var p=PO.p[i];return '<a href="#opl-'+i+'">'+esc(p.n)+' <span style="color:var(--muted)">('+esc(p.t)+', '+p.e.map(function(e){return e[0]}).join(', ')+')</span></a>'}).join('')||'<a>No results</a>';
  s.style.display='block';
}
$('#q').addEventListener('input',search);
$('#q').addEventListener('keydown',function(e){
  var items=[].slice.call(document.querySelectorAll('#sug a[href]')),cur=items.findIndex(function(a){return a.classList.contains('act')});
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!items.length)return;if(cur>=0)items[cur].classList.remove('act');cur=e.key==='ArrowDown'?(cur+1)%items.length:(cur<=0?items.length-1:cur-1);items[cur].classList.add('act');items[cur].scrollIntoView({block:'nearest'})}
  else if(e.key==='Escape'){$('#sug').style.display='none'}
  else if(e.key==='Enter'){var a=items[cur>=0?cur:0];if(a){location.hash=a.getAttribute('href').slice(1);$('#sug').style.display='none';$('#q').value='';$('#q').blur()}}
});
document.addEventListener('click',function(e){if(!e.target.closest('#sug')&&e.target.id!=='q')$('#sug').style.display='none'});
$('#sug').addEventListener('click',function(){$('#sug').style.display='none';$('#q').value=''});
Promise.all([fetch('data/members-and-wc2034.json').then(function(r){return r.json()}),fetch('data/flags.json').then(function(r){return r.json()}),fetch('data/matches-2026-2050.json').then(function(r){return r.json()}),fetch('data/wc2034-details.json').then(function(r){return r.json()}),fetch('data/match-index.json').then(function(r){return r.json()}),fetch('data/home-stadiums.json').then(function(r){return r.json()}),fetch('data/matches-1998-2025.json').then(function(r){return r.json()}),fetch('data/players.json').then(function(r){return r.json()}),fetch('data/governance.json').then(function(r){return r.json()}),fetch('data/cross-confederation.json').then(function(r){return r.json()}),fetch('data/venues-and-officials.json').then(function(r){return r.json()}),fetch('data/coaches.json').then(function(r){return r.json()}),fetch('data/match-scorers.json').then(function(r){return r.json()}),fetch('data/match-dates.json').then(function(r){return r.json()}),fetch('data/leagues/index.json').then(function(r){return r.json()}),fetch('data/territorial.json').then(function(r){return r.json()})]).then(function(x){
  DATA=x[0];FLAGS=x[1];EX=x[2];DET=x[3];DX.idx=x[4];DX.home=x[5];
  (function(P){
    EX.friendlies=P.friendlies.concat(EX.friendlies);
    EX.regional=EX.regional.concat(P.regional).sort(function(a,b){return a.year-b.year||a.id-b.id});
    EX.series=EX.series.concat(P.series).sort(function(a,b){return a.year-b.year||a.id-b.id});
    EX.annual.forEach(function(a){a.editions=(P.annual[a.id]||[]).concat(a.editions)});
  })(x[6]);
  GOV=x[8];XC=x[9];HIST=x[10];MGR=x[11];SCR=x[12];DATES=x[13]||{};extraInit();PO=x[7];PO.p.forEach(function(p,i){(OPT[p.t]=OPT[p.t]||[]).push(i);if(p.p30!==null)OPL30[p.p30]=i});
  EX.friendlies.forEach(function(f){(FRT[f[1]]=FRT[f[1]]||[]).push({d:f[0],o:f[2],pf:f[3],pa:f[4],ot:f[5],home:true});(FRT[f[2]]=FRT[f[2]]||[]).push({d:f[0],o:f[1],pf:f[4],pa:f[3],ot:f[5],home:false})});
  EX.annual.forEach(function(a){a.teams.forEach(function(t){(ANNT[t]=ANNT[t]||[]).push(a)})});
  EX.series.forEach(function(r){[r.a,r.b].forEach(function(t){(SERT[t]=SERT[t]||[]).push(r)})});
  EX.regional.forEach(function(r){r.teams.forEach(function(t){(REGT[t]=REGT[t]||[]).push(r)})});
  DATA.teams.forEach(function(t){TEAM[t.name]=t;BYSLUG[t.slug]=t});DATA.games.forEach(function(g,i){g.i=i});
  DATA.teams.slice().sort(function(a,b){return b.rating-a.rating}).forEach(function(t,i){RANK[t.name]=i+1});
  terInit(x[15]);buildAll();
  EX.split.teams.forEach(function(n){DATA.teams.push(n);TEAM[n.name]=n;BYSLUG[n.slug]=n;var p=TEAM[n.born];p.gone=EX.split.year;(p.into=p.into||[]).push(n.name)});
  lgInit(x[14]);
  fetch('data/clubcups/index.json').then(function(r){return r.json()}).then(function(d){ccInit(d);if(/^(iga-clubs|ccc-|ccm-|club-|league-|year-)/.test(location.hash.slice(1))||BYSLUG[location.hash.slice(1)])route()}).catch(function(){ccInit(null)});
  $('#sideconf').innerHTML=DATA.corder.map(function(c){return '<a href="#conf-'+c+'"><span class="sw" style="background:'+ccol(c)+';width:10px;height:10px"></span>'+esc(c==='NONE'?'Unassigned':c)+'</a>'}).join('')+'<a href="#conf-UAFA" title="Until 2030">UAFA (old)</a>';
  window.addEventListener('hashchange',route);route();
}).catch(function(e){$('#main').innerHTML='<p>Could not load data: '+esc(e)+'</p>'});
