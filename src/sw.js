// Service Worker versi kamu

self.addEventListener('install', (event) => {
  console.log('[SW] Installing service worker...');
  // Skip waiting supaya SW langsung aktif
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  console.log('[SW] Service worker aktif.');
  // Ambil alih semua tab yang terbuka
  event.waitUntil(self.clients.claim());
});

// Handler untuk notifikasi push
self.addEventListener('push', (event) => {
  let data = {};

  try {
    // Parsing data push (harus JSON)
    data = event.data ? event.data.json() : {};
  } catch (err) {
    console.error('[SW] Gagal parsing payload push:', err);
  }

  const title = data.title || 'Cerita Baru!';
  const options = {
    body: data.body || 'Ada update baru dari Cerita Dicoding.',
    icon: data.icon || 'assets/icons/app-icon-192.png',
    badge: data.badge || 'assets/icons/app-icon-96.png',
    data: data.url || '/',
    vibrate: [200, 100, 200],
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// Ketika user klik notifikasi
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const targetUrl = event.notification.data || '/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(targetUrl) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
