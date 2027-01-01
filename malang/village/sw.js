/* Only the two public game documents and their enumerated static assets.
   Bump VERSION with every release that changes any precached file. */
'use strict';
const VERSION = '20270101-1';
const ROOT = new URL('./', self.registration.scope);
const PREFIX = 'malang-village:' + ROOT.pathname + ':';
const CACHE = PREFIX + VERSION;
const FILES = [
  './', 'fair.html', 'app.webmanifest', 'icon-192.png', 'icon-512.png', 'share.png',
  'village.css?v=6', 'bake.css?v=8', 'friends.css?v=5', 'family.css?v=6',
  'family.css?v=5', 'ports.css?v=5', 'fair.css?v=7', 'stalls.css?v=6', 'arcade.css?v=6',
  'offline.css?v=1', 'offline.js?v=1',
  'records.js?v=5', 'village-art.js?v=8', 'bake.js?v=8', 'gift-qr.js',
  'village.js?v=9', 'vault.js?v=5', 'family.js?v=8', 'friends.js?v=6', 'ports.js?v=5',
  'credit.js?v=3', 'stalls.js?v=6', 'arcade.js?v=6', 'fair.js?v=10',
  'audio/bgm.mp3', 'audio/bite.mp3', 'audio/dough.mp3', 'audio/oven.mp3',
  'audio/paper.mp3', 'audio/stamp.mp3', 'audio/tap.mp3'
];
const URLS = FILES.map(f => new URL(f, ROOT).href);
const ALLOWED = new Set(URLS);
async function populate() {
  const cache = await caches.open(CACHE);
  const requests = URLS.map(url => new Request(url, {
    cache: 'reload', credentials: 'omit', redirect: 'error'
  }));
  const responses = await Promise.all(requests.map(request => fetch(request)));
  if (responses.some(r => !r.ok || r.type !== 'basic' ||
      /(?:private|no-store)/i.test(r.headers.get('Cache-Control') || ''))) {
    throw new Error('Public game assets unavailable');
  }
  // Each release uses a separate cache. Installation completes only after all
  // response bodies have been stored. A failed install leaves the active worker intact.
  await Promise.all(responses.map((response, i) => cache.put(URLS[i], response)));
  if (!(await ready())) throw new Error('Incomplete game cache');
}
async function ready() {
  const cache = await caches.open(CACHE);
  return (await Promise.all(URLS.map(url => cache.match(url)))).every(Boolean);
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    try { await populate(); }
    catch (error) { await caches.delete(CACHE); throw error; }
  })());
  // A waiting update activates after existing game tabs close.
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  if (!event.source || !event.source.url || !event.source.url.startsWith(ROOT.href)) return;
  if (!['MALANG_STATUS', 'MALANG_REPAIR'].includes(event.data?.type)) return;
  event.waitUntil((async () => {
    let ok = false;
    try {
      if (event.data.type === 'MALANG_REPAIR' && !(await ready())) await populate();
      ok = await ready();
    } catch (_) {}
    event.ports[0]?.postMessage({ready: ok});
  })());
});
async function cachedAudio(request, response) {
  const range = request.headers.get('Range');
  if (!range) return response;
  const match = /^bytes=(\d+)-(\d*)$/.exec(range);
  if (!match) return fetch(request);
  const bytes = await response.arrayBuffer();
  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), bytes.byteLength - 1) : bytes.byteLength - 1;
  if (start > end || start >= bytes.byteLength) {
    return new Response(null, {status: 416, headers: {'Content-Range': 'bytes */' + bytes.byteLength}});
  }
  const headers = new Headers(response.headers);
  headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + bytes.byteLength);
  headers.set('Content-Length', String(end - start + 1));
  headers.set('Accept-Ranges', 'bytes');
  return new Response(bytes.slice(start, end + 1), {status: 206, headers});
}
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== ROOT.origin) return;
  let key;
  if (request.mode === 'navigate') {
    if (url.pathname === ROOT.pathname || url.pathname === ROOT.pathname + 'index.html') key = URLS[0];
    else if (url.pathname === ROOT.pathname + 'fair.html') key = URLS[1];
    else return;
    // Never put query strings or fragments (invites, gifts, identities) into Cache Storage.
  } else {
    if (!ALLOWED.has(url.href)) return;
    key = url.href;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const response = await cache.match(key);
    if (!response) return fetch(request);
    if (key.includes('/audio/') && request.headers.has('Range')) return cachedAudio(request, response);
    return response;
  })());
});
