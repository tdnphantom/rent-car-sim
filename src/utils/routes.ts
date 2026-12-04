/**
 * Road-following route geometry for the GPS map.
 * Routes are pre-computed by scripts/generate-routes.mjs into src/data/routes.json;
 * any origin/destination pair without a stored route falls back to a straight line.
 */
import routesData from '../data/routes.json';
import remoteRoutesData from '../data/remoteRoutes.json';
import portsData from '../data/ports.json';
import remoteSitesData from '../data/remoteSites.json';

type LatLng = [number, number];

interface StoredRoute {
  from: string;
  to: string;
  distanceKm: number;
  durationMin: number;
  path: LatLng[];
}

/** Coordinates are matched by rounding, so saves made before routes existed still resolve. */
const coordKey = ([lat, lng]: LatLng): string => `${lat.toFixed(3)},${lng.toFixed(3)}`;

interface IndexedRoute {
  path: LatLng[];
  distanceKm: number;
  durationMin: number;
}

const routeIndex = new Map<string, IndexedRoute>();
for (const r of [
  ...(routesData as unknown as { routes: StoredRoute[] }).routes,
  ...(remoteRoutesData as unknown as { routes: StoredRoute[] }).routes,
]) {
  if (r.path.length < 2) continue;
  const a = r.path[0];
  const b = r.path[r.path.length - 1];
  const info = { distanceKm: r.distanceKm, durationMin: r.durationMin };
  routeIndex.set(`${coordKey(a)}|${coordKey(b)}`, { ...info, path: r.path });
  routeIndex.set(`${coordKey(b)}|${coordKey(a)}`, { ...info, path: [...r.path].reverse() });
}

/** Finds the stored road route whose ends lie nearest to the two hubs (within ~1.5 km). */
const lookupCache = new Map<string, IndexedRoute | null>();

function lookupRoute(origin: LatLng, destination: LatLng): IndexedRoute | undefined {
  const key = `${coordKey(origin)}|${coordKey(destination)}`;
  const cached = lookupCache.get(key);
  if (cached !== undefined) return cached ?? undefined;
  const found = findRoute(origin, destination);
  lookupCache.set(key, found ?? null);
  return found;
}

function findRoute(origin: LatLng, destination: LatLng): IndexedRoute | undefined {
  const exact = routeIndex.get(`${coordKey(origin)}|${coordKey(destination)}`);
  if (exact) return exact;

  // Road endpoints are snapped to the nearest street, so they rarely equal hub coords exactly
  const MAX_SNAP_DEG = 0.015;
  let best: IndexedRoute | undefined;
  let bestScore = Infinity;
  for (const route of routeIndex.values()) {
    const path = route.path;
    const s = path[0];
    const e = path[path.length - 1];
    const d1 = Math.hypot(s[0] - origin[0], s[1] - origin[1]);
    const d2 = Math.hypot(e[0] - destination[0], e[1] - destination[1]);
    if (d1 < MAX_SNAP_DEG && d2 < MAX_SNAP_DEG && d1 + d2 < bestScore) {
      bestScore = d1 + d2;
      best = route;
    }
  }
  return best;
}

const pathCache = new Map<string, LatLng[]>();

/* ---- Remote relief sites: road (and mapped ferry) route to a departure port, then by road or by sea ---- */

interface RemotePlan {
  port: LatLng;
  /** The site can't be reached by road: the leg from the port is a dashed sea/air line */
  sea: boolean;
  site: LatLng;
}

const SITE_BY_KEY = new Map(
  (remoteSitesData as unknown as Array<{ coords: LatLng; mode: string }>).map((s) => [coordKey(s.coords), s])
);
const PORTS = (portsData as unknown as Array<{ coords: LatLng }>).map((p) => p.coords as LatLng);

/** If `destination` is a remote site, the port a trip from `origin` sails from */
function remotePlan(origin: LatLng, destination: LatLng): RemotePlan | null {
  const site = SITE_BY_KEY.get(coordKey(destination));
  if (!site) return null;
  const port = PORTS.reduce((best, p) => (segmentKm(origin, p) < segmentKm(origin, best) ? p : best));
  return { port, sea: site.mode === 'sea', site: destination };
}

/** A gentle arc between two points so a sea/air leg reads as "not a road" (the bulge is 12% of its length) */
function seaArc(a: LatLng, b: LatLng, steps = 28): LatLng[] {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  // control point pushed to the left of the direction of travel
  const cx = mx - dy * 0.12;
  const cy = my + dx * 0.12;
  const out: LatLng[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    out.push([u * u * a[0] + 2 * u * t * cx + t * t * b[0], u * u * a[1] + 2 * u * t * cy + t * t * b[1]]);
  }
  return out;
}

/** Path for a remote trip (origin -> site): road to the port, then the stored road or a dashed sea arc */
function remotePath(origin: LatLng, plan: RemotePlan): LatLng[] {
  const toPort = lookupRoute(origin, plan.port);
  const first: LatLng[] = toPort ? [origin, ...toPort.path, plan.port] : [origin, plan.port];
  if (plan.sea) return [...first, ...seaArc(plan.port, plan.site).slice(1)];
  const onward = lookupRoute(plan.port, plan.site);
  return onward ? [...first, ...onward.path, plan.site] : [...first, plan.site];
}

/**
 * The port where a trip between these two points leaves the road for the sea (both directions), if the
 * trip is a sea-mode remote one. The map draws everything on the site side of the port dashed.
 */
export function getSeaPort(a: LatLng, b: LatLng): { port: LatLng; siteIsEnd: boolean } | null {
  const forward = remotePlan(a, b);
  if (forward?.sea) return { port: forward.port, siteIsEnd: true };
  const back = remotePlan(b, a);
  if (back?.sea) return { port: back.port, siteIsEnd: false };
  return null;
}

/** Splits a path at the port: [road part, sea part] in the path's own direction. */
export function splitAtPort(path: LatLng[], port: LatLng, roadFirst: boolean): { road: LatLng[]; sea: LatLng[] } {
  const idx = path.findIndex((p) => p[0] === port[0] && p[1] === port[1]);
  if (idx === -1) return roadFirst ? { road: path, sea: [] } : { road: [], sea: path };
  return roadFirst
    ? { road: path.slice(0, idx + 1), sea: path.slice(idx) }
    : { sea: path.slice(0, idx + 1), road: path.slice(idx) };
}

/** Full drawable path from origin hub to destination hub, following roads when known. */
export function getRoutePath(origin: LatLng, destination: LatLng): LatLng[] {
  const key = `${coordKey(origin)}|${coordKey(destination)}`;
  const cached = pathCache.get(key);
  if (cached) return cached;

  const outbound = remotePlan(origin, destination);
  const inbound = outbound ? null : remotePlan(destination, origin);
  if (outbound || inbound) {
    const path = outbound ? remotePath(origin, outbound) : [...remotePath(destination, inbound!)].reverse();
    pathCache.set(key, path);
    return path;
  }

  const road = lookupRoute(origin, destination);
  // Join the hub pins to the road so the line visibly starts/ends at the markers
  const path = road ? [origin, ...road.path, destination] : [origin, destination];
  pathCache.set(key, path);
  return path;
}

export interface RouteInfo {
  /** One-way road distance in km */
  distanceKm: number;
  /** Free-flow (no traffic) driving time in minutes */
  durationMin: number;
}

/**
 * Road distance and free-flow time between two hubs. Without a stored route, estimates
 * from straight-line distance (× 1.35 road detour factor) at 45 km/h.
 */
const SEA_KMH = 35;

export function getRouteInfo(origin: LatLng, destination: LatLng): RouteInfo {
  const outboundPlan = remotePlan(origin, destination);
  const plan = outboundPlan ?? remotePlan(destination, origin);
  if (plan) {
    const from = outboundPlan ? origin : destination;
    const toPort = lookupRoute(from, plan.port);
    const leg1 = toPort
      ? { distanceKm: toPort.distanceKm, durationMin: toPort.durationMin }
      : { distanceKm: Math.round(segmentKm(from, plan.port) * 1.35), durationMin: Math.round((segmentKm(from, plan.port) * 1.35 / 45) * 60) };
    if (plan.sea) {
      const km = Math.round(segmentKm(plan.port, plan.site) * 1.12);
      return { distanceKm: leg1.distanceKm + km, durationMin: leg1.durationMin + Math.round((km / SEA_KMH) * 60) };
    }
    const onward = lookupRoute(plan.port, plan.site);
    if (onward) return { distanceKm: leg1.distanceKm + onward.distanceKm, durationMin: leg1.durationMin + onward.durationMin };
  }
  const road = lookupRoute(origin, destination);
  if (road) return { distanceKm: road.distanceKm, durationMin: road.durationMin };
  const distanceKm = Math.round(segmentKm(origin, destination) * 1.35 * 10) / 10;
  return { distanceKm, durationMin: Math.max(5, Math.round((distanceKm / 45) * 60)) };
}

/** Approximate ground distance in km (equirectangular; accurate enough at city scale). */
function segmentKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const toRad = Math.PI / 180;
  const x = (b[1] - a[1]) * toRad * Math.cos(((a[0] + b[0]) / 2) * toRad);
  const y = (b[0] - a[0]) * toRad;
  return Math.hypot(x, y) * R;
}

export interface RouteProgress {
  /** Current vehicle position on the road */
  position: LatLng;
  /** Driven part of the route (origin → position) */
  completed: LatLng[];
  /** Remaining part of the route (position → destination) */
  remaining: LatLng[];
}

/** Splits a path at `ratio` (0–1) of its length, measured along the road. */
export function splitPathAtRatio(path: LatLng[], ratio: number): RouteProgress {
  const t = Math.min(1, Math.max(0, ratio));
  if (path.length < 2) {
    const p = path[0] ?? [0, 0];
    return { position: p, completed: [p], remaining: [p] };
  }

  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const len = segmentKm(path[i - 1], path[i]);
    lengths.push(len);
    total += len;
  }

  let target = total * t;
  for (let i = 0; i < lengths.length; i++) {
    if (target <= lengths[i] || i === lengths.length - 1) {
      const f = lengths[i] === 0 ? 0 : Math.min(1, target / lengths[i]);
      const a = path[i];
      const b = path[i + 1];
      const position: LatLng = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      return {
        position,
        completed: [...path.slice(0, i + 1), position],
        remaining: [position, ...path.slice(i + 1)],
      };
    }
    target -= lengths[i];
  }
  // Unreachable, kept for the type checker
  return { position: path[path.length - 1], completed: path, remaining: [path[path.length - 1]] };
}
