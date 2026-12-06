"use server";

import { revalidatePath } from "next/cache";

import { isGoogleMapsUrl, normalizeInstagramHandle } from "@/lib/cafe-links";
import { toCafeCategoryIds } from "@/lib/categories";
import {
  findCafeLocation,
  type Coordinates,
  type LocationSource,
} from "@/lib/locate";
import { normalizeSuburb } from "@/lib/suburbs";
import type { InfluencerLink } from "@/lib/cafes";
import { createAdminClient } from "@/lib/supabase/admin";
import type { TablesInsert } from "@/types/database";

export type CreateCafeState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; message: string };

export async function createCafe(
  _prevState: CreateCafeState,
  formData: FormData,
): Promise<CreateCafeState> {
  if (process.env.NODE_ENV !== "development") {
    return fail("Adding cafes is only available in local development.");
  }
  if (!process.env.SUPABASE_SECRET_KEY) {
    return fail("Set SUPABASE_SECRET_KEY in .env.local.");
  }

  const text = (key: string) => String(formData.get(key) ?? "").trim();

  const name = text("name");
  const address = text("address");
  const suburb = normalizeSuburb(text("suburb"));
  if (!name || !address || !suburb) {
    return fail("Name, address and suburb are required.");
  }

  const googleMapsUrl = text("google_maps_url");
  if (!isGoogleMapsUrl(googleMapsUrl)) {
    return fail(
      "Paste the cafe's Google Maps link (Share → Copy link in Google Maps).",
    );
  }

  let latitude = Number(text("latitude"));
  let longitude = Number(text("longitude"));
  let foundBy: LocationSource | null = null;
  if (
    !text("latitude") ||
    !text("longitude") ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    // Not set in the form (e.g. "Find location" never ran): look it up now.
    const found = await findCafeLocation({
      googleMapsUrl,
      name,
      address,
      suburb,
    });
    if (!found) {
      return fail(
        "Couldn’t find this cafe’s location automatically. Click its spot on the map under Location, then save again.",
      );
    }
    ({ latitude, longitude } = found);
    foundBy = found.source;
  }

  const websiteUrl = text("website_url");
  if (websiteUrl && !isHttpUrl(websiteUrl)) {
    return fail("Website must be a full URL starting with https://.");
  }

  const influencerNames = formData.getAll("influencer_name");
  const influencerLinks: InfluencerLink[] = [];
  for (const [index, rawUrl] of formData.getAll("influencer_url").entries()) {
    const url = String(rawUrl).trim();
    const linkName = String(influencerNames[index] ?? "").trim();
    if (!url && !linkName) continue;
    if (!linkName || !isHttpUrl(url)) {
      return fail("Each influencer link needs a name and a full https:// URL.");
    }
    influencerLinks.push({ name: linkName, url });
  }

  const slug = slugify(text("slug") || `${name} ${suburb}`);
  if (!slug) {
    return fail("Could not build a slug from the name. Enter one manually.");
  }

  const cafe: TablesInsert<"cafes"> = {
    slug,
    name,
    description: text("description") || null,
    address,
    suburb,
    latitude,
    longitude,
    google_maps_url: googleMapsUrl,
    website_url: websiteUrl || null,
    instagram_handle: normalizeInstagramHandle(text("instagram")),
    categories: toCafeCategoryIds(formData.getAll("categories").map(String)),
    tags: text("tags")
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean),
    influencer_links: influencerLinks,
  };

  const { error } = await createAdminClient().from("cafes").insert(cafe);
  if (error) {
    return fail(
      error.code === "23505"
        ? "A cafe with this slug already exists. Enter a different slug."
        : error.message,
    );
  }

  revalidatePath("/");
  const locationNote = foundBy
    ? ` Location found by ${LOCATION_SOURCE_LABELS[foundBy]}; check it on the map.`
    : "";
  return {
    status: "success",
    message: `Added ${name} (${slug}).${locationNote}`,
  };
}

const LOCATION_SOURCE_LABELS: Record<LocationSource, string> = {
  "google-link": "the Google Maps link",
  address: "the address",
  name: "the cafe name",
};

export type LocateCafeResult =
  | ({ status: "found"; source: LocationSource } & Coordinates)
  | { status: "not-found"; message: string };

// "Find location" button in the admin form.
export async function locateCafe(input: {
  googleMapsUrl: string;
  name: string;
  address: string;
  suburb: string;
}): Promise<LocateCafeResult> {
  if (process.env.NODE_ENV !== "development") {
    return { status: "not-found", message: "Only available locally." };
  }

  const found = await findCafeLocation({
    googleMapsUrl: input.googleMapsUrl.trim(),
    name: input.name.trim(),
    address: input.address.trim(),
    suburb: normalizeSuburb(input.suburb),
  });
  if (found) return { status: "found", ...found };

  return {
    status: "not-found",
    message: "Couldn’t find it automatically. Click the cafe’s spot on the map.",
  };
}

function fail(message: string): CreateCafeState {
  return { status: "error", message };
}

function isHttpUrl(value: string) {
  return URL.canParse(value) && /^https?:$/.test(new URL(value).protocol);
}

function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
