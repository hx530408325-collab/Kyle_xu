/* 外贸 SOHO 刷题宝典离线缓存 */
const CACHE_PREFIX = 'soho-quiz:' + self.registration.scope + ':';
const CACHE_NAME = CACHE_PREFIX + 'v4';
const CORE_ASSETS = [
  './index.html', './styles.css', './glossary-tips.js',
  './questions-p1.js', './questions-p2.js', './questions-p3.js',
  './questions-p4.js', './questions-p5.js', './questions-p6.js',
  './app.js', './manifest.json', './icon.svg'
];
const ASSET_URLS = new Set(CORE_ASSETS.map(function (p) { return new URL(p, self.registration.scope).href; }));
self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE_NAME).then(function (cache) {
    return cache.addAll(CORE_ASSETS.map(function (p) { return new Request(p, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) {
      return k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE_NAME;
    }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }).then(function () {
    return self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
  }).then(function (clients) {
    clients.forEach(function (client) { client.postMessage({ type: 'SOHO_OFFLINE_READY' }); });
  }));
});
self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin || url.href.indexOf(self.registration.scope) !== 0) return;
  var isHome = url.href === self.registration.scope;
  var key = isHome ? new URL('./index.html', self.registration.scope).href : url.href;
  if (!ASSET_URLS.has(key)) return;
  event.respondWith(caches.open(CACHE_NAME).then(function (cache) {
    return cache.match(key).then(function (cached) { return cached || fetch(event.request); });
  }));
});
