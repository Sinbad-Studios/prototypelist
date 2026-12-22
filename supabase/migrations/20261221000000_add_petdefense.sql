insert into public.games (slug, title) values ('petdefense', 'Pet Defense') on conflict (slug) do nothing;
