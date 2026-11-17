-- One row per planned reminder: which browser to wake, and when.
-- `endpoint` is the address the browser gave us for its notifications.
-- Nothing else is stored: no notes, no names, no email.
CREATE TABLE reminders (
  endpoint TEXT NOT NULL,
  at INTEGER NOT NULL, -- milliseconds since 1970, UTC
  PRIMARY KEY (endpoint, at)
);

CREATE INDEX reminders_by_time ON reminders (at);
