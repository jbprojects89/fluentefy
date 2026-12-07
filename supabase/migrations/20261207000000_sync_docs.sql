-- Account sync: one row per synced document (preferences, a profile per
-- language, placement results). Each user reads and writes only their rows.
create table if not exists public.sync_docs (
  user_id uuid not null references auth.users (id) on delete cascade,
  key text not null check (char_length(key) <= 80),
  data jsonb not null,
  changed_at bigint not null,          -- client clock (ms) of the change this row holds
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.sync_docs enable row level security;

drop policy if exists "sync_docs own select" on public.sync_docs;
create policy "sync_docs own select" on public.sync_docs for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "sync_docs own insert" on public.sync_docs;
create policy "sync_docs own insert" on public.sync_docs for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "sync_docs own update" on public.sync_docs;
create policy "sync_docs own update" on public.sync_docs for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "sync_docs own delete" on public.sync_docs;
create policy "sync_docs own delete" on public.sync_docs for delete to authenticated using ((select auth.uid()) = user_id);

create or replace function public.sync_docs_touch() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists sync_docs_touch on public.sync_docs;
create trigger sync_docs_touch before update on public.sync_docs for each row execute function public.sync_docs_touch();
