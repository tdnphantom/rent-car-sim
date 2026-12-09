import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { loadCarArt, peekCarArt } from '../utils/carArt';
import { getCardStyle, subscribeCardStyle } from '../utils/cardStyle';
import { getPaintColors } from '../engine/simulation';
import { useGameStore } from '../store/useGameStore';
import { brightness, DARK_PAINT_BELOW } from '../utils/paint';
import type { VehicleCatalogItem } from '../types/game';

/** Side-profile shapes. Every car faces right inside a 160×54 box with the road at y=50. */
type Shape =
  | 'hatch'
  | 'tallCity'
  | 'mpv'
  | 'van'
  | 'suv'
  | 'offroad'
  | 'pickup'
  | 'sedan'
  | 'luxVan'
  | 'luxSuv'
  | 'coupe'
  | 'limo'
  | 'truck'
  | 'bigSuv';

interface Profile {
  body: string;
  windows: string[];
  /** Rear and front axle positions */
  wheels: [number, number];
  wheelR: number;
  /** Tail light and headlight, as [x, y] */
  tail: [number, number];
  head: [number, number];
  /** Extra body-coloured lines: roof racks, bed rails, spoilers */
  trim?: string;
}

const PROFILES: Record<Shape, Profile> = {
  hatch: {
    body: 'M24 42 L24 28 Q25 24 29 23 L45 12 Q48 10 53 10 L88 10 Q94 10 99 14 L113 25 L130 28 Q137 30 137 35 L137 42 Z',
    windows: ['M36 23 L49 14 L67 14 L67 24 Z', 'M71 14 L90 14 L105 25 L71 25 Z'],
    wheels: [45, 115],
    wheelR: 8,
    tail: [24, 27],
    head: [133, 31],
  },
  tallCity: {
    body: 'M33 42 L33 14 Q34 7 42 7 L95 7 Q102 7 106 12 L117 25 L127 28 Q131 30 131 34 L131 42 Z',
    windows: ['M39 12 L66 12 L66 24 L39 24 Z', 'M70 12 L96 12 L109 25 L70 25 Z'],
    wheels: [50, 113],
    wheelR: 7.5,
    tail: [33, 28],
    head: [127, 31],
  },
  mpv: {
    body: 'M17 42 L17 18 Q18 11 27 10 L88 9 Q96 9 102 13 L119 25 L139 29 Q146 31 146 36 L146 42 Z',
    windows: ['M24 15 L45 15 L45 24 L24 24 Z', 'M49 15 L73 15 L73 25 L49 25 Z', 'M77 14 L93 14 L111 26 L77 26 Z'],
    wheels: [40, 122],
    wheelR: 8,
    tail: [17, 22],
    head: [142, 32],
  },
  van: {
    body: 'M13 42 L13 10 Q14 4 23 4 L112 4 Q120 4 125 10 L142 27 Q148 29 148 35 L148 42 Z',
    windows: ['M19 10 L44 10 L44 23 L19 23 Z', 'M48 10 L76 10 L76 23 L48 23 Z', 'M80 10 L104 10 L104 24 L80 24 Z', 'M108 10 L118 10 L133 25 L108 25 Z'],
    wheels: [37, 126],
    wheelR: 8,
    tail: [13, 28],
    head: [144, 32],
  },
  suv: {
    body: 'M19 41 L19 24 Q20 19 25 17 L36 11 Q40 9 47 9 L88 9 Q95 9 100 13 L112 23 L138 27 Q145 29 145 35 L145 41 Z',
    windows: ['M29 20 L41 13 L51 13 L51 22 Z', 'M55 13 L76 13 L76 23 L55 23 Z', 'M80 13 L91 13 L104 23 L80 23 Z'],
    wheels: [42, 121],
    wheelR: 9,
    tail: [19, 25],
    head: [141, 30],
    trim: 'M50 6 L88 6 M54 6 L54 9 M84 6 L84 9',
  },
  offroad: {
    body: 'M20 40 L20 10 Q20 7 24 7 L96 7 L106 22 L139 23 Q143 23 143 27 L143 40 Z',
    windows: ['M26 11 L46 11 L46 21 L26 21 Z', 'M50 11 L72 11 L72 21 L50 21 Z', 'M76 11 L93 11 L100 21 L76 21 Z'],
    wheels: [43, 119],
    wheelR: 10,
    tail: [20, 25],
    head: [139, 27],
    trim: 'M30 3.5 L90 3.5 M36 3.5 L36 7 M84 3.5 L84 7 M16 17 L16 33',
  },
  pickup: {
    body: 'M10 40 L10 25 L60 25 L60 12 Q60 8 65 8 L99 8 L112 23 L142 26 Q149 28 149 33 L149 40 Z',
    windows: ['M65 12 L81 12 L81 22 L65 22 Z', 'M85 12 L97 12 L106 22 L85 22 Z'],
    wheels: [34, 124],
    wheelR: 10,
    tail: [10, 28],
    head: [145, 29],
    trim: 'M12 22 L55 22 M55 22 L55 14 L60 14',
  },
  sedan: {
    body: 'M12 42 L12 31 Q13 26 20 25 L38 23 L56 13 Q61 11 68 11 L89 11 Q95 11 101 15 L113 24 L139 28 Q149 30 149 36 L149 42 Z',
    windows: ['M45 23 L60 15 L74 15 L74 23 Z', 'M78 15 L91 15 L105 24 L78 24 Z'],
    wheels: [38, 122],
    wheelR: 8,
    tail: [12, 29],
    head: [144, 31],
  },
  luxVan: {
    body: 'M14 42 L14 15 Q15 7 25 7 L96 7 Q104 7 110 12 L126 25 L141 28 Q148 30 148 36 L148 42 Z',
    windows: ['M21 13 L40 13 L36 24 L21 24 Z', 'M45 13 L77 13 L77 24 L41 24 Z', 'M81 13 L100 13 L117 25 L81 25 Z'],
    wheels: [38, 124],
    wheelR: 8.5,
    tail: [14, 22],
    head: [144, 32],
    trim: 'M24 31 L120 31',
  },
  luxSuv: {
    body: 'M17 41 L17 26 Q18 20 25 18 L42 12 Q50 10 58 10 L90 11 Q98 12 105 16 L116 24 L140 27 Q147 29 147 35 L147 41 Z',
    windows: ['M32 20 L46 15 L56 14 L56 23 Z', 'M60 14 L80 14 L80 23 L60 23 Z', 'M84 14 L95 15 L108 24 L84 24 Z'],
    wheels: [41, 123],
    wheelR: 9.5,
    tail: [17, 26],
    head: [142, 30],
  },
  coupe: {
    body: 'M13 42 L12 28 L24 26 Q42 24 60 17 Q68 14 78 14 L86 15 Q94 17 104 26 L135 29 Q151 31 151 37 L151 42 Z',
    windows: ['M53 24 L66 18 L76 18 L76 25 Z', 'M80 18 L87 19 L97 26 L80 26 Z'],
    wheels: [38, 121],
    wheelR: 9,
    tail: [12, 30],
    head: [145, 33],
    trim: 'M10 23 L25 23 M16 23 L18 27',
  },
  limo: {
    body: 'M5 42 L5 30 Q6 25 14 25 L30 23 L45 13 Q50 11 57 11 L103 11 Q109 11 115 15 L126 24 L148 27 Q156 29 156 35 L156 42 Z',
    windows: ['M36 23 L49 15 L62 15 L62 23 Z', 'M66 15 L84 15 L84 23 L66 23 Z', 'M88 15 L105 15 L118 24 L88 24 Z'],
    wheels: [31, 131],
    wheelR: 8.5,
    tail: [5, 29],
    head: [151, 30],
    trim: 'M18 31 L146 31',
  },
  truck: {
    body: 'M6 38 L6 21 L58 21 L58 8 Q58 5 63 5 L101 5 L113 20 L148 22 Q154 24 154 29 L154 38 Z',
    windows: ['M63 9 L81 9 L81 19 L63 19 Z', 'M85 9 L99 9 L108 19 L85 19 Z'],
    wheels: [33, 127],
    wheelR: 11,
    tail: [6, 24],
    head: [149, 26],
    trim: 'M8 18 L54 18 M64 2.5 L98 2.5 M68 2.5 L68 5 M94 2.5 L94 5',
  },
  bigSuv: {
    body: 'M11 40 L11 12 Q12 7 18 7 L97 7 L111 21 L145 24 Q151 26 151 31 L151 40 Z',
    windows: ['M17 11 L37 11 L37 21 L17 21 Z', 'M41 11 L70 11 L70 21 L41 21 Z', 'M74 11 L95 11 L104 21 L74 21 Z'],
    wheels: [36, 125],
    wheelR: 10.5,
    tail: [11, 18],
    head: [146, 27],
    trim: 'M28 4 L92 4 M32 4 L32 7 M88 4 L88 7 M20 29 L142 29',
  },
};

/** Body style and tier pick the family; a few model names change the silhouette within it */
const getShape = (spec: VehicleCatalogItem): Shape => {
  const model = spec.model;
  if (/Mustang|Camaro|Corvette|GR86|MX-5|Cyberster|GT 63|GT-R|Type R|Supra|Cayman|^911|^Z$|^M2$/i.test(model)) return 'coupe';
  if (/F-150|Sierra|Hummer|Gladiator|Tundra/i.test(model)) return 'truck';
  if (/Escalade|Suburban|Yukon|Tahoe|Sequoia/i.test(model)) return 'bigSuv';
  if (spec.driveType === '4x4') return /Hilux|Triton|Ranger/i.test(model) ? 'pickup' : 'offroad';
  const tier = spec.subCategory ?? 'standard';
  switch (spec.category) {
    case 'lcgc':
    case 'city':
      return /Air EV|Wagon R|Binguo|VF 3|Seres E1/i.test(model) ? 'tallCity' : 'hatch';
    case 'sedan':
      return tier === 'special' ? 'limo' : 'sedan';
    case 'sport':
      return 'coupe';
    case 'mpv':
      if (tier !== 'standard') return 'luxVan';
      return /Luxio/i.test(model) ? 'van' : 'mpv';
    case 'suv':
      return tier === 'standard' ? 'suv' : 'luxSuv';
    case 'commercial':
      return /Triton/i.test(model) ? 'pickup' : 'van';
  }
};

/** Backdrop behind the wireframe. Fixed dark in both themes so every paint colour stays readable. */
const CANVAS = '#0b1222';
/** Outline used when no paint colour is given */
const NEUTRAL_STROKE = '#e2e8f0';
/** Stand-in for paints too dark to show on the backdrop */
const DARK_PAINT_STROKE = '#71717a';

/** Accepts a paint id ("graphite"), name ("Graphite Black") or #rrggbb and returns a legible outline colour */
const getOutline = (paintColor: string | undefined): { stroke: string; glow: string } => {
  const key = paintColor?.toLowerCase();
  const paint = getPaintColors().find((c) => c.id === key || c.name.toLowerCase() === key);
  const hex = paint?.hex ?? (paintColor && /^#[0-9a-f]{6}$/i.test(paintColor) ? paintColor : NEUTRAL_STROKE);
  if (brightness(hex) < DARK_PAINT_BELOW) {
    return { stroke: DARK_PAINT_STROKE, glow: 'drop-shadow(0 0 2px rgba(203, 213, 225, 0.65))' };
  }
  return { stroke: hex, glow: `drop-shadow(0 0 1.5px ${hex}66)` };
};

/** The 3D style's drawing from public/cars; `fallback` stands in when there is no file for this car */
const VectorCar: React.FC<{ spec: VehicleCatalogItem; paintColor?: string; className: string; fallback: React.ReactElement }> = ({
  spec,
  paintColor,
  className,
  fallback,
}) => {
  const [, setArrived] = useState(0);
  const art = peekCarArt(spec.id, spec.bodyType, spec.art);
  useEffect(() => {
    if (art !== undefined) return;
    let live = true;
    void loadCarArt(spec.id, spec.bodyType, spec.art).then(() => live && setArrived((n) => n + 1));
    return () => {
      live = false;
    };
  }, [art, spec.id, spec.bodyType, spec.art]);

  if (art === null) return fallback;
  const { stroke, glow } = getOutline(paintColor);
  return (
    <div className={`rounded-lg border border-slate-800 px-3 py-1.5 ${className}`} style={{ backgroundColor: CANVAS }}>
      {/* The box keeps its height while the file loads, so the card does not jump */}
      <div className="car-art h-24 w-full" style={{ color: stroke, filter: glow }} dangerouslySetInnerHTML={{ __html: art ?? '' }} />
    </div>
  );
};

/** Decorative wireframe side view of a car. Hidden entirely when the "Car Visuals" preference is off. */
export const CarIllustration: React.FC<{ spec: VehicleCatalogItem; paintColor?: string; className?: string }> = ({
  spec,
  paintColor,
  className = '',
}) => {
  const showCarImages = useGameStore((s) => s.showCarImages);
  const ticket = useSyncExternalStore(subscribeCardStyle, getCardStyle) === 'ticket';
  if (!showCarImages) return null;

  const p = PROFILES[getShape(spec)];
  const wheelY = 50 - p.wheelR;
  const { stroke, glow } = getOutline(paintColor);

  const silhouette = (
    <div className={`flex justify-center rounded-lg border border-slate-800 px-3 py-1.5 ${className}`} style={{ backgroundColor: CANVAS }}>
      <svg viewBox="0 0 160 54" className="h-16 w-full max-w-[15rem]" aria-hidden="true" focusable="false">
        <line x1="4" y1="50.5" x2="156" y2="50.5" stroke="#475569" strokeOpacity="0.6" strokeWidth="1" />
        <g fill="none" stroke={stroke} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ filter: glow }}>
          <path d={p.body} />
          {p.trim && <path d={p.trim} />}
          {p.windows.map((d) => (
            <path key={d} d={d} strokeWidth="1.25" />
          ))}
          {p.wheels.map((x) => (
            <g key={x}>
              {/* Mask the sill behind the wheel, then arch, tyre, rim and hub */}
              <circle cx={x} cy={wheelY} r={p.wheelR + 2.5} fill={CANVAS} stroke="none" />
              <path d={`M${x - p.wheelR - 2.5} ${wheelY} A${p.wheelR + 2.5} ${p.wheelR + 2.5} 0 0 1 ${x + p.wheelR + 2.5} ${wheelY}`} />
              <circle cx={x} cy={wheelY} r={p.wheelR - 0.5} />
              <circle cx={x} cy={wheelY} r={p.wheelR * 0.45} stroke="#cbd5e1" strokeWidth="1.25" />
              <circle cx={x} cy={wheelY} r="1" fill="#cbd5e1" stroke="none" />
            </g>
          ))}
        </g>
        <rect x={p.tail[0]} y={p.tail[1]} width="3.5" height="4.5" rx="1" fill="#f43f5e" />
        <rect x={p.head[0]} y={p.head[1]} width="4.5" height="3.5" rx="1.5" fill="#fcd34d" />
      </svg>
    </div>
  );
  return ticket ? <VectorCar spec={spec} paintColor={paintColor} className={className} fallback={silhouette} /> : silhouette;
};
