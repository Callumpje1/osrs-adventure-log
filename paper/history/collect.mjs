/* 90-day price history test for the flip finder, step 1: read old prices once and keep only what the test needs.
   Runs in GitHub Actions on the branch flip-history-test. It changes nothing on the site and nothing in the hourly paper test.
   Usage: node paper/history/collect.mjs <index.html> <raw dir> <out dir> [days] [step hours]
   Hourly bars for the whole period plus the twelve 5-minute windows before every start. At most about 2 requests a second.
   A start only sees prices from before it. What came after is stored apart, in `path`. */
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib";
const [, , pagePath, raw, out, D = "90", ST = "7"] = process.argv, DAYS = +D, STEP = +ST, WARM = 169, PATH = 72;
const API = process.env.PRICE_BASE || "https://prices.runescape.wiki/api/v1/osrs", GAP = +(process.env.GAP_MS || 500);
const UA = "osrs-adventure-log flip history test, one-off (github.com/Callumpje1/osrs-adventure-log)";
fs.mkdirSync(raw, { recursive: true }); fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let nextAt = 0, asked = 0; const missing = [];
async function get(u) {
  const f = path.join(raw, u.replace(/[^a-z0-9]+/gi, "_") + ".json.gz");
  if (fs.existsSync(f)) return JSON.parse(zlib.gunzipSync(fs.readFileSync(f)));
  for (let i = 0; i < 6; i++) {
    const w = Math.max(0, nextAt - Date.now()); nextAt = Math.max(nextAt, Date.now()) + GAP; await sleep(w); asked++;
    try { const r = await fetch(API + u, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(30000) });
      if (r.ok) { const t = await r.text(), j = JSON.parse(t); fs.writeFileSync(f, zlib.gzipSync(t)); return j; }
      if (r.status === 403) throw Object.assign(new Error("403: refused, stopping"), { stop: 1 });
    } catch (e) { if (e.stop) throw e; }
    await sleep(3000 * 2 ** i); }
  missing.push(u); if (missing.length > 60) throw new Error("too many failed requests, stopping"); return null; }
async function pool(list, n, f) { let i = 0; await Promise.all([...Array(n)].map(async () => { while (i < list.length) { const k = i++; await f(list[k], k); } })); }

const page = fs.readFileSync(pagePath, "utf8"), a = page.indexOf("/* ---- Grand Exchange flip finder ----"), b = page.indexOf("const flipGp=", a);
if (a < 0 || b < 0) throw new Error("flip finder block not found");
const { flipTax, flipFree, flipTick, flipPct } = new Function("PRICE_API", page.slice(a, b) + "\nreturn {flipTax,flipFree,flipTick,flipPct};")(API);

const map = await get("/mapping"); if (!map) throw new Error("no mapping");
const END = (process.env.END ? +process.env.END : Math.floor(Date.now() / 1000)), H = 3600;
const lastStart = Math.floor(END / H) * H - (PATH + 1) * H, nS = Math.floor(DAYS * 24 / STEP), first = lastStart - (nS - 1) * STEP * H;
const starts = [...Array(nS)].map((_, i) => first + i * STEP * H), h0 = first - WARM * H, nH = (lastStart - h0) / H + PATH;
console.log("starts", nS, new Date(first * 1e3).toISOString(), "to", new Date(lastStart * 1e3).toISOString(), "| hourly files", nH, "| 5-minute files", nS * 12);
const ix = new Map(map.map((m, i) => [m.id, i])), N = map.length;
const lo = [], hi = [], lv = [], hv = [];
for (let h = 0; h < nH; h++) { lo.push(new Float32Array(N)); hi.push(new Float32Array(N)); lv.push(new Float32Array(N)); hv.push(new Float32Array(N)); }
await pool([...Array(nH).keys()], 3, async (h, k) => { const r = await get("/1h?timestamp=" + (h0 + h * H)); if (k % 200 === 0) console.log("hour", k, "of", nH);
  for (const [id, d] of Object.entries(r && r.data || {})) { const i = ix.get(+id); if (i === undefined) continue;
    lo[h][i] = d.avgLowPrice || 0; hi[h][i] = d.avgHighPrice || 0; lv[h][i] = d.lowPriceVolume || 0; hv[h][i] = d.highPriceVolume || 0; } });

const med = x => x.length ? flipPct(x, .5) : 0, rounds = [];
await pool(starts, 1, async (T, k) => { if (k % 25 === 0) console.log("start", k, "of", nS);
  const wins = Array(12); await pool([...Array(12).keys()], 3, async i => { const r = await get("/5m?timestamp=" + (T - 300 - i * 300)); wins[i] = r && r.data || {}; });
  const hT = (T - h0) / H, c = [];
  for (const m of map) { if (m.id === 13190) continue; const free = flipFree(m.name), i = ix.get(m.id), lows = [], highs = []; let both = 0, l5 = 0, h5 = 0;
    for (const w of wins) { const d = w[m.id]; if (!d) continue;
      if (d.avgLowPrice && d.avgHighPrice && d.lowPriceVolume > 0 && d.highPriceVolume > 0) both++;
      if (d.avgLowPrice) { lows.push(d.avgLowPrice); l5 += d.lowPriceVolume; } if (d.avgHighPrice) { highs.push(d.avgHighPrice); h5 += d.highPriceVolume; } }
    if (both < 5) continue;
    const tx = s => free ? 0 : flipTax(s), pl = flipPct(lows, .75), ph = flipPct(highs, .25); let buy = pl + flipTick(pl), sell = ph - flipTick(ph), net = sell - tx(sell) - buy;
    if (net <= 0) continue; const roi = net / buy; if (roi < .008 || roi > .08) continue;
    buy = Math.round(buy * 1.003); sell = Math.round(sell * .997); net = sell - tx(sell) - buy; if (net <= 0 || net / buy < .004) continue;
    const cap = Math.min(m.limit || Infinity, l5, h5); if (cap < 1) continue;
    /* the last 24 finished hours, the same checks as the log, but loose here: the strictness is what gets tested */
    const mids = [], all = []; let two = 0, pos = 0, v24 = 0, askHit = 0, bidHit = 0;
    for (let h = hT - 168; h < hT; h++) { const L = lo[h][i], G = hi[h][i]; if (!L && !G) continue; const mid = ((L || G) + (G || L)) / 2; all.push([h, mid]);
      if (h >= hT - 24) { mids.push(mid); v24 += lv[h][i] + hv[h][i]; if (L && G) { two++; if (G - tx(G) - L > 0) pos++; } if (G && G >= sell) askHit++; if (L && L <= buy) bidHit++; } }
    if (mids.length < 20 || two < 16 || pos / two < .6) continue;
    const cur = (buy + sell) / 2, before = (x, y) => med(all.filter(q => q[0] >= hT - x && q[0] < hT - y).map(q => q[1]));
    const m24 = med(mids), sd = mids.slice(1).map((x, j) => Math.abs(x / mids[j] - 1));
    c.push({ id: m.id, n: m.name, f2p: m.members ? 0 : 1, free: free ? 1 : 0, lim: m.limit || 0, buy, sell, net, cap, be: free ? buy + 1 : Math.ceil(buy / .98), vol: Math.min(l5, h5), both,
      hi0: highs[0], hiMax: Math.max(...highs), lo0: lows[0], pos, two, bars: mids.length, v24, askHit, bidHit, dev24: cur / m24 - 1,
      d2: cur / (before(60, 36) || cur) - 1, d3: cur / (before(84, 60) || cur) - 1, d7: cur / (before(168, 144) || cur) - 1, w7: cur / (med(all.map(q => q[1])) || cur) - 1, step: med(sd) }); }
  const sc = (o, sh) => Math.min(o.cap, Math.floor(sh / o.buy)) * o.net, keep = new Set();
  for (const [L, sh, n] of [[c, 1.25e6, 45], [c, 2.5e6, 30], [c, 12.5e6, 30], [c.filter(o => o.f2p), 1.25e6, 15], [c.filter(o => o.f2p), 3.4e6, 15]])
    [...L].filter(o => sc(o, sh) > 0).sort((x, y) => sc(y, sh) - sc(x, sh)).slice(0, n).forEach(o => keep.add(o));
  rounds[k] = { t: T, all: c.length, c: [...keep].map(o => { const i = ix.get(o.id), p = []; for (let h = hT; h < hT + PATH; h++) p.push(lo[h][i], hi[h][i], lv[h][i], hv[h][i]);
    for (const q of ["dev24", "d2", "d3", "d7", "w7", "step"]) o[q] = +o[q].toFixed(5); return { ...o, path: p }; }) }; });
const res = { made: new Date().toISOString(), days: DAYS, step: STEP, path: PATH, first, lastStart, requests: asked, missing, rounds };
fs.writeFileSync(path.join(out, "candidates.json.gz"), zlib.gzipSync(JSON.stringify(res), { level: 9 }));
console.log("done: rounds", rounds.length, "candidates", rounds.reduce((x, r) => x + r.c.length, 0), "requests", asked, "missing", missing.length, "MB", (fs.statSync(path.join(out, "candidates.json.gz")).size / 1e6).toFixed(1));
