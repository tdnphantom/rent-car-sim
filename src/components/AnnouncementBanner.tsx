import React, { useEffect, useState } from 'react';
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

const ROTATE_MS = 6000;

/** One line at a time, in turn */
const Rotator: React.FC<{ lines: string[] }> = ({ lines }) => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (lines.length < 2) return;
    const timer = window.setInterval(() => setIndex((i) => i + 1), ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [lines.length]);
  const current = index % lines.length;
  return (
    <span key={current} className="ticker-fade block min-w-0 break-words text-center">
      <NoTranslate>{lines[current]}</NoTranslate>
    </span>
  );
};

/** Running text from right to left. Holding or hovering pauses it. */
const Ticker: React.FC<{ lines: string[] }> = ({ lines }) => {
  const text = lines.join('   •   ');
  return (
    <span className="ticker min-w-0 flex-1">
      {/* Longer messages take longer, so the reading speed stays the same */}
      <span style={{ animationDuration: `${Math.round(10 + text.length * 0.18)}s` }}>
        <NoTranslate>{text}</NoTranslate>
      </span>
    </span>
  );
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
      {announcement.style === 'ticker' ? (
        <Ticker key={announcement.id} lines={announcement.message.split('\n')} />
      ) : announcement.style === 'rotate' ? (
        <Rotator key={announcement.id} lines={announcement.message.split('\n')} />
      ) : (
        <span className="min-w-0 whitespace-pre-line break-words">
          <NoTranslate>{announcement.message}</NoTranslate>
        </span>
      )}
      {announcement.severity !== 'critical' && (
        <button onClick={dismiss} aria-label={t('Dismiss announcement')} className="shrink-0 rounded p-1 hover:bg-white/10">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};
