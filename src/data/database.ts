/**
 * The on-phone database: where Margin keeps the user's sessions.
 * Nothing here ever leaves the phone.
 *
 * "Migrations" are numbered setup steps. When a future version of the app
 * needs to store something new, we add a step at the end. Phones that
 * already ran earlier steps only run the new ones, so saved data is kept.
 * Never edit a step after release: always add a new one.
 */
import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'margin.db';

const migrations: string[] = [
  // Step 1: a table of completed sessions, one row per session.
  `
  CREATE TABLE sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    prompt_id TEXT NOT NULL,         -- which prompt (its id in prompts.ts)
    prompt_text TEXT NOT NULL,       -- the wording at the time, kept even if edited later
    thinking_minutes INTEGER NOT NULL,
    day TEXT NOT NULL,               -- the phone's calendar day, e.g. '2026-11-09'
    completed_at TEXT NOT NULL,      -- exact time saved
    photo_uri TEXT                   -- where the notebook photo is saved on the phone
  );
  CREATE INDEX sessions_day ON sessions (day);
  `,

  // Step 2: the session in progress (at most one), so the timer survives
  // leaving or closing the app.
  `
  CREATE TABLE active_session (
    id INTEGER PRIMARY KEY CHECK (id = 1) NOT NULL,  -- only ever one row
    prompt_id TEXT NOT NULL,
    prompt_text TEXT NOT NULL,
    thinking_minutes INTEGER NOT NULL,
    thinking_started_at TEXT NOT NULL,  -- when "Start thinking" was tapped
    writing_started_at TEXT             -- when "Start writing" was tapped (empty until then)
  );
  `,

  // Step 3: small app settings, like the daily reminder time.
  `
  CREATE TABLE settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
  `,
];

/** Runs any setup steps this phone hasn't run yet. Called once at app start. */
export async function migrateDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const done = row?.user_version ?? 0;

  for (let step = done; step < migrations.length; step++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(migrations[step]);
      await db.execAsync(`PRAGMA user_version = ${step + 1}`);
    });
  }
}
