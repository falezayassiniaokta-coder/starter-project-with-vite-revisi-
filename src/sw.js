self.addEventListener('install', (evt) => {
    evt.waitUntil(self.skipWaiting());
  });
  self.addEventListener('activate', (evt) => {
    evt.waitUntil(clients.claim());
  });
  self.addEventListener('push', (evt) => {
    let payload = {};
    try {
      payload = evt.data ? evt.data.json() : {};
    } catch (err) {
      console.warn('Push event payload tidak valid JSON');
    }
  
    const notifTitle = payload.title ?? 'Notifikasi Story';
    const notifOptions = payload.options ?? {
      body: 'Ada pesan baru dari aplikasi story.',
    };
  
    evt.waitUntil(
      registration.showNotification(notifTitle, notifOptions)
    );
  });
  