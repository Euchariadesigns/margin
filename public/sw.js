/**
 * Margin's service worker (website only): shows the daily reminder.
 *
 * Margin's reminder service (push-server/) sends an empty "wake up" at the
 * reminder time; this turns it into the notification. Keep the words in
 * sync with DAILY_REMINDER_TEXT in src/lib/notifications.ts.
 *
 * Every wake-up must show a notification: iPhones turn notifications off
 * for websites that receive one without showing anything.
 */
const REMINDER = {
  title: 'Today’s question is ready',
  body: 'Take a few quiet minutes with it.',
};

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  event.waitUntil(
    self.registration.showNotification(REMINDER.title, {
      body: REMINDER.body,
      icon: '/icon-192.png',
      tag: 'daily-reminder', // a new one replaces yesterday's if it's still there
      data: { url: '/' },
    }),
  );
});

// Tapping it opens Margin (or brings it to the front) on Practice.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/';
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const open = windows.find((client) => 'focus' in client);
      if (open) {
        await open.focus();
        return;
      }
      await self.clients.openWindow(url);
    })(),
  );
});
