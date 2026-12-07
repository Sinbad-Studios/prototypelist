-- Registration changes:
-- - Country now comes from the visitor's IP (Vercel's x-vercel-ip-country header)
--   instead of a form field, so it can be unknown: local dev, or an IP Vercel can't place.
-- - Phone number is optional.
-- The existing checks still apply when a value is given.
alter table public.players alter column country drop not null;
alter table public.players alter column phone drop not null;
