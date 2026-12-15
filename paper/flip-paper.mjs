/* Paper flip test: trades a fake 10M with the flip finder that is in index.html, one item at a time, re-flipping as orders fill.
   Run hourly by .github/workflows/paper-flip.yml. State and history live in paper.json on the paper-test branch.
   Usage: node paper/flip-paper.mjs <path to index.html> <path to paper.json>
   The picking rules are NOT copied here: they are read out of index.html on every run, so this always tests the live algorithm.
   Only the order handling below (how long to wait, when to give up) belongs to this file. */
import fs from "node:fs";
const [, , pagePath, statePath] = process.argv;
const START = 10_000_000;
const POLICY = { buyGiveUpH: 2, buyStopH: 4, sellFallbackH: 6, liquidateH: 12 };   /* hours */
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
  : { start: START, cash: START, pos: null, history: [], noPick: [], runs: 0 };
const now = Math.floor(Date.now() / 1000), iso = t => new Date(t * 1000).toISOString().slice(0, 16) + "Z";
S.runs++; S.lastRun = iso(now);

function close(p, reason) {
  const pnl = Math.round(p.proceeds - p.spent);
  S.cash += Math.round(p.proceeds) + (p.reserved - p.spent);
  S.history.push({ id: p.id, n: p.n, buy: p.buy, sell: p.sell, ask: p.ask, qty: p.qty, bought: p.bought, sold: p.sold, be: p.be, fb: p.fb,
    predicted: p.predicted, pnl, reason, placed: iso(p.placed), closed: iso(now), firstBuyMin: p.firstBuy ? Math.round((p.firstBuy - p.placed) / 60) : null,
    buyDoneMin: p.buyDone ? Math.round((p.buyDone - p.placed) / 60) : null, heldMin: Math.round((now - p.placed) / 60),
    lastLow: p.lastLow, lastHigh: p.lastHigh, minLow: p.minLow, maxHigh: p.maxHigh, pos: p.pos, bars: p.bars, vol: p.vol, commit: p.commit });
  S.pos = null;
}

if (S.pos) {
  const p = S.pos, data = ((await J("/timeseries?timestep=5m&id=" + p.id)).data || []).filter(w => w.timestamp > p.lastTs);
  for (const w of data) {
    p.lastTs = w.timestamp; const age = (w.timestamp - p.placed) / 3600;
    if (w.avgLowPrice) { p.lastLow = w.avgLowPrice; p.minLow = Math.min(p.minLow || 1e18, w.avgLowPrice); }
    if (w.avgHighPrice) { p.lastHigh = w.avgHighPrice; p.maxHigh = Math.max(p.maxHigh || 0, w.avgHighPrice); }
    const had = p.bought;
    /* sell what was bought in earlier windows */
    if (p.sold < had && w.avgHighPrice && w.avgHighPrice >= p.ask) { const x = Math.min(had - p.sold, w.highPriceVolume || 1); p.sold += x; p.proceeds += x * algo.flipNet(p, p.ask); }
    /* buy */
    if (!p.buyDone && age < POLICY.buyStopH && w.avgLowPrice && w.avgLowPrice <= p.buy) {
      const x = Math.min(p.qty - p.bought, w.lowPriceVolume || 1); p.bought += x; p.spent += x * p.buy; if (!p.firstBuy) p.firstBuy = w.timestamp;
      if (p.bought >= p.qty) p.buyDone = w.timestamp; }
    if (!p.buyDone && age >= POLICY.buyStopH) p.buyDone = w.timestamp;
    if (p.buyDone && p.ask === p.sell && p.fb && (w.timestamp - p.buyDone) / 3600 >= POLICY.sellFallbackH) p.ask = p.fb;
  }
  const age = (now - p.placed) / 3600;
  if (!p.bought && age >= POLICY.buyGiveUpH) close(p, "buy never filled");
  else if (p.buyDone && p.sold >= p.bought && p.bought > 0) close(p, p.ask === p.sell ? "sold at target" : "sold at fallback");
  else if (age >= POLICY.liquidateH) { const px = p.lastLow || p.buy * .97, left = p.bought - p.sold; p.proceeds += left * algo.flipNet(p, px); p.liqPrice = px; p.sold = p.bought; close(p, "liquidated after " + POLICY.liquidateH + "h"); }
}

if (!S.pos) {
  let r = null, err = "";
  try { r = await algo.flipFind(S.cash, 1, false); } catch (e) { err = String(e.message || e); }
  const o = r && r.picks[0];
  /* the 4-hour buy limit also counts what the test bought earlier */
  if (o && o.lim) { const used = S.history.filter(t => t.id === o.id && now - Date.parse(t.placed.replace("Z", ":00Z")) / 1000 < 14400).reduce((x, t) => x + t.bought, 0);
    if (used) { o.qty = Math.min(o.qty, o.lim - used); if (o.qty < 1) { err = "buy limit used up for " + o.n; } } }
  if (o && o.qty >= 1) {
    S.pos = { id: o.id, n: o.n, free: o.free ? 1 : 0, buy: o.buy, sell: o.sell, ask: o.sell, be: o.be, fb: o.fb || 0, qty: o.qty, predicted: o.qty * o.net,
      reserved: o.qty * o.buy, spent: 0, proceeds: 0, bought: 0, sold: 0, placed: now, lastTs: now - 300, pos: o.pos, bars: o.bars, vol: o.vol,
      commit: process.env.ALGO_SHA || "" };
    S.cash -= S.pos.reserved;
  } else { S.noPick.push({ at: iso(now), err }); S.noPick = S.noPick.slice(-200); }
}

const open = S.pos ? S.pos.reserved - S.pos.spent + S.pos.proceeds + (S.pos.bought - S.pos.sold) * algo.flipNet(S.pos, S.pos.lastLow || S.pos.buy) : 0;
S.equity = Math.round(S.cash + open);
S.summary = { trades: S.history.length, won: S.history.filter(t => t.pnl > 0).length, lost: S.history.filter(t => t.pnl < 0).length,
  neverFilled: S.history.filter(t => !t.bought).length, predicted: S.history.reduce((x, t) => x + (t.bought ? t.predicted : 0), 0),
  realised: S.history.reduce((x, t) => x + t.pnl, 0) };
fs.writeFileSync(statePath, JSON.stringify(S, null, 1));
console.log(S.lastRun, "equity", S.equity, "open:", S.pos ? S.pos.n + " " + S.pos.bought + "/" + S.pos.qty + " bought, " + S.pos.sold + " sold" : "none", JSON.stringify(S.summary));
