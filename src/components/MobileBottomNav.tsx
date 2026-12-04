import React from 'react';
import { getPaintColor } from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';
import { accentOnDark } from '../utils/paint';
import { NoTranslate } from './NoTranslate';

export interface NavItem<Id extends string> {
  id: Id;
  label: string;
  hint: string;
  icon: React.ReactNode;
  badge?: number;
  badgeAlert?: boolean;
}

interface MobileBottomNavProps<Id extends string> {
  items: Array<NavItem<Id>>;
  active: Id;
  onSelect: (id: Id) => void;
}

/** Space between the pill's edge and the first and last tab, in px */
const INSET = 14;

const Badge: React.FC<{ value: number; alert?: boolean }> = ({ value, alert }) => (
  <span
    className={`absolute -right-2 -top-1.5 min-w-4 rounded-full px-1 py-0.5 text-center text-[10px] font-bold leading-none text-white ring-2 ring-[#161b26] ${
      alert ? 'bg-rose-500' : 'bg-sky-500'
    }`}
  >
    <NoTranslate>{value}</NoTranslate>
  </span>
);

/**
 * Floating pill navigation for phones. A round button rides in a concave notch that slides under the
 * active tab. The notch is a mask on the pill (see `.nav-notch` in index.css); the curve's outline and
 * the button slide on top of it with the same timing.
 */
export function MobileBottomNav<Id extends string>({ items, active, onSelect }: MobileBottomNavProps<Id>) {
  const t = useT();
  const companyColor = useGameStore((s) => s.companyColor);
  const { accent, ink } = accentOnDark(getPaintColor(companyColor).hex);
  const index = Math.max(0, items.findIndex((i) => i.id === active));
  const current = items[index];
  const slot = 1 / items.length;
  const notchX = `calc(${INSET}px + (100% - ${INSET * 2}px) * ${(index + 0.5) * slot})`;

  return (
    <nav
      aria-label={t('Main sections')}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="pointer-events-auto relative mx-3 mb-3 h-16 drop-shadow-[0_8px_18px_rgba(2,6,23,0.45)]">
        {/* The dark pill, with the notch cut out of it */}
        <div
          aria-hidden="true"
          className="nav-notch absolute inset-0 rounded-2xl border border-slate-400/20 bg-[#161b26]"
          style={{ '--notch-x': notchX } as React.CSSProperties}
        />

        {/* Notch outline and the raised button, sliding as one */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0" style={{ left: INSET, right: INSET }}>
          <div
            className="relative h-full transition-transform duration-300 ease-[cubic-bezier(0.34,1.2,0.64,1)]"
            style={{ width: `${slot * 100}%`, transform: `translateX(${index * 100}%)` }}
          >
            <svg viewBox="0 0 64 32" className="absolute left-1/2 top-0 h-8 w-16 -translate-x-1/2 overflow-visible">
              <path d="M1 0.5 A31 31 0 0 0 63 0.5" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span
              className="absolute -top-6 left-1/2 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full transition-colors"
              style={{ backgroundColor: accent, color: ink, boxShadow: `0 8px 18px -4px ${accent}80` }}
            >
              <span key={current.id} className="nav-icon-pop relative [&>svg]:h-5 [&>svg]:w-5 [&>svg]:stroke-[2.4]">
                {current.icon}
                {current.badge !== undefined && <Badge value={current.badge} alert={current.badgeAlert} />}
              </span>
            </span>
          </div>
        </div>

        <div className="relative grid h-full grid-cols-5" style={{ paddingInline: INSET }}>
          {items.map((item) => {
            const isActive = item.id === active;
            return (
              <button
                key={item.id}
                type="button"
                data-tour={`tab-${item.id}`}
                onClick={() => onSelect(item.id)}
                title={t(item.hint)}
                aria-current={isActive ? 'page' : undefined}
                style={isActive ? { color: accent } : undefined}
                className={`flex h-full min-h-[44px] min-w-0 flex-col items-center gap-1 rounded-xl text-[10px] font-semibold ${
                  isActive ? 'justify-end pb-2' : 'justify-center text-[#94a3b8]'
                }`}
              >
                {!isActive && (
                  <span className="relative [&>svg]:h-5 [&>svg]:w-5">
                    {item.icon}
                    {item.badge !== undefined && <Badge value={item.badge} alert={item.badgeAlert} />}
                  </span>
                )}
                {/* Long translations (e.g. Indonesian "Peta Langsung") are set tighter so they fit on small phones */}
                <span className={`max-w-full truncate leading-tight ${t(item.label).length > 10 ? 'text-[9px] tracking-tighter' : 'px-0.5'}`}>{t(item.label)}</span>
                {isActive && item.badge !== undefined && <span className="sr-only">{item.badge}</span>}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
