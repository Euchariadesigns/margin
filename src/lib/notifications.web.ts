/**
 * The website version of Margin's alerts. Same functions as
 * notifications.ts, so the rest of the app doesn't change.
 *
 * A website can't schedule alerts on the phone by itself, so only the
 * daily reminder works here, through Margin's reminder service
 * (push-server/):
 * - The app plans the next week of reminder times exactly as on the phone
 *   (skipping days already practised) and sends them to the service.
 * - At each time, the service wakes the browser, and public/sw.js shows
 *   "Today's question is ready".
 *
 * On iPhone, this only works once Margin is added to the Home Screen and
 * opened from there (Apple's rule). In a Safari tab there's no reminder;
 * Settings explains how to add it.
 *
 * The "Now, write." and "Your week in Margin" alerts are phone-only.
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

/** On the website, nothing asks at "Start thinking": that alert is phone-only. */
export async function ensureNotificationPermission(): Promise<boolean> {
  return REMINDERS_AVAILABLE && Notification.permission === 'granted';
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
    const body = JSON.stringify({ endpoint: subscription.endpoint, times: plan });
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

// Phone-only alerts: nothing to do on the website.
export async function scheduleThinkingDoneAlert(_at: Date): Promise<void> {}
export async function cancelThinkingDoneAlert(): Promise<void> {}
export async function scheduleWeeklyRecap(_at: Date, _pageCount: number): Promise<void> {}

/** The key as bytes, which every browser accepts. */
function fromBase64url(value: string): Uint8Array<ArrayBuffer> {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}
