-- Align client display names; retain slugs, statuses, sessions and ratings.
insert into public.games (slug, title) values
  ('tidy-room', 'Tidy Room'),
  ('bus-fever', 'Bus Fever'),
  ('sand-blocks', 'Sand Blocks'),
  ('sandy-bus', 'Sandy Bus'),
  ('tasty-travels', 'Tasty Travels'),
  ('supermarket-tycoon', 'Toy Tide Workshop')
on conflict (slug) do update set title = excluded.title;
