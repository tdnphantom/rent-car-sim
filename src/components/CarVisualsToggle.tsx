import React from 'react';
import { Car } from 'lucide-react';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';

/** Compact HUD switch for the car illustrations */
export const CarVisualsToggle: React.FC = () => {
  const t = useT();
  const on = useGameStore((s) => s.showCarImages);
  const toggle = useGameStore((s) => s.toggleShowCarImages);
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      title={t('Car Visuals')}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
        on ? 'border-sky-500/60 bg-sky-500/15 text-sky-300' : 'border-slate-700 bg-slate-900 text-slate-400 hover:bg-slate-800'
      }`}
    >
      <Car className="h-3.5 w-3.5" />
      <span className="hidden xl:inline">{t('Car Visuals')}</span>
    </button>
  );
};
