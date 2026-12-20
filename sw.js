const version='b6bd839d13b33819',files=["./assets/742665281543f1ac6d.webp","./assets/043aea19e3bca56312.webp","./assets/cd8e1d603e3d2c26be.glb","./assets/7ff06a592fe5a5011b.webp","./assets/79643302df5aeac8d4.webp","./assets/8b493fdd05167a210e.webp","./assets/2114a37dc9c61c39b0.webp","./assets/83f61ba971056f7705.webp","./assets/6205f612d30a4d68c5.webp","./assets/ffe91bb552cd890d23.woff2","./assets/aa01966de3f608a765.woff2","./assets/a9c88f6fad7d744fd3.js"];
// Project-scoped cache. Never cache room URLs, signaling, or other games.
const root = self.registration.scope,
  marker = 'breaktide-v3:' + root + ':',
  current = marker + version;
const assets = new Set(files.map((path) => new URL(path, root).href));
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(current);
      await cache.addAll(
        [...assets].map((url) => new Request(url, { mode: 'cors', credentials: 'same-origin' })),
      );
      const page = await fetch(root, { cache: 'reload' });
      if (!page.ok) throw Error('cannot cache entry');
      if (![...assets].every((url) => new URL(url).protocol.startsWith('http'))) throw Error('scheme');
      await cache.put(root, page);
    })(),
  ),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(marker) && k !== current) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (assets.has(req.url)) {
    event.respondWith(
      caches.open(current).then(async (cache) => (await cache.match(req)) || fetch(req)),
    );
  } else if (req.mode === 'navigate' && [root, root + 'index.html'].includes(req.url.split(/[?#]/)[0])) {
    event.respondWith(
      (async () => {
        try {
          const r = await fetch(req);
          if (r.ok) return r;
        } catch {}
        return (await (await caches.open(current)).match(root)) || Response.error();
      })(),
    );
  }
});
