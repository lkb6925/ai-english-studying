-- Tap & Know initial schema
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  plan_tier text not null default 'free' check (plan_tier in ('free', 'premium')),
  created_at timestamptz not null default now()
);

create table if not exists public.rank_rules (
  id bigserial primary key,
  rank_color text not null check (rank_color in ('red', 'orange', 'yellow', 'green', 'blue', 'purple', 'master')),
  min_click_count integer not null,
  max_click_count integer,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint rank_rules_bounds check (max_click_count is null or min_click_count <= max_click_count)
);

create table if not exists public.user_words (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lemma text not null,
  surface text not null,
  click_count integer not null default 0,
  rank_color text not null default 'red' check (rank_color in ('red', 'orange', 'yellow', 'green', 'blue', 'purple', 'master')),
  updated_at timestamptz not null default now(),
  unique (user_id, lemma)
);

alter table public.profiles enable row level security;
alter table public.rank_rules enable row level security;
alter table public.user_words enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

create policy "rank_rules_read_all"
  on public.rank_rules for select
  using (true);

create policy "user_words_select_own"
  on public.user_words for select
  using (auth.uid() = user_id);

create policy "user_words_insert_own"
  on public.user_words for insert
  with check (auth.uid() = user_id);

create policy "user_words_update_own"
  on public.user_words for update
  using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, plan_tier)
  values (new.id, 'free')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

insert into public.rank_rules (rank_color, min_click_count, max_click_count)
select * from (values
  ('red', 1, 2),
  ('orange', 3, 3),
  ('yellow', 4, 5),
  ('green', 6, 7),
  ('blue', 8, 9),
  ('purple', 10, null)
) as seeded(rank_color, min_click_count, max_click_count)
where not exists (select 1 from public.rank_rules);
