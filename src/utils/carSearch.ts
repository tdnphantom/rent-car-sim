import { getPowertrainType } from '../data/legalConfig';
import { BODY_LABEL, getTier } from '../engine/simulation';
import type { VehicleCatalogItem } from '../types/game';

/** Words that name a property of the car. They match that property exactly, so "ev" finds no Evoque. */
const KEYWORDS = new Set(['lcgc', 'city', 'mpv', 'suv', 'sedan', 'commercial', 'standard', 'premium', 'special', 'ice', 'hev', 'phev', 'ev', 'fwd', 'rwd', 'awd', '4x4']);

/** Every word of the query must match; `translate` lets the category and tier be typed in either language */
export const matchesCarSearch = (car: VehicleCatalogItem, query: string, translate: (s: string) => string): boolean => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const tier = getTier(car);
  const power = getPowertrainType(car);
  const labels = [BODY_LABEL[car.category], { standard: 'Standard', premium: 'Premium', special: 'Special' }[tier]];
  const tags = [car.category, tier, power, car.driveType ?? 'fwd', ...labels, ...labels.map(translate)]
    // A plug-in hybrid is a hybrid too
    .concat(power === 'phev' ? ['hev'] : [])
    .join(' ')
    .toLowerCase()
    .split(/\s+/);
  const name = `${car.brand} ${car.model} ${car.trim}`.toLowerCase();
  return words.every((w) => (KEYWORDS.has(w) ? tags.includes(w) : name.includes(w) || tags.some((tag) => tag.startsWith(w))));
};
