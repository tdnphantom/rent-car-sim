import React, { useState } from 'react';
import { Info, Megaphone, TriangleAlert, X } from 'lucide-react';
import { useT } from '../i18n/useT';
import { useSystemStore } from '../store/useSystemStore';
import type { AnnouncementSeverity } from '../utils/api';
import { NoTranslate } from './NoTranslate';

const DISMISSED_KEY = 'rent-car-sim:dismissed-announcement';

const STYLE: Record<AnnouncementSeverity, { box: string; icon: React.ReactNode }> = {
  info: { box: 'border-sky-500/50 bg-sky-950 text-sky-100', icon: <Info className="h-4 w-4 shrink-0 text-sky-300" /> },
  warning: { box: 'border-amber-500/60 bg-amber-950 text-amber-100', icon: <Megaphone className="h-4 w-4 shrink-0 text-amber-300" /> },
  critical: { box: 'border-rose-500/70 bg-rose-900 text-rose-50', icon: <TriangleAlert className="h-4 w-4 shrink-0 animate-pulse text-rose-200" /> },
};

const readDismissed = (): string | null => {
  try {
    return window.localStorage.getItem(DISMISSED_KEY);
  } catch {
    return null;
  }
};

/** The superuser's message to all players. Critical ones cannot be dismissed. */
export const AnnouncementBanner: React.FC = () => {
  const t = useT();
  const announcement = useSystemStore((s) => s.status?.announcement);
  const [dismissed, setDismissed] = useState(readDismissed);
  if (!announcement || (announcement.severity !== 'critical' && dismissed === announcement.id)) return null;
  const style = STYLE[announcement.severity] ?? STYLE.info;
  const dismiss = () => {
    setDismissed(announcement.id);
    try {
      window.localStorage.setItem(DISMISSED_KEY, announcement.id);
    } catch {
      /* storage unavailable: dismissed until reload */
    }
  };
  return (
    <div role={announcement.severity === 'critical' ? 'alert' : 'status'} className={`flex items-center justify-center gap-2 border-b px-3 py-2 text-xs font-medium leading-snug ${style.box}`}>
      {style.icon}
      <span className="min-w-0 break-words">
        <NoTranslate>{announcement.message}</NoTranslate>
      </span>
      {announcement.severity !== 'critical' && (
        <button onClick={dismiss} aria-label={t('Dismiss announcement')} className="shrink-0 rounded p-1 hover:bg-white/10">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};
