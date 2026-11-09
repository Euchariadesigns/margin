/**
 * DAILY REMINDER: "Today's prompt is ready", at the time the user chose.
 *
 * The rules:
 * - No reminder on a day the user has already practiced (or is mid-session).
 * - Reminders are planned 7 days ahead, and re-planned every time the app
 *   is opened. If someone doesn't open Margin for a week, reminders pause
 *   on their own: gentle, never nagging.
 * - No reminders if there are no prompts left (waiting for a top-up).
 */
import type { SQLiteDatabase } from 'expo-sqlite';

import { promptOrder } from '../content/prompt-order';
import { getActiveSession } from '../data/active-session';
import { listSessions } from '../data/sessions';
import { getReminderTime, type ReminderTime } from '../data/settings';
import { localDayKey } from '../lib/dates';
import { cancelDailyReminders, scheduleDailyReminders } from '../lib/notifications';

import { getTodayState } from './progression';

export const REMINDER_DAYS_AHEAD = 7;

/** The next reminder times, starting today if it's still ahead and allowed. */
export function planReminderTimes(
  now: Date,
  time: ReminderTime,
  skipToday: boolean,
  days: number = REMINDER_DAYS_AHEAD,
): Date[] {
  const times: Date[] = [];
  for (let offset = 0; times.length < days; offset++) {
    const at = new Date(now);
    at.setDate(now.getDate() + offset);
    at.setHours(time.hour, time.minute, 0, 0);
    if (offset === 0 && (skipToday || at.getTime() <= now.getTime())) continue;
    times.push(at);
  }
  return times;
}

/** Re-plans the reminders from what's saved on the phone. Never throws. */
export async function syncReminders(db: SQLiteDatabase): Promise<void> {
  try {
    const [time, history, active] = await Promise.all([
      getReminderTime(db),
      listSessions(db),
      getActiveSession(db),
    ]);
    const today = getTodayState(promptOrder, history, localDayKey());
    if (!time || today.kind === 'allDone') {
      await cancelDailyReminders();
      return;
    }
    const skipToday = today.kind === 'doneForToday' || active !== null;
    await scheduleDailyReminders(planReminderTimes(new Date(), time, skipToday));
  } catch {
    // Reminders are a nice extra: the app must keep working without them.
  }
}

/** "8:30 AM" or "08:30", following the phone's settings. */
export function formatReminderTime(time: ReminderTime): string {
  const date = new Date();
  date.setHours(time.hour, time.minute, 0, 0);
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}
