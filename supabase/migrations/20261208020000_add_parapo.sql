-- Register Para Po! so playtest sessions and ratings can reference it.
insert into public.games (slug, title) values
  ('parapo', 'Para Po! • Jeepney Tycoon')
on conflict (slug) do nothing;
