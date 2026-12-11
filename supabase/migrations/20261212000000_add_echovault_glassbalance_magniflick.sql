-- Register EchoVault, GlassBalance and MagniFlick so playtest sessions and ratings can reference them.
insert into public.games (slug, title) values
  ('echovault', 'EchoVault'),
  ('glassbalance', 'GlassBalance'),
  ('magniflick', 'MagniFlick')
on conflict (slug) do nothing;
