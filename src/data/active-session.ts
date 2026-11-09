/**
 * The session in progress. There is at most one at a time.
 * It's kept in the database (not just in memory) so the timer keeps
 * counting correctly even if the user leaves or closes the app.
 */
import type { SQLiteDatabase } from 'expo-sqlite';

import { saveCompletedSession } from './sessions';

export type ActiveSession = {
  promptId: string;
  promptText: string;
  thinkingMinutes: number;
  /** When "Start thinking" was tapped. */
  thinkingStartedAt: Date;
  /** When "Start writing" was tapped, or null if not yet. */
  writingStartedAt: Date | null;
};

type ActiveRow = {
  prompt_id: string;
  prompt_text: string;
  thinking_minutes: number;
  thinking_started_at: string;
  writing_started_at: string | null;
};

export async function getActiveSession(db: SQLiteDatabase): Promise<ActiveSession | null> {
  const row = await db.getFirstAsync<ActiveRow>('SELECT * FROM active_session WHERE id = 1');
  if (!row) return null;
  return {
    promptId: row.prompt_id,
    promptText: row.prompt_text,
    thinkingMinutes: row.thinking_minutes,
    thinkingStartedAt: new Date(row.thinking_started_at),
    writingStartedAt: row.writing_started_at ? new Date(row.writing_started_at) : null,
  };
}

/** "Start thinking": begins a new session (replacing any leftover one). */
export async function startActiveSession(
  db: SQLiteDatabase,
  input: { promptId: string; promptText: string; thinkingMinutes: number; now?: Date },
): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO active_session
       (id, prompt_id, prompt_text, thinking_minutes, thinking_started_at, writing_started_at)
     VALUES (1, ?, ?, ?, ?, NULL)`,
    input.promptId,
    input.promptText,
    input.thinkingMinutes,
    (input.now ?? new Date()).toISOString(),
  );
}

/** "Start writing". */
export async function markWritingStarted(db: SQLiteDatabase, now: Date = new Date()): Promise<void> {
  await db.runAsync('UPDATE active_session SET writing_started_at = ? WHERE id = 1', now.toISOString());
}

/** "Stop session": throws the session away. The prompt stays the same. */
export async function clearActiveSession(db: SQLiteDatabase): Promise<void> {
  await db.runAsync('DELETE FROM active_session WHERE id = 1');
}

/** Saves the session to the notebook and clears it, both together or not at all. */
export async function completeActiveSession(
  db: SQLiteDatabase,
  active: ActiveSession,
  photoUri: string | null,
): Promise<void> {
  await db.withTransactionAsync(async () => {
    await saveCompletedSession(db, {
      promptId: active.promptId,
      promptText: active.promptText,
      thinkingMinutes: active.thinkingMinutes,
      photoUri,
    });
    await clearActiveSession(db);
  });
}
