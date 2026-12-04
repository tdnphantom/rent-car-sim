import React, { useEffect, useState } from 'react';
import { LogOut, Megaphone, Server } from 'lucide-react';
import { useT } from '../i18n/useT';
import { useAuthStore } from '../store/useAuthStore';
import { useSystemStore } from '../store/useSystemStore';
import { api, type AnnouncementSeverity, type AnnouncementStyle, type SystemStatus } from '../utils/api';
import { inputClass } from './ModalShell';
import { NoTranslate } from './NoTranslate';

const formatWhen = (ms: number): string => new Date(ms).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' });

const SEVERITY_LABEL: Record<AnnouncementSeverity, string> = { info: 'Info', warning: 'Warning', critical: 'Critical' };

const STYLE_LABEL: Record<AnnouncementStyle, string> = { static: 'Still text', ticker: 'Running text', rotate: 'One line at a time' };

const button = 'rounded-md px-3 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40';
const card = 'space-y-2 rounded-lg border border-slate-800 bg-slate-950/50 p-3';
const heading = 'text-xs font-semibold text-slate-200';

/** Superuser switches for announcing, forcing players out and maintenance, e.g. while moving servers */
export const ServerControls: React.FC = () => {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const status = useSystemStore((s) => s.status);
  const refresh = useSystemStore((s) => s.refresh);
  const apply = useSystemStore((s) => s.apply);
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState<AnnouncementSeverity>('info');
  const [style, setStyle] = useState<AnnouncementStyle>('ticker');
  const [maintenance, setMaintenance] = useState(false);
  const [maintenanceText, setMaintenanceText] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Fill the maintenance form once; later polls must not overwrite what is being typed
  useEffect(() => {
    if (loaded || !status) return;
    setMaintenance(status.maintenanceMode);
    setMaintenanceText(status.maintenanceMessage);
    setLoaded(true);
  }, [status, loaded]);

  const run = async (action: (token: string) => Promise<SystemStatus>, done: string) => {
    if (!token || busy) return;
    setBusy(true);
    setResult(null);
    try {
      apply(await action(token));
      setResult({ ok: true, text: done });
    } catch (err) {
      setResult({ ok: false, text: err instanceof Error ? err.message : 'Something went wrong.' });
    } finally {
      setBusy(false);
    }
  };

  const announcement = status?.announcement;
  const windowSeconds = Math.round((status?.finalSaveWindowMs ?? 90_000) / 1000);

  return (
    <section className="mb-4 space-y-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
      <h3 className="flex items-center gap-2 text-sm font-bold text-amber-300">
        <Server className="h-4 w-4" /> {t('Server & Migration Controls')}
      </h3>
      <p className="text-[11px] text-slate-400">
        {status ? (
          <>
            {t('Players online')}: <NoTranslate>{status.activePlayerCount ?? '—'}</NoTranslate>
          </>
        ) : (
          t('Server status is unavailable. Restart the server so it runs the latest version.')
        )}
      </p>
      {result && (
        <p role="status" className={`rounded-md border px-2.5 py-1.5 text-xs ${result.ok ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
          {t(result.text)}
        </p>
      )}

      <form
        className={card}
        onSubmit={(e) => {
          e.preventDefault();
          if (message.trim()) void run((k) => api.adminAnnouncement(k, message, severity, style), 'Announcement sent to all players.');
        }}
      >
        <p className={heading}>{t('Global Notification')}</p>
        {announcement && (
          <p className="break-words text-[11px] text-slate-400">
            {t('Showing now')} ({t(SEVERITY_LABEL[announcement.severity])}, <NoTranslate>{formatWhen(announcement.createdAt)}</NoTranslate>): <NoTranslate>{announcement.message}</NoTranslate>
          </p>
        )}
        <textarea className={`${inputClass} w-full`} rows={3} value={message} maxLength={600} onChange={(e) => setMessage(e.target.value)} placeholder={t('Message to all players')} aria-label={t('Message to all players')} />
        <p className="text-[11px] text-slate-500">{t('Each line is a separate item, for example: what is new, what comes next.')}</p>
        <div className="flex flex-wrap gap-2">
          <select className={`${inputClass} w-auto`} value={severity} onChange={(e) => setSeverity(e.target.value as AnnouncementSeverity)} aria-label={t('Severity')}>
            {(Object.keys(SEVERITY_LABEL) as AnnouncementSeverity[]).map((s) => (
              <option key={s} value={s}>
                {t(SEVERITY_LABEL[s])}
              </option>
            ))}
          </select>
          <select className={`${inputClass} w-auto`} value={style} onChange={(e) => setStyle(e.target.value as AnnouncementStyle)} aria-label={t('Display style')}>
            {(Object.keys(STYLE_LABEL) as AnnouncementStyle[]).map((s) => (
              <option key={s} value={s}>
                {t(STYLE_LABEL[s])}
              </option>
            ))}
          </select>
          <button type="submit" disabled={busy || !message.trim()} className={`${button} inline-flex items-center gap-1 bg-sky-600 text-white hover:bg-sky-500`}>
            <Megaphone className="h-3 w-3" /> {t('Send to All Players')}
          </button>
          <button type="button" disabled={busy || !announcement} onClick={() => void run((k) => api.adminAnnouncement(k, '', severity), 'Announcement cleared.')} className={`${button} border border-slate-700 text-slate-300 hover:bg-slate-800`}>
            {t('Clear')}
          </button>
        </div>
      </form>

      <div className={card}>
        <p className={heading}>{t('Force Logout All Players')}</p>
        <p className="text-[11px] text-slate-400">
          {t('Last triggered')}: {status?.forceLogoutAfter ? <NoTranslate>{formatWhen(status.forceLogoutAfter)}</NoTranslate> : t('never')}
        </p>
        {confirming ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-rose-200">{t('Every player is saved and signed out. Continue?')}</span>
            <button
              disabled={busy}
              onClick={() => {
                setConfirming(false);
                void run((k) => api.adminForceLogout(k), 'Force logout sent.');
              }}
              className={`${button} bg-rose-600 text-white hover:bg-rose-500`}
            >
              {t('Yes, log everyone out')}
            </button>
            <button onClick={() => setConfirming(false)} className={`${button} border border-slate-700 text-slate-300 hover:bg-slate-800`}>
              {t('Cancel')}
            </button>
          </div>
        ) : (
          <button disabled={busy} onClick={() => setConfirming(true)} className={`${button} inline-flex items-center gap-1 border border-rose-500/50 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20`}>
            <LogOut className="h-3 w-3" /> {t('Save & Logout All Players')}
          </button>
        )}
      </div>

      <form
        className={card}
        onSubmit={(e) => {
          e.preventDefault();
          void run((k) => api.adminMaintenance(k, maintenance, maintenanceText), 'Maintenance settings saved.');
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <p className={heading}>
            {t('Maintenance Mode')} · <span className={status?.maintenanceMode ? 'text-rose-300' : 'text-slate-500'}>{status?.maintenanceMode ? t('Active') : t('Off')}</span>
          </p>
          <button
            type="button"
            role="switch"
            aria-checked={maintenance}
            aria-label={t('Maintenance Mode')}
            onClick={() => setMaintenance((v) => !v)}
            className={`relative h-6 w-11 shrink-0 rounded-full transition ${maintenance ? 'bg-rose-600' : 'bg-slate-700'}`}
          >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${maintenance ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
        </div>
        <input className={`${inputClass} w-full`} value={maintenanceText} maxLength={300} onChange={(e) => setMaintenanceText(e.target.value)} placeholder={t('Maintenance message')} aria-label={t('Maintenance message')} />
        <button type="submit" disabled={busy || !loaded} className={`${button} bg-amber-500 text-slate-950 hover:bg-amber-400`}>
          {t('Save Maintenance Settings')}
        </button>
        <p className="text-[11px] text-slate-500">
          {t('Players are saved and signed out. Before copying the database, wait for final saves to finish (seconds)')}: <NoTranslate>{windowSeconds}</NoTranslate>
        </p>
      </form>
    </section>
  );
};
