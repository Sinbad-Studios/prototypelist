-- HTML builds bundled in public/games; run once on the client Supabase project.
insert into public.games (slug, title) values
  ('snugglebox-nook', 'Snugglebox Nook'),
  ('puddlepatch-rooms', 'Puddlepatch Rooms'),
  ('petalpatch-pals', 'Petalpatch Pals'),
  ('pebblepair-picnic', 'Pebblepair Picnic'),
  ('doodlewing-trails', 'Doodlewing Trails'),
  ('bubblebud-bay', 'Bubblebud Bay'),
  ('wispwell-potions', 'Wispwell Potions'),
  ('tilehaven-trails', 'Tiny Tile Parade'),
  ('prism-foundry', 'Prism Foundry'),
  ('critter-defense', 'Critter Defense'),
  ('supermarket-tycoon', 'Supermarket Tycoon'),
  ('lumber-city', 'Lumber City'),
  ('slime-tower', 'Slime Tower'),
  ('arrow-puzzle', 'Arrow Puzzle 3D')
on conflict (slug) do nothing;
