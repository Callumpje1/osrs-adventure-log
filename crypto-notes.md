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

## 2026-12-16 (day 1 review, 06:52 UTC / 07:52 Dutch time)

Workflow: GitHub's scheduler did NOT start the 00:25 UTC run (same failure as the flip test: 0 scheduled runs in this repo overnight). The review started it by hand at 06:53 UTC
(`gh api -X POST repos/callumpje1/osrs-adventure-log/actions/workflows/crypto-paper.yml/dispatches -f ref=main`), success. So the candle of 15 Dec was checked about 6.5 hours after it closed.
Until the scheduler works, every review must start the run first, then read crypto.json. Fill time is then about 07:00 UTC, not 00:25: a limit of the test, say so.

Results (bid 41,285.8 at 06:53 UTC; start bid 42,036.2 on 15 Dec 21:45 UTC):
- MAIN (50-day band) 996.00, in euros. Holding 982.15. Difference +13.85, entirely because bitcoin fell 1.8% in nine hours. One data point: no evidence.
- 20-day band, 100-day band, EMA 10/30, 30-day momentum: all 996.00, in euros (all sold at the first check on 15 Dec, cost 4.00 each). 20/10 breakout still in BTC: 982.15.
- No trades today. Total trades in the test: 5 sells on day 0, 0.4% each.
- Why in euros: close 41,114 is far below every average (news site gives the dollar EMA20 near 51,200 and EMA50 near 60,100 with price near 44,750).
- Backtest to 15 Dec, 520 days: hold 401 (62% worst drop); 50-day band 878 (13 switches); 20-day 869 (21); 100-day 836 (9); EMA 881 (15); momentum 758 (49); breakout 665 (17).
  365 days: hold 559; 20-day 1142; 50-day 995; 100-day 1019; EMA 1034; momentum 860; breakout 883. Same picture as day 0: less loss than holding, no profit over 520 days.

Research topic 1: real trading costs for a Dutch retail user.
- Bitvavo (Dutch, order book): 0.15% maker / 0.25% taker under 100,000 euro of monthly volume; iDEAL and SEPA deposits free. https://bitvavo.com/en/fees
- Kraken Pro: lowest tier is now 0.40% maker / 0.80% taker (new tiers since 9 July 2026; 0.30/0.60 from 2,500 dollar monthly volume). https://www.kraken.com/en-gb/pro/fees , https://blog.kraken.com/product/pro/new-kraken-pro-fee-tiers
  So the day-0 comment "0.4% = Kraken Pro taker plus spread" was wrong: a market order there costs 0.8%.
- Spread on Kraken BTC/EUR at both runs: 0.1 euro on 41,000 to 42,000 (0.0002%). On an order book the fee is nearly the whole cost for 1000 euro.
- "Instant buy" screens are the expensive route: TUM project study (brief April 2026, real 100 euro round trips Oct to Nov 2025): Bitvavo -0.58%, BSDEX -0.88%, Bison -2.58%, Kraken -5.81%, Bitpanda -6.23%, Coinbase -7.49%.
  https://www.fa.mgt.tum.de/fileadmin/w00chf/law/Abschlussarbeiten/Pricing_Study_Research_Brief.pdf (student project study, small sample, one period: direction is credible, exact numbers less so; -0.58% round trip on Bitvavo is about 0.29% per side, matching 0.25% taker plus a little spread.)
- AFM (April 2026, 33 licensed providers): cost information lacking at 19; spreads and mark-ups "often unclear or completely absent". https://www.afm.nl/~/profmedia/files/rapporten/2026/marketing-cost-disclosures-casps.pdf
- Not checked today: euro withdrawal fees, and whether Kraken's Dutch entity has a different schedule (the fee page says terms depend on the legal entity).
What holds up: 0.4% per switch is cautious for Bitvavo, right for a Kraken Pro limit order, too low for a Kraken Pro market order, far too low for any instant-buy app.

Effect of cost on the 520-day backtest (exact: every switch multiplies by 1 minus cost, signals do not depend on cost), end value at 0.25% / 0.4% / 0.8% / 1.5%:
50-day band 895 / 878 / 833 / 760; 20-day 897 / 869 / 799 / 688; 100-day 847 / 836 / 806 / 756; EMA 901 / 881 / 829 / 746; momentum 816 / 758 / 622 / 440; breakout 682 / 665 / 621 / 551. Hold 401.
Ranking is stable from 0.25% to 0.8%; few-switch rules suffer least; nothing made money at any cost level. FEE stays 0.4% (inside the real range; changing it would change no conclusion).

News (context, not a signal): bitcoin near 44,750 dollars, below all daily averages, Fear and Greed index 6, supply held at a loss at an 11-year high.
https://en.cryptonomist.ch/2026/12/16/bitcoin-price-supply-held-loss-hits-year-december-16-2026

Changed: pull request #27 (branch crypto-review), NOT merged, waits for Callum: paper.mjs adds `backtest.feeCheck` (backtest at 0.25/0.4/0.8/1.5%) and `spreadPct` per day; cost comments corrected. MAIN and FEE unchanged.
Tested only against made-up prices (Kraken unreachable from the review session).

Hypotheses and what to check next:
- H1: with every trend rule already in euros and price about 13% under the 20-day and 25% under the 50-day average (dollar EMAs from the news item), the week will probably contain no further MAIN trade. Then the week tests plumbing only.
- Tomorrow: start the run by hand first; check #27 merged and feeCheck matches the table above (within rounding); topic 2 (trend following evidence and where it fails).
- Later: a limit-order (maker) fill is cheaper but may not fill; the paper test cannot model that honestly without intraday data. Note for topic 3.
- Day-0 open question still open: volatility sizing (topic 3), walk-forward choice of length.
