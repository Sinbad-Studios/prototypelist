-- Register FuseBox for playtest sessions and ratings.
insert into public.games (slug, title) values ('fusebox', 'FuseBox') on conflict (slug) do nothing;
