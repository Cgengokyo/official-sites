const version = 'cgengokyo-cache-v2';
const shell = ['./','index.html','en-US/','en-US/index.html','offline.html','invoice.html',
  'terms.html','notification.html','inquiry.html','index.js','locales.js','style.css','bering.webp',
  'emblem.svg','app.webmanifest','world.js','vendor/three.min.js','sky.webp'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(shell)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.delete('cgengokyo-cache-v1').then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    try {
      const response = await fetch(request);
      if (response.status === 200) cache.put(request, response.clone()).catch(console.warn);
      return response;
    } catch {
      return await cache.match(request) ||
        (request.mode === 'navigate' ? cache.match('offline.html') : Response.error());
    }
  })());
});
