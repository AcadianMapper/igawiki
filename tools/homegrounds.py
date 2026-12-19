"""Give members several home grounds and spread their home matches across them.

Adds a 'grounds' list to data/home-stadiums.json (main ground, second ground, then
grounds in other cities) and rewrites the venue of every home match in friendlies,
qualifying and series files. In hosted tournaments (cup, regional, gc, ic) the main
ground keeps its matches; games at the host's second ground are spread over the host's
other grounds. Attendance keeps its fill rate at the new capacity. World Cup files are
not touched.

Deterministic and safe to re-run. Run it after any venue generator (venues_past.py,
venues34.py, fs_past.py, cross_venues.py, venues42.py, venues46.py), then run hist_agg.py.
"""
import json, glob, os, random
from paths import P, MATCHES

CITIES = {
 'United States':['New York','Los Angeles','Dallas','Chicago'],'Canada':['Toronto','Montreal','Vancouver','Calgary'],
 'Mexico':['Guadalajara','Monterrey','Puebla'],'Cuba':['Santiago de Cuba'],'Jamaica':['Montego Bay'],'Haiti':['Cap-Haïtien'],
 'Dominican Republic':['Santiago de los Caballeros'],'Trinidad and Tobago':['San Fernando'],'Puerto Rico':['Ponce','Mayagüez'],
 'Bahamas':['Freeport'],'Argentina':['Córdoba','Rosario','Mendoza'],'Bolivia':['Santa Cruz de la Sierra','Cochabamba'],
 'Brazil':['São Paulo','Rio de Janeiro','Belo Horizonte','Porto Alegre'],'Chile':['Valparaíso','Concepción'],
 'Colombia':['Medellín','Cali','Barranquilla'],'Ecuador':['Guayaquil'],'Paraguay':['Ciudad del Este'],'Peru':['Arequipa','Trujillo'],
 'Uruguay':['Salto'],'Venezuela':['Maracaibo','Barquisimeto'],'Guyana':['Linden'],'Guatemala':['Quetzaltenango'],
 'Honduras':['San Pedro Sula'],'El Salvador':['Santa Ana'],'Nicaragua':['León'],'Costa Rica':['Alajuela'],'Panama':['Colón'],
 'Iceland':['Akureyri'],'Norway':['Bergen','Trondheim'],'Sweden':['Gothenburg','Malmö'],'Finland':['Tampere','Turku'],
 'Denmark':['Aarhus','Odense'],'Ireland':['Cork','Limerick'],'England':['Manchester','Birmingham','Liverpool','Leeds'],
 'Scotland':['Glasgow','Aberdeen'],'Wales':['Swansea'],'Northern Ireland':['Derry'],'Netherlands':['Rotterdam','Eindhoven'],
 'Belgium':['Antwerp','Ghent'],'Germany':['Munich','Hamburg','Cologne','Frankfurt'],'Switzerland':['Zürich','Geneva','Basel'],
 'France':['Marseille','Lyon','Lille','Bordeaux'],'Spain':['Barcelona','Valencia','Seville','Bilbao'],'Portugal':['Porto','Braga'],
 'Italy':['Milan','Naples','Turin'],'Estonia':['Tartu'],'Latvia':['Daugavpils'],'Lithuania':['Kaunas'],'Belarus':['Gomel'],
 'Ukraine':['Lviv','Kharkiv','Odesa'],'Moldova':['Bălți'],'Romania':['Cluj-Napoca','Iași'],'Bulgaria':['Plovdiv','Varna'],
 'Czechia':['Brno','Ostrava'],'Slovakia':['Košice'],'Hungary':['Debrecen'],'Slovenia':['Maribor'],'Croatia':['Split','Rijeka'],
 'Bosnia and Herzegovina':['Banja Luka','Mostar'],'Serbia':['Novi Sad','Niš'],'Montenegro':['Nikšić'],'Kosovo':['Prizren'],
 'Albania':['Durrës'],'North Macedonia':['Bitola'],'Greece':['Thessaloniki','Patras'],'Türkiye':['Istanbul','İzmir','Bursa'],
 'Cyprus':['Limassol'],'Georgia':['Batumi'],'Armenia':['Gyumri'],'Azerbaijan':['Ganja'],'Israel':['Tel Aviv','Haifa'],
 'Austria':['Graz','Salzburg'],'Poland':['Kraków','Wrocław','Gdańsk'],'Russia':['Saint Petersburg','Kazan','Yekaterinburg'],
 'Morocco':['Casablanca','Marrakesh'],'Algeria':['Oran','Constantine'],'Tunisia':['Sfax','Sousse'],'Libya':['Benghazi'],
 'Egypt':['Alexandria','Port Said'],'Sudan':['Omdurman'],'Mauritania':['Nouadhibou'],'Syria':['Aleppo'],'Iraq':['Basra','Erbil'],
 'Jordan':['Irbid'],'Lebanon':['Sidon'],'Palestine':['Hebron','Nablus'],'Saudi Arabia':['Jeddah','Dammam'],'Qatar':['Al Rayyan'],
 'United Arab Emirates':['Dubai','Sharjah'],'Oman':['Salalah'],'Yemen':['Aden'],'Guinea':['Kankan'],'Sierra Leone':['Bo'],
 "Côte d'Ivoire":['Abidjan','Bouaké'],'Ghana':['Kumasi','Tamale'],'Benin':['Cotonou'],'Nigeria':['Lagos','Kano','Port Harcourt','Ibadan'],
 'Cameroon':['Douala','Garoua'],'Gabon':['Port-Gentil'],'Republic of the Congo':['Pointe-Noire'],'DR Congo':['Lubumbashi','Mbuji-Mayi'],
 'Uganda':['Gulu'],'Burundi':['Bujumbura'],'Kenya':['Mombasa','Kisumu'],'Tanzania':['Dar es Salaam','Arusha'],
 'Angola':['Huambo','Benguela'],'Zambia':['Kitwe','Ndola'],'Malawi':['Blantyre'],'Mozambique':['Beira'],'Zimbabwe':['Bulawayo'],
 'Namibia':['Walvis Bay'],'Botswana':['Francistown'],'Eswatini':['Manzini'],
 'South Africa':['Johannesburg','Cape Town','Durban','Gqeberha'],'Madagascar':['Toamasina'],'Mauritius':['Curepipe'],
 'Réunion':['Saint-Paul'],'Ethiopia':['Dire Dawa','Bahir Dar'],'Eritrea':['Massawa'],'Somalia':['Kismayo'],'Chad':['Moundou'],
 'Niger':['Zinder'],'Mali':['Sikasso'],'Gambia':['Serekunda'],'Senegal':['Thiès','Saint-Louis'],'Burkina Faso':['Bobo-Dioulasso'],
 'South Sudan':['Wau'],'Kazakhstan':['Almaty','Shymkent'],'Uzbekistan':['Samarkand','Namangan'],'Turkmenistan':['Türkmenabat'],
 'Kyrgyzstan':['Osh'],'Tajikistan':['Khujand'],'Afghanistan':['Herat','Kandahar'],'Iran':['Isfahan','Mashhad','Tabriz'],
 'Pakistan':['Karachi','Lahore'],'India':['Mumbai','Kolkata','Bengaluru','Chennai'],'Bangladesh':['Chittagong'],'Nepal':['Pokhara'],
 'Sri Lanka':['Kandy'],'China':['Shanghai','Guangzhou','Chengdu','Wuhan'],'Mongolia':['Erdenet'],'North Korea':['Hamhung'],
 'South Korea':['Busan','Incheon','Daegu'],'Japan':['Osaka','Yokohama','Nagoya','Sapporo'],'Taiwan':['Kaohsiung','Taichung'],
 'Myanmar':['Yangon','Mandalay'],'Thailand':['Chiang Mai'],'Laos':['Luang Prabang'],'Cambodia':['Siem Reap'],
 'Vietnam':['Ho Chi Minh City','Da Nang'],'Philippines':['Cebu City','Davao City'],'Malaysia':['Johor Bahru','Kota Kinabalu'],
 'Indonesia':['Surabaya','Bandung','Medan'],'Papua New Guinea':['Lae'],'Australia':['Sydney','Melbourne','Brisbane','Perth'],
 'New Zealand':['Auckland','Christchurch'],'Fiji':['Lautoka'],
}
SUFFIX = ['City Stadium','Municipal Stadium','Gridiron Park','Sports Park','Memorial Stadium','Central Stadium']
WEIGHT = {'main': 3.0, 'second': 1.0, 'extra': 1.4}

H = json.load(open(P('d/home.json')))
files = sorted(glob.glob(os.path.join(MATCHES, '*', '*.json')))
# existing venues by city, so a city's ground is reused when it already appears somewhere
known = {}
for f in files:
    for v in json.load(open(f))['v']:
        k = v['c']
        if k not in known or v['cap'] > known[k]['cap']: known[k] = dict(n=v['n'], c=v['c'], cap=v['cap'])
capitals = {h['city']: n for n, h in H.items()}
for n, cs in CITIES.items():
    assert n in H, n
    for c in cs: assert c not in capitals, (n, c)

for n, h in H.items():
    g = [dict(n=h['name'], c=h['city'], cap=h['cap'], k='main'), dict(n=h['second'], c=h['city'], cap=h['cap2'], k='second')]
    r = random.Random('grounds|' + n)
    for c in CITIES.get(n, []):
        if c in known:
            g.append(dict(known[c], k='extra'))
        else:
            cap = int(round(h['cap'] * r.uniform(.5, .95) / 500)) * 500
            g.append(dict(n=c + ' ' + r.choice(SUFFIX), c=c, cap=max(cap, 3000), k='extra'))
    h['grounds'] = g
json.dump(H, open(P('d/home.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

owner = {}
for n, h in H.items():
    for gr in h['grounds']: owner.setdefault((gr['n'], gr['c']), n)

moved = 0
for f in files:
    typ = os.path.basename(os.path.dirname(f))
    if typ == 'wc': continue
    key = os.path.basename(f)[:-5]
    d = json.load(open(f)); V = d['v']; ch = False
    idx = {(v['n'], v['c']): i for i, v in enumerate(V)}
    for gi, g in enumerate(d['g']):
        v = V[g[1]]; o = owner.get((v['n'], v['c']))
        if not o: continue
        G = H[o]['grounds']
        if len(G) <= 2 and typ in ('friendlies', 'qual', 'series'): continue
        cur = next(x for x in G if (x['n'], x['c']) == (v['n'], v['c']))
        if typ in ('friendlies', 'qual', 'series'):
            pool = G
        else:
            if cur['k'] == 'main' or len(G) <= 2: continue
            pool = [x for x in G if x['k'] != 'main']
        r = random.Random('%s|%d' % (key, gi))
        w = [WEIGHT[x['k']] * (1.6 if typ == 'qual' and x['k'] == 'main' else 1) for x in pool]
        new = r.choices(pool, weights=w)[0]
        if (new['n'], new['c']) == (v['n'], v['c']): continue
        k2 = (new['n'], new['c'])
        if k2 not in idx:
            V.append(dict(n=new['n'], c=new['c'], cap=new['cap'])); idx[k2] = len(V) - 1
        fill = g[2] / max(v['cap'], 1)
        g[1] = idx[k2]; g[2] = min(V[idx[k2]]['cap'], int(round(fill * V[idx[k2]]['cap'])))
        ch = True; moved += 1
    if ch: json.dump(d, open(f, 'w'), ensure_ascii=False, separators=(',', ':'))
print('moved', moved, 'grounds', sum(len(h['grounds']) for h in H.values()))
