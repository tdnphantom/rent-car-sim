import { CHEAT_CASH, useCheatStore } from './useCheatStore';
import { useGameStore } from './useGameStore';

/** What buttons may spend: the cash balance, or anything at all while Free everything is on */
export const useBudget = (): number => {
  const cash = useGameStore((s) => s.cash);
  const free = useCheatStore((s) => s.freeEverything);
  return free ? CHEAT_CASH : cash;
};
