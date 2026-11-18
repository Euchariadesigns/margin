/**
 * The website's first visit: should Margin suggest the Home Screen first?
 *
 * - iPhone, in a browser tab: yes. Only the Home Screen Margin can send
 *   reminders, and it keeps its own notes: notes made in a Safari tab
 *   don't move over. So it's best to start there.
 * - Inside an app's own browser (a link tapped in Instagram, TikTok...):
 *   it can't be added to the Home Screen from there, so first open it in
 *   Safari (or the phone's browser).
 * - Already opened from the Home Screen, a computer, or Android's Chrome
 *   (where reminders work in a tab too): no.
 *
 * "Continue in Safari" is remembered, so it's asked only once.
 */
import type { InstallHint } from './install-hint';

export type { InstallHint };

const SKIPPED = 'margin-install-hint-skipped';

/** Apps whose links open in their own browser, and how they appear. */
const IN_APP_BROWSERS: [RegExp, string][] = [
  [/Instagram/i, 'Instagram'],
  [/musical_ly|BytedanceWebview|TikTok/i, 'TikTok'],
  [/FBAN|FBAV|FB_IAB/i, 'Facebook'],
  [/LinkedInApp/i, 'LinkedIn'],
  [/Snapchat/i, 'Snapchat'],
  [/Twitter/i, 'X'],
  [/\bLine\//i, 'LINE'],
];

export function installHint(): InstallHint | null {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') return null;
  if (skipped() || openedFromHomeScreen()) return null;
  const agent = navigator.userAgent;
  const apple =
    /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
  const inApp = IN_APP_BROWSERS.find(([pattern]) => pattern.test(agent));
  if (inApp) {
    return { kind: 'openInBrowser', app: inApp[1], browser: apple ? 'Safari' : 'your browser' };
  }
  return apple ? { kind: 'addToHomeScreen' } : null;
}

/** "Continue in Safari": don't ask again on this phone. */
export function skipInstallHint(): void {
  try {
    localStorage.setItem(SKIPPED, '1');
  } catch {
    // No storage: they'll see it again next time, which is fine.
  }
}

function skipped(): boolean {
  try {
    return localStorage.getItem(SKIPPED) !== null;
  } catch {
    return false;
  }
}

function openedFromHomeScreen(): boolean {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}
