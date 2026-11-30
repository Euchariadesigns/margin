/**
 * Moving to the Home Screen, website only.
 *
 * On iPhone, Margin from the Home Screen is the one that can send a daily
 * reminder. But it keeps its own notes, separate from Safari's. So:
 *
 * 1. After a finished day in a browser tab, Margin suggests the Home
 *    Screen (components/home-screen-offer). From then on, on an iPhone in
 *    a browser tab, the page's address carries their progress on Practice,
 *    Notes and Settings (not just on the suggestion, since people often
 *    tap "Not now" and add it later): which days are done, and whether
 *    they've seen the intro and the guide. No photos (too big, so photos
 *    stay in the browser), no reminder time. It also carries the phone's
 *    random number for the anonymous counts (even before a finished day),
 *    so the Home Screen Margin isn't counted as a second phone.
 * 2. "Add to Home Screen" keeps that address (the manifest has no
 *    start_url on purpose, so the phone keeps the current page's).
 * 3. The first time Margin opens from the Home Screen, it reads that
 *    progress and carries on from there: no intro again, no guide again,
 *    and it offers the daily reminder.
 *
 * The progress is only in the address on the phone itself; nothing is
 * sent anywhere.
 */
import { usePathname } from 'expo-router';
import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import { useEffect } from 'react';

import type { ReminderTime } from '@/data/settings';
import { adoptPhoneId, currentPhoneId } from '@/lib/hello';

import type { HomeScreenOffer } from './carry';

export type { HomeScreenOffer };

const PARAM = 'carry';
const CARRIED_IN = 'carried_in';

/** Apps whose links open in their own browser, and their names. */
const IN_APP_BROWSERS: [RegExp, string][] = [
  [/Instagram/i, 'Instagram'],
  [/musical_ly|BytedanceWebview|TikTok/i, 'TikTok'],
  [/FBAN|FBAV|FB_IAB/i, 'Facebook'],
  [/LinkedInApp/i, 'LinkedIn'],
  [/Snapchat/i, 'Snapchat'],
  [/Twitter/i, 'X'],
  [/\bLine\//i, 'LINE'],
];

/**
 * Whether to suggest the Home Screen after a finished day:
 * - an iPhone in a browser tab: add it to the Home Screen;
 * - inside an app's own browser (any phone): open it in the browser first;
 * - otherwise (Home Screen already, a computer, Android's browser, where
 *   reminders work in a tab): no.
 */
export function homeScreenOffer(): HomeScreenOffer | null {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') return null;
  if (openedFromHomeScreen()) return null;
  const agent = navigator.userAgent;
  const inApp = IN_APP_BROWSERS.find(([pattern]) => pattern.test(agent));
  if (inApp) return { kind: 'openInBrowser', app: inApp[1] };
  const apple =
    /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
  return apple ? { kind: 'addToHomeScreen' } : null;
}

type Carried = {
  /** Finished days: prompt id, wording, minutes, day, completed at. */
  s: [string, string, number, string, string][];
  /** Seen the first-time guide. */
  g: boolean;
  /** The thinking time they chose in Settings, if they chose one. */
  t?: number;
  /**
   * This phone's random number for the anonymous counts (hello.web.ts), so
   * the Home Screen Margin isn't counted as a second phone.
   */
  i?: string;
};

/** Screens where the address can carry their progress (opening on any of them is fine). */
const CARRY_ON = ['/', '/notes', '/settings'];

/**
 * On an iPhone in a browser tab, once they've finished a day: keeps their
 * progress in the address on Practice, Notes and Settings, so "Add to
 * Home Screen" from any of them brings it along.
 */
export function useProgressInAddress(active: boolean): void {
  const db = useSQLiteContext();
  const pathname = usePathname();
  useEffect(() => {
    if (!active || !CARRY_ON.includes(pathname)) return;
    // An iPhone browser tab, or an app's own browser (then "Open in browser" brings it along too).
    if (!homeScreenOffer()) return;
    // After the app has written the new screen's address, not before.
    const timer = setTimeout(() => prepareCarry(db, pathname, true), 600);
    return () => clearTimeout(timer);
  }, [active, pathname, db]);
}

/** Puts their progress in the page's address, for "Add to Home Screen". */
export async function prepareCarry(
  db: SQLiteDatabase,
  path = '/',
  onlyIfStillThere = false,
): Promise<void> {
  try {
    const sessions = await db.getAllAsync<{
      prompt_id: string;
      prompt_text: string;
      thinking_minutes: number;
      day: string;
      completed_at: string;
    }>(
      'SELECT prompt_id, prompt_text, thinking_minutes, day, completed_at FROM sessions ORDER BY completed_at',
    );
    const id = currentPhoneId();
    // Before a finished day there's no progress yet, only their number (if any).
    if (sessions.length === 0 && !id) return;
    const guide = await db.getFirstAsync<{ value: string }>(
      "SELECT value FROM settings WHERE key = 'guide_seen'",
    );
    const thinking = await db.getFirstAsync<{ value: string }>(
      "SELECT value FROM settings WHERE key = 'thinking_minutes'",
    );
    const carried: Carried = {
      s: sessions.map((s) => [s.prompt_id, s.prompt_text, s.thinking_minutes, s.day, s.completed_at]),
      g: guide?.value === '1',
      ...(thinking && Number(thinking.value) > 0 ? { t: Number(thinking.value) } : {}),
      ...(id ? { i: id } : {}),
    };
    // Only if they're still on that screen (this took a moment).
    if (onlyIfStillThere && window.location.pathname !== path) return;
    window.history.replaceState(window.history.state, '', `${path}?${PARAM}=${encode(carried)}`);
  } catch {
    // Can't carry: the Home Screen Margin starts from the beginning.
  }
}

let carriedIn: ReminderTime | null = null;

/**
 * Margin opened from the Home Screen for the first time, with progress in
 * its address: carry on from there. Call once the database is ready.
 */
export async function takeCarriedProgress(db: SQLiteDatabase): Promise<void> {
  if (typeof window === 'undefined' || !openedFromHomeScreen()) return;
  const value = new URLSearchParams(window.location.search).get(PARAM);
  if (!value) return;
  try {
    const carried = decode(value);
    if (!carried) return;
    // Same phone, same number (only if this Margin hasn't made its own yet).
    if (carried.i) adoptPhoneId(carried.i);
    if (carried.s.length === 0) return; // only their number: no progress yet
    const already = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM settings WHERE key = ?',
      CARRIED_IN,
    );
    const { count } = (await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) AS count FROM sessions',
    )) ?? { count: 0 };
    if (already || count > 0) return; // only into a brand new Margin, once
    await db.withTransactionAsync(async () => {
      for (const [promptId, promptText, minutes, day, completedAt] of carried.s) {
        await db.runAsync(
          `INSERT INTO sessions (prompt_id, prompt_text, thinking_minutes, day, completed_at, photo_uri)
           VALUES (?, ?, ?, ?, ?, NULL)`,
          promptId,
          promptText,
          minutes,
          day,
          completedAt,
        );
      }
      await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('intro_seen', '1')");
      if (carried.g) {
        await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('guide_seen', '1')");
      }
      if (typeof carried.t === 'number' && carried.t > 0 && carried.t <= 60) {
        await db.runAsync(
          "INSERT OR REPLACE INTO settings (key, value) VALUES ('thinking_minutes', ?)",
          String(carried.t),
        );
      }
      await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', CARRIED_IN, '1');
    });
    // Suggest a reminder at the time of day they last practised.
    const last = carried.s.at(-1);
    const at = last ? new Date(last[4]) : null;
    carriedIn =
      at && !Number.isNaN(at.getTime())
        ? { hour: at.getHours(), minute: at.getMinutes() }
        : { hour: 8, minute: 0 };
  } catch {
    // Couldn't read it: start from the beginning.
  }
}

/** Just carried in: the reminder time to suggest. Otherwise null. */
export function justCarriedIn(): ReminderTime | null {
  return carriedIn;
}

function openedFromHomeScreen(): boolean {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function encode(carried: Carried): string {
  const bytes = new TextEncoder().encode(JSON.stringify(carried));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decode(value: string): Carried | null {
  try {
    const binary = atob(value.replace(/-/g, '+').replace(/_/g, '/'));
    const json = new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
    const carried = JSON.parse(json) as Carried;
    const valid =
      Array.isArray(carried?.s) &&
      carried.s.length <= 400 &&
      carried.s.every(
        (s) =>
          Array.isArray(s) &&
          typeof s[0] === 'string' &&
          typeof s[1] === 'string' &&
          typeof s[2] === 'number' &&
          /^\d{4}-\d{2}-\d{2}$/.test(String(s[3])) &&
          typeof s[4] === 'string',
      );
    if (!valid) return null;
    return {
      s: carried.s,
      g: carried.g === true,
      // The thinking time is checked where it's used (takeCarriedProgress).
      ...(typeof carried.t === 'number' ? { t: carried.t } : {}),
      ...(typeof carried.i === 'string' ? { i: carried.i } : {}),
    };
  } catch {
    return null;
  }
}
