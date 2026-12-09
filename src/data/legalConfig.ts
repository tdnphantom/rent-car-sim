import type { CommercialClass, CommercialSpec, CommercialThemeId, GarageAddon, GarageArchetype, LegalEntityType, PowertrainRule, VehicleCatalogItem, OverhaulTier, FinancialManagerArchetype, VehicleCategory, StarterDifficulty } from '../types/game';

export const DAYS_PER_YEAR = 360;
export const DAYS_PER_PLATE_CYCLE = 1800; // 5 in-game years
export const BASE_ANNUAL_PKB_RATE = 0.015; // 1.5% of OTR buyPrice
export const BASE_PLATE_RENEWAL_IDR = 1_250_000;
export const HQ_RELOCATION_BASE_FEE_IDR = 25_000_000;
export const VEHICLE_MUTASI_FEE_IDR = 2_000_000;
export const REMOTE_PLATE_TAX_SURCHARGE = 0.1; // +10% annual PKB surcharge when registeredCityId !== hqCityId

/** Progressive PKB multipliers for Personal (Perorangan) ownership by 0-based car index */
export const PERSONAL_PROGRESSIVE_MULTIPLIERS = [1.0, 1.33, 1.66, 2.0, 2.33];


/** Investment Feature */
export const DEPOSITO_FINAL_TAX_RATE = 0.2; // 20% PPh Final on Deposito interest
export const DEPOSITO_EARLY_BREAK_PENALTY = 0.01; // 1% principal penalty + 0% interest
export const PT_BACK_TO_BACK_LOAN_DISCOUNT = 0.005; // -0.5% loan rate spread at partner bank
export const PT_MONTHLY_BASE_OVERHEAD_IDR = 6_000_000;
export const PT_MONTHLY_PER_UNIT_OVERHEAD_IDR = 500_000; // Applied for units > 10
export const PT_ANNUAL_COMMERCIAL_INSURANCE_IDR = 2_000_000; // Per unit/year; halves repair costs
export const PT_UMKM_REVENUE_THRESHOLD_IDR = 4_800_000_000; // Trailing 360d revenue trigger for PPh Badan
export const PT_QUARTERLY_PPH_BADAN_RATE = 0.12; // 12% quarterly net profit tax once graduated


/* ── Financial Manager (CV and PT) ── */
export interface FinancialManagerSpec {
  label: string;
  /** Each candidate's monthly salary multiple of the HQ city's UMP is rolled in this band, in whole percents */
  umpRange: [number, number];
  /** Added to the annual Deposito rate, on positions opened by hand or by the manager */
  depositoBonus: number;
  /** Added to the annual Reksadana return */
  fundBonus: number;
  /** Taken off the annual return of positions the manager invested; hand-opened ones keep the full yield */
  autoSpread: number;
  /** Share of each automatic sweep that goes into a Deposito; the rest goes into a money market fund */
  autoDepositoShare: number;
  /** Multiplier on the PT's quarterly PPh Badan */
  pphMult: number;
  /** Chance per year of starting to embezzle */
  annualTheftRisk: number;
  perks: string[];
}

export const FINANCIAL_MANAGERS: Record<FinancialManagerArchetype, FinancialManagerSpec> = {
  high_risk: {
    label: 'Aggressive Yield Broker',
    umpRange: [0.45, 0.65],
    depositoBonus: 0.0125,
    fundBonus: 0.0125,
    autoSpread: 0,
    autoDepositoShare: 0.2,
    pphMult: 1,
    annualTheftRisk: 0.09,
    perks: ['+1.25% a year on Deposito and Reksadana', 'Auto-invest: 80% Reksadana, 20% Deposito, no spread', 'High embezzlement risk (about 9% a year)'],
  },
  balanced: {
    label: 'Corporate Tax Strategist',
    umpRange: [0.95, 1.05],
    depositoBonus: 0.0035,
    fundBonus: 0,
    autoSpread: 0.0015,
    autoDepositoShare: 0.5,
    pphMult: 0.85,
    annualTheftRisk: 0.025,
    perks: ['15% less quarterly PPh Badan', '+0.35% Deposito rate', 'Auto-invest: half and half, your lending banks first, 0.15% spread', 'Low embezzlement risk (about 2.5% a year)'],
  },
  low_risk: {
    label: 'Ex-Bank Auditor',
    umpRange: [1.25, 1.35],
    depositoBonus: 0,
    fundBonus: 0,
    autoSpread: 0.0025,
    autoDepositoShare: 0.8,
    pphMult: 1,
    annualTheftRisk: 0.005,
    perks: ['Standard yields, clean books', 'Auto-invest: 80% Deposito, 20% Reksadana, 0.25% spread', 'Negligible embezzlement risk (about 0.5% a year)'],
  },
};
export const FINANCE_OFFICE_TIERS: Record<1 | 2, { name: string; price: number; perks: string[] }> = {
  1: {
    name: 'Finance & Tax Desk',
    price: 25_000_000,
    perks: ['Recruit a Financial Manager', 'Auto Tax Payment (PKB and plate renewal)', 'Auto e-Toll top-up', 'No PT manual bookkeeping surcharge', 'Liquidity protection for upcoming bills'],
  },
  2: {
    name: 'Treasury & Investment Desk',
    price: 75_000_000,
    perks: ['Autonomous investment of surplus cash', 'Keeps a protected cash reserve', 'Uses at most 80% of your investment limit'],
  },
};
/** Auto Tax Payment settles a bill this many days before it falls due */
export const FM_TAX_LEAD_DAYS = 3;
/** Autonomous investing never pushes the invested total past this share of the entity's limit */
export const FM_MAX_INVEST_SHARE = 0.8;
/** Starting cap on what the manager keeps invested on their own; the player can change it or remove it */
export const FM_DEFAULT_INVEST_LIMIT_IDR = 500_000_000;
export const FM_CANDIDATE_COUNT = 3;
/** The candidate board renews by itself this often */
export const FM_BOARD_REFRESH_DAYS = 7;
/** First paid reroll of a month; each further one doubles */
export const FM_REROLL_COST_IDR = 5_000_000;
export const FM_REROLLS_PER_MONTH = 3;
export const FM_REROLL_MONTH_DAYS = 30;

export const isFmBoardStale = (refreshDay: number | undefined, currentDay: number): boolean =>
  refreshDay === undefined || currentDay - refreshDay >= FM_BOARD_REFRESH_DAYS;

/** Where this month's rerolls stand. Months are 30-day blocks of game time counted from Day 1. */
export const getFmRerollStatus = (rerolls: { month: number; used: number } | undefined, currentDay: number) => {
  const month = Math.floor((currentDay - 1) / FM_REROLL_MONTH_DAYS);
  const used = rerolls?.month === month ? rerolls.used : 0;
  return {
    month,
    used,
    left: Math.max(0, FM_REROLLS_PER_MONTH - used),
    cost: FM_REROLL_COST_IDR * 2 ** used,
    /** First day of the next month, when the count and price start over */
    resetDay: (month + 1) * FM_REROLL_MONTH_DAYS + 1,
  };
};
export const FM_PAY_CYCLE_DAYS = 30;
/** Nobody bothers to steal until this much cash and Reksadana is within reach */
export const FM_THEFT_MIN_LIQUID_IDR = 50_000_000;
/** Days between the audit red flag and the manager running away */
export const FM_AUDIT_WINDOW_DAYS = 2;
export const FM_THEFT_SHARE = 0.25;
export const FM_THEFT_CAP_IDR = 250_000_000;
export const FM_RECOVERY_DAYS = 7;
/** Share of the stolen money recovered per Corporate Lawyer Retainer level: 10% at level 1 up to 50% at level 5 */
export const FM_RECOVERY_SHARE_PER_LEVEL = 0.1;
export const getFmRecoveryShare = (lawyerLevel: number): number => Math.min(5, Math.max(0, lawyerLevel)) * FM_RECOVERY_SHARE_PER_LEVEL;
/** Liquidity Shield: look this far ahead and keep this much cash untouched */
export const FM_SHIELD_DAYS = 3;
export const FM_SHIELD_BUFFER_IDR = 25_000_000;
/** Auto-sweep: cash kept back at the very least, and the smallest batch worth investing */
export const FM_SWEEP_MIN_RESERVE_IDR = 30_000_000;
export const FM_SWEEP_MIN_IDR = 25_000_000;
/** A PT without a Financial Manager pays this on its monthly overhead and PPh Badan */
export const PT_MANUAL_BOOKKEEPING_MULT = 1.1;

export type Powertrain = 'ice' | 'hev' | 'phev' | 'ev';

/** Cars imported outside an official distributor (non-ATPM) pay more annual PKB */
export const NON_ATPM_PKB_MULT = 1.25;

export const getPowertrainType = (spec: VehicleCatalogItem): Powertrain =>
  spec.fuelType === 'Electric' ? 'ev' : spec.isPlugIn ? 'phev' : spec.isHybrid || /hev/i.test(spec.model) ? 'hev' : 'ice';

export const meetsPowertrainRule = (spec: VehicleCatalogItem, rule: PowertrainRule | undefined): boolean => {
  if (!rule) return true;
  const type = getPowertrainType(spec);
  return rule === 'ev' ? type === 'ev' : type !== 'ice';
};

/** Trip condition wear: regenerative braking and electric drive go easier on the car */
export const POWERTRAIN_WEAR_MULT: Record<Powertrain, number> = { ice: 1, hev: 0.85, phev: 0.8, ev: 0.7 };
/** Routine service: two drivetrains to look after, or high-voltage diagnostics */
export const POWERTRAIN_SERVICE_MULT: Record<Powertrain, number> = { ice: 1, hev: 1.25, phev: 1.3, ev: 1.35 };
/** Annual PKB only; the 5-year plate renewal is the same for every car */
export const POWERTRAIN_PKB_MULT: Record<Powertrain, number> = { ice: 1, hev: 0.5, phev: 0.35, ev: 0.15 };

/** Higher-mileage cars wear faster and cost more to service. Each band applies above `aboveKm`. */
export const MILEAGE_BANDS = [
  { aboveKm: 200_000, wear: 1.7, service: 1.5 },
  { aboveKm: 150_000, wear: 1.45, service: 1.3 },
  { aboveKm: 100_000, wear: 1.25, service: 1.15 },
  { aboveKm: 50_000, wear: 1.1, service: 1.05 },
] as const;

const getMileageBand = (odometerKm: number) => MILEAGE_BANDS.find((b) => odometerKm > b.aboveKm);
export const getMileageWearMultiplier = (odometerKm: number): number => getMileageBand(odometerKm)?.wear ?? 1;
export const getMileageServiceMultiplier = (odometerKm: number): number => getMileageBand(odometerKm)?.service ?? 1;

/** Ceiling on used-car age wear and mileage wear together, so used cars stay worth buying */
export const AGE_MILEAGE_WEAR_CAP = 2;

/** Workshop overhauls open at this effective wear mileage (or earlier on a worn used car) */
export const OVERHAUL_MIN_KM = 100_000;
/** Price as a share of the list price, before the multipliers, and days in the workshop */
export const OVERHAUL_TIERS: Record<OverhaulTier, { costShare: number; hours: number }> = {
  half: { costShare: 0.1, hours: 24 },
  full: { costShare: 0.22, hours: 48 },
};
/** Hybrids need battery and inverter reconditioning, electric cars a high-voltage pack replacement */
export const OVERHAUL_POWERTRAIN_MULT: Record<Powertrain, number> = { ice: 1, hev: 1.15, phev: 1.15, ev: 1.25 };
/** A chassis takes only so many full overhauls, and the second one finds more fatigue */
export const MAX_FULL_OVERHAULS = 2;
export const SECOND_OVERHAUL_SURCHARGE = 1.35;
/** Wear mileage a half overhaul takes off */
export const HALF_OVERHAUL_KM = 80_000;
/** Inreyen (break-in) after a full overhaul */
export const INREYEN_KM = 1_000;
export const INREYEN_SPEED_MULT = 0.8;
/** The top in-house mechanic level has the tooling to rebuild engines and HV packs cheaper */
export const MECHANIC_MAX_LEVEL = 3;
export const MASTER_WORKSHOP_OVERHAUL_MULT = 0.75;

/** Auto Half-Overhaul (in-house mechanic): extra wear, in percent, at which an idle car is sent in */
export const AUTO_HALF_OVERHAUL_RANGE = { min: 10, max: 50, step: 5, fixed: 25 } as const;

/** A customer crash ends the trip on the spot and the car is towed home */
export const TOW_FEE_CITY_IDR = 750_000;
export const TOW_FEE_INTERCITY_IDR = 1_500_000;
/** A trip this long one way counts as intercity for the tow fee */
export const INTERCITY_ROUTE_KM = 60;
/** Extra hours in the body shop when the tow truck is a third party */
export const TOW_DELAY_HOURS = 12;
/** Corporate Lawyer: share of a crash bill won back from the renter, per level, paid after the settlement delay */
export const CRASH_RECOVERY_SHARE_PER_LEVEL = 0.15;
export const CRASH_RECOVERY_DAYS = 3;

/** Effective wear mileage: since new, or since the point the last overhaul moved it to. The odometer never goes back. */
export const getWearKm = (v: { odometerKm: number; lastOverhaulKm?: number }): number =>
  Math.max(0, v.odometerKm - (v.lastOverhaulKm ?? 0));

/** Restoration (body, interior, wiring and papers) takes the Used mark off a car that had a full overhaul */
export const RESTORATION_HOURS = 72;
/** Price as a share of the list price: a base, plus more for every year of age when the car was bought */
export const RESTORATION_BASE_SHARE = 0.06;
export const RESTORATION_SHARE_PER_YEAR = 0.02;
export const RESTORATION_MAX_AGE_YEARS = 7;

export const getRestorationCost = (spec: VehicleCatalogItem, ageYearsAtPurchase = 0, costMult = 1): number => {
  const share = RESTORATION_BASE_SHARE + RESTORATION_SHARE_PER_YEAR * Math.min(RESTORATION_MAX_AGE_YEARS, Math.max(0, ageYearsAtPurchase));
  return Math.round((spec.buyPrice * share * costMult) / 100_000) * 100_000;
};

export const getOverhaulCost = (
  spec: VehicleCatalogItem,
  tier: OverhaulTier,
  overhaulCount = 0,
  mechanicLevel = 0,
  /** City and legal-entity workshop price multiplier */
  costMult = 1
): number => {
  const surcharge = tier === 'full' && overhaulCount === 1 ? SECOND_OVERHAUL_SURCHARGE : 1;
  const workshop = mechanicLevel >= MECHANIC_MAX_LEVEL ? MASTER_WORKSHOP_OVERHAUL_MULT : 1;
  const cost = spec.buyPrice * OVERHAUL_TIERS[tier].costShare * OVERHAUL_POWERTRAIN_MULT[getPowertrainType(spec)] * surcharge * workshop * costMult;
  return Math.round(cost / 100_000) * 100_000;
};

export interface LegalEntitySpec {
  id: LegalEntityType;
  label: string;
  upgradeCost: number;
  maxFleetSize: number; // Infinity for PT
  taxMultiplier: number; // Applied on top of base PKB rate (ignored when progressive applies)
  maintenanceDiscount: number; // 0 to 1
  nextTier?: LegalEntityType;
  perksSummary: string;
}

export interface PemutihanWindow {
  id: string;
  name: string;
  startDayOfYear: number;
  endDayOfYear: number;
}

export interface InvestmentTierSpec {
  maxTotalInvestedIdr: number; // Number.POSITIVE_INFINITY for PT
  depositoRateOffset: number; // Added to centralBankRate (e.g. -0.015 = BI Rate - 1.5%)
  allowedTenorsDays: number[];
  allowFixedIncomeFund: boolean; // Reksadana Pendapatan Tetap
}

export const LEGAL_ENTITIES: Record<LegalEntityType, LegalEntitySpec> = {
  personal: {
    id: 'personal',
    label: 'Perorangan (Personal)',
    upgradeCost: 0,
    maxFleetSize: 5,
    taxMultiplier: 1.0,
    maintenanceDiscount: 0,
    nextTier: 'cv',
    perksSummary: 'Max 5 units · Subject to progressive annual PKB tax (1.5% up to 3.5%)',
  },
  cv: {
    id: 'cv',
    label: 'CV (Commanditaire Vennootschap)',
    upgradeCost: 50_000_000,
    maxFleetSize: 15,
    taxMultiplier: 1.0, // Flat 1.5% regardless of unit count
    maintenanceDiscount: 0,
    nextTier: 'pt',
    perksSummary: 'Max 15 units · Flat 1.5% annual tax (removes progressive penalty)',
  },
  pt: {
    id: 'pt',
    label: 'PT (Perseroan Terbatas)',
    upgradeCost: 200_000_000,
    maxFleetSize: Number.POSITIVE_INFINITY,
    taxMultiplier: 0.75, // Reduced ~1.125% commercial fleet tax
    maintenanceDiscount: 0.1, // 10% routine service discount
    perksSummary: 'Unlimited fleet · 25% lower annual PKB tax · 10% workshop discount',
  },
};

export const PEMUTIHAN_WINDOWS: PemutihanWindow[] = [
  { id: 'bhayangkara', name: 'Police Day (Hari Bhayangkara, 1 Jul)', startDayOfYear: 181, endDayOfYear: 181 },
  { id: 'kemerdekaan', name: 'Independence Week (HUT RI, 10–17 Aug)', startDayOfYear: 220, endDayOfYear: 227 },
  { id: 'pahlawan', name: 'Heroes’ Day (Hari Pahlawan, 10 Nov)', startDayOfYear: 310, endDayOfYear: 310 },
];

export function getActivePemutihan(currentDay: number): PemutihanWindow | null {
  const dayOfYear = ((Math.max(1, currentDay) - 1) % DAYS_PER_YEAR) + 1;
  return (
    PEMUTIHAN_WINDOWS.find(
      (w) => dayOfYear >= w.startDayOfYear && dayOfYear <= w.endDayOfYear
    ) ?? null
  );
}

/** Days left in the active Pemutihan window after today (0 = it ends today) */
export function getPemutihanDaysLeft(currentDay: number, window: PemutihanWindow): number {
  const dayOfYear = ((Math.max(1, currentDay) - 1) % DAYS_PER_YEAR) + 1;
  return Math.max(0, window.endDayOfYear - dayOfYear);
}

export const INVESTMENT_TIERS: Record<LegalEntityType, InvestmentTierSpec> = {
  personal: {
    maxTotalInvestedIdr: 100_000_000,
    depositoRateOffset: -0.015,
    allowedTenorsDays: [30, 90],
    allowFixedIncomeFund: false,
  },
  cv: {
    maxTotalInvestedIdr: 350_000_000,
    depositoRateOffset: -0.0075,
    allowedTenorsDays: [30, 90, 180],
    allowFixedIncomeFund: true,
  },
  pt: {
    maxTotalInvestedIdr: Number.POSITIVE_INFINITY,
    depositoRateOffset: 0, // Corporate Special Rate
    allowedTenorsDays: [30, 90, 180],
    allowFixedIncomeFund: true,
  },
};

/* ── Operational risks and fleet protection ── */
/** Annual All Risk premium as a share of the car's list price. TLO comes with ownership. */
export const ALL_RISK_PREMIUM_RATE = 0.035;
/** The player's own share of an All Risk body repair */
export const ALL_RISK_DEDUCTIBLE_IDR = 500_000;
export const ALL_RISK_FLOOD_COVER = 0.7;
/** Collision chance per km driven, before multipliers (about 1% on a 140 km trip) */
export const COLLISION_CHANCE_PER_KM = 0.00008;
export const COLLISION_RUSH_HOUR_MULT = 1.8;
export const COLLISION_HIGHLAND_MULT = 1.5;
export const COLLISION_WORN_MULT = 1.6;
export const COLLISION_WORN_BELOW = 60;
export const COLLISION_CONDITION_LOSS: [number, number] = [25, 45];
export const COLLISION_REPAIR_SHARE: [number, number] = [0.04, 0.08];
export const COLLISION_REPAIR_HOURS: [number, number] = [24, 48];

export const FLOOD_CITY_IDS = ['jakarta', 'semarang', 'surabaya'];
export const FLOOD_PAYOUT_MULT = 1.25;
/** Chance a low car sent out during a flood takes water into the engine */
export const WATER_HAMMER_CHANCE = 0.12;
export const WATER_HAMMER_COST_IDR: [number, number] = [15_000_000, 35_000_000];
export const WATER_HAMMER_HOURS = 72;

/** Rental scam / pawning, rolled when a rental of 2 days or more ends */
export const SCAM_BASE_CHANCE = 0.006;
export const SCAM_CATEGORY_MULT: Record<string, number> = { mpv: 1.5, suv: 1.5, premium: 2 };
export const SCAM_MIN_HOURS = 48;
export const SCAM_RECOVERY_HOURS: [number, number] = [120, 240];
export const SCAM_WEAR = 35;
/** Share of untracked cars never found; insurance then pays this share of the list price */
export const SCAM_UNRECOVERED_CHANCE = 0.15;
export const SCAM_TOTAL_LOSS_PAYOUT_SHARE = 0.85;
export const GPS_RECOVERY_HOURS = 24;
export const GPS_LAWYER_RECOVERY_HOURS = 12;
export const GPS_WEAR = 5;
export const GPS_TRACKER_PRICE_IDR: Record<LegalEntityType, number> = { personal: 18_000_000, cv: 18_000_000, pt: 35_000_000 };

/** Premium and large cars are built for RON 92 or better */
export const HIGH_COMPRESSION_MIN_PRICE_IDR = 350_000_000;
export const RON92_PRICE_MULT = 1.15;
export const KNOCK_WEAR_MULT = 1.4;
/** Injector or fuel-pump fouling chance per km while knocking */
export const FOULING_CHANCE_PER_KM = 0.00006;
export const FOULING_COST_IDR: [number, number] = [2_500_000, 8_000_000];

/**
 * Starter backgrounds offered to a new company. The car is either one model (an id in cars.json) or a
 * random one from a whole category. A gift car cannot be sold for cash.
 */
export const STARTER_PRESETS: Record<StarterDifficulty, { label: string; blurb: string; cash: number; vehicleId?: string; randomCategory?: VehicleCategory; isGift?: boolean }> = {
  born_rich: { label: 'Born Rich', blurb: 'A family gift: plenty of cash and a new electric SUV.', cash: 250_000_000, vehicleId: 'dyb-atto-3-superior', isGift: true },
  lucky_guy: { label: 'Lucky Guy', blurb: 'A comfortable start with a surprise LCGC.', cash: 150_000_000, randomCategory: 'lcgc' },
  modal_nyali: { label: 'Pure Grit', blurb: 'Little cash, one honest seven-seater, all courage.', cash: 100_000_000, vehicleId: 'sundats-go-plus-panca-t-mt' },
};
export const DEFAULT_STARTER: StarterDifficulty = 'modal_nyali';

/** Below this cash balance there are no collisions, water-hammer damage or pawned cars */
export const MERCY_CASH_FLOOR_IDR = 100_000_000;

/** Certified Refurbished: the stock, what each unit rolls, and the price of the convenience */
export const REFURB = {
  stock: { min: 6, max: 8 },
  refreshDays: 3,
  condition: { min: 85, max: 92 },
  odometerKm: { min: 40_000, max: 85_000 },
  priceShare: { min: 0.78, max: 0.88 },
  pkbDays: { min: 180, max: 360 },
  /** Share of the stock that is a 1-2 year old fleet return of a current model */
  fleetReturnShare: 0.2,
  maxTenorMonths: 36,
  aprSurcharge: 0.015,
} as const;

/** Model years that count as an older generation, and what customers knock off their rate */
export const OLDER_GEN_YEARS = { from: 2018, to: 2022 } as const;
export const OLDER_GEN_RATE_CUT = 0.08;

/* ── Garages and depots ── */
export interface GarageArchetypeSpec {
  label: string;
  /** Used in a garage's own name, before the street */
  shortLabel: string;
  slots: number;
  /** Monthly rent as a multiple of the city's UMP */
  rentUmpMultiplier: number;
  /** Open to the sky: parked cars age faster */
  openAir?: boolean;
  floodSafe?: boolean;
  /** Hours to get a car ready before it leaves */
  prepHours?: number;
  /** Extra share of all bookings */
  demandBonus?: number;
  /** Extra share of Premium, Special and company bookings */
  premiumDemandBonus?: number;
  reputationBonus?: number;
  /** Multiplier on in-house service and overhaul time */
  workshopMult?: number;
  /** Which legal entities may take it; everyone when missing */
  entities?: LegalEntityType[];
  perks: string[];
}

export const GARAGE_ARCHETYPES: Record<GarageArchetype, GarageArchetypeSpec> = {
  home_lot: { label: 'Home Carport', shortLabel: 'Home Carport', slots: 3, rentUmpMultiplier: 0.5, perks: ['No bonuses', 'Low ground: floods reach parked cars'] },
  suburban_yard: {
    label: 'Suburban Open Yard', shortLabel: 'Suburban Yard',
    slots: 6,
    rentUmpMultiplier: 1.25,
    openAir: true,
    prepHours: 1,
    perks: ['Open air: parked cars wear 15% faster', '+1h to get a car ready for each trip'],
  },
  main_road_ruko: {
    label: 'Main-Road Ruko & Canopy', shortLabel: 'Main-Road Ruko',
    slots: 8,
    rentUmpMultiplier: 3,
    demandBonus: 0.1,
    reputationBonus: 0.1,
    perks: ['+10% bookings', '+10% reputation from trips of cars kept here', 'Covered roof'],
  },
  cbd_hub: {
    label: 'Airport / CBD Transit Hub', shortLabel: 'CBD Hub',
    slots: 10,
    rentUmpMultiplier: 5.8,
    floodSafe: true,
    premiumDemandBonus: 0.15,
    perks: ['+15% Premium, Special and company bookings', 'Elevated drainage: flood-proof'],
  },
  industrial_depot: {
    label: 'Industrial Fleet Depot', shortLabel: 'Industrial Depot',
    slots: 18,
    rentUmpMultiplier: 6.8,
    floodSafe: true,
    workshopMult: 0.85,
    entities: ['cv', 'pt'],
    perks: ['15% faster in-house service and overhauls', 'Flood-proof', '10% cheaper routine service for commercial and 4x4 cars', 'CV or PT only'],
  },
};

export const GARAGE_ARCHETYPE_ORDER = Object.keys(GARAGE_ARCHETYPES) as GarageArchetype[];
export const MAX_GARAGES: Record<LegalEntityType, number> = { personal: 1, cv: 3, pt: 8 };

export const GARAGE_ADDONS: Record<GarageAddon, { label: string; price: number; effect: string }> = {
  fastCharger: { label: 'Fast charger', price: 45_000_000, effect: 'Electric cars kept here charge for free, draw 10% more bookings and cost 10% less to service' },
  floodWall: { label: 'Flood wall', price: 30_000_000, effect: 'Makes this garage flood-proof' },
  canopyCctv: { label: 'Canopy & CCTV', price: 20_000_000, effect: 'No open-air wear, and half the rental scam risk' },
};

export const GARAGE_DEPOSIT_MONTHS = 3;
export const GARAGE_DEPOSIT_REFUND_SHARE = 0.8;
export const GARAGE_FREEHOLD_RENT_MONTHS = 36;
export const GARAGE_BPHTB_RATE = 0.05;
export const GARAGE_PBB_RATE = 0.0025;
export const GARAGE_SELL_SHARE = 0.85;
export const GARAGE_EVICT_AFTER_DAYS = 3;

/** Wear a parked car takes each day, before the multiplier of where it stands */
export const IDLE_WEAR_PER_DAY = 0.06;
export const OPEN_AIR_WEAR_MULT = 1.15;
export const STREET_WEAR_MULT = 2;
/** Condition lost per flood day by a low car parked where the water reaches */
export const PARKED_FLOOD_DAMAGE = 6;

export const MALL_LOT_DAILY_IDR = 100_000;
export const MALL_LOT_DAILY_WITH_ROADSIDE_IDR = 60_000;
export const STREET_FINE_DAILY_IDR = 150_000;
export const STREET_FINE_DAILY_WITH_ROADSIDE_IDR = 75_000;
export const STREET_FINE_LAWYER_LEVEL = 2;
export const STREET_FINE_LAWYER_CUT = 0.3;
export const STREET_SCAM_MULT = 2;
export const STREET_SCAM_WITH_ROADSIDE_MULT = 1.25;
export const CCTV_SCAM_MULT = 0.5;
/** Days before overflow fees start on a save from before garages */
export const PARKING_GRACE_DAYS = 7;

export const FAST_CHARGER_EV_DEMAND_BONUS = 0.1;
export const FAST_CHARGER_EV_SERVICE_MULT = 0.9;
export const DEPOT_SPECIALTY_SERVICE_MULT = 0.9;

type StreetPool = Record<GarageArchetype, string[]>;

/** Roads a new garage can stand on, by city and kind of property */
const CITY_GARAGE_STREETS: Record<string, StreetPool> = {
  jakarta: {
    home_lot: ['Jl. Tebet Dalam', 'Jl. Cempaka Putih', 'Jl. Kemanggisan'],
    suburban_yard: ['Jl. Raya Ciracas', 'Jl. Joglo Raya', 'Jl. Raya Lenteng Agung'],
    main_road_ruko: ['Jl. Fatmawati', 'Jl. Panglima Polim', 'Jl. Boulevard Kelapa Gading'],
    cbd_hub: ['Jl. Jend. Sudirman', 'Jl. M.H. Thamrin', 'Jl. H.R. Rasuna Said'],
    industrial_depot: ['Jl. Raya Cakung', 'Jl. Pulo Gadung', 'Jl. Raya Bekasi'],
  },
  bandung: {
    home_lot: ['Jl. Cihapit', 'Jl. Sukajadi', 'Jl. Buah Batu'],
    suburban_yard: ['Jl. Ujung Berung', 'Jl. Setiabudi', 'Jl. Kopo'],
    main_road_ruko: ['Jl. Dago', 'Jl. Braga', 'Jl. R.E. Martadinata'],
    cbd_hub: ['Jl. Asia Afrika', 'Jl. Merdeka', 'Jl. Pajajaran'],
    industrial_depot: ['Jl. Soekarno-Hatta', 'Jl. Rumah Sakit Gedebage', 'Jl. Mohamad Toha'],
  },
  semarang: {
    home_lot: ['Jl. Tlogosari', 'Jl. Sampangan', 'Jl. Ngesrep Timur'],
    suburban_yard: ['Jl. Majapahit', 'Jl. Perintis Kemerdekaan', 'Jl. Fatmawati'],
    main_road_ruko: ['Jl. Pandanaran', 'Jl. Gajahmada', 'Jl. MT Haryono'],
    cbd_hub: ['Jl. Pemuda', 'Jl. Pahlawan', 'Jl. Ahmad Yani'],
    industrial_depot: ['Jl. Kaligawe', 'Jl. Raya Mangkang', 'Jl. Yos Sudarso'],
  },
  surabaya: {
    home_lot: ['Jl. Karang Menjangan', 'Jl. Manyar', 'Jl. Ketintang'],
    suburban_yard: ['Jl. Raya Menganti', 'Jl. Kedung Cowek', 'Jl. Wiyung'],
    main_road_ruko: ['Jl. Darmo', 'Jl. Kertajaya', 'Jl. Mayjen Sungkono'],
    cbd_hub: ['Jl. Tunjungan', 'Jl. Basuki Rahmat', 'Jl. Pemuda'],
    industrial_depot: ['Jl. Rungkut Industri', 'Jl. Margomulyo', 'Jl. Kalianak'],
  },
};

/** Street names found in almost any Indonesian town, for the other cities */
const FALLBACK_GARAGE_STREETS: StreetPool = {
  home_lot: ['Jl. Melati', 'Jl. Kenanga', 'Jl. Cempaka'],
  suburban_yard: ['Jl. Raya Timur', 'Jl. Raya Barat', 'Jl. Veteran'],
  main_road_ruko: ['Jl. Diponegoro', 'Jl. Gatot Subroto', 'Jl. Pahlawan'],
  cbd_hub: ['Jl. Jend. Sudirman', 'Jl. Ahmad Yani', 'Jl. Merdeka'],
  industrial_depot: ['Jl. Raya Industri', 'Jl. Lingkar Selatan', 'Jl. Raya Pergudangan'],
};

export const getGarageStreetPool = (cityId: string, archetype: GarageArchetype): string[] =>
  (CITY_GARAGE_STREETS[cityId] ?? FALLBACK_GARAGE_STREETS)[archetype];

/* ── Commercial vehicles (Sewa Niaga) ── */
const ANY: GarageArchetype[] | undefined = undefined;
const BOX_GARAGES: GarageArchetype[] = ['suburban_yard', 'main_road_ruko', 'industrial_depot'];
const YARD_GARAGES: GarageArchetype[] = ['suburban_yard', 'industrial_depot'];

/** What each commercial body type implies. A car in cars.json may override any of it with a `commercial` object */
export const COMMERCIAL_BY_BODY: Record<string, CommercialSpec> = {
  'Pickup Single Cab': { class: 'light_commercial', payloadKg: 1100, enclosed: false, allowedGarages: ANY, minEntity: 'personal' },
  Pickup: { class: 'light_commercial', payloadKg: 900, enclosed: false, surveyCapable: true, allowedGarages: ANY, minEntity: 'personal' },
  Blindvan: { class: 'light_commercial', payloadKg: 750, enclosed: true, allowedGarages: ANY, minEntity: 'personal' },
  'Small Box': { class: 'medium_commercial', payloadKg: 1800, enclosed: true, allowedGarages: BOX_GARAGES, minEntity: 'personal' },
  Reefer: { class: 'medium_commercial', payloadKg: 2000, enclosed: true, coldChain: true, allowedGarages: BOX_GARAGES, minEntity: 'cv' },
  'Small Open Bed': { class: 'medium_commercial', payloadKg: 2000, enclosed: false, allowedGarages: BOX_GARAGES, minEntity: 'personal' },
  'Open Bed': { class: 'heavy_commercial', payloadKg: 3500, enclosed: false, allowedGarages: YARD_GARAGES, minEntity: 'cv' },
  'Big Box': { class: 'heavy_commercial', payloadKg: 5000, enclosed: true, allowedGarages: YARD_GARAGES, minEntity: 'cv' },
};

export const getCommercialSpec = (spec: Pick<VehicleCatalogItem, 'bodyType' | 'commercial'> | undefined): CommercialSpec | undefined => {
  if (!spec) return undefined;
  const base = spec.bodyType ? COMMERCIAL_BY_BODY[spec.bodyType] : undefined;
  if (!base) return spec.commercial?.class && spec.commercial.payloadKg !== undefined ? ({ enclosed: true, minEntity: 'personal', ...spec.commercial } as CommercialSpec) : undefined;
  return spec.commercial ? { ...base, ...spec.commercial } : base;
};

const ENTITY_RANK: Record<LegalEntityType, number> = { personal: 0, cv: 1, pt: 2 };
export const entityMeets = (entity: LegalEntityType, min: LegalEntityType): boolean => ENTITY_RANK[entity] >= ENTITY_RANK[min];
export const ENTITY_SHORT: Record<LegalEntityType, string> = { personal: 'Personal', cv: 'CV', pt: 'PT' };

/** Can a garage of this kind keep this vehicle? */
export const garageAccepts = (spec: Pick<VehicleCatalogItem, 'bodyType' | 'commercial'> | undefined, archetype: GarageArchetype): boolean => {
  const allowed = getCommercialSpec(spec)?.allowedGarages;
  return !allowed || allowed.includes(archetype);
};

/** Uji KIR: a six-monthly roadworthiness test for commercial vehicles */
export const KIR_INTERVAL_DAYS = 180;
/** A save from before KIR: its commercial vehicles are given this long before the first expiry */
export const KIR_LEGACY_GRACE_DAYS = 90;
export const KIR_DUE_SOON_DAYS = 14;
/** KIR can be renewed this close to expiry, or after it */
export const KIR_RENEW_WINDOW_DAYS = 30;
export const KIR_AUTO_RENEW_DAYS_BEFORE = 3;
export const KIR_FEE_LIGHT_IDR = 350_000;
export const KIR_FEE_HEAVY_IDR = 650_000;
export const KIR_STREET_FINE_IDR = 250_000;
/** B2B reputation for renewing before it lapses */
export const KIR_COMPLIANCE_REPUTATION = 0.5;
export const getKirFee = (spec: Pick<VehicleCatalogItem, 'bodyType' | 'commercial'> | undefined): number =>
  getCommercialSpec(spec)?.class === 'light_commercial' ? KIR_FEE_LIGHT_IDR : KIR_FEE_HEAVY_IDR;

/** Freight trips wear the truck and burn fuel faster */
export const COMMERCIAL_WEAR_MULT = 1.25;
export const COMMERCIAL_FUEL_MULT = 1.2;
/** Uncovered cargo caught in heavy rain: payout lost and B2B reputation lost */
export const RAIN_CARGO_PAYOUT_PENALTY = 0.3;
export const RAIN_CARGO_B2B_PENALTY = 2;
export const COLD_CHAIN_PAYOUT_MULT = 1.35;
export const MAX_OPEN_COMMERCIAL_REQUESTS = 3;

export interface CommercialThemeSpec {
  id: CommercialThemeId;
  /** English title, translated where shown */
  title: string;
  /** Body types that suit the cargo */
  bodyTypes?: string[];
  needs?: 'coldChain' | 'survey';
  payoutMult: number;
  /** B2B reputation needed before these clients call */
  minB2b: number;
  intercity?: boolean;
  /** Cargo as a share of the truck's payload; survey cargo is a fixed range in kg */
  cargoShare: [number, number];
  cargoKg?: [number, number];
}

export const COMMERCIAL_THEMES: CommercialThemeSpec[] = [
  { id: 'market', title: 'Pasar / Material UMKM', bodyTypes: ['Small Open Bed', 'Open Bed', 'Pickup Single Cab'], payoutMult: 1, minB2b: 0, cargoShare: [0.5, 0.95] },
  { id: 'courier', title: 'Kurir E-Commerce / FMCG', bodyTypes: ['Blindvan', 'Small Box', 'Big Box'], payoutMult: 1.05, minB2b: 0, cargoShare: [0.5, 0.95] },
  { id: 'coldchain', title: 'Logistik Cold-Chain / Farmasi', needs: 'coldChain', payoutMult: COLD_CHAIN_PAYOUT_MULT, minB2b: 0, cargoShare: [0.4, 0.9] },
  { id: 'survey', title: 'Survei Proyek / Tambang', needs: 'survey', payoutMult: 1.15, minB2b: 0, cargoShare: [0.2, 0.5], cargoKg: [150, 400] },
  { id: 'intercity', title: 'Kontrak Distribusi Antar-Kota', bodyTypes: ['Open Bed', 'Big Box'], payoutMult: 1.25, minB2b: 60, intercity: true, cargoShare: [0.6, 0.95] },
];
export const getCommercialTheme = (id: CommercialThemeId): CommercialThemeSpec => COMMERCIAL_THEMES.find((t) => t.id === id) ?? COMMERCIAL_THEMES[0];
export type { CommercialClass };
