const VERSION = 'react-1';
const CACHE = `koura-${VERSION}`;
const OFFLINE = '/offline.html';
const PRECACHE = [
  '/ar/',
  '/ar/web-development/',
  '/ar/mobile-apps/',
  '/ar/custom-software/',
  '/ar/gym-management-app/',
  '/ar/ui-ux-design/',
  '/ar/maintenance-support/',
  '/ar/educational-platform/',
  '/ar/qoura/',
  '/ar/founder/',
  '/ar/blog/',
  '/ar/blog/custom-software-egypt/',
  '/ar/blog/gym-management-software/',
  '/ar/blog/website-cost-egypt/',
  '/ar/privacy/',
  '/ar/terms/',
  OFFLINE,
  '/manifest-ar.webmanifest',
  '/assets/img/badge-64.png',
  '/assets/img/mark.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(PRECACHE.map((url) => cache.add(url).catch(() => undefined))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then((response) => {
        if (response?.ok) {
          caches.open(CACHE).then((cache) => cache.put(request, response.clone())).catch(() => undefined);
        }
        return response;
      }).catch(() =>
        caches.match(request, { ignoreSearch: true })
          .then((hit) => hit || caches.match(OFFLINE))
          .then((hit) => hit || new Response('', { status: 504, statusText: 'offline' })),
      ),
    );
    return;
  }

  if (/\.(css|js|png|jpe?g|webp|svg|woff2?|webmanifest)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then((hit) =>
        hit || fetch(request).then((response) => {
          if (response?.ok) {
            caches.open(CACHE).then((cache) => cache.put(request, response.clone())).catch(() => undefined);
          }
          return response;
        }).catch(() => caches.match(request, { ignoreSearch: true })),
      ),
    );
  }
});
