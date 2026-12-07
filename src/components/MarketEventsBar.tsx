import React from 'react';
import { useT } from '../i18n/useT';
import { BadgeCheck, CloudRain, Fuel, PartyPopper, ShieldAlert, Sparkles, TrendingDown, Zap } from 'lucide-react';
import { describeMarketEffects, getCurrentDay } from '../engine/simulation';
import { getActivePemutihan, getPemutihanDaysLeft } from '../data/legalConfig';
import { NoTranslate } from './NoTranslate';
import { useGameStore } from '../store/useGameStore';
import type { MarketEventKind } from '../types/game';
import { formatDuration } from '../utils/time';

const KIND_STYLE: Record<MarketEventKind, { icon: React.ReactNode; tone: string }> = {
  fuel_price_hike: { icon: <Fuel className="h-3.5 w-3.5" />, tone: 'border-rose-500/40 bg-rose-500/10 text-rose-200' },
  fuel_price_cut: { icon: <Fuel className="h-3.5 w-3.5" />, tone: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200' },
  electricity_tariff_hike: { icon: <Zap className="h-3.5 w-3.5" />, tone: 'border-amber-500/40 bg-amber-500/10 text-amber-200' },
  holiday_rush: { icon: <PartyPopper className="h-3.5 w-3.5" />, tone: 'border-violet-500/40 bg-violet-500/10 text-violet-200' },
  flooding: { icon: <CloudRain className="h-3.5 w-3.5" />, tone: 'border-sky-500/40 bg-sky-500/10 text-sky-200' },
  low_season: { icon: <TrendingDown className="h-3.5 w-3.5" />, tone: 'border-slate-600 bg-slate-800/60 text-slate-300' },
};

/** Strip of currently active seasonal/market events with their effects and time left */
export const MarketEventsBar: React.FC = () => {
  const t = useT();
  const events = useGameStore((s) => s.marketEvents);
  const now = useGameStore((s) => s.totalHoursElapsed);
  const scandalUntilDay = useGameStore((s) => s.scandalUntilDay);
  const viralBoostUntilDay = useGameStore((s) => s.viralBoostUntilDay);
  const currentDay = getCurrentDay(now);

  // Company-wide statuses sit in the same strip as the market events
  const statuses: Array<{ id: string; icon: React.ReactNode; tone: string; title: string; hint: string; effects: string[]; left: React.ReactNode }> = [];
  const pemutihan = getActivePemutihan(currentDay);
  if (pemutihan) {
    const daysLeft = getPemutihanDaysLeft(currentDay, pemutihan);
    statuses.push({
      id: 'pemutihan',
      icon: <BadgeCheck className="h-3.5 w-3.5" />,
      tone: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200',
      title: pemutihan.name,
      hint: 'Tax amnesty: late tax penalties and re-plating (mutasi) fees are waived for idle cars. Each one waits 12 hours at Samsat (the vehicle registry office).',
      effects: ['Late penalty waived', 'Free re-plate', '12h Samsat wait'],
      left: daysLeft === 0 ? t('ends today') : <><NoTranslate>{daysLeft}</NoTranslate> {t('d left')}</>,
    });
  }
  if (scandalUntilDay !== undefined && currentDay <= scandalUntilDay) {
    statuses.push({
      id: 'scandal',
      icon: <ShieldAlert className="h-3.5 w-3.5" />,
      tone: 'border-rose-500/40 bg-rose-500/10 text-rose-200',
      title: 'PR Scandal',
      hint: 'Your bribe was exposed: −40% customer demand, no VIP offers and frozen credit until the scandal passes.',
      effects: ['−40% demand', 'No VIP offers', 'Credit frozen'],
      left: <><NoTranslate>{scandalUntilDay - currentDay + 1}</NoTranslate> {t('d left')}</>,
    });
  }
  if (viralBoostUntilDay !== undefined && currentDay <= viralBoostUntilDay) {
    statuses.push({
      id: 'viral',
      icon: <Sparkles className="h-3.5 w-3.5" />,
      tone: 'border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-200',
      title: 'Viral CSR Boost',
      hint: 'Your relief mission went viral: +40% customer demand and +20% rental rates, mostly SUV, MPV and Premium bookings.',
      effects: ['+40% demand', '+20% rates'],
      left: <><NoTranslate>{viralBoostUntilDay - currentDay + 1}</NoTranslate> {t('d left')}</>,
    });
  }
  if ((!events || events.length === 0) && statuses.length === 0) return null;

  return (
    <div className="border-b border-slate-800/80 bg-slate-900/40">
      <div className="no-scrollbar mx-auto flex max-w-7xl flex-nowrap gap-2 overflow-x-auto px-4 py-2 md:flex-wrap md:overflow-x-visible">
        {statuses.map((st) => (
          <div key={st.id} title={t(st.hint)} className={`flex shrink-0 items-center whitespace-nowrap md:shrink md:flex-wrap md:whitespace-normal gap-x-2 gap-y-1 rounded-lg border px-2.5 py-1 text-xs ${st.tone}`}>
            <span className="flex items-center gap-1.5 font-semibold">
              {st.icon}
              {t(st.title)}
            </span>
            {st.effects.map((fx) => (
              <span key={fx} className="rounded bg-black/25 px-1.5 py-0.5 text-[10px] font-semibold">
                {t(fx)}
              </span>
            ))}
            <span className="text-[10px] opacity-70">{st.left}</span>
          </div>
        ))}
        {(events ?? []).map((e) => {
          const style = KIND_STYLE[e.kind];
          return (
            <div
              key={e.id}
              title={t(e.description)}
              className={`flex shrink-0 items-center gap-x-2 gap-y-1 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs md:shrink md:flex-wrap md:whitespace-normal ${style.tone}`}
            >
              <span className="flex items-center gap-1.5 font-semibold">
                {style.icon}
                {t(e.title)}
              </span>
              {describeMarketEffects(e.effects).map((fx) => (
                <span key={fx} className="rounded bg-black/25 px-1.5 py-0.5 text-[10px] font-semibold">
                  {t(fx)}
                </span>
              ))}
              <span className="text-[10px] opacity-70">{formatDuration(e.endHour - now)}{' '}{t('left')}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
