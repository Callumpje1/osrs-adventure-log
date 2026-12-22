/* 90-day price history test, step 2: replay the flip rules on the saved candidates (see collect.mjs).
   Usage: node paper/history/test.mjs <candidates.json.gz> [budget]
   One fake account of a fixed size runs through the whole period. Every 7 hours it books what sold, then fills its free slots with the best picks.
   Profit is not added to the stake, so gp per day compares fairly.
   `seq`: one Grand Exchange offer per item, so selling starts only when the buy offer is done or taken down (8 items = 8 offers).
   Fills come from hourly averages and are counted in four ways, from generous to harsh, because nobody can see the queue in old prices:
     A touch, everything that traded | B through the price, a quarter | C through, a tenth | D half a percent through, a tenth.
   A rule only counts as better when it wins in the first 60 days AND the last 30, in B, C and D. */
import fs from "node:fs"; import zlib from "node:zlib";
const FILLS = { A: { sh: 1, thr: 0, eq: 1 }, B: { sh: .25, thr: 0 }, C: { sh: .1, thr: 0 }, D: { sh: .1, thr: .005 } };
export const load = f => JSON.parse(zlib.gunzipSync(fs.readFileSync(f)));
const taxOf = (o, p) => o.free || p < 50 ? 0 : Math.min(5e6, Math.floor(p * .02)), tick = p => Math.max(1, Math.round(p * .001));
export const BASE = { pos: 19 / 24, devHi: .04, devLo: -.03, n: 8, buyH: 10, giveUp: 6, fallH: 24, liqH: 48, budget: 1e7 };

/* walk one order; events per hour since placing: coins spent, coins received, done hour */
function walk(o, qty, P, F) {
  let b = 0, s = 0, cb = 0, cs = 0, cash = 0, spent = 0, first = -1, done = -1, why = "", last = 0; const flow = [], lows = [];
  const buy = o.buy, sell = o.sell, low = Math.min(sell, o.be + tick(o.be)); let ask = sell, buying = true;
  for (let k = 0; k < Math.min(P.liqH, o.path.length / 4); k++) {
    const [L, G, lv, hv] = o.path.slice(k * 4, k * 4 + 4); let f = 0; if (L) { last = L; lows.push(L); }
    if (first >= 0 && k - first >= P.fallH) ask = low;
    const had = b - s;
    if (had > 0 && !(P.seq && buying) && G && (F.eq ? G >= ask : G > ask * (1 + F.thr))) { cs += hv * F.sh; const x = Math.min(had, Math.floor(cs)); cs -= x; s += x; f += x * (ask - taxOf(o, ask)); }
    if (buying && k >= P.buyH) buying = false;
    if (buying && L && (F.eq ? L <= buy : L < buy * (1 - F.thr))) { cb += lv * F.sh; const x = Math.min(qty - b, Math.floor(cb)); cb -= x; b += x; f -= x * buy; spent += x * buy; if (x && first < 0) first = k; if (b >= qty) buying = false; }
    if (P.stop && b > s && L && L < buy * (1 - P.stop)) { const x = b - s; f += x * (L - taxOf(o, L)); s = b; buying = false; why = "stop"; }
    cash += f; flow.push(f);
    if (!b && k + 1 >= P.giveUp) { done = k; why = "nofill"; break; }
    if (!buying && b > 0 && s >= b) { done = k; why = why || (b < qty ? "part" : ask === sell ? "target" : "fallback"); break; } }
  if (done < 0) { const z = lows.slice(-3).sort((x, y) => x - y), px = z.length ? z[(z.length - 1) >> 1] : buy * .97, x = b - s; cash += x * (px - taxOf(o, px)); done = Math.min(P.liqH, o.path.length / 4) - 1; flow[done] = (flow[done] || 0) + x * (px - taxOf(o, px)); why = "dumped"; }
  return { pnl: cash, b, qty, spent, done, why, flow }; }

export function picksOf(R, P, share, k, held) {
  let c = R.c.filter(o => o.pos / o.two >= P.pos && o.dev24 <= P.devHi && o.dev24 >= P.devLo && (o.hi0 - o.hiMax) / o.hiMax >= -.03 && o.hi0 >= o.be && !held.has(o.id) && (!P.f2p || o.f2p) && (!P.keep || P.keep(o, R)));
  if (P.adj) c = c.map(P.adj).filter(o => o && o.sell - taxOf(o, o.sell) - o.buy > 0);
  c = c.map(o => { const cap = P.capShare ? Math.max(1, Math.floor(Math.min(o.cap, o.vol * P.capShare))) : o.cap, net = o.sell - taxOf(o, o.sell) - o.buy; return { ...o, cap, net, q: Math.min(cap, Math.floor(share / o.buy)) }; }).filter(o => o.q > 0);
  const sc = P.score || (o => o.q * o.net); c.forEach(o => { o.s = sc(o); }); return c.sort((x, y) => y.s - x.s).slice(0, k); }

export function run(D, rule = {}, fk = "B", from = 0, to = 1e9) {
  const P = { ...BASE, ...rule }, F = FILLS[fk], days = [], trades = []; let open = [], cash = P.budget;
  D.rounds.forEach((R, ri) => { if (ri < from || ri >= to) return;
    /* book everything that ended before this start */
    for (const p of open) if (p.t + (p.done + 1) * 3600 <= R.t) { p.x = 1; } open = open.filter(p => !p.x);
    cash = P.budget - open.reduce((a, p) => a + p.res, 0);   /* the stake stays the same: wins are set aside, losses topped up */
    if (P.hours && !P.hours(new Date(R.t * 1e3).getUTCHours())) return;
    const free = P.n - open.length; if (free <= 0 || cash < 1e5) return;
    let share = cash / free; if (P.maxShare) share = Math.min(share, P.maxShare * P.budget);
    const ps = picksOf(R, P, share, free, new Set(open.map(p => p.id))); let left = cash;
    ps.forEach(o => { left -= o.q * o.buy; }); if (!P.maxShare) ps.forEach(o => { const x = Math.min(o.cap - o.q, Math.floor(left / o.buy)); if (x > 0) { o.q += x; left -= x * o.buy; } });
    for (const o of ps) { const w = walk(o, o.q, P, F), res = o.q * o.buy; cash -= res; const p = { id: o.id, n: o.n, t: R.t, ri, res, pred: o.q * o.net, o, ...w }; open.push(p); trades.push(p); } });
  return trades; }

const n0 = x => Math.round(x).toLocaleString("en-GB");
export const perDay = (tr, d) => tr.reduce((a, t) => a + t.pnl, 0) / d;
/* chance check: difference per start between two rules, resampled in blocks of a week */
export function boot(A, B, nR, block = 24, reps = 2000) { const d = new Float64Array(nR); A.forEach(t => { d[t.ri] += t.pnl; }); B.forEach(t => { d[t.ri] -= t.pnl; });
  let seed = 7, win = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, m = Math.ceil(nR / block);
  for (let r = 0; r < reps; r++) { let s = 0; for (let j = 0; j < m; j++) { const k = Math.floor(rnd() * (nR - block + 1)); for (let i = k; i < k + block; i++) s += d[i]; } if (s > 0) win++; } return win / reps; }

const flow = f => o => Math.min(o.q, Math.max(1, Math.min(o.vol, o.v24 / 48) * f * 10)) * o.net;   /* what could fill in a 10h window at a share f of the thinner side */
export const RULES = {
  "today's rules": {},
  "steady 21/24": { pos: 21 / 24 }, "steady 22/24": { pos: 22 / 24 }, "steady 23/24": { pos: 23 / 24 }, "steady 24/24": { pos: 1 },
  "no items under 10/h": { keep: o => o.vol >= 10 }, "no items under 50/h": { keep: o => o.vol >= 50 }, "only items under 50/h": { keep: o => o.vol < 50 },
  "not up 5% in 2 days": { keep: o => o.d2 < .05 }, "not up 5% in 3 days": { keep: o => o.d3 < .05 }, "not up 10% in 3 days": { keep: o => o.d3 < .1 }, "not up 5% on the week": { keep: o => o.w7 < .05 }, "not down 5% in 3 days": { keep: o => o.d3 > -.05 },
  "calm items (hourly step < 1.5%)": { keep: o => o.step < .015 }, "skip most jumpy (step < 2.5%)": { keep: o => o.step < .025 },
  "above 24h level at most 2%": { devHi: .02 }, "above 24h level at most 1%": { devHi: .01 }, "below 24h level only": { devHi: 0 },
  "ask reached in 6+ of 24 hours": { keep: o => o.askHit >= 6 }, "ask reached in 10+ of 24 hours": { keep: o => o.askHit >= 10 }, "both sides reached 6+ hours": { keep: o => o.askHit >= 6 && o.bidHit >= 6 },
  "traded in 8+ of 12 windows": { keep: o => o.both >= 8 }, "price 1,000 and up": { keep: o => o.buy >= 1000 }, "ROI 2% and up": { keep: o => o.net / o.buy >= .02 }, "ROI under 5%": { keep: o => o.net / o.buy < .05 },
  "skip starts 06-12 UTC": { hours: h => h < 6 || h >= 12 }, "skip starts 12-18 UTC": { hours: h => h < 12 || h >= 18 }, "skip starts 18-24 UTC": { hours: h => h < 18 }, "skip starts 00-06 UTC": { hours: h => h >= 6 },
  "rank by what can fill (quarter)": { score: flow(.25) }, "rank by what can fill (tenth)": { score: flow(.1) }, "rank by ROI": { score: o => o.net / o.buy },
  "order at most half the hour": { capShare: .5 }, "order at most a quarter of the hour": { capShare: .25 }, "order up to 2x the hour": { adj: o => ({ ...o, cap: Math.min(o.lim || Infinity, o.vol * 2) }) }, "at most 1/8 of the coins per item": { maxShare: 1 / 8 },
  "4 items": { n: 4 }, "6 items": { n: 6 }, "10 items": { n: 10 }, "12 items": { n: 12 },
  "bid 0.3% more": { adj: o => ({ ...o, buy: Math.round(o.buy * 1.003), be: o.free ? o.buy + 1 : Math.ceil(o.buy * 1.003 / .98) }) }, "bid 0.5% less": { adj: o => ({ ...o, buy: Math.round(o.buy * .995), be: o.free ? o.buy + 1 : Math.ceil(o.buy * .995 / .98) }) },
  "ask 0.3% less": { adj: o => ({ ...o, sell: Math.round(o.sell * .997) }) }, "ask 0.5% more": { adj: o => ({ ...o, sell: Math.round(o.sell * 1.005) }) },
  "buy window 4h": { buyH: 4, giveUp: 4 }, "buy window 6h": { buyH: 6 }, "buy window 16h": { buyH: 16 }, "give up after 3h": { giveUp: 3 },
  "break-even ask after 12h": { fallH: 12 }, "break-even ask after 36h": { fallH: 36 }, "no break-even ask": { fallH: 999 }, "wait 72h": { liqH: 72 }, "dump after 30h": { liqH: 30 }, "dump after 36h": { liqH: 36 },
  "stop at -5%": { stop: .05 }, "stop at -10%": { stop: .1 } };

if (process.argv[1].endsWith("history/test.mjs")) {
  const D = load(process.argv[2]), budget = +(process.argv[3] || 1e7), nR = D.rounds.length, cut = Math.round(nR * 2 / 3), hrs = D.step, dA = cut * hrs / 24, dB = (nR - cut) * hrs / 24;
  console.log("starts", nR, "first part", cut, "budget", n0(budget)); const res = {}, get = (nm, f, part) => { const k = nm + f + part; return res[k] || (res[k] = run(D, { ...RULES[nm], budget }, f, part ? cut : 0, part ? nR : cut)); };
  console.log("gp per day, first 60 days / last 30 days; + = better than today's rules in that part");
  const rows = Object.keys(RULES).map(nm => { let wins = 0; const cells = Object.keys(FILLS).map(f => [0, 1].map(p => { const x = perDay(get(nm, f, p), p ? dB : dA), y = perDay(get("today's rules", f, p), p ? dB : dA); if (f !== "A" && x > y) wins++; return n0(x / 1000) + "k" + (x > y ? "+" : ""); }).join(" / "));
    const ch = ["B", "C", "D"].map(f => Math.round(100 * boot([...get(nm, f, 0), ...get(nm, f, 1)], [...get("today's rules", f, 0), ...get("today's rules", f, 1)], nR)) + "%").join(" "); return [nm, ...cells, wins + "/6", ch]; });
  console.log(["rule", "A generous", "B quarter", "C tenth", "D harsh", "wins", "chance better B C D"].join(" | ")); rows.forEach(r => console.log(r.join(" | "))); }
