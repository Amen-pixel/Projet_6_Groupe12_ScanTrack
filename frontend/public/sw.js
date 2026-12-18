/* Service worker ScanTrack (PWA) — volontairement prudent :
   - jamais de mise en cache de l'API (/api) ni des pages connectées
     (dashboard, qr, historique, statistiques, profil) ;
   - les pages de scan (/r/…) ne sont JAMAIS interceptées : ce sont des
     redirections/crédentiels côté backend, le service worker ne doit
     pas s'en mêler (sinon QR cassés) ;
   - seules les ressources statiques Vite (/assets), images et polices
     sont mises en cache ; navigation hors ligne -> page minimale. */
var CACHE = 'scantrack-pwa-v1';

self.addEventListener('install', function (event) {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;

  var url = new URL(request.url);

  // API, scans et pages connectées : réseau uniquement, jamais de cache
  var p = url.pathname;
  if (p.startsWith('/api') || p.startsWith('/r/') ||
      p === '/dashboard' || p === '/qr' || p.startsWith('/qr/') ||
      p === '/historique' || p === '/statistiques' || p === '/profil') {
    return;
  }

  // Statiques same-origin (Vite /assets, images) : cache d'abord, réseau en réserve
  if (url.origin === self.location.origin &&
      (p.startsWith('/assets') || p.endsWith('.png') || p.endsWith('.ico') || p.endsWith('.svg'))) {
    event.respondWith(
      caches.match(request).then(function (hit) {
        if (hit) return hit;
        return fetch(request).then(function (res) {
          if (res.ok) {
            var clone = res.clone();
            caches.open(CACHE).then(function (c) { c.put(request, clone); });
          }
          return res;
        });
      })
    );
    return;
  }

  // Navigations publiques (accueil, login, register) : réseau d'abord,
  // repli « hors ligne » plutôt qu'une erreur brute
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(function () {
        return new Response(
          '<!doctype html><html lang="fr"><head><meta charset="utf-8">' +
            '<meta name="viewport" content="width=device-width, initial-scale=1">' +
            '<title>ScanTrack</title></head><body style="font-family:system-ui;text-align:center;padding:3rem 1rem">' +
            '<h1>ScanTrack</h1><p>Vous êtes hors ligne. Vérifiez votre connexion puis réessayez.</p></body></html>',
          { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
        );
      })
    );
  }
});
