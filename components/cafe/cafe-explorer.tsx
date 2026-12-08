"use client";

import { useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";

import { CafeCard } from "@/components/cafe/cafe-card";
import { CafeMap } from "@/components/map/cafe-map";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Cafe } from "@/lib/cafes";
import {
  CAFE_CATEGORIES,
  getCafeCategory,
  type CafeCategoryId,
} from "@/lib/categories";

export function CafeExplorer({ cafes }: { cafes: Cafe[] }) {
  const mapSectionRef = useRef<HTMLElement>(null);
  const [query, setQuery] = useState("");
  // null means all suburbs.
  const [suburb, setSuburb] = useState<string | null>(null);
  // Empty means no category filter. A cafe needs any one of the selected.
  const [categories, setCategories] = useState<CafeCategoryId[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Only categories some cafe has, so no chip is a dead end on its own.
  const usedCategories = useMemo(() => {
    const used = new Set(cafes.flatMap((cafe) => cafe.categories));
    return CAFE_CATEGORIES.filter((category) => used.has(category.id));
  }, [cafes]);

  const toggleCategory = (id: CafeCategoryId) =>
    setCategories((current) =>
      current.includes(id)
        ? current.filter((selected) => selected !== id)
        : [...current, id],
    );

  const suburbCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const cafe of cafes) {
      counts.set(cafe.suburb, (counts.get(cafe.suburb) ?? 0) + 1);
    }
    return counts;
  }, [cafes]);
  const suburbs = useMemo(
    () => [...suburbCounts.keys()].sort((a, b) => a.localeCompare(b)),
    [suburbCounts],
  );

  const normalizedQuery = query.trim().toLowerCase();
  // Memoised so the map only re-renders its markers when the filter changes.
  const visibleCafes = useMemo(
    () =>
      cafes.filter(
        (cafe) =>
          (!suburb || cafe.suburb === suburb) &&
          (categories.length === 0 ||
            categories.some((id) => cafe.categories.includes(id))) &&
          (!normalizedQuery || matchesQuery(cafe, normalizedQuery)),
      ),
    [cafes, suburb, categories, normalizedQuery],
  );

  const selectFromList = (id: string) => {
    setSelectedId(id);
    mapSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  return (
    <div className="flex flex-1 flex-col">
      <section
        ref={mapSectionRef}
        aria-label="Map of cafes"
        className="h-[45dvh] shrink-0 border-b md:h-[460px]"
      >
        <CafeMap
          cafes={visibleCafes}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </section>

      <section className="flex-1 bg-muted/40 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[16px_16px]">
        <div className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 md:px-6">
            <div className="flex gap-2">
              <div className="relative max-w-sm flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search cafes"
                  aria-label="Search cafes"
                  className="bg-background pl-9"
                />
              </div>
              {/* Type to search suburbs; the clear button goes back to all. */}
              <Combobox
                items={suburbs}
                value={suburb}
                onValueChange={setSuburb}
                autoHighlight
              >
                <ComboboxInput
                  placeholder="All suburbs"
                  aria-label="Filter by suburb"
                  showClear
                  className="w-40 shrink-0 bg-background sm:w-48"
                />
                <ComboboxContent>
                  <ComboboxEmpty>No suburbs found.</ComboboxEmpty>
                  <ComboboxList>
                    {(name: string) => (
                      <ComboboxItem key={name} value={name}>
                        {name}
                        <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                          {suburbCounts.get(name)}
                        </span>
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>

            {/* One swipeable row on phones so the sticky bar stays short;
                wraps from md up. The padding keeps focus rings unclipped.
                Clear sits outside the scroller so it is always in reach. */}
            {usedCategories.length > 0 && (
              <div className="-mr-4 flex items-start gap-1.5 md:mr-0">
                <div
                  role="group"
                  aria-label="Filter by what a cafe is known for"
                  className="-my-1 -ml-4 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-4 py-1 [scrollbar-width:none] md:m-0 md:flex-wrap md:overflow-visible md:p-0"
                >
                  {usedCategories.map(({ id, label, icon: Icon }) => {
                    const isActive = categories.includes(id);
                    return (
                      <Button
                        key={id}
                        variant={isActive ? "default" : "outline"}
                        size="sm"
                        aria-pressed={isActive}
                        onClick={() => toggleCategory(id)}
                        className="rounded-full pointer-coarse:h-9"
                      >
                        <Icon data-icon="inline-start" />
                        {label}
                      </Button>
                    );
                  })}
                </div>
                {categories.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCategories([])}
                    className="mr-4 rounded-full text-muted-foreground md:mr-0 pointer-coarse:h-9"
                  >
                    Clear
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* From two columns up, auto-rows-fr makes every row as tall as the
            tallest card, so all cards share one size. In a single column that
            would only add empty space, so cards keep their own height. */}
        <ul className="mx-auto grid max-w-6xl grid-cols-1 sm:auto-rows-fr gap-4 p-4 sm:grid-cols-2 md:p-6 lg:grid-cols-3">
          {visibleCafes.map((cafe) => (
            <li key={cafe.id} className="flex">
              <CafeCard
                cafe={cafe}
                isSelected={cafe.id === selectedId}
                onSelect={selectFromList}
                className="flex-1"
              />
            </li>
          ))}
        </ul>
        {visibleCafes.length === 0 && (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No cafes found.
          </p>
        )}
      </section>
    </div>
  );
}

function matchesQuery(cafe: Cafe, query: string) {
  return [
    cafe.name,
    cafe.suburb,
    ...cafe.tags,
    ...cafe.categories.map((id) => getCafeCategory(id).label),
  ].some((value) => value.toLowerCase().includes(query));
}
