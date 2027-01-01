/* ASALI Project Team Portal – V6.6. The page itself is kept on the phone so that it opens without a connection; data and records waiting to be sent are kept by the page.
   Notifications: the message arrives encrypted, is shown here, and a press opens the Portal at the right section. No project data is stored by this file. */
const C = 'asali-portal-v660';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['./', './index.html', './manifest.webmanifest'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^asali-portal-/.test(k) && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== self.location.origin || /\/(training|hr)\//.test(u.pathname)) return;
  e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./index.html'))));
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (x) { d = { t: 'ASALI', b: '' }; }
  e.waitUntil((async () => {
    await self.registration.showNotification(String(d.t || 'ASALI').slice(0, 160), { body: String(d.b || '').slice(0, 400), icon: './icon-192.png', badge: './badge-96.png', tag: d.tag || d.i || 'asali', renotify: d.k === 'safety', requireInteraction: d.k === 'safety', data: { g: d.g || '', a: d.a || '', i: d.i || '' } });
    try { if (self.navigator.setAppBadge && d.n) await self.navigator.setAppBadge(d.n); } catch (x) { }
    (await self.clients.matchAll({ type: 'window' })).forEach(c => c.postMessage({ a6: 'new' }));
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const d = e.notification.data || {}, h = '#go=' + encodeURIComponent(d.g || '') + '&a=' + encodeURIComponent(d.a || '') + '&n=' + encodeURIComponent(d.i || '');
  e.waitUntil((async () => { const L = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); for (const c of L) { const p = new URL(c.url).pathname; if (p.startsWith(new URL('./', self.location).pathname) && !/\/(training|hr)\//.test(p)) { if (/\/pmo\//.test(p)) { try { const w = await c.navigate('./' + h); if (w) { await w.focus(); return; } } catch (x) { } continue; } await c.focus(); c.postMessage({ a6: 'go', g: d.g, a: d.a, i: d.i }); return; } } await self.clients.openWindow('./' + h); })());
});
