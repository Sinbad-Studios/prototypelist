-- Compiled browser test builds; preserve existing statuses on repeat application.
insert into public.games (slug, title) values
  ('tidy-room', 'Game 1 — Object Sorting'),
  ('bus-fever', 'Game 2 — Passenger Buses'),
  ('sand-blocks', 'Game 3 — Sand Containers'),
  ('sandy-bus', 'Game 4 — Sand Buses'),
  ('tasty-travels', 'Game 5 — Food Merging')
on conflict (slug) do nothing;
