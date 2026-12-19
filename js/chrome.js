/* ---------------- chrome: breadcrumbs, navboxes, toc, sorting ---------------- */
function nbx(title,rows,open){
  return '<details class="nbx"'+(open?' open':'')+'><summary>'+title+'</summary>'+rows.map(function(r){return '<div class="row"><div class="lab">'+r[0]+'</div><div class="it">'+r[1]+'</div></div>'}).join('')+'</details>';
}
function igaNavbox(){
  return nbx('<a href="#iga">International Gridiron Association</a>',[
    ['About','<a href="#iga">About the IGA</a><a href="#iga-rules">Laws of play</a><a href="#iga-members">Federations</a><a href="#iga-ranking">Ranking</a>'],
    ['Competitions','<a href="#iga-wc2030">World Cup</a><a href="#iga-cups">Confederation cups</a><a href="#iga-cross">Cross-confederation</a><a href="#iga-regional">Regional tournaments</a><a href="#iga-series">Friendly series</a><a href="#iga-annual">Annual friendlies</a><a href="#iga-territorial">Territorial championships</a><a href="#iga-clubs">Club championships</a><a href="#iga-friendlies">Friendlies</a>'],
    ['Confederations',DATA.corder.map(function(c){return '<a href="#conf-'+c+'">'+c+'</a>'}).join('')+'<a href="#conf-UAFA">UAFA (until 2030)</a>'],
    ['2030 World Cup','<a href="#iga-wc2030-groups">Groups</a><a href="#iga-wc2030-ko">Knockout</a><a href="#iga-wc2030-qual">Qualification</a><a href="#iga-wc2030-awards">Awards</a><a href="#iga-records">Records</a><a href="#iga-stadiums">Stadiums</a><a href="#iga-players">Players</a>']
  ],false);
}
function confNavbox(c){
  var m=members(c).slice().sort(function(a,b){return a.name<b.name?-1:1});
  return nbx('<a href="#conf-'+c+'">'+esc(cname(c))+'</a> members',[['Federations ('+m.length+')',m.map(function(t){return '<a href="#'+t.slug+'">'+flagImg(t.flag)+esc(t.name)+'</a>'}).join('')]],false);
}
function crumbOf(hsh){
  var H=[['Main page','home']];
  function A(t,h){H.push([t,h])}
  function tm(n){var t=TEAM[n];return t?[t.name,t.slug]:[n,'home']}
  if(hsh==='home')return [];
  var m;
  if(lgCrumb(hsh,A))return H;
  if(/^(rchist|contribs|rcdiff)-/.test(hsh)){A('Recent changes','iga-changes');A(/^rchist/.test(hsh)?'Revision history':/^contribs/.test(hsh)?'User contributions':'Difference between revisions',null);return H}
  if(BYSLUG[hsh]){var t=BYSLUG[hsh];A('Member federations','iga-members');A(t.cur,'conf-'+t.cur);A(t.name,null)}
  else if(hsh.indexOf('conf-')===0){A('Member federations','iga-members');A(hsh.slice(5)==='NONE'?'Unassigned':hsh.slice(5),null)}
  else if(hsh.indexOf('cup-')===0){A('Confederation cups','iga-cups');A(DATA.cups[hsh.slice(4)].name,null)}
  else if(m=hsh.match(/^(nl|cc|sc)-(\w+)$/)){A('Confederation cups','iga-cups');A(m[2],'conf-'+m[2]);A(m[1]==='nl'?m[2]+' Nations League':m[1]==='cc'?m[2]+' Challenge Cup':m[2]+' Super Cup',null)}
  else if(m=hsh.match(/^reg-(\d+)$/)){A('Regional tournaments','iga-regional');A(EX.regional.filter(function(x){return x.id===+m[1]})[0].name,null)}
  else if(m=hsh.match(/^stad-(\d+)$/)){A('Stadiums','iga-venues');A(HIST.s[+m[1]-1].n,null)}
  else if(m=hsh.match(/^ref-(\d+)$/)){A('Referees','iga-referees');A(HIST.r.filter(function(x){return x.i===+m[1]})[0].name,null)}
  else if(m=hsh.match(/^mgr-(\d+)$/)){A('Head coaches','iga-managers');A(MGR.filter(function(x){return x.id===+m[1]})[0].n,null)}
  else if(m=hsh.match(/^vs-(.+)--(.+)$/)){A('Rivalries','iga-rivalries');A((BYSLUG[m[1]]||{}).name+' v '+(BYSLUG[m[2]]||{}).name,null)}
  else if(hsh==='iga-history'){A('History of the IGA',null)}
  else if(hsh==='iga-wcrecords'){A('World Cup history','iga-wchist');A('Records and statistics',null)}
  else if(m=hsh.match(/^wcteam-(.+)$/)){A('World Cup history','iga-wchist');A(BYSLUG[m[1]].name,null)}
  else if(m=hsh.match(/^year-(\d{4})$/)){A('History of the IGA','iga-history');A(m[1],null)}
  else if(hsh==='iga-cross'){A('Cross-confederation tournaments',null)}
  else if(m=hsh.match(/^(ic|gc)-(\d{4})$/)){A('Cross-confederation tournaments','iga-cross');A(m[2]+(m[1]==='ic'?' Intercontinental Cup':' Global Challenge'),null)}
  else if(m=hsh.match(/^xc-(\d+)$/)){A('Cross-confederation tournaments','iga-cross');A(XC.pairs.filter(function(x){return x.id===+m[1]})[0].name,null)}
  else if(m=hsh.match(/^series-(\d+)$/)){A('Friendly series','iga-series');A(EX.series.filter(function(x){return x.id===+m[1]})[0].name,null)}
  else if(terCrumb(hsh,A)){}
  else if(ccCrumb(hsh,A)){}
  else if(m=hsh.match(/^ann-(\d+)$/)){A('Annual friendlies','iga-annual');A(EX.annual.filter(function(x){return x.id===+m[1]})[0].name,null)}
  else if(m=hsh.match(/^match-(\d+)$/)){var g=DATA.games[+m[1]];A('2030 World Cup','iga-wc2030');A(g.stage==='Group'?'Group '+g.group:g.stage,g.stage==='Group'?'wcgroup-'+g.group:'iga-wc2030-ko');A(g.a+' vs '+g.b,null)}
  else if(m=hsh.match(/^opl-(\d+)$/)){var op=PO.p[+m[1]],q2=tm(op.t);A('World Cup history','iga-wchist');A(q2[0],q2[1]);A(op.n,null)}
  else if(m=hsh.match(/^wcaw-(\d{4})$/)){A('World Cup history','iga-wchist');A(m[1]+' World Cup',wcLink(m[1]));A('Awards',null)}
  else if(m=hsh.match(/^wcsq-(\d{4})(?:-(.+))?$/)){A('World Cup history','iga-wchist');A(m[1]+' World Cup',wcLink(m[1]));if(m[2]&&BYSLUG[m[2]]){A('Squads','wcsq-'+m[1]);A(BYSLUG[m[2]].name,null)}else A('Squads',null)}
  else if(m=hsh.match(/^pl-(\d+)$/)){var p=DATA.players[+m[1]];A('2030 World Cup','iga-wc2030');A('Players','iga-players');var q=tm(p.team);A(q[0],q[1]);A(p.name,null)}
  else if(hsh.indexOf('stadium-')===0){A('2030 World Cup','iga-wc2030');A('Stadiums','iga-stadiums');A(DATA.stadiums.filter(function(x){return x.slug===hsh.slice(8)})[0].name,null)}
  else if(m=hsh.match(/^gm-(\w+)-(\d+)$/)){var sp3=compSpec(m[1]);if(sp3){A(sp3.title,sp3.link);var e3=sp3.G[+m[2]];if(e3)A(e3.r[0]+' vs '+e3.r[1],null)}else A('Match',null)}
  else if(m=hsh.match(/^cup(20(?:0[48]|1[26]|2[04]))-([A-Z]+)$/)){A('Confederation cups','iga-cups');A(m[2],'conf-'+m[2]);A(m[1]+' championship',null)}
  else if(m=hsh.match(/^cup(2032|2036|2040|2044|2048)-(\w+)$/)){A('Confederation cups','iga-cups');A(m[2],'conf-'+m[2]);A(m[1]+' championship',null)}
  else if(m=hsh.match(/^wc-(\d{4})$/)){A('World Cup history','iga-wchist');A(m[1]+' World Cup',null)}
  else if(m=hsh.match(/^ctrv-(.+)$/)){A('Controversies','iga-controversies');A(dmById(m[1])?dmById(m[1]).title:hsh,null)}
  else if(m=hsh.match(/^wcgroup-([A-L])$/)){A('2030 World Cup','iga-wc2030');A('Groups','iga-wc2030-groups');A('Group '+m[1],null)}
  else{
    var L={'iga-changes':'Recent changes','iga-updates':'IGAwiki updates','iga':'About the IGA','iga-rules':'Laws of play','iga-members':'Member federations','iga-ranking':'IGA ranking','iga-cups':'Confederation cups','iga-regional':'Regional tournaments','iga-series':'Friendly series','iga-annual':'Annual friendlies','iga-friendlies':'Friendlies','iga-stadiums':'Stadiums','iga-players':'Players','iga-records':'Records','iga-wc2030':'2030 World Cup','iga-wchist':'World Cup history','iga-gov':'Presidents and congresses','iga-venues':'Stadiums','iga-onthisday':'On this day','iga-rivalries':'Rivalries','iga-referees':'Referees','iga-managers':'Head coaches','iga-committees':'Committees','iga-discipline':'Disciplinary rulings','iga-controversies':'Controversies','iga-halloffame':'Hall of fame','iga-wc2034':'2034 World Cup','iga-wc2034-qual':'2034 qualifying','iga-wc2038':'2038 World Cup','iga-wc2038-qual':'2038 qualifying','iga-wc2042':'2042 World Cup','iga-wc2042-qual':'2042 qualifying','iga-wc2046':'2046 World Cup','iga-wc2046-qual':'2046 qualifying','iga-wc2050':'2050 World Cup','iga-wc2050-qual':'2050 qualifying','iga-wcdebuts':'World Cup debutants','iga-wc2030-groups':'Groups','iga-wc2030-ko':'Knockout stage','iga-wc2030-awards':'Awards','iga-wc2030-qual':'Qualification'};
    if(/^iga-wc2030-/.test(hsh)||hsh==='iga-stadiums'||hsh==='iga-players'||hsh==='iga-records'){A('2030 World Cup','iga-wc2030')}
    if(/^iga-ranking-\d{4}$/.test(hsh)){A('IGA ranking','iga-ranking');A(hsh.slice(12),null)}
    else if(/^iga-friendlies-/.test(hsh)){A('Friendlies','iga-friendlies');A(hsh.slice(15),null)}
    else A(L[hsh]||hsh,null);
  }
  return H;
}

function famOf(hsh){
  var m,L,r;
  if(/^wc-\d{4}$/.test(hsh)||hsh==='iga-wc2030'||hsh==='iga-wc2034'||hsh==='iga-wc2038'||hsh==='iga-wc2042'||hsh==='iga-wc2046'||hsh==='iga-wc2050'){
    L=EX.early.wc.map(function(w){return {k:'wc-'+w.year,l:String(w.year),n:w.year+' World Cup'}});
    L.push({k:'iga-wc2030',l:'2030',n:'2030 World Cup'});L.push({k:'iga-wc2034',l:'2034',n:'2034 World Cup'});L.push({k:'iga-wc2038',l:'2038',n:'2038 World Cup'});L.push({k:'iga-wc2042',l:'2042',n:'2042 World Cup'});L.push({k:'iga-wc2046',l:'2046',n:'2046 World Cup'});L.push({k:'iga-wc2050',l:'2050',n:'2050 World Cup'});
    return {title:'World Cups',list:L};
  }
  if(m=hsh.match(/^cup(?:(\d{4})-|-)([A-Z]+)$/)){
    var cc=m[2];L=(EX.early.cups[cc]||[]).map(function(e){return {k:'cup'+e.year+'-'+cc,l:String(e.year)}});
    if(DATA.cups[cc])L.push({k:'cup-'+cc,l:'2028'});
    if(EX.next.cups[cc])L.push({k:'cup2032-'+cc,l:'2032'});
    if(EX.next38.cups[cc])L.push({k:'cup2036-'+cc,l:'2036'});
    if(EX.next42.cups[cc])L.push({k:'cup2040-'+cc,l:'2040'});
    if(EX.next46.cups[cc])L.push({k:'cup2044-'+cc,l:'2044'});
    if(EX.next50.cups[cc])L.push({k:'cup2048-'+cc,l:'2048'});
    return {title:cupName(cc),list:L};
  }
  if(/^year-\d{4}$/.test(hsh)){L=[];for(var yq=1997;yq<=LASTY;yq++)L.push({k:'year-'+yq,l:String(yq),n:yq+' in the IGA'});return {title:'Years',list:L}}
  if(m=hsh.match(/^(ic|gc)-(\d{4})$/)){return {title:m[1]==='ic'?'Intercontinental Cup':'Global Challenge',list:XC[m[1]].map(function(e){return {k:m[1]+'-'+e.year,l:String(e.year),n:e.year+(m[1]==='ic'?' Intercontinental Cup':' Global Challenge')}})}}
  if(m=hsh.match(/^xc-(\d+)$/)){return {title:'Champions\u2019 cups',list:XC.pairs.map(function(p){return {k:'xc-'+p.id,l:p.name,n:p.name}})}}
  if(m=hsh.match(/^reg-(\d+)$/)){r=EX.regional.filter(function(x){return x.id===+m[1]})[0];
    return {title:r.name,list:EX.regional.filter(function(x){return x.name===r.name}).sort(function(a,b){return a.year-b.year}).map(function(x){return {k:'reg-'+x.id,l:String(x.year),n:x.name+' '+x.year}})}}
  if(m=hsh.match(/^series-(\d+)$/)){r=EX.series.filter(function(x){return x.id===+m[1]})[0];
    return {title:r.name,list:EX.series.filter(function(x){return x.name===r.name}).sort(function(a,b){return a.year-b.year}).map(function(x){return {k:'series-'+x.id,l:String(x.year),n:x.name+' '+x.year}})}}
  if(terFam(hsh))return terFam(hsh);
  if(ccFam(hsh))return ccFam(hsh);
  if(/^iga-ranking(-\d{4})?$/.test(hsh)){L=[];for(var yy=1998;yy<LASTY;yy++)L.push({k:'iga-ranking-'+yy,l:String(yy),n:'Ranking '+yy});L.push({k:'iga-ranking',l:String(LASTY),n:'Ranking '+LASTY});return {title:'Year-end ranking',list:L}}
  if(hsh==='iga-friendlies'||/^iga-friendlies-\d{4}$/.test(hsh)){
    L=[{k:'iga-friendlies',l:'All',n:'All friendlies'}];for(var y=1998;y<=LASTY;y++)L.push({k:'iga-friendlies-'+y,l:String(y),n:'Friendlies '+y});
    return {title:'Years',list:L};
  }
  return null;
}
function stripFor(hsh){
  var F=famOf(hsh);if(!F||F.list.length<2)return '';
  return '<div class="estrip"><b>'+esc(F.title)+':</b>'+F.list.map(function(x){return x.k===hsh?'<span class="on">'+esc(x.l)+'</span>':'<a href="#'+x.k+'">'+esc(x.l)+'</a>'}).join('')+'</div>';
}

function pagerFor(hsh){
  var m,list=null,key=null;
  if(m=hsh.match(/^gm-(\w+)-(\d+)$/)){var sp=compSpec(m[1]);if(sp){var ii=+m[2],G=sp.G;return pg(ii>0?['gm-'+m[1]+'-'+(ii-1),G[ii-1].r[0]+' vs '+G[ii-1].r[1]]:null,ii<G.length-1?['gm-'+m[1]+'-'+(ii+1),G[ii+1].r[0]+' vs '+G[ii+1].r[1]]:null)}}
  var F=famOf(hsh);if(F&&F.list.length>1){var fi=F.list.findIndex(function(x){return x.k===hsh});return pg(fi>0?[F.list[fi-1].k,F.list[fi-1].n]:null,fi<F.list.length-1?[F.list[fi+1].k,F.list[fi+1].n]:null)}
  if(m=hsh.match(/^match-(\d+)$/)){var i=+m[1];return pg(i>0?['match-'+(i-1),DATA.games[i-1].a+' vs '+DATA.games[i-1].b]:null,i<DATA.games.length-1?['match-'+(i+1),DATA.games[i+1].a+' vs '+DATA.games[i+1].b]:null)}
  if(m=hsh.match(/^reg-(\d+)$/)){var r=EX.regional,i2=r.findIndex(function(x){return x.id===+m[1]});return pg(i2>0?['reg-'+r[i2-1].id,r[i2-1].name]:null,i2<r.length-1?['reg-'+r[i2+1].id,r[i2+1].name]:null)}
  if(m=hsh.match(/^series-(\d+)$/)){var r3=EX.series,i3=r3.findIndex(function(x){return x.id===+m[1]});return pg(i3>0?['series-'+r3[i3-1].id,r3[i3-1].name]:null,i3<r3.length-1?['series-'+r3[i3+1].id,r3[i3+1].name]:null)}
  if(m=hsh.match(/^ann-(\d+)$/)){var r4=EX.annual,i4=r4.findIndex(function(x){return x.id===+m[1]});return pg(i4>0?['ann-'+r4[i4-1].id,r4[i4-1].name]:null,i4<r4.length-1?['ann-'+r4[i4+1].id,r4[i4+1].name]:null)}
  if(m=hsh.match(/^pl-(\d+)$/)){var i5=+m[1],P=DATA.players;return pg(i5>0?['pl-'+(i5-1),P[i5-1].name]:null,i5<P.length-1?['pl-'+(i5+1),P[i5+1].name]:null)}
  if(m=hsh.match(/^conf-(\w+)$/)){var o=DATA.corder,i6=o.indexOf(m[1]);if(i6<0)return '';return pg(i6>0?['conf-'+o[i6-1],cname(o[i6-1])]:null,i6<o.length-1?['conf-'+o[i6+1],cname(o[i6+1])]:null)}
  if(m=hsh.match(/^cup-(\w+)$/)){var o2=DATA.order,i7=o2.indexOf(m[1]);return pg(i7>0?['cup-'+o2[i7-1],DATA.cups[o2[i7-1]].name]:null,i7<o2.length-1?['cup-'+o2[i7+1],DATA.cups[o2[i7+1]].name]:null)}
  if(m=hsh.match(/^wcgroup-([A-L])$/)){var i8='ABCDEFGHIJKL'.indexOf(m[1]);return pg(i8>0?['wcgroup-'+'ABCDEFGHIJKL'[i8-1],'Group '+'ABCDEFGHIJKL'[i8-1]]:null,i8<11?['wcgroup-'+'ABCDEFGHIJKL'[i8+1],'Group '+'ABCDEFGHIJKL'[i8+1]]:null)}
  if(BYSLUG[hsh]){var t=BYSLUG[hsh],ml=members(t.cur).slice().sort(function(a,b){return a.name<b.name?-1:1}),i9=ml.indexOf(t);return pg(i9>0?[ml[i9-1].slug,ml[i9-1].name]:null,i9<ml.length-1?[ml[i9+1].slug,ml[i9+1].name]:null)}
  return '';
}
function pg(a,b){return '<div class="pager"><span>'+(a?'<a href="#'+a[0]+'">← '+esc(a[1])+'</a>':'')+'</span><span>'+(b?'<a href="#'+b[0]+'">'+esc(b[1])+' →</a>':'')+'</span></div>'}
function catsFor(hsh){
  var c=[];
  var m;
  if(BYSLUG[hsh]){var t=BYSLUG[hsh];c.push(['IGA member federations','iga-members']);c.push([cname(t.cur)+' members','conf-'+t.cur]);if(t.cur!==t.confed&&t.confed!=='NONE')c.push(['Former '+t.confed+' members','conf-'+t.confed]);var wr=wcRows(t.name).filter(function(x){return x.res});if(wr.length)c.push(['IGA World Cup teams','wcteam-'+t.slug]);if(wr.some(function(x){return x.res==='Champions'}))c.push(['IGA World Cup winners','iga-wchist']);if(REGT[t.name])c.push(['Regional tournament participants','iga-regional'])}
  else if(m=hsh.match(/^wcteam-(.+)$/)){c.push(['Nations at the IGA World Cup','iga-wcrecords']);c.push([BYSLUG[m[1]].name,m[1]])}
  else if(hsh==='iga-wcrecords'||hsh==='iga-wchist')c.push(['IGA World Cup','iga-wchist']);
  else if(m=hsh.match(/^(?:wc-|iga-wc|wcaw-|wcsq-)(\d{4})/)){c.push([m[1]+' IGA World Cup',wcLink(m[1])]);c.push(['IGA World Cup','iga-wchist']);c.push([m[1]+' in the IGA','year-'+m[1]])}
  else if(m=hsh.match(/^gm-wc(\d{4})-/)){c.push([m[1]+' IGA World Cup matches',wcLink(m[1])]);c.push(['IGA World Cup','iga-wchist'])}
  else if(m=hsh.match(/^gm-(?:cup)(\d{4})(\w+)-/)){c.push([cupName(m[2])+' matches','iga-cups']);c.push([m[1]+' in the IGA','year-'+m[1]])}
  else if(m=hsh.match(/^gm-qual(\d{4})/)){c.push(['World Cup qualifying matches',+m[1]===2049?'iga-wc2050-qual':+m[1]===2045?'iga-wc2046-qual':+m[1]===2041?'iga-wc2042-qual':+m[1]===2037?'iga-wc2038-qual':'iga-wc2034-qual'])}
  else if(m=hsh.match(/^gm-(fr|sr|ic|gc|reg)(\d+)-/)){c.push([{fr:'International friendlies',sr:'Friendly series',ic:'Intercontinental Cup',gc:'Global Challenge',reg:'Regional tournaments'}[m[1]],{fr:'iga-friendlies',sr:'iga-series',ic:'iga-cross',gc:'iga-cross',reg:'iga-regional'}[m[1]]])}
  else if(m=hsh.match(/^year-(\d{4})$/))c.push(['Years in the IGA','iga-history']);
  else if(/^opl-/.test(hsh)){bioCats(+hsh.slice(4)).forEach(function(x){c.push(x)})}
  else if(/^stad-/.test(hsh))c.push(['Stadiums','iga-venues']);
  else if(/^ref-/.test(hsh))c.push(['Referees','iga-referees']);
  else if(/^mgr-/.test(hsh))c.push(['Head coaches','iga-managers']);
  else if(/^vs-/.test(hsh))c.push(['Rivalries','iga-rivalries']);
  else if(/^(ic|gc|xc)-/.test(hsh))c.push(['Cross-confederation tournaments','iga-cross']);
  else if(/^(nl|cc|sc|cup\d{4})-/.test(hsh))c.push(['Confederation championships','iga-cups']);
  else if((/^iga-(gov|committees|discipline|halloffame|controversies)$/.test(hsh)||/^ctrv-/.test(hsh)))c.push(['IGA governance','iga-gov']);
  else if(hsh.indexOf('conf-')===0)c.push(['IGA confederations','iga']);
  else if(hsh.indexOf('cup-')===0)c.push(['Confederation championships','iga-cups']);
  else if(/^reg-/.test(hsh))c.push(['Regional tournaments','iga-regional']);
  else if(/^series-/.test(hsh))c.push(['Friendly series','iga-series']);
  else if(/^ann-/.test(hsh))c.push(['Annual friendly championships','iga-annual']);
  else if(/^ter-|^gm-ter/.test(hsh))c.push(['Territorial championships','iga-territorial']);
  else if(/^cc[cm]-/.test(hsh))c.push(['Continental club championships','iga-clubs']);
  else if(/^match-|^wcgroup-|^stadium-|^pl-|^iga-wc2030|^iga-records|^iga-stadiums|^iga-players/.test(hsh))c.push(['2030 IGA World Cup','iga-wc2030']);
  return c.length?'<div class="cats"><b>Categories:</b> '+c.map(function(x){return '<a href="#'+x[1]+'">'+esc(x[0])+'</a>'}).join('')+'</div>':'';
}
function sortable(root){
  root.querySelectorAll('table.wt').forEach(function(tb){
    var rows=[].slice.call(tb.rows);if(rows.length<7)return;
    var hr=rows[0],n=hr.cells.length;if([].some.call(hr.cells,function(c){return c.colSpan>1}))return;
    for(var i=1;i<rows.length;i++){if(rows[i].cells.length!==n)return}
    [].forEach.call(hr.cells,function(th,ci){
      th.classList.add('srt');th.title='Click to sort';
      th.addEventListener('click',function(){
        var asc=!th.classList.contains('asc');[].forEach.call(hr.cells,function(x){x.classList.remove('asc','desc')});th.classList.add(asc?'asc':'desc');
        var body=rows.slice(1);
        function val(r){var tx=r.cells[ci].textContent.replace(/[,\s]+/g,' ').trim(),num=parseFloat(tx.replace(/[^0-9.\-+]/g,''));return /^[+\-]?[\d,.\s]+/.test(tx)&&!isNaN(num)?num:tx.toLowerCase()}
        body.sort(function(a,b){var x=val(a),y=val(b);return (x<y?-1:x>y?1:0)*(asc?1:-1)});
        var par=rows[1].parentNode;body.forEach(function(r){par.appendChild(r)});
      });
    });
  });
}
function buildToc(){
  var main=$('#main'),hs=[].slice.call(main.querySelectorAll('h2,h3')),box=$('#tocr');
  var h2n=hs.filter(function(x){return x.tagName==='H2'}).length;
  if(h2n<2){box.className='';box.innerHTML='';return}
  var seen={};
  var html='<b>Contents</b><a href="#" data-top="1" class="h2">(Top)</a>';
  hs.forEach(function(h,i){
    if(!h.id){var base='s-'+h.textContent.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');var id=base,k=2;while(seen[id]||document.getElementById(id)){id=base+'-'+k++}h.id=id}
    seen[h.id]=1;
    html+='<a href="#" data-sc="'+h.id+'" class="'+h.tagName.toLowerCase()+'">'+esc(h.textContent)+'</a>';
  });
  box.className='has';box.innerHTML=html;
  box.onclick=function(e){var a=e.target.closest('a');if(!a)return;e.preventDefault();if(a.dataset.top){window.scrollTo(0,0)}else{var el=document.getElementById(a.dataset.sc);if(el)window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-64})}};
  box._hs=hs;
}
function spy(){
  var box=$('#tocr');if(!box._hs)return;
  var cur=null;box._hs.forEach(function(h){if(h.getBoundingClientRect().top<90)cur=h.id});
  box.querySelectorAll('a').forEach(function(a){a.classList.toggle('on',a.dataset.sc===cur)});
}
function tabsFor(hsh){
  var m=hsh.match(/^(talk|rchist)-(.+)$/),base=m?m[2].replace(/\?.*$/,''):hsh,mode=m?m[1]:'read',special=/^(iga-changes|contribs-|rcdiff-|iga-random|iga-custom|cust-)/.test(base);
  if(special){$('#tabs').innerHTML='<a class="on">Special page</a>';$('#tabs2').innerHTML='';return}
  $('#tabs').innerHTML='<a href="#'+base+'"'+(mode!=='talk'?' class="on"':'')+'>'+(base==='home'?'Main Page':'Article')+'</a><a href="#talk-'+base+'"'+(mode==='talk'?' class="on"':'')+' title="Discussion about the content page">Talk</a>';
  $('#tabs2').innerHTML='<a href="#'+base+'"'+(mode==='read'?' class="on"':'')+'>Read</a><a href="#rchist-'+base+'" class="opt'+(mode==='rchist'?' on':'')+'">View history</a>';
}
function chrome(hsh){
  var main=$('#main'),extra='';
  tabsFor(hsh);
  if(BYSLUG[hsh]){var t=BYSLUG[hsh];var sub=main.querySelector('p.sub');if(sub)sub.insertAdjacentHTML('afterend','<div class="hatnote">This article is about a national federation. For the confederation, see <a href="#conf-'+t.cur+'">'+esc(cname(t.cur))+'</a>.</div>')}
  var sb=stripFor(hsh);if(sb){var sub2=main.querySelector('p.sub');if(sub2)sub2.insertAdjacentHTML('afterend',sb)}
  var cr=/^(talk|rchist)-/.test(hsh)?[]:crumbOf(hsh);var sub0=main.querySelector('p.sub')||main.querySelector('h1');
  var cl=cr.slice(1,-1).filter(function(c){return c[1]});
  if(cl.length){(sub0||main).insertAdjacentHTML(sub0?'afterend':'afterbegin','<div id="crumbs">&lt; '+cl.map(function(c){return '<a href="#'+c[1]+'">'+esc(c[0])+'</a>'}).join('<span>›</span>')+'</div>')}
  (function(){
    var ib=main.querySelector('.infobox');
    if(!ib){var nb=newBox(hsh);if(nb){var an=main.querySelector('.estrip')||main.querySelector('p.sub');if(an)an.insertAdjacentHTML('afterend',nb);ib=main.querySelector('.infobox')}}
    if(ib&&!/^(gm-|pl-|opl-|match-)/.test(hsh)){var cr2=chronoRows(hsh);if(cr2)ib.insertAdjacentHTML('beforeend',cr2)}
  })();
  extra+=pagerFor(hsh);
  if(BYSLUG[hsh])extra+=confNavbox(BYSLUG[hsh].cur);
  if(hsh.indexOf('conf-')===0&&hsh!=='conf-NONE')extra+=confNavbox(hsh.slice(5));
  if(!/^talk-/.test(hsh))extra+=ctxNavbox(hsh)+igaNavbox()+catsFor(hsh);
  var f=main.querySelector('footer');
  if(f)f.insertAdjacentHTML('beforebegin',extra);else main.insertAdjacentHTML('beforeend',extra);
  var h1b=main.querySelector('h1.t');document.title=(h1b?h1b.textContent:'IGAwiki')+' – IGAwiki';
  if(h1b&&!/^(talk|rchist)-/.test(hsh))TITLES[hsh]=hsh==='home'?'Main Page':h1b.textContent;
  buildToc();sortable(main);
  main.querySelectorAll('table.wt').forEach(function(tb){if(tb.closest('.scroll'))return;var w=document.createElement('div');w.className='scroll';tb.parentNode.insertBefore(w,tb);w.appendChild(tb)});
  spy();
  (function(){
    var h2=hsh,m,t=BYSLUG[hsh];
    if(t)h2='conf-'+t.cur;
    else if(/^wc-\d{4}$/.test(hsh)||/^gm-wc\d{4}-/.test(hsh)&&!/^gm-wc(2034|2038|2042|2046|2050)/.test(hsh))h2='iga-wchist';
    else if(/^gm-wc2034/.test(hsh))h2='iga-wc2034';
    else if(/^gm-wc2038/.test(hsh))h2='iga-wc2038';
    else if(/^gm-wc2042/.test(hsh))h2='iga-wc2042';
    else if(/^gm-wc2046/.test(hsh))h2='iga-wc2046';
    else if(/^gm-wc2050/.test(hsh))h2='iga-wc2050';
    else if(/^(reg|gm-reg)/.test(hsh))h2='iga-regional';
    else if(/^gm-fr/.test(hsh))h2='iga-friendlies';
    else if(/^gm-sr/.test(hsh))h2='iga-series';
    else if(/^year-/.test(hsh))h2='iga-history';
    else if(/^iga-onthisday/.test(hsh))h2='iga-onthisday';
    else if(/^stad-/.test(hsh))h2='iga-venues';
    else if(/^ref-/.test(hsh))h2='iga-referees';
    else if(/^mgr-/.test(hsh))h2='iga-managers';
    else if(/^vs-/.test(hsh))h2='iga-rivalries';
    else if(/^(ic|gc|xc)-|^gm-(ic|gc)\d/.test(hsh))h2='iga-cross';
    else if(/^series-/.test(hsh))h2='iga-series';
    else if(/^ann-/.test(hsh))h2='iga-annual';
    else if(/^ter-|^gm-ter/.test(hsh))h2='iga-territorial';
    else if(/^cc[cm]-/.test(hsh))h2='iga-clubs';
    else if(/^(cup|gm-cup)/.test(hsh))h2='iga-cups';
    else if(/^gm-qual2037/.test(hsh))h2='iga-wc2038-qual';
    else if(/^gm-qual2041/.test(hsh))h2='iga-wc2042-qual';
    else if(/^gm-qual2045/.test(hsh))h2='iga-wc2046-qual';
    else if(/^gm-qual2049/.test(hsh))h2='iga-wc2050-qual';
    else if(/^gm-qual/.test(hsh))h2='iga-wc2034-qual';
    else if(/^match-/.test(hsh))h2='iga-wc2030';
    else if(/^pl-/.test(hsh))h2='iga-players';
    else if(/^(opl|wcaw)-/.test(hsh))h2='iga-wchist';
    else if(/^wcteam-/.test(hsh))h2='iga-wcrecords';
    else if(/^wcsq-(\d{4})/.test(hsh))h2=wcLink(hsh.slice(5,9));
    else if(/^stadium-/.test(hsh))h2='iga-stadiums';
    var hit=null;
    document.querySelectorAll('#side a').forEach(function(a){var on=a.getAttribute('href')==='#'+h2;a.classList.toggle('cur',on);if(on)hit=a});
    var g=hit?hit.closest('details'):document.querySelector('#side details[data-g="x"]');
    if(g)g.open=true;
  })();
  $('#side').classList.remove('open');
}
window.addEventListener('scroll',function(){spy();$('#totop').style.display=window.scrollY>600?'block':'none'});
$('#totop').addEventListener('click',function(){window.scrollTo({top:0})});
$('#menu').addEventListener('click',function(){$('#side').classList.toggle('open')});
$('#main').addEventListener('click',function(e){if($('#side').classList.contains('open')&&!e.target.closest('a'))$('#side').classList.remove('open')});

