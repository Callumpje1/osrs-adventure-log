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
