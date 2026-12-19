/* ---------------- Special:RecentChanges, page histories, user contributions ----------------
   The edit log is built once, deterministically, from CHANGES (the real site updates, each one
   becomes an edit to the page it links) plus routine edits by IGAwiki's invented editors. */
var RC=null;
var RC_MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
var RC_TAGS={'Mobile edit':'Edit made from mobile','Mobile web edit':'Edit made from the mobile website','Visual edit':'Edit made using the visual editor','Rollback':'Edits reverted to the last version by another editor','Undo':'Edit undoing a previous edit','Reverted':'Edit later reverted','Manual revert':'Edit restoring an earlier version by hand','New redirect':'Edit creating a redirect','Blanking':'Edit removing most of a page'};
function rcRand(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function rcDay(ms){var d=new Date(ms);return d.getUTCDate()+' '+RC_MONTHS[d.getUTCMonth()]+' '+d.getUTCFullYear()}
function rcTime(ms){var d=new Date(ms);return ('0'+d.getUTCHours()).slice(-2)+':'+('0'+d.getUTCMinutes()).slice(-2)}
function rcNum(n){return n.toLocaleString('en-US')}
function rcTitle(r,fb){
  var m,t;
  if(BYSLUG[r])return BYSLUG[r].name;
  if(r==='home')return 'Main Page';
  if(m=r.match(/^conf-(\w+)$/))return DATA.confeds[m[1]]?DATA.confeds[m[1]].name:m[1];
  if(m=r.match(/^wc-(\d{4})$/))return m[1]+' IGA World Cup';
  if(m=r.match(/^iga-wc(\d{4})$/))return m[1]+' IGA World Cup';
  if(m=r.match(/^iga-wc(\d{4})-qual$/))return m[1]+' IGA World Cup qualification';
  if(m=r.match(/^year-(\d{4})$/))return m[1]+' in the IGA';
  if(m=r.match(/^wcaw-(\d{4})$/))return m[1]+' IGA World Cup awards';
  if(m=r.match(/^wcsq-(\d{4})$/))return m[1]+' IGA World Cup squads';
  if(m=r.match(/^wcteam-(.+)$/))return (BYSLUG[m[1]]?BYSLUG[m[1]].name:m[1])+' at the IGA World Cup';
  if(m=r.match(/^iga-ranking-(\d{4})$/))return 'IGA ranking ('+m[1]+')';
  if(m=r.match(/^ctrv-(.+)$/))return (t=dmById(m[1]))?t.title:fb;
  if(m=r.match(/^mgr-(\d+)$/)){t=MGR.filter(function(x){return x.id===+m[1]})[0];if(t)return t.n+' (head coach)'}
  if(m=r.match(/^stad-(\d+)$/)){t=HIST.s.filter(function(x){return x.id===+m[1]})[0];if(t)return t.n}
  if(m=r.match(/^ref-(\d+)$/)){t=HIST.r.filter(function(x){return x.i===+m[1]})[0];if(t)return t.name+' (referee)'}
  if(m=r.match(/^opl-(\d+)$/)){t=PO.p[+m[1]];if(t)return t.n+' (gridiron, born '+t.b+')'}
  if(m=r.match(/^gm-(\w+)-(\d+)$/)){t=compSpec(m[1]);if(t&&t.G[+m[2]])return t.G[+m[2]].r[0]+' v '+t.G[+m[2]].r[1]+' ('+t.title+')'}
  var S={'iga':'International Gridiron Association','iga-rules':'Laws of international gridiron','iga-members':'List of IGA member federations','iga-ranking':'IGA ranking','iga-cups':'Confederation championships','iga-regional':'Regional gridiron tournaments','iga-series':'International friendly series','iga-annual':'Annual friendly championships','iga-friendlies':'International gridiron friendlies','iga-wchist':'IGA World Cup','iga-wcrecords':'IGA World Cup records and statistics','iga-wcdebuts':'List of IGA World Cup debutants','iga-gov':'List of IGA presidents and congresses','iga-committees':'IGA committees','iga-discipline':'IGA disciplinary rulings','iga-controversies':'IGA controversies','iga-halloffame':'IGA Hall of Fame','iga-venues':'List of IGA stadiums','iga-referees':'List of IGA referees','iga-managers':'List of national team head coaches','iga-rivalries':'International gridiron rivalries','iga-history':'History of the IGA','iga-timeline':'Timeline of the IGA','iga-glossary':'Glossary of gridiron terms','iga-honours':'IGA honours','iga-h2h':'Head-to-head records','iga-cross':'Cross-confederation tournaments','iga-onthisday':'IGAwiki:On this day','iga-changes':'Special:RecentChanges','iga-updates':'IGAwiki:Updates'};
  return S[r]||(fb||r).replace(/^Example: /,'');
}
function rcPool(){
  var P=[],W=[];
  function add(list,w){if(list.length){P.push(list);W.push(w)}}
  add(DATA.teams.filter(function(t){return !t.gone}).map(function(t){return {r:t.slug,k:'team'}}),34);
  add(PO.p.map(function(p,i){return {r:'opl-'+i,k:'player'}}).filter(function(x,i){return i%3===0}),16);
  var gm=[];['wc2050','wc2046'].forEach(function(key){var sp=compSpec(key);if(sp)sp.G.forEach(function(g,i){gm.push({r:'gm-'+key+'-'+i,k:'match'})})});add(gm,10);
  add(WCYEARS.map(function(y){return {r:wcLink(y),k:'wc'}}),8);
  add(MGR.filter(function(m){return m.s&&m.s.length&&m.s[m.s.length-1][2]>=2036}).map(function(m){return {r:'mgr-'+m.id,k:'coach'}}),7);
  add(HIST.s.filter(function(s){return s.id!=null}).map(function(s){return {r:'stad-'+s.id,k:'stadium'}}),5);
  var ys=[];for(var y=1997;y<=LASTY;y++)ys.push({r:'year-'+y,k:'year'});add(ys,5);
  add(DRAMA.articles.map(function(a){return {r:'ctrv-'+a.id,k:'ctrv'}}),4);
  add(DATA.corder.filter(function(c){return c!=='NONE'}).map(function(c){return {r:'conf-'+c,k:'conf'}}),4);
  add(['iga','iga-rules','iga-ranking','iga-wcrecords','iga-gov','iga-committees','iga-halloffame','iga-rivalries','iga-glossary','iga-history','iga-managers','iga-referees'].map(function(r){return {r:r,k:'misc'}}),5);
  add(HIST.r.slice(0,80).map(function(x){return {r:'ref-'+x.i,k:'ref'}}),2);
  return {P:P,W:W,tot:W.reduce(function(a,b){return a+b},0)};
}
var RC_SUM={
  team:[['Head coach','updated'],['Results','added recent results'],['Kit','fixed colours'],['History',''],['Honours',''],['Rivalries','added source'],['Records',''],['World Cup record','table fix'],['Stadium','capacity per federation website'],['',"Updated IGA ranking position"],['','copyedit'],['','Fixed typo'],['Players','updated caps'],['Nicknames','rm unsourced']],
  player:[['Career statistics','updated'],['Club career','expanded'],['','Added birthplace'],['Honours',''],['','Fixed infobox'],['','Stub sorting'],['International career','2050 World Cup'],['','ce'],['Personal life','rm unsourced claim'],['','Added height and weight']],
  match:[['Summary','expanded'],['','Fixed attendance per match report'],['Scoring summary',''],['','Added referee'],['Match details','fix quarter scores'],['Aftermath','']],
  wc:[['Group stage','fixed table'],['Knockout stage',''],['Venues','added map'],['Broadcasting',''],['Statistics','top scorers updated'],['','ce lead'],['Squads','link'],['Discipline','']],
  coach:[['Managerial statistics','updated'],['','Added nationality'],['Career','2050 World Cup'],['','ce'],['Honours','']],
  stadium:[['History','renovation'],['','Updated capacity'],['Notable matches','added 2050'],['','Added coordinates'],['Transport','']],
  year:[['Events','added'],['Results',''],['Deaths','rm, not notable'],['','ce'],['Congress','']],
  ctrv:[['Background','ce'],['Aftermath','expanded'],['','Added citation'],['Reactions',''],['','Neutral wording']],
  conf:[['Members','updated'],['Competitions',''],['Presidents','list'],['','ce'],['Ranking','']],
  misc:[['','ce'],['','Fixed link'],['See also',''],['References','fix cite'],['','Wording']],
  ref:[['','Added nationality'],['Matches','2050'],['','ce']]
};
var RC_BOT=[['IGAStatsBot','Bot: Updating IGA ranking table'],['IGAStatsBot','Bot: Updating career statistics'],['LinkTidyBot','Bot: Fixing double redirect'],['LinkTidyBot','Bot: Bypassing redirect'],['CiteCheckBot','Bot: Rescuing 2 sources and tagging 0 as dead'],['CiteCheckBot','Bot: Fixing date formats in citations'],['CategoryBot','Bot: Adding [[Category:IGA World Cup players]]'],['CategoryBot','Bot: Sorting categories']];
var RC_USERS=['Gridiron Archivist','Touchback88','RedZoneReader','Fourth&Long','Nkemdirim.O','PolarSnap','Line of Scrimmage','Kestrel-NZ','OaxacaPunter','Hermes1907','Statto Lucía','Two-Point Try','Midfield Stripe','Ballon d\u2019Ovale','Sahel Sweep','Varga J.','Coffin Corner','Pitchside Pedant','Tuilagi99','Esbjerg Endzone'];
var RC_CORE=['Gridiron Archivist','Statto Lucía','Hermes1907','Midfield Stripe'];
function rcIP(R){var b=R();if(b<.4)return '203.0.113.'+Math.floor(R()*250+2);if(b<.7)return '198.51.100.'+Math.floor(R()*250+2);return '2001:db8:'+Math.floor(R()*65535).toString(16)+':'+Math.floor(R()*65535).toString(16)+'::'+Math.floor(R()*4000+1).toString(16)}
function rcBuild(){
  if(RC)return RC;
  var R=rcRand(20421217),pool=rcPool(),E=[],size={},rev=0,last={};
  function pick(a){return a[Math.floor(R()*a.length)]}
  function page(){var x=R()*pool.tot,i=0;while(x>pool.W[i]){x-=pool.W[i];i++}return pick(pool.P[i])}
  function sz(r){if(!(r in size)){if(RCNEW[r]){size[r]=0;last[r]=null}else{var O=rcOld(r);size[r]=O.size;last[r]=O.L[O.L.length-1]||null}}return size[r]}
  function push(e){sz(e.r);rev=Math.max(rev+1,rcRid(e.t,null));e.id=rev;e.title=e.title||rcTitle(e.r);var before=e.n?0:sz(e.r);e.size=Math.max(40,before+e.d);e.d=e.size-before;size[e.r]=e.size;e.prev=last[e.r]||null;last[e.r]=e;E.push(e);return e}
  var W=rcWin(),d0=W[0],d1=W[1];
  var real={};CHANGES.forEach(function(c){var k=rcShiftD(c[0]);(real[k]=real[k]||[]).push(c)});
  var newp=PO.p.map(function(p,i){return i}).filter(function(i){var p=PO.p[i];return i%3===1&&p.e[p.e.length-1][0]===LASTY});
  for(var day=d0;day<=d1;day+=864e5){
    var key=new Date(day).toISOString().slice(0,10),evs=[],j;
    // the site's own updates, during the working day
    (real[key]||[]).forEach(function(c,ci){var who=RC_CORE[(ci+day/864e5)%RC_CORE.length|0];c[2].forEach(function(x,xi){
      var isNew=/^New /.test(x[0]);if(isNew)RCNEW[x[1]]=1;
      evs.push({t:day+(10+ci*3)*36e5+xi*7*6e4+Math.floor(R()*5)*6e4,r:x[1],title:rcTitle(x[1],x[2]),u:who,s:x[0]==='IGAwiki launched.'?'New Main Page design':x[0],n:isNew,real:true,d:isNew?Math.floor(9000+R()*30000):Math.floor(800+R()*R()*24000),tags:R()<.3?['Visual edit']:[]})})});
    var cnt=day===d0?60:70+Math.floor(R()*40);
    for(j=0;j<cnt;j++){
      var t=day+Math.floor(R()*86340)*1e3,p=page(),k=R(),e;
      if(k<.09){var b=pick(RC_BOT);e={t:t,r:p.r,u:b[0],s:b[1],bot:true,m:true,d:Math.floor((R()-.35)*300)}}
      else if(k<.27){e={t:t,r:p.r,u:rcIP(R),ip:true,s:R()<.5?'':pick(RC_SUM[p.k]).filter(Boolean).join(': '),d:Math.floor((R()-.3)*400),tags:R()<.6?['Mobile edit','Mobile web edit']:[]};
        if(R()<.3){e.vand=true;e.s='';e.d=R()<.5?-Math.floor(200+R()*2500):Math.floor(10+R()*90)}}
      else if(k<.3&&newp.length){var npr='opl-'+newp.splice(Math.floor(R()*newp.length),1)[0];RCNEW[npr]=1;e={t:t,r:npr,u:pick(RC_USERS),n:true,s:rcCreateSum(rcTitle(npr)),d:Math.floor(1500+R()*6000),tags:[]}}
      else{var sm=pick(RC_SUM[p.k]),mi=R()<.35;e={t:t,r:p.r,u:pick(RC_USERS),sec:sm[0],s:sm[1],m:mi,d:mi?Math.floor((R()-.4)*40):Math.floor((R()-.25)*1800),tags:R()<.25?['Visual edit']:R()<.1?['Mobile edit','Mobile web edit']:[]}}
      if(e.vand)e.vk=e.d<-150?'blank':'ins';else if(!e.n)e.d=rcDelta(e,R,0);
      evs.push(e);
      if(e.vand){var fx=pick(RC_USERS);evs.push({t:t+Math.floor(1+R()*25)*6e4,r:e.r,u:fx,revert:e,m:true,tags:[R()<.6?'Rollback':'Undo']});e.tags=(e.tags||[]).concat(['Reverted'])}
    }
    evs.sort(function(a,b){return a.t-b.t}).forEach(function(e){
      if(e.revert){var v=e.revert,prev=v.prev;e.d=-v.d;e.s=e.tags[0]==='Rollback'?'Reverted edits by [[U:'+v.u+']] to last version by '+(prev?'[[U:'+prev.u+']]':'the previous editor'):'Undid revision '+v.id+' by [[U:'+v.u+']]'}
      if(e.t<=d1+86399e3)push(e);
    });
  }
  E.sort(function(a,b){return b.t-a.t||b.id-a.id});
  RC={E:E,now:E[0].t,users:{}};E.forEach(function(e){(RC.users[e.u]=RC.users[e.u]||[]).push(e)});
  return RC;
}
function rcSlug(u){return encodeURIComponent(u.replace(/ /g,'_'))}
function rcUser(u,ip){return '<a href="#contribs-'+rcSlug(u)+'"'+(ip?' class="rc-anon"':'')+'>'+esc(u)+'</a>'}
function rcUL(u){return rcUser(u,/^[\d:]|^2001/.test(u))+' <span class="rc-ul">(<span class="rc-new" title="Talk page does not exist">talk</span> | <a href="#contribs-'+rcSlug(u)+'">contribs</a>)</span>'}
function rcSummary(e){
  var s=esc(e.s||'').replace(/\[\[U:([^\]]+)\]\]/g,function(_,u){return rcUL(u.replace(/&amp;/g,'&'))}).replace(/\[\[([^\]|]+)\]\]/g,'$1');
  var h='';
  if(e.sec)h='<a href="#'+e.r+'" class="rc-sec">\u2192'+esc(e.sec)+'</a>'+(s?': ':'');
  h+=s;
  return h?' <span class="rc-cmt">('+h+')</span>':'';
}
function rcTagsHtml(e){if(!e.tags||!e.tags.length)return '';return ' <span class="rc-tags">'+(e.tags.length>1?'Tags':'Tag')+': '+e.tags.map(function(t){return '<a href="#iga-changes?tag='+encodeURIComponent(t)+'" title="'+esc(RC_TAGS[t]||t)+'">'+esc(t)+'</a>'}).join(', ')+'</span>'}
function rcBytes(d){var c=d>0?'pos':d<0?'neg':'nul',x=(d>0?'+':d<0?'\u2212':'')+rcNum(Math.abs(d));return '<span class="rc-'+c+'"'+(Math.abs(d)>=500?' style="font-weight:700"':'')+'>('+x+')</span>'}
function rcFlags(e){return (e.n?'<abbr class="rc-f" title="This edit created a new page">N</abbr>':'')+(e.m?'<abbr class="rc-f" title="This is a minor edit">m</abbr>':'')+(e.bot?'<abbr class="rc-f" title="This edit was performed by a bot">b</abbr>':'')}
function rcParse(q){
  var o={limit:50,days:7,hidebots:1,hideminor:0,hideanons:0,hideliu:0,type:'',tag:''};
  (q||'').replace(/^\?/,'').split('&').forEach(function(kv){var p=kv.split('=');if(!p[0]||!(p[0] in o))return;var v=decodeURIComponent(p[1]||'');o[p[0]]=typeof o[p[0]]==='number'?(+v||0):v});
  if([50,100,250,500].indexOf(o.limit)<0)o.limit=50;if([1,3,7,14,30].indexOf(o.days)<0)o.days=7;
  return o;
}
function rcHref(o,ch){var D={limit:50,days:7,hidebots:1,hideminor:0,hideanons:0,hideliu:0,type:'',tag:''},n={},k,q=[];for(k in o)n[k]=o[k];for(k in ch)n[k]=ch[k];for(k in D)if(n[k]!==D[k])q.push(k+'='+encodeURIComponent(n[k]));return '#iga-changes'+(q.length?'?'+q.join('&'):'')}
var RC_TYPES=[['','all'],['team','Member federations'],['player','Players'],['coach','Head coaches'],['match','Matches'],['wc','World Cups'],['stadium','Stadiums'],['year','Years'],['ctrv','Controversies'],['other','Other']];
function rcKind(r){return BYSLUG[r]?'team':/^opl-/.test(r)?'player':/^mgr-/.test(r)?'coach':/^gm-/.test(r)?'match':/^(wc-|iga-wc\d{4}$)/.test(r)?'wc':/^stad-/.test(r)?'stadium':/^year-/.test(r)?'year':/^ctrv-/.test(r)?'ctrv':'other'}
function viewChanges(q){
  var X=rcBuild(),o=rcParse(q),from=X.now-o.days*864e5;
  var L=X.E.filter(function(e){
    if(e.t<=from)return false;
    if(o.hidebots&&e.bot)return false;if(o.hideminor&&e.m)return false;
    var anon=/^[\d:]|^2001/.test(e.u);if(o.hideanons&&anon)return false;if(o.hideliu&&!anon)return false;
    if(o.type&&rcKind(e.r)!==o.type)return false;
    if(o.tag&&(e.tags||[]).indexOf(o.tag)<0)return false;
    return true;
  }).slice(0,o.limit);
  function opt(list,key,lab){return list.map(function(v){return v===o[key]?'<b>'+(lab?lab(v):v)+'</b>':'<a href="'+rcHref(o,(function(){var c={};c[key]=v;return c})())+'">'+(lab?lab(v):v)+'</a>'}).join(' | ')}
  function tog(key,on,off){return '<a href="'+rcHref(o,(function(){var c={};c[key]=o[key]?0:1;return c})())+'">'+(o[key]?on:off)+'</a>'}
  var h='<h1 class="t">Recent changes</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+='<p>Track the most recent changes to IGAwiki on this page. For a summary of the larger updates to the site, see <a href="#iga-updates">IGAwiki updates</a>.</p>';
  h+='<div class="rc-top"><fieldset class="rc-opt"><legend>Recent changes options</legend>';
  h+='<p>Show last '+opt([50,100,250,500],'limit')+' changes in last '+opt([1,3,7,14,30],'days')+' days</p>';
  h+='<p>'+tog('hideliu','Show registered users','Hide registered users')+' | '+tog('hideanons','Show anonymous users','Hide anonymous users')+' | '+tog('hidebots','Show bots','Hide bots')+' | '+tog('hideminor','Show minor edits','Hide minor edits')+'</p>';
  h+='<p><label>Page type: <select id="rctype">'+RC_TYPES.map(function(t){return '<option value="'+t[0]+'"'+(t[0]===o.type?' selected':'')+'>'+esc(t[1])+'</option>'}).join('')+'</select></label> <label>Tag filter: <select id="rctag"><option value="">(none)</option>'+Object.keys(RC_TAGS).map(function(t){return '<option'+(t===o.tag?' selected':'')+'>'+esc(t)+'</option>'}).join('')+'</select></label> <button type="button" id="rcgo">Go</button></p>';
  h+='</fieldset><div class="rc-legend"><b>Abbreviations:</b><dl><dt><abbr class="rc-f">N</abbr></dt><dd>This edit created a new page</dd><dt><abbr class="rc-f">m</abbr></dt><dd>This is a minor edit</dd><dt><abbr class="rc-f">b</abbr></dt><dd>This edit was performed by a bot</dd><dt><span class="rc-pos">(\u00b1123)</span></dt><dd>The page size changed by this number of bytes</dd></dl></div></div>';
  h+='<p>Below are the last <b>'+L.length+'</b> changes in the last <b>'+o.days+'</b> day'+(o.days>1?'s':'')+', as of '+rcTime(X.now)+', '+rcDay(X.now)+'.</p>';
  if(!L.length)h+='<p><i>No changes during the given period match these criteria.</i></p>';
  var cur='';
  L.forEach(function(e){
    var dy=rcDay(e.t);if(dy!==cur){h+=(cur?'</ul>':'')+'<h4 class="rc-day">'+dy+'</h4><ul class="rc-list">';cur=dy}
    h+='<li>(<span class="rc-dh">'+(e.n?'diff':'<a href="#rcdiff-'+e.id+'">diff</a>')+' | <a href="#rchist-'+e.r+'">hist</a></span>) <span class="rc-sep">. .</span> '+rcFlags(e)+' <a href="#'+e.r+'" class="rc-pg">'+esc(e.title)+'</a>; <span class="rc-tm">'+rcTime(e.t)+'</span> <span class="rc-sep">. .</span> '+rcBytes(e.d)+' <span class="rc-sep">. .</span> '+rcUL(e.u)+rcSummary(e)+rcTagsHtml(e)+'</li>';
  });
  if(cur)h+='</ul>';
  setTimeout(function(){var b=document.getElementById('rcgo');if(b)b.onclick=function(){location.hash=rcHref(o,{type:$('#rctype').value,tag:$('#rctag').value}).slice(1)}},0);
  return h+footer();
}
function viewPageHist(q){
  var r=q.replace(/\?.*$/,''),o={o:0,l:50};(q.split('?')[1]||'').split('&').forEach(function(kv){var p=kv.split('=');if(p[0]==='o'||p[0]==='l')o[p[0]]=Math.max(0,+p[1]||0)});
  if([20,50,100,250,500].indexOf(o.l)<0)o.l=50;
  var L=rcPageRevs(r),t=pgTitle(r),n=L.length;
  var h='<h1 class="t">'+esc(t)+': Revision history</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+='<p><a href="#'+r+'">View the current version</a> \u00b7 <a href="#talk-'+r+'">Talk page</a> \u00b7 <a href="#iga-changes">Recent changes</a></p>';
  if(!n)return h+'<p>There is no revision history for this page.</p>'+footer();
  var first=L[n-1],eds={};L.forEach(function(e){eds[e.u]=1});
  h+='<div class="rc-hinfo">'+rcNum(n)+' revisions since '+rcDay(first.t)+' by '+rcNum(Object.keys(eds).length)+' editors. Page created by '+rcUL(first.u)+'. Latest edit '+rcTime(L[0].t)+', '+rcDay(L[0].t)+'.</div>';
  h+='<p>For any version listed below, \u201ccur\u201d shows the difference with the current version and \u201cprev\u201d the difference with the version before it. <abbr class="rc-f">m</abbr> marks a minor edit.</p>';
  function hl(oo,ll,lab){return '<a href="#rchist-'+r+(oo||ll!==50?'?o='+oo+(ll!==50?'&l='+ll:''):'')+'">'+lab+'</a>'}
  var nav='<p class="rc-hnav">('+(o.o?hl(0,o.l,'newest'):'newest')+' | '+(o.o+o.l<n?hl(Math.max(0,n-o.l),o.l,'oldest'):'oldest')+') View ('+(o.o?hl(Math.max(0,o.o-o.l),o.l,'newer '+o.l):'newer '+o.l)+' | '+(o.o+o.l<n?hl(o.o+o.l,o.l,'older '+o.l):'older '+o.l)+') ('+[20,50,100,250,500].map(function(x){return x===o.l?'<b>'+x+'</b>':hl(o.o,x,x)}).join(' | ')+')</p>';
  h+=nav+'<ul class="rc-list rc-hist">';
  L.slice(o.o,o.o+o.l).forEach(function(e,i){var top=o.o+i===0;
    h+='<li>('+(top||e.null?'cur':'<a href="#'+r+'">cur</a>')+' | '+(e.n?'prev':'<a href="'+rcDiffHref(e)+'">prev</a>')+') <span class="rc-tm">'+rcTime(e.t)+', '+rcDay(e.t)+'</span> '+rcUL(e.u)+' '+rcFlags(e)+' <span class="rc-sep">. .</span> ('+rcNum(e.size)+' bytes) '+rcBytes(e.d)+' <span class="rc-sep">. .</span>'+rcSummary(e)+rcTagsHtml(e)+(top?' <span class="rc-cur">(current)</span>':'')+'</li>'});
  return h+'</ul>'+nav+footer();
}
function rcDiffHref(e){return '#rcdiff-'+e.id+(e.old?'/'+e.r:'')}
function viewContribs(slug){
  var X=rcBuild(),u=decodeURIComponent(slug).replace(/_/g,' '),L=X.users[u];
  var anon=/^[\d:]|^2001/.test(u);
  var h='<h1 class="t">User contributions for '+esc(u)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  if(!L)return h+'<p>No changes were found for this user. Check the spelling, or go back to <a href="#iga-changes">Recent changes</a>.</p>'+footer();
  var bot=L.some(function(e){return e.bot});
  h+='<p>For '+esc(u)+' (<span class="rc-new">talk</span>)'+(anon?'. This is an unregistered editor, identified by IP address.':bot?'. This account is an approved bot.':'')+' '+L.length+' edit'+(L.length>1?'s':'')+' are shown, newest first.</p><ul class="rc-list">';
  L.forEach(function(e){h+='<li><span class="rc-tm">'+rcTime(e.t)+', '+rcDay(e.t)+'</span> ('+(e.n?'diff':'<a href="#rcdiff-'+e.id+'">diff</a>')+' | <a href="#rchist-'+e.r+'">hist</a>) <span class="rc-sep">. .</span> '+rcBytes(e.d)+' <span class="rc-sep">. .</span> '+rcFlags(e)+' <a href="#'+e.r+'" class="rc-pg">'+esc(e.title)+'</a>'+rcSummary(e)+rcTagsHtml(e)+'</li>'});
  return h+'</ul>'+footer();
}
function viewRcDiff(id,page){
  var X=rcBuild(),e=page?rcOld(page).L.filter(function(x){return x.id===id})[0]:X.E.filter(function(x){return x.id===id})[0];
  if(!e)return null;
  var r=e.r,L=rcPageRevs(r),ix=L.indexOf(e),p=e.prev,nx=ix>0?L[ix-1]:null;
  var h='<h1 class="t">'+esc(e.title)+': Difference between revisions</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+='<div class="scroll"><table class="rc-diff"><tr><td>'+(p?'<b><a href="'+rcDiffHref(p)+'">Revision as of '+rcTime(p.t)+', '+rcDay(p.t)+'</a></b><br>'+rcUL(p.u)+rcSummary(p)+'<br>'+rcNum(p.size)+' bytes'+(p.prev?'<br><a href="'+rcDiffHref(p)+'">\u2190 Previous edit</a>':''):'<i>No earlier revision</i>')+'</td><td><b>'+(ix===0?'Latest revision as of ':'Revision as of ')+rcTime(e.t)+', '+rcDay(e.t)+'</b> '+rcFlags(e)+'<br>'+rcUL(e.u)+rcSummary(e)+rcTagsHtml(e)+'<br>'+rcNum(e.size)+' bytes '+rcBytes(e.d)+(nx?'<br><a href="'+rcDiffHref(nx)+'">Next edit \u2192</a>':'')+'</td></tr></table></div>';
  var W=rcWT(r);
  if(W.loading){var mm=r.match(/^gm-(\w+)-\d+$/),me=location.hash;if(mm)loadComp(mm[1],function(){if(location.hash===me)route()});h+='<p>Loading the page text\u2026</p>'}
  else h+='<div class="scroll">'+rcDiffTable(W,rcMutate(r,e,W))+'</div>';
  h+='<p>(<a href="#rchist-'+r+'">View history</a>) \u00b7 <a href="#'+r+'">View the current version of '+esc(e.title)+'</a> \u00b7 <a href="#talk-'+r+'">Talk</a></p>';
  return h+footer();
}

