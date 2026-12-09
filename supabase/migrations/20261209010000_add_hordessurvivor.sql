-- Register Hordes Survivor so playtest sessions and ratings can reference it.
insert into public.games (slug, title) values
  ('hordessurvivor', 'Hordes Survivor')
on conflict (slug) do nothing;
