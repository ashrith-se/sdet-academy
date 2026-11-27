// Cache-first for one URL only. The first request goes to the network and is stored.
// Later requests are answered here, with the header x-served-by: service-worker.
const CACHE = 'net-lab-sw';
const URL_PATH = '/api/lab/net/sw-data';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  if (new URL(event.request.url).pathname !== URL_PATH) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(event.request);
      if (hit) {
        const headers = new Headers(hit.headers);
        headers.set('x-served-by', 'service-worker');
        return new Response(await hit.blob(), { status: hit.status, headers });
      }
      const res = await fetch(event.request);
      if (res.ok) await cache.put(event.request, res.clone());
      return res;
    })(),
  );
});
