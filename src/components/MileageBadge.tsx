import React from 'react';
import { getMileageServiceMultiplier, getMileageWearMultiplier } from '../data/legalConfig';
import { useT } from '../i18n/useT';
import { NoTranslate } from './NoTranslate';

const extra = (mult: number) => `+${Math.round((mult - 1) * 100)}%`;

/** Warns that a car's mileage is costing extra wear and service. Renders nothing up to 50.000 km. */
export const MileageBadge: React.FC<{ odometerKm: number }> = ({ odometerKm }) => {
  const t = useT();
  const wear = getMileageWearMultiplier(odometerKm);
  if (wear <= 1) return null;
  const tone =
    odometerKm > 150_000 ? 'bg-rose-500/15 text-rose-300' : odometerKm > 100_000 ? 'bg-amber-500/15 text-amber-300' : 'bg-slate-800 text-slate-400';
  const service = extra(getMileageServiceMultiplier(odometerKm));
  const title = `${t('High Mileage')}: ${extra(wear)} ${t('wear')}, ${service} ${t('service cost')}. ${t('Think about retiring or reselling this unit.')}`;
  return (
    <span title={title} className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold ${tone}`}>
      {t('High Mileage')} (<NoTranslate>{extra(wear)}</NoTranslate> {t('wear')})
    </span>
  );
};
