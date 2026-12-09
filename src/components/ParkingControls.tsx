import React from 'react';
import { Warehouse } from 'lucide-react';
import { GARAGE_ARCHETYPES, garageAccepts } from '../data/legalConfig';
import { countGarageCars, getCatalogItem, getOverflowDailyFee } from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';
import type { OverflowMode, OwnedVehicle } from '../types/game';
import { showToast } from '../utils/toast';
import { NoTranslate } from './NoTranslate';

const formatIDR = (n: number) => `Rp ${Math.round(n).toLocaleString('id-ID')}`;

/** Where a car is kept: the garage selector, plus street or mall lot while it has no slot */
export const ParkingControls: React.FC<{ vehicle: OwnedVehicle; className?: string }> = ({ vehicle, className = '' }) => {
  const t = useT();
  const garages = useGameStore((s) => s.garages);
  const fleet = useGameStore((s) => s.fleet);
  const upgrades = useGameStore((s) => s.upgrades);
  const assign = useGameStore((s) => s.assignVehicleToGarage);
  const setMode = useGameStore((s) => s.setVehicleOverflowMode);
  if (!garages) return null;
  const overflow = vehicle.parking?.overflow;

  return (
    <div className={`flex flex-wrap items-center gap-2 text-[11px] ${className}`}>
      <label className="flex min-w-0 items-center gap-1.5 text-slate-400">
        <Warehouse className="h-3.5 w-3.5 shrink-0" />
        <span>{t('Garage')}</span>
        <select
          value={vehicle.garageId ?? ''}
          onChange={(e) => {
            const res = assign(vehicle.uid, e.target.value || null);
            if (!res.ok) showToast('err', t(res.error ?? ''));
          }}
          className="max-w-[13rem] rounded-md border border-slate-700 bg-slate-950 px-1.5 py-1 text-xs text-slate-100 focus:border-sky-500 focus:outline-none"
        >
          <option value="">{t('No garage (outside)')}</option>
          {garages.map((g) => {
            const used = countGarageCars(fleet, g.id);
            const zoned = !garageAccepts(getCatalogItem(vehicle.catalogId), g.archetype);
            return (
              <option key={g.id} value={g.id} translate="no" disabled={g.evicted || zoned || (used >= g.capacity && vehicle.garageId !== g.id)}>
                {zoned ? `${t('Zoning')}: ` : ''}{g.renamed || !g.street ? g.customName : `${t(GARAGE_ARCHETYPES[g.archetype].shortLabel)} · ${g.street}`} ({used}/{g.capacity}){g.evicted ? ` · ${t('Evicted')}` : ''}
              </option>
            );
          })}
        </select>
      </label>
      {overflow && (
        <div className="flex overflow-hidden rounded-md border border-slate-700" role="group" aria-label={t('Overflow parking')}>
          {([['street', 'Street (Parkir Liar)'], ['mall', 'Mall Lot (Parkir Titipan)']] as Array<[OverflowMode, string]>).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              aria-pressed={overflow === mode}
              onClick={() => setMode(vehicle.uid, mode)}
              className={`px-2 py-1 font-semibold ${
                overflow === mode ? (mode === 'street' ? 'bg-rose-600 text-white' : 'bg-amber-500 text-slate-950') : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t(label)} · <NoTranslate>{formatIDR(getOverflowDailyFee(mode, upgrades))}</NoTranslate>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
