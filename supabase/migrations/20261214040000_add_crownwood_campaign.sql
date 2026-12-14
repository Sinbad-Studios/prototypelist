-- Preserve existing status/feedback if registration is repeated.
insert into public.games (slug, title) values ('crownwood-campaign', 'Crownwood Campaign')
on conflict (slug) do update set title = excluded.title;
