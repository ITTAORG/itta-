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

-- ---------------------------------------------------------------------------
-- Applied 2026-12-09 as migration "itta_login_and_vault".
-- 1. Private backup of each person's stamp book ("vault"): readable only by its owner.
alter table public.docs drop constraint docs_col_check;
alter table public.docs add constraint docs_col_check check (col in ('profiles','pub','links','sends','reactions','usernames','vault'));
drop policy "read shared docs" on public.docs;
create policy "read shared docs" on public.docs for select to authenticated
  using (
    owner = (select auth.uid())
    or (col not in ('sends','vault'))
    or (col = 'sends' and data->'to' ? (select auth.uid())::text)
  );

-- 2. Username + password. Called by a signed-in person for their OWN account and their OWN username.
-- The password is stored only as a bcrypt hash. Login email is internal (username@users.itta.invalid):
-- no emails are ever sent to it. There is no password reset.
create or replace function public.set_login(p_username text, p_password text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  em text;
begin
  if uid is null then raise exception 'Not signed in' using errcode = '28000'; end if;
  if p_username is null or p_username !~ '^[a-z0-9._]{3,20}$' then raise exception 'Bad username' using errcode = '22023'; end if;
  if p_password is null or char_length(p_password) < 8 or octet_length(p_password) > 72 then
    raise exception 'Password must be 8 to 72 characters' using errcode = '22023'; end if;
  if not exists (select 1 from public.docs where col = 'usernames' and id = p_username and owner = uid) then
    raise exception 'That username isn''t yours' using errcode = '42501'; end if;
  em := p_username || '@users.itta.invalid';
  update auth.users set
    email = em,
    encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf', 10)),
    email_confirmed_at = coalesce(email_confirmed_at, now()),
    is_anonymous = false,
    raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"provider":"email","providers":["email"]}'::jsonb,
    updated_at = now()
  where id = uid;
  insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), uid, uid::text, 'email',
          jsonb_build_object('sub', uid::text, 'email', em, 'email_verified', true), now(), now(), now())
  on conflict (provider_id, provider) do update set identity_data = excluded.identity_data, updated_at = now();
end $$;
revoke all on function public.set_login(text, text) from public, anon;
grant execute on function public.set_login(text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Applied 2026-12-15 as migration "itta_joint_trips".
-- Joint trips. trips/t<10 letters or digits> is made by its creator and lists the invited members.
-- tripme/<trip id>.<your id> holds what you add to that trip: places shared, 👍 votes, trip stamps
-- and photo paths. Only the trip's creator and members can read either; you can only write your own.
alter table public.docs drop constraint docs_col_check;
alter table public.docs add constraint docs_col_check check (col in ('profiles','pub','links','sends','reactions','usernames','vault','trips','tripme'));

create or replace function public.is_trip_member(p_trip text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.docs d where d.col = 'trips' and d.id = p_trip
    and (d.owner = (select auth.uid()) or d.data->'members' ? (select auth.uid())::text));
$$;
revoke all on function public.is_trip_member(text) from public, anon;
grant execute on function public.is_trip_member(text) to authenticated;

drop policy "read shared docs" on public.docs;
create policy "read shared docs" on public.docs for select to authenticated
  using (
    owner = (select auth.uid())
    or (col not in ('sends','vault','trips','tripme'))
    or (col = 'sends' and data->'to' ? (select auth.uid())::text)
    or (col = 'trips' and data->'members' ? (select auth.uid())::text)
    or (col = 'tripme' and public.is_trip_member(split_part(id, '.', 1)))
  );

drop policy "insert own docs" on public.docs;
create policy "insert own docs" on public.docs for insert to authenticated
  with check (
    owner = (select auth.uid())
    and (case
      when col = 'usernames' then data->>'uid' = (select auth.uid())::text
      when col = 'trips' then id ~ '^t[a-z0-9]{10}$'
      when col = 'tripme' then id = split_part(id, '.', 1) || '.' || (select auth.uid())::text and public.is_trip_member(split_part(id, '.', 1))
      else id = (select auth.uid())::text end)
  );
drop policy "update own docs" on public.docs;
create policy "update own docs" on public.docs for update to authenticated
  using (owner = (select auth.uid()))
  with check (
    owner = (select auth.uid())
    and (case
      when col = 'usernames' then data->>'uid' = (select auth.uid())::text
      when col = 'trips' then id ~ '^t[a-z0-9]{10}$'
      when col = 'tripme' then id = split_part(id, '.', 1) || '.' || (select auth.uid())::text and public.is_trip_member(split_part(id, '.', 1))
      else id = (select auth.uid())::text end)
  );

-- Trip photos ("Itta!" moments): private bucket. Path <trip id>/<your id>/<file>.jpg, JPEG up to 1.5 MB.
-- Trip members can see them; you can only add, replace or delete your own.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('trip-photos', 'trip-photos', false, 1500000, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = 1500000, allowed_mime_types = array['image/jpeg'];
create policy "trip photos read" on storage.objects for select to authenticated
  using (bucket_id = 'trip-photos' and public.is_trip_member((storage.foldername(name))[1]));
create policy "trip photos add own" on storage.objects for insert to authenticated
  with check (bucket_id = 'trip-photos' and (storage.foldername(name))[2] = (select auth.uid())::text
    and public.is_trip_member((storage.foldername(name))[1]));
create policy "trip photos replace own" on storage.objects for update to authenticated
  using (bucket_id = 'trip-photos' and owner_id = (select auth.uid())::text)
  with check (bucket_id = 'trip-photos' and (storage.foldername(name))[2] = (select auth.uid())::text
    and public.is_trip_member((storage.foldername(name))[1]));
create policy "trip photos delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'trip-photos' and owner_id = (select auth.uid())::text);
