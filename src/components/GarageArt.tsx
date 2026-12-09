import React, { useEffect, useState } from 'react';
import type { GarageArchetype, OverflowMode } from '../types/game';
import { loadFirstVectorArt, peekFirstVectorArt } from '../utils/carArt';
import type { GarageTone } from '../utils/garage';

/** Where each drawing may be; the roadside truck may sit with the car drawings */
const FILES: Record<GarageArchetype | OverflowMode | 'towing', string[]> = {
  towing: ['/garages/towing.svg', '/cars/towing.svg'],
  home_lot: ['/garages/home-lot.svg'],
  suburban_yard: ['/garages/suburban-yard.svg'],
  main_road_ruko: ['/garages/main-road-ruko.svg'],
  cbd_hub: ['/garages/cbd-hub.svg'],
  industrial_depot: ['/garages/industrial-depot.svg'],
  mall: ['/garages/mall-park.svg'],
  street: ['/garages/street-park.svg'],
};

const TONES: Record<GarageTone, string> = { owned: 'text-emerald-400', leased: 'text-sky-400', mall: 'text-amber-400', danger: 'text-rose-400' };
/** The drawing from public/garages in the tone's colour; `fallback` (an icon) until or unless it loads */
export const GarageArt: React.FC<{ kind: keyof typeof FILES; tone: GarageTone; className: string; fallback: React.ReactNode }> = ({
  kind,
  tone,
  className,
  fallback,
}) => {
  const urls = FILES[kind];
  const [, setArrived] = useState(0);
  const art = peekFirstVectorArt(urls);
  useEffect(() => {
    if (art !== undefined) return;
    let live = true;
    void loadFirstVectorArt(urls).then(() => live && setArrived((n) => n + 1));
    return () => {
      live = false;
    };
  }, [art, urls]);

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
