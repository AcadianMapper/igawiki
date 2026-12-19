/* ---------------- player biographies (route opl-<i>) ----------------
   Every World Cup player gets a biography built from players.json, the club spells in data/leagues/index.json (pc),
   the per-country league files, match-scorers.json and the awards. Text is deterministic from the player index.
   Stars (award winners, Hall of Famers, leading scorers) get the longest articles; depth players a short one. */
var BIO=null,BIOP={},BIOX={};
function bioR(i,k){var h=Math.imul((i+1)^0x9e3779b9,2654435761)^Math.imul(k+7,40503);h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);h^=h>>>16;return (h>>>0)/4294967296}
function bioPick(i,k,a){return a[Math.floor(bioR(i,k)*a.length)]}
function bioSur(n){return n.replace(/^[A-Z]\.\s*/,'')}
function bioPl(n,w,ws){return n+' '+(n===1?w:(ws||w+'s'))}
function bioOrd(n){var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])}
function bioList(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]}
var BIOMON=['January','February','March','April','May','June','July','August','September','October','November','December'];
function bioThe(n){return /^(United |Dominican|Bahamas|Netherlands|Caribbean Netherlands|Seychelles|Comoros|Maldives|Central African|Republic|Gambia|Philippines|Isle of|British Indian)|Islands$/.test(n)?'the ':''}
function bioN(n,cap){var t=bioThe(n);if(cap&&t)t='The ';return t+esc(n)}
function bioTL(n,cap){var t=bioThe(n);if(cap&&t)t='The ';return t+TL(n)}
function bioPts(r){return r[1]*6+r[2]*3+r[3]+r[4]*2+r[5]*2}
/* one-off tables shared by every biography */
function bioInit(){
  if(BIO)return BIO;
  var B={pts:[],rk:[],nrk:[],ty:[],tyRank:{},m:{},mTop:[],H:honours(),pos:{},three:0,hof:{}};
  PO.p.forEach(function(p,i){var c=opCareer(p);B.pts[i]=c.pts;if(p.e.length===3)B.three++;p.e.forEach(function(e){B.ty.push([e[3],i,e[0]])});
    var a=B.pos[p.pos]=B.pos[p.pos]||{n:0,ht:0,wt:0};a.n++;a.ht+=p.ht;a.wt+=p.wt;
    var hon=opHonours(i),last=p.e[p.e.length-1][0];if((hon.length>=2||c.pts>=120)&&last+4<=LASTY)B.hof[i]=last+4});
  var ord=PO.p.map(function(p,i){return i}).sort(function(a,b){return B.pts[b]-B.pts[a]||a-b});
  ord.forEach(function(i,k){B.rk[i]=k+1});
  Object.keys(OPT).forEach(function(t){OPT[t].slice().sort(function(a,b){return B.pts[b]-B.pts[a]||a-b}).forEach(function(i,k){B.nrk[i]=k+1})});
  B.ty.sort(function(a,b){return b[0]-a[0]});B.ty.slice(0,25).forEach(function(x,k){if(!B.tyRank[x[1]])B.tyRank[x[1]]={r:k+1,y:x[2],p:x[0]}});
  Object.keys(SCR||{}).forEach(function(key){var y=+key.slice(2),sp=compSpec(key);SCR[key].forEach(function(S,n){if(!S)return;S.forEach(function(rows,side){rows.forEach(function(r){var g=sp&&sp.G[n],o={key:key,y:y,n:n,side:side,pts:bioPts(r),td:r[1],fg:r[2],st:g?g.st:'',r:g?g.r:null};(B.m[r[0]]=B.m[r[0]]||[]).push(o);B.mTop.push([o.pts,r[0],o])})})})});
  B.mTop.sort(function(a,b){return b[0]-a[0]});B.mTop=B.mTop.slice(0,20);
  Object.keys(B.pos).forEach(function(k){var a=B.pos[k];a.ht/=a.n;a.wt/=a.n});
  return BIO=B;
}
/* league files this biography reads: the home league (birthplace, youth club) and every club spell */
function bioSlugs(i){
  var p=PO.p[i],s={},L=lgOf(p.t);if(L&&!L.none&&TEAM[p.t])s[TEAM[p.t].slug]=1;
  (LG&&LG.pc[i]||[]).forEach(function(x){var n=LG.order[x[0]],t=TEAM[n],l=lgOf(n);if(t&&l&&!l.none)s[t.slug]=1});
  return Object.keys(s);
}
function bioReady(i){
  var miss=bioSlugs(i).filter(function(s){return !LGF[s]&&!BIOX[s]});
  miss.forEach(function(s){if(BIOP[s])return;BIOP[s]=LGP[s]=1;fetch('data/leagues/'+s+'.json').then(function(r){if(!r.ok)throw r.status;return r.json()}).then(function(d){LGF[s]=d}).catch(function(){BIOX[s]=1}).then(function(){BIOP[s]=0;if(/^opl-\d+$/.test(location.hash.slice(1))&&bioSlugs(+location.hash.slice(5)).indexOf(s)>=0)route()})});
  return !miss.length;
}
function bioFile(n){var t=TEAM[n];return t?LGF[t.slug]||null:null}
/* everything the article needs, worked out once per player */
function bioFacts(i){
  var B=bioInit(),p=PO.p[i],tm=TEAM[p.t],c=opCareer(p),ys=p.e.map(function(e){return e[0]}),dp=p.p30!==null&&DET.players?DET.players[p.p30]:null,F={i:i,p:p,tm:tm,c:c,ys:ys,dp:dp,sur:bioSur(p.n)};
  F.hon=opHonours(i);F.hof=B.hof[i]||null;
  F.tier=(F.hon.length||F.hof||B.rk[i]<=250||(B.nrk[i]===1&&c.pts>0))?3:p.d?1:2;
  /* birth */
  if(dp){F.born=dp.born;F.by=+dp.born.slice(0,4)}else{F.by=p.b;var mo=Math.floor(bioR(i,1)*12),dy=1+Math.floor(bioR(i,2)*28);F.born=p.b+'-'+('0'+(mo+1)).slice(-2)+'-'+('0'+dy).slice(-2)}
  /* clubs */
  var sts=(LG&&LG.pc[i]||[]).map(function(s){var n=LG.order[s[0]],L=lgOf(n),Fl=bioFile(n);return {n:n,ci:s[1],a:s[2],b:s[3],L:L,F:Fl,club:Fl?Fl.clubs[s[1]]:null,name:L&&L.c?L.c[s[1]]:null}}).filter(function(s){return s.L&&!s.L.none&&s.name});
  sts.forEach(function(s,k){s.apps=0;s.ti=[];s.ru=[];s.seasons=s.b-s.a+1;s.home=s.n===p.t;
    if(!s.F)return;var by={};s.F.seasons.forEach(function(x){by[x.y]=x});
    for(var y=s.a;y<=s.b;y++){var se=by[y];if(!se)continue;var row=(se.t1||[]).concat(se.t2||[]).filter(function(r){return r[0]===s.ci})[0],gp=row?row[1]+row[2]:14,f=F.tier===1?.45+.4*bioR(i,40+y):.7+.28*bioR(i,40+y);if(y===s.a&&k===0)f*=.6;s.apps+=Math.max(1,Math.round(gp*f));
      if(se.ch===s.ci)s.ti.push(y);else if(se.po&&se.po.length){var fl=lgFinal(se);if(fl.l===s.ci)s.ru.push(y)}}
  });
  F.sts=sts;F.clubEnd=sts.length?Math.max.apply(null,sts.map(function(s){return s.b})):ys[ys.length-1];
  F.active=F.clubEnd>=LASTY;F.clubStart=sts.length?sts[0].a:ys[0]-2;
  /* birthplace */
  var hf=bioFile(p.t),cities=[];
  if(hf)hf.clubs.forEach(function(x){if(x.c&&cities.indexOf(x.c)<0)cities.push(x.c)});
  var hg=DX.home[p.t];if(hg)(hg.grounds||[{c:hg.city}]).forEach(function(g){if(g.c&&cities.indexOf(g.c)<0)cities.push(g.c)});
  var first=sts[0];F.city=first&&first.home&&first.club&&bioR(i,3)<.45?first.club.c:cities.length?bioPick(i,4,cities):null;
  /* youth club: the first club if it is at home, otherwise a club near the birthplace */
  if(first&&first.home)F.youth={n:p.t,ci:first.ci,name:first.name};
  else if(hf&&hf.clubs.length){var near=hf.clubs.map(function(x,k){return k}).filter(function(k){return hf.clubs[k].c===F.city}),yi=near.length?near[0]:Math.floor(bioR(i,5)*hf.clubs.length);F.youth={n:p.t,ci:yi,name:hf.clubs[yi].n,sep:true}}
  /* national team */
  F.uni=null;F.yEnd=F.clubStart-1;

  if(dp){F.deb=dp.deb}else{F.deb=Math.min(ys[0],Math.max(F.by+19,ys[0]-1-Math.floor(bioR(i,6)*4),tm.aff||1997,1998))}
  var lastWC=ys[ys.length-1];
  if(lastWC===LASTY)F.iEnd=F.by<=2010?LASTY:null;else F.iEnd=Math.max(lastWC,Math.min(LASTY,lastWC+Math.floor(bioR(i,7)*3),Math.max(lastWC,F.clubEnd)));
  var span=(F.iEnd||LASTY)-F.deb+1,rate=(F.tier===1?3:6)+bioR(i,8)*4,wcg=c.g;
  if(dp){var after=Math.max(0,(F.iEnd||LASTY)-2030);F.caps=dp.caps+Math.round(after*rate)+p.e.filter(function(e){return e[0]>2030}).reduce(function(a,e){return a+e[2]},0);F.cpts=dp.cpts+Math.round(after*rate*(dp.caps?dp.cpts/dp.caps:0)*.8)}
  else{F.caps=Math.max(wcg,Math.round(span*rate)+wcg);F.cpts=wcg?c.pts+Math.round((F.caps-wcg)*(c.pts/wcg)*(.7+.4*bioR(i,9))):0}
  /* World Cup medals and team titles in the same years */
  if(F.deb<F.clubStart&&F.sts.length){var u0=Math.min(F.deb,F.clubStart-1);u0=Math.max(u0,F.clubStart-4,F.by+17);if(u0<=F.clubStart-1)F.uni=[u0,F.clubStart-1,(F.city||hg&&hg.city||p.t)+' University'];F.yEnd=Math.min(u0,F.clubStart)-1}
  F.med=p.e.map(function(e){return [e[0],opFinish(p.t,e[0])]}).filter(function(x){return /^(Champions|Runners-up|Third place)$/.test(x[1])});
  var Ht=B.H[p.t]||{},tt=[];['cup','x'].forEach(function(k){(Ht[k]||[]).forEach(function(l){var m=l.match(/(\d{4})$/);if(m&&+m[1]>=F.deb&&+m[1]<=(F.iEnd||LASTY))tt.push([+m[1],l])})});
  F.teamTitles=tt.sort(function(a,b){return a[0]-b[0]});
  F.games=(B.m[i]||[]).slice().sort(function(a,b){return b.pts-a.pts||a.y-b.y||a.n-b.n});
  return F;
}
function bioDate(s){var d=s.split('-');return (+d[2])+' '+BIOMON[+d[1]-1]+' '+d[0]}
function bioWCHost(y){return y===2030?DATA.host:(wcOf(y)||{}).host}
function bioAw(i,y){var a=PO.aw[String(y)],o=[];if(!a)return o;if(a.mvp===i)o.push('most valuable player');if(a.pts[0]===i)o.push('top scorer');if(a.td[0]===i)o.push('leader in touchdowns');if(a.qb[0]===i)o.push('best quarterback');if(a.df===i)o.push('best defensive player');if(a.allt.some(function(x){return x[1]===i}))o.push('all-tournament team');return o}
function bioGameTxt(g,t){
  if(!g.r)return '';var opp=g.r[0]===t?g.r[1]:g.r[0],us=g.r[0]===t?g.r[2]:g.r[3],th=g.r[0]===t?g.r[3]:g.r[2];
  return '<a href="#gm-'+g.key+'-'+g.n+'">'+(us>th?'a '+us+'–'+th+' win':'a '+us+'–'+th+' defeat')+' against '+bioN(opp)+'</a>'+(g.st?' ('+esc(/^Group/.test(g.st)?g.st:g.st.toLowerCase())+')':'');
}
function bioStyle(F){
  var p=F.p,i=F.i,s=F.sur,a=BIO.pos[p.pos]||{ht:p.ht,wt:p.wt},big=p.wt>a.wt+4,tall=p.ht>a.ht+3,small=p.ht<a.ht-3,c=F.c,o=[];
  if(p.pos==='QB'){o.push(bioPick(i,20,[s+' is a '+(p.h==='L'?'left-handed ':'')+'pocket passer known for reading defences before the snap',s+' is a '+(p.h==='L'?'left-handed ':'')+'quarterback who relied on timing and short passes more than arm strength','Coaches described '+s+' as a calm '+(p.h==='L'?'left-handed ':'')+'passer who rarely forced the ball into coverage']));
    if(c.ptd>=8)o.push('The '+c.ptd+' touchdown passes at World Cups came from an ability to find receivers in the end zone, which was the strength of '+s+'\u2019s game');else if(tall)o.push('At '+(p.ht/100).toFixed(2)+' m, '+s+' could see over the line and throw from a clean pocket');else o.push('The position was played from under centre more often than in the shotgun formation')}
  else if(p.pos==='RB'){o.push(big?s+' is a power runner, at '+p.wt+' kg heavier than most running backs, who gained yards after contact':bioPick(i,21,[s+' is an elusive runner who relied on quick cuts rather than size',s+' is a patient runner who waited for the blocks to form before accelerating through the gap']));if(c.td>=4)o.push('Near the goal line '+s+' was a frequent target for hand-offs, which explains the '+c.td+' World Cup touchdowns')}
  else if(p.pos==='WR'||p.pos==='TE'){o.push(p.pos==='TE'?(big?s+' is a blocking tight end who also caught passes in the red zone':s+' is a receiving tight end, used in the slot as often as on the line'):tall?s+' is a tall receiver who won contested catches on the outside':bioPick(i,22,[s+' is a quick slot receiver who ran short routes underneath the coverage',s+' is a deep threat whose speed stretched defences vertically']));if(c.td>=3)o.push('The '+c.td+' World Cup touchdowns came mostly from catches inside the twenty-yard line')}
  else if(p.pos==='K'||p.pos==='P'){o.push(p.pos==='K'?s+' is a '+(p.h==='L'?'left':'right')+'-footed kicker'+(c.fg>=4?' who scored '+c.fg+' World Cup field goals and was trusted with long attempts':' who handled kick-offs and extra points'):s+' is a '+(p.h==='L'?'left':'right')+'-footed punter known for hang time and directional kicks that pinned opponents deep')}
  else if(p.pos==='OL'){o.push(big?s+' is a heavy offensive lineman, at '+p.wt+' kg, who anchored the run game':s+' is an agile offensive lineman who pulled across the formation on running plays');o.push('Linemen are not credited with points, so the contribution does not show in the scoring records')}
  else{o.push(p.pos==='DL'?s+' is a defensive lineman who '+(big?'occupied blockers to free the linebackers':'used speed off the edge to pressure the quarterback'):p.pos==='LB'?s+' is a linebacker who '+bioPick(i,23,['called the defensive plays','covered tight ends and backs in the passing game','attacked the line on run downs']):p.pos==='CB'?s+' is a '+(small?'small but quick':'physical')+' cornerback who played press coverage':s+' is a safety who '+bioPick(i,24,['played deep and directed the secondary','moved up into the box against the run']));if(c.ds)o.push('The '+bioPl(c.ds,'defensive score')+' at World Cups, '+(c.pts?c.pts+' points in all, ':'')+'made '+s+' one of the few defenders on the scoresheet')}
  var t=o.join('. ')+'.';if(!F.active)t=t.replace(new RegExp('\\b'+s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+' is (a|an) ','g'),s+' was $1 ');return t;
}
function viewOPlayer(i){
  var p=PO.p[i],tm=TEAM[p.t];
  var head='<h1 class="t">'+esc(p.n)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  if(!bioReady(i))return head+'<p>Loading biography\u2026</p>'+footer();
  var F=bioFacts(i),B=BIO,c=F.c,s=F.sur,ys=F.ys,n1=ys.length,pos=POSN[p.pos],h=head,dp=F.dp,ret=!F.active,R=function(k){return bioR(i,k)};
  var hg=DX.home[p.t],hgCity=hg?hg.city:null,lastWC=ys[n1-1];
  /* infobox */
  var ht=dp?dp.ht:p.ht,wt=dp?dp.wt:p.wt,hand=dp?dp.hand:(p.h==='L'?'Left':'Right');
  var rows=[{h:'Personal information'},['Date of birth',bioDate(F.born)+' <small>(age '+(LASTY-F.by-(+F.born.slice(5,7)>6?1:0))+')</small>'],['Place of birth',F.city?esc(F.city)+', '+TL(p.t):TL(p.t)],['Height',(ht/100).toFixed(2)+' m ('+inch(ht)+')'],['Weight',wt+' kg'],['Position',pos.charAt(0).toUpperCase()+pos.slice(1)],['Handedness',hand]];
  if(F.active&&F.sts.length){var cur=F.sts[F.sts.length-1];rows.push({h:'Team information'});rows.push(['Current team',CLB(cur.n,cur.ci)]);rows.push(['Number',p.e[n1-1][1]])}
  if(F.youth){rows.push({h:F.yEnd-F.by>19?'Amateur career':'Youth career'});rows.push([(F.yEnd-3)+'\u2013'+F.yEnd,CLB(F.youth.n,F.youth.ci)])}
  if(F.uni){rows.push({h:'College career'});rows.push([F.uni[0]+'\u2013'+F.uni[1],esc(F.uni[2])])}
  if(F.sts.length){rows.push({h:'Senior career'});F.sts.forEach(function(x){rows.push([x.a+'\u2013'+(x.b>=LASTY&&F.active?'':x.b),CLB(x.n,x.ci)+(x.home?'':' <small>('+esc(x.n)+')</small>')+(x.apps?' <small>'+x.apps+' apps</small>':'')])})}
  rows.push({h:'National team'});rows.push([F.deb+'\u2013'+(F.iEnd||''),TL(p.t)+' <small>'+F.caps+' caps ('+F.cpts+' pts)</small>']);
  rows.push(['World Cups',ys.map(function(y){return '<a href="#'+wcLink(y)+'">'+y+'</a>'}).join(', ')]);
  if(F.med.length||F.hon.length){rows.push({h:'Honours'});F.med.forEach(function(m){rows.push([{Champions:'Winner','Runners-up':'Runner-up','Third place':'Third place'}[m[1]],'<a href="#'+wcLink(m[0])+'">'+m[0]+' World Cup</a>'])});if(F.hon.length)rows.push(['Awards',bioPl(F.hon.length,'World Cup award')])}
  h+=box(esc(p.n),flagImg(tm.flag).replace('class="fl"','class="fl" style="width:72px;height:54px"'),rows);
  /* lead */
  var clubsTxt=F.sts.map(function(x){return CLB(x.n,x.ci)}),era=Math.floor(ys[Math.floor((n1-1)/2)]/10)*10;
  var lead='<p><b>'+esc(p.n)+'</b> (born '+bioDate(F.born)+') is a'+(ret?' former':(/^[aeiou]/.test(pos)?'n':''))+' gridiron '+pos+' who '+(ret?'played':'plays')+' for the <a href="#'+tm.slug+'">'+esc(p.t)+'</a> national team'+(clubsTxt.length?' and, at club level, '+(ret?'for ':'for ')+bioList(clubsTxt):'')+'. '+s+' '+(n1>1?'played at '+n1+' IGA World Cups, between '+ys[0]+' and '+lastWC:'played at the <a href="#'+wcLink(ys[0])+'">'+ys[0]+' IGA World Cup</a>')+(c.pts?', scoring '+bioPl(c.pts,'point')+' in '+bioPl(c.g,'match','matches'):', making '+bioPl(c.g,'appearance'))+'.';
  if(F.tier===3){
    var bits=[];if(F.med.some(function(m){return m[1]==='Champions'}))bits.push('won the World Cup with '+bioN(p.t)+' in '+F.med.filter(function(m){return m[1]==='Champions'}).map(function(m){return m[0]}).join(' and '));
    var mvp=ys.filter(function(y){return PO.aw[String(y)]&&PO.aw[String(y)].mvp===i});if(mvp.length)bits.push('was named the most valuable player of the '+bioList(mvp.map(function(y){return '<a href="#wcaw-'+y+'">'+y+'</a>'}))+' tournament'+(mvp.length>1?'s':''));
    if(B.nrk[i]===1&&c.pts)bits.push('is '+bioN(p.t)+'\u2019s leading scorer in World Cup history');else if(B.rk[i]<=30)bits.push('ranks '+bioOrd(B.rk[i])+' among all World Cup scorers');
    if(F.hof)bits.push('was inducted into the <a href="#iga-halloffame">IGA Hall of Fame</a> in '+F.hof);
    lead+=' Regarded as one of the leading '+pos+'s of the '+era+'s, '+s+' '+(bits.length?bioList(bits)+'.':'was a regular in the national team for '+bioPl((F.iEnd||LASTY)-F.deb+1,'year')+'.');
  }
  h+=lead+'</p>';
  var sec=[['el','Early life']];if(F.sts.length)sec.push(['cc','Club career']);sec.push(['ic','International career']);if(F.tier>1||c.pts)sec.push(['sp','Style of play']);if(F.tier===3&&(ret||F.hof))sec.push(['lg','Legacy']);sec.push(['cs','Career statistics']);sec.push(['ho','Honours']);
  h+=toc(sec);
  /* early life */
  var el=s+' was born in '+(F.city?esc(F.city)+', '+TL(p.t):bioTL(p.t))+', in '+F.by+'. ';
  el+=bioPick(i,30,['As a child '+s+' played several sports before settling on gridiron at fourteen','The family were gridiron supporters, and '+s+' followed an older sibling into the game','Gridiron was a school sport where '+s+' grew up, and the first coaching came from teachers','A '+bioPick(i,31,['basketball','track','rugby','soccer','volleyball'])+' player at first, '+s+' switched to gridiron in secondary school','A school coach moved '+s+' to '+pos+' after a season in another position'])+'. ';
  if(F.youth)el+=(F.youth.sep?s+' then joined the youth teams of ':'At '+(15+Math.floor(R(32)*3))+' '+s+' joined the youth system of ')+CLB(F.youth.n,F.youth.ci)+(F.youth.sep&&F.sts[0]?', before a first professional contract abroad with '+CLB(F.sts[0].n,F.sts[0].ci)+'.':'.');
  if(F.tier===3&&hgCity&&F.city&&F.city!==hgCity)el+=' '+bioPick(i,33,['A scholarship took '+s+' to '+esc(hgCity)+' for upper secondary school, where the national youth programme was based.','Youth international selection followed at seventeen, with training camps in '+esc(hgCity)+'.']);
  else if(F.tier===3)el+=' '+s+' played for '+bioN(p.t)+' at youth level before the senior call-up.';
  if(F.uni)el+=' '+bioPick(i,34,['Before turning professional, '+s+' played university gridiron for '+esc(F.uni[2])+' from '+F.uni[0]+' to '+F.uni[1]+', and was capped by the national team '+(F.deb<F.uni[0]?'before that, in '+F.deb:'while still a student')+'.','A place at '+esc(F.uni[2])+' followed in '+F.uni[0]+'; '+s+' was already a national team player when the first professional contract followed in '+F.clubStart+'.']);
  h+='<h2 id="el">Early life</h2><p>'+el+'</p>';
  /* club career */
  if(F.sts.length){
    h+='<h2 id="cc">Club career</h2>';
    F.sts.forEach(function(x,k){
      var lg=LGL(x.n,x.L.n),cl=CLB(x.n,x.ci),yrs=x.b>=LASTY&&F.active?'since '+x.a:x.a+' to '+x.b,t='';
      if(k===0)t+=s+' made a senior debut for '+cl+' of the '+lg+(x.home||x.L.n.indexOf(x.n)>=0?'':' in '+bioThe(x.n)+T(x.n))+' in '+x.a+(x.club&&x.club.c?', the club from '+esc(x.club.c)+(x.club.st?' that plays at '+esc(x.club.st):''):'')+'. ';
      else t+='In '+x.a+' '+s+' moved '+(x.home?(F.sts[k-1].home?'to ':'home to '):'abroad to ')+cl+' of the '+lg+(x.home||x.L.n.indexOf(x.n)>=0?'':' in '+bioThe(x.n)+T(x.n))+'. ';
      t+='Over '+bioPl(x.seasons,'season')+' ('+yrs+') '+s+' made '+bioPl(x.apps,'appearance')+' for the club. ';
      if(x.ti.length)t+=cl+' won the '+esc(x.L.fin||'championship')+' in '+bioList(x.ti.map(function(y){return SEA(x.n,y)}))+(x.ru.length?' and lost the final in '+bioList(x.ru.map(function(y){return SEA(x.n,y)})):'')+'. ';
      else if(x.ru.length)t+='The club reached the '+esc(x.L.fin||'final')+' in '+bioList(x.ru.map(function(y){return SEA(x.n,y)}))+' but lost. ';
      else if(F.tier>1)t+=bioPick(i,50+k,['The club did not win a title in that time.','The club spent those seasons outside the title places.','Those were years without a trophy for the club.'])+' ';
      if(F.tier===3&&x.seasons>=4)t+=bioPick(i,60+k,[s+' was named club captain in '+(x.a+2)+'.',s+' signed a contract extension in '+(x.a+2)+', turning down offers from abroad.','Supporters voted '+s+' the club\u2019s player of the season in '+(x.a+1+Math.floor(R(61+k)*(x.seasons-1)))+'.'])+' ';
      if(k===F.sts.length-1&&!F.active&&x.b>=F.ys[F.ys.length-1])t+=s+' retired at the end of the '+x.b+' season'+(x.b-F.by>=30?', aged '+(x.b-F.by):'')+'.';
      h+=(F.tier===3&&F.sts.length>1?'<h3>'+esc(x.name)+'</h3>':'')+'<p>'+t+'</p>';
    });
  }
  /* international career */
  h+='<h2 id="ic">International career</h2>';
  h+='<p>'+s+' made a senior debut for '+bioThe(p.t)+T(p.t)+' in '+F.deb+(F.deb<ys[0]?', '+(ys[0]-F.deb===1?'a year':bioPl(ys[0]-F.deb,'year'))+' before '+(n1>1?'the first World Cup':'the World Cup'):' in the year of '+(n1>1?'the first World Cup':'the World Cup'))+'. ';
  h+=F.iEnd?s+' won '+F.caps+' caps'+(F.cpts?' and scored '+bioPl(F.cpts,'point'):'')+' before leaving the national team in '+F.iEnd+'.':s+' has won '+F.caps+' caps'+(F.cpts?' and scored '+bioPl(F.cpts,'point'):'')+' for the national team.';
  h+='</p>';
  p.e.forEach(function(e,k){
    var y=e[0],res=opFinish(p.t,y),aw=bioAw(i,y),host=bioWCHost(y),gs=F.games.filter(function(g){return g.y===y}),t='';
    var gap=k?y-p.e[k-1][0]:0;
    t+=(k===0?'At the ':gap===4?['Four years later, at the ','At the ','Back at the finals for the '][(i+k)%3]:bioPick(i,70+k,[gap+' years later, '+s+' returned for the ','After missing '+bioPl(gap/4-1,'tournament')+', '+s+' was back for the ']))+'<a href="#'+wcLink(y)+'">'+y+' World Cup</a>'+(host?' in '+bioN(host):'')+', ';
    if(/returned for|was back for/.test(t))t=t.replace(/, $/,'. ');
    t+=s+' wore number '+e[1]+' and played '+bioPl(e[2],'match','matches')+(e[3]?', scoring '+bioPl(e[3],'point')+(e[4]?' with '+bioPl(e[4],'touchdown'):'')+(e[5]?(e[4]?' and ':' with ')+bioPl(e[5],'field goal'):''):'')+(e[6]?(e[3]?' and throwing ':', throwing ')+bioPl(e[6],'touchdown pass','touchdown passes'):'')+'. ';
    t+=bioN(p.t,true)+' '+(res==='Champions'?'won the tournament':res==='Runners-up'?'lost in the final':res==='Third place'?'finished third':res==='Fourth place'?'finished fourth':res==='Group stage'?'went out in the group stage':res?'went out in the '+res.toLowerCase():'did not reach the knockout stage')+'. ';
    if(gs.length&&F.tier>1&&gs[0].pts>=Math.max(10,e[3]/Math.max(1,e[2])))t+='The best game was '+bioGameTxt(gs[0],p.t)+', in which '+s+' scored '+gs[0].pts+' points. ';
    if(y===2030&&p.p30!==null)t+='Every scoring play of that tournament is in the <a href="#pl-'+p.p30+'">2030 scoring log</a>. ';
    if(aw.length)t+=s+' was named '+bioList(aw.map(function(a){return a==='all-tournament team'?'to the all-tournament team':a==='leader in touchdowns'?'the leader in touchdowns':'the '+a}))+' (<a href="#wcaw-'+y+'">awards</a>). ';
    if(!e[3]&&!e[2])t+=s+' was in the squad but did not play. ';
    h+=(F.tier===3&&n1>1?'<h3>'+y+' World Cup</h3>':'')+'<p>'+t+'</p>';
  });
  if(F.teamTitles.length&&F.tier>1)h+='<p>During '+s+'\u2019s international career '+bioN(p.t)+' also won the '+bioList(F.teamTitles.slice(0,6).map(function(x){return esc(x[1])}))+(F.teamTitles.length>6?' and '+bioPl(F.teamTitles.length-6,'other title'):'')+'.</p>';
  /* style of play */
  if(F.tier>1||c.pts)h+='<h2 id="sp">Style of play</h2><p>'+bioStyle(F)+'</p>';
  /* legacy */
  if(F.tier===3&&(ret||F.hof)){
    var lg2=[];
    if(F.hof)lg2.push(s+' was inducted into the <a href="#iga-halloffame">IGA Hall of Fame</a> in '+F.hof+', four years after the last World Cup.');
    if(B.rk[i]<=100)lg2.push('With '+c.pts+' points, '+s+' is '+bioOrd(B.rk[i])+' on the all-time World Cup scoring list and '+bioOrd(B.nrk[i])+' for '+bioN(p.t)+'.');
    if(ret)lg2.push(bioPick(i,80,['After retiring, '+s+' worked as a television analyst for '+bioN(p.t)+'\u2019s World Cup coverage.','After retiring, '+s+' coached at youth level'+(F.youth?' at '+CLB(F.youth.n,F.youth.ci):'')+'.','After retiring, '+s+' ran a gridiron school in '+(F.city?esc(F.city):'the home town')+'.','Since retiring, '+s+' has served as an ambassador for the national federation.']));
    h+='<h2 id="lg">Legacy</h2><p>'+lg2.join(' ')+'</p>';
  }
  /* statistics */
  h+='<h2 id="cs">Career statistics</h2>';
  if(F.sts.length)h+='<h3>Club</h3><div class="scroll"><table class="wt full"><tr><th>Club</th><th>League</th><th>Seasons</th><th>Apps</th><th>Titles</th></tr>'+F.sts.map(function(x){return '<tr><td class="l">'+CLB(x.n,x.ci)+'</td><td class="l">'+LGL(x.n,x.L.n)+'</td><td class="c">'+x.a+'\u2013'+(x.b>=LASTY&&F.active?'':x.b)+'</td><td class="c">'+(x.apps||'\u2013')+'</td><td class="c">'+x.ti.length+'</td></tr>'}).join('')+'<tr><th colspan="3">Total</th><th>'+F.sts.reduce(function(a,x){return a+x.apps},0)+'</th><th>'+F.sts.reduce(function(a,x){return a+x.ti.length},0)+'</th></tr></table></div>';
  h+='<h3>International</h3><table class="wt"><tr><th>Team</th><th>Years</th><th>Caps</th><th>Points</th></tr><tr><td class="l">'+T(p.t)+'</td><td class="c">'+F.deb+'\u2013'+(F.iEnd||'')+'</td><td class="c">'+F.caps+'</td><td class="c">'+F.cpts+'</td></tr></table>';
  h+='<h3>World Cup</h3><div class="scroll"><table class="wt full"><tr><th>Tournament</th><th>Team result</th><th>No.</th><th>Matches</th><th>Points</th><th>TD</th><th>FG</th><th>TD passes</th></tr>'+p.e.map(function(e){return '<tr><td class="c"><a href="#'+wcLink(e[0])+'">'+e[0]+'</a></td><td class="l">'+esc(opFinish(p.t,e[0]))+'</td><td class="c">'+e[1]+'</td><td class="c">'+e[2]+'</td><td class="c">'+e[3]+'</td><td class="c">'+e[4]+'</td><td class="c">'+e[5]+'</td><td class="c">'+e[6]+'</td></tr>'}).join('')+(n1>1?'<tr><th colspan="3">Total</th><th>'+c.g+'</th><th>'+c.pts+'</th><th>'+c.td+'</th><th>'+c.fg+'</th><th>'+c.ptd+'</th></tr>':'')+'</table></div>';
  if(F.games.length){var gl=F.games.slice().sort(function(a,b){return a.y-b.y||a.n-b.n});h+=collapse('World Cup matches with a score ('+gl.length+')','<div class="scroll"><table class="wt full"><tr><th>Year</th><th>Stage</th><th>Opponent</th><th>Result</th><th>Points</th><th>TD</th><th>FG</th></tr>'+gl.map(function(g){var a=g.r,us=a?(a[0]===p.t?a[2]:a[3]):0,th=a?(a[0]===p.t?a[3]:a[2]):0,opp=a?(a[0]===p.t?a[1]:a[0]):'';return '<tr><td class="c">'+g.y+'</td><td class="l">'+esc(g.st)+'</td><td class="l">'+T(opp)+'</td><td class="c"><a href="#gm-'+g.key+'-'+g.n+'">'+(us>th?'W':'L')+' '+sc(us,th,a&&a[4])+'</a></td><td class="c">'+g.pts+'</td><td class="c">'+g.td+'</td><td class="c">'+g.fg+'</td></tr>'}).join('')+'</table></div>',F.tier===3&&gl.length<=8)}
  /* honours */
  var club=[];F.sts.forEach(function(x){if(x.ti.length)club.push(esc(x.L.fin||x.L.n)+': '+x.ti.join(', ')+' <small>('+CLB(x.n,x.ci)+')</small>');if(x.ru.length)club.push(esc(x.L.fin||x.L.n)+' runner-up: '+x.ru.join(', ')+' <small>('+CLB(x.n,x.ci)+')</small>')});
  var intl=F.med.map(function(m){return 'IGA World Cup '+({Champions:'winner','Runners-up':'runner-up','Third place':'third place'}[m[1]])+': <a href="#'+wcLink(m[0])+'">'+m[0]+'</a>'});
  var ind=F.hon.map(function(x){return esc(x)});if(F.hof)ind.push('<a href="#iga-halloffame">IGA Hall of Fame</a>: inducted '+F.hof);
  h+='<h2 id="ho">Honours</h2>';
  if(!club.length&&!intl.length&&!ind.length)h+='<p>'+s+' has not won a major honour.</p>';
  [['Club',club],['International',intl],['Individual',ind]].forEach(function(x){if(x[1].length)h+='<p><b>'+x[0]+'</b></p><ul>'+x[1].map(function(l){return '<li>'+l+'</li>'}).join('')+'</ul>'});
  /* records */
  var rec=[];
  if(B.rk[i]<=50&&c.pts)rec.push(bioOrd(B.rk[i])+' in all-time World Cup points ('+c.pts+')');
  if(B.nrk[i]<=3&&c.pts)rec.push(B.nrk[i]===1?bioN(p.t,true)+'\u2019s all-time leading World Cup scorer':bioOrd(B.nrk[i])+' in World Cup points for '+bioN(p.t));
  if(B.tyRank[i])rec.push(B.tyRank[i].r===1?'Most points at a single World Cup: '+B.tyRank[i].p+' ('+B.tyRank[i].y+')':bioOrd(B.tyRank[i].r)+' highest points total at a single World Cup: '+B.tyRank[i].p+' ('+B.tyRank[i].y+')');
  var mt=B.mTop.filter(function(x){return x[1]===i})[0];if(mt){var mr=B.mTop.indexOf(mt)+1;rec.push((mr===1?'Most points in a World Cup match':bioOrd(mr)+' highest points total in a World Cup match')+': '+mt[0]+', '+bioGameTxt(mt[2],p.t)+' in '+mt[2].y)}
  if(n1===3)rec.push('One of '+B.three+' players to appear at three World Cups');
  if(rec.length)h+='<h2>Records</h2><ul>'+rec.map(function(r){return '<li>'+r+'</li>'}).join('')+'</ul>';
  h+='<p>Squads: '+ys.map(function(y){return '<a href="#wcsq-'+y+'-'+tm.slug+'">'+y+'</a>'}).join(' \u00b7 ')+(p.p30!==null?' \u00b7 <a href="#pl-'+p.p30+'">2030 scoring log</a>':'')+' \u00b7 <a href="#wcteam-'+tm.slug+'">'+esc(p.t)+' at the World Cup</a></p>';
  return h+'<div class="note">'+esc(p.n)+' is a fictional player. Club appearances, caps, birthplace and early life are generated from the simulated records.</div>'+footer();
}
/* categories at the foot of a biography */
function bioCats(i){
  var p=PO.p[i],c=[['IGA World Cup players','iga-wcrecords'],[p.t+' international gridiron players','wcteam-'+TEAM[p.t].slug]];
  p.e.forEach(function(e){c.push([e[0]+' IGA World Cup players','wcsq-'+e[0]])});
  (LG&&LG.pc[i]||[]).forEach(function(s){var n=LG.order[s[0]],L=lgOf(n);if(L&&!L.none&&L.c[s[1]]!=null&&TEAM[n])c.push([L.c[s[1]]+' players','club-'+TEAM[n].slug+'-'+s[1]])});
  if(BIO&&BIO.hof[i])c.push(['IGA Hall of Fame inductees','iga-halloffame']);
  var hn=opHonours(i);if(hn.length)c.push(['IGA World Cup award winners','wcaw-'+hn[0].slice(0,4)]);
  return c;
}
