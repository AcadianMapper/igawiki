var LASTY=2046,DATA=null,FLAGS=null,TEAM={},BYSLUG={},RANK={},fcache={};
var $=function(s){return document.querySelector(s)};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function flagImg(code){
  if(!code||!FLAGS[code])return '<span class="fl"></span>';
  if(!fcache[code])fcache[code]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(FLAGS[code]);
  return '<img class="fl" alt="" src="'+fcache[code]+'">';
}
function T(name){var t=TEAM[name];return t?'<a href="#'+t.slug+'">'+flagImg(t.flag)+esc(name)+'</a>':esc(name)}
function TL(name){var t=TEAM[name];return t?'<a href="#'+t.slug+'">'+esc(name)+'</a>':esc(name)}
function C(c){return '<a href="#conf-'+c+'">'+esc(c==='NONE'?'Unassigned':c)+'</a>'}
function cname(c){return c==='NONE'?'Unassigned federations':DATA.confeds[c].name}
function ccol(c){return DATA.confeds[c].color}
function poW(c){return DATA.poWinners.filter(function(w){return w[0]===c}).map(function(w){return w[1]})}
function directQ(c){var p=poW(c);return DATA.qual[c].qualified.filter(function(t){return p.indexOf(t)<0})}
function allQ(c){return directQ(c).concat(poW(c))}
function fdate(s){var d=new Date(s+'T12:00:00Z');return d.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'})}
function sc(a,b,ot){return a+'–'+b+(ot?' (OT)':'')}
function ord(n){var s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])}
function members(c){return DATA.teams.filter(function(t){return c==='UAFA'?(t.confed==='UAFA'&&!isNew(t)):t.cur===c&&!t.gone})}
function nowTeams(){return DATA.teams.filter(function(t){return !t.gone&&t.confed!=='NONE'})}
function oldTeams(){return DATA.teams.filter(function(t){return !t.born})}
function isNew(t){return /unassigned/.test(t.note||'')}
function hmembers(c){return DATA.teams.filter(function(t){return t.confed===c&&!isNew(t)&&!t.born})}
function box(title,img,rows){
  var h='<div class="infobox"><div class="cap">'+title+'</div>';
  if(img)h+='<div class="img">'+img+'</div>';
  h+='<table>';
  rows.forEach(function(r){if(r==null)return;if(r.h)h+='</table><div class="hd">'+r.h+'</div><table>';else h+='<tr><th>'+r[0]+'</th><td>'+r[1]+'</td></tr>'});
  return h+'</table></div>';
}
function toc(items){
  if(items.length<3)return '';
  return '<div class="toc"><b>Contents</b><ol>'+items.map(function(i){return '<li><a href="#'+location.hash.slice(1)+'" data-sc="'+i[0]+'">'+esc(i[1])+'</a></li>'}).join('')+'</ol></div>';
}
function standings(g,opts){
  opts=opts||{};
  var h='<table class="wt std"><tr><th>Pos</th><th>Team</th><th>W</th><th>L</th><th>PF</th><th>PA</th><th>PD</th></tr>';
  g.order.forEach(function(t,i){
    var s=g.S[t],pd=s.PF-s.PA,cls='';
    if(opts.adv&&opts.adv(t,i))cls=opts.adv(t,i);
    h+='<tr class="'+cls+'"><td class="c">'+(i+1)+'</td><td class="l">'+T(t)+'</td><td class="c">'+s.W+'</td><td class="c">'+s.L+'</td><td class="c">'+s.PF+'</td><td class="c">'+s.PA+'</td><td class="c">'+(pd>0?'+':'')+pd+'</td></tr>';
  });
  return h+'</table>';
}
function results(res,pre){
  return '<table class="wt res">'+res.map(function(r,i){var w=r[2]>r[3],sx=sc(r[2],r[3],r[4]);if(pre)sx='<a href="#gm-'+pre.key+'-'+(pre.off+i)+'">'+sx+'</a>';return '<tr><td class="r"'+(w?' style="font-weight:700"':'')+'>'+T(r[0])+'</td><td class="c">'+sx+'</td><td class="l"'+(w?'':' style="font-weight:700"')+'>'+T(r[1])+'</td></tr>'}).join('')+'</table>';
}
function matchTable(gs,withStage){
  var h='<div class="scroll clr"><table class="wt full"><tr><th>Date</th>'+(withStage?'<th>Round</th>':'')+'<th>Team 1</th><th>Score</th><th>Team 2</th><th>Quarters</th><th>Venue</th><th>Attendance</th></tr>';
  gs.forEach(function(g){var w=g.pa>g.pb,q=g.qa.map(function(x,i){return x+'\u2013'+g.qb[i]}).join(' \u00b7 ');
    h+='<tr><td class="nw">'+fdate(g.date).replace(/, 2030/,'')+'</td>'+(withStage?'<td class="nw">'+esc(g.stage==='Group'?'Group '+g.group:g.stage)+'</td>':'')+'<td class="r"'+(w?' style="font-weight:700"':'')+'>'+T(g.a)+'</td><td class="c nw"><a href="#match-'+g.i+'">'+sc(g.pa,g.pb,g.ot)+'</a></td><td class="l"'+(w?'':' style="font-weight:700"')+'>'+T(g.b)+'</td><td class="c qs">'+q+'</td><td>'+esc(g.venue)+'<br><small>'+esc(g.city)+'</small></td><td class="r">'+g.att.toLocaleString('en-US')+'</td></tr>';
  });
  return h+'</table></div>';
}
function bracket(ko,third,pre){
  var bi=0,h='<div class="bk">';
  function mk(g){
    var wa=g[2]>g[3],gh=pre?'#gm-'+pre.key+'-'+(pre.off+bi):null,sa=function(x){return gh?'<a href="'+gh+'" title="Match details">'+x+'</a>':x};bi++;
    return '<div class="m"><div class="'+(wa?'w':'l')+'"><span>'+T(g[0])+'</span><b>'+sa(g[2]+(g[4]&&wa?' OT':''))+'</b></div><div class="'+(wa?'l':'w')+'"><span>'+T(g[1])+'</span><b>'+sa(g[3]+(g[4]&&!wa?' OT':''))+'</b></div></div>';
  }
  ko.forEach(function(r,k){
    var nx=ko[k+1],pair=nx&&r.games.length>1&&r.games.length===2*nx.games.length;
    h+='<div class="rd'+(pair?' hc':'')+(nx?'':' last')+'"><h5>'+esc(r.round)+'</h5><div class="mm">';
    if(pair){for(var i=0;i<r.games.length;i+=2)h+='<div class="pr">'+mk(r.games[i])+mk(r.games[i+1])+'</div>'}
    else r.games.forEach(function(g){h+='<div class="sg">'+mk(g)+'</div>'});
    h+='</div></div>';
  });
  return h+'</div>';
}
function groupBlock(g,adv){return '<div><h3>'+(g.teams.length===4&&DATA.groups.some(function(x){return x===g})?'<a href="#wcgroup-'+g.name+'">Group '+g.name+'</a>':'Group '+g.name)+'</h3>'+standings(g,{adv:adv})+results(g.res)+'</div>'}
function statRows(list,cols){
  return '<table class="wt"><tr><th>#</th><th>Player</th><th>Team</th>'+cols.map(function(c){return '<th>'+c[0]+'</th>'}).join('')+'</tr>'+list.map(function(p,i){return '<tr><td class="c">'+(i+1)+'</td><td class="l">'+esc(p.name)+' <span style="color:var(--muted)">('+p.pos+')</span></td><td class="l">'+T(p.team)+'</td>'+cols.map(function(c){return '<td class="c">'+p[c[1]]+'</td>'}).join('')+'</tr>'}).join('')+'</table>';
}
function footer(){return '<footer><p>This page was last edited on '+(typeof CHANGES!=='undefined'?fdate(typeof rcShiftD!=='undefined'?rcShiftD(CHANGES[0][0]):CHANGES[0][0]):'')+'.</p><p>IGAwiki is a fictional encyclopedia. The International Gridiron Association, its members, ratings, tournaments, players, venues and attendances are invented, and every result comes from a simulation. Flags are real national flags used for identification.</p><ul><li><a href="#iga">About the IGA</a></li><li><a href="#iga-changes">Recent changes</a></li><li><a href="#iga-updates">IGAwiki updates</a></li><li><a href="#iga-random">Random article</a></li></ul></footer>'}

