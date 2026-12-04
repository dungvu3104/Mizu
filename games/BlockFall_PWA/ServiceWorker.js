const cacheName = "DefaultCompany-BlockFall-0.1.8-pwa1";
const contentToCache = [
    "Build/BlockFall_PWA.loader.js",
  "Build/BlockFall_PWA.framework.js",
  "Build/BlockFall_PWA.data",
  "Build/BlockFall_PWA.wasm",
    "TemplateData/style.css"

];

self.addEventListener('install', function (e) {
    console.log('[Service Worker] Install');
    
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

self.addEventListener('fetch', function (e) {
    e.respondWith((async function () {
      let response = await caches.match(e.request);
      console.log(`[Service Worker] Fetching resource: ${e.request.url}`);
      if (response) { return response; }

      response = await fetch(e.request);
      const cache = await caches.open(cacheName);
      console.log(`[Service Worker] Caching new resource: ${e.request.url}`);
      cache.put(e.request, response.clone());
      return response;
    })());
});
