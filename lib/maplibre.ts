// Loads maplibre-gl in the browser (it needs `window`, so never at module
// scope) and points it at the worker served from /public.
export async function loadMapLibre() {
  const lib = await import("maplibre-gl");
  lib.setWorkerUrl("/maplibre-gl-worker.mjs");
  return lib;
}
