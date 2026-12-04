import React from 'react';
import {
  CITIES,
  calculateFleetAnnualTax,
  calculateRelocationCost,
} from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useBudget } from '../store/useBudget';
import { useGameStore } from '../store/useGameStore';
import { CityEffects } from './HqSetupModal';
import { NoTranslate } from './NoTranslate';
import { showToast } from '../utils/toast';

const formatIDR = (n: number): string =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

/** Pick a new HQ city, choose what happens to the plates, see the cost, and move. */
export const HqRelocationPanel: React.FC<{ onDone?: () => void }> = ({ onDone }) => {
  const t = useT();
  const fleet = useGameStore((s) => s.fleet);
  const cash = useBudget();
  const hqCityId = useGameStore((s) => s.hqCityId);
  const legalEntity = useGameStore((s) => s.legalEntity);
  const relocateHq = useGameStore((s) => s.relocateHq);

  const [moveTo, setMoveTo] = React.useState<string>('');
  const [confirmMove, setConfirmMove] = React.useState(false);
  const [immediateMutasi, setImmediateMutasi] = React.useState(true);
  const setMessage = (m: { ok: boolean; text: string }) => showToast(m.ok ? 'ok' : 'err', m.text);

  const otherCities = CITIES.filter((c) => c.id !== hqCityId);
  const targetCity = otherCities.find((c) => c.id === moveTo) ?? otherCities[0];
  const relocationCost = calculateRelocationCost(fleet.length, immediateMutasi);
  // Yearly PKB at the new HQ: with mutasi every car is re-registered there; without it they keep paying +10%
  const taxAfterMutasi = targetCity
    ? calculateFleetAnnualTax(fleet.map((v) => ({ ...v, registeredCityId: targetCity.id })), targetCity.id, legalEntity)
    : 0;
  const taxKeepingPlates = targetCity ? calculateFleetAnnualTax(fleet, targetCity.id, legalEntity) : 0;
  const staleCars = fleet.filter((v) => v.registeredCityId && v.registeredCityId !== targetCity?.id).length;

  const handleRelocate = () => {
    if (!targetCity) return;
    const res = relocateHq(targetCity.id, immediateMutasi);
    setConfirmMove(false);
    if (res.ok) {
      setMessage({ ok: true, text: `${t('HQ moved to')} ${targetCity.name}.` });
      onDone?.();
    } else {
      setMessage({ ok: false, text: res.error ?? t('Could not relocate.') });
    }
  };

  return (
    <>
            <div className="mt-3 rounded-lg bg-slate-950/60 p-3">
              <label htmlFor="move-hq" className="text-xs font-semibold text-slate-200">
                {t('Move HQ to')}
              </label>
              <select
                id="move-hq"
                value={targetCity?.id ?? ''}
                onChange={(e) => setMoveTo(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-slate-100"
              >
                {otherCities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.platePrefix})
                  </option>
                ))}
              </select>
              {targetCity && (
                <div className="mt-2">
                  <CityEffects cityId={targetCity.id} />
                </div>
              )}
              <div className="mt-3 space-y-1.5" role="radiogroup" aria-label={t('Plates after the move')}>
                {([true, false] as const).map((immediate) => {
                  const active = immediateMutasi === immediate;
                  const cost = calculateRelocationCost(fleet.length, immediate);
                  return (
                    <button
                      key={String(immediate)}
                      role="radio"
                      aria-checked={active}
                      onClick={() => setImmediateMutasi(immediate)}
                      className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition ${
                        active ? 'border-sky-500 bg-sky-500/10' : 'border-slate-700 hover:border-slate-600'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <strong className="text-slate-100">
                          {immediate ? t('Immediate Mutasi (Re-plate all units now)') : t('Keep Old Plates (+10% annual tax until 5-yr renewal)')}
                        </strong>
                        <NoTranslate className="shrink-0 font-semibold text-slate-200">{formatIDR(cost)}</NoTranslate>
                      </span>
                      <span className="mt-0.5 block text-slate-400">
                        {immediate
                          ? t('Base fee plus a mutasi fee for each car. Every plate changes to the new city today.')
                          : t('Base fee only. Cars keep their plates and pay 10% extra tax each year; at their 5-year renewal they are moved to the new city for the renewal fee plus the mutasi fee. You can also re-plate single cars from the Garage.')}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[11px] text-slate-400">
                {t('Cost today')}: <NoTranslate className="font-semibold text-slate-200">{formatIDR(relocationCost)}</NoTranslate>.{' '}
                {t('Waiting bookings from the old city are cleared.')}
                {fleet.length > 0 && staleCars > 0 && (
                  <>
                    {' '}
                    {t('Annual tax at the new HQ')}: <NoTranslate>{formatIDR(immediateMutasi ? taxAfterMutasi : taxKeepingPlates)}</NoTranslate>
                    {!immediateMutasi && taxKeepingPlates > taxAfterMutasi && (
                      <>
                        {' '}
                        (<NoTranslate>+{formatIDR(taxKeepingPlates - taxAfterMutasi)}</NoTranslate> {t('per year while the old plates stay')})
                      </>
                    )}
                    .
                  </>
                )}
              </p>
              <button
                onClick={() => setConfirmMove(true)}
                disabled={!targetCity || cash < relocationCost}
                className="mt-2 rounded-lg bg-slate-700 px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-600 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
              >
                {cash < relocationCost ? `${t('Need')} ${formatIDR(relocationCost - cash)} ${t('more')}` : t('Relocate HQ')}
              </button>
            </div>
        {confirmMove && (
        <div role="alertdialog" aria-label={`${t('Move HQ to')} ${targetCity?.name ?? ''}`} className="mt-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-100">
          <p className="font-semibold">
            {t('Move HQ to')} <NoTranslate>{targetCity?.name}</NoTranslate>?
          </p>
          <p className="mt-1 text-amber-100/90">
            {t('This costs')} <NoTranslate>{formatIDR(relocationCost)}</NoTranslate>.{' '}
            {immediateMutasi ? (
              <>
                {t('All')} {fleet.length} {t('cars are re-plated now with the code')} <NoTranslate>{targetCity?.platePrefix}</NoTranslate>.
              </>
            ) : (
              <>{t('Your cars keep their old plates and pay 10% extra annual tax until their next 5-year renewal.')}</>
            )}{' '}
            {t('Customers waiting in your old city leave.')}
          </p>
          <div className="mt-2 flex gap-2">
            <button onClick={handleRelocate} className="rounded-lg bg-amber-500 px-3 py-1.5 font-semibold text-slate-950 hover:bg-amber-400">
              {t('Relocate HQ')}
            </button>
            <button onClick={() => setConfirmMove(false)} className="rounded-lg border border-slate-600 px-3 py-1.5 font-medium text-slate-200 hover:bg-slate-800">
              {t('Cancel')}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
