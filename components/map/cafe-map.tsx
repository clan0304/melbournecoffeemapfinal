"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Map as MapLibreMap, Marker, Popup } from "maplibre-gl";

import { CafeLinkButtons } from "@/components/cafe/cafe-link-buttons";
import type { Cafe } from "@/lib/cafes";
import { CAFE_PIN_COLOR, MAP_STYLE_URL, MELBOURNE_CENTER } from "@/lib/map";
import { loadMapLibre } from "@/lib/maplibre";

type MapLibre = typeof import("maplibre-gl");

type LocatedCafe = Cafe & { latitude: number; longitude: number };

type CafeMapProps = {
  cafes: Cafe[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
};

export function CafeMap({ cafes, selectedId, onSelect }: CafeMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const libRef = useRef<MapLibre | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const popupRef = useRef<Popup | null>(null);
  const markersRef = useRef(new Map<string, Marker>());
  const onSelectRef = useRef(onSelect);
  const [isReady, setIsReady] = useState(false);
  // MapLibre owns the popup's DOM; React renders the content into this node
  // through a portal, so it can use the same components as the cafe cards.
  const [popupNode, setPopupNode] = useState<HTMLElement | null>(null);

  const selectedCafe = cafes.find(
    (cafe): cafe is LocatedCafe =>
      cafe.id === selectedId && hasCoordinates(cafe),
  );

  useEffect(() => {
    onSelectRef.current = onSelect;
  });

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    let map: MapLibreMap | undefined;
    const markers = markersRef.current;

    void loadMapLibre().then((lib) => {
      if (cancelled || !containerRef.current) return;
      libRef.current = lib;
      map = new lib.Map({
        container: containerRef.current,
        style: MAP_STYLE_URL,
        center: MELBOURNE_CENTER,
        zoom: 12,
        // Two fingers to pan on touch, ctrl/⌘ + scroll to zoom, so the map
        // doesn't trap page scrolling.
        cooperativeGestures: true,
      });
      map.addControl(new lib.NavigationControl({ showCompass: false }));

      // On a phone the attribution opens as a two-line box over the map and
      // only folds away when the map is dragged, which takes two fingers
      // here. Start it folded to its ⓘ button instead (tap to read). 640px
      // is MapLibre's own compact breakpoint; wider maps keep it open.
      const mapElement = map.getContainer();
      map.once("load", () => {
        if (mapElement.offsetWidth > 640) return;
        mapElement
          .querySelector(".maplibregl-ctrl-attrib")
          ?.classList.remove("maplibregl-compact-show");
      });

      // Wide enough for the three link buttons on one row at touch size.
      const popup = new lib.Popup({ offset: 32, maxWidth: "300px" });
      popup.on("close", () => onSelectRef.current(null));

      mapRef.current = map;
      popupRef.current = popup;
      setPopupNode(document.createElement("div"));
      setIsReady(true);
    });

    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
      markers.clear();
    };
  }, []);

  // Sync markers with the (filtered) cafe list and frame them.
  useEffect(() => {
    const lib = libRef.current;
    const map = mapRef.current;
    if (!isReady || !lib || !map) return;

    const markers = markersRef.current;
    markers.forEach((marker) => marker.remove());
    markers.clear();

    const bounds = new lib.LngLatBounds();
    for (const cafe of cafes) {
      if (!hasCoordinates(cafe)) continue;
      const lngLat: [number, number] = [cafe.longitude, cafe.latitude];
      const marker = new lib.Marker({ color: CAFE_PIN_COLOR })
        .setLngLat(lngLat)
        .addTo(map);
      const element = marker.getElement();
      element.style.cursor = "pointer";
      element.setAttribute("aria-label", cafe.name);
      element.addEventListener("click", (event) => {
        event.stopPropagation();
        onSelectRef.current(cafe.id);
      });
      markers.set(cafe.id, marker);
      bounds.extend(lngLat);
    }

    if (!bounds.isEmpty()) {
      map.fitBounds(bounds, { padding: 56, maxZoom: 15, duration: 600 });
    }
  }, [cafes, isReady]);

  // Open the popup on the selected cafe. Its content is the portal below,
  // already rendered by the time this runs.
  useEffect(() => {
    const map = mapRef.current;
    const popup = popupRef.current;
    if (!map || !popup || !popupNode) return;

    if (!selectedCafe) {
      if (popup.isOpen()) popup.remove();
      return;
    }

    const lngLat: [number, number] = [
      selectedCafe.longitude,
      selectedCafe.latitude,
    ];
    popup.setLngLat(lngLat);
    if (!popup.isOpen()) popup.setDOMContent(popupNode).addTo(map);
    map.easeTo({ center: lngLat, zoom: Math.max(map.getZoom(), 14) });
  }, [selectedCafe, popupNode]);

  return (
    <>
      <div ref={containerRef} className="h-full w-full" />
      {popupNode &&
        selectedCafe &&
        createPortal(<CafePopupContent cafe={selectedCafe} />, popupNode)}
    </>
  );
}

function CafePopupContent({ cafe }: { cafe: Cafe }) {
  return (
    <div className="font-sans text-foreground">
      {/* Right padding keeps the name clear of the close button. */}
      <p className="pr-7 text-sm font-semibold">{cafe.name}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">
        {cafe.address}, {cafe.suburb}
      </p>
      <CafeLinkButtons cafe={cafe} className="mt-3" />
    </div>
  );
}

function hasCoordinates(cafe: Cafe): cafe is LocatedCafe {
  return cafe.latitude != null && cafe.longitude != null;
}
