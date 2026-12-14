-- Register Draw-a-Bridge so playtest sessions and ratings can reference it.
insert into public.games (slug, title) values
  ('draw-a-bridge', 'Draw-a-Bridge')
on conflict (slug) do nothing;
