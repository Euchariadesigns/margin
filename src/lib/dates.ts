/**
 * Date helpers.
 */

/**
 * The calendar day on the user's phone, like '2026-11-09'.
 * Uses the phone's own time zone, so a new day starts at the user's midnight.
 */
export function localDayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Milliseconds from now until the next midnight on the phone. */
export function msUntilNextMidnight(now: Date = new Date()): number {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return midnight.getTime() - now.getTime();
}
