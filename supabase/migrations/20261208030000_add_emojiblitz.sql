-- Register Emoji Blitz so playtest sessions and ratings can reference it.
insert into public.games (slug, title) values
  ('emojiblitz', 'Emoji Blitz')
on conflict (slug) do nothing;
