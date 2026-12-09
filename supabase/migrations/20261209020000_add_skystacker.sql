-- Register Sky Stacker so playtest sessions and ratings can reference it.
insert into public.games (slug, title) values
  ('skystacker', 'Sky Stacker')
on conflict (slug) do nothing;
