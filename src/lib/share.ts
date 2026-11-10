/**
 * "Share Margin": opens the phone's own share sheet, so people can send
 * Margin to friends by message, WhatsApp, Instagram, email, etc.
 * Nothing from their notebook is ever shared, only an invitation.
 */
import { Share } from 'react-native';

import { APP_SHARE_LINK } from '@/config';

// PLACEHOLDER COPY: to be refined.
const SHARE_MESSAGE =
  'I’ve been using Margin: one question a day to think through and write about by hand. Try it with me.';

export async function shareMargin(): Promise<void> {
  const message = APP_SHARE_LINK ? `${SHARE_MESSAGE}\n${APP_SHARE_LINK}` : SHARE_MESSAGE;
  try {
    await Share.share({ message });
  } catch {
    // They closed the share sheet or sharing isn't available: nothing to do.
  }
}
