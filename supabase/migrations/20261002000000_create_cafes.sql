-- Cafes ---------------------------------------------------------------------

create table public.cafes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  address text not null,
  suburb text not null,
  -- Share link copied from Google Maps (e.g. https://maps.app.goo.gl/...).
  -- When empty, the site falls back to a Google Maps search by name/address.
  google_maps_url text,
  website_url text,
  instagram_handle text,
  -- Object path inside the `cafe-images` storage bucket, e.g. "patricia/cover.jpg"
  image_path text,
  -- What the cafe is known for. Ids are defined in lib/categories.ts
  -- (e.g. 'coffee', 'pastries'); validated by the app, not the database, so
  -- new categories don't need a migration.
  categories text[] not null default '{}',
  tags text[] not null default '{}',
  -- Influencer posts/reels featuring the cafe, e.g.
  -- [{"name": "@melbournefoodie", "url": "https://www.instagram.com/reel/..."}]
  influencer_links jsonb not null default '[]'::jsonb
    check (jsonb_typeof(influencer_links) = 'array'),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index cafes_suburb_idx on public.cafes (suburb);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger cafes_set_updated_at
before update on public.cafes
for each row execute function public.set_updated_at();

-- Anyone can read published cafes. Writes go through the dashboard or the
-- secret key (local admin page), both of which bypass RLS.
alter table public.cafes enable row level security;

create policy "Published cafes are viewable by everyone"
on public.cafes for select
to anon, authenticated
using (is_published);

-- Storage -------------------------------------------------------------------

-- Public bucket: images are served via public URLs, uploads require the
-- dashboard or the secret key.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cafe-images',
  'cafe-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;
