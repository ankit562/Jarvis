const CACHE_NAME = 'jarvisaiassist-cache-v1';
const urlsToCache = [
  '/',
  './index.html',
  './manifest.json',
  './vite.svg',
  './icon-192x192.png',
  './icon-512x512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('Opened cache');
      // Use a more resilient caching strategy for the app shell.
      // External resources will be cached by the fetch handler on demand.
      return cache.addAll(urlsToCache).catch(err => {
        console.warn('Could not cache all app shell files. Offline mode might not work correctly.', err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      // Cache hit - return response
      if (response) {
        return response;
      }

      // Not in cache, go to network
      return fetch(event.request).then(response => {
          // Check if we received a valid response and it's not a POST request (to avoid caching API calls)
          if (!response || response.status !== 200 || response.type !== 'basic' && !response.url.startsWith('https://aistudiocdn.com')) {
            return response;
          }

          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then(cache => {
              cache.put(event.request, responseToCache);
          });
          
          return response;
        }
      ).catch(err => {
          console.error('Fetch failed:', err);
          // When offline, a fetch for a non-cached resource will fail.
          // You might want to return a custom offline page here.
          throw err;
      });
    })
  );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});