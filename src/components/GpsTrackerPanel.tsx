import React from 'react';
import { Satellite } from 'lucide-react';
import { GPS_LAWYER_RECOVERY_HOURS, GPS_RECOVERY_HOURS, GPS_TRACKER_PRICE_IDR, GPS_WEAR, SCAM_RECOVERY_HOURS, SCAM_TOTAL_LOSS_PAYOUT_SHARE, SCAM_UNRECOVERED_CHANCE, SCAM_WEAR } from '../data/legalConfig';
import { useT } from '../i18n/useT';
import { useBudget } from '../store/useBudget';
import { useGameStore } from '../store/useGameStore';
import { showToast } from '../utils/toast';
import { NoTranslate } from './NoTranslate';

const idr = (n: number): string =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

/** Protection against renters who pawn the car */
export const GpsTrackerPanel: React.FC = () => {
  const t = useT();
  const owned = useGameStore((s) => s.upgrades.gpsTracker === true);
  const entity = useGameStore((s) => s.legalEntity);
  const cash = useBudget();
  const buy = useGameStore((s) => s.buyGpsTracker);
  const price = GPS_TRACKER_PRICE_IDR[entity];
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
          <Satellite className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-100">{t('GPS Tracker & Remote Kill-Switch')}</h3>
          <p className="text-xs text-slate-400">{t('Rentals of two days or more carry a small risk that the renter pawns the car. One purchase protects the whole fleet.')}</p>
        </div>
      </div>
      <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-slate-400">
          <p className="font-semibold text-rose-300">{t('Without a tracker')}</p>
          <p className="mt-1">{t('Recovery (days)')}: <NoTranslate>{SCAM_RECOVERY_HOURS[0] / 24}–{SCAM_RECOVERY_HOURS[1] / 24}</NoTranslate></p>
          <p>{t('Condition lost')}: <NoTranslate>{SCAM_WEAR}%</NoTranslate></p>
          <p>{t('Never found')}: <NoTranslate>{pct(SCAM_UNRECOVERED_CHANCE)}</NoTranslate> · {t('insurance pays')} <NoTranslate>{pct(SCAM_TOTAL_LOSS_PAYOUT_SHARE)} OTR</NoTranslate></p>
        </div>
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-slate-300">
          <p className="font-semibold text-emerald-300">{t('With a tracker')}</p>
          <p className="mt-1">{t('Police recovery')}: <NoTranslate>{GPS_RECOVERY_HOURS}h</NoTranslate> · {t('with a Corporate Lawyer')} <NoTranslate>{GPS_LAWYER_RECOVERY_HOURS}h</NoTranslate></p>
          <p>{t('Condition lost')}: <NoTranslate>{GPS_WEAR}%</NoTranslate></p>
          <p>{t('The car is always found. The unpaid rent is still lost.')}</p>
        </div>
      </div>
      {owned ? (
        <p className="mt-3 text-xs font-semibold text-emerald-300">{t('Installed')}</p>
      ) : (
        <button
          onClick={() => {
            const res = buy();
            showToast(res.ok ? 'ok' : 'err', t(res.ok ? 'GPS tracker installed.' : (res.error ?? 'Could not buy this upgrade.')));
          }}
          disabled={cash < price}
          className="mt-3 rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
        >
          {t('Buy')} (<NoTranslate>{idr(price)}</NoTranslate>)
        </button>
      )}
    </section>
  );
};
