/**
 * App-wide switches.
 */

/**
 * The website's reminders come from a small online service (push-server/),
 * because a website can't schedule alerts on the phone by itself.
 * - PUSH_SERVER_URL: where that service lives. While it's null, the website
 *   hides the reminder setting and the "Same time tomorrow?" offer.
 * - PUSH_PUBLIC_KEY: the public half of the service's signing key, so
 *   browsers only accept reminders from Margin (not a secret).
 * The phone apps don't use either: they schedule reminders on the phone.
 */
export const PUSH_SERVER_URL: string | null =
  process.env.EXPO_PUBLIC_PUSH_SERVER_URL || // for testing on the Mac
  'https://margin-reminders.trymargin.workers.dev';
export const PUSH_PUBLIC_KEY =
  'BAILXKF3s8ofivcI3iJnl_xaHL_Zn8o1QkSD9M53G3XTuev0ZIf8HkyS6OzemJbg1htzzObHPz3wx_4M-lNTg1U';

/**
 * While developing, use a short thinking timer (in minutes) so the whole
 * session flow can be tested quickly. Set to null to test with the real
 * time from prompts.ts. The released app always uses the real time.
 */
export const DEV_THINKING_MINUTES: number | null = __DEV__ ? 1 : null;

/**
 * The link people share with "Share Margin": the website, which works on
 * any phone (on iPhone: Share → Add to Home Screen). When the app is in
 * the App Store / Google Play, this can point to a page linking to both.
 */
export const APP_SHARE_LINK: string | null = 'https://trymargin.expo.app';
