import Image from "next/image";
import { Coffee, ExternalLink, MapPin } from "lucide-react";

import { CafeLinkButtons } from "@/components/cafe/cafe-link-buttons";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Cafe } from "@/lib/cafes";
import { getCafeCategory } from "@/lib/categories";
import { cn } from "@/lib/utils";

type CafeCardProps = {
  cafe: Cafe;
  isSelected: boolean;
  onSelect: (id: string) => void;
  className?: string;
};

export function CafeCard({
  cafe,
  isSelected,
  onSelect,
  className,
}: CafeCardProps) {
  return (
    <Card
      id={`cafe-${cafe.id}`}
      className={cn(
        "relative transition-shadow hover:shadow-md has-focus-visible:ring-2 has-focus-visible:ring-ring",
        isSelected && "ring-2 ring-primary",
        cafe.imageUrl && "pt-0",
        className,
      )}
    >
      {cafe.imageUrl && (
        <div className="relative aspect-video">
          <Image
            src={cafe.imageUrl}
            alt={cafe.name}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      )}

      <CardHeader>
        {!cafe.imageUrl && (
          <Coffee strokeWidth={1.5} className="mb-2 size-6 text-foreground/70" />
        )}
        <CardTitle role="heading" aria-level={2} className="font-semibold">
          {/* Stretched over the whole card: clicking anywhere shows the cafe
              on the map. Links below sit above it (relative). */}
          <button
            type="button"
            onClick={() => onSelect(cafe.id)}
            className="text-left outline-none after:absolute after:inset-0"
          >
            {cafe.name}
          </button>
        </CardTitle>
        <CardDescription className="flex items-start gap-1">
          <MapPin className="mt-0.5 size-3.5 shrink-0" />
          <span className="line-clamp-1">
            {cafe.address}, {cafe.suburb}
          </span>
        </CardDescription>
        {cafe.description && (
          <p className="mt-1 line-clamp-2 text-muted-foreground">
            {cafe.description}
          </p>
        )}
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-2">
        {cafe.categories.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {cafe.categories.map((id) => {
              const { label, icon: Icon } = getCafeCategory(id);
              return (
                <Badge key={id} variant="secondary">
                  <Icon data-icon="inline-start" />
                  {label}
                </Badge>
              );
            })}
          </div>
        )}
        {cafe.tags.length > 0 && (
          <p className="text-xs text-muted-foreground">
            {cafe.tags.map((tag) => `#${tag}`).join(" ")}
          </p>
        )}

        {/* Pinned to the bottom so buttons line up across equal-height cards. */}
        <CafeLinkButtons cafe={cafe} className="relative mt-auto pt-1" />

        {cafe.influencer_links.length > 0 && (
          <div className="relative flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className="text-muted-foreground">Featured by</span>
            {cafe.influencer_links.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 font-medium underline-offset-4 hover:underline"
              >
                {link.name}
                <ExternalLink className="size-3" />
              </a>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
