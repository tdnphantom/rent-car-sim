import React from 'react';
import { useT } from '../i18n/useT';
import type { OwnedVehicle } from '../types/game';
import { NoTranslate } from './NoTranslate';

/** Break-in after a full overhaul */
export const InreyenBadge: React.FC<{ vehicle: OwnedVehicle }> = ({ vehicle }) => {
  const t = useT();
  const left = vehicle.inreyenRemainingKm ?? 0;
  if (left <= 0) return null;
  return (
    <span className="ml-1 inline-flex flex-wrap items-center gap-1 rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300">
      {t('Inreyen')} (<NoTranslate>{Math.ceil(left).toLocaleString('id-ID')} km</NoTranslate> {t('left')}) · {t('−20% speed · Breakdown immune')}
    </span>
  );
};
