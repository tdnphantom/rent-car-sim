import { create } from 'zustand';
import { api, type SystemStatus } from '../utils/api';
import { useAuthStore } from './useAuthStore';

/** Server-wide notices and maintenance switches. Not game state: it is never saved. */
export const SYSTEM_POLL_MS = 15_000;

interface SystemState {
  status: SystemStatus | null;
  refresh: () => Promise<void>;
  apply: (status: SystemStatus) => void;
}

export const useSystemStore = create<SystemState>()((set, get) => ({
  status: null,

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
      get().apply(await api.systemStatus(useAuthStore.getState().token));
    } catch {
      /* unreachable, or a server without this endpoint: keep what we knew */
    }
  },
}));
