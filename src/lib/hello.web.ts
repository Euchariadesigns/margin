/**
 * Anonymous counts, so we know how many people use Margin. When Margin
 * opens (and again once today's practice is finished), it tells Margin's
 * service (push-server/, POST /hello):
 * - a random number made up on this phone the first time (not a name,
 *   not an account; Start over makes a new one),
 * - today's date,
 * - whether it was opened from the Home Screen,
 * - whether today's practice is finished.
 * Nothing about notes, questions or answers. The numbers are on a
 * private page (see push-server/src/index.ts, GET /stats).
 */
import { PUSH_SERVER_URL } from '@/config';
import { localDayKey } from '@/lib/dates';

const ID = 'margin-id';
/** What was last sent, so it's sent once per change, not on every visit. */
let lastSent: string | null = null;

export function sayHello(finishedToday: boolean): void {
  // Not while developing, so testing doesn't count as people.
  if (__DEV__ || !PUSH_SERVER_URL || typeof window === 'undefined') return;
  const id = phoneId();
  if (!id) return;
  const body = JSON.stringify({
    id,
    day: localDayKey(),
    home: openedFromHomeScreen(),
    done: finishedToday,
  });
  if (body === lastSent) return;
  lastSent = body;
  fetch(`${PUSH_SERVER_URL}/hello`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {
    lastSent = null; // offline: try again next time
  });
}

/** This phone's random number, made up the first time. */
function phoneId(): string | null {
  try {
    let id = localStorage.getItem(ID);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(ID, id);
    }
    return id;
  } catch {
    return null; // no storage (private browsing): don't count
  }
}

/** This phone's random number, if it has one yet (it travels to the Home Screen, see carry.web.ts). */
export function currentPhoneId(): string | null {
  try {
    return localStorage.getItem(ID);
  } catch {
    return null;
  }
}

/**
 * On iPhone, Margin from the Home Screen keeps its own storage, so it
 * would make up a new number and count as a second phone. When it carries
 * on from the browser (carry.web.ts), it takes the browser's number
 * instead, if it hasn't got one of its own yet.
 */
export function adoptPhoneId(id: string): void {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  try {
    if (!localStorage.getItem(ID)) localStorage.setItem(ID, id);
  } catch {
    // no storage: nothing to keep
  }
}

/** Opened from its Home Screen icon (full screen), not a browser tab. */
function openedFromHomeScreen(): boolean {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}
