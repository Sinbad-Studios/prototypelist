-- How many players favorited each game, for the admin dashboard.
-- security_invoker: favorites RLS lets admins count everyone's rows (others see only their own).
create view public.admin_game_favorites with (security_invoker = true) as
select game_slug, count(*)::int as favorites
from public.favorites
group by game_slug;

revoke all on public.admin_game_favorites from anon, authenticated;
grant select on public.admin_game_favorites to authenticated;
