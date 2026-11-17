/**
 * The web version of Margin's alerts: a website can't schedule alerts on
 * the phone, so these do nothing and say "not allowed". The app treats it
 * like someone who turned alerts off. (Reminders on the web need a small
 * online service; that's a separate step.)
 *
 * Same functions as notifications.ts, so the rest of the app doesn't change.
 */
export function setUpNotifications(): void {}
export async function cancelDailyReminders(): Promise<void> {}
export async function scheduleDailyReminders(_times: Date[]): Promise<void> {}
export async function ensureNotificationPermission(): Promise<boolean> {
  return false;
}
export async function scheduleThinkingDoneAlert(_at: Date): Promise<void> {}
export async function cancelThinkingDoneAlert(): Promise<void> {}
export async function scheduleWeeklyRecap(_at: Date, _pageCount: number): Promise<void> {}
