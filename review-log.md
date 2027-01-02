# Flip algorithm review log

## 2026-12-15 (day 0, written in chat with Callum)

Historical test on the wiki bulk endpoints (`/1h?timestamp=` and `/5m?timestamp=` go back at least a year, so history is NOT limited to 30 hours).
Method: 9 days, a start every 3 hours (73 starts), screen with the twelve 5-minute windows before each start, hourly checks from bulk 1h bars
before the start, fills walked forward on hourly bars (buy window 4h), unsold stock valued at the last instant-sell price minus tax. 876 candidates (top 12 per start).

Average gp per 10M round (first half / second half of the period):
- 1 item: -31k (-48k / -14k). With the "tightened" filters: -50k.
- 2 items: +4k. 4 items: +73k (+68k / +77k). 8 items: +96k (+87k / +105k). 12 items: +81k.
- 8 items, sell allowed 48h: +117k (+114k / +120k). 8 items, 12h: +60k.
- 8 items with the tightened filters (range position, 24h move, week-ago level, ROI cap 5%): +43k. They were fitted to one day and fail on nine. Removed.
- Capping quantity at 50% or 25% of the thinner side's hourly volume lowered profit (78k, 46k). Ranking by ROI instead of qty x net: no difference.
- Predicted profit per round about 297k, so real is roughly a third of predicted.
- Of 876 candidates: 65% bought and sold in 24h (earning 93% of predicted), 19% never filled, 16% stuck and they carry all the losses.
- The top-ranked candidate is worse than ranks 3 to 11: the biggest predicted profit is often a trap. Spreading is the fix that worked.
- Bucket tests (first half vs second half) found no single feature that separates winners from losers consistently, except share of budget in one item.

Caveats: hourly bars are coarse, one 9-day period, no order book. Still unproven: any stop-loss rule; whether the 4% / 3% / drop checks earn their keep; time-of-day effects.

Changes proposed (pull request "Flip finder: apply the 9-day historical test"): remove the three filters, ROI cap 8%, default 8 items,
show realistic profit (a third), patience text, track record horizon 24h, paper test 8 slots and 48h.
The paper test ran one item at a time until that pull request is merged; compare trades by their `slots` and `commit` fields.

To repeat or extend this test you need the price API, which is only reachable through a browser tab (Claude in Chrome) on the site's origin.

## 2026-12-15, later: community tips tested (12 days, 97 starts, 8 items, 48h sells)

Reddit was not reachable from the tools (search with a reddit filter is refused), so tips came from community flipping guides (GE Tracker guide, OSRS Wiki merchanting pages, osrsguru, osrstoolkit).
Average gp per 10M round (half 1, half 2): base 164k (180, 148). Buy window 10h 179k (197, 162), 16h 183k, 24h 184k: KEPT (paper POLICY buyStopH 10, buyGiveUpH 6).
Overnight low bids -1% 134k, -2% 98k, -3% 75k, -5% 48k (profit per coin actually spent rises, but most coins sit idle): rejected. Ask +1%: 65k. Small bid/ask tweaks: no difference.
Min price 100 gp 159k, 1000 gp 134k; daily volume >= 5000 121k (smaller worst round, -121k against -258k): rejected.
Items at once with 10h window: 1: 41k, 4: 97k, 6: 152k, 8: 179k, 12: 187k, 16: 173k.
Start hour UTC: 0h 186, 3h 180, 6h 185, 9h 145, 12h 109, 15h 151, 18h 200, 21h 155 (about 12 rounds each: hypothesis only; check again with more days).
Untested ideas from the guides: reading update news before the Wednesday update; item-set and decanting flips; avoiding items featured by content creators.
Other data sources to consider: the wiki also serves /6h and /24h bulk windows and daily volumes; the official Jagex item database API gives the daily guide price; Callum's own trade history (RuneLite Flipping Utilities export) would be the only source of real fills.

## 2026-12-16 (day 1 review, 06:45 UTC / 07:45 Dutch time)

Workflow: GitHub's scheduler started 0 of 9 hourly runs since 15 Dec 21:45 UTC (crypto 00:25 run also missing). Same pattern on Pages: hourly cron ran 9 times in about 130 hours, the 15-minute cron never.
Runs so far: 3, all by hand (21:29, 21:45, and 06:46 UTC started by this review with `gh api -X POST .../actions/workflows/455691448/dispatches -f ref=main`). No failed runs.
Fills are rebuilt from 5-minute history (about 30 hours back), so a gap does not corrupt trades, but freed coins are not re-invested until a run happens, and `closed`/`heldMin` show the run time, not the sale time.

Numbers at 06:46 UTC: equity 10,239,681; cash 3,019,421; in use 7,225,137. 7 closed, all "sold at target", predicted 244,558 = realised 244,558. 0 never filled, 0 fallback, 0 liquidated, 0 losers. noPick: 0.
- Antler guard (commit 977bb7b, one-item rule, 26 x 274,803): +160,394. Bought 26 in 61 min where the whole hour's two-sided volume was 26: the fill assumes we took every guard sold. Two thirds of the result; treat as not credible.
- Six 8-item trades (commit bc3c903): +84,164 on about 2.24M placed (White lily seed, Nardah teleport, Civitas illa fortis teleport, Guam leaf, Swamp paste, Ardeaglais teleport). Worst +11,726.
- Open from that batch: Super combat potion(2), 73 bought at 5,546, 35 sold at 5,870, low now 5,333 (3.8% under the buy): about -4,900 marked. First candidate loser.
- After their sale the instant-sell price of 3 of the 6 is clearly under the buy (Guam 255 vs 267, Nardah 9,560 vs 9,758, Swamp paste 22 vs 25); the other 3 are at or above it. Weak signal: the instant-sell price normally sits near the bid. The asks were reached with room to spare (maxHigh above the ask in all six).
- 7 new orders placed 06:46 UTC under commit 6c4c465 (first with the +0.3% bid / -0.3% ask and 10h buy window): Bloodbark legs, Saradomin sword, Tai bwo wannai teleport, Gold necklace, Rune crossbow, Dragon axe, Iron bar. Reserved 6.82M.
- Capital: 9.79M reserved overnight, but freed coins idle for an unknown number of hours because no run happened.

Judgement: 7 trades, all winners, closed trades are winners by construction this early (losers take 24 to 48 hours to close). Nothing to learn about losers or non-fills yet. No rule changed. Commit comparison impossible (1 trade vs 6 vs 0).
Fill-model optimism seen: order fills with 100% of a window's volume whenever the 5-minute average touches the price; first window counted could start before the order (Antler guard firstBuyMin -4).

Hypotheses (not acted on):
- H1: fast full fills (Guam leaf and Ardeaglais teleport filled in the first window) precede a falling price. Guam fell 4.5% after; both still sold at target. Need losers to test.
- H2: quantity equal to the full hourly volume (vol == qty) overstates fills; consider capping paper fills at a share of window volume (day-0 backtest: capping picks at 50%/25% of volume lowered profit, but that was the pick size, not the fill realism).
- H3: 1 gp margins on sub-50 gp items (Swamp paste 25/26) are an artefact of rounded averages.

Changed: pull request #26 (branch paper-hourly-chain, commit c7232c1), NOT merged, waits for Callum:
- workflow starts its own next run after 55 minutes (cron kept as restart); stop by cancelling the job or deleting the file;
- script: lastTs = now at placement (no fills from the window before the order); `sellDone` from price data so `heldMin` is real; stop reading windows after a flip is sold (a gap over 24h could mislabel "sold at fallback").
Trades closed before that merge have heldMin = time of the noticing run (the first seven all say 542).

Tomorrow:
- First thing: check runs; if #26 is not merged, start a run by hand again before analysing, and remind Callum.
- If merged: confirm the chain produced about 24 runs, heldMin now varies, no negative firstBuyMin.
- Super combat potion(2) outcome; the seven 6c4c465 orders: fills, non-fills (buyGiveUpH 6), first comparison bc3c903 vs 6c4c465.
- Today is Wednesday: game update around 11:30 UTC. Look at what trades open across it did.

2026-12-16, 10:15 UTC addendum: Callum merged pull request #26 (merge commit 59e0785) at about 10:13 UTC. GitHub's cron did fire once on its own at 09:37 UTC (run 4, old code).
Chain started by hand at 10:13 UTC (run 5): Trade and Save steps passed with the new script. Trades placed from now on carry commit 59e0785 or later: same picking rules as 6c4c465, but no fills from the window before the order, and heldMin is the real sale time.
State then: equity 10,454,326, 12 closed (all at target, predicted = realised 393,554), 8 open. The five 6c4c465 closers (Bloodbark legs +64,716, Gold necklace, Rune crossbow, Dragon axe, Iron bar) still have heldMin 170 = run gap, and three show firstBuyMin -2 (old placement code).

2026-12-16, 11:20 UTC, after talking with Callum: he wants a realistic number he can read in the log after a week, and every finding put into the skill so he can test it for real.
- Chain confirmed: run 6 (11:08 UTC) was started by run 5.
- Model 1 result at 11:09 UTC, the last before the change: equity 10,547,435, 14 closed, all at target (+476,110), 8 open (+71,325). Not believable: fills at the touch with 100% of window volume.
- Pull request #29 (branch flip-paper-in-log, NOT merged yet): fill model 2 = average must go through the price, at most 25% of window volume per side (carry-over of the fraction); state restarts at 10M on the first run after merge, model 1 kept under `archive` in paper.json; trades carry `model: 2`. The 25% is an assumption. The log gets a "Paper test" panel (overview first, lists folded).
- Skill osrs-flip-finder rewritten to match the log (0.3% bid/ask step, 10h buy, 24h break-even ask, 48h, forecast shares) plus the test findings; sent to Callum as a file, he has to save it himself. Every later confirmed finding must go into the skill too (send the whole SKILL.md again).
- New data source to use when it appears: `real-trades.md` on this branch (Callum's real flips). Real fills are the only way to check the 25% share.
- End of test: the realistic week starts at the merge of #29, so judge "a week" from that time, not from 15 Dec.
- 2026-12-16, 11:26 UTC: #29 merged (57975e9). On Callum's "do it now" the sleeping run 6 was cancelled and run 7 started by hand. Restart worked: model 2, started 2026-12-16T11:26Z, equity 10,000,000, 8 orders placed (7.66M reserved), model 1 archived (14 trades, equity 10,547,435). The realistic week runs from here to 23 Dec 11:26 UTC.

## 2026-12-17 (day 2 review, 06:45 UTC / 07:45 Dutch time; model 2, 18.4 hours after the restart at 16 Dec 11:26 UTC)

Workflow: healthy. Runs 7 to 29 of "Paper flip test": 21 succeeded, one every 55 minutes with no gap; 2 cancelled (16 and 23 were GitHub's own cron runs, pushed out of the queue by the chain: harmless). No failures. No pull request was open.

Numbers at the 05:52 UTC run: equity 10,433,698 (+433,698, +4.3%); cash 158,406; 8 open. Closed 13: 12 won, 0 lost, 1 never filled.
- Predicted on filled trades 560,496, realised 545,845 (97%); against all 13 placed, 602,112 (91%). Average filled trade +45,487, worst closed +6,223 (Burning amulet(5), only 127 of 426 bought).
- 11 bought in full and sold at target, 1 part-bought and sold at target, 1 never filled (Bloodbark body: price ran 6% above the bid), 0 fallback, 0 liquidated.
- Open orders are worth -112,147 together. Blighted manta ray alone is -280,503 at an instant-sell price of 128 (bought 7,062 at 177, sold 1,503 at 182, forecast +14,124). The other seven are +168k.
- The 97% is survivor bias: winners close in 2 to 10 hours (average 6h), losers stay open up to 48h. The manta is due for liquidation on 18 Dec 11:26 UTC; at 128 that takes realised from 546k to about 265k plus whatever else closes.
- Idle: 0 hours without a pick; all 8 item slots were full at every run.
- Money in use, average of 20 hourly snapshots: unfilled buy offers 4.42M, stock held 2.59M, sale coins waiting inside open flips 2.96M, free cash 0.41M. So about a quarter of the money was in goods at any time.

Findings
- F1 (measuring, fixed in pull request #33): open stock and liquidations used the single latest 5-minute instant-sell average. Manta read 157 (03:07), 78 (04:02), 128 (04:57): equity 10,446k, 10,106k, 10,381k. A liquidation on the 78 window would book about -553k instead of -280k.
- F2 (realism gap, not fixed, needs Callum's call): the test holds 8 ITEMS and sells while still buying, so it had 9.7 offers open on average and up to 15. A member has 8 Grand Exchange slots. A real run of the log's advice with 8 items cannot sell while buying on all of them. Options: count offers (8) instead of items in the paper test, or advise about 5 items. Not changed: no evidence yet on which is better, and it changes what the week measures.
- F3: sale coins stay inside a flip until it closes (Dragon spear: 22 of 23 sold since 04:57, 869k waiting on the last spear for hours). With all slots full this does not change trades, only shows that "in use" (10.39M reserved) overstates the money at work.
- F4: one freed slot takes all free cash: Looting bag note got 2.35M and the second Antler guard 2.18M (over 20% of the balance each). Both won, but the day-0 test said concentration is the one thing that hurts. Candidate rule: at most equity/8 per item. 2 cases, wait.
- Commits: trades carry 57975e9 (8 closed) and f7898e6 (5 closed). The flip block differs between them only in the track-record HTML; picking rules are identical, so there is nothing to compare.

The one loser so far (open): Blighted manta ray. Lowest ROI of all 21 picks (1.13%, 2 gp net on a 177 gp item; the others 2.1% to 7.2%), placed 11:26 UTC on Wednesday, four minutes before the usual update time, bought in full in 144 min (first fill after 4 min), price under the bid within 2 hours, 157 by the evening, 128 in the night. No update note found that explains it (one web search, nothing on this item).
Hypotheses (1 loser, not acted on):
- H1 (fast fill means falling price): still open. First fill within 5 min: manta (loser), Mort myre fungus, White lily seed, Burning amulet, Maple longbow (u) (all won). Does not separate.
- H3/H4: 1 to 2 gp net on an item under 200 gp leaves no room (a 1 gp move is half the profit); minimum net of 3 gp or ROI of 2% would have skipped the manta only. The 12-day backtest said skipping 1-coin margins gained nothing. Wait for more cheap-item trades (model 2 so far: 3 won, 1 losing).
- H5: orders placed just before the Wednesday update. 8 placed at 11:26 UTC Wed: 6 closed winners, Dragon spear 22/23 sold, manta losing. Check next Wednesday (23 Dec) what the orders open across 11:30 UTC do.
- H6: night-time 5-minute windows (around 04:00 UTC) give wild averages on cheap, busy items; F1 covers the valuation side.

Changed: pull request #33 (branch paper-steady-mark, commit 858a7a9), NOT merged, waits for Callum. Order handling and the log's panel only:
`mark` = lower middle of the last 12 instant-sell averages per open flip, used for equity and for the 48h liquidation; history gets `liq`; the panel reads `mark`.
Trades closed before the merge were valued the old way. No picking rule changed, so the skill osrs-flip-finder needs no edit.

Tomorrow
- Is #33 merged? If not, remind Callum (the manta liquidates 18 Dec 11:26 UTC and Dragon spear at the same time).
- Manta: did it recover, where is `mark` against `lastLow`.
- First 24h break-even asks fall due (24h after first buy): manta's is 182, the same as its target, so nothing changes for it.
- Tzhaar-ket-om (0 of 11 after 2h), Camelot teleport (149 of 3,028 after 8h): never-filled share; buy window ends 10h after placing.
- Count closed trades by ROI band and price level once there are 20 or more.
- Ask Callum about F2 (8 slots against 8 items).

2026-12-17, 15:40 UTC addendum: Callum merged pull request #33 (merge commit e0efcad) at 15:38 UTC. Runs after that value open stock and 48h liquidations with `mark` (middle of the last 12 instant-sell averages); closed trades get `liq`.
Open flips have no `lows` until their next run, so `mark` builds up over the first hour and falls back to `lastLow` until then. Orders placed from now on carry commit e0efcad: same picking rules as 57975e9 and f7898e6.
State at the last run before the merge (15:05 UTC): equity 10,588,297, 19 closed (17 won, 0 lost, 2 never filled), realised 746,570 against 877,043 predicted on filled trades. Manta still open, instant-sell 144.
Tomorrow: confirm the first run after 15:38 UTC wrote `mark` on every open flip, and that the manta's liquidation (18 Dec 11:26 UTC) records `liq`.

2026-12-17, 22:25 UTC, after talking with Callum: he asked why profit does not grow with 100M. Answer given: orders are capped at one hour's volume and the buy limit, and there are 8 items; not measured.
- Pull request "Paper test: add a 100M run next to the 10M one" (branch paper-100m), NOT merged yet: `PAPER_START=100000000`, state in `paper-100m.json` on this branch, same rules. Temporary: Callum wants the learnings fused into the 10M test later and the 100M run removed (that removal needs a pull request too).
- Daily reviews from now on: read `paper-100m.json` too once it exists. Compare with the 10M test: share of the 100M actually reserved, order size against `vol`, part-fill share, profit per coin reserved, which items it picks (pricier ones?).
- State of the 10M test at 21:33 UTC: equity 10,870,753; 25 closed (23 won, 0 lost, 2 never filled); realised 968,672 against 1,247,347 predicted on filled trades (78%).
- Part-fill pattern (about 7 of 25, check tomorrow with exact counts): Camelot teleport 149/3,028 (+3,874), Wilderness crabs teleport 2/135 (+870), Maple longbow (u) 2,249/10,000 (+15,743), Adamant bolts 4,985/11,000, Burning amulet(5) 127/426, plus 2 never filled. Each reserved 1.1M to 1.7M for the full 10h. Candidate rules to test, not yet acted on: size orders to a share of hourly volume consistent with the 25% fill share; cancel the unfilled rest earlier.
- Dragon spear closed "sold at fallback" (+52,420): first use of the 24h break-even ask.
- 2026-12-17, 22:23 UTC: Callum merged the 100M pull request, #35 (merge commit 86264e0). The 100M test starts on the first hourly run after that (run 50, due about 22:28 UTC); its trades carry commit 86264e0 or later and `start` 100,000,000 in `paper-100m.json`. Same picking rules as before.
- 2026-12-17, 23:13 UTC: run 50 (22:28 UTC, commit 86264e0) wrote `paper-100m.json`: 8 orders placed, 28,701,881 of 100M reserved (29%), 71.3M left unused because 6 of 8 orders hit the hourly-volume cap (qty == vol). Full-fill forecast for the 8 orders 731,784 (2.5% of what was reserved, 0.73% of the 100M). Largest: Chinchompa 7.57M, Grimy irit leaf 6.36M, Antler guard 5.78M. No fills yet. The 10M run in the same job was unaffected (equity 10,854,943).

## 2026-12-18 (day 3 review, 06:45 UTC / 07:45 Dutch time; model 2, 42.4 hours after the restart)

Workflow: healthy. Runs 30 to 59 of "Paper flip test": every hourly result is there, 55 minutes apart, no failure. Cancelled: 32, 47, 52 (GitHub's own cron, pushed out by the chain) and 42 (a chain run replaced by cron run 41: no hour lost). Run 41 ran the old script once after the merge of #33. No pull request is open. No script bug found.

Numbers at the 05:51 UTC run (10M test): equity 11,023,425 (+1,023,425, +10.2%); cash 984; 8 open. Closed 30: 27 won, 0 lost, 3 never filled.
- Since the day 2 review: 17 closed (15 won, 2 never filled), realised +606,834 against 877,853 predicted on the filled ones (69%); equity +589,727.
- Whole test: predicted on filled trades 1,438,349, realised 1,152,679 (80%); against all 30 placed 1,596,607 (72%). Average filled trade +42,692, worst +870 (Wilderness crabs teleport, 2 of 135 bought). Average time from order to sold: 8.1 h.
- 17 bought in full and sold at target, 8 part-bought and sold at target, 2 sold at the 24h break-even ask (Dragon spear, Amulet of glory(4): cost 3,638 together), 3 never filled, 0 liquidated.
- Open orders: -129,254 together. Blighted manta ray -224,913 (5,559 left, mark 138 against 177 paid; liquidates at the first run after 18 Dec 11:26 UTC, about 12:18). Chasm teleport scroll -91,300 (50 bought in 1.8 h, 0 sold in 8 h, mark 3.3% under the buy). The other six +187k.
- After the manta is booked the realised figure will be about 0.93M: that is the first number with a loser in it.
- Idle: 0 hours without a pick, 8 items at every run. Money, average of 47 hourly snapshots: unfilled buy offers 4.59M, stock 2.41M, sale coins waiting inside open flips 3.34M, free cash 0.34M.
- Offers open at once: 9.4 on average, up to 15, above 8 in 33 of 47 runs (F2, still unanswered).

Still too good to be true as a forecast: +10% in under two days. The fill share (25%) is an assumption, the test has more offers open than the game allows, and only one loser has matured.

Findings
- F5: the gap between forecast and result is now part-fills, not bad prices. Of 285,670 gp missed, 282,032 is from 8 part-filled orders, 3,638 from the two break-even sales. Never-filled orders add 158,258 of forecast that never started.
- F6: part-fills stall. Camelot teleport 149 of 3,028 in the first hour, then nothing for 9 h (1.42M waiting); Wilderness crabs teleport 2 of 135 (1.64M waiting); Maple longbow (u) 2,249 of 10,000 (0.88M waiting); Adamant bolts 330 for 6.5 h, then 4,655 more in hours 7 to 9.
- F7: what goes with part-fills (30 closed trades):
  - first fill within 5 minutes: 12 trades, 5 part-filled, 59% of forecast earned; first fill later: 15 trades, 3 part-filled, 95%.
  - buy price under 5,000 gp: 10 trades, 6 part-filled, 56% earned; 5,000 gp and up: 20 trades, 2 part-filled, 3 never filled, 80% earned.
  - order size against the hour's volume (qty = vol, over half, under half): 73%, 73%, 71%. No difference, so sizing orders smaller would not have helped.
  - ROI band (<3%, 3 to 5%, >5%): 74%, 77%, 64%. Placed 00-06 / 06-12 / 12-18 / 18-24 UTC: 81% / 68% / 91% / 44% (5, 12, 9, 4 trades: too few per band).
- F8 (100M test, 7.4 h, 9 runs): 36.0M of 100M reserved, 64.2M never used. Equity +342,618 against +168,482 for the 10M test in the same hours: ten times the coins, about twice the gain so far. Wilderness crabs teleport: the 100M order for 717 got the same 227 as the 10M order for 227, because fills are capped by what trades, not by the order. 2 closed, both at target. Too early for more.
- Commits: 57975e9 (9), f7898e6 (17), d775b39 (3), 86264e0 (1). Picking rules are identical in all four (only valuation and the 100M run changed), so the 96% against 63% between the first two is time (Wednesday afternoon against Wednesday night and Thursday), not a rule.

Rules tested on paper against these trades, not adopted
- H7, cancel the unfilled rest when a part-filled buy has had no new fill for 4 h: frees about 27M gp-hours (Camelot, crabs, Maple, Adamant, Mokhaiotl waystone, Magic shortbow), loses 49k of late fills (Adamant 27.9k, Mokhaiotl 19.5k, Extended stamina 1.5k). At the test's own rate of about 2,400 gp per 1M per hour that is +65k against -49k: a wash. Not adopted.
- H7b, give up an unfilled buy after 4 h instead of 6: would have cost nothing on the 3 never-filled orders and freed about 8M gp-hours (about +20k), but Super combat potion(2) first filled at 3.4 h and earned 58,800. Too close. Not adopted.
- H8, skip items under 5,000 gp: with the manta and Chasm marked in, cheap items earned about 56k on 11 trades and the rest about 780k on 21. That is one loser deciding the band, and the 12-day backtest said a minimum price lowered profit. Wait for more losers.
- H1 (fast full fill means falling price): bought in full within 3 h: Antler guard twice, Bloodbark legs, Maple longbow (u), Magic shortbow scroll, Elder chaos hood (all won), Games necklace(8) (open, fine), manta and Chasm (open, losing). 2 of 9. Does not separate yet.
- F4 (one freed slot takes all free cash): third case, Wilderness crabs teleport 2.90M (26% of the balance), 215 of 227 sold at target. 3 cases, 3 winners. Wait.

Changed: nothing. No pull request, no skill edit. Reason: 0 closed losers, 2 open ones, and the part-fill rules tested above come out even. Trades continue under commit 86264e0.

Tomorrow
- Manta liquidation: did it record `liq`, at which mark, and what is realised afterwards.
- Chasm teleport scroll (24h break-even ask from about 19 Dec 22:00 UTC), Steel dart tip (7,710 bought, 0 sold), Games necklace(8) (489 left).
- Redo F7 with the new trades: do "first fill within 5 minutes" and "under 5,000 gp" keep their gap? Both are near the 8-trade bar but have only part-fills behind them, no losses.
- 100M test: first full day. Share reserved, profit per coin reserved against the 10M test, part-fill share.
- Still open for Callum: F2 (8 game offers against 8 items).

## 2026-12-19 (day 4 review, 06:45 UTC / 07:45 Dutch time; model 2, 66.4 hours after the restart)

Workflow: healthy. Runs 60 to 90 of "Paper flip test": every hourly result is there (26 results since the day 3 review, 55 minutes apart), no failure. Cancelled: 60, 69, 75, 80, 85 (GitHub's own cron, pushed out by the chain: no hour lost). No pull request is open. No script bug found.
Main moved to 9c540b7 (pull request #37, 18 Dec 22:19 UTC: "My trades" tracking in the log). The picking rules in the flip block are unchanged, so trades under 9c540b7 compare one to one with the earlier ones.

Numbers at the 05:50 UTC run (10M test): equity 11,518,531 (+1,518,531, +15.2%); cash 340; 8 open. Closed 44: 40 won, 1 lost, 3 never filled.
- Since the day 3 review: 14 closed (13 won, 1 lost), realised +501,112 against 872,408 predicted (57%); equity +495,106.
- Whole test: predicted on filled trades 2,310,757, realised 1,653,791 (72%); against all 44 placed 2,469,015 (67%). Average filled trade +40,336, worst -219,354. Average time from order to sold 10.1 h.
- 27 bought in full and sold at target, 10 part-bought and sold at target, 3 sold at the 24h break-even ask, 1 liquidated after 48h, 3 never filled.
- First closed loser: Blighted manta ray, liquidated 18 Dec 12:18 UTC at the mark of 139 (`liq` recorded, as built in #33): -219,354 against a forecast of +14,124. One trade took back 13% of everything the other 43 earned.
- Chasm teleport scroll sold at the break-even ask: +1,800 against 88,250 forecast. The 24h rule turned a 3% drop into zero instead of a loss.
- Open orders: -135,260 together. Guthan's chainskirt -104k (12 bought at 167,922, 1 sold, mark 161,021), Dodgy necklace -62k (534 left, on its break-even ask of 1,349, mark 1,171; liquidates about 20 Dec 05:00 UTC), Mort'ton teleport -28k, Mixed hide top -16k; Divine super strength potion(4) +58k, Lumbridge teleport +17k. Fenkenstrain's castle teleport: 0 of 174 after 5.5 h, will be given up at the next run.
- Idle: 0 hours without a pick, 8 items at every one of 73 runs. Money, average of 73 hourly snapshots: unfilled buy offers 4.06M, stock 3.53M, sale coins waiting inside open flips 3.08M, free cash 0.32M. Last 26 runs: stock 5.57M, unfilled 3.06M (more coins sit in goods now, because the slow ones pile up).
- Offers open at once: 9.5 on average, up to 15, above 8 in 54 of 73 runs (F2, still unanswered).
- Per coin: 2,789 gp per 1M reserved per hour over all closed trades.

Still not a forecast: +15% in under three days rests on the assumed 25% fill share and on more offers than the game allows, and the losers are only starting to close (1 closed, 4 open under water).

Findings
- F9: the patterns from day 3 are the manta, not a rule. With that one trade left out:
  - under 5,000 gp: 16 trades, 66% of forecast, 3,209 gp per 1M per hour; 5,000 gp and up: 27 trades, 90%, 3,667. Cheap items still part-fill more (8 of 16 against 2 of 27), but per coin and hour they earn nearly the same, so a minimum price would not have helped. H8 stays rejected.
  - first fill within 5 minutes: 14 trades, 69%, 3,683 per 1M per hour; later: 26 trades, 88%, 3,724. No difference per coin. H1 as a warning sign: not supported.
  - ROI under 3%: 8 trades, 90% of forecast without the manta (with it: -25,700 on 9). One trade decides the band.
- F10: bought in full within 3 hours: 15 closed, 14 of them winners (manta the exception). Open and under water: Mort'ton (full in 2.7 h), Mixed hide top (3.8 h), Dodgy necklace (4.3 h), Guthan's chainskirt (6.4 h). Every loser was bought in full, as it must be when a price falls through the bid, but most fast full buys still win. Not usable as a rule.
- F11: losers so far come from every price level (177, 1,321, 8,415, 22,967, 34,705, 167,922 gp) and ROI 1.1% to 5.3%. Nothing known when picking separates them, the same as the 24-day test said.
- F12 (100M test, 31.4 h, 35 runs): equity 100,345,181 (+345,181, +0.35%). The 10M test gained +663,588 in the same hours. 10 closed, all won (+1,242,632 of 1,432,119 forecast), but open orders are -897k: Guthan's armour set -517k (8 at 672,270, mark 620,002), Harralander -193k, Grimy irit leaf -119k. On average 38.7M reserved, 61.6M never used, never less than 42.7M free. More coins bought bigger positions in the same thin items, and one 8% drop in a 5.4M position costs more than a day of winners. Guthan's fell in both tests at once (bought 18 Dec 23:23 to 19 Dec 00:18 UTC).
- F13 (small gap, not changed): the paper buy-limit check counts earlier buys by the time the order was PLACED (within 4 h), not when the coins were bought; a buy window is 10 h. It has not changed any trade so far (checked all 6 repeat items).
- Time of day (placed 00-06 / 06-12 / 12-18 / 18-24 UTC): 99% / 48% / 96% / 56% of forecast (7, 16, 12, 9 trades); 06-12 without the manta 78%. Still too few per band.
- Commits: 57975e9 (10 trades, 37%: the manta is in it), f7898e6 (17, 69%), d775b39 (6, 68%), 86264e0 (10, 95%), 9c540b7 (1, 100%). Picking rules are identical in all five, so the differences are timing and one loser, not a rule.

Changed: nothing. No pull request, no skill edit. Reason: 1 closed loser and 4 open ones is far under the 8 needed, and the two day-3 patterns that had enough trades behind them (cheap items, fast first fill) disappear when the single loser is left out.

Tomorrow
- Dodgy necklace liquidation (about 20 Dec 05:00 UTC); Mort'ton teleport and Mixed hide top reach their 24h break-even ask today; Guthan's chainskirt on 20 Dec about 00:00 UTC.
- Count losers again: with 5 or more closed, redo F11 (what losers share) across both tests, but count an item once when both tests hold it.
- 100M: Guthan's armour set, Harralander, irit outcomes. If the 100M test stays behind the 10M one, the answer to "why does profit not grow with 100M" is measured: it does not, under these rules.
- Wednesday 23 Dec 11:30 UTC update: note what is open across it (H5). The realistic week ends 23 Dec 11:26 UTC.
- Still open for Callum: F2 (8 game offers against 8 items).

## 2026-12-20 (day 5 review, 06:45 UTC / 07:45 Dutch time; model 2, 90.4 hours after the restart)

Workflow: healthy. Runs 91 to 122 of "Paper flip test": every hourly result is there (26 results since the day 4 review, 55 minutes apart), no failure. Cancelled: 92, 100, 106, 111, 114, 121 (GitHub's own cron, pushed out by the chain: no hour lost). No pull request is open. No script bug found.
Main moved to 36f4f60 (pull request #38, crypto test only). The flip block is byte for byte the same as under 9c540b7, so trades under both compare one to one.

Numbers at the 05:49 UTC run (10M test): equity 12,013,645 (+2,013,645, +20.1%); cash 388; 8 open. Closed 56: 50 won, 2 lost, 4 never filled.
- Since the day 4 review: 12 closed (10 won, 1 lost, 1 never filled), realised +560,294 against 772,874 predicted on the filled ones (72%); equity +495,114.
- Whole test: predicted on filled trades 3,083,631, realised 2,214,085 (72%); against all 56 placed 3,285,911 (67%). Average filled trade +42,579, worst -219,354. Average time from order to sold 11.2 h.
- 34 bought in full and sold at target, 12 part-bought and sold at target, 4 sold at the 24h break-even ask, 2 liquidated after 48h, 4 never filled.
- Second closed loser: Dodgy necklace, liquidated 20 Dec 05:49 UTC at the mark of 1,156 (1,175 bought at 1,321, 641 sold at target, 534 dumped): -70,265 against a forecast of +55,225. The two liquidations together (-289,619) took back 12% of what the other 50 earned.
- Mort'ton teleport sold at the break-even ask: +870 against 38,280. Guthan's chainskirt, -104k on paper yesterday, sold at target: +86,676. A marked loss at 7 hours said nothing about the outcome.
- Open orders: -200,440 together. Tai bwo wannai teleport -87k (296 at 6,136, 0 sold in 11 h, mark 5,962), Armadyl d'hide boots -83k (3 left of 4, mark 130,001 against 158,341 paid; thin item), Granite boots -76k (6 at 328,094, 0 sold in 8 h), Mixed hide top -45k (20 left, on its break-even ask, liquidates about 20 Dec 17:00 UTC). Fenkenstrain's +54k, Elder chaos top +35k. Jute fibre and Grimy tarromin just placed.
- Idle: 0 hours without a pick, 8 items at every one of 99 runs. Money, average of 99 hourly snapshots: unfilled buy offers 3.65M, stock 3.96M, sale coins waiting inside open flips 3.39M, free cash 0.26M. Last 26 runs: stock 5.16M, unfilled 2.50M.
- Offers open at once: 9.4 on average, up to 15, above 8 in 73 of 99 runs (F2, still unanswered).
- Per coin: 2,564 gp per 1M reserved per hour over all closed trades (2,789 a day ago: the slow ones are closing).

Still not a forecast: +20% in under four days rests on the assumed 25% fill share and on more offers than the game allows.

Findings
- F14: "stuck" trades (liquidated, sold at the break-even ask, or open on it or about to be): 8 of 54 filled in the 10M test (Dragon spear, Amulet of glory(4), manta, Chasm, Mort'ton, Dodgy, Mixed hide top, Armadyl boots); 15 of 70 with the 100M test added (an item both tests hold in the same hour counted once). First time there are 8. What they share, 10M / both tests:
  - ROI under 3%, 3 to 5%, over 5%: 2 of 8, 2 of 25, 4 of 21 / 3 of 14, 8 of 34, 4 of 22. Nothing.
  - price under 1k, 1k to 10k, 10k to 100k, over 100k: 1 of 15, 2 of 11, 4 of 13, 1 of 15 / 3 of 17, 5 of 18, 5 of 15, 2 of 20. A bump in the middle, no line to draw.
  - placed 00-06 / 06-12 / 12-18 / 18-24 UTC: 2 of 11, 3 of 19, 2 of 14, 1 of 10. Nothing. By day placed: 2 of 16, 2 of 15, 3 of 15, 1 of 6. Nothing.
  - first fill within 5 min, within 30, later: 3 of 17, 4 of 21, 1 of 16 / 5 of 21, 7 of 28, 3 of 21. Weak.
  - bought in full in 2 to 5 hours: 7 of 17 stuck, against 1 of 13 for full within 2 hours, 0 of 12 over 5 hours, 0 of 12 part-filled. With the 100M test: 9 of 22, against 1 of 14, 4 of 17, 1 of 17. Strongest split so far, but it is known only after the buy, there is no reason why 3 hours would be worse than 1, and the day-0 test said stop-losses lose money. Watch, no rule.
  - order size against the hour's volume, and coins per item (under 1.3M, 1.3 to 2M, over 2M: 4 of 24, 4 of 24, 0 of 6): nothing. F4 (one slot taking over 2M) now has 6 cases, 0 stuck.
- H9 (new, not acted on): margin positive in fewer than 90% of the last 24 hourly bars (`pos`/`bars`; the rule asks for 19 of 24). 10M: 8 trades, 2 stuck, 37% of forecast earned (+150k of 408k), against 69% and 72% in the two higher bands. Both tests: 14 trades, 5 stuck, -248k. But without Dodgy necklace the 10M band earns 62%, and without Guthan's armour set the two-test band is +426k. One trade decides each number. Check again with the full week; if it holds, the test is raising 19/24 to 22/24.
- F15 (100M test, 55.4 h, 61 runs): equity 99,574,061 (-425,939, -0.43%). The 10M test gained +1,159k in the same hours. 16 closed (15 won, 1 lost, +1,756,519 of 2,595,785 forecast), but open orders are -2.18M: Antler guard -905k (33 bought at 311,407 in 4.5 h, mark 289,789), Guthan's armour set -674k (8 at 672,270, mark 600,000), Chasm teleport scroll -425k (245 at 33,855; the 10M test held 50 of the same item two days earlier and got out at +1,800), Harralander -312k (liquidates about 20 Dec 09:00 UTC). On average 55% of the 100M was never placed (54.9M free cash), and never less than 19.6M. 7 of 19 filled-and-decided 100M orders got stuck (4 closed, 3 open), against 8 of 54 in the 10M test. Ten times the coins means buying a whole hour's supply of thin items (order = hourly volume in 19 of 24 orders), and that is where prices fall through. Callum's question from 17 Dec is answered for these rules: profit does not grow with 100M, it shrinks.
- Commits (10M): 57975e9 (10 trades, 37%), f7898e6 (17, 69%), d775b39 (6, 68%), 86264e0 (12, 74%), 9c540b7 (9, 91%), 36f4f60 (2, 100%). Picking rules identical in all six. The rising line is survivor bias: young commits have only their fast winners closed.

Changed: nothing. No pull request, no skill edit. Reason: no bug; 2 closed losers; the one split with 8 trades behind it (full buy in 2 to 5 hours) is not something a picking rule can use, and H9 hangs on one trade per test.

Tomorrow
- Mixed hide top liquidation (about 20 Dec 17:00 UTC); Armadyl boots, Tai bwo, Granite boots outcomes (three open orders at 7% forecast ROI, all under water).
- 100M: Harralander liquidation, Antler guard, Guthan's set (liquidates 21 Dec about 00:20 UTC), Chasm.
- Redo F14 and H9 with the new closes. Keep counting an item once when both tests hold it.
- Wednesday 23 Dec: the realistic week ends 11:26 UTC, four minutes before the update. The day 8 run (23 Dec 06:45 UTC) writes the final summary; note what is open across 11:30 UTC afterwards if a later run happens (H5).
- For the final summary: F2 (8 game offers against 8 items) was never answered; the week's number has to carry that caveat. Proposal for after the week: remove the 100M run (its question is answered) and rerun with at most 8 offers.

## 2026-12-21 (day 6 review, 06:45 UTC / 07:45 Dutch time; model 2, 114.7 hours after the restart)

Workflow: healthy. Runs 123 to 152 of "Paper flip test": every hourly result is there (26 results since the day 5 review), no failure. Cancelled: 128, 135, 140, 145 (GitHub's own cron, pushed out by the chain: no hour lost). Run 137 (20 Dec 17:49 UTC) needed 21 minutes to save its result instead of under one, so that result and the next start came 20 minutes late; nothing lost. No pull request is open. No script bug found.
Main moved to 4c711b6 (pull request #39, crypto test only). index.html and paper/ are unchanged since 36f4f60, so trades under 9c540b7, 36f4f60 and 4c711b6 compare one to one.

Numbers at the 06:10 UTC run (10M test): equity 12,963,604 (+2,963,604, +29.6%); cash 13,260; 8 open. Closed 72: 65 won, 3 lost, 4 never filled.
- Since the day 5 review: 16 closed (15 won, 1 lost), realised +799,713 against 1,172,184 predicted (68%); equity +949,959.
- Whole test: predicted on filled trades 4,255,815, realised 3,013,798 (71%); against all 72 placed 4,458,095 (68%). Average filled trade +44,321, worst -219,354. Average time from order to sold 11.5 h.
- 43 bought in full and sold at target, 17 part-bought and sold at target, 5 sold at the 24h break-even ask, 3 liquidated after 48h, 4 never filled.
- Third closed loser: Mixed hide top, liquidated 20 Dec 18:10 UTC at the mark of 22,000 (62 bought at 22,967, 42 sold on the break-even ask, 20 dumped): -16,228 against +53,630 forecast.
- Tai bwo wannai teleport sold at the break-even ask: +2,072 against 129,056. Granite boots, -76k on paper yesterday, sold at target after 19 h: +139,608. Second time a marked loss in the first day turned into a full win (Guthan's chainskirt was the first).
- Open orders: -50,194 together. Armadyl d'hide boots -128,677 (3 left of 4, mark 114,530 against 158,341 paid, thin item) liquidates at the next run, about 07:05 UTC: that will be the fourth loser and the second largest. The other seven +78k.
- Idle: 0 hours without a pick, 8 items at every one of 125 runs. Money, average of 125 hourly snapshots: unfilled buy offers 3.80M, stock 3.94M, sale coins waiting inside open flips 3.52M, free cash 0.31M. Last 26 runs: unfilled 4.38M, stock 3.85M.
- Offers open at once: 9.4 on average, up to 15, above 8 in 91 of 125 runs (F2, still unanswered).
- Per coin: 2,528 gp per 1M reserved per hour over all closed trades (2,564 a day ago).

Still not a forecast: +30% in under five days. See F16 for where it comes from.

Findings
- F16 (new, the most important caveat so far): half the profit comes from the items where the fill model is weakest. By what traded per hour on the thinner side when picked (`vol`), 68 filled trades:
  - under 50 an hour: 20 trades, +1,439,939 (48% of all realised), 99% of forecast, 1 part-fill, 0 losers. The test bought on average 66% of one hour's trade.
  - 50 to 500: 21 trades, +758,726 (25%), 64% of forecast, 4 part-fills, 1 loser. 500 and up: 27 trades, +815,133 (27%), 51% of forecast, 12 part-fills, 2 losers.
  - Elder chaos hood, robe and top alone: 9 trades, 6 to 8 pieces each at about 230k, +664,892 (22% of all realised), 10 to 20 pieces traded an hour.
  - In these items a 5-minute average is one or two trades, so "the average went through my price" and "I get a quarter of it" (with the fraction carried over) say little about a real offer. The 100M test holds the other side of the same coin: its three big losses are thin, dear items (Guthan's armour set -909k, Antler guard -1.53M open, both under 35 an hour). Price over 100k: 87% of forecast in the 10M test, -14% over both tests.
  - Not a rule: nothing here shows these picks lose. It is a reason to distrust the headline. Without the under-50 trades the week stands at +1.57M instead of +3.01M. For the final summary give both. Only Callum's real fills (real-trades.md, still absent) can settle it. Candidate for a rerun after the week: fill model that needs at least a few trades in a window, or no fill share carry-over.
- F14 redone ("stuck" = liquidated, sold at the break-even ask, or open on it): 9 of 69 in the 10M test (new: Tai bwo wannai teleport); 20 of 94 over both tests (an item both hold in the same hour counted once).
  - bought in full in 2 to 5 hours: 8 of 24 stuck, 50% of forecast, against 1 of 14 (89%) for full within 2 hours, 0 of 14 (100%) over 5 hours, 0 of 17 part-filled (46%). Both tests: 11 of 33 (-26%), against 1 of 15, 7 of 24, 1 of 22. Holds for a second day in the 10M test, but in the 100M test "over 5 hours" now sticks as often (7 of 24). Still known only after the buy, still no reason, and stop-losses lost money in the 24-day test. No rule.
  - ROI (under 3%, 3 to 5%, over 5%): 2 of 10, 2 of 32, 5 of 27. Price (under 1k, to 10k, to 100k, over): 1 of 20, 3 of 16, 4 of 14, 1 of 19. Placed 00-06 / 06-12 / 12-18 / 18-24 UTC: 2 of 15, 3 of 21, 2 of 16, 2 of 17. First fill within 5 min, 30 min, later: 3 of 24, 5 of 26, 1 of 19. Nothing separates.
  - coins per item under 1.3M, to 2M, over 2M: 4 of 29, 5 of 32, 0 of 8 (F4: 8 cases, 0 stuck, closed as not a problem in the 10M test). Over both tests over 2M is 10 of 29 and -9% of forecast: size hurts at 100M, not at 10M.
- H9 (margin positive in under 90% of the last 24 hourly bars): 10M now 14 trades, 3 stuck, 49% of forecast (+412k of 835k), against 78% (90 to 99%) and 68% (all 24 bars). Without Dodgy necklace 62%. Yesterday's 5 new trades in the band all sold at target (Grimy tarromin, Iron bar, Ironwood logs, Revenant cave teleport, Mystic set (blue)). The best band is the middle one, so there is no line from "less steady margin" to "worse". Not supported; raising 19/24 to 22/24 would have dropped 14 trades that earned +412k. Dropped unless the last two days reverse it.
- Part-fills: 17 trades earned 472k of 1,031k forecast and are 559k of the 1,242k gap between forecast and result on filled trades; the 8 liquidations and break-even sales are the other 683k. Leather is the extreme: 94 of 5,498 bought in 10 h, 1.02M reserved for +752. Day 3's test of cancelling a stalled rest came out even; not redone (needs price history).
- F15 update (100M test, 79.7 h, 87 runs): equity 99,944,501 (-55,499). The 10M test gained +2,108,661 in the same hours. 27 closed (23 won, 3 lost, 1 never filled), realised +1,556,456 of 4,221,195 forecast (37%); open orders -1,611,955. Guthan's armour set liquidated at 570,000 (8 bought at 672,270): -909,360. Harralander liquidated: -332,792. Antler guard: 33 at 311,407, none sold in 31 h, mark 270,419, -1.53M, liquidates about 21 Dec 23:30 UTC. Tarromin -390k (13,000 at 384, mark 327). Free cash on average 47.4M over the whole run, 29.7M in the last 26 runs. Same answer as yesterday: more coins, less profit.
- Repeat items (10M): 10 items traded 2 or 3 times, every repeat that filled won (Elder chaos pieces 9 trades, Wilderness crabs teleport 3, Fenkenstrain's 3 plus one order that never filled). F13 (buy-limit window counted from placing) changed nothing again.
- Commits (10M, filled trades incl. the open stuck one): 57975e9 (10, 37%), f7898e6 (15, 69%), d775b39 (5, 68%), 86264e0 (13, 68%), 9c540b7 (11, 61%), 36f4f60 (8, 73%), 4c711b6 (7, 92%). Picking rules identical in all seven; the young commits only have their fast winners closed.

Changed: nothing. No pull request, no skill edit. Reason: no bug; 3 closed losers (4 after this morning); H9 did not hold; the one split that holds (full buy in 2 to 5 hours) is not usable at picking time; F16 is a doubt about the measuring, and changing the fill model two days before the end would restart the test.

Tomorrow
- Armadyl d'hide boots liquidation (about 21 Dec 07:05 UTC): `liq` and the realised figure after it. Celastrus sapling (80 of 100, 42 sold, mark under the buy).
- 100M: Antler guard liquidation (about 21 Dec 23:30 UTC), Tarromin, Grimy irit leaf (liquidates about 21 Dec 14:10 UTC).
- Redo F16 with the new closes: does the under-50-an-hour band stay at about half the profit with no loser? Count Armadyl boots in it (vol was under 50).
- 23 Dec 06:45 UTC run writes the final summary. Bring: result with and without thin items (F16); F2 (8 offers against 8 items) never answered; fill share 25% never checked against real trades; rules that held (8 items, 10 h buy window, 24 h break-even ask, 48 h); rules not supported (minimum price, ROI bands, fast-fill warning, H9, time of day); proposal to remove the 100M run and rerun with at most 8 offers and a stricter fill rule for thin items.

## 2026-12-22 (day 7 review, 06:45 UTC / 07:45 Dutch time; model 2, 138.7 hours after the restart)

Workflow: healthy. Runs 153 to 182 of "Paper flip test": every hourly result is there (26 results since the day 6 review, 55 minutes apart), no failure. Cancelled: 153, 164, 173, 179 (GitHub's own cron, pushed out by the chain: no hour lost). No pull request is open. No script bug found.
Main is still 4c711b6: index.html and paper/ unchanged, so every new trade carries the same picking rules as before.

Numbers at the 06:09 UTC run (10M test): equity 13,255,966 (+3,255,966, +32.6%); cash 27,207; 8 open. Closed 88: 80 won, 4 lost, 4 never filled.
- Since the day 6 review: 16 closed (15 won, 1 lost), realised +523,969 against 841,561 predicted (62%); equity +292,362, the smallest day so far, because open orders went from -50k to -282k.
- Whole test: predicted on filled trades 5,097,376, realised 3,537,767 (69%); against all 88 placed 5,299,656 (67%). Average filled trade +42,116, worst -219,354. Average time from order to sold 11.8 h.
- 53 bought in full and sold at target, 21 part-bought and sold at target, 6 sold at the 24h break-even ask, 4 liquidated after 48h, 4 never filled.
- Fourth closed loser: Armadyl d'hide boots, liquidated 21 Dec 07:05 UTC at the mark of 114,530 (4 bought at 158,341, 1 sold at target, 3 dumped): -128,677 against +38,504 forecast. The four liquidations together (-434,524) took back 11% of what the 80 winners earned.
- Celastrus sapling sold at the break-even ask and still made +53,072 (of 124,100), because 42 of 80 had sold at target first.
- Open orders: -281,801 together. Leather -299,000 (13,000 bought at 223 between hour 4 and hour 8.3, 0 sold in 12 h, mark 204 against an ask of 240; 2.90M, 22% of the balance, in one item). Looting bag note -82,740 (35 at 60,331, bought in 41 minutes, one hour old; half of that minus is the 2% tax in the valuation). The other six +100k. Bandos boots 0 of 3 after 2.8 h.
- Idle: 0 hours without a pick, 8 items at every one of 151 runs. Money, average of 151 hourly snapshots: unfilled buy offers 4.06M, stock 3.79M, sale coins waiting inside open flips 3.69M, free cash 0.33M. Last 26 runs: unfilled 5.32M, stock 3.06M, waiting 4.53M.
- Offers open at once: 9.6 on average, up to 15, above 8 in 114 of 151 runs (F2, never answered).
- Per coin: 2,365 gp per 1M reserved per hour over all closed trades (2,528 a day ago).

Still not a forecast: +33% in under six days rests on the assumed 25% fill share, on more offers than the game allows, and for 40% on thin items (F16).

Findings
- F16 redone (thin items, by `vol` = trades per hour on the thinner side when picked, 84 filled trades):
  - under 50 an hour: 24 trades, +1,432,651 (40% of all realised, 48% a day ago), 89% of forecast, 3,969 gp per 1M per hour, 1 part-fill, now 1 loser (Armadyl boots, 10 an hour) and 2 stuck.
  - 50 to 500: 29 trades, +1,130,100, 68%, 1,896 per 1M per hour, 6 stuck. 500 and up: 31 trades, +975,016, 53%, 1,923, 14 part-fills, 2 stuck.
  - Without the under-50 trades the week stands at +2,105,116 instead of +3,537,767. The thin band has its first loser, so it is no longer "too clean", but it is still where the fill model says least. Give both numbers tomorrow.
- H9 again (margin positive in under 90% of the last 24 hourly bars; the rule asks for 19 of 24). It did not reverse, it got a little stronger:
  - 10M: 16 trades, 4 stuck, 6 part-filled, +472,009 of 1,000,726 (47%), 1,107 gp per 1M per hour. 90 to 99%: 26 trades, 79%, 3,007. All bars: 42 trades, 72%, 2,923.
  - Placed to 18 Dec: 439 against 2,445 and 2,792. Placed from 19 Dec: 1,691 against 4,174 and 3,064. Without Dodgy necklace: 1,547. The two new trades in the band were both weak (Summer pie 285 of 1,748 bought, +6,840 of 41,952; Celastrus sapling +53,072 of 124,100).
  - Against it: 100M test, same bands: 523 (without Guthan's armour set; 6 with it), 665, 41 gp per 1M per hour, so there the band is not the worst. Average profit per trade 29.5k against 45k with a spread of about 50k per trade, and 4 of 16 stuck against 6 of 68: neither is a difference you could not get by chance, and about ten splits have been tried on these trades. The 24-day backtest never tested this threshold.
  - Judgement: the one candidate picking rule the week produced (raise 19/24 to 22/24), not proven. It needs a run on price history (24-day backtest with both thresholds), which needs the price API through a browser tab. Not changed.
- F14 redone ("stuck" = liquidated or sold at the break-even ask): 10 of 84 filled. Bought in full in 2 to 5 hours: 8 of 26 stuck, 53% of forecast, 1,475 per 1M per hour; full within 2 hours 1 of 16 (90%, 4,989); over 5 hours 0 of 20 (100%, 3,873); part-filled 1 of 22 (49%, 1,673). Leather (open, -299k) was bought in full after 8.3 hours, so the "over 5 hours is safe" side gets its first counter-case. Still only known after the buy. No rule.
- Price (under 1k, to 10k, to 100k, over): 48%, 64%, 75%, 87% of forecast; stuck 1 of 23, 3 of 22, 5 of 19, 1 of 20. Cheap items lose to part-fills (10 of 23), not to falling prices. ROI (under 3%, 3 to 5%, over 5%): 50%, 80%, 64%; stuck 2 of 16, 2 of 37, 6 of 31.
- Time of day placed (00-06 / 06-12 / 12-18 / 18-24 UTC): 2,991 / 1,324 / 2,720 / 2,752 gp per 1M per hour (19, 24, 22, 19 trades); 06-12 without the manta 2,235 and 63% of forecast, with 8 of its 23 part-filled. The 12-day backtest also had 09:00 and 12:00 UTC starts lowest. Two sources point the same way, neither is proof. Hypothesis for the summary: orders placed in the European morning fill worst.
- F4 (one freed slot takes all free cash), by share of the balance at placing: over 20% in one item: 5 closed, all at or near full forecast (+435,505 of 450,730), and Leather open at -299k. Under 10%: 68%; 10 to 15%: 56%; 15 to 20%: 76%. No case for a cap in the 10M test. In the 100M test the same mechanism put 35.2M (35%) into Divine bastion potion(4) this morning, now -913k.
- H10 (new, 1 case): Leather was picked on 20 Dec at 185 and again on 21 Dec at 223, 20% higher in 36 hours; the finder only compares with the last 24 hourly bars. The 9-day test said a "well above last week" filter lowered profit, so one case changes nothing.
- F15 update (100M test, 103.7 h, 113 runs): equity 99,947,417 (-52,583). The 10M test gained +2,401,023 in the same hours. 41 closed (35 won, 5 lost, 1 never filled), realised +1,199,472 of 6,168,090 forecast (19%); open orders -1,252,055. Antler guard liquidated at 273,500 (33 bought at 311,407): -1,431,441, the largest loss of either test. Grimy irit leaf liquidated: -151,045. Tarromin got out on the break-even ask: +72,960. Open: Divine bastion potion(4) -913k, Hueycoatl hide chaps -438k (17 at 800,533, mark 783,000). Free cash on average 41.4M over the whole run, 21.4M in the last 26 runs. Three liquidations (Antler guard, Guthan's armour set, Harralander: -2.67M) cancel everything else. Same answer for the fifth day.
- Repeat items (10M): 17 items traded 2 or 3 times, every repeat that filled won; the first repeat under water is Leather (open).
- Commits (10M, filled closed trades): 57975e9 (10, 37%), f7898e6 (15, 69%), d775b39 (5, 68%), 86264e0 (13, 68%), 9c540b7 (11, 61%), 36f4f60 (8, 73%), 4c711b6 (22, 85%). Picking rules identical in all seven; 4c711b6 still has only its fast closers. No rule change was made during the week, so there is no before-and-after to compare.

Changed: nothing. No pull request, no skill edit. Reason: no bug; 4 closed losers; H9 is the only split with enough trades behind it and it is not distinguishable from chance and is not seen in the 100M test. The price API was not reachable from this run (no browser tools), so no backtest.

Tomorrow (23 Dec 06:45 UTC: final summary; the realistic week ends 11:26 UTC, four minutes before the Wednesday update)
- Leather (break-even ask 228 from about 22 Dec 22:10 UTC), Looting bag note, Bandos boots (given up at 6 h if nothing fills). 100M: Divine bastion potion(4), Hueycoatl hide chaps.
- Summary must carry: result with and without thin items (F16); F2 (8 offers against 8 items) never answered; the 25% fill share never checked against real trades (real-trades.md never appeared); 100M answer (more coins, no more profit).
- Rules that held on paper: 8 items, 10 h buy window, 24 h break-even ask (6 uses, +144k together), 48 h limit. Not supported: minimum price, ROI bands, fast-fill warning, position cap at 10M. Open candidates: H9 (22 of 24 bars), morning orders, a stricter fill rule for thin items.
- Proposals for after the week: backtest H9 on 24 days; remove the 100M run; rerun with at most 8 offers.
- Ask Callum: keep the hourly test running or stop it. Delete the daily review task.

## 2026-12-22, evening: 90-day price history test (asked for by Callum in chat)

Decisions by Callum: the test goes on for another week (to 30 December) and does not stop or delete itself after that; use old prices; he will not send his own trades, so do not ask for them.
Data: collected once through GitHub Actions with his OK (6,087 requests, none missing; a first run was lost to a storage mistake and repeated). Branch flip-history-test, paper/history: collect.mjs, data/candidates.json.gz (308 starts, every 7 hours, 21 Sep to 19 Dec, prices for 72 hours after each start), test.mjs, deep1 to deep3.mjs, results-10m.txt.
Method: one account of a fixed 10M through the whole period, today's rules and order handling, first 60 days and last 30 apart. Fill counts: A touch with all trades, B through with a quarter, C through with a tenth, D 0.5% through with a tenth. Hourly averages, so coarser than the live test.

gp per day, first / last part (B; C):
- Today's rules: 196k / 247k; 78k / 100k. Share of forecast earned: B 39%, C 19%.
- NEW RULE, not 10% or more above the price of a week ago: 250k / 252k; 131k / 126k. Better in 8 of 8 cells (A to D, both parts), and at nearly every limit from 2% to 30% and with other look-backs (2 days, 3 days, the week's median). The 183 removed picks: +9,279 of 9,672,074 forecast. Manta ray was +98% on the week when picked. H10 is confirmed.
- H9 (22 of 24 bars) REJECTED: worse in both parts (169k / 219k; 65k / 96k). The live week's pattern was chance.
- F16 (thin items): under cautious fills they earn no smaller a share of forecast than busy ones (B: 47% to 50% under 50 an hour, 33% at 500 and up). Skipping them lowered profit. The doubt about the live number stays, as a rule it is closed.
- Time of day: no part of the day is worth skipping (12 to 15 UTC weakest, still positive). F2 answered: one offer per item, as with 8 slots, 210k / 229k instead of 250k / 252k (both with the new rule).
- 100M answered: above about 2M per item extra coins earn little or lose. 100M without a limit -564k / +270k (B), with 2M per item +247k / +297k.
- Free-to-play with 3 items: A +78k, B -18k, C -55k a day.
- Stop-losses at 5% and 10%, higher asks, 72 hours, minimum price or volume: no gain or worse. Fewer than 8 items: worse.

Changed: pull request #40 (branch flip-history-rules, commit fcd72d6), NOT merged, waits for Callum: jump rule, 2M per item, forecast share 40% at 8 items, 3 items for free-to-play, "Fills in" times four, texts. Skill osrs-flip-finder rewritten to match and sent as a file.
Not changed: how the paper test fills and how many offers it holds, so week 2 compares with week 1 on the jump rule alone (the 2M limit also applies when one freed slot gets more than 2M).
Note: this replaces the "Tomorrow: final summary" plan above. The two-week summary is due on 30 December.
Tomorrow: is #40 merged? If so, note the first commit with the new rules and compare trades by commit; check that no new pick is 10% or more above a week ago.

## 2026-12-23 (day 8 review, 06:45 UTC / 07:45 Dutch time; model 2, 162.7 hours after the restart)

Workflow: healthy. Runs 183 to 211 of "Paper flip test": every hourly result is there (26 results since the day 7 review, 55 minutes apart), no failure. Cancelled: 189, 198, 204 (GitHub's own cron, pushed out by the chain: no hour lost). No script bug found.
Pull request #40 was merged by Callum on 23 Dec 06:40 UTC (07:40 Dutch time). Main is now 15ffb38; the rule commit is fcd72d6 (skip items 10% or more above a week ago, at most 2M per item, forecast share 40% at 8 items, 3 items for free-to-play). Every closed trade and the 8 orders open at 06:09 UTC are still under the old rules (4c711b6 or older). Run 213 (07:04 UTC) was the first on 15ffb38: both trade steps ran without error, but all 8 slots were full in both tests, so the new finder has not picked anything yet. The first new-rule order comes when a slot frees.
Checked after the merge: the inline script of index.html and paper/flip-paper.mjs pass node --check. The paper trader needs no change: it reads the block from index.html, and the week check uses the same hourly series the finder already asked for.

Numbers at the 06:09 UTC run (10M test): equity 13,336,458 (+3,336,458, +33.4%); cash 94,174; 8 open. Closed 104: 95 won, 4 lost, 5 never filled.
- Since the day 7 review: 16 closed (15 won, 0 lost, 1 never filled: Revenant cave teleport), realised +775,626 against 948,581 predicted (82%). Equity only +80,492, because open orders went from -282k to -980k.
- Whole test: predicted on filled trades 6,001,482, realised 4,313,393 (72%); against all 104 placed 6,248,237 (69%). Average filled trade +43,570, worst -219,354. Average time from order to sold 11.5 h.
- 63 bought in full and sold at target, 24 part-bought and sold at target, 8 sold at the 24h break-even ask (+214,055 together), 4 liquidated after 48h (-434,524 together), 5 never filled.
- Open orders: -980k together. Leather -886,080: 13,000 bought at 223, none sold in 36 h, mark 158 (29% under the buy price), 2.90M or 22% of the balance in one item. It liquidates at about 18:10 UTC today (19:10 Dutch time) and will be the largest loss of the test, about a fifth of everything earned. Emerald ring -126,789 (2,183 at 552, mark 504). The other six about +33k.
- Idle: 0 hours without a pick, 8 items at every one of 177 runs. Money, last 26 runs: unfilled buy offers 4.00M, stock at cost 5.47M, sale coins waiting inside open flips 4.12M, free cash 0.50M.
- Offers open at once: 9.6 on average, above 8 in 136 of 177 runs (22 of the last 26).
- Per coin: 2,649 gp per 1M reserved per hour over all closed trades (2,365 a day ago; Leather is not in it yet).

Still not a forecast. The 90-day test gave 130k to 250k a day on 10M; this week shows about 490k a day on paper. The difference is the fill assumption, more than 8 offers, and a short lucky period. The exact gp stays an estimate.

Findings
- Jump rule, first check outside the data it was found on: the history data ends 19 Dec, Leather was picked on 21 Dec 18:10 UTC at 223/240. A week earlier (13 to 15 Dec) Leather stood at 121 to 150 in paper/history/data, so the pick was 55% to 90% above a week ago and the new rule would have skipped it. Blighted manta ray (-219,354, 17 Dec) was +98% on the week. So the two largest losses of the live test, about 1.1M of the 1.45M lost on closed and open losers, are both jump picks. Two cases, not proof on their own, but they point the same way as the 90-day test. What cannot be counted here: how many live winners the rule would also have removed (the first Leather trade on 20 Dec, +752, was one). The 90-day answer was that removed picks earn about nothing together.
- Leather also shows why 2M per item was added: 2.90M went into it because one freed slot took all free cash. Under the merged rules it would have been 2.0M at most.
- Emerald ring is not a jump (552 against 581 to 591 a week before): an ordinary fall after the buy. Nothing known at picking time separates it.
- Thin items (F16), 99 filled trades: under 50 an hour 30 trades, +1,815,701 (42% of all realised), 90% of forecast, 3 stuck; 50 to 500: 32 trades, +1,309,546, 71%, 6 stuck; 500 and up: 37 trades, +1,188,146, 56%, 17 part-fills. Without the thin band the test stands at +2,497,692. Same picture as before; closed as a rule by the 90-day test, open as a doubt about the number.
- 100M test (127.7 h, 139 runs): equity 101,766,690 (+1,766,690), above its start for the first time; +1,819,273 in 24 hours. 15 closed since yesterday, all won, +1,317,502 of 2,283,097 forecast (58%). Open -753k, nearly all Phoenix necklace (5,633 at 2,066, mark 1,970, 11.6M in one item). Whole run: 56 closed, +2,516,974 of 8,451,187 (30%). From the first run on 15ffb38 no new order takes more than 2M, so at most 16M of the 100M can be at work and this run turns into a second 10M-sized test. It answers nothing new. Proposal for Callum, not done: remove the 100M step from the workflow.
- Commits (10M, filled closed trades): 57975e9 (10, 37%), f7898e6 (15, 69%), d775b39 (5, 68%), 86264e0 (13, 68%), 9c540b7 (11, 61%), 36f4f60 (8, 73%), 4c711b6 (37, 86%; its Leather and Emerald ring are still open). All seven have the same picking rules. The first comparison between rule sets starts today: trades with commit 15ffb38 or later against these 99.

Changed: nothing in the code. No pull request is open. Reason: the rule change from the 90-day test went live this morning and has no trades yet; 15 of 16 new closes won, so there is no new loser pattern; changing more now would make week 2 unreadable.
Skill: the saved osrs-flip-finder skill still had the 15 Dec rules (no week check, no 2M limit, "about a third"). A full SKILL.md that matches 15ffb38 was sent to Callum as a file again.

Tomorrow
- Trades under 15ffb38: how many, fill rate, and that none takes more than 2M. Compare gp per 1M per hour with the 99 old-rule trades only when there are at least about 8 closed; until then just count.
- Hours with no pick: the week check removes candidates, so `noPick` may appear for the first time. Note free cash too: the 2M limit can leave coins out when one slot frees.
- Leather liquidation (about 23 Dec 18:10 UTC): `liq` and the realised loss. Emerald ring (break-even ask from about 23 Dec 14:00 UTC).
- Wednesday update 23 Dec 11:30 UTC: which orders were open across it and how they ended (H5).
- 30 Dec: two-week summary.

## 2026-12-24 (day 9 review, 06:45 UTC / 07:45 Dutch time; model 2, 186.7 hours after the restart)

Workflow: healthy. Runs 212 to 241 of "Paper flip test": 26 hourly results since the day 8 review, 55 minutes apart, no failure. Cancelled: 212, 221, 229, 235 (GitHub's own cron, pushed out by the chain: no hour lost). All runs from 213 on use main 15ffb38 (the rules of pull request #40). No script bug found; index.html and paper/flip-paper.mjs unchanged since the merge.

Numbers at the 06:09 UTC run (10M test): equity 14,308,335 (+4,308,335, +43.1%); cash 655,697; 8 open. Closed 122: 110 won, 5 lost, 7 never filled.
- Since the day 8 review: 18 closed (15 won, 1 lost, 2 never filled: Elder chaos top, Tzhaar-ket-om). Realised -155,519 against 979,356 predicted on the filled ones. Leather alone is -806,000; the other 15 filled trades made +650,481 of 810,356 (80%). Equity still rose +971,877, because Leather's loss was already in yesterday's balance (open orders went from -980k to about +148k).
- Leather: liquidated 23 Dec 19:04 UTC at 164 (13,000 bought at 223, none ever sold): -806,000, the largest loss of the test, 19% of everything realised. Emerald ring got out on the break-even ask: +4,366.
- Whole test: predicted on filled trades 6,980,838, realised 4,157,874 (60%; 72% a day ago, Leather is the difference); against all 122 placed 7,428,417 (56%). Average filled trade +36,155, worst -806,000. Average time from order to close 11.9 h.
- 72 bought in full and sold at target, 29 part-bought and sold at target, 9 sold at the 24h break-even ask (+218,421 together), 5 liquidated after 48h (-1,240,524 together), 7 never filled.
- Idle: 0 hours without a pick (`noPick` still empty with the week check on), 8 items at every one of 203 runs. Money, last 26 runs: unfilled buy offers 5.54M, stock at cost 4.68M, sale coins waiting inside open flips 3.17M, free cash 0.95M (0.50M the day before: the 2M limit leaves coins out when one slot frees with more than 2M, up to 2.05M for an hour or two).
- Offers open at once: 10.5 on average in the last 26 runs, above 8 in 25 of them (whole test 9.7, 161 of 203).
- Per coin, all closed trades: 1,938 gp per 1M reserved per hour (2,649 a day ago, before Leather).

Still not a forecast. About 550k a day on paper against 130k to 250k a day in the 90-day test; the difference is the fill assumption, more than 8 offers and a short period. The exact gp stays an estimate.

Findings
- New rules (commit 15ffb38), first count: 10 closed, 9 filled, all 9 won, 1 never filled; +397,748 of 432,290 forecast (92%); 3,016 gp per 1M per hour, 8.3 h per trade. Old rules (112 closed): 57%, 1,868 per 1M per hour, and 2,658 without the three jump trades (manta, Leather twice). 8 open, about +148k together, none more than 30k under water. This is NOT a result yet: 9 trades in 21 hours, and the first trades of a commit are always its fast winners (4c711b6 read 85% after its first day and ends at 48%). Compare again when new-rule orders have had 48 hours.
- Largest order under the new rules: 1,999,902 (Revenant cave teleport). The 2M limit works in both tests.
- Week check verified outside the code: the saved price history (paper/history/data, hourly prices up to 22 Dec 19:00 UTC) holds the week-ago hours for 21 of the 25 different new-rule picks of both tests. All 21 are under +10%: highest Tzhaar-ket-om +8.8%, Necklace of Fangs +5.3%, Lava dragon bones +3.0%. Not checkable (item not in the saved data): Ardougne teleport tablet, Dharok's helm, Mokhaiotl waystone, Ruby amulet (u). This check works until about 28 Dec; after that the week-ago hours are no longer in the saved data. Idea for the 30 Dec pull request, not a rule: have the finder return the week figure and the paper trader store it, so every pick can be checked from paper.json.
- H11 (new, tested and rejected the same day): 4 of the 25 different new-rule picks of both tests had FALLEN 10% to 16% on the week (Verac's plateskirt -16%, Tai bwo wannai teleport -12%, Magic shortbow scroll -11%, Spiked manacles -11%). Question: is a falling item as bad as a jumped one? 90-day data, new rules as the base, gp per day first / last part: base B 250k / 235k, C 114k / 127k, D 66k / 62k; also skipping items down 10% or more: B 251k / 226k, C 123k / 141k, D 54k / 49k. Better in C, worse in D, mixed in B: no rule. By band the fallen picks earn less of their forecast (down 15% or more: 26%; down 10 to 15%: 52%; the rest 45% to 57%) but they stay positive. "Not down 5% in 3 days" lost in the first run of the 90-day test too. Closed.
- Wednesday update (H5), 23 Dec 11:30 UTC: 8 orders were open across it. 6 sold at target (Ultracompost, Glacial temotli, Lava dragon bones, Antler guard, Elder chaos top, Granite boots), Emerald ring left on the break-even ask (+4,366), Leather was already 29% under water before the update. With 16 Dec (8 orders, 6 winners, Dragon spear stuck, manta liquidated): 16 orders over two updates, 12 clean winners, and the 2 liquidated ones (manta, Leather) are both jump picks. No sign that the update itself hurts. Closed unless 30 Dec shows otherwise.
- Thin items (F16), 115 filled trades: under 50 an hour 37 trades, +2,183,463 (53% of all realised), 90% of forecast, 3 stuck; 50 to 500: 32 trades, +1,309,546, 71%; 500 and up: 46 trades, +664,865, 24% (Leather is in this band; without it 58%). Without the thin band the test stands at +1,974,411 realised. Same doubt as before about the number, closed as a rule by the 90-day test.
- Over 2M in one item under the old rules, now with Leather: 19 closed, +443,851 of 1,578,754 forecast (28%), 891 gp per 1M per hour, against 1,938 for all trades. Before Leather this group was at or near full forecast (F4 "no case for a cap"). One trade turned it, which is what the 90-day test said about size: mostly fine, sometimes very costly.
- Losers so far (5 of 115 filled): manta -219,354, Dodgy necklace -70,265, Mixed hide top -16,228, Armadyl d'hide boots -128,677, Leather -806,000. The two jump picks are 1,025,354 of the 1,240,524 lost. No new loser pattern today: the only loss was Leather.
- 100M test (151.7 h, 165 runs): equity 101,924,262 (+1,924,262); +157,572 in 24 hours against +971,877 in the 10M test. 17 closed since yesterday (15 won, 2 never filled), +893,442 of 1,303,066 forecast (69%). Free cash 79.8M at the last run, 64.0M on average over the last 26 runs: as expected the 2M limit turned it into a second 10M-sized test. Open: Phoenix necklace -1.57M (5,633 bought at 2,066 under the old rules, 11.6M in one item, mark 1,819; not a jump pick: +6% on the week). It liquidates about 24 Dec 14:27 UTC and will be the largest loss of either test. Under the 2M limit the same fall would have cost about 0.27M. Proposal for Callum stands, not done: remove the 100M step from the workflow.
- Commits (10M, filled closed trades): 57975e9 (10, 37%), f7898e6 (15, 69%), d775b39 (5, 68%), 86264e0 (13, 68%), 9c540b7 (11, 61%), 36f4f60 (8, 73%), 4c711b6 (44, 48%, final: all its orders are closed), 15ffb38 (9, 92%, first day only). The first seven share one rule set; 15ffb38 is the first with new picking rules.

Changed: nothing. No pull request is open (#40 was merged on 23 Dec). No skill edit: the picking rules did not change today, and the full SKILL.md matching 15ffb38 was sent on 23 Dec. Reason: no bug; the only loss came from a rule that is already fixed; the new rules have 9 closed trades and no loser; the one new idea (H11) failed on the price history.

Tomorrow
- New-rule trades again, now that the first can reach 24 h (break-even ask) and 48 h (liquidation, from 25 Dec 08:55 UTC): count stuck ones before comparing gp per 1M per hour with the old rules.
- Open now and worth watching: Divine magic potion(4) (22 of 437 sold, mark under the buy price), Dharok's helm (2 of 6 sold, mark 305k against a buy of 311k).
- 100M: the Phoenix necklace liquidation and what is left of the +1.92M.
- Free cash under the 2M limit: if it stays near 1M or more, note what a ninth item would do on paper (the 90-day test had 10 and 12 items ahead in all cells, but the game has 8 offers, so that is not a rule for the log).
- 30 Dec: two-week summary; candidate for its pull request: store the week figure with each pick.

## 2026-12-25 (day 10 review, 06:45 UTC / 07:45 Dutch time; model 2, 210.7 hours after the restart)

Workflow: healthy. Runs 242 to 271 of "Paper flip test": 26 hourly results since the day 9 review, 55 minutes apart, no failure. Cancelled: 244, 253, 260, 266 (three from GitHub's own cron, and 244, the chain's own start, which lost its place to cron run 243 at 08:00 UTC on 24 Dec; 243 did that hour's work, no hour lost). All runs use main 15ffb38. No script bug found; index.html and paper/flip-paper.mjs unchanged since pull request #40.

Numbers at the 06:09 UTC run (10M test): equity 15,237,967 (+5,237,967, +52.4%); cash 2,649,698; 8 open. Closed 144: 131 won, 5 lost, 8 never filled.
- Since the day 9 review: 22 closed (21 won, 0 lost, 1 never filled: Dragon javelin). Realised +954,811 against 1,247,513 predicted on the filled ones (77%); against all 22 placed 1,349,968 (71%). Equity +929,632 in 24 hours.
- Of the 22: 15 bought in full and sold at target (+894,186), 5 part-bought and sold at target (+54,433; Revenant cave teleport 40 of 3,053, Verac's plateskirt 1 of 9, Spider cave teleport 9 of 58, Harralander 940 of 4,889, Torag's platebody 3 of 7), 1 on the 24h break-even ask (Divine magic potion(4), +6,192 of 90,022 forecast), 1 never filled.
- Whole test: predicted on filled trades 8,228,351, realised 5,112,685 (62%); against all 144 placed 8,778,385 (58%). Average filled trade +37,593, worst -806,000 (Leather). Average time from order to close 11.3 h.
- 87 bought in full and sold at target (+5,230,192), 34 part-bought and sold at target (+898,404), 10 on the break-even ask (+224,613), 5 liquidated after 48h (-1,240,524), 8 never filled.
- Idle: 0 hours without a pick (`noPick` empty), 8 items at every one of 229 runs. Money, average of the last 26 runs: buy offers not yet filled 7.11M, stock at cost 3.24M, sale coins waiting inside open flips 3.09M, free cash 1.37M (0.95M a day ago). About half of the money sits in buy offers that have not filled. (Counted by my own script today: "not yet filled" is reserved minus spent while the buy offer is still up, so it is not exactly the day 9 definition.)
- Offers open at once (a flip that is still buying and already selling counts twice): 9.8 on average in the last 26 runs, above 8 in 25 of them. Still more than the game allows, so still optimistic.
- Per coin, all closed trades: 2,081 gp per 1M reserved per hour (1,938 a day ago).

Still not a forecast. About 600k a day on paper against 130k to 250k a day in the 90-day test; the difference is the fill assumption, more than 8 offers and a short period. The exact gp stays an estimate.

Findings
- New rules (commit 15ffb38), first count that is fair. All 25 orders placed before 24 Dec 14:00 UTC are closed (the oldest open order is from 14:28), so this group has no "fast winners only" bias: 24 filled, 24 won, 0 lost, 1 never filled, 8 part-bought, 1 break-even ask, 0 liquidated; +1,003,770 of 1,406,894 forecast (71% of everything placed); 2,597 gp per 1M per hour; 9.4 h per trade. All 32 closed so far: +1,352,559 of 1,858,138 (73%), 3,048 per 1M per hour.
- Old rules on the same basis (112 orders, all closed): 54% of everything placed, 1,868 per 1M per hour, 5 liquidated. Old rules without the two jump picks (manta, Leather): 71%, 2,658 per 1M per hour. So the new rules do what the 90-day test said and nothing more: ordinary trades earn the same as before, and so far the expensive accident is missing. Honest limit: under the old rules 5 of 112 orders were liquidated, so about 1 was to be expected in 25; 0 of 25 is good, not proof. Under 4c711b6 day one read 85% and the end was 48% because of one trade.
- Both tests together, different new-rule trades only: 40 closed (32 different items), 37 won, 0 lost, 3 never filled; +1,725,467 of 2,320,265 (74%). 15 open, 1 on the break-even ask (Leaf-bladed battleaxe, 100M test, 14 bought, 1 sold); Magic shortbow scroll (100M test, 32 bought 24 h ago, 0 sold) goes to the break-even ask next. First possible 48h liquidation of a new-rule order: 100M test, 26 Dec about 05:15 UTC (battleaxe).
- Where the forecast is lost under the new rules (505,579 on 32 orders): part-bought 243,414, never filled 178,335, break-even ask 83,830, liquidation 0. Under the old rules (3,160,121 on 112): liquidation 1,571,007, part-bought 791,932, break-even ask 425,483, never filled 371,699. Part-buying is now the largest gap. It is a fill question, not a picking one: the 8 part-bought orders are thin (Verac's twice, Torag's, Spider cave teleport) and busy (Ultracompost, Harralander, Revenant cave teleport) alike. Longer buy windows were tested before (10 h against 24 h: 179k against 184k) with no real gain. No rule.
- Time of day (when the order was placed, UTC, whole 10M test): 0 to 6: 34 orders, 77% of forecast; 6 to 12: 38, 52%; 12 to 18: 37, 81%; 18 to 24: 35, 28%. Looks like a pattern and is not: Leather was placed at 19:04; without Leather and manta the evening is 63%. New-rule trades of both tests: 88%, 75%, 79%, 59% with 8 to 12 trades each. The 90-day test found no part of the day worth skipping. No rule.
- Order equal to the whole hourly volume (H2), 10M: 54 orders, 68% of forecast, against 53% for the 90 smaller ones (Leather is in the second group). New rules, both tests: 70% against 78%. Nothing there.
- Repeat items under the new rules: Kraken tentacle three times (+50,248, +47,398, +45,656), Magic shortbow scroll twice, Verac's plateskirt twice (6 of 9, then 1 of 9), Revenant cave teleport (full, then 40 of 3,053), Dragon javelin (full, then never filled). The second go on the same item fills worse in 3 of 5. Five cases: a hypothesis (H12: a repeat pick inside 24 hours fills worse, because the first flip already took the easy margin), not a rule. Count again on 30 Dec.
- Thin items (F16), new rules, 10M: under 50 an hour 13 trades, 87% of forecast; 50 to 500: 6, 66%; 500 and up: 11, 82%. Whole test: 89%, 70%, 31% (Leather in the last). Closed as a rule by the 90-day test; the doubt about how real thin fills are stays.
- Losers: none new. Still 5 of 136 filled, 1,240,524 lost, 1,025,354 of it on the two jump picks.
- Largest order under the new rules: 1,999,902 (10M) and 1,999,992 (100M). The 2M limit works.
- 100M test (175.7 h, 191 runs): equity 103,399,365 (+3,399,365). Phoenix necklace liquidated 24 Dec 14:28 UTC: -703,771 (the balance already showed -1.57M for it a day ago, so equity rose +1,475,103 in 24 hours while closed trades made -61,032). 16 closed since yesterday: 14 won, 1 lost, 1 never filled. Free cash 91.3M: it is a second 10M-sized test now. All old-rule orders in both tests are closed. Proposal for Callum stands, not done: remove the 100M step from the workflow.
- Commits (10M, filled closed trades, share of their forecast): 57975e9 (10, 37%), f7898e6 (15, 69%), d775b39 (5, 68%), 86264e0 (13, 68%), 9c540b7 (11, 61%), 36f4f60 (8, 73%), 4c711b6 (44, 48%), 15ffb38 (30, 81%; 71% of everything placed in the complete group above).

Changed: nothing. No pull request is open. No skill edit: the picking rules did not change. Reason: no bug, no loser, and the only two patterns that looked like something (evening orders, repeat items) are one trade and five trades. Price history not used today: there was no new rule to test that was not already tested on it (time of day, buy window, thin items).

Tomorrow
- New-rule orders at 48 h: the first can be liquidated from 26 Dec 05:15 UTC (100M: Leaf-bladed battleaxe, Magic shortbow scroll). 10M: Menaphite remedy(4) (717 bought, 37 sold, mark just under the buy price), Gold ring, Grimy guam leaf.
- Complete-group count again (orders older than the oldest open one), not the "closed so far" figure.
- H12 (repeat pick inside 24 hours): count cases in both tests.
- 30 Dec: two-week summary; candidates for its pull request: store the week figure with each pick; say in the log's text that part-filled buys are the usual reason for earning less than the forecast.

## 2026-12-26 (day 11 review, 06:45 UTC / 07:45 Dutch time; model 2, 234.7 hours after the restart)

Workflow: healthy. Runs 272 to 301 of "Paper flip test": 26 hourly results since the day 10 review, 55 minutes apart, no failure. Cancelled: 275, 284, 291, 297 (all four from GitHub's own cron while the chain's run was busy; no hour lost). All runs use main 15ffb38. No script bug found; index.html and paper/flip-paper.mjs unchanged since pull request #40.

Numbers at the 06:08 UTC run (10M test): equity 15,572,539 (+5,572,539, +55.7%); cash 1,804,602; 8 open. Closed 158: 145 won, 5 lost, 8 never filled.
- Since the day 10 review: 14 closed, 14 won, 0 lost, 0 never filled. Realised +617,963 against 902,287 predicted (68%). Equity +334,572 in 24 hours: less than the closed trades, because the 8 open flips hold much more stock than a day ago (10.6M at cost against 3.9M) and unsold stock is valued at the instant-sell price after tax (about -300k together now; that is the usual state of a flip waiting for its ask, not a loss yet).
- Of the 14: 5 bought in full and sold at target (+337,256), 6 part-bought and sold at target (+128,154; Guthixian temple teleport 33 of 420, Tai bwo wannai teleport 3 of 250, Blue Moon spear 1 of 5, Amulet of glory(4) 60 of 174, Salve graveyard teleport 59 of 150, Unicorn horn dust 808 of 1,053), 3 on the 24h break-even ask (+152,553: Grimy guam leaf +50,362 of 58,545, Gold ring +87,192 of 108,000, Menaphite remedy(4) +14,999 of 65,247; the first two sold most of their stock at target before the ask dropped).
- Whole test: predicted on filled trades 9,130,638, realised 5,730,648 (63%); against all 158 placed 9,680,672 (59%). Average filled trade +38,204, worst -806,000 (Leather). Average time from order to close 11.5 h.
- 92 bought in full and sold at target (+5,567,448), 40 part-bought and sold at target (+1,026,558), 13 on the break-even ask (+377,166), 5 liquidated after 48h (-1,240,524), 8 never filled.
- Idle: 0 hours without a pick (`noPick` empty), 8 items at every one of 255 runs. Money, average of the last 26 runs (same script as yesterday): buy offers not yet filled 4.98M, stock at cost 4.11M, sale coins waiting inside open flips 4.59M, free cash 1.93M (1.37M a day ago).
- Offers open at once: 9.6 on average in the last 26 runs, above 8 in 21 of them. Still more than the game allows.
- Per coin, all closed trades: 2,082 gp per 1M reserved per hour (2,081 a day ago).
- The test has reached its own ceiling: 8 items times the 2M limit is 16M and equity is 15.6M. From here extra profit sits as free cash, so gp per day cannot keep growing with the balance. That is what the 90-day test said about more coins; it is not a fault.

Still not a forecast. The exact gp stays an estimate: fills are assumed, the test holds more than 8 offers, and the period is short.

Findings
- New rules (commit 15ffb38), complete group (44 orders placed before the oldest open one, 25 Dec 16:18 UTC; all closed): 42 won, 0 lost, 2 never filled, 14 part-bought, 4 break-even asks, 0 liquidated; +1,849,016 of 2,638,919 forecast (70% of everything placed; 71% a day ago with 25 orders); 2,581 gp per 1M per hour; 10.0 h per trade. All 46 closed: 71%, 2,665 per 1M per hour. Old rules, same basis: 54%, 1,868. The number has held for a second day with nearly twice the orders.
- First new-rule orders past 24 h and 48 h: 6 went to the break-even ask in both tests together and all 6 sold there with a small plus (worst: Leaf-bladed battleaxe +798 of 89,870, Magic shortbow scroll +1,504 of 46,592, both 100M test). None reached the 48h liquidation. Under the old rules 5 of 112 orders were liquidated, so about 2 were to be expected in 44; 0 is good and still not proof.
- Both tests together, different new-rule trades only: 60 closed (47 different items), 57 won, 0 lost, 3 never filled, 0 liquidated; +2,577,331 of 3,644,298 (71%).
- Where the forecast is lost under the new rules, 10M (789,903 on 46 orders): part-bought 448,499, never filled 178,335, break-even ask 163,069, liquidation 0. Part-buying is 57% of the gap and 6 of today's 14. The six are thin and busy items alike and their first buy came within an hour: the price touched the bid and moved on. Nothing in the pick data separates them beforehand, and longer buy windows were tested twice without gain. No rule.
- H12 (a repeat pick inside 24 hours fills worse) REJECTED. Live, both tests, second goes inside 24 hours: 9 cases, 4 filled worse (Verac's plateskirt, Dragon javelin, Revenant cave teleport, Elder chaos top), 5 filled in full (Kraken tentacle twice, Magic shortbow scroll, Looting bag note, Mokhaiotl waystone); 44% against 35% of all new-rule orders that do not fill in full. Price history (script h12.mjs in the scratch space, on paper/history/data, jump rule and 2M limit on): repeat picks earned no smaller a share of forecast than first picks (B 62% against 46%, C 39% against 27%, both parts), and a 24-hour pause per item was worse in all 8 cells (B 247k / 223k against 250k / 235k a day; D 54k / 34k against 66k / 62k); a 12-hour pause was mixed (better in 4 of 8, worse in D both parts). Yesterday's 3 of 5 was chance.
- New hypothesis H13 (pieces of one set at once): three of the 8 open flips are Elder chaos top, hood and robe, 5.3M at cost, a third of the balance. They move together, so one bad hour hits all three. One case, no trade closed badly (Elder chaos robe +82,456 yesterday, Elder chaos top twice with a plus). Not a rule. Watch how these three close.
- Time of day, new rules, 10M (UTC, when placed): 0 to 6: 10 orders, 83% of forecast; 6 to 12: 12, 70%; 12 to 18: 11, 83%; 18 to 24: 13, 58%. 100M test: 71%, 70%, 74%, 75%. No pattern.
- Thin items, new rules, 10M: under 50 an hour 16 trades, 84% of forecast; 50 to 500: 10, 53%; 500 and up: 18, 80%. The middle group holds today's small teleport fills (Guthixian 33 of 420, Tai bwo 3 of 250). 100M test: 71%, 89%, 74%. No pattern.
- Break-even asks today: all three orders were as large as the whole hour's volume (H2). Yesterday's count found nothing in H2 (70% against 78%); three cases do not change that.
- Losers: none new. Still 5 of 150 filled, 1,240,524 lost, 1,025,354 of it on the two jump picks.
- 100M test (199.7 h, 217 runs): equity 103,915,835 (+3,915,835; +516,470 in 24 hours). 17 closed since yesterday, 17 won, +760,097 of 1,133,023 (67%). Its 8 open flips are the same 8 items as the 10M test and free cash is 89.9M: it now only repeats the 10M test. Proposal for Callum stands, not done: remove the 100M step from the workflow.
- Commits (10M, filled closed trades, share of their forecast): 57975e9 (10, 37%), f7898e6 (15, 69%), d775b39 (5, 68%), 86264e0 (13, 68%), 9c540b7 (11, 61%), 36f4f60 (8, 73%), 4c711b6 (44, 48%), 15ffb38 (44, 76%; 70% of everything placed in the complete group).

Changed: nothing. No pull request is open. No skill edit: the picking rules did not change. Reason: no bug, no loser, the one idea with some cases (H12) failed on the price history, and the new one (H13) is a single case.

Tomorrow
- How the stock-heavy book closes: Elder chaos top, hood and robe (H13), Grimy tarromin (3,523 bought at 338, mark 319), Unicorn horn dust (1,035 at 1,932, mark 1,908), Magic shortbow scroll (third go, 7 of 44 sold, break-even ask from 26 Dec about 16:45 UTC).
- Complete-group count again; first possible 48h liquidation in the 10M test is 27 Dec 16:18 UTC.
- 30 Dec: two-week summary; candidates for its pull request: store the week figure with each pick; say in the log's text that part-filled buys are the usual reason for earning less than the forecast.

## 2026-12-27 (day 12 review, 06:45 UTC / 07:45 Dutch time; model 2, 258.7 hours after the restart)

Workflow: healthy. Runs 302 to 331 of "Paper flip test": 26 hourly results since the day 11 review, 55 minutes apart, no failure. Cancelled: 305, 313, 319, 324 (all four from GitHub's own cron while the chain's run was busy; no hour lost). All runs use main 15ffb38. No script bug found; index.html and paper/flip-paper.mjs unchanged since pull request #40.

Numbers at the 06:08 UTC run (10M test): equity 16,205,760 (+6,205,760, +62.1%); cash 1,233,743; 8 open. Closed 166: 153 won, 5 lost, 8 never filled.
- Since the day 11 review: 8 closed, 8 won, 0 lost, 0 never filled. Realised +476,622 against 656,787 predicted (73%). Equity +633,221 in 24 hours: more than the closed trades, because the open flips went from about -300k to about 0 (Elder chaos top and hood sold at target).
- Of the 8: 5 bought in full and sold at target (+441,997: Elder chaos hood +123,744, Elder chaos top +97,461, Revenant cave teleport +87,360 and +87,052, Ancient staff +46,380), 1 part-bought (Dragon knife(p++) 16 of 614, +1,680 of 64,470 forecast), 2 on the 24h break-even ask (+32,945: Magic shortbow scroll +10,767 of 56,980; Leaf-bladed battleaxe 17 of 26 bought, +22,178 of 93,340).
- Only 8 closes (14, 22 and 18 on the days before): the book is full of bought stock waiting for its ask, and these 8 took 14.0 h each against 11.6 h for the whole test.
- Whole test: predicted on filled trades 9,787,425, realised 6,207,270 (63%); against all 166 placed 10,337,459 (60%). Average filled trade +39,287, worst -806,000 (Leather). Average time from order to close 11.6 h.
- 97 bought in full and sold at target (+6,009,445), 41 part-bought and sold at target (+1,028,238), 15 on the break-even ask (+410,111), 5 liquidated after 48h (-1,240,524), 8 never filled.
- Idle: 0 hours without a pick (`noPick` empty), 8 items at every one of 281 runs. Money, average of the last 26 runs (same script as the last two days): buy offers not yet filled 3.36M, stock at cost 7.57M (4.11M a day ago), sale coins waiting inside open flips 3.31M, free cash 1.60M.
- Offers open at once: 8.8 on average in the last 26 runs, above 8 in 15 of them. Closer to what the game allows than before (9.6), because more flips are past their buy window.
- Per coin, all closed trades: 2,101 gp per 1M reserved per hour (2,082 a day ago).
- On paper about 576k a day over 10.8 days. The 90-day test gave 130k to 250k a day.

Still not a forecast. The exact gp stays an estimate: fills are assumed, the test holds more than 8 offers part of the time, and the period is short.

Findings
- New rules (commit 15ffb38), complete group (45 orders placed up to the oldest open one, 25 Dec 16:18 UTC; all closed): 43 won, 0 lost, 2 never filled, 14 part-bought, 5 break-even asks, 0 liquidated; +1,859,783 of 2,695,899 forecast (69%; 70% a day ago); 2,424 gp per 1M per hour; 10.3 h per trade. This group hardly grew (44 to 45) because the oldest open order is still the same one, Unicorn horn dust. All 54 closed: 72%, 2,599 per 1M per hour. Old rules, same basis: 54%, 1,868.
- Both tests together, different new-rule trades only: 69 closed (49 different items), 66 won, 0 lost, 3 never filled, 9 on the break-even ask (all with a small plus), 0 liquidated; +3,097,619 of 4,414,381 (70%).
- The first new-rule loss is coming, in both tests: Unicorn horn dust. 1,035 bought at 1,932 on 25 Dec between 16:30 and 22:30 UTC, none sold in 38 hours, break-even ask 1,974, market 1,897 to 1,900 in the whole last hour (1.8% under the buy price). It liquidates at about 27 Dec 16:18 UTC (17:18 Dutch time), at today's price about -75k in each test. An ordinary fall after the buy, like Emerald ring on 23 Dec; 2M was at stake because of the limit. The week figure cannot be checked: the item is not in the saved price data. One loss of this size in about 55 orders fits what the old rules showed without their jump picks; it is not a reason for a rule.
- H13 (pieces of one set at once) REJECTED. Live: Elder chaos top +97,461 and hood +123,744 sold in full at target; Elder chaos robe sold 4 of 8 and is on the break-even ask (239,302, market 221,456, about -68k on paper now, liquidates 28 Dec 04:17 UTC); in the 100M test the top went out on the break-even ask with +43,666 of 113,296. Price history (script h13.mjs in the scratch space, on paper/history/data with the jump rule and 2M limit; a "family" is the first two words of a name of three or more words, or a first word ending in 's): it happens rarely, 13 of 1,037 trades in 90 days under fill count B, 11 of them Elder chaos. Those trades earned no smaller a share of forecast than the rest (B 48% / 51% against 50% / 44%; C 62% / 42% against 27% / 28%). Never holding two of a family, gp per day first / last part: A 437k / 420k against 439k / 422k; B 252k / 225k against 250k / 235k; C 113k / 128k against 114k / 127k; D 61k / 58k against 66k / 62k. Worse in 6 of 8 cells. Closed.
- Where the forecast is lost under the new rules, 10M (970,068 on 54 orders): part-bought 511,289, break-even ask 280,444, never filled 178,335, liquidation 0. The break-even ask share grew (163,069 a day ago): Magic shortbow scroll, Leaf-bladed battleaxe. Earlier asks, later asks and no break-even ask were all tested on the 90-day data and lost; no rule.
- Time of day, new rules, 10M (UTC, when placed): 0 to 6: 12 orders, 88% of forecast; 6 to 12: 13, 72%; 12 to 18: 13, 71%; 18 to 24: 16, 62%. No pattern beyond chance at this size; the 90-day test found no part of the day worth skipping.
- Thin items, new rules, 10M: under 50 an hour 21 trades, 79%; 50 to 500: 11, 50%; 500 and up: 22, 73%. Order as large as the whole hour's volume (H2): 23 orders, 67%, against 75% for 31 smaller ones. Nothing new.
- Week check on today's open items, from the saved prices of 17 to 19 Dec: Elder chaos robe and hood, Antler guard, Burning amulet(5), Key master teleport and Dragon javelin are all within 10% of their level then. Not in the data: Unicorn horn dust, Granite boots, Grimy tarromin. From 28 Dec this check no longer works (the saved data ends 22 Dec).
- Losers: none new. Still 5 of 158 filled, 1,240,524 lost, 1,025,354 of it on the two jump picks.
- Largest order under the new rules: 1,999,920 (10M), 1,999,992 (100M). The 2M limit works.
- 100M test (223.7 h, 243 runs): equity 104,564,216 (+4,564,216; +648,381 in 24 hours). 8 closed since yesterday, 8 won, +422,827 of 672,622 (63%). 7 of its 8 open flips are the same items as the 10M test; free cash 89.6M. Proposal for Callum stands, not done: remove the 100M step from the workflow.
- Commits (10M, filled closed trades, share of their forecast): 57975e9 (10, 37%), f7898e6 (15, 69%), d775b39 (5, 68%), 86264e0 (13, 68%), 9c540b7 (11, 61%), 36f4f60 (8, 73%), 4c711b6 (44, 48%), 15ffb38 (52, 76%; 69% of everything placed in the complete group).

Changed: nothing. No pull request is open. No skill edit: the picking rules did not change. Reason: no bug, no closed loser, and the one open hypothesis (H13) failed on the price history.

Tomorrow
- Unicorn horn dust: the liquidation price and loss in both tests (27 Dec about 16:18 UTC). Count it in the complete group, which then moves on to 26 Dec.
- Elder chaos robe (liquidates 28 Dec 04:17 UTC), Antler guard (4 of 7 sold, market 263k against a buy of 276k), Grimy tarromin (438 left, on the break-even ask).
- 30 Dec: two-week summary; candidates for its pull request: store the week figure with each pick; say in the log's text that part-filled buys are the usual reason for earning less than the forecast.

## 2026-12-28 (day 13 review, 06:45 UTC / 07:45 Dutch time; model 2, 282.7 hours after the restart)

Workflow: healthy. Runs 332 to 362 of "Paper flip test": 26 hourly results since the day 12 review, 55 minutes apart, no failure. Cancelled: 332, 341, 348, 353 (GitHub's own cron while the chain's run was busy) and 359 (the chain's own start, which lost its place to cron run 358 at 03:17 UTC on 28 Dec; 358 did that hour's work, no hour lost). All runs use main 15ffb38. No script bug found; index.html and paper/flip-paper.mjs unchanged since pull request #40.

Numbers at the 06:07 UTC run (10M test): equity 16,470,471 (+6,470,471, +64.7%); cash 2,980,114; 8 open. Closed 178: 163 won, 7 lost, 8 never filled.
- Since the day 12 review: 12 closed, 10 won, 2 lost, 0 never filled. Realised +336,590 against 804,435 predicted (42%), the weakest day since Leather. Equity +264,711 in 24 hours.
- Of the 12: 5 bought in full and sold at target (+339,907: Burning amulet(5) +87,740, Dragon javelin +74,592, Bloodbark helm +69,720, Magic shortbow scroll +60,301, Amulet of glory(4) +47,554), 3 part-bought (+86,574: Key master teleport 21 of 73, Dragon javelin 781 of 1,828, Dragon axe 13 of 19), 2 on the 24h break-even ask (+74,093: Grimy tarromin +51,450 of 66,937, Antler guard +22,643 of 38,171), 2 liquidated after 48h (-163,984).
- The two losses are the first under the new rules. Unicorn horn dust: 1,035 bought at 1,932, none sold, liquidated 27 Dec 17:12 UTC at 1,897: -74,520 (yesterday's estimate was about -75k). Elder chaos robe: 8 bought at 234,281, 4 sold at target, the rest liquidated 28 Dec 05:12 UTC at 216,000: -89,464; its lowest 5-minute price while held was 195,000 (17% under the buy). Both are ordinary falls after the buy, not jump picks (the robe was within 10% of its level a week before; the dust is not in the saved prices). Both were 2M orders, so the limit is what kept them under 100k each.
- Whole test: predicted on filled trades 10,591,860, realised 6,543,860 (62%); against all 178 placed 11,141,894 (59%). Average filled trade +38,493, worst -806,000 (Leather). Average time from order to close 12.5 h.
- 102 bought in full and sold at target (+6,349,352), 44 part-bought and sold at target (+1,114,812), 17 on the break-even ask (+484,204), 7 liquidated after 48h (-1,404,508), 8 never filled.
- Idle: 0 hours without a pick (`noPick` empty), 8 items at every one of 307 runs. Money, average of the last 26 runs (same script idea as the last days, rewritten today, so small differences are possible): buy offers not yet filled 3.05M, stock at cost 5.95M, sale coins waiting inside open flips 4.11M, free cash 3.46M (1.60M a day ago). Free cash grows because 8 items times 2M is 16M and the balance is 16.5M: the surplus has nowhere to go.
- Offers open at once: 9.6 on average in the last 26 runs, above 8 in 23 of them. More than the game allows, so still optimistic.
- Per coin, all closed trades: 1,944 gp per 1M reserved per hour (2,101 a day ago).
- On paper about 549k a day over 11.8 days (576k a day ago). The 90-day test gave 130k to 250k a day.

Still not a forecast. The exact gp stays an estimate: fills are assumed, the test holds more than 8 offers most of the time, and the period is short.

Findings
- New rules (commit 15ffb38), complete group (59 orders placed up to the oldest open one, 27 Dec 00:36 UTC; all closed): 55 won, 2 lost, 2 never filled, 15 part-bought, 8 break-even asks, 2 liquidated; +2,431,845 of 3,749,345 forecast (65%; 69% a day ago with 45 orders); 1,934 gp per 1M per hour (2,424 a day ago); 12.8 h per trade. All 66 closed: 66%, 2,057 per 1M per hour. Old rules, same basis: 54%, 1,868.
- What that says, honestly: the first fair counts (71%, 70%, 69%, about 2,500 per 1M per hour) were flattered by having no liquidation yet. Now there are 2 in 59, the same rate as the old rules without their jump picks (3 in 110), and per coin-hour the new rules stand at 1,934 against 1,868 for the old: nearly no difference. The new rules still earn a larger share of their forecast (65% against 54%) because the two expensive accidents (manta, Leather: -1,025,354) are missing and a bad order now costs about 75k to 90k instead of up to 800k. This is what the 90-day test said: the jump rule and the 2M limit remove the rare large loss, they do not make the ordinary trade better. The live gp per day is no higher under the new rules than before.
- Both tests together, different new-rule trades only: 81 closed (54 different items), 76 won, 2 lost, 3 never filled, 11 on the break-even ask, 2 liquidated; +3,434,209 of 5,218,816 (66%; 70% a day ago).
- Where the forecast is lost under the new rules, 10M (1,437,913 on 66 orders): part-bought 631,702, liquidation 316,417, break-even ask 311,459, never filled 178,335. Part-buying is still the largest gap.
- Looked for what the 13 liquidated and 29 break-even trades of both tests share (242 different filled trades, all commits; 78 under the new rules): return per item, price level, hourly volume, position in the day's range, minutes to the first buy, weekday. Under the new rules nothing separates them: return under 4%: 42 trades, 72% of forecast, 1 liquidated; 4% to 6%: 26, 72%, 1; 6% and up: 10, 51%, 0. Price under 1k: 21, 83%; 1k to 20k: 18, 56%; 20k to 100k: 17, 62%; 100k and up: 22, 71%. Over all commits Saturday looks bad (28 trades, -32% of forecast, 5 liquidated), but that is one Saturday (19 Dec) with the large old-rule 100M orders; under the new rules Saturday is 10 trades at 57%. No rule. Stop-losses at 5% and 10% and a shorter wait before liquidating were tested on the 90-day data on 22 Dec and lost, so the two new losses give no reason to try them again.
- Time of day, new rules, 10M (UTC, when placed): 0 to 6: 16 orders, 66% of forecast; 6 to 12: 15, 69%; 12 to 18: 18, 65%; 18 to 24: 17, 64%. Flat. The evening dip of earlier days was chance, as the 90-day test said.
- Thin items, new rules, 10M: under 50 an hour 25 trades, 69%; 50 to 500: 14, 54%; 500 and up: 27, 68%. Order as large as the whole hour's volume (H2): 28 orders, 69%, against 64% for 38 smaller ones. Nothing.
- H13 stays rejected: of the three Elder chaos pieces held together two sold at target (+221,205) and one was liquidated (-89,464); in the 100M test the hood is 7 of 8 sold at target.
- Losers: 7 of 170 filled, 1,404,508 lost, 1,025,354 of it on the two old jump picks.
- Largest order under the new rules: 1,999,920 (10M), 1,999,992 (100M). The 2M limit works.
- 100M test (247.7 h, 269 runs): equity 104,846,606 (+4,846,606; +282,390 in 24 hours). 10 closed since yesterday, 8 won, 2 lost (the same Unicorn horn dust and Elder chaos robe), +278,314 of 714,185 (39%). 7 of its 8 open flips are the same items as the 10M test; free cash 91.0M. Proposal for Callum stands, not done: remove the 100M step from the workflow.
- Commits (10M, filled closed trades, share of their forecast): 57975e9 (10, 37%), f7898e6 (15, 69%), d775b39 (5, 68%), 86264e0 (13, 68%), 9c540b7 (11, 61%), 36f4f60 (8, 73%), 4c711b6 (44, 48%), 15ffb38 (64, 69%; 65% of everything placed in the complete group).

Changed: nothing. No pull request is open. No skill edit: the picking rules did not change. Reason: no bug; the two losses are ordinary falls with nothing in common at picking time, two cases is far under the 8 needed, and the order-handling ideas that could have limited them already lost on the price history. Price history not used today for a new test: there was no new idea that had not been tested on it.

Tomorrow
- Ancient staff: 31 bought at 62,560, 1 sold in 23 h, market 60,576 (about -93k on paper in both tests). It goes to the break-even ask now and liquidates 29 Dec about 07:03 UTC; it would be the third new-rule loss.
- Granite boots (5 of 6 sold, last one on the break-even ask), Guam potion (unf) (820 of 2,534 sold, market 450 against a buy of 469), Dragon thrownaxe (1,658 bought at 357, market 350).
- Complete-group count again, and the liquidation rate: 2 in 59 now; if it passes about 5% say so plainly.
- 30 Dec: two-week summary; candidates for its pull request: store the week figure with each pick; say in the log's text that part-filled buys are the usual reason for earning less than the forecast, and that a flip that falls after the buy costs about 4% of what was put in.

## 2026-12-28, afternoon: three ideas on the 90-day data (asked for by Callum in chat: "even better, bigger flips")

Method: saved 90-day data (branch flip-history-test), today's rules as the base (week rule, 2M per item), first 60 days / last 30, fill counts A to D, two offers per item and one, 10M and 16.5M. Scripts ideas.mjs, ask.mjs, ask2.mjs in the scratch space (not saved in the repo). Correction to what I told Callum before testing: bidding 0.3% more was not untested, it was in the 22 Dec run (3 of 6); and the finder already bids 0.3% more and asks 0.3% less, so every test below is on top of that.
- Bid more (0.1%, 0.3%, 0.5%, 1%): REJECTED. 0.1%: 4 or 5 of 8 cells; 0.5% and 1%: worse nearly everywhere (10M, B: 233k / 226k and 190k / 200k against 250k / 235k).
- Bigger flips, balance 16.5M: 2.5M, 3M or 4M per item, 3M only for busy items (by gp per hour or 500 trades an hour), 3M when the order is at most half the hour: REJECTED. 2 to 4 of 8 cells, worse under C and D (one offer, D: 16k / -13k at 2M, -9k / -23k at 3M). Note: 16.5M with 2M per item earns no more than 10M under C and D either (two offers, D: 30k / 30k against 66k / 62k). The surplus above 16M is best left unused.
- Rank by profit per hour of waiting (five versions), by how often the ask was reached: REJECTED, first part worse in every version.
- Ask another 0.3% lower (sell x 0.994 instead of x 0.997, with the 0.4% minimum return kept): KEPT for a pull request. gp per day on 10M, first / last part, base then new: two offers B 250k / 232k, 251k / 270k; C 114k / 124k, 127k / 143k; D 66k / 62k, 82k / 79k; one offer B 204k / 214k, 219k / 221k; C 88k / 95k, 98k / 105k; D 41k / 33k, 65k / 63k. 12 of 12 cells at 10M, 11 of 12 at 16.5M (miss: C, first part, two offers, 111k against 121k). A, first part, is a little worse (424k against 439k). B: break-even asks 115 against 121, dumped 55 against 60, 13.7 h against 14.3 h per order. Neighbours 0.2%, 0.4%, 0.5% lower: 17, 18 and 20 of 24 cells, so the exact step is partly chance; all are ahead of the base on average (128k to 135k against 122k over the 12 cautious settings). Size of the gain: about 10k to 30k a day on 10M.

Changed: pull request #41 (branch flip-lower-ask, commit bf4a6bd), NOT merged, waits for Callum: sell x 0.994. No change to paper/flip-paper.mjs or to the advice text (it shows the prices the finder returns). Skill: a full SKILL.md that matches main 15ffb38 plus #41 was sent as a file (the saved skill still has the 15 Dec rules).
For the next reviews: is #41 merged? If so, note the first paper trade with the new commit; compare share of forecast, break-even asks and hours per trade with the 66 trades of 15ffb38, and remember that the forecast itself is lower per item under the new ask.
- Pull request #41 was merged by Callum on 28 Dec 14:33 UTC (15:33 Dutch time). Main is now 4ed502c; the rule commit is bf4a6bd (sell x 0.994). Paper trades placed from the next hourly run on carry commit 4ed502c: compare them with the 66 trades of 15ffb38.

## 2026-12-29 (day 14 review, 06:45 UTC / 07:45 Dutch time; model 2, 306.7 hours after the restart)

Workflow: healthy. Runs 363 to 391 of "Paper flip test": 26 hourly results since the day 13 review, 55 minutes apart, no failure. Cancelled: 369, 382, 389 (GitHub's own cron while the chain's run was busy; no hour lost). Runs 363 to 372 used main 15ffb38; from run 373 (28 Dec 15:21 UTC) main 4ed502c (pull request #41, sell x 0.994). No script bug found; index.html and paper/flip-paper.mjs unchanged since that merge. No pull request is open.

Numbers at the 06:07 UTC run (10M test): equity 17,164,017 (+7,164,017, +71.6%); cash 3,623,161; 8 open. Closed 195: 180 won, 7 lost, 8 never filled.
- Since the day 13 review: 17 closed, 17 won, 0 lost, 0 never filled. Realised +668,511 against 1,001,964 predicted (67%). Equity +693,546 in 24 hours.
- Of the 17: 9 bought in full and sold at target (+475,782: Jute fibre +104,310, Summer pie +77,916, Ardeaglais teleport +49,192, Robin Hood hat +47,675, Granite legs +43,524, Elder chaos hood +39,920, Dragon spear +39,237, Tai bwo wannai teleport +38,976, Zamorak chaps +35,032), 6 part-bought (+141,519 of 384,550: Burning amulet(5) 117 of 786, Dragon javelin 726 of 3,120, Dragon thrownaxe 1,658 of 4,510, Divine super combat potion(1) 193 of 506, Berserker helm 9 of 20, Mort myre fungus 5,946 of 8,036), 2 on the 24h break-even ask (+51,210 of 141,632: Guam potion (unf), Granite boots).
- Whole test: predicted on filled trades 11,593,824, realised 7,212,371 (62%); against all 195 placed 12,143,858 (59%). Average filled trade +38,569, worst -806,000 (Leather). Average time from order to close 12.0 h.
- 111 bought in full and sold at target (+6,825,134), 50 part-bought and sold at target (+1,256,331), 19 on the break-even ask (+535,414), 7 liquidated after 48h (-1,404,508), 8 never filled.
- Open orders: about -48k together. Ancient staff -117,529 (31 bought at 62,560 on 27 Dec, 1 sold in 47 h, break-even ask 63,901, market 59,757). It liquidates at the next run (about 07:03 UTC) and will be the third loss under the new rules. The other seven about +69k; Gold ring has 16,288 of 18,000 sold at target.
- Idle: 0 hours without a pick (`noPick` empty), 8 items at every one of 333 runs. Money, average of the last 26 runs: buy offers not yet filled 5.73M, stock at cost 3.60M, sale coins waiting inside open flips 3.92M, free cash 3.75M (3.46M a day ago). The balance is 17.2M and 8 items times 2M is 16M, so about 1.2M can never be placed, and the 28 Dec test said that surplus is best left unused.
- Offers open at once: 10.0 on average in the last 26 runs, above 8 in 25 of them. More than the game allows, so still optimistic.
- Per coin, all closed trades: 2,030 gp per 1M reserved per hour (my script today; yesterday's script gave 1,944 for one day less, so compare the direction, not the digits).
- On paper about 561k a day over 12.8 days. The 90-day test gave 130k to 250k a day (60k to 80k under harsh fills).

Still not a forecast. The exact gp stays an estimate: fills are assumed, the test holds more than 8 offers nearly all the time, and the period is short.

Findings
- New rules (commits 15ffb38 and 4ed502c), all 83 closed: 79 won, 2 lost, 2 never filled; +3,452,245 of 5,223,611 forecast (66%); 2,145 gp per 1M per hour. Old rules with the same script: 112 orders, 54%, 1,934 per 1M per hour.
- Fair count (the 76 new-rule orders placed before 28 Dec 12:35 UTC: 75 closed plus Ancient staff at its market value): about +3,042,600 of 4,926,873 forecast (62%; 65% yesterday with 59 orders); 3 liquidated in 76 (3.9%; old rules 5 in 112, 4.5%; old rules without the two jump picks 3 in 110, 2.7%). So the new rules have the same share of losers as before. What changed is their size: the three cost about 75k, 89k and 118k (4% to 6% of a 2M order) against 219k and 806k for the two old jump picks. Yesterday's line "if it passes about 5% say so plainly": it has not, but it is close and three cases cannot tell 3% from 6%.
- Where the forecast is lost under the new rules (1,771,366 on 83 closed orders): part-bought 874,733 (24 orders that earned 36% of their forecast), break-even ask 401,881, liquidation 316,417, never filled 178,335. Part-buying is half the gap, for the fifth day.
- Bands, new rules, share of forecast (filled trades): return under 4%: 45 trades, 69%; 4 to 6%: 27, 71%; 6% and up: 9, 59%. Price under 1k: 24, 77%; 1k to 20k: 18, 51%; 20k to 100k: 16, 69%; 100k and up: 23, 73%. Under 50 an hour: 31, 74%; 50 to 500: 16, 58%; 500 and up: 34, 68%. Placed 0-6 / 6-12 / 12-18 / 18-24 UTC: 69%, 68%, 63%, 73%. Order as large as the hour: 37, 68%; smaller: 44, 68%. Nothing separates, same as every day before.
- The 12 stuck new-rule trades (2 liquidated, 10 on the break-even ask): in all 12 the 5-minute price did get above the ask at some point, by 0.4% to 1% in nine (Gold ring 2.6%, Granite boots 4.6%, Grimy tarromin 9.3%), but not for long enough to sell everything under the quarter-of-trades rule. That is the reason the lower ask of #41 was worth trying; it says nothing new.
- Lower ask (commit 4ed502c, since 28 Dec 15:21 UTC): 13 orders placed, 6 closed, all 6 won (+222,616 of 275,284, 81%, 6.5 h each), 7 open. NOT a result: these are the fast winners of the first 15 hours. Compare with 15ffb38 (77 closed: 65% of everything placed, 2 liquidated, 10 break-even asks, 12.1 h) once orders of 4ed502c have had 48 hours, from about 31 Dec.
- 100M test (271.7 h, 295 runs): equity 105,498,442 (+5,498,442; +651,836 in 24 hours). 17 closed since yesterday, 17 won, +732,398 of 1,054,513 (69%). 7 of its 8 open flips are the same items as the 10M test (the eighth is Mithril seeds); free cash 91.5M. Proposal for Callum stands, not done: remove the 100M step from the workflow.
- F13 (the paper buy limit counts 4 hours from placing, the game from the first buy): Elder chaos hood was bought 8 from 02:15 UTC and ordered again at 06:07, 8 minutes before the game would allow it if its limit is 8. Too small to matter; not changed.
- Data oddity: Jute fibre shows a lowest 5-minute price of 103 against a buy of 1,022. One mispriced trade; the fill model pays the bid, not the low, and stock is valued at the middle of 12 windows, so it changed nothing.
- Commits (10M, all closed orders, share of forecast of everything placed): 57975e9 (10, 37%), f7898e6 (17, 63%), d775b39 (6, 56%), 86264e0 (13, 68%), 9c540b7 (12, 58%), 36f4f60 (8, 73%), 4c711b6 (46, 46%), 15ffb38 (77, 65%), 4ed502c (6, 81%, first hours only). Three rule sets: the first seven commits, 15ffb38 (week rule, 2M), 4ed502c (also the lower ask).

Price history (saved 90-day data, scripts now kept on this branch in review-scripts/, because yesterday's scripts were lost with the scratch space and I could not reproduce yesterday's figures to the digit)
- My rebuild of the test gives other absolute numbers than the 28 Dec notes for the same rules (week rule, 2M, old ask, a quarter of the trades: 239k / 221k to 251k / 243k a day depending on how leftover coins are shared out, against 250k / 232k noted yesterday). The way the 2M limit and leftover coins are coded moves a result by 10k to 20k a day. That is the noise floor: a gain smaller than about 20k a day in one setting proves nothing.
- Lower ask (#41) checked again in the rebuild, in three codings of the 2M limit, one and two offers per item, fill counts B to D, both parts: better in 31 of 36 cells (yesterday's own count was 12 of 12). The 5 misses are in three of the six settings: four at a tenth of the trades, one at a quarter. Still the right change, a little less clean than reported.
- Gap found between the log and the test, tested, NOT changed: with a budget of 16M or less the finder gives leftover coins to the first pick that has room, so one item can get more than 2M (in the replay 56 of 1,062 orders, 2.5M on average). Those 56 earned 66% of their forecast (+2,441k of 3,718k), no worse than the rest, and capping them at 2M was better in 1 of 6 cells (two offers) and 3 of 6 (one offer). No case for a change. The paper test never does this (it gives each free slot cash/free at most).
- Part-buying, the largest gap, tested as order handling on top of today's rules (paper coding / site coding, cells better out of 6, two offers then one): buy window 4h: 2, 4 / 2, 3; 6h: 4, 5 / 5, 4; 8h: 1, 2 / 2, 3; 14h: 1, 2 / 3, 1. Cancel the rest of a buy when nothing new was bought for 2h: 1, 2 / 0, 0; 3h: 2, 2 / 2, 0; 4h: 2, 5 / 3, 3; 6h: 4, 2 / 3, 3. Cancel the rest once everything bought has sold and the price is above the bid (from hour 4): 2 of 6 in the paper coding, 6 of 6 in the site coding, cannot apply with one offer per item. Nothing wins everywhere. A 6-hour buy window is the nearest (18 of 24 cells; on 22 Dec under the old rules it was 2 of 6), with gains and losses of 5k to 30k a day, inside the noise floor above. REJECTED for now; H14: a 6h buy window. Only worth another look if a second, independent period shows the same.

Changed: nothing in index.html or paper/flip-paper.mjs. No pull request is open. No skill edit: the picking rules did not change today (the full SKILL.md matching #41 was sent on 28 Dec). Added on this branch: review-scripts/ (topup.mjs, buywin.mjs, README.md) so the history tests can be repeated. Reason for no rule change: no bug; 17 of 17 new closes won; the one coming loss is an ordinary fall after the buy like the two before it; three ideas tested on the price history, none wins under every fill count in both parts.

Tomorrow (30 Dec: two-week summary is due; it is also Wednesday, game update about 11:30 UTC)
- Ancient staff liquidation: price and loss in both tests. Fair count again with it.
- Write the "two-week summary": overall result; rules that proved themselves (8 items, 10h buy window, 24h break-even ask, 48h limit, week rule, 2M per item); the lower ask as "holds on history, not yet seen live"; unproven (fill share of a quarter, more than 8 offers, thin items); what to expect per flip. Useful figures: average filled trade about +38k on an order of about 1.57M (about 1.33M of it really spent) over about 12 h on paper; 90-day test 130k to 250k a day at a quarter of the trades, 60k to 80k harsh; about 1 order in 25 ends in a loss of 4% to 6% of what was put in.
- Its pull request (one): store the week figure with each pick so every pick can be checked from paper.json; say in the log's text that part-filled buys are the usual reason for earning less than the forecast and that about 1 flip in 25 falls after the buy and costs about 5% of what was put in. Then the skill to match.
- 4ed502c: count only, no comparison before 31 Dec.

## 2026-12-30 (day 15 review, 06:45 UTC / 07:45 Dutch time; model 2, 330.7 hours after the restart)

Workflow: healthy. Runs 392 to 420 of "Paper flip test": 26 hourly results since the day 14 review, 55 minutes apart, no failure. Cancelled: 400, 409, 415 (GitHub's own cron while the chain's run was busy; no hour lost). All runs use main 4ed502c. No script bug found.

Numbers at the 06:07 UTC run (10M test): equity 17,604,073 (+7,604,073, +76.0%); cash 5,472,944; 8 open. Closed 209: 193 won, 8 lost, 8 never filled.
- Since the day 14 review: 14 closed, 13 won, 1 lost, 0 never filled. Realised +483,685 against 893,032 predicted (54%). Equity +440,056 in 24 hours.
- Of the 14: 6 bought in full and sold at target (+376,206: Ahrim's hood +126,203, Steel ring +80,376, Ancient d'hide boots +59,816, Dragon spear +48,982, Dragon javelin +39,689, Leather +21,140), 6 part-bought (+180,160 of 388,085: Games necklace(8) 1,391 of 2,011, Camphor logs 4,042 of 7,782, White lily seed 261 of 345, Antipoison(4) 569 of 642, Elder chaos robe 1 of 8, Amulet of glory(4) 7 of 115), 1 on the break-even ask (Gold ring +52,288 of 54,000), 1 liquidated.
- The loss: Ancient staff, 31 bought at 62,560 on 27 Dec, 1 sold, liquidated 29 Dec 07:58 UTC at 59,504: -124,969 (yesterday's estimate -117,529). Third loss under the week rule and 2M limit, an ordinary fall after the buy like the other two.
- Whole test: predicted on filled trades 12,486,856, realised 7,696,056 (62%); against all 209 placed 13,036,890 (59%). Average filled trade +38,289, worst -806,000 (Leather). Average time from order to close 12.3 h.
- 117 bought in full and sold at target (+7,201,340), 56 part-bought and sold at target (+1,436,491 of 3,311,081), 20 on the break-even ask (+587,702 of 1,416,778), 8 liquidated after 48h (-1,529,477), 8 never filled.
- Open orders: about -92k together. Bloodbark helm -129,993 (11 bought at 84,625 on 29 Dec 19:03 UTC, 4 sold at target, stock valued at 64,548; its lowest 5-minute price of 18,381 is one odd window; thin item, 11 an hour). Revenant cave teleport -51,017 (3,169 bought at 631, 68 sold, market 626). The other six about +89k.
- Idle: 0 hours without a pick (`noPick` empty), 8 items at every one of 359 runs. Money, average of the last 26 runs: buy offers not yet filled 3.66M, stock at cost 3.56M, sale coins waiting inside open flips 4.89M, free cash 5.26M (3.75M a day ago). Free cash keeps growing because the balance (17.6M) is above 8 x 2M and because sale coins only come back when a flip closes.
- Offers open at once: 9.8 on average in the last 26 runs, above 8 in 23 of them (whole test 9.6, above 8 in 288 of 353 runs). More than the game allows, so still optimistic.
- Per coin, all closed trades: 1,923 gp per 1M reserved per hour (today's script; new rules 1,979, old rules 1,868).
- On paper about 552k a day over 13.8 days.

Still not a forecast. The exact gp stays an estimate: fills are assumed, the test holds more than 8 offers most of the time, and the period is short.

Findings
- New rules (15ffb38 and 4ed502c), all 97 closed: 92 won, 3 lost, 2 never filled; +3,935,930 of 6,116,643 forecast (64%). Old rules: 112 orders, 54%.
- Fair count (the 90 new-rule orders placed before the oldest open one, 29 Dec 06:07 UTC; all closed): +3,655,873 of 5,782,071 (63%; 62% yesterday), 3 liquidated in 90 (3.3%; old rules 5 in 112, 4.5%). Loss sizes 74,520, 89,464, 124,969 against 219,354 and 806,000 for the two old jump picks.
- Where the forecast is lost under the new rules (2,180,713 on 97 orders): part-bought 1,082,658 (30 orders, 38% of their forecast), liquidation 516,127, break-even ask 403,593, never filled 178,335. Part-buying is half the gap, for the sixth day.
- Bands, new rules, share of forecast (filled trades): return under 2%: 6 trades, 82%; 2 to 4%: 44, 62%; 4 to 6%: 34, 68%; 6% and up: 11, 67%. Price under 1k: 30, 77%; 1k to 20k: 20, 49%; 20k to 100k: 18, 54%; 100k and up: 27, 75%. Under 50 an hour: 36, 75%; 50 to 500: 19, 41%; 500 and up: 40, 69%. Placed 0-6 / 6-12 / 12-18 / 18-24 UTC: 70%, 54%, 64%, 73%. Order as large as the hour: 44, 69%; smaller: 51, 64%. First buy within 10 min: 35, 59%; 10 to 30: 30, 61%; 30 to 120: 23, 86%; later: 7, 52%. Weekdays 40% (Sunday, 11 trades) to 83% (Wednesday, 13). The middle bands (1k to 20k, 50 to 500 an hour) have been lowest for four days, with one liquidation each; the 90-day test found no such band (F16 closed), and 19 to 20 trades with one loser in them is not a pattern. No rule.
- Lower ask (commit 4ed502c, since 28 Dec 15:21 UTC): 26 orders placed, 18 closed, 18 won, +778,982 of 1,039,575 (75%), 9.2 h each, 0 break-even asks, 0 liquidated; 8 open at about -92k. Still NOT a result: no order of this commit is 48 hours old. Its first possible liquidations are from 30 Dec 15:21 UTC. Compare with 15ffb38 (79 closed: 62% of everything placed, 3 liquidated, 11 break-even asks, 13.1 h) from 31 Dec.
- Wednesday update: the 8 orders that were open across the 23 Dec update lost 460,864 together, but that is Leather alone (-806,000); the other 7 made +345,136. One case. Today is Wednesday again (update about 11:30 UTC): 8 orders open across it.
- Repeat items under the new rules: Dragon javelin 6 times (+213,523 of 394,821), Magic shortbow scroll 4, Revenant cave teleport 4, Elder chaos robe 3 (+2,898 of 261,352, one liquidated), Elder chaos hood 3 (+218,648 of 218,648). 68 different items in 97 orders. Nothing to act on.
- 100M test (295.7 h, 321 runs): equity 105,963,580 (+5,963,580; +465,138 in 24 hours). 14 closed since yesterday, 13 won, 1 lost (the same Ancient staff), +465,973 of 856,030 (54%). All 8 open flips are the same items as the 10M test; free cash 92.8M. It has shown what it could (above about 2M per item extra coins do nothing). Proposal for Callum stands, not done: remove the 100M step from the workflow.
- Commits (10M, all closed orders, share of forecast of everything placed): 57975e9 (10, 37%), f7898e6 (17, 63%), d775b39 (6, 56%), 86264e0 (13, 68%), 9c540b7 (12, 58%), 36f4f60 (8, 73%), 4c711b6 (46, 46%), 15ffb38 (79, 62%), 4ed502c (18, 75%, no order 48 h old yet).

Price history (saved 90-day data; new script review-scripts/perflip.mjs)
- No new rule idea today; the data was used for the summary: what ONE order earns under today's rules (week rule, 2M, sell x 0.994, paper coding of the 2M limit). First 60 days / last 30.
- Two offers per item (as the paper test): a quarter of the trades 263k / 259k a day, +22k per order placed, 83% / 81% won, 5% lost, 12% / 14% never bought, average loser -96k / -80k; a tenth 135k / 156k, +14k / +16k per order, 6% / 7% lost; harsh 76k / 71k, about +7k per order, 34% / 39% never bought.
- One offer per item (as the game allows with 8 items): a quarter 207k / 216k a day, +19k / +20k per order; a tenth 93k / 62k, +11k / +7k; harsh 45k / 47k, about +5k. Lost 5% to 10% of orders, average loser 67k to 127k (6% to 10% of the coins spent).
- These absolute numbers differ again from the 28 and 29 Dec notes for the same rules (noise floor about 20k a day, see 29 Dec). The tenth, one offer, last part (62k) is the weakest cell seen so far.

## 2026-12-30: two-week summary (16 to 30 December 2026)

Result
- Fake 10M, hourly since 16 Dec 11:26 UTC, 359 runs, no hour without 8 items: balance 17,604,073, +7,604,073 on paper, about 552k a day. First week (to 23 Dec 06:09 UTC) +3,336,458, second week +4,267,615.
- 209 orders closed: 193 won, 8 lost, 8 never filled. 62% of the full-fill forecast on filled orders. Average filled order +38,289 on about 1.3M spent (order about 1.56M), 12.3 hours. Largest fall of the balance from a peak: 340,604 (17 Dec).
- This is the generous end. The same rules on 90 days of older prices: 210k to 260k a day at the same fill count, 60k to 160k at a tenth, 45k to 76k harsh. The paper test is about twice its own history test because it holds 9.6 offers where the game allows 8, uses 5-minute data, and two weeks is short. The 100M test added nothing above 2M per item.

Rules that proved themselves (in both parts of the price history under every fill count, and not contradicted live)
- 8 items at once (1 item loses, 4 and 6 earn clearly less).
- Buy offer up 10 hours, give up after 6 with nothing bought; sell what is bought straight away; break-even ask 24 hours after the first buy; sell out after 48 hours. No stop-loss.
- Bid 0.3% more and ask lower than the tick price (16 Dec).
- Not 10% or more above the price of a week ago (23 Dec). Live: the two largest losses (219k, 806k) were such picks; none since.
- At most 2M per item (23 Dec). Live: the three losses since were 75k to 125k.
- What these two did and did not do: losers are as frequent as before (3 in 90 against 5 in 112), but 4% to 6% of the order instead of up to 28%. Share of forecast earned 64% against 54%; gp per coin-hour about the same (1,979 against 1,868).

Holds on history, not yet seen live
- Ask another 0.3% lower (28 Dec, #41): 31 of 36 cells on history, about 10k to 30k a day. Live 18 of 18 won, but no order is 48 hours old.

Still unproven
- The fill share (a quarter of each 5-minute window). It is an assumption; only real trades can check it, and it decides whether the truth is nearer 250k or 60k a day.
- More than 8 offers at once in the paper test (about a seventh of the profit in the history test).
- Thin items (under 50 an hour): good on paper and on history under cautious fills, but exactly where the fill assumption is weakest.
- H14, a 6-hour buy window: 18 of 24 cells, inside the noise. Needs a second, independent period.
- Wednesday updates: one bad case (Leather, 23 Dec), nothing more.
- Free-to-play (3 items): about break-even or a loss on history; not tested live.

Tested and rejected (do not try again without new data): steadier margin (22 of 24 bars), minimum price or volume, skipping thin items, skipping parts of the day, stop-losses at 5% and 10%, earlier or later break-even ask, 72 hours, bidding more (0.1% to 1%), more than 2M per item, ranking by profit per hour or by return, never two pieces of one set, cancelling stalled buys, capping the top-up at 2M.

What to expect per flip, honestly
- One order of about 1M to 2M: on average roughly +5k (harsh fills) to +25k (a quarter of the trades); the paper test shows +38k. That is 0.5% to 2% of the coins in the order, in about 12 to 20 hours.
- Most orders win a little: 53% to 83% end with a plus, 12% to 38% never buy anything, about 1 in 20 (5% to 10% on history, 4% live) ends in a loss of 50k to 130k, more than a winning order makes.
- About 40% of the full-fill figure with 8 items is the fair headline (history, one offer per item, a quarter: 44% to 45%); 16% to 25% when offers fill slowly. FLIP_REAL stays as it is.
- On 10M that is somewhere between about 50k and 250k a day if every one of the 8 slots is kept working around the clock, which a person does not do. No profit is promised; the exact gp stays an estimate.

Changed today: pull request #42 (branch flip-two-week-summary, commit 7aa80d7), NOT merged, waits for Callum. No picking rule changes (same picks before and after on mocked prices; node --check passed on the inline script and on paper/flip-paper.mjs). It adds: the advice text now says part-filled buys are the usual reason for earning less and that about 1 order in 20 loses 5% to 10% of its coins; the Paper test panel says its figure is a best case next to the 90-day numbers; every pick keeps its week figure (`wk` in flipFind, and in paper.json positions and history) so the 10% rule can be checked per trade; the notes in the code. Paper trades only carry `wk` after he merges; the new main commit will show in their `commit` field.
Skill: a full SKILL.md with the summary figures (rules unchanged) was sent as a file; no propose_skills tool in this session.
The scheduled task and the paper test keep running, as Callum said on 22 Dec.

Tomorrow
- Is #42 merged? If so, check that new positions carry `wk` and that none is 0.1 or more.
- First 48-hour-old orders of 4ed502c: compare share of forecast, break-even asks and liquidations with the 79 orders of 15ffb38 (62%, 11, 3).
- Bloodbark helm (liquidates 31 Dec 19:03 UTC) and Revenant cave teleport (break-even ask from about 30 Dec 13:35 UTC); what the Wednesday update did to the 8 open orders.
- Pull request #42 was merged by Callum on 30 Dec (2026-12-30T09:00:23Z). Main is now 27c02b3; the change commit is 7aa80d7 (texts and the `wk` figure, no picking rule change). Paper trades placed from the next hourly run on carry commit 27c02b3 and a `wk` value.

## 2026-12-31 (day 16 review, 06:45 UTC / 07:45 Dutch time; model 2, 354.7 hours after the restart)

Workflow: healthy. Runs 421 to 449 of "Paper flip test": 26 hourly results since the day 15 review, 55 minutes apart, no failure. Cancelled: 425, 434, 442 (GitHub's own cron while the chain's run was busy; no hour lost). Runs 421 to 423 used main 4ed502c; from run 424 (30 Dec 09:48 UTC) main 27c02b3 (pull request #42: texts and the `wk` figure, no picking rule change). No script bug found. No pull request is open.

Numbers at the 06:07 UTC run (10M test): equity 18,375,830 (+8,375,830, +83.8%); cash 4,233,459; 8 open. Closed 223: 207 won, 8 lost, 8 never filled.
- Since the day 15 review: 14 closed, 14 won, 0 lost, 0 never filled. Realised +668,243 against 816,431 predicted (82%). Equity +771,757 in 24 hours (the rest is open orders going from about -92k to about +12k).
- Of the 14: 8 bought in full and sold at target (+411,201: Dragon spear +72,696, Tai bwo wannai teleport +66,132, Draynor manor teleport +62,985, Bloodbark helm +53,834, Elder chaos hood +46,632, Dragonstone dragon bolts (e) +42,768, Nardah teleport +35,211, Dragon javelin +30,943), 2 part-bought (+97,317 of 112,679: Tuna potato 908 of 1,109, Trouver parchment 11 of 12), 4 on the break-even ask (+159,725 of 292,551: Elder chaos hood +61,646, Leather +61,287, Black d'hide shield +28,890, Revenant cave teleport +7,902).
- Yesterday's two worries both ended with a plus: Bloodbark helm (valued at -130k yesterday on a stock price of 64,548) sold all 11 at its target of 91,345, +53,834; Revenant cave teleport sold out on the break-even ask, +7,902. So the -130k was a valuation of a thin item (11 an hour), not a loss. Worth remembering when an open order looks bad.
- Whole test: predicted on filled trades 13,303,287, realised 8,364,299 (63%); against all 223 placed 13,853,321 (60%). Average filled trade +38,904, worst -806,000 (Leather). Average time from order to close 12.5 h.
- 125 bought in full and sold at target (+7,612,541), 58 part-bought and sold at target (+1,533,808 of 3,423,760), 24 on the break-even ask (+747,427 of 1,709,329), 8 liquidated after 48h (-1,529,477), 8 never filled.
- Open orders: about +12k together. Worst: Tzhaar-ket-om -40,978 (15 bought at 132,178, 4 sold, market 130,000), Dragon dagger(p++) -31,850 (70 bought at 16,968, none sold, market 16,850). Both are less than 6 hours old.
- Idle: 0 hours without a pick (`noPick` empty), 8 items at every one of 385 runs. Money, average of the last 26 runs: buy offers not yet filled 3.78M, stock at cost 4.55M, sale coins waiting inside open flips 4.22M, free cash 5.62M (5.26M a day ago). So of 18.4M about 8.3M is really working (in buy offers or stock) at any time.
- Offers open at once: 10.0 on average in the last 26 runs, above 8 in all 26. More than the game allows, so still optimistic.
- Per coin, all closed trades: 1,936 gp per 1M reserved per hour (new rules 1,995, old rules 1,868).
- On paper about 567k a day over 14.8 days. The 90-day test gave 45k to 260k a day for the same rules.

Still not a forecast. The exact gp stays an estimate: fills are assumed, the test holds more than 8 offers all the time, and the period is short.

Findings
- `wk` check (asked for yesterday): all 13 orders placed under 27c02b3 (5 closed, 8 open) carry `wk`; values -0.074 to +0.063, none 0.1 or more. The week rule does what it says.
- Lower ask, first full comparison (every order of commit 4ed502c is now closed; placed 28 Dec 15:21 to 30 Dec 08:52 UTC):
  - 4ed502c: 27 orders, 27 won, +1,244,294 of 1,648,768 forecast (75%), +46,085 per order, 2,357 gp per 1M per hour, 12.9 h each. 15 full, 8 part-bought (48% of their forecast), 4 on the break-even ask, 0 liquidated, 0 never filled.
  - 15ffb38 (same rules without the lower ask, 23 to 28 Dec): 79 orders, 74 won, +3,156,948 of 5,077,068 (62%), +39,961 per order, 1,819 gp per 1M per hour, 13.1 h. 40 full, 23 part-bought (37%), 11 on the break-even ask, 3 liquidated, 2 never filled.
  - Honest reading: better on every line, but NOT proof. (a) The share on the break-even ask is the same: 4 in 27 (15%) against 11 in 79 (14%). The lower ask was meant to cut exactly that, and live it has not. (b) 0 liquidations in 27: at the earlier rate of 1 in 26 there is about a 35% chance of seeing none in 27 orders by luck. (c) The forecast itself is lower with a lower ask, so "75% of forecast" flatters; gp per order (+46k against +40k) is the fairer line and a 6k gap on 27 orders is within what one liquidation (about -100k) would erase. (d) Other days: 28 to 30 Dec against 23 to 28 Dec, holiday week. The change stays because the 90-day test supports it (31 of 36 cells), not because of these 27 orders. Verdict moved from "not yet seen live" to "not contradicted live".
  - With 27c02b3 added (same picking and ask rules): 32 closed, 32 won, +1,447,225 of 1,856,006 (78%); 8 open at about +12k. The 5 of 27c02b3 are the fast ones only.
- New rules (15ffb38, 4ed502c, 27c02b3), all 111 closed: 106 won, 3 lost, 2 never filled; +4,604,173 of 6,933,074 forecast (66%). Old rules: 112 orders, 54%.
- Fair count (the 110 new-rule orders placed before the oldest open one, 30 Dec 17:11 UTC; all closed): +4,557,541 of 6,886,442 (66%; 63% yesterday), 3 liquidated in 110 (2.7%; old rules 5 in 112, 4.5%). No new loss for 2 days; the last was Ancient staff (placed 27 Dec).
- Where the forecast is lost under the new rules (2,328,901 on 111 orders): part-bought 1,098,020 (32 orders, 41% of their forecast), break-even ask 536,419, liquidation 516,127, never filled 178,335. Part-buying is still the largest piece, seventh day.
- Bands, new rules, share of forecast (filled trades): return under 2%: 7 trades, 84%; 2 to 4%: 50, 64%; 4 to 6%: 41, 70%; 6% and up: 11, 67%. Price under 1k: 33, 75%; 1k to 20k: 26, 57%; 20k to 100k: 21, 60%; 100k and up: 29, 75%. Under 50 an hour: 41, 77%; 50 to 500: 23, 48%; 500 and up: 45, 69%. Placed 0-6 / 6-12 / 12-18 / 18-24 UTC: 71%, 60%, 66%, 74%. Order as large as the hour: 54, 73%, 0 liquidated; smaller: 55, 64%, 3 liquidated. First buy within 10 min: 46, 64%; 10 to 30: 31, 62%; 30 to 120: 25, 87%; later: 7, 52%. Weekdays 40% (Sunday, 11) to 89% (Wednesday, 22). The 50-to-500-an-hour band is lowest for the fifth day (48%, 23 trades, one liquidation); the 90-day test found no such band (F16 closed). Still no rule.
- Wednesday update 30 Dec (about 11:30 UTC): the 8 orders open across it all closed with a plus, +403,666 of 527,609 (77%). Two updates seen now: 23 Dec (Leather -806,000, the other 7 +345,136) and 30 Dec (8 of 8 won). The Leather loss was a jump pick the week rule now blocks. No case for a Wednesday rule.
- Repeat items under the new rules: Dragon javelin 7 times (+244,466 of 425,764), Revenant cave teleport 5, Elder chaos hood 5 (+326,926 of 346,864), Magic shortbow scroll 4, Elder chaos robe 3 (+2,898 of 261,352, one liquidated). 74 different items in 111 orders. Nothing to act on.
- 100M test (319.7 h, 347 runs): equity 106,744,768 (+6,744,768; +781,188 in 24 hours). 15 closed since yesterday, 15 won, +720,702 of 922,695 (78%). 7 of its 8 open flips are the same items as the 10M test (the eighth is Boots of Brimstone, just placed); free cash 92.4M. Proposal for Callum stands, not done: remove the 100M step from the workflow.
- Commits (10M, all closed orders, share of forecast of everything placed): 57975e9 (10, 37%), f7898e6 (17, 63%), d775b39 (6, 56%), 86264e0 (13, 68%), 9c540b7 (12, 58%), 36f4f60 (8, 73%), 4c711b6 (46, 46%), 15ffb38 (79, 62%), 4ed502c (27, 75%, complete), 27c02b3 (5, 98%, first hours only; same rules as 4ed502c).

Price history: not used today. No new idea came out of the trades that has not been tested already (bands: F16; part-buying: H14 and the 29 Dec tests; idle cash: 28 Dec). H14 (6-hour buy window) still waits for a second, independent period; collecting one needs Callum's OK.

Changed: nothing in index.html or paper/flip-paper.mjs. No pull request is open. No skill edit (picking rules unchanged; the full SKILL.md was sent on 30 Dec). Reason: no bug, 14 of 14 closes won, and the one planned comparison (lower ask) gives no reason to change anything in either direction.

Tomorrow
- 27c02b3 orders reach 48 hours from 1 Jan 09:48 UTC: add them to the lower-ask count (4ed502c + 27c02b3 against 15ffb38). Watch the break-even-ask share (now 15% against 14%): if it stays equal over about 60 orders, say plainly that the lower ask did not do live what it was meant to.
- Tzhaar-ket-om and Dragon dagger(p++): where they end.
- New Year's Eve and 1 January: unusual player numbers; note whether fills or part-buys look different, without acting on one day.

## 2027-01-01 (day 17 review, 09:50 UTC / 10:50 Dutch time; model 2, 382.3 hours after the restart)

Workflow: healthy. 30 hourly results since the day 16 review (run 450 to the one of 09:46 UTC), 55 minutes apart, no failure. Cancelled: 451, 461, 469, 475 (GitHub's own cron while the chain's run was busy; no hour lost). All on main 27c02b3. No script bug.

Numbers at the 09:46 UTC run (10M test): equity 19,012,758 (+9,012,758, +90.1%); cash 5,492,358; 8 open. Closed 239: 223 won, 8 lost, 8 never filled.
- Since day 16 (27.6 hours): 16 closed, 16 won. Realised +671,956 of 840,545 (80%). Equity +636,928. 8 full at target, 7 part-bought (60% of their forecast; Magic shortbow scroll only 4 of 48), 1 break-even ask (Obsidian helmet +20,370).
- Whole test: predicted on filled 14,143,832, realised 9,036,255 (64%); against all placed 14,693,866 (61%). Average filled trade +39,118, worst -806,000 (Leather). 133 full at target, 65 part-bought at target (46%), 25 break-even asks, 8 liquidated, 8 never filled. 12.0 h per order.
- Open: about -24k together. Worst Blue Moon spear -92,281 (7 at 265,814, market 257,786, just filled). Pineapple pizza is on the break-even ask and liquidates from 1 Jan 18:06 UTC (small: 84 pieces left).
- Idle: no hour without a pick, 8 items at all 415 runs. Money, average of 30 runs: buy offers 4.63M, stock 2.91M, waiting inside open flips 6.28M (counted from today with the unused part of finished buys, so not comparable with earlier days), free cash 5.03M. Offers open 9.4 on average, above 8 in 20 of 30.
- On paper about 566k a day over 15.9 days. Not a forecast: fills are assumed and the history test gives 45k to 260k a day.

Findings
- Lower ask, fair count (orders placed before the oldest open one, 30 Dec 18:06 UTC): 32 orders, 32 won, +45,154 each, 4 break-even asks (12.5%), 0 liquidated; 15ffb38: 79 orders, +39,961 each, 11 (13.9%), 3 liquidated. Difference +5k per order, 90% resampling range -5k to +16k: not proven live. All closed: 48 of 48 won. About 60 fair orders needed before judging the break-even share.
- `wk`: 21 closed orders of 27c02b3, none at 0.1 or more.
- New rules, all 127 closed: 122 won, 3 lost, 68% of forecast; fair count 111 orders, 66%, 3 liquidated (2.7%). Gap: part-bought 1,257,294 (39 orders), break-even ask 545,734, liquidation 516,127, never filled 178,335.
- Bands: 50 to 500 an hour still lowest (29 trades, 52%), others 59% to 85%. The 90-day test found no such band (F16). No rule.
- New Year: orders placed 31 Dec 13, all won, 81%, 6 part-bought. Nothing unusual to act on.
- 100M test: equity 107,422,757 (+7,422,757); 7 of its 8 open flips are the same items as the 10M test. Proposal to remove its step stands, not done.

Callum wrote during this review: the log expects only 10k profit for 10M on 2 items, and it must be much higher.
- Cause found: FLIP_REAL[2] = 0.1 was never measured again after the 2M limit and the lower ask. A run without the 2M limit gives 10% / 21% for 2 items; today's rules give 41% / 40% (quarter, one offer per item), 19% / 17% at a tenth, 3% / 3% harsh. Shares for 1, 3, 4 and 5 items were too low as well. Scripts real.mjs, few.mjs.
- The second cause is real: 2 items use 4M of the 10M. gp per day 73k / 62k with 2 items, 127k / 128k with 4, 229k / 239k with 8. More coins per item is not the answer: 2 items at 3M 37k / 49k, at 5M -11k / 93k (one offer, quarter), worse again at a tenth and harsh.

Changed: pull request #43 (branch flip-expected-few-items, commit 3c04ebc), NOT merged, waits for Callum. FLIP_REAL to 0.30 (1 item), 0.35 (2 to 5), 0.40 (6 to 8, unchanged); result text now names 5% to 25% for slow fills and says to choose 8 items when coins stay unused. Forecast and text only: picks, prices and amounts are the same, so the paper test is not affected. No change to paper/flip-paper.mjs.

Tomorrow
- Is #43 merged? Blue Moon spear and Pineapple pizza: how they end.
- Lower ask fair count again.
- Pull request #43 was merged on 1 Jan (2027-01-01T09:53:57Z). Main is now ded1b52; the change commit is 3c04ebc (forecast and texts only). Paper trades placed from the next hourly run on carry the new main commit but the same picking rules: count them with 4ed502c and 27c02b3.

## 2027-01-02 (day 18 review, 06:45 UTC / 07:45 Dutch time; model 2, 403.3 hours after the restart)

Workflow: healthy. 22 hourly results since the day 17 review (runs 484 to 507; 508 running), 55 minutes apart, no failure. Cancelled: 486, 496, 503 (GitHub's own cron while the chain's run was busy; no hour lost). All on main ded1b52 (pull request #43, merged 1 Jan: forecast and texts only, same picking rules). No script bug. No pull request is open.

Numbers at the 06:02 UTC run (10M test): equity 19,354,069 (+9,354,069, +93.5%); cash 6,070,687; 8 open. Closed 250: 232 won, 9 lost, 9 never filled.
- Since day 17 (20.3 hours): 11 closed, 9 won, 1 lost, 1 never filled. Realised +431,991 of 722,740 predicted (60%; 65% of the filled ones). Equity +341,311 (open orders went from about -24k to about -115k).
- Of the 11: 5 full at target (+295,725: Blue Moon spear +69,860, Elder chaos robe +62,304, Antler guard +57,540, Tarromin +55,666, Burning amulet(5) +50,355), 4 part-bought (+139,098 of 300,781, 46%: Super combat potion(2) 262 of 358, Vampyre dust 615 of 1,029, Zamorak chaps 5 of 8, Nardah teleport 25 of 216), 1 liquidated after 48h (Pineapple pizza -2,832: only 115 of 1,774 bought, so small), 1 never filled (Burning amulet(5), placed 1 Jan 04:14 UTC; the same item placed again at 16:13 filled in full).
- Yesterday's two: Blue Moon spear (valued -92k) sold all 7 at target, +69,860; Pineapple pizza -2,832. Again a thin item's valuation was not a loss.
- Whole test: predicted on filled 14,804,202, realised 9,468,246 (64%); against all placed 15,416,606 (61%). Average filled trade +39,287, worst -806,000 (Leather). 138 full at target, 69 part-bought at target (46% of their forecast), 25 break-even asks (44%), 9 liquidated (-1,532,309), 9 never filled. 12.7 h per order.
- Open: about -115k together. Summer pie -59k (1,836 bought at 1,004, 991 sold at target, 845 left, market 904: 10% down since the buy; break-even ask from about 08:00 UTC today, liquidates 3 Jan 07:55 UTC), Cannon stand -37k (8 at 194,812, none sold, market 194,046), Super combat potion(2) -30k (just placed), Red topaz about -1k (on the break-even ask, 512 left, liquidates 2 Jan 15:20 UTC).
- Idle: no hour without a pick, 8 items at all 437 runs. Money, average of 22 runs: buy offers 4.14M, stock 4.75M, waiting inside open flips 4.76M, free cash 5.79M. Offers open 9.2 on average, above 8 in 17 of 22. Still more than the game allows.
- On paper about 557k a day over 16.8 days. Not a forecast: fills are assumed and the history test gives 45k to 260k a day.

Findings
- Lower ask, fair count (orders placed before the oldest open one, 31 Dec 15:20 UTC): 44 orders, 43 won, +44,329 each, 5 break-even asks (11.4%), 1 liquidated (-2,832). 15ffb38: 79 orders, +39,961 each, 11 (13.9%), 3 liquidated. Difference still about +4k per order and inside the noise; break-even share 11% against 14% is 1 order's worth. Not proven live, not contradicted. All 59 closed: 57 won, 1 lost, 1 never filled, 75% of forecast.
- First liquidation under the lower ask (Pineapple pizza). 1 in 44 fair orders (2.3%) against 3 in 79 (3.8%): the same rate within noise. So the earlier "0 liquidations" was luck, as said on 31 Dec.
- `wk`: all 32 closed orders that carry it are under 0.1 (highest 0.085). Nardah teleport was picked at -18.5% on the week (part-bought 25 of 216, +12,725). Falling items were tested on 24 Dec (H11) and gave no rule; by `wk` band live: down 3% or more 13 trades 76%, flat 9 trades 69%, up 3% or more 9 trades 86%. Too few to say anything.
- New rules, all 138 closed: 131 won, 4 lost, 3 never filled, 67% of forecast (69% of filled); fair count 123 orders, 67%, 4 liquidated (3.3%). Gap to forecast: part-bought 1,418,977 (43 orders, 45%), break-even ask 545,734, liquidation 582,823, never filled 240,705. Part-buying is still the largest piece.
- Bands (new rules, filled): 50 to 500 an hour still lowest (30 trades, 50%); under 50: 49, 79%; 500 and up: 56, 70%. Price: 73% / 61% / 59% / 79%. Return: 85% / 69% / 68% / 70%. Time of day 67% to 72%. The 90-day test found no volume band (F16). No rule.
- 100M test: equity 107,763,581 (+7,763,581); 11 closed since yesterday, 9 won, +409,904 of 710,122. 7 of its 8 open flips are the same items as the 10M test. Proposal to remove its step stands, not done.
- Commits (share of forecast of everything placed): 15ffb38 (79, 62%), 4ed502c (27, 75%), 27c02b3 (27, 76%), ded1b52 (5, 64%, first hours only). The last three have the same picking and ask rules.

Price history: not used today. Nothing in these 11 trades raises an idea that is not already tested (falling items H11, bands F16, part-buying H14 and 29 Dec). H14 (6-hour buy window) still waits for a second, independent period; collecting one needs Callum's OK.

Changed: nothing in index.html or paper/flip-paper.mjs. No pull request is open. No skill edit (picking rules unchanged). Reason: no bug, and 11 trades with one -2,832 loss give no pattern.

Tomorrow
- Summer pie (liquidates 3 Jan 07:55 UTC) and Red topaz (2 Jan 15:20 UTC): how they end. Cannon stand.
- Lower ask fair count again; about 60 fair orders needed before judging the break-even share (44 now).
