insert into public.games (slug, title) values ('pasada', 'Pasada') on conflict (slug) do nothing;
