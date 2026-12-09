import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';
import { NoTranslate } from './NoTranslate';

const Row: React.FC<{ label: string; hint: string; value: number; trips: number; bar: string }> = ({ label, hint, value, trips, bar }) => {
  const t = useT();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-semibold text-slate-100">{label}</span>
        <NoTranslate className="font-mono text-xs font-bold text-slate-100">{Math.round(value)}%</NoTranslate>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-800" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}>
        <div className={`h-full rounded-full ${bar}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </div>
      <p className="mt-1 text-[10px] text-slate-400">
        {hint} · <NoTranslate>{trips}</NoTranslate> {t('trips completed')}
      </p>
    </div>
  );
};

/** The Overall reputation pill, with the B2C and B2B scores behind it on hover, focus or tap */
export const ReputationBreakdown: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  const t = useT();
  const reputation = useGameStore((s) => s.reputation);
  const b2c = useGameStore((s) => s.b2cReputation);
  const b2b = useGameStore((s) => s.b2bReputation);
  const b2cTrips = useGameStore((s) => s.b2cTripsCompleted);
  const b2bTrips = useGameStore((s) => s.b2bTripsCompleted);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement | null>(null);
  const card = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  // The card floats above everything, so a clipped header cannot cut it off
  useLayoutEffect(() => {
    if (!open || !box.current) return;
    const r = box.current.getBoundingClientRect();
    setPos({ top: r.bottom + 8, left: Math.max(8, Math.min(r.left, window.innerWidth - 264)) });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node) && !card.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  return (
    <div
      ref={box}
      className={`relative ${className}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
      // A finger has no hover: a tap opens and closes it
      onPointerUp={(e) => e.pointerType !== 'mouse' && setOpen((o) => !o)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false);
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setOpen((o) => !o);
        }
      }}
      onFocus={() => setOpen(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setOpen(false)}
      tabIndex={0}
      role="button"
      aria-expanded={open}
      aria-label={t('Reputation breakdown')}
    >
      {children}
      {open &&
        createPortal(
        <div
          ref={card}
          role="tooltip"
          style={{ top: pos.top, left: pos.left }}
          className="fixed z-[1200] w-64 space-y-3 rounded-xl border border-slate-600 bg-slate-900 p-3 text-left shadow-2xl shadow-black/50"
        >
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-bold text-slate-100">{t('Overall reputation')}</span>
            <NoTranslate className="font-mono text-sm font-bold text-amber-300">{Math.round(reputation)}%</NoTranslate>
          </div>
          <Row label={t('B2C (Retail)')} hint={t('Passenger rentals')} value={b2c} trips={b2cTrips} bar="bg-sky-500" />
          <Row label={t('B2B (Commercial)')} hint={t('Corporate and cargo')} value={b2b} trips={b2bTrips} bar="bg-emerald-500" />
          <p className="text-[10px] leading-snug text-slate-400">
            {t('Overall blends both by completed trips, plus 3 points when both reach 75%. Banks read Overall; retail bookings and VIP jobs read B2C.')}
          </p>
        </div>,
        document.body
      )}
    </div>
  );
};
