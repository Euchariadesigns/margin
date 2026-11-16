/**
 * TESTING ONLY (the button only shows while developing): fills Notes with
 * sample notes, so both Notes layouts can be reviewed without practising
 * for weeks.
 *
 * - Clears every saved note first.
 * - About three weeks of notes, ending today, with a few days skipped
 *   (like real life).
 * - Every fourth note has no photo, to see the "no photo" look.
 * - The photos are four made-up notebook pages in assets/dev.
 */
import { Asset } from 'expo-asset';
import { File, Paths } from 'expo-file-system';
import type { SQLiteDatabase } from 'expo-sqlite';

import { promptOrder } from '@/content/prompt-order';
import { deleteAllPhotos, keepPhoto } from '@/data/photos';
import { deleteAllSessions, saveCompletedSession } from '@/data/sessions';

const SAMPLE_PAGES = [
  require('@/assets/dev/sample-page-1.jpg'),
  require('@/assets/dev/sample-page-2.jpg'),
  require('@/assets/dev/sample-page-3.jpg'),
  require('@/assets/dev/sample-page-4.jpg'),
];
const DAYS_BACK = 20;
const SKIPPED_DAYS = new Set([3, 8, 9, 15]);

export async function fillWithSampleNotes(db: SQLiteDatabase): Promise<void> {
  await deleteAllSessions(db);
  deleteAllPhotos();
  const pages = await Promise.all(
    SAMPLE_PAGES.map((page) => Asset.fromModule(page).downloadAsync()),
  );

  let n = 0;
  for (let back = DAYS_BACK; back >= 0; back--) {
    if (SKIPPED_DAYS.has(back)) continue;
    const prompt = promptOrder[n % promptOrder.length];
    const day = new Date();
    day.setDate(day.getDate() - back);
    day.setHours(19, 30, 0, 0);

    let photoName: string | null = null;
    if (n % 4 !== 3) {
      // A copy, because keeping a photo moves the file.
      const source = pages[n % pages.length].localUri;
      if (source) {
        const temp = new File(Paths.cache, `sample-${n}.jpg`);
        if (temp.exists) temp.delete();
        new File(source).copy(temp);
        photoName = keepPhoto(temp.uri);
      }
    }
    await saveCompletedSession(db, {
      promptId: prompt.id,
      promptText: prompt.text,
      thinkingMinutes: prompt.thinkingMinutes,
      photoUri: photoName,
      completedAt: day,
    });
    n++;
  }
}
