-- 1. The browser's two encryption keys, so each wake-up can carry a small
--    locked message ("thinking" or "daily") that only that browser can
--    read. iPhones handle these more reliably than empty wake-ups.
ALTER TABLE reminders ADD COLUMN p256dh TEXT;
ALTER TABLE reminders ADD COLUMN auth TEXT;

-- 2. A short record of recent sends and what the notification service
--    answered, to find out why an alert didn't arrive. No addresses:
--    only which service (Apple, Google...), the kind, and the answer.
CREATE TABLE sends (
  sent_at INTEGER NOT NULL, -- milliseconds since 1970, UTC
  kind TEXT NOT NULL,
  service TEXT NOT NULL,
  status INTEGER NOT NULL,
  reason TEXT
);
