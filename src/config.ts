/**
 * App-wide switches.
 */

/**
 * While developing, use a short thinking timer (in minutes) so the whole
 * session flow can be tested quickly. Set to null to test with the real
 * time from prompts.ts. The released app always uses the real time.
 */
export const DEV_THINKING_MINUTES: number | null = __DEV__ ? 1 : null;

/**
 * The link people share with "Share Margin". We don't have one until the
 * app is in the App Store / Google Play. Until then, only the message is
 * shared. TODO before launch: add the store link (or a website that
 * points to both stores).
 */
export const APP_SHARE_LINK: string | null = null;
