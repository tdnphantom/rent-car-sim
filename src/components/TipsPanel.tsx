import React, { useState } from 'react';
import { useT } from '../i18n/useT';
import { CheckCircle2, ChevronDown, ChevronUp, Circle, EyeOff, Lightbulb, X } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

export type TipsTab = 'garage' | 'dealership' | 'map' | 'finance' | 'upgrades';

const TAB_TIPS: Record<TipsTab, string> = {
  garage:
    'Customer requests appear under "Live Dispatch". The best-fitting car is already picked: press Dispatch. Refuel and service cars between trips. With 4+ cars, use the filters above the list.',
  dealership:
    'New cars are reliable. Used cars are cheaper but earn 5–20% less, wear faster, keep their own paint until you respray them, and pay +10% tax if the plate is from another city. Finance spreads the price over monthly installments.',
  map: 'Cars follow real roads here. When a trip event pops up (flat tire, out of fuel...), choose one of the two options; the game waits for you. Weekday rush hours (07:00–10:00 and 16:00–20:00) make everything slower.',
  upgrades:
    'Auto-dispatch sends cars to bookings for you. It shows its pick for a few seconds first, so you can press Reject and choose yourself. Start with Level 1 and upgrade as you grow.',
  finance:
    'Every income and expense is listed here. Installments are charged every 30 days, and each car pays annual tax (PKB) every 360 days, so keep enough cash. Selling a car pays off its loan first.',
};

interface ChecklistItem {
  id: string;
  label: string;
  hint: string;
  tab: TipsTab;
  done: boolean;
}

interface TipsPanelProps {
  activeTab: TipsTab;
  onNavigate: (tab: TipsTab) => void;
}

/** Getting-started checklist (ticks itself off from game state) and a dismissible tip for the current tab. */
export const TipsPanel: React.FC<TipsPanelProps> = ({ activeTab, onNavigate }) => {
  const t = useT();
  const fleet = useGameStore((s) => s.fleet);
  const ledger = useGameStore((s) => s.ledger);
  const dismissedTips = useGameStore((s) => s.dismissedTips);
  const dismissTip = useGameStore((s) => s.dismissTip);
  const setTipsEnabled = useGameStore((s) => s.setTipsEnabled);
  const [collapsed, setCollapsed] = useState(false);

  const hasCar = fleet.length > 0;
  const dispatched = fleet.some((v) => v.activeRental) || ledger.some((l) => l.category === 'rental');
  const paid = ledger.some((l) => l.category === 'rental' && l.type === 'income');
  const caredFor = ledger.some((l) => l.category === 'fuel' || l.category === 'maintenance');

  const items: ChecklistItem[] = [
    { id: 'buy', label: 'Buy your first car', hint: 'Dealership tab', tab: 'dealership', done: hasCar },
    { id: 'dispatch', label: 'Dispatch a customer booking', hint: 'Garage tab: press Dispatch', tab: 'garage', done: dispatched },
    { id: 'paid', label: 'Finish a rental and get paid', hint: 'Let the clock run and watch the map', tab: 'map', done: paid },
    { id: 'care', label: 'Refuel or service a car', hint: 'Garage tab: buttons on each car', tab: 'garage', done: caredFor },
  ];
  const doneCount = items.filter((i) => i.done).length;
  const allDone = doneCount === items.length;
  const nextItem = items.find((i) => !i.done);

  const tipId = `tab-${activeTab}`;
  const showTabTip = !dismissedTips.includes(tipId);

  if (allDone && !showTabTip) return null;

  return (
    <div className="space-y-3">
      {!allDone && (
        <section className="rounded-xl border border-sky-500/25 bg-sky-500/5">
          <div className="flex items-center justify-between gap-2 px-4 py-2.5">
            <button
              onClick={() => setCollapsed((v) => !v)}
              className="flex min-w-0 items-center gap-2 text-left text-sm font-semibold text-sky-200"
              aria-expanded={!collapsed}
            >
              <Lightbulb className="h-4 w-4 shrink-0 text-amber-300" />
              <span className="truncate">{t('Getting started ·')}{' '}{doneCount}/{items.length}</span>
              {collapsed ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronUp className="h-4 w-4 shrink-0" />}
            </button>
            <button
              onClick={() => setTipsEnabled(false)}
              className="inline-flex shrink-0 items-center gap-1 text-[11px] text-slate-500 hover:text-slate-300"
              title={t('Hide the checklist and tips. Turn them back on in Settings.')}
            >
              <EyeOff className="h-3.5 w-3.5" />{' '}{t('Turn off tips')}
            </button>
          </div>
          {!collapsed && (
            <ul className="grid gap-1.5 border-t border-sky-500/15 px-4 py-3 sm:grid-cols-2">
              {items.map((item) => {
                const isNext = item === nextItem;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => onNavigate(item.tab)}
                      className={`flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left transition ${
                        isNext ? 'bg-sky-500/10 ring-1 ring-sky-500/40 hover:bg-sky-500/15' : 'hover:bg-slate-800/60'
                      }`}
                    >
                      {item.done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      ) : (
                        <Circle className={`mt-0.5 h-4 w-4 shrink-0 ${isNext ? 'text-sky-400' : 'text-slate-600'}`} />
                      )}
                      <span>
                        <span
                          className={`block text-xs font-semibold ${
                            item.done ? 'text-slate-500 line-through' : 'text-slate-100'
                          }`}
                        >
                          {t(item.label)}
                        </span>
                        {!item.done && <span className="block text-[11px] text-slate-500">{t(item.hint)}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {showTabTip && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/5 px-4 py-3 text-xs leading-relaxed text-amber-100/90">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p className="flex-1">
            <span className="font-semibold text-amber-200">{t('Tip:')}{' '}</span>
            {t(TAB_TIPS[activeTab])}
          </p>
          <button
            onClick={() => dismissTip(tipId)}
            className="shrink-0 rounded p-0.5 text-amber-200/60 hover:bg-amber-500/10 hover:text-amber-100"
            aria-label={t('Dismiss this tip')}
            title={t('Got it')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};
