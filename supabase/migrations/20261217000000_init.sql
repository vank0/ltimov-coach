-- L.TIMOV Coach: single-coach data. Every row belongs to its owner (auth.uid()).

create or replace function public.touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  first text not null,
  last text not null default '',
  phone text not null default '',
  email text not null default '',
  sex text not null default '',
  age int,
  card jsonb not null default '{}',
  program jsonb,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null,
  kind text not null check (kind in ('training','massage','plan','other')),
  price numeric(10,2) not null default 0,
  sessions int check (sessions is null or sessions > 0),
  valid_days int check (valid_days is null or valid_days > 0),
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  code text not null,
  type text not null check (type in ('percent','fixed')),
  value numeric(10,2) not null check (value >= 0),
  valid_from date,
  valid_to date,
  max_uses int check (max_uses is null or max_uses > 0),
  service_ids uuid[],
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner, code)
);

create table public.sales (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  client_id uuid not null references public.clients on delete cascade,
  service_id uuid references public.services on delete set null,
  name text not null,
  kind text not null,
  sessions int,
  list_price numeric(10,2) not null default 0,
  coupon_id uuid references public.coupons on delete set null,
  discount numeric(10,2) not null default 0,
  price numeric(10,2) not null default 0,
  start date not null default current_date,
  "end" date,
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  client_id uuid not null references public.clients on delete cascade,
  sale_id uuid references public.sales on delete set null,
  date date not null default current_date,
  amount numeric(10,2) not null,
  method text not null default '',
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  client_id uuid not null references public.clients on delete cascade,
  date date not null,
  time text not null,
  dur int not null default 60,
  kind text not null default 'Тренировка',
  service_id uuid references public.services on delete set null,
  status text not null default 'planned' check (status in ('planned','done','cancel')),
  note text not null default '',
  sale_id uuid references public.sales on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  client_id uuid not null references public.clients on delete cascade,
  sale_id uuid references public.sales on delete set null,
  appointment_id uuid references public.appointments on delete set null,
  date date not null,
  t bigint not null default 0,
  day_name text not null default '',
  day_id text,
  ex jsonb not null default '[]',
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.measures (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  client_id uuid not null references public.clients on delete cascade,
  date date not null,
  w numeric, fat numeric, muscle numeric, chest numeric, waist numeric, hips numeric, thigh numeric, arm numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null,
  grp text not null default 'Друго',
  risk text not null default '',
  alt text not null default '',
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner, name)
);

create table public.templates (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null,
  repeat boolean not null default true,
  days jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  client_id uuid not null references public.clients on delete cascade,
  date date not null default current_date,
  label text not null default '',
  path text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['clients','services','coupons','sales','payments','appointments','workouts','measures','exercises','templates','photos'] loop
    execute format('create trigger touch before update on public.%I for each row execute function public.touch()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy own on public.%I for all to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()))', t);
    execute format('create index on public.%I (owner)', t);
  end loop;
end $$;

create index on public.sales (client_id);
create index on public.payments (client_id);
create index on public.payments (sale_id);
create index on public.appointments (date);
create index on public.appointments (client_id);
create index on public.workouts (client_id);
create index on public.workouts (sale_id);
create index on public.measures (client_id);
create index on public.photos (client_id);

-- private photo bucket: <owner>/<client_id>/<uuid>.jpg
insert into storage.buckets (id, name, public) values ('photos', 'photos', false) on conflict do nothing;
create policy "photos own select" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "photos own insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "photos own delete" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
