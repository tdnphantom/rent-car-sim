import React, { useCallback, useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { useT } from '../i18n/useT';
import { useAuthStore } from '../store/useAuthStore';
import type { PushedEventKind } from '../types/game';
import { api, type AdminUser, type PushBatch } from '../utils/api';
import { inputClass } from './ModalShell';
import { NoTranslate } from './NoTranslate';
import { formatIDR, PUSH_EVENT_LABEL } from './pushEventLabels';

const EXPIRY: Array<[number, string]> = [
  [1, '1 hour'],
  [24, '1 day'],
  [168, '7 days'],
];
const DEFAULT_AMOUNT: Partial<Record<PushedEventKind, number>> = { cash_gift: 5_000_000, reputation_bonus: 5 };

const formatWhen = (ms: number): string => new Date(ms).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

/** Superuser: send an event to every player or to one of them */
export const EventSender: React.FC<{ users: AdminUser[] }> = ({ users }) => {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const players = users.filter((u) => u.role !== 'superuser');
  const [kind, setKind] = useState<PushedEventKind>('cash_gift');
  const [target, setTarget] = useState('all');
  const [amount, setAmount] = useState(DEFAULT_AMOUNT.cash_gift ?? 0);
  const [note, setNote] = useState('');
  const [hours, setHours] = useState(24);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [batches, setBatches] = useState<PushBatch[]>([]);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const needsAmount = DEFAULT_AMOUNT[kind] !== undefined;
  const targetName = target === 'all' ? null : players.find((u) => String(u.id) === target)?.username;

  const run = useCallback(
    async (action: (token: string) => Promise<{ batches: PushBatch[] }>, done?: string) => {
      if (!token) return;
      setBusy(true);
      setResult(null);
      try {
        setBatches((await action(token)).batches);
        if (done) setResult({ ok: true, text: done });
      } catch (err) {
        setResult({ ok: false, text: err instanceof Error ? err.message : 'Something went wrong.' });
      } finally {
        setBusy(false);
      }
    },
    [token]
  );

  useEffect(() => {
    void run((k) => api.adminEvents(k));
  }, [run]);

  const send = () => {
    setConfirming(false);
    void run(
      (k) => api.adminSendEvent(k, { kind, target: target === 'all' ? 'all' : Number(target), amount: needsAmount ? amount : undefined, note, expiresInHours: hours }),
      'Event sent. Players receive it within about 15 seconds of being online.'
    );
  };

  const change = <T,>(set: (v: T) => void) => (v: T) => {
    setConfirming(false);
    set(v);
  };

  return (
    <div className="space-y-3">
      <form
        className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/50 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          setConfirming(true);
        }}
      >
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="text-[11px] text-slate-400">
            {t('Event')}
            <select
              className={`${inputClass} mt-1 w-full`}
              value={kind}
              onChange={(e) => {
                const next = e.target.value as PushedEventKind;
                change(setKind)(next);
                setAmount(DEFAULT_AMOUNT[next] ?? 0);
              }}
            >
              {(Object.keys(PUSH_EVENT_LABEL) as PushedEventKind[]).map((k) => (
                <option key={k} value={k}>
                  {t(PUSH_EVENT_LABEL[k])}
                </option>
              ))}
            </select>
          </label>
          <label className="text-[11px] text-slate-400">
            {t('Send to')}
            <select className={`${inputClass} mt-1 w-full`} value={target} onChange={(e) => change(setTarget)(e.target.value)}>
              <option value="all">{t('All players')}</option>
              {players.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.username}
                </option>
              ))}
            </select>
          </label>
          {needsAmount && (
            <label className="text-[11px] text-slate-400">
              {kind === 'cash_gift' ? t('Amount (IDR)') : t('Reputation points (1–50)')}
              <input
                className={`${inputClass} mt-1 w-full`}
                type="number"
                min={kind === 'cash_gift' ? 100_000 : 1}
                max={kind === 'cash_gift' ? 10_000_000_000 : 50}
                step={1}
                required
                value={amount}
                onChange={(e) => change(setAmount)(Number(e.target.value))}
              />
              {kind === 'cash_gift' && <NoTranslate className="mt-0.5 block text-slate-500">{formatIDR(amount)}</NoTranslate>}
            </label>
          )}
          <label className="text-[11px] text-slate-400">
            {t('Waits for offline players')}
            <select className={`${inputClass} mt-1 w-full`} value={hours} onChange={(e) => change(setHours)(Number(e.target.value))}>
              {EXPIRY.map(([h, label]) => (
                <option key={h} value={h}>
                  {t(label)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <input className={`${inputClass} w-full`} value={note} maxLength={300} onChange={(e) => change(setNote)(e.target.value)} placeholder={t('Message shown with the event (optional)')} aria-label={t('Message shown with the event (optional)')} />
        {kind === 'flooding' && <p className="text-[11px] text-slate-500">{t('A flood only affects players with their HQ in Jakarta, Semarang or Surabaya.')}</p>}
        {confirming ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-amber-200">
              {t('Send')} {t(PUSH_EVENT_LABEL[kind])} → {targetName ? <NoTranslate>{targetName}</NoTranslate> : t('All players')}?
            </span>
            <button type="button" disabled={busy} onClick={send} className="rounded-md bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40">
              {t('Yes, send')}
            </button>
            <button type="button" onClick={() => setConfirming(false)} className="rounded-md border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800">
              {t('Cancel')}
            </button>
          </div>
        ) : (
          <button type="submit" disabled={busy || players.length === 0} className="inline-flex items-center gap-1 rounded-md bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 disabled:opacity-40">
            <Send className="h-3 w-3" /> {t('Send event')}
          </button>
        )}
      </form>
      {result && (
        <p role="status" className={`rounded-md border px-2.5 py-1.5 text-xs ${result.ok ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-rose-500/30 bg-rose-500/10 text-rose-300'}`}>
          {t(result.text)}
        </p>
      )}
      {batches.length > 0 && (
        <ul className="divide-y divide-slate-800 rounded-lg border border-slate-800">
          {batches.map((b) => (
            <li key={b.batchId} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[11px] text-slate-400">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-100">
                  {t(PUSH_EVENT_LABEL[b.kind] ?? b.kind)}
                  {b.amount !== null && <NoTranslate className="ml-1.5 text-emerald-300">{b.kind === 'cash_gift' ? formatIDR(b.amount) : `+${b.amount}%`}</NoTranslate>}
                  <span className="ml-1.5 font-normal text-slate-400">→ {b.targetAll ? t('All players') : <NoTranslate>{b.username}</NoTranslate>}</span>
                </p>
                <p>
                  <NoTranslate>{formatWhen(b.createdAt)}</NoTranslate> · {t('Received')} <NoTranslate>{b.delivered}/{b.total}</NoTranslate>
                  {b.waiting > 0 ? <> · {t('waiting')} <NoTranslate>{b.waiting}</NoTranslate></> : null}
                </p>
                {b.note && <NoTranslate className="block break-words">{b.note}</NoTranslate>}
              </div>
              {b.waiting > 0 && (
                <button disabled={busy} onClick={() => void run((k) => api.adminCancelEvent(k, b.batchId), 'Waiting copies cancelled.')} className="rounded-md border border-rose-500/40 px-2 py-1 text-rose-300 hover:bg-rose-500/10">
                  {t('Cancel waiting')}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
