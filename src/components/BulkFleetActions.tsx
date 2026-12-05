import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Layers } from 'lucide-react';
import {
  canOverhaul,
  getFuelGradeTargets,
  getCatalogItem,
  getCurrentDay,
  getFuelPrices,
  getServiceCostMultiplier,
  isHighCompression,
  needsBulkCare,
  planBulkCare,
  planBulkInsurance,
  planBulkOverhaul,
  planBulkRespray,
  type BulkPlan,
} from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useBudget } from '../store/useBudget';
import { useGameStore, type BulkResult } from '../store/useGameStore';
import type { FuelGradePolicy } from '../types/game';
import { BulkActions } from './BulkActions';
import { NoTranslate } from './NoTranslate';
import { formatIDR } from './pushEventLabels';

const COLLAPSED_KEY = 'rentcar_bulk_actions_collapsed';
/** From this total on, one tap is not enough */
const CONFIRM_FROM_IDR = 25_000_000;

const readCollapsed = (): boolean => {
  try {
    return window.localStorage.getItem(COLLAPSED_KEY) !== 'false';
  } catch {
    return true;
  }
};

/** An action waiting for confirmation. Its count and price are read live, as the fleet changes while the clock runs. */
interface Pending {
  label: string;
  run: () => BulkResult;
}

const button =
  'flex min-h-[40px] flex-col items-start justify-center rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-left text-xs font-medium text-slate-100 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40';
const groupTitle = 'mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500';

/** Collapsible card with actions for the whole fleet. It starts minimized so it takes one row. */
export const BulkFleetActions: React.FC<{ onResult: (type: 'ok' | 'err', text: string) => void }> = ({ onResult }) => {
  const t = useT();
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [pending, setPending] = useState<Pending | null>(null);
  const fleet = useGameStore((s) => s.fleet);
  const cash = useBudget();

  const attention = fleet.filter((v) => needsBulkCare(v) || canOverhaul(v)).length;

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    setPending(null);
    try {
      window.localStorage.setItem(COLLAPSED_KEY, String(next));
    } catch {
      /* storage unavailable: remembered until reload */
    }
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60">
      <button type="button" onClick={toggle} aria-expanded={!collapsed} className="flex min-h-[44px] w-full items-center gap-2 px-3 py-2 text-left">
        <Layers className="h-4 w-4 shrink-0 text-sky-400" />
        <span className="text-xs font-semibold text-slate-100">{t('Bulk Actions')}</span>
        <span className={`min-w-0 truncate rounded-full px-2 py-0.5 text-[10px] font-semibold ${attention ? 'bg-amber-500/15 text-amber-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
          {attention ? (
            <>
              <NoTranslate>{attention}</NoTranslate> {t('vehicles need attention')}
            </>
          ) : (
            t('All fleet optimal')
          )}
        </span>
        <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-[11px] text-slate-400">
          {collapsed ? t('Expand') : t('Minimize')}
          {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        </span>
      </button>
      {!collapsed && <Panel cash={cash} pending={pending} setPending={setPending} onResult={onResult} />}
    </div>
  );
};

/** Only mounted while open, so a minimized card does no planning */
const Panel: React.FC<{ cash: number; pending: Pending | null; setPending: (p: Pending | null) => void; onResult: (type: 'ok' | 'err', text: string) => void }> = ({
  cash,
  pending,
  setPending,
  onResult,
}) => {
  const t = useT();
  const fleet = useGameStore((s) => s.fleet);
  const marketEvents = useGameStore((s) => s.marketEvents);
  const upgrades = useGameStore((s) => s.upgrades);
  const hqCityId = useGameStore((s) => s.hqCityId);
  const legalEntity = useGameStore((s) => s.legalEntity);
  const companyColor = useGameStore((s) => s.companyColor);
  const day = useGameStore((s) => getCurrentDay(s.totalHoursElapsed));
  const care = useGameStore((s) => s.bulkServiceAndRefuel);
  const overhaul = useGameStore((s) => s.bulkOverhaul);
  const insure = useGameStore((s) => s.bulkSetInsurance);
  const respray = useGameStore((s) => s.bulkResprayOffColor);
  const setGrade = useGameStore((s) => s.bulkSetFuelGrade);

  const costMult = getServiceCostMultiplier(hqCityId, legalEntity);
  const mechanic = upgrades.inHouseMechanicLevel ?? 0;
  const carePlan = planBulkCare(fleet, getFuelPrices(marketEvents), upgrades, costMult, cash);
  const halfPlan = planBulkOverhaul(fleet, 'half', mechanic, costMult, cash);
  const fullPlan = planBulkOverhaul(fleet, 'full', mechanic, costMult, cash);
  const allRiskPlan = planBulkInsurance(fleet, 'all_risk', day, cash);
  const tloPlan = planBulkInsurance(fleet, 'tlo', day, cash);
  const resprayPlan = planBulkRespray(fleet, companyColor, cash);
  const premium = getFuelGradeTargets(fleet, 'ron92');
  const regular = getFuelGradeTargets(fleet, 'ron90');
  const wouldKnock = regular.filter((v) => {
    const spec = getCatalogItem(v.catalogId);
    return spec && isHighCompression(spec);
  }).length;

  const livePlans: Record<string, { items: unknown[]; total: number }> = {
    'Service & Refuel All': carePlan,
    'Half Overhaul All': halfPlan,
    'Full Overhaul All': fullPlan,
    'Insure All (All Risk)': allRiskPlan,
    'Respray All Off-Color': resprayPlan,
  };
  const waiting = pending ? livePlans[pending.label] : undefined;

  // The box sits at the top of the card; on a phone the button pressed may be a screen further down
  const confirmBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (pending) confirmBox.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [pending]);

  const execute = (action: Pending) => {
    setPending(null);
    const res = action.run();
    if (res.count === 0) onResult('err', t('Nothing was done: no eligible car, or not enough cash.'));
    else onResult('ok', `${t(action.label)}: ${res.count} ${t('units')}${res.totalCost > 0 ? ` · ${formatIDR(res.totalCost)}` : ''}.`);
  };

  const action = <T,>(label: string, plan: BulkPlan<T>, run: () => BulkResult, free = false) => {
    const count = plan.items.length;
    return (
      <button
        type="button"
        className={button}
        disabled={count === 0}
        onClick={() => (plan.total >= CONFIRM_FROM_IDR ? setPending({ label, run }) : execute({ label, run }))}
      >
        <span>{t(label)}</span>
        <span className="text-[11px] font-normal text-slate-400">
          <NoTranslate>{count < plan.eligible ? `${count}/${plan.eligible}` : plan.eligible}</NoTranslate> {t('units')}
          {!free && (
            <>
              {' · '}
              <NoTranslate>{formatIDR(count ? plan.total : plan.fullCost)}</NoTranslate>
            </>
          )}
          {count < plan.eligible && <> · {t('limited by cash')}</>}
        </span>
      </button>
    );
  };

  const gradeButton = (grade: FuelGradePolicy, label: string, count: number) => (
    <button type="button" className={button} disabled={count === 0} onClick={() => execute({ label, run: () => setGrade(grade) })}>
      <span>{t(label)}</span>
      <span className="text-[11px] font-normal text-slate-400">
        <NoTranslate>{count}</NoTranslate> {t('units')}
      </span>
    </button>
  );

  return (
    <div className="space-y-3 border-t border-slate-800 p-3">
      {pending && waiting && waiting.items.length > 0 && (
        <div ref={confirmBox} role="alertdialog" aria-label={t('Confirm bulk action')} className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-100">
          <p>
            {t('Spend this much at once?')} <strong>{t(pending.label)}</strong> · <NoTranslate>{waiting.items.length}</NoTranslate> {t('units')} ·{' '}
            <NoTranslate className="font-semibold">{formatIDR(waiting.total)}</NoTranslate>
          </p>
          <div className="mt-2 flex gap-2">
            <button onClick={() => execute(pending)} className="rounded-lg bg-amber-500 px-3 py-1.5 font-semibold text-slate-950 hover:bg-amber-400">
              {t('Confirm')}
            </button>
            <button onClick={() => setPending(null)} className="rounded-lg border border-slate-600 px-3 py-1.5 font-medium text-slate-200 hover:bg-slate-800">
              {t('Cancel')}
            </button>
          </div>
        </div>
      )}

      <div>
        <p className={groupTitle}>{t('Workshop')}</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {action('Service & Refuel All', carePlan, care)}
          {action('Half Overhaul All', halfPlan, () => overhaul('half'))}
          {action('Full Overhaul All', fullPlan, () => overhaul('full'))}
        </div>
      </div>

      <div>
        <p className={groupTitle}>{t('Insurance and paint')}</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {action('Insure All (All Risk)', allRiskPlan, () => insure('all_risk'))}
          {action('Set All TLO', tloPlan, () => insure('tlo'), true)}
          {action('Respray All Off-Color', resprayPlan, respray)}
        </div>
      </div>

      <div>
        <p className={groupTitle}>{t('Petrol grade')}</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {gradeButton('ron92', 'Fuel: All RON 92+', premium.length)}
          {gradeButton('ron90', 'Fuel: All RON 90', regular.length)}
        </div>
        {wouldKnock > 0 && (
          <p className="mt-1 text-[11px] text-amber-300/90">
            {t('Cars that would knock on RON 90 (faster wear, fouled injectors)')}: <NoTranslate>{wouldKnock}</NoTranslate>
          </p>
        )}
      </div>

      <BulkActions onResult={onResult} />
    </div>
  );
};
