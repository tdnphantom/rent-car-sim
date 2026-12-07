import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { RotateCw, Undo2 } from 'lucide-react';
import { useT } from '../i18n/useT';
import { getCardStyle, subscribeCardStyle } from '../utils/cardStyle';

type Props = React.HTMLAttributes<HTMLDivElement> & { back: () => React.ReactNode };

/**
 * A card that can be turned over. The front stays mounted (so its menus keep their state); the back is
 * only built while shown. In the 2D style it is a plain card.
 */
export const FlipCard: React.FC<Props> = ({ back, children, className = '', ...rest }) => {
  const t = useT();
  const ticket = useSyncExternalStore(subscribeCardStyle, getCardStyle) === 'ticket';
  const [flipped, setFlipped] = useState(false);
  // Once turned, a card must not replay its entrance when the flip animation ends
  const [turned, setTurned] = useState(false);
  const [turn, setTurn] = useState<'' | 'flip-out' | 'flip-in'>('');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const showBack = ticket && flipped;

  const flip = () => {
    setTurned(true);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFlipped((f) => !f);
      return;
    }
    setTurn('flip-out');
    timer.current = window.setTimeout(() => {
      setFlipped((f) => !f);
      setTurn('flip-in');
      timer.current = window.setTimeout(() => setTurn(''), 220);
    }, 160);
  };

  const button = 'mt-3 inline-flex items-center justify-center gap-1.5 self-stretch rounded-lg border border-slate-700 px-3 py-1.5 text-[11px] font-semibold text-slate-300 hover:bg-slate-800';
  return (
    <div {...rest} className={`${className} ${turn} ${turned ? 'flip-turned' : ''}`}>
      <div className={showBack ? 'hidden' : 'contents'}>{children}</div>
      {showBack && <div className="flex-1">{back()}</div>}
      {ticket && (
        <button type="button" onClick={flip} aria-pressed={flipped} className={button}>
          {flipped ? <Undo2 className="h-3.5 w-3.5" /> : <RotateCw className="h-3.5 w-3.5" />}
          {flipped ? t('Back to card') : t('Inspect details')}
        </button>
      )}
    </div>
  );
};
