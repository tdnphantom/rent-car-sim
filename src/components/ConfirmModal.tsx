import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, HelpCircle } from 'lucide-react';
import { useT } from '../i18n/useT';

export interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** `danger` styles the confirm button red and focuses Cancel by default. */
  tone?: 'default' | 'danger';
  /** The player must type this exact text before Confirm unlocks (for destructive actions) */
  requireText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Dark-themed replacement for window.confirm.
 * Rendered through a portal so it isn't clipped by ancestors with backdrop-filter
 * (e.g. the sticky HUD header). Esc cancels; Enter activates the focused button.
 */
export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  requireText,
  onConfirm,
  onCancel,
}) => {
  const t = useT();
  const titleId = useId();
  const messageId = useId();
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  const confirmRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [typed, setTyped] = useState('');
  const unlocked = !requireText || typed.trim() === requireText;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    setTyped('');
    (requireText ? inputRef : tone === 'danger' ? cancelRef : confirmRef).current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      } else if (e.key === 'Tab') {
        // Keep focus inside the two buttons
        const buttons = [inputRef.current, cancelRef.current, confirmRef.current].filter(Boolean) as HTMLElement[];
        const idx = buttons.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        const next = e.shiftKey ? idx - 1 : idx + 1;
        buttons[(next + buttons.length) % buttons.length]?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [open, tone, onCancel, requireText]);

  if (!open) return null;

  const isDanger = tone === 'danger';

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-sm"
        onClick={onCancel}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        className="relative w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-2xl shadow-black/50"
      >
        <div className="flex items-start gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
              isDanger ? 'bg-rose-500/15 text-rose-400' : 'bg-sky-500/15 text-sky-400'
            }`}
          >
            {isDanger ? <AlertTriangle className="h-5 w-5" /> : <HelpCircle className="h-5 w-5" />}
          </div>
          <div className="min-w-0">
            <h2 id={titleId} className="text-sm font-bold text-slate-100">
              {t(title)}
            </h2>
            <div id={messageId} className="mt-1.5 text-sm leading-relaxed text-slate-300">
              {typeof message === 'string' ? t(message) : message}
            </div>
          </div>
        </div>

        {requireText && (
          <div className="mt-4">
            <label htmlFor={`${messageId}-confirm`} className="text-xs text-slate-400">
              {t('Type')} <strong className="font-mono text-slate-200">{requireText}</strong> {t('to confirm.')}
            </label>
            <input
              id={`${messageId}-confirm`}
              ref={inputRef}
              type="text"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && unlocked) {
                  e.preventDefault();
                  onConfirm();
                }
              }}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-slate-100 focus:border-rose-500 focus:outline-none"
            />
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            {t(cancelLabel)}
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            disabled={!unlocked}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold text-white transition focus:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-40 ${
              isDanger
                ? 'bg-rose-600 hover:bg-rose-500 focus-visible:ring-rose-400'
                : 'bg-sky-600 hover:bg-sky-500 focus-visible:ring-sky-400'
            }`}
          >
            {t(confirmLabel)}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
