-- Top games: admins tag games in the dashboard; on the public list they sort
-- right after the player's favorites. Changing it doesn't log a status change
-- (the games trigger only logs when status changes).
alter table public.games add column top boolean not null default false;

-- "admins update games" RLS already limits updates to admins.
grant update (top) on public.games to authenticated;
