import React, { useSyncExternalStore } from 'react';
import { Layers, Square } from 'lucide-react';
import { useT } from '../i18n/useT';
import { getCardStyle, setCardStyle, subscribeCardStyle, type CardStyle } from '../utils/cardStyle';

/** Compact HUD switch, or (with `choice`) the two options spelled out */
export const CardStyleToggle: React.FC<{ choice?: boolean; className?: string }> = ({ choice, className = '' }) => {
  const t = useT();
  const style = useSyncExternalStore(subscribeCardStyle, getCardStyle);
  const on = style === 'ticket';

  if (!choice) {
    return (
      <button
        type="button"
        onClick={() => setCardStyle(on ? 'classic' : 'ticket')}
        aria-pressed={on}
        title={on ? t('3D cards are on. Switch to the lighter 2D style.') : t('2D style is on. Switch to 3D ticket cards.')}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
          on ? 'border-sky-500/60 bg-sky-500/15 text-sky-300' : 'border-slate-700 bg-slate-900 text-slate-400 hover:bg-slate-800'
        } ${className}`}
      >
        {on ? <Layers className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5" />}
        <span>{on ? '3D' : '2D'}</span>
      </button>
    );
  }

  const options: Array<[CardStyle, string]> = [['ticket', '3D ticket cards'], ['classic', '2D lightweight']];
  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400 ${className}`} role="radiogroup" aria-label={t('Card style')}>
      <span>{t('Card style')}</span>
      {options.map(([value, label]) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={style === value}
          onClick={() => setCardStyle(value)}
          className={`rounded-lg border px-2.5 py-1.5 font-semibold ${
            style === value ? 'border-sky-500 bg-sky-500/15 text-sky-300' : 'border-slate-700 text-slate-400 hover:bg-slate-800'
          }`}
        >
          {t(label)}
        </button>
      ))}
      <span className="basis-full text-center text-[11px] text-slate-500">{t('Pick 2D if the game feels slow on this device.')}</span>
    </div>
  );
};
