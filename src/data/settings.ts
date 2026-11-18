/**
 * Small app settings stored on the phone: the daily reminder, the
 * thinking time, and whether the welcome intro and the first-time guide have been seen.
 */
import type { SQLiteDatabase } from 'expo-sqlite';

export type ReminderTime = { hour: number; minute: number };

const REMINDER_TIME = 'reminder_time'; // 'HH:MM', or missing when off
const REMINDER_PROMPTED = 'reminder_prompted'; // '1' once we've offered it
const INTRO_SEEN = 'intro_seen'; // '1' once they've tapped "Get started"
const GUIDE_SEEN = 'guide_seen'; // '1' once they've finished the first-time guide
const THINKING_MINUTES = 'thinking_minutes'; // e.g. '5', or missing for the default

/** The thinking times people can choose from in Settings, in minutes. */
export const THINKING_MINUTES_CHOICES = [1, 2, 3, 5, 10, 15] as const;
/** The thinking time until they choose another one. */
export const DEFAULT_THINKING_MINUTES = 1;

async function get(db: SQLiteDatabase, key: string): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    key,
  );
  return row?.value ?? null;
}

async function set(db: SQLiteDatabase, key: string, value: string): Promise<void> {
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key, value);
}

async function remove(db: SQLiteDatabase, key: string): Promise<void> {
  await db.runAsync('DELETE FROM settings WHERE key = ?', key);
}

/** The daily reminder time, or null if reminders are off. */
export async function getReminderTime(db: SQLiteDatabase): Promise<ReminderTime | null> {
  const value = await get(db, REMINDER_TIME);
  if (!value) return null;
  const [hour, minute] = value.split(':').map(Number);
  return { hour, minute };
}

/** Sets the daily reminder time, or turns reminders off with null. */
export async function setReminderTime(
  db: SQLiteDatabase,
  time: ReminderTime | null,
): Promise<void> {
  if (!time) return remove(db, REMINDER_TIME);
  const hh = String(time.hour).padStart(2, '0');
  const mm = String(time.minute).padStart(2, '0');
  await set(db, REMINDER_TIME, `${hh}:${mm}`);
}

/** How long the thinking timer runs, in minutes. */
export async function getThinkingMinutes(db: SQLiteDatabase): Promise<number> {
  const saved = Number(await get(db, THINKING_MINUTES));
  return saved > 0 ? saved : DEFAULT_THINKING_MINUTES;
}

export async function setThinkingMinutes(db: SQLiteDatabase, minutes: number): Promise<void> {
  await set(db, THINKING_MINUTES, String(minutes));
}

/** Whether we've already offered to set a reminder (after the first session). */
export async function hasOfferedReminder(db: SQLiteDatabase): Promise<boolean> {
  return (await get(db, REMINDER_PROMPTED)) === '1';
}

export async function markReminderOffered(db: SQLiteDatabase): Promise<void> {
  await set(db, REMINDER_PROMPTED, '1');
}

/** TESTING ONLY: forget reminder settings, so the first-session offer shows again. */
export async function resetReminderSettings(db: SQLiteDatabase): Promise<void> {
  await remove(db, REMINDER_TIME);
  await remove(db, REMINDER_PROMPTED);
}

/** Whether they've finished the welcome intro (tapped "Get started"). */
export async function hasSeenIntro(db: SQLiteDatabase): Promise<boolean> {
  return (await get(db, INTRO_SEEN)) === '1';
}

export async function markIntroSeen(db: SQLiteDatabase): Promise<void> {
  await set(db, INTRO_SEEN, '1');
}

/** TESTING ONLY: forget the intro was seen, so it shows again. */
export async function resetIntro(db: SQLiteDatabase): Promise<void> {
  await remove(db, INTRO_SEEN);
}

/** Whether they've been through the first-time guide. */
export async function hasSeenGuide(db: SQLiteDatabase): Promise<boolean> {
  return (await get(db, GUIDE_SEEN)) === '1';
}

export async function markGuideSeen(db: SQLiteDatabase): Promise<void> {
  await set(db, GUIDE_SEEN, '1');
}
