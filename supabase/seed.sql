-- Sample data for local development. Coordinates are approximate. No Google
-- Maps links, so the Google Maps buttons fall back to searching by name/address.
insert into public.cafes (slug, name, description, address, suburb, latitude, longitude, website_url, instagram_handle, categories, tags)
values
  ('patricia-coffee-brewers', 'Patricia Coffee Brewers', 'Standing-room-only espresso bar tucked into a CBD laneway.', 'Cnr Little Bourke St & Little William St', 'Melbourne', -37.8139, 144.9566, 'https://patriciacoffee.com.au', 'patriciacoffeebrewers', array['coffee', 'hidden-gem'], array['specialty', 'espresso', 'standing-only']),
  ('brother-baba-budan', 'Brother Baba Budan', 'Tiny cafe famous for the chairs hanging from the ceiling.', '359 Little Bourke St', 'Melbourne', -37.8133, 144.9622, null, 'brotherbababudan', array['coffee', 'instagrammable'], array['specialty', 'espresso']),
  ('higher-ground', 'Higher Ground', 'Soaring former power station with all-day brunch.', '650 Little Bourke St', 'Melbourne', -37.8159, 144.9553, null, 'highergroundmelbourne', array['food', 'instagrammable', 'groups'], array['brunch', 'spacious']),
  ('pellegrinis-espresso-bar', 'Pellegrini''s Espresso Bar', 'Melbourne institution serving espresso since 1954.', '66 Bourke St', 'Melbourne', -37.8115, 144.9714, null, null, array['coffee', 'food'], array['classic', 'italian']),
  ('seven-seeds', 'Seven Seeds', 'Warehouse roastery cafe near the University of Melbourne.', '114 Berkeley St', 'Carlton', -37.8028, 144.9590, 'https://sevenseeds.com.au', 'sevenseedscoffee', array['coffee', 'food', 'groups'], array['specialty', 'roastery', 'brunch']),
  ('proud-mary', 'Proud Mary', 'Specialty roaster with a busy weekend brunch crowd.', '172 Oxford St', 'Collingwood', -37.8023, 144.9866, null, 'proudmarycoffee', array['coffee', 'food'], array['specialty', 'roastery', 'brunch']),
  ('lune-croissanterie-fitzroy', 'Lune Croissanterie', 'Croissants made in a glass-walled climate-controlled cube.', '119 Rose St', 'Fitzroy', -37.7987, 144.9806, 'https://www.lunecroissanterie.com', 'lunecroissanterie', array['pastries'], array['pastry', 'bakery']),
  ('market-lane-prahran', 'Market Lane Coffee', 'Market stall espresso bar inside Prahran Market.', 'Prahran Market, 163 Commercial Rd', 'South Yarra', -37.8460, 144.9926, 'https://marketlane.com.au', 'marketlane', array['coffee'], array['specialty', 'market'])
on conflict (slug) do nothing;
