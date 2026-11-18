-- Two kinds of wake-up: the daily reminder, and "Now, write." when the
-- thinking time ends. A new daily plan only replaces the daily ones.
ALTER TABLE reminders ADD COLUMN kind TEXT NOT NULL DEFAULT 'daily';
