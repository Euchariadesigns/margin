/**
 * One copy of Margin at a time (website).
 *
 * The notes live in a small database that only one copy of Margin can hold
 * at a time. On Android, the Home Screen Margin and Margin in a Chrome tab
 * share it (on iPhone they don't), and a second copy used to freeze on a
 * blank screen while the first one still held it.
 *
 * Now the newest copy wins:
 * 1. A copy that holds the notes keeps a browser "lock" called
 *    margin-notes for as long as it's open.
 * 2. A new copy that can't get the lock asks the others to let go.
 * 3. The old copy reloads into a quiet "open in another window" screen,
 *    without opening the notes, which frees them.
 * 4. The new copy gets the lock and opens normally.
 * "Use it here" on the quiet screen does the same the other way round.
 * If the old copy doesn't answer (a phone can freeze tabs in the
 * background), the new copy shows the quiet screen instead of hanging.
 *
 * Copies opened before this existed don't know about the lock and never
 * let go. So before opening, a quick check in the background tries the
 * notes' files: if something still holds them, Margin says it's open in
 * another tab ("blocked") instead of waiting forever.
 *
 * Anything that still takes far too long shows "Try again" (useOpeningSlow).
 */
import { useEffect, useState } from 'react';

export type NotesAccess = 'checking' | 'ok' | 'elsewhere' | 'blocked';

const LOCK = 'margin-notes';
const CHANNEL = 'margin-notes';
const LET_GO = 'let-go';
/** Kept for this tab only: "I stepped aside for another copy". */
const STEPPED_ASIDE = 'margin-stepped-aside';
/** How long to wait for an old copy to let go. */
const LET_GO_WAIT_MS = 6000;
/** A moment for the old copy's database to close completely. */
const SETTLE_MS = 300;
/** How long to keep checking whether the notes' files are free. */
const FREE_WAIT_MS = 3000;
/** Where expo-sqlite keeps the notes' files (its "expo-sqlite" folder). */
const NOTES_FOLDER = 'expo-sqlite';
/** After this long without the notes open, offer "Try again". */
const SLOW_MS = 20000;

let claim: Promise<NotesAccess> | null = null;
let opened = false;
const openedListeners = new Set<() => void>();

export function useNotesAccess(): NotesAccess {
  const [access, setAccess] = useState<NotesAccess>('checking');
  useEffect(() => {
    let live = true;
    claimNotes().then((result) => live && setAccess(result));
    return () => {
      live = false;
    };
  }, []);
  return access;
}

/** "Use it here": take the notes back from the other copy. */
export function takeOverHere(): void {
  try {
    sessionStorage.removeItem(STEPPED_ASIDE);
  } catch {
    // Nothing stored: fine.
  }
  window.location.reload();
}

export function notesOpened(): void {
  opened = true;
  openedListeners.forEach((listener) => listener());
}

export function useOpeningSlow(): boolean {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (opened) return;
    const timer = setTimeout(() => setSlow(!opened), SLOW_MS);
    const done = () => setSlow(false);
    openedListeners.add(done);
    return () => {
      clearTimeout(timer);
      openedListeners.delete(done);
    };
  }, []);
  return slow;
}

export function tryAgain(): void {
  window.location.reload();
}

export function removeBootScreen(): void {
  document.getElementById('boot')?.remove();
}

function claimNotes(): Promise<NotesAccess> {
  if (!claim) claim = takeNotes();
  return claim;
}

async function takeNotes(): Promise<NotesAccess> {
  if (steppedAside()) return 'elsewhere';
  const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined;
  // Older browsers: no way to coordinate, so just go ahead.
  if (!locks || typeof BroadcastChannel === 'undefined') return 'ok';

  const channel = new BroadcastChannel(CHANNEL);
  let holding = false;
  channel.onmessage = (event) => {
    if (event.data === LET_GO && holding) stepAside();
  };

  if (await getLock(locks, 0)) {
    holding = true;
    return (await notesFree()) ? 'ok' : 'blocked';
  }
  // Another copy has the notes: ask it to let go, and wait for them.
  channel.postMessage(LET_GO);
  if (await getLock(locks, LET_GO_WAIT_MS)) {
    holding = true;
    await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));
    return (await notesFree()) ? 'ok' : 'blocked';
  }
  channel.close();
  return 'elsewhere';
}

/**
 * Asks for the lock and, once given, keeps it until this page closes.
 * `waitMs` 0 means only if it's free right now.
 */
function getLock(locks: LockManager, waitMs: number): Promise<boolean> {
  return new Promise((resolve) => {
    const controller = new AbortController();
    const timer = waitMs > 0 ? setTimeout(() => controller.abort(), waitMs) : undefined;
    const options: LockOptions = waitMs > 0 ? { signal: controller.signal } : { ifAvailable: true };
    locks
      .request(LOCK, options, (lock) => {
        clearTimeout(timer);
        if (!lock) {
          resolve(false);
          return;
        }
        resolve(true);
        return new Promise<void>(() => {}); // never let go while open
      })
      .catch(() => resolve(false)); // gave up waiting
  });
}

/**
 * Whether the notes' files are free to open, checking for a few seconds
 * (a copy that's just closing may need a moment). Only a background
 * worker can try this; it opens one file for an instant and closes it,
 * changing nothing. If it can't tell, it says free, as before.
 */
async function notesFree(): Promise<boolean> {
  const until = Date.now() + FREE_WAIT_MS;
  for (;;) {
    if ((await checkNotesFiles()) !== 'busy') return true;
    if (Date.now() > until) return false;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
}

const CHECK_WORKER = `
onmessage = async (event) => {
  try {
    const root = await navigator.storage.getDirectory();
    const folder = await root.getDirectoryHandle(event.data, { create: false });
    for await (const [, handle] of folder) {
      if (handle.kind !== 'file') continue;
      try {
        const access = await handle.createSyncAccessHandle();
        access.close();
        postMessage('free');
      } catch (error) {
        postMessage(error && error.name === 'NoModificationAllowedError' ? 'busy' : 'unknown');
      }
      return;
    }
    postMessage('free');
  } catch {
    postMessage('unknown');
  }
};`;

function checkNotesFiles(): Promise<'free' | 'busy' | 'unknown'> {
  return new Promise((resolve) => {
    let worker: Worker | undefined;
    let url: string | undefined;
    const finish = (answer: 'free' | 'busy' | 'unknown') => {
      clearTimeout(timer);
      worker?.terminate();
      if (url) URL.revokeObjectURL(url);
      resolve(answer);
    };
    const timer = setTimeout(() => finish('unknown'), 2000);
    try {
      url = URL.createObjectURL(new Blob([CHECK_WORKER], { type: 'text/javascript' }));
      worker = new Worker(url);
      worker.onmessage = (event) => finish(event.data);
      worker.onerror = () => finish('unknown');
      worker.postMessage(NOTES_FOLDER);
    } catch {
      finish('unknown');
    }
  });
}

/** Reloads into the quiet screen, which frees the notes. */
function stepAside() {
  try {
    sessionStorage.setItem(STEPPED_ASIDE, '1');
  } catch {
    // Can't remember it: the reload will simply ask for the notes back.
  }
  window.location.reload();
}

function steppedAside(): boolean {
  try {
    return sessionStorage.getItem(STEPPED_ASIDE) === '1';
  } catch {
    return false;
  }
}
