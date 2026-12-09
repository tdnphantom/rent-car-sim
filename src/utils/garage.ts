import { CLASS_RANK, getBookingClass, getCatalogItem } from '../engine/simulation';
import type { BookingClass, OwnedGarage, OwnedVehicle } from '../types/game';

/** What the player is looking at in the Garage list. Remembered between visits. */
export type StatusFilter = 'all' | 'ready' | 'trip' | 'service' | 'lowfuel' | 'worn' | 'decision' | 'taxoverdue' | 'reserved' | 'attention';
export type SortKey = 'default' | 'condition' | 'fuel' | 'class' | 'plate';
export type ViewMode = 'auto' | 'cards' | 'compact';

export interface GaragePrefs {
  view: ViewMode;
  status: StatusFilter;
  /** null = every class */
  category: BookingClass | null;
  sort: SortKey;
  search: string;
  /** 'all', 'overflow' or a garage id */
  garage: string;
}

export const DEFAULT_GARAGE_PREFS: GaragePrefs = { view: 'auto', status: 'all', category: null, sort: 'default', search: '', garage: 'all' };

/** The toolbar only appears once the fleet is big enough to need it */
export const GARAGE_TOOLBAR_MIN_CARS = 4;
/** With no explicit choice, lists of this size or more use the compact view */
export const GARAGE_AUTO_COMPACT_CARS = 6;

export const LOW_FUEL_BELOW = 30;
export const WORN_BELOW = 50;

const STORAGE_KEY = 'rent-car-sim:garage-prefs';

export function loadGaragePrefs(): GaragePrefs {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_GARAGE_PREFS;
    const p = JSON.parse(raw) as Partial<GaragePrefs>;
    return {
      view: p.view === 'cards' || p.view === 'compact' ? p.view : 'auto',
      status: (['all', 'ready', 'trip', 'service', 'lowfuel', 'worn', 'decision', 'taxoverdue', 'reserved', 'attention'] as const).includes(p.status as StatusFilter)
        ? (p.status as StatusFilter)
        : 'all',
      category: p.category && p.category in CLASS_RANK ? p.category : (p.category as string) === 'luxury' ? 'premium' : null,
      sort: (['default', 'condition', 'fuel', 'class', 'plate'] as const).includes(p.sort as SortKey) ? (p.sort as SortKey) : 'default',
      search: typeof p.search === 'string' ? p.search.slice(0, 40) : '',
      garage: typeof p.garage === 'string' ? p.garage : 'all',
    };
  } catch {
    return DEFAULT_GARAGE_PREFS;
  }
}

export function saveGaragePrefs(prefs: GaragePrefs): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    /* storage unavailable: the choice lasts until the page closes */
  }
}

export interface VehicleFlags {
  ready: boolean;
  trip: boolean;
  service: boolean;
  lowFuel: boolean;
  worn: boolean;
  decision: boolean;
  taxOverdue: boolean;
  reserved: boolean;
}

export function getVehicleFlags(v: OwnedVehicle): VehicleFlags {
  const idle = v.status === 'idle';
  return {
    ready: idle,
    trip: v.status === 'rented',
    service: v.status === 'maintenance',
    lowFuel: idle && v.fuelLevel < LOW_FUEL_BELOW,
    worn: idle && v.condition < WORN_BELOW,
    decision: v.status === 'rented' && Boolean(v.activeRental?.pendingEvent),
    taxOverdue: v.taxOverdueSinceDay !== undefined,
    reserved: v.reservedForManual === true,
  };
}

export interface FleetCounts {
  ready: number;
  trip: number;
  service: number;
  lowFuel: number;
  worn: number;
  decision: number;
  taxOverdue: number;
  reserved: number;
}

export function countFleet(fleet: OwnedVehicle[]): FleetCounts {
  const c: FleetCounts = { ready: 0, trip: 0, service: 0, lowFuel: 0, worn: 0, decision: 0, taxOverdue: 0, reserved: 0 };
  for (const v of fleet) {
    const f = getVehicleFlags(v);
    if (f.ready) c.ready++;
    if (f.trip) c.trip++;
    if (f.service) c.service++;
    if (f.lowFuel) c.lowFuel++;
    if (f.worn) c.worn++;
    if (f.decision) c.decision++;
    if (f.taxOverdue) c.taxOverdue++;
    if (f.reserved) c.reserved++;
  }
  return c;
}

/** Worn below 60%, tax unpaid, Uji KIR due or expired, or left on the street */
export const needsAttention = (v: OwnedVehicle): boolean =>
  v.condition < 60 || v.taxOverdueSinceDay !== undefined || v.parking?.overflow === 'street' || v.kirStatus === 'due' || v.kirStatus === 'overdue';

function matchesStatus(v: OwnedVehicle, status: StatusFilter): boolean {
  if (status === 'all') return true;
  if (status === 'attention') return needsAttention(v);
  const f = getVehicleFlags(v);
  return {
    ready: f.ready,
    trip: f.trip,
    service: f.service,
    lowfuel: f.lowFuel,
    worn: f.worn,
    decision: f.decision,
    taxoverdue: f.taxOverdue,
    reserved: f.reserved,
  }[status];
}

/** Applies the filters, search and sort. Returns the same order as the garage when nothing is set. */
export function applyGaragePrefs(fleet: OwnedVehicle[], prefs: GaragePrefs): OwnedVehicle[] {
  const q = prefs.search.trim().toLowerCase();
  const out = fleet.filter((v) => {
    const spec = getCatalogItem(v.catalogId);
    if (!spec) return false;
    if (!matchesStatus(v, prefs.status)) return false;
    if (prefs.garage === 'overflow' ? !v.parking?.overflow : prefs.garage !== 'all' && (v.garageId !== prefs.garage || v.parking?.overflow)) return false;
    if (prefs.category && getBookingClass(spec) !== prefs.category) return false;
    if (q) {
      const hay = `${v.plateNumber} ${spec.brand} ${spec.model} ${spec.trim}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const specOf = (v: OwnedVehicle) => getCatalogItem(v.catalogId)!;
  switch (prefs.sort) {
    case 'condition':
      return [...out].sort((a, b) => a.condition - b.condition);
    case 'fuel':
      return [...out].sort((a, b) => a.fuelLevel - b.fuelLevel);
    case 'class':
      return [...out].sort((a, b) => CLASS_RANK[getBookingClass(specOf(b))] - CLASS_RANK[getBookingClass(specOf(a))]);
    case 'plate':
      return [...out].sort((a, b) => a.plateNumber.localeCompare(b.plateNumber));
    default:
      return out;
  }
}

export function resolveView(prefs: GaragePrefs, fleetSize: number): 'cards' | 'compact' {
  if (prefs.view !== 'auto') return prefs.view;
  return fleetSize >= GARAGE_AUTO_COMPACT_CARS ? 'compact' : 'cards';
}

/** Colour of a garage's drawing */
export type GarageTone = 'owned' | 'leased' | 'mall' | 'danger';
export const getGarageTone = (garage: OwnedGarage): GarageTone => (garage.evicted ? 'danger' : garage.ownership === 'owned' ? 'owned' : 'leased');
