import {
  DAYS_PER_YEAR, REFURB, GPS_TRACKER_PRICE_IDR, FM_AUDIT_WINDOW_DAYS, FM_DEFAULT_INVEST_LIMIT_IDR, FINANCE_OFFICE_TIERS, FINANCIAL_MANAGERS, FM_REROLLS_PER_MONTH, RESTORATION_HOURS, getRestorationCost, getFmRerollStatus, isFmBoardStale, MECHANIC_MAX_LEVEL, AUTO_HALF_OVERHAUL_RANGE, getPowertrainType, meetsPowertrainRule,
  ENTITY_SHORT,
  KIR_COMPLIANCE_REPUTATION,
  KIR_INTERVAL_DAYS,
  KIR_RENEW_WINDOW_DAYS,
  entityMeets,
  garageAccepts,
  getCommercialSpec,
  getKirFee,
  GARAGE_ADDONS,
  GARAGE_ARCHETYPES,
  GARAGE_DEPOSIT_MONTHS,
  GARAGE_DEPOSIT_REFUND_SHARE,
  GARAGE_SELL_SHARE,
  MAX_GARAGES,
} from '../data/legalConfig';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DAYS_PER_PLATE_CYCLE, DEFAULT_STARTER, STARTER_PRESETS, DEPOSITO_EARLY_BREAK_PENALTY, getActivePemutihan, INVESTMENT_TIERS, LEGAL_ENTITIES } from '../data/legalConfig';
import {
  advanceFinancialManager,
  advanceSimulationTick,
  getKirStatus,
  applyReputation,
  B2B_START_REPUTATION,
  B2C_START_REPUTATION,
  getReputationBook,
  reputationFields,
  shiftReputation,
  countGarageCars,
  findGarageSlot,
  getFreeholdQuote,
  getGaragePbb,
  getGarageRent,
  getGarageDefaultName,
  pickGarageStreet,
  placeGarage,
  syncGarages,
  calculateMonthlyInstallment,
  calculateLoanPayoff,
  calculateRefuelQuote,
  NEW_CAR_CATALOG,
  calculateResaleValue,
  createCustomRentalRequest,
  createRentalRequest,
  createSpecialCharterRequest,
  AUTO_DISPATCH_PRICES,
  ROADSIDE_TIERS,
  LEGAL_TIERS,
  LAWYER_RETAINER_MAX_LEVEL,
  getBackToBackDiscount,
  getDepositoBreakPenalty,
  getDepositoRate,
  getInvestedTotal,
  MIN_INVESTMENT_IDR,
  LAWYER_RETAINER_PRICES,
  BRIBE_COOLDOWN_DAYS,
  BRIBE_COST,
  BRIBE_FINE,
  BRIBE_REPUTATION_SWING,
  SCANDAL_DAYS,
  getBribeCaughtChance,
  isScandalActive,
  CENTRAL_BANK,
  EARLY_PAYOFF_FEE_RATE,
  createCashLoan,
  getBank,
  getBankRate,
  getEarlyPayoffQuote,
  isBankUnlocked,
  calculateRelocationCost,
  canAddVehicle,
  getCity,
  getCityOrNeutral,
  getServiceCostMultiplier,
  MUTASI_FEE_IDR,
  retagPlate,
  MECHANIC_TIERS,
  blendSubsidizedShare,
  getServiceQuote,
  settleVehicleTax,
  SAMSAT_HOLD_HOURS,
  planBulkRefuel,
  planBulkCare,
  planBulkOverhaul,
  planBulkInsurance,
  planBulkRespray,
  getFuelGradeTargets,
  createCashflowBook,
  createCashflowFromLedger,
  recordCashflow,
  planBulkService,
  VIP_DISPATCH_OPENS_HOURS_BEFORE,
  VIP_MIN_REPUTATION,
  VIP_NO_SHOW_GRACE_HOURS,
  canServeVip,
  canSubstituteVip,
  createVipRental,
  getAllRiskPremium,
  getInsurance,
  hasFuelPolicy,
  isFloodProneCity,
  isFloodVulnerable,
  getSubsidizedShare,
  keepFuelPolicy,
  ownsQualifiedVipCar,
  createCharityRequest,
  CHARITY_VOLUNTEER_MIN_REPUTATION,
  getCharityMobilizationCost,
  createRandomVipBooking,
  resolveLegalCase as resolveLegalCaseEngine,
  assignVehicleToRequest,
  canFulfillRequest,
  canFullOverhaul,
  createFinancialManagerCandidates,
  getFinancialManagerSalary,
  getFmDepositoBonus,
  canOverhaul,
  canRestore,
  getOverhaulQuote,
  CHARTER_MIN_CONDITION,
  CHARTER_MIN_FUEL,
  CLASS_LABEL,
  normalizeBookingClass,
  getBookingClass,
  getTier,
  is4x4,
  DEFAULT_UPGRADES,
  getRouteHubs,
  calculateRepaintCost,
  getVehiclePaintId,
  getLivery,
  isOffColor,
  RESPRAY_HOURS,
  DEFAULT_COMPANY_COLOR,
  getPaintColor,
  getListingPaintId,
  createMarketEvent,
  TICK_HOURS,
  type CustomRequestSpec,
  createUsedListing,
  createRefurbStock,
  DAYS_PER_MONTH,
  generatePlateNumber,
  getCatalogItem,
  getCurrentDay,
  getFuelPrices,
  resolveTripEvent,
  applyCollision,
  applyWaterHammer,
  createTripEvent,
  pawnVehicle,
  estimateLawsuitSettlement,
  getLegalTier,
  LAWSUIT_DECISION_HOURS,
  VIRAL_BOOST_DAYS,
} from '../engine/simulation';
import { CHEAT_CASH, resetMoneyCheats, useCheatStore } from './useCheatStore';
import type {
  GarageAddon,
  GarageArchetype,
  OwnedGarage,
  OverflowMode,
  StarterDifficulty,
  PushedEvent,
  DailyFinance,
  DepositoPosition,
  ReksadanaFundType,
  ReksadanaHolding,
  EventFrequency,
  GameSpeed,
  GameState,
  UpgradesState,
  OverhaulTier,
  FinancialManagerCandidate,
  FinanceOfficeLevel,
  OwnedVehicle,
  RentalRequest,
  UsedCarListing,
  VehicleCatalogItem,
  BankConfig,
  CashLoan,
  VehicleLoan,
  LedgerEntry,
  FuelGradePolicy,
  MarketEventKind,
  LegalEntityType,
  TripEventKind,
  CashflowBook,
  CrashRecovery,
} from '../types/game';

export const INITIAL_CASH_IDR = STARTER_PRESETS[DEFAULT_STARTER].cash;

export interface ActionResult {
  ok: boolean;
  error?: string;
}

export interface SaleQuote {
  resaleValue: number;
  loanPayoff: number;
  /** resaleValue − loanPayoff; negative means the player must cover the shortfall */
  netProceeds: number;
}

const VALID_SPEEDS: GameSpeed[] = [0, 0.5, 1, 2, 4, 12];
/** Merged speeds (8x, 24x) never survive a reload: the buttons come back apart, on 4x */
const isMergedSpeed = (speed: unknown): boolean => speed === 8 || speed === 24;
/** Presses of the 4x button in a row that turn it into 12x */
const MARKET_EVENT_KINDS: string[] = ['fuel_price_hike', 'fuel_price_cut', 'electricity_tariff_hike', 'holiday_rush', 'flooding', 'low_season'] satisfies MarketEventKind[];
const readAppliedEvents = (value: unknown): string[] => (Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string').slice(0, 100) : []);

const TURBO_PRESSES = 3;
const VALID_FREQUENCIES: EventFrequency[] = ['off', 'rare', 'normal', 'often'];

/**
 * localStorage writer that coalesces saves: the clock ticks several times per second,
 * so writing the whole state on every tick would be wasteful. Pending data is flushed
 * when the tab is hidden or closed so no progress is lost.
 */
function createDebouncedLocalStorage(delayMs = 1000) {
  const pending = new Map<string, string>();
  let timer: number | undefined;
  const flush = () => {
    window.clearTimeout(timer);
    timer = undefined;
    pending.forEach((value, key) => localStorage.setItem(key, value));
    pending.clear();
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flush();
    });
  }
  return {
    getItem: (key: string) => pending.get(key) ?? localStorage.getItem(key),
    setItem: (key: string, value: string) => {
      pending.set(key, value);
      if (timer === undefined) timer = window.setTimeout(flush, delayMs);
    },
    removeItem: (key: string) => {
      pending.delete(key);
      localStorage.removeItem(key);
    },
  };
}

export type CheatIncident = 'collision' | 'water_hammer' | 'scam' | TripEventKind;

interface GameActions {
  setSpeed: (speed: GameSpeed) => void;
  /** The 4x button: the third press in a row switches to 12x, one more goes back to 4x */
  pressFastSpeed: () => void;
  /** Presses of the 4x button so far (not saved) */
  fastSpeedPresses: number;
  /** Merges the fast button with 2x: 4x becomes 8x, 12x becomes 24x. Any other speed ends it */
  mergeSpeeds: () => void;
  tick: (hoursStep?: number) => void;
  buyVehicleCash: (catalogId: string) => ActionResult;
  buyVehicleInstallment: (
    catalogId: string,
    bankId: string,
    downPaymentPercent: number,
    tenorMonths: 12 | 24 | 36 | 48 | 60
  ) => ActionResult;
  /** Sets the company name and fleet colour. Changing colour respray every unit that doesn't match. */
  /** Adds one easy booking that fits the player's first car, for the guided tour */
  spawnTutorialRequest: () => void;
  setTipsEnabled: (enabled: boolean) => void;
  markTutorialSeen: () => void;
  dismissTip: (tipId: string) => void;
  /** Turns tips back on, brings back closed tips and replays the tutorial */
  resetTips: () => void;
  updateCompany: (name: string, colorId: string) => ActionResult;
  /** Paints one idle car in the company colour; it is away for a day */
  resprayVehicle: (vehicleUid: string) => ActionResult;
  buyUsedCash: (listingId: string, respray?: boolean) => ActionResult;
  buyUsedInstallment: (
    listingId: string,
    bankId: string,
    downPaymentPercent: number,
    tenorMonths: 12 | 24 | 36 | 48 | 60,
    respray?: boolean
  ) => ActionResult;
  assignRental: (requestId: string, vehicleUid: string) => ActionResult;
  /** Buys the next auto-dispatch level (levels are bought in order) */
  buyAutoDispatchUpgrade: () => ActionResult;
  /** Buys the next in-house roadside assistance level (levels are bought in order) */
  buyRoadsideUpgrade: () => ActionResult;
  /** Buys the next Legal Counsel level (levels are bought in order) */
  buyLegalCounselUpgrade: () => ActionResult;
  buyLawyerRetainerUpgrade: () => ActionResult;
  openDeposito: (bankId: string, amount: number, tenorDays: number) => ActionResult;
  breakDepositoEarly: (depositoId: string) => ActionResult;
  buyReksadana: (bankId: string, fundType: ReksadanaFundType, amount: number) => ActionResult;
  requestRedeemReksadana: (holdingId: string) => ActionResult;
  attemptReputationBribe: () => ActionResult & { caught?: boolean };
  /** Hires the next in-house mechanic level (levels are bought in order) */
  buyMechanicUpgrade: () => ActionResult;
  setAutoRefuelEnabled: (enabled: boolean) => void;
  setAutoRepairEnabled: (enabled: boolean) => void;
  setAutoHalfOverhaulEnabled: (enabled: boolean) => void;
  /** Master workshop only: extra wear (%) that sends a car for a half overhaul, 10–50 */
  setAutoHalfOverhaulThreshold: (percent: number) => void;
  /** 0.5–1.0 in steps of 0.05: the share of a car's normal daily rate a booking must pay for a free class upgrade */
  setClassUpgradeMinRateRatio: (ratio: number) => void;
  /** Master mechanic only: the condition (%) at which idle cars are serviced automatically */
  setMechanicThreshold: (percent: number) => void;
  /** Commits to a VIP job: needs reputation of 85+. Failing it later costs dearly. */
  acceptVipBooking: (bookingId: string) => ActionResult;
  declineVipBooking: (bookingId: string) => void;
  dispatchVipBooking: (bookingId: string, vehicleUid: string) => ActionResult;
  /** Settles a lawsuit, or fights it in court (win chance depends on Legal Counsel) */
  resolveLegalCase: (caseId: string, choice: 'settle' | 'fight') => ActionResult & { won?: boolean };
  setAutoDispatchEnabled: (enabled: boolean) => void;
  /** Runs an owned lower level on purpose, e.g. level 2 while owning level 3 */
  setAutoDispatchMode: (mode: 1 | 2 | 3 | 4) => void;
  setAllowAutoClassUpgrade: (allow: boolean) => void;
  /** Turns down an auto-dispatch pick; the booking stays for the player to handle */
  rejectAutoDispatch: (requestId: string) => void;
  dismissRequest: (requestId: string) => void;
  startMaintenance: (vehicleUid: string) => ActionResult;
  /** Sends a worn car to the workshop for a half or full overhaul */
  startOverhaul: (vehicleUid: string, tier: OverhaulTier) => ActionResult;
  /** Restores an overhauled used car: the Used mark comes off and it is repainted in the company colour */
  startRestoration: (vehicleUid: string) => ActionResult;
  /** `subsidized` fills with Pertalite (cheap, but see the penalties) when the car is allowed to run on it */
  refuelVehicle: (vehicleUid: string, subsidized?: boolean) => ActionResult;
  setAutoRefuelSubsidized: (enabled: boolean) => void;
  setAutoRefuelSubsidizedDiesel: (enabled: boolean) => void;
  setAutoRefuelOnlyAtNormalPrice: (enabled: boolean) => void;
  /** Fills every idle car that needs fuel (emptiest first, as far as the cash goes) */
  /** Pays one car's overdue (or due) annual tax and plate renewal, with any late penalty */
  payVehicleTax: (vehicleUid: string) => ActionResult & { total?: number };
  setAutoPayTaxes: (enabled: boolean) => void;
  /** Holds a car back from auto-dispatch (any status); manual dispatch still works */
  toggleVehicleReserve: (vehicleUid: string) => void;
  refuelAllIdle: (subsidized?: { petrol: boolean; diesel: boolean }) => ActionResult & { count?: number; total?: number; skipped?: number };
  /** Services every idle car below the given condition (free in-house bays first) */
  serviceAllBelow: (belowPercent: number) => ActionResult & { count?: number; total?: number; skipped?: number };
  clearVehicleAlert: (vehicleUid: string) => void;
  /** Switches between TLO and All Risk; All Risk bills a year's premium unless one is still running */
  toggleVehicleInsurance: (vehicleUid: string) => ActionResult & { charged?: number };
  setVehicleFuelGrade: (vehicleUid: string, grade: FuelGradePolicy) => ActionResult;
  buyGpsTracker: () => ActionResult;
  setAutoPauseOnEvents: (enabled: boolean) => void;
  /** 'off' also ends any seasonal events currently running */
  setEventFrequency: (frequency: EventFrequency) => void;
  resolveTripEvent: (vehicleUid: string, optionId: 'a' | 'b') => ActionResult;
  getSaleQuote: (vehicleUid: string) => SaleQuote | null;
  sellVehicle: (vehicleUid: string) => ActionResult & { netProceeds?: number };
  /** Superuser cheat tools. Gated in the UI only: the game itself runs in the browser. */
  cheatAddCash: (amount: number) => void;
  cheatSetCash: (amount: number) => void;
  cheatSetInfiniteMoney: (on: boolean) => void;
  cheatSetFreeEverything: (on: boolean) => void;
  cheatEditVehicle: (vehicleUid: string, patch: Partial<Pick<OwnedVehicle, 'condition' | 'fuelLevel' | 'odometerKm'>>) => ActionResult;
  cheatSetTaxOverdue: (vehicleUid: string, overdue: boolean) => ActionResult;
  cheatIncident: (vehicleUid: string, kind: CheatIncident) => ActionResult;
  cheatFinishWorkshop: () => number;
  cheatFinishTrips: () => number;
  cheatMaxUpgrades: () => void;
  cheatResetUpgrades: () => void;
  cheatSetEntity: (entity: LegalEntityType) => void;
  cheatSpawnLawsuit: () => void;
  cheatClearLawsuits: () => void;
  cheatSetPublicity: (mood: 'scandal' | 'viral' | 'none') => void;
  cheatResetCooldowns: () => void;
  cheatMatureInvestments: () => number;
  cheatSetReputation: (value: number) => void;
  /** Fast-forwards the simulation by the given number of in-game hours */
  cheatAdvanceTime: (hours: number) => void;
  cheatSpawnRequests: (count: number) => void;
  cheatAddCustomRequest: (spec: CustomRequestSpec) => void;
  cheatClearRequests: () => void;
  cheatGiveVehicle: (catalogId: string, condition?: number) => ActionResult;
  cheatRepairIdleFleet: () => void;
  cheatClearLoans: () => void;
  cheatStartMarketEvent: (kind: MarketEventKind) => ActionResult;
  cheatClearMarketEvents: () => void;
  cheatRefreshUsedLot: () => void;
  /** Fills the Certified Refurbished lot if it is missing or stale (older saves, paused games) */
  ensureRefurbStock: () => void;
  cheatSpawnVipOffer: () => void;
  /** Adds a Special Charter booking now, ignoring reputation, scandal and the open-charter limit */
  cheatSpawnSpecialCharter: (flavour?: 'green' | 'petrolhead') => void;
  /** Raises the Audit Alert on the hired Financial Manager now: the 48-hour window starts today */
  cheatTriggerAudit: () => ActionResult;
  /** Skips the 48-hour window: the hired manager steals now, with the usual cap and lawyer recovery */
  cheatTriggerEmbezzlement: () => ActionResult & { stolen?: number; recovering?: number };
  /** Adds a disaster-relief request now, ignoring reputation, cooldown and fleet checks */
  cheatSpawnCharityMission: (tier?: 'regional' | 'remote') => ActionResult;
  /** Forgets the last relief offer so the 540-day cooldown no longer applies */
  cheatResetCharityCooldown: () => void;
  /** Applies a superuser event once. 'later' = the company is not set up yet, so try again on the next check. */
  applyServerEvent: (event: PushedEvent) => 'applied' | 'skipped' | 'duplicate' | 'later';
  /** Whole-fleet actions: each stops at the first car the cash cannot cover */
  bulkServiceAndRefuel: () => BulkResult;
  bulkOverhaul: (tier: OverhaulTier) => BulkResult;
  bulkSetInsurance: (target: 'all_risk' | 'tlo') => BulkResult;
  bulkResprayOffColor: () => BulkResult;
  bulkSetFuelGrade: (grade: FuelGradePolicy) => BulkResult;
  exportSaveJson: () => string;
  importSaveJson: (rawJson: string) => ActionResult;
  resetGame: () => void;
  leaseGarage: (archetype: GarageArchetype, customName?: string) => ActionResult;
  terminateGarageLease: (garageId: string) => ActionResult;
  buyFreeholdGarage: (garageIdOrArchetype: string, customName?: string) => ActionResult;
  sellGarage: (garageId: string) => ActionResult;
  payGaragePbb: (garageId: string) => ActionResult;
  installGarageAddon: (garageId: string, addon: GarageAddon) => ActionResult;
  assignVehicleToGarage: (vehicleUid: string, garageId: string | null) => ActionResult;
  setVehicleOverflowMode: (vehicleUid: string, mode: OverflowMode) => void;
  setAllOverflowMode: (mode: OverflowMode) => void;
  /** Renews a commercial vehicle's Uji KIR for another 180 days */
  renewVehicleKir: (vehicleUid: string) => ActionResult;
  /** Returns how many cars found a slot */
  autoAssignAllUnassigned: () => number;
  /** Borrows a bank's full working-capital limit (one loan per bank at a time, banks you qualify for) */
  takeWorkingCapitalLoan: (bankId: string, tenorMonths: 12 | 24 | 36) => ActionResult;
  /** Settles one loan now: what is still owed plus a 2% early-settlement fee */
  payoffSingleLoan: (loanId: string, kind: 'vehicle' | 'cash') => ActionResult & { total?: number };
  /** Settles every loan in one payment if the cash covers all of it */
  payoffAllLoans: () => ActionResult & { total?: number; count?: number };
  /** "Continue anyway" on the soft-bankruptcy warning */
  dismissBankruptcyPrompt: () => void;
  /** First-time HQ choice (also asked once of saves from before cities existed). Free: plates are re-tagged. */
  selectInitialHq: (cityId: string, difficulty?: StarterDifficulty) => ActionResult;
  /**
   * Moves HQ. With immediateMutasi every car is re-plated now (base fee + a mutasi fee per car).
   * Without it only the base fee is paid: cars keep their old plates, pay +10% annual tax,
   * and are re-plated at their next 5-year renewal.
   */
  relocateHq: (newCityId: string, immediateMutasi: boolean) => ActionResult;
  /** Moves up CV, then PT. Raises the fleet limit and lowers tax. */
  upgradeLegalEntity: () => ActionResult;
  /** Re-plates one idle car to the HQ city (mutasi), removing its +10% out-of-region tax */
  mutasiSingleVehicle: (vehicleUid: string) => ActionResult;
  setLanguage: (language: 'en' | 'id') => void;
  toggleShowCarImages: () => void;
  /** Hires a candidate (replacing any current manager) and pays the first month */
  hireFinancialManager: (candidateId: string) => ActionResult;
  /** Lets the manager go; during an audit flag this stops the theft */
  fireFinancialManager: () => ActionResult;
  rerollFinancialManagerCandidates: () => ActionResult;
  /** Fills the daily candidate board if it is missing or out of date */
  refreshFinancialManagerCandidates: () => void;
  /** Buys the next Finance Office level (CV and PT) */
  buyFinanceOfficeUpgrade: () => ActionResult;
  setFinancialManagerAutoInvest: (enabled: boolean) => void;
  setFinancialManagerInvestLimit: (limit: number | null) => void;
}

export type GameStore = GameState & GameActions;

export interface BulkResult {
  count: number;
  totalCost: number;
}

/** One ledger line for a whole-fleet action */
const bulkEntry = (day: number, category: LedgerEntry['category'], description: string, amount: number): LedgerEntry => ({
  id: `led-bulk-${day}-${Math.random().toString(36).slice(2, 8)}`,
  day,
  type: 'expense',
  category,
  description,
  amount,
});

const carsText = (n: number): string => `${n} car${n === 1 ? '' : 's'}`;

function findListing(
  listings: UsedCarListing[] | undefined,
  listingId: string
): { listing: UsedCarListing; catalog: VehicleCatalogItem } | null {
  const listing = (listings ?? []).find((l) => l.id === listingId);
  const catalog = listing ? getCatalogItem(listing.catalogId) : undefined;
  return listing && catalog ? { listing, catalog } : null;
}

/**
 * "Buy & Respray": what the paint booth adds to a used purchase, or nothing when the buyer didn't ask for it
 * or the car already wears the company colour. The fee is paid in cash, never financed.
 */
function resprayOnDelivery(respray: boolean, listing: UsedCarListing, catalog: VehicleCatalogItem, companyColor: string, day: number) {
  if (!respray || getListingPaintId(listing) === companyColor) return { cost: 0, patch: {}, ledger: [] as LedgerEntry[] };
  const cost = calculateRepaintCost(catalog);
  return {
    cost,
    patch: { paintColor: companyColor, status: 'maintenance' as const, maintenanceRemainingHours: RESPRAY_HOURS, resprayHold: true },
    ledger: [resprayLedgerEntry(cost, companyColor, catalog, listing.plateNumber, day)],
  };
}

const resprayLedgerEntry = (cost: number, companyColor: string, catalog: VehicleCatalogItem, plate: string, day: number): LedgerEntry => ({
  id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
  day,
  type: 'expense',
  category: 'repaint',
  description: `Respray to ${getPaintColor(companyColor).name}: ${catalog.brand} ${catalog.model} (${plate})`,
  amount: cost,
});

/** Fills the overhaul fields on older saves, including cars overhauled under the earlier single-tier system */
function migrateOverhaulFields(vehicle: OwnedVehicle): OwnedVehicle {
  const { overhauledAtKm, ...v } = vehicle as OwnedVehicle & { overhauledAtKm?: number };
  return {
    ...v,
    lastOverhaulKm: v.lastOverhaulKm ?? overhauledAtKm ?? 0,
    overhaulCount: v.overhaulCount ?? 0,
    inreyenRemainingKm: v.inreyenRemainingKm ?? 0,
    overhaulPending: (v.overhaulPending as unknown) === true ? 'full' : v.overhaulPending,
  };
}

/** Turns a used car listing into a garage unit, carrying over its wear and history */
/** Why another car can't be bought under the current legal entity, or null */
function fleetCapError(state: GameState, catalog?: VehicleCatalogItem): string | null {
  // Reefers, open beds and big boxes need a registered company
  const need = getCommercialSpec(catalog)?.minEntity;
  if (need && !entityMeets(state.legalEntity, need)) return `${catalog?.brand} ${catalog?.model} is a commercial truck: it needs a ${ENTITY_SHORT[need]} or higher. Upgrade in the Upgrades tab.`;
  if (canAddVehicle(state.fleet.length, state.legalEntity)) return null;
  const spec = LEGAL_ENTITIES[state.legalEntity];
  const next = spec.nextTier ? LEGAL_ENTITIES[spec.nextTier].label : null;
  return `${spec.label} is limited to ${spec.maxFleetSize} vehicles.${next ? ` Upgrade to ${next} in the Upgrades tab.` : ''}`;
}

/** Tax-cycle fields for a car registered today */
const taxCycleFor = (day: number) => ({ registeredDay: day, lastAnnualTaxDay: day, lastPlateRenewalDay: day });

/** The starter's first annual tax falls due 365 days from today and its first plate renewal 1825 days from today */
const starterTaxCycle = (day: number) => ({
  registeredDay: day,
  lastAnnualTaxDay: day + (365 - DAYS_PER_YEAR),
  lastPlateRenewalDay: day + (1825 - DAYS_PER_PLATE_CYCLE),
});

/** The free, brand-new first car of a company: company paint, HQ plate, tax cycles starting today */
function createStarterVehicle(state: GameState, cityId: string, platePrefix: string, difficulty: StarterDifficulty): OwnedVehicle | null {
  const preset = STARTER_PRESETS[difficulty];
  const pool = NEW_CAR_CATALOG.filter((c) => c.category === preset.randomCategory);
  const catalog = preset.vehicleId ? getCatalogItem(preset.vehicleId) : pool[Math.floor(Math.random() * pool.length)];
  if (!catalog) return null;
  return {
    uid: `veh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    catalogId: catalog.id,
    plateNumber: generatePlateNumber(platePrefix),
    odometerKm: 0,
    condition: 100,
    fuelLevel: 100,
    status: 'idle',
    insuranceType: 'tlo',
    ...(preset.isGift ? { isStarterGift: true } : {}),
    modelYear: catalog.year,
    purchasedAtHour: state.totalHoursElapsed,
    ageYearsAtPurchase: 0,
    paintColor: state.companyColor,
    registeredCityId: cityId,
    ...starterTaxCycle(getCurrentDay(state.totalHoursElapsed)),
  };
}

/** Saves without the marker only qualify while nothing has happened in them yet */
const readStarterPending = (save: Partial<GameState>): boolean =>
  typeof save.starterCarPending === 'boolean' ? save.starterCarPending : !save.hqCityId && !save.fleet?.length && !save.ledger?.length;

function vehicleFromListing(listing: UsedCarListing, now: number, day: number): OwnedVehicle {
  return {
    ...taxCycleFor(day),
    registeredCityId: listing.registeredCityId,
    uid: `veh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    catalogId: listing.catalogId,
    plateNumber: listing.plateNumber,
    odometerKm: listing.odometerKm,
    condition: listing.condition,
    fuelLevel: listing.fuelLevel,
    status: 'idle',
    isUsed: true,
    modelYear: listing.modelYear,
    purchasedAtHour: now,
    ageYearsAtPurchase: listing.ageYears,
    usedPayoutCut: listing.payoutCut,
    // Delivered as it stands; a respray is an optional Garage job
    paintColor: getListingPaintId(listing),
    ...(listing.isRefurbished
      ? {
          isRefurbished: true,
          // The factory overhaul: wear mileage starts again, and one full overhaul is left
          overhaulCount: 1,
          lastOverhaulKm: listing.odometerKm,
          lastAnnualTaxDay: day - (DAYS_PER_YEAR - (listing.pkbDaysRemaining ?? DAYS_PER_YEAR)),
        }
      : {}),
  };
}

/** A saved base rate that is missing or outside the central bank's limits falls back to a safe value */
function sanitizeBaseRate(raw: unknown): number {
  return typeof raw === 'number' && Number.isFinite(raw)
    ? Math.min(CENTRAL_BANK.maxBaseRate, Math.max(CENTRAL_BANK.minBaseRate, raw))
    : CENTRAL_BANK.initialBaseRate;
}

function sanitizeDepositos(raw: unknown): DepositoPosition[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (d): d is DepositoPosition =>
      d && typeof d.id === 'string' && typeof d.bankId === 'string' && Number.isFinite(d.principal) && Number.isFinite(d.maturityDay) && Number.isFinite(d.annualRate)
  );
}

function sanitizeHoldings(raw: unknown): ReksadanaHolding[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (h): h is ReksadanaHolding =>
      h && typeof h.id === 'string' && typeof h.bankId === 'string' && (h.fundType === 'money_market' || h.fundType === 'fixed_income') && Number.isFinite(h.currentValue)
  );
}

/** The Financial Manager fields of a saved game, dropping anything malformed */
/** null means no limit; anything unreadable (including saves from before the setting) gets the default */
const sanitizeInvestLimit = (value: unknown): number | null =>
  value === null ? null : typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.round(value) : FM_DEFAULT_INVEST_LIMIT_IDR;

function sanitizeFinancialStaff(raw: Partial<GameState>) {
  const valid = (c: unknown): c is FinancialManagerCandidate => {
    const x = c as FinancialManagerCandidate | null | undefined;
    return Boolean(x && typeof x.id === 'string' && typeof x.name === 'string' && x.archetype in FINANCIAL_MANAGERS && Number.isFinite(x.umpMultiplier));
  };
  const level = raw.financeOfficeLevel;
  return {
    // A manager hired before the Finance Office existed was already investing: grant the full desk
    financeOfficeLevel: (level === 0 || level === 1 || level === 2 ? level : valid(raw.financialManager) ? 2 : 0) as FinanceOfficeLevel,
    financialManagerAutoInvest: raw.financialManagerAutoInvest !== false,
    financialManagerInvestLimit: sanitizeInvestLimit(raw.financialManagerInvestLimit),
    financialManager: valid(raw.financialManager) && Number.isFinite(raw.financialManager.hiredDay) ? raw.financialManager : null,
    financialManagerCandidates: Array.isArray(raw.financialManagerCandidates) ? raw.financialManagerCandidates.filter(valid) : [],
    financialManagerRefreshDay: Number.isFinite(raw.financialManagerRefreshDay) ? raw.financialManagerRefreshDay : undefined,
    financialManagerRerolls:
      raw.financialManagerRerolls && Number.isFinite(raw.financialManagerRerolls.month) && Number.isFinite(raw.financialManagerRerolls.used)
        ? raw.financialManagerRerolls
        : undefined,
    financialRecoveries: Array.isArray(raw.financialRecoveries)
      ? raw.financialRecoveries.filter((r) => r && Number.isFinite(r.dueDay) && Number.isFinite(r.amount))
      : [],
  };
}

function sanitizeFinanceDaily(raw: unknown): DailyFinance[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((r): r is DailyFinance => r && Number.isFinite(r.day) && Number.isFinite(r.revenue) && Number.isFinite(r.opex));
}

/** Older saves have no cashflow history: it starts from what their ledger still holds */
function readCashflow(save: Partial<GameState>): CashflowBook {
  const raw = save.cashflow;
  if (raw && Number.isFinite(raw.totalIncome) && Number.isFinite(raw.totalExpense) && Array.isArray(raw.days)) {
    return {
      totalIncome: raw.totalIncome,
      totalExpense: raw.totalExpense,
      days: raw.days.filter((d) => d && Number.isFinite(d.day) && d.income && d.expense),
      completeFromDay: Number.isFinite(raw.completeFromDay) ? raw.completeFromDay : 1,
    };
  }
  return createCashflowFromLedger(Array.isArray(save.ledger) ? save.ledger : [], getCurrentDay(save.totalHoursElapsed ?? 0));
}

function sanitizeCrashRecoveries(raw: unknown): CrashRecovery[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((r): r is CrashRecovery => r && typeof r.id === 'string' && Number.isFinite(r.dueDay) && Number.isFinite(r.amount) && r.amount > 0 && typeof r.description === 'string');
}

function sanitizeCashLoans(raw: unknown): CashLoan[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (l): l is CashLoan =>
      l && typeof l.id === 'string' && typeof l.bankId === 'string' && Number.isFinite(l.monthlyInstallment) && Number.isFinite(l.monthsRemaining)
  );
}

/** Why a bank would turn this financing request down, or null if it is within its terms */
function checkBankTerms(state: GameState, bank: BankConfig | undefined, downPaymentPercent: number, tenorMonths: number): string | null {
  if (!bank) return 'Choose a bank.';
  if (!isBankUnlocked(bank, state.reputation)) {
    return `${bank.name} lends only to companies with ${bank.minReputation}% reputation or more (yours is ${Math.round(state.reputation)}%).`;
  }
  if (downPaymentPercent < bank.minDownPaymentPercent) {
    return `${bank.name} needs a down payment of at least ${bank.minDownPaymentPercent}%.`;
  }
  if (tenorMonths > bank.maxTenorMonths) return `${bank.name} lends for at most ${bank.maxTenorMonths} months.`;
  return null;
}

/** Unknown or missing legal entity (saves from before entities existed) = personal */
function sanitizeLegalEntity(raw: unknown): GameState['legalEntity'] {
  return raw === 'cv' || raw === 'pt' ? raw : 'personal';
}

/** Bookings saved before the class revamp asked for 'economy', which is now LCGC */
function migrateRequests(requests: RentalRequest[]): RentalRequest[] {
  return requests.map((r) => ({ ...r, requiredCategory: normalizeBookingClass(r.requiredCategory) }));
}

/** Upgrades from older or hand-edited saves: anything missing or out of range falls back to the default */
function sanitizeUpgrades(raw: unknown): UpgradesState {
  const u = (raw && typeof raw === 'object' ? raw : {}) as Partial<UpgradesState>;
  const level = [0, 1, 2, 3, 4].includes(u.autoDispatchLevel as number) ? (u.autoDispatchLevel as UpgradesState['autoDispatchLevel']) : 0;
  const mode = [0, 1, 2, 3, 4].includes(u.autoDispatchMode as number) ? (u.autoDispatchMode as UpgradesState['autoDispatchMode']) : level;
  return {
    autoDispatchLevel: level,
    autoDispatchMode: (Math.min(mode, level) || level) as UpgradesState['autoDispatchMode'],
    autoDispatchEnabled: level > 0 && u.autoDispatchEnabled === true,
    allowAutoClassUpgrade: u.allowAutoClassUpgrade === true,
    roadsideAssistanceLevel: [0, 1, 2, 3].includes(u.roadsideAssistanceLevel as number)
      ? (u.roadsideAssistanceLevel as UpgradesState['roadsideAssistanceLevel'])
      : 0,
    inHouseMechanicLevel: [0, 1, 2, 3].includes(u.inHouseMechanicLevel as number)
      ? (u.inHouseMechanicLevel as UpgradesState['inHouseMechanicLevel'])
      : 0,
    mechanicNextPayDay: Number.isFinite(u.mechanicNextPayDay) ? (u.mechanicNextPayDay as number) : 0,
    // Saves from before the split had one switch for both
    autoRefuelEnabled:
      typeof u.autoRefuelEnabled === 'boolean' ? u.autoRefuelEnabled : (u as { mechanicAutomation?: boolean }).mechanicAutomation !== false,
    autoRefuelSubsidized: u.autoRefuelSubsidized === true,
    autoRefuelSubsidizedDiesel: u.autoRefuelSubsidizedDiesel === true,
    autoRefuelOnlyAtNormalPrice: u.autoRefuelOnlyAtNormalPrice === true,
    autoRepairEnabled:
      typeof u.autoRepairEnabled === 'boolean' ? u.autoRepairEnabled : (u as { mechanicAutomation?: boolean }).mechanicAutomation !== false,
    classUpgradeMinRateRatio: Number.isFinite(u.classUpgradeMinRateRatio)
      ? Math.min(1, Math.max(0.5, Math.round((u.classUpgradeMinRateRatio as number) * 20) / 20))
      : 0.75,
    autoHalfOverhaulEnabled: u.autoHalfOverhaulEnabled !== false,
    autoHalfOverhaulThresholdPct: Number.isFinite(u.autoHalfOverhaulThresholdPct)
      ? Math.min(AUTO_HALF_OVERHAUL_RANGE.max, Math.max(AUTO_HALF_OVERHAUL_RANGE.min, Math.round(u.autoHalfOverhaulThresholdPct as number)))
      : AUTO_HALF_OVERHAUL_RANGE.fixed,
    mechanicThreshold: Number.isFinite(u.mechanicThreshold)
      ? Math.min(90, Math.max(20, Math.round(u.mechanicThreshold as number)))
      : 50,
    legalCounselLevel: [0, 1, 2, 3].includes(u.legalCounselLevel as number)
      ? (u.legalCounselLevel as UpgradesState['legalCounselLevel'])
      : 0,
    gpsTracker: u.gpsTracker === true,
    lawyerLevel: Number.isFinite(u.lawyerLevel) ? Math.min(5, Math.max(0, Math.round(u.lawyerLevel as number))) : 0,
    activeUtilityDispatches: Array.isArray(u.activeUtilityDispatches)
      ? u.activeUtilityDispatches.filter(
          (d) =>
            d && typeof d.id === 'string' && typeof d.targetVehicleUid === 'string' && Number.isFinite(d.remainingHours)
        )
      : [],
  };
}

/** A property deal: the money, the ledger line and the new garage list together */
const propertyDeal = (state: GameState, garages: OwnedGarage[], amount: number, category: 'rent' | 'property' | 'tax', description: string) => {
  const day = getCurrentDay(state.totalHoursElapsed);
  return {
    garages,
    cash: state.cash - amount,
    ledger: amount === 0 ? state.ledger : [
      {
        id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
        day,
        type: amount > 0 ? 'expense' : 'income',
        category,
        description,
        amount: Math.abs(amount),
      } satisfies LedgerEntry,
      ...state.ledger,
    ].slice(0, 200),
  };
};

/** Cars of a garage that is going away move to open slots elsewhere, otherwise outside */
const rehouse = (fleet: OwnedVehicle[], goneId: string, remaining: OwnedGarage[]): OwnedVehicle[] => {
  let next = fleet;
  for (const car of fleet.filter((v) => v.garageId === goneId)) {
    const slot = findGarageSlot(car, remaining, next.filter((v) => v.uid !== car.uid));
    next = next.map((v) => (v.uid === car.uid ? { ...v, garageId: slot?.id ?? null } : v));
  }
  return next;
};

/** A brand new garage on a free road, under the player's name if they typed one */
const newGarage = (
  archetype: GarageArchetype,
  customName: string | undefined,
  cityId: string,
  garages: OwnedGarage[]
): Pick<OwnedGarage, 'id' | 'archetype' | 'customName' | 'street' | 'renamed' | 'cityId' | 'capacity' | 'addons'> => {
  const typed = customName?.trim().slice(0, 30);
  const street = pickGarageStreet(cityId, archetype, garages);
  return {
    id: `garage-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    archetype,
    customName: typed || getGarageDefaultName(archetype, street),
    street,
    renamed: Boolean(typed),
    cityId,
    capacity: GARAGE_ARCHETYPES[archetype].slots,
    addons: {},
  };
};

/** Why another garage of this kind cannot be taken, or null */
const newGarageError = (state: GameState, archetype: GarageArchetype): string | null => {
  if (!state.hqCityId) return 'Choose a headquarters first.';
  const allowed = GARAGE_ARCHETYPES[archetype].entities;
  if (allowed && !allowed.includes(state.legalEntity)) return 'This property needs a CV or PT.';
  if ((state.garages?.length ?? 0) >= MAX_GARAGES[state.legalEntity]) return 'Your legal entity cannot hold more garages. Upgrade it, or give one up first.';
  return null;
};

/** Reputation from a save: a save from before the split keeps all of it in B2C, so the overall stays exactly the same */
function sanitizeReputation(raw: Record<string, unknown>) {
  const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : fallback);
  const trips = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  const legacy = num(raw.reputation, B2C_START_REPUTATION);
  return {
    reputation: legacy,
    b2cReputation: num(raw.b2cReputation, legacy),
    b2bReputation: num(raw.b2bReputation, B2B_START_REPUTATION),
    b2cTripsCompleted: trips(raw.b2cTripsCompleted),
    b2bTripsCompleted: trips(raw.b2bTripsCompleted),
  };
}

function sanitizeGarages(raw: unknown): OwnedGarage[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  return (raw as OwnedGarage[]).filter((g) => g && typeof g.id === 'string' && g.archetype in GARAGE_ARCHETYPES && typeof g.cityId === 'string')
    .map((g) => ({ ...g, addons: g.addons ?? {}, monthlyRent: Number(g.monthlyRent) || 0, propertyValue: Number(g.propertyValue) || 0, capacity: GARAGE_ARCHETYPES[g.archetype].slots }));
}

function createInitialState(): GameState {
  return {
    cash: INITIAL_CASH_IDR,
    reputation: B2C_START_REPUTATION,
    b2cReputation: B2C_START_REPUTATION,
    b2bReputation: B2B_START_REPUTATION,
    b2cTripsCompleted: 0,
    b2bTripsCompleted: 0,
    totalHoursElapsed: 8, // Start at Day 1, 08:00
    speed: 1,
    autoPauseOnEvents: true,
    eventFrequency: 'normal',
    marketEvents: [],
    // Start with a few cars already on the used lot
    usedListings: Array.from({ length: 5 }, () => createUsedListing(8)),
    refurbListings: createRefurbStock(8),
    refurbRefreshAtHour: 8 + REFURB.refreshDays * 24,
    garages: undefined,
    parkingGraceUntilDay: undefined,
    fleet: [],
    requests: [],
    loans: [],
    ledger: [],
    companyName: '',
    companyColor: DEFAULT_COMPANY_COLOR,
    upgrades: { ...DEFAULT_UPGRADES },
    activityLog: [],
    vipBookings: [],
    legalCases: [],
    hqCityId: null,
    starterCarPending: true,
    appliedServerEvents: [],
    legalEntity: 'personal',
    language: 'en',
    showCarImages: true,
    autoPayTaxes: true,
    centralBankRate: CENTRAL_BANK.initialBaseRate,
    cashLoans: [],
    depositos: [],
    reksadanaHoldings: [],
    financeOfficeLevel: 0,
    financialManagerAutoInvest: true,
    financialManagerInvestLimit: FM_DEFAULT_INVEST_LIMIT_IDR,
    financialManager: null,
    financialManagerCandidates: [],
    financialManagerRefreshDay: undefined,
    financialManagerRerolls: undefined,
    financialRecoveries: [],
    ptUpgradedDay: undefined,
    financeDaily: [],
    cashflow: createCashflowBook(),
    crashRecoveries: [],
    financeCursor: undefined,
    bankruptcyPromptDismissed: false,
    tipsEnabled: true,
    tutorialSeen: false,
    dismissedTips: [],
  };
}

/* ── Superuser money cheats ── */
/** Spending room lent to an action while Free everything is on */
const CHEAT_BUFFER = 1_000_000_000_000_000;

/** Expenses written to the ledger between two snapshots */
const newExpenses = (before: LedgerEntry[], after: LedgerEntry[]): number => {
  const seen = new Set(before.map((e) => e.id));
  return after.reduce((sum, e) => (e.type === 'expense' && !seen.has(e.id) ? sum + e.amount : sum), 0);
};

/** One simulation step that honours the money cheats */
const cheatAwareTick = (state: GameState, hours: number): GameState => {
  const { infiniteMoney, freeEverything } = useCheatStore.getState();
  if (!infiniteMoney && !freeEverything) return advanceSimulationTick(state, hours);
  // Auto-Invest stays out: it would pour a cheated balance into investments
  const next = advanceSimulationTick({ ...state, financialManagerAutoInvest: false }, hours);
  const cash = infiniteMoney ? CHEAT_CASH : Math.max(state.cash, next.cash + newExpenses(state.ledger, next.ledger));
  return { ...next, financialManagerAutoInvest: state.financialManagerAutoInvest, cash };
};

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...createInitialState(),

      setSpeed: (speed) => set({ speed, fastSpeedPresses: 0 }),

      fastSpeedPresses: 0,
      mergeSpeeds: () =>
        set((state) => (state.speed === 4 || state.speed === 12 ? { speed: state.speed === 4 ? 8 : 24, fastSpeedPresses: 0 } : {})),
      pressFastSpeed: () =>
        set((state) => {
          if (state.speed !== 4) return { speed: 4, fastSpeedPresses: 1 };
          // Already on 4x (however it got there), so that selection counts as the first press
          const presses = Math.max(1, state.fastSpeedPresses) + 1;
          return presses >= TURBO_PRESSES ? { speed: 12, fastSpeedPresses: 0 } : { fastSpeedPresses: presses };
        }),

      tick: (hoursStep = 1) => {
        const state = get();
        if (state.speed === 0) return;
        set(cheatAwareTick(state, hoursStep));
      },

      leaseGarage: (archetype, customName) => {
        const state = get();
        const error = newGarageError(state, archetype);
        if (error) return { ok: false, error };
        const rent = getGarageRent(archetype, state.hqCityId);
        const deposit = rent * GARAGE_DEPOSIT_MONTHS;
        if (state.cash < deposit) return { ok: false, error: 'Not enough cash for the security deposit.' };
        const garages = state.garages ?? [];
        const garage: OwnedGarage = {
          ...newGarage(archetype, customName, state.hqCityId!, garages),
          ownership: 'leased',
          monthlyRent: rent,
          propertyValue: 0,
          deposit,
          rentDueDay: getCurrentDay(state.totalHoursElapsed) + 30,
          addons: {},
        };
        set(propertyDeal(state, [...garages, garage], deposit, 'property', `Security deposit: ${garage.customName}`));
        return { ok: true };
      },

      terminateGarageLease: (garageId) => {
        const state = get();
        const garage = state.garages?.find((g) => g.id === garageId);
        if (!garage || garage.ownership !== 'leased') return { ok: false, error: 'No lease to end.' };
        const remaining = state.garages!.filter((g) => g.id !== garageId);
        // An evicted tenant forfeits the deposit to the arrears
        const refund = garage.evicted ? 0 : Math.round((garage.deposit ?? 0) * GARAGE_DEPOSIT_REFUND_SHARE);
        set({ ...propertyDeal(state, remaining, -refund, 'property', `Deposit refund: ${garage.customName}`), fleet: rehouse(state.fleet, garageId, remaining) });
        return { ok: true };
      },

      buyFreeholdGarage: (garageIdOrArchetype, customName) => {
        const state = get();
        if (state.legalEntity !== 'pt') return { ok: false, error: 'Freehold property (SHM/HGB) needs a PT.' };
        const garages = state.garages ?? [];
        const existing = garages.find((g) => g.id === garageIdOrArchetype);
        if (existing?.ownership === 'owned') return { ok: false, error: 'You already own this property.' };
        if (existing?.evicted) return { ok: false, error: 'Pay the rent arrears first.' };
        const archetype = existing?.archetype ?? (garageIdOrArchetype as GarageArchetype);
        if (!(archetype in GARAGE_ARCHETYPES)) return { ok: false, error: 'Unknown property.' };
        const error = existing ? null : newGarageError(state, archetype);
        if (error) return { ok: false, error };
        const cityId = existing?.cityId ?? state.hqCityId!;
        const { price, propertyValue } = getFreeholdQuote(archetype, cityId);
        // Buying the place you rent hands the whole deposit back
        const cost = price - (existing?.deposit ?? 0);
        if (state.cash < cost) return { ok: false, error: 'Not enough cash to buy this property.' };
        const garage: OwnedGarage = {
          ...(existing ?? newGarage(archetype, customName, cityId, garages)),
          ownership: 'owned',
          monthlyRent: 0,
          propertyValue,
          deposit: 0,
          rentDueDay: undefined,
          missedRentDays: 0,
          pbbDueDay: getCurrentDay(state.totalHoursElapsed) + DAYS_PER_YEAR,
          pbbOverdue: false,
        };
        const next = existing ? garages.map((g) => (g.id === garage.id ? garage : g)) : [...garages, garage];
        set(propertyDeal(state, next, cost, 'property', `Freehold purchase (incl. 5% BPHTB): ${garage.customName}`));
        return { ok: true };
      },

      sellGarage: (garageId) => {
        const state = get();
        const garage = state.garages?.find((g) => g.id === garageId);
        if (!garage || garage.ownership !== 'owned') return { ok: false, error: 'No property to sell.' };
        const remaining = state.garages!.filter((g) => g.id !== garageId);
        const proceeds = Math.round(garage.propertyValue * GARAGE_SELL_SHARE) - (garage.pbbOverdue ? getGaragePbb(garage) : 0);
        set({ ...propertyDeal(state, remaining, -proceeds, 'property', `Property sold: ${garage.customName}`), fleet: rehouse(state.fleet, garageId, remaining) });
        return { ok: true };
      },

      payGaragePbb: (garageId) => {
        const state = get();
        const garage = state.garages?.find((g) => g.id === garageId);
        if (!garage?.pbbOverdue) return { ok: false, error: 'No property tax is due.' };
        const tax = getGaragePbb(garage);
        if (state.cash < tax) return { ok: false, error: 'Not enough cash.' };
        const next = state.garages!.map((g) => (g.id === garageId ? { ...g, pbbOverdue: false, pbbDueDay: (g.pbbDueDay ?? 0) + DAYS_PER_YEAR } : g));
        set(propertyDeal(state, next, tax, 'tax', `PBB-P2 property tax: ${garage.customName}`));
        return { ok: true };
      },

      installGarageAddon: (garageId, addon) => {
        const state = get();
        const garage = state.garages?.find((g) => g.id === garageId);
        if (!garage || garage.ownership !== 'owned') return { ok: false, error: 'Add-ons need a freehold property.' };
        if (garage.addons[addon]) return { ok: false, error: 'Already installed.' };
        if (garage.pbbOverdue) return { ok: false, error: 'Pay the property tax first.' };
        const { price, label } = GARAGE_ADDONS[addon];
        if (state.cash < price) return { ok: false, error: 'Not enough cash.' };
        const next = state.garages!.map((g) => (g.id === garageId ? { ...g, addons: { ...g.addons, [addon]: true } } : g));
        set(propertyDeal(state, next, price, 'property', `${label}: ${garage.customName}`));
        return { ok: true };
      },

      renewVehicleKir: (vehicleUid) => {
        const state = get();
        const vehicle = state.fleet.find((v) => v.uid === vehicleUid);
        const spec = getCatalogItem(vehicle?.catalogId ?? '');
        if (!vehicle || !spec || !getCommercialSpec(spec) || vehicle.kirDueDay === undefined) return { ok: false, error: 'This vehicle does not need a KIR.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        const overdue = day > vehicle.kirDueDay;
        if (!overdue && vehicle.kirDueDay - day > KIR_RENEW_WINDOW_DAYS) return { ok: false, error: `The KIR can be renewed in the last ${KIR_RENEW_WINDOW_DAYS} days before it expires.` };
        const fee = getKirFee(spec);
        if (state.cash < fee) return { ok: false, error: 'Not enough cash for the KIR test.' };
        const due = (overdue ? day : vehicle.kirDueDay) + KIR_INTERVAL_DAYS;
        set({
          cash: state.cash - fee,
          // Renewing before it lapses earns B2B goodwill
          ...(overdue ? {} : applyReputation(state, 'b2b', KIR_COMPLIANCE_REPUTATION)),
          fleet: state.fleet.map((v) => (v.uid === vehicleUid ? { ...v, kirDueDay: due, kirStatus: getKirStatus(due, day) } : v)),
          ledger: [
            { id: `led-kir-${day}-${vehicleUid}`, day, type: 'expense', category: 'tax', description: `Uji KIR: ${spec.brand} ${spec.model} (${vehicle.plateNumber})`, amount: fee } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      assignVehicleToGarage: (vehicleUid, garageId) => {
        const state = get();
        if (garageId !== null) {
          const garage = state.garages?.find((g) => g.id === garageId);
          if (!garage) return { ok: false, error: 'Unknown garage.' };
          if (garage.evicted) return { ok: false, error: 'You are evicted from this garage until the arrears are paid.' };
          if (!garageAccepts(getCatalogItem(state.fleet.find((v) => v.uid === vehicleUid)?.catalogId ?? ''), garage.archetype)) {
            return { ok: false, error: 'Zoning: this truck is not allowed in that kind of garage.' };
          }
          if (countGarageCars(state.fleet.filter((v) => v.uid !== vehicleUid), garageId) >= garage.capacity) return { ok: false, error: 'That garage is full.' };
        }
        set({ fleet: state.fleet.map((v) => (v.uid === vehicleUid ? { ...v, garageId } : v)) });
        return { ok: true };
      },

      setVehicleOverflowMode: (vehicleUid, mode) => set((state) => ({ fleet: state.fleet.map((v) => (v.uid === vehicleUid ? { ...v, overflowMode: mode } : v)) })),

      setAllOverflowMode: (mode) => set((state) => ({ fleet: state.fleet.map((v) => (v.parking?.overflow ? { ...v, overflowMode: mode } : v)) })),

      autoAssignAllUnassigned: () => {
        const state = get();
        let fleet = state.fleet;
        let moved = 0;
        for (const car of state.fleet.filter((v) => v.parking?.overflow)) {
          const slot = findGarageSlot(car, state.garages ?? [], fleet.filter((v) => v.uid !== car.uid));
          if (!slot) continue;
          fleet = fleet.map((v) => (v.uid === car.uid ? { ...v, garageId: slot.id } : v));
          moved++;
        }
        if (moved) set({ fleet });
        return moved;
      },

      buyVehicleCash: (catalogId) => {
        const state = get();
        const catalog = getCatalogItem(catalogId);
        if (!catalog) return { ok: false, error: 'Vehicle model not found.' };
        if (catalog.usedOnly) return { ok: false, error: 'This model is no longer sold new. Look for it in the used market.' };
        const capError = fleetCapError(state, catalog);
        if (capError) return { ok: false, error: capError };
        if (state.cash < catalog.buyPrice) {
          return { ok: false, error: 'Insufficient cash for full purchase.' };
        }

        const currentDay = getCurrentDay(state.totalHoursElapsed);
        const plateNumber = generatePlateNumber(getCityOrNeutral(state.hqCityId).platePrefix);
        const newVehicle: OwnedVehicle = {
          uid: `veh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          catalogId: catalog.id,
          plateNumber,
          odometerKm: 0,
          condition: 100,
          fuelLevel: 100,
          status: 'idle',
          modelYear: catalog.year,
          purchasedAtHour: state.totalHoursElapsed,
          ageYearsAtPurchase: 0,
          paintColor: state.companyColor,
          registeredCityId: state.hqCityId ?? undefined,
          ...taxCycleFor(getCurrentDay(state.totalHoursElapsed)),
        };

        set({
          cash: state.cash - catalog.buyPrice,
          fleet: [...state.fleet, newVehicle],
          ledger: [
            {
              id: `led-${currentDay}-${Math.random().toString(36).slice(2, 8)}`,
              day: currentDay,
              type: 'expense',
              category: 'purchase',
              description: `Cash purchase: ${catalog.brand} ${catalog.model} (${plateNumber})`,
              amount: catalog.buyPrice,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });

        return { ok: true };
      },

      buyVehicleInstallment: (catalogId, bankId, downPaymentPercent, tenorMonths) => {
        const state = get();
        const catalog = getCatalogItem(catalogId);
        if (!catalog) return { ok: false, error: 'Vehicle model not found.' };
        if (catalog.usedOnly) return { ok: false, error: 'This model is no longer sold new. Look for it in the used market.' };
        const capError = fleetCapError(state, catalog);
        if (capError) return { ok: false, error: capError };
        if (isScandalActive(state.scandalUntilDay, getCurrentDay(state.totalHoursElapsed))) {
          return { ok: false, error: 'Credit frozen during the Public Scandal: banks will not approve new financing.' };
        }

        const bank = getBank(bankId);
        const bankError = checkBankTerms(state, bank, downPaymentPercent, tenorMonths);
        if (bankError || !bank) return { ok: false, error: bankError ?? 'Choose a bank.' };
        const rate = getBankRate(bank, state.centralBankRate, false, getBackToBackDiscount(state.legalEntity, state.depositos, bank.id));

        const clampedDp = Math.min(80, Math.max(bank.minDownPaymentPercent, downPaymentPercent));
        const { downPayment, principal, monthlyInstallment } =
          calculateMonthlyInstallment(catalog.buyPrice, clampedDp, tenorMonths, rate);

        if (state.cash < downPayment) {
          return { ok: false, error: 'Insufficient cash for down payment.' };
        }

        const currentDay = getCurrentDay(state.totalHoursElapsed);
        const plateNumber = generatePlateNumber(getCityOrNeutral(state.hqCityId).platePrefix);
        const vehicleUid = `veh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const loanId = `loan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

        const newVehicle: OwnedVehicle = {
          uid: vehicleUid,
          catalogId: catalog.id,
          plateNumber,
          odometerKm: 0,
          condition: 100,
          fuelLevel: 100,
          status: 'idle',
          loanId,
          modelYear: catalog.year,
          purchasedAtHour: state.totalHoursElapsed,
          ageYearsAtPurchase: 0,
          paintColor: state.companyColor,
          registeredCityId: state.hqCityId ?? undefined,
          ...taxCycleFor(getCurrentDay(state.totalHoursElapsed)),
        };

        const newLoan: VehicleLoan = {
          id: loanId,
          vehicleUid,
          principal,
          downPayment,
          annualInterestRate: rate,
          tenorMonths,
          monthsRemaining: tenorMonths,
          monthlyInstallment,
          nextDueDay: currentDay + DAYS_PER_MONTH,
          bankId: bank.id,
          remainingPrincipal: principal,
        };

        set({
          cash: state.cash - downPayment,
          fleet: [...state.fleet, newVehicle],
          loans: [...state.loans, newLoan],
          ledger: [
            {
              id: `led-${currentDay}-${Math.random().toString(36).slice(2, 8)}`,
              day: currentDay,
              type: 'expense',
              category: 'down_payment',
              description: `DP (${clampedDp}%) · ${bank.name}: ${catalog.brand} ${catalog.model} (${plateNumber})`,
              amount: downPayment,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });

        return { ok: true };
      },

      spawnTutorialRequest: () => {
        const state = get();
        const first = state.fleet[0];
        const spec = first ? getCatalogItem(first.catalogId) : undefined;
        if (!spec) return;
        const hubs = getRouteHubs(state.hqCityId);
        const request = createCustomRentalRequest({
          customerName: 'Budi Santoso',
          category: getBookingClass(spec),
          minSeats: Math.min(spec.seats, 4),
          durationDays: 1,
          payout: Math.round((spec.baseDailyRate * 1.05) / 5000) * 5000,
          originName: hubs[1]?.name ?? hubs[0].name,
          destinationName: hubs[0].name,
          expiresInHours: 72,
        });
        set({ requests: [request, ...state.requests] });
      },
      setLanguage: (language) => set({ language }),
      toggleShowCarImages: () => set((state) => ({ showCarImages: !state.showCarImages })),

      selectInitialHq: (cityId, difficulty = DEFAULT_STARTER) => {
        const state = get();
        const city = getCity(cityId);
        if (!city) return { ok: false, error: 'Unknown city.' };
        if (state.hqCityId !== null) return { ok: false, error: 'Your HQ is already set. Use relocation to move it.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        const starter = state.starterCarPending && state.fleet.length === 0 ? createStarterVehicle(state, city.id, city.platePrefix, difficulty) : null;
        set({
          hqCityId: city.id,
          starterCarPending: false,
          // The chosen background sets the opening cash, only for a company that is just being founded
          ...(starter ? { cash: STARTER_PRESETS[difficulty].cash } : {}),
          // Cars you already own keep their place in the garage; their plates just take the city's code (free)
          fleet: [
            ...state.fleet.map((v) => ({
              ...v,
              plateNumber: retagPlate(v.plateNumber, city.platePrefix),
              registeredCityId: city.id,
              ...taxCycleFor(day),
            })),
            ...(starter ? [starter] : []),
          ],
        });
        return { ok: true };
      },

      relocateHq: (newCityId, immediateMutasi) => {
        const state = get();
        const city = getCity(newCityId);
        if (!city) return { ok: false, error: 'Unknown city.' };
        if (city.id === state.hqCityId) return { ok: false, error: 'HQ is already in this city.' };
        const cost = calculateRelocationCost(state.fleet.length, immediateMutasi);
        if (state.cash < cost) {
          return {
            ok: false,
            error: immediateMutasi
              ? 'Not enough cash for the relocation and re-registration.'
              : 'Not enough cash for the relocation.',
          };
        }
        const day = getCurrentDay(state.totalHoursElapsed);
        const n = state.fleet.length;
        set({
          cash: state.cash - cost,
          hqCityId: city.id,
          // No branches yet, so the garages move too; a lease is repriced to the new city's UMP
          garages: state.garages?.reduce<OwnedGarage[]>(
            (moved, g) => [...moved, placeGarage({ ...g, monthlyRent: g.monthlyRent > 0 ? getGarageRent(g.archetype, city.id) : 0 }, city.id, moved)],
            []
          ),
          // Keeping the old plates leaves each car's registered city and plate exactly as they were
          fleet: immediateMutasi
            ? state.fleet.map((v) => ({
                ...v,
                plateNumber: retagPlate(v.plateNumber, city.platePrefix),
                registeredCityId: city.id,
              }))
            : state.fleet.map((v) => ({ ...v, registeredCityId: v.registeredCityId ?? state.hqCityId ?? undefined })),
          // Requests and offers were for the old city's customers
          requests: [],
          vipBookings: state.vipBookings.filter((b) => b.status === 'accepted'),
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'expense',
              category: 'relocation',
              description: immediateMutasi
                ? `HQ relocation to ${city.name}: ${n} car${n === 1 ? '' : 's'} re-plated now (${city.platePrefix})`
                : `HQ relocation to ${city.name}: old plates kept until their 5-year renewal`,
              amount: cost,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      upgradeLegalEntity: () => {
        const state = get();
        const current = LEGAL_ENTITIES[state.legalEntity];
        const nextId = current.nextTier;
        if (!nextId) return { ok: false, error: 'You are already a PT.' };
        const next = LEGAL_ENTITIES[nextId];
        if (state.cash < next.upgradeCost) return { ok: false, error: 'Not enough cash to register this entity.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        set({
          cash: state.cash - next.upgradeCost,
          legalEntity: nextId,
          ptUpgradedDay: nextId === 'pt' ? day : state.ptUpgradedDay,
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'expense',
              category: 'upgrade',
              description: `Legal entity: ${current.label} → ${next.label}`,
              amount: next.upgradeCost,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      mutasiSingleVehicle: (vehicleUid) => {
        const state = get();
        const vehicle = state.fleet.find((v) => v.uid === vehicleUid);
        const city = getCity(state.hqCityId);
        if (!vehicle || !city) return { ok: false, error: 'Vehicle or HQ not found.' };
        if (vehicle.status !== 'idle') return { ok: false, error: 'Only an idle car can be re-plated.' };
        if (!vehicle.registeredCityId || vehicle.registeredCityId === city.id) {
          return { ok: false, error: 'This car already has your HQ plate.' };
        }
        const day = getCurrentDay(state.totalHoursElapsed);
        const amnesty = getActivePemutihan(day) !== null;
        const mutasiFee = amnesty ? 0 : MUTASI_FEE_IDR;
        if (state.cash < mutasiFee) return { ok: false, error: 'Not enough cash for the mutasi fee.' };
        const spec = getCatalogItem(vehicle.catalogId);
        const newPlate = retagPlate(vehicle.plateNumber, city.platePrefix);
        set({
          cash: state.cash - mutasiFee,
          fleet: state.fleet.map((v) =>
            v.uid !== vehicleUid
              ? v
              : {
                  ...v,
                  plateNumber: newPlate,
                  registeredCityId: city.id,
                  ...(amnesty ? { status: 'maintenance' as const, maintenanceRemainingHours: SAMSAT_HOLD_HOURS, maintenanceInHouse: undefined, samsatHold: true } : {}),
                }
          ),
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'expense',
              category: 'tax',
              description: `Plate mutasi to ${city.name}: ${spec ? `${spec.brand} ${spec.model}` : ''} (${vehicle.plateNumber} → ${newPlate})${amnesty ? ' (Tax amnesty: fee waived)' : ''}`,
              amount: mutasiFee,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      setTipsEnabled: (enabled) => set({ tipsEnabled: enabled }),
      markTutorialSeen: () => set({ tutorialSeen: true }),
      dismissTip: (tipId) =>
        set((state) =>
          state.dismissedTips.includes(tipId) ? state : { dismissedTips: [...state.dismissedTips, tipId] }
        ),
      buyFinanceOfficeUpgrade: () => {
        const state = get();
        if (state.legalEntity === 'personal') return { ok: false, error: 'The Finance Office needs a CV or PT.' };
        const current = state.financeOfficeLevel ?? 0;
        if (current >= 2) return { ok: false, error: 'Your Finance Office is already at the top level.' };
        const next = (current + 1) as 1 | 2;
        const { name, price } = FINANCE_OFFICE_TIERS[next];
        if (state.cash < price) return { ok: false, error: 'Not enough cash for this upgrade.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        set({
          cash: state.cash - price,
          financeOfficeLevel: next,
          ledger: [
            { id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`, day, type: 'expense', category: 'upgrade', description: `Upgrade: Finance Office level ${next} (${name})`, amount: price } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        get().refreshFinancialManagerCandidates();
        return { ok: true };
      },

      setFinancialManagerAutoInvest: (enabled) => set({ financialManagerAutoInvest: enabled }),
      setFinancialManagerInvestLimit: (limit) => set({ financialManagerInvestLimit: sanitizeInvestLimit(limit) }),

      refreshFinancialManagerCandidates: () => {
        const state = get();
        const day = getCurrentDay(state.totalHoursElapsed);
        if (state.legalEntity === 'personal' || (state.financeOfficeLevel ?? 0) < 1) return;
        if (!isFmBoardStale(state.financialManagerRefreshDay, day)) return;
        set({ financialManagerCandidates: createFinancialManagerCandidates(), financialManagerRefreshDay: day });
      },

      rerollFinancialManagerCandidates: () => {
        const state = get();
        if (state.legalEntity === 'personal') return { ok: false, error: 'Financial Managers need a CV or PT.' };
        if ((state.financeOfficeLevel ?? 0) < 1) return { ok: false, error: 'Set up the Finance & Tax Desk first.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        const { month, used, left, cost } = getFmRerollStatus(state.financialManagerRerolls, day);
        if (left <= 0) return { ok: false, error: `All ${FM_REROLLS_PER_MONTH} rerolls for this month are used.` };
        if (state.cash < cost) return { ok: false, error: 'Not enough cash to reroll.' };
        set({
          cash: state.cash - cost,
          financialManagerRerolls: { month, used: used + 1 },
          financialManagerCandidates: createFinancialManagerCandidates(),
          financialManagerRefreshDay: day,
          ledger: [
            { id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`, day, type: 'expense', category: 'payroll', description: 'Recruitment reroll', amount: cost } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      hireFinancialManager: (candidateId) => {
        const state = get();
        if (state.legalEntity === 'personal') return { ok: false, error: 'Financial Managers need a CV or PT.' };
        if ((state.financeOfficeLevel ?? 0) < 1) return { ok: false, error: 'Set up the Finance & Tax Desk first.' };
        const candidate = (state.financialManagerCandidates ?? []).find((c) => c.id === candidateId);
        if (!candidate) return { ok: false, error: 'This candidate is no longer available.' };
        const salary = getFinancialManagerSalary(candidate, state.hqCityId);
        if (state.cash < salary) return { ok: false, error: 'Not enough cash for the first month of salary.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        set({
          cash: state.cash - salary,
          financialManager: { ...candidate, hiredDay: day },
          financialManagerCandidates: (state.financialManagerCandidates ?? []).filter((c) => c.id !== candidateId),
          ledger: [
            { id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`, day, type: 'expense', category: 'payroll', description: `Financial Manager salary: ${candidate.name}`, amount: salary } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      fireFinancialManager: () => {
        if (!get().financialManager) return { ok: false, error: 'No Financial Manager is hired.' };
        set({ financialManager: null });
        return { ok: true };
      },

      resetTips: () => set({ tipsEnabled: true, tutorialSeen: false, dismissedTips: [] }),

      updateCompany: (name, colorId) => {
        const state = get();
        const cleanName = name.trim().replace(/\s+/g, ' ');
        if (cleanName.length < 2 || cleanName.length > 28) {
          return { ok: false, error: 'Company name must be 2–28 characters.' };
        }
        if (getPaintColor(colorId).id !== colorId) return { ok: false, error: 'Unknown colour.' };

        set({
          companyName: cleanName,
          companyColor: colorId,
          // Cars keep the paint they have: pin it, so units without a recorded colour don't follow the new one
          fleet: state.fleet.map((v) => ({ ...v, paintColor: getVehiclePaintId(v, state.companyColor) })),
        });
        return { ok: true };
      },

      resprayVehicle: (vehicleUid) => {
        const state = get();
        const vehicle = state.fleet.find((v) => v.uid === vehicleUid);
        if (!vehicle) return { ok: false, error: 'Vehicle not found.' };
        if (vehicle.status !== 'idle') return { ok: false, error: 'Only an idle car can be resprayed.' };
        if (!isOffColor(vehicle, state.companyColor)) return { ok: false, error: 'This car already wears your company colour.' };
        const catalog = getCatalogItem(vehicle.catalogId);
        if (!catalog) return { ok: false, error: 'Catalog entry missing.' };
        const cost = calculateRepaintCost(catalog);
        if (state.cash < cost) return { ok: false, error: 'Not enough cash for the respray.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        set({
          cash: state.cash - cost,
          fleet: state.fleet.map((v) =>
            v.uid === vehicleUid
              ? {
                  ...v,
                  paintColor: state.companyColor,
                  status: 'maintenance',
                  maintenanceRemainingHours: RESPRAY_HOURS,
                  maintenanceInHouse: undefined,
                  resprayHold: true,
                }
              : v
          ),
          ledger: [
            resprayLedgerEntry(cost, state.companyColor, catalog, vehicle.plateNumber, day),
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      buyUsedCash: (listingId, respray = false) => {
        const state = get();
        const found = findListing([...state.usedListings, ...(state.refurbListings ?? [])], listingId);
        if (!found) return { ok: false, error: 'This car has already been sold.' };
        const { listing, catalog } = found;
        const capError = fleetCapError(state, catalog);
        if (capError) return { ok: false, error: capError };
        const currentDay = getCurrentDay(state.totalHoursElapsed);
        const paint = resprayOnDelivery(respray, listing, catalog, state.companyColor, currentDay);
        if (state.cash < listing.price + paint.cost) {
          return { ok: false, error: paint.cost > 0 ? 'Insufficient cash for this used car plus the respray.' : 'Insufficient cash for this used car.' };
        }
        const vehicle = { ...vehicleFromListing(listing, state.totalHoursElapsed, currentDay), ...paint.patch };

        set({
          cash: state.cash - listing.price - paint.cost,
          fleet: [...state.fleet, vehicle],
          usedListings: state.usedListings.filter((l) => l.id !== listingId),
          refurbListings: (state.refurbListings ?? []).filter((l) => l.id !== listingId),
          ledger: [
            {
              id: `led-${currentDay}-${Math.random().toString(36).slice(2, 8)}`,
              day: currentDay,
              type: 'expense',
              category: 'purchase',
              description: `${listing.isRefurbished ? 'Refurbished' : 'Used'} purchase: ${catalog.brand} ${catalog.model} ${listing.modelYear} (${listing.plateNumber}) from ${listing.sellerName}`,
              amount: listing.price,
            } satisfies LedgerEntry,
            ...paint.ledger,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      buyUsedInstallment: (listingId, bankId, downPaymentPercent, tenorMonths, respray = false) => {
        const state = get();
        const found = findListing([...state.usedListings, ...(state.refurbListings ?? [])], listingId);
        if (!found) return { ok: false, error: 'This car has already been sold.' };
        const { listing, catalog } = found;
        const capError = fleetCapError(state, catalog);
        if (capError) return { ok: false, error: capError };
        if (isScandalActive(state.scandalUntilDay, getCurrentDay(state.totalHoursElapsed))) {
          return { ok: false, error: 'Credit frozen during the Public Scandal: banks will not approve new financing.' };
        }

        const bank = getBank(bankId);
        const bankError = checkBankTerms(state, bank, downPaymentPercent, tenorMonths);
        if (bankError || !bank) return { ok: false, error: bankError ?? 'Choose a bank.' };
        if (listing.isRefurbished && tenorMonths > REFURB.maxTenorMonths) {
          return { ok: false, error: `Refurbished cars can be financed for at most ${REFURB.maxTenorMonths} months.` };
        }
        const rate = getBankRate(bank, state.centralBankRate, listing.isRefurbished ? 'refurbished' : true, getBackToBackDiscount(state.legalEntity, state.depositos, bank.id));

        const clampedDp = Math.min(80, Math.max(bank.minDownPaymentPercent, downPaymentPercent));
        const { downPayment, principal, monthlyInstallment } = calculateMonthlyInstallment(
          listing.price,
          clampedDp,
          tenorMonths,
          rate
        );
        const currentDay = getCurrentDay(state.totalHoursElapsed);
        const paint = resprayOnDelivery(respray, listing, catalog, state.companyColor, currentDay);
        if (state.cash < downPayment + paint.cost) {
          return { ok: false, error: paint.cost > 0 ? 'Insufficient cash for the down payment plus the respray.' : 'Insufficient cash for down payment.' };
        }

        const loanId = `loan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const vehicle = {
          ...vehicleFromListing(listing, state.totalHoursElapsed, currentDay),
          ...paint.patch,
          loanId,
        };
        const loan: VehicleLoan = {
          id: loanId,
          vehicleUid: vehicle.uid,
          principal,
          downPayment,
          annualInterestRate: rate,
          tenorMonths,
          monthsRemaining: tenorMonths,
          monthlyInstallment,
          nextDueDay: currentDay + DAYS_PER_MONTH,
          bankId: bank.id,
          remainingPrincipal: principal,
        };

        set({
          cash: state.cash - downPayment - paint.cost,
          fleet: [...state.fleet, vehicle],
          loans: [...state.loans, loan],
          usedListings: state.usedListings.filter((l) => l.id !== listingId),
          refurbListings: (state.refurbListings ?? []).filter((l) => l.id !== listingId),
          ledger: [
            {
              id: `led-${currentDay}-${Math.random().toString(36).slice(2, 8)}`,
              day: currentDay,
              type: 'expense',
              category: 'down_payment',
              description: `DP (${clampedDp}%) ${listing.isRefurbished ? 'refurbished' : 'used'} · ${bank.name}: ${catalog.brand} ${catalog.model} ${listing.modelYear} (${listing.plateNumber})`,
              amount: downPayment,
            } satisfies LedgerEntry,
            ...paint.ledger,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      assignRental: (requestId, vehicleUid) => {
        const state = get();
        const request = state.requests.find((r) => r.id === requestId);
        if (!request) return { ok: false, error: 'Booking request expired.' };

        const vehicle = state.fleet.find((v) => v.uid === vehicleUid);
        if (!vehicle) return { ok: false, error: 'Vehicle not found.' };
        if (vehicle.status !== 'idle') {
          return { ok: false, error: 'Vehicle is not currently idle.' };
        }
        if (vehicle.condition < 25) {
          return { ok: false, error: 'Vehicle condition too low (below 25%). Service first.' };
        }
        if (vehicle.fuelLevel < 20) {
          return { ok: false, error: 'Fuel level too low (below 20%). Refuel first.' };
        }

        const catalog = getCatalogItem(vehicle.catalogId);
        if (!catalog) return { ok: false, error: 'Catalog entry missing.' };
        // A higher class may take the booking at the original rate (a free class upgrade)
        if (request.isSpecialCharter && isOffColor(vehicle, state.companyColor)) {
          return { ok: false, error: 'Special Charters only accept cars in your fleet colour. Respray it first.' };
        }
        if (!canFulfillRequest(vehicle, request, getLivery(state))) {
          if (vehicle.kirStatus === 'overdue') return { ok: false, error: 'Its Uji KIR has expired. Renew the KIR before sending it out.' };
          if (request.commercial) return { ok: false, error: 'This freight booking needs a suitable truck with enough payload (and a cold box for cold-chain).' };
          if (request.powertrainRule && !meetsPowertrainRule(catalog, request.powertrainRule)) {
            return { ok: false, error: request.powertrainRule === 'ev' ? 'This client only accepts a fully electric car.' : 'This client only accepts a hybrid or electric car.' };
          }
          if (request.requiresIceOnly) {
            if (getPowertrainType(catalog) !== 'ice') return { ok: false, error: 'Petrolhead Charters only accept pure petrol or diesel cars.' };
            if (getTier(catalog) === 'special' && !catalog.isPerformanceCoupe) return { ok: false, error: 'From the Special class, Petrolhead Charters only accept performance coupes.' };
            if (request.requiresManual && catalog.transmission !== 'MT') return { ok: false, error: 'This Petrolhead Charter needs a manual gearbox.' };
          }
          if (request.isSpecialCharter) {
            if (request.requiresNewUnit && vehicle.isUsed) return { ok: false, error: 'Special Charter clients only accept units bought new.' };
            if (catalog.buyPrice < (request.minListPrice ?? 0)) {
              return { ok: false, error: `Special Charter needs a list price of at least Rp ${(request.minListPrice ?? 0).toLocaleString('id-ID')}.` };
            }
            if (vehicle.condition < CHARTER_MIN_CONDITION) return { ok: false, error: `Special Charter needs ${CHARTER_MIN_CONDITION}%+ condition. Service first.` };
            if (vehicle.fuelLevel < CHARTER_MIN_FUEL) return { ok: false, error: `Special Charter needs ${CHARTER_MIN_FUEL}%+ fuel. Refuel first.` };
          }
          if (request.isCharityMission) {
            return {
              ok: false,
              error:
                request.charityTier === 'remote'
                  ? 'Remote relief missions need a 4x4 with at least 5 seats.'
                  : 'Relief missions need a 7-seat MPV, SUV or 4x4.',
            };
          }
          if (request.requires4x4 && !is4x4(catalog)) {
            return { ok: false, error: 'This booking is on rugged roads and needs a 4x4.' };
          }
          if (catalog.seats < request.minSeats) {
            return { ok: false, error: `Requires at least ${request.minSeats} seats.` };
          }
          if (request.preferredTransmission && catalog.transmission !== request.preferredTransmission) {
            return { ok: false, error: `Customer wants ${request.preferredTransmission === 'AT' ? 'an automatic' : 'a manual'}.` };
          }
          return { ok: false, error: `Needs ${CLASS_LABEL[request.requiredCategory]} class or higher.` };
        }

        // A relief mission pays nothing and costs fuel and logistics up front
        if (request.isCharityMission) {
          const cost = getCharityMobilizationCost(catalog, request.charityTier ?? 'regional');
          if (state.cash < cost) {
            return { ok: false, error: 'Not enough cash for the mission’s fuel and logistics.' };
          }
          const day = getCurrentDay(state.totalHoursElapsed);
          set({
            cash: state.cash - cost,
            fleet: assignVehicleToRequest(state.fleet, request, vehicleUid, state.totalHoursElapsed, getLivery(state)),
            requests: state.requests.filter((r) => r.id !== requestId),
            ledger: [
              {
                id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
                day,
                type: 'expense',
                category: 'fuel',
                description: `Relief mission mobilization (fuel & logistics): ${catalog.brand} ${catalog.model} (${vehicle.plateNumber})`,
                amount: cost,
              } satisfies LedgerEntry,
              ...state.ledger,
            ].slice(0, 200),
          });
          return { ok: true };
        }

        set({
          fleet: assignVehicleToRequest(state.fleet, request, vehicleUid, state.totalHoursElapsed, getLivery(state)),
          requests: state.requests.filter((r) => r.id !== requestId),
        });

        return { ok: true };
      },

      buyAutoDispatchUpgrade: () => {
        const state = get();
        const current = state.upgrades.autoDispatchLevel;
        if (current >= 4) return { ok: false, error: 'Auto-dispatch is already at the highest level.' };
        const next = (current + 1) as 1 | 2 | 3 | 4;
        const price = AUTO_DISPATCH_PRICES[next];
        if (state.cash < price) return { ok: false, error: 'Not enough cash for this upgrade.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        const upgrades: UpgradesState = {
          ...state.upgrades,
          autoDispatchLevel: next,
          autoDispatchMode: next,
          autoDispatchEnabled: true,
        };
        set({
          cash: state.cash - price,
          upgrades,
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'expense',
              category: 'upgrade',
              description: `Upgrade: Auto-Dispatch level ${next}`,
              amount: price,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      buyRoadsideUpgrade: () => {
        const state = get();
        const current = state.upgrades.roadsideAssistanceLevel ?? 0;
        if (current >= 3) return { ok: false, error: 'Roadside assistance is already at the highest level.' };
        const next = (current + 1) as 1 | 2 | 3;
        const price = ROADSIDE_TIERS[next].price;
        if (state.cash < price) return { ok: false, error: 'Not enough cash for this upgrade.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        set({
          cash: state.cash - price,
          upgrades: { ...state.upgrades, roadsideAssistanceLevel: next },
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'expense',
              category: 'upgrade',
              description: `Upgrade: In-house roadside assistance level ${next}`,
              amount: price,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      openDeposito: (bankId, amount, tenorDays) => {
        const state = get();
        const bank = getBank(bankId);
        if (!bank) return { ok: false, error: 'Unknown bank.' };
        if (!isBankUnlocked(bank, state.reputation)) {
          return { ok: false, error: `${bank.name} needs ${bank.minReputation}% reputation (yours is ${Math.round(state.reputation)}%).` };
        }
        const tier = INVESTMENT_TIERS[state.legalEntity];
        if (!tier.allowedTenorsDays.includes(tenorDays)) return { ok: false, error: 'This tenor is not available for your company type.' };
        const principal = Math.round(amount);
        if (!Number.isFinite(principal) || principal < MIN_INVESTMENT_IDR) return { ok: false, error: 'The minimum is Rp 1.000.000.' };
        if (state.cash < principal) return { ok: false, error: 'Not enough cash for this Deposito.' };
        if (getInvestedTotal(state.depositos, state.reksadanaHoldings) + principal > tier.maxTotalInvestedIdr) {
          return { ok: false, error: 'This goes over your investment limit.' };
        }
        const day = getCurrentDay(state.totalHoursElapsed);
        const position: DepositoPosition = {
          id: `depo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          bankId: bank.id,
          principal,
          annualRate: getDepositoRate(state.legalEntity, state.centralBankRate) + getFmDepositoBonus(state.financialManager),
          tenorDays,
          startDay: day,
          maturityDay: day + tenorDays,
        };
        set({ cash: state.cash - principal, depositos: [...(state.depositos ?? []), position] });
        return { ok: true };
      },

      breakDepositoEarly: (depositoId) => {
        const state = get();
        const position = (state.depositos ?? []).find((d) => d.id === depositoId);
        if (!position) return { ok: false, error: 'Deposito not found.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        const penalty = getDepositoBreakPenalty(position.principal);
        set({
          cash: state.cash + position.principal - penalty,
          depositos: (state.depositos ?? []).filter((d) => d.id !== depositoId),
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'expense',
              category: 'investment',
              description: `Time deposit broken early · ${getBank(position.bankId)?.name ?? 'bank'}: ${Math.round(DEPOSITO_EARLY_BREAK_PENALTY * 100)}% penalty, interest forfeited`,
              amount: penalty,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      buyReksadana: (bankId, fundType, amount) => {
        const state = get();
        const bank = getBank(bankId);
        if (!bank) return { ok: false, error: 'Unknown bank.' };
        if (!isBankUnlocked(bank, state.reputation)) {
          return { ok: false, error: `${bank.name} needs ${bank.minReputation}% reputation (yours is ${Math.round(state.reputation)}%).` };
        }
        const tier = INVESTMENT_TIERS[state.legalEntity];
        if (fundType === 'fixed_income' && !tier.allowFixedIncomeFund) {
          return { ok: false, error: 'The Fixed Income Fund needs a CV or PT.' };
        }
        const principal = Math.round(amount);
        if (!Number.isFinite(principal) || principal < MIN_INVESTMENT_IDR) return { ok: false, error: 'The minimum is Rp 1.000.000.' };
        if (state.cash < principal) return { ok: false, error: 'Not enough cash for this fund.' };
        if (getInvestedTotal(state.depositos, state.reksadanaHoldings) + principal > tier.maxTotalInvestedIdr) {
          return { ok: false, error: 'This goes over your investment limit.' };
        }
        const holding: ReksadanaHolding = {
          id: `fund-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          bankId: bank.id,
          fundType,
          investedPrincipal: principal,
          currentValue: principal,
        };
        set({ cash: state.cash - principal, reksadanaHoldings: [...(state.reksadanaHoldings ?? []), holding] });
        return { ok: true };
      },

      requestRedeemReksadana: (holdingId) => {
        const state = get();
        const holding = (state.reksadanaHoldings ?? []).find((h) => h.id === holdingId);
        if (!holding) return { ok: false, error: 'Fund holding not found.' };
        if (holding.pendingRedemptionDay !== undefined) return { ok: false, error: 'Redemption is already on its way.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        set({
          reksadanaHoldings: (state.reksadanaHoldings ?? []).map((h) => (h.id === holdingId ? { ...h, pendingRedemptionDay: day + 1 } : h)),
        });
        return { ok: true };
      },

      buyLawyerRetainerUpgrade: () => {
        const state = get();
        const current = state.upgrades.lawyerLevel ?? 0;
        if (current >= LAWYER_RETAINER_MAX_LEVEL) return { ok: false, error: 'Corporate Lawyer Retainer is already at the highest level.' };
        const price = LAWYER_RETAINER_PRICES[current];
        if (state.cash < price) return { ok: false, error: 'Not enough cash for this upgrade.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        set({
          cash: state.cash - price,
          upgrades: { ...state.upgrades, lawyerLevel: current + 1 },
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'expense',
              category: 'upgrade',
              description: `Upgrade: Corporate Lawyer Retainer level ${current + 1}`,
              amount: price,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      attemptReputationBribe: () => {
        const state = get();
        const day = getCurrentDay(state.totalHoursElapsed);
        if (day - (state.lastBribeDay ?? -999) < BRIBE_COOLDOWN_DAYS) {
          return { ok: false, error: 'The Backdoor PR deal is on cooldown.' };
        }
        const entity = state.legalEntity;
        const cost = BRIBE_COST[entity];
        if (state.cash < cost) return { ok: false, error: 'Not enough cash for the bribe.' };
        const caught = Math.random() < getBribeCaughtChance(state.upgrades.lawyerLevel ?? 0);
        const mkId = () => `led-${day}-${Math.random().toString(36).slice(2, 8)}`;
        const entries: LedgerEntry[] = [
          { id: mkId(), day, type: 'expense', category: 'legal', description: 'Backdoor PR / consulting fee', amount: cost },
        ];
        let cash = state.cash - cost;
        let rep = getReputationBook(state);
        let scandalUntilDay = state.scandalUntilDay;
        if (caught) {
          const fine = BRIBE_FINE[entity];
          cash -= fine;
          rep = shiftReputation(rep, 'both', -BRIBE_REPUTATION_SWING);
          scandalUntilDay = day + SCANDAL_DAYS;
          entries.unshift({ id: mkId(), day, type: 'expense', category: 'fine', description: 'Regulatory fine: bribe exposed', amount: fine });
        } else {
          rep = shiftReputation(rep, 'both', BRIBE_REPUTATION_SWING);
        }
        set({
          cash,
          ...reputationFields(rep),
          scandalUntilDay,
          lastBribeDay: day,
          ledger: [...entries, ...state.ledger].slice(0, 200),
        });
        return { ok: true, caught };
      },

      buyLegalCounselUpgrade: () => {
        const state = get();
        const current = state.upgrades.legalCounselLevel ?? 0;
        if (current >= 3) return { ok: false, error: 'Legal Counsel is already at the highest level.' };
        const next = (current + 1) as 1 | 2 | 3;
        const price = LEGAL_TIERS[next].price;
        if (state.cash < price) return { ok: false, error: 'Not enough cash for this upgrade.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        set({
          cash: state.cash - price,
          upgrades: { ...state.upgrades, legalCounselLevel: next },
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'expense',
              category: 'upgrade',
              description: `Upgrade: Legal Counsel level ${next}`,
              amount: price,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      acceptVipBooking: (bookingId) => {
        const state = get();
        const booking = state.vipBookings.find((b) => b.id === bookingId);
        if (!booking) return { ok: false, error: 'This offer is no longer available.' };
        if (booking.status !== 'announced') return { ok: false, error: 'You already accepted this job.' };
        if (state.b2cReputation < VIP_MIN_REPUTATION) {
          return { ok: false, error: `VIP jobs need ${VIP_MIN_REPUTATION}% reputation or more.` };
        }
        set({
          vipBookings: state.vipBookings.map((b) => (b.id === bookingId ? { ...b, status: 'accepted' as const } : b)),
        });
        return { ok: true };
      },

      declineVipBooking: (bookingId) =>
        set((state) => ({
          vipBookings: state.vipBookings.filter((b) => !(b.id === bookingId && b.status === 'announced')),
        })),

      dispatchVipBooking: (bookingId, vehicleUid) => {
        const state = get();
        const booking = state.vipBookings.find((b) => b.id === bookingId);
        if (!booking || booking.status !== 'accepted') return { ok: false, error: 'Accept the job first.' };
        const now = state.totalHoursElapsed;
        if (now < booking.pickupHour - VIP_DISPATCH_OPENS_HOURS_BEFORE) {
          return { ok: false, error: 'It is too early to send the car.' };
        }
        if (now > booking.pickupHour + VIP_NO_SHOW_GRACE_HOURS) return { ok: false, error: 'The pickup time has passed.' };
        const vehicle = state.fleet.find((v) => v.uid === vehicleUid);
        if (!vehicle) return { ok: false, error: 'Vehicle not found.' };
        if (isOffColor(vehicle, state.companyColor)) {
          return { ok: false, error: 'VIP clients only accept cars in your fleet colour. Respray it first.' };
        }
        const livery = getLivery(state);
        const substitute = !ownsQualifiedVipCar(state.fleet, booking);
        if (substitute) {
          if (!canSubstituteVip(vehicle, booking, livery)) {
            return { ok: false, error: 'This car cannot stand in: it must be idle, not an LCGC, with enough seats, condition and fuel.' };
          }
        } else if (!canServeVip(vehicle, booking, livery)) {
          return {
            ok: false,
            error: booking.powertrainRule
              ? booking.powertrainRule === 'ev'
                ? 'This car does not qualify: the client wants a new, fully electric flagship Special car, in 90%+ condition with 90%+ charge.'
                : 'This car does not qualify: the client wants a new hybrid or electric flagship Special car, in 90%+ condition with 90%+ fuel.'
              : 'This car does not qualify: it must be a new flagship Special car, in 90%+ condition with 90%+ fuel.',
          };
        }
        const rental = {
          ...createVipRental(booking, now, substitute),
          startCondition: vehicle.condition,
          // A low substitute car is as exposed to a flood as on any other booking
          ...(getLivery(state).flooded && isFloodVulnerable(getCatalogItem(vehicle.catalogId)) ? { floodRisk: true } : {}),
        };
        set({
          fleet: state.fleet.map((v) =>
            v.uid === vehicleUid ? { ...v, status: 'rented' as const, activeRental: rental } : v
          ),
          vipBookings: state.vipBookings.filter((b) => b.id !== bookingId),
        });
        return { ok: true };
      },

      resolveLegalCase: (caseId, choice) => {
        const res = resolveLegalCaseEngine(get(), caseId, choice);
        if (!res.ok) return { ok: false, error: res.error };
        set({
          cash: res.state.cash,
          ...reputationFields(getReputationBook(res.state)),
          legalCases: res.state.legalCases,
          ledger: res.state.ledger,
          activityLog: res.state.activityLog,
        });
        return { ok: true, won: res.won };
      },

      buyMechanicUpgrade: () => {
        const state = get();
        const current = state.upgrades.inHouseMechanicLevel ?? 0;
        if (current >= MECHANIC_MAX_LEVEL) return { ok: false, error: 'Your workshop is already at the top level.' };
        const next = (current + 1) as 1 | 2 | 3;
        const price = MECHANIC_TIERS[next].setupCost;
        if (state.cash < price) return { ok: false, error: 'Not enough cash for this upgrade.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        set({
          cash: state.cash - price,
          upgrades: {
            ...state.upgrades,
            inHouseMechanicLevel: next,
            // The first salary is due 30 days after hiring; a promotion keeps the existing schedule
            mechanicNextPayDay: current === 0 ? day + DAYS_PER_MONTH : state.upgrades.mechanicNextPayDay,
            autoRefuelEnabled: current === 0 ? true : state.upgrades.autoRefuelEnabled,
            autoRepairEnabled: current === 0 ? true : state.upgrades.autoRepairEnabled,
          },
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'expense',
              category: 'upgrade',
              description: `Upgrade: In-house mechanic level ${next} (${MECHANIC_TIERS[next].name})`,
              amount: price,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      setMechanicThreshold: (percent) =>
        set((state) =>
          state.upgrades.inHouseMechanicLevel >= 2 && Number.isFinite(percent)
            ? {
                upgrades: {
                  ...state.upgrades,
                  mechanicThreshold: Math.min(90, Math.max(20, Math.round(percent / 5) * 5)),
                },
              }
            : state
        ),

      setAutoRefuelEnabled: (enabled) =>
        set((state) => ({ upgrades: { ...state.upgrades, autoRefuelEnabled: enabled } })),

      setAutoRefuelSubsidized: (enabled) =>
        set((state) => ({ upgrades: { ...state.upgrades, autoRefuelSubsidized: enabled } })),

      setAutoRefuelOnlyAtNormalPrice: (enabled) =>
        set((state) => ({ upgrades: { ...state.upgrades, autoRefuelOnlyAtNormalPrice: enabled } })),

      setAutoRefuelSubsidizedDiesel: (enabled) =>
        set((state) => ({ upgrades: { ...state.upgrades, autoRefuelSubsidizedDiesel: enabled } })),

      setAutoRepairEnabled: (enabled) =>
        set((state) => ({ upgrades: { ...state.upgrades, autoRepairEnabled: enabled } })),

      setAutoHalfOverhaulEnabled: (enabled) =>
        set((state) => (state.upgrades.inHouseMechanicLevel >= 2 ? { upgrades: { ...state.upgrades, autoHalfOverhaulEnabled: enabled } } : state)),

      setAutoHalfOverhaulThreshold: (percent) =>
        set((state) =>
          state.upgrades.inHouseMechanicLevel >= MECHANIC_MAX_LEVEL && Number.isFinite(percent)
            ? {
                upgrades: {
                  ...state.upgrades,
                  autoHalfOverhaulThresholdPct: Math.min(AUTO_HALF_OVERHAUL_RANGE.max, Math.max(AUTO_HALF_OVERHAUL_RANGE.min, Math.round(percent / AUTO_HALF_OVERHAUL_RANGE.step) * AUTO_HALF_OVERHAUL_RANGE.step)),
                },
              }
            : state
        ),

      setClassUpgradeMinRateRatio: (ratio) =>
        set((state) =>
          Number.isFinite(ratio)
            ? { upgrades: { ...state.upgrades, classUpgradeMinRateRatio: Math.min(1, Math.max(0.5, Math.round(ratio * 20) / 20)) } }
            : state
        ),

      setAutoDispatchEnabled: (enabled) =>
        set((state) => ({ upgrades: { ...state.upgrades, autoDispatchEnabled: enabled } })),

      setAutoDispatchMode: (mode) =>
        set((state) =>
          mode <= state.upgrades.autoDispatchLevel
            ? { upgrades: { ...state.upgrades, autoDispatchMode: mode } }
            : state
        ),

      setAllowAutoClassUpgrade: (allow) =>
        set((state) => ({ upgrades: { ...state.upgrades, allowAutoClassUpgrade: allow } })),

      rejectAutoDispatch: (requestId) =>
        set((state) => ({
          requests: state.requests.map((r) =>
            r.id === requestId ? { ...r, autoDispatch: undefined, autoDispatchRejected: true } : r
          ),
        })),

      dismissRequest: (requestId) =>
        set((state) => ({
          requests: state.requests.filter((r) => r.id !== requestId),
        })),

      startOverhaul: (vehicleUid, tier) => {
        const state = get();
        const vehicle = state.fleet.find((v) => v.uid === vehicleUid);
        if (!vehicle) return { ok: false, error: 'Vehicle not found.' };
        if (vehicle.status !== 'idle') return { ok: false, error: 'Only idle vehicles can enter service.' };
        if (!canOverhaul(vehicle)) return { ok: false, error: 'This car does not need an overhaul yet.' };
        if (tier === 'full' && !canFullOverhaul(vehicle)) return { ok: false, error: 'This chassis has already had both full overhauls.' };
        const catalog = getCatalogItem(vehicle.catalogId);
        if (!catalog) return { ok: false, error: 'Catalog entry missing.' };
        const quote = getOverhaulQuote(vehicle, catalog, tier, state.upgrades.inHouseMechanicLevel, getServiceCostMultiplier(state.hqCityId, state.legalEntity));
        if (state.cash < quote.cost) return { ok: false, error: 'Insufficient cash for maintenance.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        set({
          cash: state.cash - quote.cost,
          fleet: state.fleet.map((v) =>
            v.uid === vehicleUid
              ? { ...v, status: 'maintenance', maintenanceRemainingHours: quote.hours, maintenanceInHouse: undefined, overhaulPending: tier }
              : v
          ),
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'expense',
              category: 'maintenance',
              description: `${tier === 'half' ? 'Half' : 'Full'} overhaul: ${catalog.brand} ${catalog.model} (${vehicle.plateNumber})`,
              amount: quote.cost,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      startRestoration: (vehicleUid) => {
        const state = get();
        const vehicle = state.fleet.find((v) => v.uid === vehicleUid);
        if (!vehicle) return { ok: false, error: 'Vehicle not found.' };
        if (vehicle.status !== 'idle') return { ok: false, error: 'Only idle vehicles can enter service.' };
        if (!canRestore(vehicle)) return { ok: false, error: 'Only a used car that had a full overhaul can be restored.' };
        const catalog = getCatalogItem(vehicle.catalogId);
        if (!catalog) return { ok: false, error: 'Catalog entry missing.' };
        const cost = getRestorationCost(catalog, vehicle.ageYearsAtPurchase, getServiceCostMultiplier(state.hqCityId, state.legalEntity));
        if (state.cash < cost) return { ok: false, error: 'Insufficient cash for the restoration.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        set({
          cash: state.cash - cost,
          fleet: state.fleet.map((v) =>
            v.uid === vehicleUid
              ? { ...v, status: 'maintenance', maintenanceRemainingHours: RESTORATION_HOURS, maintenanceInHouse: undefined, restorationPending: true, paintColor: state.companyColor }
              : v
          ),
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'expense',
              category: 'maintenance',
              description: `Restoration: ${catalog.brand} ${catalog.model} (${vehicle.plateNumber})`,
              amount: cost,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      startMaintenance: (vehicleUid) => {
        const state = get();
        const vehicle = state.fleet.find((v) => v.uid === vehicleUid);
        if (!vehicle) return { ok: false, error: 'Vehicle not found.' };
        if (vehicle.status !== 'idle') {
          return { ok: false, error: 'Only idle vehicles can enter service.' };
        }
        if (vehicle.condition >= 98) {
          return { ok: false, error: 'Vehicle is already in optimal condition.' };
        }

        const catalog = getCatalogItem(vehicle.catalogId);
        if (!catalog) return { ok: false, error: 'Catalog entry missing.' };

        // A free in-house bay is cheaper and faster; otherwise the external workshop does it
        const quote = getServiceQuote(
          vehicle,
          catalog,
          state.upgrades,
          state.fleet,
          getServiceCostMultiplier(state.hqCityId, state.legalEntity)
        );
        const cost = quote.cost;
        if (state.cash < cost) {
          return { ok: false, error: 'Insufficient cash for maintenance.' };
        }

        const currentDay = getCurrentDay(state.totalHoursElapsed);
        const repairHours = quote.hours;

        set({
          cash: state.cash - cost,
          fleet: state.fleet.map((v) =>
            v.uid === vehicleUid
              ? {
                  ...v,
                  status: 'maintenance',
                  maintenanceRemainingHours: repairHours,
                  maintenanceInHouse: quote.inHouse || undefined,
                }
              : v
          ),
          ledger: [
            {
              id: `led-${currentDay}-${Math.random().toString(36).slice(2, 8)}`,
              day: currentDay,
              type: 'expense',
              category: 'maintenance',
              description: `${quote.overhaul ? (quote.inHouse ? 'In-house engine overhaul' : 'Engine overhaul') : quote.inHouse ? 'In-house service' : 'Service'}: ${catalog.brand} ${catalog.model} (${vehicle.plateNumber})`,
              amount: cost,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });

        return { ok: true };
      },

      refuelVehicle: (vehicleUid, subsidized = false) => {
        const state = get();
        const vehicle = state.fleet.find((v) => v.uid === vehicleUid);
        if (!vehicle) return { ok: false, error: 'Vehicle not found.' };
        if (vehicle.status !== 'idle') {
          return { ok: false, error: 'Only idle vehicles can be refueled.' };
        }
        if (vehicle.fuelLevel >= 99) {
          return { ok: false, error: 'Fuel tank is already full.' };
        }

        const catalog = getCatalogItem(vehicle.catalogId);
        if (!catalog) return { ok: false, error: 'Catalog entry missing.' };

        const quote = calculateRefuelQuote(vehicle, catalog, getFuelPrices(state.marketEvents), subsidized)!;
        const cost = quote.cost;
        if (state.cash < cost) {
          return {
            ok: false,
            error: quote.unit === 'kWh' ? 'Insufficient cash for charging.' : 'Insufficient cash for fuel.',
          };
        }
        const amountText = `${quote.amount.toLocaleString('id-ID')} ${quote.unit}`;
        const priceText = `Rp ${quote.pricePerUnit.toLocaleString('id-ID')}/${quote.unit}`;

        const currentDay = getCurrentDay(state.totalHoursElapsed);

        set({
          cash: state.cash - cost,
          fleet: state.fleet.map((v) =>
            v.uid === vehicleUid
              ? { ...v, fuelLevel: 100, subsidizedShare: blendSubsidizedShare(v, quote.subsidized), fuelGrade: keepFuelPolicy(v.fuelGrade) }
              : v
          ),
          ledger: [
            {
              id: `led-${currentDay}-${Math.random().toString(36).slice(2, 8)}`,
              day: currentDay,
              type: 'expense',
              category: 'fuel',
              description: `${quote.unit === 'kWh' ? 'Charge' : 'Refuel'} ${amountText} ${quote.productName} @ ${priceText}: ${catalog.brand} ${catalog.model} (${vehicle.plateNumber})`,
              amount: cost,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });

        return { ok: true };
      },

      refuelAllIdle: (subsidized = { petrol: false, diesel: false }) => {
        const state = get();
        const plan = planBulkRefuel(state.fleet, getFuelPrices(state.marketEvents), state.cash, subsidized);
        if (plan.items.length === 0) {
          return { ok: false, error: plan.skipped > 0 ? 'Not enough cash to refuel any car.' : 'Every idle car already has a full tank.' };
        }
        const day = getCurrentDay(state.totalHoursElapsed);
        const filled = new Map(plan.items.map((i) => [i.vehicle.uid, blendSubsidizedShare(i.vehicle, i.quote.subsidized)] as const));
        const amounts = [
          plan.litres > 0 ? `${Math.round(plan.litres).toLocaleString('id-ID')} L` : '',
          plan.kwh > 0 ? `${Math.round(plan.kwh).toLocaleString('id-ID')} kWh` : '',
        ].filter(Boolean);
        set({
          cash: state.cash - plan.total,
          fleet: state.fleet.map((v) =>
            filled.has(v.uid) ? { ...v, fuelLevel: 100, subsidizedShare: filled.get(v.uid), fuelGrade: keepFuelPolicy(v.fuelGrade) } : v
          ),
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'expense',
              category: 'fuel',
              description: `Bulk refuel: ${plan.items.length} car${plan.items.length === 1 ? '' : 's'} (${amounts.join(' + ')})`,
              amount: plan.total,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true, count: plan.items.length, total: plan.total, skipped: plan.skipped };
      },

      serviceAllBelow: (belowPercent) => {
        const state = get();
        const plan = planBulkService(
          state.fleet,
          belowPercent,
          state.upgrades,
          getServiceCostMultiplier(state.hqCityId, state.legalEntity),
          state.cash
        );
        if (plan.items.length === 0) {
          return { ok: false, error: plan.skipped > 0 ? 'Not enough cash to service any car.' : 'No idle car is below that condition.' };
        }
        const day = getCurrentDay(state.totalHoursElapsed);
        const byUid = new Map(plan.items.map((i) => [i.vehicle.uid, i.quote]));
        set({
          cash: state.cash - plan.total,
          fleet: state.fleet.map((v) => {
            const q = byUid.get(v.uid);
            return q
              ? { ...v, status: 'maintenance' as const, maintenanceRemainingHours: q.hours, maintenanceInHouse: q.inHouse || undefined }
              : v;
          }),
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'expense',
              category: 'maintenance',
              description: `Bulk service: ${plan.items.length} car${plan.items.length === 1 ? '' : 's'} (${plan.inHouse} in-house, ${plan.external} workshop)`,
              amount: plan.total,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true, count: plan.items.length, total: plan.total, skipped: plan.skipped };
      },

      bulkServiceAndRefuel: () => {
        const state = get();
        const plan = planBulkCare(state.fleet, getFuelPrices(state.marketEvents), state.upgrades, getServiceCostMultiplier(state.hqCityId, state.legalEntity), state.cash);
        if (plan.items.length === 0) return { count: 0, totalCost: 0 };
        const day = getCurrentDay(state.totalHoursElapsed);
        const byUid = new Map(plan.items.map((i) => [i.vehicle.uid, i]));
        const fuelled = plan.items.filter((i) => i.refuel);
        const serviced = plan.items.filter((i) => i.service);
        const fuelCost = fuelled.reduce((sum, i) => sum + (i.refuel?.cost ?? 0), 0);
        const serviceCost = plan.total - fuelCost;
        const inHouse = serviced.filter((i) => i.service?.inHouse).length;
        set({
          cash: state.cash - plan.total,
          fleet: state.fleet.map((v) => {
            const item = byUid.get(v.uid);
            if (!item) return v;
            let next = v;
            if (item.refuel) next = { ...next, fuelLevel: 100, subsidizedShare: blendSubsidizedShare(v, false), fuelGrade: keepFuelPolicy(v.fuelGrade) };
            if (item.service) next = { ...next, status: 'maintenance', maintenanceRemainingHours: item.service.hours, maintenanceInHouse: item.service.inHouse || undefined };
            return next;
          }),
          ledger: [
            ...(fuelled.length ? [bulkEntry(day, 'fuel', `Bulk refuel and charge: ${carsText(fuelled.length)}`, fuelCost)] : []),
            ...(serviced.length ? [bulkEntry(day, 'maintenance', `Bulk service: ${carsText(serviced.length)} (${inHouse} in-house, ${serviced.length - inHouse} workshop)`, serviceCost)] : []),
            ...state.ledger,
          ].slice(0, 200),
        });
        return { count: plan.items.length, totalCost: plan.total };
      },

      bulkOverhaul: (tier) => {
        const state = get();
        const plan = planBulkOverhaul(state.fleet, tier, state.upgrades.inHouseMechanicLevel ?? 0, getServiceCostMultiplier(state.hqCityId, state.legalEntity), state.cash);
        if (plan.items.length === 0) return { count: 0, totalCost: 0 };
        const byUid = new Map(plan.items.map((i) => [i.vehicle.uid, i]));
        set({
          cash: state.cash - plan.total,
          fleet: state.fleet.map((v) => {
            const item = byUid.get(v.uid);
            return item ? { ...v, status: 'maintenance', maintenanceRemainingHours: item.hours, maintenanceInHouse: undefined, overhaulPending: tier } : v;
          }),
          ledger: [bulkEntry(getCurrentDay(state.totalHoursElapsed), 'maintenance', `Bulk ${tier} overhaul: ${carsText(plan.items.length)}`, plan.total), ...state.ledger].slice(0, 200),
        });
        return { count: plan.items.length, totalCost: plan.total };
      },

      bulkSetInsurance: (target) => {
        const state = get();
        const day = getCurrentDay(state.totalHoursElapsed);
        const plan = planBulkInsurance(state.fleet, target, day, state.cash);
        if (plan.items.length === 0) return { count: 0, totalCost: 0 };
        const byUid = new Map(plan.items.map((i) => [i.vehicle.uid, i.cost]));
        const premiums = plan.items.filter((i) => i.cost > 0).length;
        set({
          cash: state.cash - plan.total,
          fleet: state.fleet.map((v) => {
            const cost = byUid.get(v.uid);
            if (cost === undefined) return v;
            return { ...v, insuranceType: target, ...(cost > 0 ? { insurancePaidUntilDay: day + DAYS_PER_YEAR } : {}) };
          }),
          ledger: premiums
            ? [bulkEntry(day, 'insurance', `Bulk All Risk annual premiums: ${carsText(premiums)}`, plan.total), ...state.ledger].slice(0, 200)
            : state.ledger,
        });
        return { count: plan.items.length, totalCost: plan.total };
      },

      bulkResprayOffColor: () => {
        const state = get();
        const plan = planBulkRespray(state.fleet, state.companyColor, state.cash);
        if (plan.items.length === 0) return { count: 0, totalCost: 0 };
        const chosen = new Set(plan.items.map((i) => i.vehicle.uid));
        set({
          cash: state.cash - plan.total,
          fleet: state.fleet.map((v) =>
            chosen.has(v.uid)
              ? { ...v, paintColor: state.companyColor, status: 'maintenance', maintenanceRemainingHours: RESPRAY_HOURS, maintenanceInHouse: undefined, resprayHold: true }
              : v
          ),
          ledger: [bulkEntry(getCurrentDay(state.totalHoursElapsed), 'repaint', `Bulk respray: ${carsText(plan.items.length)}`, plan.total), ...state.ledger].slice(0, 200),
        });
        return { count: plan.items.length, totalCost: plan.total };
      },

      bulkSetFuelGrade: (grade) => {
        const state = get();
        const chosen = new Set(getFuelGradeTargets(state.fleet, grade).map((v) => v.uid));
        if (chosen.size) {
          // As with one car, the tank keeps whatever is in it
          set({ fleet: state.fleet.map((v) => (chosen.has(v.uid) ? { ...v, subsidizedShare: getSubsidizedShare(v), fuelGrade: grade } : v)) });
        }
        return { count: chosen.size, totalCost: 0 };
      },

      payVehicleTax: (vehicleUid) => {
        const state = get();
        const index = state.fleet.findIndex((v) => v.uid === vehicleUid);
        if (index < 0) return { ok: false, error: 'Vehicle not found.' };
        if (!state.hqCityId) return { ok: false, error: 'Choose your HQ city first.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        if (state.fleet[index].taxOverdueSinceDay !== undefined && getActivePemutihan(day) !== null && state.fleet[index].status !== 'idle') {
          return { ok: false, error: 'Only an idle car can go through the tax amnesty at Samsat.' };
        }
        const settled = settleVehicleTax(state.fleet[index], index, state.hqCityId, state.legalEntity, day, state.hasCsrTaxCredit === true);
        if (!settled) return { ok: false, error: 'No tax is due on this car right now.' };
        if (state.cash < settled.cost) return { ok: false, error: 'Not enough cash to pay this tax.' };
        set({
          cash: state.cash - settled.cost,
          hasCsrTaxCredit: settled.creditUsed ? false : state.hasCsrTaxCredit,
          fleet: state.fleet.map((v, i) => (i === index ? settled.vehicle : v)),
          ledger: [...settled.entries, ...state.ledger].slice(0, 200),
        });
        return { ok: true, total: settled.cost };
      },

      setAutoPayTaxes: (enabled) => set({ autoPayTaxes: enabled }),
      toggleVehicleReserve: (vehicleUid) =>
        set((state) => ({
          fleet: state.fleet.map((v) => (v.uid === vehicleUid ? { ...v, reservedForManual: !v.reservedForManual } : v)),
        })),

      clearVehicleAlert: (vehicleUid) =>
        set((state) => ({
          fleet: state.fleet.map((v) =>
            v.uid === vehicleUid && v.activeRental
              ? {
                  ...v,
                  activeRental: { ...v.activeRental, alertMessage: undefined, policeAlert: undefined, incidentAlert: undefined },
                }
              : v
          ),
        })),

      toggleVehicleInsurance: (vehicleUid) => {
        const state = get();
        const vehicle = state.fleet.find((v) => v.uid === vehicleUid);
        const spec = vehicle ? getCatalogItem(vehicle.catalogId) : undefined;
        if (!vehicle || !spec) return { ok: false, error: 'Vehicle not found.' };
        const update = (patch: Partial<OwnedVehicle>) => state.fleet.map((v) => (v.uid === vehicleUid ? { ...v, ...patch } : v));
        if (getInsurance(vehicle) === 'all_risk') {
          set({ fleet: update({ insuranceType: 'tlo' }) });
          return { ok: true, charged: 0 };
        }
        const day = getCurrentDay(state.totalHoursElapsed);
        if ((vehicle.insurancePaidUntilDay ?? 0) > day) {
          set({ fleet: update({ insuranceType: 'all_risk' }) });
          return { ok: true, charged: 0 };
        }
        const premium = getAllRiskPremium(spec);
        if (state.cash < premium) return { ok: false, error: 'Not enough cash for the All Risk premium.' };
        set({
          cash: state.cash - premium,
          fleet: update({ insuranceType: 'all_risk', insurancePaidUntilDay: day + DAYS_PER_YEAR }),
          ledger: [
            {
              id: `led-premium-${Date.now()}-${vehicleUid}`,
              day,
              type: 'expense',
              category: 'insurance',
              description: `All Risk annual premium: ${spec.brand} ${spec.model} (${vehicle.plateNumber})`,
              amount: premium,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true, charged: premium };
      },

      setVehicleFuelGrade: (vehicleUid, grade) => {
        const state = get();
        const vehicle = state.fleet.find((v) => v.uid === vehicleUid);
        if (!vehicle || !hasFuelPolicy(getCatalogItem(vehicle.catalogId))) return { ok: false, error: 'This car has no octane choice.' };
        // The tank keeps whatever is in it, including subsidised petrol from older saves
        set({ fleet: state.fleet.map((v) => (v.uid === vehicleUid ? { ...v, subsidizedShare: getSubsidizedShare(v), fuelGrade: grade } : v)) });
        return { ok: true };
      },

      buyGpsTracker: () => {
        const state = get();
        if (state.upgrades.gpsTracker) return { ok: false, error: 'The GPS tracker is already installed.' };
        const price = GPS_TRACKER_PRICE_IDR[state.legalEntity];
        if (state.cash < price) return { ok: false, error: 'Not enough cash for this upgrade.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        set({
          cash: state.cash - price,
          upgrades: { ...state.upgrades, gpsTracker: true },
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'expense',
              category: 'upgrade',
              description: 'Upgrade: GPS Tracker & Remote Kill-Switch',
              amount: price,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      setAutoPauseOnEvents: (enabled) => set({ autoPauseOnEvents: enabled }),

      setEventFrequency: (frequency) =>
        set((state) => ({
          eventFrequency: frequency,
          marketEvents: frequency === 'off' ? [] : state.marketEvents,
        })),

      resolveTripEvent: (vehicleUid, optionId) => {
        const res = resolveTripEvent(get(), vehicleUid, optionId);
        if (!res.ok) return { ok: false, error: res.error };
        set(res.state);
        return { ok: true };
      },

      getSaleQuote: (vehicleUid) => {
        const state = get();
        const vehicle = state.fleet.find((v) => v.uid === vehicleUid);
        if (!vehicle) return null;
        const resaleValue = calculateResaleValue(vehicle, undefined, state.totalHoursElapsed);
        const loan = state.loans.find(
          (l) => l.id === vehicle.loanId || l.vehicleUid === vehicle.uid
        );
        const loanPayoff = loan ? calculateLoanPayoff(loan) : 0;
        return { resaleValue, loanPayoff, netProceeds: resaleValue - loanPayoff };
      },

      sellVehicle: (vehicleUid) => {
        const state = get();
        const vehicle = state.fleet.find((v) => v.uid === vehicleUid);
        if (!vehicle) return { ok: false, error: 'Vehicle not found.' };
        if (vehicle.status !== 'idle') {
          return { ok: false, error: 'Only idle vehicles in the garage can be sold.' };
        }
        const catalog = getCatalogItem(vehicle.catalogId);
        if (!catalog) return { ok: false, error: 'Catalog entry missing.' };

        const quote = get().getSaleQuote(vehicleUid)!;
        if (state.cash + quote.netProceeds < 0) {
          return { ok: false, error: 'Insufficient cash to cover the remaining loan balance.' };
        }

        const currentDay = getCurrentDay(state.totalHoursElapsed);
        const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const entries: LedgerEntry[] = [
          {
            id: `led-sale-${stamp}`,
            day: currentDay,
            type: 'income',
            category: 'vehicle_sale',
            description: `Sold: ${catalog.brand} ${catalog.model} (${vehicle.plateNumber}) · ${Math.round(vehicle.odometerKm).toLocaleString('id-ID')} km · ${Math.round(vehicle.condition)}% cond`,
            amount: quote.resaleValue,
          },
        ];
        if (quote.loanPayoff > 0) {
          entries.unshift({
            id: `led-payoff-${stamp}`,
            day: currentDay,
            type: 'expense',
            category: 'loan_settlement',
            description: `Loan settled early on sale: ${catalog.brand} ${catalog.model} (${vehicle.plateNumber})`,
            amount: quote.loanPayoff,
          });
        }

        set({
          cash: state.cash + quote.netProceeds,
          fleet: state.fleet.filter((v) => v.uid !== vehicleUid),
          loans: state.loans.filter(
            (l) => l.id !== vehicle.loanId && l.vehicleUid !== vehicle.uid
          ),
          ledger: [...entries, ...state.ledger].slice(0, 200),
        });

        return { ok: true, netProceeds: quote.netProceeds };
      },

      cheatAddCash: (amount) => {
        if (!Number.isFinite(amount)) return;
        set((state) => ({ cash: Math.round(state.cash + amount) }));
      },

      cheatSetCash: (amount) => {
        if (!Number.isFinite(amount)) return;
        // A chosen balance replaces the pinned one
        useCheatStore.setState({ infiniteMoney: false, balanceBefore: null });
        set({ cash: Math.round(amount) });
      },

      cheatSetInfiniteMoney: (on) => {
        const { infiniteMoney, balanceBefore } = useCheatStore.getState();
        if (on === infiniteMoney) return;
        if (on) {
          useCheatStore.setState({ infiniteMoney: true, balanceBefore: get().cash });
          set({ cash: CHEAT_CASH });
        } else {
          useCheatStore.setState({ infiniteMoney: false, balanceBefore: null });
          if (balanceBefore !== null) set({ cash: balanceBefore });
        }
      },

      cheatSetFreeEverything: (on) => useCheatStore.setState({ freeEverything: on }),

      cheatEditVehicle: (vehicleUid, patch) => {
        if (!get().fleet.some((v) => v.uid === vehicleUid)) return { ok: false, error: 'Pick a car first.' };
        const clean = Object.fromEntries(
          Object.entries(patch)
            .filter(([, value]) => Number.isFinite(value))
            .map(([key, value]) => [key, Math.max(0, key === 'odometerKm' ? Number(value) : Math.min(100, Number(value)))])
        );
        set((state) => ({ fleet: state.fleet.map((v) => (v.uid === vehicleUid ? { ...v, ...clean } : v)) }));
        return { ok: true };
      },

      cheatSetTaxOverdue: (vehicleUid, overdue) => {
        const state = get();
        if (!state.fleet.some((v) => v.uid === vehicleUid)) return { ok: false, error: 'Pick a car first.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        const patch = overdue
          ? { lastAnnualTaxDay: day - DAYS_PER_YEAR - 1, taxOverdueSinceDay: day }
          : { ...taxCycleFor(day), taxOverdueSinceDay: undefined, overduePlateRenewal: undefined };
        set({ fleet: state.fleet.map((v) => (v.uid === vehicleUid ? { ...v, ...patch } : v)) });
        return { ok: true };
      },

      cheatIncident: (vehicleUid, kind) => {
        const state = get();
        const vehicle = state.fleet.find((v) => v.uid === vehicleUid);
        const spec = vehicle ? getCatalogItem(vehicle.catalogId) : undefined;
        if (!vehicle || !spec) return { ok: false, error: 'Pick a car first.' };
        const replace = (next: OwnedVehicle) => state.fleet.map((v) => (v.uid === vehicleUid ? next : v));
        if (kind === 'scam') {
          if (vehicle.status === 'maintenance') return { ok: false, error: 'That car is in the workshop or already missing.' };
          const pawned = pawnVehicle(vehicle, spec, vehicle.activeRental?.customerName ?? 'A test renter', state.upgrades);
          set({ fleet: replace(pawned.vehicle) });
          return { ok: true };
        }
        const rental = vehicle.activeRental;
        if (vehicle.status !== 'rented' || !rental) return { ok: false, error: 'The car must be out on a trip.' };
        if (kind === 'collision' || kind === 'water_hammer') {
          if (kind === 'water_hammer' && spec.fuelType === 'Electric') return { ok: false, error: 'Electric cars have no engine to water-hammer.' };
          const crash = kind === 'collision' ? applyCollision(vehicle, spec, rental, vehicle.condition) : null;
          const hit = crash ?? applyWaterHammer(vehicle, spec, rental);
          const day = getCurrentDay(state.totalHoursElapsed);
          set({
            cash: state.cash - hit.cost,
            fleet: replace({
              ...vehicle,
              condition: crash ? crash.condition : vehicle.condition,
              activeRental: { ...hit.rental, incidentAlert: hit.notice, alertMessage: hit.notice },
            }),
            ledger: [
              { id: `led-cheat-${Date.now()}-${vehicleUid}`, day, type: 'expense', category: 'maintenance', description: hit.ledger, amount: hit.cost } satisfies LedgerEntry,
              ...state.ledger,
            ].slice(0, 200),
          });
          return { ok: true };
        }
        if (rental.pendingEvent) return { ok: false, error: 'This trip already has a decision waiting.' };
        const pendingEvent = createTripEvent(vehicle, spec, rental, [kind]);
        set({ fleet: replace({ ...vehicle, activeRental: { ...rental, currentSpeedKmh: 0, localDriveHoursLeft: undefined, pendingEvent } }) });
        return { ok: true };
      },

      cheatFinishWorkshop: () => {
        const busy = get().fleet.filter((v) => v.status === 'maintenance');
        if (busy.length === 0) return 0;
        set((state) => ({ fleet: state.fleet.map((v) => (v.status === 'maintenance' ? { ...v, maintenanceRemainingHours: 0.001 } : v)) }));
        get().cheatAdvanceTime(TICK_HOURS);
        return busy.length;
      },

      cheatFinishTrips: () => {
        const out = new Set(get().fleet.filter((v) => v.status === 'rented').map((v) => v.uid));
        if (out.size === 0) return 0;
        const speedBefore = get().speed;
        let state: GameState = get();
        const maxSteps = Math.ceil((90 * 24) / TICK_HOURS);
        // Stops once every trip that was running is over, even if auto-dispatch starts new ones
        for (let i = 0; i < maxSteps && out.size > 0; i++) {
          state = cheatAwareTick(state, TICK_HOURS);
          const stillOut = new Set(state.fleet.filter((v) => v.status === 'rented').map((v) => v.uid));
          out.forEach((uid) => !stillOut.has(uid) && out.delete(uid));
        }
        set({ ...state, speed: speedBefore });
        return out.size;
      },

      cheatMaxUpgrades: () => {
        const state = get();
        const day = getCurrentDay(state.totalHoursElapsed);
        set({
          upgrades: {
            ...state.upgrades,
            gpsTracker: true,
            autoDispatchLevel: 4,
            autoDispatchMode: 4,
            roadsideAssistanceLevel: 3,
            legalCounselLevel: 3,
            lawyerLevel: LAWYER_RETAINER_MAX_LEVEL,
            inHouseMechanicLevel: MECHANIC_MAX_LEVEL,
            mechanicNextPayDay: day + 30,
          },
          // The Finance Office is only for a CV or PT
          ...(state.legalEntity !== 'personal' ? { financeOfficeLevel: 2 as const } : {}),
        });
      },

      cheatResetUpgrades: () => set({ upgrades: { ...DEFAULT_UPGRADES }, financeOfficeLevel: 0, financialManager: null }),

      cheatSetEntity: (entity) =>
        set({
          legalEntity: entity,
          ...(entity === 'pt' ? { ptUpgradedDay: getCurrentDay(get().totalHoursElapsed) } : {}),
          ...(entity === 'personal' ? { financeOfficeLevel: 0 as const, financialManager: null } : {}),
        }),

      cheatSpawnLawsuit: () => {
        const state = get();
        const now = state.totalHoursElapsed;
        const level = state.upgrades.legalCounselLevel ?? 0;
        set({
          legalCases: [
            ...(state.legalCases ?? []),
            {
              id: `case-cheat-${Date.now()}`,
              title: 'Test lawsuit',
              clientName: 'Test client',
              createdHour: now,
              dueHour: now + LAWSUIT_DECISION_HOURS,
              settlement: estimateLawsuitSettlement(50_000_000, level),
              fightWinChance: getLegalTier(level).winChance,
            },
          ],
        });
      },

      cheatClearLawsuits: () => set({ legalCases: [] }),

      cheatSetPublicity: (mood) => {
        const day = getCurrentDay(get().totalHoursElapsed);
        set({
          scandalUntilDay: mood === 'scandal' ? day + SCANDAL_DAYS : undefined,
          viralBoostUntilDay: mood === 'viral' ? day + VIRAL_BOOST_DAYS : undefined,
        });
      },

      cheatResetCooldowns: () => set({ lastBribeDay: undefined, lastCharityEventDay: undefined, financialManagerRerolls: undefined }),

      cheatMatureInvestments: () => {
        const state = get();
        const next = getCurrentDay(state.totalHoursElapsed) + 1;
        const depositos = (state.depositos ?? []).map((d) => ({ ...d, maturityDay: Math.min(d.maturityDay, next) }));
        const holdings = (state.reksadanaHoldings ?? []).map((h) => (h.pendingRedemptionDay !== undefined ? { ...h, pendingRedemptionDay: next } : h));
        set({ depositos, reksadanaHoldings: holdings });
        return depositos.length + holdings.filter((h) => h.pendingRedemptionDay !== undefined).length;
      },

      cheatSetReputation: (value) => {
        if (!Number.isFinite(value)) return;
        const v = Math.min(100, Math.max(0, Math.round(value)));
        set(reputationFields({ ...getReputationBook(get()), b2c: v, b2b: v }));
      },

      cheatAdvanceTime: (hours) => {
        if (!Number.isFinite(hours) || hours <= 0) return;
        const speedBefore = get().speed;
        let state: GameState = get();
        const steps = Math.ceil(Math.min(hours, 60 * 24) / TICK_HOURS);
        for (let i = 0; i < steps; i++) state = cheatAwareTick(state, TICK_HOURS);
        // Auto-pause on trip events must not leave the clock stuck after a jump
        set({ ...state, speed: speedBefore });
      },

      cheatSpawnRequests: (count) => {
        const state = get();
        const fresh = Array.from({ length: Math.min(20, Math.max(1, Math.round(count))) }, () =>
          createRentalRequest(state.fleet, state.b2cReputation, 1, state.hqCityId, false, state.requests)
        );
        set({ requests: [...fresh, ...state.requests] });
      },

      cheatAddCustomRequest: (spec) => {
        set((state) => ({ requests: [createCustomRentalRequest(spec), ...state.requests] }));
      },

      cheatClearRequests: () => set({ requests: [] }),

      cheatGiveVehicle: (catalogId, condition = 100) => {
        const catalog = getCatalogItem(catalogId);
        if (!catalog) return { ok: false, error: 'Vehicle model not found.' };
        const state = get();
        const vehicle: OwnedVehicle = {
          uid: `veh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          catalogId: catalog.id,
          plateNumber: generatePlateNumber(getCityOrNeutral(state.hqCityId).platePrefix),
          odometerKm: 0,
          condition: Math.min(100, Math.max(1, Math.round(condition))),
          fuelLevel: 100,
          status: 'idle',
          modelYear: catalog.year,
          purchasedAtHour: state.totalHoursElapsed,
          ageYearsAtPurchase: 0,
          paintColor: state.companyColor,
          registeredCityId: state.hqCityId ?? undefined,
          ...taxCycleFor(getCurrentDay(state.totalHoursElapsed)),
        };
        set({ fleet: [...state.fleet, vehicle] });
        return { ok: true };
      },

      cheatRepairIdleFleet: () => {
        set((state) => ({
          fleet: state.fleet.map((v) =>
            v.status === 'idle' ? { ...v, condition: 100, fuelLevel: 100 } : v
          ),
        }));
      },

      cheatClearLoans: () => {
        // Loans are forgiven outright: no cash changes hands and no ledger entry is written
        set({ loans: [] });
      },

      cheatStartMarketEvent: (kind) => {
        const state = get();
        // Floods only hit the low-lying coastal cities
        if (kind === 'flooding' && !isFloodProneCity(state.hqCityId)) return { ok: false, error: 'Floods only hit Jakarta, Semarang and Surabaya.' };
        const event = createMarketEvent(kind, state.totalHoursElapsed, undefined, state.hqCityId);
        set({ marketEvents: [...state.marketEvents.filter((e) => e.kind !== kind), event] });
        return { ok: true };
      },

      cheatClearMarketEvents: () => set({ marketEvents: [] }),

      cheatSpawnCharityMission: (tier = 'regional') => {
        const state = get();
        if (state.requests.some((r) => r.isCharityMission) || state.fleet.some((v) => v.activeRental?.isCharityMission)) {
          return { ok: false, error: 'A relief mission is already open or running.' };
        }
        set({
          requests: [createCharityRequest(state.totalHoursElapsed, state.hqCityId, tier, undefined, state.reputation >= CHARITY_VOLUNTEER_MIN_REPUTATION ? 'viral_csr' : 'reputation'), ...state.requests],
          lastCharityEventDay: getCurrentDay(state.totalHoursElapsed),
        });
        return { ok: true };
      },

      cheatResetCharityCooldown: () => set({ lastCharityEventDay: undefined }),

      cheatSpawnSpecialCharter: (flavour) => {
        const state = get();
        set({ requests: [createSpecialCharterRequest(state.fleet, state.b2cReputation, 1, state.hqCityId, state.totalHoursElapsed, flavour), ...state.requests] });
      },

      cheatTriggerAudit: () => {
        const state = get();
        const manager = state.financialManager;
        if (!manager) return { ok: false, error: 'Hire a Financial Manager first.' };
        if (manager.auditFlaggedDay !== undefined) return { ok: false, error: `${manager.name} is already flagged.` };
        set({ financialManager: { ...manager, auditFlaggedDay: getCurrentDay(state.totalHoursElapsed) } });
        return { ok: true };
      },

      cheatTriggerEmbezzlement: () => {
        const state = get();
        const manager = state.financialManager;
        if (!manager) return { ok: false, error: 'Hire a Financial Manager first.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        // Run the real daily round with an expired audit window, so the cheat can never drift from the game rules
        const round = advanceFinancialManager({
          manager: { ...manager, auditFlaggedDay: day - FM_AUDIT_WINDOW_DAYS },
          officeLevel: state.financeOfficeLevel ?? 0,
          autoInvest: state.financialManagerAutoInvest !== false,
          investLimit: sanitizeInvestLimit(state.financialManagerInvestLimit),
          recoveries: state.financialRecoveries ?? [],
          cash: state.cash,
          depositos: state.depositos ?? [],
          holdings: state.reksadanaHoldings ?? [],
          loans: state.loans,
          cashLoans: state.cashLoans,
          fleet: state.fleet,
          garageRent: (state.garages ?? []).reduce((sum, g) => sum + (g.ownership === 'leased' ? g.monthlyRent : 0), 0),
          entity: state.legalEntity,
          hqCityId: state.hqCityId,
          reputation: state.reputation,
          centralRate: state.centralBankRate,
          financeDaily: state.financeDaily ?? [],
          ptUpgradedDay: state.ptUpgradedDay,
          upgrades: state.upgrades,
          prevDay: day,
          currentDay: day,
        });
        if (round.manager) return { ok: false, error: 'The Finance Office is not active, so nothing was taken.' };
        const stolen = round.ledger.find((e) => e.category === 'embezzlement')?.amount ?? 0;
        const recovering = round.recoveries.find((r) => r.id === `rec-${day}-${manager.id}`)?.amount ?? 0;
        set({
          financialManager: null,
          financialRecoveries: round.recoveries,
          cash: round.cash,
          depositos: round.depositos,
          reksadanaHoldings: round.holdings,
          ledger: [...round.ledger, ...state.ledger].slice(0, 200),
        });
        return { ok: true, stolen, recovering };
      },

      cheatSpawnVipOffer: () => {
        const state = get();
        set({ vipBookings: [...state.vipBookings, createRandomVipBooking(state.totalHoursElapsed, state.hqCityId)] });
      },

      applyServerEvent: (event) => {
        const state = get();
        const applied = state.appliedServerEvents ?? [];
        if (applied.includes(event.id)) return 'duplicate';
        if (!state.companyName.trim() || state.hqCityId === null) return 'later';
        const day = getCurrentDay(state.totalHoursElapsed);
        let patch: Partial<GameState> | null = null;
        if (event.kind === 'cash_gift') {
          const amount = Math.round(event.amount ?? 0);
          if (amount > 0) {
            patch = {
              cash: state.cash + amount,
              ledger: [{ id: `led-gift-${event.id}`, day, type: 'income', category: 'gift', description: 'Gift from the game admin', amount } satisfies LedgerEntry, ...state.ledger].slice(0, 200),
            };
          }
        } else if (event.kind === 'reputation_bonus') {
          const points = Math.round(event.amount ?? 0);
          if (points > 0) patch = applyReputation(state, 'both', points);
        } else if (event.kind === 'vip_offer') {
          patch = { vipBookings: [...state.vipBookings, createRandomVipBooking(state.totalHoursElapsed, state.hqCityId)] };
        } else if (event.kind === 'relief_mission') {
          if (!state.requests.some((r) => r.isCharityMission) && !state.fleet.some((v) => v.activeRental?.isCharityMission)) {
            patch = {
              requests: [createCharityRequest(state.totalHoursElapsed, state.hqCityId, 'regional', undefined, state.reputation >= CHARITY_VOLUNTEER_MIN_REPUTATION ? 'viral_csr' : 'reputation'), ...state.requests],
              lastCharityEventDay: day,
            };
          }
        } else if (MARKET_EVENT_KINDS.includes(event.kind) && (event.kind !== 'flooding' || isFloodProneCity(state.hqCityId))) {
          const market = createMarketEvent(event.kind, state.totalHoursElapsed, undefined, state.hqCityId);
          patch = { marketEvents: [...state.marketEvents.filter((e) => e.kind !== event.kind), market] };
        }
        set({ ...patch, appliedServerEvents: [event.id, ...applied].slice(0, 100) });
        return patch ? 'applied' : 'skipped';
      },

      ensureRefurbStock: () => {
        const { refurbRefreshAtHour, totalHoursElapsed: now, hqCityId } = get();
        if (refurbRefreshAtHour !== undefined && now < refurbRefreshAtHour) return;
        set({ refurbListings: createRefurbStock(now, hqCityId), refurbRefreshAtHour: now + REFURB.refreshDays * 24 });
      },

      cheatRefreshUsedLot: () => {
        const now = get().totalHoursElapsed;
        set({ usedListings: Array.from({ length: 9 }, () => createUsedListing(now, get().hqCityId)) });
      },

      exportSaveJson: () => {
        const {
          cash,
          reputation,
          b2cReputation,
          b2bReputation,
          b2cTripsCompleted,
          b2bTripsCompleted,
          totalHoursElapsed,
          speed,
          autoPauseOnEvents,
          eventFrequency,
          marketEvents,
          usedListings,
          refurbListings,
          refurbRefreshAtHour,
          garages,
          parkingGraceUntilDay,
          fleet,
          requests,
          loans,
          ledger,
          companyName,
          companyColor,
          upgrades,
          activityLog,
          vipBookings,
          legalCases,
          hqCityId,
          legalEntity,
          language,
          showCarImages,
          lastCharityEventDay,
          viralBoostUntilDay,
          lastBribeDay,
          scandalUntilDay,
          hasCsrTaxCredit,
          autoPayTaxes,
          centralBankRate,
          cashLoans,
          depositos,
          financeOfficeLevel,
          financialManagerAutoInvest,
          financialManagerInvestLimit,
          financialManager,
          financialManagerCandidates,
          financialManagerRefreshDay,
          financialManagerRerolls,
          financialRecoveries,
          reksadanaHoldings,
          ptUpgradedDay,
          financeDaily,
          cashflow,
          crashRecoveries,
          financeCursor,
          bankruptcyPromptDismissed,
          starterCarPending,
          appliedServerEvents,
          tipsEnabled,
          tutorialSeen,
          dismissedTips,
        } = get();
        return JSON.stringify(
          {
            cash,
            reputation,
            b2cReputation,
            b2bReputation,
            b2cTripsCompleted,
            b2bTripsCompleted,
            totalHoursElapsed,
            speed,
            autoPauseOnEvents,
            eventFrequency,
            marketEvents,
            usedListings,
            refurbListings,
            refurbRefreshAtHour,
            garages,
            parkingGraceUntilDay,
            fleet,
            requests,
            loans,
            ledger,
            companyName,
            companyColor,
            upgrades,
            activityLog,
            vipBookings,
            legalCases,
            hqCityId,
            starterCarPending,
            appliedServerEvents,
            legalEntity,
            language,
            showCarImages,
            lastCharityEventDay,
            viralBoostUntilDay,
            lastBribeDay,
            scandalUntilDay,
            hasCsrTaxCredit,
            autoPayTaxes,
            centralBankRate,
            cashLoans,
            depositos,
            financeOfficeLevel,
            financialManagerAutoInvest,
            financialManagerInvestLimit,
            financialManager,
            financialManagerCandidates,
            financialManagerRefreshDay,
            financialManagerRerolls,
            financialRecoveries,
            reksadanaHoldings,
            ptUpgradedDay,
            financeDaily,
            cashflow,
            crashRecoveries,
            financeCursor,
            bankruptcyPromptDismissed,
            tipsEnabled,
            tutorialSeen,
            dismissedTips,
          },
          null,
          2
        );
      },

      importSaveJson: (rawJson) => {
        try {
          const parsed = JSON.parse(rawJson) as Partial<GameState>;
          if (
            typeof parsed.cash !== 'number' ||
            typeof parsed.totalHoursElapsed !== 'number' ||
            !Array.isArray(parsed.fleet)
          ) {
            return { ok: false, error: 'Invalid save file structure.' };
          }
          set({
            cash: parsed.cash,
            ...reputationFields(getReputationBook(sanitizeReputation(parsed))),
            totalHoursElapsed: parsed.totalHoursElapsed,
            speed: isMergedSpeed(parsed.speed) ? 4 : VALID_SPEEDS.includes(parsed.speed as GameSpeed) ? (parsed.speed as GameSpeed) : 0,
            autoPauseOnEvents:
              typeof parsed.autoPauseOnEvents === 'boolean' ? parsed.autoPauseOnEvents : true,
            eventFrequency: VALID_FREQUENCIES.includes(parsed.eventFrequency as EventFrequency)
              ? (parsed.eventFrequency as EventFrequency)
              : 'normal',
            marketEvents: Array.isArray(parsed.marketEvents) ? parsed.marketEvents : [],
            usedListings: Array.isArray(parsed.usedListings) ? parsed.usedListings : [],
            refurbListings: Array.isArray(parsed.refurbListings) ? parsed.refurbListings : [],
            refurbRefreshAtHour: Array.isArray(parsed.refurbListings) ? parsed.refurbRefreshAtHour : undefined,
            garages: sanitizeGarages(parsed.garages),
            parkingGraceUntilDay: Number.isFinite(parsed.parkingGraceUntilDay) ? parsed.parkingGraceUntilDay : undefined,
            fleet: parsed.fleet.map(migrateOverhaulFields),
            requests: Array.isArray(parsed.requests) ? migrateRequests(parsed.requests) : [],
            loans: Array.isArray(parsed.loans) ? parsed.loans : [],
            ledger: Array.isArray(parsed.ledger) ? parsed.ledger : [],
            companyName: typeof parsed.companyName === 'string' ? parsed.companyName : '',
            companyColor:
              typeof parsed.companyColor === 'string' && getPaintColor(parsed.companyColor).id === parsed.companyColor
                ? parsed.companyColor
                : DEFAULT_COMPANY_COLOR,
            upgrades: sanitizeUpgrades(parsed.upgrades),
            activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog.slice(0, 20) : [],
            vipBookings: Array.isArray(parsed.vipBookings) ? parsed.vipBookings : [],
            legalCases: Array.isArray(parsed.legalCases) ? parsed.legalCases : [],
            hqCityId: typeof parsed.hqCityId === 'string' && getCity(parsed.hqCityId) ? parsed.hqCityId : null,
            starterCarPending: readStarterPending(parsed),
            appliedServerEvents: readAppliedEvents(parsed.appliedServerEvents),
            legalEntity: sanitizeLegalEntity(parsed.legalEntity),
            language: parsed.language === 'id' ? 'id' : 'en',
            showCarImages: parsed.showCarImages !== false,
            autoPayTaxes: parsed.autoPayTaxes !== false,
            centralBankRate: sanitizeBaseRate(parsed.centralBankRate),
            cashLoans: sanitizeCashLoans(parsed.cashLoans),
            depositos: sanitizeDepositos(parsed.depositos),
            ...sanitizeFinancialStaff(parsed),
            reksadanaHoldings: sanitizeHoldings(parsed.reksadanaHoldings),
            ptUpgradedDay: Number.isFinite(parsed.ptUpgradedDay) ? parsed.ptUpgradedDay : undefined,
            financeDaily: sanitizeFinanceDaily(parsed.financeDaily),
            cashflow: readCashflow(parsed),
            crashRecoveries: sanitizeCrashRecoveries(parsed.crashRecoveries),
            financeCursor: typeof parsed.financeCursor === 'string' ? parsed.financeCursor : undefined,
            bankruptcyPromptDismissed: parsed.bankruptcyPromptDismissed === true,
            lastCharityEventDay: Number.isFinite(parsed.lastCharityEventDay) ? parsed.lastCharityEventDay : undefined,
            viralBoostUntilDay: Number.isFinite(parsed.viralBoostUntilDay) ? parsed.viralBoostUntilDay : undefined,
            lastBribeDay: Number.isFinite(parsed.lastBribeDay) ? parsed.lastBribeDay : undefined,
            scandalUntilDay: Number.isFinite(parsed.scandalUntilDay) ? parsed.scandalUntilDay : undefined,
            hasCsrTaxCredit: parsed.hasCsrTaxCredit === true,
            tipsEnabled: typeof parsed.tipsEnabled === 'boolean' ? parsed.tipsEnabled : true,
            // Saves from before the tutorial existed belong to players who already know the game
            tutorialSeen: typeof parsed.tutorialSeen === 'boolean' ? parsed.tutorialSeen : true,
            dismissedTips: Array.isArray(parsed.dismissedTips) ? parsed.dismissedTips : [],
          });
          return { ok: true };
        } catch {
          return { ok: false, error: 'Malformed JSON save file.' };
        }
      },

      resetGame: () => {
        resetMoneyCheats();
        set(createInitialState());
      },

      takeWorkingCapitalLoan: (bankId, tenorMonths) => {
        const state = get();
        const bank = getBank(bankId);
        if (!bank) return { ok: false, error: 'Unknown bank.' };
        if (isScandalActive(state.scandalUntilDay, getCurrentDay(state.totalHoursElapsed))) {
          return { ok: false, error: 'Credit frozen during the Public Scandal: banks will not approve new loans.' };
        }
        if (!isBankUnlocked(bank, state.reputation)) {
          return { ok: false, error: `${bank.name} needs ${bank.minReputation}% reputation (yours is ${Math.round(state.reputation)}%).` };
        }
        if (state.cashLoans.some((l) => l.bankId === bank.id)) {
          return { ok: false, error: `You already have a working-capital loan from ${bank.name}.` };
        }
        if (![12, 24, 36].includes(tenorMonths)) return { ok: false, error: 'Working capital runs for 12, 24 or 36 months.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        const loan = createCashLoan(bank, tenorMonths, state.centralBankRate, day, `cash-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, getBackToBackDiscount(state.legalEntity, state.depositos, bank.id));
        set({
          cash: state.cash + loan.principal,
          cashLoans: [...state.cashLoans, loan],
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'income',
              category: 'loan_proceeds',
              description: `Working-capital loan from ${bank.name}: ${tenorMonths} months at ${(loan.annualInterestRate * 100).toFixed(2)}%`,
              amount: loan.principal,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true };
      },

      payoffSingleLoan: (loanId, kind) => {
        const state = get();
        const loan = kind === 'vehicle' ? state.loans.find((l) => l.id === loanId) : state.cashLoans.find((l) => l.id === loanId);
        if (!loan) return { ok: false, error: 'This loan is already settled.' };
        const quote = getEarlyPayoffQuote(loan);
        if (state.cash < quote.total) return { ok: false, error: 'Not enough cash to settle this loan.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        const bankName = getBank(loan.bankId)?.name;
        const spec =
          kind === 'vehicle'
            ? getCatalogItem(state.fleet.find((v) => v.uid === (loan as VehicleLoan).vehicleUid)?.catalogId ?? '')
            : undefined;
        set({
          cash: state.cash - quote.total,
          loans: kind === 'vehicle' ? state.loans.filter((l) => l.id !== loanId) : state.loans,
          cashLoans: kind === 'cash' ? state.cashLoans.filter((l) => l.id !== loanId) : state.cashLoans,
          fleet: kind === 'vehicle' ? state.fleet.map((v) => (v.loanId === loanId ? { ...v, loanId: undefined } : v)) : state.fleet,
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'expense',
              category: 'installment',
              description: `Early payoff${bankName ? ` · ${bankName}` : ''}: ${kind === 'vehicle' ? (spec ? `${spec.brand} ${spec.model}` : 'vehicle loan') : 'working-capital loan'} (owed ${Math.round(quote.remaining).toLocaleString('id-ID')} + ${Math.round(EARLY_PAYOFF_FEE_RATE * 100)}% fee)`,
              amount: quote.total,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true, total: quote.total };
      },

      payoffAllLoans: () => {
        const state = get();
        const count = state.loans.length + state.cashLoans.length;
        if (count === 0) return { ok: false, error: 'You have no loans to pay off.' };
        const total = [...state.loans, ...state.cashLoans].reduce((sum, l) => sum + getEarlyPayoffQuote(l).total, 0);
        if (state.cash < total) return { ok: false, error: 'Not enough cash to settle every loan.' };
        const day = getCurrentDay(state.totalHoursElapsed);
        set({
          cash: state.cash - total,
          loans: [],
          cashLoans: [],
          fleet: state.fleet.map((v) => (v.loanId ? { ...v, loanId: undefined } : v)),
          ledger: [
            {
              id: `led-${day}-${Math.random().toString(36).slice(2, 8)}`,
              day,
              type: 'expense',
              category: 'installment',
              description: `Early payoff of all loans (${count}), including the ${Math.round(EARLY_PAYOFF_FEE_RATE * 100)}% fee`,
              amount: total,
            } satisfies LedgerEntry,
            ...state.ledger,
          ].slice(0, 200),
        });
        return { ok: true, total, count };
      },

      dismissBankruptcyPrompt: () => set({ bankruptcyPromptDismissed: true }),
    }),
    {
      name: 'rent-car-manager-save-v1',
      storage: createJSONStorage(() => createDebouncedLocalStorage()),
      // Saves written before a field existed get its default instead of undefined
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<GameState>;
        return {
          ...current,
          ...saved,
          speed: isMergedSpeed(saved.speed) ? 4 : (saved.speed ?? current.speed),
          upgrades: sanitizeUpgrades(saved.upgrades),
          garages: sanitizeGarages(saved.garages),
          ...reputationFields(getReputationBook(sanitizeReputation(saved as Record<string, unknown>))),
          fleet: Array.isArray(saved.fleet) ? saved.fleet.map(migrateOverhaulFields) : current.fleet,
          requests: Array.isArray(saved.requests) ? migrateRequests(saved.requests) : [],
          activityLog: Array.isArray(saved.activityLog) ? saved.activityLog : [],
          vipBookings: Array.isArray(saved.vipBookings) ? saved.vipBookings : [],
          legalCases: Array.isArray(saved.legalCases) ? saved.legalCases : [],
          hqCityId: typeof saved.hqCityId === 'string' && getCity(saved.hqCityId) ? saved.hqCityId : null,
          starterCarPending: persisted ? readStarterPending(saved) : current.starterCarPending,
          legalEntity: sanitizeLegalEntity(saved.legalEntity),
          language: saved.language === 'id' ? 'id' : 'en',
          showCarImages: saved.showCarImages !== false,
          autoPayTaxes: saved.autoPayTaxes !== false,
          centralBankRate: sanitizeBaseRate(saved.centralBankRate),
          cashLoans: sanitizeCashLoans(saved.cashLoans),
          depositos: sanitizeDepositos(saved.depositos),
          ...sanitizeFinancialStaff(saved),
          reksadanaHoldings: sanitizeHoldings(saved.reksadanaHoldings),
          ptUpgradedDay: Number.isFinite(saved.ptUpgradedDay) ? saved.ptUpgradedDay : undefined,
          financeDaily: sanitizeFinanceDaily(saved.financeDaily),
          cashflow: persisted ? readCashflow(saved) : current.cashflow,
          crashRecoveries: sanitizeCrashRecoveries(saved.crashRecoveries),
          financeCursor: typeof saved.financeCursor === 'string' ? saved.financeCursor : undefined,
          bankruptcyPromptDismissed: saved.bankruptcyPromptDismissed === true,
          lastCharityEventDay: Number.isFinite(saved.lastCharityEventDay) ? saved.lastCharityEventDay : undefined,
          viralBoostUntilDay: Number.isFinite(saved.viralBoostUntilDay) ? saved.viralBoostUntilDay : undefined,
          lastBribeDay: Number.isFinite(saved.lastBribeDay) ? saved.lastBribeDay : undefined,
          scandalUntilDay: Number.isFinite(saved.scandalUntilDay) ? saved.scandalUntilDay : undefined,
          hasCsrTaxCredit: saved.hasCsrTaxCredit === true,
        };
      },
      partialize: (state) => ({
        cash: state.cash,
        reputation: state.reputation,
        b2cReputation: state.b2cReputation,
        b2bReputation: state.b2bReputation,
        b2cTripsCompleted: state.b2cTripsCompleted,
        b2bTripsCompleted: state.b2bTripsCompleted,
        totalHoursElapsed: state.totalHoursElapsed,
        speed: state.speed,
        autoPauseOnEvents: state.autoPauseOnEvents,
        eventFrequency: state.eventFrequency,
        marketEvents: state.marketEvents,
        usedListings: state.usedListings,
        refurbListings: state.refurbListings,
        refurbRefreshAtHour: state.refurbRefreshAtHour,
        garages: state.garages,
        parkingGraceUntilDay: state.parkingGraceUntilDay,
        fleet: state.fleet,
        requests: state.requests,
        loans: state.loans,
        ledger: state.ledger,
        companyName: state.companyName,
        companyColor: state.companyColor,
        upgrades: state.upgrades,
        activityLog: state.activityLog,
        vipBookings: state.vipBookings,
        legalCases: state.legalCases,
        hqCityId: state.hqCityId,
        starterCarPending: state.starterCarPending,
        appliedServerEvents: state.appliedServerEvents,
        legalEntity: state.legalEntity,
        language: state.language,
        showCarImages: state.showCarImages,
        autoPayTaxes: state.autoPayTaxes,
        centralBankRate: state.centralBankRate,
        cashLoans: state.cashLoans,
        depositos: state.depositos,
        financeOfficeLevel: state.financeOfficeLevel,
        financialManagerAutoInvest: state.financialManagerAutoInvest,
        financialManagerInvestLimit: state.financialManagerInvestLimit,
        financialManager: state.financialManager,
        financialManagerCandidates: state.financialManagerCandidates,
        financialManagerRefreshDay: state.financialManagerRefreshDay,
        financialManagerRerolls: state.financialManagerRerolls,
        financialRecoveries: state.financialRecoveries,
        reksadanaHoldings: state.reksadanaHoldings,
        ptUpgradedDay: state.ptUpgradedDay,
        financeDaily: state.financeDaily,
        cashflow: state.cashflow,
        crashRecoveries: state.crashRecoveries,
        financeCursor: state.financeCursor,
        bankruptcyPromptDismissed: state.bankruptcyPromptDismissed,
        lastCharityEventDay: state.lastCharityEventDay,
        viralBoostUntilDay: state.viralBoostUntilDay,
        lastBribeDay: state.lastBribeDay,
        scandalUntilDay: state.scandalUntilDay,
        hasCsrTaxCredit: state.hasCsrTaxCredit,
        tipsEnabled: state.tipsEnabled,
        tutorialSeen: state.tutorialSeen,
        dismissedTips: state.dismissedTips,
      }),
    }
  )
);

/*
 * Every ledger line written by an action is added to the cashflow history here, so no action has to.
 * The clock tick, loading a save and a new game set the history themselves.
 */
useGameStore.subscribe((state, prev) => {
  if (state.ledger === prev.ledger || state.cashflow !== prev.cashflow) return;
  const known = new Set(prev.ledger);
  const added = state.ledger.filter((e) => !known.has(e));
  if (added.length) useGameStore.setState({ cashflow: recordCashflow(prev.cashflow, added, getCurrentDay(state.totalHoursElapsed)) });
});

/* Any change to the fleet or garages (a purchase, a loaded save, a new HQ) places cars and refreshes their parking */
const keepGaragesInStep = () => {
  const patch = syncGarages(useGameStore.getState());
  if (patch) useGameStore.setState(patch);
};
useGameStore.subscribe((state, prev) => {
  if (state.fleet !== prev.fleet || state.garages !== prev.garages || state.hqCityId !== prev.hqCityId || state.upgrades !== prev.upgrades) keepGaragesInStep();
});
keepGaragesInStep();

/* Money cheats wrap every player action, so no price or cash check needs to know about them */
const CHEAT_UNWRAPPED = /^(cheat|tick$|getSaleQuote$|exportSaveJson$|resetGame$)/;
let cheatDepth = 0;

const withMoneyCheats = <T,>(run: () => T): T => {
  const { infiniteMoney, freeEverything } = useCheatStore.getState();
  if ((!infiniteMoney && !freeEverything) || cheatDepth > 0) return run();
  const before = useGameStore.getState();
  cheatDepth++;
  if (freeEverything) useGameStore.setState({ cash: before.cash + CHEAT_BUFFER });
  try {
    return run();
  } finally {
    cheatDepth--;
    const after = useGameStore.getState();
    const cash = infiniteMoney ? CHEAT_CASH : Math.max(before.cash, after.cash - CHEAT_BUFFER + newExpenses(before.ledger, after.ledger));
    if (after.cash !== cash) useGameStore.setState({ cash });
  }
};

/** A loaded save brings its own real balance, which is what switching Infinite money off must return */
const rememberImportedBalance = () => {
  const { cash } = useGameStore.getState();
  if (useCheatStore.getState().infiniteMoney && cash !== CHEAT_CASH) useCheatStore.setState({ balanceBefore: cash });
};

useGameStore.setState(
  Object.fromEntries(
    Object.entries(useGameStore.getState())
      .filter(([name, value]) => typeof value === 'function' && !CHEAT_UNWRAPPED.test(name) && name !== 'importSaveJson')
      .map(([name, action]) => [name, (...args: unknown[]) => withMoneyCheats(() => (action as (...a: unknown[]) => unknown)(...args))])
  ) as Partial<GameStore>
);

const importSave = useGameStore.getState().importSaveJson;
useGameStore.setState({
  importSaveJson: (rawJson) => {
    const result = importSave(rawJson);
    if (result.ok) {
      rememberImportedBalance();
      if (useCheatStore.getState().infiniteMoney) useGameStore.setState({ cash: CHEAT_CASH });
    }
    return result;
  },
});
