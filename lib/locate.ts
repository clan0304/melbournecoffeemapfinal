import "server-only";

import { isGoogleMapsUrl } from "@/lib/cafe-links";

export type Coordinates = { latitude: number; longitude: number };
export type LocationSource = "google-link" | "address" | "name";

// Finds a cafe's coordinates: from its Google Maps link first (exact pin),
// then via OpenStreetMap by street address, then by cafe name.
export async function findCafeLocation(cafe: {
  googleMapsUrl: string;
  name: string;
  address: string;
  suburb: string;
}): Promise<(Coordinates & { source: LocationSource }) | null> {
  if (isGoogleMapsUrl(cafe.googleMapsUrl)) {
    const fromLink = await coordinatesFromGoogleMapsUrl(cafe.googleMapsUrl);
    if (fromLink) return { ...fromLink, source: "google-link" };
  }
  if (!cafe.suburb) return null;
  if (cafe.address) {
    const fromAddress = await geocode(cafe.address, cafe.suburb);
    if (fromAddress) return { ...fromAddress, source: "address" };
  }
  if (cafe.name) {
    // Nominatim allows at most one request per second.
    await new Promise((resolve) => setTimeout(resolve, 1100));
    const fromName = await geocode(cafe.name, cafe.suburb);
    if (fromName) return { ...fromName, source: "name" };
  }
  return null;
}

const SHORT_LINK_HOSTS = new Set(["maps.app.goo.gl", "goo.gl"]);

// Reads coordinates out of a Google Maps link. Share links
// (maps.app.goo.gl/...) are followed through their redirects, without loading
// any page, until a URL carries coordinates. No API involved.
export async function coordinatesFromGoogleMapsUrl(
  url: string,
): Promise<Coordinates | null> {
  let current = url;
  for (let hop = 0; hop < 5; hop++) {
    const coordinates = parseCoordinates(current);
    if (coordinates) return coordinates;
    if (!SHORT_LINK_HOSTS.has(new URL(current).hostname)) return null;

    const response = await fetch(current, {
      redirect: "manual",
      signal: AbortSignal.timeout(5000),
    }).catch(() => null);
    const location = response?.headers.get("location");
    if (!location) return null;
    current = new URL(location, current).toString();
    if (!isGoogleMapsUrl(current)) return null;
  }
  return null;
}

export function parseCoordinates(url: string): Coordinates | null {
  const decoded = safeDecode(url);
  const number = String.raw`(-?\d{1,3}(?:\.\d+)?)`;
  // In order of precision: the place's own pin, an explicit lat,lng query,
  // then the map viewport centre.
  const patterns = [
    new RegExp(String.raw`!3d${number}!4d${number}`),
    new RegExp(String.raw`[?&](?:q|query|ll|center)=${number},\s*${number}`),
    new RegExp(String.raw`@${number},${number}`),
  ];
  for (const pattern of patterns) {
    const match = decoded.match(pattern);
    if (match) {
      const coordinates = toCoordinates(match[1], match[2]);
      if (coordinates) return coordinates;
    }
  }
  return null;
}

// OpenStreetMap's free geocoder. Its usage policy allows light use like this
// (a lookup or two per cafe, from the local admin page) with an identifying
// User-Agent. https://operations.osmfoundation.org/policies/nominatim/
// Only accepts a result in the expected suburb, so a same-named place across
// town (e.g. another "Higher Ground") is never picked.
export async function geocode(
  query: string,
  suburb: string,
): Promise<Coordinates | null> {
  const params = new URLSearchParams({
    q: `${query}, ${suburb} VIC, Australia`,
    format: "jsonv2",
    limit: "5",
    countrycodes: "au",
    addressdetails: "1",
  });
  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?${params}`,
    {
      headers: {
        "User-Agent": "melbourne-cafe-map-admin/0.1 (local admin tool)",
        "Accept-Language": "en",
      },
      signal: AbortSignal.timeout(8000),
    },
  ).catch(() => null);
  if (!response?.ok) return null;

  const results = (await response.json()) as NominatimResult[];
  const wanted = suburb.toLowerCase();
  const match = results.find((result) => {
    const { suburb, town, village, city_district } = result.address ?? {};
    return [suburb, town, village, city_district].some(
      (name) => name?.toLowerCase() === wanted,
    );
  });
  return match ? toCoordinates(match.lat, match.lon) : null;
}

type NominatimResult = {
  lat: string;
  lon: string;
  address?: Partial<
    Record<"suburb" | "town" | "village" | "city_district", string>
  >;
};

function toCoordinates(lat: string, lng: string): Coordinates | null {
  const latitude = Number(lat);
  const longitude = Number(lng);
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return { latitude, longitude };
}

function safeDecode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
