/** Perceived brightness of a #rrggbb colour, 0–255 */
export const brightness = (hex: string): number => {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
};

/** Paints darker than this disappear on a dark surface */
export const DARK_PAINT_BELOW = 90;

/** A paint colour as it should show on a dark surface, plus the icon colour that reads on top of it */
export const accentOnDark = (hex: string): { accent: string; ink: string } => {
  const accent = brightness(hex) < DARK_PAINT_BELOW ? '#a1a1aa' : hex;
  return { accent, ink: brightness(accent) < 135 ? '#ffffff' : '#0b1220' };
};
