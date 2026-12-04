import React from 'react';
import { AlertTriangle, ArrowRight, CarFront, CheckCircle2, Crown, Fuel, Gavel, HeartHandshake, ShieldAlert, MapPin, Pause, Store, Wrench } from 'lucide-react';
import { canFulfillRequest, getLivery, getVipWindow } from '../engine/simulation';
import { useT } from '../i18n/useT';
import { useGameStore } from '../store/useGameStore';
import type { TipsTab } from './TipsPanel';

interface Suggestion {
  tone: 'urgent' | 'todo' | 'calm';
  icon: React.ReactNode;
  text: string;
  action?: { label: string; tab?: TipsTab; resume?: boolean };
}

const TONE: Record<Suggestion['tone'], string> = {
  urgent: 'border-rose-500/40 bg-rose-500/10 text-rose-200',
  todo: 'border-sky-500/40 bg-sky-500/10 text-sky-100',
  calm: 'border-slate-700 bg-slate-900/60 text-slate-300',
};

/** One plain-language "what should I do now?" line, worked out from the current game state. */
export const NextActionBar: React.FC<{ onNavigate: (tab: TipsTab) => void }> = ({ onNavigate }) => {
  const t = useT();
  const fleet = useGameStore((s) => s.fleet);
  const requests = useGameStore((s) => s.requests);
  const companyColor = useGameStore((s) => s.companyColor);
  const legalEntity = useGameStore((s) => s.legalEntity);
  const cash = useGameStore((s) => s.cash);
  const speed = useGameStore((s) => s.speed);
  const legalCases = useGameStore((s) => s.legalCases);
  const vipBookings = useGameStore((s) => s.vipBookings);
  const overdueCars = fleet.filter((v) => v.taxOverdueSinceDay !== undefined).length;
  const now = useGameStore((s) => s.totalHoursElapsed);
  const setSpeed = useGameStore((s) => s.setSpeed);

  const decisions = fleet.filter((v) => v.activeRental?.pendingEvent).length;
  const idle = fleet.filter((v) => v.status === 'idle');
  const floodEvents = useGameStore((s) => s.marketEvents);
  const floodCity = useGameStore((s) => s.hqCityId);
  const livery = getLivery({ companyColor, legalEntity, marketEvents: floodEvents, hqCityId: floodCity });
  const servable = requests.filter((r) => idle.some((v) => canFulfillRequest(v, r, livery)));
  const lowFuel = idle.filter((v) => v.fuelLevel < 30);
  const worn = idle.filter((v) => v.condition < 40);
  const onTrip = fleet.filter((v) => v.status === 'rented').length;

  let s: Suggestion;
  if (decisions > 0) {
    s = {
      tone: 'urgent',
      icon: <AlertTriangle className="h-4 w-4" />,
      text: decisions === 1 ? 'A driver on the road needs your decision.' : `${decisions} drivers need your decision.`,
      action: { label: 'Open Live Map', tab: 'map' },
    };
  } else if (requests.some((r) => r.isCharityMission)) {
    const eligible = idle.some((v) => requests.some((r) => r.isCharityMission && canFulfillRequest(v, r, livery)));
    s = {
      tone: 'todo',
      icon: <HeartHandshake className="h-4 w-4" />,
      text: requests.some((r) => r.isCharityMission && r.charityRewardType === 'viral_csr')
        ? 'A relief agency asks for your help with a disaster-relief mission. No pay, but if you complete it your story goes viral: 30 days of extra demand and better rates, plus a 25% tax credit. It expires soon.'
        : requests.some((r) => r.isCharityMission && r.charityTier === 'remote')
        ? eligible
          ? 'A remote disaster-relief mission needs a 4x4 for 60 days. No pay, but it restores a lot of reputation. It expires soon.'
          : 'A remote disaster-relief mission is open, but no free 4x4 (5+ seats) can take it right now.'
        : eligible
          ? 'A disaster-relief mission needs a 7-seat MPV, SUV or 4x4 for 30 days. No pay, but it restores a lot of reputation. It expires soon.'
          : 'A disaster-relief mission is open, but no free 7-seat MPV, SUV or 4x4 can take it right now.',
      action: { label: 'See the mission', tab: 'garage' },
    };
  } else if (legalCases.length > 0) {
    s = {
      tone: 'urgent',
      icon: <Gavel className="h-4 w-4" />,
      text: legalCases.length === 1 ? 'A lawsuit is waiting for your decision.' : `${legalCases.length} lawsuits are waiting for your decision.`,
      action: { label: 'Open Garage', tab: 'garage' },
    };
  } else if (vipBookings.some((b) => b.status === 'accepted' && getVipWindow(b, now) === 'open')) {
    s = {
      tone: 'urgent',
      icon: <Crown className="h-4 w-4" />,
      text: 'A VIP client is waiting. Send a car now.',
      action: { label: 'Send VIP car', tab: 'garage' },
    };
  } else if (vipBookings.some((b) => b.status === 'announced')) {
    s = {
      tone: 'todo',
      icon: <Crown className="h-4 w-4" />,
      text: 'A VIP offer is open. It pays well, but a failure is costly. Read the terms first.',
      action: { label: 'See the offer', tab: 'garage' },
    };
  } else if (overdueCars > 0) {
    s = {
      tone: 'urgent',
      icon: <ShieldAlert className="h-4 w-4" />,
      text:
        overdueCars === 1
          ? 'One car has overdue vehicle tax. Police can fine it on a trip.'
          : `${overdueCars} cars have overdue vehicle tax. Police can fine them on a trip.`,
      action: { label: 'Pay in Finance', tab: 'finance' },
    };
  } else if (cash < 0) {
    s = {
      tone: 'urgent',
      icon: <AlertTriangle className="h-4 w-4" />,
      text: 'Your cash is below zero. Rent out cars or sell one to catch up.',
      action: { label: 'See Finance', tab: 'finance' },
    };
  } else if (fleet.length === 0) {
    s = {
      tone: 'todo',
      icon: <Store className="h-4 w-4" />,
      text: 'You have no cars yet. Buy your first one to start earning.',
      action: { label: 'Go to Dealership', tab: 'dealership' },
    };
  } else if (servable.length > 0) {
    s = {
      tone: 'todo',
      icon: <MapPin className="h-4 w-4" />,
      text:
        servable.length === 1
          ? 'A customer is waiting and you have a car that fits.'
          : `${servable.length} customers are waiting and you have cars that fit.`,
      action: { label: 'Open bookings', tab: 'garage' },
    };
  } else if (lowFuel.length > 0) {
    s = {
      tone: 'todo',
      icon: <Fuel className="h-4 w-4" />,
      text: lowFuel.length === 1 ? 'One car is low on fuel.' : `${lowFuel.length} cars are low on fuel.`,
      action: { label: 'Refuel in Garage', tab: 'garage' },
    };
  } else if (worn.length > 0) {
    s = {
      tone: 'todo',
      icon: <Wrench className="h-4 w-4" />,
      text: worn.length === 1 ? 'One car is badly worn and due for service.' : `${worn.length} cars are badly worn and due for service.`,
      action: { label: 'Service in Garage', tab: 'garage' },
    };
  } else if (requests.length > 0 && idle.length === 0) {
    s = {
      tone: 'todo',
      icon: <CarFront className="h-4 w-4" />,
      text: 'Customers are waiting but all your cars are busy. Another car would earn more.',
      action: { label: 'Browse cars', tab: 'dealership' },
    };
  } else if (speed === 0) {
    s = {
      tone: 'todo',
      icon: <Pause className="h-4 w-4" />,
      text: 'The game is paused. Nothing moves until you resume.',
      action: { label: 'Resume', resume: true },
    };
  } else {
    s = {
      tone: 'calm',
      icon: <CheckCircle2 className="h-4 w-4 text-emerald-400" />,
      text:
        onTrip > 0
          ? `${onTrip} car${onTrip === 1 ? ' is' : 's are'} out earning. Nothing needs you right now.`
          : 'All set. New customers will appear as time passes.',
    };
  }

  return (
    <div role="status" data-tour="next-action" className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border px-4 py-2.5 text-sm ${TONE[s.tone]}`}>
      <span className="shrink-0">{s.icon}</span>
      <p className="min-w-0 flex-1 font-medium">{t(s.text)}</p>
      {s.action && (
        <button
          onClick={() => (s.action?.resume ? setSpeed(1) : s.action?.tab && onNavigate(s.action.tab))}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
        >
          {t(s.action.label)}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};
