import json, random, datetime, os
from paths import P, comp, all_comps
W=json.load(open('/home/claude/wiki/data.json')); EX=json.load(open(P('extra.json')))
CAP={}
for pair in """Afghanistan:Kabul|Albania:Tirana|Algeria:Algiers|American Samoa:Pago Pago|Andorra:Andorra la Vella|Angola:Luanda|Anguilla:The Valley|Antigua and Barbuda:St. John's|Argentina:Buenos Aires|Armenia:Yerevan|Aruba:Oranjestad|Australia:Canberra|Austria:Vienna|Azerbaijan:Baku|Bahamas:Nassau|Bahrain:Manama|Bangladesh:Dhaka|Barbados:Bridgetown|Belarus:Minsk|Belgium:Brussels|Belize:Belmopan|Benin:Porto-Novo|Bermuda:Hamilton|Bhutan:Thimphu|Bolivia:La Paz|Bosnia and Herzegovina:Sarajevo|Botswana:Gaborone|Brazil:Brasília|British Indian Ocean Territory:Diego Garcia|British Virgin Islands:Road Town|Brunei:Bandar Seri Begawan|Bulgaria:Sofia|Burkina Faso:Ouagadougou|Burundi:Gitega|Cabo Verde:Praia|Cambodia:Phnom Penh|Cameroon:Yaoundé|Canada:Ottawa|Caribbean Netherlands:Kralendijk|Cayman Islands:George Town|Central African Republic:Bangui|Chad:N'Djamena|Chile:Santiago|China:Beijing|Cocos (Keeling) Islands:West Island|Colombia:Bogotá|Comoros:Moroni|Cook Islands:Avarua|Costa Rica:San José|Croatia:Zagreb|Cuba:Havana|Curaçao:Willemstad|Cyprus:Nicosia|Czechia:Prague|Côte d'Ivoire:Yamoussoukro|DR Congo:Kinshasa|Denmark:Copenhagen|Djibouti:Djibouti|Dominica:Roseau|Dominican Republic:Santo Domingo|Ecuador:Quito|Egypt:Cairo|El Salvador:San Salvador|England:London|Equatorial Guinea:Malabo|Eritrea:Asmara|Estonia:Tallinn|Eswatini:Mbabane|Ethiopia:Addis Ababa|Falkland Islands:Stanley|Faroe Islands:Tórshavn|Fiji:Suva|Finland:Helsinki|France:Paris|French Guiana:Cayenne|French Polynesia:Papeete|French Southern and Antarctic Lands:Port-aux-Français|Gabon:Libreville|Gambia:Banjul|Georgia:Tbilisi|Germany:Berlin|Ghana:Accra|Gibraltar:Gibraltar|Greece:Athens|Greenland:Nuuk|Grenada:St. George's|Guadeloupe:Basse-Terre|Guam:Hagåtña|Guatemala:Guatemala City|Guernsey:St Peter Port|Guinea:Conakry|Guinea-Bissau:Bissau|Guyana:Georgetown|Haiti:Port-au-Prince|Heard Island and McDonald Islands:Atlas Cove|Honduras:Tegucigalpa|Hong Kong:Hong Kong|Hungary:Budapest|Iceland:Reykjavík|India:New Delhi|Indonesia:Jakarta|Iran:Tehran|Iraq:Baghdad|Ireland:Dublin|Isle of Man:Douglas|Israel:Jerusalem|Italy:Rome|Jamaica:Kingston|Japan:Tokyo|Jersey:Saint Helier|Jordan:Amman|Kazakhstan:Astana|Kenya:Nairobi|Kiribati:Tarawa|Kosovo:Pristina|Kuwait:Kuwait City|Kyrgyzstan:Bishkek|Laos:Vientiane|Latvia:Riga|Lebanon:Beirut|Lesotho:Maseru|Liberia:Monrovia|Libya:Tripoli|Liechtenstein:Vaduz|Lithuania:Vilnius|Luxembourg:Luxembourg|Macau:Macau|Madagascar:Antananarivo|Malawi:Lilongwe|Malaysia:Kuala Lumpur|Maldives:Malé|Mali:Bamako|Malta:Valletta|Marshall Islands:Majuro|Martinique:Fort-de-France|Mauritania:Nouakchott|Mauritius:Port Louis|Mayotte:Mamoudzou|Mexico:Mexico City|Micronesia:Palikir|Moldova:Chișinău|Monaco:Monaco|Mongolia:Ulaanbaatar|Montenegro:Podgorica|Montserrat:Brades|Morocco:Rabat|Mozambique:Maputo|Myanmar:Naypyidaw|Namibia:Windhoek|Nauru:Yaren|Nepal:Kathmandu|Netherlands:Amsterdam|New Caledonia:Nouméa|New Zealand:Wellington|Nicaragua:Managua|Niger:Niamey|Nigeria:Abuja|Niue:Alofi|North Korea:Pyongyang|North Macedonia:Skopje|Northern Ireland:Belfast|Northern Mariana Islands:Saipan|Norway:Oslo|Oman:Muscat|Pakistan:Islamabad|Palau:Ngerulmud|Palestine:Ramallah|Panama:Panama City|Papua New Guinea:Port Moresby|Paraguay:Asunción|Peru:Lima|Philippines:Manila|Pitcairn Islands:Adamstown|Poland:Warsaw|Portugal:Lisbon|Puerto Rico:San Juan|Qatar:Doha|Republic of the Congo:Brazzaville|Romania:Bucharest|Russia:Moscow|Rwanda:Kigali|Réunion:Saint-Denis|Saint Barthélemy:Gustavia|Saint Helena, Ascension and Tristan da Cunha:Jamestown|Saint Kitts and Nevis:Basseterre|Saint Lucia:Castries|Saint Martin:Marigot|Saint Vincent and the Grenadines:Kingstown|Saint-Pierre and Miquelon:Saint-Pierre|Samoa:Apia|San Marino:San Marino|Saudi Arabia:Riyadh|Scotland:Edinburgh|Senegal:Dakar|Serbia:Belgrade|Seychelles:Victoria|Sierra Leone:Freetown|Singapore:Singapore|Sint Maarten:Philipsburg|Slovakia:Bratislava|Slovenia:Ljubljana|Solomon Islands:Honiara|Somalia:Mogadishu|South Africa:Pretoria|South Georgia and the South Sandwich Islands:King Edward Point|South Korea:Seoul|South Sudan:Juba|Spain:Madrid|Sri Lanka:Colombo|Sudan:Khartoum|Suriname:Paramaribo|Sweden:Stockholm|Switzerland:Bern|Syria:Damascus|São Tomé and Príncipe:São Tomé|Taiwan:Taipei|Tajikistan:Dushanbe|Tanzania:Dodoma|Thailand:Bangkok|Timor-Leste:Dili|Togo:Lomé|Tokelau:Fakaofo|Tonga:Nukuʻalofa|Trinidad and Tobago:Port of Spain|Tunisia:Tunis|Turkmenistan:Ashgabat|Turks and Caicos Islands:Cockburn Town|Tuvalu:Funafuti|Türkiye:Ankara|US Virgin Islands:Charlotte Amalie|Uganda:Kampala|Ukraine:Kyiv|United Arab Emirates:Abu Dhabi|United States:Washington|Uruguay:Montevideo|Uzbekistan:Tashkent|Vanuatu:Port Vila|Vatican City:Vatican City|Venezuela:Caracas|Vietnam:Hanoi|Wales:Cardiff|Wallis and Futuna:Mata-Utu|Western Sahara:Laayoune|Yemen:Sana'a|Zambia:Lusaka|Zimbabwe:Harare""".split('|'):
    k,v=pair.split(':',1);CAP[k]=v
TN={t['name']:t for t in W['teams']}
for n in TN: assert n in CAP,n
KIND=['National Stadium','Olympic Stadium','Independence Stadium','City Stadium','Republic Stadium','Central Stadium','Gridiron Park','Sports Park']
SECOND=['Olympic Stadium','City Stadium','Memorial Stadium','Municipal Stadium','University Stadium']
def rcap(x):return int(round(x/500.0)*500)
HOME={}
for n,t in TN.items():
    r=random.Random('home'+n)
    c=rcap(max(1500,4000+(t['rating']-900)*55+r.gauss(0,3000)))
    nm=r.choice(KIND)
    HOME[n]=dict(city=CAP[n],name=nm if nm in('National Stadium','Olympic Stadium') else CAP[n]+' '+nm,cap=c,second=CAP[n]+' '+r.choice(SECOND),cap2=rcap(c*r.uniform(.4,.7)))
    if HOME[n]['name'] in('National Stadium','Olympic Stadium'):HOME[n]['name']=CAP[n]+' '+HOME[n]['name']
# real host venues
RV={
'Mexico':[('Estadio Azteca','Mexico City',83000,0),('Estadio BBVA','Monterrey',53500,0),('Estadio Akron','Guadalajara',48000,0),('Estadio Olímpico Universitario','Mexico City',72000,0),('Estadio Jalisco','Guadalajara',55000,0),('Estadio Cuauhtémoc','Puebla',51500,0),('Estadio Universitario','Monterrey',42000,0),('Estadio Corregidora','Querétaro',34000,0)],
'Israel':[('Bloomfield Stadium','Tel Aviv',29000,0),("Teddy Stadium",'Jerusalem',31000,0),('Sammy Ofer Stadium','Haifa',30800,0),('Turner Stadium','Beersheba',16000,0),('Netanya Stadium','Netanya',13000,0),('Ramat Gan Stadium','Ramat Gan',41000,0)],
'Puerto Rico':[('Hiram Bithorn Stadium','San Juan',18000,0),('Juan Ramón Loubriel Stadium','Bayamón',12500,0),('Francisco Montaner Stadium','Ponce',12000,0),('Sixto Escobar Stadium','San Juan',17000,0),('Isidoro García Stadium','Mayagüez',12000,0),('Yldefonso Solá Morales Stadium','Caguas',12500,0)],
'Panama':[('Estadio Rommel Fernández','Panama City',32000,0),('Estadio Maracaná','Panama City',20000,0),('Estadio Armando Dely Valdés','Colón',9000,0),('Estadio Rod Carew','Panama City',27000,0),('Estadio Agustín Sánchez','Chitré',8500,0),('Estadio Cascarita Tapia','Panama City',10000,0)],
'Austria':[('Ernst-Happel-Stadion','Vienna',50000,0),('Wörthersee Stadion','Klagenfurt',32000,0),('Merkur Arena','Graz',16000,0),('Red Bull Arena','Salzburg',30000,0),('Tivoli Stadion Tirol','Innsbruck',16000,0),('Linzer Stadion','Linz',19000,0),('Allianz Stadion','Vienna',28000,0),('Generali Arena','Vienna',17500,0)],
'England':[('Wembley Stadium','London',90000,0),('Old Trafford','Manchester',74000,0),('Anfield','Liverpool',61000,0),("St James' Park",'Newcastle',52000,0),('Villa Park','Birmingham',42000,0),('Emirates Stadium','London',60000,0),('Etihad Stadium','Manchester',53000,0),('Tottenham Hotspur Stadium','London',62000,0),('Stadium of Light','Sunderland',49000,0),('Elland Road','Leeds',37000,0),("St Mary's Stadium",'Southampton',32000,0),('Hillsborough Stadium','Sheffield',39000,0)],
'Brazil':[('Maracanã','Rio de Janeiro',78000,0),('Morumbi','São Paulo',66000,0),('Arena Corinthians','São Paulo',49000,0),('Mineirão','Belo Horizonte',62000,0),('Arena Fonte Nova','Salvador',50000,0),('Estádio Mané Garrincha','Brasília',72000,0),('Arena Castelão','Fortaleza',60000,0),('Beira-Rio','Porto Alegre',50000,0),('Arena Pernambuco','Recife',46000,0),('Arena da Amazônia','Manaus',40000,0),('Arena Pantanal','Cuiabá',42000,0),('Arena da Baixada','Curitiba',42000,0)],
}
RV['France']=[('Stade de France','Saint-Denis',80000,0),('Parc des Princes','Paris',48000,0),('Groupama Stadium','Lyon',59000,0),('Stade Vélodrome','Marseille',67000,0),('Matmut Atlantique','Bordeaux',42000,0),('Stade Pierre-Mauroy','Lille',50000,0),('Allianz Riviera','Nice',36000,0),('Stade de la Beaujoire','Nantes',35000,0),('Stade Geoffroy-Guichard','Saint-Étienne',41000,0),('Stade Bollaert-Delelis','Lens',38000,0),('Stade de la Mosson','Montpellier',32000,0),('Roazhon Park','Rennes',29000,0)]
TEMP={'Mexico':26,'Israel':32,'Puerto Rico':31,'Panama':31,'Austria':23,'England':19,'Brazil':27}
CBASE={'NAGC':29,'SAGC':26,'AGU':20,'EEGC':23,'CONMENA':33,'UGOA':30,'EAGU':26,'PAGF':28,'MGC':28}
CUR={t['name']:t['cur'] for t in W['teams']}
REFN=['M. Okafor','L. Dubois','T. Nakamura','J. Alvarez','S. Petrov','A. Haddad','K. Lindqvist','R. Mbeki','D. Costa','H. Park','P. Novak','C. Reyes','E. Fischer','N. Rahman','G. Moretti','B. Walsh','O. Adeyemi','F. Laurent','Y. Tanaka','V. Ortega','I. Volkov','Z. Nasser','A. Berg','T. Dlamini','M. Silva','J. Kim','L. Kowalski','D. Herrera','U. Müller','S. Chaudhry','R. Conte','A. Evans']
REFC=['Nigeria','France','Japan','Argentina','Czechia','Egypt','Sweden','South Africa','Brazil','South Korea','Poland','Mexico','Germany','India','Italy','Australia','Ghana','Belgium','China','Chile','Ukraine','Jordan','Norway','Zambia','Portugal','Thailand','Hungary','Colombia','Austria','Pakistan','Spain','New Zealand']
CONDS=['Clear','Partly cloudy','Cloudy','Humid','Light rain','Warm and breezy','Indoors']
def mmss(s):return s
def split(p,rng,parts=4):
    ev=[]
    while p>0:
        if p>=7 and rng.random()<.75:ev.append(rng.choice([7,7,7,6,8]) if p>=8 else (7 if p>=7 else 6))
        elif p>=6 and rng.random()<.2:ev.append(6)
        elif p>=3:ev.append(3 if p!=4 and p!=5 or rng.random()<.5 else 3)
        elif p==2:ev.append(2)
        else:ev.append(p)
        p-=ev[-1]
        if p<0:ev[-1]+=p;p=0
    q=[0]*parts
    for e in ev:q[rng.choices(range(parts),[.22,.24,.24,.30][:parts])[0]]+=e
    return q
def mkgame(a,b,pa,pb,ot,vi,date,cap,base,rng,fill,home_adv=True):
    reg=min(pa,pb)
    qa=split(reg,rng)
    qb=split(reg,rng)
    ex=abs(pa-pb) if ot else 0
    if ot:
        if pa>pb:qa.append(ex);qb.append(0)
        else:qa.append(0);qb.append(ex)
    else:
        qa=split(pa,rng);qb=split(pb,rng)
    st=[]
    for pf,pp in((pa,pb),(pb,pa)):
        tot=int(max(90,150+7.6*pf-1.2*pp+rng.gauss(0,45)));pas=int(tot*rng.uniform(.5,.72))
        att=int(pas/rng.uniform(7.5,10.5))+rng.randint(0,3)
        n3=rng.randint(8,15)
        st.append([tot,pas,tot-pas,max(4,int(tot/17+rng.gauss(0,2))),max(0,int(rng.gauss(1.3,1)+(0.8 if pf<pp else 0))),rng.randint(0,4),rng.randint(2,9),0,min(n3,max(1,int(n3*rng.uniform(.25,.6)))),n3,att,int(att*rng.uniform(.5,.72)),0])
        st[-1][7]=st[-1][6]*rng.randint(7,10)
    ta=int(1800*(0.5+(st[0][0]-st[1][0])/1400+rng.gauss(0,.02)));ta=min(max(ta,26*60),34*60)+(60 if ot else 0)
    st[0][12]=ta;st[1][12]=3600+(300 if ot else 0)-ta
    cond=rng.choices(range(6),[4,3,2,2,1,2])[0]
    temp=int(base+rng.gauss(0,3))
    ri=rng.randrange(len(REFN))
    att=int(cap*rng.uniform(*fill))
    return [date,vi,att,rng.choice(['12:00','15:00','18:00','20:30']),cond,temp,ri,qa,qb,st[0],st[1]]
def dstr(d):return d.isoformat()
def run_wc(key,year,host,groups,ko,third,teams):
    rng=random.Random('wc'+key)
    V=RV[host] if host in RV else None
    if V is None:
        h=HOME[host];V=[(h['name'],h['city'],h['cap'],0),(h['second'],h['city'],h['cap2'],0)]
    base=TEMP.get(host,CBASE.get(CUR.get(host,'NAGC'),26))
    n=len(teams)
    games=[]
    day=datetime.date(year,6,8 if n>16 else 9)
    allg=[]
    for g in groups:
        for r in g['res']:allg.append(('Group '+g['name'],r))
    for k,rd in enumerate(ko):
        for r in rd['games']:allg.append((rd['round'],r))
    if third:allg.append(('Third place',third))
    # dates
    gi=0;last=None;kd={}
    ng=sum(len(g['res']) for g in groups)
    for i,(stg,r) in enumerate(allg):
        if i<ng:d=day+datetime.timedelta(days=i//3+i//12)
        else:
            if stg not in kd:
                prev=max(kd.values()) if kd else day+datetime.timedelta(days=(ng-1)//3+(ng-1)//12)
                kd[stg]=prev+datetime.timedelta(days=3 if stg!='Third place' else 2)
                cnt=0
            d=kd[stg]
            # spread within round
            idx=sum(1 for x in allg[:i] if x[0]==stg)
            d=kd[stg]+datetime.timedelta(days=idx//2)
        vi=rng.randrange(len(V))
        if stg=='Final':vi=0
        if stg in('Semi-finals','Third place'):vi=rng.randrange(min(3,len(V)))
        cap=V[vi][2]
        games.append(mkgame(r[0],r[1],r[2],r[3],r[4],vi,dstr(d),cap,base,rng,(.97,1.0) if stg=='Final' else (.78,.99)))
    return dict(v=[dict(n=a,c=b,cap=c) for a,b,c,_ in V],g=games)
def run_home(key,matches,date0,perday,base,fill,ko_ven=None,ko_from=None):
    """matches: list of [a,b,pa,pb,ot,home?]; home = a's stadium until ko_from index"""
    rng=random.Random(key);V=[];vmap={};games=[]
    def vid(team,second=False):
        k=(team,second)
        if k not in vmap:
            h=HOME[team];V.append(dict(n=h['second'] if second else h['name'],c=h['city'],cap=h['cap2'] if second else h['cap']));vmap[k]=len(V)-1
        return vmap[k]
    for i,m in enumerate(matches):
        d=date0+datetime.timedelta(days=i//perday)
        home=m[0] if (ko_from is None or i<ko_from) else ko_ven
        vi=vid(home,second=(ko_from is not None and i>=ko_from and rng.random()<.35 and i<len(matches)-1))
        games.append(mkgame(m[0],m[1],m[2],m[3],m[4],vi,dstr(d),V[vi]['cap'],base,rng,fill))
    return dict(v=V,g=games)
index={'refs':REFN,'refc':REFC,'conds':CONDS,'comps':{}}
def save(key,data,title,host=None):
    json.dump(data,open(comp(key),'w'),ensure_ascii=False,separators=(',',':'))
    index['comps'][key]=dict(title=title,host=host,n=len(data['g']),venues=len(data['v']))

index=json.load(open(P('d/index.json')))
N=EX['next38']['wc'];save('wc2038',run_wc('wc2038',2038,N['host'],N['groups'],N['ko'],N['third'],N['teams']),'2038 IGA World Cup',N['host'])
for c,cu in EX['next38']['cups'].items():
    ms=[g for rd in cu['ko'] for g in rd['games']]
    pool=sorted(set(t for rd in cu['ko'] for g in rd['games'] for t in g[:2]))
    host=pool[random.Random('h36'+c).randrange(len(pool))]
    save('cup2036'+c,run_home('cup36'+c,ms,datetime.date(2036,9,1),2,CBASE[c],(.35,.85),ko_ven=host,ko_from=0),'2036 %s'%c,host)
for c,q in EX['next38']['qual'].items():
    ms=[r for g in q['groups'] for r in g['res']]
    save('qual2037'+c,run_home('q37'+c,ms,datetime.date(2037,3,1),4,CBASE[c],(.3,.8)),'2037 %s qualifying'%c)
for r in EX['regional']:
    if r['year']<2035:continue
    ms=[x for g in r['groups'] for x in g['res']]
    ng=len(ms);kom=[x for rd in r['ko'] for x in rd['games']]
    host=r['teams'][random.Random('rh%d'%r['id']).randrange(len(r['teams']))]
    save('reg%d'%r['id'],run_home('reg%d'%r['id'],ms+kom,datetime.date(r['year'],9,1),3,CBASE.get(r['confed'],26),(.3,.8),ko_ven=host,ko_from=ng),'%s %d'%(r['name'],r['year']),host)
json.dump(index,open(P('d/index.json'),'w'),ensure_ascii=False,separators=(',',':'))
print(len(index['comps']))
