-- Register Ember Hollow so playtest sessions and ratings can reference it.
insert into public.games (slug, title) values
  ('emberhollow', 'Ember Hollow')
on conflict (slug) do nothing;
