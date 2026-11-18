/**
 * Margin's service worker (website only): shows Margin's alerts.
 *
 * Margin's reminder service (push-server/) sends a "wake up" at the right
 * time, carrying one word: "thinking" or "daily". This turns it into the
 * notification:
 * - "thinking": "Now, write.",
 * - "daily": the daily reminder.
 * An older wake-up with no word falls back to the end time the website
 * leaves in the "margin-alerts" cache when thinking starts.
 * Keep the words in sync with src/lib/notifications.ts.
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

const THINKING_DONE = {
  title: 'Now, write.',
  body: 'Your thinking time is over. Open your notebook and write your answer.',
};
/** How close to the end of thinking a wake-up counts as "Now, write.". */
const THINKING_WINDOW = 5 * 60 * 1000;

self.addEventListener('push', (event) => {
  event.waitUntil(
    (async () => {
      const kind = kindOf(event);
      if (kind === 'thinking' || (kind === null && (await thinkingJustEnded()))) {
        await forgetThinkingEnd();
        await self.registration.showNotification(THINKING_DONE.title, {
          body: THINKING_DONE.body,
          icon: '/icon-192.png',
          tag: 'thinking-done',
          data: { url: '/session' },
        });
        return;
      }
      await self.registration.showNotification(REMINDER.title, {
        body: REMINDER.body,
        icon: '/icon-192.png',
        tag: 'daily-reminder', // a new one replaces yesterday's if it's still there
        data: { url: '/' },
      });
    })(),
  );
});

/** "thinking", "daily", or null for an empty wake-up. */
function kindOf(event) {
  try {
    const kind = event.data && event.data.json().kind;
    return kind === 'thinking' || kind === 'daily' ? kind : null;
  } catch {
    return null;
  }
}

async function forgetThinkingEnd() {
  try {
    const cache = await caches.open('margin-alerts');
    await cache.delete('/thinking-ends');
  } catch {
    // Nothing stored: fine.
  }
}

/** Was thinking due to end around now? */
async function thinkingJustEnded() {
  try {
    const cache = await caches.open('margin-alerts');
    const saved = await cache.match('/thinking-ends');
    if (!saved) return false;
    const endsAt = Number(await saved.text());
    return Math.abs(Date.now() - endsAt) <= THINKING_WINDOW;
  } catch {
    return false;
  }
}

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
