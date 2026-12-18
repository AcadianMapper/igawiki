// Draws img/confederation-map.svg from Natural Earth country shapes (public domain) via world-atlas.
// Setup: npm i world-atlas@2 d3-geo topojson-client i18n-iso-countries  (in any folder; set NODE_MODULES to it)
// Reads data only; it does not change any data file.
const fs=require('fs'),path=(process.env.NODE_MODULES||'node_modules')+'/';
const d3=require(path+'d3-geo'),topo=require(path+'topojson-client'),iso=require(path+'i18n-iso-countries');
const R=require('path').join(__dirname,'..')+'/';
const D=JSON.parse(fs.readFileSync(R+'data/members-and-wc2034.json')),E=JSON.parse(fs.readFileSync(R+'data/matches-2026-2042.json'));
const born=new Set(E.split.teams.map(t=>t.born));
const T=D.teams.filter(t=>!born.has(t.name)).concat(E.split.teams);
const col={};for(const c in D.confeds)col[c]=D.confeds[c].color;
// distinguish the two dark West/East African colours on the map
const MAPCOL=Object.assign({},col,{UGOA:'#4d4d4d',EAGU:'#8b5a2b'});
const byNum={};
T.forEach(t=>{let a2=t.flag.split('-')[0].toUpperCase();if(a2==='XK')return byNum['XK']=t.cur;const n=iso.alpha2ToNumeric(a2);if(n)byNum[n]=byNum[n]||t.cur;else console.error('no num',t.flag)});
const w50=JSON.parse(fs.readFileSync(path+'world-atlas/countries-110m.json')),w10=JSON.parse(fs.readFileSync(path+'world-atlas/countries-10m.json'));
const f50=topo.feature(w50,w50.objects.countries).features,f10=topo.feature(w10,w10.objects.countries).features;
const W=1000,H=520,pr=d3.geoNaturalEarth1().fitExtent([[4,4],[W-4,H-4]],{type:'Sphere'});
const pth=d3.geoPath(pr).digits(1);
const idOf=f=>f.id||(f.properties.name==='Kosovo'?'XK':(f.properties.name==='N. Cyprus'?'196':(f.properties.name==='Somaliland'?'706':undefined)));
let g='',seen=new Set();
f50.forEach(f=>{if(f.properties.name==='Antarctica')return;const id=idOf(f),c=byNum[id];seen.add(id);const p=pth(f);if(!p)return;g+='<path d="'+p+'" fill="'+(c?MAPCOL[c]:'#d6d6d6')+'"/>'});
let dots='';const MAN={'166':[96.87,-12.15],'175':[45.15,-12.83],'254':[-53.1,3.9],'312':[-61.55,16.25],'474':[-61.02,14.64],'535':[-68.26,12.18],'638':[55.53,-21.12],'772':[-171.85,-9.2]};
Object.keys(byNum).forEach(n=>{if(seen.has(n))return;if(MAN[n]){const [x,y]=pr(MAN[n]);dots+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="3.2" fill="'+MAPCOL[byNum[n]]+'" stroke="#fff" stroke-width=".8"/>';return}const f=f10.find(x=>x.id===n);if(!f){console.error('missing',n);return}
 // largest polygon centroid
 let geo=f.geometry,best=null;if(geo.type==='MultiPolygon'){let ba=-1;geo.coordinates.forEach(c=>{const p={type:'Polygon',coordinates:c},a=d3.geoArea(p);if(a>ba){ba=a;best=p}})}else best=geo;
 const [x,y]=pr(d3.geoCentroid(best));dots+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="3.2" fill="'+MAPCOL[byNum[n]]+'" stroke="#fff" stroke-width=".8"/>'});console.error('dots',(dots.match(/circle/g)||[]).length);
const sph=pth({type:'Sphere'}),grat=pth(d3.geoGraticule10());
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'"><path d="'+sph+'" fill="#e8f1f8" stroke="#9fb3c8" stroke-width=".8"/><path d="'+grat+'" fill="none" stroke="#c9d8e6" stroke-width=".4"/><g stroke="#fff" stroke-width=".35" stroke-linejoin="round">'+g+'</g>'+dots+'</svg>';
fs.mkdirSync(R+'img',{recursive:true});fs.writeFileSync(R+'img/confederation-map.svg',svg);console.log(svg.length);
