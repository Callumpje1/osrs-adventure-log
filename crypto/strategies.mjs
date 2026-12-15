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

export const MAIN = "sma50_band2";
export const STRATS = {
  hold: () => 1,
  sma20_band2: band(20, .02),
  sma50_band2: band(50, .02),
  sma100_band2: band(100, .02),
  ema10_30: (C, i) => ema(C, i, 10) > ema(C, i, 30) ? 1 : 0,
  momentum30: (C, i, pos) => i < 30 ? pos : C[i].c > C[i - 30].c ? 1 : 0,
  breakout20_10: don(20, 10),
};
/* costs of one switch on Kraken Pro at the smallest volume tier: taker fee plus crossing the spread (assumption, check it) */
export const FEE = 0.004;
