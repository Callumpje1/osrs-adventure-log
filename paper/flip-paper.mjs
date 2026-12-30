/* Paper flip test: trades a fake 10M with the flip finder that is in index.html, up to 8 items at once, re-flipping as orders fill.
   Run hourly by .github/workflows/paper-flip.yml. State and history live in paper.json on the paper-test branch.
   Usage: node paper/flip-paper.mjs <path to index.html> <path to paper.json>
   The picking rules are NOT copied here: they are read out of index.html on every run, so this always tests the live algorithm.
   Only the order handling below (how long to wait, when to give up) belongs to this file. */
import fs from "node:fs";
const [, , pagePath, statePath] = process.argv;
/* PAPER_START: a second test with other coins (100M, started 17 Dec 2026, in paper-100m.json) runs next to the 10M one, same rules, same hours.
   It answers one question: how much more does ten times the coins earn, when orders are capped by what trades in an hour and the buy limit? */
const START = Number(process.env.PAPER_START) || 10_000_000, SLOTS = 8;
/* hours. Set from a 9-day test on real prices (15 Dec 2026): 8 items beat 1, and waiting 48h for the sell beat 12h. */
/* 12-day test of community tips (15 Dec 2026): a 10h buy window beat 4h (179k against 164k per 10M round). */
const POLICY = { buyGiveUpH: 6, buyStopH: 10, sellFallbackH: 24, liquidateH: 48 };
/* How fills are counted (model 2, 16 Dec 2026). Model 1 filled an order with everything that traded in a 5-minute window as soon as the
   average touched the price, as if the test were alone and first in the queue: 14 trades, 14 at full target, which no real trader gets.
   Model 2 is the cautious convention for limit orders: the average has to go THROUGH the price (lower than the bid, higher than the ask),
   because at the same price you stand in a queue behind older offers, and the order gets at most a quarter of what traded in that window,
   because other flippers are bidding too. The quarter is an assumption, not a measurement: only real trades can check it. */
const MODEL = 2, FILL = { share: .25 };
const UA = "osrs-adventure-log paper flip test (github.com/Callumpje1/osrs-adventure-log)";
const API = "https://prices.runescape.wiki/api/v1/osrs";

/* the flip finder block from the page, run as it is */
const page = fs.readFileSync(pagePath, "utf8");
const a = page.indexOf("/* ---- Grand Exchange flip finder ----"), b = page.indexOf("const flipGp=", a);
if (a < 0 || b < 0) throw new Error("flip finder block not found in index.html");
const wfetch = (u, o = {}) => fetch(u, { headers: { "User-Agent": UA } });
const algo = new Function("PRICE_API", "fetch", page.slice(a, b) + "\nreturn {flipFind,flipTax,flipNet};")(API, wfetch);
const J = async u => { const r = await wfetch(API + u); if (!r.ok) throw new Error("http " + r.status + " " + u); return r.json(); };

const S = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, "utf8"))
  : { start: START, cash: START, positions: [], history: [], noPick: [], runs: 0, model: MODEL };
if (!S.positions) { S.positions = S.pos ? [S.pos] : []; delete S.pos; }   /* state from the one-item version */
const now = Math.floor(Date.now() / 1000), iso = t => new Date(t * 1000).toISOString().slice(0, 16) + "Z";
/* a new fill model starts again from 10M; the old result is kept under archive, not mixed in */
if ((S.model || 1) !== MODEL) {
  S.archive = (S.archive || []).concat({ model: S.model || 1, ended: iso(now), equity: S.equity, summary: S.summary, history: S.history, open: S.positions });
  Object.assign(S, { start: START, cash: START, positions: [], history: [], noPick: [], runs: 0, model: MODEL, started: iso(now) });
}
/* a share of a window's volume; the fraction left over is carried to the next window, so thin items still fill, only slower */
const take = (p, k, vol, want) => { p[k] = (p[k] || 0) + (vol || 0) * FILL.share; const x = Math.min(want, Math.floor(p[k])); p[k] -= x; return x; };
/* What unsold stock is worth: the middle of the last 12 five-minute instant-sell averages, not the very last one. One thin window can be
   far off: on 17 Dec 2026 Blighted manta ray read 157, then 78, then 128 in three runs, which moved the balance by 340k and back,
   and a 48-hour liquidation landing on such a window would have booked about 270k of loss that was never there. */
const mark = p => { const a = [...(p.lows || [])].sort((x, y) => x - y); return a.length ? a[(a.length - 1) >> 1] : p.lastLow || 0; };
if (!S.started) S.started = iso(now);
S.runs++; S.lastRun = iso(now); S.slots = SLOTS;

function close(p, reason) {
  const pnl = Math.round(p.proceeds - p.spent);
  S.cash += Math.round(p.proceeds) + (p.reserved - p.spent);
  S.history.push({ id: p.id, n: p.n, buy: p.buy, sell: p.sell, ask: p.ask, qty: p.qty, bought: p.bought, sold: p.sold, be: p.be, fb: p.fb,
    predicted: p.predicted, pnl, reason, placed: iso(p.placed), closed: iso(now), firstBuyMin: p.firstBuy ? Math.round((p.firstBuy - p.placed) / 60) : null,
    buyDoneMin: p.buyDone ? Math.round((p.buyDone - p.placed) / 60) : null, heldMin: Math.round(((p.sellDone || now) - p.placed) / 60),
    liq: p.liqPrice || 0, lastLow: p.lastLow, lastHigh: p.lastHigh, minLow: p.minLow, maxHigh: p.maxHigh, pos: p.pos, bars: p.bars, wk: p.wk, vol: p.vol, slots: p.slots || 1, commit: p.commit, model: MODEL });
  p.closed = 1;
}

for (const p of S.positions) {
  let data = [];
  try { data = ((await J("/timeseries?timestep=5m&id=" + p.id)).data || []).filter(w => w.timestamp > p.lastTs); } catch (e) { continue; }
  for (const w of data) {
    p.lastTs = w.timestamp; const age = (w.timestamp - p.placed) / 3600;
    if (w.avgLowPrice) { p.lastLow = w.avgLowPrice; p.minLow = Math.min(p.minLow || 1e18, w.avgLowPrice); p.lows = (p.lows || []).concat(w.avgLowPrice).slice(-12); }
    if (w.avgHighPrice) { p.lastHigh = w.avgHighPrice; p.maxHigh = Math.max(p.maxHigh || 0, w.avgHighPrice); }
    const had = p.bought;
    /* sell what was bought in earlier windows */
    if (p.sold < had && w.avgHighPrice && w.avgHighPrice > p.ask) { const x = take(p, "sc", w.highPriceVolume, had - p.sold); p.sold += x; p.proceeds += x * algo.flipNet(p, p.ask); }
    /* buy */
    if (!p.buyDone && age < POLICY.buyStopH && w.avgLowPrice && w.avgLowPrice < p.buy) {
      const x = take(p, "bc", w.lowPriceVolume, p.qty - p.bought); p.bought += x; p.spent += x * p.buy; if (x && !p.firstBuy) p.firstBuy = w.timestamp;
      if (p.bought >= p.qty) p.buyDone = w.timestamp; }
    if (!p.buyDone && age >= POLICY.buyStopH) p.buyDone = w.timestamp;
    /* 24-day test (16 Dec 2026): a day after the first buy, ask just above break-even; better in both halves than waiting or dumping */
    if (p.firstBuy && p.ask === p.sell && (w.timestamp - p.firstBuy) / 3600 >= POLICY.sellFallbackH) p.ask = Math.min(p.sell, p.be + Math.max(1, Math.round(p.be * .001)));
    /* done: remember when (runs can be many hours apart, so the time of the run says nothing) and leave the later windows alone,
       or a run after a long gap would lower the ask of a flip that had already sold at its target */
    if (p.buyDone && p.bought > 0 && p.sold >= p.bought) { p.sellDone = w.timestamp + 300; break; }
  }
  const age = (now - p.placed) / 3600;
  if (!p.bought && age >= POLICY.buyGiveUpH) close(p, "buy never filled");
  else if (p.buyDone && p.sold >= p.bought && p.bought > 0) close(p, p.ask === p.sell ? "sold at target" : "sold at fallback");
  else if (age >= POLICY.liquidateH) { const px = mark(p) || p.buy * .97, left = p.bought - p.sold; p.proceeds += left * algo.flipNet(p, px); p.liqPrice = px; p.sold = p.bought; close(p, "liquidated after " + POLICY.liquidateH + "h"); }
}
S.positions = S.positions.filter(p => !p.closed);

const free = SLOTS - S.positions.length;
if (free > 0 && S.cash >= 100_000) {
  let r = null, err = "";
  const held = new Set(S.positions.map(p => p.id)), share = S.cash / free;
  try { r = await algo.flipFind(share * (free + held.size), free + held.size, false); } catch (e) { err = String(e.message || e); }
  let placed = 0;
  for (const o of (r ? r.picks : [])) { if (placed >= free) break; if (held.has(o.id)) continue;
    let qty = Math.min(o.qty, Math.floor(share / o.buy), Math.floor(S.cash / o.buy));
    /* the 4-hour buy limit also counts what the test bought earlier */
    if (o.lim) { const used = S.history.filter(t => t.id === o.id && now - Date.parse(t.placed.replace("Z", ":00Z")) / 1000 < 14400).reduce((x, t) => x + t.bought, 0); qty = Math.min(qty, o.lim - used); }
    if (qty < 1) continue;
    /* lastTs: now, so only 5-minute windows that start after the order was placed can fill it (now - 300 counted trades from before it existed) */
    const p = { id: o.id, n: o.n, free: o.free ? 1 : 0, buy: o.buy, sell: o.sell, ask: o.sell, be: o.be, fb: o.fb || 0, qty, predicted: qty * o.net,
      reserved: qty * o.buy, spent: 0, proceeds: 0, bought: 0, sold: 0, placed: now, lastTs: now, pos: o.pos, bars: o.bars, wk: o.wk, vol: o.vol, slots: SLOTS,
      commit: process.env.ALGO_SHA || "" };
    S.positions.push(p); S.cash -= p.reserved; held.add(o.id); placed++; }
  if (!placed) { S.noPick.push({ at: iso(now), free, err }); S.noPick = S.noPick.slice(-200); }
}

for (const p of S.positions) p.mark = mark(p);   /* the log's Paper test panel values open orders with this */
const open = S.positions.reduce((x, p) => x + p.reserved - p.spent + p.proceeds + (p.bought - p.sold) * algo.flipNet(p, p.mark || p.buy), 0);
S.equity = Math.round(S.cash + open); S.inUse = Math.round(S.positions.reduce((x, p) => x + p.reserved, 0));
S.summary = { trades: S.history.length, won: S.history.filter(t => t.pnl > 0).length, lost: S.history.filter(t => t.pnl < 0).length,
  neverFilled: S.history.filter(t => !t.bought).length, predicted: S.history.reduce((x, t) => x + (t.bought ? t.predicted : 0), 0),
  realised: S.history.reduce((x, t) => x + t.pnl, 0) };
fs.writeFileSync(statePath, JSON.stringify(S, null, 1));
console.log(S.lastRun, "equity", S.equity, "open:", S.positions.map(p => p.n + " " + p.bought + "/" + p.qty + "b " + p.sold + "s").join(", ") || "none", JSON.stringify(S.summary));
