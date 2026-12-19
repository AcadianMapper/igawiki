/* ---------------- older revisions and diffs with text ----------------
   IGAwiki's clock runs in the world's time: the recent changes log is dated December 2050
   (the site update days moved forward RC_SHIFT years), and every page has an older history
   going back to its creation, built deterministically from the page's own subject.
   Diffs rebuild the article's current text as wikitext and work out a believable earlier
   version from the edit summary. */
var RC_SHIFT=24,RC_T0=Date.UTC(2004,0,1),RCO={},RCWT={},RCNEW={};
function rcShiftD(s){return (+s.slice(0,4)+RC_SHIFT)+s.slice(4)}
function rcHash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rcWin(){if(rcWin.v)return rcWin.v;var ds=CHANGES.map(function(c){return rcShiftD(c[0])}).sort();return rcWin.v=[Date.parse(ds[0]+'T00:00:00Z'),Date.parse(ds[ds.length-1]+'T00:00:00Z')]}
function rcRid(t,r){return 100000000+Math.floor((t-RC_T0)/6e4)*4+(r==null?3:rcHash(r)%3)}
var RC_OLDU=['Endzone Eddie','Grid1ron','Perth Punter','Ottawa Gnome','Sideline Sage','Hashmark Harriet','Nickel Package','Snap Count','Tallinn Tackle','Wishbone72','Gridiron Bibliophile','Accra Audible','Pylon Cam','Quarter Four'];
var RC_ADMIN=['Gridiron Archivist','Hermes1907','Statto Lucía'];
function rcAllUsers(){return RC_USERS.concat(RC_OLDU)}
/* the regular editors of a page: they make many of its edits and take part on its talk page */
function rcRegulars(r){var R=rcRand(rcHash('reg:'+r)),A=rcAllUsers(),o=[];while(o.length<3){var u=A[Math.floor(R()*A.length)];if(o.indexOf(u)<0)o.push(u)}return o}
function rcYearOf(s){var m=String(s).match(/(19[89]\d|20[0-5]\d)/);return m?+m[1]:null}
/* what a page is about, when it was created and which years were busy */
function rcInfo(r){
  var I={k:rcKind(r),c:2004,ev:[],imp:2,base:1.2,size:3000},m,t,A;
  if(BYSLUG[r]){t=BYSLUG[r];I.k='team';I.t=t;A=wcAll().T[t.name];
    var rk=(RANKY[LASTY-1]||{})[t.name]||RANK[t.name]||200;I.imp=rk<=16?4:rk<=50?3:rk<=130?2:1;
    I.c=t.born?2035:Math.max(2004,Math.min(2009,(t.aff||1998)+6));if(isNew(t))I.c=Math.max(I.c,2030);
    I.base=[1.5,3,5.5,9][I.imp-1];I.size=[2500,4500,7000,11000][I.imp-1];
    if(A)Object.keys(A.ap).forEach(function(y){I.ev.push({y:+y,m:5,len:50,n:3+I.imp*3,tag:'wc'});I.ev.push({y:+y-1,m:8,len:90,n:1+I.imp,tag:'q'})});
    if(t.born)I.ev.push({y:2035,m:2,len:60,n:6,tag:'split'});
  }
  else if(m=r.match(/^opl-(\d+)$/)){t=PO.p[+m[1]];I.k='player';I.p=t;if(t){I.c=Math.max(2004,t.e[0][0]-(t.e[0][0]<2006?0:1));if(I.c===t.e[0][0]-1)I.cm=10;t.e.forEach(function(e){I.ev.push({y:e[0],m:5,len:45,n:2+Math.min(4,e[2]||0),tag:'wc'})})}I.base=.6;I.size=900;I.imp=1}
  else if(m=r.match(/^gm-([a-z]+)(\d{4})?\w*-(\d+)$/)){I.k='match';var dd=DATES[r.slice(3).replace(/-\d+$/,'')];var ds=dd&&dd[+m[3]];var y=ds?+ds.slice(0,4):(+m[2]||rcYearOf(r)||2030);I.c=Math.max(2004,y);I.at=ds?Date.parse(ds+'T16:00:00Z'):Date.UTC(y,5,15,16);if(y<2004)I.at=null;I.base=.35;I.size=1600;I.imp=m[1]==='wc'?2:1;if(m[1]==='wc')I.base=.6}
  else if(m=r.match(/^(?:wc-|iga-wc)(\d{4})$/)){var wy=+m[1];I.k='wc';I.y=wy;I.c=Math.max(2004,wy-6);I.base=4;I.size=9000;I.imp=4;I.ev.push({y:wy,m:5,len:55,n:70,tag:'wc'},{y:wy-1,m:11,len:20,n:10,tag:'draw'},{y:wy-1,m:8,len:100,n:8,tag:'q'});if(wy-6>=2004)I.ev.push({y:wy-6,m:9,len:30,n:6,tag:'host'})}
  else if(m=r.match(/^iga-wc(\d{4})-qual$/)){I.k='wcq';I.y=+m[1];I.c=I.y-2;I.base=3;I.size=12000;I.imp=3;I.ev.push({y:I.y-1,m:8,len:100,n:30,tag:'q'})}
  else if(m=r.match(/^(wcaw|wcsq)-(\d{4})/)){I.k='wcsub';I.y=+m[2];I.c=Math.max(2004,I.y);I.cm=5;I.base=1;I.size=6000;I.ev.push({y:I.y,m:5,len:50,n:20,tag:'wc'})}
  else if(m=r.match(/^mgr-(\d+)$/)){t=MGR.filter(function(x){return x.id===+m[1]})[0];I.k='coach';I.m=t;if(t){var s0=t.s.filter(function(s){return s[2]>=2005})[0]||t.s[0];I.c=Math.max(2005,s0[1]);t.s.forEach(function(s){if(s[1]>=I.c)I.ev.push({y:s[1],m:1,len:60,n:3,tag:'appt',team:s[0]})})}I.base=.5;I.size=1200;I.imp=1}
  else if(m=r.match(/^stad-(\d+)$/)){t=HIST.s.filter(function(x){return x.id===+m[1]})[0];I.k='stadium';I.s=t;if(t){I.c=Math.max(2006,t.f||2006);(t.top||[]).forEach(function(x){var y=+x[3].slice(0,4);if(y>=I.c)I.ev.push({y:y,m:+x[3].slice(5,7)-1,len:5,n:2,tag:'match'})})}I.base=.6;I.size=2200;I.imp=1}
  else if(m=r.match(/^ref-(\d+)$/)){t=HIST.r.filter(function(x){return x.i===+m[1]})[0];I.k='ref';I.rf=t;I.c=t?Math.max(2008,(t.f||2000)+8):2010;I.base=.35;I.size=900;I.imp=1}
  else if(m=r.match(/^year-(\d{4})$/)){var yy=+m[1];I.k='year';I.y=yy;I.c=yy<2004?2007:yy;I.cm=yy<2004?3:0;I.base=1.4;I.size=4000;I.ev.push({y:yy,m:0,len:360,n:12,tag:'year'})}
  else if(m=r.match(/^ctrv-(.+)$/)){t=dmById(m[1]);I.k='ctrv';I.a=t;if(t){I.c=Math.max(2004,t.years[0]);t.years.forEach(function(y){if(y>=2004)I.ev.push({y:y,m:2,len:200,n:14,tag:'ctrv'})})}I.base=2.5;I.size=9000;I.imp=3}
  else if(m=r.match(/^conf-(\w+)$/)){I.k='conf';I.cf=m[1];I.c=/^(UGOA|EAGU)$/.test(m[1])?2031:2004;I.base=4;I.size=12000;I.imp=4;if(I.c===2031)I.ev.push({y:2031,m:0,len:40,n:20,tag:'split'})}
  else if(r==='home'){I.k='home';I.c=2004;I.base=6;I.size=7000;I.imp=4}
  else if(/^iga(-|$)/.test(r)||/^(cup|ic|gc|nl|cc|sc|reg|series|ann|league|club|wcteam|vs|xc|stadium|match|pl)-/.test(r)){I.k='misc';var yr=rcYearOf(r);I.c=yr&&yr>=2004?yr:2004+rcHash(r)%5;I.base=/^iga/.test(r)?3.5:1;I.size=/^iga/.test(r)?14000:4000;I.imp=/^iga(-wchist|-ranking|-rules|-members|-gov|$)/.test(r)?4:/^iga/.test(r)?3:1;if(/^iga/.test(r))WCYEARS.forEach(function(y){if(y>=I.c)I.ev.push({y:y,m:5,len:50,n:I.imp*2,tag:'wc'})})}
  else {I.k='misc';I.c=2010;I.base=.8;I.size=2500;I.imp=1}
  return I;
}
/* edit summaries for the older history; [section, summary] */
function rcOldSum(I,e,R){
  function p(a){return a[Math.floor(R()*a.length)]}
  var y=e.y,tag=e.tag,t=I.t;
  if(I.k==='team'){
    if(tag==='wc')return p([['World Cup record',y+' World Cup'],['Results',y+' World Cup: group stage'],['World Cup record','updated after '+y+' World Cup'],['Squad','named for the '+y+' World Cup'],['','Updated IGA ranking position'],['Results','added '+y+' results'],['Head coach','updated']]);
    if(tag==='q')return p([['Results',(y+1)+' World Cup qualifying'],['Qualification','updated'],['Results','added qualifiers']]);
    if(tag==='split')return p([['History','split from the '+(t&&t.born||'former member')],['','new federation, per IGA congress'],['Infobox','affiliation '+y]]);
    return p([['Head coach','updated'],['Results','added recent results'],['Kit','fixed colours'],['History','expanded'],['History','ce'],['Honours',''],['Rivalries','added source'],['Records',''],['Stadium','capacity per federation website'],['','Updated IGA ranking position'],['','copyedit'],['','Fixed typo'],['Players','updated caps'],['Nicknames','rm unsourced'],['','Added citation'],['','Neutral wording']]);
  }
  if(I.k==='player'){
    if(tag==='wc')return p([['International career',y+' World Cup'],['Career statistics','updated after '+y+' World Cup'],['','Added '+y+' World Cup stats'],['Honours','']]);
    return p([['Career statistics','updated'],['Club career','expanded'],['','Added birthplace'],['','Fixed infobox'],['','Stub sorting'],['','ce'],['Personal life','rm unsourced claim'],['','Added height and weight'],['','Fixed typo']]);
  }
  if(I.k==='match'){
    if(tag==='live')return p([['','Updated score'],['','score'],['Summary','first half'],['','Final score'],['Scoring summary',''],['','Updated attendance']]);
    return p([['Summary','expanded'],['','Fixed attendance per match report'],['Match details','fix quarter scores'],['Aftermath',''],['','Added referee'],['','ce'],['','Added citation']]);
  }
  if(I.k==='wc'||I.k==='wcsub'||I.k==='wcq'){
    var G='ABCDEFGHIJKL'.charAt(Math.floor(R()*12));
    if(tag==='wc')return p([['Group stage','Group '+G+' results'],['Group stage','Group '+G+' table'],['Knockout stage','round of 32'],['Knockout stage','round of 16'],['Knockout stage','quarter-finals'],['Final',''],['Statistics','top scorers updated'],['','Updated results'],['Discipline',''],['Venues','attendance'],['Awards','added']]);
    if(tag==='draw')return p([['Draw','group draw'],['Draw','added pots'],['Group stage','groups after the draw']]);
    if(tag==='q')return p([['Qualification','updated'],['Qualified teams','added'],['Qualification','play-off results']]);
    if(tag==='host')return p([['Host selection','added vote results'],['Host selection',''],['Bids','added']]);
    return p([['','ce lead'],['Broadcasting',''],['Venues','added map'],['Statistics',''],['','Fixed link'],['','Added citation'],['Squads','link']]);
  }
  if(I.k==='coach'){if(tag==='appt')return p([['Career','appointed by '+e.team],['','Updated current team'],['Managerial statistics','updated']]);return p([['Managerial statistics','updated'],['','Added nationality'],['','ce'],['Honours',''],['Career','expanded']])}
  if(I.k==='stadium'){if(tag==='match')return p([['Notable matches','added '+y],['','Updated attendance record']]);return p([['History','renovation'],['','Updated capacity'],['','Added coordinates'],['Transport',''],['','ce']])}
  if(I.k==='year')return p([['Events','added'],['Results',''],['','ce'],['Congress',''],['Deaths','rm, not notable'],['Results','fixed scores']]);
  if(I.k==='ctrv')return p([['Background','ce'],['Aftermath','expanded'],['','Added citation'],['Reactions',''],['','Neutral wording'],['Inquiry','added findings'],['','rm unsourced'],['Timeline','']]);
  if(I.k==='conf')return p([['Members','updated'],['Competitions',''],['Presidents','list'],['','ce'],['Ranking',''],['History','expanded']]);
  if(I.k==='home')return p([['','Updated In the news'],['','Updated Did you know'],['','Updated On this day'],['','Fixed error reported at Talk:Main Page'],['','Rotated featured article']]);
  if(I.k==='ref')return p([['','Added nationality'],['Matches',''+y],['','ce']]);
  return p([['','ce'],['','Fixed link'],['See also',''],['References','fix cite'],['','Wording'],['History','expanded'],['','Updated']]);
}
function rcCreateSum(t){return 'Created page with \u2018\u0027\u0027\u0027'+t.replace(/ \(.*/,'')+'\u0027\u0027\u0027 is\u2026\u2019'}
/* the history of a page before the recent changes window, oldest first */
function rcOld(r){
  if(RCO[r])return RCO[r];
  if(!RC&&!rcOld.busy){rcOld.busy=1;try{rcBuild()}finally{rcOld.busy=0}if(RCO[r])return RCO[r]}
  if(RCNEW[r])return RCO[r]={L:[],size:0,I:rcInfo(r)};
  var R=rcRand(rcHash(r)),I=rcInfo(r),W=rcWin(),end=W[0]-36e5,title=rcTitle(r,TITLES[r]||r),reg=rcRegulars(r),A=rcAllUsers(),L=[];
  function pick(a){return a[Math.floor(R()*a.length)]}
  var t0=I.at?I.at+Math.floor(60+R()*90)*6e4:Date.UTC(I.c,I.cm!=null?I.cm:Math.floor(R()*12),1+Math.floor(R()*27),Math.floor(R()*24),Math.floor(R()*60));
  if(I.c>LASTY||t0>=end){RCO[r]={L:[],size:I.size,I:I};return RCO[r]}
  var ts=[];
  var y0=new Date(t0).getUTCFullYear();
  for(var y=y0;y<=LASTY;y++){
    var n=Math.floor(I.base*(.5+R())+(R()<I.base%1?1:0));
    for(var j=0;j<n;j++)ts.push({t:Date.UTC(y,0,1)+Math.floor(R()*365*864e2)*1e3,y:y,tag:''});
  }
  I.ev.forEach(function(e){if(e.y<y0||e.y>LASTY)return;var n=Math.floor(e.n*(.6+R()*.8));for(var j=0;j<n;j++){var t=Date.UTC(e.y,e.m,1)+Math.floor(R()*e.len*864e2)*1e3;ts.push({t:t,y:e.y,tag:e.tag,team:e.team})}});
  if(I.at){var lv=3+Math.floor(R()*9);for(var j2=0;j2<lv;j2++)ts.push({t:I.at+Math.floor(R()*200)*6e4,y:I.c,tag:'live'})}
  ts=ts.filter(function(x){return x.t>t0&&x.t<end}).sort(function(a,b){return a.t-b.t});
  if(ts.length>420){var k=ts.length/420;ts=ts.filter(function(x,i){return Math.floor(i/k)!==Math.floor((i+1)/k)||i===ts.length-1})}
  var size=Math.floor(I.size*(.25+R()*.3)),lastT=t0,prev=null;
  function push(e){if(e.t<=lastT+6e4)e.t=lastT+6e4*(1+Math.floor(R()*3));lastT=e.t;e.r=r;e.title=title;e.id=rcRid(e.t,r);var before=e.n?0:size;e.size=Math.max(e.blank?40:200,before+e.d);e.d=e.size-before;size=e.size;e.prev=prev;e.old=true;prev=e;L.push(e);return e}
  push({t:t0,u:I.k==='match'&&R()<.5?pick(A):pick(reg.concat(A.slice(0,6))),n:true,s:rcCreateSum(title),d:size,tags:[]});
  /* the World Cup pages were moved to their current titles after a requested move */
  if(I.k==='wc'&&I.y>=2006){var mt=Date.UTC(Math.max(y0,Math.min(LASTY,I.y-1)),2,10+Math.floor(R()*15),11,20);if(mt>t0&&mt<end)ts.push({t:mt,y:I.y-1,tag:'move'});ts.sort(function(a,b){return a.t-b.t})}
  var vandals=[];
  ts.forEach(function(x){
    if(x.tag==='move'){push({t:x.t,u:'Gridiron Archivist',s:'Gridiron Archivist moved page [['+I.y+' World Cup (gridiron)]] to [['+title+']]: per [[Talk:'+title+'#Requested move|requested move]]',d:0,m:true,null:'move',tags:[]});return}
    var k=R(),e;
    if(x.tag==='live'){e={t:x.t,u:R()<.6?rcIP(R):pick(A),s:pick([['','Updated score'],['','score'],['Summary','first half'],['','Final score'],['Scoring summary','']]).filter(Boolean).join(': '),d:Math.floor(R()*120)-20,tags:R()<.5?['Mobile edit','Mobile web edit']:[]};push(e);return}
    if(k<.08){var b=pick(RC_BOT.filter(function(b){return x.y>=2009||!/CiteCheck/.test(b[0])}));e={t:x.t,u:b[0],s:b[1],bot:true,m:true,d:0}}
    else if(k<.24){e={t:x.t,u:rcIP(R),ip:true,s:R()<.5?'':rcOldSum(I,x,R).filter(Boolean).join(': '),d:0,tags:x.y>=2012&&R()<.6?['Mobile edit','Mobile web edit']:[]};if(R()<.35){e.vand=true;e.s='';e.vk=R()<.45?'blank':R()<.5?'num':'ins'}}
    else{var sm=rcOldSum(I,x,R),mi=R()<.3;e={t:x.t,u:R()<.5?pick(reg):pick(A),sec:sm[0],s:sm[1],m:mi,d:0,tags:x.y>=2013&&R()<.2?['Visual edit']:[]}}
    e.d=rcDelta(e,R,size);if(e.d>0&&!e.vand&&size>I.size*1.3)e.d=Math.ceil(e.d*.12);push(e);
    if(e.vand){vandals.push(e.t);var fx={t:e.t+Math.floor(1+R()*40)*6e4,u:R()<.4?pick(reg):pick(A),revert:e,m:true,tags:[R()<.6?'Rollback':'Undo']};
      fx.d=-e.d;e.tags=(e.tags||[]).concat(['Reverted']);var pv=e.prev;fx.s=fx.tags[0]==='Rollback'?'Reverted edits by [[U:'+e.u+']] to last version by '+(pv?'[[U:'+pv.u+']]':'the previous editor'):'Undid revision '+e.id+' by [[U:'+e.u+']]';if(fx.t<end)push(fx);
      var recent=vandals.filter(function(v){return e.t-v<60*864e5});
      if(recent.length>=3&&I.imp>=2&&R()<.7){vandals=[];var ex=new Date(e.t+(30+Math.floor(R()*60))*864e5);push({t:fx.t+Math.floor(5+R()*120)*6e4,u:pick(RC_ADMIN),s:'Protected \u201c[['+title+']]\u201d: Persistent vandalism ([Edit=Require autoconfirmed or confirmed access] (expires '+rcTime(+ex)+', '+rcDay(+ex)+' (UTC)))',d:0,m:true,null:'protect',tags:[]})}}
  });
  RCO[r]={L:L,size:size,I:I};
  return RCO[r];
}
/* what an edit does to the text, from its summary */
function rcClass(e){
  if(e.null)return 'null';
  if(e.revert)return 'revert';
  if(e.vand)return 'vand';
  if(e.n)return 'new';
  if(e.real)return 'section';
  var s=((e.sec||'')+' '+(e.s||'')).toLowerCase();
  if(/typo|spelling/.test(s))return 'typo';
  if(/ranking/.test(s))return 'rank';
  if(/date formats/.test(s))return 'datefmt';
  if(/rescuing/.test(s))return 'rescue';
  if(/redirect|fixed link/.test(s))return 'link';
  if(/category|sorting|stub/.test(s))return 'cat';
  if(/neutral/.test(s))return 'neutral';
  if(/rm unsourced|not notable|rm unsourced claim|rm,/.test(s))return 'rmclaim';
  if(/citation|source|fix cite|cite/.test(s))return 'cite';
  if(/\bce\b|copyedit|wording/.test(s))return 'ce';
  if(/birthplace|height|nationality|coordinates|capacity|referee|infobox|attendance|kit|colours|current team/.test(s))return 'ib';
  if(/added|expand|named|appointed|split|new federation|pots|groups after|renovation/.test(s))return 'expand';
  if(/score|statistics|caps|updated|table|stats/.test(s))return 'num';
  if(/world cup|group|round|quarter|final|qualif|results|draw|host|bids|venues|awards|discipline|broadcasting|history|honours|records|rivalries|aftermath|reactions|events|members|competitions|presidents|career|matches|transport|timeline|inquiry|congress|squad|see also|summary/.test(s))return e.d<0?'ce':'expand';
  if(e.d>600)return 'section';
  if(e.d>0)return 'expand';
  if(e.d<-300)return 'trivia';
  return 'ce';
}
function rcDelta(e,R,size){
  var c=rcClass(e),f=Math.floor;
  if(c==='vand')return e.vk==='blank'?-f(Math.min(size*.8,300+R()*3000)):e.vk==='num'?f(R()*3)-1:f(12+R()*90);
  return {typo:f(R()*5)-2,rank:f(R()*3)-1,datefmt:f(2+R()*30),rescue:f(140+R()*120),link:-f(5+R()*30),cat:f(30+R()*40),neutral:-f(8+R()*40),rmclaim:-f(80+R()*260),cite:f(150+R()*260),ce:f(R()*60)-40,ib:f(15+R()*70),num:f(R()*5)-2,section:f(1200+R()*4000),expand:f(80+R()*700),trivia:-f(300+R()*900)}[c]||0;
}
/* all revisions of a page, newest first, with prev links across the old history and the log */
function rcPageRevs(r){
  var X=rcBuild(),O=rcOld(r),L=X.E.filter(function(e){return e.r===r});
  return L.concat(O.L.slice().reverse());
}
/* ---- the article as wikitext ---- */
var RC_PUBS=['The Gridiron Weekly','International Gridiron Review','IGA Media','Endzone Daily','Pacific Gridiron Report','The Touchline','Gridiron Monthly','Le Journal du Gridiron'];
function rcCite(r,i,y,R){
  var tl=rcTitle(r,TITLES[r]||r).replace(/ \(.*\)$/,'');
  var M=RC_MONTHS[Math.floor(R()*12)],d=1+Math.floor(R()*27);
  var heads=[tl+': '+['match report','what we learned','the numbers behind the season','federation statement','official profile','five things to know'][Math.floor(R()*6)],'IGA confirms '+(y||'')+' '+['schedule','ranking','squad lists','decision','sanctions'][Math.floor(R()*5)],'"'+['We knew it was possible','This is only the start','A night we will never forget','The rules are the rules'][Math.floor(R()*4)]+'"'];
  var h=heads[Math.floor(R()*heads.length)].replace(/  +/g,' '),pub=RC_PUBS[Math.floor(R()*RC_PUBS.length)];
  var web=pub==='IGA Media';
  return {y:y,iso:y+'-'+('0'+(RC_MONTHS.indexOf(M)+1)).slice(-2)+'-'+('0'+d).slice(-2),dmy:d+' '+M+' '+y,
    txt:function(fmt,arch){return '<ref>{{cite '+(web?'web':'news')+' |title='+h+(web?' |url=https://www.iga.int/media/'+y+'/'+(rcHash(h)%90000+10000):'')+' |'+(web?'publisher':'work')+'='+pub+' |date='+(fmt==='iso'?this.iso:this.dmy)+(arch?' |archive-url=https://web.archive.org/web/'+(y+1)+'0101000000/https://www.iga.int/media/'+y+' |archive-date=1 January '+(y+1)+' |url-status=dead':'')+'}}</ref>'+(arch===false?'{{dead link|date='+RC_MONTHS[(rcHash(h)%12)]+' '+(y+2)+'}}':'')}};
}
function rcInline(n){
  if(n.nodeType===3)return n.nodeValue.replace(/\s+/g,' ');
  if(n.nodeType!==1)return '';
  var tg=n.tagName,inner=[].map.call(n.childNodes,rcInline).join('');
  if(tg==='IMG'||tg==='SCRIPT'||tg==='STYLE'||tg==='svg'||tg==='SVG')return '';
  if(n.classList&&(n.classList.contains('sw')))return '';
  if(tg==='BR')return '<br />';
  if(tg==='B'||tg==='STRONG')return "'''"+inner+"'''";
  if(tg==='I'||tg==='EM')return "''"+inner+"''";
  if(tg==='A'){var hr=n.getAttribute('href')||'',tx=inner.trim();if(!tx)return '';if(hr.charAt(0)!=='#'||n.getAttribute('data-sc'))return tx;
    if(n.querySelector('img'))return '{{flag|'+tx+'}}';
    var tgt=rcTitle(hr.slice(1),tx);return tgt===tx?'[['+tx+']]':'[['+tgt+'|'+tx+']]'}
  return inner;
}
function rcWT(r){
  if(RCWT[r])return RCWT[r];
  var st=window.setTimeout,h='';window.setTimeout=function(){return 0};
  try{h=pageHtml(r)||''}catch(err){h=''}finally{window.setTimeout=st}
  var d=document.createElement('div');d.innerHTML=h;
  var I=rcInfo(r),R=rcRand(rcHash('wt:'+r)),L=[],title=rcTitle(r,TITLES[r]||r),loading=/Loading match details/.test(h);
  function add(t,k){L.push({t:t,k:k||'p'})}
  var IB={team:'national gridiron team',player:'gridiron biography',coach:'gridiron biography',ref:'gridiron official',match:'gridiron match',wc:'international gridiron competition',wcq:'international gridiron competition',stadium:'venue',ctrv:'event',conf:'sports governing body',year:'year in gridiron'};
  var sd={team:'National gridiron federation',player:'Gridiron player',coach:'Gridiron head coach',ref:'Gridiron referee',match:'International gridiron match',wc:'International gridiron tournament',stadium:'Gridiron stadium',ctrv:'Controversy in international gridiron',conf:'Gridiron confederation',year:'Overview of the events of the year in international gridiron'}[I.k]||'IGAwiki article';
  add('{{Short description|'+sd+'}}','tpl');
  add('{{Use dmy dates|date='+RC_MONTHS[R()*12|0]+' '+Math.max(I.c,LASTY-Math.floor(R()*3))+'}}','tpl');
  var ib=d.querySelector('.infobox');
  if(ib){add('{{Infobox '+(IB[I.k]||'gridiron')+'','tpl');var cap=ib.querySelector('.cap');add('| name = '+(cap?cap.textContent.trim():title),'ib');
    ib.querySelectorAll('tr').forEach(function(tr){var th=tr.querySelector('th'),td=tr.querySelector('td');if(!th||!td)return;var key=th.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');if(!key)return;var v=rcInline(td).trim();if(v)add('| '+key+' = '+v,'ib')});add('}}','tpl')}
  var pi=0,tables=0;
  function walk(el){
    [].forEach.call(el.children,function(c){
      var tg=c.tagName,cl=c.className||'';
      if(/infobox|toc|hatnote|navbox|cats|estrip|note|notice|grid-nav/.test(cl)||tg==='FOOTER'||tg==='SCRIPT'||tg==='STYLE'||tg==='svg')return;
      if(tg==='H1'||c.classList.contains('sub'))return;
      if(tg==='H2'){L.push({t:'',k:'b'});add('== '+c.textContent.trim()+' ==','h')}
      else if(tg==='H3'){L.push({t:'',k:'b'});add('=== '+c.textContent.trim()+' ===','h')}
      else if(tg==='P'){var x=rcInline(c).trim();if(!x||/^Loading/.test(x))return;
        if(R()<.55&&/\.$/.test(x)){var y=rcYearOf(x.match(/(19[89]\d|20[0-5]\d)(?!.*(19[89]\d|20[0-5]\d))/)?RegExp.$1:'')||Math.max(I.c,LASTY-Math.floor(R()*10));var ct=rcCite(r,pi,y,R);L.push({t:x+ct.txt('dmy'),k:'p',ref:ct,base:x})}else add(x,'p');
        L.push({t:'',k:'b'});pi++}
      else if(tg==='UL'||tg==='OL'){[].forEach.call(c.children,function(li){var x=rcInline(li).trim();if(x)add((tg==='OL'?'# ':'* ')+x,'li')})}
      else if(tg==='TABLE'&&tables<5&&!/infobox/.test(cl)){tables++;add('{| class="wikitable'+(/sortable/.test(cl)?' sortable':'')+'"','tpl');var n=0;
        c.querySelectorAll('tr').forEach(function(tr){if(n++>30)return;var hd=tr.querySelector('th')&&!tr.querySelector('td');var cells=[].map.call(tr.children,function(x){return rcInline(x).trim()});add('|-','tpl');add((hd?'! ':'| ')+cells.join(hd?' !! ':' || '),hd?'th':'tr')});add('|}','tpl')}
      else if(tg==='DIV'||tg==='SECTION')walk(c);
    });
  }
  walk(d);
  L.push({t:'',k:'b'});add('== References ==','h');add('{{Reflist}}','tpl');L.push({t:'',k:'b'});
  if(I.k==='player'&&I.p){var nm=I.p.n.split(' ');add('{{DEFAULTSORT:'+nm.slice(1).join(' ')+', '+nm[0]+'}}','tpl')}
  var cd=document.createElement('div');try{cd.innerHTML=catsFor(r)||''}catch(err){}
  cd.querySelectorAll('a').forEach(function(a){add('[[Category:'+a.textContent.trim()+']]','cat')});
  if(!cd.querySelector('a'))add('[[Category:International gridiron]]','cat');
  var hy=0;L.forEach(function(x){var m=x.t.match(/(?:19[89]\d|20[0-5]\d)/g),own=m?Math.max.apply(null,m.map(Number)):0;if(x.k==='h'){hy=x.t.indexOf('== ')===0&&x.t.indexOf('=== ')!==0?own:Math.max(own,hy)}x.y=Math.max(own,x.k==='h'?0:hy)});
  var out={L:L,loading:loading};
  if(!loading)RCWT[r]=out;
  return out;
}
/* ---- turning the current text into the text before an edit ---- */
var RC_TYPOS=[['received','recieved'],['their','thier'],['which','wich'],['tournament','tournement'],['qualified','qualifed'],['against','agianst'],['between','betwen'],['federation','federaton'],['successful','succesful'],['until','untill'],['separate','seperate'],['first','frist'],['championship','championhsip'],['second','secound'],['finished','finshed'],['defeated','defeted'],['quarter','quater'],['beginning','begining'],['appearance','appearence'],['occurred','occured'],['following','follwing'],['national','nationnal']];
var RC_CE=[[' won ',' managed to win '],[' beat ',' defeated '],[' after ',' following '],[' the first ',' the very first '],[' was ',' was actually '],[' in front of ',' in front of a crowd of '],[' played ',' had played '],[' became ',' went on to become '],[' because ',' due to the fact that '],[' also ',' '],[' finished ',' ended up finishing '],[' their ',' its ']];
var RC_PUFF=['famous','legendary','incredible','historic','dominant','brilliant','shocking','superb'];
var RC_VAND=['!!!! BEST TEAM EVER !!!!','lol','hi mum','this page is wrong','GO {T}!!!','Jayden was here','{T} are rubbish','I LOVE THIS TEAM','who even watches this','6-7'];
var RC_CLAIM={team:'It is widely considered one of the most passionate supporter bases in international gridiron.',player:'{S} is widely regarded as one of the best players of their generation.',coach:'{S} is known for a famously strict training regime.',match:'Many observers called it the greatest match ever played.',wc:'It is considered by many to be the best World Cup ever held.',stadium:'The stadium is said to be the loudest in the confederation.',ctrv:'Most fans believe the decision was made before the meeting even started.',year:'Many consider this the most important year in IGA history.'};
function rcYearsOk(t,y){var m=t.match(/(?:19[89]\d|20[0-5]\d)/g);return !m||m.every(function(x){return +x<=y})}
function rcMutate(r,e,W){
  var L=W.L,c=rcClass(e.revert||e),R=rcRand(rcHash('m:'+(e.revert||e).id)),y=new Date((e.revert||e).t).getUTCFullYear();
  var flip=!!e.revert,ev=e.revert||e;
  var sa=-1,sb=-1;if(ev.sec){var sl=ev.sec.toLowerCase().split(/[ :]/)[0];L.forEach(function(x,i){if(sa<0&&x.k==='h'&&x.t.toLowerCase().indexOf(sl)>=0)sa=i});if(sa>=0){sb=sa+1;while(sb<L.length&&L[sb].k!=='h')sb++}}
  function cand(f){var o=[],o2=[];L.forEach(function(x,i){if(f(x,i)&&(x.y||0)<=y){o.push(i);if(i>sa&&i<sb)o2.push(i)}});return o2.length?o2:o}
  function one(a){return a.length?a[Math.floor(R()*a.length)]:-1}
  var I=rcInfo(r),S=(I.p&&I.p.n||I.m&&I.m.n||rcTitle(r,'')).split(' ').slice(-1)[0];
  var res=null,i,x,cur;
  function rep(i,old){return {at:i,a:old,b:[L[i].t]}}
  if(c==='null')return null;
  if(c==='typo'){var ps=cand(function(x){return x.k==='p'||x.k==='li'});i=one(ps);if(i>=0){cur=L[i].t;var tp=RC_TYPOS.filter(function(p){return cur.indexOf(' '+p[0]+' ')>=0});
      if(tp.length){var q=tp[Math.floor(R()*tp.length)];res=rep(i,[cur.replace(' '+q[0]+' ',' '+q[1]+' ')])}
      else{var w=cur.match(/ [a-z]{6,} /g);if(w){var ww=w[Math.floor(R()*w.length)],k=2+Math.floor(R()*(ww.length-5));res=rep(i,[cur.replace(ww,ww.slice(0,k)+ww.charAt(k+1)+ww.charAt(k)+ww.slice(k+2))])}}}}
  else if(c==='ce'||c==='neutral'){var ps2=cand(function(x){return x.k==='p'});i=one(ps2);if(i>=0){cur=L[i].t;
      if(c==='neutral'||R()<.3){var ln=cur.match(/\[\[[^\]]+\]\]/g);var pf=RC_PUFF[Math.floor(R()*RC_PUFF.length)];res=ln?rep(i,[cur.replace(ln[Math.min(ln.length-1,1)],'the '+pf+' '+ln[Math.min(ln.length-1,1)]).replace(/the the /,'the ')]):rep(i,[cur.replace(/\.(<ref|$)/,', which was '+pf+'.$1')])}
      else{var ce=RC_CE.filter(function(p){return cur.indexOf(p[0])>=0});if(ce.length){var q2=ce[Math.floor(R()*ce.length)];res=rep(i,[cur.replace(q2[0],q2[1])])}else res=rep(i,[cur.replace(/ the /,' the the ')])}}}
  else if(c==='cite'){var ps3=cand(function(x){return x.ref});i=one(ps3);if(i>=0)res=R()<.5?rep(i,[L[i].base]):rep(i,[L[i].base.replace(/\.$/,'.{{citation needed|date='+RC_MONTHS[Math.floor(R()*12)]+' '+y+'}}')])}
  else if(c==='datefmt'){i=one(cand(function(x){return x.ref}));if(i>=0)res=rep(i,[L[i].base+L[i].ref.txt('iso')])}
  else if(c==='rescue'){i=one(cand(function(x){return x.ref}));if(i>=0){var nt=L[i].base+L[i].ref.txt('dmy',true);return {at:i,a:[L[i].base+L[i].ref.txt('dmy',false)],b:[nt],nb:[nt]}}}
  else if(c==='link'){i=one(cand(function(x){return /\[\[[^\]|]+\]\]/.test(x.t)&&x.k!=='cat'}));if(i>=0){cur=L[i].t;var lk=cur.match(/\[\[([^\]|]+)\]\]/g);var l1=lk[Math.floor(R()*lk.length)],nm2=l1.slice(2,-2);res=rep(i,[cur.replace(l1,'[['+nm2+(BYSLUG[nm2.replace(/ /g,'-')]||TEAM[nm2]?' national gridiron team':' (gridiron)')+'|'+nm2+']]')])}}
  else if(c==='cat'){var cs=cand(function(x){return x.k==='cat'});i=cs.length?cs[cs.length-1]:-1;if(i>=0)res={at:i,a:[],b:[L[i].t]}}
  else if(c==='rmclaim'){i=one(cand(function(x){return x.k==='p'}));if(i>=0){var cl=(RC_CLAIM[I.k]||RC_CLAIM.year).replace('{S}',S);res=rep(i,[L[i].t+' '+cl+'{{citation needed|date='+RC_MONTHS[Math.floor(R()*12)]+' '+y+'}}'])}}
  else if(c==='rank'){i=one(cand(function(x){return x.k==='ib'&&/rank/.test(x.t)&&/\d/.test(x.t)}));if(i<0)i=one(cand(function(x){return (x.k==='ib'||x.k==='tr')&&/\d/.test(x.t)}))}
  else if(c==='num'){i=one(cand(function(x){return (x.k==='tr'||x.k==='ib')&&/\b\d{1,3}(,\d{3})?\b/.test(x.t.replace(/(19[89]\d|20[0-5]\d)/g,''))}))}
  else if(c==='ib'){var ibs=cand(function(x){return x.k==='ib'&&!/^\| name =/.test(x.t)});var want=((ev.s||'')+' '+(ev.sec||'')).toLowerCase().match(/birthplace|height|nationality|coordinates|capacity|referee|attendance|kit|current team/);
      if(want){var wk={birthplace:'born',height:'height',nationality:'nation',coordinates:'city',capacity:'capacity',referee:'referee',attendance:'attendance',kit:'kit',current_team:'team'}[want[0].replace(' ','_')];var hit=ibs.filter(function(j){return L[j].t.indexOf(wk)>=0});if(hit.length)ibs=hit}
      i=one(ibs);if(i>=0)res=R()<.6?{at:i,a:[],b:[L[i].t]}:rep(i,[L[i].t.replace(/= .*/,'= ')])}
  else if(c==='expand'){var SB=/([a-z]{2,}|\d|\]\]|''')\.(<ref.*?<\/ref>)? (?=[A-Z\[{'])/;i=one(cand(function(x){return x.k==='p'&&SB.test(x.t)}));if(i>=0){cur=L[i].t;var mm=cur.match(SB);res=rep(i,[cur.slice(0,mm.index+mm[0].length-1)])}else{i=one(cand(function(x){return x.k==='p'}));if(i>=0)res={at:i,a:[],b:[L[i].t,'']}}}
  else if(c==='section'||c==='new'){var hs=cand(function(x){return x.k==='h'&&!/References/.test(x.t)});
      if(hs.length){i=hs[Math.floor(R()*hs.length)];var j=i+1;while(j<L.length&&L[j].k!=='h'&&j-i<14)j++;if(L[j-1]&&L[j-1].k==='b')j--;var blk=L.slice(i-1>=0&&L[i-1].k==='b'?i-1:i,j).map(function(x){return x.t});res={at:i-1>=0&&L[i-1].k==='b'?i-1:i,a:[],b:blk}}}
  else if(c==='trivia'){i=one(cand(function(x){return x.k==='h'&&/References/.test(x.t)}));if(i<0)i=L.length-1;var tv=['','== Trivia ==','* '+(I.k==='player'?S+' has a pet dog called Blitz.':'The team mascot is a cartoon '+['eagle','bear','lion','shark','falcon'][Math.floor(R()*5)]+' called '+['Spike','Rocky','Gus','Toby'][Math.floor(R()*4)]+'.'),'* '+['Fans sing the same song after every touchdown.','The kit was once printed with the wrong flag.','A dog ran onto the field during the second quarter.'][Math.floor(R()*3)],'* '+['It rained for the whole match.','Tickets sold out in eleven minutes.','The match ball is kept at the federation museum.'][Math.floor(R()*3)]];res={at:i-1,a:tv,b:[],trv:1}}
  if((c==='rank'||c==='num')&&i>=0){cur=L[i].t;var nums=[];cur.replace(/(^|[^\d.,\u2032])(\d{1,3}(?:,\d{3})*)(?![\d.,\u2032\u2033]\d?)/g,function(m,pre,num,off){if(!/^(19[89]\d|20[0-5]\d)$/.test(num))nums.push([num,off+pre.length])});if(nums.length){var nm=nums[Math.floor(R()*nums.length)],v=+nm[0].replace(/,/g,''),nv=Math.max(0,v+(R()<.5?-1:1)*(1+Math.floor(R()*(v>100?v*.02:2))));var ns=v>=1000?nv.toLocaleString('en-US'):String(nv);if(ns===nm[0])ns=String(v+1);res=rep(i,[cur.slice(0,nm[1])+ns+cur.slice(nm[1]+nm[0].length)])}}
  if(c==='vand'){var vi=one(cand(function(x){return x.k==='p'||x.k==='ib'}));if(vi<0)return null;var tn=(I.t&&I.t.name)||title2(r);
    if(ev.vk==='blank'){var j2=vi;while(j2<L.length&&L[j2].k!=='h'&&j2-vi<6)j2++;res={at:vi,a:L.slice(vi,j2).map(function(x){return x.t}),b:[RC_VAND[Math.floor(R()*RC_VAND.length)].replace('{T}',tn)]};res={at:vi,a:res.a,b:res.b,vf:1}}
    else if(ev.vk==='num'&&/\d/.test(L[vi].t)){cur=L[vi].t;res={at:vi,a:[cur],b:[cur.replace(/\b(\d{1,3})\b/,function(m){return String(+m+7+Math.floor(R()*40))})],vf:1}}
    else{cur=L[vi].t;var vs=RC_VAND[Math.floor(R()*RC_VAND.length)].replace('{T}',tn);var sp=cur.indexOf('. ');res={at:vi,a:[cur],b:[sp>0?cur.slice(0,sp+1)+' '+vs+' '+cur.slice(sp+2):cur+' '+vs],vf:1}}
    if(!flip)return res;return {at:res.at,a:res.b,b:res.a}}
  if(!res)return null;
  return res;
}
function title2(r){return rcTitle(r,TITLES[r]||r)}
/* word-level diff for one changed line */
function rcWords(a,b){
  var A=a.match(/\s+|[^\s]+/g)||[],B=b.match(/\s+|[^\s]+/g)||[];
  if(A.length*B.length>90000)return ['<del class="dc">'+esc(a)+'</del>','<ins class="dc">'+esc(b)+'</ins>'];
  var n=A.length,m=B.length,D=[],i,j;for(i=0;i<=n;i++){D.push(new Int16Array(m+1))}
  for(i=n-1;i>=0;i--)for(j=m-1;j>=0;j--)D[i][j]=A[i]===B[j]?D[i+1][j+1]+1:Math.max(D[i+1][j],D[i][j+1]);
  var oa='',ob='',da='',db='';i=0;j=0;
  function fl(){if(da){oa+='<del class="dc">'+esc(da)+'</del>';da=''}if(db){ob+='<ins class="dc">'+esc(db)+'</ins>';db=''}}
  while(i<n||j<m){if(i<n&&j<m&&A[i]===B[j]){fl();oa+=esc(A[i]);ob+=esc(B[j]);i++;j++}else if(j<m&&(i>=n||D[i][j+1]>=D[i+1][j])){db+=B[j++]}else{da+=A[i++]}}
  fl();return [oa,ob];
}
function rcDiffTable(W,mu){
  if(!mu)return '<table class="rc-dt"><tr><td colspan="4" class="rc-dnone">(No difference)</td></tr></table>';
  var L=W.L,at=Math.max(0,mu.at),nb=mu.b.length,rows='',i;
  var lnA=at+1,lnB=at+1,pre=[],post=[];
  for(i=Math.max(0,at-2);i<at;i++)pre.push(L[i].t);
  var after=at+(mu.trv?0:nb);for(i=after;i<Math.min(L.length,after+2);i++)post.push(L[i].t);
  if(mu.vf||mu.trv){/* the changed lines are not the current text; context is still current */}
  var top=Math.max(1,at+1-pre.length);
  rows+='<tr><td colspan="2" class="rc-dln">Line '+rcNum(top)+':</td><td colspan="2" class="rc-dln">Line '+rcNum(top)+':</td></tr>';
  function ctx(t){return '<tr><td class="rc-dm"></td><td class="rc-dc">'+(t?esc(t):'<br>')+'</td><td class="rc-dm"></td><td class="rc-dc">'+(t?esc(t):'<br>')+'</td></tr>'}
  pre.forEach(function(t){rows+=ctx(t)});
  var a=mu.a,b=mu.b,k=Math.min(a.length,b.length);
  for(i=0;i<Math.max(a.length,b.length);i++){
    if(i<k&&a[i]&&b[i]){var w=rcWords(a[i],b[i]);rows+='<tr><td class="rc-dm">\u2212</td><td class="rc-dd">'+w[0]+'</td><td class="rc-dm">+</td><td class="rc-da">'+w[1]+'</td></tr>'}
    else{rows+='<tr>'+(i<a.length?'<td class="rc-dm">\u2212</td><td class="rc-dd">'+(a[i]?'<del class="dc0">'+esc(a[i])+'</del>':'<br>')+'</td>':'<td colspan="2" class="rc-de"></td>')+(i<b.length?'<td class="rc-dm">+</td><td class="rc-da">'+(b[i]?'<ins class="dc0">'+esc(b[i])+'</ins>':'<br>')+'</td>':'<td colspan="2" class="rc-de"></td>')+'</tr>'}
  }
  post.forEach(function(t){rows+=ctx(t)});
  return '<table class="rc-dt"><colgroup><col class="rc-cm"><col class="rc-cx"><col class="rc-cm"><col class="rc-cx"></colgroup>'+rows+'</table>';
}
