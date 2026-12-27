const version = 'cgengokyo-cache-v3';
const shell = ['./','index.html','en-US/','en-US/index.html','offline.html','invoice.html',
  'terms.html','notification.html','inquiry.html','index.js','locales.js','style.css',
  'favicon.svg','app.webmanifest'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(shell)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all(['cgengokyo-cache-v1','cgengokyo-cache-v2'].map(key => caches.delete(key))).then(() => self.clients.claim()));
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
