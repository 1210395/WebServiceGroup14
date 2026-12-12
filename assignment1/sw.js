/**
 * Offline support. A prayer-times page is most needed exactly where the signal
 * is worst, so the shell is cached outright and the API answers are served from
 * cache first and refreshed behind the reader.
 *
 * Serving a stale day's times would be worse than showing nothing, but the
 * prayer URLs carry the date in the path, so yesterday's answer lives under a
 * different key and can never be mistaken for today's.
 */

const VERSION = 'v38';
const CACHE = 'hilal-shell-' + VERSION;
const DATA_CACHE = 'hilal-data-' + VERSION;

const SHELL = [
  './',
  'index.html',
  'privacy.html',
  'styles.css?v=38',
  'assets/fonts.css?v=38',
  'js/app.js?v=38',
  'js/motion.js?v=38',
  'js/api.js?v=38',
  'js/clock.js?v=38',
  'js/i18n.js?v=38',
  'js/ics.js?v=38',
  'js/dial.js?v=38',
  'js/notify.js?v=38',
  'js/compass.js?v=38',
  'assets/favicon.svg',
  'assets/mark.svg',
  'assets/lattice.svg',
  'assets/icon-192.png',
  'assets/fonts/ibm-plex-sans-arabic-400-latin.woff2',
  'assets/fonts/ibm-plex-sans-arabic-400-arabic.woff2',
  'assets/fonts/ibm-plex-sans-arabic-700-latin.woff2',
  'assets/fonts/ibm-plex-sans-arabic-700-arabic.woff2',
  'assets/fonts/amiri-400-arabic.woff2',
  'assets/fonts/fraunces-300-700-latin.woff2',
  'assets/img/alley-900.webp',
  'assets/img/alley-1600.webp',
  'assets/img/star-900.webp',
  'assets/img/star-1600.webp',
  'manifest.webmanifest',
];

const API_HOSTS = [
  'api.aladhan.com',
  'api.alquran.cloud',
  'api.open-meteo.com',
  'nominatim.openstreetmap.org',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      // One bad URL would reject addAll and leave the worker uninstalled, so
      // each file is added on its own and a miss is survivable.
      .then((cache) => Promise.all(SHELL.map((url) => cache.add(url).catch(() => null))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE && key !== DATA_CACHE).map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

async function staleWhileRevalidate(request) {
  const cache = await caches.open(DATA_CACHE);
  const cached = await cache.match(request);
  const fresh = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);
  if (cached) {
    fresh.catch(() => null);
    return cached;
  }
  const response = await fresh;
  if (response) return response;
  return new Response(JSON.stringify({ code: 503, status: 'OFFLINE', data: null }), {
    status: 503,
    headers: { 'Content-Type': 'application/json' },
  });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (API_HOSTS.includes(url.hostname)) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  if (url.origin !== location.origin) return;

  // The document itself goes to the network first so a deploy is picked up,
  // with the cached copy as the offline fallback.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Only a real page is worth keeping. Caching a 404 or a 5xx would hand
          // that same error back offline, long after the address started working.
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request).then((hit) => hit || caches.match('index.html'))),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((hit) => hit || fetch(request).then((response) => {
      if (response.ok && url.origin === location.origin) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy));
      }
      return response;
    })),
  );
});

// The page asks for a reminder; the worker is what survives a backgrounded tab
// long enough to show it.
self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type !== 'remind') return;
  const delay = Number(data.inMs);
  if (!Number.isFinite(delay) || delay <= 0) return;
  setTimeout(() => {
    self.registration.showNotification(data.title || 'Hilal', {
      body: data.body || '',
      icon: 'assets/icon-192.png',
      badge: 'assets/icon-192.png',
      tag: data.tag || 'hilal-reminder',
      lang: data.lang || 'en',
      dir: data.lang === 'ar' ? 'rtl' : 'ltr',
      requireInteraction: false,
    });
  }, delay);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window' }).then((windows) => {
    const open = windows.find((w) => w.url.includes(location.origin));
    if (open) return open.focus();
    return self.clients.openWindow('./');
  }));
});
