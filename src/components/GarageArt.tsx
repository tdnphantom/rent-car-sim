import React, { useEffect, useState } from 'react';
import type { GarageArchetype, OverflowMode } from '../types/game';
import { loadVectorArt, peekVectorArt } from '../utils/carArt';
import type { GarageTone } from '../utils/garage';

const FILES: Record<GarageArchetype | OverflowMode, string> = {
  home_lot: 'home-lot',
  suburban_yard: 'suburban-yard',
  main_road_ruko: 'main-road-ruko',
  cbd_hub: 'cbd-hub',
  industrial_depot: 'industrial-depot',
  mall: 'mall-park',
  street: 'street-park',
};

const TONES: Record<GarageTone, string> = { owned: 'text-emerald-400', leased: 'text-sky-400', mall: 'text-amber-400', danger: 'text-rose-400' };
/** The drawing from public/garages in the tone's colour; `fallback` (an icon) until or unless it loads */
export const GarageArt: React.FC<{ kind: GarageArchetype | OverflowMode; tone: GarageTone; className: string; fallback: React.ReactNode }> = ({
  kind,
  tone,
  className,
  fallback,
}) => {
  const url = `/garages/${FILES[kind]}.svg`;
  const [, setArrived] = useState(0);
  const art = peekVectorArt(url);
  useEffect(() => {
    if (art !== undefined) return;
    let live = true;
    void loadVectorArt(url).then(() => live && setArrived((n) => n + 1));
    return () => {
      live = false;
    };
  }, [art, url]);

  if (!art) return <>{fallback}</>;
  return (
    <span
      aria-hidden="true"
      // Strokes keep their width however small the drawing is shown
      className={`block [&_path]:[stroke-width:1px] [&_path]:[vector-effect:non-scaling-stroke] ${TONES[tone]} ${className}`}
      style={{ filter: 'drop-shadow(0 0 3px color-mix(in srgb, currentColor 55%, transparent))' }}
      dangerouslySetInnerHTML={{ __html: art }}
    />
  );
};
