-- Itta! database for the Vercel site (Supabase project xlvuiosaoxejyjvdnyvn, Tokyo).
-- This is a record of what's set up in Supabase. It is NOT applied automatically:
-- changing this file does nothing until the same SQL is run in Supabase
-- (SQL Editor, or ask Claude to apply it as a migration). Keep the two in step.
-- Applied 2026-12-09 as migration "itta_docs".
--
-- Also required in the dashboard: Authentication › Sign In / Providers ›
-- "Allow anonymous sign-ins" = on.

-- Shared data: one row per document, like the artifact's db (collection + id).
create table public.docs (
  col text not null check (col in ('profiles','pub','links','sends','reactions','usernames')),
  id text not null check (char_length(id) between 1 and 64),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (octet_length(data::text) < 262144),
  updated_at timestamptz not null default now(),
  primary key (col, id)
);
create index docs_owner_idx on public.docs (owner);

alter table public.docs enable row level security;
revoke all on public.docs from anon;
grant select, insert, update, delete on public.docs to authenticated;

-- Reading: signed-in people can read shared profiles, friends lists, collected stamps,
-- reactions and usernames. Places sent to someone are readable only by sender and recipient.
create policy "read shared docs" on public.docs for select to authenticated
  using (col <> 'sends' or owner = (select auth.uid()) or data->'to' ? (select auth.uid())::text);

-- Writing: you can only write your own documents. Usernames point at you.
create policy "insert own docs" on public.docs for insert to authenticated
  with check (
    owner = (select auth.uid())
    and (case when col = 'usernames' then data->>'uid' = (select auth.uid())::text
              else id = (select auth.uid())::text end)
  );
create policy "update own docs" on public.docs for update to authenticated
  using (owner = (select auth.uid()))
  with check (
    owner = (select auth.uid())
    and (case when col = 'usernames' then data->>'uid' = (select auth.uid())::text
              else id = (select auth.uid())::text end)
  );
create policy "delete own docs" on public.docs for delete to authenticated
  using (owner = (select auth.uid()));

create or replace function public.docs_touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
create trigger docs_touch before update on public.docs for each row execute function public.docs_touch();
