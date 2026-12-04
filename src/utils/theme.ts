/**
 * Light / dark theme. The choice lives on <html data-theme="…"> (set before first paint by the
 * inline script in index.html) and in localStorage. Components never branch on it: the colour
 * tokens in index.css change underneath them.
 */

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'rent-car-sim:theme';
const listeners = new Set<() => void>();

function readStored(): Theme {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

let current: Theme = typeof window === 'undefined' ? 'dark' : readStored();

function apply(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'light' ? '#f1f5f9' : '#020617');
}

export function getTheme(): Theme {
  return current;
}

export function setTheme(theme: Theme): void {
  current = theme;
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* storage unavailable: the choice lasts until the page closes */
  }
  apply(theme);
  listeners.forEach((fn) => fn());
}

export function toggleTheme(): void {
  setTheme(current === 'light' ? 'dark' : 'light');
}

/** For React's useSyncExternalStore */
export function subscribeTheme(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

if (typeof window !== 'undefined') apply(current);
