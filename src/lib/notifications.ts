/**
 * The "Time to write" alert, sent when the thinking timer ends, even if
 * the user is in another app or the phone is locked.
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

/** Schedules "Time to write" for when thinking ends. Never throws. */
export async function scheduleThinkingDoneAlert(at: Date): Promise<void> {
  try {
    await cancelThinkingDoneAlert();
    await Notifications.scheduleNotificationAsync({
      identifier: THINKING_DONE_ID,
      // PLACEHOLDER COPY: to be refined with the designs.
      content: {
        title: 'Time to write',
        body: 'Your thinking time is over. Open your notebook and start writing.',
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

/** Cancels a pending "Time to write" alert, if any. Never throws. */
export async function cancelThinkingDoneAlert(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(THINKING_DONE_ID);
  } catch {
    // Nothing scheduled, or alerts unavailable: fine either way.
  }
}
