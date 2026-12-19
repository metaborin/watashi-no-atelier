// Generated into sw.js by npm run build.
const prefix = 'watashi-no-atelier-pwa-';
const revision = prefix + 'd7536fe16345be04';
const files = ["./","index.html","manifest.webmanifest","icons/atelier-192.png","icons/atelier-512.png","style.css?v=6","study.css?v=3","gifts.css?v=3","shop.css?v=4","daily.css?v=7","weekly.css?v=7","monthly.css?v=8","annual.css?v=8","crown-shop.css?v=10","src/questions.js","src/lessons/catalog.js","src/lessons/kanji.js","src/lessons/japanese3.js","src/lessons/japanese4.js","src/lessons/math.js","src/lessons/science.js","src/lessons/social3.js","src/lessons/social4.js","src/study.js?v=4","src/daily.js?v=5","src/sets.js?v=10","src/weekly.js?v=7","src/monthly.js?v=7","src/annual.js?v=8","src/shop.js?v=5","src/crown-shop.js?v=10","src/game.js?v=11","src/art.js?v=10","src/figures.js","src/japan.js","src/diagrams.js","src/study-view.js?v=5","src/gifts.js?v=5","src/shop-view.js?v=5","src/daily-view.js?v=7","src/sets-view.js?v=8","src/weekly-view.js?v=7","src/monthly-view.js?v=8","src/annual-view.js?v=10","src/crown-shop-view.js?v=10","src/app.js?v=13","assets/berrycafe.webp","assets/coralhall.webp","assets/crownhair.webp","assets/crownmats.webp","assets/crownpins.webp","assets/crownroom.webp","assets/dolls.webp","assets/dolls10.webp","assets/dolls11.webp","assets/dolls12.webp","assets/dolls13.webp","assets/dolls14.webp","assets/dolls2.webp","assets/dolls3.webp","assets/dolls4.webp","assets/dolls5.webp","assets/dolls6.webp","assets/dolls7.webp","assets/dolls8.webp","assets/dolls9.webp","assets/extras.webp","assets/furniture.webp","assets/garden.webp","assets/hobbies.webp","assets/leafloft.webp","assets/lounge.webp","assets/moonhall.webp","assets/night.webp","assets/patisserie.webp","assets/room.webp","assets/salon.webp","assets/salon2.webp","assets/salon3.webp","assets/salon4.webp","assets/salon5.webp","assets/salon6.webp","assets/salon7.webp","assets/seasonfirst.webp","assets/seasonlast.webp","assets/storybook.webp","assets/studio.webp","assets/treasures.webp","assets/trophy.webp","assets/weekdream.webp","assets/weekroom.webp","assets/yearbook.webp","icons/atelier-192.png?v=2","icons/atelier-512.png?v=2"];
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
