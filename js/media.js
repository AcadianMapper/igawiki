/* ---------------- pictures, logos and charts ----------------
   All artwork is original SVG drawn here. Logos fill empty infobox image slots
   (box() is wrapped), and figures are placed into pages after they render
   (chrome() is wrapped), so the page views themselves stay unchanged. */
var MEDIA={n:0};
function mid(){return 'mx'+(++MEDIA.n)}
function mcol(c){return c==='UGOA'?'#4d4d4d':ccol(c)}
function hashN(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)}
var SANS="font-family:'Liberation Sans',Arial,Helvetica,sans-serif";
function svgOpen(w,h,label,style){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(label)+'" style="'+SANS+';'+(style||'')+'">'}
function txt(x,y,s,o){o=o||{};return '<text x="'+x+'" y="'+y+'"'+(o.a?' text-anchor="'+o.a+'"':'')+' font-size="'+(o.s||12)+'"'+(o.w?' font-weight="'+o.w+'"':'')+' fill="'+(o.f||'currentColor')+'"'+(o.ls?' letter-spacing="'+o.ls+'"':'')+(o.extra||'')+'>'+esc(s)+'</text>'}

/* ---------- drawing parts ---------- */
function mBall(cx,cy,s,rot,fill,lace){
  return '<g transform="translate('+cx+' '+cy+') rotate('+rot+') scale('+s+')"><path d="M-40 0Q0-27 40 0Q0 27-40 0Z" fill="'+fill+'"/><path d="M-30-6.5Q-27 0-30 6.5M30-6.5Q27 0 30 6.5" stroke="'+lace+'" stroke-width="2.4" fill="none"/><path d="M-12 0H12M-8-3.5v7M-3-3.5v7M2-3.5v7M7-3.5v7" stroke="'+lace+'" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>';
}
function trophyPath(){return 'M72 44H128Q129 92 106 101V118Q106 122 114 124H118V132H82V124H86Q94 122 94 118V101Q71 92 72 44Z'}
function trophyHandles(){return 'M73 52Q54 52 56 68Q58 82 78 86M127 52Q146 52 144 68Q142 82 122 86'}
function flagCols(code){
  var s=FLAGS[code]||'',m,seen={},out=[],re=/fill(?:=|:)\s*"?(#[0-9a-fA-F]{3,6})/g;
  while((m=re.exec(s))){var c=m[1].toLowerCase();if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];if(!seen[c]){seen[c]=1;out.push(c)}}
  var col=out.filter(function(c){var r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16);return r+g+b<690});
  if(!col.length)col=['#1f3f77'];
  return col.slice(0,3);
}

/* ---------- logos ---------- */
function logoIGA(w){
  var id=mid(),R=86;
  var s=svgOpen(200,200,'Emblem of the International Gridiron Association','width:'+(w||150)+'px;height:auto');
  s+='<defs><path id="'+id+'t" d="M45 145A71 71 0 1 1 155 145"/></defs>';
  s+='<circle cx="100" cy="100" r="'+R+'" fill="#0b2e59"/><circle cx="100" cy="100" r="66" fill="#fff"/><circle cx="100" cy="100" r="'+(R-3)+'" fill="none" stroke="#c9a227" stroke-width="1.5"/>';
  s+='<text font-size="11.5" font-weight="700" fill="#fff" letter-spacing="1.2" dominant-baseline="middle"><textPath href="#'+id+'t" startOffset="50%" text-anchor="middle">INTERNATIONAL GRIDIRON ASSOCIATION</textPath></text>';
  s+='<g fill="none" stroke="#0b2e59" stroke-width="1.6" opacity=".55"><circle cx="100" cy="100" r="54"/><ellipse cx="100" cy="100" rx="27" ry="54"/><path d="M100 46V154M46 100H154M54 73H146M54 127H146"/></g>';
  s+=mBall(100,100,1.18,-32,'#8a4b20','#fff');
  s+='<g fill="#c9a227">'+[-1,0,1].map(function(k){var a=(90+k*14)*Math.PI/180,x=100+76*Math.cos(a),y=100+76*Math.sin(a);return '<path transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') scale(.55)" d="M0-9 2.6-2.8 9.5-2.8 4-1.2 6 6.5 0 2.3-6 6.5-4-1.2-9.5-2.8-2.6-2.8Z"/>'}).join('')+'</g>';
  return s+'</svg>';
}
var LSHAPE={
  shield:'M100 8L180 30V100Q180 160 100 194Q20 160 20 100V30Z',
  hex:'M100 6L186 54V146L100 194L14 146V54Z',
  oct:'M66 12H134L188 66V134L134 188H66L12 134V66Z'
};
var LDEF={
  NAGC:{sh:'shield',m:'star'},SAGC:{sh:'circle',m:'sun'},AGU:{sh:'shield',m:'waves'},EEGC:{sh:'hex',m:'chev',ink:'#3a2f00'},
  CONMENA:{sh:'oct',m:'star8'},UGOA:{sh:'circle',m:'dots'},EAGU:{sh:'shield',m:'peaks'},PAGF:{sh:'circle',m:'arcs'},MGC:{sh:'circle',m:'cross'},UAFA:{sh:'circle',m:'ring'}
};
function star5(cx,cy,r,fill){var p=[];for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.42:r;p.push((cx+rr*Math.cos(a)).toFixed(1)+' '+(cy+rr*Math.sin(a)).toFixed(1))}return '<path d="M'+p.join('L')+'Z" fill="'+fill+'"/>'}
function logoConf(c,w){
  var d=LDEF[c]||{sh:'circle',m:'ring'},col=c==='UGOA'?'#3b3b3b':ccol(c),ink=d.ink||'#fff',s=svgOpen(200,200,'Emblem of the '+cname(c),'width:'+(w||130)+'px;height:auto'),m='';
  if(d.sh==='circle')s+='<circle cx="100" cy="100" r="92" fill="'+col+'"/><circle cx="100" cy="100" r="84" fill="none" stroke="'+ink+'" stroke-width="2"/>';
  else s+='<path d="'+LSHAPE[d.sh]+'" fill="'+col+'"/><path d="'+LSHAPE[d.sh]+'" fill="none" stroke="'+ink+'" stroke-width="2" transform="translate(100 100) scale(.9) translate(-100 -100)"/>';
  if(d.m==='star')m=star5(100,46,15,ink);
  else if(d.m==='sun'){for(var i=0;i<12;i++){var a=i*Math.PI/6;m+='<path d="M'+(100+60*Math.cos(a)).toFixed(1)+' '+(92+60*Math.sin(a)).toFixed(1)+'L'+(100+72*Math.cos(a)).toFixed(1)+' '+(92+72*Math.sin(a)).toFixed(1)+'" stroke="'+ink+'" stroke-width="3" stroke-linecap="round"/>'}}
  else if(d.m==='waves')m='<path d="M52 48q12-8 24 0t24 0 24 0 24 0M60 60q10-7 20 0t20 0 20 0 20 0" fill="none" stroke="'+ink+'" stroke-width="3"/>';
  else if(d.m==='chev')m='<path d="M72 54L100 36 128 54M72 68L100 50 128 68" fill="none" stroke="'+ink+'" stroke-width="5"/>';
  else if(d.m==='star8'){var p=[];for(var k=0;k<16;k++){var b=-Math.PI/2+k*Math.PI/8,r=k%2?9:19;p.push((100+r*Math.cos(b)).toFixed(1)+' '+(48+r*Math.sin(b)).toFixed(1))}m='<path d="M'+p.join('L')+'Z" fill="none" stroke="'+ink+'" stroke-width="2.5"/>'}
  else if(d.m==='dots'){for(var j=0;j<14;j++){var e=j*Math.PI/7;m+='<circle cx="'+(100+70*Math.cos(e)).toFixed(1)+'" cy="'+(100+70*Math.sin(e)).toFixed(1)+'" r="3.4" fill="'+ink+'"/>'}}
  else if(d.m==='peaks')m='<path d="M60 66L82 38 94 52 108 30 140 66Z" fill="'+ink+'"/><path d="M101 40L108 30 115 40 110 37 106 41Z" fill="'+col+'"/>';
  else if(d.m==='arcs')m='<path d="M62 66A38 38 0 0 1 138 66" fill="none" stroke="'+ink+'" stroke-width="4"/><path d="M76 66A24 24 0 0 1 124 66" fill="none" stroke="'+ink+'" stroke-width="4"/><circle cx="100" cy="66" r="8" fill="'+ink+'"/>';
  else if(d.m==='cross')m=star5(100,30,8,ink)+star5(78,50,7,ink)+star5(122,48,7,ink)+star5(100,68,6,ink)+star5(112,58,3.5,ink);
  else m='<circle cx="100" cy="100" r="70" fill="none" stroke="'+ink+'" stroke-width="1.5" stroke-dasharray="2 5"/>';
  s+=m+mBall(100,98,.85,-28,ink,col);
  var fs=c.length>5?22:c.length>4?28:34;
  s+=txt(100,d.sh==='shield'?156:154,c,{a:'middle',s:fs,w:700,f:ink,ls:1});
  return s+'</svg>';
}
function logoTrophy(w,title){
  var id=mid(),s=svgOpen(200,200,title||'The IGA World Cup trophy','width:'+(w||120)+'px;height:auto');
  s+='<defs><linearGradient id="'+id+'" x1="0" x2="1"><stop offset="0" stop-color="#8a6a12"/><stop offset=".35" stop-color="#f4d774"/><stop offset=".55" stop-color="#d9b13b"/><stop offset="1" stop-color="#7a5a0c"/></linearGradient></defs>';
  s+='<path d="'+trophyHandles()+'" fill="none" stroke="url(#'+id+')" stroke-width="6"/>';
  s+='<path d="'+trophyPath()+'" fill="url(#'+id+')"/>';
  s+=mBall(100,36,.42,-30,'url(#'+id+')','#7a5a0c');
  s+='<rect x="76" y="132" width="48" height="20" rx="2" fill="#2b3a2e"/><rect x="76" y="138" width="48" height="3" fill="#c9a227"/><rect x="72" y="152" width="56" height="8" rx="1" fill="#1d271f"/>';
  return s+'</svg>';
}
function logoWC(y,host,w){
  var t=TEAM[host],cols=t?flagCols(t.flag):['#1f3f77'],id=mid();
  var s=svgOpen(200,236,y+' IGA World Cup emblem','width:'+(w||140)+'px;height:auto');
  s+='<defs><clipPath id="'+id+'"><circle cx="100" cy="88" r="76"/></clipPath><linearGradient id="'+id+'g" x1="0" x2="1"><stop offset="0" stop-color="#a07c18"/><stop offset=".4" stop-color="#f6dc7f"/><stop offset="1" stop-color="#9a7414"/></linearGradient></defs>';
  s+='<g clip-path="url(#'+id+')" transform="rotate(-20 100 88)">';
  var bw=200/cols.length;cols.forEach(function(c,i){s+='<rect x="'+(i*bw)+'" y="-20" width="'+(bw+.5)+'" height="220" fill="'+c+'"/>'});
  s+='</g><circle cx="100" cy="88" r="76" fill="none" stroke="#fff" stroke-width="4"/><circle cx="100" cy="88" r="80" fill="none" stroke="#2b2b2b" stroke-width="1.2"/>';
  s+='<g transform="translate(0 -6)"><path d="'+trophyHandles()+'" fill="none" stroke="#fff" stroke-width="9"/><path d="'+trophyPath()+'" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="'+trophyHandles()+'" fill="none" stroke="url(#'+id+'g)" stroke-width="5"/><path d="'+trophyPath()+'" fill="url(#'+id+'g)"/>'+mBall(100,36,.4,-30,'url(#'+id+'g)','#7a5a0c')+'</g>';
  s+=txt(100,190,'IGA WORLD CUP',{a:'middle',s:15,w:700,f:'#1b1b1b',ls:2});
  var hn=String(host).toUpperCase(),fs=hn.length>16?11:hn.length>11?13:15;
  s+=txt(100,212,hn,{a:'middle',s:fs,f:'#1b1b1b',ls:1})+txt(100,232,String(y),{a:'middle',s:18,w:700,f:'#1b1b1b',ls:3});
  return '<div class="mlogo">'+s+'</svg></div>';
}
function logoEmblem(col,top,bottom,motif,w,label){
  var s=svgOpen(200,200,label||top,'width:'+(w||130)+'px;height:auto'),ink='#fff';
  s+='<circle cx="100" cy="100" r="92" fill="'+col+'"/><circle cx="100" cy="100" r="84" fill="none" stroke="'+ink+'" stroke-width="2"/>';
  if(motif==='globe')s+='<g fill="none" stroke="'+ink+'" stroke-width="1.6" opacity=".6"><circle cx="100" cy="92" r="46"/><ellipse cx="100" cy="92" rx="22" ry="46"/><path d="M54 92H146M60 70H140M60 114H140"/></g>'+mBall(100,92,.8,-30,ink,col);
  else if(motif==='stars')s+=[64,82,100,118,136].map(function(x,i){return star5(x,i%2?44:40,7,ink)}).join('')+'<g transform="translate(0 6)"><path d="'+trophyHandles()+'" fill="none" stroke="'+ink+'" stroke-width="5"/><path d="'+trophyPath()+'" fill="'+ink+'"/></g>';
  else s+='<g transform="translate(0 -4)"><path d="'+trophyHandles()+'" fill="none" stroke="'+ink+'" stroke-width="5"/><path d="'+trophyPath()+'" fill="'+ink+'"/>'+mBall(100,36,.42,-30,ink,col)+'</g>';
  var ts=String(top).length>8?18:24;
  s+=txt(100,bottom?150:158,top,{a:'middle',s:ts,w:700,f:ink,ls:1});
  if(bottom)s+=txt(100,168,bottom,{a:'middle',s:13,f:ink,ls:1.5});
  return s+'</svg>';
}
function logoCup(c,y){return logoEmblem(c==='UGOA'?'#3b3b3b':ccol(c),c,y?String(y):'','cup',130,cupName(c)+(y?' '+y:''))}

/* ---------- stadium and field diagrams ---------- */
function fieldG(x,y,w){ // gridiron field, 120 x 53.3 yd, at (x,y) with width w
  var k=w/120,h=53.33*k,g='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h.toFixed(1)+'" fill="#3f8a3f"/>';
  g+='<rect x="'+x+'" y="'+y+'" width="'+(10*k)+'" height="'+h.toFixed(1)+'" fill="#2f6f33"/><rect x="'+(x+110*k)+'" y="'+y+'" width="'+(10*k)+'" height="'+h.toFixed(1)+'" fill="#2f6f33"/>';
  for(var yd=10;yd<=110;yd+=5)g+='<path d="M'+(x+yd*k).toFixed(1)+' '+y+'v'+h.toFixed(1)+'" stroke="#fff" stroke-width="'+(yd%10?.4:.9)*Math.max(1,k/2)+'" opacity="'+(yd%10?.6:.95)+'"/>';
  return g+'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h.toFixed(1)+'" fill="none" stroke="#fff" stroke-width="'+Math.max(1,k/1.5)+'"/>';
}
function stadiumSVG(name,cap,w){
  var hs=hashN(name),seats=['#2f5d8a','#8a2f36','#2f6e49','#6e5a24','#4f4f5c'][hs%5],oval=hs%2===0,tiers=cap>=60000?3:cap>=30000?2:1;
  var s=svgOpen(260,170,'Diagram of '+name,'width:'+(w||260)+'px;max-width:100%;height:auto'),W=250,H=160;
  for(var i=0;i<tiers;i++){var ins=i*14,x=5+ins,y=5+ins,ww=W-2*ins,hh=H-2*ins,fill=i%2?seats:shade(seats,i===0?-18:22);
    s+=oval?'<ellipse cx="130" cy="85" rx="'+(ww/2)+'" ry="'+(hh/2)+'" fill="'+fill+'" stroke="#fff" stroke-width="1"/>':'<rect x="'+x+'" y="'+y+'" width="'+ww+'" height="'+hh+'" rx="'+(46-ins*1.5)+'" fill="'+fill+'" stroke="#fff" stroke-width="1"/>'}
  var inn=tiers*14+(oval?18:8),fw=Math.min(150,W-2*inn-(oval?30:10)),fx=130-fw/2,fh=fw*53.33/120;
  s+='<rect x="'+(fx-8)+'" y="'+(85-fh/2-6)+'" width="'+(fw+16)+'" height="'+(fh+12)+'" rx="4" fill="#3a7a3a"/>'+fieldG(fx,85-fh/2,fw);
  return s+'</svg>';
}
function shade(hex,d){var n=parseInt(hex.slice(1),16),r=Math.max(0,Math.min(255,(n>>16)+d)),g=Math.max(0,Math.min(255,((n>>8)&255)+d)),b=Math.max(0,Math.min(255,(n&255)+d));return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)}
function fieldDiagram(){
  var s=svgOpen(640,330,'Diagram of a gridiron field','max-width:640px'),x=40,w=560,k=w/120,y=60,h=53.33*k;
  s+='<rect x="'+(x-14)+'" y="'+(y-14)+'" width="'+(w+28)+'" height="'+(h+28).toFixed(1)+'" fill="#4c8f45"/>'+fieldG(x,y,w);
  for(var yd=20;yd<=100;yd+=10){var n=yd<=60?yd-10:110-yd;s+=txt(x+yd*k,y+26,String(n),{a:'middle',s:14,w:700,f:'#fff'})+txt(x+yd*k,y+h-14,String(n),{a:'middle',s:14,w:700,f:'#fff'})}
  for(var hm=11;hm<=109;hm++){var X=(x+hm*k).toFixed(1);s+='<path d="M'+X+' '+(y+h*.38).toFixed(1)+'v4M'+X+' '+(y+h*.62-4).toFixed(1)+'v4" stroke="#fff" stroke-width=".6"/>'}
  s+=txt(x+5*k,y+h/2,'END ZONE',{a:'middle',s:12,w:700,f:'#fff',ls:2,extra:' transform="rotate(-90 '+(x+5*k)+' '+(y+h/2)+')" dominant-baseline="middle"'})+txt(x+115*k,y+h/2,'END ZONE',{a:'middle',s:12,w:700,f:'#fff',ls:2,extra:' transform="rotate(90 '+(x+115*k)+' '+(y+h/2)+')" dominant-baseline="middle"'});
  s+='<path d="M'+(x-10)+' '+(y+h/2-12)+'v24M'+(x+w+10)+' '+(y+h/2-12)+'v24" stroke="#f2d33a" stroke-width="3"/>';
  s+='<g stroke="currentColor" stroke-width="1" fill="none"><path d="M'+x+' 30H'+(x+w)+'M'+x+' 24v12M'+(x+w)+' 24v12M'+(x+10*k)+' 40v-10M'+(x+110*k)+' 40v-10"/><path d="M'+(x+w+24)+' '+y+'v'+h.toFixed(1)+'M'+(x+w+18)+' '+y+'h12M'+(x+w+18)+' '+(y+h).toFixed(1)+'h12"/></g>';
  s+=txt(x+w/2,22,'120 yd (109.7 m) including end zones',{a:'middle',s:13})+txt(x+5*k,22,'10 yd',{a:'middle',s:11})+txt(x+115*k,22,'10 yd',{a:'middle',s:11});
  s+=txt(x+w+34,y+h/2,'53\u2153 yd (48.8 m)',{a:'middle',s:13,extra:' transform="rotate(90 '+(x+w+34)+' '+(y+h/2)+')"'});
  s+=txt(x+10*k,y+h+38,'Goal line',{a:'middle',s:12})+txt(x+60*k,y+h+38,'50-yard line',{a:'middle',s:12})+txt(x+110*k,y+h+38,'Goal line',{a:'middle',s:12})+'<path d="M'+(x+10*k)+' '+(y+h+26)+'v-24M'+(x+60*k)+' '+(y+h+26)+'v-24M'+(x+110*k)+' '+(y+h+26)+'v-24" stroke="currentColor" stroke-width=".8" stroke-dasharray="2 2"/>';
  return s+'</svg>';
}

/* ---------- charts ----------
   Every chart is sized to the space it has (fitW), so text stays about 11-12 px on a phone.
   Hover or tap: line charts show a crosshair and one readout for every series at that year;
   bars show their own readout. Readouts are built with textContent (see the handlers below). */
var SER=['var(--s1)','var(--s2)','var(--s3)','var(--s4)','var(--s5)','var(--s6)','var(--s7)','var(--s8)'];
var MEDAL={g:'#c9a227',s:'#9aa1a9',b:'#a8662c'};
function fitW(max){var m=document.getElementById('main'),a=m&&m.clientWidth?m.clientWidth-30:max;return Math.round(Math.max(300,Math.min(max,a)))}
function attr(s){return esc(s).replace(/'/g,'&#39;')}
function tipAttr(title,rows){ // rows: [colour, value, name]
  return ' data-tt="'+attr(title)+'" data-tr="'+attr(rows.map(function(r){return [r[0]||'',r[1]==null?'':r[1],r[2]||''].join('\u001f')}).join('\u001e'))+'"';
}
function hbars(rows,o){ // rows: {l,v,c,segs:[{v,c,n}],tip}
  o=o||{};var W=fitW(o.w||560),lw=Math.min(o.lw||130,Math.round(W*.34)),bh=18,gap=6,top=6,H=top+rows.length*(bh+gap)+(o.axis?22:4),max=o.max||Math.max.apply(null,rows.map(function(r){return r.v}))||1,pw=W-lw-40;
  var s=svgOpen(W,H,o.label||'Bar chart','max-width:'+W+'px');
  if(o.axis){var st=o.step||niceStep(max);for(var v=0;v<=max+1e-9;v+=st){var X=lw+v/max*pw;s+='<path d="M'+X.toFixed(1)+' '+top+'V'+(H-20)+'" stroke="var(--bd)" stroke-width="1" opacity=".45"/>'+txt(X,H-6,fmtN(v),{a:'middle',s:11,f:'var(--muted)'})}}
  rows.forEach(function(r,i){var y=top+i*(bh+gap),x=lw,segs=r.segs||[{v:r.v,c:r.c,n:o.unit||''}];
    var tr=segs.filter(function(sg){return sg.v>0}).map(function(sg){return [sg.c,o.fmt?o.fmt(sg.v):fmtN(sg.v),sg.n||o.unit||'']});
    var lab=r.l.length*6.6>lw-10?r.l.slice(0,Math.max(4,Math.floor((lw-10)/6.6)-1))+'\u2026':r.l;
    s+='<g class="mbar" tabindex="0"'+tipAttr(r.tip||r.l,tr)+'><rect x="0" y="'+(y-gap/2)+'" width="'+W+'" height="'+(bh+gap)+'" fill="transparent"/>'+txt(lw-8,y+bh/2+4,lab,{a:'end',s:12});
    segs.forEach(function(sg,j,arr){var ww=sg.v/max*pw;if(ww<=0)return;var last=j===arr.length-1;s+='<rect x="'+x.toFixed(1)+'" y="'+y+'" width="'+Math.max(1,ww-(last?0:2)).toFixed(1)+'" height="'+bh+'" rx="2" fill="'+sg.c+'"/>';x+=ww});
    s+=txt(x+6,y+bh/2+4,o.fmt?o.fmt(r.v):fmtN(r.v),{s:12})+'</g>'});
  return s+'</svg>';
}
function niceStep(max){var raw=max/5,p=Math.pow(10,Math.floor(Math.log10(raw))),m=raw/p;return (m<1.5?1:m<3?2:m<7?5:10)*p}
function niceTicks(lo,hi,n){var st=niceStep((hi-lo)*5/(n||5)),a=Math.floor(lo/st)*st,b=Math.ceil(hi/st)*st,t=[];for(var v=a;v<=b+1e-9;v+=st)t.push(Math.round(v*100)/100);return t}
function fmtN(v){return Math.abs(v)>=1000?Math.round(v).toLocaleString('en-US'):String(Math.round(v*10)/10)}
function lineChart(series,o){ // series: {n,c,w,dash,dots,tip:false,pts:[[x,y,note,dotColour]]}
  var W=o.fix?o.w:fitW(o.w||600),narrow=W<o.w*.8||W<460,H=narrow&&o.hn?o.hn:(o.h||260);
  var ends=o.ends&&!narrow,L=o.l||48,R=ends?o.ends:(o.r||16),Tp=12,B=28,pw=W-L-R,ph=H-Tp-B,x0=o.x0,x1=o.x1,y0=o.y0,y1=o.y1;
  function X(v){return L+(v-x0)/(x1-x0)*pw}function Y(v){return Tp+(1-(v-y0)/(y1-y0))*ph}
  var xf=o.xf||String,yf=o.yf||fmtN,vf=o.vf||yf;
  var s=svgOpen(W,H,o.label||'Line chart','max-width:'+W+'px');
  (o.yt||[]).forEach(function(v){s+='<path d="M'+L+' '+Y(v).toFixed(1)+'H'+(W-R)+'" stroke="var(--bd)" stroke-width="1" opacity=".45"/>'+txt(L-6,Y(v)+4,yf(v),{a:'end',s:11,f:'var(--muted)'})});
  // x ticks: keep the last one, drop any that would crowd its neighbour
  var gap=o.xgap||(narrow?40:34),xt=(o.xt||[]).slice(),keep=[];
  xt.forEach(function(v){if(!keep.length||X(v)-X(keep[keep.length-1])>=gap)keep.push(v);else if(v===xt[xt.length-1])keep[keep.length-1]=v});
  if(keep.length>1&&X(keep[keep.length-1])-X(keep[keep.length-2])<gap)keep.splice(keep.length-2,1);
  keep.forEach(function(v){s+=txt(X(v),H-8,xf(v),{a:'middle',s:11,f:'var(--muted)'})+'<path d="M'+X(v).toFixed(1)+' '+(Tp+ph)+'v4" stroke="var(--muted)"/>'});
  s+='<path d="M'+L+' '+(Tp+ph)+'H'+(W-R)+'" stroke="var(--muted)" stroke-width="1"/>';
  if(o.ref)s+='<path d="M'+L+' '+Y(o.ref.v).toFixed(1)+'H'+(W-R)+'" stroke="var(--muted)" stroke-dasharray="4 3"/>'+txt(L+4,Y(o.ref.v)-5,o.ref.l,{s:11,f:'var(--muted)'});
  if(o.mark!=null)s+='<path d="M'+X(o.mark).toFixed(1)+' '+Tp+'V'+(Tp+ph)+'" stroke="var(--muted)" stroke-dasharray="3 3"/>';
  series.forEach(function(se,k){
    var d=se.pts.map(function(p,i){return (i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)}).join('');
    s+='<path class="mser" data-s="'+k+'" d="'+d+'" fill="none" stroke="'+se.c+'" stroke-width="'+(se.w||2)+'" stroke-linejoin="round" stroke-linecap="round"'+(se.dash?' stroke-dasharray="'+se.dash+'"':'')+'/>';
    if(se.dots)se.pts.forEach(function(p){s+='<circle class="mser" data-s="'+k+'" cx="'+X(p[0]).toFixed(1)+'" cy="'+Y(p[1]).toFixed(1)+'" r="'+(p[3]?5:4)+'" fill="'+(p[3]||se.c)+'" stroke="var(--paper)" stroke-width="2"/>'});
  });
  if(ends){ // names at the line ends, in text ink with a short key in the series colour
    var E=series.map(function(se,k){var lp=se.pts[se.pts.length-1];return {k:k,se:se,y:Y(lp[1]),v:lp[1]}}).filter(function(e){return e.se.tip!==false}).sort(function(a,b){return a.y-b.y});
    for(var q=1;q<E.length;q++)if(E[q].y-E[q-1].y<14)E[q].y=E[q-1].y+14;
    var ov=E.length?E[E.length-1].y-(Tp+ph):0;if(ov>0)E.forEach(function(e){e.y-=ov});
    E.forEach(function(e){var pre=o.endv?vf(e.v)+'  ':'',nm=e.se.n,room=Math.floor((R-30)/6.6)-pre.length;if(nm.length>room)nm=nm.slice(0,Math.max(3,room-1))+'\u2026';var lab=pre+nm;
      s+='<g class="mend" data-s="'+e.k+'"><path d="M'+(W-R+6)+' '+e.y.toFixed(1)+'h12" stroke="'+e.se.c+'" stroke-width="3" stroke-linecap="round"/>'+txt(W-R+22,e.y+4,lab,{s:12,w:e.se.w>2.2?700:null})+'</g>'});
  }
  // hover columns: one per x value, readout lists every series there
  var xs=[];series.forEach(function(se){if(se.tip!==false)se.pts.forEach(function(p){if(xs.indexOf(p[0])<0)xs.push(p[0])})});xs.sort(function(a,b){return a-b});
  s+='<g class="mhov" style="display:none"><path d="M0 '+Tp+'V'+(Tp+ph)+'" stroke="var(--ink)" stroke-width="1" opacity=".5"/></g>';
  xs.forEach(function(xv,i){
    var a=i?(X(xs[i-1])+X(xv))/2:L,b=i<xs.length-1?(X(xv)+X(xs[i+1]))/2:W-R,rows=[],dots=[],note='';
    series.forEach(function(se){if(se.tip===false)return;var p=se.pts.filter(function(pp){return pp[0]===xv})[0];if(!p)return;rows.push([p[3]||se.c,vf(p[1]),se.n,p[1]]);dots.push(Y(p[1]).toFixed(1)+':'+(p[3]||se.c));if(p[2])note=p[2]});
    if(o.sort)rows.sort(function(r1,r2){return r2[3]-r1[3]});
    if(series.filter(function(se){return se.tip!==false}).length===1&&rows.length)rows[0][2]=note||rows[0][2];
    s+='<rect class="mcolh" x="'+a.toFixed(1)+'" y="'+Tp+'" width="'+Math.max(1,b-a).toFixed(1)+'" height="'+ph+'" fill="transparent" data-x="'+X(xv).toFixed(1)+'" data-d="'+dots.join(' ')+'"'+tipAttr(o.tf?o.tf(xv):xf(xv),rows)+'/>';
  });
  return s+'</svg>';
}
function legend(items,line){return '<div class="mleg">'+items.map(function(i){return '<span><i'+(line?' class="ln"':'')+' style="background:'+i[1]+'"></i>'+esc(i[0])+'</span>'}).join('')+'</div>'}
function fig(inner,cap,cls,w){return '<figure class="mthumb '+(cls||'wide')+'"'+(w?' style="'+(cls==='right'?'width':'max-width')+':'+w+'px"':'')+'><div class="mimg">'+inner+'</div><figcaption>'+cap+'</figcaption></figure>'}
/* tooltip and crosshair */
(function(){
  var tip=null;
  function hide(){if(tip)tip.style.display='none';document.querySelectorAll('.mhov').forEach(function(g){g.style.display='none';g.querySelectorAll('circle').forEach(function(c){c.remove()})})}
  function show(el,cx,cy){
    if(!tip){tip=document.createElement('div');tip.className='mtip';tip.setAttribute('role','status');document.body.appendChild(tip)}
    tip.textContent='';var t=document.createElement('b');t.textContent=el.getAttribute('data-tt');tip.appendChild(t);
    (el.getAttribute('data-tr')||'').split('\u001e').forEach(function(r){if(!r)return;var f=r.split('\u001f'),row=document.createElement('div'),k=document.createElement('i'),v=document.createElement('strong'),n=document.createElement('span');
      k.style.background=f[0];v.textContent=f[1];n.textContent=f[2];row.appendChild(k);row.appendChild(v);if(f[2])row.appendChild(n);tip.appendChild(row)});
    tip.style.display='block';var w=tip.offsetWidth,h=tip.offsetHeight,x=cx+14,y=cy+14;
    if(x+w>innerWidth-6)x=cx-w-14;if(x<6)x=6;if(y+h>innerHeight-6)y=cy-h-14;if(y<6)y=6;
    tip.style.left=x+'px';tip.style.top=y+'px';
    if(el.classList.contains('mcolh')){var svg=el.ownerSVGElement,g=svg.querySelector('.mhov');if(!g)return;g.style.display='';g.firstChild.setAttribute('transform','translate('+el.getAttribute('data-x')+' 0)');
      g.querySelectorAll('circle').forEach(function(c){c.remove()});
      (el.getAttribute('data-d')||'').split(' ').forEach(function(d){if(!d)return;var p=d.split(':'),c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',el.getAttribute('data-x'));c.setAttribute('cy',p[0]);c.setAttribute('r','4');c.setAttribute('fill',p.slice(1).join(':'));c.setAttribute('stroke','var(--paper)');c.setAttribute('stroke-width','2');g.appendChild(c)})}
  }
  function target(e){var el=e.target&&e.target.closest?e.target.closest('.mcolh,.mbar'):null;return el}
  document.addEventListener('pointermove',function(e){var el=target(e);if(el)show(el,e.clientX,e.clientY);else if(tip&&tip.style.display==='block')hide()});
  document.addEventListener('pointerdown',function(e){var el=target(e);if(el)show(el,e.clientX,e.clientY);else hide()});
  document.addEventListener('focusin',function(e){var el=target(e);if(el){var r=el.getBoundingClientRect();show(el,r.right,r.top)}});
  document.addEventListener('focusout',hide);
  addEventListener('scroll',hide,{passive:true});addEventListener('hashchange',hide);
  // naming a line highlights it
  document.addEventListener('pointerover',function(e){var el=e.target&&e.target.closest?e.target.closest('.mend,.mleg [data-s]'):null,svg;
    document.querySelectorAll('svg.mhl').forEach(function(x){x.classList.remove('mhl');x.querySelectorAll('.on').forEach(function(y){y.classList.remove('on')})});
    if(!el)return;svg=el.closest('svg')||(el.closest('figure')||document).querySelector('svg');if(!svg)return;
    svg.classList.add('mhl');svg.querySelectorAll('.mser[data-s="'+el.getAttribute('data-s')+'"]').forEach(function(y){y.classList.add('on')})});
})();

/* ---------- page figures ---------- */
function figMap(){
  return fig('<img src="img/confederation-map.svg" alt="World map of IGA members coloured by confederation" style="width:100%;height:auto;display:block" loading="lazy">'+legend(DATA.corder.map(function(c){return [c,mcol(c)]})),'Members of the IGA by confederation since 2031. Small members are shown as dots.','wide');
}
function figConfCount(){
  var rows=DATA.corder.map(function(c){return {l:c,v:members(c).length,c:mcol(c),tip:cname(c)+': '+members(c).length+' members'}}).sort(function(a,b){return b.v-a.v});
  return fig(hbars(rows,{lw:80,w:420,label:'Members per confederation'}),'Member federations per confederation.','',440);
}
function figEmblems(){
  return fig('<div class="mgal">'+DATA.corder.map(function(c){return '<a href="#conf-'+c+'" title="'+esc(cname(c))+'">'+logoConf(c,84)+'<span>'+esc(c)+'</span></a>'}).join('')+'</div>','Emblems of the nine confederations.','wide');
}
function figTitles(){
  var A=wcAll(),L=Object.keys(A.T).map(function(n){return A.T[n]}).filter(function(r){return r.g+r.s+r.b}).sort(function(a,b){return b.g-a.g||b.s-a.s||b.b-a.b||(a.n<b.n?-1:1)});
  var G=MEDAL.g,S=MEDAL.s,B=MEDAL.b;
  var rows=L.map(function(r){return {l:r.n,v:r.g+r.s+r.b,segs:[{v:r.g,c:G,n:'Champions'},{v:r.s,c:S,n:'Runners-up'},{v:r.b,c:B,n:'Third place'}],tip:r.n}});
  return fig(hbars(rows,{lw:110,w:440,step:1,axis:true,label:'World Cup top-three finishes by team'})+legend([['Champions',G],['Runners-up',S],['Third place',B]]),'Top-three finishes at the World Cup by team, 2002\u2013'+LASTY+'.','',540);
}
function figWCPoints(){
  var tot=0,nn=0,pts=WCYEARS.map(function(y){var g=wcGames(y),t=g.reduce(function(s,x){return s+x.pa+x.pb},0);tot+=t;nn+=g.length;return [y,+(t/g.length).toFixed(1),'points per match ('+g.length+' matches)']});
  var vals=pts.map(function(p){return p[1]}),yt=niceTicks(Math.min.apply(null,vals)-2,Math.max.apply(null,vals)+2,4),avg=Math.round(tot/nn*10)/10;
  return fig(lineChart([{n:'Points per match',c:SER[0],pts:pts,dots:true}],{w:440,h:230,x0:2000,x1:2052,y0:yt[0],y1:yt[yt.length-1],xt:WCYEARS,yt:yt,ref:{v:avg,l:'All editions '+avg},label:'Average points per World Cup match'}),'Average combined points per match at each World Cup. The dashed line is the average over all editions.','',540);
}
function figWCConf(){
  var by={};wcEds().forEach(function(e){var t=TEAM[e.champ],c=t?t.cur:'';by[c]=(by[c]||0)+1});
  var rows=Object.keys(by).map(function(c){return {l:c,v:by[c],c:mcol(c),tip:cname(c),segs:[{v:by[c],c:mcol(c),n:by[c]>1?'titles':'title'}]}}).sort(function(a,b){return b.v-a.v});
  return fig(hbars(rows,{lw:80,w:380,label:'World Cup titles by confederation'}),'World Cup titles by the champion\u2019s current confederation.','',400);
}
function figFinish(n){
  var ORD=['Champions','Runners-up','Third place','Fourth place','Quarter-finals','Round of 16','Round of 32','Group stage','Did not qualify'];
  var DC=[MEDAL.g,MEDAL.s,MEDAL.b],pts=[],A=wcAll(),r=A.T[n];if(!r)return '';
  WCYEARS.forEach(function(y){var f=r.ap[y]?opFinish(n,y):'Did not qualify';var k=ORD.indexOf(f);if(k<0)return;pts.push([y,8-k,'',k<3?DC[k]:k===8?'var(--bd)':null])});
  var s=lineChart([{n:n,c:SER[0],pts:pts,dots:true,w:1.5}],{w:560,h:250,l:104,x0:2000,x1:2052,y0:0,y1:8,xt:WCYEARS,yt:[0,1,2,3,4,5,6,7,8],yf:function(v){return ORD[8-v]},label:n+' World Cup finishes by edition'});
  return fig(s+legend([['Champions',MEDAL.g],['Runners-up',MEDAL.s],['Third place',MEDAL.b],['Did not qualify','var(--bd)']]),'Finishing position of '+esc(n)+' at each World Cup. The 32-team round began in 2010 and was the first knockout round from then on.','wide');
}
function figConfRatings(y){
  var YS=[];for(var k=1998;k<=LASTY;k++)YS.push(k);
  var avg={};DATA.corder.forEach(function(c){avg[c]=[]});
  YS.forEach(function(yy){var sum={},cnt={};oldTeams().forEach(function(t){if(t.aff>yy||!HR[t.name])return;var v=rat(t.name,yy);if(typeof v!=='number'||isNaN(v))return;var c=t.cur;if(!avg[c])return;sum[c]=(sum[c]||0)+v;cnt[c]=(cnt[c]||0)+1});DATA.corder.forEach(function(c){if(cnt[c])avg[c].push([yy,Math.round(sum[c]/cnt[c]),'average of '+cnt[c]+' members'])})});
  var all=[];DATA.corder.forEach(function(c){avg[c].forEach(function(p){all.push(p[1])})});
  var yt=niceTicks(Math.min.apply(null,all),Math.max.apply(null,all),3);
  var panels=DATA.corder.map(function(c){
    var ser=DATA.corder.filter(function(o){return o!==c}).map(function(o){return {n:o,c:'var(--bd)',w:1,pts:avg[o],tip:false}});
    ser.push({n:cname(c),c:mcol(c),w:2.4,pts:avg[c]});
    var last=avg[c][avg[c].length-1];
    return '<div><b><a href="#conf-'+c+'">'+esc(c)+'</a></b> <span class="mmut">'+(last?last[1]:'')+'</span>'+lineChart(ser,{w:200,fix:1,h:130,l:38,r:18,x0:1998,x1:LASTY,y0:yt[0],y1:yt[yt.length-1],xt:[2000,2025,LASTY],xgap:30,yt:yt,mark:y<LASTY?y:null,label:cname(c)+' average rating 1998\u2013'+LASTY})+'</div>';
  });
  return fig('<div class="msm">'+panels.join('')+'</div>','Average rating of each confederation\u2019s members, 1998\u2013'+LASTY+', shown against the other eight (grey). The number is the latest average'+(y<LASTY?'; the dashed line marks '+y+', the year shown in the table':'')+'.','wide');
}
function figConfTop(c){
  var L=members(c).filter(function(t){return HR[t.name]}).map(function(t){return {t:t,v:rat(t.name,LASTY)}}).sort(function(a,b){return b.v-a.v}).slice(0,12);
  if(L.length<3)return '';
  var mx=Math.ceil(L[0].v/250)*250;
  return fig(hbars(L.map(function(x){return {l:x.t.name,v:x.v,c:mcol(c),tip:x.t.name,segs:[{v:x.v,c:mcol(c),n:'rating points, end of '+LASTY}]}}),{lw:150,w:520,max:mx,axis:true,step:500,label:'Highest-rated members of '+c}),'The '+L.length+' highest-rated members of the '+esc(c)+' at the end of '+LASTY+'.','',540);
}
function figGame(a,b,qa,qb,ot){
  var ca=[0],cb=[0];qa.forEach(function(x,i){ca.push(ca[i]+x)});qb.forEach(function(x,i){cb.push(cb[i]+x)});
  var n=qa.length,mx=Math.max(ca[n],cb[n]),hi=Math.max(7,Math.ceil(mx/7)*7),yt=[];for(var v=0;v<=hi;v+=hi>35?14:7)yt.push(v);
  var xs=['Start','Q1','Q2','Q3','Q4','OT'],XT=[];for(var i=0;i<=n;i++)XT.push(i);
  function pts(c){return c.map(function(v,i){return [i,v]})}
  var A=SER[0],B=SER[1];
  var s=lineChart([{n:a,c:A,pts:pts(ca),dots:true},{n:b,c:B,pts:pts(cb),dash:'5 3',dots:true}],{w:480,h:220,x0:0,x1:n,y0:0,y1:hi,xt:XT,xgap:20,xf:function(i){return xs[i]},tf:function(i){return i===0?'Kick-off':i===n?(ot?'After overtime':'Full time'):i===2?'Half-time':'End of Q'+i},yt:yt,l:40,ends:150,endv:true,sort:true,label:'Running score of '+a+' v '+b});
  return fig(s+(s.indexOf('class="mend"')<0?legend([[a,A],[b,B]],true):''),'Running score by quarter'+(ot?', including overtime':'')+'.','',520);
}


/* ---------- which picture goes in which infobox ---------- */
function mediaFor(h){
  var m,c;
  if(h==='iga')return logoIGA(150);
  if((m=h.match(/^conf-(\w+)$/))&&LDEF[m[1]])return logoConf(m[1],130);
  if(h==='iga-wc2030')return logoWC(2030,DATA.host);
  if(h==='iga-wc2034')return logoWC(2034,EX.next.wc.host);
  if(h==='iga-wc2038')return logoWC(2038,EX.next38.wc.host);
  if(h==='iga-wc2042')return logoWC(2042,EX.next42.wc.host);
  if(h==='iga-wc2046')return logoWC(2046,EX.next46.wc.host);
  if(h==='iga-wc2050')return logoWC(2050,EX.next50.wc.host);
  if((m=h.match(/^wc-(\d{4})$/))){var e=wcEds().filter(function(x){return x.y===+m[1]})[0];if(e)return logoWC(e.y,e.host)}
  if((m=h.match(/^cup-(\w+)$/))&&DATA.confeds[m[1]])return logoCup(m[1],2028);
  if((m=h.match(/^cup(\d{4})-(\w+)$/))&&DATA.confeds[m[2]])return logoCup(m[2],+m[1]);
  if(h==='iga-champcup')return logoEmblem('#0b2e59','CHAMPIONS','IGA CUP','stars',130,'IGA Champions Cup');
  if((m=h.match(/^ic-(\d{4})$/)))return logoEmblem('#1d6b70','INTERCONT.','CUP '+m[1],'globe',130,'Intercontinental Cup '+m[1]);
  if((m=h.match(/^gc-(\d{4})$/)))return logoEmblem('#3d3f8f','GLOBAL','CHALLENGE '+m[1],'globe',130,'Global Challenge '+m[1]);
  if((m=h.match(/^(nl|cc|sc)-(\w+)$/))&&DATA.confeds[m[2]])return logoEmblem(m[2]==='UGOA'?'#3b3b3b':ccol(m[2]),m[2],{nl:'NATIONS LEAGUE',cc:'CHALLENGE CUP',sc:'SUPER CUP'}[m[1]],m[1]==='nl'?'stars':'cup',130,m[2]+' '+{nl:'Nations League',cc:'Challenge Cup',sc:'Super Cup'}[m[1]]);
  if((m=h.match(/^stad-(\d+)$/))){var s=HIST.s[+m[1]-1];if(s)return stadiumSVG(s.n,s.cap)}
  if(h.indexOf('stadium-')===0){var st=DATA.stadiums.filter(function(x){return x.slug===h.slice(8)})[0];if(st)return stadiumSVG(st.name,st.capacity)}
  return '';
}
(function(){
  var ob=box;
  box=function(title,img,rows){
    if(!img){try{img=mediaFor(location.hash.slice(1)||'home')}catch(e){img=''}}
    return ob(title,img,rows);
  };
})();

/* ---------- where figures go in each page ---------- */
function mPut(main,html,sel,where){
  var el=sel?main.querySelector(sel):null;
  if(el)el.insertAdjacentHTML(where||'beforebegin',html);
  else{var f=main.querySelector('footer');if(f)f.insertAdjacentHTML('beforebegin',html);else main.insertAdjacentHTML('beforeend',html)}
}
function addMedia(h){
  var main=$('#main'),m;if(!main||main.querySelector('.mthumb:not(.mown)'))return;
  if(h==='iga'){mPut(main,figMap(),'h2#hist');mPut(main,'<div class="mrow">'+figEmblems()+figConfCount()+'</div>','h2#mem')}
  else if(h==='iga-members'){var t=main.querySelector('table.wt');mPut(main,figMap(),t?'table.wt':null)}
  else if(h==='iga-wchist'){mPut(main,fig(logoTrophy(150),'The IGA World Cup trophy, awarded to the champions since 2002.','right',180),'table.wt');mPut(main,'<div class="mrow">'+figTitles()+'<div class="mcol">'+figWCConf()+figWCPoints()+'</div></div>','h2 ~ .scroll, h2 ~ table.wt','afterend')}
  else if(h==='iga-wcrecords')mPut(main,figTitles(),'h2#md','afterend');
  else if((m=h.match(/^wcteam-(.+)$/))&&BYSLUG[m[1]])mPut(main,figFinish(BYSLUG[m[1]].name),'h2#ed');
  else if(/^iga-ranking(-\d{4})?$/.test(h)){var ry=h.match(/(\d{4})$/);mPut(main,figConfRatings(ry?+ry[1]:LASTY),'table.wt')}
  else if((m=h.match(/^conf-(\w+)$/))&&DATA.order.indexOf(m[1])>=0||m&&(m[1]==='UGOA'||m[1]==='EAGU')){var ft=figConfTop(m[1]);if(ft)mPut(main,ft,'h2')}
  else if(h==='iga-rules')mPut(main,fig(fieldDiagram(),'The field of play: 100 yards between the goal lines, with a 10-yard end zone at each end. The IGA uses the standard gridiron field.','wide'),'h2#sc');
  else if((m=h.match(/^match-(\d+)$/))&&DATA.games[+m[1]]){var g=DATA.games[+m[1]];mPut(main,figGame(g.a,g.b,g.qa,g.qb,g.ot),'h2')}
  else if((m=h.match(/^gm-(\w+)-(\d+)$/))&&DX.c[m[1]]){var sp=compSpec(m[1]),dg=DX.c[m[1]].g[+m[2]],e=sp&&sp.G[+m[2]];if(dg&&e&&dg[7]&&dg[8])mPut(main,figGame(e.r[0],e.r[1],dg[7],dg[8],e.r[4]),'h2')}
}
(function(){
  var st=document.createElement('style');
  st.textContent='.mthumb{float:right;clear:right;margin:6px 0 14px 20px;border:1px solid var(--bd);background:var(--soft);padding:6px;font-size:12.5px;line-height:1.45;max-width:100%;box-sizing:border-box;color:var(--ink)}'+
  '.mthumb.wide{float:none;clear:both;margin:12px 0;width:100%;max-width:780px}'+
  '.mthumb .mimg{background:var(--paper);border:1px solid var(--head);padding:6px;text-align:center}'+
  '.mthumb svg{display:block;width:100%;height:auto;margin:0 auto}.mthumb figcaption{padding:5px 2px 1px}'+
  '.mrow{display:flex;flex-wrap:wrap;gap:0 16px;align-items:flex-start;clear:both}.mrow>.mthumb,.mrow>.mcol{flex:1 1 340px;min-width:0}.mcol>.mthumb{max-width:none!important}'+
  '.mleg{display:flex;flex-wrap:wrap;gap:4px 14px;justify-content:center;font-size:12px;margin-top:6px}.mleg i{display:inline-block;width:11px;height:11px;margin-right:5px;vertical-align:-1px;border-radius:2px}'+
  '.mgal{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px}.mgal a{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:12px}.mgal svg{width:84px!important}'+
  '.msm{display:grid;grid-template-columns:repeat(3,1fr);gap:10px 14px;text-align:left}@media (max-width:560px){.msm{grid-template-columns:repeat(2,1fr);gap:8px}}'+
  ':root{--s1:#257de0;--s2:#f47230;--s3:#00b894;--s4:#f2a600;--s5:#ee7fac;--s6:#008a17;--s7:#6a4ce2;--s8:#ec4647}'+
  '@media (prefers-color-scheme:dark){:root{--s1:#338ced;--s2:#e76624;--s3:#00a888;--s4:#d28e05;--s5:#e24d8b;--s6:#0aac23;--s7:#9887ef;--s8:#eb6263}}'+
  '.mtip{position:fixed;z-index:50;display:none;pointer-events:none;background:var(--paper);color:var(--ink);border:1px solid var(--bd);box-shadow:0 2px 6px rgba(0,0,0,.18);padding:5px 8px;font-size:12px;line-height:1.5;max-width:260px}'+
  '.mtip b{display:block;font-weight:700;margin-bottom:1px}.mtip div{display:flex;align-items:center;gap:6px;white-space:nowrap}.mtip i{display:inline-block;width:12px;height:3px;border-radius:2px;flex:none}.mtip strong{font-variant-numeric:tabular-nums}.mtip span{color:var(--muted);overflow:hidden;text-overflow:ellipsis}'+
  '.mbar{cursor:default;outline:none}.mbar:hover rect[rx],.mbar:focus rect[rx]{filter:brightness(1.12)}.mbar:focus text{text-decoration:underline}'+
  'svg .mser{transition:opacity .12s}svg.mhl .mser{opacity:.15}svg.mhl .mser.on{opacity:1}.mend,.mleg [data-s]{cursor:default}.mcolh{cursor:crosshair}'+
  '.mleg i.ln{height:3px;width:16px;vertical-align:3px}'+
  '.msm b{font-size:13px}.mmut{color:var(--muted);font-size:12px}'+
  '.infobox .img svg{max-width:100%}.mlogo{display:inline-block;background:#fff;padding:4px 6px;border-radius:2px}'+
  '@media (max-width:760px){.mthumb{float:none;margin:12px 0;width:100%!important}}';
  document.head.appendChild(st);
  var oc=chrome;
  chrome=function(h){try{addMedia(h)}catch(e){console.error(e)}return oc.apply(this,arguments)};
})();
