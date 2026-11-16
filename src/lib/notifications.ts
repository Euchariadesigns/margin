/**
 * Margin's alerts, sent even if the user is in another app or the phone
 * is locked:
 * - "Go start writing", when the thinking timer ends.
 * - The daily reminder, at the time the user chose.
 * - "Your week in Margin", on Monday mornings.
 *
 * Everything here is scheduled on the phone itself: no internet or server.
 *
 * Note on Android: newer Android phones deliver scheduled alerts at an
 * approximate time (it can be a few minutes late) unless the app gets a
 * special "exact alarm" permission. For v1 we accept approximate timing.
 * The in-app countdown is always exact.
 */
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

/** A fixed name for the alert, so we can cancel it without storing anything. */
const THINKING_DONE_ID = 'margin-thinking-done';
const TIMER_CHANNEL_ID = 'thinking-timer';
const WEEKLY_RECAP_ID = 'margin-weekly-recap';
const WEEKLY_CHANNEL_ID = 'weekly-recap';
const REMINDER_ID_PREFIX = 'margin-reminder-';
const REMINDER_CHANNEL_ID = 'daily-reminder';
/** Upper bound on reminders planned ahead (we use 7). */
const MAX_REMINDERS = 14;

/** Call once when the app starts. */
export function setUpNotifications(): void {
  // Show alerts even while Margin is open.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  // Android groups alerts into "channels" that users can control in Settings.
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync(TIMER_CHANNEL_ID, {
      name: 'Thinking timer',
      importance: AndroidImportance.HIGH,
    }).catch(() => {});
    Notifications.setNotificationChannelAsync(WEEKLY_CHANNEL_ID, {
      name: 'Your week in Margin',
      importance: AndroidImportance.DEFAULT,
    }).catch(() => {});
    Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
      name: 'Daily reminder',
      importance: AndroidImportance.DEFAULT,
    }).catch(() => {});
  }
}

/** Cancels all planned daily reminders. Never throws. */
export async function cancelDailyReminders(): Promise<void> {
  await Promise.all(
    Array.from({ length: MAX_REMINDERS }, (_, i) =>
      Notifications.cancelScheduledNotificationAsync(`${REMINDER_ID_PREFIX}${i}`).catch(() => {}),
    ),
  );
}

/**
 * Replaces the planned daily reminders with these times.
 * Never asks for permission itself, and never throws.
 */
export async function scheduleDailyReminders(times: Date[]): Promise<void> {
  try {
    await cancelDailyReminders();
    const permission = await Notifications.getPermissionsAsync();
    if (!permission.granted) return;
    await Promise.all(
      times.slice(0, MAX_REMINDERS).map((date, i) =>
        Notifications.scheduleNotificationAsync({
          identifier: `${REMINDER_ID_PREFIX}${i}`,
          // PLACEHOLDER COPY: to be refined with the designs.
          content: {
            title: 'Today’s prompt is ready',
            body: 'Take a few minutes to sit with it.',
            data: { url: '/' }, // tapping it opens Practice
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date,
            channelId: REMINDER_CHANNEL_ID,
          },
        }),
      ),
    );
  } catch {
    // Reminders are a nice extra: the app must keep working without them.
  }
}

/**
 * Asks for permission to send alerts, if we haven't asked before.
 * Returns whether alerts are allowed. Never throws.
 */
export async function ensureNotificationPermission(): Promise<boolean> {
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    if (!current.canAskAgain) return false;
    const result = await Notifications.requestPermissionsAsync();
    return result.granted;
  } catch {
    return false;
  }
}

/** Schedules "Now, write." for when thinking ends. Never throws. */
export async function scheduleThinkingDoneAlert(at: Date): Promise<void> {
  try {
    await cancelThinkingDoneAlert();
    await Notifications.scheduleNotificationAsync({
      identifier: THINKING_DONE_ID,
      // PLACEHOLDER COPY: to be refined with the designs.
      content: {
        title: 'Now, write.',
        body: 'Your thinking time is over. Open your notebook and write your answer.',
        data: { url: '/session' }, // tapping it opens the session
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: at,
        channelId: TIMER_CHANNEL_ID,
      },
    });
  } catch {
    // Alerts are a nice extra: the session must keep working without them.
  }
}

/**
 * TESTING ONLY: what's going on with the "Now, write." alert, in words,
 * so it can be checked on the phone while developing.
 */
export async function describeThinkingDoneAlert(): Promise<string> {
  try {
    const permission = await Notifications.getPermissionsAsync();
    if (!permission.granted) {
      return permission.canAskAgain
        ? 'Alerts: not allowed yet (Margin will ask when you tap Start).'
        : 'Alerts: turned off for this app in the phone’s Settings, so none can arrive.';
    }
    const planned = await Notifications.getAllScheduledNotificationsAsync();
    const alert = planned.find((n) => n.identifier === THINKING_DONE_ID);
    if (!alert) return 'Alerts: allowed, but no “Now, write.” alert is set.';
    const trigger = alert.trigger as { date?: number | string; value?: number } | null;
    const at = trigger?.date ?? trigger?.value;
    const time = at ? new Date(at).toLocaleTimeString() : 'a set time';
    return `Alerts: allowed. “Now, write.” is set for ${time}.`;
  } catch (error) {
    return `Alerts: couldn’t check (${String(error)}).`;
  }
}

/** Cancels a pending "Go start writing" alert, if any. Never throws. */
export async function cancelThinkingDoneAlert(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(THINKING_DONE_ID);
  } catch {
    // Nothing scheduled, or alerts unavailable: fine either way.
  }
}

/**
 * Schedules (or updates) Monday's "Your week in Margin" alert.
 * If the user didn't practice that week, there's no alert: no guilt.
 * Never asks for permission itself, and never throws.
 */
export async function scheduleWeeklyRecap(at: Date, pageCount: number): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(WEEKLY_RECAP_ID);
    if (pageCount === 0) return;
    const permission = await Notifications.getPermissionsAsync();
    if (!permission.granted) return;

    const pages = pageCount === 1 ? '1 page' : `${pageCount} pages`;
    await Notifications.scheduleNotificationAsync({
      identifier: WEEKLY_RECAP_ID,
      // PLACEHOLDER COPY: to be refined with the designs.
      content: {
        title: 'Your week in Margin',
        body: `You filled ${pages} last week. Take a moment to look back.`,
        data: { url: '/notes' }, // tapping it opens Notes
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: at,
        channelId: WEEKLY_CHANNEL_ID,
      },
    });
  } catch {
    // Alerts are a nice extra: the app must keep working without them.
  }
}
