import { MapPinned, Navigation } from "lucide-react";

import { InstagramIcon } from "@/components/icons/instagram-icon";
import { buttonVariants } from "@/components/ui/button";
import {
  getDirectionsUrl,
  getGoogleMapsUrl,
  getInstagramUrl,
} from "@/lib/cafe-links";
import type { Cafe } from "@/lib/cafes";
import { cn } from "@/lib/utils";

// Google Maps / Directions / Instagram, shared by the cafe card and the map
// popup. Taller on touch screens so they are easy to hit with a thumb.
export function CafeLinkButtons({
  cafe,
  className,
}: {
  cafe: Cafe;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <a
        href={getGoogleMapsUrl(cafe)}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(buttonVariants({ size: "sm" }), "pointer-coarse:h-9")}
      >
        <MapPinned data-icon="inline-start" />
        Google Maps
      </a>
      <a
        href={getDirectionsUrl(cafe)}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "pointer-coarse:h-9",
        )}
      >
        <Navigation data-icon="inline-start" />
        Directions
      </a>
      {cafe.instagram_handle && (
        <a
          href={getInstagramUrl(cafe.instagram_handle)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Instagram @${cafe.instagram_handle}`}
          title={`@${cafe.instagram_handle}`}
          className={cn(
            buttonVariants({ variant: "outline", size: "icon-sm" }),
            "pointer-coarse:size-9",
          )}
        >
          <InstagramIcon />
        </a>
      )}
    </div>
  );
}
