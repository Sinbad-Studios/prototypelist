-- Register Deep Dig so playtest sessions and ratings can reference it.
insert into public.games (slug, title) values
  ('deepdig', 'Deep Dig')
on conflict (slug) do nothing;
