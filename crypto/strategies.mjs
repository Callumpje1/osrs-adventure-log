/* Low-effort BTC/EUR rules: each one answers a single question once a day, after the daily candle closes:
   "should the money be in bitcoin (1) or in euros (0)?"
   C = daily candles [{t,o,h,l,c}], i = index of the last closed candle, pos = current position (1 or 0).
   MAIN is the rule the fake 1000 euro account follows. The others run beside it as shadow accounts, so a week of
   testing compares several ideas at once. Change rules here only with evidence (see crypto/README.md). */
const sma = (C, i, n) => { if (i < n - 1) return null; let s = 0; for (let j = i - n + 1; j <= i; j++) s += C[j].c; return s / n; };
const ema = (C, i, n) => { const a = 2 / (n + 1); let e = C[0].c; for (let j = 1; j <= i; j++) e = a * C[j].c + (1 - a) * e; return e; };
/* price above its average by a margin = in, below by a margin = out, in between = stay as you are (stops flip-flopping) */
const band = (n, b) => (C, i, pos) => { const m = sma(C, i, n); if (m === null) return pos; return C[i].c > m * (1 + b) ? 1 : C[i].c < m * (1 - b) ? 0 : pos; };
const don = (a, b) => (C, i, pos) => { if (i < a) return pos; let hi = 0, lo = Infinity;
  for (let j = i - a; j < i; j++) hi = Math.max(hi, C[j].h); for (let j = i - b; j < i; j++) lo = Math.min(lo, C[j].l);
  return C[i].c > hi ? 1 : C[i].c < lo ? 0 : pos; };

/* Majority vote of the 20-, 50- and 100-day band rules: in when at least two say in, out when at least two say out, else stay.
   Added 17 Dec 2026 (review day 2) as a shadow account only. Why: the trend-following research uses a blend of short, medium and
   long look-backs rather than one length (Hurst, Ooi and Pedersen 2017; Babu and others 2020), and the best single setting in a
   backtest tends to fail afterwards (Hudson and Urquhart 2019: the best in-sample bitcoin rules lost money in the next six months).
   A vote does not depend on picking one length. Not yet backtested on real prices: read its rows in crypto.json before trusting it. */
const vote = (ns, b) => (C, i, pos) => { let up = 0, down = 0;
  for (const n of ns) { const m = sma(C, i, n); if (m === null) continue; if (C[i].c > m * (1 + b)) up++; else if (C[i].c < m * (1 - b)) down++; }
  return up >= 2 ? 1 : down >= 2 ? 0 : pos; };

export const MAIN = "sma50_band2";
export const STRATS = {
  hold: () => 1,
  sma20_band2: band(20, .02),
  sma50_band2: band(50, .02),
  sma100_band2: band(100, .02),
  ema10_30: (C, i) => ema(C, i, 10) > ema(C, i, 30) ? 1 : 0,
  momentum30: (C, i, pos) => i < 30 ? pos : C[i].c > C[i - 30].c ? 1 : 0,
  breakout20_10: don(20, 10),
  vote20_50_100: vote([20, 50, 100], .02),
};
/* Assumed cost of one switch (fee plus spread). Checked 16 Dec 2026 against the exchanges' own fee pages:
   Bitvavo lowest tier 0.15% maker / 0.25% taker; Kraken Pro lowest tier 0.40% maker / 0.80% taker (since 9 July 2026);
   the BTC/EUR spread on Kraken was 0.0002% at both checks. So 0.4% is too low for a market order on Kraken Pro, about right
   for a limit order there, and cautious for Bitvavo. Kept at 0.4%; paper.mjs also reports the backtest at 0.25%, 0.8% and 1.5%. */
export const FEE = 0.004;
