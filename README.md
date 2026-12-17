# IGAwiki

A fictional encyclopedia for the International Gridiron Association. Static site: open index.html or serve this folder (`python3 -m http.server`).

## Layout

- `index.html` – page shell and sidebar
- `style.css` – all styles
- `js/` – scripts, loaded in order: `core`, `views`, `matches`, `confed`, `gov`, `cross`, `history`, `extra`, `n38`, `alltime`, `changes`, `chrome`, `app`
  - `app.js` loads the data and holds the hash router, `route()`
  - `chrome.js` adds breadcrumbs, year strips, navboxes, categories and the sidebar highlight
  - `alltime.js` builds the all-time World Cup records and the "at the World Cup" team pages
- `*.json` – generated data (members, matches, players, governance, venues, ranking history, dates)
- `d/` – per-tournament match details, one file per competition key (e.g. `d/wc2038.json`)
