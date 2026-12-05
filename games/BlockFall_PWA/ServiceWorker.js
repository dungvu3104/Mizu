const cacheName = "DefaultCompany-BlockFall-0.1.12-pwa1";
const contentToCache = [
    "Build/BlockFall_PWA.loader.js",
    "Build/BlockFall_PWA.framework.js",
    "Build/BlockFall_PWA.data",
    "Build/BlockFall_PWA.wasm",
    "TemplateData/style.css"
];

self.addEventListener('install', function (e) {
    console.log('[Service Worker] Install');
    // Take over at once instead of waiting for every tab to close.
    self.skipWaiting();
    e.waitUntil((async function () {
      const cache = await caches.open(cacheName);
      console.log('[Service Worker] Caching all: app shell and content');
      await cache.addAll(contentToCache);
    })());
});

self.addEventListener('activate', function (e) {
    e.waitUntil((async function () {
      const keys = await caches.keys();
      await Promise.all(keys.map(function (key) {
        if (key !== cacheName && key.startsWith("DefaultCompany-BlockFall-")) {
          return caches.delete(key);
        }
      }));
      await self.clients.claim();
    })());
});

function isPage(request) {
    return request.mode === 'navigate' || request.url.endsWith('.html') ||
      request.url.endsWith('/') || request.url.endsWith('.webmanifest') ||
      request.url.endsWith('ServiceWorker.js');
}

self.addEventListener('fetch', function (e) {
    if (e.request.method !== 'GET') return;
    e.respondWith((async function () {
      const cache = await caches.open(cacheName);

      // The page itself: always try the network first so a new version shows up.
      if (isPage(e.request)) {
        try {
          const fresh = await fetch(e.request, { cache: 'no-cache' });
          cache.put(e.request, fresh.clone());
          return fresh;
        } catch (err) {
          const cached = await caches.match(e.request);
          if (cached) return cached;
          throw err;
        }
      }

      // Big build files: cache first (the cache name changes every build).
      let response = await caches.match(e.request);
      if (response) { return response; }
      response = await fetch(e.request);
      cache.put(e.request, response.clone());
      return response;
    })());
});
