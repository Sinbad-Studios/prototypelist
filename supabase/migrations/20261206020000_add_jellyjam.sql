insert into public.games (slug, title) values
  ('jellyjam', 'Jelly Jam')
on conflict (slug) do nothing;
