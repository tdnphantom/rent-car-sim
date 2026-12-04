import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** What the wallet is pinned to while Infinite money is on */
export const CHEAT_CASH = 999_000_000_000_000;

interface CheatState {
  infiniteMoney: boolean;
  freeEverything: boolean;
  /** Real balance to give back when Infinite money is switched off */
  balanceBefore: number | null;
}

const OFF: CheatState = { infiniteMoney: false, freeEverything: false, balanceBefore: null };

/** Superuser money cheats. Kept outside the game save, so they can never reach another account. */
export const useCheatStore = create<CheatState>()(
  persist(() => OFF, { name: 'rent-car-sim-cheats', storage: createJSONStorage(() => window.localStorage) })
);

export const resetMoneyCheats = () => useCheatStore.setState(OFF);
