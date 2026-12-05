import React, { useMemo, useState } from 'react';
import { Fuel, Wrench } from 'lucide-react';
import { getFuelPrices, getServiceCostMultiplier, planBulkRefuel, planBulkService } from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useBudget } from '../store/useBudget';
import { useGameStore } from '../store/useGameStore';
import { NoTranslate } from './NoTranslate';

const idr = (n: number): string =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const THRESHOLDS = [30, 40, 50, 60, 70, 80];

interface BulkActionsProps {
  onResult: (type: 'ok' | 'err', text: string) => void;
}

/** One-click refuel and service for the whole garage, with the total shown before you confirm */
export const BulkActions: React.FC<BulkActionsProps> = ({ onResult }) => {
  const t = useT();
  const fleet = useGameStore((s) => s.fleet);
  const cash = useBudget();
  const marketEvents = useGameStore((s) => s.marketEvents);
  const upgrades = useGameStore((s) => s.upgrades);
  const hqCityId = useGameStore((s) => s.hqCityId);
  const legalEntity = useGameStore((s) => s.legalEntity);
  const refuelAll = useGameStore((s) => s.refuelAllIdle);
  const serviceAll = useGameStore((s) => s.serviceAllBelow);

  const [threshold, setThreshold] = useState(50);
  const [subsidized, setSubsidized] = useState({ petrol: false, diesel: false });
  const [pending, setPending] = useState<'refuel' | 'service' | null>(null);

  const fuelPlan = useMemo(
    () => planBulkRefuel(fleet, getFuelPrices(marketEvents), cash, subsidized),
    [fleet, marketEvents, cash, subsidized]
  );
  const servicePlan = useMemo(
    () => planBulkService(fleet, threshold, upgrades, getServiceCostMultiplier(hqCityId, legalEntity), cash),
    [fleet, threshold, upgrades, hqCityId, legalEntity, cash]
  );

  const idle = fleet.filter((v) => v.status === 'idle').length;
  if (idle === 0) return null;

  const run = () => {
    if (pending === 'refuel') {
      const res = refuelAll(subsidized);
      onResult(
        res.ok ? 'ok' : 'err',
        res.ok
          ? `${t('Refuelled')} ${res.count} ${t('cars for')} ${idr(res.total ?? 0)}${res.skipped ? ` (${res.skipped} ${t('skipped: not enough cash')})` : ''}.`
          : (res.error ?? t('Could not refuel.'))
      );
    } else if (pending === 'service') {
      const res = serviceAll(threshold);
      onResult(
        res.ok ? 'ok' : 'err',
        res.ok
          ? `${t('Sent')} ${res.count} ${t('cars to service for')} ${idr(res.total ?? 0)}${res.skipped ? ` (${res.skipped} ${t('skipped: not enough cash')})` : ''}.`
          : (res.error ?? t('Could not service.'))
      );
    }
    setPending(null);
  };

  const noMechanic = (upgrades.inHouseMechanicLevel ?? 0) === 0;

  return (
    <div className="border-t border-slate-800 pt-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-full text-[11px] font-semibold uppercase tracking-wider text-slate-500">{t('Refuel or service your own way')}</span>
        <button
          onClick={() => setPending(pending === 'refuel' ? null : 'refuel')}
          disabled={fuelPlan.items.length === 0}
          aria-pressed={pending === 'refuel'}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Fuel className="h-3.5 w-3.5 text-emerald-400" />
          {t('Refuel all idle')}
          <span className="text-slate-400">
            {fuelPlan.items.length > 0 ? (
              <>
                · {fuelPlan.items.length} · <NoTranslate>{idr(fuelPlan.total)}</NoTranslate>
              </>
            ) : (
              `· ${t('all full')}`
            )}
          </span>
        </button>
        <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-400" title={t('Petrol cars under Rp 500 jt get Pertalite (Rp 10.000/L). Rentals then pay 6% less and breakdowns are more likely.')}>
          <input type="checkbox" checked={subsidized.petrol} onChange={(e) => { setSubsidized({ ...subsidized, petrol: e.target.checked }); setPending(null); }} className="accent-amber-500" />
          {t('Pertalite where allowed')}
        </label>
        <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-slate-400" title={t('Diesel cars get Biosolar (Rp 6.800/L). Rentals then pay 9% less, breakdowns come about 2.4× as often, and an engine damaged by it costs double to service.')}>
          <input type="checkbox" checked={subsidized.diesel} onChange={(e) => { setSubsidized({ ...subsidized, diesel: e.target.checked }); setPending(null); }} className="accent-rose-500" />
          {t('Biosolar where allowed')}
        </label>

        <span className="inline-flex items-center gap-1">
          <button
            onClick={() => setPending(pending === 'service' ? null : 'service')}
            disabled={servicePlan.items.length === 0}
            aria-pressed={pending === 'service'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Wrench className="h-3.5 w-3.5 text-amber-400" />
            {t('Service all below')}
            <span className="text-slate-400">
              {servicePlan.items.length > 0 ? (
                <>
                  · {servicePlan.items.length} · <NoTranslate>{idr(servicePlan.total)}</NoTranslate>
                </>
              ) : (
                `· ${t('none')}`
              )}
            </span>
          </button>
          <label className="sr-only" htmlFor="bulk-service-threshold">
            {t('Condition threshold')}
          </label>
          <select
            id="bulk-service-threshold"
            value={threshold}
            onChange={(e) => {
              setThreshold(Number(e.target.value));
              setPending(null);
            }}
            className="rounded-md border border-slate-700 bg-slate-950 px-1.5 py-1.5 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
          >
            {THRESHOLDS.map((n) => (
              <option key={n} value={n}>
                {n}%
              </option>
            ))}
          </select>
        </span>
      </div>

      {pending && (
        <div role="alertdialog" aria-label={t('Confirm bulk action')} className="mt-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-100">
          {pending === 'refuel' ? (
            <p>
              {t('Fill up')} <strong>{fuelPlan.items.length}</strong> {t('idle cars')}
              {fuelPlan.litres > 0 && <> ({Math.round(fuelPlan.litres).toLocaleString('id-ID')} L)</>}
              {fuelPlan.kwh > 0 && <> ({Math.round(fuelPlan.kwh).toLocaleString('id-ID')}{' '}{t('kWh)')}</>} {t('at today’s prices for')}{' '}
              <NoTranslate className="font-semibold">{idr(fuelPlan.total)}</NoTranslate>.
              {fuelPlan.skipped > 0 && <> {fuelPlan.skipped} {t('more need fuel but you can’t afford them right now.')}</>}
            </p>
          ) : (
            <p>
              {t('Service')} <strong>{servicePlan.items.length}</strong> {t('idle cars below')} {threshold}% {t('for')}{' '}
              <NoTranslate className="font-semibold">{idr(servicePlan.total)}</NoTranslate>: {servicePlan.inHouse} {t('in your own bays')},{' '}
              {servicePlan.external} {t('at the external workshop')}.
              {servicePlan.skipped > 0 && <> {servicePlan.skipped} {t('more are skipped: not enough cash.')}</>}
            </p>
          )}
          <div className="mt-2 flex gap-2">
            <button onClick={run} className="rounded-lg bg-amber-500 px-3 py-1.5 font-semibold text-slate-950 hover:bg-amber-400">
              {t('Confirm')}
            </button>
            <button onClick={() => setPending(null)} className="rounded-lg border border-slate-600 px-3 py-1.5 font-medium text-slate-200 hover:bg-slate-800">
              {t('Cancel')}
            </button>
          </div>
        </div>
      )}

      {noMechanic && fleet.length >= 5 && !pending && (
        <p className="mt-2 text-[11px] text-slate-500">
          {t('Tip: an in-house mechanic (Upgrades tab) can do this by itself: service worn cars and refuel after every rental.')}
        </p>
      )}
    </div>
  );
};
