import React, { useEffect, useId, useRef, useSyncExternalStore } from 'react';
import { useT } from '../i18n/useT';
import { createPortal } from 'react-dom';
import { CalendarClock, Lightbulb, Moon, PauseCircle, Settings, Volume2, VolumeX, X } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import type { EventFrequency } from '../types/game';
import { isMuted, subscribeMuted, toggleMuted } from '../utils/sound';
import { getTheme, subscribeTheme, toggleTheme } from '../utils/theme';

const FREQUENCY_OPTIONS: Array<{ value: EventFrequency; label: string }> = [
  { value: 'off', label: 'Never' },
  { value: 'rare', label: 'Rarely' },
  { value: 'normal', label: 'Normal' },
  { value: 'often', label: 'Often' },
];

/** Approximate yearly counts, measured by simulating a year at each setting */
const FREQUENCY_DESCRIPTIONS: Record<EventFrequency, string> = {
  off: 'No seasonal events. Any running events end immediately.',
  rare: 'About 8 events a year, one at a time.',
  normal: 'About 30–35 events a year, up to 2 at once.',
  often: 'About 65–70 events a year, up to 3 at once.',
};

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ open, onClose }) => {
  const t = useT();
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  const eventFrequency = useGameStore((s) => s.eventFrequency);
  const setEventFrequency = useGameStore((s) => s.setEventFrequency);
  const autoPauseOnEvents = useGameStore((s) => s.autoPauseOnEvents);
  const setAutoPauseOnEvents = useGameStore((s) => s.setAutoPauseOnEvents);
  const muted = useSyncExternalStore(subscribeMuted, isMuted);
  const theme = useSyncExternalStore(subscribeTheme, getTheme);
  const tipsEnabled = useGameStore((s) => s.tipsEnabled);
  const setTipsEnabled = useGameStore((s) => s.setTipsEnabled);
  const resetTips = useGameStore((s) => s.resetTips);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Tab' && dialogRef.current) {
        // Keep focus inside the dialog
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled])')
        );
        if (focusables.length === 0) return;
        const idx = focusables.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        const next = e.shiftKey ? idx - 1 : idx + 1;
        focusables[(next + focusables.length) % focusables.length]?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-2xl shadow-black/50"
      >
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="flex items-center gap-2 text-sm font-bold text-slate-100">
            <Settings className="h-4 w-4 text-sky-400" />
            {t('Game Settings')}
          </h2>
          <button
            ref={closeRef}
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            aria-label={t('Close settings')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Seasonal events frequency */}
        <section className="mt-4">
          <h3 className="flex items-center gap-2 text-xs font-semibold text-slate-200">
            <CalendarClock className="h-3.5 w-3.5 text-amber-400" />
            {t('Seasonal & market events')}
          </h3>
          <p className="mt-1 text-[11px] text-slate-400">
            {t('Fuel price changes, charging tariffs, holiday rushes (Lebaran, Nataru, school holidays), flooding and low seasons.')}
          </p>
          <div className="mt-2.5 grid grid-cols-4 gap-1 rounded-lg bg-slate-950/70 p-1" role="radiogroup">
            {FREQUENCY_OPTIONS.map((opt) => {
              const active = eventFrequency === opt.value;
              return (
                <button
                  key={opt.value}
                  role="radio"
                  aria-checked={active}
                  onClick={() => setEventFrequency(opt.value)}
                  className={`rounded-md px-2 py-1.5 text-xs font-semibold transition ${
                    active
                      ? opt.value === 'off'
                        ? 'bg-slate-600 text-slate-100'
                        : 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {t(opt.label)}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">{t(FREQUENCY_DESCRIPTIONS[eventFrequency])}</p>
        </section>

        {/* Other toggles */}
        <section className="mt-5 space-y-2 border-t border-slate-800 pt-4">
          <ToggleRow
            icon={<PauseCircle className="h-3.5 w-3.5 text-amber-400" />}
            label={t('Auto-pause on trip events')}
            hint="Stop the clock when a GPS event needs a decision."
            checked={autoPauseOnEvents}
            onChange={() => setAutoPauseOnEvents(!autoPauseOnEvents)}
          />
          <ToggleRow
            icon={<Moon className="h-3.5 w-3.5 text-indigo-400" />}
            label={t('Dark mode')}
            hint="Easier on the eyes at night. Turn off for light mode."
            checked={theme === 'dark'}
            onChange={toggleTheme}
          />
          <ToggleRow
            icon={<Lightbulb className="h-3.5 w-3.5 text-amber-400" />}
            label={t('Tips & getting-started checklist')}
            hint="Short hints on each tab to help you learn the game."
            checked={tipsEnabled}
            onChange={() => setTipsEnabled(!tipsEnabled)}
          />
          <button
            onClick={() => {
              resetTips();
              onClose();
            }}
            className="text-[11px] font-medium text-sky-400 hover:text-sky-300"
          >
            {t('Replay tutorial & restore closed tips')}
          </button>
          <ToggleRow
            icon={
              muted ? (
                <VolumeX className="h-3.5 w-3.5 text-slate-400" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-sky-400" />
              )
            }
            label={t('Sound effects')}
            hint="UI clicks, payout chime and alert tones."
            checked={!muted}
            onChange={toggleMuted}
          />
        </section>
      </div>
    </div>,
    document.body
  );
};

const ToggleRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  hint: string;
  checked: boolean;
  onChange: () => void;
}> = ({ icon, label, hint, checked, onChange }) => (
  <div className="flex items-center justify-between gap-3">
    <div>
      <p className="flex items-center gap-2 text-xs font-semibold text-slate-200">
        {icon}
        {label}
      </p>
      <p className="text-[11px] text-slate-500">{hint}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative h-5 w-9 shrink-0 rounded-full transition ${checked ? 'bg-sky-600' : 'bg-slate-700'}`}
    >
      <span
        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`}
      />
    </button>
  </div>
);
