import React, { useEffect, useRef, useState } from 'react';
import { MessageSquarePlus, Send } from 'lucide-react';
import { getCityOrNeutral, getCurrentDay } from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useAuthStore } from '../store/useAuthStore';
import { useGameStore } from '../store/useGameStore';
import { api, ApiError, type FeedbackCategory } from '../utils/api';
import { showToast } from '../utils/toast';
import { FEEDBACK_CATEGORIES } from './feedbackLabels';
import { ModalShell, inputClass } from './ModalShell';
import { NoTranslate } from './NoTranslate';

const MAX_LENGTH = 1000;

/** Lets a player write to the game's owner from inside the game */
export const FeedbackModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const t = useT();
  const token = useAuthStore((s) => s.token);
  const username = useAuthStore((s) => s.username);
  // The draft stays while the window is closed, so a half-written message is not lost
  const [category, setCategory] = useState<FeedbackCategory>('suggestion');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!open) return;
    // After the dialog has placed its own first focus
    const timer = window.setTimeout(() => textRef.current?.focus(), 0);
    return () => window.clearTimeout(timer);
  }, [open]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || busy || !message.trim()) return;
    setBusy(true);
    setError(null);
    const game = useGameStore.getState();
    try {
      await api.sendFeedback(token, category, message.trim(), game.companyName, {
        legalEntity: game.legalEntity,
        hqCity: game.hqCityId ? getCityOrNeutral(game.hqCityId).name : null,
        currentDay: getCurrentDay(game.totalHoursElapsed),
        fleetCount: game.fleet.length,
        cash: game.cash,
      });
      setMessage('');
      showToast('ok', t('Feedback sent. Thank you!'));
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send your feedback.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalShell open={open} onClose={onClose} title={t('Send feedback')} icon={<MessageSquarePlus className="h-4 w-4 text-sky-400" />}>
      <form onSubmit={(e) => void send(e)} className="space-y-3">
        <div role="radiogroup" aria-label={t('Category')} className="flex flex-wrap gap-1.5">
          {FEEDBACK_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={category === c.id}
              onClick={() => setCategory(c.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                category === c.id ? 'border-sky-500 bg-sky-600 text-white' : 'border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {t(c.label)}
            </button>
          ))}
        </div>
        <div>
          <textarea
            ref={textRef}
            className={`${inputClass} min-h-[8rem] resize-y`}
            value={message}
            maxLength={MAX_LENGTH}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t('Your idea, a bug you found, or anything else…')}
            aria-label={t('Message')}
          />
          <p className="mt-0.5 text-right text-[11px] text-slate-500">
            <NoTranslate>
              {message.length}/{MAX_LENGTH}
            </NoTranslate>
          </p>
        </div>
        <p className="text-[11px] leading-relaxed text-slate-400">
          {t('Your account name and a snapshot of your company are attached automatically.')} (<NoTranslate>@{username}</NoTranslate>)
        </p>
        {error && (
          <p role="alert" className="rounded-md border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-300">
            {t(error)}
          </p>
        )}
        <button
          type="submit"
          disabled={busy || !message.trim()}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-sky-600 px-3 py-2 text-sm font-semibold text-white hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" /> {busy ? t('Sending…') : t('Send Feedback')}
        </button>
      </form>
    </ModalShell>
  );
};
