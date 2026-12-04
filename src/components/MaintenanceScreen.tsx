import React, { useState } from 'react';
import { RefreshCw, Wrench } from 'lucide-react';
import { useT } from '../i18n/useT';
import { useSystemStore } from '../store/useSystemStore';
import { LanguageToggle } from './LanguageToggle';
import { NoTranslate } from './NoTranslate';

const DEFAULT_MESSAGE = 'Scheduled server maintenance & migration in progress. Your save data is safe.';

/** What players see while the server is in maintenance. The superuser can still get to the sign-in form. */
export const MaintenanceScreen: React.FC<{ onSuperuserLogin: () => void }> = ({ onSuperuserLogin }) => {
  const t = useT();
  const message = useSystemStore((s) => s.status?.maintenanceMessage);
  const refresh = useSystemStore((s) => s.refresh);
  const [checking, setChecking] = useState(false);
  const check = async () => {
    setChecking(true);
    await refresh();
    setChecking(false);
  };
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-5 bg-slate-950 px-5 py-16 text-center">
      <LanguageToggle className="absolute right-4 top-4" />
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-400">
        <Wrench className="h-8 w-8" />
      </div>
      <h1 className="text-2xl font-bold text-slate-100">{t('Maintenance Mode')}</h1>
      <p className="max-w-md break-words text-sm leading-relaxed text-slate-300">
        {/* Only the built-in wording is translated; the admin's own text is shown as typed */}
        {message === DEFAULT_MESSAGE ? t(DEFAULT_MESSAGE) : <NoTranslate>{message}</NoTranslate>}
      </p>
      <button
        onClick={() => void check()}
        disabled={checking}
        className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-60"
      >
        <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} /> {t('Check Status')}
      </button>
      <button onClick={onSuperuserLogin} className="mt-8 text-[11px] text-slate-600 underline hover:text-slate-400">
        {t('Superuser Login')}
      </button>
    </main>
  );
};
