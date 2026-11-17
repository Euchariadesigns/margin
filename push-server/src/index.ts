/**
 * Margin's reminder service, for the website version only (the phone
 * apps schedule their reminders on the phone itself).
 *
 * A website can't wake a phone at 8:00 by itself, so:
 * 1. The website plans the next week of reminder times, exactly like the
 *    app does (skipping days already practised), and sends them here with
 *    POST /reminders. Each new plan replaces the old one.
 * 2. Every minute, this service sends a "wake up" to each browser whose
 *    reminder is due. The website's service worker (public/sw.js) then
 *    shows "Today's question is ready".
 *
 * What's stored: the browser's notification address and the times. No
 * notes, no names, no email. The wake-up carries no message at all, so
 * there's nothing to encrypt.
 */

export interface Env {
  DB: D1Database;
  /** Public half of the signing key (also in the website's config). */
  VAPID_PUBLIC_KEY: string;
  /** Private half, as a JSON Web Key. A secret: never in the code. */
  VAPID_PRIVATE_KEY: string;
  /** Who's sending, for the push services (a link). */
  CONTACT: string;
}

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
/** The website plans 7 days; allow a little more. */
const MAX_TIMES = 14;
const MAX_AHEAD = 35 * DAY;
/** Free plan: at most 50 outside calls per run, so send 40 a minute at most. */
const SEND_PER_RUN = 40;
/** A reminder more than 30 minutes late isn't a reminder anymore: drop it. */
const TOO_LATE = 30 * MINUTE;

/** Only real browser notification services, never any other address. */
const PUSH_SERVICES = [
  'push.apple.com', // Safari, iPhone
  'googleapis.com', // Chrome, Android
  'push.services.mozilla.com', // Firefox
  'notify.windows.com', // Edge
];

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const { pathname } = new URL(request.url);
    if (request.method === 'POST' && pathname === '/reminders') return planReminders(request, env);
    return reply(404, 'Not found');
  },

  async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
    await sendDueReminders(env, Date.now());
  },
} satisfies ExportedHandler<Env>;

/** POST /reminders {endpoint, times: [ms, ...]} — an empty list cancels. */
async function planReminders(request: Request, env: Env): Promise<Response> {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return reply(400, 'Expected JSON');
  }
  const { endpoint, times } = (input ?? {}) as { endpoint?: unknown; times?: unknown };
  if (typeof endpoint !== 'string' || !isPushService(endpoint)) {
    return reply(400, 'Unknown notification address');
  }
  const now = Date.now();
  if (
    !Array.isArray(times) ||
    times.length > MAX_TIMES ||
    !times.every((t) => Number.isInteger(t) && t > now - MINUTE && t < now + MAX_AHEAD)
  ) {
    return reply(400, 'Times must be up to 14 moments in the coming weeks');
  }

  await env.DB.batch([
    env.DB.prepare('DELETE FROM reminders WHERE endpoint = ?').bind(endpoint),
    ...[...new Set(times as number[])].map((at) =>
      env.DB.prepare('INSERT INTO reminders (endpoint, at) VALUES (?, ?)').bind(endpoint, at),
    ),
  ]);
  return reply(200, 'OK');
}

export async function sendDueReminders(env: Env, now: number): Promise<number> {
  await env.DB.prepare('DELETE FROM reminders WHERE at < ?')
    .bind(now - TOO_LATE)
    .run();
  const { results } = await env.DB.prepare(
    'SELECT endpoint, at FROM reminders WHERE at <= ? ORDER BY at LIMIT ?',
  )
    .bind(now, SEND_PER_RUN)
    .all<{ endpoint: string; at: number }>();
  if (results.length === 0) return 0;

  const signatures = new Map<string, Promise<string>>();
  const outcomes = await Promise.all(
    results.map(async (reminder) => ({
      ...reminder,
      status: await wake(reminder.endpoint, env, signatures).catch((error) => {
        console.log("Reminder failed:", String(error));
        return 0;
      }),
    })),
  );

  const cleanup = outcomes.flatMap(({ endpoint, at, status }) => {
    // The browser unsubscribed (or Margin was removed): forget it entirely.
    if (status === 404 || status === 410) {
      return [env.DB.prepare('DELETE FROM reminders WHERE endpoint = ?').bind(endpoint)];
    }
    // The service is busy or unreachable: try again next minute.
    if (status === 0 || status === 429 || status >= 500) return [];
    return [
      env.DB.prepare('DELETE FROM reminders WHERE endpoint = ? AND at = ?').bind(endpoint, at),
    ];
  });
  if (cleanup.length > 0) await env.DB.batch(cleanup);
  // For Cloudflare's logs: how each send went (no addresses).
  console.log('Reminders sent:', outcomes.map((o) => o.status).join(' '));
  return outcomes.filter((o) => o.status >= 200 && o.status < 300).length;
}

/** Sends an empty push (just "wake up") and returns the HTTP status. */
async function wake(endpoint: string, env: Env, signatures: Map<string, Promise<string>>) {
  const audience = new URL(endpoint).origin;
  let signature = signatures.get(audience);
  if (!signature) {
    signature = sign(audience, env);
    signatures.set(audience, signature);
  }
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: await signature,
      TTL: '3600', // if the phone is off for an hour, skip it
      Urgency: 'normal',
      Topic: 'daily-reminder', // a newer reminder replaces an undelivered one
    },
    body: '',
  });
  return response.status;
}

/** The "VAPID" signature that proves the push comes from Margin. */
async function sign(audience: string, env: Env): Promise<string> {
  const header = base64url(text(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = base64url(
    text(
      JSON.stringify({
        aud: audience,
        exp: Math.floor(Date.now() / 1000) + 12 * 60 * 60,
        sub: env.CONTACT,
      }),
    ),
  );
  const key = await crypto.subtle.importKey(
    'jwk',
    JSON.parse(env.VAPID_PRIVATE_KEY),
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    key,
    text(`${header}.${claims}`),
  );
  const token = `${header}.${claims}.${base64url(new Uint8Array(signature))}`;
  return `vapid t=${token}, k=${env.VAPID_PUBLIC_KEY}`;
}

function isPushService(endpoint: string): boolean {
  try {
    const url = new URL(endpoint);
    return (
      url.protocol === 'https:' &&
      PUSH_SERVICES.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`))
    );
  } catch {
    return false;
  }
}

function text(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

function base64url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function reply(status: number, message: string): Response {
  return new Response(message, { status, headers: { ...CORS, 'Content-Type': 'text/plain' } });
}
