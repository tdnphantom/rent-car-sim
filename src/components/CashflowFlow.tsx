import React from 'react';
import { summarizeCashflow, type CashflowGroup, type PeriodSummary } from '../engine/simulation';
import { useT } from '../i18n/useT';
import type { CashflowBook } from '../types/game';
import { formatGameDate } from '../utils/time';
import { NoTranslate } from './NoTranslate';
import { TIMEFRAMES, getTimeframeDays, type Timeframe } from './timeframes';

const GROUP_LABEL: Record<CashflowGroup, string> = {
  rental: 'Rental Payouts',
  investment: 'Investment Yield & Interest',
  vehicle_sale: 'Vehicle Sales',
  loan_proceeds: 'Loans Received',
  other_income: 'Other Income',
  fuel: 'Fuel & Charging',
  service: 'Service, Overhaul & Repairs',
  payroll: 'Payroll & Manager',
  tax: 'Taxes & PKB',
  loans: 'Loans & Insurance',
  vehicles: 'Vehicle Purchases',
  other_expense: 'Other Expenses',
};

/** With the year, since a year-long window starts and ends on nearly the same date */
const dayDate = (day: number): string => formatGameDate((day - 1) * 24);

const idr = (n: number): string =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Math.round(n));

const signed = (n: number): string => `${n > 0 ? '+' : n < 0 ? '-' : ''}${idr(Math.abs(n))}`;

const Breakdown: React.FC<{ title: string; groups: PeriodSummary['incomeGroups']; total: number; bar: string }> = ({ title, groups, total, bar }) => {
  const t = useT();
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{t(title)}</p>
      {groups.length === 0 ? (
        <p className="text-xs text-slate-500">{t('Nothing in this period.')}</p>
      ) : (
        <ul className="space-y-1.5">
          {groups.map((g) => {
            const share = (g.amount / total) * 100;
            return (
              <li key={g.group} className="text-xs">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="min-w-0 text-slate-300">{t(GROUP_LABEL[g.group])}</span>
                  <NoTranslate className="shrink-0 text-slate-100">
                    {idr(g.amount)} <span className="text-slate-500">· {share < 1 ? '<1' : Math.round(share)}%</span>
                  </NoTranslate>
                </div>
                <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
                  <div className={`h-full rounded-full ${bar}`} style={{ width: `${Math.max(2, share)}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

/** Income, expenses and net for a chosen stretch of game days, with where the money came from and went */
export const CashflowFlow: React.FC<{ book: CashflowBook; currentDay: number; timeframe: Timeframe; onChange: (t: Timeframe) => void }> = ({
  book,
  currentDay,
  timeframe,
  onChange,
}) => {
  const t = useT();
  const span = getTimeframeDays(timeframe);
  const p = summarizeCashflow(book, currentDay, span);
  const incomplete = book.completeFromDay > Math.max(1, p.fromDay);

  const metric = (label: string, value: string, color: string, sub: React.ReactNode) => (
    <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
      <p className="text-xs text-slate-400">{t(label)}</p>
      <p className={`mt-1 break-words text-lg font-bold ${color}`}>
        <NoTranslate>{value}</NoTranslate>
      </p>
      <p className="mt-0.5 text-[11px] text-slate-400">{sub}</p>
    </div>
  );
  const perDay = (label: string, amount: number) => (
    <>
      {t(label)}: <NoTranslate>{idr(amount / p.daysCounted)}</NoTranslate>
      {t('/day')}
    </>
  );

  return (
    <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <div role="group" aria-label={t('Timeframe')} className="grid grid-cols-5 gap-1 rounded-lg bg-slate-950 p-1">
        {TIMEFRAMES.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={timeframe === f.id}
            onClick={() => onChange(f.id)}
            className={`min-h-[36px] rounded-md px-1 text-xs font-semibold leading-tight ${timeframe === f.id ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            {t(f.label)}
          </button>
        ))}
      </div>

      <p className="text-[11px] text-slate-500">
        <NoTranslate>
          {span === 1 || currentDay === 1 ? dayDate(currentDay) : `${dayDate(Math.max(1, p.fromDay))} – ${dayDate(currentDay)}`}
        </NoTranslate>{' '}
        · {t('days counted')}: <NoTranslate>{p.daysCounted}</NoTranslate>
      </p>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {metric('Period Income', idr(p.income), 'text-emerald-400', perDay('Daily Average', p.income))}
        {metric('Period Expenses', idr(p.expense), 'text-rose-400', perDay('Daily Burn', p.expense))}
        {metric(
          'Period Net Cashflow',
          signed(p.net),
          p.net > 0 ? 'text-emerald-400' : p.net < 0 ? 'text-rose-400' : 'text-slate-200',
          <>
            {t('Net Margin')}: <NoTranslate>{p.margin === null ? '—' : `${p.margin.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`}</NoTranslate>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Breakdown title="Income by source" groups={p.incomeGroups} total={p.income} bar="bg-emerald-500" />
        <Breakdown title="Expenses by category" groups={p.expenseGroups} total={p.expense} bar="bg-rose-500" />
      </div>

      {incomplete && (
        <p className="text-[11px] text-amber-300/90">
          {t('This company is older than the cashflow history, so records are only complete from')}{' '}
          <NoTranslate>{dayDate(book.completeFromDay)}</NoTranslate>.
        </p>
      )}
    </div>
  );
};
