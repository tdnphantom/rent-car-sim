import React from 'react';
import { ChevronDown } from 'lucide-react';
import { describeRentalPhase, getSubsidizedProfile, getTankKind, isOffColor, isOnSubsidizedFuel } from '../engine/simulation';
import { useT } from '../i18n/useT';
import type { OwnedVehicle, VehicleCatalogItem } from '../types/game';
import { formatDuration } from '../utils/time';
import { ColorSwatch } from './ColorSwatch';
import { LeaseBadge } from './LeaseBadge';
import { MileageBadge } from './MileageBadge';
import { getWearKm } from '../data/legalConfig';
import { InreyenBadge } from './InreyenBadge';
import { PowertrainBadge } from './PowertrainBadge';
import { TierBadge } from './TierBadge';
import { NoTranslate } from './NoTranslate';

const bar = (value: number, goodAt: number, warnAt: number) =>
  value >= goodAt ? 'bg-emerald-500' : value >= warnAt ? 'bg-amber-500' : 'bg-rose-500';

const Meter: React.FC<{ label: string; value: number; goodAt: number; warnAt: number }> = ({ label, value, goodAt, warnAt }) => (
  <div className="w-16 sm:w-20" title={`${label} ${Math.round(value)}%`}>
    <div className="flex justify-between text-[10px] text-slate-500">
      <span>{label}</span>
      <span className="text-slate-300">{Math.round(value)}%</span>
    </div>
    <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
      <div className={`h-full ${bar(value, goodAt, warnAt)}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  </div>
);

interface CompactVehicleRowProps {
  vehicle: OwnedVehicle;
  spec: VehicleCatalogItem;
  companyColor: string;
  hqCityId: string | null;
  onExpand: () => void;
  dataTour?: string;
}

/** One line per car for big fleets. Click to open the full card with its buttons. */
export const CompactVehicleRow: React.FC<CompactVehicleRowProps> = ({ vehicle, spec, companyColor, hqCityId, onExpand, dataTour }) => {
  const t = useT();
  const rental = vehicle.activeRental;
  const status =
    vehicle.status === 'idle'
      ? { text: t('Ready'), cls: 'bg-emerald-500/15 text-emerald-300' }
      : vehicle.status === 'rented'
        ? { text: rental?.vip ? 'VIP' : t('On trip'), cls: 'bg-sky-500/15 text-sky-300' }
        : vehicle.repoHold
          ? { text: t(`Missing / Repo (${Math.ceil(vehicle.maintenanceRemainingHours ?? 0)}h)`), cls: 'bg-rose-500/25 text-rose-200' }
          : { text: t('In service'), cls: 'bg-amber-500/15 text-amber-300' };
  const remote = Boolean(hqCityId && vehicle.registeredCityId && vehicle.registeredCityId !== hqCityId);
  const detail =
    vehicle.status === 'rented' && rental
      ? rental.pendingEvent
        ? t('Needs your decision')
        : `${describeRentalPhase(rental)} · ${formatDuration(rental.remainingHours)}`
      : vehicle.status === 'maintenance'
        ? `${formatDuration(vehicle.maintenanceRemainingHours ?? 0)} ${t('left')}`
        : '';

  return (
    <button
      onClick={onExpand}
      aria-expanded={false}
      data-tour={dataTour}
      className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-slate-800 bg-slate-900/90 px-3 py-2 text-left hover:border-slate-700 hover:bg-slate-900"
    >
      <span className="flex min-w-[8.5rem] items-center gap-1.5 font-mono text-xs font-medium text-amber-300">
        <ColorSwatch colorId={vehicle.paintColor ?? companyColor} />
        <NoTranslate>{vehicle.plateNumber}</NoTranslate>
        {remote && <span className="h-1.5 w-1.5 rounded-full bg-amber-400" title={t('Out-of-Region Plate (+10% Tax)')} />}
      </span>
      <LeaseBadge vehicleUid={vehicle.uid} />
      <PowertrainBadge spec={spec} />
      <TierBadge spec={spec} />
      <span className="min-w-0 flex-1 basis-40 truncate text-sm font-semibold text-slate-100">
        <NoTranslate>
          {spec.brand} {spec.model}
        </NoTranslate>
        {vehicle.isUsed && <span className="ml-1 text-xs text-amber-300">({t('Used')})</span>}
      </span>
      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${status.cls}`}>{status.text}</span>
      <MileageBadge odometerKm={getWearKm(vehicle)} />
      <InreyenBadge vehicle={vehicle} />
      {isOffColor(vehicle, companyColor) && (
        <span className="rounded-full bg-fuchsia-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-fuchsia-300" title={t('CV/PT −5% payout · No Special/VIP')}>
          {t('Off-Brand Color')}
        </span>
      )}
      {isOnSubsidizedFuel(vehicle) && (
        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300">
          {getTankKind(vehicle) === 'mixed' ? t('Mixed') : (getSubsidizedProfile(spec)?.shortName ?? '')}
        </span>
      )}
      {vehicle.fuelDamage && (
        <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-300">{t('Engine damaged')}</span>
      )}
      {vehicle.reservedForManual && (
        <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-violet-300">{vehicle.status === 'rented' ? t('Reserved Next') : t('Reserved')}</span>
      )}
      {(vehicle.kirStatus === 'due' || vehicle.kirStatus === 'overdue') && (
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${vehicle.kirStatus === 'overdue' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'}`}>
          {vehicle.kirStatus === 'overdue' ? t('KIR expired') : t('KIR due')}
        </span>
      )}
      {vehicle.taxOverdueSinceDay !== undefined && (
        <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-rose-300">{t('Tax overdue')}</span>
      )}
      <Meter label={t('Cond.')} value={vehicle.condition} goodAt={60} warnAt={30} />
      <Meter label={t('Fuel')} value={vehicle.fuelLevel} goodAt={50} warnAt={25} />
      <span className="hidden min-w-[7rem] truncate text-[11px] text-slate-400 md:inline">{detail}</span>
      <ChevronDown className="ml-auto h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
    </button>
  );
};
