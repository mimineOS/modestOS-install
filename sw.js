/* modestOS 11 — service worker
   Toujours la dernière version en ligne ; la copie enregistrée sert seulement hors connexion.
   Le gros fichier index.html n'est réenregistré que s'il a changé sur GitHub. */
const C = 'modestos-11-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(['./installer.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'])).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
const stamp = r => r && (r.headers.get('last-modified') || r.headers.get('etag') || '');
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin || /\.apk$/i.test(u.pathname)) return;
  const key = /\/$|\/index\.html$/.test(u.pathname) ? './index.html' : r;
  e.respondWith((async () => {
    const c = await caches.open(C);
    try {
      const res = await fetch(r);
      if (res && res.ok && res.type === 'basic') {
        const old = await c.match(key);
        if (!old || stamp(old) !== stamp(res) || !stamp(res)) c.put(key, res.clone()).catch(() => {});
      }
      return res;
    } catch (err) {
      return (await c.match(key)) || (await c.match('./index.html')) || Response.error();
    }
  })());
});
