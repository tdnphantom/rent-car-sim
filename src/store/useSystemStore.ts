import { create } from 'zustand';
import type { PushedEvent } from '../types/game';
import { api, type SystemStatus } from '../utils/api';
import { useAuthStore } from './useAuthStore';
import { useGameStore } from './useGameStore';

/** Server-wide notices and maintenance switches. Not game state: it is never saved. */
export const SYSTEM_POLL_MS = 15_000;

interface SystemState {
  status: SystemStatus | null;
  refresh: () => Promise<void>;
  apply: (status: SystemStatus) => void;
  /** Superuser events just applied to this game, waiting to be read */
  inbox: PushedEvent[];
  clearInbox: () => void;
}

let delivering = false;

/**
 * Applies waiting events, saves to the cloud, and only then tells the server they arrived. If the save
 * fails they are offered again; the game remembers their ids, so nothing is applied twice.
 */
async function deliver(events: PushedEvent[], token: string) {
  const auth = useAuthStore.getState();
  if (delivering || auth.phase !== 'signed_in' || auth.role === 'superuser' || auth.forcingLogout || auth.token !== token) return;
  delivering = true;
  try {
    const seen: string[] = [];
    const fresh: PushedEvent[] = [];
    for (const event of events) {
      const result = useGameStore.getState().applyServerEvent(event);
      if (result === 'later') continue;
      seen.push(event.id);
      if (result === 'applied') fresh.push(event);
    }
    if (fresh.length) useSystemStore.setState((s) => ({ inbox: [...s.inbox, ...fresh] }));
    if (!seen.length) return;
    // An upload already under way may predate the events, so let it finish and send once more
    await useAuthStore.getState().syncNow();
    if (await useAuthStore.getState().syncNow()) await api.ackEvents(token, seen);
  } catch {
    /* offered again on the next check */
  } finally {
    delivering = false;
  }
}

export const useSystemStore = create<SystemState>()((set, get) => ({
  status: null,
  inbox: [],
  clearInbox: () => set({ inbox: [] }),

  apply: (status) => {
    set({ status });
    const auth = useAuthStore.getState();
    if (auth.phase !== 'signed_in' || auth.role === 'superuser') return;
    // Both times come from the server's clock. A session of unknown age is left to the server to refuse.
    const forcedOut = auth.startedAt > 0 && status.forceLogoutAfter > auth.startedAt;
    if (status.maintenanceMode || forcedOut) void auth.forceLogout();
  },

  refresh: async () => {
    try {
      const token = useAuthStore.getState().token;
      const status = await api.systemStatus(token);
      get().apply(status);
      if (token && status.events?.length) void deliver(status.events, token);
    } catch {
      /* unreachable, or a server without this endpoint: keep what we knew */
    }
  },
}));
