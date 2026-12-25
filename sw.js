/* KOURA service worker. The version is written at publish time by the admin app,
   so every publish installs a fresh cache and no visitor is left on an old build. */
const VERSION = '29';
const CACHE = 'koura-' + VERSION;
const OFFLINE = '/offline';
const PRECACHE = [
  '/en/',
  '/ar/',
  '/en/web-development/',
  '/ar/web-development/',
  '/en/mobile-apps/',
  '/ar/mobile-apps/',
  '/en/custom-software/',
  '/ar/custom-software/',
  '/en/gym-management-app/',
  '/ar/gym-management-app/',
  '/en/founder/',
  '/ar/founder/',
  '/en/privacy/',
  '/ar/privacy/',
  '/en/terms/',
  '/ar/terms/',
  '/en/ui-ux-design/',
  '/ar/ui-ux-design/',
  '/en/maintenance-support/',
  '/ar/maintenance-support/',
  '/en/qoura/',
  '/ar/qoura/',
  '/en/blog/',
  '/ar/blog/',
  '/en/blog/custom-software-egypt/',
  '/ar/blog/custom-software-egypt/',
  OFFLINE,
  '/assets/css/style.css',
  '/assets/js/main.js',
  '/assets/js/pwa.js',
  '/assets/img/badge-64.png',
  '/assets/img/mark.png',
  '/assets/img/founder.webp',
  '/assets/img/qoura-logo.webp',
  '/manifest-en.webmanifest',
  '/manifest-ar.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  // One failure must not empty the whole precache, so each file is cached on its own.
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(PRECACHE.map((url) => cache.add(url).catch(() => {})))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'version') {
    event.source && event.source.postMessage({ type: 'version', version: VERSION });
  }
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/cdn-cgi/') === 0) return;

  // Pages: always try the network first, so a publish shows up on the next load.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      }).catch(() =>
        caches.match(request, { ignoreSearch: true })
          .then((hit) => hit || caches.match(OFFLINE))
          .then((hit) => hit || new Response('', { status: 504, statusText: 'offline' }))
      )
    );
    return;
  }

  // Assets: exact URL first, so a published build's ?v= file is never answered
  // by an older copy cached under the same path. Misses go to the network and are
  // stored under the exact URL; only if that fails do we fall back to any copy of
  // the same path, which is what makes the site work with the network off.
  if (/\.(css|js|png|jpe?g|webp|svg|woff2?|webmanifest)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then((hit) => {
        if (hit) return hit;
        return fetch(request).then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        }).catch(() => caches.match(request, { ignoreSearch: true }));
      })
    );
  }
});
