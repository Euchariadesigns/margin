/**
 * Saving and reading completed sessions.
 */
import type { SQLiteDatabase } from 'expo-sqlite';

import { localDayKey } from '@/lib/dates';

export type SavedSession = {
  id: number;
  promptId: string;
  promptText: string;
  thinkingMinutes: number;
  /** The phone's calendar day, e.g. '2026-11-09'. */
  day: string;
  /** Exact time saved, as an ISO date string. */
  completedAt: string;
  photoUri: string | null;
};

export type NewSession = {
  promptId: string;
  promptText: string;
  thinkingMinutes: number;
  photoUri: string | null;
  completedAt?: Date;
};

type SessionRow = {
  id: number;
  prompt_id: string;
  prompt_text: string;
  thinking_minutes: number;
  day: string;
  completed_at: string;
  photo_uri: string | null;
};

function fromRow(row: SessionRow): SavedSession {
  return {
    id: row.id,
    promptId: row.prompt_id,
    promptText: row.prompt_text,
    thinkingMinutes: row.thinking_minutes,
    day: row.day,
    completedAt: row.completed_at,
    photoUri: row.photo_uri,
  };
}

/** Saves a finished session. Returns its new id. */
export async function saveCompletedSession(db: SQLiteDatabase, input: NewSession): Promise<number> {
  const completedAt = input.completedAt ?? new Date();
  const result = await db.runAsync(
    `INSERT INTO sessions (prompt_id, prompt_text, thinking_minutes, day, completed_at, photo_uri)
     VALUES (?, ?, ?, ?, ?, ?)`,
    input.promptId,
    input.promptText,
    input.thinkingMinutes,
    localDayKey(completedAt),
    completedAt.toISOString(),
    input.photoUri,
  );
  return result.lastInsertRowId;
}

/** TESTING ONLY: deletes every saved session. Never used in the released app. */
export async function deleteAllSessions(db: SQLiteDatabase): Promise<void> {
  await db.runAsync('DELETE FROM sessions');
}

/** How many sessions have been saved. */
export async function countSessions(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM sessions');
  return row?.n ?? 0;
}

/** All saved sessions, newest first. */
export async function listSessions(db: SQLiteDatabase): Promise<SavedSession[]> {
  const rows = await db.getAllAsync<SessionRow>(
    'SELECT * FROM sessions ORDER BY completed_at DESC, id DESC',
  );
  return rows.map(fromRow);
}

/** One saved session, or null if it doesn't exist (any more). */
export async function getSession(db: SQLiteDatabase, id: number): Promise<SavedSession | null> {
  const row = await db.getFirstAsync<SessionRow>('SELECT * FROM sessions WHERE id = ?', id);
  return row ? fromRow(row) : null;
}

/** Sets (or replaces) the photo of a saved session. */
export async function setSessionPhoto(
  db: SQLiteDatabase,
  id: number,
  photoName: string,
): Promise<void> {
  await db.runAsync('UPDATE sessions SET photo_uri = ? WHERE id = ?', photoName, id);
}
