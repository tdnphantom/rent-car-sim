import type { FeedbackCategory } from '../utils/api';

export const FEEDBACK_CATEGORIES: Array<{ id: FeedbackCategory; label: string; tone: string }> = [
  { id: 'suggestion', label: 'Suggestion', tone: 'bg-sky-500/20 text-sky-300' },
  { id: 'bug', label: 'Bug Report', tone: 'bg-rose-500/20 text-rose-300' },
  { id: 'balance', label: 'Balance', tone: 'bg-amber-500/20 text-amber-300' },
  { id: 'other', label: 'Other', tone: 'bg-slate-700 text-slate-300' },
];
