import React, { useEffect, useState } from 'react';
import { Building2, Car, MapPinned, PaintBucket } from 'lucide-react';
import { isOffColor, getCityOrNeutral, getPaintColor, getPaintColors } from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';
import { LanguageToggle } from './LanguageToggle';
import { HqRelocationPanel } from './HqRelocationPanel';
import { ModalShell, inputClass } from './ModalShell';
import { NoTranslate } from './NoTranslate';
import { CardStyleToggle } from './CardStyleToggle';

interface CompanyModalProps {
  open: boolean;
  onClose: () => void;
  /** 'setup' is the one-time first-run dialog and cannot be dismissed */
  mode: 'setup' | 'edit';
}

/** Company name + fleet colour. Changing the colour later leaves cars in their old paint. */
export const CompanyModal: React.FC<CompanyModalProps> = ({ open, onClose, mode }) => {
  const companyName = useGameStore((s) => s.companyName);
  const companyColor = useGameStore((s) => s.companyColor);
  const fleet = useGameStore((s) => s.fleet);
  const updateCompany = useGameStore((s) => s.updateCompany);
  const hqCityId = useGameStore((s) => s.hqCityId);
  const t = useT();
  const [relocating, setRelocating] = useState(false);

  const [name, setName] = useState(companyName);
  const [colorId, setColorId] = useState(companyColor);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setRelocating(false);
      setName(companyName);
      setColorId(companyColor);
      setError(null);
    }
  }, [open, companyName, companyColor]);

  const color = getPaintColor(colorId);
  // Changing the livery repaints nothing: these units become off-colour until resprayed in the Garage
  const offColorCount = colorId === companyColor ? 0 : fleet.filter((v) => isOffColor({ paintColor: v.paintColor ?? companyColor }, colorId)).length;
  const isSetup = mode === 'setup';

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateCompany(name, colorId);
    if (!res.ok) setError(res.error ?? 'Could not save.');
    else onClose();
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      dismissible={!isSetup}
      title={isSetup ? t('Set up your company') : t('Company')}
      icon={<Building2 className="h-4 w-4 text-sky-400" />}
      widthClass="max-w-lg"
    >
      <form onSubmit={submit} className="space-y-4">
        {isSetup && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-800/60 px-2.5 py-2">
            <span className="text-xs font-medium text-slate-300">{t('Language')}</span>
            <LanguageToggle />
          </div>
        )}
        {isSetup && (
          <p className="text-xs text-slate-400">
            {t('Name your rental company and pick the livery for your fleet. New cars arrive in your colour; used cars keep their own paint until you respray them in the Garage.')}
          </p>
        )}

        <label className="block text-xs font-medium text-slate-300">
          {t('Company name')}
          <input
            className={`${inputClass} mt-1.5`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('e.g. Nusantara Rent')}
            maxLength={28}
            autoComplete="off"
            required
          />
        </label>

        <fieldset>
          <legend className="text-xs font-medium text-slate-300">{t('Fleet colour')}</legend>
          <div className="mt-2 grid grid-cols-4 gap-2" role="radiogroup">
            {getPaintColors().map((c) => {
              const active = c.id === colorId;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setColorId(c.id)}
                  className={`flex flex-col items-center gap-1.5 rounded-lg border px-1 py-2 text-[10px] font-medium transition ${
                    active
                      ? 'border-sky-500 bg-sky-500/10 text-slate-100'
                      : 'border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  <span
                    className="h-7 w-7 rounded-full ring-2 ring-white/20"
                    style={{ backgroundColor: c.hex }}
                  />
                  {t(c.name)}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Preview */}
        <div className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-lg"
            style={{ backgroundColor: `${color.hex}33`, color: color.hex }}
          >
            <Car className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-100">{name.trim() || t('Your company')}</p>
            <p className="text-[11px] text-slate-400">{t(color.name)}{' '}{t('fleet')}</p>
          </div>
        </div>

        {!isSetup && offColorCount > 0 && (
          <p className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            <PaintBucket className="h-4 w-4 shrink-0" />
            <span>
              <NoTranslate>{offColorCount}</NoTranslate> {t('cars keep their current paint and will be off-brand until resprayed in the Garage.')}
            </span>
          </p>
        )}

        {error && (
          <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            {t(error)}
          </p>
        )}

        <div className="flex justify-end gap-2">
          {!isSetup && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
            >
              {t('Cancel')}
            </button>
          )}
          <button
            type="submit"
            disabled={name.trim().length < 2}
            className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
          >
            {isSetup ? t('Start company') : t('Save')}
          </button>
        </div>
        {mode === 'setup' && <CardStyleToggle choice />}
      </form>

      {!isSetup && hqCityId && (
        <section className="mt-5 border-t border-slate-800 pt-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <MapPinned className="h-3.5 w-3.5 text-sky-400" /> {t('Headquarters')}
              </p>
              <p className="mt-0.5 text-sm font-bold text-slate-100">
                <NoTranslate>{getCityOrNeutral(hqCityId).name}</NoTranslate>{' '}
                <NoTranslate className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs text-amber-300">
                  {getCityOrNeutral(hqCityId).platePrefix}
                </NoTranslate>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRelocating((v) => !v)}
              aria-expanded={relocating}
              className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-700"
            >
              {relocating ? t('Hide') : t('Relocate HQ')}
            </button>
          </div>
          {relocating && (
            <div className="mt-3">
              <HqRelocationPanel />
            </div>
          )}
        </section>
      )}
    </ModalShell>
  );
};
