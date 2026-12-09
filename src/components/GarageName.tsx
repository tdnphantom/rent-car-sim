import React from 'react';
import { GARAGE_ARCHETYPES } from '../data/legalConfig';
import { useT } from '../i18n/useT';
import type { OwnedGarage } from '../types/game';
import { NoTranslate } from './NoTranslate';

/** The kind of property is translated; the street, or a name the player typed, never is */
export const GarageName: React.FC<{ garage: OwnedGarage }> = ({ garage }) => {
  const t = useT();
  if (garage.renamed || !garage.street) return <NoTranslate>{garage.customName}</NoTranslate>;
  return (
    <>
      {t(GARAGE_ARCHETYPES[garage.archetype].shortLabel)} · <NoTranslate>{garage.street}</NoTranslate>
    </>
  );
};
