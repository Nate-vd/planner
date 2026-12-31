// Network first so updates show right away; saved copies are used only when offline.
// Sync calls to Supabase always go straight to the network.
const CACHE = 'planner-v10';
const FILES = ['./', 'index.html', 'supabase.js', 'merge.js', 'manifest.json', 'icon-180.png', 'icon-512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.hostname.endsWith('supabase.co')) return;
  const same = url.origin === location.origin;
  e.respondWith(fetch(same ? new Request(e.request, {cache: 'no-cache'}) : e.request)
    .then(r => { if (r.ok || r.type === 'opaque') caches.open(CACHE).then(c => c.put(e.request, r.clone())); return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true})));
});
