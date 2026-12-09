-- Optional deadlines on action items, for "Add to Google Calendar".
-- Run once in Supabase → SQL Editor. Safe to re-run.
alter table action_items add column if not exists due_date date;  -- a real calendar date, when the document states one
alter table action_items add column if not exists due_rule text;  -- plain relative timing, e.g. "Up to 180 days before your card expires"
notify pgrst, 'reload schema';
