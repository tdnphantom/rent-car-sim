import React from 'react';
import { Landmark } from 'lucide-react';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';
import { NoTranslate } from './NoTranslate';

const formatIDR = (amount: number): string =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);

/** Marks a car still being paid off, with instalments paid out of the tenor. Renders nothing for cars owned outright. */
export const LeaseBadge: React.FC<{ vehicleUid: string }> = ({ vehicleUid }) => {
  const t = useT();
  const loan = useGameStore((s) => s.loans.find((l) => l.vehicleUid === vehicleUid));
  if (!loan) return null;
  const paid = loan.tenorMonths - loan.monthsRemaining;
  const label = `${t('Leasing')}: ${paid}/${loan.tenorMonths} ${t('installments paid')} · ${formatIDR(loan.monthlyInstallment)} ${t('a month')}`;
  return (
    <span
      title={label}
      aria-label={label}
      className="inline-flex shrink-0 items-center gap-1 rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-sky-300"
    >
      <Landmark className="h-3 w-3" aria-hidden="true" />
      <NoTranslate>
        ({paid}/{loan.tenorMonths})
      </NoTranslate>
    </span>
  );
};
