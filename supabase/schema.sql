create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  plan_tier text not null default 'free' check (plan_tier in ('free', 'premium')),
  created_at timestamptz not null default now()
);

create table if not exists public.rank_rules (
  id bigserial primary key,
  rank_color text not null unique check (rank_color in ('red','orange','yellow','green','blue','purple')),
  min_click_count integer not null,
  max_click_count integer,
  check (max_click_count is null or max_click_count >= min_click_count)
);

create table if not exists public.user_words (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lemma text not null,
  surface text not null,
  click_count integer not null default 0,
  rank_color text not null check (rank_color in ('red','orange','yellow','green','blue','purple')),
  updated_at timestamptz not null default now(),
  unique (user_id, lemma)
);

create index if not exists idx_user_words_user_rank on public.user_words (user_id, rank_color, updated_at desc);

alter table public.profiles enable row level security;
alter table public.rank_rules enable row level security;
alter table public.user_words enable row level security;

create policy if not exists "profiles_select_own" on public.profiles
for select using (auth.uid() = id);

create policy if not exists "profiles_upsert_own" on public.profiles
for all using (auth.uid() = id) with check (auth.uid() = id);

create policy if not exists "rank_rules_read_all" on public.rank_rules
for select using (true);

create policy if not exists "user_words_select_own" on public.user_words
for select using (auth.uid() = user_id);

create policy if not exists "user_words_insert_own" on public.user_words
for insert with check (auth.uid() = user_id);

create policy if not exists "user_words_update_own" on public.user_words
for update using (auth.uid() = user_id);

insert into public.rank_rules (rank_color, min_click_count, max_click_count)
values
  ('red', 1, 2),
  ('orange', 3, 3),
  ('yellow', 4, 5),
  ('green', 6, 7),
  ('blue', 8, 9),
  ('purple', 10, null)
on conflict (rank_color) do update
set min_click_count = excluded.min_click_count,
    max_click_count = excluded.max_click_count;
