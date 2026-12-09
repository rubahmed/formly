-- One-shot setup for a NEW Supabase project (no sign-in version of formly).
-- Paste the whole file into Supabase → SQL Editor → New query → Run.
-- Safe to re-run: everything is "if not exists" / "on conflict do nothing".
--
-- Replaces running 01–08 one by one. It skips the auth.users foreign keys and
-- per-user policies, since the app no longer has accounts.

-- 1. documents: one row per uploaded form
create table if not exists documents (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid,          -- anonymous device id (formly_device cookie), see lib/device.ts
  file_name        text not null,
  form_type        text,
  form_description text,
  storage_path     text,          -- path inside the "documents" storage bucket
  ocr_text         text,
  ai_extraction    jsonb,         -- { fields: [...], generatedAt }
  created_at       timestamptz not null default now()
);
create index if not exists documents_user_id_idx on documents (user_id);

-- 2. action_items: per-document to-dos shown in the sidebar
create table if not exists action_items (
  id          uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents (id) on delete cascade,
  title       text not null,
  detail      text,
  sort_order  integer not null default 0,
  due_date    date,             -- real calendar date, when the document states one
  due_rule    text,             -- relative timing, e.g. "Up to 180 days before your card expires"
  created_at  timestamptz not null default now()
);
create index if not exists action_items_document_id_idx on action_items (document_id);

-- 3. chat_sessions: one chat about one document
create table if not exists chat_sessions (
  id          uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents (id) on delete cascade,
  user_id     uuid,                -- anonymous device id, same as documents.user_id
  language    text not null default 'en'
              check (language in ('en', 'es', 'zh', 'ar', 'fr')),
  title       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists chat_sessions_document_id_idx on chat_sessions (document_id);
create index if not exists chat_sessions_user_id_updated_at_idx on chat_sessions (user_id, updated_at desc);

create or replace function chat_sessions_set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists chat_sessions_set_updated_at_trg on chat_sessions;
create trigger chat_sessions_set_updated_at_trg
  before update on chat_sessions
  for each row execute function chat_sessions_set_updated_at();

-- 4. messages: chat messages within a session
create table if not exists messages (
  id           uuid primary key default gen_random_uuid(),
  session_id   uuid not null references chat_sessions (id) on delete cascade,
  role         text not null check (role in ('user', 'assistant')),
  content      text not null,
  message_meta jsonb,             -- { citations, suggestions, ... }
  created_at   timestamptz not null default now()
);
create index if not exists messages_session_id_created_at_idx
  on messages (session_id, created_at asc);

-- 5. form_reference: scraped official form text used to ground answers
create table if not exists form_reference (
  id            uuid primary key default gen_random_uuid(),
  source        text not null,
  source_url    text,
  source_title  text,
  section_title text,
  page_number   integer,
  form_key      text,
  content       text not null,
  scraped_at    timestamptz not null default now()
);
create index if not exists form_reference_fts_idx
  on form_reference using gin (to_tsvector('english', content));
create index if not exists form_reference_form_key_idx on form_reference (form_key);
create index if not exists form_reference_source_url_idx on form_reference (source_url);

-- 6. Row Level Security: ON with no policies.
-- The app's server and the scraper use the SECRET key, which bypasses RLS.
-- The publishable key (visible in the browser) gets no access to any table.
alter table documents      enable row level security;
alter table action_items   enable row level security;
alter table chat_sessions  enable row level security;
alter table messages       enable row level security;
alter table form_reference enable row level security;

-- 7. Private storage bucket for the original uploaded files
insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do nothing;

-- 8. Make the new tables visible to the API right away
notify pgrst, 'reload schema';
