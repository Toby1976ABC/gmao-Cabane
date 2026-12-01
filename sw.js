/* Service worker — GMAO Cabane & Cie.
   Sa seule raison d'être : recevoir les notifications quand l'application
   est fermée. Il ne met rien en cache : l'application se recharge depuis
   le réseau, comme avant, et personne ne se retrouve avec une version
   périmée sans le savoir.                                              */

self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { titre: 'GMAO', corps: e.data ? e.data.text() : '' }; }
  const titre = d.titre || 'GMAO — Cabane & Cie';
  e.waitUntil(self.registration.showNotification(titre, {
    body: d.corps || '',
    icon: 'icones/icone-192.png',
    badge: 'icones/badge.png',
    tag: d.ordre ? ('ot-' + d.ordre) : ('gmao-' + (d.id || Date.now())),
    renotify: true,
    requireInteraction: false,
    data: { lien: d.lien || '#/ordres' },
    vibrate: [80, 40, 80],
  }));
});

/* Ouvrir la notification amène sur l'écran concerné, dans l'onglet déjà
   ouvert s'il y en a un — on n'empile pas les fenêtres.                */
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const lien = (e.notification.data && e.notification.data.lien) || '#/ordres';
  e.waitUntil((async () => {
    const fenetres = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const f of fenetres) {
      if (f.url.indexOf(self.registration.scope) === 0) {
        await f.focus();
        f.postMessage({ type: 'aller', lien });
        return;
      }
    }
    await self.clients.openWindow(self.registration.scope + lien);
  })());
});
