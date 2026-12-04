import { useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { useGameStore } from '../store/useGameStore';
import type { GameSpeed } from '../types/game';

/** Movement beyond this is a drag, not a tap */
const DRAG_SLOP_PX = 8;
/** Forgiving drop zone around the 2x button, for thumbs */
const DROP_MARGIN_PX = 10;

/**
 * Hidden gesture: drag the active 4x or 12x button onto 2x and they merge into 8x or 24x.
 * Returns the extra props for the two speed buttons involved.
 */
export function useSpeedMerge(speed: GameSpeed) {
  const canDrag = speed === 4 || speed === 12;
  const merge = useGameStore((s) => s.mergeSpeeds);
  const targetRef = useRef<HTMLButtonElement | null>(null);
  const start = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const dragged = useRef(false);
  const [drag, setDrag] = useState<{ dx: number; dy: number; over: boolean } | null>(null);

  const isOverTarget = (x: number, y: number) => {
    const r = targetRef.current?.getBoundingClientRect();
    return Boolean(r && x >= r.left - DROP_MARGIN_PX && x <= r.right + DROP_MARGIN_PX && y >= r.top - DROP_MARGIN_PX && y <= r.bottom + DROP_MARGIN_PX);
  };
  const finish = () => {
    start.current = null;
    setDrag(null);
  };

  const source = {
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => {
      dragged.current = false;
      if (!canDrag || e.button !== 0) return;
      start.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: ReactPointerEvent<HTMLButtonElement>) => {
      const from = start.current;
      if (!from || from.pointerId !== e.pointerId) return;
      const dx = e.clientX - from.x;
      const dy = e.clientY - from.y;
      if (!dragged.current && Math.hypot(dx, dy) < DRAG_SLOP_PX) return;
      dragged.current = true;
      setDrag({ dx, dy, over: isOverTarget(e.clientX, e.clientY) });
    },
    onPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => {
      if (!start.current) return;
      if (dragged.current && isOverTarget(e.clientX, e.clientY)) merge();
      finish();
    },
    onPointerCancel: finish,
    onContextMenu: (e: { preventDefault: () => void }) => {
      // A long press on a phone must not open a menu in the middle of the gesture
      if (canDrag) e.preventDefault();
    },
  };

  /** True once for the click a browser fires at the end of a drag, which must not count as a press */
  const swallowClick = () => {
    const was = dragged.current;
    dragged.current = false;
    return was;
  };

  const sourceStyle: CSSProperties | undefined =
    canDrag
      ? {
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          ...(drag ? { transform: `translate(${drag.dx}px, ${drag.dy}px) scale(1.12)`, position: 'relative', zIndex: 60, transition: 'none' } : {}),
        }
      : undefined;

  return { targetRef, source, sourceStyle, swallowClick, overTarget: Boolean(drag?.over) };
}
