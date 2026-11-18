/**
 * The website version of Margin's alerts. Same functions as
 * notifications.ts, so the rest of the app doesn't change.
 *
 * A website can't schedule alerts on the phone by itself, so they go
 * through Margin's reminder service (push-server/):
 * - Daily reminder: the app plans the next week of reminder times exactly
 *   as on the phone (skipping days already practised) and sends them to
 *   the service. At each time, the service wakes the browser, and
 *   public/sw.js shows "Today's question is ready".
 * - "Now, write.": when thinking starts, the app sends the moment it ends.
 *   The wake-up says which one it is ("thinking" or "daily"), locked so
 *   only this browser can read it. The app also leaves the end time where
 *   sw.js can read it, as a fallback.
 *
 * On iPhone, this only works once Margin is added to the Home Screen and
 * opened from there (Apple's rule). In a Safari tab there's no reminder;
 * Settings explains how to add it.
 *
 * "Your week in Margin" is phone-only.
 */
import { PUSH_PUBLIC_KEY, PUSH_SERVER_URL } from '@/config';

const canPush =
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  'PushManager' in window &&
  'Notification' in window;

const appleTouchDevice =
  typeof navigator !== 'undefined' &&
  (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));

/** Whether this browser can get daily reminders. */
export const REMINDERS_AVAILABLE = canPush && PUSH_SERVER_URL !== null;

/** iPhone in a Safari tab: reminders only work from the Home Screen. */
export const REMINDERS_NEED_HOME_SCREEN =
  !REMINDERS_AVAILABLE && appleTouchDevice && PUSH_SERVER_URL !== null;

let registration: ServiceWorkerRegistration | null = null;
/** The last plan sent, so reopening the app doesn't resend the same one. */
let lastSent: string | null = null;

/** Call once when the app starts. */
export function setUpNotifications(): void {
  if (!REMINDERS_AVAILABLE) return;
  navigator.serviceWorker
    .register('/sw.js')
    .then((ready) => {
      registration = ready;
    })
    .catch(() => {});
}

/**
 * Asks to send reminders (the browser shows "Allow notifications?" the
 * first time). Call it first thing in a tap: browsers only ask then.
 * Returns whether reminders can be sent. Never throws.
 */
export async function requestReminderPermission(): Promise<boolean> {
  if (!REMINDERS_AVAILABLE) return false;
  try {
    const ready = registration ?? (await navigator.serviceWorker.ready);
    await ready.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: fromBase64url(PUSH_PUBLIC_KEY),
    });
    return true;
  } catch (error) {
    // They said no, or said no before.
    if (__DEV__) console.warn('Reminder permission:', error);
    return false;
  }
}

/**
 * At "Start": asks to send alerts the first time (like the phone app), so
 * "Now, write." can arrive if they leave Margin while thinking.
 */
export async function ensureNotificationPermission(): Promise<boolean> {
  if (!REMINDERS_AVAILABLE) return false;
  if (Notification.permission === 'granted') return requestReminderPermission();
  // Ask only once here (Settings can always ask again), never every day.
  if (Notification.permission === 'denied' || askedAtStart()) return false;
  return requestReminderPermission();
}

const ASKED_AT_START = 'margin-asked-alerts';

/** Whether we've already asked at "Start" (and remembers that we have now). */
function askedAtStart(): boolean {
  try {
    if (localStorage.getItem(ASKED_AT_START)) return true;
    localStorage.setItem(ASKED_AT_START, '1');
  } catch {
    // No storage: just ask.
  }
  return false;
}

/** Sends the next reminder times to Margin's reminder service. Never throws. */
export async function scheduleDailyReminders(times: Date[]): Promise<void> {
  await sendPlan(times.map((time) => time.getTime()));
}

/** Cancels the planned reminders. Never throws. */
export async function cancelDailyReminders(): Promise<void> {
  await sendPlan([]);
}

async function sendPlan(times: number[]): Promise<void> {
  if (!REMINDERS_AVAILABLE || !PUSH_SERVER_URL) return;
  try {
    const ready = registration ?? (await navigator.serviceWorker.getRegistration());
    const subscription = await ready?.pushManager.getSubscription();
    if (!subscription) return; // never allowed: nothing planned, nothing to cancel
    // No reminders without permission (e.g. turned off in Settings).
    const plan = Notification.permission === 'granted' ? times : [];
    const body = JSON.stringify({ ...address(subscription), times: plan });
    if (body === lastSent) return;
    const response = await fetch(`${PUSH_SERVER_URL}/reminders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    });
    if (response.ok) lastSent = body;
  } catch {
    // Offline or the service is down: the next app open tries again.
  }
}

/** Where sw.js looks to tell "Now, write." from the daily reminder. */
const ALERT_CACHE = 'margin-alerts';
const THINKING_ENDS = '/thinking-ends';

/** "Now, write." when thinking ends. Never throws. */
export async function scheduleThinkingDoneAlert(at: Date): Promise<void> {
  try {
    const cache = await caches.open(ALERT_CACHE);
    await cache.put(THINKING_ENDS, new Response(String(at.getTime())));
  } catch {
    // No storage: the wake-up will show the daily words instead.
  }
  await sendAlert(at.getTime());
}

/** Cancels "Now, write." (stopped, or saved early). Never throws. */
export async function cancelThinkingDoneAlert(): Promise<void> {
  try {
    const cache = await caches.open(ALERT_CACHE);
    await cache.delete(THINKING_ENDS);
  } catch {
    // Nothing stored: fine.
  }
  await sendAlert(null);
}

async function sendAlert(at: number | null): Promise<void> {
  if (!REMINDERS_AVAILABLE || !PUSH_SERVER_URL) return;
  try {
    if (Notification.permission !== 'granted') return;
    const ready = registration ?? (await navigator.serviceWorker.getRegistration());
    const subscription = await ready?.pushManager.getSubscription();
    if (!subscription) return;
    await fetch(`${PUSH_SERVER_URL}/alert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...address(subscription), at }),
    });
  } catch {
    // Offline or the service is down: no alert this time.
  }
}

/**
 * Where to send the wake-up, plus the browser's two keys, so the service
 * can lock a short message ("thinking" or "daily") that only this browser
 * can read. iPhones need that to show the alert reliably.
 */
function address(subscription: PushSubscription) {
  const { keys } = subscription.toJSON();
  return { endpoint: subscription.endpoint, keys };
}

// Phone-only: nothing to do on the website.
export async function scheduleWeeklyRecap(_at: Date, _pageCount: number): Promise<void> {}

/** The key as bytes, which every browser accepts. */
function fromBase64url(value: string): Uint8Array<ArrayBuffer> {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}
