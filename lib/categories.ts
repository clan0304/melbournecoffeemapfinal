import {
  CakeSlice,
  Camera,
  Coffee,
  Croissant,
  Gem,
  Laptop,
  Leaf,
  Sun,
  Users,
  Utensils,
  type LucideIcon,
} from "lucide-react";

// What a cafe is known for. The `id` is what gets stored in the database, so
// labels and icons can be renamed freely; changing or removing an `id` means
// updating existing rows too. Add a category by adding a line here.
export const CAFE_CATEGORIES = [
  { id: "coffee", label: "Coffee", icon: Coffee },
  { id: "matcha-tea", label: "Matcha & Tea", icon: Leaf },
  { id: "cakes", label: "Cakes", icon: CakeSlice },
  { id: "pastries", label: "Pastries", icon: Croissant },
  { id: "food", label: "Food", icon: Utensils },
  { id: "instagrammable", label: "Instagrammable", icon: Camera },
  { id: "groups", label: "Good for Groups", icon: Users },
  { id: "work-friendly", label: "Work Friendly", icon: Laptop },
  { id: "outdoor", label: "Outdoor Seating", icon: Sun },
  { id: "hidden-gem", label: "Hidden Gem", icon: Gem },
] as const satisfies readonly { id: string; label: string; icon: LucideIcon }[];

export type CafeCategory = (typeof CAFE_CATEGORIES)[number];
export type CafeCategoryId = CafeCategory["id"];

const CATEGORIES_BY_ID = new Map<string, CafeCategory>(
  CAFE_CATEGORIES.map((category) => [category.id, category]),
);

export function isCafeCategoryId(value: string): value is CafeCategoryId {
  return CATEGORIES_BY_ID.has(value);
}

export function getCafeCategory(id: CafeCategoryId): CafeCategory {
  return CATEGORIES_BY_ID.get(id)!;
}

// Keeps known ids only, without duplicates, in the order defined above.
export function toCafeCategoryIds(values: string[]): CafeCategoryId[] {
  const selected = new Set(values);
  return CAFE_CATEGORIES.filter((category) => selected.has(category.id)).map(
    (category) => category.id,
  );
}
