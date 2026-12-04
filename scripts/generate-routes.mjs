#!/usr/bin/env node
/**
 * Pre-computes road-following routes between every pair of hubs of the same city in src/data/hubs.json
 * and writes them to src/data/routes.json, so the game never calls a routing API at runtime.
 *
 * Usage:  node scripts/generate-routes.mjs
 * Re-run after editing hubs.json.
 *
 * Data source: OSRM public demo server (OpenStreetMap road data, © OpenStreetMap contributors).
 * Its usage policy allows at most 1 request per second, so requests are spaced out.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const HUBS_PATH = resolve(ROOT, 'src/data/hubs.json');
const OUT_PATH = resolve(ROOT, 'src/data/routes.json');

const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving';
const REQUEST_GAP_MS = 1100;
const MAX_RETRIES = 4;
/** Douglas–Peucker tolerance in degrees (~0.00015° ≈ 17 m): invisible at city zoom, much smaller file */
const SIMPLIFY_TOLERANCE_DEG = 0.00015;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Perpendicular distance from p to segment a–b, in degrees (fine at this scale) */
function segmentDistance(p, a, b) {
  const [px, py] = p;
  const [ax, ay] = a;
  const [bx, by] = b;
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  let t = lenSq === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** Iterative Douglas–Peucker line simplification */
function simplify(points, tolerance) {
  if (points.length <= 2) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [first, last] = stack.pop();
    let maxDist = 0;
    let index = -1;
    for (let i = first + 1; i < last; i++) {
      const d = segmentDistance(points[i], points[first], points[last]);
      if (d > maxDist) {
        maxDist = d;
        index = i;
      }
    }
    if (index !== -1 && maxDist > tolerance) {
      keep[index] = 1;
      stack.push([first, index], [index, last]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

async function fetchRoute(from, to) {
  // OSRM expects lng,lat
  const url =
    `${OSRM_BASE}/${from.coords[1]},${from.coords[0]};${to.coords[1]},${to.coords[0]}` +
    `?overview=full&geometries=geojson`;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'rent-car-sim-route-generator' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.code !== 'Ok' || !data.routes?.[0]) throw new Error(`OSRM code ${data.code}`);
      return data.routes[0];
    } catch (err) {
      if (attempt === MAX_RETRIES) throw err;
      const backoff = REQUEST_GAP_MS * 2 ** attempt;
      console.warn(`  retry ${attempt}/${MAX_RETRIES - 1} after ${backoff} ms (${err.message})`);
      await sleep(backoff);
    }
  }
}

const hubs = JSON.parse(await readFile(HUBS_PATH, 'utf8'));

// Keep routes already generated (so only new hub pairs are fetched); drop any whose hubs are gone
let routes = [];
try {
  routes = JSON.parse(await readFile(OUT_PATH, 'utf8')).routes ?? [];
} catch {
  /* first run */
}
const hubNames = new Set(hubs.map((h) => h.name));
routes = routes.filter((r) => hubNames.has(r.from) && hubNames.has(r.to));
const have = new Set(routes.map((r) => `${r.from}|${r.to}`));

// Trips stay inside one city: pair hubs that share a cityId (hubs without one are Jakarta's)
const byCity = new Map();
for (const h of hubs) {
  const id = h.cityId ?? 'jakarta';
  if (!byCity.has(id)) byCity.set(id, []);
  byCity.get(id).push(h);
}
const pending = [];
for (const list of byCity.values()) {
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      if (!have.has(`${list[i].name}|${list[j].name}`) && !have.has(`${list[j].name}|${list[i].name}`)) {
        pending.push([list[i], list[j]]);
      }
    }
  }
}
const total = pending.length;
let n = 0;
console.log(`${routes.length} routes kept, ${total} to fetch`);

for (const [from, to] of pending) {
  n++;
  const route = await fetchRoute(from, to);
  // GeoJSON is [lng, lat]; the game uses [lat, lng]
  const full = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  const path = simplify(full, SIMPLIFY_TOLERANCE_DEG).map(([lat, lng]) => [
    Number(lat.toFixed(5)),
    Number(lng.toFixed(5)),
  ]);
  routes.push({
    from: from.name,
    to: to.name,
    distanceKm: Math.round(route.distance / 100) / 10,
    durationMin: Math.round(route.duration / 60),
    path,
  });
  console.log(
    `[${n}/${total}] ${from.name} → ${to.name}: ${routes.at(-1).distanceKm} km, ` +
      `${full.length} → ${path.length} pts`
  );
  await sleep(REQUEST_GAP_MS);
}

await writeFile(
  OUT_PATH,
  JSON.stringify(
    {
      source: 'OSRM (router.project-osrm.org), road data © OpenStreetMap contributors',
      generatedAt: new Date().toISOString().slice(0, 10),
      routes,
    },
    null,
    0
  ) + '\n'
);
console.log(`Wrote ${routes.length} routes to ${OUT_PATH}`);
