import React from 'react';
import { LayoutGrid, List, Search } from 'lucide-react';
import { CLASS_LABEL, CLASS_ORDER, getBookingClass, getCatalogItem } from '../engine/simulation';
import { useT } from '../i18n/useT';
import type { OwnedVehicle } from '../types/game';
import {
  DEFAULT_GARAGE_PREFS,
  countFleet,
  type GaragePrefs,
  type SortKey,
  type StatusFilter,
  type ViewMode,
} from '../utils/garage';

interface GarageToolbarProps {
  fleet: OwnedVehicle[];
  prefs: GaragePrefs;
  onChange: (next: GaragePrefs) => void;
  /** The view actually in use (auto resolved) */
  view: 'cards' | 'compact';
  shown: number;
}

const chip = (active: boolean, tone: 'sky' | 'amber' | 'rose' = 'sky') =>
  `inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
    active
      ? tone === 'amber'
        ? 'border-amber-500 bg-amber-500 text-slate-950'
        : tone === 'rose'
          ? 'border-rose-500 bg-rose-500 text-white'
          : 'border-sky-500 bg-sky-600 text-white'
      : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
  }`;

/** Filters, search, sort and view mode for a big fleet */
export const GarageToolbar: React.FC<GarageToolbarProps> = ({ fleet, prefs, onChange, view, shown }) => {
  const t = useT();
  const counts = countFleet(fleet);
  const set = (patch: Partial<GaragePrefs>) => onChange({ ...prefs, ...patch });
  const ownedClasses = CLASS_ORDER.filter((c) => fleet.some((v) => { const s = getCatalogItem(v.catalogId); return s && getBookingClass(s) === c; }));
  const filtered = prefs.status !== 'all' || prefs.category !== null || prefs.search.trim() !== '';

  const statusChip = (key: StatusFilter, label: string, count: number, tone: 'sky' | 'amber' | 'rose' = 'sky', hideWhenZero = false) => {
    if (hideWhenZero && count === 0 && prefs.status !== key) return null;
    return (
      <button key={key} onClick={() => set({ status: prefs.status === key ? 'all' : key })} aria-pressed={prefs.status === key} className={chip(prefs.status === key, tone)}>
        {label} <span className="opacity-80">{count}</span>
      </button>
    );
  };

  return (
    <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3" role="search" aria-label={t('Filter your fleet')}>
      <div className="flex flex-wrap items-center gap-1.5">
        <button onClick={() => set({ status: 'all' })} aria-pressed={prefs.status === 'all'} className={chip(prefs.status === 'all')}>
          {t('All')} <span className="opacity-80">{fleet.length}</span>
        </button>
        {statusChip('ready', t('Ready'), counts.ready)}
        {statusChip('trip', t('On trip'), counts.trip)}
        {statusChip('service', t('In service'), counts.service)}
        <span className="mx-1 hidden h-4 w-px bg-slate-700 sm:inline-block" aria-hidden="true" />
        {statusChip('decision', t('Needs a decision'), counts.decision, 'rose', true)}
        {statusChip('taxoverdue', t('Tax overdue'), counts.taxOverdue, 'rose', true)}
        {statusChip('lowfuel', t('Low fuel'), counts.lowFuel, 'amber', true)}
        {statusChip('worn', t('Worn'), counts.worn, 'amber', true)}
        {statusChip('reserved', t('Reserved'), counts.reserved, 'amber', true)}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {ownedClasses.length > 1 && (
          <div className="flex flex-wrap gap-1" role="group" aria-label={t('Class')}>
            {ownedClasses.map((c) => (
              <button key={c} onClick={() => set({ category: prefs.category === c ? null : c })} aria-pressed={prefs.category === c} className={chip(prefs.category === c)}>
                {t(CLASS_LABEL[c])}
              </button>
            ))}
          </div>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <label className="relative">
            <span className="sr-only">{t('Search plate or model')}</span>
            <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              value={prefs.search}
              onChange={(e) => set({ search: e.target.value })}
              placeholder={t('Plate or model')}
              className="w-36 rounded-md border border-slate-700 bg-slate-950 py-1 pl-7 pr-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-sky-500 focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-1 text-[11px] text-slate-400">
            {t('Sort')}
            <select
              value={prefs.sort}
              onChange={(e) => set({ sort: e.target.value as SortKey })}
              className="rounded-md border border-slate-700 bg-slate-950 px-1.5 py-1 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
            >
              <option value="default">{t('Purchase order')}</option>
              <option value="condition">{t('Worst condition first')}</option>
              <option value="fuel">{t('Lowest fuel first')}</option>
              <option value="class">{t('Highest class first')}</option>
              <option value="plate">{t('Plate')}</option>
            </select>
          </label>
          <div className="flex overflow-hidden rounded-md border border-slate-700" role="group" aria-label={t('View')}>
            {([['cards', LayoutGrid, t('Cards')], ['compact', List, t('List')]] as Array<[ViewMode, typeof List, string]>).map(([mode, Icon, label]) => (
              <button
                key={mode}
                onClick={() => set({ view: mode })}
                aria-pressed={view === mode}
                title={label}
                className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold ${view === mode ? 'bg-sky-600 text-white' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'}`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered && (
        <p className="flex items-center justify-between text-[11px] text-slate-400">
          <span>
            {t('Showing')} {shown} {t('of')} {fleet.length}
          </span>
          <button onClick={() => onChange({ ...DEFAULT_GARAGE_PREFS, view: prefs.view, sort: prefs.sort })} className="font-semibold text-sky-400 hover:text-sky-300">
            {t('Clear filters')}
          </button>
        </p>
      )}
    </div>
  );
};
