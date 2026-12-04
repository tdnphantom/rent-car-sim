import React, { useState } from 'react';
import { Check, CheckCheck, Mail, RefreshCw, Trash2 } from 'lucide-react';
import { useT } from '../i18n/useT';
import { useAuthStore } from '../store/useAuthStore';
import { api, type FeedbackMessage, type FeedbackStatus } from '../utils/api';
import { FEEDBACK_CATEGORIES } from './feedbackLabels';
import { NoTranslate } from './NoTranslate';

type Filter = 'all' | 'unread' | 'resolved';
const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'resolved', label: 'Resolved' },
];
const STATUS: Record<FeedbackStatus, { label: string; tone: string }> = {
  unread: { label: 'Unread', tone: 'bg-sky-500/20 text-sky-300' },
  read: { label: 'Read', tone: 'bg-slate-700 text-slate-300' },
  resolved: { label: 'Resolved', tone: 'bg-emerald-500/20 text-emerald-300' },
};
const ENTITY: Record<string, string> = { personal: 'Personal', cv: 'CV', pt: 'PT' };

const formatWhen = (ms: number): string => new Date(ms).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
const formatCash = (n: number): string =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', notation: 'compact', maximumFractionDigits: 1 }).format(n);

const action = 'inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50';

const ContextPill: React.FC<{ context: NonNullable<FeedbackMessage['gameContext']> }> = ({ context }) => {
  const t = useT();
  const parts: React.ReactNode[] = [];
  if (context.legalEntity) parts.push(<NoTranslate>{ENTITY[context.legalEntity] ?? context.legalEntity}</NoTranslate>);
  if (context.hqCity) parts.push(<NoTranslate>{context.hqCity}</NoTranslate>);
  if (context.currentDay !== null) parts.push(<>{t('Day')} <NoTranslate>{context.currentDay}</NoTranslate></>);
  if (context.fleetCount !== null) parts.push(<><NoTranslate>{context.fleetCount}</NoTranslate> {t('units')}</>);
  if (context.cash !== null) parts.push(<NoTranslate>{formatCash(context.cash)}</NoTranslate>);
  if (parts.length === 0) return null;
  return (
    <p className="mt-1.5 inline-block rounded-md bg-slate-800/70 px-2 py-0.5 text-[11px] text-slate-400">
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          {i > 0 && ' · '}
          {part}
        </React.Fragment>
      ))}
    </p>
  );
};

interface FeedbackMailboxProps {
  messages: FeedbackMessage[] | null;
  error: string | null;
  reload: () => Promise<void>;
}

/** Superuser inbox for player feedback. The list is owned by the panel, which also shows the unread count. */
export const FeedbackMailbox: React.FC<FeedbackMailboxProps> = ({ messages, error, reload }) => {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const [filter, setFilter] = useState<Filter>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const shown = (messages ?? []).filter((m) => filter === 'all' || m.status === filter);

  const run = async (id: string, change: (token: string) => Promise<unknown>) => {
    if (!token || busyId) return;
    setBusyId(id);
    setFailure(null);
    try {
      await change(token);
    } catch (err) {
      setFailure(err instanceof Error ? err.message : 'Could not update the message.');
    }
    // Reload either way: the message may have been changed from another device
    await reload();
    setDeletingId(null);
    setBusyId(null);
  };
  const mark = (m: FeedbackMessage, status: FeedbackStatus) => void run(m.id, (k) => api.adminSetFeedbackStatus(k, m.id, status));
  const problem = failure ?? error;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                filter === f.id ? 'border-sky-500 bg-sky-600 text-white' : 'border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t(f.label)}
            </button>
          ))}
        </div>
        <button onClick={() => void reload()} className={action}>
          <RefreshCw className="h-3 w-3" /> {t('Refresh')}
        </button>
      </div>

      {problem && (
        <p role="alert" className="mb-3 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-300">
          {t(problem)}
        </p>
      )}
      {messages === null && !problem && <p className="text-xs text-slate-400">{t('Loading…')}</p>}
      {messages !== null && shown.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-700 px-3 py-6 text-center text-xs text-slate-500">{t('No messages here.')}</p>
      )}

      <ul className="space-y-2.5">
        {shown.map((m) => {
          const category = FEEDBACK_CATEGORIES.find((c) => c.id === m.category);
          const busy = busyId !== null;
          return (
            <li key={m.id} className={`rounded-lg border p-3 ${m.status === 'unread' ? 'border-sky-500/50 bg-sky-500/5' : 'border-slate-800'}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                <p className="min-w-0 break-words">
                  <NoTranslate className="text-sm font-bold text-slate-50">@{m.username}</NoTranslate>
                  {m.companyName && <NoTranslate className="ml-2 text-xs text-slate-400">{m.companyName}</NoTranslate>}
                </p>
                <NoTranslate className="text-[11px] text-slate-500">{formatWhen(m.createdAt)}</NoTranslate>
              </div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${category?.tone ?? 'bg-slate-700 text-slate-300'}`}>
                  {t(category?.label ?? 'Other')}
                </span>
                <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${STATUS[m.status].tone}`}>{t(STATUS[m.status].label)}</span>
              </div>
              {m.gameContext && <ContextPill context={m.gameContext} />}
              {/* Players write in their own words: never auto-translate them */}
              <NoTranslate className="mt-2 block whitespace-pre-wrap break-words text-sm text-slate-200">{m.message}</NoTranslate>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {deletingId === m.id ? (
                  <>
                    <span className="self-center text-xs text-rose-300">{t('Delete this message for good?')}</span>
                    <button className={`${action} border-rose-500/50 text-rose-300`} disabled={busy} onClick={() => void run(m.id, (k) => api.adminDeleteFeedback(k, m.id))}>
                      <Trash2 className="h-3 w-3" /> {t('Yes, delete')}
                    </button>
                    <button className={action} onClick={() => setDeletingId(null)}>
                      {t('Cancel')}
                    </button>
                  </>
                ) : (
                  <>
                    <button className={action} disabled={busy} onClick={() => mark(m, m.status === 'unread' ? 'read' : 'unread')}>
                      {m.status === 'unread' ? <Check className="h-3 w-3" /> : <Mail className="h-3 w-3" />}
                      {m.status === 'unread' ? t('Mark Read') : t('Mark Unread')}
                    </button>
                    {m.status !== 'resolved' && (
                      <button className={action} disabled={busy} onClick={() => mark(m, 'resolved')}>
                        <CheckCheck className="h-3 w-3" /> {t('Mark Resolved')}
                      </button>
                    )}
                    <button className={`${action} border-rose-500/40 text-rose-300 hover:bg-rose-500/10`} disabled={busy} onClick={() => setDeletingId(m.id)}>
                      <Trash2 className="h-3 w-3" /> {t('Delete')}
                    </button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
