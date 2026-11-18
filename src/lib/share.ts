/**
 * "Share Margin": opens the phone's own share sheet, so people can send
 * Margin to friends by message, WhatsApp, Instagram, email, etc.
 * Nothing from their notebook is ever shared, only an invitation.
 */
import { Platform, Share } from 'react-native';

import { APP_SHARE_LINK } from '@/config';

const SHARE_MESSAGE =
  'I have been using Margin, a way to exercise my brain by writing down my thoughts on questions asked. Try it with me.';

export async function shareMargin(): Promise<void> {
  try {
    if (APP_SHARE_LINK && (Platform.OS === 'ios' || appleBrowser())) {
      // Sharing the link as a link (not just text) lets the iPhone's share
      // sheet show Margin's icon and name at the top, taken from the page.
      await Share.share({ message: SHARE_MESSAGE, url: APP_SHARE_LINK });
    } else {
      // Android (app and website): the link goes at the end of the message.
      const message = APP_SHARE_LINK ? `${SHARE_MESSAGE}\n${APP_SHARE_LINK}` : SHARE_MESSAGE;
      await Share.share({ message });
    }
  } catch {
    // They closed the share sheet or sharing isn't available: nothing to do.
  }
}

/** The website, opened on an iPhone or iPad. */
function appleBrowser(): boolean {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') return false;
  return (
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)
  );
}
