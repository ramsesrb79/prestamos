// La app web ya no está disponible (RB Finanzas ahora es una app de la App Store).
// Este archivo desactiva la versión que alguien tuviera instalada y borra lo que guardó para funcionar sin internet.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k))))
    .then(() => self.registration.unregister())
    .then(() => self.clients.matchAll()).then((cs) => cs.forEach((c) => c.navigate(c.url))));
});
