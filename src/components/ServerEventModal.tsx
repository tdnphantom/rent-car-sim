import React from 'react';
import { Gift } from 'lucide-react';
import { useT } from '../i18n/useT';
import { useSystemStore } from '../store/useSystemStore';
import { ModalShell } from './ModalShell';
import { NoTranslate } from './NoTranslate';
import { formatIDR, PUSH_EVENT_LABEL } from './pushEventLabels';

/** Tells the player what the superuser just sent them */
export const ServerEventModal: React.FC = () => {
  const t = useT();
  const inbox = useSystemStore((s) => s.inbox);
  const clear = useSystemStore((s) => s.clearInbox);
  return (
    <ModalShell open={inbox.length > 0} onClose={clear} title={t('News from the game admin')} icon={<Gift className="h-4 w-4 text-amber-400" />}>
      <ul className="max-h-[50vh] space-y-2 overflow-y-auto">
        {inbox.map((e) => (
          <li key={e.id} className="rounded-lg border border-slate-800 bg-slate-950/50 p-3">
            <p className="text-sm font-semibold text-slate-100">
              {t(PUSH_EVENT_LABEL[e.kind] ?? e.kind)}
              {e.kind === 'cash_gift' && e.amount !== null && <NoTranslate className="ml-2 text-emerald-300">+{formatIDR(e.amount)}</NoTranslate>}
              {e.kind === 'reputation_bonus' && e.amount !== null && <NoTranslate className="ml-2 text-emerald-300">+{e.amount}%</NoTranslate>}
            </p>
            {e.note && <NoTranslate className="mt-1 block break-words text-xs text-slate-300">{e.note}</NoTranslate>}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-end">
        <button onClick={clear} className="rounded-lg bg-sky-600 px-5 py-2 text-xs font-semibold text-white hover:bg-sky-500">
          {t('Got it')}
        </button>
      </div>
    </ModalShell>
  );
};
