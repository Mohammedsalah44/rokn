const CACHE_NAME = 'rukn-al-riyadh-v2';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/assets/logo.webp',
  '/assets/hero.webp',
  '/assets/truck.webp',
  '/assets/packing.webp',
  '/assets/furniture.webp'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Use cache.addAll but catch errors to prevent SW install from failing completely
      return cache.addAll(ASSETS).catch(err => {
        console.warn('Some assets failed to cache during install:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  // Only handle local GET requests to prevent breaking external APIs or non-GET requests
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) {
    return;
  }

  e.respondWith(
    caches.match(e.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      
      return fetch(e.request).then((networkResponse) => {
        // Cache successful responses from our own origin
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(e.request, responseClone);
          });
        }
        return networkResponse;
      }).catch(() => {
        // Let it fail naturally without breaking the browser fetch cycle
      });
    })
  );
});
