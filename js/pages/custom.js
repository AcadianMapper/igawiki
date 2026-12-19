/* ---------------- user-created competitions ----------------
   Routes: iga-custom (list, import, export), iga-custom-new and cust-edit-<id> (creator),
   cust-<id>, cust-<id>-<n> (match), cust-<id>-y<k> (season), and the same under
   pub-<id>-... (published in data/custom/) and shared-<code>~... (shared by link).
   Saved in localStorage under CU_KEY. Results are stored with each competition; a seed and
   the team ratings are enough to rebuild them, which is what share links carry. */
var CU_KEY='igawiki-custom-v1',CU_D=null,CU_UNDO=null,CU_MSG='',CU_SH={},CU_PUB={idx:null,c:{},busy:{}},CU_ODDS={};
var CU_TYPES={friendly:'Friendly',series:'Friendly series',league:'League',twodiv:'Two-division league',groups:'Groups and knockout',knockout:'Knockout cup'};
var CU_LIM={friendly:[2,2],series:[2,2],league:[3,40],twodiv:[8,48],groups:[6,64],knockout:[3,128]};

/* ---- storage ---- */
function cuAll(){try{var x=JSON.parse(localStorage.getItem(CU_KEY)||'[]');return Array.isArray(x)?x.filter(cuValid).map(cuNorm):[]}catch(e){return []}}
function cuStore(list){try{localStorage.setItem(CU_KEY,JSON.stringify(list.map(cuClean)));return true}catch(e){CU_MSG='Could not save: this browser\u2019s storage is full or switched off. Export some competitions to files and delete them here to make room.';return false}}
function cuClean(c){var x={};Object.keys(c).forEach(function(k){if(k[0]!=='_')x[k]=c[k]});return x}
function cuGet(id){var c=cuAll().filter(function(c){return c.id===id})[0];if(c)c._b='#cust-'+c.id+'-';return c}
function cuPut(c){var L=cuAll().filter(function(x){return x.id!==c.id});L.unshift(c);return cuStore(L)}
function cuNewId(){return 'u'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36)}
function cuNum(x){return typeof x==='number'&&isFinite(x)}
function cuValid(c){
  if(!c||typeof c!=='object'||typeof c.id!=='string'||!/^[a-z0-9]{3,24}$/.test(c.id)||typeof c.name!=='string'||!CU_TYPES[c.type])return false;
  if(!Array.isArray(c.teams)||c.teams.length<2||c.teams.length>128)return false;
  if(!c.teams.every(function(t){return t&&typeof t.n==='string'&&cuNum(t.r)&&(t.adj==null||cuNum(t.adj))}))return false;
  var R=c.res,n=c.teams.length,ok=function(i){return cuNum(i)&&i>=0&&i<n&&i%1===0};
  if(!R||!Array.isArray(R.m)||!R.m.length)return false;
  var np=Array.isArray(R.pl)?R.pl.length:0;
  if(R.pl&&!R.pl.every(function(p){return p&&typeof p.n==='string'&&typeof p.pos==='string'&&ok(p.t)&&cuNum(p.i)}))return false;
  if(!R.m.every(function(m){return m&&ok(m.a)&&ok(m.b)&&cuNum(m.pa)&&cuNum(m.pb)&&Array.isArray(m.qa)&&Array.isArray(m.qb)&&m.qa.every(cuNum)&&m.qb.every(cuNum)&&typeof m.d==='string'&&/^\d{4}-\d\d-\d\d$/.test(m.d)&&(!m.s||Array.isArray(m.s)&&m.s.every(function(s){return Array.isArray(s)&&s.length===4&&s.every(cuNum)&&s[3]<np}))}))return false;
  var mi=function(i){return cuNum(i)&&i>=0&&i<R.m.length};
  function stage(S){
    if(S.g&&!(Array.isArray(S.g)&&S.g.every(function(g){return g&&Array.isArray(g.o)&&g.o.every(ok)&&Array.isArray(g.mi)&&g.mi.every(mi)&&g.S&&typeof g.S==='object'&&g.o.every(function(t){var s=g.S[t];return s&&cuNum(s.W)&&cuNum(s.L)&&cuNum(s.PF)&&cuNum(s.PA)})})))return false;
    if(S.ko&&!(Array.isArray(S.ko)&&S.ko.every(function(r){return r&&(Array.isArray(r.g)&&r.g.every(mi)||Array.isArray(r.t)&&r.t.every(function(t){return t&&ok(t.a)&&ok(t.b)&&ok(t.w)&&Array.isArray(t.m)&&t.m.length&&t.m.every(mi)}))})))return false;
    if(S.champ!=null&&!ok(S.champ))return false;if(S.runner!=null&&!ok(S.runner))return false;if(S.third!=null&&!mi(S.third))return false;
    if(S.up&&!(Array.isArray(S.up)&&S.up.every(ok)))return false;if(S.down&&!(Array.isArray(S.down)&&S.down.every(ok)))return false;if(S.bt&&!(Array.isArray(S.bt)&&S.bt.every(ok)))return false;
    if(S.r&&!(Array.isArray(S.r)&&S.r.every(cuNum)))return false;
    return true;
  }
  if(!stage(R))return false;
  if(R.seasons&&!(Array.isArray(R.seasons)&&R.seasons.length&&R.seasons.every(function(s){return s&&cuNum(s.y)&&stage(s)})))return false;
  if(c.odds&&!(cuNum(c.odds.n)&&['w','f','s','q','d','t'].every(function(k){return Array.isArray(c.odds[k])&&c.odds[k].every(cuNum)})))delete c.odds;
  return true;
}
function cuNorm(c){
  /* older saves keep knockout rounds as plain match lists; turn them into ties */
  function fix(S){(S.ko||[]).forEach(function(r){if(!r.t&&r.g)r.t=r.g.map(function(i){var m=c.res.m[i];return {a:m.a,b:m.b,m:[i],w:m.pa>m.pb?m.a:m.b}})})}
  fix(c.res);(c.res.seasons||[]).forEach(fix);return c;
}

/* ---- random numbers (seeded, so a seed and the ratings rebuild the same results) ---- */
function cuRng(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function cuPick(rnd,a){return a[Math.floor(rnd()*a.length)]}
function cuShuffle(rnd,a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function cuHash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

/* ---- match model: the same gridiron scoring model the site's generators use ---- */
function cuPois(rnd,l){var L=Math.exp(-l),k=0,p=1;for(;;){p*=rnd();if(p<=L)return k;k++}}
function cuPts(rnd,d){
  var td=cuPois(rnd,2.5*Math.exp(0.0017*d)),fg=cuPois(rnd,1.3*Math.exp(0.0006*d)),s=0;
  for(var i=0;i<td;i++){var r=rnd();s+=r<.07?6:r<.13?8:7}
  s+=3*fg;if(rnd()<0.03)s+=2;return s;
}
function cuPlays(rnd,s,side,out){
  /* break a score into scoring plays (7, 6, 8 touchdowns, 3 field goals, 2 safeties) over four quarters */
  var P=[7,7,7,7,3,3,3,6,8,2];
  while(s>0){var c=P.filter(function(p){return p<=s&&s-p!==1});var p=cuPick(rnd,c.length?c:[s]);s-=p;var r=rnd();out.push([side,r<.22?0:r<.5?1:r<.72?2:3,p])}
}
function cuQ(pl,side,ot){var q=[0,0,0,0];if(ot)q.push(0);pl.forEach(function(p){if(p[0]===side)q[p[1]]+=p[2]});return q}
function cuGame(rnd,ra,rb,home,mercy,otOk){
  var d=ra-rb+(home===0?55:home===1?-55:0),pa=cuPts(rnd,d),pb=cuPts(rnd,-d);
  if(mercy){if(pa-pb>35)pa=pb+35+cuPick(rnd,[0,0,3,6,7]);if(pb-pa>35)pb=pa+35+cuPick(rnd,[0,0,3,6,7])}
  var pl=[];cuPlays(rnd,pa,0,pl);cuPlays(rnd,pb,1,pl);pl.sort(function(x,y){return x[1]-y[1]});
  var g={pa:pa,pb:pb,ot:false,pl:pl,d:d};
  if(pa===pb&&otOk)cuOT(rnd,g,0);
  g.qa=cuQ(pl,0,g.ot);g.qb=cuQ(pl,1,g.ot);
  return g;
}
function cuOT(rnd,g,need){
  /* golden score: play on until the margin is no longer `need` (0 for a single game) */
  g.ot=true;var a=0,b=0;
  while(g.pa+a-(g.pb+b)===need){var p=cuPick(rnd,[3,3,6,7]);if(rnd()<0.5+0.0003*g.d){a+=p;g.pl.push([0,4,p])}else{b+=p;g.pl.push([1,4,p])}}
  g.pa+=a;g.pb+=b;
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
function cuClub(nat,ci){var t=TEAM[nat],F=t&&LGF[t.slug],c=F&&F.clubs[ci];return c?{k:'c:'+nat+':'+ci,n:c.n,nat:nat,ci:ci,st:c.st,city:c.c,cap:c.cap}:null}
function cuClubsOf(nat,y){
  var t=TEAM[nat],F=t&&LGF[t.slug];if(!F)return null;var s=cuSeason(F,y);if(!s)return [];
  return s.t1.map(function(r){return cuClub(nat,r[0])});
}
function cuRate(t,y){if(t.ci!=null){var T0=TEAM[t.nat],F=T0&&LGF[T0.slug];return F?cuClubR(t.nat,F,t.ci,y):t.r||cuNatR(t.nat,y)}return cuNatR(t.n,y)}
function cuEff(t){return Math.round(t.r+(t.adj||0))}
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

/* ---- squads: real players where the site has them, invented ones to fill the gaps ---- */
var CU_POS=['QB','RB','RB','WR','WR','WR','TE','K','DL','LB','CB','S'];
function cuSquads(c){
  var rs=cuRng(c.seed^0x5bd1e995),y=+c.year,pl=[],sq=[],pool={},lgIdx={};
  LG.order.forEach(function(n,i){lgIdx[n]=i});
  PO.p.forEach(function(p){var s=p.n.split(' ');if(s.length>1)(pool[p.t]=pool[p.t]||[]).push(s.slice(1).join(' '))});
  var all=Object.keys(pool).reduce(function(a,k){return a.concat(pool[k].slice(0,3))},[]);
  c.teams.forEach(function(t,ti){
    var got=[];
    if(t.ci==null){(OPT[t.n]||[]).forEach(function(i){var p=PO.p[i];if(y-p.b>=20&&y-p.b<=37)got.push(i)});got.sort(function(a,b){return (PO.p[a].d?1:0)-(PO.p[b].d?1:0)||Math.abs(y-PO.p[a].b-27)-Math.abs(y-PO.p[b].b-27)})}
    else if(LG.pc&&lgIdx[t.nat]!=null){var li=lgIdx[t.nat];LG.pc.forEach(function(sp,i){if(sp&&sp.some(function(s){return s[0]===li&&s[1]===t.ci&&s[2]<=y&&s[3]>=y}))got.push(i)})}
    var mine=[],need=CU_POS.slice(),used={};
    got.forEach(function(i){var p=PO.p[i],k=need.indexOf(p.pos);if(k>=0){need.splice(k,1);mine.push({n:p.n,i:i,pos:p.pos});used[p.n]=1}});
    var key=t.nat||t.n,sur=pool[key]&&pool[key].length>=4?pool[key]:all;
    need.forEach(function(pos){var nm,k=0;do{nm=String.fromCharCode(65+Math.floor(rs()*26))+'. '+cuPick(rs,sur);k++}while(used[nm]&&k<20);used[nm]=1;mine.push({n:nm,i:-1,pos:pos})});
    sq.push(mine.map(function(p){p.t=ti;pl.push(p);return pl.length-1}));
  });
  return {pl:pl,sq:sq};
}
function cuScorers(c,m,S){
  /* give every scoring play a scorer: touchdowns to the skill players, field goals to the kicker, safeties to the defence */
  var rs=cuRng(c.seed^0x2545f491);
  function by(t,ps){var L=S.sq[t].filter(function(i){return ps.indexOf(S.pl[i].pos)>=0});return L.length?L:S.sq[t]}
  function td(t){var r=rs(),ps=r<.1?['QB']:r<.45?['RB']:r<.85?['WR']:r<.95?['TE']:['LB','CB','S','DL'];return cuPick(rs,by(t,ps))}
  m.forEach(function(x){
    x.s=x.pl.map(function(p){var t=p[0]?x.b:x.a,pid=p[2]===3?cuPick(rs,by(t,['K'])):p[2]===2?cuPick(rs,by(t,['DL','LB','S'])):td(t);return [p[0],p[1],p[2],pid]});
    delete x.pl;
  });
}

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
function cuSim(c,fast){
  var rnd=cuRng(c.seed),o=c.opts||{},m=[],host=c.host&&TEAM[c.host]?c.host:null,hostIdx=-1,n=c.teams.length;
  c.teams.forEach(function(t,i){if(host&&t.ci==null&&t.n===host)hostIdx=i});
  var R=c.teams.map(cuEff),base=R.slice(),res={m:m};
  function play(a,b,home,date,stage,grp,otOk){
    /* home: index of the team at home, or -1 for neutral */
    var hs=home===a?0:home===b?1:-1;
    if(host)hs=hostIdx===a?0:hostIdx===b?1:-1;
    var g=cuGame(rnd,R[a],R[b],hs,o.mercy!==false,otOk!==false);
    var gr=host?cuGround({n:host,nat:host},rnd):cuGround(c.teams[home>=0?home:a],home>=0?null:rnd);
    var att=Math.round((gr.cap||25000)*(0.55+0.45*rnd())/100)*100;if(hs===-1&&!host)att=Math.round(att*0.8/100)*100;
    var x={a:a,b:b,pa:g.pa,pb:g.pb,ot:g.ot,qa:g.qa,qb:g.qb,d:date,v:gr.n,c:gr.c,at:att,st:stage,h:hs===-1?-1:(hs===0?a:b),pl:g.pl,_d:g.d};
    if(grp!=null)x.g=grp;m.push(x);return m.length-1;
  }
  function W(i){return m[i].pa>m[i].pb?m[i].a:m[i].b}
  function table(ids,mis,name){
    var S={};ids.forEach(function(t){S[t]={W:0,L:0,PF:0,PA:0}});
    mis.forEach(function(i){var x=m[i],w=x.pa>x.pb;S[x.a].PF+=x.pa;S[x.a].PA+=x.pb;S[x.b].PF+=x.pb;S[x.b].PA+=x.pa;S[w?x.a:x.b].W++;S[w?x.b:x.a].L++});
    var ord_=ids.slice().sort(function(p,q){var A=S[p],B=S[q];return B.W-A.W||(B.PF-B.PA)-(A.PF-A.PA)||B.PF-A.PF||R[q]-R[p]});
    return {o:ord_,S:S,mi:mis,name:name};
  }
  function rr(ids,legs,start,step,stage,grp,off){
    var Rr=cuRR(ids.length),mis=[],k=0;
    for(var leg=0;leg<legs;leg++)Rr.forEach(function(rd){rd.forEach(function(p){var a=ids[p[leg?1:0]],b=ids[p[leg?0:1]];mis.push(play(a,b,a,cuAddDays(start,k*step+(off||0)),stage||'Round '+(k+1),grp))});k++});
    return {mis:mis,rounds:k};
  }
  function knock(slots,seedRank,date,gap,out){
    /* slots: power-of-two list of team indexes (-1 = bye). Higher seed hosts unless the event has a host.
       With two-legged ties the lower seed hosts the first leg; the final is one game. */
    var rounds=[],cur=slots.slice(),d=date;
    while(cur.length>1){
      var nx=[],rd={r:cuRoundName(cur.length),t:[]},fin=cur.length===2;
      for(var i=0;i<cur.length;i+=2){
        var a=cur[i],b=cur[i+1];
        if(a<0||b<0){nx.push(a<0?b:a);continue}
        if(seedRank[b]<seedRank[a]){var t=a;a=b;b=t}
        var tie;
        if(o.ko2&&!fin){
          var i1=play(b,a,b,d,rd.r+', first leg',null,false),i2=play(a,b,a,cuAddDays(d,7),rd.r+', second leg',null,false);
          var A=m[i1].pb+m[i2].pa,B=m[i1].pa+m[i2].pb;
          if(A===B){var x2=m[i2],g2={pa:x2.pa,pb:x2.pb,pl:x2.pl,d:x2._d};cuOT(rnd,g2,x2.pa-x2.pb);x2.pa=g2.pa;x2.pb=g2.pb;x2.ot=true;x2.qa=cuQ(g2.pl,0,true);x2.qb=cuQ(g2.pl,1,true);A=m[i1].pb+x2.pa;B=m[i1].pa+x2.pb}
          tie={a:a,b:b,m:[i1,i2],w:A>B?a:b};
        } else {var gi=play(a,b,o.neutral?-1:a,d,rd.r);tie={a:a,b:b,m:[gi],w:W(gi)}}
        rd.t.push(tie);nx.push(tie.w);
      }
      if(rd.t.length)rounds.push(rd);
      if(cur.length===4&&o.third&&rd.t.length===2){var l1=rd.t[0].w===rd.t[0].a?rd.t[0].b:rd.t[0].a,l2=rd.t[1].w===rd.t[1].a?rd.t[1].b:rd.t[1].a;out.third=play(l1,l2,-1,cuAddDays(d,(o.ko2?7:0)+gap-1),'Third place play-off');out.thirdPl=W(out.third)}
      cur=nx;d=cuAddDays(d,(o.ko2&&!fin?7:0)+gap);
    }
    out.ko=rounds;out.champ=cur[0];var f=rounds[rounds.length-1].t[0];out.runner=f.w===f.a?f.b:f.a;return d;
  }
  function seeded(list){var P=1;while(P<list.length)P*=2;return cuSeedOrder(P).map(function(s){return s<=list.length?list[s-1]:-1})}
  function rankBy(list){var r={};list.forEach(function(t,i){r[t]=i});return r}
  var all=c.teams.map(function(t,i){return i}),byR=all.slice().sort(function(p,q){return R[q]-R[p]||p-q}),start=c.start;
  if(c.type==='friendly'){
    var gi=play(0,1,o.neutral?-1:0,start,'Friendly');res.champ=W(gi);res.runner=1-res.champ;
  } else if(c.type==='series'){
    var ng=Math.max(1,Math.min(7,o.games||3)),need=Math.floor(ng/2)+1,w=[0,0];
    for(var k=0;k<ng;k++){var hm=k%2===0?0:1;var g2=play(hm,1-hm,o.neutral?-1:hm,cuAddDays(start,7*k),'Game '+(k+1));w[W(g2)]++;if(o.bestof&&(w[0]>=need||w[1]>=need))break}
    res.w=w;var pf=[0,0];m.forEach(function(x){pf[x.a]+=x.pa;pf[x.b]+=x.pb});res.pf=pf;
    if(w[0]!==w[1]){res.champ=w[0]>w[1]?0:1;res.runner=1-res.champ}else if(pf[0]!==pf[1]){res.champ=pf[0]>pf[1]?0:1;res.runner=1-res.champ;res.agg=true}
  } else if(c.type==='league'||c.type==='twodiv'){
    var ns=fast?1:Math.max(1,Math.min(10,o.seasons||1)),legs=o.legs===2?2:1,seasons=[];
    var divs=c.type==='twodiv'?[byR.slice(0,Math.ceil(n/2)),byR.slice(Math.ceil(n/2))]:[o.draw==='random'?cuShuffle(rnd,all):all];
    for(var si=0;si<ns;si++){
      var S={y:+c.year+si},st=cuAddDays(start,364*si),rounds=0;
      S.r=R.map(Math.round);
      S.g=divs.map(function(ids,di){var x=rr(ids,legs,st,7,null,null,di?1:0);rounds=Math.max(rounds,x.rounds);return table(ids,x.mis,divs.length>1?'Division '+(di+1):'League')});
      var po=Math.min(o.playoff||0,S.g[0].o.length);if(po===1)po=0;
      if(po){var top=S.g[0].o.slice(0,po);knock(seeded(top),rankBy(top),cuAddDays(st,7*rounds+7),7,S);S.po=po}
      else{S.champ=S.g[0].o[0];S.runner=S.g[0].o[1]}
      if(divs.length>1){var ud=Math.max(1,Math.min(o.updown||2,Math.floor(divs[1].length/2),Math.floor(divs[0].length/2)));S.down=S.g[0].o.slice(-ud);S.up=S.g[1].o.slice(0,ud);S.ud=ud;
        divs=[S.g[0].o.filter(function(t){return S.down.indexOf(t)<0}).concat(S.up),S.g[1].o.filter(function(t){return S.up.indexOf(t)<0}).concat(S.down)]}
      seasons.push(S);
      /* between seasons, ratings move with results and a little chance, and drift back toward where they started */
      if(si<ns-1){S.g.forEach(function(g){g.o.forEach(function(t){var s=g.S[t],wp=s.W/Math.max(1,s.W+s.L);R[t]=R[t]+70*(wp-0.5)+(rnd()-0.5)*50;R[t]=R[t]*0.92+base[t]*0.08})});
        divs=divs.map(function(d){return d.slice().sort(function(p,q){return R[q]-R[p]})})}
    }
    var Lz=seasons[seasons.length-1];['g','ko','champ','runner','third','thirdPl','po','up','down','ud'].forEach(function(k){if(Lz[k]!=null)res[k]=Lz[k]});
    if(ns>1)res.seasons=seasons;
  } else if(c.type==='groups'){
    var gs=Math.max(3,Math.min(8,o.gsize||4)),G=Math.min(26,Math.ceil(n/gs)),groups=[];
    for(var gI=0;gI<G;gI++)groups.push([]);
    if(o.draw==='fixed')all.forEach(function(t,i){groups[Math.min(G-1,Math.floor(i/gs))].push(t)});
    else{var src=o.draw==='random'?cuShuffle(rnd,all):byR;for(var p0=0;p0<src.length;p0+=G){var pt=cuShuffle(rnd,src.slice(p0,p0+G)),gl=cuShuffle(rnd,groups.map(function(x,i){return i})).sort(function(a,b){return groups[a].length-groups[b].length});pt.forEach(function(t,j){groups[gl[j]].push(t)})}}
    var md=0;
    res.g=groups.map(function(ids,gi2){var nm=String.fromCharCode(65+gi2),x=rr(ids,o.legs===2?2:1,start,3,'Group '+nm,gi2,gi2%2);md=Math.max(md,x.rounds);return table(ids,x.mis,nm)});
    var adv=Math.max(1,Math.min(o.adv||2,gs-1)),gl2=res.g,sOf=function(t){return gl2.filter(function(g){return g.S[t]})[0].S[t]},cmp=function(p,q){var A=sOf(p),B=sOf(q),na=A.W+A.L||1,nb=B.W+B.L||1;return B.W/nb-A.W/na||(B.PF-B.PA)/nb-(A.PF-A.PA)/na||B.PF-A.PF};
    var quals=[];for(var pos=0;pos<adv;pos++)quals=quals.concat(gl2.map(function(g){return g.o[pos]}).filter(function(t){return t!=null}).sort(cmp));
    var nt=Math.max(0,o.thirds||0);
    if(nt){var th=gl2.map(function(g){return g.o[adv]}).filter(function(t){return t!=null}).sort(cmp).slice(0,nt);res.bt=th;quals=quals.concat(th)}
    var Gn=gl2.length,slots;
    if(!nt&&adv===2&&Gn>=2&&(Gn&(Gn-1))===0){slots=[];for(var h2=0;h2<2;h2++)for(var gp=0;gp<Gn;gp+=2)slots.push(gl2[gp+h2].o[0],gl2[gp+1-h2].o[1])}
    else if(!nt&&adv===1&&Gn>=2&&(Gn&(Gn-1))===0)slots=gl2.map(function(g){return g.o[0]});
    else slots=seeded(quals);
    knock(slots,rankBy(quals),cuAddDays(start,md*3+4),4,res);res.adv=adv;
  } else {
    var list=o.draw==='random'?cuShuffle(rnd,all):o.draw==='fixed'?all:byR;
    knock(seeded(list),rankBy(list),start,4,res);
  }
  if(fast)m.forEach(function(x){delete x.pl;delete x._d});
  else{var Sq=cuSquads(c);res.pl=Sq.pl;cuScorers(c,m,Sq);m.forEach(function(x){delete x._d})}
  c.res=res;return c;
}
function cuPrepare(c){
  /* load the league files the clubs need, then refresh ratings for the chosen season */
  var nats={};c.teams.forEach(function(t){if(t.ci!=null)nats[t.nat]=1});
  return Promise.all(Object.keys(nats).map(cuLeague)).then(function(){c.teams.forEach(function(t){t.r=cuRate(t,c.year)});return c});
}

/* ---- chances: play the competition many times from the same starting ratings ---- */
function cuSpecClone(c,seed){return {seed:seed>>>0,type:c.type,year:c.year,start:c.start,host:c.host,opts:c.opts,teams:c.teams}}
function cuOddsRun(c,done,prog){
  var n0=c.teams.length,est=cuSim(cuSpecClone(c,1),true).res.m.length,N=Math.max(100,Math.min(1000,Math.floor(300000/Math.max(1,est))));
  var z=function(){var a=[];for(var i=0;i<n0;i++)a.push(0);return a},O={n:N,w:z(),f:z(),s:z(),q:z(),d:z(),t:z()},k=0;
  (function step(){
    var t0=Date.now();
    while(k<N&&Date.now()-t0<40){
      var r=cuSim(cuSpecClone(c,cuHash(c.seed+':'+k)),true).res;k++;
      if(r.champ!=null)O.w[r.champ]++;
      if(r.ko&&r.ko.length){var f=r.ko[r.ko.length-1].t[0];O.f[f.a]++;O.f[f.b]++;var inko={};r.ko.forEach(function(rd){rd.t.forEach(function(t){inko[t.a]=inko[t.b]=1;if(rd.r==='Semi-finals'){O.s[t.a]++;O.s[t.b]++}})});Object.keys(inko).forEach(function(t){O.q[+t]++})}
      if(r.g&&r.g[0])O.t[r.g[0].o[0]]++;
      if(r.down)r.down.forEach(function(t){O.d[t]++});
    }
    if(prog)prog(k,N);
    if(k<N)setTimeout(step,0);else done(O);
  })();
}

/* ---- share links: the settings, seed and ratings, compressed into the address ---- */
function cuSpec(c){return {v:2,name:c.name,type:c.type,year:c.year,start:c.start,host:c.host||'',opts:c.opts,seed:c.seed,teams:c.teams.map(function(t){var x={n:t.n,r:t.r};if(t.adj)x.adj=t.adj;if(t.ci!=null){x.nat=t.nat;x.ci=t.ci;x.st=t.st;x.city=t.city;x.cap=t.cap}return x})}}
function cuB64(bytes){var s='';for(var i=0;i<bytes.length;i++)s+=String.fromCharCode(bytes[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function cuUnB64(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function cuPipe(bytes,stream){return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function(b){return new Uint8Array(b)})}
function cuEncode(c){
  var raw=new TextEncoder().encode(JSON.stringify(cuSpec(c)));
  if(typeof CompressionStream==='undefined')return Promise.resolve('j'+cuB64(raw));
  return cuPipe(raw,new CompressionStream('deflate-raw')).then(function(z){return 'z'+cuB64(z)});
}
function cuDecode(code){
  return Promise.resolve().then(function(){var u=cuUnB64(code.slice(1));return code[0]==='z'?cuPipe(u,new DecompressionStream('deflate-raw')):u}).then(function(b){return JSON.parse(new TextDecoder().decode(b))});
}
function cuFromSpec(s,id){
  if(!s||typeof s!=='object'||!CU_TYPES[s.type]||!Array.isArray(s.teams))return null;
  var c={id:id,v:2,name:String(s.name||'Shared competition').slice(0,80),type:s.type,year:Math.max(1998,Math.min(LASTY,+s.year||LASTY)),start:/^\d{4}-\d\d-\d\d$/.test(s.start)?s.start:LASTY+'-09-05',host:TEAM[s.host]?s.host:'',opts:{},seed:(+s.seed||1)>>>0,
    teams:s.teams.slice(0,128).filter(function(t){return t&&typeof t.n==='string'&&cuNum(t.r)}).map(function(t){var x={n:String(t.n).slice(0,80),r:+t.r};if(cuNum(t.adj))x.adj=Math.max(-500,Math.min(500,t.adj));if(cuNum(t.ci)&&TEAM[t.nat]){x.nat=t.nat;x.ci=t.ci;x.st=String(t.st||'');x.city=String(t.city||'');x.cap=+t.cap||20000;x.k='c:'+t.nat+':'+t.ci}else{x.nat=x.n;x.k='n:'+x.n}return x})};
  var lim=CU_LIM[c.type];if(c.teams.length<lim[0]||c.teams.length>lim[1])return null;
  var so=s.opts&&typeof s.opts==='object'?s.opts:{},o=c.opts;
  ['legs','playoff','gsize','adv','games','seasons','updown','thirds'].forEach(function(k){if(so[k]!=null)o[k]=Math.max(0,Math.min(64,Math.round(+so[k]||0)))});
  ['third','bestof','neutral','mercy','ko2'].forEach(function(k){if(so[k]!=null)o[k]=!!so[k]});
  o.draw=['rating','random','fixed'].indexOf(so.draw)>=0?so.draw:'rating';
  try{cuSim(c)}catch(e){return null}
  return cuValid(c)?c:null;
}
function cuShareBox(c){
  var el=$('#cushare');if(!el)return;el.innerHTML='<p>Making the link\u2026</p>';
  cuEncode(c).then(function(code){
    var url=location.href.split('#')[0]+'#shared-'+code;
    el.innerHTML='<div class="note"><p><b>Share link.</b> Anyone who opens it sees this competition with the same results'+(url.length>8000?' (the link is long; for a very big competition an exported file may be easier to send)':'')+'.</p><p class="cu-share"><input type="text" readonly value="'+esc(url)+'" aria-label="Share link"> <button type="button" class="cu-btn" data-cu="copy">Copy</button></p></div>';
  });
}

/* ---- published competitions (data/custom/, listed in data/custom/index.json) ---- */
function cuPubIndex(){
  if(CU_PUB.idx)return CU_PUB.idx;
  if(!CU_PUB.busy.idx){CU_PUB.busy.idx=1;fetch('data/custom/index.json').then(function(r){return r.ok?r.json():{competitions:[]}}).then(function(d){CU_PUB.idx=Array.isArray(d.competitions)?d.competitions.filter(function(x){return x&&/^[a-z0-9]{3,24}$/.test(x.id)&&/^[\w.-]+\.json$/.test(x.file)}):[];cuReroute(/^(iga-custom$|pub-)/)}).catch(function(){CU_PUB.idx=[];cuReroute(/^(iga-custom$|pub-)/)})}
  return null;
}
function cuPubGet(id){
  if(CU_PUB.c[id]!=null)return CU_PUB.c[id];
  var idx=cuPubIndex();if(!idx)return null;var e=idx.filter(function(x){return x.id===id})[0];if(!e)return false;
  if(!CU_PUB.busy[id]){CU_PUB.busy[id]=1;fetch('data/custom/'+e.file).then(function(r){return r.json()}).then(function(d){var c=Array.isArray(d.competitions)?d.competitions[0]:d;if(c&&typeof c==='object')c.id=id;if(c&&cuValid(c)){c._b='#pub-'+id+'-';c._pub=1;CU_PUB.c[id]=cuNorm(c)}else CU_PUB.c[id]=false;cuReroute(/^pub-/)}).catch(function(){CU_PUB.c[id]=false;cuReroute(/^pub-/)})}
  return null;
}
function cuReroute(re){if(re.test(location.hash.slice(1)))route()}

/* ---- logo ---- */
function cuLogo(c,w){
  var N=c.host&&TEAM[c.host]||null,cols=N?flagCols(N.flag):null,pal=['#1f3f77','#7a1c2b','#154734','#5b2a86','#8a4b08','#0b5563','#3b3b3b','#a3192f'];
  var col=cols&&cols[0]?cols[0]:pal[cuHash(c.name)%pal.length];
  var words=c.name.replace(/\b(the|of|and|de|la|le|del|der|des|v)\b/gi,' ').split(/[^A-Za-z0-9\u00c0-\u024f]+/).filter(function(x){return x&&!/^\d+$/.test(x)});
  var ini=words.length>1?words.map(function(x){return x[0].toUpperCase()}).join('').slice(0,5):(words[0]||'CUP').slice(0,8).toUpperCase();
  var ns=c.res&&c.res.seasons?c.res.seasons.length:0,bottom=c.type==='friendly'?'FRIENDLY':String(c.year)+(ns>1?'\u2013'+String(c.year+ns-1).slice(2):'');
  var motif=c.type==='league'||c.type==='twodiv'?'stars':c.type==='friendly'||c.type==='series'?'globe':'cup';
  return logoEmblem(col,ini,bottom,motif,w||130,'Emblem of the '+c.name);
}

/* ---- list page ---- */
function viewCuList(){
  var L=cuAll(),pub=cuPubIndex(),h='<h1 class="t">My competitions</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  if(CU_MSG){h+='<div class="notice">'+CU_MSG+'</div>';CU_MSG=''}
  if(CU_UNDO)h+='<div class="notice">Deleted \u201c'+esc(CU_UNDO.name)+'\u201d. <a href="#iga-custom" data-cu="undo">Undo</a></div>';
  h+='<p>On this page you can set up your own competitions: a one-off <b>friendly</b>, a <b>friendly series</b>, a <b>league</b> over one or several seasons, a <b>two-division league</b> with promotion and relegation, a <b>group stage with a knockout round</b>, or a straight <b>knockout cup</b>. Pick any IGA member, or clubs from the <a href="#iga-leagues">domestic leagues</a>, or start from a template such as a World Cup re-run. IGAwiki simulates every game with the same model as the official tournaments, including the mercy rule, and names the scorers.</p>';
  h+='<p>Competitions are saved in this browser. Use <b>Share link</b> on a competition to send it to someone, <b>Export</b> to keep a copy as a file, and <b>Import</b> to load one. They are not part of the official IGA record and do not change any ranking.</p>';
  h+='<p class="cu-acts"><a class="cu-btn" href="#iga-custom-new">Create a competition</a> <label class="cu-btn">Import from file<input type="file" accept=".json,application/json" id="cuimp" hidden></label>'+(L.length?' <a class="cu-btn" href="#iga-custom" data-cu="expall">Export all</a>':'')+'</p>';
  h+='<h2 id="cu-mine">Saved in this browser</h2>';
  if(!L.length)h+='<p><i>You have not created any competitions yet.</i></p>';
  else h+='<table class="wt full"><tr><th></th><th>Competition</th><th>Format</th><th>Season</th><th>Teams</th><th>Winner</th><th></th></tr>'+L.map(function(c){var R=c.res;return '<tr><td class="c cu-lg">'+cuLogo(c,34)+'</td><td class="l"><a href="#cust-'+c.id+'"><b>'+esc(c.name)+'</b></a></td><td class="l">'+esc(CU_TYPES[c.type])+'</td><td class="c">'+(+c.year||'')+'</td><td class="c">'+c.teams.length+'</td><td class="l">'+(R.champ!=null?cuT(c,R.champ):'Drawn')+'</td><td class="nw"><a href="#cust-edit-'+c.id+'">Edit</a> \u00b7 <a href="#iga-custom" data-cu="exp" data-id="'+c.id+'">Export</a> \u00b7 <a href="#iga-custom" data-cu="del" data-id="'+c.id+'">Delete</a></td></tr>'}).join('')+'</table>';
  h+='<h2 id="cu-pub">Published competitions</h2><p>These competitions are part of the site, so every reader sees them. To publish one of yours, export it, add the file to the <code>data/custom/</code> folder of the repository and run <code>python3 tools/custom_index.py</code> to list it here.</p>';
  if(!pub)h+='<p>Loading\u2026</p>';
  else if(!pub.length)h+='<p><i>None yet.</i></p>';
  else h+='<table class="wt full"><tr><th>Competition</th><th>Format</th><th>Season</th><th>Teams</th><th>Winner</th></tr>'+pub.map(function(e){return '<tr><td class="l"><a href="#pub-'+e.id+'"><b>'+esc(e.name||e.id)+'</b></a></td><td class="l">'+esc(CU_TYPES[e.type]||'')+'</td><td class="c">'+(+e.year||'')+'</td><td class="c">'+(+e.teams||'')+'</td><td class="l">'+(TEAM[e.champ]?T(e.champ):esc(e.champ||''))+'</td></tr>'}).join('')+'</table>';
  return h+footer();
}

/* ---- templates ---- */
function cuWCs(){
  var L=EX.early.wc.map(function(w){return {y:w.year,host:w.host,groups:w.groups.map(function(g){return g.teams}),thirds:0}});
  L.push({y:2030,host:DATA.host,groups:DATA.groups.map(function(g){return g.teams}),thirds:(DATA.thirds||[]).length?8:0});
  [EX.next,EX.next38,EX.next42,EX.next46,EX.next50].forEach(function(N){var w=N.wc;L.push({y:w.year,host:w.host,groups:w.groups.map(function(g){return g.teams}),thirds:(w.best3||[]).length})});
  return L.sort(function(a,b){return b.y-a.y});
}
function cuTemplates(){
  var cf=DATA.corder.filter(function(c){return c!=='NONE'}),T0=[['World Cup re-runs (real groups and host, ratings from the year before)',cuWCs().map(function(w){return ['wc'+w.y,w.y+' IGA World Cup ('+w.host+')']})]];
  T0.push(['Confederation championships (the 16 best members today)',cf.map(function(c){return ['cc'+c,cname(c)+' championship']})]);
  T0.push(['Club competitions (this season\u2019s national champions)',[['wcc','World Club Championship (champions of the 16 best nations)']].concat(cf.map(function(c){return ['clc'+c,c+' Club Champions Cup']}))]);
  T0.push(['Other ideas',[['big8','Invitational: the best 8 nations (knockout)'],['ser','Best-of-seven series: the top two nations'],['nl','Two-division league: the best 16 nations over 5 seasons']]]);
  return T0;
}
function cuNat(n,y){return {k:'n:'+n,n:n,nat:n,r:cuNatR(n,y)}}
function cuApplyTemplate(id){
  var D=cuDefault(),y=LASTY,top=function(list,k){return list.slice().sort(function(a,b){return cuNatR(b.name,y)-cuNatR(a.name,y)}).slice(0,k)};
  if(/^wc\d{4}$/.test(id)){var w=cuWCs().filter(function(x){return 'wc'+x.y===id})[0];y=w.y-1;
    D.name=w.y+' World Cup (re-run)';D.type='groups';D.year=y;D.start=w.y+'-06-10';D.host=w.host;D.opts.gsize=4;D.opts.adv=2;D.opts.thirds=w.thirds;D.opts.draw='fixed';D.opts.third=true;
    D.teams=w.groups.reduce(function(a,g){return a.concat(g)},[]).filter(function(n){return TEAM[n]}).map(function(n){return cuNat(n,y)});return Promise.resolve(D)}
  if(/^cc/.test(id)){var c=id.slice(2),tm=top(nowTeams().filter(function(t){return t.cur===c}),16);D.name=c+' Championship '+y;D.type=tm.length>=12?'groups':'knockout';D.host=tm[0]?tm[0].name:'';D.teams=tm.map(function(t){return cuNat(t.name,y)});return Promise.resolve(D)}
  if(id==='big8'){D.name='Invitational Cup '+y;D.type='knockout';D.teams=top(nowTeams(),8).map(function(t){return cuNat(t.name,y)});return Promise.resolve(D)}
  if(id==='ser'){var t2=top(nowTeams(),2);D.name=t2[0].name+' v '+t2[1].name+' series';D.type='series';D.opts.games=7;D.opts.bestof=true;D.teams=t2.map(function(t){return cuNat(t.name,y)});return Promise.resolve(D)}
  if(id==='nl'){D.name='Nations League';D.type='twodiv';D.opts.seasons=5;D.opts.updown=2;D.opts.playoff=0;D.opts.legs=1;D.teams=top(nowTeams(),16).map(function(t){return cuNat(t.name,y)});return Promise.resolve(D)}
  var nats,act=function(t){var l=LG.L[t.name];return l&&!l.none&&!l.e&&l.ch};
  if(id==='wcc'){nats=top(nowTeams().filter(act),16).map(function(t){return t.name});D.name='World Club Championship '+y;D.type='groups'}
  else{var cc=id.slice(3);nats=nowTeams().filter(function(t){return t.cur===cc&&act(t)}).map(function(t){return t.name});D.name=cc+' Club Champions Cup '+y;D.type=nats.length>=12?'groups':'knockout'}
  return Promise.all(nats.map(cuLeague)).then(function(){D.teams=nats.map(function(n){var x=cuClub(n,LG.L[n].ch[1]);if(x)x.r=cuRate(x,y);return x}).filter(Boolean);return D});
}

/* ---- creator ---- */
function cuDefault(){var y=LASTY;return {name:'',type:'groups',year:y,start:y+'-09-05',host:'',opts:{legs:1,playoff:4,gsize:4,adv:2,third:true,games:3,bestof:true,neutral:false,mercy:true,draw:'rating',seasons:1,updown:2,thirds:0,ko2:false},teams:[],src:'n',conf:'',q:''}}
function viewCuNew(id){
  if(id){var c=cuGet(id);if(!c)return '<h1 class="t">No article</h1><p>This competition is not saved in this browser. See <a href="#iga-custom">My competitions</a>.</p>';if(!CU_D||CU_D.id!==id){CU_D=JSON.parse(JSON.stringify(cuClean(c)));CU_D.src='n';CU_D.conf='';CU_D.q='';delete CU_D.res;delete CU_D.odds;CU_D.opts=Object.assign(cuDefault().opts,CU_D.opts)}}
  else if(!CU_D||CU_D.id)CU_D=cuDefault();
  var D=CU_D,h='<h1 class="t">'+(id?'Edit competition':'Create a competition')+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+='<p>Choose a format and the teams, or start from a template, then press <b>'+(id?'Save and simulate':'Create and simulate')+'</b>. Team strength comes from the IGA rating at the end of the season you pick; clubs are rated from their nation\u2019s rating and their record over the four seasons up to then. You can raise or lower any team\u2019s rating in the list of selected teams. <a href="#iga-custom">My competitions</a></p>';
  var yrs='';for(var y=LASTY;y>=1998;y--)yrs+='<option'+(y===+D.year?' selected':'')+'>'+y+'</option>';
  var hosts='<option value="">None: teams play at their own grounds</option>'+DATA.teams.filter(function(t){return !t.gone}).slice().sort(function(a,b){return a.name.localeCompare(b.name)}).map(function(t){return '<option'+(t.name===D.host?' selected':'')+'>'+esc(t.name)+'</option>'}).join('');
  h+='<form id="cuf" class="cu-form" autocomplete="off">';
  if(!id)h+='<fieldset class="rc-opt cu-teams"><legend>Start from a template</legend><p class="cu-src"><select name="tpl" aria-label="Template"><option value="">Choose a template\u2026</option>'+cuTemplates().map(function(g){return '<optgroup label="'+esc(g[0])+'">'+g[1].map(function(x){return '<option value="'+x[0]+'">'+esc(x[1])+'</option>'}).join('')+'</optgroup>'}).join('')+'</select> <button type="button" class="cu-btn cu-sec" data-cu="tpl">Use template</button> <span id="cutpl" class="cu-help"></span></p></fieldset>';
  h+='<div class="rc-top"><fieldset class="rc-opt"><legend>Competition</legend><p><label>Name<br><input name="name" maxlength="80" value="'+esc(D.name)+'" placeholder="e.g. Atlantic Gridiron Cup"></label></p>';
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
  var lim=CU_LIM[t],nums=function(a,b){var r=[];for(var i=a;i<=b;i++)r.push([i,i]);return r};
  h+='<p class="cu-help">'+({friendly:'A single game between two teams.',series:'Two teams play a set of games, alternating home grounds.',league:'Every team plays every other team; the best record wins, or the top teams go into a play-off. Run it for several seasons to build a history.',twodiv:'The stronger half of the teams start in Division 1 and the rest in Division 2. After every season the bottom of Division 1 swap places with the top of Division 2.',groups:'Teams are drawn into groups, play a round robin, and the best go into a knockout bracket.',knockout:'A single-elimination bracket. The highest-seeded teams get byes when the number of teams is not a power of two.'})[t]+' '+(lim[0]===lim[1]?'Needs exactly '+lim[0]+' teams.':'Needs '+lim[0]+' to '+lim[1]+' teams.')+'</p>';
  if(t==='series')h+='<p><label>Games '+sel('games',nums(1,7),o.games)+'</label> '+chk('bestof','Stop once a team has clinched it',o.bestof)+'</p>';
  if(t==='league'||t==='twodiv')h+='<p><label>Seasons '+sel('seasons',nums(1,10),o.seasons||1)+'</label> <label>Rounds '+sel('legs',[[1,'Single round robin'],[2,'Home and away']],o.legs)+'</label></p><p><label>'+(t==='twodiv'?'Division 1 play-off ':'Play-off ')+sel('playoff',[[0,'None: top of the table wins'],[2,'Top 2: final'],[4,'Top 4: semi-finals and final'],[8,'Top 8: quarter-finals onward']],o.playoff)+'</label></p>';
  if(t==='twodiv')h+='<p><label>Promoted and relegated each season '+sel('updown',nums(1,4),o.updown||2)+'</label></p>';
  if(t==='groups')h+='<p><label>Teams per group '+sel('gsize',[[3,3],[4,4],[5,5],[6,6],[8,8]],o.gsize)+'</label> <label>Advance from each group '+sel('adv',[[1,1],[2,2],[3,3],[4,4]],o.adv)+'</label></p><p><label>Best next-placed teams who also advance '+sel('thirds',[[0,'None'],[2,2],[4,4],[6,6],[8,8]],o.thirds||0)+'</label></p><p><label>Group games '+sel('legs',[[1,'Single round robin'],[2,'Home and away']],o.legs)+'</label></p>';
  if(t==='groups'||t==='knockout'||t==='league')h+='<p><label>'+(t==='league'?'Fixture order':'Seeding')+' '+sel('draw',(t==='league'?[['rating','As listed'],['random','Random']]:[['rating','By rating'],['random','Random draw'],['fixed',t==='groups'?'As listed (fill groups in order)':'As listed']]),o.draw)+'</label></p>';
  if(t==='groups'||t==='knockout'||((t==='league'||t==='twodiv')&&o.playoff>=4))h+='<p>'+chk('ko2','Two-legged knockout ties (the final is one game)',o.ko2)+'</p><p>'+chk('third','Third place play-off',o.third)+'</p>';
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
  if(D.src==='n')return cuYearTeams(y).filter(function(t){return (!D.conf||t.cur===D.conf||(t.cur==null&&t.confed===D.conf))&&(!q||t.name.toLowerCase().indexOf(q)>=0)}).map(function(t){return cuNat(t.name,y)}).sort(function(a,b){return b.r-a.r});
  var cl=cuClubsOf(D.src,y);if(cl===null)return null;
  return cl.map(function(t){t.r=cuRate(t,y);return t}).filter(function(t){return !q||t.n.toLowerCase().indexOf(q)>=0}).sort(function(a,b){return b.r-a.r});
}
function cuTeamsHtml(){
  var D=CU_D,av=cuAvail(),sel={},lim=CU_LIM[D.type],y=+D.year;D.teams.forEach(function(t){sel[t.k]=1});
  var h='<div class="cu-src"><label>Add from <select name="src">'+cuSrcOptions()+'</select></label>';
  if(D.src==='n')h+=' <label>Confederation <select name="conf"><option value="">All</option>'+DATA.corder.filter(function(c){return c!=='NONE'}).map(function(c){return '<option'+(c===D.conf?' selected':'')+'>'+c+'</option>'}).join('')+'</select></label>';
  h+=' <label>Search <input type="search" name="q" value="'+esc(D.q)+'" size="14"></label></div>';
  h+='<p class="cu-quick">Quick add: <a href="#" data-cu="top" data-n="4">best 4</a> \u00b7 <a href="#" data-cu="top" data-n="8">best 8</a> \u00b7 <a href="#" data-cu="top" data-n="16">best 16</a> \u00b7 <a href="#" data-cu="rand" data-n="8">8 at random</a> \u00b7 <a href="#" data-cu="allshown">all shown</a> \u00b7 <a href="#" data-cu="clear">remove all</a></p>';
  h+='<div class="cu-cols"><div><b>Available</b>';
  if(av===null){cuLeague(D.src).then(function(){if(CU_D&&$('#cuteams'))$('#cuteams').innerHTML=cuTeamsHtml()});h+='<div class="cu-list"><p>Loading clubs\u2026</p></div>'}
  else if(!av.length)h+='<div class="cu-list"><p>'+(D.src==='n'?'No teams match.':'This league had no season by '+D.year+'.')+'</p></div>';
  else h+='<div class="cu-list">'+av.map(function(t){var N=TEAM[t.nat];return '<label class="cu-row"><input type="checkbox" data-k="'+esc(t.k)+'"'+(sel[t.k]?' checked':'')+'> '+(N?flagImg(N.flag):'')+esc(t.n)+' <span class="cu-r">'+t.r+'</span></label>'}).join('')+'</div>';
  h+='</div><div><b>Selected: '+D.teams.length+'</b> <small>('+(lim[0]===lim[1]?lim[0]:lim[0]+'\u2013'+lim[1])+' needed; the box raises or lowers a team\u2019s rating)</small>';
  if(!D.teams.length)h+='<div class="cu-list"><p><i>No teams yet. Tick teams on the left, or use a template.</i></p></div>';
  else h+='<div class="cu-list"><ol>'+D.teams.map(function(t,i){var N=TEAM[t.nat||t.n],r=t.ci!=null?(t.r||0):cuNatR(t.n,y);return '<li><span class="cu-nm">'+(N?flagImg(N.flag):'')+esc(t.n)+(t.ci!=null?' <small>('+esc(t.nat)+')</small>':'')+'</span><span class="cu-ed"><span class="cu-r">'+(r?Math.round(r+(t.adj||0)):'')+'</span> <input type="number" class="cu-adj" step="25" min="-500" max="500" value="'+(t.adj||0)+'" data-i="'+i+'" aria-label="Rating change for '+esc(t.n)+'" title="Rating change"> <a href="#" class="cu-x" data-cu="rm" data-i="'+i+'" title="Remove" aria-label="Remove '+esc(t.n)+'">\u00d7</a></span></li>'}).join('')+'</ol></div>';
  return h+'</div></div>';
}
function cuRefresh(opt){if(opt&&$('#cuopt'))$('#cuopt').innerHTML=cuOptHtml();if($('#cuteams'))$('#cuteams').innerHTML=cuTeamsHtml()}
function cuAddTeams(list){var D=CU_D,have={};D.teams.forEach(function(t){have[t.k]=1});list.forEach(function(t){if(!have[t.k]&&D.teams.length<128){D.teams.push({k:t.k,n:t.n,nat:t.nat,ci:t.ci,st:t.st,city:t.city,cap:t.cap,r:t.r});have[t.k]=1}})}
function cuSubmit(){
  var D=CU_D,lim=CU_LIM[D.type],err=$('#cuerr');
  D.name=D.name.trim();
  if(!D.name){var a=D.teams[0],b=D.teams[1];D.name=D.type==='friendly'&&b?a.n+' v '+b.n:D.type==='series'&&b?a.n+' v '+b.n+' series':'Custom '+CU_TYPES[D.type].toLowerCase()}
  if(D.teams.length<lim[0]||D.teams.length>lim[1]){err.textContent='A '+CU_TYPES[D.type].toLowerCase()+' needs '+(lim[0]===lim[1]?'exactly '+lim[0]:lim[0]+' to '+lim[1])+' teams; you have selected '+D.teams.length+'.';return}
  if(!/^\d{4}-\d\d-\d\d$/.test(D.start)){err.textContent='Choose a date for the first game.';return}
  err.textContent='Simulating\u2026';
  var c={id:D.id||cuNewId(),v:2,name:D.name.slice(0,80),type:D.type,year:+D.year,start:D.start,host:D.host||'',opts:JSON.parse(JSON.stringify(D.opts)),teams:D.teams.map(function(t){var x={n:t.n,r:t.r};if(t.adj)x.adj=t.adj;if(t.ci!=null){x.k=t.k;x.nat=t.nat;x.ci=t.ci;x.st=t.st;x.city=t.city;x.cap=t.cap}else{x.k='n:'+t.n;x.nat=t.n}return x}),seed:D.seed||Math.floor(Math.random()*4294967296),made:D.made||new Date().toISOString()};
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
    if(t.classList.contains('cu-adj')){var tm=D.teams[+t.dataset.i];if(tm){tm.adj=Math.max(-500,Math.min(500,Math.round(+t.value||0)));cuRefresh()}return}
    if(t.dataset&&t.dataset.k){var k=t.dataset.k;if(t.checked){var av=cuAvail()||[];cuAddTeams(av.filter(function(x){return x.k===k}))}else D.teams=D.teams.filter(function(x){return x.k!==k});cuRefresh();return}
    if(t.name==='tpl')return;
    if(t.name==='type'){D.type=t.value;cuRefresh(true)}
    else if(t.name==='year'){var oy=String(D.year);D.year=+t.value;if(D.start.slice(0,4)===oy){D.start=t.value+D.start.slice(4);f.querySelector('input[name=start]').value=D.start}cuRefresh()}
    else if(t.name==='start')D.start=t.value;
    else if(t.name==='host')D.host=t.value;
    else if(t.name==='src'){D.src=t.value;D.q='';cuRefresh()}
    else if(t.name==='conf'){D.conf=t.value;cuRefresh()}
    else if(t.type==='checkbox'&&t.name){o[t.name]=t.checked}
    else if(t.name&&o.hasOwnProperty(t.name)){o[t.name]=/^\d+$/.test(t.value)?+t.value:t.value;if(t.name==='playoff')cuRefresh(true)}
  });
  f.addEventListener('click',function(e){
    var b=e.target.closest('[data-cu=tpl]');
    if(b){e.preventDefault();var v=f.querySelector('select[name=tpl]').value;if(!v){$('#cutpl').textContent='Choose a template first.';return}$('#cutpl').textContent='Loading\u2026';cuApplyTemplate(v).then(function(D){CU_D=D;route()}).catch(function(){$('#cutpl').textContent='Could not load that template.'});return}
    var a=e.target.closest('a[data-cu]');if(!a)return;e.preventDefault();var D=CU_D,act=a.dataset.cu,av=cuAvail()||[],n=+a.dataset.n||0;
    if(act==='rm')D.teams.splice(+a.dataset.i,1);
    else if(act==='clear')D.teams=[];
    else if(act==='top'){var have={};D.teams.forEach(function(t){have[t.k]=1});cuAddTeams(av.filter(function(t){return !have[t.k]}).slice(0,n))}
    else if(act==='rand'){var have2={};D.teams.forEach(function(t){have2[t.k]=1});cuAddTeams(cuShuffle(Math.random,av.filter(function(t){return !have2[t.k]})).slice(0,n))}
    else if(act==='allshown')cuAddTeams(av);
    cuRefresh();
  });
}

/* ---- competition article ---- */
function cuLink(c,x){return c._b+x}
function cuHome(c){return c._b.slice(0,-1)}
function cuScore(m,link){var s=sc(m.pa,m.pb,m.ot);return link?'<a href="'+link+'">'+s+'</a>':s}
function cuStd(c,g,cls){
  var h='<table class="wt std"><tr><th>Pos</th><th>Team</th><th>Pld</th><th>W</th><th>L</th><th>PF</th><th>PA</th><th>PD</th></tr>';
  g.o.forEach(function(t,i){var s=g.S[t],pd=s.PF-s.PA;h+='<tr class="'+(cls?cls(t,i):'')+'"><td class="c">'+(i+1)+'</td><td class="l">'+cuT(c,t)+'</td><td class="c">'+(s.W+s.L)+'</td><td class="c">'+s.W+'</td><td class="c">'+s.L+'</td><td class="c">'+s.PF+'</td><td class="c">'+s.PA+'</td><td class="c">'+(pd>0?'+':'')+pd+'</td></tr>'});
  return h+'</table>';
}
function cuRes(c,mis){return '<table class="wt res">'+mis.map(function(i){var m=c.res.m[i],w=m.pa>m.pb;return '<tr><td class="r"'+(w?' style="font-weight:700"':'')+'>'+cuT(c,m.a)+'</td><td class="c">'+cuScore(m,cuLink(c,i))+'</td><td class="l"'+(w?'':' style="font-weight:700"')+'>'+cuT(c,m.b)+'</td></tr>'}).join('')+'</table>'}
function cuTieScore(c,t){var M=c.res.m,s=[0,0],ot=false;t.m.forEach(function(i){var g=M[i];if(g.a===t.a){s[0]+=g.pa;s[1]+=g.pb}else{s[0]+=g.pb;s[1]+=g.pa}if(g.ot)ot=true});return {s:s,ot:ot}}
function cuBracket(c,S){
  var h='<div class="bk">';
  function mk(t){var x=cuTieScore(c,t),wa=t.w===t.a,ln=cuLink(c,t.m[t.m.length-1]),tip=t.m.length>1?' title="'+esc(t.m.map(function(i,k){var g=c.res.m[i];return (k?'Second':'First')+' leg: '+cuTN(c,g.a)+' '+g.pa+'\u2013'+g.pb+' '+cuTN(c,g.b)}).join('; '))+'"':'';
    return '<div class="m"'+tip+'><div class="'+(wa?'w':'l')+'"><span>'+cuT(c,t.a)+'</span><b><a href="'+ln+'">'+x.s[0]+(x.ot&&wa?' OT':'')+'</a></b></div><div class="'+(wa?'l':'w')+'"><span>'+cuT(c,t.b)+'</span><b><a href="'+ln+'">'+x.s[1]+(x.ot&&!wa?' OT':'')+'</a></b></div></div>'}
  var L=bkLay(S.ko.map(function(r){return r.t.map(function(t){return {w:t.w,ts:[t.a,t.b]}})}));
  S.ko.forEach(function(r,k){var ent=L?L[k]:r.t.map(function(t,i){return {i:i}}),nx=S.ko[k+1],nl=nx?(L?L[k+1].length:nx.t.length):0,pair=nx&&ent.length>1&&ent.length===2*nl;
    var one=function(e){return e.sp?'<div class="m sp"></div>':e.bye!=null?bkBye(cuT(c,e.bye)):mk(r.t[e.i])};
    h+='<div class="rd'+(pair?' hc':'')+(nx?'':' last')+'"><h5>'+esc(r.r)+'</h5><div class="mm">';
    if(pair){for(var i=0;i<ent.length;i+=2)h+='<div class="pr'+(ent[i].sp&&ent[i+1].sp?' e':'')+'">'+one(ent[i])+one(ent[i+1])+'</div>'}else ent.forEach(function(e){h+='<div class="sg">'+one(e)+'</div>'});
    h+='</div></div>'});
  return h+'</div>'+(S.ko.some(function(r){return r.t.some(function(t){return t.m.length>1})})?'<p><small>Two-legged ties show the aggregate score; hover over a tie for each leg. A level aggregate was settled by golden-score overtime in the second leg.</small></p>':'');
}
function cuMatchTable(c,mis,round){
  var h='<table class="wt full"><tr><th>Date</th>'+(round?'<th>Round</th>':'')+'<th>Home</th><th>Score</th><th>Away</th><th>Quarters</th><th>Venue</th><th>Attendance</th></tr>';
  mis.forEach(function(i){var g=c.res.m[i],w=g.pa>g.pb,q=g.qa.map(function(x,k){return (k===4?'OT ':'')+x+'\u2013'+g.qb[k]}).join(' \u00b7 ');
    h+='<tr><td class="nw">'+fdate(g.d)+'</td>'+(round?'<td class="nw">'+esc(g.st||'')+'</td>':'')+'<td class="r"'+(w?' style="font-weight:700"':'')+'>'+cuT(c,g.a)+'</td><td class="c nw">'+cuScore(g,cuLink(c,i))+'</td><td class="l"'+(w?'':' style="font-weight:700"')+'>'+cuT(c,g.b)+'</td><td class="c qs">'+q+'</td><td>'+esc(g.v||'')+(g.c?'<br><small>'+esc(g.c)+'</small>':'')+'</td><td class="r">'+(+g.at||0).toLocaleString('en-US')+'</td></tr>'});
  return h+'</table>';
}
function cuFormat(c){
  var o=c.opts||{},R=c.res,n=c.teams.length,ns=R.seasons?R.seasons.length:1,ud=R.ud||o.updown||2;
  var ko2=o.ko2?' Knockout ties before the final were played over two legs and decided on aggregate points.':'';
  if(c.type==='friendly')return 'A single friendly match'+(o.neutral||c.host?' at a neutral venue':'')+'.';
  if(c.type==='series')return 'A series of up to '+(o.games||3)+' games'+(o.bestof?', ending once one side had clinched it':'')+', with home grounds alternating.';
  if(c.type==='league'||c.type==='twodiv')return (ns>1?'The league ran for '+ns+' seasons. ':'')+(c.type==='twodiv'?n+' teams were split into two divisions by rating, each playing a '+(o.legs===2?'home and away':'single')+' round robin. After every season the bottom '+lgPlural(ud,'team')+' of Division 1 were relegated and the top '+ud+' of Division 2 promoted.':n+' teams played a '+(o.legs===2?'double (home and away)':'single')+' round robin.')+' Teams were ranked by wins, then points difference, then points scored.'+(R.po?' The top '+R.po+(c.type==='twodiv'?' of Division 1':'')+' went into a single-elimination play-off, with the higher seed at home.'+ko2:' The team with the best record won the title.')+(ns>1?' Between seasons, team ratings moved with their results.':'');
  if(c.type==='groups')return n+' teams were drawn into '+R.g.length+' groups'+(o.draw==='random'?' at random':o.draw==='fixed'?' as listed':' from pots by rating')+' and played a '+(o.legs===2?'home and away':'single')+' round robin. The top '+(R.adv===1?'team':R.adv+' teams')+' in each group'+(R.bt&&R.bt.length?', and the '+R.bt.length+' best teams finishing '+ord(R.adv+1)+',':'')+' went into a single-elimination knockout stage.'+ko2;
  return n+' teams played a single-elimination bracket'+(o.draw==='random'?' drawn at random':o.draw==='fixed'?' in the order listed':' seeded by rating')+'.'+((n&(n-1))?' The top seeds received byes into the second round.':'')+ko2;
}
function cuFinish(c,i,S){
  S=S||c.res;if(S.champ===i)return '<b>Champions</b>';if(S.runner===i)return 'Runners-up';if(S.thirdPl===i)return 'Third place';
  var out='';
  if(S.ko)S.ko.forEach(function(r){r.t.forEach(function(t){if((t.a===i||t.b===i)&&t.w!==i)out=r.r==='Semi-finals'&&S.third!=null?'Fourth place':'Lost in the '+r.r.toLowerCase()})});
  if(out)return out;
  if(S.g)for(var k=0;k<S.g.length;k++){var p=S.g[k].o.indexOf(i);if(p>=0){if(c.type==='league')return ord(p+1);if(c.type==='twodiv')return ord(p+1)+(k?' in Division 2':' in Division 1')+(S.up&&S.up.indexOf(i)>=0?' (promoted)':S.down&&S.down.indexOf(i)>=0?' (relegated)':'');return ord(p+1)+' in group '+esc(S.g[k].name)}}
  return '';
}
function cuStageMis(c,S){if(!S.g&&!S.ko)return c.res.m.map(function(x,i){return i});var L=[];(S.g||[]).forEach(function(g){L=L.concat(g.mi)});(S.ko||[]).forEach(function(r){r.t.forEach(function(t){L=L.concat(t.m)})});if(S.third!=null)L.push(S.third);return L.sort(function(a,b){return a-b})}
function cuPlayerStats(c,mis){
  var R=c.res,P={},K={};if(!R.pl)return null;
  R.pl.forEach(function(p,j){if(p.pos==='K'&&K[p.t]==null)K[p.t]=j});
  function get(pid){return P[pid]=P[pid]||{id:pid,p:0,td:0,fg:0,sf:0}}
  mis.forEach(function(i){var m=R.m[i];(m.s||[]).forEach(function(s){var pid=s[3];if(pid<0||!R.pl[pid])return;var x=get(pid);
    if(s[2]===3){x.fg++;x.p+=3}else if(s[2]===2){x.sf++;x.p+=2}else{x.td++;x.p+=s[2]===8?8:6;if(s[2]===7){var tm=s[0]?m.b:m.a;if(K[tm]!=null)get(K[tm]).p+=1}}})});
  return Object.keys(P).map(function(k){return P[k]});
}
function cuPN(c,pid){var p=c.res.pl&&c.res.pl[pid];if(!p)return '';return p.i>=0&&PO.p[p.i]&&PO.p[p.i].n===p.n?'<a href="#opl-'+p.i+'">'+esc(p.n)+'</a>':esc(p.n)}
function cuAwards(c,S,mis){
  var st=cuPlayerStats(c,mis);if(!st||!st.length)return '';
  var R=c.res,pts=st.slice().sort(function(a,b){return b.p-a.p||b.td-a.td}).slice(0,10),tds=st.filter(function(x){return x.td}).sort(function(a,b){return b.td-a.td||b.p-a.p});
  var val=function(x){var q=R.pl[x.id],t=q.t;return x.td*9+x.p*0.3+x.sf*4+(t===S.champ?20:t===S.runner?10:0)+(q.pos==='QB'?8:0)-(q.pos==='K'?15:0)};
  var mvp=st.slice().sort(function(a,b){return val(b)-val(a)})[0],mp=R.pl[mvp.id],word=c.type==='league'||c.type==='twodiv'?'season':c.type==='friendly'?'match':c.type==='series'?'series':'tournament';
  var h='<h2 id="cu-aw">Awards and top scorers</h2><ul><li><b>Player of the '+word+':</b> '+cuPN(c,mvp.id)+' ('+esc(mp.pos)+', '+cuT(c,mp.t)+'), '+lgPlural(mvp.td,'touchdown')+' and '+mvp.p+' points</li>';
  if(tds[0])h+='<li><b>Most touchdowns:</b> '+cuPN(c,tds[0].id)+' ('+cuT(c,R.pl[tds[0].id].t)+'), '+tds[0].td+'</li>';
  h+='</ul>';
  if(c.type!=='friendly')h+='<table class="wt"><tr><th>#</th><th>Player</th><th>Pos.</th><th>Team</th><th>TD</th><th>FG</th><th>Pts</th></tr>'+pts.map(function(x,k){var p=R.pl[x.id];return '<tr><td class="c">'+(k+1)+'</td><td class="l">'+cuPN(c,x.id)+'</td><td class="c">'+esc(p.pos)+'</td><td class="l">'+cuT(c,p.t)+'</td><td class="c">'+x.td+'</td><td class="c">'+x.fg+'</td><td class="c">'+x.p+'</td></tr>'}).join('')+'</table>';
  return h+'<p><small>Points include extra-point kicks and two-point conversions. Linked players have an IGAwiki article; the others are squad players invented for this competition.</small></p>';
}
function cuOddsHtml(c){
  var O=c.odds||CU_ODDS[c._b],h='<h2 id="cu-odds">Chances before the start</h2>';
  if(!O)return h+'<p>How likely was this result? IGAwiki can play the competition again many times from the same starting ratings and count how often each team won.</p><p id="cuoddsp"><button type="button" class="cu-btn cu-sec" data-cu="odds">Work out each team\u2019s chances</button></p>';
  var R=c.res,first=R.seasons?R.seasons[0]:R,hasKO=first.ko&&first.ko.length,two=c.type==='twodiv',grp=c.type==='groups',lg=c.type==='league'||two,pct=function(v){var x=100*v/O.n;return x>=99.95?'100':x<0.05?(v?'<0.1':'0'):x.toFixed(1)};
  var rows=c.teams.map(function(t,i){return i}).sort(function(a,b){return O.w[b]-O.w[a]||O.f[b]-O.f[a]||O.t[b]-O.t[a]||O.q[b]-O.q[a]});
  h+='<p>From '+O.n.toLocaleString('en-US')+' simulations of '+(R.seasons?'the first season':'the competition')+' with the same starting ratings. The '+(R.seasons?'first-season champions':'winners')+', '+cuT(c,first.champ)+', had a '+pct(O.w[first.champ]||0)+'% chance.</p>';
  h+='<table class="wt"><tr><th>Team</th><th>Rating</th>'+(grp?'<th>Knockout stage</th>':'')+(lg&&hasKO?'<th>Play-off</th>':'')+(hasKO&&c.teams.length>=4?'<th>Semi-final</th>':'')+(hasKO?'<th>Final</th>':'')+(lg?'<th>Top of table</th>':'')+(two?'<th>Relegated</th>':'')+'<th>'+(c.type==='friendly'||c.type==='series'?'Win':'Title')+'</th></tr>'+rows.map(function(i){return '<tr><td class="l">'+cuT(c,i)+'</td><td class="c">'+cuEff(c.teams[i])+'</td>'+(grp?'<td class="c">'+pct(O.q[i])+'%</td>':'')+(lg&&hasKO?'<td class="c">'+pct(O.q[i])+'%</td>':'')+(hasKO&&c.teams.length>=4?'<td class="c">'+pct(O.s[i])+'%</td>':'')+(hasKO?'<td class="c">'+pct(O.f[i])+'%</td>':'')+(lg?'<td class="c">'+pct(O.t[i])+'%</td>':'')+(two?'<td class="c">'+pct(O.d[i])+'%</td>':'')+'<td class="c"><b>'+pct(O.w[i])+'%</b></td></tr>'}).join('')+'</table>';
  return h;
}
function cuStageHtml(c,S,yr){
  var h='',ys=yr?' '+yr:'';
  if(c.type==='league'){var po=S.po||0;h+='<h2 id="cu-table">League table'+ys+'</h2>'+cuStd(c,S.g[0],function(t,i){return (po?i<po:i===0)?'adv':''})+(po?'<p><small>Green: qualified for the play-off.</small></p>':'')}
  if(c.type==='twodiv'){var po2=S.po||0;h+='<h2 id="cu-table">League tables'+ys+'</h2><div class="grid2">'+S.g.map(function(g,di){return '<div><h3>'+esc(g.name)+'</h3>'+cuStd(c,g,function(t,i){return di===0?(S.down&&S.down.indexOf(t)>=0?'rel':(po2?i<po2:i===0)?'adv':''):(S.up&&S.up.indexOf(t)>=0?'po':'')})+'</div>'}).join('')+'</div><p><small>Green: '+(po2?'qualified for the play-off':'champions')+'. Red: relegated. Blue: promoted.</small></p>'}
  if(c.type==='groups'){var bt={};(S.bt||[]).forEach(function(t){bt[t]=1});h+='<h2 id="cu-groups">Group stage</h2><div class="grid2">'+S.g.map(function(g){return '<div><h3>Group '+esc(g.name)+'</h3>'+cuStd(c,g,function(t,i){return i<S.adv?'adv':bt[t]?'third':''})+cuRes(c,g.mi)+'</div>'}).join('')+'</div>'+(S.bt&&S.bt.length?'<p><small>Green: qualified. Yellow: qualified as one of the best teams finishing '+ord(S.adv+1)+'.</small></p>':'')}
  if(S.ko&&S.ko.length){h+='<h2 id="cu-ko">'+(c.type==='league'||c.type==='twodiv'?'Play-off':'Knockout stage')+ys+'</h2>'+cuBracket(c,S);if(S.third!=null)h+='<h3>Third place play-off</h3>'+cuRes(c,[S.third])}
  var mis=cuStageMis(c,S);
  if(c.type==='series')h+='<h2 id="cu-games">Games</h2>'+cuMatchTable(c,mis,true);
  else if(c.type!=='friendly')h+='<h2 id="cu-matches">All matches'+ys+'</h2><details class="col"'+(mis.length<=16?' open':'')+'><summary>'+lgPlural(mis.length,'match','matches')+'</summary><div class="scroll">'+cuMatchTable(c,mis,true)+'</div></details>';
  return h;
}
function cuStats(c,mis){
  var M=c.res.m;if(mis.length<2)return '';
  var big=mis.slice().sort(function(a,b){return Math.abs(M[b].pa-M[b].pb)-Math.abs(M[a].pa-M[a].pb)})[0],hi=mis.slice().sort(function(a,b){return (M[b].pa+M[b].pb)-(M[a].pa+M[a].pb)})[0];
  var pf={},pa={};mis.forEach(function(i){var m=M[i];pf[m.a]=(pf[m.a]||0)+m.pa;pf[m.b]=(pf[m.b]||0)+m.pb;pa[m.a]=(pa[m.a]||0)+m.pb;pa[m.b]=(pa[m.b]||0)+m.pa});
  var best=Object.keys(pf).map(Number).sort(function(a,b){return pf[b]-pf[a]}).slice(0,5);
  var h='<h2 id="cu-stats">Statistics</h2><ul><li>Biggest winning margin: '+cuT(c,M[big].a)+' '+cuScore(M[big],cuLink(c,big))+' '+cuT(c,M[big].b)+' ('+fdate(M[big].d)+')</li><li>Highest-scoring match: '+cuT(c,M[hi].a)+' '+cuScore(M[hi],cuLink(c,hi))+' '+cuT(c,M[hi].b)+' ('+(M[hi].pa+M[hi].pb)+' points)</li><li>Overtime games: '+mis.filter(function(i){return M[i].ot}).length+'</li></ul>';
  if(c.teams.length>2)h+='<h3>Most points scored</h3><table class="wt"><tr><th>#</th><th>Team</th><th>PF</th><th>PA</th></tr>'+best.map(function(i,k){return '<tr><td class="c">'+(k+1)+'</td><td class="l">'+cuT(c,i)+'</td><td class="c">'+pf[i]+'</td><td class="c">'+pa[i]+'</td></tr>'}).join('')+'</table>';
  return h;
}
function cuNotice(c){
  if(/^#shared-/.test(c._b))return '<div class="notice">This is a <b>user-created competition</b> shared by link. It is not part of the official IGA record. <span class="nw"><a href="#iga-custom" data-cu="savecopy">Save to my competitions</a> \u00b7 <a href="'+cuHome(c)+'" data-cu="share">Share link</a> \u00b7 <a href="#iga-custom">My competitions</a></span></div><div id="cushare"></div>';
  if(c._pub)return '<div class="notice">This is a <b>published user-created competition</b>. It is not part of the official IGA record. <span class="nw"><a href="#iga-custom" data-cu="savecopy">Save a copy to my competitions</a> \u00b7 <a href="'+cuHome(c)+'" data-cu="share">Share link</a> \u00b7 <a href="#iga-custom">All competitions</a></span></div><div id="cushare"></div>';
  return '<div class="notice">This is a <b>user-created competition</b>, simulated and saved in this browser. It is not part of the official IGA record. <span class="nw"><a href="#cust-edit-'+c.id+'">Edit</a> \u00b7 <a href="'+cuHome(c)+'" data-cu="resim">Simulate again</a> \u00b7 <a href="'+cuHome(c)+'" data-cu="share">Share link</a> \u00b7 <a href="'+cuHome(c)+'" data-cu="exp">Export</a> \u00b7 <a href="#iga-custom" data-cu="del">Delete</a> \u00b7 <a href="#iga-custom">My competitions</a></span></div><div id="cushare"></div>';
}
function viewCu(c){
  var R=c.res,M=R.m,mi=M.map(function(x,i){return i}),tp=M.reduce(function(s,m){return s+m.pa+m.pb},0),att=M.reduce(function(s,m){return s+(+m.at||0)},0);
  var fin=R.ko&&R.ko.length?R.ko[R.ko.length-1].t[0]:null,dates=M.map(function(m){return m.d}).sort(),ns=R.seasons?R.seasons.length:0;
  var nats={};c.teams.forEach(function(t){nats[t.nat||t.n]=1});var nCl=c.teams.filter(function(t){return t.ci!=null}).length,nNa=c.teams.length-nCl,clubs=nCl>0,who=nCl&&nNa?lgPlural(nCl,'club')+' and '+lgPlural(nNa,'national team'):nCl?lgPlural(nCl,'club'):lgPlural(nNa,'national team');
  var h='<h1 class="t">'+esc(c.name)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  if(CU_MSG){h+='<div class="notice">'+CU_MSG+'</div>';CU_MSG=''}
  h+=cuNotice(c);
  var rows=[{h:'Tournament details'},['Format',esc(CU_TYPES[c.type])],c.host?['Host',T(c.host)]:null,['Dates',dates.length>1&&dates[0]!==dates[dates.length-1]?fdate(dates[0])+' \u2013<br>'+fdate(dates[dates.length-1]):fdate(dates[0])],ns?['Seasons',ns+' ('+R.seasons[0].y+'\u2013'+R.seasons[ns-1].y+')']:null,['Teams',who+(Object.keys(nats).length>1&&nCl?' from '+Object.keys(nats).length+' countries':'')],['Ratings','End of '+(+c.year)+(c.teams.some(function(t){return t.adj})?', with changes':'')]];
  if(c.type==='friendly'){var g0=M[0];rows.push(['Venue',esc(g0.v)+(g0.c?', '+esc(g0.c):'')],['Result',cuT(c,g0.a)+' '+cuScore(g0,cuLink(c,0))+' '+cuT(c,g0.b)])}
  else{rows.push({h:ns?'Latest season ('+R.seasons[ns-1].y+')':'Final positions'},['Champions',R.champ!=null?cuT(c,R.champ):'Series drawn']);if(R.runner!=null)rows.push(['Runners-up',cuT(c,R.runner)]);if(R.thirdPl!=null)rows.push(['Third place',cuT(c,R.thirdPl)])}
  rows.push({h:'Tournament statistics'},['Matches played',M.length],['Points scored',tp+' ('+(tp/M.length).toFixed(1)+' per match)'],['Attendance',att.toLocaleString('en-US')+' ('+Math.round(att/M.length).toLocaleString('en-US')+' per match)']);
  var st=cuPlayerStats(c,mi);if(st&&st.length&&c.type!=='friendly'){var tsc=st.slice().sort(function(a,b){return b.p-a.p})[0];rows.push(['Top scorer',cuPN(c,tsc.id)+' ('+tsc.p+' points)'])}
  h+=box(esc(c.name),'<div class="mlogo">'+cuLogo(c,130)+'</div>',rows);
  var lead='The <b>'+esc(c.name)+'</b> '+(ns?'is':'was')+' a';
  if(c.type==='friendly'){var g1=M[0],w1=g1.pa>g1.pb?g1.a:g1.b;lead+=' friendly match between '+cuT(c,g1.a)+' and '+cuT(c,g1.b)+', played on '+fdate(g1.d)+' at '+esc(g1.v)+(g1.c?' in '+esc(g1.c):'')+'. '+cuT(c,w1)+' won '+sc(Math.max(g1.pa,g1.pb),Math.min(g1.pa,g1.pb),g1.ot)+'.'}
  else if(c.type==='series')lead+=' friendly series between '+cuT(c,0)+' and '+cuT(c,1)+', played over '+lgPlural(M.length,'game')+' from '+fdate(dates[0])+'. '+(R.champ!=null?cuT(c,R.champ)+' won the series '+Math.max(R.w[0],R.w[1])+'\u2013'+Math.min(R.w[0],R.w[1])+(R.agg?' on aggregate points ('+Math.max(R.pf[0],R.pf[1])+'\u2013'+Math.min(R.pf[0],R.pf[1])+')':'')+'.':'The series was drawn, with both sides level on games and points.');
  else if(ns){var cnt={};R.seasons.forEach(function(s){cnt[s.champ]=(cnt[s.champ]||0)+1});var most=Object.keys(cnt).map(Number).sort(function(a,b){return cnt[b]-cnt[a]})[0];lead+=(c.type==='twodiv'?' two-division league':' league')+' of '+who+', simulated over '+ns+' seasons from '+R.seasons[0].y+' to '+R.seasons[ns-1].y+'. '+cuT(c,R.champ)+' won the latest title; '+(cnt[most]>1?cuT(c,most)+' have won the most, with '+cnt[most]+'.':'every season had a different champion.')}
  else{lead+=' '+(c.type==='league'||c.type==='twodiv'?'league':'tournament')+' contested by '+who+(c.host?', hosted by '+T(c.host):'')+'. '+cuT(c,R.champ)+' won the title'+(fin?', beating '+cuT(c,R.runner)+' '+(function(){var x=cuTieScore(c,fin);return sc(Math.max(x.s[0],x.s[1]),Math.min(x.s[0],x.s[1]),x.ot)})()+' in the final':' with the best record, ahead of '+cuT(c,R.runner))+'.'}
  h+='<p>'+lead+'</p>';
  if(c.type!=='friendly'&&!ns){var srt0=c.teams.map(function(t,i){return i}).sort(function(a,b){return cuEff(c.teams[b])-cuEff(c.teams[a])}),fav=srt0[0];if(R.champ!=null)h+='<p>'+(fav===R.champ?'The winners went in as the highest-rated team.':cuT(c,fav)+' went in as the highest-rated team; the winners were seeded '+ord(1+srt0.indexOf(R.champ))+' of '+c.teams.length+'.')+'</p>'}
  h+='<h2 id="cu-format">Format</h2><p>'+cuFormat(c)+' Every game was simulated with the IGA rating model'+((c.opts||{}).mercy!==false?', with the mercy rule in force':'')+'; tied games went to overtime.</p>';
  if(c.type!=='friendly'){
    var srt=c.teams.map(function(t,i){return i}).sort(function(a,b){return cuEff(c.teams[b])-cuEff(c.teams[a])}),anyAdj=c.teams.some(function(t){return t.adj});
    h+='<h2 id="cu-teams">Teams</h2><table class="wt"><tr><th>Seed</th><th>'+(clubs?'Club':'Team')+'</th>'+(clubs?'<th>Country</th>':'<th>Confederation</th>')+'<th>Rating</th>'+(anyAdj?'<th>Change</th>':'')+'<th>'+(ns?'Titles':'Finish')+'</th></tr>'+srt.map(function(i,k){var t=c.teams[i],N=TEAM[t.nat||t.n];return '<tr><td class="c">'+(k+1)+'</td><td class="l">'+cuT(c,i)+'</td><td class="l">'+(clubs?(N?T(N.name):esc(t.nat||'')):(N&&N.cur?C(N.cur):''))+'</td><td class="c">'+cuEff(t)+'</td>'+(anyAdj?'<td class="c">'+(t.adj?(t.adj>0?'+':'')+t.adj:'')+'</td>':'')+'<td class="l">'+(ns?(R.seasons.filter(function(s){return s.champ===i}).length||''):cuFinish(c,i))+'</td></tr>'}).join('')+'</table>';
  }
  h+=cuOddsHtml(c);
  if(ns){
    h+='<h2 id="cu-seasons">Seasons</h2><table class="wt"><tr><th>Season</th><th>Champions</th><th>Runners-up</th>'+(c.type==='twodiv'?'<th>Promoted</th><th>Relegated</th>':'')+'</tr>'+R.seasons.map(function(s,k){return '<tr><td class="c"><a href="'+cuLink(c,'y'+k)+'">'+s.y+'</a></td><td class="l">'+cuT(c,s.champ)+'</td><td class="l">'+cuT(c,s.runner)+'</td>'+(c.type==='twodiv'?'<td class="l">'+(s.up||[]).map(function(t){return cuT(c,t)}).join(', ')+'</td><td class="l">'+(s.down||[]).map(function(t){return cuT(c,t)}).join(', ')+'</td>':'')+'</tr>'}).join('')+'</table>';
    var L=R.seasons[ns-1],lm=cuStageMis(c,L);
    h+='<p>The sections below cover the latest season, '+L.y+'. Each season has its own page, linked in the table.</p>'+cuStageHtml(c,L,L.y)+cuAwards(c,L,lm)+cuStats(c,lm);
  } else h+=cuStageHtml(c,R,null)+cuAwards(c,R,mi)+(c.type==='friendly'?'<h2 id="cu-match">Match</h2>'+cuMatchTable(c,[0],false)+cuScoring(c,0):cuStats(c,mi));
  return h+'<p>'+(c._pub||/^#shared/.test(c._b)?'':'<a href="#iga-custom">My competitions</a> \u00b7 ')+'<a href="#iga-custom-new">Create a competition</a></p>'+footer();
}
function viewCuSeason(c,k){
  var R=c.res,S=R.seasons&&R.seasons[k];if(!S)return '<h1 class="t">No article</h1><p>There is no such season. <a href="'+cuHome(c)+'">'+esc(c.name)+'</a></p>';
  var h='<h1 class="t">'+S.y+' '+esc(c.name)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+='<div class="notice">Season '+(k+1)+' of '+R.seasons.length+' of the user-created competition <a href="'+cuHome(c)+'">'+esc(c.name)+'</a>. It is not part of the official IGA record.</div>';
  h+='<div class="estrip"><b>Seasons:</b>'+R.seasons.map(function(s,j){return j===k?'<span class="on">'+s.y+'</span>':'<a href="'+cuLink(c,'y'+j)+'">'+s.y+'</a>'}).join('')+'</div>';
  var mis=cuStageMis(c,S);
  h+='<p>The <b>'+S.y+' '+esc(c.name)+'</b> season was won by '+cuT(c,S.champ)+(S.ko&&S.ko.length?', who beat '+cuT(c,S.runner)+' in the play-off final':', ahead of '+cuT(c,S.runner))+'.'+(S.up&&S.up.length?' '+S.up.map(function(t){return cuT(c,t)}).join(' and ')+' were promoted, and '+S.down.map(function(t){return cuT(c,t)}).join(' and ')+' were relegated.':'')+'</p>';
  h+=cuStageHtml(c,S,null)+cuAwards(c,S,mis)+cuStats(c,mis);
  var pv=k>0?'<a href="'+cuLink(c,'y'+(k-1))+'">\u2190 '+R.seasons[k-1].y+' season</a>':'<span></span>',nx=k<R.seasons.length-1?'<a href="'+cuLink(c,'y'+(k+1))+'">'+R.seasons[k+1].y+' season \u2192</a>':'<span></span>';
  return h+'<div class="pager">'+pv+nx+'</div>'+footer();
}
function cuScoring(c,n){
  var g=c.res.m[n];if(!g.s||!g.s.length)return '';
  var Q=['First quarter','Second quarter','Third quarter','Fourth quarter','Overtime'],h='<h2 id="cu-sum">Scoring summary</h2>',sa=0,sb=0;
  for(var q=0;q<5;q++){var L=g.s.filter(function(s){return s[1]===q});if(!L.length)continue;
    h+='<h3>'+Q[q]+'</h3><ul>'+L.map(function(s){var nm=cuPN(c,s[3]),what=s[2]===3?nm+' field goal':s[2]===2?'Safety ('+nm+')':nm+' touchdown'+(s[2]===7?' (kick good)':s[2]===8?' (two-point conversion)':q===4?'':' (conversion failed)');if(s[0])sb+=s[2];else sa+=s[2];return '<li>'+cuT(c,s[0]?g.b:g.a)+' \u2013 '+what+' <span class="cu-r">'+sa+'\u2013'+sb+'</span></li>'}).join('')+'</ul>'}
  return h;
}
function viewCuMatch(c,n){
  var g=c.res.m[n];if(!g)return '<h1 class="t">No article</h1><p>There is no such match. <a href="'+cuHome(c)+'">'+esc(c.name)+'</a></p>';
  var w=g.pa>g.pb,ql=g.qa.length;
  var h='<h1 class="t">'+esc(cuTN(c,g.a))+' v '+esc(cuTN(c,g.b))+' ('+esc(c.name)+')</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  h+='<div class="notice">A match from a <b>user-created competition</b>, <a href="'+cuHome(c)+'">'+esc(c.name)+'</a>. It is not part of the official IGA record.</div>';
  h+=box(esc(cuTN(c,g.a))+' v '+esc(cuTN(c,g.b)),'<div class="mlogo">'+cuLogo(c,90)+'</div>',[['Competition','<a href="'+cuHome(c)+'">'+esc(c.name)+'</a>'],['Round',esc(g.st||'')],['Date',fdate(g.d)],['Venue',esc(g.v||'')+(g.c?', '+esc(g.c):'')],['Attendance',(+g.at||0).toLocaleString('en-US')],['Result',cuScore(g)]]);
  var stg=String(g.st||'match');stg=/^Group (\w)$/.test(stg)?'group stage (group '+stg.slice(6)+')':stg.replace(/^Round (\d+)/,'round $1').replace(/^Game/,'game').replace(/^(Final|Semi-finals|Quarter-finals|Round of|Third place)/,function(x){return x.toLowerCase()});
  h+='<p>'+cuT(c,w?g.a:g.b)+' beat '+cuT(c,w?g.b:g.a)+' '+sc(Math.max(g.pa,g.pb),Math.min(g.pa,g.pb),g.ot)+' in the '+esc(stg)+' of the '+esc(c.name)+', played on '+fdate(g.d)+' at '+esc(g.v||'')+(g.c?' in '+esc(g.c):'')+'.'+(g.h===-1||g.h==null?' The game was played at a neutral venue.':' '+esc(cuTN(c,g.h))+' were the home side.')+'</p>';
  h+='<h2 id="cu-line">Scoring by quarter</h2><table class="wt"><tr><th>Team</th><th>1</th><th>2</th><th>3</th><th>4</th>'+(ql>4?'<th>OT</th>':'')+'<th>Total</th></tr>'+[[g.a,g.qa,g.pa],[g.b,g.qb,g.pb]].map(function(r){return '<tr><td class="l">'+cuT(c,r[0])+'</td>'+r[1].map(function(x){return '<td class="c">'+(+x||0)+'</td>'}).join('')+'<td class="c"><b>'+r[2]+'</b></td></tr>'}).join('')+'</table>';
  try{h+=figGame(cuTN(c,g.a),cuTN(c,g.b),g.qa,g.qb,g.ot)}catch(e){}
  h+=cuScoring(c,n);
  var A=c.teams[g.a],B=c.teams[g.b],rs=c.res.seasons,sk=-1;if(rs)rs.forEach(function(s,k){if(cuStageMis(c,s).indexOf(n)>=0)sk=k});
  var ra=sk>=0&&rs[sk].r?rs[sk].r[g.a]:cuEff(A),rb=sk>=0&&rs[sk].r?rs[sk].r[g.b]:cuEff(B);
  h+='<h2 id="cu-pre">Before the game</h2><p>'+esc(A.n)+' were rated '+ra+' and '+esc(B.n)+' '+rb+(g.h!=null&&g.h>=0?', with '+esc(cuTN(c,g.h))+' at home':'')+'. '+(Math.abs(ra-rb)<25?'The sides were closely matched.':esc((ra>rb?A:B).n)+' were the favourites'+(w===(ra>rb)?'.':', so the result was an upset.'))+'</p>';
  var L=c.res.m.length,pv=n>0?'<a href="'+cuLink(c,n-1)+'">\u2190 '+esc(cuTN(c,c.res.m[n-1].a))+' v '+esc(cuTN(c,c.res.m[n-1].b))+'</a>':'<span></span>',nx=n<L-1?'<a href="'+cuLink(c,n+1)+'">'+esc(cuTN(c,c.res.m[n+1].a))+' v '+esc(cuTN(c,c.res.m[n+1].b))+' \u2192</a>':'<span></span>';
  return h+'<div class="pager">'+pv+nx+'</div>'+footer();
}

/* ---- export / import and page actions ---- */
function cuDownload(name,obj){
  var b=new Blob([JSON.stringify(obj)],{type:'application/json'}),a=document.createElement('a');
  a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);
}
function cuSlug(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'competition'}
function cuImport(file){
  var rd=new FileReader();
  rd.onload=function(){
    var x;try{x=JSON.parse(rd.result)}catch(e){CU_MSG='That file is not a valid IGAwiki competition export.';route();return}
    var list=Array.isArray(x)?x:x&&Array.isArray(x.competitions)?x.competitions:[x],have={},n=0,bad=0,cur=cuAll();
    cur.forEach(function(c){have[c.id]=1});
    list.forEach(function(c){if(!cuValid(c)){bad++;return}if(have[c.id])c.id=cuNewId();have[c.id]=1;c.name=c.name.slice(0,80);cur.unshift(cuNorm(c));n++});
    if(n&&cuStore(cur))CU_MSG='Imported '+n+' competition'+(n===1?'':'s')+'.'+(bad?' '+bad+' could not be read.':'');
    else if(!n)CU_MSG='No competitions could be read from that file.';
    route();
  };
  rd.readAsText(file);
}
function cuCurrent(){var h=location.hash.slice(1),m;
  if(m=h.match(/^cust-([a-z0-9]+)/))return cuGet(m[1]);
  if(m=h.match(/^pub-([a-z0-9]+)/))return CU_PUB.c[m[1]]||null;
  if(m=h.match(/^shared-([A-Za-z0-9_-]+)/))return CU_SH[m[1]]||null;
  return null}
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('[data-cu]');if(!a||a.closest('#cuf'))return;
  var act=a.dataset.cu,id=a.dataset.id,c=id?cuGet(id):cuCurrent();
  if(act==='exp'){e.preventDefault();if(c)cuDownload('igawiki-'+cuSlug(c.name)+'.json',{igawiki:'competition',v:2,competitions:[cuClean(c)]})}
  else if(act==='expall'){e.preventDefault();cuDownload('igawiki-competitions.json',{igawiki:'competition',v:2,competitions:cuAll().map(cuClean)})}
  else if(act==='del'){e.preventDefault();if(!c)return;CU_UNDO=c;cuStore(cuAll().filter(function(x){return x.id!==c.id}));if(location.hash==='#iga-custom')route();else location.hash='iga-custom'}
  else if(act==='undo'){e.preventDefault();if(CU_UNDO){cuPut(CU_UNDO);CU_UNDO=null}route()}
  else if(act==='resim'){e.preventDefault();if(!c)return;c.seed=Math.floor(Math.random()*4294967296);delete c.odds;delete CU_ODDS[c._b];cuPrepare(c).then(function(c){cuSim(c);cuPut(c);route()})}
  else if(act==='share'){e.preventDefault();if(c)cuShareBox(c)}
  else if(act==='copy'){e.preventDefault();var inp=$('#cushare input');if(inp){inp.select();var ok=function(){a.textContent='Copied'},old=function(){try{if(document.execCommand('copy'))ok()}catch(x){}};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(inp.value).then(ok,old);else old()}}
  else if(act==='savecopy'){e.preventDefault();if(!c)return;var x=JSON.parse(JSON.stringify(cuClean(c)));x.id=cuNewId();x.made=new Date().toISOString();if(cuPut(x)){CU_MSG='Saved \u201c'+esc(x.name)+'\u201d to your competitions.';location.hash='cust-'+x.id}else route()}
  else if(act==='odds'){e.preventDefault();if(!c)return;var p=$('#cuoddsp'),key=c._b;a.disabled=true;
    cuOddsRun(c,function(O){CU_ODDS[key]=O;if(/^#cust-/.test(key)){var cc=cuGet(c.id);if(cc){cc.odds=O;cuPut(cc)}}if(location.hash.indexOf(key.slice(0,-1))===0)route()},function(k,N){if(p)p.textContent='Simulating\u2026 '+Math.round(100*k/N)+'%'})}
});
document.addEventListener('change',function(e){if(e.target&&e.target.id==='cuimp'&&e.target.files&&e.target.files[0])cuImport(e.target.files[0])});

/* ---- routing hooks (called from js/app.js) ---- */
function cuSub(c,sub){if(!sub)return viewCu(c);if(sub[0]==='y')return viewCuSeason(c,+sub.slice(1));return viewCuMatch(c,+sub)}
function cuLoading(t){return '<h1 class="t">'+esc(t)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p><p>Loading\u2026</p>'}
function cuRoute(hsh){
  var m;
  if(hsh!=='iga-custom'&&CU_UNDO)CU_UNDO=null;
  if(hsh==='iga-custom')return viewCuList();
  if(hsh==='iga-custom-new')return viewCuNew(null);
  if(m=hsh.match(/^cust-edit-([a-z0-9]+)$/))return viewCuNew(m[1]);
  if(m=hsh.match(/^cust-([a-z0-9]+)(?:-(y?\d+))?$/)){var c=cuGet(m[1]);if(!c)return '<h1 class="t">No article</h1><p>This competition is not saved in this browser. Competitions are stored per browser; to open one from elsewhere, use its share link or import its file on <a href="#iga-custom">My competitions</a>.</p>';return cuSub(c,m[2])}
  if(m=hsh.match(/^pub-([a-z0-9]+)(?:-(y?\d+))?$/)){var p=cuPubGet(m[1]);if(p===false)return '<h1 class="t">No article</h1><p>There is no published competition with this name. See <a href="#iga-custom">My competitions</a>.</p>';if(!p)return cuLoading('Published competition');return cuSub(p,m[2])}
  if(m=hsh.match(/^shared-([A-Za-z0-9_-]{8,})(?:~(y?\d+))?$/)){var code=m[1],s=CU_SH[code];
    if(s===false)return '<h1 class="t">No article</h1><p>This share link is damaged or incomplete. Ask for it again, or for an exported file. See <a href="#iga-custom">My competitions</a>.</p>';
    if(!s){if(s!==null){CU_SH[code]=null;cuDecode(code).then(function(sp){var c=cuFromSpec(sp,'shared');if(c)c._b='#shared-'+code+'~';CU_SH[code]=c||false;cuReroute(/^shared-/)}).catch(function(){CU_SH[code]=false;cuReroute(/^shared-/)})}return cuLoading('Shared competition')}
    return cuSub(s,m[2])}
  return '';
}
function cuBind(hsh){if(hsh==='iga-custom-new'||/^cust-edit-/.test(hsh))cuBindForm()}
