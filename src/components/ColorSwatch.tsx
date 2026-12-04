import React from 'react';
import { getPaintColor } from '../engine/simulation';
import { useT } from '../i18n/useT';

/** Round paint-colour chip */
export const ColorSwatch: React.FC<{ colorId: string | undefined; size?: 'sm' | 'md'; className?: string }> = ({
  colorId,
  size = 'sm',
  className = '',
}) => {
  const t = useT();
  const color = getPaintColor(colorId);
  return (
    <span
      title={t(color.name)}
      aria-label={t(color.name)}
      className={`inline-block shrink-0 rounded-full ring-1 ring-white/25 ${size === 'md' ? 'h-4 w-4' : 'h-3 w-3'} ${className}`}
      style={{ backgroundColor: color.hex }}
    />
  );
};
