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
 * 3. When someone starts thinking, the website also sends the moment the
 *    thinking time ends (POST /alert). That one is sent on the second,
 *    and the service worker shows "Now, write." instead.
 *
 * What's stored: the browser's notification address, its keys and the
 * times. No notes, no names, no email. Each wake-up carries one word,
 * "thinking" or "daily", locked with the browser's own key (the standard
 * web push encryption) so only that browser can read it.
 *
 * It also keeps anonymous counts (POST /hello): each time Margin opens,
 * a random number made up on the phone, whether it was opened from the
 * Home Screen, and whether that day was finished. The numbers are on a
 * private page: GET /stats?key=… (the key is the STATS_KEY secret).
 */

export interface Env {
  DB: D1Database;
  /** Public half of the signing key (also in the website's config). */
  VAPID_PUBLIC_KEY: string;
  /** Private half, as a JSON Web Key. A secret: never in the code. */
  VAPID_PRIVATE_KEY: string;
  /** Who's sending, for the push services (a link). */
  CONTACT: string;
  /** Opens the private numbers page. A secret: never in the code. */
  STATS_KEY: string;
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
/** Thinking lasts minutes, not hours. */
const MAX_THINKING = 3 * 60 * MINUTE;

/** Only real browser notification services, never any other address. */
const PUSH_SERVICES = [
  'push.apple.com', // Safari, iPhone
  'googleapis.com', // Chrome, Android
  'push.services.mozilla.com', // Firefox
  'notify.windows.com', // Edge
];

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const url = new URL(request.url);
    const { pathname } = url;
    if (request.method === 'POST' && pathname === '/reminders') return planReminders(request, env);
    if (request.method === 'POST' && pathname === '/alert') return planThinkingAlert(request, env);
    if (request.method === 'POST' && pathname === '/hello') return countOpen(request, env);
    if (request.method === 'GET' && pathname === '/stats') return showStats(url, env);
    return reply(404, 'Not found');
  },

  async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
    await sendDueReminders(env, Date.now());
  },
} satisfies ExportedHandler<Env>;

/** The browser's keys for locking messages to it (from the subscription). */
type Keys = { p256dh: string; auth: string };

function readKeys(value: unknown): Keys | null {
  const keys = value as Partial<Keys> | null | undefined;
  if (
    typeof keys?.p256dh === 'string' &&
    typeof keys.auth === 'string' &&
    /^[A-Za-z0-9_-]{80,100}$/.test(keys.p256dh) &&
    /^[A-Za-z0-9_-]{16,32}$/.test(keys.auth)
  ) {
    return { p256dh: keys.p256dh, auth: keys.auth };
  }
  return null;
}

/** POST /reminders {endpoint, keys, times: [ms, ...]} — an empty list cancels. */
async function planReminders(request: Request, env: Env): Promise<Response> {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return reply(400, 'Expected JSON');
  }
  const { endpoint, times, keys } = (input ?? {}) as {
    endpoint?: unknown;
    times?: unknown;
    keys?: unknown;
  };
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

  const lock = readKeys(keys);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM reminders WHERE endpoint = ? AND kind = 'daily'").bind(endpoint),
    ...[...new Set(times as number[])].map((at) =>
      env.DB.prepare(
        "INSERT OR REPLACE INTO reminders (endpoint, at, kind, p256dh, auth) VALUES (?, ?, 'daily', ?, ?)",
      ).bind(endpoint, at, lock?.p256dh ?? null, lock?.auth ?? null),
    ),
  ]);
  return reply(200, 'OK');
}

/** POST /alert {endpoint, keys, at: ms} — when thinking ends. `at: null` cancels. */
async function planThinkingAlert(request: Request, env: Env): Promise<Response> {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return reply(400, 'Expected JSON');
  }
  const { endpoint, at, keys } = (input ?? {}) as {
    endpoint?: unknown;
    at?: unknown;
    keys?: unknown;
  };
  if (typeof endpoint !== 'string' || !isPushService(endpoint)) {
    return reply(400, 'Unknown notification address');
  }
  const now = Date.now();
  if (at !== null && !(Number.isInteger(at) && (at as number) > now && (at as number) < now + MAX_THINKING)) {
    return reply(400, 'The alert must be within the next few hours');
  }
  const lock = readKeys(keys);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM reminders WHERE endpoint = ? AND kind = 'thinking'").bind(endpoint),
    ...(at === null
      ? []
      : [
          env.DB.prepare(
            "INSERT OR REPLACE INTO reminders (endpoint, at, kind, p256dh, auth) VALUES (?, ?, 'thinking', ?, ?)",
          ).bind(endpoint, at, lock?.p256dh ?? null, lock?.auth ?? null),
        ]),
  ]);
  return reply(200, 'OK');
}

/** POST /hello {id, day, home, done} — Margin was opened (anonymous). */
async function countOpen(request: Request, env: Env): Promise<Response> {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return reply(400, 'Expected JSON');
  }
  const { id, day, home, done } = (input ?? {}) as Record<string, unknown>;
  if (
    typeof id !== 'string' ||
    !/^[A-Za-z0-9-]{16,40}$/.test(id) ||
    typeof day !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
    Math.abs(Date.parse(day) - Date.now()) > 2 * DAY ||
    typeof home !== 'boolean' ||
    typeof done !== 'boolean'
  ) {
    return reply(400, 'Expected {id, day, home, done}');
  }
  // Once from the Home Screen or finished, the day stays that way.
  await env.DB.prepare(
    `INSERT INTO opens (id, day, home, done) VALUES (?, ?, ?, ?)
     ON CONFLICT (id, day) DO UPDATE SET
       home = MAX(home, excluded.home), done = MAX(done, excluded.done)`,
  )
    .bind(id, day, home ? 1 : 0, done ? 1 : 0)
    .run();
  return reply(200, 'OK');
}

/** GET /stats?key=… — the private numbers page. */
async function showStats(url: URL, env: Env): Promise<Response> {
  const key = url.searchParams.get('key') ?? '';
  if (!env.STATS_KEY || !(await sameText(key, env.STATS_KEY))) return reply(404, 'Not found');

  const today = new Date().toISOString().slice(0, 10);
  const since = (days: number) => new Date(Date.now() - (days - 1) * DAY).toISOString().slice(0, 10);
  const periods = [
    { label: 'Today', from: today },
    { label: 'Last 7 days', from: since(7) },
    { label: 'Last 30 days', from: since(30) },
    { label: 'All time', from: '2000-01-01' },
  ];
  const rows = await env.DB.batch(
    periods.map(({ from }) =>
      env.DB.prepare(
        `SELECT COUNT(*) AS people,
                COALESCE(SUM(home), 0) AS home,
                COALESCE(SUM(done), 0) AS done,
                COALESCE(SUM(days >= 2), 0) AS back
         FROM (SELECT id, MAX(home) AS home, MAX(done) AS done, COUNT(DISTINCT day) AS days
               FROM opens WHERE day >= ? GROUP BY id)`,
      ).bind(from),
    ),
  );
  const cells = periods
    .map(({ label }, i) => {
      const r = (rows[i].results[0] ?? {}) as { people?: number; home?: number; done?: number; back?: number };
      // "Came back" needs two days, so it means nothing for today alone.
      const back = label === 'Today' ? '–' : (r.back ?? 0);
      return `<tr><th>${label}</th><td>${r.people ?? 0}</td><td>${r.home ?? 0}</td><td>${r.done ?? 0}</td><td>${back}</td></tr>`;
    })
    .join('');
  const page = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Margin in numbers</title><style>
body{font:16px/1.4 -apple-system,system-ui,sans-serif;background:#FBFBFB;color:#1a1a1a;margin:0;padding:32px 16px}
main{max-width:560px;margin:0 auto}h1{font-size:24px;margin:0 0 4px}p{color:#6b6b6b;margin:0 0 24px}
table{width:100%;border-collapse:collapse;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,.06)}
th,td{padding:14px 8px;text-align:right;border-bottom:1px solid #eee}tr:last-child th,tr:last-child td{border-bottom:0}
th:first-child{text-align:left}thead th{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#6b6b6b;font-weight:600}
td{font-size:20px;font-variant-numeric:tabular-nums}small{display:block;margin-top:16px;color:#6b6b6b}
</style></head><body><main><h1>Margin in numbers</h1>
<p>Phones that opened Margin. Anonymous: no names, no notes.</p>
<table><thead><tr><th></th><th>Opened</th><th>Home Screen</th><th>Finished a day</th><th>Came back</th></tr></thead>
<tbody>${cells}</tbody></table>
<small>Came back: opened Margin on two or more different days in that period.</small>
<small>Website only. Days follow UTC here; each phone counts its own date. Start over counts as a new phone.</small>
<small>Until 30 November 2026, an iPhone that moved Margin to its Home Screen was counted as two phones (the Home Screen copy made up its own number). Since then it keeps the browser's number. Numbers from before then are too high by up to the Home Screen count.</small>
</main></body></html>`;
  return new Response(page, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

/** Compares two texts without giving away how much of them matched. */
async function sameText(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all(
    [a, b].map(async (value) => new Uint8Array(await crypto.subtle.digest('SHA-256', text(value)))),
  );
  return x.every((byte, i) => byte === y[i]);
}

export async function sendDueReminders(env: Env, now: number): Promise<number> {
  await env.DB.prepare('DELETE FROM reminders WHERE at < ?')
    .bind(now - TOO_LATE)
    .run();
  // Daily reminders that are due, and thinking alerts due before the next
  // run (those wait here for their exact second, so they're on time).
  const { results } = await env.DB.prepare(
    `SELECT endpoint, at, kind, p256dh, auth FROM reminders
     WHERE at <= ? OR (kind = 'thinking' AND at < ?)
     ORDER BY at LIMIT ?`,
  )
    .bind(now, now + MINUTE, SEND_PER_RUN)
    .all<Reminder>();
  if (results.length === 0) return 0;
  // Claim the ones that will wait, so the next run doesn't send them too.
  const waiting = results.filter((reminder) => reminder.at > now);
  if (waiting.length > 0) {
    await env.DB.batch(
      waiting.map(({ endpoint, at }) =>
        env.DB.prepare('DELETE FROM reminders WHERE endpoint = ? AND at = ?').bind(endpoint, at),
      ),
    );
  }

  const signatures = new Map<string, Promise<string>>();
  const outcomes = await Promise.all(
    results.map(async (reminder) => {
      if (reminder.at > now) await sleep(reminder.at - Date.now());
      const answer = await wake(reminder, env, signatures).catch((error) => ({
        status: 0,
        reason: String(error).slice(0, 200),
      }));
      return { ...reminder, ...answer, sentAt: Date.now() };
    }),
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
  // Keep a short record of how each send went (no addresses).
  await env.DB.batch([
    ...outcomes.map(({ sentAt, kind, endpoint, status, reason }) =>
      env.DB.prepare(
        'INSERT INTO sends (sent_at, kind, service, status, reason) VALUES (?, ?, ?, ?, ?)',
      ).bind(sentAt, kind, new URL(endpoint).hostname, status, reason),
    ),
    env.DB.prepare('DELETE FROM sends WHERE sent_at < ?').bind(now - 14 * DAY),
  ]);
  // For Cloudflare's logs: how each send went (no addresses).
  console.log('Reminders sent:', outcomes.map((o) => o.status).join(' '));
  return outcomes.filter((o) => o.status >= 200 && o.status < 300).length;
}

type Reminder = {
  endpoint: string;
  at: number;
  kind: string;
  p256dh: string | null;
  auth: string | null;
};

/**
 * Wakes the browser with one locked word ("thinking" or "daily"), or with
 * an empty wake-up for browsers that never sent their keys. Returns the
 * service's answer.
 */
async function wake(
  reminder: Reminder,
  env: Env,
  signatures: Map<string, Promise<string>>,
): Promise<{ status: number; reason: string | null }> {
  const { endpoint } = reminder;
  const audience = new URL(endpoint).origin;
  let signature = signatures.get(audience);
  if (!signature) {
    signature = sign(audience, env);
    signatures.set(audience, signature);
  }
  const headers: Record<string, string> = {
    Authorization: await signature,
    TTL: '3600', // if the phone is off for an hour, skip it
    // Deliver right away, even in Low Power Mode: these are on a timer.
    Urgency: 'high',
  };
  let body: Uint8Array = new Uint8Array(0);
  if (reminder.p256dh && reminder.auth) {
    body = await encrypt(text(JSON.stringify({ kind: reminder.kind })), reminder.p256dh, reminder.auth);
    headers['Content-Encoding'] = 'aes128gcm';
    headers['Content-Type'] = 'application/octet-stream';
  }
  const response = await fetch(endpoint, { method: 'POST', headers, body });
  // Apple and Google explain a refusal in the reply (e.g. "BadJwtToken").
  const reason = response.ok ? null : (await response.text().catch(() => '')).slice(0, 200);
  return { status: response.status, reason };
}

/**
 * Locks a message so only one browser can read it: the standard web push
 * encryption (RFC 8291, "aes128gcm"), with the browser's two keys.
 */
async function encrypt(message: Uint8Array, p256dh: string, auth: string): Promise<Uint8Array> {
  const browserKey = fromBase64url(p256dh);
  const authSecret = fromBase64url(auth);

  // A one-time key pair for this message.
  const ours = (await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, [
    'deriveBits',
  ])) as CryptoKeyPair;
  const ourPublic = new Uint8Array((await crypto.subtle.exportKey('raw', ours.publicKey)) as ArrayBuffer);
  const theirs = await crypto.subtle.importKey(
    'raw',
    browserKey,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    [],
  );
  const shared = new Uint8Array(
    await crypto.subtle.deriveBits(
      // (Cloudflare's type names this `$public`; the real name is `public`.)
      { name: 'ECDH', public: theirs } as unknown as SubtleCryptoDeriveKeyAlgorithm,
      ours.privateKey,
      256,
    ),
  );

  const keyInfo = concat(text('WebPush: info\0'), browserKey, ourPublic);
  const ikm = await hmac(await hmac(authSecret, shared), concat(keyInfo, new Uint8Array([1])));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, text('Content-Encoding: aes128gcm\0\x01'))).slice(0, 16);
  const nonce = (await hmac(prk, text('Content-Encoding: nonce\0\x01'))).slice(0, 12);

  const aes = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const sealed = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: nonce },
      aes,
      concat(message, new Uint8Array([2])), // 2 = this is the last (only) part
    ),
  );

  // Header: salt, part size (4096), then our one-time public key.
  const header = new Uint8Array(16 + 4 + 1 + ourPublic.length);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, 4096);
  header[20] = ourPublic.length;
  header.set(ourPublic, 21);
  return concat(header, sealed);
}

async function hmac(key: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  const signer = await crypto.subtle.importKey(
    'raw',
    key,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return new Uint8Array(await crypto.subtle.sign('HMAC', signer, data));
}

function concat(...parts: Uint8Array[]): Uint8Array {
  const all = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    all.set(part, offset);
    offset += part.length;
  }
  return all;
}

function fromBase64url(value: string): Uint8Array {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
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
