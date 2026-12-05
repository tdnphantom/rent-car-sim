export type Timeframe = 'day' | 'week' | 'month' | 'half_year' | 'year';

export const TIMEFRAMES: Array<{ id: Timeframe; label: string; days: number }> = [
  { id: 'day', label: 'Day', days: 1 },
  { id: 'week', label: 'Week', days: 7 },
  { id: 'month', label: 'Month', days: 30 },
  { id: 'half_year', label: '6 Months', days: 180 },
  { id: 'year', label: 'Year', days: 365 },
];

export const getTimeframeDays = (id: Timeframe): number => TIMEFRAMES.find((f) => f.id === id)?.days ?? 30;
