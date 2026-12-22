/* HAIRMA Service Worker — App Shell Only (Strict Privacy & Security Guardrails) */
const CACHE_VERSION = 'hairma-shell-v1.0.0';
const CORE_SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './offline.html',
  './supabase-config.js',
  './icons/icon.svg',
  './icons/maskable-icon.svg'
];

const OPTIONAL_ICON_ASSETS = [
  './icons/icon-72.png',
  './icons/icon-96.png',
  './icons/icon-128.png',
  './icons/icon-144.png',
  './icons/icon-152.png',
  './icons/icon-192.png',
  './icons/icon-384.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png'
];

function isSensitiveOrDynamicRequest(request) {
  if (request.method !== 'GET') return true;
  if (request.headers.get('Authorization')) return true;

  const url = new URL(request.url);
  const path = url.pathname.toLowerCase();
  const full = url.href.toLowerCase();

  if (url.origin !== self.location.origin) {
    const isFontAsset =
      url.hostname.includes('fonts.googleapis.com') ||
      url.hostname.includes('fonts.gstatic.com');
    if (!isFontAsset) return true;
  }

  const forbiddenPatterns = [
    '/admin', '/api/', '/auth/', '/rest/v1/', '/storage/v1/',
    'supabase', 'assessment', 'report', 'patient', 'health',
    'order', 'customer', 'token', 'password', 'login'
  ];

  return forbiddenPatterns.some((pattern) => path.includes(pattern) || full.includes(pattern));
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    await cache.addAll(CORE_SHELL_ASSETS);
    await Promise.allSettled(OPTIONAL_ICON_ASSETS.map((asset) => cache.add(asset)));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (isSensitiveOrDynamicRequest(request)) {
    if (request.mode === 'navigate') {
      event.respondWith(
        fetch(request).catch(() => caches.match('./offline.html'))
      );
    }
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        return await fetch(request);
      } catch (err) {
        const cachedIndex = await caches.match('./index.html');
        return cachedIndex || caches.match('./offline.html');
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_VERSION);
    const cached = await cache.match(request);
    if (cached) {
      fetch(request).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          cache.put(request, res.clone());
        }
      }).catch(() => {});
      return cached;
    }
    try {
      const networkRes = await fetch(request);
      if (networkRes && networkRes.ok && networkRes.type === 'basic') {
        cache.put(request, networkRes.clone());
      }
      return networkRes;
    } catch (err) {
      return caches.match('./offline.html');
    }
  })());
});