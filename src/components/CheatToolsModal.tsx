import React, { useState } from 'react';
import { Wand2 } from 'lucide-react';
import carsData from '../data/cars.json';
import { CATEGORY_LABEL, CATEGORY_ORDER, getRouteHubs } from '../engine/simulation';
import { useGameStore } from '../store/useGameStore';
import type { CarCategory, MarketEventKind, TransmissionType, VehicleCatalogItem } from '../types/game';
import { ModalShell, inputClass } from './ModalShell';

const CATALOG = carsData as VehicleCatalogItem[];
const CATEGORIES: CarCategory[] = CATEGORY_ORDER;
const EVENT_KINDS: Array<{ kind: MarketEventKind; label: string }> = [
  { kind: 'fuel_price_hike', label: 'Fuel price hike' },
  { kind: 'fuel_price_cut', label: 'Fuel price cut' },
  { kind: 'electricity_tariff_hike', label: 'Electricity tariff hike' },
  { kind: 'holiday_rush', label: 'Holiday rush' },
  { kind: 'flooding', label: 'Flooding' },
  { kind: 'low_season', label: 'Low season' },
];

const fmtIDR = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const btn =
  'rounded-md border border-slate-700 bg-slate-800/60 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700';

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="border-t border-slate-800 pt-4 first:border-t-0 first:pt-0">
    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-300/90">{title}</h3>
    <div className="space-y-2.5">{children}</div>
  </section>
);

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block text-[11px] font-medium text-slate-400">
    {label}
    <div className="mt-0.5">{children}</div>
  </label>
);

interface CheatToolsModalProps {
  open: boolean;
  onClose: () => void;
}

/** Superuser debug panel. Everything acts on the local game and is synced like normal progress. */
export const CheatToolsModal: React.FC<CheatToolsModalProps> = ({ open, onClose }) => {
  const cash = useGameStore((s) => s.cash);
  const hqCityId = useGameStore((s) => s.hqCityId);
  const HUB_NAMES = getRouteHubs(hqCityId).map((h) => h.name);
  const reputation = useGameStore((s) => s.reputation);
  const requestCount = useGameStore((s) => s.requests.length);
  const managerName = useGameStore((s) => s.financialManager?.name);
  const flagged = useGameStore((s) => s.financialManager?.auditFlaggedDay !== undefined);
  const s = useGameStore.getState; // actions are stable; read lazily to avoid re-render churn

  const [message, setMessage] = useState<string | null>(null);
  const say = (m: string) => setMessage(m);

  const [cashAmount, setCashAmount] = useState('100000000');
  const [repValue, setRepValue] = useState(String(Math.round(reputation)));
  const [hours, setHours] = useState('24');
  const [spawnCount, setSpawnCount] = useState('3');
  const [carId, setCarId] = useState(CATALOG[0]?.id ?? '');
  const [carCondition, setCarCondition] = useState('100');
  const [eventKind, setEventKind] = useState<MarketEventKind>('holiday_rush');

  const [cust, setCust] = useState({
    name: '',
    category: 'mpv' as CarCategory,
    seats: '5',
    transmission: '' as TransmissionType | '',
    days: '3',
    payout: '3000000',
    origin: HUB_NAMES[0] ?? '',
    destination: HUB_NAMES[1] ?? '',
  });

  const num = (v: string, fallback = 0) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  };

  const advance = (h: number) => {
    s().cheatAdvanceTime(h);
    say(`Advanced ${h >= 24 && h % 24 === 0 ? `${h / 24} day(s)` : `${h} hour(s)`}.`);
  };

  const addCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    s().cheatAddCustomRequest({
      customerName: cust.name,
      category: cust.category,
      minSeats: num(cust.seats, 4),
      preferredTransmission: cust.transmission || undefined,
      durationDays: num(cust.days, 1),
      payout: num(cust.payout),
      originName: cust.origin,
      destinationName: cust.destination,
    });
    say(`Added ${cust.name.trim() || 'a random customer'} to the queue.`);
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Cheat tools"
      icon={<Wand2 className="h-4 w-4 text-amber-400" />}
      widthClass="max-w-2xl"
    >
      <div className="space-y-4">
        <p className="rounded-md border border-amber-500/20 bg-amber-500/5 px-2.5 py-1.5 text-[11px] text-amber-200/80">
          Changes apply immediately and are saved like normal progress. Cash changes are not written to the ledger.
        </p>
        {message && (
          <p role="status" className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-300">
            {message}
          </p>
        )}

        <Section title={`Money · ${fmtIDR(cash)}`}>
          <div className="flex flex-wrap gap-1.5">
            {[10_000_000, 100_000_000, 1_000_000_000].map((n) => (
              <button key={n} className={btn} onClick={() => { s().cheatAddCash(n); say(`Added ${fmtIDR(n)}.`); }}>
                + {fmtIDR(n)}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input className={inputClass} type="number" value={cashAmount} onChange={(e) => setCashAmount(e.target.value)} aria-label="Amount in IDR" />
            <button className={btn} onClick={() => { s().cheatAddCash(num(cashAmount)); say(`Added ${fmtIDR(num(cashAmount))}.`); }}>
              Add
            </button>
            <button className={btn} onClick={() => { s().cheatAddCash(-num(cashAmount)); say(`Removed ${fmtIDR(num(cashAmount))}.`); }}>
              Remove
            </button>
          </div>
        </Section>

        <Section title={`Reputation · ${Math.round(reputation)}%`}>
          <div className="flex gap-2">
            <input className={inputClass} type="number" min={0} max={100} value={repValue} onChange={(e) => setRepValue(e.target.value)} aria-label="Reputation 0–100" />
            <button className={btn} onClick={() => { s().cheatSetReputation(num(repValue, 50)); say('Reputation set.'); }}>
              Set
            </button>
            <button className={btn} onClick={() => { s().cheatSetReputation(100); setRepValue('100'); say('Reputation maxed.'); }}>
              Max
            </button>
          </div>
        </Section>

        <Section title="Time travel">
          <div className="flex flex-wrap gap-1.5">
            {[
              [1, '+1 hour'],
              [6, '+6 hours'],
              [24, '+1 day'],
              [24 * 7, '+1 week'],
              [24 * 30, '+30 days'],
            ].map(([h, label]) => (
              <button key={h} className={btn} onClick={() => advance(h as number)}>
                {label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input className={inputClass} type="number" min={1} max={1440} value={hours} onChange={(e) => setHours(e.target.value)} aria-label="Hours to advance" />
            <button className={btn} onClick={() => advance(Math.max(1, num(hours, 1)))}>
              Advance hours
            </button>
          </div>
          <p className="text-[11px] text-slate-500">
            Runs the full simulation (trips, loans, wear, events), up to 60 days at a time. Keeps the current speed.
          </p>
        </Section>

        <Section title={`Customers · ${requestCount} waiting`}>
          <div className="flex flex-wrap items-center gap-2">
            <input className={`${inputClass} w-20`} type="number" min={1} max={20} value={spawnCount} onChange={(e) => setSpawnCount(e.target.value)} aria-label="How many customers" />
            <button className={btn} onClick={() => { s().cheatSpawnRequests(num(spawnCount, 1)); say('Random customers added.'); }}>
              Spawn random
            </button>
            <button
              className={btn}
              onClick={() => {
                s().cheatSpawnSpecialCharter();
                say('Special Charter added to the queue. It needs a new, upper-price unit with 85%+ condition and 80%+ fuel.');
              }}
            >
              Spawn Special Charter
            </button>
            <button className={btn} onClick={() => { s().cheatSpawnSpecialCharter('green'); say('Green Special Charter added: it needs a hybrid or electric car.'); }}>
              Spawn green charter
            </button>
            <button className={btn} onClick={() => { s().cheatSpawnSpecialCharter('petrolhead'); say('Petrolhead Charter added: pure petrol or diesel only.'); }}>
              Spawn petrolhead charter
            </button>
            <button className={btn} onClick={() => { s().cheatClearRequests(); say('Customer queue cleared.'); }}>
              Clear queue
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              className={btn}
              onClick={() => {
                const res = s().cheatSpawnCharityMission();
                say(
                  res.ok
                    ? 'Disaster relief mission added to the queue (48 h to answer). It needs a 7-seat MPV, SUV or 4x4, and pays Rp 0.'
                    : (res.error ?? 'Could not add it.')
                );
              }}
            >
              Spawn disaster relief mission
            </button>
            <button
              className={btn}
              onClick={() => {
                const res = s().cheatSpawnCharityMission('remote');
                say(
                  res.ok
                    ? 'Remote relief mission added to the queue (48 h to answer). It needs a 4x4 with 5+ seats, runs 60 days and pays Rp 0.'
                    : (res.error ?? 'Could not add it.')
                );
              }}
            >
              Spawn remote relief mission (4x4)
            </button>
            <button className={btn} onClick={() => { s().cheatResetCharityCooldown(); say('Relief cooldown reset: a natural offer can come again once reputation is under 30%.'); }}>
              Reset relief cooldown
            </button>
          </div>

          <form onSubmit={addCustomer} className="grid grid-cols-2 gap-2 rounded-lg border border-slate-800 bg-slate-950/50 p-3 sm:grid-cols-3">
            <p className="col-span-full text-[11px] font-semibold text-slate-300">Custom customer</p>
            <Field label="Name (blank = random)">
              <input className={inputClass} value={cust.name} onChange={(e) => setCust({ ...cust, name: e.target.value })} />
            </Field>
            <Field label="Category">
              <select className={inputClass} value={cust.category} onChange={(e) => setCust({ ...cust, category: e.target.value as CarCategory })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
              </select>
            </Field>
            <Field label="Min seats">
              <input className={inputClass} type="number" min={2} max={9} value={cust.seats} onChange={(e) => setCust({ ...cust, seats: e.target.value })} />
            </Field>
            <Field label="Transmission">
              <select className={inputClass} value={cust.transmission} onChange={(e) => setCust({ ...cust, transmission: e.target.value as TransmissionType | '' })}>
                <option value="">Any</option>
                <option value="AT">AT</option>
                <option value="MT">MT</option>
              </select>
            </Field>
            <Field label="Duration (days)">
              <input className={inputClass} type="number" min={1} max={30} value={cust.days} onChange={(e) => setCust({ ...cust, days: e.target.value })} />
            </Field>
            <Field label="Payout (IDR)">
              <input className={inputClass} type="number" min={0} step={50000} value={cust.payout} onChange={(e) => setCust({ ...cust, payout: e.target.value })} />
            </Field>
            <Field label="Pickup">
              <select className={inputClass} value={cust.origin} onChange={(e) => setCust({ ...cust, origin: e.target.value })}>
                {HUB_NAMES.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </Field>
            <Field label="Destination">
              <select className={inputClass} value={cust.destination} onChange={(e) => setCust({ ...cust, destination: e.target.value })}>
                {HUB_NAMES.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </Field>
            <div className="flex items-end">
              <button type="submit" className="w-full rounded-md bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500">
                Add customer
              </button>
            </div>
          </form>
        </Section>

        <Section title="Fleet & loans">
          <div className="grid grid-cols-[1fr_5rem_auto] gap-2">
            <select className={inputClass} value={carId} onChange={(e) => setCarId(e.target.value)} aria-label="Vehicle model">
              {CATALOG.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.brand} {c.model} {c.trim} ({fmtIDR(c.buyPrice)})
                </option>
              ))}
            </select>
            <input className={inputClass} type="number" min={1} max={100} value={carCondition} onChange={(e) => setCarCondition(e.target.value)} aria-label="Condition %" title="Condition %" />
            <button
              className={btn}
              onClick={() => {
                const res = s().cheatGiveVehicle(carId, num(carCondition, 100));
                say(res.ok ? 'Vehicle added to the garage.' : (res.error ?? 'Failed.'));
              }}
            >
              Give free car
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button className={btn} onClick={() => { s().cheatRepairIdleFleet(); say('Idle vehicles repaired and refuelled.'); }}>
              Repair + refuel idle cars
            </button>
            <button className={btn} onClick={() => { s().cheatClearLoans(); say('All loans forgiven.'); }}>
              Forgive all loans
            </button>
          </div>
        </Section>

        <Section title={`Financial Manager · ${managerName ?? 'none hired'}${flagged ? ' (flagged)' : ''}`}>
          <div className="flex flex-wrap gap-1.5">
            <button
              className={btn}
              onClick={() => {
                const res = s().cheatTriggerAudit();
                say(res.ok ? 'Audit Alert raised: fire the manager within 48 hours to prevent theft.' : (res.error ?? 'Could not raise it.'));
              }}
            >
              Trigger audit alert
            </button>
            <button
              className={btn}
              onClick={() => {
                const res = s().cheatTriggerEmbezzlement();
                say(
                  res.ok
                    ? `Embezzled ${fmtIDR(res.stolen ?? 0)} and the manager is gone.${res.recovering ? ` The Corporate Lawyer will recover ${fmtIDR(res.recovering)}.` : ' No retainer recovery.'}`
                    : (res.error ?? 'Could not trigger it.')
                );
              }}
            >
              Embezzle now
            </button>
          </div>
          <p className="text-[11px] text-slate-500">
            Needs a hired manager. “Embezzle now” skips the 48-hour window: cash and Reksadana are hit, Deposito is not.
          </p>
        </Section>

        <Section title="Market">
          <div className="flex flex-wrap gap-2">
            <select className={`${inputClass} w-auto`} value={eventKind} onChange={(e) => setEventKind(e.target.value as MarketEventKind)} aria-label="Event type">
              {EVENT_KINDS.map((k) => <option key={k.kind} value={k.kind}>{k.label}</option>)}
            </select>
            <button className={btn} onClick={() => { s().cheatStartMarketEvent(eventKind); say('Event started.'); }}>
              Start event
            </button>
            <button className={btn} onClick={() => { s().cheatClearMarketEvents(); say('All events ended.'); }}>
              End all events
            </button>
            <button className={btn} onClick={() => { s().cheatRefreshUsedLot(); say('Used car lot restocked.'); }}>
              Restock used lot
            </button>
            <button className={btn} onClick={() => { s().cheatSpawnVipOffer(); say('VIP offer added (pickup in about 36 hours). Needs 85% reputation to accept.'); }}>
              Spawn VIP offer
            </button>
          </div>
        </Section>
      </div>
    </ModalShell>
  );
};
