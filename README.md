# IGAwiki

A fictional encyclopedia for the International Gridiron Association. Static site: open index.html or serve this folder (`python3 -m http.server`).

## Layout

```
index.html            page shell and sidebar
css/style.css         all styles
js/                   core scripts, loaded in order: core, views, matches, (pages), chrome, app
js/pages/             article builders: confed, gov, cross, history, extra, n38, alltime, changes, leagues, custom (user-created competitions)
data/                 site data (generated, see below)
data/matches/<type>/  one file per competition: wc, cup, qual, regional, friendlies, series, ic, gc, territorial
tools/                Python generators that write data/ (paths set in tools/paths.py)
NOTES.md              working notes: test method, which generators are safe to re-run
```

## Data files

| File | Contents |
|---|---|
| `members-and-wc2034.json` | Confederations, the 250 members, and the 2034 World Cup (groups, knockout, awards, cups, qualifying) |
| `wc2034-details.json` | 2034 World Cup match details, squads, stadiums and coaches |
| `flags.json` | Flag images by country code |
| `matches-1998-2025.json` | Friendlies, regional cups, series and annual championships, 1998-2025 |
| `matches-2026-2050.json` | The same for 2026-2050, plus the 2034, 2038, 2042, 2046 and 2050 World Cup cycles (`next`, `next38`, `next42`, `next46`, `next50`) |
| `players.json` | Players and individual awards |
| `coaches.json` | Head coaches and their spells |
| `governance.json` | Presidents, committees, congresses and rulings |
| `cross-confederation.json` | Cross-confederation events (IC, GC) and their pairings |
| `venues-and-officials.json` | Stadium and referee records |
| `territorial.json` | Territorial championships: a nation and its territories (tools/territorial.py) |
| `match-index.json` | Index of every competition match file |
| `match-dates.json` | Per-match dates |
| `match-scorers.json` | Per-match scorers |
| `home-stadiums.json` | Each team's home grounds: main and second ground in the capital, plus `grounds` (all grounds, including other cities; see tools/homegrounds.py) |
| `leagues/index.json` | Domestic league summaries, club names and players' club careers |
| `leagues/<Slug>.json` | One domestic league: clubs and every season |
