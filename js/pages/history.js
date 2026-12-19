/* ---------------- history: eras and year pages ---------------- */
function hofList(){
  var L=[];PO.p.forEach(function(p,i){var c=opCareer(p),hon=opHonours(i),last=p.e[p.e.length-1][0];if(hon.length>=2||c.pts>=120){var y=last+4;if(y<=LASTY)L.push({i:i,y:y})}});
  return L;
}
function cupChampsAt(y){
  var o=[];
  DATA.order.concat(['UAFA']).forEach(function(c){
    var e=(EX.early.cups[c]||[]).filter(function(x){return x.year===y})[0];
    if(e)o.push([c,e.champ,e.runner,'cup'+y+'-'+c]);
    else if(y===2028&&DATA.cups[c])o.push([c,DATA.cups[c].champ,DATA.cups[c].runner,'cup-'+c]);
    else if(y===2032&&EX.next.cups[c])o.push([c,EX.next.cups[c].champ,EX.next.cups[c].runner,'cup2032-'+c]);
    else if(y===2036&&EX.next38.cups[c])o.push([c,EX.next38.cups[c].champ,EX.next38.cups[c].runner,'cup2036-'+c]);
    else if(y===2040&&EX.next42.cups[c])o.push([c,EX.next42.cups[c].champ,EX.next42.cups[c].runner,'cup2040-'+c]);
    else if(y===2044&&EX.next46.cups[c])o.push([c,EX.next46.cups[c].champ,EX.next46.cups[c].runner,'cup2044-'+c]);
    else if(y===2048&&EX.next50.cups[c])o.push([c,EX.next50.cups[c].champ,EX.next50.cups[c].runner,'cup2048-'+c]);
  });
  return o;
}
function joinedIn(y){return DATA.teams.filter(function(t){return t.aff===y&&t.confed!=='NONE'})}
function membersAt(y){return DATA.teams.filter(function(t){return t.aff<=y&&t.confed!=='NONE'&&!t.gone}).length}
function viewYear(y){
  var h='<h1 class="t">'+y+' in the IGA</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var pr=GOV.pres.filter(function(p){return p.from<=y&&(p.to===null||p.to>y||(p.to===y&&p.from===y))}).slice(-1)[0],cg=GOV.cong.filter(function(c){return c.y===y})[0];
  var wc=wcEds().filter(function(e){return e.y===y})[0],cc=cupChampsAt(y),ic=XC.ic.filter(function(e){return e.year===y})[0],gc=XC.gc.filter(function(e){return e.year===y})[0];
  var rg=EX.regional.filter(function(r){return r.year===y}),sr=EX.series.filter(function(r){return r.year===y}),fr=EX.friendlies.filter(function(f){return f[0].slice(0,4)===String(y)});
  var jn=joinedIn(y),hof=hofList().filter(function(x){return x.y===y}),cs=GOV.cases.filter(function(c){return c.y===y});
  var rows=[['Members at year-end',membersAt(y)],pr?['President',esc(pr.n)+'<br><small>'+T(pr.t)+'</small>']:null,cg?['Congress host',T(cg.host)]:null,wc?['World Cup','<a href="#'+wc.link+'">'+y+' in '+T(wc.host)+'</a>']:null,wc?['World Cup champions',T(wc.champ)]:null,ic?['Intercontinental Cup',T(ic.champ)]:null,gc?['Global Challenge',T(gc.champ)]:null];
  h+=box(y+' in the IGA','',rows);
  var intro='<b>'+y+'</b> was a year in the history of the <a href="#iga">International Gridiron Association</a>. ';
  if(y===1997)intro='The International Gridiron Association was founded in <b>1997</b>. ';
  h+='<p>'+intro+(wc?'It was a World Cup year: '+T(wc.champ)+' won the '+ordw(wcEds().indexOf(wc)+1)+' World Cup in '+T(wc.host)+'. ':'')+(cc.length?'The confederation championships were played, with '+cc.length+' champions crowned. ':'')+'The IGA had '+membersAt(y)+' member federations at the end of the year.</p>';
  var secs=[];
  var org='';
  if(pr)org+='<li>'+(pr.from===y?'<b>'+esc(pr.n)+'</b> ('+T(pr.t)+') took office as president.':'<b>'+esc(pr.n)+'</b> ('+T(pr.t)+') was president.')+'</li>';
  if(cg)org+='<li>The annual congress was held in '+T(cg.host)+'.</li>';
  if(jn.length)org+='<li>'+jn.length+' federations joined: '+jn.slice(0,12).map(function(t){return T(t.name)}).join(', ')+(jn.length>12?' and '+(jn.length-12)+' more':'')+'.</li>';
  GOV.com.forEach(function(c){if(c.since===y)org+='<li>The <a href="#iga-committees">'+esc(c.name)+'</a> was established.</li>'});
  if(y===2010)org+='<li>The <a href="#iga-halloffame">IGA Hall of Fame</a> inducted its first players.</li>';
  if(y===2031)org+='<li>The UAFA was split into the <a href="#conf-UGOA">UGOA</a> and the <a href="#conf-EAGU">EAGU</a>, creating a ninth confederation.</li>';
  if(y===2035)org+='<li>The Caribbean Netherlands and Saint Helena were split into separate members.</li>';
  if(y===2039)org+='<li>The IGA Forward programme began, funding the leading members that had never reached a World Cup. The 2042 World Cup was awarded to '+T(EX.next42.wc.host)+'.</li>';
  if(y===2043)org+='<li>The congress in '+T('Fiji')+' awarded the 2046 World Cup to '+T(EX.next46.wc.host)+' by four votes in a second ballot over '+T('Spain')+'; see <a href="#ctrv-wc2046-hosting">2046 World Cup hosting vote</a>.</li>';
  if(y===2045)org+='<li>Lucía Ferreyra of '+T('Uruguay')+' was elected president at the congress in '+T('Morocco')+', after the favourite was disqualified two days before the vote; see <a href="#ctrv-presidential-elections">IGA presidential elections</a>.</li>';
  if(y===2046)org+='<li>The IGA set up a Match Review Panel after the <a href="#ctrv-sapporo-2046">Sapporo protest</a>.</li>';
  if(y===2047)org+='<li>The congress in '+T('Portugal')+' awarded the 2050 World Cup to '+T(EX.next50.wc.host)+' in the first round of voting, with '+EX.next50.hostvote[0][1]+' votes against '+EX.next50.hostvote[1][1]+' for '+T(EX.next50.hostvote[1][0])+' and '+EX.next50.hostvote[2][1]+' for '+T(EX.next50.hostvote[2][0])+'.</li>';
  if(y===2049)org+='<li>At the congress in '+T('Canada')+' Lucía Ferreyra was re-elected president unopposed, and a proposal to expand the World Cup to 64 teams won a majority but fell short of the two-thirds it needed; see <a href="#ctrv-wc-expansion-2049">proposed 64-team World Cup</a>.</li>';
  if(y===2050)org+='<li>The IGA set up a Player Welfare Committee after the <a href="#ctrv-heat-2050">heat dispute</a> at the World Cup.</li>';
  if(hof.length)org+='<li>'+hof.length+' players were inducted into the Hall of Fame, among them '+hof.slice(0,3).map(function(x){return OP(x.i)}).join(', ')+'.</li>';
  if(cs.length)org+='<li>The Disciplinary Committee issued '+cs.length+' ruling'+(cs.length>1?'s':'')+', including a case against '+T(cs[0].t)+' ('+esc(cs[0].type.toLowerCase())+').</li>';
  if(org)h+='<h2 id="org">Organisation</h2><ul>'+org+'</ul>';
  var cp='';
  if(wc)cp+='<li><a href="#'+wc.link+'">'+y+' IGA World Cup</a> in '+T(wc.host)+': '+T(wc.champ)+' beat '+T(wc.runner)+' '+sc(Math.max(wc.f[2],wc.f[3]),Math.min(wc.f[2],wc.f[3]),wc.f[4])+' in the final.</li>';
  var wq={2033:['iga-wc2034-qual',2034],2037:['iga-wc2038-qual',2038],2041:['iga-wc2042-qual',2042],2045:['iga-wc2046-qual',2046],2049:['iga-wc2050-qual',2050]}[y];if(wq)cp+='<li><a href="#'+wq[0]+'">'+wq[1]+' World Cup qualifying</a> was played in all nine confederations.'+(y===2041?' '+EX.next42.debuts.length+' teams qualified for the first time.':y===2049?' '+EX.next50.debuts.length+' teams qualified for the first time.':'')+'</li>';
  if(cc.length)cp+='<li>Confederation championships: '+cc.map(function(c){return '<a href="#'+c[3]+'">'+esc(c[0])+'</a> '+T(c[1])}).join('; ')+'.</li>';
  if(ic)cp+='<li><a href="#ic-'+y+'">Intercontinental Cup</a> in '+T(ic.host)+': '+T(ic.champ)+' won the title.</li>';
  if(gc)cp+='<li><a href="#gc-'+y+'">Global Challenge</a> in '+T(gc.host)+': '+T(gc.champ)+' won the title.</li>';
  XC.pairs.forEach(function(p){p.eds.forEach(function(e){if(e.year===y)cp+='<li><a href="#xc-'+p.id+'">'+esc(p.name)+'</a>: '+T(e.pa>e.pb?e.a:e.b)+' beat '+T(e.pa>e.pb?e.b:e.a)+' '+sc(Math.max(e.pa,e.pb),Math.min(e.pa,e.pb),e.ot)+'.</li>'})});
  if(rg.length)cp+='<li>'+rg.length+' regional tournaments were played, including '+rg.slice(0,4).map(function(r){return '<a href="#reg-'+r.id+'">'+esc(r.name)+'</a> ('+T(r.champ)+')'}).join(', ')+(rg.length>4?' and '+(rg.length-4)+' more':'')+'.</li>';
  if(sr.length)cp+='<li>'+sr.length+' friendly series were decided, for example the <a href="#series-'+sr[0].id+'">'+esc(sr[0].name)+'</a> won by '+T(sr[0].winner)+'.</li>';
  var an=EX.annual.map(function(a){var e=a.editions.filter(function(x){return x.year===y})[0];return e?[a,e]:null}).filter(Boolean);
  if(an.length)cp+='<li>Annual friendly championships: '+an.map(function(x){return '<a href="#ann-'+x[0].id+'">'+esc(x[0].name)+'</a> ('+T(x[1].champ)+')'}).join(', ')+'.</li>';
  cp+=terYear(y);
  cp+=ccYear(y);
  if(fr.length)cp+='<li><a href="#iga-friendlies-'+y+'">'+fr.length+' international friendlies</a> were played.</li>';
  if(cp)h+='<h2 id="comp">Competitions</h2><ul>'+cp+'</ul>';
  h+=dmLinks({y:y});
  if(y>=1998&&y<=LASTY){var nm=Object.keys(RANKY[y]).sort(function(a,b){return RANKY[y][a]-RANKY[y][b]});h+='<h2 id="rk">Ranking</h2><p>At the end of the year the <a href="#'+(y===LASTY?'iga-ranking':'iga-ranking-'+y)+'">IGA ranking</a> was led by '+T(nm[0])+', followed by '+T(nm[1])+' and '+T(nm[2])+'.</p>'}
  return h+footer();
}
function viewHistory(){
  var h='<h1 class="t">History of the IGA</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var E=wcEds(),ch={};E.forEach(function(e){ch[e.champ]=(ch[e.champ]||0)+1});var top=topOf(ch,1)[0];
  h+='<p>The <b>International Gridiron Association</b> was founded in 1997 and has grown to '+nowTeams().length+' member federations in nine confederations. This page follows its history from the founding congress to the ninth World Cup. Each year also has its own page, linked from the table at the end.</p>';
  h+=toc([['e1','Founding (1997–2001)'],['e2','First World Cups (2002–2012)'],['e3','Consolidation (2013–2025)'],['e4','Global game (2026–'+LASTY+')'],['e5','Years']]);
  var f97=DATA.teams.filter(function(t){return t.aff===1997&&t.confed!=='NONE'}).length;
  h+='<h2 id="e1">Founding (1997–2001)</h2><p>The IGA was founded at a congress in 1997 by '+f97+' federations, led by '+T(GOV.pres[0].t)+'’s '+esc(GOV.pres[0].n)+' as the first president. Members were organised into regional confederations and joined in waves: '+membersAt(1997)+' at the end of 1997, '+membersAt(1998)+' in 1998, '+membersAt(1999)+' in 1999 and '+membersAt(2000)+' in 2000. The <a href="#iga-rules">laws of international play</a>, the <a href="#iga-committees">Executive, Laws and Disciplinary committees</a> and the first friendlies date from this period.</p>';
  h+='<h2 id="e2">First World Cups (2002–2012)</h2><p>The first <a href="#wc-2002">IGA World Cup</a> was played in 2002 in '+T(E[0].host)+' with 16 teams, and '+T(E[0].champ)+' won it. The first <a href="#iga-cups">confederation championships</a> followed in 2004, and in 2005 the <a href="#ic-2005">Intercontinental Cup</a> and the first <a href="#iga-cross">champions’ cups</a> brought continental champions together. The <a href="#gc-2007">Global Challenge</a> began in 2007. The World Cup grew to 32 teams in 2010, when '+T(E[2].champ)+' won in '+T(E[2].host)+'; the <a href="#iga-halloffame">Hall of Fame</a> opened the same year.</p>';
  h+='<h2 id="e3">Consolidation (2013–2025)</h2><p>The tournaments settled into a four-year rhythm. '+T(E[3].champ)+' won the 2014 World Cup, '+T(E[4].champ)+' the 2018 edition in '+T(E[4].host)+', and '+T(E[5].champ)+' the 2022 edition in '+T(E[5].host)+'. Regional tournaments, <a href="#iga-series">friendly series</a> and <a href="#iga-annual">annual friendly championships</a> filled the calendar. The ranking era began in 2026, when ratings started to be updated after every match.</p>';
  h+='<h2 id="e4">Global game (2026–'+LASTY+')</h2><p>The 2026 World Cup was won by '+T(E[6].champ)+'. The <a href="#iga-wc2030">2030 World Cup</a>, the first with 48 teams, was played in the '+esc(DATA.host)+' and won by '+T(E[7].champ)+'. In 2031 the UAFA was split into the UGOA and the EAGU, giving the IGA nine confederations, and the <a href="#iga-wc2034">2034 World Cup</a> in '+T(E[8].host)+' was won by '+T(E[8].champ)+'. In 2035 two more members, the Caribbean Netherlands and Saint Helena, were divided. '+T(top)+' is the most successful World Cup team with '+ch[top]+' titles. The <a href="#iga-wc2038">2038 World Cup</a> in '+T(EX.next38.wc.host)+' was won by '+T(EX.next38.wc.champ)+' and was the first for '+T('Palestine')+'. After 2038 the IGA Forward programme funded the strongest members that had never qualified, and the <a href="#iga-wc2042">2042 World Cup</a> in '+T(EX.next42.wc.host)+' had a record '+EX.next42.debuts.length+' debutants. '+T(EX.next42.wc.champ)+' won it. The <a href="#iga-wc2046">2046 World Cup</a> in '+T(EX.next46.wc.host)+', which followed a disputed hosting vote, was won by '+T(EX.next46.wc.champ)+' for the first time. Four years later '+T(EX.next50.wc.champ)+', beaten at home in 2046, won the <a href="#iga-wc2050">2050 World Cup</a> in '+T(EX.next50.wc.host)+', beating the holders in the final.</p>';
  h+='<h2 id="e5">Years</h2><table class="wt"><tr><th>Decade</th><th>Years</th></tr>'+[1990,2000,2010,2020,2030,2040,2050].map(function(d){var s='';for(var y=Math.max(d,1997);y<d+10&&y<=LASTY;y++)s+='<a href="#year-'+y+'">'+y+'</a> ';return '<tr><td class="c">'+d+'s</td><td class="l">'+s+'</td></tr>'}).join('')+'</table>';
  return h+footer();
}
