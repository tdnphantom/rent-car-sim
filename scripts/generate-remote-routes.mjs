#!/usr/bin/env node
/**
 * Pre-computes the long-distance legs for remote relief missions into src/data/remoteRoutes.json:
 *   - each HQ city's main hub (first hub of the city) -> the nearest departure port (Tanjung Priok or Tanjung Perak)
 *   - each departure port -> every remote site that has a road/ferry route ("road" sites in remoteSites.json)
 * Sites with mode "sea" get no stored route: the map draws a dashed sea/air line from the port instead.
 *
 * Usage:  node scripts/generate-remote-routes.mjs
 * Data: OSRM public demo server (OpenStreetMap, (c) OpenStreetMap contributors), 1 request per ~second.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = async (f) => JSON.parse(await readFile(resolve(ROOT, 'src/data', f), 'utf8'));
const hubs = await read('hubs.json');
const ports = await read('ports.json');
const sites = await read('remoteSites.json');

const GAP_MS = 1100;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const km = (a, b) => Math.hypot((b[1] - a[1]) * Math.cos(((a[0] + b[0]) / 2) * Math.PI / 180), b[0] - a[0]) * 111;

function segmentDistance(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;
  const t = lenSq === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}
function simplify(points, tol) {
  if (points.length <= 2) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [f, l] = stack.pop();
    let max = 0, idx = -1;
    for (let i = f + 1; i < l; i++) {
      const d = segmentDistance(points[i], points[f], points[l]);
      if (d > max) { max = d; idx = i; }
    }
    if (idx !== -1 && max > tol) { keep[idx] = 1; stack.push([f, idx], [idx, l]); }
  }
  return points.filter((_, i) => keep[i]);
}
async function fetchRoute(a, b) {
  const url = `https://router.project-osrm.org/route/v1/driving/${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson`;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'rent-car-sim-route-generator' } });
      const data = await res.json();
      if (data.code !== 'Ok' || !data.routes?.[0]) throw new Error(`OSRM ${data.code}`);
      return data.routes[0];
    } catch (e) {
      if (attempt === 4) throw e;
      await sleep(GAP_MS * 2 ** attempt);
    }
  }
}

const jobs = [];
const mainHubs = new Map();
for (const h of hubs) { const id = h.cityId ?? 'jakarta'; if (!mainHubs.has(id)) mainHubs.set(id, h); }
for (const [cityId, hub] of mainHubs) {
  const port = ports.reduce((best, p) => (km(hub.coords, p.coords) < km(hub.coords, best.coords) ? p : best));
  jobs.push({ label: `${cityId} -> ${port.id}`, from: hub.coords, to: port.coords, tol: 0.0005 });
}
for (const p of ports) for (const s of sites.filter((x) => x.mode === 'road'))
  jobs.push({ label: `${p.id} -> ${s.id}`, from: p.coords, to: s.coords, tol: 0.004 });

const routes = [];
for (const [i, j] of jobs.entries()) {
  const r = await fetchRoute(j.from, j.to);
  const full = r.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  const path = simplify(full, j.tol).map(([a, b]) => [Number(a.toFixed(4)), Number(b.toFixed(4))]);
  routes.push({ from: j.label.split(' -> ')[0], to: j.label.split(' -> ')[1], distanceKm: Math.round(r.distance / 100) / 10, durationMin: Math.round(r.duration / 60), path });
  console.log(`[${i + 1}/${jobs.length}] ${j.label}: ${routes.at(-1).distanceKm} km, ${full.length} -> ${path.length} pts`);
  await sleep(GAP_MS);
}
await writeFile(resolve(ROOT, 'src/data/remoteRoutes.json'), JSON.stringify({ source: 'OSRM, (c) OpenStreetMap contributors', generatedAt: new Date().toISOString().slice(0, 10), routes }) + '\n');
console.log(`Wrote ${routes.length} routes`);
