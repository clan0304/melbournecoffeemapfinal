import type { Cafe } from "@/lib/cafes";

type CafePlace = Pick<Cafe, "name" | "address" | "suburb">;

// All links below are plain Google Maps URLs: no API key, no billing.
// https://developers.google.com/maps/documentation/urls/get-started

// Opens the cafe's Google Maps page. Uses the share link saved in the admin
// page when there is one, since it points at the exact place.
export function getGoogleMapsUrl(
  cafe: CafePlace & Pick<Cafe, "google_maps_url">,
) {
  if (cafe.google_maps_url) return cafe.google_maps_url;
  const params = new URLSearchParams({ api: "1", query: placeQuery(cafe) });
  return `https://www.google.com/maps/search/?${params}`;
}

// Opens directions to the cafe from the visitor's current location.
export function getDirectionsUrl(cafe: CafePlace) {
  const params = new URLSearchParams({
    api: "1",
    destination: placeQuery(cafe),
  });
  return `https://www.google.com/maps/dir/?${params}`;
}

function placeQuery(cafe: CafePlace) {
  return `${cafe.name}, ${cafe.address}, ${cafe.suburb} VIC`;
}

// Share links (maps.app.goo.gl) and regular Google Maps URLs.
export function isGoogleMapsUrl(value: string) {
  if (!URL.canParse(value)) return false;
  const { protocol, hostname, pathname } = new URL(value);
  if (protocol !== "https:" && protocol !== "http:") return false;
  return (
    hostname === "maps.app.goo.gl" ||
    hostname === "goo.gl" ||
    /^maps\.google\.[a-z.]+$/.test(hostname) ||
    (/^(www\.)?google\.[a-z.]+$/.test(hostname) && pathname.startsWith("/maps"))
  );
}

export function getInstagramUrl(handle: string) {
  return `https://www.instagram.com/${handle}/`;
}

// Accepts "@handle", "handle" or a profile URL and returns the bare handle.
export function normalizeInstagramHandle(input: string) {
  const trimmed = input.trim();
  const fromUrl = trimmed.match(/instagram\.com\/([^/?#]+)/i)?.[1];
  return (fromUrl ?? trimmed).replace(/^@/, "") || null;
}
