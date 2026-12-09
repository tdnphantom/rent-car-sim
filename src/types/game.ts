/**
 * Body style of a car.
 *  lcgc       Low Cost Green Car (LCGC) programme models
 *  city       City cars and hatchbacks, including small EVs
 *  mpv        Family people carriers
 *  suv        SUVs and crossovers
 *  sedan      Sedans and (for now) sports coupes
 *  commercial Pickups and passenger vans
 */
export type VehicleCategory = 'lcgc' | 'city' | 'mpv' | 'suv' | 'sedan' | 'sport' | 'commercial';
/** Price and prestige tier, on top of the body style ('standard' when omitted) */
export type VehicleSubCategory = 'standard' | 'premium' | 'special';
export type DriveType = 'fwd' | 'rwd' | 'awd' | '4x4';
/** What a booking asks for, and what a car counts as when matching it (see getBookingClass) */
export type BookingClass = 'lcgc' | 'city' | 'mpv' | 'suv' | '4x4' | 'premium' | 'special';
export type TransmissionType = 'MT' | 'AT';
/** RON92 = Pertamax, RON95 = Pertamax Green 95, RON98 = Pertamax Turbo, Diesel = Dexlite, Electric = battery EV charged at SPKLU */
export type FuelType = 'RON92' | 'RON95' | 'RON98' | 'Diesel' | 'Electric';
export type VehicleStatus = 'idle' | 'rented' | 'maintenance';
export type GameSpeed = 0 | 0.5 | 1 | 2 | 4 | 8 | 12 | 24;
export type LegalEntityType = 'personal' | 'cv' | 'pt';
export type ReksadanaFundType = 'money_market' | 'fixed_income';
export type FinancialManagerArchetype = 'high_risk' | 'balanced' | 'low_risk';


export interface FinancialManagerCandidate {
  id: string;
  name: string;
  archetype: FinancialManagerArchetype;
  umpMultiplier: number; // rolled per candidate within the archetype's band
}

export interface HiredFinancialManager extends FinancialManagerCandidate {
  hiredDay: number;
  auditFlaggedDay?: number; // Triggers 48h warning window before embezzlement
}

export type FinanceOfficeLevel = 0 | 1 | 2;

export interface FinancialRecovery {
  id: string;
  /** Name of the manager who ran away */
  name: string;
  dueDay: number;
  amount: number;
}

export interface DepositoPosition {
  id: string;
  bankId: string;
  principal: number;
  annualRate: number;
  tenorDays: number;
  startDay: number;
  maturityDay: number;
  /** Opened by the Financial Manager's auto-sweep */
  managedByFm?: boolean;
}

export interface ReksadanaHolding {
  id: string;
  bankId: string;
  fundType: ReksadanaFundType;
  investedPrincipal: number;
  currentValue: number;
  pendingRedemptionDay?: number; // T+1 settlement
  /** Bought by the Financial Manager's auto-sweep */
  managedByFm?: boolean;
}
/** Static vehicle specification stored in src/data/cars.json */
/** 'electrified' = HEV, PHEV or EV; 'ev' = battery electric only */
export type PowertrainRule = 'electrified' | 'ev';

export interface VehicleCatalogItem {
  id: string;
  brand: string;
  model: string;
  trim: string;
  year: number;
  category: VehicleCategory;
  /** Overrides for what the body type implies for a commercial vehicle (payload, zoning, legal tier...) */
  commercial?: Partial<CommercialSpec>;
  /** The detailed body shape ("LMPV", "Coupe SUV"...). Only picks the drawing in 3D mode; no rule reads it */
  bodyType?: string;
  /** This car's own drawing in public/cars (file name without .svg); otherwise a file named after its id, then its bodyType's */
  art?: string;
  subCategory?: VehicleSubCategory;
  /** Driven wheels ('fwd' when omitted). Only '4x4' counts as an off-road car in the rules */
  driveType?: DriveType;
  /** An older generation: never sold new, only turns up in the used market */
  usedOnly?: boolean;
  seats: number;
  transmission: TransmissionType;
  fuelType: FuelType;
  /** Petrol-electric hybrid (HEV): wears less, costs more to service, pays less PKB, and needs RON 92 or better */
  isHybrid?: boolean;
  /** Plug-in hybrid (PHEV): charges from the wall and drives further on electricity than an ordinary hybrid */
  isPlugIn?: boolean;
  /** Imported outside an official distributor (non-ATPM) */
  isNonAtpm?: boolean;
  /** A sports coupe or roadster that Petrolhead Charters accept from the Special tier */
  isPerformanceCoupe?: boolean;
  /** Purchase price in IDR */
  buyPrice: number;
  /** Base 24-hour rental rate in IDR */
  baseDailyRate: number;
  /** Average efficiency in km/L (km/kWh for Electric) */
  fuelConsumptionKmPerLiter: number;
  /** Fuel tank size in litres (usable battery capacity in kWh for Electric) */
  fuelTankCapacityLiters?: number;
  /** Base cost in IDR for routine service */
  maintenanceBaseCost: number;
}

export type TripEventKind =
  | 'flat_tire'
  | 'overheating'
  | 'battery_issue'
  | 'traffic_reroute'
  | 'extension_request'
  | 'out_of_fuel';

/** One of the two choices offered by a trip event. Negative cashDelta = cost to the player. */
export interface TripEventOption {
  id: 'a' | 'b';
  label: string;
  description: string;
  /** Immediate cash change when chosen (e.g. -150000 for a roadside fee) */
  cashDelta: number;
  reputationDelta: number;
  /** Hours the vehicle is held stationary (roadside delay) */
  extraHours: number;
  /** Hours added to the end of the rental contract (extensions) */
  extendHours?: number;
  /** Kilometres added to the trip (more fuel burn and wear) */
  extraKm: number;
  /** Change to the payout received when the trip completes */
  payoutDelta: number;
  /** Immediate condition change (percentage points) */
  conditionDelta: number;
  /** Tank / battery level the car is topped up to (never lowers it) */
  fuelSetTo?: number;
}

/** Interactive GPS event waiting for the player's decision */
export interface PendingTripEvent {
  id: string;
  kind: TripEventKind;
  title: string;
  message: string;
  /** In-game hours left before option `b` is applied automatically */
  autoResolveInHours: number;
  /** Extension requests only: what the customer offers for one more day */
  offeredExtensionRate?: number;
  options: [TripEventOption, TripEventOption];
}

/**
 * Trip stage:
 *  - outbound: customer drives from the pickup hub to the destination
 *  - on_hire:  car is with the customer at the destination (local driving by day, parked at night)
 *  - return:   customer drives back to the pickup hub; payout on arrival
 */
export type RentalPhase = 'outbound' | 'on_hire' | 'return';

/** Active rental contract assigned to an owned vehicle */
export type VipClientType = 'government' | 'celebrity';

/** VIP job details carried by a rental that is serving a VIP booking */
export type OverhaulTier = 'half' | 'full';

export interface VipRentalInfo {
  title: string;
  clientName: string;
  clientType: VipClientType;
  /** What the job pays on a clean finish */
  payout: number;
  /** Hours the car has been held up by roadside trouble; over the grace period fails the job */
  delayHours: number;
  /** The job already failed (penalties applied); the trip just finishes without pay */
  failed?: boolean;
}

export interface ActiveRental {
  /** B2B freight trip: heavier wear and fuel, paid and judged on the B2B score */
  commercial?: CommercialJob & { enclosed: boolean };
  /** Rain caught uncovered cargo on this trip */
  cargoSoaked?: boolean;
  /** Hours still being readied at the yard before the car leaves */
  prepHoursLeft?: number;
  /** Special Charter: a strict, double-rate booking with a penalty if the contract is broken */
  isSpecialCharter?: boolean;
  /** Only units whose catalog list price is at least this qualify */
  minListPrice?: number;
  /** Units bought used are refused */
  requiresNewUnit?: boolean;
  /** Petrolhead Charter: pure petrol or diesel only, no HEV, PHEV or EV */
  requiresIceOnly?: boolean;
  /** The enthusiast wants to change gears: manual only */
  requiresManual?: boolean;
  /** The agreed booking payout, which the breach penalty is worked out from */
  charterValue?: number;
  /** The contract was broken: no pay on return, and the penalty is already charged */
  charterBreached?: boolean;
  bookingId: string;
  /** Disaster-relief mission (see RentalRequest.isCharityMission) */
  isCharityMission?: boolean;
  charityTier?: 'regional' | 'remote';
  charityRewardType?: 'reputation' | 'viral_csr';
  /** A 4x4 is on a highland booking: +15% payout (already in `payout`) and 30% less wear */
  terrainBonus?: boolean;
  /** Condition when the car set off: a worn car crashes more often */
  startCondition?: number;
  /** A rough rural or highland route */
  highland?: boolean;
  /** A low car sent out into a flood: water-hammer is decided once it starts driving */
  floodRisk?: boolean;
  /** Workshop work waiting for the car when it gets back */
  repairDue?: { bodyHours?: number; floodHours?: number; restore?: number };
  /** Accident or flood notice kept on screen until the player dismisses it */
  incidentAlert?: string;
  requires4x4?: boolean;
  /** Traffic-stop notice kept on screen until the player dismisses it */
  policeAlert?: string;
  vip?: VipRentalInfo;
  /** A VIP job served by a lesser car because the company owns no qualifying flagship: quarter pay, reputation docked */
  isVipSubstitute?: boolean;
  /** Sent out by the auto-dispatch upgrade rather than by the player */
  autoDispatched?: boolean;
  customerName: string;
  destinationLabel: string;
  totalDistanceKm: number;
  distanceCoveredKm: number;
  remainingHours: number;
  totalHours: number;
  payout: number;
  originCoords: [number, number];
  destinationCoords: [number, number];
  alertMessage?: string;

  /* --- Realistic movement (optional so older saves still load; normalized by the engine) --- */
  phase?: RentalPhase;
  /** totalHoursElapsed when the car was dispatched */
  startHour?: number;
  /** totalHoursElapsed when the contract ends (return should arrive around then) */
  endsAtHour?: number;
  /** One-way road distance between the two hubs */
  routeKm?: number;
  /** Free-flow one-way driving time in minutes */
  routeMin?: number;
  /** Km driven on the current outbound/return leg */
  legKmDone?: number;
  /** Detour km added to the current leg (e.g. toll bypass) */
  legExtraKm?: number;
  /** Speed during the last tick; 0 when parked or stopped */
  currentSpeedKmh?: number;
  /** Remaining roadside stoppage (flat tire, waiting out a jam) */
  stoppedHoursLeft?: number;
  /** Remaining hours of the current local drive while on hire */
  localDriveHoursLeft?: number;

  /** Interactive event awaiting a decision; the vehicle is stopped while this is set */
  pendingEvent?: PendingTripEvent;
  /** Number of events already triggered on this trip (capped by the engine) */
  eventsTriggered?: number;
}

/** Player-owned unit in the garage */
export type InsuranceType = 'tlo' | 'all_risk';
export type FuelGradePolicy = 'ron90' | 'ron92';

export type GarageArchetype = 'home_lot' | 'suburban_yard' | 'main_road_ruko' | 'cbd_hub' | 'industrial_depot';
export type GarageAddon = 'fastCharger' | 'floodWall' | 'canopyCctv';
export type OverflowMode = 'street' | 'mall';

export interface OwnedGarage {
  id: string;
  archetype: GarageArchetype;
  customName: string;
  /** The road it stands on, picked for its city */
  street?: string;
  /** The player typed their own name, so it is never rewritten */
  renamed?: boolean;
  /** The city it stands in: the HQ city today, a branch city later */
  cityId: string;
  capacity: number;
  ownership: 'leased' | 'owned';
  /** 0 for the starter carport and for freehold property */
  monthlyRent: number;
  /** Freehold only: what the property was valued at when bought */
  propertyValue: number;
  /** Security deposit held on a lease */
  deposit?: number;
  rentDueDay?: number;
  evicted?: boolean;
  missedRentDays?: number;
  /** Freehold only: the next PBB-P2 property tax */
  pbbDueDay?: number;
  pbbOverdue?: boolean;
  addons: { fastCharger?: boolean; floodWall?: boolean; canopyCctv?: boolean };
}

/** What a car's parking spot does to it. Derived from the garages by syncGarages, never edited directly */
export interface ParkingEffects {
  /** Set when the car has no usable garage slot */
  overflow?: OverflowMode;
  archetype?: GarageArchetype;
  cityId?: string;
  idleWearMult: number;
  floodSafe: boolean;
  scamMult: number;
  workshopMult: number;
  freeCharging: boolean;
  serviceCostMult: number;
  /** An electric car on its garage's fast charger draws extra bookings */
  evDemandBonus: number;
  prepHours: number;
  reputationMult: number;
}

/** What a commercial vehicle can carry and where it may be kept (derived from its bodyType, see getCommercialSpec) */
export type CommercialClass = 'light_commercial' | 'medium_commercial' | 'heavy_commercial';
export interface CommercialSpec {
  class: CommercialClass;
  payloadKg: number;
  /** Cargo under a roof: rain does not spoil it */
  enclosed: boolean;
  coldChain?: boolean;
  /** Rugged enough for survey and mine work */
  surveyCapable?: boolean;
  /** Garage kinds that take it; missing = any */
  allowedGarages?: GarageArchetype[];
  /** The smallest legal entity allowed to own it */
  minEntity: LegalEntityType;
}
export type CommercialThemeId = 'market' | 'courier' | 'coldchain' | 'survey' | 'intercity';
/** A B2B freight booking (Sewa Niaga) */
export interface CommercialJob {
  theme: CommercialThemeId;
  /** English title, translated where shown */
  title: string;
  cargoKg: number;
}
/** Uji KIR roadworthiness of a commercial vehicle */
export type KirStatus = 'ok' | 'due' | 'overdue';

export interface OwnedVehicle {
  /** Game day the Uji KIR runs out (commercial vehicles only) */
  kirDueDay?: number;
  /** Derived from kirDueDay each tick: due within 14 days, or already overdue */
  kirStatus?: KirStatus;
  /** Missing = not placed yet (a new car); null = deliberately left outside */
  garageId?: string | null;
  overflowMode?: OverflowMode;
  parking?: ParkingEffects;
  /** A gifted starter car: it has no resale value */
  isStarterGift?: boolean;
  uid: string;
  catalogId: string;
  plateNumber: string;
  odometerKm: number;
  /** 0 to 100 percentage; below 30% risks breakdown */
  condition: number;
  /** 0 to 100 percentage */
  fuelLevel: number;
  status: VehicleStatus;
  loanId?: string;
  activeRental?: ActiveRental;
  maintenanceRemainingHours?: number;
  /** Being serviced in one of the company's own bays (discounted, faster) */
  maintenanceInHouse?: boolean;
  /** Held at Samsat after a Pemutihan tax/mutasi payment: not a repair, condition stays as it was */
  samsatHold?: boolean;
  /** In the paint booth (and waiting for the STNK colour update): paperwork and paint, not a repair */
  resprayHold?: boolean;
  /** Share of the tank that is subsidised fuel (Pertalite or Biosolar), 0–1. Missing = normal fuel only. */
  subsidizedShare?: number;
  /**
   * Petrol policy: 'ron90' or 'ron92' (RON 92+). Missing = the default for the car.
   * Older saves: 'subsidized' meant a full Pertalite tank (now subsidizedShare = 1).
   */
  fuelGrade?: FuelGradePolicy | 'standard' | 'subsidized';
  /** Missing = 'tlo', which comes with ownership */
  insuranceType?: InsuranceType;
  /** Game day the paid All Risk year runs out */
  insurancePaidUntilDay?: number;
  /** In the workshop after a collision or water-hammer on its last trip */
  repairHold?: 'body' | 'flood';
  /** Condition the body repair gives back */
  repairRestore?: number;
  /** Pawned by a renter and being recovered. Whether it is ever found is only revealed at the end. */
  repoHold?: { totalLoss: boolean; wear: number; tracked: boolean };
  /** Engine harmed by poor fuel (a non-LCGC car's breakdown on subsidised fuel): condition is capped at 50% and the next service is a costlier engine overhaul */
  fuelDamage?: boolean;
  registeredCityId?: string;
  registeredDay?: number;
  /** Game day the annual tax or plate renewal went unpaid; the car can be pulled over until it is paid */
  taxOverdueSinceDay?: number;
  /** The overdue bill includes the 5-year plate renewal */
  overduePlateRenewal?: boolean;
  lastAnnualTaxDay?: number;
  lastPlateRenewalDay?: number;
  /** Held back for manual dispatch: auto-dispatch never picks it (auto-refuel and auto-repair still run) */
  reservedForManual?: boolean;
  /** Odometer point mileage wear is counted from, moved forward by overhauls (default 0) */
  lastOverhaulKm?: number;
  /** Full overhauls finished, at most 2 (default 0) */
  overhaulCount?: number;
  /** Break-in distance left after a full overhaul: slower, but no mechanical breakdowns (default 0) */
  inreyenRemainingKm?: number;
  /** The workshop job under way; it takes effect when the work is done */
  overhaulPending?: OverhaulTier;
  /** In the restoration shop: the Used mark comes off when the work is done */
  restorationPending?: boolean;
  /** A used car restored to as-new standing; its age and mileage still count when it is sold */
  isRestored?: boolean;

  /* --- Ownership history (optional so older saves still load) --- */
  /** Bought from a used car dealer */
  isUsed?: boolean;
  /** Bought from the Certified Refurbished tab */
  isRefurbished?: boolean;
  /** Model year of this unit (used cars are older than the catalog year) */
  modelYear?: number;
  /** totalHoursElapsed when the player bought it; the car ages from here */
  purchasedAtHour?: number;
  /** Age in years when bought (0 for new cars) */
  ageYearsAtPurchase?: number;
  /** Share of each rental payout lost because customers pay less for used units (0.05–0.20) */
  usedPayoutCut?: number;
  /** Paint colour id (src/data/colors.json). Missing on old saves = company colour. */
  paintColor?: string;
}

/** A second-hand car for sale at a used car dealer */
export interface UsedCarListing {
  id: string;
  catalogId: string;
  modelYear: number;
  ageYears: number;
  odometerKm: number;
  /** 0–100; usually below 80 */
  condition: number;
  fuelLevel: number;
  plateNumber: string;
  price: number;
  /** Rental income cut this unit would carry (0.05–0.20) */
  payoutCut: number;
  /** Paint colour id (src/data/colors.json); repainted to the company colour on purchase */
  paintColor?: string;
  /** City the plate was issued in; a car from outside your HQ city pays +10% annual tax until re-registered */
  registeredCityId?: string;
  sellerName: string;
  listedAtHour: number;
  expiresAtHour: number;
  /** Certified Refurbished stock: one full overhaul already used, loans capped */
  isRefurbished?: boolean;
  /** Refurbished only: days until the unit's annual tax (PKB) next falls due */
  pkbDaysRemaining?: number;
}

/** Incoming customer rental offer */
export interface RentalRequest {
  /** B2B freight booking (Sewa Niaga): only vehicles that suit the cargo can take it */
  commercial?: CommercialJob;
  /** The client only accepts this kind of drivetrain */
  powertrainRule?: PowertrainRule;
  /** Name of the green occasion behind a Special Charter */
  charterTheme?: string;
  /** Special Charter: a strict, double-rate booking with a penalty if the contract is broken */
  isSpecialCharter?: boolean;
  /** Only units whose catalog list price is at least this qualify */
  minListPrice?: number;
  /** Units bought used are refused */
  requiresNewUnit?: boolean;
  /** Petrolhead Charter: pure petrol or diesel only, no HEV, PHEV or EV */
  requiresIceOnly?: boolean;
  /** The enthusiast wants to change gears: manual only */
  requiresManual?: boolean;
  id: string;
  customerName: string;
  requiredCategory: BookingClass;
  minSeats: number;
  preferredTransmission?: TransmissionType;
  durationDays: number;
  distanceKm: number;
  offeredPayout: number;
  expiresInHours: number;
  /** Auto-dispatch has picked a car and will send it at `dispatchAtHour` unless the player acts first */
  autoDispatch?: {
    vehicleUid: string;
    dispatchAtHour: number;
    level: 1 | 2 | 3;
    classUpgrade: boolean;
  };
  /** The player turned down the auto-dispatch pick: leave this booking to them */
  autoDispatchRejected?: boolean;
  /** Disaster-relief mission: no pay, a 30-day trip, a big reputation gain on return */
  isCharityMission?: boolean;
  /** Regional relief (30 days, MPV/SUV/4x4) or a remote-site mission (60 days, 4x4 only) */
  charityTier?: 'regional' | 'remote';
  /** Rough roads on this trip: a 4x4 sent on it earns a payout bonus and wears less */
  isHighlandRoute?: boolean;
  /** Too rugged for anything but a 4x4 (mountain passes, steep highland roads) */
  requires4x4?: boolean;
  /** 'viral_csr': offered to a well-regarded company (80%+); no big reputation reward, but a 30-day demand/rate boost and a tax credit */
  charityRewardType?: 'reputation' | 'viral_csr';
  originCoords: [number, number];
  destinationCoords: [number, number];
  destinationLabel: string;
}

/** Installment loan attached to a financed vehicle */
export interface VehicleLoan {
  id: string;
  vehicleUid: string;
  principal: number;
  downPayment: number;
  annualInterestRate: number;
  tenorMonths: 12 | 24 | 36 | 48 | 60;
  monthsRemaining: number;
  monthlyInstallment: number;
  nextDueDay: number;
  /** Bank that lent the money. Missing on loans from before banks existed (dealer financing). */
  bankId?: string;
  /** What is still owed on the principal. Missing on older loans: worked out from the instalments left. */
  remainingPrincipal?: number;
}

/** Working-capital loan: unsecured cash from a bank, paid back in monthly instalments like a vehicle loan */
export interface CashLoan {
  id: string;
  bankId: string;
  principal: number;
  annualInterestRate: number;
  tenorMonths: 12 | 24 | 36;
  monthsRemaining: number;
  monthlyInstallment: number;
  nextDueDay: number;
  remainingPrincipal: number;
}

/** One commercial bank from src/data/banks.json */
export interface BankConfig {
  id: string;
  name: string;
  tagline: string;
  minReputation: number;
  /** Added to the central bank rate to get this bank's lending rate */
  rateSpread: number;
  minDownPaymentPercent: number;
  maxTenorMonths: number;
  /** The most it will lend as working capital (one loan at a time) */
  maxCashLoan: number;
}

export interface CentralBankConfig {
  id: string;
  name: string;
  initialBaseRate: number;
  minBaseRate: number;
  maxBaseRate: number;
  adjustmentCycleDays: number;
}

export interface LedgerEntry {
  id: string;
  day: number;
  type: 'income' | 'expense';
  category:
    | 'rental'
    | 'purchase'
    | 'down_payment'
    | 'installment'
    | 'maintenance'
    | 'fuel'
    | 'trip_event'
    | 'vehicle_sale'
    | 'repaint'
    | 'upgrade'
    | 'legal'
    | 'fine'
    | 'investment'
    | 'tax'
    | 'loan_proceeds'
    | 'payroll'
    | 'embezzlement'
    | 'relocation'
    | 'loan_settlement'
    | 'insurance'
    | 'gift'
    | 'rent'
    | 'parking'
    | 'property'
    | 'tax';
  description: string;
  amount: number;
}

/** Money in and out on one game day, by ledger category */
export interface DayFlow {
  day: number;
  income: Partial<Record<LedgerEntry['category'], number>>;
  expense: Partial<Record<LedgerEntry['category'], number>>;
}

/** Running totals that survive the trimming of the transaction ledger */
export interface CashflowBook {
  totalIncome: number;
  totalExpense: number;
  /** One bucket per day with money moving, oldest first, covering at least the last 365 days */
  days: DayFlow[];
  /** 1 when nothing was ever missed; otherwise history before this day is incomplete (older saves) */
  completeFromDay: number;
}

export type PushedEventKind = MarketEventKind | 'cash_gift' | 'reputation_bonus' | 'vip_offer' | 'relief_mission';

/** An event the superuser sends to one player or everyone */
export interface PushedEvent {
  id: string;
  kind: PushedEventKind;
  /** Rupiah for a cash gift, points for a reputation bonus */
  amount: number | null;
  note: string;
  createdAt: number;
}

/** The background a new company is founded with: starting cash and the free first car */
export type StarterDifficulty = 'born_rich' | 'lucky_guy' | 'modal_nyali';

/** How often seasonal/market events occur (set by the player) */
export type EventFrequency = 'off' | 'rare' | 'normal' | 'often';

export type MarketEventKind =
  | 'fuel_price_hike'
  | 'fuel_price_cut'
  | 'electricity_tariff_hike'
  | 'holiday_rush'
  | 'flooding'
  | 'low_season';

/** Multipliers applied while a market event is active (1 = no change) */
export interface MarketEffects {
  fuelPriceMult?: Partial<Record<FuelType, number>>;
  /** Customer inquiry rate */
  demandMult?: number;
  /** Payout offered on new inquiries */
  payoutMult?: number;
  /** Achievable road speed (lower = worse traffic) */
  trafficMult?: number;
  /** Chance of flat tires / jams while driving */
  roadEventMult?: number;
  /** Condition wear per km */
  wearMult?: number;
}

/** A seasonal or market-wide event affecting prices, demand or roads for a period */
export interface MarketEvent {
  id: string;
  kind: MarketEventKind;
  title: string;
  description: string;
  startHour: number;
  endHour: number;
  effects: MarketEffects;
  /** City a local event (flooding) hit */
  cityId?: string;
}

/** 0 = not bought; levels are bought in order */
export type AutoDispatchLevel = 0 | 1 | 2 | 3 | 4;

/** Purchased business upgrades and their switches */
export interface UpgradesState {
  /** GPS tracker and remote kill-switch fitted fleet-wide */
  gpsTracker?: boolean;
  /** Highest auto-dispatch level owned */
  autoDispatchLevel: AutoDispatchLevel;
  /** Which owned level is running (an owned lower level can be chosen on purpose) */
  autoDispatchMode: AutoDispatchLevel;
  autoDispatchEnabled: boolean;
  /** Level 2 and 3 may send a higher-class car when no exact match is free */
  allowAutoClassUpgrade: boolean;
  /** Level 2 and 3 send a higher class only if the booking pays at least this share (0.5–1.0) of that car's normal daily rate */
  classUpgradeMinRateRatio: number;
  /** In-house roadside assistance: 0 = none; more levels mean more HQ utility vehicles, faster turnaround */
  roadsideAssistanceLevel: 0 | 1 | 2 | 3;
  /** HQ utility vehicles currently out on a call */
  activeUtilityDispatches: UtilityDispatch[];
  /** Legal Counsel: softens lawsuits after failed VIP jobs. 0 = no lawyer */
  legalCounselLevel: 0 | 1 | 2 | 3;
  /** Corporate Lawyer Retainer (0–5): each level lowers the chance a PR bribe is caught by 1 point */
  lawyerLevel: number;
  /** In-house mechanic: 0 = external workshop only, 1 = apprentice (1 bay), 2 = master mechanic (2 bays), 3 = master workshop */
  inHouseMechanicLevel: 0 | 1 | 2 | 3;
  /** Game day the next 30-day mechanic salary is due (0 when there is no mechanic) */
  mechanicNextPayDay: number;
  /** With an in-house mechanic: refuel each car right after a rental */
  autoRefuelEnabled: boolean;
  /** Auto-refuel uses subsidised Pertalite for petrol cars allowed to run on it */
  autoRefuelSubsidized: boolean;
  /** Auto-refuel uses subsidised Biosolar for diesel cars */
  autoRefuelSubsidizedDiesel: boolean;
  /** Master mechanic only: skip the auto-refuel while the pump price is above its normal level */
  autoRefuelOnlyAtNormalPrice?: boolean;
  /** With an in-house mechanic: service idle cars once they are worn down to the threshold */
  autoRepairEnabled: boolean;
  /** Master mechanic only: service idle cars at or below this condition (%) */
  mechanicThreshold: number;
  /** Master mechanic and up: send idle cars in for a half overhaul by themselves (default on) */
  autoHalfOverhaulEnabled?: boolean;
  /** Extra wear (%) that triggers it: fixed at 25 for the master mechanic, 10–50 at the master workshop */
  autoHalfOverhaulThresholdPct?: number;
}

/** A damage claim against a renter who crashed, paid out once the lawyer settles it */
export interface CrashRecovery {
  id: string;
  dueDay: number;
  amount: number;
  description: string;
}

export interface UtilityDispatch {
  id: string;
  targetVehicleUid: string;
  /** In-game hours until the utility vehicle is back at HQ */
  remainingHours: number;
}

/** A short line about something automation did, shown on the Live Map */
export interface ActivityNote {
  id: string;
  hour: number;
  text: string;
}

/** A well-paid job for a government or celebrity client. Needs high reputation and a flagship Special car. */
export interface VipBooking {
  /** The client only accepts this kind of drivetrain */
  powertrainRule?: PowertrainRule;
  id: string;
  title: string;
  clientName: string;
  clientType: VipClientType;
  description: string;
  announcedAtHour: number;
  /** When the client expects the car */
  pickupHour: number;
  durationDays: number;
  minSeats: number;
  /** Minimum list price of the car they will accept (flagships only) */
  minListPrice: number;
  payout: number;
  originCoords: [number, number];
  destinationCoords: [number, number];
  destinationLabel: string;
  distanceKm: number;
  /** 'announced' = offer on the table; 'accepted' = you committed and must send a car in time */
  status: 'announced' | 'accepted';
}

/** Taxation system per City module */
export interface CityConfig {
  id: string;
  name: string;
  platePrefix: string;
  coords: [number, number];
  perkSummary: string;
  tradeoffSummary: string;
  payoutMultiplier: number;
  taxAndMaintenanceMultiplier: number;
  fuelMultiplier: number;
  wearMultiplier: number;
  /** How often VIP offers come up here compared with a typical city (Jakarta and Surabaya +25%, others −25%) */
  vipOfferRateMultiplier: number;
  /** Monthly regional minimum wage (UMP/UMK) in IDR; staff salaries scale from it */
  ump: number;
  /** Chance per day that police stop a rented car whose vehicle tax is overdue (bigger cities enforce more) */
  policeEnforcementDailyChance: number;
  /** Classes the city is known for. Old data may still say 'economy' (LCGC and city cars). */
  preferredCategories: (VehicleCategory | 'economy')[];
  /** Rural or mountainous cities have rough roads where a 4x4 earns a terrain bonus */
  terrainType: 'urban' | 'rural_highland';
}

/** A lawsuit from a client after a failed VIP job, waiting for the player's choice */
export interface LegalCase {
  id: string;
  title: string;
  clientName: string;
  createdHour: number;
  /** Settles automatically at this hour if the player does nothing */
  dueHour: number;
  settlement: number;
  /** Chance to win if the player fights it in court */
  fightWinChance: number;
}

export interface GameState {
  /** Missing until the headquarters is chosen (or on a save from before garages) */
  garages?: OwnedGarage[];
  /** Overflow fees start after this day: a breather for saves from before garages */
  parkingGraceUntilDay?: number;
  cash: number;
  /** Overall reputation, 0 to 100: a blend of B2C and B2B (see getOverallReputation). Banks and prestige read this */
  reputation: number;
  /** Retail passenger rentals: 0 to 100 */
  b2cReputation: number;
  /** Corporate and commercial-vehicle work: 0 to 100 */
  b2bReputation: number;
  b2cTripsCompleted: number;
  b2bTripsCompleted: number;
  totalHoursElapsed: number;
  speed: GameSpeed;
  /** Pause the clock automatically when a trip event needs a decision */
  autoPauseOnEvents: boolean;
  /** Seasonal/market event frequency setting */
  eventFrequency: EventFrequency;
  /** Currently active seasonal/market events */
  marketEvents: MarketEvent[];
  /** Cars currently for sale at used car dealers */
  usedListings: UsedCarListing[];
  /** Certified Refurbished stock, replaced as a whole every few days */
  refurbListings?: UsedCarListing[];
  refurbRefreshAtHour?: number;
  fleet: OwnedVehicle[];
  requests: RentalRequest[];
  loans: VehicleLoan[];
  ledger: LedgerEntry[];
  /** Chosen by the player on first sign-in; empty until then */
  companyName: string;
  /** Colour id from src/data/colors.json: the fleet livery */
  companyColor: string;
  upgrades: UpgradesState;
  /** Latest automation actions, newest first (kept short) */
  activityLog: ActivityNote[];
  vipBookings: VipBooking[];
  legalCases: LegalCase[];
  language: 'en' | 'id';
  /** Side-profile car illustrations on Dealership and Garage cards */
  showCarImages: boolean;
  /** Show the getting-started checklist and per-tab tips */
  tipsEnabled: boolean;
  /** The step-by-step tutorial has been shown once */
  tutorialSeen: boolean;
  /** Per-tab tips the player closed */
  dismissedTips: string[];
  /** A new company still waiting for its free starter car, handed over when the HQ is first chosen */
  starterCarPending?: boolean;
  /** Superuser events already applied to this game, so a re-delivery cannot pay twice */
  appliedServerEvents?: string[];
  /** Multi City option */
  hqCityId: string | null;
  legalEntity: LegalEntityType;
  /** Game day the last disaster-relief offer came up (drives the 540-day cooldown) */
  lastCharityEventDay?: number;
  /** Last game day of the Viral CSR halo (+40% demand, +20% rates); undefined = none */
  viralBoostUntilDay?: number;
  /** Game day of the last Backdoor PR bribe (180-day cooldown) */
  lastBribeDay?: number;
  /** Last game day of the Public Scandal after a caught bribe: −40% demand, no VIP offers, credit freeze */
  scandalUntilDay?: number;
  /** A pending 25% discount on the next annual PKB payment, earned by a Viral CSR mission */
  hasCsrTaxCredit?: boolean;
  /** Bank Nusantara's base rate; commercial banks lend at this plus their spread */
  centralBankRate: number;
  /** Working-capital loans taken from banks */
  cashLoans: CashLoan[];
  /** The player chose "Continue anyway" at the soft-bankruptcy warning (resets when cash is positive again) */
  bankruptcyPromptDismissed: boolean;
  /** Pay annual vehicle tax and plate renewals automatically when they fall due and the cash is there */
  autoPayTaxes: boolean;
  depositos?: DepositoPosition[];
  reksadanaHoldings?: ReksadanaHolding[];
  ptUpgradedDay?: number;
  /** Rolling 360-day revenue / operating cost per day, used for the PT's PPh Badan */
  financeDaily?: DailyFinance[];
  cashflow?: CashflowBook;
  crashRecoveries?: CrashRecovery[];
  /** Id of the newest ledger entry already counted into financeDaily */
  financeCursor?: string;
  financialManager?: HiredFinancialManager | null;
  financialManagerCandidates?: FinancialManagerCandidate[];
  financialManagerRefreshDay?: number;
  /** Paid candidate rerolls used in the given 30-day month */
  financialManagerRerolls?: { month: number; used: number };
  /** Stolen money a Corporate Lawyer is getting back through an asset freeze */
  financialRecoveries?: FinancialRecovery[];
  /** 0 = none, 1 = Finance & Tax Desk, 2 = Treasury & Investment Desk (CV and PT) */
  financeOfficeLevel?: FinanceOfficeLevel;
 // financialManager?: HiredFinancialManager | null;
 // financialManagerCandidates?: FinancialManagerCandidate[];
 // financialManagerRefreshDay?: number;
  /** Treasury & Investment Desk: let the manager invest surplus cash by themselves (default on) */
  financialManagerAutoInvest?: boolean;
  /** Most the manager may have invested by Auto-Invest; null = no limit */
  financialManagerInvestLimit?: number | null;
}

export interface DailyFinance {
  day: number;
  revenue: number;
  opex: number;
}
