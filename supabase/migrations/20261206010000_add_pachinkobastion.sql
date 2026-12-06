-- Pachinko Bastion was left out of the initial games seed.
insert into public.games (slug, title) values
  ('pachinkobastion', 'Pachinko Bastion')
on conflict (slug) do nothing;
