/**
 * Floating notifications ("Bought a car", "Refuelled", errors...). They live in a tiny external
 * store so any component can raise one; <ToastHost /> draws them above the page without moving it.
 */

export type ToastType = 'ok' | 'err' | 'info';

export interface Toast {
  id: number;
  type: ToastType;
  text: string;
}

const MAX_TOASTS = 4;
let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const timers = new Map<number, number>();

const emit = () => listeners.forEach((fn) => fn());

export function dismissToast(id: number): void {
  const timer = timers.get(id);
  if (timer !== undefined) window.clearTimeout(timer);
  timers.delete(id);
  const next = toasts.filter((t) => t.id !== id);
  if (next.length !== toasts.length) {
    toasts = next;
    emit();
  }
}

export function showToast(type: ToastType, text: string): void {
  // Raising the same message again just refreshes it instead of stacking duplicates
  const existing = toasts.find((t) => t.type === type && t.text === text);
  if (existing) dismissToast(existing.id);
  const toast: Toast = { id: nextId++, type, text };
  toasts = [...toasts, toast].slice(-MAX_TOASTS);
  emit();
  timers.set(
    toast.id,
    window.setTimeout(() => dismissToast(toast.id), type === 'err' ? 6500 : 4200)
  );
}

export function subscribeToasts(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getToasts(): Toast[] {
  return toasts;
}
