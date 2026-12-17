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

## 2026-12-17 (day 2 review, 06:52 UTC / 07:52 Dutch time)

Workflow: the scheduler did run, but late: "schedule" run at 06:16 UTC for the 00:25 slot (yesterday's also came late, 11:50 UTC, and replaced the day-1 snapshot taken by hand at 06:53).
So checks happen about 6 to 11 hours after the candle closes. No hand start needed today. Pull request #27 was merged on 16 Dec; `backtest.feeCheck` is in crypto.json and matches yesterday's table within a few euros (one more candle).

Results (bid 42,152.8 at 06:16 UTC; start bid 42,036.2):
- MAIN (50-day band) 996.00, in euros. Holding 1002.77. MAIN is now 6.77 BEHIND holding: bitcoin bounced about 2.8% since yesterday's snapshot (41,014 to 42,153).
  Yesterday MAIN was about 20 ahead, today 7 behind. The sign flipped in one day: this is noise, and exactly why a week proves nothing about the rule.
- 20-day band, 100-day band, EMA 10/30, 30-day momentum: 996.00, all in euros. 20/10 breakout: in BTC, 1002.77.
- No trades today. Total in the test: 5 sells on day 0, 4.00 euro each.
- Why in euros: close 41,225 on 16 Dec, still far below the averages (news: no reclaim of resistance near 50,000 dollars; price "below several longer-term moving averages").
- Backtest to 16 Dec, 520 days: hold 406 (62% worst drop); 50-day band 888 (13 switches); 20-day 879 (21); 100-day 846 (9); EMA 892 (15); momentum 767 (49); breakout 673 (17).
  365 days: hold 551; 20-day 1142; 50-day 995; 100-day 1019; EMA 1034; momentum 860; breakout 930. 90 days: every rule made exactly one switch (the sale) and sits at 988 to 1119 against 619 for holding.
  Unchanged picture: less loss than holding, no profit over 520 days. All windows end in the same crash, so they are not independent evidence.

Research topic 2: trend following and time-series momentum: evidence and where it fails.
- Long-run evidence exists, outside crypto: Hurst, Ooi and Pedersen (2017), 67 markets since 1880, positive in every decade after assumed costs and fees; but the strategy lost "up to 25%, over extended time periods",
  struggles in long periods without clear trends and in sharp reversals, and can miss fast crashes. https://fairmodel.econ.yale.edu/ec439/hurst.pdf (read through a summary tool; exhibits with exact numbers did not come through).
- Why it had a bad decade: Babu and others (2020), "You Can't Always Trend When You Want": 2010 to 2018 was weak because market moves were small, not because the method broke. Their signal is a blend of 1-, 3- and 12-month look-backs.
  https://alphaarchitect.com/2020/04/13/trend-following-reality-you-need-trends-to-trend-follow/ (summary, not the paper).
- The statistical case is disputed: Huang, Li, Wang and Zhou (2020) find the evidence "weak, particularly for the large cross section of assets"; the pooled regression behind the original result is unreliable, and over 1986 to 2015 trend (4.8% a year)
  was not significantly better than simply holding what went up over the long run (3.0%). A reply argues the effect is real on longer data, but that live trend funds earned about 4 points a year less than the paper strategy and their net edge was not significant.
  https://buttondown.com/mdickens/archive/contra-time-series-momentum-is-it-there/ (a blog discussing the paper: secondary source).
- Bitcoin specifically: Hudson and Urquhart (2019), 14,919 technical rules on bitcoin and three other coins to end 2017. In-sample: significant, and many rules beat holding on downside risk rather than on return; break-even costs 8 to 148 basis points.
  Out-of-sample (Jan to Jun 2018): the best in-sample rules LOST money on bitcoin; the authors say bitcoin "does not offer any predictability in the out-of-sample period". https://link.springer.com/article/10.1007/s10479-019-03357-1
- Crypto "trend factor": Fieberg and others (JFQA 2025) report 3.87% a week for a long-short trend portfolio across about 3,200 coins. A replication (Pang and Wang, Oct 2026) finds that after correcting implementation details the full-universe result falls to 0.05% a week,
  and net of costs it is negative. https://www.cambridge.org/core/services/aop-cambridge-core/content/view/S0022109024000747 , https://arxiv.org/pdf/2611.01951 (both are about many small coins and short selling, not about one BTC switch: indirect evidence only; first 100,000 characters read).
What holds up: (a) trend rules cut the worst drops; that is the consistent finding and matches our backtest. (b) Higher return than holding is not reliable, least of all for a rule picked because it scored best. (c) They fail in sideways markets (whipsaw) and V-shaped reversals.
(d) Paper results overstate live results by a wide margin. (e) Serious versions blend several look-backs instead of trusting one length.
Consequence for the test: MAIN should be judged on drawdown and number of losing round trips, not on beating holding in a given week. Today's bounce is the small version of (c): the rule is out and misses it.

News (context, not a signal): bitcoin about 45,000 dollars, 24h range 42,500 to 45,300, 64% under the October 2025 high; US spot ETF outflows over 1 billion dollars in recent sessions; Fed raised rates in early December; Fear and Greed 5 to 8.
https://www.cryptotimes.io/2026/12/17/bitcoin-price-today-btc-near-45k-with-96-of-supply-mined-and-outflows-rising/

Changed: pull request #34 (branch crypto-review-day2), NOT merged, waits for Callum: https://github.com/Callumpje1/osrs-adventure-log/pull/34
- paper.mjs: backtest rows also get stints, losingStints, worstStintPct, daysInBtcPct (whipsaw visible per rule); accounts created later get `since`.
- strategies.mjs: shadow `vote20_50_100` (majority of the 20/50/100-day band rules). Not backtested on real prices yet. It will start in BTC on merge day and probably sell at once (-0.4%).
- MAIN and FEE unchanged. Tested against made-up prices only; node --check passes.

Hypotheses and what to check next:
- H1 (from day 1) stands: no MAIN trade expected this week. For the 20-day band to buy, price must close 2% above the 20-day average; watch whether a continued bounce triggers the short rules first (20-day band, momentum30) and whether that is a whipsaw.
- H2: over 520 days, more than half of each rule's stints in BTC ended at a loss, and the profit came from a few long ones. Check in crypto.json after #34 is merged.
- H3: the vote rule lands between the 20- and 100-day rules on end value with a drawdown no worse than the 50-day. If it is not clearly better on drawdown or losing stints in both windows, it is not worth the extra complexity.
- Tomorrow: topic 3 (position sizing, volatility targeting, maximum loss rules, why most short-term traders lose). Check #34 merged and read the new fields. Check the scheduler delay again.
- Still open: walk-forward choice of length needs more than Kraken's 720 candles (Binance data API from Actions, untested).
