# Crypto paper test

A fake 1000 euro that starts in bitcoin and is checked once a day. No real money, no exchange account, no orders.
It is a test of simple rules, not financial advice.

- `strategies.mjs`: the rules. `MAIN` is the one the main fake account follows; the rest are shadow accounts for comparison.
- `paper.mjs`: reads BTC/EUR daily candles and the live bid/ask from Kraken's public API, applies each rule once per closed
  daily candle, books sales at the bid and purchases at the ask minus the fee, and re-runs a backtest over Kraken's candle history.
- `.github/workflows/crypto-paper.yml`: runs it once a day. Results: `crypto.json` on the `paper-test` branch.

Delete the workflow file to stop the test.
