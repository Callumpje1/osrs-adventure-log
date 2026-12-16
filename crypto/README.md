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
