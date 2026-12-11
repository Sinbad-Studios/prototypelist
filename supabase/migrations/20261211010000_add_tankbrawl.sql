-- Register Tank Brawl so playtest sessions and ratings can reference it.
insert into public.games (slug, title) values
  ('tankbrawl', 'Tank Brawl')
on conflict (slug) do nothing;
