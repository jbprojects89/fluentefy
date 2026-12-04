-- Placement test results. Each learner (anonymous or signed-in Supabase user)
-- can only read and write their own rows.
create table if not exists public.placement_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lang text not null check (lang in ('en', 'es')),
  level text not null check (level in ('A1','A2','B1','B2','C1','C2')),
  theta real not null,
  se real not null,
  by_skill jsonb not null default '{}'::jsonb,
  writing jsonb,
  responses jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists placement_results_user_idx
  on public.placement_results (user_id, created_at desc);

alter table public.placement_results enable row level security;

create policy "own results: select" on public.placement_results
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "own results: insert" on public.placement_results
  for insert to authenticated with check ((select auth.uid()) = user_id);
