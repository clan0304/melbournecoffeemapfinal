# Melbourne Cafe Map

A curated list of great Melbourne cafes on a map. Each cafe links straight to its Google Maps page and directions.

**Stack:** Next.js (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui · Supabase (Postgres + Storage)

No Google API is used anywhere, so there is no Google API key and no Google billing. The buttons are plain links: each cafe's Google Maps share link (pasted in the admin page) and a [Google Maps directions URL](https://developers.google.com/maps/documentation/urls/get-started).

The map is [MapLibre](https://maplibre.org/) with free OpenStreetMap tiles from [OpenFreeMap](https://openfreemap.org/) (no key, no usage limits). Keep the map's attribution visible; it is a licence requirement. MapLibre's web worker is copied to `public/` on `npm install` (`scripts/copy-maplibre-worker.mjs`) because Turbopack can't resolve the worker URL the library computes itself.

## Project structure

```
app/                  Routes (App Router)
  admin/              Local-only page for adding cafes
components/
  admin/              Admin form
  cafe/               Cafe card grid, search and suburb filter
  map/                Cafe map (MapLibre)
  ui/                 shadcn/ui components
lib/
  supabase/           Browser and server Supabase clients
  cafes.ts            Cafe queries
  cafe-links.ts       Google Maps / directions / Instagram links
  categories.ts       "Known for" categories (ids, labels, icons)
  locate.ts           Coordinates from a Google Maps link or an address
  map.ts, maplibre.ts Map style/constants and MapLibre loader
  suburbs.ts          Suburb suggestions for the admin form
types/database.ts     Supabase database types
supabase/
  migrations/         SQL schema (cafes table, cafe-images bucket)
  seed.sql            Sample cafes for development
```

## Getting started

1. Install dependencies

   ```bash
   npm install
   ```

2. Fill in `.env.local` (see `.env.example`)

   - Supabase: Project Settings → API Keys → URL and publishable key
   - `SUPABASE_SECRET_KEY`: Project Settings → API Keys → secret key. Local admin only.

3. Apply the database schema

   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npm run db:push
   ```

   Or paste `supabase/migrations/*.sql` (then `supabase/seed.sql` for sample data) into the Supabase SQL Editor.

4. Run the dev server

   ```bash
   npm run dev
   ```

## Adding cafes (local only)

With `npm run dev` running, open [`/admin`](http://localhost:3000/admin). It needs `SUPABASE_SECRET_KEY` in `.env.local` and returns 404 in production builds. The dev server binds to `127.0.0.1`, so other devices on your network cannot reach it.

1. Fill in the name, suburb and street address. The suburb field suggests Melbourne suburbs (`lib/suburbs.ts`) so the same suburb is always spelled the same way; the cafe list's suburb dropdown groups by this exact name.
2. In Google Maps, open the cafe → **Share** → **Copy link**, and paste it into **Google Maps link**. The card's Google Maps button opens exactly this link. Use **Test** to check it.
3. **Location**: filled in automatically when you leave the link field (or click **Find location**). It reads the coordinates from the Google Maps link, or else geocodes the address with OpenStreetMap's free [Nominatim](https://nominatim.org/). Check the pin; click the map or drag the pin to adjust.
4. Tick what the cafe is **known for** (Coffee, Pastries, Good for Groups, …).
5. Add Instagram, tags, description and influencer links, then save.

Categories live in `lib/categories.ts`. Add one by adding a line there; labels and icons can be renamed any time, because the database stores only the `id`.

To edit an existing cafe (e.g. add more influencer links later), use the Supabase Table Editor. `influencer_links` is a JSON array:

```json
[{ "name": "@melbournefoodie", "url": "https://www.instagram.com/reel/..." }]
```

## Scripts

| Script              | Description                                       |
| ------------------- | ------------------------------------------------- |
| `npm run dev`       | Start the dev server                              |
| `npm run build`     | Production build                                  |
| `npm run lint`      | ESLint                                            |
| `npm run typecheck` | TypeScript check                                  |
| `npm run db:push`   | Apply migrations to the linked Supabase project   |
| `npm run db:types`  | Regenerate `types/database.ts` from the database  |

## Adding cafe images

Upload images to the `cafe-images` storage bucket and set the cafe's `image_path` to the object path (e.g. `patricia/cover.jpg`).
