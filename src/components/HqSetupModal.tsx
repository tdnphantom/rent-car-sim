import React, { useState } from 'react';
import { MapPinned, Sparkles } from 'lucide-react';
import { DEFAULT_STARTER } from '../data/legalConfig';
import { CITIES } from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';
import { ModalShell } from './ModalShell';
import { NoTranslate } from './NoTranslate';
import { StarterPicker } from './StarterPicker';

const mult = (m: number): string => `×${m.toFixed(2).replace(/0$/, '')}`;

/** Effect chips shared by the setup dialog and the relocation preview */
export const CityEffects: React.FC<{ cityId: string }> = ({ cityId }) => {
  const t = useT();
  const c = CITIES.find((x) => x.id === cityId);
  if (!c) return null;
  const chips: Array<[string, number, 'up' | 'down']> = [
    [t('Payouts'), c.payoutMultiplier, 'up'],
    [t('Tax & service'), c.taxAndMaintenanceMultiplier, 'down'],
    [t('Fuel burn'), c.fuelMultiplier, 'down'],
    [t('Wear'), c.wearMultiplier, 'down'],
    [t('VIP offers'), c.vipOfferRateMultiplier, 'up'],
  ];
  return (
    <div className="flex flex-wrap gap-1">
      {c.terrainType === 'rural_highland' && (
        <span
          title={t('Rough roads: every booking here counts as a highland route, so 4x4s earn +15% and wear 30% less.')}
          className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300"
        >
          {t('Rural / Highland')} · +15% {t('4x4 Terrain Bonus')}
        </span>
      )}
      {c.terrainType === 'rural_highland' && (
        <span
          title={t('About half of the bookings here run on rough roads that City Cars and LCGCs cannot take. The rest are flat town trips.')}
          className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300"
        >
          {t('MPV / SUV Recommended Start')}
        </span>
      )}
      {chips.map(([label, value, goodWhen]) => {
        const good = goodWhen === 'up' ? value > 1 : value < 1;
        const bad = goodWhen === 'up' ? value < 1 : value > 1;
        return (
          <span
            key={label}
            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
              good ? 'bg-emerald-500/15 text-emerald-300' : bad ? 'bg-rose-500/15 text-rose-300' : 'bg-slate-800 text-slate-400'
            }`}
          >
            {label} {mult(value)}
          </span>
        );
      })}
    </div>
  );
};

/** One-time choice of the home city. Cars you already own keep their place; only their plates change. */
export const HqSetupModal: React.FC<{ open: boolean }> = ({ open }) => {
  const t = useT();
  const select = useGameStore((s) => s.selectInitialHq);
  const carCount = useGameStore((s) => s.fleet.length);
  // Only a company being founded gets a background; older saves that merely lack an HQ do not
  const founding = useGameStore((s) => s.starterCarPending === true && s.fleet.length === 0);
  const [difficulty, setDifficulty] = useState(DEFAULT_STARTER);
  const [backgroundDone, setBackgroundDone] = useState(false);
  const [picked, setPicked] = useState<string>(CITIES[0]?.id ?? '');
  const [error, setError] = useState<string | null>(null);

  const confirm = () => {
    const res = select(picked, difficulty);
    if (!res.ok) setError(res.error ?? t('Could not set the HQ.'));
  };

  // A new company picks its background first, on its own screen, then the HQ city
  if (founding && !backgroundDone) {
    return (
      <ModalShell
        key="background"
        open={open}
        onClose={() => undefined}
        dismissible={false}
        title={t('Choose your starter background')}
        icon={<Sparkles className="h-4 w-4 text-sky-400" />}
        widthClass="max-w-3xl"
      >
        <p className="mb-3 text-xs text-slate-400">{t('It decides your starting cash and your free first car. You cannot change it later.')}</p>
        <StarterPicker value={difficulty} onChange={setDifficulty} />
        <div className="mt-4 flex justify-end">
          <button onClick={() => setBackgroundDone(true)} className="rounded-lg bg-sky-600 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-500">
            {t('Next: choose HQ city')}
          </button>
        </div>
      </ModalShell>
    );
  }

  return (
    <ModalShell
      key="hq"
      open={open}
      onClose={() => undefined}
      dismissible={false}
      title={t('Where is your company based?')}
      icon={<MapPinned className="h-4 w-4 text-sky-400" />}
      widthClass="max-w-3xl"
    >
      <p className="text-xs text-slate-400">
        {t('Your HQ city sets your licence plate, where customers book trips, and your payouts, fuel burn, wear and tax. You can move later, for a fee.')}
        {carCount > 0 && (
          <> {t('Your cars stay in your garage; their plates are re-tagged for free.')}</>
        )}
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={t('HQ city')}>
        {CITIES.map((c) => {
          const active = picked === c.id;
          return (
            <button
              key={c.id}
              role="radio"
              aria-checked={active}
              onClick={() => setPicked(c.id)}
              className={`rounded-xl border p-3 text-left transition ${
                active ? 'border-sky-500 bg-sky-500/10' : 'border-slate-700 bg-slate-900 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between">
                <NoTranslate className="text-sm font-bold text-slate-100">{c.name}</NoTranslate>
                <NoTranslate className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs font-semibold text-amber-300">
                  {c.platePrefix}
                </NoTranslate>
              </div>
              <p className="mt-1.5 text-[11px] text-emerald-300/90">+ {t(c.perkSummary)}</p>
              <p className="mt-0.5 text-[11px] text-rose-300/90">− {t(c.tradeoffSummary)}</p>
              <div className="mt-2">
                <CityEffects cityId={c.id} />
              </div>
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap justify-end gap-2">
        {founding && (
          <button onClick={() => setBackgroundDone(false)} className="mr-auto rounded-lg border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800">
            {t('Back')}
          </button>
        )}
        <button
          onClick={confirm}
          className="rounded-lg bg-sky-600 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-500"
        >
          {t('Set HQ in')} <NoTranslate>{CITIES.find((c) => c.id === picked)?.name}</NoTranslate>
        </button>
      </div>
    </ModalShell>
  );
};
