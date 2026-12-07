import React from 'react';
import { getMileageServiceMultiplier, getWearKm, MAX_FULL_OVERHAULS, POWERTRAIN_WEAR_MULT, getPowertrainType, DAYS_PER_YEAR, DAYS_PER_PLATE_CYCLE } from '../data/legalConfig';
import {
  calculateAnnualTax,
  calculateResaleValue,
  getAgeMileageWearMultiplier,
  getCurrentDay,
  getGenerationRateMult,
  getRoutineServiceBase,
} from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';
import type { OwnedVehicle, VehicleCatalogItem } from '../types/game';
import { NoTranslate } from './NoTranslate';

/** Rental days a month used for the return estimate, the same figure the loan calculator assumes */
const DAYS_RENTED = 20;

const formatIDR = (amount: number): string => `Rp ${Math.round(amount).toLocaleString('id-ID')}`;

const Rows: React.FC<{ title: string; rows: Array<[string, string]> }> = ({ title, rows }) => {
  const t = useT();
  return (
    <div className="mt-3 first:mt-0">
      <p className="text-[11px] font-semibold text-slate-400">{t(title)}</p>
      <dl className="stub-mono mt-1 space-y-1 text-xs">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3 border-b border-slate-800 pb-1">
            <dt className="text-slate-400">{t(label)}</dt>
            <dd className="text-right text-slate-100"><NoTranslate>{value}</NoTranslate></dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

/** The back of a car card: wear, tax and return. For a car on sale, `vehicle` is the unit as it would arrive. */
export const CardTelemetry: React.FC<{ spec: VehicleCatalogItem; vehicle: OwnedVehicle; price?: number }> = ({ spec, vehicle, price }) => {
  const t = useT();
  const fleet = useGameStore((s) => s.fleet);
  const hqCityId = useGameStore((s) => s.hqCityId);
  const entity = useGameStore((s) => s.legalEntity);
  const now = useGameStore((s) => s.totalHoursElapsed);
  const day = getCurrentDay(now);
  const owned = fleet.findIndex((v) => v.uid === vehicle.uid);
  const wearKm = getWearKm(vehicle);
  const wearMult = getAgeMileageWearMultiplier(vehicle) * POWERTRAIN_WEAR_MULT[getPowertrainType(spec)];
  const tax = calculateAnnualTax(vehicle, owned >= 0 ? owned : fleet.length, hqCityId, entity);
  const daily = spec.baseDailyRate * (1 - (vehicle.usedPayoutCut ?? 0)) * getGenerationRateMult(spec, vehicle.isRefurbished);
  const paid = price ?? spec.buyPrice;
  const dueIn = (last: number | undefined, cycle: number) => `${Math.max(0, (last ?? day) + cycle - day)} ${t('days')}`;
  return (
    <div>
      <p className="stub-title text-sm font-bold text-slate-100"><NoTranslate>{spec.brand} {spec.model}</NoTranslate></p>
      <Rows
        title="Wear"
        rows={[
          ['Wear mileage', `${Math.round(wearKm).toLocaleString('id-ID')} km`],
          ['Wear speed', `×${wearMult.toFixed(2)}`],
          ['Service price', `×${getMileageServiceMultiplier(wearKm).toFixed(2)}`],
          ['Full overhauls used', `${vehicle.overhaulCount ?? 0}/${MAX_FULL_OVERHAULS}`],
        ]}
      />
      <Rows
        title="Tax and upkeep"
        rows={[
          ['Annual tax (PKB)', formatIDR(tax)],
          ...(owned >= 0
            ? ([
                ['Tax due in', dueIn(vehicle.lastAnnualTaxDay, DAYS_PER_YEAR)],
                ['Plate renewal in', dueIn(vehicle.lastPlateRenewalDay, DAYS_PER_PLATE_CYCLE)],
              ] as Array<[string, string]>)
            : []),
          ['Routine service', `~${formatIDR(getRoutineServiceBase(spec))}`],
        ]}
      />
      <Rows
        title="Return"
        rows={[
          ['Daily rate for this unit', formatIDR(Math.round(daily / 5000) * 5000)],
          ['Yearly income, 20 days a month', formatIDR(Math.round(daily * DAYS_RENTED * 12))],
          ['Payback at full use', `${Math.ceil(paid / Math.max(1, daily))} ${t('days')}`],
          ['Resale value now', formatIDR(calculateResaleValue(vehicle, spec, now))],
        ]}
      />
    </div>
  );
};
