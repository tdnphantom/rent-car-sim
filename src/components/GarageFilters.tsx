import React from 'react';
import { AlertTriangle, Building2 } from 'lucide-react';
import { countGarageCars } from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';
import { needsAttention, type GaragePrefs, type StatusFilter } from '../utils/garage';
import { GarageName } from './GarageName';
import { NoTranslate } from './NoTranslate';

const pill = (active: boolean, tone: 'sky' | 'amber' | 'rose' = 'sky') =>
  `inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
    active
      ? tone === 'amber'
        ? 'border-amber-500 bg-amber-500 text-slate-950'
        : tone === 'rose'
          ? 'border-rose-500 bg-rose-600 text-white'
          : 'border-sky-500 bg-sky-600 text-white'
      : tone === 'amber'
        ? 'border-amber-500/60 bg-amber-500/10 text-amber-300'
        : tone === 'rose'
          ? 'border-rose-500/60 bg-rose-500/10 text-rose-300'
          : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
  }`;

/** The two bars above the fleet: which garage, and which state */
export const GarageFilters: React.FC<{ prefs: GaragePrefs; onChange: (next: GaragePrefs) => void; onManage: () => void }> = ({ prefs, onChange, onManage }) => {
  const t = useT();
  const fleet = useGameStore((s) => s.fleet);
  const garages = useGameStore((s) => s.garages) ?? [];
  const overflow = fleet.filter((v) => v.parking?.overflow);
  const capacity = garages.reduce((sum, g) => sum + (g.evicted ? 0 : g.capacity), 0);
  const chips: Array<[StatusFilter, string, number]> = [
    ['all', 'All', fleet.length],
    ['ready', 'Idle', fleet.filter((v) => v.status === 'idle').length],
    ['trip', 'On trip', fleet.filter((v) => v.status === 'rented').length],
    ['attention', 'Needs Attention', fleet.filter(needsAttention).length],
  ];

  return (
    <div className="space-y-2" data-tour="garage-bar">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0" role="group" aria-label={t('Filter by garage')}>
        <button onClick={() => onChange({ ...prefs, garage: 'all' })} aria-pressed={prefs.garage === 'all'} className={pill(prefs.garage === 'all')}>
          {t('All')} <NoTranslate>({fleet.length - overflow.length}/{capacity})</NoTranslate>
        </button>
        {overflow.length > 0 && (
          <button
            onClick={() => onChange({ ...prefs, garage: 'overflow' })}
            aria-pressed={prefs.garage === 'overflow'}
            className={pill(prefs.garage === 'overflow', overflow.some((v) => v.parking?.overflow === 'street') ? 'rose' : 'amber')}
          >
            <AlertTriangle className="h-3 w-3" />
            {t('Overflow')} <NoTranslate>({overflow.length})</NoTranslate>
          </button>
        )}
        {garages.map((g) => (
          <button key={g.id} onClick={() => onChange({ ...prefs, garage: g.id })} aria-pressed={prefs.garage === g.id} className={pill(prefs.garage === g.id, g.evicted ? 'rose' : 'sky')}>
            <span><GarageName garage={g} /></span> <NoTranslate>({countGarageCars(fleet, g.id)}/{g.capacity})</NoTranslate>
          </button>
        ))}
      </div>
        <button onClick={onManage} className="inline-flex shrink-0 self-end sm:self-start items-center gap-1.5 rounded-lg border border-sky-500/50 bg-sky-500/10 px-2.5 py-1 text-[11px] font-bold text-sky-300 hover:bg-sky-500/20">
          <Building2 className="h-3.5 w-3.5" />
          {t('Property & Garages')}
        </button>
      </div>
      <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0" role="group" aria-label={t('Quick status')}>
        {chips.map(([key, label, count]) => (
          <button key={key} onClick={() => onChange({ ...prefs, status: key })} aria-pressed={prefs.status === key} className={pill(prefs.status === key)}>
            {t(label)} <NoTranslate className="opacity-80">{count}</NoTranslate>
          </button>
        ))}
      </div>
    </div>
  );
};
