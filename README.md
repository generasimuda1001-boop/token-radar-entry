[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/generasimuda1001-boop/token-radar-entry/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/generasimuda1001-boop/token-radar-entry/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

# Token Launch Radar

An entry for make.fun's [Token Radar](https://make.fun/bounty/token-radar-01) bounty: build the best token launch radar.

The radar reads the sealed DefiLlama snapshot (758 protocols, as of 2026-11-14), finds the protocols
that record no token yet, and ranks 180 of them by an implied launch value — every one of the
snapshot's 40 watchlist protocols, plus 140 more the radar found on its own, including large ones the
watchlist leaves out. Each row carries a six-step farm plan with costs and times.

**The model** (model `radar-2`, in `lib/model.ts`) is calibrated from the snapshot itself: for each
category with at least three live-token peers it takes the median market-cap-to-TVL ratio of those
peers, and values a pre-token protocol at `TVL × category multiple`, adjusted by a bounded growth
term (its 7-day TVL change) and a maturity term (how long it has run with no token). Protocols whose
token already trades are never ranked; the dashboard shows them separately, at market value.

**The dashboard** (`dashboard/`) is a hand-written static page — no framework, no network: a sortable,
filterable board, a detail view for every protocol showing the model's working and its farm plan, a
live-token view, and a model tab that states the formula and the calibration table it used.

Run it the way the grader does:

```
node main.ts --input <snapshot.json> --output <dir>   # or MAKEFUN_OUTPUT_DIR=<dir>
```

`main.ts` (Node 22, standard library only) writes `board.json`, `data.js`, `dashboard/`,
`screenshots/` and `dossier.json` to the output directory, deterministically: two runs, same bytes.

See [STRATEGY.md](STRATEGY.md) for the design choices and their trade-offs.
