// Generated into sw.js by npm run build.
const prefix = 'watashi-no-atelier-pwa-';
const revision = prefix + '__VERSION__';
const files = __FILES__;
const scope = self.registration.scope;
const urls = files.map(file => new URL(file, scope).href);
const precached = new Set(urls);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(revision).then(cache => cache.addAll(urls.map(url => new Request(url, {cache: 'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(prefix) && key !== revision).map(key => caches.delete(key)))));
});
self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const url = new URL(request.url);
  if (request.mode === 'navigate') {
    const index = new URL('index.html', scope);
    if (url.pathname !== new URL(scope).pathname && url.pathname !== index.pathname) return;
    event.respondWith(caches.open(revision).then(cache => cache.match(index.href)).then(response => response || fetch(request)));
  } else if (precached.has(url.href)) {
    event.respondWith(caches.open(revision).then(cache => cache.match(request)).then(response => response || fetch(request)));
  }
});
