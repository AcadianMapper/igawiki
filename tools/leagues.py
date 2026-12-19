"""Domestic club leagues for every member federation (Dec 2026).

Writes data/leagues/index.json (summary of every league, club names, players' club careers)
and data/leagues/<Slug>.json (clubs and every season: standings, playoffs, promotion and relegation).

Deterministic (seeded by federation name), so it is safe to re-run. It only reads other data files.
Needs the geonamescache package for real place names (pip install geonamescache).
"""
import json, os, random, math, re, hashlib
import geonamescache
from paths import P, DATA, REPO

OUT = os.path.join(DATA, 'leagues')
os.makedirs(OUT, exist_ok=True)
LAST = 2050
SHAPE_LAST = 2046   # league structure (expansions, second tier) was planned up to 2046; kept so earlier seasons do not change

M = json.load(open(P('data.json')))
X = json.load(open(P('extra.json')))
PL = json.load(open(P('players.json')))
HOME = json.load(open(P('d/home.json')))
R42 = json.load(open(os.path.join(REPO, 'tools', 'ratings2042.json')))['r']

TEAMS = M['teams'] + X['split']['teams']
SPLIT_YEAR = X['split']['year']
CHILDREN = {}
for t in X['split']['teams']:
    CHILDREN.setdefault(t['born'], []).append(t['name'])


def rng_for(*key):
    h = hashlib.sha256('|'.join(map(str, key)).encode()).hexdigest()
    return random.Random(int(h[:16], 16))


# ---------------------------------------------------------------- places
GC = geonamescache.GeonamesCache(min_city_population=500)
CITIES = {}
for c in GC.get_cities().values():
    key = c['countrycode']
    if key == 'GB':
        key = 'GB-' + {'ENG': 'ENG', 'SCT': 'SCT', 'WLS': 'WLS', 'NIR': 'NIR'}.get(c['admin1code'], 'X')
    CITIES.setdefault(key, []).append((c['name'], c['population']))
TR = str.maketrans({'ḩ': 'h', 'ḥ': 'h', 'Ḩ': 'H', 'ţ': 't', 'ṭ': 't', 'Ţ': 'T', 'ş': 's', 'ṣ': 's', 'Ş': 'S', 'ẕ': 'z', 'ḑ': 'd', 'ḍ': 'd', 'ā': 'a', 'ī': 'i', 'ū': 'u',
                    'Ā': 'A', '‘': '', '’': '', 'ʼ': '', 'ʻ': ''})
RENAME = {'Frankfurt am Main': 'Frankfurt', 'León de los Aldama': 'León', 'Santiago de Querétaro': 'Querétaro', 'Gustavo Adolfo Madero': None,
          'Ecatepec de Morelos': 'Ecatepec', 'Heroica Nogales': 'Nogales', 'Heroica Matamoros': 'Matamoros', 'Ciudad Nezahualcóyotl': 'Nezahualcóyotl'}
for k in CITIES:
    seen = set(); out = []
    for n, p in sorted(CITIES[k], key=lambda x: -x[1]):
        n = RENAME.get(n, n)
        if n is None: continue
        n = n.translate(TR)
        if n.lower() in seen or len(n) > 22 or re.search(r'\d|\(|/', n):
            continue
        seen.add(n.lower()); out.append((n, p))
    CITIES[k] = out

# Hand-made place lists for very small members (population estimates are rough)
HAND = {
    'Caribbean Netherlands': [('Kralendijk', 10000), ('Rincon', 1900), ('Antriol', 4000), ('Nikiboko', 3000), ('The Bottom', 500), ('Windwardside', 400), ('Oranjestad', 1100), ('Golden Rock', 300)],
    'Bonaire': [('Kralendijk', 10000), ('Rincon', 1900), ('Antriol', 4000), ('Nikiboko', 3000), ('Tera Kora', 2000), ('Playa', 2500), ('Belnem', 1200)],
    'Saba': [('The Bottom', 500), ('Windwardside', 400), ("St. Johns", 150)],
    'Sint Eustatius': [('Oranjestad', 1100), ('Golden Rock', 300), ('Concordia', 250)],
    'Saint Helena, Ascension and Tristan da Cunha': [('Jamestown', 700), ('Half Tree Hollow', 900), ('Longwood', 700), ("St. Paul's", 800), ('Georgetown', 450), ('Two Boats', 150)],
    'Saint Helena': [('Jamestown', 700), ('Half Tree Hollow', 900), ('Longwood', 700), ("St. Paul's", 800), ('Levelwood', 300), ('Blue Hill', 150)],
    'Ascension Island': [('Georgetown', 450), ('Two Boats', 150), ("Travellers Hill", 120), ('Wideawake', 100)],
    'British Virgin Islands': [('Road Town', 9400), ('East End', 3000), ('Spanish Town', 3000), ('West End', 1000), ('Cane Garden Bay', 400)],
    'Montserrat': [('Brades', 1000), ('Salem', 700), ('Davy Hill', 300), ('Cudjoe Head', 300), ('St. Peters', 200)],
    'Saint Barthélemy': [('Gustavia', 2300), ('Lorient', 900), ('Saint-Jean', 800), ('Colombier', 400), ('Corossol', 300)],
    'Cook Islands': [('Avarua', 5400), ('Arorangi', 2500), ('Titikaveka', 1500), ('Ngatangiia', 1200), ('Matavera', 1000), ('Aitutaki', 1800)],
    'Niue': [('Alofi', 600), ('Hakupu', 200), ('Avatele', 150), ('Tamakautoga', 150), ('Liku', 80), ('Mutalau', 100)],
    'Tokelau': [('Atafu', 550), ('Fakaofo', 500), ('Nukunonu', 450)],
    'Cocos (Keeling) Islands': [('West Island', 130), ('Home Island', 450)],
    'Saint-Pierre and Miquelon': [('Saint-Pierre', 5500), ('Miquelon', 600), ("Île-aux-Marins", 50)],
    'Falkland Islands': [('Stanley', 2500), ('Mount Pleasant', 500), ('Goose Green', 50), ('Fox Bay', 30)],
    'Jersey': [('Saint Helier', 35000), ('Saint Saviour', 13000), ('Saint Brelade', 11000), ('Saint Clement', 9000), ('Grouville', 5000), ('Saint Lawrence', 5400), ('Saint Ouen', 4000), ('Trinity', 3200)],
    'Gibraltar': [('Westside', 7000), ('South District', 5000), ('Sandpits', 3000), ('Catalan Bay', 1500), ('Town Area', 4000), ('East Side', 2500)],
    'Vatican City': [('Pontifical North American College', 250), ('Pontifical Irish College', 80), ('Pontifical Scots College', 60), ('Pontifical Spanish College', 120), ('Pontifical Brazilian College', 100), ('Pontifical Mexican College', 100), ('Collegio Urbano', 150), ('Collegio Germanico', 90)],
}
NOLEAGUE = {
    'Heard Island and McDonald Islands': ('Australia', 'The islands have no permanent population. The national team is drawn from scientific expedition staff and players with family ties to the territory, most of whom play club football in Australia.'),
    'South Georgia and the South Sandwich Islands': ('Falkland Islands', 'The islands have no permanent population, only government officers and research staff at King Edward Point and Bird Island. Players are drawn from those staff and from clubs in the Falkland Islands and England.'),
    'French Southern and Antarctic Lands': ('France', 'The territory has no permanent population. Its players are scientists, military personnel and contractors on rotation, who play their club football in France and Réunion.'),
    'British Indian Ocean Territory': ('England', 'The only settlement is the military facility on Diego Garcia. Base personnel play an informal season, but there is no league recognised by the IGA, and most national team players are registered with clubs in England.'),
    'Pitcairn Islands': ('New Zealand', 'With fewer than 50 residents, Pitcairn has no clubs. The national team is drawn from islanders and descendants living in New Zealand and Norfolk Island, who play for New Zealand clubs.'),
    'Tristan da Cunha': ('Saint Helena', 'The island has one settlement, Edinburgh of the Seven Seas, and fewer than 300 residents. Before 2035 its players took part in the league of Saint Helena, Ascension and Tristan da Cunha; since the split there is no domestic competition.'),
}
SOVEREIGN = {}
for n in ['Greenland', 'Faroe Islands']: SOVEREIGN[n] = 'Denmark'
for n in ['Bermuda', 'British Virgin Islands', 'Anguilla', 'Montserrat', 'Cayman Islands', 'Turks and Caicos Islands', 'Gibraltar', 'Isle of Man', 'Guernsey', 'Jersey', 'Falkland Islands', 'Saint Helena', 'Ascension Island', 'Saint Helena, Ascension and Tristan da Cunha', 'British Indian Ocean Territory']: SOVEREIGN[n] = 'England'
for n in ['Saint Martin', 'Saint Barthélemy', 'French Guiana', 'New Caledonia', 'French Polynesia', 'Wallis and Futuna', 'Saint-Pierre and Miquelon', 'Monaco', 'French Southern and Antarctic Lands']: SOVEREIGN[n] = 'France'
for n in ['Aruba', 'Curaçao', 'Sint Maarten', 'Caribbean Netherlands', 'Bonaire', 'Saba', 'Sint Eustatius']: SOVEREIGN[n] = 'Netherlands'
for n in ['US Virgin Islands', 'Northern Mariana Islands', 'American Samoa', 'Guam', 'Puerto Rico', 'Palau', 'Micronesia', 'Marshall Islands']: SOVEREIGN[n] = 'United States'
for n in ['Cook Islands', 'Niue', 'Tokelau', 'Samoa', 'Tonga']: SOVEREIGN[n] = 'New Zealand'
for n in ['Cocos (Keeling) Islands', 'Nauru', 'Papua New Guinea']: SOVEREIGN[n] = 'Australia'
for n in ['Vatican City', 'San Marino']: SOVEREIGN[n] = 'Italy'
for n in ['Liechtenstein']: SOVEREIGN[n] = 'Switzerland'
for n in ['Andorra']: SOVEREIGN[n] = 'Spain'

# ---------------------------------------------------------------- languages and names
LANG = {}
for cc in 'mx es ar cl co pe ve ec bo py uy cr pa gt hn sv ni cu do pr gq'.split(): LANG[cc] = 'es'
for cc in 'br pt ao mz cv gw st tl'.split(): LANG[cc] = 'pt'
for cc in 'fr mc ht sn ci cm ml bf ne tg bj ga cg cd mg gn td cf dj km bi nc pf wf pm gp mq re gf yt bl mf tf'.split(): LANG[cc] = 'fr'
for cc in 'it sm va'.split(): LANG[cc] = 'it'
for cc in 'de at li'.split(): LANG[cc] = 'de'

EN_MASCOTS = ('Thunder Wolves Hawks Knights Spartans Gladiators Warriors Pirates Rhinos Bulls Stallions Mustangs Bison Grizzlies Wildcats Cougars '
              'Monarchs Royals Comets Rockets Storm Blizzard Hurricanes Cyclones Sharks Barracudas Dragons Griffins Phoenix Centurions Legionnaires '
              'Rangers Raptors Condors Ospreys Owls Mammoths Buffaloes Stags Moose Huskies Hounds Foxes Lynx Leopards Tigers Lions Panthers Bears '
              'Eagles Falcons Ravens Vikings Titans Giants Admirals Mariners Navigators Pioneers Voyagers Express Flyers Jets Lightning Blaze Fire '
              'Steelers Miners Ironmen Lumberjacks Rams Wolverines Badgers Bobcats Kodiaks Scorpions Cobras Vipers Gators Crocodiles Marlins Orcas '
              'Sentinels Guardians Defenders Crusaders Templars Highlanders Clansmen Trojans Hornets Wasps Bees Coyotes Jackals Hyenas Buccaneers '
              'Corsairs Raiders Renegades Outlaws Bandits Mavericks Wranglers Ramblers Generals Commanders Captains Senators Barons Dukes Chiefs '
              'Saints Angels Demons Devils Rebels Patriots Minutemen Cardinals Kestrels Harriers Kites Albatross Pelicans Seahawks Herons Cranes '
              'Elk Caribou Antelopes Gazelles Oryx Zebras Leopards Cheetahs Pumas Jaguars Ocelots Tuskers Elephants Buffalos Warthogs').split()
NFL_CFL = set('Cardinals Falcons Ravens Bills Panthers Bears Bengals Browns Cowboys Broncos Lions Packers Texans Colts Jaguars Chiefs Raiders Chargers '
              'Rams Dolphins Vikings Patriots Saints Giants Jets Eagles Steelers Seahawks Buccaneers Titans Commanders Stampeders Elks Roughriders '
              'Argonauts Alouettes Redblacks Renegades Generals Outlaws Bandits Express Admirals Monarchs Thunder Fire Knights Mavericks'.split())
REAL = set(x.strip() for x in '''Berlin Thunder,Frankfurt Galaxy,Hamburg Sea Devils,Barcelona Dragons,Vienna Vikings,Braunschweig Lions,Cologne Centurions,
Stuttgart Surge,Leipzig Kings,Paris Musketeers,Wroclaw Panthers,Munich Ravens,Prague Lions,Dresden Monarchs,Amsterdam Admirals,London Monarchs,
Scottish Claymores,Montreal Machine,Orlando Thunder,Birmingham Fire,Birmingham Stallions,Houston Roughnecks,Michigan Panthers,Memphis Showboats,
Pittsburgh Maulers,Philadelphia Stars,New Orleans Breakers,Houston Gamblers,Helsinki Roosters,Copenhagen Towers,Carlstad Crusaders,Stockholm Mean Machines,
Milano Rhinos,Parma Panthers,Bergamo Lions,Tirol Raiders,Calanda Broncos,Badalona Dracs,Istanbul Rams,Fehervar Enthroners,Rhein Fire,Hamburg Huskies'''.replace('\n', '').split(','))
ES_M = 'Toros Halcones Águilas Pumas Jaguares Lobos Leones Tigres Cóndores Gallos Diablos Piratas Corsarios Titanes Guerreros Centauros Dragones Vaqueros Búhos Osos Linces Coyotes Gavilanes Tiburones Venados Zorros Caballeros Gladiadores Bucaneros Mustangs Bisontes Cuervos Escorpiones Truenos'.split()
PT_M = 'Touros Falcões Águias Lobos Leões Tigres Corsários Guerreiros Dragões Piratas Gladiadores Tubarões Bisões Jaguares Onças Corvos Gaviões Titãs Cavaleiros Espartanos'.split()
FR_M = 'Ours Loups Aigles Faucons Lions Dauphins Templiers Mousquetaires Corsaires Gladiateurs Centaures Dragons Molosses Sangliers Castors Hiboux Cougars Spartiates Argonautes Flibustiers Diables Taureaux Vautours Requins Béliers'.split()
COLOURS = [('Red', '#c8102e'), ('Navy', '#13294b'), ('Gold', '#d4a017'), ('White', '#ffffff'), ('Black', '#111111'), ('Green', '#00703c'),
           ('Royal blue', '#1d4ed8'), ('Orange', '#f26a1b'), ('Maroon', '#7a1c2b'), ('Silver', '#a7a9ac'), ('Purple', '#552583'), ('Teal', '#00788c'),
           ('Sky blue', '#6cace4'), ('Yellow', '#ffcd00'), ('Crimson', '#9e1b32'), ('Forest green', '#154734'), ('Grey', '#5b6770'), ('Light blue', '#9bcbeb')]


def initials(s):
    w = [x for x in re.split(r"[\s\-]+", s) if x and (x[0].isupper() or x[0].isdigit())]
    return ''.join(x[0] for x in w)


def league_name(t, cc, lang, r):
    n = t['name']
    special = {
        'United States': ('American Gridiron League', 'AGL', 'Gridiron Bowl'),
        'Canada': ('Canadian Gridiron League', 'CGL', 'Dominion Cup'),
        'Mexico': ('Liga Nacional de Fútbol Americano', 'LNFA', 'Tazón México'),
        'Germany': ('Gridiron-Bundesliga', 'GBL', 'Germany Bowl'),
        'Austria': ('Austrian Gridiron League', 'AGL', 'Austria Bowl'),
        'Switzerland': ('Nationalliga A', 'NLA', 'Swiss Bowl'),
        'Netherlands': ('Eredivisie', 'ED', 'Tulip Bowl'),
        'Sweden': ('Elitserien', 'ES', 'Swedish Bowl'),
        'Norway': ('Eliteserien', 'ES', 'Norway Bowl'),
        'Denmark': ('Nationalligaen', 'NL', 'Danish Bowl'),
        'Finland': ('Mestaruusliiga', 'ML', 'Finland Bowl'),
        'Japan': ('Japan Gridiron League', 'JGL', 'Rice Bowl Cup'),
        'Vatican City': ('Clericus Gridiron Cup', 'CGC', 'Clericus Final'),
        'Caribbean Netherlands': ('BES Islands League', 'BES', 'BES Final'),
        'Saint Helena, Ascension and Tristan da Cunha': ('South Atlantic Islands League', 'SAIL', 'South Atlantic Final'),
    }
    if n in special:
        a, b, c = special[n]; return a, b, c
    if lang == 'es':
        nm = r.choice(['Liga Nacional de Fútbol Americano', 'Liga Mayor de Fútbol Americano', 'Primera División de Fútbol Americano', 'Liga Premier de Fútbol Americano'])
        return nm, initials(nm), 'Tazón ' + n
    if lang == 'pt':
        nm = r.choice(['Liga Nacional de Futebol Americano', 'Campeonato Nacional de Futebol Americano', 'Superliga de Futebol Americano'])
        return nm, initials(nm), n + ' Bowl'
    if lang == 'fr':
        nm = r.choice(['Championnat Élite', 'Division Élite', 'Championnat national'])
        return nm, initials(nm) if len(initials(nm)) > 1 else 'CN', n + ' Bowl'
    if lang == 'it':
        return 'Prima Divisione', 'PD', 'Italian Bowl' if n == 'Italy' else n + ' Bowl'
    nm = r.choice(['{} Gridiron League', '{} Gridiron League', '{} Premier Gridiron League', '{} Super League', '{} Gridiron Championship'])
    nm = nm.format(n)
    return nm, initials(nm), n + ' Bowl'


def club_name(city, lang, r, used, closed_us, cc):
    for _ in range(200):
        style = 'en'
        if lang in ('es', 'pt', 'fr') and r.random() < 0.45: style = lang
        if lang == 'it' and r.random() < 0.6: style = 'it'
        if cc == 'va': style = 'va'
        if style == 'es':
            nm = '{} de {}'.format(r.choice(ES_M), city)
        elif style == 'pt':
            nm = '{} de {}'.format(r.choice(PT_M), city)
        elif style == 'fr':
            m = r.choice(FR_M); nm = ('{} d\'{}' if city[0] in 'AEIOUÉÎaeiou' else '{} de {}').format(m, city)
        elif style == 'it':
            m = r.choice(EN_MASCOTS)
            if m in ('Elk', 'Express', 'Fire', 'Blaze', 'Lightning', 'Storm', 'Blizzard', 'Thunder', 'Moose', 'Lynx', 'Bison', 'Oryx', 'Albatross', 'Caribou'): continue
            nm = '{} {}'.format(m, city)
        elif style == 'va':
            nm = city
        else:
            m = r.choice(EN_MASCOTS)
            if closed_us and m in NFL_CFL: continue
            nm = '{} {}'.format(city, m)
        if nm in used or nm in REAL: continue
        used.add(nm); return nm
    nm = city + ' Gridiron Club'
    while nm in used: nm += ' II'
    used.add(nm); return nm


def surname_pool(team):
    out = []
    for p in PL['p']:
        if p['t'] == team and min(e[0] for e in p['e']) <= SHAPE_LAST:   # later players do not rename existing clubs
            s = p['n'].split('. ', 1)[-1]
            if s not in out: out.append(s)
    return out or ['Memorial']


def stadium_name(city, lang, r, surn, used):
    for _ in range(50):
        k = r.random()
        s = r.choice(surn)
        if lang == 'es': nm = r.choice(['Estadio {s}', 'Estadio Municipal de {c}', 'Campo {s}', 'Estadio {c}'])
        elif lang == 'pt': nm = r.choice(['Estádio {s}', 'Estádio Municipal de {c}', 'Campo {s}'])
        elif lang == 'fr': nm = r.choice(['Stade {s}', 'Stade municipal de {c}', 'Parc des sports de {c}'])
        elif lang == 'it': nm = r.choice(['Stadio {s}', 'Stadio comunale di {c}', 'Campo {s}'])
        elif lang == 'de': nm = r.choice(['{s}-Stadion', 'Stadion {c}', 'Sportpark {c}'])
        else: nm = r.choice(['{s} Field', '{s} Park', '{c} Stadium', '{c} Municipal Stadium', '{s} Stadium', '{c} Sports Ground', '{s} Memorial Field'])
        nm = nm.format(s=s, c=city)
        if nm not in used:
            used.add(nm); return nm
    nm = city + ' Field ' + str(len(used)); used.add(nm); return nm


# ---------------------------------------------------------------- simulation
def poisson(r, lam):
    L = math.exp(-lam); k = 0; p = 1.0
    while True:
        p *= r.random()
        if p <= L: return k
        k += 1


def score(r, d, spread):
    lt = 2.7 + 1.9 * math.tanh(0.35 * d * spread)
    pts = 0
    for _ in range(min(7, poisson(r, lt))):
        x = r.random(); pts += 7 if x < 0.9 else 6 if x < 0.95 else 8
    pts += 3 * min(4, poisson(r, 1.25))
    if r.random() < 0.03: pts += 2
    return pts


def game(r, sa, sb, home=0.25, spread=1.0):
    d = max(-2.2, min(2.2, sa - sb)) + home
    a = score(r, d, spread); b = score(r, -d, spread); ot = 0
    if a == b:
        ot = 1; p = 1 / (1 + math.exp(-d * 1.2))
        add = 3 if r.random() < 0.6 else 6
        if r.random() < p: a += add
        else: b += add
    return a, b, ot


def rounds_circle(n):
    ids = list(range(n)) + ([None] if n % 2 else [])
    m = len(ids); out = []
    for rd in range(m - 1):
        pr = []
        for i in range(m // 2):
            a, b = ids[i], ids[m - 1 - i]
            if a is not None and b is not None:
                pr.append((a, b) if (rd + i) % 2 == 0 else (b, a))
        out.append(pr)
        ids = [ids[0]] + [ids[-1]] + ids[1:-1]
    return out


def play_table(r, clubs, strength, games_kind, spread):
    n = len(clubs)
    S = {c: [0, 0, 0, 0] for c in clubs}  # W L PF PA
    rr = rounds_circle(n)
    if games_kind == 'double': plan = rr + [[(b, a) for a, b in rd] for rd in rr]
    elif games_kind == 'triple': plan = rr + [[(b, a) for a, b in rd] for rd in rr] + rr
    elif isinstance(games_kind, int): plan = rr[:games_kind]
    else: plan = rr
    for rd in plan:
        for a, b in rd:
            ca, cb = clubs[a], clubs[b]
            x, y, ot = game(r, strength[ca], strength[cb], spread=spread)
            S[ca][2] += x; S[ca][3] += y; S[cb][2] += y; S[cb][3] += x
            if x > y: S[ca][0] += 1; S[cb][1] += 1
            else: S[cb][0] += 1; S[ca][1] += 1
    order = sorted(clubs, key=lambda c: (-S[c][0], -(S[c][2] - S[c][3]), -S[c][2], r.random()))
    return [[c] + S[c] for c in order]


def playoffs(r, table, strength, npo, spread):
    seeds = [row[0] for row in table[:npo]]
    games = []
    if npo == 6:
        alive = [seeds[0], seeds[1]]
        rd = []
        for a, b in [(seeds[2], seeds[5]), (seeds[3], seeds[4])]:
            x, y, ot = game(r, strength[a], strength[b], spread=spread); rd.append([a, b, x, y, ot]); alive.append(a if x > y else b)
        games.append(['Wild card round', rd])
        cur = alive
        # re-seed: top seed plays lowest remaining
        cur = sorted(cur, key=lambda c: seeds.index(c))
    else:
        cur = seeds
    names = {8: 'Quarter-finals', 4: 'Semi-finals', 2: 'Final'}
    while len(cur) > 1:
        k = len(cur); rd = []; nxt = []
        pairs = [(cur[i], cur[k - 1 - i]) for i in range(k // 2)]
        for a, b in pairs:
            home = 0.25 if k > 2 else 0.0
            x, y, ot = game(r, strength[a], strength[b], home=home, spread=spread)
            rd.append([a, b, x, y, ot]); nxt.append(a if x > y else b)
        games.append([names.get(k, 'Round'), rd])
        cur = sorted(nxt, key=lambda c: seeds.index(c))
    return games, cur[0]


# ---------------------------------------------------------------- per federation
def build(t):
    name = t['name']; cc = t['flag'].split('-')[0]
    r = rng_for('league', name)
    if name in NOLEAGUE:
        return {'team': name, 'none': True, 'text': NOLEAGUE[name][1], 'abroad': NOLEAGUE[name][0]}
    R = max(t['rating'], R42.get(name, 0))
    lang = LANG.get(cc, 'en')
    gkey = {'gb-eng': 'GB-ENG', 'gb-sct': 'GB-SCT', 'gb-wls': 'GB-WLS', 'gb-nir': 'GB-NIR'}.get(t['flag'], cc.upper())
    places = HAND.get(name) or CITIES.get(gkey, [])
    if not places:
        hc = HOME.get(name, {}).get('city')
        places = [(hc or name, 1000)]
    closed = name in ('United States', 'Canada')
    born = t.get('born'); parent_end = None
    # level and size
    if R >= 1600: level, n1, n2 = 'Professional', 16, 14
    elif R >= 1400: level, n1, n2 = 'Professional', 14, 12
    elif R >= 1250: level, n1, n2 = 'Semi-professional', 12, 10
    elif R >= 1120: level, n1, n2 = 'Semi-professional', 10, 8
    elif R >= 1030: level, n1, n2 = 'Amateur', 8, 0
    else: level, n1, n2 = 'Amateur', 6, 0
    if name == 'United States': n1, n2 = 24, 0
    if name == 'Canada': n1, n2 = 10, 0
    big = sum(p for _, p in places)
    if big < 60000: n1 = min(n1, max(2, len(places))); n2 = 0; level = 'Amateur'
    if big < 8000: n1 = min(n1, 4)
    n1 = min(n1, max(2, len(places) * (2 if big > 2000000 else 1)))
    if n2 and len(places) < n1 + n2: n2 = max(0, min(n2, len(places) - n1)) if len(places) - n1 >= 6 else 0
    # founding
    if name == 'United States': founded = 1920
    else:
        founded = int(round(2010 - (R - 1000) * 0.085 + r.uniform(-6, 6)))
        founded = max(1926, min(2028, founded))
    if born:
        founded = SPLIT_YEAR
    end = None
    if name in CHILDREN: end = SPLIT_YEAR - 1
    # club pool
    pool_n = n1 + n2 + (4 if not closed else 0)
    surn = surname_pool(born or name)
    used_names, used_st = set(), set()
    clubs = []
    city_count = {}
    weights = [p ** 0.55 for _, p in places]
    cap_hi = {'Professional': (18000, 72000), 'Semi-professional': (3000, 16000), 'Amateur': (500, 5000)}[level]
    if name == 'United States': cap_hi = (55000, 82000)
    if big < 60000: cap_hi = (300, 3000)
    for k in range(pool_n):
        for _ in range(100):
            if k < len(places) and r.random() < 0.7:
                i = k
            else:
                lim_i = min(len(places), max(10, 2 * pool_n))
                i = r.choices(range(lim_i), weights=weights[:lim_i])[0]
            cty, pop = places[i]
            lim = 3 if pop > 4000000 else 2 if pop > 900000 else 1
            if city_count.get(cty, 0) < lim: break
        else:
            cty, pop = places[k % len(places)]
        city_count[cty] = city_count.get(cty, 0) + 1
        nm = club_name(cty, lang, r, used_names, closed, cc)
        c1, c2 = r.sample(COLOURS, 2)
        if c1[0] == 'White': c1, c2 = c2, c1
        base = r.gauss(0, 0.55) + 0.15 * math.log10(max(pop, 300) / 50000.0)
        if closed: base *= 0.4
        clubs.append({'n': nm, 'c': cty, 'pop': pop, 'st': stadium_name(cty, lang, r, surn, used_st),
                      'cap': int(round(r.uniform(*cap_hi) * (0.6 + 0.4 * min(1, pop / 1000000.0)) / 100.0) * 100) or 300,
                      'col': [c1[0], c1[1], c2[0], c2[1]], 'base': base})
    # league structure over time
    seasons = []
    first_n = max(2, min(n1, int(round(n1 * 0.6)) if n1 > 6 else n1))
    if first_n % 2 and first_n < n1: first_n += 1
    span = (end or SHAPE_LAST) - founded
    exp_years = []
    steps = (n1 - first_n)
    if steps > 0:
        k = 1 if steps <= 2 else 2 if steps <= 6 else 3
        for j in range(k):
            exp_years.append(founded + int(span * (j + 1) / (k + 1)) + r.randint(-2, 2))
    t2_start = founded + r.randint(8, 18) if n2 else None
    if t2_start and t2_start > (end or SHAPE_LAST) - 3: t2_start = None; n2 = 0
    # order the pool: biggest cities first join tier 1 (club seniority)
    order = sorted(range(len(clubs)), key=lambda i: (-(clubs[i]['pop'] ** 0.5) * (1 + r.random())))
    top = order[:first_n]; reserve = order[first_n:]
    tier2 = []
    folded = {}
    joined = {i: founded for i in top}
    # club founding years
    sizes = [first_n]
    cur_n1 = first_n
    st = {i: clubs[i]['base'] for i in range(len(clubs))}
    noise = {i: 0.0 for i in range(len(clubs))}
    boost = {}
    tier2_order = []
    spread = 1.0 if level == 'Professional' else 1.25 if level == 'Semi-professional' else 1.5
    snap = None
    for y in range(founded, (end or LAST) + 1):
        # expansion
        new_in = []
        while y in exp_years and cur_n1 < n1:
            add = max(1, -(-(n1 - cur_n1) // len(exp_years)))
            for _ in range(add):
                if tier2 and not closed:
                    src = [c for c in (tier2_order or tier2) if c in tier2]
                    if src:
                        c = src[0]; tier2.remove(c); top.append(c); new_in.append(c); joined.setdefault(c, y)
                        if reserve:
                            c2 = reserve.pop(0); tier2.append(c2); joined.setdefault(c2, y)
                        continue
                if reserve:
                    c = reserve.pop(0); top.append(c); new_in.append(c); joined.setdefault(c, y)
            cur_n1 = len(top)
            exp_years.remove(y) if y in exp_years else None
        if t2_start and y == t2_start:
            while len(tier2) < n2 and reserve:
                c = reserve.pop(0); tier2.append(c); joined.setdefault(c, y)
        # strength drift
        for i in range(len(clubs)):
            noise[i] = 0.72 * noise[i] + r.gauss(0, 0.42)
            if r.random() < 0.012: boost[i] = (y + r.randint(3, 7), r.uniform(0.6, 1.2))
            b = boost.get(i)
            st[i] = clubs[i]['base'] + noise[i] + (b[1] if b and b[0] >= y else 0)
        n = len(top)
        if n >= 20: kind = 17 if name == 'United States' else n - 1
        elif level == 'Professional' and n <= 12: kind = 'double'
        elif n <= 4: kind = 'triple'
        elif n <= 8: kind = 'double'
        else: kind = 'single'
        table = play_table(r, top, st, kind, spread)
        npo = 2 if n <= 5 else 4 if n <= 11 else 6 if n <= 16 else 8
        po, champ = playoffs(r, table, st, npo, spread)
        season = {'y': y, 't1': table, 'po': po, 'ch': champ}
        if new_in: season['new'] = new_in
        if tier2:
            n_t2 = len(tier2)
            t2 = play_table(r, tier2, st, 'double' if n_t2 <= 10 else 'single', spread * 1.1)
            season['t2'] = t2
            tier2_order = [row[0] for row in t2]
            k = 1 if n < 12 else 2
            if y < (end or LAST) and not closed:
                down = [row[0] for row in table[-k:]]
                up = tier2_order[:k]
                season['rel'] = down; season['pro'] = up
                for c in down: top.remove(c); tier2.append(c)
                for c in up: tier2.remove(c); top.append(c); joined.setdefault(c, y + 1)
        else:
            tier2_order = []
        # random state as it was when the seasons ended in 2046, so club details drawn after the loop do not change
        if end is None and y == SHAPE_LAST: snap = r.getstate()
        # amateur folding
        if not tier2 and not closed and level != 'Professional' and y < (end or LAST) and y > founded + 4 and reserve:
            last = table[-1][0]
            if r.random() < 0.10 and st[last] < -0.3:
                top.remove(last); folded[last] = y
                c = reserve.pop(0); top.append(c); joined.setdefault(c, y + 1)
                season['fold'] = [last]; season['join'] = [c]
        seasons.append(season)
    if snap is not None: r.setstate(snap)
    for i in range(len(clubs)):
        if i in joined:
            j = joined[i]
            rc = r if j <= SHAPE_LAST else rng_for('club-founded', name, i)
            clubs[i]['f'] = j - rc.randint(0, 30 if level == 'Professional' else 12)
            if born and i in joined: clubs[i]['f'] = j - rc.randint(5, 25)
        if i in folded: clubs[i]['end'] = folded[i]
    used = sorted(joined, key=lambda i: (joined[i], i))
    remap = {old: new for new, old in enumerate(used)}
    out_clubs = []
    for i in used:
        c = clubs[i]
        oc = {'n': c['n'], 'c': c['c'], 'st': c['st'], 'cap': c['cap'], 'col': c['col'], 'f': c['f'], 'j': joined[i]}
        if 'end' in c: oc['end'] = c['end']
        out_clubs.append(oc)

    def mp(x): return remap[x]
    for s in seasons:
        s['t1'] = [[mp(row[0])] + row[1:] for row in s['t1']]
        if 't2' in s: s['t2'] = [[mp(row[0])] + row[1:] for row in s['t2']]
        s['po'] = [[nm, [[mp(g[0]), mp(g[1])] + g[2:] for g in rd]] for nm, rd in s['po']]
        s['ch'] = mp(s['ch'])
        for k in ('rel', 'pro', 'new', 'fold', 'join'):
            if k in s: s[k] = [mp(c) for c in s[k]]
    lname, abbr, final = league_name(t, cc, lang, r)
    tier2name = None
    if n2:
        tier2name = {'es': 'Segunda División', 'pt': 'Segunda Divisão', 'fr': 'Division 2', 'it': 'Seconda Divisione', 'de': '2. Liga'}.get(lang, 'Division One' if name != 'Netherlands' else 'Eerste Divisie')
        if name == 'Germany': tier2name = '2. Gridiron-Bundesliga'
    return {'team': name, 'slug': t['slug'], 'n': lname, 'ab': abbr, 'fin': final, 'lvl': level, 'closed': closed, 'f': founded, 'end': end,
            'born': born, 't2n': tier2name, 't2f': t2_start, 'clubs': out_clubs, 'seasons': seasons, 'lang': lang, 'R': R}


# ---------------------------------------------------------------- run
LEAGUES = {}
for t in TEAMS:
    LEAGUES[t['name']] = build(t)

# successor leagues inherit club history notes
for parent, kids in CHILDREN.items():
    P_ = LEAGUES[parent]
    if P_.get('none'): continue
    for k in kids:
        L = LEAGUES[k]
        if L.get('none'): continue
        L['prev'] = parent
        taken = set(); names = set(c['n'] for c in L['clubs'])
        for c in L['clubs']:
            for j, pc in enumerate(P_['clubs']):
                if pc['c'] == c['c'] and j not in taken and 'end' not in pc and (pc['n'] == c['n'] or pc['n'] not in names):
                    taken.add(j); names.discard(c['n']); names.add(pc['n'])
                    c['prev'] = j; c['n'] = pc['n']; c['col'] = pc['col']; c['f'] = pc['f']; c['st'] = pc['st']; break

# ---------------------------------------------------------------- players' clubs
def active(L, ci, y):
    c = L['clubs'][ci]
    return c['f'] <= y and c['j'] <= y and ('end' not in c or c['end'] > y) and (L['end'] is None or y <= L['end']) and y >= L['f']


def top_at(L, y):
    for s in L['seasons']:
        if s['y'] == y: return [row[0] for row in s['t1']]
    return []


BYCONF = {}
for t in TEAMS:
    BYCONF.setdefault(t.get('cur') or t['confed'], []).append(t['name'])
TEAMBY = {t['name']: t for t in TEAMS}
pc = []
for pi, p in enumerate(PL['p']):
    rr = rng_for('player', pi, p['n'])
    team = p['t']
    ys = [e[0] for e in p['e']]
    start = max(min(ys) - rr.randint(2, 5), p['b'] + 19)
    stop = min(max(ys) + rr.randint(1, 4), p['b'] + 36, LAST)
    if stop < start: stop = start
    L = LEAGUES.get(team)
    t = TEAMBY.get(team)
    R = L.get('R', 1000) if L else 1000
    p_abroad = 0.04 if R >= 1700 else 0.12 if R >= 1500 else 0.3 if R >= 1300 else 0.5 if R >= 1120 else 0.7
    key = p.get('d') != 1
    if key: p_abroad = min(0.95, p_abroad * 1.4)
    stints = []
    home_ok = L and not L.get('none') and L['f'] <= stop and (L['end'] is None or L['end'] >= start)
    abroad = (not home_ok) or rr.random() < p_abroad

    def pick_league():
        if L and L.get('none'): return LEAGUES[L['abroad']]
        if team in SOVEREIGN and rr.random() < 0.6: return LEAGUES[SOVEREIGN[team]]
        conf = t.get('cur') or t['confed']
        cand = [LEAGUES[n] for n in BYCONF.get(conf, []) if n != team and not LEAGUES[n].get('none') and LEAGUES[n]['R'] >= R + 120 and LEAGUES[n]['f'] <= start]
        if not cand or rr.random() < 0.12:
            cand = [x for x in LEAGUES.values() if not x.get('none') and x['R'] >= 1600 and x['team'] != team]
        w = [(c['R'] - 1000) ** 2 for c in cand]
        return rr.choices(cand, weights=w)[0]
    lg = pick_league() if abroad else L
    # optional move partway
    segs = [(start, stop)]
    if stop - start >= 6 and rr.random() < 0.4:
        mid = rr.randint(start + 3, stop - 2); segs = [(start, mid - 1), (mid, stop)]
    for si, (a, b) in enumerate(segs):
        lgx = lg
        if si == 1 and rr.random() < 0.35 and home_ok and lg is not L: lgx = L   # came home
        a2 = max(a, lgx['f']); b2 = b if lgx['end'] is None else min(b, lgx['end'])
        if b2 < a2: continue
        midy = (a2 + b2) // 2
        cands = [ci for ci in range(len(lgx['clubs'])) if active(lgx, ci, a2) and (('end' not in lgx['clubs'][ci]) or lgx['clubs'][ci]['end'] > b2)]
        if not cands: continue
        tp = top_at(lgx, midy)
        w = []
        for ci in cands:
            wt = 1.0
            if ci in tp: wt = 3.0 + (2.0 * (len(tp) - tp.index(ci)) / len(tp) if key else 0)
            w.append(wt)
        ci = rr.choices(cands, weights=w)[0]
        if stints and stints[-1][0] == lgx['team'] and stints[-1][1] == ci:
            stints[-1][3] = b2
        else:
            stints.append([lgx['team'], ci, a2, b2])
    pc.append(stints)

# ---------------------------------------------------------------- write
order = [t['name'] for t in TEAMS]
idx_teams = {}
for n in order:
    L = LEAGUES[n]
    if L.get('none'):
        idx_teams[n] = {'none': 1, 'text': L['text'], 'ab': L['abroad']}
        continue
    titles = {}
    for s in L['seasons']: titles[s['ch']] = titles.get(s['ch'], 0) + 1
    last = L['seasons'][-1]
    idx_teams[n] = {'n': L['n'], 'ab': L['ab'], 'f': L['f'], 'e': L['end'], 'lvl': L['lvl'], 'fin': L['fin'],
                    'c': [c['n'] for c in L['clubs']], 'nc': len(last['t1']), 't2': 1 if 't2' in last else 0,
                    'ch': [last['y'], last['ch']], 'tt': sorted(([k, v] for k, v in titles.items()), key=lambda x: -x[1])[:3]}
    fo = {k: L[k] for k in ('team', 'n', 'ab', 'fin', 'lvl', 'closed', 'f', 'end', 'born', 't2n', 't2f', 'clubs', 'seasons')}
    if L.get('prev'): fo['prev'] = L['prev']
    fo['kids'] = CHILDREN.get(n)
    json.dump(fo, open(os.path.join(OUT, L['slug'] + '.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

# compact player stints: [team index, club, from, to]
tix = {n: i for i, n in enumerate(order)}
pcs = [[[tix[s[0]], s[1], s[2], s[3]] for s in st] for st in pc]
json.dump({'note': 'Domestic leagues, generated by tools/leagues.py', 'order': order, 'L': idx_teams, 'pc': pcs},
          open(os.path.join(OUT, 'index.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('leagues', sum(1 for L in LEAGUES.values() if not L.get('none')), 'clubs', sum(len(L.get('clubs', [])) for L in LEAGUES.values()),
      'seasons', sum(len(L.get('seasons', [])) for L in LEAGUES.values()))
