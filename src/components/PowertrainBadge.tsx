import React from 'react';
import {
  getPowertrainType,
  NON_ATPM_PKB_MULT,
  POWERTRAIN_PKB_MULT,
  POWERTRAIN_SERVICE_MULT,
  POWERTRAIN_WEAR_MULT,
} from '../data/legalConfig';
import { useT } from '../i18n/useT';
import type { VehicleCatalogItem } from '../types/game';
import { NoTranslate } from './NoTranslate';

const TONE = {
  hev: 'bg-teal-500/15 text-teal-300',
  phev: 'bg-emerald-500/20 text-emerald-300',
  ev: 'bg-cyan-500/15 text-cyan-300',
};

const percent = (mult: number) => Math.round(Math.abs(1 - mult) * 100);

const NAME = { hev: 'Hybrid: petrol engine plus electric motor', phev: 'Plug-in hybrid: charges from the wall, with a petrol engine too', ev: 'Fully electric' };
const SERVICE_LABEL = { hev: 'Hybrid Service', phev: 'Plug-in Service', ev: 'EV Service' };

/** Compact HEV / PHEV / EV tag, plus a non-ATPM tag for grey imports. Renders nothing otherwise. */
export const PowertrainBadge: React.FC<{ spec: VehicleCatalogItem }> = ({ spec }) => {
  const t = useT();
  const type = getPowertrainType(spec);
  const tag = 'inline-block shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wide';
  if (type === 'ice' && !spec.isNonAtpm) return null;
  return (
    <span className="inline-flex shrink-0 gap-1 align-middle">
      {type !== 'ice' && (
        <span title={t(NAME[type])} className={`${tag} ${TONE[type]}`}>
          <NoTranslate>{type.toUpperCase()}</NoTranslate>
        </span>
      )}
      {spec.isNonAtpm && (
        <span title={t('Imported outside an official distributor')} className={`${tag} bg-fuchsia-500/15 text-fuchsia-300`}>
          <NoTranslate>Non-ATPM</NoTranslate>
        </span>
      )}
    </span>
  );
};

/** The money side of a hybrid or EV: PKB relief, dearer service and gentler wear */
export const PowertrainPerks: React.FC<{ spec: VehicleCatalogItem; className?: string }> = ({ spec, className = '' }) => {
  const t = useT();
  const type = getPowertrainType(spec);
  if (type === 'ice' && !spec.isNonAtpm) return null;
  const pill = 'rounded-full px-2 py-0.5 text-[10px] font-semibold';
  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {spec.isNonAtpm && (
        <span className={`${pill} bg-rose-500/15 text-rose-300`}>
          <NoTranslate>+{percent(NON_ATPM_PKB_MULT)}%</NoTranslate> {t('PKB Tax (Non-ATPM)')}
        </span>
      )}
      {type !== 'ice' && <>
      <span className={`${pill} bg-emerald-500/15 text-emerald-300`}>
        <NoTranslate>−{percent(POWERTRAIN_PKB_MULT[type])}%</NoTranslate> {t('PKB Tax Relief')}
      </span>
      <span className={`${pill} bg-amber-500/15 text-amber-300`}>
        <NoTranslate>+{percent(POWERTRAIN_SERVICE_MULT[type])}%</NoTranslate> {t(SERVICE_LABEL[type])}
      </span>
      <span className={`${pill} ${TONE[type]}`}>
        <NoTranslate>−{percent(POWERTRAIN_WEAR_MULT[type])}%</NoTranslate> {t('Trip Wear')}
      </span>
      </>}
    </div>
  );
};
