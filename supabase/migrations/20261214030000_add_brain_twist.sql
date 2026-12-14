-- Register Brain Twist so playtest sessions and ratings can reference it.
insert into public.games (slug, title) values
  ('brain-twist', 'Brain Twist')
on conflict (slug) do nothing;
