import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  PaintBucket,
  BadgeDollarSign,
  Calculator,
  Car,
  Fuel,
  Gauge,
  Store,
  Tag,
  Zap,
  Settings2,
  Users,
  X,
} from 'lucide-react';
import {
  calculateMonthlyInstallment,
  calculateRepaintCost,
  BODY_DESCRIPTION,
  getTier,
  is4x4,
  getCity,
  BODY_LABEL,
  getRoutineServiceBase,
  BODY_ORDER,
  getCatalogItem,
  getListingPaintId,
  getPaintColor,
  getEnergyUnit,
  getFuelPrices,
  getTankCapacity,
  BANKS,
  CENTRAL_BANK,
  getBank,
  getBankRate,
  getGenerationRateMult,
  getBackToBackDiscount,
  isBankUnlocked,
  VEHICLE_CATALOG,
  NEW_CAR_CATALOG,
} from '../engine/simulation';
import { formatDuration } from '../utils/time';
import { useBudget } from '../store/useBudget';
import { useGameStore } from '../store/useGameStore';
import { ColorSwatch } from './ColorSwatch';
import { showToast } from '../utils/toast';
import { InfoTip } from './InfoTip';
import { CarIllustration } from './CarIllustration';
import { NoTranslate } from './NoTranslate';
import { PowertrainBadge, PowertrainPerks } from './PowertrainBadge';
import { getPowertrainType } from '../data/legalConfig';
import { useT } from '../i18n/useT';
import { TierBadge } from './TierBadge';
import { FlipCard } from './FlipCard';
import { CardTelemetry } from './CardTelemetry';
import { REFURB, OLDER_GEN_RATE_CUT, MAX_FULL_OVERHAULS } from '../data/legalConfig';
import { BadgeCheck } from 'lucide-react';
import { CommercialInfo, CommercialLockBadge, commercialLock } from './CommercialInfo';
import { matchesCarSearch } from '../utils/carSearch';
import { Search } from 'lucide-react';
import type { OwnedVehicle, UsedCarListing, VehicleCatalogItem, VehicleCategory, VehicleSubCategory } from '../types/game';

type SortKey = 'default' | 'priceAsc' | 'priceDesc' | 'rate' | 'efficiency' | 'year' | 'seats' | 'payback' | 'condition' | 'mileage';
const TIER_FILTER_LABEL = { all: 'All Tiers', standard: 'Standard', premium: 'Premium', special: 'Special' } as const;

const SORT_LABEL: Record<SortKey, string> = {
  default: 'Default',
  priceAsc: 'Price: Low → High',
  priceDesc: 'Price: High → Low',
  rate: 'Base Daily Rate',
  efficiency: 'Fuel / Energy Efficiency',
  year: 'Newest first',
  seats: 'Most seats',
  payback: 'Fastest payback',
  condition: 'Best condition (used)',
  mileage: 'Lowest mileage (used)',
};

type PowertrainFilter = 'all' | 'ice' | 'hev' | 'ev';
const POWERTRAIN_FILTER_LABEL: Record<PowertrainFilter, string> = { all: 'All', ice: 'ICE', hev: 'HEV', ev: 'EV' };
/** Plug-in hybrids sit with the hybrids */
const getPowertrainGroup = (car: VehicleCatalogItem): Exclude<PowertrainFilter, 'all'> => {
  const type = getPowertrainType(car);
  return type === 'phev' ? 'hev' : type;
};

type SeatFilter = 'all' | 'small' | 'five' | 'family' | 'group';
const SEAT_FILTERS: Record<SeatFilter, { label: string; min: number; max: number }> = {
  all: { label: 'All', min: 0, max: Infinity },
  small: { label: '2–4 seats', min: 0, max: 4 },
  five: { label: '5 seats', min: 5, max: 5 },
  family: { label: '6–7 seats', min: 6, max: 7 },
  group: { label: '8+ seats', min: 8, max: Infinity },
};
type GearFilter = 'all' | VehicleCatalogItem['transmission'];
const GEAR_LABEL: Record<GearFilter, string> = { all: 'All', AT: 'Automatic', MT: 'Manual' };
type LegalityFilter = 'all' | 'atpm' | 'non-atpm';
const LEGALITY_LABEL: Record<LegalityFilter, string> = { all: 'All', atpm: 'ATPM (official)', 'non-atpm': 'Non-ATPM (import)' };

const filterSelectClass = 'rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-slate-100 focus:border-sky-500 focus:outline-none';

function FilterSelect<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: Array<[T, string]>; onChange: (v: T) => void }) {
  const t = useT();
  return (
    <label className="flex items-center gap-1.5">
      {t(label)}
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className={filterSelectClass}>
        {options.map(([key, text]) => (
          <option key={key} value={key}>
            {t(text)}
          </option>
        ))}
      </select>
    </label>
  );
}

type TenorOption = 12 | 24 | 36 | 48 | 60;
const TENOR_OPTIONS: TenorOption[] = [12, 24, 36, 48, 60];
const DP_PRESETS = [20, 30, 40, 50, 60];

/** New-car cards added at a time */
const CARD_BATCH = 18;

const formatIDR = (amount: number): string =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);

export const DealershipView: React.FC = () => {
  const t = useT();
  const reputation = useGameStore((s) => s.reputation);
  const centralBankRate = useGameStore((s) => s.centralBankRate);
  const cash = useBudget();
  const companyColor = useGameStore((s) => s.companyColor);
  const hqCityId = useGameStore((s) => s.hqCityId);
  const marketEvents = useGameStore((s) => s.marketEvents);
  const fuelPrices = useMemo(() => getFuelPrices(marketEvents), [marketEvents]);
  const fleet = useGameStore((s) => s.fleet);
  const buyVehicleCash = useGameStore((s) => s.buyVehicleCash);
  const buyVehicleInstallment = useGameStore((s) => s.buyVehicleInstallment);
  const buyUsedCash = useGameStore((s) => s.buyUsedCash);
  const buyUsedInstallment = useGameStore((s) => s.buyUsedInstallment);
  const usedListings = useGameStore((s) => s.usedListings);
  const now = useGameStore((s) => s.totalHoursElapsed);
  const [marketTab, setMarketTab] = useState<'new' | 'used' | 'refurb'>('new');
  const refurbListings = useGameStore((s) => s.refurbListings);
  const ensureRefurbStock = useGameStore((s) => s.ensureRefurbStock);
  useEffect(() => {
    if (marketTab === 'refurb') ensureRefurbStock();
  }, [marketTab, ensureRefurbStock]);
  /** The listings on whichever second-hand tab is open */
  const lot = (marketTab === 'refurb' ? refurbListings : usedListings) ?? [];
  /** Set when the financing calculator is open for a used listing instead of a new car */
  const [financingListing, setFinancingListing] = useState<UsedCarListing | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<'all' | VehicleCategory>('all');
  const [tierFilter, setTierFilter] = useState<'all' | VehicleSubCategory>('all');
  const [only4x4, setOnly4x4] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('default');
  const [search, setSearch] = useState('');
  const [fuelFilter, setFuelFilter] = useState<'all' | VehicleCatalogItem['fuelType']>('all');
  const [powertrainFilter, setPowertrainFilter] = useState<PowertrainFilter>('all');
  const [seatFilter, setSeatFilter] = useState<SeatFilter>('all');
  const [gearFilter, setGearFilter] = useState<GearFilter>('all');
  const [legalityFilter, setLegalityFilter] = useState<LegalityFilter>('all');
  const [financingCar, setFinancingCar] = useState<VehicleCatalogItem | null>(null);
  const [dpPercent, setDpPercent] = useState<number>(30);
  const [bankId, setBankId] = useState<string>(BANKS[0].id);
  const [tenorMonths, setTenorMonths] = useState<TenorOption>(36);
  const notify = (type: 'ok' | 'err', text: string) => showToast(type, text);

  /** Smaller comes first, so "highest first" orders are negated */
  const carSortValue = (car: VehicleCatalogItem, price = car.buyPrice, listing?: UsedCarListing): number => {
    switch (sortKey) {
      case 'priceAsc': return price;
      case 'priceDesc': return -price;
      case 'rate': return -car.baseDailyRate;
      case 'efficiency': return -car.fuelConsumptionKmPerLiter;
      case 'year': return -(listing?.modelYear ?? car.year);
      case 'seats': return -car.seats;
      case 'payback': return price / Math.max(1, car.baseDailyRate);
      case 'condition': return -(listing?.condition ?? 100);
      case 'mileage': return listing?.odometerKm ?? 0;
      default: return 0;
    }
  };
  const matchesFilters = (car: VehicleCatalogItem) =>
    matchesCarSearch(car, search, t) &&
    (categoryFilter === 'all' || car.category === categoryFilter) &&
    (tierFilter === 'all' || getTier(car) === tierFilter) &&
    (!only4x4 || is4x4(car)) &&
    (powertrainFilter === 'all' || getPowertrainGroup(car) === powertrainFilter) &&
    (fuelFilter === 'all' || car.fuelType === fuelFilter) &&
    car.seats >= SEAT_FILTERS[seatFilter].min &&
    car.seats <= SEAT_FILTERS[seatFilter].max &&
    (gearFilter === 'all' || car.transmission === gearFilter) &&
    (legalityFilter === 'all' || Boolean(car.isNonAtpm) === (legalityFilter === 'non-atpm'));
  const isFiltered =
    search !== '' || categoryFilter !== 'all' || tierFilter !== 'all' || only4x4 || fuelFilter !== 'all' || powertrainFilter !== 'all' || seatFilter !== 'all' || gearFilter !== 'all' || legalityFilter !== 'all';
  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setSortKey('default');
    setFuelFilter('all');
    setPowertrainFilter('all');
    setSeatFilter('all');
    setGearFilter('all');
    setLegalityFilter('all');
    setTierFilter('all');
    setOnly4x4(false);
  };
  // Condition and mileage only exist on used cars
  if (marketTab === 'new' && (sortKey === 'condition' || sortKey === 'mileage')) setSortKey('default');

  const filteredCars = NEW_CAR_CATALOG.filter(matchesFilters);

  // Hundreds of cards at once make the tab stall, so new cars are built in batches as the player scrolls
  const [shownCount, setShownCount] = useState(CARD_BATCH);
  const moreRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const marker = moreRef.current;
    if (!marker) return;
    const watcher = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setShownCount((n) => n + CARD_BATCH),
      { rootMargin: '800px' }
    );
    watcher.observe(marker);
    return () => watcher.disconnect();
  }, [shownCount, marketTab, filteredCars.length]);
  if (sortKey !== 'default') filteredCars.sort((a, b) => carSortValue(a) - carSortValue(b));

  // The guided tour points at an affordable automatic as the first car to buy
  const starterIndex = Math.max(
    0,
    filteredCars.findIndex((c) => c.transmission === 'AT' && c.buyPrice <= 250_000_000)
  );

  const getOwnedCount = (catalogId: string): number =>
    fleet.filter((v) => v.catalogId === catalogId).length;

  const handleCashBuy = (car: VehicleCatalogItem) => {
    const res = buyVehicleCash(car.id);
    if (!res.ok) {
      notify('err', res.error ?? t('Failed to purchase vehicle.'));
    } else {
      notify('ok', `${t('Purchased')} ${car.brand} ${car.model} ${t('in cash.')}`);
    }
  };

  const openFinancingModal = (car: VehicleCatalogItem, listing: UsedCarListing | null = null) => {
    setFinancingCar(car);
    setFinancingListing(listing);
    // Start on the cheapest bank this company qualifies for
    const best =
      [...BANKS].filter((b) => isBankUnlocked(b, reputation)).sort((a, b) => a.rateSpread - b.rateSpread)[0] ?? BANKS[0];
    setBankId(best.id);
    setDpPercent(Math.max(30, best.minDownPaymentPercent));
    setTenorMonths(Math.min(36, best.maxTenorMonths) as TenorOption);
    // 36 is also the refurbished cap, so the opening choice is always allowed
  };

  const pickBank = (id: string) => {
    const b = getBank(id);
    if (!b) return;
    setBankId(id);
    setDpPercent((p) => Math.max(p, b.minDownPaymentPercent));
    setTenorMonths((m) => (m > b.maxTenorMonths ? (b.maxTenorMonths as TenorOption) : m));
  };

  const handleConfirmFinancing = (respray = false) => {
    if (!financingCar) return;
    const res = financingListing
      ? buyUsedInstallment(financingListing.id, bankId, dpPercent, tenorMonths, respray)
      : buyVehicleInstallment(financingCar.id, bankId, dpPercent, tenorMonths);
    if (!res.ok) {
      notify('err', res.error ?? t('Failed to process installment financing.'));
    } else {
      notify(
        'ok',
        `${t('Financed')} ${financingListing ? `${financingListing.isRefurbished ? t('refurbished') : t('used')} ` : ''}${financingCar.brand} ${financingCar.model} (${tenorMonths} ${t('mo tenor')}).${respray ? ` ${t('In the paint booth for 24 hours.')}` : ''}`
      );
      setFinancingCar(null);
      setFinancingListing(null);
    }
  };

  const financedPrice = financingListing?.price ?? financingCar?.buyPrice ?? 0;
  const selectedBank = getBank(bankId) ?? BANKS[0];
  const depositos = useGameStore((s) => s.depositos);
  const entityNow = useGameStore((s) => s.legalEntity);
  const financingKind = financingListing?.isRefurbished ? ('refurbished' as const) : !!financingListing;
  const tenorCap = financingListing?.isRefurbished ? REFURB.maxTenorMonths : Infinity;
  const financedRate = getBankRate(selectedBank, centralBankRate, financingKind, getBackToBackDiscount(entityNow, depositos, selectedBank.id));
  const financedDailyRate = financingCar
    ? financingCar.baseDailyRate * (1 - (financingListing?.payoutCut ?? 0)) * getGenerationRateMult(financingCar, financingListing?.isRefurbished)
    : 0;
  const loanPreview = financingCar
    ? calculateMonthlyInstallment(financedPrice, dpPercent, tenorMonths, financedRate)
    : null;

  // Used cars arrive in their own paint; matching the livery is an optional Garage job
  const financingRepaint =
    financingListing && financingCar && getListingPaintId(financingListing) !== companyColor
      ? calculateRepaintCost(financingCar)
      : 0;

  const closeFinancing = () => {
    setFinancingCar(null);
    setFinancingListing(null);
  };

  const handleUsedCashBuy = (listing: UsedCarListing, car: VehicleCatalogItem, respray = false) => {
    const res = buyUsedCash(listing.id, respray);
    if (!res.ok) notify('err', res.error ?? t('Failed to purchase used car.'));
    else notify('ok', `${listing.isRefurbished ? t('Bought refurbished') : t('Bought used')} ${car.brand} ${car.model} ${listing.modelYear} (${listing.plateNumber}).${respray ? ` ${t('In the paint booth for 24 hours.')}` : ''}`);
  };

  const visibleListings = lot
    .filter((l) => {
      const car = getCatalogItem(l.catalogId);
      return car && matchesFilters(car);
    })
    .sort((a, b) => {
      if (sortKey === 'default') return a.price - b.price;
      const ca = getCatalogItem(a.catalogId)!;
      const cb = getCatalogItem(b.catalogId)!;
      return carSortValue(ca, a.price, a) - carSortValue(cb, b.price, b);
    });

  /** A car on sale as the unit that would arrive, for the telemetry on the back of its card */
  const previewUnit = (car: VehicleCatalogItem, listing?: UsedCarListing): OwnedVehicle => ({
    uid: `preview-${listing?.id ?? car.id}`,
    catalogId: car.id,
    plateNumber: listing?.plateNumber ?? '',
    odometerKm: listing?.odometerKm ?? 0,
    condition: listing?.condition ?? 100,
    fuelLevel: listing?.fuelLevel ?? 100,
    status: 'idle',
    isUsed: Boolean(listing),
    ageYearsAtPurchase: listing?.ageYears ?? 0,
    usedPayoutCut: listing?.payoutCut,
    registeredCityId: listing?.registeredCityId ?? hqCityId ?? undefined,
    ...(listing?.isRefurbished ? { isRefurbished: true, overhaulCount: 1, lastOverhaulKm: listing.odometerKm } : {}),
  });

  return (
    <div className="space-y-5">
      {/* Search, Header & Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative basis-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('Search brand, model, type, tier, powertrain or drive')}
            aria-label={t('Search vehicles')}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2 pl-9 pr-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              aria-label={t('Clear search')}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-slate-400 hover:text-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="basis-full">
          <div data-tour="dealer-toggle" className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-900 p-1" role="tablist">
            <button
              role="tab"
              data-tour="dealer-new-tab"
              aria-selected={marketTab === 'new'}
              onClick={() => setMarketTab('new')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold transition ${
                marketTab === 'new' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Car className="h-4 w-4" />
              {t('New Cars (')}{NEW_CAR_CATALOG.length})
            </button>
            <button
              role="tab"
              data-tour="dealer-used-tab"
              aria-selected={marketTab === 'used'}
              onClick={() => setMarketTab('used')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold transition ${
                marketTab === 'used' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Store className="h-4 w-4" />
              {t('Used Cars (')}{usedListings?.length ?? 0})
            </button>
            <button
              role="tab"
              data-tour="dealer-refurb-tab"
              aria-selected={marketTab === 'refurb'}
              onClick={() => setMarketTab('refurb')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold transition ${
                marketTab === 'refurb' ? 'bg-teal-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <BadgeCheck className="h-4 w-4" />
              {t('Certified Refurbished')} (<NoTranslate>{refurbListings?.length ?? 0}</NoTranslate>)
            </button>
          </div>
          {/* All three descriptions share one cell, so the row is as tall as the longest and nothing below moves */}
          <div className="mt-1.5 grid text-xs text-slate-400">
            <p className={`[grid-area:1/1] ${marketTab === 'new' ? '' : 'invisible'}`}>
              {t('Factory-new units: full rental rates. Cash or 12–60 month bank financing, rates follow')}{' '}
              <NoTranslate>
                {CENTRAL_BANK.name} ({(centralBankRate * 100).toFixed(2)}%)
              </NoTranslate>
              .
            </p>
            <p className={`[grid-area:1/1] ${marketTab === 'used' ? '' : 'invisible'}`}>
              {t('Cheaper second-hand units with wear. Customers pay 5–20% less for used cars, and older units wear faster. Bank financing costs 3% more than for new cars.')}
            </p>
            <p className={`[grid-area:1/1] ${marketTab === 'refurb' ? '' : 'invisible'}`}>
              {t('Overhauled 2018–2022 models and recent fleet returns, with one full overhaul left. Loans up to 36 months at 1.5% over new-car rates. The whole stock changes every 3 days.')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', ...BODY_ORDER] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition ${
                categoryFilter === cat
                  ? 'bg-sky-600 text-white'
                  : 'border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {cat === 'all' ? t('All') : t(BODY_LABEL[cat])}
            </button>
          ))}
        </div>
        <div className="flex basis-full flex-wrap items-center gap-1.5 text-xs text-slate-400" role="group" aria-label={t('Tier')}>
          <span className="mr-0.5">{t('Tier')}</span>
          {(['all', 'standard', 'premium', 'special'] as const).map((tier) => (
            <button
              key={tier}
              onClick={() => setTierFilter(tier)}
              aria-pressed={tierFilter === tier}
              className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                tierFilter === tier ? 'bg-amber-500 text-slate-950' : 'border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t(TIER_FILTER_LABEL[tier])}
            </button>
          ))}
          <button
            onClick={() => setOnly4x4((v) => !v)}
            aria-pressed={only4x4}
            className={`ml-2 rounded-lg px-3 py-1.5 font-semibold transition ${
              only4x4 ? 'bg-emerald-600 text-white' : 'border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {t('4x4 only')}
          </button>
        </div>
        <div className="flex basis-full flex-wrap items-center gap-1.5 text-xs text-slate-400" role="group" aria-label={t('Powertrain')}>
          <span className="mr-0.5">{t('Powertrain')}</span>
          {(Object.keys(POWERTRAIN_FILTER_LABEL) as PowertrainFilter[]).map((type) => (
            <button
              key={type}
              onClick={() => {
                setPowertrainFilter(type);
                // A grade picked earlier could rule out every car of the new type
                setFuelFilter('all');
              }}
              aria-pressed={powertrainFilter === type}
              className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                powertrainFilter === type ? 'bg-emerald-600 text-white' : 'border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t(POWERTRAIN_FILTER_LABEL[type])}
            </button>
          ))}
        </div>
        <div className="flex basis-full flex-wrap items-center gap-2 text-xs text-slate-400">
          <label className="flex items-center gap-1.5">
            {t('Sort by')}
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-slate-100 focus:border-sky-500 focus:outline-none"
            >
              {(Object.keys(SORT_LABEL) as SortKey[])
                .filter((k) => marketTab === 'used' || (k !== 'condition' && k !== 'mileage'))
                .map((k) => (
                  <option key={k} value={k}>
                    {t(SORT_LABEL[k])}
                  </option>
                ))}
            </select>
          </label>
          <label className="flex items-center gap-1.5">
            {t('Fuel grade')}
            <select
              value={fuelFilter}
              onChange={(e) => setFuelFilter(e.target.value as typeof fuelFilter)}
              className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-slate-100 focus:border-sky-500 focus:outline-none"
            >
              <option value="all">{t('All')}</option>
              {Array.from(new Set(VEHICLE_CATALOG.filter((c) => powertrainFilter === 'all' || getPowertrainGroup(c) === powertrainFilter).map((c) => c.fuelType))).map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </label>
          <FilterSelect label="Seats" value={seatFilter} onChange={setSeatFilter} options={(Object.keys(SEAT_FILTERS) as SeatFilter[]).map((k) => [k, SEAT_FILTERS[k].label])} />
          <FilterSelect label="Transmission" value={gearFilter} onChange={setGearFilter} options={Object.entries(GEAR_LABEL) as Array<[GearFilter, string]>} />
          <FilterSelect label="Legality" value={legalityFilter} onChange={setLegalityFilter} options={Object.entries(LEGALITY_LABEL) as Array<[LegalityFilter, string]>} />
          {(sortKey !== 'default' || isFiltered) && (
            <button onClick={resetFilters} className="text-sky-400 hover:underline">
              {t('Reset')}
            </button>
          )}
        </div>
        {categoryFilter !== 'all' && (
          <p className="basis-full text-xs text-slate-400">
            <strong className="text-slate-300">{t(BODY_LABEL[categoryFilter])}:</strong> {t(BODY_DESCRIPTION[categoryFilter])}
          </p>
        )}
      </div>

      {marketTab === 'new' && (
        <>
      {filteredCars.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-8 text-center">
          <p className="text-sm text-slate-300">{t('No vehicles match your filters')}</p>
          <button onClick={resetFilters} className="mt-3 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500">
              {t('Reset Filters')}
            </button>
        </div>
      )}
      {/* Vehicle Catalog Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredCars.slice(0, Math.max(shownCount, starterIndex + 1)).map((car, carIndex) => {
          const ownedCount = getOwnedCount(car.id);
          const lockedFor = commercialLock(entityNow, car);
          const canAffordCash = cash >= car.buyPrice && !lockedFor;
          const minDownPayment = Math.round(car.buyPrice * 0.2);
          const canAffordMinDp = cash >= minDownPayment && !lockedFor;
          const roiDays = Math.ceil(car.buyPrice / Math.max(1, car.baseDailyRate));

          return (
            <FlipCard
              key={car.id}
              data-tour={carIndex === starterIndex ? 'dealer-new-card' : undefined}
              back={() => <CardTelemetry spec={car} vehicle={previewUnit(car)} />}
              className="stub-card stub-tilt lift-card flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-4 shadow-sm"
            >
              <div>
                <CarIllustration spec={car} paintColor={companyColor} className="mb-3" />
                {/* Top Title & Owned Badge */}
                <div className="stub-head flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded bg-indigo-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                      {t(BODY_LABEL[car.category])} · {car.year}
                    </span>{' '}
                    <PowertrainBadge spec={car} /> <TierBadge spec={car} />
                    <h3 className="mt-1.5 text-base font-bold text-slate-100">
                      <NoTranslate>{car.brand}</NoTranslate> <NoTranslate>{car.model}</NoTranslate>
                    </h3>
                    <p className="text-xs text-slate-400">{car.trim}</p>
                  </div>

                  {ownedCount > 0 && (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                      {t('Owned:')}{' '}{ownedCount}
                    </span>
                  )}
                </div>

                {/* Spec Grid */}
                <div className="stub-mono mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-950/60 p-2.5 text-xs text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    <span>{car.seats}{' '}{t('Seats')}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Settings2 className="h-3.5 w-3.5 text-slate-400" />
                    <span>{car.transmission === 'AT' ? t('Automatic') : t('Manual')}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {car.fuelType === 'Electric' ? (
                      <Zap className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Fuel className="h-3.5 w-3.5 text-slate-400" />
                    )}
                    <span>
                      {car.fuelType} · {getTankCapacity(car).toLocaleString('id-ID')} {getEnergyUnit(car)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Gauge className="h-3.5 w-3.5 text-slate-400" />
                    <span>
                      {car.fuelConsumptionKmPerLiter.toLocaleString('id-ID')} km/{getEnergyUnit(car)}
                    </span>
                  </div>
                  <div className="col-span-2 text-[11px] text-slate-400">
                    {t('Range ~')}{Math.round(getTankCapacity(car) * car.fuelConsumptionKmPerLiter).toLocaleString('id-ID')}{' '}{t('km · energy ~')}<NoTranslate>{formatIDR(Math.round(fuelPrices[car.fuelType] / car.fuelConsumptionKmPerLiter))}</NoTranslate>/km
                  </div>
                </div>

                {/* Pricing & Unit Economics */}
                <div className="stub-mono mt-3 space-y-1.5 border-t border-slate-800 pt-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">{t('OTR Price')}</span>
                    <span className="text-sm font-bold text-slate-100">
                      <NoTranslate>{formatIDR(car.buyPrice)}</NoTranslate>
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">{t('Base Daily Rate')}</span>
                    <span className="font-semibold text-emerald-400">
                      <NoTranslate>{formatIDR(car.baseDailyRate)}</NoTranslate>{' '}{t('/ day')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">{t('Routine Service')}</span>
                    <span className="text-slate-300">
                      ~<NoTranslate>{formatIDR(getRoutineServiceBase(car))}</NoTranslate>
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">{t('Est. Break-Even')}</span>
                    <span className="text-slate-300">{roiDays}{' '}{t('rental days')}</span>
                  </div>
                  <PowertrainPerks spec={car} className="pt-1" />
                </div>
              </div>

              {/* Action Buttons */}
              <CommercialInfo spec={car} className="mt-3" />
              {lockedFor && <CommercialLockBadge need={lockedFor} className="mt-2" />}
              <div data-tour={carIndex === starterIndex ? 'dealer-buy' : undefined} className="mt-4 grid grid-cols-2 gap-2 pt-2">
                <button
                  onClick={() => handleCashBuy(car)}
                  disabled={!canAffordCash}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                >
                  <BadgeDollarSign className="h-3.5 w-3.5" />
                  {t('Buy Cash')}
                </button>

                <button
                  onClick={() => openFinancingModal(car)}
                  disabled={!canAffordMinDp}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/20 disabled:cursor-not-allowed disabled:border-slate-800 disabled:bg-slate-800 disabled:text-slate-500"
                >
                  <Calculator className="h-3.5 w-3.5" />
                  {t('Finance')}
                </button>
              </div>
            </FlipCard>
          );
        })}
      </div>
      {marketTab === 'new' && shownCount < filteredCars.length && <div ref={moreRef} aria-hidden="true" className="h-px" />}
        </>
      )}

      {/* Used Car Lot */}
      {marketTab !== 'new' && (
        visibleListings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-8 text-center">
            <Store className="mx-auto mb-2 h-8 w-8 text-slate-500" />
            <p className="text-sm font-medium text-slate-300">{lot.length > 0 ? t('No vehicles match your filters') : t('No used cars on the lot right now')}</p>
            <p className="mt-1 text-xs text-slate-400">
              {marketTab === 'refurb' ? t('New stock arrives every 3 days.') : t('New listings arrive every day; each stays up for 2–6 days.')}
            </p>
            {lot.length > 0 && (
              <button onClick={resetFilters} className="mt-3 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500">
              {t('Reset Filters')}
            </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleListings.map((listing, listingIndex) => {
              const car = getCatalogItem(listing.catalogId)!;
              const discountVsNew = Math.round((1 - listing.price / car.buyPrice) * 100);
              const generationMult = getGenerationRateMult(car, listing.isRefurbished);
              const effectiveDaily = Math.round((car.baseDailyRate * (1 - listing.payoutCut) * generationMult) / 5000) * 5000;
              const paintId = getListingPaintId(listing);
              const repaintCost = paintId === companyColor ? 0 : calculateRepaintCost(car);
              const lockedFor = commercialLock(entityNow, car);
              const canAffordCash = cash >= listing.price && !lockedFor;
              const canAffordMinDp = cash >= Math.round(listing.price * 0.2) && !lockedFor;
              const roiDays = Math.ceil(listing.price / Math.max(1, effectiveDaily));
              const condColor =
                listing.condition >= 60 ? 'bg-emerald-500' : listing.condition >= 30 ? 'bg-amber-500' : 'bg-rose-500';
              const endsIn = listing.expiresAtHour - now;

              return (
                <FlipCard
                  key={listing.id}
                  data-tour={listingIndex === 0 ? 'dealer-used-card' : undefined}
                  back={() => <CardTelemetry spec={car} vehicle={previewUnit(car, listing)} price={listing.price} />}
                  className="stub-card stub-tilt lift-card flex flex-col justify-between rounded-xl border border-amber-500/20 bg-slate-900/90 p-4 shadow-sm"
                >
                  <div>
                    <CarIllustration spec={car} paintColor={paintId} className="mb-3" />
                    <div className="stub-head flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                          <Tag className="h-3 w-3" />
                          {listing.isRefurbished ? t('Refurbished ·') : t('Used ·')}{' '}{listing.modelYear} · {t(BODY_LABEL[car.category])}
                        </span>{' '}
                        <PowertrainBadge spec={car} /> <TierBadge spec={car} />
                        <h3 className="mt-1.5 text-base font-bold text-slate-100">
                          <NoTranslate>{car.brand}</NoTranslate> <NoTranslate>{car.model}</NoTranslate> {!listing.isRefurbished && <span className="text-sm font-semibold text-amber-300">{t('(Used)')}</span>}
                        </h3>
                        <p className="text-xs text-slate-400">
                          {car.trim} · <span className="font-mono text-amber-200/80"><NoTranslate>{listing.plateNumber}</NoTranslate></span>
                        </p>
                      </div>
                      <span
                        className={`whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          endsIn < 24 ? 'bg-rose-500/15 text-rose-300' : 'bg-slate-800 text-slate-400'
                        }`}
                        title={t('Listing expires')}
                      >
                        {formatDuration(endsIn)}{' '}{t('left')}
                      </span>
                    </div>

                    <p className="mt-1 text-[11px] text-slate-500">{t(listing.sellerName)}</p>
                    <div className="mt-2 flex flex-wrap gap-1 text-[10px] font-semibold">
                      {listing.isRefurbished && (
                        <>
                          <span className="rounded bg-teal-500/15 px-1.5 py-0.5 text-teal-300">
                            {t('Restored')} (<NoTranslate>{listing.condition}%</NoTranslate> {t('Cond')})
                          </span>
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300">
                            <NoTranslate>1/{MAX_FULL_OVERHAULS}</NoTranslate> {t('Overhauls Used')}
                          </span>
                          <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-sky-300">
                            {t('Max')} <NoTranslate>{REFURB.maxTenorMonths}m</NoTranslate> {t('Loan')}
                          </span>
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-300">
                            {t('Tax due in')} <NoTranslate>{listing.pkbDaysRemaining}</NoTranslate> {t('days')}
                          </span>
                        </>
                      )}
                      {generationMult < 1 && (
                        <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-rose-300">
                          <NoTranslate>−{Math.round(OLDER_GEN_RATE_CUT * 100)}%</NoTranslate> {t('Older-Gen Rate')}
                        </span>
                      )}
                    </div>

                    {/* Condition & history */}
                    <div className="stub-mono mt-3 space-y-2 rounded-lg bg-slate-950/60 p-2.5 text-xs text-slate-300">
                      <div>
                        <div className="mb-1 flex justify-between">
                          <span className="text-slate-400">{t('Condition')}</span>
                          <span className="font-semibold">{listing.condition}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div className={`h-full ${condColor}`} style={{ width: `${listing.condition}%` }} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <span className="flex items-center gap-1.5">
                          <Gauge className="h-3.5 w-3.5 text-slate-400" />
                          {listing.odometerKm.toLocaleString('id-ID')} km
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          {car.seats}{' '}{t('seats ·')}{' '}{car.transmission}
                        </span>
                        <span className="flex items-center gap-1.5">
                          {car.fuelType === 'Electric' ? (
                            <Zap className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Fuel className="h-3.5 w-3.5 text-slate-400" />
                          )}
                          {car.fuelType} · {listing.fuelLevel}%
                        </span>
                        <span className="text-slate-400">{listing.ageYears}{' '}{t('yr old')}</span>
                      </div>
                    </div>

                    {/* Pricing */}
                    <div className="stub-mono mt-3 space-y-1.5 border-t border-slate-800 pt-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">{t('Asking Price')}</span>
                        <span className="text-sm font-bold text-slate-100"><NoTranslate>{formatIDR(listing.price)}</NoTranslate></span>
                      </div>
                      {listing.registeredCityId && hqCityId && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">{t('Plate city')}</span>
                          {listing.registeredCityId === hqCityId ? (
                            <span className="font-semibold text-emerald-400">{t('Matches your HQ')}</span>
                          ) : (
                            <span
                              className="font-semibold text-amber-300"
                              title={t('A car with another city\'s plate pays 10% extra annual tax until you re-register it (mutasi) from the Garage.')}
                            >
                              {getCity(listing.registeredCityId)?.name}{' '}{t('· +10% tax')}
                            </span>
                          )}
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-slate-400">
                          <ColorSwatch colorId={paintId} />
                          {t(getPaintColor(paintId).name)}
                        </span>
                        {repaintCost > 0 ? (
                          <span className="text-right text-[11px] text-slate-400">
                            {t('Optional respray in Garage:')} <NoTranslate>{formatIDR(repaintCost)}</NoTranslate>
                          </span>
                        ) : (
                          <span className="font-semibold text-emerald-400">{t('Matches your livery')}</span>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">{t('vs. new (')}<NoTranslate>{formatIDR(car.buyPrice)}</NoTranslate>)</span>
                        <span className="font-semibold text-emerald-400">−{discountVsNew}%</span>
                      </div>
                      {listing.payoutCut > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1 text-slate-400">
                          {t('Income cut')}
                          <InfoTip text={t('Customers pay less to rent a used car. This share is taken off every rental payout for as long as you own it.')} />
                        </span>
                        <span className="font-semibold text-rose-300">−{Math.round(listing.payoutCut * 100)}%</span>
                      </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">{t('Effective daily rate')}</span>
                        <span className="font-semibold text-emerald-400">
                          <NoTranslate>{formatIDR(effectiveDaily)}</NoTranslate>{' '}{t('/ day')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>{t('Payback at full use')}</span>
                        <span>~{roiDays}{' '}{t('rental days')}</span>
                      </div>
                      <PowertrainPerks spec={car} className="pt-1" />
                    </div>
                  </div>

                  <CommercialInfo spec={car} className="mt-3" />
                  {lockedFor && <CommercialLockBadge need={lockedFor} className="mt-2" />}
                  <div className="mt-4 grid grid-cols-2 gap-2 pt-2">
                    <button
                      onClick={() => handleUsedCashBuy(listing, car)}
                      disabled={!canAffordCash}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                    >
                      <BadgeDollarSign className="h-3.5 w-3.5" />
                      {t('Buy Cash')}
                    </button>
                    <button
                      onClick={() => openFinancingModal(car, listing)}
                      disabled={!canAffordMinDp}
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/20 disabled:cursor-not-allowed disabled:border-slate-800 disabled:bg-slate-800 disabled:text-slate-500"
                    >
                      <Calculator className="h-3.5 w-3.5" />
                      {t('Finance')}
                    </button>
                    {repaintCost > 0 && (
                      <button
                        onClick={() => handleUsedCashBuy(listing, car, true)}
                        disabled={cash < listing.price + repaintCost}
                        className="col-span-2 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-lg border border-fuchsia-500/40 bg-fuchsia-500/10 px-3 py-2 text-xs font-semibold text-fuchsia-200 transition hover:bg-fuchsia-500/20 disabled:cursor-not-allowed disabled:border-slate-800 disabled:bg-slate-800 disabled:text-slate-500"
                      >
                        <PaintBucket className="h-3.5 w-3.5" />
                        {t('Buy & Respray')} (<NoTranslate>{formatIDR(listing.price + repaintCost)}</NoTranslate>)
                      </button>
                    )}
                  </div>
                </FlipCard>
              );
            })}
          </div>
        )
      )}

      {/* INSTALLMENT FINANCING CALCULATOR MODAL */}
      {financingCar && loanPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                  {t('Leasing & Tenor Calculator')}
                </span>
                <h3 className="mt-0.5 text-lg font-bold text-slate-100">
                  <NoTranslate>{financingCar.brand}</NoTranslate> <NoTranslate>{financingCar.model}</NoTranslate> ({financingCar.trim})
                  {financingListing && (
                    <span className="ml-1.5 text-sm font-semibold text-amber-300">
                      {financingListing.isRefurbished ? t('(Refurbished') : t('(Used')}{' '}{financingListing.modelYear})
                    </span>
                  )}
                </h3>
                <p className="text-[11px] text-slate-400">
                  <NoTranslate>{(financedRate * 100).toFixed(2)}%</NoTranslate> p.a. · <NoTranslate>{selectedBank.name}</NoTranslate>
                </p>
              </div>
              <button
                onClick={closeFinancing}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                aria-label={t('Close modal')}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {/* Bank selector */}
              <div>
                <span className="mb-1.5 flex items-center gap-1 text-xs font-medium text-slate-300">
                  {t('Bank')}
                  <InfoTip text={t('Each bank lends at the Bank Nusantara base rate plus its own spread. Better rates need a higher reputation.')} />
                </span>
                <div className="space-y-1.5">
                  {BANKS.map((b) => {
                    const unlocked = isBankUnlocked(b, reputation);
                    const rate = getBankRate(b, centralBankRate, financingKind, getBackToBackDiscount(entityNow, depositos, b.id));
                    return (
                      <button
                        key={b.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => pickBank(b.id)}
                        aria-pressed={bankId === b.id}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition ${
                          bankId === b.id
                            ? 'border-sky-500 bg-sky-500/10'
                            : 'border-slate-700 bg-slate-800/60 hover:bg-slate-800'
                        } ${unlocked ? '' : 'cursor-not-allowed opacity-50'}`}
                      >
                        <span>
                          <NoTranslate className="font-semibold text-slate-100">{b.name}</NoTranslate>
                          <span className="block text-[11px] text-slate-400">
                            {unlocked ? (
                              <>
                                {t('DP from')} {b.minDownPaymentPercent}% · {t('up to')} {Math.min(b.maxTenorMonths, tenorCap)} {t('months')}
                              </>
                            ) : (
                              <>
                                {t('Locked: needs reputation')} {b.minReputation}% ({t('yours')} {Math.round(reputation)}%)
                              </>
                            )}
                          </span>
                        </span>
                        <span className="text-right">
                          <NoTranslate className="font-bold text-sky-300">{(rate * 100).toFixed(2)}%</NoTranslate>
                          <span className="block text-[10px] text-slate-500">
                            <NoTranslate>
                              {CENTRAL_BANK.name} {(centralBankRate * 100).toFixed(2)}% + {(b.rateSpread * 100).toFixed(2)}%
                              {financingListing ? (financingListing.isRefurbished ? ' + 1.50%' : ' + 3%') : ''}
                            </NoTranslate>
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Down Payment Slider + Presets */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 font-medium text-slate-300">
                    {t('Down payment')}
                    <InfoTip text={t('The part you pay today. The rest is paid back in equal monthly installments, with interest. A bigger down payment means smaller installments.')} />
                  </span>
                  <span className="font-bold text-sky-300">
                    {dpPercent}% (<NoTranslate>{formatIDR(loanPreview.downPayment)}</NoTranslate>)
                  </span>
                </div>
                <input
                  type="range"
                  min={selectedBank.minDownPaymentPercent}
                  max={80}
                  step={5}
                  value={dpPercent}
                  onChange={(e) => setDpPercent(Number(e.target.value))}
                  className="w-full accent-sky-500"
                />
                <div className="mt-2 flex gap-1.5">
                  {DP_PRESETS.filter((p) => p >= selectedBank.minDownPaymentPercent).map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setDpPercent(preset)}
                      className={`flex-1 rounded py-1 text-xs font-medium transition ${
                        dpPercent === preset
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {preset}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Tenor Selector */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  {t('Installment Tenor (Months)')}
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {TENOR_OPTIONS.filter((months) => months <= tenorCap).map((months) => (
                    <button
                      key={months}
                      onClick={() => setTenorMonths(months)}
                      disabled={months > selectedBank.maxTenorMonths}
                      className={`rounded-lg py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-30 ${
                        tenorMonths === months
                          ? 'bg-sky-600 text-white'
                          : 'border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {months} mo
                    </button>
                  ))}
                </div>
              </div>

              {/* Loan Breakdown Summary */}
              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">
                    {financingListing && !financingListing.isRefurbished ? t('Used Asking Price') : financingListing ? t('Asking Price') : t('Vehicle OTR Price')}
                  </span>
                  <span className="text-slate-200"><NoTranslate>{formatIDR(financedPrice)}</NoTranslate></span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('Financed Principal')}</span>
                  <span className="text-slate-200"><NoTranslate>{formatIDR(loanPreview.principal)}</NoTranslate></span>
                </div>
                {financingRepaint > 0 && (
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-500">{t('Optional respray in Garage:')}</span>
                    <span className="text-slate-400"><NoTranslate>{formatIDR(financingRepaint)}</NoTranslate></span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-800 pt-2">
                  <span className="font-medium text-slate-300">{t('Due Today')}</span>
                  <span
                    className={`font-bold ${
                      cash >= loanPreview.downPayment ? 'text-amber-300' : 'text-rose-400'
                    }`}
                  >
                    <NoTranslate>{formatIDR(loanPreview.downPayment)}</NoTranslate>
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-slate-300">
                    {t('Monthly Installment (every 30d)')}
                  </span>
                  <span className="text-sm font-bold text-rose-300">
                    <NoTranslate>{formatIDR(loanPreview.monthlyInstallment)}</NoTranslate> / mo
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-800 pt-2 text-[11px] text-slate-400">
                  <span>{t('Est. Revenue @ 20 rental days/mo')}</span>
                  <span className="text-emerald-400">
                    ~<NoTranslate>{formatIDR(financedDailyRate * 20)}</NoTranslate> / mo
                    {financingListing && financingListing.payoutCut > 0 && (
                      <span className="ml-1 text-rose-300">
                        (−{Math.round(financingListing.payoutCut * 100)}{t('% used)')}
                      </span>
                    )}
                  </span>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex flex-wrap justify-end gap-2 pt-1">
                <button
                  onClick={closeFinancing}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                >
                  {t('Cancel')}
                </button>
                {financingRepaint > 0 && (
                  <button
                    onClick={() => handleConfirmFinancing(true)}
                    disabled={cash < loanPreview.downPayment + financingRepaint}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-fuchsia-500/40 bg-fuchsia-500/10 px-4 py-2 text-xs font-semibold text-fuchsia-200 transition hover:bg-fuchsia-500/20 disabled:cursor-not-allowed disabled:border-slate-800 disabled:bg-slate-800 disabled:text-slate-500"
                  >
                    <PaintBucket className="h-3.5 w-3.5" />
                    {t('Sign & Respray')} (<NoTranslate>{formatIDR(loanPreview.downPayment + financingRepaint)}</NoTranslate> {t('due today')})
                  </button>
                )}
                <button
                  onClick={() => handleConfirmFinancing()}
                  disabled={cash < loanPreview.downPayment}
                  className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                >
                  {cash < loanPreview.downPayment
                    ? t('Insufficient Cash for DP')
                    : <>{t('Sign Contract')} (<NoTranslate>{formatIDR(loanPreview.downPayment)}</NoTranslate> {t('due today')})</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
