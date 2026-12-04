import React, { useState } from 'react';
import { Fuel, Shield } from 'lucide-react';
import { ALL_RISK_DEDUCTIBLE_IDR, ALL_RISK_FLOOD_COVER, ALL_RISK_PREMIUM_RATE, KNOCK_WEAR_MULT, RON92_PRICE_MULT } from '../data/legalConfig';
import { getAllRiskPremium, getCurrentDay, getFuelPolicy, getInsurance, isHighCompression } from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useBudget } from '../store/useBudget';
import { useGameStore } from '../store/useGameStore';
import type { OwnedVehicle, VehicleCatalogItem } from '../types/game';
import { showToast } from '../utils/toast';
import { ConfirmModal } from './ConfirmModal';
import { NoTranslate } from './NoTranslate';

const idr = (n: number): string =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const Segment: React.FC<{ active: boolean; tone: string; onClick: () => void; title: string; children: React.ReactNode }> = ({ active, tone, onClick, title, children }) => (
  <button
    type="button"
    aria-pressed={active}
    title={title}
    onClick={() => !active && onClick()}
    className={`whitespace-nowrap px-2.5 py-1 text-[11px] font-semibold transition ${active ? tone : 'bg-slate-900 text-slate-400 hover:bg-slate-800'}`}
  >
    {children}
  </button>
);

const group = 'inline-flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400';
const pill = 'inline-flex shrink-0 overflow-hidden rounded-md border border-slate-700';

/** Insurance and petrol choices on a Garage card */
export const VehicleProtection: React.FC<{ vehicle: OwnedVehicle; spec: VehicleCatalogItem }> = ({ vehicle, spec }) => {
  const t = useT();
  const day = useGameStore((s) => getCurrentDay(s.totalHoursElapsed));
  const cash = useBudget();
  const toggle = useGameStore((s) => s.toggleVehicleInsurance);
  const setGrade = useGameStore((s) => s.setVehicleFuelGrade);
  const [confirming, setConfirming] = useState(false);
  const insurance = getInsurance(vehicle);
  const policy = getFuelPolicy(vehicle, spec);
  const premium = getAllRiskPremium(spec);
  const daysPaid = Math.max(0, (vehicle.insurancePaidUntilDay ?? 0) - day);
  const knocking = policy === 'ron90' && isHighCompression(spec);

  const apply = () => {
    const res = toggle(vehicle.uid);
    if (!res.ok) showToast('err', t(res.error ?? 'Could not change the insurance.'));
  };

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className={group}>
        <Shield className="h-3.5 w-3.5 text-sky-400" />
        {t('Insurance')}
        <span className={pill}>
          <Segment active={insurance === 'tlo'} tone="bg-slate-600 text-white" onClick={apply} title={t('Total loss only: comes with ownership. Accident and flood repairs are yours to pay.')}>
            <NoTranslate>TLO</NoTranslate>
          </Segment>
          <Segment
            active={insurance === 'all_risk'}
            tone="bg-sky-600 text-white"
            onClick={() => (daysPaid > 0 ? apply() : setConfirming(true))}
            title={`${t('Covers collision repairs apart from a small own risk, and most flood engine damage.')} ${idr(premium)}`}
          >
            <NoTranslate>All Risk</NoTranslate>
          </Segment>
        </span>
        {daysPaid > 0 && (
          <span className="text-slate-500">
            {t('paid, days left')}: <NoTranslate>{daysPaid}</NoTranslate>
          </span>
        )}
      </span>

      {policy && (
        <span className={group}>
          <Fuel className="h-3.5 w-3.5 text-amber-400" />
          {t('Petrol')}
          <span className={pill}>
            <Segment active={policy === 'ron90'} tone={knocking ? 'bg-rose-600 text-white' : 'bg-slate-600 text-white'} onClick={() => setGrade(vehicle.uid, 'ron90')} title={t('Normal price. Premium engines knock on it: faster wear and fouled injectors.')}>
              <NoTranslate>RON 90</NoTranslate>
            </Segment>
            <Segment active={policy === 'ron92'} tone="bg-emerald-600 text-white" onClick={() => setGrade(vehicle.uid, 'ron92')} title={t('Dearer at every refuel, with no knocking. Subsidised petrol is not used.')}>
              <NoTranslate>RON 92+</NoTranslate>
            </Segment>
          </span>
          {policy === 'ron92' && <NoTranslate className="text-slate-500">+{Math.round((RON92_PRICE_MULT - 1) * 100)}%</NoTranslate>}
          {knocking && (
            <span className="font-semibold text-rose-300">
              {t('Knocking')} · {t('wear')} <NoTranslate>×{KNOCK_WEAR_MULT}</NoTranslate>
            </span>
          )}
        </span>
      )}

      <ConfirmModal
        open={confirming}
        title="Switch to All Risk?"
        confirmLabel="Pay premium"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          apply();
        }}
        message={
          <div className="space-y-2">
            <p>
              <NoTranslate>{`${spec.brand} ${spec.model} (${vehicle.plateNumber})`}</NoTranslate>
            </p>
            <p>
              {t('Annual premium')} (<NoTranslate>{(ALL_RISK_PREMIUM_RATE * 100).toLocaleString('id-ID')}%</NoTranslate>): <NoTranslate>{idr(premium)}</NoTranslate>
            </p>
            <p>
              {t('Own risk per collision repair')}: <NoTranslate>{idr(ALL_RISK_DEDUCTIBLE_IDR)}</NoTranslate> · {t('Flood engine damage covered')}: <NoTranslate>{Math.round(ALL_RISK_FLOOD_COVER * 100)}%</NoTranslate>
            </p>
            <p className="text-xs text-slate-400">{t('It renews by itself each year while you have the cash. Switching back to TLO gives no refund.')}</p>
            {cash < premium && <p className="text-xs text-rose-300">{t('Not enough cash for the All Risk premium.')}</p>}
          </div>
        }
      />
    </div>
  );
};
