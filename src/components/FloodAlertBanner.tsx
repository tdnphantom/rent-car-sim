import React from 'react';
import { CloudRain } from 'lucide-react';
import { FLOOD_PAYOUT_MULT } from '../data/legalConfig';
import { getCityOrNeutral, getLocalEvents } from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';
import { formatDuration } from '../utils/time';
import { NoTranslate } from './NoTranslate';

/** HUD warning while the HQ city is under water */
export const FloodAlertBanner: React.FC = () => {
  const t = useT();
  const events = useGameStore((s) => s.marketEvents);
  const hqCityId = useGameStore((s) => s.hqCityId);
  const now = useGameStore((s) => s.totalHoursElapsed);
  const flood = getLocalEvents(events, hqCityId).find((e) => e.kind === 'flooding');
  if (!flood) return null;
  return (
    <div role="status" className="flex items-center justify-center gap-2 border-t border-sky-500/50 bg-sky-950 px-3 py-1.5 text-[11px] leading-snug text-sky-100 sm:text-xs">
      <CloudRain className="h-4 w-4 shrink-0 animate-pulse text-sky-300" />
      <span className="min-w-0">
        <strong>{t('Banjir in')} <NoTranslate>{getCityOrNeutral(hqCityId).name}</NoTranslate></strong> · <NoTranslate>SUV/4x4 +{Math.round((FLOOD_PAYOUT_MULT - 1) * 100)}%</NoTranslate> · {t('LCGC and city cars risk water-hammer')} (<NoTranslate>{formatDuration(Math.max(0, flood.endHour - now))}</NoTranslate> {t('left')})
      </span>
    </div>
  );
};
