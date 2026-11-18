/**
 * Start over: Margin as if opened for the very first time. For testing
 * the first-time experience (intro, guides, Day 1, the reminder offer).
 *
 * Hidden on purpose: press and hold the line at the bottom of Settings.
 * It asks first, because it deletes everything on this phone: notes,
 * photos, the reminder and every "already seen" mark.
 */
import type { SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

import { clearActiveSession } from '@/data/active-session';
import { deleteAllPhotos } from '@/data/photos';
import { deleteAllSessions } from '@/data/sessions';
import { cancelDailyReminders, cancelThinkingDoneAlert } from '@/lib/notifications';

export async function startOver(db: SQLiteDatabase): Promise<void> {
  await cancelThinkingDoneAlert();
  await cancelDailyReminders();
  await clearActiveSession(db);
  await deleteAllSessions(db);
  deleteAllPhotos();
  await db.runAsync('DELETE FROM settings');
  if (Platform.OS === 'web') {
    try {
      localStorage.clear();
    } catch {
      // Nothing stored: fine.
    }
  }
}
