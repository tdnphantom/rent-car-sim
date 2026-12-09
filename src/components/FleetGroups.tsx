import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronRight, Warehouse } from 'lucide-react';
import { countGarageCars } from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';
import type { OwnedVehicle } from '../types/game';
import { showToast } from '../utils/toast';
import { getGarageTone } from '../utils/garage';
import { GarageArt } from './GarageArt';
import { GarageName } from './GarageName';
import { NoTranslate } from './NoTranslate';

interface Props {
  /** The cars left after the filters */
  cars: OwnedVehicle[];
  /** Group under garage headers (only while every garage is shown) */
  grouped: boolean;
  render: (vehicle: OwnedVehicle, index: number) => React.ReactNode;
}

/** The fleet list, under collapsible garage headers with overflow cars pinned on top */
export const FleetGroups: React.FC<Props> = ({ cars, grouped, render }) => {
  const t = useT();
  const fleet = useGameStore((s) => s.fleet);
  const garages = useGameStore((s) => s.garages);
  const setAll = useGameStore((s) => s.setAllOverflowMode);
  const autoAssign = useGameStore((s) => s.autoAssignAllUnassigned);
  const [closed, setClosed] = useState<Set<string>>(new Set());

  if (!grouped || !garages) return <>{cars.map(render)}</>;

  const toggle = (key: string) =>
    setClosed((prev) => {
      const next = new Set(prev);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  const overflow = cars.filter((v) => v.parking?.overflow);
  const groups = [
    { key: 'overflow', cars: overflow },
    ...garages.map((g) => ({ key: g.id, cars: cars.filter((v) => v.garageId === g.id && !v.parking?.overflow) })),
  ].filter((g) => g.cars.length > 0);

  let index = 0;
  return (
    <>
      {groups.map((group) => {
        const open = !closed.has(group.key);
        const isOverflow = group.key === 'overflow';
        const garage = garages.find((g) => g.id === group.key);
        const start = index;
        const onStreet = group.cars.some((v) => v.parking?.overflow === 'street');
        index += group.cars.length;
        return (
          <div key={group.key} className="space-y-3">
            <div className={`flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 ${isOverflow ? 'border-amber-500/50 bg-amber-500/10' : 'border-slate-700 bg-slate-900'}`}>
              <button onClick={() => toggle(group.key)} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-2 text-left text-xs font-bold text-slate-100">
                {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                {isOverflow ? (
                  <GarageArt
                    kind={onStreet ? 'street' : 'mall'}
                    tone={onStreet ? 'danger' : 'mall'}
                    className="h-9 w-20 shrink-0 object-contain"
                    fallback={<AlertTriangle className="h-4 w-4 text-amber-400" />}
                  />
                ) : (
                  garage && (
                    <GarageArt kind={garage.archetype} tone={getGarageTone(garage)} className="h-9 w-20 shrink-0 object-contain" fallback={<Warehouse className="h-4 w-4 text-sky-400" />} />
                  )
                )}
                {isOverflow ? <span>{t('Overflow')}</span> : <span>{garage && <GarageName garage={garage} />}</span>}
                <NoTranslate className="font-mono font-normal text-slate-400">
                  {garage ? `${countGarageCars(fleet, garage.id)}/${garage.capacity}` : group.cars.length}
                </NoTranslate>
              </button>
              {isOverflow && (
                <div className="flex flex-wrap gap-1.5">
                  <button onClick={() => setAll('mall')} className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-800">
                    {t('Move All to Mall Lot')}
                  </button>
                  <button
                    onClick={() => {
                      const moved = autoAssign();
                      showToast(moved ? 'ok' : 'err', moved ? `${moved} ${t('cars moved into a garage.')}` : t('Every garage is full.'));
                    }}
                    className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-800"
                  >
                    {t('Fill free slots')}
                  </button>
                </div>
              )}
            </div>
            {open && group.cars.map((v, i) => render(v, start + i))}
          </div>
        );
      })}
    </>
  );
};
