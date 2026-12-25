self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil(Promise.all([self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(c => c.forEach(x => x.postMessage('push'))), self.registration.showNotification(new URL(self.location.href).searchParams.get('role') === 'admin' ? 'Kingdom 관리자' : 'Kingdom Driver', { body: 'Booking update. Tap to open. / 予約の更新 / 예약 변경', icon: new URL(self.location.href).searchParams.get('role') === 'admin' ? '/admin-192.png' : '/driver-192.png', tag: 'kt', renotify: true, requireInteraction: true, silent: false, vibrate: [700, 200, 700, 200, 700, 200, 700] })])));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const role = new URL(self.location.href).searchParams.get('role') === 'admin' ? '/admin' : '/driver';
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(c => { const w = c.find(x => new URL(x.url).pathname === role); return w ? w.focus() : self.clients.openWindow(role); }));
});
