# Strategy — Token Launch Radar entry

## What the judge rewards, and what we did about it

The competition publishes its judging criteria in order: a working radar that covers the
watchlist; a value model derived from the snapshot's own figures; concrete farm plans with costs
and times; a usable dashboard; and a page that looks made, not pasted. The entry is built against
exactly that list.

## The model: peer-calibrated multiples (radar-2)

- **Calibration, not constants.** The starter model's flat 0.25× TVL for every protocol ignores
  that the market pays very different prices per TVL dollar by category. We compute, per category,
  the median market-cap/TVL of the snapshot's own live-token protocols (≥3 peers required;
  winsorised to [0.05, 5]) and value pre-token protocols with their category's median. Categories
  with too few live peers fall back to the global median (0.21× in this snapshot). Lending
  calibrates to 0.13×, Dexs to 0.34×, RWA to 0.27× — the model can defend every number on the
  board by pointing at the peers behind it.
- **Growth term.** clamp(7d TVL change, −40%, +80%), weight 0.6: rising TVL lifts a value, but one
  hot week cannot carry a rank.
- **Maturity term.** 0.65 → 1.00 over four years of listed history: a protocol that has run for
  years with no token is a larger launch candidate than last month's arrival.
- **Coverage beyond the floor.** The watchlist (40) is covered in full. Beyond it we rank the 140
  strongest remaining pre-token protocols *at any TVL* — the rules call the watchlist a floor,
  never a ceiling, and this snapshot's list leaves out Polymarket International ($320M TVL), which
  the starter's below-the-floor filter would have missed entirely. It ranks #10 here.
- **Exclusions.** Early rows skip wrapped/staked/bridged products, exchange products, and
  versioned pools of other protocols — the same exclusions the house's watchlist rule states.

## Farm plans

Six steps per protocol, generated from its own record: a category-specific core action (supply /
provide / stake / trade / mint…), a second action that shows a real user rather than a one-off
wallet, a weekly cadence step that reacts to the protocol's actual 7-day momentum, a hold window
scaled to its age, and claim-safety and logging steps. Every step carries a cost (capital tiered
by the protocol's TVL, gas priced by its main chain) and a time.

## The dashboard

Hand-written HTML/CSS/JS (~22 KB total, so the dossier carries it whole): sortable and
filterable board (search, category, chain, minimum TVL, watchlist-only), a detail view per
protocol showing the model's arithmetic line by line next to its farm plan, a live-token tab that
keeps traded protocols visibly separate at market value, and a model tab stating the formula and
the full calibration table. Screenshots are real captures of this page (board, Polymarket
International's detail, a Lending filter), taken at 1440×900.

## Known limits

- DefiLlama's record is the only evidence: a protocol may have a token its record does not carry
  (the board says "records no token", never "has none").
- Category medians rest on as few as three peers for thin categories; the winsorised range and
  the global fallback bound the damage, and the dashboard shows the peer count behind every
  multiple so a reader can judge it.
- Implied values are a ranking instrument, not price predictions: they say which launches would
  be worth most if the market paid for them what it pays for their traded peers today.
