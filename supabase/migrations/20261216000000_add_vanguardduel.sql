-- Register Vanguard Duel for playtest sessions and ratings.
insert into public.games (slug, title) values ('vanguardduel', 'Vanguard Duel') on conflict (slug) do nothing;
