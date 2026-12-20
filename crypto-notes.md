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

## 2026-12-18 (day 3 review, 06:52 UTC / 07:52 Dutch time)

Workflow: scheduled run at 05:41 UTC for the 00:25 slot (late again, about 5 hours), success. Pull request #34 was merged on 17 Dec; the new backtest fields and the vote account are in crypto.json.

Results (bid 41,744.9 at 05:41 UTC; start bid 42,036.2):
- MAIN (50-day band) 996.00, in euros. Holding 993.07. MAIN is 2.93 ahead. The sign has now flipped twice in three days (+20, -7, +3): noise.
- 20-day band, 100-day band, EMA 10/30, 30-day momentum: 996.00, in euros. 20/10 breakout: in BTC, 993.07.
- vote20_50_100 started today at 05:41 with 1000 at bid 41,744.9 and sold at once, as predicted: 996.00, cost 4.00. Compare it from today only.
- Trades in the test: 6 sells in total (5 on day 0, 1 today by the new account), 4.00 euro each. MAIN: 1 trade.
- Why in euros: close 41,749 on 17 Dec; dollar price about 44,800 against EMA20 49,971, EMA50 58,881, EMA200 68,686 (news item below). About 10% under the 20-day average, 24% under the 50-day.
- Backtest to 17 Dec, 520 days: hold 409 (62% worst drop); 50-day band 883 (13 switches, 26% drop); 20-day 874 (21, 29%); 100-day 841 (9, 26%); EMA 887 (15, 30%); vote 890 (15, 26%); momentum 763 (49, 41%); breakout 669 (17, 35%).
  365 days: hold 569; 20-day 1142; 50-day 995; 100-day 1019; EMA 1034; vote 1032; momentum 860; breakout 947.
- H2 confirmed: most stints in BTC ended at a loss. 520 days: 50-day 5 of 7, 20-day 7 of 11, 100-day 4 of 5, EMA 6 of 8, vote 6 of 8, momentum 21 of 25, breakout 7 of 9. Worst single stint -5% to -13%.
  The rules are in BTC only 37% to 45% of days. So following such a rule means losing small most of the time and waiting for a rare long winner. In these 520 days no such winner came.
- H3 not supported: the vote rule (890, 26% drop, 6 of 8 losing) is within noise of the 50-day rule (883, 26%, 5 of 7). Its worst stint is milder (-5.3% vs -8.4%), from one sample. Not worth promoting; keep as shadow.

Research topic 3: position sizing, risk, and why most short-term traders lose.
- Volatility targeting (smaller position when prices swing more): Harvey and others (Man Group, 2018), 60+ assets, daily data from 1926: it improves return per unit of risk for shares and credit, effect "negligible" for bonds, currencies and commodities;
  in all asset classes it makes extreme returns less likely and the worst drops milder, because big falls tend to come when volatility is already high. https://www.man.com/insights/the-impact-of-volatility-targeting (the firm's own summary; no numbers on the page; bitcoin not in the study).
- But as a source of extra return it fails out of sample: Cederburg, O'Doherty, Wang and Yan (2020), 103 share strategies: volatility-managed versions "do not systematically outperform" the plain ones in real time, although 77 of 103 looked better in sample.
  https://alphaarchitect.com/does-portfolio-timing-based-on-volatility-signals-outperform-buy-and-hold/ (summary, not the paper).
- Stop-losses: Kaminski and Lo: if prices follow a random walk a simple stop-loss always lowers expected return; it only adds value when returns trend. Their positive result is for US shares switching into bonds, monthly, 1950 to 2004.
  https://ideas.repec.org/p/hhs/sifrwp/0063.html (abstract). Fits our day-0 backtest: trailing stops of 15% to 25% on top of the band rule lowered return without a smaller drop. The band rule already is the exit.
- Why most short-term traders lose: Brazil, everyone who day-traded futures for 300+ days (2013 to 2015): 97% lost money, 0.4% earned more than a bank teller, "no evidence of learning". https://ideas.repec.org/p/fgv/eesptd/525.html (abstract).
  Taiwan, all day traders 1992 to 2006 (about 360,000 a year): about 13% to 15% profitable after fees in a given year, under 1% (about 1,000) reliably so. https://faculty.haas.berkeley.edu/odean/papers/day%20traders/Day%20Trading%20Skill%20110523.pdf
  Bitcoin app users: BIS Bulletin 69: "a majority of crypto app users in nearly all economies made losses on their bitcoin holdings" (2015 to 2022); in the 2022 crashes large holders sold while small retail investors bought. https://www.bis.org/publ/bisbull69.htm (the exact percentage is in the PDF, which did not load: not quoted).
  These are day traders in futures and shares, not once-a-day BTC switching: the direction carries over (costs and frequency), the percentages do not.
What holds up: (a) position size is the one reliable lever on how bad the worst period gets; it buys a milder ride, not more return. (b) Volatility sizing reduces tail losses in the long studies; untested on bitcoin here.
(c) Extra stop-losses on a trend rule: no support. (d) The more often people trade, the more surely they lose after costs; skill that lasts exists but is under 1%. This matches our momentum30 row (49 switches, worst result of the trend rules).
Consequence for the test: nothing changes in MAIN. Judge a rule on worst drop and on how it behaves when most of its trades lose (H2), and treat size as a separate, personal choice.

News (context, not a signal): bitcoin about 44,800 dollars, below EMA20/50/200 (49,971 / 58,881 / 68,686), Fear and Greed 8; a revised "Waystone" quantum-security proposal for Bitcoin was published; other outlets report a bounce to 46,000 led by ether.
https://en.cryptonomist.ch/2026/12/18/bitcoin-price-needs-hourly-close-above-confirm-december-18-2026/

Changed: pull request #36 (branch crypto-review-day3), NOT merged, waits for Callum: https://github.com/Callumpje1/osrs-adventure-log/pull/36
- paper.mjs: `backtest.sizeCheck` (MAIN, 100-day, vote, hold at full size, half size, and sized by 30-day volatility with a 40% target in steps of 25%); `vol30Pct` per day. Backtest only, no account follows it.
- MAIN and FEE unchanged. Tested against made-up prices only (the full-size rows equal the existing backtest rows exactly); node --check passes.

Hypotheses and what to check next:
- H1 stands: no MAIN trade expected this week.
- H4: on real candles, volatility sizing lowers the worst drop of the 50-day rule by less than half size does, and costs a few extra switches. If its drop is not clearly below full size in both windows, it is not worth the complexity: half size is the simple answer.
- H5: bitcoin's 30-day volatility is now far above 40% a year (crash month), so `shareNowPct` will read 25% to 50%. Check after merge.
- Tomorrow: topic 4 (mean reversion and buying sharp drops). Read sizeCheck if #36 is merged. Scheduler delay: 6h, 6h, 5h so far.
- Still open: walk-forward choice of length (needs Binance history from Actions); BIS exact loss percentage.

## 2026-12-19 (day 4 review, 06:52 UTC / 07:52 Dutch time)

Workflow: scheduled run at 05:30 UTC for the 00:25 slot (5 hours late again), success. Pull request #36 was merged on 18 Dec; `backtest.sizeCheck` and `vol30Pct` are in crypto.json. No open pull request at the start of the review.

Results (bid 44,005.1 at 05:30 UTC; start bid 42,036.2):
- MAIN (50-day band) 996.00, in euros. Holding 1046.84. MAIN is 50.84 BEHIND holding: bitcoin rose about 5.4% since yesterday's snapshot (41,745 to 44,005), news says over 11% in two days from the low.
  Difference by day: +20, -7, +3, -51. This is the V-shaped bounce that trend rules are known to miss (day 2, point c). Still one bounce in one week: it says nothing about the rule, in either direction.
- 20-day band, 100-day band, EMA 10/30, 30-day momentum, vote: 996.00, all in euros. 20/10 breakout: in BTC, 1046.84 (it never sold: price did not close under its 10-day low).
- No trades today. Total in the test: 6 sells, 4.00 euro each. MAIN: 1 trade.
- Why in euros: close 42,846 on 18 Dec. The rule buys only on a close 2% above the 50-day average; by the dollar figures of 18 Dec the 50-day EMA was about 24% above price, so one or two up days do not come close. Exact levels come from the `levels` field after #38.
- Backtest to 18 Dec, 520 days: hold 418 (62% worst drop); 50-day band 879 (13 switches, 26%); 20-day 869 (21, 29%); 100-day 837 (9, 26%); EMA 882 (15, 30%); vote 885 (15, 26%); momentum 759 (49, 41%); breakout 666 (17, 35%).
  365 days: hold 588; 20-day 1142; 50-day 995; 100-day 1019; EMA 1034; vote 1032; momentum 860; breakout 954. Unchanged picture.
- Size check (first real numbers), 50-day rule, 520 days / 365 days: full 879 (26% drop) / 995 (19%); half 943 (14%) / 1002 (10%); volatility-sized 881 (25%) / 997 (18%), with 2 extra switches.
  H4 confirmed: volatility sizing changed almost nothing (average share in BTC 43% both ways). Reason: 30-day volatility was under the 40% target for most of the period and only rose once the crash was under way, and by then the rule was already in euros.
  Same for the 100-day rule (820 vs 837, drop 26% both) and for holding (427 vs 418, drop 60% vs 62%). Half size halves the drop, as on day 0. Volatility sizing is not worth the complexity here; half size is the simple lever. One 520-day period, so "no use here", not "no use ever".
  H5 confirmed: 30-day volatility 83% a year, the sizing rule would hold 50%.

Research topic 4: mean reversion and buying sharp drops.
- Shares, long history: AQR, "Hold the Dip" (2025): 196 buy-the-dip variants on the S&P 500 (drops of 5% to 20% over 1 week to 1 year, held 1 month to 5 years), 1965 to 2025. On average a slightly lower return per unit of risk than holding (Sharpe -0.04; -0.27 since 1989),
  over 60% of variants worse than holding, only 16 of 196 statistically significant, before costs. Their reason: a dip buyer is usually positioned against the trend. In the four worst falls since 2000 the average dip variant lost 18% while a trend-fund index gained 29%.
  https://www.aqr.com/-/media/AQR/Documents/Alternative-Thinking/AQR-Alternative-Thinking---Hold-the-Dip.pdf?sc_lang=en (read through a summary tool; AQR sells trend funds, so not a neutral party; shares, not bitcoin). Independent summary with the same numbers: https://alphaarchitect.com/is-trend-following-better-than-buy-the-dip/
- Bitcoin, the day after a big move: Caporale and Plastun (2019), BTC, ETH, LTC to Sep 2019: on the day itself the price keeps going in the direction of the shock; the next day is mixed (bitcoin: continuation after sharp drops, reversal after sharp rises; ether the opposite),
  bitcoin's next-day results were not statistically different from random trading, and costs were not included. https://www.brunel.ac.uk/economics-finance-and-accounting/research/pdf/1917-Oct-GMC-Momentum-effect-in-the-Cryptocurrency-Market-after-One-day-Abnormal-Returns.pdf
- Across coins: Zaremba and others (2021), 3,600+ coins, daily: yesterday's losers beat yesterday's winners, but that comes from illiquid small coins; "the handful of largest and most tradeable coins exhibit daily momentum rather than a reversal". https://ideas.repec.org/a/eee/finana/v78y2021ics1057521921002349.html (abstract only).
- Within the day: a study of intraday bitcoin finds negative autocorrelation at 1, 2 and 4 hours and stronger reversals after larger moves (https://epub.ub.uni-muenchen.de/97651/, abstract only, authors not shown on the page).
  But Wu and Pinsky (2026), hourly Kraken BTC 2016 to 2025, 12-hour sessions: the best reversal rule ended near 95,000 against 20,200 for holding in sample at zero cost, not significant after correcting for trying 300 combinations, and when picked on 2016 to 2020 it underperformed holding in 2021 to 2025.
  https://www.mdpi.com/1911-8074/19/9/692 (first 100,000 characters read). Not usable with one check a day anyway.
- Not reached: Caporale and Plastun (2018) "Price overreactions in the cryptocurrency market" (PDF failed), "Asymmetric mean reversion of bitcoin price returns" (blocked). Not quoted.
What holds up: (a) on the largest coin, at daily frequency, there is no reliable bounce after a sharp drop; evidence is mixed and untested after costs. (b) Reversal effects that do show up sit in small illiquid coins or inside the day, where costs and effort are highest.
(c) The one long study that tests dip buying as a rule finds it no better than holding and worse than trend following in deep falls. (d) Every apparent winner here failed out of sample or was never tested after costs: same lesson as day 2.
Consequence for the test: no dip-buying shadow account. Today's bounce after a crash looks like a case for buying dips, but one bounce is an anecdote; the falls of October to early December contained many dips that kept falling.

News (context, not a signal): bitcoin about 46,900 dollars early Saturday, Friday close 45,700 (+2.1%) on turnover about two thirds of the 20-day average; over 11% up in two days. Reasons given: shares rallied (S&P 500 +5.9% in three sessions), short covering (416 million dollars of shorts liquidated in 24h),
easing quantum-computing fears. US spot ETFs still had net outflows above 1.16 billion dollars over six sessions, so the move is put down to sentiment and derivatives, not spot buying.
https://www.kucoin.com/news/flash/bitcoin-rallies-over-11-in-two-days-amid-market-recovery-and-short-squeeze , https://thecryptobasic.com/2026/12/19/crypto-price-analysis-btc-eth-pepe-sol-and-sui-dec-19-ethereum-closes-above-1500-as-bitcoin-rebounds-to-46881/

Changed: pull request #38 (branch crypto-review-day4), NOT merged, waits for Callum: https://github.com/Callumpje1/osrs-adventure-log/pull/38
- paper.mjs: `backtest.dipCheck` (what bitcoin did 1 and 7 days after a day of -5% or worse and after a week of -15% or worse, against all days, split above/below the 50-day average; before costs; backtest only);
  `levels` per day (50-day average, close needed for MAIN to buy and to sell, distance of the close from the 20- and 50-day averages).
- MAIN and FEE unchanged, no new account. Tested against made-up prices only; node --check passes.

Hypotheses and what to check next:
- H1 stands: no MAIN trade expected this week. With `levels` this becomes checkable: how many percent must the close rise to reach buyAbove.
- H6: in our candles, the average 7-day change after a sharp drop is not clearly better than for all days once 0.8% round-trip cost is taken off, and it is worse for drops below the 50-day average than above it. Expect few cases (n under 30): treat as anecdote either way.
- H7: if the bounce continues, the 20-day band and momentum30 buy first (momentum30 when the close passes the close of 30 days earlier). Watch whether those purchases end as losing stints (whipsaw).
- Tomorrow: topic 5 (market context signals with free data: funding rates, ETF flows, fear and greed, on-chain; any out-of-sample evidence). Read dipCheck and levels if #38 is merged.
- Final report is due 23 Dec. Lessons so far for the skill: costs (day 1), judge on drawdown and losing stints (days 2 and 3), half size is the lever (days 0, 3, 4), no stop-loss add-ons (day 0, 3), no dip buying (day 4), a week proves plumbing only.
- Still open: walk-forward choice of length (needs Binance history from Actions); BIS exact loss percentage; scheduler runs 5 to 11 hours late every day.

## 2026-12-20 (day 5 review, 06:52 UTC / 07:52 Dutch time)

Workflow: scheduled run at 05:25 UTC for the 00:25 slot (5 hours late, as every day), success. Pull request #38 was merged on 19 Dec; `backtest.dipCheck` and `levels` are in crypto.json. No open pull request at the start of the review.

Results (bid 43,420.6 at 05:25 UTC; start bid 42,036.2):
- MAIN (50-day band) 996.00, in euros. Holding 1032.93. MAIN is 36.93 BEHIND holding. Difference by day: +20, -7, +3, -51, -37. Bitcoin slipped 1.3% since yesterday's snapshot (44,005 to 43,421).
  Still one bounce in one week: says nothing about the rule in either direction.
- 20-day band, 100-day band, EMA 10/30, 30-day momentum, vote: 996.00, all in euros. 20/10 breakout: in BTC, 1032.93.
- No trades today. Total in the test: 6 sells, 4.00 euro each. MAIN: 1 trade.
- Why in euros, now with exact levels: close 44,113 on 19 Dec; 50-day average 54,889; MAIN buys on a close above 55,987, which is 27% above the close. The close is 19.6% under the 50-day and 2.0% under the 20-day average.
  H1 is now checkable and stands: no MAIN purchase is possible this week short of a 27% jump (the average itself falls a little each day, but not that fast).
  H7 is live: the 20-day band buys on a close 2% above the 20-day average, about 4% above yesterday's close. It could trigger within days if the bounce resumes. Watch whether that purchase ends as a losing stint.
- Backtest to 19 Dec, 520 days: hold 435 (62% worst drop); 50-day band 888 (13 switches, 26%); 20-day 879 (21, 29%); 100-day 846 (9, 26%); EMA 891 (15, 30%); vote 894 (15, 26%); momentum 767 (49, 41%); breakout 673 (17, 35%).
  365 days: hold 586; 20-day 1125; 50-day 995; 100-day 1019; EMA 1034; vote 1032; momentum 860; breakout 925. Unchanged picture.
- Dip check (first real numbers, 520 days of candles, before costs). All days: next 7 days -0.98% on average, 43% ended higher.
  After a day of -5% or worse (14 cases, 13 of them below the 50-day average): next day -0.26% (50% up), next 7 days -4.44% (29% up). Worse than an ordinary day.
  After a week of -15% or worse (10 cases, all below the 50-day average): next day +1.04% (50% up), next 7 days +1.09% (60% up). Better than an ordinary day, but 0.8% of that goes to the round trip, and 10 overlapping cases from two or three crashes are really two or three cases.
  H6: confirmed for one-day drops (no bounce, the fall went on), not testable for the above/below split (1 and 0 cases above the average), weakly against it for weekly drops. Anecdote size. No reason to revisit day 4's conclusion: no dip-buying account.

Research topic 5: market context signals with free data (funding rates, ETF flows, fear and greed, on-chain). Is there out-of-sample evidence?
- ETF flows follow the price: DWF Labs (Oct 2026), 694 trading days since Jan 2024: flows against the previous five sessions' price change 0.54, against the next five sessions 0.03; outflows in 7 of 8 drops of 15% or more, inflows in all 9 rallies. "ETF flows confirm moves; they don't predict them."
  https://cointelegraph.com/news/bitcoin-etf-flows-follow-price-trends-dwf-labs (news report on a market maker's study, not peer reviewed).
  The opposite claim, Mazur and Polyzos (2025): flows "predict" price LEVELS with R-squared 95% in the first weeks of ETF trading. Two rising series over a few weeks always correlate; that is not a forecast. https://zuscholars.zu.ac.ae/works/7267 (abstract only).
- Funding rates: Das (Brave New Coin, 2023), BitMEX, Nov 2022 to Feb 2023: funding rate against the next period's return R-squared 0.001: nothing. https://bravenewcoin.com/insights/testing-theory-is-perpetual-swap-funding-rate-predictive (industry blog, four months of data).
  Nimmagadda and Sasanka (2019), 2016 to 2019: statistical link in both directions (price moves funding and funding moves price), no trading test. https://arxiv.org/pdf/1912.03270
  K33 (Sep 2024): after the 30-day average funding turned negative, average 90-day return +79%, median +55%, but that was "the seventh time since 2018". Seven cases, dates not listed, all in a market that rose overall. https://www.theblock.co/post/315831/perp-signal-bitcoin-bottom-bullish-year-end-k33
- Fear and greed: He, Shen, Zhang and Zhang (2023): the index has "significant in-sample and out-of-sample predictive power" for crypto returns one day to one week ahead and "substantial economic benefits". Abstract only: direction, sample period and costs not given. A daily-to-weekly signal means frequent trading, which our own table punishes (momentum30).
  https://ideas.repec.org/a/eee/finlet/v58y2023ipas154461232300778x.html
  Gaies and others (2023), 2018 to 2020: the link between the index and price is not constant, runs both ways and changes sign between sub-periods. https://ideas.repec.org/a/eee/ecofin/v67y2023ics1062940823000475.html (abstract only).
  Cavalheiro and others (2024): "notably predicts", but on 52 weekly observations (Jul 2022 to Jun 2023) with a feedback loop. https://ideas.repec.org/a/eme/rbfpps/rbf-08-2023-0224.html (abstract only).
  What the index is made of: volatility 25%, momentum and volume 25%, social media 15%, surveys 15% (paused), bitcoin dominance 10%, search trends 10%. Half is price history. Kraken's own explainer says using it alone "would likely lead to losses" and calls its own examples cherry-picked. https://www.kraken.com/au/learn/crypto-fear-greed-index
- On-chain and other fundamentals: Guidolin and Ionta (2026), 40 coins, weekly, out-of-sample 2018 to 2025: factors built from active users, hashrate and Google searches predict next week's return a little (out-of-sample R-squared about 2.6% to 2.8%; bitcoin user factor 5.7%).
  This is the strongest evidence found today. But: weekly rebalancing across 40 coins with long-short portfolios, no cost analysis in the part read (first 100,000 of 131,000 characters), and factor portfolios are not something one check a day on BTC can follow.
  https://iris.unibocconi.it/retrieve/ca0d5636-301d-4177-b28c-1e88a6b6cdb1/Guidolin%20and%20Ionta%20JIFMIM%202026.pdf
  Glassnode's "predictive power" pieces are a data seller describing its own product: not read, not counted.
- A model of how to test such a signal: Zhang (Nov 2026), ETF options flow against the weekend move, 60 weekends, 84 combinations written down in advance: none passes after correcting for the number tried; the direction call was right about 50% of the time. He then froze one rule for a forward test that will take about two years. https://arxiv.org/pdf/2612.02319
What holds up: (a) flows and sentiment mostly describe what the price already did; a trend rule reads the same information straight from the price, for free. (b) "Extreme fear marks the bottom" claims rest on a handful of cases, all picked after the fact.
(c) Some out-of-sample predictability exists in academic work (fear and greed up to a week, on-chain factors weekly) but it is small, short-horizon, and not shown after costs for one coin and one check a day. (d) Nothing here justifies a rule change.
This week is a live example: fear and greed was 5 to 8 from 16 to 18 Dec (14 days in single digits), then bitcoin bounced 11%. It was also in single digits while bitcoin fell in early December. A reading that is "extreme" for two weeks does not say which day to act.

News (context, not a signal): bitcoin about 46,400 dollars on Sunday, down about 1.4% on the day after touching 47,300 on Saturday; fear and greed 12 (first reading above 9 in 14 days); US spot ETFs had 12.55 million dollars of inflow on Friday after six sessions of outflow (1.15 billion); year to date 7.55 billion out.
On-chain: coins moved at a loss for 18 days in a row (SOPR 0.95), exchange inflows up 68% on November; CME futures open interest down from 18.5 to 4.5 billion dollars. A Bloomberg analyst gives a 2027 range of 10,000 to 60,000 dollars: forecasts like that are opinions.
https://finance.yahoo.com/markets/crypto/articles/bitcoin-holds-above-46k-etf-061801687.html , https://news.bitcoin.com/market-updates/bitcoins-weekend-price-rally-above-47k-masks-mounting-christmas-selling-pressure/

Changed: pull request #39 (branch crypto-review-day5), NOT merged, waits for Callum: https://github.com/Callumpje1/osrs-adventure-log/pull/39
- paper.mjs: `backtest.fngCheck` (what bitcoin did 7 and 30 days after fear and greed at 10 or lower, under 25, above 75, against all days; how often those days were already on the matching side of the 50-day average; before costs; backtest only); `fearGreed` per day.
  Source: alternative.me free API, fetched in the daily run; if it fails the run continues and keeps the last result.
- MAIN and FEE unchanged, no new account. Tested against made-up prices and a made-up index only (also with a failing fetch); node --check passes. The real API was NOT reachable from the review session: the first run after merge is the real test.

Hypotheses and what to check next:
- H1 stands (MAIN needs +27%). H7 live (20-day band about 4% from buying).
- H8: on our candles, over 90% of extreme-fear days (index under 25) were already below the 50-day average, so the index adds little to what the rule sees. And the 30-day change after extreme fear is not clearly better than after all days once you allow for the cases overlapping.
  If fear days turn out clearly better at 30 days with n above 100, note it as a question for a longer history, not as a rule.
- Tomorrow: check #39 merged and that `fngCheck` is present (if absent, read the workflow log line "fear and greed index not available"). Topic 6 (what the well-known trading books teach about process; summaries and reviews only, say so). Topic 7 (Dutch tax, official sources only) on 22 Dec.
- Final report is due 23 Dec. Lessons so far for the skill: costs (day 1); judge on drawdown and losing stints (days 2, 3); half size is the lever (days 0, 3, 4); no stop-loss add-ons (days 0, 3); no dip buying (days 4, 5);
  context signals follow the price, treat them as background (day 5); a week proves plumbing only; and the method itself: write the hypothesis down before looking, count the cases, distrust anything picked after the fact.
- Still open: walk-forward choice of length (needs Binance history from Actions); BIS exact loss percentage; scheduler runs 5 to 11 hours late every day; rest of Guidolin and Ionta (cost section, if any).
