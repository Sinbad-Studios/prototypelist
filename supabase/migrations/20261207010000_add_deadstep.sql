insert into public.games (slug, title) values
  ('deadstep', 'Deadstep')
on conflict (slug) do nothing;
