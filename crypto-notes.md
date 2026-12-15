# Crypto paper test notes

## 2026-12-15 (day 0, written in chat with Callum)

Long-history backtest done (see crypto/README.md once pull request 22 is merged): Binance daily candles, BTC/USDT 2018 to 2026 and BTC/EUR 2020 to 2026.
Trend rules with a 2% band beat holding with smaller drawdowns over both periods (28% to 46% a year vs 17% for holding on USDT; 35% to 52% vs 29% on EUR),
still lose in bad years (2022), and the exact average length between 50 and 150 days matters less than the band. MAIN stays the 50-day band rule; the 100-day
band rule is a shadow account. Kraken's OHLC endpoint only gives 720 candles, but Binance's public data API (data-api.binance.vision) gives full history;
it was reached through a browser tab, and it should be reachable from GitHub Actions if a longer backtest is added to crypto/paper.mjs (check, some regions are blocked).
Open questions: the real cost per switch for a Dutch retail user; whether sizing by volatility improves the worst year; out-of-sample choice of length (walk-forward).

## 2026-12-15, later: common tips tested on long history (Binance daily, 0.4% per switch)

BTC/USDT 8.8 years: 50-day band rule 34% a year (56% worst drop); adding a trailing stop of 15%, 20% or 25% lowered it to 25% to 28% with no smaller drop;
100-day band 46% (44% drop), with a 20% trailing stop 31%. A trailing stop on plain holding: about 0% a year. 20/100 average crossover 25% to 28% (60% drop); 50/200 crossover 10%.
Half position size halves the return and roughly halves the drop (50-day: 18% a year, 33% drop; 100-day: 23%, 25% drop): a risk choice, not an edge.
Conclusion: stop-losses and crossovers did not improve the band rule; position size is the lever for someone who wants smaller drops. MAIN unchanged.
