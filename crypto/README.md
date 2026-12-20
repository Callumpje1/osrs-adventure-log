# Crypto paper test

A fake 1000 euro that starts in bitcoin and is checked once a day. No real money, no exchange account, no orders.
It is a test of simple rules, not financial advice.

- `strategies.mjs`: the rules. `MAIN` is the one the main fake account follows; the rest are shadow accounts for comparison.
- `paper.mjs`: reads BTC/EUR daily candles and the live bid/ask from Kraken's public API, applies each rule once per closed
  daily candle, books sales at the bid and purchases at the ask minus the fee, and re-runs a backtest over Kraken's candle history.
- `.github/workflows/crypto-paper.yml`: runs it once a day. Results: `crypto.json` on the `paper-test` branch.

Delete the workflow file to stop the test.

## Costs (checked 16 December 2026)

The test assumes 0.4% per switch. Real fees at the smallest size: Bitvavo 0.15% (limit order) or 0.25% (market order);
Kraken Pro 0.40% or 0.80%; "instant buy" screens in apps cost far more (a TUM study measured a 100 euro buy-and-sell
round trip at 0.58% on Bitvavo and 5.81% on Kraken's simple app). `crypto.json` has the backtest at several cost levels
under `backtest.feeCheck`.

## Whipsaws and the vote rule (added 17 December 2026)

Trend rules lose in sideways markets: they buy, the price turns, they sell lower, and pay the cost twice. Each backtest row in
`crypto.json` now also has `stints` (completed periods in BTC), `losingStints`, `worstStintPct` and `daysInBtcPct`, so this is
visible per rule. `vote20_50_100` is a shadow account that follows the majority of the 20-, 50- and 100-day band rules; it started
on the day it was added (see `since` on the account), so compare it from that day.

## Position size (added 18 December 2026)

Research on sizing: making the position smaller when prices swing more cut the extreme losses in long studies, but its extra
return did not hold up out of sample; fixed stop-losses did not help in our own long backtest. So `crypto.json` now has
`backtest.sizeCheck`: MAIN, the 100-day rule, the vote rule and holding at full size, at half size, and sized by the last
30 days of volatility (target 40% a year, steps of 25%). It is a backtest only; no fake account follows it. Each day also
records `vol30Pct`, the yearly volatility of the last 30 days.

## Context signals: fear and greed (added 20 December 2026)

Research on "context signals" (ETF flows, funding rates, fear and greed, on-chain measures): they mostly describe what the price
has already done. ETF flows followed the price and did not lead it in the one study that measured both directions; the funding-rate
"buy signal" rests on seven cases; half of the fear and greed index is built from price itself. So `crypto.json` now has
`backtest.fngCheck`: what bitcoin did 7 and 30 days after a day with the index at 10 or lower, under 25 and above 75, against all
days, and how often such a day was already on the matching side of the 50-day average. Backtest only, before costs, no fake
account follows it. Each day also records `fearGreed`. The index comes from alternative.me's free API; if it cannot be reached
the daily run goes on without it.
