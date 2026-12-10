// Retires the previous admin PWA worker and removes its cached storefront.
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      caches.keys().then((keys) => Promise.all(
        keys.filter((key) => key.indexOf('croosfaithdevotion-admin-') === 0).map((key) => caches.delete(key))
      )),
      self.registration.unregister()
    ]).then(() => self.clients.claim())
  );
});
