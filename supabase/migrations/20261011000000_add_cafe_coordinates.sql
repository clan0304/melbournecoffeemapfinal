-- Coordinates for the cafe map. Filled in by the admin page from the Google
-- Maps link or the address; cafes without them just don't appear on the map.
alter table public.cafes
add column latitude double precision check (latitude between -90 and 90),
add column longitude double precision check (longitude between -180 and 180);
