/**
 * One copy of Margin at a time: website only (see one-copy.web.ts).
 * The phone apps can only be open once, so they always go ahead.
 */
export type NotesAccess = 'checking' | 'ok' | 'elsewhere' | 'blocked';

export function useNotesAccess(): NotesAccess {
  return 'ok';
}

/** "Use it here": nothing to do in the phone apps. */
export function takeOverHere(): void {}

/** Called once the notes are open. */
export function notesOpened(): void {}

/** True when opening is taking far too long. Never, in the phone apps. */
export function useOpeningSlow(): boolean {
  return false;
}

/** Start again from the top. */
export function tryAgain(): void {}

/** Removes the plain loading picture the website shows before the app starts. */
export function removeBootScreen(): void {}
