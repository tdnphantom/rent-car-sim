import React from 'react';
import { STARTER_PRESETS } from '../data/legalConfig';
import { getCatalogItem, NEW_CAR_CATALOG } from '../engine/simulation';
import { useT } from '../i18n/useT';
import type { StarterDifficulty } from '../types/game';
import { NoTranslate } from './NoTranslate';
import { formatIDR } from './pushEventLabels';

const carName = (id: string): string => {
  const c = getCatalogItem(id);
  return c ? `${c.brand} ${c.model}` : id;
};

/** The three starter backgrounds offered while founding a company */
export const StarterPicker: React.FC<{ value: StarterDifficulty; onChange: (value: StarterDifficulty) => void }> = ({ value, onChange }) => {
  const t = useT();
  return (
    <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label={t('Starter Background')}>
      {(Object.keys(STARTER_PRESETS) as StarterDifficulty[]).map((id) => {
        const preset = STARTER_PRESETS[id];
        const active = value === id;
        const models = preset.randomCategory ? NEW_CAR_CATALOG.filter((c) => c.category === preset.randomCategory).length : 0;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(id)}
            className={`flex flex-col gap-1 rounded-xl border p-3 text-left transition ${active ? 'border-sky-500 bg-sky-500/10' : 'border-slate-700 bg-slate-900 hover:border-slate-600'}`}
          >
            <span className="text-sm font-bold text-slate-100">{t(preset.label)}</span>
            <span className="text-[11px] text-slate-400">{t(preset.blurb)}</span>
            <span className="text-[11px] text-slate-400">
              {t('Starting cash')}: <NoTranslate className="font-semibold text-emerald-300">{formatIDR(preset.cash)}</NoTranslate>
            </span>
            <span className="text-[11px] text-slate-400">
              {t('Starter car')}:{' '}
              {preset.vehicleId ? (
                <NoTranslate className="font-semibold text-slate-200">{carName(preset.vehicleId)}</NoTranslate>
              ) : (
                <span className="font-semibold text-slate-200">
                  {t('Random LCGC')} (<NoTranslate>{models}</NoTranslate> {t('models')})
                </span>
              )}
            </span>
            {preset.isGift && <span className="text-[11px] font-semibold text-amber-300">{t('Cannot be sold for cash (Rp 0)')}</span>}
          </button>
        );
      })}
    </div>
  );
};
