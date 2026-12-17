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
S.backtest = { asOf: day, candles: C.length, note: "1000 euro starting in BTC; windows end today", rows: {} };
for (const [name, f] of Object.entries(STRATS)) S.backtest.rows[name] = { last520d: backtest(f, Math.max(200, i - 520)), last365d: backtest(f, i - 365), last180d: backtest(f, i - 180), last90d: backtest(f, i - 90) };
/* the same backtest at other costs per switch (review of 16 Dec 2026): Bitvavo taker 0.25%, the assumed 0.4%, Kraken Pro
   lowest-tier taker 0.8%, and about 1.5% for an "instant buy" app. Shows which rules survive when trading costs more. */
const FEES = [0.0025, 0.004, 0.008, 0.015];
S.backtest.feeCheck = { fees: FEES, note: "end value of 1000 euro per cost per switch, same order as fees", rows: {} };
for (const [name, f] of Object.entries(STRATS)) S.backtest.feeCheck.rows[name] = {
  last520d: FEES.map(x => backtest(f, Math.max(200, i - 520), x).end), last365d: FEES.map(x => backtest(f, i - 365, x).end) };

const snap = { at: nowIso, candle: day, close: C[i].c, bid, ask, spreadPct: +((ask - bid) / bid * 100).toFixed(4), main: MAIN, values: {} };
for (const name of Object.keys(STRATS)) snap.values[name] = +value(S.accounts[name]).toFixed(2);
S.days = S.days.filter(d => d.candle !== day).concat(snap).slice(-120);
S.main = MAIN; S.fee = FEE; S.lastRun = nowIso;
S.signals = Object.fromEntries(Object.keys(STRATS).map(n => [n, S.accounts[n].pos ? "in BTC" : "in EUR"]));
fs.writeFileSync(statePath, JSON.stringify(S, null, 1));
console.log(nowIso, "candle", day, "close", C[i].c, "bid", bid, "| main", MAIN, S.signals[MAIN], snap.values[MAIN], "| hold", snap.values.hold);
