import React, { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useT } from '../i18n/useT';
import { dismissToast, getToasts, subscribeToasts, type ToastType } from '../utils/toast';

const STYLE: Record<ToastType, { box: string; icon: React.ReactNode }> = {
  ok: { box: 'border-emerald-500/40 bg-emerald-950/90 text-emerald-100', icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" /> },
  err: { box: 'border-rose-500/40 bg-rose-950/90 text-rose-100', icon: <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" /> },
  info: { box: 'border-sky-500/40 bg-sky-950/90 text-sky-100', icon: <Info className="h-4 w-4 shrink-0 text-sky-400" /> },
};

/**
 * Notifications float over the page (bottom centre on phones, above the tab bar; bottom right on
 * larger screens), so showing one never pushes the layout around.
 */
export const ToastHost: React.FC = () => {
  const tr = useT();
  const toasts = useSyncExternalStore(subscribeToasts, getToasts);
  if (toasts.length === 0) return null;
  return createPortal(
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(6.75rem+env(safe-area-inset-bottom))] z-[1200] flex flex-col items-center gap-2 px-3 md:inset-x-auto md:bottom-6 md:right-6 md:items-end md:px-0"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.type === 'err' ? 'alert' : 'status'}
          className={`toast-in pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium shadow-xl shadow-black/40 backdrop-blur ${STYLE[toast.type].box}`}
        >
          {STYLE[toast.type].icon}
          <p className="min-w-0 flex-1 break-words">{tr(toast.text)}</p>
          <button onClick={() => dismissToast(toast.id)} className="rounded p-0.5 opacity-70 hover:opacity-100" aria-label={tr('Dismiss')}>
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>,
    document.body
  );
};
