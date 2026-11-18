-- Anonymous counts: one row per phone per day that Margin was opened.
-- `id` is a random number made up on the phone (not a name, not an
-- account). Nothing about notes, questions or answers.
CREATE TABLE opens (
  id TEXT NOT NULL,
  day TEXT NOT NULL,            -- the phone's own date, e.g. 2026-11-18
  home INTEGER NOT NULL,        -- 1 if opened from the Home Screen
  done INTEGER NOT NULL,        -- 1 if that day's practice was finished
  PRIMARY KEY (id, day)
);

CREATE INDEX opens_by_day ON opens (day);
