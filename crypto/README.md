# Crypto paper test

A fake 1000 euro that starts in bitcoin and is checked once a day. No real money, no exchange account, no orders.
It is a test of simple rules, not financial advice.

- `strategies.mjs`: the rules. `MAIN` is the one the main fake account follows; the rest are shadow accounts for comparison.
- `paper.mjs`: reads BTC/EUR daily candles and the live bid/ask from Kraken's public API, applies each rule once per closed
  daily candle, books sales at the bid and purchases at the ask minus the fee, and re-runs a backtest over Kraken's candle history.
- `.github/workflows/crypto-paper.yml`: runs it once a day. Results: `crypto.json` on the `paper-test` branch.

Delete the workflow file to stop the test.

## What history says (tested 15 December 2026)

Daily candles from Binance, 1000 starting in BTC, 0.4% cost per switch, rules decided on the daily close.

BTC/USDT, March 2018 to December 2026 (8.8 years): holding grew 17% a year with a 77% worst drop. The average-with-a-band
rules grew 28% to 46% a year with worst drops of 44% to 58%: 50-day with 2% band 34% a year (56% drop, 10 trades a year),
100-day with 2% band 46% (44% drop, 5 trades a year), 150-day with 2% band 38%. Over rolling one-year windows the 100-day rule
beat holding 65% of the time and ended above its start 77% of the time; its worst year ended at 579.
Rules without a band trade two to four times as often and do worse. Breakout and plain momentum rules were weaker (20% to 28% a year).

BTC/EUR, July 2020 to December 2026 (6.4 years): holding 29% a year (74% drop); 50-day band 52%, 100-day band 44%,
120-day band 45% (42% drop). Bad years still lose: in 2022 the band rules ended a 1000 start at about 580 to 790 (holding: 367).

So the trend-with-band family has beaten holding with smaller drops across two full cycles, the exact length (50 to 150 days)
matters less than having the band, and no rule avoids losing years. Lengths were compared on the full history, so the best
single number is flattered; pick from the middle of the range, not the top.
