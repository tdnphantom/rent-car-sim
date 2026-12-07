import { BODY_LABEL, getTier, is4x4 } from '../engine/simulation';
import { useT } from '../i18n/useT';
import type { VehicleCatalogItem } from '../types/game';

/** "Premium SUV" / "Special Sedan" and 4x4 chips; renders nothing for a standard two-wheel-drive car */
export function TierBadge({ spec }: { spec: VehicleCatalogItem }) {
  const t = useT();
  const tier = getTier(spec);
  const chip = 'rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide';
  return (
    <>
      {tier !== 'standard' && (
        <span className={`${chip} ${tier === 'premium' ? 'bg-amber-500/20 text-amber-300' : 'bg-violet-500/20 text-violet-300'}`}>
          {t(`${tier === 'premium' ? 'Premium' : 'Special'} ${BODY_LABEL[spec.category]}`)}
        </span>
      )}
      {is4x4(spec) && <span className={`${chip} bg-emerald-500/20 text-emerald-300`}>4x4</span>}
    </>
  );
}
