Scripts from the daily flip reviews that replay ideas on the saved 90-day price data. Kept here so a later review can repeat a number.
They need test.mjs and data/candidates.json.gz from the branch flip-history-test (paper/history) in the same folder:
  git show origin/flip-history-test:paper/history/test.mjs > test.mjs
  git show origin/flip-history-test:paper/history/data/candidates.json.gz > candidates.json.gz
  node topup.mjs    (29 Dec 2026: the 2M limit in three forms, old ask against the 0.6% lower ask)
  node buywin.mjs   (29 Dec 2026: shorter buy windows and stalled-buy rules)
"today" in these scripts = week rule + sell x 0.994 (main 4ed502c). mode "paper" = what flip-paper.mjs does (never more than cash/free or 2M per item),
"site" = what index.html does for a budget of 16M or less (leftover coins go to the first pick with room, above 2M too), "cap" = leftover coins but never above 2M.
  node perflip.mjs  (30 Dec 2026: what one order earns under today's rules, by fill count, part of the period and one or two offers per item)
  node few.mjs      (1 Jan 2027: 1 to 8 items with 2M, 3M, 5M and 10M per item, all fill counts)
  node real.mjs     (1 Jan 2027: share of the full-fill figure by number of items and budget, the source of FLIP_REAL)
topup.mjs takes `most` in a rule (coins per item, default 2M) since 1 Jan 2027; its other results are unchanged.
