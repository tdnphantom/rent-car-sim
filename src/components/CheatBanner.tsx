import React from 'react';
import { Wand2 } from 'lucide-react';
import { useCheatStore } from '../store/useCheatStore';
import { useGameStore } from '../store/useGameStore';
import { NoTranslate } from './NoTranslate';

/** Reminds the superuser that a money cheat is still on. Deliberately English, like the cheat panel. */
export const CheatBanner: React.FC = () => {
  const infinite = useCheatStore((s) => s.infiniteMoney);
  const free = useCheatStore((s) => s.freeEverything);
  const setInfinite = useGameStore((s) => s.cheatSetInfiniteMoney);
  const setFree = useGameStore((s) => s.cheatSetFreeEverything);
  if (!infinite && !free) return null;
  return (
    <NoTranslate>
      <div className="flex items-center justify-center gap-2 border-t border-fuchsia-500/50 bg-fuchsia-950 px-3 py-1 text-[11px] text-fuchsia-100">
        <Wand2 className="h-3.5 w-3.5 shrink-0" />
        <span className="font-semibold">Cheat on: {[infinite && 'Infinite money', free && 'Free everything'].filter(Boolean).join(' + ')}</span>
        <button
          className="rounded border border-fuchsia-400/60 px-1.5 py-0.5 font-semibold hover:bg-fuchsia-900"
          onClick={() => {
            setInfinite(false);
            setFree(false);
          }}
        >
          Turn off
        </button>
      </div>
    </NoTranslate>
  );
};
