'use strict';
const CACHE = 'kyle-xu-radar-v4';
const SCOPE = self.registration.scope;
const absolute = name => new URL(name, SCOPE).href;
const SHELL = absolute('index.html');
const SNAPSHOT = absolute('data/snapshot.json');
const ASSETS = ['index.html','app.css','app.js','calculator.js','live-config.js','live.js',
  'english-terms.js','english.js','manifest.webmanifest','icon.svg'].map(absolute);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(url => new Request(url, {cache:'reload'})));
    try {
      await cache.add(new Request(SNAPSHOT, {cache:'reload'}));
    } catch (_) {
      const old = await caches.match(SNAPSHOT);
      if (old?.ok) await cache.put(SNAPSHOT, old);
      // The shell and the local dictionary are usable if a first snapshot is temporarily unavailable.
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key === 'trade-radar-v1' ||
      (key.startsWith('kyle-xu-radar-v') && key !== CACHE)).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function snapshot(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok && (response.headers.get('Content-Type') || '').includes('json')) {
      try { await cache.put(SNAPSHOT, response.clone()); } catch (_) { /* Still serve the response. */ }
      return response;
    }
  } catch (_) { /* Fall back to the last published snapshot. */ }
  const saved = await cache.match(SNAPSHOT);
  if (!saved) return new Response(null, {status:503});
  const headers = new Headers(saved.headers);
  headers.set('X-Radar-Snapshot-Cache', '1');
  return new Response(saved.body, {status:saved.status, headers});
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(SCOPE)) return;
  const plain = url.origin + url.pathname;
  if (plain === SNAPSHOT) {
    event.respondWith(snapshot(request));
  } else if (request.mode === 'navigate' && (plain === SCOPE || plain === SHELL)) {
    // 页面外壳联网优先: 发新版后手机刷新就能拿到, 不被旧缓存卡住; 离线才用缓存
    event.respondWith(fetch(request).then(async response => {
      if (response.ok) {
        const cache = await caches.open(CACHE);
        try { await cache.put(SHELL, response.clone()); } catch (_) {}
      }
      return response;
    }).catch(async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(SHELL)) || Response.error();
    }));
  } else if (ASSETS.includes(plain)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(plain)).then(hit => hit || fetch(request)));
  }
});

