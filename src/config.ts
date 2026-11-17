/**
 * App-wide switches.
 */
import { Platform } from 'react-native';

/**
 * Daily reminders need the phone's alerts, which a website can't schedule.
 * So the web version hides the reminder setting and the "Same time
 * tomorrow?" offer, rather than promising alerts that never come.
 */
export const REMINDERS_AVAILABLE = Platform.OS !== 'web';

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
