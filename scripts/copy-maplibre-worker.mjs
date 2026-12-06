// Copies MapLibre's web worker into /public so it is served as a static file.
// Turbopack bundles maplibre-gl, so the worker URL the library works out by
// itself (next to its own file) doesn't exist. Runs on `npm install`.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const source = require.resolve("maplibre-gl/dist/maplibre-gl-worker.mjs");

mkdirSync("public", { recursive: true });
copyFileSync(source, "public/maplibre-gl-worker.mjs");
