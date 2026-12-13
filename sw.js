// Guarda la app en el dispositivo para que funcione sin internet.
const VERSION = 'finanzas-v19';
const ARCHIVOS = ['./', './index.html', './index.en.html', './icono-app.png', './manifest.webmanifest', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png', './icons/favicon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // La página: siempre la versión más nueva de internet (sin usar la memoria del navegador); si no hay internet, la copia guardada
  if (req.mode === 'navigate') {
    // Solo la app se guarda como copia (no la página de privacidad ni páginas de error del servidor)
    // index.html es la app en español e index.en.html en inglés
    const esApp = url.origin === location.origin && /\/(index(\.en)?\.html)?$/.test(url.pathname);
    const pagina = /index\.en\.html$/.test(url.pathname) ? './index.en.html' : './index.html';
    const guardada = () => (esApp ? caches.match(pagina) : caches.match(req)).then((hit) => hit || Response.error());
    e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then((r) => {
      if (esApp && r.ok) { const copia = r.clone(); caches.open(VERSION).then((c) => c.put(pagina, copia)); return r; }
      if (esApp && !r.ok) return caches.match(pagina).then((hit) => hit || r);
      return r;
    }).catch(guardada));
    return;
  }
  // Íconos, fuentes y demás: la copia guardada, y si no existe se descarga y se guarda
  if (url.origin === location.origin || url.hostname.endsWith('gstatic.com') || url.hostname.endsWith('googleapis.com')) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => {
      if (r.ok || r.type === 'opaque') { const copia = r.clone(); caches.open(VERSION).then((c) => c.put(req, copia)); }
      return r;
    })));
  }
});
