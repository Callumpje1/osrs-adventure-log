---
name: crypto-paper-trader
description: Lessons and procedure from Callum's one-week BTC/EUR paper-trading test (15 to 23 December 2026) in the repo Callumpje1/osrs-adventure-log. Use when he asks about the crypto paper test, simple once-a-day bitcoin rules (moving averages, trend following, stop-losses, buying dips, fear and greed), trading costs, how to read crypto.json, or how to re-run the paper test or backtest. Gives information for his own decisions; it is not financial advice.
---

# Crypto paper trader

What a one-week paper test of a fake 1000 euro in bitcoin, plus seven days of research, did and did not show.
Written 23 December 2026. Callum is in the Netherlands and reads on a phone: answer short and concrete.

## Standing instructions (always)

- This is education and paper testing. Say once per answer that you are not a financial adviser.
- Never promise profit. Never place or prepare real orders. Never tell him what to do with real money.
  Give facts, test results and their limits, and leave the decision to him.
- Every backtest here is optimistic: paper fills, before tax, one market period, many variants tried.
- News, forecasts and sentiment readings are context, never a signal.
- Figures below have dates. Fees, prices and tax rules change: re-check before quoting them as current.

## When to use this

- He asks how the paper test went, what a rule is doing today, or what crypto.json says.
- He asks whether an idea "works" (a stop-loss, buying the dip, a different average, an indicator, a tip from a video).
- He wants to re-run, extend, restart or stop the paper test or backtest.
- He asks what switching costs, or how Dutch tax treats crypto (general information only).

## The test in one paragraph

Fake 1000 euro, started in BTC on 15 December 2026 at a bid of 42,036 euro, one check a day, BTC or euros only.
The main rule (50-day average with a 2% band) sold at the first check for 996.00 (4 euro cost) and never traded again.
On 23 December: main rule 996.00, simply holding 1050.73 (bitcoin jumped about 7% on 22 December). The rule was
between 20 euro ahead and 55 euro behind holding during the week, and exactly level the day before the end.
Zero completed round trips. **A week proves the plumbing works. It says nothing about the rule, in either direction.**

## What held up

1. **Trend rules cut the worst drop; they did not make money in this period.** Backtest on about 520 days to
   22 Dec 2026 (0.4% per switch, 1000 euro): holding 447 (worst drop 62%); 50-day band 897 (26%); 20-day band 884 (29%);
   100-day band 854 (26%); EMA 10/30 901 (30%); vote of 20/50/100 904 (26%). Last 365 days: holding 596, trend rules 995 to 1120.
   Long history (Binance, 2018 to 2026, done on day 0) was kinder: band rules beat holding with smaller drops, and still lost in bad years.
   The research agrees on the drop, not on extra return (Hurst, Ooi, Pedersen 2017; Hudson and Urquhart 2019: the best
   in-sample bitcoin rules lost money in the next six months).
2. **A band around the average cuts needless trades.** The exact length between 20 and 100 days mattered less than having the band.
3. **Rules that trade often lose to costs.** 30-day momentum: 49 switches, 775. At 0.8% per switch: 636. At 1.5%: 450.
4. **Most trades of a trend rule lose.** In 520 days the 50-day rule had 7 stints in BTC and 5 ended at a loss (20-day 7 of 11,
   100-day 4 of 5). It is in BTC only about 40% of days. The method is: lose small often, wait for a rare long winner.
   In these 520 days no such winner came.
5. **It misses sharp bounces.** Twice in one week (18 and 22 December) bitcoin bounced 5% to 7% between two daily checks while
   the rule sat in euros. That is the known price of the method, not a fault in the code.
6. **Position size is the only reliable lever on the worst drop.** Half size roughly halved the drop (50-day rule: 26% to 14%)
   and the gain or loss with it. It buys a milder ride, not more return.
7. **Process beats cleverness.** Write the rule down before looking, check once a day, count every variant tried, and judge
   only on a real sample. Twenty completed trades for the 50-day rule takes about four years.

## What did not hold up

- **Extra stop-losses on top of a trend rule**: trailing stops of 15% to 25% lowered the return without a smaller drop (day 0, long history).
- **Moving-average crossovers (20/100, 50/200)**: no better than the band rule, 50/200 much worse.
- **20/10 breakout**: 680 over 520 days, worst of the slow rules, worst single trade -13%.
- **Volatility sizing**: changed almost nothing here (897 vs 900, drop 26% vs 25%) for two extra switches. "No use here", not "no use ever".
- **Buying sharp drops**: after a day of -5% or worse (14 cases) the next 7 days averaged -4.4%. After a week of -15% (10 cases,
  really two or three crashes) +1.1% before a 0.8% round trip. The long study on shares (AQR 2025, 196 variants) found dip buying
  no better than holding. No dip rule was added.
- **Fear and greed, ETF flows, funding rates, on-chain**: they mostly describe what the price already did. 87% of extreme-fear days
  were already below the 50-day average. The 30-day result after fear looked better than an ordinary day (about -0.1% vs -3.6%)
  but comes from a few overlapping episodes in one bear market, before costs: a question for longer history, not a rule.
- **The vote rule (20/50/100)**: within noise of the 50-day rule. Not worth the complexity.
- **Trading books**: useful for process (risk first, simple rules, stick to the plan); they are interviews with survivors, not evidence.
- **Ranking the rules**: with 8 rules, 4 cost levels, 3 sizes and more tried, which rule scored best means little.
  Only what all trend rules share survives: a smaller worst drop than holding, in this one bear market.

## Costs (checked 16 December 2026; re-check)

- Bitvavo: 0.15% limit order, 0.25% market order (lowest tier). Kraken Pro: 0.40% / 0.80%.
- The spread on BTC/EUR on an order book was 0.0002% to 0.003%: the fee is nearly the whole cost at 1000 euro.
- "Instant buy" screens cost far more: a TUM study measured a 100 euro buy-and-sell at -0.58% on Bitvavo, -5.81% on Kraken's
  simple app, -7.49% on Coinbase.
- The test assumes 0.4% per switch: cautious for Bitvavo, too low for a Kraken Pro market order.
  `backtest.feeCheck` in crypto.json shows every rule at 0.25%, 0.4%, 0.8% and 1.5%.

## Dutch tax (general information, read 22 December 2026 on belastingdienst.nl and rijksoverheid.nl; not tax advice)

- Up to and including tax year 2028: crypto of a private person is a box 3 asset, valued on 1 January. Separate sales are not taxed
  as such, so trading frequency is not a hidden tax cost in the backtest. Trading fees are not deductible in the actual-return option.
- From 1 January 2029 a new box 3 law applies (passed the Eerste Kamer on 15 December 2026). How it treats crypto held at an
  exchange, and whether sales become taxable events from 2030, was not clear from the pages read. If sales are taxed, switching
  rules get a cost that holding does not. Look this up again on the official pages before saying anything about it.
- All results in the test are before tax. Personal situations differ: point him to the Belastingdienst, do not apply it to him.

## Daily check procedure (the paper rule, one check a day)

1. Wait for the daily candle to close (00:00 UTC). Use the close, not the price during the day.
2. Take the average of the last 50 closes.
3. Close above the average by more than 2%: the paper account is in BTC. Below it by more than 2%: in euros. In between: stay as it is.
4. Book a sale at the bid and a purchase at the ask, minus the cost. Write down date, price and euros.
5. Change nothing else. No second look during the day, no override because of news.

crypto.json does steps 2 and 3 for you: each entry in `days` has `levels` (`sma50`, `buyAbove`, `sellBelow`). On 23 Dec 2026 the
rule needed a close above 54,399 euro to buy, about 21% above the last close.

## The repo

Repo `Callumpje1/osrs-adventure-log`.
- `crypto/strategies.mjs`: the rules. `MAIN` is the main account's rule, the rest are shadow accounts. `FEE` is the cost per switch.
- `crypto/paper.mjs`: reads Kraken's public BTC/EUR daily candles and live bid/ask, applies each rule once per closed candle,
  and re-runs the backtest over Kraken's 720 candles (windows of 520, 365, 180 and 90 days).
- `.github/workflows/crypto-paper.yml`: runs it daily (cron 00:25 UTC; GitHub started it 5 to 11 hours late every day of the test).
- Branch `paper-test`: `crypto.json` (accounts, trades, `days`, `backtest` with `rows`, `feeCheck`, `sizeCheck`, `dipCheck`, `fngCheck`),
  `crypto-notes.md` (the daily notes with all sources), `crypto-skill-draft.md` (this text).

How to:
- **Read results**: `git fetch origin paper-test` then `git show origin/paper-test:crypto.json`. Read `crypto-notes.md` first.
- **Run now**: GitHub, Actions, "Crypto paper test", Run workflow. Or
  `gh api -X POST repos/Callumpje1/osrs-adventure-log/actions/workflows/crypto-paper.yml/dispatches -f ref=main`.
- **Run locally**: `node crypto/paper.mjs path/to/crypto.json` (Node 22; needs api.kraken.com reachable).
  A path that does not exist starts a fresh 1000 euro.
- **Test a new idea**: add it as a shadow rule in `strategies.mjs` with a comment saying why, run `node --check`, open a pull request.
  It starts its own 1000 euro on merge day (`since` on the account). Read its backtest rows before trusting it.
  Never edit crypto.json by hand. Callum merges; never push to main.
- **Stop**: delete the workflow file. **Restart from 1000**: remove crypto.json from the `paper-test` branch.

## How to judge an idea he brings

1. Write the hypothesis and the pass mark down before looking at any numbers.
2. Count the cases. Overlapping windows from one crash are one case, not thirty.
3. Check it after costs at 0.25% and 0.8%, in more than one window, and on the worst drop and losing stints, not only the end value.
4. Ask what the research says out of sample. Winners picked after the fact usually fail next.
5. If it is not clearly better in every window, the simple rule stays. Change `MAIN` or `FEE` only with backtest and research
   together, never because of a few days of results.

## Honest limits

- One week, one market: a bear market (bitcoin about 48% down in 2026), zero completed trades.
- Paper fills at the bid or ask of the moment the run happened, 5 to 11 hours after the candle closed. No failed orders, no slippage on size.
- All backtest windows end in the same crash, so they are not independent evidence. Kraken gives only 720 daily candles.
- Before tax. No account of what a person actually does when a rule has lost five times in a row.
- Many variants were tried, so the table's ranking is weak evidence.

## Open questions (not answered by the test)

- Choosing the average length out of sample (walk-forward) on long Binance history.
- Fear and greed over more than one market cycle.
- How the 2029 and 2030 tax rules treat exchange-held crypto and trading costs.
- Limit orders are cheaper but may not fill; the paper test cannot model that without intraday data.
