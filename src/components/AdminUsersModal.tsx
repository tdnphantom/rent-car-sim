import React, { useCallback, useEffect, useState } from 'react';
import { useT } from '../i18n/useT';
import { KeyRound, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { api, type AdminUser, type FeedbackMessage } from '../utils/api';
import { EventSender } from './EventSender';
import { FeedbackMailbox } from './FeedbackMailbox';
import { NoTranslate } from './NoTranslate';
import { ModalShell, inputClass } from './ModalShell';
import { ServerControls } from './ServerControls';

interface AdminUsersModalProps {
  open: boolean;
  onClose: () => void;
}

const formatWhen = (ms: number | null): string =>
  ms ? new Date(ms).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : 'never';

const DELETE_PHRASE = 'CONFIRM DELETION';
const DELETE_DELAY_SEC = 3;

/** Type the phrase, then wait a few seconds before the delete button unlocks */
const DeleteForm: React.FC<{ username: string; busy: boolean; onDelete: () => void; onCancel: () => void }> = ({ username, busy, onDelete, onCancel }) => {
  const t = useT();
  const [typed, setTyped] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(DELETE_DELAY_SEC);
  const matches = typed === DELETE_PHRASE;

  useEffect(() => {
    setSecondsLeft(DELETE_DELAY_SEC);
    if (!matches) return;
    const started = Date.now();
    const timer = window.setInterval(() => {
      const left = Math.max(0, DELETE_DELAY_SEC - Math.floor((Date.now() - started) / 1000));
      setSecondsLeft(left);
      if (left === 0) window.clearInterval(timer);
    }, 250);
    return () => window.clearInterval(timer);
  }, [matches]);

  const ready = matches && secondsLeft === 0 && !busy;
  return (
    <div className="mt-2 rounded-lg border border-rose-500/30 bg-rose-500/5 p-3">
      <p className="text-xs text-rose-200">
        {t('This permanently deletes the account and its cloud save. It cannot be undone.')} (<strong>{username}</strong>)
      </p>
      <label className="mt-2 block text-xs text-slate-400">
        {t('Type')} <strong className="font-mono text-slate-200">{DELETE_PHRASE}</strong> {t('to confirm.')}
        <input
          className={`${inputClass} mt-1 w-full font-mono`}
          type="text"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          autoFocus
        />
      </label>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onDelete}
          disabled={!ready}
          className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 className="h-3 w-3" />{' '}
          {matches && secondsLeft > 0 ? `${t('Delete account')} (${secondsLeft}s)` : t('Delete account')}
        </button>
        <button type="button" onClick={onCancel} className="rounded-md border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800">
          {t('Cancel')}
        </button>
      </div>
    </div>
  );
};

const formatBytes = (n: number): string => (n <= 0 ? '—' : n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} KB`);

/** Superuser-only list of accounts with password reset */
export const AdminUsersModal: React.FC<AdminUsersModalProps> = ({ open, onClose }) => {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [resetId, setResetId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<'players' | 'events' | 'feedback'>('players');
  const [feedback, setFeedback] = useState<FeedbackMessage[] | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const unread = feedback?.filter((m) => m.status === 'unread').length ?? 0;

  // Loaded with the panel, so the unread badge shows before the mailbox is opened
  const loadFeedback = useCallback(async () => {
    if (!token) return;
    setFeedbackError(null);
    try {
      setFeedback((await api.adminFeedback(token)).feedback);
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Could not load feedback.');
    }
  }, [token]);

  const load = useCallback(async () => {
    if (!token) return;
    setError(null);
    try {
      setUsers((await api.adminUsers(token)).users);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load users.');
    }
  }, [token]);

  useEffect(() => {
    if (!open) return;
    setUsers(null);
    setResetId(null);
    setDeleteId(null);
    setNotice(null);
    void load();
    void loadFeedback();
  }, [open, load, loadFeedback]);

  const submitReset = async (e: React.FormEvent, user: AdminUser) => {
    e.preventDefault();
    if (!token || busy) return;
    setBusy(true);
    setError(null);
    try {
      await api.adminResetPassword(token, user.id, newPassword);
      setNotice(`Password for "${user.username}" was reset. They are signed out everywhere.`);
      setResetId(null);
      setNewPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setBusy(false);
    }
  };

  const submitDelete = async (user: AdminUser) => {
    if (!token || busy) return;
    setBusy(true);
    setError(null);
    try {
      await api.adminDeleteUser(token, user.id);
      setNotice(`Account "${user.username}" was deleted.`);
      setDeleteId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the account.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title={t('Admin panel')}
      icon={<ShieldCheck className="h-4 w-4 text-amber-400" />}
      widthClass="max-w-2xl"
    >
      <div className="min-h-0 overflow-y-auto">
      <div role="tablist" className="mb-3 flex flex-wrap gap-1 border-b border-slate-800">
        {(['players', 'events', 'feedback'] as const).map((id) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`-mb-px inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold ${
              tab === id ? 'border-amber-400 text-amber-300' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {id === 'players' ? t('Players & server') : id === 'events' ? t('Send events') : t('Player Feedback Mailbox')}
            {id === 'feedback' && unread > 0 && (
              <NoTranslate className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">{unread}</NoTranslate>
            )}
          </button>
        ))}
      </div>
      {tab === 'events' ? (
        <EventSender users={users ?? []} />
      ) : tab === 'feedback' ? (
        <FeedbackMailbox messages={feedback} error={feedbackError} reload={loadFeedback} />
      ) : (
        <>
      <ServerControls />
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[11px] text-slate-400">
          {users ? `${users.length} account${users.length === 1 ? '' : 's'}` : t('Loading…')}
        </p>
        <button
          onClick={() => void load()}
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800"
        >
          <RefreshCw className="h-3 w-3" />{' '}{t('Refresh')}
        </button>
      </div>

      {error && (
        <p role="alert" className="mb-3 rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-300">
          {t(error)}
        </p>
      )}
      {notice && (
        <p className="mb-3 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-300">
          {t(notice)}
        </p>
      )}

      <ul className="divide-y divide-slate-800 rounded-lg border border-slate-800">
        {(users ?? []).map((u) => (
          <li key={u.id} className="px-3 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                  <span className="truncate">{u.username}</span>
                  {u.role === 'superuser' && (
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                      {t('superuser')}
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-slate-500">
                  {t('Last saved')}{' '}{formatWhen(u.updatedAt)} · {formatBytes(u.saveBytes)}
                </p>
              </div>
              {resetId !== u.id && deleteId !== u.id && (
                <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => {
                    setDeleteId(null);
                    setResetId(u.id);
                    setNewPassword('');
                    setNotice(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800"
                >
                  <KeyRound className="h-3 w-3" />{' '}{t('Reset password')}
                </button>
                {u.role !== 'superuser' && (
                  <button
                    onClick={() => {
                      setResetId(null);
                      setDeleteId(u.id);
                      setNotice(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-rose-500/40 px-2 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3 w-3" />{' '}{t('Delete account')}
                  </button>
                )}
                </div>
              )}
            </div>
            {deleteId === u.id && (
              <DeleteForm username={u.username} busy={busy} onDelete={() => void submitDelete(u)} onCancel={() => setDeleteId(null)} />
            )}
            {resetId === u.id && (
              <form onSubmit={(e) => void submitReset(e, u)} className="mt-2 flex flex-wrap gap-2">
                <input
                  className={`${inputClass} min-w-0 flex-1`}
                  type="text"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={t('New password (min. 6 characters)')}
                  autoComplete="off"
                  spellCheck={false}
                  minLength={6}
                  required
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={busy || newPassword.length < 6}
                  className="rounded-md bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 disabled:opacity-50"
                >
                  {t('Set password')}
                </button>
                <button
                  type="button"
                  onClick={() => setResetId(null)}
                  className="rounded-md border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                >
                  {t('Cancel')}
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
        </>
      )}
      </div>
    </ModalShell>
  );
};
