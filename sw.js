// Service worker: guarda la app en el teléfono para que abra sin internet.
// Estrategia: responde con lo guardado y, en paralelo, baja la versión nueva
// para la próxima vez que se abra (así una actualización llega sola).
const CACHE = 'mi-gym-v1';
const SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  const network = fetch(req).then(async res => {
    if (res.ok) (await caches.open(CACHE)).put(req, res.clone());
    return res;
  });

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(cached => cached || network));
  event.waitUntil(network.then(() => {}, () => {}));
});
