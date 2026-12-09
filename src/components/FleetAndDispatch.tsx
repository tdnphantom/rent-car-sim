import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  AlertTriangle,
  Car,
  Clock,
  BatteryCharging,
  Fuel,
  HeartHandshake,
  Lock,
  BadgeDollarSign,
  MapPin,
  Navigation,
  PaintBucket,
  Star,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import {
  CHARITY_MOBILIZATION_COST,
  CHARITY_REPUTATION_GAIN,
  VIRAL_CSR_REPUTATION_TOPUP,
  getCharityMobilizationCost,
  getCharityReputationGain,
  getCityOrNeutral,
  getCurrentDay,
  getServiceQuote,
  getTaxDue,
  pickBestMatch,
  getServiceCostMultiplier,
  MUTASI_FEE_IDR,
  getTerrainAdjustedPayout,
  applyFloodBonus,
  getFloodPayoutMult,
  getFuelPolicy,
  getInsurance,
  isFloodVulnerable,
  hasTerrainPerk,
  applySubsidizedPayoutCut,
  applyUsedPayoutCut,
  getGenerationRateMult,
  calculateRefuelQuote,
  canUseSubsidizedFuel,
  blendSubsidizedShare,
  getSubsidizedIncidentMultiplier,
  getSubsidizedIncomeCut,
  getSubsidizedShare,
  getTankKind,
  isOnSubsidizedFuel,
  getSubsidizedProfile,
  describeRentalPhase,
  getCatalogItem,
  getFuelPrices,
  BODY_LABEL,
  CLASS_LABEL,
  CLASS_RANK,
  getBookingClass,
  autoDispatchSecondsLeft,
  canFulfillRequest,
  applyOffColorCut,
  calculateRepaintCost,
  getLivery,
  getOffColorPayoutMult,
  getPaintColor,
  isOffColor,
  RESPRAY_HOURS,
  canFullOverhaul,
  canOverhaul,
  canRestore,
  getOverhaulQuote,
  CHARTER_BREACH_REPUTATION,
  CHARTER_MIN_CONDITION,
  CHARTER_MIN_FUEL,
  CHARTER_SUCCESS_REPUTATION,
  getCharterBreachPenalty,
  estimateTripFuelNeedPercent,
  estimateTripEconomics,
  isClassUpgrade,
  requestDailyRate,
} from '../engine/simulation';
import { formatDuration, formatUnit } from '../utils/time';
import { VehicleProtection } from './VehicleProtection';
import { FLOOD_PAYOUT_MULT, getKirFee, getCommercialTheme } from '../data/legalConfig';
import { useBudget } from '../store/useBudget';
import { useGameStore } from '../store/useGameStore';
import { ColorSwatch } from './ColorSwatch';
import type { OverhaulTier, OwnedVehicle, RentalRequest } from '../types/game';
import { ConfirmModal } from './ConfirmModal';
import { VipPanel } from './VipPanel';
import { BulkFleetActions } from './BulkFleetActions';
import { showToast } from '../utils/toast';
import { CompactVehicleRow } from './CompactVehicleRow';
import { LeaseBadge } from './LeaseBadge';
import { MileageBadge } from './MileageBadge';
import { OLDER_GEN_RATE_CUT, getRestorationCost, getWearKm, RESTORATION_HOURS, MASTER_WORKSHOP_OVERHAUL_MULT, MAX_FULL_OVERHAULS, MECHANIC_MAX_LEVEL } from '../data/legalConfig';
import { InreyenBadge } from './InreyenBadge';
import { PowertrainBadge } from './PowertrainBadge';
import { TierBadge } from './TierBadge';
import { FlipCard } from './FlipCard';
import { FleetGroups } from './FleetGroups';
import { GarageFilters } from './GarageFilters';
import { GaragesPanel } from './GaragesPanel';
import { ParkingControls } from './ParkingControls';
import { CardTelemetry } from './CardTelemetry';
import { CarIllustration } from './CarIllustration';
import { GarageToolbar } from './GarageToolbar';
import {
  GARAGE_TOOLBAR_MIN_CARS,
  DEFAULT_GARAGE_PREFS,
  applyGaragePrefs,
  loadGaragePrefs,
  resolveView,
  saveGaragePrefs,
  type GaragePrefs,
} from '../utils/garage';
import { NoTranslate } from './NoTranslate';
import { useT } from '../i18n/useT';
import { getActivePemutihan } from '../data/legalConfig';

const formatIDR = (amount: number): string =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);

/** Litres / kWh with Indonesian decimal comma, e.g. "18,4" */
const formatAmount = (n: number): string =>
  n.toLocaleString('id-ID', { maximumFractionDigits: 1 });

export const FleetAndDispatch: React.FC = () => {
  const fleet = useGameStore((s) => s.fleet);
  const companyColor = useGameStore((s) => s.companyColor);
  const now = useGameStore((s) => s.totalHoursElapsed);
  const speed = useGameStore((s) => s.speed);
  const rejectAutoDispatch = useGameStore((s) => s.rejectAutoDispatch);
  const upgrades = useGameStore((s) => s.upgrades);
  const legalEntity = useGameStore((s) => s.legalEntity);
  const requests = useGameStore((s) => s.requests);
  const cash = useBudget();
  const marketEvents = useGameStore((s) => s.marketEvents);
  const fuelPrices = useMemo(() => getFuelPrices(marketEvents), [marketEvents]);
  const assignRental = useGameStore((s) => s.assignRental);
  const dismissRequest = useGameStore((s) => s.dismissRequest);
  const startMaintenance = useGameStore((s) => s.startMaintenance);
  const startOverhaul = useGameStore((s) => s.startOverhaul);
  const startRestoration = useGameStore((s) => s.startRestoration);
  const [restoreTarget, setRestoreTarget] = useState<OwnedVehicle | null>(null);
  const resprayVehicle = useGameStore((s) => s.resprayVehicle);
  const refuelVehicle = useGameStore((s) => s.refuelVehicle);
  const hqCityId = useGameStore((s) => s.hqCityId);
  const mutasiSingleVehicle = useGameStore((s) => s.mutasiSingleVehicle);
  const toggleVehicleReserve = useGameStore((s) => s.toggleVehicleReserve);
  const payVehicleTax = useGameStore((s) => s.payVehicleTax);
  const renewVehicleKir = useGameStore((s) => s.renewVehicleKir);
  const fuelMult = getCityOrNeutral(useGameStore((s) => s.hqCityId)).fuelMultiplier;
  const [prefs, setPrefsState] = useState<GaragePrefs>(loadGaragePrefs);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const setPrefs = (next: GaragePrefs) => {
    setPrefsState(next);
    saveGaragePrefs(next);
  };
  const t = useT();
  const clearVehicleAlert = useGameStore((s) => s.clearVehicleAlert);
  const getSaleQuote = useGameStore((s) => s.getSaleQuote);
  const sellVehicle = useGameStore((s) => s.sellVehicle);
  const [sellTarget, setSellTarget] = useState<OwnedVehicle | null>(null);
  const [overhaulTarget, setOverhaulTarget] = useState<{ vehicle: OwnedVehicle; tier: OverhaulTier } | null>(null);

  const [selectedVehicleByReq, setSelectedVehicleByReq] = useState<Record<string, string>>({});
  const notify = (type: 'ok' | 'err', text: string) => showToast(type, text);

  const garages = useGameStore((s) => s.garages);
  const [garagesOpen, setGaragesOpen] = useState(false);
  // Big fleets get filters and a compact list; small ones keep the plain cards
  const toolbarVisible = fleet.length >= GARAGE_TOOLBAR_MIN_CARS;
  // A remembered garage that no longer exists (or an emptied overflow) falls back to everything
  const garageFilter =
    prefs.garage === 'overflow' ? (fleet.some((v) => v.parking?.overflow) ? 'overflow' : 'all') : garages?.some((g) => g.id === prefs.garage) ? prefs.garage : 'all';
  // The garage pills and quick chips always apply; the rest of the toolbar only once it is on screen
  const quick = prefs.status === 'all' || prefs.status === 'ready' || prefs.status === 'trip' || prefs.status === 'attention';
  const activePrefs = { ...(toolbarVisible ? prefs : { ...DEFAULT_GARAGE_PREFS, status: quick ? prefs.status : 'all' }), garage: garageFilter };
  const view = toolbarVisible ? resolveView(prefs, fleet.length) : 'cards';
  const floodEvents = useGameStore((s) => s.marketEvents);
  const floodCity = useGameStore((s) => s.hqCityId);
  const livery = getLivery({ companyColor, legalEntity, marketEvents: floodEvents, hqCityId: floodCity });
  const visibleFleet = applyGaragePrefs(fleet, activePrefs);

  /** Idle vehicles that can take a request: exact class first, then free upgrades (smallest step up first) */
  const getEligibleVehicles = (req: RentalRequest): OwnedVehicle[] => {
    const rank = (v: OwnedVehicle) => {
      const spec = getCatalogItem(v.catalogId);
      return spec ? CLASS_RANK[getBookingClass(spec)] : 99;
    };
    return fleet.filter((v) => canFulfillRequest(v, req, livery)).sort((a, b) => rank(a) - rank(b));
  };

  const handleDispatch = (req: RentalRequest) => {
    const eligible = getEligibleVehicles(req);
    const chosenUid = selectedVehicleByReq[req.id] || pickBestMatch(eligible, req, livery, fuelMult)?.vehicle.uid || eligible[0]?.uid;
    if (!chosenUid) {
      notify('err', t('No eligible idle vehicle available for this booking.'));
      return;
    }

    const res = assignRental(req.id, chosenUid);
    if (!res.ok) {
      notify('err', res.error ?? t('Failed to assign booking.'));
    } else {
      notify('ok', `${t('Dispatched booking for')} ${req.customerName}.`);
    }
  };

  /** What the tank would be after topping up with Pertalite or with the car's normal fuel */
  const tankAfter = (vehicle: OwnedVehicle, normalFuel: string, subsidized: boolean): string => {
    const share = blendSubsidizedShare(vehicle, subsidized);
    const name = getSubsidizedProfile(getCatalogItem(vehicle.catalogId))?.shortName ?? '';
    return share >= 1 ? name : share <= 0 ? normalFuel : `${t('Mixed')} (${Math.round(share * 100)}% ${name})`;
  };

  const handleRefuel = (vehicle: OwnedVehicle, subsidized = false) => {
    const quote = calculateRefuelQuote(vehicle, undefined, fuelPrices, subsidized);
    const res = refuelVehicle(vehicle.uid, subsidized);
    if (!res.ok) {
      notify('err', res.error ?? t('Unable to refuel vehicle.'));
    } else if (quote) {
      notify(
        'ok',
        `${vehicle.plateNumber} ${quote.unit === 'kWh' ? t('charged') : t('refueled')}: ${formatAmount(quote.amount)} ${quote.unit} ${quote.productName} ${t('for')} ${formatIDR(quote.cost)}.`
      );
    }
  };

  const handleService = (vehicle: OwnedVehicle) => {
    const res = startMaintenance(vehicle.uid);
    if (!res.ok) {
      notify('err', res.error ?? t('Unable to start maintenance.'));
    } else {
      notify('ok', `${vehicle.plateNumber} ${t('moved to service bay.')}`);
    }
  };

  const sellQuote = sellTarget ? getSaleQuote(sellTarget.uid) : null;
  const sellSpec = sellTarget ? getCatalogItem(sellTarget.catalogId) : undefined;
  const sellShortfall = sellQuote ? Math.max(0, -sellQuote.netProceeds) : 0;

  const handleConfirmSell = () => {
    if (!sellTarget) return;
    const res = sellVehicle(sellTarget.uid);
    setSellTarget(null);
    if (!res.ok) {
      notify('err', res.error ?? t('Unable to sell vehicle.'));
    } else {
      const net = res.netProceeds ?? 0;
      notify(
        'ok',
        `${sellTarget.plateNumber} ${t('sold. Net')} ${net >= 0 ? t('proceeds') : t('cost')}: ${formatIDR(Math.abs(net))}.`
      );
    }
  };

  return (
    <div className="touch-targets space-y-4">
      <ConfirmModal
        open={overhaulTarget !== null}
        title={overhaulTarget?.tier === 'full' ? 'Start a full overhaul?' : 'Start a half overhaul?'}
        confirmLabel="Start overhaul"
        onCancel={() => setOverhaulTarget(null)}
        onConfirm={() => {
          if (!overhaulTarget) return;
          const res = startOverhaul(overhaulTarget.vehicle.uid, overhaulTarget.tier);
          if (res.ok) notify('ok', `${overhaulTarget.vehicle.plateNumber} ${t('moved to service bay.')}`);
          else notify('err', res.error ?? t('Unable to start maintenance.'));
          setOverhaulTarget(null);
        }}
        message={(() => {
          if (!overhaulTarget) return '';
          const { vehicle, tier } = overhaulTarget;
          const spec = getCatalogItem(vehicle.catalogId);
          if (!spec) return '';
          const quote = getOverhaulQuote(vehicle, spec, tier, upgrades.inHouseMechanicLevel, getServiceCostMultiplier(hqCityId, legalEntity));
          return (
            <div className="space-y-2">
              <p>
                <NoTranslate>{`${spec.brand} ${spec.model} (${vehicle.plateNumber})`}</NoTranslate> · <NoTranslate>{formatIDR(quote.cost)}</NoTranslate> ·{' '}
                {formatDuration(quote.hours)}
              </p>
              <p>
                {tier === 'half'
                  ? t('Half Overhaul (Refresh Mesin): condition returns to 100% and 80.000 km comes off the wear mileage. No break-in, and it does not use up a full overhaul.')
                  : t('Full General Overhaul (Turun Mesin Total): condition 100%, wear mileage back to zero, used-car age wear removed and any used income cut halved. Then a 1.000 km break-in at 20% less speed, without mechanical breakdowns.')}
              </p>
              <p className="text-xs text-slate-400">{t('The odometer keeps its reading. The car cannot take bookings while it is away.')}</p>
            </div>
          );
        })()}
      />
      <ConfirmModal
        open={restoreTarget !== null}
        title="Restore this car?"
        confirmLabel="Start restoration"
        onCancel={() => setRestoreTarget(null)}
        onConfirm={() => {
          if (!restoreTarget) return;
          const res = startRestoration(restoreTarget.uid);
          if (res.ok) notify('ok', `${restoreTarget.plateNumber} ${t('moved to service bay.')}`);
          else notify('err', t(res.error ?? 'Unable to start maintenance.'));
          setRestoreTarget(null);
        }}
        message={(() => {
          if (!restoreTarget) return '';
          const spec = getCatalogItem(restoreTarget.catalogId);
          if (!spec) return '';
          const cost = getRestorationCost(spec, restoreTarget.ageYearsAtPurchase, getServiceCostMultiplier(hqCityId, legalEntity));
          return (
            <div className="space-y-2">
              <p>
                <NoTranslate>{`${spec.brand} ${spec.model} (${restoreTarget.plateNumber})`}</NoTranslate> · <NoTranslate>{formatIDR(cost)}</NoTranslate> ·{' '}
                {formatDuration(RESTORATION_HOURS)}
              </p>
              <p>{t('Body, interior and papers are renewed and the car is repainted in your company colour. The Used mark and its income cut are removed, so Special Charter and VIP clients accept it.')}</p>
              <p className="text-xs text-slate-400">{t('Condition is not repaired. Age and odometer stay, so the resale value does not go up.')}</p>
            </div>
          );
        })()}
      />
      <ConfirmModal
        open={Boolean(sellTarget && sellQuote)}
        tone="danger"
        title={`Sell ${sellSpec ? `${sellSpec.brand} ${sellSpec.model}` : 'vehicle'} (${sellTarget?.plateNumber ?? ''})?`}
        confirmLabel="Sell unit"
        onCancel={() => setSellTarget(null)}
        onConfirm={handleConfirmSell}
        message={
          sellQuote && sellTarget && (
            <div className="space-y-2">
              <p className="text-xs text-slate-400">
                {Math.round(sellTarget.odometerKm).toLocaleString('id-ID')} km · {Math.round(sellTarget.condition)}{t('% condition')}
                {sellSpec && <>{' '}{t('· bought new at')}{' '}{formatIDR(sellSpec.buyPrice)}</>}
              </p>
              <dl className="space-y-1 rounded-lg border border-slate-700 bg-slate-950/60 p-3 text-xs">
                <div className="flex justify-between">
                  <dt className="text-slate-400">{t('Dealer buy-back value')}</dt>
                  <dd className="font-semibold text-emerald-400"><NoTranslate>{formatIDR(sellQuote.resaleValue)}</NoTranslate></dd>
                </div>
                {sellQuote.loanPayoff > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-slate-400">{t('Remaining loan principal')}</dt>
                    <dd className="font-semibold text-rose-400">−<NoTranslate>{formatIDR(sellQuote.loanPayoff)}</NoTranslate></dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-700 pt-1">
                  <dt className="font-semibold text-slate-200">{t('Net to cash')}</dt>
                  <dd className={`font-bold ${sellQuote.netProceeds >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {sellQuote.netProceeds >= 0 ? '+' : '−'}
                    <NoTranslate>{formatIDR(Math.abs(sellQuote.netProceeds))}</NoTranslate>
                  </dd>
                </div>
              </dl>
              {sellShortfall > 0 && (
                <p className={`text-xs ${cash >= sellShortfall ? 'text-amber-300' : 'text-rose-300'}`}>
                  {t('The loan balance exceeds the sale price;')}{' '}<NoTranslate>{formatIDR(sellShortfall)}</NoTranslate>{' '}{t('will be paid from cash')}
                  {cash < sellShortfall && t(' — you do not have enough cash, so the sale will be refused')}.
                </p>
              )}
              {sellTarget.isStarterGift && (
                <p className="text-xs text-amber-300">{t('This was a starter gift: the dealer pays nothing for it, and the car is gone once sold.')}</p>
              )}
              <p className="text-xs text-slate-500">{t('This cannot be undone.')}</p>
            </div>
          )
        }
      />


      <GaragesPanel open={garagesOpen} onClose={() => setGaragesOpen(false)} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: OWNED FLEET GARAGE */}
        <section className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-100">
              <Car className="h-5 w-5 text-sky-400" />
              {t('Garage Fleet (')}{fleet.length})
            </h2>
            <span className="text-xs text-slate-400">
              {t('Idle:')}{' '}{fleet.filter((v) => v.status === 'idle').length}{' '}{t('· Active:')}{' '}
              {fleet.filter((v) => v.status === 'rented').length}
            </span>
          </div>

          {fleet.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-8 text-center">
              <Car className="mx-auto mb-2 h-8 w-8 text-slate-500" />
              <p className="text-sm font-medium text-slate-300">{t('Your garage is empty')}</p>
              <p className="mt-1 text-xs text-slate-400">
                {t('Head to the Dealership tab to purchase or finance your first rental unit.')}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <GarageFilters prefs={activePrefs.garage === prefs.garage ? prefs : { ...prefs, garage: activePrefs.garage }} onChange={setPrefs} onManage={() => setGaragesOpen(true)} />
              {toolbarVisible && (
                <GarageToolbar fleet={fleet} prefs={prefs} onChange={setPrefs} view={view} shown={visibleFleet.length} />
              )}
              <BulkFleetActions onResult={notify} />
              {visibleFleet.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-6 text-center text-sm text-slate-400">
                  {t('No car matches these filters.')}{' '}
                  <button
                    onClick={() => setPrefs({ ...DEFAULT_GARAGE_PREFS, view: prefs.view, sort: prefs.sort })}
                    className="font-semibold text-sky-400 hover:text-sky-300"
                  >
                    {t('Clear filters')}
                  </button>
                </div>
              )}
              <FleetGroups cars={visibleFleet} grouped={garageFilter === 'all'} render={(vehicle, vehicleIndex) => {
                const spec = getCatalogItem(vehicle.catalogId);
                if (!spec) return null;
                if (view === 'compact' && !expanded.has(vehicle.uid)) {
                  return (
                    <div key={vehicle.uid} className="space-y-1.5">
                    <CompactVehicleRow
                      vehicle={vehicle}
                      spec={spec}
                      companyColor={companyColor}
                      hqCityId={hqCityId}
                      dataTour={vehicleIndex === 0 ? 'fleet-card' : undefined}
                      onExpand={() => setExpanded((prev) => new Set(prev).add(vehicle.uid))}
                    />
                    {vehicle.parking?.overflow && <ParkingControls vehicle={vehicle} className="px-1" />}
                    </div>
                  );
                }

                const refuel = calculateRefuelQuote(vehicle, spec, fuelPrices)!;
                const tankKind = getTankKind(vehicle);
                const subProfile = getSubsidizedProfile(spec);
                const subsidizedQuote = canUseSubsidizedFuel(spec) && getFuelPolicy(vehicle, spec) !== 'ron92' ? calculateRefuelQuote(vehicle, spec, fuelPrices, true)! : null;
                const priceChangePct = Math.round((refuel.priceVsBase - 1) * 100);
                const refuelCost = refuel.cost;
                const isEv = refuel.unit === 'kWh';
                const unitsInTank = (vehicle.fuelLevel / 100) * refuel.tankCapacity;
                const serviceQuote = getServiceQuote(vehicle, spec, upgrades, fleet, getServiceCostMultiplier(hqCityId, legalEntity));
                const serviceCost = serviceQuote.cost;
                const serviceTitle = serviceQuote.inHouse
                  ? `In-house bay free (${serviceQuote.baysUsed}/${serviceQuote.baysMax} in use): ${formatIDR(serviceQuote.cost)} instead of ${formatIDR(serviceQuote.externalCost)}, ready in ${formatDuration(serviceQuote.hours)} instead of ${formatDuration(serviceQuote.externalHours)}.`
                  : serviceQuote.level > 0
                    ? `All in-house bays are busy (${serviceQuote.baysUsed}/${serviceQuote.baysMax}), so this goes to the external workshop: ${formatIDR(serviceQuote.cost)}, about ${formatDuration(serviceQuote.hours)}.`
                    : `External workshop: ${formatIDR(serviceQuote.cost)}, about ${formatDuration(serviceQuote.hours)}. An in-house mechanic (Upgrades tab) is cheaper and faster.`;
                const canRefuel =
                  vehicle.status === 'idle' && vehicle.fuelLevel < 99 && cash >= refuelCost;
                const canService =
                  vehicle.status === 'idle' && vehicle.condition < 98 && cash >= serviceCost;

                const conditionBarColor =
                  vehicle.condition >= 60
                    ? 'bg-emerald-500'
                    : vehicle.condition >= 30
                      ? 'bg-amber-500'
                      : 'bg-rose-500';

                const tripProgressPct = vehicle.activeRental
                  ? Math.min(
                      100,
                      Math.round(
                        ((vehicle.activeRental.totalHours - vehicle.activeRental.remainingHours) /
                          Math.max(1, vehicle.activeRental.totalHours)) *
                          100
                      )
                    )
                  : 0;

                return (
                  <FlipCard
                    key={vehicle.uid}
                    data-tour={vehicleIndex === 0 ? 'fleet-card' : undefined}
                    data-trip={vehicle.status === 'rented'}
                    back={() => <CardTelemetry spec={spec} vehicle={vehicle} />}
                    className="stub-card stub-tilt rounded-xl border border-slate-800 bg-slate-900/90 p-4 shadow-sm"
                  >
                    {view !== 'compact' && <CarIllustration spec={spec} paintColor={vehicle.paintColor ?? companyColor} className="mb-3" />}
                    {view === 'compact' && (
                      <div className="-mt-1 mb-2 flex justify-end">
                        <button
                          onClick={() =>
                            setExpanded((prev) => {
                              const next = new Set(prev);
                              next.delete(vehicle.uid);
                              return next;
                            })
                          }
                          className="text-[11px] font-semibold text-slate-400 hover:text-slate-200"
                        >
                          {t('Collapse')} ▲
                        </button>
                      </div>
                    )}
                    {/* Header Row */}
                    <div className="stub-head flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-100">
                            <NoTranslate>{spec.brand}</NoTranslate> <NoTranslate>{spec.model}</NoTranslate>
                            {vehicle.isUsed && (
                              <span className="ml-1 text-sm font-semibold text-amber-300">{t('(Used)')}</span>
                            )}
                          </span>
                          <PowertrainBadge spec={spec} />
                          <TierBadge spec={spec} />
                          {vehicle.isRefurbished && (
                            <span className="rounded bg-teal-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-teal-300">{t('Refurbished')}</span>
                          )}
                          {getGenerationRateMult(spec, vehicle.isRefurbished) < 1 && (
                            <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300" title={t('Customers pay less for older-generation and refurbished cars')}>
                              <NoTranslate>−{Math.round(OLDER_GEN_RATE_CUT * 100)}%</NoTranslate> {t('Older-Gen Rate')}
                            </span>
                          )}
                          <LeaseBadge vehicleUid={vehicle.uid} />
                          <span className="inline-flex items-center gap-1.5 rounded bg-slate-800 px-2 py-0.5 font-mono text-xs font-medium text-amber-300">
                            <ColorSwatch colorId={vehicle.paintColor ?? companyColor} />
                            <NoTranslate>{vehicle.plateNumber}</NoTranslate>
                          </span>
                          {isOnSubsidizedFuel(vehicle) && (
                            <span
                              className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300"
                              title={`${t('Rentals pay')} ${(getSubsidizedIncomeCut(vehicle) * 100).toFixed(1).replace('.0', '')}% ${t('less and breakdowns are')} ${getSubsidizedIncidentMultiplier(vehicle).toFixed(2).replace(/0$/, '')}× ${t('as likely')} ${t('until the tank is refilled with normal fuel.')}`}
                            >
                              {tankKind === 'mixed' ? t('Mixed tank') : `${subProfile?.shortName ?? ''} ${t('tank')}`}
                            </span>
                          )}
                          {vehicle.isStarterGift && (
                            <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
                              {t('Starter Gift (Rp 0 Resale)')}
                            </span>
                          )}
                          {vehicle.fuelDamage && (
                            <span
                              className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-300"
                              title={t('Poor fuel harmed the engine: its condition is capped at 50% until an engine overhaul (Turun Mesin), which costs more.')}
                            >
                              {t('Engine damaged')}
                            </span>
                          )}
                          {getActivePemutihan(getCurrentDay(now)) && hqCityId && vehicle.registeredCityId && vehicle.registeredCityId !== hqCityId && (
                            <span
                              className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-300"
                              title={t('Tax amnesty: re-plating (mutasi) this car to your HQ city is free today, with a 12-hour wait at Samsat (the vehicle registry office).')}
                            >
                              {t('Amnesty: Free Re-plate')}
                            </span>
                          )}
                          {vehicle.reservedForManual && (
                            <span
                              className="rounded bg-violet-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-violet-300"
                              title={t('Reserved cars are skipped by auto-dispatch but still get auto-refuel and auto-repair. You can still dispatch them by hand.')}
                            >
                              {vehicle.status === 'rented' ? t('Reserved Next') : t('Reserved')}
                            </span>
                          )}
                          {(vehicle.kirStatus === 'due' || vehicle.kirStatus === 'overdue') && (
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${vehicle.kirStatus === 'overdue' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'}`}
                              title={t('Uji KIR is the six-monthly roadworthiness test for commercial vehicles. With it expired the vehicle cannot be dispatched, and on the street it draws a Dishub fine.')}
                            >
                              {vehicle.kirStatus === 'overdue' ? t('KIR Expired') : t('KIR Due')}
                            </span>
                          )}
                          {vehicle.taxOverdueSinceDay !== undefined && (
                            <span
                              className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-300"
                              title={t('Vehicle tax is overdue. Police can stop this car on a trip: a fine and a reputation hit. A late penalty grows the longer it waits.')}
                            >
                              {t('Tax Overdue')}
                            </span>
                          )}
                          {hqCityId && vehicle.registeredCityId && vehicle.registeredCityId !== hqCityId && (
                            <span
                              className="rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-300/90"
                              title={t('Wears another city’s plate: +10% annual tax until it is re-plated (mutasi) or reaches its 5-year renewal.')}
                            >
                              {t('Out-of-Region Plate (+10% Tax)')}
                            </span>
                          )}
                          {vehicle.isUsed && (vehicle.usedPayoutCut ?? 0) > 0 && (
                            <span
                              className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300"
                              title={t('Customers pay less for used units; older units also wear faster and need pricier service')}
                            >
                              −{Math.round((vehicle.usedPayoutCut ?? 0) * 100)}{t('% income')}
                            </span>
                          )}
                        </div>
                        <p className="stub-mono mt-0.5 text-xs text-slate-400">
                          {vehicle.modelYear ?? spec.year} · {spec.trim} · {t(BODY_LABEL[spec.category])} · {spec.transmission} ·{' '}
                          {spec.seats}{' '}{t('seats ·')}{' '}<NoTranslate>{Math.round(vehicle.odometerKm).toLocaleString('id-ID')} km</NoTranslate>{' '}
                          <MileageBadge odometerKm={getWearKm(vehicle)} />
                          {vehicle.overhaulCount ? (
                            <span className="ml-1 inline-block rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                              {t('Overhauled')} <NoTranslate>{vehicle.overhaulCount}/{MAX_FULL_OVERHAULS}</NoTranslate>
                            </span>
                          ) : null}
                          {vehicle.isRestored && (
                            <span className="ml-1 inline-block rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">{t('Restored')}</span>
                          )}
                          <InreyenBadge vehicle={vehicle} />
                        </p>
                      </div>

                      <span
                        className={`stub-flag rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                          vehicle.status === 'idle'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : vehicle.status === 'rented'
                              ? 'bg-sky-500/15 text-sky-300'
                              : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {vehicle.status === 'idle'
                          ? t('Ready')
                          : vehicle.status === 'rented'
                            ? vehicle.activeRental?.isVipSubstitute
                              ? t('On Trip · VIP Substitute')
                              : vehicle.activeRental?.vip
                              ? t('On Trip · VIP')
                              : vehicle.activeRental?.autoDispatched
                                ? t('On Trip · Auto')
                                : t('On Trip')
                            : vehicle.repoHold
                              ? t(`Missing / Repo (${Math.ceil(vehicle.maintenanceRemainingHours ?? 0)}h)`)
                              : t('In Service')}
                      </span>
                    </div>

                    <ParkingControls vehicle={vehicle} className="mt-3" />
                    {/* Condition & Fuel Gauges */}
                    <div className="mt-3 grid grid-cols-2 gap-4">
                      <div>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="text-slate-400">{t('Condition')}</span>
                          <span className="font-medium text-slate-200">
                            {Math.round(vehicle.condition)}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className={`h-full transition-all ${conditionBarColor}`}
                            style={{ width: `${Math.min(100, Math.max(0, vehicle.condition))}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="mb-1 flex justify-between text-xs">
                          <span
                            className="text-slate-400"
                            title={
                              isEv || tankKind === 'standard'
                                ? undefined
                                : tankKind === 'subsidized'
                                  ? `${t('The tank holds subsidised')} ${subProfile?.shortName}.`
                                  : `${Math.round(getSubsidizedShare(vehicle) * 100)}% ${subProfile?.shortName}, ${100 - Math.round(getSubsidizedShare(vehicle) * 100)}% ${spec.fuelType}`
                            }
                          >
                            {isEv ? t('Battery') : `${t('Fuel')} (${tankKind === 'subsidized' ? subProfile?.tankLabel : tankKind === 'mixed' ? t('Mixed') : spec.fuelType})`}
                          </span>
                          <span className="font-medium text-slate-200">
                            {Math.round(vehicle.fuelLevel)}%{' '}
                            <span className="font-normal text-slate-500">
                              · {formatAmount(unitsInTank)}/{formatAmount(refuel.tankCapacity)} {refuel.unit}
                            </span>
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className={`h-full transition-all ${isEv ? 'bg-emerald-400' : 'bg-sky-500'}`}
                            style={{ width: `${Math.min(100, Math.max(0, vehicle.fuelLevel))}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <VehicleProtection vehicle={vehicle} spec={spec} />

                    {/* Active Rental Progress */}
                    {vehicle.status === 'rented' && vehicle.activeRental && (
                      <div className="mt-3 rounded-lg border border-sky-500/20 bg-sky-950/30 p-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-1 font-medium text-sky-200">
                          <span className="flex items-center gap-1.5">
                            <Navigation className="h-3.5 w-3.5 text-sky-400" />
                            <NoTranslate>{vehicle.activeRental.customerName}</NoTranslate> —{' '}
                            {t(vehicle.activeRental.destinationLabel)}
                          </span>
                          <span className="text-emerald-300">
                            +<NoTranslate>{formatIDR(vehicle.activeRental.payout)}</NoTranslate>
                          </span>
                        </div>

                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full bg-sky-400 transition-all"
                            style={{ width: `${tripProgressPct}%` }}
                          />
                        </div>

                        <div className="mt-1.5 flex justify-between text-slate-400">
                          <span>
                            {Math.round(vehicle.activeRental.distanceCoveredKm)} / ~
                            {vehicle.activeRental.totalDistanceKm} km
                          </span>
                          <span>{formatDuration(vehicle.activeRental.remainingHours)}{' '}{t('remaining')}</span>
                        </div>
                        <div className="mt-1 flex justify-between text-slate-400">
                          <span className="truncate">{describeRentalPhase(vehicle.activeRental)}</span>
                          <span className="shrink-0 font-mono tabular-nums text-sky-300">
                            {(vehicle.activeRental.currentSpeedKmh ?? 0) > 0 &&
                            !vehicle.activeRental.pendingEvent
                              ? `${Math.round(vehicle.activeRental.currentSpeedKmh ?? 0)} km/h`
                              : ''}
                          </span>
                        </div>

                        {vehicle.activeRental.alertMessage && (
                          <div className="mt-2 flex items-center justify-between gap-2 rounded bg-amber-500/15 px-2.5 py-1.5 text-amber-300">
                            <span className="flex items-center gap-1.5">
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                              {t(vehicle.activeRental.alertMessage)}
                            </span>
                            <button
                              onClick={() => clearVehicleAlert(vehicle.uid)}
                              className="text-xs underline hover:text-amber-200"
                            >
                              {t('Ack')}
                            </button>
                          </div>
                        )}

                        {/* The reserve flag stays on the car through the trip, so auto-dispatch skips it the moment it is back */}
                        <button
                          onClick={() => toggleVehicleReserve(vehicle.uid)}
                          aria-pressed={vehicle.reservedForManual === true}
                          className={`mt-2 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                            vehicle.reservedForManual
                              ? 'border-violet-500/60 bg-violet-500/20 text-violet-200 hover:bg-violet-500/30'
                              : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                          title={t('Holds this car back from auto-dispatch as soon as it returns. Press again to cancel.')}
                        >
                          <Lock className="h-3.5 w-3.5 text-violet-300" />
                          {vehicle.reservedForManual ? t('Reserved Next') : t('Reserve Next')}
                        </button>
                      </div>
                    )}

                    {isOffColor(vehicle, companyColor) && (
                      <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-fuchsia-500/30 bg-fuchsia-500/10 px-3 py-2 text-[11px] text-fuchsia-100">
                        <span className="inline-flex items-center gap-1.5">
                          <ColorSwatch colorId={vehicle.paintColor ?? companyColor} />
                          {t(getPaintColor(vehicle.paintColor).name)}
                        </span>
                        <span className="rounded bg-fuchsia-500/25 px-1.5 py-0.5 font-bold uppercase tracking-wide">{t('Off-Brand Color')}</span>
                        <span className="text-fuchsia-200/90">{t('CV/PT −5% payout · No Special/VIP')}</span>
                      </div>
                    )}

                    {/* Maintenance Bay Status */}
                    {vehicle.status === 'maintenance' && (
                      <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-950/30 px-3 py-2 text-xs text-amber-300">
                        <Wrench className="h-3.5 w-3.5 animate-pulse" />
                        <span>
                          {vehicle.repoHold ? (vehicle.repoHold.tracked ? t('GPS located it, police recovery —') : t('Pawned by the renter, searching —')) : vehicle.repairHold === 'flood' ? t('Flood engine repair —') : vehicle.repairHold === 'body' ? t('Collision body repair —') : vehicle.restorationPending ? t('Restoration in progress —') : vehicle.overhaulPending ? (vehicle.overhaulPending === 'half' ? t('Half overhaul in progress —') : t('Full overhaul in progress —')) : vehicle.resprayHold ? t('Paint booth and STNK colour update —') : t('Workshop service in progress —')}{' '}
                          <strong>{formatDuration(vehicle.maintenanceRemainingHours ?? 0)}</strong>{vehicle.maintenanceInHouse ? t(' (in-house bay)') : ''}{' '}{t('until ready')}
                        </span>
                      </div>
                    )}

                    {/* Idle Garage Actions */}
                    {vehicle.status === 'idle' && (
                      <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-800 pt-3">
                        <button
                          onClick={() => handleRefuel(vehicle)}
                          disabled={!canRefuel}
                          title={
                            vehicle.fuelLevel >= 99
                              ? undefined
                              : `${formatAmount(refuel.amount)} ${refuel.unit} × ${formatIDR(refuel.pricePerUnit)}/${refuel.unit} = ${formatIDR(refuel.cost)}${
                                  getSubsidizedShare(vehicle) > 0 ? ` · ${t('Tank afterwards')}: ${tankAfter(vehicle, spec.fuelType, false)}` : ''
                                }`
                          }
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-left text-xs font-medium text-slate-200 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {isEv ? (
                            <BatteryCharging className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          ) : (
                            <Fuel className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                          )}
                          {vehicle.fuelLevel >= 99 ? (
                            <span>
                              {isEv ? t('Battery Full') : t('Tank Full')}{' '}
                              <span className="text-slate-500">
                                ({formatAmount(refuel.tankCapacity)} {refuel.unit})
                              </span>
                            </span>
                          ) : (
                            <span className="leading-tight">
                              <span className="block">
                                {isEv ? t('Charge') : t('Refuel')} +{formatAmount(refuel.amount)} {refuel.unit} ·{' '}
                                <strong className="text-slate-100">{formatIDR(refuel.cost)}</strong>
                              </span>
                              <span className="block text-[10px] font-normal text-slate-400">
                                {refuel.productName} @ {formatIDR(refuel.pricePerUnit)}/{refuel.unit}
                                {priceChangePct !== 0 && (
                                  <span
                                    className={`ml-1 font-semibold ${priceChangePct > 0 ? 'text-rose-300' : 'text-emerald-300'}`}
                                  >
                                    {priceChangePct > 0 ? '▲' : '▼'} {priceChangePct > 0 ? '+' : '−'}
                                    {Math.abs(priceChangePct)}%
                                  </span>
                                )}
                              </span>
                            </span>
                          )}
                        </button>

                        {subsidizedQuote && vehicle.fuelLevel < 99 && (
                          <button
                            onClick={() => handleRefuel(vehicle, true)}
                            disabled={vehicle.status !== 'idle' || cash < subsidizedQuote.cost}
                            title={`${t('Tank afterwards')}: ${tankAfter(vehicle, spec.fuelType, true)}. ${subProfile?.name} ${t('at a fixed')} ${formatIDR(subsidizedQuote.pricePerUnit)}/L, ${t('no matter the market')}. ${t('But')}: −${Math.round((subProfile?.incomeCut ?? 0) * 100)}% ${t('rental income')}, ${
                              subProfile?.incidentMult
                            }× ${t('breakdown rate')}${spec.category === 'lcgc' ? '' : `, ${t('and a fuel-caused breakdown makes the next service')} ${Math.round(((subProfile?.damageServiceMult ?? 1.5) - 1) * 100)}% ${t('dearer')}`}.`}
                            className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-left text-xs font-medium text-amber-100 transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Fuel className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                            <span className="leading-tight">
                              <span className="block">
                                {subProfile?.shortName} +{formatAmount(subsidizedQuote.amount)} L · <strong><NoTranslate>{formatIDR(subsidizedQuote.cost)}</NoTranslate></strong>
                              </span>
                              <span className="block text-[10px] font-normal text-amber-200/80">
                                {t('Subsidised')} · {t('saves')} <NoTranslate>{formatIDR(Math.max(0, refuel.cost - subsidizedQuote.cost))}</NoTranslate>
                              </span>
                            </span>
                          </button>
                        )}

                        <button
                          onClick={() => handleService(vehicle)}
                          disabled={!canService}
                          title={vehicle.condition >= 98 ? undefined : t(serviceTitle)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Wrench className="h-3.5 w-3.5 text-amber-400" />
                          {vehicle.condition >= 98
                            ? t('Optimal Condition')
                            : `${serviceQuote.overhaul ? t('Engine Overhaul') : t('Service')} (${formatIDR(serviceCost)} · ${formatDuration(serviceQuote.hours)})`}
                          {vehicle.condition < 98 && serviceQuote.level > 0 && (
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                serviceQuote.inHouse ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-400'
                              }`}
                            >
                              {serviceQuote.inHouse ? t('In-house') : t('Bays full')}
                            </span>
                          )}
                        </button>

                        {isOffColor(vehicle, companyColor) && (
                          <button
                            onClick={() => {
                              const res = resprayVehicle(vehicle.uid);
                              if (res.ok) notify('ok', `${vehicle.plateNumber} ${t('sent to the paint booth.')}`);
                              else notify('err', res.error ?? t('Unable to respray.'));
                            }}
                            disabled={cash < calculateRepaintCost(spec)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-fuchsia-500/40 bg-fuchsia-500/10 px-3 py-1.5 text-xs font-medium text-fuchsia-200 transition hover:bg-fuchsia-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <PaintBucket className="h-3.5 w-3.5" />
                            {t('Respray')} (<NoTranslate>{formatIDR(calculateRepaintCost(spec))}</NoTranslate> · {formatDuration(RESPRAY_HOURS)})
                          </button>
                        )}

                        {vehicle.isUsed && (() => {
                          const cost = getRestorationCost(spec, vehicle.ageYearsAtPurchase, getServiceCostMultiplier(hqCityId, legalEntity));
                          const ready = canRestore(vehicle);
                          return (
                            <div className="flex w-full flex-wrap items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/5 p-2">
                              <button
                                onClick={() => setRestoreTarget(vehicle)}
                                disabled={!ready || cash < cost}
                                className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-left text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Sparkles className="h-3.5 w-3.5" />
                                {t('Restoration (removes Used mark)')} · <NoTranslate>{formatIDR(cost)}</NoTranslate> · {formatDuration(RESTORATION_HOURS)}
                              </button>
                              {!ready && <span className="text-[11px] text-slate-400">{t('Needs a Full Overhaul first.')}</span>}
                            </div>
                          );
                        })()}

                        {canOverhaul(vehicle) && (
                          <div className="flex w-full flex-wrap items-center gap-2 rounded-lg border border-violet-500/25 bg-violet-500/5 p-2">
                            <span className="text-[11px] font-semibold text-violet-200">
                              {t('Overhauls:')} <NoTranslate>{vehicle.overhaulCount ?? 0}/{MAX_FULL_OVERHAULS}</NoTranslate>
                            </span>
                            {upgrades.inHouseMechanicLevel >= MECHANIC_MAX_LEVEL && (
                              <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                                <NoTranslate>−{Math.round((1 - MASTER_WORKSHOP_OVERHAUL_MULT) * 100)}%</NoTranslate> {t('Master Workshop')}
                              </span>
                            )}
                            {(['half', 'full'] as const).map((tier) => {
                              if (tier === 'full' && !canFullOverhaul(vehicle)) {
                                return (
                                  <span key={tier} className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-500">
                                    {t('Max Overhauls Reached (2/2)')}
                                  </span>
                                );
                              }
                              const quote = getOverhaulQuote(vehicle, spec, tier, upgrades.inHouseMechanicLevel, getServiceCostMultiplier(hqCityId, legalEntity));
                              return (
                                <button
                                  key={tier}
                                  onClick={() => setOverhaulTarget({ vehicle, tier })}
                                  disabled={cash < quote.cost}
                                  className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-1.5 text-left text-xs font-medium text-violet-200 transition hover:bg-violet-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <Wrench className="h-3.5 w-3.5" />
                                  {tier === 'half' ? t('Half Overhaul (24h)') : t('Full Overhaul (48h · 1.000 km Inreyen)')} · <NoTranslate>{formatIDR(quote.cost)}</NoTranslate>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {(vehicle.kirStatus === 'due' || vehicle.kirStatus === 'overdue') && (() => {
                          const fee = getKirFee(spec);
                          return (
                            <button
                              onClick={() => {
                                const res = renewVehicleKir(vehicle.uid);
                                notify(res.ok ? 'ok' : 'err', res.ok ? `${t('KIR renewed for')} ${vehicle.plateNumber}.` : (res.error ?? t('Could not renew the KIR.')));
                              }}
                              disabled={cash < fee}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              {t('Renew KIR')} (<NoTranslate>{formatIDR(fee)}</NoTranslate>)
                            </button>
                          );
                        })()}

                        {vehicle.taxOverdueSinceDay !== undefined && (() => {
                          const due = getTaxDue(vehicle, fleet.indexOf(vehicle), hqCityId, legalEntity, getCurrentDay(now));
                          return (
                            <button
                              onClick={() => {
                                const res = payVehicleTax(vehicle.uid);
                                notify(
                                  res.ok ? 'ok' : 'err',
                                  res.ok ? `${t('Tax paid for')} ${vehicle.plateNumber}: ${formatIDR(res.total ?? 0)}.` : (res.error ?? t('Could not pay the tax.'))
                                );
                              }}
                              disabled={cash < due.total}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25 disabled:cursor-not-allowed disabled:opacity-40"
                              title={`${t('Overdue')} ${due.overdueDays} ${t('days')}${due.penaltyPct > 0 ? ` · ${t('late penalty')} +${Math.round(due.penaltyPct * 100)}%` : ''}`}
                            >
                              {t('Pay Tax')} (<NoTranslate>{formatIDR(due.total)}</NoTranslate>)
                            </button>
                          );
                        })()}

                        {hqCityId && vehicle.registeredCityId && vehicle.registeredCityId !== hqCityId && (
                          <button
                            onClick={() => {
                              const res = mutasiSingleVehicle(vehicle.uid);
                              notify(res.ok ? 'ok' : 'err', res.ok ? `${vehicle.plateNumber} ${t('moved to your HQ plate.')}` : (res.error ?? t('Could not re-plate.')));
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-amber-500/20"
                            title={t("This car wears another city's plate, so it pays 10% extra annual tax. A mutasi changes the plate to your HQ's code.")}
                          >
                            {t('Mutasi Plate')} (<NoTranslate>{formatIDR(getActivePemutihan(getCurrentDay(now)) ? 0 : MUTASI_FEE_IDR)}</NoTranslate>)
                          </button>
                        )}

                        <button
                          onClick={() => toggleVehicleReserve(vehicle.uid)}
                          aria-pressed={vehicle.reservedForManual === true}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                            vehicle.reservedForManual
                              ? 'border-violet-500/60 bg-violet-500/20 text-violet-200 hover:bg-violet-500/30'
                              : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                          }`}
                          title={t('Reserved cars are skipped by auto-dispatch but still get auto-refuel and auto-repair. You can still dispatch them by hand.')}
                        >
                          <Lock className="h-3.5 w-3.5 text-violet-300" />
                          {vehicle.reservedForManual ? t('Reserved') : t('Reserve')}
                        </button>

                        <button
                          onClick={() => setSellTarget(vehicle)}
                          className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-500/50 hover:bg-rose-950/40 hover:text-rose-200"
                          title={`${t('Dealer buy-back')}: ${formatIDR(getSaleQuote(vehicle.uid)?.resaleValue ?? 0)}`}
                        >
                          <BadgeDollarSign className="h-3.5 w-3.5 text-emerald-400" />
                          {t('Sell Unit')}
                          {vehicle.isStarterGift && <NoTranslate className="text-slate-400">(Rp 0)</NoTranslate>}
                        </button>
                      </div>
                    )}
                  </FlipCard>
                );
              }} />
            </div>
          )}
        </section>

        {/* RIGHT COLUMN: LIVE BOOKING DISPATCH QUEUE */}
        <section className="space-y-3 lg:col-span-5">
          <VipPanel />
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-100">
              <MapPin className="h-5 w-5 text-emerald-400" />
              {t('Live Dispatch (')}{requests.length})
            </h2>
            <span className="text-xs text-slate-400">{t('Auto-refreshes each hour')}</span>
          </div>

          {requests.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/50 p-8 text-center">
              <Clock className="mx-auto mb-2 h-7 w-7 text-slate-500" />
              <p className="text-sm font-medium text-slate-300">{t('Waiting for customer inquiries')}</p>
              <p className="mt-1 text-xs text-slate-400">
                {t('Keep the simulation clock running to receive incoming rental orders.')}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((req, reqIndex) => {
                const eligible = getEligibleVehicles(req);
                const best = pickBestMatch(eligible, req, livery, fuelMult);
                const selectedUid = selectedVehicleByReq[req.id] || best?.vehicle.uid || eligible[0]?.uid || '';

                return (
                  <div
                    key={req.id}
                    data-tour={reqIndex === 0 ? 'request-card' : undefined}
                    className={`lift-card rounded-xl border p-4 shadow-sm ${
                      req.isCharityMission
                        ? 'border-emerald-500/40 bg-gradient-to-br from-emerald-500/10 via-slate-900/90 to-amber-500/5'
                        : req.requiresIceOnly
                          ? 'border-orange-500/60 bg-gradient-to-br from-orange-500/10 to-slate-900/90'
                          : req.isSpecialCharter
                          ? 'border-violet-500/60 bg-gradient-to-br from-violet-500/10 to-slate-900/90'
                          : 'border-slate-800 bg-slate-900/90'
                    }`}
                  >
                    {req.isSpecialCharter && (
                      <p className="mb-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white ${req.requiresIceOnly ? 'bg-orange-600' : 'bg-violet-500'}`}
                        >
                          <Star className="h-3 w-3" />
                          {req.requiresIceOnly ? t('Petrolhead Charter') : t('Special Charter')}
                        </span>
                        {req.charterTheme && (
                          <span className={`ml-2 text-xs font-semibold ${req.requiresIceOnly ? 'text-orange-300' : 'text-emerald-300'}`}>{t(req.charterTheme)}</span>
                        )}
                      </p>
                    )}
                    {req.isCharityMission && (
                      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                        <HeartHandshake className="h-3.5 w-3.5" />
                        {req.charityTier === 'remote' ? t('Remote Disaster Relief · Charity Mission') : t('Disaster Relief · Charity Mission')}
                      </p>
                    )}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-100"><NoTranslate>{req.customerName}</NoTranslate></p>
                        <p className="mt-0.5 text-xs text-slate-400">{t(req.destinationLabel)}</p>
                      </div>
                      <button
                        onClick={() => dismissRequest(req.id)}
                        className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-slate-300"
                        title={t('Decline request')}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Requirements Badges */}
                    <div className="mt-2.5 flex flex-wrap gap-1.5 text-xs">
                      <span className="rounded bg-indigo-500/15 px-2 py-0.5 font-medium uppercase text-indigo-300">
                        {t(CLASS_LABEL[req.requiredCategory])}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-slate-300">
                        <Users className="h-3 w-3" />
                        {req.minSeats}{t('+ seats')}
                      </span>
                      {req.preferredTransmission && (
                        <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-300">
                          {req.preferredTransmission}{' '}{t('only')}
                        </span>
                      )}
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-300">
                        {formatUnit(req.durationDays, 'd')} · {req.distanceKm} km
                      </span>
                      {req.commercial && (
                        <span className="rounded bg-amber-500/15 px-2 py-0.5 font-bold text-amber-300" title={t('Freight charter (Sewa Niaga): paid and judged on B2B reputation. Freight wears the truck 25% more and burns 20% more fuel.')}>
                          {t(getCommercialTheme(req.commercial.theme).title)} · <NoTranslate>{req.commercial.cargoKg.toLocaleString('id-ID')} kg</NoTranslate>
                        </span>
                      )}
                      {req.requires4x4 && (
                        <span
                          title={t('Rugged roads: only a 4x4 can take this booking. It pays true 4x4 rates, including the +15% terrain bonus.')}
                          className="rounded bg-amber-500/20 px-2 py-0.5 font-bold text-amber-300"
                        >
                          {t('4x4 Mandatory')}
                        </span>
                      )}
                      {req.isHighlandRoute && !req.requires4x4 && (
                        <span
                          title={t('Rough roads: a 4x4 sent on this booking earns 15% more and wears 30% less.')}
                          className="rounded bg-emerald-500/15 px-2 py-0.5 font-medium text-emerald-300"
                        >
                          {t('Rural / Highland')}
                        </span>
                      )}
                    </div>

                    {req.isSpecialCharter && (
                      <>
                        <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
                          {req.powertrainRule && (
                            <span className="rounded-full border border-emerald-500/50 bg-emerald-500/15 px-2 py-0.5 font-bold text-emerald-300">
                              {req.powertrainRule === 'ev' ? t('Electric only') : t('Hybrid or electric only')}
                            </span>
                          )}
                          {req.requiresIceOnly && (
                            <span className="rounded-full border border-orange-500/50 bg-orange-500/15 px-2 py-0.5 font-bold text-orange-300">
                              {t('ICE Only (No HEV/EV)')}
                            </span>
                          )}
                          {req.requiresManual && (
                            <span className="rounded-full border border-orange-500/50 bg-orange-500/15 px-2 py-0.5 font-bold text-orange-300">{t('MT Only')}</span>
                          )}
                          {req.requiresIceOnly && req.requiredCategory === 'special' && (
                            <span className="rounded-full border border-orange-500/40 bg-orange-500/10 px-2 py-0.5 text-orange-200">{t('Performance coupes')}</span>
                          )}
                          {req.requiresNewUnit && (
                            <span className="rounded-full border border-violet-500/40 bg-violet-500/10 px-2 py-0.5 text-violet-200">{t('New unit only')}</span>
                          )}
                          <span className="rounded-full border border-violet-500/40 bg-violet-500/10 px-2 py-0.5 text-violet-200">
                            {t('Min price')} <NoTranslate>{formatIDR(req.minListPrice ?? 0)}</NoTranslate>
                          </span>
                          <span className="rounded-full border border-violet-500/40 bg-violet-500/10 px-2 py-0.5 text-violet-200">
                            {t('Cond.')} {CHARTER_MIN_CONDITION}%+
                          </span>
                          <span className="rounded-full border border-violet-500/40 bg-violet-500/10 px-2 py-0.5 text-violet-200">
                            {t('Fuel')} {CHARTER_MIN_FUEL}%+
                          </span>
                        </div>
                        <p className="mt-2 rounded-lg border border-rose-500/25 bg-rose-500/5 px-3 py-2 text-[11px] leading-relaxed text-rose-200">
                          {t('Breach penalty: an unfixed breakdown or a tax traffic stop forfeits the payout, costs')} {CHARTER_BREACH_REPUTATION}{' '}
                          {t('reputation and a fine of')} <NoTranslate>{formatIDR(getCharterBreachPenalty(req.offeredPayout))}</NoTranslate>.{' '}
                          {t('A clean job gives +')}{CHARTER_SUCCESS_REPUTATION} {t('reputation.')}
                        </p>
                      </>
                    )}

                    {req.isCharityMission && (() => {
                      const selected = eligible.find((v) => v.uid === selectedUid);
                      const spec = selected ? getCatalogItem(selected.catalogId) : undefined;
                      return (
                        <div className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-3 py-2 text-xs text-emerald-100">
                          <p className="font-semibold">
                            <NoTranslate>Rp 0</NoTranslate> {t('Payout')} ·{' '}
                            {req.charityRewardType === 'viral_csr' ? (
                              t('Unlocks 30-Day Viral Rate & Demand Boost + 25% CSR Tax Credit')
                            ) : (
                              <>
                                {req.charityTier === 'remote'
                                  ? `+${CHARITY_REPUTATION_GAIN.remote}`
                                  : `+${CHARITY_REPUTATION_GAIN.mpv} ${t('to')} +${CHARITY_REPUTATION_GAIN['4x4']}`}{' '}
                                {t('Reputation on Return')}
                              </>
                            )}
                          </p>
                          <p className="mt-1 text-emerald-100/80">
                            {t('You pay fuel and logistics up front')}:{' '}
                            {req.charityTier === 'remote' ? (
                              <NoTranslate>{formatIDR(CHARITY_MOBILIZATION_COST.remote)}</NoTranslate>
                            ) : (
                              <>
                                <NoTranslate>{formatIDR(CHARITY_MOBILIZATION_COST.mpv)}</NoTranslate>{' '}{t('(MPV) /')}{' '}
                                <NoTranslate>{formatIDR(CHARITY_MOBILIZATION_COST.suv)}</NoTranslate>{' '}{t('(SUV) /')}{' '}
                                <NoTranslate>{formatIDR(CHARITY_MOBILIZATION_COST['4x4'])}</NoTranslate> (4x4).
                              </>
                            )}
                            {spec && (
                              <>
                                {' '}
                                {t('This car')}: <NoTranslate className="font-semibold">{formatIDR(getCharityMobilizationCost(spec, req.charityTier))}</NoTranslate>,{' '}
                                {req.charityRewardType === 'viral_csr' ? `+${VIRAL_CSR_REPUTATION_TOPUP} ${t('reputation')}` : `+${getCharityReputationGain(spec, req.charityTier)} ${t('reputation')}`}.
                              </>
                            )}
                          </p>
                          <p className="mt-1 text-emerald-100/80">
                            {req.charityTier === 'remote'
                              ? t('The car is away for 60 days (ferry and mountain roads to a remote site) and loses roughly a third to well over a half of its condition. Fuel is covered by the relief agency. Breakdowns on this trip cost no reputation. Needs a 4x4 with 5+ seats.')
                              : t('The car is away for 30 days and wears 1.5× faster. Breakdowns on this trip cost no reputation. Needs a 7-seat MPV, SUV or 4x4.')}
                          </p>
                        </div>
                      );
                    })()}

                    {/* Payout & Expiry */}
                    <div className="mt-3 flex items-center justify-between border-y border-slate-800/80 py-2 text-xs">
                      {req.isCharityMission ? (
                        <span className="font-semibold text-emerald-300">
                          <NoTranslate>Rp 0</NoTranslate> · {t('Charity')}
                        </span>
                      ) : (() => {
                        // Show what the currently selected unit would actually earn
                        const selected = eligible.find((v) => v.uid === selectedUid);
                        const terrain = hasTerrainPerk(selected ? getCatalogItem(selected.catalogId) : undefined, req);
                        const selectedSpec = selected ? getCatalogItem(selected.catalogId) : undefined;
                        const floodedBooking = livery.flooded && !req.isCharityMission;
                        const base = applyFloodBonus(getTerrainAdjustedPayout(selectedSpec, req), selectedSpec, floodedBooking);
                        const floodTag = getFloodPayoutMult(selectedSpec, floodedBooking) > 1 ? (
                          <span className="ml-1.5 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-300">
                            <NoTranslate>+{Math.round((FLOOD_PAYOUT_MULT - 1) * 100)}%</NoTranslate> {t('Flood bonus')}
                          </span>
                        ) : null;
                        const effective = selected
                          ? applyOffColorCut(applySubsidizedPayoutCut(applyUsedPayoutCut(base, selected), selected), selected, livery)
                          : req.offeredPayout;
                        const terrainTag = terrain ? (
                          <span className="ml-1.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                            {req.requires4x4 ? `${t('4x4 rates')} +15% ` : '+15% '}{t('4x4 Terrain Bonus')} · −30% {t('wear')}
                          </span>
                        ) : null;
                        return effective < req.offeredPayout ? (
                          <span className="font-semibold text-emerald-400">
                            <NoTranslate>{formatIDR(effective)}</NoTranslate>{' '}
                            <span className="font-normal text-slate-500 line-through"><NoTranslate>{formatIDR(req.offeredPayout)}</NoTranslate></span>{' '}
                            <span className="font-normal text-rose-300">
                              {selected &&
                                [
                                  selected.isUsed ? t('used unit') : '',
                                  isOnSubsidizedFuel(selected)
                                    ? getTankKind(selected) === 'mixed'
                                      ? t('Mixed tank')
                                      : `${getSubsidizedProfile(getCatalogItem(selected.catalogId))?.shortName ?? ''} ${t('tank')}`
                                    : '',
                                  getOffColorPayoutMult(selected, livery) < 1 ? t('off-brand colour') : '',
                                ]
                                  .filter(Boolean)
                                  .join(' + ')}
                            </span>
                          </span>
                        ) : (
                          <span className="font-semibold text-emerald-400">
                            <NoTranslate>{formatIDR(effective)}</NoTranslate>
                            {terrainTag}
                            {floodTag}
                          </span>
                        );
                      })()}
                      <span className="flex items-center gap-1 text-amber-300">
                        <Clock className="h-3.5 w-3.5" />
                        {t('Expires in')}{' '}{formatDuration(req.expiresInHours)}
                      </span>
                    </div>

                    {/* Unit Assignment Controls */}
                    <div data-tour={reqIndex === 0 ? 'dispatch-controls' : undefined} className="mt-3 flex gap-2">
                      {eligible.length > 0 ? (
                        <>
                          <select
                            value={selectedUid}
                            onChange={(e) =>
                              setSelectedVehicleByReq((prev) => ({
                                ...prev,
                                [req.id]: e.target.value,
                              }))
                            }
                            className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
                          >
                            {eligible.map((veh) => {
                              const spec = getCatalogItem(veh.catalogId);
                              return (
                                <option key={veh.uid} value={veh.uid}>
                                  {best?.vehicle.uid === veh.uid ? '★ ' : ''}
                                  {veh.taxOverdueSinceDay !== undefined ? '⚠ ' : ''}
                                  {veh.reservedForManual ? t('[Reserved] ') : ''}
                                  {getOffColorPayoutMult(veh, livery) < 1 ? t('[Off-brand −5%] ') : ''}
                                  {spec && isClassUpgrade(spec, req) ? t('[Class Upgrade · Same Rate] ') : ''}
                                  <NoTranslate>{spec?.brand}</NoTranslate> <NoTranslate>{spec?.model}</NoTranslate>
                                  {veh.isUsed && (veh.usedPayoutCut ?? 0) > 0 ? ` (${t('Used')} −${Math.round((veh.usedPayoutCut ?? 0) * 100)}%)` : ''} (
                                  <NoTranslate>{veh.plateNumber}</NoTranslate>) — {Math.round(veh.condition)}{t('% cond')}
                                </option>
                              );
                            })}
                          </select>
                          <button
                            onClick={() => handleDispatch(req)}
                            className="shrink-0 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
                          >
                            {t('Dispatch')}
                          </button>
                        </>
                      ) : (
                        <p className="w-full rounded-lg bg-slate-800/60 px-3 py-1.5 text-center text-xs text-slate-400">
                          {req.isCharityMission
                            ? req.charityTier === 'remote'
                              ? t('No ready 4x4 (5+ seats) available')
                              : t('No ready 7-seat MPV, SUV or 4x4 available')
                            : req.isSpecialCharter
                              ? t('No unit meets the Special Charter requirements')
                              : req.requires4x4
                              ? t('No ready 4x4 available (this booking needs one)')
                              : `${t('No ready')} ${t(CLASS_LABEL[req.requiredCategory])} (${t('or higher')}) ${t('unit available')}`}
                        </p>
                      )}
                    </div>

                    {(() => {
                      // Sending out a car with overdue tax invites a traffic stop
                      const sel = eligible.find((v) => v.uid === selectedUid);
                      if (!sel || sel.taxOverdueSinceDay === undefined) return null;
                      const chance = getCityOrNeutral(hqCityId).policeEnforcementDailyChance;
                      const due = getTaxDue(sel, fleet.indexOf(sel), hqCityId, legalEntity, getCurrentDay(now));
                      return (
                        <p className="mt-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] leading-relaxed text-rose-200">
                          <strong>{t('Tax overdue')}.</strong> <NoTranslate>{sel.plateNumber}</NoTranslate>{' '}
                          {t('can be pulled over on the road')} (~{Math.round(chance * 100)}% {t('a day here')}): {t('a fine and a reputation hit.')}{' '}
                          {t('Pay it first')}: <NoTranslate>{formatIDR(due.total)}</NoTranslate>.
                        </p>
                      );
                    })()}

                    {(() => {
                      const sel = eligible.find((v) => v.uid === selectedUid);
                      if (!sel || !isOnSubsidizedFuel(sel)) return null;
                      const cut = (getSubsidizedIncomeCut(sel) * 100).toFixed(1).replace('.0', '');
                      const incidents = getSubsidizedIncidentMultiplier(sel).toFixed(2).replace(/0$/, '');
                      return (
                        <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] leading-relaxed text-amber-100">
                          <strong>{getTankKind(sel) === 'mixed' ? t('Mixed tank') : `${getSubsidizedProfile(getCatalogItem(sel.catalogId))?.shortName ?? ''} ${t('tank')}`}.</strong> {t('This trip pays')} {cut}% {t('less')} {t('and breakdowns are')}{' '}
                          {incidents}× {t('as likely')}.
                        </p>
                      );
                    })()}

                    {best && eligible.length > 1 && (
                      <p className="mt-2 text-[11px] text-slate-400">
                        <span className="font-semibold text-amber-300">★ {t('Best match')}:</span>{' '}
                        <NoTranslate>{best.vehicle.plateNumber}</NoTranslate> · {best.reason.split(' · ').map((part) => t(part)).join(' · ')}
                      </p>
                    )}

                    {(() => {
                      const selected = eligible.find((v) => v.uid === selectedUid);
                      if (!livery.flooded || !selected || !isFloodVulnerable(getCatalogItem(selected.catalogId))) return null;
                      return (
                        <p className="mt-2 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-[11px] leading-relaxed text-sky-100">
                          <strong>{t('Flood risk.')}</strong> {t('This low car may take water into the engine: a costly repair and days in the workshop.')}{' '}
                          {getInsurance(selected) === 'all_risk' ? t('All Risk covers most of it.') : t('TLO covers none of it.')}
                        </p>
                      );
                    })()}

                    {(() => {
                      // Will the tank last? A car that runs dry mid-trip causes a roadside event.
                      const selected = eligible.find((v) => v.uid === selectedUid);
                      const spec = selected ? getCatalogItem(selected.catalogId) : undefined;
                      if (!selected || !spec) return null;
                      const need = estimateTripFuelNeedPercent(spec, req);
                      if (need <= selected.fuelLevel - 3) return null;
                      const unit = spec.fuelType === 'Electric' ? 'battery' : 'tank';
                      return (
                        <p className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] leading-relaxed text-amber-100">
                          <strong>{t('Low on')}{' '}{spec.fuelType === 'Electric' ? t('charge') : t('fuel')}.</strong>{' '}{t('The drive out and back needs about')}{' '}
                          {Math.min(100, Math.round(need))}{t('% of the')}{' '}{unit}{t(', and the car has')}{' '}{Math.round(selected.fuelLevel)}{t('%. It may run dry on the road. Refuel first, or be ready to pay for a rescue.')}
                        </p>
                      );
                    })()}

                    {(() => {
                      // Free class upgrade: same payout, so say plainly what the car would normally earn
                      const selected = eligible.find((v) => v.uid === selectedUid);
                      const spec = selected ? getCatalogItem(selected.catalogId) : undefined;
                      if (!selected || !spec || !isClassUpgrade(spec, req)) return null;
                      const eco = estimateTripEconomics(selected, req, livery, fuelPrices);
                      const perDay = requestDailyRate(req);
                      const lessPct = Math.round((1 - perDay / spec.baseDailyRate) * 100);
                      const poor = perDay < spec.baseDailyRate * 0.5 || (eco?.netProfit ?? 1) <= 0;
                      return (
                        <p
                          className={`mt-2 rounded-lg border px-3 py-2 text-[11px] leading-relaxed ${
                            poor
                              ? 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                              : 'border-amber-500/30 bg-amber-500/10 text-amber-100'
                          }`}
                        >
                          <strong>{t('Free class upgrade.')}</strong>{' '}{t('This')}{' '}{t(CLASS_LABEL[getBookingClass(spec)])}{' '}{t('usually earns')}{' '}
                          <NoTranslate>{formatIDR(spec.baseDailyRate)}</NoTranslate>{t('/day, but this booking pays')}{' '}<NoTranslate>{formatIDR(perDay)}</NoTranslate>{t('/day')}
                          {lessPct > 0 ? ` (${lessPct}% ${t('less')})` : ''}.
                          {eco && (
                            <>
                              {' '}
                              {t('Estimated profit after fuel and wear:')}{' '}<strong><NoTranslate>{formatIDR(eco.netProfit)}</NoTranslate></strong>.
                            </>
                          )}
                          {poor && t(' Probably not worth it.')}
                        </p>
                      );
                    })()}

                    {req.autoDispatch && (() => {
                      const pickVeh = fleet.find((v) => v.uid === req.autoDispatch?.vehicleUid);
                      const secs = autoDispatchSecondsLeft(req, now, speed) ?? 0;
                      return (
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-[11px] text-sky-100">
                          <span>
                            <strong>{t('Auto-dispatch')}</strong>{' '}{t('will send')}{' '}{pickVeh?.plateNumber ?? t('a car')}
                            {req.autoDispatch.classUpgrade ? t(' (class upgrade)') : ''}{' '}{t('in about')}{' '}{secs}s.
                          </span>
                          <button
                            onClick={() => rejectAutoDispatch(req.id)}
                            className="rounded-md border border-sky-400/40 px-2 py-1 font-semibold hover:bg-sky-500/20"
                          >
                            {t('Reject')}
                          </button>
                        </div>
                      );
                    })()}
                    {req.autoDispatchRejected && (
                      <p className="mt-2 text-[11px] text-slate-500">{t('You rejected auto-dispatch for this booking.')}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
