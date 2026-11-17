/**
 * "Share Margin": opens the phone's own share sheet, so people can send
 * Margin to friends by message, WhatsApp, Instagram, email, etc.
 * Nothing from their notebook is ever shared, only an invitation.
 */
import { Platform, Share } from 'react-native';

import { APP_SHARE_LINK } from '@/config';

// PLACEHOLDER COPY: to be refined.
const SHARE_MESSAGE =
  'I’ve been using Margin: one question a day to think about and answer in my notebook. Try it with me.';

export async function shareMargin(): Promise<void> {
  try {
    if (APP_SHARE_LINK && Platform.OS === 'ios') {
      // Sharing the link as a link (not just text) lets the iPhone's share
      // sheet show Margin's icon and name at the top, taken from the page.
      await Share.share({ message: SHARE_MESSAGE, url: APP_SHARE_LINK });
    } else {
      // Until there is a link, iOS shows its plain "text" symbol (A|) at the top.
      const message = APP_SHARE_LINK ? `${SHARE_MESSAGE}\n${APP_SHARE_LINK}` : SHARE_MESSAGE;
      await Share.share({ message });
    }
  } catch {
    // They closed the share sheet or sharing isn't available: nothing to do.
  }
}
