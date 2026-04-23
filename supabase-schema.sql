-- Run this in your Supabase SQL editor

create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  display_name text,
  avatar_url text,
  created_at timestamptz default now() not null
);

create table public.games (
  id uuid primary key default gen_random_uuid(),
  bgg_id integer unique not null,
  title text not null,
  thumbnail text,
  year integer,
  description text,
  min_players integer,
  max_players integer,
  play_time integer,
  bgg_rating decimal(4,2),
  rank integer,
  is_expansion boolean default false not null,
  cached_at timestamptz not null
);

create index games_title_search on public.games using gin(to_tsvector('english', title));
create index games_rank on public.games (rank) where rank is not null;

create table public.user_games (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  game_id uuid references public.games(id) on delete cascade not null,
  owned boolean default false not null,
  wishlist boolean default false not null,
  rating integer check (rating >= 1 and rating <= 10),
  play_count integer default 0 not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique (user_id, game_id)
);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.games enable row level security;
alter table public.user_games enable row level security;

-- profiles: anyone can read, only owner can write
create policy "profiles_select_all" on public.profiles for select using (true);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

-- games: anyone can read, authenticated users can insert (cache new games)
create policy "games_select_all" on public.games for select using (true);
create policy "games_insert_auth" on public.games for insert with check (auth.role() = 'authenticated');

-- user_games: anyone can read, only owner can write
create policy "user_games_select_all" on public.user_games for select using (true);
create policy "user_games_insert_own" on public.user_games for insert with check (auth.uid() = user_id);
create policy "user_games_update_own" on public.user_games for update using (auth.uid() = user_id);
create policy "user_games_delete_own" on public.user_games for delete using (auth.uid() = user_id);

-- Auto-create profile on sign up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
