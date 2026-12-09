import carsData from '../data/cars.json';
import { generateCompanyCustomerName, generateIndividualCustomerName } from '../data/customerNames';
import colorsData from '../data/colors.json';
import banksData from '../data/banks.json';
import remoteSitesData from '../data/remoteSites.json';
import citiesData from '../data/cities.json';
import hubsData from '../data/hubs.json';
import {
  ALL_RISK_DEDUCTIBLE_IDR,
  ALL_RISK_FLOOD_COVER,
  ALL_RISK_PREMIUM_RATE,
  MERCY_CASH_FLOOR_IDR,
  COLLISION_CHANCE_PER_KM,
  COLLISION_CONDITION_LOSS,
  COLLISION_HIGHLAND_MULT,
  COLLISION_REPAIR_HOURS,
  COLLISION_REPAIR_SHARE,
  COLLISION_RUSH_HOUR_MULT,
  COLLISION_WORN_BELOW,
  COLLISION_WORN_MULT,
  FLOOD_CITY_IDS,
  FLOOD_PAYOUT_MULT,
  FOULING_CHANCE_PER_KM,
  FOULING_COST_IDR,
  GPS_LAWYER_RECOVERY_HOURS,
  GPS_RECOVERY_HOURS,
  GPS_WEAR,
  HIGH_COMPRESSION_MIN_PRICE_IDR,
  KNOCK_WEAR_MULT,
  RON92_PRICE_MULT,
  SCAM_BASE_CHANCE,
  SCAM_CATEGORY_MULT,
  REFURB,
  OLDER_GEN_YEARS,
  OLDER_GEN_RATE_CUT,
  SCAM_MIN_HOURS,
  SCAM_RECOVERY_HOURS,
  SCAM_TOTAL_LOSS_PAYOUT_SHARE,
  SCAM_UNRECOVERED_CHANCE,
  SCAM_WEAR,
  WATER_HAMMER_CHANCE,
  WATER_HAMMER_COST_IDR,
  WATER_HAMMER_HOURS,
  BASE_ANNUAL_PKB_RATE,
  BASE_PLATE_RENEWAL_IDR,
  getPowertrainType,
  getMileageServiceMultiplier,
  getWearKm,
  getOverhaulCost,
  FINANCIAL_MANAGERS,
  FM_AUDIT_WINDOW_DAYS,
  FM_CANDIDATE_COUNT,
  isFmBoardStale,
  FM_PAY_CYCLE_DAYS,
  FM_RECOVERY_DAYS,
  getFmRecoveryShare,
  FM_SHIELD_BUFFER_IDR,
  FM_SHIELD_DAYS,
  FM_SWEEP_MIN_IDR,
  FM_MAX_INVEST_SHARE,
  FM_DEFAULT_INVEST_LIMIT_IDR,
  FM_TAX_LEAD_DAYS,
  FM_SWEEP_MIN_RESERVE_IDR,
  FM_THEFT_CAP_IDR,
  FM_THEFT_MIN_LIQUID_IDR,
  FM_THEFT_SHARE,
  PT_MANUAL_BOOKKEEPING_MULT,
  HALF_OVERHAUL_KM,
  AUTO_HALF_OVERHAUL_RANGE,
  TOW_FEE_CITY_IDR,
  TOW_FEE_INTERCITY_IDR,
  INTERCITY_ROUTE_KM,
  TOW_DELAY_HOURS,
  CRASH_RECOVERY_SHARE_PER_LEVEL,
  CRASH_RECOVERY_DAYS,
  INREYEN_KM,
  INREYEN_SPEED_MULT,
  MAX_FULL_OVERHAULS,
  MECHANIC_MAX_LEVEL,
  OVERHAUL_MIN_KM,
  OVERHAUL_TIERS,
  getMileageWearMultiplier,
  AGE_MILEAGE_WEAR_CAP,
  meetsPowertrainRule,
  POWERTRAIN_PKB_MULT,
  NON_ATPM_PKB_MULT,
  POWERTRAIN_SERVICE_MULT,
  POWERTRAIN_WEAR_MULT,
  DAYS_PER_PLATE_CYCLE,
  DAYS_PER_YEAR,
  getActivePemutihan,
  DEPOSITO_EARLY_BREAK_PENALTY,
  DEPOSITO_FINAL_TAX_RATE,
  INVESTMENT_TIERS,
  PT_ANNUAL_COMMERCIAL_INSURANCE_IDR,
  PT_BACK_TO_BACK_LOAN_DISCOUNT,
  PT_MONTHLY_BASE_OVERHEAD_IDR,
  PT_MONTHLY_PER_UNIT_OVERHEAD_IDR,
  PT_QUARTERLY_PPH_BADAN_RATE,
  PT_UMKM_REVENUE_THRESHOLD_IDR,
  HQ_RELOCATION_BASE_FEE_IDR,
  LEGAL_ENTITIES,
  PERSONAL_PROGRESSIVE_MULTIPLIERS,
  REMOTE_PLATE_TAX_SURCHARGE,
  GARAGE_ARCHETYPES,
  GARAGE_FREEHOLD_RENT_MONTHS,
  GARAGE_BPHTB_RATE,
  GARAGE_PBB_RATE,
  GARAGE_EVICT_AFTER_DAYS,
  IDLE_WEAR_PER_DAY,
  OPEN_AIR_WEAR_MULT,
  STREET_WEAR_MULT,
  PARKED_FLOOD_DAMAGE,
  MALL_LOT_DAILY_IDR,
  MALL_LOT_DAILY_WITH_ROADSIDE_IDR,
  STREET_FINE_DAILY_IDR,
  STREET_FINE_DAILY_WITH_ROADSIDE_IDR,
  STREET_FINE_LAWYER_LEVEL,
  STREET_FINE_LAWYER_CUT,
  STREET_SCAM_MULT,
  STREET_SCAM_WITH_ROADSIDE_MULT,
  CCTV_SCAM_MULT,
  COMMERCIAL_FUEL_MULT,
  COMMERCIAL_THEMES,
  COMMERCIAL_WEAR_MULT,
  KIR_AUTO_RENEW_DAYS_BEFORE,
  KIR_COMPLIANCE_REPUTATION,
  KIR_DUE_SOON_DAYS,
  KIR_INTERVAL_DAYS,
  KIR_LEGACY_GRACE_DAYS,
  KIR_STREET_FINE_IDR,
  MAX_OPEN_COMMERCIAL_REQUESTS,
  RAIN_CARGO_B2B_PENALTY,
  RAIN_CARGO_PAYOUT_PENALTY,
  garageAccepts,
  getCommercialSpec,
  getCommercialTheme,
  getKirFee,
  FAST_CHARGER_EV_DEMAND_BONUS,
  FAST_CHARGER_EV_SERVICE_MULT,
  DEPOT_SPECIALTY_SERVICE_MULT,
  getGarageStreetPool,
  PARKING_GRACE_DAYS,
  VEHICLE_MUTASI_FEE_IDR,
} from '../data/legalConfig';
import { getRouteInfo } from '../utils/routes';
import type {
  ActiveRental,
  DailyFinance,
  DepositoPosition,
  ReksadanaFundType,
  ReksadanaHolding,
  BookingClass,
  VehicleCategory,
  CommercialJob,
  CommercialThemeId,
  KirStatus,
  GarageArchetype,
  OwnedGarage,
  OverflowMode,
  ParkingEffects,
  VehicleSubCategory,
  EventFrequency,
  FuelGradePolicy,
  FuelType,
  GameState,
  MarketEffects,
  MarketEvent,
  MarketEventKind,
  LedgerEntry,
  OverhaulTier,
  FinancialManagerArchetype,
  FinancialManagerCandidate,
  FinancialRecovery,
  HiredFinancialManager,
  OwnedVehicle,
  PendingTripEvent,
  RentalPhase,
  RentalRequest,
  TransmissionType,
  ActivityNote,
  BankConfig,
  CashLoan,
  CentralBankConfig,
  CityConfig,
  LegalEntityType,
  LegalCase,
  VipBooking,
  VipClientType,
  VipRentalInfo,
  TripEventKind,
  TripEventOption,
  UpgradesState,
  UsedCarListing,
  VehicleCatalogItem,
  PowertrainRule,
  VehicleLoan,
  CashflowBook,
  CrashRecovery,
} from '../types/game';

const catalogMap = new Map<string, VehicleCatalogItem>(
  (carsData as VehicleCatalogItem[]).map((car) => [car.id, car])
);

export const getCatalogItem = (catalogId: string): VehicleCatalogItem | undefined =>
  catalogMap.get(catalogId);

/** Full static catalog, loaded from src/data/cars.json */
export const VEHICLE_CATALOG: VehicleCatalogItem[] = carsData as VehicleCatalogItem[];
/** What the factory still sells: the New Cars tab, starter cars and booking rates come from these */
export const NEW_CAR_CATALOG: VehicleCatalogItem[] = VEHICLE_CATALOG.filter((c) => !c.usedOnly);

export const HOURS_PER_DAY = 24;
/** Loan installments fall due every 30 in-game days */
export const DAYS_PER_MONTH = 30;

/** 1-based in-game day for a given elapsed-hours count */
export const getCurrentDay = (totalHoursElapsed: number): number =>
  Math.floor(totalHoursElapsed / HOURS_PER_DAY) + 1;

/* ------------------------------------------------------------------ */
/* Calendar clock                                                      */
/* ------------------------------------------------------------------ */

/** One simulation step = 10 in-game minutes */
export const TICK_HOURS = 1 / 6;

/** Hour 0 of the game = Monday 5 January 2026, 00:00 WIB (stored as a UTC instant for arithmetic) */
export const GAME_EPOCH_UTC_MS = Date.UTC(2026, 0, 5, 0, 0, 0);

/** Snaps an hours value to whole minutes to stop floating-point drift from 1/6 steps */
export const roundToMinute = (hours: number): number => Math.round(hours * 60) / 60;

/** Calendar date for an elapsed-hours count. Read it with getUTC* methods / timeZone 'UTC'. */
export const getGameDate = (totalHoursElapsed: number): Date =>
  new Date(GAME_EPOCH_UTC_MS + Math.round(totalHoursElapsed * 60) * 60_000);

/** Fractional hour of the day, 0 ≤ h < 24 */
export const getHourOfDay = (totalHoursElapsed: number): number =>
  ((totalHoursElapsed % HOURS_PER_DAY) + HOURS_PER_DAY) % HOURS_PER_DAY;

export const isWeekend = (totalHoursElapsed: number): boolean => {
  const dow = getGameDate(totalHoursElapsed).getUTCDay();
  return dow === 0 || dow === 6;
};

/* ------------------------------------------------------------------ */
/* Jabodetabek traffic model                                           */
/* ------------------------------------------------------------------ */

/** Share of free-flow speed achievable at a given time (1 = empty roads) */
export const getTrafficFactor = (totalHoursElapsed: number, trafficMult = 1): number =>
  baseTrafficFactor(totalHoursElapsed) * trafficMult;

const baseTrafficFactor = (totalHoursElapsed: number): number => {
  const h = getHourOfDay(totalHoursElapsed);
  if (isWeekend(totalHoursElapsed)) {
    if (h >= 10 && h < 20) return 0.7; // malls, Puncak getaways
    if (h >= 6 && h < 10) return 0.85;
    return 0.95;
  }
  if (h < 5) return 1.0;
  if (h < 6) return 0.9;
  if (h < 7) return 0.7;
  if (h < 10) return 0.38; // morning rush
  if (h < 16) return 0.62;
  if (h < 20) return 0.35; // evening rush
  if (h < 22) return 0.6;
  return 0.9;
};

/** Toll-road speed limit for passenger cars */
const MAX_SPEED_KMH = 100;
/** Typical in-city free-flow speed for local errands */
const CITY_FREE_FLOW_KMH = 40;
/** Traffic factor assumed when planning when to leave for the return drive */
const PLANNING_TRAFFIC_FACTOR = 0.55;

const jitter = (spread: number): number => 1 + (Math.random() * 2 - 1) * spread;

/** Live highway/arterial speed for a hub-to-hub leg, km/h */
const legSpeedKmh = (
  routeKm: number,
  routeMin: number,
  totalHoursElapsed: number,
  trafficMult = 1
): number => {
  const freeFlow = routeMin > 0 ? routeKm / (routeMin / 60) : 60;
  const v = freeFlow * getTrafficFactor(totalHoursElapsed, trafficMult) * jitter(0.12);
  return Math.round(Math.min(MAX_SPEED_KMH, Math.max(4, v)));
};

/** Live speed for local errands around the destination, km/h */
const localSpeedKmh = (totalHoursElapsed: number, trafficMult = 1): number => {
  const v =
    CITY_FREE_FLOW_KMH *
    Math.max(0.3, getTrafficFactor(totalHoursElapsed, trafficMult)) *
    jitter(0.2);
  return Math.round(Math.min(60, Math.max(5, v)));
};

/** Converts a per-hour probability into a per-step probability */
const perStep = (pPerHour: number, deltaHours: number): number =>
  1 - Math.pow(1 - Math.min(0.999, pPerHour), deltaHours);

/**
 * Energy prices in IDR per litre (per kWh for Electric).
 * Pertamina non-subsidised prices for Jabodetabek, valid 1 December 2026.
 * Electricity: PLN tariffs are unchanged for Q4 2026, so the SPKLU fast-charging rate stays.
 */
export const FUEL_PRICE_IDR: Record<FuelType, number> = {
  RON92: 15950, // Pertamax
  RON95: 19150, // Pertamax Green 95
  RON98: 19600, // Pertamax Turbo
  Diesel: 23700, // Dexlite
  Electric: 2467, // PLN public fast charging (SPKLU)
};

/** Fuel station product name shown to the player */
/* Subsidised fuel: cheap, with strings attached ----------------------- */

/** Only normal petrol cars below this list price may run on Pertalite (diesel cars have no price limit) */
export const SUBSIDIZED_FUEL_MAX_CAR_PRICE = 500_000_000;

export interface SubsidizedProfile {
  fuel: 'petrol' | 'diesel';
  /** Fixed government price in IDR per litre: no market event changes it */
  price: number;
  /** Product name on the ledger and refuel quote */
  name: string;
  /** Short name for buttons and tags */
  shortName: string;
  /** What the gauge says when the tank holds it */
  tankLabel: string;
  /** Share taken off every rental payout (customers notice the rougher engine) */
  incomeCut: number;
  /** Breakdown rate multiplier at a full tank of it */
  incidentMult: number;
  /** A fuel-caused breakdown makes the car's next service cost this many times more */
  damageServiceMult: number;
}

/**
 * Pertalite (RON90, Rp 10.000) for cheap petrol cars: a modest saving, modest penalties.
 * Biosolar (Rp 6.800, against Rp 23.700 for Dexlite) for any diesel car: the saving is huge, so
 * the penalties are about 1.5-2x as harsh and never depend on how big or expensive the car is.
 */
const PERTALITE_PROFILE = {
  fuel: 'petrol',
  price: 10_000,
  name: 'Pertalite (RON90, subsidised)',
  shortName: 'Pertalite',
  tankLabel: 'RON90',
  incomeCut: 0.06,
  incidentMult: 1.8,
  damageServiceMult: 1.5,
} as const satisfies SubsidizedProfile;
const PERTALITE_LCGC_INCIDENT_MULT = 1.5;
const BIOSOLAR_PROFILE = {
  fuel: 'diesel',
  price: 6_800,
  name: 'Biosolar (subsidised diesel)',
  shortName: 'Biosolar',
  tankLabel: 'Biosolar',
  incomeCut: 0.09,
  incidentMult: 2.4,
  damageServiceMult: 2.0,
} as const satisfies SubsidizedProfile;

/** The subsidised fuel this car could run on, or null if there is none for it */
export const getSubsidizedProfile = (spec: VehicleCatalogItem | undefined): SubsidizedProfile | null => {
  if (!spec) return null;
  // Hybrid and plug-in engines need RON 92 or better, whatever the car costs
  if (spec.fuelType !== 'Diesel' && getPowertrainType(spec) !== 'ice') return null;
  if (spec.fuelType === 'Diesel') return BIOSOLAR_PROFILE;
  if (spec.fuelType === 'RON92' && spec.buyPrice < SUBSIDIZED_FUEL_MAX_CAR_PRICE) {
    // LCGC engines are made for cheap fuel and cope better than the rest
    return spec.category === 'lcgc' ? { ...PERTALITE_PROFILE, incidentMult: PERTALITE_LCGC_INCIDENT_MULT } : PERTALITE_PROFILE;
  }
  return null;
};

export const canUseSubsidizedFuel = (spec: VehicleCatalogItem | undefined): boolean => getSubsidizedProfile(spec) !== null;

/** How much of the tank is subsidised fuel (0 = none, 1 = all of it). Saves from before mixing: a 'subsidized' tank is all of it. */
export const getSubsidizedShare = (vehicle: OwnedVehicle): number =>
  // A car that may not run on it never counts as carrying it (e.g. a hybrid filled before hybrids were barred)
  canUseSubsidizedFuel(getCatalogItem(vehicle.catalogId))
    ? Math.min(1, Math.max(0, vehicle.subsidizedShare ?? (vehicle.fuelGrade === 'subsidized' ? 1 : 0)))
    : 0;

/** A tank that is almost all one fuel counts as that fuel (a last few litres don't make it "mixed") */
const SUBSIDIZED_MIX_SNAP = 0.97;

export const isOnSubsidizedFuel = (vehicle: OwnedVehicle): boolean => getSubsidizedShare(vehicle) > 1 - SUBSIDIZED_MIX_SNAP;

export type TankKind = 'standard' | 'subsidized' | 'mixed';

/** What the player should read off the tank: normal fuel, the subsidised fuel, or a mix of the two */
export const getTankKind = (vehicle: OwnedVehicle): TankKind => {
  const share = getSubsidizedShare(vehicle);
  return share >= SUBSIDIZED_MIX_SNAP ? 'subsidized' : share <= 1 - SUBSIDIZED_MIX_SNAP ? 'standard' : 'mixed';
};

/** The tank's share of subsidised fuel after topping up to full with it or with the car's normal fuel */
export const blendSubsidizedShare = (vehicle: OwnedVehicle, fillWithSubsidized: boolean): number => {
  const level = Math.min(100, Math.max(0, vehicle.fuelLevel)) / 100;
  const share = level * getSubsidizedShare(vehicle) + (1 - level) * (fillWithSubsidized ? 1 : 0);
  return share >= SUBSIDIZED_MIX_SNAP ? 1 : share <= 1 - SUBSIDIZED_MIX_SNAP ? 0 : Math.round(share * 1000) / 1000;
};

/** Breakdown rate for the tank's mix: the full multiplier at a full subsidised tank, in proportion for a mix */
export const getSubsidizedIncidentMultiplier = (vehicle: OwnedVehicle): number => {
  const share = getSubsidizedShare(vehicle);
  const profile = getSubsidizedProfile(getCatalogItem(vehicle.catalogId));
  if (share <= 0 || !profile) return 1;
  return 1 + (profile.incidentMult - 1) * share;
};

/** The payout cut this tank causes right now (the fuel's full cut at a full tank, a share of it for a mix) */
export const getSubsidizedIncomeCut = (vehicle: OwnedVehicle): number =>
  (getSubsidizedProfile(getCatalogItem(vehicle.catalogId))?.incomeCut ?? 0) * getSubsidizedShare(vehicle);

export const FUEL_PRODUCT_NAME: Record<FuelType, string> = {
  RON92: 'Pertamax (RON92)',
  RON95: 'Pertamax Green 95 (RON95)',
  RON98: 'Pertamax Turbo (RON98)',
  Diesel: 'Dexlite',
  Electric: 'SPKLU charging',
};

export const isElectric = (spec: VehicleCatalogItem): boolean => spec.fuelType === 'Electric';

/** 'L' for combustion cars, 'kWh' for EVs */
export const getEnergyUnit = (spec: VehicleCatalogItem): 'L' | 'kWh' =>
  isElectric(spec) ? 'kWh' : 'L';

export const getTier = (spec: VehicleCatalogItem): VehicleSubCategory => spec.subCategory ?? 'standard';

export const is4x4 = (spec: VehicleCatalogItem | undefined): boolean => spec?.driveType === '4x4';

/**
 * The class a car counts as for bookings: its tier if it has one, then 4x4, then its body style.
 * Vans book as MPVs, pickups as SUVs and standard sedans as city cars.
 */
export const getBookingClass = (spec: VehicleCatalogItem): BookingClass => {
  const tier = getTier(spec);
  if (tier !== 'standard') return tier;
  if (is4x4(spec)) return '4x4';
  if (spec.category === 'commercial') return spec.seats >= 8 ? 'mpv' : 'suv';
  return spec.category === 'sedan' || spec.category === 'sport' ? 'city' : spec.category;
};

/**
 * Tank (or battery) capacity from cars.json. Entries added by hand without the field
 * fall back to a typical size for the category.
 */
export const getTankCapacity = (spec: VehicleCatalogItem): number => {
  if (spec.fuelTankCapacityLiters && spec.fuelTankCapacityLiters > 0) return spec.fuelTankCapacityLiters;
  if (isElectric(spec)) return 60;
  const cls = getBookingClass(spec);
  return cls === 'lcgc' || cls === 'city' ? 38 : is4x4(spec) ? 75 : spec.category === 'suv' ? 60 : 50;
};

/** Jabodetabek route hubs for dispatch generation (src/data/hubs.json) */
interface RouteHub {
  name: string;
  /** Hubs without a city belong to Jakarta (the original Jabodetabek set) */
  cityId?: string;
  coords: [number, number];
  /** Mountain-pass or highland hub: trips to or from it need a 4x4 */
  steep?: boolean;
}
const ALL_HUBS = hubsData as RouteHub[];

/** HQ city options (src/data/cities.json) */
export const CITIES = citiesData as CityConfig[];

export const getCity = (id: string | null | undefined): CityConfig | undefined => CITIES.find((c) => c.id === id);

/** Before an HQ is chosen nothing is modified: Jakarta's map and plate, but neutral multipliers */
const NEUTRAL_CITY: CityConfig = {
  ...(CITIES.find((c) => c.id === 'jakarta') ?? CITIES[0]),
  payoutMultiplier: 1,
  taxAndMaintenanceMultiplier: 1,
  fuelMultiplier: 1,
  wearMultiplier: 1,
  vipOfferRateMultiplier: 1,
  policeEnforcementDailyChance: 0,
  preferredCategories: [],
};
export const getCityOrNeutral = (id: string | null | undefined): CityConfig => getCity(id) ?? NEUTRAL_CITY;

/** City and legal-entity effect on what a service costs (before any in-house mechanic discount) */
export const getServiceCostMultiplier = (cityId: string | null | undefined, entity: LegalEntityType = 'personal'): number =>
  getCityOrNeutral(cityId).taxAndMaintenanceMultiplier * (1 - LEGAL_ENTITIES[entity].maintenanceDiscount);

/**
 * Indonesian tax is heavier on 4WD and big-engined cars (4x4 drivetrains carry a higher luxury-goods
 * rate and the big imported ones sit in the top engine-size bracket), so 4x4s pay more PKB.
 */
export const FOUR_BY_FOUR_TAX_MULT = 1.1;
export const BIG_ENGINE_TAX_MULT = 1.3;
/** 4x4s at or above this price are the 3.0 L+ imports (Land Cruiser 300, Defender, G-Class...) */
export const BIG_ENGINE_PRICE_IDR = 1_500_000_000;
export const getVehicleTaxClassMultiplier = (spec: VehicleCatalogItem): number =>
  !is4x4(spec) ? 1 : spec.buyPrice >= BIG_ENGINE_PRICE_IDR ? BIG_ENGINE_TAX_MULT : FOUR_BY_FOUR_TAX_MULT;

/**
 * Annual vehicle tax (PKB) for one car: 1.5% of the price, scaled by the HQ city, then by the legal entity
 * (Personal pays a progressive rate by how many cars you own; CV and PT pay a flat one).
 * A car still wearing another city's plate pays 10% extra.
 */
export const calculateAnnualTax = (
  vehicle: OwnedVehicle,
  fleetIndex: number,
  hqCityId: string | null | undefined,
  entity: LegalEntityType = 'personal'
): number => {
  const spec = getCatalogItem(vehicle.catalogId);
  if (!spec) return 0;
  const city = getCityOrNeutral(hqCityId);
  const entityMult =
    entity === 'personal'
      ? PERSONAL_PROGRESSIVE_MULTIPLIERS[Math.min(fleetIndex, PERSONAL_PROGRESSIVE_MULTIPLIERS.length - 1)]
      : LEGAL_ENTITIES[entity].taxMultiplier;
  const remote = hqCityId && vehicle.registeredCityId && vehicle.registeredCityId !== hqCityId ? 1 + REMOTE_PLATE_TAX_SURCHARGE : 1;
  const relief = POWERTRAIN_PKB_MULT[getPowertrainType(spec)];
  const importMult = spec.isNonAtpm ? NON_ATPM_PKB_MULT : 1;
  return Math.round(spec.buyPrice * BASE_ANNUAL_PKB_RATE * city.taxAndMaintenanceMultiplier * entityMult * remote * getVehicleTaxClassMultiplier(spec) * relief * importMult);
};

export const calculateFleetAnnualTax = (
  fleet: OwnedVehicle[],
  hqCityId: string | null | undefined,
  entity: LegalEntityType = 'personal'
): number => fleet.reduce((sum, v, i) => sum + calculateAnnualTax(v, i, hqCityId, entity), 0);

/** Late penalty on an overdue tax bill: 2% per full 30 days overdue, at most 24% */
export const LATE_TAX_PENALTY_PER_30_DAYS = 0.02;
export const LATE_TAX_PENALTY_CAP = 0.24;

export interface TaxDue {
  annualDue: boolean;
  plateDue: boolean;
  annual: number;
  plate: number;
  /** Re-plating a car whose plate is from another city, due with an overdue renewal */
  mutasi: number;
  overdueDays: number;
  penaltyPct: number;
  penalty: number;
  total: number;
  /** The overdue plate renewal moves the plate to the HQ city (the fee itself may be waived) */
  replate: boolean;
  /** Pemutihan Pajak: penalty and mutasi fee are waived for this idle, overdue car */
  amnesty: boolean;
}

/** Hours a car waits at Samsat after a Pemutihan payment or free mutasi */
export const SAMSAT_HOLD_HOURS = 12;

/** What this car owes today: annual tax and/or plate renewal, plus a late penalty if it is already overdue */
export const getTaxDue = (
  vehicle: OwnedVehicle,
  fleetIndex: number,
  hqCityId: string | null | undefined,
  entity: LegalEntityType,
  currentDay: number
): TaxDue => {
  const registeredDay = vehicle.registeredDay ?? currentDay;
  const annualDue = currentDay - (vehicle.lastAnnualTaxDay ?? registeredDay) >= DAYS_PER_YEAR;
  const plateDue = currentDay - (vehicle.lastPlateRenewalDay ?? registeredDay) >= DAYS_PER_PLATE_CYCLE;
  const annual = annualDue ? calculateAnnualTax(vehicle, fleetIndex, hqCityId, entity) : 0;
  const plate = plateDue ? BASE_PLATE_RENEWAL_IDR : 0;
  const remote = Boolean(hqCityId && vehicle.registeredCityId && vehicle.registeredCityId !== hqCityId);
  const amnesty = vehicle.taxOverdueSinceDay !== undefined && vehicle.status === 'idle' && getActivePemutihan(currentDay) !== null;
  const replate = plateDue && remote;
  const mutasi = replate && !amnesty ? VEHICLE_MUTASI_FEE_IDR : 0;
  const overdueDays = vehicle.taxOverdueSinceDay !== undefined ? Math.max(0, currentDay - vehicle.taxOverdueSinceDay) : 0;
  const penaltyPct = amnesty ? 0 : Math.min(LATE_TAX_PENALTY_CAP, Math.floor(overdueDays / 30) * LATE_TAX_PENALTY_PER_30_DAYS);
  const penalty = Math.round((annual + plate) * penaltyPct);
  return { annualDue, plateDue, annual, plate, mutasi, overdueDays, penaltyPct, penalty, total: annual + plate + mutasi + penalty, replate, amnesty };
};

/** Pays a car's tax bill: new vehicle state (cycles restarted, overdue flags cleared, plate moved if needed) and ledger lines */
export const settleVehicleTax = (
  vehicle: OwnedVehicle,
  fleetIndex: number,
  hqCityId: string | null | undefined,
  entity: LegalEntityType,
  currentDay: number,
  csrCredit = false
): { vehicle: OwnedVehicle; cost: number; entries: LedgerEntry[]; creditUsed: boolean } | null => {
  const spec = getCatalogItem(vehicle.catalogId);
  const due = getTaxDue(vehicle, fleetIndex, hqCityId, entity, currentDay);
  if (!spec || due.total <= 0) return null;
  const city = getCityOrNeutral(hqCityId);
  const name = `${spec.brand} ${spec.model} (${vehicle.plateNumber})`;
  const late = due.amnesty ? ' (Tax amnesty: penalty waived)' : due.penaltyPct > 0 ? ` (+${Math.round(due.penaltyPct * 100)}% late penalty)` : '';
  // A Viral CSR credit takes 25% off this annual payment (once)
  const creditUsed = csrCredit && due.annualDue;
  const creditOff = creditUsed ? Math.round(due.annual * CSR_TAX_CREDIT_DISCOUNT) : 0;
  const base = due.annual + due.plate;
  const share = (part: number) => (base > 0 ? Math.round(due.penalty * (part / base)) : 0);
  const entries: LedgerEntry[] = [];
  if (due.annualDue) {
    entries.push({
      id: `led-pkb-${Date.now()}-${vehicle.uid}`,
      day: currentDay,
      type: 'expense',
      category: 'tax',
      description: `Annual PKB tax: ${name}${late}${creditUsed ? ' (CSR tax credit −25%)' : ''}`,
      amount: due.annual + share(due.annual) - creditOff,
    });
  }
  let plateNumber = vehicle.plateNumber;
  let registeredCityId = vehicle.registeredCityId;
  if (due.plateDue) {
    if (due.replate) {
      plateNumber = retagPlate(vehicle.plateNumber, city.platePrefix);
      registeredCityId = hqCityId ?? undefined;
    }
    entries.push({
      id: `led-plate-${Date.now()}-${vehicle.uid}`,
      day: currentDay,
      type: 'expense',
      category: 'tax',
      description:
        due.replate
          ? `5-year plate renewal with mutasi to ${city.name}: ${name} → ${plateNumber}${late}`
          : `5-year plate renewal: ${name}${late}`,
      amount: due.plate + due.mutasi + share(due.plate),
    });
  }
  return {
    cost: due.total - creditOff,
    creditUsed,
    entries,
    vehicle: {
      ...vehicle,
      ...(due.amnesty && !vehicle.repoHold && !vehicle.repairHold
        ? { status: 'maintenance' as const, maintenanceRemainingHours: SAMSAT_HOLD_HOURS, maintenanceInHouse: undefined, samsatHold: true }
        : {}),
      plateNumber,
      registeredCityId,
      registeredDay: vehicle.registeredDay ?? currentDay,
      lastAnnualTaxDay: due.annualDue ? currentDay : vehicle.lastAnnualTaxDay,
      lastPlateRenewalDay: due.plateDue ? currentDay : vehicle.lastPlateRenewalDay,
      taxOverdueSinceDay: undefined,
      overduePlateRenewal: undefined,
    },
  };
};

/**
 * Cost of moving HQ: a base fee, plus a re-registration (mutasi) fee for every car when
 * the plates are changed straight away. Keeping the old plates costs only the base fee.
 */
export const calculateRelocationCost = (fleetSize: number, immediateMutasi = true): number =>
  HQ_RELOCATION_BASE_FEE_IDR + (immediateMutasi ? fleetSize * VEHICLE_MUTASI_FEE_IDR : 0);

export const MUTASI_FEE_IDR = VEHICLE_MUTASI_FEE_IDR;

/** Whether another vehicle may be bought under the current legal entity */
export const canAddVehicle = (fleetSize: number, entity: LegalEntityType = 'personal'): boolean =>
  fleetSize < LEGAL_ENTITIES[entity].maxFleetSize;

/** The hubs customers book between in this city */
const hubsOf = (cityId: string | null | undefined): RouteHub[] => {
  const id = cityId ?? 'jakarta';
  const list = ALL_HUBS.filter((h) => (h.cityId ?? 'jakarta') === id);
  return list.length >= 2 ? list : ALL_HUBS.filter((h) => (h.cityId ?? 'jakarta') === 'jakarta');
};

/** Booking classes a city is known for: 'economy' means LCGC and city cars, 'sedan' means corporate (premium) demand */
const preferredClasses = (city: CityConfig): BookingClass[] =>
  city.preferredCategories.flatMap((c): BookingClass[] =>
    c === 'economy' ? ['lcgc', 'city'] : c === 'sedan' ? ['premium'] : c === 'commercial' ? ['mpv'] : c === 'sport' ? ['special'] : [c]
  );

const randomBetween = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const pickRandom = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

/** Generates a Jakarta (B) license plate string */
export const generatePlateNumber = (prefix = 'B'): string => {
  const digits = randomBetween(1000, 2999);
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const suffix =
    'P' +
    letters[Math.floor(Math.random() * letters.length)] +
    letters[Math.floor(Math.random() * letters.length)];
  return `${prefix} ${digits} ${suffix}`;
};

/** Same plate number with another city's area code (what a mutasi does) */
export const retagPlate = (plate: string, prefix: string): string => {
  const rest = plate.split(' ').slice(1).join(' ');
  return rest ? `${prefix} ${rest}` : `${prefix} ${randomBetween(1000, 2999)} PAA`;
};

/* ------------------------------------------------------------------ */
/* Banks: a central bank rate, commercial banks on top, and credit lines  */
/* ------------------------------------------------------------------ */

/** Bank Nusantara (the central bank): sets the base rate every commercial bank lends from */
export const CENTRAL_BANK = banksData.centralBank as CentralBankConfig;
export const BANKS = banksData.commercialBanks as BankConfig[];

export const getBank = (id: string | undefined): BankConfig | undefined => BANKS.find((b) => b.id === id);

/** Used cars are riskier collateral, so banks add this to the rate */
export const USED_FINANCING_PREMIUM = 0.03;
/** Working capital is unsecured, so it costs this much more than a vehicle loan from the same bank */
export const WORKING_CAPITAL_PREMIUM = 0.02;
/** Settling a loan early costs this share of what is still owed */
export const EARLY_PAYOFF_FEE_RATE = 0.02;
/** At or below this much cash, with no credit line left, the soft-bankruptcy warning appears */
export const SOFT_BANKRUPTCY_CASH = -20_000_000;
/** The central bank moves its rate by one of these every review */
export const CENTRAL_RATE_STEPS = [-0.005, -0.0025, 0.0025, 0.005] as const;

const roundRate = (r: number): number => Math.round(r * 10_000) / 10_000;

/** A bank's lending rate for vehicle financing (used cars pay a premium) */
export const getBankRate = (bank: BankConfig, centralRate: number, kind: boolean | 'refurbished' = false, discount = 0): number =>
  roundRate(centralRate + bank.rateSpread + (kind === 'refurbished' ? REFURB.aprSurcharge : kind ? USED_FINANCING_PREMIUM : 0) - discount);

/** Rate on a working-capital loan */
export const getWorkingCapitalRate = (bank: BankConfig, centralRate: number, discount = 0): number =>
  roundRate(centralRate + bank.rateSpread + WORKING_CAPITAL_PREMIUM - discount);

export const isBankUnlocked = (bank: BankConfig, reputation: number): boolean => reputation >= bank.minReputation;

/** Day of the next central bank review: it happens as day 91, 181, ... begins */
export const nextRateReviewDay = (currentDay: number): number =>
  (Math.floor((currentDay - 1) / CENTRAL_BANK.adjustmentCycleDays) + 1) * CENTRAL_BANK.adjustmentCycleDays + 1;

/** Moves the base rate one step, kept inside the central bank's limits */
export const stepCentralBankRate = (rate: number, step: number): number =>
  roundRate(Math.min(CENTRAL_BANK.maxBaseRate, Math.max(CENTRAL_BANK.minBaseRate, rate + step)));

interface AmortizingLoan {
  annualInterestRate: number;
  monthlyInstallment: number;
  monthsRemaining: number;
  remainingPrincipal?: number;
}

/** What is still owed on the principal. Loans from before this was tracked: the instalments left, discounted. */
export const getLoanRemainingPrincipal = (loan: AmortizingLoan): number => {
  if (loan.remainingPrincipal !== undefined) return Math.max(0, loan.remainingPrincipal);
  const n = loan.monthsRemaining;
  if (n <= 0) return 0;
  const r = loan.annualInterestRate / 12;
  return r === 0 ? loan.monthlyInstallment * n : Math.round((loan.monthlyInstallment * (1 - Math.pow(1 + r, -n))) / r);
};

/** One instalment: how much of it is interest and how much pays the principal down */
export const applyInstallment = (loan: AmortizingLoan): { interest: number; principalPaid: number; remainingAfter: number } => {
  const remaining = getLoanRemainingPrincipal(loan);
  const interest = Math.round(remaining * (loan.annualInterestRate / 12));
  const lastOne = loan.monthsRemaining <= 1;
  const principalPaid = lastOne ? remaining : Math.min(remaining, Math.max(0, loan.monthlyInstallment - interest));
  return { interest, principalPaid, remainingAfter: Math.max(0, remaining - principalPaid) };
};

export interface PayoffQuote {
  remaining: number;
  fee: number;
  total: number;
}

/** Settling a loan today: what is owed plus the 2% early-settlement fee */
export const getEarlyPayoffQuote = (loan: AmortizingLoan): PayoffQuote => {
  const remaining = getLoanRemainingPrincipal(loan);
  const fee = Math.round(remaining * EARLY_PAYOFF_FEE_RATE);
  return { remaining, fee, total: remaining + fee };
};

/** A new working-capital loan for the bank's full limit */
export const createCashLoan = (
  bank: BankConfig,
  tenorMonths: 12 | 24 | 36,
  centralRate: number,
  currentDay: number,
  id: string,
  discount = 0
): CashLoan => {
  const rate = getWorkingCapitalRate(bank, centralRate, discount);
  const { monthlyInstallment } = calculateMonthlyInstallment(bank.maxCashLoan, 0, tenorMonths, rate);
  return {
    id,
    bankId: bank.id,
    principal: bank.maxCashLoan,
    annualInterestRate: rate,
    tenorMonths,
    monthsRemaining: tenorMonths,
    monthlyInstallment,
    nextDueDay: currentDay + DAYS_PER_MONTH,
    remainingPrincipal: bank.maxCashLoan,
  };
};

/** Unlocked banks that have no working-capital loan from you yet: the credit lines still open */
export const getOpenCreditLines = (reputation: number, cashLoans: CashLoan[]): BankConfig[] =>
  BANKS.filter((b) => isBankUnlocked(b, reputation) && !cashLoans.some((l) => l.bankId === b.id));

/** Deep in the red with no bank left to borrow from: time to ask the player what they want to do */
export const isSoftBankrupt = (cash: number, reputation: number, cashLoans: CashLoan[]): boolean =>
  cash <= SOFT_BANKRUPTCY_CASH && getOpenCreditLines(reputation, cashLoans).length === 0;

/** Annual interest rate for dealership financing (used for both installments and payoff) */
export const LOAN_ANNUAL_INTEREST_RATE = 0.085;

/** Calculates monthly loan installment using standard reducing-balance amortization */
export const calculateMonthlyInstallment = (
  buyPrice: number,
  downPaymentPercent: number,
  tenorMonths: 12 | 24 | 36 | 48 | 60,
  annualInterestRate = LOAN_ANNUAL_INTEREST_RATE
): { downPayment: number; principal: number; monthlyInstallment: number } => {
  const downPayment = Math.round(buyPrice * (downPaymentPercent / 100));
  const principal = buyPrice - downPayment;
  const monthlyRate = annualInterestRate / 12;

  if (principal <= 0) {
    return { downPayment: buyPrice, principal: 0, monthlyInstallment: 0 };
  }

  const factor = Math.pow(1 + monthlyRate, tenorMonths);
  const monthlyInstallment = Math.round((principal * monthlyRate * factor) / (factor - 1));

  return { downPayment, principal, monthlyInstallment };
};

/** How often customers ask for each class when they aren't steered by the player's fleet */
const CATEGORY_DEMAND_WEIGHT: Record<BookingClass, number> = {
  lcgc: 26,
  city: 22,
  mpv: 26,
  suv: 12,
  '4x4': 5,
  premium: 8,
  special: 4,
};

const pickDemandedCategory = (city?: CityConfig): BookingClass => {
  const preferred = city ? preferredClasses(city) : [];
  const weights = Object.entries(CATEGORY_DEMAND_WEIGHT).map(
    ([cat, w]) => [cat as BookingClass, w * (preferred.includes(cat as BookingClass) ? 1.6 : 1)] as const
  );
  const total = weights.reduce((a, [, w]) => a + w, 0);
  let roll = Math.random() * total;
  for (const [cat, weight] of weights) {
    roll -= weight;
    if (roll <= 0) return cat;
  }
  return 'lcgc';
};

/** Generates a new customer booking weighted toward owned fleet categories */
/** In an urban city, runs at least this long can head for the hills (a quarter of them do) */
export const HIGHLAND_MIN_ROUTE_KM = 20;
export const HIGHLAND_URBAN_SHARE = 0.25;
/** In rural/highland cities, this share of bookings is rugged enough to need a 4x4 */
export const RURAL_REQUIRES_4X4_SHARE = 0.4;
/** Share of a rural/highland city's bookings that run on rough roads (the rest are flat town trips) */
export const RURAL_HIGHLAND_SHARE = 0.55;
/** A company with no 4x4 sees a 4x4-only booking this often, and never more than one at a time */
export const TEASER_4X4_CHANCE = 0.15;

/** Customers who need a 4x4 (rough roads, mountains, remote trips) pay this much over the car's usual rate */
export const FOUR_BY_FOUR_BOOKING_PREMIUM = 1.12;

/** Non-premium bookings this long are company business trips */
const CORPORATE_MIN_DAYS = 4;

/** Premium, special and long bookings come from companies; everything else from individuals */
const generateCustomerName = (category: BookingClass, durationDays: number): string =>
  category === 'premium' || category === 'special' || durationDays >= CORPORATE_MIN_DAYS
    ? generateCompanyCustomerName()
    : generateIndividualCustomerName();

export const createRentalRequest = (
  fleet: OwnedVehicle[],
  reputation: number,
  payoutMult = 1,
  cityId: string | null = null,
  viralBias = false,
  pendingRequests: RentalRequest[] = [],
  /** Set to build a Special Charter in this class instead of an ordinary booking */
  charterCategory?: BookingClass,
  charterTheme?: CharterTheme,
  /** An ordinary booking in exactly this class */
  forcedClass?: BookingClass,
  /** An ordinary booking that this model can serve */
  forModel?: VehicleCatalogItem
): RentalRequest => {
  if (forModel) forcedClass = getBookingClass(forModel);
  const city = getCity(cityId);
  const allHubs = hubsOf(cityId);
  // Rural/highland cities mix rough-road trips with ordinary town runs; the town runs avoid the mountain hubs
  // Charters are town and intercity work: never on rough roads
  const ruralHighlandWanted = charterCategory || forcedClass ? false : city?.terrainType === 'rural_highland' ? Math.random() < RURAL_HIGHLAND_SHARE : null;
  const flatHubs = allHubs.filter((h) => !h.steep);
  const hubs = ruralHighlandWanted === false && flatHubs.length >= 2 ? flatHubs : allHubs;
  const catalog = NEW_CAR_CATALOG;
  const ownedCategories = fleet
    .map((v) => getCatalogItem(v.catalogId))
    .filter((c): c is VehicleCatalogItem => Boolean(c))
    .map(getBookingClass);

  const origin = pickRandom(hubs);
  let destination = pickRandom(hubs);
  while (destination.name === origin.name) {
    destination = pickRandom(hubs);
  }
  const route = getRouteInfo(origin.coords, destination.coords);

  // Rough roads: every booking in a rural/highland city, anything touching a mountain hub (Puncak Pass...),
  // and about a quarter of the longer runs from urban cities.
  const touchesSteepHub = Boolean(origin.steep || destination.steep);
  const isHighlandRoute =
    ruralHighlandWanted !== null
      ? ruralHighlandWanted
      : touchesSteepHub || (route.distanceKm >= HIGHLAND_MIN_ROUTE_KM && Math.random() < HIGHLAND_URBAN_SHARE);
  // Steep and rugged routes cannot be done in anything but a 4x4...
  const wants4x4 =
    isHighlandRoute && (touchesSteepHub || (city?.terrainType === 'rural_highland' && Math.random() < RURAL_REQUIRES_4X4_SHARE));
  // ...but a company with no 4x4 only sees the occasional teaser (one at a time), so nobody is locked out early
  const owns4x4 = fleet.some((v) => is4x4(getCatalogItem(v.catalogId)));
  const pending4x4 = pendingRequests.filter((r) => r.requires4x4).length;
  const requires4x4 = !forcedClass && wants4x4 && (owns4x4 || (pending4x4 === 0 && Math.random() < TEASER_4X4_CHANCE));

  let chosenCategory: BookingClass;
  if (charterCategory || forcedClass) {
    chosenCategory = (charterCategory ?? forcedClass)!;
  } else if (requires4x4) {
    chosenCategory = '4x4';
  } else if (isHighlandRoute) {
    // Never a city car or LCGC on rough roads: family people carriers and SUVs
    const allowed: BookingClass[] = ['mpv', 'suv'];
    const owned = ownedCategories.filter((c) => allowed.includes(c));
    chosenCategory = owned.length > 0 && Math.random() < 0.7 ? pickRandom(owned) : pickRandom(allowed);
  } else {
    // During the Viral CSR halo, newcomers lean towards family, SUV and premium bookings
    const useOwnedBias = ownedCategories.length > 0 && Math.random() < 0.7;
    chosenCategory =
      viralBias && Math.random() < VIRAL_CATEGORY_BIAS
        ? pickRandom<BookingClass>(['suv', 'premium', 'mpv'])
        : useOwnedBias
          ? pickRandom(ownedCategories)
          : pickDemandedCategory(city);
  }

  const charterMin = charterCategory ? getCharterMinListPrice(charterCategory, charterTheme?.iceOnly) : 0;
  const matchingModels = catalog.filter((c) =>
    charterCategory ? isCharterModel(c, charterCategory, charterTheme) : getBookingClass(c) === chosenCategory
  );
  const referenceCar = forModel ?? pickRandom(matchingModels.length > 0 ? matchingModels : catalog);

  const durationDays = randomBetween(1, 5);
  // Estimated: drive there and back on real roads + local driving while on hire
  const estLocalKmPerDay = randomBetween(30, 90);
  const distanceKm = Math.round(route.distanceKm * 2 + durationDays * estLocalKmPerDay);

  // Higher reputation yields up to +15% better customer offers
  const repMultiplier = 0.95 + (reputation / 100) * 0.2;
  // A booking that needs a 4x4 pays true 4x4 rates with the +15% terrain bonus already in it
  const tierMult = requires4x4 ? TERRAIN_PAYOUT_MULT : chosenCategory === '4x4' ? FOUR_BY_FOUR_BOOKING_PREMIUM : 1;
  const offeredPayout =
    Math.round((referenceCar.baseDailyRate * durationDays * repMultiplier * payoutMult * tierMult) / 5000) * 5000 *
    (charterCategory ? (charterTheme?.iceOnly ? PETROLHEAD_PAYOUT_MULT : CHARTER_PAYOUT_MULT) : 1);

  return {
    id: `req-${Date.now()}-${randomBetween(100, 999)}`,
    customerName: charterCategory ? generateCompanyCustomerName() : generateCustomerName(chosenCategory, durationDays),
    requiredCategory: chosenCategory,
    // Any qualifying unit of the class seats enough for a charter
    minSeats: charterCategory ? Math.min(...matchingModels.map((c) => c.seats)) : referenceCar.seats,
    preferredTransmission: !charterCategory && Math.random() < 0.35 ? referenceCar.transmission : undefined,
    durationDays,
    distanceKm,
    offeredPayout,
    expiresInHours: charterCategory ? randomBetween(12, 24) : randomBetween(6, 18),
    // Enthusiasts are happy with a well-kept used car; other charter clients want one bought new
    ...(charterCategory ? { isSpecialCharter: true, requiresNewUnit: !charterTheme?.iceOnly, minListPrice: charterMin } : {}),
    ...(charterTheme ? { charterTheme: charterTheme.title } : {}),
    ...(charterTheme?.rule ? { powertrainRule: charterTheme.rule } : {}),
    ...(charterTheme?.iceOnly ? { requiresIceOnly: true } : {}),
    ...(charterTheme?.manual ? { requiresManual: true } : {}),
    originCoords: origin.coords,
    destinationCoords: destination.coords,
    destinationLabel: `${origin.name} → ${destination.name}`,
    ...(isHighlandRoute ? { isHighlandRoute: true } : {}),
    ...(requires4x4 ? { requires4x4: true } : {}),
  };
};

/** A Special Charter, leaning towards classes the player already owns a suitable car in */
export const createSpecialCharterRequest = (
  fleet: OwnedVehicle[],
  reputation: number,
  payoutMult = 1,
  cityId: string | null = null,
  now = 0,
  force?: CharterFlavour
): RentalRequest => {
  const theme = pickCharterTheme(now, force);
  // Only classes that actually have a model meeting the theme
  const possible = (theme?.categories ?? (theme?.iceOnly ? PETROLHEAD_CATEGORIES : CHARTER_CATEGORIES)).filter((category) =>
    NEW_CAR_CATALOG.some((c) => isCharterModel(c, category, theme))
  );
  const owned = possible.filter((category) =>
    fleet.some((v) => {
      const spec = getCatalogItem(v.catalogId);
      return (theme?.iceOnly || !v.isUsed) && spec !== undefined && isCharterModel(spec, category, theme);
    })
  );
  const category = owned.length > 0 && Math.random() < 0.7 ? pickRandom(owned) : pickRandom(possible);
  return createRentalRequest(fleet, reputation, payoutMult, cityId, false, [], category, theme);
};

export interface PaintColor {
  id: string;
  name: string;
  hex: string;
}

const PAINT_COLORS = colorsData as PaintColor[];
export const DEFAULT_COMPANY_COLOR = PAINT_COLORS[0].id;

export const getPaintColors = (): PaintColor[] => PAINT_COLORS;

export const getPaintColor = (id: string | undefined): PaintColor =>
  PAINT_COLORS.find((c) => c.id === id) ?? PAINT_COLORS[0];

export const randomPaintColorId = (): string => pickRandom(PAINT_COLORS).id;

/** Colour a unit currently wears; units from before liveries existed count as company colour */
export const getVehiclePaintId = (vehicle: { paintColor?: string }, companyColor: string): string =>
  vehicle.paintColor ?? companyColor;

/** Listing colour; listings saved before liveries existed get a stable colour derived from their id */
export const getListingPaintId = (listing: { id: string; paintColor?: string }): string => {
  if (listing.paintColor) return listing.paintColor;
  let h = 0;
  for (const ch of listing.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PAINT_COLORS[h % PAINT_COLORS.length].id;
};

/** Respray price: about 3% of the new price (min. Rp 2.500.000), rounded to Rp 100.000 */
export const calculateRepaintCost = (spec: VehicleCatalogItem): number =>
  Math.max(2_500_000, Math.round((spec.buyPrice * 0.03) / 100_000) * 100_000);

/** Hours in the paint booth, including the STNK colour update */
export const RESPRAY_HOURS = 24;
/** What a CV or PT earns on a booking served by a car outside its livery */
export const OFF_COLOR_PAYOUT_MULT = 0.95;

/** The corporate branding a booking is judged against */
export interface Livery {
  companyColor: string;
  entity: LegalEntityType;
  /** Today's streets: the HQ city is under water */
  flooded?: boolean;
}

export const getLivery = (state: { companyColor: string; legalEntity?: LegalEntityType; marketEvents?: MarketEvent[]; hqCityId?: string | null }): Livery => ({
  companyColor: state.companyColor,
  entity: state.legalEntity ?? 'personal',
  flooded: isFloodActive(state.marketEvents, state.hqCityId),
});

export const isOffColor = (vehicle: { paintColor?: string }, companyColor: string): boolean =>
  getVehiclePaintId(vehicle, companyColor) !== companyColor;

/** Payout multiplier for the car's colour: only companies (CV and PT) are held to their brand */
export const getOffColorPayoutMult = (vehicle: { paintColor?: string }, livery: Livery): number =>
  livery.entity !== 'personal' && isOffColor(vehicle, livery.companyColor) ? OFF_COLOR_PAYOUT_MULT : 1;

export const applyOffColorCut = (payout: number, vehicle: { paintColor?: string }, livery: Livery): number => {
  const mult = getOffColorPayoutMult(vehicle, livery);
  return mult < 1 ? Math.round((payout * mult) / 5000) * 5000 : payout;
};

/** Pickup / drop-off locations customers can book between */
export const getRouteHubs = (cityId?: string | null): Array<{ name: string; coords: [number, number] }> => hubsOf(cityId);

export interface CustomRequestSpec {
  customerName?: string;
  category: BookingClass;
  minSeats: number;
  preferredTransmission?: TransmissionType;
  durationDays: number;
  /** Total payout in IDR */
  payout: number;
  originName: string;
  destinationName: string;
  expiresInHours?: number;
}

/** Builds a booking from explicit values (used by the superuser cheat tools) */
export const createCustomRentalRequest = (spec: CustomRequestSpec): RentalRequest => {
  const origin = ALL_HUBS.find((h) => h.name === spec.originName) ?? ALL_HUBS[0];
  const destination =
    ALL_HUBS.find((h) => h.name === spec.destinationName && h.name !== origin.name) ??
    ALL_HUBS.find((h) => (h.cityId ?? 'jakarta') === (origin.cityId ?? 'jakarta') && h.name !== origin.name) ??
    origin;
  const route = getRouteInfo(origin.coords, destination.coords);
  const durationDays = Math.max(1, Math.round(spec.durationDays));
  const distanceKm = Math.round(route.distanceKm * 2 + durationDays * 60);
  return {
    id: `req-${Date.now()}-${randomBetween(100, 999)}`,
    customerName: spec.customerName?.trim() || generateCustomerName(spec.category, durationDays),
    requiredCategory: spec.category,
    minSeats: Math.max(1, Math.round(spec.minSeats)),
    preferredTransmission: spec.preferredTransmission,
    durationDays,
    distanceKm,
    offeredPayout: Math.max(0, Math.round(spec.payout)),
    expiresInHours: Math.max(1, spec.expiresInHours ?? 24),
    originCoords: origin.coords,
    destinationCoords: destination.coords,
    destinationLabel: `${origin.name} → ${destination.name}`,
  };
};

/** Estimates fuel refill cost in IDR to bring a vehicle back to 100% */
export const calculateRefuelCost = (
  vehicle: OwnedVehicle,
  spec: VehicleCatalogItem | undefined = getCatalogItem(vehicle.catalogId),
  prices: Record<FuelType, number> = FUEL_PRICE_IDR
): number => calculateRefuelQuote(vehicle, spec, prices)?.cost ?? 0;

export interface RefuelQuote {
  /** Litres (or kWh) needed to fill to 100% */
  amount: number;
  unit: 'L' | 'kWh';
  pricePerUnit: number;
  cost: number;
  fuelType: FuelType;
  productName: string;
  tankCapacity: number;
  /** Current price relative to the base price (1.12 = 12% above normal) */
  priceVsBase: number;
  /** Subsidised Pertalite instead of the car's normal fuel */
  subsidized: boolean;
}

/** Breakdown of a fill-up to 100%: how much, at what price per L/kWh, and the total */
export const calculateRefuelQuote = (
  vehicle: OwnedVehicle,
  spec: VehicleCatalogItem | undefined = getCatalogItem(vehicle.catalogId),
  prices: Record<FuelType, number> = FUEL_PRICE_IDR,
  subsidized = false
): RefuelQuote | undefined => {
  if (!spec) return undefined;
  const policy = getFuelPolicy(vehicle, spec);
  // A car held to RON 92+ is never filled with subsidised petrol
  const useSubsidized = subsidized && canUseSubsidizedFuel(spec) && policy !== 'ron92';
  const premiumMult = policy === 'ron92' ? RON92_PRICE_MULT : 1;
  const tankCapacity = getTankCapacity(spec);
  const missingFraction = Math.max(0, 100 - vehicle.fuelLevel) / 100;
  const amount = Math.round(missingFraction * tankCapacity * 10) / 10;
  const profile = getSubsidizedProfile(spec);
  const pricePerUnit = useSubsidized && profile ? profile.price : Math.round((prices[spec.fuelType] * premiumMult) / 50) * 50;
  return {
    subsidized: useSubsidized,
    // How far the market is from normal; the RON 92+ premium is a choice, not a price swing
    priceVsBase: useSubsidized ? 1 : prices[spec.fuelType] / FUEL_PRICE_IDR[spec.fuelType],
    amount,
    unit: getEnergyUnit(spec),
    pricePerUnit,
    // A garage fast charger runs on the house
    cost: vehicle.parking?.freeCharging && spec.fuelType === 'Electric' ? 0 : Math.round(amount * pricePerUnit),
    fuelType: spec.fuelType,
    productName: useSubsidized && profile ? profile.name : `${FUEL_PRODUCT_NAME[spec.fuelType]}${policy === 'ron92' ? ' · RON 92+' : ''}`,
    tankCapacity,
  };
};

/* ------------------------------------------------------------------ */
/* Operational risks and fleet protection                              */
/* ------------------------------------------------------------------ */

const rollRange = ([min, max]: [number, number]): number => min + Math.random() * (max - min);
const rollIdr = (range: [number, number]): number => Math.round(rollRange(range) / 100_000) * 100_000;

/** Petrol engines (including hybrids) have an octane choice; diesel and electric cars don't */
export const hasFuelPolicy = (spec: VehicleCatalogItem | undefined): boolean =>
  Boolean(spec && spec.fuelType !== 'Electric' && spec.fuelType !== 'Diesel');

export const isHighCompression = (spec: VehicleCatalogItem): boolean =>
  spec.category === 'suv' || is4x4(spec) || getTier(spec) !== 'standard' || getBookingClass(spec) === 'suv' || spec.buyPrice >= HIGH_COMPRESSION_MIN_PRICE_IDR;

export const getFuelPolicy = (vehicle: OwnedVehicle, spec: VehicleCatalogItem | undefined = getCatalogItem(vehicle.catalogId)): FuelGradePolicy | null => {
  if (!spec || !hasFuelPolicy(spec)) return null;
  if (vehicle.fuelGrade === 'ron90' || vehicle.fuelGrade === 'ron92') return vehicle.fuelGrade;
  // A car already carrying subsidised petrol (RON 90) stays on it
  if (getSubsidizedShare(vehicle) > 0 || getBookingClass(spec) === 'lcgc' || getBookingClass(spec) === 'city') return 'ron90';
  return isHighCompression(spec) ? 'ron92' : 'ron90';
};

/** Refuelling clears the old "subsidised tank" marker but keeps the player's octane choice */
export const keepFuelPolicy = (grade: OwnedVehicle['fuelGrade']): FuelGradePolicy | undefined =>
  grade === 'ron90' || grade === 'ron92' ? grade : undefined;

/** A premium engine on RON 90 knocks: more wear and fouled injectors */
export const isKnocking = (vehicle: OwnedVehicle, spec: VehicleCatalogItem | undefined = getCatalogItem(vehicle.catalogId)): boolean =>
  Boolean(spec && getFuelPolicy(vehicle, spec) === 'ron90' && isHighCompression(spec));

export const getInsurance = (vehicle: OwnedVehicle): 'tlo' | 'all_risk' => (vehicle.insuranceType === 'all_risk' ? 'all_risk' : 'tlo');

export const getAllRiskPremium = (spec: VehicleCatalogItem): number => Math.round((spec.buyPrice * ALL_RISK_PREMIUM_RATE) / 1000) * 1000;

/** What the player pays for a collision body repair */
export const getBodyRepairShare = (bill: number, vehicle: OwnedVehicle): number =>
  getInsurance(vehicle) === 'all_risk' ? Math.min(bill, ALL_RISK_DEDUCTIBLE_IDR) : bill;

export const getFloodRepairShare = (bill: number, vehicle: OwnedVehicle): number =>
  getInsurance(vehicle) === 'all_risk' ? Math.round(bill * (1 - ALL_RISK_FLOOD_COVER)) : bill;

export const isFloodProneCity = (cityId: string | null | undefined): boolean => Boolean(cityId && FLOOD_CITY_IDS.includes(cityId));

/** Events that touch this company: a flood only matters in the flood-prone city it hit */
export const getLocalEvents = (events: MarketEvent[] = [], hqCityId: string | null | undefined): MarketEvent[] => {
  const local = events.filter((e) => e.kind !== 'flooding' || (isFloodProneCity(hqCityId) && (e.cityId ?? hqCityId) === hqCityId));
  return local.length === events.length ? events : local;
};

export const isFloodActive = (events: MarketEvent[] = [], hqCityId: string | null | undefined): boolean =>
  getLocalEvents(events, hqCityId).some((e) => e.kind === 'flooding');

/** High ground clearance: unbothered by floods, and in demand during them */
export const isFloodImmune = (spec: VehicleCatalogItem | undefined): boolean =>
  Boolean(spec && (spec.category === 'suv' || is4x4(spec) || getBookingClass(spec) === 'suv'));

/** Low cars with a combustion engine that can suck in water */
export const isFloodVulnerable = (spec: VehicleCatalogItem | undefined): boolean =>
  Boolean(spec && (getBookingClass(spec) === 'lcgc' || getBookingClass(spec) === 'city') && spec.fuelType !== 'Electric');

export const getFloodPayoutMult = (spec: VehicleCatalogItem | undefined, flooded: boolean | undefined): number =>
  flooded && isFloodImmune(spec) ? FLOOD_PAYOUT_MULT : 1;

/** Mercy floor: a company short of cash is spared crashes, water-hammer and pawned cars while it recovers */
export const isUnderMercyFloor = (cash: number): boolean => cash < MERCY_CASH_FLOOR_IDR;

export const applyFloodBonus = (payout: number, spec: VehicleCatalogItem | undefined, flooded: boolean | undefined): number => {
  const mult = getFloodPayoutMult(spec, flooded);
  return mult === 1 ? payout : Math.round((payout * mult) / 1000) * 1000;
};

/** Chance per km of a collision on this trip */
export const getCollisionChancePerKm = (startCondition: number, rushHour: boolean, highland: boolean): number =>
  COLLISION_CHANCE_PER_KM *
  (rushHour ? COLLISION_RUSH_HOUR_MULT : 1) *
  (highland ? COLLISION_HIGHLAND_MULT : 1) *
  (startCondition < COLLISION_WORN_BELOW ? COLLISION_WORN_MULT : 1);

export const getScamChance = (spec: VehicleCatalogItem, rental: ActiveRental): number =>
  rental.totalHours < SCAM_MIN_HOURS || rental.isCharityMission || rental.vip || rental.isSpecialCharter
    ? 0
    : SCAM_BASE_CHANCE * (SCAM_CATEGORY_MULT[getBookingClass(spec)] ?? 1);

/** How a pawned car will come back, decided when it goes missing */
export const rollRepo = (tracked: boolean, hasLawyer: boolean): { hours: number; hold: NonNullable<OwnedVehicle['repoHold']> } =>
  tracked
    ? { hours: hasLawyer ? GPS_LAWYER_RECOVERY_HOURS : GPS_RECOVERY_HOURS, hold: { totalLoss: false, wear: GPS_WEAR, tracked } }
    : { hours: Math.round(rollRange(SCAM_RECOVERY_HOURS)), hold: { totalLoss: Math.random() < SCAM_UNRECOVERED_CHANCE, wear: SCAM_WEAR, tracked } };

export interface IncidentHit {
  rental: ActiveRental;
  /** What the player pays right away */
  cost: number;
  ledger: string;
  notice: string;
}

/** A collision during a trip: damage now, the workshop after the car is back */
export const applyCollision = (vehicle: OwnedVehicle, spec: VehicleCatalogItem, rental: ActiveRental, condition: number): IncidentHit & { condition: number } => {
  const cost = getBodyRepairShare(Math.round((spec.buyPrice * rollRange(COLLISION_REPAIR_SHARE)) / 100_000) * 100_000, vehicle);
  const lost = Math.max(0, Math.min(condition - 5, Math.round(rollRange(COLLISION_CONDITION_LOSS))));
  return {
    condition: Number((condition - lost).toFixed(2)),
    cost,
    ledger: `Collision body repair${getInsurance(vehicle) === 'all_risk' ? ' (All Risk own-risk deductible)' : ''}: ${spec.brand} ${spec.model} (${vehicle.plateNumber})`,
    notice: `Fender bender: −${lost}% condition. Body repair cost you Rp ${cost.toLocaleString('id-ID')}; the car goes to the workshop after the trip.`,
    rental: { ...rental, repairDue: { ...rental.repairDue, bodyHours: Math.round(rollRange(COLLISION_REPAIR_HOURS)), restore: lost } },
  };
};

/** Crashes end the trip for ordinary bookings; VIP jobs and relief missions have their own rules */
export const canEndTripOnCrash = (rental: ActiveRental): boolean => !rental.vip && !rental.isCharityMission && !rental.charterBreached;

/** Third-party tow fee for a crash, by the length of the trip */
export const getTowFee = (rental: Pick<ActiveRental, 'routeKm' | 'totalDistanceKm'>): number =>
  (rental.routeKm ?? rental.totalDistanceKm) >= INTERCITY_ROUTE_KM ? TOW_FEE_INTERCITY_IDR : TOW_FEE_CITY_IDR;

/** What the lawyer wins back from the renter: a share of the crash bill, rising with the retainer level */
export const getCrashRecoveryShare = (lawyerLevel: number): number =>
  Math.min(LAWYER_RETAINER_MAX_LEVEL, Math.max(0, Math.round(lawyerLevel))) * CRASH_RECOVERY_SHARE_PER_LEVEL;
export const getCrashRecovery = (outOfPocket: number, lawyerLevel: number): number =>
  Math.round((outOfPocket * getCrashRecoveryShare(lawyerLevel)) / 1000) * 1000;

/** Flood water in the engine */
export const applyWaterHammer = (vehicle: OwnedVehicle, spec: VehicleCatalogItem, rental: ActiveRental): IncidentHit => {
  const cost = getFloodRepairShare(rollIdr(WATER_HAMMER_COST_IDR), vehicle);
  return {
    cost,
    ledger: `Water-hammer engine repair${getInsurance(vehicle) === 'all_risk' ? ' (All Risk covered 70%)' : ''}: ${spec.brand} ${spec.model} (${vehicle.plateNumber})`,
    notice: `Water-hammer in the flood. Engine repair cost you Rp ${cost.toLocaleString('id-ID')}; the car stays ${WATER_HAMMER_HOURS}h in the workshop after the trip.`,
    rental: { ...rental, floodRisk: undefined, repairDue: { ...rental.repairDue, floodHours: WATER_HAMMER_HOURS } },
  };
};

/** The renter pawns the car: it is gone until recovered */
export const pawnVehicle = (vehicle: OwnedVehicle, spec: VehicleCatalogItem, renter: string, upgrades: Partial<UpgradesState>): { vehicle: OwnedVehicle; notice: string } => {
  const tracked = upgrades.gpsTracker === true;
  const repo = rollRepo(tracked, (upgrades.lawyerLevel ?? 0) > 0);
  return {
    vehicle: { ...vehicle, status: 'maintenance', maintenanceRemainingHours: repo.hours, maintenanceInHouse: undefined, repoHold: repo.hold, activeRental: undefined },
    notice: `Rental scam: ${renter} pawned ${spec.brand} ${spec.model} (${vehicle.plateNumber}). No rent was paid. ${tracked ? `The GPS tracker found it: police recovery in ${repo.hours}h.` : `Recovery will take about ${Math.round(repo.hours / 24)} days.`}`,
  };
};

export const getTotalLossPayout = (spec: VehicleCatalogItem): number => Math.round(spec.buyPrice * SCAM_TOTAL_LOSS_PAYOUT_SHARE);

/* ------------------------------------------------------------------ */
/* In-house mechanic                                                   */
/* ------------------------------------------------------------------ */

export interface MechanicTier {
  level: 0 | 1 | 2 | 3;
  name: string;
  setupCost: number;
  /** Paid every 30 in-game days */
  monthlySalary: number;
  bays: number;
  /** Service cost multiplier */
  costMult: number;
}

export const MECHANIC_TIERS: Record<0 | 1 | 2 | 3, MechanicTier> = {
  0: { level: 0, name: 'External workshop', setupCost: 0, monthlySalary: 0, bays: 0, costMult: 1 },
  1: { level: 1, name: 'In-house apprentice', setupCost: 30_000_000, monthlySalary: 4_500_000, bays: 1, costMult: 0.85 },
  2: { level: 2, name: 'Master mechanic', setupCost: 85_000_000, monthlySalary: 9_000_000, bays: 2, costMult: 0.75 },
  // Everything the master mechanic does, plus engine and HV rebuild tooling that discounts overhauls
  [MECHANIC_MAX_LEVEL]: { level: 3, name: 'Master workshop', setupCost: 165_000_000, monthlySalary: 12_000_000, bays: 2, costMult: 0.75 },
};

/** Cars at or below this condition are serviced automatically by an in-house mechanic */
export const MECHANIC_AUTO_SERVICE_BELOW = 50;
/** The master mechanic's threshold can be set by the player within this range (percent) */
export const MECHANIC_THRESHOLD_RANGE = { min: 20, max: 90, step: 5 };

/** Condition at or below which idle cars go into an in-house bay by themselves */
export const getMechanicThreshold = (u: Pick<UpgradesState, 'inHouseMechanicLevel' | 'mechanicThreshold'>): number =>
  u.inHouseMechanicLevel >= 2
    ? Math.min(MECHANIC_THRESHOLD_RANGE.max, Math.max(MECHANIC_THRESHOLD_RANGE.min, u.mechanicThreshold ?? MECHANIC_AUTO_SERVICE_BELOW))
    : MECHANIC_AUTO_SERVICE_BELOW;

/** Extra wear from mileage, in percent: the +10/25/45/70% a car carries on top of normal wear (age wear is not counted, a half overhaul cannot remove it) */
export const getExtraWearPct = (vehicle: Pick<OwnedVehicle, 'odometerKm' | 'lastOverhaulKm'>): number =>
  Math.round((getMileageWearMultiplier(getWearKm(vehicle)) - 1) * 100);

/** The extra wear at which a mechanic sends an idle car for a half overhaul, or null when there is none to do it */
export const getAutoHalfOverhaulThreshold = (u: Pick<UpgradesState, 'inHouseMechanicLevel' | 'autoHalfOverhaulEnabled' | 'autoHalfOverhaulThresholdPct'>): number | null => {
  if (u.inHouseMechanicLevel < 2 || u.autoHalfOverhaulEnabled === false) return null;
  if (u.inHouseMechanicLevel < MECHANIC_MAX_LEVEL) return AUTO_HALF_OVERHAUL_RANGE.fixed;
  const pct = Number.isFinite(u.autoHalfOverhaulThresholdPct) ? (u.autoHalfOverhaulThresholdPct as number) : AUTO_HALF_OVERHAUL_RANGE.fixed;
  return Math.min(AUTO_HALF_OVERHAUL_RANGE.max, Math.max(AUTO_HALF_OVERHAUL_RANGE.min, pct));
};

/** How long an outside workshop takes: 1 hour per 15 points of wear, at least 3 hours */
export const externalRepairHours = (condition: number): number => Math.max(3, Math.ceil((100 - condition) / 15));

/** In-house turnaround: apprentice halves the time (min 2 h), master mechanic always takes 1 h */
export const inHouseRepairHours = (condition: number, level: 1 | 2 | 3): number =>
  level >= 2 ? 1 : Math.max(2, Math.ceil(externalRepairHours(condition) / 2));

/** A car with an engine harmed by poor fuel can never be better than this until it gets an engine overhaul */
export const ENGINE_DAMAGE_MAX_CONDITION = 50;
/** An engine overhaul (Turun Mesin) takes this many extra hours on top of a normal service */
export const ENGINE_OVERHAUL_EXTRA_HOURS = 6;

/** Condition with the engine-damage cap applied */
export const effectiveCondition = (v: Pick<OwnedVehicle, 'condition' | 'fuelDamage'>): number =>
  v.fuelDamage ? Math.min(v.condition, ENGINE_DAMAGE_MAX_CONDITION) : v.condition;

export interface ServiceQuote {
  /** True when this is an engine overhaul (Turun Mesin) for a fuel-damaged engine */
  overhaul: boolean;
  /** True when a free in-house bay will do the job */
  inHouse: boolean;
  hours: number;
  cost: number;
  externalHours: number;
  externalCost: number;
  level: 0 | 1 | 2 | 3;
  baysUsed: number;
  baysMax: number;
}

/** What servicing this car would cost and how long it takes, given the mechanic and free bays */
export const getServiceQuote = (
  vehicle: OwnedVehicle,
  spec: VehicleCatalogItem | undefined,
  upgrades: Pick<UpgradesState, 'inHouseMechanicLevel'> | undefined,
  fleet: OwnedVehicle[],
  /** City and legal-entity effect on prices (see getServiceCostMultiplier) */
  costMult = 1
): ServiceQuote => {
  const level = (upgrades?.inHouseMechanicLevel ?? 0) as 0 | 1 | 2 | 3;
  const tier = MECHANIC_TIERS[level];
  // Engine harmed by poor fuel: parts and labour cost more
  const damageMult = vehicle.fuelDamage ? (getSubsidizedProfile(spec)?.damageServiceMult ?? PERTALITE_PROFILE.damageServiceMult) : 1;
  // The overhaul is priced from the capped condition (at least 50% worn) and takes longer
  const priced = { ...vehicle, condition: effectiveCondition(vehicle) };
  const overhaul = Boolean(vehicle.fuelDamage);
  const extraHours = overhaul ? ENGINE_OVERHAUL_EXTRA_HOURS : 0;
  const garageMult = vehicle.parking?.serviceCostMult ?? 1;
  const externalCost = Math.round(calculateRepairCost(priced, spec) * costMult * damageMult * garageMult);
  const externalHours = externalRepairHours(priced.condition) + extraHours;
  const baysUsed = fleet.filter((v) => v.status === 'maintenance' && v.maintenanceInHouse).length;
  const inHouse = level > 0 && baysUsed < tier.bays;
  return {
    overhaul,
    inHouse,
    hours: inHouse ? (inHouseRepairHours(priced.condition, level as 1 | 2 | 3) + extraHours) * (vehicle.parking?.workshopMult ?? 1) : externalHours,
    cost: inHouse ? Math.round(calculateRepairCost(priced, spec) * costMult * damageMult * tier.costMult * garageMult) : externalCost,
    externalHours,
    externalCost,
    level,
    baysUsed,
    baysMax: tier.bays,
  };
};

/* ------------------------------------------------------------------ */
/* Bulk actions for big fleets                                         */
/* ------------------------------------------------------------------ */

export interface BulkRefuelPlan {
  items: Array<{ vehicle: OwnedVehicle; quote: RefuelQuote }>;
  total: number;
  litres: number;
  kwh: number;
  /** Idle cars that need fuel but could not be afforded */
  skipped: number;
}

/** Fill every idle car that isn't already full, emptiest first, as far as the cash goes */
export const planBulkRefuel = (
  fleet: OwnedVehicle[],
  prices: Record<FuelType, number>,
  cash: number,
  /** Use subsidised fuel where a car may: petrol cars (Pertalite) and diesel cars (Biosolar) are chosen separately */
  preferSubsidized: { petrol: boolean; diesel: boolean } = { petrol: false, diesel: false }
): BulkRefuelPlan => {
  const plan: BulkRefuelPlan = { items: [], total: 0, litres: 0, kwh: 0, skipped: 0 };
  const needy = fleet.filter((v) => v.status === 'idle' && v.fuelLevel < 99).sort((a, b) => a.fuelLevel - b.fuelLevel);
  for (const vehicle of needy) {
    const vSpec = getCatalogItem(vehicle.catalogId);
    const quote = calculateRefuelQuote(
      vehicle,
      vSpec,
      prices,
      vSpec?.fuelType === 'Diesel' ? preferSubsidized.diesel : preferSubsidized.petrol
    );
    if (!quote || quote.cost <= 0) continue;
    if (cash - plan.total < quote.cost) {
      plan.skipped++;
      continue;
    }
    plan.items.push({ vehicle, quote });
    plan.total += quote.cost;
    if (quote.unit === 'kWh') plan.kwh += quote.amount;
    else plan.litres += quote.amount;
  }
  return plan;
};

export interface BulkServicePlan {
  items: Array<{ vehicle: OwnedVehicle; quote: ServiceQuote }>;
  total: number;
  inHouse: number;
  external: number;
  skipped: number;
}

/**
 * Service every idle car below the given condition, worst first. Free in-house bays are used up
 * first (so the worst cars get them); the rest go to the external workshop.
 */
export const planBulkService = (
  fleet: OwnedVehicle[],
  belowPercent: number,
  upgrades: Pick<UpgradesState, 'inHouseMechanicLevel'> | undefined,
  costMult: number,
  cash: number
): BulkServicePlan => {
  const plan: BulkServicePlan = { items: [], total: 0, inHouse: 0, external: 0, skipped: 0 };
  const worn = fleet
    .filter((v) => v.status === 'idle' && v.condition < belowPercent && v.condition < 98)
    .sort((a, b) => a.condition - b.condition);
  let working = fleet;
  for (const vehicle of worn) {
    const quote = getServiceQuote(vehicle, getCatalogItem(vehicle.catalogId), upgrades, working, costMult);
    if (cash - plan.total < quote.cost) {
      plan.skipped++;
      continue;
    }
    plan.items.push({ vehicle, quote });
    plan.total += quote.cost;
    if (quote.inHouse) plan.inHouse++;
    else plan.external++;
    // The car now occupies a bay (or the workshop), which changes the next car's quote
    working = working.map((v) =>
      v.uid === vehicle.uid ? { ...v, status: 'maintenance' as const, maintenanceInHouse: quote.inHouse || undefined } : v
    );
  }
  return plan;
};

/* Whole-fleet actions. Each plan says what is eligible and what the cash covers, in the order it is done. */

/** "Service & Refuel All" picks up idle cars below this fuel level or condition */
export const BULK_CARE_BELOW = 90;

export interface BulkPlan<T> {
  /** Every car the action applies to */
  eligible: number;
  /** Price of doing all of them */
  fullCost: number;
  /** The ones the cash covers, in order */
  items: T[];
  total: number;
}

/** Takes cars in order and stops at the first one the remaining cash cannot pay for */
const withinBudget = <T extends { cost: number }>(all: T[], cash: number): BulkPlan<T> => {
  const plan: BulkPlan<T> = { eligible: all.length, fullCost: all.reduce((sum, i) => sum + i.cost, 0), items: [], total: 0 };
  for (const item of all) {
    if (item.cost > 0 && plan.total + item.cost > cash) break;
    plan.items.push(item);
    plan.total += item.cost;
  }
  return plan;
};

export interface BulkCareItem {
  vehicle: OwnedVehicle;
  refuel?: RefuelQuote;
  service?: ServiceQuote;
  cost: number;
}

const needsRefuel = (v: OwnedVehicle) => v.status === 'idle' && v.fuelLevel < BULK_CARE_BELOW;
const needsService = (v: OwnedVehicle) => v.status === 'idle' && v.condition < BULK_CARE_BELOW;
export const needsBulkCare = (v: OwnedVehicle): boolean => needsRefuel(v) || needsService(v);

/** Refuel (normal fuel) and service every idle car that needs it, worst condition first */
export const planBulkCare = (
  fleet: OwnedVehicle[],
  prices: Record<FuelType, number>,
  upgrades: Pick<UpgradesState, 'inHouseMechanicLevel'> | undefined,
  costMult: number,
  cash: number
): BulkPlan<BulkCareItem> => {
  let working = fleet;
  const all: BulkCareItem[] = [];
  for (const vehicle of fleet.filter(needsBulkCare).sort((a, b) => a.condition - b.condition || a.fuelLevel - b.fuelLevel)) {
    const spec = getCatalogItem(vehicle.catalogId);
    if (!spec) continue;
    const refuel = needsRefuel(vehicle) ? (calculateRefuelQuote(vehicle, spec, prices, false) ?? undefined) : undefined;
    const service = needsService(vehicle) ? getServiceQuote(vehicle, spec, upgrades, working, costMult) : undefined;
    all.push({ vehicle, refuel, service, cost: (refuel?.cost ?? 0) + (service?.cost ?? 0) });
    // A car sent to a bay changes the next car's quote
    if (service) working = working.map((v) => (v.uid === vehicle.uid ? { ...v, status: 'maintenance' as const, maintenanceInHouse: service.inHouse || undefined } : v));
  }
  return withinBudget(all, cash);
};

/** Overhaul every idle car that qualifies, most worn first */
export const planBulkOverhaul = (
  fleet: OwnedVehicle[],
  tier: OverhaulTier,
  mechanicLevel: number,
  costMult: number,
  cash: number
): BulkPlan<{ vehicle: OwnedVehicle; hours: number; cost: number }> => {
  const all = fleet
    .filter((v) => canOverhaul(v) && (tier === 'half' || canFullOverhaul(v)))
    .sort((a, b) => getWearKm(b) - getWearKm(a))
    .flatMap((vehicle) => {
      const spec = getCatalogItem(vehicle.catalogId);
      return spec ? [{ vehicle, ...getOverhaulQuote(vehicle, spec, tier, mechanicLevel, costMult) }] : [];
    });
  return withinBudget(all, cash);
};

/**
 * Move every car to the chosen cover. For All Risk, cars with a year already paid go first (free),
 * then the most expensive ones. A pawned car cannot be insured while it is missing.
 */
export const planBulkInsurance = (
  fleet: OwnedVehicle[],
  target: 'all_risk' | 'tlo',
  day: number,
  cash: number
): BulkPlan<{ vehicle: OwnedVehicle; cost: number }> => {
  const all = fleet
    .filter((v) => getInsurance(v) !== target && !(target === 'all_risk' && v.repoHold))
    .flatMap((vehicle) => {
      const spec = getCatalogItem(vehicle.catalogId);
      if (!spec) return [];
      const paid = (vehicle.insurancePaidUntilDay ?? 0) > day;
      return [{ vehicle, price: spec.buyPrice, cost: target === 'tlo' || paid ? 0 : getAllRiskPremium(spec) }];
    })
    .sort((a, b) => Number(a.cost > 0) - Number(b.cost > 0) || b.price - a.price);
  return withinBudget(all, cash);
};

/** Respray every idle car that is not in company colour, cheapest first so the cash covers the most cars */
export const planBulkRespray = (fleet: OwnedVehicle[], companyColor: string, cash: number): BulkPlan<{ vehicle: OwnedVehicle; cost: number }> => {
  const all = fleet
    .filter((v) => v.status === 'idle' && isOffColor(v, companyColor))
    .flatMap((vehicle) => {
      const spec = getCatalogItem(vehicle.catalogId);
      return spec ? [{ vehicle, cost: calculateRepaintCost(spec) }] : [];
    })
    .sort((a, b) => a.cost - b.cost);
  return withinBudget(all, cash);
};

/** Cars with an octane choice (petrol, including hybrids) that are not on this grade yet */
export const getFuelGradeTargets = (fleet: OwnedVehicle[], grade: FuelGradePolicy): OwnedVehicle[] =>
  fleet.filter((v) => {
    const spec = getCatalogItem(v.catalogId);
    return hasFuelPolicy(spec) && getFuelPolicy(v, spec) !== grade;
  });

/** The model's routine service base cost, with the hybrid or EV surcharge */
export const getRoutineServiceBase = (spec: VehicleCatalogItem): number =>
  Math.round(spec.maintenanceBaseCost * POWERTRAIN_SERVICE_MULT[getPowertrainType(spec)]);

export const canOverhaul = (vehicle: OwnedVehicle): boolean =>
  vehicle.status === 'idle' &&
  (getWearKm(vehicle) >= OVERHAUL_MIN_KM ||
    (Boolean(vehicle.isUsed) && (getPenaltyAgeYears(vehicle) > 0 || (vehicle.usedPayoutCut ?? 0) > 0)));

export const canFullOverhaul = (vehicle: OwnedVehicle): boolean => (vehicle.overhaulCount ?? 0) < MAX_FULL_OVERHAULS;

/** Price and workshop time of an overhaul for this car */
export const getOverhaulQuote = (
  vehicle: OwnedVehicle,
  spec: VehicleCatalogItem,
  tier: OverhaulTier,
  mechanicLevel = 0,
  costMult = 1
): { cost: number; hours: number } => ({
  cost: getOverhaulCost(spec, tier, vehicle.overhaulCount ?? 0, mechanicLevel, costMult),
  hours: OVERHAUL_TIERS[tier].hours * (vehicle.parking?.workshopMult ?? 1),
});

/**
 * The car as it leaves the workshop (condition is restored by the caller). A half overhaul takes wear
 * mileage off. A full one resets it, clears the used-car age wear (see getPenaltyAgeYears), halves the
 * used-car income cut and starts the break-in. The odometer is never touched.
 */
const finishOverhaul = (vehicle: OwnedVehicle): OwnedVehicle =>
  vehicle.overhaulPending === 'half'
    ? {
        ...vehicle,
        overhaulPending: undefined,
        lastOverhaulKm: Math.min(vehicle.odometerKm, (vehicle.lastOverhaulKm ?? 0) + HALF_OVERHAUL_KM),
      }
    : {
        ...vehicle,
        overhaulPending: undefined,
        lastOverhaulKm: vehicle.odometerKm,
        overhaulCount: (vehicle.overhaulCount ?? 0) + 1,
        inreyenRemainingKm: INREYEN_KM,
        usedPayoutCut: vehicle.usedPayoutCut === undefined ? undefined : vehicle.usedPayoutCut / 2,
      };

/**
 * A used car can be restored once a full overhaul has put its mechanicals right. On a refurbished unit the
 * factory's overhaul doesn't count: it needs one of your own.
 */
export const canRestore = (vehicle: OwnedVehicle): boolean =>
  vehicle.status === 'idle' && Boolean(vehicle.isUsed) && (vehicle.overhaulCount ?? 0) > (vehicle.isRefurbished ? 1 : 0);

/** The car as it leaves the restoration shop. Age and odometer stay, so its resale value does not jump. */
const finishRestoration = (vehicle: OwnedVehicle): OwnedVehicle => ({
  ...vehicle,
  restorationPending: undefined,
  isUsed: false,
  isRestored: true,
  usedPayoutCut: undefined,
});

export const isInInreyen = (vehicle: { inreyenRemainingKm?: number }): boolean => (vehicle.inreyenRemainingKm ?? 0) > 0;
/** A car being broken in is driven gently */
export const getInreyenSpeedMult = (vehicle: { inreyenRemainingKm?: number }): number => (isInInreyen(vehicle) ? INREYEN_SPEED_MULT : 1);
const wearInreyen = (vehicle: OwnedVehicle, km: number): number | undefined =>
  isInInreyen(vehicle) ? Math.max(0, Number(((vehicle.inreyenRemainingKm ?? 0) - km).toFixed(2))) : vehicle.inreyenRemainingKm;

/** Estimates repair cost in IDR to restore vehicle condition to 100% */
export const calculateRepairCost = (
  vehicle: OwnedVehicle,
  spec: VehicleCatalogItem | undefined = getCatalogItem(vehicle.catalogId)
): number => {
  if (!spec || vehicle.condition >= 100) return 0;
  const wearFraction = (100 - vehicle.condition) / 100;
  // Older units need more parts and labour per service
  const ageFactor = 1 + USED_SERVICE_COST_PER_YEAR * getPenaltyAgeYears(vehicle);
  return Math.round(getRoutineServiceBase(spec) * (0.4 + wearFraction * 2.2) * ageFactor * getMileageServiceMultiplier(getWearKm(vehicle)));
};

/** Service cost used by the store and Fleet view (same formula as calculateRepairCost) */
export const calculateMaintenanceCost = calculateRepairCost;

/* ------------------------------------------------------------------ */
/* Seasonal & market events                                            */
/* ------------------------------------------------------------------ */

/** Average new market events per in-game day for each frequency setting */
export const EVENT_FREQUENCY_PER_DAY: Record<EventFrequency, number> = {
  off: 0,
  rare: 0.04, // ~1 per month
  normal: 0.12, // ~1 per 8 days
  often: 0.3, // ~2 per week
};
/** How many seasonal events may run at once for each setting */
export const MAX_ACTIVE_MARKET_EVENTS: Record<EventFrequency, number> = {
  off: 0,
  rare: 1,
  normal: 2,
  often: 3,
};

export interface MarketModifiers {
  fuelPriceMult: Record<FuelType, number>;
  demandMult: number;
  payoutMult: number;
  trafficMult: number;
  roadEventMult: number;
  wearMult: number;
}

/** Combines the effects of all active events (multiplicatively) */
export const getMarketModifiers = (events: MarketEvent[] = []): MarketModifiers => {
  const m: MarketModifiers = {
    fuelPriceMult: { RON92: 1, RON95: 1, RON98: 1, Diesel: 1, Electric: 1 },
    demandMult: 1,
    payoutMult: 1,
    trafficMult: 1,
    roadEventMult: 1,
    wearMult: 1,
  };
  for (const e of events) {
    const fx = e.effects;
    for (const [fuel, mult] of Object.entries(fx.fuelPriceMult ?? {}) as Array<[FuelType, number]>) {
      m.fuelPriceMult[fuel] *= mult;
    }
    m.demandMult *= fx.demandMult ?? 1;
    m.payoutMult *= fx.payoutMult ?? 1;
    m.trafficMult *= fx.trafficMult ?? 1;
    m.roadEventMult *= fx.roadEventMult ?? 1;
    m.wearMult *= fx.wearMult ?? 1;
  }
  return m;
};

/** Current pump/charging prices; fuel rounds to Rp 50 like Pertamina's posted prices */
export const getFuelPrices = (events: MarketEvent[] = []): Record<FuelType, number> => {
  const { fuelPriceMult } = getMarketModifiers(events);
  return {
    RON92: Math.round((FUEL_PRICE_IDR.RON92 * fuelPriceMult.RON92) / 50) * 50,
    // Premium petrol moves with Pertamax
    RON95: Math.round((FUEL_PRICE_IDR.RON95 * fuelPriceMult.RON92) / 50) * 50,
    RON98: Math.round((FUEL_PRICE_IDR.RON98 * fuelPriceMult.RON92) / 50) * 50,
    Diesel: Math.round((FUEL_PRICE_IDR.Diesel * fuelPriceMult.Diesel) / 50) * 50,
    Electric: Math.round(FUEL_PRICE_IDR.Electric * fuelPriceMult.Electric),
  };
};

/** Idul Fitri dates (UTC midnight) used to place the Lebaran mudik season */
const IDUL_FITRI = [
  Date.UTC(2026, 2, 20),
  Date.UTC(2027, 2, 10),
  Date.UTC(2028, 1, 27),
  Date.UTC(2029, 1, 15),
  Date.UTC(2030, 1, 5),
  Date.UTC(2031, 0, 25),
];
const DAY_MS = 86_400_000;

export interface SeasonContext {
  /** Holiday season in progress or about to begin, if any */
  holiday?: 'lebaran' | 'nataru' | 'school';
  /** Indonesian rainy season (roughly November–March) */
  rainySeason: boolean;
}

export const getSeasonContext = (totalHoursElapsed: number): SeasonContext => {
  const date = getGameDate(totalHoursElapsed);
  const t = date.getTime();
  const month = date.getUTCMonth(); // 0 = Jan
  const day = date.getUTCDate();

  let holiday: SeasonContext['holiday'];
  if (IDUL_FITRI.some((d) => t >= d - 12 * DAY_MS && t <= d + 7 * DAY_MS)) holiday = 'lebaran';
  else if ((month === 11 && day >= 15) || (month === 0 && day <= 4)) holiday = 'nataru';
  else if ((month === 5 && day >= 20) || (month === 6 && day <= 15)) holiday = 'school';

  return { holiday, rainySeason: month >= 10 || month <= 2 };
};

/** Events that can't run at the same time as each other */
const MARKET_EVENT_GROUP: Record<MarketEventKind, string> = {
  fuel_price_hike: 'fuel',
  fuel_price_cut: 'fuel',
  electricity_tariff_hike: 'electricity',
  holiday_rush: 'demand',
  low_season: 'demand',
  flooding: 'weather',
};

const randomRange = (min: number, max: number): number => min + Math.random() * (max - min);
const roundMult = (x: number): number => Math.round(x * 100) / 100;

const HOLIDAY_TITLES: Record<NonNullable<SeasonContext['holiday']>, string> = {
  lebaran: 'Lebaran mudik season',
  nataru: 'Nataru holidays',
  school: 'School holidays',
};

/** Builds a concrete event of the given kind starting now */
export const createMarketEvent = (
  kind: MarketEventKind,
  now: number,
  context: SeasonContext = getSeasonContext(now),
  cityId?: string | null
): MarketEvent => {
  const base = { id: `mkt-${kind}-${Math.round(now * 60)}`, kind, startHour: now };
  const days = (min: number, max: number) => roundToMinute(randomBetween(min, max) * HOURS_PER_DAY);

  switch (kind) {
    case 'fuel_price_hike': {
      const mult = roundMult(randomRange(1.08, 1.2));
      return {
        ...base,
        title: 'Fuel price hike',
        description: `Pertamina raises non-subsidised fuel prices by ${Math.round((mult - 1) * 100)}% after global crude prices climb.`,
        endHour: now + days(14, 30),
        effects: { fuelPriceMult: { RON92: mult, Diesel: roundMult(mult + 0.02) } },
      };
    }
    case 'fuel_price_cut': {
      const mult = roundMult(randomRange(0.9, 0.96));
      return {
        ...base,
        title: 'Fuel price cut',
        description: `Pertamina lowers Pertamax and Dexlite prices by ${Math.round((1 - mult) * 100)}% this period.`,
        endHour: now + days(14, 30),
        effects: { fuelPriceMult: { RON92: mult, Diesel: mult } },
      };
    }
    case 'electricity_tariff_hike': {
      const mult = roundMult(randomRange(1.1, 1.25));
      return {
        ...base,
        title: 'Charging tariff increase',
        description: `PLN adjusts public charging (SPKLU) tariffs up by ${Math.round((mult - 1) * 100)}%.`,
        endHour: now + days(21, 42),
        effects: { fuelPriceMult: { Electric: mult } },
      };
    }
    case 'holiday_rush': {
      const named = context.holiday;
      const demand = roundMult(randomRange(1.5, 1.8));
      const payout = roundMult(randomRange(1.2, 1.35));
      return {
        ...base,
        title: named ? HOLIDAY_TITLES[named] : 'Long weekend rush',
        description: named === 'lebaran'
          ? 'Millions head home for Idul Fitri. Rental demand soars, but toll roads are packed.'
          : 'Families are travelling: more bookings at premium rates, and busier roads.',
        endHour: now + (named ? days(7, 12) : days(3, 5)),
        effects: {
          demandMult: demand,
          payoutMult: payout,
          trafficMult: named === 'lebaran' ? 0.75 : 0.85,
        },
      };
    }
    case 'flooding':
      return {
        ...base,
        title: 'Seasonal Urban Flooding (Banjir)',
        description: 'Heavy rain floods low-lying coastal streets. Roads crawl, incidents and wear rise. SUVs and 4x4s earn more; low city cars risk water-hammer.',
        ...(cityId ? { cityId } : {}),
        endHour: now + days(2, 4),
        effects: { trafficMult: 0.7, roadEventMult: 2, wearMult: 1.5, demandMult: 0.85 },
      };
    case 'low_season': {
      const demand = roundMult(randomRange(0.55, 0.7));
      return {
        ...base,
        title: 'Low season',
        description: 'Fewer people are travelling. Inquiries slow down.',
        endHour: now + days(7, 14),
        effects: { demandMult: demand },
      };
    }
  }
};

/** Relative likelihood of each kind given the season */
const marketEventWeights = (ctx: SeasonContext, floodProne: boolean): Record<MarketEventKind, number> => ({
  fuel_price_hike: 1,
  fuel_price_cut: 0.6,
  electricity_tariff_hike: 0.4,
  holiday_rush: ctx.holiday ? 8 : 0.3,
  flooding: !floodProne ? 0 : ctx.rainySeason ? 2.5 : 0.1,
  low_season: ctx.holiday ? 0 : 0.6,
});

/** Expires finished events and, depending on frequency and season, may start a new one */
export const advanceMarketEvents = (
  events: MarketEvent[],
  frequency: EventFrequency,
  now: number,
  next: number,
  hqCityId: string | null = null
): MarketEvent[] => {
  if (frequency === 'off') return events.length ? [] : events;
  let active = events.filter((e) => e.endHour > next);
  if (active.length === events.length) active = events; // keep reference when nothing changed

  const perDay = EVENT_FREQUENCY_PER_DAY[frequency];
  const ctx = getSeasonContext(now);
  // Holidays are much more likely to "fire" as an event while they are actually happening
  const seasonalBoost = ctx.holiday ? 2 : 1;
  if (
    active.length >= MAX_ACTIVE_MARKET_EVENTS[frequency] ||
    Math.random() >= perStep((perDay * seasonalBoost) / HOURS_PER_DAY, next - now)
  ) {
    return active;
  }

  const busyGroups = new Set(active.map((e) => MARKET_EVENT_GROUP[e.kind]));
  const weights = marketEventWeights(ctx, isFloodProneCity(hqCityId));
  const candidates = (Object.keys(weights) as MarketEventKind[]).filter(
    (k) => weights[k] > 0 && !busyGroups.has(MARKET_EVENT_GROUP[k])
  );
  const total = candidates.reduce((sum, k) => sum + weights[k], 0);
  if (total <= 0) return active;

  let roll = Math.random() * total;
  for (const kind of candidates) {
    roll -= weights[kind];
    if (roll <= 0) return [...active, createMarketEvent(kind, next, ctx, hqCityId)];
  }
  return active;
};

/** Human-readable effect summary, e.g. ["Pertamax +12%", "Demand +60%"] */
export const describeMarketEffects = (fx: MarketEffects): string[] => {
  const pct = (m: number) => `${m >= 1 ? '+' : '−'}${Math.round(Math.abs(m - 1) * 100)}%`;
  const out: string[] = [];
  const fuelNames: Record<FuelType, string> = {
    RON92: 'Pertamax',
    RON95: 'Pertamax Green 95',
    RON98: 'Pertamax Turbo',
    Diesel: 'Dexlite',
    Electric: 'Charging',
  };
  for (const [fuel, mult] of Object.entries(fx.fuelPriceMult ?? {}) as Array<[FuelType, number]>) {
    out.push(`${fuelNames[fuel]} ${pct(mult)}`);
  }
  if (fx.demandMult && fx.demandMult !== 1) out.push(`Demand ${pct(fx.demandMult)}`);
  if (fx.payoutMult && fx.payoutMult !== 1) out.push(`Payouts ${pct(fx.payoutMult)}`);
  if (fx.trafficMult && fx.trafficMult !== 1) out.push(`Road speed ${pct(fx.trafficMult)}`);
  if (fx.roadEventMult && fx.roadEventMult !== 1) out.push(`Road incidents ×${fx.roadEventMult}`);
  if (fx.wearMult && fx.wearMult !== 1) out.push(`Wear ${pct(fx.wearMult)}`);
  return out;
};

/* ------------------------------------------------------------------ */
/* Rental trip lifecycle                                               */
/* ------------------------------------------------------------------ */

/** Expected duration of the return drive, used to decide when the customer sets off */
const expectedReturnHours = (rental: ActiveRental): number =>
  (rental.routeMin ?? 60) / 60 / PLANNING_TRAFFIC_FACTOR;

const returnDepartHour = (rental: ActiveRental): number =>
  (rental.endsAtHour ?? 0) - expectedReturnHours(rental);

/** Builds the active rental contract for a freshly dispatched booking */
export const createActiveRental = (request: RentalRequest, now: number): ActiveRental => {
  const route = getRouteInfo(request.originCoords, request.destinationCoords);
  const totalHours = request.durationDays * HOURS_PER_DAY;
  return {
    bookingId: request.id,
    customerName: request.customerName,
    destinationLabel: request.destinationLabel,
    totalDistanceKm: request.distanceKm,
    distanceCoveredKm: 0,
    remainingHours: totalHours,
    totalHours,
    payout: request.offeredPayout,
    originCoords: request.originCoords,
    destinationCoords: request.destinationCoords,
    phase: 'outbound',
    startHour: now,
    endsAtHour: roundToMinute(now + totalHours),
    routeKm: route.distanceKm,
    routeMin: route.durationMin,
    legKmDone: 0,
    legExtraKm: 0,
    currentSpeedKmh: 0,
  };
};

/** Upgrades rentals from saves made before trips had phases. Already-normalized rentals pass through. */
export const normalizeRental = (rental: ActiveRental, now: number): ActiveRental => {
  if (rental.phase && rental.endsAtHour !== undefined && rental.routeKm !== undefined) return rental;
  const route = getRouteInfo(rental.originCoords, rental.destinationCoords);
  const upgraded: ActiveRental = {
    ...rental,
    startHour: now - Math.max(0, rental.totalHours - rental.remainingHours),
    endsAtHour: roundToMinute(now + Math.max(0, rental.remainingHours)),
    routeKm: route.distanceKm,
    routeMin: route.durationMin,
    legKmDone: 0,
    legExtraKm: 0,
    currentSpeedKmh: 0,
  };
  upgraded.phase = now >= returnDepartHour(upgraded) ? 'return' : 'on_hire';
  return upgraded;
};

/** Total km of the leg currently being driven (outbound or return) */
export const getLegTotalKm = (rental: ActiveRental): number =>
  (rental.routeKm ?? 0) + (rental.legExtraKm ?? 0);

/** Short human-readable status for UI, e.g. "Driving to Sudirman CBD" */
/** The phase as part of a sentence: only its first letter drops to lower case, so place names keep theirs */
const phaseInSentence = (rental: ActiveRental): string => {
  const phase = describeRentalPhase(rental);
  return phase.charAt(0).toLowerCase() + phase.slice(1);
};

export const describeRentalPhase = (rental: ActiveRental): string => {
  const [from, to] = rental.destinationLabel.split('→').map((x) => x.trim());
  if (rental.pendingEvent || (rental.stoppedHoursLeft ?? 0) > 0) return 'Stopped by the roadside';
  if ((rental.prepHoursLeft ?? 0) > 0) return 'Getting ready at the yard';
  switch (rental.phase as RentalPhase | undefined) {
    case 'outbound':
      return `Driving to ${to ?? 'destination'}`;
    case 'return':
      return `Returning to ${from ?? 'base'}`;
    default:
      return (rental.currentSpeedKmh ?? 0) > 0
        ? `Local driving near ${to ?? 'destination'}`
        : `Parked at ${to ?? 'destination'}`;
  }
};

/** Estimated arrival (totalHoursElapsed) for the current driving leg, or undefined when not driving */
export const estimateLegArrivalHour = (
  rental: ActiveRental,
  now: number,
  trafficMult = 1,
  speedMult = 1
): number | undefined => {
  if (rental.phase !== 'outbound' && rental.phase !== 'return') return undefined;
  const kmLeft = Math.max(0, getLegTotalKm(rental) - (rental.legKmDone ?? 0));
  const freeFlow = rental.routeMin && rental.routeKm ? rental.routeKm / (rental.routeMin / 60) : 50;
  const speed = Math.max(5, freeFlow * getTrafficFactor(now, trafficMult) * speedMult);
  return now + (rental.prepHoursLeft ?? 0) + (rental.stoppedHoursLeft ?? 0) + kmLeft / speed;
};

interface RentalStep {
  rental: ActiveRental;
  kmDriven: number;
  completed: boolean;
}

/** Advances one rental by deltaHours from `now`. Pure apart from Math.random. */
const advanceRental = (
  input: ActiveRental,
  now: number,
  deltaHours: number,
  trafficMult = 1,
  speedMult = 1
): RentalStep => {
  const r: ActiveRental = { ...input };
  const next = roundToMinute(now + deltaHours);
  let kmDriven = 0;
  let completed = false;

  if ((r.prepHoursLeft ?? 0) > 0) {
    const left = roundToMinute((r.prepHoursLeft ?? 0) - deltaHours);
    r.prepHoursLeft = left > 0 ? left : undefined;
    r.currentSpeedKmh = 0;
  } else if ((r.stoppedHoursLeft ?? 0) > 0) {
    // Roadside stoppage: no movement
    const left = roundToMinute((r.stoppedHoursLeft ?? 0) - deltaHours);
    r.stoppedHoursLeft = left > 0 ? left : undefined;
    r.currentSpeedKmh = 0;
  } else if (r.phase === 'outbound' || r.phase === 'return') {
    const legTotal = getLegTotalKm(r);
    const speed = Math.round(legSpeedKmh(r.routeKm ?? 30, r.routeMin ?? 40, now, trafficMult) * speedMult);
    kmDriven = Math.min(speed * deltaHours, Math.max(0, legTotal - (r.legKmDone ?? 0)));
    r.legKmDone = (r.legKmDone ?? 0) + kmDriven;
    r.currentSpeedKmh = speed;

    if (r.legKmDone >= legTotal - 1e-6) {
      if (r.phase === 'outbound') {
        r.phase = 'on_hire';
        r.legKmDone = 0;
        r.legExtraKm = 0;
        r.currentSpeedKmh = 0;
      } else {
        completed = true;
        r.currentSpeedKmh = 0;
      }
    }
  } else {
    // on_hire
    if (next >= returnDepartHour(r)) {
      r.phase = 'return';
      r.legKmDone = 0;
      r.legExtraKm = 0;
      r.localDriveHoursLeft = undefined;
      r.currentSpeedKmh = 0;
    } else if ((r.localDriveHoursLeft ?? 0) > 0) {
      const speed = Math.round(localSpeedKmh(now, trafficMult) * speedMult);
      kmDriven = speed * deltaHours;
      const left = roundToMinute((r.localDriveHoursLeft ?? 0) - deltaHours);
      r.localDriveHoursLeft = left > 0 ? left : undefined;
      r.currentSpeedKmh = speed;
    } else {
      r.currentSpeedKmh = 0;
      const h = getHourOfDay(now);
      // Customers run errands in the daytime: ~30% chance per hour of setting off for 30–90 min
      if (h >= 7 && h < 21 && Math.random() < perStep(0.3, deltaHours)) {
        r.localDriveHoursLeft = roundToMinute(0.5 + Math.random());
      }
    }
  }

  r.distanceCoveredKm = Math.round((r.distanceCoveredKm + kmDriven) * 10) / 10;
  if (r.endsAtHour !== undefined && r.startHour !== undefined) {
    r.totalHours = roundToMinute(r.endsAtHour - r.startHour);
    r.remainingHours = Math.max(0, roundToMinute(r.endsAtHour - next));
  }
  return { rental: r, kmDriven, completed };
};

/* ------------------------------------------------------------------ */
/* Resale & loan settlement                                            */
/* ------------------------------------------------------------------ */

/** Share of list price a dealer pays for a unit with 0 km and 100% condition */
const RESALE_DEALER_FACTOR = 0.85;
/** Mileage at which the mileage factor bottoms out */
const RESALE_MILEAGE_FLOOR_KM = 240_000;
const RESALE_MIN_MILEAGE_FACTOR = 0.4;

/**
 * Depreciated dealer buy-back value in IDR (rounded down to Rp 100.000).
 * value = buyPrice × 0.85 × mileageFactor × conditionFactor
 *   mileageFactor   = 1 → 0.4 linearly from 0 km to 240.000 km
 *   conditionFactor = 0.6 at 0% condition → 1.0 at 100%
 */
export const calculateResaleValue = (
  vehicle: OwnedVehicle,
  spec: VehicleCatalogItem | undefined = getCatalogItem(vehicle.catalogId),
  now?: number
): number => {
  // A gifted starter car cannot be turned into cash
  if (!spec || vehicle.isStarterGift) return 0;
  const ageYears = getVehicleAgeYears(vehicle, now);
  const value =
    vehicleBaseValue(spec, ageYears, vehicle.odometerKm) *
    conditionValueFactor(vehicle.condition);
  return Math.floor(value / 100_000) * 100_000;
};

/** Dealer value of a unit in perfect condition: list price less age and mileage depreciation */
const vehicleBaseValue = (spec: VehicleCatalogItem, ageYears: number, odometerKm: number): number => {
  const mileageFactor = Math.max(
    RESALE_MIN_MILEAGE_FACTOR,
    1 - (odometerKm / RESALE_MILEAGE_FLOOR_KM) * (1 - RESALE_MIN_MILEAGE_FACTOR)
  );
  const ageFactor = Math.pow(1 - DEPRECIATION_PER_YEAR, Math.max(0, ageYears));
  return spec.buyPrice * RESALE_DEALER_FACTOR * ageFactor * mileageFactor;
};

/** 0.6 at 0% condition → 1.0 at 100% */
const conditionValueFactor = (condition: number): number =>
  0.6 + 0.4 * (Math.min(100, Math.max(0, condition)) / 100);

const HOURS_PER_YEAR = 365 * HOURS_PER_DAY;
/** Yearly value loss after the initial dealer drop */
export const DEPRECIATION_PER_YEAR = 0.08;

/** Age of a unit now: its age when bought plus game time since purchase */
export const getVehicleAgeYears = (vehicle: OwnedVehicle, now?: number): number => {
  const atPurchase = vehicle.ageYearsAtPurchase ?? 0;
  if (now === undefined || vehicle.purchasedAtHour === undefined) return atPurchase;
  return atPurchase + Math.max(0, now - vehicle.purchasedAtHour) / HOURS_PER_YEAR;
};

/* ------------------------------------------------------------------ */
/* Used car market                                                     */
/* ------------------------------------------------------------------ */

/** Annual rate for used car financing (higher risk than new) */
export const USED_LOAN_ANNUAL_INTEREST_RATE = 0.115;
/** Extra service cost per year of age at purchase */
const USED_SERVICE_COST_PER_YEAR = 0.15;
/** Extra wear per km per year of age at purchase */
const USED_WEAR_PER_YEAR = 0.12;
/** Extra chance of road incidents per year of age at purchase */
const USED_INCIDENT_PER_YEAR = 0.15;
const MAX_USED_LISTINGS = 9;

const USED_CAR_SELLERS = [
  'Bursa Mobil Bekas Kemayoran',
  'Showroom Mangga Dua Square',
  'Dealer Bekas Fatmawati',
  'Bursa Otomotif Sunter',
  'Showroom Bintaro Sektor 9',
  'Private seller, Bekasi',
  'Private seller, Depok',
  'Ex-taxi fleet auction',
];

/** Rental income cut for a used unit: 5% (nearly new) to 20% (old and worn) */
export const calculateUsedPayoutCut = (ageYears: number, condition: number): number => {
  const cut = 0.05 + 0.025 * Math.max(0, ageYears - 1) + (Math.max(0, 80 - condition) / 100) * 0.15;
  return Math.round(Math.min(0.2, Math.max(0.05, cut)) * 100) / 100;
};

/** Maintenance-and-reliability multiplier from age at purchase (1 for new cars) */
/** Years of used-car penalty a unit still carries: a full overhaul clears them */
const getPenaltyAgeYears = (vehicle: OwnedVehicle): number => (vehicle.overhaulCount ? 0 : vehicle.ageYearsAtPurchase ?? 0);
export const getUsedWearMultiplier = (vehicle: OwnedVehicle): number =>
  1 + USED_WEAR_PER_YEAR * getPenaltyAgeYears(vehicle);
/** Condition wear from age and mileage together; capped when a used-car age penalty is part of it */
export const getAgeMileageWearMultiplier = (vehicle: OwnedVehicle): number => {
  const age = getUsedWearMultiplier(vehicle);
  const combined = age * getMileageWearMultiplier(getWearKm(vehicle));
  return age > 1 ? Math.min(AGE_MILEAGE_WEAR_CAP, combined) : combined;
};
export const getUsedIncidentMultiplier = (vehicle: OwnedVehicle): number =>
  1 + USED_INCIDENT_PER_YEAR * getPenaltyAgeYears(vehicle);

/** Subsidised fuel in the tank costs every rental a few percent of its payout (less for a mixed tank) */
export const applySubsidizedPayoutCut = (payout: number, vehicle: OwnedVehicle): number =>
  isOnSubsidizedFuel(vehicle) ? Math.round((payout * (1 - getSubsidizedIncomeCut(vehicle))) / 5000) * 5000 : payout;

export const isOlderGeneration = (spec: VehicleCatalogItem | undefined): boolean =>
  Boolean(spec && spec.year >= OLDER_GEN_YEARS.from && spec.year <= OLDER_GEN_YEARS.to);

/** Rate multiplier for refurbished units and older-generation models (1 for everything else) */
export const getGenerationRateMult = (spec: VehicleCatalogItem | undefined, isRefurbished?: boolean): number =>
  isRefurbished || isOlderGeneration(spec) ? 1 - OLDER_GEN_RATE_CUT : 1;

/** Applies a unit's used-car and older-generation cuts to a customer's offered payout */
export const applyUsedPayoutCut = (offeredPayout: number, vehicle: OwnedVehicle): number =>
  Math.round(
    (offeredPayout * (1 - (vehicle.usedPayoutCut ?? 0)) * getGenerationRateMult(getCatalogItem(vehicle.catalogId), vehicle.isRefurbished)) / 5000
  ) * 5000;

/**
 * Generates a second-hand listing. Price = dealer value in perfect condition
 * × (0.9 + 0.1 × condition) × 15–25% dealer markup, so buying, servicing to 100%
 * and selling straight back always loses money.
 */
export const createUsedListing = (now: number, hqCityId: string | null = null): UsedCarListing => {
  // Cheaper, popular rental models turn up more often
  const weights = VEHICLE_CATALOG.map((c) => 1 / Math.sqrt(c.buyPrice / 100_000_000));
  let roll = Math.random() * weights.reduce((a, b) => a + b, 0);
  let spec = VEHICLE_CATALOG[0];
  for (let i = 0; i < VEHICLE_CATALOG.length; i++) {
    roll -= weights[i];
    if (roll <= 0) {
      spec = VEHICLE_CATALOG[i];
      break;
    }
  }

  const gameYear = getGameDate(now).getUTCFullYear();
  // An older generation is as old as its model year says; anything else is 1-7 years old
  const ageYears = spec.usedOnly ? Math.min(10, Math.max(1, gameYear - spec.year)) : randomBetween(1, 7);
  const odometerKm = Math.round((ageYears * randomBetween(10_000, 25_000) + randomBetween(0, 8_000)) / 100) * 100;
  // Usually below 80%; about 1 in 5 is a well-kept unit
  const condition = Math.random() < 0.8 ? randomBetween(40, 79) : randomBetween(80, 90);
  const perfectValue = vehicleBaseValue(spec, ageYears, odometerKm);
  const markup = 1.15 + Math.random() * 0.1;
  const price = Math.round((perfectValue * (0.9 + 0.1 * (condition / 100)) * markup) / 500_000) * 500_000;

  // About half the cars on sale carry your HQ city's plate; the rest come from other cities
  const home = getCity(hqCityId);
  const plateCity =
    home && Math.random() < 0.55 ? home : pickRandom(CITIES.filter((c) => c.id !== home?.id) as CityConfig[]);

  return {
    id: `used-${Math.round(now * 60)}-${Math.random().toString(36).slice(2, 7)}`,
    catalogId: spec.id,
    modelYear: spec.usedOnly ? spec.year : Math.min(spec.year, gameYear) - ageYears,
    ageYears,
    odometerKm,
    condition,
    fuelLevel: randomBetween(15, 60),
    plateNumber: generatePlateNumber(plateCity.platePrefix),
    registeredCityId: plateCity.id,
    paintColor: randomPaintColorId(),
    price,
    payoutCut: calculateUsedPayoutCut(ageYears, condition),
    sellerName: pickRandom(USED_CAR_SELLERS),
    listedAtHour: now,
    expiresAtHour: roundToMinute(now + randomBetween(2, 6) * HOURS_PER_DAY),
  };
};

const pickByPrice = (pool: VehicleCatalogItem[]): VehicleCatalogItem => {
  const weights = pool.map((c) => 1 / Math.sqrt(c.buyPrice / 100_000_000));
  let roll = Math.random() * weights.reduce((a, b) => a + b, 0);
  return pool.find((_, i) => (roll -= weights[i]) <= 0) ?? pool[pool.length - 1];
};

/** A fresh batch of Certified Refurbished units: mostly 2018-2022 models, now and then a recent fleet return */
export const createRefurbStock = (now: number, hqCityId: string | null = null): UsedCarListing[] => {
  const older = VEHICLE_CATALOG.filter(isOlderGeneration);
  const current = NEW_CAR_CATALOG.filter((c) => !isOlderGeneration(c));
  const gameYear = getGameDate(now).getUTCFullYear();
  const taken = new Set<string>();
  const home = getCity(hqCityId);
  return Array.from({ length: randomBetween(REFURB.stock.min, REFURB.stock.max) }, (_, i) => {
    const fleetReturn = Math.random() < REFURB.fleetReturnShare;
    const spec = pickByPrice((fleetReturn ? current : older).filter((c) => !taken.has(c.id)));
    taken.add(spec.id);
    const ageYears = fleetReturn ? randomBetween(1, 2) : Math.min(10, Math.max(1, gameYear - spec.year));
    const share = REFURB.priceShare.min + Math.random() * (REFURB.priceShare.max - REFURB.priceShare.min);
    const plateCity = home && Math.random() < 0.55 ? home : pickRandom(CITIES.filter((c) => c.id !== home?.id) as CityConfig[]);
    return {
      id: `refurb-${Math.round(now * 60)}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      catalogId: spec.id,
      modelYear: fleetReturn ? gameYear - ageYears : spec.year,
      ageYears,
      odometerKm: Math.round(randomBetween(REFURB.odometerKm.min, REFURB.odometerKm.max) / 100) * 100,
      condition: randomBetween(REFURB.condition.min, REFURB.condition.max),
      fuelLevel: randomBetween(40, 70),
      plateNumber: generatePlateNumber(plateCity.platePrefix),
      registeredCityId: plateCity.id,
      paintColor: randomPaintColorId(),
      price: Math.round((spec.buyPrice * share) / 500_000) * 500_000,
      payoutCut: 0,
      sellerName: 'Certified Refurbished Centre',
      listedAtHour: now,
      expiresAtHour: now + REFURB.refreshDays * HOURS_PER_DAY,
      isRefurbished: true,
      pkbDaysRemaining: randomBetween(REFURB.pkbDays.min, REFURB.pkbDays.max),
    };
  });
};

/** Removes sold/expired listings and lists new cars (~3 per day, faster when the lot is thin) */
export const advanceUsedListings = (
  listings: UsedCarListing[],
  now: number,
  next: number,
  hqCityId: string | null = null
): UsedCarListing[] => {
  let active = listings.filter((l) => l.expiresAtHour > next);
  if (active.length === listings.length) active = listings;
  if (active.length >= MAX_USED_LISTINGS) return active;
  const perDay = active.length < 3 ? 12 : 3;
  if (Math.random() < perStep(perDay / HOURS_PER_DAY, next - now)) {
    return [...active, createUsedListing(next, hqCityId)];
  }
  return active;
};

/**
 * Outstanding principal to close a loan early: the present value of the remaining
 * installments at the loan's interest rate (standard reducing-balance payoff).
 */
export const calculateLoanPayoff = (loan: VehicleLoan): number => getLoanRemainingPrincipal(loan);

/* ------------------------------------------------------------------ */
/* Interactive trip events                                             */
/* ------------------------------------------------------------------ */

/** Chance per hour of driving a hub-to-hub leg that a road event (flat tire / jam) occurs */
export const ROAD_EVENT_CHANCE_PER_DRIVING_HOUR = 0.25;
/** Chance per daytime hour on hire that the customer asks for an extension */
export const EXTENSION_CHANCE_PER_HOUR = 0.008;
export const MAX_EVENTS_PER_TRIP = 2;
/** Hours an event waits for a decision before option `b` is applied automatically */
export const TRIP_EVENT_AUTO_RESOLVE_HOURS = 6;

const roundTo = (value: number, step: number): number => Math.round(value / step) * step;

/** Mechanical breakdowns an in-house roadside unit can fix on the spot */
export const isRoadsideEvent = (kind: TripEventKind): boolean =>
  kind === 'flat_tire' || kind === 'overheating' || kind === 'battery_issue';

/** In-house roadside assistance tiers: price, HQ utility vehicles, hours each is away per call */
export const ROADSIDE_TIERS: Record<1 | 2 | 3, { price: number; maxUnits: number; turnaroundHours: number }> = {
  1: { price: 25_000_000, maxUnits: 1, turnaroundHours: 3 },
  2: { price: 65_000_000, maxUnits: 2, turnaroundHours: 2 },
  3: { price: 140_000_000, maxUnits: 3, turnaroundHours: 1 },
};
/** Flat internal parts and fuel cost of an HQ roadside call */
export const HQ_ROADSIDE_FEE = 75_000;

const noEffect = {
  cashDelta: 0,
  reputationDelta: 0,
  extraHours: 0,
  extraKm: 0,
  payoutDelta: 0,
  conditionDelta: 0,
};

/** Share of the tank (or battery) a booking's whole trip is expected to use, in percent */
export const estimateFuelNeededPercent = (spec: VehicleCatalogItem, distanceKm: number, fuelMult = 1): number =>
  ((distanceKm / spec.fuelConsumptionKmPerLiter / getTankCapacity(spec)) * 100) * fuelMult;

/**
 * Fuel the car itself needs for a booking, in percent of the tank: the drive out plus the drive
 * back. (While the customer has the car they top it up as needed, so local driving is not counted.)
 */
export const estimateTripFuelNeedPercent = (spec: VehicleCatalogItem, request: RentalRequest, fuelMult = 1): number =>
  estimateFuelNeededPercent(spec, getRouteInfo(request.originCoords, request.destinationCoords).distanceKm * 2, fuelMult * (request.commercial ? COMMERCIAL_FUEL_MULT : 1));

/** Kilometres of driving still ahead on the road legs of a trip */
const remainingLegKm = (rental: ActiveRental): number => {
  const route = rental.routeKm ?? 0;
  const left = Math.max(0, route + (rental.legExtraKm ?? 0) - (rental.legKmDone ?? 0));
  if (rental.phase === 'outbound') return left + route;
  if (rental.phase === 'return') return left;
  return route;
};

/** Builds a random trip event scaled to the vehicle's spec. Option `b` is always free of cash. */
export const createTripEvent = (
  vehicle: OwnedVehicle,
  spec: VehicleCatalogItem,
  rental: ActiveRental,
  allowedKinds: TripEventKind[] = ['flat_tire', 'traffic_reroute', 'extension_request']
): PendingTripEvent => {
  const kind: TripEventKind = pickRandom<TripEventKind>(allowedKinds);
  const base = {
    id: `evt-${Date.now()}-${vehicle.uid}`,
    kind,
    autoResolveInHours: TRIP_EVENT_AUTO_RESOLVE_HOURS,
  };
  const vehicleName = `${spec.brand} ${spec.model} (${vehicle.plateNumber})`;

  if (kind === 'out_of_fuel') {
    const ev = isElectric(spec);
    const unit = ev ? 'charge' : 'fuel';
    const tank = getTankCapacity(spec);
    const remainingKm = Math.max(10, remainingLegKm(rental));
    // Enough to finish the trip with a small reserve
    const targetPct = Math.min(100, Math.ceil((remainingKm / spec.fuelConsumptionKmPerLiter / tank) * 110 + 5));
    const units = (targetPct / 100) * tank;
    const energyCost = units * FUEL_PRICE_IDR[spec.fuelType];
    const options: [TripEventOption, TripEventOption] = [
      {
        ...noEffect,
        id: 'a',
        label: ev ? 'Send a mobile charging truck' : 'Send a fuel delivery',
        description: ev
          ? 'A truck charges the battery on the spot. Costs the call-out plus the charge, and the customer waits about 2 hours.'
          : 'A driver brings fuel to the roadside. Costs the call-out plus the fuel, and the customer waits about an hour.',
        cashDelta: -(roundTo(energyCost * 1.2, 5_000) + (ev ? 250_000 : 100_000)),
        reputationDelta: 0.3,
        extraHours: ev ? 2 : 1,
        fuelSetTo: targetPct,
      },
      {
        ...noEffect,
        id: 'b',
        label: ev ? 'Customer finds a charger' : 'Customer walks to a station',
        description: `No cash now, but it takes ${ev ? 4 : 3} hours and the customer is annoyed. The ${unit} they buy comes off your payout.`,
        reputationDelta: -2,
        extraHours: ev ? 4 : 3,
        payoutDelta: -Math.min(roundTo(energyCost, 5_000), Math.round(rental.payout * 0.5)),
        fuelSetTo: targetPct,
      },
    ];
    return {
      ...base,
      title: ev ? 'Battery flat' : 'Out of fuel',
      message: `${vehicleName} ran out of ${unit} while ${phaseInSentence(rental)}.`,
      options,
    };
  }

  if (kind === 'flat_tire') {
    // Roadside call-out: ~12% of a routine service, kept within Rp 75.000–400.000
    const fee = Math.min(400_000, Math.max(75_000, roundTo(spec.maintenanceBaseCost * 0.12, 5_000)));
    const options: [TripEventOption, TripEventOption] = [
      {
        ...noEffect,
        id: 'a',
        label: 'Send roadside assistance',
        description: 'Mechanic arrives within the hour. Customer is grateful.',
        cashDelta: -fee,
        reputationDelta: 0.5,
        extraHours: 1,
      },
      {
        ...noEffect,
        id: 'b',
        label: 'Customer changes the tire',
        description: 'Free, but slow and annoying for the customer. Minor rim scuffs.',
        reputationDelta: -2,
        extraHours: 4,
        conditionDelta: -3,
      },
    ];
    return {
      ...base,
      title: 'Flat tire',
      message: `${vehicleName} has a flat tire while ${phaseInSentence(rental)}.`,
      options,
    };
  }

  if (kind === 'overheating') {
    const fee = Math.min(500_000, Math.max(100_000, roundTo(spec.maintenanceBaseCost * 0.15, 5_000)));
    const options: [TripEventOption, TripEventOption] = [
      {
        ...noEffect,
        id: 'a',
        label: 'Send a mechanic',
        description: 'A mechanic tops up coolant and checks the radiator. About 1.5 hours.',
        cashDelta: -fee,
        reputationDelta: 0.5,
        extraHours: 1.5,
      },
      {
        ...noEffect,
        id: 'b',
        label: 'Let it cool down',
        description: 'Free, but the customer waits by the road and the engine is stressed.',
        reputationDelta: -1.5,
        extraHours: 3,
        conditionDelta: -4,
      },
    ];
    return {
      ...base,
      title: 'Engine overheating',
      message: `${vehicleName} is overheating while ${phaseInSentence(rental)}.`,
      options,
    };
  }

  if (kind === 'battery_issue') {
    const ev = isElectric(spec);
    const fee = Math.min(300_000, Math.max(75_000, roundTo(spec.maintenanceBaseCost * 0.08, 5_000)));
    const options: [TripEventOption, TripEventOption] = [
      {
        ...noEffect,
        id: 'a',
        label: ev ? 'Send a technician' : 'Send a jump-start',
        description: ev
          ? 'A technician resets the battery management system on site. About an hour.'
          : 'A mechanic jump-starts the car and checks the battery. About an hour.',
        cashDelta: -fee,
        reputationDelta: 0.5,
        extraHours: 1,
      },
      {
        ...noEffect,
        id: 'b',
        label: 'Customer finds help',
        description: 'Free, but the customer is stranded for hours and unhappy.',
        reputationDelta: -2,
        extraHours: 3.5,
      },
    ];
    return {
      ...base,
      title: ev ? 'Battery warning' : 'Dead battery',
      message: ev
        ? `${vehicleName} shows a battery system warning and loses power while ${phaseInSentence(rental)}.`
        : `${vehicleName} won't restart: the battery is dead.`,
      options,
    };
  }

  if (kind === 'traffic_reroute') {
    const toll = randomBetween(4, 12) * 10_000;
    const options: [TripEventOption, TripEventOption] = [
      {
        ...noEffect,
        id: 'a',
        label: 'Pay for toll bypass',
        description: 'Reroute via the toll road. A few extra kilometres, no delay.',
        cashDelta: -toll,
        reputationDelta: 0.3,
        extraKm: 20,
      },
      {
        ...noEffect,
        id: 'b',
        label: 'Wait out the jam',
        description: 'Free, but the customer is stuck in traffic for hours.',
        reputationDelta: -1,
        extraHours: 3,
      },
    ];
    return {
      ...base,
      title: 'Heavy traffic ahead',
      message: `GPS reports gridlock on ${vehicleName}'s route.`,
      options,
    };
  }

  // extension_request
  // Customers offer anywhere from 70% to 130% of the car's usual daily rate
  const offeredRate = Math.max(5_000, roundTo(spec.baseDailyRate * randomRange(0.7, 1.3), 5_000));
  const extraPayout = offeredRate;
  const extraKm = randomBetween(45, 130);
  const options: [TripEventOption, TripEventOption] = [
    {
      ...noEffect,
      id: 'a',
      label: 'Accept +1 day',
      description: `Customer keeps the car another day and pays Rp ${offeredRate.toLocaleString('id-ID')} on return (usual rate Rp ${spec.baseDailyRate.toLocaleString('id-ID')}).`,
      reputationDelta: 1,
      extendHours: HOURS_PER_DAY,
      extraKm,
      payoutDelta: extraPayout,
    },
    {
      ...noEffect,
      id: 'b',
      label: 'Decline politely',
      description: 'The unit comes back on schedule. Customer is slightly disappointed.',
      reputationDelta: -0.5,
    },
  ];
  return {
    ...base,
    title: 'Extension request',
    message: `${rental.customerName} asks to keep ${vehicleName} for one more day and offers Rp ${offeredRate.toLocaleString('id-ID')}.`,
    offeredExtensionRate: offeredRate,
    options,
  };
};

export type TripEventResolution =
  | { ok: true; state: GameState }
  | { ok: false; error: string };

/** Applies the chosen option of a vehicle's pending trip event. Pure: returns a new state. */
/** Where a trip event's reputation change lands: the vehicle's channel, with a VIP failure always on B2B */
const tripEventReputation = (
  state: ReputationFields,
  spec: VehicleCatalogItem | undefined,
  rental: ActiveRental,
  optionDelta: number,
  charterBreach: boolean,
  vipDelta: number
) => {
  const channel = getReputationChannel(spec);
  // Breakdowns on a relief mission never cost reputation; a charter breach has its own fixed cost
  let delta = charterBreach ? -CHARTER_BREACH_REPUTATION : rental.isCharityMission ? Math.max(0, optionDelta) : optionDelta;
  if (channel === 'b2b' && delta < 0 && !charterBreach) delta *= B2B_BREAKDOWN_PENALTY_MULT;
  let book = shiftReputation(getReputationBook(state), channel, delta);
  if (vipDelta !== 0) book = shiftReputation(book, 'b2b', vipDelta);
  return reputationFields(book);
};

export const resolveTripEvent = (
  state: GameState,
  vehicleUid: string,
  optionId: 'a' | 'b'
): TripEventResolution => {
  const vehicle = state.fleet.find((v) => v.uid === vehicleUid);
  const rental = vehicle?.activeRental;
  const event = rental?.pendingEvent;
  if (!vehicle || !rental || !event) return { ok: false, error: 'This event is no longer active.' };

  const rawOption = event.options.find((o) => o.id === optionId);
  if (!rawOption) return { ok: false, error: 'Unknown option.' };
  // A PT's all-risk insurance halves breakdown and accident bills
  const option =
    state.legalEntity === 'pt' && rawOption.cashDelta < 0
      ? { ...rawOption, cashDelta: Math.round(rawOption.cashDelta * PT_INSURANCE_REPAIR_MULT) }
      : rawOption;
  if (option.cashDelta < 0 && state.cash < -option.cashDelta) {
    return { ok: false, error: 'Insufficient cash for this option.' };
  }

  const spec = getCatalogItem(vehicle.catalogId);
  const currentDay = getCurrentDay(state.totalHoursElapsed);
  const ledger = [...state.ledger];
  if (option.cashDelta !== 0) {
    ledger.unshift({
      id: `led-evt-${Date.now()}-${vehicle.uid}`,
      day: currentDay,
      type: option.cashDelta < 0 ? 'expense' : 'income',
      category: 'trip_event',
      description: `${event.title} — ${option.label}: ${spec ? `${spec.brand} ${spec.model}` : ''} (${vehicle.plateNumber})`,
      amount: Math.abs(option.cashDelta),
    });
  }

  // Saves from before `extendHours` stored the extension as extraHours
  const extendHours =
    option.extendHours ?? (event.kind === 'extension_request' ? option.extraHours : 0);
  const stopHours = event.kind === 'extension_request' ? 0 : option.extraHours;
  const isDrivingLeg = rental.phase === 'outbound' || rental.phase === 'return';

  const updatedRental: ActiveRental = {
    ...rental,
    payout: rental.payout + option.payoutDelta,
    totalDistanceKm: rental.totalDistanceKm + option.extraKm,
    pendingEvent: undefined,
    currentSpeedKmh: 0,
  };
  if (stopHours > 0) {
    updatedRental.stoppedHoursLeft = (rental.stoppedHoursLeft ?? 0) + stopHours;
  }
  if (extendHours > 0) {
    updatedRental.endsAtHour = (rental.endsAtHour ?? state.totalHoursElapsed) + extendHours;
    updatedRental.totalHours = rental.totalHours + extendHours;
    updatedRental.remainingHours = rental.remainingHours + extendHours;
  }
  if (option.extraKm > 0 && isDrivingLeg && extendHours === 0) {
    // Detour lengthens the road being driven right now
    updatedRental.legExtraKm = (rental.legExtraKm ?? 0) + option.extraKm;
  }

  // A VIP client tolerates only so much waiting by the roadside
  let vipLawsuit: LegalCase | null = null;
  let vipRepDelta = 0;
  let vipNote: string | undefined;
  if (rental.vip && !rental.vip.failed && stopHours > 0) {
    const delayHours = rental.vip.delayHours + stopHours;
    updatedRental.vip = { ...rental.vip, delayHours };
    if (delayHours > VIP_DELAY_GRACE_HOURS) {
      const f = vipFailure(
        rental.vip,
        state.totalHoursElapsed,
        state.upgrades?.legalCounselLevel ?? 0,
        'the car was held up by the roadside for too long',
        state.upgrades?.lawyerLevel ?? 0
      );
      updatedRental.vip = { ...updatedRental.vip, failed: true };
      updatedRental.payout = 0;
      vipRepDelta = f.reputationDelta;
      vipLawsuit = f.lawsuit;
      vipNote = f.note;
    }
  }

  // A charter breakdown left unfixed (the free option, chosen or timed out) breaks the contract
  let charterPenalty = 0;
  if (rental.isSpecialCharter && !rental.charterBreached && optionId === 'b' && isCharterBreakdown(event.kind)) {
    charterPenalty = getCharterBreachPenalty(rental.charterValue ?? rental.payout);
    updatedRental.charterBreached = true;
    updatedRental.payout = 0;
    ledger.unshift({
      id: `led-charter-${Date.now()}-${vehicle.uid}`,
      day: currentDay,
      type: 'expense',
      category: 'fine',
      description: `Special Charter breach penalty: ${spec ? `${spec.brand} ${spec.model}` : ''} (${vehicle.plateNumber})`,
      amount: charterPenalty,
    });
  }

  const updatedVehicle: OwnedVehicle = {
    ...vehicle,
    condition: Math.min(100, Math.max(5, vehicle.condition + option.conditionDelta)),
    fuelLevel:
      option.fuelSetTo !== undefined ? Math.max(vehicle.fuelLevel, option.fuelSetTo) : vehicle.fuelLevel,
    activeRental: updatedRental,
  };

  return {
    ok: true,
    state: {
      ...state,
      cash: state.cash + option.cashDelta - charterPenalty,
      ...tripEventReputation(state, spec, rental, option.reputationDelta, charterPenalty > 0, vipRepDelta),
      fleet: state.fleet.map((v) => (v.uid === vehicleUid ? updatedVehicle : v)),
      ledger: ledger.slice(0, 200),
      legalCases: vipLawsuit ? [...(state.legalCases ?? []), vipLawsuit] : state.legalCases,
      activityLog: vipNote
        ? [
            { id: `act-vip-${Math.round(state.totalHoursElapsed * 60)}-${vehicleUid}`, hour: state.totalHoursElapsed, text: vipNote },
            ...(state.activityLog ?? []),
          ].slice(0, 20)
        : state.activityLog,
    },
  };
};

/* ------------------------------------------------------------------ */
/* Class upgrades and auto-dispatch                                    */
/* ------------------------------------------------------------------ */

/** LCGC < City < MPV < SUV < 4x4 < Premium < Special. A higher class may serve a lower-class booking. */
export const CLASS_ORDER: BookingClass[] = ['lcgc', 'city', 'mpv', 'suv', '4x4', 'premium', 'special'];

export const CLASS_RANK: Record<BookingClass, number> = {
  lcgc: 1,
  city: 2,
  mpv: 3,
  suv: 4,
  '4x4': 5,
  premium: 6,
  special: 7,
};

export const CLASS_LABEL: Record<BookingClass, string> = {
  lcgc: 'LCGC',
  city: 'City Car',
  mpv: 'MPV',
  suv: 'SUV',
  '4x4': '4x4',
  premium: 'Premium',
  special: 'Special',
};

/** Body styles, as the Dealership tabs list them */
export const BODY_ORDER: VehicleCategory[] = ['lcgc', 'city', 'mpv', 'suv', 'sedan', 'sport', 'commercial'];

export const BODY_LABEL: Record<VehicleCategory, string> = {
  lcgc: 'LCGC',
  city: 'City Car',
  mpv: 'MPV',
  suv: 'SUV',
  sedan: 'Sedan',
  sport: 'Sport',
  commercial: 'Commercial',
};

/** One-line explanation of each body style for the dealership */
export const BODY_DESCRIPTION: Record<VehicleCategory, string> = {
  lcgc: 'Low Cost Green Cars: the cheap, fuel-sipping government-programme models (Ayla, Agya, Sigra, Calya...).',
  city: 'City cars and hatchbacks, including small EVs (Yaris, Brio RS, Swift...).',
  mpv: 'Family people carriers with three rows and room for luggage.',
  suv: 'SUVs and crossovers for family trips and city-to-city runs. High enough to shrug off floods.',
  sedan: 'Sedans and fastbacks. Most are Premium or Special.',
  sport: 'Two-door coupes and convertibles. All are Special.',
  commercial: 'Pickups and passenger vans. Vans take MPV bookings, pickups take SUV bookings.',
};

/** Saves from before the class revamps used 'economy' (now LCGC) and 'luxury' (now Premium) */
export const normalizeBookingClass = (value: string): BookingClass =>
  value === 'luxury' ? 'premium' : CLASS_ORDER.includes(value as BookingClass) ? (value as BookingClass) : 'lcgc';

export const isClassUpgrade = (spec: VehicleCatalogItem, request: RentalRequest): boolean =>
  !request.isCharityMission && !request.commercial && CLASS_RANK[getBookingClass(spec)] > CLASS_RANK[request.requiredCategory];

/** Hard limits for sending a car out by hand (and Level 1 auto-dispatch) */
export const MIN_DISPATCH_CONDITION = 25;
export const MIN_DISPATCH_FUEL = 20;

/* ------------------------------------------------------------------ */
/* Special Charter bookings                                            */
/* ------------------------------------------------------------------ */

export const CHARTER_MIN_REPUTATION = 45;
export const CHARTER_MIN_CONDITION = 85;
export const CHARTER_MIN_FUEL = 80;
export const CHARTER_PAYOUT_MULT = 2;
export const PETROLHEAD_PAYOUT_MULT = 2.2;
export const CHARTER_SUCCESS_REPUTATION = 1;
export const CHARTER_BREACH_REPUTATION = 4;
export const CHARTER_BREACH_PENALTY_MULT = 1.5;
/** A unit qualifies from this share of the dearest list price in the booked class */
export const CHARTER_PRICE_SHARE = 0.6;
export const CHARTER_CATEGORIES: BookingClass[] = ['city', 'mpv', 'suv', '4x4', 'premium'];
const CHARTER_MAX_OPEN = 2;
const CHARTER_SPAWN_PER_HOUR = 0.04;

/**
 * Upper-trim threshold of a class, so entry-level trims don't qualify. A Petrolhead Charter in the Special
 * class takes any performance coupe, so there it starts at the cheapest one.
 */
export const getCharterMinListPrice = (category: BookingClass, iceOnly = false): number => {
  // Premium 4x4s book as Premium but are left out of its price bar, or the flagship off-roaders would set it
  const inClass = NEW_CAR_CATALOG.filter((c) => getBookingClass(c) === category && (category === '4x4' || !is4x4(c)));
  const coupes = iceOnly && category === 'special' ? inClass.filter((c) => c.isPerformanceCoupe) : [];
  const threshold = coupes.length > 0 ? Math.min(...coupes.map((c) => c.buyPrice)) : Math.max(0, ...inClass.map((c) => c.buyPrice)) * CHARTER_PRICE_SHARE;
  return Math.floor(threshold / 1_000_000) * 1_000_000;
};

/** Enthusiast rules on the model itself: pure ICE, only coupes from the Special class, a gearstick if asked */
export const meetsPetrolheadRules = (spec: VehicleCatalogItem, request: { requiresIceOnly?: boolean; requiresManual?: boolean }): boolean =>
  (!request.requiresIceOnly || (getPowertrainType(spec) === 'ice' && (getTier(spec) !== 'special' || Boolean(spec.isPerformanceCoupe)))) &&
  (!request.requiresManual || spec.transmission === 'MT');

/** The charter's own unit rules, on top of the usual class and seat checks */
export const meetsCharterRules = (vehicle: OwnedVehicle, spec: VehicleCatalogItem, request: RentalRequest): boolean =>
  spec.category !== 'lcgc' &&
  meetsPowertrainRule(spec, request.powertrainRule) &&
  meetsPetrolheadRules(spec, request) &&
  !(request.requiresNewUnit && vehicle.isUsed) &&
  spec.buyPrice >= (request.minListPrice ?? 0) &&
  vehicle.condition >= CHARTER_MIN_CONDITION &&
  vehicle.fuelLevel >= CHARTER_MIN_FUEL;

interface CharterTheme {
  title: string;
  /** Green occasions: the drivetrain the client insists on */
  rule?: PowertrainRule;
  /** Petrolhead Charters */
  iceOnly?: boolean;
  manual?: boolean;
  /** Limits the classes this theme books; any charter class if missing */
  categories?: BookingClass[];
  /** Comes up mostly in this stretch of the year (month is 1-12) */
  window?: { month: number; from: number; to: number };
}

const CHARTER_THEMES: CharterTheme[] = [
  { title: 'Earth Day roadshow', rule: 'ev', window: { month: 4, from: 15, to: 22 } },
  { title: 'World Environment Day tour', rule: 'ev', window: { month: 6, from: 1, to: 5 } },
  { title: 'Foreign delegation convoy', rule: 'electrified' },
  { title: 'Green summit delegates', rule: 'ev' },
  { title: 'Sustainability campaign tour', rule: 'electrified' },
  { title: 'Weekend Touge & Club Run', iceOnly: true },
  { title: 'Enthusiast Track & Scenic Drive', iceOnly: true },
  { title: 'Petrolhead Car Meet Convoy', iceOnly: true },
  { title: 'Purist Manual Driving Tour', iceOnly: true, manual: true, categories: ['special'] },
];
const CHARTER_PETROLHEAD_SHARE = 0.375;
const CHARTER_MANUAL_SHARE = 0.35;
/** Share of all charters, outside and inside a green season */
const CHARTER_GREEN_SHARE = 0.25;
const CHARTER_SEASONAL_SHARE = 0.75;
const PETROLHEAD_CATEGORIES: BookingClass[] = ['city', 'mpv', 'suv', '4x4', 'premium', 'special'];

export type CharterFlavour = 'green' | 'petrolhead';

/** The occasion behind a new charter, if any: a petrolhead outing, a green event, or neither */
const pickCharterTheme = (now: number, force?: CharterFlavour): CharterTheme | undefined => {
  if (force === 'petrolhead' || (!force && Math.random() < CHARTER_PETROLHEAD_SHARE)) {
    const manual = Math.random() < CHARTER_MANUAL_SHARE;
    return pickRandom(CHARTER_THEMES.filter((t) => t.iceOnly && Boolean(t.manual) === manual));
  }
  const forceGreen = force === 'green';
  // The green shares are of all charters, so scale them up to what is left after petrolheads
  const rest = 1 - CHARTER_PETROLHEAD_SHARE;
  const date = getGameDate(now);
  const seasonal = CHARTER_THEMES.find(
    (t) => t.window && t.window.month === date.getUTCMonth() + 1 && date.getUTCDate() >= t.window.from && date.getUTCDate() <= t.window.to
  );
  if (seasonal && (forceGreen || Math.random() < CHARTER_SEASONAL_SHARE / rest)) return seasonal;
  if (!forceGreen && Math.random() >= CHARTER_GREEN_SHARE / rest) return undefined;
  return pickRandom(CHARTER_THEMES.filter((t) => t.rule && !t.window));
};

/** Does this model count for a charter of this theme in this class? */
const isCharterModel = (spec: VehicleCatalogItem, category: BookingClass, theme?: CharterTheme): boolean =>
  getBookingClass(spec) === category &&
  spec.buyPrice >= getCharterMinListPrice(category, theme?.iceOnly) &&
  meetsPowertrainRule(spec, theme?.rule) &&
  meetsPetrolheadRules(spec, { requiresIceOnly: theme?.iceOnly, requiresManual: theme?.manual });

export const getCharterBreachPenalty = (bookingPayout: number): number => Math.round(bookingPayout * CHARTER_BREACH_PENALTY_MULT);

/** Trouble that breaks a charter when it isn't properly fixed */
export const isCharterBreakdown = (kind: TripEventKind): boolean => isRoadsideEvent(kind) || kind === 'out_of_fuel';

/** What a vehicle can haul: its commercial spec, or a 4x4 for the light survey cargo */
export const getFreightProfile = (spec: VehicleCatalogItem | undefined) => {
  const cs = getCommercialSpec(spec);
  if (cs) return cs;
  return spec && is4x4(spec) && spec.seats >= 5 ? { class: 'light_commercial' as const, payloadKg: 400, enclosed: true, surveyCapable: true, minEntity: 'personal' as const } : undefined;
};

export const themeFitsVehicle = (themeId: CommercialThemeId, spec: VehicleCatalogItem | undefined): boolean => {
  const profile = getFreightProfile(spec);
  if (!spec || !profile) return false;
  const theme = getCommercialTheme(themeId);
  if (theme.bodyTypes && !(spec.bodyType && theme.bodyTypes.includes(spec.bodyType))) return false;
  if (theme.needs === 'coldChain' && !profile.coldChain) return false;
  if (theme.needs === 'survey' && !(profile.surveyCapable || spec.bodyType === 'Pickup' || is4x4(spec))) return false;
  return true;
};

export const commercialJobFits = (job: CommercialJob, spec: VehicleCatalogItem): boolean =>
  themeFitsVehicle(job.theme, spec) && (getFreightProfile(spec)?.payloadKg ?? 0) >= job.cargoKg;

/**
 * Can this car take this booking? Class must be the requested one or higher (a free upgrade at
 * the original rate), with enough seats and the requested transmission.
 */
export const canFulfillRequest = (
  vehicle: OwnedVehicle,
  request: RentalRequest,
  livery: Livery,
  minCondition = MIN_DISPATCH_CONDITION,
  minFuel = MIN_DISPATCH_FUEL
): boolean => {
  if (vehicle.status !== 'idle' || vehicle.condition < minCondition || vehicle.fuelLevel < minFuel) return false;
  const spec = getCatalogItem(vehicle.catalogId);
  if (!spec) return false;
  // A commercial vehicle with an expired Uji KIR may not go out
  if (vehicle.kirStatus === 'overdue') return false;
  // Freight bookings take a vehicle that suits the cargo, whatever its passenger class
  if (request.commercial) return commercialJobFits(request.commercial, spec);
  // Charter clients expect the company livery
  if (request.isSpecialCharter && (isOffColor(vehicle, livery.companyColor) || !meetsCharterRules(vehicle, spec, request))) return false;
  // Relief missions take a people carrier or an SUV, nothing else (no class upgrades)
  if (request.isCharityMission) {
    return getCharityTier(request) === 'remote'
      ? isRemoteCharityModel(spec)
      : isCharityModel(spec) && spec.seats >= request.minSeats;
  }
  // A booking on rugged roads takes a 4x4 and nothing else: no other class, however high
  if (request.requires4x4 && !is4x4(spec)) return false;
  if (CLASS_RANK[getBookingClass(spec)] < CLASS_RANK[request.requiredCategory]) return false;
  if (spec.seats < request.minSeats) return false;
  return !request.preferredTransmission || spec.transmission === request.preferredTransmission;
};

export interface BestMatch {
  vehicle: OwnedVehicle;
  /** Short reason shown next to the suggestion */
  reason: string;
}

/**
 * The car to send for a booking by default: the exact class before any free upgrade (smallest step up),
 * then one with enough fuel for the trip, then a new car over a used one (no income cut), then the
 * healthiest and fullest (60% condition, 40% fuel). `eligible` must already pass canFulfillRequest.
 */
export const pickBestMatch = (eligible: OwnedVehicle[], request: RentalRequest, livery: Livery, fuelMult = 1): BestMatch | null => {
  const scored = eligible
    .map((v) => {
      const spec = getCatalogItem(v.catalogId);
      if (!spec) return null;
      return {
        v,
        spec,
        step: request.isCharityMission || request.commercial ? 0 : CLASS_RANK[getBookingClass(spec)] - CLASS_RANK[request.requiredCategory],
        fuelOk: estimateTripFuelNeedPercent(spec, request, fuelMult) <= v.fuelLevel - 3,
        cut: (v.isUsed ? v.usedPayoutCut ?? 0.1 : 0) + (1 - getOffColorPayoutMult(v, livery)),
        offColor: getOffColorPayoutMult(v, livery) < 1,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  if (scored.length === 0) return null;
  scored.sort(
    (a, b) =>
      a.step - b.step ||
      Number(b.fuelOk) - Number(a.fuelOk) ||
      a.cut - b.cut ||
      // Healthy and well fuelled: condition counts a bit more than the tank level
      b.v.condition * 0.6 + b.v.fuelLevel * 0.4 - (a.v.condition * 0.6 + a.v.fuelLevel * 0.4)
  );
  const best = scored[0];
  const parts = [
    best.step > 0 ? 'class upgrade' : 'exact class',
    best.fuelOk ? `${Math.round(best.v.fuelLevel)}% fuel` : `only ${Math.round(best.v.fuelLevel)}% fuel for this trip`,
    `${Math.round(best.v.condition)}% condition`,
  ];
  if (best.v.isUsed) parts.push('used unit');
  if (best.offColor) parts.push('off-brand colour');
  return { vehicle: best.v, reason: parts.join(' · ') };
};

/** 4x4 terrain perk: on a highland booking a 4x4 earns 15% more and wears 30% less */
export const TERRAIN_PAYOUT_MULT = 1.15;
export const TERRAIN_WEAR_MULT = 0.7;
export const hasTerrainPerk = (spec: VehicleCatalogItem | undefined, request: { isHighlandRoute?: boolean }): boolean =>
  Boolean(spec && is4x4(spec) && request.isHighlandRoute);
/** Payout after the terrain bonus, rounded to the nearest Rp 1.000 */
export const applyTerrainPayout = (payout: number): number => Math.round((payout * TERRAIN_PAYOUT_MULT) / 1000) * 1000;
/**
 * What this car is paid for the booking before any used or subsidised-fuel cut: the +15% terrain bonus is
 * added for a 4x4 on a highland booking, except on a 4x4-only booking, which already pays it.
 */
export const getTerrainAdjustedPayout = (
  spec: VehicleCatalogItem | undefined,
  request: { isHighlandRoute?: boolean; requires4x4?: boolean; offeredPayout: number }
): number => (hasTerrainPerk(spec, request) && !request.requires4x4 ? applyTerrainPayout(request.offeredPayout) : request.offeredPayout);

/** What the booking would pay per rental day (before any used-car cut) */
export const requestDailyRate = (request: RentalRequest): number =>
  Math.round(request.offeredPayout / Math.max(1, request.durationDays));

export interface TripEconomics {
  payout: number;
  fuelCost: number;
  wearCost: number;
  netProfit: number;
}

/** Rough profit of sending this car on this booking: payout minus fuel and wear */
export const estimateTripEconomics = (
  vehicle: OwnedVehicle,
  request: RentalRequest,
  livery: Livery,
  prices: Record<FuelType, number> = FUEL_PRICE_IDR
): TripEconomics | null => {
  const spec = getCatalogItem(vehicle.catalogId);
  if (!spec) return null;
  const terrain = hasTerrainPerk(spec, request);
  const base = applyFloodBonus(getTerrainAdjustedPayout(spec, request), spec, livery.flooded && !request.isCharityMission);
  const payout = applyOffColorCut(applySubsidizedPayoutCut(applyUsedPayoutCut(base, vehicle), vehicle), vehicle, livery);
  const fuelCost = Math.round(
    (request.distanceKm / spec.fuelConsumptionKmPerLiter) * (request.commercial ? COMMERCIAL_FUEL_MULT : 1) * prices[spec.fuelType] * (getFuelPolicy(vehicle, spec) === 'ron92' ? RON92_PRICE_MULT : 1)
  );
  // Condition lost ≈ km / 140 (× used-car wear); a service point costs about 2.2% of base cost
  const conditionLoss =
    (request.distanceKm / 140) * (request.commercial ? COMMERCIAL_WEAR_MULT : 1) * getAgeMileageWearMultiplier(vehicle) * POWERTRAIN_WEAR_MULT[getPowertrainType(spec)] * (terrain ? TERRAIN_WEAR_MULT : 1) * (isKnocking(vehicle, spec) ? KNOCK_WEAR_MULT : 1);
  const ageFactor = 1 + USED_SERVICE_COST_PER_YEAR * getPenaltyAgeYears(vehicle);
  const wearCost = Math.round(conditionLoss * getRoutineServiceBase(spec) * 0.022 * ageFactor * getMileageServiceMultiplier(getWearKm(vehicle)));
  return { payout, fuelCost, wearCost, netProfit: payout - fuelCost - wearCost };
};

/** Puts the car on the road for this booking. Returns the new fleet; the caller drops the request. */
/* ------------------------------------------------------------------ */
/* Disaster-relief charity mission                                     */
/* ------------------------------------------------------------------ */

/** Hard wait between two relief offers, whatever the event-frequency setting */
export const CHARITY_COOLDOWN_DAYS = 540;
/** If an offer lapses unanswered, the next one can come this many days later instead */
export const CHARITY_RETRY_DAYS = 180;
/** Only players below this reputation are offered one */
export const CHARITY_MAX_REPUTATION = 30;
/** Companies at or above this reputation are offered relief missions too: a CSR campaign instead of a reputation rescue */
export const CHARITY_VOLUNTEER_MIN_REPUTATION = 80;
/** Viral CSR: what a completed high-reputation mission gives */
export const VIRAL_CSR_REPUTATION_TOPUP = 5;
export const VIRAL_BOOST_DAYS = 30;
export const VIRAL_DEMAND_MULT = 1.4;
export const VIRAL_PAYOUT_MULT = 1.2;
/** Share of new requests that come from the SUV / Premium / MPV classes while the halo lasts */
export const VIRAL_CATEGORY_BIAS = 0.5;
/** The next annual PKB payment is this much cheaper once */
export const CSR_TAX_CREDIT_DISCOUNT = 0.25;
/** Corporate Lawyer Retainer: price of each level (index 0 = level 1) */
export const LAWYER_RETAINER_PRICES = [15_000_000, 30_000_000, 55_000_000, 90_000_000, 150_000_000] as const;
export const LAWYER_RETAINER_MAX_LEVEL = LAWYER_RETAINER_PRICES.length;

/** Backdoor PR bribe */
export const BRIBE_COOLDOWN_DAYS = 180;
export const BRIBE_REPUTATION_SWING = 35;
export const BRIBE_BASE_CAUGHT_CHANCE = 0.5;
export const SCANDAL_DAYS = 30;
export const SCANDAL_DEMAND_MULT = 0.6;
export const BRIBE_COST: Record<LegalEntityType, number> = { personal: 15_000_000, cv: 35_000_000, pt: 75_000_000 };
export const BRIBE_FINE: Record<LegalEntityType, number> = { personal: 25_000_000, cv: 50_000_000, pt: 100_000_000 };
export const getBribeCaughtChance = (lawyerLevel: number): number =>
  BRIBE_BASE_CAUGHT_CHANCE - Math.min(LAWYER_RETAINER_MAX_LEVEL, Math.max(0, lawyerLevel)) * 0.01;
export const isScandalActive = (untilDay: number | undefined, currentDay: number): boolean =>
  untilDay !== undefined && currentDay <= untilDay;

// ── Treasury: Deposito Berjangka, Reksadana and the PT's late-game obligations ──

/** Smallest amount for a Deposito or a fund purchase */
export const MIN_INVESTMENT_IDR = 1_000_000;
/** Days of trailing revenue the PT's PPh Badan looks at, and the quarter it is paid over */
const PPH_REVENUE_WINDOW_DAYS = 360;
const PPH_QUARTER_DAYS = 90;
/** Without reaching the revenue threshold, a PT is taxed on profit after this many days */
const PPH_GRADUATION_DAYS = 1080;

const formatRp = (n: number): string => `Rp ${Math.round(n).toLocaleString('id-ID')}`;

/** Principal the Financial Manager has put in; growth and the player's own investments don't count */
export const getFmInvestedTotal = (depositos: DepositoPosition[] = [], holdings: ReksadanaHolding[] = []): number =>
  depositos.filter((d) => d.managedByFm).reduce((sum, d) => sum + d.principal, 0) +
  holdings.filter((h) => h.managedByFm).reduce((sum, h) => sum + h.investedPrincipal, 0);

export const getInvestedTotal = (depositos: DepositoPosition[] = [], holdings: ReksadanaHolding[] = []): number =>
  depositos.reduce((sum, d) => sum + d.principal, 0) + holdings.reduce((sum, h) => sum + h.currentValue, 0);

/** Deposito rate for an entity: Bank Nusantara's base rate plus the entity offset, never below 1% */
export const getDepositoRate = (entity: LegalEntityType, centralRate: number): number =>
  Math.max(0.01, roundRate(centralRate + INVESTMENT_TIERS[entity].depositoRateOffset));

/** A PT with a live Deposito at a bank borrows from that bank 0.5% cheaper */
export const getBackToBackDiscount = (entity: LegalEntityType, depositos: DepositoPosition[] | undefined, bankId: string): number =>
  entity === 'pt' && (depositos ?? []).some((d) => d.bankId === bankId) ? PT_BACK_TO_BACK_LOAN_DISCOUNT : 0;

export const getDepositoPayout = (principal: number, annualRate: number, tenorDays: number) => {
  const gross = Math.round(principal * annualRate * (tenorDays / DAYS_PER_YEAR));
  const tax = Math.round(gross * DEPOSITO_FINAL_TAX_RATE);
  return { gross, tax, net: gross - tax };
};

export const getDepositoBreakPenalty = (principal: number): number => Math.round(principal * DEPOSITO_EARLY_BREAK_PENALTY);

/** Annual growth of each fund type before daily variance */
export const getFundAnnualReturn = (fundType: ReksadanaFundType, centralRate: number): number =>
  fundType === 'money_market' ? Math.max(0, centralRate - 0.005) : Math.max(0, centralRate + 0.012);

export interface TreasuryAdvance {
  cashDelta: number;
  depositos: DepositoPosition[];
  holdings: ReksadanaHolding[];
  ledger: LedgerEntry[];
  notes: string[];
}

/** Pure daily step: matured Depositos pay out, fund NAVs grow, T+1 redemptions settle */
export const advanceTreasury = (
  depositos: DepositoPosition[],
  holdings: ReksadanaHolding[],
  prevDay: number,
  currentDay: number,
  centralRate: number,
  rateRaised: boolean,
  /** The Financial Manager's effect on fund returns */
  manager: HiredFinancialManager | null = null
): TreasuryAdvance => {
  const out: TreasuryAdvance = { cashDelta: 0, depositos: [], holdings: [], ledger: [], notes: [] };
  const bankName = (id: string) => getBank(id)?.name ?? 'bank';

  for (const d of depositos) {
    if (currentDay < d.maturityDay) {
      out.depositos.push(d);
      continue;
    }
    const pay = getDepositoPayout(d.principal, d.annualRate, d.tenorDays);
    out.cashDelta += d.principal + pay.net;
    out.ledger.push({
      id: `led-depo-${currentDay}-${d.id}`,
      day: currentDay,
      type: 'income',
      category: 'investment',
      description: `Time deposit matured · ${bankName(d.bankId)}: interest ${formatRp(pay.gross)} − ${Math.round(DEPOSITO_FINAL_TAX_RATE * 100)}% final tax`,
      amount: pay.net,
    });
    out.notes.push(`Time deposit at ${bankName(d.bankId)} matured: ${formatRp(d.principal)} back plus ${formatRp(pay.net)} interest after tax.`);
  }

  const days = Math.max(1, currentDay - prevDay);
  for (const h of holdings) {
    let value = h.currentValue;
    for (let i = 1; i <= days; i++) {
      const base = (getFundAnnualReturn(h.fundType, centralRate) + getFmFundBonus(manager, h.managedByFm)) / DAYS_PER_YEAR;
      const variance = h.fundType === 'fixed_income' ? (Math.random() - 0.5) * 0.0006 : 0;
      value *= 1 + base + variance;
      // A rate rise knocks fixed-income funds down a little on that day
      if (h.fundType === 'fixed_income' && rateRaised && i === days) value *= 1 - 0.003;
    }
    value = Math.round(value);
    if (h.pendingRedemptionDay !== undefined && currentDay >= h.pendingRedemptionDay) {
      out.cashDelta += value;
      const gain = value - h.investedPrincipal;
      if (gain !== 0) {
        out.ledger.push({
          id: `led-fund-${currentDay}-${h.id}`,
          day: currentDay,
          type: gain > 0 ? 'income' : 'expense',
          category: 'investment',
          description: `${h.fundType === 'money_market' ? 'Money market fund' : 'Fixed income fund'} redeemed · ${bankName(h.bankId)}: ${gain > 0 ? 'gain' : 'loss'}`,
          amount: Math.abs(gain),
        });
      }
      out.notes.push(`Mutual fund at ${bankName(h.bankId)} redeemed: ${formatRp(value)} is in your cash.`);
    } else {
      out.holdings.push({ ...h, currentValue: value });
    }
  }
  return out;
};

/** Which ledger lines count as revenue and operating cost for the PT's PPh Badan */
const OPEX_CATEGORIES: LedgerEntry['category'][] = ['insurance', 'maintenance', 'fuel', 'trip_event', 'tax', 'legal', 'repaint', 'fine', 'payroll', 'rent', 'parking'];
const toDailyFinance = (entries: LedgerEntry[]): Map<number, DailyFinance> => {
  const byDay = new Map<number, DailyFinance>();
  for (const e of entries) {
    const row = byDay.get(e.day) ?? { day: e.day, revenue: 0, opex: 0 };
    if (e.type === 'income' && e.category === 'rental') row.revenue += e.amount;
    else if (e.type === 'expense' && OPEX_CATEGORIES.includes(e.category) && !e.description.startsWith('PPh Badan')) row.opex += e.amount;
    byDay.set(e.day, row);
  }
  return byDay;
};

/** Adds new entries into the rolling 360-day record (older days drop off) */
export const mergeDailyFinance = (existing: DailyFinance[], entries: LedgerEntry[], currentDay: number): DailyFinance[] => {
  const map = new Map<number, DailyFinance>(existing.map((r) => [r.day, { ...r }]));
  for (const [day, add] of toDailyFinance(entries)) {
    const row = map.get(day) ?? { day, revenue: 0, opex: 0 };
    row.revenue += add.revenue;
    row.opex += add.opex;
    map.set(day, row);
  }
  return [...map.values()].filter((r) => r.day > currentDay - PPH_REVENUE_WINDOW_DAYS).sort((a, b) => a.day - b.day);
};

/** PPh Badan status for the finance screen: trailing revenue and whether it is being charged */
export const getPphStatus = (daily: DailyFinance[] | undefined, currentDay: number, ptUpgradedDay: number | undefined) => {
  const rows = (daily ?? []).filter((r) => r.day > currentDay - PPH_REVENUE_WINDOW_DAYS);
  const revenue360 = rows.reduce((s, r) => s + r.revenue, 0);
  const graduated = revenue360 >= PT_UMKM_REVENUE_THRESHOLD_IDR || currentDay - (ptUpgradedDay ?? currentDay) >= PPH_GRADUATION_DAYS;
  return { revenue360, graduated };
};

/** Pure: what a PT owes when the day counters cross a 30 / 90 / 360-day boundary */
export const computePtObligations = (
  prevDay: number,
  currentDay: number,
  fleetSize: number,
  daily: DailyFinance[] | undefined,
  ptUpgradedDay: number | undefined,
  mults: { overhead: number; pph: number } = { overhead: 1, pph: 1 }
): { cashDelta: number; ledger: LedgerEntry[]; notes: string[] } => {
  const out = { cashDelta: 0, ledger: [] as LedgerEntry[], notes: [] as string[] };
  const crossed = (every: number) => Math.floor(currentDay / every) > Math.floor(prevDay / every);
  const push = (id: string, category: LedgerEntry['category'], description: string, amount: number) => {
    if (amount <= 0) return;
    out.cashDelta -= amount;
    out.ledger.push({ id: `led-pt-${id}-${currentDay}`, day: currentDay, type: 'expense', category, description, amount });
  };

  if (crossed(30)) {
    const extraUnits = Math.max(0, fleetSize - 10);
    push('staff', 'legal', `PT staff & pool overhead (${fleetSize} units)`, Math.round((PT_MONTHLY_BASE_OVERHEAD_IDR + extraUnits * PT_MONTHLY_PER_UNIT_OVERHEAD_IDR) * mults.overhead));
  }
  if (crossed(360)) {
    push('insurance', 'legal', `PT commercial all-risk insurance (${fleetSize} units)`, fleetSize * PT_ANNUAL_COMMERCIAL_INSURANCE_IDR);
  }
  if (crossed(PPH_QUARTER_DAYS) && getPphStatus(daily, currentDay, ptUpgradedDay).graduated) {
    const profit = (daily ?? [])
      .filter((r) => r.day > currentDay - PPH_QUARTER_DAYS)
      .reduce((s, r) => s + r.revenue - r.opex, 0);
    if (profit > 0) {
      const tax = Math.round(profit * PT_QUARTERLY_PPH_BADAN_RATE * mults.pph);
      push('pph', 'tax', `PPh Badan: ${Math.round(PT_QUARTERLY_PPH_BADAN_RATE * 100)}% of ${formatRp(profit)} 90-day net profit`, tax);
      out.notes.push(`PPh Badan for the quarter: ${formatRp(tax)}.`);
    }
  }
  return out;
};

/** PT fleets carry all-risk insurance: breakdown and accident bills are halved */
export const PT_INSURANCE_REPAIR_MULT = 0.5;

export const isViralBoostActive = (untilDay: number | undefined, currentDay: number): boolean =>
  untilDay !== undefined && currentDay <= untilDay;
/** Chance per game day that an offer appears once every other rule is met (~1.5%) */
export const CHARITY_DAILY_CHANCE = 0.015;
export const CHARITY_DURATION_DAYS = 30;
export const CHARITY_WEAR_MULT = 1.5;

export type CharityTier = 'regional' | 'remote';

/** Remote relief sites (NTB, NTT, Maluku, Sulawesi, Papua): too far and too rough for anything but a 4x4 */
export interface RemoteSite {
  id: string;
  name: string;
  region: string;
  coords: [number, number];
}
export const REMOTE_SITES = remoteSitesData as unknown as RemoteSite[];

/**
 * Remote missions run two months and pay in reputation only. Most of the trip is ferry and cargo, so the
 * wear is counted on the rough-road share of the distance (rough roads wear a car ~2× faster, about 30% of the
 * distance): the farthest sites (Papua, Palu) still take close to half of the car's condition.
 */
export const REMOTE_CHARITY_DURATION_DAYS = 60;
export const REMOTE_CHARITY_WEAR_MULT = 0.7;
/** Share of relief offers that are remote ones, when the player owns a 4x4 */
export const REMOTE_CHARITY_SHARE = 0.4;
/** Remote missions are fuelled and shipped (ferry, cargo) by the relief agency's logistics: the car burns no fuel of its own */
export const REMOTE_CHARITY_BURNS_FUEL = false;

/** Fuel and logistics the company pays up front when it sends a car */
export const CHARITY_MOBILIZATION_COST: Record<'mpv' | 'suv' | '4x4' | 'remote', number> = {
  mpv: 1_500_000,
  suv: 2_250_000,
  '4x4': 3_000_000,
  remote: 9_000_000,
};
/** Reputation points granted when the car returns */
export const CHARITY_REPUTATION_GAIN: Record<'mpv' | 'suv' | '4x4' | 'remote', number> = {
  mpv: 25,
  suv: 30,
  '4x4': 32,
  remote: 45,
};

/** A car that can do regional relief: an MPV, SUV or 4x4 */
export const isCharityModel = (spec: VehicleCatalogItem): boolean =>
  is4x4(spec) || getBookingClass(spec) === 'mpv' || getBookingClass(spec) === 'suv';

/** Remote sites need a 4x4 with room for the team and supplies (5+ seats) */
export const isRemoteCharityModel = (spec: VehicleCatalogItem): boolean => is4x4(spec) && spec.seats >= 5;

export const getCharityTier = (request: { charityTier?: CharityTier }): CharityTier => request.charityTier ?? 'regional';

/** A car that could do a relief mission, ignoring whether it is free right now */
export const canEverServeCharity = (vehicle: OwnedVehicle): boolean => {
  const spec = getCatalogItem(vehicle.catalogId);
  return Boolean(spec && ((isCharityModel(spec) && spec.seats >= 7) || isRemoteCharityModel(spec)));
};

/** Whether the player owns a car that can take a remote mission */
export const canEverServeRemoteCharity = (vehicle: OwnedVehicle): boolean => {
  const spec = getCatalogItem(vehicle.catalogId);
  return Boolean(spec && isRemoteCharityModel(spec));
};

export const getCharityMobilizationCost = (spec: VehicleCatalogItem, tier: CharityTier = 'regional'): number =>
  CHARITY_MOBILIZATION_COST[tier === 'remote' ? 'remote' : is4x4(spec) ? '4x4' : getBookingClass(spec) === 'suv' ? 'suv' : 'mpv'];

export const getCharityReputationGain = (spec: VehicleCatalogItem, tier: CharityTier = 'regional'): number =>
  CHARITY_REPUTATION_GAIN[tier === 'remote' ? 'remote' : is4x4(spec) ? '4x4' : getBookingClass(spec) === 'suv' ? 'suv' : 'mpv'];

export const getCharityWearMult = (tier: CharityTier): number => (tier === 'remote' ? REMOTE_CHARITY_WEAR_MULT : CHARITY_WEAR_MULT);

/** The relief request itself: unpaid and open for 48 hours. Regional is 30 days; remote is 60 days to a far-off site. */
export const createCharityRequest = (
  now: number,
  cityId: string | null = null,
  tier: CharityTier = 'regional',
  siteId?: string,
  rewardType: 'reputation' | 'viral_csr' = 'reputation'
): RentalRequest => {
  const hubs = hubsOf(cityId);
  // Remote convoys leave from the city's main hub, where the road to the port is mapped
  const origin = tier === 'remote' ? hubs[0] : pickRandom(hubs);
  if (tier === 'remote') {
    const site = REMOTE_SITES.find((x) => x.id === siteId) ?? pickRandom(REMOTE_SITES);
    const route = getRouteInfo(origin.coords, site.coords);
    return {
      id: `charity-${Math.round(now * 60)}`,
      customerName: 'BNPB Remote Area Disaster Relief',
      requiredCategory: '4x4',
      minSeats: 5,
      durationDays: REMOTE_CHARITY_DURATION_DAYS,
      distanceKm: Math.round(route.distanceKm * 2 + REMOTE_CHARITY_DURATION_DAYS * 40),
      offeredPayout: 0,
      expiresInHours: 48,
      originCoords: origin.coords,
      destinationCoords: site.coords,
      destinationLabel: `Remote relief: ${origin.name} → ${site.name}`,
      isCharityMission: true,
      charityTier: 'remote',
      ...(rewardType === 'viral_csr' ? { charityRewardType: 'viral_csr' as const } : {}),
    };
  }
  let destination = pickRandom(hubs);
  while (destination.name === origin.name) destination = pickRandom(hubs);
  const route = getRouteInfo(origin.coords, destination.coords);
  return {
    id: `charity-${Math.round(now * 60)}`,
    customerName: 'BNPB Regional Disaster Relief Logistics',
    requiredCategory: 'mpv',
    minSeats: 7,
    durationDays: CHARITY_DURATION_DAYS,
    distanceKm: Math.round(route.distanceKm * 2 + CHARITY_DURATION_DAYS * 60),
    offeredPayout: 0,
    expiresInHours: 48,
    originCoords: origin.coords,
    destinationCoords: destination.coords,
    destinationLabel: `Relief logistics: ${origin.name} → ${destination.name}`,
    isCharityMission: true,
    charityTier: 'regional',
    ...(rewardType === 'viral_csr' ? { charityRewardType: 'viral_csr' as const } : {}),
  };
};

export const assignVehicleToRequest = (
  fleet: OwnedVehicle[],
  request: RentalRequest,
  vehicleUid: string,
  now: number,
  livery: Livery,
  autoDispatched = false
): OwnedVehicle[] =>
  fleet.map((v) => {
    if (v.uid !== vehicleUid) return v;
    const prep = v.parking?.prepHours ?? 0;
    // A 4x4 on rough roads earns the terrain bonus
    const terrain = hasTerrainPerk(getCatalogItem(v.catalogId), request);
    const spec = getCatalogItem(v.catalogId);
    const rate = applyFloodBonus(getTerrainAdjustedPayout(spec, request), spec, livery.flooded && !request.isCharityMission);
    return {
          ...v,
          status: 'rented' as const,
          // The booking's rate is unchanged by a class upgrade; only used cars earn a cut
          activeRental: {
            ...createActiveRental(request, now),
            payout: applyOffColorCut(applySubsidizedPayoutCut(applyUsedPayoutCut(rate, v), v), v, livery),
            ...(terrain ? { terrainBonus: true } : {}),
            ...(request.requires4x4 ? { requires4x4: true } : {}),
            startCondition: v.condition,
            ...(prep > 0 ? { prepHoursLeft: prep, endsAtHour: roundToMinute(now + request.durationDays * HOURS_PER_DAY + prep) } : {}),
            ...(request.isHighlandRoute ? { highland: true } : {}),
            ...(livery.flooded && isFloodVulnerable(spec) ? { floodRisk: true } : {}),
            ...(request.isSpecialCharter
              ? { isSpecialCharter: true, requiresIceOnly: request.requiresIceOnly, requiresManual: request.requiresManual, powertrainRule: request.powertrainRule, charterTheme: request.charterTheme, requiresNewUnit: request.requiresNewUnit, minListPrice: request.minListPrice, charterValue: request.offeredPayout }
              : {}),
            ...(request.commercial && spec ? { commercial: { ...request.commercial, enclosed: getFreightProfile(spec)?.enclosed ?? true } } : {}),
            ...(autoDispatched ? { autoDispatched: true } : {}),
            ...(request.isCharityMission ? { isCharityMission: true, charityTier: getCharityTier(request), ...(request.charityRewardType === 'viral_csr' ? { charityRewardType: 'viral_csr' as const } : {}) } : {}),
          },
        };
  });

export const AUTO_DISPATCH_PRICES: Record<1 | 2 | 3 | 4, number> = {
  1: 15_000_000,
  2: 45_000_000,
  3: 120_000_000,
  4: 250_000_000,
};

/** Reaction window the player gets to reject an auto-dispatch pick (real seconds at 1x) */
export const AUTO_DISPATCH_WINDOW_SEC: [number, number] = [5, 10];
const REAL_SECONDS_PER_GAME_HOUR = 1.5;

export const DEFAULT_UPGRADES: UpgradesState = {
  gpsTracker: false,
  autoDispatchLevel: 0,
  autoDispatchMode: 0,
  autoDispatchEnabled: false,
  allowAutoClassUpgrade: false,
  classUpgradeMinRateRatio: 0.75,
  roadsideAssistanceLevel: 0,
  activeUtilityDispatches: [],
  legalCounselLevel: 0,
  lawyerLevel: 0,
  inHouseMechanicLevel: 0,
  mechanicNextPayDay: 0,
  autoRefuelEnabled: true,
  autoRefuelSubsidized: false,
  autoRefuelSubsidizedDiesel: false,
  autoRefuelOnlyAtNormalPrice: false,
  autoRepairEnabled: true,
  mechanicThreshold: 50,
  autoHalfOverhaulEnabled: true,
  autoHalfOverhaulThresholdPct: 25,
};

/** The auto-dispatch level that is actually running (0 = off) */
export const getActiveAutoLevel = (u: UpgradesState): 0 | 1 | 2 | 3 | 4 =>
  u.autoDispatchEnabled && u.autoDispatchLevel > 0
    ? (Math.min(u.autoDispatchLevel, u.autoDispatchMode || u.autoDispatchLevel) as 1 | 2 | 3 | 4)
    : 0;

/** Level 2 and 3 are pickier about the state of the car */
const levelThresholds = (level: 1 | 2 | 3): { cond: number; fuel: number } =>
  level === 1 ? { cond: MIN_DISPATCH_CONDITION, fuel: MIN_DISPATCH_FUEL } : { cond: 40, fuel: 35 };

/** Remaining real seconds before an auto-dispatch fires, at the current speed */
export const autoDispatchSecondsLeft = (request: RentalRequest, now: number, speed: number): number | null => {
  if (!request.autoDispatch) return null;
  const hours = Math.max(0, request.autoDispatch.dispatchAtHour - now);
  return Math.ceil((hours * REAL_SECONDS_PER_GAME_HOUR) / Math.max(speed, 0.5));
};

const hashFraction = (text: string): number => {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return (h % 1000) / 1000;
};

/** Picks the car auto-dispatch would send for one booking, or null to leave it to the player */
/**
 * A higher-class car may take a lower-class booking only if the booking's daily rate is at least
 * `minRateRatio` of that car's normal daily rate, and the trip still earns a profit.
 */
export const isWorthUpgrading = (
  vehicle: OwnedVehicle,
  request: RentalRequest,
  minRateRatio: number,
  prices: Record<FuelType, number>,
  livery: Livery
): boolean => {
  const spec = getCatalogItem(vehicle.catalogId);
  if (!spec || !isClassUpgrade(spec, request)) return false;
  const terrainMult = hasTerrainPerk(spec, request) && !request.requires4x4 ? TERRAIN_PAYOUT_MULT : 1;
  if (requestDailyRate(request) * terrainMult < spec.baseDailyRate * minRateRatio) return false;
  const eco = estimateTripEconomics(vehicle, request, livery, prices);
  return Boolean(eco && eco.netProfit > 0);
};

const pickAutoVehicle = (
  level: 1 | 2 | 3,
  request: RentalRequest,
  candidates: OwnedVehicle[],
  allowUpgrade: boolean,
  prices: Record<FuelType, number>,
  livery: Livery,
  fuelMult = 1,
  minRateRatio = 0.75
): OwnedVehicle | null => {
  const { cond, fuel } = levelThresholds(level);
  const fits = candidates.filter((v) => canFulfillRequest(v, request, livery, cond, fuel));
  const specOf = (v: OwnedVehicle) => getCatalogItem(v.catalogId)!;

  // Freight: any suitable truck, then the healthiest (level 3: the one that earns most)
  if (request.commercial) {
    if (level === 3) {
      const ranked = fits
        .map((v) => ({ v, eco: estimateTripEconomics(v, request, livery, prices) }))
        .filter((x) => x.eco && x.eco.netProfit > 0 && estimateTripFuelNeedPercent(specOf(x.v), request, fuelMult) <= x.v.fuelLevel - 3)
        .sort((a, b) => b.eco!.netProfit - a.eco!.netProfit);
      return ranked[0]?.v ?? null;
    }
    return level === 1 ? (fits[0] ?? null) : (fits.reduce<OwnedVehicle | null>((a, b) => (!a || b.condition > a.condition ? b : a), null));
  }

  if (level === 1) {
    // Blind: first car that can legally take it, class and margin ignored
    return fits[0] ?? null;
  }

  const exact = fits.filter((v) => getBookingClass(specOf(v)) === request.requiredCategory);

  if (level === 2) {
    if (exact.length > 0) return exact.reduce((a, b) => (b.condition > a.condition ? b : a));
    if (!allowUpgrade) return null;
    // Smallest step up, healthiest car in that class, as long as the booking pays enough for it
    const upgrades = fits.filter((v) => isWorthUpgrading(v, request, minRateRatio, prices, livery));
    if (upgrades.length === 0) return null;
    const nearestRank = Math.min(...upgrades.map((v) => CLASS_RANK[getBookingClass(specOf(v))]));
    return upgrades
      .filter((v) => CLASS_RANK[getBookingClass(specOf(v))] === nearestRank)
      .reduce((a, b) => (b.condition > a.condition ? b : a));
  }

  // Level 3: best profit after fuel and wear; an upgrade must also pass the minimum-rate rule
  let best: { v: OwnedVehicle; net: number } | null = null;
  for (const v of fits) {
    const spec = specOf(v);
    const upgrade = isClassUpgrade(spec, request);
    if (upgrade && !allowUpgrade) continue;
    const eco = estimateTripEconomics(v, request, livery, prices);
    if (!eco || eco.netProfit <= 0) continue;
    // Don't send a car that would run dry on the road
    if (estimateTripFuelNeedPercent(spec, request, fuelMult) > v.fuelLevel - 3) continue;
    // A 4x4 on a highland booking earns its keep (+15% pay, 30% less wear), so the minimum-rate rule doesn't apply
    if (upgrade && !hasTerrainPerk(spec, request) && !isWorthUpgrading(v, request, minRateRatio, prices, livery)) continue;
    if (!best || eco.netProfit > best.net) best = { v, net: eco.netProfit };
  }
  return best?.v ?? null;
};

/** Auto-dispatch won't gamble a low car without All Risk on flooded streets */
const autoDispatchAvoids = (vehicle: OwnedVehicle, livery: Livery): boolean =>
  Boolean(livery.flooded) && isFloodVulnerable(getCatalogItem(vehicle.catalogId)) && getInsurance(vehicle) !== 'all_risk';

/**
 * Auto-dispatch: sends queued picks whose reaction window has passed, then queues picks for
 * bookings that have none. The window lets the player reject a pick or dispatch by hand first.
 */
export const runAutoDispatch = (
  fleet: OwnedVehicle[],
  requests: RentalRequest[],
  upgrades: UpgradesState,
  now: number,
  speed: number,
  prices: Record<FuelType, number>,
  livery: Livery,
  fuelMult = 1
): { fleet: OwnedVehicle[]; requests: RentalRequest[] } => {
  const activeLevel = getActiveAutoLevel(upgrades);
  // Level 4 books exactly like level 3; its extra is the VIP concierge (runAutoVipDispatch)
  const level = Math.min(activeLevel, 3) as 0 | 1 | 2 | 3;
  if (level === 0) {
    // Switched off or never bought: drop any pick that was still counting down
    return requests.some((r) => r.autoDispatch)
      ? { fleet, requests: requests.map((r) => (r.autoDispatch ? { ...r, autoDispatch: undefined } : r)) }
      : { fleet, requests };
  }

  let nextFleet = fleet;
  const remaining: RentalRequest[] = [];

  // 1. Fire picks whose window is over (if the car is still a valid choice)
  for (const req of requests) {
    const pick = req.autoDispatch;
    if (pick && now >= pick.dispatchAtHour) {
      const vehicle = nextFleet.find((v) => v.uid === pick.vehicleUid);
      const { cond, fuel } = levelThresholds(pick.level);
      if (vehicle && !vehicle.reservedForManual && !autoDispatchAvoids(vehicle, livery) && !(req.isSpecialCharter && level < 2) && canFulfillRequest(vehicle, req, livery, cond, fuel)) {
        nextFleet = assignVehicleToRequest(nextFleet, req, pick.vehicleUid, now, livery, true);
        continue; // booking is taken
      }
      remaining.push({ ...req, autoDispatch: undefined });
    } else {
      remaining.push(req);
    }
  }

  // 2. Queue new picks. Cars already promised to another booking are off the table.
  const reserved = new Set(remaining.map((r) => r.autoDispatch?.vehicleUid).filter((u): u is string => Boolean(u)));
  const order =
    level === 3
      ? [...remaining].sort((a, b) => {
          const ua = a.expiresInHours <= 6 ? 0 : 1;
          const ub = b.expiresInHours <= 6 ? 0 : 1;
          return ua - ub || (ua === 0 ? a.expiresInHours - b.expiresInHours : b.offeredPayout - a.offeredPayout);
        })
      : remaining;

  const queued = new Map<string, RentalRequest>();
  for (const req of order) {
    if (req.autoDispatch || req.autoDispatchRejected || req.isCharityMission) continue;
    // The basic dispatcher is not trusted with charter contracts
    if (req.isSpecialCharter && level < 2) continue;
    const idle = nextFleet.filter((v) => v.status === 'idle' && !v.reservedForManual && !reserved.has(v.uid) && !autoDispatchAvoids(v, livery));
    const vehicle = pickAutoVehicle(level, req, idle, upgrades.allowAutoClassUpgrade, prices, livery, fuelMult, upgrades.classUpgradeMinRateRatio ?? 0.75);
    if (!vehicle) continue;
    const spec = getCatalogItem(vehicle.catalogId)!;
    const windowSec =
      AUTO_DISPATCH_WINDOW_SEC[0] + hashFraction(req.id) * (AUTO_DISPATCH_WINDOW_SEC[1] - AUTO_DISPATCH_WINDOW_SEC[0]);
    // Real seconds → game hours at the current speed, but never longer than most of the booking's life
    const hours = Math.min(
      (windowSec * Math.max(speed, 0.5)) / REAL_SECONDS_PER_GAME_HOUR,
      Math.max(TICK_HOURS, req.expiresInHours * 0.6)
    );
    reserved.add(vehicle.uid);
    queued.set(req.id, {
      ...req,
      autoDispatch: {
        vehicleUid: vehicle.uid,
        dispatchAtHour: roundToMinute(now + Math.max(TICK_HOURS, hours)),
        level,
        classUpgrade: isClassUpgrade(spec, req),
      },
    });
  }

  return { fleet: nextFleet, requests: remaining.map((r) => queued.get(r.id) ?? r) };
};

/* ------------------------------------------------------------------ */
/* VIP bookings and legal cases                                        */
/* ------------------------------------------------------------------ */

export const VIP_MIN_REPUTATION = 85;
export const VIP_MIN_CONDITION = 90;
export const VIP_MIN_FUEL = 90;
export const VIP_MIN_LIST_PRICE = 2_000_000_000;
/** Roadside delays beyond this many hours ruin the job */
export const VIP_DELAY_GRACE_HOURS = 2;
/** An accepted job whose car isn't on the road this long after pickup time is a no-show */
export const VIP_NO_SHOW_GRACE_HOURS = 2;
/** Sending a car opens this many hours before the pickup time */
export const VIP_DISPATCH_OPENS_HOURS_BEFORE = 6;
export const VIP_FAILURE_REPUTATION = 15;
export const VIP_SUCCESS_REPUTATION = 3;
/** A substitute car for a company without a flagship: share of the pay, and reputation docked on a clean finish */
export const VIP_SUBSTITUTE_PAYOUT_MULT = 0.25;
export const VIP_SUBSTITUTE_REPUTATION = 10;
/** Applied on top of the base VIP rate card */
export const VIP_PAYOUT_MULT = 3;
const VIP_MAX_OPEN = 3;
const VIP_RANDOM_PER_DAY: Record<EventFrequency, number> = { off: 0, rare: 0.03, normal: 0.06, often: 0.12 };
/** Outside August, surprise offers come at this share of the base rate. Dated occasions are unaffected. */
const VIP_REGULAR_DAY_RATE_MULT = 0.5;

/** Legal Counsel upgrade tiers */
export const LEGAL_TIERS: Record<1 | 2 | 3, { price: number; chanceMult: number; settleMult: number; winChance: number }> = {
  1: { price: 30_000_000, chanceMult: 0.75, settleMult: 0.75, winChance: 0.5 },
  2: { price: 80_000_000, chanceMult: 0.5, settleMult: 0.5, winChance: 0.65 },
  3: { price: 200_000_000, chanceMult: 0.3, settleMult: 0.3, winChance: 0.8 },
};
const NO_LAWYER = { chanceMult: 1, settleMult: 1, winChance: 0.35 };
export const getLegalTier = (level: number) => (level >= 1 && level <= 3 ? LEGAL_TIERS[level as 1 | 2 | 3] : NO_LAWYER);

/** Chance that a failed job ends in a lawsuit, before any lawyer */
export const LAWSUIT_BASE_CHANCE: Record<VipClientType, number> = { government: 0.7, celebrity: 0.7 };
export const LAWSUIT_DECISION_HOURS = 48;
/** Settlement is this many times the job's payout, before any lawyer */
const LAWSUIT_PAYOUT_MULT = 2;

/** Chance a failed job is taken to court: Legal Counsel scales it down, each Lawyer Retainer level takes off 1% more */
export const getVipLawsuitChance = (clientType: VipClientType, legalLevel: number, lawyerLevel = 0): number =>
  Math.max(0, LAWSUIT_BASE_CHANCE[clientType] * getLegalTier(legalLevel).chanceMult - Math.min(LAWYER_RETAINER_MAX_LEVEL, Math.max(0, lawyerLevel)) * 0.01);

/** Rough size of a lawsuit for a job, shown to the player before they accept */
export const estimateLawsuitSettlement = (payout: number, legalLevel: number): number =>
  roundTo(payout * LAWSUIT_PAYOUT_MULT * getLegalTier(legalLevel).settleMult, 500_000);

/** Can this car do this VIP job? Flagship Special cars only, new, in top shape and in the company livery. */
export const canServeVip = (vehicle: OwnedVehicle, booking: VipBooking, livery: Livery): boolean => {
  const spec = getCatalogItem(vehicle.catalogId);
  return Boolean(
    spec &&
      vehicle.status === 'idle' &&
      !vehicle.isUsed &&
      !isOffColor(vehicle, livery.companyColor) &&
      getTier(spec) === 'special' &&
      meetsPowertrainRule(spec, booking.powertrainRule) &&
      spec.buyPrice >= booking.minListPrice &&
      spec.seats >= booking.minSeats &&
      vehicle.condition >= VIP_MIN_CONDITION &&
      vehicle.fuelLevel >= VIP_MIN_FUEL
  );
};

/**
 * Does the company own a car of this job's tier, whatever state it is in right now? Servicing, refuelling,
 * respraying or waiting can make such a car ready. A used unit never counts: VIP clients only take new ones.
 */
export const ownsQualifiedVipCar = (fleet: OwnedVehicle[], booking: VipBooking): boolean =>
  fleet.some((v) => {
    const spec = getCatalogItem(v.catalogId);
    return Boolean(
      spec &&
        !v.isUsed &&
        getTier(spec) === 'special' &&
        spec.buyPrice >= booking.minListPrice &&
        spec.seats >= booking.minSeats &&
        meetsPowertrainRule(spec, booking.powertrainRule)
    );
  });

/** Is a car of that tier free to be sent in the state the client expects? */
export const hasReadyVipCar = (fleet: OwnedVehicle[], booking: VipBooking, livery: Livery): boolean =>
  fleet.some((v) => canServeVip(v, booking, livery));

/** Can this car stand in? Anything but an LCGC, with the seats, in the company livery and fit to dispatch */
export const canSubstituteVip = (vehicle: OwnedVehicle, booking: VipBooking, livery: Livery): boolean => {
  const spec = getCatalogItem(vehicle.catalogId);
  return Boolean(
    spec &&
      vehicle.status === 'idle' &&
      spec.category !== 'lcgc' &&
      spec.seats >= booking.minSeats &&
      !isOffColor(vehicle, livery.companyColor) &&
      vehicle.condition >= MIN_DISPATCH_CONDITION &&
      vehicle.fuelLevel >= MIN_DISPATCH_FUEL
  );
};

/** The cars that may be sent: qualifying ones, or substitutes only while the company owns none of that tier */
export const getVipDispatchOptions = (
  fleet: OwnedVehicle[],
  booking: VipBooking,
  livery: Livery
): { vehicles: OwnedVehicle[]; substitute: boolean } => {
  const substitute = !ownsQualifiedVipCar(fleet, booking);
  return { vehicles: fleet.filter((v) => (substitute ? canSubstituteVip : canServeVip)(v, booking, livery)), substitute };
};

/** The trip for a VIP booking, as a full job or a quarter-pay substitute */
export const createVipRental = (booking: VipBooking, now: number, substitute = false): ActiveRental => ({
  ...createActiveRental(vipBookingToRequest(booking), now),
  vip: vipInfoFor(booking),
  ...(substitute ? { isVipSubstitute: true, payout: Math.round(booking.payout * VIP_SUBSTITUTE_PAYOUT_MULT) } : {}),
});

/** Where a VIP booking's dispatch window stands */
/**
 * Auto-dispatch level 4 (VIP concierge): when the sending window of an accepted VIP job is open,
 * sends a qualifying car by itself. Cars the player reserved come first (healthiest one),
 * then any other qualifying idle car so the job is not lost.
 */
export const runAutoVipDispatch = (
  fleet: OwnedVehicle[],
  bookings: VipBooking[],
  upgrades: UpgradesState,
  now: number,
  livery: Livery
): { fleet: OwnedVehicle[]; bookings: VipBooking[]; notes: string[] } => {
  if (getActiveAutoLevel(upgrades) < 4) return { fleet, bookings, notes: [] };
  let nextFleet = fleet;
  const left: VipBooking[] = [];
  const notes: string[] = [];
  const open = [...bookings]
    .filter((b) => b.status === 'accepted' && getVipWindow(b, now) === 'open')
    .sort((a, b) => a.pickupHour - b.pickupHour);
  const taken = new Set<string>();
  for (const booking of open) {
    const fits = nextFleet.filter((v) => canServeVip(v, booking, livery));
    const best = (list: OwnedVehicle[]) => list.reduce<OwnedVehicle | null>((a, v) => (!a || v.condition > a.condition ? v : a), null);
    const car = best(fits.filter((v) => v.reservedForManual)) ?? best(fits);
    if (!car) continue;
    const rental = createVipRental(booking, now);
    nextFleet = nextFleet.map((v) => (v.uid === car.uid ? { ...v, status: 'rented' as const, activeRental: rental } : v));
    taken.add(booking.id);
    notes.push(`VIP concierge sent ${car.plateNumber} for ${booking.clientName}.`);
  }
  for (const b of bookings) if (!taken.has(b.id)) left.push(b);
  return { fleet: nextFleet, bookings: left, notes };
};

export const getVipWindow = (booking: VipBooking, now: number): 'early' | 'open' | 'missed' => {
  if (now < booking.pickupHour - VIP_DISPATCH_OPENS_HOURS_BEFORE) return 'early';
  if (now > booking.pickupHour + VIP_NO_SHOW_GRACE_HOURS) return 'missed';
  return 'open';
};

interface VipTemplate {
  /** Government jobs: the office is the client, always shown as written */
  clientName?: string;
  /** Celebrity jobs: which name generator gives each booking its own client */
  nameKind?: 'individual' | 'company';
  title: string;
  clientType: VipClientType;
  description: string;
  /** Fixed yearly date (month is 1-12). Missing = can come up at random. */
  month?: number;
  day?: number;
  /** Only comes up at random in the run-up to this occasion */
  season?: 'independence';
  /** Green occasions: the client only accepts this kind of drivetrain */
  powertrainRule?: PowertrainRule;
}

const VIP_TEMPLATES: VipTemplate[] = [
  { title: 'Earth Day gala', clientType: 'celebrity', nameKind: 'company', description: 'Guests of honour arrive without tailpipe fumes.', month: 4, day: 22, powertrainRule: 'ev' },
  { title: 'World Environment Day summit', clientType: 'government', clientName: 'Environment ministry protocol', description: 'Delegates are driven to the summit in zero-emission cars.', month: 6, day: 5, powertrainRule: 'ev' },
  { title: 'Foreign President state visit', clientType: 'government', clientName: 'Palace protocol team', description: 'The visiting delegation asks for a low-emission flagship.', powertrainRule: 'electrified' },
  { title: 'Energy transition summit', clientType: 'government', clientName: 'Energy ministry protocol', description: 'Ministers attend a clean energy summit.', powertrainRule: 'ev' },
  { title: 'Climate ambassador tour', clientType: 'celebrity', nameKind: 'individual', description: 'A campaign face will only be seen in an electrified car.', powertrainRule: 'electrified' },
  { title: 'Independence Day state ceremony', clientType: 'government', clientName: 'State protocol office', description: 'Transport for a senior official to the 17 August ceremony.', month: 8, day: 17 },
  { title: 'Presidential reception', clientType: 'government', clientName: 'Palace protocol team', description: 'A reception guest needs a flagship car for the whole event.', month: 10, day: 20 },
  { title: 'MotoGP weekend VIP transport', clientType: 'celebrity', nameKind: 'company', description: 'Sponsor guests need a statement car for the race weekend.', month: 9, day: 28 },
  { title: 'Film festival red carpet', clientType: 'celebrity', nameKind: 'individual', description: 'A nominated actor arrives on the red carpet.', month: 11, day: 20 },
  { title: 'New Year’s Eve gala', clientType: 'celebrity', nameKind: 'company', description: 'Guests of honour need a car for the big night.', month: 12, day: 31 },
  { title: 'Independence Day embassy reception', clientType: 'government', clientName: 'An embassy’s protocol office', description: 'Ambassadors and guests arrive for the Independence Day reception.', season: 'independence' },
  { title: 'Veterans’ honour ceremony', clientType: 'government', clientName: 'A veterans’ association', description: 'Senior guests are driven to the 17 August honour ceremony.', season: 'independence' },
  { title: 'Merdeka concert guest transport', clientType: 'celebrity', nameKind: 'company', description: 'Headline artists arrive for the Independence Day concert.', season: 'independence' },
  { title: 'Flag-raising ceremony guests', clientType: 'government', clientName: 'A regional protocol office', description: 'Dignitaries need a flagship car for the flag-raising events.', season: 'independence' },
  { title: 'Ministerial working visit', clientType: 'government', clientName: 'A ministry’s protocol office', description: 'A minister tours several sites over a few days.' },
  { title: 'Foreign state guest visit', clientType: 'government', clientName: 'Foreign affairs protocol', description: 'A visiting delegation needs a flagship car with a driver.' },
  { title: 'Celebrity wedding', clientType: 'celebrity', nameKind: 'individual', description: 'The couple wants a flagship car for the big day.' },
  { title: 'Music awards after-party', clientType: 'celebrity', nameKind: 'individual', description: 'Arrive in style at the awards and the after-party.' },
  { title: 'Film location shoot', clientType: 'celebrity', nameKind: 'company', description: 'A hero car for a multi-day shoot around Jakarta.' },
];

/**
 * August is VIP season: offers come more often, most of all in the week around 17 August,
 * when several clients can be asking at once.
 */
export const getVipSeason = (now: number): { rateMult: number; maxOpen: number; august: boolean } => {
  const d = getGameDate(now);
  if (d.getUTCMonth() !== 7) return { rateMult: VIP_REGULAR_DAY_RATE_MULT, maxOpen: VIP_MAX_OPEN, august: false };
  const day = d.getUTCDate();
  if (day >= 8 && day <= 20) return { rateMult: 8, maxOpen: 6, august: true };
  return { rateMult: 2.5, maxOpen: VIP_MAX_OPEN + 1, august: true };
};

const createVipBooking = (
  template: VipTemplate,
  now: number,
  pickupHour: number,
  id: string,
  cityId: string | null = null
): VipBooking => {
  const hubs = hubsOf(cityId);
  const origin = pickRandom(hubs);
  let destination = pickRandom(hubs);
  while (destination.name === origin.name) destination = pickRandom(hubs);
  const durationDays = template.clientType === 'government' ? randomBetween(1, 3) : randomBetween(1, 2);
  const route = getRouteInfo(origin.coords, destination.coords);
  return {
    id,
    title: template.title,
    clientName:
      template.clientName ?? (template.nameKind === 'company' ? generateCompanyCustomerName() : generateIndividualCustomerName()),
    clientType: template.clientType,
    description: template.description,
    announcedAtHour: now,
    pickupHour,
    durationDays,
    // Government wants room for an aide; celebrities will take a two-seater
    minSeats: template.clientType === 'government' ? 4 : 2,
    minListPrice: VIP_MIN_LIST_PRICE,
    ...(template.powertrainRule ? { powertrainRule: template.powertrainRule } : {}),
    payout: (randomBetween(11, 14) * durationDays + 8) * 1_000_000 * VIP_PAYOUT_MULT,
    originCoords: origin.coords,
    destinationCoords: destination.coords,
    destinationLabel: `${origin.name} → ${destination.name}`,
    distanceKm: Math.round(route.distanceKm * 2 + durationDays * 60),
    status: 'announced',
  };
};

/** A random VIP offer picking up in about a day and a half (used by the cheat tools) */
export const createRandomVipBooking = (now: number, cityId: string | null = null): VipBooking => {
  const t = pickRandom(VIP_TEMPLATES.filter((x) => x.month === undefined));
  return createVipBooking(t, now, roundToMinute(now + 36), `vip-${Math.round(now * 60)}-${Math.random().toString(36).slice(2, 5)}`, cityId);
};

/** The booking as the ordinary request the trip engine understands */
export const vipBookingToRequest = (booking: VipBooking): RentalRequest => ({
  id: booking.id,
  customerName: booking.clientName,
  requiredCategory: 'special',
  minSeats: booking.minSeats,
  durationDays: booking.durationDays,
  distanceKm: booking.distanceKm,
  offeredPayout: booking.payout,
  expiresInHours: 0,
  originCoords: booking.originCoords,
  destinationCoords: booking.destinationCoords,
  destinationLabel: booking.destinationLabel,
});

export const vipInfoFor = (booking: VipBooking): VipRentalInfo => ({
  title: booking.title,
  clientName: booking.clientName,
  clientType: booking.clientType,
  payout: booking.payout,
  delayHours: 0,
});

/** Rolls whether a failed job turns into a lawsuit, and how large it is */
export const rollLawsuit = (
  job: { title: string; clientName: string; clientType: VipClientType; payout: number },
  now: number,
  legalLevel: number,
  lawyerLevel = 0
): LegalCase | null => {
  const tier = getLegalTier(legalLevel);
  if (Math.random() >= getVipLawsuitChance(job.clientType, legalLevel, lawyerLevel)) return null;
  const settlement = estimateLawsuitSettlement(job.payout, legalLevel);
  return {
    id: `case-${Math.round(now * 60)}-${Math.random().toString(36).slice(2, 6)}`,
    title: job.title,
    clientName: job.clientName,
    createdHour: now,
    dueHour: roundToMinute(now + LAWSUIT_DECISION_HOURS),
    settlement,
    fightWinChance: tier.winChance,
  };
};

/** Pays or fights a lawsuit. Pure: returns the new state. */
export const resolveLegalCase = (
  state: GameState,
  caseId: string,
  choice: 'settle' | 'fight'
): { ok: true; state: GameState; won?: boolean } | { ok: false; error: string } => {
  const legal = (state.legalCases ?? []).find((c) => c.id === caseId);
  if (!legal) return { ok: false, error: 'This case is already closed.' };
  const day = getCurrentDay(state.totalHoursElapsed);

  let cost = 0;
  let repDelta = 0;
  let won: boolean | undefined;
  let text: string;
  if (choice === 'settle') {
    cost = legal.settlement;
    text = `Settled: ${legal.title}`;
  } else {
    won = Math.random() < legal.fightWinChance;
    if (won) {
      text = `Won in court: ${legal.title}`;
    } else {
      cost = legal.settlement * 2;
      repDelta = -3;
      text = `Lost in court: ${legal.title}`;
    }
  }

  const ledger = [...state.ledger];
  if (cost > 0) {
    ledger.unshift({
      id: `led-legal-${Date.now()}-${legal.id}`,
      day,
      type: 'expense',
      category: 'legal',
      description: `${text} (${legal.clientName})`,
      amount: cost,
    });
  }
  return {
    ok: true,
    won,
    state: {
      ...state,
      cash: state.cash - cost,
      ...(repDelta !== 0 ? applyReputation(state, 'b2b', repDelta) : {}),
      legalCases: state.legalCases.filter((c) => c.id !== caseId),
      ledger: ledger.slice(0, 200),
      activityLog: [
        { id: `act-legal-${Math.round(state.totalHoursElapsed * 60)}-${legal.id}`, hour: state.totalHoursElapsed, text },
        ...(state.activityLog ?? []),
      ].slice(0, 20),
    },
  };
};

/** Penalties for a failed VIP job. The caller applies them to cash/reputation/state. */
const vipFailure = (
  job: { title: string; clientName: string; clientType: VipClientType; payout: number },
  now: number,
  legalLevel: number,
  reason: string,
  lawyerLevel = 0
): { reputationDelta: number; lawsuit: LegalCase | null; note: string } => {
  const lawsuit = rollLawsuit(job, now, legalLevel, lawyerLevel);
  return {
    reputationDelta: -VIP_FAILURE_REPUTATION,
    lawsuit,
    note: `VIP job failed (${job.title}): ${reason}. −${VIP_FAILURE_REPUTATION} reputation${lawsuit ? ', and the client is suing' : ''}.`,
  };
};

interface VipAdvance {
  bookings: VipBooking[];
  cases: LegalCase[];
  reputationDelta: number;
  cashDelta: number;
  ledger: LedgerEntry[];
  notes: string[];
  /** A new lawsuit or failure the player should look at */
  needsAttention: boolean;
}

/** Expires offers, fails no-shows, settles ignored lawsuits and announces new VIP jobs */
const advanceVip = (
  bookings: VipBooking[],
  cases: LegalCase[],
  prev: number,
  now: number,
  frequency: EventFrequency,
  reputation: number,
  legalLevel: number,
  cityId: string | null = null,
  scandal = false,
  lawyerLevel = 0
): VipAdvance => {
  const out: VipAdvance = { bookings: [], cases: [...cases], reputationDelta: 0, cashDelta: 0, ledger: [], notes: [], needsAttention: false };
  const day = getCurrentDay(now);

  for (const b of bookings) {
    if (b.status === 'announced' && now >= b.pickupHour) {
      out.notes.push(`The VIP offer "${b.title}" lapsed because it wasn't accepted in time.`);
      continue;
    }
    if (b.status === 'accepted' && now > b.pickupHour + VIP_NO_SHOW_GRACE_HOURS) {
      const f = vipFailure(b, now, legalLevel, 'no car arrived at the pickup time', lawyerLevel);
      out.reputationDelta += f.reputationDelta;
      out.notes.push(f.note);
      if (f.lawsuit) out.cases.push(f.lawsuit);
      out.needsAttention = true;
      continue;
    }
    out.bookings.push(b);
  }

  // Lawsuits left alone for two days are settled by the lawyers
  out.cases = out.cases.filter((c) => {
    if (now < c.dueHour) return true;
    out.cashDelta -= c.settlement;
    out.ledger.push({
      id: `led-legal-${Math.round(now * 60)}-${c.id}`,
      day,
      type: 'expense',
      category: 'legal',
      description: `Settled automatically: ${c.title} (${c.clientName})`,
      amount: c.settlement,
    });
    out.notes.push(`The lawsuit over "${c.title}" was settled automatically for Rp ${c.settlement.toLocaleString('id-ID')}.`);
    return false;
  });

  const season = getVipSeason(now);

  // New offers need reputation and the events setting to allow them
  const repNow = reputation + out.reputationDelta;
  if (frequency !== 'off' && !scandal && repNow >= VIP_MIN_REPUTATION) {
    if (Math.floor(prev / HOURS_PER_DAY) < Math.floor(now / HOURS_PER_DAY)) {
      // Dated occasions are announced three days ahead
      const target = new Date(getGameDate(now).getTime() + 3 * 24 * 3_600_000);
      for (const t of VIP_TEMPLATES) {
        if (t.month === target.getUTCMonth() + 1 && t.day === target.getUTCDate()) {
          const id = `vip-${t.month}-${t.day}-${target.getUTCFullYear()}`;
          if (out.bookings.some((b) => b.id === id)) continue;
          const pickupHour =
            (Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate(), 8) - GAME_EPOCH_UTC_MS) / 3_600_000;
          out.bookings.push(createVipBooking(t, now, pickupHour, id, cityId));
          out.notes.push(`New VIP offer: ${t.title}.`);
        }
      }
    }
    if (
      out.bookings.length < season.maxOpen - 1 &&
      Math.random() <
        perStep(
          (VIP_RANDOM_PER_DAY[frequency] * season.rateMult * getCityOrNeutral(cityId).vipOfferRateMultiplier) / HOURS_PER_DAY,
          now - prev
        )
    ) {
      // In August the run-up to 17 August brings its own jobs, alongside the usual ones
      const general = VIP_TEMPLATES.filter((t) => t.month === undefined && !t.season);
      const seasonal = VIP_TEMPLATES.filter((t) => t.season === 'independence');
      // The 17 August jobs only come up before the day itself
      const beforeTheSeventeenth = getGameDate(now).getUTCDate() <= 15;
      const t = pickRandom(season.august && beforeTheSeventeenth && Math.random() < 0.7 ? seasonal : general);
      let pickupHour = roundToMinute(Math.floor(now / HOURS_PER_DAY) * HOURS_PER_DAY + randomBetween(2, 5) * HOURS_PER_DAY + randomBetween(8, 16));
      if (t.season === 'independence') {
        const eve = getGameDate(now);
        const seventeenth = (Date.UTC(eve.getUTCFullYear(), 7, 17, 8) - GAME_EPOCH_UTC_MS) / 3_600_000;
        pickupHour = Math.min(pickupHour, Math.max(seventeenth, now + 12));
      }
      out.bookings.push(createVipBooking(t, now, pickupHour, `vip-${Math.round(now * 60)}-${Math.random().toString(36).slice(2, 5)}`, cityId));
      out.notes.push(`New VIP offer: ${t.title}.`);
    }
  }
  return out;
};

/** Advances the entire game simulation by `deltaHours` in-game hours */
/* ------------------------------------------------------------------ */
/* Cashflow history                                                    */
/* ------------------------------------------------------------------ */

/** Days of daily buckets kept behind the current day */
export const CASHFLOW_HISTORY_DAYS = 365;
/** The shortest length the ledger is ever trimmed to: a ledger this long may have lost older lines */
const LEDGER_MIN_TRIM = 150;

export const createCashflowBook = (): CashflowBook => ({ totalIncome: 0, totalExpense: 0, days: [], completeFromDay: 1 });

/** Adds ledger lines to the all-time totals and daily buckets, and drops buckets older than the history window */
export const recordCashflow = (book: CashflowBook | undefined, entries: LedgerEntry[], currentDay: number): CashflowBook => {
  const base = book ?? createCashflowBook();
  const oldest = currentDay - CASHFLOW_HISTORY_DAYS;
  const stale = base.days.length > 0 && base.days[0].day < oldest;
  if (entries.length === 0 && !stale) return base;
  let { totalIncome, totalExpense } = base;
  const byDay = new Map(base.days.map((d) => [d.day, d]));
  for (const e of entries) {
    if (!Number.isFinite(e.amount)) continue;
    if (e.type === 'income') totalIncome += e.amount;
    else totalExpense += e.amount;
    const prev = byDay.get(e.day) ?? { day: e.day, income: {}, expense: {} };
    byDay.set(e.day, { ...prev, [e.type]: { ...prev[e.type], [e.category]: (prev[e.type][e.category] ?? 0) + e.amount } });
  }
  return {
    ...base,
    totalIncome,
    totalExpense,
    days: [...byDay.values()].filter((d) => d.day >= oldest).sort((a, b) => a.day - b.day),
  };
};

/** Builds the history of a save from before it was tracked, out of whatever its ledger still holds */
export const createCashflowFromLedger = (ledger: LedgerEntry[], currentDay: number): CashflowBook => {
  const trimmed = ledger.length >= LEDGER_MIN_TRIM;
  // The oldest day still on record may have lost some of its lines
  const completeFromDay = trimmed ? Math.min(...ledger.map((e) => e.day)) + 1 : 1;
  return recordCashflow({ ...createCashflowBook(), completeFromDay }, ledger, currentDay);
};

export type CashflowGroup =
  | 'rental' | 'investment' | 'vehicle_sale' | 'loan_proceeds' | 'other_income'
  | 'fuel' | 'service' | 'payroll' | 'tax' | 'loans' | 'vehicles' | 'other_expense';

const INCOME_GROUPS: Partial<Record<LedgerEntry['category'], CashflowGroup>> = {
  rental: 'rental',
  investment: 'investment',
  vehicle_sale: 'vehicle_sale',
  loan_proceeds: 'loan_proceeds',
};

const EXPENSE_GROUPS: Partial<Record<LedgerEntry['category'], CashflowGroup>> = {
  fuel: 'fuel',
  maintenance: 'service',
  repaint: 'service',
  trip_event: 'service',
  payroll: 'payroll',
  tax: 'tax',
  installment: 'loans',
  loan_settlement: 'loans',
  insurance: 'loans',
  purchase: 'vehicles',
  down_payment: 'vehicles',
};

export interface PeriodSummary {
  income: number;
  expense: number;
  net: number;
  /** Net as a share of income, in percent; null without income */
  margin: number | null;
  /** First day of the window */
  fromDay: number;
  /** Days the averages are spread over: the part of the window the company has lived (and recorded) */
  daysCounted: number;
  /** Largest first */
  incomeGroups: Array<{ group: CashflowGroup; amount: number }>;
  expenseGroups: Array<{ group: CashflowGroup; amount: number }>;
}

/** Totals for the last `span` game days, today included */
export const summarizeCashflow = (book: CashflowBook, currentDay: number, span: number): PeriodSummary => {
  const fromDay = currentDay - span + 1;
  const sums = { income: new Map<CashflowGroup, number>(), expense: new Map<CashflowGroup, number>() };
  for (const d of book.days) {
    if (d.day < fromDay || d.day > currentDay) continue;
    for (const side of ['income', 'expense'] as const) {
      const groups = side === 'income' ? INCOME_GROUPS : EXPENSE_GROUPS;
      for (const [category, amount] of Object.entries(d[side]) as Array<[LedgerEntry['category'], number]>) {
        const group = groups[category] ?? (side === 'income' ? 'other_income' : 'other_expense');
        sums[side].set(group, (sums[side].get(group) ?? 0) + amount);
      }
    }
  }
  const sorted = (m: Map<CashflowGroup, number>) =>
    [...m].map(([group, amount]) => ({ group, amount })).filter((g) => g.amount > 0).sort((a, b) => b.amount - a.amount);
  const incomeGroups = sorted(sums.income);
  const expenseGroups = sorted(sums.expense);
  const income = incomeGroups.reduce((s, g) => s + g.amount, 0);
  const expense = expenseGroups.reduce((s, g) => s + g.amount, 0);
  const recordedFrom = book.completeFromDay > 1 ? book.completeFromDay - 1 : 1;
  return {
    income,
    expense,
    net: income - expense,
    margin: income > 0 ? ((income - expense) / income) * 100 : null,
    fromDay,
    daysCounted: Math.max(1, currentDay - Math.max(fromDay, recordedFrom, 1) + 1),
    incomeGroups,
    expenseGroups,
  };
};

/* ------------------------------------------------------------------ */
/* B2B freight charters (Sewa Niaga)                                   */
/* ------------------------------------------------------------------ */

/** The commercial vehicles of a fleet, and the freight themes they can serve at this B2B reputation */
export const getAvailableCommercialThemes = (fleet: OwnedVehicle[], b2b: number): CommercialThemeId[] =>
  COMMERCIAL_THEMES.filter((th) => b2b >= th.minB2b && fleet.some((v) => v.status !== 'maintenance' && themeFitsVehicle(th.id, getCatalogItem(v.catalogId)))).map((th) => th.id);

export const createCommercialRequest = (
  fleet: OwnedVehicle[],
  b2bReputation: number,
  payoutMult: number,
  cityId: string | null,
  pending: RentalRequest[]
): RentalRequest | null => {
  const open = pending.filter((r) => r.commercial).length;
  if (open >= MAX_OPEN_COMMERCIAL_REQUESTS) return null;
  const themes = getAvailableCommercialThemes(fleet, b2bReputation);
  if (themes.length === 0) return null;
  const theme = getCommercialTheme(pickRandom(themes));
  const refs = fleet
    .map((v) => getCatalogItem(v.catalogId))
    .filter((s): s is VehicleCatalogItem => Boolean(s) && themeFitsVehicle(theme.id, s));
  const ref = pickRandom(refs);
  const payload = getFreightProfile(ref)?.payloadKg ?? 500;
  const cargoKg = theme.cargoKg
    ? Math.min(payload, Math.round(randomBetween(theme.cargoKg[0], theme.cargoKg[1]) / 10) * 10)
    : Math.max(50, Math.round((payload * randomBetween(theme.cargoShare[0] * 100, theme.cargoShare[1] * 100)) / 100 / 10) * 10);

  const hubs = hubsOf(cityId);
  const origin = pickRandom(hubs);
  let destination = pickRandom(hubs);
  if (theme.intercity) {
    // Between towns: the farthest of a few random hubs from anywhere on the map
    let best = destination;
    let bestKm = 0;
    for (let i = 0; i < 14; i++) {
      const h = pickRandom(ALL_HUBS);
      const km = getRouteInfo(origin.coords, h.coords).distanceKm;
      if (h.name !== origin.name && km > bestKm) {
        best = h;
        bestKm = km;
      }
    }
    destination = best;
  }
  while (destination.name === origin.name && hubs.length > 1) destination = pickRandom(hubs);
  const route = getRouteInfo(origin.coords, destination.coords);
  const durationDays = theme.intercity ? randomBetween(2, 4) : randomBetween(1, 3);
  const distanceKm = Math.round(route.distanceKm * 2 + durationDays * randomBetween(25, 70));
  const repMultiplier = 0.95 + (b2bReputation / 100) * 0.2;
  const offeredPayout = Math.round((ref.baseDailyRate * durationDays * repMultiplier * payoutMult * theme.payoutMult) / 5000) * 5000;

  return {
    id: `req-${Date.now()}-${randomBetween(100, 999)}`,
    customerName: generateCompanyCustomerName(),
    requiredCategory: getBookingClass(ref),
    minSeats: 1,
    durationDays,
    distanceKm,
    offeredPayout,
    expiresInHours: randomBetween(14, 32),
    commercial: { theme: theme.id, title: theme.title, cargoKg },
    originCoords: origin.coords,
    destinationCoords: destination.coords,
    destinationLabel: `${origin.name} → ${destination.name}`,
  };
};

/* ------------------------------------------------------------------ */
/* Reputation: Overall, B2C (retail) and B2B (commercial)              */
/* ------------------------------------------------------------------ */

export type ReputationChannel = 'b2c' | 'b2b';
export interface ReputationBook {
  b2c: number;
  b2b: number;
  b2cTrips: number;
  b2bTrips: number;
}

export const B2C_START_REPUTATION = 60;
export const B2B_START_REPUTATION = 50;
/** Retail trips counted as already done when blending, so the first commercial trip cannot swing a young company */
export const B2C_BLEND_FLOOR_TRIPS = 20;
export const REPUTATION_SYNERGY_AT = 75;
export const REPUTATION_SYNERGY_BONUS = 3;
/** A breakdown costs a commercial customer more: their goods are late */
export const B2B_BREAKDOWN_PENALTY_MULT = 1.5;

/** Body types that earn B2B reputation: pickups and cargo vehicles */
export const B2B_BODY_TYPES: ReadonlySet<string> = new Set(['Pickup', 'Pickup Single Cab', 'Blindvan', 'Small Box', 'Reefer', 'Small Open Bed', 'Open Bed', 'Big Box']);
export const isB2BVehicle = (spec: Pick<VehicleCatalogItem, 'bodyType'> | undefined): boolean => Boolean(spec?.bodyType && B2B_BODY_TYPES.has(spec.bodyType));
export const getReputationChannel = (spec: Pick<VehicleCatalogItem, 'bodyType'> | undefined): ReputationChannel => (isB2BVehicle(spec) ? 'b2b' : 'b2c');

const clampRep = (n: number) => Math.min(100, Math.max(0, Number(n.toFixed(2))));

type ReputationFields = Partial<Pick<GameState, 'reputation' | 'b2cReputation' | 'b2bReputation' | 'b2cTripsCompleted' | 'b2bTripsCompleted'>>;

/** Reads the book from a state; a save from before the split has all its reputation in B2C */
export const getReputationBook = (s: ReputationFields): ReputationBook => ({
  b2c: s.b2cReputation ?? s.reputation ?? B2C_START_REPUTATION,
  b2b: s.b2bReputation ?? B2B_START_REPUTATION,
  b2cTrips: s.b2cTripsCompleted ?? 0,
  b2bTrips: s.b2bTripsCompleted ?? 0,
});

/** Trip-weighted blend of both, plus a small bonus when both are strong */
export const getOverallReputation = (book: ReputationBook): number => {
  const blended =
    book.b2bTrips <= 0
      ? book.b2c
      : (book.b2c * Math.max(book.b2cTrips, B2C_BLEND_FLOOR_TRIPS) + book.b2b * book.b2bTrips) / (Math.max(book.b2cTrips, B2C_BLEND_FLOOR_TRIPS) + book.b2bTrips);
  const synergy = book.b2c >= REPUTATION_SYNERGY_AT && book.b2b >= REPUTATION_SYNERGY_AT ? REPUTATION_SYNERGY_BONUS : 0;
  return clampRep(blended + synergy);
};

/** Moves one channel (or both) by `delta`; `trip` also counts a completed trip */
export const shiftReputation = (book: ReputationBook, channel: ReputationChannel | 'both', delta: number, trip = false): ReputationBook => ({
  b2c: channel === 'b2b' ? book.b2c : clampRep(book.b2c + delta),
  b2b: channel === 'b2c' ? book.b2b : clampRep(book.b2b + delta),
  b2cTrips: book.b2cTrips + (trip && channel === 'b2c' ? 1 : 0),
  b2bTrips: book.b2bTrips + (trip && channel === 'b2b' ? 1 : 0),
});

/** The state fields that hold a book */
export const reputationFields = (book: ReputationBook) => ({
  reputation: getOverallReputation(book),
  b2cReputation: book.b2c,
  b2bReputation: book.b2b,
  b2cTripsCompleted: book.b2cTrips,
  b2bTripsCompleted: book.b2bTrips,
});

/** Shifts a state's reputation and returns the fields to merge back */
export const applyReputation = (state: ReputationFields, channel: ReputationChannel | 'both', delta: number, trip = false) =>
  reputationFields(shiftReputation(getReputationBook(state), channel, delta, trip));

/* ------------------------------------------------------------------ */
/* Garages, depots and overflow parking                                */
/* ------------------------------------------------------------------ */

export const getGarageRent = (archetype: GarageArchetype, cityId: string | null | undefined): number =>
  Math.round((getCityOrNeutral(cityId ?? null).ump * GARAGE_ARCHETYPES[archetype].rentUmpMultiplier) / 10_000) * 10_000;

export const getFreeholdQuote = (archetype: GarageArchetype, cityId: string | null | undefined) => {
  const propertyValue = getGarageRent(archetype, cityId) * GARAGE_FREEHOLD_RENT_MONTHS;
  return { propertyValue, price: Math.round(propertyValue * (1 + GARAGE_BPHTB_RATE)) };
};

export const getGaragePbb = (garage: OwnedGarage): number => Math.round(garage.propertyValue * GARAGE_PBB_RATE);

/** Where a car does its business: its garage's city, or the headquarters */
export const getOperatingCityId = (vehicle: OwnedVehicle, hqCityId: string | null): string | null => vehicle.parking?.cityId ?? hqCityId;

export const countGarageCars = (fleet: OwnedVehicle[], garageId: string): number => fleet.filter((v) => v.garageId === garageId).length;

/** A road in this city that no other garage of yours is on; numbered only once the pool runs out */
export const pickGarageStreet = (cityId: string, archetype: GarageArchetype, others: OwnedGarage[]): string => {
  const taken = new Set(others.filter((g) => g.cityId === cityId).map((g) => g.street));
  const pool = getGarageStreetPool(cityId, archetype);
  for (let n = 1; ; n++) {
    const free = pool.map((street) => (n === 1 ? street : `${street} No. ${n}`)).find((street) => !taken.has(street));
    if (free) return free;
  }
};

export const getGarageDefaultName = (archetype: GarageArchetype, street: string): string => `${GARAGE_ARCHETYPES[archetype].shortLabel} · ${street}`;

/** Puts a garage on a road of the given city, rewriting its name unless the player chose one */
export const placeGarage = (garage: OwnedGarage, cityId: string, others: OwnedGarage[]): OwnedGarage => {
  const street = pickGarageStreet(cityId, garage.archetype, others);
  return { ...garage, cityId, street, customName: garage.renamed ? garage.customName : getGarageDefaultName(garage.archetype, street) };
};

/** Gives garages from before street names a road; a typed name is kept */
const addStreets = (garages: OwnedGarage[]): OwnedGarage[] => {
  if (garages.every((g) => g.street)) return garages;
  const done = garages.filter((g) => g.street);
  return garages.map((g) => {
    if (g.street) return g;
    const label = GARAGE_ARCHETYPES[g.archetype].label;
    const renamed = g.customName !== label && !(g.customName.startsWith(`${label} `) && /^\d+$/.test(g.customName.slice(label.length + 1)));
    const placed = placeGarage({ ...g, renamed }, g.cityId, done);
    done.push(placed);
    return placed;
  });
};

const createStarterShell = (cityId: string): OwnedGarage => ({
  id: 'garage-starter',
  archetype: 'home_lot',
  customName: GARAGE_ARCHETYPES.home_lot.label,
  cityId,
  capacity: GARAGE_ARCHETYPES.home_lot.slots,
  ownership: 'leased',
  monthlyRent: 0,
  propertyValue: 0,
  addons: {},
});

export const createStarterGarage = (cityId: string): OwnedGarage => placeGarage(createStarterShell(cityId), cityId, []);

/** The open slot that suits this car best; electric, Premium and Special cars go under cover first */
export const findGarageSlot = (vehicle: OwnedVehicle, garages: OwnedGarage[], fleet: OwnedVehicle[]): OwnedGarage | undefined => {
  const spec = getCatalogItem(vehicle.catalogId);
  // Box and heavy trucks are zoned out of the carport and the CBD hub
  const open = garages.filter((g) => !g.evicted && countGarageCars(fleet, g.id) < g.capacity && garageAccepts(spec, g.archetype));
  if (!spec || (spec.fuelType !== 'Electric' && getTier(spec) === 'standard')) return open[0];
  const shelter = (g: OwnedGarage) => {
    const a = GARAGE_ARCHETYPES[g.archetype];
    return (a.floodSafe || g.addons.floodWall ? 2 : 0) + (!a.openAir || g.addons.canopyCctv ? 1 : 0);
  };
  return [...open].sort((a, b) => shelter(b) - shelter(a))[0];
};

const getParking = (vehicle: OwnedVehicle, garages: OwnedGarage[], roadside: boolean): ParkingEffects => {
  const garage = garages.find((g) => g.id === vehicle.garageId && !g.evicted);
  const neutral = { workshopMult: 1, freeCharging: false, serviceCostMult: 1, evDemandBonus: 0, prepHours: 0, reputationMult: 1 };
  if (!garage) {
    const mode = vehicle.overflowMode ?? 'street';
    return mode === 'mall'
      ? { ...neutral, overflow: mode, idleWearMult: 1, floodSafe: true, scamMult: 1 }
      : { ...neutral, overflow: mode, idleWearMult: STREET_WEAR_MULT, floodSafe: false, scamMult: roadside ? STREET_SCAM_WITH_ROADSIDE_MULT : STREET_SCAM_MULT };
  }
  const a = GARAGE_ARCHETYPES[garage.archetype];
  const spec = getCatalogItem(vehicle.catalogId);
  const charged = Boolean(garage.addons.fastCharger) && spec?.fuelType === 'Electric';
  const specialty = garage.archetype === 'industrial_depot' && (spec?.category === 'commercial' || is4x4(spec));
  return {
    serviceCostMult: (charged ? FAST_CHARGER_EV_SERVICE_MULT : 1) * (specialty ? DEPOT_SPECIALTY_SERVICE_MULT : 1),
    evDemandBonus: charged ? FAST_CHARGER_EV_DEMAND_BONUS : 0,
    archetype: garage.archetype,
    cityId: garage.cityId,
    idleWearMult: a.openAir && !garage.addons.canopyCctv ? OPEN_AIR_WEAR_MULT : 1,
    floodSafe: Boolean(a.floodSafe || garage.addons.floodWall),
    scamMult: garage.addons.canopyCctv ? CCTV_SCAM_MULT : 1,
    workshopMult: a.workshopMult ?? 1,
    freeCharging: Boolean(garage.addons.fastCharger),
    prepHours: a.prepHours ?? 0,
    reputationMult: 1 + (a.reputationBonus ?? 0),
  };
};

/**
 * Uji KIR for a commercial vehicle: a car with none yet gets 180 days if it was just bought, or a 90-day
 * grace if it came with a save from before KIR. Status is refreshed from the day.
 */
const withKir = (v: OwnedVehicle, hours: number): OwnedVehicle => {
  if (!getCommercialSpec(getCatalogItem(v.catalogId))) return v.kirDueDay === undefined && v.kirStatus === undefined ? v : { ...v, kirDueDay: undefined, kirStatus: undefined };
  const day = getCurrentDay(hours);
  const fresh = v.purchasedAtHour === undefined || hours - v.purchasedAtHour < HOURS_PER_DAY;
  const due = v.kirDueDay ?? day + (fresh ? KIR_INTERVAL_DAYS : KIR_LEGACY_GRACE_DAYS);
  const status = getKirStatus(due, day);
  return due === v.kirDueDay && status === v.kirStatus ? v : { ...v, kirDueDay: due, kirStatus: status };
};

export const getKirStatus = (dueDay: number, day: number): KirStatus => (day > dueDay ? 'overdue' : dueDay - day <= KIR_DUE_SOON_DAYS ? 'due' : 'ok');

const sameParking = (a: ParkingEffects | undefined, b: ParkingEffects) =>
  Boolean(a) && (Object.keys(b) as Array<keyof ParkingEffects>).every((k) => a![k] === b[k]) && Object.keys(a!).length === Object.keys(b).length;

type GarageSlice = Pick<GameState, 'garages' | 'fleet' | 'hqCityId' | 'upgrades' | 'totalHoursElapsed' | 'parkingGraceUntilDay'>;

/**
 * Keeps the garages and the fleet consistent: founds the starter carport, places new cars and refreshes
 * each car's parking effects. Returns only what changed, or null.
 */
export const syncGarages = (state: GarageSlice): Partial<Pick<GameState, 'garages' | 'fleet' | 'parkingGraceUntilDay'>> | null => {
  if (!state.hqCityId) return null;
  const founding = state.garages === undefined;
  const garages = state.garages ? addStreets(state.garages) : [createStarterGarage(state.hqCityId)];
  const garagesChanged = founding || garages !== state.garages;
  const roadside = (state.upgrades?.roadsideAssistanceLevel ?? 0) > 0;
  const ids = new Set(garages.map((g) => g.id));
  let changed = false;
  const fleet: OwnedVehicle[] = [];
  const unplaced = state.fleet.map((v) => (v.garageId && !ids.has(v.garageId) ? { ...v, garageId: null } : v));
  unplaced.forEach((original, i) => {
    let v = original;
    // A save can never hold more cars than a garage has slots
    if (v.garageId && countGarageCars(fleet, v.garageId) >= (garages.find((g) => g.id === v.garageId)?.capacity ?? 0)) v = { ...v, garageId: null };
    // A truck standing in a garage its zoning does not allow is moved out
    if (v.garageId) {
      const home = garages.find((g) => g.id === v.garageId);
      if (home && !garageAccepts(getCatalogItem(v.catalogId), home.archetype)) v = { ...v, garageId: undefined };
    }
    if (v.garageId === undefined) v = { ...v, garageId: findGarageSlot(v, garages, [...fleet, ...unplaced.slice(i + 1)])?.id ?? null };
    const parking = getParking(v, garages, roadside);
    if (!sameParking(v.parking, parking)) v = { ...v, parking };
    v = withKir(v, state.totalHoursElapsed);
    if (v !== state.fleet[i]) changed = true;
    fleet.push(v);
  });
  if (!garagesChanged && !changed) return null;
  return {
    fleet,
    ...(garagesChanged ? { garages } : {}),
    ...(founding && state.fleet.length > 1 ? { parkingGraceUntilDay: getCurrentDay(state.totalHoursElapsed) + PARKING_GRACE_DAYS } : {}),
  };
};

/** The daily overflow bill for one car, by where it is left */
export const getOverflowDailyFee = (mode: OverflowMode, upgrades: Partial<UpgradesState>): number => {
  const roadside = (upgrades.roadsideAssistanceLevel ?? 0) > 0;
  if (mode === 'mall') return roadside ? MALL_LOT_DAILY_WITH_ROADSIDE_IDR : MALL_LOT_DAILY_IDR;
  const fine = roadside ? STREET_FINE_DAILY_WITH_ROADSIDE_IDR : STREET_FINE_DAILY_IDR;
  return (upgrades.lawyerLevel ?? 0) >= STREET_FINE_LAWYER_LEVEL ? Math.round(fine * (1 - STREET_FINE_LAWYER_CUT)) : fine;
};

interface GarageDay {
  cash: number;
  garages: OwnedGarage[];
  fleet: OwnedVehicle[];
  ledger: LedgerEntry[];
  notes: string[];
}

/** One new day for the property side: rent, eviction, property tax, overflow fees and parked-car wear */
export const advanceGarageDay = (input: {
  cash: number;
  garages: OwnedGarage[];
  fleet: OwnedVehicle[];
  upgrades: UpgradesState;
  currentDay: number;
  days: number;
  graceUntilDay: number | undefined;
  flooded: boolean;
  financeDesk: boolean;
}): GarageDay => {
  const { upgrades, currentDay, days } = input;
  const out: GarageDay = { cash: input.cash, garages: [], fleet: input.fleet, ledger: [], notes: [] };
  const pay = (id: string, category: LedgerEntry['category'], description: string, amount: number) => {
    out.cash -= amount;
    out.ledger.push({ id: `led-${id}-${currentDay}-${Math.random().toString(36).slice(2, 6)}`, day: currentDay, type: 'expense', category, description, amount });
  };

  out.garages = input.garages.map((garage) => {
    let g = garage;
    if (g.ownership === 'leased' && g.monthlyRent > 0 && currentDay >= (g.rentDueDay ?? Infinity)) {
      if (out.cash >= g.monthlyRent) {
        pay(`rent-${g.id}`, 'rent', `Garage rent: ${g.customName}`, g.monthlyRent);
        if (g.evicted) out.notes.push(`Rent arrears paid: ${g.customName} is open again.`);
        // After arrears the next month runs from today
        g = { ...g, rentDueDay: g.missedRentDays ? currentDay + DAYS_PER_MONTH : g.rentDueDay! + DAYS_PER_MONTH, missedRentDays: 0, evicted: false };
      } else {
        const missed = (g.missedRentDays ?? 0) + days;
        if (!g.evicted && missed >= GARAGE_EVICT_AFTER_DAYS) {
          out.notes.push(`Evicted from ${g.customName}: the rent is unpaid. Its cars are parked outside until the arrears are paid.`);
        } else if (!g.missedRentDays) {
          out.notes.push(`Not enough cash for the rent of ${g.customName}. Eviction follows after ${GARAGE_EVICT_AFTER_DAYS} days.`);
        }
        g = { ...g, missedRentDays: missed, evicted: g.evicted || missed >= GARAGE_EVICT_AFTER_DAYS };
      }
    }
    if (g.ownership === 'owned' && currentDay >= (g.pbbDueDay ?? Infinity)) {
      const tax = getGaragePbb(g);
      if (input.financeDesk && out.cash >= tax) {
        pay(`pbb-${g.id}`, 'tax', `PBB-P2 property tax: ${g.customName}`, tax);
        g = { ...g, pbbDueDay: g.pbbDueDay! + DAYS_PER_YEAR, pbbOverdue: false };
      } else if (!g.pbbOverdue) {
        out.notes.push(`PBB-P2 property tax is due for ${g.customName}. Pay it in Property & Garages.`);
        g = { ...g, pbbOverdue: true };
      }
    }
    return g;
  });

  // Rent and eviction decide who still has a roof before the day's parking is charged
  out.fleet = syncGarages({ garages: out.garages, fleet: out.fleet, hqCityId: out.garages[0]?.cityId ?? 'none', upgrades, totalHoursElapsed: currentDay * HOURS_PER_DAY, parkingGraceUntilDay: undefined })?.fleet ?? out.fleet;

  if (currentDay > (input.graceUntilDay ?? 0)) {
    for (const mode of ['mall', 'street'] as const) {
      // A car out on a trip is not parked anywhere
      const cars = out.fleet.filter((v) => v.parking?.overflow === mode && v.status !== 'rented').length;
      if (cars === 0) continue;
      const amount = cars * days * getOverflowDailyFee(mode, upgrades);
      pay(`park-${mode}`, mode === 'mall' ? 'parking' : 'fine', mode === 'mall' ? `Mall lot parking (${cars} cars)` : `Dishub fines for street parking (${cars} cars)`, amount);
    }
  }

  // An expired KIR on a truck left on the street draws its own Dishub fine
  const kirStreet = out.fleet.filter((v) => v.kirStatus === 'overdue' && v.parking?.overflow === 'street' && v.status === 'idle').length;
  if (kirStreet > 0) pay('kir-street', 'fine', `Dishub fines for expired KIR on the street (${kirStreet} trucks)`, kirStreet * days * KIR_STREET_FINE_IDR);

  const drowned: string[] = [];
  out.fleet = out.fleet.map((v) => {
    if (v.status !== 'idle' || !v.parking) return v;
    let wear = IDLE_WEAR_PER_DAY * v.parking.idleWearMult * days;
    if (input.flooded && !v.parking.floodSafe && !isFloodImmune(getCatalogItem(v.catalogId)) && !isUnderMercyFloor(out.cash)) {
      wear += PARKED_FLOOD_DAMAGE * days;
      drowned.push(v.plateNumber);
    }
    return { ...v, condition: Number(Math.max(Math.min(v.condition, 5), v.condition - wear).toFixed(2)) };
  });
  if (drowned.length > 0) out.notes.push(`Flood water reached ${drowned.length} parked cars and lowered their condition.`);
  return out;
};

export const advanceSimulationTick = (input: GameState, deltaHours = 1): GameState => {
  const synced = syncGarages(input);
  const state: GameState = synced ? { ...input, ...synced } : input;
  const prevHours = state.totalHoursElapsed;
  const nextHours = roundToMinute(prevHours + deltaHours);
  const prevDay = getCurrentDay(prevHours);
  const currentDay = getCurrentDay(nextHours);

  let cash = state.cash;
  let book = getReputationBook(state);
  let reputation = getOverallReputation(book);
  /** Moves a channel (or both) and keeps the overall in step */
  const moveRep = (channel: ReputationChannel | 'both', delta: number, trip = false) => {
    book = shiftReputation(book, channel, delta, trip);
    reputation = getOverallReputation(book);
  };
  const takeRepFrom = (s: ReputationFields) => {
    book = getReputationBook(s);
    reputation = getOverallReputation(book);
  };
  let viralBoostUntilDay = state.viralBoostUntilDay;
  let hasCsrTaxCredit = state.hasCsrTaxCredit === true;
  const newLedgerEntries: LedgerEntry[] = [];
  const newRecoveries: CrashRecovery[] = [];
  let newEventSpawned = false;
  const spawnedEventUids: string[] = [];
  const preNotes: string[] = [];
  const autoResolveUids: string[] = [];
  const localEvents = getLocalEvents(state.marketEvents ?? [], state.hqCityId);
  const market = getMarketModifiers(localEvents);
  const totalLosses: OwnedVehicle[] = [];
  let incidentNeedsAttention = false;
  const upg: UpgradesState = { ...DEFAULT_UPGRADES, ...state.upgrades };
  const mechanicRefuel = upg.inHouseMechanicLevel > 0 && upg.autoRefuelEnabled;
  const fuelPricesNow = getFuelPrices(state.marketEvents);
  const hqCityId = state.hqCityId ?? null;
  // Heavy rain (a flooding event in the HQ city) spoils open cargo
  const heavyRain = isFloodActive(state.marketEvents, hqCityId);
  const entity: LegalEntityType = state.legalEntity ?? 'personal';
  const city = getCityOrNeutral(hqCityId);
  const serviceCostMult = getServiceCostMultiplier(hqCityId, entity);

  // 1. Update Fleet (active rentals & maintenance bays)
  let updatedFleet: OwnedVehicle[] = state.fleet.map((vehicle) => {
    const spec = getCatalogItem(vehicle.catalogId);

    // Handle active maintenance completion
    if (vehicle.status === 'maintenance' && vehicle.maintenanceRemainingHours !== undefined) {
      const remaining = vehicle.maintenanceRemainingHours - deltaHours;
      if (remaining <= 0) {
        const name = `${spec ? `${spec.brand} ${spec.model}` : ''} (${vehicle.plateNumber})`;
        if (vehicle.repoHold) {
          if (vehicle.repoHold.totalLoss) {
            totalLosses.push(vehicle);
            return vehicle;
          }
          preNotes.push(`Recovered: ${name} is back in the garage after the rental scam.`);
        } else if (vehicle.repairHold) {
          preNotes.push(`${vehicle.repairHold === 'flood' ? 'Engine' : 'Body'} repair finished: ${name} is back in the garage.`);
        }
        if (vehicle.overhaulPending) {
          const car = `${spec ? `${spec.brand} ${spec.model}` : ''} (${vehicle.plateNumber})`;
          preNotes.push(
            vehicle.overhaulPending === 'half'
              ? `Half overhaul finished: ${car} is back in the garage.`
              : `Full overhaul finished: ${car} is back in the garage and starts its ${INREYEN_KM.toLocaleString('id-ID')} km break-in.`
          );
        }
        if (vehicle.restorationPending) {
          preNotes.push(`Restoration finished: ${spec ? `${spec.brand} ${spec.model}` : ''} (${vehicle.plateNumber}) no longer counts as used.`);
        }
        // A Samsat queue, a respray and a restoration are paperwork, paint and trim, not a repair
        const noRepair = Boolean(vehicle.samsatHold || vehicle.resprayHold || vehicle.restorationPending || vehicle.repairHold || vehicle.repoHold);
        const done = vehicle.overhaulPending ? finishOverhaul(vehicle) : vehicle.restorationPending ? finishRestoration(vehicle) : vehicle;
        return {
          ...done,
          status: 'idle',
          // A body repair gives back what the crash took; a recovered car comes back rougher
          condition: noRepair
            ? Math.min(100, Math.max(5, vehicle.condition + (vehicle.repairRestore ?? 0) - (vehicle.repoHold?.wear ?? 0)))
            : 100,
          repairHold: undefined,
          repairRestore: undefined,
          repoHold: undefined,
          maintenanceRemainingHours: undefined,
          maintenanceInHouse: undefined,
          samsatHold: undefined,
          resprayHold: undefined,
          fuelDamage: noRepair ? vehicle.fuelDamage : undefined,
        };
      }
      return {
        ...vehicle,
        maintenanceRemainingHours: remaining,
      };
    }

    // Handle active rental progression
    if (vehicle.status === 'rented' && vehicle.activeRental && spec) {
      const rental = normalizeRental(vehicle.activeRental, prevHours);

      // Vehicle is stopped while an event awaits a decision; time out to the free option
      if (rental.pendingEvent) {
        const left = roundToMinute(rental.pendingEvent.autoResolveInHours - deltaHours);
        if (left <= 0) autoResolveUids.push(vehicle.uid);
        return {
          ...vehicle,
          activeRental: {
            ...rental,
            currentSpeedKmh: 0,
            remainingHours:
              rental.endsAtHour !== undefined
                ? Math.max(0, roundToMinute(rental.endsAtHour - nextHours))
                : rental.remainingHours,
            pendingEvent: { ...rental.pendingEvent, autoResolveInHours: Math.max(0, left) },
          },
        };
      }

      const step = advanceRental(rental, prevHours, deltaHours, market.trafficMult, getInreyenSpeedMult(vehicle));
      const kmThisTick = step.kmDriven;

      // Condition wear: ~1% per 140 km, slightly accelerated if already below 40%
      const wearMultiplier =
        (vehicle.condition < 40 ? 1.35 : 1.0) *
        market.wearMult *
        city.wearMultiplier *
        getAgeMileageWearMultiplier(vehicle) *
        POWERTRAIN_WEAR_MULT[getPowertrainType(spec)] *
        (rental.isCharityMission ? getCharityWearMult(rental.charityTier ?? 'regional') : 1) *
        (rental.terrainBonus ? TERRAIN_WEAR_MULT : 1) *
        (rental.commercial ? COMMERCIAL_WEAR_MULT : 1) *
        (isKnocking(vehicle, spec) ? KNOCK_WEAR_MULT : 1);
      const conditionLoss = (kmThisTick / 140) * wearMultiplier;
      let nextCondition = Math.max(5, Number((vehicle.condition - conditionLoss).toFixed(2)));

      // Accidents, flood water and bad fuel strike while the car is moving
      let trip = step.rental;
      // Heavy rain on an uncovered load: the cargo is wet, and it is judged when the trip ends
      if (trip.commercial && !trip.commercial.enclosed && !trip.cargoSoaked && heavyRain) trip = { ...trip, cargoSoaked: true };
      let crashHit: { hit: IncidentHit; claim: number } | null = null;
      if (kmThisTick > 0) {
        const car = `${spec.brand} ${spec.model} (${vehicle.plateNumber})`;
        const bill = (idPart: string, category: LedgerEntry['category'], description: string, amount: number) => {
          cash -= amount;
          newLedgerEntries.push({ id: `led-${idPart}-${Date.now()}-${vehicle.uid}`, day: currentDay, type: 'expense', category, description, amount });
        };
        const report = (text: string) => {
          preNotes.push(`${vehicle.plateNumber}: ${text}`);
          trip = { ...trip, incidentAlert: text };
          incidentNeedsAttention = true;
        };

        if (trip.floodRisk) {
          trip = { ...trip, floodRisk: undefined };
          if (!isUnderMercyFloor(cash) && Math.random() < WATER_HAMMER_CHANCE) {
            const hit = applyWaterHammer(vehicle, spec, trip);
            bill('flood', 'maintenance', hit.ledger, hit.cost);
            trip = hit.rental;
            report(hit.notice);
          }
        }

        const rushHour = getTrafficFactor(nextHours) < 0.45;
        const highland = city.terrainType === 'rural_highland' || Boolean(trip.highland);
        if (
          !isUnderMercyFloor(cash) &&
          !rental.isCharityMission &&
          trip.repairDue?.bodyHours === undefined &&
          Math.random() < 1 - Math.pow(1 - getCollisionChancePerKm(rental.startCondition ?? vehicle.condition, rushHour, highland), kmThisTick)
        ) {
          const hit = applyCollision(vehicle, spec, trip, nextCondition);
          nextCondition = hit.condition;
          bill('crash', 'maintenance', hit.ledger, hit.cost);
          trip = hit.rental;
          // A retained lawyer files a claim against the renter for part of what the crash cost
          const claim = getCrashRecovery(hit.cost, upg.lawyerLevel ?? 0);
          if (claim > 0) {
            newRecoveries.push({ id: `rec-${Date.now()}-${vehicle.uid}`, dueDay: currentDay + CRASH_RECOVERY_DAYS, amount: claim, description: `Legal damage recovery from ${rental.customerName}: ${car}` });
          }
          if (canEndTripOnCrash(rental)) {
            crashHit = { hit, claim };
          } else {
            report(hit.notice);
          }
        }

        if (isKnocking(vehicle, spec) && Math.random() < 1 - Math.pow(1 - FOULING_CHANCE_PER_KM, kmThisTick)) {
          const cost = rollIdr(FOULING_COST_IDR);
          bill('fouling', 'maintenance', `Injector and fuel pump fouled by RON 90: ${car}`, cost);
          preNotes.push(`${vehicle.plateNumber}: engine knocking on RON 90 fouled the injectors. Repair cost Rp ${cost.toLocaleString('id-ID')}.`);
        }
      }

      // Fuel/charge burn from catalog km/L (km/kWh) and tank/battery capacity
      const litersUsed = kmThisTick / spec.fuelConsumptionKmPerLiter;
      const fuelPercentUsed = (litersUsed / getTankCapacity(spec)) * 100 * city.fuelMultiplier * (rental.commercial ? COMMERCIAL_FUEL_MULT : 1);
      // The tank can run dry: that stops the car and raises an out-of-fuel event below
      // While the customer has the car they fill up as needed, but never burn it below what the
      // drive back takes. The legs driven for the customer can run dry.
      let fuelAfter = rental.charityTier === 'remote' && !REMOTE_CHARITY_BURNS_FUEL ? vehicle.fuelLevel : vehicle.fuelLevel - fuelPercentUsed;
      if (step.rental.phase === 'on_hire') {
        const returnReserve = Math.min(100, estimateFuelNeededPercent(spec, step.rental.routeKm ?? 0) + 8);
        fuelAfter = Math.max(fuelAfter, Math.min(vehicle.fuelLevel, returnReserve));
      }
      const nextFuelLevel = Math.max(0, Number(fuelAfter.toFixed(2)));
      const nextOdometer = Math.round((vehicle.odometerKm + kmThisTick) * 10) / 10;

      // A customer crash ends the trip here: the renter's fault, so the full payout stays, and the car is towed home
      if (crashHit) {
        const { hit, claim } = crashHit;
        const roadside = (upg.roadsideAssistanceLevel ?? 0) > 0;
        const towFee = roadside ? 0 : getTowFee(rental);
        const car = `${spec.brand} ${spec.model} (${vehicle.plateNumber})`;
        cash += rental.payout;
        newLedgerEntries.push({
          id: `led-crashpay-${Date.now()}-${vehicle.uid}`,
          day: currentDay,
          type: 'income',
          category: 'rental',
          description: `Rental payout (trip ended by a crash): ${car}`,
          amount: rental.payout,
        });
        if (towFee > 0) {
          cash -= towFee;
          newLedgerEntries.push({ id: `led-tow-${Date.now()}-${vehicle.uid}`, day: currentDay, type: 'expense', category: 'maintenance', description: `Third-party tow: ${car}`, amount: towFee });
        }
        preNotes.push(
          `${vehicle.plateNumber}: the renter crashed ${spec.brand} ${spec.model}. The trip ended on the spot and the full payout of Rp ${rental.payout.toLocaleString('id-ID')} stays yours. Body repair cost Rp ${hit.cost.toLocaleString('id-ID')}; ${
            roadside ? 'your roadside team towed it home for free' : `a third-party tow cost Rp ${towFee.toLocaleString('id-ID')} and adds ${TOW_DELAY_HOURS}h in the workshop`
          }.${claim > 0 ? ` Your lawyer filed a claim for Rp ${claim.toLocaleString('id-ID')}, due in ${CRASH_RECOVERY_DAYS} days.` : ''}`
        );
        incidentNeedsAttention = true;
        return {
          ...vehicle,
          status: 'maintenance' as const,
          maintenanceRemainingHours: (hit.rental.repairDue?.bodyHours ?? 0) + (roadside ? 0 : TOW_DELAY_HOURS),
          maintenanceInHouse: undefined,
          repairHold: 'body' as const,
          repairRestore: hit.rental.repairDue?.restore,
          odometerKm: nextOdometer,
          inreyenRemainingKm: wearInreyen(vehicle, kmThisTick),
          condition: nextCondition,
          fuelLevel: nextFuelLevel,
          activeRental: undefined,
        };
      }

      // Customer arrived back at the pickup hub: contract complete
      if (step.completed) {
        const vip = rental.vip;
        // The renter who never brings it back: no rent, and the car has to be hunted down
        if (!isUnderMercyFloor(cash) && !trip.repairDue && !rental.charterBreached && Math.random() < getScamChance(spec, rental) * (vehicle.parking?.scamMult ?? 1)) {
          const pawned = pawnVehicle(vehicle, spec, rental.customerName, upg);
          preNotes.push(pawned.notice);
          incidentNeedsAttention = true;
          return {
            ...pawned.vehicle,
            odometerKm: nextOdometer,
            inreyenRemainingKm: wearInreyen(vehicle, kmThisTick),
            condition: nextCondition,
            fuelLevel: nextFuelLevel,
          };
        }
        if (rental.isCharityMission) {
          // Unpaid, but the whole country notices: a large reputation gain, no ledger income
          const viral = rental.charityRewardType === 'viral_csr';
          const gain = Number(((viral ? VIRAL_CSR_REPUTATION_TOPUP : getCharityReputationGain(spec, rental.charityTier ?? 'regional')) * (vehicle.parking?.reputationMult ?? 1)).toFixed(2));
          moveRep('b2c', gain, true);
          if (viral) {
            viralBoostUntilDay = currentDay + VIRAL_BOOST_DAYS;
            hasCsrTaxCredit = true;
          }
          preNotes.push(
            `${rental.charityTier === 'remote' ? 'Remote relief' : 'Relief'} mission complete: ${spec.brand} ${spec.model} (${vehicle.plateNumber}) is back.${viral ? ` +${gain} reputation. Your CSR story went viral: +40% demand and +20% rates for ${VIRAL_BOOST_DAYS} days, and 25% off your next annual PKB.` : ` +${gain} reputation.`}`
          );
        } else if (vip?.failed || rental.charterBreached) {
          // The job already failed (penalties applied when it did): no pay, no reputation
        } else if (vip && rental.isVipSubstitute) {
          cash += rental.payout;
          moveRep('b2b', -VIP_SUBSTITUTE_REPUTATION, true);
          newLedgerEntries.push({
            id: `led-${Date.now()}-${vehicle.uid}`,
            day: currentDay,
            type: 'income',
            category: 'rental',
            description: `VIP substitute payout (25%): ${vip.title} (${spec.brand} ${spec.model}, ${vehicle.plateNumber})`,
            amount: rental.payout,
          });
          preNotes.push(
            `VIP job done with a substitute: ${vip.title}. The client accepted the car but docked reputation for the downgrade. Paid Rp ${rental.payout.toLocaleString('id-ID')}, −${VIP_SUBSTITUTE_REPUTATION} reputation.`
          );
        } else if (vip) {
          cash += rental.payout;
          moveRep('b2b', VIP_SUCCESS_REPUTATION, true);
          newLedgerEntries.push({
            id: `led-${Date.now()}-${vehicle.uid}`,
            day: currentDay,
            type: 'income',
            category: 'rental',
            description: `VIP payout: ${vip.title} (${spec.brand} ${spec.model}, ${vehicle.plateNumber})`,
            amount: rental.payout,
          });
          preNotes.push(`VIP job done: ${vip.title}. Paid Rp ${rental.payout.toLocaleString('id-ID')}, +${VIP_SUCCESS_REPUTATION} reputation.`);
        } else {
          // Uncovered cargo that got wet loses a share of the pay and some B2B reputation
          const soaked = Boolean(rental.commercial && rental.cargoSoaked && !rental.commercial.enclosed);
          const paid = soaked ? Math.round((rental.payout * (1 - RAIN_CARGO_PAYOUT_PENALTY)) / 1000) * 1000 : rental.payout;
          cash += paid;
          // Pickups, cargo vehicles and freight charters earn the B2B score; the ruko's reputation bonus is a retail one
          const channel = rental.commercial ? 'b2b' : getReputationChannel(spec);
          moveRep(channel, (rental.isSpecialCharter ? CHARTER_SUCCESS_REPUTATION : 0.6) * (channel === 'b2c' ? (vehicle.parking?.reputationMult ?? 1) : 1), true);
          if (soaked) {
            moveRep('b2b', -RAIN_CARGO_B2B_PENALTY);
            preNotes.push(`${vehicle.plateNumber}: the rain soaked the open load on this freight trip. Payout cut by ${Math.round(RAIN_CARGO_PAYOUT_PENALTY * 100)}% and −${RAIN_CARGO_B2B_PENALTY} B2B reputation.`);
          }

          newLedgerEntries.push({
            id: `led-${Date.now()}-${vehicle.uid}`,
            day: currentDay,
            type: 'income',
            category: 'rental',
            description: `${rental.commercial ? 'Freight charter payout' : rental.isSpecialCharter ? 'Special Charter payout' : 'Rental payout'}: ${spec.brand} ${spec.model} (${vehicle.plateNumber})`,
            amount: paid,
          });
        }

        // An in-house mechanic tops the tank up right away, at today's pump price
        let fuelAfterTrip = nextFuelLevel;
        let shareAfterTrip = getSubsidizedShare(vehicle);
        if (mechanicRefuel && nextFuelLevel < 99.5) {
          const wantsSubsidized = spec.fuelType === 'Diesel' ? upg.autoRefuelSubsidizedDiesel : upg.autoRefuelSubsidized;
          const quote = calculateRefuelQuote({ ...vehicle, fuelLevel: nextFuelLevel }, spec, fuelPricesNow, wantsSubsidized);
          const tooPricey = upg.inHouseMechanicLevel >= 2 && upg.autoRefuelOnlyAtNormalPrice === true && (quote?.priceVsBase ?? 1) > 1.0001;
          if (quote && quote.cost > 0 && cash >= quote.cost && !tooPricey) {
            cash -= quote.cost;
            fuelAfterTrip = 100;
            shareAfterTrip = blendSubsidizedShare({ ...vehicle, fuelLevel: nextFuelLevel }, quote.subsidized);
            newLedgerEntries.push({
              id: `led-refuel-${Date.now()}-${vehicle.uid}`,
              day: currentDay,
              type: 'expense',
              category: 'fuel',
              description: `In-house ${quote.unit === 'kWh' ? 'charge' : 'refuel'} ${quote.amount.toLocaleString('id-ID')} ${quote.unit} ${quote.productName} @ Rp ${quote.pricePerUnit.toLocaleString('id-ID')}: ${spec.brand} ${spec.model} (${vehicle.plateNumber})`,
              amount: quote.cost,
            });
          }
        }

        const due = trip.repairDue;
        return {
          ...vehicle,
          ...(due
            ? {
                status: 'maintenance' as const,
                maintenanceRemainingHours: Math.max(due.bodyHours ?? 0, due.floodHours ?? 0),
                maintenanceInHouse: undefined,
                repairHold: due.floodHours ? ('flood' as const) : ('body' as const),
                repairRestore: due.restore,
              }
            : { status: 'idle' as const }),
          odometerKm: nextOdometer,
          inreyenRemainingKm: wearInreyen(vehicle, kmThisTick),
          condition: nextCondition,
          fuelLevel: fuelAfterTrip,
          subsidizedShare: shareAfterTrip,
          fuelGrade: keepFuelPolicy(vehicle.fuelGrade),
          activeRental: undefined,
        };
      }

      // Trip still in progress
      const lowConditionWarning =
        nextCondition < 25
          ? 'Low mechanical condition — service immediately after return'
          : nextFuelLevel < 10 && nextFuelLevel > 0
            ? `${isElectric(spec) ? 'Battery' : 'Fuel'} almost empty — it may stall before the trip ends`
            : undefined;

      const inProgress: OwnedVehicle = {
        ...vehicle,
        odometerKm: nextOdometer,
        inreyenRemainingKm: wearInreyen(vehicle, kmThisTick),
        condition: nextCondition,
        fuelLevel: nextFuelLevel,
        activeRental: { ...trip, alertMessage: trip.incidentAlert ?? lowConditionWarning ?? trip.policeAlert },
      };

      // Roll interactive events: road trouble only while driving a leg, extensions only on hire
      const r = inProgress.activeRental!;
      const eventsSoFar = r.eventsTriggered ?? 0;
      const drivingLeg = (r.phase === 'outbound' || r.phase === 'return') && kmThisTick > 0;
      const hour = getHourOfDay(nextHours);
      const canExtend =
        r.phase === 'on_hire' &&
        !r.vip &&
        !r.isCharityMission &&
        !r.charterBreached &&
        hour >= 8 &&
        hour < 20 &&
        (r.endsAtHour ?? 0) - nextHours > 6;

      let kinds: TripEventKind[] | null = null;
      let fuelCaused = false;
      const ranDry = nextFuelLevel <= 0 && kmThisTick > 0;
      if (ranDry) {
        kinds = ['out_of_fuel'];
      } else if (drivingLeg && Math.random() < perStep(
          ROAD_EVENT_CHANCE_PER_DRIVING_HOUR *
            // A car being broken in has no mechanical breakdowns; only the traffic reroute (1 in 4) is left
            (isInInreyen(vehicle) ? 0.25 : 1) *
            market.roadEventMult *
            getUsedIncidentMultiplier(vehicle) *
            getSubsidizedIncidentMultiplier(vehicle),
          deltaHours
        )) {
        // The extra breakdowns of a subsidised tank are engine trouble caused by the fuel
        const subMult = isInInreyen(vehicle) ? 1 : getSubsidizedIncidentMultiplier(vehicle);
        fuelCaused = subMult > 1 && Math.random() < 1 - 1 / subMult;
        kinds = isInInreyen(vehicle)
          ? ['traffic_reroute']
          : fuelCaused ? ['overheating'] : ['flat_tire', 'overheating', 'battery_issue', 'traffic_reroute'];
      } else if (canExtend && Math.random() < perStep(EXTENSION_CHANCE_PER_HOUR, deltaHours)) {
        kinds = ['extension_request'];
      }

      if (kinds && (ranDry || eventsSoFar < MAX_EVENTS_PER_TRIP)) {
        spawnedEventUids.push(vehicle.uid);
        const created = createTripEvent(inProgress, spec, r, kinds);
        if (fuelCaused) {
          const harmed = spec.category !== 'lcgc';
          const dmg = getSubsidizedProfile(spec)?.damageServiceMult ?? 1.5;
          created.message += ` Poor-quality subsidised fuel is the likely cause.${harmed ? ` The engine took damage: condition is capped at ${ENGINE_DAMAGE_MAX_CONDITION}% until an engine overhaul, which costs ${Math.round((dmg - 1) * 100)}% more.` : ''}`;
          if (harmed) {
            inProgress.fuelDamage = true;
            inProgress.condition = Math.min(inProgress.condition, ENGINE_DAMAGE_MAX_CONDITION);
          }
        }
        inProgress.activeRental = {
          ...r,
          eventsTriggered: eventsSoFar + 1,
          currentSpeedKmh: 0,
          localDriveHoursLeft: undefined,
          pendingEvent: created,
        };
      }

      return inProgress;
    }

    return vehicle;
  });

  // Cars never found: insurance pays most of the list price, settling any loan on the car first
  let carriedLoans: VehicleLoan[] = state.loans;
  for (const lost of totalLosses) {
    const spec = getCatalogItem(lost.catalogId);
    updatedFleet = updatedFleet.filter((v) => v.uid !== lost.uid);
    if (!spec) continue;
    const car = `${spec.brand} ${spec.model} (${lost.plateNumber})`;
    const payout = getTotalLossPayout(spec);
    const loan = carriedLoans.find((l) => l.id === lost.loanId || l.vehicleUid === lost.uid);
    cash += payout;
    newLedgerEntries.push({ id: `led-loss-${Date.now()}-${lost.uid}`, day: currentDay, type: 'income', category: 'insurance', description: `Total loss insurance payout: ${car}`, amount: payout });
    if (loan) {
      const owed = loan.remainingPrincipal ?? calculateLoanPayoff(loan);
      cash -= owed;
      newLedgerEntries.push({ id: `led-losspay-${Date.now()}-${lost.uid}`, day: currentDay, type: 'expense', category: 'loan_settlement', description: `Loan settled from insurance: ${car}`, amount: owed });
      carriedLoans = carriedLoans.filter((l) => l !== loan);
    }
    preNotes.push(`${car} was never found. Insurance paid Rp ${payout.toLocaleString('id-ID')}.`);
    incidentNeedsAttention = true;
  }

  // All Risk renews every year while there is cash for it, otherwise the car drops back to TLO
  if (currentDay > prevDay) {
    updatedFleet = updatedFleet.map((v) => {
      if (v.insuranceType !== 'all_risk' || currentDay < (v.insurancePaidUntilDay ?? 0)) return v;
      const spec = getCatalogItem(v.catalogId);
      if (!spec) return v;
      const premium = getAllRiskPremium(spec);
      if (cash < premium) {
        preNotes.push(`${v.plateNumber}: not enough cash to renew All Risk. The car is back on TLO.`);
        return { ...v, insuranceType: 'tlo' as const };
      }
      cash -= premium;
      newLedgerEntries.push({ id: `led-premium-${Date.now()}-${v.uid}`, day: currentDay, type: 'expense', category: 'insurance', description: `All Risk annual renewal: ${spec.brand} ${spec.model} (${v.plateNumber})`, amount: premium });
      return { ...v, insurancePaidUntilDay: currentDay + DAYS_PER_YEAR };
    });
  }
  if (incidentNeedsAttention) newEventSpawned = true;

  // 1b. Automation that answers trip events before the player sees them
  const autoLevel = getActiveAutoLevel(upg);
  const roadsideTier = upg.roadsideAssistanceLevel > 0 ? ROADSIDE_TIERS[upg.roadsideAssistanceLevel as 1 | 2 | 3] : null;
  // HQ utility vehicles come back as their turnaround time runs out
  const utilityDispatches = (upg.activeUtilityDispatches ?? [])
    .map((d) => ({ ...d, remainingHours: roundToMinute(d.remainingHours - deltaHours) }))
    .filter((d) => d.remainingHours > 0);
  const activity: ActivityNote[] = [];
  const note = (text: string) =>
    activity.push({ id: `act-${Math.round(nextHours * 60)}-${activity.length}-${Math.random().toString(36).slice(2, 5)}`, hour: nextHours, text });

  for (const uid of spawnedEventUids) {
    const veh = updatedFleet.find((v) => v.uid === uid);
    const evt = veh?.activeRental?.pendingEvent;
    const spec = veh ? getCatalogItem(veh.catalogId) : undefined;
    if (!veh || !evt || !spec) {
      newEventSpawned = true;
      continue;
    }
    const who = `${spec.brand} ${spec.model} (${veh.plateNumber})`;

    // Level 3 auto-dispatch answers extension requests by comparing the offer with the usual rate
    if (evt.kind === 'extension_request' && autoLevel >= 3) {
      const offered = evt.offeredExtensionRate ?? evt.options[0].payoutDelta;
      const accept = offered >= spec.baseDailyRate;
      const res = resolveTripEvent(
        { ...state, cash, ...reputationFields(book), fleet: updatedFleet, ledger: [] },
        uid,
        accept ? 'a' : 'b'
      );
      if (res.ok) {
        cash = res.state.cash;
        takeRepFrom(res.state);
        updatedFleet = res.state.fleet;
        newLedgerEntries.push(...res.state.ledger);
        note(
          accept
            ? `Auto-accepted ${veh.activeRental?.customerName ?? 'customer'}'s extension for ${who}: +1 day at Rp ${offered.toLocaleString('id-ID')} (usual Rp ${spec.baseDailyRate.toLocaleString('id-ID')}).`
            : `Auto-declined an extension for ${who}: offer Rp ${offered.toLocaleString('id-ID')} was below the usual Rp ${spec.baseDailyRate.toLocaleString('id-ID')}.`
        );
        continue;
      }
    }

    // Auto e-Toll: a Financial Manager keeps the toll cards topped up, so the bypass is taken straight away
    const tollCost = evt.kind === 'traffic_reroute' ? -(evt.options[0].cashDelta ?? 0) : 0;
    if (isFinanceDeskActive(state) && tollCost > 0 && cash >= tollCost) {
      const res = resolveTripEvent({ ...state, cash, ...reputationFields(book), fleet: updatedFleet, ledger: [] }, uid, 'a');
      if (res.ok) {
        cash = res.state.cash;
        takeRepFrom(res.state);
        updatedFleet = res.state.fleet;
        newLedgerEntries.push(...res.state.ledger);
        note(`Auto e-Toll top-up for ${who}: Rp ${tollCost.toLocaleString('id-ID')}, bypass taken.`);
        continue;
      }
    }

    // In-house roadside unit: a free HQ vehicle fixes the breakdown on the spot
    if (
      isRoadsideEvent(evt.kind) &&
      roadsideTier &&
      utilityDispatches.length < roadsideTier.maxUnits &&
      cash >= HQ_ROADSIDE_FEE
    ) {
      cash -= HQ_ROADSIDE_FEE;
      newLedgerEntries.push({
        id: `led-hq-${Date.now()}-${uid}`,
        day: currentDay,
        type: 'expense',
        category: 'trip_event',
        description: `HQ roadside unit: ${evt.title} — ${who}`,
        amount: HQ_ROADSIDE_FEE,
      });
      utilityDispatches.push({
        id: `util-${Math.round(nextHours * 60)}-${uid}`,
        targetVehicleUid: uid,
        remainingHours: roadsideTier.turnaroundHours,
      });
      updatedFleet = updatedFleet.map((v) =>
        v.uid === uid && v.activeRental
          ? { ...v, activeRental: { ...v.activeRental, pendingEvent: undefined, currentSpeedKmh: 0 } }
          : v
      );
      note(`HQ roadside unit fixed ${evt.title.toLowerCase()} on ${who}. Back at HQ in ${roadsideTier.turnaroundHours}h.`);
      continue;
    }

    newEventSpawned = true; // needs the player
  }

  for (const t of preNotes) note(t);

  // 1c. VIP jobs and lawsuits: lapse offers, fail no-shows, settle ignored cases, announce new offers
  const vipRes = advanceVip(
    state.vipBookings ?? [],
    state.legalCases ?? [],
    prevHours,
    nextHours,
    state.eventFrequency ?? 'normal',
    book.b2c,
    upg.legalCounselLevel ?? 0,
    hqCityId,
    isScandalActive(state.scandalUntilDay, currentDay),
    upg.lawyerLevel ?? 0
  );
  cash += vipRes.cashDelta;
  if (vipRes.reputationDelta !== 0) moveRep('b2b', vipRes.reputationDelta);
  newLedgerEntries.push(...vipRes.ledger);
  for (const t of vipRes.notes) note(t);
  if (vipRes.needsAttention || vipRes.cases.length > (state.legalCases ?? []).length) newEventSpawned = true;

  // 1d. In-house mechanic: 30-day payroll, then automatic servicing of worn cars
  let mechanicNextPayDay = upg.mechanicNextPayDay;
  if (upg.inHouseMechanicLevel > 0) {
    const tier = MECHANIC_TIERS[upg.inHouseMechanicLevel];
    if (currentDay > prevDay && mechanicNextPayDay > 0 && currentDay >= mechanicNextPayDay) {
      cash -= tier.monthlySalary;
      mechanicNextPayDay += DAYS_PER_MONTH;
      newLedgerEntries.push({
        id: `led-payroll-${Date.now()}`,
        day: currentDay,
        type: 'expense',
        category: 'maintenance',
        description: `In-house mechanic payroll (Lv.${upg.inHouseMechanicLevel})`,
        amount: tier.monthlySalary,
      });
    }

    // A half overhaul by itself for worn cars (never a full one: that stays the player's call)
    const overhaulAt = getAutoHalfOverhaulThreshold(upg);
    if (overhaulAt !== null) {
      const wornOut = updatedFleet
        .filter((v) => v.status === 'idle' && getExtraWearPct(v) >= overhaulAt)
        .sort((a, b) => getWearKm(b) - getWearKm(a));
      for (const v of wornOut) {
        const spec = getCatalogItem(v.catalogId);
        if (!spec) continue;
        const quote = getOverhaulQuote(v, spec, 'half', upg.inHouseMechanicLevel, serviceCostMult);
        if (cash < quote.cost) continue;
        cash -= quote.cost;
        updatedFleet = updatedFleet.map((x) =>
          x.uid === v.uid ? { ...x, status: 'maintenance' as const, maintenanceRemainingHours: quote.hours, maintenanceInHouse: undefined, overhaulPending: 'half' as const } : x
        );
        newLedgerEntries.push({
          id: `led-autoovh-${Date.now()}-${v.uid}`,
          day: currentDay,
          type: 'expense',
          category: 'maintenance',
          description: `Half overhaul: ${spec.brand} ${spec.model} (${v.plateNumber})`,
          amount: quote.cost,
        });
        note(`In-house mechanic started a half overhaul on ${spec.brand} ${spec.model} (${v.plateNumber}) at ${getExtraWearPct(v)}% extra wear (${quote.hours}h).`);
      }
    }

    if (upg.autoRepairEnabled) {
      // Worst cars first, only into free in-house bays. Cars on the road wait until they are back.
      const worn = updatedFleet
        .filter((v) => v.status === 'idle' && (v.condition <= getMechanicThreshold(upg) || v.fuelDamage))
        .sort((a, b) => a.condition - b.condition);
      for (const v of worn) {
        const spec = getCatalogItem(v.catalogId);
        const quote = getServiceQuote(v, spec, upg, updatedFleet, serviceCostMult);
        if (!spec || !quote.inHouse || cash < quote.cost) continue;
        cash -= quote.cost;
        updatedFleet = updatedFleet.map((x) =>
          x.uid === v.uid
            ? { ...x, status: 'maintenance' as const, maintenanceRemainingHours: quote.hours, maintenanceInHouse: true }
            : x
        );
        newLedgerEntries.push({
          id: `led-autoservice-${Date.now()}-${v.uid}`,
          day: currentDay,
          type: 'expense',
          category: 'maintenance',
          description: `${quote.overhaul ? 'In-house engine overhaul' : 'In-house service'}: ${spec.brand} ${spec.model} (${v.plateNumber})`,
          amount: quote.cost,
        });
        note(`In-house mechanic took ${spec.brand} ${spec.model} (${v.plateNumber}) in for service at ${Math.round(v.condition)}% condition (${quote.hours}h).`);
      }
    }
  }

  // Engine-damaged cars stay capped until they get an overhaul
  if (updatedFleet.some((v) => v.fuelDamage && v.condition > ENGINE_DAMAGE_MAX_CONDITION)) {
    updatedFleet = updatedFleet.map((v) => (v.fuelDamage && v.condition > ENGINE_DAMAGE_MAX_CONDITION ? { ...v, condition: ENGINE_DAMAGE_MAX_CONDITION } : v));
  }

  // 1e. Vehicle tax: annual PKB every 360 days per car, plate renewal every 1800 days.
  // With auto-pay on and the cash there it is paid at once; otherwise the car is marked overdue.
  const autoPayTaxes = state.autoPayTaxes !== false;
  if (hqCityId && currentDay > prevDay) {
    updatedFleet = updatedFleet.map((v, index) => {
      const spec = getCatalogItem(v.catalogId);
      if (!spec) return v;
      // Cars from before taxes existed start their first cycle today
      const anchored: OwnedVehicle =
        v.registeredDay !== undefined && v.lastAnnualTaxDay !== undefined && v.lastPlateRenewalDay !== undefined
          ? v
          : {
              ...v,
              registeredDay: v.registeredDay ?? currentDay,
              lastAnnualTaxDay: v.lastAnnualTaxDay ?? v.registeredDay ?? currentDay,
              lastPlateRenewalDay: v.lastPlateRenewalDay ?? v.registeredDay ?? currentDay,
            };
      if (isFinanceDeskActive(state)) {
        const paid = autoPayVehicleTax(anchored, index, hqCityId, entity, currentDay, cash, hasCsrTaxCredit);
        if (paid) {
          if (paid.creditUsed) hasCsrTaxCredit = false;
          cash -= paid.cost;
          newLedgerEntries.push(...paid.entries);
          return paid.vehicle;
        }
      }
      const due = getTaxDue(anchored, index, hqCityId, entity, currentDay);
      if (!due.annualDue && !due.plateDue) {
        return anchored.taxOverdueSinceDay !== undefined
          ? { ...anchored, taxOverdueSinceDay: undefined, overduePlateRenewal: undefined }
          : anchored;
      }
      if (autoPayTaxes && cash >= due.total - (hasCsrTaxCredit && due.annualDue ? Math.round(due.annual * CSR_TAX_CREDIT_DISCOUNT) : 0)) {
        const settled = settleVehicleTax(anchored, index, hqCityId, entity, currentDay, hasCsrTaxCredit);
        if (settled) {
          if (settled.creditUsed) hasCsrTaxCredit = false;
          cash -= settled.cost;
          newLedgerEntries.push(...settled.entries);
          return settled.vehicle;
        }
      }
      // Can't or won't pay now: it stays due and the car is exposed to traffic stops
      return {
        ...anchored,
        taxOverdueSinceDay: anchored.taxOverdueSinceDay ?? currentDay,
        overduePlateRenewal: due.plateDue || anchored.overduePlateRenewal || undefined,
      };
    });

    // 1f. Police: a rented car with overdue tax risks a traffic stop each day
    const stopChance = city.policeEnforcementDailyChance;
    if (stopChance > 0) {
      const fine = stopChance >= 0.15 ? 500_000 : stopChance >= 0.1 ? 350_000 : 250_000;
      // 3–5 reputation points, larger where police are stricter (5 at the Jakarta level)
      const repLoss = Number((3 + 2 * Math.min(1, stopChance / 0.18)).toFixed(2));
      updatedFleet = updatedFleet.map((v) => {
        if (v.status !== 'rented' || v.taxOverdueSinceDay === undefined || !v.activeRental) return v;
        if (Math.random() >= stopChance) return v;
        const spec = getCatalogItem(v.catalogId);
        cash -= fine;
        moveRep(getReputationChannel(spec), -repLoss);
        newLedgerEntries.push({
          id: `led-ticket-${Date.now()}-${v.uid}`,
          day: currentDay,
          type: 'expense',
          category: 'tax',
          description: `Traffic stop fine (expired STNK): ${spec ? `${spec.brand} ${spec.model}` : ''} (${v.plateNumber})`,
          amount: fine,
        });
        const text = `Traffic stop: expired STNK. Fined Rp ${fine.toLocaleString('id-ID')} and −${repLoss} reputation. Pay the vehicle tax.`;
        preNotes.push(`${v.plateNumber}: ${text}`);
        const rental = v.activeRental;
        if (!rental.isSpecialCharter || rental.charterBreached) {
          return { ...v, activeRental: { ...rental, policeAlert: text, alertMessage: text } };
        }
        // A tax stop also breaks a charter contract, on top of the fine
        const penalty = getCharterBreachPenalty(rental.charterValue ?? rental.payout);
        cash -= penalty;
        moveRep(getReputationChannel(spec), -CHARTER_BREACH_REPUTATION);
        newLedgerEntries.push({
          id: `led-charter-${Date.now()}-${v.uid}`,
          day: currentDay,
          type: 'expense',
          category: 'fine',
          description: `Special Charter breach penalty: ${spec ? `${spec.brand} ${spec.model}` : ''} (${v.plateNumber})`,
          amount: penalty,
        });
        preNotes.push(`${v.plateNumber}: Special Charter contract broken by the traffic stop. No payout and −${CHARTER_BREACH_REPUTATION} reputation.`);
        return { ...v, activeRental: { ...rental, payout: 0, charterBreached: true, policeAlert: text, alertMessage: text } };
      });
    }
  }

  // 1g. Damage claims against crashed renters settle after a few days
  let crashRecoveries = state.crashRecoveries ?? [];
  const settled = crashRecoveries.filter((r) => currentDay >= r.dueDay);
  if (settled.length > 0) {
    crashRecoveries = crashRecoveries.filter((r) => currentDay < r.dueDay);
    for (const r of settled) {
      cash += r.amount;
      newLedgerEntries.push({ id: `led-${r.id}`, day: currentDay, type: 'income', category: 'legal', description: r.description, amount: r.amount });
      note(`Your lawyer settled a damage claim: +Rp ${r.amount.toLocaleString('id-ID')}.`);
    }
  }
  crashRecoveries = [...crashRecoveries, ...newRecoveries];

  // 1h. Garages: rent, eviction, property tax, overflow parking and wear on parked cars
  let garages = state.garages;
  if (garages && currentDay > prevDay) {
    const property = advanceGarageDay({
      cash,
      garages,
      fleet: updatedFleet,
      upgrades: upg,
      currentDay,
      days: currentDay - prevDay,
      graceUntilDay: state.parkingGraceUntilDay,
      flooded: isFloodActive(state.marketEvents, hqCityId),
      financeDesk: isFinanceDeskActive(state),
    });
    cash = property.cash;
    garages = property.garages;
    updatedFleet = property.fleet;
    newLedgerEntries.push(...property.ledger);
    for (const n of property.notes) note(n);
    if (property.notes.length > 0) newEventSpawned = true;
  }

  // 1i. With a Financial Manager at the desk, Uji KIR is renewed a few days before it lapses
  if (currentDay > prevDay && isFinanceDeskActive(state)) {
    updatedFleet = updatedFleet.map((v) => {
      const spec = getCatalogItem(v.catalogId);
      if (!spec || !getCommercialSpec(spec) || v.kirDueDay === undefined) return v;
      const left = v.kirDueDay - currentDay;
      const fee = getKirFee(spec);
      if (left < 0 || left > KIR_AUTO_RENEW_DAYS_BEFORE || cash < fee) return v;
      cash -= fee;
      newLedgerEntries.push({
        id: `led-kir-${currentDay}-${v.uid}`,
        day: currentDay,
        type: 'expense',
        category: 'tax',
        description: `Uji KIR (auto-renewed): ${spec.brand} ${spec.model} (${v.plateNumber})`,
        amount: fee,
      });
      moveRep('b2b', KIR_COMPLIANCE_REPUTATION);
      return { ...v, kirDueDay: v.kirDueDay + KIR_INTERVAL_DAYS, kirStatus: 'ok' as const };
    });
  }

  // 2. Process Monthly Loan Installments when crossing a new in-game day
  let updatedLoans: VehicleLoan[] = carriedLoans;
  if (currentDay > prevDay && carriedLoans.length > 0) {
    updatedLoans = carriedLoans
      .map((loan) => {
        if (currentDay >= loan.nextDueDay && loan.monthsRemaining > 0) {
          cash -= loan.monthlyInstallment;
          const targetCar = updatedFleet.find((v) => v.uid === loan.vehicleUid);
          const spec = targetCar ? getCatalogItem(targetCar.catalogId) : undefined;
          const { remainingAfter } = applyInstallment(loan);
          const bankName = getBank(loan.bankId)?.name;

          newLedgerEntries.push({
            id: `led-loan-${Date.now()}-${loan.id}`,
            day: currentDay,
            type: 'expense',
            category: 'installment',
            description: `Loan installment (${loan.tenorMonths - loan.monthsRemaining + 1}/${loan.tenorMonths}): ${
              spec ? `${spec.brand} ${spec.model}` : loan.vehicleUid
            }${bankName ? ` · ${bankName}` : ''}`,
            amount: loan.monthlyInstallment,
          });

          if (cash < 0) {
            moveRep('both', -2.0);
          }

          return {
            ...loan,
            monthsRemaining: loan.monthsRemaining - 1,
            nextDueDay: loan.nextDueDay + DAYS_PER_MONTH,
            remainingPrincipal: remainingAfter,
          };
        }
        return loan;
      })
      .filter((loan) => loan.monthsRemaining > 0);
  }

  // 2b. Working-capital loans are paid on the same 30-day rhythm
  let updatedCashLoans: CashLoan[] = state.cashLoans ?? [];
  if (currentDay > prevDay && updatedCashLoans.length > 0) {
    updatedCashLoans = updatedCashLoans
      .map((loan) => {
        if (currentDay < loan.nextDueDay || loan.monthsRemaining <= 0) return loan;
        cash -= loan.monthlyInstallment;
        const { remainingAfter } = applyInstallment(loan);
        newLedgerEntries.push({
          id: `led-cashloan-${Date.now()}-${loan.id}`,
          day: currentDay,
          type: 'expense',
          category: 'installment',
          description: `Working-capital installment (${loan.tenorMonths - loan.monthsRemaining + 1}/${loan.tenorMonths}) · ${getBank(loan.bankId)?.name ?? 'bank'}`,
          amount: loan.monthlyInstallment,
        });
        if (cash < 0) moveRep('both', -2.0);
        return {
          ...loan,
          monthsRemaining: loan.monthsRemaining - 1,
          nextDueDay: loan.nextDueDay + DAYS_PER_MONTH,
          remainingPrincipal: remainingAfter,
        };
      })
      .filter((loan) => loan.monthsRemaining > 0);
  }

  // 2c. Bank Nusantara reviews its base rate every 90 days
  let centralBankRate = state.centralBankRate ?? CENTRAL_BANK.initialBaseRate;
  const rateBeforeReview = centralBankRate;
  if (Math.floor((currentDay - 1) / CENTRAL_BANK.adjustmentCycleDays) > Math.floor((prevDay - 1) / CENTRAL_BANK.adjustmentCycleDays)) {
    const step = pickRandom([...CENTRAL_RATE_STEPS]);
    const next = stepCentralBankRate(centralBankRate, step);
    const pct = (r: number) => `${(r * 100).toFixed(2).replace(/0$/, '')}%`;
    note(
      next === centralBankRate
        ? `${CENTRAL_BANK.name} kept its base rate at ${pct(centralBankRate)} (already at its limit).`
        : `${CENTRAL_BANK.name} ${next > centralBankRate ? 'raised' : 'cut'} its base rate from ${pct(centralBankRate)} to ${pct(next)}. New loans follow it.`
    );
    centralBankRate = next;
  }

  // 2e. Treasury and the PT's obligations (once per new day)
  let depositos = state.depositos ?? [];
  let reksadanaHoldings = state.reksadanaHoldings ?? [];
  let financeDaily = state.financeDaily ?? [];
  if (currentDay > prevDay) {
    const manager = state.financialManager ?? null;
    const treasury = advanceTreasury(
      depositos,
      reksadanaHoldings,
      prevDay,
      currentDay,
      centralBankRate,
      centralBankRate > rateBeforeReview,
      manager
    );
    depositos = treasury.depositos;
    reksadanaHoldings = treasury.holdings;
    cash += treasury.cashDelta;
    newLedgerEntries.push(...treasury.ledger);
    for (const n of treasury.notes) note(n);
    if (state.legalEntity === 'pt') {
      const pt = computePtObligations(prevDay, currentDay, updatedFleet.length, financeDaily, state.ptUpgradedDay, getPtComplianceMults(manager));
      cash += pt.cashDelta;
      newLedgerEntries.push(...pt.ledger);
      for (const n of pt.notes) note(n);
    }
  }
  // 2f. The Financial Manager's daily round (salary, audit flags, liquidity, sweep) and any asset recovery
  let financialManager = state.financialManager ?? null;
  let financialRecoveries = state.financialRecoveries ?? [];
  let financialManagerCandidates = state.financialManagerCandidates ?? [];
  let financialManagerRefreshDay = state.financialManagerRefreshDay;
  if (currentDay > prevDay) {
    const round = advanceFinancialManager({
      manager: financialManager,
      officeLevel: state.financeOfficeLevel ?? 0,
      autoInvest: state.financialManagerAutoInvest !== false,
      investLimit: state.financialManagerInvestLimit === undefined ? FM_DEFAULT_INVEST_LIMIT_IDR : state.financialManagerInvestLimit,
      recoveries: financialRecoveries,
      cash,
      depositos,
      holdings: reksadanaHoldings,
      loans: updatedLoans,
      cashLoans: updatedCashLoans,
      fleet: updatedFleet,
      garageRent: (garages ?? []).reduce((sum, g) => sum + (g.ownership === 'leased' ? g.monthlyRent : 0), 0),
      entity,
      hqCityId,
      reputation,
      centralRate: centralBankRate,
      financeDaily,
      ptUpgradedDay: state.ptUpgradedDay,
      upgrades: { ...upg, mechanicNextPayDay },
      prevDay,
      currentDay,
    });
    financialManager = round.manager;
    financialRecoveries = round.recoveries;
    cash = round.cash;
    depositos = round.depositos;
    reksadanaHoldings = round.holdings;
    newLedgerEntries.push(...round.ledger);
    for (const n of round.notes) note(n);
    if (round.needsAttention) newEventSpawned = true;
    if (entity !== 'personal' && (state.financeOfficeLevel ?? 0) >= 1 && isFmBoardStale(financialManagerRefreshDay, currentDay)) {
      financialManagerCandidates = createFinancialManagerCandidates();
      financialManagerRefreshDay = currentDay;
    }
  }
  // Count what happened since the last tick (including player actions) into the rolling revenue / cost record
  {
    const cursorIdx = state.financeCursor ? state.ledger.findIndex((e) => e.id === state.financeCursor) : -1;
    const sinceLast = cursorIdx > 0 ? state.ledger.slice(0, cursorIdx) : [];
    financeDaily = mergeDailyFinance(financeDaily, [...sinceLast, ...newLedgerEntries], currentDay);
  }

  // 2d. The soft-bankruptcy warning can be shown again once the company is back in the black
  const bankruptcyPromptDismissed = (state.bankruptcyPromptDismissed ?? false) && cash <= 0;

  // 3. Age Existing Requests & Spawn New Ones
  const activeRequests = state.requests
    .map((req) => ({ ...req, expiresInHours: req.expiresInHours - deltaHours }))
    .filter((req) => req.expiresInHours > 0);

  // Disaster relief: a rare offer for players in trouble. Cooldown and rules are fixed, whatever the event setting.
  let lastCharityEventDay = state.lastCharityEventDay;
  if (state.requests.some((r) => r.isCharityMission) && !activeRequests.some((r) => r.isCharityMission)) {
    // The offer lapsed unanswered: it doesn't use up the whole cooldown
    lastCharityEventDay = currentDay - (CHARITY_COOLDOWN_DAYS - CHARITY_RETRY_DAYS);
  }
  if (
    currentDay > prevDay &&
    (reputation < CHARITY_MAX_REPUTATION || reputation >= CHARITY_VOLUNTEER_MIN_REPUTATION) &&
    currentDay - (lastCharityEventDay ?? -999) >= CHARITY_COOLDOWN_DAYS &&
    !activeRequests.some((r) => r.isCharityMission) &&
    !updatedFleet.some((v) => v.activeRental?.isCharityMission) &&
    updatedFleet.some(canEverServeCharity) &&
    Math.random() < CHARITY_DAILY_CHANCE
  ) {
    const canRemote = updatedFleet.some(canEverServeRemoteCharity);
    const canRegional = updatedFleet.some((v) => {
      const sp = getCatalogItem(v.catalogId);
      return Boolean(sp && isCharityModel(sp) && sp.seats >= 7);
    });
    // A company in good standing is offered the big 60-day 4x4 mission whenever it owns one; others get it some of the time
    const volunteer = reputation >= CHARITY_VOLUNTEER_MIN_REPUTATION;
    const tier: CharityTier =
      canRemote && (volunteer || !canRegional || Math.random() < REMOTE_CHARITY_SHARE) ? 'remote' : 'regional';
    activeRequests.unshift(createCharityRequest(nextHours, hqCityId, tier, undefined, reputation >= CHARITY_VOLUNTEER_MIN_REPUTATION ? 'viral_csr' : 'reputation'));
    lastCharityEventDay = currentDay;
    newEventSpawned = true;
  }

  const maxQueueSize = Math.min(8, 3 + Math.floor(updatedFleet.length * 0.8));
  // Inquiries follow the working day: quiet overnight, busiest late morning
  const hour = getHourOfDay(prevHours);
  const demandByHour =
    hour < 6 ? 0.15 : hour < 9 ? 1.0 : hour < 17 ? 1.3 : hour < 21 ? 0.9 : 0.4;
  const viralActive = isViralBoostActive(viralBoostUntilDay, currentDay);
  // A ruko on the main road or a hub only helps while cars are actually kept there
  const inUse = [...new Set(updatedFleet.flatMap((v) => (v.parking?.archetype ? [v.parking.archetype] : [])))].map((a) => GARAGE_ARCHETYPES[a]);
  const garageDemandMult = 1 + Math.max(0, ...inUse.map((a) => a.demandBonus ?? 0));
  const premiumBonus = Math.max(0, ...inUse.map((a) => a.premiumDemandBonus ?? 0));
  const spawnPerHour =
    garageDemandMult *
    (0.28 + (book.b2c / 100) * 0.25) * demandByHour * market.demandMult * (viralActive ? VIRAL_DEMAND_MULT : 1) * (isScandalActive(state.scandalUntilDay, currentDay) ? SCANDAL_DEMAND_MULT : 1);

  if (
    activeRequests.length < maxQueueSize &&
    Math.random() < perStep(spawnPerHour, deltaHours)
  ) {
    activeRequests.push(
      createRentalRequest(
        updatedFleet,
        reputation,
        market.payoutMult * city.payoutMultiplier * (viralActive ? VIRAL_PAYOUT_MULT : 1),
        hqCityId,
        viralActive,
        activeRequests
      )
    );
  }

  // The transit hub brings extra Premium and Special customers
  if (premiumBonus > 0 && activeRequests.length < maxQueueSize && Math.random() < perStep(spawnPerHour * premiumBonus, deltaHours)) {
    const owned = updatedFleet.flatMap((v) => {
      const sp = getCatalogItem(v.catalogId);
      return sp && getTier(sp) !== 'standard' ? [getTier(sp) as BookingClass] : [];
    });
    activeRequests.push(
      createRentalRequest(updatedFleet, book.b2c, market.payoutMult * city.payoutMultiplier * (viralActive ? VIRAL_PAYOUT_MULT : 1), hqCityId, false, activeRequests, undefined, undefined, owned.length > 0 ? pickRandom(owned) : 'premium')
    );
  }

  // Cars on a fast charger draw extra bookings, in proportion to their share of the fleet
  const charged = updatedFleet.filter((v) => (v.parking?.evDemandBonus ?? 0) > 0);
  if (
    charged.length > 0 &&
    activeRequests.length < maxQueueSize &&
    Math.random() < perStep((spawnPerHour * FAST_CHARGER_EV_DEMAND_BONUS * charged.length) / updatedFleet.length, deltaHours)
  ) {
    activeRequests.push(
      createRentalRequest(updatedFleet, book.b2c, market.payoutMult * city.payoutMultiplier * (viralActive ? VIRAL_PAYOUT_MULT : 1), hqCityId, false, activeRequests, undefined, undefined, undefined, getCatalogItem(pickRandom(charged).catalogId))
    );
  }

  // Freight charters (Sewa Niaga): clients call once the company runs commercial vehicles, more as B2B grows
  const commercialCount = updatedFleet.filter((v) => getFreightProfile(getCatalogItem(v.catalogId))).length;
  if (commercialCount > 0 && Math.random() < perStep((0.025 + (book.b2b / 100) * 0.06) * demandByHour * market.demandMult * Math.min(1.5, 0.6 + 0.2 * commercialCount), deltaHours)) {
    const job = createCommercialRequest(updatedFleet, book.b2b, market.payoutMult * city.payoutMultiplier * (viralActive ? VIRAL_PAYOUT_MULT : 1), hqCityId, activeRequests);
    if (job) activeRequests.push(job);
  }

  // Special Charters: a separate, rarer stream for companies with some standing and no scandal
  if (
    book.b2c >= CHARTER_MIN_REPUTATION &&
    !isScandalActive(state.scandalUntilDay, currentDay) &&
    updatedFleet.length > 0 &&
    activeRequests.length < maxQueueSize &&
    activeRequests.filter((r) => r.isSpecialCharter).length < CHARTER_MAX_OPEN &&
    Math.random() < perStep(CHARTER_SPAWN_PER_HOUR * demandByHour * market.demandMult, deltaHours)
  ) {
    activeRequests.push(
      createSpecialCharterRequest(updatedFleet, book.b2c, market.payoutMult * city.payoutMultiplier * (viralActive ? VIRAL_PAYOUT_MULT : 1), hqCityId, nextHours)
    );
  }

  // 3b. Auto-dispatch upgrade: VIP concierge first (level 4), then queued picks and new ones
  const upgrades = state.upgrades ?? DEFAULT_UPGRADES;
  const livery = getLivery(state);
  const vipAuto = runAutoVipDispatch(updatedFleet, vipRes.bookings, upgrades, nextHours, livery);
  for (const n of vipAuto.notes) note(n);
  const dispatched = runAutoDispatch(
    vipAuto.fleet,
    activeRequests,
    upgrades,
    nextHours,
    state.speed,
    getFuelPrices(state.marketEvents),
    livery,
    city.fuelMultiplier
  );

  // 4. Seasonal / market events: expire finished ones, maybe start a new one
  const usedListings = advanceUsedListings(state.usedListings ?? [], prevHours, nextHours, hqCityId);
  const refurbDue = state.refurbRefreshAtHour === undefined || nextHours >= state.refurbRefreshAtHour;
  const refurbListings = refurbDue ? createRefurbStock(nextHours, hqCityId) : state.refurbListings;
  const refurbRefreshAtHour = refurbDue ? nextHours + REFURB.refreshDays * HOURS_PER_DAY : state.refurbRefreshAtHour;
  const marketEvents = advanceMarketEvents(
    localEvents,
    state.eventFrequency ?? 'normal',
    prevHours,
    nextHours,
    hqCityId
  );

  let nextState: GameState = {
    ...state,
    cash,
    ...reputationFields(book),
    viralBoostUntilDay: isViralBoostActive(viralBoostUntilDay, currentDay) ? viralBoostUntilDay : undefined,
    scandalUntilDay: isScandalActive(state.scandalUntilDay, currentDay) ? state.scandalUntilDay : undefined,
    hasCsrTaxCredit,
    totalHoursElapsed: nextHours,
    marketEvents,
    usedListings,
    refurbListings,
    refurbRefreshAtHour,
    speed: newEventSpawned && state.autoPauseOnEvents ? 0 : state.speed,
    fleet: dispatched.fleet,
    garages,
    requests: dispatched.requests,
    loans: updatedLoans,
    upgrades: { ...upg, activeUtilityDispatches: utilityDispatches, mechanicNextPayDay },
    cashLoans: updatedCashLoans,
    centralBankRate,
    depositos,
    reksadanaHoldings,
    financialManager,
    financialRecoveries,
    crashRecoveries,
    financialManagerCandidates,
    financialManagerRefreshDay,
    financeDaily,
    financeCursor: (newLedgerEntries[0] ?? state.ledger[0])?.id,
    bankruptcyPromptDismissed,
    vipBookings: vipAuto.bookings,
    legalCases: vipRes.cases,
    lastCharityEventDay,
    activityLog: [...activity, ...(state.activityLog ?? [])].slice(0, 20),
    ledger: [...newLedgerEntries, ...state.ledger].slice(0, 150),
    // Recorded from the full list, before any of it can be trimmed off the ledger
    cashflow: recordCashflow(state.cashflow ?? createCashflowFromLedger(state.ledger, prevDay), newLedgerEntries, currentDay),
  };
  const bookedLedger = new Set(nextState.ledger);

  // 5. Ignored events time out to option `b` (always free, so it cannot fail on cash)
  for (const uid of autoResolveUids) {
    const res = resolveTripEvent(nextState, uid, 'b');
    if (res.ok) nextState = res.state;
  }

  const late = nextState.ledger.filter((e) => !bookedLedger.has(e));
  if (late.length) nextState = { ...nextState, cashflow: recordCashflow(nextState.cashflow, late, currentDay) };

  return nextState;
};

/* ------------------------------------------------------------------ */
/* Financial Manager (CV and PT)                                       */
/* ------------------------------------------------------------------ */

const rollUmpMultiplier = ([min, max]: [number, number]): number => Math.round((min + Math.random() * (max - min)) * 100) / 100;

export const createFinancialManagerCandidates = (): FinancialManagerCandidate[] =>
  Array.from({ length: FM_CANDIDATE_COUNT }, () => {
    const archetype = pickRandom(Object.keys(FINANCIAL_MANAGERS) as FinancialManagerArchetype[]);
    return {
      id: `fm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: generateIndividualCustomerName(),
      archetype,
      umpMultiplier: rollUmpMultiplier(FINANCIAL_MANAGERS[archetype].umpRange),
    };
  });

export const getFinancialManagerSalary = (manager: { umpMultiplier: number }, hqCityId: string | null | undefined): number =>
  Math.round(getCityOrNeutral(hqCityId).ump * manager.umpMultiplier);

/** Deposito rate change for a position opened now; the auto-management spread applies only to the manager's own */
export const getFmDepositoBonus = (manager: HiredFinancialManager | null | undefined, managed = false): number => {
  if (!manager) return 0;
  const spec = FINANCIAL_MANAGERS[manager.archetype];
  return spec.depositoBonus - (managed ? spec.autoSpread : 0);
};

/** The same for a Reksadana holding's annual return */
export function getFmFundBonus(manager: HiredFinancialManager | null | undefined, managed = false): number {
  if (!manager) return 0;
  const spec = FINANCIAL_MANAGERS[manager.archetype];
  return spec.fundBonus - (managed ? spec.autoSpread : 0);
}

/** The desk and a manager together run the daily automation */
export const isFinanceDeskActive = (state: { financeOfficeLevel?: number; financialManager?: HiredFinancialManager | null }): boolean =>
  (state.financeOfficeLevel ?? 0) >= 1 && Boolean(state.financialManager);

/**
 * Auto Tax Payment: settles a car's overdue bill, or one falling due within the lead time, if the cash covers it.
 * Paying early keeps the cycle: the next one is still counted from the original due date.
 */
export const autoPayVehicleTax = (
  vehicle: OwnedVehicle,
  fleetIndex: number,
  hqCityId: string | null,
  entity: LegalEntityType,
  currentDay: number,
  cash: number,
  csrCredit: boolean
) => {
  const lookDay = vehicle.taxOverdueSinceDay !== undefined ? currentDay : currentDay + FM_TAX_LEAD_DAYS;
  const due = getTaxDue(vehicle, fleetIndex, hqCityId, entity, lookDay);
  const settled = settleVehicleTax(vehicle, fleetIndex, hqCityId, entity, lookDay, csrCredit);
  if (!settled || cash < settled.cost) return null;
  const registered = vehicle.registeredDay ?? currentDay;
  const paidFrom = (last: number | undefined, cycle: number) => Math.max(currentDay, (last ?? registered) + cycle);
  return {
    ...settled,
    entries: settled.entries.map((e) => ({ ...e, day: currentDay })),
    vehicle: {
      ...settled.vehicle,
      ...(due.annualDue ? { lastAnnualTaxDay: paidFrom(vehicle.lastAnnualTaxDay, DAYS_PER_YEAR) } : {}),
      ...(due.plateDue ? { lastPlateRenewalDay: paidFrom(vehicle.lastPlateRenewalDay, DAYS_PER_PLATE_CYCLE) } : {}),
    },
  };
};

/** What a PT's overhead and PPh Badan are multiplied by: a surcharge for doing the books by hand */
export const getPtComplianceMults = (manager: HiredFinancialManager | null | undefined): { overhead: number; pph: number } =>
  manager
    ? { overhead: 1, pph: FINANCIAL_MANAGERS[manager.archetype].pphMult }
    : { overhead: PT_MANUAL_BOOKKEEPING_MULT, pph: PT_MANUAL_BOOKKEEPING_MULT };

interface FinancialRoundInput {
  /** Monthly rent of all leased garages */
  garageRent: number;
  manager: HiredFinancialManager | null;
  officeLevel: number;
  autoInvest: boolean;
  /** null = no limit */
  investLimit: number | null;
  recoveries: FinancialRecovery[];
  cash: number;
  depositos: DepositoPosition[];
  holdings: ReksadanaHolding[];
  loans: VehicleLoan[];
  cashLoans: CashLoan[];
  fleet: OwnedVehicle[];
  entity: LegalEntityType;
  hqCityId: string | null;
  reputation: number;
  centralRate: number;
  financeDaily: DailyFinance[];
  ptUpgradedDay: number | undefined;
  upgrades: UpgradesState;
  prevDay: number;
  currentDay: number;
}

/** Loan, tax, overhead and payroll bills falling due within the next few days */
const getUpcomingBills = (s: FinancialRoundInput, manager: HiredFinancialManager): number => {
  const until = s.currentDay + FM_SHIELD_DAYS;
  const loans = [...s.loans, ...s.cashLoans].filter((l) => l.monthsRemaining > 0 && l.nextDueDay <= until).reduce((sum, l) => sum + l.monthlyInstallment, 0);
  const taxes = s.hqCityId
    ? s.fleet.reduce((sum, v, i) => sum + getTaxDue(v, i, s.hqCityId, s.entity, until).total, 0)
    : 0;
  const pt = s.entity === 'pt' ? -computePtObligations(s.currentDay, until, s.fleet.length, s.financeDaily, s.ptUpgradedDay, getPtComplianceMults(manager)).cashDelta : 0;
  const mechanic =
    s.upgrades.inHouseMechanicLevel > 0 && s.upgrades.mechanicNextPayDay <= until ? MECHANIC_TIERS[s.upgrades.inHouseMechanicLevel].monthlySalary : 0;
  const sinceHire = s.currentDay - manager.hiredDay;
  const ownPay = Math.floor((sinceHire + FM_SHIELD_DAYS) / FM_PAY_CYCLE_DAYS) > Math.floor(sinceHire / FM_PAY_CYCLE_DAYS) ? getFinancialManagerSalary(manager, s.hqCityId) : 0;
  return loans + taxes + pt + mechanic + ownPay + s.garageRent;
};

/** Bills that come round every month */
const getMonthlyBills = (s: FinancialRoundInput, manager: HiredFinancialManager): number =>
  [...s.loans, ...s.cashLoans].filter((l) => l.monthsRemaining > 0).reduce((sum, l) => sum + l.monthlyInstallment, 0) +
  (s.entity === 'pt'
    ? Math.round((PT_MONTHLY_BASE_OVERHEAD_IDR + Math.max(0, s.fleet.length - 10) * PT_MONTHLY_PER_UNIT_OVERHEAD_IDR) * getPtComplianceMults(manager).overhead)
    : 0) +
  (s.upgrades.inHouseMechanicLevel > 0 ? MECHANIC_TIERS[s.upgrades.inHouseMechanicLevel].monthlySalary : 0) +
  s.garageRent +
  getFinancialManagerSalary(manager, s.hqCityId);

/** One new day with (or after) a Financial Manager. Pure apart from Math.random. */
export const advanceFinancialManager = (input: FinancialRoundInput) => {
  const { currentDay, prevDay, hqCityId, entity } = input;
  let { manager, cash, depositos, holdings } = input;
  const ledger: LedgerEntry[] = [];
  const notes: string[] = [];
  let needsAttention = false;
  const entry = (id: string, type: LedgerEntry['type'], category: LedgerEntry['category'], description: string, amount: number) =>
    ledger.push({ id: `led-fm-${id}-${currentDay}-${Math.random().toString(36).slice(2, 6)}`, day: currentDay, type, category, description, amount });

  // A Corporate Lawyer's asset freeze pays out when it matures, whoever is (or isn't) hired now
  const recoveries = input.recoveries.filter((r) => {
    if (currentDay < r.dueDay) return true;
    cash += r.amount;
    entry('recovery', 'income', 'legal', `Asset freeze recovery: ${r.name}`, r.amount);
    notes.push(`The Corporate Lawyer's asset freeze recovered ${formatRp(r.amount)} from ${r.name}.`);
    return false;
  });
  const done = () => ({ manager, recoveries, cash, depositos, holdings, ledger, notes, needsAttention });
  if (!manager || entity === 'personal' || input.officeLevel < 1) return done();
  const spec = FINANCIAL_MANAGERS[manager.archetype];
  const liquid = () => Math.max(0, cash) + holdings.reduce((sum, h) => sum + h.currentValue, 0);

  // 1. Flagged and not fired in time: gone, with part of the cash and Reksadana. Depositos are out of reach.
  if (manager.auditFlaggedDay !== undefined && currentDay - manager.auditFlaggedDay >= FM_AUDIT_WINDOW_DAYS) {
    const stolen = Math.min(FM_THEFT_CAP_IDR, Math.round(liquid() * FM_THEFT_SHARE));
    const fromCash = Math.min(stolen, Math.max(0, cash));
    cash -= fromCash;
    const funds = holdings.reduce((sum, h) => sum + h.currentValue, 0);
    const keep = funds > 0 ? 1 - Math.min(1, (stolen - fromCash) / funds) : 1;
    if (keep < 1) {
      holdings = holdings
        .map((h) => ({ ...h, currentValue: Math.round(h.currentValue * keep), investedPrincipal: Math.round(h.investedPrincipal * keep) }))
        .filter((h) => h.currentValue > 0);
    }
    if (stolen > 0) entry('theft', 'expense', 'embezzlement', `Embezzled by Financial Manager ${manager.name}`, stolen);
    notes.push(`Financial Manager ${manager.name} ran away with ${formatRp(stolen)}.`);
    const recoveryShare = getFmRecoveryShare(input.upgrades.lawyerLevel ?? 0);
    if (stolen > 0 && recoveryShare > 0) {
      const amount = Math.round(stolen * recoveryShare);
      recoveries.push({ id: `rec-${currentDay}-${manager.id}`, name: manager.name, dueDay: currentDay + FM_RECOVERY_DAYS, amount });
      notes.push(`The Corporate Lawyer froze assets: ${formatRp(amount)} should come back in ${FM_RECOVERY_DAYS} days.`);
    }
    manager = null;
    needsAttention = true;
    return done();
  }

  // 2. Salary every 30 days from the hiring date
  if (Math.floor((currentDay - manager.hiredDay) / FM_PAY_CYCLE_DAYS) > Math.floor((prevDay - manager.hiredDay) / FM_PAY_CYCLE_DAYS)) {
    const salary = getFinancialManagerSalary(manager, hqCityId);
    cash -= salary;
    entry('salary', 'expense', 'payroll', `Financial Manager salary: ${manager.name}`, salary);
  }

  // 3. Audit red flag: the daily slice of the yearly risk
  if (manager.auditFlaggedDay === undefined && liquid() > FM_THEFT_MIN_LIQUID_IDR) {
    const chance = 1 - Math.pow(1 - spec.annualTheftRisk, Math.max(1, currentDay - prevDay) / DAYS_PER_YEAR);
    if (Math.random() < chance) {
      manager = { ...manager, auditFlaggedDay: currentDay };
      notes.push(`Audit Alert: irregular vouchers flagged for ${manager.name}. Fire within 48h to prevent theft.`);
      needsAttention = true;
    }
  }

  // 4. Liquidity Shield: sell money market funds (T+1) if the coming bills would eat into the buffer
  const bills = getUpcomingBills({ ...input, cash, depositos, holdings }, manager);
  const incoming = holdings.filter((h) => h.pendingRedemptionDay !== undefined).reduce((sum, h) => sum + h.currentValue, 0);
  let shortfall = bills - (cash - FM_SHIELD_BUFFER_IDR) - incoming;
  if (shortfall > 0) {
    // The manager's own money market funds go first. Hand-opened ones are left alone once the Treasury desk
    // invests by itself; below that there is nothing else to protect the bills with.
    const sellable = holdings
      .filter((h) => h.fundType === 'money_market' && h.pendingRedemptionDay === undefined && (h.managedByFm || input.officeLevel < 2))
      .sort((a, b) => Number(Boolean(b.managedByFm)) - Number(Boolean(a.managedByFm)) || b.currentValue - a.currentValue);
    const selling = new Set<string>();
    let raised = 0;
    for (const h of sellable) {
      if (shortfall <= 0) break;
      selling.add(h.id);
      shortfall -= h.currentValue;
      raised += h.currentValue;
    }
    if (selling.size > 0) {
      holdings = holdings.map((h) => (selling.has(h.id) ? { ...h, pendingRedemptionDay: currentDay + 1 } : h));
      notes.push(`Liquidity Shield: redeeming ${formatRp(raised)} of money market funds for upcoming bills.`);
    }
    return done();
  }

  // 5. Treasury desk: sweep the surplus (matured Depositos land in cash and are rolled over here)
  if (input.officeLevel < 2 || !input.autoInvest) return done();
  // The reserve floor, and never so low that the Liquidity Shield would have to sell it straight back
  const reserve = Math.max(FM_SWEEP_MIN_RESERVE_IDR, 2 * getMonthlyBills(input, manager), bills + FM_SHIELD_BUFFER_IDR);
  const tierRoom = INVESTMENT_TIERS[entity].maxTotalInvestedIdr * FM_MAX_INVEST_SHARE - getInvestedTotal(depositos, holdings);
  const ownRoom = (input.investLimit ?? Number.POSITIVE_INFINITY) - getFmInvestedTotal(depositos, holdings);
  const room = Math.min(tierRoom, ownRoom);
  const amount = Math.floor(Math.min(cash - reserve, room) / 1_000_000) * 1_000_000;
  if (amount < FM_SWEEP_MIN_IDR) return done();
  const unlocked = BANKS.filter((b) => isBankUnlocked(b, input.reputation));
  const lenders = new Set([...input.loans, ...input.cashLoans].map((l) => l.bankId));
  const bank = (manager.archetype === 'balanced' ? unlocked.find((b) => lenders.has(b.id)) : undefined) ?? unlocked[unlocked.length - 1];
  if (!bank) return done();
  const toDeposito = Math.round(amount * spec.autoDepositoShare);
  const toFund = amount - toDeposito;
  cash -= amount;
  if (toDeposito >= MIN_INVESTMENT_IDR) {
    depositos = [
      ...depositos,
      {
        id: `depo-fm-${currentDay}-${Math.random().toString(36).slice(2, 6)}`,
        bankId: bank.id,
        principal: toDeposito,
        annualRate: Math.max(0, getDepositoRate(entity, input.centralRate) + getFmDepositoBonus(manager, true)),
        tenorDays: 30,
        startDay: currentDay,
        maturityDay: currentDay + 30,
        managedByFm: true,
      },
    ];
  }
  const existing = holdings.find((h) => h.managedByFm && h.bankId === bank.id && h.fundType === 'money_market' && h.pendingRedemptionDay === undefined);
  holdings = existing
    ? holdings.map((h) => (h === existing ? { ...h, investedPrincipal: h.investedPrincipal + toFund, currentValue: h.currentValue + toFund } : h))
    : [
        ...holdings,
        { id: `fund-fm-${currentDay}-${Math.random().toString(36).slice(2, 6)}`, bankId: bank.id, fundType: 'money_market', investedPrincipal: toFund, currentValue: toFund, managedByFm: true },
      ];
  notes.push(`Auto-sweep: ${formatRp(amount)} invested at ${bank.name}.`);
  return done();
};
