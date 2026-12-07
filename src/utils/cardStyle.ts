/**
 * Card style: 'ticket' (matte ticket stubs with 3D tilt and flip) or 'classic' (the flat 2D look).
 * A per-device choice, since it is about what the device can run. It lives on <html data-card-style="…">
 * and src/ticket.css does the rest.
 */
export type CardStyle = 'ticket' | 'classic';

const STORAGE_KEY = 'rent-car-sim:card-style';
const listeners = new Set<() => void>();

function readStored(): CardStyle {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'classic' ? 'classic' : 'ticket';
  } catch {
    return 'ticket';
  }
}

let current: CardStyle = typeof window === 'undefined' ? 'ticket' : readStored();

const apply = () => {
  if (typeof document !== 'undefined') document.documentElement.dataset.cardStyle = current;
};

export const getCardStyle = (): CardStyle => current;

export function setCardStyle(style: CardStyle): void {
  current = style;
  try {
    window.localStorage.setItem(STORAGE_KEY, style);
  } catch {
    /* storage unavailable: the choice lasts until the page closes */
  }
  apply();
  listeners.forEach((fn) => fn());
}

export function subscribeCardStyle(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const toRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luminance = (rgb: number[]) => {
  const [r, g, b] = rgb.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** Steps a colour towards black or white until it is inside the wanted brightness */
const clampLuminance = (hex: string, min: number, max: number): string => {
  let rgb = toRgb(hex);
  for (let i = 0; i < 40; i++) {
    const l = luminance(rgb);
    if (l >= min && l <= max) break;
    const target = l > max ? 0 : 255;
    rgb = rgb.map((v) => v + (target - v) * 0.08);
  }
  return `rgb(${rgb.map(Math.round).join(' ')})`;
};

/** Publishes the fleet colour as two usable accents: a fill that carries white text, and a bright one for text on dark */
export function applyFleetAccent(hex: string | undefined): void {
  const root = document.documentElement.style;
  if (!hex || !/^#[0-9a-f]{6}$/i.test(hex)) {
    root.removeProperty('--fleet-solid');
    root.removeProperty('--fleet-soft');
    return;
  }
  root.setProperty('--fleet-solid', clampLuminance(hex, 0.06, 0.18));
  root.setProperty('--fleet-soft', clampLuminance(hex, 0.35, 0.8));
}

/** What counts as a card, matching src/ticket.css */
const CARD = '.stub-tilt, main .rounded-xl.border';

/** One listener for every tilting card: tells the card under the mouse where the mouse is */
function followCursor(): void {
  let frame = 0;
  document.addEventListener(
    'pointermove',
    (e) => {
      if (current !== 'ticket' || e.pointerType !== 'mouse' || frame) return;
      // The outermost card is the one that moves
      let card = (e.target as Element).closest?.<HTMLElement>(CARD);
      for (let up = card?.parentElement?.closest<HTMLElement>(CARD); up; up = up.parentElement?.closest<HTMLElement>(CARD)) card = up;
      if (!card) return;
      const target = card;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = target.getBoundingClientRect();
        const offset = (pos: number, start: number, size: number) => Math.max(-1, Math.min(1, ((pos - start) / size) * 2 - 1)).toFixed(2);
        target.style.setProperty('--tilt-x', offset(e.clientX, box.left, box.width));
        target.style.setProperty('--tilt-y', offset(e.clientY, box.top, box.height));
        // The bigger the card, the less it turns, so its edges and buttons stay put
        target.style.setProperty('--tilt-max', `${Math.max(0.5, Math.min(4, 1400 / Math.max(box.width, box.height))).toFixed(2)}deg`);
      });
    },
    { passive: true }
  );
}

apply();
if (typeof document !== 'undefined') followCursor();
