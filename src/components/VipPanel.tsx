import React, { useState } from 'react';
import { useT } from '../i18n/useT';
import { Crown, Gavel, Lock, Scale, Siren } from 'lucide-react';
import {
  getVipLawsuitChance,
  VIP_DELAY_GRACE_HOURS,
  VIP_FAILURE_REPUTATION,
  VIP_MIN_CONDITION,
  VIP_MIN_FUEL,
  VIP_MIN_REPUTATION,
  VIP_NO_SHOW_GRACE_HOURS,
  VIP_SUCCESS_REPUTATION,
  getVipDispatchOptions,
  hasReadyVipCar,
  ownsQualifiedVipCar,
  VIP_SUBSTITUTE_PAYOUT_MULT,
  VIP_SUBSTITUTE_REPUTATION,
  getLivery,
  estimateLawsuitSettlement,
  getCatalogItem,
  getVipWindow,
  VIP_DISPATCH_OPENS_HOURS_BEFORE,
} from '../engine/simulation';
import { useGameStore } from '../store/useGameStore';
import type { VipBooking } from '../types/game';
import { formatClockTime, formatDuration, formatGameDate } from '../utils/time';
import { ConfirmModal } from './ConfirmModal';
import { NoTranslate } from './NoTranslate';
import { showToast } from '../utils/toast';

const idr = (n: number): string =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const Money: React.FC<{ value: number; className?: string }> = ({ value, className }) => (
  <NoTranslate className={className}>{idr(value)}</NoTranslate>
);

/** VIP offers from government and celebrity clients, plus any lawsuit waiting for a decision */
export const VipPanel: React.FC = () => {
  const t = useT();
  const fleet = useGameStore((s) => s.fleet);
  const bookings = useGameStore((s) => s.vipBookings);
  const cases = useGameStore((s) => s.legalCases);
  const reputation = useGameStore((s) => s.b2cReputation);
  const now = useGameStore((s) => s.totalHoursElapsed);
  const legalLevel = useGameStore((s) => s.upgrades.legalCounselLevel ?? 0);
  const lawyerLevel = useGameStore((s) => s.upgrades.lawyerLevel ?? 0);
  const companyColor = useGameStore((s) => s.companyColor);
  const legalEntity = useGameStore((s) => s.legalEntity);
  const floodEvents = useGameStore((s) => s.marketEvents);
  const floodCity = useGameStore((s) => s.hqCityId);
  const livery = getLivery({ companyColor, legalEntity, marketEvents: floodEvents, hqCityId: floodCity });
  const accept = useGameStore((s) => s.acceptVipBooking);
  const decline = useGameStore((s) => s.declineVipBooking);
  const dispatchVip = useGameStore((s) => s.dispatchVipBooking);
  const resolveCase = useGameStore((s) => s.resolveLegalCase);

  const [confirming, setConfirming] = useState<VipBooking | null>(null);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const setMessage = (m: { ok: boolean; text: string } | null) => {
    if (m) showToast(m.ok ? 'ok' : 'err', m.text);
  };

  const hasVipJobRunning = fleet.some((v) => v.activeRental?.vip);
  const unlocked = reputation >= VIP_MIN_REPUTATION;

  if (bookings.length === 0 && cases.length === 0 && !hasVipJobRunning && unlocked) return null;

  const acceptBooking = (booking: VipBooking) => {
    const res = accept(booking.id);
    setMessage(res.ok ? { ok: true, text: `Accepted: ${booking.title}. Send a car when the window opens.` } : { ok: false, text: res.error ?? 'Could not accept.' });
  };

  /** A ready flagship means no questions; otherwise spell out what the player is signing up for */
  const requestAccept = (booking: VipBooking) => {
    if (ownsQualifiedVipCar(fleet, booking) && hasReadyVipCar(fleet, booking, livery)) acceptBooking(booking);
    else setConfirming(booking);
  };

  const onAccept = () => {
    if (!confirming) return;
    acceptBooking(confirming);
    setConfirming(null);
  };

  const ownsFlagship = confirming !== null && ownsQualifiedVipCar(fleet, confirming);

  return (
    <section className="space-y-3">

      {/* Lawsuits */}
      {cases.map((c) => (
        <div key={c.id} className="rounded-xl border border-rose-500/40 bg-rose-500/5 p-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-rose-200">
            <Gavel className="h-4 w-4 text-rose-400" />
            {t('Lawsuit:')}{' '}{t(c.title)}
          </h3>
          <p className="mt-1 text-xs text-slate-300">
            <NoTranslate>{t(c.clientName)}</NoTranslate>{' '}{t('is suing over the failed job and wants')}{' '}<Money value={c.settlement} className="font-semibold" />{t('. It settles by itself in')}{' '}{formatDuration(Math.max(0, c.dueHour - now))}{' '}{t('if you do nothing.')}
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <button
              onClick={() => resolveCase(c.id, 'settle')}
              className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-left text-xs hover:bg-slate-700"
            >
              <strong className="block text-slate-100">{t('Settle')}</strong>
              <span className="text-slate-400">
                {t('Pay')}{' '}<Money value={c.settlement} />{' '}{t('and it ends here.')}
              </span>
            </button>
            <button
              onClick={() => {
                const res = resolveCase(c.id, 'fight');
                setMessage({ ok: Boolean(res.won), text: res.won ? `You won the case: ${c.title}. Nothing to pay.` : `You lost the case: ${c.title}. Damages paid and −3 reputation.` });
              }}
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-left text-xs hover:bg-amber-500/20"
            >
              <strong className="block text-amber-200">{t('Fight in court (')}{Math.round(c.fightWinChance * 100)}{t('% to win)')}</strong>
              <span className="text-slate-400">
                {t('Win and pay nothing. Lose and pay')}{' '}<Money value={c.settlement * 2} />{t(', plus −3 reputation.')}
              </span>
            </button>
          </div>
        </div>
      ))}

      {/* Locked teaser */}
      {!unlocked && bookings.length === 0 && (
        <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-xs text-slate-400">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400/70" />
          <p>
            <strong className="text-slate-200">{t('VIP bookings')}</strong>{' '}{t('unlock at')}{' '}{VIP_MIN_REPUTATION}{t('% reputation (you\'re at')}{' '}{Math.round(reputation)}{t('%). Governments and celebrities then rent flagship Special cars for big days, and pay several times the normal rate.')}
          </p>
        </div>
      )}

      {/* Offers */}
      {bookings.map((b) => {
        const window = getVipWindow(b, now);
        const { vehicles: eligible, substitute } = getVipDispatchOptions(fleet, b, livery);
        const selected = picked[b.id] || eligible[0]?.uid || '';
        const chance = Math.round(getVipLawsuitChance(b.clientType, legalLevel, lawyerLevel) * 100);
        const accepted = b.status === 'accepted';

        return (
          <div key={b.id} className="rounded-xl border border-amber-500/40 bg-gradient-to-br from-amber-500/10 to-transparent p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  <Crown className="h-3.5 w-3.5" />
                  {t('VIP ·')}{' '}{b.clientType === 'government' ? t('Government') : t('Celebrity')}
                  {accepted && <span className="ml-1 rounded bg-amber-500 px-1.5 py-0.5 text-[10px] text-slate-950">{t('Accepted')}</span>}
                </p>
                <h3 className="mt-1 text-base font-bold text-slate-100">{t(b.title)}</h3>
                <p className="text-xs text-slate-400"><NoTranslate>{t(b.clientName)}</NoTranslate> · {t(b.description)}</p>
              </div>
              <div className="text-right">
                <Money value={b.payout} className="text-lg font-bold text-emerald-400" />
                <p className="text-[11px] text-slate-400">{t('for')}{' '}{b.durationDays}{' '}{t('day')}{b.durationDays === 1 ? '' : 's'}</p>
              </div>
            </div>

            <p className="mt-2 text-xs text-slate-300">
              {t('Pickup')}{' '}<strong>{formatGameDate(b.pickupHour)}, {formatClockTime(b.pickupHour)}</strong> · {b.destinationLabel}
              {now < b.pickupHour && <span className="text-amber-300"> · {t('in')} {formatDuration(b.pickupHour - now)}</span>}
            </p>

            <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
              {[
                'Special class, new, list price Rp 2 miliar+',
                `${b.minSeats}+ seats`,
                `Condition ${VIP_MIN_CONDITION}%+`,
                `Fuel ${VIP_MIN_FUEL}%+`,
                'Company colour',
                ...(b.powertrainRule ? [b.powertrainRule === 'ev' ? 'Electric only' : 'Hybrid or electric only'] : []),
              ].map((req) => (
                <span key={req} className="rounded bg-slate-800 px-2 py-0.5 text-slate-300">
                  {t(req)}
                </span>
              ))}
            </div>

            {!accepted ? (
              <>
                <p className="mt-3 flex items-start gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/5 px-3 py-2 text-[11px] text-rose-200">
                  <Siren className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span className="min-w-0 leading-relaxed">
                    {t('If it goes wrong: −')}{VIP_FAILURE_REPUTATION}{' '}{t('reputation, no payout, and a')}{' '}{chance}{t('% chance of a lawsuit (about')}{' '}
                    <Money value={estimateLawsuitSettlement(b.payout, legalLevel)} />
                    {t('). A clean job gives +')}{VIP_SUCCESS_REPUTATION}{' '}{t('reputation.')}
                  </span>
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => requestAccept(b)}
                    disabled={!unlocked}
                    className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                  >
                    {unlocked ? t('Accept job') : `Needs ${VIP_MIN_REPUTATION}% reputation`}
                  </button>
                  <button
                    onClick={() => decline(b.id)}
                    className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
                  >
                    {t('Decline')}
                  </button>
                </div>
              </>
            ) : (
              <div className="mt-3">
                {window === 'early' ? (
                  <p className="rounded-lg bg-slate-800/70 px-3 py-2 text-xs text-slate-300">
                    {t('Sending a car opens')}{' '}{VIP_DISPATCH_OPENS_HOURS_BEFORE}{' '}{t('hours before pickup, in')}{' '}
                    {formatDuration(b.pickupHour - VIP_DISPATCH_OPENS_HOURS_BEFORE - now)}{t('. Use the time to service and fill up your car.')}
                  </p>
                ) : eligible.length === 0 ? (
                  <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                    {substitute ? (
                      <>{t('No substitute is ready. Free up a non-LCGC car with enough seats, in your fleet colour and fit to drive. It must be on the road within')}{' '}<NoTranslate>{VIP_NO_SHOW_GRACE_HOURS}</NoTranslate>{' '}{t('hours after pickup time.')}</>
                    ) : (
                      <>{t('No qualifying car right now. Service and refuel a new flagship Special car (condition')}{' '}{VIP_MIN_CONDITION}{t('%+, fuel')}{' '}{VIP_MIN_FUEL}{t('%+). The car must be on the road within')}{' '}{VIP_NO_SHOW_GRACE_HOURS}{' '}{t('hours after pickup time.')}</>
                    )}
                  </p>
                ) : (
                  <div className="space-y-2">
                  {substitute && (
                    <p className="flex flex-wrap items-center gap-1.5 text-[11px] text-orange-200">
                      <span className="rounded bg-orange-500/25 px-1.5 py-0.5 font-bold uppercase tracking-wide">{t('VIP Substitute')}</span>
                      <span>
                        {t('Pays')}{' '}<Money value={Math.round(b.payout * VIP_SUBSTITUTE_PAYOUT_MULT)} className="font-semibold" /> · <NoTranslate>−{VIP_SUBSTITUTE_REPUTATION}</NoTranslate>{' '}{t('reputation')}
                      </span>
                    </p>
                  )}
                  <div className="flex gap-2">
                    <select
                      value={selected}
                      onChange={(e) => setPicked((p) => ({ ...p, [b.id]: e.target.value }))}
                      className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    >
                      {eligible.map((v) => {
                        const spec = getCatalogItem(v.catalogId);
                        return (
                          <option key={v.uid} value={v.uid}>
                            <NoTranslate>{spec?.brand}</NoTranslate> <NoTranslate>{spec?.model}</NoTranslate> (<NoTranslate>{v.plateNumber}</NoTranslate>) — {Math.round(v.condition)}{t('% cond')}
                          </option>
                        );
                      })}
                    </select>
                    <button
                      onClick={() => {
                        const res = dispatchVip(b.id, selected);
                        setMessage(res.ok ? { ok: true, text: `VIP car sent for ${b.title}. Keep delays under ${VIP_DELAY_GRACE_HOURS} hours.` } : { ok: false, text: res.error ?? 'Could not send the car.' });
                      }}
                      className="shrink-0 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                    >
                      {substitute ? t('Send substitute') : t('Send car')}
                    </button>
                  </div>
                  </div>
                )}
                <p className="mt-2 text-[11px] text-slate-500">
                  {t('Total roadside delays over')}{' '}{VIP_DELAY_GRACE_HOURS}{' '}{t('hours fail the job. An HQ roadside unit or a paid fix keeps you inside that; the free, slow options usually don\'t.')}
                </p>
              </div>
            )}
          </div>
        );
      })}

      {hasVipJobRunning && (
        <p className="flex items-center gap-1.5 text-[11px] text-amber-300/80">
          <Scale className="h-3.5 w-3.5" />
          {t('A VIP job is on the road. Watch the Live Map for road events.')}
        </p>
      )}

      <ConfirmModal
        open={confirming !== null}
        tone="danger"
        title={ownsFlagship ? 'No flagship is ready' : 'You own no flagship car yet'}
        message={
          confirming ? (
            <>
              <strong className="block text-slate-100">{t(confirming.title)}</strong>
              {ownsFlagship ? (
                <span className="mt-1 block">
                  {t('None of your Premium/Special cars for this job is free and ready (idle, in your colour, with condition and fuel of at least')}{' '}<NoTranslate>{VIP_MIN_CONDITION}%</NoTranslate>{t('). Because you own one, non-Premium substitutes are prohibited. Missing the pickup costs')}{' '}<NoTranslate>−{VIP_FAILURE_REPUTATION}</NoTranslate>{' '}{t('reputation and can bring a lawsuit of about')}{' '}<Money value={estimateLawsuitSettlement(confirming.payout, legalLevel)} /> (<NoTranslate>{Math.round(getVipLawsuitChance(confirming.clientType, legalLevel, lawyerLevel) * 100)}%</NoTranslate>{' '}{t('chance')}).
                </span>
              ) : (
                <span className="mt-1 block">
                  {t('You own no Premium/Special car for this job. You may send a non-Premium substitute (not an LCGC) to avoid a lawsuit, but you receive only a quarter of the pay,')}{' '}<Money value={Math.round(confirming.payout * VIP_SUBSTITUTE_PAYOUT_MULT)} className="font-semibold" />{t(', and lose')}{' '}<NoTranslate>{VIP_SUBSTITUTE_REPUTATION}</NoTranslate>{' '}{t('reputation. It needs at least')}{' '}<NoTranslate>{confirming.minSeats}</NoTranslate>{' '}{t('seats and your fleet colour. Sending nothing, or long roadside delays, still fails the job.')}
                </span>
              )}
            </>
          ) : (
            ''
          )
        }
        confirmLabel="Accept Anyway"
        cancelLabel="Cancel"
        onConfirm={onAccept}
        onCancel={() => setConfirming(null)}
      />
    </section>
  );
};
