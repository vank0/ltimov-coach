-- Live workouts: a workout is 'live' from "Започни" until the coach clicks "Приключи".
-- Only 'done' rows count (history, punch card); existing rows are done.
alter table public.workouts
  add column status text not null default 'done' check (status in ('live', 'done')),
  add column started_at timestamptz,
  add column ended_at timestamptz;

-- Routines: one reusable session (name + exercises).
create table public.routines (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null,
  ex jsonb not null default '[]',
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger touch before update on public.routines for each row execute function public.touch();
alter table public.routines enable row level security;
create policy own on public.routines for all to authenticated
  using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
create policy mfa on public.routines as restrictive for all to authenticated
  using ((select public.mfa_ok())) with check ((select public.mfa_ok()));
create index on public.routines (owner);
