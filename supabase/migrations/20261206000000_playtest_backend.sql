-- Playtest backend: player registration, session tracking, ratings,
-- game status (testing / approved / shelved) and admin reporting views.
--
-- Players sign in with Supabase anonymous sign-in, so every player row is
-- keyed by auth.uid(). Admins are normal Supabase users whose
-- app_metadata.role is 'admin' (set by SQL, see README).

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
$$;

create or replace function public.age_bucket(age int)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when age < 18 then '13-17'
    when age < 25 then '18-24'
    when age < 35 then '25-34'
    when age < 45 then '35-44'
    else '45+'
  end
$$;

-- ---------------------------------------------------------------------------
-- Games and their status (titles/descriptions live in lib/games.ts; a
-- slug missing here shows up as 'testing')
-- ---------------------------------------------------------------------------

create type public.game_status as enum ('testing', 'approved', 'shelved');

create table public.games (
  slug          text primary key check (slug ~ '^[a-z0-9-]+$'),
  title         text not null,
  status        public.game_status not null default 'testing',
  status_note   text,
  updated_at    timestamptz not null default now()
);

create table public.game_status_changes (
  id           bigint generated always as identity primary key,
  game_slug    text not null references public.games (slug) on delete cascade,
  from_status  public.game_status,
  to_status    public.game_status not null,
  note         text,
  changed_by   uuid default auth.uid() references auth.users (id) on delete set null,
  changed_at   timestamptz not null default now()
);
create index game_status_changes_game_idx on public.game_status_changes (game_slug, changed_at desc);

create or replace function public.log_game_status_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  if new.status is distinct from old.status then
    insert into public.game_status_changes (game_slug, from_status, to_status, note)
    values (new.slug, old.status, new.status, new.status_note);
  end if;
  return new;
end;
$$;

create trigger games_status_change
before update on public.games
for each row execute function public.log_game_status_change();

insert into public.games (slug, title) values
  ('dungeonswipe',   'Dungeon Swipe'),
  ('hexheist',       'Hex Heist'),
  ('fishapocalypse', 'Fishapocalypse'),
  ('grimatch',       'Grimatch'),
  ('lockhunt',       'Lock Hunt'),
  ('dungeondash',    'Dungeon Dash'),
  ('polehop',        'Pole Hop'),
  ('bombbreaker',    'Bomb Breaker'),
  ('castleflick',    'Castle Flick'),
  ('opusmagnumlite', 'Orbit Foundry'),
  ('sarisaristack',  'Sari-Sari Stack'),
  ('fliphappens',    'Flip Happens'),
  ('mutiny',         'Mutiny'),
  ('tidepop',        'Tide Pop'),
  ('petalpatch',     'Petal Patch');

-- ---------------------------------------------------------------------------
-- Players
-- ---------------------------------------------------------------------------

create table public.players (
  id               uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  name             text not null check (length(trim(name)) between 1 and 100),
  email            text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 254),
  phone            text not null check (length(phone) between 5 and 32),
  age              int  not null check (age between 13 and 120),
  gender           text not null check (gender in ('female', 'male', 'non_binary', 'prefer_not')),
  country          text not null check (country ~ '^[A-Z]{2}$'),
  consent_version  text not null,
  consent_at       timestamptz not null default now(),
  created_at       timestamptz not null default now()
);
create index players_email_idx on public.players (lower(email));

-- ---------------------------------------------------------------------------
-- Play sessions (one row per continuous play of one game)
-- ---------------------------------------------------------------------------

create table public.sessions (
  id              uuid primary key default gen_random_uuid(),
  player_id       uuid not null default auth.uid() references public.players (id) on delete cascade,
  game_slug       text not null references public.games (slug) on delete cascade,
  started_at      timestamptz not null default now(),
  last_seen_at    timestamptz not null default now(),
  active_seconds  int not null default 0 check (active_seconds between 0 and 86400),
  max_level       int,
  last_progress   text check (length(last_progress) <= 80),
  ended_at        timestamptz
);
create index sessions_game_player_idx on public.sessions (game_slug, player_id, started_at);
create index sessions_player_idx on public.sessions (player_id);

-- ---------------------------------------------------------------------------
-- Ratings (one per player per game; re-rating overwrites)
-- ---------------------------------------------------------------------------

create table public.ratings (
  player_id   uuid not null default auth.uid() references public.players (id) on delete cascade,
  game_slug   text not null references public.games (slug) on delete cascade,
  stars       int  not null check (stars between 1 and 5),
  suggestion  text check (length(suggestion) <= 2000),
  created_at  timestamptz not null default now(),
  primary key (player_id, game_slug)
);
create index ratings_game_idx on public.ratings (game_slug, created_at desc);

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.games               enable row level security;
alter table public.game_status_changes enable row level security;
alter table public.players             enable row level security;
alter table public.sessions            enable row level security;
alter table public.ratings             enable row level security;

-- games: everyone can read (the public list needs status); only admins update.
create policy "games readable by everyone" on public.games
  for select to anon, authenticated using (true);
create policy "admins update games" on public.games
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- status history: admins only (insert happens via the games trigger as the admin).
create policy "admins read status history" on public.game_status_changes
  for select to authenticated using ((select public.is_admin()));
create policy "admins write status history" on public.game_status_changes
  for insert to authenticated with check ((select public.is_admin()));

-- players: own row, admins read all.
create policy "player reads own row" on public.players
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy "player creates own row" on public.players
  for insert to authenticated with check (id = (select auth.uid()));
create policy "player updates own row" on public.players
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- sessions: own rows, admins read all.
create policy "player reads own sessions" on public.sessions
  for select to authenticated
  using (player_id = (select auth.uid()) or (select public.is_admin()));
create policy "player creates own sessions" on public.sessions
  for insert to authenticated with check (player_id = (select auth.uid()));
create policy "player updates own sessions" on public.sessions
  for update to authenticated
  using (player_id = (select auth.uid())) with check (player_id = (select auth.uid()));

-- ratings: own rows (upsert needs select + insert + update), admins read all.
create policy "player reads own ratings" on public.ratings
  for select to authenticated
  using (player_id = (select auth.uid()) or (select public.is_admin()));
create policy "player creates own ratings" on public.ratings
  for insert to authenticated with check (player_id = (select auth.uid()));
create policy "player updates own ratings" on public.ratings
  for update to authenticated
  using (player_id = (select auth.uid())) with check (player_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Admin reporting views (security_invoker: the caller's RLS applies, so
-- non-admins only ever see their own rows aggregated)
-- ---------------------------------------------------------------------------

-- One row per (game, age bucket, gender) with raw sums and counts, so the
-- dashboard can roll up to any level without averaging averages.
-- Day-N return: the player played the game again on calendar day N (UTC)
-- after their first day with it. Only players whose day N is already over
-- are counted in the d*_eligible base.
create view public.admin_game_demo_stats with (security_invoker = true) as
with first_play as (
  select player_id, game_slug, min((started_at at time zone 'utc')::date) as first_day
  from public.sessions
  group by player_id, game_slug
),
per_player as (
  select
    s.player_id,
    s.game_slug,
    count(*)                                              as sessions,
    sum(s.active_seconds)                                 as active_seconds,
    f.first_day,
    bool_or((s.started_at at time zone 'utc')::date = f.first_day + 1) as returned_d1,
    bool_or((s.started_at at time zone 'utc')::date = f.first_day + 7) as returned_d7
  from public.sessions s
  join first_play f using (player_id, game_slug)
  group by s.player_id, s.game_slug, f.first_day
)
select
  pp.game_slug,
  public.age_bucket(p.age)                                       as age_bucket,
  p.gender,
  count(distinct lower(p.email))                                 as players,
  sum(pp.sessions)::int                                          as sessions,
  sum(pp.active_seconds)::bigint                                 as active_seconds,
  count(*) filter (where pp.first_day + 1 < (now() at time zone 'utc')::date)::int as d1_eligible,
  count(*) filter (where pp.first_day + 1 < (now() at time zone 'utc')::date and pp.returned_d1)::int as d1_returned,
  count(*) filter (where pp.first_day + 7 < (now() at time zone 'utc')::date)::int as d7_eligible,
  count(*) filter (where pp.first_day + 7 < (now() at time zone 'utc')::date and pp.returned_d7)::int as d7_returned,
  coalesce(sum(r.stars), 0)::int                                 as rating_sum,
  count(r.stars)::int                                            as rating_count
from per_player pp
join public.players p on p.id = pp.player_id
left join public.ratings r on r.player_id = pp.player_id and r.game_slug = pp.game_slug
group by pp.game_slug, public.age_bucket(p.age), p.gender;

-- Where sessions end: the furthest level reached in each session.
create view public.admin_quit_points with (security_invoker = true) as
select game_slug, max_level, count(*)::int as sessions
from public.sessions
where max_level is not null
group by game_slug, max_level;

-- ---------------------------------------------------------------------------
-- Data API grants (RLS above decides which rows)
-- ---------------------------------------------------------------------------

revoke all on public.games, public.game_status_changes, public.players,
  public.sessions, public.ratings, public.admin_game_demo_stats,
  public.admin_quit_points from anon, authenticated;

grant select on public.games to anon, authenticated;
grant update (status, status_note) on public.games to authenticated;
grant select, insert on public.game_status_changes to authenticated;
grant select, insert, update on public.players  to authenticated;
grant select, insert, update on public.sessions to authenticated;
grant select, insert, update on public.ratings  to authenticated;
grant select on public.admin_game_demo_stats, public.admin_quit_points to authenticated;

revoke execute on function public.log_game_status_change() from public, anon, authenticated;
