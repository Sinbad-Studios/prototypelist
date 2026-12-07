-- Adds the 'preapproved' game status and an admin-only unique-players count.

alter type public.game_status add value if not exists 'preapproved' before 'approved';

-- Unique players for the dashboard: people with at least one session,
-- counted by email so one person on several devices counts once.
-- security definer so it can count across players; returns nothing to non-admins.
create or replace function public.admin_unique_players()
returns table (registered bigint, played bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select count(distinct lower(p.email)) from public.players p),
    (select count(distinct lower(p.email))
       from public.sessions s join public.players p on p.id = s.player_id)
  where public.is_admin()
$$;

revoke all on function public.admin_unique_players() from public, anon;
grant execute on function public.admin_unique_players() to authenticated;
