import React from 'react';
import { AlertOctagon } from 'lucide-react';
import { SOFT_BANKRUPTCY_CASH, isSoftBankrupt } from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';
import { ModalShell } from './ModalShell';
import { NoTranslate } from './NoTranslate';

const idr = (n: number): string =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

/** Shown once when cash is below -Rp 20.000.000 and no bank has a credit line left to offer */
export const BankruptcyModal: React.FC = () => {
  const t = useT();
  const cash = useGameStore((s) => s.cash);
  const reputation = useGameStore((s) => s.reputation);
  const cashLoans = useGameStore((s) => s.cashLoans);
  const dismissed = useGameStore((s) => s.bankruptcyPromptDismissed);
  const resetGame = useGameStore((s) => s.resetGame);
  const dismiss = useGameStore((s) => s.dismissBankruptcyPrompt);

  const open = !dismissed && isSoftBankrupt(cash, reputation, cashLoans);

  return (
    <ModalShell
      open={open}
      onClose={dismiss}
      dismissible={false}
      title={t('Your company is in deep debt')}
      icon={<AlertOctagon className="h-5 w-5 text-rose-400" />}
    >
      <div className="space-y-3 text-sm text-slate-300">
        <p>
          {t('Your cash is')} <NoTranslate className="font-bold text-rose-300">{idr(cash)}</NoTranslate>, {t('below')}{' '}
          <NoTranslate className="font-semibold">{idr(SOFT_BANKRUPTCY_CASH)}</NoTranslate>, {t('and every bank you qualify for has already lent you working capital. There are no loan facilities left.')}
        </p>
        <p className="text-xs text-slate-400">
          {t('You can start over with a fresh company, or keep playing and try to dig out. Late installments keep costing reputation while cash is negative.')}
        </p>
        <div className="flex gap-2 pt-1">
          <button onClick={() => resetGame()} className="flex-1 rounded-lg bg-rose-600 px-3 py-2 font-semibold text-white hover:bg-rose-500">
            {t('Reset Company')}
          </button>
          <button onClick={dismiss} className="flex-1 rounded-lg border border-slate-600 px-3 py-2 font-medium text-slate-200 hover:bg-slate-800">
            {t('Continue Anyway')}
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
