/* Adventure Log service worker.
   - The page itself (index.html) is network first: an online user always gets the newest version, an offline user gets the last good copy.
   - icons.js, fonts and PNGs: served from the cache at once and refreshed in the background.
   - data/*.json (player data published by the site): network first, cache when offline.
   - The RuneScape heading font from runescapecn.com: cache first, so headings keep it offline after one online visit.
   - Every other cross-origin request (GitHub, Wise Old Man, WikiSync, Hiscores) is not touched.
   Bump VERSION when icons.js, the fonts or the icons change, so the shell is fetched again on the next open. */
const VERSION = "v1";
const CACHE = "adventure-log-" + VERSION;
const SCOPE = self.registration.scope;
const PAGE = new URL("index.html", SCOPE).href;
const SHELL = [
  "index.html",
  "icons.js",
  "fonts/fraunces.woff2",
  "fonts/figtree.woff2",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
  "apple-touch-icon.png"
].map(p => new URL(p, SCOPE).href);
const RS_FONT = "https://www.runescapecn.com/fonts/ttf/RuneScape-Bold-12.ttf";
const PAGE_TIMEOUT = 3000;

/* a redirected response cannot answer a navigation, so copy it into a plain one */
const clean = res => res.redirected
  ? res.blob().then(b => new Response(b, { status: res.status, statusText: res.statusText, headers: res.headers }))
  : Promise.resolve(res);

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(SHELL.map(async url => {
      try {
        const res = await fetch(url, { cache: "reload" });
        if (res.ok) await c.put(url, await clean(res));
        else if (url === PAGE) throw new Error("page " + res.status);
      } catch (err) {
        if (url === PAGE) throw err; /* without the page the worker is no use: keep the old one */
      }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith("adventure-log-") && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function putOk(key, res) {
  if (!res || !res.ok || res.type === "opaque") return;
  const c = await caches.open(CACHE);
  await c.put(key, res);
}

/* the page: network first (no HTTP cache), give up waiting after PAGE_TIMEOUT if a cached copy exists */
async function page(e) {
  const net = fetch(PAGE, { cache: "no-cache", credentials: "same-origin" })
    .then(clean)
    .then(res => {
      if (res.ok) e.waitUntil(putOk(PAGE, res.clone()));
      return res;
    });
  e.waitUntil(net.catch(() => {}));
  const cached = await caches.match(PAGE);
  if (!cached) {
    try { return await net; }
    catch (err) { return new Response("Adventure Log is offline and has not been saved on this device yet.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }); }
  }
  let timer;
  const late = new Promise(r => { timer = setTimeout(() => r(null), PAGE_TIMEOUT); });
  const res = await Promise.race([net.then(r => (r.ok ? r : null), () => null), late]);
  clearTimeout(timer);
  return res || cached;
}

/* static files: answer from the cache, refresh in the background */
async function stale(e, req) {
  const cached = await caches.match(req, { ignoreSearch: true });
  const net = fetch(req).then(res => {
    if (res.ok) e.waitUntil(putOk(new URL(req.url).origin + new URL(req.url).pathname, res.clone()));
    return res;
  });
  if (cached) {
    e.waitUntil(net.catch(() => {}));
    return cached;
  }
  return net;
}

/* player data: network first, the last copy when offline (stored without the ?t= cache buster) */
async function data(e, req) {
  const u = new URL(req.url), key = u.origin + u.pathname;
  try {
    const res = await fetch(req);
    if (res.ok) e.waitUntil(putOk(key, res.clone()));
    return res;
  } catch (err) {
    const cached = await caches.match(key);
    if (cached) return cached;
    throw err;
  }
}

/* the heading font: cache first; when it cannot be fetched the page falls back to its other fonts */
async function rsFont(req) {
  const cached = await caches.match(RS_FONT);
  if (cached) return cached;
  try {
    const res = await fetch(req);
    if (res.ok && res.type !== "opaque") {
      const c = await caches.open(CACHE);
      await c.put(RS_FONT, res.clone());
    }
    return res;
  } catch (err) {
    return new Response("", { status: 504, statusText: "Font offline" });
  }
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin) {
    if (u.href === RS_FONT) e.respondWith(rsFont(req));
    return; /* any other site: straight to the network, untouched */
  }
  if (!u.href.startsWith(SCOPE)) return;
  const path = u.href.slice(SCOPE.length).split(/[?#]/)[0];
  if (req.mode === "navigate" || path === "" || path === "index.html") {
    if (path === "" || path === "index.html") e.respondWith(page(e));
    return;
  }
  if (/^data\/[^/]+\.json$/.test(path)) { e.respondWith(data(e, req)); return; }
  if (path === "icons.js") { e.respondWith(data(e, req)); return; } /* network first, like the page, so the two never fall out of step after an update */
  if (path === "sw.js") return;
  if (/\.(js|woff2|png|webmanifest|ttf)$/.test(path)) e.respondWith(stale(e, req));
});
