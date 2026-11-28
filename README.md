# Nusantara in Numbers — Indonesia National Statistics

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/Dimasapn-ai/national-statistics-site/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/Dimasapn-ai/national-statistics-site/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

An original, fully offline national-statistics site for Indonesia: ten headline
indicators tracked from 2015 to 2024 (population, GDP growth, GDP per capita,
inflation, poverty, unemployment, the Gini ratio, human development, life
expectancy and exports), each with an SVG chart, a full data table, a plain
definition, an insight note and its source — plus twenty profiled provinces in a
sortable, filterable table, province pages measured against the national
figures, and a two-province comparison tool. Live search covers both indicators
and provinces. All figures are the published headline series of Statistics
Indonesia (BPS) and Bank Indonesia, rounded as BPS headlines them; the site is
an independent showcase and is not affiliated with BPS.

## Run it

The site is plain static files under `app/` with no build step:

```
node serve.ts          # serves app/ at http://localhost:8080
```

or serve `app/` with any static HTTP server. Hash routes: `#/` overview,
`#/indicators`, `#/indicator/<slug>`, `#/provinces`, `#/province/<slug>`,
`#/compare[/<slug>/<slug>]`, `#/about`.

## Hand it in (make.fun)

```
MAKEFUN_OUTPUT_DIR=out node main.ts
```

copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored `buildDossier` from
`vendor/makefun-frontend.ts` (unchanged kit copy).

## License

MIT — see `LICENSE`.
