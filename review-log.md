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
