import type { PushedEventKind } from '../types/game';

export const PUSH_EVENT_LABEL: Record<PushedEventKind, string> = {
  cash_gift: 'Cash gift',
  reputation_bonus: 'Reputation bonus',
  vip_offer: 'VIP job offer',
  relief_mission: 'Disaster-relief mission',
  holiday_rush: 'Holiday rush',
  low_season: 'Low season',
  fuel_price_hike: 'Fuel price hike',
  fuel_price_cut: 'Fuel price cut',
  electricity_tariff_hike: 'Electricity tariff hike',
  flooding: 'Flood (Banjir)',
};

export const formatIDR = (amount: number): string => `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
