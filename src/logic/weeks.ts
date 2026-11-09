/**
 * WEEKS: grouping sessions into weeks (Monday to Sunday) for the Notebook's
 * weekly preview and the Monday "Your week in Margin" alert.
 *
 * Shows what the user did, never what they missed: no scores, no streaks.
 */
import type { SavedSession } from '../data/sessions';
import { localDayKey } from '../lib/dates';

/** Turns '2026-11-09' back into a date (midnight, phone time). */
export function dateFromDayKey(dayKey: string): Date {
  const [year, month, day] = dayKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** The Monday that starts the week containing this day, as a day key. */
export function weekStartKey(dayKey: string): string {
  const date = dateFromDayKey(dayKey);
  const daysSinceMonday = (date.getDay() + 6) % 7; // Monday = 0 ... Sunday = 6
  date.setDate(date.getDate() - daysSinceMonday);
  return localDayKey(date);
}

/** The 7 day keys of a week, Monday first. */
export function daysOfWeek(weekStart: string): string[] {
  const start = dateFromDayKey(weekStart);
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(start);
    day.setDate(start.getDate() + i);
    return localDayKey(day);
  });
}

export type Week = {
  /** The Monday this week starts on, e.g. '2026-11-09'. */
  weekStart: string;
  /** This week's sessions, newest first. */
  sessions: SavedSession[];
  /** Number of pages written (one per completed session). */
  pageCount: number;
  /** The days the user practiced, e.g. ['2026-11-09', '2026-11-11']. */
  daysPracticed: string[];
};

/** Groups sessions into weeks, newest week first. Weeks with no sessions are left out. */
export function groupByWeek(sessions: SavedSession[]): Week[] {
  const weeks = new Map<string, SavedSession[]>();
  for (const session of sessions) {
    const key = weekStartKey(session.day);
    weeks.set(key, [...(weeks.get(key) ?? []), session]);
  }
  return [...weeks.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([weekStart, weekSessions]) => {
      const sorted = [...weekSessions].sort((a, b) => (a.completedAt < b.completedAt ? 1 : -1));
      return {
        weekStart,
        sessions: sorted,
        pageCount: sorted.length,
        daysPracticed: [...new Set(sorted.map((s) => s.day))].sort(),
      };
    });
}

/** 'thisWeek', 'lastWeek', or 'earlier', relative to today. */
export function weekRelation(weekStart: string, today: string): 'thisWeek' | 'lastWeek' | 'earlier' {
  const thisWeek = weekStartKey(today);
  if (weekStart === thisWeek) return 'thisWeek';
  const lastWeekDate = dateFromDayKey(thisWeek);
  lastWeekDate.setDate(lastWeekDate.getDate() - 7);
  if (weekStart === localDayKey(lastWeekDate)) return 'lastWeek';
  return 'earlier';
}

/** The weekly alert's time: Mondays at 9:00 AM, phone time. */
export const WEEKLY_RECAP_HOUR = 9;

/**
 * When the next "Your week in Margin" alert should go out, and which week
 * it looks back on (the Monday-to-Sunday week just before it).
 */
export function nextWeeklyRecap(now: Date): { at: Date; coversWeekStart: string } {
  const at = new Date(now);
  const daysUntilMonday = (8 - at.getDay()) % 7; // 0 if today is Monday
  at.setDate(at.getDate() + daysUntilMonday);
  at.setHours(WEEKLY_RECAP_HOUR, 0, 0, 0);
  if (at.getTime() <= now.getTime()) at.setDate(at.getDate() + 7);

  const covers = new Date(at);
  covers.setDate(covers.getDate() - 7);
  return { at, coversWeekStart: localDayKey(covers) };
}
