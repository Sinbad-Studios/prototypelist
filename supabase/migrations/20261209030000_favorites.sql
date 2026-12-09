-- Favorites: a player stars games from the play page's top bar; starred games
-- sort to the top of their public game list.
create table public.favorites (
  player_id  uuid not null default auth.uid() references public.players (id) on delete cascade,
  game_slug  text not null references public.games (slug) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (player_id, game_slug)
);
create index favorites_game_idx on public.favorites (game_slug);

alter table public.favorites enable row level security;

-- Own rows only; admins can read all (e.g. to see which games players keep).
create policy "player reads own favorites" on public.favorites
  for select to authenticated
  using (player_id = (select auth.uid()) or (select public.is_admin()));
create policy "player adds own favorites" on public.favorites
  for insert to authenticated with check (player_id = (select auth.uid()));
create policy "player removes own favorites" on public.favorites
  for delete to authenticated using (player_id = (select auth.uid()));

grant select, insert, delete on public.favorites to authenticated;
