import React, { useEffect } from 'react';
import { Briefcase, Lock, RefreshCw } from 'lucide-react';
import {
  FINANCE_OFFICE_TIERS,
  FINANCIAL_MANAGERS,
  FM_BOARD_REFRESH_DAYS,
  FM_DEFAULT_INVEST_LIMIT_IDR,
  FM_MAX_INVEST_SHARE,
  FM_REROLLS_PER_MONTH,
  FM_SWEEP_MIN_IDR,
  getFmRerollStatus,
  INVESTMENT_TIERS,
  PT_MANUAL_BOOKKEEPING_MULT,
} from '../data/legalConfig';
import { getCityOrNeutral, getFinancialManagerSalary, getFmInvestedTotal } from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useBudget } from '../store/useBudget';
import { useGameStore } from '../store/useGameStore';
import type { FinancialManagerArchetype, FinancialManagerCandidate } from '../types/game';
import { formatDuration } from '../utils/time';
import { showToast } from '../utils/toast';
import { inputClass } from './ModalShell';
import { NoTranslate } from './NoTranslate';

const idr = (n: number): string =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const BADGE: Record<FinancialManagerArchetype, string> = {
  high_risk: 'bg-rose-500/20 text-rose-300',
  balanced: 'bg-sky-500/20 text-sky-300',
  low_risk: 'bg-emerald-500/20 text-emerald-300',
};

/** The rolled rate: a plain share for the cheap broker, otherwise the premium or discount on the minimum wage */
const umpRateLabel = ({ archetype, umpMultiplier }: FinancialManagerCandidate): string => {
  const percent = Math.round(umpMultiplier * 100);
  if (archetype === 'high_risk') return `${percent}%`;
  const delta = percent - 100;
  return delta === 0 ? '±0%' : `${delta > 0 ? '+' : '−'}${Math.abs(delta)}%`;
};

const ManagerCard: React.FC<{ person: FinancialManagerCandidate; hqCityId: string | null; hired?: boolean; children: React.ReactNode }> = ({ person, hqCityId, hired, children }) => {
  const t = useT();
  const spec = FINANCIAL_MANAGERS[person.archetype];
  return (
    <div data-active={hired} className="stub-card stub-p3 stub-nested stub-tilt flex flex-col rounded-lg border border-slate-800 bg-slate-950/60 p-3">
      <div className="stub-head">
      <p className="stub-title text-sm font-bold text-slate-100"><NoTranslate>{person.name}</NoTranslate></p>
      <div className="mt-1 flex flex-wrap items-center gap-1">
        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${BADGE[person.archetype]}`}>{t(spec.label)}</span>
        <span className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-200">
          <NoTranslate>{umpRateLabel(person)} UMP</NoTranslate>
        </span>
      </div>
      </div>
      <div className="stub-mono">
      <p className="mt-2 text-xs text-slate-300">
        <NoTranslate className="font-semibold text-slate-100">{idr(getFinancialManagerSalary(person, hqCityId))}</NoTranslate> {t('every 30 days')}
      </p>
      <p className="text-[11px] text-slate-500">
        <NoTranslate>{Math.round(person.umpMultiplier * 100)}%</NoTranslate> {t('of the HQ city minimum wage')} (<NoTranslate>{getCityOrNeutral(hqCityId).name} {idr(getCityOrNeutral(hqCityId).ump)}</NoTranslate>)
      </p>
      </div>
      <ul className="mt-2 flex-1 space-y-1 text-xs text-slate-400">
        {spec.perks.map((perk) => (
          <li key={perk}>• {t(perk)}</li>
        ))}
      </ul>
      <div className="mt-3">{children}</div>
    </div>
  );
};

/** How much Auto-Invest may keep invested: a typed amount, or no limit at all */
const InvestLimit: React.FC = () => {
  const t = useT();
  const stored = useGameStore((s) => s.financialManagerInvestLimit);
  const limit = stored === undefined ? FM_DEFAULT_INVEST_LIMIT_IDR : stored;
  const setLimit = useGameStore((s) => s.setFinancialManagerInvestLimit);
  const entity = useGameStore((s) => s.legalEntity);
  const depositos = useGameStore((s) => s.depositos);
  const holdings = useGameStore((s) => s.reksadanaHoldings);
  const tierCap = INVESTMENT_TIERS[entity].maxTotalInvestedIdr * FM_MAX_INVEST_SHARE;
  return (
    <div className="mt-3 space-y-2 text-xs text-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="fm-invest-limit">{t('Auto-Invest limit')} (Rp)</label>
        <label className="flex items-center gap-1.5 text-slate-400">
          <input type="checkbox" checked={limit === null} onChange={(e) => setLimit(e.target.checked ? null : FM_DEFAULT_INVEST_LIMIT_IDR)} />
          {t('No limit')}
        </label>
      </div>
      <input
        id="fm-invest-limit"
        inputMode="numeric"
        className={`${inputClass} disabled:opacity-50`}
        disabled={limit === null}
        value={limit === null ? '∞' : limit.toLocaleString('id-ID')}
        // Every keystroke applies: a half-typed amount is smaller, so it can only invest less
        onChange={(e) => setLimit(Number(e.target.value.replace(/\D/g, '').slice(0, 15)))}
      />
      <p className="text-[11px] text-slate-400">
        {t('Invested by the manager')}: <NoTranslate>{idr(getFmInvestedTotal(depositos, holdings))}</NoTranslate>
      </p>
      <p className="text-[11px] text-slate-500">
        {t('Your own investments do not count. Lowering the limit stops new investing but sells nothing. Smallest auto-investment')}: <NoTranslate>{idr(FM_SWEEP_MIN_IDR)}</NoTranslate>
      </p>
      {Number.isFinite(tierCap) && (
        <p className="text-[11px] text-amber-300/80">
          {t('Your company type also caps all investments for Auto-Invest at')}: <NoTranslate>{idr(tierCap)}</NoTranslate>
        </p>
      )}
    </div>
  );
};

/** The two Finance Office levels, and the auto-invest switch that comes with the second */
const FinanceOffice: React.FC<{ report: (res: { ok: boolean; error?: string }, okText: string) => void }> = ({ report }) => {
  const t = useT();
  const level = useGameStore((s) => s.financeOfficeLevel) ?? 0;
  const autoInvest = useGameStore((s) => s.financialManagerAutoInvest) !== false;
  const cash = useBudget();
  const buy = useGameStore((s) => s.buyFinanceOfficeUpgrade);
  const setAutoInvest = useGameStore((s) => s.setFinancialManagerAutoInvest);
  return (
    <div className="mt-4">
      <p className="text-xs font-semibold text-slate-300">{t('Finance Office')}</p>
      <div className="mt-2 grid gap-3 md:grid-cols-2">
        {([1, 2] as const).map((n) => {
          const tier = FINANCE_OFFICE_TIERS[n];
          const owned = level >= n;
          return (
            <div key={n} className={`flex flex-col rounded-lg border p-3 ${owned ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-slate-800 bg-slate-950/60'}`}>
              <p className="text-sm font-bold text-slate-100">
                {t('Level')} <NoTranslate>{n}</NoTranslate> · {t(tier.name)}
              </p>
              <ul className="mt-2 flex-1 space-y-1 text-xs text-slate-400">
                {tier.perks.map((perk) => (
                  <li key={perk}>• {t(perk)}</li>
                ))}
              </ul>
              {owned ? (
                <p className="mt-3 text-xs font-semibold text-emerald-300">{t('Installed')}</p>
              ) : (
                <button
                  onClick={() => report(buy(), 'Finance Office upgraded.')}
                  disabled={level !== n - 1 || cash < tier.price}
                  className="mt-3 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                >
                  {t('Buy')} (<NoTranslate>{idr(tier.price)}</NoTranslate>)
                </button>
              )}
              {n === 2 && owned && (
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800 pt-3 text-xs text-slate-200">
                  <span>{autoInvest ? t('Auto-Invest ON') : t('Auto-Invest OFF')}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={autoInvest}
                    aria-label={autoInvest ? t('Auto-Invest ON') : t('Auto-Invest OFF')}
                    onClick={() => setAutoInvest(!autoInvest)}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${autoInvest ? 'bg-teal-600' : 'bg-slate-700'}`}
                  >
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${autoInvest ? 'left-[22px]' : 'left-0.5'}`} />
                  </button>
                </div>
              )}
              {n === 2 && owned && autoInvest && <InvestLimit />}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Finance Office and the Financial Manager recruitment board (CV and PT only) */
export const FinancialManagerPanel: React.FC = () => {
  const t = useT();
  const entity = useGameStore((s) => s.legalEntity);
  const manager = useGameStore((s) => s.financialManager);
  const candidates = useGameStore((s) => s.financialManagerCandidates) ?? [];
  const hqCityId = useGameStore((s) => s.hqCityId);
  const cash = useBudget();
  const now = useGameStore((s) => s.totalHoursElapsed);
  const office = useGameStore((s) => s.financeOfficeLevel) ?? 0;
  const hire = useGameStore((s) => s.hireFinancialManager);
  const fire = useGameStore((s) => s.fireFinancialManager);
  const reroll = useGameStore((s) => s.rerollFinancialManagerCandidates);
  const refresh = useGameStore((s) => s.refreshFinancialManagerCandidates);
  const day = Math.floor(now / 24);
  const refreshDay = useGameStore((s) => s.financialManagerRefreshDay);
  const rerolls = getFmRerollStatus(useGameStore((s) => s.financialManagerRerolls), day + 1);
  /** Hours until the given game day begins */
  const until = (gameDay: number) => formatDuration(Math.max(1, Math.ceil((gameDay - 1) * 24 - now)));

  useEffect(() => {
    refresh();
  }, [refresh, entity, day, office]);

  const report = (res: { ok: boolean; error?: string }, okText: string) =>
    showToast(res.ok ? 'ok' : 'err', res.ok ? t(okText) : t(res.error ?? 'Something went wrong.'));

  return (
    <section data-tour="finance-manager" className="stub-card stub-p5 rounded-xl border border-slate-800 bg-slate-900/90 p-5 shadow-sm">
      <div className="stub-head flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400">
          <Briefcase className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-bold text-slate-100">{t('Financial Manager Recruitment')}</h3>
          <p className="text-xs text-slate-400">
            {t('A manager pays vehicle tax and toll bypasses and keeps cash ready for bills; with the Treasury desk they also invest the surplus. Watch for audit alerts: a dishonest one can run away with your money.')}
          </p>
        </div>
      </div>

      {entity === 'personal' ? (
        <p className="mt-3 flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs text-slate-400">
          <Lock className="h-4 w-4 text-amber-400/70" /> {t('Unlocks at CV')}
        </p>
      ) : (
        <>
          <FinanceOffice report={report} />
          {office < 1 ? (
            <p className="mt-3 flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs text-slate-400">
              <Lock className="h-4 w-4 shrink-0 text-amber-400/70" /> {t('Set up the Finance & Tax Desk to recruit a Financial Manager.')}
              {entity === 'pt' && (
                <span className="text-amber-300">
                  {t('Doing the books by hand costs a PT extra on monthly overhead and PPh Badan:')}{' '}
                  <NoTranslate>+{Math.round((PT_MANUAL_BOOKKEEPING_MULT - 1) * 100)}%</NoTranslate>
                </span>
              )}
            </p>
          ) : (
          <>
          <div className="mt-4">
            {manager ? (
              <div className="max-w-md">
                <p className="mb-1 text-xs font-semibold text-slate-300">{t('Current manager')}</p>
                <ManagerCard person={manager} hqCityId={hqCityId} hired>
                  {manager.auditFlaggedDay !== undefined && (
                    <p className="mb-2 text-[11px] font-semibold text-rose-300">{t('Irregular vouchers flagged. Fire now to prevent theft.')}</p>
                  )}
                  <button
                    onClick={() => report(fire(), 'Financial Manager let go.')}
                    className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
                  >
                    {t('Fire')}
                  </button>
                </ManagerCard>
              </div>
            ) : (
              <p className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs text-slate-400">
                {t('No Financial Manager hired.')}
                {entity === 'pt' && (
                  <span className="text-amber-300">
                    {' '}{t('Doing the books by hand costs a PT extra on monthly overhead and PPh Badan:')}{' '}
                    <NoTranslate>+{Math.round((PT_MANUAL_BOOKKEEPING_MULT - 1) * 100)}%</NoTranslate>
                  </span>
                )}
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-300">
              {t('Candidates')} <span className="font-normal text-slate-500">· {t('Refreshes in')} <NoTranslate>{until((refreshDay ?? day + 1) + FM_BOARD_REFRESH_DAYS)}</NoTranslate></span>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-slate-500">
                {rerolls.left > 0 ? (
                  <>
                    {t('Rerolls left this month')}: <NoTranslate>{rerolls.left}/{FM_REROLLS_PER_MONTH}</NoTranslate>
                  </>
                ) : (
                  <>
                    {t('No rerolls left. Resets in')} <NoTranslate>{until(rerolls.resetDay)}</NoTranslate>
                  </>
                )}
              </span>
            <button
              onClick={() => report(reroll(), 'New candidates are in.')}
              disabled={rerolls.left <= 0 || cash < rerolls.cost}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RefreshCw className="h-3.5 w-3.5" /> {t('Reroll')}
              {rerolls.left > 0 && <> (<NoTranslate>{idr(rerolls.cost)}</NoTranslate>)</>}
            </button>
            </div>
          </div>
          {candidates.length === 0 && <p className="mt-2 text-xs text-slate-500">{t('No candidates left until the next refresh.')}</p>}
          <div className="mt-2 grid gap-3 md:grid-cols-3">
            {candidates.map((c) => (
              <ManagerCard key={c.id} person={c} hqCityId={hqCityId}>
                <button
                  onClick={() => report(hire(c.id), 'Financial Manager hired.')}
                  disabled={cash < getFinancialManagerSalary(c, hqCityId)}
                  className="w-full rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                >
                  {manager ? t('Replace with this one') : t('Hire (first month now)')}
                </button>
              </ManagerCard>
            ))}
          </div>
          </>
          )}
        </>
      )}
    </section>
  );
};
