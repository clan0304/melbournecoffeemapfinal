import { toCafeCategoryIds, type CafeCategoryId } from "@/lib/categories";
import { createClient } from "@/lib/supabase/server";
import type { Json, Tables } from "@/types/database";

export const CAFE_IMAGES_BUCKET = "cafe-images";

export type InfluencerLink = { name: string; url: string };

export type Cafe = Omit<Tables<"cafes">, "categories" | "influencer_links"> & {
  categories: CafeCategoryId[];
  influencer_links: InfluencerLink[];
  imageUrl: string | null;
};

export async function getCafes(): Promise<
  { cafes: Cafe[]; error: null } | { cafes: []; error: string }
> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    return { cafes: [], error: "Supabase environment variables are not set." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cafes")
    .select("*")
    .order("name");

  if (error) {
    return { cafes: [], error: error.message };
  }

  const cafes = data.map((cafe) => ({
    ...cafe,
    categories: toCafeCategoryIds(cafe.categories),
    influencer_links: parseInfluencerLinks(cafe.influencer_links),
    imageUrl: cafe.image_path
      ? supabase.storage.from(CAFE_IMAGES_BUCKET).getPublicUrl(cafe.image_path)
          .data.publicUrl
      : null,
  }));

  return { cafes, error: null };
}

// influencer_links is hand-edited jsonb, so skip anything malformed rather
// than trusting its shape.
function parseInfluencerLinks(value: Json): InfluencerLink[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return [];
    const { name, url } = item;
    if (typeof url !== "string" || !URL.canParse(url)) return [];
    return [
      {
        name: typeof name === "string" && name ? name : new URL(url).hostname,
        url,
      },
    ];
  });
}
