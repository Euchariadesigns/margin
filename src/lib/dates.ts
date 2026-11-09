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
