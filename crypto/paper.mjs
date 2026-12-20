/* Crypto paper test: a fake 1000 euro that starts in bitcoin, checked once a day. No real money, no orders, no account.
   Usage: node crypto/paper.mjs <path to crypto.json>
   Prices: Kraken public API, BTC/EUR. A sale is booked at the live bid and a purchase at the live ask, minus the fee,
   so every euro value here is what you could really have sold for. */
import fs from "node:fs";
import { STRATS, MAIN, FEE } from "./strategies.mjs";
const statePath = process.argv[2], START = 1000, PAIR = "XBTEUR";
const J = async u => { const r = await fetch("https://api.kraken.com/0/public/" + u, { headers: { "User-Agent": "osrs-adventure-log crypto paper test" } });
  const j = await r.json(); if (!r.ok || (j.error && j.error.length)) throw new Error("kraken " + r.status + " " + JSON.stringify(j.error)); return j.result; };
const oh = await J("OHLC?pair=" + PAIR + "&interval=1440"), key = Object.keys(oh).find(k => k !== "last");
const C = oh[key].slice(0, -1).map(c => ({ t: c[0], o: +c[1], h: +c[2], l: +c[3], c: +c[4] }));   /* closed candles only */
const tk = Object.values(await J("Ticker?pair=" + PAIR))[0], bid = +tk.b[0], ask = +tk.a[0];
const i = C.length - 1, day = new Date(C[i].t * 1000).toISOString().slice(0, 10), nowIso = new Date().toISOString().slice(0, 16) + "Z";

const S = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, "utf8")) : { start: START, startedAt: nowIso, startBid: bid, accounts: {}, days: [] };
for (const name of Object.keys(STRATS)) if (!S.accounts[name]) S.accounts[name] = { pos: 1, btc: START / bid, eur: 0, trades: [], lastCandle: "", since: nowIso };   /* a rule added later starts its 1000 euro on that day: compare it from `since` */
const value = a => a.eur + a.btc * bid;
for (const [name, f] of Object.entries(STRATS)) { const a = S.accounts[name]; if (a.lastCandle === day) continue; a.lastCandle = day;
  const want = f(C, i, a.pos); if (want === a.pos) continue;
  if (want === 0) { a.eur = a.btc * bid * (1 - FEE); a.trades.push({ at: nowIso, candle: day, side: "sell", price: bid, eur: +a.eur.toFixed(2) }); a.btc = 0; }
  else { a.btc = a.eur * (1 - FEE) / ask; a.trades.push({ at: nowIso, candle: day, side: "buy", price: ask, eur: +a.eur.toFixed(2) }); a.eur = 0; }
  a.pos = want; }

/* the same rules over the candle history Kraken gives (about two years), with the same costs */
/* Since the review of 17 Dec 2026 it also counts whipsaws, the known weak spot of trend rules: `stints` = completed periods in BTC
   (a buy followed by a sell; the first one starts at the window start), `losingStints` = how many of those ended with fewer euros
   than they began with (after costs), `worstStintPct` = the worst of them, `daysInBtcPct` = share of days held in BTC. */
function backtest(f, from, fee = FEE) { let pos = 1, btc = START / C[from].c, eur = 0, tr = 0, peak = START, dd = 0, v = START;
  let entry = START, stints = 0, losing = 0, worst = 0, inDays = 0;
  for (let k = from; k <= i; k++) { const want = f(C, k, pos);
    if (want !== pos) { if (want === 0) { eur = btc * C[k].c * (1 - fee); btc = 0; stints++; if (eur < entry) losing++; worst = Math.min(worst, eur / entry - 1); }
      else { entry = eur; btc = eur * (1 - fee) / C[k].c; eur = 0; } pos = want; tr++; }
    if (pos) inDays++;
    v = eur + btc * C[k].c; peak = Math.max(peak, v); dd = Math.max(dd, 1 - v / peak); }
  return { end: Math.round(v), trades: tr, maxDrawdownPct: Math.round(dd * 100), stints, losingStints: losing, worstStintPct: +(worst * 100).toFixed(1), daysInBtcPct: Math.round(inDays / (i - from + 1) * 100) }; }
const prevFng = S.backtest && S.backtest.fngCheck;   /* kept if today's fear and greed fetch fails, see below */
S.backtest = { asOf: day, candles: C.length, note: "1000 euro starting in BTC; windows end today", rows: {} };
for (const [name, f] of Object.entries(STRATS)) S.backtest.rows[name] = { last520d: backtest(f, Math.max(200, i - 520)), last365d: backtest(f, i - 365), last180d: backtest(f, i - 180), last90d: backtest(f, i - 90) };
/* the same backtest at other costs per switch (review of 16 Dec 2026): Bitvavo taker 0.25%, the assumed 0.4%, Kraken Pro
   lowest-tier taker 0.8%, and about 1.5% for an "instant buy" app. Shows which rules survive when trading costs more. */
const FEES = [0.0025, 0.004, 0.008, 0.015];
S.backtest.feeCheck = { fees: FEES, note: "end value of 1000 euro per cost per switch, same order as fees", rows: {} };
for (const [name, f] of Object.entries(STRATS)) S.backtest.feeCheck.rows[name] = {
  last520d: FEES.map(x => backtest(f, Math.max(200, i - 520), x).end), last365d: FEES.map(x => backtest(f, i - 365, x).end) };

/* Position size check (review of 18 Dec 2026). The size of the position, not a cleverer signal, is the lever for smaller drops:
   volatility targeting cut extreme losses in the research (Harvey and others 2018), while its extra return did not hold up out of
   sample (Cederburg and others 2020). Backtest only, no account follows this. For each rule: `full` = all in when the rule says in,
   `half` = never more than 50% in BTC, `volTarget` = share in BTC = 40% divided by the yearly volatility of the last 30 days (at most
   100%), in steps of 25%, and only adjusted when the step changes, so it stays a one-check-a-day rule. Cost is paid on the euros moved. */
const vol30 = k => { if (k < 30) return null; let s = 0, q = 0; for (let j = k - 29; j <= k; j++) { const r = Math.log(C[j].c / C[j - 1].c); s += r; q += r * r; }
  return Math.sqrt(Math.max(0, (q - s * s / 30) / 29) * 365); };
const VOL_TARGET = 0.4;
const SIZES = { full: () => 1, half: () => 0.5, volTarget: k => { const v = vol30(k); return v ? Math.min(1, Math.max(0.25, Math.round(VOL_TARGET / v * 4) / 4)) : 1; } };
function backtestSized(f, from, size, fee = FEE) { let sig = 1, w = size(from), btc = START * w / C[from].c, eur = START * (1 - w), tr = 0, peak = START, dd = 0, v = START, wSum = 0;
  for (let k = from; k <= i; k++) { sig = f(C, k, sig); const want = sig ? size(k) : 0; v = eur + btc * C[k].c;
    if (want !== w) { const move = want * v - btc * C[k].c, cost = Math.abs(move) * fee;   /* euros of BTC to buy (+) or sell (-) */
      btc += (move - (move > 0 ? cost : 0)) / C[k].c; eur -= move + (move < 0 ? cost : 0); w = want; tr++; v = eur + btc * C[k].c; }
    wSum += w; peak = Math.max(peak, v); dd = Math.max(dd, 1 - v / peak); }
  return { end: Math.round(v), trades: tr, maxDrawdownPct: Math.round(dd * 100), avgSharePct: Math.round(wSum / (i - from + 1) * 100) }; }
S.backtest.sizeCheck = { volTargetPct: VOL_TARGET * 100, vol30NowPct: vol30(i) === null ? null : Math.round(vol30(i) * 100), shareNowPct: Math.round(SIZES.volTarget(i) * 100),
  note: "backtest only: the same rules at full size, half size, and sized by 30-day volatility", rows: {} };
for (const name of ["hold", MAIN, "sma100_band2", "vote20_50_100"]) if (STRATS[name]) S.backtest.sizeCheck.rows[name] = Object.fromEntries(Object.entries(SIZES).map(([sz, g]) =>
  [sz, { last520d: backtestSized(STRATS[name], Math.max(200, i - 520), g), last365d: backtestSized(STRATS[name], i - 365, g) }]));

/* Sharp-drop check (review of 19 Dec 2026). "Buy the dip" is the opposite bet to a trend rule. In the research it did not beat
   holding (AQR "Hold the Dip" 2025: 196 variants on US shares) and next-day bitcoin results after a big one-day move were mixed and
   untested after costs (Caporale and Plastun 2019). This measures it on our own candles, backtest only, no account follows it:
   after a day that closed 5% or more lower, and after a week that closed 15% or more lower, what did bitcoin do over the next 1 and
   7 days, against all days, and split by whether the close was above or below its 50-day average (a drop inside a rise or inside a fall).
   avg = average % change before costs (a round trip costs 2 x fee), upPct = share of cases that ended higher, n = number of cases
   (overlapping, so not independent: read small n as anecdote). */
const fwd = (k, d) => k + d <= i ? (C[k + d].c / C[k].c - 1) * 100 : null;
const dipStats = (pick, ds = [1, 7]) => { const o = {}; for (const d of ds) { const r = []; for (let k = 200; k <= i; k++) if (pick(k)) { const x = fwd(k, d); if (x !== null) r.push(x); }
    o["next" + d + "d"] = { n: r.length, avg: r.length ? +(r.reduce((a, b) => a + b, 0) / r.length).toFixed(2) : null, upPct: r.length ? Math.round(r.filter(x => x > 0).length / r.length * 100) : null }; } return o; };
const drop1 = k => C[k].c / C[k - 1].c - 1 <= -0.05, drop7 = k => C[k].c / C[k - 7].c - 1 <= -0.15, above50 = k => C[k].c > sma50(k);
const sma50 = k => { let s = 0; for (let j = k - 49; j <= k; j++) s += C[j].c; return s / 50; };
S.backtest.dipCheck = { note: "what bitcoin did after sharp drops in the candle history, before costs; backtest only", allDays: dipStats(() => true),
  day5pct: { all: dipStats(drop1), above50d: dipStats(k => drop1(k) && above50(k)), below50d: dipStats(k => drop1(k) && !above50(k)) },
  week15pct: { all: dipStats(drop7), above50d: dipStats(k => drop7(k) && above50(k)), below50d: dipStats(k => drop7(k) && !above50(k)) } };
/* Fear and greed check (review of 20 Dec 2026). The most quoted "context signal" is the Crypto Fear and Greed Index (alternative.me,
   0 = extreme fear, 100 = extreme greed, free, daily since 2018). Half of it is built from price itself (volatility 25%, momentum and
   volume 25%), so the question is whether it says anything the price does not already say. Research: flows and sentiment mostly follow
   the price (DWF Labs 2026: ETF flows against the previous five days' price change 0.54, against the next five days 0.03); one paper finds
   the index predicts returns up to a week ahead (He and others 2023) but costs are not in its abstract. This measures it on our own
   candles, backtest only, no account follows it: after a day with the index at 10 or lower, under 25 ("extreme fear") and above 75
   ("extreme greed"), what did bitcoin do over the next 7 and 30 days, against all days; and how often an extreme-fear day was also
   below the 50-day average (then the price had already said it). The index of day D is published at the start of D, so it is known
   before that day's close: no look-ahead. Cases overlap, so they are not independent: read small n as anecdote.
   If the index cannot be fetched the daily run goes on and keeps the last result. */
let fng = null;
try { const r = await fetch("https://api.alternative.me/fng/?limit=0&format=json", { headers: { "User-Agent": "osrs-adventure-log crypto paper test" }, signal: AbortSignal.timeout(15000) });
  const j = await r.json(); if (!r.ok || !Array.isArray(j.data) || !j.data.length) throw new Error("status " + r.status);
  fng = {}; for (const d of j.data) { const v = +d.value, t = +d.timestamp; if (Number.isFinite(v) && Number.isFinite(t)) fng[new Date(t * 1000).toISOString().slice(0, 10)] = v; }
} catch (e) { console.log("fear and greed index not available:", e.message); }
const dayOf = k => new Date(C[k].t * 1000).toISOString().slice(0, 10), fg = k => { const v = fng && fng[dayOf(k)]; return v === undefined || v === null ? null : v; };
const share = (pick, of) => { let n = 0, m = 0; for (let k = 200; k <= i; k++) if (of(k)) { m++; if (pick(k)) n++; } return m ? Math.round(n / m * 100) : null; };
let fgNow = null;
if (fng) { const has = k => fg(k) !== null, f10 = k => has(k) && fg(k) <= 10, f25 = k => has(k) && fg(k) < 25, g75 = k => has(k) && fg(k) > 75;
  fgNow = fng[nowIso.slice(0, 10)] ?? fg(i);
  S.backtest.fngCheck = { asOf: day, now: fgNow, note: "what bitcoin did after fear and greed readings in the candle history, before costs; backtest only",
    allDays: dipStats(has, [7, 30]), fear10orLess: dipStats(f10, [7, 30]), fearUnder25: dipStats(f25, [7, 30]), greedOver75: dipStats(g75, [7, 30]),
    fearUnder25BelowSma50Pct: share(k => !above50(k), f25), greedOver75AboveSma50Pct: share(above50, g75) }; }
else if (prevFng) S.backtest.fngCheck = prevFng;   /* keeps its own asOf, so a stale result is visible */

/* Where the main rule's switch points are today, so the daily review does not depend on news sites for the averages. */
const mAvg = sma50(i), levels = { sma50: Math.round(mAvg), buyAbove: Math.round(mAvg * 1.02), sellBelow: Math.round(mAvg * 0.98), closeVsSma50Pct: +((C[i].c / mAvg - 1) * 100).toFixed(1),
  closeVsSma20Pct: +((C[i].c / (C.slice(i - 19, i + 1).reduce((a, c) => a + c.c, 0) / 20) - 1) * 100).toFixed(1) };

const snap = { at: nowIso, candle: day, close: C[i].c, bid, ask, spreadPct: +((ask - bid) / bid * 100).toFixed(4), vol30Pct: S.backtest.sizeCheck.vol30NowPct, fearGreed: fgNow, levels, main: MAIN, values: {} };
for (const name of Object.keys(STRATS)) snap.values[name] = +value(S.accounts[name]).toFixed(2);
S.days = S.days.filter(d => d.candle !== day).concat(snap).slice(-120);
S.main = MAIN; S.fee = FEE; S.lastRun = nowIso;
S.signals = Object.fromEntries(Object.keys(STRATS).map(n => [n, S.accounts[n].pos ? "in BTC" : "in EUR"]));
fs.writeFileSync(statePath, JSON.stringify(S, null, 1));
console.log(nowIso, "candle", day, "close", C[i].c, "bid", bid, "| main", MAIN, S.signals[MAIN], snap.values[MAIN], "| hold", snap.values.hold);
