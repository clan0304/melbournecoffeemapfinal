"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import { useEffect, useRef, useState } from "react";
import type { Map as MapLibreMap, Marker } from "maplibre-gl";

import { CAFE_PIN_COLOR, MAP_STYLE_URL, MELBOURNE_CENTER } from "@/lib/map";
import { loadMapLibre } from "@/lib/maplibre";

export type LatLng = { lat: number; lng: number };

type LocationPickerProps = {
  position: LatLng | null;
  onChange: (position: LatLng) => void;
};

// Click the map or drag the pin to set the cafe's location.
export function LocationPicker({ position, onChange }: LocationPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    let cancelled = false;
    let map: MapLibreMap | undefined;

    void loadMapLibre().then((lib) => {
      if (cancelled || !containerRef.current) return;
      map = new lib.Map({
        container: containerRef.current,
        style: MAP_STYLE_URL,
        center: MELBOURNE_CENTER,
        zoom: 12,
      });
      map.addControl(new lib.NavigationControl({ showCompass: false }));

      const marker = new lib.Marker({ color: CAFE_PIN_COLOR, draggable: true });
      marker.on("dragend", () => {
        const { lat, lng } = marker.getLngLat();
        onChangeRef.current({ lat, lng });
      });
      map.on("click", (event) => {
        onChangeRef.current({ lat: event.lngLat.lat, lng: event.lngLat.lng });
      });

      mapRef.current = map;
      markerRef.current = marker;
      setIsReady(true);
    });

    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!isReady || !map || !marker) return;

    if (!position) {
      marker.remove();
      return;
    }
    const lngLat: [number, number] = [position.lng, position.lat];
    marker.setLngLat(lngLat).addTo(map);
    // Only move the camera when the pin is off screen or we're zoomed out
    // (e.g. after "Find location"), not while fine-tuning by clicking.
    if (!map.getBounds().contains(lngLat) || map.getZoom() < 15) {
      map.easeTo({ center: lngLat, zoom: 17 });
    }
  }, [position, isReady]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full overflow-hidden rounded-lg border"
    />
  );
}
