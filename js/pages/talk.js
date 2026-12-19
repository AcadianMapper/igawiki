/* ---------------- talk pages ----------------
   Every article has a talk page: WikiProject banners and assessment, other notices, and signed
   discussions. Key articles have hand-written discussions (TK_SPECIAL); the rest are built from
   the page's own data, deterministically, by the same editors who appear in its history. */
var TITLES={},TKT={};
function pgTitle(r){if(TITLES[r])return TITLES[r];if(TKT[r])return TKT[r];var st=window.setTimeout,h='';window.setTimeout=function(){return 0};try{h=pageHtml(r)||''}catch(e){}finally{window.setTimeout=st}var m=h.match(/<h1 class="t">([\s\S]*?)<\/h1>/);var t=m?m[1].replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"'):'';if(!t||t==='No article')t=rcTitle(r,r);return TKT[r]=t}
function tkMs(s){return Date.parse(s.replace(' ','T')+':00Z')}
function tkWhen(t){return rcTime(t)+', '+rcDay(t)+' (UTC)'}
function tkIP(u){return /^[\d:]|^2001/.test(u)}
function tkUser(u){return rcUser(u,tkIP(u))}
function tkSig(u,t,unsigned){
  if(unsigned)return ' <small class="tk-uns">\u2014\u00a0Preceding <a href="#iga-changes">unsigned</a> comment added by '+tkUser(u)+' (<span class="rc-new">talk</span>) '+tkWhen(t)+'</small>';
  if(/Bot$/.test(u))return ' \u2014'+tkUser(u)+' <small>(Report bug)</small> '+tkWhen(t);
  return ' '+tkUser(u)+' (<span class="rc-new">talk</span>) '+tkWhen(t);
}
function tkText(s){
  return esc(s)
    .replace(/\{\{tq\|([^}]+)\}\}/g,'<span class="tk-tq">$1</span>')
    .replace(/\{\{done\}\}/g,'<span class="tk-ok">\u2714</span> <b>Done</b>')
    .replace(/\{\{notdone\}\}/g,'<span class="tk-no">\u2718</span> <b>Not done:</b>')
    .replace(/\{\{ping\|([^}]+)\}\}/g,function(_,u){return '@'+tkUser(u.replace(/&amp;/g,'&'))+':'})
    .replace(/\[\[U:([^\]]+)\]\]/g,function(_,u){return tkUser(u.replace(/&amp;/g,'&'))})
    .replace(/\[\[#([^\]|]+)\|([^\]]+)\]\]/g,'<a href="#$1">$2</a>')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g,function(m,n,l){var t=TEAM[n.replace(/&amp;/g,'&')];return t?'<a href="#'+t.slug+'">'+l+'</a>':l})
    .replace(/\[\[([^\]]+)\]\]/g,function(m,n){return TL(n.replace(/&amp;/g,'&'))})
    .replace(/'''(.+?)'''/g,'<b>$1</b>').replace(/''(.+?)''/g,'<i>$1</i>');
}
/* ---- banners ---- */
var TK_IMP=['Low','Mid','High','Top'];
function tkClass(r,size,I){
  var fixed={'iga-wc2042':'GA','iga-wc2038':'GA','ctrv-uafa-split':'GA','Palestine':'GA','iga-wc2030':'FA','ctrv-lima-affair':'GA','home':null};
  if(r in fixed)return fixed[r];
  if(/^(iga-changes|iga-updates)/.test(r))return null;
  if(/^iga-|^conf-/.test(r)&&!/^iga-wc\d{4}$/.test(r))return size>40000?'B':'List';
  return size>60000?'B':size>22000?'C':size>7000?'Start':'Stub';
}
function tkProjects(r,I){
  var P=[['International Gridiron',TK_IMP[Math.max(0,Math.min(3,I.imp-1))]]];
  if(I.k==='team'){P.push([I.t.cur==='NONE'?'Gridiron territories':cname(I.t.cur),TK_IMP[Math.max(0,I.imp-1)]]);P.push(['Countries and territories','Low'])}
  if(I.k==='player'||I.k==='coach'||I.k==='ref')P.push(['Biography','',I.k==='ref'?'sports officials work group':'sports and games work group']);
  if(I.k==='player'&&I.p&&TEAM[I.p.t])P.push([cname(TEAM[I.p.t].cur),'Low']);
  if(I.k==='coach'&&I.m)P.push([cname(I.m.c)||'Gridiron coaches','Low']);
  if(I.k==='wc'||I.k==='wcsub'||I.k==='wcq'||/^gm-wc/.test(r))P.push(['IGA World Cup task force',I.k==='wc'?'Top':I.k==='match'?'Low':'High']);
  if(I.k==='stadium')P.push(['Stadiums','Low']);
  if(I.k==='ctrv'||/^iga-(gov|committees|discipline|controversies)$/.test(r))P.push(['Sports governance',I.imp>=3?'High':'Mid']);
  if(I.k==='conf')P.push(['Sports governance','High']);
  if(/^league|^club/.test(r))P.push(['Domestic gridiron','Mid']);
  return P;
}
function tkBanners(r,I,size){
  var cls=tkClass(r,size,I),P=tkProjects(r,I),h='';
  if(r==='home')return '<div class="tk-ban"><p>This is the talk page for discussing the <b>Main Page</b>. To report an error in something currently on the Main Page, start a new section below and say which section (In the news, Did you know, On this day) it is in.</p></div>';
  if(!cls)return '';
  var cn={FA:'FA-class',GA:'GA-class',B:'B-class',C:'C-class',Start:'Start-class',Stub:'Stub-class',List:'List-class'}[cls];
  if(cls==='GA'||cls==='FA')h+='<div class="tk-ban tk-'+cls+'"><span class="tk-ic">'+(cls==='FA'?'\u2605':'\u2295')+'</span><p><b>'+esc(pgTitle(r))+'</b> '+(cls==='FA'?'is a featured article; it (or a previous version of it) has been identified as one of the best articles produced by the IGAwiki community.':'has been listed as one of the good articles under the good article criteria.')+' If you can improve it further, please do so.</p></div>';
  h+='<div class="tk-ban tk-wp"><p>This article is rated <b>'+cn+'</b> on IGAwiki\u2019s content assessment scale. It is of interest to the following WikiProjects:</p><ul>'+P.map(function(p){return '<li><b>WikiProject '+esc(p[0])+'</b>'+(p[1]?' \u2014 <i>'+p[1]+'-importance</i>':'')+(p[2]?' \u2014 '+esc(p[2]):'')+'</li>'}).join('')+'</ul></div>';
  return h;
}
function tkHeader(r,arch){
  return '<div class="tk-hdr"><p>This is the <b>talk page</b> for discussing improvements to the <a href="#'+r+'">'+esc(pgTitle(r))+'</a> article.<br><b>This is not a forum for general discussion of the article\u2019s subject.</b></p><ul><li>Put new text under old text.</li><li>Please sign your posts with four tildes (~~~~).</li><li>New to IGAwiki? Welcome! Ask questions, get answers.</li><li>Be polite, assume good faith and avoid personal attacks.</li></ul>'+(arch?'<p class="tk-arch"><b>Archives:</b> '+Array.apply(null,Array(arch)).map(function(_,i){return 'Archive '+(i+1)}).join(', ')+' \u00b7 Auto-archiving period: 90 days</p>':'')+'</div>';
}
function tkNote(t,kind){return '<div class="tk-ban'+(kind?' tk-'+kind:'')+'"><p>'+t+'</p></div>'}
/* ---- rendering discussions ---- */
function tkThread(T,ctx){
  var t=tkMs(T.d),h='<h2>'+esc(T.h)+'</h2>',body='';ctx.ips={};
  if(T.req)body+='<div class="tk-req">This <b>edit request</b> to <a href="#'+ctx.r+'">'+esc(pgTitle(ctx.r))+'</a> has been answered. Set the <code>|answered=</code> parameter to <b>no</b> to reactivate your request.</div>';
  T.c.forEach(function(c,i){
    if(i)t+=Math.round((c[3]!=null?c[3]:2+ctx.R()*30)*36e5+ctx.R()*50*6e4);
    var u=ctx.u(c[1]),txt=c[2];
    if(/^LIST:/.test(txt)){body+='<div class="tk-c" style="margin-left:'+Math.min(c[0],6)*1.4+'em"><ul>'+txt.slice(5).split('|').map(function(x){return '<li>'+tkText(x)+'</li>'}).join('')+'</ul>'+tkSig(u,t)+'</div>';return}
    body+='<div class="tk-c" style="margin-left:'+Math.min(c[0],6)*1.4+'em">'+tkText(txt)+tkSig(u,t,c[4]==='u')+'</div>';
  });
  if(T.cl){var ct=t+Math.round((T.cl[2]||48)*36e5);return h+'<div class="tk-closed"><div class="tk-ch">The following discussion is closed. Please do not modify it. Subsequent comments should be made in a new section.</div><p>'+tkText(T.cl[0])+tkSig(ctx.u(T.cl[1]),ct)+'</p>'+body+'<div class="tk-ch">The discussion above is closed. Please do not modify it.</div></div>'}
  return h+body;
}
/* ---- hand-written discussions for the main articles ---- */
var TK_SPECIAL={
 'home':function(){return [
  {h:'Errors in In the news',d:'2046-07-20 23:41',c:[[0,'Pitchside Pedant',"The ITN blurb says Australia beat the United States 23–16 {{tq|after extra time}}. The IGA term is overtime, and the article and the match report both use it. Could an admin fix this before it goes out to another time zone?"],[1,'Hermes1907',"{{done}} Changed to {{tq|after overtime}}. Thanks.",0.3],[2,'Pitchside Pedant',"Thanks. Also, ''first title'' should probably be ''first World Cup title'', since Australia have won the MGC championship several times.",0.4],[3,'Hermes1907',"Fair point, changed that too.",0.5]]},
  {h:'Why is New Zealand not in the 2046 World Cup article on the main page?',d:'2046-06-12 08:15',c:[[0,'@ip',"NZ won every qualifier and there not even mentioned. this site is biased toward Australia",null,'u'],[1,'Kestrel-NZ',"I understand the frustration (believe me), but the Main Page only links the tournament. New Zealand's exit is covered in [[#ctrv-mgc-2045-qualifying|New Zealand's 2045 qualifying exit]], which was on the Main Page in December.",3],[1,'Gridiron Archivist',"Also, the Main Page is put together from articles that are nominated and reviewed; anyone can nominate one for Did you know or In the news.",6]]},
  {h:'Main Page redesign (December 2046)',d:'2046-12-15 12:05',c:[[0,'Gridiron Archivist',"The new layout is now live. The changes are: a single column on phones, the featured article and In the news side by side on wide screens, and the confederation links moved to the left. Comments and bug reports here, please."],[1,'Midfield Stripe',"Looks much cleaner. The On this day box was cut off on my phone for a while but it seems fine after a reload.",2],[2,'Gridiron Archivist',"That was the old style sheet being cached. Should be fine now.",1],[1,'Statto Lucía',"'''Support''' keeping it. One request: can the IGA ranking box link to the full table rather than the 2046 edition?",5],[2,'Gridiron Archivist',"{{done}}",1.5],[1,'Coffin Corner',"Is there a way to bring back the list of recent changes on the right? I used it every day.",20],[2,'Hermes1907',"It's one click away under Tools now. I don't think it belongs on the Main Page itself, but others may disagree.",3]]}
 ]},
 'iga':function(){return [
  {h:'Number of members',d:'2035-06-02 14:20',c:[[0,'Statto Lucía',"The lead still says 246 members. After this year's congress approved the split of the Caribbean Netherlands and of Saint Helena, Ascension and Tristan da Cunha, it is 250. I'll update the lead and the infobox unless anyone objects."],[1,'Gridiron Archivist',"Go ahead. Please also add a footnote saying the two former members are counted as dissolved, otherwise someone will add 252.",4],[2,'Statto Lucía',"{{done}} Both.",20]]},
  {h:"'Gridiron' or 'American football'?",d:'2027-03-11 10:02',c:[[0,'@ip',"Everyone else calls this sport american football, why does the article use gridiron?"],[1,'Fourth&Long',"Because the IGA itself does. Its statutes use ''gridiron'' throughout, and most of its members' federations do too. The first sentence of the lead explains this.",5],[2,'Touchback88',"There was a long discussion about this in Archive 1 and the consensus was to follow the governing body's own usage. Nothing has changed since then.",9]]},
  {h:'Mercy rule in the lead?',d:'2041-02-18 19:44',c:[[0,'Two-Point Try',"The mercy rule (leads capped at about 35 points) is one of the most distinctive things about the international game. Should it be mentioned in the lead rather than only in the [[#iga-rules|Laws]] article?"],[1,'Pitchside Pedant',"I'd say no: the lead should summarise the organisation, not the laws of play. A sentence in the Competitions section would be fine.",7],[2,'Two-Point Try',"Fair enough, added a sentence there.",26]]}
 ]},
 'iga-rules':function(){return [
  {h:'Mercy rule wording',d:'2038-07-02 09:30',c:[[0,'Pitchside Pedant',"The article says a lead is {{tq|capped at about 35 points}}. ''About'' is doing a lot of work there. Is the cap 35 or not?"],[1,'Statto Lucía',"The law gives the referee some discretion: play stops when the margin reaches 35 or more and the trailing team cannot reach the end zone before time runs out, so you do see 36- and 38-point margins. That is why the article says ''about''.",3],[2,'Pitchside Pedant',"Then that should be explained in a note. I've added one, please check it.",5],[3,'Statto Lucía',"Looks right to me.",2]]},
  {h:'Video review of boundary calls',d:'2046-10-04 16:12',c:[[0,'Kestrel-NZ',"After the [[#ctrv-sapporo-2046|Sapporo protest]] the congress made video review of boundary calls compulsory from 2047. Shall we add it now or wait until it is in force?"],[1,'Gridiron Archivist',"Add it now with the date it takes effect. The congress decision is already published.",4],[1,'Midfield Stripe',"Agree. I'd also mention the new [[#iga-committees|Match Review Panel]] in the Officials section.",11]]}
 ]},
 'iga-ranking':function(){return [
  {h:'Methodology section is too technical',d:'2039-01-22 11:05',c:[[0,'RedZoneReader',"The Methodology section is a wall of formulae. Can someone explain in plain English how a team gains or loses points?"],[1,'Statto Lucía',"I'll have a go. Short version: each match moves points from the loser to the winner, more if the result was unexpected and more in World Cup matches than in friendlies.",6],[2,'RedZoneReader',"That is exactly the sentence the section needs. Thank you.",3]]},
  {h:'Why is Mexico first?',d:'2046-12-02 18:40',c:[[0,'@ip',"Australia won the world cup, how are Mexico number 1???",null,'u'],[1,'Statto Lucía',"The ranking is based on all matches over the last four years, not only the World Cup. Mexico finished third in 2046 and won almost all their other matches; Australia lost twice in the group stage and only became champions in the knockout rounds. Australia are fourth.",2],[2,'OaxacaPunter',"And Mexico also won the [[#iga-wc2038|2038 World Cup]], although that is outside the period now.",5]]}
 ]},
 'iga-wchist':function(){return [
  {h:'Flag icons in the list of finals',d:'2036-05-14 13:00',c:[[0,'Midfield Stripe',"Per the manual of style on icons, flags should not be used in prose, but they are fine in the table of finals. Someone has added them to every sentence in the History section, which makes it hard to read. I'm going to remove them from the prose."],[1,'Esbjerg Endzone',"Agree, they are distracting.",3],[1,'@ip',"the flags help people see the countries quickly",18,'u'],[2,'Midfield Stripe',"They do in tables, which is why they stay there.",4]]},
  {h:'Most titles',d:'2046-07-21 08:22',c:[[0,'Two-Point Try',"With Australia's win the United States are still out in front with four titles (2006, 2018, 2026 and 2034). Mexico and Canada have two each. I've updated the infobox."],[1,'OaxacaPunter',"And the United States have now lost three finals (2022, 2038 and 2046), which is also a record. Might be worth a line in Records.",5],[2,'Statto Lucía',"It is already in [[#iga-wcrecords|World Cup records and statistics]]; I'll add a link.",4]]}
 ]},
 'iga-wc2030':function(){return [
  {h:'Featured article review',d:'2040-09-03 10:00',c:[[0,'Gridiron Archivist',"This was promoted in 2032 and much of the prose has not been touched since. The Venues section has no sources. Unless someone wants to work on it I'll nominate it for review next month."],[1,'Statto Lucía',"I'll take the Venues section. The attendance figures are all in the IGA technical report.",6],[2,'Gridiron Archivist',"Thank you. That was the only real problem.",30],[1,'Hermes1907',"Review closed: kept as a featured article.",400]]}
 ]},
 'iga-wc2038':function(){return [
  {h:'Palestine in the lead?',d:'2038-07-01 21:10',c:[[0,'Sahel Sweep',"Palestine's qualification and their two group wins were among the main stories of the tournament. Should they be in the lead?"],[1,'Gridiron Archivist',"One sentence in the lead seems fair: they reached the round of 32 at their first World Cup and lost 24–20 to [[Japan]]. Most of the coverage we cite mentions them.",3],[2,'Pitchside Pedant',"Fine by me, as long as the lead does not grow a sentence for every debutant.",8]]},
  {h:'Mercy rule in Canada v Palestine',d:'2038-06-20 07:45',c:[[0,'@ip',"Canada 35 Palestine 0, so was the game stopped early?"],[1,'Statto Lucía',"Yes, the mercy rule ended it in the fourth quarter once the margin reached 35. The match article says so.",4]]}
 ]},
 'iga-wc2042':function(){return [
  {h:'Record number of debutants',d:'2042-06-09 12:30',c:[[0,'Statto Lucía',"I've added that the 20 debutants are a record; the old record was 17 in 2010. Source is the IGA's own tournament guide."],[1,'Esbjerg Endzone',"Is [[Belgium]] really a debutant? I remember them in a play-off before.",5],[2,'Statto Lucía',"They reached play-offs but never the finals. The [[#iga-wcdebuts|list of debutants]] has every team's first appearance.",3]]},
  {h:'Two debutants in the top four',d:'2042-07-14 22:05',c:[[0,'Nkemdirim.O',"[[Kazakhstan]] finished third and [[Belgium]] fourth, both at their first World Cup. Has a debutant done that before?"],[1,'Statto Lucía',"Apart from the first edition in 2002, when everyone was a debutant, only [[Canada]] in 2006, who were runners-up. So Kazakhstan's third place is the best debut since then. I'll add it with the source.",4],[2,'Nkemdirim.O',"Great, thanks.",2]]},
  {h:'GA review',d:'2043-02-10 09:00',c:[[0,'Gridiron Archivist',"I'm reviewing this for good article status. Main points: the Background section repeats the qualifying article, the final needs a better source than a live blog, and the lead should mention the 27–23 score."],[1,'Ballon d’Ovale',"I've trimmed Background and replaced the live blog with the IGA match report.",30],[2,'Gridiron Archivist',"Thanks, all done. Passing.",48]]}
 ]},
 'iga-wc2046':function(){return [
  {h:'Third-placed team wins the title',d:'2046-07-20 21:40',c:[[0,'Tuilagi99',"Australia lost to Jamaica and Serbia in Group C and only went through as one of the best third-placed teams. Is this the first time a third-placed team has won the World Cup?"],[1,'Statto Lucía',"Best third-placed teams have only gone through since 2030, so it is the first time in four editions. I'd word it that way rather than ''first time ever''.",2],[2,'Tuilagi99',"Agreed, that is fairer. Added.",3]]},
  {h:'"Disallowed touchdown" or "ruled out of bounds"?',d:'2046-07-06 10:15',c:[[0,'Pitchside Pedant',"The Japan v Australia section says Japan had {{tq|a touchdown disallowed}}. The referee ruled that the receiver had stepped out of bounds before the catch, so strictly no touchdown was ever awarded. Suggest {{tq|a catch in the end zone ruled out of bounds}}."],[1,'Kestrel-NZ',"Every source calls it a disallowed touchdown, though, including the IGA's own appeals panel decision. I'd keep the common wording and explain the ruling in the next sentence, which the article already does.",4],[2,'Pitchside Pedant',"Fair enough, if the panel uses it.",6],[1,'@ip',"it WAS a touchdown, everyone saw the replay",9,'u'],[2,'Hermes1907',"The article reports what the referee ruled and what the appeals panel decided. Opinions on the replay belong on a forum, not here.",2]]},
  {h:'Holders out in the round of 32',d:'2046-06-30 06:02',c:[[0,'Ballon d’Ovale',"Can we avoid ''France collapsed''? They lost 24–7 to the United States after a dispute with their federation; the [[#ctrv-france-2046|French squad dispute]] article explains it. Neutral wording please."],[1,'Coffin Corner',"Reworded to {{tq|lost 24–7 to the United States in the round of 32}}.",1],[2,'Ballon d’Ovale',"Thank you.",1]]},
  {h:'Requested move 3 August 2046',d:'2046-08-03 15:00',c:[[0,'Hashmark Harriet',"[[#iga-wc2046|2046 IGA World Cup]] → 2046 IGA World Cup (Japan) – Clarify the host in the title, as some sources call it the Tokyo World Cup."],[1,'Gridiron Archivist',"'''Oppose'''. No other edition has the host in the title and there is only one 2046 IGA World Cup.",3],[1,'Statto Lucía',"'''Oppose''' per Gridiron Archivist; the title is already unambiguous.",5],[1,'Midfield Stripe',"'''Oppose''', unnecessary disambiguation.",20]],cl:['The result of the move request was: \'\'\'not moved\'\'\'. Unanimous opposition.','Hermes1907',150]}
 ]},
 'iga-wc2046-qual':function(){return [
  {h:'New Zealand and points difference',d:'2045-09-29 08:40',c:[[0,'Kestrel-NZ',"The MGC section says New Zealand {{tq|failed to qualify}}. They won every match. I'd like the article to say clearly that they finished third among the group winners on points difference, and that Australia played their last match seven months later knowing what they needed."],[1,'Tuilagi99',"The second part is in the sources (the New Zealand federation said it, and the appeals panel addressed it), so it can go in with attribution. ''Knowing what they needed'' is a fact, the schedule was public.",3],[2,'Kestrel-NZ',"Thanks. I'll draft it here first.",1],[3,'Kestrel-NZ',"{{tq|New Zealand won all three of their matches in February 2045 but finished third among the eight group winners on points difference. Australia, whose group was played in September, needed to win their last match by 13 points and won 49–14.}}",20],[4,'Tuilagi99',"Good, that is neutral. Add it.",4]]},
  {h:'Five debutants',d:'2045-12-01 12:00',c:[[0,'Nkemdirim.O',"The debutants are Ethiopia, Turkmenistan, Kyrgyzstan, Comoros and the Maldives. The table only has four flags; Comoros is missing."],[1,'Statto Lucía',"{{done}} Fixed.",2]]}
 ]},
 'iga-wcdebuts':function(){return [
  {h:'Should play-off losers be listed?',d:'2042-08-01 10:00',c:[[0,'Touchback88',"Some teams reached the intercontinental play-off several times before debuting. Worth a column?"],[1,'Statto Lucía',"I'd rather not, the list is about appearances at the finals. A footnote for the most notable cases would be fine.",6]]}
 ]},
 'iga-gov':function(){return [
  {h:'2045 election: "disqualified" or "barred"?',d:'2045-05-20 17:00',c:[[0,'Sahel Sweep',"The 2045 paragraph says Daniel Kiprotich was {{tq|disqualified}}, which is the Ethics Committee's word. The Kenyan federation calls it an exclusion without a hearing. Can we give both views?"],[1,'Gridiron Archivist',"We can attribute the Kenyan view, but the article has to use the committee's term for what formally happened. I've added a sentence with the federation's statement.",5],[2,'Sahel Sweep',"That works. Thanks.",3]]}
 ]},
 'iga-members':function(){return [
  {h:'Map colours',d:'2031-02-14 13:00',c:[[0,'Esbjerg Endzone',"Now that the UAFA has split, the map still shows Africa in one colour."],[1,'Gridiron Archivist',"I've uploaded a new version with the UGOA and EAGU in different colours.",8]]},
  {h:'Territories created in 2035',d:'2035-07-01 09:00',c:[[0,'Statto Lucía',"Added Bonaire, Sint Eustatius, Saba, Saint Helena, Ascension Island and Tristan da Cunha, and marked the two former members as dissolved. The count is now 250."],[1,'Pitchside Pedant',"Thanks. The sort order put Saba before Saint Helena; I've fixed it.",3]]}
 ]},
 'iga-leagues':function(){return [
  {h:'Are all these leagues notable?',d:'2046-12-19 09:20',c:[[0,'Pitchside Pedant',"Very impressive work, but do we really need a full article on the Tokelau league? It has three clubs."],[1,'Gridiron Archivist',"The project's view so far is that every national top division is notable, like the national teams. The small ones are short, which seems right.",2],[2,'Pitchside Pedant',"Fair enough. Season articles for the smallest leagues might be overkill, though.",4]]}
 ]},
 'conf-UGOA':function(){return [
  {h:'Founding date',d:'2031-01-20 10:30',c:[[0,'Sahel Sweep',"The infobox says 2030, but the founding congress was held in January 2031. The 2030 date is when the UAFA voted to dissolve."],[1,'Statto Lucía',"Agree. Changed to 2031 with a note about the 2030 vote.",5]]},
  {h:'Name',d:'2032-04-02 11:00',c:[[0,'@ip',"what does UGOA stand for, the article never says"],[1,'Sahel Sweep',"It does in the first sentence, but I've bolded it so it is easier to find.",2]]}
 ]},
 'conf-EAGU':function(){return [
  {h:'Split from the UAFA',d:'2031-02-05 16:00',c:[[0,'Nkemdirim.O',"The History section repeats most of [[#ctrv-uafa-split|Split of the UAFA]]. I suggest cutting it to a summary with a link."],[1,'Sahel Sweep',"Agreed, done. Two paragraphs is enough here.",10]]}
 ]},
 'Palestine':function(){return [
  {h:'Home matches before 2015',d:'2029-11-03 14:30',c:[[0,'Hermes1907',"The History section says home matches were played {{tq|abroad}} until 2015. Can we say where? I think most were in [[Jordan]]."],[1,'Line of Scrimmage',"Most were in Amman, a few in Doha and Kuwait City. I've added it with the federation's own history page as the source.",6]]},
  {h:'2038 World Cup',d:'2038-06-27 20:00',c:[[0,'Sahel Sweep',"Updated with the World Cup: a 35–0 loss to Canada, wins over Costa Rica (40–22) and Saudi Arabia (10–0), then a 24–20 loss to Japan in the round of 32."],[1,'Gridiron Archivist',"Thanks. The infobox ''best result'' should now say round of 32 (2038).",2],[2,'Sahel Sweep',"{{done}}",1]]},
  {h:'GA review',d:'2039-04-10 12:00',c:[[0,'Statto Lucía',"Reviewing this one. Generally excellent. Two points: the Observer state status needs a source in the body, not only in the infobox, and the Rivalries section is unsourced."],[1,'Sahel Sweep',"Both fixed, and I've trimmed Rivalries to what the sources support.",48],[2,'Statto Lucía',"Passed. Congratulations.",24]]},
  {h:'Status in the infobox',d:'2044-09-12 09:10',c:[[0,'@ip',"Why does the infobox say observer state? They play in qualifying like everyone else."],[1,'Midfield Stripe',"''Observer state'' is the IGA's membership category for Palestine and it has full playing rights. The article explains this in the Membership section, linked from the infobox.",3]]}
 ]},
 'Australia':function(){return [
  {h:'2046 World Cup',d:'2046-07-20 14:02',c:[[0,'Tuilagi99',"World champions! Updated the infobox, the lead and the World Cup record. Please check the final score: 23–16 after overtime."],[1,'Statto Lucía',"Correct. I've also added G. King as the tournament's most valuable player.",3],[1,'Kestrel-NZ',"Congratulations, through gritted teeth. Please make sure the article mentions how Australia qualified, it is part of the story.",10],[2,'Tuilagi99',"It is in the qualifying section with a link to the controversy article. Fair point though.",4]]},
  {h:'Head coach',d:'2046-09-02 08:30',c:[[0,'Coffin Corner',"N. Aziz has left after the World Cup; F. Kato has been appointed. Updated."],[1,'Hermes1907',"Thanks. A source would help, as head coach changes are often vandalised.",4],[2,'Coffin Corner',"Added the federation's announcement.",2]]}
 ]},
 'France':function(){return [
  {h:'2046 World Cup',d:'2046-06-30 07:00',c:[[0,'Ballon d’Ovale',"Added the round of 32 defeat and a short summary of the squad dispute, with a link to [[#ctrv-france-2046|French squad dispute (2046)]]. I've kept it to two sentences here."],[1,'Esbjerg Endzone',"Good. I. Zieliński's resignation should go in the Head coaches section too.",5],[2,'Ballon d’Ovale',"{{done}}, and T. Sow added as his successor.",30]]},
  {h:'Nickname',d:'2043-03-01 10:00',c:[[0,'@ip',"Les Bleus is the football team, is it used for gridiron too?"],[1,'Ballon d’Ovale',"Yes, it is used by the federation and the press for all national teams.",5]]}
 ]},
 'Japan':function(){return [
  {h:'Hosting in 2046',d:'2043-11-20 09:15',c:[[0,'Hashmark Harriet',"Added the hosting vote. Should the allegations be in this article or only in [[#ctrv-wc2046-hosting|2046 World Cup hosting vote]]?"],[1,'Gridiron Archivist',"One sentence here with a link. The details belong in the main article.",6]]},
  {h:'Sapporo',d:'2046-07-07 12:00',c:[[0,'@ip',"the article should say japan were robbed",null,'u'],[1,'Hermes1907',"The article describes the protest and the appeals panel's decision; see [[#ctrv-sapporo-2046|Sapporo protest]]. It can't take sides.",2]]}
 ]},
 'New-Zealand':function(){return [
  {h:'2045 qualifying',d:'2045-09-30 10:00',c:[[0,'Kestrel-NZ',"Added the qualifying exit with a link to [[#ctrv-mgc-2045-qualifying|New Zealand's 2045 qualifying exit]]. I've tried hard to keep it neutral, so other eyes welcome."],[1,'Tuilagi99',"Reads fine to me. Maybe mention that the MGC changed its format for 2050 as a result?",5],[2,'Kestrel-NZ',"Good idea, added.",3]]}
 ]},
 'United-States':function(){return [
  {h:'Most successful team',d:'2034-07-25 18:00',c:[[0,'@ip',"Lead should say the US is the best team in the world",null,'u'],[1,'Fourth&Long',"The lead says they have won the most World Cups (four), which is a fact with a source. ''Best'' is an opinion.",3]]},
  {h:'Three lost finals',d:'2046-07-21 09:00',c:[[0,'Two-Point Try',"Added that 2046 was their third lost final, after 2022 and 2038."],[1,'Statto Lucía',"And their first final lost in overtime. Added.",5]]}
 ]},
 'Kazakhstan':function(){return [
  {h:'Third place in 2042',d:'2042-07-14 23:00',c:[[0,'Nkemdirim.O',"Added the third-place win over Belgium, 10–7. Third place on debut is the best debut since Canada in 2006."],[1,'Esbjerg Endzone',"Wow. Has a source for that comparison been added?",4],[2,'Nkemdirim.O',"Yes, the IGA tournament review.",2]]}
 ]},
 'England':function(){return [
  {h:'Back-to-back World Cups',d:'2028-02-01 13:30',c:[[0,'Pitchside Pedant',"The hosting section should say plainly that England hosted both the 2022 and 2026 World Cups, and link the [[#ctrv-england-bids|bidding scandal]] article. At the moment you have to read three paragraphs to find out."],[1,'Line of Scrimmage',"Restructured it. The Varga report findings are now one sentence with a link.",8]]},
  {h:'2027 Global Challenge',d:'2027-10-10 15:20',c:[[0,'Hermes1907',"''Boycott'' or ''withdrawal''? The federation called it a withdrawal."],[1,'Line of Scrimmage',"Almost every source uses boycott, and the [[#ctrv-gc2027-boycott|main article]] is titled that way. We can note the federation's wording.",5]]}
 ]}
};
var TK_CTRV={
 'lima-affair':[{h:'Title',d:'2014-02-11 10:00',c:[[0,'Hermes1907',"Should this be at ''Castellane affair''? Some sources use that name."],[1,'Gridiron Archivist',"''Lima affair'' is used by most English-language sources. The other name is in the lead and redirects here.",6]]},{h:'BLP concerns',d:'2013-07-01 12:00',c:[[0,'Pitchside Pedant',"Several sentences describe what Lima ''knew''. Unless a source says so, we should describe what the inquiry found, not what she knew."],[1,'Hermes1907',"Agreed. I've reworded them to attribute each finding to the Brecht inquiry.",10]]}],
 'england-bids':[{h:'Neutrality of the lead',d:'2028-05-19 09:30',c:[[0,'Line of Scrimmage',"The lead says grants were {{tq|used to buy votes}}. The Varga report said they were used {{tq|to win votes}}, which is not the same thing. Please stick to the report's wording."],[1,'Hermes1907',"Changed to the report's wording.",3]]}],
 'uafa-split':[{h:'Split or dissolution?',d:'2031-03-01 11:00',c:[[0,'Sahel Sweep',"The UAFA formally dissolved itself, so should the title be ''Dissolution of the UAFA''?"],[1,'Nkemdirim.O',"Sources overwhelmingly say split. The dissolution was the legal mechanism, and the article says so.",6],[2,'Sahel Sweep',"Fair, leaving it.",4]]},{h:'GA nomination',d:'2032-10-12 10:00',c:[[0,'Statto Lucía',"Passing this as a good article. A balanced account of a messy story, well sourced."],[1,'Sahel Sweep',"Thanks for the review.",5]]}],
 'presidential-elections':[{h:'2045 election',d:'2045-05-21 08:00',c:[[0,'Sahel Sweep',"Kenya's walk-out is mentioned, but not their reason. Their statement called the disqualification {{tq|a verdict delivered before a hearing}}. Can that go in?"],[1,'Gridiron Archivist',"Yes, attributed. Added.",4]]}],
 'territories-2035':[{h:'Population threshold',d:'2035-04-11 12:30',c:[[0,'Statto Lucía',"The article should give the threshold that was proposed and the vote on it."],[1,'Pitchside Pedant',"Agreed; the congress minutes have the figures. Added to the Vote section.",9]]}],
 'palestine':[{h:'Scope of this article',d:'2038-08-10 10:00',c:[[0,'Midfield Stripe',"This article is about Palestine's place in the IGA: membership, venues and results. Wider political matters are out of scope and should be left to other works. I've removed two paragraphs that were not about gridiron."],[1,'Hermes1907',"Agree with keeping the scope narrow.",3]]}],
 'noumea-fixing':[{h:'Naming players',d:'2023-02-02 14:00',c:[[0,'Hermes1907',"Please do not name players who were questioned but never charged. I've removed two names under the biographies policy."],[1,'Tuilagi99',"Agreed.",5]]}],
 'gc2027-boycott':[{h:'Boycott or withdrawal',d:'2027-10-11 09:00',c:[[0,'Line of Scrimmage',"The English federation calls it a withdrawal. The article now says {{tq|the federation described its decision as a withdrawal}}."],[1,'Hermes1907',"Good.",6]]}],
 'wc2046-hosting':[{h:'"Traded" votes',d:'2044-03-19 09:15',c:[[0,'Hashmark Harriet',"The lead said Spain {{tq|proved}} votes were traded. The Ethics Committee found no evidence that any vote changed. Changed to {{tq|alleged}}."],[1,'Esbjerg Endzone',"Correct, thanks. The fines on the two bid team members should stay in the lead, though.",6],[2,'Hashmark Harriet',"They are still there.",2]]}],
 'mgc-2045-qualifying':[{h:'Title',d:'2045-12-20 09:00',c:[[0,'Tuilagi99',"Is ''exit'' right for a team that won every match? Maybe ''2045 MGC qualifying controversy''."],[1,'Kestrel-NZ',"I'd keep the current title: it is what happened to New Zealand, and the sources focus on them.",3],[2,'Gridiron Archivist',"There's no clear consensus to move it; open a requested move if you want wider views.",20]]}],
 'france-2046':[{h:'"Strike"',d:'2046-06-29 11:45',c:[[0,'Ballon d’Ovale',"Please don't call it a strike. The players did not refuse to play; they missed two training sessions."],[1,'Coffin Corner',"French sources use ''grève'' a lot, but agreed that ''refused to train'' is more precise. Changed.",2]]}],
 'sapporo-2046':[{h:'Disorder section',d:'2046-07-08 09:00',c:[[0,'Pitchside Pedant',"Is it necessary to say Aziz was ''filmed shouting''? Seems tabloid."],[1,'Tuilagi99',"It is the reason for his touchline ban, which is in the IGA ruling. I'd keep it but cite the ruling, not the video.",4],[2,'Pitchside Pedant',"OK with that.",2]]}]
};
/* ---- discussions built from the page's data ---- */
function tkGeneric(r,I,R,start){
  var out=[],pick=function(a){return a[Math.floor(R()*a.length)]};
  function when(y0,y1){var a=Math.max(start,Date.UTC(y0,0,1)),b=Math.min(rcWin()[0]-864e5*3,Date.UTC(y1,11,31));if(b<=a)return null;var t=a+Math.floor(R()*(b-a)/6e4)*6e4;return new Date(t).toISOString().slice(0,16).replace('T',' ')}
  function T(h,d,c,extra){if(!d)return;var o={h:h,d:d,c:c};for(var k in extra)o[k]=extra[k];out.push(o)}
  var nowY=LASTY,cy=new Date(start).getUTCFullYear();
  if(I.k==='team'){
    var t=I.t,n=t.name,A=wcAll().T[n],det=DET.teams&&DET.teams[n],hg=DX.home[n],rk=RANKY[LASTY-1]||{},rk6=RANKY[LASTY]||{};
    var co=MGR.filter(function(m){return m.s.some(function(s){return s[0]===n&&s[2]>=LASTY})})[0];
    if(det&&det.nick)T('Nickname',when(cy,nowY),[[0,'@ip',"Nobody actually calls them "+det.nick+", source?",null,'u'],[1,'$1',"The federation's website and "+pick(RC_PUBS)+" both use it. I've added a second source to the infobox.",4],[2,'@ip',"ok fair enough",20,'u']]);
    if(rk[n]&&rk6[n]&&rk[n]!==rk6[n])T('IGA ranking in the infobox',when(LASTY,LASTY),[[0,'$2',"The infobox still had "+ord(rk[n])+" from last year. The latest table has "+n+" "+ord(rk6[n])+"."],[1,'$1',"{{done}} Thanks. The bot normally updates it after each release.",3]]);
    if(hg&&hg.grounds&&hg.grounds.length>1)T('Home ground',when(Math.max(cy,2030),nowY),[[0,'$3',"The infobox lists "+hg.name+", but several recent qualifiers were played at "+hg.grounds[hg.grounds.length-1].n+" in "+hg.grounds[hg.grounds.length-1].c+". Should both be in the infobox?"],[1,'$1',"I'd keep the national stadium in the infobox and list the others in the Home grounds section, which is what most team articles do.",6],[2,'$3',"Makes sense.",3]]);
    if(A){var ys=Object.keys(A.ap).map(Number).sort(),f=ys[0];
      if(f>2002)T('First World Cup appearance',when(Math.max(cy,f),nowY),[[0,'@ip',"Article says first world cup was "+f+", i thought they played in "+(f-4)+"?"],[1,'$2',"They did not qualify in "+(f-4)+". "+f+" is right, see the [[#iga-wcdebuts|list of debutants]].",5]]);
      if(A.best&&A.best.f==='Champions')T('Lead',when(A.best.y,nowY),[[0,'$1',"Should the lead mention the "+A.best.y+" World Cup title in the first paragraph?"],[1,'$2',"Yes, it is the most important fact about the team. Moved it up.",8]]);
      else if(A.best)T('Best World Cup result',when(Math.max(cy,A.best.y),nowY),[[0,'$2',"Added "+A.best.f.toLowerCase()+" ("+A.best.y+") as the best World Cup result in the infobox."],[1,'$3',"Thanks. That matches the IGA's records.",12]]);
    }
    if(co){var sp=co.s.filter(function(s){return s[0]===n})[0];if(sp[1]>=cy)T('Head coach',when(sp[1],nowY),[[0,'$3',"Is "+co.n+" still head coach? There were reports the contract would not be renewed."],[1,'$1',"Still in charge according to the IGA's latest list. If that changes we'll need a source before updating.",9]])}
    if(det&&det.kit)T('Kit colours',when(cy,nowY),[[0,'Midfield Stripe',"The infobox kit is "+det.kit[0].toLowerCase()+" and "+det.kit[1].toLowerCase()+". Do we have a source for the away colours?"],[1,'$2',"The federation's kit announcement. Added.",30]]);
    if(t.born)T('Results before 2035',when(2035,nowY),[[0,'$2',"Should the results of the "+t.born+" before 2035 be listed here?"],[1,'Statto Lucía',"No: the IGA treats "+n+" as a new member from 2035, and the earlier results belong to [["+t.born+"]]. A short history paragraph with a link is enough.",5]]);
    if(I.imp>=2&&R()<.5)T('Semi-protected edit request on '+rcDay(tkMs(when(2036,nowY)||'2040-01-01 00:00')),when(2036,nowY),[[0,'@ip',"Please change the number of World Cup appearances in the infobox, it is wrong."],[1,'$1',"{{notdone}} please say what it should be and give a reliable source that supports the change.",7]],{req:1});
    if(I.imp>=3&&R()<.6)T('External links modified',when(2040,nowY),[[0,'CiteCheckBot',"Hello fellow editors, I have just modified one external link on "+pgTitle(r)+". Please take a moment to review my edit. I added an archive copy to one IGA media link that was dead. When you have finished reviewing my changes, you may set the checked parameter below to true. Cheers."]]);
  }
  else if(I.k==='player'&&I.p){
    var p=I.p,S=p.n.split(' ').slice(-1)[0],e0=p.e[0][0];
    if(R()<.5)T('Date of birth',when(Math.max(cy,e0),nowY),[[0,'$2',"Only the year ("+p.b+") is given. Does anyone have a full date of birth?"],[1,'$1',"The IGA squad list only gives the year. We shouldn't add a full date without a published source.",6]]);
    if(p.e.length===1&&R()<.6)T('Notability',when(Math.max(cy,e0),nowY),[[0,'Pitchside Pedant',"Does a single World Cup appearance make "+S+" notable?"],[1,'Gridiron Archivist',"Under the current sports guideline, yes: playing in a World Cup match is enough. The article could use another source though.",5]]);
    if(R()<.35)T('Position',when(Math.max(cy,e0),nowY),[[0,'@ip',S+" is listed as "+p.pos+" but played somewhere else in the "+p.e[p.e.length-1][0]+" world cup",null,'u'],[1,'$1',"The IGA squad list gives "+p.pos+", which is what we follow.",8]]);
    if(R()<.3)T('Full name',when(Math.max(cy,e0),nowY),[[0,'$3',"The article only gives the initial. Is the first name known?"],[1,'$2',"The federation only publishes initials in squad lists, so we follow the sources.",10]]);
  }
  else if(I.k==='match'){
    var mm=r.match(/^gm-(\w+)-(\d+)$/),sp2=mm&&compSpec(mm[1]),g=sp2&&sp2.G[+mm[2]],y=cy;
    if(g){var x=g.r,mg=Math.abs(x[2]-x[3]);
      if(mg>=35)T('Mercy rule',when(y,nowY),[[0,'@ip',"Was this game stopped early? "+x[2]+"–"+x[3]+" seems like the mercy rule."],[1,'$1',"Yes, the mercy rule ended the match once the margin reached 35. I've added a sentence.",3]]);
      if(x[4])T('Overtime',when(y,nowY),[[0,'$2',"The infobox has (OT) but the summary does not say how the match was decided in overtime."],[1,'$1',"Added a sentence from the match report.",6]]);
      if(R()<.35)T('Score',when(y,y+1),[[0,'@ip',"score is wrong it was "+(x[2]+3)+"-"+x[3],null,'u'],[1,'$1',"The official match report has "+x[2]+"–"+x[3]+".",2]]);
      if(R()<.25&&!/^gm-wc/.test(r))T('Merge into tournament article?',when(y,nowY),[[0,'Pitchside Pedant',"This match does not seem to have coverage beyond the tournament. Merge into "+(sp2.title||'the tournament article')+"?"],[1,'$2',"'''Oppose''' – every match in the competition has a page, which is how the project organises them.",8],[1,'Gridiron Archivist',"'''Oppose''', per above.",12]],{cl:["The result of this discussion was '''not merged'''.",'Hermes1907',100]});
    }
  }
  else if(I.k==='wc'&&I.y){
    var E=wcEds().filter(function(e){return e.y===I.y})[0];
    var mv=rcOld(r).L.filter(function(e){return e.null==='move'})[0];
    if(mv){var md=new Date(mv.t-12*864e5).toISOString().slice(0,16).replace('T',' ');T('Requested move '+rcDay(tkMs(md)),md,[[0,'Gridiron Archivist',I.y+" World Cup (gridiron) → "+I.y+" IGA World Cup – The tournament's official name is the IGA World Cup, and the other editions already use this form."],[1,'Statto Lucía',"'''Support''', consistent with the other editions.",5],[1,'Fourth&Long',"'''Support''' per nomination.",30]],{cl:["The result of the move request was: '''moved'''.",'Hermes1907',200]})}
    if(E)T('Final',when(I.y,nowY),[[0,'$2',"The final section should give the score in the first sentence: "+E.champ+" "+Math.max(E.f[2],E.f[3])+"–"+Math.min(E.f[2],E.f[3])+" "+E.runner+(E.f[4]?" after overtime":"")+"."],[1,'$1',"Agreed, moved it up.",4]]);
    T('Attendance total',when(I.y,nowY),[[0,'Statto Lucía',"The attendance total in the infobox does not match the sum of the venue table. The table is from the IGA report; I'll correct the infobox."],[1,'$3',"Thanks, I think the infobox figure was a press release from before the final.",6]]);
  }
  else if(I.k==='coach'&&I.m){
    var s=I.m.s[I.m.s.length-1];
    T('Nationality',when(cy,nowY),[[0,'@ip',"what country is "+I.m.n+" from?"],[1,'$1',"Not stated in our sources. The article only says which teams the coach managed.",6]]);
    if(s[2]<=LASTY)T('Left or sacked?',when(Math.min(LASTY,s[2]),nowY),[[0,'$2',"The article says the spell with "+s[0]+" ended in "+s[2]+". Was it a resignation or a dismissal?"],[1,'$3',"The federation's statement only says the contract ended. Let's not guess.",9]]);
  }
  else if(I.k==='stadium'&&I.s){
    T('Capacity',when(cy,nowY),[[0,'$1',"Is "+I.s.cap.toLocaleString('en-US')+" the capacity for gridiron or for other sports? Some stadiums have different figures."],[1,'$2',"It is the figure the IGA uses for international matches.",7]]);
    if(I.s.top&&I.s.top[0])T('Record attendance',when(+I.s.top[0][3].slice(0,4),nowY),[[0,'Statto Lucía',"Added the record attendance for an IGA match: "+I.s.top[0][2].toLocaleString('en-US')+" on "+fdate(I.s.top[0][3])+"."]]);
  }
  else if(I.k==='ref'&&I.rf){T('Notable matches',when(cy,nowY),[[0,'$1',"Should we list every World Cup match, or only knockout matches?"],[1,'$2',"Knockout matches and finals. The full list is in the referees article.",8]])}
  else if(I.k==='year'){
    T('Scope',when(cy,nowY),[[0,'Pitchside Pedant',"What belongs in this article? At the moment it includes some club results."],[1,'Gridiron Archivist',"International matches, IGA decisions and congresses. Club results belong in the league articles.",5]]);
    if(R()<.5)T('Deaths',when(cy,nowY),[[0,'$1',"I've removed two names from Deaths that have no article and no source."],[1,'$2',"Good call.",3]]);
  }
  else if(I.k==='conf'){
    T('Number of members',when(cy,nowY),[[0,'Statto Lucía',"The infobox count should match the members table. I've updated it."],[1,'$1',"Thanks.",4]]);
  }
  else if(I.k==='ctrv'){
    T('Neutral point of view',when(cy,nowY),[[0,'$1',"Some of the Reactions section reads as one-sided. I've added the IGA's response."],[1,'$2',"That improves it, thanks.",9]]);
  }
  else {
    if(R()<.5)T('Sources',when(cy,nowY),[[0,'$1',"Most of this article is sourced only to the IGA. Independent sources would help."],[1,'$2',"I'll look through the press archive.",20]]);
    if(R()<.3)T('Lead too long',when(cy,nowY),[[0,'Midfield Stripe',"The lead has grown to four paragraphs. I've moved the detail into the body."],[1,'$1',"Much better.",6]]);
  }
  return out;
}
function viewTalk(r){
  var X=rcBuild(),O=rcOld(r),I=O.I,R=rcRand(rcHash('talk:'+r)),reg=rcRegulars(r);
  var revs=rcPageRevs(r),size=revs.length?revs[0].size:I.size,start=revs.length?revs[revs.length-1].t:Date.UTC(2020,0,1);
  var t=pgTitle(r);
  var h='<h1 class="t">Talk:'+esc(t)+'</h1><p class="sub">From IGAwiki, the free gridiron encyclopedia</p>';
  var ctr=r.match(/^ctrv-(.+)$/);
  var threads=(TK_SPECIAL[r]?TK_SPECIAL[r]():[]).concat(ctr&&TK_CTRV[ctr[1]]?TK_CTRV[ctr[1]]:[]);
  if(!TK_SPECIAL[r]||I.k==='team')threads=threads.concat(tkGeneric(r,I,R,start));
  var now=X.now,seen={};
  threads=threads.filter(function(T){var d=tkMs(T.d);if(seen[T.h]||d>now-36e5||d<start-864e5*30)return false;seen[T.h]=1;return true}).sort(function(a,b){return tkMs(a.d)-tkMs(b.d)});
  var ips={};
  var ctx={r:r,R:R,ips:{},u:function(u){if(u==='@ip'){return ctx.ips[u]||(ctx.ips[u]=rcIP(R))}var m=u.match(/^\$(\d)$/);return m?reg[+m[1]-1]:u}};
  var arch=I.imp>=4||TK_SPECIAL[r]&&I.imp>=3?1+rcHash(r)%3:0;
  if(threads.length>=2||arch)h+=tkHeader(r,arch);
  h+=tkBanners(r,I,size);
  if(I.k==='ctrv')h+=tkNote('This article covers a disputed decision. Please keep discussion to what reliable sources say, attribute opinions to the people who hold them, and read the neutral point of view policy before making large changes.','cs');
  if(r==='Palestine'||ctr&&ctr[1]==='palestine')h+=tkNote('Discussion on this page is limited to the article\u2019s subject: Palestine\u2019s membership of the IGA, its venues and results. Comments on wider political matters will be removed.','cs');
  var itn={'iga-wc2050':'20 July 2050','ctrv-heat-2050':'20 June 2050','iga-wc2046':'20 July 2046','iga-wc2042':'21 July 2042','iga-wc2038':'19 July 2038','ctrv-sapporo-2046':'7 July 2046','ctrv-mgc-2045-qualifying':'12 December 2045','ctrv-presidential-elections':'23 May 2045','Australia':'20 July 2046'};
  if(itn[r])h+=tkNote('A news item involving this article was featured on IGAwiki\u2019s Main Page in the <b>In the news</b> section on '+itn[r]+'.','itn');
  if(I.k==='stadium'&&I.s&&R()<.4)h+=tkNote('A fact from this article appeared on IGAwiki\u2019s Main Page in the <b>Did you know</b> column on '+rcDay(start+Math.floor(R()*((now-start)/864e5))*864e5)+'. The text of the entry was: <i>Did you know \u2026 that '+esc(I.s.n)+' has hosted '+I.s.m+' international matches?</i>','dyk');
  if(I.k==='player'&&I.p&&I.p.e.length===1&&R()<.3)h+=tkNote('This article was nominated for deletion on '+rcDay(start+Math.floor(R()*200)*864e5)+'. The result of the discussion was <b>keep</b>.','afd');
  if(!threads.length)h+='<p class="tk-none">There are no discussions on this page yet. Changes to the article are listed in its <a href="#rchist-'+r+'">revision history</a>.</p>';
  threads.forEach(function(T){h+=tkThread(T,ctx)});
  return h+footer();
}
