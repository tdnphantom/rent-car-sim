import { useSyncExternalStore } from 'react';

/** Below Tailwind's `md` breakpoint */
const QUERY = '(max-width: 767px)';

const subscribe = (onChange: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
};

/**
 * True on phones. Use it where the phone and desktop layouts are different components, so only one
 * is in the page (one dropdown, one `data-tour` target).
 */
export const useIsMobile = (): boolean => useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches);
