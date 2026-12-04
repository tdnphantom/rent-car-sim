import React from 'react';
import { Siren } from 'lucide-react';
import { FM_AUDIT_WINDOW_DAYS } from '../data/legalConfig';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';
import { formatDuration } from '../utils/time';
import { NoTranslate } from './NoTranslate';

/** HUD warning while a Financial Manager is flagged: fire in time or lose money */
export const AuditAlertBanner: React.FC = () => {
  const t = useT();
  const manager = useGameStore((s) => s.financialManager);
  const now = useGameStore((s) => s.totalHoursElapsed);
  const fire = useGameStore((s) => s.fireFinancialManager);
  if (!manager || manager.auditFlaggedDay === undefined) return null;
  // Game day d starts at hour (d − 1) × 24
  const hoursLeft = Math.max(0, Math.ceil((manager.auditFlaggedDay - 1 + FM_AUDIT_WINDOW_DAYS) * 24 - now));
  return (
    <div role="alert" className="flex items-center justify-center gap-2 border-t border-rose-500/50 bg-rose-950 px-3 py-1.5 text-[11px] leading-snug text-rose-100 sm:text-xs">
      <Siren className="h-4 w-4 shrink-0 animate-pulse text-rose-300" />
      <span className="min-w-0">
        {t('Audit Alert: Irregular vouchers flagged for')} <strong><NoTranslate>{manager.name}</NoTranslate></strong> {t('— fire within 48h to prevent theft')} (<NoTranslate>{formatDuration(hoursLeft)}</NoTranslate> {t('left')})
      </span>
      <button onClick={() => fire()} className="shrink-0 rounded-md bg-rose-600 px-3 py-1 font-semibold text-white hover:bg-rose-500">
        {t('Fire now')}
      </button>
    </div>
  );
};
