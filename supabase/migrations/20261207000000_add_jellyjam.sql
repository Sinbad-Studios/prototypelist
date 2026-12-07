-- Jelly Jam was added after the initial games seed; without this row,
-- ratings/sessions for it fail the game_slug foreign key (PostgREST 409).
insert into public.games (slug, title) values
  ('jellyjam', 'Jelly Jam')
on conflict (slug) do nothing;
