'use strict';
/* 离线策略:
   - 页面/脚本/样式/图标: cache-first (首次联网打开后离线可用)
   - data/snapshot.json: network-first, 失败用缓存的上次快照 */
const CACHE = 'trade-radar-v1';
const ASSETS = ['./', 'index.html', 'app.css', 'app.js', 'calculator.js',
  'manifest.webmanifest', 'icon.svg', 'data/snapshot.json'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('data/snapshot.json')) {
    e.respondWith(fetch(e.request)
      .then((resp) => {
        const copy = resp.clone();
        caches.open(CACHE).then((c) => c.put('data/snapshot.json', copy));
        return resp;
      })
      .catch(() => caches.match('data/snapshot.json')));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then((hit) =>
    hit || fetch(e.request).then((resp) => {
      const copy = resp.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return resp;
    })));
});
