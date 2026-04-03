/*
 * Service Worker for AIReminder.
 * Handles background notifications and offline capabilities.
 */

const CACHE_NAME = 'aireminder-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.ico',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});

// Handle background notification checks
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'check-reminders') {
    event.waitUntil(checkRemindersAndNotify());
  }
});

self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'Reminder';
  const options = {
    body: data.body || 'You have an upcoming reminder.',
    icon: '/icon-192.png',
    badge: '/badge-72.png',
    data: data.url || '/',
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data)
  );
});

/**
 * Check for upcoming reminders in IndexedDB and fire local notifications.
 * Note: Due to browser security, this is simplified. 
 * A more robust PWA uses FCM/Push API or Periodic Sync if supported.
 */
async function checkRemindersAndNotify() {
  // Logic to query IndexedDB would go here. 
  // In a standard PWA, the app schedules notifications via the Notification API
  // or the Push API.
}
