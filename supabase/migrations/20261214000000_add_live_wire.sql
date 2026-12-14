-- Register Live Wire so playtest sessions and ratings can reference it.
insert into public.games (slug, title) values
  ('live-wire', 'Live Wire')
on conflict (slug) do nothing;
