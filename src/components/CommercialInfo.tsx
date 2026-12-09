import React from 'react';
import { Lock, Snowflake, Truck } from 'lucide-react';
import { ENTITY_SHORT, GARAGE_ARCHETYPES, entityMeets, getCommercialSpec } from '../data/legalConfig';
import { useT } from '../i18n/useT';
import type { CommercialClass, LegalEntityType, VehicleCatalogItem } from '../types/game';
import { NoTranslate } from './NoTranslate';

const CLASS_LABEL: Record<CommercialClass, string> = {
  light_commercial: 'Light commercial',
  medium_commercial: 'Medium commercial',
  heavy_commercial: 'Heavy commercial',
};

/** Payload, cargo cover and which garages take a commercial vehicle */
export const CommercialInfo: React.FC<{ spec: VehicleCatalogItem; className?: string }> = ({ spec, className = '' }) => {
  const t = useT();
  const cs = getCommercialSpec(spec);
  if (!cs) return null;
  return (
    <div className={`space-y-1 rounded-lg border border-slate-700 bg-slate-950/50 p-2 text-[11px] text-slate-300 ${className}`}>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-semibold text-slate-100">
        <Truck className="h-3.5 w-3.5 text-amber-400" />
        {t(CLASS_LABEL[cs.class])}
        <span className="font-mono font-normal text-slate-300">
          <NoTranslate>{cs.payloadKg.toLocaleString('id-ID')} kg</NoTranslate>
        </span>
        {cs.coldChain && (
          <span className="inline-flex items-center gap-1 text-sky-300">
            <Snowflake className="h-3 w-3" />
            {t('Cold chain')}
          </span>
        )}
      </p>
      <p className="text-slate-400">{cs.enclosed ? t('Enclosed cargo: rain does not spoil it.') : t('Open cargo: heavy rain spoils the load.')}</p>
      {cs.allowedGarages && (
        <p className="text-slate-400">
          {t('Garage zoning')}: <NoTranslate>{cs.allowedGarages.map((a) => GARAGE_ARCHETYPES[a].shortLabel).join(' · ')}</NoTranslate>
        </p>
      )}
    </div>
  );
};

/** The legal tier a commercial vehicle needs while the player is below it (a plain function, safe inside list renders) */
export const commercialLock = (entity: LegalEntityType, spec: VehicleCatalogItem | undefined): string | null => {
  const min = getCommercialSpec(spec)?.minEntity;
  return min && !entityMeets(entity, min) ? ENTITY_SHORT[min] : null;
};

export const CommercialLockBadge: React.FC<{ need: string; className?: string }> = ({ need, className = '' }) => {
  const t = useT();
  return (
    <p className={`inline-flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/10 px-2 py-1 text-[11px] font-semibold text-amber-300 ${className}`}>
      <Lock className="h-3.5 w-3.5" />
      {t('Needs a')} <NoTranslate>{need}</NoTranslate> {t('or higher')}
    </p>
  );
};
