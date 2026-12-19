# IGAwiki working notes

## Repo and deploy
- Clone: AcadianMapper/igawiki, branch main. Work on a branch and open a pull request; Pages update 1-2 minutes after merge.

## Test method
- Serve locally: python3 -m http.server 8766 in the repo folder.
- Playwright on http://localhost:8766/index.html#route, reload, wait about 1.5 s, collect pageerror, check #main text for "undefined", "NaN", "No article". Phone check: viewport 390 px, scrollWidth must be 390.
- JS syntax check: for f in js/*.js; do node --check $f; done
- Team slugs are capitalised with hyphens, e.g. Canada, United-States.

## Code layout (scripts load in this order)
core, views, matches, then js/pages/ (confed, gov, cross, history, extra, n38, n42, n46, alltime, changes, drama), then chrome, app.
- js/pages/drama.js: controversies (routes iga-controversies and ctrv-<id>). Article text is in the DRAMA object at the top; [[Team]] links a team, [[#route|label]] links a page, '''bold'''. dmLinks({y}|{t}|{gov}) lists related articles on year, team and governance pages.
- js/app.js: loads every file in data/ (see README for what each holds) and route().
- js/matches.js: buildAll() builds ALLM (every match) and the Elo replay; rat(name, year); honours(); compSpec(key) for match pages.
- js/chrome.js: breadcrumbs, year strips, navboxes, sidebar highlight.
- Match pages: route gm-<key>-<n>, data in data/matches/<type>/<key>.json (compPath() in js/views.js). Keys: wcYYYY, cupYYYYC, regN (regional/), frYYYY (friendlies/), srYYYY (series/), icYYYY, gcYYYY, qual2033C, qual2037C.
- data/match-dates.json holds per-match dates for tournaments, used by ALLM.

## Generators (in tools/; some also need the original /home/claude/map workspace files)
All file locations come from tools/paths.py: P('extra.json') gives the new path for an old flat name, comp(key) gives a match file. Scripts still use the old names in comments and variable names.
NEVER re-run (they overwrite data): more34.py, cycle34.py, early.py, wc.py, regional.py, export.py
Safe to re-run (deterministic): past98.py, venues_past.py, players_old.py, venues34.py, cups_past.py, fs_past.py, cross.py, cross_venues.py, gov.py, scorers.py, mgr.py, hist_agg.py
Gap fill (Dec 2026): tools/gaps.py rebuilds data/players.json, match-scorers.json, governance.json and coaches.json from commit 9a5e5ac (old flat names inside that commit), so it is safe to re-run from the repo root; do not run players_old.py, scorers.py, gov.py or mgr.py again, they would drop this work.
2035-2038 additions: wc38.py (2037 qualifying + 2038 World Cup, Palestine's rating arc), ext38.py (friendlies, series, annual, regional, 2036 cups, GC 2035, IC 2037), wc38_venues.py (match details), redate.py / redate_d.py (match dates).
2039-2042 additions (run once, in this order): wc42.py (2041 qualifying + 2042 World Cup; record 20 debutants via the IGA Forward rating lift; safe to re-run), ext42.py (2039-2042 friendlies, series, annual, regional, 2040 cups, GC 2039, IC 2041; appends, so restore data from git before re-running), venues42.py (match details and dates for 2039+ only; safe), hist_agg.py, players42.py (2042 squads, scoring, awards; runs once), gov42.py (congresses, rulings, IGA Forward Committee, coaches to 2042; runs once). tools/ratings2038.json is the year-end 2038 rating table they start from.
2043-2046 additions (run once, in this order): wc46.py (2045 qualifying + 2046 World Cup in Japan, won by Australia; seed search for the storylines; safe to re-run), ext46.py (2043-2046 friendlies, series, annual, regional, 2044 cups, GC 2043, IC 2045; appends, so restore data from git before re-running), venues46.py (match details and dates for 2043+ only; safe), hist_agg.py, players46.py (2046 squads, scoring, awards; runs once), gov46.py (congresses, 2045 election, Match Review Panel, 2046 rulings, coaches to 2046; runs once). tools/ratings2042.json is the year-end 2042 rating table. The 2046 storyline text (WC46TEXT in js/pages/n46.js and the controversy articles in js/pages/drama.js) quotes the generated results, so re-check it if the data change.
2047-2050 additions (run once, in this order): wc50.py (2049 qualifying + 2050 World Cup in Spain, won by Japan over the holders Australia; seed search; safe to re-run), ext50.py (2047-2050 friendlies, series, annual, regional, 2048 cups, GC 2047, IC 2049; appends, so restore data from git before re-running), venues50.py (match details and dates for 2047+ only; the 2050 World Cup is dated by matchday so no team plays twice a day, and knockout kick-offs are 18:00 or later for the heat dispute; safe), homegrounds.py, hist_agg.py, players50.py (2050 squads, scoring, awards; runs once), gov50.py (congresses, Player Welfare Committee, 2050 rulings, coaches to 2050; runs once). tools/ratings2046.json is the year-end 2046 rating table. tools/ratings_by_year.json now runs to 2050 (re-exported from rat(); 1998-2046 values unchanged). The 2050 storyline text (WC50TEXT in js/pages/n50.js, the heat-2050 and wc-expansion-2049 articles in js/pages/drama.js) quotes the generated results.
Wiki clock: RC_SHIFT is 24 (Dec 2026 update days show as December 2050). LASTY=2050; head coach spells ending 2051 mean "present".
Order after changing data: redate.py -> fs_past.py -> cross_venues.py -> redate_d.py -> homegrounds.py -> hist_agg.py
Home grounds (Dec 2026): tools/homegrounds.py adds a 'grounds' list (main, second, then grounds in other cities from its CITIES table) to data/home-stadiums.json and spreads home friendlies, qualifiers and series games over them; in hosted cups and regional tournaments only games at the host's second ground move. Deterministic and safe to re-run. Any venue generator above resets venues to the two capital grounds, so run homegrounds.py and then hist_agg.py after it. Edit CITIES to add or change grounds.

Domestic leagues (Dec 2026): tools/leagues.py writes data/leagues/index.json (league summaries, club names, players' club spells in `pc`, aligned with players.json) and data/leagues/<Slug>.json (clubs and every season). Deterministic and safe to re-run; needs `pip install geonamescache` for place names. Seasons run to LAST (2050); league shapes, club details and names are fixed by SHAPE_LAST (2046), so extending LAST adds seasons without changing earlier ones. Pages are in js/pages/leagues.js (routes iga-leagues, league-<Slug>, league-<Slug>-<year>, club-<Slug>-<n>); per-country files load on demand. Club numbers change if the generator logic changes, so links to club-<Slug>-<n> are only stable for a given run.

User-created competitions (Dec 2026): js/pages/custom.js. Routes iga-custom (list, import, export, published list), iga-custom-new and cust-edit-<id> (creator, with templates), cust-<id> (article), cust-<id>-<n> (match), cust-<id>-y<k> (season of a multi-season league); the same under pub-<id>-... for published ones and shared-<code>~... for share links. Saved in localStorage under igawiki-custom-v1 with results stored. Share links carry only settings, seed and team ratings (deflate + base64url) and rebuild the same results, so changes to cuSim's random draw order change what old links show; saved and published competitions keep their stored results. Scoring model is the one in tools/wc.py; scorers use real players from players.json (nations) or players' club spells (clubs), with invented names filling gaps. Published competitions: exported files in data/custom/, listed by tools/custom_index.py (safe to re-run).
Brackets (Dec 2026): bkLay() in js/core.js lines up rounds whose sizes do not halve and draws bye boxes (or blank space for play-in rounds); used by bracket() and the custom-competition bracket.

## Known limits
- Regional ids are unique: the 1999-2007 editions keep 103-174 and the 2035-2038 editions were moved to 456-527 (Dec 2026 fix). New editions must take max(id)+1 across both regional lists. Every match file's quarter totals equal the listed score; re-check with a scan after any data change.
- Squads have 28 players (11 key + 17 depth, flag d=1). For 2002-2034 only the 11 key players carry scoring; depth players show appearances only. 2038 scoring is fully per match and matches player totals.
- Per-match scorers for 2002-2034 (scorers.json) are not reconciled with tournament totals in players.json.
- Head coach spells ending 2051 mean "present" (LASTY+1; LASTY=2050 is set in js/core.js). Ratings for 1998-2025 are a reconstructed replay. Names are invented.

## Pictures, logos and charts
- `js/media.js` draws every logo, diagram and chart as SVG at page load from the data; no image files to regenerate except the map.
- `tools/confed_map.js` redraws `img/confederation-map.svg` (safe: it only reads data). Run with `NODE_MODULES=<folder with world-atlas, d3-geo, topojson-client, i18n-iso-countries> node tools/confed_map.js`.
- Domestic leagues store standings and playoff results only, not every regular-season game. Club players are only the World Cup players; squads are not generated.

## Revision histories, diffs and talk pages (Dec 2026)
- The wiki's clock runs in the world's time: Recent changes, histories, diffs, talk pages and the footer are dated RC_SHIFT (20) years after the real site update days, so the log is December 2046. The IGAwiki updates page keeps the real dates.
- js/pages/rev.js: rcOld(r) builds each page's older history from its creation (teams from about 2004, players from their first World Cup, matches on match day with live score edits, World Cup pages six years before the tournament, a requested move for each edition), with busy years around its events, vandalism and reverts, protections and bots. rcInfo(r) holds the per-kind rules. Deterministic from the route.
- Diffs: rcWT(r) renders the current article (pageHtml in app.js) and turns it into wikitext (infobox params, prose, lists, wikitables, refs, categories); rcMutate works out the earlier text from the edit summary (typo, copyedit, citation, figures, infobox line, expansion, vandalism and its revert, and so on) and only touches lines whose years are not later than the edit.
- js/pages/talk.js: talk pages with WikiProject banners, assessment, notices and signed discussions. TK_SPECIAL (by route) and TK_CTRV (by controversy id) hold the hand-written discussions; tkGeneric builds the rest from each page's data, with the page's regular editors (rcRegulars). Facts in the hand-written threads quote the generated results, so re-check them if the data change.

## Territorial championships (Dec 2026)
- tools/territorial.py writes data/territorial.json and data/matches/territorial/ter<id>_<year>.json (match key ter<id>_<year>, routes iga-territorial, ter-<id>, ter-<id>-<year>, gm-ter<id>_<year>-<n>) and adds the match files to data/match-index.json. Deterministic and safe to re-run; run hist_agg.py afterwards.
- Eight championships, odd years 1999-2049: Union Cup (home nations + British territories), Coupe des Outre-mer (France), Stars and Stripes Cup (US), Kingdom Cup (Netherlands), Danish Realm Cup, New Zealand Realm Cup, Australian Territories Shield, Interport Cup (China, Hong Kong, Macau).
- Ratings come from tools/ratings_by_year.json (rat() for every team and year, plus each team's first and last match year). The matches carry nr:true in ALLM and are skipped by all three Elo replays in js/matches.js, so they do not change any rating or ranking.
- Pages and hand-written background text: js/pages/terr.js (TERTXT). Team pages, honours, year pages, search, breadcrumbs and the year strip pick them up.

## Continental club championships (Dec 2026)
- tools/clubcups.py writes data/clubcups/index.json (summaries, loaded at start-up) and data/clubcups/<KEY>.json (every edition and match, loaded on demand). Deterministic and safe to re-run; re-run it after tools/leagues.py, because clubs are stored as ti*1000+ci (ti = index in data/leagues/index.json order, ci = club index in the league file). Editions run to LAST (2050); each edition is seeded by competition and year, so extending LAST does not change earlier editions.
- Ten competitions: one per confederation (NAGC Club Champions Cup, Copa Continental de Clubes, AGU Champions League, EEGC Club Cup, CONMENA Club Championship, Coupe UGOA des Clubs Champions, EAGU Champions League, Pan-Asian Club Championship, Moana Club Championship) plus the UAFA's Coupe d'Afrique des Clubs Champions (2004-2030). Edition Y uses the league season Y-1; slots by five-year league coefficient; holders qualify; single-match qualifying rounds, groups of four (single round-robin), knockout, final at a neutral ground. Strength comes from the nation's rating (tools/ratings_by_year.json), league level and the club's season.
- Pages: js/pages/clubcups.js. Routes iga-clubs, ccc-<KEY>, ccc-<KEY>-<year>, ccm-<KEY>-<year>-<n> (n counts qualifying, then group, then knockout matches). Club pages, league pages, national team pages (domestic league section), confederation pages and year pages link to it. Club matches are not in ALLM and do not affect ratings. bracket() in js/core.js takes pre.nm and pre.href for club brackets.

## Player biographies (Dec 2026)
- js/pages/bio.js holds viewOPlayer (route opl-<i>): a full biography for every World Cup player (infobox, early life, club career, international career, style of play, legacy, statistics, honours, records). It replaces the short player page that was in js/matches.js.
- Built at view time from players.json, LG.pc club spells, the per-country league files (loaded on demand: home league for birthplace and youth club, plus each club spell's league), match-scorers.json and the awards. Nothing is stored; text is deterministic from the player index (bioR).
- Stars (any World Cup award, Hall of Fame, top 250 career scorers or a nation's leading scorer) get the longest article with sub-sections and a legacy section; depth players get a short one.
- Birthplace, youth and college years, club appearances, caps after 2030 and the post-career line are invented but consistent with the records. 2030 players keep born/debut/caps from wc2034-details.json. bioCats(i) supplies the categories for chrome.js.
