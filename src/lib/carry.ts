/**
 * Moving to the Home Screen: website only (see carry.web.ts). The phone
 * apps are already on the Home Screen.
 */
import type { SQLiteDatabase } from 'expo-sqlite';

import type { ReminderTime } from '@/data/settings';

export type HomeScreenOffer = { kind: 'addToHomeScreen' } | { kind: 'openInBrowser'; app: string };

export function homeScreenOffer(): HomeScreenOffer | null {
  return null;
}

export async function prepareCarry(
  _db: SQLiteDatabase,
  _path?: string,
  _onlyIfStillThere?: boolean,
): Promise<void> {}

/** Keeps their progress in the page's address (website only). */
export function useProgressInAddress(_active: boolean): void {}

export async function takeCarriedProgress(_db: SQLiteDatabase): Promise<void> {}

export function justCarriedIn(): ReminderTime | null {
  return null;
}
