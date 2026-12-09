-- Register Cat Logic so playtest sessions and ratings can reference it.
insert into public.games (slug, title) values
  ('catlogic', 'Cat Logic — Reverse Purr-chology')
on conflict (slug) do nothing;
