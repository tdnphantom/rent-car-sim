/** Display helpers for the in-game calendar clock (game time is Jakarta time, WIB). */
import { getCurrentDay, getGameDate, HOURS_PER_DAY } from '../engine/simulation';
import { useGameStore } from '../store/useGameStore';

type Lang = 'en' | 'id';
const LOCALE: Record<Lang, string> = { en: 'en-GB', id: 'id-ID' };

// Game dates are UTC instants offset from the epoch, so always format in UTC
const formatters = (options: Intl.DateTimeFormatOptions): Record<Lang, Intl.DateTimeFormat> => ({
  en: new Intl.DateTimeFormat(LOCALE.en, { ...options, timeZone: 'UTC' }),
  id: new Intl.DateTimeFormat(LOCALE.id, { ...options, timeZone: 'UTC' }),
});
const dateFmt = formatters({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const shortDateFmt = formatters({ weekday: 'short', day: 'numeric', month: 'short' });
const weekdayFmt = formatters({ weekday: 'short' });

/** The EN | ID switch. Components that show dates also use useT(), so they redraw when it changes. */
const lang = (): Lang => useGameStore.getState().language;

const pad = (n: number) => String(n).padStart(2, '0');

/** "08:40" */
export function formatClockTime(totalHours: number): string {
  const d = getGameDate(totalHours);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

/** "Mon, 5 Jan 2026" or "Sen, 5 Jan 2026" */
export function formatGameDate(totalHours: number): string {
  return dateFmt[lang()].format(getGameDate(totalHours));
}

/** "Mon, 5 Jan" for the start of a 1-based game day (ledger rows) */
export function formatGameDay(day: number): string {
  return shortDateFmt[lang()].format(getGameDate((day - 1) * HOURS_PER_DAY));
}

/** "08:40" when on the same day as `now`, otherwise "Wed 08:40" or "Rab 08:40" */
export function formatEta(targetHours: number, nowHours: number): string {
  const time = formatClockTime(targetHours);
  return getCurrentDay(targetHours) === getCurrentDay(nowHours)
    ? time
    : `${weekdayFmt[lang()].format(getGameDate(targetHours))} ${time}`;
}

/** Day, hour and minute suffixes: Indonesian writes hari (h), jam (j) and menit (m) */
const UNIT: Record<Lang, { d: string; h: string; m: string }> = {
  en: { d: 'd', h: 'h', m: 'm' },
  id: { d: 'h', h: 'j', m: 'm' },
};

/** "3d" (EN) or "3h" (ID) */
export const formatUnit = (value: number, unit: 'd' | 'h' | 'm'): string => `${value}${UNIT[lang()][unit]}`;

/** "45m", "3h 20m", "2d 4h"; in Indonesian "45m", "3j 20m", "2h 4j" */
export function formatDuration(hours: number): string {
  const totalMin = Math.max(0, Math.round(hours * 60));
  if (totalMin < 60) return formatUnit(totalMin, 'm');
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h < 24) return m ? `${formatUnit(h, 'h')} ${formatUnit(m, 'm')}` : formatUnit(h, 'h');
  const d = Math.floor(h / 24);
  const rh = h % 24;
  return rh ? `${formatUnit(d, 'd')} ${formatUnit(rh, 'h')}` : formatUnit(d, 'd');
}
