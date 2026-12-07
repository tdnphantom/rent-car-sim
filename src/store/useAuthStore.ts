import { create } from 'zustand';
import { api, ApiError, type Session, type UserRole } from '../utils/api';
import { resetMoneyCheats, useCheatStore } from './useCheatStore';
import { useGameStore } from './useGameStore';

/**
 * Account session + cloud sync. Game state itself stays in useGameStore; this store only
 * knows who is signed in and moves the save to and from the server.
 */

const SESSION_KEY = 'rent-car-sim:session';
/** Whose game is in this browser's local save (so a second account never inherits it) */
const OWNER_KEY = 'rent-car-sim:save-owner';
/** Server timestamp of the last save this browser pushed or pulled */
const LAST_SYNC_KEY = 'rent-car-sim:last-sync';
/** Who was forced out before their latest progress could be uploaded: it waits in this browser */
const PENDING_KEY = 'rent-car-sim:pending-upload';
const FINAL_SAVE_ATTEMPTS = 3;
const FINAL_SAVE_RETRY_MS = 2000;

export const AUTOSYNC_INTERVAL_MS = 60_000;

type SyncStatus = 'idle' | 'syncing' | 'ok' | 'error';

interface AuthState {
  /** 'checking' while a stored token is being validated on startup */
  phase: 'checking' | 'signed_out' | 'signed_in';
  token: string | null;
  username: string | null;
  role: UserRole | null;
  syncStatus: SyncStatus;
  syncError: string | null;
  lastSyncedAt: number | null;
  /** Server time this session began (0 = unknown), compared with the server's force-logout time */
  startedAt: number;
  /** A forced logout is saving the game: the clock must not run */
  forcingLogout: boolean;
  /** Why the player is looking at the sign-in screen after a forced logout */
  logoutNotice: 'saved' | 'unsaved' | null;

  /** Pause, upload the final save, then sign out (players only) */
  forceLogout: () => Promise<void>;
  dismissLogoutNotice: () => void;
  restoreSession: () => Promise<void>;
  /** `beforeEnter` runs once the account is accepted and loaded, while the sign-in screen is still up */
  signIn: (mode: 'login' | 'register', username: string, password: string, beforeEnter?: () => Promise<void>) => Promise<void>;
  /** Returns false (and stays signed in) if unsynced progress could not be saved, unless forced */
  signOut: (force?: boolean) => Promise<boolean>;
  syncNow: () => Promise<boolean>;
}

const storage = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string | null) {
    try {
      if (value === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
    } catch {
      /* storage unavailable */
    }
  },
};

function readStoredSession(): Session | null {
  try {
    const raw = storage.get(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Partial<Session>;
    if (typeof s.token === 'string' && typeof s.username === 'string' && (s.role === 'player' || s.role === 'superuser')) {
      return { token: s.token, username: s.username, role: s.role, startedAt: Number(s.startedAt) || 0 };
    }
  } catch {
    /* fall through */
  }
  return null;
}

let lastPushedJson: string | null = null;
let syncInFlight: Promise<boolean> | null = null;

export const useAuthStore = create<AuthState>()((set, get) => {
  const applySession = (s: Session) => {
    storage.set(SESSION_KEY, JSON.stringify(s));
    set({ phase: 'signed_in', token: s.token, username: s.username, role: s.role, startedAt: s.startedAt ?? 0, logoutNotice: null, syncStatus: 'idle', syncError: null });
  };

  const clearSession = () => {
    storage.set(SESSION_KEY, null);
    lastPushedJson = null;
    set({ phase: 'signed_out', token: null, username: null, role: null, startedAt: 0, syncStatus: 'idle', syncError: null, lastSyncedAt: null });
  };

  /** Forgets the account and its game on this device (only once the server has the progress) */
  const wipeLocalAccount = () => {
    clearSession();
    storage.set(OWNER_KEY, null);
    storage.set(LAST_SYNC_KEY, null);
    storage.set(PENDING_KEY, null);
    const game = useGameStore.getState();
    game.resetGame();
    game.setSpeed(0);
  };

  /** Signed out without a confirmed upload: keep the local game so the next sign-in can send it */
  const keepForLater = (username: string) => {
    storage.set(PENDING_KEY, username);
    clearSession();
    set({ logoutNotice: 'unsaved' });
  };

  /** A stored session the server has cut off: send anything unsent while the window is still open */
  const finishForcedRestore = async (s: Session) => {
    try {
      const { updatedAt } = await api.getSave(s.token);
      const unchanged = updatedAt === null || updatedAt === (Number(storage.get(LAST_SYNC_KEY)) || 0);
      // If another device saved since, the server already has the newer game
      if (storage.get(OWNER_KEY) === s.username && unchanged) {
        await api.putSave(s.token, JSON.parse(useGameStore.getState().exportSaveJson()));
      }
      void api.logout(s.token).catch(() => undefined);
      wipeLocalAccount();
      set({ logoutNotice: 'saved' });
    } catch {
      void api.logout(s.token).catch(() => undefined);
      keepForLater(s.username);
    }
  };

  /**
   * Decides which copy of the game to use right after authenticating.
   *  - Server has a save and this is a fresh sign-in, or another device saved since: use the server's.
   *  - Otherwise keep this browser's own progress (it may be newer than the last sync).
   *  - New account: adopt this browser's game only if it belonged to the same account / was never claimed.
   */
  const reconcileSave = async (s: Session, freshSignIn: boolean) => {
    const game = useGameStore.getState();
    const { save, updatedAt } = await api.getSave(s.token);
    const owner = storage.get(OWNER_KEY);
    const localBelongsToUser = owner === null || owner === s.username;
    const lastSync = Number(storage.get(LAST_SYNC_KEY)) || 0;
    // Progress stranded by a forced logout wins, unless the server has been saved to since
    const stranded = storage.get(PENDING_KEY) === s.username && owner === s.username && (!save || updatedAt === lastSync);

    if (stranded) {
      useGameStore.getState().setSpeed(0);
      lastPushedJson = null;
    } else if (save) {
      const serverIsNewer = updatedAt !== null && updatedAt !== lastSync;
      if (freshSignIn || !localBelongsToUser || serverIsNewer) {
        const res = game.importSaveJson(JSON.stringify(save));
        if (!res.ok) throw new ApiError(0, res.error ?? 'The cloud save could not be loaded.');
        game.setSpeed(0); // start paused so the player isn't dropped into a running clock
        lastPushedJson = game.exportSaveJson();
      }
    } else if (!localBelongsToUser) {
      game.resetGame();
      game.setSpeed(0);
    }
    storage.set(OWNER_KEY, s.username);
    if (storage.get(PENDING_KEY) === s.username) storage.set(PENDING_KEY, null);
    if (updatedAt !== null) {
      storage.set(LAST_SYNC_KEY, String(updatedAt));
      set({ lastSyncedAt: updatedAt });
    }
    return stranded;
  };

  return {
    phase: 'checking',
    token: null,
    username: null,
    role: null,
    syncStatus: 'idle',
    syncError: null,
    lastSyncedAt: null,
    startedAt: 0,
    forcingLogout: false,
    logoutNotice: null,

    dismissLogoutNotice: () => set({ logoutNotice: null }),

    forceLogout: async () => {
      const { phase, role, username, token, forcingLogout } = get();
      if (forcingLogout || phase !== 'signed_in' || role === 'superuser' || !token || !username) return;
      set({ forcingLogout: true });
      useGameStore.getState().setSpeed(0);
      let saved = false;
      for (let attempt = 0; attempt < FINAL_SAVE_ATTEMPTS && !saved && get().phase === 'signed_in'; attempt++) {
        if (attempt > 0) await new Promise((resolve) => window.setTimeout(resolve, FINAL_SAVE_RETRY_MS));
        // An upload already under way may hold an older game, so let it finish and then send the paused one
        if (syncInFlight) await syncInFlight;
        saved = !hasUnsyncedChanges() || (await get().syncNow());
      }
      void api.logout(token).catch(() => undefined);
      if (saved) {
        wipeLocalAccount();
        set({ logoutNotice: 'saved', forcingLogout: false });
      } else {
        keepForLater(username);
        set({ forcingLogout: false });
      }
    },

    restoreSession: async () => {
      const stored = readStoredSession();
      if (!stored) {
        set({ phase: 'signed_out' });
        return;
      }
      try {
        const me = await api.me(stored.token);
        const session: Session = { token: stored.token, username: me.username, role: me.role, startedAt: me.startedAt };
        const stranded = await reconcileSave(session, false);
        applySession(session);
        if (stranded) void get().syncNow();
      } catch (err) {
        // Offline: let a known user keep playing from the local save; their next sync will catch up
        if (err instanceof ApiError && err.code === 'FORCED_LOGOUT') {
          await finishForcedRestore(stored);
        } else if (err instanceof ApiError && err.status === 0) {
          applySession(stored);
          set({ syncStatus: 'error', syncError: err.message });
        } else {
          clearSession();
        }
      }
    },

    signIn: async (mode, username, password, beforeEnter) => {
      const session = mode === 'register' ? await api.register(username, password) : await api.login(username, password);
      let stranded = false;
      try {
        stranded = await reconcileSave(session, true);
      } catch (err) {
        // Don't leave a session behind if the save could not be loaded
        void api.logout(session.token).catch(() => undefined);
        throw err;
      }
      await beforeEnter?.();
      applySession(session);
      if (stranded || mode === 'register' || !get().lastSyncedAt) void get().syncNow();
    },

    signOut: async (force = false) => {
      // A pinned cheat balance must not be what gets saved
      useGameStore.getState().cheatSetInfiniteMoney(false);
      // Push the latest progress first, then forget the account on this device
      if (hasUnsyncedChanges()) {
        const saved = await get().syncNow();
        // Session expired mid-sync: already signed out, and the local save is kept for the next sign-in
        if (!saved && get().phase !== 'signed_in') return true;
        if (!saved && !force) return false;
      }
      const { token } = get();
      if (token) void api.logout(token).catch(() => undefined);
      wipeLocalAccount();
      return true;
    },

    syncNow: () => {
      if (syncInFlight) return syncInFlight;
      const { token, phase } = get();
      if (!token || phase !== 'signed_in') return Promise.resolve(false);

      const json = useGameStore.getState().exportSaveJson();
      set({ syncStatus: 'syncing', syncError: null });
      syncInFlight = (async () => {
        try {
          const { updatedAt } = await api.putSave(token, JSON.parse(json));
          lastPushedJson = json;
          storage.set(LAST_SYNC_KEY, String(updatedAt));
          set({ syncStatus: 'ok', lastSyncedAt: updatedAt });
          return true;
        } catch (err) {
          if (err instanceof ApiError && err.status === 401) {
            clearSession();
            return false;
          }
          set({ syncStatus: 'error', syncError: err instanceof Error ? err.message : 'Sync failed' });
          // Deferred so this upload is finished before the logout starts its own
          if (err instanceof ApiError && err.code === 'FORCED_LOGOUT') window.setTimeout(() => void get().forceLogout(), 0);
          return false;
        } finally {
          syncInFlight = null;
        }
      })();
      return syncInFlight;
    },
  };
});

/** True when the game differs from what the server last received */
export function hasUnsyncedChanges(): boolean {
  return useGameStore.getState().exportSaveJson() !== lastPushedJson;
}

// Money cheats belong to the superuser only
useAuthStore.subscribe((s) => {
  const cheats = useCheatStore.getState();
  if (s.phase === 'signed_in' && s.role !== 'superuser' && (cheats.infiniteMoney || cheats.freeEverything)) resetMoneyCheats();
});
