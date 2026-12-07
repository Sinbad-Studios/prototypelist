-- Honk Out and Floor Boss, added after the Arkforge import. Without these rows,
-- sessions and ratings for them fail the game_slug foreign key (PostgREST 409).
insert into public.games (slug, title) values
  ('honk-out', 'Honk Out'),
  ('floor-boss', 'Floor Boss')
on conflict (slug) do nothing;
