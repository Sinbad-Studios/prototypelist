-- Bug reports: a signed-in tester reports a problem from the play page's top bar.
-- Admins review them on /admin/bugs and mark them resolved.
create table public.bug_reports (
  id           bigint generated always as identity primary key,
  player_id    uuid not null default auth.uid() references public.players (id) on delete cascade,
  game_slug    text not null references public.games (slug) on delete cascade,
  category     text not null check (category in ('bug', 'crash', 'visual', 'audio', 'controls', 'other')),
  description  text not null check (char_length(trim(description)) between 1 and 2000),
  level        int,
  progress     text check (char_length(progress) <= 80),
  user_agent   text check (char_length(user_agent) <= 400),
  viewport     text check (char_length(viewport) <= 20),
  status       text not null default 'open' check (status in ('open', 'resolved')),
  resolved_at  timestamptz,
  created_at   timestamptz not null default now()
);
create index bug_reports_game_idx on public.bug_reports (game_slug, created_at desc);
create index bug_reports_player_idx on public.bug_reports (player_id);

alter table public.bug_reports enable row level security;

-- Testers file and read their own reports; admins read all and change status.
create policy "player reads own bug reports" on public.bug_reports
  for select to authenticated
  using (player_id = (select auth.uid()) or (select public.is_admin()));
create policy "player files own bug reports" on public.bug_reports
  for insert to authenticated with check (player_id = (select auth.uid()) and status = 'open');
create policy "admins update bug reports" on public.bug_reports
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

grant select, insert on public.bug_reports to authenticated;
grant update (status, resolved_at) on public.bug_reports to authenticated;

-- Playtime per tester per game, for /admin/testers.
-- security_invoker: sessions RLS lets admins see everyone (others only themselves).
create view public.admin_tester_game_time with (security_invoker = true) as
select player_id,
       game_slug,
       count(*)::int                     as sessions,
       coalesce(sum(active_seconds), 0)::int as active_seconds,
       max(max_level)                    as max_level,
       max(last_seen_at)                 as last_played
from public.sessions
group by player_id, game_slug;

revoke all on public.admin_tester_game_time from anon, authenticated;
grant select on public.admin_tester_game_time to authenticated;
