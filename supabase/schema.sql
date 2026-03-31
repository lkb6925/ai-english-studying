create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  plan_tier text not null default 'free' check (plan_tier in ('free', 'premium')),
  created_at timestamptz not null default now()
);

create table if not exists public.rank_rules (
  id uuid primary key default gen_random_uuid(),
  rank_color text not null unique check (rank_color in ('red', 'orange', 'yellow', 'green', 'blue', 'purple', 'master')),
  min_click_count int,
  max_click_count int,
  created_at timestamptz not null default now()
);

create table if not exists public.user_words (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lemma text not null,
  surface text not null,
  click_count int not null default 0 check (click_count >= 0),
  rank_color text not null check (rank_color in ('red', 'orange', 'yellow', 'green', 'blue', 'purple', 'master')),
  updated_at timestamptz not null default now(),
  unique (user_id, lemma)
);

insert into public.rank_rules (rank_color, min_click_count, max_click_count)
values
  ('red', 1, 2),
  ('orange', 3, 3),
  ('yellow', 4, 5),
  ('green', 6, 7),
  ('blue', 8, 9),
  ('purple', 10, null),
  ('master', null, null)
on conflict (rank_color) do update set
  min_click_count = excluded.min_click_count,
  max_click_count = excluded.max_click_count;

alter table public.profiles enable row level security;
alter table public.user_words enable row level security;
alter table public.rank_rules enable row level security;

create policy "read own profile" on public.profiles
for select to authenticated using (auth.uid() = id);

create policy "manage own profile" on public.profiles
for all to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "read own words" on public.user_words
for select to authenticated using (auth.uid() = user_id);

create policy "manage own words" on public.user_words
for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "read rank rules" on public.rank_rules
for select to authenticated using (true);
