/* ---------------- user-created competitions (saved in this browser) ----------------
   Routes: iga-custom (list), iga-custom-new (creator), cust-edit-<id>, cust-<id>, cust-<id>-<n> (match)
   Stored in localStorage under CU_KEY as an array of competition objects (see cuSim for the result shape). */
var CU_KEY='igawiki-custom-v1',CU_D=null,CU_UNDO=null,CU_MSG='';
var CU_TYPES={friendly:'Friendly',series:'Friendly series',league:'League',groups:'Groups and knockout',knockout:'Knockout cup'};
var CU_LIM={friendly:[2,2],series:[2,2],league:[3,40],groups:[6,64],knockout:[3,128]};

/* ---- storage ---- */
function cuAll(){try{var x=JSON.parse(localStorage.getItem(CU_KEY)||'[]');return Array.isArray(x)?x.filter(cuValid):[]}catch(e){return []}}
function cuStore(list){try{localStorage.setItem(CU_KEY,JSON.stringify(list));return true}catch(e){CU_MSG='Could not save: this browser\u2019s storage is full or switched off. Export some competitions to files and delete them here to make room.';return false}}
function cuGet(id){return cuAll().filter(function(c){return c.id===id})[0]}
function cuPut(c){var L=cuAll().filter(function(x){return x.id!==c.id});L.unshift(c);return cuStore(L)}
function cuNewId(){return 'u'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36)}
function cuValid(c){
  if(!c||typeof c!=='object'||typeof c.id!=='string'||!/^[a-z0-9]{3,24}$/.test(c.id)||typeof c.name!=='string'||!CU_TYPES[c.type])return false;
  if(!Array.isArray(c.teams)||c.teams.length<2||c.teams.length>128)return false;
  if(!c.teams.every(function(t){return t&&typeof t.n==='string'&&typeof t.r==='number'&&isFinite(t.r)}))return false;
  var R=c.res,n=c.teams.length,ok=function(i){return typeof i==='number'&&i>=0&&i<n&&i%1===0};
  if(!R||!Array.isArray(R.m))return false;
  if(!R.m.every(function(m){return m&&ok(m.a)&&ok(m.b)&&typeof m.pa==='number'&&typeof m.pb==='number'&&Array.isArray(m.qa)&&Array.isArray(m.qb)&&typeof m.d==='string'}))return false;
  var mi=function(i){return typeof i==='number'&&i>=0&&i<R.m.length};
  if(R.g&&!(Array.isArray(R.g)&&R.g.every(function(g){return g&&Array.isArray(g.o)&&g.o.every(ok)&&Array.isArray(g.mi)&&g.mi.every(mi)})))return false;
  if(R.ko&&!(Array.isArray(R.ko)&&R.ko.every(function(r){return r&&Array.isArray(r.g)&&r.g.every(mi)})))return false;
  if(R.champ!=null&&!ok(R.champ))return false;
  if(R.runner!=null&&!ok(R.runner))return false;
  if(R.third!=null&&!mi(R.third))return false;
  return true;
}

/* ---- random numbers (seeded, so a saved seed gives the same results) ---- */
function cuRng(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function cuPick(rnd,a){return a[Math.floor(rnd()*a.length)]}
function cuShuffle(rnd,a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}

/* ---- match model: the same gridiron scoring model the site's generators use ---- */
function cuPois(rnd,l){var L=Math.exp(-l),k=0,p=1;for(;;){p*=rnd();if(p<=L)return k;k++}}
function cuPts(rnd,d){
  var td=cuPois(rnd,2.5*Math.exp(0.0017*d)),fg=cuPois(rnd,1.3*Math.exp(0.0006*d)),s=0;
  for(var i=0;i<td;i++){var r=rnd();s+=r<.07?6:r<.13?8:7}
  s+=3*fg;if(rnd()<0.03)s+=2;return s;
}
function cuSplit(rnd,s){
  /* break a score into scoring plays and spread them over four quarters */
  var q=[0,0,0,0],P=[7,7,7,7,3,3,3,6,8,2];
  while(s>0){var c=P.filter(function(p){return p<=s&&s-p!==1});var p=cuPick(rnd,c.length?c:[s]);s-=p;var r=rnd();q[r<.22?0:r<.5?1:r<.72?2:3]+=p}
  return q;
}
function cuGame(rnd,A,B,home,mercy){
  var d=A.r-B.r+(home===0?55:home===1?-55:0),pa=cuPts(rnd,d),pb=cuPts(rnd,-d);
  if(mercy){if(pa-pb>35)pa=pb+35+cuPick(rnd,[0,0,3,6,7]);if(pb-pa>35)pb=pa+35+cuPick(rnd,[0,0,3,6,7])}
  var qa=cuSplit(rnd,pa),qb=cuSplit(rnd,pb),ot=false;
  if(pa===pb){ot=true;var oa=0,ob=0;while(oa===ob){if(rnd()<0.5+0.0003*d)oa+=cuPick(rnd,[3,3,6,7]);else ob+=cuPick(rnd,[3,3,6,7])}qa.push(oa);qb.push(ob);pa+=oa;pb+=ob}
  return {pa:pa,pb:pb,ot:ot,qa:qa,qb:qb};
}

/* ---- teams ---- */
function cuYearTeams(y){return DATA.teams.filter(function(t){return t.aff<=y&&!(t.gone&&y>=t.gone)&&(!t.born||y>=2039)})}
function cuNatR(n,y){var v;try{v=rat(n,y)}catch(e){v=null}if(typeof v!=='number'||!isFinite(v))v=TEAM[n]?TEAM[n].rating:1000;return Math.round(v)}
function cuLeague(nat){
  var t=TEAM[nat];if(!t)return Promise.resolve(null);
  if(LGF[t.slug])return Promise.resolve(LGF[t.slug]);
  return fetch('data/leagues/'+t.slug+'.json').then(function(r){return r.json()}).then(function(d){LGF[t.slug]=d;return d}).catch(function(){return null});
}
function cuSeason(F,y){var s=null;F.seasons.forEach(function(x){if(x.y<=y&&(!s||x.y>s.y))s=x});return s}
function cuClubR(nat,F,ci,y){
  var W=0,L=0;F.seasons.forEach(function(s){if(s.y<=y&&s.y>y-4)s.t1.forEach(function(r){if(r[0]===ci){W+=r[1];L+=r[2]}})});
  var wp=W+L?W/(W+L):0.5;return Math.round(cuNatR(nat,y)-40+240*(wp-0.5));
}
function cuClubsOf(nat,y){
  var t=TEAM[nat],F=t&&LGF[t.slug];if(!F)return null;var s=cuSeason(F,y);if(!s)return [];
  return s.t1.map(function(r){var c=F.clubs[r[0]];return {k:'c:'+nat+':'+r[0],n:c.n,nat:nat,ci:r[0],st:c.st,city:c.c,cap:c.cap}});
}
function cuRate(t,y){if(t.ci!=null){var T0=TEAM[t.nat],F=T0&&LGF[T0.slug];return F?cuClubR(t.nat,F,t.ci,y):t.r||cuNatR(t.nat,y)}return cuNatR(t.n,y)}
function cuGround(t,rnd){
  if(t.ci!=null)return {n:t.st||'Home ground',c:t.city||'',cap:t.cap||20000};
  var H=DX.home[t.nat||t.n];if(!H)return {n:'National stadium',c:'',cap:25000};
  var G=H.grounds&&H.grounds.length?H.grounds:[{n:H.name,c:H.city,cap:H.cap}];
  return rnd?cuPick(rnd,G.slice(0,Math.min(3,G.length))):G[0];
}
function cuT(c,i){
  var t=c.teams[i];if(!t)return '';
  if(t.ci==null)return T(t.n);
  var N=TEAM[t.nat],L=N&&lgOf(t.nat),fl=N?flagImg(N.flag):'';
  if(L&&!L.none&&L.c[t.ci]===t.n)return fl+'<a href="#club-'+N.slug+'-'+t.ci+'">'+esc(t.n)+'</a>';
  return fl+esc(t.n);
}
function cuTN(c,i){var t=c.teams[i];return t?t.n:''}

/* ---- simulation ---- */
function cuAddDays(d,n){var x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)}
function cuRR(n){
  /* circle-method round robin: list of rounds, each a list of [home,away] */
  var ids=[];for(var i=0;i<n;i++)ids.push(i);if(n%2)ids.push(-1);
  var m=ids.length,R=[];
  for(var r=0;r<m-1;r++){var rd=[];for(var k=0;k<m/2;k++){var a=ids[k],b=ids[m-1-k];if(a<0||b<0)continue;rd.push((r+k)%2?[b,a]:[a,b])}R.push(rd);ids.splice(1,0,ids.pop())}
  return R;
}
function cuSeedOrder(P){var o=[1];while(o.length<P){var n=o.length*2+1,x=[];o.forEach(function(s){x.push(s,n-s)});o=x}return o}
function cuRoundName(n){return n===2?'Final':n===4?'Semi-finals':n===8?'Quarter-finals':'Round of '+n}
function cuSim(c){
  var rnd=cuRng(c.seed),o=c.opts||{},m=[],host=c.host&&TEAM[c.host]?c.host:null,hostIdx=-1;
  c.teams.forEach(function(t,i){if(host&&t.ci==null&&t.n===host)hostIdx=i});
  var res={m:m};
  function play(a,b,home,date,stage,grp){
    /* home: index of the team at home, or -1 for neutral */
    var hs=home===a?0:home===b?1:-1;
    if(host){hs=hostIdx===a?0:hostIdx===b?1:-1}
    var g=cuGame(rnd,c.teams[a],c.teams[b],hs,o.mercy!==false);
    var gr=host?cuGround({n:host,nat:host},rnd):cuGround(c.teams[home>=0?home:a],home>=0?null:rnd);
    var cap=gr.cap||25000,att=Math.round(cap*(0.55+0.45*rnd())/100)*100;
    if(hs===-1&&!host)att=Math.round(att*0.8/100)*100;
    var x={a:a,b:b,pa:g.pa,pb:g.pb,ot:g.ot,qa:g.qa,qb:g.qb,d:date,v:gr.n,c:gr.c,at:att,st:stage,h:host?(hs===-1?-1:(hs===0?a:b)):home};
    if(grp!=null)x.g=grp;m.push(x);return m.length-1;
  }
  function W(i){return m[i].pa>m[i].pb?m[i].a:m[i].b}
  function L(i){return m[i].pa>m[i].pb?m[i].b:m[i].a}
  function table(ids,mis){
    var S={};ids.forEach(function(t){S[t]={W:0,L:0,PF:0,PA:0}});
    mis.forEach(function(i){var x=m[i],w=x.pa>x.pb;S[x.a].PF+=x.pa;S[x.a].PA+=x.pb;S[x.b].PF+=x.pb;S[x.b].PA+=x.pa;S[w?x.a:x.b].W++;S[w?x.b:x.a].L++});
    var ord_=ids.slice().sort(function(p,q){var A=S[p],B=S[q];return B.W-A.W||(B.PF-B.PA)-(A.PF-A.PA)||B.PF-A.PF||c.teams[q].r-c.teams[p].r});
    return {o:ord_,S:S};
  }
  function knock(slots,seedRank,date,gap){
    /* slots: power-of-two list of team indexes (-1 = bye). Higher seed hosts unless the event has a host. */
    var rounds=[],cur=slots.slice(),d=date;
    while(cur.length>1){
      var nx=[],rd={r:cuRoundName(cur.length),g:[]},any=false;
      for(var i=0;i<cur.length;i+=2){
        var a=cur[i],b=cur[i+1];
        if(a<0||b<0){nx.push(a<0?b:a);continue}
        var hm=seedRank[a]<=seedRank[b]?a:b;if(seedRank[b]<seedRank[a]){var t=a;a=b;b=t}
        var gi=play(a,b,o.neutral?-1:hm,d,rd.r);rd.g.push(gi);nx.push(W(gi));any=true;
      }
      if(any)rounds.push(rd);
      if(cur.length===4&&o.third&&rd.g.length===2){res.third=play(L(rd.g[0]),L(rd.g[1]),-1,cuAddDays(d,gap-1),'Third place play-off')}
      cur=nx;d=cuAddDays(d,gap);
    }
    return {ko:rounds,champ:cur[0],end:d};
  }
  function seeded(list,rank){var P=1;while(P<list.length)P*=2;return cuSeedOrder(P).map(function(s){return s<=list.length?list[s-1]:-1})}
  var all=c.teams.map(function(t,i){return i}),byR=all.slice().sort(function(p,q){return c.teams[q].r-c.teams[p].r});
  var rankOf={};(o.draw==='random'?cuShuffle(rnd,all):byR).forEach(function(t,i){rankOf[t]=i});
  var start=c.start;
  if(c.type==='friendly'){
    var gi=play(0,1,o.neutral?-1:0,start,'Friendly');res.champ=W(gi);res.runner=L(gi);
  } else if(c.type==='series'){
    var n=Math.max(1,Math.min(7,o.games||3)),need=Math.floor(n/2)+1,w=[0,0];
    for(var k=0;k<n;k++){var hm=k%2===0?0:1;var g2=play(hm,1-hm,o.neutral?-1:hm,cuAddDays(start,7*k),'Game '+(k+1));w[W(g2)]++;if(o.bestof&&(w[0]>=need||w[1]>=need))break}
    res.w=w;var pf=[0,0];m.forEach(function(x){pf[x.a]+=x.pa;pf[x.b]+=x.pb});res.pf=pf;
    if(w[0]!==w[1]){res.champ=w[0]>w[1]?0:1;res.runner=1-res.champ}else if(pf[0]!==pf[1]){res.champ=pf[0]>pf[1]?0:1;res.runner=1-res.champ;res.agg=true}
  } else if(c.type==='league'){
    var ord0=o.draw==='random'?cuShuffle(rnd,all):all,R=cuRR(ord0.length),mis=[],rn=0;
    for(var leg=0;leg<(o.legs===2?2:1);leg++)R.forEach(function(rd){rd.forEach(function(p){var a=ord0[p[leg?1:0]],b=ord0[p[leg?0:1]];mis.push(play(a,b,a,cuAddDays(start,7*rn),'Round '+(rn+1)))});rn++});
    var tb=table(all,mis);tb.mi=mis;tb.name='League';res.g=[tb];
    var po=Math.min(o.playoff||0,all.length);if(po===1)po=0;
    if(po){var top=tb.o.slice(0,po),rk={};top.forEach(function(t,i){rk[t]=i});var K=knock(seeded(top),rk,cuAddDays(start,7*rn+7),7);res.ko=K.ko;res.champ=K.champ;var f=m[K.ko[K.ko.length-1].g[0]];res.runner=f.pa>f.pb?f.b:f.a;res.po=po}
    else{res.champ=tb.o[0];res.runner=tb.o[1]}
  } else if(c.type==='groups'){
    var gs=Math.max(3,Math.min(8,o.gsize||4)),G=Math.min(26,Math.ceil(all.length/gs)),pots=[],src=o.draw==='random'?cuShuffle(rnd,all):byR,groups=[];
    for(var gI=0;gI<G;gI++)groups.push([]);
    for(var p0=0;p0<src.length;p0+=G)pots.push(cuShuffle(rnd,src.slice(p0,p0+G)));
    pots.forEach(function(pt,pi){var gl=cuShuffle(rnd,groups.map(function(x,i){return i})).sort(function(a,b){return groups[a].length-groups[b].length});pt.forEach(function(t,j){groups[gl[j]].push(t)})});
    var md=0,gl2=[];
    groups.forEach(function(ids,gi2){
      var R2=cuRR(ids.length),mis2=[],nm=String.fromCharCode(65+gi2);
      for(var leg2=0;leg2<(o.legs===2?2:1);leg2++)R2.forEach(function(rd,ri){rd.forEach(function(p){var a=ids[p[leg2?1:0]],b=ids[p[leg2?0:1]];mis2.push(play(a,b,a,cuAddDays(start,(leg2*R2.length+ri)*3+gi2%2),'Group '+nm,gi2))})});
      md=Math.max(md,(o.legs===2?2:1)*R2.length);
      var tb2=table(ids,mis2);tb2.mi=mis2;tb2.name=nm;gl2.push(tb2);
    });
    res.g=gl2;
    var adv=Math.max(1,Math.min(o.adv||2,gs-1)),slots,rk2={};
    var quals=[];for(var pos=0;pos<adv;pos++){var tier=gl2.map(function(g){return g.o[pos]}).filter(function(t){return t!=null});tier.sort(function(p,q){var A=gl2.filter(function(g){return g.S[p]})[0].S[p],B=gl2.filter(function(g){return g.S[q]})[0].S[q];return B.W-A.W||(B.PF-B.PA)-(A.PF-A.PA)});quals=quals.concat(tier)}
    quals.forEach(function(t,i){rk2[t]=i});
    var Gn=gl2.length;
    if(adv===2&&Gn>=2&&(Gn&(Gn-1))===0){
      slots=[];for(var h2=0;h2<2;h2++)for(var gp=0;gp<Gn;gp+=2){var x1=gp+h2,x2=gp+1-h2;slots.push(gl2[x1].o[0],gl2[x2].o[1])}
    } else if(adv===1&&Gn>=2&&(Gn&(Gn-1))===0){slots=[];for(var g3=0;g3<Gn;g3++)slots.push(gl2[g3].o[0])}
    else slots=seeded(quals);
    var K2=knock(slots,rk2,cuAddDays(start,md*3+4),4);res.ko=K2.ko;res.champ=K2.champ;var f2=m[K2.ko[K2.ko.length-1].g[0]];res.runner=f2.pa>f2.pb?f2.b:f2.a;res.adv=adv;
  } else {
    var list=o.draw==='random'?cuShuffle(rnd,all):byR,rk3={};list.forEach(function(t,i){rk3[t]=i});
    var K3=knock(seeded(list),rk3,start,4);res.ko=K3.ko;res.champ=K3.champ;var f3=m[K3.ko[K3.ko.length-1].g[0]];res.runner=f3.pa>f3.pb?f3.b:f3.a;
  }
  if(res.third!=null){var t3=m[res.third];res.thirdPl=t3.pa>t3.pb?t3.a:t3.b}
  c.res=res;return c;
}
function cuPrepare(c){
  /* load the league files the clubs need, then refresh ratings for the chosen season */
  var nats={};c.teams.forEach(function(t){if(t.ci!=null)nats[t.nat]=1});
  return Promise.all(Object.keys(nats).map(cuLeague)).then(function(){c.teams.forEach(function(t){t.r=cuRate(t,c.year)});return c});
}

/* ---- list page ---- */
function viewCuList(){
  var L=cuAll(),h='<h1 class="t">My competitions</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  if(CU_MSG){h+='<div class="notice">'+CU_MSG+'</div>';CU_MSG=''}
  if(CU_UNDO)h+='<div class="notice">Deleted \u201c'+esc(CU_UNDO.name)+'\u201d. <a href="#iga-custom" data-cu="undo">Undo</a></div>';
  h+='<p>On this page you can set up your own competitions: a one-off <b>friendly</b>, a <b>friendly series</b>, a <b>league</b> with an optional play-off, a <b>group stage with a knockout round</b>, or a straight <b>knockout cup</b>. Pick any IGA member, or clubs from the <a href="#iga-leagues">domestic leagues</a>, choose the season whose ratings to use, and IGAwiki simulates every game with the same model as the official tournaments, including the mercy rule.</p>';
  h+='<p>Competitions are saved in this browser only. Use <b>Export</b> to keep a copy as a file or send it to someone, and <b>Import</b> to load one. They are not part of the official IGA record and do not change any ranking.</p>';
  h+='<p class="cu-acts"><a class="cu-btn" href="#iga-custom-new">Create a competition</a> <label class="cu-btn">Import from file<input type="file" accept=".json,application/json" id="cuimp" hidden></label>'+(L.length?' <a class="cu-btn" href="#iga-custom" data-cu="expall">Export all</a>':'')+'</p>';
  if(!L.length)return h+'<p><i>You have not created any competitions yet.</i></p>'+footer();
  h+='<h2>Saved competitions</h2><table class="wt full"><tr><th>Competition</th><th>Format</th><th>Season</th><th>Teams</th><th>Winner</th><th>Created</th><th></th></tr>';
  L.forEach(function(c){var R=c.res;h+='<tr><td class="l"><a href="#cust-'+c.id+'"><b>'+esc(c.name)+'</b></a></td><td class="l">'+esc(CU_TYPES[c.type])+'</td><td class="c">'+(+c.year||'')+'</td><td class="c">'+c.teams.length+'</td><td class="l">'+(R.champ!=null?cuT(c,R.champ):'Drawn')+'</td><td class="nw">'+(c.made?fdate(String(c.made).slice(0,10)):'')+'</td><td class="nw"><a href="#cust-edit-'+c.id+'">Edit</a> \u00b7 <a href="#iga-custom" data-cu="exp" data-id="'+c.id+'">Export</a> \u00b7 <a href="#iga-custom" data-cu="del" data-id="'+c.id+'">Delete</a></td></tr>'});
  return h+'</table>'+footer();
}

/* ---- creator ---- */
function cuDefault(){var y=LASTY;return {name:'',type:'groups',year:y,start:y+'-09-05',host:'',opts:{legs:1,playoff:4,gsize:4,adv:2,third:true,games:3,bestof:true,neutral:false,mercy:true,draw:'rating'},teams:[],src:'n',conf:'',q:''}}
function viewCuNew(id){
  if(id){var c=cuGet(id);if(!c)return '<h1 class="t">No article</h1><p>This competition is not saved in this browser. See <a href="#iga-custom">My competitions</a>.</p>';if(!CU_D||CU_D.id!==id){CU_D=JSON.parse(JSON.stringify(c));CU_D.src='n';CU_D.conf='';CU_D.q='';delete CU_D.res}}
  else if(!CU_D||CU_D.id)CU_D=cuDefault();
  var D=CU_D,h='<h1 class="t">'+(id?'Edit competition':'Create a competition')+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+='<p>Choose a format and the teams, then press <b>'+(id?'Save and simulate':'Create and simulate')+'</b>. Team strength comes from the IGA rating at the end of the season you pick; clubs are rated from their nation\u2019s rating and their record over the four seasons up to then. The result is saved in this browser. <a href="#iga-custom">My competitions</a></p>';
  var yrs='';for(var y=LASTY;y>=1998;y--)yrs+='<option'+(y===+D.year?' selected':'')+'>'+y+'</option>';
  var hosts='<option value="">None: teams play at their own grounds</option>'+DATA.teams.filter(function(t){return !t.gone}).slice().sort(function(a,b){return a.name.localeCompare(b.name)}).map(function(t){return '<option'+(t.name===D.host?' selected':'')+'>'+esc(t.name)+'</option>'}).join('');
  h+='<form id="cuf" class="cu-form" autocomplete="off"><div class="rc-top">';
  h+='<fieldset class="rc-opt"><legend>Competition</legend><p><label>Name<br><input name="name" maxlength="80" value="'+esc(D.name)+'" placeholder="e.g. Atlantic Gridiron Cup"></label></p>';
  h+='<p><label>Format<br><select name="type">'+Object.keys(CU_TYPES).map(function(k){return '<option value="'+k+'"'+(k===D.type?' selected':'')+'>'+CU_TYPES[k]+'</option>'}).join('')+'</select></label></p>';
  h+='<p><label>Season (ratings) <select name="year">'+yrs+'</select></label> <label>First game <input type="date" name="start" value="'+esc(D.start)+'"></label></p>';
  h+='<p><label>Host<br><select name="host">'+hosts+'</select></label></p></fieldset>';
  h+='<fieldset class="rc-opt"><legend>Format options</legend><div id="cuopt">'+cuOptHtml()+'</div></fieldset></div>';
  h+='<fieldset class="rc-opt cu-teams"><legend>Teams</legend><div id="cuteams">'+cuTeamsHtml()+'</div></fieldset>';
  h+='<p id="cuerr" class="red" role="alert"></p><p class="cu-acts"><button type="submit" class="cu-btn">'+(id?'Save and simulate':'Create and simulate')+'</button> <a href="'+(id?'#cust-'+id:'#iga-custom')+'">Cancel</a></p></form>';
  return h+footer();
}
function cuOptHtml(){
  var D=CU_D,o=D.opts,t=D.type,h='',sel=function(nm,vals,cur){return '<select name="'+nm+'">'+vals.map(function(v){return '<option value="'+v[0]+'"'+(String(v[0])===String(cur)?' selected':'')+'>'+v[1]+'</option>'}).join('')+'</select>'},chk=function(nm,lab,on){return '<label><input type="checkbox" name="'+nm+'"'+(on?' checked':'')+'> '+lab+'</label>'};
  var lim=CU_LIM[t];h+='<p class="cu-help">'+({friendly:'A single game between two teams.',series:'Two teams play a set of games, alternating home grounds.',league:'Every team plays every other team; the best record wins, or the top teams go into a play-off.',groups:'Teams are drawn into groups, play a round robin, and the best go into a knockout bracket.',knockout:'A single-elimination bracket. The highest-seeded teams get byes when the number of teams is not a power of two.'})[t]+' '+(lim[0]===lim[1]?'Needs exactly '+lim[0]+' teams.':'Needs '+lim[0]+' to '+lim[1]+' teams.')+'</p>';
  if(t==='series')h+='<p><label>Games '+sel('games',[[1,1],[2,2],[3,3],[4,4],[5,5],[6,6],[7,7]],o.games)+'</label> '+chk('bestof','Stop once a team has clinched it',o.bestof)+'</p>';
  if(t==='league')h+='<p><label>Rounds '+sel('legs',[[1,'Single round robin'],[2,'Home and away']],o.legs)+'</label></p><p><label>Play-off '+sel('playoff',[[0,'None: top of the table wins'],[2,'Top 2: final'],[4,'Top 4: semi-finals and final'],[8,'Top 8: quarter-finals onward']],o.playoff)+'</label></p>';
  if(t==='groups')h+='<p><label>Teams per group '+sel('gsize',[[3,3],[4,4],[5,5],[6,6],[8,8]],o.gsize)+'</label> <label>Advance from each group '+sel('adv',[[1,1],[2,2],[3,3],[4,4]],o.adv)+'</label></p><p><label>Group games '+sel('legs',[[1,'Single round robin'],[2,'Home and away']],o.legs)+'</label></p>';
  if(t==='groups'||t==='knockout'||t==='league')h+='<p><label>'+(t==='league'?'Fixture order':'Seeding')+' '+sel('draw',[['rating','By rating'],['random','Random draw']],o.draw)+'</label></p>';
  if(t==='groups'||t==='knockout'||(t==='league'&&o.playoff>=4))h+='<p>'+chk('third','Third place play-off',o.third)+'</p>';
  if(t==='friendly'||t==='series'||t==='knockout')h+='<p>'+chk('neutral','Neutral grounds (no home advantage)',o.neutral)+'</p>';
  h+='<p>'+chk('mercy','Mercy rule (clock runs once a lead passes 35)',o.mercy!==false)+'</p>';
  return h;
}
function cuSrcOptions(){
  var D=CU_D,h='<option value="n"'+(D.src==='n'?' selected':'')+'>National teams</option>';
  DATA.corder.filter(function(c){return c!=='NONE'}).forEach(function(c){
    var L=LG.order.filter(function(n){var l=LG.L[n];return TEAM[n]&&TEAM[n].cur===c&&!TEAM[n].gone&&l&&!l.none&&!l.e});
    if(!L.length)return;
    h+='<optgroup label="Clubs: '+esc(c)+'">'+L.map(function(n){return '<option value="'+esc(n)+'"'+(D.src===n?' selected':'')+'>'+esc(LG.L[n].n)+' ('+esc(n)+')</option>'}).join('')+'</optgroup>';
  });
  return h;
}
function cuAvail(){
  /* teams that can be added from the current source, or null while a league file loads */
  var D=CU_D,y=+D.year,q=D.q.trim().toLowerCase();
  if(D.src==='n')return cuYearTeams(y).filter(function(t){return (!D.conf||t.cur===D.conf||(t.cur==null&&t.confed===D.conf))&&(!q||t.name.toLowerCase().indexOf(q)>=0)}).map(function(t){return {k:'n:'+t.name,n:t.name,nat:t.name,r:cuNatR(t.name,y)}}).sort(function(a,b){return b.r-a.r});
  var cl=cuClubsOf(D.src,y);if(cl===null)return null;
  return cl.map(function(t){t.r=cuRate(t,y);return t}).filter(function(t){return !q||t.n.toLowerCase().indexOf(q)>=0}).sort(function(a,b){return b.r-a.r});
}
function cuTeamsHtml(){
  var D=CU_D,av=cuAvail(),sel={},lim=CU_LIM[D.type];D.teams.forEach(function(t){sel[t.k]=1});
  var h='<div class="cu-src"><label>Add from <select name="src">'+cuSrcOptions()+'</select></label>';
  if(D.src==='n')h+=' <label>Confederation <select name="conf"><option value="">All</option>'+DATA.corder.filter(function(c){return c!=='NONE'}).map(function(c){return '<option'+(c===D.conf?' selected':'')+'>'+c+'</option>'}).join('')+'</select></label>';
  h+=' <label>Search <input type="search" name="q" value="'+esc(D.q)+'" size="14"></label></div>';
  h+='<p class="cu-quick">Quick add: <a href="#" data-cu="top" data-n="4">best 4</a> \u00b7 <a href="#" data-cu="top" data-n="8">best 8</a> \u00b7 <a href="#" data-cu="top" data-n="16">best 16</a> \u00b7 <a href="#" data-cu="rand" data-n="8">8 at random</a> \u00b7 <a href="#" data-cu="allshown">all shown</a> \u00b7 <a href="#" data-cu="clear">remove all</a></p>';
  h+='<div class="cu-cols"><div><b>Available</b>';
  if(av===null){cuLeague(D.src).then(function(){if(CU_D&&$('#cuteams'))$('#cuteams').innerHTML=cuTeamsHtml()});h+='<div class="cu-list"><p>Loading clubs\u2026</p></div>'}
  else if(!av.length)h+='<div class="cu-list"><p>'+(D.src==='n'?'No teams match.':'This league had no season by '+D.year+'.')+'</p></div>';
  else h+='<div class="cu-list">'+av.map(function(t){var N=TEAM[t.nat];return '<label class="cu-row"><input type="checkbox" data-k="'+esc(t.k)+'"'+(sel[t.k]?' checked':'')+'> '+(N?flagImg(N.flag):'')+esc(t.n)+' <span class="cu-r">'+t.r+'</span></label>'}).join('')+'</div>';
  h+='</div><div><b>Selected: '+D.teams.length+'</b> <small>('+(lim[0]===lim[1]?lim[0]:lim[0]+'\u2013'+lim[1])+' needed)</small>';
  if(!D.teams.length)h+='<div class="cu-list"><p><i>No teams yet. Tick teams on the left.</i></p></div>';
  else h+='<div class="cu-list"><ol>'+D.teams.map(function(t,i){var N=TEAM[t.nat||t.n];return '<li>'+(N?flagImg(N.flag):'')+esc(t.n)+(t.ci!=null?' <small>('+esc(t.nat)+')</small>':'')+' <a href="#" class="cu-x" data-cu="rm" data-i="'+i+'" title="Remove" aria-label="Remove '+esc(t.n)+'">\u00d7</a></li>'}).join('')+'</ol></div>';
  return h+'</div></div>';
}
function cuRefresh(opt){if(opt&&$('#cuopt'))$('#cuopt').innerHTML=cuOptHtml();if($('#cuteams'))$('#cuteams').innerHTML=cuTeamsHtml()}
function cuAddTeams(list){var D=CU_D,have={},max=CU_LIM[D.type][1];D.teams.forEach(function(t){have[t.k]=1});list.forEach(function(t){if(!have[t.k]&&D.teams.length<Math.max(max,128)){D.teams.push({k:t.k,n:t.n,nat:t.nat,ci:t.ci,st:t.st,city:t.city,cap:t.cap,r:t.r});have[t.k]=1}})}
function cuSubmit(){
  var D=CU_D,lim=CU_LIM[D.type],err=$('#cuerr');
  D.name=D.name.trim();
  if(!D.name){var a=D.teams[0],b=D.teams[1];D.name=D.type==='friendly'&&b?a.n+' v '+b.n:D.type==='series'&&b?a.n+' v '+b.n+' series':'Custom '+CU_TYPES[D.type].toLowerCase()}
  if(D.teams.length<lim[0]||D.teams.length>lim[1]){err.textContent='A '+CU_TYPES[D.type].toLowerCase()+' needs '+(lim[0]===lim[1]?'exactly '+lim[0]:lim[0]+' to '+lim[1])+' teams; you have selected '+D.teams.length+'.';return}
  if(!/^\d{4}-\d\d-\d\d$/.test(D.start)){err.textContent='Choose a date for the first game.';return}
  err.textContent='Simulating\u2026';
  var c={id:D.id||cuNewId(),v:1,name:D.name.slice(0,80),type:D.type,year:+D.year,start:D.start,host:D.host||'',opts:JSON.parse(JSON.stringify(D.opts)),teams:D.teams.map(function(t){var x={n:t.n,r:t.r};if(t.ci!=null){x.k=t.k;x.nat=t.nat;x.ci=t.ci;x.st=t.st;x.city=t.city;x.cap=t.cap}else{x.k='n:'+t.n;x.nat=t.n}return x}),seed:D.seed||Math.floor(Math.random()*4294967296),made:D.made||new Date().toISOString()};
  cuPrepare(c).then(function(c){cuSim(c);if(cuPut(c)){CU_D=null;location.hash='cust-'+c.id}else err.textContent=CU_MSG});
}
function cuBindForm(){
  var f=$('#cuf');if(!f)return;
  f.addEventListener('submit',function(e){e.preventDefault();cuSubmit()});
  f.addEventListener('input',function(e){var t=e.target,D=CU_D;
    if(t.name==='name')D.name=t.value;
    else if(t.name==='q'){D.q=t.value;var pos=t.selectionStart;cuRefresh();var q=f.querySelector('input[name=q]');if(q){q.focus();try{q.setSelectionRange(pos,pos)}catch(x){}}}
  });
  f.addEventListener('change',function(e){var t=e.target,D=CU_D,o=D.opts;
    if(t.dataset&&t.dataset.k){var k=t.dataset.k;if(t.checked){var av=cuAvail()||[];cuAddTeams(av.filter(function(x){return x.k===k}))}else D.teams=D.teams.filter(function(x){return x.k!==k});cuRefresh();return}
    if(t.name==='type'){D.type=t.value;cuRefresh(true)}
    else if(t.name==='year'){var oy=String(D.year);D.year=+t.value;if(D.start.slice(0,4)===oy){D.start=t.value+D.start.slice(4);f.querySelector('input[name=start]').value=D.start}cuRefresh()}
    else if(t.name==='start')D.start=t.value;
    else if(t.name==='host')D.host=t.value;
    else if(t.name==='src'){D.src=t.value;D.q='';cuRefresh()}
    else if(t.name==='conf'){D.conf=t.value;cuRefresh()}
    else if(t.type==='checkbox'&&t.name){o[t.name]=t.checked}
    else if(t.name&&o.hasOwnProperty(t.name)){o[t.name]=/^\d+$/.test(t.value)?+t.value:t.value;if(t.name==='playoff')cuRefresh(true)}
  });
  f.addEventListener('click',function(e){var a=e.target.closest('a[data-cu]');if(!a)return;e.preventDefault();var D=CU_D,act=a.dataset.cu,av=cuAvail()||[],n=+a.dataset.n||0;
    if(act==='rm')D.teams.splice(+a.dataset.i,1);
    else if(act==='clear')D.teams=[];
    else if(act==='top'){var have={};D.teams.forEach(function(t){have[t.k]=1});cuAddTeams(av.filter(function(t){return !have[t.k]}).slice(0,n))}
    else if(act==='rand'){var have2={};D.teams.forEach(function(t){have2[t.k]=1});cuAddTeams(cuShuffle(Math.random,av.filter(function(t){return !have2[t.k]})).slice(0,n))}
    else if(act==='allshown')cuAddTeams(av);
    cuRefresh();
  });
}

/* ---- competition article ---- */
function cuScore(m,link){var s=sc(m.pa,m.pb,m.ot);return link?'<a href="'+link+'">'+s+'</a>':s}
function cuStd(c,g,cls){
  var h='<table class="wt std"><tr><th>Pos</th><th>Team</th><th>Pld</th><th>W</th><th>L</th><th>PF</th><th>PA</th><th>PD</th></tr>';
  g.o.forEach(function(t,i){var s=g.S[t],pd=s.PF-s.PA;h+='<tr class="'+(cls?cls(t,i):'')+'"><td class="c">'+(i+1)+'</td><td class="l">'+cuT(c,t)+'</td><td class="c">'+(s.W+s.L)+'</td><td class="c">'+s.W+'</td><td class="c">'+s.L+'</td><td class="c">'+s.PF+'</td><td class="c">'+s.PA+'</td><td class="c">'+(pd>0?'+':'')+pd+'</td></tr>'});
  return h+'</table>';
}
function cuRes(c,mis){return '<table class="wt res">'+mis.map(function(i){var m=c.res.m[i],w=m.pa>m.pb;return '<tr><td class="r"'+(w?' style="font-weight:700"':'')+'>'+cuT(c,m.a)+'</td><td class="c">'+cuScore(m,'#cust-'+c.id+'-'+i)+'</td><td class="l"'+(w?'':' style="font-weight:700"')+'>'+cuT(c,m.b)+'</td></tr>'}).join('')+'</table>'}
function cuBracket(c){
  var R=c.res,h='<div class="bk">';
  function mk(i){var g=R.m[i],wa=g.pa>g.pb,ln='#cust-'+c.id+'-'+i;return '<div class="m"><div class="'+(wa?'w':'l')+'"><span>'+cuT(c,g.a)+'</span><b><a href="'+ln+'">'+g.pa+(g.ot&&wa?' OT':'')+'</a></b></div><div class="'+(wa?'l':'w')+'"><span>'+cuT(c,g.b)+'</span><b><a href="'+ln+'">'+g.pb+(g.ot&&!wa?' OT':'')+'</a></b></div></div>'}
  R.ko.forEach(function(r,k){var nx=R.ko[k+1],pair=nx&&r.g.length>1&&r.g.length===2*nx.g.length;
    h+='<div class="rd'+(pair?' hc':'')+(nx?'':' last')+'"><h5>'+esc(r.r)+'</h5><div class="mm">';
    if(pair){for(var i=0;i<r.g.length;i+=2)h+='<div class="pr">'+mk(r.g[i])+mk(r.g[i+1])+'</div>'}else r.g.forEach(function(g){h+='<div class="sg">'+mk(g)+'</div>'});
    h+='</div></div>'});
  return h+'</div>';
}
function cuMatchTable(c,mis,round){
  var h='<table class="wt full"><tr><th>Date</th>'+(round?'<th>Round</th>':'')+'<th>Home</th><th>Score</th><th>Away</th><th>Quarters</th><th>Venue</th><th>Attendance</th></tr>';
  mis.forEach(function(i){var g=c.res.m[i],w=g.pa>g.pb,q=g.qa.map(function(x,k){return (k===4?'OT ':'')+x+'\u2013'+g.qb[k]}).join(' \u00b7 ');
    h+='<tr><td class="nw">'+fdate(g.d)+'</td>'+(round?'<td class="nw">'+esc(g.st||'')+'</td>':'')+'<td class="r"'+(w?' style="font-weight:700"':'')+'>'+cuT(c,g.a)+'</td><td class="c nw">'+cuScore(g,'#cust-'+c.id+'-'+i)+'</td><td class="l"'+(w?'':' style="font-weight:700"')+'>'+cuT(c,g.b)+'</td><td class="c qs">'+q+'</td><td>'+esc(g.v||'')+(g.c?'<br><small>'+esc(g.c)+'</small>':'')+'</td><td class="r">'+(+g.at||0).toLocaleString('en-US')+'</td></tr>'});
  return h+'</table>';
}
function cuFormat(c){
  var o=c.opts||{},R=c.res,n=c.teams.length;
  if(c.type==='friendly')return 'A single friendly match'+(o.neutral||c.host?' at a neutral venue':'')+'.';
  if(c.type==='series')return 'A series of up to '+(o.games||3)+' games'+(o.bestof?', ending once one side had clinched it':'')+', with home grounds alternating.';
  if(c.type==='league')return n+' teams played a '+(o.legs===2?'double (home and away)':'single')+' round robin. Teams were ranked by wins, then points difference, then points scored.'+(R.po?' The top '+R.po+' went into a single-game play-off, with the higher seed at home'+(c.host?'':'')+'.':' The team with the best record won the title.');
  if(c.type==='groups')return n+' teams were drawn into '+R.g.length+' groups'+(o.draw==='random'?' at random':' from pots by rating')+' and played a '+(o.legs===2?'home and away':'single')+' round robin. The top '+(R.adv===1?'team':R.adv+' teams')+' in each group went into a single-elimination knockout stage.';
  return n+' teams played a single-elimination bracket'+(o.draw==='random'?' drawn at random':' seeded by rating')+'.'+((n&(n-1))?' The top seeds received byes into the second round.':'');
}
function viewCu(id){
  var c=cuGet(id);if(!c)return '<h1 class="t">No article</h1><p>This competition is not saved in this browser. Competitions are stored per browser; to open one from elsewhere, import its file on <a href="#iga-custom">My competitions</a>.</p>';
  var R=c.res,M=R.m,mi=M.map(function(x,i){return i}),tp=M.reduce(function(s,m){return s+m.pa+m.pb},0),att=M.reduce(function(s,m){return s+(+m.at||0)},0);
  var fin=R.ko&&R.ko.length?M[R.ko[R.ko.length-1].g[0]]:null,dates=M.map(function(m){return m.d}).sort();
  var big=mi.slice().sort(function(a,b){return Math.abs(M[b].pa-M[b].pb)-Math.abs(M[a].pa-M[a].pb)})[0],hi=mi.slice().sort(function(a,b){return (M[b].pa+M[b].pb)-(M[a].pa+M[a].pb)})[0];
  var nats={};c.teams.forEach(function(t){nats[t.nat||t.n]=1});var nCl=c.teams.filter(function(t){return t.ci!=null}).length,nNa=c.teams.length-nCl,clubs=nCl>0,who=nCl&&nNa?lgPlural(nCl,'club')+' and '+lgPlural(nNa,'national team'):nCl?lgPlural(nCl,'club'):lgPlural(nNa,'national team');
  var h='<h1 class="t">'+esc(c.name)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  if(CU_MSG){h+='<div class="notice">'+CU_MSG+'</div>';CU_MSG=''}
  h+='<div class="notice">This is a <b>user-created competition</b>, simulated and saved in this browser. It is not part of the official IGA record. <span class="nw"><a href="#cust-edit-'+c.id+'">Edit</a> \u00b7 <a href="#cust-'+c.id+'" data-cu="resim" data-id="'+c.id+'">Simulate again</a> \u00b7 <a href="#cust-'+c.id+'" data-cu="exp" data-id="'+c.id+'">Export</a> \u00b7 <a href="#iga-custom" data-cu="del" data-id="'+c.id+'">Delete</a> \u00b7 <a href="#iga-custom">My competitions</a></span></div>';
  var rows=[{h:'Tournament details'},['Format',esc(CU_TYPES[c.type])],c.host?['Host',T(c.host)]:null,['Dates',dates.length>1&&dates[0]!==dates[dates.length-1]?fdate(dates[0])+' \u2013<br>'+fdate(dates[dates.length-1]):fdate(dates[0])],['Teams',who+(Object.keys(nats).length>1&&nCl?' from '+Object.keys(nats).length+' countries':'')],['Ratings','End of '+(+c.year)]];
  if(c.type==='friendly'){var g0=M[0];rows.push(['Venue',esc(g0.v)+(g0.c?', '+esc(g0.c):'')],['Result',cuT(c,g0.a)+' '+cuScore(g0,'#cust-'+c.id+'-0')+' '+cuT(c,g0.b)])}
  else{rows.push({h:'Final positions'},['Champions',R.champ!=null?cuT(c,R.champ):'Series drawn']);if(R.runner!=null)rows.push(['Runners-up',cuT(c,R.runner)]);if(R.thirdPl!=null)rows.push(['Third place',cuT(c,R.thirdPl)])}
  rows.push({h:'Tournament statistics'},['Matches played',M.length],['Points scored',tp+' ('+(tp/M.length).toFixed(1)+' per match)'],['Attendance',att.toLocaleString('en-US')+' ('+Math.round(att/M.length).toLocaleString('en-US')+' per match)']);
  h+=box(esc(c.name),'',rows);
  // lead
  var lead='The <b>'+esc(c.name)+'</b> was a';
  if(c.type==='friendly'){var g1=M[0],w1=g1.pa>g1.pb?g1.a:g1.b,l1=g1.pa>g1.pb?g1.b:g1.a;lead+=' friendly match between '+cuT(c,g1.a)+' and '+cuT(c,g1.b)+', played on '+fdate(g1.d)+' at '+esc(g1.v)+(g1.c?' in '+esc(g1.c):'')+'. '+cuT(c,w1)+' won '+sc(Math.max(g1.pa,g1.pb),Math.min(g1.pa,g1.pb),g1.ot)+'.'}
  else if(c.type==='series'){lead+=' friendly series between '+cuT(c,0)+' and '+cuT(c,1)+', played over '+M.length+' game'+(M.length>1?'s':'')+' from '+fdate(dates[0])+'. '+(R.champ!=null?cuT(c,R.champ)+' won the series '+Math.max(R.w[0],R.w[1])+'\u2013'+Math.min(R.w[0],R.w[1])+(R.agg?' on aggregate points ('+Math.max(R.pf[0],R.pf[1])+'\u2013'+Math.min(R.pf[0],R.pf[1])+')':'')+'.':'The series was drawn, with both sides level on games and points.')}
  else{lead+=' '+(c.type==='league'?'league':'tournament')+' contested by '+who+(c.host?', hosted by '+T(c.host):'')+'. '+cuT(c,R.champ)+' won the title'+(fin?', beating '+cuT(c,R.runner)+' '+sc(Math.max(fin.pa,fin.pb),Math.min(fin.pa,fin.pb),fin.ot)+' in the final':' with the best record, ahead of '+cuT(c,R.runner))+'.'}
  h+='<p>'+lead+'</p>';
  if(c.type!=='friendly'){var fav=c.teams.map(function(t,i){return i}).sort(function(a,b){return c.teams[b].r-c.teams[a].r})[0];h+='<p>'+(fav===R.champ?'The winners went in as the highest-rated team.':cuT(c,fav)+' went in as the highest-rated team'+(R.champ!=null?'; the winners were seeded '+ord(1+c.teams.map(function(t,i){return i}).sort(function(a,b){return c.teams[b].r-c.teams[a].r}).indexOf(R.champ))+' of '+c.teams.length:'')+'.')+'</p>'}
  h+='<h2 id="cu-format">Format</h2><p>'+cuFormat(c)+' Every game was simulated with the IGA rating model'+((c.opts||{}).mercy!==false?', with the mercy rule in force':'')+'; tied games went to overtime.</p>';
  if(c.type!=='friendly'){
    var srt=c.teams.map(function(t,i){return i}).sort(function(a,b){return c.teams[b].r-c.teams[a].r});
    h+='<h2 id="cu-teams">Teams</h2><table class="wt"><tr><th>Seed</th><th>'+(clubs?'Club':'Team')+'</th>'+(clubs?'<th>Country</th>':'<th>Confederation</th>')+'<th>Rating</th><th>Finish</th></tr>'+srt.map(function(i,k){var t=c.teams[i],N=TEAM[t.nat||t.n];return '<tr><td class="c">'+(k+1)+'</td><td class="l">'+cuT(c,i)+'</td><td class="l">'+(clubs?(N?T(N.name):esc(t.nat||'')):(N&&N.cur?C(N.cur):''))+'</td><td class="c">'+Math.round(t.r)+'</td><td class="l">'+cuFinish(c,i)+'</td></tr>'}).join('')+'</table>';
  }
  if(c.type==='league'){var po=R.po||0;h+='<h2 id="cu-table">League table</h2>'+cuStd(c,R.g[0],function(t,i){return i<po?'adv':(!po&&i===0?'adv':'')})+(po?'<p><small>Green: qualified for the play-off.</small></p>':'')}
  if(c.type==='groups'){h+='<h2 id="cu-groups">Group stage</h2><div class="grid2">'+R.g.map(function(g){return '<div><h3>Group '+esc(g.name)+'</h3>'+cuStd(c,g,function(t,i){return i<R.adv?'adv':''})+cuRes(c,g.mi)+'</div>'}).join('')+'</div>'}
  if(R.ko&&R.ko.length){h+='<h2 id="cu-ko">'+(c.type==='league'?'Play-off':'Knockout stage')+'</h2>'+cuBracket(c);if(R.third!=null){var t3=M[R.third];h+='<h3>Third place play-off</h3>'+cuRes(c,[R.third])}}
  if(c.type==='series'){h+='<h2 id="cu-games">Games</h2>'+cuMatchTable(c,mi,true)}
  else if(c.type!=='friendly'){h+='<h2 id="cu-matches">All matches</h2><details class="col"'+(M.length<=16?' open':'')+'><summary>'+M.length+' matches</summary><div class="scroll">'+cuMatchTable(c,mi,true)+'</div></details>'}
  if(M.length>1){
    var pf={},pa={};c.teams.forEach(function(t,i){pf[i]=0;pa[i]=0});M.forEach(function(m){pf[m.a]+=m.pa;pf[m.b]+=m.pb;pa[m.a]+=m.pb;pa[m.b]+=m.pa});
    var att2=pf,best=Object.keys(pf).map(Number).sort(function(a,b){return pf[b]-pf[a]}).slice(0,5);
    h+='<h2 id="cu-stats">Statistics</h2><ul><li>Biggest winning margin: '+cuT(c,M[big].a)+' '+cuScore(M[big],'#cust-'+c.id+'-'+big)+' '+cuT(c,M[big].b)+' ('+fdate(M[big].d)+')</li><li>Highest-scoring match: '+cuT(c,M[hi].a)+' '+cuScore(M[hi],'#cust-'+c.id+'-'+hi)+' '+cuT(c,M[hi].b)+' ('+(M[hi].pa+M[hi].pb)+' points)</li><li>Overtime games: '+M.filter(function(m){return m.ot}).length+'</li></ul>';
    if(c.teams.length>2)h+='<h3>Most points scored</h3><table class="wt"><tr><th>#</th><th>Team</th><th>PF</th><th>PA</th></tr>'+best.map(function(i,k){return '<tr><td class="c">'+(k+1)+'</td><td class="l">'+cuT(c,i)+'</td><td class="c">'+pf[i]+'</td><td class="c">'+pa[i]+'</td></tr>'}).join('')+'</table>';
  }
  if(c.type==='friendly')h+='<h2 id="cu-match">Match</h2>'+cuMatchTable(c,[0],false);
  return h+'<p><a href="#iga-custom">My competitions</a> \u00b7 <a href="#iga-custom-new">Create another competition</a></p>'+footer();
}
function cuFinish(c,i){
  var R=c.res;if(R.champ===i)return '<b>Champions</b>';if(R.runner===i)return 'Runners-up';if(R.thirdPl===i)return 'Third place';
  var out='';
  if(R.ko)R.ko.forEach(function(r){r.g.forEach(function(gi){var m=R.m[gi];if((m.a===i||m.b===i)&&(m.pa>m.pb?m.b:m.a)===i)out=r.r==='Semi-finals'&&R.third!=null?'Fourth place':'Lost in the '+r.r.toLowerCase().replace(/^round/,'round')})});
  if(out)return out;
  if(R.g)for(var k=0;k<R.g.length;k++){var p=R.g[k].o.indexOf(i);if(p>=0)return c.type==='league'?ord(p+1):ord(p+1)+' in group '+esc(R.g[k].name)}
  return '';
}
function viewCuMatch(id,n){
  var c=cuGet(id);if(!c||!c.res.m[n])return '<h1 class="t">No article</h1><p>This match is not saved in this browser. See <a href="#iga-custom">My competitions</a>.</p>';
  var g=c.res.m[n],w=g.pa>g.pb,ql=g.qa.length;
  var h='<h1 class="t">'+esc(cuTN(c,g.a))+' v '+esc(cuTN(c,g.b))+' ('+esc(c.name)+')</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+='<div class="notice">A match from a <b>user-created competition</b>, <a href="#cust-'+c.id+'">'+esc(c.name)+'</a>. It is not part of the official IGA record.</div>';
  h+=box(esc(cuTN(c,g.a))+' v '+esc(cuTN(c,g.b)),'',[['Competition','<a href="#cust-'+c.id+'">'+esc(c.name)+'</a>'],['Round',esc(g.st||'')],['Date',fdate(g.d)],['Venue',esc(g.v||'')+(g.c?', '+esc(g.c):'')],['Attendance',(+g.at||0).toLocaleString('en-US')],['Result',cuScore(g)]]);
  h+='<p>'+cuT(c,w?g.a:g.b)+' beat '+cuT(c,w?g.b:g.a)+' '+sc(Math.max(g.pa,g.pb),Math.min(g.pa,g.pb),g.ot)+' in the '+esc((g.st||'match').replace(/^Group/,'group stage, group').replace(/^Round (\d+)/,'round $1').replace(/^Game/,'game').toLowerCase().replace(/group stage, group (\w)$/,function(a,x){return 'group stage (group '+x.toUpperCase()+')'}))+' of the '+esc(c.name)+', played on '+fdate(g.d)+' at '+esc(g.v||'')+(g.c?' in '+esc(g.c):'')+'.'+(g.h===-1||g.h==null?' The game was played at a neutral venue.':' '+esc(cuTN(c,g.h))+' were the home side.')+'</p>';
  h+='<h2 id="cu-line">Scoring by quarter</h2><table class="wt"><tr><th>Team</th><th>1</th><th>2</th><th>3</th><th>4</th>'+(ql>4?'<th>OT</th>':'')+'<th>Total</th></tr>'+[[g.a,g.qa,g.pa],[g.b,g.qb,g.pb]].map(function(r){return '<tr><td class="l">'+cuT(c,r[0])+'</td>'+r[1].map(function(x){return '<td class="c">'+(+x||0)+'</td>'}).join('')+'<td class="c"><b>'+r[2]+'</b></td></tr>'}).join('')+'</table>';
  var A=c.teams[g.a],B=c.teams[g.b];
  h+='<h2 id="cu-pre">Before the game</h2><p>'+esc(A.n)+' were rated '+Math.round(A.r)+' and '+esc(B.n)+' '+Math.round(B.r)+(g.h!=null&&g.h>=0?', with '+esc(cuTN(c,g.h))+' at home':'')+'. '+(Math.abs(A.r-B.r)<25?'The sides were closely matched.':esc((A.r>B.r?A:B).n)+' were the favourites'+(w===(A.r>B.r)?'.':', so the result was an upset.'))+'</p>';
  var L=c.res.m.length,pv=n>0?'<a href="#cust-'+c.id+'-'+(n-1)+'">\u2190 '+esc(cuTN(c,c.res.m[n-1].a))+' v '+esc(cuTN(c,c.res.m[n-1].b))+'</a>':'<span></span>',nx=n<L-1?'<a href="#cust-'+c.id+'-'+(n+1)+'">'+esc(cuTN(c,c.res.m[n+1].a))+' v '+esc(cuTN(c,c.res.m[n+1].b))+' \u2192</a>':'<span></span>';
  return h+'<div class="pager">'+pv+nx+'</div>'+footer();
}

/* ---- export / import ---- */
function cuDownload(name,obj){
  var b=new Blob([JSON.stringify(obj,null,1)],{type:'application/json'}),a=document.createElement('a');
  a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);
}
function cuSlug(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'competition'}
function cuImport(file){
  var rd=new FileReader();
  rd.onload=function(){
    var x;try{x=JSON.parse(rd.result)}catch(e){CU_MSG='That file is not a valid IGAwiki competition export.';route();return}
    var list=Array.isArray(x)?x:x&&Array.isArray(x.competitions)?x.competitions:[x],have={},n=0,bad=0;
    cuAll().forEach(function(c){have[c.id]=1});
    var cur=cuAll();
    list.forEach(function(c){if(!cuValid(c)){bad++;return}if(have[c.id])c.id=cuNewId();have[c.id]=1;c.name=c.name.slice(0,80);cur.unshift(c);n++});
    if(n&&cuStore(cur))CU_MSG='Imported '+n+' competition'+(n===1?'':'s')+'.'+(bad?' '+bad+' could not be read.':'');
    else if(!n)CU_MSG='No competitions could be read from that file.';
    route();
  };
  rd.readAsText(file);
}
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[data-cu]');if(!a||a.closest('#cuf'))return;
  var act=a.dataset.cu,id=a.dataset.id;
  if(act==='exp'){e.preventDefault();var c=cuGet(id);if(c)cuDownload('igawiki-'+cuSlug(c.name)+'.json',{igawiki:'competition',v:1,competitions:[c]})}
  else if(act==='expall'){e.preventDefault();cuDownload('igawiki-competitions.json',{igawiki:'competition',v:1,competitions:cuAll()})}
  else if(act==='del'){e.preventDefault();var c2=cuGet(id);if(!c2)return;CU_UNDO=c2;cuStore(cuAll().filter(function(x){return x.id!==id}));if(location.hash==='#iga-custom')route();else location.hash='iga-custom'}
  else if(act==='undo'){e.preventDefault();if(CU_UNDO){cuPut(CU_UNDO);CU_UNDO=null}route()}
  else if(act==='resim'){e.preventDefault();var c3=cuGet(id);if(!c3)return;c3.seed=Math.floor(Math.random()*4294967296);cuPrepare(c3).then(function(c){cuSim(c);cuPut(c);route()})}
});
document.addEventListener('change',function(e){if(e.target&&e.target.id==='cuimp'&&e.target.files&&e.target.files[0])cuImport(e.target.files[0])});

/* ---- routing hooks (called from js/app.js) ---- */
function cuRoute(hsh){
  var m;
  if(hsh!=='iga-custom'&&CU_UNDO)CU_UNDO=null;
  if(hsh==='iga-custom')return viewCuList();
  if(hsh==='iga-custom-new')return viewCuNew(null);
  if(m=hsh.match(/^cust-edit-([a-z0-9]+)$/))return viewCuNew(m[1]);
  if(m=hsh.match(/^cust-([a-z0-9]+)-(\d+)$/))return viewCuMatch(m[1],+m[2]);
  if(m=hsh.match(/^cust-([a-z0-9]+)$/))return viewCu(m[1]);
  return '';
}
function cuBind(hsh){if(hsh==='iga-custom-new'||/^cust-edit-/.test(hsh))cuBindForm()}
