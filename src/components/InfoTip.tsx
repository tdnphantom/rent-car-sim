import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CircleHelp } from 'lucide-react';
import { useT } from '../i18n/useT';

const TIP_WIDTH = 224;
const GAP = 6;

/**
 * A small "?" that explains a term. Opens on hover, focus or tap. The bubble floats above the page
 * (fixed position in a portal), so it never changes the layout and is never clipped by a card.
 */
export const InfoTip: React.FC<{ text: string; label?: string }> = ({ text, label = 'What does this mean?' }) => {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const id = useId();
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const tipRef = useRef<HTMLSpanElement | null>(null);

  // Place the bubble under the button (or above it when there is no room), kept inside the screen
  useLayoutEffect(() => {
    if (!open || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const tipHeight = tipRef.current?.offsetHeight ?? 80;
    const left = Math.min(Math.max(8, rect.left + rect.width / 2 - TIP_WIDTH / 2), window.innerWidth - TIP_WIDTH - 8);
    const below = rect.bottom + GAP;
    const top = below + tipHeight > window.innerHeight - 8 ? Math.max(8, rect.top - GAP - tipHeight) : below;
    setPos({ top, left });
  }, [open, text]);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!buttonRef.current?.contains(target) && !tipRef.current?.contains(target)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    // A fixed bubble would drift away from its "?" if the page moved underneath it
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  return (
    <span className="relative inline-flex align-middle" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        ref={buttonRef}
        type="button"
        data-compact
        aria-label={t(label)}
        aria-describedby={open ? id : undefined}
        onClick={() => setOpen((v) => !v)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="relative rounded-full text-slate-500 hover:text-sky-400"
      >
        <CircleHelp className="h-3.5 w-3.5" />
      </button>
      {open &&
        createPortal(
          <span
            ref={tipRef}
            role="tooltip"
            id={id}
            style={{ position: 'fixed', top: pos?.top ?? -9999, left: pos?.left ?? -9999, width: TIP_WIDTH }}
            className="pointer-events-none z-[1300] rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-left text-[11px] font-normal normal-case leading-relaxed tracking-normal text-slate-300 shadow-xl shadow-black/40"
          >
            {t(text)}
          </span>,
          document.body
        )}
    </span>
  );
};
